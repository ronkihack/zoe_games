// Paints every picture of the games into art/ (WebP, transparent) and the app icons.
//   node tools/paint.js [name-prefix]     needs Playwright with Chromium
// The look: flat gouache shapes, soft light from the top left, paper grain and slightly wobbly edges.
// Eyes and mouths are not painted here: they move, so js/art.js draws them on top.
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), only = process.argv[2] || '';

const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => '#' + rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
let n = 0; const id = () => 'k' + ++n, f1 = v => +v.toFixed(1);
// A rounded blob; a higher k is squarer.
const bl = (x, y, a, b, k = .6) => `M${f1(x - a)} ${f1(y)}C${f1(x - a)} ${f1(y - b * k)} ${f1(x - a * k)} ${f1(y - b)} ${f1(x)} ${f1(y - b)}S${f1(x + a)} ${f1(y - b * k)} ${f1(x + a)} ${f1(y)}S${f1(x + a * k)} ${f1(y + b)} ${f1(x)} ${f1(y + b)}S${f1(x - a)} ${f1(y + b * k)} ${f1(x - a)} ${f1(y)}Z`;
// The same with m soft bumps around it.
const ruf = (x, y, a, b, m, o) => { const at = (t, q) => `${f1(x + Math.cos(t) * (a + q))} ${f1(y + Math.sin(t) * (b + q))}`; let d = 'M' + at(0, 0); for (let i = 0; i < m; i++) d += `Q${at((i + .5) / m * 6.2832, o * 2.1)} ${at((i + 1) / m * 6.2832, 0)}`; return d + 'Z'; };
const line = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const dot = (x, y, a, b, c, more = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}" ${more}/>`;
const G = (t, s) => `<g transform="${t}">${s}</g>`;
const PAINT = (name, wobble, pad) => `<filter id="${name}" x="-${pad}%" y="-${pad}%" width="${100 + 2 * pad}%" height="${100 + 2 * pad}%"><feTurbulence type="fractalNoise" baseFrequency=".018" numOctaves="2" seed="4" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale="${wobble}" result="g"/><feTurbulence type="fractalNoise" baseFrequency=".55 .4" numOctaves="3" seed="9"/><feColorMatrix values="0 0 0 0 .36  0 0 0 0 .22  0 0 0 0 .16  0 0 0 1.2 -.56"/><feComposite in2="g" operator="in" result="n"/><feBlend in="n" in2="g" mode="multiply"/></filter>`;
const DEFS = '<defs>' + PAINT('paint', 7, 5) + PAINT('thin', 4, 25) + [['soft', 16], ['soft2', 5], ['soft3', 2]].map(([k, d]) => `<filter id="${k}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${d}"/></filter>`).join('') + '</defs>';
const wrap = (s, f = 'paint') => `<g filter="url(#${f})">${s}</g>`;
// One painted shape: outline, colour, and its box (centre and half sizes) for light and shade.
const s = (d, c, [x, y, a, b]) => { const k = id(), r = Math.max(a, b), f = r > 45 && b > 25 ? 'soft' : b > 12 ? 'soft2' : 'soft3';
  return `<clipPath id="${k}"><path d="${d}"/></clipPath><path d="${d}" fill="${c}"/><g clip-path="url(#${k})">${dot(f1(x + a * .55), f1(y + b * .8), f1(a * .85), f1(b * .5), mix(c, '#7a3d2e', .38), `opacity=".5" filter="url(#${f})"`)}${dot(f1(x - a * .4), f1(y - b * .55), f1(a * .55), f1(b * .32), mix(c, '#fff6df', .6), `opacity=".55" filter="url(#${f})"`)}</g>`; };
const B = (x, y, a, b, c, k) => s(bl(x, y, a, b, k), c, [x, y, a, b]);

