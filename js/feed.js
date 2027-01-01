// "Feed the animal": one engine, three modes (words, colors, numbers).
const Feed = (() => {
  const { $, wait, CALM, shuffle, nextOf, pose } = Stage;
  const ORDER = [0, 1, 0, 2, 1, 2]; // three things per game, each asked for twice

  const wordItem = f => ({ key: f.id, art: food(f.id), he: f.he, name: `${f.g === 'f' ? 'זאת' : 'זה'} ${f.he}` });
  const colorItem = (o, c) => ({ key: `${o.id}-${c}`, art: food(o.id, c), he: `${o.he} ${COLORS[c].he}`, name: `זה ${o.he} ${COLORS[c].he}` });

  // Rows like the dots on dice, never more than four in a row, so a small finger can follow them.
  const ROWS = [[], [1], [2], [1, 2], [2, 2], [2, 1, 2], [3, 3], [2, 3, 2], [3, 2, 3], [3, 3, 3], [3, 4, 3]];
  const SIZE = [0, 44, 40, 38, 38, 31, 32, 31, 28, 28, 25]; // width of one piece, in % of the plate's inside
  const plateItem = (f, n) => ({ key: n, n, he: f.many[n], name: f.many[n] + '!',
    art: `<div class="rows" style="--size:${SIZE[n]}%">${ROWS[n].map(k => `<div>${`<i>${food(f.id)}</i>`.repeat(k)}</div>`).join('')}</div>` });

  const MODES = {
    words() {
      const picks = nextOf(FOODS, 3, 'food-at');
      return ORDER.map(p => ({ target: wordItem(picks[p]), others: shuffle(FOODS.filter(f => f !== picks[p])).map(wordItem) }));
    },
    // Three foods, each in its own colour. Both words matter: there are two of the right food and two of the right colour, the rest is a random mix of the other foods.
    colors() {
      const used = [], picks = nextOf(COLORED, 3, 'colored-at').map(o => {
        const [c] = nextOf(o.colors, o.colors.length, 'color-at-' + o.id).filter(c => !used.includes(c));
        store.set('color-at-' + o.id, o.colors.indexOf(c) + 1);
        used.push(c);
        return [o, c];
      });
      const all = COLORED.flatMap(o => o.colors.map(c => [o, c]));
      return ORDER.map(p => {
        const [o, c] = picks[p], some = f => shuffle(all.filter(f));
        const [food] = some(x => x[0] === o && x[1] !== c), [color] = some(x => x[0] !== o && x[1] === c), rest = some(x => x[0] !== o && x[1] !== c);
        const others = [food, color];
        while (others.length < 5) { // always from the food there is least of, so that one kind doesn't fill the table
          const count = x => others.filter(y => y[0] === x[0]).length;
          others.push(rest.sort((a, b) => count(a) - count(b)).shift());
        }
        return { target: colorItem(o, c), others: others.map(x => colorItem(...x)) };
      });
    },
    // Four or five plates with different amounts; she looks for the one that was asked for.
    numbers() {
      const pick = (from, to) => shuffle(Array.from({ length: to - from + 1 }, (_, i) => from + i)).slice(0, 2);
      const gap = Stats.level('numbers') < 2 ? 2 : 1; // on the easy levels the amounts are easy to tell apart
      const foods = nextOf(COUNTED, 6, 'counted-at');
      return [...pick(1, 3), ...pick(4, 6), ...pick(7, 10)].map((n, i) => {
        // The other amounts: at least "gap" apart from n and from each other.
        const f = foods[i];
        let near = [];
        while (near.length < 5) { // some picks leave no room for a fifth: try again
          near = [n];
          for (const x of shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])) if (near.length < 5 && near.every(y => Math.abs(x - y) >= gap)) near.push(x);
        }
        return { n, target: plateItem(f, n), others: near.slice(1).map(x => plateItem(f, x)) };
      });
    },
  };

  let cur = null;

  // Only the numeral or a sound sign: the food itself appears once she has fed it.
  function bubble(reveal) {
    $('bubble').hidden = false;
    const { n, target } = cur;
    $('bubble').className = n ? 'count' : '';
    $('bubble').innerHTML = n ? `<b>${n}</b>` : reveal ? target.art : ICON.sound;
  }

  const request = () => say('אני רוצה ' + cur.target.he);
  function ask() { if (!cur || cur.busy) return; request(); }

  function round(r, i, choices) {
    return new Promise(done => {
      cur = { ...r, busy: false, done };
      const items = shuffle([r.target, ...r.others.slice(0, choices - 1)]);
      $('tray').innerHTML = '';
      $('tray').className = r.n ? 'plates' : 'choices';
      $('tray').style.setProperty('--cols', items.length > 4 ? 3 : 2);
      items.forEach((item, k) => {
        const e = document.createElement('div');
        e.className = 'food'; e.innerHTML = `<div class="art">${item.art}</div>`; e.item = item; e.style.animationDelay = k * 90 + 'ms';
        Stage.draggable(e, {
          gape: true, can: () => cur && !cur.busy,
          drop: () => item.key === cur.target.key ? eat(e) : refuse(e),
          tap: () => { if (!item.n) say(item.name); }, // names the food; a plate of several stays silent, she counts by herself
        });
        $('tray').append(e);
      });
      bubble();
      if (r.i === r.rounds - 1) say(LAST, 'אני רוצה ' + r.target.he); else ask();
    });
  }

  function refuse(e) {
    e.style.transform = ''; fx.no(); pose('no', 700);
    Stats.answer(cur.i, cur.target.key, e.item.key);
    say(e.item.name);
  }
  async function eat(e) {
    const c = cur;
    c.busy = true;
    Stats.answer(c.i, c.target.key);
    Stage.toMouth(e, .12);
    hush();
    await wait(260); if (c !== cur) return;
    $('animal').classList.remove('gape'); fx.munch(); pose('chew', 750);
    await wait(650); if (c !== cur) return;
    bubble(true);
    Stage.day(c.i + 1, c.rounds);
    await say(c.target.he + '!', THANKS);
    if (c !== cur) return;
    pose();
    if (c.i < c.rounds - 1) await wait(CALM); // after the last one, good night follows at once
    if (c !== cur) return;
    c.done();
  }

  // How many things to choose from, by level: in the first and in the second half of a game.
  const CHOICES = { words: [[4, 4], [4, 5], [5, 6], [6, 6]], colors: [[4, 4], [4, 5], [5, 6], [6, 6]], numbers: [[4, 4], [4, 5], [4, 5], [5, 5]] };
  async function start(mode, animalId, invite) {
    const choices = CHOICES[mode][Stats.level(mode)], rounds = MODES[mode]();
    cur = null;
    const my = await Stage.begin(animalId, rounds.length, invite, ask);
    if (!Stage.alive(my)) return;
    for (const [i, r] of rounds.entries()) {
      await round({ ...r, i, rounds: rounds.length }, i, choices[+(i > 2)]);
      if (!Stage.alive(my)) return;
    }
    cur = null;
    Stage.finish();
  }
  function stop() { cur = null; }

  return { start, stop, MODES, plate: plateItem };
})();
