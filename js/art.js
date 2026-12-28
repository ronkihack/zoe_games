// Every picture is drawn here as SVG. Light comes from the top left.
let uid = 0;
// A form lit from the top left: the same outline, shifted, leaves a crescent of shade.
const form = (d, c, s, dx = -7, dy = -6) => { const k = 'c' + ++uid;
  return `<clipPath id="${k}"><path d="${d}"/></clipPath><path d="${d}" fill="${s}"/><g clip-path="url(#${k})"><path d="${d}" fill="${c}" transform="translate(${dx} ${dy})"/></g>`; };
const oval = (x, y, a, b) => `M${x - a} ${y}a${a} ${b} 0 1 0 ${a * 2} 0a${a} ${b} 0 1 0 ${-a * 2} 0Z`;
const el = (x, y, a, b, f, more = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${more}/>`;
const line = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const shine = (x, y, a = 9, b = 5) => el(x, y, a, b, '#fff', `opacity=".55" transform="rotate(-40 ${x} ${y})"`);
const LEAF = '#4fae3f', LEAF2 = '#347f33';

// A leaf-like outline: a circle with n soft bumps.
const ruffle = (x, y, r, n, b) => { const p = Array.from({ length: n }, (_, i) => i / n * 2 * Math.PI), at = (a, q) => `${(x + Math.cos(a) * q).toFixed(1)} ${(y + Math.sin(a) * q).toFixed(1)}`;
  return `M${at(0, r)}` + p.map(a => `Q${at(a + Math.PI / n, r + b * 2.2)} ${at(a + 2 * Math.PI / n, r)}`).join('') + 'Z'; };
// Burger layers seen from the side: [height, drawing], all 240 wide.
const LAYER = {
  bottom: [42, () => form('M14 4H226C232 26 216 40 192 40H48C24 40 8 26 14 4Z', '#efb060', '#c98236', -6, -7)],
  patty: [38, () => form('M28 2H212C236 2 236 36 212 36H28C4 36 4 2 28 2Z', '#8d4d2b', '#61301a', -5, -6) + [[50, 14], [92, 22], [134, 12], [176, 21], [204, 13]].map(p => el(...p, 6, 3, '#a9653d')).join('')],
  lettuce: [32, () => form('M6 10C40 0 200 0 234 10C238 22 222 32 210 20C200 34 184 34 174 20C164 34 148 34 138 20C128 34 112 34 102 20C92 34 76 34 66 20C56 34 40 34 30 20C18 32 2 22 6 10Z', '#8ed455', '#57a838', -3, -5)],
  tomato: [24, () => [16, 124].map(x => form(`M${x + 10} 2H${x + 90}C${x + 104} 2 ${x + 104} 22 ${x + 90} 22H${x + 10}C${x - 4} 22 ${x - 4} 2 ${x + 10} 2Z`, '#f4503f', '#c22a2f', -3, -5)).join('')],
  cheese: [34, () => form('M10 2H230C234 8 228 13 220 13H196L172 32L146 13H84L66 25L46 13H20C12 13 6 8 10 2Z', '#ffcf3a', '#eda90f', -2, -4)],
  cucumber: [20, () => [14, 88, 162].map(x => form(`M${x + 8} 2H${x + 56}C${x + 68} 2 ${x + 68} 18 ${x + 56} 18H${x + 8}C${x - 4} 18 ${x - 4} 2 ${x + 8} 2Z`, '#5bb24a', '#2f7a30', -2, -4) + line(`M${x + 10} 7H${x + 52}`, '#dcf2b4', 5)).join('')],
  onion: [20, () => [12, 86, 160].map(x => `<rect x="${x}" y="3" width="68" height="14" rx="7" fill="#f7e9fb" stroke="#a85cc7" stroke-width="5"/>`).join('')],
  egg: [36, () => form('M8 26C10 14 46 18 74 15C166 15 196 13 214 17C236 18 238 32 216 34C190 32 170 37 140 34C104 32 70 37 38 34C18 35 6 34 8 26Z', '#fffdf6', '#dccfb6', -3, -5) + form('M78 18C82 -3 158 -3 162 18C150 24 90 24 78 18Z', '#ffbe2e', '#f09a14', -4, -3)],
  top: [86, () => form('M12 72C4 28 60 4 120 4C180 4 236 28 228 72C226 82 218 84 208 84H32C22 84 14 82 12 72Z', '#efb060', '#c98236', -10, -8) + [[70, 36], [104, 22], [142, 24], [176, 40], [122, 46], [88, 56], [156, 58], [48, 58], [196, 62]].map(([x, y], i) => el(x, y, 7, 4.5, '#fff0cc', `transform="rotate(${i * 37 % 50 - 25} ${x} ${y})"`)).join('')],
};
const layer = id => `<svg viewBox="0 0 240 ${LAYER[id][0]}" aria-hidden="true">${LAYER[id][1]()}</svg>`;

const FOOD_ART = {
  apple: (c = '#f0433a', s = '#c22a2f') => form('M50 30C38 20 14 24 14 52C14 76 32 92 42 90C47 89 53 89 58 90C68 92 86 76 86 52C86 24 62 20 50 30Z', c, s)
    + line('M50 33C49 24 51 16 56 11', '#7a4a25', 5) + form('M55 21C60 7 74 6 83 11C78 24 66 28 55 21Z', LEAF, LEAF2, -3, -3) + shine(29, 42),
  banana: () => form('M22 16C14 50 34 88 78 86C88 85 92 78 86 72C60 68 44 48 38 16C36 10 24 10 22 16Z', '#ffd838', '#eba914', 4, -8)
    + '<path d="M22 17C21 9 24 5 28 5L35 5C38 8 39 12 38 17C32 20 27 20 22 17Z" fill="#7d5527"/><path d="M86 72C93 76 92 85 83 86C80 81 81 75 86 72Z" fill="#7d5527"/>' + line('M31 26C32 50 47 70 70 77', '#e0a014', 2.5),
  carrot: () => line('M50 32C44 20 38 14 32 11M50 32C50 18 50 12 50 5M50 32C56 20 62 14 69 11', LEAF, 8)
    + form('M31 37C38 25 62 25 69 37C73 54 58 88 50 96C42 88 27 54 31 37Z', '#ff8f2a', '#dd6a12') + line('M35 48H48M54 61H64M41 72H50', '#d9660f', 3),
  cheese: () => '<path d="M8 50L58 20C78 22 92 36 92 50Z" fill="#ffe58a"/>' + form('M8 50H92V78C92 82 90 84 86 84H14C10 84 8 82 8 78Z', '#ffc933', '#eda90f')
    + el(30, 67, 9, 9, '#dd9509') + el(58, 60, 6, 6, '#dd9509') + el(73, 74, 7, 6, '#dd9509') + el(62, 36, 9, 4, '#f3c750'),
  strawberry: () => form('M50 30C66 20 88 30 84 52C80 72 62 92 50 94C38 92 20 72 16 52C12 30 34 20 50 30Z', '#f23c4c', '#c4243a')
    + [[32, 48], [50, 46], [68, 48], [40, 62], [60, 62], [50, 77]].map(p => el(...p, 2.2, 3.4, '#ffe08a')).join('')
    + form('M50 24C40 14 28 16 22 24C30 26 32 32 34 40C40 38 46 34 50 40C54 34 60 38 66 40C68 32 70 26 78 24C72 16 60 14 50 24Z', LEAF, LEAF2, -3, -3) + line('M50 24V11', LEAF2, 5),
  fish: () => form('M66 50C76 34 88 28 96 28C91 42 91 60 96 74C88 74 76 66 66 50Z', '#ff9f38', '#dd6f1a', -4, -4) + '<path d="M32 28C42 12 56 12 62 30Z" fill="#f0852a"/>'
    + form('M4 51C16 18 58 18 76 51C58 84 16 84 4 51Z', '#3fb4d8', '#2583ab') + line('M45 40C52 46 52 56 45 62M58 43C62 48 62 54 58 59', '#a5e2f3', 3.5)
    + el(24, 44, 7, 7, '#fff') + el(23, 45, 3.6, 3.6, '#222') + line('M10 58C14 62 19 62 22 59', '#17607f', 3),
  bread: () => form('M18 44C6 26 26 12 50 12C74 12 94 26 82 44C80 48 81 52 81 58V82C81 88 78 90 74 90H26C22 90 19 88 19 82V58C19 52 20 48 18 44Z', '#c9823a', '#9f5d22')
    + '<path d="M27 42C18 28 34 20 50 20C66 20 82 28 73 42C71 47 72 52 72 58V78C72 81 70 82 68 82H32C30 82 28 81 28 78V58C28 52 29 47 27 42Z" fill="#fbe3b0"/>'
    + el(42, 38, 3, 2, '#e9c582') + el(58, 50, 3, 2, '#e9c582') + el(41, 62, 3, 2, '#e9c582') + el(60, 70, 2.5, 2, '#e9c582'),
  watermelon: () => form('M4 36H96C96 66 76 88 50 88C24 88 4 66 4 36Z', '#3f9e44', '#29733a') + '<path d="M12 36H88C87 62 71 79 50 79C29 79 13 62 12 36Z" fill="#e6f6cf"/>'
    + form('M18 36H82C81 58 68 73 50 73C32 73 19 58 18 36Z', '#f4485a', '#d42f49', -4, -4) + [[34, 46], [50, 45], [66, 46], [42, 58], [58, 58]].map(p => el(...p, 2.6, 4, '#31222a')).join(''),
  egg: () => form('M50 8C70 8 84 38 84 58C84 78 69 92 50 92C31 92 16 78 16 58C16 38 30 8 50 8Z', '#fffdf6', '#dccfb6', -6, -5) + form(oval(50, 60, 21, 21), '#ffbe2e', '#f09a14', -4, -4) + shine(42, 52, 6, 3.5),
  cake: () => form('M12 46H88V82C88 86 86 88 82 88H18C14 88 12 86 12 82Z', '#e9b26a', '#c98842') + '<path d="M12 62H88V70H12Z" fill="#fff4ee"/>'
    + '<path d="M10 46C10 30 28 27 50 27C72 27 90 30 90 46C90 56 80 57 78 49C76 60 64 60 62 49C60 57 48 57 46 49C44 62 32 62 30 49C28 57 10 56 10 46Z" fill="#ff8fb8"/>'
    + el(34, 37, 11, 3.5, '#ffc1d8') + form(oval(52, 20, 10, 10), '#e52f40', '#b51f33', -3, -3) + line('M53 11C55 6 60 3 64 3', LEAF2, 3),
  cookie: () => form(oval(50, 52, 40, 39), '#dfa255', '#b97a34') + [[34, 38], [56, 32], [70, 50], [46, 56], [29, 62], [62, 70], [45, 76]].map(p => el(...p, 5.5, 5, '#5b3420')).join(''),
  lettuce: () => form(ruffle(50, 52, 36, 9, 7), '#8ed455', '#57a838', -4, -4) + line('M50 88C48 66 50 44 52 24M49 70L32 56M50 70L68 56M50 50L38 38M51 50L64 38', '#d5f2a6', 4),
  tomato: () => form(oval(50, 51, 41, 40), '#ee4035', '#c22a2f', -4, -4) + el(49, 50, 32, 31, '#ff7a63') + [0, 72, 144, 216, 288].map(a => `<g transform="rotate(${a} 49 50)"><path d="M49 42C38 36 40 23 49 22C58 23 60 36 49 42Z" fill="#e2352f"/>${el(46, 31, 1.8, 2.8, '#ffe08a')}${el(52, 31, 1.8, 2.8, '#ffe08a')}</g>`).join(''),
  cucumber: () => [[36, 38], [62, 62]].map(([x, y]) => form(oval(x, y, 29, 28), '#4a9e3c', '#2f7a30', -3, -3) + el(x, y, 23, 22, '#dcf2b4') + [0, 60, 120, 180, 240, 300].map(a => el(x, y - 11, 2, 4, '#a9cf78', `transform="rotate(${a} ${x} ${y})"`)).join('')).join(''),
  onion: () => form(oval(50, 51, 41, 39), '#b066cf', '#8544a5', -4, -4) + el(49, 50, 34, 32, '#f7e9fb') + el(49, 50, 26, 24, '#c98adf') + el(49, 50, 21, 19, '#f7e9fb') + el(49, 50, 13, 12, '#c98adf') + el(49, 50, 8, 7, '#f7e9fb'),
  cheeseSlices: () => [[-9, 40, 43], [7, 57, 58]].map(([a, x, y]) => `<g transform="rotate(${a} ${x} ${y})">${form(`M${x - 28} ${y - 31}H${x + 28}Q${x + 32} ${y - 31} ${x + 32} ${y - 27}V${y + 27}Q${x + 32} ${y + 31} ${x + 28} ${y + 31}H${x - 28}Q${x - 32} ${y + 31} ${x - 32} ${y + 27}V${y - 27}Q${x - 32} ${y - 31} ${x - 28} ${y - 31}Z`, '#ffd23f', '#e9a312', -3, -3)}${el(x - 14, y - 12, 7, 7, '#f0b01f')}${el(x + 13, y - 3, 5, 5, '#f0b01f')}${el(x - 5, y + 15, 6, 6, '#f0b01f')}</g>`).join(''),
  bun: () => `<svg x="2" y="26" width="96" height="60" viewBox="0 0 240 86">${LAYER.top[1]()}</svg>`,
  burger: () => { let y = 88; return ['bottom', 'patty', 'cheese', 'tomato', 'lettuce', 'top'].map(k => { const h = LAYER[k][0] * .4; y -= h - 1.5; return `<svg x="2" y="${y}" width="96" height="${h}" viewBox="0 0 240 ${LAYER[k][0]}">${LAYER[k][1]()}</svg>`; }).join(''); },
  popsicle: (c, s) => '<rect x="44" y="70" width="12" height="27" rx="6" fill="#e2b878"/>' + form('M24 34C24 14 36 4 50 4C64 4 76 14 76 34V70C76 75 73 78 68 78H32C27 78 24 75 24 70Z', c, s)
    + line('M41 27V62M59 27V62', s, 5) + shine(33, 24, 8, 4),
  juice: (c, s) => line('M58 40L66 6L80 3', '#ff7fa8', 6) + form('M20 22H80L73 90Q72 95 67 95H33Q28 95 27 90Z', '#f4fbff', '#c9dfeb', -4, -2) + form('M25 36H75L69.5 86Q69 90 65 90H35Q31 90 30.5 86Z', c, s, -5, -2) + `<path d="M34 44L37 80" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".5"/>`,
  cupcake: (c, s) => form('M20 56H80L72 91Q71 95 67 95H33Q29 95 28 91Z', '#f3c98b', '#d39b55', -4, 0) + line('M36 62L39 90M50 62V90M64 62L61 90', '#d39b55', 3)
    + form('M22 62C8 60 10 44 22 43C20 30 34 26 38 28C40 14 60 10 64 25C76 24 82 34 78 43C92 45 90 61 78 62Z', c, s, -5, -5) + el(51, 13, 7, 7, '#fff') + shine(36, 38),
  pepper: (c, s) => form('M50 28C40 18 14 20 14 46C14 72 26 92 38 89C44 87 46 91 50 91C54 91 56 87 62 89C74 92 86 72 86 46C86 20 60 18 50 28Z', c, s)
    + line('M40 34C34 50 36 68 42 78M60 34C66 50 64 68 58 78', s, 3) + form('M34 28C40 22 60 22 66 28C60 35 56 31 50 36C44 31 40 35 34 28Z', LEAF, LEAF2, -3, -2) + line('M50 26C49 18 52 12 58 9', LEAF2, 7) + shine(26, 42),
};
const food = (id, color) => `<svg viewBox="0 0 100 100" aria-hidden="true">${FOOD_ART[id](...(color ? COLORS[color].hex : []))}</svg>`;

const eye = (x, y) => `<g class="blink" style="transform-origin:${x}px ${y}px">${el(x, y, 23, 27, '#fff')}<g class="pupil">${el(x, y + 2, 15, 18, '#2b1d1a')}${el(x - 5, y - 5, 5.5, 6, '#fff')}</g></g>`;
const mouth = y => `<g class="shut">${line(`M168 ${y}C174 ${y + 20} 196 ${y + 20} 200 ${y}C204 ${y + 20} 226 ${y + 20} 232 ${y}`, '#4a2a22', 6)}</g>
  <g class="open">${el(200, y + 14, 42, 36, '#6b1f2a')}<path d="M168 ${y + 34}C180 ${y + 14} 220 ${y + 14} 232 ${y + 34}C222 ${y + 52} 178 ${y + 52} 168 ${y + 34}Z" fill="#f3788a"/></g><circle class="mouth-at" cx="200" cy="${y + 14}" r="4" fill="none"/>`;
const cheeks = (y, c) => el(92, y, 24, 16, c, 'opacity=".6"') + el(308, y, 24, 16, c, 'opacity=".6"');

const ANIMALS = {
  lion: { box: '0 0 400 460', draw: () => form('M70 460C60 335 125 292 200 292C275 292 340 335 330 460Z', '#f0b24a', '#cc882a', -12, 0) + el(200, 424, 66, 76, '#ffe3a8')
    + form(ruffle(200, 178, 142, 13, 17), '#c4682a', '#97481a', -10, -9) + form(oval(98, 82, 32, 32), '#f6bf5c', '#d3922f', -4, -4) + el(100, 85, 16, 16, '#e8956a') + form(oval(302, 82, 32, 32), '#f6bf5c', '#d3922f', -4, -4) + el(302, 85, 16, 16, '#e8956a')
    + form(oval(200, 186, 122, 116), '#f8c565', '#d99a36', -11, -10) + eye(150, 166) + eye(250, 166) + el(108, 216, 19, 13, '#f08a5a', 'opacity=".6"') + el(292, 216, 19, 13, '#f08a5a', 'opacity=".6"')
    + form(oval(200, 240, 66, 50), '#fff0cf', '#ecd09a', -5, -5) + form('M172 200C178 191 222 191 228 200C226 216 210 224 200 224C190 224 174 216 172 200Z', '#5a2d22', '#3a1a14', -3, -3) + mouth(238)
    + form(oval(84, 426, 38, 33), '#f8c565', '#d99a36') + form(oval(316, 426, 38, 33), '#f8c565', '#d99a36') },
  bear: { box: '0 20 400 440', draw: () => form('M60 460C50 330 120 290 200 290C280 290 350 330 340 460Z', '#b0703a', '#885023', -14, 0) + el(200, 420, 78, 82, '#e8bd84')
    + form(oval(88, 88, 46, 46), '#b0703a', '#885023') + el(88, 90, 25, 25, '#e8a987') + form(oval(312, 88, 46, 46), '#b0703a', '#885023') + el(312, 90, 25, 25, '#e8a987')
    + form(oval(200, 185, 156, 138), '#bd7b41', '#935828', -14, -12) + form(oval(200, 242, 82, 64), '#f3d2a0', '#dcb179', -6, -6)
    + eye(136, 168) + eye(264, 168) + cheeks(222, '#f08a72') + form(oval(200, 206, 27, 18), '#4a2a22', '#331a15', -4, -4) + el(192, 199, 8, 4, '#a37b6e') + mouth(240)
    + form(oval(78, 424, 40, 34), '#bd7b41', '#935828') + form(oval(322, 424, 40, 34), '#bd7b41', '#935828') },
  bunny: { box: '0 -120 400 580', draw: () => form('M75 460C65 340 125 295 200 295C275 295 335 340 325 460Z', '#f3eeee', '#cfc3cd', -12, 0) + el(200, 420, 68, 76, '#fff')
    + ['rotate(-12 140 90)', 'rotate(14 260 90)'].map((r, i) => `<g transform="${r}">${form(oval(i ? 260 : 140, -10, 40, 108), '#f3eeee', '#cfc3cd')}${el(i ? 260 : 140, 0, 20, 82, '#ffb3c4')}</g>`).join('')
    + form(oval(200, 188, 150, 134), '#fbf8f7', '#d8ccd5', -13, -12) + eye(138, 172) + eye(262, 172) + cheeks(228, '#ff9db4')
    + form('M180 208C184 200 216 200 220 208C218 220 206 226 200 226C194 226 182 220 180 208Z', '#f7758f', '#d6536f', -3, -3)
    + '<path d="M187 250H213V272C213 277 202 277 200 272C198 277 187 277 187 272Z" fill="#fff" stroke="#d8ccd5" stroke-width="2.5"/>' + mouth(240)
    + line('M104 246L56 238M104 260L58 268M296 246L344 238M296 260L342 268', '#c3b5c0', 4) + form(oval(92, 426, 36, 32), '#fbf8f7', '#d8ccd5') + form(oval(308, 426, 36, 32), '#fbf8f7', '#d8ccd5') },
  monkey: { box: '-10 20 420 440', draw: () => form('M70 460C60 335 125 292 200 292C275 292 340 335 330 460Z', '#8a5034', '#653521', -12, 0) + el(200, 420, 66, 78, '#f5cfa2')
    + form(oval(42, 190, 46, 50), '#8a5034', '#653521') + el(42, 192, 27, 31, '#f0b991') + form(oval(358, 190, 46, 50), '#8a5034', '#653521') + el(358, 192, 27, 31, '#f0b991')
    + line('M196 56C184 34 202 26 214 36M208 56C216 40 232 42 234 52', '#653521', 11) + form(oval(200, 186, 150, 138), '#955839', '#6e3b25', -13, -12)
    + form('M200 122C176 88 92 96 92 168C92 192 104 204 112 214C84 262 134 312 200 312C266 312 316 262 288 214C296 204 308 192 308 168C308 96 224 88 200 122Z', '#fadbb2', '#e6b888', -7, -7)
    + eye(146, 168) + eye(254, 168) + cheeks(236, '#f58f78') + el(190, 212, 5, 7, '#7a4430') + el(210, 212, 5, 7, '#7a4430') + mouth(244)
    + form(oval(84, 426, 36, 32), '#955839', '#6e3b25') + form(oval(316, 426, 36, 32), '#955839', '#6e3b25') },
};
const animal = id => `<svg class="animal" viewBox="${ANIMALS[id].box}" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${ANIMALS[id].draw()}</svg>`;

const ICON = {
  home: '<svg viewBox="0 0 24 24"><path d="M12 3.2 2.6 11.4a1 1 0 0 0 .7 1.7H5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1v-6.9h1.7a1 1 0 0 0 .7-1.700Z" fill="currentColor"/></svg>',
  again: '<svg viewBox="0 0 24 24"><path d="M19 12a7 7 0 1 1-2.300-5.200" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M20.500 2.500v7h-7Z" fill="currentColor"/></svg>',
  gear: '<svg viewBox="0 0 24 24"><g fill="currentColor">' + [0, 45, 90, 135].map(a => `<rect x="10" y="1.500" width="4" height="21" rx="1.500" transform="rotate(${a} 12 12)"/>`).join('') + '</g><circle cx="12" cy="12" r="5.500" fill="none" stroke="currentColor" stroke-width="4.500"/></svg>',
  sound: '<svg viewBox="0 0 100 100"><path d="M14 38H32L54 18V82L32 62H14Z" fill="#6b4a7c"/><path d="M66 36C74 44 74 56 66 64M77 24C92 39 92 61 77 76" fill="none" stroke="#6b4a7c" stroke-width="8" stroke-linecap="round"/></svg>',
};

const cloud = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#fff" opacity=".9"><ellipse cx="0" cy="0" rx="80" ry="28"/><circle cx="-28" cy="-18" r="32"/><circle cx="22" cy="-26" r="42"/></g>`;
const tree = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-14 0C-8 -50 -10 -80 -12 -120H14C12 -80 10 -50 18 0Z" fill="#8a5a34"/>${form(oval(0, -170, 88, 92), '#6cba4c', '#469339', -16, -14)}${el(-26, -200, 24, 16, '#93d467')}</g>`;
const SCENE = `<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="var(--sky1)"/><stop offset=".75" stop-color="var(--sky2)"/></linearGradient></defs><rect width="1200" height="800" fill="url(#sky)"/>
 <circle cx="180" cy="150" r="96" fill="#fff" opacity=".3"/><circle cx="180" cy="150" r="66" fill="#ffe26b"/>${cloud(470, 130, .9)}${cloud(1010, 190, 1.2)}
 <path d="M0 520C160 420 330 440 480 500C680 400 900 390 1200 510V800H0Z" fill="var(--hill1)"/>${tree(70, 600, 1.25)}${tree(1130, 610, 1.45)}${tree(930, 520, .6)}${tree(300, 515, .55)}
 <path d="M0 600C260 520 500 610 720 580C920 550 1080 560 1200 600V800H0Z" fill="var(--hill2)"/>
 ${[[60, 690], [190, 740], [330, 670], [880, 690], [1010, 745], [1150, 700]].map(([x, y], i) => `<g transform="translate(${x} ${y})">${line('M0 0V26', '#3f8d3a', 5)}${[0, 72, 144, 216, 288].map(a => `<ellipse cy="-10" rx="7" ry="10" fill="${['#fff', '#ff8fb8', '#ffe26b'][i % 3]}" transform="rotate(${a})"/>`).join('')}<circle r="6" fill="#f59a23"/></g>`).join('')}`;