const P = { bear: '#b98a63', belly: '#ead2ad', bunny: '#f3e8dc', pink: '#e9b3a4', monkey: '#97705c', face: '#edcfae', lion: '#e6b56c', mane: '#c07a4c', cheek: '#e2907a', nose: '#5b4038',
  red: '#cf5a4a', yellow: '#efc25a', orange: '#e58f4c', leaf: '#87a066', cream: '#f3dcae', crust: '#c08a55', white: '#fdf6e9', meat: '#8a5c46' };
// The six colours of the colour game: calm, but never mistakable for one another.
const COLOR = { red: '#cd4b41', yellow: '#f0c548', green: '#7fa653', blue: '#5b90c4', orange: '#ea8c3c', purple: '#9871b3' };

/* ---------- animals: y from -100 (long ears) to 470 ---------- */
function animal(k) {
  const main = P[k], hy = 196, ha = 152, hb = 120, w = 148; let o = '';
  o += s(`M${44} 490C${38} 336 ${92} 276 200 276S${362} 336 ${356} 490Z`, main, [200, 383, w, 107]) + B(200, 430, 77, 86, k === 'bunny' ? P.white : k === 'monkey' ? P.face : P.belly);
  const ears = (dx, dy, r) => [-1, 1].map(q => B(200 + q * dx, hy - dy, r, r, main) + B(200 + q * dx, hy - dy + 3, r * .52, r * .52, P.pink)).join('');
  if (k === 'lion') o += s(ruf(200, hy, ha * 1.08, hb * 1.16, 13, 14), P.mane, [200, hy, ha * 1.2, hb * 1.25]) + ears(ha * .72, hb * .86, ha * .2);
  if (k === 'bear') o += ears(ha * .7, hb * .78, ha * .28);
  if (k === 'monkey') o += ears(ha, -4, ha * .27);
  if (k === 'bunny') o += [[-1, -10], [1, 30]].map(([q, t]) => { const x = 200 + q * ha * .42; return G(`rotate(${t} ${x} 100)`, B(x, 22, 35, 104, main) + B(x, 30, 17, 76, P.pink)); }).join('');
  o += B(200, hy + (k === 'lion' ? 4 : 0), ha * (k === 'lion' ? .86 : 1), hb * (k === 'lion' ? .86 : 1), main, .68);
  if (k === 'monkey') o += s(`M200 146C170 93 78 112 91 196C56 268 124 304 200 304S344 268 309 196C322 112 230 93 200 146Z`, P.face, [200, 206, 114, 90]) + line('M196 80Q186 52 208 56M204 79Q212 64 224 68', mix(main, '#3a1a14', .25), 9);
  else if (k !== 'bunny') o += B(200, 232, 52, 38, P.belly);
  const cx = k === 'lion' ? 82 : 96;
  o += [-1, 1].map(q => dot(200 + q * cx, 232, 30, 20, P.cheek, 'opacity=".5"')).join('');
  o += k === 'monkey' ? dot(192, 217, 4, 4, P.nose) + dot(208, 217, 4, 4, P.nose) : `<path d="${k === 'bunny' ? bl(200, 213, 12, 9, .62) : bl(200, 213, 17, 11, .62)}" fill="${k === 'bunny' ? '#d98f83' : P.nose}"/>`;
  if (k === 'bunny') o += line('M106 217l-46 -7M109 233l-46 5M294 217l46 -7M291 233l46 5', '#b3a197', 3.5);
  const paw = mix(main, '#fff0d8', .14);
  return wrap(o + B(79, 440, 38, 33, paw) + B(321, 440, 38, 33, paw));
}

