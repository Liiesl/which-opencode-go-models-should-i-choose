<script lang="ts">
	import { PEAK_BY_MODEL } from '#lib/data/benchmarks';
	import { GO_MODELS, MODEL_MAP } from '#lib/data/models';
	import { dashboard } from '#lib/state/dashboard.svelte.ts';
	import type { EffortMode, Plan } from '#lib/types';
	import CheckPill from './CheckPill.svelte';
	import ProviderDot from './ProviderDot.svelte';
	import SegmentedControl from './SegmentedControl.svelte';

	const peakCount = Object.keys(PEAK_BY_MODEL).length;
	const selfHostedCount = GO_MODELS.filter((m) => m.selfHosted).length;
	const selectedModel = $derived(
		dashboard.selectedModelId ? MODEL_MAP[dashboard.selectedModelId] : null
	);
</script>

<div class="controls-wrap">
	<div class="controls-inner">
		<div class="control-group">
			<span class="control-label">Scale</span>
			<SegmentedControl
				options={[
					{ value: 'linear', label: 'Linear' },
					{ value: 'log', label: 'Log₁₀', activeClass: 'log-active' }
				]}
				value={dashboard.logScale ? 'log' : 'linear'}
				onchange={(v) => (dashboard.logScale = v === 'log')}
				ariaLabel="Axis scale"
			/>

			<span class="control-label" style="margin-left: 8px;">Inference</span>
			<SegmentedControl
				options={[
					{ value: 'go', label: 'Go (0.5×)', activeClass: 'amber-active' },
					{ value: 'direct', label: 'Direct (1×)' }
				]}
				value={dashboard.opencodeSpeed ? 'go' : 'direct'}
				onchange={(v) => (dashboard.opencodeSpeed = v === 'go')}
				ariaLabel="Inference speed"
			/>

			<span class="control-label" style="margin-left: 8px;">Plan</span>
			<SegmentedControl
				options={[
					{ value: 'go', label: 'Go' },
					{ value: 'plus', label: 'Go Plus' }
				]}
				value={dashboard.plan}
				onchange={(v) => (dashboard.plan = v as Plan)}
				ariaLabel="OpenCode plan"
			/>
		</div>

		<div class="control-group">
			<SegmentedControl
				options={[
					{ value: 'all', label: `All ${dashboard.configCount} configs` },
					{ value: 'peak', label: `Peak ${peakCount}` }
				]}
				value={dashboard.effortMode}
				onchange={(v) => (dashboard.effortMode = v as EffortMode)}
				ariaLabel="Reasoning variants"
			/>

			<CheckPill checked={dashboard.hideLimited} onchange={(v) => (dashboard.hideLimited = v)}>
				Hide limited
			</CheckPill>

			<CheckPill checked={dashboard.onlySelfHosted} onchange={(v) => (dashboard.onlySelfHosted = v)}>
				Self-hosted ({selfHostedCount})
			</CheckPill>

			<select
				class="select-input"
				aria-label="Filter by provider"
				value={dashboard.provider}
				onchange={(e) => (dashboard.provider = e.currentTarget.value)}
			>
				<option value="ALL">All providers</option>
				{#each dashboard.providers as provider (provider)}
					<option value={provider}>{provider}</option>
				{/each}
			</select>

			<div class="search-wrap">
				<svg class="search-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true">
					<circle cx="7" cy="7" r="4.6" stroke="currentColor" stroke-width="1.4"></circle>
					<path d="m10.4 10.4 3 3" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"></path>
				</svg>
				<input
					type="search"
					class="search-input"
					placeholder="Filter models"
					aria-label="Filter models by name"
					value={dashboard.search}
					oninput={(e) => (dashboard.search = e.currentTarget.value)}
				/>
				{#if dashboard.search}
					<button
						type="button"
						class="search-clear"
						aria-label="Clear model filter"
						onclick={() => (dashboard.search = '')}>×</button
					>
				{/if}
			</div>

			{#if selectedModel}
				<button
					type="button"
					class="focus-chip"
					title="Clear model focus"
					onclick={() => dashboard.toggleModel(selectedModel.id)}
				>
					<ProviderDot provider={selectedModel.provider} />
					<span class="focus-chip-label">{selectedModel.name}</span>
					<span class="focus-chip-x" aria-hidden="true">×</span>
					<span class="sr-only">Clear model focus</span>
				</button>
			{/if}

			{#if dashboard.hasActiveFilters}
				<button type="button" class="btn-reset" onclick={() => dashboard.resetFilters()}>
					Reset filters
				</button>
			{/if}
		</div>
	</div>
</div>
