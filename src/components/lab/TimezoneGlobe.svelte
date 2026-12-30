<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';
	import { globe } from './draw-globe';
	import { cities, type City, difference, localTime, normalize, regionFor } from './world-time';
	let { locale, autoplay = false }: { locale: 'tr' | 'en'; autoplay?: boolean } = $props();
	const tr = $derived(locale === 'tr');
	const name = (city: City) => (tr ? city.tr : city.name);
	let canvas: HTMLCanvasElement;
	let list = $state<HTMLDivElement>();
	let search = $state('');
	let selected = $state.raw(cities[0]);
	let hover = $state.raw<City>();
	let now = $state(0);
	let mapHover = $state.raw<City>();
	const active = $derived(mapHover ?? hover ?? selected);
	const focused = $derived(hover ?? selected);
	const query = $derived(normalize(search));
	const filtered = $derived(
		cities.filter(
			(city) => normalize(city.name).includes(query) || normalize(city.tr).includes(query),
		),
	);
	const minute = $derived(Math.floor(now / 60_000) * 60_000);
	const times = $derived(new Map(cities.map((city) => [city, localTime(city, minute)])));
	const home = $derived(times.get(cities[0])!);
	const current = $derived(times.get(active)!);
	const date = $derived(
		new Intl.DateTimeFormat(tr ? 'tr-TR' : 'en-GB', {
			timeZone: active.zone,
			weekday: 'short',
			day: 'numeric',
			month: 'short',
		}).format(minute),
	);
	let view = $state.raw<ReturnType<typeof globe>>();
	$effect(() => {
		view?.focus(focused);
	});
	$effect(() => {
		const lang = locale;
		view?.highlight(
			regionFor(active, times),
			mapHover ? regionFor(selected, times) : undefined,
			(city) => (lang === 'tr' ? city.tr : city.name),
		);
	});
	function choose(city: City) {
		mapHover = undefined;
		selected = city;
		hover = undefined;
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
		view = globe(canvas, selected, fromGlobe, autoplay, (city) => {
			mapHover = city;
		});
		const clock = setInterval(() => {
			now = Date.now();
		}, 1000);
		let cycle = 0;
		const demo =
			autoplay && !prefersReducedMotion.current
				? setInterval(() => {
						cycle = (cycle + 1) % 6;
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
			<strong>{name(active)}</strong>
			<span
				>{now ? current.time : '--:--'}{#if !autoplay}<small
						>:{now ? String(new Date(now).getSeconds()).padStart(2, '0') : '--'}</small
					>{/if}</span
			>
		</div>
		{#if !autoplay}<div class="date">
				{now ? date : '…'} · {active === cities[0]
					? tr
						? 'Ankara saati'
						: 'Ankara time'
					: 'Ankara ' + difference(current.minutes - home.minutes) + (tr ? ' sa' : ' h')}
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
					placeholder={tr ? 'Şehir ara' : 'Search cities'}
					bind:value={search}
					oninput={() => {
						if (list) list.scrollTop = 0;
						hover = undefined;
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
				{#each filtered as city (city.name)}
					{@const time = times.get(city)!}
					<button
						type="button"
						aria-pressed={selected === city}
						class:active={active === city}
						onpointerenter={(e) => {
							if (e.pointerType === 'mouse') hover = city;
						}}
						onpointerleave={() => {
							hover = undefined;
						}}
						onfocus={() => {
							hover = city;
						}}
						onblur={() => {
							hover = undefined;
						}}
						onclick={() => choose(city)}
						onkeydown={(e) => {
							if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
								e.preventDefault();
								const row =
									e.key === 'ArrowDown'
										? e.currentTarget.nextElementSibling
										: e.currentTarget.previousElementSibling;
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
						<small
							>{city === cities[0]
								? 'UTC+3'
								: now
									? difference(time.minutes - home.minutes) + (tr ? ' sa' : ' h')
									: ''}</small
						>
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
		grid-template-columns: 1fr 1fr;
		align-items: center;
		gap: 4%;
		margin: auto;
		width: min(100%, 640px);
		color: var(--fg);
		font-variant-numeric: tabular-nums;
		line-height: 1.35;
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
		height: 282px;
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
		font-weight: 550;
		letter-spacing: -0.025em;
	}
	button small {
		margin-left: auto;
		font-size: 12px;
		white-space: nowrap;
	}
	button b {
		font-weight: 550;
	}
	p {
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
		.world:not(.preview) {
			display: flex;
			flex-direction: column;
			gap: 16px;
		}
		.world:not(.preview) .earth {
			width: min(78vw, 285px);
		}
		.picker {
			width: min(100%, 360px);
		}
		.cities {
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