/* ---------- burger layers from the side, 240 wide ---------- */
const bar = (x, w, h, c) => s(bl(x + w / 2, h / 2, w / 2, h / 2 - 2, .82), c, [x + w / 2, h / 2, w / 2, h / 2 - 2]);
const SEEDS = [[70, 36], [104, 22], [142, 24], [176, 40], [122, 46], [88, 56], [156, 58], [48, 58], [196, 62]].map(([x, y], i) => dot(x, y, 6.5, 4, P.cream, `transform="rotate(${i * 37 % 50 - 25} ${x} ${y})"`)).join('');
const LAYER = {
  bottom: [42, () => s('M14 4H226C232 26 216 38 192 38H48C24 38 8 26 14 4Z', P.crust, [120, 21, 108, 17])],
  patty: [38, () => s('M28 3H212C236 3 236 35 212 35H28C4 35 4 3 28 3Z', P.meat, [120, 19, 110, 16]) + [[50, 14], [92, 22], [134, 12], [176, 21], [204, 13]].map(p => dot(...p, 5, 2.6, '#a87a5f')).join('')],
  lettuce: [32, () => s('M6 10C40 2 200 2 234 10C238 22 222 30 210 20C200 32 184 32 174 20C164 32 148 32 138 20C128 32 112 32 102 20C92 32 76 32 66 20C56 32 40 32 30 20C18 30 2 22 6 10Z', '#a3bd74', [120, 16, 114, 14])],
  tomato: [24, () => bar(12, 106, 24, P.red) + bar(122, 106, 24, P.red)],
  cheese: [34, () => s('M10 3H230C234 9 228 14 220 14H196L172 31L146 14H84L66 25L46 14H20C12 14 6 9 10 3Z', P.yellow, [120, 12, 112, 12])],
  cucumber: [20, () => [10, 84, 158].map(x => bar(x, 72, 20, '#7d9c5c') + line(`M${x + 14} 8.5H${x + 56}`, '#dbe3b4', 4.5)).join('')],
  onion: [20, () => [10, 84, 158].map(x => bar(x, 72, 20, '#b58ab4') + line(`M${x + 11} 10H${x + 61}`, '#f7ebea', 7)).join('')],
  egg: [36, () => s('M8 26C10 14 46 18 74 15C166 15 196 13 214 17C236 18 236 31 216 33C190 31 170 34 140 33C104 31 70 34 38 33C18 34 6 33 8 26Z', '#fdf4e2', [120, 24, 112, 10]) + s('M78 18C82 -2 158 -2 162 18C150 24 90 24 78 18Z', '#eeb14c', [120, 12, 42, 10])],
  top: [86, () => s('M12 72C4 28 60 4 120 4C180 4 236 28 228 72C226 81 218 83 208 83H32C22 83 14 81 12 72Z', P.crust, [120, 44, 110, 40]) + SEEDS],
};

