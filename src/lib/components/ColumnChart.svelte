<script lang="ts">
	import { providerChartColor, providerIcon, providerIconScale } from '#lib/data/providers';
	import { fmtCompact, niceLinearTicks, niceLogTicks } from '#lib/metrics';
	import { dashboard } from '#lib/state/dashboard.svelte.ts';
	import { tooltip } from '#lib/state/tooltip.svelte.ts';
	import type { ChartRow } from '#lib/types';

	/**
	 * Wrap the whole label into two balanced lines, the way AA does on its charts.
	 * Short labels stay on one line; no ellipsis is ever used.
	 */
	function wrapLabel(label: string): string[] {
		const MAX_LINE = 16;
		if (label.length <= MAX_LINE) return [label];

		const words = label.split(' ');
		if (words.length < 2) return [label];

		let bestIndex = 1;
		let bestScore = Infinity;
		for (let i = 1; i < words.length; i++) {
			const first = words.slice(0, i).join(' ');
			const second = words.slice(i).join(' ');
			const maxLen = Math.max(first.length, second.length);
			const diff = Math.abs(first.length - second.length);
			const score = maxLen * 100 + diff;
			if (score < bestScore) {
				bestScore = score;
				bestIndex = i;
			}
		}

		return [words.slice(0, bestIndex).join(' '), words.slice(bestIndex).join(' ')];
	}

	export interface ColumnChartOptions {
		allowLog?: boolean;
		stackedTokens?: boolean;
		fixedMax?: number;
		fmtVal?: (v: number, row: ChartRow) => string;
		fmtTick?: (v: number) => string;
	}

	let { rows, options = {} }: { rows: ChartRow[]; options?: ColumnChartOptions } = $props();

	interface BarShape {
		row: ChartRow;
		cx: number;
		bx: number;
		barW: number;
		pColor: string;
		iconSrc: string | null;
		iconScale: number;
		isSelected: boolean;
		opacity: number;
		isInfinite: boolean;
		topY: number;
		ghostY: number | null;
		totalH: number;
		rsnH: number;
		ansH: number;
		valTopY: number;
		labelLines: string[];
		valueText: string;
	}

	interface ColumnLayout {
		empty: boolean;
		W: number;
		H: number;
		minWidth: number;
		margin: { left: number; right: number; top: number; bottom: number };
		plotW: number;
		plotH: number;
		slotW: number;
		yMin: number;
		yMax: number;
		baseLineY: number;
		ticks: number[];
		barW: number;
		bars: BarShape[];
		mapY: (v: number) => number;
	}

	const layout = $derived.by((): ColumnLayout => {
		if (!rows.length) {
			return {
				empty: true,
				W: 800,
				H: 220,
				minWidth: 320,
				margin: { left: 56, right: 24, top: 34, bottom: 168 },
				plotW: 720,
				plotH: 18,
				slotW: 720,
				ticks: [] as number[],
				yMin: 0,
				yMax: 100,
				baseLineY: 0,
				barW: 0,
				bars: [] as BarShape[],
				mapY: (_v: number) => 0
			};
		}

		const barStep = Math.max(30, Math.min(46, Math.floor(1140 / rows.length)));
		const W = Math.max(820, 74 + rows.length * barStep + 26);
		const H = 420;
		const margin = { top: 38, right: 24, bottom: 168, left: 56 };
		const plotW = W - margin.left - margin.right;
		const plotH = H - margin.top - margin.bottom;
		const slotW = plotW / rows.length;
		const useLog = !!options.allowLog && dashboard.logScale;

		const finiteVals = rows.flatMap((r) => {
			const arr: number[] = [];
			if (Number.isFinite(r.val) && r.val > 0) arr.push(r.val);
			if (r.ghostVal != null && Number.isFinite(r.ghostVal) && r.ghostVal > 0) arr.push(r.ghostVal);
			return arr;
		});
		const minRaw = finiteVals.length ? Math.min(...finiteVals) : 1;
		const maxRaw = finiteVals.length ? Math.max(...finiteVals) : 100;

		let yMin: number;
		let yMax: number;
		let ticks: number[];
		if (useLog) {
			const res = niceLogTicks(minRaw * 0.8, maxRaw * 1.15);
			yMin = res.min;
			yMax = res.max;
			ticks = res.ticks;
		} else {
			ticks = niceLinearTicks(0, options.fixedMax || maxRaw * 1.12, 6);
			yMin = 0;
			yMax = ticks[ticks.length - 1];
		}

		const mapY = (v: number): number => {
			if (!Number.isFinite(v)) return margin.top;
			if (useLog) {
				const clamped = Math.max(yMin, Math.min(yMax, v));
				const t = (Math.log10(clamped) - Math.log10(yMin)) / (Math.log10(yMax) - Math.log10(yMin));
				return margin.top + plotH - t * plotH;
			}
			return margin.top + plotH - ((v - yMin) / (yMax - yMin)) * plotH;
		};

		const barW = Math.min(28, Math.max(16, barStep * 0.68));
		const baseLineY = margin.top + plotH;

		const bars = rows.map((r, i) => {
			const cx = margin.left + (i + 0.5) * slotW;
			const bx = cx - barW / 2;
			const pColor = providerChartColor(r.provider, dashboard.dark);
			const icon = providerIcon(r.provider, dashboard.dark);
			const iconScale = providerIconScale(r.provider);
			const isSelected = dashboard.selectedModelId === r.modelId;
			const opacity = dashboard.selectedModelId && !isSelected ? 0.38 : 1;
			const isInfinite = r.val === Infinity;
			const topY = isInfinite ? margin.top : mapY(r.val);
			const ghostY = r.ghostVal != null && Number.isFinite(r.ghostVal) ? mapY(r.ghostVal) : null;
			const totalH = Math.max(2, baseLineY - topY);
			const rsnShare = r.val > 0 ? (r.tokensReasoning ?? 0) / r.val : 0;
			const rsnH = totalH * Math.min(1, Math.max(0, rsnShare));
			const ansH = Math.max(0, totalH - rsnH);
			const valTopY = ghostY !== null ? Math.min(topY, ghostY) : topY;
			const labelLines = wrapLabel(r.label);
			const valueText = options.fmtVal ? options.fmtVal(r.val, r) : fmtCompact(r.val);

			return {
				row: r,
				cx,
				bx,
				barW,
				pColor,
				iconSrc: icon,
				iconScale,
				isSelected,
				opacity,
				isInfinite,
				topY,
				ghostY,
				totalH,
				rsnH,
				ansH,
				valTopY,
				labelLines,
				valueText
			};
		});

		return {
			empty: false,
			W,
			H,
			minWidth: Math.min(W, 920),
			margin,
			plotW,
			plotH,
			slotW,
			yMin,
			yMax,
			baseLineY,
			ticks,
			barW,
			bars,
			mapY
		};
	});
