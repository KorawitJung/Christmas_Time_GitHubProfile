import { C } from './palette.mjs';

const W = 960;
const H = 540;
const VP = [470, 210];
const CORNER_X = 560;
const FLOOR_Y = 330;
const TREE_X = 300;
const TREE_TOP = 52;
const TREE_BOTTOM = 432;

export function ballCount(day) {
	return day;
}

export function hasPresents(month, day) {
	return month === 12 && day >= 24 && day <= 26;
}

function rng(seed) {
	let s = seed;
	return () => {
		s = (s * 1103515245 + 12345) % 2147483648;
		return s / 2147483648;
	};
}

const n = v => Math.round(v * 10) / 10;
const pts = list => list.map(([x, y]) => `${n(x)},${n(y)}`).join(' ');
const poly = (list, fill, extra = '') => `<polygon points="${pts(list)}" fill="${fill}"${extra}/>`;

// A point on the right wall. u runs from the back corner (0) to the front edge (1), v from ceiling (0) to floor (1).
function P(u, v) {
	const x = CORNER_X + 400 * u;
	const top = -120 * u;
	const bottom = FLOOR_Y + 210 * u;
	return [x, top + (bottom - top) * v];
}
const depth = u => 1 + u * 1.0;
const outward = ([x, y], u, d) => [x - d * 34 * depth(u), y + d * 10 * depth(u)];

function treeHalfWidth(y) {
	const t = (y - TREE_TOP) / (TREE_BOTTOM - TREE_TOP);
	const tier = Math.min(4, Math.floor(t * 5));
	const inTier = t * 5 - tier;
	return 10 + tier * 22 + inTier * 40;
}

export function ballSlots() {
	const slots = [];
	for (let y = TREE_TOP + 30; y <= TREE_BOTTOM - 18; y += 22) {
		const half = treeHalfWidth(y) - 16;
		for (let x = TREE_X - half; x <= TREE_X + half; x += 26) {
			slots.push([x + ((y / 22) % 2) * 13, y]);
		}
	}
	const rand = rng(2512);
	for (let i = slots.length - 1; i > 0; i--) {
		const j = Math.floor(rand() * (i + 1));
		[slots[i], slots[j]] = [slots[j], slots[i]];
	}
	return slots;
}

function blink(rand) {
	return `<animate attributeName="opacity" values="1;0.25;1" dur="${(1 + rand() * 1.6).toFixed(2)}s" begin="${(-rand() * 2).toFixed(2)}s" repeatCount="indefinite"/>`;
}

function fairyLight(x, y, color, rand, size = 1) {
	return `<g>${`<circle cx="${n(x)}" cy="${n(y)}" r="${n(7 * size)}" fill="${color}" opacity="0.35" filter="url(#soft)"/>`}<circle class="light" cx="${n(x)}" cy="${n(y)}" r="${n(2.2 * size)}" fill="${C.fireCore}"/>${blink(rand)}</g>`;
}

