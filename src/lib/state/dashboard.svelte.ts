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
	TableMode
} from '../types';

class Dashboard {
	// Global view options
	logScale = $state(false);
	opencodeSpeed = $state(true);
	plan = $state<Plan>('go');
	dark = $state(false);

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

	get filters(): FilterState {
		return {
			hideLimited: this.hideLimited,
			onlySelfHosted: this.onlySelfHosted,
			provider: this.provider,
			search: this.search
		};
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
