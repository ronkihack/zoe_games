// The dashboard. To add a game: one more entry in GAMES with its own play().
{
  const $ = id => document.getElementById(id);
  const GAMES = [
    { id: 'words', title: 'אוכל', pic: 'bear', hint: food('apple') + food('carrot'), invite: `${CHILD}, בואי נאכיל את הדוב!`, play: invite => Feed.start('words', 'bear', invite) },
    { id: 'colors', title: 'צבעים', pic: 'bunny', hint: ['red', 'yellow', 'blue'].map(c => food('popsicle', c)).join(''), invite: `${CHILD}, בואי נאכיל את הארנב!`, play: invite => Feed.start('colors', 'bunny', invite) },
    { id: 'numbers', title: 'מספרים', pic: 'monkey', hint: '<b>1</b><b>2</b><b>3</b>', invite: `${CHILD}, בואי נאכיל את הקוף!`, play: invite => Feed.start('numbers', 'monkey', invite) },
    { id: 'burger', title: 'המבורגר', pic: 'lion', hint: food('burger'), invite: BURGER.invite, play: invite => Burger.start(invite) },
  ];
  let playing = null;

  $('scene').innerHTML = SCENE;
  $('gear').innerHTML = ICON.gear; $('back').innerHTML = $('done').innerHTML = ICON.home;
  $('cards').innerHTML = GAMES.map(g => `<button class="card ${g.pic}"><span class="pic">${animal(g.pic)}</span><span class="hints">${g.hint}</span><strong>${g.title}</strong></button>`).join('');

  function home() { Stats.end(); Feed.stop(); Burger.stop(); Stage.stop(); playing = null; document.body.dataset.scene = ''; $('game').hidden = true; $('home').hidden = false; }
  // Fetch the other paintings while she looks at the dashboard.
  [...new Set([...FOODS, ...COUNTED, ...TOPPINGS].map(f => f.art || f.id)), 'bun', 'cloth', 'moon', 'stars', 'plate', 'plate-blue', 'plate-gold',
    ...Object.keys(LAYER).map(l => 'layer-' + l), ...COLORED.flatMap(o => o.colors.map(c => `${o.id}-${c}`))].forEach(n => { new Image().src = `art/${n}.webp`; });
  // The game opens at once; sound never holds it up.
  [...$('cards').children].forEach((b, i) => onTap(b, () => {
    unlock(); fx.pick(); playing = GAMES[i];
    $('home').hidden = true; $('game').hidden = false; Stats.begin(playing.id); playing.play(playing.invite);
  }));
  onTap($('back'), home); onTap($('done'), home);
  onTap($('hello'), () => { unlock(); say(`שלום, ${CHILD}!`); });

  // Parent settings
  const status = () => { $('sound').textContent = `Sound: ${soundNote}. Effects: ${ac ? ac.state : 'off'}.`; };
  onTap($('gear'), () => { unlock(); status(); stats(); $('parents').hidden = false; $('parents').firstElementChild.scrollTop = 0; });
  onTap($('close'), () => { hush(); $('parents').hidden = true; });
  onTap($('test'), () => {
    unlock(); $('sound').textContent = 'Sound: starting...';
    setTimeout(status, 1200); setTimeout(status, 5000);
    say(`שלום, ${CHILD}! אני רוצה תפוח`);
  });

  // Statistics
  let sure = 0;
  function stats() {
    sure = 0; $('stats').innerHTML = Stats.html(); $('data').hidden = Stats.empty;
    $('copy').textContent = 'Copy'; $('erase').textContent = 'Erase statistics';
  }
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch {}
    const t = document.createElement('textarea'); t.value = text; t.style.cssText = 'position:fixed;top:0;opacity:0;user-select:text;-webkit-user-select:text';
    document.body.append(t); t.focus(); t.setSelectionRange(0, text.length);
    try { return document.execCommand('copy'); } catch { return false; } finally { t.remove(); }
  }
  onTap($('copy'), async () => { $('copy').textContent = await copy(Stats.text()) ? 'Copied' : 'Copying is blocked here'; });
  onTap($('erase'), () => { // asks once more, for four seconds
    if (Date.now() - sure < 4000) { Stats.clear(); return stats(); }
    sure = Date.now(); $('erase').textContent = 'Tap again to erase';
    setTimeout(() => { if (Date.now() - sure >= 4000) $('erase').textContent = 'Erase statistics'; }, 4100);
  });
  navigator.storage?.persist?.().catch(() => {}); // asks the browser not to clean the statistics away

  document.addEventListener('contextmenu', e => e.preventDefault());
  document.addEventListener('gesturestart', e => e.preventDefault());
  document.addEventListener('visibilitychange', () => { if (document.hidden) hush(); });
}