function defs() {
	const radial = (id, stops, extra = '') => `<radialGradient id="${id}"${extra}>${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`;
	const linear = (id, stops, extra = '') => `<linearGradient id="${id}"${extra}>${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
	const [fx, fy] = P(0.55, 0.85);
	return `<defs>
	<filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>
	<filter id="blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8"/></filter>
	<filter id="haze" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.2"/></filter>
	${linear('backWall', [[0, C.wallDark], [0.6, C.wall], [1, C.wallLight]], ' x1="0" y1="0" x2="1" y2="0.3"')}
	${linear('floorGrad', [[0, C.floorDark], [1, C.floor]], ' x1="0" y1="0" x2="0" y2="1"')}
	${linear('skyGrad', [[0, C.skyTop], [0.7, C.sky], [1, C.skyLow]], ' x1="0" y1="0" x2="0" y2="1"')}
	${linear('woodGrad', [[0, C.woodLight], [1, C.woodDark]], ' x1="0" y1="0" x2="1" y2="1"')}
	${linear('mantelGrad', [[0, C.stoneLight], [1, C.stoneMid]], ' x1="0" y1="0" x2="0" y2="1"')}
	${linear('needles', [[0, C.pineLight], [0.55, C.pine], [1, C.pineDark]], ' x1="0.2" y1="0" x2="0.6" y2="1"')}
	${radial('firebox', [[0, C.fireDeep], [0.5, C.woodDark], [1, C.night]])}
	${radial('fireGlow', [[0, C.glow, 0.55], [0.4, C.glow, 0.18], [1, C.glow, 0]], ` gradientUnits="userSpaceOnUse" cx="${n(fx)}" cy="${n(fy)}" r="520"`)}
	${radial('treeGlow', [[0, C.lightWarm, 0.35], [1, C.lightWarm, 0]], ` gradientUnits="userSpaceOnUse" cx="${TREE_X}" cy="260" r="260"`)}
	${radial('vignette', [[0.55, C.night, 0], [1, C.night, 0.75]], ' cx="0.5" cy="0.5" r="0.75"')}
	${radial('ballRed', [[0, C.redLight], [0.3, C.redLight], [1, C.redDark]], ' cx="0.35" cy="0.35"')}
	${radial('ballGold', [[0, C.fireCore], [0.35, C.gold], [1, C.goldDeep]], ' cx="0.35" cy="0.35"')}
	${radial('ballSilver', [[0, C.snow], [0.4, C.silver], [1, C.stone]], ' cx="0.35" cy="0.35"')}
	${radial('moon', [[0, C.snow], [0.3, C.snow, 0.6], [1, C.snow, 0]])}
	<clipPath id="frame"><rect width="${W}" height="${H}"/></clipPath>
	<clipPath id="win"><path d="M30 300 V110 Q100 20 170 110 V300 Z"/></clipPath>
	<clipPath id="floorClip"><polygon points="0,${FLOOR_Y} ${CORNER_X},${FLOOR_Y} ${W},${H} 0,${H}"/></clipPath>
	</defs>`;
}

function room() {
	const out = [`<rect width="${W}" height="${H}" fill="url(#backWall)"/>`];
	for (let x = 0; x < CORNER_X; x += 46) out.push(`<rect x="${x}" y="0" width="3" height="${FLOOR_Y}" fill="${C.wallDark}" opacity="0.35"/>`);
	out.push(poly([[0, FLOOR_Y - 46], [CORNER_X, FLOOR_Y - 46], [CORNER_X, FLOOR_Y], [0, FLOOR_Y]], C.woodDark, ' opacity="0.7"'));
	out.push(`<rect x="0" y="${FLOOR_Y - 48}" width="${CORNER_X}" height="4" fill="${C.woodLight}" opacity="0.6"/>`);
	out.push(poly([[0, FLOOR_Y], [CORNER_X, FLOOR_Y], [W, H], [0, H]], 'url(#floorGrad)'));
	const planks = [];
	for (let x = -900; x < 1500; x += 70) planks.push(`<line x1="${x}" y1="${H}" x2="${VP[0]}" y2="${VP[1]}" stroke="${C.floorDark}" stroke-width="2" opacity="0.6"/>`);
	for (let i = 1; i < 8; i++) {
		const y = FLOOR_Y + (H - FLOOR_Y) * (i / 8) ** 1.4;
		planks.push(`<line x1="0" y1="${n(y)}" x2="${W}" y2="${n(y)}" stroke="${C.floorLight}" stroke-width="1" opacity="0.25"/>`);
	}
	out.push(`<g clip-path="url(#floorClip)">${planks.join('')}</g>`);
	out.push(`<ellipse cx="300" cy="470" rx="250" ry="52" fill="${C.redDark}" opacity="0.85"/><ellipse cx="300" cy="470" rx="226" ry="42" fill="none" stroke="${C.goldDeep}" stroke-width="3" opacity="0.6"/>`);
	return out.join('');
}

function windowView() {
	const rand = rng(7);
	const flakes = [];
	for (let i = 0; i < 40; i++) {
		const fx = 32 + rand() * 136;
		const dur = (7 + rand() * 7).toFixed(1);
		const r = (1 + rand() * 1.8).toFixed(1);
		flakes.push(`<circle class="snow" cx="${n(fx)}" cy="20" r="${r}" fill="${C.snow}" opacity="${(0.6 + rand() * 0.4).toFixed(2)}"><animateTransform attributeName="transform" type="translate" values="0 0;6 140;-4 300" dur="${dur}s" begin="${(-rand() * 14).toFixed(1)}s" repeatCount="indefinite"/></circle>`);
	}
	const sleigh = `<g class="sleigh" fill="${C.skyTop}">
		<path d="M0 10 l4 -6 l2 4 l6 -1 l3 -5 l2 5 v4 h-17 z"/><path d="M20 10 l4 -6 l2 4 l6 -1 l3 -5 l2 5 v4 h-17 z"/>
		<path d="M42 4 h18 l4 -6 v12 h-22 z"/><path d="M40 12 h28" stroke="${C.skyTop}" stroke-width="1.5"/><circle cx="54" cy="0" r="3"/>
		<animateTransform attributeName="transform" type="translate" values="-80 110;-80 110;190 70;190 70" keyTimes="0;0.0001;0.11;1" dur="60s" repeatCount="indefinite"/>
	</g>`;
	const hills = `<path d="M30 270 Q70 248 110 262 T170 255 V300 H30 Z" fill="${C.snow}"/><path d="M30 285 Q90 268 170 280 V300 H30 Z" fill="${C.silver}"/>`;
	const pines = [48, 70, 140, 158].map((x, i) => `<path d="M${x} ${262 - i % 2 * 6} l-8 18 h16 z" fill="${C.skyTop}" opacity="0.8"/>`).join('');
	return `<g transform="translate(-10 -60) scale(1.25)"><path d="M22 308 V108 Q100 6 178 108 V308 Z" fill="url(#woodGrad)"/>
	<g clip-path="url(#win)">
		<rect x="20" y="10" width="160" height="300" fill="url(#skyGrad)"/>
		<circle cx="140" cy="80" r="28" fill="url(#moon)"/><circle cx="140" cy="80" r="9" fill="${C.snow}"/>
		${sleigh}${pines}${hills}${flakes.join('')}
	</g>
	<path d="M100 46 V300 M30 160 H170 M30 230 H170" stroke="${C.woodDark}" stroke-width="6"/>
	<path d="M30 300 V110 Q100 20 170 110 V300" fill="none" stroke="${C.woodLight}" stroke-width="2" opacity="0.6"/>
	<rect x="12" y="304" width="176" height="12" rx="3" fill="${C.woodLight}"/></g>`;
}

function stoneWall() {
	const out = [poly([P(0, 0), P(1, 0), P(1, 1), P(0, 1)], C.stoneDark)];
	const rand = rng(13);
	const shades = [C.stone, C.stoneMid, C.stoneLight, C.stone];
	for (let row = 0, v = 0; v < 1; row++, v += 0.055) {
		const off = row % 2 ? 0.035 : 0;
		for (let u = -off; u < 1; u += 0.07) {
			const u0 = Math.max(0, u + 0.004), u1 = Math.min(1, u + 0.066), v1 = Math.min(1, v + 0.05);
			if (u1 <= u0) continue;
			out.push(poly([P(u0, v + 0.004), P(u1, v + 0.004), P(u1, v1), P(u0, v1)], shades[Math.floor(rand() * shades.length)], ` opacity="${(0.75 + rand() * 0.25).toFixed(2)}"`));
		}
	}
	return out.join('');
}

// One tongue of fire. Every frame has the same path commands, so SMIL can morph between them.
function tongue(w, h, rand) {
	const tx = (rand() - 0.5) * w * 1.2;
	const th = h * (0.8 + rand() * 0.35);
	const ml = [-w * (0.45 + rand() * 0.35), -th * (0.35 + rand() * 0.2)];
	const mr = [w * (0.4 + rand() * 0.35), -th * (0.4 + rand() * 0.2)];
	return `M${n(-w)} 0 C${n(-w)} ${n(-th * 0.22)} ${n(ml[0])} ${n(ml[1] + th * 0.12)} ${n(ml[0])} ${n(ml[1])} C${n(ml[0])} ${n(ml[1] - th * 0.2)} ${n(tx - w * 0.15)} ${n(-th * 0.82)} ${n(tx)} ${n(-th)} C${n(tx + w * 0.08)} ${n(-th * 0.78)} ${n(mr[0])} ${n(mr[1] - th * 0.16)} ${n(mr[0])} ${n(mr[1])} C${n(mr[0])} ${n(mr[1] + th * 0.14)} ${n(w)} ${n(-th * 0.22)} ${n(w)} 0 Z`;
}

function flame(x, y, w, h, fill, dur, begin, rand, filter = 'haze') {
	const frames = [0, 1, 2, 3].map(() => tongue(w, h, rand));
	return `<path class="flame" transform="translate(${n(x)} ${n(y)})" d="${frames[0]}" fill="${fill}" filter="url(#${filter})"><animate attributeName="d" values="${[...frames, frames[0]].join(';')}" dur="${dur}s" begin="${begin}s" repeatCount="indefinite" calcMode="spline" keySplines="0.4 0 0.6 1;0.4 0 0.6 1;0.4 0 0.6 1;0.4 0 0.6 1"/></path>`;
}

function fireDefs() {
	const stops = list => list.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('');
	return `<defs>
	<linearGradient id="flameOuter" x1="0" y1="1" x2="0" y2="0">${stops([[0, C.fireMid, 1], [0.35, C.fireOut, 0.95], [0.75, C.fireDeep, 0.6], [1, C.fireDeep, 0]])}</linearGradient>
	<linearGradient id="flameMid" x1="0" y1="1" x2="0" y2="0">${stops([[0, C.ember, 1], [0.45, C.fireMid, 0.95], [0.85, C.fireOut, 0.5], [1, C.fireOut, 0]])}</linearGradient>
	<linearGradient id="flameCore" x1="0" y1="1" x2="0" y2="0">${stops([[0, C.fireCore, 1], [0.5, C.fireCore, 0.9], [0.85, C.ember, 0.5], [1, C.ember, 0]])}</linearGradient>
	<linearGradient id="logBark" x1="0" y1="0" x2="0" y2="1">${stops([[0, C.wood, 1], [0.4, C.woodDark, 1], [1, C.night, 1]])}</linearGradient>
	<radialGradient id="logEnd">${stops([[0, C.ember, 1], [0.35, C.fireOut, 1], [0.75, C.fireDeep, 1], [1, C.woodDark, 1]])}</radialGradient>
	<radialGradient id="emberBed">${stops([[0, C.fireCore, 0.95], [0.3, C.fireMid, 0.9], [0.7, C.fireDeep, 0.7], [1, C.fireDeep, 0]])}</radialGradient>
	<filter id="flameBlur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.4"/></filter>
	</defs>`;
}

function log(x1, y1, x2, y2, r) {
	const a = Math.atan2(y2 - y1, x2 - x1);
	const nx = -Math.sin(a) * r, ny = Math.cos(a) * r;
	const grain = [0.3, 0.55, 0.8].map(t => `<path d="M${n(x1 + nx * (t * 2 - 1) + 8)} ${n(y1 + ny * (t * 2 - 1))} L${n(x2 + nx * (t * 2 - 1) - 8)} ${n(y2 + ny * (t * 2 - 1))}" stroke="${C.night}" stroke-width="1" opacity="0.45"/>`).join('');
	return `<polygon points="${pts([[x1 + nx, y1 + ny], [x2 + nx, y2 + ny], [x2 - nx, y2 - ny], [x1 - nx, y1 - ny]])}" fill="url(#logBark)"/>${grain}
	<ellipse cx="${n(x1)}" cy="${n(y1)}" rx="${n(r * 0.55)}" ry="${n(r)}" transform="rotate(${n(a * 180 / Math.PI)} ${n(x1)} ${n(y1)})" fill="url(#logEnd)"/>`;
}

function fire(bx, by, s) {
	const rand = rng(77);
	const out = [fireDefs()];
	out.push(`<ellipse cx="${n(bx)}" cy="${n(by - 30 * s)}" rx="${n(80 * s)}" ry="${n(60 * s)}" fill="${C.glow}" opacity="0.35" filter="url(#blur)"><animate attributeName="opacity" values="0.35;0.2;0.42;0.28;0.35" dur="1.3s" repeatCount="indefinite"/></ellipse>`);
	out.push(log(bx - 56 * s, by - 2, bx + 40 * s, by - 18 * s, 9 * s), log(bx + 58 * s, by - 2, bx - 30 * s, by - 16 * s, 8 * s));
	const layer = (count, spread, w, h, fill, filter, durBase) => {
		for (let i = 0; i < count; i++) {
			const fx = bx + (i / (count - 1) - 0.5) * spread * s + (rand() - 0.5) * 6 * s;
			const centre = 1 - Math.abs(i / (count - 1) - 0.5) * 1.2;
			out.push(flame(fx, by - 12 * s, w * s, h * s * centre, fill, (durBase + rand() * 0.5).toFixed(2), (-rand() * 2).toFixed(2), rand, filter));
		}
	};
	layer(6, 100, 20, 108, 'url(#flameOuter)', 'flameBlur', 0.9);
	layer(5, 76, 15, 86, 'url(#flameMid)', 'haze', 0.7);
	layer(4, 46, 10, 54, 'url(#flameCore)', 'haze', 0.55);
	out.push(log(bx - 48 * s, by + 4, bx + 50 * s, by - 4 * s, 10 * s));
	out.push(`<ellipse cx="${n(bx)}" cy="${n(by + 4)}" rx="${n(62 * s)}" ry="${n(9 * s)}" fill="url(#emberBed)"><animate attributeName="opacity" values="1;0.75;1;0.85;1" dur="0.9s" repeatCount="indefinite"/></ellipse>`);
	for (let i = 0; i < 14; i++) {
		const ex = bx + (rand() - 0.5) * 110 * s;
		out.push(`<circle cx="${n(ex)}" cy="${n(by + 2 + (rand() - 0.5) * 8 * s)}" r="${n(1 + rand() * 1.5)}" fill="${C.ember}">${blink(rand)}</circle>`);
	}
	for (let i = 0; i < 4; i++) {
		const wx = bx + (rand() - 0.5) * 40 * s;
		const dur = (1.1 + rand() * 0.6).toFixed(2), begin = (-rand() * 2).toFixed(2);
		out.push(`<ellipse cx="${n(wx)}" cy="${n(by - 80 * s)}" rx="${n(3 * s)}" ry="${n(7 * s)}" fill="${C.fireMid}" filter="url(#haze)"><animateTransform attributeName="transform" type="translate" values="0 0;${n((rand() - 0.5) * 10)} -${n(40 * s)}" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.9;0" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/></ellipse>`);
	}
	return out.join('');
}

