window.pixelBatch("4231-mono",[
function(){
const ice_castle_mono = (() => {
  // 氷の城 1bit 12fps 48コマ
  const S = 76, OX = 3, OY = 3, N = 48;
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
  const tower = (x, top, w, base, roof) => {
    part(() => {
      rect(x, top, w, base - top, (u) => {
        const v = (u - x + 0.5) / w;
        return v < 0.18 ? 0.8 : v < 0.38 ? "W" : v < 0.65 ? 0.85 : v < 0.85 ? 0.6 : 0.35;
      });
      for (let y = top + 7; y < base; y += 7) path([[x, y], [x + w * 0.4, y - 1], [x + w - 1, y]], 0.25, 1);
    });
    const cx = x + (w - 1) / 2;
    part(() => {
      poly([[x - 2, top + 1], [cx, top - roof], [x + w + 1, top + 1]], (u) => u < cx - 1 ? 0.55 : u < cx + 0.5 ? 0.9 : 0.2);
      line(cx - 0.8, top - roof + 3, x - 0.2, top, "W", 1);
    });
    part(() => rect(x - 1, top, w + 2, 2, "W"));
  };
  const flag = (x, y, dir) => {
    line(x, y, x, y - 6, "K", 2);
    part(() => {
      for (let i = 1; i <= 8; i++) {
        const dy = Math.sin(t * 3 - i * 0.8) * 1.3 * i / 6;
        const h = i > 6 ? 2.4 : 4;
        rect(x + i * dir, y - 6 + dy, 1, h, i % 4 < 2 ? 0.25 : 0.45);
      }
    });
    part(() => ell(x, y - 7, 0.9, 0.9, "W"));
  };
  flag(36, 10, 1);
  flag(13, 24, 1);
  flag(59, 24, -1);
  tower(31, 23, 11, 56, 13);
  tower(9, 34, 9, 60, 11);
  tower(55, 34, 9, 60, 11);
  tower(20, 38, 8, 60, 10);
  tower(45, 38, 8, 60, 10);
  // 中央の城壁
  part(() => {
    area(18, 45, 54.5, 60.5, (x, y) => {
      if (x < 17.5 || x >= 54.5 || y >= 60.5) return null;
      const top = Math.floor((x - 17.5) / 4) % 2 === 0 ? 45 : 48;
      if (y < top - 0.5) return null;
      const v = (x - 18) / 36;
      return y < top + 0.8 ? "W" : v < 0.3 ? 0.9 : v < 0.7 ? 0.75 : 0.55;
    });
    for (let y = 51; y < 61; y += 4) {
      line(18, y, 54, y, 0.2, 1);
      for (let x = 21 + (y % 8 ? 3 : 0); x < 54; x += 7) line(x, y + 1, x, y + 3, 0.2, 1);
    }
  });
  // 窓
  for (const [x, y] of [[35, 30], [12, 42], [58, 42], [23, 42], [48, 42], [35, 39]]) {
    part(() => {
      rect(x, y + 1, 3, 4, "K");
      ell(x + 1, y + 1, 1.5, 1.5, "K");
    });
    line(x, y + 2, x, y + 3, "W", 1);
    line(x - 0.5, y + 5, x + 2.5, y + 5, "W", 2);
  }
  // 扉
  part(() => {
    ell(36.5, 54, 7, 7, "W");
    rect(30, 54, 14, 7, "W");
  });
  part(() => {
    ell(36.5, 54.5, 5.6, 5.6, 0.18);
    rect(31, 54, 12, 7, 0.18);
    line(36.5, 49, 36.5, 60, "K", 2);
    line(33.5, 51, 33.5, 60, "K", 1);
    line(39.5, 51, 39.5, 60, "K", 1);
  });
  bit(34.6, 55, 1);
  bit(38.6, 55, 1);
  // 氷の土台
  part(() => poly([[5, 60], [67, 60], [64, 65], [52, 67], [40, 65], [24, 67], [10, 65]], (x, y) => y < 62 ? "W" : y < 64 ? 0.75 : 0.4));
  for (const [x, y] of [[14, 63], [31, 64], [46, 63], [59, 63]]) path([[x, y], [x + 3, y + 1], [x + 4, y + 2]], "K", 1);
  for (const [x, h] of [[7, 8], [65, 7], [27, 5], [46, 5]]) part(() => poly([[x - 3, 62], [x, 62 - h], [x + 3, 62]], (u) => u < x ? "W" : 0.45));
  // 塔の面を走るきらめき
  const sweep = ((f % 24) / 24) * 120 - 10;
  area(6, 8, 66, 60, (x, y) => {
    const d = x + y * 0.7 - sweep;
    return (d >= 0 && d < 1.6) || (d >= 4 && d < 4.6) ? "W" : null;
  }, { clip: true });
  [[36, 14], [13, 30], [59, 30], [24, 33], [50, 52]].forEach(([x, y], i) => {
    const p = (f + i * 9) % 24;
    if (p < 6) spark(x, y, p < 2 ? 1 : p < 4 ? 2 : 1);
  });
  // 雪片
  for (let k = 0; k < 9; k++) {
    const u = ((f + k * 21) % 48) / 48;
    const x = 4 + (k * 23) % 62 + Math.sin(t * 2 + k) * 2;
    const y = 2 + u * 50 + (k % 3) * 3;
    bit(x, y, k % 3 === 0 ? 2 : 1);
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
return ice_castle_mono;
},
function(){
const yakatabune_mono = (() => {
  // 屋形船 1bit 12fps 48コマ
  const S = 76, OX = 1, OY = -2, N = 48;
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
  const b = Math.sin(t) * 1.4;
  // 瓦屋根
  part(() => {
    poly([[14, 19 + b], [55, 19 + b], [65, 28 + b], [68, 27 + b], [66, 31 + b], [5, 31 + b], [3, 27 + b], [6, 28 + b]], (x, y) => y < 21 + b ? 0.75 : y > 28.5 + b ? 0.1 : 0.3);
    for (let x = 12; x <= 60; x += 4) line(36 + (x - 36) * 0.75, 21 + b, x, 29 + b, "K", 1);
    line(8, 28.5 + b, 63, 28.5 + b, "W", 1);
  });
  part(() => {
    rect(18, 16 + b, 35, 3, 0.55);
    line(18, 16 + b, 52, 16 + b, "W", 1.5);
  });
  part(() => rect(15, 14 + b, 4, 5, 0.35));
  part(() => rect(52, 14 + b, 4, 5, 0.35));
  // 船室と障子窓
  part(() => {
    rect(10, 31 + b, 51, 16, 0.25);
    line(10, 32 + b, 60, 32 + b, "K", 3);
    for (let i = 0; i < 5; i++) {
      const x = 13 + i * 10;
      rect(x, 34 + b, 7, 11, "W");
      line(x + 3, 34 + b, x + 3, 44 + b, "K", 1.5);
      for (const dy of [3, 7]) line(x, 34 + dy + b, x + 6, 34 + dy + b, "K", 1.5);
    }
  });
  // 提灯の綱と提灯
  line(5, 32 + b, 66, 32 + b, "K", 1.5);
  for (let i = 0; i < 6; i++) {
    const x = 9 + i * 11 + Math.sin(t * 2 + i) * 0.8;
    const on = ((f + i * 4) % 16) < 10;
    part(() => {
      ell(x, 35.8 + b, 3.5, 3.9, on ? [0.5, 1.0] : [0.2, 0.65]);
      for (const dy of [34, 35.5, 37]) line(x - 3, dy + b, x + 3, dy + b, "K", 1, { clip: true });
    });
    if (on) ell(x - 1.2, 34.6 + b, 0.9, 1.1, "W");
    part(() => rect(x - 2, 31.5 + b, 5, 2, "K"));
    part(() => rect(x - 1, 38.5 + b, 3, 1.4, "K"));
    bit(x, 41 + b, on ? 1 : 0);
  }
  // 手すりと船体
  part(() => {
    for (let x = 9; x <= 62; x += 6) rect(x, 46 + b, 2, 4, 0.55);
    rect(8, 46 + b, 56, 2, 0.8);
  });
  part(() => {
    poly([[3, 45 + b], [9, 49 + b], [60, 49 + b], [69, 40 + b], [68, 48 + b], [61, 58 + b], [13, 58 + b], [6, 53 + b]], (x, y) => y < 51 + b ? 0.9 : y < 53 + b ? 0.65 : y < 56 + b ? 0.4 : 0.2);
    line(7, 52 + b, 64, 52 + b, "K", 1.5);
    line(10, 55 + b, 63, 55 + b, "K", 2);
    for (let x = 14; x < 60; x += 8) ell(x, 50.4 + b, 0.8, 0.8, "K");
  });
  // 水面
  part(() => {
    area(4, 54, 68, 66, (x, y) => {
      if (x < 4 || x > 67) return null;
      const top = 56 + Math.sin(x * 0.38 - t * 2) * 1.3;
      const bottom = 64 - (x < 9 ? 9 - x : x > 62 ? x - 62 : 0) + Math.sin(x * 0.3 + t) * 0.7;
      if (y < top - 0.5 || y > bottom) return null;
      return y < top + 0.8 ? "W" : y < top + 2 ? 0.7 : y < 62 ? 0.3 : 0.12;
    });
  });
  for (let k = 0; k < 6; k++) {
    const x = 8 + k * 10 + Math.sin(t + k) * 2;
    line(x, 60 + (k % 2) * 2, x + 3, 60 + (k % 2) * 2, "W", 1.5);
    if ((f + k * 8) % 24 < 12) line(x + 1, 61.5 + (k % 2) * 2, x + 2, 61.5 + (k % 2) * 2, "W", 1);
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
return yakatabune_mono;
},
function(){
const aerial_work_platform_mono = (() => {
  // 高所作業車 1bit 12fps 48コマ
  const S = 74, OX = 0, OY = 2, N = 48;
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
  const e = (1 - Math.cos(t)) / 2;
  const base = [51, 46], elbow = [58 - e * 3, 31 - e * 7], end = [30 - e * 6, 26 - e * 8];
  const bx = end[0] - 8, by = end[1] - 2;
  // 荷台
  part(() => {
    rect(27, 49, 40, 9, (x, y) => y < 50 ? "W" : y < 53.5 ? 0.92 : y < 55.5 ? 0.45 : 0.25);
    for (const x of [38, 53]) line(x, 50, x, 53, "K", 1);
  });
  part(() => rect(64, 50, 3, 3, 0.3));
  // 旋回台
  part(() => poly([[45, 49], [47, 42], [56, 42], [58, 49]], (x) => x < 49 ? 0.75 : x < 54 ? 0.5 : 0.25));
  // 関節腕
  part(() => seg(base[0], base[1], elbow[0], elbow[1], 3.4, 3, [0.15, 0.85]));
  const mid = [(elbow[0] + end[0]) / 2, (elbow[1] + end[1]) / 2];
  part(() => seg(mid[0], mid[1], end[0], end[1], 2.1, 2.1, [0.65, 1.3]));
  part(() => seg(elbow[0], elbow[1], mid[0], mid[1], 3, 2.8, [0.15, 0.85]));
  part(() => seg(base[0] - 3.4, base[1] - 2, (base[0] + elbow[0]) / 2 - 3.4, (base[1] + elbow[1]) / 2, 1.2, 1.2, "W"));
  for (const [p, r] of [[elbow, 3.3], [base, 2.8]]) {
    part(() => ell(p[0], p[1], r, r, [0.1, 0.9]));
    part(() => ell(p[0], p[1], 1, 1, "W"));
  }
  // 作業員
  part(() => {
    rect(bx + 2, by - 4, 8, 9, 0.35);
    line(bx + 3.5, by - 4, bx + 3.5, by + 4, "W", 2);
    line(bx + 7.5, by - 4, bx + 7.5, by + 4, "W", 2);
  });
  part(() => ell(bx + 6, by - 7, 4, 4, [0.7, 1.3]));
  ell(bx + 4.5, by - 7, 0.6, 0.9, "K");
  ell(bx + 7.5, by - 7, 0.6, 0.9, "K");
  line(bx + 5, by - 5, bx + 7, by - 5, "K", 1);
  part(() => {
    ell(bx + 6, by - 10, 5, 3.4, [0.5, 1.3]);
    rect(bx, by - 9, 12, 1.4, 0.8);
  });
  // かご
  part(() => {
    rect(bx - 1, by + 2, 15, 9, 0.6);
    line(bx - 1, by + 3, bx + 13, by + 3, "W", 3);
    line(bx - 1, by + 9.5, bx + 13, by + 9.5, 0.15, 3);
    for (let x = bx + 2; x < bx + 13; x += 4) rect(x, by + 5, 2, 3, "K");
  });
  part(() => rect(bx + 1, by + 0.5, 3, 2, "W"));
  // 運転席
  part(() => {
    poly([[5, 52], [6, 44], [11, 36], [25, 36], [25, 58], [5, 58]], (x, y) => y < 38 ? "W" : x < 20 ? 0.93 : 0.75);
    rect(5, 51, 21, 2, 0.4);
    rect(5, 56, 21, 2, 0.3);
  });
  part(() => poly([[8, 45], [12, 39], [17, 39], [17, 47], [8, 47]], (x, y) => x + y < 55 ? "W" : 0.3));
  part(() => {
    rect(20, 39, 3, 8, 0.3);
    line(20, 40, 20, 45, "W", 1);
  });
  bit(5.6, 53.5, 1);
  line(18, 49, 20, 49, "K", 2);
  // 回転灯
  const lamp = (f % 12) < 6;
  part(() => rect(14, 33, 6, 3, lamp ? "W" : 0.2));
  if (lamp) {
    line(12, 32, 10, 30.5, "K", 2);
    line(21, 32, 23, 30.5, "K", 2);
    line(17, 31, 17, 29, "K", 2);
  }
  // 車輪と支え脚
  for (const x of [36, 63]) {
    part(() => rect(x - 1, 57, 3, 7, 0.75));
    part(() => rect(x - 4, 63, 9, 3, (u, v) => v < 64 ? 0.85 : 0.2));
  }
  for (const x of [15, 48]) {
    part(() => ell(x, 59, 7, 7, [0, 0.35]));
    part(() => ell(x, 59, 3.6, 3.6, [0.55, 1.3]));
    part(() => ell(x, 59, 1.1, 1.1, "K"));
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
return aerial_work_platform_mono;
},
function(){
const ice_axe_mono = (() => {
  // ピッケル 1bit 12fps 48コマ
  const S = 70, OX = 5, OY = 0, N = 48;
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
  // ゆっくり振り上げて素早く打ち込む
  let ang;
  if (f < 18) ang = -0.34 * Math.sin((f / 18) * Math.PI / 2);
  else if (f < 24) ang = -0.34 + 0.56 * ((f - 17) / 7);
  else if (f < 36) ang = 0.2;
  else ang = 0.2 * (1 - (f - 35) / 13);
  const C = [44, 54];
  const R = p => rot(p, C[0], C[1], ang * 0.8);
  // 手首紐
  const sw = Math.sin(t * 3) * 3 + (f >= 22 && f < 34 ? 3 : 0);
  const anchor = R([[46, 52]])[0];
  const tail = [anchor[0] + 10 + sw * 0.4, anchor[1] + 5];
  part(() => curve(bez(anchor, [anchor[0] + 14, anchor[1] - 6], tail, 10), 1.6, 1.6, [0.3, 0.8]));
  part(() => curve(bez(anchor, [anchor[0] + 2 + sw, anchor[1] + 12], tail, 10), 1.6, 1.6, [0.2, 0.7]));
  // 柄
  const p = R([[23, 18], [34, 36], [47, 57]]);
  part(() => curve([p[0], p[1]], 2.8, 2.8, [0.35, 1.0]));
  part(() => {
    curve([p[1], p[2]], 3.5, 3.5, [0, 0.4]);
    for (let k = 0; k < 4; k++) {
      const q = R([[36 + k * 3, 36 + k * 5.6], [41 + k * 3, 36 + k * 5.6 - 3]]);
      line(q[0][0], q[0][1], q[1][0], q[1][1], "W", 1, { clip: true });
    }
  });
  part(() => {
    const s = R([[48.5, 59], [50.5, 62]]);
    seg(s[0][0], s[0][1], s[1][0], s[1][1], 2.4, 0.6, [0.4, 1.1]);
  });
  // ヘッド: ピックと平刃
  part(() => {
    poly(R([[24, 11], [18, 12], [11, 17], [6, 25], [5, 34], [9, 29], [10, 31], [12, 27], [13, 28], [15, 24], [18, 21], [24, 21]]), 0.7);
    path(R([[23, 13], [17, 14], [11, 19], [7, 26]]), "W", 2.5);
    path(R([[23, 19], [17, 19], [12, 24], [8, 29]]), 0.2, 2);
  });
  part(() => {
    poly(R([[25, 11], [33, 10], [38, 7], [43, 15], [40, 18], [36, 16], [30, 20], [24, 21]]), 0.62);
    path(R([[38, 8], [42, 15]]), "K", 1.5);
    path(R([[26, 12], [33, 11], [37, 9]]), "W", 2);
    path(R([[27, 18], [32, 17], [36, 14]]), 0.25, 1.5);
  });
  const h = R([[24.5, 17]])[0];
  part(() => ell(h[0], h[1], 4.4, 5.4, [0.2, 1.1]));
  part(() => ell(h[0], h[1], 1.7, 1.7, "K"));
  // 打ち込みの氷片
  if (f >= 23 && f < 36) {
    const u = (f - 23) / 12;
    const o = rot([[6, 34]], C[0], C[1], 0.16)[0];
    [[-3, -9], [6, 8], [-1, 14], [12, -2], [3, 18], [15, 10]].forEach(([vx, vy], i) => {
      const x = o[0] + vx * u * 1.2 + 2, y = o[1] + vy * u + u * u * 8;
      part(() => poly([[x, y - 2.4 + u], [x + 2 - u, y], [x, y + 1.6], [x - 1.6 + u, y - 0.4]], i % 2 ? "W" : 0.6));
    });
    if (f < 27) spark(o[0] + 1, o[1] + 2, 4);
  }
  if (f < 12 && f % 12 < 6) {
    const g0 = R([[17, 15]])[0];
    spark(g0[0], g0[1], f < 2 || f > 3 ? 1 : 3);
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
return ice_axe_mono;
},
function(){
const gold_panning_dish_mono = (() => {
  // 砂金採りの皿 1bit 12fps 48コマ
  const S = 74, OX = 2, OY = -2, N = 48;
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
  const cx = 34 + Math.cos(t * 2) * 2.6, cy = 35 + Math.sin(t * 2) * 1.8;
  // 皿の側面
  part(() => {
    ell(cx, cy + 9, 26, 17, 0.08);
    ell(cx, cy + 6, 28, 18, [0, 0.4]);
  });
  part(() => ell(cx, cy, 29, 19, [0.1, 0.75]));
  part(() => {
    ell(cx, cy + 0.5, 25.5, 16, "K");
    ell(cx, cy + 2, 24.5, 14.5, 0.14);
  });
  path([[cx - 24, cy - 8], [cx - 18, cy - 13], [cx - 10, cy - 16]], "W", 2);
  path([[cx + 10, cy + 17], [cx + 19, cy + 13], [cx + 25, cy + 7]], "W", 1.5);
  // 砂（水に流れて寄る）
  const sx = Math.cos(t * 2 - 1.3) * 5, sy = Math.sin(t * 2 - 1.3) * 3;
  part(() => {
    ell(cx + sx, cy + 5 + sy, 15, 7.5, [0.45, 0.85]);
    ell(cx - 4 + sx, cy + 3 + sy, 8, 4, 0.8, { clip: true });
  }, { edge: false });
  for (let k = 0; k < 24; k++) {
    const x = cx + sx + ((k * 13) % 29) - 14, y = cy + 5 + sy + ((k * 7) % 13) - 6;
    ell(x, y, 0.6, 0.6, k % 3 ? "K" : "W");
  }
  // 水の波紋
  area(cx - 23, cy - 12, cx + 23, cy + 14, (x, y) => {
    const nx = (x - cx) / 23, ny = (y - cy - 2) / 13.6;
    if (nx * nx + ny * ny >= 1) return null;
    const wave = y - cy + Math.sin((x - cx) * 0.28 + t * 2) * 2.4;
    if (wave < -5) return (Math.abs(wave + 8) < 0.7) ? "W" : 0.3;
    if (wave < -3.6) return "W";
    if (Math.abs(wave - 4) < 0.5 && (x + f + 140) % 14 < 6) return "W";
    return null;
  }, { clip: true });
  const ripple = (r, a0, len) => {
    const p = [];
    for (let i = 0; i <= len; i++) {
      const a = a0 + i * 0.07;
      p.push([cx + Math.cos(a) * 21.5 * r, cy + 2 + Math.sin(a) * 12 * r]);
    }
    path(p, "W", 1.5);
  };
  ripple(1, t * 2, 14);
  ripple(0.82, t * 2 + 2.6, 9);
  ripple(1, t * 2 + 3.6, 7);
  // 砂金
  [[-6, 5, 3], [3, 8, 2.6], [8, 2, 2.3], [-1, 1, 1.9], [-11, 8, 1.8]].forEach(([dx, dy, r], i) => {
    const p = (f + i * 9) % 48;
    if (p > 36) return;
    const x = cx + dx, y = cy + dy;
    part(() => {
      poly([[x - r, y], [x - r * 0.4, y - r * 0.9], [x + r * 0.6, y - r * 0.7], [x + r, y + r * 0.1], [x + r * 0.3, y + r * 0.8], [x - r * 0.6, y + r * 0.7]], (u, v) => u + v < x + y - 0.4 ? "W" : 0.65);
    });
    const q = (f + i * 9) % 24;
    if (q < 6) spark(x, y - 1, q < 2 ? 1 : q < 4 ? 3 : 2);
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
return gold_panning_dish_mono;
},
function(){
const kitchen_makisu_mono = (() => {
  // 巻きすと太巻き 1bit 12fps 48コマ
  const S = 68, OX = 1, OY = -4, N = 48;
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
  // 巻き具合 0(開く) → 1(巻いて押さえる) → 0
  const ease = u => u * u * (3 - 2 * u);
  const k = f < 8 ? 0 : f < 22 ? ease((f - 8) / 14) : f < 34 ? 1 : f < 46 ? 1 - ease((f - 34) / 12) : 0;
  const press = f >= 23 && f < 33 ? (Math.floor((f - 23) / 3) % 2 === 0 ? 2 : 0) : 0;
  // 竹ひご1本（糸で編んだ目つき）
  const slat = (y, x0, x1, lit) => {
    part(() => {
      seg(x0 + 0.5, y + 0.8, x1 - 0.5, y + 0.8, 1.6, 1.6, lit ? [0.55, 1.25] : [0.35, 1.0]);
      for (let x = x0 + 4; x < x1; x += 9) line(x, y - 1, x + 0.6, y + 2.6, "K", 2);
    });
  };
  for (let i = 0; i < 3; i++) slat(31 + i * 3, 6 + i, 52 + i, false);
  const depth = Math.round(6 - 4 * k);
  for (let i = 0; i < depth; i++) slat(42 + i * 3, 9 - i, 56 - i, i % 2 === 0);
  const top = 22 + press;
  // 太巻きの胴（海苔）
  part(() => {
    rect(14, top, 34, 50 - top, (x, y) => {
      const v = (y - top) / (49 - top);
      return v < 0.1 ? 0.2 : v < 0.26 ? 0.55 : v < 0.6 ? 0.18 : "K";
    });
    ell(14, (top + 49) / 2, 6, (49 - top) / 2 + 0.6, 0.12);
    for (let i = 0; i < 14; i++) {
      const x = 16 + (i * 11) % 29, y = top + 4 + (i * 7) % 17;
      line(x, y, x + 2, y - 1, 0.45, 1);
    }
  });
  // 断面（海苔の縁・酢飯・具）
  const cy = (top + 49) / 2, ry = (49 - top) / 2 + 1.2;
  part(() => {
    ell(48, cy, 12.5, ry, "K");
    ell(48, cy, 10.6, ry - 2, "W");
    for (let i = 0; i < 30; i++) {
      const x = 48 + ((i * 7) % 19) - 9, y = cy + ((i * 11) % 21) - 10;
      line(x, y, x + 0.8, y + 0.4, 0.55, 1, { clip: true });
    }
  });
  part(() => rect(43, cy - 7, 5, 5, (x, y) => y < cy - 5 ? "W" : 0.7));
  part(() => ell(52, cy - 4, 3, 3, [0.05, 0.55]));
  part(() => ell(45, cy + 4, 3.4, 3.4, [0.5, 1.0]));
  part(() => rect(49, cy + 2, 5, 5, (x, y) => y < cy + 4 ? 0.45 : 0.2));
  part(() => ell(48.5, cy - 0.5, 2.2, 2.2, "K"));
  // 手前から巻き上がる巻きす
  if (k > 0.04) {
    const edge = Math.round(52 - k * (52 - top + 3));
    part(() => rect(9, edge, 35, 52 - edge, 0.3));
    for (let y = 49; y >= edge; y -= 3) slat(y - 1, 11, 41, y - 3 < edge);
    part(() => rect(9, edge - 2, 35, 2.4, (x, y) => y < edge - 1 ? "W" : 0.6));
  } else {
    for (let i = 0; i < 2; i++) slat(55 + i * 3, 7 - i, 54 - i, i === 0);
  }
  if (press && f < 32) {
    for (const x of [16, 30, 40]) {
      line(x, top - 7, x, top - 4, "K", 2);
      line(x - 3, top - 6, x - 2, top - 4, "K", 2);
      line(x + 3, top - 6, x + 2, top - 4, "K", 2);
    }
  }
  if (f < 8 || f >= 46) spark(55, 17, f % 4 < 2 ? 3 : 2);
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
return kitchen_makisu_mono;
},
function(){
const night_noctiluca_mono = (() => {
  // 青く光る波 1bit 12fps 48コマ
  const S = 69, OX = 0, OY = -6, N = 48;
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
  const surge = (1 - Math.cos(t)) / 2;
  const shore = x => 38 + surge * 11 + Math.sin(x * 0.2 + 1) * 2.4 + Math.sin(x * 0.45 - t * 2) * 1.2 - (x - 34) * 0.1;
  const inIsle = (x, y) => {
    const nx = (x - 34) / 30, ny = (y - 40) / 24;
    return nx * nx + ny * ny * ny * ny < 1;
  };
  // 砂浜と夜の海
  part(() => {
    area(3, 16, 65, 65, (x, y) => {
      if (!inIsle(x, y)) return null;
      const s = shore(x);
      if (y > s) return y - s < 4 ? "K" : y > 58 ? 0.12 : 0.28;
      const v = y + Math.sin(x * 0.3 + t * 2) * 2;
      return v < 25 ? "K" : v < 34 ? 0.06 : v < 40 ? 0.12 : 0.2;
    });
    for (let k = 0; k < 40; k++) {
      const x = 7 + (k * 29) % 55, y = 42 + (k * 17) % 22;
      if (y > shore(x) + 2) ell(x, y, 0.55, 0.45, k % 2 ? "W" : "K", { clip: true });
    }
  });
  // 沖のうねり
  for (let x = 6; x <= 62; x++) {
    const y = 27 + surge * 4 + Math.sin(x * 0.22 + 2) * 2;
    if ((x + f) % 17 < 11 && inIsle(x, y)) line(x, y, x + 1, y, "W", 1);
  }
  // 盛り上がる波頭
  const wx = 25 + surge * 3, wy = 30 + surge * 7;
  part(() => {
    poly([[5, wy + 8], [12, wy - 4], [wx - 4, wy - 13], [wx + 6, wy - 14], [wx + 14, wy - 8], [wx + 15, wy - 3], [wx + 9, wy - 7], [wx + 4, wy - 5], [wx + 8, wy], [wx + 20, wy + 4], [58, wy + 5], [40, wy + 9]], (x, y) => {
      const d = y - (wy - 13) + Math.abs(x - wx) * 0.15;
      return d < 3 ? "W" : d < 6 ? 0.85 : d < 11 ? 0.55 : 0.35;
    });
    path(bez([10, wy + 3], [wx - 8, wy - 10], [wx + 4, wy - 9], 10), "W", 2);
    path(bez([14, wy + 6], [wx - 4, wy - 4], [wx + 6, wy - 2], 10), "K", 1.5);
    path(bez([20, wy + 7], [wx + 2, wy + 1], [wx + 16, wy + 5], 10), "W", 1.5);
  });
  part(() => curve(bez([12, wy - 3], [wx - 2, wy - 18], [wx + 14, wy - 6], 12), 1.2, 2.2, "W"));
  for (let k = 0; k < 6; k++) {
    const x = wx + 9 + (k * 5) % 11, y = wy - 10 + (k * 7) % 9;
    bit(x + Math.sin(t * 3 + k) * 1.2, y, k % 2 ? 1 : 0);
  }
  // 波打ちぎわの光る泡
  for (let x = 4; x <= 64; x++) {
    const s = shore(x);
    if (!inIsle(x, s)) continue;
    line(x, s - 1, x + 1, shore(x + 1) - 1, "W", 3);
    if ((x + f) % 9 < 3) ell(x, s - 3, 0.8, 0.8, "W");
    if ((x * 3 + f) % 11 < 4) ell(x, s + 1.5, 0.6, 0.6, "W");
  }
  // 砂に残る光の粒
  for (let k = 0; k < 22; k++) {
    const x = 9 + (k * 19) % 51, y = 45 + (k * 13) % 18;
    if (!inIsle(x, y) || y <= shore(x) + 1) continue;
    const p = (f + k * 11) % 24;
    if (p < 16) {
      ell(x, y, p < 10 ? 0.8 : 0.5, p < 10 ? 0.8 : 0.5, "W");
      if (p < 5) for (const [dx, dy] of [[1.6, 0], [-1.6, 0], [0, 1.6], [0, -1.6]]) ell(x + dx, y + dy, 0.5, 0.5, "W");
    }
  }
  [[18, 44], [46, 46], [33, 22], [55, 33]].forEach(([x, y], i) => {
    const p = (f + i * 7) % 24;
    if (p < 6) spark(x, y, p < 2 ? 1 : p < 4 ? 2 : 1);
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
return night_noctiluca_mono;
},
function(){
const jade_vine_flower_mono = (() => {
  // ヒスイカズラ 1bit 12fps 48コマ
  const S = 76, OX = 1, OY = 4, N = 48;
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
  const sway = y => Math.sin(t) * 3.2 * Math.max(0, (y - 12) / 50) + Math.sin(t * 2 - y * 0.1) * 0.7 * ((y - 12) / 50);
  const leaf = (x, y, a, len) => part(() => {
    const p = rot([[x, y], [x + len * 0.35, y - len * 0.34], [x + len * 0.75, y - len * 0.25], [x + len, y], [x + len * 0.7, y + len * 0.3], [x + len * 0.3, y + len * 0.3]], x, y, a);
    const m = rot([[x, y], [x + len * 0.85, y]], x, y, a);
    poly(p, (qx, qy) => {
      const side = (m[1][0] - m[0][0]) * (qy - m[0][1]) - (m[1][1] - m[0][1]) * (qx - m[0][0]);
      return side < 0 ? 0.62 : 0.28;
    });
    line(m[0][0], m[0][1], m[1][0], m[1][1], "W", 1);
    for (const u of [0.3, 0.55]) {
      const v = rot([[x + len * u, y], [x + len * (u + 0.18), y - len * 0.2], [x + len * (u + 0.18), y + len * 0.2]], x, y, a);
      line(v[0][0], v[0][1], v[1][0], v[1][1], "K", 1, { clip: true });
      line(v[0][0], v[0][1], v[2][0], v[2][1], "K", 1, { clip: true });
    }
  });
  const wig = Math.sin(t * 2) * 0.08;
  leaf(19, 11, 2.5 + wig, 15);
  leaf(52, 11, 0.6 - wig, 15);
  leaf(25, 12, 1.9 - wig, 13);
  leaf(47, 10, 1.15 + wig, 13);
  // つる
  part(() => {
    curve([[6, 13], [16, 7], [28, 11], [36, 8], [48, 7], [58, 11], [66, 7]], 2.4, 2.4, [0.15, 0.7]);
    for (let x = 12; x < 62; x += 8) line(x, 8, x + 2, 11, "K", 1, { clip: true });
  });
  path(bez([14, 9], [12, 2], [20, 4], 6), "K", 2);
  path(bez([56, 10], [63, 17], [65, 12], 6), "K", 2);
  leaf(31, 8, -2.5 + wig, 11);
  leaf(43, 8, -0.6 - wig, 11);
  // 花房の軸
  const pts = [];
  for (let y = 10; y <= 54; y += 4) pts.push([36 + sway(y), y]);
  part(() => curve(pts, 1.6, 1, 0.4));
  // 爪形の花（上から順に光る）
  const flowers = [
    [-6, 17, -1], [7, 19, 1], [-12, 25, -1], [12, 27, 1], [-4, 27, -1], [5, 32, 1],
    [-10, 36, -1], [11, 39, 1], [-3, 40, -1], [4, 45, 1], [-8, 45, -1], [8, 49, 1], [-2, 52, -1], [2, 56, 1]
  ];
  flowers.forEach(([dx, y, dir], n) => {
    const x = 36 + dx + sway(y);
    const stem = 36 + sway(y - 6);
    line(stem, y - 6, x - dir, y - 3, "K", 2);
    const lit = ((f - n * 3 + 48) % 48) < 8;
    const tip = [x + dir * 7, y + 7];
    part(() => {
      const hook = bez([x, y - 1], [x + dir, y + 8], tip, 8);
      curve(hook, 3.4, 0.8, lit ? [0.85, 1.4] : [0.3, 1.0]);
      curve(bez([x - dir, y - 1], [x + dir * 7, y], [x + dir * 6, y + 4], 6), 2.2, 0.8, lit ? [0.75, 1.3] : [0.15, 0.75]);
    });
    part(() => ell(x - dir * 0.5, y - 3, 2.6, 2, 0.12));
    ell(x - dir, y - 3.6, 0.6, 0.6, "W");
    if (lit) {
      const q = (f - n * 3 + 48) % 48;
      spark(tip[0], tip[1] + 1, q < 2 ? 1 : q < 5 ? 2 : 1);
    }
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
return jade_vine_flower_mono;
},
function(){
const insulin_pen_mono = (() => {
  // ペン型注射器 1bit 12fps 48コマ
  const S = 68, OX = -1, OY = -6, N = 48;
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
  // 軸方向 u と直交方向 v で組み立てる
  const O = [10, 57], Dir = [0.7433, -0.669];
  const P = (u, v) => [O[0] + Dir[0] * u - Dir[1] * v, O[1] + Dir[1] * u + Dir[0] * v];
  const tube = (u0, u1, r, lo, hi) => part(() => {
    poly([P(u0, -r), P(u1, -r), P(u1, r), P(u0, r)], (x, y) => {
      const v = -(x - O[0]) * Dir[1] + (y - O[1]) * Dir[0];
      const k = (r - v) / (2 * r);
      return k > 0.66 && k < 0.82 ? hi + 0.15 : lo + (hi - lo) * Math.max(0, Math.min(1, k * 1.3 - 0.1));
    });
  });
  const stroke = (u0, v0, u1, v1, c, w) => {
    const a = P(u0, v0), b = P(u1, v1);
    line(a[0], a[1], b[0], b[1], c, w);
  };
  // 回すダイヤル
  tube(0, 4, 4.6, 0.05, 0.6);
  tube(3, 13, 7.6, 0.45, 1.05);
  const turn = f < 30 ? Math.floor(f / 2) : 15;
  for (let i = 0; i < 6; i++) {
    const a = ((i + (turn % 3) / 3) / 6) * Math.PI;
    const v = Math.cos(a) * 6.4;
    stroke(4, v, 12, v, "K", 2);
  }
  tube(13, 17, 6, 0.05, 0.45);
  // 本体
  tube(16, 40, 7, 0.55, 1.2);
  tube(19, 31, 7, 0.1, 0.6);
  stroke(21, 4, 30, 4, "W", 2);
  // 目盛り窓
  part(() => poly([P(33, -4), P(39, -4), P(39, 3), P(33, 3)], "W"));
  for (let k = 0; k < 4; k++) {
    const u = 33.8 + ((k * 2 + turn * 0.7) % 5);
    stroke(u, -3, u, k % 2 ? 0 : 2, "K", 1);
  }
  // クリップ
  part(() => {
    const c0 = P(20, -8.5), c1 = P(35, -8.5);
    seg(c0[0], c0[1], c1[0], c1[1], 1.9, 1.5, [0.15, 0.85]);
  });
  // 先端と針
  tube(40, 45, 5.4, 0.1, 0.7);
  tube(45, 49, 3.6, 0.6, 1.2);
  const n0 = P(49, 0), n1 = P(60, 0);
  line(n0[0], n0[1], n1[0], n1[1], "K", 3);
  // ダイヤル操作の矢印
  if (f < 28) {
    const s = (f % 8) < 4 ? 0 : 1;
    const arc = bez(P(2 + s, 11), P(9 + s, 16), P(15 + s, 11), 10);
    path(arc, "K", 3);
    const end = arc[arc.length - 1];
    path([[end[0] - 3, end[1]], end, [end[0], end[1] + 3.4]], "K", 3);
  }
  // 針先の一滴
  if (f >= 28) {
    const x = n1[0], y = n1[1];
    const grow = Math.min(1, (f - 28) / 9);
    const fall = f > 40 ? (f - 40) * (f - 40) * 0.34 : 0;
    const r = 1.4 + grow * 2;
    part(() => {
      ell(x, y + r + fall, r, r, "W");
      poly([[x - r * 0.75, y + r * 0.6 + fall], [x, y - 1.2 + fall], [x + r * 0.75, y + r * 0.6 + fall]], "W");
      ell(x + r * 0.35, y + r * 1.3 + fall, r * 0.35, r * 0.35, 0.3);
    });
    if (f > 33 && f < 40) spark(x + 4.5, y - 1, f % 4 < 2 ? 2 : 1);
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
return insulin_pen_mono;
},
function(){
const walking_frame_mono = (() => {
  // 歩行器 1bit 12fps 48コマ
  const S = 71, OX = 1, OY = -1, N = 48;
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
  // 持ち上げず少し進んで止まる
  const c = f % 24;
  const ox = f < 24 ? 3 - (c < 10 ? Math.sin((c / 10) * Math.PI / 2) : 1) * 4 : f < 36 ? -1 - Math.sin(((f - 24) / 12) * Math.PI / 2) * 3 : -4 + 7 * (1 - Math.cos(((f - 36) / 12) * Math.PI)) / 2;
  const bob = c > 2 && c < 8 && f < 36 ? -1 : 0;
  const X = x => x + ox, Y = y => y + bob;
  const tube = (p, r, lo, hi) => part(() => {
    curve(p.map(q => [X(q[0]), Y(q[1])]), r, r, [lo, hi]);
  });
  const wheel = (x, y) => {
    part(() => ell(X(x), y, 5, 5.4, [0, 0.35]));
    part(() => ell(X(x), y, 2.5, 2.7, [0.5, 1.2]));
    const a = -ox * 0.7;
    line(X(x) - Math.cos(a) * 2, y - Math.sin(a) * 2, X(x) + Math.cos(a) * 2, y + Math.sin(a) * 2, "K", 2);
  };
  const foot = (x, y) => part(() => {
    poly([[X(x) - 3, y - 1], [X(x) + 3, y - 1], [X(x) + 4, y + 4], [X(x) - 4, y + 4]], (qx, qy) => qy > y + 2 ? 0.12 : qx < X(x) ? 0.6 : 0.3);
  });
  // 奥側の脚
  tube([[27, 15], [23, 50]], 2.2, 0.15, 0.55);
  tube([[52, 15], [56, 50]], 2.2, 0.15, 0.55);
  tube([[25, 36], [54, 36]], 1.8, 0.15, 0.55);
  wheel(23, 52);
  foot(56, 50);
  // 左右をつなぐ横棒
  tube([[27, 15], [17, 21]], 2.2, 0.25, 0.85);
  tube([[25, 30], [15, 40]], 2.2, 0.25, 0.85);
  tube([[52, 15], [42, 21]], 2.2, 0.25, 0.85);
  // 手前側の枠
  tube([[17, 21], [21, 15], [39, 15], [42, 21]], 2.7, 0.45, 1.3);
  tube([[17, 21], [12, 57]], 2.7, 0.3, 1.25);
  tube([[42, 21], [47, 58]], 2.7, 0.3, 1.25);
  tube([[14, 43], [45, 43]], 2.1, 0.45, 1.05);
  // 伸縮の調節穴
  for (let k = 0; k < 3; k++) {
    ell(X(13 + (2 - k) * 0.5), Y(46 + k * 3), 0.8, 0.8, "K");
    ell(X(46 - (2 - k) * 0.3), Y(47 + k * 3), 0.8, 0.8, "K");
  }
  // 握り（灰色の樹脂）
  for (const [x0, y0, x1] of [[29, 12, 42], [44, 14, 54]]) {
    part(() => {
      seg(X(x0), Y(y0), X(x1), Y(y0), 3.4, 3.4, [0.25, 0.75]);
      for (let x = x0 + 2; x < x1; x += 3) line(X(x), Y(y0 - 1.5), X(x), Y(y0 + 2.5), "K", 1, { clip: true });
    });
  }
  wheel(12, 59);
  foot(47, 58);
  // 進む線
  if (c > 1 && c < 9) {
    for (const [x, y] of [[57, 24], [59, 33], [58, 43]]) {
      line(X(x), y, X(x) + (c > 6 ? 2 : 4), y, "K", 2);
    }
  }
  // 金属の光
  const s = (f % 24) / 24;
  const gy = 19 + s * 38;
  spark(X(17 - (gy - 21) * 0.14), Y(gy), s < 0.2 || s > 0.8 ? 1 : 2);
  if (c >= 12 && c < 20) spark(X(31), Y(15), c < 14 || c > 17 ? 1 : 3);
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
return walking_frame_mono;
}
]);
