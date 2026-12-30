export type City = { name: string; tr: string; zone: string; lat: number; lon: number };
function city(name: string, zone: string, lat: number, lon: number, tr = name): City {
	return { name, tr, zone, lat, lon };
}
export const cities = [
	city('Ankara', 'Europe/Istanbul', 39.93, 32.86),
	city('Istanbul', 'Europe/Istanbul', 41.01, 28.98, 'İstanbul'),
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
	city('Denver', 'America/Denver', 39.74, -104.99),
	city('Salt Lake City', 'America/Denver', 40.76, -111.89),
	city('Calgary', 'America/Edmonton', 51.05, -114.07),
	city('Edmonton', 'America/Edmonton', 53.55, -113.49),
	city('Phoenix', 'America/Phoenix', 33.45, -112.07),
	city('Vancouver', 'America/Vancouver', 49.28, -123.12),
	city('Seattle', 'America/Los_Angeles', 47.61, -122.33),
	city('Las Vegas', 'America/Los_Angeles', 36.17, -115.14),
	city('Dallas', 'America/Chicago', 32.78, -96.8),
	city('Houston', 'America/Chicago', 29.76, -95.37),
	city('Montreal', 'America/Toronto', 45.5, -73.57),
	city('Miami', 'America/New_York', 25.76, -80.19),
	city('Washington', 'America/New_York', 38.91, -77.04),
	city('Boston', 'America/New_York', 42.36, -71.06),
	city('Anchorage', 'America/Anchorage', 61.22, -149.9),
	city('Juneau', 'America/Juneau', 58.3, -134.42),
	city('Guadalajara', 'America/Mexico_City', 20.67, -103.35),
	city('Monterrey', 'America/Monterrey', 25.69, -100.32),
	city('Bogotá', 'America/Bogota', 4.71, -74.07),
	city('Lima', 'America/Lima', -12.05, -77.04),
	city('Quito', 'America/Guayaquil', -0.18, -78.47),
	city('Santiago', 'America/Santiago', -33.45, -70.67),
	city('Rio de Janeiro', 'America/Sao_Paulo', -22.91, -43.17),
	city('Brasília', 'America/Sao_Paulo', -15.79, -47.88),
	city('Montevideo', 'America/Montevideo', -34.9, -56.16),
	city('Dublin', 'Europe/Dublin', 53.35, -6.26),
	city('Edinburgh', 'Europe/London', 55.95, -3.19),
	city('Manchester', 'Europe/London', 53.48, -2.24),
	city('Porto', 'Europe/Lisbon', 41.15, -8.61),
	city('Athens', 'Europe/Athens', 37.98, 23.73, 'Atina'),
	city('Helsinki', 'Europe/Helsinki', 60.17, 24.94),
	city('Bucharest', 'Europe/Bucharest', 44.43, 26.1, 'Bükreş'),
	city('Sofia', 'Europe/Sofia', 42.7, 23.32, 'Sofya'),
	city('Warsaw', 'Europe/Warsaw', 52.23, 21.01, 'Varşova'),
	city('Vienna', 'Europe/Vienna', 48.21, 16.37, 'Viyana'),
	city('Barcelona', 'Europe/Madrid', 41.39, 2.17, 'Barselona'),
	city('Stockholm', 'Europe/Stockholm', 59.33, 18.07),
	city('Moscow', 'Europe/Moscow', 55.75, 37.62, 'Moskova'),
	city('Izmir', 'Europe/Istanbul', 38.42, 27.14, 'İzmir'),
	city('Antalya', 'Europe/Istanbul', 36.88, 30.7),
	city('Baku', 'Asia/Baku', 40.41, 49.87, 'Bakü'),
	city('Tbilisi', 'Asia/Tbilisi', 41.72, 44.79, 'Tiflis'),
	city('Abu Dhabi', 'Asia/Dubai', 24.45, 54.38, 'Abu Dabi'),
	city('Muscat', 'Asia/Muscat', 23.59, 58.41, 'Maskat'),
	city('Doha', 'Asia/Qatar', 25.29, 51.53),
	city('Riyadh', 'Asia/Riyadh', 24.71, 46.68, 'Riyad'),
	city('Baghdad', 'Asia/Baghdad', 33.32, 44.37, 'Bağdat'),
	city('Tehran', 'Asia/Tehran', 35.69, 51.39, 'Tahran'),
	city('Shiraz', 'Asia/Tehran', 29.59, 52.58, 'Şiraz'),
	city('Karachi', 'Asia/Karachi', 24.86, 67.01, 'Karaçi'),
	city('Lahore', 'Asia/Karachi', 31.52, 74.36, 'Lahor'),
	city('Mumbai', 'Asia/Kolkata', 19.08, 72.88),
	city('Bengaluru', 'Asia/Kolkata', 12.97, 77.59),
	city('Pokhara', 'Asia/Kathmandu', 28.21, 83.99),
	city('Dhaka', 'Asia/Dhaka', 23.81, 90.41, 'Dakka'),
	city('Shanghai', 'Asia/Shanghai', 31.23, 121.47, 'Şanghay'),
	city('Hong Kong', 'Asia/Hong_Kong', 22.32, 114.17),
	city('Taipei', 'Asia/Taipei', 25.03, 121.57),
	city('Manila', 'Asia/Manila', 14.6, 120.98),
	city('Osaka', 'Asia/Tokyo', 34.69, 135.5),
	city('Sapporo', 'Asia/Tokyo', 43.06, 141.35),
	city('Busan', 'Asia/Seoul', 35.18, 129.08),
	city('Hanoi', 'Asia/Bangkok', 21.03, 105.85),
	city('Jakarta', 'Asia/Jakarta', -6.21, 106.85, 'Cakarta'),
	city('Kuala Lumpur', 'Asia/Kuala_Lumpur', 3.139, 101.69),
	city('Melbourne', 'Australia/Melbourne', -37.81, 144.96),
	city('Canberra', 'Australia/Sydney', -35.28, 149.13),
	city('Brisbane', 'Australia/Brisbane', -27.47, 153.03),
	city('Perth', 'Australia/Perth', -31.95, 115.86),
	city('Adelaide', 'Australia/Adelaide', -34.93, 138.6),
	city('Wellington', 'Pacific/Auckland', -41.29, 174.78),
	city('Christchurch', 'Pacific/Auckland', -43.53, 172.63),
	city('Hilo', 'Pacific/Honolulu', 19.71, -155.09),
	city('Johannesburg', 'Africa/Johannesburg', -26.2, 28.05),
	city('Durban', 'Africa/Johannesburg', -29.86, 31.02),
	city('Nairobi', 'Africa/Nairobi', -1.29, 36.82),
	city('Addis Ababa', 'Africa/Addis_Ababa', 9.03, 38.74, 'Addis Ababa'),
	city('Lagos', 'Africa/Lagos', 6.52, 3.38),
	city('Accra', 'Africa/Accra', 5.6, -0.19, 'Akra'),
	city('Dakar', 'Africa/Dakar', 14.72, -17.47),
	city('Casablanca', 'Africa/Casablanca', 33.57, -7.59, 'Kazablanka'),
	city('Alexandria', 'Africa/Cairo', 31.2, 29.92, 'İskenderiye'),
	city('Reykjavík', 'Atlantic/Reykjavik', 64.15, -21.94),
	city('Novosibirsk', 'Asia/Novosibirsk', 55.03, 82.92),
	city('Vladivostok', 'Asia/Vladivostok', 43.12, 131.89),
	city('Ulaanbaatar', 'Asia/Ulaanbaatar', 47.92, 106.92, 'Ulan Batur'),
	city('Suva', 'Pacific/Fiji', -18.14, 178.44, 'Suva'),
	// Additional locations include rounded GeoNames coordinates (https://www.geonames.org/, CC BY 4.0).
	city('Baker Island', 'Etc/GMT+12', 0.19, -176.48, 'Baker Adası'),
	city('Howland Island', 'Etc/GMT+12', 0.81, -176.62, 'Howland Adası'),
	city('Taiohae', 'Pacific/Marquesas', -8.91, -140.1),
	city('Rikitea', 'Pacific/Gambier', -23.12, -134.97),
	city('Adamstown', 'Pacific/Pitcairn', -25.07, -130.1),
	city('Fernando de Noronha', 'America/Noronha', -3.85, -32.42),
	city('Eucla', 'Australia/Eucla', -31.68, 128.88),
	city('Lord Howe Island', 'Australia/Lord_Howe', -31.55, 159.08, 'Lord Howe Adası'),
	city('Waitangi', 'Pacific/Chatham', -43.95, -176.56),
	city('Kiritimati', 'Pacific/Kiritimati', 1.87, -157.43),
	city('Honiara', 'Pacific/Guadalcanal', -9.43, 159.95),
	city('Nasinu', 'Pacific/Fiji', -18.09, 178.49),
	city('Delhi', 'Asia/Kolkata', 28.65, 77.23),
	city('Chongqing', 'Asia/Shanghai', 29.56, 106.56),
	city('Chengdu', 'Asia/Shanghai', 30.67, 104.07),
	city('Kinshasa', 'Africa/Kinshasa', -4.33, 15.31),
	city('Ho Chi Minh City', 'Asia/Ho_Chi_Minh', 10.82, 106.63),
	city('Abidjan', 'Africa/Abidjan', 5.35, -4),
	city('Kano', 'Africa/Lagos', 12, 8.52),
	city('Peshawar', 'Asia/Karachi', 34.01, 71.58, 'Peşaver'),
	city('Yangon', 'Asia/Yangon', 16.81, 96.16),
	city('Kabul', 'Asia/Kabul', 34.53, 69.17, 'Kabil'),
	city('Bamako', 'Africa/Bamako', 12.61, -7.98),
	city('Chattogram', 'Asia/Dhaka', 22.34, 91.83),
	city('Yokohama', 'Asia/Tokyo', 35.43, 139.65),
	city('Caracas', 'America/Caracas', 10.49, -66.88),
	city('Mashhad', 'Asia/Tehran', 36.3, 59.61, 'Meşhed'),
	city('Manaus', 'America/Manaus', -3.1, -60.02),
	city('Santo Domingo', 'America/Santo_Domingo', 18.47, -69.89),
	city('Tijuana', 'America/Tijuana', 32.5, -117),
	city('Isfahan', 'Asia/Tehran', 32.65, 51.67, 'İsfahan'),
	city('Ciudad Juárez', 'America/Ciudad_Juarez', 31.72, -106.46),
	city('San Diego', 'America/Los_Angeles', 32.72, -117.16),
	city('Mandalay', 'Asia/Yangon', 21.97, 96.08),
	city('Nay Pyi Taw', 'Asia/Yangon', 19.75, 96.13),
	city('Gold Coast', 'Australia/Brisbane', -28, 153.43),
	city('Khabarovsk', 'Asia/Vladivostok', 48.46, 135.1),
	city('Herāt', 'Asia/Kabul', 34.35, 62.2, 'Herat'),
	city('Mazār-e Sharīf', 'Asia/Kabul', 36.71, 67.11, 'Mezar-ı Şerif'),
	city('Newcastle', 'Australia/Sydney', -32.93, 151.78),
	city('Bharatpur', 'Asia/Kathmandu', 27.68, 84.44),
	city('Petropavlovsk-Kamchatsky', 'Asia/Kamchatka', 53.06, 158.63),
	city('Darwin', 'Australia/Darwin', -12.46, 130.84),
	city('Praia', 'Atlantic/Cape_Verde', 14.93, -23.51),
	city("St. John's", 'America/St_Johns', 47.56, -52.71),
	city('Mindelo', 'Atlantic/Cape_Verde', 16.89, -24.98),
	city('Palmerston', 'Australia/Darwin', -12.49, 130.98),
	city('Fairbanks', 'America/Anchorage', 64.84, -147.72),
	city('Conception Bay South', 'America/St_Johns', 47.5, -53),
	city('Alice Springs', 'Australia/Darwin', -23.7, 133.88),
	city('Mount Gambier', 'Australia/Adelaide', -37.83, 140.78),
	city('Espargos', 'Atlantic/Cape_Verde', 16.76, -22.94),
	city('Paradise', 'America/St_Johns', 47.53, -52.88),
	city('Nuuk', 'America/Nuuk', 64.18, -51.72),
	city('Pago Pago', 'Pacific/Pago_Pago', -14.28, -170.7),
	city('Alofi', 'Pacific/Niue', -19.05, -169.92),
	city('Grytviken', 'Atlantic/South_Georgia', -54.28, -36.51),
	city('Puebla', 'America/Mexico_City', 19.05, -98.21),
	city('Yuzhno-Sakhalinsk', 'Asia/Sakhalin', 46.95, 142.74),
	city('Nouméa', 'Pacific/Noumea', -22.27, 166.45),
	city('Magadan', 'Asia/Magadan', 59.56, 150.8),
	city('Apia', 'Pacific/Apia', -13.83, -171.77),
	city("Nuku'alofa", 'Pacific/Tongatapu', -21.14, -175.2),
	city('Saint-Pierre', 'America/Miquelon', 46.78, -56.18),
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
	const minutes = Date.UTC(+year, +month - 1, +day, +hour, +minute) / 60_000;
	const offset = minutes - Math.floor(now / 60_000);
	return {
		minutes,
		offset,
		utc: 'UTC' + (offset === 0 ? '+0' : difference(offset)),
		time: hour + ':' + minute,
		night: +hour < 6 || +hour >= 18,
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
export function parseOffset(query: string) {
	const match = /^(?:utc)?([+−-]?)(\d{1,2})(?::([0-5]\d))?$/.exec(
		normalize(query).replaceAll(/\s/g, ''),
	);
	if (!match) return;
	return (
		(match[1] === '-' || match[1] === '−' ? -1 : 1) *
		(Number(match[2]) * 60 + Number(match[3] ?? 0))
	);
}
export function turn(angle: number) {
	return angle - 360 * Math.round(angle / 360);
}

// A longitude ribbon is a visual guide. Membership uses the actual local date and time.
const landmarks = [
	['Denver', 'Calgary', 'Salt Lake City'],
	['Ankara', 'Istanbul', 'Moscow'],
	['Tokyo', 'Osaka', 'Seoul'],
	['New York', 'Toronto', 'Miami'],
	['San Francisco', 'Los Angeles', 'Seattle'],
	['London', 'Dublin', 'Edinburgh'],
	['Sydney', 'Melbourne', 'Canberra'],
	['Paris', 'Berlin', 'Rome'],
];
export function regionFor(city: City, times: Map<City, { minutes: number }>) {
	const time = times.get(city)!.minutes;
	const nearby = cities.filter(
		(other) =>
			other !== city &&
			times.get(other)!.minutes === time &&
			Math.abs(turn(other.lon - city.lon)) <= 15 &&
			Math.abs(other.lat - city.lat) <= 32,
	);
	const distance = (p: City) =>
		(p.lat - city.lat) ** 2 + (turn(p.lon - city.lon) * Math.cos((city.lat * Math.PI) / 180)) ** 2;
	const popular = landmarks.find((group) => group.includes(city.name));
	const score = (p: City) => distance(p) - (popular?.includes(p.name) ? 2000 : 0);
	nearby.sort((a, b) => score(a) - score(b));
	const places = [city];
	for (const other of nearby) {
		if (places.every((p) => Math.abs(turn(other.lon - p.lon)) <= 15)) places.push(other);
		if (places.length === 3) break;
	}
	const offsets = places.map((p) => turn(p.lon - city.lon));
	const west = Math.min(...offsets),
		east = Math.max(...offsets);
	return {
		places,
		center: city.lon + (west + east) / 2,
		half: Math.max(7.5, (east - west) / 2 + 1),
	};
}

// Keep the horizon close to the equator even when the selected cities are near a pole.
export function cameraFor(region: ReturnType<typeof regionFor>) {
	let latitude = 0;
	for (const place of region.places) latitude += place.lat;
	return { lon: region.center, lat: 18 * Math.tanh(latitude / (region.places.length * 32)) };
}

export function hoverBand(region: ReturnType<typeof regionFor>, longitude: number) {
	const delta = turn(longitude - region.center);
	if (Math.abs(delta) <= region.half) return;
	return region.center + Math.round(delta / 15) * 15;
}
