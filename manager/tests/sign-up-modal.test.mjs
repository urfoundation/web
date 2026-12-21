// The sign-up modal (src/components/SignUpModal.tsx) over the real api and a
// fake server, on the hooks runtime (WEB-1, WEB-2, WEB-11; owner decisions 3,
// 6, 7, 8, 10 and 12). Keys are on, as once the rollout gate opens, and each
// operation ends at its first unknown outcome (no retry inside it), so a lost
// answer is one request.
//
// - The modal cannot be closed while a sign-up runs: an instant sign-up's
//   answer holds the only copy of its recovery phrase.
// - An instant account's session is kept the moment it is made, marked until
//   its phrase is confirmed.
// - While an instant sign-up waits to resume, its terms are locked and the
//   modal says how to finish; the next press gets the first account.
// - The browser asks before a reload while an instant sign-up runs, and only
//   then; its spinner says "Still working…" after 10 s.
// - A name refused as taken may be the person's own new network: a sign-in
//   with the form's details runs before "not available", and no status or
//   body is ever shown.
// - A wallet sign-up waiting to resume sends its signed request again, with no
//   second signature.
// - A code resend whose outcome is unknown says the code may have been sent.
import assert from "node:assert/strict";
import test from "node:test";

import {
	createPage,
	deferred,
	fakeStorage,
	findAll,
	findOne,
	textOf,
} from "./helpers/app-modules.mjs";
import { createHooksRuntime } from "./helpers/hooks-runtime.mjs";

const KEY_HEADER = "X-UR-Idempotency-Key";
const ADDRESS = "person@example.test";
const PASSWORD = "synthetic-password";
const NAME = "synthetic-network";
const RAW = /Failed to fetch|HTTP error|status: \d|Network name not available|may or may not have completed/i;

const json = (status, body = {}) =>
	new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

/** a JWT whose claims name `networkId` (unsigned: the manager only reads it) */
const jwtFor = (networkId) =>
	`e30.${Buffer.from(JSON.stringify({ network_id: networkId })).toString("base64url")}.c2ln`;

/** A server by path. Network create keeps its answers by key, as the server's
 * record does: the same key gets the first answer, a new key a new account. */
function fakeServer({ networkCreate = {}, routes = {} } = {}) {
	const requests = [];
	const byKey = new Map();
	const networks = [];
	const createNetwork = ({ key }) => {
		if (key !== null && byKey.has(key)) return byKey.get(key);
		const id = networks.length + 1;
		networks.push(id);
		const answer = {
			network: { by_jwt: jwtFor(`net-${id}`), network_id: `net-${id}`, network_name: `drawn-${id}` },
			seedphrase: `synthetic phrase ${id}`,
		};
		if (key !== null) byKey.set(key, answer);
		return answer;
	};
	const fetch = async (url, init = {}) => {
		const path = new URL(url).pathname;
		const key = new Headers(init.headers).get(KEY_HEADER);
		const n = requests.filter((r) => r.path === path).length;
		requests.push({ path, key, body: init.body });
		if (path === "/auth/network-create") {
			const { lose = () => false, hold = null, refuse = null } = networkCreate;
			if (refuse) return refuse(n);
			const answer = createNetwork({ key });
			if (hold) await hold.promise;
			if (lose(n)) throw new TypeError("Failed to fetch");
			return json(200, answer);
		}
		const handler = routes[path];
		if (!handler) throw new Error(`no route ${path}`);
		return handler({ n, key, body: init.body });
	};
	return { fetch, requests, networks };
}

