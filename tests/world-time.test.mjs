import assert from 'node:assert/strict';
import test from 'node:test';
import {
	cameraFor,
	cities,
	hoverBand,
	localTime,
	normalize,
	parseOffset,
	regionFor,
	turn,
} from '../src/components/lab/world-time.ts';
test('UTC offsets cover the date line, fractional hours and daylight saving', () => {
	const all = new Set();
	for (const month of [0, 6]) {
		const now = Date.UTC(2026, month, 15, 1, 0, 43);
		const times = cities.map((c) => localTime(c, now));
		for (const t of times) {
			assert.equal(parseOffset(t.utc), t.offset);
			all.add(t.offset);
		}
		for (let h = -12; h <= 14; h++)
			assert.ok(
				times.some((t) => t.offset === h * 60),
				String(h),
			);
		const utc = (name) => times[cities.findIndex((c) => c.name === name)].utc;
		assert.equal(utc('New York'), month ? 'UTC−4' : 'UTC−5');
		assert.equal(utc('Kathmandu'), 'UTC+5:45');
		assert.equal(utc('Baker Island'), 'UTC−12');
		assert.equal(utc('Waitangi'), month ? 'UTC+12:45' : 'UTC+13:45');
	}
	for (const h of [-9.5, -3.5, -2.5, 3.5, 4.5, 5.5, 5.75, 6.5, 8.75, 9.5, 10.5, 12.75, 13.75])
		assert.ok(all.has(h * 60), String(h));
	assert.equal(parseOffset('-12'), -720);
	assert.equal(parseOffset('UTC +05:45'), 345);
	assert.equal(parseOffset('London'), undefined);
	assert.equal(new Set(cities.map((c) => c.name)).size, cities.length);
});
test('Globe crosses the date line on the short arc and finds Turkish names', () => {
	assert.equal(turn(358), -2);
	assert.equal(turn(-350), 10);
	assert.equal(normalize('İstanbul'), 'istanbul');
	assert.equal(normalize('São Paulo'), 'sao paulo');
});

test('City labels share the same live offset and stay inside the highlighted ribbon', () => {
	for (const date of ['2025-01-20', '2025-07-20']) {
		const times = new Map(cities.map((c) => [c, localTime(c, Date.parse(date + 'T12:00:00Z'))]));
		for (const c of cities) {
			const { places, center, half } = regionFor(c, times);
			assert.equal(places[0], c);
			for (const p of places) {
				assert.equal(times.get(p).minutes, times.get(c).minutes);
				assert.ok(Math.abs(turn(p.lon - center)) <= half);
			}
			if (c.name === 'Denver')
				assert.deepEqual(
					places.map((p) => p.name).toSorted((a, b) => a.localeCompare(b)),
					['Calgary', 'Denver', 'Salt Lake City'],
				);
		}
	}
});

test('Hover stays separate from the selected meridian and the globe stays near the equator', () => {
	const times = new Map(cities.map((c) => [c, localTime(c, Date.UTC(2026, 6, 20))]));
	for (const city of cities) {
		const region = regionFor(city, times);
		const view = cameraFor(region);
		assert.ok(Math.abs(view.lat) <= 18);
		assert.equal(hoverBand(region, view.lon), undefined);
		assert.equal(hoverBand(region, view.lon - 340), view.lon + 15);
		assert.deepEqual(cameraFor(region), view);
		if (city.name === 'Sydney') assert.ok(view.lat < 0);
	}
});
