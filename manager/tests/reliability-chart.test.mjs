// The reliability chart on the Data Stats tab (src/services/reliabilityChart.ts,
// the sdk's rule in reliability_chart.go).
//
// When the whole network's provider count falls fast, the scorer sets those
// minutes aside for everyone. A bucket with no data for any network came back
// from GET /network/reliability as 0, and the chart drew it, so every
// provider's chart dipped at the same moments and read as outages (owner,
// 2026-12-14). The server now flags such a bucket (reliability_window.excused);
// the chart draws it as a gap under a band, never as a point.
import assert from "node:assert/strict";
import test from "node:test";

import { reliabilityChartOf, reliabilitySeries } from "../src/services/reliabilityChart.ts";

// a synthetic answer's window: bucket 2 and 3 excused, their values the zeros
// an older server sent
const window = (fields) => ({
	mean_reliability_weight: 0.88,
	min_time_unix_milli: 0,
	min_bucket_number: 0,
	max_time_unix_milli: 0,
	max_bucket_number: 0,
	bucket_duration_seconds: 900,
	max_client_count: 3,
	max_total_client_count: 4,
	reliability_weights: [0.9, 0.85, 0, 0, 0.9],
	client_counts: [3, 3, 0, 0, 3],
	total_client_counts: [4, 4, 0, 0, 4],
	country_multipliers: [],
	...fields,
});

test("an excused bucket is a gap in every series, never a point, its zero included", () => {
	const answer = window({ excused: [false, false, true, true, false] });
	const chart = reliabilityChartOf(answer);
	for (const values of [answer.reliability_weights, answer.client_counts, answer.total_client_counts]) {
		const series = reliabilitySeries(values, chart);
		assert.deepEqual(series.slice(2, 4), [null, null], "the excused buckets draw nothing");
		assert.ok(!series.includes(0), `a zero point is drawn: ${JSON.stringify(series)}`);
	}
	assert.deepEqual(chart.excusedRuns, [{ start: 2, end: 4 }]);
	assert.equal(chart.showExcusedLegend, true);
});

test("the server's fill of an excused bucket is not drawn either", () => {
	const answer = window({
		reliability_weights: [0.9, 0.85, 0.85, 0.9],
		client_counts: [3, 2, 2, 3],
		total_client_counts: [4, 3, 3, 4],
		excused: [false, false, true, false],
	});
	const chart = reliabilityChartOf(answer);
	assert.deepEqual(reliabilitySeries(answer.reliability_weights, chart), [0.9, 0.85, null, 0.9]);
});

test("an older server sends no flags: nothing is excused, and its zeros draw as before", () => {
	const answer = window({});
	const chart = reliabilityChartOf(answer);
	assert.deepEqual(chart.excused, [false, false, false, false, false]);
	assert.deepEqual(chart.excusedRuns, []);
	assert.equal(chart.showExcusedLegend, false);
	assert.deepEqual(reliabilitySeries(answer.reliability_weights, chart), [0.9, 0.85, 0, 0, 0.9]);
});

test("a bucket only this network missed is its own outage, drawn as a zero", () => {
	const answer = window({ excused: [false, false, false, false, false] });
	const chart = reliabilityChartOf(answer);
	assert.deepEqual(reliabilitySeries(answer.client_counts, chart), [3, 3, 0, 0, 3]);
	assert.equal(chart.showExcusedLegend, false);
});

test("a flag the answer does not carry is false, and runs at either end are kept", () => {
	const chart = reliabilityChartOf(window({ excused: [true, false, false, false] }));
	assert.deepEqual(chart.excused, [true, false, false, false, false]);
	assert.deepEqual(reliabilityChartOf(window({ excused: [true, true, false, true, true] })).excusedRuns, [
		{ start: 0, end: 2 },
		{ start: 3, end: 5 },
	]);
});

test("no window draws nothing", () => {
	assert.deepEqual(reliabilityChartOf(null), { bucketCount: 0, excused: [], excusedRuns: [], showExcusedLegend: false });
});
