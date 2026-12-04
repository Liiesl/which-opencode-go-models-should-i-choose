<script lang="ts">
	let { label, isLog = false }: { label: string; isLog?: boolean } = $props();
</script>

<span class="scale-badge" class:is-log={isLog}>{label}</span>
