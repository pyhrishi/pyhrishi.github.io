// The made-up bids, readers and trace behind the Media.net tower. No browser code here: the build reads it too.
export const BRANDS = ['Mangoes', 'Umbrellas', 'Kites', 'Coffee'];
const noise = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const SLOW = 6, READERS = 1000;
// the share of readers who haven't scrolled past yet, t from 0 to 1 second
export const stay = (t) => 1 - .56 * Math.pow(Math.max(0, Math.min(1, t)), 1.6);
export const top = (bids, t) => bids.reduce((a, b) => (b.at <= t && b.price > a.price ? b : a), { price: 0, who: -1, at: 0 });
export const worth = (bids, t) => Math.round(top(bids, t).price * stay(t));
export const best = (bids) => bids.reduce((a, b) => (worth(bids, b.at) > a.v ? { v: worth(bids, b.at), at: b.at } : a), { v: 0, at: 0 });
// a round is only used if the answer isn't obvious: a high bid comes in late, after too many readers have gone
export function round(seed) {
  for (let s = seed; ; s += 17.3) {
    const bids = Array.from({ length: 6 }, (_, i) => ({ at: .07 + i * .155 + noise(s + i) * .10, price: Math.round((40 + i * 24 + noise(s + i * 3.7) * 95) / 5) * 5, who: Math.floor(noise(s + i * 9.1) * 4) }));
    for (let i = 1; i < 6; i++) if (bids[i].who === bids[i - 1].who) bids[i].who = (bids[i].who + 1) % 4;
    const b = best(bids), last = top(bids, 1); if (b.at > .3 && b.at < .8 && last.at > b.at && worth(bids, last.at) < b.v * .95 && worth(bids, bids[0].at) < b.v * .6) return bids;
  }
}
// one slow ad, step by step, in milliseconds. "after" is the step it has to wait for
export const STEPS = [['Ask for an ad', 60, -1, '#3aa6dd'], ['Read the page', 180, 0, '#3fae8a'], ['Collect bids', 300, 1, '#e9a93a'], ['Save the log', 640, 0, '#8d79c9'], ['Draw the ad', 260, 2, '#f0795b']], GOAL = 600;
export const spans = (fix) => { const out = []; STEPS.forEach(([, ms, after], i) => { const len = fix.has(i) ? ms / 2 : ms, from = after < 0 ? 0 : out[after].from + out[after].len; out.push({ from, len }); }); return out; };
export const total = (sp) => sp[4].from + sp[4].len;
