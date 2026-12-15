// The idempotency keys of the manager's keyed POSTs (src/services/api.ts). The
// api runs a keyed POST to a route that deduplicates at most once and answers a
// repeat of its key with the first answer, so a retry after a lost answer gets
// that answer instead of a second account, code, client, key or redeem. Every
// POST of the manager to a route the server keys carries a key once sendKeys is
// on (WEB-8), and none while it is off, as shipped (owner decision 16): each
// keyed call runs both ways below. One call is one
// operation, which the manager starts once per press: inside the call, a
// request whose outcome is unknown is sent again with the call's key until the
// operation's deadline, and a call made again, as a user who presses again
// makes it, carries a new key. Any other answer ends the call, and the server's
// 409 idempotency_outcome_unknown fails it. No request starts after the
// deadline, however late the wait before it ended (WEB-9). A key goes only to the build's own
// api server, and only once sendKeys is on: a browser refuses a request whose
// header the api's CORS preflight does not allow. api.ts is Vite code
// (import.meta.env), so it is compiled here and run against a fake fetch and a
// fake localStorage. No test waits on a clock: the operations' clock is a fake
// one the test moves, and requests in flight are held by a promise the test
// releases.
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

import { createAppModules, fakeStorage } from "./helpers/app-modules.mjs";

const source = fs.readFileSync(
	new URL("../src/services/api.ts", import.meta.url),
	"utf8",
);

const KEY_HEADER = "X-UR-Idempotency-Key";
// crypto.randomUUID: 36 characters, version 4
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

// synthetic request data
const ADDRESS = "person@example.test";
const TOKEN = "synthetic-token";
const CODE = "SYNTHETIC-BALANCE-CODE-0001";
const PROXY = { description: "synthetic proxy", device_spec: "synthetic" };
const CLIENT_ID = "00000000-0000-4000-8000-000000000001";
const PASSWORD = "synthetic-password";
const NAME = "synthetic-network";
const PHRASE = "synthetic phrase words";
const WALLET = {
	wallet_address: "SyntheticWalletAddress",
	wallet_message: "synthetic message",
	wallet_signature: "c3ludGhldGlj",
	blockchain: "solana",
	challenge: "synthetic-challenge",
	timestamp: 1,
};

/** api.ts compiled for node, with the modules it imports. `crypto` is what the
 * modules see as crypto. */
function loadApi({ fetch, stored = {}, crypto = globalThis.crypto, storage = fakeStorage(stored) }) {
	assert.ok(source.includes("import.meta.env.VITE_API_BASE"));
	const quiet = { log: () => {}, warn: () => {}, error: () => {}, info: () => {} };
	return createAppModules({
		globals: { fetch, localStorage: storage, console: quiet, crypto },
	}).load("services/api");
}

/** api.ts with keys sent, as once the api servers allow the key's header, on a
 * fake clock: `clock.waits` lists each wait between requests, and a wait moves
 * `clock.now` */
function keyedApi(options) {
	const api = loadApi(options);
	api.idempotentOperationSettings.sendKeys = true;
	const clock = { now: 1_000, waits: [] };
	api.idempotentOperationClock.now = () => clock.now;
	api.idempotentOperationClock.sleep = async (millis) => {
		clock.waits.push(millis);
		clock.now += millis;
	};
	api.clock = clock;
	return api;
}

/** A fetch that records each request with its key, and answers it with the
 * next answer: a Response, an Error to throw, or a function making either. */
function recordingFetch(answers) {
	const requests = [];
	const fetch = async (url, init) => {
		requests.push({ url, init, key: new Headers(init.headers).get(KEY_HEADER) });
		const next = answers.shift();
		if (next instanceof Error) throw next;
		return typeof next === "function" ? next() : next;
	};
	return { fetch, requests };
}

const json = (status, body = {}, headers = {}) =>
	new Response(JSON.stringify(body), {
		status,
		headers: { "Content-Type": "application/json", ...headers },
	});

/** the manager's POSTs to the routes the api deduplicates: all twelve of the
 * server's keyed routes it calls (WEB-8), sign-up and sign-in each way */
