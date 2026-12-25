window.pixelBatch("4661-hi",[
function(){
const surgical_robot_hi = (() => {
  // 手術支援ロボット　12fps・48コマ
  // 設計座標は16bit版と同じ0〜68。164pxで画素ごとに陰影と質感を描く
  const size = 164, Z = size / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const fb = new Uint32Array(frameData.data.buffer);
  const tmp = new Uint32Array(size * size);
  const KB = new Float32Array(size * size);
  let T = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const R = Math.round;
  const hash = n => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };

  const NS = new Float32Array(16384), WN = new Float32Array(16384);
  (() => {
    let s = 12345;
    const rnd = () => (s = (Math.imul(s, 1103515245) + 12345) >>> 0) / 4294967296;
    const G = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) G[i] = rnd() - 0.5;
    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 128; x++) {
        const xi = x >> 2, yi = y >> 2, a = (x & 3) / 4, b = (y & 3) / 4;
        const u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b);
        const p = G[(yi & 31) * 32 + (xi & 31)], q = G[(yi & 31) * 32 + ((xi + 1) & 31)];
        const r = G[((yi + 1) & 31) * 32 + (xi & 31)], t = G[((yi + 1) & 31) * 32 + ((xi + 1) & 31)];
        NS[y * 128 + x] = p + (q - p) * u + (r - p) * v + (p - q - r + t) * u * v;
        WN[y * 128 + x] = rnd() - 0.5;
      }
    }
  })();

  const CC = {};
  function col(h) {
    let c = CC[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = CC[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  // 材質: 色の並び(暗→明)を24段に補間。tex 1横木目 2縦木目 3織物 4石肌・粒 5金属 6革 7毛並み
  function M(hs, tex, amp, spec) {
    const src = hs.map(h => parseInt(h.slice(1), 16)), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      const cr = R((a >> 16) + ((b >> 16) - (a >> 16)) * t);
      const cg = R(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t);
      const cb = R((a & 255) + ((b & 255) - (a & 255)) * t);
      r[i] = (0xff000000 | (cb << 16) | (cg << 8) | cr) >>> 0;
    }
    return { r, t: tex || 0, a: amp === undefined ? 0.07 : amp, s: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function sh(m, v, x, y) {
    if (typeof m === "string") return col(m);
    const t = m.t;
    if (t) {
      const i = ((y & 127) << 7) | (x & 127), a = m.a;
      if (t === 1) v += Math.sin(y * 1.3 + NS[(((y >> 1) & 127) << 7) | ((x >> 3) & 127)] * 10) * a + WN[i] * a * 0.6;
      else if (t === 2) v += Math.sin(x * 1.3 + NS[(((y >> 3) & 127) << 7) | ((x >> 1) & 127)] * 10) * a + WN[i] * a * 0.6;
      else if (t === 3) v += (((x + y) & 3) < 2 ? a : -a) * 0.6 + (((x - y) & 3) === 0 ? -a * 0.6 : 0) + WN[i] * a;
      else if (t === 4) v += (NS[i] * 1.4 + WN[i] * 0.8) * a * 2;
      else if (t === 5) v += NS[(((y * 3) & 127) << 7) | ((x >> 2) & 127)] * a * 2.4;
      else if (t === 6) v += NS[i] * a * 1.8 + (WN[i] > 0.42 ? -a * 1.6 : 0);
      else if (t === 7) v += NS[((((x + y) >> 2) & 127) << 7) | (((x - y) * 2) & 127)] * a * 2.4;
      else if (t === 8) {
        const ux = ((x + (((y / 6) | 0) & 1) * 4) & 7) - 3.5, uy = (y % 6) - 2.5;
        const d = ux * ux * 0.55 + uy * uy;
        v += uy > 0 && d > 5 ? -a * 2 : d < 2.5 && uy < 0 ? a * 1.4 : 0;
      }
    }
    v += (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.045;
    const k = (v * 23 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 23 ? 23 : k];
  }
  function light(nx, ny, nz) { return (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.24; }
  function grow(xa, ya, xb, yb) {
    if (xa < bx0) bx0 = xa;
    if (ya < by0) by0 = ya;
    if (xb > bx1) bx1 = xb;
    if (yb > by1) by1 = yb;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(size - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(size - 2, Math.ceil(y1 * Z));
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, ly, x, y);
        if (c) T[y * size + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const cs = Math.cos(rot || 0), sn = Math.sin(rot || 0), mx = rot ? Math.max(rx, ry) : 0;
    area(cx - (mx || rx), cy - (mx || ry), cx + (mx || rx), cy + (mx || ry), (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const nx = (dx * cs + dy * sn) / rx, ny = (dy * cs - dx * sn) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      const wx = nx * cs - ny * sn, wy = nx * sn + ny * cs;
      let v = light(wx, wy, Math.sqrt(1 - d));
      if (d > 0.62 && wx * 0.6 + wy * 0.75 > 0.68) v += 0.11;
      if (m.s) {
        const h = (wx + 0.4) * (wx + 0.4) + (wy + 0.46) * (wy + 0.46);
        if (h < 0.08) v += m.s * (1 - h / 0.08);
      }
      return sh(m, v, x, y);
    });
  }
  function inPoly(p, sx, sy) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, m, bias) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const w = e - a || 1, h = f - b || 1;
    area(a, b, e, f, (lx, ly, x, y) => inPoly(p, lx, ly) ? sh(m, 0.92 - 0.38 * (lx - a) / w - 0.44 * (ly - b) / h + (bias || 0), x, y) : 0);
  }
  function box(x0, y0, w, h, m, rad) {
    const q = rad || 0, x1 = x0 + w, y1 = y0 + h;
    area(x0, y0, x1, y1, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) return 0;
      const dx = Math.max(x0 + q - lx, lx - (x1 - q), 0), dy = Math.max(y0 + q - ly, ly - (y1 - q), 0);
      if (dx * dx + dy * dy > q * q) return 0;
      const u = (lx - x0) / w;
      let v = 0.95 - Math.abs(u - 0.28) * 1.05 - (ly - y0) / h * 0.16;
      if (ly - y0 < 0.45) v += 0.18;
      else if (y1 - ly < 0.45) v -= 0.14;
      return sh(m, v, x, y);
    });
  }
  // 太さが変わる曲線（管・腕・尾）
  function curve(p, r0, r1, m) {
    const n = p.length - 1, big = Math.max(r0, r1) + 0.5;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const ya = Math.max(0, Math.floor((b - big) * Z)), yb = Math.min(size - 1, Math.ceil((f + big) * Z));
    const xa = Math.max(0, Math.floor((a - big) * Z)), xb = Math.min(size - 1, Math.ceil((e + big) * Z));
    for (let y = ya; y <= yb; y++) KB.fill(-1, y * size + xa, y * size + xb + 1);
    for (let i = 0; i < n; i++) {
      const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
      const L2 = dx * dx + dy * dy || 1;
      const sr = Math.max(r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n);
      const u0 = Math.max(1, Math.floor((Math.min(ax, ax + dx) - sr) * Z)), u1 = Math.min(size - 2, Math.ceil((Math.max(ax, ax + dx) + sr) * Z));
      const v0 = Math.max(1, Math.floor((Math.min(ay, ay + dy) - sr) * Z)), v1 = Math.min(size - 2, Math.ceil((Math.max(ay, ay + dy) + sr) * Z));
      grow(u0, v0, u1, v1);
      for (let y = v0; y <= v1; y++) {
        const ly = (y + 0.5) / Z;
        for (let x = u0; x <= u1; x++) {
          const lx = (x + 0.5) / Z;
          let t = ((lx - ax) * dx + (ly - ay) * dy) / L2;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = lx - ax - dx * t, ey = ly - ay - dy * t;
          const rad = r0 + (r1 - r0) * (i + t) / n, d2 = ex * ex + ey * ey;
          if (d2 >= rad * rad) continue;
          const k = 1 - Math.sqrt(d2) / rad, id = y * size + x;
          if (k <= KB[id]) continue;
          KB[id] = k;
          const nx = ex / rad, ny = ey / rad;
          T[id] = sh(m, light(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))), x, y);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, m) { curve([[x0, y0], [x1, y1]], r0, r1, m); }
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function pset(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    T[y * size + x] = c;
    grow(x, y, x, y);
  }
  // wは画素数
  function line(x0, y0, x1, y1, c, w) {
    const k = col(c), s = w || 1;
    const X0 = x0 * Z - (s - 1) / 2, Y0 = y0 * Z - (s - 1) / 2, X1 = x1 * Z - (s - 1) / 2, Y1 = y1 * Z - (s - 1) / 2;
    const n = Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))) || 1;
    for (let i = 0; i <= n; i++) {
      const x = R(X0 + (X1 - X0) * i / n), y = R(Y0 + (Y1 - Y0) * i / n);
      for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) pset(x + a, y + b, k);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function dot(x, y, c, w) { line(x, y, x, y, c, w || 2); }
  function spark(x, y, r, c) {
    const X = R(x * Z), Y = R(y * Z), k = col(c), h = col("#ffffff");
    pset(X, Y, h);
    for (let i = 1; i <= r; i++) {
      const q = i <= r / 2 ? h : k;
      pset(X - i, Y, q); pset(X + i, Y, q); pset(X, Y - i, q); pset(X, Y + i, q);
    }
    pset(X - 1, Y - 1, k); pset(X + 1, Y - 1, k); pset(X - 1, Y + 1, k); pset(X + 1, Y + 1, k);
  }
  function ink(c) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | (R(b * 0.26 + 26) << 16) | (R(g * 0.22 + 11) << 8) | R(r * 0.26 + 19)) >>> 0;
  }
  // 部品を輪郭線つきで重ねる。edge未指定は隣の色を暗くした線、0は線なし
  function layer(fn, edge) {
    const base = T;
    T = tmp; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    T = base;
    if (bx1 < 0) return;
    const xa = Math.max(0, bx0 - 1), xb = Math.min(size - 1, bx1 + 1);
    const ya = Math.max(0, by0 - 1), yb = Math.min(size - 1, by1 + 1);
    if (edge !== 0) {
      const e = edge ? col(edge) : 0;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (tmp[i]) continue;
          const n = (x > 0 && tmp[i - 1]) || (x < size - 1 && tmp[i + 1]) || (y > 0 && tmp[i - size]) || (y < size - 1 && tmp[i + size]);
          if (n) base[i] = e || ink(n);
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (tmp[i]) { base[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  // 動かない部品は初期化時に一度だけ描いて使い回す
  function sprite(fn) {
    const buf = new Uint32Array(size * size), prev = T;
    T = buf;
    fn();
    T = prev;
    let n = 0;
    for (let i = 0; i < buf.length; i++) if (buf[i]) n++;
    const id = new Int32Array(n), c = new Uint32Array(n);
    for (let i = 0, k = 0; i < buf.length; i++) if (buf[i]) { id[k] = i; c[k++] = buf[i]; }
    return { id, c, n };
  }
  // dx,dyは設計座標。shiftは行ごとの横ずれ(画素)
  function put(s, dx, dy, shift) {
    const ox = R((dx || 0) * Z), oy = R((dy || 0) * Z), off = oy * size + ox, id = s.id, c = s.c;
    for (let k = 0; k < s.n; k++) {
      let j = id[k] + off;
      if (shift) j += shift((id[k] / size) | 0);
      if (j >= 0 && j < T.length) T[j] = c[k];
    }
  }

  const SHELL = M(["#565e86", "#7c84a8", "#a8b0cc", "#d2d8ea", "#eef2fa", "#ffffff"], 0, 0, 0.3);
  const STEEL = M(["#1c2136", "#3a4258", "#596582", "#8290ac", "#b4c0d6", "#e6eefa", "#ffffff"], 5, 0.08, 0.2);
  const GOLD = M(["#4e2408", "#8a4a14", "#c07a1c", "#eaa92a", "#ffd54a", "#fff3a8"], 5, 0.06, 0.2);
  const DARK = M(["#0a0810", "#14101c", "#251c30", "#382c48", "#50426a", "#8676a8"], 0, 0, 0.25);
  const DRAPE = M(["#08302e", "#0e4648", "#166464", "#228882", "#38aca0", "#6cd4c4", "#a8ecdc"], 3, 0.05);
  const SKIN = M(["#a85a4a", "#d4856a", "#efac86", "#fdcca4", "#ffe6c8"], 4, 0.03);
  const LIT = M(["#1c5a9a", "#2b79c4", "#4eb4e4", "#8ef0ff", "#e8feff"], 0, 0, 0.4);
  const DIM = M(["#0e2a5a", "#1c4a84", "#2b79c4", "#4eb4e4"], 0, 0, 0.3);

  const frameSprite = sprite(() => {
    layer(() => box(29, 7, 10, 18, SHELL, 2));
    layer(() => box(15, 5, 38, 9, SHELL, 4));
    layer(() => box(25, 6.8, 18, 5.2, DARK, 1));
    line(17, 12.4, 23.5, 12.4, "#7c84a8", 1); line(44.5, 12.4, 51, 12.4, "#7c84a8", 1);
    for (const x of [19, 49]) { dot(x, 8.6, "#7c84a8", 3); dot(x - 0.3, 8.3, "#ffffff", 1); }
    // 手術台と覆い布
    layer(() => box(8, 53, 53, 8, DRAPE, 3));
    for (let x = 12; x < 60; x += 6.5) path(bez([x, 55], [x + 1.6, 58], [x + 0.4, 60.6], 8), "#0e4648", 2);
    layer(() => ell(34, 53, 19, 5, DRAPE));
    layer(() => ell(34, 53, 7, 2.6, SKIN), "#0e4648");
    path([[30, 53.2], [33, 52.8], [36, 53.2], [38, 52.8]], "#a85a4a", 1);
    layer(() => box(20, 61, 29, 3, STEEL, 0.8));
  });
  const joints = [3.6, 4.2, 3.4].map(r => [DIM, LIT].map(m => sprite(() => {
    layer(() => ell(34, 34, r, r, SHELL));
    layer(() => ell(34, 34, r * 0.55, r * 0.55, m), "#3a4258");
    dot(34 - r * 0.22, 34 - r * 0.22, "#ffffff", 2);
  })));

  function scene(f, p) {
    put(frameSprite);
    for (let i = 0; i < 4; i++) {
      const on = (f + i * 6) % 24 < 12;
      box(27 + i * 4, 8.4, 2.2, 2.2, on ? LIT : DIM);
    }
    const d1 = Math.sin(p), d2 = Math.sin(p + 2.1), d3 = Math.sin(p + 4.2);
    const arms = [
      { s: [18, 11], e: [12 + 2 * d1, 27 + 2 * d1], w: [19 + 3 * d1, 39 + 2 * d2], tip: [29 + 2 * d1, 50 + d2] },
      { s: [50, 11], e: [56 + 2 * d3, 27 + 2 * d2], w: [49 + 3 * d3, 39 + 2 * d3], tip: [39 + 2 * d3, 50 + d1] },
      { s: [34, 14], e: [40 + 3 * d2, 23 + d2], w: [34 + 2 * d2, 33 + 3 * d3], tip: [34 + 2 * d2, 43 + 3 * d3] }
    ];
    arms.forEach((a, i) => {
      layer(() => curve([a.s, a.e], 3.4, 3, SHELL));
      layer(() => curve([a.e, a.w], 2.8, 2.4, SHELL));
      line(a.e[0] * 0.75 + a.w[0] * 0.25, a.e[1] * 0.75 + a.w[1] * 0.25, a.e[0] * 0.3 + a.w[0] * 0.7, a.e[1] * 0.3 + a.w[1] * 0.7, "#7c84a8", 1);
      layer(() => seg(a.w[0], a.w[1], a.tip[0], a.tip[1], 1.05, 0.9, STEEL));
      [a.s, a.e, a.w].forEach((q, j) => put(joints[j][(f + i * 8 + j * 6) % 24 < 12 ? 1 : 0], q[0] - 34, q[1] - 34));
    });
    const open = 1.5 + 1.5 * Math.sin(p * 3);
    // はさみ・鉗子・内視鏡
    const s = arms[0].tip, t = arms[1].tip, c = arms[2].tip;
    layer(() => { seg(s[0], s[1], s[0] + 4, s[1] + 2 - open, 1.1, 0.45, STEEL); seg(s[0], s[1], s[0] + 2 - open, s[1] + 4, 1.1, 0.45, STEEL); });
    dot(s[0], s[1], "#3a4258", 2);
    layer(() => {
      curve([[t[0], t[1]], [t[0] - 3, t[1] + 0.2 - open * 0.6], [t[0] - 4.2, t[1] + 2.4 - open]], 0.95, 0.7, GOLD);
      curve([[t[0], t[1]], [t[0] - 0.4 + open * 0.6, t[1] + 3], [t[0] - 2.4 + open, t[1] + 4.2]], 0.95, 0.7, GOLD);
    });
    dot(t[0], t[1], "#4e2408", 2);
    layer(() => box(c[0] - 3, c[1], 7, 6, DARK, 2));
    line(c[0] - 2.2, c[1] + 1.4, c[0] + 3, c[1] + 1.4, "#8676a8", 1);
    layer(() => ell(c[0] + 0.5, c[1] + 4.4, 1.9, 1.4, LIT), "#14101c");
    for (let k = 1.4; k < 5; k += 1.1) {
      if (c[1] + 6 + k < 52) { dot(c[0] - k, c[1] + 6 + k, "#8ef0ff", 1); dot(c[0] + 1 + k, c[1] + 6 + k, "#8ef0ff", 1); }
    }
    for (const x of [12, 56]) { dot(x, 57, "#2b79c4", 4); dot(x, 57, (f % 24 < 12) === (x < 30) ? "#e8feff" : "#8ef0ff", 2); }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    T = fb;
    fb.fill(0);
    scene(f, f / N * TAU);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return surgical_robot_hi;
},
function(){
const afro_hair_hi = (() => {
  // アフロヘア　12fps・48コマ
  // 設計座標は16bit版と同じ0〜68。164pxで画素ごとに陰影と質感を描く
  const size = 164, Z = size / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const fb = new Uint32Array(frameData.data.buffer);
  const tmp = new Uint32Array(size * size);
  const KB = new Float32Array(size * size);
  let T = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const R = Math.round;
  const hash = n => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };

  const NS = new Float32Array(16384), WN = new Float32Array(16384);
  (() => {
    let s = 12345;
    const rnd = () => (s = (Math.imul(s, 1103515245) + 12345) >>> 0) / 4294967296;
    const G = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) G[i] = rnd() - 0.5;
    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 128; x++) {
        const xi = x >> 2, yi = y >> 2, a = (x & 3) / 4, b = (y & 3) / 4;
        const u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b);
        const p = G[(yi & 31) * 32 + (xi & 31)], q = G[(yi & 31) * 32 + ((xi + 1) & 31)];
        const r = G[((yi + 1) & 31) * 32 + (xi & 31)], t = G[((yi + 1) & 31) * 32 + ((xi + 1) & 31)];
        NS[y * 128 + x] = p + (q - p) * u + (r - p) * v + (p - q - r + t) * u * v;
        WN[y * 128 + x] = rnd() - 0.5;
      }
    }
  })();

  const CC = {};
  function col(h) {
    let c = CC[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = CC[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  // 材質: 色の並び(暗→明)を24段に補間。tex 1横木目 2縦木目 3織物 4石肌・粒 5金属 6革 7毛並み
  function M(hs, tex, amp, spec) {
    const src = hs.map(h => parseInt(h.slice(1), 16)), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      const cr = R((a >> 16) + ((b >> 16) - (a >> 16)) * t);
      const cg = R(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t);
      const cb = R((a & 255) + ((b & 255) - (a & 255)) * t);
      r[i] = (0xff000000 | (cb << 16) | (cg << 8) | cr) >>> 0;
    }
    return { r, t: tex || 0, a: amp === undefined ? 0.07 : amp, s: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function sh(m, v, x, y) {
    if (typeof m === "string") return col(m);
    const t = m.t;
    if (t) {
      const i = ((y & 127) << 7) | (x & 127), a = m.a;
      if (t === 1) v += Math.sin(y * 1.3 + NS[(((y >> 1) & 127) << 7) | ((x >> 3) & 127)] * 10) * a + WN[i] * a * 0.6;
      else if (t === 2) v += Math.sin(x * 1.3 + NS[(((y >> 3) & 127) << 7) | ((x >> 1) & 127)] * 10) * a + WN[i] * a * 0.6;
      else if (t === 3) v += (((x + y) & 3) < 2 ? a : -a) * 0.6 + (((x - y) & 3) === 0 ? -a * 0.6 : 0) + WN[i] * a;
      else if (t === 4) v += (NS[i] * 1.4 + WN[i] * 0.8) * a * 2;
      else if (t === 5) v += NS[(((y * 3) & 127) << 7) | ((x >> 2) & 127)] * a * 2.4;
      else if (t === 6) v += NS[i] * a * 1.8 + (WN[i] > 0.42 ? -a * 1.6 : 0);
      else if (t === 7) v += NS[((((x + y) >> 2) & 127) << 7) | (((x - y) * 2) & 127)] * a * 2.4;
      else if (t === 8) {
        const ux = ((x + (((y / 6) | 0) & 1) * 4) & 7) - 3.5, uy = (y % 6) - 2.5;
        const d = ux * ux * 0.55 + uy * uy;
        v += uy > 0 && d > 5 ? -a * 2 : d < 2.5 && uy < 0 ? a * 1.4 : 0;
      }
    }
    v += (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.045;
    const k = (v * 23 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 23 ? 23 : k];
  }
  function light(nx, ny, nz) { return (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.24; }
  function grow(xa, ya, xb, yb) {
    if (xa < bx0) bx0 = xa;
    if (ya < by0) by0 = ya;
    if (xb > bx1) bx1 = xb;
    if (yb > by1) by1 = yb;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(size - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(size - 2, Math.ceil(y1 * Z));
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, ly, x, y);
        if (c) T[y * size + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const cs = Math.cos(rot || 0), sn = Math.sin(rot || 0), mx = rot ? Math.max(rx, ry) : 0;
    area(cx - (mx || rx), cy - (mx || ry), cx + (mx || rx), cy + (mx || ry), (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const nx = (dx * cs + dy * sn) / rx, ny = (dy * cs - dx * sn) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      const wx = nx * cs - ny * sn, wy = nx * sn + ny * cs;
      let v = light(wx, wy, Math.sqrt(1 - d));
      if (d > 0.62 && wx * 0.6 + wy * 0.75 > 0.68) v += 0.11;
      if (m.s) {
        const h = (wx + 0.4) * (wx + 0.4) + (wy + 0.46) * (wy + 0.46);
        if (h < 0.08) v += m.s * (1 - h / 0.08);
      }
      return sh(m, v, x, y);
    });
  }
  function inPoly(p, sx, sy) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, m, bias) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const w = e - a || 1, h = f - b || 1;
    area(a, b, e, f, (lx, ly, x, y) => inPoly(p, lx, ly) ? sh(m, 0.92 - 0.38 * (lx - a) / w - 0.44 * (ly - b) / h + (bias || 0), x, y) : 0);
  }
  function box(x0, y0, w, h, m, rad) {
    const q = rad || 0, x1 = x0 + w, y1 = y0 + h;
    area(x0, y0, x1, y1, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) return 0;
      const dx = Math.max(x0 + q - lx, lx - (x1 - q), 0), dy = Math.max(y0 + q - ly, ly - (y1 - q), 0);
      if (dx * dx + dy * dy > q * q) return 0;
      const u = (lx - x0) / w;
      let v = 0.95 - Math.abs(u - 0.28) * 1.05 - (ly - y0) / h * 0.16;
      if (ly - y0 < 0.45) v += 0.18;
      else if (y1 - ly < 0.45) v -= 0.14;
      return sh(m, v, x, y);
    });
  }
  // 太さが変わる曲線（管・腕・尾）
  function curve(p, r0, r1, m) {
    const n = p.length - 1, big = Math.max(r0, r1) + 0.5;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const ya = Math.max(0, Math.floor((b - big) * Z)), yb = Math.min(size - 1, Math.ceil((f + big) * Z));
    const xa = Math.max(0, Math.floor((a - big) * Z)), xb = Math.min(size - 1, Math.ceil((e + big) * Z));
    for (let y = ya; y <= yb; y++) KB.fill(-1, y * size + xa, y * size + xb + 1);
    for (let i = 0; i < n; i++) {
      const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
      const L2 = dx * dx + dy * dy || 1;
      const sr = Math.max(r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n);
      const u0 = Math.max(1, Math.floor((Math.min(ax, ax + dx) - sr) * Z)), u1 = Math.min(size - 2, Math.ceil((Math.max(ax, ax + dx) + sr) * Z));
      const v0 = Math.max(1, Math.floor((Math.min(ay, ay + dy) - sr) * Z)), v1 = Math.min(size - 2, Math.ceil((Math.max(ay, ay + dy) + sr) * Z));
      grow(u0, v0, u1, v1);
      for (let y = v0; y <= v1; y++) {
        const ly = (y + 0.5) / Z;
        for (let x = u0; x <= u1; x++) {
          const lx = (x + 0.5) / Z;
          let t = ((lx - ax) * dx + (ly - ay) * dy) / L2;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = lx - ax - dx * t, ey = ly - ay - dy * t;
          const rad = r0 + (r1 - r0) * (i + t) / n, d2 = ex * ex + ey * ey;
          if (d2 >= rad * rad) continue;
          const k = 1 - Math.sqrt(d2) / rad, id = y * size + x;
          if (k <= KB[id]) continue;
          KB[id] = k;
          const nx = ex / rad, ny = ey / rad;
          T[id] = sh(m, light(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))), x, y);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, m) { curve([[x0, y0], [x1, y1]], r0, r1, m); }
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function pset(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    T[y * size + x] = c;
    grow(x, y, x, y);
  }
  // wは画素数
  function line(x0, y0, x1, y1, c, w) {
    const k = col(c), s = w || 1;
    const X0 = x0 * Z - (s - 1) / 2, Y0 = y0 * Z - (s - 1) / 2, X1 = x1 * Z - (s - 1) / 2, Y1 = y1 * Z - (s - 1) / 2;
    const n = Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))) || 1;
    for (let i = 0; i <= n; i++) {
      const x = R(X0 + (X1 - X0) * i / n), y = R(Y0 + (Y1 - Y0) * i / n);
      for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) pset(x + a, y + b, k);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function dot(x, y, c, w) { line(x, y, x, y, c, w || 2); }
  function spark(x, y, r, c) {
    const X = R(x * Z), Y = R(y * Z), k = col(c), h = col("#ffffff");
    pset(X, Y, h);
    for (let i = 1; i <= r; i++) {
      const q = i <= r / 2 ? h : k;
      pset(X - i, Y, q); pset(X + i, Y, q); pset(X, Y - i, q); pset(X, Y + i, q);
    }
    pset(X - 1, Y - 1, k); pset(X + 1, Y - 1, k); pset(X - 1, Y + 1, k); pset(X + 1, Y + 1, k);
  }
  function ink(c) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | (R(b * 0.26 + 26) << 16) | (R(g * 0.22 + 11) << 8) | R(r * 0.26 + 19)) >>> 0;
  }
  // 部品を輪郭線つきで重ねる。edge未指定は隣の色を暗くした線、0は線なし
  function layer(fn, edge) {
    const base = T;
    T = tmp; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    T = base;
    if (bx1 < 0) return;
    const xa = Math.max(0, bx0 - 1), xb = Math.min(size - 1, bx1 + 1);
    const ya = Math.max(0, by0 - 1), yb = Math.min(size - 1, by1 + 1);
    if (edge !== 0) {
      const e = edge ? col(edge) : 0;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (tmp[i]) continue;
          const n = (x > 0 && tmp[i - 1]) || (x < size - 1 && tmp[i + 1]) || (y > 0 && tmp[i - size]) || (y < size - 1 && tmp[i + size]);
          if (n) base[i] = e || ink(n);
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (tmp[i]) { base[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  // 動かない部品は初期化時に一度だけ描いて使い回す
  function sprite(fn) {
    const buf = new Uint32Array(size * size), prev = T;
    T = buf;
    fn();
    T = prev;
    let n = 0;
    for (let i = 0; i < buf.length; i++) if (buf[i]) n++;
    const id = new Int32Array(n), c = new Uint32Array(n);
    for (let i = 0, k = 0; i < buf.length; i++) if (buf[i]) { id[k] = i; c[k++] = buf[i]; }
    return { id, c, n };
  }
  // dx,dyは設計座標。shiftは行ごとの横ずれ(画素)
  function put(s, dx, dy, shift) {
    const ox = R((dx || 0) * Z), oy = R((dy || 0) * Z), off = oy * size + ox, id = s.id, c = s.c;
    for (let k = 0; k < s.n; k++) {
      let j = id[k] + off;
      if (shift) j += shift((id[k] / size) | 0);
      if (j >= 0 && j < T.length) T[j] = c[k];
    }
  }

  const HAIR = M(["#0e0606", "#1e0e0c", "#361a12", "#52281a", "#743a22", "#9c5630", "#c87a44"], 4, 0.09);
  const SKIN = M(["#8a4238", "#a85a4a", "#d4856a", "#efac86", "#fdcca4", "#ffe6c8", "#fff6e8"], 0);
  const GOLD = M(["#4e2408", "#8a4a14", "#c07a1c", "#eaa92a", "#ffd54a", "#fff3a8", "#ffffff"], 5, 0.05, 0.3);
  const SHIRT = M(["#0e3a4a", "#1c6a7a", "#2a92a0", "#44b8c0", "#80dcd8", "#c4f4ec"], 3, 0.06);

  const torso = sprite(() => {
    layer(() => area(15, 55, 53, 64, (x, y, X, Y) => {
      const nx = (x - 34) / 19, ny = (y - 65) / 10, d = nx * nx + ny * ny;
      if (d > 1 || y >= 63.2) return 0;
      return sh(SHIRT, light(nx, ny, Math.sqrt(1 - d)) + 0.06, X, Y);
    }));
    layer(() => box(30, 49, 9, 8, SKIN));
    path(bez([28.6, 56], [34.5, 61], [40.4, 56], 16), "#c4f4ec", 2);
    path(bez([28.6, 57], [34.5, 62], [40.4, 57], 16), "#1c6a7a", 1);
  });
  const curls = [];
  for (let i = 0; i < 120; i++) {
    const a = hash(i + 2) * TAU, d = Math.sqrt(hash(i + 280)) * 0.95;
    curls.push([Math.cos(a) * d, Math.sin(a) * d, hash(i + 500) * TAU]);
  }
  function curl(x, y, r, a0, hi, lo) {
    const pts = [], under = [];
    for (let k = 0; k <= 6; k++) {
      const a = a0 + k * 0.62, q = r * (1 - k * 0.06);
      pts.push([x + Math.cos(a) * q, y + Math.sin(a) * q]);
      under.push([x + Math.cos(a) * q + 0.4, y + Math.sin(a) * q + 0.45]);
    }
    path(under, lo, 1);
    path(pts, hi, 1);
  }
  const comb = sprite(() => {
    const kx = 34, ky = 34;
    layer(() => { for (let i = 0; i < 6; i++) seg(kx - 6 + i * 2.6, ky - 1 + i * 1.5, kx - 10 + i * 2.6, ky + 5 + i * 1.5, 0.85, 0.5, GOLD); });
    layer(() => curve([[kx - 7, ky - 3], [kx + 9, ky + 6]], 2.4, 2.4, GOLD));
    line(kx - 6, ky - 3.6, kx + 7.6, ky + 4, "#fff3a8", 1);
    for (let i = 0; i < 4; i++) dot(kx - 3 + i * 3, ky - 1 + i * 1.7, "#c07a1c", 2);
  });

  function scene(f, p) {
    const b = Math.sin(p * 2) * Math.exp(-((f % 24) / 14));
    const sq = b * 0.12, cy = 28 + sq * 14, rx = 21.8 * (1 + sq), ry = 21 * (1 - sq);
    put(torso);
    layer(() => {
      for (let i = 0; i < 20; i++) {
        const a = i * TAU / 20 + 0.1;
        ell(34 + Math.cos(a) * rx * 0.87, cy + Math.sin(a) * ry * 0.87, 5.6, 5.6, HAIR);
      }
      area(34 - rx, cy - ry, 34 + rx, cy + ry, (x, y, X, Y) => {
        const nx = (x - 34) / (rx * 0.95), ny = (y - cy) / (ry * 0.95), d = nx * nx + ny * ny;
        if (d >= 1) return 0;
        return sh(HAIR, light(nx * 0.9, ny * 0.9, Math.sqrt(1 - d * 0.81)) * 0.92, X, Y);
      });
    });
    // 巻き毛の模様
    for (const c of curls) {
      const lit = c[0] + c[1];
      curl(34 + c[0] * rx, cy + c[1] * ry, 1.5, c[2], lit < -0.55 ? "#c87a44" : lit < 0.25 ? "#9c5630" : "#743a22", "#1e0e0c");
    }
    // 顔
    const fy = 41 + sq * 8;
    layer(() => { ell(21, fy + 1, 3, 4, SKIN); ell(47, fy + 1, 3, 4, SKIN); });
    path(bez([21.6, fy - 0.8], [19.6, fy + 0.8], [21.2, fy + 3], 8), "#a85a4a", 1);
    path(bez([46.4, fy - 0.8], [48.4, fy + 0.8], [46.8, fy + 3], 8), "#a85a4a", 1);
    layer(() => ell(34, fy, 13, 13, SKIN));
    layer(() => {
      for (let i = 0; i < 6; i++) ell(23.5 + i * 4.2, fy - 11 + (i === 0 || i === 5 ? 2 : 0), 3.8, 3.4, HAIR);
    }, "#1e0e0c");
    for (let i = 0; i < 6; i++) curl(23.5 + i * 4.2, fy - 11.4 + (i === 0 || i === 5 ? 2 : 0), 1.7, i * 1.3, "#9c5630", "#1e0e0c");
    const blink = (f + 12) % 24 < 3;
    for (const x of [29.2, 39]) {
      if (blink) path(bez([x - 1.8, fy + 0.6], [x, fy + 2.2], [x + 1.8, fy + 0.6], 8), "#251728", 2);
      else {
        layer(() => ell(x, fy + 1, 1.7, 2.3, "#251728"), 0);
        dot(x - 0.5, fy + 0.1, "#ffffff", 3); dot(x + 0.6, fy + 2.2, "#8a6a90", 1);
      }
      path(bez([x - 2.4, fy - 2.8], [x, fy - 4.6], [x + 2.4, fy - 2.8], 8), "#52281a", 2);
    }
    path([[33.6, fy + 3.4], [34.6, fy + 4.4], [33.8, fy + 4.8]], "#d4856a", 1);
    layer(() => area(30.5, fy + 6.2, 38, fy + 10, (x, y) => {
      const nx = (x - 34) / 3.3, ny = (y - fy - 6.4) / 3.2;
      if (nx * nx + ny * ny > 1 || y < fy + 6.4) return 0;
      return col(y > fy + 8.2 && Math.abs(nx) < 0.55 ? "#f4524a" : "#8a1a28");
    }), "#6e1020");
    for (const x of [25, 43]) {
      area(x - 2.4, fy + 3.4, x + 2.4, fy + 6, (lx, ly, X, Y) => {
        const d = Math.hypot((lx - x) / 2.3, (ly - fy - 4.8) / 1.3);
        if (d > 1 || (d > 0.6 && (X + Y) % 2)) return 0;
        return col("#ff8a72");
      });
    }
    put(comb, rx * 0.52, cy - ry * 0.72 - 34);
    if (f % 24 < 10) spark(9, 12, 5, "#ffd54a");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    T = fb;
    fb.fill(0);
    scene(f, f / N * TAU);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return afro_hair_hi;
},
function(){
const chinese_ring_puzzle_hi = (() => {
  // 知恵の輪　12fps・48コマ
  // 設計座標は16bit版と同じ0〜68。164pxで画素ごとに陰影と質感を描く
  const size = 164, Z = size / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const fb = new Uint32Array(frameData.data.buffer);
  const tmp = new Uint32Array(size * size);
  const KB = new Float32Array(size * size);
  let T = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const R = Math.round;
  const hash = n => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };

  const NS = new Float32Array(16384), WN = new Float32Array(16384);
  (() => {
    let s = 12345;
    const rnd = () => (s = (Math.imul(s, 1103515245) + 12345) >>> 0) / 4294967296;
    const G = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) G[i] = rnd() - 0.5;
    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 128; x++) {
        const xi = x >> 2, yi = y >> 2, a = (x & 3) / 4, b = (y & 3) / 4;
        const u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b);
        const p = G[(yi & 31) * 32 + (xi & 31)], q = G[(yi & 31) * 32 + ((xi + 1) & 31)];
        const r = G[((yi + 1) & 31) * 32 + (xi & 31)], t = G[((yi + 1) & 31) * 32 + ((xi + 1) & 31)];
        NS[y * 128 + x] = p + (q - p) * u + (r - p) * v + (p - q - r + t) * u * v;
        WN[y * 128 + x] = rnd() - 0.5;
      }
    }
  })();

  const CC = {};
  function col(h) {
    let c = CC[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = CC[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  // 材質: 色の並び(暗→明)を24段に補間。tex 1横木目 2縦木目 3織物 4石肌・粒 5金属 6革 7毛並み
  function M(hs, tex, amp, spec) {
    const src = hs.map(h => parseInt(h.slice(1), 16)), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      const cr = R((a >> 16) + ((b >> 16) - (a >> 16)) * t);
      const cg = R(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t);
      const cb = R((a & 255) + ((b & 255) - (a & 255)) * t);
      r[i] = (0xff000000 | (cb << 16) | (cg << 8) | cr) >>> 0;
    }
    return { r, t: tex || 0, a: amp === undefined ? 0.07 : amp, s: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function sh(m, v, x, y) {
    if (typeof m === "string") return col(m);
    const t = m.t;
    if (t) {
      const i = ((y & 127) << 7) | (x & 127), a = m.a;
      if (t === 1) v += Math.sin(y * 1.3 + NS[(((y >> 1) & 127) << 7) | ((x >> 3) & 127)] * 10) * a + WN[i] * a * 0.6;
      else if (t === 2) v += Math.sin(x * 1.3 + NS[(((y >> 3) & 127) << 7) | ((x >> 1) & 127)] * 10) * a + WN[i] * a * 0.6;
      else if (t === 3) v += (((x + y) & 3) < 2 ? a : -a) * 0.6 + (((x - y) & 3) === 0 ? -a * 0.6 : 0) + WN[i] * a;
      else if (t === 4) v += (NS[i] * 1.4 + WN[i] * 0.8) * a * 2;
      else if (t === 5) v += NS[(((y * 3) & 127) << 7) | ((x >> 2) & 127)] * a * 2.4;
      else if (t === 6) v += NS[i] * a * 1.8 + (WN[i] > 0.42 ? -a * 1.6 : 0);
      else if (t === 7) v += NS[((((x + y) >> 2) & 127) << 7) | (((x - y) * 2) & 127)] * a * 2.4;
      else if (t === 8) {
        const ux = ((x + (((y / 6) | 0) & 1) * 4) & 7) - 3.5, uy = (y % 6) - 2.5;
        const d = ux * ux * 0.55 + uy * uy;
        v += uy > 0 && d > 5 ? -a * 2 : d < 2.5 && uy < 0 ? a * 1.4 : 0;
      }
    }
    v += (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.045;
    const k = (v * 23 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 23 ? 23 : k];
  }
  function light(nx, ny, nz) { return (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.24; }
  function grow(xa, ya, xb, yb) {
    if (xa < bx0) bx0 = xa;
    if (ya < by0) by0 = ya;
    if (xb > bx1) bx1 = xb;
    if (yb > by1) by1 = yb;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(size - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(size - 2, Math.ceil(y1 * Z));
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, ly, x, y);
        if (c) T[y * size + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const cs = Math.cos(rot || 0), sn = Math.sin(rot || 0), mx = rot ? Math.max(rx, ry) : 0;
    area(cx - (mx || rx), cy - (mx || ry), cx + (mx || rx), cy + (mx || ry), (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const nx = (dx * cs + dy * sn) / rx, ny = (dy * cs - dx * sn) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      const wx = nx * cs - ny * sn, wy = nx * sn + ny * cs;
      let v = light(wx, wy, Math.sqrt(1 - d));
      if (d > 0.62 && wx * 0.6 + wy * 0.75 > 0.68) v += 0.11;
      if (m.s) {
        const h = (wx + 0.4) * (wx + 0.4) + (wy + 0.46) * (wy + 0.46);
        if (h < 0.08) v += m.s * (1 - h / 0.08);
      }
      return sh(m, v, x, y);
    });
  }
  function inPoly(p, sx, sy) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, m, bias) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const w = e - a || 1, h = f - b || 1;
    area(a, b, e, f, (lx, ly, x, y) => inPoly(p, lx, ly) ? sh(m, 0.92 - 0.38 * (lx - a) / w - 0.44 * (ly - b) / h + (bias || 0), x, y) : 0);
  }
  function box(x0, y0, w, h, m, rad) {
    const q = rad || 0, x1 = x0 + w, y1 = y0 + h;
    area(x0, y0, x1, y1, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) return 0;
      const dx = Math.max(x0 + q - lx, lx - (x1 - q), 0), dy = Math.max(y0 + q - ly, ly - (y1 - q), 0);
      if (dx * dx + dy * dy > q * q) return 0;
      const u = (lx - x0) / w;
      let v = 0.95 - Math.abs(u - 0.28) * 1.05 - (ly - y0) / h * 0.16;
      if (ly - y0 < 0.45) v += 0.18;
      else if (y1 - ly < 0.45) v -= 0.14;
      return sh(m, v, x, y);
    });
  }
  // 太さが変わる曲線（管・腕・尾）
  function curve(p, r0, r1, m) {
    const n = p.length - 1, big = Math.max(r0, r1) + 0.5;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const ya = Math.max(0, Math.floor((b - big) * Z)), yb = Math.min(size - 1, Math.ceil((f + big) * Z));
    const xa = Math.max(0, Math.floor((a - big) * Z)), xb = Math.min(size - 1, Math.ceil((e + big) * Z));
    for (let y = ya; y <= yb; y++) KB.fill(-1, y * size + xa, y * size + xb + 1);
    for (let i = 0; i < n; i++) {
      const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
      const L2 = dx * dx + dy * dy || 1;
      const sr = Math.max(r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n);
      const u0 = Math.max(1, Math.floor((Math.min(ax, ax + dx) - sr) * Z)), u1 = Math.min(size - 2, Math.ceil((Math.max(ax, ax + dx) + sr) * Z));
      const v0 = Math.max(1, Math.floor((Math.min(ay, ay + dy) - sr) * Z)), v1 = Math.min(size - 2, Math.ceil((Math.max(ay, ay + dy) + sr) * Z));
      grow(u0, v0, u1, v1);
      for (let y = v0; y <= v1; y++) {
        const ly = (y + 0.5) / Z;
        for (let x = u0; x <= u1; x++) {
          const lx = (x + 0.5) / Z;
          let t = ((lx - ax) * dx + (ly - ay) * dy) / L2;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = lx - ax - dx * t, ey = ly - ay - dy * t;
          const rad = r0 + (r1 - r0) * (i + t) / n, d2 = ex * ex + ey * ey;
          if (d2 >= rad * rad) continue;
          const k = 1 - Math.sqrt(d2) / rad, id = y * size + x;
          if (k <= KB[id]) continue;
          KB[id] = k;
          const nx = ex / rad, ny = ey / rad;
          T[id] = sh(m, light(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))), x, y);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, m) { curve([[x0, y0], [x1, y1]], r0, r1, m); }
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function pset(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    T[y * size + x] = c;
    grow(x, y, x, y);
  }
  // wは画素数
  function line(x0, y0, x1, y1, c, w) {
    const k = col(c), s = w || 1;
    const X0 = x0 * Z - (s - 1) / 2, Y0 = y0 * Z - (s - 1) / 2, X1 = x1 * Z - (s - 1) / 2, Y1 = y1 * Z - (s - 1) / 2;
    const n = Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))) || 1;
    for (let i = 0; i <= n; i++) {
      const x = R(X0 + (X1 - X0) * i / n), y = R(Y0 + (Y1 - Y0) * i / n);
      for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) pset(x + a, y + b, k);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function dot(x, y, c, w) { line(x, y, x, y, c, w || 2); }
  function spark(x, y, r, c) {
    const X = R(x * Z), Y = R(y * Z), k = col(c), h = col("#ffffff");
    pset(X, Y, h);
    for (let i = 1; i <= r; i++) {
      const q = i <= r / 2 ? h : k;
      pset(X - i, Y, q); pset(X + i, Y, q); pset(X, Y - i, q); pset(X, Y + i, q);
    }
    pset(X - 1, Y - 1, k); pset(X + 1, Y - 1, k); pset(X - 1, Y + 1, k); pset(X + 1, Y + 1, k);
  }
  function ink(c) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | (R(b * 0.26 + 26) << 16) | (R(g * 0.22 + 11) << 8) | R(r * 0.26 + 19)) >>> 0;
  }
  // 部品を輪郭線つきで重ねる。edge未指定は隣の色を暗くした線、0は線なし
  function layer(fn, edge) {
    const base = T;
    T = tmp; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    T = base;
    if (bx1 < 0) return;
    const xa = Math.max(0, bx0 - 1), xb = Math.min(size - 1, bx1 + 1);
    const ya = Math.max(0, by0 - 1), yb = Math.min(size - 1, by1 + 1);
    if (edge !== 0) {
      const e = edge ? col(edge) : 0;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (tmp[i]) continue;
          const n = (x > 0 && tmp[i - 1]) || (x < size - 1 && tmp[i + 1]) || (y > 0 && tmp[i - size]) || (y < size - 1 && tmp[i + size]);
          if (n) base[i] = e || ink(n);
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (tmp[i]) { base[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  // 動かない部品は初期化時に一度だけ描いて使い回す
  function sprite(fn) {
    const buf = new Uint32Array(size * size), prev = T;
    T = buf;
    fn();
    T = prev;
    let n = 0;
    for (let i = 0; i < buf.length; i++) if (buf[i]) n++;
    const id = new Int32Array(n), c = new Uint32Array(n);
    for (let i = 0, k = 0; i < buf.length; i++) if (buf[i]) { id[k] = i; c[k++] = buf[i]; }
    return { id, c, n };
  }
  // dx,dyは設計座標。shiftは行ごとの横ずれ(画素)
  function put(s, dx, dy, shift) {
    const ox = R((dx || 0) * Z), oy = R((dy || 0) * Z), off = oy * size + ox, id = s.id, c = s.c;
    for (let k = 0; k < s.n; k++) {
      let j = id[k] + off;
      if (shift) j += shift((id[k] / size) | 0);
      if (j >= 0 && j < T.length) T[j] = c[k];
    }
  }

  const SILVER = M(["#222a46", "#3a4464", "#63709a", "#97a6c8", "#cdd8ee", "#ffffff"], 5, 0.07, 0.35);
  const PEWTER = M(["#2e2034", "#4c3a50", "#7a627a", "#ab909c", "#dcc4c0", "#fff4e4"], 5, 0.07, 0.35);

  function piece(cx, cy, ang, dir, m, hi) {
    const cs = Math.cos(ang), sn = Math.sin(ang);
    const tr = q => [cx + q[0] * cs - q[1] * sn, cy + q[0] * sn + q[1] * cs];
    const on = a => [dir * Math.cos(a) * 13, Math.sin(a) * 17];
    const pts = [], shine = [];
    for (let i = 0; i <= 32; i++) {
      const a = 0.55 + i / 32 * (TAU - 1.1);
      pts.push(tr(on(a)));
      shine.push(tr([dir * Math.cos(a) * 14, Math.sin(a) * 18]));
    }
    layer(() => {
      curve(pts, 3.2, 3.2, m);
      for (const [a, s] of [[0.55, 1], [TAU - 0.55, -1]]) {
        curve([tr(on(a)), tr([dir * 5, 8 * s]), tr([dir * 9, 3 * s])], 2.6, 2.4, m);
        const q = tr([dir * 9, 3 * s]);
        ell(q[0], q[1], 3.8, 3.8, m);
      }
    });
    path(shine.slice(dir > 0 ? 14 : 2, dir > 0 ? 23 : 8), hi, 1);
    for (const s of [1, -1]) {
      const q = tr([dir * 9, 3 * s]);
      dot(q[0] - 1.4, q[1] - 1.4, "#ffffff", 3);
      for (let k = 0; k < 12; k++) {
        const a = k * TAU / 12;
        dot(q[0] + Math.cos(a) * 1.8, q[1] + Math.sin(a) * 1.8, k > 2 && k < 9 ? hi : "#3a4464", 1);
      }
    }
  }
  function scene(f, p) {
    const t = f / N;
    const ease = u => u < 0 ? 0 : u > 1 ? 1 : u * u * (3 - 2 * u);
    const twist = ease((t - 0.18) / 0.2) - ease((t - 0.78) / 0.18);
    const sep = ease((t - 0.36) / 0.16) - ease((t - 0.66) / 0.16);
    const wig = t < 0.18 ? 0.12 * Math.sin(t / 0.18 * TAU * 2) : 0;
    const d = 7 + sep * 4, a1 = wig - twist * 0.65, a2 = -wig + twist * 0.65, dy = 3 * twist;
    const A = [34 - d, 33 - dy], B = [34 + d, 35 + dy];
    piece(A[0], A[1], a1, 1, SILVER, "#ffffff");
    piece(B[0], B[1], a2, -1, PEWTER, "#fff4e4");
    if (sep < 0.35) {
      // 銀の輪の一部を手前に重ねて絡ませる
      const cs = Math.cos(a1), sn = Math.sin(a1);
      const pts = [];
      for (let i = 2; i <= 9; i++) {
        const a = 0.55 + i / 32 * (TAU - 1.1);
        pts.push([A[0] + Math.cos(a) * 13 * cs - Math.sin(a) * 17 * sn, A[1] + Math.cos(a) * 13 * sn + Math.sin(a) * 17 * cs]);
      }
      layer(() => curve(pts, 3.2, 3.2, SILVER));
    }
    if (sep > 0.9) { spark(34, 14, f % 8 < 4 ? 7 : 5, "#ffd54a"); spark(34, 54, f % 8 < 4 ? 3 : 5, "#ffd54a"); }
    else if (twist > 0.3 && f % 6 < 3) { spark(34, 9, 3, "#cdd8ee"); spark(34, 59, 3, "#cdd8ee"); }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    T = fb;
    fb.fill(0);
    scene(f, f / N * TAU);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return chinese_ring_puzzle_hi;
},
function(){
const home_beer_server_hi = (() => {
  // 家庭用ビールサーバー　12fps・48コマ
  // 設計座標は16bit版と同じ0〜68。164pxで画素ごとに陰影と質感を描く
  const size = 164, Z = size / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const fb = new Uint32Array(frameData.data.buffer);
  const tmp = new Uint32Array(size * size);
  const KB = new Float32Array(size * size);
  let T = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const R = Math.round;
  const hash = n => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };

  const NS = new Float32Array(16384), WN = new Float32Array(16384);
  (() => {
    let s = 12345;
    const rnd = () => (s = (Math.imul(s, 1103515245) + 12345) >>> 0) / 4294967296;
    const G = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) G[i] = rnd() - 0.5;
    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 128; x++) {
        const xi = x >> 2, yi = y >> 2, a = (x & 3) / 4, b = (y & 3) / 4;
        const u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b);
        const p = G[(yi & 31) * 32 + (xi & 31)], q = G[(yi & 31) * 32 + ((xi + 1) & 31)];
        const r = G[((yi + 1) & 31) * 32 + (xi & 31)], t = G[((yi + 1) & 31) * 32 + ((xi + 1) & 31)];
        NS[y * 128 + x] = p + (q - p) * u + (r - p) * v + (p - q - r + t) * u * v;
        WN[y * 128 + x] = rnd() - 0.5;
      }
    }
  })();

  const CC = {};
  function col(h) {
    let c = CC[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = CC[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  // 材質: 色の並び(暗→明)を24段に補間。tex 1横木目 2縦木目 3織物 4石肌・粒 5金属 6革 7毛並み
  function M(hs, tex, amp, spec) {
    const src = hs.map(h => parseInt(h.slice(1), 16)), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      const cr = R((a >> 16) + ((b >> 16) - (a >> 16)) * t);
      const cg = R(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t);
      const cb = R((a & 255) + ((b & 255) - (a & 255)) * t);
      r[i] = (0xff000000 | (cb << 16) | (cg << 8) | cr) >>> 0;
    }
    return { r, t: tex || 0, a: amp === undefined ? 0.07 : amp, s: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function sh(m, v, x, y) {
    if (typeof m === "string") return col(m);
    const t = m.t;
    if (t) {
      const i = ((y & 127) << 7) | (x & 127), a = m.a;
      if (t === 1) v += Math.sin(y * 1.3 + NS[(((y >> 1) & 127) << 7) | ((x >> 3) & 127)] * 10) * a + WN[i] * a * 0.6;
      else if (t === 2) v += Math.sin(x * 1.3 + NS[(((y >> 3) & 127) << 7) | ((x >> 1) & 127)] * 10) * a + WN[i] * a * 0.6;
      else if (t === 3) v += (((x + y) & 3) < 2 ? a : -a) * 0.6 + (((x - y) & 3) === 0 ? -a * 0.6 : 0) + WN[i] * a;
      else if (t === 4) v += (NS[i] * 1.4 + WN[i] * 0.8) * a * 2;
      else if (t === 5) v += NS[(((y * 3) & 127) << 7) | ((x >> 2) & 127)] * a * 2.4;
      else if (t === 6) v += NS[i] * a * 1.8 + (WN[i] > 0.42 ? -a * 1.6 : 0);
      else if (t === 7) v += NS[((((x + y) >> 2) & 127) << 7) | (((x - y) * 2) & 127)] * a * 2.4;
      else if (t === 8) {
        const ux = ((x + (((y / 6) | 0) & 1) * 4) & 7) - 3.5, uy = (y % 6) - 2.5;
        const d = ux * ux * 0.55 + uy * uy;
        v += uy > 0 && d > 5 ? -a * 2 : d < 2.5 && uy < 0 ? a * 1.4 : 0;
      }
    }
    v += (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.045;
    const k = (v * 23 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 23 ? 23 : k];
  }
  function light(nx, ny, nz) { return (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.24; }
  function grow(xa, ya, xb, yb) {
    if (xa < bx0) bx0 = xa;
    if (ya < by0) by0 = ya;
    if (xb > bx1) bx1 = xb;
    if (yb > by1) by1 = yb;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(size - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(size - 2, Math.ceil(y1 * Z));
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, ly, x, y);
        if (c) T[y * size + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const cs = Math.cos(rot || 0), sn = Math.sin(rot || 0), mx = rot ? Math.max(rx, ry) : 0;
    area(cx - (mx || rx), cy - (mx || ry), cx + (mx || rx), cy + (mx || ry), (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const nx = (dx * cs + dy * sn) / rx, ny = (dy * cs - dx * sn) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      const wx = nx * cs - ny * sn, wy = nx * sn + ny * cs;
      let v = light(wx, wy, Math.sqrt(1 - d));
      if (d > 0.62 && wx * 0.6 + wy * 0.75 > 0.68) v += 0.11;
      if (m.s) {
        const h = (wx + 0.4) * (wx + 0.4) + (wy + 0.46) * (wy + 0.46);
        if (h < 0.08) v += m.s * (1 - h / 0.08);
      }
      return sh(m, v, x, y);
    });
  }
  function inPoly(p, sx, sy) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, m, bias) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const w = e - a || 1, h = f - b || 1;
    area(a, b, e, f, (lx, ly, x, y) => inPoly(p, lx, ly) ? sh(m, 0.92 - 0.38 * (lx - a) / w - 0.44 * (ly - b) / h + (bias || 0), x, y) : 0);
  }
  function box(x0, y0, w, h, m, rad) {
    const q = rad || 0, x1 = x0 + w, y1 = y0 + h;
    area(x0, y0, x1, y1, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) return 0;
      const dx = Math.max(x0 + q - lx, lx - (x1 - q), 0), dy = Math.max(y0 + q - ly, ly - (y1 - q), 0);
      if (dx * dx + dy * dy > q * q) return 0;
      const u = (lx - x0) / w;
      let v = 0.95 - Math.abs(u - 0.28) * 1.05 - (ly - y0) / h * 0.16;
      if (ly - y0 < 0.45) v += 0.18;
      else if (y1 - ly < 0.45) v -= 0.14;
      return sh(m, v, x, y);
    });
  }
  // 太さが変わる曲線（管・腕・尾）
  function curve(p, r0, r1, m) {
    const n = p.length - 1, big = Math.max(r0, r1) + 0.5;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const ya = Math.max(0, Math.floor((b - big) * Z)), yb = Math.min(size - 1, Math.ceil((f + big) * Z));
    const xa = Math.max(0, Math.floor((a - big) * Z)), xb = Math.min(size - 1, Math.ceil((e + big) * Z));
    for (let y = ya; y <= yb; y++) KB.fill(-1, y * size + xa, y * size + xb + 1);
    for (let i = 0; i < n; i++) {
      const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
      const L2 = dx * dx + dy * dy || 1;
      const sr = Math.max(r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n);
      const u0 = Math.max(1, Math.floor((Math.min(ax, ax + dx) - sr) * Z)), u1 = Math.min(size - 2, Math.ceil((Math.max(ax, ax + dx) + sr) * Z));
      const v0 = Math.max(1, Math.floor((Math.min(ay, ay + dy) - sr) * Z)), v1 = Math.min(size - 2, Math.ceil((Math.max(ay, ay + dy) + sr) * Z));
      grow(u0, v0, u1, v1);
      for (let y = v0; y <= v1; y++) {
        const ly = (y + 0.5) / Z;
        for (let x = u0; x <= u1; x++) {
          const lx = (x + 0.5) / Z;
          let t = ((lx - ax) * dx + (ly - ay) * dy) / L2;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = lx - ax - dx * t, ey = ly - ay - dy * t;
          const rad = r0 + (r1 - r0) * (i + t) / n, d2 = ex * ex + ey * ey;
          if (d2 >= rad * rad) continue;
          const k = 1 - Math.sqrt(d2) / rad, id = y * size + x;
          if (k <= KB[id]) continue;
          KB[id] = k;
          const nx = ex / rad, ny = ey / rad;
          T[id] = sh(m, light(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))), x, y);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, m) { curve([[x0, y0], [x1, y1]], r0, r1, m); }
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function pset(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    T[y * size + x] = c;
    grow(x, y, x, y);
  }
  // wは画素数
  function line(x0, y0, x1, y1, c, w) {
    const k = col(c), s = w || 1;
    const X0 = x0 * Z - (s - 1) / 2, Y0 = y0 * Z - (s - 1) / 2, X1 = x1 * Z - (s - 1) / 2, Y1 = y1 * Z - (s - 1) / 2;
    const n = Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))) || 1;
    for (let i = 0; i <= n; i++) {
      const x = R(X0 + (X1 - X0) * i / n), y = R(Y0 + (Y1 - Y0) * i / n);
      for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) pset(x + a, y + b, k);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function dot(x, y, c, w) { line(x, y, x, y, c, w || 2); }
  function spark(x, y, r, c) {
    const X = R(x * Z), Y = R(y * Z), k = col(c), h = col("#ffffff");
    pset(X, Y, h);
    for (let i = 1; i <= r; i++) {
      const q = i <= r / 2 ? h : k;
      pset(X - i, Y, q); pset(X + i, Y, q); pset(X, Y - i, q); pset(X, Y + i, q);
    }
    pset(X - 1, Y - 1, k); pset(X + 1, Y - 1, k); pset(X - 1, Y + 1, k); pset(X + 1, Y + 1, k);
  }
  function ink(c) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | (R(b * 0.26 + 26) << 16) | (R(g * 0.22 + 11) << 8) | R(r * 0.26 + 19)) >>> 0;
  }
  // 部品を輪郭線つきで重ねる。edge未指定は隣の色を暗くした線、0は線なし
  function layer(fn, edge) {
    const base = T;
    T = tmp; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    T = base;
    if (bx1 < 0) return;
    const xa = Math.max(0, bx0 - 1), xb = Math.min(size - 1, bx1 + 1);
    const ya = Math.max(0, by0 - 1), yb = Math.min(size - 1, by1 + 1);
    if (edge !== 0) {
      const e = edge ? col(edge) : 0;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (tmp[i]) continue;
          const n = (x > 0 && tmp[i - 1]) || (x < size - 1 && tmp[i + 1]) || (y > 0 && tmp[i - size]) || (y < size - 1 && tmp[i + size]);
          if (n) base[i] = e || ink(n);
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (tmp[i]) { base[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  // 動かない部品は初期化時に一度だけ描いて使い回す
  function sprite(fn) {
    const buf = new Uint32Array(size * size), prev = T;
    T = buf;
    fn();
    T = prev;
    let n = 0;
    for (let i = 0; i < buf.length; i++) if (buf[i]) n++;
    const id = new Int32Array(n), c = new Uint32Array(n);
    for (let i = 0, k = 0; i < buf.length; i++) if (buf[i]) { id[k] = i; c[k++] = buf[i]; }
    return { id, c, n };
  }
  // dx,dyは設計座標。shiftは行ごとの横ずれ(画素)
  function put(s, dx, dy, shift) {
    const ox = R((dx || 0) * Z), oy = R((dy || 0) * Z), off = oy * size + ox, id = s.id, c = s.c;
    for (let k = 0; k < s.n; k++) {
      let j = id[k] + off;
      if (shift) j += shift((id[k] / size) | 0);
      if (j >= 0 && j < T.length) T[j] = c[k];
    }
  }

  const STEEL = M(["#1c2136", "#3a4258", "#596582", "#8290ac", "#b4c0d6", "#e6eefa", "#ffffff"], 5, 0.08, 0.3);
  const GOLD = M(["#4e2408", "#8a4a14", "#c07a1c", "#eaa92a", "#ffd54a", "#fff3a8"], 5, 0.06, 0.3);
  const DARK = M(["#0a0810", "#14101c", "#251c30", "#382c48", "#50426a", "#8676a8"], 0, 0, 0.2);
  const GLOSS = M(["#05040a", "#0c0a14", "#181424", "#282236", "#433a58", "#8c84ac", "#dadfee"], 0);
  const BEER = M(["#6a3404", "#9a5208", "#cc7a0c", "#eea418", "#ffc830", "#ffe878", "#fff8c0"], 4, 0.015);
  const MUG = M(["#6a8cb4", "#8ab0d4", "#9cc0e0", "#c0e0f4", "#d0ecfc", "#f4fdff"]);
  const FOAM = M(["#a8906a", "#c8b48c", "#e8dcc0", "#fff6e0", "#ffffff"], 4, 0.06);

  const machine = sprite(() => {
    layer(() => box(6, 57, 55, 6, DARK, 2));
    line(8, 58, 59, 58, "#8676a8", 1);
    layer(() => box(7, 9, 27, 49, GLOSS, 6));
    layer(() => ell(20, 11, 11, 5, STEEL));
    path(bez([13, 10], [15, 7.6], [22, 7.8], 12), "#ffffff", 2);
    line(10.4, 17, 10.4, 52, "#8c84ac", 2); line(11.8, 16, 11.8, 30, "#dadfee", 1);
    line(31.4, 20, 31.4, 52, "#433a58", 1);
    layer(() => box(16, 26, 13, 15, STEEL, 3));
    layer(() => ell(22.5, 33.5, 4.5, 4.5, GOLD));
    layer(() => ell(22.5, 33.5, 2.8, 2.8, GOLD), "#8a4a14");
    path(bez([20, 33], [20.2, 30.8], [22.4, 30.4], 8), "#ffffff", 2);
    line(14, 54.4, 30, 54.4, "#433a58", 1);
    layer(() => curve([[32, 20], [42, 20], [45, 21.6], [46, 24], [46, 29]], 3.4, 2.4, STEEL));
    line(34, 18.2, 41, 18.2, "#ffffff", 1);
    layer(() => box(43.6, 28, 4.8, 2, STEEL, 0.5));
    // 受け皿
    layer(() => box(35, 58.4, 24, 2.4, STEEL, 0.8));
    for (let x = 38; x < 57; x += 3) line(x, 59, x, 60.4, "#3a4258", 1);
  });
  const handle = sprite(() => {
    layer(() => curve([[55, 39], [59, 39.6], [62, 42], [62.4, 46], [61, 50], [55, 53]], 2.5, 2.5, MUG), "#2b3a66");
    layer(() => box(36, 32, 21, 27, MUG, 3), "#2b3a66");
  });
  const glint = sprite(() => {
    line(38.4, 36, 38.4, 54, "#ffffff", 2); line(40, 37, 40, 43, "#ffffff", 1);
    line(52, 40, 52, 52, "#fff3a8", 1);
    for (const x of [43, 47.6]) line(x, 46, x, 55, "#ffd54a", 1);
    line(37.4, 56.4, 55.4, 56.4, "#8ab0d4", 1);
    line(36.6, 32.4, 56.4, 32.4, "#ffffff", 1);
  });

  function scene(f, p) {
    const t = f / N;
    const fill = t < 0.84 ? t / 0.84 : 1 - (t - 0.84) / 0.16;
    const pour = t < 0.84;
    const level = 50 - 13 * fill;
    put(machine);
    box(17, 46.6, 3, 2.2, pour ? M(["#2b79c4", "#8ef0ff", "#e8feff"]) : M(["#14305a", "#2b79c4", "#4eb4e4"]));
    box(23, 46.6, 3, 2.2, RED_LAMP);
    const lv = pour ? 3 : -2;
    layer(() => seg(40, 18, 40 + lv, 8, 1.6, 1.6, STEEL));
    layer(() => ell(40 + lv, 8, 3, 4, DARK));
    dot(39 + lv, 6.4, "#dadfee", 2);
    put(handle);
    area(39, level, 54.4, 56, (x, y, X, Y) => {
      if (x < 39 || x >= 54.4 || y < level || y >= 55.8) return 0;
      const u = (x - 39) / 15.4;
      return sh(BEER, 0.9 - Math.abs(u - 0.3) * 0.85 - (y - level) / 70, X, Y);
    });
    put(glint);
    for (let i = 0; i < 14; i++) {
      const u = (f / 24 + hash(i + 4)) % 1;
      const y = 54 - u * (54 - level);
      if (y > level + 1) dot(40.5 + hash(i) * 12, y, "#fff6c0", i % 4 === 0 ? 2 : 1);
    }
    if (pour) {
      area(44.6, 30, 47.6, level, (x, y, X, Y) => {
        if (x < 44.6 || x >= 47.4 || y < 30 || y >= level) return 0;
        const u = (x - 44.6) / 2.8;
        return sh(BEER, 0.8 - u * 0.4 + (Math.sin(y * 1.9 - f * TAU / 6 + x) > 0.6 ? 0.2 : 0), X, Y);
      });
    }
    // 泡
    const foam = 0.35 + 0.65 * fill;
    layer(() => {
      for (let i = 0; i < 5; i++) {
        const w = Math.sin(p * 3 + i * 2) * 0.5;
        ell(40 + i * 3.3, level - 1 - (i % 2) * 2 * foam + w, 3.4, 2 + 2.4 * foam, FOAM);
      }
      box(39, level - 1.2, 15.4, 2.4, FOAM);
    }, "#8a6a3c");
    for (let i = 0; i < 16; i++) {
      const x = 39.5 + hash(i + 30) * 14, y = level - 3.6 * foam + hash(i + 50) * 4 * foam;
      dot(x, y, i % 3 ? "#ffffff" : "#e8dcc0", i % 5 === 0 ? 2 : 1);
    }
    if (fill > 0.75) layer(() => ell(55, level + 1, 2.4, 3.4, FOAM), "#8a6a3c");
  }
  const RED_LAMP = M(["#6e1020", "#f4524a", "#ffb4a0"]);

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    T = fb;
    fb.fill(0);
    scene(f, f / N * TAU);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return home_beer_server_hi;
},
function(){
const root_beer_float_hi = (() => {
  // ルートビアフロート　12fps・48コマ
  // 設計座標は16bit版と同じ0〜68。164pxで画素ごとに陰影と質感を描く
  const size = 164, Z = size / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const fb = new Uint32Array(frameData.data.buffer);
  const tmp = new Uint32Array(size * size);
  const KB = new Float32Array(size * size);
  let T = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const R = Math.round;
  const hash = n => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };

  const NS = new Float32Array(16384), WN = new Float32Array(16384);
  (() => {
    let s = 12345;
    const rnd = () => (s = (Math.imul(s, 1103515245) + 12345) >>> 0) / 4294967296;
    const G = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) G[i] = rnd() - 0.5;
    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 128; x++) {
        const xi = x >> 2, yi = y >> 2, a = (x & 3) / 4, b = (y & 3) / 4;
        const u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b);
        const p = G[(yi & 31) * 32 + (xi & 31)], q = G[(yi & 31) * 32 + ((xi + 1) & 31)];
        const r = G[((yi + 1) & 31) * 32 + (xi & 31)], t = G[((yi + 1) & 31) * 32 + ((xi + 1) & 31)];
        NS[y * 128 + x] = p + (q - p) * u + (r - p) * v + (p - q - r + t) * u * v;
        WN[y * 128 + x] = rnd() - 0.5;
      }
    }
  })();

  const CC = {};
  function col(h) {
    let c = CC[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = CC[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  // 材質: 色の並び(暗→明)を24段に補間。tex 1横木目 2縦木目 3織物 4石肌・粒 5金属 6革 7毛並み
  function M(hs, tex, amp, spec) {
    const src = hs.map(h => parseInt(h.slice(1), 16)), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      const cr = R((a >> 16) + ((b >> 16) - (a >> 16)) * t);
      const cg = R(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t);
      const cb = R((a & 255) + ((b & 255) - (a & 255)) * t);
      r[i] = (0xff000000 | (cb << 16) | (cg << 8) | cr) >>> 0;
    }
    return { r, t: tex || 0, a: amp === undefined ? 0.07 : amp, s: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function sh(m, v, x, y) {
    if (typeof m === "string") return col(m);
    const t = m.t;
    if (t) {
      const i = ((y & 127) << 7) | (x & 127), a = m.a;
      if (t === 1) v += Math.sin(y * 1.3 + NS[(((y >> 1) & 127) << 7) | ((x >> 3) & 127)] * 10) * a + WN[i] * a * 0.6;
      else if (t === 2) v += Math.sin(x * 1.3 + NS[(((y >> 3) & 127) << 7) | ((x >> 1) & 127)] * 10) * a + WN[i] * a * 0.6;
      else if (t === 3) v += (((x + y) & 3) < 2 ? a : -a) * 0.6 + (((x - y) & 3) === 0 ? -a * 0.6 : 0) + WN[i] * a;
      else if (t === 4) v += (NS[i] * 1.4 + WN[i] * 0.8) * a * 2;
      else if (t === 5) v += NS[(((y * 3) & 127) << 7) | ((x >> 2) & 127)] * a * 2.4;
      else if (t === 6) v += NS[i] * a * 1.8 + (WN[i] > 0.42 ? -a * 1.6 : 0);
      else if (t === 7) v += NS[((((x + y) >> 2) & 127) << 7) | (((x - y) * 2) & 127)] * a * 2.4;
      else if (t === 8) {
        const ux = ((x + (((y / 6) | 0) & 1) * 4) & 7) - 3.5, uy = (y % 6) - 2.5;
        const d = ux * ux * 0.55 + uy * uy;
        v += uy > 0 && d > 5 ? -a * 2 : d < 2.5 && uy < 0 ? a * 1.4 : 0;
      }
    }
    v += (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.045;
    const k = (v * 23 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 23 ? 23 : k];
  }
  function light(nx, ny, nz) { return (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.24; }
  function grow(xa, ya, xb, yb) {
    if (xa < bx0) bx0 = xa;
    if (ya < by0) by0 = ya;
    if (xb > bx1) bx1 = xb;
    if (yb > by1) by1 = yb;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(size - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(size - 2, Math.ceil(y1 * Z));
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, ly, x, y);
        if (c) T[y * size + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const cs = Math.cos(rot || 0), sn = Math.sin(rot || 0), mx = rot ? Math.max(rx, ry) : 0;
    area(cx - (mx || rx), cy - (mx || ry), cx + (mx || rx), cy + (mx || ry), (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const nx = (dx * cs + dy * sn) / rx, ny = (dy * cs - dx * sn) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      const wx = nx * cs - ny * sn, wy = nx * sn + ny * cs;
      let v = light(wx, wy, Math.sqrt(1 - d));
      if (d > 0.62 && wx * 0.6 + wy * 0.75 > 0.68) v += 0.11;
      if (m.s) {
        const h = (wx + 0.4) * (wx + 0.4) + (wy + 0.46) * (wy + 0.46);
        if (h < 0.08) v += m.s * (1 - h / 0.08);
      }
      return sh(m, v, x, y);
    });
  }
  function inPoly(p, sx, sy) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, m, bias) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const w = e - a || 1, h = f - b || 1;
    area(a, b, e, f, (lx, ly, x, y) => inPoly(p, lx, ly) ? sh(m, 0.92 - 0.38 * (lx - a) / w - 0.44 * (ly - b) / h + (bias || 0), x, y) : 0);
  }
  function box(x0, y0, w, h, m, rad) {
    const q = rad || 0, x1 = x0 + w, y1 = y0 + h;
    area(x0, y0, x1, y1, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) return 0;
      const dx = Math.max(x0 + q - lx, lx - (x1 - q), 0), dy = Math.max(y0 + q - ly, ly - (y1 - q), 0);
      if (dx * dx + dy * dy > q * q) return 0;
      const u = (lx - x0) / w;
      let v = 0.95 - Math.abs(u - 0.28) * 1.05 - (ly - y0) / h * 0.16;
      if (ly - y0 < 0.45) v += 0.18;
      else if (y1 - ly < 0.45) v -= 0.14;
      return sh(m, v, x, y);
    });
  }
  // 太さが変わる曲線（管・腕・尾）
  function curve(p, r0, r1, m) {
    const n = p.length - 1, big = Math.max(r0, r1) + 0.5;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const ya = Math.max(0, Math.floor((b - big) * Z)), yb = Math.min(size - 1, Math.ceil((f + big) * Z));
    const xa = Math.max(0, Math.floor((a - big) * Z)), xb = Math.min(size - 1, Math.ceil((e + big) * Z));
    for (let y = ya; y <= yb; y++) KB.fill(-1, y * size + xa, y * size + xb + 1);
    for (let i = 0; i < n; i++) {
      const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
      const L2 = dx * dx + dy * dy || 1;
      const sr = Math.max(r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n);
      const u0 = Math.max(1, Math.floor((Math.min(ax, ax + dx) - sr) * Z)), u1 = Math.min(size - 2, Math.ceil((Math.max(ax, ax + dx) + sr) * Z));
      const v0 = Math.max(1, Math.floor((Math.min(ay, ay + dy) - sr) * Z)), v1 = Math.min(size - 2, Math.ceil((Math.max(ay, ay + dy) + sr) * Z));
      grow(u0, v0, u1, v1);
      for (let y = v0; y <= v1; y++) {
        const ly = (y + 0.5) / Z;
        for (let x = u0; x <= u1; x++) {
          const lx = (x + 0.5) / Z;
          let t = ((lx - ax) * dx + (ly - ay) * dy) / L2;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = lx - ax - dx * t, ey = ly - ay - dy * t;
          const rad = r0 + (r1 - r0) * (i + t) / n, d2 = ex * ex + ey * ey;
          if (d2 >= rad * rad) continue;
          const k = 1 - Math.sqrt(d2) / rad, id = y * size + x;
          if (k <= KB[id]) continue;
          KB[id] = k;
          const nx = ex / rad, ny = ey / rad;
          T[id] = sh(m, light(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))), x, y);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, m) { curve([[x0, y0], [x1, y1]], r0, r1, m); }
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function pset(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    T[y * size + x] = c;
    grow(x, y, x, y);
  }
  // wは画素数
  function line(x0, y0, x1, y1, c, w) {
    const k = col(c), s = w || 1;
    const X0 = x0 * Z - (s - 1) / 2, Y0 = y0 * Z - (s - 1) / 2, X1 = x1 * Z - (s - 1) / 2, Y1 = y1 * Z - (s - 1) / 2;
    const n = Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))) || 1;
    for (let i = 0; i <= n; i++) {
      const x = R(X0 + (X1 - X0) * i / n), y = R(Y0 + (Y1 - Y0) * i / n);
      for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) pset(x + a, y + b, k);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function dot(x, y, c, w) { line(x, y, x, y, c, w || 2); }
  function spark(x, y, r, c) {
    const X = R(x * Z), Y = R(y * Z), k = col(c), h = col("#ffffff");
    pset(X, Y, h);
    for (let i = 1; i <= r; i++) {
      const q = i <= r / 2 ? h : k;
      pset(X - i, Y, q); pset(X + i, Y, q); pset(X, Y - i, q); pset(X, Y + i, q);
    }
    pset(X - 1, Y - 1, k); pset(X + 1, Y - 1, k); pset(X - 1, Y + 1, k); pset(X + 1, Y + 1, k);
  }
  function ink(c) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | (R(b * 0.26 + 26) << 16) | (R(g * 0.22 + 11) << 8) | R(r * 0.26 + 19)) >>> 0;
  }
  // 部品を輪郭線つきで重ねる。edge未指定は隣の色を暗くした線、0は線なし
  function layer(fn, edge) {
    const base = T;
    T = tmp; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    T = base;
    if (bx1 < 0) return;
    const xa = Math.max(0, bx0 - 1), xb = Math.min(size - 1, bx1 + 1);
    const ya = Math.max(0, by0 - 1), yb = Math.min(size - 1, by1 + 1);
    if (edge !== 0) {
      const e = edge ? col(edge) : 0;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (tmp[i]) continue;
          const n = (x > 0 && tmp[i - 1]) || (x < size - 1 && tmp[i + 1]) || (y > 0 && tmp[i - size]) || (y < size - 1 && tmp[i + size]);
          if (n) base[i] = e || ink(n);
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (tmp[i]) { base[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  // 動かない部品は初期化時に一度だけ描いて使い回す
  function sprite(fn) {
    const buf = new Uint32Array(size * size), prev = T;
    T = buf;
    fn();
    T = prev;
    let n = 0;
    for (let i = 0; i < buf.length; i++) if (buf[i]) n++;
    const id = new Int32Array(n), c = new Uint32Array(n);
    for (let i = 0, k = 0; i < buf.length; i++) if (buf[i]) { id[k] = i; c[k++] = buf[i]; }
    return { id, c, n };
  }
  // dx,dyは設計座標。shiftは行ごとの横ずれ(画素)
  function put(s, dx, dy, shift) {
    const ox = R((dx || 0) * Z), oy = R((dy || 0) * Z), off = oy * size + ox, id = s.id, c = s.c;
    for (let k = 0; k < s.n; k++) {
      let j = id[k] + off;
      if (shift) j += shift((id[k] / size) | 0);
      if (j >= 0 && j < T.length) T[j] = c[k];
    }
  }

  const RED = M(["#4a0a16", "#6e1020", "#a31a2c", "#d42e36", "#f4524a", "#ff8a72", "#ffd0c0"], 0, 0, 0.3);
  const ICE = M(["#4a6c98", "#6a90b8", "#9cc4e0", "#cce8f8", "#e8f8ff", "#ffffff"], 4, 0.05);
  const SODA = M(["#0e0406", "#1e0a0c", "#3a1410", "#5c2416", "#84381c", "#b85c2a", "#e8a060"], 4, 0.015);
  const VANILLA = M(["#a87840", "#c89a5c", "#e8c884", "#fbe4ac", "#fff4d0", "#fffdf0"], 4, 0.055);
  const FOAM = M(["#946238", "#b88458", "#d8ac7c", "#f0d0a4", "#fce8c8", "#fff8ea"], 4, 0.05);

  const straw = sprite(() => {
    layer(() => curve([[37, 40], [43.6, 18], [46, 9.6], [47.6, 7.4], [54, 6]], 2.3, 2.3, RED));
    for (let k = 0; k < 6; k++) {
      const y = 34 - k * 4.8, x = 37 + (40 - y) * 0.29;
      layer(() => poly([[x - 2.2, y + 0.8], [x + 2.2, y - 0.8], [x + 2.6, y + 0.6], [x - 1.8, y + 2.2]], M(["#b8a8c0", "#f4eef8", "#ffffff"])), 0);
    }
  });
  const mug = sprite(() => {
    layer(() => curve([[46, 34], [53, 34.4], [57.4, 37], [59.6, 41], [60, 45], [59, 49], [56, 53], [51, 55], [46, 55]], 4, 4, ICE), "#2b3a66");
    path(bez([50, 36], [58, 37], [57.8, 47], 16), "#ffffff", 2);
    layer(() => box(9, 29, 39, 34, ICE, 5), "#2b3a66");
    layer(() => area(13, 36, 44, 59, (x, y, X, Y) => {
      if (x < 13 || x >= 44 || y < 36 || y >= 58.8) return 0;
      const dx = Math.max(16 - x, x - 41, 0), dy = Math.max(y - 56, 0);
      if (dx * dx + dy * dy > 9) return 0;
      const u = (x - 13) / 31;
      return sh(SODA, 0.92 - Math.abs(u - 0.3) * 1.1 - (y - 36) / 90, X, Y);
    }), "#84381c");
    for (const x of [20, 29, 38]) { line(x, 39, x, 57, "#84381c", 2); line(x + 1, 40, x + 1, 56, "#2a0e0c", 1); line(x - 0.5, 41, x - 0.5, 50, "#b85c2a", 1); }
    line(15, 39, 15, 55, "#ffffff", 2); line(16.6, 41, 16.6, 50, "#e8b080", 1);
    line(10.6, 33, 10.6, 58, "#ffffff", 1); line(12, 60.6, 45, 60.6, "#9cc4e0", 1);
  });
  const frost = sprite(() => {
    for (let i = 0; i < 90; i++) {
      const x = 10 + hash(i + 31) * 36, y = hash(i + 61) < 0.5 ? 57 + hash(i) * 5 : 31 + hash(i) * 30;
      if (x < 17 || x > 42 || y > 58) { dot(x, y, "#ffffff", i % 7 === 0 ? 2 : 1); if (i % 3 === 0) dot(x + 0.5, y + 0.5, "#cce8f8", 1); }
    }
    for (const d of [[11, 46], [45.4, 40], [44, 56], [12, 55]]) {
      layer(() => ell(d[0], d[1], 1, 1.4, ICE), "#6a90b8");
      dot(d[0] - 0.4, d[1] - 0.6, "#ffffff", 1);
    }
  });
  const scoop = sprite(() => {
    layer(() => {
      ell(27, 23, 13, 12, VANILLA);
      for (let i = 0; i < 6; i++) ell(17 + i * 4, 31 + (i % 2), 3.2, 2.8, VANILLA);
    }, "#6e4420");
    for (const s of [[22, 21], [31, 19], [28, 27], [34, 25], [20, 27], [25, 16]]) {
      path(bez([s[0] - 2, s[1] + 0.6], [s[0], s[1] - 1], [s[0] + 2, s[1] + 0.8], 8), "#c89a5c", 1);
      path(bez([s[0] - 1.6, s[1] + 1.4], [s[0], s[1]], [s[0] + 1.8, s[1] + 1.6], 8), "#fffdf0", 1);
    }
    for (let i = 0; i < 16; i++) dot(18 + hash(i + 5) * 18, 15 + hash(i + 25) * 14, "#8a5a2c", 1);
    path(bez([18.4, 19], [19.6, 14], [25, 13], 10), "#ffffff", 2);
  });

  function scene(f, p) {
    put(straw);
    put(mug);
    for (let i = 0; i < 24; i++) {
      const u = (f / (i % 2 ? 24 : 48) + hash(i + 11)) % 1;
      const x = 17 + hash(i + 2) * 25, y = 57 - u * 20;
      dot(x, y, "#e8a868", i % 5 === 0 ? 2 : 1);
      if (i % 3 === 0) dot(x - 0.4, y - 0.5, "#fff0d0", 1);
    }
    put(frost);
    const bob = Math.sin(p);
    put(scoop, 0, bob);
    layer(() => {
      for (let i = 0; i < 8; i++) {
        const g = 0.5 + 0.5 * Math.sin(p * 2 + i * 1.9);
        ell(13 + i * 4.4, 35 - g * 2, 3 + g * 1.6, 2.8 + g * 1.5, FOAM);
      }
    }, "#6e4420");
    layer(() => { ell(11, 40, 2.6, 4 + Math.sin(p), FOAM); ell(32, 40, 2.2, 3 + Math.sin(p + 2), FOAM); }, "#6e4420");
    for (let i = 0; i < 22; i++) {
      const x = 11 + hash(i + 70) * 34, y = 33 + hash(i + 90) * 4 - Math.max(0, Math.sin(p * 2 + i)) * 1.2;
      dot(x, y, "#fff8ea", 2); dot(x + 0.5, y + 0.6, "#b88458", 1);
    }
    for (let i = 0; i < 6; i++) {
      const u = (f / 24 + i / 6) % 1;
      if (u < 0.7) {
        const x = 5 + (i % 3) * 3 + (i > 2 ? 38 : 0), y = 24 - u * 14 + (i % 2) * 3;
        layer(() => ell(x, y, 1, 1, FOAM), "#8a5a2c");
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    T = fb;
    fb.fill(0);
    scene(f, f / N * TAU);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return root_beer_float_hi;
},
function(){
const herbarium_bottle_hi = (() => {
  // ハーバリウム　12fps・48コマ
  // 設計座標は16bit版と同じ0〜68。164pxで画素ごとに陰影と質感を描く
  const size = 164, Z = size / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const fb = new Uint32Array(frameData.data.buffer);
  const tmp = new Uint32Array(size * size);
  const KB = new Float32Array(size * size);
  let T = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const R = Math.round;
  const hash = n => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };

  const NS = new Float32Array(16384), WN = new Float32Array(16384);
  (() => {
    let s = 12345;
    const rnd = () => (s = (Math.imul(s, 1103515245) + 12345) >>> 0) / 4294967296;
    const G = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) G[i] = rnd() - 0.5;
    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 128; x++) {
        const xi = x >> 2, yi = y >> 2, a = (x & 3) / 4, b = (y & 3) / 4;
        const u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b);
        const p = G[(yi & 31) * 32 + (xi & 31)], q = G[(yi & 31) * 32 + ((xi + 1) & 31)];
        const r = G[((yi + 1) & 31) * 32 + (xi & 31)], t = G[((yi + 1) & 31) * 32 + ((xi + 1) & 31)];
        NS[y * 128 + x] = p + (q - p) * u + (r - p) * v + (p - q - r + t) * u * v;
        WN[y * 128 + x] = rnd() - 0.5;
      }
    }
  })();

  const CC = {};
  function col(h) {
    let c = CC[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = CC[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  // 材質: 色の並び(暗→明)を24段に補間。tex 1横木目 2縦木目 3織物 4石肌・粒 5金属 6革 7毛並み
  function M(hs, tex, amp, spec) {
    const src = hs.map(h => parseInt(h.slice(1), 16)), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      const cr = R((a >> 16) + ((b >> 16) - (a >> 16)) * t);
      const cg = R(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t);
      const cb = R((a & 255) + ((b & 255) - (a & 255)) * t);
      r[i] = (0xff000000 | (cb << 16) | (cg << 8) | cr) >>> 0;
    }
    return { r, t: tex || 0, a: amp === undefined ? 0.07 : amp, s: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function sh(m, v, x, y) {
    if (typeof m === "string") return col(m);
    const t = m.t;
    if (t) {
      const i = ((y & 127) << 7) | (x & 127), a = m.a;
      if (t === 1) v += Math.sin(y * 1.3 + NS[(((y >> 1) & 127) << 7) | ((x >> 3) & 127)] * 10) * a + WN[i] * a * 0.6;
      else if (t === 2) v += Math.sin(x * 1.3 + NS[(((y >> 3) & 127) << 7) | ((x >> 1) & 127)] * 10) * a + WN[i] * a * 0.6;
      else if (t === 3) v += (((x + y) & 3) < 2 ? a : -a) * 0.6 + (((x - y) & 3) === 0 ? -a * 0.6 : 0) + WN[i] * a;
      else if (t === 4) v += (NS[i] * 1.4 + WN[i] * 0.8) * a * 2;
      else if (t === 5) v += NS[(((y * 3) & 127) << 7) | ((x >> 2) & 127)] * a * 2.4;
      else if (t === 6) v += NS[i] * a * 1.8 + (WN[i] > 0.42 ? -a * 1.6 : 0);
      else if (t === 7) v += NS[((((x + y) >> 2) & 127) << 7) | (((x - y) * 2) & 127)] * a * 2.4;
      else if (t === 8) {
        const ux = ((x + (((y / 6) | 0) & 1) * 4) & 7) - 3.5, uy = (y % 6) - 2.5;
        const d = ux * ux * 0.55 + uy * uy;
        v += uy > 0 && d > 5 ? -a * 2 : d < 2.5 && uy < 0 ? a * 1.4 : 0;
      }
    }
    v += (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.045;
    const k = (v * 23 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 23 ? 23 : k];
  }
  function light(nx, ny, nz) { return (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.24; }
  function grow(xa, ya, xb, yb) {
    if (xa < bx0) bx0 = xa;
    if (ya < by0) by0 = ya;
    if (xb > bx1) bx1 = xb;
    if (yb > by1) by1 = yb;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(size - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(size - 2, Math.ceil(y1 * Z));
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, ly, x, y);
        if (c) T[y * size + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const cs = Math.cos(rot || 0), sn = Math.sin(rot || 0), mx = rot ? Math.max(rx, ry) : 0;
    area(cx - (mx || rx), cy - (mx || ry), cx + (mx || rx), cy + (mx || ry), (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const nx = (dx * cs + dy * sn) / rx, ny = (dy * cs - dx * sn) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      const wx = nx * cs - ny * sn, wy = nx * sn + ny * cs;
      let v = light(wx, wy, Math.sqrt(1 - d));
      if (d > 0.62 && wx * 0.6 + wy * 0.75 > 0.68) v += 0.11;
      if (m.s) {
        const h = (wx + 0.4) * (wx + 0.4) + (wy + 0.46) * (wy + 0.46);
        if (h < 0.08) v += m.s * (1 - h / 0.08);
      }
      return sh(m, v, x, y);
    });
  }
  function inPoly(p, sx, sy) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, m, bias) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const w = e - a || 1, h = f - b || 1;
    area(a, b, e, f, (lx, ly, x, y) => inPoly(p, lx, ly) ? sh(m, 0.92 - 0.38 * (lx - a) / w - 0.44 * (ly - b) / h + (bias || 0), x, y) : 0);
  }
  function box(x0, y0, w, h, m, rad) {
    const q = rad || 0, x1 = x0 + w, y1 = y0 + h;
    area(x0, y0, x1, y1, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) return 0;
      const dx = Math.max(x0 + q - lx, lx - (x1 - q), 0), dy = Math.max(y0 + q - ly, ly - (y1 - q), 0);
      if (dx * dx + dy * dy > q * q) return 0;
      const u = (lx - x0) / w;
      let v = 0.95 - Math.abs(u - 0.28) * 1.05 - (ly - y0) / h * 0.16;
      if (ly - y0 < 0.45) v += 0.18;
      else if (y1 - ly < 0.45) v -= 0.14;
      return sh(m, v, x, y);
    });
  }
  // 太さが変わる曲線（管・腕・尾）
  function curve(p, r0, r1, m) {
    const n = p.length - 1, big = Math.max(r0, r1) + 0.5;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const ya = Math.max(0, Math.floor((b - big) * Z)), yb = Math.min(size - 1, Math.ceil((f + big) * Z));
    const xa = Math.max(0, Math.floor((a - big) * Z)), xb = Math.min(size - 1, Math.ceil((e + big) * Z));
    for (let y = ya; y <= yb; y++) KB.fill(-1, y * size + xa, y * size + xb + 1);
    for (let i = 0; i < n; i++) {
      const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
      const L2 = dx * dx + dy * dy || 1;
      const sr = Math.max(r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n);
      const u0 = Math.max(1, Math.floor((Math.min(ax, ax + dx) - sr) * Z)), u1 = Math.min(size - 2, Math.ceil((Math.max(ax, ax + dx) + sr) * Z));
      const v0 = Math.max(1, Math.floor((Math.min(ay, ay + dy) - sr) * Z)), v1 = Math.min(size - 2, Math.ceil((Math.max(ay, ay + dy) + sr) * Z));
      grow(u0, v0, u1, v1);
      for (let y = v0; y <= v1; y++) {
        const ly = (y + 0.5) / Z;
        for (let x = u0; x <= u1; x++) {
          const lx = (x + 0.5) / Z;
          let t = ((lx - ax) * dx + (ly - ay) * dy) / L2;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = lx - ax - dx * t, ey = ly - ay - dy * t;
          const rad = r0 + (r1 - r0) * (i + t) / n, d2 = ex * ex + ey * ey;
          if (d2 >= rad * rad) continue;
          const k = 1 - Math.sqrt(d2) / rad, id = y * size + x;
          if (k <= KB[id]) continue;
          KB[id] = k;
          const nx = ex / rad, ny = ey / rad;
          T[id] = sh(m, light(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))), x, y);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, m) { curve([[x0, y0], [x1, y1]], r0, r1, m); }
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function pset(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    T[y * size + x] = c;
    grow(x, y, x, y);
  }
  // wは画素数
  function line(x0, y0, x1, y1, c, w) {
    const k = col(c), s = w || 1;
    const X0 = x0 * Z - (s - 1) / 2, Y0 = y0 * Z - (s - 1) / 2, X1 = x1 * Z - (s - 1) / 2, Y1 = y1 * Z - (s - 1) / 2;
    const n = Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))) || 1;
    for (let i = 0; i <= n; i++) {
      const x = R(X0 + (X1 - X0) * i / n), y = R(Y0 + (Y1 - Y0) * i / n);
      for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) pset(x + a, y + b, k);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function dot(x, y, c, w) { line(x, y, x, y, c, w || 2); }
  function spark(x, y, r, c) {
    const X = R(x * Z), Y = R(y * Z), k = col(c), h = col("#ffffff");
    pset(X, Y, h);
    for (let i = 1; i <= r; i++) {
      const q = i <= r / 2 ? h : k;
      pset(X - i, Y, q); pset(X + i, Y, q); pset(X, Y - i, q); pset(X, Y + i, q);
    }
    pset(X - 1, Y - 1, k); pset(X + 1, Y - 1, k); pset(X - 1, Y + 1, k); pset(X + 1, Y + 1, k);
  }
  function ink(c) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | (R(b * 0.26 + 26) << 16) | (R(g * 0.22 + 11) << 8) | R(r * 0.26 + 19)) >>> 0;
  }
  // 部品を輪郭線つきで重ねる。edge未指定は隣の色を暗くした線、0は線なし
  function layer(fn, edge) {
    const base = T;
    T = tmp; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    T = base;
    if (bx1 < 0) return;
    const xa = Math.max(0, bx0 - 1), xb = Math.min(size - 1, bx1 + 1);
    const ya = Math.max(0, by0 - 1), yb = Math.min(size - 1, by1 + 1);
    if (edge !== 0) {
      const e = edge ? col(edge) : 0;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (tmp[i]) continue;
          const n = (x > 0 && tmp[i - 1]) || (x < size - 1 && tmp[i + 1]) || (y > 0 && tmp[i - size]) || (y < size - 1 && tmp[i + size]);
          if (n) base[i] = e || ink(n);
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (tmp[i]) { base[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  // 動かない部品は初期化時に一度だけ描いて使い回す
  function sprite(fn) {
    const buf = new Uint32Array(size * size), prev = T;
    T = buf;
    fn();
    T = prev;
    let n = 0;
    for (let i = 0; i < buf.length; i++) if (buf[i]) n++;
    const id = new Int32Array(n), c = new Uint32Array(n);
    for (let i = 0, k = 0; i < buf.length; i++) if (buf[i]) { id[k] = i; c[k++] = buf[i]; }
    return { id, c, n };
  }
  // dx,dyは設計座標。shiftは行ごとの横ずれ(画素)
  function put(s, dx, dy, shift) {
    const ox = R((dx || 0) * Z), oy = R((dy || 0) * Z), off = oy * size + ox, id = s.id, c = s.c;
    for (let k = 0; k < s.n; k++) {
      let j = id[k] + off;
      if (shift) j += shift((id[k] / size) | 0);
      if (j >= 0 && j < T.length) T[j] = c[k];
    }
  }

  const GOLD = M(["#4e2408", "#8a4a14", "#c07a1c", "#eaa92a", "#ffd54a", "#fff3a8"], 5, 0.06, 0.3);
  const CORK = M(["#2a140e", "#4a2618", "#6e3b20", "#97562b", "#bd7a3c", "#e0a45c", "#f4c47c"], 6, 0.12);
  const BLUE = M(["#10184a", "#1c2a66", "#2b479c", "#3f70cc", "#62a2ec", "#a8d6ff"], 4, 0.05);
  const ORANGE = M(["#5a1a0c", "#8a2e14", "#c04a18", "#ea7020", "#ff9c32", "#ffc86a", "#ffe8a8"], 4, 0.05);
  const GLASS = M(["#6a90b8", "#8ab0d4", "#c0e0f4", "#d0ecfc", "#f0fbff", "#ffffff"]);
  const OIL = M(["#a87a2c", "#c89a3c", "#e8c468", "#f8e090", "#fff0b4", "#fffbe0"]);
  const LEAFY = M(["#163a22", "#2c5a30", "#478a3c", "#74b450", "#aada74"], 4, 0.06);

  const bottle = sprite(() => {
    layer(() => {
      box(27, 9, 15, 10, GLASS);
      box(19, 16, 31, 47, GLASS, 7);
    }, "#2b3a66");
    area(21, 18, 48, 61, (x, y, X, Y) => {
      const dx = Math.max(26 - x, x - 43, 0), dy = Math.max(23 - y, y - 55.6, 0);
      if (dx * dx + dy * dy > 30) return 0;
      const u = (x - 21) / 27;
      return sh(OIL, 0.95 - Math.abs(u - 0.38) * 0.95 - Math.max(0, y - 52) / 40, X, Y);
    });
    line(23, 18.6, 46, 18.6, "#ffffff", 2);
    line(23, 62, 46, 62, "#8ab0d4", 1);
  });
  const bloom = (m, center, n) => sprite(() => {
    for (let k = 0; k < 5; k++) {
      const a = k * TAU / 5 + n;
      layer(() => ell(34 + Math.cos(a) * 2.7, 34 + Math.sin(a) * 2.7, 2.7, 2.2, m, a), "#5c3a18");
      line(34 + Math.cos(a) * 1.4, 34 + Math.sin(a) * 1.4, 34 + Math.cos(a) * 4, 34 + Math.sin(a) * 4, m === BLUE ? "#a8d6ff" : "#ffc86a", 1);
    }
    layer(() => ell(34, 34, 1.5, 1.5, M([center, center, "#ffffff"])), "#5c3a18");
  });
  const flowers = [[28, 25, BLUE, "#fff3a8", 0], [40, 31, ORANGE, "#6e1020", 1.4], [30, 39, ORANGE, "#6e1020", 2.6], [39, 47, BLUE, "#fff3a8", 4], [27, 52, BLUE, "#fff3a8", 5]]
    .map((q, i) => ({ q, s: bloom(q[2], q[3], i) }));
  const front = sprite(() => {
    line(21.6, 24, 21.6, 53, "#ffffff", 2); line(23.4, 24, 23.4, 34, "#ffffff", 1);
    line(48, 30, 48, 54, "#fff0b4", 2);
    path(bez([21.6, 56], [22.6, 60.6], [28, 61], 10), "#ffffff", 1);
    layer(() => box(25, 8, 19, 4, GOLD, 1));
    for (let x = 27; x < 43; x += 2.4) line(x, 9, x, 11, "#8a4a14", 1);
    layer(() => box(27, 4, 15, 5, CORK, 2));
  });

  function scene(f, p) {
    const t = f / N;
    put(bottle);
    const d = k => 1.6 * Math.sin(p + k);
    const stems = [[30, 59, 28, 22], [34, 60, 40, 28], [38, 58, 30, 36]];
    stems.forEach((s, i) => {
      const c = bez([s[0], s[1]], [(s[0] + s[2]) / 2 + 7 * (i === 1 ? -1 : 1), (s[1] + s[3]) / 2], [s[2] + d(i), s[3]], 10);
      path(c, "#2c5a30", 2);
      for (let k = 2; k < 9; k += 2) {
        const side = k % 4 ? 1 : -1, x = c[k][0] + side * 3, y = c[k][1] - 1;
        layer(() => ell(x, y, 3.1, 1.4, LEAFY, -side * 0.6), "#2c5a30");
        line(c[k][0] + side, c[k][1] - 0.2, x + side * 2, y - 1.3, "#aada74", 1);
      }
    });
    flowers.forEach((w, i) => put(w.s, w.q[0] + d(w.q[4]) - 34, w.q[1] + 1.5 * Math.sin(p + i * 2) - 34));
    for (let i = 0; i < 11; i++) {
      const u = (t + hash(i + 7)) % 1;
      const x = 23 + hash(i) * 22 + Math.sin(u * TAU), y = 58 - u * 38;
      dot(x, y, "#ffffff", i % 3 === 0 ? 2 : 1);
    }
    // 瓶を通る光の帯
    const sx = -18 + t * 66;
    area(21, 19, 48, 61, (x, y, X, Y) => {
      const k = x - sx - y * 0.45;
      if (k < 0 || k >= 3) return 0;
      const c = fb[Y * size + X];
      if (OIL.r.indexOf(c) < 0) return 0;
      return col(k > 0.8 && k < 2.1 ? "#ffffff" : "#fffbe0");
    });
    put(front);
    if (f % 24 < 8) spark(54, 22, 5, "#fff3a8"); else spark(13, 44, 5, "#fff3a8");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    T = fb;
    fb.fill(0);
    scene(f, f / N * TAU);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return herbarium_bottle_hi;
},
function(){
const memorize_sheet_hi = (() => {
  // 暗記ペンと赤シート　12fps・48コマ
  // 設計座標は16bit版と同じ0〜68。164pxで画素ごとに陰影と質感を描く
  const size = 164, Z = size / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const fb = new Uint32Array(frameData.data.buffer);
  const tmp = new Uint32Array(size * size);
  const KB = new Float32Array(size * size);
  let T = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const R = Math.round;
  const hash = n => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };

  const NS = new Float32Array(16384), WN = new Float32Array(16384);
  (() => {
    let s = 12345;
    const rnd = () => (s = (Math.imul(s, 1103515245) + 12345) >>> 0) / 4294967296;
    const G = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) G[i] = rnd() - 0.5;
    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 128; x++) {
        const xi = x >> 2, yi = y >> 2, a = (x & 3) / 4, b = (y & 3) / 4;
        const u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b);
        const p = G[(yi & 31) * 32 + (xi & 31)], q = G[(yi & 31) * 32 + ((xi + 1) & 31)];
        const r = G[((yi + 1) & 31) * 32 + (xi & 31)], t = G[((yi + 1) & 31) * 32 + ((xi + 1) & 31)];
        NS[y * 128 + x] = p + (q - p) * u + (r - p) * v + (p - q - r + t) * u * v;
        WN[y * 128 + x] = rnd() - 0.5;
      }
    }
  })();

  const CC = {};
  function col(h) {
    let c = CC[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = CC[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  // 材質: 色の並び(暗→明)を24段に補間。tex 1横木目 2縦木目 3織物 4石肌・粒 5金属 6革 7毛並み
  function M(hs, tex, amp, spec) {
    const src = hs.map(h => parseInt(h.slice(1), 16)), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      const cr = R((a >> 16) + ((b >> 16) - (a >> 16)) * t);
      const cg = R(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t);
      const cb = R((a & 255) + ((b & 255) - (a & 255)) * t);
      r[i] = (0xff000000 | (cb << 16) | (cg << 8) | cr) >>> 0;
    }
    return { r, t: tex || 0, a: amp === undefined ? 0.07 : amp, s: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function sh(m, v, x, y) {
    if (typeof m === "string") return col(m);
    const t = m.t;
    if (t) {
      const i = ((y & 127) << 7) | (x & 127), a = m.a;
      if (t === 1) v += Math.sin(y * 1.3 + NS[(((y >> 1) & 127) << 7) | ((x >> 3) & 127)] * 10) * a + WN[i] * a * 0.6;
      else if (t === 2) v += Math.sin(x * 1.3 + NS[(((y >> 3) & 127) << 7) | ((x >> 1) & 127)] * 10) * a + WN[i] * a * 0.6;
      else if (t === 3) v += (((x + y) & 3) < 2 ? a : -a) * 0.6 + (((x - y) & 3) === 0 ? -a * 0.6 : 0) + WN[i] * a;
      else if (t === 4) v += (NS[i] * 1.4 + WN[i] * 0.8) * a * 2;
      else if (t === 5) v += NS[(((y * 3) & 127) << 7) | ((x >> 2) & 127)] * a * 2.4;
      else if (t === 6) v += NS[i] * a * 1.8 + (WN[i] > 0.42 ? -a * 1.6 : 0);
      else if (t === 7) v += NS[((((x + y) >> 2) & 127) << 7) | (((x - y) * 2) & 127)] * a * 2.4;
      else if (t === 8) {
        const ux = ((x + (((y / 6) | 0) & 1) * 4) & 7) - 3.5, uy = (y % 6) - 2.5;
        const d = ux * ux * 0.55 + uy * uy;
        v += uy > 0 && d > 5 ? -a * 2 : d < 2.5 && uy < 0 ? a * 1.4 : 0;
      }
    }
    v += (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.045;
    const k = (v * 23 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 23 ? 23 : k];
  }
  function light(nx, ny, nz) { return (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.24; }
  function grow(xa, ya, xb, yb) {
    if (xa < bx0) bx0 = xa;
    if (ya < by0) by0 = ya;
    if (xb > bx1) bx1 = xb;
    if (yb > by1) by1 = yb;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(size - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(size - 2, Math.ceil(y1 * Z));
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, ly, x, y);
        if (c) T[y * size + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const cs = Math.cos(rot || 0), sn = Math.sin(rot || 0), mx = rot ? Math.max(rx, ry) : 0;
    area(cx - (mx || rx), cy - (mx || ry), cx + (mx || rx), cy + (mx || ry), (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const nx = (dx * cs + dy * sn) / rx, ny = (dy * cs - dx * sn) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      const wx = nx * cs - ny * sn, wy = nx * sn + ny * cs;
      let v = light(wx, wy, Math.sqrt(1 - d));
      if (d > 0.62 && wx * 0.6 + wy * 0.75 > 0.68) v += 0.11;
      if (m.s) {
        const h = (wx + 0.4) * (wx + 0.4) + (wy + 0.46) * (wy + 0.46);
        if (h < 0.08) v += m.s * (1 - h / 0.08);
      }
      return sh(m, v, x, y);
    });
  }
  function inPoly(p, sx, sy) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, m, bias) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const w = e - a || 1, h = f - b || 1;
    area(a, b, e, f, (lx, ly, x, y) => inPoly(p, lx, ly) ? sh(m, 0.92 - 0.38 * (lx - a) / w - 0.44 * (ly - b) / h + (bias || 0), x, y) : 0);
  }
  function box(x0, y0, w, h, m, rad) {
    const q = rad || 0, x1 = x0 + w, y1 = y0 + h;
    area(x0, y0, x1, y1, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) return 0;
      const dx = Math.max(x0 + q - lx, lx - (x1 - q), 0), dy = Math.max(y0 + q - ly, ly - (y1 - q), 0);
      if (dx * dx + dy * dy > q * q) return 0;
      const u = (lx - x0) / w;
      let v = 0.95 - Math.abs(u - 0.28) * 1.05 - (ly - y0) / h * 0.16;
      if (ly - y0 < 0.45) v += 0.18;
      else if (y1 - ly < 0.45) v -= 0.14;
      return sh(m, v, x, y);
    });
  }
  // 太さが変わる曲線（管・腕・尾）
  function curve(p, r0, r1, m) {
    const n = p.length - 1, big = Math.max(r0, r1) + 0.5;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const ya = Math.max(0, Math.floor((b - big) * Z)), yb = Math.min(size - 1, Math.ceil((f + big) * Z));
    const xa = Math.max(0, Math.floor((a - big) * Z)), xb = Math.min(size - 1, Math.ceil((e + big) * Z));
    for (let y = ya; y <= yb; y++) KB.fill(-1, y * size + xa, y * size + xb + 1);
    for (let i = 0; i < n; i++) {
      const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
      const L2 = dx * dx + dy * dy || 1;
      const sr = Math.max(r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n);
      const u0 = Math.max(1, Math.floor((Math.min(ax, ax + dx) - sr) * Z)), u1 = Math.min(size - 2, Math.ceil((Math.max(ax, ax + dx) + sr) * Z));
      const v0 = Math.max(1, Math.floor((Math.min(ay, ay + dy) - sr) * Z)), v1 = Math.min(size - 2, Math.ceil((Math.max(ay, ay + dy) + sr) * Z));
      grow(u0, v0, u1, v1);
      for (let y = v0; y <= v1; y++) {
        const ly = (y + 0.5) / Z;
        for (let x = u0; x <= u1; x++) {
          const lx = (x + 0.5) / Z;
          let t = ((lx - ax) * dx + (ly - ay) * dy) / L2;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = lx - ax - dx * t, ey = ly - ay - dy * t;
          const rad = r0 + (r1 - r0) * (i + t) / n, d2 = ex * ex + ey * ey;
          if (d2 >= rad * rad) continue;
          const k = 1 - Math.sqrt(d2) / rad, id = y * size + x;
          if (k <= KB[id]) continue;
          KB[id] = k;
          const nx = ex / rad, ny = ey / rad;
          T[id] = sh(m, light(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))), x, y);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, m) { curve([[x0, y0], [x1, y1]], r0, r1, m); }
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function pset(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    T[y * size + x] = c;
    grow(x, y, x, y);
  }
  // wは画素数
  function line(x0, y0, x1, y1, c, w) {
    const k = col(c), s = w || 1;
    const X0 = x0 * Z - (s - 1) / 2, Y0 = y0 * Z - (s - 1) / 2, X1 = x1 * Z - (s - 1) / 2, Y1 = y1 * Z - (s - 1) / 2;
    const n = Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))) || 1;
    for (let i = 0; i <= n; i++) {
      const x = R(X0 + (X1 - X0) * i / n), y = R(Y0 + (Y1 - Y0) * i / n);
      for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) pset(x + a, y + b, k);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function dot(x, y, c, w) { line(x, y, x, y, c, w || 2); }
  function spark(x, y, r, c) {
    const X = R(x * Z), Y = R(y * Z), k = col(c), h = col("#ffffff");
    pset(X, Y, h);
    for (let i = 1; i <= r; i++) {
      const q = i <= r / 2 ? h : k;
      pset(X - i, Y, q); pset(X + i, Y, q); pset(X, Y - i, q); pset(X, Y + i, q);
    }
    pset(X - 1, Y - 1, k); pset(X + 1, Y - 1, k); pset(X - 1, Y + 1, k); pset(X + 1, Y + 1, k);
  }
  function ink(c) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | (R(b * 0.26 + 26) << 16) | (R(g * 0.22 + 11) << 8) | R(r * 0.26 + 19)) >>> 0;
  }
  // 部品を輪郭線つきで重ねる。edge未指定は隣の色を暗くした線、0は線なし
  function layer(fn, edge) {
    const base = T;
    T = tmp; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    T = base;
    if (bx1 < 0) return;
    const xa = Math.max(0, bx0 - 1), xb = Math.min(size - 1, bx1 + 1);
    const ya = Math.max(0, by0 - 1), yb = Math.min(size - 1, by1 + 1);
    if (edge !== 0) {
      const e = edge ? col(edge) : 0;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (tmp[i]) continue;
          const n = (x > 0 && tmp[i - 1]) || (x < size - 1 && tmp[i + 1]) || (y > 0 && tmp[i - size]) || (y < size - 1 && tmp[i + size]);
          if (n) base[i] = e || ink(n);
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (tmp[i]) { base[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  // 動かない部品は初期化時に一度だけ描いて使い回す
  function sprite(fn) {
    const buf = new Uint32Array(size * size), prev = T;
    T = buf;
    fn();
    T = prev;
    let n = 0;
    for (let i = 0; i < buf.length; i++) if (buf[i]) n++;
    const id = new Int32Array(n), c = new Uint32Array(n);
    for (let i = 0, k = 0; i < buf.length; i++) if (buf[i]) { id[k] = i; c[k++] = buf[i]; }
    return { id, c, n };
  }
  // dx,dyは設計座標。shiftは行ごとの横ずれ(画素)
  function put(s, dx, dy, shift) {
    const ox = R((dx || 0) * Z), oy = R((dy || 0) * Z), off = oy * size + ox, id = s.id, c = s.c;
    for (let k = 0; k < s.n; k++) {
      let j = id[k] + off;
      if (shift) j += shift((id[k] / size) | 0);
      if (j >= 0 && j < T.length) T[j] = c[k];
    }
  }

  const STEEL = M(["#1c2136", "#3a4258", "#596582", "#8290ac", "#b4c0d6", "#e6eefa", "#ffffff"], 5, 0.08, 0.2);
  const GREEN = M(["#0a241c", "#143d2c", "#1f6238", "#348c42", "#5cb84c", "#a0e06a", "#d8fcb0"], 0, 0, 0.3);
  const CAP = M(["#0a2414", "#14401c", "#1f6238", "#2c7c40", "#3f9a4c", "#7cc86c"], 0, 0, 0.3);
  const DARK = M(["#0a0810", "#14101c", "#251c30", "#382c48", "#50426a", "#8676a8"], 0, 0, 0.2);
  const COVER = M(["#101848", "#1c2a66", "#2b479c", "#3f70cc", "#62a2ec"], 6, 0.07);
  const PAPER = M(["#c0b098", "#d8ccb4", "#ece4d0", "#fbf6e8", "#fffdf6"], 4, 0.03);
  const LABEL = M(["#8f93b4", "#dadfee", "#f2f4fb", "#ffffff"]);
  const UNDER = M(["#8c1c38", "#b82c48", "#d83c52", "#e8485a", "#f4606c"], 4, 0.03);

  // 帳面。redなら赤シート越しの見え方（塗った所は文字ごと沈む）
  function page(red) {
    const paper = red ? UNDER : PAPER;
    if (!red) {
      layer(() => poly([[9, 12], [59, 12], [62, 53], [6, 53]], COVER));
      line(8, 51.6, 60.4, 51.6, "#62a2ec", 1);
    }
    layer(() => {
      poly([[10, 10], [33, 12], [33, 50], [9, 49]], paper, 0.1);
      poly([[35, 12], [58, 10], [59, 49], [35, 50]], paper, 0.1);
    }, red ? "#8c1624" : "#8a7a68");
    line(34, 12, 34, 50, red ? "#8c1624" : "#a9805e", 2);
    line(33, 13, 33, 49, red ? "#b82c48" : "#d8ccb4", 1); line(35, 13, 35, 49, red ? "#b82c48" : "#d8ccb4", 1);
    if (!red) for (let y = 49.6; y < 52; y += 0.9) { line(10, y - 0.2, 33, y + 0.4, "#d8ccb4", 1); line(35, y + 0.4, 58, y - 0.2, "#d8ccb4", 1); }
    for (let r = 0; r < 6; r++) {
      const y = 16 + r * 6;
      for (const side of [0, 1]) {
        const x0 = side ? 38 : 11, w = 19;
        line(x0, y + 3, x0 + w, y + 3, red ? "#c83448" : "#b8d4ec", 1);
        let x = x0;
        for (let k = 0; x < x0 + w - 1; k++) {
          const len = 2 + Math.floor(hash(r * 7 + side * 31 + k) * 4);
          const marked = (r + side * 2 + k) % 3 === 1;
          const x1 = Math.min(x0 + w, x + len);
          if (marked) {
            box(x - 0.3, y - 1.2, x1 - x + 0.6, 3.8, red ? M(["#8c1624", "#8c1624"]) : M(k % 2 ? ["#2cb45c", "#2cb45c"] : ["#1e8c4c", "#1e8c4c"]));
            if (!red) line(x, y - 0.9, x1 - 0.4, y - 0.9, "#5cd47c", 1);
          }
          if (!(red && marked)) {
            // 文字らしい短い筆画
            for (let i = x, n = 0; i < x1 - 0.3; i += 1.5, n++) {
              const c = red ? "#4a0c1c" : "#382c48", v = hash(i * 3 + r * 11 + side);
              line(i, y - 0.3, i + 1, y - 0.3, c, 1);
              line(i + (v > 0.5 ? 0.4 : 0.9), y - 0.5, i + (v > 0.5 ? 0.4 : 0), y + 1.4, c, 1);
              if (v > 0.3) line(i, y + 0.6, i + 0.9, y + 0.6 + (n % 2) * 0.5, c, 1);
            }
          }
          x = x1 + 2;
        }
      }
    }
  }
  const normal = sprite(() => page(false));
  const redBuf = new Uint32Array(size * size);
  (() => { const prev = T; T = redBuf; page(true); T = prev; })();

  const pen = sprite(() => {
    layer(() => seg(22, 59, 50, 52, 4.4, 4.4, GREEN));
    layer(() => seg(20, 59.5, 14, 60, 3, 1.4, DARK));
    layer(() => seg(50, 52, 57, 50, 4.8, 4.8, CAP));
    layer(() => seg(51, 48, 59, 46, 0.9, 0.9, STEEL));
    line(24, 56.2, 45, 51, "#e8ffc8", 2);
    layer(() => seg(33, 56, 39, 54.6, 2.4, 2.4, LABEL), "#1f6238");
    line(33.6, 56.4, 38.4, 55.2, "#348c42", 2);
    for (const k of [0, 1.4]) line(53 + k, 46.6 - k * 0.2, 54.4 + k, 54 - k * 0.3, "#14401c", 1);
  });

  function scene(f, p) {
    put(normal);
    const sx = 22 - 15 * Math.cos(p);
    layer(() => area(sx, 7, sx + 26, 46, (x, y, X, Y) => {
      if (x < sx || x >= sx + 26 || y < 7 || y >= 45.8) return 0;
      const dx = Math.max(sx + 1.6 - x, x - (sx + 24.4), 0), dy = Math.max(8.6 - y, y - 44.2, 0);
      if (dx * dx + dy * dy > 2.56) return 0;
      let c = redBuf[Y * size + X] || col("#e8485a");
      // ふちの厚みと反射
      if (x - sx < 0.9 || y < 7.9) c = col("#ffaab6");
      else if (sx + 26 - x < 0.9 || y > 44.8) c = col("#b8243c");
      else {
        const g = x - sx + (y - 7) * 0.7;
        if (((g > 38 && g < 40.2) || (g > 42 && g < 43)) && (X + Y) % 2 === 0) c = col("#ff8290");
      }
      return c;
    }), "#6e1020");
    line(sx + 2.4, 10, sx + 2.4, 30, "#ffd0d8", 1); line(sx + 4, 9, sx + 12, 9, "#ffd0d8", 1);
    put(pen);
    if (f % 24 < 8) spark(sx + 20, 13, 5, "#ffd6da");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    T = fb;
    fb.fill(0);
    scene(f, f / N * TAU);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return memorize_sheet_hi;
},
function(){
const kite_surf_hi = (() => {
  // カイトサーフィン　12fps・48コマ
  // 設計座標は16bit版と同じ0〜68。164pxで画素ごとに陰影と質感を描く
  const size = 164, Z = size / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const fb = new Uint32Array(frameData.data.buffer);
  const tmp = new Uint32Array(size * size);
  const KB = new Float32Array(size * size);
  let T = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const R = Math.round;
  const hash = n => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };

  const NS = new Float32Array(16384), WN = new Float32Array(16384);
  (() => {
    let s = 12345;
    const rnd = () => (s = (Math.imul(s, 1103515245) + 12345) >>> 0) / 4294967296;
    const G = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) G[i] = rnd() - 0.5;
    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 128; x++) {
        const xi = x >> 2, yi = y >> 2, a = (x & 3) / 4, b = (y & 3) / 4;
        const u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b);
        const p = G[(yi & 31) * 32 + (xi & 31)], q = G[(yi & 31) * 32 + ((xi + 1) & 31)];
        const r = G[((yi + 1) & 31) * 32 + (xi & 31)], t = G[((yi + 1) & 31) * 32 + ((xi + 1) & 31)];
        NS[y * 128 + x] = p + (q - p) * u + (r - p) * v + (p - q - r + t) * u * v;
        WN[y * 128 + x] = rnd() - 0.5;
      }
    }
  })();

  const CC = {};
  function col(h) {
    let c = CC[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = CC[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  // 材質: 色の並び(暗→明)を24段に補間。tex 1横木目 2縦木目 3織物 4石肌・粒 5金属 6革 7毛並み
  function M(hs, tex, amp, spec) {
    const src = hs.map(h => parseInt(h.slice(1), 16)), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      const cr = R((a >> 16) + ((b >> 16) - (a >> 16)) * t);
      const cg = R(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t);
      const cb = R((a & 255) + ((b & 255) - (a & 255)) * t);
      r[i] = (0xff000000 | (cb << 16) | (cg << 8) | cr) >>> 0;
    }
    return { r, t: tex || 0, a: amp === undefined ? 0.07 : amp, s: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function sh(m, v, x, y) {
    if (typeof m === "string") return col(m);
    const t = m.t;
    if (t) {
      const i = ((y & 127) << 7) | (x & 127), a = m.a;
      if (t === 1) v += Math.sin(y * 1.3 + NS[(((y >> 1) & 127) << 7) | ((x >> 3) & 127)] * 10) * a + WN[i] * a * 0.6;
      else if (t === 2) v += Math.sin(x * 1.3 + NS[(((y >> 3) & 127) << 7) | ((x >> 1) & 127)] * 10) * a + WN[i] * a * 0.6;
      else if (t === 3) v += (((x + y) & 3) < 2 ? a : -a) * 0.6 + (((x - y) & 3) === 0 ? -a * 0.6 : 0) + WN[i] * a;
      else if (t === 4) v += (NS[i] * 1.4 + WN[i] * 0.8) * a * 2;
      else if (t === 5) v += NS[(((y * 3) & 127) << 7) | ((x >> 2) & 127)] * a * 2.4;
      else if (t === 6) v += NS[i] * a * 1.8 + (WN[i] > 0.42 ? -a * 1.6 : 0);
      else if (t === 7) v += NS[((((x + y) >> 2) & 127) << 7) | (((x - y) * 2) & 127)] * a * 2.4;
      else if (t === 8) {
        const ux = ((x + (((y / 6) | 0) & 1) * 4) & 7) - 3.5, uy = (y % 6) - 2.5;
        const d = ux * ux * 0.55 + uy * uy;
        v += uy > 0 && d > 5 ? -a * 2 : d < 2.5 && uy < 0 ? a * 1.4 : 0;
      }
    }
    v += (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.045;
    const k = (v * 23 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 23 ? 23 : k];
  }
  function light(nx, ny, nz) { return (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.24; }
  function grow(xa, ya, xb, yb) {
    if (xa < bx0) bx0 = xa;
    if (ya < by0) by0 = ya;
    if (xb > bx1) bx1 = xb;
    if (yb > by1) by1 = yb;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(size - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(size - 2, Math.ceil(y1 * Z));
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, ly, x, y);
        if (c) T[y * size + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const cs = Math.cos(rot || 0), sn = Math.sin(rot || 0), mx = rot ? Math.max(rx, ry) : 0;
    area(cx - (mx || rx), cy - (mx || ry), cx + (mx || rx), cy + (mx || ry), (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const nx = (dx * cs + dy * sn) / rx, ny = (dy * cs - dx * sn) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      const wx = nx * cs - ny * sn, wy = nx * sn + ny * cs;
      let v = light(wx, wy, Math.sqrt(1 - d));
      if (d > 0.62 && wx * 0.6 + wy * 0.75 > 0.68) v += 0.11;
      if (m.s) {
        const h = (wx + 0.4) * (wx + 0.4) + (wy + 0.46) * (wy + 0.46);
        if (h < 0.08) v += m.s * (1 - h / 0.08);
      }
      return sh(m, v, x, y);
    });
  }
  function inPoly(p, sx, sy) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, m, bias) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const w = e - a || 1, h = f - b || 1;
    area(a, b, e, f, (lx, ly, x, y) => inPoly(p, lx, ly) ? sh(m, 0.92 - 0.38 * (lx - a) / w - 0.44 * (ly - b) / h + (bias || 0), x, y) : 0);
  }
  function box(x0, y0, w, h, m, rad) {
    const q = rad || 0, x1 = x0 + w, y1 = y0 + h;
    area(x0, y0, x1, y1, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) return 0;
      const dx = Math.max(x0 + q - lx, lx - (x1 - q), 0), dy = Math.max(y0 + q - ly, ly - (y1 - q), 0);
      if (dx * dx + dy * dy > q * q) return 0;
      const u = (lx - x0) / w;
      let v = 0.95 - Math.abs(u - 0.28) * 1.05 - (ly - y0) / h * 0.16;
      if (ly - y0 < 0.45) v += 0.18;
      else if (y1 - ly < 0.45) v -= 0.14;
      return sh(m, v, x, y);
    });
  }
  // 太さが変わる曲線（管・腕・尾）
  function curve(p, r0, r1, m) {
    const n = p.length - 1, big = Math.max(r0, r1) + 0.5;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const ya = Math.max(0, Math.floor((b - big) * Z)), yb = Math.min(size - 1, Math.ceil((f + big) * Z));
    const xa = Math.max(0, Math.floor((a - big) * Z)), xb = Math.min(size - 1, Math.ceil((e + big) * Z));
    for (let y = ya; y <= yb; y++) KB.fill(-1, y * size + xa, y * size + xb + 1);
    for (let i = 0; i < n; i++) {
      const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
      const L2 = dx * dx + dy * dy || 1;
      const sr = Math.max(r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n);
      const u0 = Math.max(1, Math.floor((Math.min(ax, ax + dx) - sr) * Z)), u1 = Math.min(size - 2, Math.ceil((Math.max(ax, ax + dx) + sr) * Z));
      const v0 = Math.max(1, Math.floor((Math.min(ay, ay + dy) - sr) * Z)), v1 = Math.min(size - 2, Math.ceil((Math.max(ay, ay + dy) + sr) * Z));
      grow(u0, v0, u1, v1);
      for (let y = v0; y <= v1; y++) {
        const ly = (y + 0.5) / Z;
        for (let x = u0; x <= u1; x++) {
          const lx = (x + 0.5) / Z;
          let t = ((lx - ax) * dx + (ly - ay) * dy) / L2;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = lx - ax - dx * t, ey = ly - ay - dy * t;
          const rad = r0 + (r1 - r0) * (i + t) / n, d2 = ex * ex + ey * ey;
          if (d2 >= rad * rad) continue;
          const k = 1 - Math.sqrt(d2) / rad, id = y * size + x;
          if (k <= KB[id]) continue;
          KB[id] = k;
          const nx = ex / rad, ny = ey / rad;
          T[id] = sh(m, light(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))), x, y);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, m) { curve([[x0, y0], [x1, y1]], r0, r1, m); }
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function pset(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    T[y * size + x] = c;
    grow(x, y, x, y);
  }
  // wは画素数
  function line(x0, y0, x1, y1, c, w) {
    const k = col(c), s = w || 1;
    const X0 = x0 * Z - (s - 1) / 2, Y0 = y0 * Z - (s - 1) / 2, X1 = x1 * Z - (s - 1) / 2, Y1 = y1 * Z - (s - 1) / 2;
    const n = Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))) || 1;
    for (let i = 0; i <= n; i++) {
      const x = R(X0 + (X1 - X0) * i / n), y = R(Y0 + (Y1 - Y0) * i / n);
      for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) pset(x + a, y + b, k);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function dot(x, y, c, w) { line(x, y, x, y, c, w || 2); }
  function spark(x, y, r, c) {
    const X = R(x * Z), Y = R(y * Z), k = col(c), h = col("#ffffff");
    pset(X, Y, h);
    for (let i = 1; i <= r; i++) {
      const q = i <= r / 2 ? h : k;
      pset(X - i, Y, q); pset(X + i, Y, q); pset(X, Y - i, q); pset(X, Y + i, q);
    }
    pset(X - 1, Y - 1, k); pset(X + 1, Y - 1, k); pset(X - 1, Y + 1, k); pset(X + 1, Y + 1, k);
  }
  function ink(c) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | (R(b * 0.26 + 26) << 16) | (R(g * 0.22 + 11) << 8) | R(r * 0.26 + 19)) >>> 0;
  }
  // 部品を輪郭線つきで重ねる。edge未指定は隣の色を暗くした線、0は線なし
  function layer(fn, edge) {
    const base = T;
    T = tmp; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    T = base;
    if (bx1 < 0) return;
    const xa = Math.max(0, bx0 - 1), xb = Math.min(size - 1, bx1 + 1);
    const ya = Math.max(0, by0 - 1), yb = Math.min(size - 1, by1 + 1);
    if (edge !== 0) {
      const e = edge ? col(edge) : 0;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (tmp[i]) continue;
          const n = (x > 0 && tmp[i - 1]) || (x < size - 1 && tmp[i + 1]) || (y > 0 && tmp[i - size]) || (y < size - 1 && tmp[i + size]);
          if (n) base[i] = e || ink(n);
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (tmp[i]) { base[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  // 動かない部品は初期化時に一度だけ描いて使い回す
  function sprite(fn) {
    const buf = new Uint32Array(size * size), prev = T;
    T = buf;
    fn();
    T = prev;
    let n = 0;
    for (let i = 0; i < buf.length; i++) if (buf[i]) n++;
    const id = new Int32Array(n), c = new Uint32Array(n);
    for (let i = 0, k = 0; i < buf.length; i++) if (buf[i]) { id[k] = i; c[k++] = buf[i]; }
    return { id, c, n };
  }
  // dx,dyは設計座標。shiftは行ごとの横ずれ(画素)
  function put(s, dx, dy, shift) {
    const ox = R((dx || 0) * Z), oy = R((dy || 0) * Z), off = oy * size + ox, id = s.id, c = s.c;
    for (let k = 0; k < s.n; k++) {
      let j = id[k] + off;
      if (shift) j += shift((id[k] / size) | 0);
      if (j >= 0 && j < T.length) T[j] = c[k];
    }
  }

  const WOOD = M(["#2a140e", "#4a2618", "#6e3b20", "#97562b", "#bd7a3c", "#e0a45c"], 7, 0.12);
  const SKIN = M(["#8a4238", "#a85a4a", "#d4856a", "#efac86", "#fdcca4", "#ffe6c8"], 0);
  const DARK = M(["#0a0810", "#14101c", "#251c30", "#382c48", "#50426a", "#8676a8"], 0, 0, 0.2);
  const SUIT = M(["#0a0810", "#14101c", "#251c30", "#382c48", "#50426a", "#726292", "#a090c0"], 3, 0.03);
  const VEST = M(["#4a160c", "#8a2e14", "#c04a18", "#ea7020", "#ff9c32", "#ffc86a"], 3, 0.04);
  const BOARD = M(["#0e4648", "#166464", "#38aca0", "#a0f0e0", "#e0fff8"], 5, 0.05, 0.2);
  const WHITE = M(["#666a90", "#8f93b4", "#b8bdd6", "#dadfee", "#f2f4fb", "#ffffff"], 0, 0, 0.2);
  const SEA = M(["#0a2858", "#12407c", "#1d64a8", "#2e8ccc", "#4eb4e4", "#86d6f4", "#d0f4ff"], 4, 0.04);
  const bandCols = [
    ["#6e1020", "#d42e36", "#ff8a72"], ["#8a2e14", "#ea7020", "#ffc86a"], ["#8a4a14", "#eaa92a", "#fff3a8"],
    ["#1c2a66", "#3f70cc", "#a8d6ff"]
  ].map(c => M(c, 3, 0.03));
  const bands = [0, 1, 2, 3, 2, 1, 0].map(i => bandCols[i]);

  const top = q => [38 + 22 * q, 5 + q * q * 18];
  const bot = q => [38 + 20 * q, 17 + q * q * 9];
  const kite = sprite(() => {
    layer(() => {
      for (let i = 0; i < 7; i++) {
        const a = -1 + i * 2 / 7, b = a + 2 / 7;
        const pts = [];
        for (let k = 0; k <= 4; k++) pts.push(top(a + (b - a) * k / 4));
        for (let k = 4; k >= 0; k--) pts.push(bot(a + (b - a) * k / 4));
        area(Math.min(pts[0][0], pts[9][0]) - 1, 4, Math.max(pts[4][0], pts[5][0]) + 1, 36, (x, y, X, Y) => {
          if (!inPoly(pts, x, y)) return 0;
          const q = (x - 38) / 21, v0 = 5 + q * q * 18, v1 = 17 + q * q * 9;
          const t = (y - v0) / Math.max(1, v1 - v0);
          const u = ((x - pts[0][0]) / Math.max(1, pts[4][0] - pts[0][0]));
          return sh(bands[i], 0.78 - Math.abs(u - 0.4) * 0.55 - t * 0.28 - q * 0.08, X, Y);
        });
      }
    });
    const lead = [];
    for (let i = 0; i <= 20; i++) lead.push(top(-1 + i / 10));
    layer(() => curve(lead, 1.6, 1.6, WHITE));
    for (let i = 1; i < 7; i++) {
      const q = -1 + i * 2 / 7;
      line(top(q)[0], top(q)[1] + 1.4, bot(q)[0], bot(q)[1], "#251728", 1);
      line(top(q)[0] + 0.5, top(q)[1] + 1.4, bot(q)[0] + 0.5, bot(q)[1], "#f2f4fb", 1);
    }
  });
  const rx = 23, ry = 43;
  const rider = sprite(() => {
    layer(() => { curve([[rx - 1, ry + 3], [rx - 8, ry + 7], [rx - 8, ry + 13]], 3.2, 2.2, SUIT); curve([[rx + 1, ry + 4], [rx + 7, ry + 8], [rx + 4, ry + 14]], 3.2, 2.2, SUIT); });
    for (const q of [[rx - 8, ry + 12.4], [rx + 4.2, ry + 13.4]]) line(q[0] - 1.8, q[1], q[0] + 1.8, q[1], "#38aca0", 2);
    layer(() => seg(rx + 1, ry - 5, rx - 2, ry + 3, 4.6, 4, VEST));
    line(rx - 4.6, ry + 0.6, rx + 2.6, ry + 1.6, "#4a160c", 2); line(rx + 0.6, ry - 7, rx - 1.4, ry, "#ffc86a", 1);
    layer(() => ell(rx + 2, ry - 13, 5.2, 5.2, SKIN));
    layer(() => ell(rx + 1, ry - 16, 5.8, 3.4, WOOD));
    layer(() => ell(rx + 5, ry - 12.4, 1, 1.3, "#251728"), 0);
    dot(rx + 4.6, ry - 13, "#ffffff", 2);
    path(bez([rx + 2.6, ry - 10.2], [rx + 4, ry - 9], [rx + 5.8, ry - 10.2], 8), "#8a4238", 2);
    dot(rx + 2.6, ry - 11.4, "#ff8a72", 2);
  });

  function scene(f, p) {
    const jump = Math.max(0, Math.sin(p));
    const h = 8 * jump, sway = 2 * Math.sin(p);
    put(kite, sway, 0);
    const by = ry - h - 2, bx = rx + 13;
    const lineFrom = (q, x, y) => line(bot(q)[0] + sway, bot(q)[1] + 1, x, y, "#596582", 1);
    lineFrom(-1, bx - 2, by - 3);
    lineFrom(1, bx + 2, by + 3);
    lineFrom(-0.3, bx, by);
    lineFrom(0.35, bx + 1, by + 1);
    const y = ry - h;
    put(rider, 0, -h);
    // なびく髪
    layer(() => curve([[rx - 3, y - 15], [rx - 6, y - 15 - jump], [rx - 8, y - 12 - jump * 3]], 2.2, 0.6, WOOD));
    layer(() => curve([[rx + 1, y - 6], [rx + 7, y - 1], [bx, by]], 2.2, 1.6, SKIN));
    layer(() => seg(bx - 2, by - 4, bx + 2, by + 4, 1.2, 1.2, DARK));
    layer(() => ell(bx, by, 2, 2, SKIN));
    const tilt = 3 * jump;
    const board = [[rx - 16, y + 15 + tilt], [rx - 13, y + 16.4 + tilt * 0.7], [rx - 8, y + 17 + tilt / 2], [rx + 5, y + 17 - tilt / 2], [rx + 11, y + 15.8 - tilt * 0.7], [rx + 14, y + 14 - tilt]];
    layer(() => curve(board, 2.4, 2.4, BOARD));
    path(board.map(q => [q[0], q[1] - 0.4]), "#e0fff8", 1);
    path(board.map(q => [q[0], q[1] + 1.1]), "#ea7020", 1);
    // 波
    const wy = x => 55 + 2 * Math.sin(x * 0.28 - p * 2) + Math.pow((x - 34) / 30, 4) * 3;
    layer(() => area(6, 52, 62.6, 63, (x, py, X, Y) => {
      const y0 = wy(x), y1 = 62 - Math.pow((x - 34) / 28, 6) * 4;
      if (py < y0 || py > y1) return 0;
      const d = py - y0;
      if (d < 0.8) return col("#ffffff");
      let v = d < 1.7 ? 0.9 : 0.72 - d / 13;
      if (Math.sin(x * 0.9 - p * 4 + d * 1.7) > 0.86) v += 0.2;
      return sh(SEA, v, X, Y);
    }), "#12407c");
    for (let x = 8; x < 60; x += 5.6) {
      const y0 = wy(x + Math.sin(p * 2) );
      dot(x, y0 - 0.2, "#ffffff", 3); dot(x + 1, y0 + 1.2, "#d0f4ff", 2);
    }
    for (let i = 0; i < 8; i++) { const x = 9 + (i * 7 + (f % 24) * 7 / 24) % 50; line(x, 59.6 + (i % 2), x + 2.4, 59.6 + (i % 2), "#86d6f4", 1); }
    // しぶき
    const power = 1 - jump;
    for (let i = 0; i < 34; i++) {
      const u = (f / 16 + hash(i)) % 1;
      const x = rx - 6 - u * 10 + hash(i + 5) * (i % 3 === 0 ? 26 : 6), yy = 54 - Math.sin(u * Math.PI) * (3 + hash(i + 9) * 9) * (0.4 + power * 0.6);
      dot(x, yy, "#ffffff", i % 4 === 0 ? 3 : 2);
      if (u < 0.5) dot(x + 0.9, yy + 0.7, "#4eb4e4", 1);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    T = fb;
    fb.fill(0);
    scene(f, f / N * TAU);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return kite_surf_hi;
},
function(){
const washi_stack_hi = (() => {
  // 手漉き和紙の束　12fps・48コマ
  // 設計座標は16bit版と同じ0〜68。164pxで画素ごとに陰影と質感を描く
  const size = 164, Z = size / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const fb = new Uint32Array(frameData.data.buffer);
  const tmp = new Uint32Array(size * size);
  const KB = new Float32Array(size * size);
  let T = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const R = Math.round;
  const hash = n => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };

  const NS = new Float32Array(16384), WN = new Float32Array(16384);
  (() => {
    let s = 12345;
    const rnd = () => (s = (Math.imul(s, 1103515245) + 12345) >>> 0) / 4294967296;
    const G = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) G[i] = rnd() - 0.5;
    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 128; x++) {
        const xi = x >> 2, yi = y >> 2, a = (x & 3) / 4, b = (y & 3) / 4;
        const u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b);
        const p = G[(yi & 31) * 32 + (xi & 31)], q = G[(yi & 31) * 32 + ((xi + 1) & 31)];
        const r = G[((yi + 1) & 31) * 32 + (xi & 31)], t = G[((yi + 1) & 31) * 32 + ((xi + 1) & 31)];
        NS[y * 128 + x] = p + (q - p) * u + (r - p) * v + (p - q - r + t) * u * v;
        WN[y * 128 + x] = rnd() - 0.5;
      }
    }
  })();

  const CC = {};
  function col(h) {
    let c = CC[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = CC[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  // 材質: 色の並び(暗→明)を24段に補間。tex 1横木目 2縦木目 3織物 4石肌・粒 5金属 6革 7毛並み
  function M(hs, tex, amp, spec) {
    const src = hs.map(h => parseInt(h.slice(1), 16)), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      const cr = R((a >> 16) + ((b >> 16) - (a >> 16)) * t);
      const cg = R(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t);
      const cb = R((a & 255) + ((b & 255) - (a & 255)) * t);
      r[i] = (0xff000000 | (cb << 16) | (cg << 8) | cr) >>> 0;
    }
    return { r, t: tex || 0, a: amp === undefined ? 0.07 : amp, s: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function sh(m, v, x, y) {
    if (typeof m === "string") return col(m);
    const t = m.t;
    if (t) {
      const i = ((y & 127) << 7) | (x & 127), a = m.a;
      if (t === 1) v += Math.sin(y * 1.3 + NS[(((y >> 1) & 127) << 7) | ((x >> 3) & 127)] * 10) * a + WN[i] * a * 0.6;
      else if (t === 2) v += Math.sin(x * 1.3 + NS[(((y >> 3) & 127) << 7) | ((x >> 1) & 127)] * 10) * a + WN[i] * a * 0.6;
      else if (t === 3) v += (((x + y) & 3) < 2 ? a : -a) * 0.6 + (((x - y) & 3) === 0 ? -a * 0.6 : 0) + WN[i] * a;
      else if (t === 4) v += (NS[i] * 1.4 + WN[i] * 0.8) * a * 2;
      else if (t === 5) v += NS[(((y * 3) & 127) << 7) | ((x >> 2) & 127)] * a * 2.4;
      else if (t === 6) v += NS[i] * a * 1.8 + (WN[i] > 0.42 ? -a * 1.6 : 0);
      else if (t === 7) v += NS[((((x + y) >> 2) & 127) << 7) | (((x - y) * 2) & 127)] * a * 2.4;
      else if (t === 8) {
        const ux = ((x + (((y / 6) | 0) & 1) * 4) & 7) - 3.5, uy = (y % 6) - 2.5;
        const d = ux * ux * 0.55 + uy * uy;
        v += uy > 0 && d > 5 ? -a * 2 : d < 2.5 && uy < 0 ? a * 1.4 : 0;
      }
    }
    v += (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.045;
    const k = (v * 23 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 23 ? 23 : k];
  }
  function light(nx, ny, nz) { return (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.24; }
  function grow(xa, ya, xb, yb) {
    if (xa < bx0) bx0 = xa;
    if (ya < by0) by0 = ya;
    if (xb > bx1) bx1 = xb;
    if (yb > by1) by1 = yb;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(size - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(size - 2, Math.ceil(y1 * Z));
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, ly, x, y);
        if (c) T[y * size + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const cs = Math.cos(rot || 0), sn = Math.sin(rot || 0), mx = rot ? Math.max(rx, ry) : 0;
    area(cx - (mx || rx), cy - (mx || ry), cx + (mx || rx), cy + (mx || ry), (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const nx = (dx * cs + dy * sn) / rx, ny = (dy * cs - dx * sn) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      const wx = nx * cs - ny * sn, wy = nx * sn + ny * cs;
      let v = light(wx, wy, Math.sqrt(1 - d));
      if (d > 0.62 && wx * 0.6 + wy * 0.75 > 0.68) v += 0.11;
      if (m.s) {
        const h = (wx + 0.4) * (wx + 0.4) + (wy + 0.46) * (wy + 0.46);
        if (h < 0.08) v += m.s * (1 - h / 0.08);
      }
      return sh(m, v, x, y);
    });
  }
  function inPoly(p, sx, sy) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, m, bias) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const w = e - a || 1, h = f - b || 1;
    area(a, b, e, f, (lx, ly, x, y) => inPoly(p, lx, ly) ? sh(m, 0.92 - 0.38 * (lx - a) / w - 0.44 * (ly - b) / h + (bias || 0), x, y) : 0);
  }
  function box(x0, y0, w, h, m, rad) {
    const q = rad || 0, x1 = x0 + w, y1 = y0 + h;
    area(x0, y0, x1, y1, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) return 0;
      const dx = Math.max(x0 + q - lx, lx - (x1 - q), 0), dy = Math.max(y0 + q - ly, ly - (y1 - q), 0);
      if (dx * dx + dy * dy > q * q) return 0;
      const u = (lx - x0) / w;
      let v = 0.95 - Math.abs(u - 0.28) * 1.05 - (ly - y0) / h * 0.16;
      if (ly - y0 < 0.45) v += 0.18;
      else if (y1 - ly < 0.45) v -= 0.14;
      return sh(m, v, x, y);
    });
  }
  // 太さが変わる曲線（管・腕・尾）
  function curve(p, r0, r1, m) {
    const n = p.length - 1, big = Math.max(r0, r1) + 0.5;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const ya = Math.max(0, Math.floor((b - big) * Z)), yb = Math.min(size - 1, Math.ceil((f + big) * Z));
    const xa = Math.max(0, Math.floor((a - big) * Z)), xb = Math.min(size - 1, Math.ceil((e + big) * Z));
    for (let y = ya; y <= yb; y++) KB.fill(-1, y * size + xa, y * size + xb + 1);
    for (let i = 0; i < n; i++) {
      const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
      const L2 = dx * dx + dy * dy || 1;
      const sr = Math.max(r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n);
      const u0 = Math.max(1, Math.floor((Math.min(ax, ax + dx) - sr) * Z)), u1 = Math.min(size - 2, Math.ceil((Math.max(ax, ax + dx) + sr) * Z));
      const v0 = Math.max(1, Math.floor((Math.min(ay, ay + dy) - sr) * Z)), v1 = Math.min(size - 2, Math.ceil((Math.max(ay, ay + dy) + sr) * Z));
      grow(u0, v0, u1, v1);
      for (let y = v0; y <= v1; y++) {
        const ly = (y + 0.5) / Z;
        for (let x = u0; x <= u1; x++) {
          const lx = (x + 0.5) / Z;
          let t = ((lx - ax) * dx + (ly - ay) * dy) / L2;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = lx - ax - dx * t, ey = ly - ay - dy * t;
          const rad = r0 + (r1 - r0) * (i + t) / n, d2 = ex * ex + ey * ey;
          if (d2 >= rad * rad) continue;
          const k = 1 - Math.sqrt(d2) / rad, id = y * size + x;
          if (k <= KB[id]) continue;
          KB[id] = k;
          const nx = ex / rad, ny = ey / rad;
          T[id] = sh(m, light(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))), x, y);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, m) { curve([[x0, y0], [x1, y1]], r0, r1, m); }
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function pset(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    T[y * size + x] = c;
    grow(x, y, x, y);
  }
  // wは画素数
  function line(x0, y0, x1, y1, c, w) {
    const k = col(c), s = w || 1;
    const X0 = x0 * Z - (s - 1) / 2, Y0 = y0 * Z - (s - 1) / 2, X1 = x1 * Z - (s - 1) / 2, Y1 = y1 * Z - (s - 1) / 2;
    const n = Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))) || 1;
    for (let i = 0; i <= n; i++) {
      const x = R(X0 + (X1 - X0) * i / n), y = R(Y0 + (Y1 - Y0) * i / n);
      for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) pset(x + a, y + b, k);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function dot(x, y, c, w) { line(x, y, x, y, c, w || 2); }
  function spark(x, y, r, c) {
    const X = R(x * Z), Y = R(y * Z), k = col(c), h = col("#ffffff");
    pset(X, Y, h);
    for (let i = 1; i <= r; i++) {
      const q = i <= r / 2 ? h : k;
      pset(X - i, Y, q); pset(X + i, Y, q); pset(X, Y - i, q); pset(X, Y + i, q);
    }
    pset(X - 1, Y - 1, k); pset(X + 1, Y - 1, k); pset(X - 1, Y + 1, k); pset(X + 1, Y + 1, k);
  }
  function ink(c) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | (R(b * 0.26 + 26) << 16) | (R(g * 0.22 + 11) << 8) | R(r * 0.26 + 19)) >>> 0;
  }
  // 部品を輪郭線つきで重ねる。edge未指定は隣の色を暗くした線、0は線なし
  function layer(fn, edge) {
    const base = T;
    T = tmp; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    T = base;
    if (bx1 < 0) return;
    const xa = Math.max(0, bx0 - 1), xb = Math.min(size - 1, bx1 + 1);
    const ya = Math.max(0, by0 - 1), yb = Math.min(size - 1, by1 + 1);
    if (edge !== 0) {
      const e = edge ? col(edge) : 0;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (tmp[i]) continue;
          const n = (x > 0 && tmp[i - 1]) || (x < size - 1 && tmp[i + 1]) || (y > 0 && tmp[i - size]) || (y < size - 1 && tmp[i + size]);
          if (n) base[i] = e || ink(n);
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (tmp[i]) { base[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  // 動かない部品は初期化時に一度だけ描いて使い回す
  function sprite(fn) {
    const buf = new Uint32Array(size * size), prev = T;
    T = buf;
    fn();
    T = prev;
    let n = 0;
    for (let i = 0; i < buf.length; i++) if (buf[i]) n++;
    const id = new Int32Array(n), c = new Uint32Array(n);
    for (let i = 0, k = 0; i < buf.length; i++) if (buf[i]) { id[k] = i; c[k++] = buf[i]; }
    return { id, c, n };
  }
  // dx,dyは設計座標。shiftは行ごとの横ずれ(画素)
  function put(s, dx, dy, shift) {
    const ox = R((dx || 0) * Z), oy = R((dy || 0) * Z), off = oy * size + ox, id = s.id, c = s.c;
    for (let k = 0; k < s.n; k++) {
      let j = id[k] + off;
      if (shift) j += shift((id[k] / size) | 0);
      if (j >= 0 && j < T.length) T[j] = c[k];
    }
  }

  const WASHI = M(["#a8885c", "#c4a882", "#dcc49c", "#eedcb8", "#f8ecd0", "#fff8e6"], 4, 0.035);
  const UNDER = M(["#94744c", "#c4a882", "#d8c098", "#e8d4ae", "#f4e6c6", "#fdf2d8"], 4, 0.035);
  const MOMIJI = M(["#5a0c18", "#a31a2c", "#d42e36", "#f4524a", "#ff8a72", "#ffc0a0"], 4, 0.06);
  const KAKI = M(["#7a240e", "#c04a18", "#ea7020", "#ff9c32", "#ffc86a", "#ffe4a8"], 4, 0.06);

  // 手漉き紙: 毛羽立った耳と漉き込まれた繊維
  function sheet(pts, seed, m) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    layer(() => {
      poly(pts, m, 0.14);
      for (let k = 0; k < 4; k++) {
        const s = pts[k], t = pts[(k + 1) % 4];
        const dx = t[0] - s[0], dy = t[1] - s[1], len = Math.hypot(dx, dy) || 1;
        const nx = dy / len, ny = -dx / len;
        for (let d = 0.5, i = 0; d < len; d += 0.75, i++) {
          const h = hash(seed + k * 97 + i), x = s[0] + dx * d / len, y = s[1] + dy * d / len;
          if (h > 0.3) line(x, y, x + nx * (0.3 + h), y + ny * (0.3 + h) + (h - 0.6) * 0.5, h > 0.7 ? "#eedcb8" : "#dcc49c", 1);
        }
      }
    }, "#8c6c4a");
  }
  function fibres(seed, n, at) {
    for (let i = 0; i < n; i++) {
      const q = at(hash(seed + i), hash(seed + 77 + i)), a = hash(seed + 154 + i) * TAU, l = 0.6 + hash(seed + 231 + i) * 1.6;
      path([[q[0], q[1]], [q[0] + Math.cos(a) * l * 0.6, q[1] + Math.sin(a) * l * 0.4], [q[0] + Math.cos(a + 0.7) * l, q[1] + Math.sin(a + 0.7) * l * 0.6]], i % 3 ? "#d3ac83" : "#fffdf4", 1);
    }
  }
  function maple(cx, cy, r, m, edge) {
    const lens = [1, 0.45, 0.9, 0.4, 0.7, 0.25, 0.25, 0.25, 0.7, 0.4, 0.9, 0.45];
    const pts = [];
    for (let i = 0; i < 12; i++) {
      const a = -Math.PI / 2 + i * TAU / 12 + 0.25, l = lens[i];
      pts.push([cx + Math.cos(a) * r * l, cy + Math.sin(a) * r * l * 0.85]);
      const l2 = (l + lens[(i + 1) % 12]) * 0.5 + (i % 2 ? 0.07 : -0.03), a2 = a + TAU / 24;
      pts.push([cx + Math.cos(a2) * r * l2, cy + Math.sin(a2) * r * l2 * 0.85]);
    }
    layer(() => poly(pts, m, 0.02), edge);
    for (const i of [0, 4, 8, 16, 20]) {
      const q = pts[i];
      line(cx, cy, cx + (q[0] - cx) * 0.82, cy + (q[1] - cy) * 0.82, "#ffb07c", 1);
      const mx = cx + (q[0] - cx) * 0.45, my = cy + (q[1] - cy) * 0.45;
      for (const s of [-1, 1]) line(mx, my, mx + (q[0] - cx) * 0.18 - s * (q[1] - cy) * 0.14, my + (q[1] - cy) * 0.18 + s * (q[0] - cx) * 0.14, "#ff9c6a", 1);
    }
    path([[cx, cy], [cx - 1.4, cy + r * 0.4], [cx - 3, cy + r * 0.8]], "#8a2e14", 2);
  }
  const stack = sprite(() => {
    for (let i = 4; i >= 1; i--) {
      const j = (i % 2) * 2 - 1, y = i * 4;
      sheet([[16 + j, 22 + y], [56 + j, 20 + y], [61 + j, 40 + y], [7 + j, 42 + y]], i * 500, i % 2 ? UNDER : WASHI);
    }
  });
  const big = sprite(() => maple(23, 33, 11, MOMIJI, "#6e1020"));
  const mid = sprite(() => maple(46, 34, 9, KAKI, "#8a2e14"));
  const tiny = sprite(() => maple(56, 10, 5, MOMIJI, "#6e1020"));

  function scene(f, p) {
    put(stack);
    const lift = 0.5 - 0.5 * Math.cos(p);
    const a = lift * 11, flutter = Math.sin(p * 3) * lift * 2;
    sheet([[16, 22], [56 - a * 0.5, 20 - a], [61 - a, 40 - a - flutter], [7, 42]], 7, WASHI);
    fibres(3, 60, (u, v) => [17 - 7 * v + u * 37, 24 + v * 15 - u * u * a * (1 - v * 0.3)]);
    put(big);
    put(mid, -a * 0.45, -a * 0.75);
    if (a > 7) put(tiny, 0, Math.sin(p * 2) * 2);
    for (let i = 0; i < 3; i++) {
      const x = 8 + i * 3, y = 12 + i * 4 + Math.sin(p + i) * 2;
      if (lift > 0.3) path([[x, y], [x + 1.2, y - 0.2], [x + 2.6, y - 1.2]], i % 2 ? "#eedcb8" : "#dcc49c", 2);
    }
    if (f % 24 < 8) spark(60, 25, 5, "#ffd54a");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    T = fb;
    fb.fill(0);
    scene(f, f / N * TAU);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return washi_stack_hi;
},
function(){
const sunscreen_tube_hi = (() => {
  // 日焼け止め　12fps・48コマ
  // 設計座標は16bit版と同じ0〜68。164pxで画素ごとに陰影と質感を描く
  const size = 164, Z = size / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const fb = new Uint32Array(frameData.data.buffer);
  const tmp = new Uint32Array(size * size);
  const KB = new Float32Array(size * size);
  let T = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const R = Math.round;
  const hash = n => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };

  const NS = new Float32Array(16384), WN = new Float32Array(16384);
  (() => {
    let s = 12345;
    const rnd = () => (s = (Math.imul(s, 1103515245) + 12345) >>> 0) / 4294967296;
    const G = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) G[i] = rnd() - 0.5;
    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 128; x++) {
        const xi = x >> 2, yi = y >> 2, a = (x & 3) / 4, b = (y & 3) / 4;
        const u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b);
        const p = G[(yi & 31) * 32 + (xi & 31)], q = G[(yi & 31) * 32 + ((xi + 1) & 31)];
        const r = G[((yi + 1) & 31) * 32 + (xi & 31)], t = G[((yi + 1) & 31) * 32 + ((xi + 1) & 31)];
        NS[y * 128 + x] = p + (q - p) * u + (r - p) * v + (p - q - r + t) * u * v;
        WN[y * 128 + x] = rnd() - 0.5;
      }
    }
  })();

  const CC = {};
  function col(h) {
    let c = CC[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = CC[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  // 材質: 色の並び(暗→明)を24段に補間。tex 1横木目 2縦木目 3織物 4石肌・粒 5金属 6革 7毛並み
  function M(hs, tex, amp, spec) {
    const src = hs.map(h => parseInt(h.slice(1), 16)), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      const cr = R((a >> 16) + ((b >> 16) - (a >> 16)) * t);
      const cg = R(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t);
      const cb = R((a & 255) + ((b & 255) - (a & 255)) * t);
      r[i] = (0xff000000 | (cb << 16) | (cg << 8) | cr) >>> 0;
    }
    return { r, t: tex || 0, a: amp === undefined ? 0.07 : amp, s: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function sh(m, v, x, y) {
    if (typeof m === "string") return col(m);
    const t = m.t;
    if (t) {
      const i = ((y & 127) << 7) | (x & 127), a = m.a;
      if (t === 1) v += Math.sin(y * 1.3 + NS[(((y >> 1) & 127) << 7) | ((x >> 3) & 127)] * 10) * a + WN[i] * a * 0.6;
      else if (t === 2) v += Math.sin(x * 1.3 + NS[(((y >> 3) & 127) << 7) | ((x >> 1) & 127)] * 10) * a + WN[i] * a * 0.6;
      else if (t === 3) v += (((x + y) & 3) < 2 ? a : -a) * 0.6 + (((x - y) & 3) === 0 ? -a * 0.6 : 0) + WN[i] * a;
      else if (t === 4) v += (NS[i] * 1.4 + WN[i] * 0.8) * a * 2;
      else if (t === 5) v += NS[(((y * 3) & 127) << 7) | ((x >> 2) & 127)] * a * 2.4;
      else if (t === 6) v += NS[i] * a * 1.8 + (WN[i] > 0.42 ? -a * 1.6 : 0);
      else if (t === 7) v += NS[((((x + y) >> 2) & 127) << 7) | (((x - y) * 2) & 127)] * a * 2.4;
      else if (t === 8) {
        const ux = ((x + (((y / 6) | 0) & 1) * 4) & 7) - 3.5, uy = (y % 6) - 2.5;
        const d = ux * ux * 0.55 + uy * uy;
        v += uy > 0 && d > 5 ? -a * 2 : d < 2.5 && uy < 0 ? a * 1.4 : 0;
      }
    }
    v += (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.045;
    const k = (v * 23 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 23 ? 23 : k];
  }
  function light(nx, ny, nz) { return (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.24; }
  function grow(xa, ya, xb, yb) {
    if (xa < bx0) bx0 = xa;
    if (ya < by0) by0 = ya;
    if (xb > bx1) bx1 = xb;
    if (yb > by1) by1 = yb;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(size - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(size - 2, Math.ceil(y1 * Z));
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, ly, x, y);
        if (c) T[y * size + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const cs = Math.cos(rot || 0), sn = Math.sin(rot || 0), mx = rot ? Math.max(rx, ry) : 0;
    area(cx - (mx || rx), cy - (mx || ry), cx + (mx || rx), cy + (mx || ry), (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const nx = (dx * cs + dy * sn) / rx, ny = (dy * cs - dx * sn) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      const wx = nx * cs - ny * sn, wy = nx * sn + ny * cs;
      let v = light(wx, wy, Math.sqrt(1 - d));
      if (d > 0.62 && wx * 0.6 + wy * 0.75 > 0.68) v += 0.11;
      if (m.s) {
        const h = (wx + 0.4) * (wx + 0.4) + (wy + 0.46) * (wy + 0.46);
        if (h < 0.08) v += m.s * (1 - h / 0.08);
      }
      return sh(m, v, x, y);
    });
  }
  function inPoly(p, sx, sy) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > sy) !== (yj > sy) && sx < (xj - xi) * (sy - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, m, bias) {
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const w = e - a || 1, h = f - b || 1;
    area(a, b, e, f, (lx, ly, x, y) => inPoly(p, lx, ly) ? sh(m, 0.92 - 0.38 * (lx - a) / w - 0.44 * (ly - b) / h + (bias || 0), x, y) : 0);
  }
  function box(x0, y0, w, h, m, rad) {
    const q = rad || 0, x1 = x0 + w, y1 = y0 + h;
    area(x0, y0, x1, y1, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) return 0;
      const dx = Math.max(x0 + q - lx, lx - (x1 - q), 0), dy = Math.max(y0 + q - ly, ly - (y1 - q), 0);
      if (dx * dx + dy * dy > q * q) return 0;
      const u = (lx - x0) / w;
      let v = 0.95 - Math.abs(u - 0.28) * 1.05 - (ly - y0) / h * 0.16;
      if (ly - y0 < 0.45) v += 0.18;
      else if (y1 - ly < 0.45) v -= 0.14;
      return sh(m, v, x, y);
    });
  }
  // 太さが変わる曲線（管・腕・尾）
  function curve(p, r0, r1, m) {
    const n = p.length - 1, big = Math.max(r0, r1) + 0.5;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const ya = Math.max(0, Math.floor((b - big) * Z)), yb = Math.min(size - 1, Math.ceil((f + big) * Z));
    const xa = Math.max(0, Math.floor((a - big) * Z)), xb = Math.min(size - 1, Math.ceil((e + big) * Z));
    for (let y = ya; y <= yb; y++) KB.fill(-1, y * size + xa, y * size + xb + 1);
    for (let i = 0; i < n; i++) {
      const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
      const L2 = dx * dx + dy * dy || 1;
      const sr = Math.max(r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n);
      const u0 = Math.max(1, Math.floor((Math.min(ax, ax + dx) - sr) * Z)), u1 = Math.min(size - 2, Math.ceil((Math.max(ax, ax + dx) + sr) * Z));
      const v0 = Math.max(1, Math.floor((Math.min(ay, ay + dy) - sr) * Z)), v1 = Math.min(size - 2, Math.ceil((Math.max(ay, ay + dy) + sr) * Z));
      grow(u0, v0, u1, v1);
      for (let y = v0; y <= v1; y++) {
        const ly = (y + 0.5) / Z;
        for (let x = u0; x <= u1; x++) {
          const lx = (x + 0.5) / Z;
          let t = ((lx - ax) * dx + (ly - ay) * dy) / L2;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = lx - ax - dx * t, ey = ly - ay - dy * t;
          const rad = r0 + (r1 - r0) * (i + t) / n, d2 = ex * ex + ey * ey;
          if (d2 >= rad * rad) continue;
          const k = 1 - Math.sqrt(d2) / rad, id = y * size + x;
          if (k <= KB[id]) continue;
          KB[id] = k;
          const nx = ex / rad, ny = ey / rad;
          T[id] = sh(m, light(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))), x, y);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, m) { curve([[x0, y0], [x1, y1]], r0, r1, m); }
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function pset(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    T[y * size + x] = c;
    grow(x, y, x, y);
  }
  // wは画素数
  function line(x0, y0, x1, y1, c, w) {
    const k = col(c), s = w || 1;
    const X0 = x0 * Z - (s - 1) / 2, Y0 = y0 * Z - (s - 1) / 2, X1 = x1 * Z - (s - 1) / 2, Y1 = y1 * Z - (s - 1) / 2;
    const n = Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))) || 1;
    for (let i = 0; i <= n; i++) {
      const x = R(X0 + (X1 - X0) * i / n), y = R(Y0 + (Y1 - Y0) * i / n);
      for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) pset(x + a, y + b, k);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function dot(x, y, c, w) { line(x, y, x, y, c, w || 2); }
  function spark(x, y, r, c) {
    const X = R(x * Z), Y = R(y * Z), k = col(c), h = col("#ffffff");
    pset(X, Y, h);
    for (let i = 1; i <= r; i++) {
      const q = i <= r / 2 ? h : k;
      pset(X - i, Y, q); pset(X + i, Y, q); pset(X, Y - i, q); pset(X, Y + i, q);
    }
    pset(X - 1, Y - 1, k); pset(X + 1, Y - 1, k); pset(X - 1, Y + 1, k); pset(X + 1, Y + 1, k);
  }
  function ink(c) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | (R(b * 0.26 + 26) << 16) | (R(g * 0.22 + 11) << 8) | R(r * 0.26 + 19)) >>> 0;
  }
  // 部品を輪郭線つきで重ねる。edge未指定は隣の色を暗くした線、0は線なし
  function layer(fn, edge) {
    const base = T;
    T = tmp; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    T = base;
    if (bx1 < 0) return;
    const xa = Math.max(0, bx0 - 1), xb = Math.min(size - 1, bx1 + 1);
    const ya = Math.max(0, by0 - 1), yb = Math.min(size - 1, by1 + 1);
    if (edge !== 0) {
      const e = edge ? col(edge) : 0;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (tmp[i]) continue;
          const n = (x > 0 && tmp[i - 1]) || (x < size - 1 && tmp[i + 1]) || (y > 0 && tmp[i - size]) || (y < size - 1 && tmp[i + size]);
          if (n) base[i] = e || ink(n);
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (tmp[i]) { base[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  // 動かない部品は初期化時に一度だけ描いて使い回す
  function sprite(fn) {
    const buf = new Uint32Array(size * size), prev = T;
    T = buf;
    fn();
    T = prev;
    let n = 0;
    for (let i = 0; i < buf.length; i++) if (buf[i]) n++;
    const id = new Int32Array(n), c = new Uint32Array(n);
    for (let i = 0, k = 0; i < buf.length; i++) if (buf[i]) { id[k] = i; c[k++] = buf[i]; }
    return { id, c, n };
  }
  // dx,dyは設計座標。shiftは行ごとの横ずれ(画素)
  function put(s, dx, dy, shift) {
    const ox = R((dx || 0) * Z), oy = R((dy || 0) * Z), off = oy * size + ox, id = s.id, c = s.c;
    for (let k = 0; k < s.n; k++) {
      let j = id[k] + off;
      if (shift) j += shift((id[k] / size) | 0);
      if (j >= 0 && j < T.length) T[j] = c[k];
    }
  }

  const GOLD = M(["#6a3408", "#8a4a14", "#c07a1c", "#eaa92a", "#ffd54a", "#fff3a8", "#ffffff"], 0, 0, 0.3);
  const ORANGE = M(["#4e1808", "#8a2e14", "#c04a18", "#ea7020", "#ff9c32", "#ffc86a", "#ffe8b8"], 0, 0, 0.3);
  const BODY = M(["#8a809c", "#a8a0b4", "#d4ccd8", "#f4eee8", "#fffaf2", "#ffffff"], 4, 0.015);
  const CREAMY = M(["#b8a488", "#d8c8b0", "#efe4d0", "#fff8ea", "#ffffff"], 0, 0, 0.3);
  const MARK = M(["#c07a1c", "#eaa92a", "#ffd54a", "#fff3a8"], 0, 0, 0.2);

  const bottle = sprite(() => {
    layer(() => box(10, 24, 26, 38, BODY, 8));
    layer(() => box(10, 42, 26, 16, ORANGE, 1));
    line(11, 43.4, 35, 43.4, "#ffe8b8", 1); line(11, 56.6, 35, 56.6, "#8a2e14", 1);
    layer(() => box(13, 59, 20, 4, ORANGE, 2));
    for (let x = 15; x < 32; x += 2) line(x, 59.6, x, 62.4, "#c04a18", 1);
    layer(() => box(16, 18, 14, 8, ORANGE, 2));
    for (let x = 18; x < 29; x += 2.4) { line(x, 19, x, 25, "#c04a18", 1); line(x + 0.45, 19, x + 0.45, 25, "#ffc86a", 1); }
    layer(() => box(19, 13, 8, 6, BODY, 1));
    // 太陽の飾り
    layer(() => ell(23, 41, 7, 7, MARK), "#c04a18");
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8;
      layer(() => seg(23 + Math.cos(a) * 8.6, 41 + Math.sin(a) * 8.6, 23 + Math.cos(a) * 10.4, 41 + Math.sin(a) * 10.4, 0.8, 0.35, MARK), "#c07a1c");
    }
    for (const x of [20.8, 25.4]) { layer(() => ell(x, 40, 0.9, 1.2, "#6e3408"), 0); dot(x - 0.3, 39.5, "#ffffff", 1); }
    path(bez([20.6, 42.6], [23, 46], [25.6, 42.6], 10), "#6e3408", 2);
    dot(18.8, 42.6, "#ff8a72", 3); dot(27.4, 42.6, "#ff8a72", 3);
    line(14, 29, 14, 39, "#ffffff", 2); line(15.6, 26.6, 15.6, 30, "#ffffff", 1); line(33.4, 30, 33.4, 40, "#d4ccd8", 1);
    for (const y of [30, 33]) line(19, y, 28, y, "#ea7020", y === 30 ? 2 : 1);
  });
  const sx = 51, sy = 16;
  const disc = sprite(() => {
    layer(() => ell(sx, sy, 6.5, 6.5, GOLD), "#8a4a14");
    path(bez([sx - 4.4, sy], [sx - 4, sy - 4], [sx, sy - 4.6], 10), "#ffffff", 2);
  });

  function scene(f, p) {
    const t = f / N;
    const out = 0.5 - 0.5 * Math.cos(p);
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8 + t * TAU / 8;
      layer(() => seg(sx + Math.cos(a) * 8, sy + Math.sin(a) * 8, sx + Math.cos(a) * 11.4, sy + Math.sin(a) * 11.4, 1.5, 0.4, GOLD), "#8a4a14");
    }
    put(disc);
    put(bottle);
    const squeeze = bez([23, 12], [23, 12 - 9 * out], [23 + 11 * out, 10 - 2 * out], 9);
    layer(() => {
      curve(squeeze, 2.8, 2.2 + out, CREAMY);
      ell(23 + 11 * out, 11 - 3 * out, 2 + 2.2 * out, 1.8 + 1.8 * out, CREAMY);
    }, "#a9805e");
    path(squeeze.map(q => [q[0] - 0.8, q[1] - 0.8]).slice(2), "#ffffff", 1);
    // 日差しを弾く膜
    const glow = f % 12 < 6;
    const film = [];
    for (let i = 14; i >= 0; i--) { const a = Math.PI * 0.5 + i / 14 * Math.PI * 0.52; film.push([54 + Math.cos(a) * 16, 13 + Math.sin(a) * 26]); }
    layer(() => curve(film, 2.1, 2.1, M(glow ? ["#2b9c94", "#38aca0", "#8ef0ff", "#d8fbff", "#ffffff"] : ["#1d64a8", "#2b79c4", "#4eb4e4", "#8ef0ff", "#d8fbff"])), "#1d64a8");
    path(film.slice(2, 12).map(q => [q[0] - 0.4, q[1] - 0.6]), "#ffffff", 1);
    for (let i = 2; i < 14; i += 3) dot(film[i][0] + 1, film[i][1] + 1, "#d8fbff", ((f >> 2) + i) % 3 ? 1 : 3);
    for (let i = 0; i < 3; i++) {
      const u = (t * 3 + i / 3) % 1;
      const hx = 41 + i * 4, hy = 33 + i * 4;
      const x = sx - 1 + (hx - sx + 1) * u, y = sy + 9 + (hy - sy - 9) * u;
      if (u < 0.7) {
        const dx = hx - sx + 1, dy = hy - sy - 9, l = Math.hypot(dx, dy);
        line(x - dx / l * 2.4, y - dy / l * 2.4, x, y, "#ffc62c", 2);
        dot(x, y, "#fff3a8", 3);
      } else {
        const v = (u - 0.7) / 0.3;
        line(hx + 3 + v * 7, hy + 3 - v * 1.6, hx + 4.6 + v * 9, hy + 2.8 - v * 2, "#ffc62c", 2);
        dot(hx + 5.4 + v * 9, hy + 2.7 - v * 2, "#fff3a8", 2);
        spark(hx + 2, hy + 3, 4, "#8ef0ff");
      }
    }
    if (f % 24 < 8) spark(7, 18, 5, "#fff3a8");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    T = fb;
    fb.fill(0);
    scene(f, f / N * TAU);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return sunscreen_tube_hi;
}
]);
