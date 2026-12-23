// Small synthesised city sounds. Off until someone turns them on.
let ac = null, on = false, bed = null;
const heard = (t) => dispatchEvent(new CustomEvent('heard', { detail: t })); // captions, for anyone who can't hear them
export const sound = {
  get on() { return on; },
  toggle(v = !on) { on = v; if (on) { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); this.bed(); } else if (bed) { bed.gain.setTargetAtTime(0, ac.currentTime, .1); bed = null; } return on; },
  tone(f, d = .12, type = 'triangle', g = .06, slide = 0, at = 0) {
    if (!on || !ac) return; const t = ac.currentTime + at, o = ac.createOscillator(), a = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
    a.gain.setValueAtTime(.0001, t); a.gain.linearRampToValueAtTime(g, t + .008); a.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(a).connect(ac.destination); o.start(t); o.stop(t + d + .02);
  },
  noise(d = .15, f = 1800, g = .12, at = 0) {
    if (!on || !ac) return; const n = Math.floor(ac.sampleRate * d), b = ac.createBuffer(1, n, ac.sampleRate), c = b.getChannelData(0), t = ac.currentTime + at;
    for (let i = 0; i < n; i++) c[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
    const s = ac.createBufferSource(), q = ac.createBiquadFilter(), a = ac.createGain(); s.buffer = b; q.type = 'bandpass'; q.frequency.value = f; a.gain.value = g; s.connect(q).connect(a).connect(ac.destination); s.start(t);
  },
  // a far-off street: filtered noise, very quiet
  bed() { const n = ac.sampleRate * 3, b = ac.createBuffer(1, n, ac.sampleRate), c = b.getChannelData(0); let v = 0; for (let i = 0; i < n; i++) { v = v * .985 + (Math.random() * 2 - 1) * .03; c[i] = v * Math.min(1, i / 9000, (n - i) / 9000); } const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.loop = true; g.gain.value = 0; g.gain.setTargetAtTime(.16, ac.currentTime, .8); s.connect(g).connect(ac.destination); s.start(); bed = g; },
  tick() { this.tone(880, .05); }, yes() { heard('a happy chime'); this.tone(784, .1); this.tone(1175, .16, 'triangle', .05, 0, .07); }, bad() { heard('a low buzz'); this.tone(220, .3, 'triangle', .08, 140); },
  honk(kind) { heard({ auto: 'an auto beeps twice', bus: 'a bus honks', car: 'a car honks', scooter: 'a scooter beeps' }[kind] || 'a horn'); const f = { auto: [560, 590], bus: [233, 277], car: [415, 520], scooter: [740, 760] }[kind] || [440, 550]; for (const at of kind === 'auto' ? [0, .16] : [0]) f.forEach((x) => this.tone(x, kind === 'bus' ? .5 : .13, 'square', .025, 0, at)); },
  chime() { heard('the clock tower chimes'); [659, 523, 587, 392].forEach((f, i) => this.tone(f, .5, 'sine', .07, 0, i * .22)); }, lift() { heard('the lift goes ding'); this.tone(988, .5, 'sine', .07); this.tone(784, .7, 'sine', .06, 0, .22); },
  pop() { heard('a soft pop'); this.tone(170, .13, 'sine', .22, 70); }, doors() { heard('doors roll open'); for (let i = 0; i < 5; i++) this.noise(.09, 900 + i * 160, .16, i * .07); }, boom() { heard('a firework bursts'); this.tone(95, .5, 'sine', .22, 38); this.noise(.8, 2400, .10, .02); },
};
