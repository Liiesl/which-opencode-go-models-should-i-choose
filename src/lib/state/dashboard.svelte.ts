import { AA_CONFIGS, PEAK_BY_MODEL } from '../data/benchmarks';
import { GO_MODELS } from '../data/models';
import { matchesFilters } from '../metrics';
import type {
	EffortMode,
	FilterState,
	LabelMode,
	PerformanceTab,
	Plan,
	QuotaMode,
	QuotaSort,
	ScatterMode,
	SortDir,
	SortKey,
	TableMode,
	ThemePreference
} from '../types';

const THEME_KEY = 'oc-theme';

class Dashboard {
	// Global view options
	logScale = $state(false);
	opencodeSpeed = $state(true);
	plan = $state<Plan>('go');
	theme = $state<ThemePreference>('system');
	systemDark = $state(false);

	// Filters
	effortMode = $state<EffortMode>('all');
	hideLimited = $state(false);
	onlySelfHosted = $state(false);
	provider = $state('ALL');
	search = $state('');

	// Scatter plot
	scatterX = $state<ScatterMode>('monthly');
	labelMode = $state<LabelMode>('smart');
	showPareto = $state(true);

	// Performance card (speed / time / tokens)
	performanceTab = $state<PerformanceTab>('speed');

	// Quota chart
	quotaSort = $state<QuotaSort>('req');
	quotaMode = $state<QuotaMode>('configs');

	// Table
	tableMode = $state<TableMode>('all');
	sortCol = $state<SortKey>('score');
	sortDir = $state<SortDir>('desc');

	// Cross-chart highlight
	selectedModelId = $state<string | null>(null);

	readonly providers = [...new Set(GO_MODELS.map((m) => m.provider))].sort();
	readonly modelCount = GO_MODELS.length;
	readonly configCount = AA_CONFIGS.length;

	get planLabel(): string {
		return this.plan === 'go' ? 'Go' : 'Go Plus';
	}

	/** Effective theme: an explicit override wins, otherwise follow the OS. */
	get dark(): boolean {
		return this.theme === 'dark' || (this.theme === 'system' && this.systemDark);
	}

	/** Restore a saved override and follow OS theme changes (call once on mount). */
	initTheme() {
		if (typeof window === 'undefined') return;
		try {
			const saved = localStorage.getItem(THEME_KEY);
			if (saved === 'system' || saved === 'light' || saved === 'dark') this.theme = saved;
		} catch {
			// Storage may be unavailable; fall back to the system theme.
		}
		const media = window.matchMedia('(prefers-color-scheme: dark)');
		this.systemDark = media.matches;
		media.addEventListener('change', (e) => (this.systemDark = e.matches));
	}

	setTheme(pref: ThemePreference) {
		this.theme = pref;
		try {
			localStorage.setItem(THEME_KEY, pref);
		} catch {
			// The choice still applies for this session.
		}
	}

	get filters(): FilterState {
		return {
			hideLimited: this.hideLimited,
			onlySelfHosted: this.onlySelfHosted,
			provider: this.provider,
			search: this.search
		};
	}

	get hasActiveFilters(): boolean {
		return (
			this.hideLimited ||
			this.onlySelfHosted ||
			this.provider !== 'ALL' ||
			this.search.trim().length > 0
		);
	}

	resetFilters() {
		this.hideLimited = false;
		this.onlySelfHosted = false;
		this.provider = 'ALL';
		this.search = '';
	}

	get filteredConfigs() {
		const list = this.effortMode === 'peak' ? Object.values(PEAK_BY_MODEL) : AA_CONFIGS;
		return list.filter((c) => matchesFilters(c, this.filters));
	}

	/** Quota chart shows every AA thinking level regardless of the peak/all toggle. */
	get filteredConfigsAllEffort() {
		return AA_CONFIGS.filter((c) => matchesFilters(c, this.filters));
	}

	get filteredModels() {
		return GO_MODELS.filter((m) => matchesFilters(m, this.filters));
	}

	toggleModel(id: string) {
		this.selectedModelId = this.selectedModelId === id ? null : id;
	}

	setSort(col: SortKey) {
		if (this.sortCol === col) {
			this.sortDir = this.sortDir === 'desc' ? 'asc' : 'desc';
			return;
		}
		this.sortCol = col;
		this.sortDir = col === 'modelName' || col === 'effort' || col === 'effTime' ? 'asc' : 'desc';
	}
}

export const dashboard = new Dashboard();
