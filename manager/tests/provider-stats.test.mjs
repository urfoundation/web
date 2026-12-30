// The statistics page (src/services/providerStats.ts, shown by StatsSection).
//
// GET /stats/providers gives a provider's uptime of the last 24 hours in hours
// and its transfer in GiB. The page printed the hours as a percentage, with the
// colors of a percentage, and divided the GiB by 1024 and called them GB. Its
// average counted the providers that are offline, it drew every provider of the
// network at once, and a notice called the figures placeholder data.
//
// The hours are those of the connections that are open now. A provider that
// reconnected has few of them, which says nothing bad, so no color judges them.
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

import {
	PROVIDERS_PER_PAGE,
	formatConnectedHours,
	formatTransferGib,
	providerStatsPage,
	providerStatsTotals,
} from "../src/services/providerStats.ts";

const provider = (fields) => ({
	client_id: "synthetic",
	connected: true,
	connected_events_last_24h: [],
	uptime_last_24h: 0,
	transfer_data_last_24h: 0,
	payout_last_24h: 0,
	search_interest_last_24h: 0,
	contracts_last_24h: 0,
	clients_last_24h: 0,
	...fields,
});

test("the connected time reads as hours", () => {
	assert.equal(formatConnectedHours(24), "24.0 h");
	assert.equal(formatConnectedHours(0.96), "1.0 h");
});

test("transfer is GiB as the api sends it", () => {
	assert.equal(formatTransferGib(4.2), "4.20 GiB");
	assert.equal(formatTransferGib(0), "0.00 GiB");
	// a provider that carried little still shows what it carried
	assert.equal(formatTransferGib(0.5), "512.00 MiB");
	assert.equal(formatTransferGib(1536), "1.50 TiB");
});

test("the average connected time is over the connected providers", () => {
	const totals = providerStatsTotals([
		provider({ uptime_last_24h: 24, transfer_data_last_24h: 3, contracts_last_24h: 2, search_interest_last_24h: 5 }),
		provider({ uptime_last_24h: 12, transfer_data_last_24h: 1, contracts_last_24h: 1 }),
		// offline: no uptime, but what it carried in the window counts
		provider({ connected: false, transfer_data_last_24h: 2, contracts_last_24h: 4, payout_last_24h: 0.25 }),
	]);
	assert.deepEqual(totals, {
		activeProviders: 2,
		averageConnectedHours: 18,
		transferGib: 6,
		payout: 0.25,
		interest: 5,
		contracts: 7,
	});
	assert.equal(providerStatsTotals([provider({ connected: false })]).averageConnectedHours, 0);
	assert.equal(providerStatsTotals([]).averageConnectedHours, 0);
});

test("the table holds one page of a long list, and every provider is on one page", () => {
	const providers = Array.from({ length: 2 * PROVIDERS_PER_PAGE + 1 }, (_, i) => i);
	const pages = [1, 2, 3].map((page) => providerStatsPage(providers, page));
	assert.deepEqual(pages.map((page) => page.providers.length), [PROVIDERS_PER_PAGE, PROVIDERS_PER_PAGE, 1]);
	assert.deepEqual(pages.flatMap((page) => page.providers), providers);
	assert.deepEqual(
		pages.map(({ page, pageCount, first, last }) => [page, pageCount, first, last]),
		[
			[1, 3, 1, PROVIDERS_PER_PAGE],
			[2, 3, PROVIDERS_PER_PAGE + 1, 2 * PROVIDERS_PER_PAGE],
			[3, 3, 2 * PROVIDERS_PER_PAGE + 1, 2 * PROVIDERS_PER_PAGE + 1],
		],
	);
	// a refresh that answers fewer providers than the page shown began at
	assert.equal(providerStatsPage(providers.slice(0, 3), 3).page, 1);
	assert.deepEqual(providerStatsPage([], 1), { providers: [], page: 1, pageCount: 1, first: 0, last: 0 });
});

test("the page shows these figures and no notice of placeholder data", () => {
	const source = fs.readFileSync(new URL("../src/components/StatsSection.tsx", import.meta.url), "utf8");
	assert.match(source, /formatConnectedHours\(provider\.uptime_last_24h\)/);
	assert.match(source, /formatConnectedHours\(totals\.averageConnectedHours\)/);
	assert.match(source, /formatTransferGib\(provider\.transfer_data_last_24h\)/);
	assert.match(source, /formatTransferGib\(totals\.transferGib\)/);
	assert.match(source, /table\.providers\.map\(/);
	assert.match(source, />Connected for</);
	assert.doesNotMatch(source, /Uptime|uptime_last_24h (>=|<)/);
	assert.doesNotMatch(source, /placeholder|under development|stats\.map\(|_last_24h \/ 1024|toFixed\(1\)\}%/i);
});
