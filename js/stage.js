// What all the animal games share: the animal, dragging, reminders, hearts and the finish screen.
const Stage = (() => {
  const $ = id => document.getElementById(id);
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // The next n items of a list, continuing where the last game stopped.
  const nextOf = (list, n, key) => { const at = store.get(key, 0) % list.length; store.set(key, (at + n) % list.length); return Array.from({ length: n }, (_, i) => list[(at + i) % list.length]); };

  let session = 0, idle, drag = null, tapped = () => {};
  const alive = my => my === session;

  function pupils(x, y) {
    const r = $('animal').getBoundingClientRect(), dx = x - (r.left + r.width / 2), dy = y - (r.top + r.height * .4), d = Math.hypot(dx, dy) || 1;
    document.querySelectorAll('#animal .pupil').forEach(p => p.style.transform = x == null ? '' : `translate(${dx / d * 7}px,${dy / d * 8}px)`);
  }
  const pose = (c, ms) => { const a = $('animal'); a.classList.remove('no', 'chew', 'happy'); void a.offsetWidth; if (c) a.classList.add(c); if (ms) setTimeout(() => a.classList.remove(c), ms); };

  // Quiet child: repeat the request up to three times, then leave her in peace.
  function remind(speak, step = 0) {
    clearTimeout(idle);
    if (step > 2) return;
    idle = setTimeout(() => { if (drag) return remind(speak, step); speak(); remind(speak, step + 1); }, step ? 10000 : 11000);
  }
  const calm = () => clearTimeout(idle);

  // Generous target: anywhere on the animal, or anywhere clearly above the blanket.
  function over(ev) {
    const r = $('animal').getBoundingClientRect(), t = $('tray').getBoundingClientRect();
    return ev.clientY < t.top + 10 || (ev.clientX > r.left && ev.clientX < r.right && ev.clientY < r.bottom);
  }
  // can(): may it be moved now? drop(): it was brought to the animal. tap(): it was only touched.
  function draggable(e, { can, drop, tap, gape }) {
    e.addEventListener('pointerdown', ev => {
      if (drag || !can()) return;
      ev.preventDefault();
      e.setPointerCapture(ev.pointerId);
      e.classList.add('held');
      drag = { e, id: ev.pointerId, x: ev.clientX, y: ev.clientY, far: false };
      fx.pick();
    });
    const mine = ev => drag && drag.e === e && ev.pointerId === drag.id;
    e.addEventListener('pointermove', ev => {
      if (!mine(ev)) return;
      const dx = ev.clientX - drag.x, dy = ev.clientY - drag.y;
      if (Math.hypot(dx, dy) > 14) drag.far = true;
      e.style.transform = `translate(${dx}px,${dy}px) scale(1.12)`;
      pupils(ev.clientX, ev.clientY);
      if (gape) $('animal').classList.toggle('gape', drag.far && over(ev));
    });
    const end = ev => {
      if (!mine(ev)) return;
      const far = drag.far; drag = null;
      e.classList.remove('held'); $('animal').classList.remove('gape'); pupils();
      if (can() && ev.type === 'pointerup' && far && over(ev)) return drop();
      e.style.transform = '';
      if (can() && !far) tap();
    };
    e.addEventListener('pointerup', end); e.addEventListener('pointercancel', end);
  }
  // Send an element flying into the animal's mouth.
  function toMouth(e, size) {
    const m = document.querySelector('#animal .mouth-at').getBoundingClientRect(), b = e.getBoundingClientRect(), t = new DOMMatrix(getComputedStyle(e).transform);
    e.style.transform = `translate(${t.e + m.left + m.width / 2 - b.left - b.width / 2}px,${t.f + m.top + m.height / 2 - b.top - b.height / 2}px) scale(${size})`;
    e.classList.add('eaten');
    $('animal').classList.add('gape');
  }

  async function begin(animalId, rounds, invite, onAnimalTap) {
    const my = ++session;
    drag = null; tapped = onAnimalTap; calm();
    document.body.dataset.scene = animalId;
    $('finish').hidden = true; $('stage').classList.remove('over');
    $('tray').hidden = false; $('tray').innerHTML = ''; $('tray').className = ''; $('burger').innerHTML = '';
    $('animal').innerHTML = animal(animalId); $('animal').classList.remove('gape'); pose();
    $('progress').innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 21C5 15.500 2 12 2 8.200A5.200 5.200 0 0 1 12 6A5.200 5.200 0 0 1 22 8.200C22 12 19 15.500 12 21Z"/></svg>'.repeat(rounds);
    $('bubble').hidden = true;
    if (invite) { pose('happy', 1100); await say(invite); }
    if (alive(my)) $('bubble').hidden = false;
    return my;
  }
  const heart = i => $('progress').children[i]?.classList.add('on');
  function finish() {
    calm();
    $('tray').hidden = true; $('bubble').hidden = true; $('burger').innerHTML = ''; $('stage').classList.add('over');
    $('finish').hidden = false; pose('happy'); fx.win();
    const c = ['#f0433a', '#ffd02e', '#5fbf45', '#3a86e8', '#ff8fb8'];
    $('again-art').innerHTML = Array.from({ length: 44 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${c[i % 5]};animation-delay:${Math.random() * 1.8}s;animation-duration:${2.4 + Math.random() * 2}s"></i>`).join('');
    say(`כל הכבוד, ${CHILD}! הבטן שלי מלאה! תודה!`);
  }
  function stop() { session++; drag = null; calm(); hush(); }

  onTap($('animal'), () => tapped());
  return { $, wait, shuffle, nextOf, alive, pose, remind, calm, draggable, toMouth, begin, heart, finish, stop };
})();
