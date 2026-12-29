export type City = { name: string; tr: string; zone: string; lat: number; lon: number };
function city(name: string, zone: string, lat: number, lon: number, tr = name): City {
	return { name, tr, zone, lat, lon };
}
export const cities = [
	city('Ankara', 'Europe/Istanbul', 39.93, 32.86),
	city('London', 'Europe/London', 51.51, -0.13, 'Londra'),
	city('New York', 'America/New_York', 40.71, -74),
	city('Tokyo', 'Asia/Tokyo', 35.68, 139.69),
	city('Sydney', 'Australia/Sydney', -33.87, 151.21, 'Sidney'),
	city('San Francisco', 'America/Los_Angeles', 37.77, -122.42),
	city('Berlin', 'Europe/Berlin', 52.52, 13.41),
	city('Paris', 'Europe/Paris', 48.86, 2.35),
	city('Dubai', 'Asia/Dubai', 25.2, 55.27),
	city('New Delhi', 'Asia/Kolkata', 28.61, 77.21, 'Yeni Delhi'),
	city('São Paulo', 'America/Sao_Paulo', -23.55, -46.63),
	city('Cape Town', 'Africa/Johannesburg', -33.92, 18.42),
	city('Singapore', 'Asia/Singapore', 1.29, 103.85, 'Singapur'),
	city('Toronto', 'America/Toronto', 43.65, -79.38),
	city('Mexico City', 'America/Mexico_City', 19.43, -99.13, 'Meksiko'),
	city('Seoul', 'Asia/Seoul', 37.57, 126.98, 'Seul'),
	city('Istanbul', 'Europe/Istanbul', 41.01, 28.98, 'İstanbul'),
	city('Los Angeles', 'America/Los_Angeles', 34.05, -118.24),
	city('Chicago', 'America/Chicago', 41.88, -87.63),
	city('Rome', 'Europe/Rome', 41.9, 12.5, 'Roma'),
	city('Amsterdam', 'Europe/Amsterdam', 52.37, 4.9),
	city('Madrid', 'Europe/Madrid', 40.42, -3.7),
	city('Cairo', 'Africa/Cairo', 30.04, 31.24, 'Kahire'),
	city('Bangkok', 'Asia/Bangkok', 13.75, 100.5),
	city('Auckland', 'Pacific/Auckland', -36.85, 174.76),
	city('Beijing', 'Asia/Shanghai', 39.9, 116.4, 'Pekin'),
	city('Kathmandu', 'Asia/Kathmandu', 27.72, 85.32, 'Katmandu'),
	city('Honolulu', 'Pacific/Honolulu', 21.31, -157.86),
	city('Buenos Aires', 'America/Argentina/Buenos_Aires', -34.6, -58.38),
	city('Lisbon', 'Europe/Lisbon', 38.72, -9.14, 'Lizbon'),
];
export function normalize(value: string) {
	return value.toLowerCase().normalize('NFD').replaceAll(/\p{M}/gu, '').replaceAll('ı', 'i').trim();
}
const clocks = new Map<string, Intl.DateTimeFormat>();
export function localTime(city: City, now: number) {
	let clock = clocks.get(city.zone);
	if (!clock) {
		clock = new Intl.DateTimeFormat('en-GB', {
			timeZone: city.zone,
			year: 'numeric',
			month: '2-digit',
			day: '2-digit',
			hour: '2-digit',
			minute: '2-digit',
			hourCycle: 'h23',
		});
		clocks.set(city.zone, clock);
	}
	const { year, month, day, hour, minute } = Object.fromEntries(
		clock.formatToParts(now).map((p) => [p.type, p.value]),
	);
	return {
		time: hour + ':' + minute,
		night: +hour < 6 || +hour >= 18,
		minutes: Date.UTC(+year, +month - 1, +day, +hour, +minute) / 60_000,
	};
}
export function difference(minutes: number) {
	const hours = Math.floor(Math.abs(minutes) / 60),
		rest = Math.abs(minutes) % 60;
	return (
		(minutes < 0 ? '−' : minutes > 0 ? '+' : '') +
		hours +
		(rest ? ':' + String(rest).padStart(2, '0') : '')
	);
}
export function turn(angle: number) {
	return angle - 360 * Math.round(angle / 360);
}