const KEYED_CALLS = [
	["/auth/verify-send", (api) => api.sendVerificationCode(ADDRESS)],
	["/network/auth-client", (api) => api.createAuthClient(TOKEN, PROXY)],
	[
		"/subscription/redeem-balance-code",
		(api) => api.redeemTransferBalanceCode(CODE, TOKEN),
	],
	["/network/remove-clients", (api) => api.removeClients(TOKEN, [CLIENT_ID])],
	[
		"/auth/network-create",
		(api) =>
			api.createNetwork({
				user_name: NAME,
				user_auth: ADDRESS,
				password: PASSWORD,
				network_name: NAME,
				terms: true,
			}),
	],
	["/auth/network-create", (api) => api.createNetworkInstant()],
	["/auth/login-with-password", (api) => api.loginWithPassword(ADDRESS, PASSWORD)],
	["/auth/login", (api) => api.loginWithWallet(WALLET)],
	["/auth/login", (api) => api.loginWithSeedphrase(PHRASE)],
	["/auth/password-reset", (api) => api.requestPasswordReset(ADDRESS)],
	["/auth/code-create", (api) => api.createAuthCode(TOKEN, 2, 1)],
	["/account/api-key", (api) => api.createApiKey(TOKEN, "synthetic key")],
	["/auth/generate-seedphrase", (api) => api.generateSeedphrase(TOKEN)],
	["/auth/regenerate-seedphrase", (api) => api.regenerateSeedphrase(TOKEN)],
];

/** the keyed calls that carry the session's token */
const SIGNED_OUT_ROUTES = new Set([
	"/auth/verify-send",
	"/auth/network-create",
	"/auth/login-with-password",
	"/auth/login",
	"/auth/password-reset",
]);

test("as shipped no POST carries a key: a browser refuses a header the api's CORS preflight does not allow", async () => {
	// Turn sendKeys on only once the api servers allow X-UR-Idempotency-Key
	// in Access-Control-Allow-Headers and idempotency.yml is in every vault
	// (owner decision 16); this test changes with that switch.
	const { fetch, requests } = recordingFetch(KEYED_CALLS.map(() => json(200)));
	const api = loadApi({ fetch });
	assert.equal(api.defaultIdempotentOperationSettings().sendKeys, false);
	for (const [, call] of KEYED_CALLS) await call(api);
	assert.deepEqual(
		requests.map((request) => [request.url.replace("https://api.bringyour.com", ""), request.key]),
		KEYED_CALLS.map(([route]) => [route, null]),
	);
	// the request is the one the call built, as before keys
	assert.equal(requests[2].init.headers.Authorization, `Bearer ${TOKEN}`);
	assert.equal(requests[2].init.body, JSON.stringify({ secret: CODE }));
});

test("each keyed call carries a random 36-character key of its own to the build's api server, and keeps its own headers", async () => {
	for (const [route, call] of KEYED_CALLS) {
		const { fetch, requests } = recordingFetch([json(200)]);
		await call(keyedApi({ fetch }));
		assert.equal(requests.length, 1, route);
		assert.equal(requests[0].url, `https://api.bringyour.com${route}`);
		assert.equal(requests[0].init.method, "POST", route);
		assert.match(requests[0].key, UUID, route);
		const headers = new Headers(requests[0].init.headers);
		assert.equal(headers.get("Content-Type"), "application/json", route);
		assert.equal(
			headers.get("Authorization"),
			SIGNED_OUT_ROUTES.has(route) ? null : `Bearer ${TOKEN}`,
			route,
		);
	}
	// a custom api server's preflight may not allow the header
	const { fetch, requests } = recordingFetch([json(200)]);
	const custom = keyedApi({ fetch, stored: { urApiBase: "https://api.example.test" } });
	await custom.createAuthClient(TOKEN, PROXY);
	assert.deepEqual(
		requests.map((request) => [request.url, request.key]),
		[["https://api.example.test/network/auth-client", null]],
	);
});

