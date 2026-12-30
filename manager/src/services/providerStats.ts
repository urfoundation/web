/**
 * The figures of the statistics page (GET /stats/providers), shown by
 * StatsSection.
 *
 * Over the last 24 hours the api gives a provider's uptime in hours and its
 * transfer in GiB. The page printed the hours as a percentage and divided the
 * GiB again, so a provider up all day read 24.0% with a red dot and one that
 * carried a few GiB read 0.00 GB.
 */
import type { Provider } from "./types";

/** The hours of the window the api counts over. */
export const STATS_WINDOW_HOURS = 24;

/** How many providers the table draws at a time. */
export const PROVIDERS_PER_PAGE = 50;

export const formatUptimeHours = (hours: number): string =>
	`${hours.toFixed(1)} h`;

/** A figure in GiB, in the unit it reads best in. */
export const formatTransferGib = (gib: number): string => {
	if (1024 <= gib) {
		return `${(gib / 1024).toFixed(2)} TiB`;
	}
	if (0 < gib && gib < 1) {
		return `${(gib * 1024).toFixed(2)} MiB`;
	}
	return `${gib.toFixed(2)} GiB`;
};

export type UptimeLevel = "high" | "fair" | "low";

/** High from 90% of the window on, fair from 70% on. */
export const uptimeLevel = (hours: number): UptimeLevel => {
	const share = hours / STATS_WINDOW_HOURS;
	if (0.9 <= share) {
		return "high";
	}
	return 0.7 <= share ? "fair" : "low";
};

export interface ProviderStatsTotals {
	activeProviders: number;
	/** hours, over the providers that are connected */
	averageUptimeHours: number;
	transferGib: number;
	payout: number;
	interest: number;
	contracts: number;
}

/**
 * The totals over a network's providers. The api counts the uptime of open
 * connections, so a provider that is offline has none, and it is left out of
 * the average instead of pulling it down.
 */
export const providerStatsTotals = (
	providers: Pick<
		Provider,
		| "connected"
		| "uptime_last_24h"
		| "transfer_data_last_24h"
		| "payout_last_24h"
		| "search_interest_last_24h"
		| "contracts_last_24h"
	>[],
): ProviderStatsTotals => {
	const totals: ProviderStatsTotals = {
		activeProviders: 0,
		averageUptimeHours: 0,
		transferGib: 0,
		payout: 0,
		interest: 0,
		contracts: 0,
	};
	let uptimeHours = 0;
	for (const provider of providers) {
		if (provider.connected) {
			totals.activeProviders += 1;
			uptimeHours += provider.uptime_last_24h;
		}
		totals.transferGib += provider.transfer_data_last_24h;
		totals.payout += provider.payout_last_24h;
		totals.interest += provider.search_interest_last_24h;
		totals.contracts += provider.contracts_last_24h;
	}
	if (0 < totals.activeProviders) {
		totals.averageUptimeHours = uptimeHours / totals.activeProviders;
	}
	return totals;
};

export interface ProviderStatsPage<T> {
	providers: T[];
	/** the page shown, from 1: the nearest one there is to the page asked for */
	page: number;
	pageCount: number;
	/** the place in the list of the page's first provider, from 1; 0 for none */
	first: number;
	last: number;
}

/** One page of the table: a large network's whole list is too much to draw. */
export const providerStatsPage = <T>(
	providers: T[],
	page: number,
): ProviderStatsPage<T> => {
	const pageCount = Math.max(1, Math.ceil(providers.length / PROVIDERS_PER_PAGE));
	const shownPage = Math.min(Math.max(1, page), pageCount);
	const start = (shownPage - 1) * PROVIDERS_PER_PAGE;
	const shown = providers.slice(start, start + PROVIDERS_PER_PAGE);
	return {
		providers: shown,
		page: shownPage,
		pageCount,
		first: 0 < shown.length ? start + 1 : 0,
		last: start + shown.length,
	};
};
