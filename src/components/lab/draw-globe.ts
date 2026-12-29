import { rows } from './earth-rows';
import { cities, type City, turn } from './world-time';
const rad = Math.PI / 180;
function point(lat: number, lon: number) {
	const radius = Math.cos(lat * rad);
	return [radius * Math.sin(lon * rad), Math.sin(lat * rad), radius * Math.cos(lon * rad)];
}
const land: number[][] = [];
for (const [i, row] of rows.entries()) {
	const [count, ...bounds] = row;
	for (let j = 0; j < bounds.length; j += 2) {
		for (let x = bounds[j]; x < bounds[j + 1]; x++)
			land.push(point(89.15 - i * 1.7, ((x + (i % 2) / 2) * 360) / count - 180));
	}
}
const grid: number[][][] = [];
for (let lat = -60; lat <= 60; lat += 30)
	grid.push(Array.from({ length: 181 }, (_, i) => point(lat, i * 2)));
for (let lon = 0; lon < 360; lon += 30)
	grid.push(Array.from({ length: 91 }, (_, i) => point(i * 2 - 90, lon)));

export function globe(
	canvas: HTMLCanvasElement,
	initial: City,
	select: (city: City) => void,
	isPreview: boolean,
) {
	const ctx = canvas.getContext('2d')!;
	const reduced = matchMedia('(prefers-reduced-motion: reduce)');
	let target = initial,
		lon = initial.lon,
		lat = initial.lat,
		vx = 0,
		vy = 0;
	let drag: { id: number; x: number; y: number; lon: number; lat: number } | undefined;
	let frame = 0,
		last = 0;
	function draw() {
		const size = canvas.width;
		const scale = size / 320;
		ctx.setTransform(scale, 0, 0, scale, size / 2, size / 2);
		ctx.clearRect(-160, -160, 320, 320);
		const color = getComputedStyle(canvas).color;
		ctx.fillStyle = color;
		ctx.strokeStyle = color;
		const c = Math.cos(lon * rad),
			s = Math.sin(lon * rad),
			a = Math.cos(lat * rad),
			b = Math.sin(lat * rad);
		function project([x, y, z]: number[]) {
			const depth = z * c + x * s;
			return [(x * c - z * s) * 148, (depth * b - y * a) * 148, depth * a + y * b];
		}
		function disk(x: number, y: number, r: number, alpha: number) {
			ctx.globalAlpha = alpha;
			ctx.beginPath();
			ctx.arc(x, y, r, 0, Math.PI * 2);
			ctx.fill();
		}
		disk(0, 0, 148, 0.036);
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
		const groups = Array.from({ length: 10 }, () => new Path2D());
		for (const p of land) {
			const [x, y, z] = project(p);
			if (z <= 0) continue;
			const r = 0.54 + 1.08 * Math.sqrt(z);
			const group = groups[Math.min(9, Math.floor(z * 10))];
			group.moveTo(x + r, y);
			group.arc(x, y, r, 0, Math.PI * 2);
		}
		for (const [i, path] of groups.entries()) {
			ctx.globalAlpha = 0.16 + i * 0.079;
			ctx.fill(path);
		}
		const [x, y, z] = project(point(target.lat, target.lon));
		if (z > 0) {
			ctx.fillStyle = getComputedStyle(canvas).getPropertyValue('--marker').trim();
			disk(x, y, 14, 0.21);
			ctx.fillStyle = getComputedStyle(canvas).getPropertyValue('--bg').trim();
			disk(x, y, 7.4, 1);
			ctx.fillStyle = getComputedStyle(canvas).getPropertyValue('--marker').trim();
			disk(x, y, 5.4, 1);
		}
		ctx.globalAlpha = 1;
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
	function focus(city: City) {
		target = city;
		if (!frame && !drag) {
			last = performance.now();
			frame = requestAnimationFrame(animate);
		}
	}
	function start(e: PointerEvent) {
		if (drag || e.button !== 0) return;
		canvas.setPointerCapture(e.pointerId);
		canvas.classList.replace('cursor-grab', 'cursor-grabbing');
		drag = { id: e.pointerId, x: e.clientX, y: e.clientY, lon, lat };
		cancelAnimationFrame(frame);
		frame = 0;
		vx = vy = 0;
	}
	function move(e: PointerEvent) {
		if (!drag || drag.id !== e.pointerId) return;
		lon = drag.lon - ((e.clientX - drag.x) * 150) / canvas.clientWidth;
		lat = Math.min(
			85,
			Math.max(-85, drag.lat + ((e.clientY - drag.y) * 120) / canvas.clientHeight),
		);
		draw();
	}
	function end(e: PointerEvent) {
		if (!drag || drag.id !== e.pointerId) return;
		const bounds = canvas.getBoundingClientRect();
		const isTap = Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 5;
		const x = isTap ? (e.clientX - bounds.left - bounds.width / 2) / (bounds.width * 0.4625) : 0;
		const y = isTap ? (bounds.top + bounds.height / 2 - e.clientY) / (bounds.height * 0.4625) : 0;
		drag = undefined;
		canvas.classList.replace('cursor-grabbing', 'cursor-grab');
		if (e.type !== 'pointerup' || x * x + y * y > 1) {
			focus(target);
			return;
		}
		const z = Math.sqrt(1 - x * x - y * y);
		const north = y * Math.cos(lat * rad) + z * Math.sin(lat * rad);
		const depth = z * Math.cos(lat * rad) - y * Math.sin(lat * rad);
		const east = depth * Math.sin(lon * rad) + x * Math.cos(lon * rad);
		const front = depth * Math.cos(lon * rad) - x * Math.sin(lon * rad);
		let nearest = target,
			best = -2;
		for (const city of cities) {
			const [cx, cy, cz] = point(city.lat, city.lon);
			const score = cx * east + cy * north + cz * front;
			if (score > best) {
				nearest = city;
				best = score;
			}
		}
		select(nearest);
		focus(nearest);
	}
	if (!isPreview) {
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
	const theme = new MutationObserver(() => requestAnimationFrame(draw));
	theme.observe(document.documentElement, {
		attributes: true,
		attributeFilter: ['class', 'data-theme', 'style'],
	});
	const scheme = matchMedia('(prefers-color-scheme: dark)');
	scheme.addEventListener('change', draw);
	return {
		focus,
		destroy() {
			resize.disconnect();
			theme.disconnect();
			scheme.removeEventListener('change', draw);
			cancelAnimationFrame(frame);
			canvas.removeEventListener('pointerdown', start);
			canvas.removeEventListener('pointermove', move);
			canvas.removeEventListener('pointerup', end);
			canvas.removeEventListener('pointercancel', end);
		},
	};
}