test("a POST to any other route, and a GET, carries no key", async () => {
	const { fetch, requests } = recordingFetch([
		json(200, {}),
		json(200, { url: "https://billing.example.test/p/session/synthetic" }),
		json(200, {}),
		json(200, { by_jwt: "synthetic" }),
		json(200, { network_user: { network_name: "synthetic" } }),
	]);
	const api = keyedApi({ fetch });
	await api.removeClient(TOKEN, CLIENT_ID);
	await api.createCustomerPortal(TOKEN);
	await api.addAuthMethod(TOKEN, { user_auth: ADDRESS, password: PASSWORD });
	// code sign-in's natural key is the body's request_id (WEB-12)
	await api.login("SYNTHETIC-CODE");
	await api.fetchNetworkUser(TOKEN);
	assert.deepEqual(
		requests.map((request) => [request.url, request.key]),
		[
			["https://api.bringyour.com/network/remove-client", null],
			["https://api.bringyour.com/stripe/customer-portal", null],
			["https://api.bringyour.com/auth/add-auth", null],
			["https://api.bringyour.com/auth/code-login", null],
			["https://api.bringyour.com/network/user", null],
		],
	);
});

// The server's keyed routes (server routeidempotency/routes.go, every "POST"
// entry with a Policy). A POST of api.ts to one of them that is a plain fetch
// sends no key once sendKeys is on: this fails for it, and for the next keyed
// route someone adds that way (WEB-8).
const SERVER_KEYED_ROUTES = [
	"/account/api-key", "/auth/code-create", "/auth/email-change",
	"/auth/email-change/confirm", "/auth/generate-seedphrase", "/auth/login",
	"/auth/login-with-password", "/auth/network-create", "/auth/password-reset",
	"/auth/regenerate-seedphrase", "/auth/verify-send", "/device/confirm-adopt",
	"/device/create-adopt-code", "/device/create-share-code",
	"/feedback/send-feedback", "/friends/apply", "/lag/drift-test",
	"/lag/drift-test/start", "/lag/session", "/lag/track",
	"/network/auth-client", "/network/client-exit/rotate",
	"/network/extender-activate", "/network/proxy/openvpn-profile",
	"/network/proxy/rotate-exit", "/network/proxy/wg-config",
	"/network/remove-clients", "/pay/crypto/intent", "/pay/crypto/requote",
	"/pay/data/checkout", "/pay/data/crypto-intent", "/pay/data/solana-intent",
	"/pay/gamma/claim", "/pay/gamma/intent", "/pay/gift/checkout",
	"/pay/gift/crypto-intent", "/pay/gift/gamma-intent",
	"/preferences/set-preferences", "/services/contact-sales",
	"/sn/claim-relay/claim-now", "/sn/fleet/top-up", "/sn/wallet/disconnect",
	"/sn/wallet/disconnect-code", "/solana/payment-intent",
	"/stripe/create-checkout-session", "/stripe/payment-intent",
	"/subscription/create-payment-id", "/subscription/redeem-balance-code",
	"/subscription/stripe/payment-sheet",
	"/subscription/verify-apple-transaction",
	"/subscription/verify-play-purchase",
	"/subscription/verify-stripe-checkout", "/wallet/circle-init",
	"/x402/purchase",
];