function fireplace() {
	const out = [stoneWall()];
	const rand = rng(41);
	const surround = [P(0.33, 0.52), P(0.78, 0.52), P(0.78, 1), P(0.33, 1)];
	out.push(poly(surround, C.stoneDark), poly([P(0.37, 0.57), P(0.74, 0.57), P(0.74, 0.99), P(0.37, 0.99)], C.mortar));
	const box = [P(0.39, 0.6), P(0.72, 0.6), P(0.72, 0.99), P(0.39, 0.99)];
	out.push(poly(box, 'url(#firebox)'));
	for (let i = 1; i < 5; i++) out.push(`<line x1="${n(P(0.39 + i * 0.066, 0.62)[0])}" y1="${n(P(0.39 + i * 0.066, 0.62)[1])}" x2="${n(P(0.39 + i * 0.066, 0.97)[0])}" y2="${n(P(0.39 + i * 0.066, 0.97)[1])}" stroke="${C.fireDeep}" stroke-width="2" opacity="0.35"/>`);
	const [bx, by] = P(0.555, 0.96);
	const s = depth(0.555);
	out.push(fire(bx, by, s));
	for (let i = 0; i < 9; i++) {
		const ex = bx + (rand() - 0.5) * 70 * s;
		out.push(`<circle class="ember" cx="${n(ex)}" cy="${n(by - 30 * s)}" r="1.6" fill="${C.ember}"><animateTransform attributeName="transform" type="translate" values="0 0;${n((rand() - 0.5) * 16)} -${n(70 * s)}" dur="${(1.6 + rand() * 1.4).toFixed(2)}s" begin="${(-rand() * 2).toFixed(2)}s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0" dur="${(1.6 + rand() * 1.4).toFixed(2)}s" begin="${(-rand() * 2).toFixed(2)}s" repeatCount="indefinite"/></circle>`);
	}
	const a0 = 0.08, a1 = 0.95, top = 0.36, bot = 0.43;
	const face = [outward(P(a0, top), a0, 1), outward(P(a1, top), a1, 1), outward(P(a1, bot), a1, 1), outward(P(a0, bot), a0, 1)];
	out.push(poly([P(a0, bot), P(a1, bot), face[2], face[3]], C.mortar));
	out.push(poly([P(a0, top), outward(P(a0, top), a0, 1), outward(P(a0, bot), a0, 1), P(a0, bot)], C.stoneMid));
	out.push(poly(face, 'url(#mantelGrad)'));
	out.push(`<polyline points="${pts([face[0], face[1]])}" stroke="${C.cream}" stroke-width="2" opacity="0.5" fill="none"/>`);
	const greens = [C.pineDark, C.pine, C.pineLight];
	for (let u = a0; u <= a1; u += 0.012) {
		const [x, y] = outward(P(u, top), u, 1);
		out.push(`<circle cx="${n(x)}" cy="${n(y - 2 + Math.sin(u * 60) * 3)}" r="${n(8 * depth(u))}" fill="${greens[Math.floor(rand() * 3)]}"/>`);
	}
	for (let u = a0; u <= a1; u += 0.03) {
		const [x, y] = outward(P(u, top), u, 1);
		out.push(fairyLight(x + (rand() - 0.5) * 8, y - 2 + (rand() - 0.5) * 10, [C.lightWarm, C.glow, C.redLight][Math.floor(rand() * 3)], rand, depth(u) * 0.9));
	}
	for (let v = top; v < 0.7; v += 0.03) {
		const [x, y] = outward(P(a0, v), a0, 1);
		out.push(`<circle cx="${n(x + Math.sin(v * 30) * 5)}" cy="${n(y)}" r="9" fill="${greens[Math.floor(rand() * 3)]}"/>`);
		if (rand() < 0.5) out.push(fairyLight(x, y, C.lightWarm, rand));
	}
	const hearth = [P(0.14, 1), P(0.98, 1), outward(P(0.98, 1), 0.98, 2.2), outward(P(0.14, 1), 0.14, 2.2)];
	out.push(poly(hearth, C.stoneMid), poly([hearth[3], hearth[2], [hearth[2][0], hearth[2][1] + 22], [hearth[3][0], hearth[3][1] + 16]], C.stoneDark));
	out.push(`<polyline points="${pts([hearth[3], hearth[2]])}" stroke="${C.stoneLight}" stroke-width="2" fill="none"/>`);
	out.push(poinsettia(...outward(P(0.8, 1), 0.8, 0.9), 1.5), poinsettia(...outward(P(0.9, 0.97), 0.9, 0.7), 1.6));
	return out.join('');
}

