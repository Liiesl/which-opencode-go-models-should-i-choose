<script lang="ts">
	import { providerChartColor } from '#lib/data/providers';
	import {
		fmtCompact,
		getConfigMonthlyTasks,
		getConfigQuota,
		getEffSpeed,
		getEffTime,
		niceLinearTicks,
		niceLogTicks,
		shortLabel
	} from '#lib/metrics';
	import { dashboard } from '#lib/state/dashboard.svelte.ts';
	import { buildConfigTooltip, tooltip } from '#lib/state/tooltip.svelte.ts';
	import type { AAConfig } from '#lib/types';

	let { xLabel }: { xLabel: string } = $props();

	const W = 1220;
	const H = 520;

	const geo = $derived.by(() => {
		const mode = dashboard.scatterX;
		const configs = dashboard.filteredConfigs;
		const plan = dashboard.plan;
		const opencodeSpeed = dashboard.opencodeSpeed;
		const logScale = dashboard.logScale;
		const labelMode = dashboard.labelMode;
		const showPareto = dashboard.showPareto;

		const getXVal = (c: AAConfig, forceDirect = false): number => {
			if (mode === 'monthly') return getConfigMonthlyTasks(c, plan);
			if (mode === 'speed') return forceDirect ? c.tokPerSecDirect : getEffSpeed(c, opencodeSpeed);
			if (mode === 'quota') return getConfigQuota(c, plan).req;
			if (mode === 'time') return forceDirect ? c.timeDirect : getEffTime(c, opencodeSpeed);
			return c.tokensTotal;
		};

		const hasInfX =
			(mode === 'quota' || mode === 'monthly') && configs.some((c) => !Number.isFinite(getConfigQuota(c, plan).req));
		const margin = { top: 32, right: hasInfX ? 124 : 44, bottom: 64, left: 60 };
		const plotW = W - margin.left - margin.right;
		const plotH = H - margin.top - margin.bottom;

		if (!configs.length) {
			return {
				empty: true,
				configs,
				mode,
				getXVal,
				margin,
				plotW,
				plotH,
				hasInfX,
				xMin: 0,
				xMax: 1,
				xTicks: [] as number[],
				yTicks: [] as number[],
				mapX: (_v: number) => 0,
				mapY: (_v: number) => 0,
				frontierPath: '',
				ghosts: [],
				points: [],
				labels: []
			};
		}

		const finiteXs: number[] = [];
		for (const c of configs) {
			const xv = getXVal(c);
			if (Number.isFinite(xv)) finiteXs.push(xv);
			if ((mode === 'speed' || mode === 'time') && c.selfHosted && opencodeSpeed) {
				finiteXs.push(getXVal(c, true));
			}
		}

		const minRawX = finiteXs.length ? Math.min(...finiteXs) : 1;
		const maxRawX = finiteXs.length ? Math.max(...finiteXs) : 100;

		let xMin: number;
		let xMax: number;
		let xTicks: number[];
		if (logScale) {
			const res = niceLogTicks(minRawX * 0.9, maxRawX * 1.1);
			xMin = res.min;
			xMax = res.max;
			xTicks = res.ticks;
		} else {
			const padMax = maxRawX * 1.07;
			xTicks = niceLinearTicks(0, padMax, 7);
			xMin = 0;
			xMax = xTicks[xTicks.length - 1];
		}

		const yMin = 0;
		const yMax = 55;
		const yTicks = [0, 10, 20, 30, 40, 50];

		const mapX = (v: number): number => {
			if (!Number.isFinite(v)) return margin.left + plotW + 58;
			if (logScale) {
				const t = (Math.log10(v) - Math.log10(xMin)) / (Math.log10(xMax) - Math.log10(xMin));
				return margin.left + Math.max(0, Math.min(1, t)) * plotW;
			}
			return margin.left + ((v - xMin) / (xMax - xMin)) * plotW;
		};
		const mapY = (y: number): number => margin.top + plotH - ((y - yMin) / (yMax - yMin)) * plotH;

		// Pareto frontier
		const higherXBetter = mode === 'monthly' || mode === 'speed' || mode === 'quota';
		const finiteCfgs = configs.filter((c) => Number.isFinite(getXVal(c)));
		let frontier: AAConfig[] = [];
		if (showPareto && finiteCfgs.length) {
			const sorted = finiteCfgs.slice().sort((a, b) => {
				const xa = getXVal(a);
				const xb = getXVal(b);
				if (xa !== xb) return higherXBetter ? xb - xa : xa - xb;
				return b.score - a.score;
			});
			let bestY = -Infinity;
			for (const c of sorted) {
				if (c.score > bestY) {
					frontier.push(c);
					bestY = c.score;
				}
			}
			frontier.sort((a, b) => getXVal(a) - getXVal(b));
		}
		const frontierSet = new Set(frontier.map((c) => c.id));
		const frontierPath =
			frontier.length >= 2
				? frontier
						.map(
							(c, idx) =>
								`${idx === 0 ? 'M' : 'L'}${mapX(getXVal(c)).toFixed(1)},${mapY(c.score).toFixed(1)}`
						)
						.join(' ')
				: '';

		// Self-hosted ghosts: direct (1×) -> effective Go speed (0.5×).
		const ghosts =
			(mode === 'speed' || mode === 'time') && opencodeSpeed
				? configs
						.filter((c) => c.selfHosted)
						.map((c) => {
							const x1 = mapX(getXVal(c, true));
							const x2 = mapX(getXVal(c, false));
							const y = mapY(c.score);
							const dir = x2 > x1 ? 1 : -1;
							return {
								id: c.id,
								x1,
								x2,
								y,
								dir,
								showLine: Math.abs(x2 - x1) > 12,
								color: providerChartColor(c.provider, dashboard.dark)
							};
						})
				: [];

		const points = configs.map((c) => {
			const px = mapX(getXVal(c));
			const py = mapY(c.score);
			const isSelected = dashboard.selectedModelId === c.modelId;
			return {
				c,
				px,
				py,
				isSelected,
				isFrontier: frontierSet.has(c.id),
				color: providerChartColor(c.provider, dashboard.dark)
			};
		});

		// Smart/all labels with simple bounding-box collision avoidance
		const labels: Array<{ id: string; x: number; y: number; anchor: string; text: string; selfHosted: boolean }> =
			[];
		if (labelMode !== 'hover') {
			const placedBoxes = points.map((p) => ({ x1: p.px - 8, y1: p.py - 8, x2: p.px + 8, y2: p.py + 8 }));
			const sortedForLabels = points.slice().sort((a, b) => {
				const prio = (p: (typeof points)[number]) =>
					(p.isSelected ? 100 : 0) + (p.c.selfHosted ? 50 : 0) + (p.isFrontier ? 30 : 0) + p.c.score * 0.5;
				return prio(b) - prio(a);
			});

			const overlaps = (box: { x1: number; y1: number; x2: number; y2: number }) => {
				if (box.x1 < margin.left || box.x2 > W - 6 || box.y1 < 6 || box.y2 > margin.top + plotH) return true;
				return placedBoxes.some((b) => !(box.x2 < b.x1 || box.x1 > b.x2 || box.y2 < b.y1 || box.y1 > b.y2));
			};

			for (const p of sortedForLabels) {
				const lbl = shortLabel(p.c.aaName);
				const estW = lbl.length * 5.7 + 6;
				const estH = 13;
				const candidates = [
					{ dx: 10, dy: 4, anchor: 'start' },
					{ dx: -10, dy: 4, anchor: 'end' },
					{ dx: 0, dy: -11, anchor: 'middle' },
					{ dx: 0, dy: 18, anchor: 'middle' },
					{ dx: 12, dy: -8, anchor: 'start' },
					{ dx: -12, dy: -8, anchor: 'end' },
					{ dx: 12, dy: 14, anchor: 'start' },
					{ dx: -12, dy: 14, anchor: 'end' }
				];

				let chosen: { x: number; y: number; anchor: string; box: { x1: number; y1: number; x2: number; y2: number } } | null =
					null;
				for (const cand of candidates) {
					const x = p.px + cand.dx;
					const y = p.py + cand.dy;
					let x1 = x;
					if (cand.anchor === 'end') x1 = x - estW;
					else if (cand.anchor === 'middle') x1 = x - estW / 2;
					const box = { x1, y1: y - estH + 2, x2: x1 + estW, y2: y + 3 };
					if (!overlaps(box)) {
						chosen = { x, y, anchor: cand.anchor, box };
						break;
					}
				}

				if (!chosen && labelMode === 'all') {
					const x = p.px + 9;
					const y = p.py + 4;
					chosen = { x, y, anchor: 'start', box: { x1: x, y1: y - 10, x2: x + estW, y2: y + 3 } };
				}

				if (chosen) {
					placedBoxes.push(chosen.box);
					labels.push({
						id: p.c.id,
						x: chosen.x,
						y: chosen.y,
						anchor: chosen.anchor,
						text: lbl,
						selfHosted: p.c.selfHosted
					});
				}
			}
		}

		return {
			empty: false,
			configs,
			mode,
			getXVal,
			margin,
			plotW,
			plotH,
			hasInfX,
			xMin,
			xMax,
			xTicks,
			yTicks,
			mapX,
			mapY,
			frontierPath,
			ghosts,
			points,
			labels
		};
	});

