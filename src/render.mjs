import { writeFileSync, mkdirSync } from 'node:fs';
import { renderScene } from './scene.mjs';

export function localDate(now, timeZone) {
	const [year, month, day] = new Intl.DateTimeFormat('en-CA', { timeZone }).format(now).split('-').map(Number);
	return { year, month, day };
}

const isMain = process.argv[1] && import.meta.url.endsWith(process.argv[1].replaceAll('\\', '/').split('/').pop());
if (isMain) {
	const timeZone = process.env.XMAS_TIMEZONE || 'Asia/Bangkok';
	const override = process.env.XMAS_DATE;
	const date = override ? { month: Number(override.split('-')[1]), day: Number(override.split('-')[2]) } : localDate(new Date(), timeZone);
	mkdirSync('dist', { recursive: true });
	writeFileSync('dist/christmas.svg', renderScene(date));
	console.log(`Drew dist/christmas.svg for month ${date.month}, day ${date.day}.`);
}