function poinsettia(x, y, s) {
	const leaf = (a, fill) => `<path d="M0 0 Q${n(6 * s)} ${n(-4 * s)} ${n(16 * s)} 0 Q${n(6 * s)} ${n(4 * s)} 0 0 Z" fill="${fill}" transform="rotate(${a})"/>`;
	const head = (dx, dy) => `<g transform="translate(${n(x + dx * s)} ${n(y - 26 * s + dy * s)})">${[0, 72, 144, 216, 288].map((a, i) => leaf(a, i % 2 ? C.red : C.redLight)).join('')}<circle r="${n(2.4 * s)}" fill="${C.gold}"/></g>`;
	return `<g><path d="M${n(x - 9 * s)} ${n(y - 14 * s)} h${n(18 * s)} l-${n(3 * s)} ${n(14 * s)} h-${n(12 * s)} z" fill="${C.cream}"/>
	<ellipse cx="${n(x)}" cy="${n(y - 18 * s)}" rx="${n(16 * s)}" ry="${n(7 * s)}" fill="${C.pine}"/>${head(-6, 0)}${head(7, -4)}${head(0, -10)}</g>`;
}

function stockings() {
	return [0.22, 0.38, 0.54, 0.7].map((u, i) => {
		const [x, y] = outward(P(u, 0.43), u, 0.8);
		const s = depth(u) * 0.7;
		const body = i % 2 ? C.redLight : C.red;
		return `<g class="stocking" transform="translate(${n(x)} ${n(y)}) scale(${n(s)})"><g>
			<path d="M0 0 v6" stroke="${C.cream}" stroke-width="1.5"/>
			<path d="M-9 14 h20 v34 q0 6 6 8 l12 4 q8 4 4 12 q-4 6 -14 4 l-20 -6 q-10 -4 -8 -14 z" fill="${body}"/>
			<path d="M-9 14 h20 v-8 h-20 z" fill="${C.cream}"/><path d="M19 64 q8 4 4 12 q-4 6 -12 4 z" fill="${C.cream}"/>
			<path d="M-6 22 v30" stroke="${C.redDark}" stroke-width="2" opacity="0.4"/>
		</g></g>`;
	}).join('');
}

