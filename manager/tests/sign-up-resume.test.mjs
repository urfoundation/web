// A sign-up whose answer was lost resumes with its idempotency key (WEB-1,
// WEB-2; owner decisions 3 and 13), through api.ts's createNetworkInstant and
// createNetwork (src/services/signUpResume.ts, the manager's copy of the
// sdk's SignUpResume). The fake server below keeps network create's answers by
// key, as the server's record does for 5 minutes: a request sent again under
// the first key gets the first account, and its recovery phrase, which exists
// nowhere else; a request under a new key, or none, makes another account.
//
// The instant sign-up's pending record (its key, the request's hash, its start,
// its switches, the api server's mark; no secret) is kept in localStorage,
// shared by tabs, so a reload resumes it; an email, phone or wallet sign-up
// waits in memory only. Keys are on here, as once the rollout gate opens;
// with them off nothing waits.
import assert from "node:assert/strict";
import test from "node:test";

import { createAppModules, fakeStorage } from "./helpers/app-modules.mjs";

const KEY_HEADER = "X-UR-Idempotency-Key";
const STORE_KEY = "urnPendingSignUp";
const quiet = { log: () => {}, warn: () => {}, error: () => {}, info: () => {} };
const ADDRESS = "person@example.test";
const PASSWORD = "synthetic-password";
const NAME = "synthetic-network";

const json = (status, body = {}) =>
	new Response(JSON.stringify(body), {
		status,
		headers: { "Content-Type": "application/json" },
	});

/** A server that keeps network create's answers by key, and loses the answers
 * `lose` names (by the request's number, from 0). */
function networkCreateServer({ lose = () => false, status = () => 200 } = {}) {
	const byKey = new Map();
	const networks = [];
	const requests = [];
	const fetch = async (url, init) => {
		const key = new Headers(init.headers).get(KEY_HEADER);
		const n = requests.length;
		requests.push({ url, key, body: init.body });
		const answerStatus = status(n);
		let answer;
		if (answerStatus !== 200) {
			answer = { error: "synthetic" };
		} else if (key !== null && byKey.has(key)) {
			answer = byKey.get(key);
		} else {
			const id = networks.length + 1;
			networks.push({ id, body: init.body });
			answer = {
				network: { by_jwt: `synthetic-jwt-${id}`, network_id: `net-${id}`, network_name: `drawn-${id}` },
				seedphrase: `synthetic phrase ${id}`,
			};
			if (key !== null) byKey.set(key, answer);
		}
		if (lose(n)) throw new TypeError("Failed to fetch");
		return json(answerStatus, answer);
	};
	return { fetch, requests, networks };
}

/** api.ts over `fetch` and `storage`, keys on, each operation ending at its
 * first unknown outcome (no retry inside it) */
function loadApi({ fetch, storage = fakeStorage(), sendKeys = true }) {
	const api = createAppModules({
		globals: { fetch, localStorage: storage, console: quiet, crypto: globalThis.crypto },
	}).load("services/api");
	api.idempotentOperationSettings.sendKeys = sendKeys;
	api.idempotentOperationSettings.retryIntervalMillis = 0;
	return api;
}

const emailForm = (password = PASSWORD) => ({
	user_name: NAME,
	user_auth: ADDRESS,
	password,
	network_name: NAME,
	terms: true,
});

test("an instant sign-up whose answer was lost: the next press resends the first request under its key, and gets the first account and its phrase", async () => {
	const server = networkCreateServer({ lose: (n) => n === 0 });
	const api = loadApi({ fetch: server.fetch });
	const lost = await api.createNetworkInstant();
	const again = await api.createNetworkInstant();
	assert.equal(server.networks.length, 1, "one account, not a second");
	assert.equal(again.seedphrase, "synthetic phrase 1", "the first account's phrase");
	assert.equal(again.network.by_jwt, "synthetic-jwt-1");
	assert.equal(again.error, undefined);
	assert.notEqual(server.requests[0].key, null);
	assert.equal(server.requests[1].key, server.requests[0].key);
	assert.equal(server.requests[1].body, server.requests[0].body);
	assert.equal(server.requests[0].body, JSON.stringify({ terms: true }));
	assert.equal(lost.error.kind, "outcome_unknown");
	assert.equal(lost.seedphrase, undefined);
});

test("a reload resumes the instant sign-up from localStorage, as another tab does", async () => {
	const storage = fakeStorage();
	const server = networkCreateServer({ lose: (n) => n === 0 });
	await loadApi({ fetch: server.fetch, storage }).createNetworkInstant();
	assert.ok(storage.data.has(STORE_KEY), "the waiting sign-up is kept in localStorage");
	const record = JSON.parse(storage.data.get(STORE_KEY));
	// the record keeps no secret, and names the api server
	assert.deepEqual(Object.keys(record).sort(), ["fingerprint", "key", "server_mark", "start_time_millis"]);
	assert.equal(record.server_mark, "default");

	const reloaded = loadApi({ fetch: server.fetch, storage });
	assert.notEqual(reloaded.pendingSignUp(true), null);
	const again = await reloaded.createNetworkInstant();
	assert.equal(again.seedphrase, "synthetic phrase 1");
	assert.equal(server.requests[1].key, server.requests[0].key);
	assert.equal(server.networks.length, 1);
	// the definitive answer ends it
	assert.equal(storage.data.has(STORE_KEY), false);
	assert.equal(reloaded.pendingSignUp(true), null);
});

