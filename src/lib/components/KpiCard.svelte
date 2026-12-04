<script lang="ts">
	let { label, name, value, sub }: { label: string; name: string; value: string; sub: string } = $props();
</script>

<div class="kpi-card">
	<div class="kpi-label">{label}</div>
	<div class="kpi-main">{name} <span class="kpi-val">{value}</span></div>
	<div class="kpi-sub">{sub}</div>
</div>
