// GET /network/clients and GET /account/points answered a network's whole list
// in one answer with no bound, and the points twice over: `network_points` and
// its deprecated `account_points` alias, which the manager read alone. The api
// now answers both a page at a time with `limit` and `cursor`, and the alias
// is being phased out. fetchClients and fetchAccountPoints read every page, the
// largest page at a time, and the points from `network_points`, with the alias
// only from a server before the rename. A failed read is a call's failure,
// its kind and the manager's own words for it (WEB-4, owner decision 5), as
// every other helper's. src/services/api.ts is Vite code (import.meta.env), so
// it is compiled here (tests/helpers/app-modules.mjs) and run against a fake
// api that pages as the server does.
import assert from "node:assert/strict";
import test from "node:test";

import { createAppModules } from "./helpers/app-modules.mjs";

// the server's largest pages (server model/list_page.go)
const NETWORK_CLIENTS_MAX_LIMIT = 500;
const ACCOUNT_POINTS_MAX_LIMIT = 1000;

/** The manager's words for a failure of kind failed (src/services/errorText.ts). */
const FAILED = "Something went wrong. Please try again.";

/** api.ts over `fakeFetch`; what it logs goes to `logged` */
function loadApi(fakeFetch, logged = []) {
	const log = (...a) => logged.push(a);
	const quiet = { log, warn: log, error: log, info: log };
	const noStorage = { getItem: () => null, setItem() {}, removeItem() {} };
	return createAppModules({
		globals: { fetch: fakeFetch, localStorage: noStorage, console: quiet },
	}).load("services/api");
}

/**
 * A fake api for the two lists, which records each request's path and query.
 * `pages: false` is a server before pages: it reads no query and answers the
 * whole list. `aliasOnly` answers the points as a server before the rename,
 * in `account_points` alone. `failCursor` refuses every page after the first;
 * `stuckCursor` names the same next cursor on every page.
 */
function fakeServer({
	clients = [],
	points = [],
	pages = true,
	aliasOnly = false,
	failCursor = false,
	stuckCursor = "",
}) {
	const requests = [];
	const answer = (status, body) => ({
		ok: 200 <= status && status < 300,
		status,
		statusText: "",
		headers: {
			get: (name) =>
				name.toLowerCase() === "content-type"
					? "application/json"
					: null,
		},
		text: async () => JSON.stringify(body),
	});
	const fetch = async (url) => {
		const parsed = new URL(url);
		const query = Object.fromEntries(parsed.searchParams);
		requests.push({ path: parsed.pathname, query });
		const rows =
			parsed.pathname === "/network/clients"
				? clients
				: parsed.pathname === "/account/points"
					? points
					: null;
		if (rows === null) {
			return answer(404, {});
		}
		const paged = pages && ("limit" in query || "cursor" in query);
		if (!paged) {
			if (rows === clients) {
				return answer(200, { clients });
			}
			return answer(
				200,
				aliasOnly
					? { account_points: points }
					: { network_points: points, account_points: points },
			);
		}
		const maxLimit =
			rows === clients
				? NETWORK_CLIENTS_MAX_LIMIT
				: ACCOUNT_POINTS_MAX_LIMIT;
		const limit = "limit" in query ? Number(query.limit) : 100;
		if (!(1 <= limit && limit <= maxLimit)) {
			return answer(400, {});
		}
		if (query.cursor && failCursor) {
			return answer(500, {});
		}
		const start = query.cursor
			? Number(query.cursor.replace("row-", ""))
			: 0;
		const end = Math.min(start + limit, rows.length);
		const nextCursor =
			stuckCursor || (end < rows.length ? `row-${end}` : "");
		const body =
			rows === clients
				? { clients: rows.slice(start, end) }
				: { network_points: rows.slice(start, end) };
		if (nextCursor) {
			body.next_cursor = nextCursor;
		}
		return answer(200, body);
	};
	return { fetch, requests };
}

function syntheticClients(count) {
	return Array.from({ length: count }, (_, i) => ({
		client_id: `00000000-0000-4000-8000-${String(i).padStart(12, "0")}`,
		device_name: `device ${i}`,
	}));
}

function syntheticPoints(count) {
	const events = [
		"payout",
		"payout_linked_account",
		"payout_multiplier",
		"payout_reliability",
	];
	return Array.from({ length: count }, (_, i) => ({
		account_point_id: `00000000-0000-4000-9000-${String(i).padStart(12, "0")}`,
		event: events[i % events.length],
		point_value: 1_000_000 * (1 + (i % 7)),
	}));
}

