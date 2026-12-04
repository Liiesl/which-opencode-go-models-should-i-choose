<script lang="ts">
	import { PROVIDERS } from '#lib/data/providers';

	let { provider }: { provider: string } = $props();
</script>

<span class="provider-dot" style:background={PROVIDERS[provider]?.color ?? '#64748b'}></span>
