import { Resvg } from '@resvg/resvg-js';
import { to18Bit, C } from './palette.mjs';
import { vectorScene, sceneLights, ballCount, FRAMES, PIXEL, W, H, TREE_X, OBJECTS } from './scene.mjs';

const COLS = W / PIXEL;
const ROWS = Math.ceil(H / PIXEL);
const FIRE_SECONDS = 1;

const hex = v => v.toString(16).padStart(2, '0');

// Draws the vector scene, then averages each PIXEL×PIXEL block into one 18-bit color.
function pixelate(svg) {
	const { pixels } = new Resvg(svg, { background: '#000000' }).render();
	const grid = [];
	for (let row = 0; row < ROWS; row++) {
		const line = [];
		for (let col = 0; col < COLS; col++) {
			let r = 0, g = 0, b = 0, count = 0;
			for (let y = row * PIXEL; y < Math.min(H, (row + 1) * PIXEL); y++) {
				for (let x = col * PIXEL; x < (col + 1) * PIXEL; x++) {
					const i = (y * W + x) * 4;
					r += pixels[i]; g += pixels[i + 1]; b += pixels[i + 2]; count++;
				}
			}
			line.push(to18Bit(`#${hex(Math.round(r / count))}${hex(Math.round(g / count))}${hex(Math.round(b / count))}`));
		}
		grid.push(line);
	}
	return grid;
}

// Writes cells as one path per color, joining neighbours in a row into one run.
function cellsToPaths(grid, keep = () => true) {
	const byColor = new Map();
	for (let row = 0; row < ROWS; row++) {
		for (let col = 0; col < COLS; ) {
			if (!keep(row, col)) { col++; continue; }
			const color = grid[row][col];
			let end = col + 1;
			while (end < COLS && keep(row, end) && grid[row][end] === color) end++;
			const runs = byColor.get(color) ?? [];
			runs.push(`M${col * PIXEL} ${row * PIXEL}h${(end - col) * PIXEL}v${PIXEL}h-${(end - col) * PIXEL}z`);
			byColor.set(color, runs);
			col = end;
		}
	}
	return [...byColor].map(([color, runs]) => `<path fill="${color}" d="${runs.join('')}"/>`).join('');
}

const darken = color => to18Bit('#' + [1, 3, 5].map(i => hex(Math.round(parseInt(color.slice(i, i + 2), 16) * 0.25))).join(''));

// Which cells an object covers: draw it alone on a clear background and keep cells at least half filled.
function coverage(svg) {
	const { pixels } = new Resvg(svg).render();
	return Array.from({ length: ROWS }, (_, row) => Array.from({ length: COLS }, (_, col) => {
		let alpha = 0, count = 0;
		for (let y = row * PIXEL; y < Math.min(H, (row + 1) * PIXEL); y++) {
			for (let x = col * PIXEL; x < (col + 1) * PIXEL; x++) { alpha += pixels[(y * W + x) * 4 + 3]; count++; }
		}
		return alpha / count >= 128;
	}));
}

const NEIGHBOURS = [[0, 1], [0, -1], [1, 0], [-1, 0]];

// A one-cell dark outline just outside every object, so small objects keep all their own colors.
// Cells that belong to another object stay as they are.
function outlines(date, base) {
	const masks = OBJECTS.map(name => coverage(vectorScene(date, 0, name)));
	const anyObject = (row, col) => masks.some(m => m[row][col]);
	const ring = (row, col) => !anyObject(row, col) && masks.some(m => NEIGHBOURS.some(([dr, dc]) => m[row + dr]?.[col + dc]));
	const dark = base.map(line => line.map(darken));
	return `<g class="outline">${cellsToPaths(dark, ring)}</g>`;
}

function fire(date, base) {
	const frames = [base, ...Array.from({ length: FRAMES - 1 }, (_, k) => pixelate(vectorScene(date, k + 1)))];
	const changes = (row, col) => frames.some(f => f[row][col] !== base[row][col]);
	const keyTimes = Array.from({ length: FRAMES }, (_, k) => (k / FRAMES).toFixed(3)).join(';');
	return frames.slice(1).map((grid, i) => {
		const values = Array.from({ length: FRAMES }, (_, k) => (k === i + 1 ? 1 : 0)).join(';');
		return `<g class="flame" opacity="0">${cellsToPaths(grid, changes)}<animate attributeName="opacity" values="${values}" keyTimes="${keyTimes}" calcMode="discrete" dur="${FIRE_SECONDS}s" repeatCount="indefinite"/></g>`;
	}).join('');
}

function twinkle(date) {
	const seen = new Set();
	return sceneLights(date).map(({ x, y, color, dur, begin }) => {
		const col = Math.floor(x / PIXEL), row = Math.floor(y / PIXEL);
		if (seen.has(`${row},${col}`)) return '';
		seen.add(`${row},${col}`);
		return `<rect class="light" x="${col * PIXEL}" y="${row * PIXEL}" width="${PIXEL}" height="${PIXEL}" fill="${color}"><animate attributeName="opacity" values="1;0" calcMode="discrete" dur="${dur.toFixed(2)}s" begin="${begin.toFixed(2)}s" repeatCount="indefinite"/></rect>`;
	}).join('');
}

