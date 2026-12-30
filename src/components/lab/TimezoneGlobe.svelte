<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';
	import { globe } from './draw-globe';
	import { cities, type City, localTime, normalize, parseOffset, regionFor } from './world-time';
	let { locale, autoplay = false }: { locale: 'tr' | 'en'; autoplay?: boolean } = $props();
	const tr = $derived(locale === 'tr');
	const name = (city: City) => (tr ? city.tr : city.name);
	let canvas: HTMLCanvasElement;
	let list = $state<HTMLDivElement>();
	let search = $state('');
	let selected = $state.raw(cities[0]);
	let now = $state(0);
	const query = $derived(normalize(search));
	const minute = $derived(Math.floor(now / 60_000) * 60_000);
	const times = $derived(new Map(cities.map((city) => [city, localTime(city, minute)])));
	const filtered = $derived.by(() => {
		const offset = parseOffset(query);
		const results = cities.filter((city) =>
			offset === undefined
				? normalize(city.name).includes(query) ||
					normalize(city.tr).includes(query) ||
					query === 'utc'
				: times.get(city)!.offset === offset,
		);
		return minute
			? results.toSorted((a, b) => times.get(a)!.offset - times.get(b)!.offset)
			: results;
	});
	const current = $derived(times.get(selected)!);
	const date = $derived(
		new Intl.DateTimeFormat(tr ? 'tr-TR' : 'en-GB', {
			timeZone: selected.zone,
			weekday: 'short',
			day: 'numeric',
			month: 'short',
		}).format(minute),
	);
	let view = $state.raw<ReturnType<typeof globe>>();
	const region = $derived(regionFor(selected, times));
	$effect(() => {
		const lang = locale;
		view?.highlight(region, (city) => (lang === 'tr' ? city.tr : city.name));
	});
	function choose(city: City) {
		if (selected === city) view?.focus();
		else selected = city;
	}
	async function fromGlobe(city: City) {
		search = '';
		choose(city);
		await tick();
		if (!list) return;
		const row = list.querySelector<HTMLButtonElement>('[aria-pressed="true"]');
		if (row) list.scrollTop = row.offsetTop - (list.clientHeight - row.clientHeight) / 2;
	}
	onMount(() => {
		now = Date.now();
		view = globe(canvas, region, fromGlobe, autoplay);
		const clock = setInterval(() => {
			now = Date.now();
		}, 1000);
		let cycle = 0;
		const demo =
			autoplay && !prefersReducedMotion.current
				? setInterval(() => {
						cycle = (cycle + 1) % 7;
						choose(cities[cycle]);
					}, 2300)
				: undefined;
		return () => {
			view?.destroy();
			clearInterval(clock);
			clearInterval(demo);
		};
	});
</script>

