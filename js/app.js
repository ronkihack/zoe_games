// The dashboard. To add a game: one more entry in GAMES with its own play().
{
  const $ = id => document.getElementById(id);
  const GAMES = [
    { title: 'אוכל', pic: 'bear', hint: food('apple') + food('carrot'), invite: `${CHILD}, בואי נאכיל את הדוב!`, play: invite => Feed.start('words', 'bear', invite) },
    { title: 'צבעים', pic: 'bunny', hint: ['red', 'yellow', 'blue'].map(c => food('popsicle', c)).join(''), invite: `${CHILD}, בואי נאכיל את הארנב!`, play: invite => Feed.start('colors', 'bunny', invite) },
    { title: 'מספרים', pic: 'monkey', hint: '<b>1</b><b>2</b><b>3</b>', invite: `${CHILD}, בואי נאכיל את הקוף!`, play: invite => Feed.start('numbers', 'monkey', invite) },
    { title: 'המבורגר', pic: 'lion', hint: food('burger'), invite: BURGER.invite, play: invite => Burger.start(invite) },
  ];
  let playing = null;

  // All four places are there from the start, so changing between them never flashes.
  $('scene').innerHTML = PLACES.map(p => `<i style="background-image:url(art/place-${p}.webp)"></i>`).join('');
  $('gear').innerHTML = ICON.gear; $('back').innerHTML = $('done').innerHTML = ICON.home; $('again').innerHTML = ICON.again;
  $('cards').innerHTML = GAMES.map(g => `<button class="card ${g.pic}"><span class="pic">${animal(g.pic)}</span><span class="hints">${g.hint}</span><strong>${g.title}</strong></button>`).join('');

  function home() { Feed.stop(); Burger.stop(); Stage.stop(); playing = null; document.body.dataset.scene = ''; $('game').hidden = true; $('home').hidden = false; }
  // Fetch the other paintings while she looks at the dashboard.
  [...new Set([...FOODS, ...COUNTED, ...TOPPINGS].map(f => f.art || f.id)), 'bun', 'cloth', 'plate', 'plate-blue', 'plate-gold',
    ...Object.keys(LAYER).map(l => 'layer-' + l), ...COLORED.flatMap(o => o.colors.map(c => `${o.id}-${c}`))].forEach(n => { new Image().src = `art/${n}.webp`; });
  // The game opens at once; sound never holds it up.
  [...$('cards').children].forEach((b, i) => onTap(b, () => {
    unlock(); fx.pick(); playing = GAMES[i];
    $('home').hidden = true; $('game').hidden = false; playing.play(playing.invite);
  }));
  onTap($('back'), home); onTap($('done'), home);
  onTap($('hello'), () => { unlock(); say(`שלום, ${CHILD}!`); });
  onTap($('again'), () => playing?.play());

  // Parent settings
  const status = () => { $('sound').textContent = `Sound: ${soundNote}. Effects: ${ac ? ac.state : 'off'}.`; };
  onTap($('gear'), () => { unlock(); status(); $('parents').hidden = false; });
  onTap($('close'), () => { hush(); $('parents').hidden = true; });
  onTap($('test'), () => {
    unlock(); $('sound').textContent = 'Sound: starting...';
    setTimeout(status, 1200); setTimeout(status, 5000);
    say(`שלום, ${CHILD}! אני רוצה תפוח`);
  });

  document.addEventListener('contextmenu', e => e.preventDefault());
  document.addEventListener('gesturestart', e => e.preventDefault());
  document.addEventListener('visibilitychange', () => { if (document.hidden) hush(); });
}
