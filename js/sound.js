// Speech and sound effects.
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('hg-' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('hg-' + k, JSON.stringify(v)); } catch {} },
};
// Buttons answer to the finger itself. The browser's own click can go missing after a drag or a wobbly tap.
function onTap(el, fn) {
  let down = null;
  el.addEventListener('pointerdown', e => { down = e.pointerId; });
  el.addEventListener('pointercancel', () => { down = null; });
  el.addEventListener('pointerup', e => {
    if (down !== e.pointerId) return;
    down = null;
    const r = el.getBoundingClientRect(), m = 30;
    if (e.clientX > r.left - m && e.clientX < r.right + m && e.clientY > r.top - m && e.clientY < r.bottom + m) fn();
  });
  el.addEventListener('click', e => { if (e.detail === 0) fn(); }); // keyboard and VoiceOver
}
const synth = window.speechSynthesis;
const findVoice = () => synth?.getVoices().find(v => /^(he|iw)/i.test(v.lang));
// The Hebrew voice: audio/jessica.js holds one base64 MP3 per sentence. It is played through one <audio> element:
// iPhones play that even with the ringer on silent, unlike Web Audio.
const inTime = (p, ms, what) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(Error(what + ' took too long')), ms))]);
const player = new Audio();
let blessed = false, playing = false, soundNote = 'nothing played yet'; // the note is shown in the parent settings

let speechId = 0, stopSpeech = () => {}, keep = [];

// say('שלום', 'תודה') speaks in order. Always resolves, also when interrupted.
function say(...parts) {
  stopSpeech();
  const id = ++speechId;
  return new Promise(done => {
    let timer;
    const quiet = () => { clearTimeout(timer); player.onended = null; playing = false; };
    stopSpeech = () => { quiet(); player.pause(); synth?.cancel(); done(); };
    const next = async i => {
      if (id !== speechId) return;
      quiet();
      if (i >= parts.length) return done();
      const text = parts[i], clip = (window.VOICE || {})[text];
      let moved = false;
      const go = () => { if (!moved) { moved = true; next(i + 1); } };
      if (clip) {
        try {
          playing = true;
          player.src = 'data:audio/mpeg;base64,' + clip;
          player.onended = go;
          await inTime(player.play(), 2000, 'playback');
          if (id !== speechId) return;
          blessed = true; soundNote = 'recorded voice is playing';
          if (!moved) timer = setTimeout(go, (player.duration || 5) * 1000 + 800); // in case "ended" never comes
          return;
        } catch (e) {
          if (id !== speechId) return;
          quiet(); player.pause();
          soundNote = 'recorded voice failed: ' + (e?.name || '') + ' ' + (e?.message || e);
        }
      }
      deviceVoice(text, go, ms => { timer = setTimeout(go, ms); });
    };
    setTimeout(() => next(0), 60); // Safari swallows speech started right after cancel()
  });
}
function deviceVoice(text, go, limit) {
  const v = findVoice();
  limit(v ? 2500 + text.length * 170 : 900); // Safari sometimes never fires onend
  if (!synth) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'he-IL'; if (v) u.voice = v;
  u.rate = 0.8; u.pitch = 1.15; u.onend = go;
  keep = [u]; // Safari drops utterances nobody holds on to
  try { synth.speak(u); } catch {}
}
function hush() { speechId++; stopSpeech(); }

let ac;
const SILENCE = 'data:audio/wav;base64,' + btoa('RIFF\xb4\x01\0\0WAVEfmt \x10\0\0\0\x01\0\x01\0\x40\x1f\0\0\x40\x1f\0\0\x01\0\x08\0data\x90\x01\0\0' + '\x80'.repeat(400));
// iPhones allow sound only from inside a tap, and stop it again after a call or an app switch: so every tap unlocks.
function unlock() {
  try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume(); } catch {}
  // Once the player has played inside a tap, it may play later by itself.
  if (!blessed && !playing) { player.src = SILENCE; player.play().then(() => { blessed = true; }, () => {}); }
  try { if (synth && !unlock.done) { unlock.done = true; const u = new SpeechSynthesisUtterance(' '); u.volume = 0; synth.speak(u); } } catch {}
}
for (const e of ['pointerup', 'touchend', 'click']) document.addEventListener(e, unlock, { capture: true, passive: true });
function tone(f, at, len, type = 'sine', vol = .16, to = f) {
  if (!ac) return;
  const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len);
}
const fx = {
  pick: () => tone(420, 0, .12, 'sine', .14, 700),
  munch: () => [0, .16, .32].forEach(t => tone(190, t, .1, 'triangle', .3, 90)),
  no: () => tone(300, 0, .28, 'sine', .12, 190),
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .12, .35, 'triangle', .16)),
};
