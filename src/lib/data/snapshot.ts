import type { AAConfigRaw, GoModel } from '../types';

/** Shape of a dated snapshot under static/data/snapshot/. */
export interface Snapshot {
	ocModels: GoModel[];
	defaultEffort: Record<string, string>;
	aaBench: AAConfigRaw[];
}

/**
 * Every snapshot is inlined at build time; the most recent dated file wins.
 * JSON has no Infinity literal, so unlimited quotas are stored as null and
 * revived here.
 */
const modules = import.meta.glob<{ default: Snapshot }>(
	'/static/data/snapshot/*.json',
	{ eager: true }
);

const snapshots = Object.entries(modules)
	.map(([path, mod]) => ({
		date: path.match(/(\d{4}-\d{2}-\d{2})\.json$/)?.[1] ?? '',
		data: mod.default
	}))
	.filter((s) => s.date)
	.sort((a, b) => a.date.localeCompare(b.date));

const latest = snapshots.at(-1);
if (!latest) throw new Error('No snapshot found at /data/snapshot/');

export const SNAPSHOT_DATE = latest.date;

const reviveModel = (m: GoModel): GoModel => ({
	...m,
	goReq: m.goReq ?? Infinity,
	goLimit: m.goLimit ?? Infinity,
	plusReq: m.plusReq ?? Infinity,
	plusLimit: m.plusLimit ?? Infinity
});

export const GO_MODELS: GoModel[] = latest.data.ocModels.map(reviveModel);
export const DEFAULT_EFFORT: Record<string, string> = latest.data.defaultEffort;
export const RAW_CONFIGS: AAConfigRaw[] = latest.data.aaBench;
