// What a call's failure comes back as (WEB-4, WEB-10): its kind, read by
// apiErrorKindFor (src/services/apiErrorKind.ts, the manager's copy of the
// sdk's classifier) off the failure itself, never off its text, and the
// manager's own words for the kind. The browser's transport errors, a body the
// server sent, the server's idempotency answers and the operation's own
// message never reach the result's message: a page that shows it shows the
// manager's words (owner decisions 1 and 5). A server's refusal, an answer
// with a message a person wrote, keeps its words.
//
// The copy replays the sdk's own vectors (tests/fixtures, a copy of the sdk's
// js/test/api_error_kind_vectors.json), as the sdk's TypeScript twin does.
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

import { createAppModules, fakeStorage } from "./helpers/app-modules.mjs";

const quiet = { log: () => {}, warn: () => {}, error: () => {}, info: () => {} };

const KEY_HEADER = "X-UR-Idempotency-Key";
const TOKEN = "synthetic-token";
const CODE = "SYNTHETIC-BALANCE-CODE-0001";

/** api.ts with keys sent, on a fake clock, over `answers` (a Response, or an Error to throw) */
function keyedApi(answers, { sendKeys = true } = {}) {
	const requests = [];
	const fetch = async (url, init) => {
		requests.push({ url, key: new Headers(init.headers).get(KEY_HEADER) });
		const next = answers.shift();
		if (next instanceof Error) throw next;
		return typeof next === "function" ? next(init) : next;
	};
	const modules = createAppModules({
		globals: { fetch, localStorage: fakeStorage(), console: quiet, crypto: globalThis.crypto },
	});
	const api = modules.load("services/api");
	api.idempotentOperationSettings.sendKeys = sendKeys;
	const clock = { now: 1_000 };
	api.idempotentOperationClock.now = () => clock.now;
	api.idempotentOperationClock.sleep = async (millis) => {
		clock.now += millis;
	};
	return { api, requests, modules };
}

const json = (status, body = {}, headers = {}) =>
	new Response(JSON.stringify(body), {
		status,
		headers: { "Content-Type": "application/json", ...headers },
	});

const text = (status, body, headers = {}) =>
	new Response(body, { status, headers: { "Content-Type": "text/plain", ...headers } });

/** no answer while the deadline's abort is pending: the request is cut off by it */
const hangUntilAborted = (init) =>
	new Promise((_, reject) => {
		init.signal.addEventListener("abort", () =>
			reject(Object.assign(new Error("The operation was aborted."), { name: "AbortError" })),
		);
	});

test("the manager's apiErrorKindFor replays the sdk's vectors", () => {
	const { vectors } = JSON.parse(
		fs.readFileSync(new URL("./fixtures/api-error-kind-vectors.json", import.meta.url), "utf8"),
	);
	const modules = createAppModules({ globals: { console: quiet } });
	const kinds = modules.load("services/apiErrorKind");
	const { ApiHttpError } = modules.load("services/apiHttpError");
	const { IdempotentOperationFailedError } = keyedApi([]).api;
	let replayed = 0;
	for (const v of vectors) {
		const f = v.failure;
		let error;
		if (f === null) {
			error = null;
		} else if (f.not_sent) {
			// the manager reads no token source before sending: never not_sent
			continue;
		} else if (f.keyed) {
			error = new IdempotentOperationFailedError({
				status: f.status,
				code: f.status === 409 ? f.code : undefined,
				retryAfterMillis: f.status === undefined ? undefined : (f.retry_after_seconds ?? 0) * 1000,
				timedOut: f.timeout === true ? true : undefined,
				error: f.network ? new TypeError("Failed to fetch") : undefined,
			});
		} else if (f.status !== undefined) {
			error = new ApiHttpError(
				f.status,
				f.code ? { error: "synthetic", code: f.code } : { error: "synthetic" },
				(f.retry_after_seconds ?? 0) * 1000,
			);
		} else {
			// a call without a key that got no answer, or timed out: the browser's own error
			error = new TypeError("Failed to fetch");
		}
		replayed += 1;
		assert.equal(kinds.apiErrorKindFor(error), v.kind, v.name);
		assert.equal(kinds.apiErrorRetryAfterMillisFor(error), v.retry_after_millis, v.name);
	}
	assert.ok(18 <= replayed, `replayed ${replayed} vectors`);
	// an Error the wasm (or any sdk code) marked is read as it is
	assert.equal(kinds.apiErrorKindFor(Object.assign(new Error("x"), { apiErrorKind: "not_sent" })), "not_sent");
	assert.equal(kinds.apiErrorKindFor(undefined), "");
});

// A keyed call's result for each failure the server or the browser can give,
// with keys on and off. Today's helpers return the failure's text
// ("Failed to fetch", "HTTP error! status: 503", the operation's sentence) and
// no kind, so every row fails there.
const RAW = /Failed to fetch|HTTP error|status: \d|synthetic-body|may or may not have completed|terminated|aborted/i;

