// Small synthesised sounds. Off until someone turns them on.
let ac = null, on = false;
export const sound = {
  get on() { return on; },
  toggle(v = !on) { on = v; if (on) { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } return on; },
  tone(f, d = .12, type = 'square', g = .05, slide = 0) {
    if (!on || !ac) return; const t = ac.currentTime, o = ac.createOscillator(), a = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
    a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(a).connect(ac.destination); o.start(t); o.stop(t + d);
  },
  noise(d = .15, f = 1800, g = .12) {
    if (!on || !ac) return; const n = Math.floor(ac.sampleRate * d), b = ac.createBuffer(1, n, ac.sampleRate), c = b.getChannelData(0);
    for (let i = 0; i < n; i++) c[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = ac.createBufferSource(), q = ac.createBiquadFilter(), a = ac.createGain(); s.buffer = b; q.type = 'bandpass'; q.frequency.value = f; a.gain.value = g; s.connect(q).connect(a).connect(ac.destination); s.start();
  },
  light() { this.tone(620, .14); }, go() { this.tone(1240, .45, 'square', .06); }, bad() { this.tone(180, .4, 'sawtooth', .06, 90); },
  tick() { this.tone(900, .03, 'triangle', .05); }, gun() { this.noise(.13, 2600, .16); }, kick() { this.tone(170, .13, 'sine', .22, 70); },
  pass() { this.tone(190, .7, 'sawtooth', .035, 95); }, yes() { this.tone(780, .08, 'triangle', .08); },
};
