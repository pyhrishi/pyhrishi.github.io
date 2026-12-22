// The made-up payments, rules and alerts behind the Zigram game. No browser code here: the build reads it too.
const noise = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const SIGNALS = [['Big amount', '#e08a1e'], ['Late night', '#3b4fa0'], ['New phone', '#1f8fc4'], ['New payee', '#9a4fb8'], ['Rapid fire', '#d9472f']];

/* ---------- 200 made-up payments, 20 of them fraud ---------- */
const WT = [1.0, 1.2, 1.5, 1.3, 1.8], SEED = 2;
export const PAY = Array.from({ length: 200 }, (_, i) => { const fraud = i % 10 === 3, s = [0, 0, 0, 0, 0]; if (fraud) { const n = i === 43 || i === 163 ? 1 : 3 + (noise(i + SEED * 3) > .6 ? 1 : 0); [0, 1, 2, 3, 4].sort((a, b) => noise(i * 7 + a * 13 + SEED) - noise(i * 7 + b * 13 + SEED)).slice(0, n).forEach((k) => (s[k] = 1)); } else { [.20, .15, .17, .26, .05].forEach((p, k) => { if (noise(i * 11.3 + k * 5.7 + SEED * 1.9) < p) s[k] = 1; }); while (s.reduce((a, b) => a + b, 0) > 2) s[s.indexOf(1)] = 0; } return { fraud, s }; });
export const stops = (p, mask, model) => (model ? p.s.reduce((a, v, k) => a + v * WT[k], 0) >= 2.9 : p.s.some((v, k) => v && (mask >> k) & 1));
export const score = (mask, model) => { let c = 0, f = 0; for (const p of PAY) if (stops(p, mask, model)) p.fraud ? c++ : f++; return [c, f]; };
export const GOAL = 16, LIMIT = 20, CLOSEST = Math.min(...Array.from({ length: 32 }, (_, m) => score(m)).filter(([c]) => c >= GOAL).map(([, f]) => f));
export const CASES = [
  { q: '₹49,900 to a new payee at 3:12 in the morning, from a phone never seen before.', ai: 'Likely a stolen account. Three signals agree.', stop: 1, s: [0, 1, 1, 1, 0], r: 'It was stolen. The owner was asleep.' },
  { q: '₹86,000 to a furniture shop on a Saturday. Same phone, same city.', ai: 'Big, but it fits. They paid this shop a deposit last week.', stop: 0, s: [1, 0, 0, 0, 0], r: 'A new sofa. Stopping it would have cost you a customer.' },
  { q: 'Five payments of ₹999 in one minute, to five new payees.', ai: 'Too fast for a person. Looks like a script.', stop: 1, s: [0, 0, 0, 1, 1], r: 'A script, testing stolen cards.' },
  { q: '₹12,000 in Goa. They live in Bengaluru, and the phone is new.', ai: 'Not sure. Two signals, but a new phone and a trip can both be innocent.', stop: 0, s: [0, 0, 1, 0, 0], r: 'A holiday, and a phone bought at the airport. The AI was right to ask.' }];