<div class="world" class:preview={autoplay}>
	<div class="earth">
		<canvas class="cursor-grab" width="640" height="640" bind:this={canvas} aria-hidden="true"
		></canvas>
		<div class="caption">
			<strong>{name(selected)}</strong>
			<span
				>{now ? current.time : '--:--'}{#if !autoplay}<small
						>:{now ? String(new Date(now).getSeconds()).padStart(2, '0') : '--'}</small
					>{/if}</span
			>
		</div>
		{#if !autoplay}<div class="date">
				{now ? date : '…'} · {now ? current.utc : '…'}
			</div>{/if}
	</div>
	{#if !autoplay}
		<div class="picker">
			<label>
				<svg
					width="17"
					height="17"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
					aria-hidden="true"><circle cx="10" cy="10" r="7" /><path d="m15 15 6 6" /></svg
				>
				<input
					type="search"
					aria-label={tr ? 'Şehir ara' : 'Search cities'}
					placeholder={tr ? 'Şehir veya UTC farkı ara' : 'Search city or UTC offset'}
					bind:value={search}
					oninput={() => {
						if (list) list.scrollTop = 0;
					}}
					onkeydown={(e) => {
						if (e.key === 'Enter' && filtered.length > 0) choose(filtered[0]);
						if (e.key === 'ArrowDown') {
							e.preventDefault();
							list?.querySelector('button')?.focus();
						}
					}}
				/>
			</label>
			<div class="cities" bind:this={list} role="group" aria-label={tr ? 'Şehirler' : 'Cities'}>
				{#each filtered as city, index (city.name)}
					{@const time = times.get(city)!}
					<button
						type="button"
						aria-pressed={selected === city}
						class:active={selected === city}
						onclick={() => choose(city)}
						onkeydown={(e) => {
							if (!list) return;
							const columns = getComputedStyle(list).gridTemplateColumns.split(' ').length;
							const step = new Map([
								['ArrowDown', columns],
								['ArrowUp', -columns],
								['ArrowLeft', -1],
								['ArrowRight', 1],
							]).get(e.key);
							if (step) {
								e.preventDefault();
								const row = list.children[index + step];
								if (row instanceof HTMLButtonElement) row.focus();
							}
						}}
					>
						<svg
							width="16"
							height="16"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							stroke-width="1.7"
							stroke-linecap="round"
							stroke-linejoin="round"
							aria-hidden="true"
						>
							{#if time.night}<path d="M21 14a9.4 9.4 0 0 1-11-11A9.4 9.4 0 1 0 21 14Z" />
							{:else}<circle cx="12" cy="12" r="4.5" /><path
									d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4"
								/>{/if}
						</svg>
						<span>{name(city)}</span>
						<small>{now ? time.utc : ''}</small>
						<b>{now ? time.time : '--:--'}</b>
					</button>
				{:else}
					<p>{tr ? 'Şehir bulunamadı.' : 'No cities found.'}</p>
				{/each}
			</div>
		</div>
	{/if}
</div>

<style>
	.world {
		--marker: #f4774b;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		justify-items: center;
		align-items: center;
		gap: 20px;
		margin: auto;
		width: min(100%, 640px);
		color: var(--fg);
		font-variant-numeric: tabular-nums;
		line-height: 1.35;
	}
	.world:not(.preview) .earth {
		width: min(100%, clamp(400px, 52svh, 520px));
	}
	.picker {
		width: 100%;
	}
	.earth,
	.picker {
		min-width: 0;
	}
	canvas {
		display: block;
		width: 100%;
		aspect-ratio: 1;
		height: auto;
		color: var(--fg);
		touch-action: pan-y;
	}
	.caption {
		display: flex;
		justify-content: center;
		align-items: baseline;
		gap: 0.55em;
		font-size: 19px;
		letter-spacing: -0.04em;
	}
	.caption strong {
		font-weight: 600;
	}
	.caption span {
		font-weight: 500;
	}
	.date,
	.caption small,
	button small,
	p {
		color: var(--muted);
	}
	.date {
		text-align: center;
		font-size: 13px;
		margin-top: 5px;
	}
	.picker {
		font-size: 15px;
	}
	label,
	button {
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 0 12px;
	}
	label {
		height: 43px;
		color: var(--muted);
		border-bottom: 1px solid color-mix(in srgb, var(--fg) 12%, transparent);
		margin-bottom: 8px;
	}
	label:focus-within {
		border-color: var(--fg);
	}
	input {
		color: var(--fg);
		font: inherit;
		min-width: 0;
		width: 100%;
		border: none;
		outline: none;
		background: transparent;
	}
	input::placeholder {
		color: var(--muted);
	}
	.cities {
		position: relative;
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		align-content: start;
		column-gap: 18px;
		height: 188px;
		overflow-y: auto;
		scrollbar-width: thin;
		scrollbar-color: color-mix(in srgb, var(--fg) 16%, transparent) transparent;
		overscroll-behavior: contain;
	}
	button {
		width: 100%;
		height: 47px;
		color: inherit;
		background: none;
		border: none;
		font: inherit;
		text-align: left;
		border-radius: 12px;
		transition: background 0.18s;
	}
	button:focus-visible {
		outline-offset: -2px;
	}
	@media (hover: hover) {
		button:hover {
			background: color-mix(in srgb, var(--fg) 4%, transparent);
		}
	}
	button.active {
		background: color-mix(in srgb, var(--fg) 7%, transparent);
	}
	button svg {
		color: var(--muted);
		flex: none;
	}
	button.active svg {
		color: var(--marker);
	}
	button span {
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-weight: 550;
		letter-spacing: -0.025em;
	}
	button small {
		margin-left: auto;
		font-size: 12px;
		white-space: nowrap;
	}
	button b {
		flex: none;
		font-weight: 550;
	}
	p {
		grid-column: 1/-1;
		padding: 12px;
	}
	.preview {
		display: block;
		width: 76%;
	}
	.preview .caption {
		font-size: 5cqw;
	}
	@media (max-width: 610px) {
		.cities {
			grid-template-columns: minmax(0, 1fr);
			height: 188px;
		}
		input {
			font-size: 16px;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		button {
			transition: none;
		}
	}
</style>
