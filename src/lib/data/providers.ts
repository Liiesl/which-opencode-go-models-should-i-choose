import { asset } from '$app/paths';
import type { ProviderInfo } from '../types';

/**
 * Provider identity colors, drawn from the OpenCode data palette.
 * `color` is the dark tone for the light theme; `light` is the lifted tone
 * used on the dark theme. Locally vendored Lobe Icons logos stay brand-colored.
 */
export const PROVIDERS: Record<string, ProviderInfo> = {
  "Google": {
    "color": "#059669",
    "light": "#34d399",
    "short": "G",
    "icon": "google"
  },
  "Kimi": {
    "color": "#1d6fd1",
    "light": "#4ba8ff",
    "short": "K",
    "icon": "kimi"
  },
  "Qwen": {
    "color": "#c2410c",
    "light": "#ff7a00",
    "short": "Q",
    "icon": "qwen"
  },
  "Z.ai": {
    "color": "#6d5ce7",
    "light": "#998af4",
    "short": "Z",
    "icon": "zai"
  },
  "StepFun": {
    "color": "#0e7490",
    "light": "#22d3ee",
    "short": "S",
    "icon": "stepfun"
  },
  "Meta": {
    "color": "#4d5f7d",
    "light": "#7b8db0",
    "short": "M",
    "icon": "meta"
  },
  "xAI": {
    "color": "#6b5d80",
    "light": "#9e8fb2",
    "short": "X",
    "icon": "xai"
  },
  "Tencent": {
    "color": "#4d7c0f",
    "light": "#a3e635",
    "short": "T",
    "icon": "tencent"
  },
  "DeepSeek": {
    "color": "#3d4be0",
    "light": "#5b6cf9",
    "short": "D",
    "icon": "deepseek"
  },
  "MiniMax": {
    "color": "#c026d3",
    "light": "#e65cff",
    "short": "MM",
    "icon": "minimax"
  },
  "OpenAI": {
    "color": "#52525b",
    "light": "#c4c4cc",
    "short": "O",
    "icon": "openai"
  },
  "Xiaomi": {
    "color": "#a16207",
    "light": "#facc15",
    "short": "Mi",
    "icon": "xiaomi"
  },
  "Beam": {
    "color": "#4d7358",
    "light": "#79a188",
    "short": "B"
  },
  "Anthropic": {
    "color": "#8a5c40",
    "light": "#b08b74",
    "short": "A",
    "icon": "anthropic"
  },
  "LongCat": {
    "color": "#3f3f46",
    "light": "#8b8b93",
    "short": "LC",
    "icon": "longcat"
  },
  "Iceman": {
    "color": "#4a6b7a",
    "light": "#6f96a6",
    "short": "Ic"
  }
};

/** Theme-aware chart mark: the darker tone on light, the lifted tone on dark. */
export function providerChartColor(provider: string, dark = false): string {
  const info = PROVIDERS[provider];
  if (!info) return dark ? "#8b8b93" : "#52525b";
  return dark ? info.light : info.color;
}

/** Theme-aware logo URL, or null for labs without an available logo. */
export function providerIcon(provider: string, dark = false): string | null {
  const icon = PROVIDERS[provider]?.icon;
  const file = `provider-icons/${icon}-${dark ? 'dark' : 'light'}.svg` as Parameters<typeof asset>[0];
  return icon ? asset(file) : null;
}

/**
 * Mono marks fill their whole viewBox, so they need a smaller box than the
 * color logos (which have built-in padding) to read at the same visual size.
 */
export function providerIconScale(provider: string): number {
  if (provider === 'DeepSeek') return 0.85;
  if (['Z.ai', 'xAI', 'OpenAI', 'Xiaomi', 'Anthropic', 'LongCat'].includes(provider)) return 0.62;
  return 0.75;
}
