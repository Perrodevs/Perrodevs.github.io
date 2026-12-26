import { pen, randomizer } from './pen.js';

// Paints the still landscape and returns what the animation needs to know about it.
export function scene(a, mode) {
  let W = a.width,
    H = a.height,
    c = a.getContext('2d'),
    { r, line, oval, grad } = pen(c),
    rnd = randomizer();
  if (mode === 'teal') {
    r(0, 0, W, H, '#008580');
    return null;
  }
  const stars = [];
  const night = mode === 'night',
    hy = Math.floor(H * 0.64),
    sx = Math.round(W * 0.731),
    sy = Math.round(H * 0.515),
    R = Math.round(Math.min(W * 0.104, H * 0.102));
  r(
    0,
    0,
    W,
    hy,
    grad(
      0,
      hy,
      night ? ['#090925', '#191955', '#323085', '#67468e', '#f29291'] : ['#251551', '#482391', '#8051bd', '#ca67be', '#ff888e', '#ffa373', '#ffcd83'],
    ),
  );
  let glow = c.createRadialGradient(sx, sy, 0, sx, sy, H * 0.4);
  glow.addColorStop(0, night ? '#b2daff88' : '#fff389e6');
  glow.addColorStop(1, '#ff747400');
  r(0, 0, W, hy, glow);
  for (let i = 0; i < W * 0.47; i++) {
    let x = rnd() * W,
      y = rnd() ** 1.5 * hy * 0.72;
    c.globalAlpha = rnd() * 0.8 + 0.2;
    r(x, y, 1, 1, 'white');
    stars.push([Math.round(x), Math.round(y)]);
    if (i % 27 === 0) {
      r(x - 1, y, 3, 1, '#ffe9f9');
      r(x, y - 2, 1, 5, '#ffe9f9');
    }
  }
  c.globalAlpha = 1;
  for (let i = -R; i <= R; i++) {
    let k = Math.round(Math.sqrt(R * R - i * i));
    if (i > R * 0.23 && i % 6 === 0 && !night) continue;
    r(sx - k, sy + i, k * 2, 1, grad(sy - R, sy + R, night ? ['white', '#b3ddff'] : ['#ffffdd', '#fff998', '#ffce70']));
  }
  function cloud(x, y, w, h, base, edge) {
    let bumps = Array.from({ length: 12 }, () => [rnd() * w, 0.12 + rnd() * 0.25, rnd() * 0.8 + 0.2]);
    for (let j = 0; j < w; j++) {
      let m = 0;
      for (let [a, b, d] of bumps) m = Math.max(m, d * (1 - ((j - a) / (w * b)) ** 2));
      let t = Math.floor(h * m * Math.sin((Math.PI * j) / w) ** 0.55 + rnd() * 1.2);
      if (t > 0) {
        r(x + j, y - t, 1, t, base);
        r(x + j, y, 1, 1, edge);
      }
    }
    for (let j = 0; j < 7; j++) r(x + w * (rnd() - 0.16), y + rnd() * 5, w * rnd() * 0.53, 1, j % 2 ? edge : base);
  }
  for (let i = 0; i < 26; i++) {
    let x = rnd() * W - W * 0.14,
      y = hy * (0.27 + rnd() * 0.66),
      w = (0.04 + rnd() * 0.29) * W;
    if (x < sx + R && x + w > sx - R && y > sy - R * 1.4) w = sx - R * 0.78 - x;
    if (w > 9) {
      c.globalAlpha = 0.45 + rnd() * 0.42;
      cloud(x, y, w, H * 0.042 * rnd() + 2, night ? '#453379' : y < hy * 0.57 ? '#8948ac' : '#e16ca1', night ? '#9e729f' : '#ffb094');
    }
  }
  c.globalAlpha = 1;
  for (let i = 0; i < 35; i++) {
    let y = hy - rnd() * H * 0.16;
    r(rnd() * W, y, rnd() * W * 0.1 + 3, 1, night ? '#ef99bd77' : '#fff6ae99');
  }
  r(0, hy, W, H - hy, grad(hy, H, night ? ['#885993', '#353071', '#151036'] : ['#f17fa1', '#ac5ab0', '#56449a', '#2f2768', '#1d1742']));
  for (let i = 0; i < W * 3; i++) {
    let x = rnd() * W,
      y = rnd() * (H - hy),
      t = y / (H - hy);
    c.globalAlpha = rnd() * 0.46;
    r(x, hy + y, 2 + rnd() * (6 + 26 * t), 1 + t * rnd(), i % 2 ? '#25145d' : '#ff91cb');
  }
  for (let i = 0; i < 710; i++) {
    let t = rnd(),
      y = hy + t * (H - hy),
      x = sx + (rnd() + rnd() - 1) * (R * 1.55 + 55 * t);
    c.globalAlpha = (1 - t) * rnd() + 0.16;
    r(x - 3, y, 1 + rnd() * (9 + t * 10), 1, Math.abs(x - sx) < R * (1 - t) && rnd() > 0.19 ? (night ? '#ccdaff' : '#fff99d') : '#ff9287');
  }
  c.globalAlpha = 1;
  const sea = c.getImageData(0, hy, W, H - hy).data;
  function ridge(points, col, rough = 1, trees = 0) {
    let b = 0;
    for (let i = 1; i < points.length; i++) {
      let [X, Y] = points[i - 1],
        [U, V] = points[i];
      for (let x = Math.round(X * W); x < Math.round(U * W); x++) {
        b = b * 0.86 + (rnd() - 0.5) * rough;
        let y = Math.round((Y + ((V - Y) * (x / W - X)) / (U - X)) * H + b);
        r(x, y, 1, H - y, col);
        if (trees && rnd() < 0.24) pine(x, y + 2, trees * (0.2 + rnd()), col);
      }
    }
  }
  function pine(x, y, h, col) {
    h = Math.round(h);
    r(x, y - h, Math.max(1, h / 32), h + 2, col);
    for (let i = 2; i < h * 0.91; i++) {
      let w = (i * 0.19 + 1) * (0.58 + 0.42 * ((i % 8) / 8)) * (0.72 + 0.5 * rnd());
      r(x - w, y - h + i, w * 2, 1, col);
      if (h > 30) line(x - w, y - h + i, x, y - h + i - w * 0.45, col);
    }
  }
  for (let j = 0; j < 3; j++) {
    let low = hy + Math.round(j * H * 0.035);
    c.save();
    c.beginPath();
    c.rect(0, 0, W, low);
    c.clip();
    let pts = [
      [0, 0.38 + j * 0.065],
      [0.18, 0.49 + j * 0.035],
      [0.29, 0.438 + j * 0.063],
      [0.42, 0.53 + j * 0.04],
      [0.49, 0.495 + j * 0.06],
      [0.55, 0.552 + j * 0.05],
      [0.585, 0.53 + j * 0.05],
      [0.63, 0.59 + j * 0.056],
      [0.65, 0.575 + j * 0.065],
      [0.72, 0.65 + j * 0.05],
      [0.77, 0.612 + j * 0.069],
      [0.82, 0.59 + j * 0.082],
      [0.88, 0.5 + j * 0.086],
      [0.94, 0.53 + j * 0.06],
      [1, 0.405 + j * 0.08],
    ];
    ridge(pts, night ? ['#543d80', '#322660', '#201c47'][j] : ['#ab5696', '#71428e', '#47317a'][j], 2, j === 2 ? 6 : 0);
    c.restore();
  }
  const ink = '#171538',
    dark = '#0e0d27';
  function headland(pts, bottom, col, size) {
    c.save();
    c.beginPath();
    c.rect(0, 0, W, bottom * H);
    c.clip();
    ridge(pts, col, 2.1, size);
    c.restore();
  }
  headland(
    [
      [0, 0.47],
      [0.22, 0.56],
      [0.39, 0.69],
      [0.59, 0.74],
      [0.64, 0.78],
    ],
    0.758,
    '#2f245e',
    11,
  );
  headland(
    [
      [0.775, 0.81],
      [0.8, 0.751],
      [0.83, 0.724],
      [0.85, 0.645],
      [0.88, 0.61],
      [0.915, 0.613],
      [0.96, 0.579],
      [1, 0.58],
    ],
    0.784,
    ink,
    6,
  );
  let lx = Math.round(W * 0.887),
    ly = Math.round(H * 0.611),
    h = Math.round(H * 0.12);
  c.save();
  c.translate(lx, ly);
  let u = h / 42;
  c.scale(u, u);
  for (let j = 0; j < 34; j++) {
    let w = 4 + Math.floor(j / 11);
    r(-w, -33 + j, w * 2, 1, ink);
    r(-w, -33 + j, w, 1, j > 11 && j < 20 ? '#b54b66' : '#ffbf91');
    r(-w + 3, -33 + j, 3, 1, j > 11 && j < 20 ? '#713458' : '#a76884');
  }
  r(-7, -34, 14, 2, dark);
  r(-5, -40, 10, 6, dark);
  r(-4, -39, 7, 4, '#ffdf6c');
  r(-3, -39, 3, 4, 'white');
  for (let j = 0; j < 5; j++) r(-j - 1, j - 45, 2 * j + 2, 1, ink);
  r(0, -49, 1, 6, ink);
  r(-2, -27, 2, 4, ink);
  r(-2, -10, 2, 4, ink);
  r(4, -9, 17, 11, ink);
  for (let i = 0; i < 6; i++) r(9 - i, -15 + i, 8 + i * 2, 1, dark);
  r(8, -7, 3, 3, '#ffad68');
  r(14, -7, 3, 3, '#ffd875');
  c.restore();
  for (let j = 0; j < 20; j++) pine(W * (0.946 + rnd() * 0.054), H * 0.62, H * rnd() * 0.146, ink);
  ridge(
    [
      [0, 0.66],
      [0.12, 0.78],
      [0.19, 0.805],
      [0.29, 0.894],
      [0.39, 0.905],
      [0.475, 0.985],
      [0.58, 1.08],
    ],
    ink,
    2,
    12,
  );
  ridge(
    [
      [0, 0.73],
      [0.14, 0.86],
      [0.27, 0.93],
      [0.44, 1.05],
    ],
    dark,
    2,
    17,
  );
  ridge(
    [
      [0.65, 1.05],
      [0.79, 0.955],
      [0.88, 0.913],
      [0.94, 0.84],
      [1, 0.83],
    ],
    dark,
    2.4,
    9,
  );
  for (let i = 0; i < 60; i++) {
    let x = rnd() ** 2 * 0.35;
    pine(W * x, H * (0.88 + x * 0.55), H * (0.5 - x) * (0.16 + rnd() * 0.76), dark);
  }
  for (let i = 0; i < 30; i++) {
    let x = rnd() * 0.17;
    pine(W * (1 - x), H * (0.92 + x * 0.86), H * (0.23 - x) * (0.25 + rnd()), dark);
  }
  // Water is whatever still looks like it did before the land was painted.
  const after = c.getImageData(0, hy, W, H - hy).data,
    water = new Uint8Array(W * (H - hy));
  for (let i = 0; i < water.length; i++)
    water[i] = sea[i * 4] === after[i * 4] && sea[i * 4 + 1] === after[i * 4 + 1] && sea[i * 4 + 2] === after[i * 4 + 2] ? 1 : 0;
  const sky = c.getImageData(0, 0, W, hy).data;
  return { W, H, hy, sx, R, night, water, lamp: { x: lx, y: ly - (37 * h) / 42, u: h / 42 }, stars: stars.filter(([x, y]) => sky[(y * W + x) * 4 + 1] > 150) };
}