function tree(balls) {
	const out = [`<rect x="40" y="0" width="520" height="${H}" fill="url(#treeGlow)"/>`];
	out.push(`<rect x="${TREE_X - 14}" y="${TREE_BOTTOM - 6}" width="28" height="22" fill="${C.woodDark}"/>`);
	out.push(`<path d="M${TREE_X - 52} ${TREE_BOTTOM + 14} h104 l-12 30 h-80 z" fill="${C.goldDeep}"/>`);
	const rand = rng(5);
	for (let tier = 0; tier < 5; tier++) {
		const y0 = TREE_TOP + tier * (TREE_BOTTOM - TREE_TOP) / 5 - (tier ? 22 : 0);
		const y1 = TREE_TOP + (tier + 1) * (TREE_BOTTOM - TREE_TOP) / 5 + 6;
		const half = treeHalfWidth(y1 - 7) + 8;
		const tips = 6 + tier * 2;
		const edge = [];
		for (let i = 0; i <= tips; i++) {
			const x = TREE_X - half + (2 * half * i) / tips;
			edge.push([x, y1 + (i % 2 ? -10 : 4) + rand() * 4]);
		}
		out.push(poly([[TREE_X, y0], ...edge.reverse()], C.needleDeep));
	}
	// Needles: thousands of short strokes, shaded by how far out on the branch they sit and lit warmer on the fire side.
	const shades = [C.needleDeep, C.pineDark, C.pine, C.pineLight, C.needleLit];
	const buckets = shades.map(() => []);
	for (let i = 0; i < 2600; i++) {
		const y = TREE_TOP + 6 + rand() ** 0.8 * (TREE_BOTTOM - TREE_TOP);
		const tier = Math.min(4, Math.floor(((y - TREE_TOP) / (TREE_BOTTOM - TREE_TOP)) * 5));
		const tierTop = TREE_TOP + (tier * (TREE_BOTTOM - TREE_TOP)) / 5;
		const droop = (y - tierTop) / ((TREE_BOTTOM - TREE_TOP) / 5);
		const hw = treeHalfWidth(y) * (0.55 + 0.45 * droop);
		const off = (rand() * 2 - 1) * hw;
		const edge = Math.abs(off) / Math.max(hw, 1);
		const side = Math.sign(off) || 1;
		const x = TREE_X + off;
		const len = 4 + rand() * 6;
		const dx = side * len * (0.4 + edge * 0.6) + (rand() - 0.5) * 3;
		const dy = len * (0.5 + droop * 0.6);
		const light = edge * 0.55 + droop * 0.25 + (side > 0 ? 0.15 : -0.05) + (rand() - 0.5) * 0.5;
		const k = Math.max(0, Math.min(4, Math.floor(light * 4 + 0.6)));
		buckets[k].push(`M${n(x)} ${n(y)}l${n(dx)} ${n(dy)}`);
	}
	buckets.forEach((segs, k) => out.push(`<path d="${segs.join('')}" stroke="${shades[k]}" stroke-width="${k > 2 ? 1.4 : 1.8}" stroke-linecap="round" fill="none"/>`));
	for (let i = 0; i < 4; i++) {
		const y = TREE_TOP + 90 + i * 80;
		const hw = treeHalfWidth(y + 20);
		const d = `M${n(TREE_X - hw + 6)} ${y} Q${TREE_X} ${y + 48} ${n(TREE_X + hw - 6)} ${y - 10}`;
		out.push(`<path d="${d}" stroke="${C.goldDeep}" stroke-width="3.2" stroke-dasharray="0.1 5" stroke-linecap="round" fill="none"/><path d="${d}" stroke="${C.gold}" stroke-width="2" stroke-dasharray="0.1 5" stroke-linecap="round" fill="none" transform="translate(-0.6 -0.6)"/>`);
	}
	const lightRand = rng(99);
	for (let i = 0; i < 70; i++) {
		const y = TREE_TOP + 18 + lightRand() * (TREE_BOTTOM - TREE_TOP - 26);
		const hw = treeHalfWidth(y) - 6;
		out.push(fairyLight(TREE_X - hw + lightRand() * hw * 2, y, [C.lightWarm, C.ember, C.glow][i % 3], lightRand, 0.9));
	}
	const fills = ['url(#ballRed)', 'url(#ballGold)', 'url(#ballSilver)'];
	ballSlots().slice(0, balls).forEach(([bx, by], i) => {
		out.push(`<g class="ball"><circle cx="${n(bx + 1.5)}" cy="${n(by + 2)}" r="7" fill="${C.night}" opacity="0.35"/><path d="M${n(bx)} ${n(by - 12)} v4" stroke="${C.goldDeep}" stroke-width="1"/><rect x="${n(bx - 2)}" y="${n(by - 9)}" width="4" height="3" fill="${C.goldDeep}"/><circle cx="${n(bx)}" cy="${n(by)}" r="7" fill="${fills[i % 3]}"/><circle cx="${n(bx - 2.4)}" cy="${n(by - 2.4)}" r="1.6" fill="${C.snow}" opacity="0.85"/></g>`);
	});
	const star = (r1, r2) => Array.from({ length: 10 }, (_, k) => {
		const a = -Math.PI / 2 + (k * Math.PI) / 5;
		const r = k % 2 ? r2 : r1;
		return [TREE_X + Math.cos(a) * r, TREE_TOP - 4 + Math.sin(a) * r];
	});
	out.push(`<circle cx="${TREE_X}" cy="${TREE_TOP - 4}" r="34" fill="${C.lightWarm}" opacity="0.4" filter="url(#blur)"><animate attributeName="opacity" values="0.45;0.15;0.45" dur="2.4s" repeatCount="indefinite"/></circle>`);
	return out.join('');
}

