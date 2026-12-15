// How the reliability window of GET /network/reliability draws, by the sdk's
// rule (sdk reliability_chart.go, ReliabilityChartOf), which the manager
// cannot call: it talks to the api without the sdk.
//
// When the whole network's provider count falls fast, the scorer sets those
// minutes aside for everyone. A bucket with no data for any network is excused
// (reliability_window.excused): it counts against no one, so no series draws a
// point in it, a zero or otherwise. Every series breaks there, a band in the
// hairline colour fills the gap, and the legend explains the band. The server
// fills an excused bucket from a neighbouring one and leaves it out of the
// mean; an older server sends no flags and its set-aside buckets as zeros, and
// a missing flag is false. The mean is the server's, never recomputed here.

import type { ReliabilityWindow } from './types';

/** A stretch of consecutive buckets: the first, and the one after the last. */
export interface ReliabilityChartRun {
  start: number;
  end: number;
}

export interface ReliabilityChart {
  /** the buckets on the x axis, excused ones included: the longest list's */
  bucketCount: number;
  /** per bucket, true when excused */
  excused: boolean[];
  /** the stretches of excused buckets, in order: a gap under a band */
  excusedRuns: ReliabilityChartRun[];
  /** whether the legend explains the band: only when a bucket is excused */
  showExcusedLegend: boolean;
}

/** How `window` draws; no window draws nothing. */
export function reliabilityChartOf(window: ReliabilityWindow | null | undefined): ReliabilityChart {
  const bucketCount = window
    ? Math.max(
        window.reliability_weights?.length ?? 0,
        window.client_counts?.length ?? 0,
        window.total_client_counts?.length ?? 0,
      )
    : 0;
  const flags = window?.excused ?? [];
  const excused: boolean[] = [];
  const excusedRuns: ReliabilityChartRun[] = [];
  for (let i = 0; i < bucketCount; i += 1) {
    const bucketExcused = flags[i] === true;
    excused.push(bucketExcused);
    if (!bucketExcused) continue;
    const last = excusedRuns[excusedRuns.length - 1];
    if (last && last.end === i) {
      last.end = i + 1;
    } else {
      excusedRuns.push({ start: i, end: i + 1 });
    }
  }
  return { bucketCount, excused, excusedRuns, showExcusedLegend: excusedRuns.length > 0 };
}

/**
 * A series' values as the chart plots them: an excused bucket is a gap (null,
 * which chart.js leaves undrawn), never a point.
 */
export function reliabilitySeries(values: number[] | null | undefined, chart: ReliabilityChart): (number | null)[] {
  return (values ?? []).map((value, i) => (chart.excused[i] ? null : value));
}