/** The modal, open, over `server` */
async function openModal(server, { storage = fakeStorage(), props = {}, connectAndSign } = {}) {
	const hooks = createHooksRuntime();
	const closed = [];
	const signedIn = [];
	const signs = [];
	const page = createPage({
		fetch: server.fetch,
		hooks,
		storage,
		stubs: {
			"hooks/useWalletLogin": {
				useWalletLogin: () => ({
					connectAndSign: async (type) => {
						signs.push(type);
						return connectAndSign ? connectAndSign(signs.length) : null;
					},
					isPhantomAvailable: true,
					isSolflareAvailable: true,
				}),
			},
		},
	});
	const api = page.modules.load("services/api");
	api.idempotentOperationSettings.sendKeys = true;
	api.idempotentOperationSettings.retryIntervalMillis = 0;
	await page.mount("components/SignUpModal", () => ({
		isOpen: true,
		onClose: () => closed.push(true),
		onSuccess: (jwt) => signedIn.push(jwt),
		...props,
	}));
	const button = (text) =>
		findOne(page.tree(), (n) => n.type === "button" && textOf(n).trim() === text, `button "${text}"`);
	const buttonWith = (text) =>
		findOne(page.tree(), (n) => n.type === "button" && textOf(n).includes(text), `button with "${text}"`);
	const input = (match) => findOne(page.tree(), (n) => n.type === "input" && match(n.props), "input");
	return {
		page,
		api,
		closed,
		signedIn,
		signs,
		button,
		buttonWith,
		input,
		text: () => textOf(page.tree()),
		async click(node) {
			const done = node.props.onClick?.({ target: node, currentTarget: node, stopPropagation() {} });
			await page.flush();
			return done;
		},
		async type(match, value) {
			input(match).props.onChange({ target: { value, checked: value } });
			await page.flush();
		},
		async tickTerms() {
			input((p) => p.type === "checkbox").props.onChange({ target: { checked: true } });
			await page.flush();
		},
		/** the phrase modal on screen, or null */
		phraseModal: () =>
			findAll(page.tree(), (n) => typeof n.type === "function" && n.props.seedphrase !== undefined)[0] ?? null,
	};
}

test("the modal stays open while an instant sign-up runs: Escape, the backdrop and the close button do nothing", async () => {
	const hold = deferred();
	const server = fakeServer({ networkCreate: { hold } });
	const m = await openModal(server);
	await m.click(m.button("Instant"));
	await m.tickTerms();
	const pressed = m.click(m.button("Create Instant Account"));
	await m.page.flush();

	m.page.doc.fire("keydown", { key: "Escape" });
	// the backdrop is the portal's outer element
	const backdrop = m.page.tree();
	backdrop.props.onClick({ target: backdrop, currentTarget: backdrop });
	const close = findOne(m.page.tree(), (n) => n.type === "button" && findAll(n, (c) => c.type === "X").length === 1, "close button");
	close.props.onClick();
	await m.page.flush();
	assert.deepEqual(m.closed, [], "nothing closed the modal while the sign-up ran");

	hold.resolve();
	await pressed;
	await m.page.flush();
	assert.equal(m.phraseModal()?.props.seedphrase, "synthetic phrase 1");
});

test("an instant account's session is kept the moment it is made, marked until its phrase is confirmed (owner decision 10)", async () => {
	const storage = fakeStorage();
	const server = fakeServer();
	const m = await openModal(server, { storage });
	await m.click(m.button("Instant"));
	await m.tickTerms();
	await m.click(m.button("Create Instant Account"));
	await m.page.flush();
	assert.equal(m.phraseModal()?.props.seedphrase, "synthetic phrase 1");
	// before the phrase is confirmed
	assert.equal(storage.data.get("byToken"), jwtFor("net-1"), "the session is kept");
	assert.equal(storage.data.get("byTokenServer"), "default");
	assert.equal(storage.data.get("urPhraseUnconfirmed"), "net-1");
	assert.deepEqual(m.signedIn, []);

	m.phraseModal().props.onConfirm();
	await m.page.flush();
	assert.equal(storage.data.has("urPhraseUnconfirmed"), false, "confirmed: the mark goes");
	assert.deepEqual(m.signedIn, [jwtFor("net-1")]);
});

