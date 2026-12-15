// Code sign-in (POST /auth/code-login, WEB-12) takes its natural key from the
// body's request_id: the server answers a request id it has seen as it
// answered it. The manager sends one per code, the same on a retry of the code
// after a lost answer, so a single-use code (ur.io's Operator Client link, the
// extension's code) whose answer was lost signs in on the retry instead of
// being refused as used. Once the server answered, the code's id is dropped.
import assert from "node:assert/strict";
import test from "node:test";

import { createAppModules, fakeStorage } from "./helpers/app-modules.mjs";

const quiet = { log: () => {}, warn: () => {}, error: () => {}, info: () => {} };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

function loadApi(answers) {
	const requests = [];
	const fetch = async (url, init) => {
		requests.push(JSON.parse(init.body));
		const next = answers.shift();
		if (next instanceof Error) throw next;
		return next;
	};
	const api = createAppModules({
		globals: { fetch, localStorage: fakeStorage(), console: quiet, crypto: globalThis.crypto },
	}).load("services/api");
	return { api, requests };
}

const json = (status, body = {}) =>
	new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

test("a code whose answer was lost is sent again with the same request id, and gets its answer", async () => {
	const { api, requests } = loadApi([
		new TypeError("Failed to fetch"),
		json(200, { by_jwt: "synthetic-jwt" }),
	]);
	const lost = await api.login("SYNTHETIC-CODE-1");
	const again = await api.login("SYNTHETIC-CODE-1");
	assert.match(requests[0].request_id ?? "", UUID);
	assert.equal(requests[1].request_id, requests[0].request_id);
	assert.equal(requests[1].auth_code, "SYNTHETIC-CODE-1");
	assert.equal(again.by_jwt, "synthetic-jwt");
	assert.equal(lost.error.kind, "failed");
});

test("each code has its own request id, and a code that was answered gets a new one", async () => {
	const { api, requests } = loadApi([
		json(200, { by_jwt: "synthetic-jwt" }),
		json(200, { by_jwt: "synthetic-jwt-2" }),
		json(200, { error: { message: "Invalid code." } }),
	]);
	await api.login("SYNTHETIC-CODE-1");
	await api.login("SYNTHETIC-CODE-2");
	await api.login("SYNTHETIC-CODE-1");
	assert.match(requests[0].request_id ?? "", UUID);
	assert.notEqual(requests[1].request_id, requests[0].request_id);
	assert.notEqual(requests[2].request_id, requests[0].request_id, "answered: the code's id was dropped");
});
