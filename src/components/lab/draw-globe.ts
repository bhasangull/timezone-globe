import { land } from './earth-rows';
import { cameraFor, cities, type City, hoverBand, type regionFor, turn } from './world-time';
import { type Hit, labels, layoutLabels, ribbon } from './zone-overlay';
const rad = Math.PI / 180;
function point(lat: number, lon: number) {
	const radius = Math.cos(lat * rad);
	return [radius * Math.sin(lon * rad), Math.sin(lat * rad), radius * Math.cos(lon * rad)];
}
function projection(lon: number, lat: number) {
	const c = Math.cos(lon * rad),
		s = Math.sin(lon * rad),
		a = Math.cos(lat * rad),
		b = Math.sin(lat * rad);
	return function project([x, y, z]: number[]) {
		const depth = z * c + x * s;
		return [(x * c - z * s) * 148, (depth * b - y * a) * 148, depth * a + y * b];
	};
}
const grid: number[][][] = [];
for (let lat = -60; lat <= 60; lat += 30)
	grid.push(Array.from({ length: 181 }, (_, i) => point(lat, i * 2)));
for (let lon = 0; lon < 360; lon += 30)
	grid.push(Array.from({ length: 91 }, (_, i) => point(i * 2 - 90, lon)));

const tour = cities.filter((city) =>
	['Ankara', 'Dhaka', 'Tokyo', 'Honolulu', 'San Francisco', 'New York', 'London'].includes(
		city.name,
	),
);
const defaultName = (city: City) => city.name;
// A drag stays a drag even if the pointer returns to the starting point.
function hasMoved(start: { x: number; y: number }, e: PointerEvent) {
	return Math.hypot(e.clientX - start.x, e.clientY - start.y) >= 5;
}
export function globe(
	canvas: HTMLCanvasElement,
	initial: ReturnType<typeof regionFor>,
	select: (city: City) => void,
	isPreview: boolean,
) {
	const ctx = canvas.getContext('2d')!;
	const reduced = matchMedia('(prefers-reduced-motion: reduce)');
	let zone = initial;
	let name = defaultName;
	let hits: Hit[] = [];
	let layout: ReturnType<typeof layoutLabels> | undefined;
	let palette = '';
	let hovered: number | undefined;
	function highlight(next: ReturnType<typeof regionFor>, format: (city: City) => string) {
		const isChanged =
			next.places[0] !== zone.places[0] ||
			next.center !== zone.center ||
			next.places.length !== zone.places.length;
		layout = undefined;
		zone = next;
		name = format;
		if (isPreview && frame) return;
		if (isChanged) {
			hovered = undefined;
			focus();
		} else draw();
	}
	let target = cameraFor(initial),
		lon = target.lon,
		lat = isPreview ? 10 : target.lat,
		vx = 0,
		vy = 0;
	let drag: { id: number; x: number; y: number; lon: number; moved: boolean } | undefined;
	let frame = 0,
		last = 0;
	let paint = 0;
	let opacity = 1;
	function spin(now: number) {
		const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
		last = now;
		lon = turn(lon + dt * 12);
		// Fade the highlighted region on either side of the midpoint between cities.
		const distance = (city: City) => Math.abs(turn(city.lon - lon));
		let nearest = tour[0],
			second = Infinity;
		for (let i = 1; i < tour.length; i++) {
			const city = tour[i];
			const d = distance(city);
			if (d < distance(nearest)) {
				second = distance(nearest);
				nearest = city;
			} else second = Math.min(second, d);
		}
		const t = Math.min(1, (second - distance(nearest)) / 10);
		const alpha = t * t * (3 - 2 * t);
		if (alpha !== opacity) {
			opacity = alpha;
			canvas.parentElement?.style.setProperty('--city-opacity', String(alpha));
		}
		if (nearest !== zone.places[0]) select(nearest);
		draw();
		frame = requestAnimationFrame(spin);
	}
	function scheduleDraw() {
		if (!paint && !frame)
			paint = requestAnimationFrame(() => {
				paint = 0;
				draw();
			});
	}
	function draw() {
		const size = canvas.width;
		const scale = size / 320;
		ctx.setTransform(scale, 0, 0, scale, size / 2, size / 2);
		ctx.clearRect(-160, -160, 320, 320);
		const style = getComputedStyle(canvas);
		const color = style.color,
			accent = style.getPropertyValue('--marker').trim(),
			bg = style.getPropertyValue('--bg').trim();
		ctx.fillStyle = color;
		ctx.strokeStyle = color;
		const project = projection(lon, lat);
		function disk(x: number, y: number, r: number, alpha: number) {
			ctx.globalAlpha = alpha;
			ctx.beginPath();
			ctx.arc(x, y, r, 0, Math.PI * 2);
			ctx.fill();
		}
		const light = ctx.createRadialGradient(-52, -64, 8, -8, -12, 162);
		light.addColorStop(0, 'rgba(255,255,255,.095)');
		light.addColorStop(0.7, 'rgba(155,155,160,.045)');
		light.addColorStop(1, 'rgba(0,0,0,.085)');
		ctx.fillStyle = light;
		disk(0, 0, 148, 1);
		ctx.lineWidth = 0.8;
		ctx.globalAlpha = 0.14;
		ctx.stroke();
		ctx.globalAlpha = 0.08;
		ctx.beginPath();
		for (const line of grid) {
			let isVisible = false;
			for (const p of line) {
				const [x, y, z] = project(p);
				if (z > 0) {
					if (isVisible) ctx.lineTo(x, y);
					else ctx.moveTo(x, y);
				}
				isVisible = z > 0;
			}
		}
		ctx.stroke();
		if (hovered !== undefined)
			ribbon(ctx, { center: hovered, half: 7.5 }, point, project, accent, true);
		ribbon(ctx, zone, point, project, accent, false, opacity);
		ctx.fillStyle = color;
		const stripe = new Path2D();
		const center = zone.center * rad;
		const axisX = Math.sin(center),
			axisZ = Math.cos(center),
			limit = Math.cos(zone.half * rad);
		const groups = Array.from({ length: 10 }, () => new Path2D());
		for (const p of land) {
			const [x, y, z] = project(p);
			if (z <= 0) continue;
			const r = 0.46 + 0.88 * Math.sqrt(z);
			const isInBand =
				p[0] * axisX + p[2] * axisZ > limit * Math.sqrt(Math.max(0, 1 - p[1] * p[1]));
			const base = groups[Math.min(9, Math.floor(z * 10))];
			if (isInBand && isPreview) {
				base.moveTo(x + r, y);
				base.arc(x, y, r, 0, Math.PI * 2);
			}
			const group = isInBand ? stripe : base;
			group.moveTo(x + r, y);
			group.arc(x, y, r, 0, Math.PI * 2);
		}
		for (const [i, path] of groups.entries()) {
			ctx.globalAlpha = 0.18 + i * 0.067;
			ctx.fill(path);
		}
		ctx.globalAlpha = opacity;
		ctx.fillStyle = accent;
		// eslint-disable-next-line unicorn/no-array-fill-with-reference-type -- Canvas path, not an array
		ctx.fill(stripe);
		const key = color + bg + size;
		if (!layout || palette !== key) {
			palette = key;
			layout = layoutLabels(ctx, zone, point, projection(target.lon, target.lat), name, bg, color);
		}
		hits = labels(ctx, layout, point, project, accent, bg, isPreview, opacity);
	}
	function animate(now: number) {
		frame = 0;
		const dt = Math.min(0.04, (now - last) / 1000);
		last = now;
		const dx = turn(target.lon - lon),
			dy = target.lat - lat;
		if (reduced.matches || Math.abs(dx) + Math.abs(dy) + Math.abs(vx) + Math.abs(vy) < 0.04) {
			lon = target.lon;
			lat = target.lat;
			vx = vy = 0;
		} else {
			// Closed-form critically damped spring, retaining speed when the target changes.
			const k = 10,
				decay = Math.exp(-k * dt);
			const u = vx - k * dx,
				v = vy - k * dy;
			lon += dx + (u * dt - dx) * decay;
			lat += dy + (v * dt - dy) * decay;
			vx = (vx - u * k * dt) * decay;
			vy = (vy - v * k * dt) * decay;
			frame = requestAnimationFrame(animate);
		}
		draw();
	}
	function focus() {
		target = cameraFor(zone);
		if (!frame && !drag) {
			last = performance.now();
			frame = requestAnimationFrame(animate);
		}
	}
	function leave() {
		if (hovered !== undefined) {
			hovered = undefined;
			scheduleDraw();
		}
	}
	function start(e: PointerEvent) {
		if (drag || e.button !== 0) return;
		canvas.setPointerCapture(e.pointerId);
		canvas.classList.replace('cursor-grab', 'cursor-grabbing');
		drag = { id: e.pointerId, x: e.clientX, y: e.clientY, lon, moved: false };
		cancelAnimationFrame(frame);
		frame = 0;
		vx = vy = 0;
	}
	function move(e: PointerEvent) {
		if (!drag) {
			if (e.pointerType !== 'mouse') return;
			const band = locate(e)?.band;
			if (band !== hovered) {
				hovered = band;
				scheduleDraw();
			}
			return;
		}
		if (drag.id !== e.pointerId) return;
		drag.moved ||= hasMoved(drag, e);
		if (!drag.moved) return;
		leave();
		lon = drag.lon - ((e.clientX - drag.x) * 150) / canvas.clientWidth;
		scheduleDraw();
	}
	function locate(e: PointerEvent) {
		const bounds = canvas.getBoundingClientRect();

		const x = (e.clientX - bounds.left - bounds.width / 2) / (bounds.width * 0.4625);
		const y = (bounds.top + bounds.height / 2 - e.clientY) / (bounds.height * 0.4625);

		const px = x * 148,
			py = -y * 148;
		let distance = 7,
			hit: City | undefined;
		for (const h of hits) {
			const d = Math.hypot(px - h.x, py - h.y);
			if (d < distance) {
				distance = d;
				hit = h.city;
			}
		}
		if (hit) return { city: hit, band: undefined };
		for (const h of hits)
			if (px >= h.left && px <= h.right && py >= h.top && py <= h.bottom)
				return { city: h.city, band: undefined };
		if (x * x + y * y > 1) return;
		const z = Math.sqrt(1 - x * x - y * y);
		const north = y * Math.cos(lat * rad) + z * Math.sin(lat * rad);
		const depth = z * Math.cos(lat * rad) - y * Math.sin(lat * rad);
		const east = depth * Math.sin(lon * rad) + x * Math.cos(lon * rad);
		const front = depth * Math.cos(lon * rad) - x * Math.sin(lon * rad);
		const longitude = Math.atan2(east, front) / rad;
		const band = hoverBand(zone, longitude);
		let nearest = zone.places[0],
			best = -Infinity;
		for (const city of cities) {
			const [cx, cy, cz] = point(city.lat, city.lon);
			const distance = Math.max(0, Math.abs(turn(city.lon - (band ?? zone.center))) - 7.5);
			const score = cx * east + cy * north + cz * front - distance * 0.008;
			if (score > best) {
				nearest = city;
				best = score;
			}
		}
		return { city: nearest, band };
	}
	function end(e: PointerEvent) {
		if (!drag || drag.id !== e.pointerId) return;
		const isTap = e.type === 'pointerup' && !drag.moved && !hasMoved(drag, e);
		drag = undefined;
		canvas.classList.replace('cursor-grabbing', 'cursor-grab');
		leave();
		if (!isTap) return;
		const hit = locate(e);
		if (hit) select(hit.city);
	}
	if (isPreview && !reduced.matches) {
		last = performance.now();
		frame = requestAnimationFrame(spin);
	} else if (!isPreview) {
		canvas.addEventListener('pointerleave', leave);
		canvas.addEventListener('pointerdown', start);
		canvas.addEventListener('pointermove', move);
		canvas.addEventListener('pointerup', end);
		canvas.addEventListener('pointercancel', end);
	}
	const resize = new ResizeObserver(() => {
		canvas.width = canvas.height = Math.round(
			canvas.clientWidth * Math.min(3, Math.max(2, devicePixelRatio)),
		);
		draw();
	});
	resize.observe(canvas);
	const theme = new MutationObserver(scheduleDraw);
	theme.observe(document.documentElement, {
		attributes: true,
		attributeFilter: ['class', 'data-theme', 'style'],
	});
	const scheme = matchMedia('(prefers-color-scheme: dark)');
	scheme.addEventListener('change', draw);
	return {
		highlight,
		focus,
		destroy() {
			resize.disconnect();
			theme.disconnect();
			scheme.removeEventListener('change', draw);
			cancelAnimationFrame(paint);
			cancelAnimationFrame(frame);
			canvas.removeEventListener('pointerleave', leave);
			canvas.removeEventListener('pointerdown', start);
			canvas.removeEventListener('pointermove', move);
			canvas.removeEventListener('pointerup', end);
			canvas.removeEventListener('pointercancel', end);
		},
	};
}