test("an instant sign-up whose answer was lost: the modal says it couldn't confirm, locks the terms, and the next press gets the first account and its phrase", async () => {
	const server = fakeServer({ networkCreate: { lose: (n) => n === 0 } });
	const m = await openModal(server);
	await m.click(m.button("Instant"));
	await m.tickTerms();
	await m.click(m.button("Create Instant Account"));
	await m.page.flush();
	const said = m.text();
	const terms = m.input((p) => p.type === "checkbox");

	await m.click(m.button("Create Instant Account"));
	await m.page.flush();
	assert.equal(server.networks.length, 1, "one account");
	assert.equal(m.phraseModal()?.props.seedphrase, "synthetic phrase 1");
	assert.equal(server.requests[1].key, server.requests[0].key);
	assert.match(said, /couldn't confirm your account was created/);
	assert.doesNotMatch(said, RAW);
	assert.equal(terms.props.checked, true);
	assert.equal(terms.props.disabled, true, "the waiting sign-up's terms are locked (owner decision 7)");
	assert.match(said, /may already have created your account/);
});

test("a reopened modal offers the instant sign-up waiting in this browser, locked to its terms", async () => {
	const storage = fakeStorage();
	const server = fakeServer({ networkCreate: { lose: (n) => n === 0 } });
	const first = await openModal(server, { storage });
	await first.click(first.button("Instant"));
	await first.tickTerms();
	await first.click(first.button("Create Instant Account"));
	// a reload: a new page over the same storage
	const again = await openModal(server, { storage });
	const terms = again.input((p) => p.type === "checkbox");
	assert.equal(terms.props.checked, true);
	assert.equal(terms.props.disabled, true);
	await again.click(again.button("Create Instant Account"));
	await again.page.flush();
	assert.equal(again.phraseModal()?.props.seedphrase, "synthetic phrase 1");
	assert.equal(server.networks.length, 1);
});

test("the browser asks before a reload only while an instant sign-up runs, and its spinner says it is still working after 10 s", async () => {
	const hold = deferred();
	const server = fakeServer({ networkCreate: { hold } });
	const m = await openModal(server);
	await m.click(m.button("Instant"));
	await m.tickTerms();
	assert.equal(m.page.win.count("beforeunload"), 0);
	const pressed = m.click(m.button("Create Instant Account"));
	await m.page.flush();
	assert.equal(m.page.win.count("beforeunload"), 1, "registered while it runs (owner decision 12)");
	assert.doesNotMatch(m.text(), /Still working/);
	await m.page.advance(10_000);
	assert.match(m.text(), /Still working…/, "owner decision 8");
	hold.resolve();
	await pressed;
	await m.page.flush();
	assert.equal(m.page.win.count("beforeunload"), 0, "taken away when it ends");
});

test("an email sign-up refused because the name is taken signs in with the form's details, and goes to the code step: never a status", async () => {
	const server = fakeServer({
		networkCreate: {
			refuse: () => new Response("Network name not available", { status: 409, headers: { "Content-Type": "text/plain" } }),
		},
		routes: {
			"/auth/login-with-password": () => json(200, { verification_required: { user_auth: ADDRESS } }),
		},
	});
	const m = await openModal(server);
	await m.type((p) => p.placeholder === "Pick a unique network name", NAME);
	await m.type((p) => p.placeholder === "Enter your email or phone number", ADDRESS);
	await m.type((p) => p.placeholder === "Create a password", PASSWORD);
	await m.tickTerms();
	const form = findOne(m.page.tree(), (n) => n.type === "form", "form");
	await form.props.onSubmit({ preventDefault() {} });
	await m.page.flush();
	assert.doesNotMatch(m.text(), RAW);
	assert.match(m.text(), /Your account was created\. Enter the code we sent\./);
	assert.match(m.text(), /A verification code was sent to/);
	assert.deepEqual(
		server.requests.map((r) => r.path),
		["/auth/network-create", "/auth/login-with-password"],
	);
});

test("a wallet sign-up whose answer was lost sends its signed request again on the next press, with no second signature (owner decision 6)", async () => {
	const server = fakeServer({ networkCreate: { lose: (n) => n === 0 } });
	const m = await openModal(server, {
		connectAndSign: (n) => ({
			wallet_address: "SyntheticWalletAddress",
			wallet_message: `synthetic message ${n}`,
			wallet_signature: `c3ludGhldGlj${n}`,
			blockchain: "solana",
			challenge: `synthetic-challenge-${n}`,
			timestamp: n,
		}),
	});
	await m.click(m.button("Wallet"));
	await m.type((p) => p.placeholder === "Pick a unique network name", NAME);
	await m.tickTerms();
	await m.click(m.buttonWith("Phantom"));
	await m.page.flush();
	const said = m.text();
	await m.click(m.buttonWith("Phantom"));
	await m.page.flush();
	assert.equal(m.signs.length, 1, "one signature");
	assert.match(said, /couldn't confirm your account was created/);
	assert.equal(server.networks.length, 1);
	assert.equal(server.requests[1].body, server.requests[0].body);
	assert.equal(server.requests[1].key, server.requests[0].key);
	assert.match(m.text(), /Welcome to URnetwork!/);
});

test("a code resend whose outcome is unknown says the code may have been sent, never a failure's text", async () => {
	const server = fakeServer({
		routes: { "/auth/verify-send": () => Promise.reject(new TypeError("Failed to fetch")) },
	});
	const m = await openModal(server, { props: { initialStep: "verify", initialUserAuth: ADDRESS } });
	await m.click(m.button("Resend code"));
	await m.page.flush();
	const errors = m.page.toasts.filter((t) => t.kind === "error").map((t) => t.message);
	assert.deepEqual(errors, [
		"We couldn't confirm the code was sent. Check your inbox before asking again.",
	]);
});
