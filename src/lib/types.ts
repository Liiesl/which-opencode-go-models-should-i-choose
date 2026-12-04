export interface ProviderInfo {
	color: string;
	light: string;
	short: string;
	/** Local logo base name in /provider-icons; omitted when no lab logo is available. */
	icon?: string;
}

export interface GoModel {
	id: string;
	name: string;
	provider: string;
	goReq: number;
	goLimit: number;
	plusReq: number;
	plusLimit: number;
	selfHosted: boolean;
	isNew: boolean;
	limitedRegions: boolean;
	limitedTime: boolean;
}

export interface AAConfigRaw {
	id: string;
	modelId: string;
	aaName: string;
	effort: string;
	score: number;
	timeDirect: number;
	tokensTotal: number;
	tokensAnswer: number;
	tokensReasoning: number;
	splitEstimated?: boolean;
}

export interface AAConfig extends AAConfigRaw {
	provider: string;
	modelName: string;
	selfHosted: boolean;
	isNew: boolean;
	limitedRegions: boolean;
	limitedTime: boolean;
	goReq: number;
	goLimit: number;
	plusReq: number;
	plusLimit: number;
	tokPerSecDirect: number;
	defaultEffort: string | null;
	isDefaultEffort: boolean;
	quotaFactor: number;
}

export interface Quota {
	req: number;
	limit: number;
}

export type Plan = 'go' | 'plus';
export type ThemePreference = 'system' | 'light' | 'dark';
export type EffortMode = 'all' | 'peak';
export type ScatterMode = 'monthly' | 'speed' | 'quota' | 'time' | 'tokens';
export type LabelMode = 'smart' | 'all' | 'hover';
export type PerformanceTab = 'speed' | 'time' | 'tokens';
export type QuotaMode = 'configs' | 'models';
export type QuotaSort = 'req' | 'limit' | 'score' | 'costRatio';
export type TableMode = 'all' | 'models';
export type SortDir = 'asc' | 'desc';

export type SortKey =
	| 'modelName'
	| 'effort'
	| 'score'
	| 'effSpeed'
	| 'effTime'
	| 'tokensTotal'
	| 'req'
	| 'monthlyTasks'
	| 'limit'
	| 'costRatio';

export interface FilterState {
	hideLimited: boolean;
	onlySelfHosted: boolean;
	provider: string;
	search: string;
}

export interface TooltipData {
	title: string;
	providerColor: string;
	subtitle: string;
	rows: Array<{ k: string; v: string }>;
	notes: string[];
}

export interface ChartRow {
	modelId: string;
	provider: string;
	label: string;
	val: number;
	ghostVal?: number | null;
	selfHosted?: boolean;
	tokensAnswer?: number;
	tokensReasoning?: number;
	splitEstimated?: boolean;
	tooltip: TooltipData;
}