/* ---------- food, 100 x 100 ---------- */
const leaf = (x, y, a, b, t) => G(`rotate(${t} ${x} ${y})`, s(bl(x, y, a, b, .5), P.leaf, [x, y, a, b])), STEM = '#80583c';
const slice = (a, x, y) => G(`rotate(${a} ${x} ${y})`, s(bl(x, y, 32, 31, .9), P.yellow, [x, y, 32, 31]) + dot(x - 13, y - 11, 6.5, 6.5, '#d9a23e') + dot(x + 13, y - 3, 4.5, 4.5, '#d9a23e') + dot(x - 5, y + 14, 5.5, 5.5, '#d9a23e'));
const FOOD = {
  apple: () => s('M50 34C38 22 12 26 12 54C12 78 32 93 43 90Q50 88 57 90C68 93 88 78 88 54C88 26 62 22 50 34Z', P.red, [50, 60, 38, 32]) + line('M50 36Q49 22 55 12', STEM, 5) + leaf(68, 20, 14, 7, -20),
  banana: () => s('M20 18C14 52 38 88 78 86C90 84 90 72 80 70C60 66 46 46 40 18C36 9 23 9 20 18Z', P.yellow, [48, 54, 34, 38]) + line('M29 17L28 8', STEM, 8) + line('M30 30C33 50 46 67 66 74', '#d6a03f', 2.4),
  carrot: () => leaf(38, 20, 17, 6, 55) + leaf(50, 16, 16, 6, 90) + leaf(62, 20, 17, 6, 125) + s('M30 40C36 28 64 28 70 40C74 58 58 90 50 96C42 90 26 58 30 40Z', P.orange, [50, 62, 21, 33]) + line('M36 52H47M54 64H63M42 75H50', '#b9672f', 3),
  strawberry: () => s('M50 30C66 20 88 30 84 52C80 72 62 92 50 94C38 92 20 72 16 52C12 30 34 20 50 30Z', P.red, [50, 58, 34, 34]) + [[34, 50], [50, 48], [66, 50], [41, 65], [59, 65], [50, 80]].map(q => dot(...q, 2.2, 3.4, P.cream)).join('') + leaf(34, 28, 15, 7, 20) + leaf(66, 28, 15, 7, -20) + leaf(50, 25, 7, 12, 0),
  bread: () => s('M18 46C6 28 26 13 50 13S94 28 82 46Q80 50 81 58V80Q81 90 72 90H28Q19 90 19 80V58Q20 50 18 46Z', P.crust, [50, 52, 34, 38]) + `<path d="M28 44C18 31 34 22 50 22S82 31 72 44Q70 50 71 58V75Q71 81 65 81H35Q29 81 29 75V58Q30 50 28 44Z" fill="${P.cream}"/>` + [[42, 38], [58, 50], [41, 63], [60, 70]].map(q => dot(...q, 2.6, 1.8, '#dcbc84')).join(''),
  cheese: () => `<path d="M9 50L56 21C78 23 91 36 91 50Z" fill="#f8dc93"/>` + s('M9 49H91V77Q91 84 84 84H16Q9 84 9 77Z', P.yellow, [50, 66, 41, 17]) + dot(30, 67, 8.5, 8.5, '#d9a23e') + dot(57, 60, 5.5, 5.5, '#d9a23e') + dot(73, 73, 6.5, 6, '#d9a23e') + dot(62, 37, 8, 3.6, '#e6bf68'),
  cheeseSlices: () => slice(-9, 40, 43) + slice(7, 57, 58),
  fish: () => s('M64 50C76 32 88 27 95 28C90 42 90 60 95 74C88 74 76 68 64 50Z', '#e39a5d', [80, 50, 16, 23]) + '<path d="M32 31C42 14 56 15 62 32Z" fill="#d68950"/>' + s('M5 51C16 19 58 19 76 51C58 83 16 83 5 51Z', '#7fa9b8', [40, 51, 36, 25]) + line('M46 41C52 47 52 56 46 61M58 44C62 49 62 54 58 58', '#cfe0df', 3.2) + dot(25, 46, 3.6, 4.2, P.nose) + line('M12 58Q17 63 23 59', P.nose, 2.6),
  watermelon: () => s('M5 36H95C95 66 76 87 50 87S5 66 5 36Z', '#7a9a5c', [50, 60, 45, 26]) + '<path d="M13 36H87C86 61 71 78 50 78S14 61 13 36Z" fill="#eef0cf"/>' + s('M19 36H81C80 57 68 72 50 72S20 57 19 36Z', '#da6a5c', [50, 53, 31, 18]) + [[34, 46], [50, 45], [66, 46], [42, 58], [58, 58]].map(q => dot(...q, 2.5, 3.8, P.nose)).join(''),
  egg: () => s('M50 8C70 8 84 38 84 58C84 78 69 92 50 92S16 78 16 58C16 38 30 8 50 8Z', '#faeacb', [50, 52, 34, 42]) + line('M50 8C70 8 84 38 84 58C84 78 69 92 50 92S16 78 16 58C16 38 30 8 50 8Z', '#d3b184', 2.6) + B(50, 60, 20, 20, '#eeb14c'),
  cake: () => s('M12 46H88V80Q88 88 80 88H20Q12 88 12 80Z', '#d9ab72', [50, 68, 38, 20]) + '<path d="M12 63H88V70H12Z" fill="#fdf0e0"/>' + s('M10 46C10 30 28 27 50 27S90 30 90 46C90 56 80 57 78 49C76 60 64 60 62 49C60 57 48 57 46 49C44 62 32 62 30 49C28 57 10 56 10 46Z', '#e8a49a', [50, 42, 40, 15]) + B(52, 19, 10, 10, P.red) + line('M53 11Q56 5 63 3', '#6f8552', 3),
  cookie: () => B(50, 51, 40, 39, '#cf9c62') + [[34, 38], [56, 32], [70, 50], [46, 56], [29, 62], [62, 70], [45, 76]].map(q => dot(...q, 5.4, 4.8, '#74503d')).join(''),
  lettuce: () => s(ruf(50, 52, 35, 35, 9, 7), '#a3bd74', [50, 52, 40, 40]) + line('M50 86C48 66 50 44 52 26M49 70L33 57M50 70L67 57M50 50L39 39M51 50L63 39', '#dfe6b8', 3.6),
  tomato: () => B(50, 51, 41, 40, P.red) + `<path d="${bl(49, 50, 32, 31)}" fill="#e58a74"/>` + [0, 72, 144, 216, 288].map(a => G(`rotate(${a} 49 50)`, `<path d="M49 42C38 36 40 23 49 22C58 23 60 36 49 42Z" fill="#c9503f"/>${dot(46, 31, 1.8, 2.8, P.cream)}${dot(52, 31, 1.8, 2.8, P.cream)}`)).join(''),
  cucumber: () => [[36, 38], [62, 62]].map(([x, y]) => B(x, y, 29, 28, '#6f9153') + `<path d="${bl(x, y, 23, 22)}" fill="#e3e8bd"/>` + [0, 60, 120, 180, 240, 300].map(a => dot(x, y - 11, 2, 4, '#b4c386', `transform="rotate(${a} ${x} ${y})"`)).join('')).join(''),
  onion: () => B(50, 51, 41, 39, '#a878a8') + [[34, 32, '#f7ebea'], [26, 24, '#c7a0c4'], [21, 19, '#f7ebea'], [13, 12, '#c7a0c4'], [8, 7, '#f7ebea']].map(([a, b, c]) => `<path d="${bl(49, 50, a, b)}" fill="${c}"/>`).join(''),
  bun: () => G('translate(2 32) scale(.4)', LAYER.top[1]()),
  burger: () => { let y = 88; return ['bottom', 'patty', 'cheese', 'tomato', 'lettuce', 'top'].map(k => { const h = LAYER[k][0] * .4; y -= h - 1.5; return G(`translate(2 ${f1(y)}) scale(.4)`, LAYER[k][1]()); }).join(''); },
  popsicle: c => line('M50 76V93', P.crust, 11) + s('M24 36C24 14 36 5 50 5S76 14 76 36V70Q76 79 67 79H33Q24 79 24 70Z', c, [50, 42, 26, 37]) + line('M41 28V62M59 28V62', mix(c, '#5a2a20', .2), 4.5),
  juice: c => line('M58 40L66 7L80 4', '#e39a8e', 6) + s('M20 22H80L73 88Q72 95 65 95H35Q28 95 27 88Z', '#f3efe2', [50, 58, 30, 37]) + s('M25 37H75L69.5 84Q69 90 63 90H37Q31 90 30.5 84Z', c, [50, 63, 25, 27]),
  cupcake: c => s('M20 56H80L72 89Q71 95 65 95H35Q29 95 28 89Z', '#e4bd88', [50, 75, 30, 20]) + line('M36 62L39 89M50 62V89M64 62L61 89', '#c39256', 3) + s('M22 62C8 60 10 44 22 43C20 30 34 26 38 28C40 14 60 10 64 25C76 24 82 34 78 43C92 45 90 61 78 62Z', c, [50, 40, 38, 23]) + dot(51, 13, 6.5, 6.5, P.white),
  pepper: c => s('M50 28C40 18 14 20 14 46C14 72 26 92 38 89C44 87 46 91 50 91S56 87 62 89C74 92 86 72 86 46C86 20 60 18 50 28Z', c, [50, 57, 36, 33]) + line('M40 34C34 50 36 68 42 78M60 34C66 50 64 68 58 78', mix(c, '#5a2a20', .22), 3) + s('M34 28C40 22 60 22 66 28C60 35 56 31 50 36C44 31 40 35 34 28Z', P.leaf, [50, 29, 16, 6]) + line('M50 26Q49 14 58 9', '#6f8552', 7),
};

