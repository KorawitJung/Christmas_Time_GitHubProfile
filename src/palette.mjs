const RAW = {
	wallDark: '#24140C',
	wall: '#4A2C1C',
	wallLight: '#6E4429',
	stoneDark: '#4A3A30',
	stone: '#6A5040',
	stoneMid: '#7E604C',
	stoneLight: '#9C7A5E',
	mortar: '#33261E',
	woodDark: '#3B2214',
	wood: '#6B4022',
	woodLight: '#9C6A3E',
	floorDark: '#2E1A10',
	floor: '#5A3520',
	floorLight: '#80502E',
	fireCore: '#FFF3B0',
	fireMid: '#FFB547',
	fireOut: '#E8591A',
	fireDeep: '#A8300C',
	ember: '#FFD36B',
	glow: '#FF9A3C',
	lightWarm: '#FFD27A',
	pineDark: '#0F3A1E',
	pine: '#1D5A2C',
	pineLight: '#3C8A3F',
	needleDeep: '#0A2A14',
	needleLit: '#7BA35A',
	gold: '#E8C26A',
	goldDeep: '#B8862E',
	red: '#B81D24',
	redLight: '#E0393E',
	redDark: '#6E1014',
	cream: '#F3E6CF',
	silver: '#D8DCE3',
	skyTop: '#0B1440',
	sky: '#1C2A6B',
	skyLow: '#3A4A8A',
	snow: '#E8EEF7',
	night: '#0A0604',
};


// 18-bit color: 6 bits, 64 levels, per channel.
export const to18Bit = hex => '#' + [1, 3, 5].map(i => {
	const level = Math.round((parseInt(hex.slice(i, i + 2), 16) / 255) * 63);
	return Math.round((level * 255) / 63).toString(16).padStart(2, '0');
}).join('').toUpperCase();

export const C = Object.fromEntries(Object.entries(RAW).map(([k, v]) => [k, to18Bit(v)]));
export const PALETTE = new Set(Object.values(C));
