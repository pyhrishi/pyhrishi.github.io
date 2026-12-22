// The settings and made-up numbers behind the Datahash exchange. No browser code here: the build reads it too.
export const SOURCES = [{ t: 'an online shop', n: 'Online shop', row: ['Shop address', 'myshop.example'] }, { t: 'a store till', n: 'Store till', row: ['Daily sales file', 'till-today.csv'] }, { t: 'a sales team', n: 'Sales team', row: ['Send when a deal is', 'Won'] }];
export const PLACES = [['Meta', '#2f73d8'], ['Google', '#2f9a5f'], ['Snap', '#e0a800']];
export const SENDS = ['the amount', 'the amount and email', 'the amount, email and phone'];
export const NORMAL = [84, 77, 70], CLIENTS = 20000, READS = 24;
const noise = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
// 20,000 clients, 24 readings each. One of them has just slipped away from its own normal.
export function clients(seed) {
  const d = new Float32Array(CLIENTS * READS), odd = Math.floor((.12 + .76 * noise(seed + 1)) * 100) * 200 + Math.floor((.08 + .84 * noise(seed + 2)) * 200); let r = (seed * 7919 + 1) >>> 0; const rand = () => ((r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < CLIENTS; i++) { const base = 52 + rand() * 42, sd = .5 + rand() * 1.4; for (let k = 0; k < READS; k++) d[i * READS + k] = base + (rand() + rand() + rand() - 1.5) * 2 * sd; }
  const base = 76 + noise(seed + 3) * 8; for (let k = 0; k < READS; k++) d[odd * READS + k] = base + (noise(seed + k * 3.1) - .5) * 3 - (k > READS - 4 ? 15 : 0); return { d, odd };
}
export const usual = (d, i) => { let s = 0; for (let k = 0; k < READS - 3; k++) s += d[i * READS + k]; return s / (READS - 3); };
export const latest = (d, i) => (d[i * READS + READS - 1] + d[i * READS + READS - 2] + d[i * READS + READS - 3]) / 3;
// the detector: compare every client with its own past, not with everyone else
export function detect(d) { let worst = -1, top = 0; for (let i = 0; i < CLIENTS; i++) { const m = usual(d, i); let v = 0; for (let k = 0; k < READS - 3; k++) v += (d[i * READS + k] - m) ** 2; const z = (m - latest(d, i)) / Math.max(.6, Math.sqrt(v / (READS - 3))); if (z > top) { top = z; worst = i; } } return { worst, z: top }; }
