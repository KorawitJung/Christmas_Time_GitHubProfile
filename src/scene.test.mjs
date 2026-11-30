import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderScene, ballSlots } from './scene.mjs';
import { localDate } from './render.mjs';
import { PALETTE, to18Bit } from './palette.mjs';

const count = (svg, cls) => (svg.match(new RegExp(`class="${cls}"`, 'g')) || []).length;

for (const [month, day, balls, presents] of [[12, 1, 1, false], [12, 15, 15, false], [12, 24, 24, true], [12, 26, 26, true], [12, 27, 27, false], [1, 31, 31, false], [12, 31, 31, false]]) {
	test(`${month}/${day} has ${balls} balls and ${presents ? 'presents' : 'no presents'}`, () => {
		const svg = renderScene({ month, day });
		assert.equal(count(svg, 'ball'), balls);
		assert.equal(count(svg, 'present') > 0, presents);
	});
}

test('the tree has room for 31 balls', () => {
	assert.ok(ballSlots().length >= 31);
});

test('every color is in the palette', () => {
	const svg = renderScene({ month: 12, day: 25 });
	const colors = new Set(svg.match(/#[0-9A-Fa-f]{6}/g));
	for (const c of colors) assert.ok(PALETTE.has(c.toUpperCase()), `${c} is not in the palette`);
});

test('no script in the image', () => {
	assert.ok(!/<script/i.test(renderScene({ month: 12, day: 1 })));
});

test('the sleigh crosses once every 60 seconds', () => {
	assert.match(renderScene({ month: 12, day: 1 }), /class="sleigh"[\s\S]*?dur="60s"/);
});

test('the date uses Bangkok time', () => {
	assert.deepEqual(localDate(new Date('2026-12-23T18:00:00Z'), 'Asia/Bangkok'), { year: 2026, month: 12, day: 24 });
});

test('every palette color is 18-bit', () => {
	for (const c of PALETTE) assert.equal(c, to18Bit(c));
	assert.equal(to18Bit('#FFFFFF'), '#FFFFFF');
	assert.equal(to18Bit('#030303'), '#040404');
});

test('the pixel layer covers a smooth copy of the scene', () => {
	assert.ok(renderScene({ month: 12, day: 1 }).includes('<use href="#scene"/><use href="#scene" filter="url(#pixel)"/>'));
});

test('no rocking chair, still stockings, a star on top', () => {
	const svg = renderScene({ month: 12, day: 1 });
	assert.ok(!svg.includes('class="chair"'));
	assert.ok(!/class="stocking"[^]*?type="rotate"/.test(svg));
	assert.equal(count(svg, 'star'), 1);
});

test('the image has an intrinsic size, so the pixel filter runs at full resolution', () => {
	assert.match(renderScene({ month: 12, day: 1 }), /<svg [^>]*width="960" height="540"/);
});
