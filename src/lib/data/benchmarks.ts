import { RAW_CONFIGS } from './snapshot';
import { DEFAULT_EFFORT, MODEL_MAP } from './models';
import type { AAConfig, AAConfigRaw } from '../types';

/** Artificial Analysis benchmark configurations from the latest data snapshot. */

const tokPerSec = (tokensTotal: number, timeDirect: number) => (tokensTotal * 1000) / (timeDirect * 60);

/** Enriched configurations with OpenCode listing quotas and default-effort anchors. */
export const AA_CONFIGS: AAConfig[] = RAW_CONFIGS.map((cfg) => {
	const m = MODEL_MAP[cfg.modelId];
	return {
		...cfg,
		provider: m.provider,
		modelName: m.name,
		selfHosted: m.selfHosted,
		isNew: m.isNew,
		limitedRegions: m.limitedRegions,
		limitedTime: m.limitedTime,
		goReq: m.goReq,
		goLimit: m.goLimit,
		plusReq: m.plusReq,
		plusLimit: m.plusLimit,
		tokPerSecDirect: tokPerSec(cfg.tokensTotal, cfg.timeDirect),
		defaultEffort: DEFAULT_EFFORT[cfg.modelId] ?? null,
		isDefaultEffort: false,
		quotaFactor: 1
	};
});

/** Peak AA configuration per benchmarked model. */
export const PEAK_BY_MODEL: Record<string, AAConfig> = {};
export const CONFIGS_BY_MODEL: Record<string, AAConfig[]> = {};

for (const cfg of AA_CONFIGS) {
	if (!PEAK_BY_MODEL[cfg.modelId] || cfg.score > PEAK_BY_MODEL[cfg.modelId].score) {
		PEAK_BY_MODEL[cfg.modelId] = cfg;
	}
	(CONFIGS_BY_MODEL[cfg.modelId] ??= []).push(cfg);
}

function findDefaultConfig(modelId: string): AAConfig | null {
	const cfgs = CONFIGS_BY_MODEL[modelId];
	if (!cfgs?.length) return null;
	if (cfgs.length === 1) return cfgs[0];
	const effort = DEFAULT_EFFORT[modelId];
	return (
		cfgs.find((c) => c.effort === effort) ??
		cfgs.find((c) => c.effort === 'standard') ??
		cfgs.slice().sort((a, b) => b.score - a.score)[0]
	);
}

// req_level = OpenCode listing req × (default tokens ÷ level tokens)
for (const cfg of AA_CONFIGS) {
	const base = findDefaultConfig(cfg.modelId);
	cfg.defaultEffort = DEFAULT_EFFORT[cfg.modelId] || base?.effort || null;
	cfg.isDefaultEffort = base?.id === cfg.id;
	cfg.quotaFactor = base ? base.tokensTotal / cfg.tokensTotal : 1;
}