function box(x, y, w, h, d, body, ribbon) {
	const dx = d * 0.55, dy = d * 0.4;
	const shade = `<polygon points="${pts([[x + w, y], [x + w + dx, y - dy], [x + w + dx, y + h - dy], [x + w, y + h]])}" fill="${C.night}" opacity="0.35"/>`;
	return `<g class="present">
		<rect x="${n(x)}" y="${n(y)}" width="${w}" height="${h}" fill="${body}"/>
		<polygon points="${pts([[x + w, y], [x + w + dx, y - dy], [x + w + dx, y + h - dy], [x + w, y + h]])}" fill="${body}"/>${shade}
		<polygon points="${pts([[x, y], [x + w, y], [x + w + dx, y - dy], [x + dx, y - dy]])}" fill="${body}"/>
		<polygon points="${pts([[x, y], [x + w, y], [x + w + dx, y - dy], [x + dx, y - dy]])}" fill="${C.cream}" opacity="0.18"/>
		<rect x="${n(x + w / 2 - 3)}" y="${n(y)}" width="6" height="${h}" fill="${ribbon}"/>
		<polygon points="${pts([[x + w / 2 - 3, y], [x + w / 2 + 3, y], [x + w / 2 + 3 + dx, y - dy], [x + w / 2 - 3 + dx, y - dy]])}" fill="${ribbon}"/>
		<path d="M${n(x + w / 2 + dx / 2)} ${n(y - dy / 2)} q-12 -14 -14 -2 q2 6 14 2 q12 -14 14 -2 q-2 6 -14 2" fill="${ribbon}"/>
	</g>`;
}

