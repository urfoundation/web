// The dashboard's keyed calls whose outcome is unknown (WEB-3, WEB-5, WEB-6,
// WEB-7, WEB-11, WEB-13; owner decisions 2, 5, 8 and 12): each screen, over
// the real api and a fake server, on the hooks runtime. Keys are on, as once
// the rollout gate opens, and each operation ends at its first unknown outcome
// (no retry inside it), so a lost answer is one request.
//
// A call that may have gone through is never reported as a plain failure, and
// never with a failure's text: where the state can tell, it is read once and
// the screen says what it found (a redeem that went through is done; a key or
// a client that may have been made is offered for removal; a phrase that may
// exist offers Regenerate); where it can't, the screen "couldn't confirm".
// A secret that arrives after the person left the screen is shown when they
// come back. The browser asks before a reload while a key or a client is made.
import assert from "node:assert/strict";
import test from "node:test";

import {
	createPage,
	deferred,
	findAll,
	findOne,
	textOf,
} from "./helpers/app-modules.mjs";
import { createHooksRuntime } from "./helpers/hooks-runtime.mjs";

const KEY_HEADER = "X-UR-Idempotency-Key";
const TOKEN = "synthetic-token";
const CODE = "SYNTHETICBALANCECODE000001";
const RAW = /Failed to fetch|HTTP error|status: \d|may or may not have completed|synthetic-body/i;

const json = (status, body = {}, headers = {}) =>
	new Response(JSON.stringify(body), {
		status,
		headers: { "Content-Type": "application/json", ...headers },
	});
const lost = () => Promise.reject(new TypeError("Failed to fetch"));

/** A server by path: each handler gets the request's number on its path. */
function fakeServer(routes) {
	const requests = [];
	const fetch = async (url, init = {}) => {
		const path = new URL(url).pathname;
		const n = requests.filter((r) => r.path === path).length;
		requests.push({ path, key: new Headers(init.headers).get(KEY_HEADER), body: init.body });
		const handler = routes[path];
		if (!handler) throw new Error(`no route ${path}`);
		return handler({ n, body: init.body });
	};
	const count = (path) => requests.filter((r) => r.path === path).length;
	return { fetch, requests, count };
}

const stub = () => ({ __esModule: true, default: function Stub() { return null; } });

/** `path` mounted over `server` with `props`, signed in */
async function screen(server, path, props = {}, extraStubs = {}) {
	const page = createPage({
		fetch: server.fetch,
		hooks: createHooksRuntime(),
		stubs: {
			"hooks/useAuth": { useAuth: () => ({ token: TOKEN, logout() {} }) },
			"hooks/useWalletLogin": {
				useWalletLogin: () => ({ connectAndSign: async () => null, isPhantomAvailable: false, isSolflareAvailable: false }),
			},
			...extraStubs,
		},
	});
	const api = page.modules.load("services/api");
	api.idempotentOperationSettings.sendKeys = true;
	api.idempotentOperationSettings.retryIntervalMillis = 0;
	await page.mount(path, () => props);
	return {
		page,
		api,
		text: () => textOf(page.tree()),
		errors: () => page.toasts.filter((t) => t.kind === "error").map((t) => t.message),
		find: (match, what) => findOne(page.tree(), match, what),
		button: (text) =>
			findOne(page.tree(), (n) => n.type === "button" && textOf(n).includes(text), `button "${text}"`),
	};
}

// ----- the recovery phrase (WEB-3) -----

test("a regenerate whose outcome is unknown says the previous phrase may no longer work, and offers Regenerate: never a failure's text", async () => {
	const server = fakeServer({
		"/network/user": () => json(200, { network_user: { auth_types: ["email", "seedphrase"] } }),
		"/auth/regenerate-seedphrase": lost,
	});
	const s = await screen(server, "components/SignInMethodsSection");
	await s.button("Regenerate Seed Phrase").props.onClick();
	await s.page.flush();
	const confirm = s.find((n) => typeof n.type === "function" && n.props.title === "Regenerate Seed Phrase", "confirm");
	await confirm.props.onConfirm();
	await s.page.flush();
	assert.match(s.text(), /Your previous phrase may no longer work\. Make a new one now\./);
	for (const message of s.errors()) assert.doesNotMatch(message, RAW);
	assert.doesNotMatch(s.text(), RAW);
	// the way on is Regenerate
	assert.ok(findAll(s.page.tree(), (n) => n.type === "button" && textOf(n).includes("Regenerate Seed Phrase")).length === 1);
});