/** every request asked for a page of `limit`, each after the page before */
function assertPaged(requests, path, limit, pageCount) {
	const pageRequests = requests.filter((request) => request.path === path);
	assert.deepEqual(
		pageRequests.map((request) => request.query),
		Array.from({ length: pageCount }, (_, i) =>
			i === 0
				? { limit: String(limit) }
				: { limit: String(limit), cursor: `row-${i * limit}` },
		),
	);
}

test("fetchClients reads every page of the devices, the largest page at a time", async () => {
	const clients = syntheticClients(2 * NETWORK_CLIENTS_MAX_LIMIT + 234);
	const server = fakeServer({ clients });
	const api = loadApi(server.fetch);

	const result = await api.fetchClients("token");
	assert.equal(result.error, undefined);
	assert.deepEqual(result.clients, clients);
	assertPaged(
		server.requests,
		"/network/clients",
		NETWORK_CLIENTS_MAX_LIMIT,
		3,
	);
});

test("fetchAccountPoints reads every page of network_points, the largest page at a time", async () => {
	const points = syntheticPoints(2 * ACCOUNT_POINTS_MAX_LIMIT + 345);
	const server = fakeServer({ points });
	const api = loadApi(server.fetch);

	const result = await api.fetchAccountPoints("token");
	assert.equal(result.error, undefined);
	assert.deepEqual(result.network_points, points);
	assert.equal("account_points" in result, false);
	assertPaged(
		server.requests,
		"/account/points",
		ACCOUNT_POINTS_MAX_LIMIT,
		3,
	);
});

test("a server before pages answers the whole list to the first request, and one before the rename its alias", async () => {
	const clients = syntheticClients(NETWORK_CLIENTS_MAX_LIMIT + 1);
	const points = syntheticPoints(ACCOUNT_POINTS_MAX_LIMIT + 1);
	for (const aliasOnly of [false, true]) {
		const server = fakeServer({ clients, points, pages: false, aliasOnly });
		const api = loadApi(server.fetch);

		const clientsResult = await api.fetchClients("token");
		assert.equal(clientsResult.error, undefined);
		assert.deepEqual(clientsResult.clients, clients);
		const pointsResult = await api.fetchAccountPoints("token");
		assert.equal(pointsResult.error, undefined);
		assert.deepEqual(pointsResult.network_points, points);
		assert.deepEqual(
			server.requests.map((request) => request.path),
			["/network/clients", "/account/points"],
		);
	}
});

test("a refused page fails the read with its status, and lists nothing", async () => {
	const server = fakeServer({
		clients: syntheticClients(NETWORK_CLIENTS_MAX_LIMIT + 1),
		points: syntheticPoints(ACCOUNT_POINTS_MAX_LIMIT + 1),
		failCursor: true,
	});
	const api = loadApi(server.fetch);

	const refused = { message: FAILED, kind: "failed", retryAfterMillis: 0, status: 500 };
	assert.deepEqual(await api.fetchClients("token"), {
		clients: [],
		error: refused,
	});
	assert.deepEqual(await api.fetchAccountPoints("token"), {
		network_points: [],
		error: refused,
	});
});

test("a next cursor that repeats fails the read rather than read for ever", async () => {
	const server = fakeServer({
		clients: syntheticClients(NETWORK_CLIENTS_MAX_LIMIT + 1),
		points: syntheticPoints(ACCOUNT_POINTS_MAX_LIMIT + 1),
		stuckCursor: "row-1",
	});
	const logged = [];
	const api = loadApi(server.fetch, logged);

	const unended = { message: FAILED, kind: "failed", retryAfterMillis: 0 };
	const clientsResult = await api.fetchClients("token");
	assert.deepEqual(clientsResult, { clients: [], error: unended });
	const pointsResult = await api.fetchAccountPoints("token");
	assert.deepEqual(pointsResult, { network_points: [], error: unended });
	assert.equal(server.requests.length, 4);
	// why the read failed goes to the console only
	const unendedLogs = logged.filter((args) =>
		args.some((a) => a instanceof Error && /did not end/.test(a.message)),
	);
	assert.equal(unendedLogs.length, 2);
});
