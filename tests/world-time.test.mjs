import assert from 'node:assert/strict';
import test from 'node:test';
import {
	cities,
	difference,
	localTime,
	normalize,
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
