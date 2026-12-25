window.pixelBatch("4851-mono",[
function(){
const kantele_mono = (() => {
  // カンテレ 1bit 12fps 48コマ
  const D = 68, M = 0;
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
    const beat = Math.floor(f / 12), age = f % 12;
    const which = [2, 5, 1, 4][beat];
    // 白木の胴（側板と木目）
    part(() => {
      poly([[5, 27], [10, 23], [58, 8], [63, 13], [59, 48], [52, 53], [46, 52], [7, 38]], (x, y) => {
        if (y < 25 - (x - 10) * 0.31) return 1;
        if (x > 57) return 0.34;
        const g = (y + Math.sin(x / 7) * 1.6 + 40) % 5.6;
        if (g < 0.55 && x > 14) return 0.42;
        return y > 40 + (x - 30) * 0.2 ? 0.66 : 0.92;
      });
      path([[7, 38], [46, 52], [52, 53], [59, 48]], B, 3);
      path([[8, 35.6], [46, 49.4], [56, 46]], B, 1.5);
      path([[10, 25], [57, 10.6]], 0.3, 1.5);
    }, 2.5);
    // 花形の響き穴
    for (let k = 0; k < 6; k++) bead(45 + 4 * Math.cos(k * TAU / 6), 40 + 4 * Math.sin(k * TAU / 6), 1.7, 1.7, B, 1);
    ell(45, 40, 2.4, 2.4, 0.2);
    ell(45, 40, 1.1, 1.1, W);
    part(() => { seg(12, 26, 13, 39, 1.5, 1.5, cyl(10.5, 14.5, 0.25, 1)); });
    // 放射状の金属弦と糸巻き
    for (let k = 0; k < 7; k++) {
      const y0 = 27 + k * 1.8, x1 = 53 + (k > 4 ? -1 : 1), y1 = 14 + k * 5.6;
      const amp = k === which ? [2, -2, 1.6, -1.6, 1, -1, 1, -1, 0, 0, 0, 0][age] : 0;
      const p = [];
      for (let i = 0; i <= 16; i++) { const u = i / 16; p.push([13 + (x1 - 13) * u, y0 + (y1 - y0) * u + amp * Math.sin(u * Math.PI)]); }
      if (amp) { path(p, B, 4.6); path(p, W, 2); }
      else path(p, B, 1.5);
      part(() => ell(x1 + 2, y1, 1.9, 1.9, [0.2, 1]), 2);
      ell(x1 + 2, y1, 0.5, 0.5, B);
      bead(13, y0, 0.55, 0.55, B, 0);
    }
    // 弦をはじく指と青い袖
    const dip = age < 2 ? -2 : age < 4 ? -1 : 0;
    const hx = [30, 36, 28, 34][beat];
    part(() => seg(hx + 9, 58, hx + 13, 60, 4, 4, 0.22));
    part(() => seg(hx + 7, 56, hx + 10, 58, 3.6, 3.6, 0.95));
    part(() => {
      ell(hx + 4, 53 + dip, 6, 4.5, [0.55, 1]);
      seg(hx + 2, 52 + dip, hx - 2, 45 + dip, 2.1, 1.3, 0.93);
      part(() => seg(hx + 6, 51 + dip, hx + 4, 46 + dip, 1.7, 1.2, 0.72), 1.6);
      line(hx - 2.6, 44.6 + dip, hx - 1.4, 46.4 + dip, B, 1.5);
      arc(hx + 4, 53 + dip, 3.6, 2.6, 0.2, 1.9, 0.3, 1.5);
    });
    // 冷たい光の粒
    const sy = 27 + which * 1.8 + (14 + which * 5.6 - 27 - which * 1.8) * 0.45;
    for (let k = 0; k < 6; k++) {
      const a = k * 1.9 + beat, d = 3 + age * 1.3;
      const x = 31 + Math.cos(a) * d * 1.3, y = sy + Math.sin(a) * d * 0.6 - age * 0.9;
      if (age < 4 && k < 3) spark(x, y, 1.8);
      else if (age < 10) bead(x, y, 0.8, 1.1);
    }
    spark(9, 13 + (beat % 2), age < 6 ? 3.6 : 2.6);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    wipe(base);
    scene(f, f / N);
    return present();
  };
})();
return kantele_mono;
},
function(){
const pata_pata_boards_mono = (() => {
  // ぱたぱた板返し 1bit 12fps 48コマ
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
    const half = Math.floor(f / 24);
    const boards = [];
    for (let i = 0; i < 5; i++) {
      const age = (f % 24) - i * 3 - 2;
      const p = Math.max(0, Math.min(1, age / 9));
      const side = (half + (p >= 0.5 ? 1 : 0)) % 2;
      const h = Math.max(3, Math.round(10 * Math.abs(Math.cos(Math.PI * p))));
      const sw = Math.round(5 * Math.sin(Math.PI * p));
      const x = 18 + (i % 2) * 2 + sw + Math.round(Math.sin(t * TAU + i * 0.9) * 1.2);
      boards.push({ x, cy: 10 + i * 11.6, h, side, i, p });
    }
    // 布帯
    for (let i = 0; i < 4; i++) {
      const a = boards[i], b = boards[i + 1];
      for (const [o, tone] of [[3, 0.95], [13, 0.3], [24, 0.95]]) {
        part(() => {
          seg(a.x + o, a.cy, b.x + o, b.cy, 1.5, 1.5, tone);
          line(a.x + o - 0.7, a.cy, b.x + o - 0.7, b.cy, tone > 0.5 ? 0.55 : 0.8, 1.2);
        });
      }
    }
    // 色紙を貼った木札（色ごとに違う模様）
    const paper = [0.3, 0.96, 0.55, 0.8, 0.16];
    for (const b of boards) {
      const y = Math.round(b.cy - b.h / 2);
      const c = (b.i + b.side * 2) % 5, tone = paper[c];
      part(() => {
        rect(b.x, y, 30, b.h, (x, py) => py < y + 0.6 ? 0.95 : py > y + b.h - 1.6 ? 0.25 : 0.6);
        if (b.h > 3) {
          rect(b.x + 2, y + 1, 26, b.h - 2, tone);
          path([[b.x + 1.6, y + 0.6], [b.x + 27.6, y + 0.6], [b.x + 27.6, y + b.h - 1.6], [b.x + 1.6, y + b.h - 1.6], [b.x + 1.6, y + 0.6]], B, 1.5);
        }
        if (b.h > 6) {
          const mx = b.x + 14.5, my = y + b.h / 2 - 0.5, ink = tone > 0.6 ? B : W;
          if (c === 0) { bead(mx, my, 3.6, b.h / 3.2, W, 1.2); ell(mx, my, 1.3, 1.3, B); }
          else if (c === 1) { poly([[mx, my - 4.2], [mx + 5.4, my], [mx, my + 4.2], [mx - 5.4, my]], B); ell(mx, my, 1.4, 1.4, W); }
          else if (c === 2) { for (let k = 0; k < 5; k++) ell(mx + Math.cos(k * TAU / 5) * 2.6, my + Math.sin(k * TAU / 5) * 2.4, 1.6, 1.6, W); ell(mx, my, 1.4, 1.4, B); }
          else if (c === 3) { poly([[mx, my - 4], [mx + 4.6, my + 3], [mx - 4.6, my + 3]], B); ell(mx, my + 0.8, 1.1, 1.1, W); }
          else { arc(mx, my, 3.6, 3.2, 0, TAU, W, 3); ell(mx, my, 1.1, 1.1, W); }
          for (const o of [5.5, 23]) ell(b.x + o, my, 1.1, 1.1, ink);
          line(b.x + 3, y + 1.6, b.x + 8, y + 1.6, W, 2);
        }
      }, 2.5);
      if (b.p > 0.3 && b.p < 0.75) {
        spark(b.x + 34.5, b.cy - 3, 2.4);
        part(() => line(b.x - 5, b.cy - 2, b.x - 3, b.cy, W, 3));
      }
    }
    // 上の札をつまむ指
    const top = boards[0], lift = (f % 24) < 6 ? -1 : 0;
    part(() => {
      seg(top.x - 9, 12 + lift, top.x, 12 + lift, 2.1, 1.6, 0.7);
      part(() => {
        seg(top.x - 8, 5 + lift, top.x - 2, 8 + lift, 2.5, 2.3, 0.94);
        seg(top.x - 2, 8 + lift, top.x + 2, 9 + lift, 2.1, 1.5, 0.94);
      }, 1.6);
      line(top.x + 1, 8.4 + lift, top.x + 2.6, 9 + lift, 0.3, 1.5);
      part(() => seg(top.x - 11, 7 + lift, top.x - 9, 9 + lift, 3.2, 3.2, 0.25), 1.6);
    });
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    wipe(base);
    scene(f, f / N);
    return present();
  };
})();
return pata_pata_boards_mono;
},
function(){
const airstair_truck_mono = (() => {
  // 空港のタラップ車 1bit 12fps 48コマ
  const D = 76, M = 2;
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
    const lift = Math.round(5 - 5 * Math.cos(t * TAU));
    const top = 22 - lift;
    const stair = x => 45 + (top - 45) * (x - 17) / 41;
    // 油圧支柱
    part(() => {
      seg(42, 52, 44, stair(44) + 3, 2.3, 2.3, cyl(40, 46, 0.1, 0.55));
      line(43.4, 51, 45.2, stair(45) + 3, W, 3);
    });
    // 階段の側板と踏み段
    part(() => {
      poly([[15, 46], [57, top + 1], [66, top + 1], [66, top + 6], [58, top + 7], [22, 52], [15, 52]], (x, y) => y > stair(x) + 4.4 ? 0.62 : 0.97);
      for (let k = 0; k < 8; k++) {
        const x = 19 + k * 5, y = Math.round(stair(x));
        rect(x, y - 1.4, 5, 1.2, W);
        rect(x, y - 0.2, 5, 2.4, B);
        rect(x, y + 2.2, 5, 0.8, 0.5);
      }
      line(18, stair(18) + 5, 57, stair(57) + 5, B, 2.5);
      rect(58, top + 2.6, 8, 1.6, 0.25);
    });
    // 手すり
    part(() => {
      for (let x = 18; x <= 58; x += 10) seg(x, stair(x), x, stair(x) - 9, 0.5, 0.5, 0.9);
      seg(17, stair(17) - 9, 58, top - 9, 1, 1, W);
      seg(58, top - 9, 65, top - 9, 1, 1, W);
      seg(65, top - 9, 65, top, 0.6, 0.6, 0.9);
      line(17, stair(17) - 4.5, 58, top - 4.5, 0.75, 2);
    }, 2);
    // 車体
    part(() => {
      rect(6, 49, 55, 11, (x, y) => y < 50 ? 1 : y >= 57 ? 0.5 : 0.93);
      rect(6, 54.6, 55, 2.2, 0.18);
      rect(19, 50.5, 0.8, 3.6, B); rect(36, 50.5, 0.8, 3.6, B);
      rect(23, 51.4, 4, 0.9, B); rect(40, 51.4, 4, 0.9, B);
      rect(57.6, 50.6, 3, 3, B);
      ell(59, 52, 0.8, 0.8, W);
    }, 2.5);
    // 運転席
    part(() => {
      poly([[5, 42], [9, 36], [20, 36], [21, 60], [4, 60], [4, 46]], (x, y) => y > 55 ? 0.55 : x > 18 ? 0.72 : 0.96);
      part(() => {
        poly([[7, 44], [10, 39], [17, 39], [17, 47], [7, 47]], (x, y) => x + y < 54 ? 0.62 : 0.16);
        line(9, 44.5, 13, 40.5, W, 2);
        line(11.6, 45.6, 15, 42, W, 1.3);
      }, 2);
      line(18.6, 48, 18.6, 56, B, 1.5);
      rect(14, 49, 3, 1.2, B);
      ell(5.6, 53.4, 1.7, 1.7, B); ell(5.6, 53.4, 0.9, 0.9, W);
    }, 2.5);
    // 黄色い回転灯
    const on = Math.floor(f / 4) % 3;
    part(() => rect(11, 34, 7, 2.2, 0.15));
    part(() => {
      ell(14, 33, 3, 3.4, [0.5, 1]);
      rect(10, 33.6, 8, 3, 0.15);
      rect(12.6 + on * 1.1, 30.6, 1.2, 3, W);
    });
    if (on === 0) for (const s of [-1, 1]) part(() => { line(14 + s * 5.4, 31.6, 14 + s * 9, 30, W, 3); line(14 + s * 5.4, 34, 14 + s * 9, 35, W, 3); });
    if (on === 1) { spark(14, 25, 2.6); for (const s of [-1, 1]) part(() => line(14 + s * 4, 28.6, 14 + s * 6.6, 26, W, 3)); }
    if (on === 2) for (const s of [-1, 1]) part(() => { line(14 + s * 5, 30, 14 + s * 7.4, 28.4, W, 3); line(14 + s * 5.6, 33, 14 + s * 8.4, 33, W, 3); });
    // 車輪
    for (const wx of [14, 49]) {
      part(() => {
        ell(wx, 61, 6, 6, B);
        arc(wx, 61, 4.7, 4.7, 3.4, 4.9, 0.7, 2);
        ell(wx, 61, 3, 3, [0.4, 1]);
        for (let k = 0; k < 3; k++) {
          const a = t * TAU + k * TAU / 3;
          bead(wx + Math.cos(a) * 1.6, 61 + Math.sin(a) * 1.6, 0.6, 0.6, B, 0);
        }
      }, 2.5);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    wipe(base);
    scene(f, f / N);
    return present();
  };
})();
return airstair_truck_mono;
},
function(){
const photo_studio_retro_mono = (() => {
  // 町の写真館 1bit 12fps 48コマ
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
    const flash = (f >= 10 && f < 16) ? f - 10 : (f >= 34 && f < 38) ? f - 34 + 2 : -1;
    part(() => {
      rect(43, 8, 6, 12, (x, y) => (Math.floor(y / 2) % 2 && x < 47) ? 0.3 : x >= 47 ? 0.2 : 0.55);
      rect(42, 7, 8, 2.6, 0.9);
    });
    // 淡い下見板の外壁
    part(() => {
      rect(10, 27, 48, 34, (x, y) => (y % 4 < 0.6) ? 0.4 : x > 54 ? 0.55 : 0.84);
      rect(10, 27, 48, 3.4, 0.32);
      rect(10, 27, 3, 34, W); rect(55, 27, 3, 34, 0.93);
      line(12.6, 30, 12.6, 61, B, 1.5); line(54.6, 30, 54.6, 61, B, 1.5);
    }, 2.5);
    // 三角屋根
    part(() => {
      poly([[34, 3.6], [63, 28], [5, 28]], (x, y) => {
        const row = Math.floor(y / 4), u = (x + (row % 2) * 3 + 60) % 6;
        if (y % 4 < 0.8 || u < 0.6) return B;
        return x < 34 ? (y % 4 < 2 ? 0.7 : 0.45) : (y % 4 < 2 ? 0.4 : 0.22);
      });
      path([[5, 27], [34, 3.6], [63, 27]], B, 6);
      path([[6, 26.6], [34, 3.8], [62, 26.6]], W, 2.4);
      rect(5, 26.6, 59, 3, 0.95);
      rect(5, 29, 59, 0.9, 0.3);
    }, 2.5);
    // 丸窓のカメラ看板
    part(() => {
      ell(34, 19, 7.4, 7.4, W);
      part(() => ell(34, 19.4, 5.4, 5.4, 0.62), 1.6);
      part(() => { rect(30, 17.6, 9, 5.4, B); rect(32, 16, 4, 2, B); }, 0);
      ell(34.2, 20.2, 2, 2, W); ell(34.2, 20.2, 1, 1, B);
      ell(37.4, 18.8, 0.7, 0.7, W);
    }, 2);
    // 飾り窓と額写真
    part(() => {
      rect(14, 34, 25, 22, 0.3);
      rect(15, 35, 23, 20, 0.95);
      part(() => rect(16.4, 36.4, 20.4, 17.4, flash >= 0 && flash < 3 ? W : flash >= 3 ? 0.66 : (x, y) => x + y < 66 ? 0.3 : 0.14), 1.6);
      for (const [x, y, w, h, c] of [[17, 40, 9, 11, 0.3], [28, 38, 8, 9, 0.55]]) {
        part(() => {
          rect(x, y, w, h, W);
          path([[x + 0.6, y + 0.6], [x + w - 1.6, y + 0.6], [x + w - 1.6, y + h - 1.6], [x + 0.6, y + h - 1.6], [x + 0.6, y + 0.6]], 0.45, 1.5);
          const m = x + Math.floor(w / 2);
          ell(m, y + 3.8, 2.3, 2.3, B); ell(m, y + 4.8, 1.4, 1.5, 0.95);
          ell(m, y + h - 2, 2.8, 2.6, c);
          rect(x + 1, y + h - 1.4, w - 2, 1, W);
          bead(m - 0.7, y + 4.6, 0.3, 0.3, B, 0); bead(m + 0.8, y + 4.6, 0.3, 0.3, B, 0);
        }, 1.8);
      }
      line(29, 52.4, 34, 48.4, W, 1.5);
    }, 2.5);
    // 扉
    part(() => {
      rect(43, 39, 11, 22, 0.28);
      rect(44.4, 40.4, 8.2, 19.6, cyl(43, 55, 0.3, 0.55));
      part(() => { rect(45.2, 42, 6.6, 8, 0.82); line(46, 48, 50.4, 43, W, 2.4); line(48.5, 42, 48.5, 50, B, 1.3); }, 1.6);
      part(() => rect(45.2, 52.4, 6.6, 6, 0.42), 1.4);
      ell(45.8, 51, 1, 1, W);
    }, 2.5);
    // ひさし
    for (let i = 0; i < 4; i++) {
      part(() => {
        poly([[41 + i * 4, 33], [45 + i * 4, 33], [45.5 + i * 4, 38], [40.5 + i * 4, 38]], i % 2 ? W : 0.3);
        ell(43 + i * 4, 37.8, 2.3, 1.7, i % 2 ? W : 0.3);
      }, 1.8);
    }
    part(() => { rect(12, 57, 28, 3, 0.9); rect(12, 59, 28, 1, 0.5); });
    part(() => { rect(8, 61, 52, 2.4, (x, y) => y < 62 ? 0.85 : 0.4); });
    for (const bx of [14, 19, 34]) {
      part(() => ell(bx, 56.4, 3, 2.6, [0.08, 0.6]), 1.8);
      bead(bx, 55, 1, 1, W, 1.2);
    }
    if (flash >= 0) {
      if (flash < 4) spark(27, 45, 11 - flash * 1.6, 3);
      if (flash < 3) for (const [a, b] of [[-1, -1], [1, 1], [1, -1], [-1, 1]]) part(() => line(27 + a * 4, 45 + b * 4, 27 + a * 7, 45 + b * 7, W, 3));
      else spark(20, 39, 2);
    }
    spark(8, 12, (f % 24 < 12) ? 2.4 : 3.6);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    wipe(base);
    scene(f, f / N);
    return present();
  };
})();
return photo_studio_retro_mono;
},
function(){
const anvil_cloud_mono = (() => {
  // かなとこ雲 1bit 12fps 48コマ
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
    const b = Math.sin(t * TAU), b2 = Math.cos(t * TAU);
    const zap = (f >= 8 && f < 14) || (f >= 30 && f < 36);
    const lit = zap && f % 3 !== 2;
    // 平らに広がる頂部
    part(() => {
      const w = Math.round(b);
      poly([[5 - w, 8], [63 + w, 8], [63 + w, 12], [52, 17], [43, 24], [25, 24], [16, 17], [5 - w, 12]], (x, y) => {
        if (y < 10.6) return 1;
        const s = Math.sin(x * 0.5 + y * 0.2);
        if (y < 14) return 0.88 + s * 0.08;
        return 0.62 - (y - 14) * 0.022 + s * 0.08 - (x > 38 ? 0.08 : 0);
      });
      ell(34, 9, 13, 4.4, [0.72, 1]);
      ell(17 + b2, 15.6, 7, 2.8, [0.45, 1]);
      ell(50 - b2, 15.6, 8, 3, [0.4, 0.96]);
      for (const [x, y, len] of [[7, 11.4, 9], [20, 12.6, 7], [45, 11.8, 10], [52, 14.4, 6]]) line(x, y, x + len, y, 0.35, 1.4);
    }, 2.5);
    // 塔（こぶ状の積み重なり）
    const lump = (x, y, rx, ry, lo, hi) => part(() => ell(x, y, rx, ry, [lit ? lo + 0.3 : lo, lit ? 1 : hi]), 1.7);
    part(() => {
      lump(34, 27, 12 + b * 0.6, 10, 0.3, 1);
      lump(25, 33, 10, 9 + b2 * 0.7, 0.3, 1);
      lump(43, 32, 11 - b * 0.6, 9, 0.16, 0.92);
      lump(33, 37, 13, 8, 0.2, 0.94);
      arc(29, 29, 6, 5, 3.3, 4.7, W, 2);
    }, 2.5);
    part(() => {
      rect(14, 43, 40, 6, 0.28);
      lump(17, 42 + b * 0.5, 10, 7, 0.14, 0.86);
      lump(51, 42 - b * 0.5, 10, 7, 0.08, 0.72);
      lump(29, 43, 11, 7, 0.1, 0.82);
      lump(40, 44, 11, 6, 0.06, 0.68);
      rect(17, 48, 34, 2, 0.1);
    }, 2.5);
    if (lit) { part(() => ell(34, 33, 7, 6, (x, y) => 1.25 - Math.hypot(x - 34, y - 33) / 9), 0); spark(34, 33, 5, 1.4); }
    // 雨脚
    for (let k = 0; k < 10; k++) {
      const x = 16 + k * 4, ph = (f * 1.5 + k * 5) % 12;
      const y = 51.5 + ph * 0.8;
      line(x - (y - 51) * 0.3, y, x - (y + 2.6 - 51) * 0.3, y + 2.6, B, 1.2);
    }
    if (zap) {
      const pts = f < 20 ? [[36, 30], [29, 43], [35, 43], [28, 63]] : [[31, 26], [39, 40], [33, 42], [40, 62]];
      part(() => {
        for (let i = 0; i < 3; i++) capsule(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 2.6 - i * 0.6, 2 - i * 0.6, W);
      }, 3);
      spark(pts[3][0], pts[3][1], 3);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    wipe(base);
    scene(f, f / N);
    return present();
  };
})();
return anvil_cloud_mono;
},
function(){
const moussaka_mono = (() => {
  // ムサカ 1bit 12fps 48コマ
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
    part(() => {
      ell(34, 50, 29, 12, [0.55, 1]);
      ell(34, 49.4, 23, 8.8, 0.5);
      ell(34, 50.2, 23, 8.2, 0.9);
      arc(34, 50, 27, 10.6, 0.2, 2.9, 0.3, 1.5);
    }, 2.5);
    // 層の断面（d は上面からの深さ）
    const layers = (d, x, y) => {
      if (d < 3) return 0.97;
      if (d < 6) return 0.8;
      if (d < 7) return B;
      if (d < 11) return (x * 5 + y * 3 | 0) % 13 < 3 ? 0.75 : 0.32;
      if (d < 12) return B;
      if (d < 15) return 0.86;
      if (d < 16) return B;
      if (d < 19) return (x * 3 + y * 7 | 0) % 11 < 2 ? 0.6 : 0.26;
      if (d < 22) return 0.12;
      return B;
    };
    part(() => {
      poly([[11, 24], [43, 32], [43, 55], [11, 47]], (x, y) => layers(Math.floor(y - (24 + (x - 11) * 0.25) + Math.sin(x * 1.1) * 0.7), x, y));
      poly([[43, 32], [59, 22], [59, 45], [43, 55]], (x, y) => clamp(layers(Math.floor(y - (32 - (x - 43) * 0.625) + Math.sin(x * 1.3) * 0.5), x, y) * 0.68));
      line(43, 33, 43, 55, B, 2.5);
      // 茄子の皮のつや
      for (const [x, y] of [[15, 45], [24, 47], [34, 50]]) line(x, y, x + 5, y + 1.3, 0.7, 1.4);
    }, 2.5);
    // 焼き目のついた白いソース
    part(() => {
      poly([[11, 24], [28, 15], [59, 22], [43, 32]], 0.93);
      for (const [x, y, rx, ry] of [[24, 22, 5, 2.5], [40, 20, 6, 2.5], [47, 24, 4, 2], [34, 27, 5, 2], [18, 24, 3, 1.5]]) {
        ell(x, y, rx, ry, 0.62); ell(x + 1, y, rx * 0.55, ry * 0.55, 0.3);
      }
      line(13, 23.4, 28, 16.2, W, 2.5); line(12, 24.6, 42, 31.6, W, 2.5);
    }, 2.5);
    // ふつふつ泡立つ
    [[30, 20], [46, 22], [23, 26], [38, 26], [50, 21]].forEach(([x, y], k) => {
      const a = (f + k * 7) % 16;
      if (a < 4) { bead(x, y, 1, 0.8, W, 1.2); }
      else if (a < 10) { bead(x, y - 0.4, 2.1, 1.9, [0.55, 1], 1.4); ell(x - 0.7, y - 1.1, 0.6, 0.6, W); }
      else if (a < 12) for (const [dx, dy] of [[-2.4, -1.8], [2.4, -1.8], [0, -3.2]]) bead(x + dx, y + dy, 0.6, 0.6, W, 1.2);
    });
    // 香草
    part(() => {
      part(() => { ell(31, 17, 5, 2.6, [0.05, 0.6]); line(27.5, 17.4, 34.5, 16.6, 0.9, 1.3); }, 1.6);
      part(() => { ell(35.6, 14.4, 3.2, 2.2, [0.2, 0.75]); line(33.4, 15.6, 37.6, 13.4, W, 1.3); }, 1.6);
    });
    // 湯気
    for (let k = 0; k < 3; k++) {
      const x = 20 + k * 14, ph = (f + k * 16) % 48, p = [];
      for (let d = 0; d < 7; d++) {
        const y = 16 - ph / 6 - d;
        if (y > 2) p.push([x + Math.sin((d + ph / 3) * 0.7) * 1.8, y]);
      }
      if (p.length > 1) part(() => path(p, W, 3), 1.4);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    wipe(base);
    scene(f, f / N);
    return present();
  };
})();
return moussaka_mono;
},
function(){
const umibozu_mono = (() => {
  // 海坊主 1bit 12fps 48コマ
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
    const rise = Math.round(4 * Math.sin(t * TAU));
    const ph = t * TAU * 2;
    function wave(base0, amp, phase, bottom, dim) {
      const top = x => base0 + amp * Math.sin(x * 0.33 + phase) + amp * 0.5 * Math.sin(x * 0.67 - phase);
      part(() => {
        const limit = x => bottom - 7 * Math.pow(Math.abs((x - 33.5) / 31), 4);
        scan(3.5, base0 - amp * 1.6, 63.5, bottom + 0.5, (x, y) => {
          if (x < 3.5 || x > 63.5) return null;
          const d = y - top(x);
          if (d < 0 || y > limit(x)) return null;
          if (d < 1.5) return W;
          if (d < 2.2) return B;
          const curl = Math.sin(x * 0.5 + Math.sin(y * 0.55 + phase) * 1.8);
          if (d < 4) return 0.8 - dim;
          if (curl > 0.86 && d < 11) return 0.85 - dim;
          return 0.55 - d * 0.035 - dim;
        });
        // 波頭の渦
        for (let x = 9; x <= 59; x += 12.5) {
          const xx = x + Math.sin(phase) * 1.5, y = top(xx) + 4;
          arc(xx, y, 2.4, 2, 2.6, 6.6, dim ? 0.6 : W, 1.6);
        }
      }, 2.5);
    }
    wave(41, 2.2, -ph, 56, 0.22);
    // 黒い大頭
    const cy = 29 - rise;
    part(() => {
      ell(34, cy, 21, 23, [0, 0.34]);
      rect(13.4, cy + 2, 41.6, 30, (x) => x < 20 ? 0.16 : x > 47 ? 0 : 0.06);
      // 濡れた縁の照り返し
      arc(34, cy, 18.6, 20.6, 3.3, 4.35, W, 2.4);
      arc(34, cy, 16.6, 18.4, 3.5, 4.2, 0.55, 2);
      arc(34, cy, 19, 21, 5.6, 6.3, 0.5, 1.6);
      part(() => ell(23, cy - 13, 2.4, 3.4, W), 0);
    }, 2.5);
    // 丸い目
    const blink = f >= 30 && f < 33;
    for (const ex of [25, 43]) {
      if (blink) { part(() => line(ex - 5, cy - 0.5, ex + 5, cy - 0.5, W, 4), 1); continue; }
      part(() => {
        ell(ex, cy - 1, 6.4, 6.4, W);
        part(() => ell(ex, cy - 1, 5, 5, (x, y) => 1.15 - Math.hypot(x - ex + 1, y - cy + 2.5) * 0.07), 1.4);
        ell(ex + (ex < 34 ? 1 : -1), cy, 1.9, 2.8, B);
        ell(ex - 2, cy - 3.2, 1.3, 1.3, W);
      }, 2.5);
    }
    part(() => {
      ell(34, cy + 9.4, 4.4, 2.6, 0.85);
      ell(34, cy + 9.4, 3, 1.4, B);
    }, 1.5);
    wave(49 - rise * 0.4, 2.6, ph, 63, 0);
    // しぶき
    for (let k = 0; k < 7; k++) {
      const a = (f + k * 7) % 24, side = k % 2 ? 1 : -1;
      const x = 34 + side * (17 + (k % 3) * 3 + a * 0.3), y = 45 - rise * 0.4 - a * 0.9 + a * a * 0.04;
      bead(x, y, a < 12 ? 1 : 0.7, a < 12 ? 1.4 : 0.8);
    }
    if (f % 16 < 8) spark(8, 11, 2.6); else spark(60, 9, 2.6);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    wipe(base);
    scene(f, f / N);
    return present();
  };
})();
return umibozu_mono;
},
function(){
const peacock_spider_mono = (() => {
  // クジャクハエトリグモ 1bit 12fps 48コマ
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
    const bob = Math.round(Math.sin(t * TAU * 4));
    const tilt = 0.14 * Math.sin(t * TAU * 2);
    const step = Math.floor(f / 6) % 2;
    const cx = 34, cy = 40;
    // 扇の腹（虹の帯は明暗の縞で表現）
    part(() => {
      scan(3, 4, 65, 45, (x, y) => {
        const dx = x - cx, dy = y - cy;
        const a = Math.atan2(dy, dx) - tilt, r = Math.hypot(dx, dy * 0.9);
        if (r > 28 + 1.3 * Math.abs(Math.sin(a * 7)) || dy > 4) return null;
        const stripe = Math.abs(Math.sin(a * 6));
        if (r > 26.4) return 0.97;
        if (r > 25.4) return B;
        if (r > 22.5) return stripe > 0.6 ? 0.3 : 0.72;
        if (r > 21.4) return B;
        if (r > 20) return 1;
        if (r > 19) return B;
        if (r > 14) return stripe > 0.75 ? 0.92 : stripe > 0.45 ? 0.55 : stripe > 0.32 ? B : 0.2;
        if (r > 12.6) return W;
        if (r > 11.6) return B;
        return stripe > 0.6 ? 0.66 : 0.3;
      });
      // 扇の目玉模様
      for (const a of [-2.62, -1.93, -1.21, -0.52]) {
        const x = cx + Math.cos(a + tilt) * 17, y = cy + Math.sin(a + tilt) * 18.6;
        part(() => { ell(x, y, 2.6, 2.6, W); ell(x, y, 1.4, 1.4, B); }, 1.6);
      }
    }, 2.5);
    const tw = Math.floor(f / 3);
    for (let k = 0; k < 9; k++) {
      const a = -Math.PI + 0.22 + k * 0.34 + tilt, r = k % 2 ? 18 : 24;
      if ((tw + k) % 4 === 0) spark(cx + Math.cos(a) * r, cy + Math.sin(a) * r / 0.9, 2.2, 1.5);
    }
    // 脚
    for (const s of [-1, 1]) {
      const up = (s < 0) === (step === 0);
      part(() => {
        const kx = cx + s * 24, ky = up ? 29 : 37;
        seg(cx + s * 8, 45 + bob, kx, ky, 1.8, 1.6, 0.35);
        seg(kx, ky, cx + s * 27, up ? 19 : 29, 1.5, 1.3, 0.12);
        line(cx + s * 9, 44 + bob, kx, ky - 1, 0.85, 1.6);
        part(() => seg(cx + s * 26.6, up ? 21 : 31, cx + s * 27, up ? 18 : 28, 1.8, 1.8, W), 1.6);
      }, 2.5);
      [[20, 49, 23, 61], [16, 55, 16, 62], [10, 56, 8, 62]].forEach(([kx, ky, fx2, fy], i) => {
        const l = ((i + step + (s > 0 ? 1 : 0)) % 2) ? -2 : 0;
        part(() => {
          seg(cx + s * 7, 47 + bob, cx + s * kx, ky + l, 1.8, 1.6, 0.5);
          seg(cx + s * kx, ky + l, cx + s * fx2, fy + l, 1.4, 1, 0.22);
          bead(cx + s * kx, ky + l, 0.8, 0.8, 0.95, 0);
        }, 2);
      });
    }
    // 毛深い頭胸部
    part(() => {
      ell(cx, 46 + bob, 14, 11, [0.12, 0.82]);
      for (let x = -12; x <= 12; x += 3) line(cx + x, 37 + bob + Math.abs(x) * 0.35, cx + x * 1.1, 34.6 + bob + Math.abs(x) * 0.45, 0.6, 2);
      for (const s of [-1, 1]) line(cx + s * 3, 37.4 + bob, cx + s * 10, 38.4 + bob, W, 3.6);
    }, 2.5);
    // 大きなつぶらな目
    for (const s of [-1, 1]) {
      part(() => {
        ell(cx + s * 6, 44 + bob, 6, 6.2, 0.92);
        part(() => ell(cx + s * 6, 44 + bob, 4.9, 5.1, B), 0);
        ell(cx + s * 6, 46.4 + bob, 3.4, 2.2, 0.3);
        ell(cx + s * 6 - 1.6, 42 + bob, 1.8, 1.8, W);
        ell(cx + s * 6 + 2, 46.4 + bob, 0.8, 0.8, W);
      }, 2);
      part(() => { ell(cx + s * 13.4, 41.6 + bob, 2.4, 2.4, B); ell(cx + s * 13.4 - 0.7, 40.8 + bob, 0.8, 0.8, W); }, 1.5, W);
      part(() => ell(cx + s * 3, 55 + bob, 2.6, 3.6 + (step ? 0.4 * s : -0.4 * s), [0.55, 1]), 2);
      line(cx + s * 11, 49.4 + bob, cx + s * 12.4, 49.4 + bob, 0.95, 2.4);
    }
    path([[cx - 2, 51 + bob], [cx, 52.4 + bob], [cx + 2, 51 + bob]], B, 1.8);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    wipe(base);
    scene(f, f / N);
    return present();
  };
})();
return peacock_spider_mono;
},
function(){
const laksa_mono = (() => {
  // ラクサ麺 1bit 12fps 48コマ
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
    const lift = Math.round(3 * Math.sin(t * TAU));
    // 丼
    part(() => {
      scan(6, 39, 62, 62.5, (x, y) => {
        const nx = (x - 34) / 28, ny = (y - 40) / 22;
        if (y < 40 || nx * nx + ny * ny > 1) return null;
        return 0.75 - clamp(nx * 0.6 + 0.3) * 0.62;
      });
      arc(34, 33, 26.6, 17, 0.35, 2.8, W, 2);
      for (let x = 11; x <= 57; x += 9) {
        const y = 54.5 - Math.pow((x - 34) / 12, 2);
        ell(x, y, 2.4, 2.4, W); ell(x, y, 0.9, 0.9, B);
      }
      rect(24, 61, 21, 2.6, (x, y) => y < 62 ? 0.7 : 0.25);
    }, 2.5);
    // 縁と辛汁
    part(() => {
      ell(34, 39, 29, 10, [0.7, 1]);
      part(() => {
        ell(34, 39, 25, 7.6, 0.25);
        ell(34, 40, 24, 6.6, 0.55);
        ell(31, 41, 17, 4, 0.66);
      }, 2);
    }, 2.5);
    for (const [x, y] of [[14, 39], [27, 44.6], [46, 44], [55, 39], [38, 34]]) { bead(x, y, 1, 0.6, W, 1); }
    // 米麺
    for (let k = 0; k < 4; k++) {
      const p = [];
      for (let x = 22; x <= 44; x += 2) p.push([x, 35.6 + k * 2.6 + Math.sin(x * 0.55 + k * 2) * 1.5]);
      part(() => path(p, W, 2.4), 1.2);
    }
    // 半分の卵
    part(() => {
      ell(47, 36, 8, 6, [0.8, 1]);
      part(() => ell(47, 36, 4.2, 3.4, [0.2, 0.75]), 1.4);
      ell(45.8, 34.8, 1, 0.9, W);
    }, 2.2);
    // 海老
    part(() => {
      for (let i = 0; i <= 14; i++) {
        const a = 2.7 + i * 0.27, r = 4.4 - i * 0.14;
        ell(19 + Math.cos(a) * 6, 37 + Math.sin(a) * 5, r, r, i % 4 === 3 ? 0.97 : [0.2, 0.75]);
      }
      poly([[22, 41], [29, 38], [28, 46], [24, 43]], 0.4);
      line(23, 41.6, 28, 40, 0.9, 1.3); line(23.6, 42.6, 27.6, 44.4, 0.9, 1.3);
      ell(14.2, 38.8, 1.2, 1.2, B); ell(13.9, 38.4, 0.4, 0.4, W);
      path([[14, 38], [9, 33], [10, 27]], B, 1.6);
    }, 2.5);
    // 緑の香草
    for (const [x, y, rx, ry] of [[33, 44.4, 5, 2.6], [39.6, 42, 3.2, 3], [29, 33.6, 3.2, 2.1]]) {
      part(() => { ell(x, y, rx, ry, [0.04, 0.5]); line(x - rx + 1, y + 0.3, x + rx - 1, y - 0.3, 0.9, 1.3); }, 1.8, B);
    }
    bead(54.6, 37, 1.4, 1.2, 0.35); bead(53, 42.4, 2.4, 1.6, 0.35);
    // 持ち上げた麺と箸
    const hy = 18 - lift;
    for (let k = 0; k < 4; k++) {
      const p = [];
      for (let y = hy; y <= 39; y += 1.5) p.push([28 + k * 3.3 + Math.sin(y * 0.45 + k * 1.7 - t * TAU * 2) * 1.2, y]);
      part(() => path(p, k % 2 ? W : 0.85, 2.6), 1.8);
    }
    part(() => { seg(22, hy + 3, 58, 6 - lift / 2, 1, 1.7, 0.5); line(36, hy - 2.4, 56, 5 - lift / 2, 0.9, 1.3); }, 2);
    part(() => { seg(25, hy - 3, 62, 11 - lift / 2, 1, 1.7, 0.22); line(30, hy - 4, 60, 9.8 - lift / 2, 0.7, 1.3); }, 2);
    // 渦巻く湯気
    for (let k = 0; k < 2; k++) {
      const bx = k ? 50 : 11, ph = (f + k * 24) % 48, p = [];
      for (let d = 0; d < 11; d++) {
        if (d < 11 - ph / 12) p.push([bx + Math.sin(d * 0.65 - t * TAU * 3 + k * 2) * (1 + d * 0.22), (k ? 29 : 29) - d - ph / 8]);
      }
      if (p.length > 1) part(() => path(p, W, 3), 1.4);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    wipe(base);
    scene(f, f / N);
    return present();
  };
})();
return laksa_mono;
},
function(){
const cave_explorer_mono = (() => {
  // 洞窟探検家 1bit 12fps 48コマ
  const D = 80, M = 6;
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
    const dir = Math.sin(t * TAU);
    const bob = f % 24 < 12 ? 0 : 1;
    const look = Math.round(dir * 3);
    const rope = y => 46 + Math.sin(y * 0.12 + t * TAU) * 1.2;
    // 綱（撚り目）
    part(() => {
      scan(42, 3.5, 50, 63, (x, y) => {
        const u = x - rope(y);
        if (Math.abs(u) > 1.6 || y < 3.5 || y > 63) return null;
        return ((y + u * 1.4) % 3 + 3) % 3 < 1 ? 0.2 : u < 0 ? 0.95 : 0.62;
      });
    }, 2);
    // 脚と長靴
    part(() => {
      seg(27, 48, 25, 57, 3.6, 3.4, 0.55); seg(38, 48, 39, 57, 3.6, 3.4, 0.4);
      line(32, 50, 31.6, 56, B, 2);
      part(() => { ell(24, 60, 6, 3.6, [0.05, 0.55]); ell(40, 60, 6, 3.6, [0.05, 0.55]); }, 2);
    }, 2.5);
    // 泥んこのつなぎ
    part(() => {
      ell(32, 44 + bob, 11, 11, [0.25, 0.95]);
      rect(26, 38 + bob, 2.4, 8, 0.15); rect(37, 38 + bob, 2.4, 8, 0.15);
      rect(22, 49 + bob, 20, 3, 0.1); rect(30, 49 + bob, 4, 3, W); rect(31.2, 50 + bob, 1.6, 1, B);
      line(32, 40 + bob, 32, 48 + bob, B, 1.3);
      for (const [x, y, rx, ry] of [[27, 46, 2.6, 1.7], [36, 53.4, 3, 1.8], [39, 43, 1, 1], [29, 54, 0.9, 0.9], [25, 41, 0.9, 0.9]]) ell(x, y + bob, rx, ry, 0.18);
    }, 2.5);
    // 顔
    part(() => {
      ell(32 + look * 0.4, 28 + bob, 12, 11, [0.8, 1]);
      const ex = 32 + look;
      for (const s of [-5, 5]) {
        ell(ex + s, 28.6 + bob, 1.8, 2.4, B); ell(ex + s - 0.6, 27.6 + bob, 0.7, 0.7, W);
        line(ex + s - 1.8, 25 + bob, ex + s + 1.8, 24.6 + bob, B, 1.5);
        for (let k = -1; k <= 1; k++) line(ex + s * 1.65 + k * 1.3 - 0.4, 32.6 + bob, ex + s * 1.65 + k * 1.3 + 0.4, 31.2 + bob, 0.3, 1.2);
      }
      path([[ex - 2.4, 33.8 + bob], [ex, 35.4 + bob], [ex + 2.4, 33.8 + bob]], B, 1.8);
      ell(ex + 7, 34.4 + bob, 1.8, 1.2, 0.35);
    }, 2.5);
    // ヘルメット
    part(() => {
      scan(17, 8, 47, 23, (x, y) => {
        const nx = (x - 32) / 15, ny = (y - 20) / 12, d = nx * nx + ny * ny;
        if (d > 1 || y > 22 + bob) return null;
        return 0.45 + 0.7 * clamp(0.35 - nx * 0.6 - ny * 0.6);
      });
      rect(15, 20.6 + bob, 35, 3.2, (x, y) => y < 22 + bob ? 0.95 : 0.4);
      line(32, 9 + bob, 32, 14 + bob, B, 1.6);
      arc(32, 20, 11, 9, 3.5, 4.3, W, 2.4);
    }, 2.5);
    // ヘッドランプと光
    const lx = 32 + Math.round(dir * 8), ly = 17 + bob;
    const s = dir >= 0 ? 1 : -1, reach = Math.abs(dir) * 21;
    if (reach > 5) part(() => {
      scan(lx - 28, ly - 13, lx + 28, ly + 9, (x, y, X, Y) => {
        const d = (x - lx) * s;
        if (d < 5.5 || d > 5.5 + reach) return null;
        const k = y - ly + d * 0.12, w = 1 + d * 0.28;
        if (Math.abs(k) > w) return null;
        return Math.abs(k) > w - 1 ? W : ((X + Y) % 3 === 0 ? B : W);
      });
    }, 1.6);
    part(() => {
      ell(lx, ly, 4.8, 4.8, [0.15, 0.7]);
      part(() => ell(lx, ly, 2.9, 2.9, W), 1.5);
    }, 2.5);
    // 綱を握る手
    part(() => {
      seg(23, 41 + bob, 33, 47, 3.2, 2.8, 0.75); seg(33, 47, 43, 43, 2.8, 2.4, 0.75);
      line(24, 40 + bob, 33, 45.4, 0.98, 2);
      part(() => { ell(rope(43), 43, 3.6, 3.2, [0.1, 0.6]); line(rope(43) - 2, 43, rope(43) + 2, 43, B, 1.3); }, 2);
    }, 2.5);
    part(() => {
      seg(41, 40 + bob, 45, 37, 2.8, 2.4, 0.55);
      part(() => { ell(rope(36), 36, 3.6, 3.2, [0.1, 0.6]); line(rope(36) - 2, 36, rope(36) + 2, 36, B, 1.3); }, 2);
    }, 2.5);
    // 水滴
    for (const [x, o] of [[9, 0], [57, 24], [14, 34]]) {
      const a = (f + o) % 24, y = 5 + a * a * 0.11;
      if (a < 22) part(() => { ell(x, y + 0.8, 1.5, 1.5, W); poly([[x - 1.4, y + 0.6], [x, y - 2.2], [x + 1.4, y + 0.6]], W); }, 2);
      else for (const d of [-1, 1]) { bead(x + d * 3, 58.6, 0.9, 0.7); bead(x + d * 1.8, 56, 0.7, 0.9); }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    wipe(base);
    scene(f, f / N);
    return present();
  };
})();
return cave_explorer_mono;
}
]);
