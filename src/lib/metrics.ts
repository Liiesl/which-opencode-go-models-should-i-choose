import { MODEL_MAP } from './data/models';
import type { AAConfig, FilterState, GoModel, Plan, Quota } from './types';

export function getEffSpeed(cfg: AAConfig, opencodeSpeed: boolean): number {
	return cfg.selfHosted && opencodeSpeed ? cfg.tokPerSecDirect * 0.5 : cfg.tokPerSecDirect;
}

export function getEffTime(cfg: AAConfig, opencodeSpeed: boolean): number {
	return cfg.selfHosted && opencodeSpeed ? cfg.timeDirect * 2 : cfg.timeDirect;
}

export function getQuota(m: GoModel, plan: Plan): Quota {
	return plan === 'go' ? { req: m.goReq, limit: m.goLimit } : { req: m.plusReq, limit: m.plusLimit };
}

/** AA-level quota: anchor at the model's default-effort listing, scale by inverse output tokens. */
export function getConfigQuota(cfg: AAConfig, plan: Plan): Quota {
	const q = getQuota(MODEL_MAP[cfg.modelId], plan);
	if (!Number.isFinite(q.req) || !cfg.quotaFactor || cfg.quotaFactor === 1) return q;
	return { req: q.req * cfg.quotaFactor, limit: q.limit };
}

// OpenCode Go usage limits: 20% per 5 hours, 50% per week, 100% per month.
export function getMonthlyTasks(m: GoModel, plan: Plan): number {
	const q = getQuota(m, plan);
	return Number.isFinite(q.req) ? q.req * 5 : Infinity;
}

export function getWeeklyTasks(m: GoModel, plan: Plan): number {
	const q = getQuota(m, plan);
	return Number.isFinite(q.req) ? q.req * 2.5 : Infinity;
}

export function getCostRatio(m: GoModel, plan: Plan): number {
	const q = getQuota(m, plan);
	if (!Number.isFinite(q.req) || !Number.isFinite(q.limit)) return 0;
	return q.limit / q.req;
}

export function getConfigMonthlyTasks(cfg: AAConfig, plan: Plan): number {
	const q = getConfigQuota(cfg, plan);
	return Number.isFinite(q.req) ? q.req * 5 : Infinity;
}

export function getConfigWeeklyTasks(cfg: AAConfig, plan: Plan): number {
	const q = getConfigQuota(cfg, plan);
	return Number.isFinite(q.req) ? q.req * 2.5 : Infinity;
}

export function getConfigCostRatio(cfg: AAConfig, plan: Plan): number {
	const q = getConfigQuota(cfg, plan);
	if (!Number.isFinite(q.req) || !Number.isFinite(q.limit)) return 0;
	return q.limit / q.req;
}

export function fmtNum(v: number | null | undefined, decimals = 0): string {
	if (v === Infinity) return '∞';
	if (v == null || Number.isNaN(v)) return '—';
	return v.toLocaleString('en-US', {
		minimumFractionDigits: decimals,
		maximumFractionDigits: decimals
	});
}

export function fmtCompact(v: number): string {
	if (v === Infinity) return '∞';
	if (v >= 1_000_000) return (v / 1_000_000).toFixed(v % 1_000_000 === 0 ? 0 : 1) + 'M';
	if (v >= 1000) {
		const k = v / 1000;
		return (k >= 100 ? Math.round(k) : k % 1 === 0 ? k.toFixed(0) : k.toFixed(1)) + 'k';
	}
	if (v < 1 && v > 0) return v.toFixed(1);
	return String(Math.round(v * 10) / 10);
}

export function fmtLimit(v: number): string {
	if (v === Infinity) return '∞';
	return '$' + v.toLocaleString('en-US');
}

export function matchesFilters(item: AAConfig | GoModel, filters: FilterState): boolean {
	const isConfig = 'aaName' in item;
	const m = isConfig ? MODEL_MAP[item.modelId] : item;
	if (filters.hideLimited && (m.limitedRegions || m.limitedTime)) return false;
	if (filters.onlySelfHosted && !m.selfHosted) return false;
	if (filters.provider !== 'ALL' && m.provider !== filters.provider) return false;
	if (filters.search.trim()) {
		const q = filters.search.trim().toLowerCase();
		const hay = ((isConfig ? item.aaName : '') + ' ' + m.name + ' ' + m.provider).toLowerCase();
		if (!hay.includes(q)) return false;
	}
	return true;
}

export function niceLinearTicks(min: number, max: number, count = 6): number[] {
	if (max <= min) return [min, min + 1];
	const range = max - min;
	const rough = range / Math.max(2, count - 1);
	const pow10 = Math.pow(10, Math.floor(Math.log10(rough)));
	const norm = rough / pow10;
	let step: number;
	if (norm <= 1) step = pow10;
	else if (norm <= 2) step = 2 * pow10;
	else if (norm <= 2.5) step = 2.5 * pow10;
	else if (norm <= 5) step = 5 * pow10;
	else step = 10 * pow10;

	const start = Math.floor(min / step) * step;
	const end = Math.ceil(max / step) * step;
	const ticks: number[] = [];
	for (let t = start; t <= end + step * 1e-9; t += step) {
		ticks.push(Math.round(t * 1e6) / 1e6);
	}
	return ticks;
}

export function niceLogTicks(minVal: number, maxVal: number): { min: number; max: number; ticks: number[] } {
	const safeMin = Math.max(0.05, minVal);
	const safeMax = Math.max(safeMin * 2, maxVal);
	const minPow = Math.floor(Math.log10(safeMin));
	const maxPow = Math.ceil(Math.log10(safeMax));
	const mults = [1, 2, 5];
	const all: number[] = [];
	for (let p = minPow - 1; p <= maxPow + 1; p++) {
		for (const m of mults) {
			all.push(Math.round(m * Math.pow(10, p) * 1e6) / 1e6);
		}
	}
	let low = all[0];
	for (const v of all) if (v <= safeMin) low = v;
	let high = all[all.length - 1];
	for (let i = all.length - 1; i >= 0; i--) if (all[i] >= safeMax) high = all[i];
	const ticks = all.filter((v) => v >= low - 1e-9 && v <= high + 1e-9);
	return { min: low, max: high, ticks };
}

export function round1(v: number): number {
	return Math.round(v * 10) / 10;
}

/** Label text used in the scatter plot and quota chart. */
export function shortLabel(aaName: string): string {
	return aaName
		.replace(' 1017', '')
		.replace(' 0813', '')
		.replace(' (0902)', '')
		.replace(' (non-reasoning)', ' (non-r)');
}