test("a generate whose outcome is unknown reads the sign-in methods, and a phrase now listed turns the section to Regenerate", async () => {
	const server = fakeServer({
		"/network/user": ({ n }) =>
			json(200, { network_user: { auth_types: n === 0 ? ["email"] : ["email", "seedphrase"] } }),
		"/auth/generate-seedphrase": lost,
	});
	const s = await screen(server, "components/SignInMethodsSection");
	assert.equal(server.count("/network/user"), 1);
	await s.button("Generate Seed Phrase").props.onClick();
	await s.page.flush();
	assert.ok(1 < server.count("/network/user"), "the methods are read again");
	assert.match(s.text(), /A recovery phrase may have been made, but it couldn't be shown\. Make a new one to see it\./);
	assert.equal(findAll(s.page.tree(), (n) => n.type === "button" && textOf(n).includes("Generate Seed Phrase") && !textOf(n).includes("Regenerate")).length, 0);
	assert.equal(findAll(s.page.tree(), (n) => n.type === "button" && textOf(n).includes("Regenerate Seed Phrase")).length, 1);
	for (const message of s.errors()) assert.doesNotMatch(message, RAW);
});

// ----- an API key (WEB-7; owner decisions 8 and 12) -----

test("a key create whose outcome is unknown reads the list once, and offers to delete a key with the typed name made since", async () => {
	const server = fakeServer({
		"/account/api-keys": ({ n }) =>
			json(200, {
				api_keys:
					n === 0
						? [{ id: "key-old", name: "synthetic key", create_time: "2020-01-01T00:00:00Z" }]
						: [
								{ id: "key-old", name: "synthetic key", create_time: "2020-01-01T00:00:00Z" },
								{ id: "key-new", name: "synthetic key", create_time: new Date().toISOString() },
							],
			}),
		"/account/api-key": lost,
	});
	const s = await screen(server, "components/ApiKeysSection");
	const name = s.find((n) => n.type === "input" && n.props.placeholder?.startsWith("e.g."), "name input");
	name.props.onChange({ target: { value: "synthetic key" } });
	await s.page.flush();
	await s.button("Generate API Key").props.onClick();
	await s.page.flush();
	assert.equal(server.count("/account/api-keys"), 2, "the list is read once after the press");
	assert.match(s.text(), /A key named “synthetic key” may have been created, but its secret can't be shown again\./);
	await s.button("Delete it").props.onClick();
	await s.page.flush();
	const deleting = s.find((n) => typeof n.type === "function" && n.props.isOpen === true && "isDeleting" in n.props, "delete modal");
	assert.equal(deleting.props.keyName, "synthetic key");
	for (const message of s.errors()) assert.doesNotMatch(message, RAW);
});

test("a key's secret that arrives after the person left the page is shown when they come back, and the browser asks before a reload while it is made", async () => {
	const answer = deferred();
	const server = fakeServer({
		"/account/api-keys": () => json(200, { api_keys: [] }),
		"/account/api-key": async () => {
			await answer.promise;
			return json(200, { id: "key-1", api_key: "synthetic-secret", name: "synthetic key" });
		},
	});
	const s = await screen(server, "components/ApiKeysSection");
	const name = s.find((n) => n.type === "input" && n.props.placeholder?.startsWith("e.g."), "name input");
	name.props.onChange({ target: { value: "synthetic key" } });
	await s.page.flush();
	const pressed = s.button("Generate API Key").props.onClick();
	await s.page.flush();
	assert.equal(s.page.win.count("beforeunload"), 1, "owner decision 12");
	// the person goes to another page; the answer comes; they come back
	answer.resolve();
	await pressed;
	assert.equal(s.page.win.count("beforeunload"), 0);
	await s.page.remount(createHooksRuntime(), "components/ApiKeysSection", () => ({}));
	const created = s.find((n) => typeof n.type === "function" && n.props.apiKey !== undefined, "created modal");
	assert.equal(created.props.isOpen, true);
	assert.equal(created.props.apiKey, "synthetic-secret");
});

// ----- an auth client and an auth code (WEB-6, WEB-13) -----

const accountStubs = {
	"components/PasswordResetModal": stub(),
	"components/DeleteAccountModal": stub(),
	"components/LocationSelectorModal": stub(),
	"components/WireGuardQRModal": stub(),
	"components/SignInMethodsSection": stub(),
	"components/NetworkNameSection": stub(),
};

test("an auth client whose outcome is unknown reads the clients, and offers to remove one made since: never a failure's text", async () => {
	const server = fakeServer({
		"/network/user": () => json(200, { network_user: { user_auth: "person@example.test" } }),
		"/network/auth-client": lost,
		"/network/clients": () =>
			json(200, {
				clients: [
					{ client_id: "client-old", description: "", device_spec: "", create_time: "2020-01-01T00:00:00Z", auth_time: "2020-01-01T00:00:00Z" },
					{ client_id: "client-new", description: "", device_spec: "", create_time: new Date().toISOString(), auth_time: new Date().toISOString() },
				],
			}),
	});
	const s = await screen(server, "components/AccountSettingsSection", {}, accountStubs);
	await s.button("Generate Auth Client").props.onClick();
	await s.page.flush();
	assert.equal(server.count("/network/clients"), 1);
	assert.match(s.text(), /A client may have been made, but its credentials couldn't be shown\. Remove it and generate a new one\./);
	assert.ok(s.button("Remove client client-new"));
	assert.doesNotMatch(s.text(), RAW);
	for (const message of s.errors()) assert.doesNotMatch(message, RAW);
});

test("the browser asks before a reload while an auth client is made, and only then", async () => {
	const answer = deferred();
	const server = fakeServer({
		"/network/user": () => json(200, { network_user: { user_auth: "person@example.test" } }),
		"/network/auth-client": async () => {
			await answer.promise;
			return json(200, { by_client_jwt: "synthetic-client-jwt", proxy_config_result: {} });
		},
	});
	const s = await screen(server, "components/AccountSettingsSection", {}, accountStubs);
	assert.equal(s.page.win.count("beforeunload"), 0);
	const pressed = s.button("Generate Auth Client").props.onClick();
	await s.page.flush();
	assert.equal(s.page.win.count("beforeunload"), 1);
	answer.resolve();
	await pressed;
	assert.equal(s.page.win.count("beforeunload"), 0);
});

test("an auth code whose outcome is unknown is worded by the manager", async () => {
	const server = fakeServer({
		"/network/user": () => json(200, { network_user: { user_auth: "person@example.test" } }),
		"/auth/code-create": lost,
	});
	const s = await screen(server, "components/AccountSettingsSection", {}, accountStubs);
	await s.button("Generate Authentication Code").props.onClick();
	await s.page.flush();
	assert.match(s.text(), /We couldn't confirm a code was made\./);
	assert.doesNotMatch(s.text(), RAW);
	for (const message of s.errors()) assert.doesNotMatch(message, RAW);
});

// ----- a balance code (WEB-5) -----

async function redeemScreen(server) {
	const done = [];
	const s = await screen(server, "components/RedeemTransferBalanceCodeModal", {
		isOpen: true,
		onClose: () => {},
		onSuccess: () => done.push(true),
	});
	const press = async () => {
		const input = s.find((n) => n.type === "input" && n.props.id === "redeemBalanceCode", "code input");
		input.props.ref.current = { value: CODE, focus() {} };
		const form = s.find((n) => n.type === "form", "form");
		await form.props.onSubmit({ preventDefault() {} });
		await s.page.flush();
	};
	return { ...s, done, press };
}

test("a redeem whose outcome is unknown and whose code the network now holds is done, not a failure", async () => {
	const server = fakeServer({
		"/subscription/redeem-balance-code": lost,
		"/account/balance-codes": () =>
			json(200, { balance_codes: [{ balance_code_id: "b", balance_byte_count: 1, redeem_time: "", end_time: "", secret: CODE }] }),
	});
	const s = await redeemScreen(server);
	await s.press();
	assert.equal(server.count("/account/balance-codes"), 1);
	assert.deepEqual(s.done, [true]);
	assert.match(s.text(), /Transfer Balance Code Redeemed Successfully/);
	assert.deepEqual(s.errors(), []);
});

test("a redeem still in progress at its deadline, with no such code yet, couldn't be confirmed: check the balance first", async () => {
	const server = fakeServer({
		"/subscription/redeem-balance-code": () =>
			json(409, { error: "synthetic-body", code: "idempotency_in_progress" }, { "Retry-After": "1" }),
		"/account/balance-codes": () => json(200, { balance_codes: [] }),
	});
	const s = await redeemScreen(server);
	await s.press();
	assert.deepEqual(s.errors(), [
		"We couldn't confirm the code was redeemed. Check your balance before trying again.",
	]);
	assert.deepEqual(s.done, []);
});

test("after an unknown redeem, the next press's already_redeemed is the redeem that went through", async () => {
	const server = fakeServer({
		"/subscription/redeem-balance-code": ({ n }) =>
			n === 0
				? json(409, { error: "synthetic-body", code: "idempotency_in_progress" })
				: json(200, { error: { code: "already_redeemed", message: "Balance code already redeemed." } }),
		"/account/balance-codes": () => {
			throw new TypeError("Failed to fetch");
		},
	});
	const s = await redeemScreen(server);
	await s.press();
	assert.deepEqual(s.done, []);
	await s.press();
	assert.deepEqual(s.done, [true]);
	for (const message of s.errors()) assert.doesNotMatch(message, RAW);
});

// ----- offline clients, in bulk (WEB-13) -----

test("a bulk removal whose outcome is unknown reads the clients once, and takes off the list only those gone", async () => {
	const old = "2020-01-01T00:00:00Z";
	const clients = [
		{ client_id: "client-a", auth_time: old, connections: [] },
		{ client_id: "client-b", auth_time: old, connections: [] },
	];
	const removed = [];
	const server = fakeServer({
		"/network/remove-clients": lost,
		"/network/clients": () => json(200, { clients: [clients[1]] }),
	});
	const s = await screen(server, "components/BulkDeleteForm", {
		clients,
		onClientsRemoved: (ids) => removed.push(ids),
	});
	const confirm = s.find((n) => typeof n.type === "function" && n.props.title === "Confirm Bulk Delete", "confirm");
	await confirm.props.onConfirm();
	await s.page.flush();
	assert.equal(server.count("/network/clients"), 1);
	assert.deepEqual(removed, [["client-a"]]);
	assert.deepEqual(s.errors(), ["We couldn't confirm the removal. The list shows what's still there."]);
});

// ----- a password reset (WEB-11) -----

test("a password reset whose outcome is unknown says the code may have been sent", async () => {
	const server = fakeServer({ "/auth/password-reset": lost });
	const s = await screen(server, "components/PasswordResetModal", {
		isOpen: true,
		onClose: () => {},
		userEmail: "person@example.test",
	});
	const send = findAll(s.page.tree(), (n) => n.type === "button" && typeof n.props.onClick === "function" && /Send/i.test(textOf(n)));
	assert.equal(send.length, 1);
	await send[0].props.onClick();
	await s.page.flush();
	assert.deepEqual(s.errors(), [
		"We couldn't confirm the code was sent. Check your inbox before asking again.",
	]);
});
