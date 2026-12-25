window.pixelBatch("4241-mono",[
function(){
const dentures_model_mono = (() => {
  // 入れ歯 1bit 12fps 48コマ
  const S = 72, OX = 2, OY = 2, N = 48;
  // ---- 1bit 描画部品（黒と白のみ・順序ディザ・太い主線） ----
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const D = 156, NN = D * D, Z = 150 / S, M = (D - S * Z) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const THR = new Float32Array(16);
  [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].forEach((v, i) => { THR[i] = (v + 0.5) / 16; });
  const mk = () => ({ k: new Uint8Array(NN), v: new Float32Array(NN), x0: D, y0: D, x1: -1, y1: -1 });
  const pool = [mk(), mk(), mk()];
  let depth = 0, g = pool[0];
  const post = [];
  const wipe = L => { L.k.fill(0); L.x0 = D; L.y0 = D; L.x1 = -1; L.y1 = -1; };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const toX = u => (u + OX + 0.5) * Z + M;
  const toY = v => (v + OY + 0.5) * Z + M;
  function set(x, y, val) {
    const i = y * D + x;
    if (val === "K") g.k[i] = 2;
    else if (val === "W") g.k[i] = 3;
    else { g.k[i] = 1; g.v[i] = val; }
    if (x < g.x0) g.x0 = x;
    if (x > g.x1) g.x1 = x;
    if (y < g.y0) g.y0 = y;
    if (y > g.y1) g.y1 = y;
  }
  // fn(u, v) -> 濃淡 0..1 / "K" / "W" / null
  function area(u0, v0, u1, v1, fn, o) {
    const xa = Math.max(2, Math.floor(toX(u0)) - 1), xb = Math.min(D - 3, Math.ceil(toX(u1)) + 1);
    const ya = Math.max(2, Math.floor(toY(v0)) - 1), yb = Math.min(D - 3, Math.ceil(toY(v1)) + 1);
    const clip = o && o.clip;
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5 - M) / Z - OY - 0.5;
      for (let x = xa; x <= xb; x++) {
        if (clip && !g.k[y * D + x]) continue;
        const c = fn((x + 0.5 - M) / Z - OX - 0.5, v);
        if (c !== null && c !== undefined) set(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c, o) {
    const ramp = Array.isArray(c);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (ramp) return c[0] + (c[1] - c[0]) * clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.5) / 1.45, 0, 1);
      return typeof c === "function" ? c(u, v) : c;
    }, o);
  }
  function rect(x, y, w, h, c, o) {
    area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) => {
      if (u < x - 0.5 || u >= x + w - 0.5 || v < y - 0.5 || v >= y + h - 0.5) return null;
      return typeof c === "function" ? c(u, v) : c;
    }, o);
  }
  function poly(p, c, o) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (u, v) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return typeof c === "function" ? c(u, v) : c;
    }, o);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, o) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, ramp = Array.isArray(c);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      let t = ((u - x0) * dx + (v - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ax = u - x0 - t * dx, ay = v - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ax * ax + ay * ay > r * r) return null;
      if (ramp) return c[0] + (c[1] - c[0]) * clamp(0.5 - (0.55 * ax + 0.75 * ay) / r * 0.62, 0, 1);
      return typeof c === "function" ? c(u, v, t) : c;
    }, o);
  }
  function curve(p, r0, r1, c, o) {
    const m = p.length - 1;
    for (let i = 0; i < m; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / m, r0 + (r1 - r0) * (i + 1) / m, c, o);
    }
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, w = 1 - u;
      p.push([w * w * a[0] + 2 * w * u * b[0] + u * u * c[0], w * w * a[1] + 2 * w * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  // 線: 太さ w は実ピクセル
  function line(x0, y0, x1, y1, c, w, o) {
    const r = (w || 2) / 2 / Z;
    seg(x0, y0, x1, y1, r, r, c === undefined ? "K" : c, o);
  }
  function path(p, c, w, o) {
    for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w, o);
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 部品を重ねる。境目に黒い主線を入れる（edge: false で線なし）
  function part(fn, o) {
    const base = g;
    g = pool[++depth] || (pool[depth] = mk());
    wipe(g);
    fn();
    const top = g;
    g = base;
    depth--;
    if (top.x1 < 0) return;
    const edge = !(o && o.edge === false), t = top.k;
    for (let y = Math.max(2, top.y0 - 2); y <= Math.min(D - 3, top.y1 + 2); y++) {
      for (let x = Math.max(2, top.x0 - 2); x <= Math.min(D - 3, top.x1 + 2); x++) {
        const i = y * D + x;
        if (t[i]) {
          const rim = edge && (!t[i - 1] || !t[i + 1] || !t[i - D] || !t[i + D]);
          set(x, y, rim || t[i] === 2 ? "K" : t[i] === 3 ? "W" : top.v[i]);
        } else if (edge && g.k[i] && (t[i - 1] || t[i + 1] || t[i - D] || t[i + D] || t[i - 2] || t[i + 2] || t[i - D - D] || t[i + D + D] || t[i - D - 1] || t[i - D + 1] || t[i + D - 1] || t[i + D + 1])) {
          g.k[i] = 2;
        }
      }
    }
  }
  // 最前面の小物: 白黒の縁取り付き
  function bit(u, v, r, ink) {
    post.push([0, Math.round(toX(u) - 0.5), Math.round(toY(v) - 0.5), r || 1, ink || "W"]);
  }
  function spark(u, v, r) {
    post.push([1, Math.round(toX(u) - 0.5), Math.round(toY(v) - 0.5), Math.max(2, Math.round(r * 2))]);
  }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < D - 1 && y < D - 1) out[y * D + x] = c;
  }
  function flush() {
    const k = g.k;
    for (let y = 0; y < D; y++) {
      for (let x = 0; x < D; x++) {
        const i = y * D + x, a = k[i];
        if (a) out[i] = a === 2 ? BLACK : a === 3 ? WHITE : g.v[i] > THR[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
        else if (x > 0 && y > 0 && x < D - 1 && y < D - 1 && (k[i - 1] || k[i + 1] || k[i - D] || k[i + D] || k[i - 2] || k[i + 2] || k[i - D - D] || k[i + D + D] || k[i - D - 1] || k[i - D + 1] || k[i + D - 1] || k[i + D + 1])) out[i] = BLACK;
        else out[i] = 0;
      }
    }
    for (const q of post) {
      const X = q[1], Y = q[2], r = q[3];
      if (q[0] === 0) {
        const fill = q[4] === "K" ? BLACK : WHITE, halo = q[4] === "K" ? WHITE : BLACK;
        for (let dy = -r - 1; dy <= r + 1; dy++) {
          for (let dx = -r - 1; dx <= r + 1; dx++) {
            const d = dx * dx + dy * dy;
            if (d <= r * r + 0.5) mark(X + dx, Y + dy, fill);
            else if (d <= (r + 1.4) * (r + 1.4)) mark(X + dx, Y + dy, halo);
          }
        }
      } else {
        for (let i = -r - 1; i <= r + 1; i++) {
          for (let j = -1; j <= 1; j++) { mark(X + i, Y + j, BLACK); mark(X + j, Y + i, BLACK); }
        }
        for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
        mark(X - 1, Y - 1, WHITE); mark(X + 1, Y - 1, WHITE); mark(X - 1, Y + 1, WHITE); mark(X + 1, Y + 1, WHITE);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

function scene(f, t) {
  const c = f % 16;
  const open = f >= 34 ? 7 : c < 6 ? 7 * Math.sin((c / 6) * Math.PI / 2) : c < 10 ? 7 : c < 12 ? 4 : 0;
  const top = 8 + (7 - open), bot = 38 - (7 - open);
  // 奥の歯ぐきと口の中
  if (open > 1) {
    part(() => {
      for (const x of [11, 57]) seg(x, top + 16, x, bot + 8, 4, 4, [0.1, 0.45]);
    });
    for (let x = 17; x <= 51; x += 7) {
      part(() => rect(x, top + 17, 5, 3.4, 0.6));
      part(() => rect(x, bot + 1.6, 5, 3.4, 0.6));
    }
  }
  const tooth = (x, y, w, h, down) => part(() => {
    const e = down ? y + h - 0.5 : y - 0.5, d = down ? -1.8 : 1.8;
    poly(down
      ? [[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, e + d], [x + w - 2, e], [x + 1, e], [x - 0.5, e + d]]
      : [[x + 1, y - 0.5], [x + w - 2, y - 0.5], [x + w - 0.5, y + d], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5], [x - 0.5, y + d]],
      (u) => u > x + w - 2.4 ? 0.7 : "W");
  });
  const widths = [[6, 7, -3], [13, 7, -1], [20, 7, 0], [27, 7, 1], [34, 7, 1], [41, 7, 0], [48, 7, -1], [55, 7, -3]];
  // 下の義歯
  part(() => {
    poly([[5, bot + 7], [13, bot + 11], [34, bot + 13], [55, bot + 11], [63, bot + 7], [62, bot + 17], [52, bot + 24], [34, bot + 26], [16, bot + 24], [6, bot + 17]], (x, y) => {
      const d = y - bot - Math.abs(x - 34) * -0.08;
      return d < 14 ? 0.68 : d < 19 ? 0.52 : d < 23 ? 0.34 : 0.18;
    });
    path([[11, bot + 18], [17, bot + 21], [25, bot + 22]], "W", 2);
  });
  for (const [x, w, dy] of widths) tooth(x, bot + 3 + dy, w, 11, false);
  for (const [x, w, dy] of widths) part(() => ell(x + 3, bot + 14 + dy, 4.6, 3.4, [0.3, 0.85]));
  // 上の義歯
  part(() => {
    poly([[6, top + 3], [16, top - 3], [34, top - 5], [52, top - 3], [62, top + 3], [63, top + 14], [55, top + 11], [34, top + 9], [13, top + 11], [5, top + 14]], (x, y) => {
      const d = y - top;
      return d < 0 ? 0.88 : d < 5 ? 0.7 : d < 9 ? 0.52 : 0.35;
    });
    path([[14, top + 2], [20, top - 1], [29, top - 2]], "W", 2.5);
    for (const x of [20, 34, 48]) line(x, top + 3, x, top + 7, 0.3, 1.5);
  });
  for (const [x, w, dy] of widths) tooth(x, top + 10 - dy, w, 11, true);
  for (const [x, w, dy] of widths) part(() => ell(x + 3, top + 10 - dy, 4.6, 3.4, [0.3, 0.85]));
  // かちっと噛んだ合図
  if (open === 0 && f < 34) {
    for (const [x, s] of [[3, -1], [64, 1]]) {
      const y = top + 20;
      line(x, y, x + s * 1.5, y, "K", 2);
      line(x, y - 4, x + s * 1.5, y - 5.5, "K", 2);
      line(x, y + 4, x + s * 1.5, y + 5.5, "K", 2);
    }
  }
  [[23, 2], [44, 6], [16, 8]].forEach(([x, off], i) => {
    const p = (f + off * 3 + i * 5) % 24;
    if (p < 8) spark(x + i, top + 14, p < 2 || p > 5 ? 1 : 3);
  });
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    depth = 0;
    g = pool[0];
    wipe(g);
    post.length = 0;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return dentures_model_mono;
},
function(){
const medicine_grinder_yagen_mono = (() => {
  // 薬研 1bit 12fps 48コマ
  const S = 76, OX = 3, OY = -3, N = 48;
  // ---- 1bit 描画部品（黒と白のみ・順序ディザ・太い主線） ----
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const D = 156, NN = D * D, Z = 150 / S, M = (D - S * Z) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const THR = new Float32Array(16);
  [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].forEach((v, i) => { THR[i] = (v + 0.5) / 16; });
  const mk = () => ({ k: new Uint8Array(NN), v: new Float32Array(NN), x0: D, y0: D, x1: -1, y1: -1 });
  const pool = [mk(), mk(), mk()];
  let depth = 0, g = pool[0];
  const post = [];
  const wipe = L => { L.k.fill(0); L.x0 = D; L.y0 = D; L.x1 = -1; L.y1 = -1; };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const toX = u => (u + OX + 0.5) * Z + M;
  const toY = v => (v + OY + 0.5) * Z + M;
  function set(x, y, val) {
    const i = y * D + x;
    if (val === "K") g.k[i] = 2;
    else if (val === "W") g.k[i] = 3;
    else { g.k[i] = 1; g.v[i] = val; }
    if (x < g.x0) g.x0 = x;
    if (x > g.x1) g.x1 = x;
    if (y < g.y0) g.y0 = y;
    if (y > g.y1) g.y1 = y;
  }
  // fn(u, v) -> 濃淡 0..1 / "K" / "W" / null
  function area(u0, v0, u1, v1, fn, o) {
    const xa = Math.max(2, Math.floor(toX(u0)) - 1), xb = Math.min(D - 3, Math.ceil(toX(u1)) + 1);
    const ya = Math.max(2, Math.floor(toY(v0)) - 1), yb = Math.min(D - 3, Math.ceil(toY(v1)) + 1);
    const clip = o && o.clip;
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5 - M) / Z - OY - 0.5;
      for (let x = xa; x <= xb; x++) {
        if (clip && !g.k[y * D + x]) continue;
        const c = fn((x + 0.5 - M) / Z - OX - 0.5, v);
        if (c !== null && c !== undefined) set(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c, o) {
    const ramp = Array.isArray(c);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (ramp) return c[0] + (c[1] - c[0]) * clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.5) / 1.45, 0, 1);
      return typeof c === "function" ? c(u, v) : c;
    }, o);
  }
  function rect(x, y, w, h, c, o) {
    area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) => {
      if (u < x - 0.5 || u >= x + w - 0.5 || v < y - 0.5 || v >= y + h - 0.5) return null;
      return typeof c === "function" ? c(u, v) : c;
    }, o);
  }
  function poly(p, c, o) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (u, v) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return typeof c === "function" ? c(u, v) : c;
    }, o);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, o) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, ramp = Array.isArray(c);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      let t = ((u - x0) * dx + (v - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ax = u - x0 - t * dx, ay = v - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ax * ax + ay * ay > r * r) return null;
      if (ramp) return c[0] + (c[1] - c[0]) * clamp(0.5 - (0.55 * ax + 0.75 * ay) / r * 0.62, 0, 1);
      return typeof c === "function" ? c(u, v, t) : c;
    }, o);
  }
  function curve(p, r0, r1, c, o) {
    const m = p.length - 1;
    for (let i = 0; i < m; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / m, r0 + (r1 - r0) * (i + 1) / m, c, o);
    }
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, w = 1 - u;
      p.push([w * w * a[0] + 2 * w * u * b[0] + u * u * c[0], w * w * a[1] + 2 * w * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  // 線: 太さ w は実ピクセル
  function line(x0, y0, x1, y1, c, w, o) {
    const r = (w || 2) / 2 / Z;
    seg(x0, y0, x1, y1, r, r, c === undefined ? "K" : c, o);
  }
  function path(p, c, w, o) {
    for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w, o);
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 部品を重ねる。境目に黒い主線を入れる（edge: false で線なし）
  function part(fn, o) {
    const base = g;
    g = pool[++depth] || (pool[depth] = mk());
    wipe(g);
    fn();
    const top = g;
    g = base;
    depth--;
    if (top.x1 < 0) return;
    const edge = !(o && o.edge === false), t = top.k;
    for (let y = Math.max(2, top.y0 - 2); y <= Math.min(D - 3, top.y1 + 2); y++) {
      for (let x = Math.max(2, top.x0 - 2); x <= Math.min(D - 3, top.x1 + 2); x++) {
        const i = y * D + x;
        if (t[i]) {
          const rim = edge && (!t[i - 1] || !t[i + 1] || !t[i - D] || !t[i + D]);
          set(x, y, rim || t[i] === 2 ? "K" : t[i] === 3 ? "W" : top.v[i]);
        } else if (edge && g.k[i] && (t[i - 1] || t[i + 1] || t[i - D] || t[i + D] || t[i - 2] || t[i + 2] || t[i - D - D] || t[i + D + D] || t[i - D - 1] || t[i - D + 1] || t[i + D - 1] || t[i + D + 1])) {
          g.k[i] = 2;
        }
      }
    }
  }
  // 最前面の小物: 白黒の縁取り付き
  function bit(u, v, r, ink) {
    post.push([0, Math.round(toX(u) - 0.5), Math.round(toY(v) - 0.5), r || 1, ink || "W"]);
  }
  function spark(u, v, r) {
    post.push([1, Math.round(toX(u) - 0.5), Math.round(toY(v) - 0.5), Math.max(2, Math.round(r * 2))]);
  }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < D - 1 && y < D - 1) out[y * D + x] = c;
  }
  function flush() {
    const k = g.k;
    for (let y = 0; y < D; y++) {
      for (let x = 0; x < D; x++) {
        const i = y * D + x, a = k[i];
        if (a) out[i] = a === 2 ? BLACK : a === 3 ? WHITE : g.v[i] > THR[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
        else if (x > 0 && y > 0 && x < D - 1 && y < D - 1 && (k[i - 1] || k[i + 1] || k[i - D] || k[i + D] || k[i - 2] || k[i + 2] || k[i - D - D] || k[i + D + D] || k[i - D - 1] || k[i - D + 1] || k[i + D - 1] || k[i + D + 1])) out[i] = BLACK;
        else out[i] = 0;
      }
    }
    for (const q of post) {
      const X = q[1], Y = q[2], r = q[3];
      if (q[0] === 0) {
        const fill = q[4] === "K" ? BLACK : WHITE, halo = q[4] === "K" ? WHITE : BLACK;
        for (let dy = -r - 1; dy <= r + 1; dy++) {
          for (let dx = -r - 1; dx <= r + 1; dx++) {
            const d = dx * dx + dy * dy;
            if (d <= r * r + 0.5) mark(X + dx, Y + dy, fill);
            else if (d <= (r + 1.4) * (r + 1.4)) mark(X + dx, Y + dy, halo);
          }
        }
      } else {
        for (let i = -r - 1; i <= r + 1; i++) {
          for (let j = -1; j <= 1; j++) { mark(X + i, Y + j, BLACK); mark(X + j, Y + i, BLACK); }
        }
        for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
        mark(X - 1, Y - 1, WHITE); mark(X + 1, Y - 1, WHITE); mark(X - 1, Y + 1, WHITE); mark(X + 1, Y + 1, WHITE);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

function scene(f, t) {
  const wx = 34 + Math.sin(t * 2) * 11;
  const wy = 33 + Math.pow((wx - 34) / 11, 2) * -2;
  const roll = (wx - 34) / 14;
  // 舟形の受け皿（奥の縁と内側）
  part(() => {
    poly([[3, 37], [10, 40], [20, 43], [48, 43], [58, 40], [65, 37], [58, 49], [10, 49]], "K");
    curve([[3, 37], [12, 42], [24, 45], [44, 45], [56, 42], [65, 37]], 1.7, 1.7, [0.3, 0.8]);
    ell(34, 48, 20, 3.4, 0.6);
  });
  // 円盤の車輪
  part(() => {
    ell(wx, wy, 15, 15, [0.05, 0.65]);
    ell(wx, wy, 11.5, 11.5, "K");
    ell(wx, wy, 10.3, 10.3, [0.08, 0.45]);
  });
  for (let k = 0; k < 4; k++) {
    const a = roll + k * Math.PI / 2;
    line(wx + Math.cos(a) * 5, wy + Math.sin(a) * 5, wx + Math.cos(a) * 9.4, wy + Math.sin(a) * 9.4, "W", 3);
  }
  // 受け皿の手前（黒い鉄の艶）
  part(() => {
    poly([[3, 38], [12, 44], [24, 47], [44, 47], [56, 44], [65, 38], [63, 46], [56, 55], [46, 58], [22, 58], [12, 55], [5, 46]], (x, y) => {
      const d = y - 46 + Math.abs(x - 34) * 0.18;
      return d < 2 ? 0.55 : d < 8 ? 0.28 : 0.1;
    });
    curve([[3, 38], [12, 44], [24, 47], [44, 47], [56, 44], [65, 38]], 1.4, 1.4, [0.55, 1.2]);
    path([[11, 49], [16, 51.5], [22, 52.5]], "W", 2);
    line(25, 52.7, 28, 52.8, "W", 2);
  });
  for (const x of [14, 44]) part(() => rect(x, 58, 11, 5, (u, v) => v < 59 ? 0.75 : v < 61 ? 0.35 : 0.1));
  // 軸（車輪の中心を通る木の握り）
  part(() => seg(wx - 17, wy + 1, wx + 17, wy - 1, 2.6, 2.6, [0.35, 1.1]));
  for (const s of [-1, 1]) part(() => {
    seg(wx + s * 14, wy - s, wx + s * 18, wy - s, 3.4, 3.4, [0.3, 1.0]);
    line(wx + s * 16, wy - s - 3, wx + s * 16, wy - s + 3, "K", 1, { clip: true });
  });
  part(() => ell(wx, wy, 4.6, 4.6, [0.4, 1.3]));
  part(() => ell(wx, wy, 1.8, 1.8, "K"));
  // こぼれた粉
  for (const [x, rx, ry] of [[8, 5.8, 3.2], [61, 4.8, 2.8]]) {
    part(() => {
      ell(x, 62, rx, ry, [0.45, 1.05]);
      for (let k = 0; k < 6; k++) ell(x - 3 + k * 1.3, 61 + (k * 3) % 3, 0.45, 0.45, "K", { clip: true });
    });
  }
  // 舞う薬草の粉
  const dir = Math.cos(t * 2) >= 0 ? -1 : 1;
  const speed = Math.abs(Math.cos(t * 2));
  if (speed > 0.3) {
    for (let k = 0; k < 7; k++) {
      const u = ((f * 2 + k * 7) % 16) / 16;
      const x = wx + dir * (11 + u * 10 + (k % 3) * 2);
      const y = 40 - Math.sin(u * Math.PI) * (6 + (k % 4) * 3);
      bit(Math.max(2, Math.min(66, x)), y, u < 0.6 ? 1 : 0, k % 2 ? "W" : "K");
    }
  }
  if (f % 24 < 6) spark(wx - 7, wy - 8, f % 24 < 2 || f % 24 > 3 ? 1 : 2);
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    depth = 0;
    g = pool[0];
    wipe(g);
    post.length = 0;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return medicine_grinder_yagen_mono;
},
function(){
const skin_cross_section_mono = (() => {
  // 皮膚の断面 1bit 12fps 48コマ
  const S = 72, OX = 0, OY = -1, N = 48;
  // ---- 1bit 描画部品（黒と白のみ・順序ディザ・太い主線） ----
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const D = 156, NN = D * D, Z = 150 / S, M = (D - S * Z) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const THR = new Float32Array(16);
  [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].forEach((v, i) => { THR[i] = (v + 0.5) / 16; });
  const mk = () => ({ k: new Uint8Array(NN), v: new Float32Array(NN), x0: D, y0: D, x1: -1, y1: -1 });
  const pool = [mk(), mk(), mk()];
  let depth = 0, g = pool[0];
  const post = [];
  const wipe = L => { L.k.fill(0); L.x0 = D; L.y0 = D; L.x1 = -1; L.y1 = -1; };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const toX = u => (u + OX + 0.5) * Z + M;
  const toY = v => (v + OY + 0.5) * Z + M;
  function set(x, y, val) {
    const i = y * D + x;
    if (val === "K") g.k[i] = 2;
    else if (val === "W") g.k[i] = 3;
    else { g.k[i] = 1; g.v[i] = val; }
    if (x < g.x0) g.x0 = x;
    if (x > g.x1) g.x1 = x;
    if (y < g.y0) g.y0 = y;
    if (y > g.y1) g.y1 = y;
  }
  // fn(u, v) -> 濃淡 0..1 / "K" / "W" / null
  function area(u0, v0, u1, v1, fn, o) {
    const xa = Math.max(2, Math.floor(toX(u0)) - 1), xb = Math.min(D - 3, Math.ceil(toX(u1)) + 1);
    const ya = Math.max(2, Math.floor(toY(v0)) - 1), yb = Math.min(D - 3, Math.ceil(toY(v1)) + 1);
    const clip = o && o.clip;
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5 - M) / Z - OY - 0.5;
      for (let x = xa; x <= xb; x++) {
        if (clip && !g.k[y * D + x]) continue;
        const c = fn((x + 0.5 - M) / Z - OX - 0.5, v);
        if (c !== null && c !== undefined) set(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c, o) {
    const ramp = Array.isArray(c);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (ramp) return c[0] + (c[1] - c[0]) * clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.5) / 1.45, 0, 1);
      return typeof c === "function" ? c(u, v) : c;
    }, o);
  }
  function rect(x, y, w, h, c, o) {
    area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) => {
      if (u < x - 0.5 || u >= x + w - 0.5 || v < y - 0.5 || v >= y + h - 0.5) return null;
      return typeof c === "function" ? c(u, v) : c;
    }, o);
  }
  function poly(p, c, o) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (u, v) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return typeof c === "function" ? c(u, v) : c;
    }, o);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, o) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, ramp = Array.isArray(c);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      let t = ((u - x0) * dx + (v - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ax = u - x0 - t * dx, ay = v - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ax * ax + ay * ay > r * r) return null;
      if (ramp) return c[0] + (c[1] - c[0]) * clamp(0.5 - (0.55 * ax + 0.75 * ay) / r * 0.62, 0, 1);
      return typeof c === "function" ? c(u, v, t) : c;
    }, o);
  }
  function curve(p, r0, r1, c, o) {
    const m = p.length - 1;
    for (let i = 0; i < m; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / m, r0 + (r1 - r0) * (i + 1) / m, c, o);
    }
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, w = 1 - u;
      p.push([w * w * a[0] + 2 * w * u * b[0] + u * u * c[0], w * w * a[1] + 2 * w * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  // 線: 太さ w は実ピクセル
  function line(x0, y0, x1, y1, c, w, o) {
    const r = (w || 2) / 2 / Z;
    seg(x0, y0, x1, y1, r, r, c === undefined ? "K" : c, o);
  }
  function path(p, c, w, o) {
    for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w, o);
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 部品を重ねる。境目に黒い主線を入れる（edge: false で線なし）
  function part(fn, o) {
    const base = g;
    g = pool[++depth] || (pool[depth] = mk());
    wipe(g);
    fn();
    const top = g;
    g = base;
    depth--;
    if (top.x1 < 0) return;
    const edge = !(o && o.edge === false), t = top.k;
    for (let y = Math.max(2, top.y0 - 2); y <= Math.min(D - 3, top.y1 + 2); y++) {
      for (let x = Math.max(2, top.x0 - 2); x <= Math.min(D - 3, top.x1 + 2); x++) {
        const i = y * D + x;
        if (t[i]) {
          const rim = edge && (!t[i - 1] || !t[i + 1] || !t[i - D] || !t[i + D]);
          set(x, y, rim || t[i] === 2 ? "K" : t[i] === 3 ? "W" : top.v[i]);
        } else if (edge && g.k[i] && (t[i - 1] || t[i + 1] || t[i - D] || t[i + D] || t[i - 2] || t[i + 2] || t[i - D - D] || t[i + D + D] || t[i - D - 1] || t[i - D + 1] || t[i + D - 1] || t[i + D + 1])) {
          g.k[i] = 2;
        }
      }
    }
  }
  // 最前面の小物: 白黒の縁取り付き
  function bit(u, v, r, ink) {
    post.push([0, Math.round(toX(u) - 0.5), Math.round(toY(v) - 0.5), r || 1, ink || "W"]);
  }
  function spark(u, v, r) {
    post.push([1, Math.round(toX(u) - 0.5), Math.round(toY(v) - 0.5), Math.max(2, Math.round(r * 2))]);
  }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < D - 1 && y < D - 1) out[y * D + x] = c;
  }
  function flush() {
    const k = g.k;
    for (let y = 0; y < D; y++) {
      for (let x = 0; x < D; x++) {
        const i = y * D + x, a = k[i];
        if (a) out[i] = a === 2 ? BLACK : a === 3 ? WHITE : g.v[i] > THR[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
        else if (x > 0 && y > 0 && x < D - 1 && y < D - 1 && (k[i - 1] || k[i + 1] || k[i - D] || k[i + D] || k[i - 2] || k[i + 2] || k[i - D - D] || k[i + D + D] || k[i - D - 1] || k[i - D + 1] || k[i + D - 1] || k[i + D + 1])) out[i] = BLACK;
        else out[i] = 0;
      }
    }
    for (const q of post) {
      const X = q[1], Y = q[2], r = q[3];
      if (q[0] === 0) {
        const fill = q[4] === "K" ? BLACK : WHITE, halo = q[4] === "K" ? WHITE : BLACK;
        for (let dy = -r - 1; dy <= r + 1; dy++) {
          for (let dx = -r - 1; dx <= r + 1; dx++) {
            const d = dx * dx + dy * dy;
            if (d <= r * r + 0.5) mark(X + dx, Y + dy, fill);
            else if (d <= (r + 1.4) * (r + 1.4)) mark(X + dx, Y + dy, halo);
          }
        }
      } else {
        for (let i = -r - 1; i <= r + 1; i++) {
          for (let j = -1; j <= 1; j++) { mark(X + i, Y + j, BLACK); mark(X + j, Y + i, BLACK); }
        }
        for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
        mark(X - 1, Y - 1, WHITE); mark(X + 1, Y - 1, WHITE); mark(X - 1, Y + 1, WHITE); mark(X + 1, Y + 1, WHITE);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

function scene(f, t) {
  // 正面: 表皮・真皮・脂肪
  part(() => {
    area(6, 27, 49, 66, (x, y) => {
      if (x < 5.5 || x > 49.5 || y < 26.5 || y > 65.5) return null;
      const w = Math.sin(x * 0.55) * 1.3;
      if (y < 33 + w) return y < 29 ? 0.8 : y > 31.8 + w ? "K" : 0.55;
      if (y < 51 + Math.sin(x * 0.35) * 1.2) return 0.92;
      return 0.2;
    });
    for (let k = 0; k < 22; k++) {
      const x = 8 + (k * 17) % 41, y = 36 + (k * 11) % 14;
      line(x, y, x + 1.6, y + (k % 2 ? 0.8 : -0.8), 0.3, 1);
    }
  });
  // 脂肪の粒
  for (let j = 0; j < 3; j++) {
    for (let i = 0; i < 6; i++) {
      const x = 10 + i * 7 + (j % 2) * 3, y = 54.5 + j * 4.8;
      if (x < 47) part(() => ell(x, y, 3.6, 2.8, [0.55, 1.25]));
    }
  }
  // 側面
  part(() => {
    poly([[50, 27], [65, 15], [65, 54], [50, 66]], (x, y) => {
      const v = y + (x - 50) * 0.8;
      if (v < 33) return 0.3;
      if (v < 51) return 0.55;
      return ((x + y) % 7 < 2) || (v % 5 < 1) ? "K" : 0.35;
    });
  });
  // 上面
  part(() => {
    poly([[6, 27], [21, 15], [65, 15], [50, 27]], (x, y) => y < 18 ? "W" : y < 24 ? 0.93 : 0.8);
  });
  for (const [x, y] of [[17, 23], [31, 24], [47, 23], [37, 21], [12, 25], [59, 19]]) ell(x, y, 0.9, 0.6, "K");
  // 血管
  path([[8, 48], [20, 45], [30, 49], [48, 46]], "K", 3);
  path([[8, 50.6], [22, 48], [32, 51], [48, 49]], 0.45, 3);
  // 汗腺と汗の管
  path([[37, 27], [35, 31], [38, 35], [35, 39], [37, 42]], "K", 2);
  for (const [x, y] of [[35, 43], [39, 42], [37, 45.5]]) {
    part(() => ell(x, y, 2.6, 2.2, 0.35));
    ell(x, y, 0.7, 0.7, "W");
  }
  // 毛根
  for (const x of [15, 26]) {
    part(() => {
      seg(x, 27, x + 5, 43, 1.8, 2.2, 0.4);
      ell(x + 5.5, 44, 3.2, 3.2, 0.15);
    });
    line(x, 27, x + 5, 43, "K", 2);
    ell(x + 5.5, 44.5, 1, 1, "W");
    part(() => ell(x + 7, 34, 2.4, 1.8, [0.45, 1.0]));
  }
  // 毛
  const hair = (x, y, len, off) => {
    const s = Math.sin(t * 2 + off) * 2.6;
    part(() => curve(bez([x, y], [x - 2, y - len * 0.7], [x + 2 + s, y - len], 10), 1.3, 0.6, "K"));
    ell(x, y, 2, 0.9, "K");
  };
  hair(25, 19, 12, 0.6);
  hair(45, 20, 13, 1.8);
  hair(56, 17, 10, 2.6);
  hair(15, 26, 15, 0);
  hair(26, 26, 13, 1.1);
  // ぷくりと出る汗
  const drop = (x, y, off, max) => {
    const c = (f + off) % 48;
    if (c < 36) {
      const r = 0.9 + Math.min(1, c / 24) * max;
      part(() => ell(x, y - r * 0.6, r, r, [0.55, 1.35]));
      if (r > 1.6) ell(x - r * 0.35, y - r * 0.95, 0.7, 0.7, "W");
    } else if (c < 44) {
      spark(x, y - 2, c < 40 ? 2 : 3);
    }
  };
  drop(37, 26, 0, 3.4);
  drop(52, 22, 22, 2.4);
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    depth = 0;
    g = pool[0];
    wipe(g);
    post.length = 0;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return skin_cross_section_mono;
},
function(){
const ahoge_hair_mono = (() => {
  // ぴょこんとアホ毛 1bit 12fps 48コマ
  const S = 71, OX = -1, OY = 0, N = 48;
  // ---- 1bit 描画部品（黒と白のみ・順序ディザ・太い主線） ----
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const D = 156, NN = D * D, Z = 150 / S, M = (D - S * Z) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const THR = new Float32Array(16);
  [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].forEach((v, i) => { THR[i] = (v + 0.5) / 16; });
  const mk = () => ({ k: new Uint8Array(NN), v: new Float32Array(NN), x0: D, y0: D, x1: -1, y1: -1 });
  const pool = [mk(), mk(), mk()];
  let depth = 0, g = pool[0];
  const post = [];
  const wipe = L => { L.k.fill(0); L.x0 = D; L.y0 = D; L.x1 = -1; L.y1 = -1; };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const toX = u => (u + OX + 0.5) * Z + M;
  const toY = v => (v + OY + 0.5) * Z + M;
  function set(x, y, val) {
    const i = y * D + x;
    if (val === "K") g.k[i] = 2;
    else if (val === "W") g.k[i] = 3;
    else { g.k[i] = 1; g.v[i] = val; }
    if (x < g.x0) g.x0 = x;
    if (x > g.x1) g.x1 = x;
    if (y < g.y0) g.y0 = y;
    if (y > g.y1) g.y1 = y;
  }
  // fn(u, v) -> 濃淡 0..1 / "K" / "W" / null
  function area(u0, v0, u1, v1, fn, o) {
    const xa = Math.max(2, Math.floor(toX(u0)) - 1), xb = Math.min(D - 3, Math.ceil(toX(u1)) + 1);
    const ya = Math.max(2, Math.floor(toY(v0)) - 1), yb = Math.min(D - 3, Math.ceil(toY(v1)) + 1);
    const clip = o && o.clip;
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5 - M) / Z - OY - 0.5;
      for (let x = xa; x <= xb; x++) {
        if (clip && !g.k[y * D + x]) continue;
        const c = fn((x + 0.5 - M) / Z - OX - 0.5, v);
        if (c !== null && c !== undefined) set(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c, o) {
    const ramp = Array.isArray(c);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (ramp) return c[0] + (c[1] - c[0]) * clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.5) / 1.45, 0, 1);
      return typeof c === "function" ? c(u, v) : c;
    }, o);
  }
  function rect(x, y, w, h, c, o) {
    area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) => {
      if (u < x - 0.5 || u >= x + w - 0.5 || v < y - 0.5 || v >= y + h - 0.5) return null;
      return typeof c === "function" ? c(u, v) : c;
    }, o);
  }
  function poly(p, c, o) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (u, v) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return typeof c === "function" ? c(u, v) : c;
    }, o);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, o) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, ramp = Array.isArray(c);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      let t = ((u - x0) * dx + (v - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ax = u - x0 - t * dx, ay = v - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ax * ax + ay * ay > r * r) return null;
      if (ramp) return c[0] + (c[1] - c[0]) * clamp(0.5 - (0.55 * ax + 0.75 * ay) / r * 0.62, 0, 1);
      return typeof c === "function" ? c(u, v, t) : c;
    }, o);
  }
  function curve(p, r0, r1, c, o) {
    const m = p.length - 1;
    for (let i = 0; i < m; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / m, r0 + (r1 - r0) * (i + 1) / m, c, o);
    }
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, w = 1 - u;
      p.push([w * w * a[0] + 2 * w * u * b[0] + u * u * c[0], w * w * a[1] + 2 * w * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  // 線: 太さ w は実ピクセル
  function line(x0, y0, x1, y1, c, w, o) {
    const r = (w || 2) / 2 / Z;
    seg(x0, y0, x1, y1, r, r, c === undefined ? "K" : c, o);
  }
  function path(p, c, w, o) {
    for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w, o);
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 部品を重ねる。境目に黒い主線を入れる（edge: false で線なし）
  function part(fn, o) {
    const base = g;
    g = pool[++depth] || (pool[depth] = mk());
    wipe(g);
    fn();
    const top = g;
    g = base;
    depth--;
    if (top.x1 < 0) return;
    const edge = !(o && o.edge === false), t = top.k;
    for (let y = Math.max(2, top.y0 - 2); y <= Math.min(D - 3, top.y1 + 2); y++) {
      for (let x = Math.max(2, top.x0 - 2); x <= Math.min(D - 3, top.x1 + 2); x++) {
        const i = y * D + x;
        if (t[i]) {
          const rim = edge && (!t[i - 1] || !t[i + 1] || !t[i - D] || !t[i + D]);
          set(x, y, rim || t[i] === 2 ? "K" : t[i] === 3 ? "W" : top.v[i]);
        } else if (edge && g.k[i] && (t[i - 1] || t[i + 1] || t[i - D] || t[i + D] || t[i - 2] || t[i + 2] || t[i - D - D] || t[i + D + D] || t[i - D - 1] || t[i - D + 1] || t[i + D - 1] || t[i + D + 1])) {
          g.k[i] = 2;
        }
      }
    }
  }
  // 最前面の小物: 白黒の縁取り付き
  function bit(u, v, r, ink) {
    post.push([0, Math.round(toX(u) - 0.5), Math.round(toY(v) - 0.5), r || 1, ink || "W"]);
  }
  function spark(u, v, r) {
    post.push([1, Math.round(toX(u) - 0.5), Math.round(toY(v) - 0.5), Math.max(2, Math.round(r * 2))]);
  }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < D - 1 && y < D - 1) out[y * D + x] = c;
  }
  function flush() {
    const k = g.k;
    for (let y = 0; y < D; y++) {
      for (let x = 0; x < D; x++) {
        const i = y * D + x, a = k[i];
        if (a) out[i] = a === 2 ? BLACK : a === 3 ? WHITE : g.v[i] > THR[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
        else if (x > 0 && y > 0 && x < D - 1 && y < D - 1 && (k[i - 1] || k[i + 1] || k[i - D] || k[i + D] || k[i - 2] || k[i + 2] || k[i - D - D] || k[i + D + D] || k[i - D - 1] || k[i - D + 1] || k[i + D - 1] || k[i + D + 1])) out[i] = BLACK;
        else out[i] = 0;
      }
    }
    for (const q of post) {
      const X = q[1], Y = q[2], r = q[3];
      if (q[0] === 0) {
        const fill = q[4] === "K" ? BLACK : WHITE, halo = q[4] === "K" ? WHITE : BLACK;
        for (let dy = -r - 1; dy <= r + 1; dy++) {
          for (let dx = -r - 1; dx <= r + 1; dx++) {
            const d = dx * dx + dy * dy;
            if (d <= r * r + 0.5) mark(X + dx, Y + dy, fill);
            else if (d <= (r + 1.4) * (r + 1.4)) mark(X + dx, Y + dy, halo);
          }
        }
      } else {
        for (let i = -r - 1; i <= r + 1; i++) {
          for (let j = -1; j <= 1; j++) { mark(X + i, Y + j, BLACK); mark(X + j, Y + i, BLACK); }
        }
        for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
        mark(X - 1, Y - 1, WHITE); mark(X + 1, Y - 1, WHITE); mark(X - 1, Y + 1, WHITE); mark(X + 1, Y + 1, WHITE);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

function scene(f, t) {
  // ばねのように弾む
  const c = f % 24;
  const spring = Math.cos(c * Math.PI / 4) * Math.exp(-c / 9);
  const head = c < 3 ? 1 : 0;
  // 首と服
  part(() => rect(28, 53, 13, 8, (x, y) => y < 56 ? 0.62 : 0.9));
  part(() => {
    poly([[14, 66], [19, 59], [28, 57], [34, 61], [40, 57], [49, 59], [54, 66]], (x, y) => y < 61 ? 0.75 : x < 40 ? 0.45 : 0.28);
    path([[19, 66], [22, 61]], "K", 1);
    path([[49, 66], [46, 61]], "K", 1);
  });
  // 耳
  for (const x of [14, 54]) part(() => {
    ell(x, 45 + head, 4, 5.5, [0.65, 1.2]);
    path(bez([x + 1, 42 + head], [x - 3, 45 + head], [x + 1, 48 + head], 6), "K", 1);
  });
  // 後ろ頭
  part(() => {
    ell(34, 40 + head, 20, 18.5, [0.05, 0.55]);
    poly([[15, 40], [14, 52], [19, 51], [19, 58], [25, 53], [29, 60], [34, 54], [40, 60], [43, 53], [49, 57], [49, 51], [55, 52], [53, 40]], (x) => x < 26 ? 0.3 : x < 44 ? 0.16 : 0.06);
  });
  // つむじと毛流れ
  const flow = (a, b, d, col, w) => path(bez([a[0], a[1] + head], [b[0], b[1] + head], [d[0], d[1] + head], 12), col, w, { clip: true });
  flow([36, 27], [22, 30], [17, 46], "K", 2);
  flow([36, 27], [28, 37], [24, 52], "K", 2);
  flow([36, 27], [40, 40], [35, 53], "K", 2);
  flow([36, 27], [50, 33], [50, 48], "K", 2);
  flow([34, 26], [22, 27], [18, 37], "W", 1.5);
  flow([34, 28], [26, 34], [22, 44], 0.75, 1);
  flow([35, 29], [32, 40], [29, 52], 0.55, 1);
  flow([38, 28], [48, 32], [51, 40], 0.7, 1);
  flow([37, 30], [44, 40], [42, 52], 0.45, 1);
  // 天使の輪
  for (let x = 20; x <= 45; x++) {
    const y = 30 + head + (x - 31) * (x - 31) / 38 + ((x % 3) === 0 ? 1 : 0);
    if (x % 9 !== 0) line(x, y - (x > 23 && x < 34 ? 1.2 : 0), x, y + 1, "W", 2, { clip: true });
  }
  // アホ毛
  const root = [35, 23 + head];
  const tip = [47 + spring * 7, 13 - spring * 6 + Math.abs(spring) * 2];
  const ctrl = [33 - spring * 2, 5 - spring * 2];
  part(() => {
    curve(bez(root, ctrl, tip, 14), 3, 0.9, [0.15, 0.75]);
    path(bez([root[0] - 1, root[1] - 3], [ctrl[0] - 1, ctrl[1] + 1], [tip[0] - 5, tip[1] - 3], 10), "W", 1.5, { clip: true });
  });
  // 弾む動きの線
  if (c < 10) {
    const r = c < 5 ? 0 : 2;
    for (const [x, y, dx, dy] of [[55, 8, 1, -1], [58, 15, 1, 0], [56, 21, 1, 1]]) {
      line(x + r * dx, y + r * dy, x + (r + 3) * dx, y + (r + 3) * dy, "K", 2.5);
    }
    line(22 - r, 12, 19 - r, 9, "K", 2.5);
    line(20 - r, 19, 16 - r, 19, "K", 2.5);
  }
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    depth = 0;
    g = pool[0];
    wipe(g);
    post.length = 0;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return ahoge_hair_mono;
},
function(){
const third_eye_mono = (() => {
  // 額の第三の目 1bit 12fps 48コマ
  const S = 71, OX = 1, OY = 4, N = 48;
  // ---- 1bit 描画部品（黒と白のみ・順序ディザ・太い主線） ----
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const D = 156, NN = D * D, Z = 150 / S, M = (D - S * Z) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const THR = new Float32Array(16);
  [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].forEach((v, i) => { THR[i] = (v + 0.5) / 16; });
  const mk = () => ({ k: new Uint8Array(NN), v: new Float32Array(NN), x0: D, y0: D, x1: -1, y1: -1 });
  const pool = [mk(), mk(), mk()];
  let depth = 0, g = pool[0];
  const post = [];
  const wipe = L => { L.k.fill(0); L.x0 = D; L.y0 = D; L.x1 = -1; L.y1 = -1; };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const toX = u => (u + OX + 0.5) * Z + M;
  const toY = v => (v + OY + 0.5) * Z + M;
  function set(x, y, val) {
    const i = y * D + x;
    if (val === "K") g.k[i] = 2;
    else if (val === "W") g.k[i] = 3;
    else { g.k[i] = 1; g.v[i] = val; }
    if (x < g.x0) g.x0 = x;
    if (x > g.x1) g.x1 = x;
    if (y < g.y0) g.y0 = y;
    if (y > g.y1) g.y1 = y;
  }
  // fn(u, v) -> 濃淡 0..1 / "K" / "W" / null
  function area(u0, v0, u1, v1, fn, o) {
    const xa = Math.max(2, Math.floor(toX(u0)) - 1), xb = Math.min(D - 3, Math.ceil(toX(u1)) + 1);
    const ya = Math.max(2, Math.floor(toY(v0)) - 1), yb = Math.min(D - 3, Math.ceil(toY(v1)) + 1);
    const clip = o && o.clip;
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5 - M) / Z - OY - 0.5;
      for (let x = xa; x <= xb; x++) {
        if (clip && !g.k[y * D + x]) continue;
        const c = fn((x + 0.5 - M) / Z - OX - 0.5, v);
        if (c !== null && c !== undefined) set(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c, o) {
    const ramp = Array.isArray(c);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (ramp) return c[0] + (c[1] - c[0]) * clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.5) / 1.45, 0, 1);
      return typeof c === "function" ? c(u, v) : c;
    }, o);
  }
  function rect(x, y, w, h, c, o) {
    area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) => {
      if (u < x - 0.5 || u >= x + w - 0.5 || v < y - 0.5 || v >= y + h - 0.5) return null;
      return typeof c === "function" ? c(u, v) : c;
    }, o);
  }
  function poly(p, c, o) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (u, v) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return typeof c === "function" ? c(u, v) : c;
    }, o);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, o) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, ramp = Array.isArray(c);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      let t = ((u - x0) * dx + (v - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ax = u - x0 - t * dx, ay = v - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ax * ax + ay * ay > r * r) return null;
      if (ramp) return c[0] + (c[1] - c[0]) * clamp(0.5 - (0.55 * ax + 0.75 * ay) / r * 0.62, 0, 1);
      return typeof c === "function" ? c(u, v, t) : c;
    }, o);
  }
  function curve(p, r0, r1, c, o) {
    const m = p.length - 1;
    for (let i = 0; i < m; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / m, r0 + (r1 - r0) * (i + 1) / m, c, o);
    }
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, w = 1 - u;
      p.push([w * w * a[0] + 2 * w * u * b[0] + u * u * c[0], w * w * a[1] + 2 * w * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  // 線: 太さ w は実ピクセル
  function line(x0, y0, x1, y1, c, w, o) {
    const r = (w || 2) / 2 / Z;
    seg(x0, y0, x1, y1, r, r, c === undefined ? "K" : c, o);
  }
  function path(p, c, w, o) {
    for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w, o);
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 部品を重ねる。境目に黒い主線を入れる（edge: false で線なし）
  function part(fn, o) {
    const base = g;
    g = pool[++depth] || (pool[depth] = mk());
    wipe(g);
    fn();
    const top = g;
    g = base;
    depth--;
    if (top.x1 < 0) return;
    const edge = !(o && o.edge === false), t = top.k;
    for (let y = Math.max(2, top.y0 - 2); y <= Math.min(D - 3, top.y1 + 2); y++) {
      for (let x = Math.max(2, top.x0 - 2); x <= Math.min(D - 3, top.x1 + 2); x++) {
        const i = y * D + x;
        if (t[i]) {
          const rim = edge && (!t[i - 1] || !t[i + 1] || !t[i - D] || !t[i + D]);
          set(x, y, rim || t[i] === 2 ? "K" : t[i] === 3 ? "W" : top.v[i]);
        } else if (edge && g.k[i] && (t[i - 1] || t[i + 1] || t[i - D] || t[i + D] || t[i - 2] || t[i + 2] || t[i - D - D] || t[i + D + D] || t[i - D - 1] || t[i - D + 1] || t[i + D - 1] || t[i + D + 1])) {
          g.k[i] = 2;
        }
      }
    }
  }
  // 最前面の小物: 白黒の縁取り付き
  function bit(u, v, r, ink) {
    post.push([0, Math.round(toX(u) - 0.5), Math.round(toY(v) - 0.5), r || 1, ink || "W"]);
  }
  function spark(u, v, r) {
    post.push([1, Math.round(toX(u) - 0.5), Math.round(toY(v) - 0.5), Math.max(2, Math.round(r * 2))]);
  }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < D - 1 && y < D - 1) out[y * D + x] = c;
  }
  function flush() {
    const k = g.k;
    for (let y = 0; y < D; y++) {
      for (let x = 0; x < D; x++) {
        const i = y * D + x, a = k[i];
        if (a) out[i] = a === 2 ? BLACK : a === 3 ? WHITE : g.v[i] > THR[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
        else if (x > 0 && y > 0 && x < D - 1 && y < D - 1 && (k[i - 1] || k[i + 1] || k[i - D] || k[i + D] || k[i - 2] || k[i + 2] || k[i - D - D] || k[i + D + D] || k[i - D - 1] || k[i - D + 1] || k[i + D - 1] || k[i + D + 1])) out[i] = BLACK;
        else out[i] = 0;
      }
    }
    for (const q of post) {
      const X = q[1], Y = q[2], r = q[3];
      if (q[0] === 0) {
        const fill = q[4] === "K" ? BLACK : WHITE, halo = q[4] === "K" ? WHITE : BLACK;
        for (let dy = -r - 1; dy <= r + 1; dy++) {
          for (let dx = -r - 1; dx <= r + 1; dx++) {
            const d = dx * dx + dy * dy;
            if (d <= r * r + 0.5) mark(X + dx, Y + dy, fill);
            else if (d <= (r + 1.4) * (r + 1.4)) mark(X + dx, Y + dy, halo);
          }
        }
      } else {
        for (let i = -r - 1; i <= r + 1; i++) {
          for (let j = -1; j <= 1; j++) { mark(X + i, Y + j, BLACK); mark(X + j, Y + i, BLACK); }
        }
        for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
        mark(X - 1, Y - 1, WHITE); mark(X + 1, Y - 1, WHITE); mark(X - 1, Y + 1, WHITE); mark(X + 1, Y + 1, WHITE);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

function scene(f, t) {
  const ease = u => u * u * (3 - 2 * u);
  const open = f < 8 ? 0 : f < 22 ? ease((f - 8) / 14) : f < 38 ? 1 : f < 46 ? 1 - ease((f - 38) / 8) : 0;
  // 後ろ髪
  part(() => {
    poly([[8, 58], [8, 30], [13, 16], [23, 9], [34, 7], [45, 9], [55, 16], [60, 30], [60, 58], [54, 54], [52, 60], [46, 50], [22, 50], [16, 60], [14, 54]], (x) => x < 34 ? 0.2 : 0.08);
    for (const x of [10, 13, 55, 58]) line(x, 30, x + (x < 34 ? 1 : -1), 54, x % 2 ? 0.6 : 0.4, 1, { clip: true });
  });
  // 顔の上半分
  part(() => {
    poly([[14, 22], [54, 22], [54, 48], [51, 55], [44, 58], [24, 58], [17, 55], [14, 48]], (x, y) => x < 18 ? "W" : x > 50 ? 0.72 : y > 55 ? 0.75 : 1);
  });
  // 鼻すじと頬
  path([[34, 48], [32.8, 53], [35, 53.6]], "K", 1.5);
  for (const x of [21, 47]) for (let k = -2; k <= 1; k++) line(x + k * 2, 53, x + k * 2 + 1.2, 51, "K", 1);
  // 伏せた両目
  for (const [x, d] of [[19, -1], [39, 1]]) {
    const up = open > 0.9;
    path(bez([x, 45], [x + 5, up ? 48 : 49.5], [x + 10, 45], 8), "K", 3);
    const ex = d < 0 ? x : x + 10;
    line(ex, 45, ex + d * 2, 43.6, "K", 2);
    line(x + 3, 48, x + 2.4, 50, "K", 1);
    line(x + 7, 48, x + 7.6, 50, "K", 1);
    path(bez([x, 39], [x + 5, 36], [x + 10, 39 + (d < 0 ? 1 : -1)], 8), "K", 2);
  }
  // 前髪（中央は分けて額を見せる）
  part(() => {
    poly([[11, 34], [12, 18], [22, 10], [34, 8], [46, 10], [56, 18], [57, 34], [53, 28], [52, 41], [47, 26], [44, 34], [40, 18], [34, 14], [28, 18], [24, 34], [21, 26], [16, 41], [15, 28]], (x, y) => y < 14 ? 0.4 : x < 38 ? 0.22 : 0.1);
    for (const p of [[[34, 11], [22, 14], [15, 30]], [[34, 11], [27, 16], [22, 27]], [[34, 11], [45, 16], [50, 30]], [[34, 11], [40, 16], [43, 27]]]) {
      path(bez(p[0], p[1], p[2], 10), p[2][0] < 25 ? "W" : 0.55, 1, { clip: true });
    }
    path([[18, 17], [23, 13], [28, 11.5]], "W", 2, { clip: true });
  });
  for (const x of [12, 56]) part(() => seg(x, 28, x + (x < 34 ? -1 : 1), 56, 3.2, 1.2, [0.05, 0.5]));
  // 第三の目
  const cx = 34, cy = 27, half = 9.5, w = open * 5.4;
  const almond = (ww, col) => area(cx - 8, cy - 11, cx + 8, cy + 11, (x, y) => {
    const v = (y - cy) / half;
    if (Math.abs(v) >= 1) return null;
    return Math.abs(x - cx) <= ww * (1 - v * v) ? col(x, y) : null;
  });
  part(() => {
    almond(6.4, () => 0.8);
    if (w > 0.6) {
      part(() => {
        almond(w, (x, y) => {
          const d = Math.hypot((x - cx) * 1.15, (y - cy) * 0.75);
          return d < 1.7 ? "K" : d < 3.4 ? "W" : d < 5 ? 0.62 : 0.3;
        });
        line(cx, cy - 2.4, cx, cy + 2.4, "K", 2);
        ell(cx - 1.2, cy - 2.8, 0.9, 1.1, "W");
      });
    } else {
      line(cx, cy - 8, cx, cy + 8, "K", 2);
    }
  });
  bit(cx, cy - 12, 1);
  bit(cx, cy + 12, 1);
  // 放たれる光
  if (open > 0.6) {
    const pulse = f % 8;
    for (let k = 0; k < 8; k++) {
      const ang = k * Math.PI / 4 + Math.PI / 8;
      const r = 11 + (pulse % 4) * 1.6 + (k % 2) * 2;
      line(cx + Math.cos(ang) * r * 1.1, cy + Math.sin(ang) * r, cx + Math.cos(ang) * (r + 4) * 1.1, cy + Math.sin(ang) * (r + 4), "W", 2);
    }
    for (const [x, y] of [[6, 12], [62, 14], [5, 40], [63, 38], [34, 3]]) {
      if ((f + x) % 12 < 7) spark(x, y, (f + x) % 12 < 2 ? 1 : 2);
    }
  } else if (open > 0.05) {
    for (const x of [cx - 9, cx + 9]) bit(x, cy, 1);
  }
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    depth = 0;
    g = pool[0];
    wipe(g);
    post.length = 0;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return third_eye_mono;
},
function(){
const electromagnet_coil_mono = (() => {
  // 電磁石の実験 1bit 12fps 48コマ
  const S = 72, OX = 1, OY = 2, N = 48;
  // ---- 1bit 描画部品（黒と白のみ・順序ディザ・太い主線） ----
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const D = 156, NN = D * D, Z = 150 / S, M = (D - S * Z) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const THR = new Float32Array(16);
  [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].forEach((v, i) => { THR[i] = (v + 0.5) / 16; });
  const mk = () => ({ k: new Uint8Array(NN), v: new Float32Array(NN), x0: D, y0: D, x1: -1, y1: -1 });
  const pool = [mk(), mk(), mk()];
  let depth = 0, g = pool[0];
  const post = [];
  const wipe = L => { L.k.fill(0); L.x0 = D; L.y0 = D; L.x1 = -1; L.y1 = -1; };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const toX = u => (u + OX + 0.5) * Z + M;
  const toY = v => (v + OY + 0.5) * Z + M;
  function set(x, y, val) {
    const i = y * D + x;
    if (val === "K") g.k[i] = 2;
    else if (val === "W") g.k[i] = 3;
    else { g.k[i] = 1; g.v[i] = val; }
    if (x < g.x0) g.x0 = x;
    if (x > g.x1) g.x1 = x;
    if (y < g.y0) g.y0 = y;
    if (y > g.y1) g.y1 = y;
  }
  // fn(u, v) -> 濃淡 0..1 / "K" / "W" / null
  function area(u0, v0, u1, v1, fn, o) {
    const xa = Math.max(2, Math.floor(toX(u0)) - 1), xb = Math.min(D - 3, Math.ceil(toX(u1)) + 1);
    const ya = Math.max(2, Math.floor(toY(v0)) - 1), yb = Math.min(D - 3, Math.ceil(toY(v1)) + 1);
    const clip = o && o.clip;
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5 - M) / Z - OY - 0.5;
      for (let x = xa; x <= xb; x++) {
        if (clip && !g.k[y * D + x]) continue;
        const c = fn((x + 0.5 - M) / Z - OX - 0.5, v);
        if (c !== null && c !== undefined) set(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c, o) {
    const ramp = Array.isArray(c);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (ramp) return c[0] + (c[1] - c[0]) * clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.5) / 1.45, 0, 1);
      return typeof c === "function" ? c(u, v) : c;
    }, o);
  }
  function rect(x, y, w, h, c, o) {
    area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) => {
      if (u < x - 0.5 || u >= x + w - 0.5 || v < y - 0.5 || v >= y + h - 0.5) return null;
      return typeof c === "function" ? c(u, v) : c;
    }, o);
  }
  function poly(p, c, o) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (u, v) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return typeof c === "function" ? c(u, v) : c;
    }, o);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, o) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, ramp = Array.isArray(c);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      let t = ((u - x0) * dx + (v - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ax = u - x0 - t * dx, ay = v - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ax * ax + ay * ay > r * r) return null;
      if (ramp) return c[0] + (c[1] - c[0]) * clamp(0.5 - (0.55 * ax + 0.75 * ay) / r * 0.62, 0, 1);
      return typeof c === "function" ? c(u, v, t) : c;
    }, o);
  }
  function curve(p, r0, r1, c, o) {
    const m = p.length - 1;
    for (let i = 0; i < m; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / m, r0 + (r1 - r0) * (i + 1) / m, c, o);
    }
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, w = 1 - u;
      p.push([w * w * a[0] + 2 * w * u * b[0] + u * u * c[0], w * w * a[1] + 2 * w * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  // 線: 太さ w は実ピクセル
  function line(x0, y0, x1, y1, c, w, o) {
    const r = (w || 2) / 2 / Z;
    seg(x0, y0, x1, y1, r, r, c === undefined ? "K" : c, o);
  }
  function path(p, c, w, o) {
    for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w, o);
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 部品を重ねる。境目に黒い主線を入れる（edge: false で線なし）
  function part(fn, o) {
    const base = g;
    g = pool[++depth] || (pool[depth] = mk());
    wipe(g);
    fn();
    const top = g;
    g = base;
    depth--;
    if (top.x1 < 0) return;
    const edge = !(o && o.edge === false), t = top.k;
    for (let y = Math.max(2, top.y0 - 2); y <= Math.min(D - 3, top.y1 + 2); y++) {
      for (let x = Math.max(2, top.x0 - 2); x <= Math.min(D - 3, top.x1 + 2); x++) {
        const i = y * D + x;
        if (t[i]) {
          const rim = edge && (!t[i - 1] || !t[i + 1] || !t[i - D] || !t[i + D]);
          set(x, y, rim || t[i] === 2 ? "K" : t[i] === 3 ? "W" : top.v[i]);
        } else if (edge && g.k[i] && (t[i - 1] || t[i + 1] || t[i - D] || t[i + D] || t[i - 2] || t[i + 2] || t[i - D - D] || t[i + D + D] || t[i - D - 1] || t[i - D + 1] || t[i + D - 1] || t[i + D + 1])) {
          g.k[i] = 2;
        }
      }
    }
  }
  // 最前面の小物: 白黒の縁取り付き
  function bit(u, v, r, ink) {
    post.push([0, Math.round(toX(u) - 0.5), Math.round(toY(v) - 0.5), r || 1, ink || "W"]);
  }
  function spark(u, v, r) {
    post.push([1, Math.round(toX(u) - 0.5), Math.round(toY(v) - 0.5), Math.max(2, Math.round(r * 2))]);
  }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < D - 1 && y < D - 1) out[y * D + x] = c;
  }
  function flush() {
    const k = g.k;
    for (let y = 0; y < D; y++) {
      for (let x = 0; x < D; x++) {
        const i = y * D + x, a = k[i];
        if (a) out[i] = a === 2 ? BLACK : a === 3 ? WHITE : g.v[i] > THR[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
        else if (x > 0 && y > 0 && x < D - 1 && y < D - 1 && (k[i - 1] || k[i + 1] || k[i - D] || k[i + D] || k[i - 2] || k[i + 2] || k[i - D - D] || k[i + D + D] || k[i - D - 1] || k[i - D + 1] || k[i + D - 1] || k[i + D + 1])) out[i] = BLACK;
        else out[i] = 0;
      }
    }
    for (const q of post) {
      const X = q[1], Y = q[2], r = q[3];
      if (q[0] === 0) {
        const fill = q[4] === "K" ? BLACK : WHITE, halo = q[4] === "K" ? WHITE : BLACK;
        for (let dy = -r - 1; dy <= r + 1; dy++) {
          for (let dx = -r - 1; dx <= r + 1; dx++) {
            const d = dx * dx + dy * dy;
            if (d <= r * r + 0.5) mark(X + dx, Y + dy, fill);
            else if (d <= (r + 1.4) * (r + 1.4)) mark(X + dx, Y + dy, halo);
          }
        }
      } else {
        for (let i = -r - 1; i <= r + 1; i++) {
          for (let j = -1; j <= 1; j++) { mark(X + i, Y + j, BLACK); mark(X + j, Y + i, BLACK); }
        }
        for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
        mark(X - 1, Y - 1, WHITE); mark(X + 1, Y - 1, WHITE); mark(X - 1, Y + 1, WHITE); mark(X + 1, Y + 1, WHITE);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

function scene(f, t) {
  const on = f < 30;
  const wires = [[[36, 53], [39, 47], [40, 40], [42, 32], [43, 21]], [[17, 21], [8, 24], [5, 36], [5, 50], [10, 53]]];
  // 導線
  for (const p of wires) part(() => curve(p, 1.4, 1.4, [0.25, 0.75]));
  // 鉄釘
  part(() => {
    seg(9, 17, 56, 17, 3.2, 3.2, [0.2, 1.1]);
    poly([[56, 14], [64, 17.5], [56, 21]], (x, y) => y < 17 ? 0.75 : 0.3);
  });
  part(() => rect(7, 9, 4, 17, (x) => x < 8 ? 0.85 : x < 9.5 ? 0.45 : 0.15));
  // コイル（銅線の巻き）
  const glow = Math.floor(f / 2) % 9;
  for (let k = 0; k < 9; k++) {
    const x = 16 + k * 3.6;
    const lit = on && (k === glow || k === (glow + 4) % 9 || k === (glow + 8) % 9);
    part(() => {
      seg(x, 11, x + 2.4, 23, 2.2, 2.2, lit ? [0.85, 1.4] : [0.15, 0.8]);
    });
  }
  // 乾電池
  part(() => {
    rect(10, 47, 27, 13, (x, y) => {
      const right = x >= 27;
      if (y >= 49 && y < 52) return right ? 0.6 : "W";
      if (y >= 56) return right ? 0.12 : 0.3;
      return right ? 0.25 : 0.55;
    });
    line(26.8, 47, 26.8, 59, "K", 2);
  });
  part(() => rect(37, 50, 3, 7, (x, y) => y < 52 ? "W" : 0.5));
  part(() => rect(8, 49, 2, 9, 0.6));
  line(15, 54, 21, 54, "K", 5);
  line(18, 51, 18, 57, "K", 5);
  line(15, 54, 21, 54, "W", 2);
  line(18, 51, 18, 57, "W", 2);
  line(30, 54, 34, 54, "W", 2);
  // 通電の光
  if (on) {
    for (const p of wires) {
      for (let i = 0; i < p.length - 1; i++) {
        for (let s = 0; s < 6; s++) {
          const u = s / 6, x = p[i][0] + (p[i + 1][0] - p[i][0]) * u, y = p[i][1] + (p[i + 1][1] - p[i][1]) * u;
          if ((i * 6 + s - f * 2 + 96) % 12 < 2) ell(x, y, 1.1, 1.1, "W");
        }
      }
    }
    if (f % 8 < 4) {
      for (const [x, y, dx, dy] of [[24, 6, -1, -1], [31, 5, 0, -1], [38, 6, 1, -1], [62, 11, 1, -1], [64, 24, 1, 1]]) {
        line(x, y, x + dx * 2.5, y + dy * 2.5, "K", 2);
      }
    }
  }
  // クリップ（吸い付いて落ちる）
  const clip = (x, y, ang) => {
    const p = rot([[x + 1, y - 2], [x + 1, y + 6], [x - 1, y + 7], [x - 3, y + 5], [x - 3, y - 5], [x, y - 7], [x + 4, y - 4], [x + 4, y + 7], [x + 1, y + 10]], x, y, ang);
    part(() => path(p, "K", 6), { edge: false });
    part(() => path(p, "W", 2), { edge: false });
  };
  const lift = (start, end) => {
    if (f < start) return 0;
    if (f < start + 6) return Math.pow((f - start) / 6, 2);
    if (f < end) return 1;
    if (f < end + 6) return 1 - Math.pow((f - end) / 6, 2);
    return 0;
  };
  const a = lift(3, 30), b = lift(8, 31);
  clip(57, 53 - a * 24, 0.9 * (1 - a) + Math.sin(t * 4) * 0.08 * a);
  clip(46 + b * 3, 57 - b * 15, 1.5 - b * 1.9);
  if (f >= 36 && f < 40) for (const x of [44, 49, 55, 61]) bit(x, 64, 1, "K");
  if (f >= 9 && f < 14) spark(60, 25, 2);
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    depth = 0;
    g = pool[0];
    wipe(g);
    post.length = 0;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return electromagnet_coil_mono;
},
function(){
const pet_bottle_rocket_mono = (() => {
  // ペットボトルロケット 1bit 12fps 48コマ
  const S = 76, OX = -1, OY = 6, N = 48;
  // ---- 1bit 描画部品（黒と白のみ・順序ディザ・太い主線） ----
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const D = 156, NN = D * D, Z = 150 / S, M = (D - S * Z) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const THR = new Float32Array(16);
  [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].forEach((v, i) => { THR[i] = (v + 0.5) / 16; });
  const mk = () => ({ k: new Uint8Array(NN), v: new Float32Array(NN), x0: D, y0: D, x1: -1, y1: -1 });
  const pool = [mk(), mk(), mk()];
  let depth = 0, g = pool[0];
  const post = [];
  const wipe = L => { L.k.fill(0); L.x0 = D; L.y0 = D; L.x1 = -1; L.y1 = -1; };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const toX = u => (u + OX + 0.5) * Z + M;
  const toY = v => (v + OY + 0.5) * Z + M;
  function set(x, y, val) {
    const i = y * D + x;
    if (val === "K") g.k[i] = 2;
    else if (val === "W") g.k[i] = 3;
    else { g.k[i] = 1; g.v[i] = val; }
    if (x < g.x0) g.x0 = x;
    if (x > g.x1) g.x1 = x;
    if (y < g.y0) g.y0 = y;
    if (y > g.y1) g.y1 = y;
  }
  // fn(u, v) -> 濃淡 0..1 / "K" / "W" / null
  function area(u0, v0, u1, v1, fn, o) {
    const xa = Math.max(2, Math.floor(toX(u0)) - 1), xb = Math.min(D - 3, Math.ceil(toX(u1)) + 1);
    const ya = Math.max(2, Math.floor(toY(v0)) - 1), yb = Math.min(D - 3, Math.ceil(toY(v1)) + 1);
    const clip = o && o.clip;
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5 - M) / Z - OY - 0.5;
      for (let x = xa; x <= xb; x++) {
        if (clip && !g.k[y * D + x]) continue;
        const c = fn((x + 0.5 - M) / Z - OX - 0.5, v);
        if (c !== null && c !== undefined) set(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c, o) {
    const ramp = Array.isArray(c);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (ramp) return c[0] + (c[1] - c[0]) * clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.5) / 1.45, 0, 1);
      return typeof c === "function" ? c(u, v) : c;
    }, o);
  }
  function rect(x, y, w, h, c, o) {
    area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) => {
      if (u < x - 0.5 || u >= x + w - 0.5 || v < y - 0.5 || v >= y + h - 0.5) return null;
      return typeof c === "function" ? c(u, v) : c;
    }, o);
  }
  function poly(p, c, o) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (u, v) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return typeof c === "function" ? c(u, v) : c;
    }, o);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, o) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, ramp = Array.isArray(c);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      let t = ((u - x0) * dx + (v - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ax = u - x0 - t * dx, ay = v - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ax * ax + ay * ay > r * r) return null;
      if (ramp) return c[0] + (c[1] - c[0]) * clamp(0.5 - (0.55 * ax + 0.75 * ay) / r * 0.62, 0, 1);
      return typeof c === "function" ? c(u, v, t) : c;
    }, o);
  }
  function curve(p, r0, r1, c, o) {
    const m = p.length - 1;
    for (let i = 0; i < m; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / m, r0 + (r1 - r0) * (i + 1) / m, c, o);
    }
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, w = 1 - u;
      p.push([w * w * a[0] + 2 * w * u * b[0] + u * u * c[0], w * w * a[1] + 2 * w * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  // 線: 太さ w は実ピクセル
  function line(x0, y0, x1, y1, c, w, o) {
    const r = (w || 2) / 2 / Z;
    seg(x0, y0, x1, y1, r, r, c === undefined ? "K" : c, o);
  }
  function path(p, c, w, o) {
    for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w, o);
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 部品を重ねる。境目に黒い主線を入れる（edge: false で線なし）
  function part(fn, o) {
    const base = g;
    g = pool[++depth] || (pool[depth] = mk());
    wipe(g);
    fn();
    const top = g;
    g = base;
    depth--;
    if (top.x1 < 0) return;
    const edge = !(o && o.edge === false), t = top.k;
    for (let y = Math.max(2, top.y0 - 2); y <= Math.min(D - 3, top.y1 + 2); y++) {
      for (let x = Math.max(2, top.x0 - 2); x <= Math.min(D - 3, top.x1 + 2); x++) {
        const i = y * D + x;
        if (t[i]) {
          const rim = edge && (!t[i - 1] || !t[i + 1] || !t[i - D] || !t[i + D]);
          set(x, y, rim || t[i] === 2 ? "K" : t[i] === 3 ? "W" : top.v[i]);
        } else if (edge && g.k[i] && (t[i - 1] || t[i + 1] || t[i - D] || t[i + D] || t[i - 2] || t[i + 2] || t[i - D - D] || t[i + D + D] || t[i - D - 1] || t[i - D + 1] || t[i + D - 1] || t[i + D + 1])) {
          g.k[i] = 2;
        }
      }
    }
  }
  // 最前面の小物: 白黒の縁取り付き
  function bit(u, v, r, ink) {
    post.push([0, Math.round(toX(u) - 0.5), Math.round(toY(v) - 0.5), r || 1, ink || "W"]);
  }
  function spark(u, v, r) {
    post.push([1, Math.round(toX(u) - 0.5), Math.round(toY(v) - 0.5), Math.max(2, Math.round(r * 2))]);
  }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < D - 1 && y < D - 1) out[y * D + x] = c;
  }
  function flush() {
    const k = g.k;
    for (let y = 0; y < D; y++) {
      for (let x = 0; x < D; x++) {
        const i = y * D + x, a = k[i];
        if (a) out[i] = a === 2 ? BLACK : a === 3 ? WHITE : g.v[i] > THR[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
        else if (x > 0 && y > 0 && x < D - 1 && y < D - 1 && (k[i - 1] || k[i + 1] || k[i - D] || k[i + D] || k[i - 2] || k[i + 2] || k[i - D - D] || k[i + D + D] || k[i - D - 1] || k[i - D + 1] || k[i + D - 1] || k[i + D + 1])) out[i] = BLACK;
        else out[i] = 0;
      }
    }
    for (const q of post) {
      const X = q[1], Y = q[2], r = q[3];
      if (q[0] === 0) {
        const fill = q[4] === "K" ? BLACK : WHITE, halo = q[4] === "K" ? WHITE : BLACK;
        for (let dy = -r - 1; dy <= r + 1; dy++) {
          for (let dx = -r - 1; dx <= r + 1; dx++) {
            const d = dx * dx + dy * dy;
            if (d <= r * r + 0.5) mark(X + dx, Y + dy, fill);
            else if (d <= (r + 1.4) * (r + 1.4)) mark(X + dx, Y + dy, halo);
          }
        }
      } else {
        for (let i = -r - 1; i <= r + 1; i++) {
          for (let j = -1; j <= 1; j++) { mark(X + i, Y + j, BLACK); mark(X + j, Y + i, BLACK); }
        }
        for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
        mark(X - 1, Y - 1, WHITE); mark(X + 1, Y - 1, WHITE); mark(X - 1, Y + 1, WHITE); mark(X + 1, Y + 1, WHITE);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

function scene(f, t) {
  let up = 0;
  if (f >= 10 && f < 18) up = 7 * Math.sin(((f - 10) / 8) * Math.PI / 2);
  else if (f >= 18 && f < 28) up = 7;
  else if (f >= 28 && f < 40) up = 7 * (1 - Math.pow((f - 28) / 12, 2));
  const shake = f >= 4 && f < 10 ? (f % 2) * 0.8 : 0;
  const x = 36 + shake, y = 13 - up;
  // 発射台
  for (const s of [-1, 1]) part(() => seg(36 + s * 10, 55, 36 + s * 17, 63, 1.8, 1.8, [0.25, 0.85]));
  part(() => rect(18, 56, 37, 5, (u, v) => v < 57 ? "W" : v < 59 ? 0.6 : 0.3));
  for (const lx of [30, 40]) {
    part(() => rect(lx, 49, 3, 7, 0.35));
    part(() => rect(lx - 1, 49, 5, 2, 0.75));
  }
  // 噴き出す水
  if (f >= 10 && f < 34) {
    const nozzle = y + 39;
    const width = f < 26 ? 1 : 1 - (f - 26) / 8;
    part(() => {
      poly([[x - 2, nozzle], [x + 2, nozzle], [x + 2 + 7 * width, 57], [x - 2 - 7 * width, 57]], (qx, qy) => {
        const v = (qy * 2 - f * 5 + Math.abs(qx - x) * 3 + 400) % 9;
        return Math.abs(qx - x) < 2 ? (v < 4 ? "W" : 0.8) : v < 3 ? "W" : v < 6 ? 0.55 : 0.3;
      });
      for (const s of [-1, 1]) ell(x + s * (8 * width + 2), 56, 4 * width + 0.5, 2.5, [0.55, 1.3]);
    });
    for (let k = 0; k < 14; k++) {
      const u = ((f * 3 + k * 5) % 16) / 16;
      const s = k % 2 ? 1 : -1;
      const qx = x + s * (5 + u * (12 + (k % 4) * 3));
      const qy = 56 - Math.sin(u * Math.PI) * (4 + (k % 5) * 3);
      bit(qx, qy, u < 0.5 ? 1 : 0);
    }
  }
  // 口とふた
  part(() => {
    rect(x - 3, y + 32, 7, 5, (u) => u > x ? 0.3 : 0.7);
    rect(x - 4, y + 33, 9, 2, 0.85);
  });
  part(() => rect(x - 3, y + 37, 7, 3, (u, v) => v < y + 38 ? 0.6 : 0.25));
  // 透明な胴と中の水
  const water = y + (f < 10 ? 17 : f < 26 ? 17 + (f - 10) * 0.9 : f < 40 ? 31 : 17);
  const half = j => {
    let hw = j < 4 ? 6 + j * 0.9 : 10;
    if (j >= 13.5 && j < 15.5) hw = 9;
    if (j > 25) hw = 10 - (j - 25);
    return hw + 0.5;
  };
  part(() => {
    area(x - 11, y - 0.5, x + 11, y + 32.5, (u, v) => {
      const j = v - y;
      if (j < -0.5 || j > 32.5) return null;
      const hw = half(j), k = (u - x) / hw;
      if (Math.abs(k) > 1) return null;
      const wave = water + Math.sin((u - x) * 0.5 + t * 4);
      if (v > wave) return v < wave + 1 ? "W" : k < -0.6 ? 0.7 : k < 0.45 ? 0.45 : 0.25;
      return k < -0.75 ? 0.55 : k < -0.35 ? "W" : k < 0.45 ? 0.95 : k < 0.75 ? 0.72 : 0.4;
    });
    line(x - 7, y + 6, x - 7, y + 23, "W", 2);
    line(x - 9, y + 14, x + 9, y + 14, "K", 1);
    line(x - 9, y + 25, x + 9, y + 25, "K", 1);
    ell(x + 3, water + 4, 1, 1, "W", { clip: true });
    ell(x - 2, water + 8, 0.8, 0.8, "W", { clip: true });
  });
  // ラベル帯
  part(() => rect(x - 10, y + 17, 21, 5, (u, v) => v < y + 18 ? "W" : u > x + 5 ? 0.3 : 0.6));
  // 先端の丸帽
  part(() => {
    area(x - 8, y - 8.5, x + 8, y - 0.5, (u, v) => {
      const j = v - (y - 8);
      if (j < -0.5 || j >= 7.5) return null;
      const hw = Math.sqrt(Math.max(0, 1 - Math.pow((7 - j) / 8, 2))) * 7 + 0.5;
      const i = u - x;
      if (Math.abs(i) > hw) return null;
      return i < -hw * 0.5 ? 0.65 : i < hw * 0.4 ? 0.4 : 0.15;
    });
    rect(x - 8, y - 1, 17, 2, (u) => u > x + 4 ? 0.15 : 0.45);
    line(x - 4, y - 4, x - 2.4, y - 6.4, "W", 2);
  });
  // 三角の羽根
  for (const s of [-1, 1]) {
    part(() => {
      poly([[x + s * 9, y + 21], [x + s * 18, y + 36], [x + s * 18, y + 41], [x + s * 8, y + 31]], (qx, qy) => s < 0 ? (qy < y + 30 ? 0.65 : 0.4) : (qy < y + 30 ? 0.4 : 0.18));
      line(x + s * 10, y + 25, x + s * 16, y + 36, "W", 1, { clip: true });
    });
  }
  part(() => {
    poly([[x - 1, y + 22], [x + 2, y + 22], [x + 2, y + 33], [x - 1, y + 33]], 0.35);
    line(x - 0.4, y + 24, x - 0.4, y + 31, "W", 1);
  });
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    depth = 0;
    g = pool[0];
    wipe(g);
    post.length = 0;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return pet_bottle_rocket_mono;
},
function(){
const anemometer_mono = (() => {
  // 風速計 1bit 12fps 48コマ
  const S = 71, OX = -1, OY = 0, N = 48;
  // ---- 1bit 描画部品（黒と白のみ・順序ディザ・太い主線） ----
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const D = 156, NN = D * D, Z = 150 / S, M = (D - S * Z) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const THR = new Float32Array(16);
  [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].forEach((v, i) => { THR[i] = (v + 0.5) / 16; });
  const mk = () => ({ k: new Uint8Array(NN), v: new Float32Array(NN), x0: D, y0: D, x1: -1, y1: -1 });
  const pool = [mk(), mk(), mk()];
  let depth = 0, g = pool[0];
  const post = [];
  const wipe = L => { L.k.fill(0); L.x0 = D; L.y0 = D; L.x1 = -1; L.y1 = -1; };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const toX = u => (u + OX + 0.5) * Z + M;
  const toY = v => (v + OY + 0.5) * Z + M;
  function set(x, y, val) {
    const i = y * D + x;
    if (val === "K") g.k[i] = 2;
    else if (val === "W") g.k[i] = 3;
    else { g.k[i] = 1; g.v[i] = val; }
    if (x < g.x0) g.x0 = x;
    if (x > g.x1) g.x1 = x;
    if (y < g.y0) g.y0 = y;
    if (y > g.y1) g.y1 = y;
  }
  // fn(u, v) -> 濃淡 0..1 / "K" / "W" / null
  function area(u0, v0, u1, v1, fn, o) {
    const xa = Math.max(2, Math.floor(toX(u0)) - 1), xb = Math.min(D - 3, Math.ceil(toX(u1)) + 1);
    const ya = Math.max(2, Math.floor(toY(v0)) - 1), yb = Math.min(D - 3, Math.ceil(toY(v1)) + 1);
    const clip = o && o.clip;
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5 - M) / Z - OY - 0.5;
      for (let x = xa; x <= xb; x++) {
        if (clip && !g.k[y * D + x]) continue;
        const c = fn((x + 0.5 - M) / Z - OX - 0.5, v);
        if (c !== null && c !== undefined) set(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c, o) {
    const ramp = Array.isArray(c);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (ramp) return c[0] + (c[1] - c[0]) * clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.5) / 1.45, 0, 1);
      return typeof c === "function" ? c(u, v) : c;
    }, o);
  }
  function rect(x, y, w, h, c, o) {
    area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) => {
      if (u < x - 0.5 || u >= x + w - 0.5 || v < y - 0.5 || v >= y + h - 0.5) return null;
      return typeof c === "function" ? c(u, v) : c;
    }, o);
  }
  function poly(p, c, o) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (u, v) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return typeof c === "function" ? c(u, v) : c;
    }, o);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, o) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, ramp = Array.isArray(c);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      let t = ((u - x0) * dx + (v - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ax = u - x0 - t * dx, ay = v - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ax * ax + ay * ay > r * r) return null;
      if (ramp) return c[0] + (c[1] - c[0]) * clamp(0.5 - (0.55 * ax + 0.75 * ay) / r * 0.62, 0, 1);
      return typeof c === "function" ? c(u, v, t) : c;
    }, o);
  }
  function curve(p, r0, r1, c, o) {
    const m = p.length - 1;
    for (let i = 0; i < m; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / m, r0 + (r1 - r0) * (i + 1) / m, c, o);
    }
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, w = 1 - u;
      p.push([w * w * a[0] + 2 * w * u * b[0] + u * u * c[0], w * w * a[1] + 2 * w * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  // 線: 太さ w は実ピクセル
  function line(x0, y0, x1, y1, c, w, o) {
    const r = (w || 2) / 2 / Z;
    seg(x0, y0, x1, y1, r, r, c === undefined ? "K" : c, o);
  }
  function path(p, c, w, o) {
    for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w, o);
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 部品を重ねる。境目に黒い主線を入れる（edge: false で線なし）
  function part(fn, o) {
    const base = g;
    g = pool[++depth] || (pool[depth] = mk());
    wipe(g);
    fn();
    const top = g;
    g = base;
    depth--;
    if (top.x1 < 0) return;
    const edge = !(o && o.edge === false), t = top.k;
    for (let y = Math.max(2, top.y0 - 2); y <= Math.min(D - 3, top.y1 + 2); y++) {
      for (let x = Math.max(2, top.x0 - 2); x <= Math.min(D - 3, top.x1 + 2); x++) {
        const i = y * D + x;
        if (t[i]) {
          const rim = edge && (!t[i - 1] || !t[i + 1] || !t[i - D] || !t[i + D]);
          set(x, y, rim || t[i] === 2 ? "K" : t[i] === 3 ? "W" : top.v[i]);
        } else if (edge && g.k[i] && (t[i - 1] || t[i + 1] || t[i - D] || t[i + D] || t[i - 2] || t[i + 2] || t[i - D - D] || t[i + D + D] || t[i - D - 1] || t[i - D + 1] || t[i + D - 1] || t[i + D + 1])) {
          g.k[i] = 2;
        }
      }
    }
  }
  // 最前面の小物: 白黒の縁取り付き
  function bit(u, v, r, ink) {
    post.push([0, Math.round(toX(u) - 0.5), Math.round(toY(v) - 0.5), r || 1, ink || "W"]);
  }
  function spark(u, v, r) {
    post.push([1, Math.round(toX(u) - 0.5), Math.round(toY(v) - 0.5), Math.max(2, Math.round(r * 2))]);
  }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < D - 1 && y < D - 1) out[y * D + x] = c;
  }
  function flush() {
    const k = g.k;
    for (let y = 0; y < D; y++) {
      for (let x = 0; x < D; x++) {
        const i = y * D + x, a = k[i];
        if (a) out[i] = a === 2 ? BLACK : a === 3 ? WHITE : g.v[i] > THR[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
        else if (x > 0 && y > 0 && x < D - 1 && y < D - 1 && (k[i - 1] || k[i + 1] || k[i - D] || k[i + D] || k[i - 2] || k[i + 2] || k[i - D - D] || k[i + D + D] || k[i - D - 1] || k[i - D + 1] || k[i + D - 1] || k[i + D + 1])) out[i] = BLACK;
        else out[i] = 0;
      }
    }
    for (const q of post) {
      const X = q[1], Y = q[2], r = q[3];
      if (q[0] === 0) {
        const fill = q[4] === "K" ? BLACK : WHITE, halo = q[4] === "K" ? WHITE : BLACK;
        for (let dy = -r - 1; dy <= r + 1; dy++) {
          for (let dx = -r - 1; dx <= r + 1; dx++) {
            const d = dx * dx + dy * dy;
            if (d <= r * r + 0.5) mark(X + dx, Y + dy, fill);
            else if (d <= (r + 1.4) * (r + 1.4)) mark(X + dx, Y + dy, halo);
          }
        }
      } else {
        for (let i = -r - 1; i <= r + 1; i++) {
          for (let j = -1; j <= 1; j++) { mark(X + i, Y + j, BLACK); mark(X + j, Y + i, BLACK); }
        }
        for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
        mark(X - 1, Y - 1, WHITE); mark(X + 1, Y - 1, WHITE); mark(X - 1, Y + 1, WHITE); mark(X + 1, Y + 1, WHITE);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

function scene(f, t) {
  const th = t * 2 + 0.75 * Math.sin(t);
  const speed = 1 + 0.375 * Math.cos(t);
  const va = Math.sin(t) * 0.55 + Math.sin(t * 3) * 0.18;
  // 柱と台座
  part(() => poly([[23, 65], [26, 59], [43, 59], [46, 65]], (x, y) => y < 61 ? 0.85 : x < 35 ? 0.55 : 0.3));
  part(() => rect(32, 17, 5, 43, (x) => x < 33.5 ? 0.95 : x < 35 ? 0.6 : 0.2));
  part(() => rect(30, 55, 9, 4, (x, y) => y < 56 ? 0.85 : 0.35));
  // 矢羽根
  const vy = 41;
  const V = (u, v) => [34 + Math.cos(va) * u, vy + Math.sin(va) * u * 0.5 + v];
  part(() => {
    const a = V(-23, 0), b = V(22, 0);
    seg(a[0], a[1], b[0], b[1], 1.6, 1.6, [0.2, 1.0]);
  });
  part(() => poly([V(-28, 0), V(-19, -6), V(-19, 6)], (x, y) => y < V(-22, 0)[1] ? 0.6 : 0.25));
  part(() => {
    poly([V(12, -1), V(20, -10), V(28, -10), V(23, 0), V(28, 9), V(20, 9), V(12, 1)], (x, y) => y < V(18, 0)[1] ? 0.55 : 0.22);
    path([V(16, -2), V(22, -8)], "W", 2);
  });
  part(() => ell(34.5, vy, 4, 4, [0.2, 1.3]));
  // 回る椀
  const cups = [0, 1, 2].map(k => {
    const a = th + k * Math.PI * 2 / 3;
    return { a, x: 34.5 + Math.cos(a) * 21, y: 17 + Math.sin(a) * 6.5, z: Math.sin(a) };
  }).sort((m, n) => m.z - n.z);
  const cup = c => {
    part(() => seg(34.5, 17, c.x, c.y, 1.3, 1.3, [0.3, 0.9]));
    const r = 7.4 + c.z * 1.2;
    // 開口の向き: 横向きは半球、正面は内側、背面は丸い外側
    const side = -Math.sin(c.a) >= 0 ? 1 : -1, depth = Math.cos(c.a), w = Math.abs(depth);
    part(() => {
      area(c.x - r, c.y - r, c.x + r, c.y + r, (x, y) => {
        const nx = (x - c.x) / r, ny = (y - c.y) / r, d = nx * nx + ny * ny;
        const mouth = w > 0.08 && (nx * nx) / (w * w) + ny * ny < 1;
        if (d >= 1 || (nx * side > 0.12 && !mouth)) return null;
        if (mouth && depth > 0) return (nx * nx) / (w * w) + ny * ny > 0.62 ? "W" : ny < -0.1 ? 0.12 : 0.35;
        const v = -0.45 * nx - 0.6 * ny + 0.6 * Math.sqrt(1 - d);
        return v > 0.75 ? "W" : v > 0.35 ? 0.72 : v > -0.15 ? 0.42 : 0.18;
      });
      ell(c.x - side * r * 0.45, c.y - r * 0.5, 0.9, 0.9, "W", { clip: true });
    });
  };
  cups.filter(c => c.z < 0).forEach(cup);
  part(() => {
    ell(34.5, 16, 4.4, 4.4, [0.2, 1.3]);
    rect(33, 9, 4, 4, (x) => x < 34 ? 0.9 : 0.5);
  });
  cups.filter(c => c.z >= 0).forEach(cup);
  // 風の線
  const len = 3 + speed * 3;
  [[5, 27, 0], [52, 33, 17], [7, 52, 31], [50, 50, 8]].forEach(([x, y, off]) => {
    const u = (f * 2 + off) % 16;
    path([[x + u * 0.6, y], [x + u * 0.6 + len - 2, y], [x + u * 0.6 + len, y - 1.2]], "K", 2.5);
  });
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    depth = 0;
    g = pool[0];
    wipe(g);
    post.length = 0;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return anemometer_mono;
},
function(){
const paramecium_mono = (() => {
  // ゾウリムシ 1bit 12fps 48コマ
  const S = 76, OX = 4, OY = 1, N = 48;
  // ---- 1bit 描画部品（黒と白のみ・順序ディザ・太い主線） ----
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const D = 156, NN = D * D, Z = 150 / S, M = (D - S * Z) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const THR = new Float32Array(16);
  [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].forEach((v, i) => { THR[i] = (v + 0.5) / 16; });
  const mk = () => ({ k: new Uint8Array(NN), v: new Float32Array(NN), x0: D, y0: D, x1: -1, y1: -1 });
  const pool = [mk(), mk(), mk()];
  let depth = 0, g = pool[0];
  const post = [];
  const wipe = L => { L.k.fill(0); L.x0 = D; L.y0 = D; L.x1 = -1; L.y1 = -1; };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const toX = u => (u + OX + 0.5) * Z + M;
  const toY = v => (v + OY + 0.5) * Z + M;
  function set(x, y, val) {
    const i = y * D + x;
    if (val === "K") g.k[i] = 2;
    else if (val === "W") g.k[i] = 3;
    else { g.k[i] = 1; g.v[i] = val; }
    if (x < g.x0) g.x0 = x;
    if (x > g.x1) g.x1 = x;
    if (y < g.y0) g.y0 = y;
    if (y > g.y1) g.y1 = y;
  }
  // fn(u, v) -> 濃淡 0..1 / "K" / "W" / null
  function area(u0, v0, u1, v1, fn, o) {
    const xa = Math.max(2, Math.floor(toX(u0)) - 1), xb = Math.min(D - 3, Math.ceil(toX(u1)) + 1);
    const ya = Math.max(2, Math.floor(toY(v0)) - 1), yb = Math.min(D - 3, Math.ceil(toY(v1)) + 1);
    const clip = o && o.clip;
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5 - M) / Z - OY - 0.5;
      for (let x = xa; x <= xb; x++) {
        if (clip && !g.k[y * D + x]) continue;
        const c = fn((x + 0.5 - M) / Z - OX - 0.5, v);
        if (c !== null && c !== undefined) set(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c, o) {
    const ramp = Array.isArray(c);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (ramp) return c[0] + (c[1] - c[0]) * clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.5) / 1.45, 0, 1);
      return typeof c === "function" ? c(u, v) : c;
    }, o);
  }
  function rect(x, y, w, h, c, o) {
    area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) => {
      if (u < x - 0.5 || u >= x + w - 0.5 || v < y - 0.5 || v >= y + h - 0.5) return null;
      return typeof c === "function" ? c(u, v) : c;
    }, o);
  }
  function poly(p, c, o) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (u, v) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return typeof c === "function" ? c(u, v) : c;
    }, o);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, o) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, ramp = Array.isArray(c);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      let t = ((u - x0) * dx + (v - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ax = u - x0 - t * dx, ay = v - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ax * ax + ay * ay > r * r) return null;
      if (ramp) return c[0] + (c[1] - c[0]) * clamp(0.5 - (0.55 * ax + 0.75 * ay) / r * 0.62, 0, 1);
      return typeof c === "function" ? c(u, v, t) : c;
    }, o);
  }
  function curve(p, r0, r1, c, o) {
    const m = p.length - 1;
    for (let i = 0; i < m; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / m, r0 + (r1 - r0) * (i + 1) / m, c, o);
    }
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, w = 1 - u;
      p.push([w * w * a[0] + 2 * w * u * b[0] + u * u * c[0], w * w * a[1] + 2 * w * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  // 線: 太さ w は実ピクセル
  function line(x0, y0, x1, y1, c, w, o) {
    const r = (w || 2) / 2 / Z;
    seg(x0, y0, x1, y1, r, r, c === undefined ? "K" : c, o);
  }
  function path(p, c, w, o) {
    for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w, o);
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 部品を重ねる。境目に黒い主線を入れる（edge: false で線なし）
  function part(fn, o) {
    const base = g;
    g = pool[++depth] || (pool[depth] = mk());
    wipe(g);
    fn();
    const top = g;
    g = base;
    depth--;
    if (top.x1 < 0) return;
    const edge = !(o && o.edge === false), t = top.k;
    for (let y = Math.max(2, top.y0 - 2); y <= Math.min(D - 3, top.y1 + 2); y++) {
      for (let x = Math.max(2, top.x0 - 2); x <= Math.min(D - 3, top.x1 + 2); x++) {
        const i = y * D + x;
        if (t[i]) {
          const rim = edge && (!t[i - 1] || !t[i + 1] || !t[i - D] || !t[i + D]);
          set(x, y, rim || t[i] === 2 ? "K" : t[i] === 3 ? "W" : top.v[i]);
        } else if (edge && g.k[i] && (t[i - 1] || t[i + 1] || t[i - D] || t[i + D] || t[i - 2] || t[i + 2] || t[i - D - D] || t[i + D + D] || t[i - D - 1] || t[i - D + 1] || t[i + D - 1] || t[i + D + 1])) {
          g.k[i] = 2;
        }
      }
    }
  }
  // 最前面の小物: 白黒の縁取り付き
  function bit(u, v, r, ink) {
    post.push([0, Math.round(toX(u) - 0.5), Math.round(toY(v) - 0.5), r || 1, ink || "W"]);
  }
  function spark(u, v, r) {
    post.push([1, Math.round(toX(u) - 0.5), Math.round(toY(v) - 0.5), Math.max(2, Math.round(r * 2))]);
  }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < D - 1 && y < D - 1) out[y * D + x] = c;
  }
  function flush() {
    const k = g.k;
    for (let y = 0; y < D; y++) {
      for (let x = 0; x < D; x++) {
        const i = y * D + x, a = k[i];
        if (a) out[i] = a === 2 ? BLACK : a === 3 ? WHITE : g.v[i] > THR[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
        else if (x > 0 && y > 0 && x < D - 1 && y < D - 1 && (k[i - 1] || k[i + 1] || k[i - D] || k[i + D] || k[i - 2] || k[i + 2] || k[i - D - D] || k[i + D + D] || k[i - D - 1] || k[i - D + 1] || k[i + D - 1] || k[i + D + 1])) out[i] = BLACK;
        else out[i] = 0;
      }
    }
    for (const q of post) {
      const X = q[1], Y = q[2], r = q[3];
      if (q[0] === 0) {
        const fill = q[4] === "K" ? BLACK : WHITE, halo = q[4] === "K" ? WHITE : BLACK;
        for (let dy = -r - 1; dy <= r + 1; dy++) {
          for (let dx = -r - 1; dx <= r + 1; dx++) {
            const d = dx * dx + dy * dy;
            if (d <= r * r + 0.5) mark(X + dx, Y + dy, fill);
            else if (d <= (r + 1.4) * (r + 1.4)) mark(X + dx, Y + dy, halo);
          }
        }
      } else {
        for (let i = -r - 1; i <= r + 1; i++) {
          for (let j = -1; j <= 1; j++) { mark(X + i, Y + j, BLACK); mark(X + j, Y + i, BLACK); }
        }
        for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
        mark(X - 1, Y - 1, WHITE); mark(X + 1, Y - 1, WHITE); mark(X - 1, Y + 1, WHITE); mark(X + 1, Y + 1, WHITE);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

function scene(f, t) {
  const ang = -0.62 + Math.sin(t) * 0.22;
  const cx = 34 + Math.sin(t) * 1.6, cy = 34 + Math.cos(t * 2) * 1.4;
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const P = (u, v) => [cx + u * ca - v * sa, cy + u * sa + v * ca];
  // 草履形の輪郭（片側がくびれる）
  const half = u => {
    const n = u / 25;
    if (Math.abs(n) >= 1) return 0;
    return Math.pow(1 - n * n, 0.55) * (12.6 - n * 1.6);
  };
  const lower = u => half(u) - 3 * Math.exp(-Math.pow((u - 4) / 8, 2));
  // 繊毛（波打つ）
  const cilia = (u, v, du, dv, i) => {
    const wave = Math.sin(t * 6 - i * 0.8) * 2.2;
    const len = Math.hypot(du, dv) || 1;
    const nx = du / len, ny = dv / len;
    path([P(u, v), P(u + nx * 2.4 + ny * wave * 0.3, v + ny * 2.4 - nx * wave * 0.3), P(u + nx * 4.6 + ny * wave, v + ny * 4.6 - nx * wave)], "K", 2);
  };
  let i = 0;
  for (let u = -22; u <= 22; u += 3.4) { cilia(u, -half(u), u * 0.012, -1, i); i++; }
  for (let a = -1.1; a <= 1.1; a += 0.55) { cilia(24.4, Math.sin(a) * 6, Math.cos(a), Math.sin(a), i); i++; }
  for (let u = 22; u >= -22; u -= 3.4) { cilia(u, lower(u), u * 0.012, 1, i); i++; }
  for (let a = -1.1; a <= 1.1; a += 0.55) { cilia(-24.4, Math.sin(a) * 5, -Math.cos(a), Math.sin(a), i); i++; }
  // 体（半透明風の淡い網点）
  part(() => {
    area(2, 2, 66, 66, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
      const top = half(u), bot = lower(u);
      if (Math.abs(u) >= 25 || v < -top || v > bot) return null;
      const rim = Math.min(v + top, bot - v, 25 - Math.abs(u));
      if (rim < 1.6) return v < 0 ? 0.55 : 0.3;
      if (rim < 3.2) return v < 0 ? "W" : 0.62;
      return v < -3 ? 0.94 : v < 3 ? 0.84 : 0.72;
    });
  });
  // くぼみ（口）
  part(() => curve(bez(P(14, 6), P(4, 4), P(-2, 0), 8), 1.8, 0.8, 0.35));
  // 収縮胞
  for (const [u, off] of [[-15, 0], [15, 24]]) {
    const r = 2 + (((f + off) % 48) < 36 ? ((f + off) % 48) / 36 : 0) * 1.8;
    const q = P(u, -2);
    part(() => ell(q[0], q[1], r, r, "W"));
    for (let k = 0; k < 6; k++) {
      const a = k * Math.PI / 3;
      line(q[0] + Math.cos(a) * (r + 1.8), q[1] + Math.sin(a) * (r + 1.8), q[0] + Math.cos(a) * (r + 3), q[1] + Math.sin(a) * (r + 3), "K", 1);
    }
  }
  // 核と粒
  const n0 = P(-3, -4);
  part(() => {
    ell(n0[0], n0[1], 5.4, 4.4, [0.2, 0.8]);
    ell(n0[0] - 1.6, n0[1] - 1.4, 1, 0.8, "W");
  });
  [[5, -6, 2.4], [-9, 3, 2.6], [9, -1, 2], [-2, 6, 2.2], [-19, 2, 1.6], [19, -3, 1.6]].forEach(([u, v, r], k) => {
    const q = P(u + Math.sin(t + k) * 1.4, v + Math.cos(t * 2 + k) * 0.8);
    part(() => ell(q[0], q[1], r, r, [0.02, 0.5]));
    ell(q[0] - r * 0.35, q[1] - r * 0.35, 0.6, 0.6, "W");
  });
  [[2, 3], [-12, -5], [13, -6], [-6, 8]].forEach(([u, v]) => {
    const q = P(u, v);
    ell(q[0], q[1], 0.7, 0.7, "K");
  });
  path([P(-16, -7), P(-7, -10)], "W", 2);
  // 泳ぐ泡
  for (let k = 0; k < 4; k++) {
    const u = ((f + k * 12) % 48) / 48;
    const q = P(-26 - u * 7, (k % 2 ? 1 : -1) * (5 + u * 7));
    bit(Math.max(-1, q[0]), Math.min(68, q[1]), 1);
  }
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    depth = 0;
    g = pool[0];
    wipe(g);
    post.length = 0;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return paramecium_mono;
},
function(){
const vietnam_aodai_mono = (() => {
  // アオザイ 1bit 12fps 48コマ
  const S = 76, OX = 1, OY = 2, N = 48;
  // ---- 1bit 描画部品（黒と白のみ・順序ディザ・太い主線） ----
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const D = 156, NN = D * D, Z = 150 / S, M = (D - S * Z) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const THR = new Float32Array(16);
  [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].forEach((v, i) => { THR[i] = (v + 0.5) / 16; });
  const mk = () => ({ k: new Uint8Array(NN), v: new Float32Array(NN), x0: D, y0: D, x1: -1, y1: -1 });
  const pool = [mk(), mk(), mk()];
  let depth = 0, g = pool[0];
  const post = [];
  const wipe = L => { L.k.fill(0); L.x0 = D; L.y0 = D; L.x1 = -1; L.y1 = -1; };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const toX = u => (u + OX + 0.5) * Z + M;
  const toY = v => (v + OY + 0.5) * Z + M;
  function set(x, y, val) {
    const i = y * D + x;
    if (val === "K") g.k[i] = 2;
    else if (val === "W") g.k[i] = 3;
    else { g.k[i] = 1; g.v[i] = val; }
    if (x < g.x0) g.x0 = x;
    if (x > g.x1) g.x1 = x;
    if (y < g.y0) g.y0 = y;
    if (y > g.y1) g.y1 = y;
  }
  // fn(u, v) -> 濃淡 0..1 / "K" / "W" / null
  function area(u0, v0, u1, v1, fn, o) {
    const xa = Math.max(2, Math.floor(toX(u0)) - 1), xb = Math.min(D - 3, Math.ceil(toX(u1)) + 1);
    const ya = Math.max(2, Math.floor(toY(v0)) - 1), yb = Math.min(D - 3, Math.ceil(toY(v1)) + 1);
    const clip = o && o.clip;
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5 - M) / Z - OY - 0.5;
      for (let x = xa; x <= xb; x++) {
        if (clip && !g.k[y * D + x]) continue;
        const c = fn((x + 0.5 - M) / Z - OX - 0.5, v);
        if (c !== null && c !== undefined) set(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c, o) {
    const ramp = Array.isArray(c);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (ramp) return c[0] + (c[1] - c[0]) * clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.5) / 1.45, 0, 1);
      return typeof c === "function" ? c(u, v) : c;
    }, o);
  }
  function rect(x, y, w, h, c, o) {
    area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) => {
      if (u < x - 0.5 || u >= x + w - 0.5 || v < y - 0.5 || v >= y + h - 0.5) return null;
      return typeof c === "function" ? c(u, v) : c;
    }, o);
  }
  function poly(p, c, o) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (u, v) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return typeof c === "function" ? c(u, v) : c;
    }, o);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, o) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, ramp = Array.isArray(c);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      let t = ((u - x0) * dx + (v - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ax = u - x0 - t * dx, ay = v - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ax * ax + ay * ay > r * r) return null;
      if (ramp) return c[0] + (c[1] - c[0]) * clamp(0.5 - (0.55 * ax + 0.75 * ay) / r * 0.62, 0, 1);
      return typeof c === "function" ? c(u, v, t) : c;
    }, o);
  }
  function curve(p, r0, r1, c, o) {
    const m = p.length - 1;
    for (let i = 0; i < m; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / m, r0 + (r1 - r0) * (i + 1) / m, c, o);
    }
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, w = 1 - u;
      p.push([w * w * a[0] + 2 * w * u * b[0] + u * u * c[0], w * w * a[1] + 2 * w * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  // 線: 太さ w は実ピクセル
  function line(x0, y0, x1, y1, c, w, o) {
    const r = (w || 2) / 2 / Z;
    seg(x0, y0, x1, y1, r, r, c === undefined ? "K" : c, o);
  }
  function path(p, c, w, o) {
    for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w, o);
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 部品を重ねる。境目に黒い主線を入れる（edge: false で線なし）
  function part(fn, o) {
    const base = g;
    g = pool[++depth] || (pool[depth] = mk());
    wipe(g);
    fn();
    const top = g;
    g = base;
    depth--;
    if (top.x1 < 0) return;
    const edge = !(o && o.edge === false), t = top.k;
    for (let y = Math.max(2, top.y0 - 2); y <= Math.min(D - 3, top.y1 + 2); y++) {
      for (let x = Math.max(2, top.x0 - 2); x <= Math.min(D - 3, top.x1 + 2); x++) {
        const i = y * D + x;
        if (t[i]) {
          const rim = edge && (!t[i - 1] || !t[i + 1] || !t[i - D] || !t[i + D]);
          set(x, y, rim || t[i] === 2 ? "K" : t[i] === 3 ? "W" : top.v[i]);
        } else if (edge && g.k[i] && (t[i - 1] || t[i + 1] || t[i - D] || t[i + D] || t[i - 2] || t[i + 2] || t[i - D - D] || t[i + D + D] || t[i - D - 1] || t[i - D + 1] || t[i + D - 1] || t[i + D + 1])) {
          g.k[i] = 2;
        }
      }
    }
  }
  // 最前面の小物: 白黒の縁取り付き
  function bit(u, v, r, ink) {
    post.push([0, Math.round(toX(u) - 0.5), Math.round(toY(v) - 0.5), r || 1, ink || "W"]);
  }
  function spark(u, v, r) {
    post.push([1, Math.round(toX(u) - 0.5), Math.round(toY(v) - 0.5), Math.max(2, Math.round(r * 2))]);
  }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < D - 1 && y < D - 1) out[y * D + x] = c;
  }
  function flush() {
    const k = g.k;
    for (let y = 0; y < D; y++) {
      for (let x = 0; x < D; x++) {
        const i = y * D + x, a = k[i];
        if (a) out[i] = a === 2 ? BLACK : a === 3 ? WHITE : g.v[i] > THR[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
        else if (x > 0 && y > 0 && x < D - 1 && y < D - 1 && (k[i - 1] || k[i + 1] || k[i - D] || k[i + D] || k[i - 2] || k[i + 2] || k[i - D - D] || k[i + D + D] || k[i - D - 1] || k[i - D + 1] || k[i + D - 1] || k[i + D + 1])) out[i] = BLACK;
        else out[i] = 0;
      }
    }
    for (const q of post) {
      const X = q[1], Y = q[2], r = q[3];
      if (q[0] === 0) {
        const fill = q[4] === "K" ? BLACK : WHITE, halo = q[4] === "K" ? WHITE : BLACK;
        for (let dy = -r - 1; dy <= r + 1; dy++) {
          for (let dx = -r - 1; dx <= r + 1; dx++) {
            const d = dx * dx + dy * dy;
            if (d <= r * r + 0.5) mark(X + dx, Y + dy, fill);
            else if (d <= (r + 1.4) * (r + 1.4)) mark(X + dx, Y + dy, halo);
          }
        }
      } else {
        for (let i = -r - 1; i <= r + 1; i++) {
          for (let j = -1; j <= 1; j++) { mark(X + i, Y + j, BLACK); mark(X + j, Y + i, BLACK); }
        }
        for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
        mark(X - 1, Y - 1, WHITE); mark(X + 1, Y - 1, WHITE); mark(X - 1, Y + 1, WHITE); mark(X + 1, Y + 1, WHITE);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

function scene(f, t) {
  const w = Math.sin(t), w2 = Math.sin(t * 2 - 1.2);
  // 後ろの裾
  part(() => {
    poly([[30, 40], [40, 40], [49 + w * 2, 52], [60 + w * 3, 58], [65 + w2 * 2, 63 + w2], [55 + w * 2, 63], [46 + w, 65], [33, 60]], (x, y) => y > 59 ? 0.22 : 0.45);
    path(bez([38, 45], [46, 56], [60 + w * 3, 61], 8), "K", 2);
    path(bez([41, 45], [49, 53], [62 + w * 3, 60], 8), "W", 1);
  });
  // 後ろ髪
  part(() => {
    poly([[24, 18], [42, 18], [44 + w, 30], [50 + w * 2, 40], [44 + w2, 39], [40, 34], [24, 34]], "K");
    path(bez([39, 24], [42, 33], [48 + w * 2, 39], 8), "W", 1);
  });
  // 白い下衣
  part(() => {
    poly([[26, 42], [33, 42], [31, 65], [20, 65]], "W");
    line(28, 50, 25, 64, 0.5, 1.5);
  });
  part(() => poly([[33, 42], [41, 42], [44, 65], [34, 65]], (x) => x < 38 ? "W" : 0.75));
  for (const x of [24, 40]) part(() => ell(x, 66, 4.5, 2, [0.05, 0.6]));
  // 胴と前の裾
  part(() => {
    poly([[27, 29], [40, 29], [42, 34], [39, 41], [41, 46], [43 + w, 54], [45 + w * 2, 60], [38 + w * 2, 62], [30 + w, 60], [23 + w, 61], [24, 50], [27, 45], [28, 40], [25, 34]], (x) => x < 29 ? 0.94 : x < 36 ? 0.84 : 0.68);
    path(bez([30, 42], [28, 52], [27 + w, 59], 8), "W", 2);
    path(bez([37, 43], [38, 52], [39 + w * 2, 60], 8), 0.3, 1.5);
    line(40, 34, 38, 40, 0.3, 1.5);
    line(34, 30, 39, 35, "K", 1.5);
    ell(35.4, 31.2, 0.7, 0.7, "K");
    ell(37.4, 33.2, 0.7, 0.7, "K");
  });
  // 裾の花刺繍
  for (const [x, y] of [[30, 54], [33, 49.5], [29, 58]]) {
    const dx = w * (y - 45) / 15;
    for (const [ax, ay] of [[1.3, 0], [-1.3, 0], [0, 1.3], [0, -1.3]]) ell(x + dx + ax, y + ay, 0.8, 0.8, "K");
    ell(x + dx, y, 0.6, 0.6, "W");
  }
  // 腕
  part(() => curve([[27, 31], [20, 37], [17, 45]], 3.6, 2.4, [0.55, 1.2]));
  part(() => ell(16.5, 48, 2.6, 2.8, [0.75, 1.2]));
  part(() => curve([[40, 31], [46, 36], [50 + w2, 42]], 3.6, 2.4, [0.45, 1.05]));
  part(() => ell(51 + w2, 44, 2.6, 2.8, [0.75, 1.2]));
  // 立ち襟
  part(() => {
    rect(29, 27, 10, 4, 0.6);
    line(29, 27.4, 38, 27.4, "W", 1.5);
    rect(36, 28, 3, 3, 0.4);
  });
  // 顔
  part(() => ell(33.5, 20, 9.5, 8.6, [0.85, 1.35]));
  part(() => {
    poly([[23, 14], [44, 14], [44, 27], [41, 18], [36, 16], [30, 19], [28, 17], [26, 20], [24, 28], [23, 24]], "K");
    line(29, 15.6, 38, 15.6, "W", 1);
  });
  const blink = f % 48 > 40 && f % 48 < 43;
  for (const x of [29, 36]) {
    if (blink) line(x, 22, x + 2, 22, "K", 2);
    else {
      ell(x + 0.8, 21.8, 1.2, 1.9, "K");
      bit(x + 0.4, 21, 0);
    }
  }
  for (const x of [26.5, 39.5]) {
    line(x, 24.8, x + 0.8, 23.8, "K", 1);
    line(x + 1.4, 24.8, x + 2.2, 23.8, "K", 1);
  }
  line(32.8, 26, 34.4, 26, "K", 1.5);
  // 三角の笠
  part(() => {
    poly([[33.5, 2], [55, 17], [46, 18.5], [34, 17], [20, 18.5], [12, 17]], (x, y) => {
      const k = (x - 33.5) / (y - 1);
      return k < -0.9 ? "W" : k < -0.2 ? 0.85 : k < 0.7 ? 0.65 : 0.4;
    });
    for (const y of [7, 11, 15]) line(8, y, 60, y, "K", 1, { clip: true });
    for (const x of [18, 27, 40, 49]) line(33.5, 3, x, 17, 0.3, 1, { clip: true });
  });
  // あご下の紐飾り
  path([[31, 29], [33.5, 30.6], [36, 29]], "K", 1.5);
  // 風
  for (let k = 0; k < 3; k++) {
    const u = ((f + k * 16) % 48) / 48;
    const x = 5 + u * 8, y = 36 + k * 9;
    path([[x, y], [x + 3, y], [x + 4.6, y - 1]], "K", 2);
  }
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    depth = 0;
    g = pool[0];
    wipe(g);
    post.length = 0;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return vietnam_aodai_mono;
}
]);