const rows = [
	{
		name: "a keyed call whose every request got no answer",
		answers: () => Array.from({ length: 20 }, () => new TypeError("Failed to fetch")),
		kind: "outcome_unknown",
		retryAfterMillis: 0,
	},
	{
		name: "another copy still in progress at the deadline",
		answers: () =>
			Array.from({ length: 20 }, () =>
				json(409, { error: "synthetic-body", code: "idempotency_in_progress" }, { "Retry-After": "1" }),
			),
		kind: "in_progress",
		retryAfterMillis: 1000,
		code: "idempotency_in_progress",
	},
	{
		name: "the server's 409 idempotency_outcome_unknown",
		answers: () => [json(409, { error: "synthetic-body", code: "idempotency_outcome_unknown" })],
		kind: "outcome_unknown",
		retryAfterMillis: 0,
		code: "idempotency_outcome_unknown",
	},
	{
		name: "a 503 with Retry-After 3",
		answers: () => [json(503, { error: "synthetic-body", code: "idempotency_unavailable" }, { "Retry-After": "3" })],
		kind: "retry_shortly",
		retryAfterMillis: 3000,
		status: 503,
		code: "idempotency_unavailable",
	},
	{
		name: "a 400 refusal",
		answers: () => [text(400, "synthetic-body")],
		kind: "failed",
		retryAfterMillis: 0,
		status: 400,
	},
	{
		name: "a key reused for another request (422)",
		answers: () => [json(422, { error: "synthetic-body", code: "idempotency_key_reused" })],
		kind: "failed",
		retryAfterMillis: 0,
		status: 422,
		code: "idempotency_key_reused",
	},
	{
		// it ran, and must not simply be tried again (sdk 1777f390, owner 2026-12-15)
		name: "it ran, and the server kept no answer (409 idempotency_answer_not_retained)",
		answers: () => [json(409, { error: "synthetic-body", code: "idempotency_answer_not_retained" })],
		kind: "outcome_unknown",
		retryAfterMillis: 0,
		status: 409,
		code: "idempotency_answer_not_retained",
	},
	{
		name: "a 500",
		answers: () => [text(500, "synthetic-body panic")],
		kind: "failed",
		retryAfterMillis: 0,
		status: 500,
	},
];

for (const row of rows) {
	test(`a keyed call's failure carries its kind and the manager's words: ${row.name}`, async () => {
		const { api, modules } = keyedApi(row.answers());
		const { error } = await api.redeemTransferBalanceCode(CODE, TOKEN);
		assert.equal(error.kind, row.kind);
		assert.equal(error.retryAfterMillis, row.retryAfterMillis);
		assert.equal(error.status, row.status);
		assert.equal(error.code, row.code);
		assert.doesNotMatch(error.message, RAW);
		const words = modules.load("services/errorText");
		assert.equal(error.message, words.failureText(row.kind));
		// what a screen says: never the message of a failure that may have run
		assert.equal(words.failureMayHaveRun(error), row.kind === "outcome_unknown" || row.kind === "in_progress");
		if (words.failureMayHaveRun(error)) {
			assert.equal(words.errorResultText(error, "couldn't confirm"), "couldn't confirm");
		}
	});
}

test("the deadline cutting off a request that got no answer reads as in progress: its copy may still run", async () => {
	const { api } = keyedApi([hangUntilAborted]);
	// a deadline 1 ms away on a clock that stands still: the request never
	// answers, and the deadline's own timer cuts it
	api.idempotentOperationSettings.timeoutMillis = 1;
	const { error } = await api.redeemTransferBalanceCode(CODE, TOKEN);
	assert.equal(error.kind, "in_progress");
	assert.doesNotMatch(error.message, RAW);
});

test("a call without a key that got no answer is failed, worded by the manager", async () => {
	const { api, requests } = keyedApi([new TypeError("Failed to fetch")], { sendKeys: false });
	const { error } = await api.redeemTransferBalanceCode(CODE, TOKEN);
	assert.equal(requests[0].key, null);
	assert.equal(error.kind, "failed");
	assert.doesNotMatch(error.message, RAW);
});

test("a read that failed is worded by the manager too, and a server's refusal keeps its words", async () => {
	const { api } = keyedApi([new TypeError("Failed to fetch"), json(200, { error: { message: "No can do." } })]);
	const clients = await api.fetchClients(TOKEN);
	assert.equal(clients.error.kind, "failed");
	assert.doesNotMatch(clients.error.message, RAW);
	const redeemed = await api.redeemTransferBalanceCode(CODE, TOKEN);
	assert.deepEqual(redeemed.error, { message: "No can do." });
});
