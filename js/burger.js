// "The lion's burger": she hears an order, adds the toppings and closes the burger with the top bun.
const Burger = (() => {
  const { $, wait, CALM, shuffle, pose } = Stage;
  let cur = null;

  // How many toppings each burger has, by level.
  const PLAN = [[2, 2, 2, 2], [2, 2, 3, 3], [2, 3, 3, 3], [3, 3, 3, 3]];
  function orders(level) {
    let last = '';
    return PLAN[level].map(n => {
      let ids;
      do ids = shuffle(TOPPINGS).slice(0, n).map(t => t.id); while (BURGER.order(ids) === last);
      last = BURGER.order(ids);
      return ids;
    });
  }
  // What is wrong with a burger: toppings nobody asked for, and forgotten ones.
  const judge = (want, on) => ({ extra: TOPPINGS.filter(t => on.includes(t.id) && !want.includes(t.id)), missing: TOPPINGS.filter(t => want.includes(t.id) && !on.includes(t.id)) });

  const request = () => say(BURGER.order(cur.want));
  function ask() { if (!cur || cur.busy) return; request(); }

  function addLayer(id) {
    const d = document.createElement('div');
    d.className = 'layer'; d.dataset.id = id; d.innerHTML = layer(id); d.style.zIndex = +($('burger').firstElementChild?.style.zIndex || 0) + 1;
    $('burger').prepend(d);
    return d;
  }
  const item = id => $('tray').querySelector(`[data-id=${id}]`);

  function setTable() {
    cur.on = []; cur.busy = false; $('bubble').className = '';
    $('burger').className = ''; $('burger').style.transform = ''; $('burger').innerHTML = '';
    addLayer('bottom'); addLayer('patty');
    $('tray').className = 'kitchen'; $('tray').innerHTML = '';
    for (const t of [...cur.shelf, { id: 'bun' }]) {
      const e = document.createElement('div'), bun = t.id === 'bun';
      e.className = 'food' + (bun ? ' bun' : ''); e.dataset.id = t.id; e.innerHTML = `<div class="art">${food(t.art || t.id)}</div>`;
      Stage.draggable(e, {
        can: () => cur && !cur.busy && !e.classList.contains('used'),
        drop: () => bun ? close(e) : add(t, e),
        tap: () => say(bun ? BURGER.bun : t.he + '!'),
      });
      $('tray').append(e);
    }
  }
  function add(t, e) {
    e.style.transform = ''; e.classList.add('used');
    cur.on.push(t.id); fx.pick();
    say(t.he + '!');
    const d = addLayer(t.id);
    onTap(d, () => { // changed her mind: a tap takes it off again
      if (!cur || cur.busy || !d.isConnected) return;
      takeOff(d); fx.pick();
    });
  }
  // Off the burger and back on the table.
  function takeOff(d) {
    const id = d.dataset.id;
    d.remove(); item(id === 'top' ? 'bun' : id).classList.remove('used'); cur.on = cur.on.filter(x => x !== id);
  }

  async function close(e) {
    const c = cur, gone = () => c !== cur;
    c.busy = true; $('bubble').classList.add('off'); hush();
    e.style.transform = ''; e.classList.add('used'); fx.pick(); addLayer('top');
    await wait(550); if (gone()) return;
    const { extra, missing } = judge(c.want, c.on);
    const wrong = extra.length || missing.length, ids = a => a.map(t => t.id);
    Stats.answer(c.i, c.want, wrong ? { extra: ids(extra), missing: ids(missing) } : null);
    if (!wrong) return serve(c);
    fx.no(); pose('no', 700);
    await say(BURGER.oops); if (gone()) return;
    // One thing at a time, shaking whatever is being talked about.
    for (const [list, words, find, cls] of [[extra, BURGER.extra, t => $('burger').querySelector(`[data-id=${t.id}]`), 'wrong'], [missing, BURGER.missing, t => item(t.id), 'missed']])
      for (const t of list) {
        const x = find(t); x.classList.add(cls);
        await say(words(t)); if (gone()) return;
        x.classList.remove(cls);
        if (list === extra) { x.classList.add('tumble'); await wait(450); if (gone()) return; takeOff(x); }
      }
    // The right toppings stay. The bun comes off, and she fixes the rest.
    const top = $('burger').firstElementChild;
    top.classList.add('lift');
    await say(BURGER.again); if (gone()) return;
    takeOff(top); c.busy = false; $('bubble').classList.remove('off');
  }
  async function serve(c) {
    $('animal').classList.add('gape');
    Stage.toMouth($('burger'), .1);
    await wait(450); if (c !== cur) return;
    $('animal').classList.remove('gape'); fx.munch(); pose('chew', 750);
    await wait(700); if (c !== cur) return;
    Stage.day(c.i + 1, c.rounds);
    await say(BURGER.yes, THANKS);
    if (c !== cur) return;
    pose();
    if (c.i < c.rounds - 1) await wait(CALM); // after the last one, good night follows at once
    if (c !== cur) return;
    c.done();
  }

  async function start(invite) {
    const list = orders(Stats.level('burger')), shelf = shuffle(TOPPINGS);
    cur = null;
    const my = await Stage.begin('lion', list.length, invite, ask);
    if (!Stage.alive(my)) return;
    if (invite) { await say(BURGER.howTo); if (!Stage.alive(my)) return; }
    $('bubble').innerHTML = ICON.sound; $('bubble').hidden = false;
    for (const [i, want] of list.entries()) {
      await new Promise(done => { cur = { want, i, rounds: list.length, shelf, done }; setTable(); if (i === list.length - 1) say(LAST, BURGER.order(want)); else ask(); });
      if (!Stage.alive(my)) return;
    }
    cur = null;
    Stage.finish();
  }
  return { start, stop() { cur = null; }, judge, orders, get want() { return cur?.want; } };
})();
