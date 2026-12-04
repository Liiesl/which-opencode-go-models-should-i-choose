<script lang="ts" generics="T extends string">
	interface Option {
		value: T;
		label: string;
		activeClass?: string;
		id?: string;
	}

	let {
		options,
		value,
		onchange,
		ariaLabel
	}: {
		options: Option[];
		value: T;
		onchange: (value: T) => void;
		ariaLabel: string;
	} = $props();
</script>

<div class="segmented" role="group" aria-label={ariaLabel}>
	{#each options as option (option.value)}
		<button
			type="button"
			id={option.id}
			class="seg-btn"
			class:active={value === option.value}
			class:log-active={value === option.value && option.activeClass === 'log-active'}
			class:amber-active={value === option.value && option.activeClass === 'amber-active'}
			aria-pressed={value === option.value}
			onclick={() => onchange(option.value)}
		>
			{option.label}
		</button>
	{/each}
</div>
