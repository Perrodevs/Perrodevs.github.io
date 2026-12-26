// Tiny drawing kit: every picture in RetroOS is made of these rectangles.
export function canvas(w, h) {
  const a = document.createElement('canvas');
  a.width = w;
  a.height = h;
  return a;
}
export function pen(c) {
  const r = (x, y, w, h, col) => {
    c.fillStyle = col;
    c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };
  const line = (x, y, X, Y, col, s = 1) => {
    const n = Math.max(Math.abs(X - x), Math.abs(Y - y), 1);
    for (let i = 0; i <= n; i++) r(x + (i * (X - x)) / n, y + (i * (Y - y)) / n, s, s, col);
  };
  const oval = (x, y, w, h, col) => {
    for (let i = -h; i <= h; i++) {
      let k = Math.round(w * Math.sqrt(1 - (i * i) / (h * h)));
      r(x - k, y + i, 2 * k + 1, 1, col);
    }
  };
  const grad = (a, b, cols) => {
    let g = c.createLinearGradient(0, a, 0, b);
    cols.forEach((col, i) => g.addColorStop(i / (cols.length - 1), col));
    return g;
  };
  return { r, line, oval, grad };
}

// Always the same "random" numbers, so the landscape never changes shape.
export function randomizer() {
  let n = 121;
  return () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296;
}