</script>

<svg viewBox="0 0 {layout.W} {layout.H}" style="min-width: {layout.minWidth}px; width: 100%;">
	{#if layout.empty}
		<text x={layout.W / 2} y={layout.H / 2} text-anchor="middle" class="axis-label">
			No models match active filters.
		</text>
	{:else}
		{#each layout.ticks as t (t)}
			<line
				x1={layout.margin.left}
				y1={layout.mapY(t)}
				x2={layout.margin.left + layout.plotW}
				y2={layout.mapY(t)}
				stroke="var(--grid)"
				stroke-dasharray={t === layout.yMin ? 'none' : '3,4'}
			/>
			<text
				x={layout.margin.left - 8}
				y={layout.mapY(t) + 3.5}
				text-anchor="end"
				class="tick-label">{options.fmtTick ? options.fmtTick(t) : fmtCompact(t)}</text
			>
		{/each}

		{#each layout.bars as bar, i (i)}
			<g
				class="bar-group"
				role="button"
				tabindex="0"
				aria-label={`${bar.row.label}: ${bar.valueText}`}
				onpointerenter={(e) => tooltip.show(e, bar.row.tooltip)}
				onpointermove={(e) => tooltip.move(e)}
				onpointerleave={() => tooltip.hide()}
				onclick={() => dashboard.toggleModel(bar.row.modelId)}
				onkeydown={(e) => {
					if (e.key === 'Enter' || e.key === ' ') {
						e.preventDefault();
						dashboard.toggleModel(bar.row.modelId);
					}
				}}
			>
				<rect
					class="bar-hover"
					x={bar.cx - layout.slotW / 2 + 2}
					y={layout.margin.top}
					width={Math.max(6, layout.slotW - 4)}
					height={layout.plotH}
					rx="3"
					fill="var(--accent)"
					fill-opacity="0.07"
				/>
				<rect
					class="bar-track"
					x={bar.bx}
					y={layout.margin.top}
					width={bar.barW}
					height={layout.plotH}
					rx="3"
					fill="var(--grid)"
					opacity="0.35"
				/>
				{#if bar.isInfinite}
					<rect
						x={bar.bx}
						y={layout.margin.top}
						width={bar.barW}
						height={layout.baseLineY - layout.margin.top}
						rx="4"
						fill="var(--emerald)"
						opacity={bar.opacity * 0.9}
					/>
					<text
						x={bar.cx}
						y={layout.margin.top - 6}
						text-anchor="middle"
						class="bar-value"
						style="fill: var(--emerald); font-size: 13px;">∞</text
					>
				{:else if options.stackedTokens}
					{#if bar.rsnH > 0.5}
						<rect
							x={bar.bx}
							y={layout.baseLineY - bar.rsnH}
							width={bar.barW}
							height={bar.rsnH}
							rx={bar.ansH < 1 ? 4 : 0}
							fill={bar.pColor}
							opacity={bar.opacity * 0.38}
						/>
					{/if}
					{#if bar.ansH > 0.5}
						<rect
							x={bar.bx}
							y={bar.topY}
							width={bar.barW}
							height={bar.ansH}
							rx="4"
							fill={bar.pColor}
							opacity={bar.opacity}
						/>
					{/if}
					{#if bar.rsnH > 18 && (bar.row.tokensReasoning ?? 0) > 0 && !bar.row.splitEstimated}
						<text
							x={bar.cx}
							y={layout.baseLineY - bar.rsnH / 2 + 3.5}
							text-anchor="middle"
							class="bar-inner-val">{bar.row.tokensReasoning}k</text
						>
					{/if}
					{#if bar.ansH > 18 && (bar.row.tokensAnswer ?? 0) > 0 && !bar.row.splitEstimated}
						<text
							x={bar.cx}
							y={bar.topY + bar.ansH / 2 + 3.5}
							text-anchor="middle"
							class="bar-inner-val">{bar.row.tokensAnswer}k</text
						>
					{/if}
					<text x={bar.cx} y={bar.topY - 6} text-anchor="middle" class="bar-value">{bar.row.val}k</text>
				{:else}
					{#if bar.ghostY !== null && bar.ghostY < bar.topY}
						<rect
							x={bar.bx}
							y={bar.ghostY}
							width={bar.barW}
							height={Math.max(2, layout.baseLineY - bar.ghostY)}
							rx="4"
							fill={bar.pColor}
							fill-opacity="0.16"
							stroke="var(--amber)"
							stroke-width="1.3"
							stroke-dasharray="3,2"
							opacity={bar.opacity}
						/>
						<rect
							x={bar.bx}
							y={bar.topY}
							width={bar.barW}
							height={Math.max(2, layout.baseLineY - bar.topY)}
							rx="4"
							fill={bar.pColor}
							opacity={bar.opacity}
						/>
					{:else if bar.ghostY !== null && bar.ghostY > bar.topY}
						<rect
							x={bar.bx}
							y={bar.topY}
							width={bar.barW}
							height={Math.max(2, layout.baseLineY - bar.topY)}
							rx="4"
							fill="var(--amber)"
							fill-opacity="0.25"
							stroke="var(--amber)"
							stroke-width="1.3"
							stroke-dasharray="3,2"
							opacity={bar.opacity}
						/>
						<rect
							x={bar.bx}
							y={bar.ghostY}
							width={bar.barW}
							height={Math.max(2, layout.baseLineY - bar.ghostY)}
							rx="4"
							fill={bar.pColor}
							opacity={bar.opacity}
						/>
					{:else}
						<rect
							x={bar.bx}
							y={bar.topY}
							width={bar.barW}
							height={Math.max(2, layout.baseLineY - bar.topY)}
							rx="4"
							fill={bar.pColor}
							opacity={bar.opacity}
						/>
					{/if}

					{#if bar.isSelected}
						<rect
							x={bar.bx - 2}
							y={bar.valTopY - 2}
							width={bar.barW + 4}
							height={Math.max(6, layout.baseLineY - bar.valTopY + 4)}
							rx="5"
							fill="none"
							stroke="var(--accent)"
							stroke-width="2"
						/>
					{/if}

					<text
						x={bar.cx}
						y={bar.valTopY - 6}
						text-anchor="middle"
						class="bar-value"
						style={bar.row.selfHosted ? 'fill: var(--amber);' : ''}>{bar.valueText}</text
					>
				{/if}

				{#if bar.iconSrc}
					<image
						href={bar.iconSrc}
						x={bar.bx + (bar.barW * (1 - bar.iconScale)) / 2}
						y={layout.baseLineY + 6 + (bar.barW * (1 - bar.iconScale)) / 2}
						width={bar.barW * bar.iconScale}
						height={bar.barW * bar.iconScale}
						opacity={bar.opacity}
					/>
				{:else}
					<rect
						x={bar.bx + (bar.barW * (1 - bar.iconScale)) / 2}
						y={layout.baseLineY + 6 + (bar.barW * (1 - bar.iconScale)) / 2}
						width={bar.barW * bar.iconScale}
						height={bar.barW * bar.iconScale}
						rx="4"
						fill={bar.isInfinite ? 'var(--emerald)' : bar.pColor}
						opacity={bar.opacity}
					/>
				{/if}

				{#if bar.row.selfHosted}
					<circle cx={bar.cx} cy={layout.baseLineY + 40} r="2.5" fill="var(--amber)" />
				{/if}

				<text
					x={bar.cx + 2}
					y={layout.baseLineY + 48}
					text-anchor="end"
					class="bar-x-label"
					transform="rotate(-45 {bar.cx + 2} {layout.baseLineY + 48})"
					style="{bar.row.selfHosted ? 'font-weight: 600; fill: var(--amber);' : ''}{bar.isSelected
						? 'font-weight: 600; fill: var(--accent-strong);'
						: ''}"
				>
					{#each bar.labelLines as line, lineIndex (lineIndex)}
						<tspan x={bar.cx + 2} dy={lineIndex === 0 ? 0 : 11.5}>{line}</tspan>
					{/each}
				</text>
			</g>
		{/each}
	{/if}
</svg>