/* ---------- places, 1200 x 800 ---------- */
const PLACE = { meadow: ['#d5cf9f', '#b9bd8b', '#a9b083'], blossom: ['#d9d3a6', '#bcc292', '#b4b98f'], jungle: ['#dcd09a', '#a9b983', '#8fa97c'], savanna: ['#e8cb8d', '#c5bf84', '#a3ad78'] };
// The sky itself is a gradient in js/art.js and the sun a picture of its own, so that it can set behind the hills.
const scene = ([h1, h2, green]) => {
  const tree = (x, y, z) => G(`translate(${x} ${y}) scale(${z})`, '<path d="M-8 0Q-3 -50 -6 -100H8Q5 -50 12 0Z" fill="#9b7459"/>' + s(bl(0, -140, 66, 76, .62), green, [0, -140, 66, 76]));
  return wrap(`<g fill="#fdf3e3" opacity=".8"><path d="${bl(1010, 300, 110, 18, .7)}"/><path d="${bl(1035, 282, 60, 24, .6)}"/><path d="${bl(420, 96, 96, 15, .7)}"/><path d="${bl(440, 82, 50, 20, .6)}"/></g>`
    + s('M-20 470C160 380 380 400 560 460C760 380 980 360 1220 450V840H-20Z', h1, [500, 640, 900, 210]) + tree(850, 462, .6) + tree(355, 452, .5)
    + s('M-20 560C240 490 480 550 700 540C900 520 1060 510 1220 550V840H-20Z', h2, [300, 620, 1000, 130]) + tree(95, 600, 1.35) + tree(1105, 600, 1.5)
    + [[60, 690], [190, 740], [330, 670], [520, 730], [700, 680], [880, 740], [1010, 690], [1150, 745]].map(([x, y], i) => [0, 72, 144, 216, 288].map(a => G(`translate(${x} ${y}) rotate(${a})`, dot(0, -8, 5.5, 8, ['#fdf3e3', '#e9a694', '#f3d089'][i % 3]))).join('') + dot(x, y, 4.5, 4.5, '#d99a55')).join('')); };
