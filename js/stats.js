// What she played, for the parent panel. It stays on this device: nothing is sent anywhere.
// One entry per game: { g: game, at: start time, s: seconds played, f: 1 if finished, r: rounds }, a round is [what was asked, [wrong answers]].
const Stats = (() => {
  const IDLE = 60000, DAY = 864e5, MAX = 4000;
  const NAMES = { words: 'Food', colors: 'Colours', numbers: 'Numbers', burger: 'Burger' };
  let log = store.get('stats', []), cur = null, touched = 0;

  function save() {
    if (!cur) return;
    // Opened by mistake and closed again: not a game.
    if (!log.includes(cur) && (cur.r.length || cur.s >= 10)) log.push(cur);
    if (log.length > MAX) log = log.slice(-MAX);
    store.set('stats', log);
  }
  function begin(g) { end(); log = store.get('stats', log); touched = Date.now(); cur = { g, at: touched, s: 0, f: 0, r: [] }; }
  function end() { save(); cur = null; }
  function finish() { if (cur) cur.f = 1; end(); }
  function answer(i, asked, wrong) {
    if (!cur) return;
    const r = cur.r[i] ??= [asked, []];
    if (wrong != null) r[1].push(wrong);
    save();
  }
  // Time counts only while the game is on screen and she touched it in the last minute.
  setInterval(() => { if (cur && !document.hidden && Date.now() - touched < IDLE) cur.s++; }, 1000);
  document.addEventListener('pointerdown', () => { touched = Date.now(); }, true);
  document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });

  const LEVELS_FROM = Date.UTC(2027, 0, 1, 15); // levels were added then; earlier games only set where she starts
  // How hard the next game is, 0 to 3. It follows her mistakes: two good games in a row make it harder, one hard game makes it easier.
  // Good: finished, with at most a quarter wrong on the first try. Hard: at least half wrong, also when she left early.
  function level(g) {
    let at = store.get('games-' + g, 0) >= 3 ? 2 : 1, good = 0; // 'games-…' was counted before levels existed
    for (const x of log) {
      if (x.g !== g || x.at < LEVELS_FROM || x.r.length < 3) continue;
      const wrong = x.r.filter(r => r[1].length).length / x.r.length;
      if (wrong >= .5) { at = Math.max(0, at - 1); good = 0; }
      else if (!x.f || wrong > .25) good = 0;
      else if (++good === 2) { at = Math.min(3, at + 1); good = 0; }
    }
    return at;
  }

  const sum = (a, f) => a.reduce((n, x) => n + f(x), 0);
  const time = s => s < 60 ? `${Math.round(s)} sec` : s < 3600 ? `${Math.round(s / 60)} min` : `${Math.floor(s / 3600)} h ${Math.round(s % 3600 / 60)} min`;
  // A mistake is a request she got wrong on the first try.
  function mistakes(games) {
    const all = sum(games, g => g.r.length), wrong = sum(games, g => g.r.filter(r => r[1].length).length);
    return { all, wrong, pct: all ? Math.round(wrong / all * 100) : null };
  }
  // Colours: 'pepper-red', or only 'red' in games from before the foods were mixed.
  const colored = k => { const [c, id] = k.split('-').reverse(), o = COLORED.find(x => x.id === id); return (o ? o.he + ' ' : '') + COLORS[c].he; };
  const he = (g, k) => g === 'numbers' ? String(k) : g === 'colors' ? colored(k) : (g === 'burger' ? TOPPINGS : FOODS).find(x => x.id === k).he;

  function summary(now = Date.now()) {
    const since = t => log.filter(g => g.at >= t), midnight = new Date(now).setHours(0, 0, 0, 0), secs = a => sum(a, g => g.s);
    const games = Object.keys(NAMES).map(g => {
      const a = log.filter(x => x.g === g), full = a.filter(x => x.f);
      return { name: NAMES[g], level: g === 'burger' ? '–' : level(g) + 1, // every burger order is equally hard
        played: a.length, finished: full.length, average: full.length ? secs(full) / full.length : null, ...mistakes(a) };
    });
    const weeks = Array.from({ length: 6 }, (_, w) => ({ name: ['Last 7 days', 'Week before'][w] || `${w} weeks ago`, ...mistakes(log.filter(g => g.at > now - (w + 1) * 7 * DAY && g.at <= now - w * 7 * DAY)) })).filter(w => w.all);
    const mixed = {}, note = (g, text) => { const k = g + text; (mixed[k] ??= { game: NAMES[g], text, n: 0 }).n++; };
    for (const { g, r } of since(now - 30 * DAY)) for (const [asked, wrong] of r) for (const w of wrong) {
      if (g !== 'burger') note(g, `asked for ${bdi(he(g, asked))}, gave ${bdi(he(g, w))}`);
      else { w.extra.forEach(k => note(g, `added ${bdi(he(g, k))} without being asked`)); w.missing.forEach(k => note(g, `forgot ${bdi(he(g, k))}`)); }
    }
    return { today: secs(since(midnight)), week: secs(since(now - 7 * DAY)), total: secs(log), games, weeks, mixed: Object.values(mixed).sort((a, b) => b.n - a.n).slice(0, 8), first: log[0]?.at };
  }
  const bdi = t => `<bdi>${t}</bdi>`;
  const pct = m => m.all ? `${m.pct}%` : '–';

  function html() {
    if (!log.length) return '<p>Nothing yet. Playtime and mistakes will show up here after the next game.</p>';
    const s = summary();
    return `<dl class="tiles">${[['Today', s.today], ['Last 7 days', s.week], ['Total', s.total]].map(([k, v]) => `<div><dt>${k}</dt><dd>${time(v)}</dd></div>`).join('')}</dl>
      <table><thead><tr><th>Game</th><th>Level</th><th>Played</th><th>Finished</th><th>Average length</th><th>Mistakes</th></tr></thead><tbody>${s.games.map(g => `<tr><th>${g.name}</th><td>${g.level}</td><td>${g.played}</td><td>${g.finished}</td><td>${g.average == null ? '–' : time(g.average)}</td><td>${pct(g)}</td></tr>`).join('')}</tbody></table>
      <p>Mistakes: requests she got wrong on the first try. Average length: finished games only. Level, 1 to 4: goes up after two good games in a row, down after a hard one.</p>
      <h3>Mistakes by week</h3>
      <div class="weeks">${s.weeks.map(w => `<span>${w.name}</span><i><b style="width:${w.pct}%"></b></i><span>${w.pct}% <small>${w.wrong} of ${w.all}</small></span>`).join('')}</div>
      <h3>What she mixes up, last 30 days</h3>
      ${s.mixed.length ? `<ul>${s.mixed.map(m => `<li><span>${m.game}: ${m.text}</span><b>${m.n}×</b></li>`).join('')}</ul>` : '<p>No mistakes yet.</p>'}`;
  }
  function text() {
    const s = summary(), plain = t => t.replace(/<\/?bdi>/g, '');
    return [`Playtime: today ${time(s.today)}, last 7 days ${time(s.week)}, total ${time(s.total)}`,
      ...s.games.map(g => `${g.name}: ${g.level === '–' ? '' : `level ${g.level}, `}played ${g.played}, finished ${g.finished}, average ${g.average == null ? '–' : time(g.average)}, mistakes ${pct(g)} (${g.wrong} of ${g.all})`),
      ...s.weeks.map(w => `${w.name}: mistakes ${w.pct}% (${w.wrong} of ${w.all})`),
      ...s.mixed.map(m => `${m.game}: ${plain(m.text)}, ${m.n}×`), '', 'All data: ' + JSON.stringify(log)].join('\n');
  }
  function clear() { log = []; store.set('stats', log); }
  return { begin, answer, level, finish, end, html, text, clear, get empty() { return !log.length; } };
})();
