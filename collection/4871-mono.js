window.pixelBatch("4871-mono",[
function(){
const type_triangle_mono = (() => {
  // 三すくみ相性図 1bit 12fps 48コマ
  const D = 70, M = 1;
  // ---- 1bit toolkit（階調バッファ → 4x4組織ディザ、部品ごとの黒主線） ----
  const S = 156, N = 48, K = S / D, TAU = Math.PI * 2;
  const B = 0, W = 1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function layer() { return { t: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 }; }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(-1, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  const base = layer(), pool = [], ring = new Uint8Array(S * S);
  let cur = base, depth = 0;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const dev = v => (v + M + 0.5) * K;
  // 設計座標の範囲を実ピクセルで走査（端3pxは主線用に空ける）
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(3, Math.floor(dev(x0)) - 1), xb = Math.min(S - 4, Math.ceil(dev(x1)) + 1);
    const ya = Math.max(3, Math.floor(dev(y0)) - 1), yb = Math.min(S - 4, Math.ceil(dev(y1)) + 1);
    const L = cur, t = L.t;
    for (let Y = ya; Y <= yb; Y++) {
      const ly = (Y + 0.5) / K - M - 0.5;
      for (let X = xa; X <= xb; X++) {
        const v = fn((X + 0.5) / K - M - 0.5, ly, X, Y);
        if (v === null) continue;
        t[Y * S + X] = v < 0 ? 0 : v > 1 ? 1 : v;
        if (X < L.x0) L.x0 = X;
        if (X > L.x1) L.x1 = X;
        if (Y < L.y0) L.y0 = Y;
        if (Y > L.y1) L.y1 = Y;
      }
    }
  }
  const val = (c, x, y, X, Y) => typeof c === "function" ? c(x, y, X, Y) : c;
  // tone が [暗, 明] なら球の陰影
  function ell(cx, cy, rx, ry, c) {
    const ball = Array.isArray(c);
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!ball) return val(c, x, y, X, Y);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[0] + (c[1] - c[0]) * clamp((v + 0.45) / 1.35);
    });
  }
  function rect(x, y, w, h, c) {
    const a = x - 0.5, b = y - 0.5, e = x + w - 0.5, f = y + h - 0.5;
    scan(a, b, e, f, (px, py, X, Y) => px < a || px >= e || py < b || py >= f ? null : val(c, px, py, X, Y));
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    scan(a, b, e, f, (x, y, X, Y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > y) !== (v[1] > y) && x < (v[0] - u[0]) * (y - u[1]) / (v[1] - u[1]) + u[0]) inside = !inside;
      }
      return inside ? val(c, x, y, X, Y) : null;
    });
  }
  function capsule(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let u = ((x - x0) * dx + (y - y0) * dy) / L;
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const a = x - x0 - dx * u, b = y - y0 - dy * u, r = r0 + (r1 - r0) * u;
      return a * a + b * b <= r * r ? val(c, x, y, X, Y) : null;
    });
  }
  const seg = (x0, y0, x1, y1, r0, r1, c) => capsule(x0, y0, x1, y1, r0 + 0.45, r1 + 0.45, c);
  // w は実ピクセル幅
  const line = (x0, y0, x1, y1, c, w = 2) => capsule(x0, y0, x1, y1, w / 2 / K, w / 2 / K, c);
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(6, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2.5)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  // 円柱の横方向の陰影
  const cyl = (x0, x1, lo, hi) => x => {
    const u = clamp((x - x0) / (x1 - x0));
    return lo + (hi - lo) * clamp(1 - Math.abs(u - 0.3) * 1.5);
  };
  // 別レイヤーに描き、主線つきで重ねる
  function part(fn, rim = 2, edge = B) {
    const under = cur, L = pool[depth] || (pool[depth] = layer());
    wipe(L); cur = L; depth++;
    fn();
    depth--; cur = under;
    const s = L.t, d = under.t, r = Math.ceil(rim), rr = rim * rim + 0.5;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (s[i] < 0) continue;
        d[i] = s[i];
        if (!rim || (s[i - 1] >= 0 && s[i + 1] >= 0 && s[i - S] >= 0 && s[i + S] >= 0)) continue;
        for (let j = -r; j <= r; j++) for (let k = -r; k <= r; k++) {
          if (j * j + k * k > rr) continue;
          const n = i + j * S + k;
          if (s[n] < 0 && d[n] >= 0) d[n] = edge;
        }
      }
    }
    if (L.x1 >= 0) {
      under.x0 = Math.min(under.x0, L.x0); under.x1 = Math.max(under.x1, L.x1);
      under.y0 = Math.min(under.y0, L.y0); under.y1 = Math.max(under.y1, L.y1);
    }
  }
  // 四方に伸びる光（r は設計座標の腕の長さ）
  function spark(x, y, r, rim = 2) {
    part(() => {
      const q = Math.max(0.55, r * 0.26);
      poly([[x, y - r - 0.7], [x + q, y - q], [x + r + 0.7, y], [x + q, y + q], [x, y + r + 0.7], [x - q, y + q], [x - r - 0.7, y], [x - q, y - q]], W);
    }, rim);
  }
  // 粒・しずく・泡
  function bead(x, y, rx, ry, c = W, rim = 1.6) { part(() => ell(x, y, rx, ry, c), rim); }
  function present() {
    const t = base.t;
    out.fill(0); ring.fill(0);
    for (let y = base.y0; y <= base.y1; y++) {
      for (let x = base.x0; x <= base.x1; x++) {
        const i = y * S + x, v = t[i];
        if (v < 0) continue;
        out[i] = v > THR[(y & 3) * 4 + (x & 3)] ? 0xfffbffff : 0xff1a1010;
        if (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - S] >= 0 && t[i + S] >= 0) continue;
        ring[i - 1] = ring[i + 1] = ring[i - S] = ring[i + S] = 1;
        ring[i - 2] = ring[i + 2] = ring[i - 2 * S] = ring[i + 2 * S] = 1;
        ring[i - S - 1] = ring[i - S + 1] = ring[i + S - 1] = ring[i + S + 1] = 1;
      }
    }
    for (let i = 0; i < ring.length; i++) if (ring[i] && t[i] < 0) out[i] = 0xff1a1010;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f, t) {
    const act = Math.floor(f / 16), age = f % 16;
    const C = [[34, 17], [50, 47], [18, 47]];
    // 矢印（炎→葉→水→炎）
    for (let k = 0; k < 3; k++) {
      const a = C[k], b = C[(k + 1) % 3];
      const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
      const ox = mx - 34, oy = my - 37, L = Math.hypot(ox, oy);
      const qx = mx + ox / L * 15, qy = my + oy / L * 15;
      const Q = u => [(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * qx + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * qy + u * u * b[1]];
      const on = act === k, tone = on ? W : 0.45;
      part(() => {
        const p = [];
        for (let i = 0; i <= 12; i++) p.push(Q(0.22 + i * 0.038));
        for (let i = 1; i <= 12; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], on ? 2.1 : 1.6, on ? 2.1 : 1.6, tone);
        const h = Q(0.76), h0 = Q(0.66);
        const dx = h[0] - h0[0], dy = h[1] - h0[1], d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d;
        poly([[h[0] + ux * 3.4, h[1] + uy * 3.4], [h[0] - ux * 4 - uy * 6, h[1] - uy * 4 + ux * 6], [h[0] - ux * 4 + uy * 6, h[1] - uy * 4 - ux * 6]], tone);
      }, 2.5);
      if (on) { const p = Q(0.24 + (age / 16) * 0.5); spark(p[0], p[1], 3.4); }
    }
    C.forEach(([x, y], k) => {
      const hit = (act + 1) % 3 === k && age < 6;
      const win = act === k;
      const r = 12 + (win ? (age < 8 ? 1 : 0.5) : 0);
      const sx = x + (hit ? [1, -1, 1, -1, 0, 0][age] : 0);
      const bg = [[0.02, 0.4], [0.2, 0.6], [0.35, 0.72]][k];
      part(() => {
        ell(sx, y, r, r, win ? W : 0.8);
        part(() => ell(sx, y, r - 2, r - 2, bg), 1.6);
      }, 2.5);
      const fl = (f % 8 < 4) ? 1 : 0;
      part(() => {
        if (k === 0) {
          poly([[sx + fl - 1, y - 9], [sx + 2, y - 4], [sx + 5, y - 5 - fl], [sx + 6, y + 2], [sx + 3, y + 7], [sx - 3, y + 7], [sx - 6, y + 2], [sx - 4, y - 3], [sx - 3, y]], W);
          poly([[sx + 1, y - 3], [sx + 4, y + 3], [sx + 2, y + 6], [sx - 2, y + 6], [sx - 3, y + 2]], 0.5);
          ell(sx, y + 4, 1.8, 2, W);
        } else if (k === 1) {
          poly([[sx + 7, y - 7], [sx + 6, y + 1], [sx + 2, y + 5], [sx - 3, y + 5], [sx - 5, y + 2], [sx - 5, y - 2], [sx, y - 6]], (px, py) => (px - sx) + (py - y) < 0 ? 1 : 0.82);
          line(sx + 6, y - 6, sx - 4, y + 4, B, 1.8); line(sx - 4, y + 4, sx - 6, y + 7, W, 2.6);
          line(sx, y, sx, y - 3, B, 1.5); line(sx, y, sx + 3, y, B, 1.5);
          line(sx - 2, y + 2, sx - 2, y - 1, B, 1.5);
        } else {
          poly([[sx, y - 9], [sx + 3, y - 4], [sx + 6, y + 1], [sx - 6, y + 1], [sx - 3, y - 4]], W);
          ell(sx, y + 2, 6, 5.6, W);
          ell(sx + 1.2, y + 3.2, 4, 3.6, 0.7);
          line(sx - 3, y, sx - 3, y + 3, W, 2.4);
        }
      }, 2);
      if (win && age < 10) { spark(sx - 10, y - 9, 2); spark(sx + 11, y - 8, age < 5 ? 3 : 2); }
    });
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    wipe(base);
    scene(f, f / N);
    return present();
  };
})();
return type_triangle_mono;
},
function(){
const dikdik_mono = (() => {
  // ディクディク 1bit 12fps 48コマ
  const D = 74, M = 3;
  // ---- 1bit toolkit（階調バッファ → 4x4組織ディザ、部品ごとの黒主線） ----
  const S = 156, N = 48, K = S / D, TAU = Math.PI * 2;
  const B = 0, W = 1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function layer() { return { t: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 }; }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(-1, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  const base = layer(), pool = [], ring = new Uint8Array(S * S);
  let cur = base, depth = 0;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const dev = v => (v + M + 0.5) * K;
  // 設計座標の範囲を実ピクセルで走査（端3pxは主線用に空ける）
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(3, Math.floor(dev(x0)) - 1), xb = Math.min(S - 4, Math.ceil(dev(x1)) + 1);
    const ya = Math.max(3, Math.floor(dev(y0)) - 1), yb = Math.min(S - 4, Math.ceil(dev(y1)) + 1);
    const L = cur, t = L.t;
    for (let Y = ya; Y <= yb; Y++) {
      const ly = (Y + 0.5) / K - M - 0.5;
      for (let X = xa; X <= xb; X++) {
        const v = fn((X + 0.5) / K - M - 0.5, ly, X, Y);
        if (v === null) continue;
        t[Y * S + X] = v < 0 ? 0 : v > 1 ? 1 : v;
        if (X < L.x0) L.x0 = X;
        if (X > L.x1) L.x1 = X;
        if (Y < L.y0) L.y0 = Y;
        if (Y > L.y1) L.y1 = Y;
      }
    }
  }
  const val = (c, x, y, X, Y) => typeof c === "function" ? c(x, y, X, Y) : c;
  // tone が [暗, 明] なら球の陰影
  function ell(cx, cy, rx, ry, c) {
    const ball = Array.isArray(c);
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!ball) return val(c, x, y, X, Y);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[0] + (c[1] - c[0]) * clamp((v + 0.45) / 1.35);
    });
  }
  function rect(x, y, w, h, c) {
    const a = x - 0.5, b = y - 0.5, e = x + w - 0.5, f = y + h - 0.5;
    scan(a, b, e, f, (px, py, X, Y) => px < a || px >= e || py < b || py >= f ? null : val(c, px, py, X, Y));
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    scan(a, b, e, f, (x, y, X, Y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > y) !== (v[1] > y) && x < (v[0] - u[0]) * (y - u[1]) / (v[1] - u[1]) + u[0]) inside = !inside;
      }
      return inside ? val(c, x, y, X, Y) : null;
    });
  }
  function capsule(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let u = ((x - x0) * dx + (y - y0) * dy) / L;
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const a = x - x0 - dx * u, b = y - y0 - dy * u, r = r0 + (r1 - r0) * u;
      return a * a + b * b <= r * r ? val(c, x, y, X, Y) : null;
    });
  }
  const seg = (x0, y0, x1, y1, r0, r1, c) => capsule(x0, y0, x1, y1, r0 + 0.45, r1 + 0.45, c);
  // w は実ピクセル幅
  const line = (x0, y0, x1, y1, c, w = 2) => capsule(x0, y0, x1, y1, w / 2 / K, w / 2 / K, c);
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(6, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2.5)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  // 円柱の横方向の陰影
  const cyl = (x0, x1, lo, hi) => x => {
    const u = clamp((x - x0) / (x1 - x0));
    return lo + (hi - lo) * clamp(1 - Math.abs(u - 0.3) * 1.5);
  };
  // 別レイヤーに描き、主線つきで重ねる
  function part(fn, rim = 2, edge = B) {
    const under = cur, L = pool[depth] || (pool[depth] = layer());
    wipe(L); cur = L; depth++;
    fn();
    depth--; cur = under;
    const s = L.t, d = under.t, r = Math.ceil(rim), rr = rim * rim + 0.5;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (s[i] < 0) continue;
        d[i] = s[i];
        if (!rim || (s[i - 1] >= 0 && s[i + 1] >= 0 && s[i - S] >= 0 && s[i + S] >= 0)) continue;
        for (let j = -r; j <= r; j++) for (let k = -r; k <= r; k++) {
          if (j * j + k * k > rr) continue;
          const n = i + j * S + k;
          if (s[n] < 0 && d[n] >= 0) d[n] = edge;
        }
      }
    }
    if (L.x1 >= 0) {
      under.x0 = Math.min(under.x0, L.x0); under.x1 = Math.max(under.x1, L.x1);
      under.y0 = Math.min(under.y0, L.y0); under.y1 = Math.max(under.y1, L.y1);
    }
  }
  // 四方に伸びる光（r は設計座標の腕の長さ）
  function spark(x, y, r, rim = 2) {
    part(() => {
      const q = Math.max(0.55, r * 0.26);
      poly([[x, y - r - 0.7], [x + q, y - q], [x + r + 0.7, y], [x + q, y + q], [x, y + r + 0.7], [x - q, y + q], [x - r - 0.7, y], [x - q, y - q]], W);
    }, rim);
  }
  // 粒・しずく・泡
  function bead(x, y, rx, ry, c = W, rim = 1.6) { part(() => ell(x, y, rx, ry, c), rim); }
  function present() {
    const t = base.t;
    out.fill(0); ring.fill(0);
    for (let y = base.y0; y <= base.y1; y++) {
      for (let x = base.x0; x <= base.x1; x++) {
        const i = y * S + x, v = t[i];
        if (v < 0) continue;
        out[i] = v > THR[(y & 3) * 4 + (x & 3)] ? 0xfffbffff : 0xff1a1010;
        if (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - S] >= 0 && t[i + S] >= 0) continue;
        ring[i - 1] = ring[i + 1] = ring[i - S] = ring[i + S] = 1;
        ring[i - 2] = ring[i + 2] = ring[i - 2 * S] = ring[i + 2 * S] = 1;
        ring[i - S - 1] = ring[i - S + 1] = ring[i + S - 1] = ring[i + S + 1] = 1;
      }
    }
    for (let i = 0; i < ring.length; i++) if (ring[i] && t[i] < 0) out[i] = 0xff1a1010;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f, t) {
    const h = f % 24;
    const hop = h < 12 ? Math.round(Math.sin(h / 12 * Math.PI) * 5) : 0;
    const crouch = h === 12 || h === 13 || h === 23 ? 1 : 0;
    const tuck = hop > 2 ? 2 : 0;
    const wig = [0, 1, 1, 0, -1, -1][Math.floor(f / 2) % 6];
    const y0 = -hop + crouch;
    // 草地
    part(() => ell(32, 61, 24 - hop, 3, 0.4), 2);
    for (const [x, s] of [[8, -1], [56, 1], [52, -1]]) part(() => { seg(x, 61, x + s * 2, 56, 1, 0.5, 0.3); seg(x + 2, 61, x + 4, 57, 1, 0.5, 0.8); });
    const leg = (x, fx2, tone) => part(() => {
      const kx = x + (fx2 - x) * 0.3, ky = 51 + y0;
      seg(x, 44 + y0, kx, ky, 2.6, 1.4, tone);
      seg(kx, ky, fx2, 58 - hop - tuck, 1.2, 1, tone);
      seg(fx2, 59 - hop - tuck, fx2 + 1, 60 - hop - tuck, 1.6, 1.6, B);
    }, 2);
    leg(20, 17 - tuck, 0.32); leg(37, 36 + tuck, 0.32);
    part(() => ell(9, 36 + y0, 3, 4, [0.3, 0.9]), 2);
    // 胴
    part(() => {
      ell(26, 40 + y0, 17, 11.5, [0.2, 0.85]);
      ell(28, 46 + y0, 11, 4.6, 0.97);
      ell(13, 39 + y0, 3, 5, 0.97);
      for (const [x, y] of [[20, 35], [25, 34], [30, 35], [18, 40], [24, 39], [31, 40]]) line(x, y + y0, x + 1.4, y + 1 + y0, B, 1.2);
    }, 2.5);
    leg(16, 13 - tuck, 0.7); leg(33, 37 + tuck, 0.7);
    part(() => { seg(36, 39 + y0, 43, 28 + y0, 7, 5.5, 0.55); seg(39, 41 + y0, 45, 33 + y0, 2.6, 2, 0.95); }, 2.5);
    const hy = 25 + y0;
    // 耳と短い角
    part(() => { poly([[36, hy - 5], [24, hy - 14], [27, hy - 5], [34, hy + 1]], 0.45); poly([[34, hy - 4], [27, hy - 10], [29, hy - 5], [34, hy - 1]], 0.9); }, 2.5);
    for (const [x0, x1] of [[40, 37], [48, 49]]) part(() => {
      seg(x0, hy - 8, x1, hy - 17, 1.8, 0.6, 0.18);
      for (const u of [0.25, 0.55]) line(x0 + (x1 - x0) * u - 1.4, hy - 8 - 9 * u, x0 + (x1 - x0) * u + 1.4, hy - 8.6 - 9 * u, 0.9, 1.2);
    }, 2.2);
    // 顔と長い鼻先
    part(() => {
      ell(45, hy, 12, 11, [0.34, 0.92]);
      seg(51, hy + 3, 59, hy + 6 + wig, 5.2, 3, 0.8);
      seg(50, hy + 7, 58, hy + 8 + wig, 2.4, 1.6, W);
    }, 2.5);
    // 頭の房毛
    const tw = Math.round(Math.sin(t * TAU * 2) * 1.2);
    part(() => {
      part(() => seg(43, hy - 8, 41 + tw, hy - 15, 2.2, 0.5, 0.3), 1.5);
      part(() => seg(45, hy - 8, 47 + tw, hy - 14, 1.8, 0.5, 0.85), 1.5);
      part(() => seg(44, hy - 9, 44 + tw, hy - 17, 2.2, 0.5, 0.55), 1.5);
    }, 2);
    part(() => { poly([[53, hy - 7], [62, hy - 14], [61, hy - 5], [55, hy - 2]], 0.55); poly([[55, hy - 6], [60, hy - 10], [59, hy - 5], [56, hy - 4]], 0.92); }, 2.5);
    // 大きな黒い瞳
    ell(46, hy - 1, 6.2, 6.2, W);
    if (f >= 30 && f < 33) { line(42, hy - 1, 50, hy - 1, B, 2.6); line(43, hy + 0.6, 49, hy + 0.6, B, 1.4); }
    else {
      ell(46, hy - 1, 4.6, 5, B);
      ell(46, hy + 1.4, 2.6, 1.8, 0.3);
      ell(44.6, hy - 3, 1.7, 1.7, W); ell(48, hy + 1.6, 0.8, 0.8, W);
    }
    line(50, hy - 6.4, 53, hy - 7.4, B, 1.6);
    part(() => { ell(60, hy + 5 + wig, 2.5, 2.3, 0.08); ell(59.4, hy + 4.2 + wig, 0.7, 0.6, W); }, 1.8);
    line(54, hy + 9 + wig, 57, hy + 9 + wig, B, 1.6);
    for (let k = 0; k < 3; k++) line(49 + k * 1.5, hy + 6.6, 49.8 + k * 1.5, hy + 5, 0.2, 1.2);
    if (h >= 12 && h < 16) for (const s of [-1, 1]) { bead(25 + s * (16 + h - 12), 58, 1.2, 1); bead(25 + s * (18 + h - 12), 55.4, 0.8, 0.7); }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    wipe(base);
    scene(f, f / N);
    return present();
  };
})();
return dikdik_mono;
},
function(){
const hippocampus_mono = (() => {
  // 海馬獣ヒッポカンポス 1bit 12fps 48コマ
  const D = 76, M = 4;
  // ---- 1bit toolkit（階調バッファ → 4x4組織ディザ、部品ごとの黒主線） ----
  const S = 156, N = 48, K = S / D, TAU = Math.PI * 2;
  const B = 0, W = 1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function layer() { return { t: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 }; }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(-1, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  const base = layer(), pool = [], ring = new Uint8Array(S * S);
  let cur = base, depth = 0;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const dev = v => (v + M + 0.5) * K;
  // 設計座標の範囲を実ピクセルで走査（端3pxは主線用に空ける）
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(3, Math.floor(dev(x0)) - 1), xb = Math.min(S - 4, Math.ceil(dev(x1)) + 1);
    const ya = Math.max(3, Math.floor(dev(y0)) - 1), yb = Math.min(S - 4, Math.ceil(dev(y1)) + 1);
    const L = cur, t = L.t;
    for (let Y = ya; Y <= yb; Y++) {
      const ly = (Y + 0.5) / K - M - 0.5;
      for (let X = xa; X <= xb; X++) {
        const v = fn((X + 0.5) / K - M - 0.5, ly, X, Y);
        if (v === null) continue;
        t[Y * S + X] = v < 0 ? 0 : v > 1 ? 1 : v;
        if (X < L.x0) L.x0 = X;
        if (X > L.x1) L.x1 = X;
        if (Y < L.y0) L.y0 = Y;
        if (Y > L.y1) L.y1 = Y;
      }
    }
  }
  const val = (c, x, y, X, Y) => typeof c === "function" ? c(x, y, X, Y) : c;
  // tone が [暗, 明] なら球の陰影
  function ell(cx, cy, rx, ry, c) {
    const ball = Array.isArray(c);
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!ball) return val(c, x, y, X, Y);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[0] + (c[1] - c[0]) * clamp((v + 0.45) / 1.35);
    });
  }
  function rect(x, y, w, h, c) {
    const a = x - 0.5, b = y - 0.5, e = x + w - 0.5, f = y + h - 0.5;
    scan(a, b, e, f, (px, py, X, Y) => px < a || px >= e || py < b || py >= f ? null : val(c, px, py, X, Y));
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    scan(a, b, e, f, (x, y, X, Y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > y) !== (v[1] > y) && x < (v[0] - u[0]) * (y - u[1]) / (v[1] - u[1]) + u[0]) inside = !inside;
      }
      return inside ? val(c, x, y, X, Y) : null;
    });
  }
  function capsule(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let u = ((x - x0) * dx + (y - y0) * dy) / L;
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const a = x - x0 - dx * u, b = y - y0 - dy * u, r = r0 + (r1 - r0) * u;
      return a * a + b * b <= r * r ? val(c, x, y, X, Y) : null;
    });
  }
  const seg = (x0, y0, x1, y1, r0, r1, c) => capsule(x0, y0, x1, y1, r0 + 0.45, r1 + 0.45, c);
  // w は実ピクセル幅
  const line = (x0, y0, x1, y1, c, w = 2) => capsule(x0, y0, x1, y1, w / 2 / K, w / 2 / K, c);
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(6, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2.5)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  // 円柱の横方向の陰影
  const cyl = (x0, x1, lo, hi) => x => {
    const u = clamp((x - x0) / (x1 - x0));
    return lo + (hi - lo) * clamp(1 - Math.abs(u - 0.3) * 1.5);
  };
  // 別レイヤーに描き、主線つきで重ねる
  function part(fn, rim = 2, edge = B) {
    const under = cur, L = pool[depth] || (pool[depth] = layer());
    wipe(L); cur = L; depth++;
    fn();
    depth--; cur = under;
    const s = L.t, d = under.t, r = Math.ceil(rim), rr = rim * rim + 0.5;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (s[i] < 0) continue;
        d[i] = s[i];
        if (!rim || (s[i - 1] >= 0 && s[i + 1] >= 0 && s[i - S] >= 0 && s[i + S] >= 0)) continue;
        for (let j = -r; j <= r; j++) for (let k = -r; k <= r; k++) {
          if (j * j + k * k > rr) continue;
          const n = i + j * S + k;
          if (s[n] < 0 && d[n] >= 0) d[n] = edge;
        }
      }
    }
    if (L.x1 >= 0) {
      under.x0 = Math.min(under.x0, L.x0); under.x1 = Math.max(under.x1, L.x1);
      under.y0 = Math.min(under.y0, L.y0); under.y1 = Math.max(under.y1, L.y1);
    }
  }
  // 四方に伸びる光（r は設計座標の腕の長さ）
  function spark(x, y, r, rim = 2) {
    part(() => {
      const q = Math.max(0.55, r * 0.26);
      poly([[x, y - r - 0.7], [x + q, y - q], [x + r + 0.7, y], [x + q, y + q], [x, y + r + 0.7], [x - q, y + q], [x - r - 0.7, y], [x - q, y - q]], W);
    }, rim);
  }
  // 粒・しずく・泡
  function bead(x, y, rx, ry, c = W, rim = 1.6) { part(() => ell(x, y, rx, ry, c), rim); }
  function present() {
    const t = base.t;
    out.fill(0); ring.fill(0);
    for (let y = base.y0; y <= base.y1; y++) {
      for (let x = base.x0; x <= base.x1; x++) {
        const i = y * S + x, v = t[i];
        if (v < 0) continue;
        out[i] = v > THR[(y & 3) * 4 + (x & 3)] ? 0xfffbffff : 0xff1a1010;
        if (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - S] >= 0 && t[i + S] >= 0) continue;
        ring[i - 1] = ring[i + 1] = ring[i - S] = ring[i + S] = 1;
        ring[i - 2] = ring[i + 2] = ring[i - 2 * S] = ring[i + 2 * S] = 1;
        ring[i - S - 1] = ring[i - S + 1] = ring[i + S - 1] = ring[i + S + 1] = 1;
      }
    }
    for (let i = 0; i < ring.length; i++) if (ring[i] && t[i] < 0) out[i] = 0xff1a1010;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f, t) {
    const ph = t * TAU * 2;
    const bob = Math.round(Math.sin(ph) * 1.4);
    const sway = k => Math.sin(ph - k * 0.8) * 2;
    // 魚の尾
    const tail = [];
    const ctrl = [[38, 40], [32, 62], [8, 62], [10, 40]];
    for (let i = 0; i <= 30; i++) {
      const u = i / 30, v = 1 - u;
      const x = v * v * v * ctrl[0][0] + 3 * v * v * u * ctrl[1][0] + 3 * v * u * u * ctrl[2][0] + u * u * u * ctrl[3][0];
      const y = v * v * v * ctrl[0][1] + 3 * v * v * u * ctrl[1][1] + 3 * v * u * u * ctrl[2][1] + u * u * u * ctrl[3][1];
      tail.push([x + Math.sin(ph - u * 3) * u * 2, y + bob * (1 - u) + Math.cos(ph - u * 3) * u]);
    }
    const end = tail[30], w = Math.sin(ph - 3.4) * 2;
    part(() => {
      poly([[end[0] - 1, end[1] + 3], [end[0] - 7, end[1] - 4], [end[0] - 6 + w, end[1] - 17], [end[0] + 1, end[1] - 9], [end[0] + 10 + w, end[1] - 14], [end[0] + 8, end[1] - 2], [end[0] + 2, end[1] + 3]], (x, y) => y < end[1] - 9 ? 0.93 : 0.66);
      for (const [dx, dy] of [[-5 + w, -13], [8 + w, -11], [1, -8]]) line(end[0], end[1], end[0] + dx, end[1] + dy, B, 1.5);
    }, 2.5);
    part(() => {
      for (let i = 30; i >= 0; i--) {
        const r = 8.4 - i * 0.2;
        ell(tail[i][0], tail[i][1], r, r, 0.36);
      }
      for (let i = 2; i < 29; i += 3) {
        const [x, y] = tail[i], r = 8.4 - i * 0.2;
        for (let j = -1; j <= 1; j++) {
          const xx = x + j * r * 0.55, yy = y + (j === 0 ? 1 : -1);
          arc(xx, yy - 0.6, 1.9, 2, 0.1, Math.PI - 0.1, B, 1.6);
          line(xx - 0.3, yy - 0.8, xx + 0.3, yy - 0.8, 0.95, 1.8);
        }
      }
    }, 2.5);
    const kick = Math.sin(ph);
    const leg = (sx, sy, kx, ky, ex, ey, tone, hoof) => {
      part(() => { seg(sx, sy, kx, ky, 3.6, 2.4, tone); seg(kx, ky, ex, ey, 2.2, 1.8, tone); }, 2.5);
      part(() => {
        poly([[ex - 2, ey - 2], [ex + 3, ey - 1], [ex + 5, ey + 5], [ex + 1, ey + 3], [ex - 2, ey + 6], [ex - 3, ey + 1]], hoof);
        line(ex, ey, ex + 2.4, ey + 3, B, 1.2);
      }, 2);
    };
    leg(43, 37 + bob, 54, 40 + bob - kick * 2, 52 - kick * 2, 48 + bob - kick, 0.5, 0.45);
    // ひれのたてがみ
    [[48, 9], [43, 12], [38, 18], [34, 25], [31, 32]].forEach(([x, y], k) => {
      part(() => {
        poly([[x + 5, y + bob], [x - 7 + sway(k) * 0.5, y - 6 + bob + sway(k)], [x - 4, y + 1 + bob], [x - 9 + sway(k), y + 4 + bob], [x + 2, y + 9 + bob]], (px) => px < x - 2 ? 0.7 : 0.28);
        line(x + 2, y + 3 + bob, x - 5 + sway(k) * 0.5, y - 3 + bob + sway(k), W, 1.4);
        line(x + 1, y + 5 + bob, x - 6 + sway(k) * 0.7, y + 3 + bob + sway(k) * 0.5, B, 1.2);
      }, 2);
    });
    // 青白い馬の胸と首
    part(() => {
      seg(38, 39 + bob, 49, 17 + bob, 8.5, 6, 0.86);
      ell(40, 37 + bob, 9.5, 10, [0.5, 1]);
      seg(44, 35 + bob, 52, 21 + bob, 2, 1.5, W);
      seg(34, 32 + bob, 43, 16 + bob, 1.2, 1, 0.55);
      arc(40, 37 + bob, 6, 7, 0.4, 2, 0.4, 1.5);
    }, 2.5);
    part(() => { poly([[45, 12 + bob], [46, 3 + bob], [51, 10 + bob]], 0.8); line(47, 6.4 + bob, 48, 10 + bob, 0.3, 2); }, 2.2);
    part(() => {
      ell(50, 16 + bob, 8, 7, [0.6, 1]);
      seg(52, 17 + bob, 60, 24 + bob, 5.4, 3.4, 0.88);
      seg(53, 15 + bob, 60, 22 + bob, 1.8, 1, W);
      ell(60, 25 + bob, 3, 2.8, 0.66);
    }, 2.5);
    part(() => { poly([[50, 9 + bob], [43, 7 + bob + sway(0) * 0.6], [47, 13 + bob], [50, 15 + bob]], 0.6); line(49, 11 + bob, 45, 8.6 + bob + sway(0) * 0.6, B, 1.2); }, 2);
    const ey = 16.4 + bob;
    if (f >= 36 && f < 39) line(50, ey, 54, ey, B, 2.4);
    else { ell(51.8, ey, 2.2, 2.8, B); ell(51, ey - 1.2, 0.9, 0.9, W); }
    line(49, ey - 4.2, 54, ey - 3.2, B, 1.6);
    bead(61.2, 24 + bob, 0.7, 0.7, B, 0); line(58, 28 + bob, 61, 27 + bob, B, 1.6);
    leg(39, 42 + bob, 49, 48 + bob + kick * 2, 45 + kick * 2, 56 + bob + kick, 0.84, 0.7);
    // 蹴り上げる泡
    for (let k = 0; k < 9; k++) {
      const a = (f + k * 11) % 24;
      const x = [56, 60, 30, 8, 52, 58, 22, 6, 36][k] + Math.sin(a * 0.5 + k) * 1.2, y = [56, 46, 12, 18, 60, 38, 8, 9, 6][k] + 4 - a * 0.4;
      const r = k % 3 === 0 ? 2.1 : 1.3;
      part(() => arc(x, y, r, r, 0, TAU, W, 1.8), 1.4);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    wipe(base);
    scene(f, f / N);
    return present();
  };
})();
return hippocampus_mono;
},
function(){
const haramaki_mono = (() => {
  // 毛糸の腹巻き 1bit 12fps 48コマ
  const D = 76, M = 4;
  // ---- 1bit toolkit（階調バッファ → 4x4組織ディザ、部品ごとの黒主線） ----
  const S = 156, N = 48, K = S / D, TAU = Math.PI * 2;
  const B = 0, W = 1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function layer() { return { t: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 }; }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(-1, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  const base = layer(), pool = [], ring = new Uint8Array(S * S);
  let cur = base, depth = 0;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const dev = v => (v + M + 0.5) * K;
  // 設計座標の範囲を実ピクセルで走査（端3pxは主線用に空ける）
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(3, Math.floor(dev(x0)) - 1), xb = Math.min(S - 4, Math.ceil(dev(x1)) + 1);
    const ya = Math.max(3, Math.floor(dev(y0)) - 1), yb = Math.min(S - 4, Math.ceil(dev(y1)) + 1);
    const L = cur, t = L.t;
    for (let Y = ya; Y <= yb; Y++) {
      const ly = (Y + 0.5) / K - M - 0.5;
      for (let X = xa; X <= xb; X++) {
        const v = fn((X + 0.5) / K - M - 0.5, ly, X, Y);
        if (v === null) continue;
        t[Y * S + X] = v < 0 ? 0 : v > 1 ? 1 : v;
        if (X < L.x0) L.x0 = X;
        if (X > L.x1) L.x1 = X;
        if (Y < L.y0) L.y0 = Y;
        if (Y > L.y1) L.y1 = Y;
      }
    }
  }
  const val = (c, x, y, X, Y) => typeof c === "function" ? c(x, y, X, Y) : c;
  // tone が [暗, 明] なら球の陰影
  function ell(cx, cy, rx, ry, c) {
    const ball = Array.isArray(c);
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!ball) return val(c, x, y, X, Y);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[0] + (c[1] - c[0]) * clamp((v + 0.45) / 1.35);
    });
  }
  function rect(x, y, w, h, c) {
    const a = x - 0.5, b = y - 0.5, e = x + w - 0.5, f = y + h - 0.5;
    scan(a, b, e, f, (px, py, X, Y) => px < a || px >= e || py < b || py >= f ? null : val(c, px, py, X, Y));
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    scan(a, b, e, f, (x, y, X, Y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > y) !== (v[1] > y) && x < (v[0] - u[0]) * (y - u[1]) / (v[1] - u[1]) + u[0]) inside = !inside;
      }
      return inside ? val(c, x, y, X, Y) : null;
    });
  }
  function capsule(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let u = ((x - x0) * dx + (y - y0) * dy) / L;
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const a = x - x0 - dx * u, b = y - y0 - dy * u, r = r0 + (r1 - r0) * u;
      return a * a + b * b <= r * r ? val(c, x, y, X, Y) : null;
    });
  }
  const seg = (x0, y0, x1, y1, r0, r1, c) => capsule(x0, y0, x1, y1, r0 + 0.45, r1 + 0.45, c);
  // w は実ピクセル幅
  const line = (x0, y0, x1, y1, c, w = 2) => capsule(x0, y0, x1, y1, w / 2 / K, w / 2 / K, c);
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(6, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2.5)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  // 円柱の横方向の陰影
  const cyl = (x0, x1, lo, hi) => x => {
    const u = clamp((x - x0) / (x1 - x0));
    return lo + (hi - lo) * clamp(1 - Math.abs(u - 0.3) * 1.5);
  };
  // 別レイヤーに描き、主線つきで重ねる
  function part(fn, rim = 2, edge = B) {
    const under = cur, L = pool[depth] || (pool[depth] = layer());
    wipe(L); cur = L; depth++;
    fn();
    depth--; cur = under;
    const s = L.t, d = under.t, r = Math.ceil(rim), rr = rim * rim + 0.5;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (s[i] < 0) continue;
        d[i] = s[i];
        if (!rim || (s[i - 1] >= 0 && s[i + 1] >= 0 && s[i - S] >= 0 && s[i + S] >= 0)) continue;
        for (let j = -r; j <= r; j++) for (let k = -r; k <= r; k++) {
          if (j * j + k * k > rr) continue;
          const n = i + j * S + k;
          if (s[n] < 0 && d[n] >= 0) d[n] = edge;
        }
      }
    }
    if (L.x1 >= 0) {
      under.x0 = Math.min(under.x0, L.x0); under.x1 = Math.max(under.x1, L.x1);
      under.y0 = Math.min(under.y0, L.y0); under.y1 = Math.max(under.y1, L.y1);
    }
  }
  // 四方に伸びる光（r は設計座標の腕の長さ）
  function spark(x, y, r, rim = 2) {
    part(() => {
      const q = Math.max(0.55, r * 0.26);
      poly([[x, y - r - 0.7], [x + q, y - q], [x + r + 0.7, y], [x + q, y + q], [x, y + r + 0.7], [x - q, y + q], [x - r - 0.7, y], [x - q, y - q]], W);
    }, rim);
  }
  // 粒・しずく・泡
  function bead(x, y, rx, ry, c = W, rim = 1.6) { part(() => ell(x, y, rx, ry, c), rim); }
  function present() {
    const t = base.t;
    out.fill(0); ring.fill(0);
    for (let y = base.y0; y <= base.y1; y++) {
      for (let x = base.x0; x <= base.x1; x++) {
        const i = y * S + x, v = t[i];
        if (v < 0) continue;
        out[i] = v > THR[(y & 3) * 4 + (x & 3)] ? 0xfffbffff : 0xff1a1010;
        if (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - S] >= 0 && t[i + S] >= 0) continue;
        ring[i - 1] = ring[i + 1] = ring[i - S] = ring[i + S] = 1;
        ring[i - 2] = ring[i + 2] = ring[i - 2 * S] = ring[i + 2 * S] = 1;
        ring[i - S - 1] = ring[i - S + 1] = ring[i + S - 1] = ring[i + S + 1] = 1;
      }
    }
    for (let i = 0; i < ring.length; i++) if (ring[i] && t[i] < 0) out[i] = 0xff1a1010;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f, t) {
    const s = Math.sin(t * TAU * 2);
    const w = 20 + s * 3.5, hh = 17 - s * 4, cy = 39;
    const bot = Math.round(cy + hh), top = Math.round(cy - hh);
    const half = y => w - 2 + 4 * Math.sin(clamp((y - top) / (bot - top)) * Math.PI);
    // 横縞のリブ編み
    part(() => {
      scan(34 - w - 3, top, 34 + w + 3, bot + 4, (x, y) => {
        let u = (x - 34) / half(y - 2);
        const bend = 3.5 * Math.sqrt(Math.max(0, 1 - u * u)), dy = y - bend;
        if (dy < top || dy > bot || Math.abs(x - 34) > half(dy)) return null;
        u = Math.max(-1, Math.min(1, (x - 34) / half(dy)));
        const cream = Math.floor((dy - top) / (bot - top) * 6) % 2 === 1;
        const lv = u < -0.8 ? -0.14 : u < -0.3 ? 0.08 : u < 0.4 ? 0 : u < 0.75 ? -0.14 : -0.26;
        const rib = Math.asin(u) * 9;
        const knit = ((rib % 2) + 2) % 2;
        const stitch = ((dy - top + Math.abs(knit - 0.5) * 2.4) % 2.4 + 2.4) % 2.4;
        let tone = (cream ? 0.92 : 0.34) + lv;
        if (knit > 1.45) tone -= 0.3;
        else if (knit < 0.9 && stitch < 0.8) tone += cream ? -0.3 : 0.34;
        return tone;
      });
    }, 2.5);
    const hw = half(top);
    part(() => {
      ell(34, top, hw + 0.5, 6, (x) => x < 34 ? 0.72 : 0.5);
      for (let x = 34 - hw + 2; x < 34 + hw - 1; x += 2.6) {
        const u = (x - 34) / hw, q = Math.sqrt(Math.max(0, 1 - u * u));
        line(x, top - 5.6 * q, x, top + 5.6 * q, B, 1.2);
      }
      part(() => { ell(34, top, hw - 2.5, 3.8, 0.08); ell(34, top + 1.4, hw - 5, 2.2, 0.3); }, 1.6);
    }, 2.5);
    for (let x = Math.ceil(34 - hw + 2); x < 34 + hw - 1; x += 3) {
      const u = (x - 34) / half(bot);
      const b = 3.5 * Math.sqrt(Math.max(0, 1 - u * u));
      line(x, bot + b - 2.2, x, bot + b, B, 1.8);
    }
    // ハートの刺しゅう
    const my = cy + 2;
    const heart = d => {
      ell(31, my - 1, 3.6 + d, 3.4 + d, d ? W : 0.6); ell(37, my - 1, 3.6 + d, 3.4 + d, d ? W : 0.6);
      poly([[27.5 - d * 1.4, my], [40.5 + d * 1.4, my], [34, my + 8 + d * 1.4]], d ? W : 0.6);
    };
    part(() => { heart(1.4); part(() => heart(0), 1.6); ell(30.4, my - 2.2, 1.2, 1.2, W); }, 2);
    // 温もりの波
    for (let k = 0; k < 3; k++) {
      const x = 20 + k * 14, ph = (f + k * 5) % 12, p = [];
      for (let d = 0; d < 9; d++) {
        const y = top - 7 - d - ph / 3;
        if (y > 2) p.push([x + Math.sin((d + ph) * TAU / 8) * 2, y]);
      }
      if (p.length > 1) part(() => path(p, W, 3), 1.6);
    }
    if (s > 0.5) for (const d of [-1, 1]) {
      const x = 34 + d * (w + 5);
      for (const [a, b, c, e] of [[x, cy - 6, x + d * 2.4, cy - 8], [x + d, cy, x + d * 3.6, cy], [x, cy + 6, x + d * 2.4, cy + 8]]) part(() => line(a, b, c, e, W, 2.4), 1.5);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    wipe(base);
    scene(f, f / N);
    return present();
  };
})();
return haramaki_mono;
},
function(){
const brigadeiro_mono = (() => {
  // ブリガデイロ 1bit 12fps 48コマ
  const D = 70, M = 1;
  // ---- 1bit toolkit（階調バッファ → 4x4組織ディザ、部品ごとの黒主線） ----
  const S = 156, N = 48, K = S / D, TAU = Math.PI * 2;
  const B = 0, W = 1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function layer() { return { t: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 }; }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(-1, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  const base = layer(), pool = [], ring = new Uint8Array(S * S);
  let cur = base, depth = 0;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const dev = v => (v + M + 0.5) * K;
  // 設計座標の範囲を実ピクセルで走査（端3pxは主線用に空ける）
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(3, Math.floor(dev(x0)) - 1), xb = Math.min(S - 4, Math.ceil(dev(x1)) + 1);
    const ya = Math.max(3, Math.floor(dev(y0)) - 1), yb = Math.min(S - 4, Math.ceil(dev(y1)) + 1);
    const L = cur, t = L.t;
    for (let Y = ya; Y <= yb; Y++) {
      const ly = (Y + 0.5) / K - M - 0.5;
      for (let X = xa; X <= xb; X++) {
        const v = fn((X + 0.5) / K - M - 0.5, ly, X, Y);
        if (v === null) continue;
        t[Y * S + X] = v < 0 ? 0 : v > 1 ? 1 : v;
        if (X < L.x0) L.x0 = X;
        if (X > L.x1) L.x1 = X;
        if (Y < L.y0) L.y0 = Y;
        if (Y > L.y1) L.y1 = Y;
      }
    }
  }
  const val = (c, x, y, X, Y) => typeof c === "function" ? c(x, y, X, Y) : c;
  // tone が [暗, 明] なら球の陰影
  function ell(cx, cy, rx, ry, c) {
    const ball = Array.isArray(c);
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!ball) return val(c, x, y, X, Y);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[0] + (c[1] - c[0]) * clamp((v + 0.45) / 1.35);
    });
  }
  function rect(x, y, w, h, c) {
    const a = x - 0.5, b = y - 0.5, e = x + w - 0.5, f = y + h - 0.5;
    scan(a, b, e, f, (px, py, X, Y) => px < a || px >= e || py < b || py >= f ? null : val(c, px, py, X, Y));
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    scan(a, b, e, f, (x, y, X, Y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > y) !== (v[1] > y) && x < (v[0] - u[0]) * (y - u[1]) / (v[1] - u[1]) + u[0]) inside = !inside;
      }
      return inside ? val(c, x, y, X, Y) : null;
    });
  }
  function capsule(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let u = ((x - x0) * dx + (y - y0) * dy) / L;
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      const a = x - x0 - dx * u, b = y - y0 - dy * u, r = r0 + (r1 - r0) * u;
      return a * a + b * b <= r * r ? val(c, x, y, X, Y) : null;
    });
  }
  const seg = (x0, y0, x1, y1, r0, r1, c) => capsule(x0, y0, x1, y1, r0 + 0.45, r1 + 0.45, c);
  // w は実ピクセル幅
  const line = (x0, y0, x1, y1, c, w = 2) => capsule(x0, y0, x1, y1, w / 2 / K, w / 2 / K, c);
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(6, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2.5)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  // 円柱の横方向の陰影
  const cyl = (x0, x1, lo, hi) => x => {
    const u = clamp((x - x0) / (x1 - x0));
    return lo + (hi - lo) * clamp(1 - Math.abs(u - 0.3) * 1.5);
  };
  // 別レイヤーに描き、主線つきで重ねる
  function part(fn, rim = 2, edge = B) {
    const under = cur, L = pool[depth] || (pool[depth] = layer());
    wipe(L); cur = L; depth++;
    fn();
    depth--; cur = under;
    const s = L.t, d = under.t, r = Math.ceil(rim), rr = rim * rim + 0.5;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (s[i] < 0) continue;
        d[i] = s[i];
        if (!rim || (s[i - 1] >= 0 && s[i + 1] >= 0 && s[i - S] >= 0 && s[i + S] >= 0)) continue;
        for (let j = -r; j <= r; j++) for (let k = -r; k <= r; k++) {
          if (j * j + k * k > rr) continue;
          const n = i + j * S + k;
          if (s[n] < 0 && d[n] >= 0) d[n] = edge;
        }
      }
    }
    if (L.x1 >= 0) {
      under.x0 = Math.min(under.x0, L.x0); under.x1 = Math.max(under.x1, L.x1);
      under.y0 = Math.min(under.y0, L.y0); under.y1 = Math.max(under.y1, L.y1);
    }
  }
  // 四方に伸びる光（r は設計座標の腕の長さ）
  function spark(x, y, r, rim = 2) {
    part(() => {
      const q = Math.max(0.55, r * 0.26);
      poly([[x, y - r - 0.7], [x + q, y - q], [x + r + 0.7, y], [x + q, y + q], [x, y + r + 0.7], [x - q, y + q], [x - r - 0.7, y], [x - q, y - q]], W);
    }, rim);
  }
  // 粒・しずく・泡
  function bead(x, y, rx, ry, c = W, rim = 1.6) { part(() => ell(x, y, rx, ry, c), rim); }
  function present() {
    const t = base.t;
    out.fill(0); ring.fill(0);
    for (let y = base.y0; y <= base.y1; y++) {
      for (let x = base.x0; x <= base.x1; x++) {
        const i = y * S + x, v = t[i];
        if (v < 0) continue;
        out[i] = v > THR[(y & 3) * 4 + (x & 3)] ? 0xfffbffff : 0xff1a1010;
        if (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - S] >= 0 && t[i + S] >= 0) continue;
        ring[i - 1] = ring[i + 1] = ring[i - S] = ring[i + S] = 1;
        ring[i - 2] = ring[i + 2] = ring[i - 2 * S] = ring[i + 2 * S] = 1;
        ring[i - S - 1] = ring[i - S + 1] = ring[i + S - 1] = ring[i + S + 1] = 1;
      }
    }
    for (let i = 0; i < ring.length; i++) if (ring[i] && t[i] < 0) out[i] = 0xff1a1010;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f, t) {
    const balls = [[34, 25, 0], [19, 46, 1], [49, 46, 2]];
    for (const [x, y, k] of balls) {
      const a = (f - k * 8 + N) % 24;
      const hop = a < 10 ? Math.round(Math.sin(a / 10 * Math.PI) * 6) : 0;
      const sq = a === 10 || a === 11 ? 1.2 : 0;
      const cy = y - hop + sq;
      // 紙カップの奥側
      part(() => ell(x, y + 3, 14, 5, 0.4), 2.5);
      // チョコ玉と粒チョコ
      part(() => {
        ell(x, cy - 2, 11 + sq * 0.6, 11 - sq * 0.6, [0, 0.42]);
        for (let i = 0; i < 30; i++) {
          const r = Math.sqrt((i + 0.5) / 30) * 9.4, an = i * 2.4 + k;
          const sx = x + Math.cos(an) * r, sy = cy - 2 + Math.sin(an) * r;
          const tone = i % 5 === 0 ? W : i % 3 === 0 ? B : (sx - x) + (sy - cy) < 0 ? 0.9 : 0.5;
          const da = i * 1.7;
          line(sx - Math.cos(da) * 0.7, sy - Math.sin(da) * 0.7, sx + Math.cos(da) * 0.7, sy + Math.sin(da) * 0.7, tone, 2);
        }
        arc(x, cy - 2, 8.6, 8.6, 3.45, 4.25, W, 2.6);
        ell(x - 5.4, cy - 7, 1.5, 1.2, W);
      }, 2.5);
      // カップの手前側（ひだ）
      part(() => {
        const p = [[x - 14, y + 3]];
        for (let i = -14; i <= 14; i += 2) p.push([x + i, y + 3 + 3.6 * Math.sqrt(Math.max(0, 1 - i * i / 200)) + (i % 4 === 0 ? -0.9 : 0.5)]);
        p.push([x + 14.5, y + 3], [x + 10, y + 16], [x - 9.5, y + 16]);
        poly(p, (px, py) => {
          const u = (px - x) / (14 - (py - y - 3) * 0.33);
          const s = ((u * 14 % 4.6) + 4.6) % 4.6;
          const tone = px > x + 6 ? 0.6 : 0.88;
          return s < 1 ? tone - 0.55 : s < 2 ? 1 : tone;
        });
        line(x - 9, y + 14.6, x + 9.6, y + 14.6, 0.35, 1.3);
      }, 2.5);
      // 艶の光
      const gl = (f + 48 - k * 8) % 24;
      if (gl < 10) {
        const gx = x - 8 + gl * 1.5, p = [];
        for (let j = -5; j <= 1; j++) {
          const xx = gx - j * 0.6, yy = cy - 3 + j;
          if ((xx - x) * (xx - x) + (yy - cy + 2) * (yy - cy + 2) < 80) p.push([xx, yy]);
        }
        if (p.length > 1) part(() => path(p, W, 2.6), 1.2);
      }
      if (hop > 4) { spark(x + 12.6, cy - 9, 3); part(() => line(x - 7, y + 0.6, x - 5, y + 1, W, 2.4), 1.2); }
    }
    spark(9, 16, f % 24 < 12 ? 3.6 : 2.4);
    spark(58, 20, f % 24 < 12 ? 2.4 : 3.6);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    wipe(base);
    scene(f, f / N);
    return present();
  };
})();
return brigadeiro_mono;
},
function(){
const wine_rack_mono = (() => {
  const S = 156, D = 69, OX = 0, OY = 0, N = 48, TAU = Math.PI * 2, K = S / D;
  const NN = S * S, E = -1, B = -2, W = -3, M = -4;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = BM.map(v => (v + 0.5) / 64);
  const R = Math.round, sin = Math.sin, cos = Math.cos, abs = Math.abs, floor = Math.floor;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const newLayer = () => ({ p: new Float32Array(NN).fill(E), x0: S, y0: S, x1: 0, y1: 0 });
  const base = newLayer(), pool = [], cache = [];
  let cur = base, depth = 0, post = [], f = 0, ph = 0;
  const disc = r => {
    const o = [];
    for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (i * i + j * j <= r * r + 1 && (i || j)) o.push(j * S + i);
    return o;
  };
  const DISC = [[], disc(1), disc(2)];

  function fill(x0, y0, x1, y1, fn) {
    const L = cur, p = L.p;
    const xa = Math.max(3, floor((x0 + OX + 0.5) * K)), xb = Math.min(S - 4, Math.ceil((x1 + OX + 0.5) * K));
    const ya = Math.max(3, floor((y0 + OY + 0.5) * K)), yb = Math.min(S - 4, Math.ceil((y1 + OY + 0.5) * K));
    if (xb < xa || yb < ya) return;
    if (xa < L.x0) L.x0 = xa;
    if (ya < L.y0) L.y0 = ya;
    if (xb > L.x1) L.x1 = xb;
    if (yb > L.y1) L.y1 = yb;
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / K - OY - 0.5;
      for (let X = xa; X <= xb; X++) {
        const v = fn((X + 0.5) / K - OX - 0.5, y);
        if (v !== null) p[Y * S + X] = v;
      }
    }
  }
  const val = (c, x, y, a, b) => (typeof c === "function" ? c(x, y, a, b) : c);
  function rect(x, y, w, h, c) {
    const a = x - 0.5, b = y - 0.5, e = a + w, d = b + h;
    fill(a, b, e, d, (u, v) => (u >= a && u < e && v >= b && v < d ? val(c, u, v) : null));
  }
  function px(x, y, c) { rect(x, y, 1, 1, c); }
  // c: tone, function(x, y, nx, ny) or [shadow, light] for a rounded surface
  function ell(cx, cy, rx, ry, c) {
    const ax = rx + 0.25, ay = ry + 0.25, sph = Array.isArray(c);
    fill(cx - ax, cy - ay, cx + ax, cy + ay, (x, y) => {
      const nx = (x - cx) / ax, ny = (y - cy) / ay, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!sph) return val(c, x, y, nx, ny);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[0] + (c[1] - c[0]) * clamp((v + 0.35) / 1.25);
    });
  }
  function cyl(x0, w, lo, hi) {
    return x => lo + (hi - lo) * clamp(1 - abs((x - x0) / w - 0.32) / 0.68);
  }
  function poly(pts, c) {
    let a = 1e9, b = 1e9, e = -1e9, d = -1e9;
    for (const q of pts) {
      if (q[0] < a) a = q[0];
      if (q[0] > e) e = q[0];
      if (q[1] < b) b = q[1];
      if (q[1] > d) d = q[1];
    }
    fill(a, b, e, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? val(c, x, y) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, c, r1 = r0) {
    const m = Math.max(r0, r1) + 0.3, dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / l;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + t * dx - x, ey = y0 + t * dy - y, r = r0 + (r1 - r0) * t + 0.2;
      return ex * ex + ey * ey <= r * r ? val(c, x, y, t) : null;
    });
  }
  function line(x0, y0, x1, y1, c, w = 0.8) {
    seg(x0, y0, x1, y1, Math.max(0, w / 2 - 0.2), c);
  }
  // draw fn() as its own piece with a black contour ew device pixels wide
  function part(fn, ew = 2) {
    const down = cur;
    const L = pool[depth] || (pool[depth] = newLayer());
    depth++;
    cur = L;
    fn();
    cur = down;
    depth--;
    if (L.x1 < L.x0) return;
    const p = L.p, q = down.p, ds = DISC[ew];
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (p[i] === E) continue;
        q[i] = p[i];
        if (p[i - 1] === E || p[i + 1] === E || p[i - S] === E || p[i + S] === E) {
          for (let k = 0; k < ds.length; k++) {
            const j = i + ds[k];
            if (p[j] === E && q[j] !== E) q[j] = B;
          }
        }
      }
    }
    down.x0 = Math.min(down.x0, L.x0);
    down.y0 = Math.min(down.y0, L.y0);
    down.x1 = Math.max(down.x1, L.x1);
    down.y1 = Math.max(down.y1, L.y1);
    for (let y = L.y0; y <= L.y1; y++) p.fill(E, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = 0; L.y1 = 0;
  }
  function crop(x0, y0, x1, y1) {
    const p = cur.p;
    for (let Y = 0; Y < S; Y++) {
      const y = (Y + 0.5) / K - OY - 0.5;
      for (let X = 0; X < S; X++) {
        const x = (X + 0.5) / K - OX - 0.5;
        if (x < x0 - 0.5 || x > x1 + 0.5 || y < y0 - 0.5 || y > y1 + 0.5) p[Y * S + X] = E;
      }
    }
  }
  // ---- overlays drawn above the outline (device pixels) ----
  const DX = x => R((x + OX + 0.5) * K), DY = y => R((y + OY + 0.5) * K);
  function mark(x, y, c) {
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c;
  }
  function stamp(cells, core) {
    for (const [x, y] of cells) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) mark(x + i, y + j, core === WHITE ? BLACK : WHITE);
    for (const [x, y] of cells) mark(x, y, core);
  }
  function dot(x, y, r = 2) {
    post.push(() => {
      const X = DX(x), Y = DY(y), c = [];
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r) c.push([X + i, Y + j]);
      stamp(c, WHITE);
    });
  }
  function spark(x, y, r) {
    post.push(() => {
      const X = DX(x), Y = DY(y), n = R(r * 2), c = [[X, Y]];
      for (let k = 1; k <= n; k++) c.push([X - k, Y], [X + k, Y], [X, Y - k], [X, Y + k]);
      for (let k = -1; k <= 1; k += 2) c.push([X + k, Y + k], [X + k, Y - k]);
      stamp(c, WHITE);
    });
  }
  function stroke(x0, y0, x1, y1) {
    post.push(() => {
      const a = DX(x0), b = DY(y0), e = DX(x1), d = DY(y1), c = [];
      const n = Math.max(1, abs(e - a), abs(d - b));
      for (let k = 0; k <= n; k++) {
        const X = R(a + (e - a) * k / n), Y = R(b + (d - b) * k / n);
        c.push([X, Y], [X + 1, Y]);
      }
      stamp(c, BLACK);
    });
  }
  function flush() {
    const p = base.p, edge = new Uint8Array(NN), ds = DISC[2];
    for (let i = S; i < NN - S; i++) {
      if (p[i] === E || (p[i - 1] !== E && p[i + 1] !== E && p[i - S] !== E && p[i + S] !== E)) continue;
      for (let k = 0; k < ds.length; k++) if (p[i + ds[k]] === E) edge[i + ds[k]] = 1;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = p[i];
        if (v === E) out[i] = edge[i] && x > 0 && y > 0 && x < S - 1 && y < S - 1 ? BLACK : 0;
        else if (v === W) out[i] = WHITE;
        else if (v === B) out[i] = BLACK;
        else out[i] = v > THR[(y & 7) * 8 + (x & 7)] ? WHITE : BLACK;
      }
    }
    for (const fn of post) fn();
  }

  function bottle(x, y, full) {
    part(() => {
      ell(x, y, 5, 5, [0.0, 0.55]);
      ell(x, y, 2.6, 2.6, full ? [0.55, 0.95] : W);
      ell(x, y, 1, 1, B);
    });
    line(x - 3.4, y - 1.6, x - 1.4, y - 3.4, W, 0.9);
  }
  function scene() {
    const t = f < 8 ? 0 : f < 18 ? (f - 8) / 10 : f < 34 ? 1 : f < 44 ? (44 - f) / 10 : 0;
    const s = t * t * (3 - 2 * t);
    part(() => { rect(9, 56, 7, 7, cyl(9, 7, 0.2, 0.8)); rect(52, 56, 7, 7, cyl(52, 7, 0.2, 0.8)); });
    part(() => {
      rect(5, 6, 58, 52, (x, y) => (y < 8.5 || x < 7.5 ? 0.92 : x > 59 || y > 54 ? 0.45 : mod(x * 0.4 + sin(y * 0.9), 3) < 0.5 ? 0.35 : 0.75));
      rect(10, 11, 48, 42, (x, y) => (y < 13 || x < 12 ? B : 0.1));
      rect(10, 11, 48, 42, (x, y) => {
        const u = x - 26, v = y - 32;
        const a = mod(u + v + 2, 16) - 2, b = mod(u - v + 2, 16) - 2;
        const hit = m => m > -1.6 && m < 1.6;
        if (hit(a)) return a > 0.7 ? 0.95 : a < -0.8 ? B : 0.65;
        if (hit(b)) return b > 0.7 ? 0.7 : b < -0.8 ? B : 0.45;
        return null;
      });
    });
    [[34, 16, 1], [18, 16, 0], [50, 16, 0], [42, 24, 1], [18, 32, 1], [50, 32, 0], [26, 40, 0], [50, 48, 1], [18, 48, 0]].forEach(q => bottle(q[0], q[1], q[2]));
    [[8, 9], [60.5, 9], [8, 55.5], [60.5, 55.5]].forEach(q => part(() => ell(q[0], q[1], 1.4, 1.4, W), 1));
    const bx = 34 + 9 * s, by = 32 + 13 * s;
    if (s > 0) {
      ell(34, 32, 4.8, 4.8, B);
      // white halo keeps the bottle readable against the dark rack
      part(() => {
        seg(34 + 2 * s, 32 + 3 * s, bx, by, 6, W);
        seg(bx, by, bx + 7 * s, by + 10.5 * s, 3.4, W);
      });
      part(() => seg(34 + 2 * s, 32 + 3 * s, bx, by, 5, (x, y) => (x - y * 0.7 < bx - by * 0.7 - 2.5 ? 0.92 : x - y * 0.7 > bx - by * 0.7 + 2 ? 0.3 : 0.6)));
      part(() => {
        seg(bx, by, bx + 7 * s, by + 10.5 * s, 2.3, 0.6);
        line(bx + 1.5 * s - 0.6, by + 3.4 * s, bx + 5 * s - 0.6, by + 9 * s, W, 0.9);
        seg(bx + 5 * s, by + 7.5 * s, bx + 7 * s, by + 10.5 * s, 2.6, 0.15);
      });
      line(34 + 2 * s, 30 + 3 * s, bx - 2, by - 2.4, W, 1);
      part(() => seg((34 + bx) / 2 - 2.6, (32 + by) / 2 + 1.8, (34 + bx) / 2 + 2.6, (32 + by) / 2 - 1.8, 2, W));
      line((34 + bx) / 2 - 2, (32 + by) / 2 + 1.4, (34 + bx) / 2 + 2, (32 + by) / 2 - 1.4, B, 0.8);
      part(() => ell(bx + 7 * s, by + 10.5 * s, 2, 2, [0.6, 1]));
      if (f >= 18 && f < 32) spark(bx + 7 * s - 1, by + 10.5 * s - 1, f < 22 || f > 27 ? 2.5 : 4.5);
    } else {
      bottle(34, 32, 1);
    }
  }

  return function(frame = 0) {
    f = ((Math.floor(frame) % N) + N) % N;
    ph = f / N * TAU;
    if (!cache[f]) {
      base.p.fill(E);
      base.x0 = S; base.y0 = S; base.x1 = 0; base.y1 = 0;
      post = [];
      scene();
      flush();
      cache[f] = out.slice();
    } else {
      out.set(cache[f]);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wine_rack_mono;
},
function(){
const compass_plaza_mono = (() => {
  const S = 156, D = 68, OX = -1, OY = -4, N = 48, TAU = Math.PI * 2, K = S / D;
  const NN = S * S, E = -1, B = -2, W = -3, M = -4;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = BM.map(v => (v + 0.5) / 64);
  const R = Math.round, sin = Math.sin, cos = Math.cos, abs = Math.abs, floor = Math.floor;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const newLayer = () => ({ p: new Float32Array(NN).fill(E), x0: S, y0: S, x1: 0, y1: 0 });
  const base = newLayer(), pool = [], cache = [];
  let cur = base, depth = 0, post = [], f = 0, ph = 0;
  const disc = r => {
    const o = [];
    for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (i * i + j * j <= r * r + 1 && (i || j)) o.push(j * S + i);
    return o;
  };
  const DISC = [[], disc(1), disc(2)];

  function fill(x0, y0, x1, y1, fn) {
    const L = cur, p = L.p;
    const xa = Math.max(3, floor((x0 + OX + 0.5) * K)), xb = Math.min(S - 4, Math.ceil((x1 + OX + 0.5) * K));
    const ya = Math.max(3, floor((y0 + OY + 0.5) * K)), yb = Math.min(S - 4, Math.ceil((y1 + OY + 0.5) * K));
    if (xb < xa || yb < ya) return;
    if (xa < L.x0) L.x0 = xa;
    if (ya < L.y0) L.y0 = ya;
    if (xb > L.x1) L.x1 = xb;
    if (yb > L.y1) L.y1 = yb;
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / K - OY - 0.5;
      for (let X = xa; X <= xb; X++) {
        const v = fn((X + 0.5) / K - OX - 0.5, y);
        if (v !== null) p[Y * S + X] = v;
      }
    }
  }
  const val = (c, x, y, a, b) => (typeof c === "function" ? c(x, y, a, b) : c);
  function rect(x, y, w, h, c) {
    const a = x - 0.5, b = y - 0.5, e = a + w, d = b + h;
    fill(a, b, e, d, (u, v) => (u >= a && u < e && v >= b && v < d ? val(c, u, v) : null));
  }
  function px(x, y, c) { rect(x, y, 1, 1, c); }
  // c: tone, function(x, y, nx, ny) or [shadow, light] for a rounded surface
  function ell(cx, cy, rx, ry, c) {
    const ax = rx + 0.25, ay = ry + 0.25, sph = Array.isArray(c);
    fill(cx - ax, cy - ay, cx + ax, cy + ay, (x, y) => {
      const nx = (x - cx) / ax, ny = (y - cy) / ay, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!sph) return val(c, x, y, nx, ny);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[0] + (c[1] - c[0]) * clamp((v + 0.35) / 1.25);
    });
  }
  function cyl(x0, w, lo, hi) {
    return x => lo + (hi - lo) * clamp(1 - abs((x - x0) / w - 0.32) / 0.68);
  }
  function poly(pts, c) {
    let a = 1e9, b = 1e9, e = -1e9, d = -1e9;
    for (const q of pts) {
      if (q[0] < a) a = q[0];
      if (q[0] > e) e = q[0];
      if (q[1] < b) b = q[1];
      if (q[1] > d) d = q[1];
    }
    fill(a, b, e, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? val(c, x, y) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, c, r1 = r0) {
    const m = Math.max(r0, r1) + 0.3, dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / l;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + t * dx - x, ey = y0 + t * dy - y, r = r0 + (r1 - r0) * t + 0.2;
      return ex * ex + ey * ey <= r * r ? val(c, x, y, t) : null;
    });
  }
  function line(x0, y0, x1, y1, c, w = 0.8) {
    seg(x0, y0, x1, y1, Math.max(0, w / 2 - 0.2), c);
  }
  // draw fn() as its own piece with a black contour ew device pixels wide
  function part(fn, ew = 2) {
    const down = cur;
    const L = pool[depth] || (pool[depth] = newLayer());
    depth++;
    cur = L;
    fn();
    cur = down;
    depth--;
    if (L.x1 < L.x0) return;
    const p = L.p, q = down.p, ds = DISC[ew];
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (p[i] === E) continue;
        q[i] = p[i];
        if (p[i - 1] === E || p[i + 1] === E || p[i - S] === E || p[i + S] === E) {
          for (let k = 0; k < ds.length; k++) {
            const j = i + ds[k];
            if (p[j] === E && q[j] !== E) q[j] = B;
          }
        }
      }
    }
    down.x0 = Math.min(down.x0, L.x0);
    down.y0 = Math.min(down.y0, L.y0);
    down.x1 = Math.max(down.x1, L.x1);
    down.y1 = Math.max(down.y1, L.y1);
    for (let y = L.y0; y <= L.y1; y++) p.fill(E, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = 0; L.y1 = 0;
  }
  function crop(x0, y0, x1, y1) {
    const p = cur.p;
    for (let Y = 0; Y < S; Y++) {
      const y = (Y + 0.5) / K - OY - 0.5;
      for (let X = 0; X < S; X++) {
        const x = (X + 0.5) / K - OX - 0.5;
        if (x < x0 - 0.5 || x > x1 + 0.5 || y < y0 - 0.5 || y > y1 + 0.5) p[Y * S + X] = E;
      }
    }
  }
  // ---- overlays drawn above the outline (device pixels) ----
  const DX = x => R((x + OX + 0.5) * K), DY = y => R((y + OY + 0.5) * K);
  function mark(x, y, c) {
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c;
  }
  function stamp(cells, core) {
    for (const [x, y] of cells) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) mark(x + i, y + j, core === WHITE ? BLACK : WHITE);
    for (const [x, y] of cells) mark(x, y, core);
  }
  function dot(x, y, r = 2) {
    post.push(() => {
      const X = DX(x), Y = DY(y), c = [];
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r) c.push([X + i, Y + j]);
      stamp(c, WHITE);
    });
  }
  function spark(x, y, r) {
    post.push(() => {
      const X = DX(x), Y = DY(y), n = R(r * 2), c = [[X, Y]];
      for (let k = 1; k <= n; k++) c.push([X - k, Y], [X + k, Y], [X, Y - k], [X, Y + k]);
      for (let k = -1; k <= 1; k += 2) c.push([X + k, Y + k], [X + k, Y - k]);
      stamp(c, WHITE);
    });
  }
  function stroke(x0, y0, x1, y1) {
    post.push(() => {
      const a = DX(x0), b = DY(y0), e = DX(x1), d = DY(y1), c = [];
      const n = Math.max(1, abs(e - a), abs(d - b));
      for (let k = 0; k <= n; k++) {
        const X = R(a + (e - a) * k / n), Y = R(b + (d - b) * k / n);
        c.push([X, Y], [X + 1, Y]);
      }
      stamp(c, BLACK);
    });
  }
  function flush() {
    const p = base.p, edge = new Uint8Array(NN), ds = DISC[2];
    for (let i = S; i < NN - S; i++) {
      if (p[i] === E || (p[i - 1] !== E && p[i + 1] !== E && p[i - S] !== E && p[i + S] !== E)) continue;
      for (let k = 0; k < ds.length; k++) if (p[i + ds[k]] === E) edge[i + ds[k]] = 1;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = p[i];
        if (v === E) out[i] = edge[i] && x > 0 && y > 0 && x < S - 1 && y < S - 1 ? BLACK : 0;
        else if (v === W) out[i] = WHITE;
        else if (v === B) out[i] = BLACK;
        else out[i] = v > THR[(y & 7) * 8 + (x & 7)] ? WHITE : BLACK;
      }
    }
    for (const fn of post) fn();
  }

  function scene() {
    const act = floor(f / 6);
    part(() => {
      ell(34, 55, 27, 8, (x, y) => (mod(x + floor((y - 47) / 3) * 4, 11) < 0.9 || mod(y - 47, 3.4) < 0.7 ? B : x < 26 ? 0.7 : x < 46 ? 0.5 : 0.3));
    });
    part(() => {
      const t = cyl(17, 35, 0.15, 1);
      rect(17, 34, 35, 20, t);
      ell(34, 53, 17.5, 5, t);
      line(17, 43, 51, 43, B);
      line(17, 44.3, 51, 44.3, W);
      line(27, 36, 27, 42, B);
      line(42, 45, 42, 56, B);
      line(22, 46, 22, 55, B);
      [[46, 39], [32, 50], [30, 39], [47, 50], [36, 47]].forEach(q => px(q[0], q[1], B));
    });
    part(() => {
      ell(34, 31, 28, 17, cyl(6, 56, 0.1, 0.6));
      ell(34, 29, 28, 17, (x, y, nx, ny) => (nx + ny < -0.5 ? 0.97 : nx + ny > 0.6 ? 0.62 : 0.82));
    });
    part(() => {
      ell(34, 27, 25, 15, [0.3, 1]);
      ell(34, 27, 21.2, 12.5, B);
      ell(34, 27, 19.8, 11.4, W);
    });
    const tip = (k, r) => {
      const a = k * TAU / 8 - TAU / 4;
      return [34 + cos(a) * r * 20, 27 + sin(a) * r * 11.6];
    };
    for (const k of [1, 3, 5, 7, 0, 2, 4, 6]) {
      const main = k % 2 === 0;
      const hot = k === act;
      const end = tip(k, main ? 1 : 0.76);
      const a = k * TAU / 8 - TAU / 4, w = main ? 6 : 4.5;
      const left = [34 - cos(a + TAU / 4) * w, 27 - sin(a + TAU / 4) * w * 0.6];
      const right = [34 + cos(a + TAU / 4) * w, 27 + sin(a + TAU / 4) * w * 0.6];
      part(() => {
        poly([[34, 27], left, end], hot ? W : main ? 0.82 : 0.55);
        poly([[34, 27], right, end], hot ? 0.8 : main ? B : 0.2);
      }, 1);
    }
    part(() => { ell(34, 27, 4.5, 3, [0.3, 1]); ell(34, 27, 1.5, 1, B); });
    for (let k = 0; k < 16; k++) {
      const e = tip(k / 2 + 0.25, 1.17);
      ell(e[0], e[1], 0.5, 0.5, B);
    }
    const h = tip(act, act % 2 === 0 ? 1.05 : 0.8);
    spark(h[0], h[1], f % 6 > 0 && f % 6 < 5 ? 4 : 2);
  }

  return function(frame = 0) {
    f = ((Math.floor(frame) % N) + N) % N;
    ph = f / N * TAU;
    if (!cache[f]) {
      base.p.fill(E);
      base.x0 = S; base.y0 = S; base.x1 = 0; base.y1 = 0;
      post = [];
      scene();
      flush();
      cache[f] = out.slice();
    } else {
      out.set(cache[f]);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return compass_plaza_mono;
},
function(){
const hydrangea_slope_mono = (() => {
  const S = 156, D = 69, OX = 0, OY = 0, N = 48, TAU = Math.PI * 2, K = S / D;
  const NN = S * S, E = -1, B = -2, W = -3, M = -4;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = BM.map(v => (v + 0.5) / 64);
  const R = Math.round, sin = Math.sin, cos = Math.cos, abs = Math.abs, floor = Math.floor;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const newLayer = () => ({ p: new Float32Array(NN).fill(E), x0: S, y0: S, x1: 0, y1: 0 });
  const base = newLayer(), pool = [], cache = [];
  let cur = base, depth = 0, post = [], f = 0, ph = 0;
  const disc = r => {
    const o = [];
    for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (i * i + j * j <= r * r + 1 && (i || j)) o.push(j * S + i);
    return o;
  };
  const DISC = [[], disc(1), disc(2)];

  function fill(x0, y0, x1, y1, fn) {
    const L = cur, p = L.p;
    const xa = Math.max(3, floor((x0 + OX + 0.5) * K)), xb = Math.min(S - 4, Math.ceil((x1 + OX + 0.5) * K));
    const ya = Math.max(3, floor((y0 + OY + 0.5) * K)), yb = Math.min(S - 4, Math.ceil((y1 + OY + 0.5) * K));
    if (xb < xa || yb < ya) return;
    if (xa < L.x0) L.x0 = xa;
    if (ya < L.y0) L.y0 = ya;
    if (xb > L.x1) L.x1 = xb;
    if (yb > L.y1) L.y1 = yb;
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / K - OY - 0.5;
      for (let X = xa; X <= xb; X++) {
        const v = fn((X + 0.5) / K - OX - 0.5, y);
        if (v !== null) p[Y * S + X] = v;
      }
    }
  }
  const val = (c, x, y, a, b) => (typeof c === "function" ? c(x, y, a, b) : c);
  function rect(x, y, w, h, c) {
    const a = x - 0.5, b = y - 0.5, e = a + w, d = b + h;
    fill(a, b, e, d, (u, v) => (u >= a && u < e && v >= b && v < d ? val(c, u, v) : null));
  }
  function px(x, y, c) { rect(x, y, 1, 1, c); }
  // c: tone, function(x, y, nx, ny) or [shadow, light] for a rounded surface
  function ell(cx, cy, rx, ry, c) {
    const ax = rx + 0.25, ay = ry + 0.25, sph = Array.isArray(c);
    fill(cx - ax, cy - ay, cx + ax, cy + ay, (x, y) => {
      const nx = (x - cx) / ax, ny = (y - cy) / ay, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!sph) return val(c, x, y, nx, ny);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[0] + (c[1] - c[0]) * clamp((v + 0.35) / 1.25);
    });
  }
  function cyl(x0, w, lo, hi) {
    return x => lo + (hi - lo) * clamp(1 - abs((x - x0) / w - 0.32) / 0.68);
  }
  function poly(pts, c) {
    let a = 1e9, b = 1e9, e = -1e9, d = -1e9;
    for (const q of pts) {
      if (q[0] < a) a = q[0];
      if (q[0] > e) e = q[0];
      if (q[1] < b) b = q[1];
      if (q[1] > d) d = q[1];
    }
    fill(a, b, e, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? val(c, x, y) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, c, r1 = r0) {
    const m = Math.max(r0, r1) + 0.3, dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / l;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + t * dx - x, ey = y0 + t * dy - y, r = r0 + (r1 - r0) * t + 0.2;
      return ex * ex + ey * ey <= r * r ? val(c, x, y, t) : null;
    });
  }
  function line(x0, y0, x1, y1, c, w = 0.8) {
    seg(x0, y0, x1, y1, Math.max(0, w / 2 - 0.2), c);
  }
  // draw fn() as its own piece with a black contour ew device pixels wide
  function part(fn, ew = 2) {
    const down = cur;
    const L = pool[depth] || (pool[depth] = newLayer());
    depth++;
    cur = L;
    fn();
    cur = down;
    depth--;
    if (L.x1 < L.x0) return;
    const p = L.p, q = down.p, ds = DISC[ew];
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (p[i] === E) continue;
        q[i] = p[i];
        if (p[i - 1] === E || p[i + 1] === E || p[i - S] === E || p[i + S] === E) {
          for (let k = 0; k < ds.length; k++) {
            const j = i + ds[k];
            if (p[j] === E && q[j] !== E) q[j] = B;
          }
        }
      }
    }
    down.x0 = Math.min(down.x0, L.x0);
    down.y0 = Math.min(down.y0, L.y0);
    down.x1 = Math.max(down.x1, L.x1);
    down.y1 = Math.max(down.y1, L.y1);
    for (let y = L.y0; y <= L.y1; y++) p.fill(E, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = 0; L.y1 = 0;
  }
  function crop(x0, y0, x1, y1) {
    const p = cur.p;
    for (let Y = 0; Y < S; Y++) {
      const y = (Y + 0.5) / K - OY - 0.5;
      for (let X = 0; X < S; X++) {
        const x = (X + 0.5) / K - OX - 0.5;
        if (x < x0 - 0.5 || x > x1 + 0.5 || y < y0 - 0.5 || y > y1 + 0.5) p[Y * S + X] = E;
      }
    }
  }
  // ---- overlays drawn above the outline (device pixels) ----
  const DX = x => R((x + OX + 0.5) * K), DY = y => R((y + OY + 0.5) * K);
  function mark(x, y, c) {
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c;
  }
  function stamp(cells, core) {
    for (const [x, y] of cells) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) mark(x + i, y + j, core === WHITE ? BLACK : WHITE);
    for (const [x, y] of cells) mark(x, y, core);
  }
  function dot(x, y, r = 2) {
    post.push(() => {
      const X = DX(x), Y = DY(y), c = [];
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r) c.push([X + i, Y + j]);
      stamp(c, WHITE);
    });
  }
  function spark(x, y, r) {
    post.push(() => {
      const X = DX(x), Y = DY(y), n = R(r * 2), c = [[X, Y]];
      for (let k = 1; k <= n; k++) c.push([X - k, Y], [X + k, Y], [X, Y - k], [X, Y + k]);
      for (let k = -1; k <= 1; k += 2) c.push([X + k, Y + k], [X + k, Y - k]);
      stamp(c, WHITE);
    });
  }
  function stroke(x0, y0, x1, y1) {
    post.push(() => {
      const a = DX(x0), b = DY(y0), e = DX(x1), d = DY(y1), c = [];
      const n = Math.max(1, abs(e - a), abs(d - b));
      for (let k = 0; k <= n; k++) {
        const X = R(a + (e - a) * k / n), Y = R(b + (d - b) * k / n);
        c.push([X, Y], [X + 1, Y]);
      }
      stamp(c, BLACK);
    });
  }
  function flush() {
    const p = base.p, edge = new Uint8Array(NN), ds = DISC[2];
    for (let i = S; i < NN - S; i++) {
      if (p[i] === E || (p[i - 1] !== E && p[i + 1] !== E && p[i - S] !== E && p[i + S] !== E)) continue;
      for (let k = 0; k < ds.length; k++) if (p[i + ds[k]] === E) edge[i + ds[k]] = 1;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = p[i];
        if (v === E) out[i] = edge[i] && x > 0 && y > 0 && x < S - 1 && y < S - 1 ? BLACK : 0;
        else if (v === W) out[i] = WHITE;
        else if (v === B) out[i] = BLACK;
        else out[i] = v > THR[(y & 7) * 8 + (x & 7)] ? WHITE : BLACK;
      }
    }
    for (const fn of post) fn();
  }

  function floret(x, y, t) {
    part(() => {
      ell(x - 1.2, y, 1, 0.9, t);
      ell(x + 1.2, y, 1, 0.9, t);
      ell(x, y - 1.2, 0.9, 1, t);
      ell(x, y + 1.2, 0.9, 1, t);
    }, 1);
    ell(x, y, 0.45, 0.45, B);
  }
  function bloom(x, y, r, lo, seed) {
    const sw = sin(ph * 2 + seed) * 0.9;
    part(() => {
      ell(x + sw, y, r - 0.6, r * 0.85 - 0.6, [0.05, lo * 0.6]);
      for (let k = 0; k < 11; k++) {
        const a = k / 11 * TAU + seed;
        ell(x + sw + cos(a) * (r - 1.3), y + sin(a) * (r - 1.3) * 0.85, 1.5, 1.4, lo * 0.6);
      }
      for (let row = 0, j = -r + 2.2; j <= r - 2; j += 3.7, row++) {
        for (let i = -r + 2.2 + (row % 2) * 2.2; i <= r - 2; i += 4.5) {
          if (i * i + j * j > (r - 1.4) * (r - 1.4)) continue;
          floret(x + sw + i, y + j * 0.9, i + j < 0 ? W : lo);
        }
      }
    });
  }
  function leaf(x, y, d) {
    part(() => {
      poly([[x, y], [x + 5 * d, y - 3.5], [x + 10.5 * d, y], [x + 5 * d, y + 3.5]], (u, v) => (v < y ? 0.55 : 0.25));
      line(x + d, y, x + 8 * d, y, W, 0.8);
    });
  }
  function scene() {
    rect(5, 6, 58, 56, (x, y) => (y < 12 ? 0.72 : y < 17 ? 0.85 : W));
    part(() => { ell(18, 12, 8, 3, W); ell(25, 13, 6, 2.5, W); }, 1);
    rect(5, 18, 58, 11, (x, y) => (y < 18.6 ? B : y < 23 ? 0.28 : 0.45));
    for (let k = 0; k < 10; k++) {
      const x = 8 + (k * 17) % 52 + sin(ph * 2 + k), y = 20 + (k * 3) % 8;
      line(x, y, x + 2.5, y, W, 0.8);
    }
    part(() => poly([[40, 19], [46, 14], [53, 15], [58, 19]], 0.2), 1);
    part(() => {
      const bush = (x, y) => (mod(x * 1.3 + sin(y * 1.1) * 2, 5) < 1.4 && mod(y + x * 0.4, 4) < 1.6 ? 0.55 : 0.08);
      poly([[4, 34], [16, 25], [28, 26], [28, 63], [4, 63]], bush);
      poly([[63, 30], [52, 23], [40, 26], [40, 63], [63, 63]], bush);
    });
    part(() => {
      poly([[29, 25], [39, 25], [53, 63], [15, 63]], 0.6);
      let y = 25;
      for (let k = 0; k < 9; k++) {
        const h = 2 + floor(k * 0.7);
        const half = 5 + k * 1.7;
        const cx = 34 + R(sin(k * 0.8) * 1.5);
        const top = y;
        rect(cx - half, y, R(half * 2), h, (x, v) => (v < top + 0.6 ? W : v < top + 1.5 ? 0.82 : v > top + h - 1.6 ? B : mod(x * 2.3 + v * 3.1, 7) < 1 ? 0.3 : 0.62));
        if (k % 3 === 1) ell(cx - half + 1.5, y + 1.5, 2, 1.2, 0.2);
        y += h;
      }
    });
    leaf(16, 39, 1);
    leaf(53, 37, -1);
    leaf(10, 55, 1);
    leaf(59, 56, -1);
    bloom(22, 30, 5.5, 0.7, 0);
    bloom(46, 29, 5.5, 0.55, 1.5);
    bloom(12.5, 37, 8, 0.5, 2.5);
    bloom(55.5, 36, 8, 0.75, 3.5);
    bloom(19, 48, 8, 0.78, 4.5);
    bloom(50, 47, 8, 0.45, 0.7);
    bloom(11.5, 57, 7, 0.55, 5.5);
    bloom(56.5, 57, 7, 0.72, 2);
    crop(5, 6, 62, 61);
    for (let k = 0; k < 14; k++) {
      const x = 8 + (k * 23) % 53, y = 8 + ((k * 13 + f * 3) % 48);
      stroke(x, y, x - 0.8, y + 2.6);
      if (y > 50) { dot(x - 3, y + 3.5, 1); dot(x + 2, y + 3.5, 1); }
    }
  }

  return function(frame = 0) {
    f = ((Math.floor(frame) % N) + N) % N;
    ph = f / N * TAU;
    if (!cache[f]) {
      base.p.fill(E);
      base.x0 = S; base.y0 = S; base.x1 = 0; base.y1 = 0;
      post = [];
      scene();
      flush();
      cache[f] = out.slice();
    } else {
      out.set(cache[f]);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hydrangea_slope_mono;
},
function(){
const fumarole_vents_mono = (() => {
  const S = 156, D = 71, OX = 1, OY = 0, N = 48, TAU = Math.PI * 2, K = S / D;
  const NN = S * S, E = -1, B = -2, W = -3, M = -4;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = BM.map(v => (v + 0.5) / 64);
  const R = Math.round, sin = Math.sin, cos = Math.cos, abs = Math.abs, floor = Math.floor;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const newLayer = () => ({ p: new Float32Array(NN).fill(E), x0: S, y0: S, x1: 0, y1: 0 });
  const base = newLayer(), pool = [], cache = [];
  let cur = base, depth = 0, post = [], f = 0, ph = 0;
  const disc = r => {
    const o = [];
    for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (i * i + j * j <= r * r + 1 && (i || j)) o.push(j * S + i);
    return o;
  };
  const DISC = [[], disc(1), disc(2)];

  function fill(x0, y0, x1, y1, fn) {
    const L = cur, p = L.p;
    const xa = Math.max(3, floor((x0 + OX + 0.5) * K)), xb = Math.min(S - 4, Math.ceil((x1 + OX + 0.5) * K));
    const ya = Math.max(3, floor((y0 + OY + 0.5) * K)), yb = Math.min(S - 4, Math.ceil((y1 + OY + 0.5) * K));
    if (xb < xa || yb < ya) return;
    if (xa < L.x0) L.x0 = xa;
    if (ya < L.y0) L.y0 = ya;
    if (xb > L.x1) L.x1 = xb;
    if (yb > L.y1) L.y1 = yb;
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / K - OY - 0.5;
      for (let X = xa; X <= xb; X++) {
        const v = fn((X + 0.5) / K - OX - 0.5, y);
        if (v !== null) p[Y * S + X] = v;
      }
    }
  }
  const val = (c, x, y, a, b) => (typeof c === "function" ? c(x, y, a, b) : c);
  function rect(x, y, w, h, c) {
    const a = x - 0.5, b = y - 0.5, e = a + w, d = b + h;
    fill(a, b, e, d, (u, v) => (u >= a && u < e && v >= b && v < d ? val(c, u, v) : null));
  }
  function px(x, y, c) { rect(x, y, 1, 1, c); }
  // c: tone, function(x, y, nx, ny) or [shadow, light] for a rounded surface
  function ell(cx, cy, rx, ry, c) {
    const ax = rx + 0.25, ay = ry + 0.25, sph = Array.isArray(c);
    fill(cx - ax, cy - ay, cx + ax, cy + ay, (x, y) => {
      const nx = (x - cx) / ax, ny = (y - cy) / ay, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!sph) return val(c, x, y, nx, ny);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[0] + (c[1] - c[0]) * clamp((v + 0.35) / 1.25);
    });
  }
  function cyl(x0, w, lo, hi) {
    return x => lo + (hi - lo) * clamp(1 - abs((x - x0) / w - 0.32) / 0.68);
  }
  function poly(pts, c) {
    let a = 1e9, b = 1e9, e = -1e9, d = -1e9;
    for (const q of pts) {
      if (q[0] < a) a = q[0];
      if (q[0] > e) e = q[0];
      if (q[1] < b) b = q[1];
      if (q[1] > d) d = q[1];
    }
    fill(a, b, e, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? val(c, x, y) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, c, r1 = r0) {
    const m = Math.max(r0, r1) + 0.3, dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / l;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + t * dx - x, ey = y0 + t * dy - y, r = r0 + (r1 - r0) * t + 0.2;
      return ex * ex + ey * ey <= r * r ? val(c, x, y, t) : null;
    });
  }
  function line(x0, y0, x1, y1, c, w = 0.8) {
    seg(x0, y0, x1, y1, Math.max(0, w / 2 - 0.2), c);
  }
  // draw fn() as its own piece with a black contour ew device pixels wide
  function part(fn, ew = 2) {
    const down = cur;
    const L = pool[depth] || (pool[depth] = newLayer());
    depth++;
    cur = L;
    fn();
    cur = down;
    depth--;
    if (L.x1 < L.x0) return;
    const p = L.p, q = down.p, ds = DISC[ew];
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (p[i] === E) continue;
        q[i] = p[i];
        if (p[i - 1] === E || p[i + 1] === E || p[i - S] === E || p[i + S] === E) {
          for (let k = 0; k < ds.length; k++) {
            const j = i + ds[k];
            if (p[j] === E && q[j] !== E) q[j] = B;
          }
        }
      }
    }
    down.x0 = Math.min(down.x0, L.x0);
    down.y0 = Math.min(down.y0, L.y0);
    down.x1 = Math.max(down.x1, L.x1);
    down.y1 = Math.max(down.y1, L.y1);
    for (let y = L.y0; y <= L.y1; y++) p.fill(E, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = 0; L.y1 = 0;
  }
  function crop(x0, y0, x1, y1) {
    const p = cur.p;
    for (let Y = 0; Y < S; Y++) {
      const y = (Y + 0.5) / K - OY - 0.5;
      for (let X = 0; X < S; X++) {
        const x = (X + 0.5) / K - OX - 0.5;
        if (x < x0 - 0.5 || x > x1 + 0.5 || y < y0 - 0.5 || y > y1 + 0.5) p[Y * S + X] = E;
      }
    }
  }
  // ---- overlays drawn above the outline (device pixels) ----
  const DX = x => R((x + OX + 0.5) * K), DY = y => R((y + OY + 0.5) * K);
  function mark(x, y, c) {
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c;
  }
  function stamp(cells, core) {
    for (const [x, y] of cells) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) mark(x + i, y + j, core === WHITE ? BLACK : WHITE);
    for (const [x, y] of cells) mark(x, y, core);
  }
  function dot(x, y, r = 2) {
    post.push(() => {
      const X = DX(x), Y = DY(y), c = [];
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r) c.push([X + i, Y + j]);
      stamp(c, WHITE);
    });
  }
  function spark(x, y, r) {
    post.push(() => {
      const X = DX(x), Y = DY(y), n = R(r * 2), c = [[X, Y]];
      for (let k = 1; k <= n; k++) c.push([X - k, Y], [X + k, Y], [X, Y - k], [X, Y + k]);
      for (let k = -1; k <= 1; k += 2) c.push([X + k, Y + k], [X + k, Y - k]);
      stamp(c, WHITE);
    });
  }
  function stroke(x0, y0, x1, y1) {
    post.push(() => {
      const a = DX(x0), b = DY(y0), e = DX(x1), d = DY(y1), c = [];
      const n = Math.max(1, abs(e - a), abs(d - b));
      for (let k = 0; k <= n; k++) {
        const X = R(a + (e - a) * k / n), Y = R(b + (d - b) * k / n);
        c.push([X, Y], [X + 1, Y]);
      }
      stamp(c, BLACK);
    });
  }
  function flush() {
    const p = base.p, edge = new Uint8Array(NN), ds = DISC[2];
    for (let i = S; i < NN - S; i++) {
      if (p[i] === E || (p[i - 1] !== E && p[i + 1] !== E && p[i - S] !== E && p[i + S] !== E)) continue;
      for (let k = 0; k < ds.length; k++) if (p[i + ds[k]] === E) edge[i + ds[k]] = 1;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = p[i];
        if (v === E) out[i] = edge[i] && x > 0 && y > 0 && x < S - 1 && y < S - 1 ? BLACK : 0;
        else if (v === W) out[i] = WHITE;
        else if (v === B) out[i] = BLACK;
        else out[i] = v > THR[(y & 7) * 8 + (x & 7)] ? WHITE : BLACK;
      }
    }
    for (const fn of post) fn();
  }

  function plume(vx, vy, h, off, lean, amp) {
    const power = 0.85 + 0.15 * sin(ph * 2 + off);
    const puffs = [];
    for (let k = 0; k < 6; k++) {
      const t = ((f + k * 8 + off * 3) % 48) / 48;
      const fade = t > 0.7 ? 1 - (t - 0.7) * 2.6 : 1;
      puffs.push({ t, x: vx + lean * t * t + sin(t * 9 + off) * 2 * t, y: vy - t * h * power, r: (1.6 + 4.6 * t) * amp * fade });
    }
    puffs.sort((a, b) => b.t - a.t);
    part(() => {
      for (const q of puffs) {
        if (q.r > 0.8) ell(q.x, q.y, q.r, q.r * 0.9, (x, y, nx, ny) => (nx * 0.6 + ny > 0.6 ? 0.55 : nx * 0.6 + ny > 0.3 ? 0.82 : W));
      }
    });
  }
  function rock(pts, top, tone) {
    part(() => {
      poly(pts, (x, y) => (mod(x * 1.7 + y * 2.9 + sin(x) * 3, 11) < 1.4 ? tone - 0.25 : tone));
      poly(top, 0.82);
      for (let k = 0; k < pts.length; k++) ell(pts[k][0], pts[k][1] + 2, 0.7, 0.7, W);
    });
  }
  function crust(x, y, rx, ry) {
    part(() => {
      ell(x, y, rx, ry, [0.55, 1]);
      for (let k = 0; k < 7; k++) ell(x - rx + 2 + (k * 5) % (rx * 2 - 3), y + ((k * 3) % 3) - 1, 0.6, 0.5, B);
    });
    ell(x, y - 0.5, rx * 0.45, ry * 0.45, B);
  }
  function scene() {
    part(() => {
      poly([[4, 52], [9, 44], [18, 41], [30, 45], [40, 40], [52, 43], [61, 47], [64, 55], [56, 61], [38, 63], [16, 61], [5, 58]], (x, y) => (y > 57 ? 0.15 : mod(x * 7 + y * 3, 13) < 2.5 ? 0.2 : y < 48 ? 0.55 : 0.38));
    });
    rock([[6, 55], [8, 43], [13, 36], [18, 43], [21, 54]], [[8, 45], [13, 37], [15, 46]], 0.4);
    rock([[48, 54], [51, 40], [57, 35], [62, 45], [62, 55]], [[51, 43], [56, 36], [56, 48]], 0.4);
    rock([[23, 50], [27, 38], [34, 34], [42, 39], [45, 50], [34, 54]], [[27, 40], [34, 35], [35, 45], [28, 48]], 0.55);
    crust(34, 40, 8, 4);
    crust(15, 49, 7, 3.5);
    crust(52, 48, 7, 3.5);
    line(24, 56, 29, 53, B, 1.2);
    line(29, 53, 32, 57, B, 1.2);
    line(32, 57, 39, 55, B, 1.2);
    line(39, 55, 43, 59, B, 1.2);
    line(28, 57.5, 31, 58.5, W);
    line(36, 58.5, 40, 57.5, W);
    part(() => { ell(10, 57, 4, 2.5, [0.55, 1]); ell(56, 57, 5, 2.5, [0.55, 1]); ell(45, 54, 2, 1.5, W); }, 1);
    plume(15, 47, 30, 2, -3, 0.85);
    plume(52, 46, 28, 9, 3, 0.85);
    plume(34, 38, 31, 0, 2, 1.1);
  }

  return function(frame = 0) {
    f = ((Math.floor(frame) % N) + N) % N;
    ph = f / N * TAU;
    if (!cache[f]) {
      base.p.fill(E);
      base.x0 = S; base.y0 = S; base.x1 = 0; base.y1 = 0;
      post = [];
      scene();
      flush();
      cache[f] = out.slice();
    } else {
      out.set(cache[f]);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fumarole_vents_mono;
},
function(){
const udu_pot_drum_mono = (() => {
  const S = 156, D = 72, OX = -3, OY = 4, N = 48, TAU = Math.PI * 2, K = S / D;
  const NN = S * S, E = -1, B = -2, W = -3, M = -4;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = BM.map(v => (v + 0.5) / 64);
  const R = Math.round, sin = Math.sin, cos = Math.cos, abs = Math.abs, floor = Math.floor;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const newLayer = () => ({ p: new Float32Array(NN).fill(E), x0: S, y0: S, x1: 0, y1: 0 });
  const base = newLayer(), pool = [], cache = [];
  let cur = base, depth = 0, post = [], f = 0, ph = 0;
  const disc = r => {
    const o = [];
    for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (i * i + j * j <= r * r + 1 && (i || j)) o.push(j * S + i);
    return o;
  };
  const DISC = [[], disc(1), disc(2)];

  function fill(x0, y0, x1, y1, fn) {
    const L = cur, p = L.p;
    const xa = Math.max(3, floor((x0 + OX + 0.5) * K)), xb = Math.min(S - 4, Math.ceil((x1 + OX + 0.5) * K));
    const ya = Math.max(3, floor((y0 + OY + 0.5) * K)), yb = Math.min(S - 4, Math.ceil((y1 + OY + 0.5) * K));
    if (xb < xa || yb < ya) return;
    if (xa < L.x0) L.x0 = xa;
    if (ya < L.y0) L.y0 = ya;
    if (xb > L.x1) L.x1 = xb;
    if (yb > L.y1) L.y1 = yb;
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / K - OY - 0.5;
      for (let X = xa; X <= xb; X++) {
        const v = fn((X + 0.5) / K - OX - 0.5, y);
        if (v !== null) p[Y * S + X] = v;
      }
    }
  }
  const val = (c, x, y, a, b) => (typeof c === "function" ? c(x, y, a, b) : c);
  function rect(x, y, w, h, c) {
    const a = x - 0.5, b = y - 0.5, e = a + w, d = b + h;
    fill(a, b, e, d, (u, v) => (u >= a && u < e && v >= b && v < d ? val(c, u, v) : null));
  }
  function px(x, y, c) { rect(x, y, 1, 1, c); }
  // c: tone, function(x, y, nx, ny) or [shadow, light] for a rounded surface
  function ell(cx, cy, rx, ry, c) {
    const ax = rx + 0.25, ay = ry + 0.25, sph = Array.isArray(c);
    fill(cx - ax, cy - ay, cx + ax, cy + ay, (x, y) => {
      const nx = (x - cx) / ax, ny = (y - cy) / ay, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!sph) return val(c, x, y, nx, ny);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return c[0] + (c[1] - c[0]) * clamp((v + 0.35) / 1.25);
    });
  }
  function cyl(x0, w, lo, hi) {
    return x => lo + (hi - lo) * clamp(1 - abs((x - x0) / w - 0.32) / 0.68);
  }
  function poly(pts, c) {
    let a = 1e9, b = 1e9, e = -1e9, d = -1e9;
    for (const q of pts) {
      if (q[0] < a) a = q[0];
      if (q[0] > e) e = q[0];
      if (q[1] < b) b = q[1];
      if (q[1] > d) d = q[1];
    }
    fill(a, b, e, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? val(c, x, y) : null;
    });
  }
  function seg(x0, y0, x1, y1, r0, c, r1 = r0) {
    const m = Math.max(r0, r1) + 0.3, dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / l;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + t * dx - x, ey = y0 + t * dy - y, r = r0 + (r1 - r0) * t + 0.2;
      return ex * ex + ey * ey <= r * r ? val(c, x, y, t) : null;
    });
  }
  function line(x0, y0, x1, y1, c, w = 0.8) {
    seg(x0, y0, x1, y1, Math.max(0, w / 2 - 0.2), c);
  }
  // draw fn() as its own piece with a black contour ew device pixels wide
  function part(fn, ew = 2) {
    const down = cur;
    const L = pool[depth] || (pool[depth] = newLayer());
    depth++;
    cur = L;
    fn();
    cur = down;
    depth--;
    if (L.x1 < L.x0) return;
    const p = L.p, q = down.p, ds = DISC[ew];
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (p[i] === E) continue;
        q[i] = p[i];
        if (p[i - 1] === E || p[i + 1] === E || p[i - S] === E || p[i + S] === E) {
          for (let k = 0; k < ds.length; k++) {
            const j = i + ds[k];
            if (p[j] === E && q[j] !== E) q[j] = B;
          }
        }
      }
    }
    down.x0 = Math.min(down.x0, L.x0);
    down.y0 = Math.min(down.y0, L.y0);
    down.x1 = Math.max(down.x1, L.x1);
    down.y1 = Math.max(down.y1, L.y1);
    for (let y = L.y0; y <= L.y1; y++) p.fill(E, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = 0; L.y1 = 0;
  }
  function crop(x0, y0, x1, y1) {
    const p = cur.p;
    for (let Y = 0; Y < S; Y++) {
      const y = (Y + 0.5) / K - OY - 0.5;
      for (let X = 0; X < S; X++) {
        const x = (X + 0.5) / K - OX - 0.5;
        if (x < x0 - 0.5 || x > x1 + 0.5 || y < y0 - 0.5 || y > y1 + 0.5) p[Y * S + X] = E;
      }
    }
  }
  // ---- overlays drawn above the outline (device pixels) ----
  const DX = x => R((x + OX + 0.5) * K), DY = y => R((y + OY + 0.5) * K);
  function mark(x, y, c) {
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c;
  }
  function stamp(cells, core) {
    for (const [x, y] of cells) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) mark(x + i, y + j, core === WHITE ? BLACK : WHITE);
    for (const [x, y] of cells) mark(x, y, core);
  }
  function dot(x, y, r = 2) {
    post.push(() => {
      const X = DX(x), Y = DY(y), c = [];
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r) c.push([X + i, Y + j]);
      stamp(c, WHITE);
    });
  }
  function spark(x, y, r) {
    post.push(() => {
      const X = DX(x), Y = DY(y), n = R(r * 2), c = [[X, Y]];
      for (let k = 1; k <= n; k++) c.push([X - k, Y], [X + k, Y], [X, Y - k], [X, Y + k]);
      for (let k = -1; k <= 1; k += 2) c.push([X + k, Y + k], [X + k, Y - k]);
      stamp(c, WHITE);
    });
  }
  function stroke(x0, y0, x1, y1) {
    post.push(() => {
      const a = DX(x0), b = DY(y0), e = DX(x1), d = DY(y1), c = [];
      const n = Math.max(1, abs(e - a), abs(d - b));
      for (let k = 0; k <= n; k++) {
        const X = R(a + (e - a) * k / n), Y = R(b + (d - b) * k / n);
        c.push([X, Y], [X + 1, Y]);
      }
      stamp(c, BLACK);
    });
  }
  function flush() {
    const p = base.p, edge = new Uint8Array(NN), ds = DISC[2];
    for (let i = S; i < NN - S; i++) {
      if (p[i] === E || (p[i - 1] !== E && p[i + 1] !== E && p[i - S] !== E && p[i + S] !== E)) continue;
      for (let k = 0; k < ds.length; k++) if (p[i + ds[k]] === E) edge[i + ds[k]] = 1;
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = p[i];
        if (v === E) out[i] = edge[i] && x > 0 && y > 0 && x < S - 1 && y < S - 1 ? BLACK : 0;
        else if (v === W) out[i] = WHITE;
        else if (v === B) out[i] = BLACK;
        else out[i] = v > THR[(y & 7) * 8 + (x & 7)] ? WHITE : BLACK;
      }
    }
    for (const fn of post) fn();
  }

  function scene() {
    const t = f % 24;
    const lift = [1, 1, 1, 1, 1, 0.7, 0.3, 0, 0, 0, 0, 0.3, 0.6, 0.9, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1][t];
    part(() => ell(30, 57, 14, 4, [0.1, 0.5]));
    const clay = (x, y) => (mod(x * 3.7 + y * 5.3 + sin(x * y * 0.1) * 4, 17) < 1.2 ? 0.2 : null);
    part(() => {
      ell(29, 39, 21, 19, [0.08, 0.85]);
      ell(29, 39, 20, 18, clay);
      for (let x = 9; x <= 48; x += 1) {
        const dy = sin((x - 29) / 20 * 1.2 + 1.57) * 4;
        const dy2 = sin((x + 1 - 29) / 20 * 1.2 + 1.57) * 4;
        line(x, 44 + dy, x + 1, 44 + dy2, B, 1);
        line(x, 45.2 + dy, x + 1, 45.2 + dy2, W, 0.9);
        if (x % 4 < 2) px(x, 49 + dy, B);
      }
    });
    part(() => poly([[22, 23], [24, 17], [34, 17], [36, 23]], cyl(22, 14, 0.15, 0.9)));
    part(() => {
      ell(29, 16, 9, 4, [0.4, 1]);
      ell(29, 16, 6, 2.3, B);
      line(26, 17.5, 32, 17.5, 0.35);
    });
    line(17, 34, 17, 29, W, 2);
    line(18, 27, 20, 25, W, 1.2);
    part(() => {
      ell(40, 36, 7.5, 8, [0.6, 1]);
      ell(40, 36.5, 5.5, 6, 0.2);
      ell(40.5, 37, 4, 4.5, B);
    });
    const hx = 43 + lift * 10, hy = 36 - lift * 3;
    const skin = (x, y) => (x - hx + y - hy > 6 ? 0.65 : 0.9);
    part(() => {
      seg(hx + 3, hy + 4, 60, 49, 4, 0.75, 3.5);
      seg(hx + 6, hy + 5, hx + 9, hy + 6, 3, 0.9);
    });
    part(() => {
      seg(57, 46, 64, 53, 4.6, (x, y) => (y - x < -12 ? 0.55 : y - x > -9 ? 0.15 : 0.32));
      seg(55, 47, 59, 43, 1.2, W);
    });
    part(() => ell(hx + 2, hy + 2, 6.5, 6.5, skin));
    for (let k = 0; k < 4; k++) {
      part(() => seg(hx + 1, hy - 3 + k * 3.3, hx - 5 + (k === 0 || k === 3 ? 2 : 0), hy - 4 + k * 3.3, 1.6, k === 0 ? W : 0.9));
    }
    part(() => seg(hx + 3, hy - 3, hx - 1, hy - 8, 1.7, 0.9));
    if (t >= 8 && t < 22) {
      const u = (t - 8) / 14;
      for (let ring = 0; ring < 2; ring++) {
        const v = u - ring * 0.22;
        if (v < 0) continue;
        const rx = 7 + v * 16, ry = 3 + v * 4, cy = 14 - v * 6;
        for (let k = 0; k < 40; k++) {
          const a = k / 40 * TAU, b = (k + 1) / 40 * TAU;
          if (sin(a) > 0.55 || (v > 0.55 && k % 4 > 1)) continue;
          stroke(29 + cos(a) * rx, cy + sin(a) * ry, 29 + cos(b) * rx, cy + sin(b) * ry);
        }
      }
    } else {
      spark(13, 24, t < 4 ? 2.5 : 1.2);
    }
  }

  return function(frame = 0) {
    f = ((Math.floor(frame) % N) + N) % N;
    ph = f / N * TAU;
    if (!cache[f]) {
      base.p.fill(E);
      base.x0 = S; base.y0 = S; base.x1 = 0; base.y1 = 0;
      post = [];
      scene();
      flush();
      cache[f] = out.slice();
    } else {
      out.set(cache[f]);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return udu_pot_drum_mono;
}
]);