const cloth = () => '<rect width="1200" height="700" fill="#f7e6cd"/>' + wrap('<rect x="-40" y="-40" width="1280" height="780" fill="#f7e6cd"/>' + Array.from({ length: 13 }, (_, i) => `<rect x="${i * 100 - 25}" y="-40" width="50" height="780" fill="#d98f78" opacity=".5"/>`).join('') + Array.from({ length: 8 }, (_, i) => `<rect x="-40" y="${i * 100 + 30}" width="1280" height="50" fill="#d98f78" opacity=".42"/>`).join(''));
const plate = (c, rim) => wrap(B(100, 100, 95, 95, c, .56) + `<path d="${bl(100, 100, 78, 78, .56)}" fill="none" stroke="${rim}" stroke-width="4"/>`);

/* ---------- everything: name -> [svg box, drawing, width in pixels] ---------- */
const OUT = {};
for (const k of ['bear', 'bunny', 'monkey', 'lion']) OUT[k] = [k === 'bunny' ? '-10 -100 420 570' : '-10 30 420 440', animal(k), 900];
for (const [k, f] of Object.entries(FOOD)) if (f.length) { for (const [c, h] of Object.entries(COLOR)) if (k !== 'pepper' || !/blue|purple/.test(c)) OUT[`${k}-${c}`] = ['-4 -4 108 108', wrap(f(h)), 340]; } else OUT[k] = ['-4 -4 108 108', wrap(f(), /^bu/.test(k) ? 'thin' : 'paint'), 340];
for (const [k, [h, f]] of Object.entries(LAYER)) OUT['layer-' + k] = [`0 0 240 ${h}`, wrap(f(), 'thin'), 720];
for (const [k, c] of Object.entries(PLACE)) OUT['hills-' + k] = ['0 0 1200 800', scene(c), 1800];
OUT.sun = ['0 0 200 200', wrap(dot(100, 100, 88, 88, '#fbdf9f') + dot(92, 90, 60, 58, '#fdebbd', 'filter="url(#soft)"')), 480];
OUT.moon = ['0 0 200 200', wrap('<path d="M128 22A82 82 0 1 0 178 130A66 66 0 0 1 128 22Z" fill="#fbeac0"/>'), 400];
OUT.stars = ['0 0 1200 800', Array.from({ length: 46 }, (_, i) => dot(f1(i * 377.3 % 1200), f1(20 + i * 151.7 % 400), 1.8 + i % 3, 1.8 + i % 3, '#fdf0cf', `opacity="${.45 + i % 4 * .15}"`)).join(''), 1800];
OUT.cloth = ['0 0 1200 700', cloth(), 1800];
OUT.plate = ['0 0 200 200', plate('#fdf6e9', '#e6d2b8'), 480]; OUT['plate-blue'] = ['0 0 200 200', plate('#b9cfd3', '#f4ecdc'), 480]; OUT['plate-gold'] = ['0 0 200 200', plate('#f6d583', '#fdf0cf'), 480];
OUT.grain = ['0 0 240 240', '<filter id="tile" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".55 .4" numOctaves="2" seed="9" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .36  0 0 0 0 .22  0 0 0 0 .16  0 0 0 .8 -.38"/></filter><rect width="240" height="240" filter="url(#tile)"/>', 480];