function presents() {
	const list = [
		[196, 420, 42, 34, 20, C.red, C.gold], [240, 432, 36, 26, 18, C.pine, C.redLight], [278, 410, 54, 44, 24, C.cream, C.red],
		[336, 426, 40, 30, 20, C.redLight, C.cream], [376, 438, 34, 24, 16, C.gold, C.red], [214, 456, 50, 30, 22, C.goldDeep, C.cream],
		[268, 466, 44, 28, 20, C.red, C.gold], [318, 462, 40, 30, 18, C.silver, C.redLight],
	];
	const [hx, hy] = outward(P(0.2, 1), 0.2, 1.2);
	list.push([hx - 20, hy - 46, 40, 40, 18, C.red, C.cream], [hx + 26, hy - 34, 34, 30, 16, C.cream, C.red]);
	return list.map(b => box(...b)).join('');
}

function lighting() {
	return `<rect class="glow" width="${W}" height="${H}" fill="url(#fireGlow)"><animate attributeName="opacity" values="1;0.7;1.1;0.8;1" dur="1.4s" repeatCount="indefinite"/></rect>
	<rect width="${W}" height="${H}" fill="url(#vignette)"/>`;
}

export function renderScene({ month, day }) {
	const balls = ballCount(day);
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" overflow="hidden" style="overflow:hidden" role="img">
<title>A cozy Christmas room. ${balls} ornaments on the tree today.</title>
${defs()}${pixelFilter()}<defs><g id="scene">${room()}${windowView()}${fireplace()}${stockings()}${tree(balls)}${hasPresents(month, day) ? presents() : ''}${lighting()}</g></defs>
<g clip-path="url(#frame)"><use href="#scene"/><use href="#scene" filter="url(#pixel)"/>${pixelStar()}</g>
</svg>
`;
}

export const PIXEL = 8;

// Samples one pixel per PIXEL×PIXEL block, grows it to fill the block, then snaps each channel to 64 levels.
function pixelFilter() {
	const half = PIXEL / 2;
	const levels = Array.from({ length: 64 }, (_, i) => (i / 63).toFixed(4)).join(' ');
	return `<defs><filter id="pixel" x="0" y="0" width="${W}" height="${H}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
	<feFlood x="${half}" y="${half}" width="1" height="1" flood-color="black"/>
	<feComposite width="${PIXEL}" height="${PIXEL}"/>
	<feTile result="grid"/>
	<feComposite in="SourceGraphic" in2="grid" operator="in"/>
	<feMorphology operator="dilate" radius="${half}"/>
	<feComponentTransfer><feFuncR type="discrete" tableValues="${levels}"/><feFuncG type="discrete" tableValues="${levels}"/><feFuncB type="discrete" tableValues="${levels}"/></feComponentTransfer>
	</filter></defs>`;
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

// The tree-top star, drawn straight onto the pixel grid so its five points stay sharp.
function pixelStar() {
	const cx = Math.round(TREE_X / PIXEL) * PIXEL, cy = 40;
	const outer = starPoints(cx, cy, 44, 18), core = starPoints(cx, cy, 24, 10);
	const cells = [];
	for (let y = cy - 48; y < cy + 48; y += PIXEL) {
		for (let x = cx - 48; x < cx + 48; x += PIXEL) {
			const centre = [x + PIXEL / 2, y + PIXEL / 2];
			if (inside(centre, core)) cells.push(`<rect x="${x}" y="${y}" width="${PIXEL}" height="${PIXEL}" fill="${C.fireCore}"/>`);
			else if (inside(centre, outer)) cells.push(`<rect x="${x}" y="${y}" width="${PIXEL}" height="${PIXEL}" fill="${C.gold}"/>`);
		}
	}
	return `<g class="star">${cells.join('')}<animate attributeName="opacity" values="1;0.8;1" dur="2.4s" repeatCount="indefinite"/></g>`;
}
