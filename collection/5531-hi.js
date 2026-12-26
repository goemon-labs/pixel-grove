window.pixelBatch("5531-hi",[
function(){
const quoll_hi = (() => {
  const SIZE = 164, N = 48, TAU = Math.PI * 2, AREA = SIZE * SIZE;
  const VIEW = [2.217,-3.224,-0.602];
  const Z = VIEW[0], OX = VIEW[1], OY = VIEW[2];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(AREA);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v / 16 - 0.47) * 0.062);
  const mats = [null];
  const post = [];
  const stills = {};
  const cache = [];

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function mat(list, tex, bv, sp) {
    const src = list.split(" ").map(rgb), ramp = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      let c = 0;
      for (let s = 0; s < 24; s += 8) c |= Math.round(((src[k] >>> s) & 255) * (1 - t) + ((src[k + 1] >>> s) & 255) * t) << s;
      ramp[i] = (c | 0xff000000) >>> 0;
    }
    mats.push({ ramp, tex: TEX[tex] || null, bv: bv === undefined ? 0.13 : bv, sp: sp || 0 });
    return mats.length - 1;
  }
  function tone(m, v, x, y) {
    let k = ((v + BAYER[(y & 3) * 4 + (x & 3)]) * 23 + 0.5) | 0;
    k = k < 0 ? 0 : k > 23 ? 23 : k;
    return mats[m].ramp[k];
  }

  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const fract = (v) => v - Math.floor(v);
  const TEX = {
    wood: (x, y) => (noise(x * 0.16, y * 1.5) - 0.5) * 0.26 + (fract(y * 0.62 + noise(x * 0.11, y * 0.25) * 2.4) < 0.16 ? -0.13 : 0),
    woodv: (x, y) => (noise(x * 1.5, y * 0.16) - 0.5) * 0.26 + (fract(x * 0.62 + noise(x * 0.25, y * 0.11) * 2.4) < 0.16 ? -0.13 : 0),
    metal: (x, y) => Math.sin((x - y * 0.45) * 0.62) * 0.09 + (noise(x * 2.6, y * 0.22) - 0.5) * 0.1,
    stone: (x, y) => {
      const h = hash(Math.floor(x * 2.2), Math.floor(y * 2.2));
      return (noise(x * 0.55, y * 0.55) - 0.5) * 0.24 + (h > 0.9 ? 0.13 : h < 0.09 ? -0.15 : 0);
    },
    cloth: (x, y) => (fract((x + y) * 1.1) < 0.34 ? 0.06 : fract((x - y) * 1.1) < 0.3 ? -0.06 : 0),
    soft: (x, y) => (noise(x * 0.42, y * 0.42) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 1.7 + y * 0.5, y * 0.55) - 0.5) * 0.28,
    grain: (x, y) => (hash(Math.floor(x * 2.3), Math.floor(y * 2.3)) - 0.5) * 0.09
  };

  function layer() {
    return { M: new Uint8Array(AREA), V: new Float32Array(AREA), x0: SIZE, y0: SIZE, x1: -1, y1: -1 };
  }
  const scratch = layer();
  let cur = null;
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.M.fill(0, y * SIZE + L.x0, y * SIZE + L.x1 + 1);
    L.x0 = L.y0 = SIZE;
    L.x1 = L.y1 = -1;
  }
  function darken(c, k) {
    return (0xff000000 | ((30 + ((c >>> 16) & 255) * k) << 16) | ((14 + ((c >>> 8) & 255) * k * 0.9) << 8) | (24 + (c & 255) * k)) >>> 0;
  }
  function comp(L, dx, dy, edge) {
    if (L.x1 < 0) return;
    const M = L.M, V = L.V;
    const ya = Math.max(1, L.y0 + dy - 1), yb = Math.min(SIZE - 2, L.y1 + dy + 1);
    const xa = Math.max(1, L.x0 + dx - 1), xb = Math.min(SIZE - 2, L.x1 + dx + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * SIZE + x, j = (y - dy) * SIZE + x - dx;
        const m = M[j];
        if (m) {
          let v = V[j];
          const bv = mats[m].bv;
          if (bv) {
            if (!M[j - 2 * SIZE - 1] || !M[j - SIZE - 2]) v += bv;
            else if (!M[j + 2 * SIZE + 1] || !M[j + SIZE + 2]) v -= bv * 1.25;
          }
          fb[i] = tone(m, v, x, y);
        } else if (edge && fb[i] && (M[j - 1] || M[j + 1] || M[j - SIZE] || M[j + SIZE])) {
          fb[i] = darken(fb[i], 0.22);
        }
      }
    }
  }
  function part(draw, dx, dy) {
    wipe(scratch);
    cur = scratch;
    draw();
    cur = null;
    comp(scratch, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), true);
  }
  function still(id, draw, dx, dy) {
    let L = stills[id];
    if (!L) {
      L = stills[id] = layer();
      const prev = cur;
      cur = L;
      draw();
      cur = prev;
    }
    comp(L, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), true);
  }

  function set(x, y, m, v) {
    const i = y * SIZE + x;
    if (cur) {
      cur.M[i] = m;
      cur.V[i] = v;
      if (x < cur.x0) cur.x0 = x;
      if (x > cur.x1) cur.x1 = x;
      if (y < cur.y0) cur.y0 = y;
      if (y > cur.y1) cur.y1 = y;
    } else fb[i] = tone(m, v, x, y);
  }
  const PX = (lx) => (lx - OX) * Z - 0.5;
  const PY = (ly) => (ly - OY) * Z - 0.5;
  function A(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(PX(x0))), xb = Math.min(SIZE - 3, Math.ceil(PX(x1)));
    const ya = Math.max(2, Math.floor(PY(y0))), yb = Math.min(SIZE - 3, Math.ceil(PY(y1)));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z + OY;
      for (let x = xa; x <= xb; x++) {
        const r = fn((x + 0.5) / Z + OX, ly, x, y);
        if (r) {
          const m = r | 0;
          set(x, y, m, (r - m) * 1.002);
        }
      }
    }
  }
  const enc = (m, v) => m + (v < 0.002 ? 0.002 : v > 0.997 ? 0.997 : v) * 0.998;
  const light = (nx, ny, nz) => {
    const d = -0.46 * nx - 0.56 * ny + 0.69 * nz;
    return d < 0 ? 0.1 : 0.1 + d * 0.82;
  };
  function E(m, cx, cy, rx, ry, add) {
    const a = add || 0, t = mats[m].tex, sp = mats[m].sp;
    A(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      let v = light(nx, ny, Math.sqrt(1 - d)) + a;
      if (sp && v > 0.86) v += sp;
      if (t) v += t(x, y);
      return enc(m, v);
    });
  }
  function Ef(m, cx, cy, rx, ry, v) {
    A(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      return nx * nx + ny * ny > 1 ? 0 : enc(m, v);
    });
  }
  function C(m, x0, y0, x1, y1, r0, r1, add) {
    const a = add || 0, t = mats[m].tex, sp = mats[m].sp;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    A(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / l2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const px = x - x0 - k * dx, py = y - y0 - k * dy, r = r0 + (r1 - r0) * k, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      let v = light(px / r, py / r, Math.sqrt(Math.max(0, 1 - d2 / (r * r)))) + a;
      if (sp && v > 0.86) v += sp;
      if (t) v += t(x, y);
      return enc(m, v);
    });
  }
  function L(m, x0, y0, x1, y1, w, v) {
    const r = Math.max(w / 2, 0.55 / Z), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    A(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / l2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const px = x - x0 - k * dx, py = y - y0 - k * dy;
      return px * px + py * py > r * r ? 0 : enc(m, v);
    });
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function P(m, p, add) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    const a = 0.56 + (add || 0), t = mats[m].tex;
    A(x0, y0, x1, y1, (x, y) => {
      if (!inPoly(p, x, y)) return 0;
      let v = a - ((x - x0) / (x1 - x0 || 1) - 0.5) * 0.24 - ((y - y0) / (y1 - y0 || 1) - 0.5) * 0.3;
      if (t) v += t(x, y);
      return enc(m, v);
    });
  }
  function B(m, x, y, w, h, add) {
    P(m, [[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], add);
  }
  function Bf(m, x, y, w, h, v) {
    A(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (px, py) => (px >= x - 0.5 && px < x + w - 0.5 && py >= y - 0.5 && py < y + h - 0.5 ? enc(m, v) : 0));
  }
  function RB(m, x, y, w, h, r, add) {
    const a = 0.56 + (add || 0), t = mats[m].tex;
    const cx = x + w / 2 - 0.5, cy = y + h / 2 - 0.5;
    A(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (px, py) => {
      const qx = Math.abs(px - cx) - (w / 2 - r), qy = Math.abs(py - cy) - (h / 2 - r);
      if (Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) > r) return 0;
      let v = a - (px - cx) / w * 0.22 - (py - cy) / h * 0.3;
      if (t) v += t(px, py);
      return enc(m, v);
    });
  }
  function CY(m, x, y, w, h, add) {
    const a = add || 0, t = mats[m].tex, x0 = x - 0.5;
    A(x0, y - 0.5, x0 + w, y + h - 0.5, (px, py) => {
      const n = (px - x0) / w * 2 - 1;
      if (n < -1 || n > 1 || py < y - 0.5 || py >= y + h - 0.5) return 0;
      let v = light(n * 0.95, 0.05, Math.sqrt(Math.max(0, 1 - n * n * 0.9))) + a;
      if (t) v += t(px, py);
      return enc(m, v);
    });
  }

  function dot(x, y, c, s) {
    post.push([0, x, y, rgb(c), s || 1]);
  }
  function spark(x, y, r, c, c2) {
    post.push([1, x, y, rgb(c), r, rgb(c2 || "#ffffff")]);
  }
  function pix(x, y, c) {
    if (x > 1 && y > 1 && x < SIZE - 2 && y < SIZE - 2) out[y * SIZE + x] = c;
  }
  function flushPost() {
    for (const p of post) {
      const x = Math.round(PX(p[1])), y = Math.round(PY(p[2]));
      if (p[0] === 0) {
        const n = Math.max(1, Math.round(p[4] * Z * 0.75)), o = n >> 1;
        for (let j = 0; j < n; j++) {
          for (let i = 0; i < n; i++) if (n < 3 || (i !== 0 && i !== n - 1) || (j !== 0 && j !== n - 1)) pix(x - o + i, y - o + j, p[3]);
        }
        continue;
      }
      const len = Math.round((p[4] + 0.4) * Z), c = p[3], w = p[5];
      for (let k = 1; k <= len; k++) {
        const col = k <= len * 0.45 ? w : c;
        pix(x - k, y, col); pix(x + k, y, col); pix(x, y - k, col); pix(x, y + k, col);
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) pix(x + i, y + j, w);
      if (len > 3) { pix(x - 2, y - 2, c); pix(x + 2, y - 2, c); pix(x - 2, y + 2, c); pix(x + 2, y + 2, c); }
    }
  }
  function finish() {
    out.fill(0);
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x, c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - SIZE] || fb[i - 1] || fb[i + 1] || fb[i + SIZE];
        if (n) out[i] = darken(n, 0.16);
      }
    }
    flushPost();
  }

  const fur = mat("#1e100e #3a2220 #5c3628 #80502f #a8713f #cf9a5e #ecc48c", "fur", 0.1);
  const cream = mat("#8a6a55 #c9a889 #f0dcc0 #fff8ea #ffffff", "fur", 0.07);
  const pink = mat("#7a2c44 #b84e66 #d8637a #ff9aac #ffd0d8", null, 0.12);
  const eye = mat("#0c0610 #251728 #4a2c3c #8a5a58", null, 0.1);
  const white = mat("#c9b8a8 #fff8ea #ffffff", null, 0);
  const bark = mat("#2a1a14 #4a3024 #74503a #9c7250 #c49a70", "wood", 0.18);
  const leafm = mat("#14361e #2f6b3a #53a04c #8fd06a #c8f09a", "soft", 0.14);
  function spot(x, y, r) {
    Ef(fur, x + 0.45, y + 0.5, r * 1.05, r * 0.85, 0.82);
    Ef(cream, x, y, r, r * 0.8, 0.8);
    Ef(cream, x - r * 0.2, y - r * 0.25, r * 0.5, r * 0.4, 0.99);
  }
  function leaf(x, y, dx, dy) {
    part(() => {
      C(leafm, x, y, x + dx * 0.5, y + dy * 0.5, 0.8, 2.5);
      C(leafm, x + dx * 0.5, y + dy * 0.5, x + dx, y + dy, 2.5, 0.3);
      L(leafm, x, y, x + dx * 0.85, y + dy * 0.85, 0.45, 0.85);
      for (let k = 0.3; k < 0.8; k += 0.22) {
        L(leafm, x + dx * k, y + dy * k, x + dx * (k + 0.14) - dy * 0.2, y + dy * (k + 0.14) + dx * 0.2, 0.4, 0.68);
        L(leafm, x + dx * k, y + dy * k, x + dx * (k + 0.14) + dy * 0.2, y + dy * (k + 0.14) - dx * 0.2, 0.4, 0.35);
      }
    });
  }
  function scene(f) {
    const ph = f * TAU / N;
    const wag = Math.sin(ph * 2);
    const tail = (k) => [22 - Math.sin(k * 2.2) * 14 + wag * k * k * 2, 40 - k * 27 + wag * k * 1.5];
    part(() => {
      let px = 22, py = 40;
      for (let i = 1; i <= 16; i++) {
        const k = i / 16;
        const [x, y] = tail(k);
        C(fur, px, py, x, y, 3.3 + Math.sin(k * 3) * 1.6, 3.3 + Math.sin(k * 3 + 0.3) * 1.2, -0.08);
        px = x; py = y;
      }
      for (let i = 1; i <= 15; i++) {
        const [x, y] = tail(i / 16);
        L(fur, x - 2.6, y - 0.4, x - 3.8, y - 2.6, 0.45, 0.66);
        L(fur, x + 1.6, y + 0.6, x + 3.2, y - 1.6, 0.45, 0.2);
        if (i % 4 === 2) spot(x, y, 1);
      }
    });
    part(() => { C(fur, 21, 44, 19, 51, 3.1, 2.2, -0.24); C(fur, 41, 45, 45, 51, 2.7, 2, -0.24); });
    part(() => {
      const br = Math.sin(ph) * 0.6;
      E(fur, 33, 40, 16.4, 10.8 + br, -0.02);
      C(cream, 26, 47, 40, 47, 2.8, 2.8, -0.14);
      spot(22, 36, 1.7); spot(30, 33, 1.8); spot(38, 36, 1.3); spot(27, 41, 1.2);
      spot(35, 41, 1.7); spot(19, 41.6, 1.1); spot(42, 42, 1.1); spot(25, 33, 0.9); spot(33, 37.4, 0.9); spot(23, 45, 0.9);
      for (let i = 0; i < 9; i++) L(cream, 26 + i * 1.7, 45.6, 25 + i * 1.7, 47.6, 0.4, 0.62);
    });
    part(() => { C(fur, 27, 45, 29, 52, 3.7, 2.4, 0.04); C(pink, 29, 52.2, 33, 52.2, 1.7, 1.4); });
    part(() => { C(fur, 44, 42, 50, 51, 3.1, 2.2, 0.04); C(pink, 50, 52, 53.4, 52, 1.7, 1.4); });
    for (const x of [30.4, 32, 33.4, 51.4, 53, 54]) dot(x, 53.6, "#fff8ea", 0.45);
    const tw = f % 12 < 6 ? 0 : -1;
    const ear = f % 24 >= 20 ? 1 : 0;
    part(() => { E(fur, 41, 19 + ear, 4.2, 6.2, -0.14); E(pink, 41.5, 20 + ear, 2.2, 4.2, -0.12); });
    part(() => {
      E(fur, 47, 30, 10.8, 10.2, 0.02);
      P(fur, [[50, 24], [57, 28.4], [62.4, 32 + tw], [61, 35.2 + tw], [50, 39]], 0.12);
      P(cream, [[47, 34.6], [53, 36], [60.6, 34.8 + tw], [52, 40.4], [46, 39.2]], 0.06);
      L(cream, 48, 39, 53, 38.6, 0.5, 0.3);
      spot(41, 27, 1.2); spot(45, 22.8, 1.6); spot(39.4, 33, 1);
      L(fur, 49, 25, 54.6, 25.8, 0.8, 0.14);
      for (let i = 0; i < 6; i++) L(cream, 41 + i * 1.6, 37.6 + Math.sin(i) * 0.5, 38.6 + i * 1.6, 40.4, 0.45, 0.45);
    });
    part(() => { E(fur, 52, 20 - ear, 4.2, 6.2, 0.04); E(pink, 52, 21 - ear, 2.2, 4.2, -0.02); L(cream, 51, 23.6 - ear, 52.2, 20 - ear, 0.5, 0.6); });
    part(() => { E(pink, 61.4, 32.5 + tw, 2.7, 2.5, 0.08); Ef(pink, 62.4, 33.2 + tw, 0.6, 0.6, 0.05); Ef(white, 60.6, 31.6 + tw, 0.6, 0.5, 1); });
    const bl = f % 48;
    if (bl === 30 || bl === 31) L(eye, 48.6, 29, 53.6, 29.4, 0.9, 0.15);
    else {
      E(eye, 51, 28.5, 3, 3.2, -0.1);
      Ef(eye, 51.4, 29.8, 1.9, 1.3, 0.7);
      Ef(eye, 51.2, 28.4, 1.7, 2, 0.05);
      Ef(white, 50.2, 27.2, 1, 1, 1);
      Ef(white, 52.4, 30, 0.5, 0.5, 0.6);
    }
    L(eye, 54.6, 37.4 + tw, 59.4, 36 + tw, 0.55, 0.3);
    for (const [y0, x1, y1] of [[35, 65, 33.4], [36.2, 65.4, 37.4], [37, 63, 40.6]]) L(cream, 57, y0 + tw * 0.4, x1, y1 + tw, 0.4, 0.75);
    for (const [x, y] of [[57, 34.4], [58.4, 35], [57.6, 36]]) dot(x, y, "#3a2220", 0.45);
    still("branch", () => {
      C(bark, 5, 56, 62, 55, 3.1, 2.7);
      C(bark, 16, 57, 11, 62, 1.7, 1);
      for (const x of [13, 37, 50]) { Ef(bark, x, 56, 1.8, 1.1, 0.14); Ef(bark, x, 55.8, 0.9, 0.5, 0.5); }
      L(bark, 7, 54, 60, 53.4, 0.5, 0.86);
      Ef(bark, 5.4, 56, 1.6, 2.7, 0.75); Ef(bark, 5.4, 56, 0.7, 1.3, 0.4);
    });
    leaf(57, 56, 5, 7);
    leaf(55, 57, -3, 7.4);
    leaf(11, 61, -5.4, 2);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    if (cache[t]) out.set(cache[t]);
    else {
      fb.fill(0);
      post.length = 0;
      scene(t);
      finish();
      cache[t] = out.slice();
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return quoll_hi;
},
function(){
const dialysis_machine_hi = (() => {
  const SIZE = 164, N = 48, TAU = Math.PI * 2, AREA = SIZE * SIZE;
  const VIEW = [2.307,-1.014,-2.807];
  const Z = VIEW[0], OX = VIEW[1], OY = VIEW[2];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(AREA);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v / 16 - 0.47) * 0.062);
  const mats = [null];
  const post = [];
  const stills = {};
  const cache = [];

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function mat(list, tex, bv, sp) {
    const src = list.split(" ").map(rgb), ramp = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      let c = 0;
      for (let s = 0; s < 24; s += 8) c |= Math.round(((src[k] >>> s) & 255) * (1 - t) + ((src[k + 1] >>> s) & 255) * t) << s;
      ramp[i] = (c | 0xff000000) >>> 0;
    }
    mats.push({ ramp, tex: TEX[tex] || null, bv: bv === undefined ? 0.13 : bv, sp: sp || 0 });
    return mats.length - 1;
  }
  function tone(m, v, x, y) {
    let k = ((v + BAYER[(y & 3) * 4 + (x & 3)]) * 23 + 0.5) | 0;
    k = k < 0 ? 0 : k > 23 ? 23 : k;
    return mats[m].ramp[k];
  }

  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const fract = (v) => v - Math.floor(v);
  const TEX = {
    wood: (x, y) => (noise(x * 0.16, y * 1.5) - 0.5) * 0.26 + (fract(y * 0.62 + noise(x * 0.11, y * 0.25) * 2.4) < 0.16 ? -0.13 : 0),
    woodv: (x, y) => (noise(x * 1.5, y * 0.16) - 0.5) * 0.26 + (fract(x * 0.62 + noise(x * 0.25, y * 0.11) * 2.4) < 0.16 ? -0.13 : 0),
    metal: (x, y) => Math.sin((x - y * 0.45) * 0.62) * 0.09 + (noise(x * 2.6, y * 0.22) - 0.5) * 0.1,
    stone: (x, y) => {
      const h = hash(Math.floor(x * 2.2), Math.floor(y * 2.2));
      return (noise(x * 0.55, y * 0.55) - 0.5) * 0.24 + (h > 0.9 ? 0.13 : h < 0.09 ? -0.15 : 0);
    },
    cloth: (x, y) => (fract((x + y) * 1.1) < 0.34 ? 0.06 : fract((x - y) * 1.1) < 0.3 ? -0.06 : 0),
    soft: (x, y) => (noise(x * 0.42, y * 0.42) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 1.7 + y * 0.5, y * 0.55) - 0.5) * 0.28,
    grain: (x, y) => (hash(Math.floor(x * 2.3), Math.floor(y * 2.3)) - 0.5) * 0.09
  };

  function layer() {
    return { M: new Uint8Array(AREA), V: new Float32Array(AREA), x0: SIZE, y0: SIZE, x1: -1, y1: -1 };
  }
  const scratch = layer();
  let cur = null;
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.M.fill(0, y * SIZE + L.x0, y * SIZE + L.x1 + 1);
    L.x0 = L.y0 = SIZE;
    L.x1 = L.y1 = -1;
  }
  function darken(c, k) {
    return (0xff000000 | ((30 + ((c >>> 16) & 255) * k) << 16) | ((14 + ((c >>> 8) & 255) * k * 0.9) << 8) | (24 + (c & 255) * k)) >>> 0;
  }
  function comp(L, dx, dy, edge) {
    if (L.x1 < 0) return;
    const M = L.M, V = L.V;
    const ya = Math.max(1, L.y0 + dy - 1), yb = Math.min(SIZE - 2, L.y1 + dy + 1);
    const xa = Math.max(1, L.x0 + dx - 1), xb = Math.min(SIZE - 2, L.x1 + dx + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * SIZE + x, j = (y - dy) * SIZE + x - dx;
        const m = M[j];
        if (m) {
          let v = V[j];
          const bv = mats[m].bv;
          if (bv) {
            if (!M[j - 2 * SIZE - 1] || !M[j - SIZE - 2]) v += bv;
            else if (!M[j + 2 * SIZE + 1] || !M[j + SIZE + 2]) v -= bv * 1.25;
          }
          fb[i] = tone(m, v, x, y);
        } else if (edge && fb[i] && (M[j - 1] || M[j + 1] || M[j - SIZE] || M[j + SIZE])) {
          fb[i] = darken(fb[i], 0.22);
        }
      }
    }
  }
  function part(draw, dx, dy) {
    wipe(scratch);
    cur = scratch;
    draw();
    cur = null;
    comp(scratch, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), true);
  }
  function still(id, draw, dx, dy) {
    let L = stills[id];
    if (!L) {
      L = stills[id] = layer();
      const prev = cur;
      cur = L;
      draw();
      cur = prev;
    }
    comp(L, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), true);
  }

  function set(x, y, m, v) {
    const i = y * SIZE + x;
    if (cur) {
      cur.M[i] = m;
      cur.V[i] = v;
      if (x < cur.x0) cur.x0 = x;
      if (x > cur.x1) cur.x1 = x;
      if (y < cur.y0) cur.y0 = y;
      if (y > cur.y1) cur.y1 = y;
    } else fb[i] = tone(m, v, x, y);
  }
  const PX = (lx) => (lx - OX) * Z - 0.5;
  const PY = (ly) => (ly - OY) * Z - 0.5;
  function A(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(PX(x0))), xb = Math.min(SIZE - 3, Math.ceil(PX(x1)));
    const ya = Math.max(2, Math.floor(PY(y0))), yb = Math.min(SIZE - 3, Math.ceil(PY(y1)));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z + OY;
      for (let x = xa; x <= xb; x++) {
        const r = fn((x + 0.5) / Z + OX, ly, x, y);
        if (r) {
          const m = r | 0;
          set(x, y, m, (r - m) * 1.002);
        }
      }
    }
  }
  const enc = (m, v) => m + (v < 0.002 ? 0.002 : v > 0.997 ? 0.997 : v) * 0.998;
  const light = (nx, ny, nz) => {
    const d = -0.46 * nx - 0.56 * ny + 0.69 * nz;
    return d < 0 ? 0.1 : 0.1 + d * 0.82;
  };
  function E(m, cx, cy, rx, ry, add) {
    const a = add || 0, t = mats[m].tex, sp = mats[m].sp;
    A(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      let v = light(nx, ny, Math.sqrt(1 - d)) + a;
      if (sp && v > 0.86) v += sp;
      if (t) v += t(x, y);
      return enc(m, v);
    });
  }
  function Ef(m, cx, cy, rx, ry, v) {
    A(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      return nx * nx + ny * ny > 1 ? 0 : enc(m, v);
    });
  }
  function C(m, x0, y0, x1, y1, r0, r1, add) {
    const a = add || 0, t = mats[m].tex, sp = mats[m].sp;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    A(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / l2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const px = x - x0 - k * dx, py = y - y0 - k * dy, r = r0 + (r1 - r0) * k, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      let v = light(px / r, py / r, Math.sqrt(Math.max(0, 1 - d2 / (r * r)))) + a;
      if (sp && v > 0.86) v += sp;
      if (t) v += t(x, y);
      return enc(m, v);
    });
  }
  function L(m, x0, y0, x1, y1, w, v) {
    const r = Math.max(w / 2, 0.55 / Z), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    A(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / l2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const px = x - x0 - k * dx, py = y - y0 - k * dy;
      return px * px + py * py > r * r ? 0 : enc(m, v);
    });
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function P(m, p, add) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    const a = 0.56 + (add || 0), t = mats[m].tex;
    A(x0, y0, x1, y1, (x, y) => {
      if (!inPoly(p, x, y)) return 0;
      let v = a - ((x - x0) / (x1 - x0 || 1) - 0.5) * 0.24 - ((y - y0) / (y1 - y0 || 1) - 0.5) * 0.3;
      if (t) v += t(x, y);
      return enc(m, v);
    });
  }
  function B(m, x, y, w, h, add) {
    P(m, [[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], add);
  }
  function Bf(m, x, y, w, h, v) {
    A(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (px, py) => (px >= x - 0.5 && px < x + w - 0.5 && py >= y - 0.5 && py < y + h - 0.5 ? enc(m, v) : 0));
  }
  function RB(m, x, y, w, h, r, add) {
    const a = 0.56 + (add || 0), t = mats[m].tex;
    const cx = x + w / 2 - 0.5, cy = y + h / 2 - 0.5;
    A(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (px, py) => {
      const qx = Math.abs(px - cx) - (w / 2 - r), qy = Math.abs(py - cy) - (h / 2 - r);
      if (Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) > r) return 0;
      let v = a - (px - cx) / w * 0.22 - (py - cy) / h * 0.3;
      if (t) v += t(px, py);
      return enc(m, v);
    });
  }
  function CY(m, x, y, w, h, add) {
    const a = add || 0, t = mats[m].tex, x0 = x - 0.5;
    A(x0, y - 0.5, x0 + w, y + h - 0.5, (px, py) => {
      const n = (px - x0) / w * 2 - 1;
      if (n < -1 || n > 1 || py < y - 0.5 || py >= y + h - 0.5) return 0;
      let v = light(n * 0.95, 0.05, Math.sqrt(Math.max(0, 1 - n * n * 0.9))) + a;
      if (t) v += t(px, py);
      return enc(m, v);
    });
  }

  function dot(x, y, c, s) {
    post.push([0, x, y, rgb(c), s || 1]);
  }
  function spark(x, y, r, c, c2) {
    post.push([1, x, y, rgb(c), r, rgb(c2 || "#ffffff")]);
  }
  function pix(x, y, c) {
    if (x > 1 && y > 1 && x < SIZE - 2 && y < SIZE - 2) out[y * SIZE + x] = c;
  }
  function flushPost() {
    for (const p of post) {
      const x = Math.round(PX(p[1])), y = Math.round(PY(p[2]));
      if (p[0] === 0) {
        const n = Math.max(1, Math.round(p[4] * Z * 0.75)), o = n >> 1;
        for (let j = 0; j < n; j++) {
          for (let i = 0; i < n; i++) if (n < 3 || (i !== 0 && i !== n - 1) || (j !== 0 && j !== n - 1)) pix(x - o + i, y - o + j, p[3]);
        }
        continue;
      }
      const len = Math.round((p[4] + 0.4) * Z), c = p[3], w = p[5];
      for (let k = 1; k <= len; k++) {
        const col = k <= len * 0.45 ? w : c;
        pix(x - k, y, col); pix(x + k, y, col); pix(x, y - k, col); pix(x, y + k, col);
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) pix(x + i, y + j, w);
      if (len > 3) { pix(x - 2, y - 2, c); pix(x + 2, y - 2, c); pix(x - 2, y + 2, c); pix(x + 2, y + 2, c); }
    }
  }
  function finish() {
    out.fill(0);
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x, c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - SIZE] || fb[i - 1] || fb[i + 1] || fb[i + SIZE];
        if (n) out[i] = darken(n, 0.16);
      }
    }
    flushPost();
  }

  const body = mat("#3c4462 #6c7492 #98a2bc #c3cbdc #e6ebf4 #f8faff #ffffff", "grain", 0.15);
  const dark = mat("#161a2a #2e3448 #4a5268 #6c7492 #98a2bc", "metal", 0.14);
  const screen = mat("#081a26 #123040 #1c4458 #2c6078", null, 0.05);
  const green = mat("#0c3a20 #1d6a40 #2fd06a #b6ffc8 #ffffff", null, 0.12);
  const blood = mat("#4a0414 #8c1226 #d22a3a #ff6a62 #ffc0b8", null, 0.08, 0.2);
  const glass = mat("#4d7a9c #8ab8d8 #bfe8ff #e8f8ff #ffffff", null, 0.1);
  const amber = mat("#8a5a08 #c4880c #ffc83c #ffe890", null, 0.14);
  const blue = mat("#1a4a80 #4d9fd0 #bfe8ff", null, 0.14);
  function tube(p, f) {
    const pts = [];
    for (let i = 0; i < p.length - 1; i++) {
      const [x0, y0] = p[i], [x1, y1] = p[i + 1];
      const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 0.9);
      for (let k = 0; k < n; k++) pts.push([x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n]);
    }
    pts.push(p[p.length - 1]);
    part(() => {
      for (let i = 0; i < pts.length - 1; i++) C(blood, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 1.7, 1.7, -0.06);
    });
    pts.forEach(([x, y], i) => {
      const m = (((i - f) % 8) + 8) % 8;
      if (m < 3) Ef(blood, x - 0.3, y - 0.3, 0.9, 0.9, m === 0 ? 0.95 : 0.72);
      if (m === 5 || m === 6) Ef(blood, x, y, 1, 1, 0.16);
      if (m === 0) dot(x - 0.6, y - 0.6, "#ffe8e4", 0.45);
    });
  }
  function scene(f) {
    const ph = f * TAU / N;
    still("cab", () => {
      for (const x of [20, 44]) { E(dark, x, 60, 3.2, 3.2); Ef(body, x, 60, 1.2, 1.2, 0.5); }
      RB(body, 15, 53.6, 35, 4.6, 1.2, -0.14);
      RB(body, 15, 7, 34, 46, 3, 0.16);
      Bf(body, 45.4, 9, 3.4, 42, 0.56);
      Bf(body, 16, 8, 1, 43, 0.97); Bf(body, 17, 8, 28, 0.8, 0.99);
      Bf(body, 17, 26.6, 29, 0.6, 0.38); Bf(body, 17, 27.2, 29, 0.6, 0.98);
      for (let y = 47; y < 51; y += 1.3) Bf(body, 38, y, 7, 0.55, 0.28);
      for (const [x, y] of [[17, 9], [46, 9], [17, 50], [46, 50]]) Ef(body, x, y, 0.8, 0.8, 0.3);
      RB(dark, 18.4, 9.4, 27.2, 15.4, 1.6, -0.06);
      Bf(screen, 19.4, 10.4, 25.2, 13.4, 0.3);
      for (let x = 23; x < 44; x += 4) Bf(screen, x, 10.4, 0.45, 13.4, 0.62);
      for (let y = 13; y < 24; y += 4) Bf(screen, 19.4, y, 25.2, 0.45, 0.62);
      Bf(body, 19, 29, 7, 1.4, 0.45);
    });
    let last = 17;
    for (let x = 21; x <= 42; x += 0.5) {
      const m = (Math.floor(x) + f) % 12;
      const y = m === 4 ? 13.4 : m === 5 ? 20 : m === 6 ? 15 : 17;
      L(green, x - 0.5, last, x, y, 0.55, x > 39 ? 0.82 : 0.56);
      last = y;
    }
    Bf(blue, 21, 22, 6, 1, 0.5);
    for (let i = 0; i < 4 + (f % 24) / 4; i += 1.5) Bf(amber, 30 + i, 22, 1, 1, 0.7);
    L(glass, 20.4, 13, 23.4, 10.8, 0.6, 0.85);
    still("pump", () => {
      E(body, 28, 39, 10.2, 10.2, -0.02);
      E(body, 28, 39, 8.8, 8.8, 0.18);
      E(dark, 28, 39, 7.6, 7.6, -0.2);
    });
    for (let i = 0; i < 36; i++) {
      const a = Math.PI * 0.75 + i / 36 * Math.PI * 1.5, b = a + Math.PI * 1.5 / 36;
      const lit = (((i - f) % 8) + 8) % 8 < 3;
      C(blood, 28 + Math.cos(a) * 6, 39 + Math.sin(a) * 6, 28 + Math.cos(b) * 6, 39 + Math.sin(b) * 6, 1.15, 1.15, lit ? 0.18 : -0.08);
    }
    part(() => {
      const a = ph * 3;
      const ax = Math.cos(a) * 4.5, ay = Math.sin(a) * 4.5;
      C(body, 28 - ax, 39 - ay, 28 + ax, 39 + ay, 1.5, 1.5, 0.08);
      for (const s of [-1, 1]) {
        E(body, 28 + ax * s, 39 + ay * s, 2.3, 2.3, 0.05);
        Ef(dark, 28 + ax * s, 39 + ay * s, 0.8, 0.8, 0.4);
      }
      E(dark, 28, 39, 2, 2, 0.1);
      Ef(body, 27.5, 38.5, 0.6, 0.6, 1);
    });
    tube([[22, 44], [20, 49], [13, 49], [10, 44], [10, 32], [13, 29], [16, 30]], f);
    tube([[34, 44], [37, 49], [50, 49], [55, 45]], f);
    tube([[55, 20], [55, 9], [52, 4], [45, 4], [42, 7]], f);
    still("filter", () => {
      CY(glass, 52, 22, 8, 22, 0.05);
      CY(blood, 53.8, 24.6, 4.4, 17, -0.04);
      CY(body, 51, 18, 10, 5, 0); CY(blood, 51, 20, 10, 2, 0);
      CY(body, 51, 43, 10, 5, 0); CY(blood, 51, 44, 10, 2, 0);
      Bf(glass, 52.6, 23, 1, 20, 0.99);
      for (let y = 27; y < 41; y += 3) Bf(glass, 58, y, 1.6, 0.5, 0.35);
    });
    for (let y = 25; y < 41; y += 0.9) {
      if ((y + f) % 6 < 2) dot(55.4 + (Math.floor(y) % 2), y, "#ffc0b8", 0.6);
    }
    const on = f % 12 < 6;
    part(() => { Ef(dark, 42, 33, 3.4, 3.4, 0.4); E(green, 42, 33, 2.6, 2.6, on ? 0.2 : -0.4); if (on) Ef(green, 41.2, 32.2, 0.8, 0.8, 1); });
    if (on) for (let i = 0; i < 8; i++) dot(42 + Math.cos(i * TAU / 8) * 4.6, 33 + Math.sin(i * TAU / 8) * 4.6, i % 2 ? "#2fd06a" : "#b6ffc8", 0.55);
    part(() => { RB(amber, 39.6, 38.6, 4.8, 3.6, 0.8, 0.05); RB(blue, 39.6, 43.4, 4.8, 3.6, 0.8, f % 24 < 12 ? 0 : 0.24); });
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    if (cache[t]) out.set(cache[t]);
    else {
      fb.fill(0);
      post.length = 0;
      scene(t);
      finish();
      cache[t] = out.slice();
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return dialysis_machine_hi;
},
function(){
const siphon_demo_hi = (() => {
  const SIZE = 164, N = 48, TAU = Math.PI * 2, AREA = SIZE * SIZE;
  const VIEW = [2.235,-2.661,-5.283];
  const Z = VIEW[0], OX = VIEW[1], OY = VIEW[2];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(AREA);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v / 16 - 0.47) * 0.062);
  const mats = [null];
  const post = [];
  const stills = {};
  const cache = [];

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function mat(list, tex, bv, sp) {
    const src = list.split(" ").map(rgb), ramp = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      let c = 0;
      for (let s = 0; s < 24; s += 8) c |= Math.round(((src[k] >>> s) & 255) * (1 - t) + ((src[k + 1] >>> s) & 255) * t) << s;
      ramp[i] = (c | 0xff000000) >>> 0;
    }
    mats.push({ ramp, tex: TEX[tex] || null, bv: bv === undefined ? 0.13 : bv, sp: sp || 0 });
    return mats.length - 1;
  }
  function tone(m, v, x, y) {
    let k = ((v + BAYER[(y & 3) * 4 + (x & 3)]) * 23 + 0.5) | 0;
    k = k < 0 ? 0 : k > 23 ? 23 : k;
    return mats[m].ramp[k];
  }

  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const fract = (v) => v - Math.floor(v);
  const TEX = {
    wood: (x, y) => (noise(x * 0.16, y * 1.5) - 0.5) * 0.26 + (fract(y * 0.62 + noise(x * 0.11, y * 0.25) * 2.4) < 0.16 ? -0.13 : 0),
    woodv: (x, y) => (noise(x * 1.5, y * 0.16) - 0.5) * 0.26 + (fract(x * 0.62 + noise(x * 0.25, y * 0.11) * 2.4) < 0.16 ? -0.13 : 0),
    metal: (x, y) => Math.sin((x - y * 0.45) * 0.62) * 0.09 + (noise(x * 2.6, y * 0.22) - 0.5) * 0.1,
    stone: (x, y) => {
      const h = hash(Math.floor(x * 2.2), Math.floor(y * 2.2));
      return (noise(x * 0.55, y * 0.55) - 0.5) * 0.24 + (h > 0.9 ? 0.13 : h < 0.09 ? -0.15 : 0);
    },
    cloth: (x, y) => (fract((x + y) * 1.1) < 0.34 ? 0.06 : fract((x - y) * 1.1) < 0.3 ? -0.06 : 0),
    soft: (x, y) => (noise(x * 0.42, y * 0.42) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 1.7 + y * 0.5, y * 0.55) - 0.5) * 0.28,
    grain: (x, y) => (hash(Math.floor(x * 2.3), Math.floor(y * 2.3)) - 0.5) * 0.09
  };

  function layer() {
    return { M: new Uint8Array(AREA), V: new Float32Array(AREA), x0: SIZE, y0: SIZE, x1: -1, y1: -1 };
  }
  const scratch = layer();
  let cur = null;
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.M.fill(0, y * SIZE + L.x0, y * SIZE + L.x1 + 1);
    L.x0 = L.y0 = SIZE;
    L.x1 = L.y1 = -1;
  }
  function darken(c, k) {
    return (0xff000000 | ((30 + ((c >>> 16) & 255) * k) << 16) | ((14 + ((c >>> 8) & 255) * k * 0.9) << 8) | (24 + (c & 255) * k)) >>> 0;
  }
  function comp(L, dx, dy, edge) {
    if (L.x1 < 0) return;
    const M = L.M, V = L.V;
    const ya = Math.max(1, L.y0 + dy - 1), yb = Math.min(SIZE - 2, L.y1 + dy + 1);
    const xa = Math.max(1, L.x0 + dx - 1), xb = Math.min(SIZE - 2, L.x1 + dx + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * SIZE + x, j = (y - dy) * SIZE + x - dx;
        const m = M[j];
        if (m) {
          let v = V[j];
          const bv = mats[m].bv;
          if (bv) {
            if (!M[j - 2 * SIZE - 1] || !M[j - SIZE - 2]) v += bv;
            else if (!M[j + 2 * SIZE + 1] || !M[j + SIZE + 2]) v -= bv * 1.25;
          }
          fb[i] = tone(m, v, x, y);
        } else if (edge && fb[i] && (M[j - 1] || M[j + 1] || M[j - SIZE] || M[j + SIZE])) {
          fb[i] = darken(fb[i], 0.22);
        }
      }
    }
  }
  function part(draw, dx, dy) {
    wipe(scratch);
    cur = scratch;
    draw();
    cur = null;
    comp(scratch, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), true);
  }
  function still(id, draw, dx, dy) {
    let L = stills[id];
    if (!L) {
      L = stills[id] = layer();
      const prev = cur;
      cur = L;
      draw();
      cur = prev;
    }
    comp(L, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), true);
  }

  function set(x, y, m, v) {
    const i = y * SIZE + x;
    if (cur) {
      cur.M[i] = m;
      cur.V[i] = v;
      if (x < cur.x0) cur.x0 = x;
      if (x > cur.x1) cur.x1 = x;
      if (y < cur.y0) cur.y0 = y;
      if (y > cur.y1) cur.y1 = y;
    } else fb[i] = tone(m, v, x, y);
  }
  const PX = (lx) => (lx - OX) * Z - 0.5;
  const PY = (ly) => (ly - OY) * Z - 0.5;
  function A(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(PX(x0))), xb = Math.min(SIZE - 3, Math.ceil(PX(x1)));
    const ya = Math.max(2, Math.floor(PY(y0))), yb = Math.min(SIZE - 3, Math.ceil(PY(y1)));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z + OY;
      for (let x = xa; x <= xb; x++) {
        const r = fn((x + 0.5) / Z + OX, ly, x, y);
        if (r) {
          const m = r | 0;
          set(x, y, m, (r - m) * 1.002);
        }
      }
    }
  }
  const enc = (m, v) => m + (v < 0.002 ? 0.002 : v > 0.997 ? 0.997 : v) * 0.998;
  const light = (nx, ny, nz) => {
    const d = -0.46 * nx - 0.56 * ny + 0.69 * nz;
    return d < 0 ? 0.1 : 0.1 + d * 0.82;
  };
  function E(m, cx, cy, rx, ry, add) {
    const a = add || 0, t = mats[m].tex, sp = mats[m].sp;
    A(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      let v = light(nx, ny, Math.sqrt(1 - d)) + a;
      if (sp && v > 0.86) v += sp;
      if (t) v += t(x, y);
      return enc(m, v);
    });
  }
  function Ef(m, cx, cy, rx, ry, v) {
    A(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      return nx * nx + ny * ny > 1 ? 0 : enc(m, v);
    });
  }
  function C(m, x0, y0, x1, y1, r0, r1, add) {
    const a = add || 0, t = mats[m].tex, sp = mats[m].sp;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    A(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / l2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const px = x - x0 - k * dx, py = y - y0 - k * dy, r = r0 + (r1 - r0) * k, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      let v = light(px / r, py / r, Math.sqrt(Math.max(0, 1 - d2 / (r * r)))) + a;
      if (sp && v > 0.86) v += sp;
      if (t) v += t(x, y);
      return enc(m, v);
    });
  }
  function L(m, x0, y0, x1, y1, w, v) {
    const r = Math.max(w / 2, 0.55 / Z), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    A(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / l2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const px = x - x0 - k * dx, py = y - y0 - k * dy;
      return px * px + py * py > r * r ? 0 : enc(m, v);
    });
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function P(m, p, add) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    const a = 0.56 + (add || 0), t = mats[m].tex;
    A(x0, y0, x1, y1, (x, y) => {
      if (!inPoly(p, x, y)) return 0;
      let v = a - ((x - x0) / (x1 - x0 || 1) - 0.5) * 0.24 - ((y - y0) / (y1 - y0 || 1) - 0.5) * 0.3;
      if (t) v += t(x, y);
      return enc(m, v);
    });
  }
  function B(m, x, y, w, h, add) {
    P(m, [[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], add);
  }
  function Bf(m, x, y, w, h, v) {
    A(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (px, py) => (px >= x - 0.5 && px < x + w - 0.5 && py >= y - 0.5 && py < y + h - 0.5 ? enc(m, v) : 0));
  }
  function RB(m, x, y, w, h, r, add) {
    const a = 0.56 + (add || 0), t = mats[m].tex;
    const cx = x + w / 2 - 0.5, cy = y + h / 2 - 0.5;
    A(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (px, py) => {
      const qx = Math.abs(px - cx) - (w / 2 - r), qy = Math.abs(py - cy) - (h / 2 - r);
      if (Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) > r) return 0;
      let v = a - (px - cx) / w * 0.22 - (py - cy) / h * 0.3;
      if (t) v += t(px, py);
      return enc(m, v);
    });
  }
  function CY(m, x, y, w, h, add) {
    const a = add || 0, t = mats[m].tex, x0 = x - 0.5;
    A(x0, y - 0.5, x0 + w, y + h - 0.5, (px, py) => {
      const n = (px - x0) / w * 2 - 1;
      if (n < -1 || n > 1 || py < y - 0.5 || py >= y + h - 0.5) return 0;
      let v = light(n * 0.95, 0.05, Math.sqrt(Math.max(0, 1 - n * n * 0.9))) + a;
      if (t) v += t(px, py);
      return enc(m, v);
    });
  }

  function dot(x, y, c, s) {
    post.push([0, x, y, rgb(c), s || 1]);
  }
  function spark(x, y, r, c, c2) {
    post.push([1, x, y, rgb(c), r, rgb(c2 || "#ffffff")]);
  }
  function pix(x, y, c) {
    if (x > 1 && y > 1 && x < SIZE - 2 && y < SIZE - 2) out[y * SIZE + x] = c;
  }
  function flushPost() {
    for (const p of post) {
      const x = Math.round(PX(p[1])), y = Math.round(PY(p[2]));
      if (p[0] === 0) {
        const n = Math.max(1, Math.round(p[4] * Z * 0.75)), o = n >> 1;
        for (let j = 0; j < n; j++) {
          for (let i = 0; i < n; i++) if (n < 3 || (i !== 0 && i !== n - 1) || (j !== 0 && j !== n - 1)) pix(x - o + i, y - o + j, p[3]);
        }
        continue;
      }
      const len = Math.round((p[4] + 0.4) * Z), c = p[3], w = p[5];
      for (let k = 1; k <= len; k++) {
        const col = k <= len * 0.45 ? w : c;
        pix(x - k, y, col); pix(x + k, y, col); pix(x, y - k, col); pix(x, y + k, col);
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) pix(x + i, y + j, w);
      if (len > 3) { pix(x - 2, y - 2, c); pix(x + 2, y - 2, c); pix(x - 2, y + 2, c); pix(x + 2, y + 2, c); }
    }
  }
  function finish() {
    out.fill(0);
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x, c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - SIZE] || fb[i - 1] || fb[i + 1] || fb[i + SIZE];
        if (n) out[i] = darken(n, 0.16);
      }
    }
    flushPost();
  }

  const wood = mat("#3a1c10 #6b3b22 #9c5c30 #c98945 #e9b56a #fbd998", "wood", 0.18);
  const woodv = mat("#3a1c10 #6b3b22 #9c5c30 #c98945 #e9b56a", "woodv", 0.16);
  const glass = mat("#5a7aa4 #8ea4c4 #c6d6ec #e6f8ff #ffffff", null, 0.1);
  const water = mat("#0c3470 #1f5aa8 #2f86d8 #57b4f4 #a6e2ff #e6f8ff #ffffff", "soft", 0.06);
  const metal = mat("#2a3048 #4a5270 #6c7492 #98a2bc #c3cbdc #ffffff", "metal", 0.16);
  const tubeM = mat("#5a92c4 #8ac4ec #c4ecff #ffffff", null, 0.14);
  const pts = [];
  {
    const add = (x, y) => pts.push([x, y]);
    for (let y = 32; y > 11; y--) add(20, y);
    for (let i = 0; i <= 40; i++) {
      const a = Math.PI + i / 40 * Math.PI;
      add(33 + Math.cos(a) * 13, 11 + Math.sin(a) * 6);
    }
    for (let y = 12; y <= 52; y++) add(46 + Math.max(0, Math.min(2, (y - 30) / 4)), y);
  }
  function scene(f) {
    const ph = f * TAU / N;
    const refill = f >= 36;
    const k = refill ? 1 - (f - 36) / 12 : f / 36;
    const hi = 17 + k * 13;
    const lo = 55 - k * 8;
    still("table", () => {
      CY(woodv, 7, 40.6, 4, 21, -0.02); CY(woodv, 26, 40.6, 4, 21, -0.1);
      B(wood, 11, 50, 15, 2.4, -0.2);
      B(wood, 4, 37, 29, 4.4, 0.02);
      Bf(wood, 4, 37, 29, 0.8, 0.88);
      Ef(wood, 27, 39.4, 1.4, 0.8, 0.2);
    });
    still("tank", () => {
      RB(glass, 6, 11, 25, 26, 1.6, 0.08);
      Bf(glass, 8, 13, 21, 22.6, 0.82);
      Bf(glass, 5, 11, 27, 1.6, 0.4); Bf(glass, 5, 11, 27, 0.6, 0.98);
    });
    A(8, hi - 1, 29, 35.4, (x, y) => {
      if (x < 7.6 || x > 28.6 || y > 35.2) return 0;
      const top = hi + Math.sin(x * 0.7 + ph * 3) * 0.35;
      if (y < top) return 0;
      let v = 0.46 - (x - 18) * 0.008 - (y - hi) * 0.006 + (noise(x * 0.3, (y + f * 0.2) * 0.5) - 0.5) * 0.09;
      if (y < top + 0.9) v = 0.86;
      else if (y < top + 2) v = 0.64;
      if (x > 23) v -= 0.14;
      return enc(water, v);
    });
    Bf(glass, 9, 14, 1.6, 19, 0.99); Bf(glass, 11.4, 15, 0.6, 14, 0.9);
    for (let y = 17; y < 34; y += 3) Bf(metal, 25.6, y, (y - 17) % 6 ? 2.2 : 3.4, 0.55, 0.45);
    still("bowl", () => {
      A(38, 43, 64, 62, (x, y) => {
        const nx = (x - 51) / 12.8, ny = (y - 44) / 17.2;
        if (nx * nx + ny * ny > 1 || y < 43.6) return 0;
        return enc(glass, 0.86 - nx * 0.16 - ny * 0.24 + (nx < -0.62 && nx > -0.78 ? 0.3 : 0));
      });
      RB(metal, 37, 42.4, 29, 2.6, 1.2, 0.1);
      RB(metal, 45, 59.6, 13, 3.4, 1, -0.04);
    });
    A(38, lo - 1, 64, 61, (x, y) => {
      const nx = (x - 51) / 11.8, ny = (y - 44) / 16;
      const top = lo + Math.sin(x * 0.9 - ph * 4) * 0.4;
      if (nx * nx + ny * ny > 1 || y < top) return 0;
      let v = 0.48 - nx * 0.14 - (y - lo) * 0.012 + (noise(x * 0.3, y * 0.5) - 0.5) * 0.08;
      if (y < top + 0.9) v = 0.86;
      else if (y < top + 2) v = 0.66;
      return enc(water, v);
    });
    L(glass, 41.4, 47, 44.6, 56.6, 1, 0.99);
    part(() => {
      for (let i = 0; i < pts.length - 1; i++) C(tubeM, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 2.5, 2.5, 0.04);
    });
    for (let i = 0; i < pts.length - 1; i++) C(water, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 1.3, 1.3, -0.02);
    for (let i = 0; i < pts.length - 1; i++) L(tubeM, pts[i][0] - 1.7, pts[i][1] - 0.2, pts[i + 1][0] - 1.7, pts[i + 1][1] - 0.2, 0.45, 0.99);
    for (let i = 0; i < pts.length; i++) {
      const m = (((i - f * 2) % 16) + 16) % 16;
      const [x, y] = pts[i];
      if (m === 0) { Ef(tubeM, x, y, 1, 1, 1); Ef(water, x + 0.25, y + 0.25, 0.5, 0.5, 0.6); }
      if (m === 6) dot(x + 0.5, y, "#e6f8ff", 0.6);
      if (m === 11 || m === 12) Ef(water, x, y, 0.9, 0.9, 0.2);
    }
    const q = (f % 8) / 8;
    for (const s of [-1, 1]) {
      dot(48 + s * (3.4 + q * 3.4), lo - 0.6 - Math.sin(q * 3) * 3, "#57b4f4", 1);
      dot(48 + s * (2 + q * 2), lo - 1 - Math.sin(q * 3) * 4.6, "#a6e2ff", 0.6);
      Ef(water, 48 + s * (2 + q * 4), lo + 0.3, 1.2, 0.5, 1);
    }
    for (let i = 0; i < 4; i++) {
      const b = ((f + i * 12) % 24) / 24;
      const x = 46.5 + Math.sin(b * 9 + i) * 3.5 + (i - 1.5) * 1.4, y = 58 - b * (58 - lo - 1.5);
      if (y > lo + 1) { Ef(water, x, y, 0.8, 0.8, 0.92); dot(x - 0.3, y - 0.3, "#ffffff", 0.45); }
    }
    still("tap", () => {
      B(metal, 3, 3, 8, 3, 0.04); CY(metal, 8.6, 3.4, 3.6, 5, 0); RB(metal, 4.6, 0.8, 3.4, 2.6, 0.8, 0.1);
      B(metal, 8, 7.6, 4.8, 1.4, -0.1);
    });
    if (refill) {
      C(water, 10.4, 9.4, 10.4, hi + 0.6, 0.9, 0.9, 0.05);
      for (let y = 9.6; y < hi; y += 1) if ((y - f * 2 + 400) % 4 < 1) dot(10, y, "#e6f8ff", 0.45);
      for (let i = 0; i < 4; i++) dot(7.6 + i * 1.7 + (f % 2) * 0.5, hi - 0.8 - ((f + i) % 3) * 0.7, "#a6e2ff", 0.6);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    if (cache[t]) out.set(cache[t]);
    else {
      fb.fill(0);
      post.length = 0;
      scene(t);
      finish();
      cache[t] = out.slice();
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return siphon_demo_hi;
},
function(){
const shuka_cloth_hi = (() => {
  const SIZE = 164, N = 48, TAU = Math.PI * 2, AREA = SIZE * SIZE;
  const VIEW = [2.292,-0.448,-2.021];
  const Z = VIEW[0], OX = VIEW[1], OY = VIEW[2];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(AREA);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v / 16 - 0.47) * 0.062);
  const mats = [null];
  const post = [];
  const stills = {};
  const cache = [];

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function mat(list, tex, bv, sp) {
    const src = list.split(" ").map(rgb), ramp = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      let c = 0;
      for (let s = 0; s < 24; s += 8) c |= Math.round(((src[k] >>> s) & 255) * (1 - t) + ((src[k + 1] >>> s) & 255) * t) << s;
      ramp[i] = (c | 0xff000000) >>> 0;
    }
    mats.push({ ramp, tex: TEX[tex] || null, bv: bv === undefined ? 0.13 : bv, sp: sp || 0 });
    return mats.length - 1;
  }
  function tone(m, v, x, y) {
    let k = ((v + BAYER[(y & 3) * 4 + (x & 3)]) * 23 + 0.5) | 0;
    k = k < 0 ? 0 : k > 23 ? 23 : k;
    return mats[m].ramp[k];
  }

  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const fract = (v) => v - Math.floor(v);
  const TEX = {
    wood: (x, y) => (noise(x * 0.16, y * 1.5) - 0.5) * 0.26 + (fract(y * 0.62 + noise(x * 0.11, y * 0.25) * 2.4) < 0.16 ? -0.13 : 0),
    woodv: (x, y) => (noise(x * 1.5, y * 0.16) - 0.5) * 0.26 + (fract(x * 0.62 + noise(x * 0.25, y * 0.11) * 2.4) < 0.16 ? -0.13 : 0),
    metal: (x, y) => Math.sin((x - y * 0.45) * 0.62) * 0.09 + (noise(x * 2.6, y * 0.22) - 0.5) * 0.1,
    stone: (x, y) => {
      const h = hash(Math.floor(x * 2.2), Math.floor(y * 2.2));
      return (noise(x * 0.55, y * 0.55) - 0.5) * 0.24 + (h > 0.9 ? 0.13 : h < 0.09 ? -0.15 : 0);
    },
    cloth: (x, y) => (fract((x + y) * 1.1) < 0.34 ? 0.06 : fract((x - y) * 1.1) < 0.3 ? -0.06 : 0),
    soft: (x, y) => (noise(x * 0.42, y * 0.42) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 1.7 + y * 0.5, y * 0.55) - 0.5) * 0.28,
    grain: (x, y) => (hash(Math.floor(x * 2.3), Math.floor(y * 2.3)) - 0.5) * 0.09
  };

  function layer() {
    return { M: new Uint8Array(AREA), V: new Float32Array(AREA), x0: SIZE, y0: SIZE, x1: -1, y1: -1 };
  }
  const scratch = layer();
  let cur = null;
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.M.fill(0, y * SIZE + L.x0, y * SIZE + L.x1 + 1);
    L.x0 = L.y0 = SIZE;
    L.x1 = L.y1 = -1;
  }
  function darken(c, k) {
    return (0xff000000 | ((30 + ((c >>> 16) & 255) * k) << 16) | ((14 + ((c >>> 8) & 255) * k * 0.9) << 8) | (24 + (c & 255) * k)) >>> 0;
  }
  function comp(L, dx, dy, edge) {
    if (L.x1 < 0) return;
    const M = L.M, V = L.V;
    const ya = Math.max(1, L.y0 + dy - 1), yb = Math.min(SIZE - 2, L.y1 + dy + 1);
    const xa = Math.max(1, L.x0 + dx - 1), xb = Math.min(SIZE - 2, L.x1 + dx + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * SIZE + x, j = (y - dy) * SIZE + x - dx;
        const m = M[j];
        if (m) {
          let v = V[j];
          const bv = mats[m].bv;
          if (bv) {
            if (!M[j - 2 * SIZE - 1] || !M[j - SIZE - 2]) v += bv;
            else if (!M[j + 2 * SIZE + 1] || !M[j + SIZE + 2]) v -= bv * 1.25;
          }
          fb[i] = tone(m, v, x, y);
        } else if (edge && fb[i] && (M[j - 1] || M[j + 1] || M[j - SIZE] || M[j + SIZE])) {
          fb[i] = darken(fb[i], 0.22);
        }
      }
    }
  }
  function part(draw, dx, dy) {
    wipe(scratch);
    cur = scratch;
    draw();
    cur = null;
    comp(scratch, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), true);
  }
  function still(id, draw, dx, dy) {
    let L = stills[id];
    if (!L) {
      L = stills[id] = layer();
      const prev = cur;
      cur = L;
      draw();
      cur = prev;
    }
    comp(L, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), true);
  }

  function set(x, y, m, v) {
    const i = y * SIZE + x;
    if (cur) {
      cur.M[i] = m;
      cur.V[i] = v;
      if (x < cur.x0) cur.x0 = x;
      if (x > cur.x1) cur.x1 = x;
      if (y < cur.y0) cur.y0 = y;
      if (y > cur.y1) cur.y1 = y;
    } else fb[i] = tone(m, v, x, y);
  }
  const PX = (lx) => (lx - OX) * Z - 0.5;
  const PY = (ly) => (ly - OY) * Z - 0.5;
  function A(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(PX(x0))), xb = Math.min(SIZE - 3, Math.ceil(PX(x1)));
    const ya = Math.max(2, Math.floor(PY(y0))), yb = Math.min(SIZE - 3, Math.ceil(PY(y1)));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z + OY;
      for (let x = xa; x <= xb; x++) {
        const r = fn((x + 0.5) / Z + OX, ly, x, y);
        if (r) {
          const m = r | 0;
          set(x, y, m, (r - m) * 1.002);
        }
      }
    }
  }
  const enc = (m, v) => m + (v < 0.002 ? 0.002 : v > 0.997 ? 0.997 : v) * 0.998;
  const light = (nx, ny, nz) => {
    const d = -0.46 * nx - 0.56 * ny + 0.69 * nz;
    return d < 0 ? 0.1 : 0.1 + d * 0.82;
  };
  function E(m, cx, cy, rx, ry, add) {
    const a = add || 0, t = mats[m].tex, sp = mats[m].sp;
    A(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      let v = light(nx, ny, Math.sqrt(1 - d)) + a;
      if (sp && v > 0.86) v += sp;
      if (t) v += t(x, y);
      return enc(m, v);
    });
  }
  function Ef(m, cx, cy, rx, ry, v) {
    A(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      return nx * nx + ny * ny > 1 ? 0 : enc(m, v);
    });
  }
  function C(m, x0, y0, x1, y1, r0, r1, add) {
    const a = add || 0, t = mats[m].tex, sp = mats[m].sp;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    A(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / l2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const px = x - x0 - k * dx, py = y - y0 - k * dy, r = r0 + (r1 - r0) * k, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      let v = light(px / r, py / r, Math.sqrt(Math.max(0, 1 - d2 / (r * r)))) + a;
      if (sp && v > 0.86) v += sp;
      if (t) v += t(x, y);
      return enc(m, v);
    });
  }
  function L(m, x0, y0, x1, y1, w, v) {
    const r = Math.max(w / 2, 0.55 / Z), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    A(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / l2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const px = x - x0 - k * dx, py = y - y0 - k * dy;
      return px * px + py * py > r * r ? 0 : enc(m, v);
    });
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function P(m, p, add) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    const a = 0.56 + (add || 0), t = mats[m].tex;
    A(x0, y0, x1, y1, (x, y) => {
      if (!inPoly(p, x, y)) return 0;
      let v = a - ((x - x0) / (x1 - x0 || 1) - 0.5) * 0.24 - ((y - y0) / (y1 - y0 || 1) - 0.5) * 0.3;
      if (t) v += t(x, y);
      return enc(m, v);
    });
  }
  function B(m, x, y, w, h, add) {
    P(m, [[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], add);
  }
  function Bf(m, x, y, w, h, v) {
    A(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (px, py) => (px >= x - 0.5 && px < x + w - 0.5 && py >= y - 0.5 && py < y + h - 0.5 ? enc(m, v) : 0));
  }
  function RB(m, x, y, w, h, r, add) {
    const a = 0.56 + (add || 0), t = mats[m].tex;
    const cx = x + w / 2 - 0.5, cy = y + h / 2 - 0.5;
    A(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (px, py) => {
      const qx = Math.abs(px - cx) - (w / 2 - r), qy = Math.abs(py - cy) - (h / 2 - r);
      if (Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) > r) return 0;
      let v = a - (px - cx) / w * 0.22 - (py - cy) / h * 0.3;
      if (t) v += t(px, py);
      return enc(m, v);
    });
  }
  function CY(m, x, y, w, h, add) {
    const a = add || 0, t = mats[m].tex, x0 = x - 0.5;
    A(x0, y - 0.5, x0 + w, y + h - 0.5, (px, py) => {
      const n = (px - x0) / w * 2 - 1;
      if (n < -1 || n > 1 || py < y - 0.5 || py >= y + h - 0.5) return 0;
      let v = light(n * 0.95, 0.05, Math.sqrt(Math.max(0, 1 - n * n * 0.9))) + a;
      if (t) v += t(px, py);
      return enc(m, v);
    });
  }

  function dot(x, y, c, s) {
    post.push([0, x, y, rgb(c), s || 1]);
  }
  function spark(x, y, r, c, c2) {
    post.push([1, x, y, rgb(c), r, rgb(c2 || "#ffffff")]);
  }
  function pix(x, y, c) {
    if (x > 1 && y > 1 && x < SIZE - 2 && y < SIZE - 2) out[y * SIZE + x] = c;
  }
  function flushPost() {
    for (const p of post) {
      const x = Math.round(PX(p[1])), y = Math.round(PY(p[2]));
      if (p[0] === 0) {
        const n = Math.max(1, Math.round(p[4] * Z * 0.75)), o = n >> 1;
        for (let j = 0; j < n; j++) {
          for (let i = 0; i < n; i++) if (n < 3 || (i !== 0 && i !== n - 1) || (j !== 0 && j !== n - 1)) pix(x - o + i, y - o + j, p[3]);
        }
        continue;
      }
      const len = Math.round((p[4] + 0.4) * Z), c = p[3], w = p[5];
      for (let k = 1; k <= len; k++) {
        const col = k <= len * 0.45 ? w : c;
        pix(x - k, y, col); pix(x + k, y, col); pix(x, y - k, col); pix(x, y + k, col);
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) pix(x + i, y + j, w);
      if (len > 3) { pix(x - 2, y - 2, c); pix(x + 2, y - 2, c); pix(x - 2, y + 2, c); pix(x + 2, y + 2, c); }
    }
  }
  function finish() {
    out.fill(0);
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x, c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - SIZE] || fb[i - 1] || fb[i + 1] || fb[i + SIZE];
        if (n) out[i] = darken(n, 0.16);
      }
    }
    flushPost();
  }

  const redc = mat("#3a0610 #5e0a16 #8e1220 #c41c28 #e8332f #ff6a50 #ffa488", "cloth", 0.1);
  const navy = mat("#0a0e28 #141c4a #26307a #3a48a0", "cloth", 0.08);
  const skin = mat("#2c140c #4a2418 #6e3a22 #96542e #b87444 #d8945c", "soft", 0.13);
  const hair = mat("#140a08 #2c140c #4a2418 #6e3a22", "grain", 0.1);
  const eye = mat("#0c0610 #251728 #ffffff", null, 0);
  const sandal = mat("#6a2c04 #b85a10 #ff8a24 #ffc060", "grain", 0.14);
  const staff = mat("#2c140c #4a2418 #6e3a22 #b87444 #e0a868", "woodv", 0.12);
  const yel = mat("#a86a04 #ffb018 #ffd23c #fff0a0", null, 0.12);
  const grn = mat("#105028 #2fa860 #8ce8a8", null, 0.12);
  const blu = mat("#123c80 #2f7ad8 #90c8ff", null, 0.12);
  const wht = mat("#9a9ab4 #e8e8f4 #ffffff", null, 0.1);
  function plaid(x, y, sx, sy, li) {
    const gx = (((x - sx) % 9) + 9) % 9, gy = (((y - sy) % 9) + 9) % 9;
    const vx = gx < 2, hy = gy < 2;
    const weave = (Math.floor((x + y) * 2.2) & 1) * 0.07;
    let v = 0.55 + li * 0.3 + weave;
    if (vx && hy) return enc(navy, 0.18 + li * 0.2);
    if (vx || hy) return enc(navy, v - 0.08 + (((vx ? y : x) * 2.2 | 0) & 1) * 0.12);
    if (gx > 2.6 && gx < 3.2 || gy > 2.6 && gy < 3.2) return enc(yel, 0.2 + li * 0.3);
    if (gx > 5 && gx < 6 || gy > 5 && gy < 6) v += 0.2;
    return enc(redc, v);
  }
  function scene(f) {
    const ph = f * TAU / N;
    const wave = (x) => Math.sin(x * 0.28 - ph * 3);
    part(() => {
      A(36, 20, 65, 62, (x, y) => {
        const k = Math.max(0, (x - 38) / 24);
        if (k > 1 || x < 36) return 0;
        const top = 27 + k * 2 + wave(x) * 3.5 * k;
        const bot = 56 - k * 12 + wave(x + 4) * 4 * k;
        if (y < top || y > bot) return 0;
        if (k > 0.93 && (Math.floor(y * 1.3) & 1)) return 0;
        const li = Math.cos(x * 0.28 - ph * 3) * (0.3 + k) * 0.8 - 0.12;
        return plaid(x, y - wave(x) * 3 * k, 40, 30, li);
      });
    });
    part(() => { C(skin, 27, 53, 25, 62, 3, 2.2, 0.02); C(skin, 39, 53, 41, 62, 3, 2.2, -0.06); });
    for (const [x, c] of [[25.6, yel], [40, grn]]) { L(c, x - 1.6, 58.4, x + 2, 58.6, 0.9, 0.6); L(wht, x - 1.6, 59.4, x + 1.8, 59.6, 0.6, 0.7); }
    part(() => { RB(sandal, 20.6, 61, 9, 3.2, 1.4); RB(sandal, 37.6, 61, 9, 3.2, 1.4); });
    part(() => {
      const sw = Math.sin(ph * 2);
      const body = [[24, 25], [42, 25], [48, 34], [50 + sw, 56], [40, 58], [32, 56], [22, 58], [16 + sw, 55], [18, 35]];
      A(15, 25, 52, 58, (x, y) => {
        if (!inPoly(body, x, y)) return 0;
        const li = (x < 25 ? 0.45 : x > 42 ? -0.5 : 0) + Math.sin(x * 0.55 + y * 0.12 - sw * 0.6) * 0.4 - (y - 40) * 0.008;
        return plaid(x + Math.sin(y * 0.2) * 0.7, y, 20, 29, li);
      });
    });
    for (let x = 17; x < 50; x += 1.6) L(redc, x, 55.6 + Math.sin(x * 0.4) * 1.2, x, 57.8 + Math.sin(x * 0.4) * 1.2, 0.45, 0.36);
    part(() => {
      const sash = [[20, 28], [28, 25], [47, 46], [43, 52]];
      A(19, 24, 48, 53, (x, y) => (inPoly(sash, x, y) ? plaid(x + y, y - x, 2, 3, x + y < 68 ? 0.45 : 0) : 0));
      L(redc, 20, 28.4, 43, 51.6, 0.7, 0.95); L(redc, 28, 25.4, 47, 46, 0.7, 0.25);
    });
    part(() => { C(skin, 21, 30, 13, 43, 3, 2.2, 0.02); E(skin, 13, 44, 2.7, 2.7); });
    L(blu, 13.6, 39.4, 17.2, 41.4, 1.1, 0.55); L(yel, 14.2, 38.4, 17.8, 40.4, 0.7, 0.6);
    part(() => {
      C(staff, 12, 6, 10, 62, 1.2, 1.2);
      E(staff, 12, 6, 1.9, 2.2, 0.1);
    });
    part(() => { E(skin, 12.5, 44, 2.7, 2.5, 0.02); for (let i = 0; i < 3; i++) L(skin, 11, 43 + i * 1.3, 13.4, 43.2 + i * 1.3, 0.4, 0.2); });
    part(() => { CY(skin, 30, 21, 8, 6, -0.1); });
    const bob = Math.sin(ph * 2) * 0.6;
    part(() => {
      E(skin, 34, 14 + bob, 9.2, 10.2, 0.02);
      E(hair, 34, 9 + bob, 8.7, 5.2, 0.02);
      for (let i = 0; i < 24; i++) {
        const x = 27 + (i % 8) * 2 + (Math.floor(i / 8) % 2), y = 6 + Math.floor(i / 8) * 2 + bob;
        Ef(hair, x, y, 0.6, 0.6, 0.85);
      }
      E(skin, 25, 15 + bob, 1.7, 2.5, 0); E(skin, 43, 15 + bob, 1.7, 2.5, -0.1);
    });
    for (const x of [30.4, 37.4]) {
      if (f === 25 || f === 26) L(eye, x - 0.6, 15.4 + bob, x + 1.6, 15.4 + bob, 0.7, 0.1);
      else { Ef(eye, x + 0.4, 15 + bob, 1.1, 1.6, 0.1); Ef(eye, x, 14.4 + bob, 0.5, 0.5, 1); }
      L(hair, x - 1, 12.6 + bob, x + 1.8, 12.4 + bob, 0.7, 0.15);
    }
    L(skin, 34, 16.4 + bob, 33.4, 18 + bob, 0.5, 0.85);
    L(hair, 31, 19 + bob, 34, 20.8 + bob, 0.8, 0.45); L(hair, 34, 20.8 + bob, 37, 19 + bob, 0.8, 0.45);
    L(wht, 32.4, 19.8 + bob, 35.6, 19.8 + bob, 0.7, 0.9);
    for (let i = 0; i < 9; i++) Ef(i % 2 ? yel : redc, 29.2 + i * 1.2, 8.4 + bob - Math.sin(i / 8 * Math.PI), 0.75, 0.75, 0.65);
    part(() => {
      for (const x of [25, 43]) { Ef(yel, x, 18.6 + bob, 1.1, 1.1, 0.6); Ef(blu, x, 20.8 + bob, 0.9, 1.2, 0.55); }
    });
    part(() => {
      const cols = [wht, yel, blu, grn];
      cols.forEach((m, r) => {
        const rx = 6 + r * 2.6, ry = 2 + r * 2.4;
        const n = 14 + r * 5;
        for (let i = 0; i <= n; i++) {
          const a = i / n * Math.PI;
          E(i % 5 === 0 ? sandal : m, 34 + Math.cos(a) * rx + 0.4, 24.4 + Math.sin(a) * ry, 1.05, 1.05, 0.06);
        }
      });
    });
    if (f % 16 < 4) spark(29 + Math.floor(f / 16) * 4, 31, 1, "#ffd23c", "#ffffff");
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    if (cache[t]) out.set(cache[t]);
    else {
      fb.fill(0);
      post.length = 0;
      scene(t);
      finish();
      cache[t] = out.slice();
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return shuka_cloth_hi;
},
function(){
const tooth_section_hi = (() => {
  const SIZE = 164, N = 48, TAU = Math.PI * 2, AREA = SIZE * SIZE;
  const VIEW = [2.403,-0.369,-0.619];
  const Z = VIEW[0], OX = VIEW[1], OY = VIEW[2];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(AREA);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v / 16 - 0.47) * 0.062);
  const mats = [null];
  const post = [];
  const stills = {};
  const cache = [];

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function mat(list, tex, bv, sp) {
    const src = list.split(" ").map(rgb), ramp = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      let c = 0;
      for (let s = 0; s < 24; s += 8) c |= Math.round(((src[k] >>> s) & 255) * (1 - t) + ((src[k + 1] >>> s) & 255) * t) << s;
      ramp[i] = (c | 0xff000000) >>> 0;
    }
    mats.push({ ramp, tex: TEX[tex] || null, bv: bv === undefined ? 0.13 : bv, sp: sp || 0 });
    return mats.length - 1;
  }
  function tone(m, v, x, y) {
    let k = ((v + BAYER[(y & 3) * 4 + (x & 3)]) * 23 + 0.5) | 0;
    k = k < 0 ? 0 : k > 23 ? 23 : k;
    return mats[m].ramp[k];
  }

  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const fract = (v) => v - Math.floor(v);
  const TEX = {
    wood: (x, y) => (noise(x * 0.16, y * 1.5) - 0.5) * 0.26 + (fract(y * 0.62 + noise(x * 0.11, y * 0.25) * 2.4) < 0.16 ? -0.13 : 0),
    woodv: (x, y) => (noise(x * 1.5, y * 0.16) - 0.5) * 0.26 + (fract(x * 0.62 + noise(x * 0.25, y * 0.11) * 2.4) < 0.16 ? -0.13 : 0),
    metal: (x, y) => Math.sin((x - y * 0.45) * 0.62) * 0.09 + (noise(x * 2.6, y * 0.22) - 0.5) * 0.1,
    stone: (x, y) => {
      const h = hash(Math.floor(x * 2.2), Math.floor(y * 2.2));
      return (noise(x * 0.55, y * 0.55) - 0.5) * 0.24 + (h > 0.9 ? 0.13 : h < 0.09 ? -0.15 : 0);
    },
    cloth: (x, y) => (fract((x + y) * 1.1) < 0.34 ? 0.06 : fract((x - y) * 1.1) < 0.3 ? -0.06 : 0),
    soft: (x, y) => (noise(x * 0.42, y * 0.42) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 1.7 + y * 0.5, y * 0.55) - 0.5) * 0.28,
    grain: (x, y) => (hash(Math.floor(x * 2.3), Math.floor(y * 2.3)) - 0.5) * 0.09
  };

  function layer() {
    return { M: new Uint8Array(AREA), V: new Float32Array(AREA), x0: SIZE, y0: SIZE, x1: -1, y1: -1 };
  }
  const scratch = layer();
  let cur = null;
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.M.fill(0, y * SIZE + L.x0, y * SIZE + L.x1 + 1);
    L.x0 = L.y0 = SIZE;
    L.x1 = L.y1 = -1;
  }
  function darken(c, k) {
    return (0xff000000 | ((30 + ((c >>> 16) & 255) * k) << 16) | ((14 + ((c >>> 8) & 255) * k * 0.9) << 8) | (24 + (c & 255) * k)) >>> 0;
  }
  function comp(L, dx, dy, edge) {
    if (L.x1 < 0) return;
    const M = L.M, V = L.V;
    const ya = Math.max(1, L.y0 + dy - 1), yb = Math.min(SIZE - 2, L.y1 + dy + 1);
    const xa = Math.max(1, L.x0 + dx - 1), xb = Math.min(SIZE - 2, L.x1 + dx + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * SIZE + x, j = (y - dy) * SIZE + x - dx;
        const m = M[j];
        if (m) {
          let v = V[j];
          const bv = mats[m].bv;
          if (bv) {
            if (!M[j - 2 * SIZE - 1] || !M[j - SIZE - 2]) v += bv;
            else if (!M[j + 2 * SIZE + 1] || !M[j + SIZE + 2]) v -= bv * 1.25;
          }
          fb[i] = tone(m, v, x, y);
        } else if (edge && fb[i] && (M[j - 1] || M[j + 1] || M[j - SIZE] || M[j + SIZE])) {
          fb[i] = darken(fb[i], 0.22);
        }
      }
    }
  }
  function part(draw, dx, dy) {
    wipe(scratch);
    cur = scratch;
    draw();
    cur = null;
    comp(scratch, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), true);
  }
  function still(id, draw, dx, dy) {
    let L = stills[id];
    if (!L) {
      L = stills[id] = layer();
      const prev = cur;
      cur = L;
      draw();
      cur = prev;
    }
    comp(L, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), true);
  }

  function set(x, y, m, v) {
    const i = y * SIZE + x;
    if (cur) {
      cur.M[i] = m;
      cur.V[i] = v;
      if (x < cur.x0) cur.x0 = x;
      if (x > cur.x1) cur.x1 = x;
      if (y < cur.y0) cur.y0 = y;
      if (y > cur.y1) cur.y1 = y;
    } else fb[i] = tone(m, v, x, y);
  }
  const PX = (lx) => (lx - OX) * Z - 0.5;
  const PY = (ly) => (ly - OY) * Z - 0.5;
  function A(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(PX(x0))), xb = Math.min(SIZE - 3, Math.ceil(PX(x1)));
    const ya = Math.max(2, Math.floor(PY(y0))), yb = Math.min(SIZE - 3, Math.ceil(PY(y1)));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z + OY;
      for (let x = xa; x <= xb; x++) {
        const r = fn((x + 0.5) / Z + OX, ly, x, y);
        if (r) {
          const m = r | 0;
          set(x, y, m, (r - m) * 1.002);
        }
      }
    }
  }
  const enc = (m, v) => m + (v < 0.002 ? 0.002 : v > 0.997 ? 0.997 : v) * 0.998;
  const light = (nx, ny, nz) => {
    const d = -0.46 * nx - 0.56 * ny + 0.69 * nz;
    return d < 0 ? 0.1 : 0.1 + d * 0.82;
  };
  function E(m, cx, cy, rx, ry, add) {
    const a = add || 0, t = mats[m].tex, sp = mats[m].sp;
    A(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      let v = light(nx, ny, Math.sqrt(1 - d)) + a;
      if (sp && v > 0.86) v += sp;
      if (t) v += t(x, y);
      return enc(m, v);
    });
  }
  function Ef(m, cx, cy, rx, ry, v) {
    A(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      return nx * nx + ny * ny > 1 ? 0 : enc(m, v);
    });
  }
  function C(m, x0, y0, x1, y1, r0, r1, add) {
    const a = add || 0, t = mats[m].tex, sp = mats[m].sp;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    A(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / l2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const px = x - x0 - k * dx, py = y - y0 - k * dy, r = r0 + (r1 - r0) * k, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      let v = light(px / r, py / r, Math.sqrt(Math.max(0, 1 - d2 / (r * r)))) + a;
      if (sp && v > 0.86) v += sp;
      if (t) v += t(x, y);
      return enc(m, v);
    });
  }
  function L(m, x0, y0, x1, y1, w, v) {
    const r = Math.max(w / 2, 0.55 / Z), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    A(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / l2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const px = x - x0 - k * dx, py = y - y0 - k * dy;
      return px * px + py * py > r * r ? 0 : enc(m, v);
    });
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function P(m, p, add) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    const a = 0.56 + (add || 0), t = mats[m].tex;
    A(x0, y0, x1, y1, (x, y) => {
      if (!inPoly(p, x, y)) return 0;
      let v = a - ((x - x0) / (x1 - x0 || 1) - 0.5) * 0.24 - ((y - y0) / (y1 - y0 || 1) - 0.5) * 0.3;
      if (t) v += t(x, y);
      return enc(m, v);
    });
  }
  function B(m, x, y, w, h, add) {
    P(m, [[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], add);
  }
  function Bf(m, x, y, w, h, v) {
    A(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (px, py) => (px >= x - 0.5 && px < x + w - 0.5 && py >= y - 0.5 && py < y + h - 0.5 ? enc(m, v) : 0));
  }
  function RB(m, x, y, w, h, r, add) {
    const a = 0.56 + (add || 0), t = mats[m].tex;
    const cx = x + w / 2 - 0.5, cy = y + h / 2 - 0.5;
    A(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (px, py) => {
      const qx = Math.abs(px - cx) - (w / 2 - r), qy = Math.abs(py - cy) - (h / 2 - r);
      if (Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) > r) return 0;
      let v = a - (px - cx) / w * 0.22 - (py - cy) / h * 0.3;
      if (t) v += t(px, py);
      return enc(m, v);
    });
  }
  function CY(m, x, y, w, h, add) {
    const a = add || 0, t = mats[m].tex, x0 = x - 0.5;
    A(x0, y - 0.5, x0 + w, y + h - 0.5, (px, py) => {
      const n = (px - x0) / w * 2 - 1;
      if (n < -1 || n > 1 || py < y - 0.5 || py >= y + h - 0.5) return 0;
      let v = light(n * 0.95, 0.05, Math.sqrt(Math.max(0, 1 - n * n * 0.9))) + a;
      if (t) v += t(px, py);
      return enc(m, v);
    });
  }

  function dot(x, y, c, s) {
    post.push([0, x, y, rgb(c), s || 1]);
  }
  function spark(x, y, r, c, c2) {
    post.push([1, x, y, rgb(c), r, rgb(c2 || "#ffffff")]);
  }
  function pix(x, y, c) {
    if (x > 1 && y > 1 && x < SIZE - 2 && y < SIZE - 2) out[y * SIZE + x] = c;
  }
  function flushPost() {
    for (const p of post) {
      const x = Math.round(PX(p[1])), y = Math.round(PY(p[2]));
      if (p[0] === 0) {
        const n = Math.max(1, Math.round(p[4] * Z * 0.75)), o = n >> 1;
        for (let j = 0; j < n; j++) {
          for (let i = 0; i < n; i++) if (n < 3 || (i !== 0 && i !== n - 1) || (j !== 0 && j !== n - 1)) pix(x - o + i, y - o + j, p[3]);
        }
        continue;
      }
      const len = Math.round((p[4] + 0.4) * Z), c = p[3], w = p[5];
      for (let k = 1; k <= len; k++) {
        const col = k <= len * 0.45 ? w : c;
        pix(x - k, y, col); pix(x + k, y, col); pix(x, y - k, col); pix(x, y + k, col);
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) pix(x + i, y + j, w);
      if (len > 3) { pix(x - 2, y - 2, c); pix(x + 2, y - 2, c); pix(x - 2, y + 2, c); pix(x + 2, y + 2, c); }
    }
  }
  function finish() {
    out.fill(0);
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x, c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - SIZE] || fb[i - 1] || fb[i + 1] || fb[i + SIZE];
        if (n) out[i] = darken(n, 0.16);
      }
    }
    flushPost();
  }

  const enamel = mat("#6a80a8 #9fb4d0 #d5e2f0 #f2f7fc #ffffff", "soft", 0.14, 0.1);
  const dent = mat("#8a5a18 #b9812c #e3ab45 #f7cd68 #ffe59a #fff4c8", "grain", 0.07);
  const pulp = mat("#5a0818 #8c1226 #d8303e #ff6a64 #ffb4a8", "soft", 0.09);
  const gum = mat("#7a2c48 #b84e66 #e4788a #ffa6ae #ffd0d4", "stone", 0.14);
  const nerve = mat("#c4a010 #fff36a #ffffff", null, 0);
  const vein = mat("#1f3a80 #4a78d8 #90b8ff", null, 0);
  const outer = [[15, 11], [19, 6], [25, 5], [30, 9], [34, 11], [38, 9], [43, 5], [49, 6], [53, 11], [55, 20], [52, 29], [49, 36], [50, 46], [48, 57], [45, 62], [42, 59], [40, 49], [37, 41], [34, 39], [31, 41], [28, 49], [26, 59], [23, 62], [20, 57], [18, 46], [19, 36], [16, 29], [13, 20]];
  const dentin = [[20, 15], [24, 11], [29, 14], [34, 17], [39, 14], [44, 11], [48, 15], [49, 23], [46, 31], [46, 44], [45, 56], [43, 55], [41, 46], [37, 37], [34, 35], [31, 37], [27, 46], [25, 55], [23, 56], [22, 44], [22, 31], [19, 23]];
  const paths = [
    [[24, 56], [25, 46], [27, 37], [30, 31], [34, 29]],
    [[44, 56], [43, 46], [41, 37], [38, 31], [34, 29]],
    [[34, 29], [31, 25], [28, 22]],
    [[34, 29], [37, 25], [40, 22]]
  ];
  function scene(f) {
    const t = f % 24;
    const beat = t < 3 || (t >= 6 && t < 9);
    still("tooth", () => {
      A(12, 4, 56, 63, (x, y) => {
        if (!inPoly(outer, x, y)) return 0;
        if (y > 34 + Math.sin(x * 0.6) * 0.8) return enc(dent, 0.68 - (x - 34) * 0.012 - (y - 45) * 0.004 + (noise(x * 1.8, y * 0.3) - 0.5) * 0.12);
        const rim = inPoly(outer, x + 2.4, y + 0.6) && inPoly(outer, x - 2.4, y);
        let v = 0.78 - (x - 32) * 0.012 - (y - 20) * 0.006 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.08;
        if (rim) v -= 0.04;
        return enc(enamel, v);
      });
      A(19, 10, 50, 57, (x, y) => {
        if (!inPoly(dentin, x, y)) return 0;
        const d = Math.hypot((x - 34) * 1.2, y - 28);
        let v = 0.62 - (x - 34) * 0.014 + Math.sin(d * 1.8) * 0.055 + (hash(Math.floor(x * 2.2), Math.floor(y * 2.2)) - 0.5) * 0.08;
        if (!inPoly(dentin, x - 0.9, y - 0.9)) v -= 0.24;
        return enc(dent, v);
      });
      for (let i = 0; i < 7; i++) {
        L(dent, 21 + i * 0.6, 17 + i * 2.6, 24.6 + i * 0.6, 19 + i * 2.6, 0.45, 0.86);
        L(dent, 47 - i * 0.6, 17 + i * 2.6, 43.4 - i * 0.6, 19 + i * 2.6, 0.45, 0.4);
      }
      L(enamel, 17.4, 12, 16.4, 21, 1.4, 0.99); L(enamel, 16.4, 21, 18.4, 28, 0.9, 0.99);
      Ef(enamel, 23, 8, 2.4, 1.1, 1); Ef(enamel, 43, 8.4, 1.6, 0.8, 1);
    });
    const pa = beat ? 0.18 : -0.02;
    part(() => {
      const sh = [[26, 20], [29, 22], [34, 25], [39, 22], [42, 20], [43, 27], [40, 33], [37, 35], [34, 33], [31, 35], [28, 33], [25, 27]];
      A(24, 19, 44, 36, (x, y) => (inPoly(sh, x, y) ? enc(pulp, 0.54 + pa - (x - 34) * 0.016 - (y - 27) * 0.014 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.14) : 0));
      C(pulp, 28, 31, 26, 38, 2.7, 2, pa - 0.04); C(pulp, 26, 38, 25, 46, 2, 1.6, pa - 0.04); C(pulp, 25, 46, 24, 55, 1.6, 0.9, pa - 0.04);
      C(pulp, 40, 31, 42, 38, 2.7, 2, pa - 0.1); C(pulp, 42, 38, 43, 46, 2, 1.6, pa - 0.1); C(pulp, 43, 46, 44, 55, 1.6, 0.9, pa - 0.1);
    });
    L(pulp, 27, 23, 28, 29, 0.8, 0.92);
    paths.forEach((p) => {
      for (let i = 0; i < p.length - 1; i++) {
        L(vein, p[i][0] + 0.9, p[i][1] + 0.5, p[i + 1][0] + 0.9, p[i + 1][1] + 0.5, 0.45, 0.5);
        L(beat ? nerve : pulp, p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], 0.6, beat ? 0.55 : 0.9);
      }
    });
    paths.forEach((p) => {
      for (let tail = 2; tail >= 0; tail--) {
        const k = (((t - tail * 0.7 + 24) % 24) / 24) * (p.length - 1);
        const i = Math.floor(k), q = k - i;
        const x = p[i][0] + (p[i + 1][0] - p[i][0]) * q, y = p[i][1] + (p[i + 1][1] - p[i][1]) * q;
        dot(x, y, tail ? "#ffd040" : "#fff36a", tail ? 0.9 - tail * 0.2 : 1.5);
        if (!tail) dot(x, y, "#ffffff", 0.6);
      }
    });
    still("gums", () => {
      P(gum, [[5, 36], [10, 32], [18, 33], [20.4, 38], [19, 46], [21.4, 56], [5, 56]], 0.08);
      P(gum, [[63, 36], [58, 32], [50, 33], [47.6, 38], [49, 46], [46.6, 56], [63, 56]], -0.02);
      L(gum, 8, 34.6, 17, 33.6, 0.8, 0.92); L(gum, 51, 33.6, 60, 34.6, 0.8, 0.8);
      RB(gum, 5, 51.6, 15, 5, 1.4, -0.3); RB(gum, 48, 51.6, 15, 5, 1.4, -0.3);
      for (const [x, y] of [[9, 40], [13, 46], [8, 49], [58, 42], [54, 48], [60, 50], [12, 38], [56, 38]]) { Ef(gum, x, y, 1.1, 0.9, 0.82); Ef(gum, x + 0.5, y + 0.8, 0.8, 0.5, 0.25); }
    });
    still("gloss", () => { RB(enamel, 19, 11, 3, 6.4, 1.4, 0.45); Ef(enamel, 23.4, 9.4, 1.2, 0.8, 1); });
    if (beat) {
      const r = t % 6 + 1;
      spark(34, 29, r * 0.9 + 0.5, "#ffe040", "#ffffff");
      for (const [x, y] of [[21, 26], [47, 26], [34, 20]]) spark(x, y, 1, "#ffe040", "#ffffff");
    }
    if (t >= 12 && t < 18) spark(52, 8, t < 15 ? 2 : 1, "#9fb4d0", "#ffffff");
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    if (cache[t]) out.set(cache[t]);
    else {
      fb.fill(0);
      post.length = 0;
      scene(t);
      finish();
      cache[t] = out.slice();
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return tooth_section_hi;
},
function(){
const senet_board_hi = (() => {
  const SIZE = 164, N = 48, TAU = Math.PI * 2, AREA = SIZE * SIZE;
  const VIEW = [2.383,-0.406,2.344];
  const Z = VIEW[0], OX = VIEW[1], OY = VIEW[2];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(AREA);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v / 16 - 0.47) * 0.062);
  const mats = [null];
  const post = [];
  const stills = {};
  const cache = [];

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function mat(list, tex, bv, sp) {
    const src = list.split(" ").map(rgb), ramp = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      let c = 0;
      for (let s = 0; s < 24; s += 8) c |= Math.round(((src[k] >>> s) & 255) * (1 - t) + ((src[k + 1] >>> s) & 255) * t) << s;
      ramp[i] = (c | 0xff000000) >>> 0;
    }
    mats.push({ ramp, tex: TEX[tex] || null, bv: bv === undefined ? 0.13 : bv, sp: sp || 0 });
    return mats.length - 1;
  }
  function tone(m, v, x, y) {
    let k = ((v + BAYER[(y & 3) * 4 + (x & 3)]) * 23 + 0.5) | 0;
    k = k < 0 ? 0 : k > 23 ? 23 : k;
    return mats[m].ramp[k];
  }

  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const fract = (v) => v - Math.floor(v);
  const TEX = {
    wood: (x, y) => (noise(x * 0.16, y * 1.5) - 0.5) * 0.26 + (fract(y * 0.62 + noise(x * 0.11, y * 0.25) * 2.4) < 0.16 ? -0.13 : 0),
    woodv: (x, y) => (noise(x * 1.5, y * 0.16) - 0.5) * 0.26 + (fract(x * 0.62 + noise(x * 0.25, y * 0.11) * 2.4) < 0.16 ? -0.13 : 0),
    metal: (x, y) => Math.sin((x - y * 0.45) * 0.62) * 0.09 + (noise(x * 2.6, y * 0.22) - 0.5) * 0.1,
    stone: (x, y) => {
      const h = hash(Math.floor(x * 2.2), Math.floor(y * 2.2));
      return (noise(x * 0.55, y * 0.55) - 0.5) * 0.24 + (h > 0.9 ? 0.13 : h < 0.09 ? -0.15 : 0);
    },
    cloth: (x, y) => (fract((x + y) * 1.1) < 0.34 ? 0.06 : fract((x - y) * 1.1) < 0.3 ? -0.06 : 0),
    soft: (x, y) => (noise(x * 0.42, y * 0.42) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 1.7 + y * 0.5, y * 0.55) - 0.5) * 0.28,
    grain: (x, y) => (hash(Math.floor(x * 2.3), Math.floor(y * 2.3)) - 0.5) * 0.09
  };

  function layer() {
    return { M: new Uint8Array(AREA), V: new Float32Array(AREA), x0: SIZE, y0: SIZE, x1: -1, y1: -1 };
  }
  const scratch = layer();
  let cur = null;
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.M.fill(0, y * SIZE + L.x0, y * SIZE + L.x1 + 1);
    L.x0 = L.y0 = SIZE;
    L.x1 = L.y1 = -1;
  }
  function darken(c, k) {
    return (0xff000000 | ((30 + ((c >>> 16) & 255) * k) << 16) | ((14 + ((c >>> 8) & 255) * k * 0.9) << 8) | (24 + (c & 255) * k)) >>> 0;
  }
  function comp(L, dx, dy, edge) {
    if (L.x1 < 0) return;
    const M = L.M, V = L.V;
    const ya = Math.max(1, L.y0 + dy - 1), yb = Math.min(SIZE - 2, L.y1 + dy + 1);
    const xa = Math.max(1, L.x0 + dx - 1), xb = Math.min(SIZE - 2, L.x1 + dx + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * SIZE + x, j = (y - dy) * SIZE + x - dx;
        const m = M[j];
        if (m) {
          let v = V[j];
          const bv = mats[m].bv;
          if (bv) {
            if (!M[j - 2 * SIZE - 1] || !M[j - SIZE - 2]) v += bv;
            else if (!M[j + 2 * SIZE + 1] || !M[j + SIZE + 2]) v -= bv * 1.25;
          }
          fb[i] = tone(m, v, x, y);
        } else if (edge && fb[i] && (M[j - 1] || M[j + 1] || M[j - SIZE] || M[j + SIZE])) {
          fb[i] = darken(fb[i], 0.22);
        }
      }
    }
  }
  function part(draw, dx, dy) {
    wipe(scratch);
    cur = scratch;
    draw();
    cur = null;
    comp(scratch, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), true);
  }
  function still(id, draw, dx, dy) {
    let L = stills[id];
    if (!L) {
      L = stills[id] = layer();
      const prev = cur;
      cur = L;
      draw();
      cur = prev;
    }
    comp(L, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), true);
  }

  function set(x, y, m, v) {
    const i = y * SIZE + x;
    if (cur) {
      cur.M[i] = m;
      cur.V[i] = v;
      if (x < cur.x0) cur.x0 = x;
      if (x > cur.x1) cur.x1 = x;
      if (y < cur.y0) cur.y0 = y;
      if (y > cur.y1) cur.y1 = y;
    } else fb[i] = tone(m, v, x, y);
  }
  const PX = (lx) => (lx - OX) * Z - 0.5;
  const PY = (ly) => (ly - OY) * Z - 0.5;
  function A(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(PX(x0))), xb = Math.min(SIZE - 3, Math.ceil(PX(x1)));
    const ya = Math.max(2, Math.floor(PY(y0))), yb = Math.min(SIZE - 3, Math.ceil(PY(y1)));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z + OY;
      for (let x = xa; x <= xb; x++) {
        const r = fn((x + 0.5) / Z + OX, ly, x, y);
        if (r) {
          const m = r | 0;
          set(x, y, m, (r - m) * 1.002);
        }
      }
    }
  }
  const enc = (m, v) => m + (v < 0.002 ? 0.002 : v > 0.997 ? 0.997 : v) * 0.998;
  const light = (nx, ny, nz) => {
    const d = -0.46 * nx - 0.56 * ny + 0.69 * nz;
    return d < 0 ? 0.1 : 0.1 + d * 0.82;
  };
  function E(m, cx, cy, rx, ry, add) {
    const a = add || 0, t = mats[m].tex, sp = mats[m].sp;
    A(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      let v = light(nx, ny, Math.sqrt(1 - d)) + a;
      if (sp && v > 0.86) v += sp;
      if (t) v += t(x, y);
      return enc(m, v);
    });
  }
  function Ef(m, cx, cy, rx, ry, v) {
    A(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      return nx * nx + ny * ny > 1 ? 0 : enc(m, v);
    });
  }
  function C(m, x0, y0, x1, y1, r0, r1, add) {
    const a = add || 0, t = mats[m].tex, sp = mats[m].sp;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    A(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / l2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const px = x - x0 - k * dx, py = y - y0 - k * dy, r = r0 + (r1 - r0) * k, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      let v = light(px / r, py / r, Math.sqrt(Math.max(0, 1 - d2 / (r * r)))) + a;
      if (sp && v > 0.86) v += sp;
      if (t) v += t(x, y);
      return enc(m, v);
    });
  }
  function L(m, x0, y0, x1, y1, w, v) {
    const r = Math.max(w / 2, 0.55 / Z), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    A(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / l2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const px = x - x0 - k * dx, py = y - y0 - k * dy;
      return px * px + py * py > r * r ? 0 : enc(m, v);
    });
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function P(m, p, add) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    const a = 0.56 + (add || 0), t = mats[m].tex;
    A(x0, y0, x1, y1, (x, y) => {
      if (!inPoly(p, x, y)) return 0;
      let v = a - ((x - x0) / (x1 - x0 || 1) - 0.5) * 0.24 - ((y - y0) / (y1 - y0 || 1) - 0.5) * 0.3;
      if (t) v += t(x, y);
      return enc(m, v);
    });
  }
  function B(m, x, y, w, h, add) {
    P(m, [[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], add);
  }
  function Bf(m, x, y, w, h, v) {
    A(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (px, py) => (px >= x - 0.5 && px < x + w - 0.5 && py >= y - 0.5 && py < y + h - 0.5 ? enc(m, v) : 0));
  }
  function RB(m, x, y, w, h, r, add) {
    const a = 0.56 + (add || 0), t = mats[m].tex;
    const cx = x + w / 2 - 0.5, cy = y + h / 2 - 0.5;
    A(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (px, py) => {
      const qx = Math.abs(px - cx) - (w / 2 - r), qy = Math.abs(py - cy) - (h / 2 - r);
      if (Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) > r) return 0;
      let v = a - (px - cx) / w * 0.22 - (py - cy) / h * 0.3;
      if (t) v += t(px, py);
      return enc(m, v);
    });
  }
  function CY(m, x, y, w, h, add) {
    const a = add || 0, t = mats[m].tex, x0 = x - 0.5;
    A(x0, y - 0.5, x0 + w, y + h - 0.5, (px, py) => {
      const n = (px - x0) / w * 2 - 1;
      if (n < -1 || n > 1 || py < y - 0.5 || py >= y + h - 0.5) return 0;
      let v = light(n * 0.95, 0.05, Math.sqrt(Math.max(0, 1 - n * n * 0.9))) + a;
      if (t) v += t(px, py);
      return enc(m, v);
    });
  }

  function dot(x, y, c, s) {
    post.push([0, x, y, rgb(c), s || 1]);
  }
  function spark(x, y, r, c, c2) {
    post.push([1, x, y, rgb(c), r, rgb(c2 || "#ffffff")]);
  }
  function pix(x, y, c) {
    if (x > 1 && y > 1 && x < SIZE - 2 && y < SIZE - 2) out[y * SIZE + x] = c;
  }
  function flushPost() {
    for (const p of post) {
      const x = Math.round(PX(p[1])), y = Math.round(PY(p[2]));
      if (p[0] === 0) {
        const n = Math.max(1, Math.round(p[4] * Z * 0.75)), o = n >> 1;
        for (let j = 0; j < n; j++) {
          for (let i = 0; i < n; i++) if (n < 3 || (i !== 0 && i !== n - 1) || (j !== 0 && j !== n - 1)) pix(x - o + i, y - o + j, p[3]);
        }
        continue;
      }
      const len = Math.round((p[4] + 0.4) * Z), c = p[3], w = p[5];
      for (let k = 1; k <= len; k++) {
        const col = k <= len * 0.45 ? w : c;
        pix(x - k, y, col); pix(x + k, y, col); pix(x, y - k, col); pix(x, y + k, col);
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) pix(x + i, y + j, w);
      if (len > 3) { pix(x - 2, y - 2, c); pix(x + 2, y - 2, c); pix(x - 2, y + 2, c); pix(x + 2, y + 2, c); }
    }
  }
  function finish() {
    out.fill(0);
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x, c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - SIZE] || fb[i - 1] || fb[i + 1] || fb[i + SIZE];
        if (n) out[i] = darken(n, 0.16);
      }
    }
    flushPost();
  }

  const lapis = mat("#0a1a44 #14306a #1f4c9c #3370c4 #58a0e0 #a8e8f8", "stone", 0.14);
  const sqr = mat("#1f4c9c #3370c4 #58a0e0 #8cc8f0 #d0f0ff", "stone", 0.05);
  const gold = mat("#5a3c04 #a87c1c #dcae2e #ffd956 #fff2a8 #ffffff", "metal", 0.17, 0.15);
  const ivory = mat("#7a6450 #bda98c #e8dcc0 #fffaea #ffffff", "grain", 0.13);
  const wood = mat("#3a1c10 #6b3b22 #9c5c30 #c98945 #e9b56a #fbd998", "wood", 0.18);
  const shade = mat("#0a1a44 #14306a", null, 0);
  const CX = (i) => 9 + i * 5.6;
  function cone(x, y) {
    part(() => {
      A(x - 4, y - 9, x + 4.4, y + 1.6, (px, py) => {
        const k = (py - (y - 8)) / 9;
        if (k < 0 || py > y + 1.4) return 0;
        const w = 0.9 + k * 2.8, n = (px - x - 0.1) / w;
        if (n < -1 || n > 1) return 0;
        return enc(ivory, light(n * 0.9, -0.3, Math.sqrt(Math.max(0, 1 - n * n * 0.8))) + 0.1 + (noise(px * 0.5, py * 2) - 0.5) * 0.1);
      });
      Bf(ivory, x - 3, y - 0.4, 7, 0.8, 0.3);
      E(ivory, x + 0.2, y - 8.4, 1.8, 1.8, 0.12);
    });
  }
  function spool(x, y) {
    part(() => {
      const p = [[x - 3.6, y - 7.4], [x + 3.6, y - 7.4], [x + 3.4, y - 6], [x + 1.3, y - 3], [x + 3.6, y + 0.6], [x + 3.6, y + 1.4], [x - 3.6, y + 1.4], [x - 3.6, y + 0.6], [x - 1.3, y - 3], [x - 3.4, y - 6]];
      A(x - 4, y - 8, x + 4, y + 2, (px, py) => {
        if (!inPoly(p, px, py)) return 0;
        const n = (px - x) / 3.8;
        return enc(gold, light(n * 0.95, -0.15, Math.sqrt(Math.max(0, 1 - n * n * 0.8))) + 0.02);
      });
      L(gold, x - 3, y - 6.6, x + 2.6, y - 6.6, 0.6, 0.95);
      L(gold, x - 1.3, y - 3, x + 1.3, y - 3, 0.8, 0.15);
    });
  }
  function scene(f) {
    still("board", () => {
      B(lapis, 5, 24, 58, 21.4, -0.06);
      Bf(lapis, 5, 24, 58, 0.8, 0.82);
      B(lapis, 5, 45, 58, 5.4, -0.26);
      Bf(lapis, 5, 45, 58, 0.8, 0.66);
      Bf(gold, 5, 49.2, 58, 0.7, 0.55);
      for (let x = 9; x < 60; x += 7) {
        P(gold, [[x, 46], [x + 1.6, 47.4], [x, 48.8], [x - 1.6, 47.4]], 0.14);
        Ef(sqr, x + 3.5, 47.4, 0.8, 0.8, 0.6);
      }
      for (let r = 0; r < 3; r++) {
        for (let i = 0; i < 10; i++) {
          const x = CX(i) - 2.5, y = 26 + r * 6;
          RB(sqr, x, y, 5.2, 5.2, 0.6, (i + r) % 2 ? -0.14 : 0.1);
          Bf(sqr, x + 0.4, y, 4.4, 0.6, 0.92);
          Bf(lapis, x + 0.4, y + 4.6, 4.4, 0.6, 0.3);
          if ((r === 0 && i === 7) || (r === 2 && i === 4)) {
            P(gold, [[x + 2, y + 0.2], [x + 3, y + 1.6], [x + 4.4, y + 2.1], [x + 3, y + 2.8], [x + 2, y + 4.2], [x + 1, y + 2.8], [x - 0.4, y + 2.1], [x + 1, y + 1.6]], 0.14);
          }
          if (r === 1 && i === 1) {
            Bf(shade, x + 0.8, y + 1.8, 3.4, 0.8, 0.5); Bf(shade, x + 2.1, y + 0.8, 0.8, 3.4, 0.5);
            Ef(shade, x + 2, y + 0.8, 0.9, 0.7, 0.5);
          }
        }
      }
      RB(wood, 7, 50, 5, 5.4, 1, 0.02); RB(wood, 56, 50, 5, 5.4, 1, -0.06);
    });
    spool(CX(8), 30);
    cone(CX(1), 30);
    spool(CX(3), 42);
    cone(CX(9), 42);
    const step = Math.floor(f / 8), q = (f % 8) / 8;
    const stops = [2, 3, 4, 5, 6, 7, 2];
    const from = stops[step], to = stops[step + 1];
    const hx = CX(from) + (CX(to) - CX(from)) * q;
    const hy = 36 - Math.sin(q * Math.PI) * (step === 5 ? 15 : 8);
    Ef(shade, hx, 37, 2.8 - Math.sin(q * Math.PI), 0.8, 0.6);
    cone(hx, hy);
    for (let i = 0; i < 4; i++) {
      const x = 14 + i * 12;
      const ph = (f + i * 5) * TAU / 16;
      const rolling = f < 24;
      const hop = rolling ? Math.abs(Math.sin(ph)) * 3 : 0;
      const tilt = rolling ? Math.sin(ph + i) * 2.5 : (i % 2 ? 1 : -1);
      const face = rolling ? Math.floor((f + i * 3) / 3) % 2 : i % 2;
      part(() => {
        C(wood, x, 58 - hop - tilt, x + 8, 58 - hop + tilt, 2.3, 2.3, face ? 0.14 : -0.14);
        L(wood, x, 56.9 - hop - tilt, x + 8, 56.9 - hop + tilt, 0.7, face ? 0.98 : 0.7);
        if (!face) for (const k of [0.2, 0.5, 0.8]) Ef(gold, x + 8 * k, 58.2 - hop - tilt + 2 * tilt * k, 0.8, 0.8, 0.72);
      });
    }
    if (step === 5 && q > 0.5) spark(CX(7), 23, 2, "#ffd956", "#ffffff");
    if (f >= 40) spark(CX(2), 24, f % 4 < 2 ? 1 : 2, "#ffd956", "#ffffff");
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    if (cache[t]) out.set(cache[t]);
    else {
      fb.fill(0);
      post.length = 0;
      scene(t);
      finish();
      cache[t] = out.slice();
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return senet_board_hi;
},
function(){
const church_pew_hi = (() => {
  const SIZE = 164, N = 48, TAU = Math.PI * 2, AREA = SIZE * SIZE;
  const VIEW = [2.254,-3.147,-4.72];
  const Z = VIEW[0], OX = VIEW[1], OY = VIEW[2];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(AREA);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v / 16 - 0.47) * 0.062);
  const mats = [null];
  const post = [];
  const stills = {};
  const cache = [];

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function mat(list, tex, bv, sp) {
    const src = list.split(" ").map(rgb), ramp = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      let c = 0;
      for (let s = 0; s < 24; s += 8) c |= Math.round(((src[k] >>> s) & 255) * (1 - t) + ((src[k + 1] >>> s) & 255) * t) << s;
      ramp[i] = (c | 0xff000000) >>> 0;
    }
    mats.push({ ramp, tex: TEX[tex] || null, bv: bv === undefined ? 0.13 : bv, sp: sp || 0 });
    return mats.length - 1;
  }
  function tone(m, v, x, y) {
    let k = ((v + BAYER[(y & 3) * 4 + (x & 3)]) * 23 + 0.5) | 0;
    k = k < 0 ? 0 : k > 23 ? 23 : k;
    return mats[m].ramp[k];
  }

  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const fract = (v) => v - Math.floor(v);
  const TEX = {
    wood: (x, y) => (noise(x * 0.16, y * 1.5) - 0.5) * 0.26 + (fract(y * 0.62 + noise(x * 0.11, y * 0.25) * 2.4) < 0.16 ? -0.13 : 0),
    woodv: (x, y) => (noise(x * 1.5, y * 0.16) - 0.5) * 0.26 + (fract(x * 0.62 + noise(x * 0.25, y * 0.11) * 2.4) < 0.16 ? -0.13 : 0),
    metal: (x, y) => Math.sin((x - y * 0.45) * 0.62) * 0.09 + (noise(x * 2.6, y * 0.22) - 0.5) * 0.1,
    stone: (x, y) => {
      const h = hash(Math.floor(x * 2.2), Math.floor(y * 2.2));
      return (noise(x * 0.55, y * 0.55) - 0.5) * 0.24 + (h > 0.9 ? 0.13 : h < 0.09 ? -0.15 : 0);
    },
    cloth: (x, y) => (fract((x + y) * 1.1) < 0.34 ? 0.06 : fract((x - y) * 1.1) < 0.3 ? -0.06 : 0),
    soft: (x, y) => (noise(x * 0.42, y * 0.42) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 1.7 + y * 0.5, y * 0.55) - 0.5) * 0.28,
    grain: (x, y) => (hash(Math.floor(x * 2.3), Math.floor(y * 2.3)) - 0.5) * 0.09
  };

  function layer() {
    return { M: new Uint8Array(AREA), V: new Float32Array(AREA), x0: SIZE, y0: SIZE, x1: -1, y1: -1 };
  }
  const scratch = layer();
  let cur = null;
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.M.fill(0, y * SIZE + L.x0, y * SIZE + L.x1 + 1);
    L.x0 = L.y0 = SIZE;
    L.x1 = L.y1 = -1;
  }
  function darken(c, k) {
    return (0xff000000 | ((30 + ((c >>> 16) & 255) * k) << 16) | ((14 + ((c >>> 8) & 255) * k * 0.9) << 8) | (24 + (c & 255) * k)) >>> 0;
  }
  function comp(L, dx, dy, edge) {
    if (L.x1 < 0) return;
    const M = L.M, V = L.V;
    const ya = Math.max(1, L.y0 + dy - 1), yb = Math.min(SIZE - 2, L.y1 + dy + 1);
    const xa = Math.max(1, L.x0 + dx - 1), xb = Math.min(SIZE - 2, L.x1 + dx + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * SIZE + x, j = (y - dy) * SIZE + x - dx;
        const m = M[j];
        if (m) {
          let v = V[j];
          const bv = mats[m].bv;
          if (bv) {
            if (!M[j - 2 * SIZE - 1] || !M[j - SIZE - 2]) v += bv;
            else if (!M[j + 2 * SIZE + 1] || !M[j + SIZE + 2]) v -= bv * 1.25;
          }
          fb[i] = tone(m, v, x, y);
        } else if (edge && fb[i] && (M[j - 1] || M[j + 1] || M[j - SIZE] || M[j + SIZE])) {
          fb[i] = darken(fb[i], 0.22);
        }
      }
    }
  }
  function part(draw, dx, dy) {
    wipe(scratch);
    cur = scratch;
    draw();
    cur = null;
    comp(scratch, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), true);
  }
  function still(id, draw, dx, dy) {
    let L = stills[id];
    if (!L) {
      L = stills[id] = layer();
      const prev = cur;
      cur = L;
      draw();
      cur = prev;
    }
    comp(L, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), true);
  }

  function set(x, y, m, v) {
    const i = y * SIZE + x;
    if (cur) {
      cur.M[i] = m;
      cur.V[i] = v;
      if (x < cur.x0) cur.x0 = x;
      if (x > cur.x1) cur.x1 = x;
      if (y < cur.y0) cur.y0 = y;
      if (y > cur.y1) cur.y1 = y;
    } else fb[i] = tone(m, v, x, y);
  }
  const PX = (lx) => (lx - OX) * Z - 0.5;
  const PY = (ly) => (ly - OY) * Z - 0.5;
  function A(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(PX(x0))), xb = Math.min(SIZE - 3, Math.ceil(PX(x1)));
    const ya = Math.max(2, Math.floor(PY(y0))), yb = Math.min(SIZE - 3, Math.ceil(PY(y1)));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z + OY;
      for (let x = xa; x <= xb; x++) {
        const r = fn((x + 0.5) / Z + OX, ly, x, y);
        if (r) {
          const m = r | 0;
          set(x, y, m, (r - m) * 1.002);
        }
      }
    }
  }
  const enc = (m, v) => m + (v < 0.002 ? 0.002 : v > 0.997 ? 0.997 : v) * 0.998;
  const light = (nx, ny, nz) => {
    const d = -0.46 * nx - 0.56 * ny + 0.69 * nz;
    return d < 0 ? 0.1 : 0.1 + d * 0.82;
  };
  function E(m, cx, cy, rx, ry, add) {
    const a = add || 0, t = mats[m].tex, sp = mats[m].sp;
    A(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      let v = light(nx, ny, Math.sqrt(1 - d)) + a;
      if (sp && v > 0.86) v += sp;
      if (t) v += t(x, y);
      return enc(m, v);
    });
  }
  function Ef(m, cx, cy, rx, ry, v) {
    A(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      return nx * nx + ny * ny > 1 ? 0 : enc(m, v);
    });
  }
  function C(m, x0, y0, x1, y1, r0, r1, add) {
    const a = add || 0, t = mats[m].tex, sp = mats[m].sp;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    A(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / l2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const px = x - x0 - k * dx, py = y - y0 - k * dy, r = r0 + (r1 - r0) * k, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      let v = light(px / r, py / r, Math.sqrt(Math.max(0, 1 - d2 / (r * r)))) + a;
      if (sp && v > 0.86) v += sp;
      if (t) v += t(x, y);
      return enc(m, v);
    });
  }
  function L(m, x0, y0, x1, y1, w, v) {
    const r = Math.max(w / 2, 0.55 / Z), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    A(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / l2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const px = x - x0 - k * dx, py = y - y0 - k * dy;
      return px * px + py * py > r * r ? 0 : enc(m, v);
    });
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function P(m, p, add) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    const a = 0.56 + (add || 0), t = mats[m].tex;
    A(x0, y0, x1, y1, (x, y) => {
      if (!inPoly(p, x, y)) return 0;
      let v = a - ((x - x0) / (x1 - x0 || 1) - 0.5) * 0.24 - ((y - y0) / (y1 - y0 || 1) - 0.5) * 0.3;
      if (t) v += t(x, y);
      return enc(m, v);
    });
  }
  function B(m, x, y, w, h, add) {
    P(m, [[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], add);
  }
  function Bf(m, x, y, w, h, v) {
    A(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (px, py) => (px >= x - 0.5 && px < x + w - 0.5 && py >= y - 0.5 && py < y + h - 0.5 ? enc(m, v) : 0));
  }
  function RB(m, x, y, w, h, r, add) {
    const a = 0.56 + (add || 0), t = mats[m].tex;
    const cx = x + w / 2 - 0.5, cy = y + h / 2 - 0.5;
    A(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (px, py) => {
      const qx = Math.abs(px - cx) - (w / 2 - r), qy = Math.abs(py - cy) - (h / 2 - r);
      if (Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) > r) return 0;
      let v = a - (px - cx) / w * 0.22 - (py - cy) / h * 0.3;
      if (t) v += t(px, py);
      return enc(m, v);
    });
  }
  function CY(m, x, y, w, h, add) {
    const a = add || 0, t = mats[m].tex, x0 = x - 0.5;
    A(x0, y - 0.5, x0 + w, y + h - 0.5, (px, py) => {
      const n = (px - x0) / w * 2 - 1;
      if (n < -1 || n > 1 || py < y - 0.5 || py >= y + h - 0.5) return 0;
      let v = light(n * 0.95, 0.05, Math.sqrt(Math.max(0, 1 - n * n * 0.9))) + a;
      if (t) v += t(px, py);
      return enc(m, v);
    });
  }

  function dot(x, y, c, s) {
    post.push([0, x, y, rgb(c), s || 1]);
  }
  function spark(x, y, r, c, c2) {
    post.push([1, x, y, rgb(c), r, rgb(c2 || "#ffffff")]);
  }
  function pix(x, y, c) {
    if (x > 1 && y > 1 && x < SIZE - 2 && y < SIZE - 2) out[y * SIZE + x] = c;
  }
  function flushPost() {
    for (const p of post) {
      const x = Math.round(PX(p[1])), y = Math.round(PY(p[2]));
      if (p[0] === 0) {
        const n = Math.max(1, Math.round(p[4] * Z * 0.75)), o = n >> 1;
        for (let j = 0; j < n; j++) {
          for (let i = 0; i < n; i++) if (n < 3 || (i !== 0 && i !== n - 1) || (j !== 0 && j !== n - 1)) pix(x - o + i, y - o + j, p[3]);
        }
        continue;
      }
      const len = Math.round((p[4] + 0.4) * Z), c = p[3], w = p[5];
      for (let k = 1; k <= len; k++) {
        const col = k <= len * 0.45 ? w : c;
        pix(x - k, y, col); pix(x + k, y, col); pix(x, y - k, col); pix(x, y + k, col);
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) pix(x + i, y + j, w);
      if (len > 3) { pix(x - 2, y - 2, c); pix(x + 2, y - 2, c); pix(x - 2, y + 2, c); pix(x + 2, y + 2, c); }
    }
  }
  function finish() {
    out.fill(0);
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x, c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - SIZE] || fb[i - 1] || fb[i + 1] || fb[i + SIZE];
        if (n) out[i] = darken(n, 0.16);
      }
    }
    flushPost();
  }

  const wood = mat("#1c0c0a #2c1612 #4a2418 #6b3620 #8c4c2a #b06c3a #d89a58 #f0c080", "wood", 0.19);
  const woodv = mat("#1c0c0a #2c1612 #4a2418 #6b3620 #8c4c2a #b06c3a #d89a58", "woodv", 0.19);
  const carve = mat("#140806 #2c1612 #4a2418 #6b3620 #b06c3a #e0a868", null, 0.1);
  const cush = mat("#4a0c20 #8a2038 #c4344a #e86070 #ff9a98", "cloth", 0.16);
  const gold = mat("#8a5a10 #d99c2c #ffd75a #fff4c4", null, 0.1);
  function side(x) {
    still("side" + x, () => {
      P(woodv, [[x - 0.4, 24], [x + 1, 19], [x + 3, 15], [x + 5, 13], [x + 7, 15], [x + 9, 19], [x + 10.4, 24], [x + 10.4, 60], [x - 0.4, 60]], 0.06);
      Bf(woodv, x, 24, 1.6, 36, 0.82);
      Bf(woodv, x + 8.2, 24, 2.2, 36, 0.3);
      Ef(carve, x + 5, 21, 2.6, 2.6, 0.08); Ef(carve, x + 2.6, 24.2, 2.1, 2.1, 0.08); Ef(carve, x + 7.4, 24.2, 2.1, 2.1, 0.08);
      E(carve, x + 5, 21, 1.4, 1.4, 0.2); E(carve, x + 2.6, 24.2, 1.1, 1.1, 0.05); E(carve, x + 7.4, 24.2, 1.1, 1.1, 0.05);
      Ef(gold, x + 5, 21, 0.6, 0.6, 0.7);
      P(carve, [[x + 2.4, 31], [x + 5, 27.4], [x + 7.6, 31], [x + 7.6, 51], [x + 2.4, 51]], -0.24);
      L(carve, x + 2.4, 31, x + 5, 27.4, 0.6, 0.08); L(carve, x + 2.4, 31, x + 2.4, 51, 0.6, 0.08);
      L(carve, x + 7.8, 31, x + 7.8, 51, 0.6, 0.86); L(carve, x + 2.4, 51.2, x + 7.6, 51.2, 0.6, 0.86);
      L(carve, x + 5, 32, x + 5, 49, 0.7, 0.66);
      for (const y of [35, 41, 47]) {
        P(carve, [[x + 5, y - 2.2], [x + 6.6, y], [x + 5, y + 2.2], [x + 3.4, y]], 0.12);
        Ef(carve, x + 5, y, 0.6, 0.6, 0.15);
      }
      RB(wood, x - 0.6, 55.6, 11.4, 4.8, 0.8, 0.1);
      Bf(wood, x - 0.2, 55.8, 10.6, 0.7, 0.92);
    });
    still("knob" + x, () => {
      E(wood, x + 5, 10.6, 3, 3);
      RB(wood, x + 3.4, 12.6, 3.4, 1.8, 0.5, 0.05);
      Ef(wood, x + 3.9, 9.5, 0.9, 0.9, 0.97);
    });
  }
  function scene(f) {
    still("back", () => {
      B(wood, 12, 19, 44, 24, -0.04);
      for (let y = 19; y < 43; y += 8) {
        Bf(wood, 12, y, 44, 0.8, 0.8); Bf(wood, 12, y + 6, 44, 1, 0.3); Bf(wood, 12, y + 7, 44, 1, 0.12);
      }
      for (let x = 14; x < 56; x += 10) for (const y of [23, 31]) { Ef(carve, x, y, 0.7, 0.7, 0.2); Ef(carve, x - 0.2, y - 0.2, 0.35, 0.35, 0.8); }
    });
    still("rail", () => { RB(wood, 12, 15.6, 44, 4.4, 1.2, 0.1); Bf(wood, 13, 16, 42, 0.8, 0.94); });
    still("seat", () => {
      P(wood, [[11, 40], [57, 40], [60.4, 48.4], [7.6, 48.4]], 0.12);
      L(wood, 12, 40.8, 56, 40.8, 0.8, 0.94);
      L(wood, 10.6, 45, 57.4, 45, 0.6, 0.34);
    });
    still("apron", () => { RB(wood, 8, 48.8, 52, 5.4, 0.8, -0.06); Bf(wood, 8.4, 49.2, 51, 0.7, 0.9); for (let x = 16; x < 54; x += 6) P(carve, [[x, 50], [x + 2.4, 51.6], [x, 53.2], [x - 2.4, 51.6]], -0.08); });
    still("stretch", () => { RB(woodv, 17, 54, 34, 3.2, 0.8, -0.2); });
    still("cushion", () => {
      RB(cush, 30, 38.8, 16, 6.4, 2.6, 0.04);
      Bf(cush, 32, 39.4, 12, 0.6, 0.9);
      Bf(gold, 37.4, 39.8, 1.2, 4.6, 0.72); Bf(gold, 35.8, 41, 4.4, 1.2, 0.72);
      for (const x of [30.6, 45]) { L(gold, x, 43, x - 0.4, 46.4, 0.7, 0.6); }
    });
    side(3);
    side(54);
    const pos = -18 + ((f + 22) % 48) * 2.2;
    const tints = [[255, 100, 150], [255, 205, 70], [90, 210, 235]];
    for (let y = 1; y < SIZE - 1; y++) {
      const ly = (y + 0.5) / Z + OY;
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x, c = fb[i];
        if (!c) continue;
        const k = (x + 0.5) / Z + OX + ly * 0.6 - pos;
        if (k < 0 || k >= 18) continue;
        const band = tints[Math.floor(k / 6)];
        const edge = k % 6 < 0.8 || k % 6 > 5.2;
        const a = edge && ((x + y) & 1) ? 0.12 : 0.36;
        let r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
        r += (band[0] - r) * a + 12; g += (band[1] - g) * a + 8; b += (band[2] - b) * a + 4;
        fb[i] = (0xff000000 | (Math.min(255, b) << 16) | (Math.min(255, g) << 8) | Math.min(255, r)) >>> 0;
      }
    }
    const sp = [[20, 42, 0], [46, 45, 16], [28, 17, 32], [50, 28, 8], [15, 50, 24], [8, 10, 40]];
    for (const [x, y, off] of sp) {
      const k = (f + off) % 48;
      if (k < 9) spark(x, y, k < 3 ? 1 : k < 6 ? 2 : 1, "#ffd75a", "#ffffff");
    }
    for (let i = 0; i < 10; i++) {
      const x = 16 + i * 4.2 + Math.sin(f * TAU / N + i) * 2, y = 3 + ((i * 7 + f / 4) % 12);
      dot(x, y, i % 3 ? "#d99c2c" : "#ffd75a", i % 2 ? 0.55 : 0.9);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    if (cache[t]) out.set(cache[t]);
    else {
      fb.fill(0);
      post.length = 0;
      scene(t);
      finish();
      cache[t] = out.slice();
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return church_pew_hi;
},
function(){
const teh_tarik_hi = (() => {
  const SIZE = 164, N = 48, TAU = Math.PI * 2, AREA = SIZE * SIZE;
  const VIEW = [2.325,-1.266,-3.016];
  const Z = VIEW[0], OX = VIEW[1], OY = VIEW[2];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(AREA);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v / 16 - 0.47) * 0.062);
  const mats = [null];
  const post = [];
  const stills = {};
  const cache = [];

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function mat(list, tex, bv, sp) {
    const src = list.split(" ").map(rgb), ramp = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      let c = 0;
      for (let s = 0; s < 24; s += 8) c |= Math.round(((src[k] >>> s) & 255) * (1 - t) + ((src[k + 1] >>> s) & 255) * t) << s;
      ramp[i] = (c | 0xff000000) >>> 0;
    }
    mats.push({ ramp, tex: TEX[tex] || null, bv: bv === undefined ? 0.13 : bv, sp: sp || 0 });
    return mats.length - 1;
  }
  function tone(m, v, x, y) {
    let k = ((v + BAYER[(y & 3) * 4 + (x & 3)]) * 23 + 0.5) | 0;
    k = k < 0 ? 0 : k > 23 ? 23 : k;
    return mats[m].ramp[k];
  }

  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const fract = (v) => v - Math.floor(v);
  const TEX = {
    wood: (x, y) => (noise(x * 0.16, y * 1.5) - 0.5) * 0.26 + (fract(y * 0.62 + noise(x * 0.11, y * 0.25) * 2.4) < 0.16 ? -0.13 : 0),
    woodv: (x, y) => (noise(x * 1.5, y * 0.16) - 0.5) * 0.26 + (fract(x * 0.62 + noise(x * 0.25, y * 0.11) * 2.4) < 0.16 ? -0.13 : 0),
    metal: (x, y) => Math.sin((x - y * 0.45) * 0.62) * 0.09 + (noise(x * 2.6, y * 0.22) - 0.5) * 0.1,
    stone: (x, y) => {
      const h = hash(Math.floor(x * 2.2), Math.floor(y * 2.2));
      return (noise(x * 0.55, y * 0.55) - 0.5) * 0.24 + (h > 0.9 ? 0.13 : h < 0.09 ? -0.15 : 0);
    },
    cloth: (x, y) => (fract((x + y) * 1.1) < 0.34 ? 0.06 : fract((x - y) * 1.1) < 0.3 ? -0.06 : 0),
    soft: (x, y) => (noise(x * 0.42, y * 0.42) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 1.7 + y * 0.5, y * 0.55) - 0.5) * 0.28,
    grain: (x, y) => (hash(Math.floor(x * 2.3), Math.floor(y * 2.3)) - 0.5) * 0.09
  };

  function layer() {
    return { M: new Uint8Array(AREA), V: new Float32Array(AREA), x0: SIZE, y0: SIZE, x1: -1, y1: -1 };
  }
  const scratch = layer();
  let cur = null;
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.M.fill(0, y * SIZE + L.x0, y * SIZE + L.x1 + 1);
    L.x0 = L.y0 = SIZE;
    L.x1 = L.y1 = -1;
  }
  function darken(c, k) {
    return (0xff000000 | ((30 + ((c >>> 16) & 255) * k) << 16) | ((14 + ((c >>> 8) & 255) * k * 0.9) << 8) | (24 + (c & 255) * k)) >>> 0;
  }
  function comp(L, dx, dy, edge) {
    if (L.x1 < 0) return;
    const M = L.M, V = L.V;
    const ya = Math.max(1, L.y0 + dy - 1), yb = Math.min(SIZE - 2, L.y1 + dy + 1);
    const xa = Math.max(1, L.x0 + dx - 1), xb = Math.min(SIZE - 2, L.x1 + dx + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * SIZE + x, j = (y - dy) * SIZE + x - dx;
        const m = M[j];
        if (m) {
          let v = V[j];
          const bv = mats[m].bv;
          if (bv) {
            if (!M[j - 2 * SIZE - 1] || !M[j - SIZE - 2]) v += bv;
            else if (!M[j + 2 * SIZE + 1] || !M[j + SIZE + 2]) v -= bv * 1.25;
          }
          fb[i] = tone(m, v, x, y);
        } else if (edge && fb[i] && (M[j - 1] || M[j + 1] || M[j - SIZE] || M[j + SIZE])) {
          fb[i] = darken(fb[i], 0.22);
        }
      }
    }
  }
  function part(draw, dx, dy) {
    wipe(scratch);
    cur = scratch;
    draw();
    cur = null;
    comp(scratch, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), true);
  }
  function still(id, draw, dx, dy) {
    let L = stills[id];
    if (!L) {
      L = stills[id] = layer();
      const prev = cur;
      cur = L;
      draw();
      cur = prev;
    }
    comp(L, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), true);
  }

  function set(x, y, m, v) {
    const i = y * SIZE + x;
    if (cur) {
      cur.M[i] = m;
      cur.V[i] = v;
      if (x < cur.x0) cur.x0 = x;
      if (x > cur.x1) cur.x1 = x;
      if (y < cur.y0) cur.y0 = y;
      if (y > cur.y1) cur.y1 = y;
    } else fb[i] = tone(m, v, x, y);
  }
  const PX = (lx) => (lx - OX) * Z - 0.5;
  const PY = (ly) => (ly - OY) * Z - 0.5;
  function A(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(PX(x0))), xb = Math.min(SIZE - 3, Math.ceil(PX(x1)));
    const ya = Math.max(2, Math.floor(PY(y0))), yb = Math.min(SIZE - 3, Math.ceil(PY(y1)));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z + OY;
      for (let x = xa; x <= xb; x++) {
        const r = fn((x + 0.5) / Z + OX, ly, x, y);
        if (r) {
          const m = r | 0;
          set(x, y, m, (r - m) * 1.002);
        }
      }
    }
  }
  const enc = (m, v) => m + (v < 0.002 ? 0.002 : v > 0.997 ? 0.997 : v) * 0.998;
  const light = (nx, ny, nz) => {
    const d = -0.46 * nx - 0.56 * ny + 0.69 * nz;
    return d < 0 ? 0.1 : 0.1 + d * 0.82;
  };
  function E(m, cx, cy, rx, ry, add) {
    const a = add || 0, t = mats[m].tex, sp = mats[m].sp;
    A(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      let v = light(nx, ny, Math.sqrt(1 - d)) + a;
      if (sp && v > 0.86) v += sp;
      if (t) v += t(x, y);
      return enc(m, v);
    });
  }
  function Ef(m, cx, cy, rx, ry, v) {
    A(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      return nx * nx + ny * ny > 1 ? 0 : enc(m, v);
    });
  }
  function C(m, x0, y0, x1, y1, r0, r1, add) {
    const a = add || 0, t = mats[m].tex, sp = mats[m].sp;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    A(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / l2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const px = x - x0 - k * dx, py = y - y0 - k * dy, r = r0 + (r1 - r0) * k, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      let v = light(px / r, py / r, Math.sqrt(Math.max(0, 1 - d2 / (r * r)))) + a;
      if (sp && v > 0.86) v += sp;
      if (t) v += t(x, y);
      return enc(m, v);
    });
  }
  function L(m, x0, y0, x1, y1, w, v) {
    const r = Math.max(w / 2, 0.55 / Z), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    A(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / l2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const px = x - x0 - k * dx, py = y - y0 - k * dy;
      return px * px + py * py > r * r ? 0 : enc(m, v);
    });
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function P(m, p, add) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    const a = 0.56 + (add || 0), t = mats[m].tex;
    A(x0, y0, x1, y1, (x, y) => {
      if (!inPoly(p, x, y)) return 0;
      let v = a - ((x - x0) / (x1 - x0 || 1) - 0.5) * 0.24 - ((y - y0) / (y1 - y0 || 1) - 0.5) * 0.3;
      if (t) v += t(x, y);
      return enc(m, v);
    });
  }
  function B(m, x, y, w, h, add) {
    P(m, [[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], add);
  }
  function Bf(m, x, y, w, h, v) {
    A(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (px, py) => (px >= x - 0.5 && px < x + w - 0.5 && py >= y - 0.5 && py < y + h - 0.5 ? enc(m, v) : 0));
  }
  function RB(m, x, y, w, h, r, add) {
    const a = 0.56 + (add || 0), t = mats[m].tex;
    const cx = x + w / 2 - 0.5, cy = y + h / 2 - 0.5;
    A(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (px, py) => {
      const qx = Math.abs(px - cx) - (w / 2 - r), qy = Math.abs(py - cy) - (h / 2 - r);
      if (Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) > r) return 0;
      let v = a - (px - cx) / w * 0.22 - (py - cy) / h * 0.3;
      if (t) v += t(px, py);
      return enc(m, v);
    });
  }
  function CY(m, x, y, w, h, add) {
    const a = add || 0, t = mats[m].tex, x0 = x - 0.5;
    A(x0, y - 0.5, x0 + w, y + h - 0.5, (px, py) => {
      const n = (px - x0) / w * 2 - 1;
      if (n < -1 || n > 1 || py < y - 0.5 || py >= y + h - 0.5) return 0;
      let v = light(n * 0.95, 0.05, Math.sqrt(Math.max(0, 1 - n * n * 0.9))) + a;
      if (t) v += t(px, py);
      return enc(m, v);
    });
  }

  function dot(x, y, c, s) {
    post.push([0, x, y, rgb(c), s || 1]);
  }
  function spark(x, y, r, c, c2) {
    post.push([1, x, y, rgb(c), r, rgb(c2 || "#ffffff")]);
  }
  function pix(x, y, c) {
    if (x > 1 && y > 1 && x < SIZE - 2 && y < SIZE - 2) out[y * SIZE + x] = c;
  }
  function flushPost() {
    for (const p of post) {
      const x = Math.round(PX(p[1])), y = Math.round(PY(p[2]));
      if (p[0] === 0) {
        const n = Math.max(1, Math.round(p[4] * Z * 0.75)), o = n >> 1;
        for (let j = 0; j < n; j++) {
          for (let i = 0; i < n; i++) if (n < 3 || (i !== 0 && i !== n - 1) || (j !== 0 && j !== n - 1)) pix(x - o + i, y - o + j, p[3]);
        }
        continue;
      }
      const len = Math.round((p[4] + 0.4) * Z), c = p[3], w = p[5];
      for (let k = 1; k <= len; k++) {
        const col = k <= len * 0.45 ? w : c;
        pix(x - k, y, col); pix(x + k, y, col); pix(x, y - k, col); pix(x, y + k, col);
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) pix(x + i, y + j, w);
      if (len > 3) { pix(x - 2, y - 2, c); pix(x + 2, y - 2, c); pix(x - 2, y + 2, c); pix(x + 2, y + 2, c); }
    }
  }
  function finish() {
    out.fill(0);
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x, c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - SIZE] || fb[i - 1] || fb[i + 1] || fb[i + SIZE];
        if (n) out[i] = darken(n, 0.16);
      }
    }
    flushPost();
  }

  const steel = mat("#2a3048 #545c74 #7e88a2 #aeb8cc #d8e0ec #ffffff", "metal", 0.16, 0.2);
  const tea = mat("#3a1a08 #6e3618 #a85c28 #d0864a #e8b47a #f8dcb0", "soft", 0.08);
  const froth = mat("#b07a44 #d8a870 #f8dcb0 #fff6e6 #ffffff", "grain", 0.1);
  function cup(cx, cy, tilt, foam, f) {
    const co = Math.cos(tilt), si = Math.sin(tilt);
    const at = (u, v) => [cx + u * co - v * si, cy + u * si + v * co];
    const side = cx > 34 ? 1 : -1;
    part(() => {
      const [a0, a1] = at(side * 8, -4), [b0, b1] = at(side * 12, -2), [c0, c1] = at(side * 12, 3), [d0, d1] = at(side * 7, 5);
      C(steel, a0, a1, b0, b1, 1.4, 1.4, 0.05); C(steel, b0, b1, c0, c1, 1.4, 1.4); C(steel, c0, c1, d0, d1, 1.4, 1.4, -0.1);
    });
    part(() => {
      const p = [at(-9.4, -8), at(9.4, -8), at(7.2, 9.4), at(-7.2, 9.4)];
      A(cx - 14, cy - 14, cx + 14, cy + 14, (x, y) => {
        if (!inPoly(p, x, y)) return 0;
        const u = (x - cx) * co + (y - cy) * si, v = (y - cy) * co - (x - cx) * si;
        const hw = 9.4 - (v + 8) * 0.126;
        const n = u / hw;
        let val = light(n * 0.95, -0.1, Math.sqrt(Math.max(0, 1 - n * n * 0.85))) * 0.86 + 0.08;
        if (n > -0.62 && n < -0.4) val = 0.99;
        if (n > 0.74) val += 0.2;
        val += (noise(u * 0.5, v * 3.2) - 0.5) * 0.14;
        return enc(steel, val);
      });
      for (const [v, w, val] of [[-5, 8.6, 0.2], [-4.2, 8.5, 0.92], [6, 7.4, 0.28], [6.8, 7.3, 0.86]]) {
        const [a0, a1] = at(-w, v), [b0, b1] = at(w, v);
        L(steel, a0, a1, b0, b1, 0.55, val);
      }
    });
    part(() => {
      const ring = (rx, ry, v0) => {
        const q = [];
        for (let i = 0; i < 28; i++) q.push(at(Math.cos(i * TAU / 28) * rx, v0 + Math.sin(i * TAU / 28) * ry));
        return q;
      };
      P(steel, ring(9.8, 3, -8), 0.3);
      P(steel, ring(8.4, 2.1, -7.8), -0.34);
      P(tea, ring(7.6, 1.7, -7.5), 0.04);
      const [a0, a1] = at(-4, -7.6), [b0, b1] = at(2, -7);
      L(tea, a0, a1, b0, b1, 0.5, 0.84);
    });
    if (foam > 0) {
      const b = Math.floor(f / 3) % 2;
      const [fx, fy] = at(0, -9);
      part(() => {
        E(froth, fx - 4.4, fy + 0.2, 3.6 + (b ? 0.6 : 0), 2.8 * foam + 0.5, 0.06);
        E(froth, fx + 4.4, fy + 0.2, 3.6 + (b ? 0 : 0.6), 2.8 * foam + 0.5);
        E(froth, fx, fy - 2 * foam, 4.6, 3.4 * foam + 0.5, 0.1);
        for (const [dx, dy, r] of [[-3, -0.6, 1], [3, 0.4, 0.8], [1, -2.6, 0.7], [-1.4, -1.4, 0.55], [4.8, -0.8, 0.55]]) {
          Ef(froth, fx + dx, fy + dy * foam + (b && dx > 0 ? 0.5 : 0), r, r * 0.85, 0.42);
          Ef(froth, fx + dx - 0.2, fy + dy * foam - 0.25 + (b && dx > 0 ? 0.5 : 0), r * 0.55, r * 0.45, 1);
        }
      });
    }
  }
  function scene(f) {
    const ph = f * TAU / N;
    const c = Math.cos(ph);
    const yr = 34 - 19 * c, yl = 34 + 19 * c;
    const rightHigh = c > 0;
    const amt = Math.max(0, Math.min(1, (Math.abs(c) - 0.25) / 0.4));
    const tr = rightHigh ? -0.95 * amt : 0, tl = rightHigh ? 0 : 0.95 * amt;
    const lowX = rightHigh ? 20 : 48, lowY = rightHigh ? yl : yr;
    const hiX = rightHigh ? 48 : 20, hiY = rightHigh ? yr : yl;
    const dir = rightHigh ? -1 : 1;
    cup(20, yl, tl, rightHigh ? amt : 0, f);
    cup(48, yr, tr, rightHigh ? 0 : amt, f);
    if (amt > 0) {
      const sx = hiX + dir * 10, sy = hiY - 1;
      const ex = lowX - dir * 1, ey = lowY - 11;
      const pts = [];
      for (let i = 0; i <= 36; i++) {
        const t = i / 36;
        const mx = sx + dir * 8, my = sy + 1;
        const x = (1 - t) * (1 - t) * sx + 2 * t * (1 - t) * mx + t * t * ex + Math.sin(t * 9 - ph * 8) * t * 0.9;
        const y = (1 - t) * (1 - t) * sy + 2 * t * (1 - t) * my + t * t * ey;
        pts.push([x, y]);
      }
      const r = 1.1 + amt * 1.2;
      part(() => { for (let i = 0; i < 36; i++) C(tea, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, r, -0.02); });
      for (let i = 0; i < 36; i++) {
        const m = (((i - f * 2) % 9) + 9) % 9;
        L(tea, pts[i][0] - r * 0.45, pts[i][1], pts[i + 1][0] - r * 0.45, pts[i + 1][1], 0.6, m < 3 ? 0.99 : 0.68);
        if (m > 5) L(tea, pts[i][0] + r * 0.4, pts[i][1], pts[i + 1][0] + r * 0.4, pts[i + 1][1], 0.45, 0.2);
      }
      for (let i = 0; i < 8; i++) {
        const k = ((f + i * 3) % 12) / 12;
        const side = i % 2 ? 1 : -1;
        dot(ex + side * (3 + k * (6 + i % 3 * 2)), ey - Math.sin(k * Math.PI) * (4 + i % 4), i < 4 ? "#e8b47a" : "#f8dcb0", i % 3 ? 0.55 : 1);
      }
      spark(ex, ey, 0.7, "#f8dcb0", "#ffffff");
    }
    for (let i = 0; i < 3; i++) {
      const k = ((f + i * 16) % 48) / 48;
      const x = 34 + (i - 1) * 4 + Math.sin(k * TAU) * 2, y = 62 - k * 6;
      if (k < 0.7) for (let j = 0; j < 5; j++) dot(x + Math.sin(j * 1.2 + k * 8), y - j * 0.8, j < 3 ? "#d8e0ec" : "#aeb8cc", 0.55);
    }
    if (f % 24 < 6) spark(hiX - 6, hiY - 3, f % 24 < 3 ? 0.8 : 1.3, "#d8e0ec", "#ffffff");
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    if (cache[t]) out.set(cache[t]);
    else {
      fb.fill(0);
      post.length = 0;
      scene(t);
      finish();
      cache[t] = out.slice();
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return teh_tarik_hi;
},
function(){
const hammer_bench_hi = (() => {
  const SIZE = 164, N = 48, TAU = Math.PI * 2, AREA = SIZE * SIZE;
  const VIEW = [2.13,-4.465,-6.563];
  const Z = VIEW[0], OX = VIEW[1], OY = VIEW[2];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(AREA);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v / 16 - 0.47) * 0.062);
  const mats = [null];
  const post = [];
  const stills = {};
  const cache = [];

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function mat(list, tex, bv, sp) {
    const src = list.split(" ").map(rgb), ramp = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      let c = 0;
      for (let s = 0; s < 24; s += 8) c |= Math.round(((src[k] >>> s) & 255) * (1 - t) + ((src[k + 1] >>> s) & 255) * t) << s;
      ramp[i] = (c | 0xff000000) >>> 0;
    }
    mats.push({ ramp, tex: TEX[tex] || null, bv: bv === undefined ? 0.13 : bv, sp: sp || 0 });
    return mats.length - 1;
  }
  function tone(m, v, x, y) {
    let k = ((v + BAYER[(y & 3) * 4 + (x & 3)]) * 23 + 0.5) | 0;
    k = k < 0 ? 0 : k > 23 ? 23 : k;
    return mats[m].ramp[k];
  }

  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const fract = (v) => v - Math.floor(v);
  const TEX = {
    wood: (x, y) => (noise(x * 0.16, y * 1.5) - 0.5) * 0.26 + (fract(y * 0.62 + noise(x * 0.11, y * 0.25) * 2.4) < 0.16 ? -0.13 : 0),
    woodv: (x, y) => (noise(x * 1.5, y * 0.16) - 0.5) * 0.26 + (fract(x * 0.62 + noise(x * 0.25, y * 0.11) * 2.4) < 0.16 ? -0.13 : 0),
    metal: (x, y) => Math.sin((x - y * 0.45) * 0.62) * 0.09 + (noise(x * 2.6, y * 0.22) - 0.5) * 0.1,
    stone: (x, y) => {
      const h = hash(Math.floor(x * 2.2), Math.floor(y * 2.2));
      return (noise(x * 0.55, y * 0.55) - 0.5) * 0.24 + (h > 0.9 ? 0.13 : h < 0.09 ? -0.15 : 0);
    },
    cloth: (x, y) => (fract((x + y) * 1.1) < 0.34 ? 0.06 : fract((x - y) * 1.1) < 0.3 ? -0.06 : 0),
    soft: (x, y) => (noise(x * 0.42, y * 0.42) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 1.7 + y * 0.5, y * 0.55) - 0.5) * 0.28,
    grain: (x, y) => (hash(Math.floor(x * 2.3), Math.floor(y * 2.3)) - 0.5) * 0.09
  };

  function layer() {
    return { M: new Uint8Array(AREA), V: new Float32Array(AREA), x0: SIZE, y0: SIZE, x1: -1, y1: -1 };
  }
  const scratch = layer();
  let cur = null;
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.M.fill(0, y * SIZE + L.x0, y * SIZE + L.x1 + 1);
    L.x0 = L.y0 = SIZE;
    L.x1 = L.y1 = -1;
  }
  function darken(c, k) {
    return (0xff000000 | ((30 + ((c >>> 16) & 255) * k) << 16) | ((14 + ((c >>> 8) & 255) * k * 0.9) << 8) | (24 + (c & 255) * k)) >>> 0;
  }
  function comp(L, dx, dy, edge) {
    if (L.x1 < 0) return;
    const M = L.M, V = L.V;
    const ya = Math.max(1, L.y0 + dy - 1), yb = Math.min(SIZE - 2, L.y1 + dy + 1);
    const xa = Math.max(1, L.x0 + dx - 1), xb = Math.min(SIZE - 2, L.x1 + dx + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * SIZE + x, j = (y - dy) * SIZE + x - dx;
        const m = M[j];
        if (m) {
          let v = V[j];
          const bv = mats[m].bv;
          if (bv) {
            if (!M[j - 2 * SIZE - 1] || !M[j - SIZE - 2]) v += bv;
            else if (!M[j + 2 * SIZE + 1] || !M[j + SIZE + 2]) v -= bv * 1.25;
          }
          fb[i] = tone(m, v, x, y);
        } else if (edge && fb[i] && (M[j - 1] || M[j + 1] || M[j - SIZE] || M[j + SIZE])) {
          fb[i] = darken(fb[i], 0.22);
        }
      }
    }
  }
  function part(draw, dx, dy) {
    wipe(scratch);
    cur = scratch;
    draw();
    cur = null;
    comp(scratch, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), true);
  }
  function still(id, draw, dx, dy) {
    let L = stills[id];
    if (!L) {
      L = stills[id] = layer();
      const prev = cur;
      cur = L;
      draw();
      cur = prev;
    }
    comp(L, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), true);
  }

  function set(x, y, m, v) {
    const i = y * SIZE + x;
    if (cur) {
      cur.M[i] = m;
      cur.V[i] = v;
      if (x < cur.x0) cur.x0 = x;
      if (x > cur.x1) cur.x1 = x;
      if (y < cur.y0) cur.y0 = y;
      if (y > cur.y1) cur.y1 = y;
    } else fb[i] = tone(m, v, x, y);
  }
  const PX = (lx) => (lx - OX) * Z - 0.5;
  const PY = (ly) => (ly - OY) * Z - 0.5;
  function A(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(PX(x0))), xb = Math.min(SIZE - 3, Math.ceil(PX(x1)));
    const ya = Math.max(2, Math.floor(PY(y0))), yb = Math.min(SIZE - 3, Math.ceil(PY(y1)));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z + OY;
      for (let x = xa; x <= xb; x++) {
        const r = fn((x + 0.5) / Z + OX, ly, x, y);
        if (r) {
          const m = r | 0;
          set(x, y, m, (r - m) * 1.002);
        }
      }
    }
  }
  const enc = (m, v) => m + (v < 0.002 ? 0.002 : v > 0.997 ? 0.997 : v) * 0.998;
  const light = (nx, ny, nz) => {
    const d = -0.46 * nx - 0.56 * ny + 0.69 * nz;
    return d < 0 ? 0.1 : 0.1 + d * 0.82;
  };
  function E(m, cx, cy, rx, ry, add) {
    const a = add || 0, t = mats[m].tex, sp = mats[m].sp;
    A(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      let v = light(nx, ny, Math.sqrt(1 - d)) + a;
      if (sp && v > 0.86) v += sp;
      if (t) v += t(x, y);
      return enc(m, v);
    });
  }
  function Ef(m, cx, cy, rx, ry, v) {
    A(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      return nx * nx + ny * ny > 1 ? 0 : enc(m, v);
    });
  }
  function C(m, x0, y0, x1, y1, r0, r1, add) {
    const a = add || 0, t = mats[m].tex, sp = mats[m].sp;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    A(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / l2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const px = x - x0 - k * dx, py = y - y0 - k * dy, r = r0 + (r1 - r0) * k, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      let v = light(px / r, py / r, Math.sqrt(Math.max(0, 1 - d2 / (r * r)))) + a;
      if (sp && v > 0.86) v += sp;
      if (t) v += t(x, y);
      return enc(m, v);
    });
  }
  function L(m, x0, y0, x1, y1, w, v) {
    const r = Math.max(w / 2, 0.55 / Z), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    A(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / l2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const px = x - x0 - k * dx, py = y - y0 - k * dy;
      return px * px + py * py > r * r ? 0 : enc(m, v);
    });
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function P(m, p, add) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    const a = 0.56 + (add || 0), t = mats[m].tex;
    A(x0, y0, x1, y1, (x, y) => {
      if (!inPoly(p, x, y)) return 0;
      let v = a - ((x - x0) / (x1 - x0 || 1) - 0.5) * 0.24 - ((y - y0) / (y1 - y0 || 1) - 0.5) * 0.3;
      if (t) v += t(x, y);
      return enc(m, v);
    });
  }
  function B(m, x, y, w, h, add) {
    P(m, [[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], add);
  }
  function Bf(m, x, y, w, h, v) {
    A(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (px, py) => (px >= x - 0.5 && px < x + w - 0.5 && py >= y - 0.5 && py < y + h - 0.5 ? enc(m, v) : 0));
  }
  function RB(m, x, y, w, h, r, add) {
    const a = 0.56 + (add || 0), t = mats[m].tex;
    const cx = x + w / 2 - 0.5, cy = y + h / 2 - 0.5;
    A(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (px, py) => {
      const qx = Math.abs(px - cx) - (w / 2 - r), qy = Math.abs(py - cy) - (h / 2 - r);
      if (Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) > r) return 0;
      let v = a - (px - cx) / w * 0.22 - (py - cy) / h * 0.3;
      if (t) v += t(px, py);
      return enc(m, v);
    });
  }
  function CY(m, x, y, w, h, add) {
    const a = add || 0, t = mats[m].tex, x0 = x - 0.5;
    A(x0, y - 0.5, x0 + w, y + h - 0.5, (px, py) => {
      const n = (px - x0) / w * 2 - 1;
      if (n < -1 || n > 1 || py < y - 0.5 || py >= y + h - 0.5) return 0;
      let v = light(n * 0.95, 0.05, Math.sqrt(Math.max(0, 1 - n * n * 0.9))) + a;
      if (t) v += t(px, py);
      return enc(m, v);
    });
  }

  function dot(x, y, c, s) {
    post.push([0, x, y, rgb(c), s || 1]);
  }
  function spark(x, y, r, c, c2) {
    post.push([1, x, y, rgb(c), r, rgb(c2 || "#ffffff")]);
  }
  function pix(x, y, c) {
    if (x > 1 && y > 1 && x < SIZE - 2 && y < SIZE - 2) out[y * SIZE + x] = c;
  }
  function flushPost() {
    for (const p of post) {
      const x = Math.round(PX(p[1])), y = Math.round(PY(p[2]));
      if (p[0] === 0) {
        const n = Math.max(1, Math.round(p[4] * Z * 0.75)), o = n >> 1;
        for (let j = 0; j < n; j++) {
          for (let i = 0; i < n; i++) if (n < 3 || (i !== 0 && i !== n - 1) || (j !== 0 && j !== n - 1)) pix(x - o + i, y - o + j, p[3]);
        }
        continue;
      }
      const len = Math.round((p[4] + 0.4) * Z), c = p[3], w = p[5];
      for (let k = 1; k <= len; k++) {
        const col = k <= len * 0.45 ? w : c;
        pix(x - k, y, col); pix(x + k, y, col); pix(x, y - k, col); pix(x, y + k, col);
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) pix(x + i, y + j, w);
      if (len > 3) { pix(x - 2, y - 2, c); pix(x + 2, y - 2, c); pix(x - 2, y + 2, c); pix(x + 2, y + 2, c); }
    }
  }
  function finish() {
    out.fill(0);
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x, c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - SIZE] || fb[i - 1] || fb[i + 1] || fb[i + SIZE];
        if (n) out[i] = darken(n, 0.16);
      }
    }
    flushPost();
  }

  const wood = mat("#4a2414 #6b3b22 #9c5c30 #c98945 #e9b56a #fbd998 #fff0c4", "wood", 0.18);
  const woodv = mat("#4a2414 #6b3b22 #9c5c30 #c98945 #e9b56a", "woodv", 0.18);
  const head = mat("#5a3014 #8a5024 #bc7c3a #e0a860 #f8d490 #fff0c4", "woodv", 0.17);
  const hole = mat("#1c0c08 #3a1c10 #6b3b22", null, 0);
  const paint = [
    mat("#5a0818 #a3162a #e8413a #ff8a70 #ffd0c0", "grain", 0.14, 0.15),
    mat("#7a4a04 #b47a10 #ffc22c #ffe880 #fff8c8", "grain", 0.14, 0.15),
    mat("#0c2c60 #1f55a8 #3a86e0 #8cc8ff #d8f0ff", "grain", 0.14, 0.15),
    mat("#0c4024 #1f7a44 #38b45c #9ce88c #e0ffd0", "grain", 0.14, 0.15)
  ];
  const red = paint[0];
  const cols = ["#e8413a", "#ffc22c", "#3a86e0", "#38b45c"];
  const xs = [14, 27, 41, 54];
  function scene(f) {
    const t = f % 12, cur = Math.floor(f / 12) % 4;
    const depth = (i) => {
      const since = (((f - i * 12 - 4) % 48) + 48) % 48;
      if (since < 2) return since === 0 ? 0.6 : 1;
      if (since < 30) return 1;
      if (since < 34) return 1 - (since - 29) / 4;
      return 0;
    };
    xs.forEach((x, i) => {
      const dp = depth(i);
      part(() => {
        const bot = 48 + dp * 9;
        CY(paint[i], x - 4, 46, 9, bot - 46, -0.12);
        E(paint[i], x, bot, 4.5, 2.1, -0.22);
      });
    });
    still("top", () => {
      B(wood, 6, 41, 57, 7.2, -0.06);
      L(wood, 10, 44, 24, 43.8, 0.45, 0.22); L(wood, 30, 45.6, 50, 45.4, 0.45, 0.22); L(wood, 52, 43, 59, 43, 0.45, 0.8);
      Bf(wood, 6.2, 41, 56.6, 0.8, 0.88);
      for (const x of [9, 59]) { Ef(hole, x, 44.6, 1.2, 1.2, 0.3); Ef(wood, x - 0.3, 44.2, 0.55, 0.55, 0.95); }
    });
    still("deck", () => {
      P(wood, [[10, 34.6], [58, 34.6], [63.4, 41.2], [4.6, 41.2]], 0.18);
      L(wood, 11, 35.4, 57, 35.4, 0.6, 0.97);
      L(wood, 8, 38.6, 60, 38.6, 0.45, 0.52);
    });
    still("legs", () => {
      B(woodv, 6, 48, 5.4, 14, -0.04); B(woodv, 58, 48, 5.4, 14, -0.12);
      Bf(woodv, 6.2, 48, 1, 13.4, 0.86); Bf(woodv, 58.2, 48, 1, 13.4, 0.66);
      RB(wood, 5, 61, 7.4, 2.4, 0.6, -0.1); RB(wood, 57, 61, 7.4, 2.4, 0.6, -0.14);
    });
    xs.forEach((x, i) => {
      const dp = depth(i);
      const h = 11 - dp * 9;
      still("hole" + i, () => { Ef(hole, x, 38, 5.8, 2.4, 0.4); Ef(hole, x, 38.3, 5, 1.8, 0.05); });
      part(() => {
        CY(paint[i], x - 4, 38 - h, 9, h + 1, 0.02);
        L(paint[i], x - 2.4, 38.6 - h, x - 2.4, 37.6, 0.7, 0.9);
        E(paint[i], x, 38 - h, 4.6, 2.3, 0.12);
        Ef(paint[i], x, 38 - h, 2.6, 1.2, 0.5);
        Ef(paint[i], x - 1.8, 37.3 - h, 1.1, 0.6, 1);
      });
    });
    let mx, lift;
    if (t < 4) { mx = xs[cur]; lift = [0.6, 1, 0.45, 0][t]; }
    else if (t < 6) { mx = xs[cur]; lift = 0; }
    else {
      const k = (t - 5) / 7;
      mx = xs[cur] + (xs[(cur + 1) % 4] - xs[cur]) * k;
      lift = Math.sin(k * Math.PI) * 0.4 + k * 0.6;
    }
    const press = t >= 4 && t < 6;
    const headY = (press ? 30 : 21) - lift * 11;
    part(() => {
      const hx = mx + 3, hy = headY + 1;
      C(wood, hx, hy, mx + 9.4, hy - 9.4 + lift * 2, 1.9, 1.9, 0.02);
      E(wood, mx + 9.6, hy - 9.6 + lift * 2, 2.2, 2.2, 0.05);
    });
    part(() => {
      CY(head, mx - 6, headY - 5, 13, 11.4, 0.02);
      E(head, mx + 0.5, headY - 5, 6.5, 1.6, 0.18);
      CY(red, mx - 6, headY - 2, 13, 2.4, 0);
      CY(head, mx - 6, headY + 4, 13, 2.4, -0.24);
      Ef(head, mx + 0.5, headY + 2, 1.4, 1.4, 0.34);
      Ef(head, mx + 0.1, headY + 1.6, 0.6, 0.6, 0.88);
    });
    if (t >= 4 && t < 8) {
      const r = t - 3;
      for (const [dx, dy] of [[-1, 0], [1, 0], [-0.8, -0.7], [0.8, -0.7], [-0.9, -0.36], [0.9, -0.36]]) {
        for (let j = 0; j < 4; j++) dot(xs[cur] + dx * (7 + r + j * 0.7), 33 + dy * (r + 1 + j * 0.6), j < 2 ? "#ffc22c" : "#ffe880", j < 2 ? 0.6 : 1);
      }
      if (t < 6) spark(xs[cur], 31, 1.6, "#ffc22c", "#ffffff");
    }
    if (t >= 5 && t < 9) for (const s of [-1, 1]) { dot(xs[cur] + s * 7, 56 + (t - 5), cols[cur], 1.2); dot(xs[cur] + s * 8, 54 + (t - 5), cols[cur], 0.6); }
    if (t >= 6) spark(xs[(cur + 2) % 4] + 2, 8 + (cur % 2) * 4, t < 9 ? 1 : 0.6, "#ffe880", "#ffffff");
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    if (cache[t]) out.set(cache[t]);
    else {
      fb.fill(0);
      post.length = 0;
      scene(t);
      finish();
      cache[t] = out.slice();
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return hammer_bench_hi;
},
function(){
const biathlon_target_hi = (() => {
  const SIZE = 164, N = 48, TAU = Math.PI * 2, AREA = SIZE * SIZE;
  const VIEW = [2.199,-3.262,-4.311];
  const Z = VIEW[0], OX = VIEW[1], OY = VIEW[2];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(AREA);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v / 16 - 0.47) * 0.062);
  const mats = [null];
  const post = [];
  const stills = {};
  const cache = [];

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function mat(list, tex, bv, sp) {
    const src = list.split(" ").map(rgb), ramp = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      let c = 0;
      for (let s = 0; s < 24; s += 8) c |= Math.round(((src[k] >>> s) & 255) * (1 - t) + ((src[k + 1] >>> s) & 255) * t) << s;
      ramp[i] = (c | 0xff000000) >>> 0;
    }
    mats.push({ ramp, tex: TEX[tex] || null, bv: bv === undefined ? 0.13 : bv, sp: sp || 0 });
    return mats.length - 1;
  }
  function tone(m, v, x, y) {
    let k = ((v + BAYER[(y & 3) * 4 + (x & 3)]) * 23 + 0.5) | 0;
    k = k < 0 ? 0 : k > 23 ? 23 : k;
    return mats[m].ramp[k];
  }

  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const fract = (v) => v - Math.floor(v);
  const TEX = {
    wood: (x, y) => (noise(x * 0.16, y * 1.5) - 0.5) * 0.26 + (fract(y * 0.62 + noise(x * 0.11, y * 0.25) * 2.4) < 0.16 ? -0.13 : 0),
    woodv: (x, y) => (noise(x * 1.5, y * 0.16) - 0.5) * 0.26 + (fract(x * 0.62 + noise(x * 0.25, y * 0.11) * 2.4) < 0.16 ? -0.13 : 0),
    metal: (x, y) => Math.sin((x - y * 0.45) * 0.62) * 0.09 + (noise(x * 2.6, y * 0.22) - 0.5) * 0.1,
    stone: (x, y) => {
      const h = hash(Math.floor(x * 2.2), Math.floor(y * 2.2));
      return (noise(x * 0.55, y * 0.55) - 0.5) * 0.24 + (h > 0.9 ? 0.13 : h < 0.09 ? -0.15 : 0);
    },
    cloth: (x, y) => (fract((x + y) * 1.1) < 0.34 ? 0.06 : fract((x - y) * 1.1) < 0.3 ? -0.06 : 0),
    soft: (x, y) => (noise(x * 0.42, y * 0.42) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 1.7 + y * 0.5, y * 0.55) - 0.5) * 0.28,
    grain: (x, y) => (hash(Math.floor(x * 2.3), Math.floor(y * 2.3)) - 0.5) * 0.09
  };

  function layer() {
    return { M: new Uint8Array(AREA), V: new Float32Array(AREA), x0: SIZE, y0: SIZE, x1: -1, y1: -1 };
  }
  const scratch = layer();
  let cur = null;
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.M.fill(0, y * SIZE + L.x0, y * SIZE + L.x1 + 1);
    L.x0 = L.y0 = SIZE;
    L.x1 = L.y1 = -1;
  }
  function darken(c, k) {
    return (0xff000000 | ((30 + ((c >>> 16) & 255) * k) << 16) | ((14 + ((c >>> 8) & 255) * k * 0.9) << 8) | (24 + (c & 255) * k)) >>> 0;
  }
  function comp(L, dx, dy, edge) {
    if (L.x1 < 0) return;
    const M = L.M, V = L.V;
    const ya = Math.max(1, L.y0 + dy - 1), yb = Math.min(SIZE - 2, L.y1 + dy + 1);
    const xa = Math.max(1, L.x0 + dx - 1), xb = Math.min(SIZE - 2, L.x1 + dx + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * SIZE + x, j = (y - dy) * SIZE + x - dx;
        const m = M[j];
        if (m) {
          let v = V[j];
          const bv = mats[m].bv;
          if (bv) {
            if (!M[j - 2 * SIZE - 1] || !M[j - SIZE - 2]) v += bv;
            else if (!M[j + 2 * SIZE + 1] || !M[j + SIZE + 2]) v -= bv * 1.25;
          }
          fb[i] = tone(m, v, x, y);
        } else if (edge && fb[i] && (M[j - 1] || M[j + 1] || M[j - SIZE] || M[j + SIZE])) {
          fb[i] = darken(fb[i], 0.22);
        }
      }
    }
  }
  function part(draw, dx, dy) {
    wipe(scratch);
    cur = scratch;
    draw();
    cur = null;
    comp(scratch, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), true);
  }
  function still(id, draw, dx, dy) {
    let L = stills[id];
    if (!L) {
      L = stills[id] = layer();
      const prev = cur;
      cur = L;
      draw();
      cur = prev;
    }
    comp(L, Math.round((dx || 0) * Z), Math.round((dy || 0) * Z), true);
  }

  function set(x, y, m, v) {
    const i = y * SIZE + x;
    if (cur) {
      cur.M[i] = m;
      cur.V[i] = v;
      if (x < cur.x0) cur.x0 = x;
      if (x > cur.x1) cur.x1 = x;
      if (y < cur.y0) cur.y0 = y;
      if (y > cur.y1) cur.y1 = y;
    } else fb[i] = tone(m, v, x, y);
  }
  const PX = (lx) => (lx - OX) * Z - 0.5;
  const PY = (ly) => (ly - OY) * Z - 0.5;
  function A(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(PX(x0))), xb = Math.min(SIZE - 3, Math.ceil(PX(x1)));
    const ya = Math.max(2, Math.floor(PY(y0))), yb = Math.min(SIZE - 3, Math.ceil(PY(y1)));
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z + OY;
      for (let x = xa; x <= xb; x++) {
        const r = fn((x + 0.5) / Z + OX, ly, x, y);
        if (r) {
          const m = r | 0;
          set(x, y, m, (r - m) * 1.002);
        }
      }
    }
  }
  const enc = (m, v) => m + (v < 0.002 ? 0.002 : v > 0.997 ? 0.997 : v) * 0.998;
  const light = (nx, ny, nz) => {
    const d = -0.46 * nx - 0.56 * ny + 0.69 * nz;
    return d < 0 ? 0.1 : 0.1 + d * 0.82;
  };
  function E(m, cx, cy, rx, ry, add) {
    const a = add || 0, t = mats[m].tex, sp = mats[m].sp;
    A(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      let v = light(nx, ny, Math.sqrt(1 - d)) + a;
      if (sp && v > 0.86) v += sp;
      if (t) v += t(x, y);
      return enc(m, v);
    });
  }
  function Ef(m, cx, cy, rx, ry, v) {
    A(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      return nx * nx + ny * ny > 1 ? 0 : enc(m, v);
    });
  }
  function C(m, x0, y0, x1, y1, r0, r1, add) {
    const a = add || 0, t = mats[m].tex, sp = mats[m].sp;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    A(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / l2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const px = x - x0 - k * dx, py = y - y0 - k * dy, r = r0 + (r1 - r0) * k, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      let v = light(px / r, py / r, Math.sqrt(Math.max(0, 1 - d2 / (r * r)))) + a;
      if (sp && v > 0.86) v += sp;
      if (t) v += t(x, y);
      return enc(m, v);
    });
  }
  function L(m, x0, y0, x1, y1, w, v) {
    const r = Math.max(w / 2, 0.55 / Z), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    A(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      let k = ((x - x0) * dx + (y - y0) * dy) / l2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      const px = x - x0 - k * dx, py = y - y0 - k * dy;
      return px * px + py * py > r * r ? 0 : enc(m, v);
    });
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function P(m, p, add) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    const a = 0.56 + (add || 0), t = mats[m].tex;
    A(x0, y0, x1, y1, (x, y) => {
      if (!inPoly(p, x, y)) return 0;
      let v = a - ((x - x0) / (x1 - x0 || 1) - 0.5) * 0.24 - ((y - y0) / (y1 - y0 || 1) - 0.5) * 0.3;
      if (t) v += t(x, y);
      return enc(m, v);
    });
  }
  function B(m, x, y, w, h, add) {
    P(m, [[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], add);
  }
  function Bf(m, x, y, w, h, v) {
    A(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (px, py) => (px >= x - 0.5 && px < x + w - 0.5 && py >= y - 0.5 && py < y + h - 0.5 ? enc(m, v) : 0));
  }
  function RB(m, x, y, w, h, r, add) {
    const a = 0.56 + (add || 0), t = mats[m].tex;
    const cx = x + w / 2 - 0.5, cy = y + h / 2 - 0.5;
    A(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (px, py) => {
      const qx = Math.abs(px - cx) - (w / 2 - r), qy = Math.abs(py - cy) - (h / 2 - r);
      if (Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) > r) return 0;
      let v = a - (px - cx) / w * 0.22 - (py - cy) / h * 0.3;
      if (t) v += t(px, py);
      return enc(m, v);
    });
  }
  function CY(m, x, y, w, h, add) {
    const a = add || 0, t = mats[m].tex, x0 = x - 0.5;
    A(x0, y - 0.5, x0 + w, y + h - 0.5, (px, py) => {
      const n = (px - x0) / w * 2 - 1;
      if (n < -1 || n > 1 || py < y - 0.5 || py >= y + h - 0.5) return 0;
      let v = light(n * 0.95, 0.05, Math.sqrt(Math.max(0, 1 - n * n * 0.9))) + a;
      if (t) v += t(px, py);
      return enc(m, v);
    });
  }

  function dot(x, y, c, s) {
    post.push([0, x, y, rgb(c), s || 1]);
  }
  function spark(x, y, r, c, c2) {
    post.push([1, x, y, rgb(c), r, rgb(c2 || "#ffffff")]);
  }
  function pix(x, y, c) {
    if (x > 1 && y > 1 && x < SIZE - 2 && y < SIZE - 2) out[y * SIZE + x] = c;
  }
  function flushPost() {
    for (const p of post) {
      const x = Math.round(PX(p[1])), y = Math.round(PY(p[2]));
      if (p[0] === 0) {
        const n = Math.max(1, Math.round(p[4] * Z * 0.75)), o = n >> 1;
        for (let j = 0; j < n; j++) {
          for (let i = 0; i < n; i++) if (n < 3 || (i !== 0 && i !== n - 1) || (j !== 0 && j !== n - 1)) pix(x - o + i, y - o + j, p[3]);
        }
        continue;
      }
      const len = Math.round((p[4] + 0.4) * Z), c = p[3], w = p[5];
      for (let k = 1; k <= len; k++) {
        const col = k <= len * 0.45 ? w : c;
        pix(x - k, y, col); pix(x + k, y, col); pix(x, y - k, col); pix(x, y + k, col);
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) pix(x + i, y + j, w);
      if (len > 3) { pix(x - 2, y - 2, c); pix(x + 2, y - 2, c); pix(x - 2, y + 2, c); pix(x + 2, y + 2, c); }
    }
  }
  function finish() {
    out.fill(0);
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x, c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - SIZE] || fb[i - 1] || fb[i + 1] || fb[i + SIZE];
        if (n) out[i] = darken(n, 0.16);
      }
    }
    flushPost();
  }

  const steel = mat("#141a30 #2a3050 #48527a #6f7ca8 #a8b4d8 #dce4fa", "metal", 0.17);
  const face = mat("#48527a #7a88b4 #a8b4d8 #c8d2ee", "grain", 0.08);
  const snow = mat("#6a86b8 #8fa8d0 #c4d8f4 #eaf4ff #ffffff", "soft", 0.12);
  const white = mat("#8fa8d0 #c4d8f4 #eaf4ff #ffffff", null, 0.14);
  const black = mat("#080410 #140c1c #2a2038 #48527a", null, 0);
  const red = mat("#5a0814 #c4222f #ff6a4a #ffb098", null, 0.14);
  const green = mat("#0c3428 #1f6a4a #2f9a62 #a8f0c0", null, 0.14);
  function scene(f) {
    still("legs", () => {
      CY(steel, 13, 41, 5.4, 16, 0); CY(steel, 50, 41, 5.4, 16, -0.08);
      for (const x of [13, 50]) Bf(black, x, 43.4, 5.4, 1.4, 0.4);
    });
    still("snow", () => {
      A(3, 49, 66, 64, (x, y) => {
        if (x < 3 || x > 65) return 0;
        const top = 55 - Math.sin((x - 3) / 62 * Math.PI) * 3 - Math.sin(x * 0.33) * 1.2;
        const bot = 58 + Math.sin((x - 3) / 62 * Math.PI) * 5;
        if (y < top || y > bot) return 0;
        let v = 0.82 - (y - top) * 0.055 - (x - 34) * 0.002 + (noise(x * 0.35, y * 0.6) - 0.5) * 0.16;
        if (y < top + 1.4) v = 0.98;
        if (hash(Math.floor(x * 2.2), Math.floor(y * 2.2)) > 0.95) v += 0.25;
        return enc(snow, v);
      });
      for (const x of [15.5, 52.5]) Ef(snow, x, 56.4, 5, 1.2, 0.48);
    });
    still("case", () => {
      RB(steel, 4, 23, 60, 20.4, 2, -0.04);
      Bf(steel, 5, 23.4, 58, 0.8, 0.85);
      RB(face, 6, 25, 56, 16.4, 1, 0.14);
      Bf(face, 6.4, 25, 55.2, 1, 0.18);
      for (const x of [7.4, 60.4]) for (const y of [27, 39]) { Ef(steel, x, y, 0.9, 0.9, 0.2); Ef(steel, x - 0.3, y - 0.3, 0.4, 0.4, 0.95); }
      for (let i = 0; i < 4; i++) Bf(steel, 17.2 + i * 11, 26, 0.6, 14.4, 0.6);
    });
    still("cap", () => {
      Bf(white, 4, 20, 60, 3.2, 0.9);
      for (let x = 7; x < 62; x += 7) E(snow, x, 21, 4.4, 2.8, 0.18);
      for (const x of [9, 24, 45, 58]) C(white, x, 22.6, x, 24.6 + (x % 3), 0.8, 0.3, 0.1);
    });
    for (let i = 0; i < 5; i++) {
      const x = 12 + i * 11, y = 33;
      const hit = 4 + i * 7;
      const since = f - hit;
      let closed = 0;
      if (since >= 0 && f < 44) closed = since === 0 ? 0.4 : since === 1 ? 0.75 : 1;
      if (f >= 44) closed = 1 - (f - 43) / 4;
      still("tg" + i, () => {
        E(steel, x, y, 5.4, 5.4, -0.06);
        Ef(white, x, y, 4.4, 4.4, 0.82);
        Ef(black, x, y, 3.4, 3.4, 0.2);
        Ef(black, x + 0.5, y + 0.6, 2.4, 2.4, 0.05);
        Ef(black, x - 1.4, y - 1.6, 0.8, 0.6, 0.75);
      });
      if (closed > 0) {
        const top = y + 4.4 - closed * 9;
        A(x - 5, y - 5, x + 5, y + 5, (px, py) => {
          if (Math.hypot(px - x, py - y) > 4.5 || py < top) return 0;
          let v = 0.82 - (px - x) * 0.035 - (py - y) * 0.04;
          if (py < top + 0.8) v = 0.35;
          return enc(white, v);
        });
        if (closed === 1) { L(white, x - 2.2, y, x + 2.2, y, 0.7, 0.2); L(white, x - 2.2, y + 0.8, x + 2.2, y + 0.8, 0.45, 0.98); }
      }
      if (since >= 0 && since < 5) {
        if (since < 2) spark(x, y, since + 2, "#ffc22c", "#fff08a");
        for (let k = 0; k < 8; k++) {
          const a = k * TAU / 8 + i;
          dot(x + Math.cos(a) * (3 + since * 1.8), y + Math.sin(a) * (3 + since * 1.8), k % 2 ? "#ff6a4a" : "#ffc22c", since < 3 ? 1 : 0.55);
        }
      }
      part(() => {
        const ok = since >= 0 && f < 44;
        E(ok ? green : red, x, 27, 1.3, 1.3, 0.08);
        Ef(white, x - 0.4, 26.6, 0.4, 0.4, 1);
      });
    }
    part(() => { C(steel, 8, 20, 8, 8, 0.9, 0.9, 0.06); E(red, 8, 7.4, 1.4, 1.4); });
    const w = Math.sin(f * TAU / 8);
    part(() => {
      const p = [[9, 8], [13, 8.6 + w * 0.4], [19.4, 9 + w], [16, 12], [19.4, 15 - w], [13, 14.6 - w * 0.4], [9, 15]];
      A(9, 6, 20, 17, (x, y) => (inPoly(p, x, y) ? enc(red, 0.46 + Math.sin(x * 0.8 - f * TAU / 8) * 0.18 - (y - 11.5) * 0.02) : 0));
      L(white, 9.6, 11.5, 14, 11.6 + w * 0.3, 1, 0.9);
    });
    for (let i = 0; i < 24; i++) {
      const x = 5 + (i * 17) % 58 + Math.sin(f * TAU / N + i) * 2;
      const y = 3 + ((i * 11 + f * (i % 2 ? 1 : 2) / 2) % 24);
      if (y < 18) dot(x, y, i % 3 ? "#c4d8f4" : "#8fa8d0", i % 4 === 0 ? 1 : 0.55);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    if (cache[t]) out.set(cache[t]);
    else {
      fb.fill(0);
      post.length = 0;
      scene(t);
      finish();
      cache[t] = out.slice();
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return biathlon_target_hi;
}
]);