(async () => {
  const b = await chromium.launch(), p = await b.newPage(); fs.mkdirSync(path.join(ROOT, 'art'), { recursive: true });
  const draw = (box, body, w, type, q) => { const [, , bw, bh] = box.split(' ').map(Number), h = Math.round(w * bh / bw);
    return p.evaluate(async ([svg, w, h, type, q]) => { const i = new Image(); i.src = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })); await i.decode(); const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(i, 0, 0, w, h); return c.toDataURL(type, q).split(',')[1]; },
      [`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${box}">${DEFS}${body}</svg>`, w, h, type, q]); };
  let total = 0;
  for (const [k, [box, body, w]] of Object.entries(OUT)) if (k.startsWith(only)) { const d = Buffer.from(await draw(box, body, w, 'image/webp', /hills|cloth/.test(k) ? .72 : .84), 'base64'); total += d.length; fs.writeFileSync(path.join(ROOT, 'art', k + '.webp'), d); }
  if (!only || only === 'icon') for (const w of [180, 512]) { // the face is drawn by the same code the games use
    const { animalFace } = new Function(fs.readFileSync(path.join(ROOT, 'js/art.js'), 'utf8') + ';return { animalFace };')();
    fs.writeFileSync(path.join(ROOT, `icon-${w}.png`), Buffer.from(await draw('0 0 400 400', '<rect width="400" height="400" fill="#efc78c"/>' + G('translate(12 -2) scale(.94)', animal('bear') + animalFace('bear').replace(/<g class="open">[\s\S]*?<\/g>/, '').replace(/<path class="closed"[^>]*>/g, '')), w, 'image/png'), 'base64'));
  }
  console.log(Object.keys(OUT).length, 'pictures,', Math.round(total / 1024), 'KB'); await b.close();
})();
