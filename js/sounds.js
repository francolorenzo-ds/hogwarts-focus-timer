// The bell and the background sounds, all generated with the Web Audio API.
'use strict';

// Browsers allow sound only after a click, so the audio is prepared on Start.
function wakeAudio() {
  try {
    // On an iPhone this lets the sounds play even when the ring switch is off.
    if (navigator.audioSession) navigator.audioSession.type = S.scene === 'off' ? 'ambient' : 'playback';
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    audio.resume().catch(() => {});
  } catch {}
}
function bell() {
  if (!audio) return;
  for (let i = 0; i < 3; i++)
    for (const [f, v] of [
      [880, 0.25],
      [1320, 0.12],
      [2217, 0.05],
    ]) {
      const o = audio.createOscillator(),
        g = audio.createGain(),
        t = audio.currentTime + i * 0.7;
      o.frequency.value = f;
      g.gain.setValueAtTime(v, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.2);
      o.connect(g).connect(audio.destination);
      o.start(t);
      o.stop(t + 1.2);
    }
}

// ---- Dungeon sounds, made in the browser from filtered noise ----
let scene = null,
  previewUntil = 0;
function noise(brown) {
  const rate = audio.sampleRate,
    n = rate * 5,
    fade = rate,
    raw = new Float32Array(n + fade);
  let last = 0;
  for (let i = 0; i < raw.length; i++) {
    const w = Math.random() * 2 - 1;
    raw[i] = brown ? (last = (last + 0.02 * w) / 1.02) * 3.5 : w;
  }
  const buffer = audio.createBuffer(1, n, rate),
    out = buffer.getChannelData(0);
  // Blend the end into the start so the loop has no click.
  for (let i = 0; i < n; i++)
    out[i] = i < fade ? raw[i] * Math.sqrt(i / fade) + raw[n + i] * Math.sqrt(1 - i / fade) : raw[i];
  return buffer;
}
function openScene(name) {
  const main = audio.createGain(),
    timers = new Set(),
    sources = [];
  main.gain.value = 0;
  main.connect(audio.destination);
  const loop = (brown, type, freq, level) => {
    const src = audio.createBufferSource(),
      f = audio.createBiquadFilter(),
      g = audio.createGain();
    src.buffer = noise(brown);
    src.loop = true;
    f.type = type;
    f.frequency.value = freq;
    g.gain.value = level;
    src.connect(f).connect(g).connect(main);
    src.start();
    sources.push(src);
    return g;
  };
  const wave = (gain, hz, depth) => {
    const o = audio.createOscillator(),
      g = audio.createGain();
    o.frequency.value = hz;
    g.gain.value = depth;
    o.connect(g).connect(gain.gain);
    o.start();
    sources.push(o);
  };
  const often = (min, max, play) => {
    const t = setTimeout(
      () => {
        timers.delete(t);
        if (audio.state === 'running') play(audio.currentTime);
        often(min, max, play);
      },
      min + Math.random() * (max - min),
    );
    timers.add(t);
  };
  if (name === 'lake') {
    wave(loop(true, 'lowpass', 420, 1.1), 0.09, 0.35);
    wave(loop(true, 'bandpass', 700, 0.5), 0.06, 0.25);
    const bubble = (t) => {
      const o = audio.createOscillator(),
        g = audio.createGain(),
        f = 240 + Math.random() * 420,
        d = 0.07 + Math.random() * 0.1;
      o.frequency.setValueAtTime(f, t);
      o.frequency.exponentialRampToValueAtTime(f * 2.3, t + d);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.05 + Math.random() * 0.08, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g).connect(main);
      o.start(t);
      o.stop(t + d + 0.02);
    };
    often(500, 3200, (t) => {
      for (let i = 0, n = 1 + Math.random() * 5; i < n; i++) bubble(t + i * (0.07 + Math.random() * 0.09));
    });
  } else if (name === 'rain') {
    wave(loop(false, 'highpass', 2600, 0.1), 0.07, 0.03);
    loop(false, 'bandpass', 900, 0.13);
    loop(true, 'lowpass', 300, 0.3);
    often(18000, 50000, (t) => {
      const src = audio.createBufferSource(),
        f = audio.createBiquadFilter(),
        g = audio.createGain();
      src.buffer = noise(true);
      f.type = 'lowpass';
      f.frequency.value = 130;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(1.6, t + 0.5);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 4.8);
      src.connect(f).connect(g).connect(main);
      src.start(t);
      src.stop(t + 4.9);
    });
  } else {
    wave(loop(true, 'lowpass', 240, 1), 0.35, 0.25);
    wave(loop(true, 'bandpass', 500, 0.5), 0.8, 0.15);
    const snap = noise(false);
    often(40, 420, (t) => {
      const src = audio.createBufferSource(),
        f = audio.createBiquadFilter(),
        g = audio.createGain(),
        d = 0.01 + Math.random() * 0.04;
      src.buffer = snap;
      f.type = 'bandpass';
      f.frequency.value = 1200 + Math.random() * 3500;
      f.Q.value = 1.5;
      g.gain.setValueAtTime(0.1 + Math.random() ** 3 * 0.7, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      src.connect(f).connect(g).connect(main);
      src.start(t, Math.random() * 4);
      src.stop(t + d + 0.01);
    });
  }
  return {
    name,
    main,
    close() {
      timers.forEach(clearTimeout);
      timers.clear();
      main.gain.setTargetAtTime(0, audio.currentTime, 0.3);
      setTimeout(() => {
        sources.forEach((x) => x.stop());
        main.disconnect();
      }, 1800);
    },
  };
}
// Sounds play while a focus session runs, and for a moment when one is chosen.
function ambience() {
  const want = S.scene !== 'off' && ((S.running && S.mode === 'focus') || Date.now() < previewUntil) ? S.scene : null;
  if (scene && scene.name !== want) {
    scene.close();
    scene = null;
  }
  if (!want || !audio) return;
  if (!scene) scene = openScene(want);
  scene.main.gain.setTargetAtTime((S.vol / 100) ** 1.5 * 0.9, audio.currentTime, 0.5);
}
function renderSounds() {
  document.querySelectorAll('#sounds button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.s === S.scene));
  $('volRow').hidden = S.scene === 'off';
  if ($('vol') !== document.activeElement) $('vol').value = S.vol;
  ambience();
}