</script>

<div class="chart-scroll">
	<svg viewBox="0 0 {W} {H}" style="min-width: {geo.empty ? 320 : 860}px; width: 100%;">
		{#if geo.empty}
			<text x={W / 2} y={H / 2} text-anchor="middle" class="axis-label">
				No configurations match the current filters.
			</text>
		{:else}
			<defs>
				<marker id="arrowAmber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
					<path d="M 0 1 L 10 5 L 0 9 z" fill="var(--amber)" />
				</marker>
			</defs>

			{#each geo.yTicks as t (t)}
				<line
					x1={geo.margin.left}
					y1={geo.mapY(t)}
					x2={geo.margin.left + geo.plotW}
					y2={geo.mapY(t)}
					stroke="var(--grid)"
					stroke-dasharray={t === 0 ? 'none' : '3,4'}
				/>
				<text x={geo.margin.left - 10} y={geo.mapY(t) + 4} text-anchor="end" class="tick-label">{t}</text>
			{/each}

			{#each geo.xTicks as t (t)}
				<line
					x1={geo.mapX(t)}
					y1={geo.margin.top}
					x2={geo.mapX(t)}
					y2={geo.margin.top + geo.plotH}
					stroke="var(--grid)"
					stroke-dasharray={t === geo.xMin ? 'none' : '3,4'}
				/>
				<text
					x={geo.mapX(t)}
					y={geo.margin.top + geo.plotH + 18}
					text-anchor="middle"
					class="tick-label">{fmtCompact(t)}</text
				>
			{/each}

			{#if geo.hasInfX}
				{@const laneX = geo.margin.left + geo.plotW + 20}
				<rect
					x={laneX}
					y={geo.margin.top}
					width="76"
					height={geo.plotH}
					rx="0"
					fill="var(--emerald-soft)"
					stroke="var(--emerald)"
					stroke-dasharray="4,4"
					stroke-opacity="0.55"
				/>
				<text
					x={laneX + 38}
					y={geo.margin.top + geo.plotH + 18}
					text-anchor="middle"
					class="tick-label"
					style="fill: var(--emerald); font-weight: 700;">∞ Free</text
				>
			{/if}

			<text x={geo.margin.left + geo.plotW / 2} y={H - 10} text-anchor="middle" class="axis-label">
				{xLabel}
			</text>
			<text
				x="16"
				y={geo.margin.top + geo.plotH / 2}
				text-anchor="middle"
				class="axis-label"
				transform="rotate(-90 16 {geo.margin.top + geo.plotH / 2})">Artificial Analysis Intelligence Index (Score)</text
			>

			{#if geo.frontierPath}
				<path
					d={geo.frontierPath}
					fill="none"
					stroke="var(--accent)"
					stroke-width="2"
					stroke-dasharray="6,4"
					opacity="0.7"
				/>
			{/if}

			{#each geo.ghosts as ghost (ghost.id)}
				{#if ghost.showLine}
					<line
						x1={ghost.x1 + ghost.dir * 7}
						y1={ghost.y}
						x2={ghost.x2 - ghost.dir * 9}
						y2={ghost.y}
						stroke="var(--amber)"
						stroke-width="1.6"
						stroke-dasharray="3,3"
						marker-end="url(#arrowAmber)"
						opacity="0.85"
					/>
				{/if}
				<circle
					cx={ghost.x1}
					cy={ghost.y}
					r="5.5"
					fill="var(--surface)"
					stroke={ghost.color}
					stroke-width="1.8"
					stroke-dasharray="2.5,2"
					opacity="0.75"
				/>
			{/each}

			{#each geo.points as point (point.c.id)}
				<g
					class="point-node"
					role="button"
					tabindex="0"
					aria-label={`${point.c.aaName}: ${point.c.score} points`}
					onpointerenter={(e) => tooltip.show(e, buildConfigTooltip(point.c))}
					onpointermove={(e) => tooltip.move(e)}
					onpointerleave={() => tooltip.hide()}
					onclick={() => dashboard.toggleModel(point.c.modelId)}
					onkeydown={(e) => {
						if (e.key === 'Enter' || e.key === ' ') {
							e.preventDefault();
							dashboard.toggleModel(point.c.modelId);
						}
					}}
				>
					{#if point.c.selfHosted || point.isSelected}
						<circle
							cx={point.px}
							cy={point.py}
							r={point.isSelected ? 11 : 9.5}
							fill="none"
							stroke={point.isSelected ? 'var(--accent)' : 'var(--amber)'}
							stroke-width={point.isSelected ? 2.5 : 1.8}
							stroke-dasharray={point.isSelected ? 'none' : '3,2'}
						/>
					{/if}
					<circle
						cx={point.px}
						cy={point.py}
						r={point.isFrontier ? 7 : 5.8}
						fill={point.color}
						stroke="var(--surface)"
						stroke-width="1.8"
						opacity={dashboard.selectedModelId && !point.isSelected ? 0.38 : 0.95}
					/>
				</g>
			{/each}

			{#each geo.labels as label (label.id)}
				<text
					x={label.x}
					y={label.y}
					text-anchor={label.anchor}
					class="scatter-label"
					style={label.selfHosted ? 'fill: var(--amber); font-weight: 700;' : ''}>{label.text}</text
				>
			{/each}
		{/if}
	</svg>
</div>
