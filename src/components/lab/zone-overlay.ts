import { type City, type regionFor } from './world-time';
type Project = (p: number[]) => number[];
type Point = (lat: number, lon: number) => number[];
type Zone = ReturnType<typeof regionFor>;
export type Hit = {
	city: City;
	x: number;
	y: number;
	left: number;
	right: number;
	top: number;
	bottom: number;
};

export function ribbon(
	ctx: CanvasRenderingContext2D,
	region: Pick<Zone, 'center' | 'half'>,
	point: Point,
	project: Project,
	accent: string,
	isGhost: boolean,
) {
	// Clip thin latitude slices at the horizon so the far side never paints across the disk.
	const { center, half } = region;
	const path = new Path2D(),
		lines = new Path2D();
	const slice = (lat: number) => [
		project(point(lat, center - half)),
		project(point(lat, center + half)),
	];
	let prev = slice(-90);
	for (let lat = -89; lat <= 90; lat++) {
		const next = slice(lat);
		const quad = [prev[0], prev[1], next[1], next[0]];
		const visible = [];
		for (const [i, p] of quad.entries()) {
			const q = quad[(i + 1) % 4];
			if (p[2] >= 0) visible.push(p);
			if (p[2] >= 0 !== q[2] >= 0) {
				const t = p[2] / (p[2] - q[2]);
				visible.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]);
			}
		}
		if (visible.length >= 3) {
			path.moveTo(visible[0][0], visible[0][1]);
			for (const p of visible.slice(1)) path.lineTo(p[0], p[1]);
			path.closePath();
		}
		for (const i of [0, 1]) {
			if (prev[i][2] > 0 && next[i][2] > 0) {
				lines.moveTo(prev[i][0], prev[i][1]);
				lines.lineTo(next[i][0], next[i][1]);
			}
		}
		prev = next;
	}
	ctx.fillStyle = accent;
	ctx.strokeStyle = accent;
	ctx.globalAlpha = isGhost ? 0.052 : 0.135;
	ctx.fill(path);
	ctx.globalAlpha = isGhost ? 0.32 : 0.72;
	ctx.lineWidth = isGhost ? 0.85 : 1;
	ctx.stroke(lines);
}

export function labels(
	ctx: CanvasRenderingContext2D,
	zone: Zone,
	point: Point,
	project: Project,
	name: (city: City) => string,
	accent: string,
	bg: string,
	ink: string,
	isPreview: boolean,
) {
	const hits: Hit[] = [];
	const pins = zone.places
		.map((city) => {
			const [x, y, z] = project(point(city.lat, city.lon));
			return { city, x, y, z };
		})
		.filter((p) => p.z > 0.03);
	ctx.save();
	ctx.lineJoin = 'round';
	ctx.lineCap = 'round';
	ctx.textBaseline = 'middle';
	const size = Math.min(15, Math.max(12, 3600 / ctx.canvas.clientWidth));
	for (const { city, x, y } of pins) {
		const isPrimary = city === zone.places[0];
		const text = name(city);
		ctx.font = (isPrimary ? '650 ' : '550 ') + size + 'px system-ui,sans-serif';
		const width = ctx.measureText(text).width;
		let left = 0,
			mid = 0,
			best = Infinity;
		for (const side of [1, -1]) {
			for (const step of [0, -1, 1, -2, 2, -3, 3]) {
				const l = Math.max(-155, Math.min(155 - width, side > 0 ? x + 10 : x - 10 - width));
				const m = Math.max(-148, Math.min(148, y + step * (size + 5)));
				const right = l + width;
				let score = Math.abs(step) * 10 + Math.abs((side > 0 ? l : right) - x) * 0.1;
				for (const h of hits)
					if (
						h.left < right + 6 &&
						h.right > l - 6 &&
						Math.abs(m - (h.top + h.bottom) / 2) < size + 5
					)
						score += 1000;
				for (const p of pins)
					if (p.x > l - 8 && p.x < right + 8 && Math.abs(p.y - m) < size / 2 + 7) score += 500;
				if (score < best) {
					left = l;
					mid = m;
					best = score;
				}
			}
		}
		hits.push({
			city,
			x,
			y,
			left,
			right: left + width,
			top: mid - size / 2 - 2,
			bottom: mid + size / 2 + 2,
		});
		if (isPreview) continue;
		if (Math.abs(mid - y) > 6) {
			const link = new Path2D();
			link.moveTo(x, y);
			link.lineTo(Math.max(left, Math.min(left + width, x)), mid);
			ctx.strokeStyle = accent;
			ctx.globalAlpha = 0.8;
			ctx.lineWidth = 1;
			ctx.stroke(link);
		}
		ctx.globalAlpha = 1;
		ctx.strokeStyle = bg;
		ctx.lineWidth = 4.5;
		ctx.strokeText(text, left, mid);
		ctx.fillStyle = ink;
		ctx.fillText(text, left, mid);
	}
	for (const { x, y, city } of pins.toReversed()) {
		const isPrimary = city === zone.places[0];
		ctx.globalAlpha = 1;
		ctx.fillStyle = accent;
		ctx.strokeStyle = bg;
		ctx.lineWidth = 1.8;
		ctx.beginPath();
		ctx.arc(x, y, isPrimary ? 4.8 : 3.6, 0, Math.PI * 2);
		ctx.fill();
		ctx.stroke();
	}
	ctx.restore();
	return hits;
}
