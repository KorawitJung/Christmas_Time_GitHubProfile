import { test } from 'node:test';
import assert from 'node:assert/strict';
import { vectorScene, ballSlots, PIXEL } from './scene.mjs';
import { renderScene } from './pixel.mjs';
import { localDate } from './render.mjs';
import { C, PALETTE, to18Bit } from './palette.mjs';

const count = (svg, cls) => (svg.match(new RegExp(`class="${cls}"`, 'g')) || []).length;
const christmas = renderScene({ month: 12, day: 25 });

for (const [month, day, balls, presents] of [[12, 1, 1, false], [12, 15, 15, false], [12, 24, 24, true], [12, 26, 26, true], [12, 27, 27, false], [1, 31, 31, false], [12, 31, 31, false]]) {
	test(`${month}/${day} has ${balls} balls and ${presents ? 'presents' : 'no presents'}`, () => {
		const svg = vectorScene({ month, day });
		assert.equal(count(svg, 'ball'), balls);
		assert.equal(count(svg, 'present') > 0, presents);
	});
}

test('the tree has room for 31 balls', () => {
	assert.ok(ballSlots().length >= 31);
});

test('the title states the ornament count', () => {
	assert.match(christmas, /<title>[^<]*25 ornaments/);
});

test('every color in the image is 18-bit', () => {
	for (const c of new Set(christmas.match(/#[0-9A-F]{6}/g))) assert.equal(c, to18Bit(c));
	for (const c of PALETTE) assert.equal(c, to18Bit(c));
	assert.equal(to18Bit('#030303'), '#040404');
});

test('the image is pixels only, so it looks the same at every size', () => {
	assert.ok(!/<filter|Gradient|<use|<circle|<ellipse|<polygon|<script/.test(christmas));
	const body = christmas.replace(/<title>[^<]*<\/title>/, '');
	const coords = [
		...[...body.matchAll(/ d="([^"]*)"/g)].flatMap(m => m[1].match(/-?\d+(\.\d+)?/g)),
		...[...body.matchAll(/ (?:x|y|width|height)="([^"]*)"/g)].map(m => m[1]),
		...[...body.matchAll(/type="translate" values="([^"]*)"/g)].flatMap(m => m[1].match(/-?\d+(\.\d+)?/g)),
	].map(Number).filter(v => v !== 960 && v !== 540);
	assert.ok(coords.length > 1000);
	for (const v of coords) assert.equal(Math.abs(v) % PIXEL, 0, `${v} is off the ${PIXEL}px grid`);
});

test('the fire, lights, snow and star move', () => {
	assert.equal(count(christmas, 'flame'), 7);
	assert.ok(count(christmas, 'light') > 50);
	assert.ok(count(christmas, 'snow') > 5);
	assert.equal(count(christmas, 'star'), 1);
});

test('no sleigh in the window', () => {
	assert.ok(!christmas.includes('sleigh'));
});

test('no rocking chair and still stockings', () => {
	const svg = vectorScene({ month: 12, day: 1 });
	assert.ok(!svg.includes('class="chair"'));
	assert.ok(!/class="stocking"[^]*?type="rotate"/.test(svg));
});

test('the date uses Bangkok time', () => {
	assert.deepEqual(localDate(new Date('2026-12-23T18:00:00Z'), 'Asia/Bangkok'), { year: 2026, month: 12, day: 24 });
});

test('objects have outlines, snow does not', () => {
	assert.equal(count(christmas, 'outline'), 1);
	assert.ok(/class="outline"><path/.test(christmas));
	assert.ok(!/class="snow"[^>]*stroke/.test(christmas));
});

test('only the tree, star and presents are outlined, never in black', async () => {
	const { OUTLINE_COLORS } = await import('./pixel.mjs');
	const outline = christmas.match(/<g class="outline">([\s\S]*?)<\/g>/)[1];
	const used = new Set(outline.match(/#[0-9A-F]{6}/g));
	for (const c of used) assert.ok(OUTLINE_COLORS.includes(c), `${c} is not an outline color`);
	for (const c of OUTLINE_COLORS) {
		const [r, g, b] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
		assert.ok(0.2126 * r + 0.7152 * g + 0.0722 * b > 60, `${c} is black or near-black`);
	}
	const plain = renderScene({ month: 12, day: 1 }).match(/<g class="outline">([\s\S]*?)<\/g>/)[1];
	assert.deepEqual([...new Set(plain.match(/#[0-9A-F]{6}/g))].sort(), [C.pine, C.wood].sort());
});

test('the pot is dark yellow with a brown outline, and the balls are bigger', async () => {
	const { BALL_R } = await import('./scene.mjs');
	assert.ok(BALL_R >= 9);
	const svg = vectorScene({ month: 12, day: 1 }, 0, 'pot');
	assert.ok(svg.includes(`fill="${C.goldDeep}"`));
	const plain = renderScene({ month: 12, day: 1 }).match(/<g class="outline">([\s\S]*?)<\/g>/)[1];
	assert.ok(plain.includes(`fill="${C.wood}"`));
});
