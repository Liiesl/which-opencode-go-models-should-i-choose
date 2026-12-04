import type { ProviderInfo } from '../types';

/** Artificial Analysis provider palette, with locally vendored Lobe Icons logos. */
export const PROVIDERS: Record<string, ProviderInfo> = {
  "Google": {
    "color": "#2e9e4f",
    "light": "#68c783",
    "short": "G",
    "icon": "google"
  },
  "Kimi": {
    "color": "#0277e6",
    "light": "#4ea3f5",
    "short": "K",
    "icon": "kimi"
  },
  "Qwen": {
    "color": "#ff6d1f",
    "light": "#ffa166",
    "short": "Q",
    "icon": "qwen"
  },
  "Z.ai": {
    "color": "#1c7ed6",
    "light": "#66aaf0",
    "short": "Z",
    "icon": "zai"
  },
  "StepFun": {
    "color": "#0dc4b3",
    "light": "#5de6d9",
    "short": "S",
    "icon": "stepfun"
  },
  "Meta": {
    "color": "#0082fb",
    "light": "#5ab2ff",
    "short": "M",
    "icon": "meta"
  },
  "xAI": {
    "color": "#6c63cc",
    "light": "#9f99e6",
    "short": "X",
    "icon": "xai"
  },
  "Tencent": {
    "color": "#4daef7",
    "light": "#8fd0ff",
    "short": "T",
    "icon": "tencent"
  },
  "DeepSeek": {
    "color": "#2546e8",
    "light": "#647cf5",
    "short": "D",
    "icon": "deepseek"
  },
  "MiniMax": {
    "color": "#e62e6b",
    "light": "#f4779f",
    "short": "MM",
    "icon": "minimax"
  },
  "OpenAI": {
    "color": "#1f242d",
    "light": "#4b5563",
    "short": "O",
    "icon": "openai"
  },
  "Xiaomi": {
    "color": "#ff6700",
    "light": "#ff9b54",
    "short": "Mi",
    "icon": "xiaomi"
  },
  "Beam": {
    "color": "#1f5930",
    "light": "#488f5d",
    "short": "B"
  },
  "Anthropic": {
    "color": "#d97757",
    "light": "#eb9f86",
    "short": "A",
    "icon": "anthropic"
  },
  "LongCat": {
    "color": "#64748b",
    "light": "#94a3b8",
    "short": "LC",
    "icon": "longcat"
  },
  "Iceman": {
    "color": "#0ea5e9",
    "light": "#7dd3fc",
    "short": "Ic"
  }
};

/** Theme-aware chart mark: the darker brand tone on light, the lighter tone on dark. */
export function providerChartColor(provider: string, dark = false): string {
  const info = PROVIDERS[provider];
  if (!info) return dark ? "#94a3b8" : "#64748b";
  return dark ? info.light : info.color;
}

/** Theme-aware logo URL, or null for labs without an available logo. */
export function providerIcon(provider: string, dark = false): string | null {
  const icon = PROVIDERS[provider]?.icon;
  return icon ? `/provider-icons/${icon}-${dark ? 'dark' : 'light'}.svg` : null;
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
