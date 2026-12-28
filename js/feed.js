// "Feed the animal": one engine, three modes (words, colors, numbers).
const Feed = (() => {
  const { $, wait, shuffle, nextOf, pose, remind, calm } = Stage;
  const ORDER = [0, 1, 0, 2, 1, 2]; // three things per game, each asked for twice

  const wordItem = f => ({ key: f.id, art: food(f.id), he: f.he, name: `${f.g === 'f' ? 'זאת' : 'זה'} ${f.he}` });
  const colorItem = (o, c) => ({ key: c, art: food(o.id, c), he: `${o.he} ${COLORS[c].he}`, name: `זה ${o.he} ${COLORS[c].he}` });

  // Rows like the dots on dice, never more than four in a row, so a small finger can follow them.
  const ROWS = [[], [1], [2], [1, 2], [2, 2], [2, 1, 2], [3, 3], [2, 3, 2], [3, 2, 3], [3, 3, 3], [3, 4, 3]];
  const SIZE = [0, 44, 40, 38, 38, 31, 32, 31, 28, 28, 25]; // width of one piece, in % of the plate's inside
  const plateItem = (f, n) => ({ key: n, n, he: f.many[n], name: f.many[n] + '!',
    art: `<div class="rows" style="--size:${SIZE[n]}%">${ROWS[n].map(k => `<div>${`<i>${food(f.id)}</i>`.repeat(k)}</div>`).join('')}</div>` });

  const MODES = {
    words() {
      const picks = nextOf(FOODS, 3, 'food-at');
      return ORDER.map(p => ({ target: wordItem(picks[p]), others: FOODS.filter(f => f !== picks[p]).map(wordItem) }));
    },
    colors() {
      const [o] = nextOf(COLORED, 1, 'colored-at'), picks = nextOf(o.colors, 3, 'color-at-' + o.id);
      return ORDER.map(p => ({ target: colorItem(o, picks[p]), others: o.colors.filter(c => c !== picks[p]).map(c => colorItem(o, c)) }));
    },
    // Three plates with different amounts; she looks for the one that was asked for.
    numbers() {
      const pick = (from, to) => shuffle(Array.from({ length: to - from + 1 }, (_, i) => from + i)).slice(0, 2);
      const gap = store.get('games-numbers', 0) < 4 ? 2 : 1; // at first the amounts are easy to tell apart
      const foods = nextOf(COUNTED, 6, 'counted-at');
      return [...pick(1, 3), ...pick(4, 6), ...pick(7, 10)].map((n, i) => {
        // The other two amounts: near n, and at least "gap" apart from it and from each other.
        const f = foods[i], pairs = [], ok = (a, b) => Math.abs(a - b) >= gap;
        for (let a = 1; a <= 10; a++) for (let b = a + 1; b <= 10; b++) if (ok(a, n) && ok(b, n) && ok(a, b) && Math.abs(a - n) <= 4 && Math.abs(b - n) <= 4) pairs.push([a, b]);
        const [x, y] = shuffle(pairs)[0];
        return { n, target: plateItem(f, n), others: [plateItem(f, x), plateItem(f, y)] };
      });
    },
  };

  let cur = null;

  // Only the numeral or a sound sign: the food itself appears once she has fed it.
  function bubble(reveal) {
    const { n, target } = cur;
    $('bubble').className = n ? 'count' : '';
    $('bubble').innerHTML = n ? `<b>${n}</b>` : reveal ? target.art : ICON.sound;
  }

  const request = () => say('אני רוצה ' + cur.target.he);
  function ask() { if (!cur || cur.busy) return; remind(request); request(); }

  function round(r, i, choices) {
    return new Promise(done => {
      cur = { ...r, busy: false, done };
      const items = shuffle([r.target, ...shuffle(r.others).slice(0, choices - 1)]);
      $('tray').innerHTML = '';
      $('tray').className = r.n ? 'plates' : 'choices';
      $('tray').style.setProperty('--cols', items.length > 4 ? 3 : 2);
      items.forEach((item, k) => {
        const e = document.createElement('div');
        e.className = 'food'; e.innerHTML = `<div class="art">${item.art}</div>`; e.item = item; e.style.animationDelay = k * 90 + 'ms';
        Stage.draggable(e, {
          gape: true, can: () => cur && !cur.busy,
          drop: () => item.key === cur.target.key ? eat(e) : refuse(e),
          tap: () => { remind(request); item.n ? countUp(e) : say(item.name); }, // names the food, or counts what is on the plate
        });
        $('tray').append(e);
      });
      bubble();
      ask();
    });
  }

  async function countUp(e) {
    const all = [...e.querySelectorAll('i')];
    for (const [k, el] of all.entries()) {
      remind(request); el.classList.add('counted');
      const said = say(COUNT[k + 1]), mine = speechId;
      await said;
      if (mine !== speechId) break; // she did something else meanwhile
      if (k === all.length - 1) say(e.item.name);
    }
    setTimeout(() => all.forEach(el => el.classList.remove('counted')), 500);
  }

  function refuse(e) {
    const c = cur;
    e.style.transform = ''; fx.no(); pose('no', 700); remind(request);
    say(e.item.name, 'אני רוצה ' + c.target.he);
  }
  async function eat(e) {
    const c = cur; calm();
    c.busy = true;
    Stage.toMouth(e, .12);
    hush();
    await wait(260); if (c !== cur) return;
    $('animal').classList.remove('gape'); fx.munch(); pose('chew', 750);
    await wait(650); if (c !== cur) return;
    fx.win(); pose('happy'); bubble(true);
    Stage.heart(c.i);
    await say(c.target.he + '!', THANKS[Math.random() * THANKS.length | 0]);
    if (c !== cur) return;
    pose(); c.done();
  }

  // Four or five foods to choose from in the first games, five or six later.
  async function start(mode, animalId, invite) {
    const games = store.get('games-' + mode, 0), rounds = MODES[mode]();
    cur = null;
    const my = await Stage.begin(animalId, rounds.length, invite, ask);
    if (!Stage.alive(my)) return;
    for (const [i, r] of rounds.entries()) {
      await round({ ...r, i }, i, mode === 'numbers' ? 3 : (games < 3 ? 4 : 5) + (i > 2));
      if (!Stage.alive(my)) return;
    }
    store.set('games-' + mode, games + 1);
    cur = null;
    Stage.finish();
  }
  function stop() { cur = null; }

  return { start, stop, MODES, plate: plateItem };
})();
