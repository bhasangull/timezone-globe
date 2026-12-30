import assert from 'node:assert/strict';
import test from 'node:test';
import {
	cameraFor,
	cities,
	difference,
	hoverBand,
	localTime,
	normalize,
	regionFor,
	turn,
} from '../src/components/lab/world-time.ts';
const at = (name, date) =>
	localTime(
		cities.find((c) => c.name === name),
		Date.parse(date + 'T01:00:00Z'),
	).minutes;
const delta = (name, date = '2026-01-20') => difference(at(name, date) - at('Ankara', date));
test('City offsets include summer time, fractional hours and the previous day', () => {
	assert.equal(delta('New York'), '−8');
	assert.equal(delta('New York', '2026-07-20'), '−7');
	assert.equal(delta('Kathmandu'), '+2:45');
	assert.equal(delta('Auckland'), '+10');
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
