import { DEFAULT_EFFORT, MODEL_MAP } from './models';
import type { AAConfig, AAConfigRaw } from '../types';

/** All 35 Artificial Analysis benchmark configurations (AA charts, 2026-12-04). */
const RAW_CONFIGS: AAConfigRaw[] = [
  {
    "id": "gemini-4-argon-high",
    "modelId": "gemini-4-argon",
    "aaName": "Gemini 4 Argon (high)",
    "effort": "high",
    "score": 51,
    "timeDirect": 25,
    "tokensTotal": 116,
    "tokensAnswer": 48,
    "tokensReasoning": 68
  },
  {
    "id": "gemini-4-argon-med",
    "modelId": "gemini-4-argon",
    "aaName": "Gemini 4 Argon (medium)",
    "effort": "medium",
    "score": 48,
    "timeDirect": 23.8,
    "tokensTotal": 100,
    "tokensAnswer": 45,
    "tokensReasoning": 55
  },
  {
    "id": "kimi-k3.1-pro",
    "modelId": "kimi-k3.1-pro",
    "aaName": "Kimi K3.1 Pro",
    "effort": "standard",
    "score": 47,
    "timeDirect": 38.1,
    "tokensTotal": 72,
    "tokensAnswer": 28,
    "tokensReasoning": 44
  },
  {
    "id": "qwen4-max",
    "modelId": "qwen4-max",
    "aaName": "Qwen4 Max",
    "effort": "standard",
    "score": 43,
    "timeDirect": 19.2,
    "tokensTotal": 105,
    "tokensAnswer": 36,
    "tokensReasoning": 69
  },
  {
    "id": "glm-5.4-max",
    "modelId": "glm-5.4",
    "aaName": "GLM-5.4 (max)",
    "effort": "max",
    "score": 42,
    "timeDirect": 15.1,
    "tokensTotal": 79,
    "tokensAnswer": 32,
    "tokensReasoning": 47
  },
  {
    "id": "step-5",
    "modelId": "step-5",
    "aaName": "Step 5",
    "effort": "standard",
    "score": 40,
    "timeDirect": 7.9,
    "tokensTotal": 53,
    "tokensAnswer": 23,
    "tokensReasoning": 30
  },
  {
    "id": "muse-spark-1.3-max",
    "modelId": "muse-spark-1.3",
    "aaName": "Muse Spark 1.3 (max)",
    "effort": "max",
    "score": 37,
    "timeDirect": 16.4,
    "tokensTotal": 91,
    "tokensAnswer": 37,
    "tokensReasoning": 55
  },
  {
    "id": "grok-4.7-xhigh",
    "modelId": "grok-4.7",
    "aaName": "Grok 4.7 (xhigh)",
    "effort": "xhigh",
    "score": 35,
    "timeDirect": 20.2,
    "tokensTotal": 105,
    "tokensAnswer": 35,
    "tokensReasoning": 69
  },
  {
    "id": "grok-4.7-high",
    "modelId": "grok-4.7",
    "aaName": "Grok 4.7 (high)",
    "effort": "high",
    "score": 35,
    "timeDirect": 16.8,
    "tokensTotal": 89,
    "tokensAnswer": 31,
    "tokensReasoning": 58
  },
  {
    "id": "tencent-hy4",
    "modelId": "hy4",
    "aaName": "Tencent Hy4",
    "effort": "standard",
    "score": 35,
    "timeDirect": 13.5,
    "tokensTotal": 78,
    "tokensAnswer": 23,
    "tokensReasoning": 55
  },
  {
    "id": "qwen3.8-max-0902",
    "modelId": "qwen3.8-max",
    "aaName": "Qwen3.8 Max (0902)",
    "effort": "standard",
    "score": 34,
    "timeDirect": 48.5,
    "tokensTotal": 171,
    "tokensAnswer": 51,
    "tokensReasoning": 120
  },
  {
    "id": "ds-v4.1-flash-max",
    "modelId": "deepseek-v4.1-flash",
    "aaName": "DeepSeek V4.1 Flash 1017 (max)",
    "effort": "max",
    "score": 32,
    "timeDirect": 14.6,
    "tokensTotal": 139,
    "tokensAnswer": 48,
    "tokensReasoning": 91
  },
  {
    "id": "glm-5.3-max",
    "modelId": "glm-5.3",
    "aaName": "GLM-5.3 (max)",
    "effort": "max",
    "score": 32,
    "timeDirect": 23.6,
    "tokensTotal": 119,
    "tokensAnswer": 34,
    "tokensReasoning": 85
  },
  {
    "id": "grok-4.7-low",
    "modelId": "grok-4.7",
    "aaName": "Grok 4.7 (low)",
    "effort": "low",
    "score": 31,
    "timeDirect": 8.2,
    "tokensTotal": 43,
    "tokensAnswer": 21,
    "tokensReasoning": 22
  },
  {
    "id": "minimax-m3.1-flash",
    "modelId": "minimax-m3.1-flash",
    "aaName": "MiniMax-M3.1-Flash",
    "effort": "standard",
    "score": 29,
    "timeDirect": 19.1,
    "tokensTotal": 138,
    "tokensAnswer": 35,
    "tokensReasoning": 103
  },
  {
    "id": "ds-v4.1-flash-high",
    "modelId": "deepseek-v4.1-flash",
    "aaName": "DeepSeek V4.1 Flash 1017 (high)",
    "effort": "high",
    "score": 29,
    "timeDirect": 11.2,
    "tokensTotal": 110,
    "tokensAnswer": 36,
    "tokensReasoning": 75
  },
  {
    "id": "qwen3.8-flash-next",
    "modelId": "qwen3.8-flash",
    "aaName": "Qwen3.8-Flash-Next",
    "effort": "standard",
    "score": 28,
    "timeDirect": 29.4,
    "tokensTotal": 148,
    "tokensAnswer": 50,
    "tokensReasoning": 97
  },
  {
    "id": "gpt-6-luna-max",
    "modelId": "gpt-6-luna",
    "aaName": "GPT-6 Luna (max)",
    "effort": "max",
    "score": 28,
    "timeDirect": 9,
    "tokensTotal": 75,
    "tokensAnswer": 18,
    "tokensReasoning": 58
  },
  {
    "id": "glm-5.3-flash-max",
    "modelId": "glm-5.3-flash",
    "aaName": "GLM-5.3-Flash (max)",
    "effort": "max",
    "score": 28,
    "timeDirect": 42.2,
    "tokensTotal": 134,
    "tokensAnswer": 32,
    "tokensReasoning": 103
  },
  {
    "id": "mimo-v2.6-flash",
    "modelId": "mimo-v2.6-flash",
    "aaName": "MiMo-V2.6-Flash",
    "effort": "standard",
    "score": 27,
    "timeDirect": 66.1,
    "tokensTotal": 132,
    "tokensAnswer": 32,
    "tokensReasoning": 100
  },
  {
    "id": "tencent-hy4-flash",
    "modelId": "hy4-flash",
    "aaName": "Tencent Hy4 Flash",
    "effort": "standard",
    "score": 24,
    "timeDirect": 4.5,
    "tokensTotal": 41,
    "tokensAnswer": 16,
    "tokensReasoning": 25
  },
  {
    "id": "gpt-5.6-luna-max",
    "modelId": "gpt-5.6-luna",
    "aaName": "GPT-5.6 Luna (max)",
    "effort": "max",
    "score": 24,
    "timeDirect": 11.8,
    "tokensTotal": 59,
    "tokensAnswer": 21,
    "tokensReasoning": 38
  },
  {
    "id": "gpt-6-luna-xhigh",
    "modelId": "gpt-6-luna",
    "aaName": "GPT-6 Luna (xhigh)",
    "effort": "xhigh",
    "score": 23,
    "timeDirect": 5.6,
    "tokensTotal": 44,
    "tokensAnswer": 14,
    "tokensReasoning": 30
  },
  {
    "id": "glm-5.3-low",
    "modelId": "glm-5.3",
    "aaName": "GLM-5.3 (low)",
    "effort": "low",
    "score": 23,
    "timeDirect": 11.7,
    "tokensTotal": 52,
    "tokensAnswer": 16,
    "tokensReasoning": 36
  },
  {
    "id": "ds-v4-pro-max",
    "modelId": "deepseek-v4-pro",
    "aaName": "DeepSeek V4 Pro 0813 (max)",
    "effort": "max",
    "score": 23,
    "timeDirect": 21.9,
    "tokensTotal": 99,
    "tokensAnswer": 38,
    "tokensReasoning": 61
  },
  {
    "id": "gpt-6-luna-high",
    "modelId": "gpt-6-luna",
    "aaName": "GPT-6 Luna (high)",
    "effort": "high",
    "score": 21,
    "timeDirect": 4.4,
    "tokensTotal": 33,
    "tokensAnswer": 11,
    "tokensReasoning": 22
  },
  {
    "id": "ds-v4-pro-high",
    "modelId": "deepseek-v4-pro",
    "aaName": "DeepSeek V4 Pro 0813 (high)",
    "effort": "high",
    "score": 21,
    "timeDirect": 15.8,
    "tokensTotal": 70,
    "tokensAnswer": 25,
    "tokensReasoning": 45
  },
  {
    "id": "minimax-m3",
    "modelId": "minimax-m3",
    "aaName": "MiniMax-M3",
    "effort": "standard",
    "score": 19,
    "timeDirect": 17.4,
    "tokensTotal": 92,
    "tokensAnswer": 46,
    "tokensReasoning": 46
  },
  {
    "id": "ds-v4.1-flash-nonr",
    "modelId": "deepseek-v4.1-flash",
    "aaName": "DeepSeek V4.1 Flash 1017 (non-reasoning)",
    "effort": "non-reasoning",
    "score": 19,
    "timeDirect": 6.8,
    "tokensTotal": 65,
    "tokensAnswer": 65,
    "tokensReasoning": 0
  },
  {
    "id": "gpt-6-luna-medium",
    "modelId": "gpt-6-luna",
    "aaName": "GPT-6 Luna (medium)",
    "effort": "medium",
    "score": 18,
    "timeDirect": 2.6,
    "tokensTotal": 20,
    "tokensAnswer": 9,
    "tokensReasoning": 11
  },
  {
    "id": "beam-1.0",
    "modelId": "beam-contrib",
    "aaName": "Beam 1.0",
    "effort": "standard",
    "score": 18,
    "timeDirect": 1.6,
    "tokensTotal": 34,
    "tokensAnswer": 12,
    "tokensReasoning": 22
  },
  {
    "id": "kimi-k3-low",
    "modelId": "kimi-k3",
    "aaName": "Kimi K3 (low)",
    "effort": "low",
    "score": 17,
    "timeDirect": 19.2,
    "tokensTotal": 40,
    "tokensAnswer": 13,
    "tokensReasoning": 27
  },
  {
    "id": "ds-v4-pro-nonr",
    "modelId": "deepseek-v4-pro",
    "aaName": "DeepSeek V4 Pro 0813 (non-reasoning)",
    "effort": "non-reasoning",
    "score": 13,
    "timeDirect": 16.4,
    "tokensTotal": 72,
    "tokensAnswer": 72,
    "tokensReasoning": 0
  },
  {
    "id": "gpt-6-luna-low",
    "modelId": "gpt-6-luna",
    "aaName": "GPT-6 Luna (low)",
    "effort": "low",
    "score": 10,
    "timeDirect": 0.5,
    "tokensTotal": 3,
    "tokensAnswer": 1,
    "tokensReasoning": 2,
    "splitEstimated": true
  },
  {
    "id": "gpt-6-luna-nonr",
    "modelId": "gpt-6-luna",
    "aaName": "GPT-6 Luna (non-reasoning)",
    "effort": "non-reasoning",
    "score": 9,
    "timeDirect": 1.6,
    "tokensTotal": 10,
    "tokensAnswer": 10,
    "tokensReasoning": 0
  }
];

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