test("no POST of api.ts to a route the server keys is a plain fetch", () => {
	const plain = [];
	for (const match of source.matchAll(/fetch\(\s*`\$\{getApiBase\(\)\}(\/[^`?]*)`([^;]*?)method:\s*"POST"/gs)) {
		if (SERVER_KEYED_ROUTES.includes(match[1])) plain.push(match[1]);
	}
	assert.deepEqual(plain, []);
	// the guard sees a plain POST when there is one
	assert.ok(
		/fetch\(\s*`\$\{getApiBase\(\)\}\/network\/remove-client`/.test(source),
	);
});

test("a request that got no answer is sent again inside the call with its key, and the call made again carries a new key", async () => {
	const { fetch, requests } = recordingFetch([
		new TypeError("Failed to fetch"),
		json(200, { transfer_balance: { transfer_balance_id: "synthetic" } }),
		json(200, { transfer_balance: { transfer_balance_id: "synthetic-2" } }),
	]);
	const api = keyedApi({ fetch });
	const redeemed = await api.redeemTransferBalanceCode(CODE, TOKEN);
	assert.equal(redeemed.transfer_balance.transfer_balance_id, "synthetic");
	assert.deepEqual(api.clock.waits, [1000]);
	const again = await api.redeemTransferBalanceCode(CODE, TOKEN);
	assert.equal(again.transfer_balance.transfer_balance_id, "synthetic-2");
	assert.equal(requests.length, 3);
	assert.match(requests[0].key, UUID);
	assert.equal(requests[1].key, requests[0].key, "the call's own retry of the request that got no answer");
	assert.notEqual(requests[2].key, requests[0].key, "a call made again is a new operation");
});

test("another copy in progress is no answer: the call sends again with its key after the server's Retry-After", async () => {
	const inProgress = (headers) =>
		json(409, { error: "synthetic", code: "idempotency_in_progress" }, headers);
	const { fetch, requests } = recordingFetch([
		inProgress({ "Retry-After": "3" }),
		inProgress({}),
		json(200, { client_id: "synthetic-client" }),
	]);
	const api = keyedApi({ fetch });
	const created = await api.createAuthClient(TOKEN, PROXY);
	assert.equal(created.client_id, "synthetic-client");
	// the server's 3 s over the first 1 s, then the doubled 2 s
	assert.deepEqual(api.clock.waits, [3000, 2000]);
	assert.equal(requests.length, 3);
	assert.equal(requests[1].key, requests[0].key);
	assert.equal(requests[2].key, requests[0].key);
});

test("an answer whose body does not arrive whole is no answer: the call sends again with its key", async () => {
	const cut = () =>
		new Response(
			new ReadableStream({
				start(controller) {
					controller.enqueue(new TextEncoder().encode('{"client_id":"synth'));
					controller.error(new TypeError("terminated"));
				},
			}),
			{ status: 200, headers: { "Content-Type": "application/json" } },
		);
	const { fetch, requests } = recordingFetch([
		cut,
		json(200, { client_id: "synthetic-client" }),
	]);
	const api = keyedApi({ fetch });
	const created = await api.createAuthClient(TOKEN, PROXY);
	assert.equal(created.client_id, "synthetic-client");
	assert.equal(requests.length, 2);
	assert.equal(requests[1].key, requests[0].key);
});

test("any answer the server gave ends the call with one request, and the next call carries a new key", async () => {
	for (const [status, body] of [
		[200, { client_id: "synthetic-client" }],
		[400, { error: { message: "synthetic" } }],
		[422, { error: "synthetic", code: "idempotency_key_reused" }],
		// answers the server does not keep for the key: the caller reports
		// them as before keys, and a user who presses again starts anew
		[401, { error: { message: "synthetic" } }],
		[429, { error: { message: "synthetic" } }],
		[500, { error: { message: "synthetic" } }],
		[503, { error: "synthetic", code: "idempotency_unavailable" }],
		// the handler's own conflict, and an answer too large to keep
		[409, { error: { message: "synthetic" } }],
		[409, { error: "synthetic", code: "idempotency_answer_not_retained" }],
	]) {
		const { fetch, requests } = recordingFetch([json(status, body), json(200)]);
		const api = keyedApi({ fetch });
		await api.createAuthClient(TOKEN, PROXY);
		assert.equal(requests.length, 1, `${status} ${JSON.stringify(body)}`);
		await api.createAuthClient(TOKEN, PROXY);
		assert.notEqual(requests[1].key, requests[0].key, String(status));
		assert.deepEqual(api.clock.waits, [], String(status));
	}
});

test("the server's 409 idempotency_outcome_unknown fails the call with its outcome unknown, and nothing is sent again", async () => {
	const { fetch, requests } = recordingFetch([
		json(409, { error: "synthetic", code: "idempotency_outcome_unknown" }),
		json(200),
	]);
	const api = keyedApi({ fetch });
	const redeemed = await api.redeemTransferBalanceCode(CODE, TOKEN);
	assert.equal(redeemed.error.kind, "outcome_unknown");
	assert.equal(requests.length, 1);
	assert.deepEqual(api.clock.waits, []);
});

test("an operation whose outcome is unknown at its deadline fails, and sends nothing after it", async () => {
	const answers = Array.from({ length: 20 }, () => new TypeError("Failed to fetch"));
	const { fetch, requests } = recordingFetch(answers);
	const api = keyedApi({ fetch });
	const started = api.clock.now;
	const sent = await api.sendVerificationCode(ADDRESS);
	assert.equal(sent.error.kind, "outcome_unknown");
	// waits of 1, 2, 4 and 8 s, then 10 s each, while the next request would
	// still leave before the 60 s deadline
	assert.deepEqual(api.clock.waits, [1000, 2000, 4000, 8000, 10000, 10000, 10000, 10000]);
	assert.equal(requests.length, 9);
	assert.ok(api.clock.now - started < api.defaultIdempotentOperationSettings().timeoutMillis);
	assert.ok(requests.every((request) => request.key === requests[0].key));
	// nothing more, on a timer or otherwise
	await new Promise((resolve) => setImmediate(resolve));
	assert.equal(requests.length, 9);
});

test("a request never starts after the deadline, however late the wait before it ended (WEB-9)", async () => {
	// a hidden tab's timers, a laptop that slept: the wait ends two minutes late
	const { fetch, requests } = recordingFetch([
		new TypeError("Failed to fetch"),
		json(200, { transfer_balance: { transfer_balance_id: "synthetic" } }),
	]);
	const api = keyedApi({ fetch });
	api.idempotentOperationClock.sleep = async (millis) => {
		api.clock.waits.push(millis);
		api.clock.now += millis + 120_000;
	};
	const redeemed = await api.redeemTransferBalanceCode(CODE, TOKEN);
	assert.equal(requests.length, 1, "nothing is sent after the deadline");
	assert.deepEqual(api.clock.waits, [1000]);
	assert.equal(redeemed.error.kind, "outcome_unknown");
});

test("two calls in flight at once are two operations with two keys", async () => {
	let release;
	const held = new Promise((resolve) => {
		release = resolve;
	});
	const { fetch, requests } = recordingFetch([
		() => held.then(() => json(200)),
		() => held.then(() => json(200)),
	]);
	const api = keyedApi({ fetch });
	// each call sends its request before it first waits
	const first = api.createAuthClient(TOKEN, PROXY);
	const second = api.createAuthClient(TOKEN, PROXY);
	assert.equal(requests.length, 2);
	assert.match(requests[1].key, UUID);
	assert.notEqual(requests[1].key, requests[0].key);
	release();
	await Promise.all([first, second]);
});

test("an operation sends one request at a time, and nothing once it ended", async () => {
	let release;
	const held = new Promise((resolve) => {
		release = resolve;
	});
	const { fetch, requests } = recordingFetch([() => held.then(() => json(200))]);
	const api = keyedApi({ fetch });
	const operation = new api.IdempotentOperation(api.idempotentOperationSettings);
	const url = "https://api.bringyour.com/network/auth-client";
	const init = { method: "POST", body: "{}" };
	const inFlight = operation.post(url, init);
	await assert.rejects(operation.post(url, init), /in flight/);
	release();
	assert.equal((await inFlight).status, 200);
	await assert.rejects(operation.post(url, init), /already ended/);
	assert.equal(requests.length, 1);
});

test("what an answer means for its operation is what it means to connect's IdempotentOperation", () => {
	const api = loadApi({ fetch: async () => json(200) });
	const outcome = api.idempotencyOutcomeOf;
	assert.equal(outcome(null, null), "unknown");
	for (const status of [200, 201, 204, 299, 300, 302, 399, 400, 404, 410, 413, 422, 451, 499]) {
		assert.equal(outcome(status, null), "answered", String(status));
	}
	for (const status of [100, 199, 401, 402, 403, 408, 412, 425, 429, 500, 502, 503, 504, 599]) {
		assert.equal(outcome(status, null), "notFinal", String(status));
	}
	assert.equal(outcome(409, "idempotency_in_progress"), "unknown");
	assert.equal(outcome(409, "idempotency_answer_not_retained"), "answered");
	assert.equal(outcome(409, "idempotency_outcome_unknown"), "outcomeLost");
	assert.equal(outcome(409, null), "notFinal");
	assert.equal(outcome(409, "synthetic_conflict"), "notFinal");
});