test("past the 4-minute window, or on another api server, a press is a new sign-up with a new key", async () => {
	for (const change of [
		(record) => ({ ...record, start_time_millis: Date.now() - 240_001 }),
		(record) => ({ ...record, server_mark: "https://api.other.example.test" }),
	]) {
		const storage = fakeStorage();
		const server = networkCreateServer({ lose: (n) => n === 0 });
		const api = loadApi({ fetch: server.fetch, storage });
		await api.createNetworkInstant();
		assert.ok(storage.data.has(STORE_KEY), "the waiting sign-up is kept in localStorage");
		storage.data.set(STORE_KEY, JSON.stringify(change(JSON.parse(storage.data.get(STORE_KEY)))));
		assert.equal(api.pendingSignUp(true), null);
		const again = await api.createNetworkInstant();
		assert.equal(again.seedphrase, "synthetic phrase 2");
		assert.notEqual(server.requests[1].key, server.requests[0].key);
		assert.notEqual(server.requests[1].key, null);
	}
});

test("a definitive answer ends a waiting sign-up; a 503 keeps it", async () => {
	{
		// 429: refused, recorded by nothing that could resume
		const storage = fakeStorage();
		const server = networkCreateServer({ lose: (n) => n === 0, status: (n) => (n === 1 ? 429 : 200) });
		const api = loadApi({ fetch: server.fetch, storage });
		await api.createNetworkInstant();
		const refused = await api.createNetworkInstant();
		assert.equal(refused.error.status, 429);
		assert.equal(refused.error.message, "Too many signups from this address today. Please try again tomorrow.");
		assert.equal(storage.data.has(STORE_KEY), false);
	}
	{
		const storage = fakeStorage();
		const server = networkCreateServer({ lose: (n) => n === 0, status: (n) => (n === 1 ? 503 : 200) });
		const api = loadApi({ fetch: server.fetch, storage });
		await api.createNetworkInstant();
		const busy = await api.createNetworkInstant();
		assert.equal(busy.error.kind, "retry_shortly");
		assert.equal(storage.data.has(STORE_KEY), true);
		const third = await api.createNetworkInstant();
		assert.equal(third.seedphrase, "synthetic phrase 1");
		assert.equal(server.requests[2].key, server.requests[0].key);
	}
});

test("an email sign-up whose answer was lost resumes in memory with the same request; a changed password is a new sign-up", async () => {
	const server = networkCreateServer({ lose: (n) => n === 0 });
	const api = loadApi({ fetch: server.fetch });
	const lost = await api.createNetwork(emailForm());
	const pending = api.pendingSignUp?.(false);
	const pendingInstant = api.pendingSignUp?.(true);
	const again = await api.createNetwork(emailForm());
	assert.equal(server.requests[1].key, server.requests[0].key);
	assert.equal(server.requests[1].body, server.requests[0].body);
	assert.equal(server.networks.length, 1);
	assert.equal(again.network.by_jwt, "synthetic-jwt-1");
	assert.equal(lost.error.kind, "outcome_unknown");
	assert.equal(pending.userAuth, ADDRESS);
	assert.equal(pending.networkName, NAME);
	// nothing of it in storage: its body holds a password
	assert.equal(pendingInstant, null);

	const other = networkCreateServer({ lose: (n) => n === 0 });
	const api2 = loadApi({ fetch: other.fetch });
	await api2.createNetwork(emailForm());
	await api2.createNetwork(emailForm("another-synthetic-password"));
	assert.notEqual(other.requests[1].key, other.requests[0].key);
});

test("with keys off, as shipped, nothing waits: each press is sent once, without a key", async () => {
	const storage = fakeStorage();
	const server = networkCreateServer({ lose: (n) => n === 0 });
	const api = loadApi({ fetch: server.fetch, storage, sendKeys: false });
	const lost = await api.createNetworkInstant();
	assert.equal(lost.error.kind, "failed");
	assert.equal(api.pendingSignUp(true), null);
	assert.equal(storage.data.has(STORE_KEY), false);
	assert.deepEqual(server.requests.map((r) => r.key), [null]);
});

test("a sign-out ends the waiting instant sign-up, so a shared browser never resumes it into another person's hands", async () => {
	const storage = fakeStorage();
	const server = networkCreateServer({ lose: (n) => n === 0 });
	const modules = createAppModules({
		globals: { fetch: server.fetch, localStorage: storage, console: quiet, crypto: globalThis.crypto },
	});
	const api = modules.load("services/api");
	api.idempotentOperationSettings.sendKeys = true;
	api.idempotentOperationSettings.retryIntervalMillis = 0;
	await api.createNetworkInstant();
	assert.equal(storage.data.has(STORE_KEY), true);
	modules.load("services/sessionBinding").clearSession(storage);
	assert.equal(storage.data.has(STORE_KEY), false);
	assert.equal(api.pendingSignUp(true), null);
});
