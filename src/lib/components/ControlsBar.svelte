<script lang="ts">
	import { PEAK_BY_MODEL } from '#lib/data/benchmarks';
	import { GO_MODELS } from '#lib/data/models';
	import { dashboard } from '#lib/state/dashboard.svelte.ts';
	import type { EffortMode, Plan } from '#lib/types';
	import CheckPill from './CheckPill.svelte';
	import SegmentedControl from './SegmentedControl.svelte';

	const peakCount = Object.keys(PEAK_BY_MODEL).length;
	const selfHostedCount = GO_MODELS.filter((m) => m.selfHosted).length;
</script>

<div class="controls-wrap">
	<div class="controls-inner">
		<div class="control-group">
			<span class="control-label">Axis Scale</span>
			<SegmentedControl
				options={[
					{ value: 'linear', label: 'Linear (Default)' },
					{ value: 'log', label: 'Log₁₀ Scale', activeClass: 'log-active' }
				]}
				value={dashboard.logScale ? 'log' : 'linear'}
				onchange={(v) => (dashboard.logScale = v === 'log')}
				ariaLabel="Scale toggle"
			/>

			<span class="control-label" style="margin-left: 6px;">Inference</span>
			<SegmentedControl
				options={[
					{ value: 'go', label: 'OpenCode Go (0.5× Self-Hosted)', activeClass: 'amber-active' },
					{ value: 'direct', label: 'Direct AA (1×)' }
				]}
				value={dashboard.opencodeSpeed ? 'go' : 'direct'}
				onchange={(v) => (dashboard.opencodeSpeed = v === 'go')}
				ariaLabel="Inference speed toggle"
			/>

			<span class="control-label" style="margin-left: 6px;">Plan</span>
			<SegmentedControl
				options={[
					{ value: 'go', label: 'Go' },
					{ value: 'plus', label: 'Go Plus' }
				]}
				value={dashboard.plan}
				onchange={(v) => (dashboard.plan = v as Plan)}
				ariaLabel="Plan toggle"
			/>
		</div>

		<div class="control-group">
			<SegmentedControl
				options={[
					{ value: 'all', label: `All ${dashboard.configCount} Configs` },
					{ value: 'peak', label: `Peak per Model (${peakCount})` }
				]}
				value={dashboard.effortMode}
				onchange={(v) => (dashboard.effortMode = v as EffortMode)}
				ariaLabel="Reasoning variants"
			/>

			<CheckPill checked={dashboard.hideLimited} onchange={(v) => (dashboard.hideLimited = v)}>
				Hide Limited Regions
			</CheckPill>

			<CheckPill checked={dashboard.onlySelfHosted} onchange={(v) => (dashboard.onlySelfHosted = v)}>
				Self-Hosted Only ({selfHostedCount})
			</CheckPill>

			<select
				class="select-input"
				aria-label="Filter by provider"
				value={dashboard.provider}
				onchange={(e) => (dashboard.provider = e.currentTarget.value)}
			>
				<option value="ALL">All Providers</option>
				{#each dashboard.providers as provider (provider)}
					<option value={provider}>{provider}</option>
				{/each}
			</select>

			<input
				type="search"
				class="search-input"
				placeholder="Filter model name..."
				value={dashboard.search}
				oninput={(e) => (dashboard.search = e.currentTarget.value)}
			/>
		</div>
	</div>
</div>
