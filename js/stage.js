// What all the animal games share: the animal, dragging, the balloon, the passing day and good night.
const Stage = (() => {
  const $ = id => document.getElementById(id);
  const CALM = 1500; // a quiet moment after each thank-you, before the next request
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // The next n items of a list, continuing where the last game stopped.
  const nextOf = (list, n, key) => { const at = store.get(key, 0) % list.length; store.set(key, (at + n) % list.length); return Array.from({ length: n }, (_, i) => list[(at + i) % list.length]); };

  let session = 0, drag = null, repeat = () => {}, repeated = 0;
  const alive = my => my === session;

  function pupils(x, y) {
    const r = $('animal').getBoundingClientRect(), dx = x - (r.left + r.width / 2), dy = y - (r.top + r.height * .4), d = Math.hypot(dx, dy) || 1;
    document.querySelectorAll('#animal .pupil').forEach(p => p.style.transform = x == null ? '' : `translate(${dx / d * 7}px,${dy / d * 8}px)`);
  }
  const pose = (c, ms) => { const a = $('animal'); a.classList.remove('no', 'chew'); void a.offsetWidth; if (c) a.classList.add(c); if (ms) setTimeout(() => a.classList.remove(c), ms); };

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

  async function begin(animalId, rounds, invite, onRepeat) {
    const my = ++session;
    drag = null; repeat = onRepeat;
    document.body.dataset.scene = animalId;
    $('finish').hidden = true; $('stage').classList.remove('over');
    $('tray').hidden = false; $('tray').innerHTML = ''; $('tray').className = ''; $('burger').innerHTML = '';
    $('animal').innerHTML = animal(animalId); $('animal').className = '';
    day(0, rounds);
    $('bubble').hidden = true;
    if (invite) await say(invite);
    return my;
  }
  // The day passes with every right answer. That is how she sees the end coming: evening, sleepy eyes, one last request.
  function day(done, rounds) {
    const s = $('scene'); s.classList.remove('asleep'); s.dataset.done = done; s.style.setProperty('--day', done / rounds);
    $('animal').classList.toggle('sleepy', done > 0 && done >= rounds - 2);
  }
  // No party: a yawn, good night, and the only button leads home.
  async function finish() {
    const my = session, a = $('animal').classList;
    Stats.finish();
    $('tray').hidden = true; $('bubble').hidden = true; $('burger').innerHTML = ''; $('stage').classList.add('over'); pose();
    $('scene').classList.add('asleep');
    await say(BYE[0]); if (!alive(my)) return;
    a.add('gape', 'yawn'); await wait(1500); if (!alive(my)) return;
    a.remove('gape', 'yawn'); await wait(400); if (!alive(my)) return;
    await say(BYE[1]); if (!alive(my)) return;
    a.add('asleep'); await wait(1200); if (!alive(my)) return;
    $('finish').hidden = false;
  }
  function stop() { session++; day(0, 1); drag = null; hush(); }

  // The request is repeated only when the balloon is pressed. Quick extra presses don't cut it off.
  onTap($('bubble'), () => { const now = Date.now(); if (now - repeated > 900) { repeated = now; repeat(); } });
  return { $, wait, CALM, shuffle, nextOf, alive, pose, draggable, toMouth, begin, day, finish, stop };
})();