// The window's open sky: blue cells left of the tree.
function skyCells(grid) {
	const isSky = (row, col) => {
		const [r, , b] = [1, 3, 5].map(i => parseInt(grid[row][col].slice(i, i + 2), 16));
		return col * PIXEL < TREE_X - 80 && b > 60 && b > r + 30;
	};
	return isSky;
}

function windowLife(grid) {
	const isSky = skyCells(grid);
	const clip = `<clipPath id="sky">${cellsToPaths(grid, isSky).replace(/ fill="#[0-9A-F]{6}"/g, '')}</clipPath>`;
	const cols = [...new Set(Array.from({ length: ROWS * COLS }, (_, i) => i).filter(i => isSky(Math.floor(i / COLS), i % COLS)).map(i => i % COLS))];
	const top = Math.min(...Array.from({ length: ROWS }, (_, row) => row).filter(row => cols.some(col => isSky(row, col))));
	const bottom = Math.max(...Array.from({ length: ROWS }, (_, row) => row).filter(row => cols.some(col => isSky(row, col))));
	let seed = 7;
	const rand = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
	const steps = bottom - top + 2;
	const flakes = Array.from({ length: 12 }, () => {
		const col = cols[Math.floor(rand() * cols.length)];
		const dur = (steps * (0.35 + rand() * 0.3)).toFixed(1);
		const values = Array.from({ length: steps }, (_, k) => `${(k % 3 === 2 ? 1 : 0) * PIXEL * (rand() < 0.5 ? -1 : 1)} ${k * PIXEL}`).join(';');
		return `<rect class="snow" x="${col * PIXEL}" y="${(top - 1) * PIXEL}" width="${PIXEL}" height="${PIXEL}" fill="${C.snow}" opacity="${rand() < 0.4 ? 0.6 : 1}"><animateTransform attributeName="transform" type="translate" values="${values}" calcMode="discrete" dur="${dur}s" begin="-${(rand() * Number(dur)).toFixed(1)}s" repeatCount="indefinite"/></rect>`;
	});
	const sprite = ['x...x...rr.', 'xx..xx.xxxx'];
	const cells = sprite.flatMap((line, row) => [...line].map((c, col) => c === '.' ? '' : `<rect x="${col * PIXEL}" y="${row * PIXEL}" width="${PIXEL}" height="${PIXEL}" fill="${c === 'r' ? C.red : C.skyTop}"/>`)).join('');
	const left = Math.min(...cols) - sprite[0].length, right = Math.max(...cols) + 1;
	const crossing = right - left + 1;
	const path = Array.from({ length: crossing }, (_, k) => `${(left + k) * PIXEL} ${(top + 3 - Math.floor(k / 6)) * PIXEL}`);
	const crossSeconds = 6;
	const keyTimes = [...path.map((_, k) => ((k * crossSeconds) / crossing / 60).toFixed(4)), '1'];
	const sleigh = `<g class="sleigh">${cells}<animateTransform attributeName="transform" type="translate" values="${[...path, path.at(-1)].join(';')}" keyTimes="${keyTimes.join(';')}" calcMode="discrete" dur="60s" repeatCount="indefinite"/></g>`;
	return `<defs>${clip}</defs><g clip-path="url(#sky)">${sleigh}${flakes.join('')}</g>`;
}

function starPoints(cx, cy, outer, inner) {
	return Array.from({ length: 10 }, (_, k) => {
		const a = -Math.PI / 2 + (k * Math.PI) / 5;
		const r = k % 2 ? inner : outer;
		return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
	});
}

function inside([x, y], polygon) {
	let hit = false;
	for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
		const [xi, yi] = polygon[i], [xj, yj] = polygon[j];
		if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
	}
	return hit;
}

function star() {
	const cx = Math.round(TREE_X / PIXEL) * PIXEL, cy = 40;
	const outer = starPoints(cx, cy, 44, 18), core = starPoints(cx, cy, 24, 10);
	const inStar = (x, y) => inside([x + PIXEL / 2, y + PIXEL / 2], outer);
	const cells = [];
	for (let y = cy - 48; y < cy + 48; y += PIXEL) {
		for (let x = cx - 48; x < cx + 48; x += PIXEL) {
			if (!inStar(x, y)) continue;
			const rim = [[PIXEL, 0], [-PIXEL, 0], [0, PIXEL], [0, -PIXEL]].some(([dx, dy]) => !inStar(x + dx, y + dy));
			const fill = rim ? darken(C.gold) : inside([x + PIXEL / 2, y + PIXEL / 2], core) ? C.fireCore : C.gold;
			cells.push(`<rect x="${x}" y="${y}" width="${PIXEL}" height="${PIXEL}" fill="${fill}"/>`);
		}
	}
	return `<g class="star">${cells.join('')}<animate attributeName="opacity" values="1;0.8;1" calcMode="discrete" dur="2.4s" repeatCount="indefinite"/></g>`;
}

export function renderScene(date) {
	const base = pixelate(vectorScene(date, 0));
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" shape-rendering="crispEdges" role="img">
<title>A pixel-art Christmas room. ${ballCount(date.day)} ornaments on the tree today.</title>
<defs><clipPath id="frame"><rect width="${W}" height="${H}"/></clipPath></defs>
<g clip-path="url(#frame)">${cellsToPaths(base)}${fire(date, base)}${outlines(date, base)}${windowLife(base)}${twinkle(date)}${star()}</g>
</svg>
`;
}
