window.pixelBatch("4671-hi",[
function(){
const thirst_gauge_hi = (() => {
  // 水分ゲージ　12fps・48コマ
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

  const STEEL = M(["#1c2136", "#3a4258", "#596582", "#8290ac", "#b4c0d6", "#e6eefa", "#ffffff"], 5, 0.05, 0.25);
  const ALERT = M(["#3c0814", "#6e1020", "#a31a2c", "#e8404a", "#ff8a72", "#ffd0c0"], 5, 0.05, 0.25);
  const GOLD = M(["#4e2408", "#8a4a14", "#c07a1c", "#eaa92a", "#ffd54a", "#fff3a8"], 0, 0, 0.3);
  const GLASS = M(["#0a0c1c", "#14182e", "#202848", "#303c64"]);
  const WATER = M(["#0a2c60", "#12407c", "#1d64a8", "#2e8ccc", "#4eb4e4", "#a8e8ff"], 4, 0.015);
  const HOT = M(["#4a0814", "#6e1020", "#a31a2c", "#d42e36", "#f4524a", "#ff8a72"], 4, 0.015);

  // しずく形の内外判定。tは先端の高さ
  function inDrop(x, y, r, tip) {
    const dx = x - 34, dy = y - 39;
    if (dx * dx + dy * dy <= r * r) return true;
    return inPoly([[34, tip], [34 + r * 0.87, 39 - r * 0.5], [34, 39], [34 - r * 0.87, 39 - r * 0.5]], x, y);
  }
  const cases = [STEEL, ALERT].map(m => sprite(() => {
    layer(() => area(12, 5, 56, 61.5, (x, y, X, Y) => {
      if (!inDrop(x, y, 22, 5)) return 0;
      const dx = x - 34, dy = y - 39, d = Math.hypot(dx, dy) || 1;
      let nx = dx / d, ny = dy / d;
      if (dy < -11) { nx = dx < 0 ? -0.87 : 0.87; ny = -0.5; }
      const rim = inDrop(x, y, 19.4, 9) ? -1 : 1;
      return sh(m, 0.56 + (-0.5 * nx - 0.6 * ny) * 0.34 * rim + (rim > 0 ? 0.04 : -0.04), X, Y);
    }));
    layer(() => area(16, 11, 52, 57, (x, y, X, Y) => {
      if (!inDrop(x, y, 17, 12)) return 0;
      return sh(GLASS, 0.35 + (x - 34) / 50 + (y - 36) / 60, X, Y);
    }), "#14182e");
  }));
  const marks = sprite(() => {
    for (let i = 0; i < 4; i++) {
      const y = 24 + i * 9;
      line(45.6, y, 50, y, i === 3 ? "#ff8a72" : "#cdd8ee", 2);
      if (i < 3) line(47.6, y + 4.5, 49.6, y + 4.5, "#8290ac", 1);
    }
    path([[22, 31], [20.2, 35.4], [19.8, 39], [20.4, 43]], "#ffffff", 2);
    line(22.4, 29.6, 23.6, 27, "#ffffff", 2); dot(21.4, 46.4, "#ffffff", 3);
    path(bez([48, 46], [45, 52], [39, 54.4], 12), "#8fb8e0", 1);
    for (const q of [[34, 58], [14, 39], [54, 39]]) {
      layer(() => ell(q[0], q[1], 2.3, 2.3, GOLD));
      dot(q[0] - 0.7, q[1] - 0.7, "#ffffff", 2);
    }
  });

  function scene(f, p) {
    const t = f / N;
    const amount = t < 0.7 ? 1 - t / 0.7 * 0.92 : 0.08 + (t - 0.7) / 0.3 * 0.92;
    const draining = t < 0.7;
    const low = amount < 0.3 && draining;
    const blink = low && f % 6 < 3;
    put(cases[blink ? 1 : 0]);
    const level = 56 - amount * 42;
    const water = low ? HOT : WATER;
    area(17, Math.max(11, level - 2), 51, 57, (x, y, X, Y) => {
      const top = level + 1.6 * Math.sin(x * 0.3 + p * 4);
      if (y < top || !inDrop(x, y, 16.6, 12.6)) return 0;
      const d = y - top;
      if (d < 0.55) return col("#ffffff");
      const dx = (x - 34) / 17;
      let v = d < 2.4 ? 0.88 : 0.66 - Math.abs(dx + 0.25) * 0.34 - (y - 38) / 70;
      if (d > 3 && y < level + 1.6 * Math.sin(x * 0.22 - p * 4 + 2) + 6) v += 0.12;
      return sh(water, v, X, Y);
    });
    for (let i = 0; i < 10; i++) {
      const u = (f / 24 + hash(i + 8)) % 1;
      const x = 24 + hash(i) * 20, y = 55 - u * (55 - level);
      if (y > level + 4) {
        const r = i % 3 === 0 ? 1.1 : 0.6;
        layer(() => ell(x, y, r, r, water), r > 1 ? "#a8e8ff" : 0);
        dot(x - r * 0.3, y - r * 0.3, "#ffffff", 2);
      }
    }
    put(marks);
    if (low && blink) { spark(10, 14, 5, "#ff8a72"); spark(58, 14, 5, "#ff8a72"); }
    else if (!draining) { spark(11, 17 + Math.sin(p * 4), 5, "#8ef0ff"); spark(57, 12, 3, "#8ef0ff"); }
    else spark(56, 16, 3, "#cdd8ee");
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
return thirst_gauge_hi;
},
function(){
const blue_ringed_octopus_hi = (() => {
  // ヒョウモンダコ　12fps・48コマ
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

  const OCHRE = M(["#4a2408", "#7a4614", "#a8681c", "#d09028", "#eeb83c", "#ffdc74", "#fff4b8"], 4, 0.06);
  const EYE = M(["#a89070", "#c8b490", "#ece0c0", "#fffaea", "#ffffff"]);
  const GLOW = M(["#1c6ad8", "#2aa8f4", "#3ae8ff", "#c8fcff"]);
  const DIM = M(["#14286c", "#1c3c98", "#2458c8", "#4a8ae8"]);

  function ring(x, y, rx, ry, on) {
    layer(() => ell(x, y, rx, ry, on ? GLOW : DIM), "#14205a");
    layer(() => ell(x, y, rx - 1.25, ry - 1.25, on ? M(["#0c3c90", "#1c6ad8"]) : M(["#4a2408", "#7a4614", "#a8681c"])), on ? "#14205a" : "#2a1438");
    if (on) { dot(x - rx + 0.8, y - 0.8, "#ffffff", 2); dot(x, y - ry + 0.6, "#d8fbff", 2); dot(x + rx - 0.7, y + 0.4, "#d8fbff", 1); }
  }
  const armRing = [false, true].map(on => sprite(() => ring(34, 34, 2.4, 2.4, on)));
  const spots = [[34, 10, 4.6, 3.6], [23, 17, 3.6, 4], [45, 17, 3.6, 4], [34, 20, 3, 2.8], [28, 42, 3, 2.4], [41, 42, 3, 2.4]];
  const skin = sprite(() => {
    layer(() => ell(34, 22, 17, 15.8, OCHRE));
    layer(() => ell(34, 36, 14, 9, OCHRE), "#a8681c");
    for (let i = 0; i < 60; i++) {
      const x = 34 + (hash(i + 4) - 0.5) * 30, y = 21 + (hash(i + 44) - 0.5) * 28;
      if (Math.pow((x - 34) / 15, 2) + Math.pow((y - 22) / 14, 2) > 1) continue;
      dot(x, y, "#a8681c", i % 5 === 0 ? 3 : 2);
      dot(x - 0.4, y - 0.4, "#ffdc74", 1);
    }
  });
  const rings = [false, true].map(on => spots.map(r => sprite(() => ring(r[0], r[1], r[2], r[3], on))));
  const faces = [false, true].map(blink => sprite(() => {
    for (const x of [26, 42]) {
      layer(() => ell(x, 31, 5.4, 5.4, EYE));
      if (blink) path(bez([x - 3.2, 31], [x, 33], [x + 3.2, 31], 10), "#251728", 2);
      else {
        const ix = x + (x < 34 ? 0.6 : -0.6);
        layer(() => ell(ix, 32, 2.9, 3.5, "#14101c"), "#6a340c");
        dot(ix - 1, 30.4, "#ffffff", 4); dot(ix + 1.1, 33.8, "#c8fcff", 2);
        path(bez([x - 4.6, 28], [x, 24.6], [x + 4.6, 28], 14), "#7a4614", 1);
      }
    }
    path(bez([31.6, 36.8], [34, 39.6], [36.4, 36.8], 10), "#4a2408", 2);
    for (const x of [21, 47]) {
      area(x - 2.4, 35, x + 2.4, 38, (lx, ly, X, Y) => {
        const d = Math.hypot((lx - x) / 2.3, (ly - 36.5) / 1.3);
        if (d > 1 || (d > 0.6 && (X + Y) % 2)) return 0;
        return col("#ff8a72");
      });
    }
  }));
  const ARMS = [
    [[25, 36], [13, 38], [9, 29]], [[43, 36], [55, 38], [59, 29]],
    [[26, 40], [15, 47], [7, 46]], [[42, 40], [53, 47], [61, 46]],
    [[29, 42], [22, 54], [11, 56]], [[39, 42], [46, 54], [57, 56]],
    [[32, 42], [33, 51], [23, 58]], [[36, 42], [35, 53], [45, 58]]
  ];

  function scene(f, p) {
    const bob = Math.sin(p);
    const lit = Math.floor(f / 4) % 4;
    ARMS.forEach((a, i) => {
      const w = Math.sin(p * 2 + i * 1.6);
      const mid = [a[1][0] + 1.5 * Math.sin(p * 2 + i * 1.6 + 1.5), a[1][1] + 2 * w];
      const end = [a[2][0] + 1.2 * Math.cos(p * 2 + i * 1.6), a[2][1] - 2.2 * w];
      const c = bez(a[0], mid, end, 12);
      layer(() => curve(c, 4.6, 1.3, OCHRE));
      for (let k = 2; k < 12; k += 2) {
        const q = c[k], n = c[k + 1], dx = n[0] - q[0], dy = n[1] - q[1], l = Math.hypot(dx, dy) || 1;
        const s = dx >= 0 ? 1 : -1, r = 4.6 - k * 0.27;
        const x = q[0] - dy / l * s * r * 0.55, y = q[1] + dx / l * s * r * 0.55;
        dot(x, y, "#ffdc74", 2); dot(x + 0.5, y + 0.5, "#a8681c", 1);
      }
      const q = c[7];
      put(armRing[(i + lit) % 4 === 0 ? 1 : 0], q[0] - 34, q[1] - 34);
    });
    put(skin, 0, bob);
    spots.forEach((r, i) => put(rings[(i + lit) % 4 === 1 || (i + lit) % 4 === 3 ? 1 : 0][i], 0, bob));
    put(faces[f % 48 > 44 ? 1 : 0], 0, bob);
    for (let i = 0; i < 3; i++) {
      const u = (f / 48 + i / 3) % 1;
      const x = 8 + i * 2 + (i === 2 ? 48 : 0), y = 24 - u * 18, r = 1.2 + i * 0.25;
      layer(() => area(x - r, y - r, x + r, y + r, (lx, ly) => {
        const d = Math.hypot(lx - x, ly - y) / r;
        if (d > 1 || d < 0.45) return 0;
        return col(lx - x + ly - y < 0 ? "#e8fbff" : "#4eb4e4");
      }), "#1c4a78");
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
return blue_ringed_octopus_hi;
},
function(){
const cait_sith_hi = (() => {
  // 妖精猫ケットシー　12fps・48コマ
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

  const GOLD = M(["#4e2408", "#8a4a14", "#c07a1c", "#eaa92a", "#ffd54a", "#fff3a8", "#ffffff"], 5, 0.05, 0.3);
  const FUR = M(["#0c0812", "#14101c", "#231a30", "#342846", "#4a3a62", "#7a68a0", "#a894cc"], 7, 0.08);
  const CAPE = M(["#062018", "#0e3a2a", "#17603a", "#238a48", "#3cb458", "#7ad874", "#b4f0a0"], 3, 0.035);
  const BIB = M(["#8c90b0", "#cdd2ea", "#eef0fa", "#ffffff"], 7, 0.1);
  const EYE = M(["#5a7410", "#8aa818", "#b8d820", "#e4f83c", "#fbff9a"]);
  const MUZZLE = M(["#342846", "#4a3a62", "#63527e", "#7a68a0"], 7, 0.08);

  const heads = [false, true].map(closed => sprite(() => {
    const hy = 24;
    layer(() => {
      poly([[21, hy - 1], [20, hy - 17], [32, hy - 9]], FUR, -0.1);
      poly([[47, hy - 1], [48, hy - 17], [36, hy - 9]], FUR, -0.1);
    });
    const PINK = M(["#7a2444", "#a23a5e", "#d45a7c", "#f48098"], 7, 0.08);
    layer(() => poly([[23, hy - 6], [22, hy - 13.6], [28, hy - 9]], PINK), "#342846");
    layer(() => poly([[45, hy - 6], [46, hy - 13.6], [40, hy - 9]], PINK), "#342846");
    layer(() => { ell(34, hy, 14, 11.5, FUR); poly([[22, hy], [18, hy + 6], [25, hy + 8]], FUR, -0.25); poly([[46, hy], [50, hy + 6], [43, hy + 8]], FUR, -0.4); });
    if (closed) {
      path([[25, hy + 1], [27.4, hy + 2.8], [30.4, hy + 1]], "#ffd54a", 2);
      path([[37.6, hy + 1], [40.6, hy + 2.8], [43, hy + 1]], "#ffd54a", 2);
    } else {
      for (const x of [28, 40]) {
        layer(() => ell(x, hy + 1, 3.8, 4, EYE));
        layer(() => ell(x + 0.2, hy + 1.4, 1.1, 3, "#14101c"), "#5a7410");
        layer(() => ell(x - 1.4, hy - 0.6, 1.1, 1.2, "#ffffff"), 0);
        dot(x + 1.6, hy + 3, "#ffffff", 2);
      }
    }
    layer(() => ell(34, hy + 7, 5.5, 3, MUZZLE), "#231a30");
    layer(() => poly([[32.4, hy + 5], [35.8, hy + 5], [34.1, hy + 6.8]], M(["#d45a7c", "#f48098", "#ffaab6"])), "#6e1c38");
    path([[34.1, hy + 6.8], [34.1, hy + 8]], "#14101c", 1);
    path(bez([31.8, hy + 7.8], [33, hy + 9.4], [34.1, hy + 8], 8), "#14101c", 1);
    path(bez([34.1, hy + 8], [35.2, hy + 9.4], [36.4, hy + 7.8], 8), "#14101c", 1);
    for (const s of [-1, 1]) {
      path(bez([34 + s * 8, hy + 6], [34 + s * 13, hy + 4], [34 + s * 18, hy + 4], 12), "#cdd2ea", 1);
      path(bez([34 + s * 8, hy + 7.6], [34 + s * 13, hy + 7.6], [34 + s * 17, hy + 9.4], 12), "#cdd2ea", 1);
      for (const k of [0, 1.4]) dot(34 + s * (3 + k), hy + 6.4 + k * 0.6, "#a894cc", 1);
    }
    layer(() => ell(34, hy + 12, 2.4, 2.4, GOLD));
    dot(34, hy + 12, "#238a48", 3); dot(33.6, hy + 11.6, "#b4f0a0", 1);
    layer(() => poly([[27, hy - 9], [27, hy - 18], [31, hy - 14], [34, hy - 19], [37, hy - 14], [41, hy - 18], [41, hy - 9]], GOLD, 0.06));
    line(27.6, hy - 10.6, 40.6, hy - 10.6, "#8a4a14", 2); line(27.6, hy - 11.8, 40.6, hy - 11.8, "#fff3a8", 1);
    layer(() => ell(34, hy - 12.8, 1.5, 1.3, M(["#6e1020", "#d42e36", "#ff8a72"])), "#4e2408");
    for (const x of [29.6, 38.6]) layer(() => ell(x, hy - 12.4, 0.8, 0.8, M(["#2b479c", "#62a2ec", "#d0ecff"])), "#4e2408");
    for (const q of [[27, hy - 18], [34, hy - 19], [41, hy - 18]]) layer(() => ell(q[0], q[1], 1.1, 1.1, GOLD));
  }));

  function scene(f, p) {
    const bow = Math.pow(Math.max(0, Math.sin(p)), 0.7);
    const d = 6 * bow, w = Math.sin(p * 2);
    const tx = 52 + 3 * Math.cos(p), ty = 30 + 4 * Math.sin(p);
    const curl = [];
    for (let i = 0; i <= 14; i++) { const a = i / 14 * 4.4; curl.push([tx + Math.cos(a) * (6 - i * 0.26), ty + Math.sin(a) * (6 - i * 0.26)]); }
    layer(() => curve(bez([40, 52], [58, 56], curl[0], 10).concat(curl.slice(1)), 3.2, 2, FUR));
    // マント（ひだの陰影）
    const cape = [[25, 30 + d], [43, 30 + d], [53 + 2 * w, 55], [46, 53], [40, 58], [30, 56], [23, 58], [13 - w, 54]];
    layer(() => area(11, 30, 56, 59, (x, y, X, Y) => {
      if (!inPoly(cape, x, y)) return 0;
      const k = (y - 30 - d) / (28 - d), spread = 8 + k * 14;
      const u = (x - 34) / spread;
      const v = 0.6 - u * 0.22 + Math.sin(u * 8 + w * k) * 0.17 * k - k * 0.1;
      return sh(CAPE, v, X, Y);
    }));
    path([[13.6 - w, 53], [23, 56.6], [30, 54.8], [40, 56.6], [46, 51.8], [52.4 + 2 * w, 53.6]], "#eaa92a", 1);
    layer(() => { seg(29, 48, 28, 58, 4.4, 3.4, FUR); seg(39, 48, 40, 58, 4.4, 3.4, FUR); });
    layer(() => { ell(26, 60, 5.4, 3, FUR); ell(42, 60, 5.4, 3, FUR); });
    for (const x of [23, 25.6, 41.8, 44.4]) line(x, 60.6, x, 62, "#a894cc", 1);
    layer(() => curve([[34, 34 + d], [34, 49]], 7.5, 9, FUR));
    layer(() => poly([[28, 34 + d], [40, 34 + d], [39.6, 43 + d / 3], [37, 45], [36.4, 49], [34, 47.4], [32.4, 51], [31, 46], [28.8, 44 + d / 3]], BIB, 0.06), "#4a3a62");
    layer(() => curve([[28, 36 + d], [22, 42 + d / 2], [30 - 2 * bow, 43 + d / 3]], 3.4, 2.8, FUR));
    layer(() => curve([[40, 36 + d], [48 + 2 * bow, 40], [46 + 5 * bow, 46 - 4 * bow]], 3.4, 2.8, FUR));
    put(heads[bow > 0.55 ? 1 : 0], 0, d);
    if (f % 24 < 10) spark(11, 16, 5, "#fff3a8"); else spark(58, 12, 5, "#fff3a8");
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
return cait_sith_hi;
},
function(){
const casquette_cap_hi = (() => {
  // キャスケット帽　12fps・48コマ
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

  const GOLD = M(["#4e2408", "#8a4a14", "#c07a1c", "#eaa92a", "#ffd54a", "#fff3a8"], 0, 0, 0.3);
  const TWEED = M(["#4a3426", "#6a4e3a", "#8e7052", "#b09474", "#d0b898", "#ecdcc0", "#fff4dc"], 3, 0.05);
  const CHECK = M(["#140c0c", "#2c1c1c", "#3e2a26", "#543a30", "#6e503e", "#8e7052", "#b09474"], 3, 0.05);
  const BRIM = M(["#2c1c1c", "#3e2a26", "#6e503e", "#8e7052", "#b09474", "#d0b898"], 3, 0.04);
  const SHADOW = M(["#8f93b4", "#aab2cc"]);
  // 千鳥格子（8画素角の繰り返し）
  const HOUND = ["#..#####", "...#####", "..#.####", ".###.###", "####....", "###.....", "##....#.", "#....###"];

  function scene(f, p) {
    const u = (f % 24) / 24;
    const air = u < 0.6 ? Math.sin(u / 0.6 * Math.PI) : 0;
    const sq = u < 0.6 ? 0 : Math.sin((u - 0.6) / 0.4 * Math.PI);
    const dy = -8 * air + 2 * sq;
    const cx = 34, cy = 34 + dy + sq * 2, rx = 26 + sq * 2 - air, ry = 18 - sq * 3 + air;
    layer(() => ell(34, 60, 20 - air * 7 + sq * 3, 2.6, SHADOW), "#8f93b4");
    layer(() => ell(34, cy + 14, 23 + sq, 8 - sq, CHECK));
    const lobes = [[cx, cy, rx, ry], [cx - 14, cy + 4, rx * 0.45, ry * 0.65], [cx + 14, cy + 4, rx * 0.45, ry * 0.65]];
    const ox = R(cx * Z), oy = R(cy * Z);
    layer(() => area(cx - rx - 1, cy - ry, cx + rx + 1, cy + ry, (x, y, X, Y) => {
      let hit = null, d = 1;
      for (let i = 0; i < 3; i++) {
        const L = lobes[i], nx = (x - L[0]) / L[2], ny = (y - L[1]) / L[3], q = nx * nx + ny * ny;
        if (q < 1) { hit = L; d = q; if (i === 0) break; }
      }
      if (!hit) return 0;
      const nx = (x - cx) / (rx * 1.08), ny = (y - cy) / (ry * 1.04), q = Math.min(0.97, nx * nx + ny * ny);
      let v = light(nx, ny, Math.sqrt(1 - q));
      if (y > cy + ry * 0.55) v -= 0.12;
      const dark = HOUND[(Y - oy) & 7][(X - ox) & 7] === "#";
      return dark ? sh(CHECK, v + 0.02, X, Y) : sh(TWEED, v + 0.12, X, Y);
    }));
    // はぎ目
    const bx = cx, by = cy - ry + 5;
    for (const q of [[-rx + 2, 4], [-rx * 0.72, ry * 0.72], [-rx * 0.3, ry - 1], [rx * 0.3, ry - 1], [rx * 0.72, ry * 0.72], [rx - 2, 4], [-rx * 0.7, -ry * 0.55], [rx * 0.7, -ry * 0.55]]) {
      const seam = bez([bx, by], [cx + q[0] * 0.85, by + (cy + q[1] - by) * 0.15], [cx + q[0], cy + q[1]], 16);
      path(seam, "#1e1210", 2);
      for (let k = 2; k < 15; k += 2) line(seam[k][0] - 0.9, seam[k][1], (seam[k][0] + seam[k + 1][0]) / 2 - 0.9, (seam[k][1] + seam[k + 1][1]) / 2, "#ecdcc0", 1);
    }
    // 前帯とつば先
    layer(() => curve(bez([cx - 20, cy + 11], [cx, cy + 20], [cx + 20, cy + 11], 18), 2.4, 2.4, CHECK));
    path(bez([cx - 19, cy + 10], [cx, cy + 18.8], [cx + 19, cy + 10], 26), "#8e7052", 1);
    layer(() => curve(bez([cx - 21, cy + 15], [cx, cy + 27], [cx + 21, cy + 15], 22), 2.6, 2.6, BRIM));
    path(bez([cx - 19, cy + 15], [cx, cy + 25.4], [cx + 19, cy + 15], 28), "#ecdcc0", 1);
    for (const s of [-1, 1]) {
      layer(() => ell(cx + s * 19, cy + 12, 2.2, 2.2, GOLD), "#4e2408");
      dot(cx + s * 19 - 0.7, cy + 11.3, "#ffffff", 2);
    }
    layer(() => ell(bx, by - 4 - air, 4, 3, CHECK));
    path(bez([bx - 2.8, by - 4.4 - air], [bx - 2, by - 6.4 - air], [bx + 0.6, by - 6.4 - air], 8), "#d0b898", 2);
    if (sq > 0.5) {
      for (const s of [-1, 1]) {
        line(34 + s * 24, 58, 34 + s * 28, 56, "#8f93b4", 2);
        line(34 + s * 25, 61, 34 + s * 29, 61, "#8f93b4", 2);
      }
    }
    if (air > 0.7) spark(57, 12, 5, "#ffd54a");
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
return casquette_cap_hi;
},
function(){
const lurou_fan_hi = (() => {
  // ルーローハン　12fps・48コマ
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

  const GREEN = M(["#0c2c20", "#143d2c", "#1f6238", "#348c42", "#5cb84c", "#a0e06a", "#d8f8b0"], 4, 0.06);
  const STEM = M(["#5a8a48", "#8cb870", "#c4e4a0", "#e8f8cc", "#fbffe8"]);
  const INNER = M(["#8f93b4", "#b8bdd6", "#dadfee", "#f2f4fb", "#ffffff"]);
  const BOWL = M(["#101848", "#1c2a66", "#2b479c", "#3f70cc", "#62a2ec", "#a8d6ff", "#e0f2ff"], 0, 0, 0.2);
  const RICE = M(["#a89898", "#c4b8b8", "#dcd4cc", "#f2ece2", "#fffaf0", "#ffffff"], 0);
  const PORK = M(["#240a04", "#3a1408", "#62240a", "#8e3c0e", "#bc5e16", "#ee9a36", "#ffd27a"], 4, 0.07, 0.2);
  const SHELL = M(["#7a3a10", "#a85a1c", "#d8904a", "#f4c884", "#fce4b8"], 4, 0.03);
  const WHITE = M(["#a89070", "#c8b090", "#efe0c4", "#fffaea", "#ffffff"], 0, 0, 0.2);
  const YOLK = M(["#7a2c04", "#b84a08", "#e47410", "#ff9c20", "#ffc840", "#ffe878", "#fffac8"], 4, 0.04, 0.3);

  const meat = [[28, 26, 4], [35, 23, 4.4], [31, 31, 4.6], [39, 29, 4], [24, 36, 4], [38, 37, 4.4], [31, 39, 4], [45, 39, 3.8], [26, 30, 3.4], [34, 34, 4.2]];
  const back = sprite(() => {
    layer(() => box(23, 56, 23, 7, BOWL, 2));
    layer(() => ell(34, 36, 29, 10.5, INNER));
    layer(() => ell(34, 36, 26, 8.5, BOWL), 0);
    layer(() => { ell(34, 33, 24, 11, RICE); ell(24, 32, 11, 8, RICE); ell(44, 31, 12, 9, RICE); });
    // 米粒
    for (let i = 0; i < 90; i++) {
      const x = 12 + hash(i) * 44, y = 26 + hash(i + 140) * 15;
      if (Math.pow((x - 34) / 22, 2) + Math.pow((y - 33) / 9.6, 2) > 1) continue;
      const a = hash(i + 260) * Math.PI;
      line(x, y, x + Math.cos(a) * 0.9, y + Math.sin(a) * 0.6, "#ffffff", 2);
      line(x + 0.3, y + 0.8, x + Math.cos(a) * 0.9 + 0.3, y + Math.sin(a) * 0.6 + 0.8, "#c4b8b8", 1);
    }
    layer(() => { ell(15, 29, 5, 10, GREEN, -0.75); ell(21, 24, 4.5, 9, GREEN, -0.25); });
    for (const v of [[19, 34, 12, 25], [22, 32, 20, 18]]) {
      line(v[0], v[1], v[2], v[3], "#d8f8b0", 2);
      for (const k of [0.35, 0.65]) {
        const x = v[0] + (v[2] - v[0]) * k, y = v[1] + (v[3] - v[1]) * k;
        line(x, y, x - 3, y - 1.4, "#a0e06a", 1); line(x, y, x + 2, y - 3, "#a0e06a", 1);
      }
    }
    layer(() => { seg(19, 35, 17, 33, 3, 2.4, STEM); seg(23, 34, 22, 30, 2.8, 2, STEM); });
    // 刻み豚肉
    meat.forEach((m, i) => {
      const pts = [[m[0] - m[2], m[1] - 1], [m[0] - 1, m[1] - m[2]], [m[0] + m[2], m[1] - 2], [m[0] + m[2] - 1, m[1] + m[2] - 1], [m[0] - m[2] + 2, m[1] + m[2]]];
      layer(() => poly(pts, PORK, -0.04), "#2a0c04");
      path([pts[0], pts[1], pts[2]], "#ee9a36", 1);
      line(m[0] - 1.4, m[1] - m[2] + 1.8, m[0] + 0.6, m[1] - m[2] + 1.6, "#ffd27a", 2);
      if (i % 2) { path([[m[0] - 2.4, m[1] + 0.8], [m[0] - 0.6, m[1] + 1], [m[0] + 1.4, m[1] + 2.2]], "#f4d8a0", 2); line(m[0] - 2, m[1] + 1.8, m[0] + 0.6, m[1] + 2.6, "#c89050", 1); }
    });
    for (const s of [[20, 40], [42, 42], [27, 43], [49, 37], [35, 43]]) {
      layer(() => ell(s[0] + 1.5, s[1] + 1, 1.8, 1.1, PORK), 0);
      dot(s[0] + 1, s[1] + 0.6, "#ffd27a", 1); dot(s[0] + 1.4, s[1] + 2.4, "#bc5e16", 2);
    }
    // 煮卵
    layer(() => ell(47, 27, 9.5, 11.5, SHELL, 0.45), "#3a1408");
    layer(() => ell(47, 27, 7.4, 9.4, WHITE, 0.45), "#d8904a");
    layer(() => ell(46.5, 28, 4.8, 5.8, YOLK, 0.45), "#e47410");
    layer(() => ell(44.4, 25.4, 1.4, 1, "#ffffff", -0.6), 0);
    dot(48.4, 31, "#fffac8", 2);
  });
  const front = sprite(() => {
    const rimY = x => 36 + 9.5 * Math.sqrt(Math.max(0, 1 - Math.pow((x - 34) / 29, 2)));
    layer(() => area(5, 36, 63, 58, (x, y, X, Y) => {
      const nx = (x - 34) / 29, ny = (y - 36) / 22;
      if (y < rimY(x) || nx * nx + ny * ny > 1) return 0;
      return sh(BOWL, 0.82 - Math.abs(nx + 0.35) * 0.55 - ny * 0.28 + (ny > 0.82 ? -0.08 : 0), X, Y);
    }));
    const lip = [], lip2 = [];
    for (let x = 5.6; x <= 62.4; x += 0.8) { lip.push([x, rimY(x) + 0.3]); lip2.push([x, rimY(x) + 1.2]); }
    path(lip, "#ffffff", 2); path(lip2, "#dadfee", 1);
    // 青海波の染め付け
    for (let x = 14; x <= 56; x += 6) {
      const y = rimY(x) + 6.4;
      for (const r of [2.6, 1.3]) {
        const arc = [];
        for (let k = 0; k <= 10; k++) { const a = Math.PI + k / 10 * Math.PI; arc.push([x + Math.cos(a) * r, y + Math.sin(a) * r * 0.85]); }
        path(arc, x > 42 ? "#a8d6ff" : "#fffaf0", 1);
      }
    }
    path(bez([11, 47.6], [13, 53], [19, 55.6], 12), "#e0f2ff", 2);
  });

  function scene(f) {
    put(back);
    const gx = f / N * 40;
    for (const m of meat) {
      const k = m[0] - 22 - gx + 8;
      if (Math.abs(k) < 5) {
        line(m[0] + 0.6, m[1] - 1.6, m[0] + 2.6, m[1] - 0.6, "#ffffff", 2);
        dot(m[0] + 1.4, m[1] + 0.6, "#fff0b0", 2);
      }
    }
    put(front);
    if (f % 24 < 9) spark(51, 21, 5, "#fff3a8");
    for (let i = 0; i < 2; i++) for (let k = 0; k < 20; k++) {
      const v = (k + (f % 8) / 1.1) / 27;
      const x = 29 + i * 11 + Math.sin(v * 8 + i * 2) * 2.4, y = 18 - v * 13;
      if (((k >> 1) + i) % 4 !== 3) { dot(x, y, "#b8bdd6", k < 13 ? 2 : 1); dot(x + 0.8, y, "#dadfee", 1); }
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
return lurou_fan_hi;
},
function(){
const bar_counter_hi = (() => {
  // 小さなバーカウンター　12fps・48コマ
  const Z = 2.38;
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(S * S), tmp = new Uint32Array(S * S);
  const post = [];
  let tgt = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const OX = 82 - 34 * Z, OY = 82 - 34 * Z;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  // 色の並びを多段階の階調に展開する
  function R(list, steps) {
    const src = list.split(" ").map(h => hex("#" + h)), n = steps || src.length * 3 - 2, out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + 0.5 + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.75);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.62 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.38; }
  // 質感: 木目・石肌・金属の筋・織り目
  function wood(lx, ly) {
    const w = vn(lx * 0.16, ly * 0.45) * 5;
    return Math.sin(ly * 3.1 + w * 2.2) * 0.07 + (vn(lx * 0.5, ly * 2.4) - 0.5) * 0.16;
  }
  function stone(lx, ly) { const h = h2(lx * 2.4, ly * 2.4); return (fbm(lx * 0.45, ly * 0.45) - 0.5) * 0.28 + (h > 0.93 ? -0.1 : h < 0.05 ? 0.1 : 0); }
  function brush(lx, ly) { return (vn(lx * 0.25, ly * 3.2) - 0.5) * 0.16; }
  function weave(x, y) { return ((x + y * 2) & 3) === 0 ? -0.08 : ((x * 2 + y) & 3) === 1 ? 0.05 : 0; }
  // 左上からの光
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  function mark(xa, ya, xb, yb) { if (xa < bx0) bx0 = xa; if (ya < by0) by0 = ya; if (xb > bx1) bx1 = xb; if (yb > by1) by1 = yb; }
  // 多角形（走査線塗り）。fn(lx,ly,x,y)
  function poly(p, fn) {
    const q = p.map(v => [v[0] * Z + OX, v[1] * Z + OY]);
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    for (const v of q) { a = Math.min(a, v[1]); b = Math.max(b, v[1]); c = Math.min(c, v[0]); d = Math.max(d, v[0]); }
    const ya = Math.max(0, Math.floor(a)), yb = Math.min(S - 1, Math.ceil(b)), isC = typeof fn === "number";
    mark(Math.max(0, Math.floor(c)), ya, Math.min(S - 1, Math.ceil(d)), yb);
    const xs = [];
    for (let y = ya; y <= yb; y++) {
      const yc = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const u = q[i], v = q[j];
        if ((u[1] <= yc) !== (v[1] <= yc)) xs.push(u[0] + (v[0] - u[0]) * (yc - u[1]) / (v[1] - u[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const e = Math.min(S - 1, Math.ceil(xs[k + 1] - 0.5) - 1);
        for (let x = Math.max(0, Math.ceil(xs[k] - 0.5)); x <= e; x++) {
          const col = isC ? fn : fn((x + 0.5 - OX) / Z, (yc - OY) / Z, x, y);
          if (col) tgt[y * S + x] = col;
        }
      }
    }
  }
  // 楕円。fn(nx,ny,nz,lx,ly,x,y)
  function ell(cx, cy, rx, ry, fn) {
    const px = cx * Z + OX, py = cy * Z + OY, ax = rx * Z, ay = ry * Z, isC = typeof fn === "number";
    const xa = Math.max(0, Math.floor(px - ax)), xb = Math.min(S - 1, Math.ceil(px + ax));
    const ya = Math.max(0, Math.floor(py - ay)), yb = Math.min(S - 1, Math.ceil(py + ay));
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ny = (y + 0.5 - py) / ay;
      for (let x = xa; x <= xb; x++) {
        const nx = (x + 0.5 - px) / ax, d = nx * nx + ny * ny;
        if (d > 1) continue;
        const col = isC ? fn : fn(nx, ny, Math.sqrt(1 - d), (x + 0.5 - OX) / Z, (y + 0.5 - OY) / Z, x, y);
        if (col) tgt[y * S + x] = col;
      }
    }
  }
  // 太さが変わる棒。fn(nx,ny,nz,lx,ly,x,y,t,s)
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const ax = x0 * Z + OX, ay = y0 * Z + OY, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    const q0 = r0 * Z, q1 = r1 * Z, m = Math.max(q0, q1), isC = typeof fn === "number";
    const xa = Math.max(0, Math.floor(Math.min(ax, ax + dx) - m)), xb = Math.min(S - 1, Math.ceil(Math.max(ax, ax + dx) + m));
    const ya = Math.max(0, Math.floor(Math.min(ay, ay + dy) - m)), yb = Math.min(S - 1, Math.ceil(Math.max(ay, ay + dy) + m));
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const ex = x + 0.5 - ax, ey = y + 0.5 - ay;
        let t = (ex * dx + ey * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const u = ex - t * dx, v = ey - t * dy, r = q0 + (q1 - q0) * t, d = (u * u + v * v) / (r * r);
        if (d > 1) continue;
        const col = isC ? fn : fn(u / r, v / r, Math.sqrt(1 - d), (x + 0.5 - OX) / Z, (y + 0.5 - OY) / Z, x, y, t, (ey * dx - ex * dy) / len / r);
        if (col) tgt[y * S + x] = col;
      }
    }
  }
  // 曲がった管。pts=[x,y,半径] の列。fn(nx,ny,nz,u,side,lx,ly,x,y)
  const near = new Float32Array(S * S), nearI = new Int16Array(S * S);
  function tube(pts, fn) {
    const q = pts.map(p => [p[0] * Z + OX, p[1] * Z + OY, p[2] * Z]);
    let xa = S, ya = S, xb = 0, yb = 0;
    for (const p of q) {
      xa = Math.min(xa, Math.max(0, Math.floor(p[0] - p[2]))); xb = Math.max(xb, Math.min(S - 1, Math.ceil(p[0] + p[2])));
      ya = Math.min(ya, Math.max(0, Math.floor(p[1] - p[2]))); yb = Math.max(yb, Math.min(S - 1, Math.ceil(p[1] + p[2])));
    }
    for (let y = ya; y <= yb; y++) near.fill(2, y * S + xa, y * S + xb + 1);
    for (let k = 0; k < q.length; k++) {
      const p = q[k], r = p[2];
      for (let y = Math.max(0, Math.floor(p[1] - r)); y <= Math.min(S - 1, Math.ceil(p[1] + r)); y++)
        for (let x = Math.max(0, Math.floor(p[0] - r)); x <= Math.min(S - 1, Math.ceil(p[0] + r)); x++) {
          const u = x + 0.5 - p[0], v = y + 0.5 - p[1], d = (u * u + v * v) / (r * r), i = y * S + x;
          if (d <= 1 && d < near[i]) { near[i] = d; nearI[i] = k; }
        }
    }
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x, d = near[i];
      if (d > 1) continue;
      const k = nearI[i], p = q[k], m = q[Math.max(0, k - 1)], n = q[Math.min(q.length - 1, k + 1)];
      const nx = (x + 0.5 - p[0]) / p[2], ny = (y + 0.5 - p[1]) / p[2], tx = n[0] - m[0], ty = n[1] - m[1];
      const col = typeof fn === "number" ? fn : fn(nx, ny, Math.sqrt(1 - d), k /(q.length - 1), (ny * tx - nx * ty) / (Math.hypot(tx, ty) || 1), (x + 0.5 - OX) / Z, (y + 0.5 - OY) / Z, x, y);
      if (col) tgt[i] = col;
    }
  }
  // 面取りした角丸の板
  function box(x0, y0, x1, y1, rad, rp, base, tex, bw) {
    const b = bw === undefined ? 1 : bw;
    const xa = Math.max(0, Math.round(x0 * Z + OX)), xb = Math.min(S - 1, Math.round(x1 * Z + OX) - 1);
    const ya = Math.max(0, Math.round(y0 * Z + OY)), yb = Math.min(S - 1, Math.round(y1 * Z + OY) - 1);
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5 - OY) / Z, qy = Math.max(y0 + rad - ly, ly - y1 + rad, 0);
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5 - OX) / Z, qx = Math.max(x0 + rad - lx, lx - x1 + rad, 0);
        if (qx * qx + qy * qy > rad * rad) continue;
        let v = base;
        if (ly < y0 + b) v += 0.24; else if (ly > y1 - b) v -= 0.25;
        if (lx < x0 + b) v += 0.15; else if (lx > x1 - b) v -= 0.2;
        v += 0.1 - 0.1 * ((lx - x0) / (x1 - x0) + (ly - y0) / (y1 - y0));
        if (tex) v += tex(lx, ly, x, y);
        tgt[y * S + x] = pick(rp, v, x, y);
      }
    }
  }
  // 縦向きの円柱
  function cyl(x0, y0, x1, y1, rp, bias, tex) {
    const cx = (x0 + x1) / 2, hw = (x1 - x0) / 2;
    box(x0, y0, x1, y1, 0, rp, 0, (lx, ly, x, y) => {
      const n = cl((lx - cx) / hw, -1, 1), s = Math.abs(n + 0.45) < 0.14 ? 0.2 : 0;
      return Math.sqrt(1 - n * n * 0.85) * 0.72 - n * 0.3 + 0.06 + s + (bias || 0) + (tex ? tex(lx, ly, x, y) : 0) - 0.05;
    }, 0);
  }
  // よくある陰影
  function ball(rp, bias, tex) {
    return (nx, ny, nz, lx, ly, x, y) => pick(rp, lt(nx, ny, nz) + (bias || 0) + (tex ? tex(lx, ly, x, y) : 0), x, y);
  }
  function flat(rp, v, tex) { return (lx, ly, x, y) => pick(rp, v + (tex ? tex(lx, ly, x, y) : 0), x, y); }
  // 太さ w 画素の線
  function line(x0, y0, x1, y1, c, w) {
    const ax = x0 * Z + OX, ay = y0 * Z + OY, bx = x1 * Z + OX, by = y1 * Z + OY, k = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n - k / 2), y = Math.round(ay + (by - ay) * i / n - k / 2);
      for (let v = 0; v < k; v++) for (let u = 0; u < k; u++) {
        const X = x + u, Y = y + v;
        if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) tgt[Y * S + X] = c;
      }
    }
    mark(Math.max(0, Math.floor(Math.min(ax, bx)) - k), Math.max(0, Math.floor(Math.min(ay, by)) - k), Math.min(S - 1, Math.ceil(Math.max(ax, bx)) + k), Math.min(S - 1, Math.ceil(Math.max(ay, by)) + k));
  }
  function ink(c) { return pack(20 + (c & 255) * 0.25, 10 + ((c >> 8) & 255) * 0.2, 28 + ((c >> 16) & 255) * 0.24); }
  // 別バッファの絵を輪郭つきで重ねる
  function merge(src, dst, xa, ya, xb, yb, dx, dy, edge) {
    for (let y = Math.max(0, ya - 1); y <= Math.min(S - 1, yb + 1); y++) {
      const ty = y + dy;
      if (ty < 1 || ty >= S - 1) continue;
      for (let x = Math.max(0, xa - 1); x <= Math.min(S - 1, xb + 1); x++) {
        const tx = x + dx;
        if (tx < 1 || tx >= S - 1) continue;
        const i = y * S + x, j = ty * S + tx, c = src[i];
        if (c) dst[j] = c;
        else if (edge !== 0 && dst[j]) {
          const n = src[i - 1] || src[i + 1] || src[i - S] || src[i + S];
          if (n) dst[j] = edge || ink(n);
        }
      }
    }
  }
  // 部品ごとに描いて境目に輪郭を入れる
  function part(fn, edge) {
    const base = tgt;
    tgt = tmp; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    tgt = base;
    if (bx1 < 0) return;
    const xa = bx0, ya = by0, xb = bx1, yb = by1;
    merge(tmp, base, xa, ya, xb, yb, 0, 0, edge);
    for (let y = ya; y <= yb; y++) tmp.fill(0, y * S + xa, y * S + xb + 1);
  }
  // 動かない部分は最初に一度だけ描いておく
  function layer(fn) {
    const d = new Uint32Array(S * S), base = tgt;
    tgt = d; fn(); tgt = base;
    let xa = S, ya = S, xb = -1, yb = -1;
    for (let i = 0; i < S * S; i++) {
      if (!d[i]) continue;
      const x = i % S, y = (i / S) | 0;
      if (x < xa) xa = x; if (x > xb) xb = x; if (y < ya) ya = y; if (y > yb) yb = y;
    }
    return { d, xa, ya, xb, yb };
  }
  function blit(L, dx, dy, edge) { merge(L.d, tgt, L.xa, L.ya, L.xb, L.yb, dx || 0, dy || 0, edge); }
  // 輪郭の上に置く光や粒
  function dot(x, y, c, w, h) { post.push([Math.round(x * Z + OX), Math.round(y * Z + OY), w || 2, h || w || 2, c]); }
  function spark(x, y, r, c) {
    const px = Math.round(x * Z + OX), py = Math.round(y * Z + OY), k = Math.round(r * Z), w = hex("#ffffff");
    post.push([px - 1, py - 1, 3, 3, w]);
    for (let i = 2; i <= k; i++) {
      const col = i <= k / 2 ? w : c, t = i <= k / 2 ? 2 : 1;
      post.push([px - i, py, 1, t, col], [px + i, py, 1, t, col], [px, py - i, t, 1, col], [px, py + i, t, 1, col]);
    }
    post.push([px - 2, py - 2, 1, 1, c], [px + 2, py - 2, 1, 1, c], [px - 2, py + 2, 1, 1, c], [px + 2, py + 2, 1, 1, c]);
  }
  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i + S] || fb[i - 1] || fb[i + 1];
        data[i] = n ? ink(n) : 0;
      }
    }
    for (const p of post) {
      for (let v = 0; v < p[3]; v++) for (let u = 0; u < p[2]; u++) {
        const x = p[0] + u, y = p[1] + v;
        if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = p[4];
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }
  const WH = hex("#ffffff"), INK = hex("#251728");

  const WOOD = R("3a1610 5c2a1a 8a421f b5642c d88a3e f0ad5c ffd28c");
  const DARK = R("22101a 351a24 4a2229 63322e 834634");
  const BACK = R("1c0c16 2a1420 3a1c28");
  const BRASS = R("5c340c 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const GLASS = R("6a94b8 8fb8d8 cde8f8 eefaff ffffff");
  const BEER = R("7a3208 a84e10 e8901c ffc43c ffe27a");
  const COLS = [R("5a0c22 8e1c34 d0344a ff7a70 ffc4b8"), R("0c3c2a 1d6b46 32a862 8ce29a d8fad8"), R("162a60 2a4a9a 3f7ad8 90c4ff d8ecff"), R("5c340c 8a5412 e09a22 ffe066 fff4b8"), R("3a1a58 59307e 8c50bc cf9af0 eed4ff")];
  const PAPER = R("b89c7c d8c09c ecd9bc fff4dc");
  const shelf = layer(() => {
    part(() => {
      box(10, 6, 58, 33, 0.8, DARK, 0.55, wood, 1.4);
      box(13, 9, 55, 30, 0.4, BACK, 0.55, (lx, ly) => (vn(lx * 1.8, ly * 0.12) - 0.5) * 0.5 - (ly < 11 ? 0.4 : 0), 0.8);
      for (let x = 16; x < 55; x += 8) line(x + 5.6, 9.5, x + 5.6, 29.5, DARK[1], 1);
    });
  });
  const front = layer(() => {
    part(() => box(9, 30, 59, 33, 0.3, WOOD, 0.55, wood, 0.8));
    part(() => {
      box(8, 44, 60, 61, 0.8, WOOD, 0.36, (lx, ly) => wood(ly, lx), 1.2);
      for (let i = 0; i < 4; i++) {
        const x = 11 + i * 12;
        box(x, 46.5, x + 10, 55.5, 0.6, DARK, 0.4, wood, 1);
        box(x + 1.6, 48, x + 8.4, 54, 0.3, DARK, 0.68, (lx, ly) => wood(lx, ly) * 1.4, 0.6);
      }
    });
    part(() => {
      box(5, 38, 63, 44, 1.6, WOOD, 0.58, (lx, ly) => wood(lx, ly) * 1.2 + (ly > 42 ? -0.14 : 0), 1);
      line(8, 39.6, 30, 39.6, WOOD[WOOD.length - 2], 1);
      line(39, 41.2, 53, 41.2, WOOD[WOOD.length - 1], 1);
      line(10, 40.6, 18, 40.6, WOOD[WOOD.length - 1], 1);
    });
    part(() => {
      for (const x of [10, 33, 56]) cyl(x, 55, x + 2, 60, BRASS, -0.08);
      box(6, 56.6, 62, 59.4, 1.2, BRASS, 0.5, (lx, ly) => (ly < 57.6 ? 0.24 : 0) + brush(lx, ly), 0.6);
      line(8, 57.3, 60, 57.3, BRASS[BRASS.length - 1], 1);
    });
  });
  function bottle(c, x, h, on) {
    const sh = on ? 0.2 : -0.04, glow = (lx, ly) => (ly < 24 && on ? 0.08 : 0);
    part(() => {
      cyl(x + 2, 11 + h, x + 5, 18 + h, c, sh);
      ell(x + 3.5, 18.6 + h, 3.5, 2.6, ball(c, sh));
      cyl(x, 18.4 + h, x + 7, 30, c, sh, glow);
      box(x + 1.7, 9.6 + h, x + 5.3, 12 + h, 0.4, BRASS, 0.55, null, 0.6);
      box(x + 0.6, 21.6, x + 6.4, 26.6, 0.5, PAPER, on ? 0.9 : 0.55, null, 0.6);
      ell(x + 3.5, 24.1, 1.4, 1.5, c[on ? 6 : 3]);
      line(x + 1, 18.4 + h, x + 1, 20.8, WH, 2);
      line(x + 1.2, 27.4, x + 1.2, 28.8, c[c.length - 2], 2);
      line(x + 2.6, 12.6 + h, x + 2.6, 15.6 + h, WH, 1);
    });
  }
  function render(f, a) {
    blit(shelf);
    const on = Math.floor(f / 48 * 5);
    COLS.forEach((c, i) => {
      const x = 14 + i * 8;
      if (i === on) ell(x + 3.5, 20, 6, 10.5, (nx, ny, nz, lx, ly, px, py) => (((px + py) & 1) && nx * nx + ny * ny > 0.3 ? c[3] : 0));
      bottle(c, x, i % 2 ? 2 : 0, i === on);
    });
    blit(front, 0, 0);
    const gx = Math.round((34 + 19 * Math.sin(a)) * 2) / 2;
    ell(gx + 0.5, 40, 5.6, 1.1, WOOD[1]);
    part(() => {
      cyl(gx - 4, 30, gx + 5, 39, GLASS, 0.02);
      ell(gx + 0.5, 39, 4.5, 1.2, GLASS[3]);
      ell(gx + 0.5, 30.2, 4.5, 1.4, GLASS[8]);
      ell(gx + 0.5, 30.4, 3.4, 0.8, GLASS[2]);
      cyl(gx - 3, 33.4, gx + 4, 38.4, BEER, 0.05);
      box(gx - 3, 31.8, gx + 4, 33.8, 0.8, PAPER, 0.85, (lx, ly, x, y) => (h2(x, y) - 0.5) * 0.3);
      for (let k = 0; k < 3; k++) {
        const p = (f / 16 + k / 3) % 1;
        dot(gx - 1.4 + k * 1.8, 37.6 - p * 3.4, BEER[BEER.length - 1], 1, 1);
      }
      line(gx - 2.2, 34, gx - 2.2, 37.6, WH, 2);
      line(gx + 3.6, 31.4, gx + 3.6, 36, GLASS[GLASS.length - 1], 1);
    });
    const v = Math.cos(a) >= 0 ? -1 : 1;
    if (Math.abs(Math.cos(a)) > 0.5) for (let k = 0; k < 3; k++) dot(gx + v * (7 + k * 1.8), 37 + (k % 2), hex("#fff0cc"), 4 - k, 1);
    spark(14 + on * 8 + 6, 12 + (on % 2 ? 2 : 0), 2 + (f % 8 < 4 ? 0.6 : 0), hex("#ffe466"));
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    tgt = fb;
    render(f, f * TAU / N);
    finish();
    return canvas;
  };
})();
return bar_counter_hi;
},
function(){
const tactile_paving_hi = (() => {
  // 点字ブロック　12fps・48コマ
  const Z = 2.38;
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(S * S), tmp = new Uint32Array(S * S);
  const post = [];
  let tgt = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const OX = 82 - 34 * Z, OY = 82 - 34 * Z;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  // 色の並びを多段階の階調に展開する
  function R(list, steps) {
    const src = list.split(" ").map(h => hex("#" + h)), n = steps || src.length * 3 - 2, out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + 0.5 + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.75);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.62 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.38; }
  // 質感: 木目・石肌・金属の筋・織り目
  function wood(lx, ly) {
    const w = vn(lx * 0.16, ly * 0.45) * 5;
    return Math.sin(ly * 3.1 + w * 2.2) * 0.07 + (vn(lx * 0.5, ly * 2.4) - 0.5) * 0.16;
  }
  function stone(lx, ly) { const h = h2(lx * 2.4, ly * 2.4); return (fbm(lx * 0.45, ly * 0.45) - 0.5) * 0.28 + (h > 0.93 ? -0.1 : h < 0.05 ? 0.1 : 0); }
  function brush(lx, ly) { return (vn(lx * 0.25, ly * 3.2) - 0.5) * 0.16; }
  function weave(x, y) { return ((x + y * 2) & 3) === 0 ? -0.08 : ((x * 2 + y) & 3) === 1 ? 0.05 : 0; }
  // 左上からの光
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  function mark(xa, ya, xb, yb) { if (xa < bx0) bx0 = xa; if (ya < by0) by0 = ya; if (xb > bx1) bx1 = xb; if (yb > by1) by1 = yb; }
  // 多角形（走査線塗り）。fn(lx,ly,x,y)
  function poly(p, fn) {
    const q = p.map(v => [v[0] * Z + OX, v[1] * Z + OY]);
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    for (const v of q) { a = Math.min(a, v[1]); b = Math.max(b, v[1]); c = Math.min(c, v[0]); d = Math.max(d, v[0]); }
    const ya = Math.max(0, Math.floor(a)), yb = Math.min(S - 1, Math.ceil(b)), isC = typeof fn === "number";
    mark(Math.max(0, Math.floor(c)), ya, Math.min(S - 1, Math.ceil(d)), yb);
    const xs = [];
    for (let y = ya; y <= yb; y++) {
      const yc = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const u = q[i], v = q[j];
        if ((u[1] <= yc) !== (v[1] <= yc)) xs.push(u[0] + (v[0] - u[0]) * (yc - u[1]) / (v[1] - u[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const e = Math.min(S - 1, Math.ceil(xs[k + 1] - 0.5) - 1);
        for (let x = Math.max(0, Math.ceil(xs[k] - 0.5)); x <= e; x++) {
          const col = isC ? fn : fn((x + 0.5 - OX) / Z, (yc - OY) / Z, x, y);
          if (col) tgt[y * S + x] = col;
        }
      }
    }
  }
  // 楕円。fn(nx,ny,nz,lx,ly,x,y)
  function ell(cx, cy, rx, ry, fn) {
    const px = cx * Z + OX, py = cy * Z + OY, ax = rx * Z, ay = ry * Z, isC = typeof fn === "number";
    const xa = Math.max(0, Math.floor(px - ax)), xb = Math.min(S - 1, Math.ceil(px + ax));
    const ya = Math.max(0, Math.floor(py - ay)), yb = Math.min(S - 1, Math.ceil(py + ay));
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ny = (y + 0.5 - py) / ay;
      for (let x = xa; x <= xb; x++) {
        const nx = (x + 0.5 - px) / ax, d = nx * nx + ny * ny;
        if (d > 1) continue;
        const col = isC ? fn : fn(nx, ny, Math.sqrt(1 - d), (x + 0.5 - OX) / Z, (y + 0.5 - OY) / Z, x, y);
        if (col) tgt[y * S + x] = col;
      }
    }
  }
  // 太さが変わる棒。fn(nx,ny,nz,lx,ly,x,y,t,s)
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const ax = x0 * Z + OX, ay = y0 * Z + OY, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    const q0 = r0 * Z, q1 = r1 * Z, m = Math.max(q0, q1), isC = typeof fn === "number";
    const xa = Math.max(0, Math.floor(Math.min(ax, ax + dx) - m)), xb = Math.min(S - 1, Math.ceil(Math.max(ax, ax + dx) + m));
    const ya = Math.max(0, Math.floor(Math.min(ay, ay + dy) - m)), yb = Math.min(S - 1, Math.ceil(Math.max(ay, ay + dy) + m));
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const ex = x + 0.5 - ax, ey = y + 0.5 - ay;
        let t = (ex * dx + ey * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const u = ex - t * dx, v = ey - t * dy, r = q0 + (q1 - q0) * t, d = (u * u + v * v) / (r * r);
        if (d > 1) continue;
        const col = isC ? fn : fn(u / r, v / r, Math.sqrt(1 - d), (x + 0.5 - OX) / Z, (y + 0.5 - OY) / Z, x, y, t, (ey * dx - ex * dy) / len / r);
        if (col) tgt[y * S + x] = col;
      }
    }
  }
  // 曲がった管。pts=[x,y,半径] の列。fn(nx,ny,nz,u,side,lx,ly,x,y)
  const near = new Float32Array(S * S), nearI = new Int16Array(S * S);
  function tube(pts, fn) {
    const q = pts.map(p => [p[0] * Z + OX, p[1] * Z + OY, p[2] * Z]);
    let xa = S, ya = S, xb = 0, yb = 0;
    for (const p of q) {
      xa = Math.min(xa, Math.max(0, Math.floor(p[0] - p[2]))); xb = Math.max(xb, Math.min(S - 1, Math.ceil(p[0] + p[2])));
      ya = Math.min(ya, Math.max(0, Math.floor(p[1] - p[2]))); yb = Math.max(yb, Math.min(S - 1, Math.ceil(p[1] + p[2])));
    }
    for (let y = ya; y <= yb; y++) near.fill(2, y * S + xa, y * S + xb + 1);
    for (let k = 0; k < q.length; k++) {
      const p = q[k], r = p[2];
      for (let y = Math.max(0, Math.floor(p[1] - r)); y <= Math.min(S - 1, Math.ceil(p[1] + r)); y++)
        for (let x = Math.max(0, Math.floor(p[0] - r)); x <= Math.min(S - 1, Math.ceil(p[0] + r)); x++) {
          const u = x + 0.5 - p[0], v = y + 0.5 - p[1], d = (u * u + v * v) / (r * r), i = y * S + x;
          if (d <= 1 && d < near[i]) { near[i] = d; nearI[i] = k; }
        }
    }
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x, d = near[i];
      if (d > 1) continue;
      const k = nearI[i], p = q[k], m = q[Math.max(0, k - 1)], n = q[Math.min(q.length - 1, k + 1)];
      const nx = (x + 0.5 - p[0]) / p[2], ny = (y + 0.5 - p[1]) / p[2], tx = n[0] - m[0], ty = n[1] - m[1];
      const col = typeof fn === "number" ? fn : fn(nx, ny, Math.sqrt(1 - d), k /(q.length - 1), (ny * tx - nx * ty) / (Math.hypot(tx, ty) || 1), (x + 0.5 - OX) / Z, (y + 0.5 - OY) / Z, x, y);
      if (col) tgt[i] = col;
    }
  }
  // 面取りした角丸の板
  function box(x0, y0, x1, y1, rad, rp, base, tex, bw) {
    const b = bw === undefined ? 1 : bw;
    const xa = Math.max(0, Math.round(x0 * Z + OX)), xb = Math.min(S - 1, Math.round(x1 * Z + OX) - 1);
    const ya = Math.max(0, Math.round(y0 * Z + OY)), yb = Math.min(S - 1, Math.round(y1 * Z + OY) - 1);
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5 - OY) / Z, qy = Math.max(y0 + rad - ly, ly - y1 + rad, 0);
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5 - OX) / Z, qx = Math.max(x0 + rad - lx, lx - x1 + rad, 0);
        if (qx * qx + qy * qy > rad * rad) continue;
        let v = base;
        if (ly < y0 + b) v += 0.24; else if (ly > y1 - b) v -= 0.25;
        if (lx < x0 + b) v += 0.15; else if (lx > x1 - b) v -= 0.2;
        v += 0.1 - 0.1 * ((lx - x0) / (x1 - x0) + (ly - y0) / (y1 - y0));
        if (tex) v += tex(lx, ly, x, y);
        tgt[y * S + x] = pick(rp, v, x, y);
      }
    }
  }
  // 縦向きの円柱
  function cyl(x0, y0, x1, y1, rp, bias, tex) {
    const cx = (x0 + x1) / 2, hw = (x1 - x0) / 2;
    box(x0, y0, x1, y1, 0, rp, 0, (lx, ly, x, y) => {
      const n = cl((lx - cx) / hw, -1, 1), s = Math.abs(n + 0.45) < 0.14 ? 0.2 : 0;
      return Math.sqrt(1 - n * n * 0.85) * 0.72 - n * 0.3 + 0.06 + s + (bias || 0) + (tex ? tex(lx, ly, x, y) : 0) - 0.05;
    }, 0);
  }
  // よくある陰影
  function ball(rp, bias, tex) {
    return (nx, ny, nz, lx, ly, x, y) => pick(rp, lt(nx, ny, nz) + (bias || 0) + (tex ? tex(lx, ly, x, y) : 0), x, y);
  }
  function flat(rp, v, tex) { return (lx, ly, x, y) => pick(rp, v + (tex ? tex(lx, ly, x, y) : 0), x, y); }
  // 太さ w 画素の線
  function line(x0, y0, x1, y1, c, w) {
    const ax = x0 * Z + OX, ay = y0 * Z + OY, bx = x1 * Z + OX, by = y1 * Z + OY, k = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n - k / 2), y = Math.round(ay + (by - ay) * i / n - k / 2);
      for (let v = 0; v < k; v++) for (let u = 0; u < k; u++) {
        const X = x + u, Y = y + v;
        if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) tgt[Y * S + X] = c;
      }
    }
    mark(Math.max(0, Math.floor(Math.min(ax, bx)) - k), Math.max(0, Math.floor(Math.min(ay, by)) - k), Math.min(S - 1, Math.ceil(Math.max(ax, bx)) + k), Math.min(S - 1, Math.ceil(Math.max(ay, by)) + k));
  }
  function ink(c) { return pack(20 + (c & 255) * 0.25, 10 + ((c >> 8) & 255) * 0.2, 28 + ((c >> 16) & 255) * 0.24); }
  // 別バッファの絵を輪郭つきで重ねる
  function merge(src, dst, xa, ya, xb, yb, dx, dy, edge) {
    for (let y = Math.max(0, ya - 1); y <= Math.min(S - 1, yb + 1); y++) {
      const ty = y + dy;
      if (ty < 1 || ty >= S - 1) continue;
      for (let x = Math.max(0, xa - 1); x <= Math.min(S - 1, xb + 1); x++) {
        const tx = x + dx;
        if (tx < 1 || tx >= S - 1) continue;
        const i = y * S + x, j = ty * S + tx, c = src[i];
        if (c) dst[j] = c;
        else if (edge !== 0 && dst[j]) {
          const n = src[i - 1] || src[i + 1] || src[i - S] || src[i + S];
          if (n) dst[j] = edge || ink(n);
        }
      }
    }
  }
  // 部品ごとに描いて境目に輪郭を入れる
  function part(fn, edge) {
    const base = tgt;
    tgt = tmp; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    tgt = base;
    if (bx1 < 0) return;
    const xa = bx0, ya = by0, xb = bx1, yb = by1;
    merge(tmp, base, xa, ya, xb, yb, 0, 0, edge);
    for (let y = ya; y <= yb; y++) tmp.fill(0, y * S + xa, y * S + xb + 1);
  }
  // 動かない部分は最初に一度だけ描いておく
  function layer(fn) {
    const d = new Uint32Array(S * S), base = tgt;
    tgt = d; fn(); tgt = base;
    let xa = S, ya = S, xb = -1, yb = -1;
    for (let i = 0; i < S * S; i++) {
      if (!d[i]) continue;
      const x = i % S, y = (i / S) | 0;
      if (x < xa) xa = x; if (x > xb) xb = x; if (y < ya) ya = y; if (y > yb) yb = y;
    }
    return { d, xa, ya, xb, yb };
  }
  function blit(L, dx, dy, edge) { merge(L.d, tgt, L.xa, L.ya, L.xb, L.yb, dx || 0, dy || 0, edge); }
  // 輪郭の上に置く光や粒
  function dot(x, y, c, w, h) { post.push([Math.round(x * Z + OX), Math.round(y * Z + OY), w || 2, h || w || 2, c]); }
  function spark(x, y, r, c) {
    const px = Math.round(x * Z + OX), py = Math.round(y * Z + OY), k = Math.round(r * Z), w = hex("#ffffff");
    post.push([px - 1, py - 1, 3, 3, w]);
    for (let i = 2; i <= k; i++) {
      const col = i <= k / 2 ? w : c, t = i <= k / 2 ? 2 : 1;
      post.push([px - i, py, 1, t, col], [px + i, py, 1, t, col], [px, py - i, t, 1, col], [px, py + i, t, 1, col]);
    }
    post.push([px - 2, py - 2, 1, 1, c], [px + 2, py - 2, 1, 1, c], [px - 2, py + 2, 1, 1, c], [px + 2, py + 2, 1, 1, c]);
  }
  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i + S] || fb[i - 1] || fb[i + 1];
        data[i] = n ? ink(n) : 0;
      }
    }
    for (const p of post) {
      for (let v = 0; v < p[3]; v++) for (let u = 0; u < p[2]; u++) {
        const x = p[0] + u, y = p[1] + v;
        if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = p[4];
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }
  const WH = hex("#ffffff"), INK = hex("#251728");

  const Y = R("7a4a04 a86a08 d99a0c ffc81a ffdf4a fff29a");
  const YL = R("d99a0c ffc81a ffdf4a fff29a fffbd8 ffffff");
  const EDGE = R("5a3a06 8a5808 b87a0a d99a0c");
  const pt = (u, v) => [34 + (u - 0.5) * (42 + 15 * v), 8 + v * 47];
  const grain = (lx, ly, x, y) => (h2(x, y) - 0.5) * 0.14 + (fbm(lx * 0.3, ly * 0.3) - 0.5) * 0.12;
  const base = layer(() => {
    part(() => poly([pt(0, 1), pt(1, 1), [62, 61], [5, 61]], (lx, ly, x, y) => pick(EDGE, 0.55 - (ly - 55) * 0.06 - (lx - 34) * 0.005 + grain(lx, ly, x, y), x, y)));
    part(() => poly([pt(0, 0), pt(1, 0), pt(1, 1), pt(0, 1)], (lx, ly, x, y) => pick(Y, 0.62 - (lx - 34) * 0.003 + (ly - 30) * 0.002 + grain(lx, ly, x, y), x, y)));
    for (const v of [0.34, 0.66]) {
      line(...pt(0.005, v), ...pt(0.995, v), Y[2], 2);
      line(...pt(0.005, v + 0.016), ...pt(0.995, v + 0.016), Y[14], 1);
    }
    line(...pt(0.01, 0.99), ...pt(0.99, 0.99), Y[15], 2);
    line(...pt(0.01, 0.01), ...pt(0.99, 0.01), Y[13], 1);
    line(...pt(0.01, 0.01), ...pt(0.01, 0.99), Y[13], 1);
    for (const [u, v] of [[0.06, 0.04], [0.94, 0.04], [0.04, 0.95], [0.96, 0.95]]) { const p = pt(u, v); ell(p[0], p[1], 0.7, 0.6, Y[3]); }
  });
  function render(f, a) {
    blit(base);
    const pos = 1.15 - f / 48 * 1.35;
    const glow = v => Math.abs(v - pos) < 0.11;
    for (const [v0, v1] of [[0.05, 0.29], [0.39, 0.61]]) {
      for (let i = 0; i < 4; i++) {
        const u = 0.14 + i * 0.24, on = glow((v0 + v1) / 2), rp = on ? YL : Y;
        const p = pt(u, v0), q = pt(u, v1), w = 1.7 + v0;
        cap(p[0] + 1.6, p[1] + 1.7, q[0] + 1.6, q[1] + 1.7, w, w + 0.3, Y[3]);
        part(() => {
          cap(p[0], p[1], q[0], q[1], w, w + 0.3, ball(rp, on ? 0.12 : 0.02, grain && ((lx, ly, x, y) => (h2(x, y) - 0.5) * 0.08)));
          line(p[0] - w * 0.45, p[1], q[0] - w * 0.45, q[1] - 0.8, rp[rp.length - 2], 1);
        }, Y[1]);
      }
    }
    for (const v of [0.75, 0.9]) {
      for (let i = 0; i < 5; i++) {
        const p = pt(0.1 + i * 0.2, v), on = glow(v), rp = on ? YL : Y;
        ell(p[0] + 1.2, p[1] + 1.6, 3.5, 2.9, Y[3]);
        part(() => {
          ell(p[0], p[1], 3.4, 2.8, ball(rp, on ? 0.12 : 0.02));
          ell(p[0] - 0.3, p[1] - 0.4, 1.9, 1.4, (nx, ny, nz, lx, ly, x, y) => pick(rp, 0.72 - nx * 0.14 - ny * 0.16 + (on ? 0.14 : 0), x, y));
          dot(p[0] - 1.6, p[1] - 1.4, rp[rp.length - 1], 2, 2);
        }, Y[1]);
      }
    }
    if (pos > 0 && pos < 1) {
      const l = pt(0, pos), r = pt(1, pos);
      spark(l[0] + 1, l[1], 2.4, hex("#fff29a"));
      spark(r[0] - 1, r[1], 2.4, hex("#fff29a"));
      for (let k = 0; k < 4; k++) { const m = pt(0.26 + k * 0.16, pos); dot(m[0], m[1], hex("#fffbd8"), 4, 1); }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    tgt = fb;
    render(f, f * TAU / N);
    finish();
    return canvas;
  };
})();
return tactile_paving_hi;
},
function(){
const great_aquarium_tank_hi = (() => {
  // 水族館の大水槽　12fps・48コマ
  const Z = 2.38;
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(S * S), tmp = new Uint32Array(S * S);
  const post = [];
  let tgt = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const OX = 82 - 34 * Z, OY = 82 - 34 * Z;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  // 色の並びを多段階の階調に展開する
  function R(list, steps) {
    const src = list.split(" ").map(h => hex("#" + h)), n = steps || src.length * 3 - 2, out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + 0.5 + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.75);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.62 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.38; }
  // 質感: 木目・石肌・金属の筋・織り目
  function wood(lx, ly) {
    const w = vn(lx * 0.16, ly * 0.45) * 5;
    return Math.sin(ly * 3.1 + w * 2.2) * 0.07 + (vn(lx * 0.5, ly * 2.4) - 0.5) * 0.16;
  }
  function stone(lx, ly) { const h = h2(lx * 2.4, ly * 2.4); return (fbm(lx * 0.45, ly * 0.45) - 0.5) * 0.28 + (h > 0.93 ? -0.1 : h < 0.05 ? 0.1 : 0); }
  function brush(lx, ly) { return (vn(lx * 0.25, ly * 3.2) - 0.5) * 0.16; }
  function weave(x, y) { return ((x + y * 2) & 3) === 0 ? -0.08 : ((x * 2 + y) & 3) === 1 ? 0.05 : 0; }
  // 左上からの光
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  function mark(xa, ya, xb, yb) { if (xa < bx0) bx0 = xa; if (ya < by0) by0 = ya; if (xb > bx1) bx1 = xb; if (yb > by1) by1 = yb; }
  // 多角形（走査線塗り）。fn(lx,ly,x,y)
  function poly(p, fn) {
    const q = p.map(v => [v[0] * Z + OX, v[1] * Z + OY]);
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    for (const v of q) { a = Math.min(a, v[1]); b = Math.max(b, v[1]); c = Math.min(c, v[0]); d = Math.max(d, v[0]); }
    const ya = Math.max(0, Math.floor(a)), yb = Math.min(S - 1, Math.ceil(b)), isC = typeof fn === "number";
    mark(Math.max(0, Math.floor(c)), ya, Math.min(S - 1, Math.ceil(d)), yb);
    const xs = [];
    for (let y = ya; y <= yb; y++) {
      const yc = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const u = q[i], v = q[j];
        if ((u[1] <= yc) !== (v[1] <= yc)) xs.push(u[0] + (v[0] - u[0]) * (yc - u[1]) / (v[1] - u[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const e = Math.min(S - 1, Math.ceil(xs[k + 1] - 0.5) - 1);
        for (let x = Math.max(0, Math.ceil(xs[k] - 0.5)); x <= e; x++) {
          const col = isC ? fn : fn((x + 0.5 - OX) / Z, (yc - OY) / Z, x, y);
          if (col) tgt[y * S + x] = col;
        }
      }
    }
  }
  // 楕円。fn(nx,ny,nz,lx,ly,x,y)
  function ell(cx, cy, rx, ry, fn) {
    const px = cx * Z + OX, py = cy * Z + OY, ax = rx * Z, ay = ry * Z, isC = typeof fn === "number";
    const xa = Math.max(0, Math.floor(px - ax)), xb = Math.min(S - 1, Math.ceil(px + ax));
    const ya = Math.max(0, Math.floor(py - ay)), yb = Math.min(S - 1, Math.ceil(py + ay));
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ny = (y + 0.5 - py) / ay;
      for (let x = xa; x <= xb; x++) {
        const nx = (x + 0.5 - px) / ax, d = nx * nx + ny * ny;
        if (d > 1) continue;
        const col = isC ? fn : fn(nx, ny, Math.sqrt(1 - d), (x + 0.5 - OX) / Z, (y + 0.5 - OY) / Z, x, y);
        if (col) tgt[y * S + x] = col;
      }
    }
  }
  // 太さが変わる棒。fn(nx,ny,nz,lx,ly,x,y,t,s)
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const ax = x0 * Z + OX, ay = y0 * Z + OY, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    const q0 = r0 * Z, q1 = r1 * Z, m = Math.max(q0, q1), isC = typeof fn === "number";
    const xa = Math.max(0, Math.floor(Math.min(ax, ax + dx) - m)), xb = Math.min(S - 1, Math.ceil(Math.max(ax, ax + dx) + m));
    const ya = Math.max(0, Math.floor(Math.min(ay, ay + dy) - m)), yb = Math.min(S - 1, Math.ceil(Math.max(ay, ay + dy) + m));
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const ex = x + 0.5 - ax, ey = y + 0.5 - ay;
        let t = (ex * dx + ey * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const u = ex - t * dx, v = ey - t * dy, r = q0 + (q1 - q0) * t, d = (u * u + v * v) / (r * r);
        if (d > 1) continue;
        const col = isC ? fn : fn(u / r, v / r, Math.sqrt(1 - d), (x + 0.5 - OX) / Z, (y + 0.5 - OY) / Z, x, y, t, (ey * dx - ex * dy) / len / r);
        if (col) tgt[y * S + x] = col;
      }
    }
  }
  // 曲がった管。pts=[x,y,半径] の列。fn(nx,ny,nz,u,side,lx,ly,x,y)
  const near = new Float32Array(S * S), nearI = new Int16Array(S * S);
  function tube(pts, fn) {
    const q = pts.map(p => [p[0] * Z + OX, p[1] * Z + OY, p[2] * Z]);
    let xa = S, ya = S, xb = 0, yb = 0;
    for (const p of q) {
      xa = Math.min(xa, Math.max(0, Math.floor(p[0] - p[2]))); xb = Math.max(xb, Math.min(S - 1, Math.ceil(p[0] + p[2])));
      ya = Math.min(ya, Math.max(0, Math.floor(p[1] - p[2]))); yb = Math.max(yb, Math.min(S - 1, Math.ceil(p[1] + p[2])));
    }
    for (let y = ya; y <= yb; y++) near.fill(2, y * S + xa, y * S + xb + 1);
    for (let k = 0; k < q.length; k++) {
      const p = q[k], r = p[2];
      for (let y = Math.max(0, Math.floor(p[1] - r)); y <= Math.min(S - 1, Math.ceil(p[1] + r)); y++)
        for (let x = Math.max(0, Math.floor(p[0] - r)); x <= Math.min(S - 1, Math.ceil(p[0] + r)); x++) {
          const u = x + 0.5 - p[0], v = y + 0.5 - p[1], d = (u * u + v * v) / (r * r), i = y * S + x;
          if (d <= 1 && d < near[i]) { near[i] = d; nearI[i] = k; }
        }
    }
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x, d = near[i];
      if (d > 1) continue;
      const k = nearI[i], p = q[k], m = q[Math.max(0, k - 1)], n = q[Math.min(q.length - 1, k + 1)];
      const nx = (x + 0.5 - p[0]) / p[2], ny = (y + 0.5 - p[1]) / p[2], tx = n[0] - m[0], ty = n[1] - m[1];
      const col = typeof fn === "number" ? fn : fn(nx, ny, Math.sqrt(1 - d), k /(q.length - 1), (ny * tx - nx * ty) / (Math.hypot(tx, ty) || 1), (x + 0.5 - OX) / Z, (y + 0.5 - OY) / Z, x, y);
      if (col) tgt[i] = col;
    }
  }
  // 面取りした角丸の板
  function box(x0, y0, x1, y1, rad, rp, base, tex, bw) {
    const b = bw === undefined ? 1 : bw;
    const xa = Math.max(0, Math.round(x0 * Z + OX)), xb = Math.min(S - 1, Math.round(x1 * Z + OX) - 1);
    const ya = Math.max(0, Math.round(y0 * Z + OY)), yb = Math.min(S - 1, Math.round(y1 * Z + OY) - 1);
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5 - OY) / Z, qy = Math.max(y0 + rad - ly, ly - y1 + rad, 0);
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5 - OX) / Z, qx = Math.max(x0 + rad - lx, lx - x1 + rad, 0);
        if (qx * qx + qy * qy > rad * rad) continue;
        let v = base;
        if (ly < y0 + b) v += 0.24; else if (ly > y1 - b) v -= 0.25;
        if (lx < x0 + b) v += 0.15; else if (lx > x1 - b) v -= 0.2;
        v += 0.1 - 0.1 * ((lx - x0) / (x1 - x0) + (ly - y0) / (y1 - y0));
        if (tex) v += tex(lx, ly, x, y);
        tgt[y * S + x] = pick(rp, v, x, y);
      }
    }
  }
  // 縦向きの円柱
  function cyl(x0, y0, x1, y1, rp, bias, tex) {
    const cx = (x0 + x1) / 2, hw = (x1 - x0) / 2;
    box(x0, y0, x1, y1, 0, rp, 0, (lx, ly, x, y) => {
      const n = cl((lx - cx) / hw, -1, 1), s = Math.abs(n + 0.45) < 0.14 ? 0.2 : 0;
      return Math.sqrt(1 - n * n * 0.85) * 0.72 - n * 0.3 + 0.06 + s + (bias || 0) + (tex ? tex(lx, ly, x, y) : 0) - 0.05;
    }, 0);
  }
  // よくある陰影
  function ball(rp, bias, tex) {
    return (nx, ny, nz, lx, ly, x, y) => pick(rp, lt(nx, ny, nz) + (bias || 0) + (tex ? tex(lx, ly, x, y) : 0), x, y);
  }
  function flat(rp, v, tex) { return (lx, ly, x, y) => pick(rp, v + (tex ? tex(lx, ly, x, y) : 0), x, y); }
  // 太さ w 画素の線
  function line(x0, y0, x1, y1, c, w) {
    const ax = x0 * Z + OX, ay = y0 * Z + OY, bx = x1 * Z + OX, by = y1 * Z + OY, k = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n - k / 2), y = Math.round(ay + (by - ay) * i / n - k / 2);
      for (let v = 0; v < k; v++) for (let u = 0; u < k; u++) {
        const X = x + u, Y = y + v;
        if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) tgt[Y * S + X] = c;
      }
    }
    mark(Math.max(0, Math.floor(Math.min(ax, bx)) - k), Math.max(0, Math.floor(Math.min(ay, by)) - k), Math.min(S - 1, Math.ceil(Math.max(ax, bx)) + k), Math.min(S - 1, Math.ceil(Math.max(ay, by)) + k));
  }
  function ink(c) { return pack(20 + (c & 255) * 0.25, 10 + ((c >> 8) & 255) * 0.2, 28 + ((c >> 16) & 255) * 0.24); }
  // 別バッファの絵を輪郭つきで重ねる
  function merge(src, dst, xa, ya, xb, yb, dx, dy, edge) {
    for (let y = Math.max(0, ya - 1); y <= Math.min(S - 1, yb + 1); y++) {
      const ty = y + dy;
      if (ty < 1 || ty >= S - 1) continue;
      for (let x = Math.max(0, xa - 1); x <= Math.min(S - 1, xb + 1); x++) {
        const tx = x + dx;
        if (tx < 1 || tx >= S - 1) continue;
        const i = y * S + x, j = ty * S + tx, c = src[i];
        if (c) dst[j] = c;
        else if (edge !== 0 && dst[j]) {
          const n = src[i - 1] || src[i + 1] || src[i - S] || src[i + S];
          if (n) dst[j] = edge || ink(n);
        }
      }
    }
  }
  // 部品ごとに描いて境目に輪郭を入れる
  function part(fn, edge) {
    const base = tgt;
    tgt = tmp; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    tgt = base;
    if (bx1 < 0) return;
    const xa = bx0, ya = by0, xb = bx1, yb = by1;
    merge(tmp, base, xa, ya, xb, yb, 0, 0, edge);
    for (let y = ya; y <= yb; y++) tmp.fill(0, y * S + xa, y * S + xb + 1);
  }
  // 動かない部分は最初に一度だけ描いておく
  function layer(fn) {
    const d = new Uint32Array(S * S), base = tgt;
    tgt = d; fn(); tgt = base;
    let xa = S, ya = S, xb = -1, yb = -1;
    for (let i = 0; i < S * S; i++) {
      if (!d[i]) continue;
      const x = i % S, y = (i / S) | 0;
      if (x < xa) xa = x; if (x > xb) xb = x; if (y < ya) ya = y; if (y > yb) yb = y;
    }
    return { d, xa, ya, xb, yb };
  }
  function blit(L, dx, dy, edge) { merge(L.d, tgt, L.xa, L.ya, L.xb, L.yb, dx || 0, dy || 0, edge); }
  // 輪郭の上に置く光や粒
  function dot(x, y, c, w, h) { post.push([Math.round(x * Z + OX), Math.round(y * Z + OY), w || 2, h || w || 2, c]); }
  function spark(x, y, r, c) {
    const px = Math.round(x * Z + OX), py = Math.round(y * Z + OY), k = Math.round(r * Z), w = hex("#ffffff");
    post.push([px - 1, py - 1, 3, 3, w]);
    for (let i = 2; i <= k; i++) {
      const col = i <= k / 2 ? w : c, t = i <= k / 2 ? 2 : 1;
      post.push([px - i, py, 1, t, col], [px + i, py, 1, t, col], [px, py - i, t, 1, col], [px, py + i, t, 1, col]);
    }
    post.push([px - 2, py - 2, 1, 1, c], [px + 2, py - 2, 1, 1, c], [px - 2, py + 2, 1, 1, c], [px + 2, py + 2, 1, 1, c]);
  }
  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i + S] || fb[i - 1] || fb[i + 1];
        data[i] = n ? ink(n) : 0;
      }
    }
    for (const p of post) {
      for (let v = 0; v < p[3]; v++) for (let u = 0; u < p[2]; u++) {
        const x = p[0] + u, y = p[1] + v;
        if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = p[4];
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }
  const WH = hex("#ffffff"), INK = hex("#251728");

  const WALL = R("0a0e20 10142a 1a2040 2a3360 3d4a80 55649c");
  const SEA = R("102e60 143e78 1a579a 1f74bc 2c9ad8 4fc4e8 8ee6f2 d8fbff");
  const ROCK = R("1a1830 2a2840 4a4a68 6e7290 9aa4bc c4ccdc");
  const SAND = R("8a6c48 b0905c c9a870 e4c890");
  const WEED = R("0e4030 1c7048 2fa860 70d488");
  const FY = R("a04c10 e07a18 ffb028 ffd04a fff0a0");
  const FW = R("5a7ca8 8fb4d8 c4dcf0 e8f6ff ffffff");
  const HUM = hex("#0c0e1c"), RIM = hex("#4a94c8");
  const caust = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) caust[y * S + x] = 0;
  const frameWall = layer(() => {
    part(() => box(5, 7, 63, 61, 1, WALL, 0.34, (lx, ly) => (vn(lx * 0.5, ly * 0.5) - 0.5) * 0.12 + (Math.abs(lx - 34) > 24 && (ly % 7) < 0.5 ? -0.12 : 0), 1));
  });
  const X0 = Math.round(9 * 2.38 + OX), X1 = Math.round(59 * 2.38 + OX), Y0 = Math.round(11 * 2.38 + OY), Y1 = Math.round(49 * 2.38 + OY);
  const water = new Uint32Array(S * S);
  for (let y = Y0; y < Y1; y++) for (let x = X0; x < X1; x++) {
    const lx = (x - OX) / Z, ly = (y - OY) / Z;
    const v = 0.74 - (ly - 11) / 38 * 0.72 + (fbm(lx * 0.22, ly * 0.22) - 0.5) * 0.1 - Math.abs(lx - 34) * 0.003 + (Math.sin(lx * 0.34 + ly * 0.16) > 0.86 ? 0.07 : 0);
    water[y * S + x] = pick(SEA, v, x, y);
  }
  const rocks = layer(() => {
    part(() => {
      poly([[9, 49], [9, 40], [12, 37], [15, 39], [18, 38], [19, 43], [25, 45], [26, 49]], (lx, ly, x, y) => pick(ROCK, 0.56 - (ly - 43) * 0.045 - (lx - 14) * 0.015 + stone(lx, ly) * 1.6, x, y));
      poly([[42, 49], [44, 45], [49, 43], [50, 37], [54, 34], [57, 39], [59, 40], [59, 49]], (lx, ly, x, y) => pick(ROCK, 0.54 - (ly - 41) * 0.035 - (lx - 52) * 0.016 + stone(lx, ly) * 1.6, x, y));
    });
    part(() => {
      ell(20, 47.5, 5.5, 3.4, ball(ROCK, 0.02, stone));
      ell(47, 48, 5.5, 3, ball(ROCK, -0.02, stone));
      box(9, 47.4, 59, 49, 0, SAND, 0.55, (lx, ly, x, y) => (h2(x, y) - 0.5) * 0.4, 0);
    });
  });
  const trim = layer(() => {
    part(() => {
      box(8, 9, 60, 11.4, 0.3, WALL, 0.55, brush, 0.8);
      box(8, 48.6, 60, 51.4, 0.3, WALL, 0.7, brush, 0.8);
      box(7.6, 9, 9.4, 51.4, 0.3, WALL, 0.55, null, 0.6);
      box(58.8, 9, 60.4, 51.4, 0.3, WALL, 0.4, null, 0.6);
      box(25.8, 11.4, 27.2, 48.6, 0, WALL, 0.55, null, 0.5);
      box(41.8, 11.4, 43.2, 48.6, 0, WALL, 0.45, null, 0.5);
    }, INK);
  });
  function inside(x, y, c, w, h) {
    const px = Math.round(x * Z + OX), py = Math.round(y * Z + OY);
    for (let v = 0; v < (h || 2); v++) for (let u = 0; u < (w || 2); u++) {
      const X = px + u, Yy = py + v;
      if (X >= X0 && X < X1 && Yy >= Y0 && Yy < Y1) tgt[Yy * S + X] = c;
    }
  }
  function fishShape(cx, cy, dir, rp, flap) {
    part(() => {
      poly([[cx - dir * 2.4, cy], [cx - dir * 4.6, cy - 1.9 + flap], [cx - dir * 3.8, cy + flap * 0.4], [cx - dir * 4.6, cy + 1.9 + flap]], rp[4]);
      ell(cx, cy, 3.2, 1.7, (nx, ny, nz, lx, ly, x, y) => pick(rp, 0.66 - ny * 0.4 + nz * 0.12, x, y));
      poly([[cx - 1.2, cy - 1.4], [cx - dir * 1.2, cy - 2.8], [cx + 1, cy - 1.4]], rp[3]);
    }, SEA[2]);
    inside(cx + dir * 1.8 - 0.4, cy - 0.6, INK, 2, 2);
  }
  function render(f, a) {
    blit(frameWall);
    for (let y = Y0; y < Y1; y++) {
      const ly = (y - OY) / Z;
      for (let x = X0; x < X1; x++) {
        const i = y * S + x;
        let c = water[i];
        if (ly < 25) {
          const lx = (x - OX) / Z;
          const n = Math.sin(lx * 0.55 + a + Math.sin(ly * 0.5 - a) * 1.6) + Math.sin(lx * 0.34 - a * 2 + ly * 0.6 + 2);
          const m = Math.abs(n);
          if (m < 0.2 && ((x + y) & 1 || ly < 18)) c = ly < 15 ? SEA[SEA.length - 1] : ly < 20 ? SEA[18] : SEA[15];
        }
        tgt[i] = c;
      }
    }
    for (let k = 0; k < 4; k++) {
      const sx = 13 + k * 13 + Math.sin(a + k * 1.8) * 2;
      for (let j = 0; j < 34; j++) if ((j + k) % 2 === 0) inside(sx + j * 0.32, 12 + j * 0.6, SEA[14 - (j >> 3)], 2, 2);
    }
    const bx = 33 + 10 * Math.sin(a), by = 24 + Math.sin(a * 2);
    part(() => {
      poly([[bx - 12, by], [bx - 8, by - 2.4], [bx - 3, by - 3.4], [bx + 2, by - 7], [bx + 3, by - 3], [bx + 8, by - 1], [bx + 13, by - 5], [bx + 11.6, by - 0.4], [bx + 12.6, by + 4.4], [bx + 7, by + 1.2], [bx + 1, by + 2.4], [bx - 1, by + 5], [bx - 3, by + 3], [bx - 9, by + 2]], (lx, ly, x, y) => pick(SEA, 0.3 - (ly - by) * 0.03, x, y));
    }, SEA[1]);
    inside(bx - 8, by - 0.6, SEA[18]);
    for (let k = 0; k < 3; k++) inside(bx - 5 + k * 1.2, by - 0.8, SEA[2], 1, 6);
    const fish = [[0, 29, 1], [7, 33, 0], [13, 27, 0], [17, 36, 1], [25, 31, 0], [31, 37, 0], [38, 28, 1]];
    for (const [o, y, c] of fish) {
      const x = 8 + ((o + f) % 48) * 52 / 48;
      const yy = y + Math.sin(a * 2 + o);
      if (x > 13.6 && x < 54.4) fishShape(x, yy, 1, c ? FY : FW, Math.sin(a * 6 + o) * 0.6);
    }
    for (let i = 0; i < 3; i++) {
      const x = [22, 45, 49][i];
      for (let y = 47; y > 32 + i * 3; y -= 0.45) {
        const xx = x + 1.5 * Math.sin(y * 0.6 + a * 2 + i) * (1 - (y - 32) / 20);
        inside(xx, y, WEED[5], 3, 2); inside(xx + 0.9, y, WEED[2], 2, 2);
        if (((y * 2) | 0) % 6 === 0) { inside(xx - 1.2, y, WEED[7], 3, 2); inside(xx + 1.6, y - 0.6, WEED[3], 3, 2); }
      }
    }
    blit(rocks);
    for (let i = 0; i < 9; i++) {
      const p = (f / 48 + i * 0.37) % 1;
      const x = [15, 17, 41, 43, 30, 52, 16, 42, 53][i] + Math.sin(p * 12 + i), y = 45 - p * 32;
      if (i % 3 === 0) { inside(x, y, SEA[18], 4, 4); inside(x + 0.42, y + 0.42, SEA[9], 2, 2); inside(x + 0.2, y + 0.1, WH, 1, 1); }
      else { inside(x, y, WH, 2, 2); inside(x + 0.8, y + 0.8, SEA[17], 1, 1); }
    }
    blit(trim);
    for (let y = 52.4; y < 60; y += 1.1)
      for (let x = 11; x < 57; x += 0.84) {
        const n = Math.sin(x * 0.45 + a + y * 0.8) + Math.sin(x * 0.7 - a * 2 - y * 0.5);
        const d = Math.abs(x - 34) / 24;
        if (n > 0.9 - (60 - y) * 0.03 && d < 1.05 - (60 - y) * 0.02) dot(x, y, y < 55 ? hex("#2c6a98") : hex("#1f4a72"), 2, 2);
      }
    part(() => {
      ell(34, 46.6, 3.4, 3.7, HUM);
      poly([[29, 60.4], [29.6, 53], [32, 50.6], [36.4, 50.4], [39, 52.6], [40, 60.4]], HUM);
      ell(42, 52.6, 2.4, 2.5, HUM);
      poly([[39.4, 60.4], [39.6, 56], [41, 54.8], [43.4, 55], [44.4, 60.4]], HUM);
    }, RIM);
    line(31.8, 43.9, 34.6, 43.4, hex("#8ed0f4"), 1);
    line(30.4, 52.6, 29.8, 58, hex("#2c5c8c"), 1);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    tgt = fb;
    render(f, f * TAU / N);
    finish();
    return canvas;
  };
})();
return great_aquarium_tank_hi;
},
function(){
const sand_spit_hi = (() => {
  // 砂の岬　12fps・48コマ
  const Z = 2.38;
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(S * S), tmp = new Uint32Array(S * S);
  const post = [];
  let tgt = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const OX = 82 - 34 * Z, OY = 82 - 34 * Z;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  // 色の並びを多段階の階調に展開する
  function R(list, steps) {
    const src = list.split(" ").map(h => hex("#" + h)), n = steps || src.length * 3 - 2, out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + 0.5 + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.75);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.62 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.38; }
  // 質感: 木目・石肌・金属の筋・織り目
  function wood(lx, ly) {
    const w = vn(lx * 0.16, ly * 0.45) * 5;
    return Math.sin(ly * 3.1 + w * 2.2) * 0.07 + (vn(lx * 0.5, ly * 2.4) - 0.5) * 0.16;
  }
  function stone(lx, ly) { const h = h2(lx * 2.4, ly * 2.4); return (fbm(lx * 0.45, ly * 0.45) - 0.5) * 0.28 + (h > 0.93 ? -0.1 : h < 0.05 ? 0.1 : 0); }
  function brush(lx, ly) { return (vn(lx * 0.25, ly * 3.2) - 0.5) * 0.16; }
  function weave(x, y) { return ((x + y * 2) & 3) === 0 ? -0.08 : ((x * 2 + y) & 3) === 1 ? 0.05 : 0; }
  // 左上からの光
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  function mark(xa, ya, xb, yb) { if (xa < bx0) bx0 = xa; if (ya < by0) by0 = ya; if (xb > bx1) bx1 = xb; if (yb > by1) by1 = yb; }
  // 多角形（走査線塗り）。fn(lx,ly,x,y)
  function poly(p, fn) {
    const q = p.map(v => [v[0] * Z + OX, v[1] * Z + OY]);
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    for (const v of q) { a = Math.min(a, v[1]); b = Math.max(b, v[1]); c = Math.min(c, v[0]); d = Math.max(d, v[0]); }
    const ya = Math.max(0, Math.floor(a)), yb = Math.min(S - 1, Math.ceil(b)), isC = typeof fn === "number";
    mark(Math.max(0, Math.floor(c)), ya, Math.min(S - 1, Math.ceil(d)), yb);
    const xs = [];
    for (let y = ya; y <= yb; y++) {
      const yc = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const u = q[i], v = q[j];
        if ((u[1] <= yc) !== (v[1] <= yc)) xs.push(u[0] + (v[0] - u[0]) * (yc - u[1]) / (v[1] - u[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const e = Math.min(S - 1, Math.ceil(xs[k + 1] - 0.5) - 1);
        for (let x = Math.max(0, Math.ceil(xs[k] - 0.5)); x <= e; x++) {
          const col = isC ? fn : fn((x + 0.5 - OX) / Z, (yc - OY) / Z, x, y);
          if (col) tgt[y * S + x] = col;
        }
      }
    }
  }
  // 楕円。fn(nx,ny,nz,lx,ly,x,y)
  function ell(cx, cy, rx, ry, fn) {
    const px = cx * Z + OX, py = cy * Z + OY, ax = rx * Z, ay = ry * Z, isC = typeof fn === "number";
    const xa = Math.max(0, Math.floor(px - ax)), xb = Math.min(S - 1, Math.ceil(px + ax));
    const ya = Math.max(0, Math.floor(py - ay)), yb = Math.min(S - 1, Math.ceil(py + ay));
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ny = (y + 0.5 - py) / ay;
      for (let x = xa; x <= xb; x++) {
        const nx = (x + 0.5 - px) / ax, d = nx * nx + ny * ny;
        if (d > 1) continue;
        const col = isC ? fn : fn(nx, ny, Math.sqrt(1 - d), (x + 0.5 - OX) / Z, (y + 0.5 - OY) / Z, x, y);
        if (col) tgt[y * S + x] = col;
      }
    }
  }
  // 太さが変わる棒。fn(nx,ny,nz,lx,ly,x,y,t,s)
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const ax = x0 * Z + OX, ay = y0 * Z + OY, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    const q0 = r0 * Z, q1 = r1 * Z, m = Math.max(q0, q1), isC = typeof fn === "number";
    const xa = Math.max(0, Math.floor(Math.min(ax, ax + dx) - m)), xb = Math.min(S - 1, Math.ceil(Math.max(ax, ax + dx) + m));
    const ya = Math.max(0, Math.floor(Math.min(ay, ay + dy) - m)), yb = Math.min(S - 1, Math.ceil(Math.max(ay, ay + dy) + m));
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const ex = x + 0.5 - ax, ey = y + 0.5 - ay;
        let t = (ex * dx + ey * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const u = ex - t * dx, v = ey - t * dy, r = q0 + (q1 - q0) * t, d = (u * u + v * v) / (r * r);
        if (d > 1) continue;
        const col = isC ? fn : fn(u / r, v / r, Math.sqrt(1 - d), (x + 0.5 - OX) / Z, (y + 0.5 - OY) / Z, x, y, t, (ey * dx - ex * dy) / len / r);
        if (col) tgt[y * S + x] = col;
      }
    }
  }
  // 曲がった管。pts=[x,y,半径] の列。fn(nx,ny,nz,u,side,lx,ly,x,y)
  const near = new Float32Array(S * S), nearI = new Int16Array(S * S);
  function tube(pts, fn) {
    const q = pts.map(p => [p[0] * Z + OX, p[1] * Z + OY, p[2] * Z]);
    let xa = S, ya = S, xb = 0, yb = 0;
    for (const p of q) {
      xa = Math.min(xa, Math.max(0, Math.floor(p[0] - p[2]))); xb = Math.max(xb, Math.min(S - 1, Math.ceil(p[0] + p[2])));
      ya = Math.min(ya, Math.max(0, Math.floor(p[1] - p[2]))); yb = Math.max(yb, Math.min(S - 1, Math.ceil(p[1] + p[2])));
    }
    for (let y = ya; y <= yb; y++) near.fill(2, y * S + xa, y * S + xb + 1);
    for (let k = 0; k < q.length; k++) {
      const p = q[k], r = p[2];
      for (let y = Math.max(0, Math.floor(p[1] - r)); y <= Math.min(S - 1, Math.ceil(p[1] + r)); y++)
        for (let x = Math.max(0, Math.floor(p[0] - r)); x <= Math.min(S - 1, Math.ceil(p[0] + r)); x++) {
          const u = x + 0.5 - p[0], v = y + 0.5 - p[1], d = (u * u + v * v) / (r * r), i = y * S + x;
          if (d <= 1 && d < near[i]) { near[i] = d; nearI[i] = k; }
        }
    }
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x, d = near[i];
      if (d > 1) continue;
      const k = nearI[i], p = q[k], m = q[Math.max(0, k - 1)], n = q[Math.min(q.length - 1, k + 1)];
      const nx = (x + 0.5 - p[0]) / p[2], ny = (y + 0.5 - p[1]) / p[2], tx = n[0] - m[0], ty = n[1] - m[1];
      const col = typeof fn === "number" ? fn : fn(nx, ny, Math.sqrt(1 - d), k /(q.length - 1), (ny * tx - nx * ty) / (Math.hypot(tx, ty) || 1), (x + 0.5 - OX) / Z, (y + 0.5 - OY) / Z, x, y);
      if (col) tgt[i] = col;
    }
  }
  // 面取りした角丸の板
  function box(x0, y0, x1, y1, rad, rp, base, tex, bw) {
    const b = bw === undefined ? 1 : bw;
    const xa = Math.max(0, Math.round(x0 * Z + OX)), xb = Math.min(S - 1, Math.round(x1 * Z + OX) - 1);
    const ya = Math.max(0, Math.round(y0 * Z + OY)), yb = Math.min(S - 1, Math.round(y1 * Z + OY) - 1);
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5 - OY) / Z, qy = Math.max(y0 + rad - ly, ly - y1 + rad, 0);
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5 - OX) / Z, qx = Math.max(x0 + rad - lx, lx - x1 + rad, 0);
        if (qx * qx + qy * qy > rad * rad) continue;
        let v = base;
        if (ly < y0 + b) v += 0.24; else if (ly > y1 - b) v -= 0.25;
        if (lx < x0 + b) v += 0.15; else if (lx > x1 - b) v -= 0.2;
        v += 0.1 - 0.1 * ((lx - x0) / (x1 - x0) + (ly - y0) / (y1 - y0));
        if (tex) v += tex(lx, ly, x, y);
        tgt[y * S + x] = pick(rp, v, x, y);
      }
    }
  }
  // 縦向きの円柱
  function cyl(x0, y0, x1, y1, rp, bias, tex) {
    const cx = (x0 + x1) / 2, hw = (x1 - x0) / 2;
    box(x0, y0, x1, y1, 0, rp, 0, (lx, ly, x, y) => {
      const n = cl((lx - cx) / hw, -1, 1), s = Math.abs(n + 0.45) < 0.14 ? 0.2 : 0;
      return Math.sqrt(1 - n * n * 0.85) * 0.72 - n * 0.3 + 0.06 + s + (bias || 0) + (tex ? tex(lx, ly, x, y) : 0) - 0.05;
    }, 0);
  }
  // よくある陰影
  function ball(rp, bias, tex) {
    return (nx, ny, nz, lx, ly, x, y) => pick(rp, lt(nx, ny, nz) + (bias || 0) + (tex ? tex(lx, ly, x, y) : 0), x, y);
  }
  function flat(rp, v, tex) { return (lx, ly, x, y) => pick(rp, v + (tex ? tex(lx, ly, x, y) : 0), x, y); }
  // 太さ w 画素の線
  function line(x0, y0, x1, y1, c, w) {
    const ax = x0 * Z + OX, ay = y0 * Z + OY, bx = x1 * Z + OX, by = y1 * Z + OY, k = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n - k / 2), y = Math.round(ay + (by - ay) * i / n - k / 2);
      for (let v = 0; v < k; v++) for (let u = 0; u < k; u++) {
        const X = x + u, Y = y + v;
        if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) tgt[Y * S + X] = c;
      }
    }
    mark(Math.max(0, Math.floor(Math.min(ax, bx)) - k), Math.max(0, Math.floor(Math.min(ay, by)) - k), Math.min(S - 1, Math.ceil(Math.max(ax, bx)) + k), Math.min(S - 1, Math.ceil(Math.max(ay, by)) + k));
  }
  function ink(c) { return pack(20 + (c & 255) * 0.25, 10 + ((c >> 8) & 255) * 0.2, 28 + ((c >> 16) & 255) * 0.24); }
  // 別バッファの絵を輪郭つきで重ねる
  function merge(src, dst, xa, ya, xb, yb, dx, dy, edge) {
    for (let y = Math.max(0, ya - 1); y <= Math.min(S - 1, yb + 1); y++) {
      const ty = y + dy;
      if (ty < 1 || ty >= S - 1) continue;
      for (let x = Math.max(0, xa - 1); x <= Math.min(S - 1, xb + 1); x++) {
        const tx = x + dx;
        if (tx < 1 || tx >= S - 1) continue;
        const i = y * S + x, j = ty * S + tx, c = src[i];
        if (c) dst[j] = c;
        else if (edge !== 0 && dst[j]) {
          const n = src[i - 1] || src[i + 1] || src[i - S] || src[i + S];
          if (n) dst[j] = edge || ink(n);
        }
      }
    }
  }
  // 部品ごとに描いて境目に輪郭を入れる
  function part(fn, edge) {
    const base = tgt;
    tgt = tmp; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    tgt = base;
    if (bx1 < 0) return;
    const xa = bx0, ya = by0, xb = bx1, yb = by1;
    merge(tmp, base, xa, ya, xb, yb, 0, 0, edge);
    for (let y = ya; y <= yb; y++) tmp.fill(0, y * S + xa, y * S + xb + 1);
  }
  // 動かない部分は最初に一度だけ描いておく
  function layer(fn) {
    const d = new Uint32Array(S * S), base = tgt;
    tgt = d; fn(); tgt = base;
    let xa = S, ya = S, xb = -1, yb = -1;
    for (let i = 0; i < S * S; i++) {
      if (!d[i]) continue;
      const x = i % S, y = (i / S) | 0;
      if (x < xa) xa = x; if (x > xb) xb = x; if (y < ya) ya = y; if (y > yb) yb = y;
    }
    return { d, xa, ya, xb, yb };
  }
  function blit(L, dx, dy, edge) { merge(L.d, tgt, L.xa, L.ya, L.xb, L.yb, dx || 0, dy || 0, edge); }
  // 輪郭の上に置く光や粒
  function dot(x, y, c, w, h) { post.push([Math.round(x * Z + OX), Math.round(y * Z + OY), w || 2, h || w || 2, c]); }
  function spark(x, y, r, c) {
    const px = Math.round(x * Z + OX), py = Math.round(y * Z + OY), k = Math.round(r * Z), w = hex("#ffffff");
    post.push([px - 1, py - 1, 3, 3, w]);
    for (let i = 2; i <= k; i++) {
      const col = i <= k / 2 ? w : c, t = i <= k / 2 ? 2 : 1;
      post.push([px - i, py, 1, t, col], [px + i, py, 1, t, col], [px, py - i, t, 1, col], [px, py + i, t, 1, col]);
    }
    post.push([px - 2, py - 2, 1, 1, c], [px + 2, py - 2, 1, 1, c], [px - 2, py + 2, 1, 1, c], [px + 2, py + 2, 1, 1, c]);
  }
  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i + S] || fb[i - 1] || fb[i + 1];
        data[i] = n ? ink(n) : 0;
      }
    }
    for (const p of post) {
      for (let v = 0; v < p[3]; v++) for (let u = 0; u < p[2]; u++) {
        const x = p[0] + u, y = p[1] + v;
        if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = p[4];
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }
  const WH = hex("#ffffff"), INK = hex("#251728");

  const SEA = R("0e3a6c 14447c 1a5c9c 2478bc 3096d4 46b4e4 7cd4f4");
  const SHOAL = R("46b4e4 6fd8e0 8ee4e8 c0f4ec");
  const SAND = R("8a6438 b08450 c99a5c e0bc7c f2d596 fff0c0 fffae0");
  const PINE = R("0c2c20 14402c 1f6038 338a46 5cb45a 8cd46c");
  const BARK = R("2e140c 4a2418 7a4022 a8602c d08c48");
  const bez = t => { const u = 1 - t; return [u * u * 18 + 2 * u * t * 50 + t * t * 31, u * u * 49 + 2 * u * t * 49 + t * t * 22]; };
  const wid = t => 6.5 * (1 - t) + 1.3;
  const pts = [];
  for (let i = 0; i <= 44; i++) pts.push([bez(i / 44), wid(i / 44)]);
  // 砂州からの距離を画素ごとに持っておき、波打ち際を毎コマ作る
  const dist = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const lx = (x + 0.5 - OX) / Z, ly = (y + 0.5 - OY) / Z;
    let m = 99;
    for (let i = 0; i <= 44; i++) {
      const [p, w] = pts[i], d = Math.hypot(lx - p[0], (ly - p[1] - 0.5) * 1.12) - w;
      if (d < m) m = d;
    }
    dist[y * S + x] = m;
  }
  const sea = layer(() => {
    ell(34, 42.5, 28.4, 17.8, (nx, ny, nz, lx, ly, x, y) => pick(SEA, 0.12 + (nx * -0.1), x, y));
    ell(34, 39, 28.4, 18.2, (nx, ny, nz, lx, ly, x, y) => pick(SEA, 0.66 - ny * 0.14 - nx * 0.08 + (fbm(lx * 0.16, ly * 0.32) - 0.5) * 0.36 - Math.max(0, (nx * nx + ny * ny) - 0.72) * 0.7, x, y));
  });
  const spit = layer(() => {
    part(() => {
      for (const [p, w] of pts) ell(p[0], p[1] + 1.1, w, w * 0.85, SAND[5]);
      for (const [p, w] of pts) ell(p[0], p[1], w - 0.4, w * 0.8 - 0.3, SAND[10]);
      for (const [p, w] of pts) ell(p[0] - 0.8, p[1] - 0.8, w * 0.6, w * 0.45, SAND[13]);
      for (let i = 0; i < S * S; i++) {
        if (!tgt[i]) continue;
        const x = i % S, y = (i / S) | 0, lx = (x - OX) / Z, ly = (y - OY) / Z, n = h2(x, y), r = Math.sin((lx + ly * 1.7) * 1.9 + vn(lx * 0.3, ly * 0.3) * 6);
        if (n > 0.93) tgt[i] = SAND[15]; else if (n < 0.06) tgt[i] = SAND[6]; else if (r > 0.92 && dist[i] < -0.9) tgt[i] = SAND[8];
      }
    }, SAND[3]);
    for (const [x, y] of [[22, 49], [29, 46], [37, 43], [39, 35]]) { ell(x, y, 0.8, 0.6, SAND[2]); dot(x - 0.5, y - 0.5, SAND[17], 1, 1); }
  });
  function clump(cx, cy, rx, ry) {
    part(() => {
      ell(cx, cy, rx, ry, (nx, ny, nz, lx, ly, x, y) => {
        const edge = nx * nx + ny * ny;
        if (edge > 0.62 && h2(lx * 1.9 - cx * 3, ly * 2.2 - cy * 3) > 0.62) return 0;
        return pick(PINE, lt(nx, ny, nz) * 0.8 + (vn((lx - cx) * 1.6, (ly - cy) * 2.6) - 0.5) * 0.5, x, y);
      });
      for (let k = -3; k <= 3; k++) {
        const x = cx + k * rx * 0.27, y = cy - ry * 0.45 + (k & 1) * 0.9 + Math.abs(k) * 0.2;
        line(x - 0.6, y + 0.7, x, y, PINE[13], 1); line(x, y, x + 0.7, y + 0.6, PINE[11], 1);
      }
    });
  }
  function render(f, a) {
    blit(sea);
    for (let i = 0; i < 11; i++) {
      const x = [12, 20, 13, 25, 53, 55, 46, 51, 32, 44, 17][i], y = [33, 26, 42, 33, 38, 46, 53, 29, 23, 25, 50][i];
      const o = 2 * Math.sin(a + i * 1.7);
      line(x + o, y, x + o + 3, y, SEA[16], 1);
      line(x + o + 0.8, y + 0.6, x + o + 2.2, y + 0.6, SEA[9], 1);
    }
    const w = 1.6 + 1.5 * Math.sin(a * 2), w2 = 1.6 + 1.5 * Math.sin(a * 2 - 1.6);
    for (let i = 0; i < S * S; i++) {
      const d = dist[i];
      if (d > 6.2 || d < -0.6) continue;
      const x = i % S, y = (i / S) | 0, wob = (vn(x * 0.16, y * 0.16) - 0.5) * 1.1, e = d + wob;
      if (e < w - 0.9) tgt[i] = pick(SHOAL, 0.9 - e * 0.1, x, y);
      else if (e < w + 0.35) tgt[i] = h2(x, y) > 0.22 ? WH : SHOAL[SHOAL.length - 1];
      else if (tgt[i] && e < 3.8) tgt[i] = pick(SHOAL, 0.56 - (e - w) * 0.2, x, y);
      else if (tgt[i] && Math.abs(e - w2 - 3) < 0.28 && h2(x >> 2, y >> 1) > 0.35) tgt[i] = SEA[17];
    }
    blit(spit);
    const sw = Math.sin(a);
    part(() => {
      cap(40, 29.5, 42, 12, 1.7, 0.9, ball(BARK, 0, (lx, ly) => (vn(lx * 1.2, ly * 2.4) - 0.5) * 0.45));
      cap(40.8, 21, 37, 19, 0.7, 0.4, BARK[5]);
      cap(41.4, 17, 45, 15.5, 0.7, 0.4, BARK[5]);
      line(38.6, 29.6, 36.8, 30.6, BARK[4], 3);
      line(41, 29.8, 43.4, 30.4, BARK[4], 3);
    });
    clump(38 + sw, 19.6, 7.2, 3.3);
    clump(45 + sw, 16, 7, 3.2);
    clump(41.4 + sw, 11, 7.8, 4);
    for (let i = 0; i < 3; i++) {
      const t = 0.2 + i * 0.22;
      if ((f + i * 16) % 48 < 8) spark([10, 56, 22][i], [30, 33, 27][i], 1.6, hex("#c8f4ff"));
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    tgt = fb;
    render(f, f * TAU / N);
    finish();
    return canvas;
  };
})();
return sand_spit_hi;
},
function(){
const angklung_hi = (() => {
  // アンクルン　12fps・48コマ
  const Z = 2.34;
  const S = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(S * S), tmp = new Uint32Array(S * S);
  const post = [];
  let tgt = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const OX = 82 - 34 * Z, OY = 82 - 34 * Z;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  // 色の並びを多段階の階調に展開する
  function R(list, steps) {
    const src = list.split(" ").map(h => hex("#" + h)), n = steps || src.length * 3 - 2, out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + 0.5 + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.75);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.62 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.38; }
  // 質感: 木目・石肌・金属の筋・織り目
  function wood(lx, ly) {
    const w = vn(lx * 0.16, ly * 0.45) * 5;
    return Math.sin(ly * 3.1 + w * 2.2) * 0.07 + (vn(lx * 0.5, ly * 2.4) - 0.5) * 0.16;
  }
  function stone(lx, ly) { const h = h2(lx * 2.4, ly * 2.4); return (fbm(lx * 0.45, ly * 0.45) - 0.5) * 0.28 + (h > 0.93 ? -0.1 : h < 0.05 ? 0.1 : 0); }
  function brush(lx, ly) { return (vn(lx * 0.25, ly * 3.2) - 0.5) * 0.16; }
  function weave(x, y) { return ((x + y * 2) & 3) === 0 ? -0.08 : ((x * 2 + y) & 3) === 1 ? 0.05 : 0; }
  // 左上からの光
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  function mark(xa, ya, xb, yb) { if (xa < bx0) bx0 = xa; if (ya < by0) by0 = ya; if (xb > bx1) bx1 = xb; if (yb > by1) by1 = yb; }
  // 多角形（走査線塗り）。fn(lx,ly,x,y)
  function poly(p, fn) {
    const q = p.map(v => [v[0] * Z + OX, v[1] * Z + OY]);
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    for (const v of q) { a = Math.min(a, v[1]); b = Math.max(b, v[1]); c = Math.min(c, v[0]); d = Math.max(d, v[0]); }
    const ya = Math.max(0, Math.floor(a)), yb = Math.min(S - 1, Math.ceil(b)), isC = typeof fn === "number";
    mark(Math.max(0, Math.floor(c)), ya, Math.min(S - 1, Math.ceil(d)), yb);
    const xs = [];
    for (let y = ya; y <= yb; y++) {
      const yc = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const u = q[i], v = q[j];
        if ((u[1] <= yc) !== (v[1] <= yc)) xs.push(u[0] + (v[0] - u[0]) * (yc - u[1]) / (v[1] - u[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const e = Math.min(S - 1, Math.ceil(xs[k + 1] - 0.5) - 1);
        for (let x = Math.max(0, Math.ceil(xs[k] - 0.5)); x <= e; x++) {
          const col = isC ? fn : fn((x + 0.5 - OX) / Z, (yc - OY) / Z, x, y);
          if (col) tgt[y * S + x] = col;
        }
      }
    }
  }
  // 楕円。fn(nx,ny,nz,lx,ly,x,y)
  function ell(cx, cy, rx, ry, fn) {
    const px = cx * Z + OX, py = cy * Z + OY, ax = rx * Z, ay = ry * Z, isC = typeof fn === "number";
    const xa = Math.max(0, Math.floor(px - ax)), xb = Math.min(S - 1, Math.ceil(px + ax));
    const ya = Math.max(0, Math.floor(py - ay)), yb = Math.min(S - 1, Math.ceil(py + ay));
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ny = (y + 0.5 - py) / ay;
      for (let x = xa; x <= xb; x++) {
        const nx = (x + 0.5 - px) / ax, d = nx * nx + ny * ny;
        if (d > 1) continue;
        const col = isC ? fn : fn(nx, ny, Math.sqrt(1 - d), (x + 0.5 - OX) / Z, (y + 0.5 - OY) / Z, x, y);
        if (col) tgt[y * S + x] = col;
      }
    }
  }
  // 太さが変わる棒。fn(nx,ny,nz,lx,ly,x,y,t,s)
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const ax = x0 * Z + OX, ay = y0 * Z + OY, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    const q0 = r0 * Z, q1 = r1 * Z, m = Math.max(q0, q1), isC = typeof fn === "number";
    const xa = Math.max(0, Math.floor(Math.min(ax, ax + dx) - m)), xb = Math.min(S - 1, Math.ceil(Math.max(ax, ax + dx) + m));
    const ya = Math.max(0, Math.floor(Math.min(ay, ay + dy) - m)), yb = Math.min(S - 1, Math.ceil(Math.max(ay, ay + dy) + m));
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const ex = x + 0.5 - ax, ey = y + 0.5 - ay;
        let t = (ex * dx + ey * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const u = ex - t * dx, v = ey - t * dy, r = q0 + (q1 - q0) * t, d = (u * u + v * v) / (r * r);
        if (d > 1) continue;
        const col = isC ? fn : fn(u / r, v / r, Math.sqrt(1 - d), (x + 0.5 - OX) / Z, (y + 0.5 - OY) / Z, x, y, t, (ey * dx - ex * dy) / len / r);
        if (col) tgt[y * S + x] = col;
      }
    }
  }
  // 曲がった管。pts=[x,y,半径] の列。fn(nx,ny,nz,u,side,lx,ly,x,y)
  const near = new Float32Array(S * S), nearI = new Int16Array(S * S);
  function tube(pts, fn) {
    const q = pts.map(p => [p[0] * Z + OX, p[1] * Z + OY, p[2] * Z]);
    let xa = S, ya = S, xb = 0, yb = 0;
    for (const p of q) {
      xa = Math.min(xa, Math.max(0, Math.floor(p[0] - p[2]))); xb = Math.max(xb, Math.min(S - 1, Math.ceil(p[0] + p[2])));
      ya = Math.min(ya, Math.max(0, Math.floor(p[1] - p[2]))); yb = Math.max(yb, Math.min(S - 1, Math.ceil(p[1] + p[2])));
    }
    for (let y = ya; y <= yb; y++) near.fill(2, y * S + xa, y * S + xb + 1);
    for (let k = 0; k < q.length; k++) {
      const p = q[k], r = p[2];
      for (let y = Math.max(0, Math.floor(p[1] - r)); y <= Math.min(S - 1, Math.ceil(p[1] + r)); y++)
        for (let x = Math.max(0, Math.floor(p[0] - r)); x <= Math.min(S - 1, Math.ceil(p[0] + r)); x++) {
          const u = x + 0.5 - p[0], v = y + 0.5 - p[1], d = (u * u + v * v) / (r * r), i = y * S + x;
          if (d <= 1 && d < near[i]) { near[i] = d; nearI[i] = k; }
        }
    }
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x, d = near[i];
      if (d > 1) continue;
      const k = nearI[i], p = q[k], m = q[Math.max(0, k - 1)], n = q[Math.min(q.length - 1, k + 1)];
      const nx = (x + 0.5 - p[0]) / p[2], ny = (y + 0.5 - p[1]) / p[2], tx = n[0] - m[0], ty = n[1] - m[1];
      const col = typeof fn === "number" ? fn : fn(nx, ny, Math.sqrt(1 - d), k /(q.length - 1), (ny * tx - nx * ty) / (Math.hypot(tx, ty) || 1), (x + 0.5 - OX) / Z, (y + 0.5 - OY) / Z, x, y);
      if (col) tgt[i] = col;
    }
  }
  // 面取りした角丸の板
  function box(x0, y0, x1, y1, rad, rp, base, tex, bw) {
    const b = bw === undefined ? 1 : bw;
    const xa = Math.max(0, Math.round(x0 * Z + OX)), xb = Math.min(S - 1, Math.round(x1 * Z + OX) - 1);
    const ya = Math.max(0, Math.round(y0 * Z + OY)), yb = Math.min(S - 1, Math.round(y1 * Z + OY) - 1);
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5 - OY) / Z, qy = Math.max(y0 + rad - ly, ly - y1 + rad, 0);
      for (let x = xa; x <= xb; x++) {
        const lx = (x + 0.5 - OX) / Z, qx = Math.max(x0 + rad - lx, lx - x1 + rad, 0);
        if (qx * qx + qy * qy > rad * rad) continue;
        let v = base;
        if (ly < y0 + b) v += 0.24; else if (ly > y1 - b) v -= 0.25;
        if (lx < x0 + b) v += 0.15; else if (lx > x1 - b) v -= 0.2;
        v += 0.1 - 0.1 * ((lx - x0) / (x1 - x0) + (ly - y0) / (y1 - y0));
        if (tex) v += tex(lx, ly, x, y);
        tgt[y * S + x] = pick(rp, v, x, y);
      }
    }
  }
  // 縦向きの円柱
  function cyl(x0, y0, x1, y1, rp, bias, tex) {
    const cx = (x0 + x1) / 2, hw = (x1 - x0) / 2;
    box(x0, y0, x1, y1, 0, rp, 0, (lx, ly, x, y) => {
      const n = cl((lx - cx) / hw, -1, 1), s = Math.abs(n + 0.45) < 0.14 ? 0.2 : 0;
      return Math.sqrt(1 - n * n * 0.85) * 0.72 - n * 0.3 + 0.06 + s + (bias || 0) + (tex ? tex(lx, ly, x, y) : 0) - 0.05;
    }, 0);
  }
  // よくある陰影
  function ball(rp, bias, tex) {
    return (nx, ny, nz, lx, ly, x, y) => pick(rp, lt(nx, ny, nz) + (bias || 0) + (tex ? tex(lx, ly, x, y) : 0), x, y);
  }
  function flat(rp, v, tex) { return (lx, ly, x, y) => pick(rp, v + (tex ? tex(lx, ly, x, y) : 0), x, y); }
  // 太さ w 画素の線
  function line(x0, y0, x1, y1, c, w) {
    const ax = x0 * Z + OX, ay = y0 * Z + OY, bx = x1 * Z + OX, by = y1 * Z + OY, k = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n - k / 2), y = Math.round(ay + (by - ay) * i / n - k / 2);
      for (let v = 0; v < k; v++) for (let u = 0; u < k; u++) {
        const X = x + u, Y = y + v;
        if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) tgt[Y * S + X] = c;
      }
    }
    mark(Math.max(0, Math.floor(Math.min(ax, bx)) - k), Math.max(0, Math.floor(Math.min(ay, by)) - k), Math.min(S - 1, Math.ceil(Math.max(ax, bx)) + k), Math.min(S - 1, Math.ceil(Math.max(ay, by)) + k));
  }
  function ink(c) { return pack(20 + (c & 255) * 0.25, 10 + ((c >> 8) & 255) * 0.2, 28 + ((c >> 16) & 255) * 0.24); }
  // 別バッファの絵を輪郭つきで重ねる
  function merge(src, dst, xa, ya, xb, yb, dx, dy, edge) {
    for (let y = Math.max(0, ya - 1); y <= Math.min(S - 1, yb + 1); y++) {
      const ty = y + dy;
      if (ty < 1 || ty >= S - 1) continue;
      for (let x = Math.max(0, xa - 1); x <= Math.min(S - 1, xb + 1); x++) {
        const tx = x + dx;
        if (tx < 1 || tx >= S - 1) continue;
        const i = y * S + x, j = ty * S + tx, c = src[i];
        if (c) dst[j] = c;
        else if (edge !== 0 && dst[j]) {
          const n = src[i - 1] || src[i + 1] || src[i - S] || src[i + S];
          if (n) dst[j] = edge || ink(n);
        }
      }
    }
  }
  // 部品ごとに描いて境目に輪郭を入れる
  function part(fn, edge) {
    const base = tgt;
    tgt = tmp; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    tgt = base;
    if (bx1 < 0) return;
    const xa = bx0, ya = by0, xb = bx1, yb = by1;
    merge(tmp, base, xa, ya, xb, yb, 0, 0, edge);
    for (let y = ya; y <= yb; y++) tmp.fill(0, y * S + xa, y * S + xb + 1);
  }
  // 動かない部分は最初に一度だけ描いておく
  function layer(fn) {
    const d = new Uint32Array(S * S), base = tgt;
    tgt = d; fn(); tgt = base;
    let xa = S, ya = S, xb = -1, yb = -1;
    for (let i = 0; i < S * S; i++) {
      if (!d[i]) continue;
      const x = i % S, y = (i / S) | 0;
      if (x < xa) xa = x; if (x > xb) xb = x; if (y < ya) ya = y; if (y > yb) yb = y;
    }
    return { d, xa, ya, xb, yb };
  }
  function blit(L, dx, dy, edge) { merge(L.d, tgt, L.xa, L.ya, L.xb, L.yb, dx || 0, dy || 0, edge); }
  // 輪郭の上に置く光や粒
  function dot(x, y, c, w, h) { post.push([Math.round(x * Z + OX), Math.round(y * Z + OY), w || 2, h || w || 2, c]); }
  function spark(x, y, r, c) {
    const px = Math.round(x * Z + OX), py = Math.round(y * Z + OY), k = Math.round(r * Z), w = hex("#ffffff");
    post.push([px - 1, py - 1, 3, 3, w]);
    for (let i = 2; i <= k; i++) {
      const col = i <= k / 2 ? w : c, t = i <= k / 2 ? 2 : 1;
      post.push([px - i, py, 1, t, col], [px + i, py, 1, t, col], [px, py - i, t, 1, col], [px, py + i, t, 1, col]);
    }
    post.push([px - 2, py - 2, 1, 1, c], [px + 2, py - 2, 1, 1, c], [px - 2, py + 2, 1, 1, c], [px + 2, py + 2, 1, 1, c]);
  }
  function finish() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - S] || fb[i + S] || fb[i - 1] || fb[i + 1];
        data[i] = n ? ink(n) : 0;
      }
    }
    for (const p of post) {
      for (let v = 0; v < p[3]; v++) for (let u = 0; u < p[2]; u++) {
        const x = p[0] + u, y = p[1] + v;
        if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = p[4];
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }
  const WH = hex("#ffffff"), INK = hex("#251728");

  const WOOD = R("34140e 4a1f16 7a3820 a9562a d07f3c f0ad5c ffd08c");
  const BAM = R("5a3410 8a5a14 bc8a24 e4b63e f8d868 fff2a8 fffbdc");
  const TIE = R("4a140c 7a2a20 a84030 d06048");
  const NOTE = [hex("#ff6a58"), hex("#3fa8ff"), hex("#ffcb3d"), hex("#5cd47a")];
  const woodV = (lx, ly) => wood(ly, lx) * 1.2;
  function render(f, a) {
    const sw = Math.sin(a * 4) * 2.4, lag = Math.sin(a * 4 - 1.3) * 1.6;
    const sh = x => Math.round(x * 2.34) / 2.34;
    const dx = sh(sw);
    part(() => {
      for (const x of [12, 53]) cap(x, 56, x + dx, 11, 2, 1.8, ball(WOOD, 0.02, (lx, ly) => (vn(lx * 3 - ly * 0.1, ly * 0.3) - 0.5) * 0.3));
      cap(32 + dx, 9, 32, 55, 0.9, 0.9, ball(WOOD, -0.08));
    });
    part(() => cap(10 + dx, 12, 55 + dx, 12, 2.6, 2.6, ball(WOOD, 0.02, (lx, ly) => wood(lx - dx, ly * 1.3))));
    for (const x of [12, 32, 53]) part(() => { box(x + dx - 1.4, 9.2, x + dx + 1.4, 14.8, 0.4, TIE, 0.55, (lx, ly, px, py) => ((py & 3) === 0 ? -0.3 : 0), 0.6); });
    const tubes = [[18, 17, 9], [28, 24, 8], [37, 30, 7], [46, 36, 6]];
    tubes.forEach(([x, top, w]) => {
      const o = dx + lag, bx = sh(x + o * 0.5), hw = Math.ceil(w / 2);
      line(x + dx + 2, 13, bx + 2.4, top + 3, TIE[2], 2);
      const fiber = (lx, ly) => (vn((lx - bx) * 2.6, ly * 0.18) - 0.5) * 0.2;
      part(() => {
        cyl(bx + 1, top + 2, bx + 1 + hw, top + 11, BAM, 0.02, fiber);
        ell(bx + 1 + hw / 2, top + 2.6, hw / 2, 2.6, ball(BAM, 0.06));
        poly([[bx + 2, top + 4], [bx + hw, top + 3.4], [bx + hw, top + 10], [bx + 2, top + 10]], (lx, ly, px, py) => pick(BAM, 0.2 - (lx - bx - 2) * 0.05 + (ly - top - 4) * 0.012, px, py));
        line(bx + 2, top + 4, bx + 2, top + 10, BAM[2], 1);
        cyl(bx, top + 10, bx + w, 53, BAM, 0.04, fiber);
        ell(bx + w / 2, top + 10.2, w / 2, 1.1, BAM[12]);
        box(bx + hw + 0.6, top + 10, bx + w - 0.6, top + 11.8, 0.3, BAM, 0.1, null, 0.4);
        line(bx + 0.2, top + 16.4, bx + w - 0.4, top + 16.4, BAM[3], 2);
        line(bx + 0.2, top + 17.4, bx + w - 0.4, top + 17.4, BAM[16], 1);
        if (43 - top > 14) { line(bx + 0.2, 45, bx + w - 0.4, 45, BAM[4], 2); line(bx + 0.2, 46, bx + w - 0.4, 46, BAM[15], 1); }
        box(bx, 49.6, bx + w, 52, 0.2, TIE, 0.55, (lx, ly, px, py) => (((px + py) & 3) === 0 ? 0.25 : 0), 0.6);
        line(bx + 1.6, top + 20, bx + 1.6, Math.min(43, top + 20 + Math.max(2, 26 - top)), BAM[17], 2);
      });
    });
    part(() => {
      box(6 + dx, 52, 60 + dx, 58, 1.2, WOOD, 0.52, (lx, ly) => wood(lx - dx, ly), 1.2);
      for (const x of [13, 32, 51]) { box(x + dx, 53, x + 2.2 + dx, 57, 0.4, WOOD, 0.05, null, 0.4); ell(x + 1.1 + dx, 53.8, 0.6, 0.6, WOOD[15]); }
    });
    if (Math.abs(sw) > 1.7) {
      const s = sw > 0 ? -1 : 1;
      for (let k = 0; k < 3; k++) line(34 + s * 24.5 + dx * 0.4, 22 + k * 7, 34 + s * 27 + dx * 0.4, 23 + k * 7, BAM[9], 2);
    }
    for (let i = 0; i < 4; i++) {
      const p = (f / 24 + i * 0.25) % 1;
      if (p > 0.85) continue;
      const s = i % 2 ? 1 : -1;
      const x = 34 + s * (20 + p * 6), y = 33 - p * 14 + (i > 1 ? 15 : 0);
      const c = NOTE[i];
      part(() => {
        ell(x + 0.8, y + 4, 1.7, 1.3, c);
        box(x + 1.7, y - 0.4, x + 2.6, y + 4.2, 0, [c], 0, null, 0);
        poly([[x + 2.4, y - 0.4], [x + 4.6, y + 1.4], [x + 3.8, y + 3], [x + 3.6, y + 1.8], [x + 2.4, y + 1]], c);
      });
      dot(x + 0.1, y + 3.3, WH, 2, 1);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    tgt = fb;
    render(f, f * TAU / N);
    finish();
    return canvas;
  };
})();
return angklung_hi;
}
]);
