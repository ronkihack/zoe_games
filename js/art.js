// The pictures are painted in advance by tools/paint.js into art/. Only what moves is drawn here: eyes and mouths.
// A place, from back to front: day sky, evening sky, night sky with stars, sun, hills, dusk, moon. css/style.css lets the day pass.
const PLACES = { meadow: ['#f3cdb0', '#fbeed6'], blossom: ['#e9b7ad', '#fbe9d6'], jungle: ['#a9c9ba', '#f4efd4'], savanna: ['#a9c6d0', '#f9ebcd'] };
const SCENE = Object.entries(PLACES).map(([name, [top, low]]) => `<div class="place"><i style="background:linear-gradient(${top},${low} 65%)"></i><i class="evening"></i><i class="night"></i><i class="sun"></i><i style="background-image:url(art/hills-${name}.webp)"></i><i class="dusk"></i><i class="moon"></i></div>`).join('');
const LAYER = { bottom: 42, patty: 38, lettuce: 32, tomato: 24, cheese: 34, cucumber: 20, onion: 20, egg: 36, top: 86 }; // heights, all 240 wide
const picture = (name, w, h) => `<img src="art/${name}.webp" width="${w}" height="${h}" alt="" draggable="false">`;
const layer = id => picture('layer-' + id, 240, LAYER[id]);
const food = (id, color) => picture(color ? `${id}-${color}` : id, 100, 100);

const INK = '#5b4038';
const eye = (x, y) => `<path class="closed" d="M${x - 13} ${y}Q${x} ${y + 13} ${x + 13} ${y}" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><g class="lids" style="transform-origin:${x}px ${y + 5}px"><g class="blink" style="transform-origin:${x}px ${y}px"><g class="pupil"><ellipse cx="${x}" cy="${y}" rx="10" ry="12" fill="${INK}"/><circle cx="${x - 3}" cy="${y - 4}" r="2.8" fill="#fff6e8"/></g></g></g>`;
const MOUTH = `<g class="shut"><path d="M178 233Q189 247 200 233Q211 247 222 233" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g>
  <g class="open"><ellipse cx="200" cy="250" rx="35" ry="28" fill="#74423b"/><path d="M174 262C184 246 216 246 226 262C217 275 183 275 174 262Z" fill="#dc9184"/></g><circle class="mouth-at" cx="200" cy="250" r="4" fill="none"/>`;
const EYES = { bear: 64, bunny: 64, monkey: 62, lion: 56 }; // how far each eye is from the middle
const animalFace = id => eye(200 - EYES[id], 196) + eye(200 + EYES[id], 196) + MOUTH;
const animal = id => { const [y, h] = id === 'bunny' ? [-100, 570] : [30, 440];
  return `<svg class="animal" viewBox="-10 ${y} 420 ${h}" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><image href="art/${id}.webp" x="-10" y="${y}" width="420" height="${h}"/>${animalFace(id)}</svg>`; };

const ICON = {
  home: '<svg viewBox="0 0 24 24"><path d="M12 3.2 2.6 11.4a1 1 0 0 0 .7 1.7H5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1v-6.9h1.7a1 1 0 0 0 .7-1.700Z" fill="currentColor"/></svg>',
  gear: '<svg viewBox="0 0 24 24"><g fill="currentColor">' + [0, 45, 90, 135].map(a => `<rect x="10" y="1.500" width="4" height="21" rx="1.500" transform="rotate(${a} 12 12)"/>`).join('') + '</g><circle cx="12" cy="12" r="5.500" fill="none" stroke="currentColor" stroke-width="4.500"/></svg>',
  sound: '<svg viewBox="0 0 100 100"><path d="M14 38H32L54 18V82L32 62H14Z" fill="#7a5548"/><path d="M66 36C74 44 74 56 66 64M77 24C92 39 92 61 77 76" fill="none" stroke="#7a5548" stroke-width="8" stroke-linecap="round"/></svg>',
};
