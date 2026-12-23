// Name labels that float over a scene. They stay on the screen, step up out of each other's way, and vanish rather than sit half behind a card or the top bar.
const box = document.querySelector('.tags'), GAP = 5, TOP = 68; let taken = [], card = null;

export function label(text, col) { const s = document.createElement('span'); s.textContent = text; s.style.setProperty('--c', col); box.append(s); return s; }

/* once a frame, before the first label: where the card is now */
export function clear(el) { taken = []; card = el.getBoundingClientRect(); }

const hits = (a, b, g = 0) => a[0] < b[1] + g && a[1] > b[0] - g && a[2] < b[3] + g && a[3] > b[2] - g;

/* p is the point the label names. Labels placed first keep their spot, later ones move up. */
export function put(t, on, [x, y]) {
  if (on) {
    const w = t.offsetWidth, h = t.offsetHeight, W = innerWidth, c = [card.left, card.right, card.top, card.bottom], wide = W >= 900, lo = (wide && y > c[2] - 20 && y - h < c[3] ? c[1] : 0) + 10 + w / 2;
    let cx = Math.min(W - 10 - w / 2, Math.max(lo, x)), by = Math.max(TOP + h, y - 10); if (Math.abs(cx - x) > w * .5 + 6 || y < TOP || by - y > h) on = false;
    const at = () => [cx - w / 2, cx + w / 2, by - h, by]; for (let k = 0; on && k < 4; k++) { const o = taken.find((r) => hits(at(), r, GAP)); if (!o) break; by = o[2] - GAP - 1; if (by - h < TOP) on = false; }
    if (on && hits(at(), c, 4)) on = false;
    if (on) { taken.push(at()); t.style.transform = `translate(${(cx - w / 2).toFixed(1)}px,${(by - h).toFixed(1)}px)`; t.style.setProperty('--s', `${(x - cx).toFixed(1)}px`); t.style.setProperty('--l', `${Math.max(0, y - by).toFixed(1)}px`); }
  }
  t.style.opacity = on ? 1 : 0;
}
