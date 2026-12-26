window.pixelBatch("5541-hi",[
function(){
const fufu_soup_hi = (() => {
  const SIZE = 164, N = 48, TAU = Math.PI * 2, AREA = SIZE * SIZE;
  const VIEW = [2.327,-0.208,-3.281];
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

  const clay = mat("#2a0e08 #4a2014 #74341c #9c4c26 #c46c36 #e8985a #ffc48c", "stone", 0.15, 0.08);
  const broth = mat("#4a0c06 #8c1c10 #c23a18 #e8601e #ff9436 #ffc060", "soft", 0.05);
  const fufu = mat("#8a7458 #c9b896 #e8dcbc #fbf3da #fffdf4 #ffffff", "soft", 0.09);
  const skin = mat("#4a2414 #8a4a30 #b06a44 #d08c60 #eab084", "soft", 0.13);
  const herb = mat("#14401c #3f8a3a #8cd060", null, 0.1);
  const cloth = mat("#1c2c5a #2f4a8c #4a72c4 #90b4f0", "cloth", 0.14);
  function scene(f) {
    const ph = f * TAU / N;
    still("pot", () => {
      A(4, 40, 64, 63, (x, y) => {
        const nx = (x - 34) / 29.4, ny = (y - 41) / 21.4;
        const d = nx * nx + ny * ny;
        if (d > 1 || y < 41) return 0;
        let v = light(nx * 0.9, ny * 0.5, Math.sqrt(1 - d)) * 0.9 + (noise(x * 1.1, y * 1.1) - 0.5) * 0.13;
        if (hash(Math.floor(x * 2.2), Math.floor(y * 2.2)) > 0.96) v += 0.18;
        if (nx > -0.72 && nx < -0.55 && ny > 0.12 && ny < 0.6) v += 0.2;
        return enc(clay, v);
      });
      for (let x = 10; x < 58; x += 6) {
        const y = 53 + 3 * Math.sin((x - 4) / 60 * Math.PI);
        L(clay, x, y, x + 3, y + 2, 0.8, 0.14); L(clay, x + 3, y + 2, x + 6, y, 0.8, 0.14);
        L(clay, x, y + 0.9, x + 3, y + 2.9, 0.45, 0.82);
        Ef(clay, x + 3, y - 1, 0.8, 0.8, 0.86);
      }
      for (const [dy, v] of [[0, 0.22], [1, 0.82]]) for (let x = 9; x < 59; x += 1) Ef(clay, x, 49.4 + dy + Math.sin((x - 5) / 58 * Math.PI) * 3, 0.7, 0.45, v);
    });
    still("rim", () => {
      E(clay, 34, 41, 29.4, 11.2, 0.02);
      E(clay, 34, 40, 29, 10.4, 0.16);
      Ef(clay, 34, 41, 26.4, 8.8, 0.12);
      Ef(broth, 34, 42, 25.4, 7.6, 0.4);
    });
    A(10, 35, 58, 50, (x, y) => {
      const nx = (x - 34) / 25, ny = (y - 42) / 7.4;
      if (nx * nx + ny * ny > 1) return 0;
      const w = Math.sin(x * 0.45 + ph * 2 + noise(x * 0.2, y * 0.3) * 3) + Math.sin(y * 0.9 - ph);
      let v = 0.42 + w * 0.13 - ny * 0.04;
      if (ny < -0.66) v -= 0.18;
      return enc(broth, v);
    });
    for (let i = 0; i < 22; i++) {
      const x = 14 + (i * 23) % 41, y = 37.4 + (i * 7) % 11;
      if (Math.hypot((x - 34) / 24, (y - 42) / 7) < 0.95) Ef(broth, x, y + Math.sin(ph + i) * 0.4, 0.6, 0.45, i % 3 ? 0.9 : 0.1);
    }
    const bob = Math.sin(ph * 2) * 0.8;
    const ball = (x, y, rx, ry) => {
      part(() => {
        E(fufu, x, y, rx, ry, 0.12);
        L(fufu, x - rx * 0.4, y - ry * 0.2, x + rx * 0.2, y - ry * 0.05, 0.5, 0.56);
        L(fufu, x + rx * 0.2, y - ry * 0.05, x + rx * 0.5, y + ry * 0.2, 0.5, 0.6);
        Ef(fufu, x - rx * 0.36, y - ry * 0.45, rx * 0.22, ry * 0.16, 1);
      });
      for (let a = 0.35; a < 2.8; a += 0.12) Ef(broth, x + Math.cos(a) * rx * 1.02, y + Math.sin(a) * ry * 1.02, 0.8, 0.6, 0.75);
    };
    ball(22, 37 + bob, 10.2, 8.6);
    ball(34, 42 - bob, 8.6, 6.6);
    for (const [x, y] of [[47, 45], [51, 42], [15, 45], [28, 48], [44, 40]]) {
      Ef(herb, x, y, 1.4, 0.8, 0.4); Ef(herb, x + 1.2, y - 0.6, 0.9, 0.6, 0.7); Ef(broth, x, y - 1.2, 0.8, 0.45, 0.92);
    }
    const t = f % 48;
    const dip = t < 12 ? 0 : t < 22 ? (t - 12) / 10 : t < 30 ? 1 : t < 40 ? 1 - (t - 30) / 10 : 0;
    const hx = 47 - dip, hy = 21 + dip * 19;
    part(() => {
      E(fufu, hx, hy + 1, 4.2, 3.6, 0.12);
      Ef(fufu, hx - 1.4, hy - 0.4, 1, 0.7, 1);
      if (dip > 0.95 || (t >= 30 && t < 40)) {
        Ef(broth, hx, hy + 3, 3.4, 1.6, 0.66);
        Ef(broth, hx - 1.6, hy + 2.4, 0.9, 0.5, 0.95);
      }
    });
    part(() => { C(cloth, hx + 9, hy - 10, hx + 13.6, hy - 14.6, 4.8, 4.6, 0); L(cloth, hx + 7, hy - 8, hx + 11.6, hy - 12.6, 1, 0.9); });
    part(() => {
      C(skin, hx + 6, hy - 7, hx + 9, hy - 10, 4.2, 4, 0.04);
      C(skin, hx + 2, hy - 8, hx - 3, hy - 2, 2.3, 1.6, 0.06);
      E(skin, hx + 5, hy - 7.4, 4, 3.4, 0.02);
    });
    part(() => {
      C(skin, hx + 7, hy - 4, hx + 4, hy + 1, 2.3, 1.6);
      L(skin, hx + 8, hy - 3.4, hx + 10, hy - 7, 0.5, 0.2);
    });
    Ef(fufu, hx - 3.4, hy - 2, 0.6, 1, 0.6);
    if (dip > 0.9) {
      const q = f % 6;
      for (const s of [-1, 1]) {
        dot(hx + s * (6 + q), hy + 3.6 - q * 0.6, "#ff9436", 1.2);
        dot(hx + s * (5 + q * 0.8), hy + 2 - q * 0.9, "#ffc060", 0.6);
        L(broth, hx + s * (5 + q), hy + 5, hx + s * (8 + q), hy + 4.6, 0.6, 0.9);
      }
    }
    for (const [x, off] of [[13, 0], [25, 16], [36, 32]]) {
      const k = ((f + off) % 48) / 48;
      const len = 4 + Math.sin(k * Math.PI) * 9;
      for (let i = 0; i < len; i += 0.55) {
        const y = 28 - k * 14 - i;
        const sx = x + Math.sin(y * 0.4 + ph * 2) * 2.4;
        if (y > 3) {
          dot(sx, y, i < len * 0.6 ? "#eef2fa" : "#b8c4e0", i < len * 0.75 ? 1 : 0.55);
          if (i > 1.5 && i < len * 0.6) dot(sx + 0.9, y, "#c8d4e8", 0.55);
        }
      }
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
return fufu_soup_hi;
},
function(){
const knife_sharpener_electric_hi = (() => {
  const SIZE = 164, N = 48, TAU = Math.PI * 2, AREA = SIZE * SIZE;
  const VIEW = [2.234,-2.445,4.982];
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

  const body = mat("#141a30 #22283c #3b4466 #586488 #8894b4 #c0ccea #eef2ff", "grain", 0.17, 0.1);
  const dark = mat("#0c1020 #22283c #3a4462 #586488", null, 0.12);
  const blade = mat("#4a5474 #7e88a2 #b4bed0 #dce4f0 #ffffff", "metal", 0.14, 0.2);
  const handle = mat("#0c0c18 #22283c #3a4462 #6a7698 #a8b4d8", "grain", 0.15);
  const stone = mat("#4a3c34 #8a7a6a #b8a894 #e0d4c0", "stone", 0.14);
  const blue = mat("#10306a #3a86e0 #a8d8ff #ffffff", null, 0.1);
  const green = mat("#0c4a20 #3fe070 #c8ffd8", null, 0.14);
  const red = mat("#5a0814 #c4222f #ff5a48 #ffc0b0", null, 0.14);
  function scene(f) {
    const ph = f * TAU / N;
    const slide = Math.sin(ph * 2);
    const bx = slide * 8;
    still("lid", () => { P(body, [[9.6, 39.4], [13.2, 34.8], [55, 34.8], [58.8, 39.4]], 0.2); L(body, 14, 35.6, 54.4, 35.6, 0.6, 0.95); });
    still("case", () => {
      RB(body, 10, 39, 49.4, 21.4, 3, -0.04);
      Bf(body, 12, 39.6, 45, 0.8, 0.86);
      Bf(body, 11, 53.4, 47.4, 0.7, 0.16); Bf(body, 11, 54.2, 47.4, 0.6, 0.72);
      RB(body, 11.4, 55, 46.6, 4.4, 2, -0.22);
      for (let x = 33; x < 40; x += 1.6) Bf(body, x, 56, 0.6, 2.4, 0.08);
    });
    still("feet", () => { RB(dark, 13, 60, 8, 2.6, 0.8, -0.1); RB(dark, 48, 60, 8, 2.6, 0.8, -0.14); });
    Bf(dark, 16, 36.2, 16, 1.8, 0.08); Bf(dark, 38, 36.2, 14, 1.8, 0.08);
    Bf(body, 16, 38, 16, 0.6, 0.92); Bf(body, 38, 38, 14, 0.6, 0.92);
    part(() => {
      const x = 18 + bx;
      const p = [[x - 4.4, 33], [x - 1.6, 27], [x + 1.6, 22], [x + 30, 22], [x + 30, 37], [x + 6, 37], [x - 1, 35.4]];
      A(x - 5, 21, x + 31, 38, (px, py) => {
        if (!inPoly(p, px, py)) return 0;
        let v = py < 26 ? 0.44 : 0.68 + (noise((px - x) * 0.14, py * 2.6) - 0.5) * 0.24;
        if (py > 31.6) v = 0.9 - (py - 31.6) * 0.012;
        const s = (px - x - 3) - (py - 22) * 0.7;
        if (s > 6 && s < 9 || s > 11 && s < 12) v += 0.22;
        return enc(blade, v);
      });
      L(blade, x, 26, x + 29, 26, 0.55, 0.24);
      L(blade, x, 26.9, x + 29, 26.9, 0.45, 0.96);
      L(blade, x - 1, 32.2, x + 29, 31.6, 0.5, 0.34);
    });
    part(() => {
      const x = 48 + bx;
      const end = x + 12 - Math.max(0, bx - 2);
      C(handle, x, 26, end, 26, 3.8, 3.6);
      L(handle, x + 1, 23.4, end - 1, 23.6, 0.6, 0.8);
      for (const k of [2, 6.5]) if (x + k < end + 1) { E(blade, x + k, 26, 1, 1, 0.1); Ef(dark, x + k, 26, 0.35, 0.35, 0.2); }
      RB(blade, x - 2.2, 21.8, 3.2, 9.2, 1.2, 0.05);
    });
    part(() => { RB(body, 14, 36.8, 21, 3.4, 1, 0.22); Bf(body, 15, 37.2, 19, 0.6, 0.96); });
    part(() => { RB(body, 37, 36.8, 17.4, 3.4, 1, 0.2); Bf(body, 38, 37.2, 15, 0.6, 0.96); });
    still("grind", () => {
      E(blade, 27, 49, 8.8, 8.8, -0.06);
      E(blade, 27, 49, 7.6, 7.6, 0.14);
      Ef(dark, 27, 49, 6.8, 6.8, 0.1);
    });
    const a0 = ph * 6;
    A(21, 43, 33, 55, (x, y) => {
      const dx = x - 27, dy = y - 49, d = Math.hypot(dx, dy);
      if (d > 5.8) return 0;
      const a = Math.atan2(dy, dx) - a0;
      let v = 0.54 - (dx + dy) * 0.028 + (noise(Math.cos(a) * d * 1.4, Math.sin(a) * d * 1.4) - 0.5) * 0.45;
      if (d > 2 && Math.cos(a * 4) > 0.82) v -= 0.24;
      return enc(stone, v);
    });
    Ef(blade, 27, 49, 2, 2, 0.6); Ef(blade, 26.5, 48.5, 0.9, 0.9, 0.99); Ef(dark, 27.3, 49.3, 0.6, 0.6, 0.1);
    L(blue, 22.4, 46.4, 24.6, 44, 0.7, 0.99); L(blue, 21.6, 48.6, 22, 47.8, 0.6, 0.85);
    part(() => {
      RB(dark, 41.6, 42.6, 13, 6, 1, -0.1);
      Bf(blue, 43, 44, 10, 3.2, 0.34);
      for (let i = 0; i < 2 + (f % 24) / 3; i += 1.6) Bf(blue, 43.4 + i, 44.6, 1.1, 2, 0.76);
    });
    part(() => {
      const on = f % 16 < 10;
      E(on ? green : dark, 45, 52.4, 2.3, 2.3, 0.1); if (on) Ef(green, 44.3, 51.7, 0.6, 0.6, 1);
    });
    part(() => { E(red, 52, 52.4, 2.3, 2.3, 0.02); Ef(red, 51.3, 51.7, 0.6, 0.6, 1); });
    for (let i = 0; i < 20; i++) {
      const k = ((f * 2 + i * 5) % 12) / 12;
      const dir = i % 2 ? 1 : -1;
      const x = 24 + dir * (2 + k * (8 + (i % 5) * 2.6));
      const y = 36 - Math.sin(k * 2.4) * (5 + (i % 4) * 3.6) + k * 4;
      const col = k < 0.35 ? "#fff08a" : k < 0.7 ? "#ffc22c" : "#ff5a48";
      dot(x, y, col, k < 0.35 ? 1 : 0.55);
      if (k < 0.5) { dot(x - dir * 0.6, y + 0.7, "#ffc22c", 0.55); dot(x - dir * 1.2, y + 1.3, "#ff5a48", 0.45); }
    }
    const gx = 17 + bx + (f % 12) * 2.4;
    if (gx < 47 + bx) spark(gx, 33, 1.1, "#fff08a", "#ffffff");
    if (f % 6 < 3) spark(24, 36, 2, "#ffc22c", "#fff8c8");
    for (let i = 0; i < 3; i++) {
      const y = 45 + i * 5 + (f % 4 < 2 ? 0 : 0.8);
      L(body, 4.4 - (i === 1 ? 1.4 : 0), y, 7.6 - (i === 1 ? 1 : 0), y, 0.8, 0.66);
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
return knife_sharpener_electric_hi;
},
function(){
const tape_glue_roller_hi = (() => {
  const SIZE = 164, N = 48, TAU = Math.PI * 2, AREA = SIZE * SIZE;
  const VIEW = [2.235,-2.661,-2.923];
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

  const shell = mat("#2a5c8c #3f7fb0 #5cc4ec #98e2fa #d4f4ff #ffffff", null, 0.17, 0.15);
  const glue = mat("#2a6c9c #3f94c8 #5cc4ec #98e2fa #d4f4ff", "grain", 0.11);
  const gearD = mat("#0c2050 #1d4a8c #2e6cc4 #56a0ee #a8d4ff", "grain", 0.15);
  const gearL = mat("#20507c #3f7fb0 #5cc4ec #c8f0ff", "grain", 0.15);
  const paper = mat("#b0a690 #d8d0c0 #f2ede2 #fffdf6 #ffffff", "grain", 0.1);
  const ruled = mat("#8890a8 #c4c9d8", null, 0);
  const grey = mat("#3a4060 #8890a8 #c4c9d8 #eef0fa #ffffff", "metal", 0.15);
  const pink = mat("#8a2448 #e0567a #ff90a8 #ffd0da", "grain", 0.15, 0.1);
  function gear(x, y, r, a, m) {
    part(() => {
      A(x - r - 1, y - r - 1, x + r + 1, y + r + 1, (px, py) => {
        const dx = px - x, dy = py - y, d = Math.hypot(dx, dy);
        const k = Math.atan2(dy, dx) - a;
        const rim = Math.cos(k * 14) > 0 ? r + 0.5 : r - 0.6;
        if (d > rim) return 0;
        if (d > 2.6 && d < r - 2.2 && Math.cos(k * 3) < 0.55) return enc(shell, 0.62 - (dx + dy) * 0.012);
        return enc(m, 0.56 - (dx + dy) * 0.032 + (Math.abs(d - (r - 2)) < 0.4 ? -0.2 : 0));
      });
      E(grey, x, y, 2.2, 2.2, 0.1);
      Ef(gearD, x, y, 0.8, 0.8, 0.05);
    });
  }
  function scene(f) {
    const pull = f < 32 ? (1 - Math.cos(f / 31 * Math.PI)) / 2 : f < 38 ? 1 : (1 - Math.cos((48 - f) / 10 * Math.PI)) / 2;
    const lift = f < 34 ? 0 : Math.sin((f - 34) / 14 * Math.PI) * 7;
    const dx = pull * 13;
    still("paper", () => {
      P(paper, [[6, 49.6], [62, 49.6], [65.4, 62.4], [2.6, 62.4]], 0.22);
      L(paper, 7, 50.4, 61, 50.4, 0.6, 0.99);
      L(paper, 3.6, 61.6, 64.4, 61.6, 0.7, 0.35);
      for (const y of [53, 59]) L(ruled, 8 - (y - 53) * 0.3, y, 60 + (y - 53) * 0.3, y, 0.45, 0.8);
      L(pink, 12, 50, 9, 62, 0.45, 0.8);
    });
    const start = 12;
    const end = f < 34 ? 17 + dx : 34;
    if (end > start) {
      part(() => {
        B(glue, start, 53, end - start, 4.2, 0.02);
        Bf(glue, start, 53, end - start, 0.8, 0.92);
        Bf(glue, start, 56.4, end - start, 0.8, 0.22);
        for (let x = start + 2; x < end - 1; x += 2.4) { Ef(glue, x, 54.4, 0.6, 0.6, 0.86); Ef(glue, x + 1.2, 55.8, 0.55, 0.55, 0.3); }
      });
    }
    const X = dx, Y = -lift;
    part(() => {
      P(grey, [[13 + X, 53 + Y], [18 + X, 44.6 + Y], [25 + X, 50 + Y], [18 + X, 55.4 + Y]], -0.02);
      E(grey, 17 + X, 53 + Y, 3.2, 3.2, 0.08);
      Ef(grey, 17 + X, 53 + Y, 1, 1, 0.1);
    });
    part(() => {
      const p = [[16 + X, 44 + Y], [15 + X, 33 + Y], [20 + X, 22 + Y], [30 + X, 15 + Y], [40 + X, 15 + Y], [46 + X, 22 + Y], [47 + X, 33 + Y], [42 + X, 41 + Y], [28 + X, 47 + Y], [21 + X, 50 + Y]];
      A(14 + X, 14 + Y, 48 + X, 51 + Y, (x, y) => {
        if (!inPoly(p, x, y)) return 0;
        const v = (x - X) + (y - Y);
        let val = 0.9 - (v - 40) * 0.008;
        if (!inPoly(p, x + 1.5, y + 1.5)) val -= 0.32;
        else if (!inPoly(p, x - 1.3, y - 1.3)) val += 0.14;
        return enc(shell, val);
      });
    });
    const spin = pull * TAU * 2.5;
    L(gearD, 24 + X, 24 + Y, 37 + X, 18 + Y, 0.8, 0.45);
    gear(33 + X, 27 + Y, 10, spin, gearD);
    gear(25 + X, 39 + Y, 6.6, spin * 1.6, gearL);
    part(() => { C(glue, 27 + X, 36 + Y, 20 + X, 46 + Y, 1.3, 1.3, 0.05); });
    L(glue, 39 + X, 33 + Y, 28 + X, 42 + Y, 0.8, 0.45);
    part(() => {
      C(pink, 40 + X, 15 + Y, 47 + X, 22 + Y, 2.6, 2.6, 0.02);
      C(pink, 47 + X, 22 + Y, 48 + X, 33 + Y, 2.6, 2.6, -0.06);
      for (let i = 0; i < 4; i++) L(pink, 45.6 + X, 24 + i * 2.6 + Y, 49.6 + X, 23.4 + i * 2.6 + Y, 0.5, 0.24);
    });
    L(shell, 18.6 + X, 31 + Y, 23 + X, 22.6 + Y, 1.1, 1); L(shell, 24.4 + X, 20.8 + Y, 26.4 + X, 19.2 + Y, 0.9, 1);
    L(shell, 18.4 + X, 35 + Y, 18.6 + X, 38 + Y, 0.8, 1);
    L(shell, 31 + X, 16.8 + Y, 37 + X, 16.8 + Y, 0.8, 1);
    if (f < 32 && f % 8 < 4) spark(12, 49, 1, "#5cc4ec", "#ffffff");
    if (f >= 30 && f < 40) spark(17 + dx, 46, f % 4 < 2 ? 2 : 1, "#56a0ee", "#ffffff");
    if (f < 32 && pull > 0.1) {
      L(gearL, 5 + dx, 27, 10.4 + dx, 27, 0.8, 0.45); L(gearL, 7 + dx, 34, 11 + dx, 34, 0.8, 0.65); L(gearL, 6 + dx, 41, 9 + dx, 41, 0.8, 0.65);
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
return tape_glue_roller_hi;
},
function(){
const speed_bump_hi = (() => {
  const SIZE = 164, N = 48, TAU = Math.PI * 2, AREA = SIZE * SIZE;
  const VIEW = [2.235,-2.661,-0.039];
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

  const road = mat("#202434 #3a4054 #545c72 #6e788e #8e98ac #b8c2d2", "stone", 0.13);
  const yel = mat("#5a3a04 #b47a10 #eaa818 #ffd42c #fff08a #fffcd0", "stone", 0.05);
  const blk = mat("#0c0a12 #1c1824 #34303e #565264 #7c7890", "stone", 0.05);
  const tire = mat("#0c0a12 #1c1824 #34303e #565264 #8a86a0", "grain", 0.15);
  const rimm = mat("#545c72 #8e98ac #b8c2d2 #dce4f0 #ffffff", "metal", 0.14, 0.2);
  const red = mat("#5a0814 #c4222f #ff6a4a #ffc0a8", "grain", 0.16, 0.15);
  const gold = mat("#7a4a04 #b47a10 #eaa818 #ffd42c #fff08a", null, 0.13);
  const bumpH = (x) => {
    const u = (x - 34) / 13;
    return Math.abs(u) < 1 ? Math.sqrt(1 - u * u) * 6 : 0;
  };
  function scene(f) {
    const ph = f * TAU / N;
    still("road", () => {
      P(road, [[8, 41], [60, 41], [65.4, 55], [2.6, 55]], 0.02);
      B(road, 3, 55, 63, 6.4, -0.3);
      L(road, 9, 41.8, 59, 41.8, 0.6, 0.72);
      L(road, 3, 54.8, 65, 54.8, 0.7, 0.9);
      for (let i = 0; i < 90; i++) Ef(road, 9 + (i * 23.7) % 50, 43 + (i * 7.3) % 11, 0.55, 0.4, i % 2 ? 0.28 : 0.78);
      for (let i = 0; i < 40; i++) Ef(road, 5 + (i * 17.3) % 59, 56.4 + (i * 3.7) % 3.8, 0.6, 0.45, i % 2 ? 0.08 : 0.55);
      for (let x = 6; x < 62; x += 12) { Bf(rimm, x, 49, 5.4, 1, 0.7); Bf(road, x, 50, 5.4, 0.5, 0.2); }
      L(road, 11, 45, 15, 47, 0.45, 0.14); L(road, 15, 47, 14, 50, 0.45, 0.14); L(road, 53, 52, 57, 53.6, 0.45, 0.14);
    });
    still("bump", () => {
      A(17, 35, 53, 58, (x, y) => {
        const bx = x - (y - 42 + bumpH(x) - 7) * 0.35;
        const h = bumpH(bx);
        const t = y - 42 + h;
        if (h <= 0 || t < -0.5 || t > 14.5) return 0;
        const stripe = Math.floor((bx - 19) / 4.8) & 1;
        const u = (bx - 34) / 13;
        let val = 0.64 - u * 0.28 - (t - 7) * 0.012;
        if (t < 0.6) val += 0.2;
        if (t > 13.4) val -= 0.14;
        if (Math.abs(t - 7) < 0.35) val -= 0.12;
        return enc(stripe ? blk : yel, val);
      });
      A(18, 46, 54, 57, (x, y) => {
        const bx = x - 2.45, h = bumpH(bx);
        if (h <= 0 || y > 56 || y < 56 - h - 0.6) return 0;
        const stripe = Math.floor((bx - 19) / 4.8) & 1;
        return enc(stripe ? blk : yel, y < 56 - h + 0.3 ? 0.55 : 0.22);
      });
      for (const x of [26.4, 34, 41.6]) { const y = 49.4 - bumpH(x - 0.2); E(rimm, x, y, 1.2, 0.9, 0.1); }
    });
    const top = (x) => 49 - bumpH(x);
    const wx = 34 - 18 * Math.cos(ph);
    const dir = Math.sin(ph) >= 0 ? 1 : -1;
    const past = (wx - 34) * dir;
    const hop = past > 7 && past < 21 ? Math.sin((past - 7) / 14 * Math.PI) * 7 : 0;
    let ground = 51;
    for (let dx = -8; dx <= 8; dx++) {
      const y = top(wx + dx - 1) + 2 - Math.sqrt(Math.max(0, 81 - dx * dx)) + 9;
      ground = Math.min(ground, y);
    }
    const cy = ground - 9 - hop;
    const cx = wx;
    const rot = wx / 9;
    const squash = past >= 21 ? Math.max(0, 1 - (past - 21) / 4) : 0;
    part(() => {
      E(tire, cx, cy, 9.6 + squash, 9.6 - squash, -0.02);
      for (let i = 0; i < 18; i++) {
        const a = rot + i * TAU / 18;
        L(tire, cx + Math.cos(a) * 7.8, cy + Math.sin(a) * (7.8 - squash), cx + Math.cos(a + 0.12) * (9.3 + squash), cy + Math.sin(a + 0.12) * (9.3 - squash), 0.6, i < 9 ? 0.08 : 0.5);
      }
    });
    part(() => {
      E(rimm, cx, cy, 5.8, 5.8, 0.02);
      Ef(tire, cx, cy, 4.4, 4.4, 0.3);
      for (let i = 0; i < 6; i++) {
        const a = rot + i * TAU / 6;
        C(rimm, cx, cy, cx + Math.cos(a) * 4.6, cy + Math.sin(a) * 4.6, 1, 0.7, 0.05);
      }
      E(red, cx, cy, 1.9, 1.9, 0.05);
    });
    const sy = cy - squash * 2;
    part(() => {
      A(cx - 14, sy - 15, cx + 14, sy - 2, (x, y) => {
        const d = Math.hypot(x - cx, y - sy);
        if (d < 10.8 || d > 13.6 || y > sy - 4) return 0;
        const n = (d - 10.8) / 2.8;
        return enc(red, 0.3 + n * 0.45 - (x - cx) * 0.014);
      });
      L(rimm, cx - 7, sy - 10.8, cx - 1.4, sy - 12.8, 0.6, 0.98);
    });
    part(() => { C(rimm, cx, cy, cx, sy - 12, 1.2, 1.2, 0.02); E(red, cx, cy, 1.7, 1.7, 0.1); Ef(rimm, cx - 0.4, cy - 0.4, 0.5, 0.5, 1); });
    part(() => { E(gold, cx, sy - 16, 2.8, 2.8, 0.05); Ef(gold, cx - 0.9, sy - 17, 0.8, 0.8, 1); });
    if (Math.abs(Math.sin(ph)) > 0.4) {
      for (let i = 0; i < 3; i++) {
        const x = cx - dir * 11.4, y = cy - 6 + i * 5;
        const x2 = x - dir * (3 + (i === 1 ? 2.4 : 0));
        L(rimm, Math.max(3, Math.min(65, x)), y, Math.max(3, Math.min(65, x2)), y, 0.7, 0.3);
      }
    }
    if (hop > 3) {
      spark(cx - dir * 6, 52, 1, "#ffd42c", "#fff8c0");
      for (let i = 0; i < 4; i++) dot(cx - dir * (8 + i * 1.6), 52 - (i % 2) * 1.6, "#b8c2d2", i < 2 ? 1 : 0.55);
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
return speed_bump_hi;
},
function(){
const roc_bird_hi = (() => {
  const SIZE = 164, N = 48, TAU = Math.PI * 2, AREA = SIZE * SIZE;
  const VIEW = [2.199,-3.262,-3.787];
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

  const dk = mat("#1c0c08 #3a1c14 #5e2e1a #854422 #ac622e #d28c46 #f0bc70", "fur", 0.12);
  const lt = mat("#3a1c14 #5e2e1a #854422 #ac622e #d28c46 #f0bc70 #ffdca0", "fur", 0.12);
  const feat = mat("#1c0c08 #3a1c14 #5e2e1a #854422 #ac622e #d28c46", null, 0.12);
  const beak = mat("#7a3c04 #c4700e #f2a51c #ffd956 #fff4b0", "grain", 0.16, 0.15);
  const eye = mat("#140808 #3a1c14 #ffd956 #ffffff", null, 0);
  const rock = mat("#2a2c38 #565a68 #80869a #aab0c0 #d0d8e8", "stone", 0.18);
  const claw = mat("#8a7458 #e8d4b0 #fff2d8 #ffffff", null, 0.14);
  function wing(sign, flap) {
    const X = (x) => 34 + sign * x * 0.95;
    const tipY = 22 - flap * 17, elbY = 22 - flap * 10;
    const m = sign < 0 ? lt : dk;
    part(() => {
      const p = [[X(6), 27], [X(17), elbY - 3], [X(30.4), tipY], [X(29), tipY + 6], [X(30.4), tipY + 9], [X(25), tipY + 11 - flap], [X(26.4), tipY + 15 - flap * 2], [X(20), elbY + 13], [X(20.4), elbY + 18 - flap * 2], [X(13), elbY + 15], [X(12), 40], [X(6), 37]];
      P(dk, p, sign < 0 ? 0.04 : -0.08);
      const tips = [[29, tipY + 6], [30, tipY + 9.4], [26, tipY + 15 - flap * 2], [20, elbY + 17.6 - flap * 2], [14, elbY + 15], [11, 38]];
      tips.forEach(([ex, ey], i) => {
        const k = 1 - i / 5;
        const rx = X(7 + k * 14), ry = 28 + (elbY - 24) * k;
        C(feat, rx, ry, X(ex), ey, 2, 0.7, (i % 2 ? -0.1 : 0.04) + (sign < 0 ? 0.04 : -0.06));
        L(feat, rx, ry, X(ex), ey, 0.45, 0.82);
      });
    });
    part(() => {
      C(m, X(5), 27, X(17), elbY, 4, 3.2, 0.06);
      C(m, X(17), elbY, X(29.4), tipY + 1, 3.2, 1, 0.06);
      L(m, X(6), 24.4, X(17), elbY - 2.4, 0.8, 0.94);
      L(m, X(17), elbY - 2.4, X(28), tipY - 0.2, 0.6, 0.94);
      for (let row = 0; row < 2; row++) {
        for (let i = 0; i < 9; i++) {
          const x = 6 + i * 2.5 + row;
          const y = x < 17 ? 27 + (elbY - 27) * (x - 5) / 12 : elbY + (tipY - elbY) * (x - 17) / 12;
          const off = 2 + row * 2.6 - (x > 24 ? 1 + row : 0);
          C(row ? feat : m, X(x), y + off - 1, X(x + 1.2), y + off + 1.6, 1.3, 0.6, 0.1 - row * 0.05);
        }
      }
    });
  }
  function scene(f) {
    const ph = f * TAU / N;
    const flap = Math.sin(ph * 2);
    const bob = -Math.cos(ph * 2) * 1.5;
    wing(-1, flap);
    wing(1, flap);
    part(() => {
      P(dk, [[29, 38 + bob], [39, 38 + bob], [43.4, 50.4 + bob], [37, 47 + bob], [34, 53 + bob], [31, 47 + bob], [24.6, 50.4 + bob]], 0.02);
      for (const [x0, x1, y1] of [[34, 34, 51], [31, 27, 49], [37, 41, 49]]) { L(dk, x0, 40 + bob, x1, y1 + bob, 0.7, 0.12); L(dk, x0 + 1, 40 + bob, x1 + 0.8, y1 - 2 + bob, 0.45, 0.82); }
    });
    part(() => {
      E(lt, 34, 31 + bob, 9.8, 12.2, -0.02);
      for (let r = 0; r < 5; r++) {
        for (let i = -3; i <= 3; i++) {
          const x = 34 + i * 3 + (r % 2) * 1.5, y = 28 + r * 2.8 + bob;
          if (Math.abs(x - 34) < 8.6 - r * 0.8) {
            L(lt, x - 1.2, y, x, y + 1.3, 0.45, 0.94); L(lt, x, y + 1.3, x + 1.2, y, 0.45, 0.82);
            L(lt, x - 1, y + 1, x, y + 2.1, 0.45, 0.28);
          }
        }
      }
    });
    part(() => {
      P(lt, [[27, 14 + bob], [23.6, 7.6 + bob], [31, 11 + bob], [34, 5.4 + bob], [37, 11 + bob], [44.4, 7.6 + bob], [41, 14 + bob], [34, 12 + bob]], 0.02);
      E(lt, 34, 18 + bob, 9.2, 8.6, 0.08);
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) L(lt, 34 + s * (5 + i), 19 + bob + i * 1.4, 34 + s * (8.6 + i * 0.4), 21 + bob + i * 1.8, 0.5, 0.86);
    });
    for (const sx of [-1, 1]) {
      const ex = 34 + sx * 5;
      part(() => { E(beak, ex, 17 + bob, 2.2, 2.4, 0.12); });
      Ef(eye, ex - sx * 0.3, 17.2 + bob, 1.2, 1.7, 0.05);
      Ef(eye, ex - sx * 0.3 - 0.5, 16.4 + bob, 0.5, 0.5, 1);
      part(() => { C(dk, 34 + sx * 1.8, 15.4 + bob, 34 + sx * 8.6, 11.6 + bob, 1.3, 0.6, -0.2); });
    }
    part(() => {
      P(beak, [[30.8, 18 + bob], [37.2, 18 + bob], [37.4, 23 + bob], [34, 28.4 + bob], [31.8, 23 + bob]], 0.08);
      L(beak, 32, 19 + bob, 34.4, 19 + bob, 0.7, 0.98);
      L(beak, 34.6, 20 + bob, 34.8, 25 + bob, 0.6, 0.78);
      L(beak, 33, 25 + bob, 34, 27.4 + bob, 0.7, 0.18);
      L(beak, 31.8, 22.4 + bob, 36.6, 22.4 + bob, 0.5, 0.2);
      Ef(eye, 32.4, 20.6 + bob, 0.45, 0.6, 0.1);
    });
    part(() => {
      const p = [[26, 52 + bob], [30, 47 + bob], [37, 48 + bob], [42.4, 52 + bob], [40, 58.4 + bob], [33, 61.4 + bob], [27, 58 + bob]];
      A(25, 45, 44, 63, (x, y) => {
        if (!inPoly(p, x, y)) return 0;
        const s = x + y - bob;
        const v = (s < 84 ? 0.76 : s > 94 ? 0.3 : 0.54) + (noise(x * 0.7, (y - bob) * 0.7) - 0.5) * 0.3;
        return enc(rock, v);
      });
      L(rock, 30, 51 + bob, 34, 54 + bob, 0.7, 0.1); L(rock, 34, 54 + bob, 33, 58.4 + bob, 0.7, 0.1);
      L(rock, 34, 54 + bob, 39, 53 + bob, 0.45, 0.2);
    });
    for (const sx of [-1, 1]) {
      part(() => {
        const x = 34 + sx * 6;
        C(beak, 34 + sx * 4, 41 + bob, x, 46 + bob, 2.6, 1.9, 0.02);
        C(beak, x, 46 + bob, x + sx * 3, 52 + bob, 1.7, 1.1);
        C(beak, x, 46 + bob, x - sx, 52 + bob, 1.7, 1.1, 0.08);
        for (let k = 0; k < 3; k++) L(beak, x - 1.4, 45.6 + k * 1.7 + bob, x + 1.4, 45.6 + k * 1.7 + bob, 0.4, 0.28);
        C(claw, x + sx * 3, 52.4 + bob, x + sx * 2.4, 55.4 + bob, 0.9, 0.25);
        C(claw, x - sx, 52.4 + bob, x - sx * 0.2, 55.4 + bob, 0.9, 0.25);
      });
    }
    for (const [cx, cy, sg] of [[13, 53, 1], [55, 53, -1]]) {
      for (let i = 0; i < 52; i++) {
        const a = sg * (i * 0.12 + ph * 4);
        const r = 2 + i * 0.15;
        const x = cx + Math.cos(a) * r * 1.3, y = cy + Math.sin(a) * r * 0.7;
        if (i % 26 < 19) dot(x, y, i < 18 ? "#d8ecfc" : i < 36 ? "#9cc4e8" : "#6c98c8", i < 30 ? 1 : 0.55);
      }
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
return roc_bird_hi;
},
function(){
const yodeler_hi = (() => {
  const SIZE = 164, N = 48, TAU = Math.PI * 2, AREA = SIZE * SIZE;
  const VIEW = [2.311,-2.245,-3.031];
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

  const skin = mat("#8a4a2c #a8603c #d8885c #f4b080 #ffd4a8 #ffe8cc", "soft", 0.09);
  const hair = mat("#4a2408 #8a4a20 #b86c28 #e09a40 #ffc870", "fur", 0.12);
  const felt = mat("#0c2c18 #1f4f2c #2f7a40 #54a854 #90d488", "grain", 0.15);
  const cloth = mat("#8a8272 #c9c2b0 #f2ede0 #ffffff", "soft", 0.12);
  const leather = mat("#24140c #4a2a1c #73452a #a0663c #cc9460", "grain", 0.15);
  const gold = mat("#8a5a08 #c8901c #ffcc3c #fff0a0", null, 0.12);
  const red = mat("#5a0814 #8e1424 #d02432 #ff6a58 #ffb0a0", null, 0.1);
  const mouth = mat("#3a0410 #6e0c1c #a81828 #ff7a80", null, 0.05);
  const eye = mat("#140a10 #251728 #ffffff", null, 0);
  const pink = mat("#e8708c #ff8aa0 #ffb0c0", null, 0);
  const note = mat("#123c80 #3a86e0 #8cd0ff #d8f4ff", null, 0.14);
  function scene(f) {
    const ph = f * TAU / N;
    const sing = Math.floor(f / 6) % 4;
    const open = [3, 5, 2, 4][sing];
    const bob = sing % 2 ? -0.7 : 0;
    still("legs", () => {
      C(skin, 19, 51, 17, 59, 3.3, 3, 0); C(skin, 30, 51, 32, 59, 3.3, 3, -0.08);
      RB(cloth, 14.6, 56.6, 6, 3.6, 1, 0.1); RB(cloth, 28.8, 56.6, 6, 3.6, 1, 0.02);
      for (const x of [15.4, 29.6]) for (let i = 0; i < 3; i++) L(cloth, x + i * 1.6, 57, x + i * 1.6 + 0.8, 59.6, 0.4, 0.22);
      C(leather, 14, 61, 19.4, 61, 2.1, 2.1); C(leather, 30, 61, 35.4, 61, 2.1, 2.1, -0.06);
    });
    still("pants", () => {
      P(leather, [[14.6, 45.6], [34.4, 45.6], [35.6, 53.4], [27, 54.4], [24, 50], [22, 54.4], [13.6, 53.4]], 0.02);
      L(leather, 16, 47, 33, 47, 0.6, 0.8); L(leather, 14.4, 52.4, 21.6, 53.2, 0.6, 0.72); L(leather, 27.6, 53.2, 34.8, 52.4, 0.6, 0.72);
      L(leather, 24, 48, 24, 50, 0.5, 0.15);
    });
    part(() => {
      P(cloth, [[15, 31 + bob], [21, 28 + bob], [30, 28 + bob], [36.4, 33 + bob], [34.4, 46], [14.6, 46]], 0.14);
      L(cloth, 33, 36, 33, 45, 0.6, 0.36); L(cloth, 16.4, 36, 16.4, 45, 0.6, 0.98);
      L(cloth, 22, 29 + bob, 25.4, 33 + bob, 0.6, 0.3); L(cloth, 29, 29 + bob, 25.4, 33 + bob, 0.6, 0.3);
    });
    part(() => {
      C(felt, 19.4, 33.6 + bob, 19.4, 45, 1.7, 1.7, 0); C(felt, 30.4, 33.6 + bob, 30.4, 45, 1.7, 1.7, -0.06);
      P(felt, [[18.6, 35.6 + bob], [31.4, 35.6 + bob], [32.4, 44.6 + bob], [17.6, 44.6 + bob]], 0);
      L(gold, 19.6, 36.8 + bob, 30.4, 36.8 + bob, 0.8, 0.72);
      L(gold, 18.8, 43.4 + bob, 31.2, 43.4 + bob, 0.8, 0.62);
      for (let x = 20; x < 31; x += 1.6) { Ef(red, x, 38 + bob, 0.5, 0.5, 0.7); Ef(cloth, x + 0.8, 42.2 + bob, 0.45, 0.45, 0.9); }
      for (let k = 0; k < 5; k++) { const a = k * TAU / 5 - 1.57; Ef(cloth, 25 + Math.cos(a) * 1.4, 40.2 + bob + Math.sin(a) * 1.4, 0.9, 0.9, 0.95); }
      Ef(gold, 25, 40.2 + bob, 0.8, 0.8, 0.7);
      for (const s of [-1, 1]) { Ef(red, 25 + s * 4.2, 40 + bob, 0.9, 0.9, 0.6); L(felt, 25 + s * 2.4, 41 + bob, 25 + s * 4.6, 41.8 + bob, 0.5, 0.95); }
    });
    still("belt", () => {
      RB(leather, 14, 44.8, 22.4, 3.4, 0.8, -0.2);
      RB(gold, 22.6, 44.6, 5, 3.8, 0.8, 0.1); Bf(leather, 24, 45.8, 2.2, 1.4, 0.2);
    });
    part(() => {
      C(cloth, 17, 32 + bob, 11, 39, 3.3, 2.9, 0.08);
      C(skin, 11, 39, 17, 45, 2.7, 2.1, 0);
      E(skin, 18, 45, 2.7, 2.7, 0.02);
      L(cloth, 9.4, 37.8, 13.6, 40.4, 0.9, 0.45);
    });
    part(() => {
      E(skin, 26, 20 + bob, 10.2, 10.2, 0.06);
      E(skin, 17, 21 + bob, 2.5, 3.1, -0.02);
      Ef(skin, 17.2, 21.2 + bob, 1, 1.6, 0.34);
    });
    part(() => {
      P(hair, [[16, 14.6 + bob], [21, 13 + bob], [23.4, 16.6 + bob], [19, 19 + bob], [18, 25.4 + bob], [15, 22 + bob]], 0.04);
      L(hair, 17, 16 + bob, 21, 14 + bob, 0.6, 0.92);
    });
    if (f > 20 && f < 34) {
      for (const [x, s] of [[24, 1.2], [31, 1.3]]) { L(eye, x, 19.4 + bob, x + s, 18 + bob, 0.8, 0.1); L(eye, x + s, 18 + bob, x + s * 2.4, 19.4 + bob, 0.8, 0.1); }
    } else {
      for (const x of [25.4, 32.4]) { Ef(eye, x, 19 + bob, 1.1, 1.7, 0.08); Ef(eye, x - 0.35, 18.3 + bob, 0.55, 0.55, 1); }
    }
    L(hair, 23.6, 16.2 + bob, 26.6, 15.6 + bob, 0.7, 0.3); L(hair, 30.6, 15.6 + bob, 33.4, 16.2 + bob, 0.7, 0.3);
    Ef(pink, 23, 23 + bob, 1.8, 1.1, 0.5); Ef(pink, 34.4, 23 + bob, 1.2, 1, 0.5);
    L(skin, 30, 20.6 + bob, 30.6, 22.4 + bob, 0.5, 0.3); L(skin, 30.6, 22.4 + bob, 31.6, 22 + bob, 0.5, 0.3);
    part(() => {
      E(mouth, 30, 26 + bob, 3, open * 0.55 + 0.7, -0.2);
      Ef(mouth, 30, 26 + bob, 1.9, open * 0.4 + 0.2, 0.08);
      if (open > 2) { Ef(mouth, 30, 26.2 + bob + open * 0.32, 1.7, 0.8, 0.86); Bf(cloth, 28.8, 25.8 + bob - open * 0.45, 3.2, 0.8, 0.95); }
    });
    part(() => {
      P(felt, [[17, 13 + bob], [20, 5.6 + bob], [27, 3.6 + bob], [33, 5.6 + bob], [35.4, 12 + bob]], 0.08);
      L(felt, 21, 7 + bob, 27, 5 + bob, 0.8, 0.86);
      L(felt, 26.6, 5.4 + bob, 28.4, 9 + bob, 0.7, 0.2);
    });
    part(() => {
      C(felt, 13, 13 + bob, 39.4, 11.8 + bob, 1.9, 1.4, -0.14);
      L(gold, 18, 10.6 + bob, 34.4, 9.8 + bob, 0.8, 0.72);
      L(red, 18, 11.6 + bob, 34.4, 10.8 + bob, 0.8, 0.55);
    });
    const sw = Math.sin(ph * 4);
    part(() => {
      C(cloth, 18, 10 + bob, 11 + sw, 3.6 + bob, 2.1, 0.8, 0.1);
      L(red, 18, 10 + bob, 11 + sw, 3.6 + bob, 0.6, 0.6);
      for (let k = 0.25; k < 0.9; k += 0.2) {
        const x = 18 + (-7 + sw) * k, y = 10 - 6.4 * k + bob;
        L(cloth, x, y, x - 1.9, y + 0.1, 0.4, 0.45); L(cloth, x, y, x + 0.2, y - 1.7, 0.4, 0.95);
      }
    });
    part(() => {
      C(cloth, 32, 32 + bob, 40, 37 + bob, 3.1, 2.7, 0.04);
      C(skin, 40, 37 + bob, 38.4, 29 + bob, 2.5, 2.1, 0);
      C(skin, 38.4, 29 + bob, 37, 23 + bob, 2.3, 1.5, 0.08);
      for (const y of [25.4, 27.2, 29]) L(skin, 37.4, y + bob, 39.4, y - 0.4 + bob, 0.45, 0.28);
      L(cloth, 37.8, 38.6 + bob, 42.4, 36 + bob, 0.9, 0.4);
    });
    for (let i = 0; i < 3; i++) {
      const k = ((f + i * 8) % 24) / 24;
      const r = 5 + k * 17;
      for (let a = -0.75; a <= 0.75; a += 0.035) {
        const x = 37 + Math.cos(a) * r, y = 26 + Math.sin(a) * r;
        if (x > 42 && x < 63) { dot(x, y, k < 0.5 ? "#ffcc3c" : "#e09a40", k < 0.7 ? 1 : 0.55); if (k < 0.6) dot(x + 0.8, y, "#e09a40", 0.55); }
      }
      const r2 = 20 - k * 15;
      for (let a = -0.6; a <= 0.6; a += 0.04) {
        const x = 63 - Math.cos(a) * r2, y = 49 + Math.sin(a) * r2 * 0.8;
        if (x > 40 && x < 63 && (Math.floor(a * 14) & 1)) dot(x, y, k > 0.5 ? "#8cd0ff" : "#3a86e0", k > 0.3 ? 1 : 0.55);
      }
    }
    const ny = 45 - (f % 24) / 2;
    const nx = 49 + Math.sin(ph * 2) * 2;
    part(() => { E(note, nx, ny + 12, 2.6, 2, 0.02); Bf(note, nx + 1.4, ny + 4, 1.6, 8, 0.45); C(note, nx + 2.4, ny + 4.4, nx + 5.2, ny + 7.4, 1, 0.6); });
    part(() => { const my = 8 + Math.sin(ph * 2 + 1) * 2; E(red, 46, my + 7, 2.6, 2, 0.04); Bf(red, 47.4, my, 1.6, 7, 0.5); C(red, 47.8, my + 0.6, 52.4, my + 0.6, 1.1, 1.1, 0); });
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
return yodeler_hi;
},
function(){
const payment_terminal_hi = (() => {
  const SIZE = 164, N = 48, TAU = Math.PI * 2, AREA = SIZE * SIZE;
  const VIEW = [2.27,-0.321,-3.394];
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

  const shell = mat("#1c2238 #3b4466 #545f84 #7c88ac #b4c0dc #e8eefc", "grain", 0.18, 0.1);
  const dark = mat("#0c1020 #22283c #3b4466 #545f84", null, 0.1);
  const lcd = mat("#081c28 #10303c #1d5060 #2e7488", null, 0.05);
  const okm = mat("#0c5a30 #149a50 #3fe070 #b6ffc8 #ffffff", null, 0.1);
  const key = mat("#545f84 #7c88ac #b4c0dc #dce4f8 #ffffff", "grain", 0.14);
  const redk = mat("#6a0c14 #b0202a #e8413a #ff9a90", null, 0.14);
  const yelk = mat("#8a5a08 #c8880c #ffc22c #ffec90", null, 0.14);
  const card = mat("#123c80 #1f55a8 #3a86e0 #8cc8ff #e0f4ff", "soft", 0.17, 0.1);
  const gold = mat("#7a4a04 #b47a10 #eaa818 #ffd956 #fff2a8", "metal", 0.14);
  const white = mat("#b6ffc8 #ffffff", null, 0);
  function scene(f) {
    const near = f < 14 ? f / 14 : f < 34 ? 1 : f < 44 ? 1 - (f - 34) / 10 : 0;
    const ease = near * near * (3 - 2 * near);
    const ok = f >= 20 && f < 40;
    still("body", () => {
      P(shell, [[10, 11], [11.4, 8], [13.4, 6.6], [35.6, 6.6], [37.6, 8], [39.2, 11], [38.2, 58], [36.6, 61], [34, 62.4], [15, 62.4], [12.4, 61], [10.8, 58]], -0.02);
      L(shell, 13.4, 7.6, 35.6, 7.6, 0.6, 0.94);
      L(shell, 11.2, 11, 11.8, 57, 0.8, 0.82);
      L(shell, 37.6, 11, 36.8, 57, 1, 0.14);
      RB(dark, 13.6, 11.6, 22, 20, 1.6, 0.1);
      for (let x = 20; x < 30; x += 1.6) Bf(dark, x, 33.2, 0.7, 1.4, 0.05);
      L(shell, 13, 34.6, 36, 34.6, 0.5, 0.2);
      for (let x = 19; x < 31; x += 2.4) Ef(dark, x, 60, 0.6, 0.6, 0.2);
    });
    part(() => {
      Bf(ok ? okm : lcd, 15, 13, 19.4, 17.4, ok ? 0.72 : 0.36);
    });
    if (ok) {
      const r = f < 22 ? 4 : f < 24 ? 8.6 : 7.4;
      part(() => { E(okm, 24, 21.5, r, r, -0.02); });
      L(white, 20, 21.6, 23, 24.6, 1.9, 1); L(white, 23, 24.6, 28.8, 18, 1.9, 1);
    } else {
      Bf(card, 17, 15, 9, 2, 0.75);
      Bf(lcd, 17, 19, 15, 1, 0.8); Bf(lcd, 17, 21, 11, 1, 0.8); Bf(lcd, 29, 21, 3, 1, 0.98);
      for (let i = 0; i < 3; i++) Ef(Math.floor(f / 4) % 3 === i ? okm : lcd, 20 + i * 4, 26, 1.1, 1.1, Math.floor(f / 4) % 3 === i ? 0.6 : 0.75);
      Ef(card, 31.6, 15.4, 1, 1, 0.8);
    }
    L(white, 15.6, 17, 19, 13.6, 0.5, ok ? 1 : 0.3);
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 3; c++) {
        const x = 16 + c * 7, y = 36 + r * 6;
        const press = !ok && near === 0 && r === 1 && c === (f % 4 > 1 ? 1 : 0);
        const m = r === 3 ? [redk, yelk, okm][c] : key;
        part(() => {
          RB(m, x - 0.4, y - 0.2 + (press ? 0.8 : 0), 5, 4.4, 1.6, press ? -0.3 : r === 3 ? -0.04 : 0.14);
          Ef(m, x + 0.8, y + 0.8 + (press ? 0.8 : 0), 0.7, 0.5, 0.98);
          if (r < 3) Ef(dark, x + 1.6, y + 1.8 + (press ? 0.8 : 0), 0.6, 0.6, 0.5);
        });
      }
    }
    const cx = 56 - ease * 8, cy = 32 - ease * 14;
    part(() => {
      const p = [[cx - 9, cy - 4], [cx + 6, cy - 9], [cx + 11, cy + 14], [cx - 4, cy + 19]];
      A(cx - 10, cy - 10, cx + 12, cy + 20, (x, y) => {
        if (!inPoly(p, x, y)) return 0;
        const d = (x - cx) + (y - cy);
        let v = 0.56 - d * 0.012;
        const s = (x - cx) * 0.9 - (y - cy) * 0.4;
        if (s > -5 && s < -2.6) v += 0.22;
        return enc(card, v);
      });
      P(dark, [[cx - 8, cy + 2], [cx + 7, cy - 3], [cx + 8, cy + 1], [cx - 7, cy + 6]], -0.3);
      for (let i = 0; i < 4; i++) Bf(card, cx - 2 + i * 2.4, cy + 16 - i * 0.9, 1.6, 0.9, 0.95);
    });
    part(() => {
      RB(gold, cx - 2.4, cy + 8.6, 7.6, 5.8, 1.2, 0.08);
      L(gold, cx - 2, cy + 11.4, cx + 4.6, cy + 11.4, 0.45, 0.18);
      L(gold, cx + 1.2, cy + 9, cx + 1.2, cy + 14, 0.45, 0.18);
    });
    if (f >= 12 && f < 36) {
      for (let k = 0; k < 3; k++) {
        const t = ((f - 12 + k * 4) % 12) / 12;
        const r = 4 + t * 16;
        for (let a = -1.5; a <= 0.2; a += 0.025) {
          const x = 40 + Math.cos(a) * r, y = 16 + Math.sin(a) * r;
          if (y > 3 && x < 63) {
            dot(x, y, t < 0.5 ? (ok ? "#3fe070" : "#3a86e0") : (ok ? "#149a50" : "#8cc8ff"), t < 0.7 ? 1 : 0.55);
            if (t < 0.4) dot(x, y + 0.8, ok ? "#b6ffc8" : "#8cc8ff", 0.55);
          }
        }
      }
    }
    if (ok && f < 30) {
      for (const [x, y, o] of [[7, 8, 0], [43, 48, 3], [7, 40, 5]]) {
        if ((f + o) % 8 < 5) spark(x, y, (f + o) % 8 < 2 ? 1 : 2, "#3fe070", "#ffffff");
      }
    }
    part(() => { E(ok ? okm : lcd, 24, 9.4, 1.4, 1.4, 0.1); });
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
return payment_terminal_hi;
},
function(){
const subway_platform_hi = (() => {
  const SIZE = 164, N = 48, TAU = Math.PI * 2, AREA = SIZE * SIZE;
  const VIEW = [2.288,-1.82,-1.82];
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

  const tile = mat("#5c6680 #8c96ac #b8c4d8 #dce6f2 #f6faff #ffffff", "grain", 0.04);
  const conc = mat("#2a3044 #4e586e #737e96 #9ea8bc #d4dcea #f4f8ff", "stone", 0.12);
  const hole = mat("#04020a #0e0a18 #221c34 #3c3454 #5c547c", "stone", 0.05);
  const sign = mat("#0a3c2c #1f8a62 #38b888 #a8f0d4", null, 0.14);
  const white = mat("#9ea8bc #dce6f2 #ffffff", null, 0.08);
  const car = mat("#4e586e #737e96 #9ea8bc #d4dcea #f4f8ff #ffffff", "metal", 0.1, 0.15);
  const glass = mat("#0e1c38 #1d3a68 #4a86c8 #a8dcff #ffffff", null, 0.1);
  const red = mat("#6a0c14 #c4222f #ff6a5a", null, 0.08);
  const yel = mat("#8a5a08 #e8a812 #ffd83c #fff6b0", "grain", 0.1);
  const lamp = mat("#ffd83c #fff6b0 #ffffff", null, 0);
  function scene(f) {
    still("wall", () => {
      A(3.5, 6.5, 63.5, 47, (x, y) => {
        if (x < 3.5 || x > 63.5 || y < 6.5) return 0;
        const row = Math.floor((y - 7) / 5);
        const gx = (((x + (row & 1) * 4) % 8) + 8) % 8;
        const gy = (((y - 7) % 5) + 5) % 5;
        let v = 0.66 + (hash(row, Math.floor((x + (row & 1) * 4) / 8)) - 0.5) * 0.14 - (y - 7) * 0.003;
        if (gy > 4.1 || gx > 7.1) v = 0.34;
        else if (gy < 0.6 || gx < 0.6) v = 0.95;
        else if (Math.abs(gx - gy * 0.8 - 2.4) < 0.45 && hash(Math.floor(x / 8), row) > 0.5) v += 0.2;
        return enc(tile, v);
      });
      Bf(conc, 4, 7, 60, 3.4, 0.24); Bf(conc, 4, 10.4, 60, 0.8, 0.55);
      for (let x = 8; x < 62; x += 14) { Bf(white, x, 8, 8, 1.4, 0.95); Bf(white, x + 1, 9.4, 6, 0.5, 0.45); }
    });
    still("sign", () => {
      RB(sign, 4, 17, 26.4, 8.4, 1.2, -0.02);
      Bf(sign, 5, 18, 24.4, 0.8, 0.85);
      E(white, 10, 21.2, 2.8, 2.8, 0.14); Ef(sign, 10, 21.2, 1.4, 1.4, 0.4);
      for (let x = 15; x < 26; x += 2.6) Bf(white, x, 19.8, 1.8, 1.6, 0.85);
      for (let x = 15; x < 23; x += 1.8) Bf(white, x, 22.4, 1.1, 0.9, 0.55);
    });
    still("tunnel", () => {
      A(29, 13, 63.5, 47, (x, y) => {
        if (x < 29.5 || x > 63.5) return 0;
        const arch = Math.hypot((x - 47) / 17.4, (y - 30) / 16.4);
        if (y < 30 && arch > 1) return 0;
        const rim = y < 30 ? arch > 0.86 : x < 32 || x > 62;
        if (rim) {
          const seg = y < 30 ? Math.floor(Math.atan2(y - 30, x - 47) * 5.5) : Math.floor(y / 4);
          const edge = y < 30 ? (((Math.atan2(y - 30, x - 47) * 5.5) % 1) + 1) % 1 < 0.12 : (y % 4) < 0.45;
          return enc(conc, edge ? 0.2 : 0.55 + (hash(seg, 3) - 0.5) * 0.2);
        }
        const d = Math.hypot((x - 50) / 13, (y - 36) / 13);
        return enc(hole, d < 0.6 ? 0.12 : d < 0.82 ? 0.3 : d < 1.05 ? 0.42 : 0.56);
      });
    });
    const t = (f + 32) % 48;
    let tx = 99;
    if (t >= 12 && t < 28) { const k = (t - 12) / 16; tx = 60 - (1 - (1 - k) * (1 - k)) * 46; }
    else if (t >= 28 && t < 38) tx = 14;
    else if (t >= 38) { const k = (t - 38) / 10; tx = 14 - k * k * 50; }
    if (t < 16) {
      const r = 0.8 + t / 15 * 2.6;
      const lx = 52 - t * 0.3;
      for (const s of [-1, 1]) {
        Ef(hole, lx + s * (r + 1), 37, r + 1.1, r + 1.1, 0.75);
        Ef(lamp, lx + s * (r + 1), 37, r, r, 0.45);
        Ef(lamp, lx + s * (r + 1), 37, r * 0.55, r * 0.55, 0.98);
      }
      if (t > 7) { spark(lx - r - 1, 37, Math.floor((t - 6) / 3) + 1, "#ffd83c", "#ffffff"); spark(lx + r + 1, 37, Math.floor((t - 6) / 3), "#ffd83c", "#ffffff"); }
    }
    if (tx < 61) {
      const X = tx;
      const clip = (x0, y0, x1, y1, fn) => {
        const a = Math.max(3.5, x0), b = Math.min(63.5, x1);
        if (b > a) A(a, y0, b, y1, (x, y) => (x < a || x > b || y < y0 || y > y1 ? 0 : fn(x, y)));
      };
      part(() => {
        clip(X, 20, X + 70, 46.6, (x, y) => {
          const u = x - X;
          if (u < 8 && y < 20 + (8 - u) * 1.3) return 0;
          if (y < 23) return enc(car, 0.4 - (y - 20) * 0.02);
          if (y < 24.6) return enc(car, 0.98);
          if (y >= 38.6 && y < 41.8) return enc(red, y < 39.4 ? 0.85 : 0.5);
          if (y > 43.8) return enc(conc, (u * 1.2) % 3 < 1 ? 0.14 : 0.32);
          let v = 0.68 - (y - 30) * 0.008 + (noise(u * 0.12, y * 2.6) - 0.5) * 0.14;
          if (y > 36 && y < 37) v -= 0.2;
          if (u < 1.2) v += 0.24;
          return enc(car, v);
        });
        clip(X + 3, 27, X + 10, 35, (x, y) => ((x - X) + (y - 27) * 0.7 < 5 ? 0 : enc(glass, (x - X) - (y - 27) < 4 ? 0.74 : 0.32)));
        const open = t >= 28 && t < 38 ? Math.min(3, Math.min(t - 27, 38 - t)) : 0;
        for (let i = 0; i < 3; i++) {
          const d = X + 14 + i * 19;
          clip(d - 0.5, 26.4, d + 8.5, 44.6, (x, y) => {
            const u = x - d;
            if (open && Math.abs(u - 4) < open) return enc(lamp, y > 40 ? 0.1 : 0.55);
            if (u < 0.4 || u > 7.6 || Math.abs(u - 4) < 0.45 || y < 27) return enc(car, 0.2);
            if (y < 37) return enc(glass, u % 4 - (y - 27) * 0.5 < -0.6 ? 0.76 : 0.46);
            return enc(car, u % 4 < 1.4 ? 0.74 : 0.5);
          });
          clip(d + 11, 27, d + 16.4, 36, (x, y) => enc(glass, (x - d - 11) + (y - 27) < 4 ? 0.76 : (x - d - 11) + (y - 27) < 5.4 ? 0.48 : 0.28));
        }
      });
      if (X + 2 >= 4) { Ef(lamp, X + 3.4, 40, 1.5, 1.1, 0.7); Ef(lamp, X + 3, 39.7, 0.7, 0.5, 1); }
    }
    still("floor", () => {
      B(conc, 4, 47, 60, 3.4, 0.2);
      Bf(conc, 4, 49.6, 60, 0.7, 0.28);
      B(yel, 4, 50.4, 60, 4, 0.04);
      for (let x = 5; x < 63; x += 2.4) for (const y of [51.2, 53]) { Ef(yel, x, y, 0.8, 0.65, 0.36); Ef(yel, x - 0.2, y - 0.25, 0.55, 0.4, 0.94); }
      B(conc, 4, 54.4, 60, 4.8, 0.06);
      B(conc, 4, 59.2, 60, 3, -0.18);
      for (let x = 10; x < 63; x += 12) L(conc, x, 54.6, x - 3, 58.8, 0.5, 0.28);
      L(conc, 4, 59.2, 63, 59.2, 0.6, 0.86);
    });
    still("pillar", () => {
      CY(tile, 11.6, 9, 4.8, 39, 0.04);
      for (let y = 14; y < 44; y += 6) Bf(conc, 11.6, y, 4.8, 0.6, 0.45);
      CY(conc, 10.6, 46, 6.8, 5.4, 0);
      CY(conc, 11, 8.4, 6, 2.6, 0.1);
    });
    part(() => { E(red, 57, 13, 1.7, 1.7, t >= 28 && t < 38 && t % 4 < 2 ? 0.3 : 0); });
    if (t >= 28 && t < 38 && t % 4 < 2) spark(57, 13, 1.2, "#ff6a5a", "#fff6b0");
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
return subway_platform_hi;
},
function(){
const braided_river_hi = (() => {
  const SIZE = 164, N = 48, TAU = Math.PI * 2, AREA = SIZE * SIZE;
  const VIEW = [2.327,-1.233,1.328];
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

  const bank = mat("#2c201c #4a3a34 #6e5848 #8c7460 #b09478", "stone", 0.13);
  const gravel = mat("#4c5060 #6c7080 #8c909e #a8acb8 #c8ccd4 #e4e8ee", "stone", 0.07);
  const pebble = mat("#5a5e70 #8c909e #a8acb8 #c8ccd4 #e4e8ee #ffffff", "grain", 0.14);
  const water = mat("#14487c #2a78b4 #46a8dc #78d0f4 #baf0ff #ffffff", null, 0);
  const green = mat("#1c3818 #3f6b34 #649a44 #9cc85c #c8e888", "fur", 0.15);
  const inside = (x, y) => {
    const nx = (x - 34) / 30, ny = (y - 33) / 23;
    return Math.pow(Math.abs(nx), 2.4) + Math.pow(Math.abs(ny), 2.4) + Math.sin(x * 0.5 + y * 0.3) * 0.02 <= 1;
  };
  const chans = [
    [(y) => 34 + Math.sin(y * 0.17 + 0.3) * 17, 2.3],
    [(y) => 33 - Math.sin(y * 0.17 + 0.6) * 15, 2],
    [(y) => 34 + Math.sin(y * 0.29 + 2.6) * 9, 1.5],
    [(y) => 36 + Math.sin(y * 0.11 + 3.6) * 22, 1.1]
  ];
  const depth = (x, y) => {
    let best = -9;
    for (let c = 0; c < 4; c++) {
      const fn = chans[c][0], w = chans[c][1];
      const slope = (fn(y + 0.5) - fn(y - 0.5));
      const d = w - Math.abs(x - fn(y)) / Math.sqrt(1 + slope * slope);
      if (d > best) best = d;
    }
    return best;
  };
  let wet = null;
  function buildWet() {
    wet = [];
    for (let y = 2; y < SIZE - 2; y++) {
      const ly = (y + 0.5) / Z + OY;
      for (let x = 2; x < SIZE - 2; x++) {
        const lx = (x + 0.5) / Z + OX;
        if (!inside(lx, ly)) continue;
        const d = depth(lx, ly);
        if (d > 0) wet.push(x, y, lx, ly, d);
      }
    }
  }
  function scene(f) {
    const ph = f * TAU / N;
    still("land", () => {
      A(3, 9, 65, 64, (x, y) => {
        if (inside(x, y)) return 0;
        let d = -1;
        for (let k = 0.5; k <= 7; k += 0.5) if (inside(x, y - k)) { d = k; break; }
        if (d < 0) return 0;
        const v = d < 2.4 ? 0.66 - d * 0.04 : 0.36 + Math.sin(d * 2.4 + noise(x * 0.3, y) * 2) * 0.1;
        return enc(bank, v + (noise(x * 1.2, y * 0.4) - 0.5) * 0.18);
      });
      A(3, 9, 65, 58, (x, y) => {
        if (!inside(x, y)) return 0;
        const h = hash(Math.floor(x * 1.1 + noise(x, y)), Math.floor(y * 1.3 + noise(y, x)));
        let v = 0.62 + (h - 0.5) * 0.5 - (y - 33) * 0.003 - (x - 34) * 0.002;
        const d = depth(x, y);
        if (d > -0.9) v = 0.2 + (h - 0.5) * 0.2;
        return enc(gravel, v);
      });
      for (const [x, y, rx] of [[18, 22, 2.6], [45, 17, 2.2], [53, 38, 2.8], [15, 40, 2.2], [37, 47, 2.6], [28, 30, 2], [46, 29, 1.8], [26, 51, 1.8], [40, 36, 1.3], [12, 30, 1.4], [50, 46, 1.6], [31, 17, 1.4], [57, 33, 1.2], [23, 43, 1.2]]) {
        Ef(gravel, x + 0.6, y + 0.8, rx, rx * 0.75, 0.16);
        E(pebble, x, y, rx, rx * 0.75, 0.02);
      }
    });
    if (!wet) buildWet();
    for (let i = 0; i < wet.length; i += 5) {
      const x = wet[i], y = wet[i + 1], lx = wet[i + 2], ly = wet[i + 3], d = wet[i + 4];
      const k = ((((ly - f + Math.floor(lx / 3) * 5 + Math.sin(lx * 1.3 + ly * 0.4) * 1.6) % 12) + 12) % 12);
      let v = 0.4 - Math.min(d, 1.6) * 0.04;
      if (d < 0.45) v = 0.2;
      else {
        if (k < 1.4) v = 0.82;
        else if (k < 4.2) v = 0.6;
        if (k > 7 && k < 7.8 && d > 0.9) v = 0.26;
      }
      fb[y * SIZE + x] = tone(water, v, x, y);
    }
    for (let y = 9; y <= 62; y += 0.45) {
      for (const [fn, w] of chans) {
        const cx = fn(y);
        for (let x = cx - w; x <= cx + w; x += 0.45) {
          if (inside(x, y) || !inside(x, y - 5.5)) continue;
          let near = false;
          for (let k = 0.5; k < 2; k += 0.5) if (inside(x, y - k)) near = true;
          let drop = near;
          if (!drop) for (let k = 2; k <= 5.5; k += 0.5) if (inside(x, y - k)) drop = true;
          if (drop) {
            const q = ((((y - f * 2 + Math.floor(x * 1.4) * 2.3) % 6) + 6) % 6);
            Ef(water, x, y, 0.45, 0.45, near ? 0.9 : q < 2 ? 0.82 : 0.56);
          }
        }
      }
    }
    still("shrubs", () => {
      for (const [x, y] of [[9, 30], [58, 26], [44, 52], [21, 14]]) {
        Ef(bank, x + 1.6, y + 2.2, 4.4, 1.4, 0.2);
        E(green, x, y, 3.4, 2.8, 0.02); E(green, x + 3.2, y + 1, 2.2, 2, -0.04); E(green, x - 2.4, y + 1.2, 1.8, 1.6, 0.04);
        Ef(green, x - 1, y - 1.2, 1, 0.8, 0.92); Ef(green, x + 3, y + 0.2, 0.7, 0.6, 0.86);
      }
    });
    chans.forEach(([fn], i) => {
      const y = 12 + ((f + i * 13) % 48) * 0.9;
      const x = fn(y);
      if (inside(x, y)) spark(x, y, (f + i * 13) % 6 < 3 ? 1 : 0.4, "#baf0ff", "#ffffff");
    });
    for (let i = 0; i < 12; i++) {
      const k = ((f * 2 + i * 4) % 24) / 24;
      const x = fnx(i) + Math.sin(ph + i) * 1.4;
      dot(x, 57 + k * 6, i % 2 ? "#78d0f4" : "#baf0ff", k < 0.6 ? 1 : 0.55);
    }
  }
  function fnx(i) {
    return chans[i % 3][0](56) + (i % 4 - 1.5) * 1.4;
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
return braided_river_hi;
},
function(){
const honeycomb_pom_hi = (() => {
  const SIZE = 164, N = 48, TAU = Math.PI * 2, AREA = SIZE * SIZE;
  const VIEW = [2.164,-3.602,-4.388];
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

  const pink = mat("#4a0830 #8c1c5c #c02c78 #ec4c94 #ff7cb0 #ffaccc #ffdcea", "grain", 0.08);
  const gold = mat("#6a4004 #b47a10 #eaa818 #ffd956 #fff2a8 #ffffff", "metal", 0.16, 0.15);
  const string = mat("#b47a10 #eaa818 #ffd956", null, 0);
  function scene(f) {
    let o = 1;
    if (f >= 24 && f < 30) o = 1 - (f - 23) / 6;
    else if (f >= 30 && f < 34) o = 0;
    else if (f >= 34 && f < 44) {
      const k = (f - 33) / 10;
      o = 1 - Math.pow(1 - k, 2) + Math.sin(k * Math.PI) * 0.12;
    }
    const sway = Math.sin(f * TAU / 24) * 2.5;
    const cx = 34 + sway, cy = 36;
    const R = 25, rx = Math.max(2.6, R * Math.min(1.06, o)), ry = R - (1 - Math.min(1, o)) * 2;
    L(string, 34, 3, cx, cy - ry, 0.5, 0.3);
    L(string, 35, 3, cx + 1, cy - ry, 0.5, 0.85);
    part(() => { E(gold, 34, 3.6, 2.4, 2.4, 0.03); Ef(string, 34, 3.6, 0.9, 0.9, 0.05); });
    if (o > 0.08) {
      part(() => {
        A(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
          const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
          const scal = 1 + Math.cos(Math.atan2(ny, nx) * 18) * 0.04;
          if (d > scal) return 0;
          const lat = Math.asin(Math.max(-1, Math.min(1, ny)));
          const lon = Math.asin(Math.max(-1, Math.min(1, nx / Math.sqrt(Math.max(0.02, 1 - ny * ny)))));
          let v = light(nx * 0.92, ny * 0.92, Math.sqrt(Math.max(0, 1 - d * 0.92))) * 0.78 + 0.08;
          const rowf = lat / 0.25 + 12;
          const row = Math.floor(rowf);
          const colf = lon / 0.36 + 12 + (row & 1) * 0.5;
          const qx = colf - Math.floor(colf) - 0.5, qy = rowf - row - 0.5;
          const hex = Math.max(Math.abs(qx) * 2, Math.abs(qx) + Math.abs(qy) * 1.5);
          if (hex < 0.56) v -= 0.24 - qy * 0.16;
          else if (hex < 0.66) v -= 0.06;
          else if (hex < 0.92) v += 0.2 - qy * 0.1;
          else v -= 0.05;
          v += (hash(Math.floor(x * 2.2), Math.floor(y * 2.2)) - 0.5) * 0.06;
          return enc(pink, v);
        });
      });
    }
    if (o < 0.95) {
      const w = 2.6 * (1 - o) + 0.6;
      part(() => {
        for (const s of [-1, 1]) {
          const x = cx + s * (o < 0.1 ? 4 : rx);
          if (o < 0.5) {
            C(gold, x, cy - ry, x, cy + ry, w, w, s < 0 ? 0.06 : -0.08);
            L(gold, x - 1, cy - ry + 1, x - 1, cy + ry - 1, 0.5, s < 0 ? 0.95 : 0.72);
            for (let y = cy - ry + 4; y < cy + ry - 2; y += 5) Ef(pink, x, y, 0.8, 1.2, 0.55);
          }
        }
        if (o < 0.1) {
          Bf(pink, cx - 2, cy - ry + 1, 5, ry * 2 - 1, 0.6);
          for (let y = cy - ry + 1; y < cy + ry; y += 2) { Bf(pink, cx - 2, y, 5, 0.8, 0.82); Bf(pink, cx - 2, y + 0.8, 5, 0.7, 0.34); }
        }
      });
    }
    part(() => { E(gold, cx, cy - ry, 4.2, 2.2, 0.04); Ef(gold, cx - 1.4, cy - ry - 0.7, 1.2, 0.6, 0.98); });
    part(() => { E(gold, cx, cy + ry, 3.2, 1.8, -0.04); });
    part(() => {
      const tl = Math.sin(f * TAU / 24 - 1) * 2;
      C(gold, cx, cy + ry + 1, cx + tl * 0.5, cy + ry + 3, 0.9, 0.9);
      for (const s of [-1, 0, 1]) L(string, cx + tl * 0.5, cy + ry + 2.6, cx + tl * 0.8 + s * 1.4, cy + ry + 4.6, 0.45, s ? 0.4 : 0.9);
    });
    const confetti = ["#ffd956", "#3a86e0", "#38b888", "#ff7cb0"];
    if (f >= 40 || f < 3) {
      const r = f >= 40 ? f - 39 : f + 9;
      for (let i = 0; i < 16; i++) {
        const a = i * TAU / 16 + 0.4;
        const x = cx + Math.cos(a) * (27 + r * 0.4 - (i % 2) * 2), y = cy + Math.sin(a) * (26 + r * 0.3 - (i % 2) * 2);
        if (x > 3 && x < 64 && y > 5 && y < 63) {
          if (i % 2) dot(x, y, confetti[(i >> 1) % 4], r < 8 ? 1.2 : 0.6);
          else spark(x, y, r < 4 || r > 9 ? 1 : 0.4, confetti[(i >> 1) % 4], "#ffffff");
        }
      }
    } else {
      for (const [x, y, off] of [[8, 14, 0], [60, 20, 8], [9, 56, 14], [59, 55, 4]]) {
        if ((f + off) % 20 < 6) spark(x, y, (f + off) % 20 < 3 ? 1 : 2, "#ffd956", "#ffffff");
      }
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
return honeycomb_pom_hi;
}
]);
