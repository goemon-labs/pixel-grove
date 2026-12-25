window.pixelBatch("4861-mono",[
function(){
const filtration_setup_mono = (() => {
  // ろ過の実験 1bit 12fps 48コマ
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
    // 支柱
    part(() => {
      rect(54, 6, 4, 54, cyl(53.5, 57.5, 0.15, 1));
      rect(40, 59, 23, 4, (x, y) => y < 60 ? 0.8 : 0.2);
      rect(42, 30, 13, 3, (x, y) => y < 31 ? 0.9 : 0.45);
      part(() => { rect(52, 28, 8, 7, (x, y) => y < 29.4 ? 0.8 : 0.3); ell(56, 31.5, 1.4, 1.4, W); }, 1.8);
    }, 2.5);
    // 下のビーカー（ガラスは白抜き、液は網点）
    const drip = f % 12;
    part(() => {
      poly([[19, 46], [43, 46], [42, 63], [20, 63]], 0.97);
      rect(20.4, 53, 21.2, 9, (x, y) => x > 36 ? 0.35 : 0.62);
      line(20, 53, 42, 53, B, 1.6); line(21, 54.4, 41, 54.4, W, 1.6);
      rect(18, 45, 27, 2, W);
      for (let y = 49; y < 60; y += 3) rect(35, y, 4, 0.9, B);
      line(22.6, 48, 22.6, 60, W, 2.5);
    }, 2.5);
    // 漏斗
    part(() => {
      poly([[15, 25], [47, 25], [33, 39], [29, 39]], (x) => x > 37 ? 0.62 : 0.88);
      rect(29, 38, 4, 7, (x) => x > 31.4 ? 0.45 : 0.93);
      rect(14, 24, 35, 2.4, W);
    }, 2.5);
    // 折ったろ紙と残った泥
    part(() => {
      poly([[18, 22], [44, 22], [31, 37]], (x) => x < 31 ? 1 : 0.8);
      part(() => {
        poly([[21, 26], [41, 26], [31, 36]], (x, y) => y < 28 ? 0.6 : x < 30 ? 0.36 : 0.2);
        for (const [x, y] of [[27, 29], [34, 30], [30, 32]]) ell(x, y + (f % 16 < 8 ? 0 : 1), 0.8, 0.8, B);
      }, 1.5);
      line(31, 26, 31, 35, 0.7, 1.3);
      line(18.6, 22.4, 31, 36.6, B, 1.3);
    }, 2);
    // ガラス棒
    part(() => { seg(20, 6, 34, 28, 1.2, 1.2, W); line(20.4, 7.4, 33.6, 28, 0.5, 1.2); }, 2);
    // 注ぐビーカー
    part(() => {
      poly([[4, 9], [16, 4], [26, 15], [17, 24]], 0.95);
      poly([[9, 16], [23, 14], [24, 16], [17, 23]], (x, y) => y < 17 ? 0.55 : 0.28);
      line(9, 16, 23, 14, B, 1.5);
      line(5.6, 10.4, 16, 21.6, W, 2.4);
      seg(16, 4, 27, 15, 0.7, 0.7, W);
      for (let k = 0; k < 3; k++) line(10 + k * 3, 9 + k * 3, 12.4 + k * 3, 7.8 + k * 3, B, 1.6);
    }, 2.5);
    // 棒を伝う濁り水
    part(() => capsule(23, 16.6, 32, 27.6, 1, 1, (x, y) => {
      const u = ((x - 23) / 9 * 16 - f) % 4;
      return (u + 4) % 4 < 1.4 ? 0.9 : 0.25;
    }), 1.4);
    // 澄んだ滴
    if (drip < 6) {
      const y = 46 + drip * drip * 0.22;
      part(() => { ell(30, y, 1.6, 2, W); poly([[28.5, y - 0.4], [30, y - 3.2], [31.5, y - 0.4]], W); }, 1.8);
    } else if (drip < 10) {
      const r = (drip - 5) * 2;
      for (const d of [-1, 1]) { line(30 + d * r, 53, 30 + d * (r + 1.6), 53, B, 4.4); line(30 + d * r, 53, 30 + d * (r + 1.6), 53, W, 2); }
      if (drip < 8) for (const d of [-1, 1]) bead(30 + d * 3, 50.6, 0.7, 0.7, W, 1.2);
    }
    if (drip >= 9) bead(30, 46, 1.2, 1.4, W, 1.4);
    spark(48, 50, f % 24 < 12 ? 2.4 : 3.6);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    wipe(base);
    scene(f, f / N);
    return present();
  };
})();
return filtration_setup_mono;
},
function(){
const pacemaker_device_mono = (() => {
  // 心臓ペースメーカー 1bit 12fps 48コマ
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
    const beat = f % 24;
    const pulse = beat < 3 ? 2 : beat < 6 ? 1 : 0;
    // 二本のリード線
    const leads = [
      [[29, 21], [24, -2], [1, 8], [8, 36], 0.95],
      [[39, 21], [34, 0], [56, 2], [62, 16], 0.55]
    ];
    for (const [a, b, c, d, tone] of leads) {
      const at = u => {
        const v = 1 - u;
        return [0, 1].map(i => v * v * v * a[i] + 3 * v * v * u * b[i] + 3 * v * u * u * c[i] + u * u * u * d[i]);
      };
      const p = [];
      for (let i = 0; i <= 24; i++) p.push(at(i / 24));
      part(() => {
        path(p, tone, 4.2);
        seg(d[0], d[1], d[0], d[1] + 4, 2.2, 2.2, cyl(d[0] - 2.4, d[0] + 2.4, 0.2, 1));
        line(d[0], d[1] + 6, d[0], d[1] + 8.4, 0.8, 2);
      }, 2.2);
      if (beat < 18) { const q = at(beat / 18); spark(q[0], q[1], 2); }
    }
    // 銀の本体
    part(() => {
      ell(34, 41, 23, 21, [0.2, 1]);
      part(() => ell(34, 41, 19, 17, [0.38, 1]), 1.5);
      arc(34, 41, 21, 19, 3.4, 4.3, W, 2.4);
      line(19, 33, 23, 29, W, 2.6); line(18, 36, 18, 37.4, W, 2.6);
    }, 2.5);
    part(() => {
      poly([[23, 17], [45, 17], [49, 27], [19, 27]], (x, y) => y < 20 ? 0.97 : x < 34 ? 0.76 : 0.55);
      for (const x of [29, 39]) part(() => { ell(x, 22, 2.8, 2.8, [0.35, 1]); ell(x, 22, 1.2, 1.2, B); }, 1.5);
      line(24, 19, 30, 19, W, 2);
    }, 2.5);
    // 心電図の窓
    part(() => ell(34, 45, 17, 10, B), 2.5, 0.75);
    for (let y = 39; y <= 51; y += 4) for (let x = 22; x <= 46; x += 4) if ((x - 34) ** 2 / 225 + (y - 45) ** 2 / 64 < 1) line(x, y, x + 0.2, y, 0.5, 1.2);
    const ecg = p => p < 6 ? 0 : p < 8 ? -2 : p < 9 ? 0 : p < 11 ? -7 : p < 13 ? 4 : p < 15 ? 0 : p < 19 ? -2 : 0;
    const wave = [];
    for (let x = 19; x <= 49; x++) wave.push([x, 47 + ecg((x + f) % 24) * 0.95]);
    path(wave, W, 2.2);
    bead(49, wave[30][1], 1, 1, W, 0);
    // 拍で光る中央の灯
    part(() => {
      ell(34, 32, 3.8, 3.8, pulse ? [0.8, 1] : [0.08, 0.5]);
      ell(32.8, 30.8, 0.9, 0.9, W);
    }, 2);
    if (pulse === 2) spark(34, 32, 6, 1.8);
    if (pulse === 1) spark(34, 32, 4, 1.6);
    if (beat < 8) {
      const r = 26 + beat * 0.8;
      for (const s of [-1, 1]) part(() => arc(34, 44, s * r, r * 0.9, -0.55, 0.55, W, 2.4), 1.4);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    wipe(base);
    scene(f, f / N);
    return present();
  };
})();
return pacemaker_device_mono;
},
function(){
const bump_on_head_mono = (() => {
  // たんこぶ 1bit 12fps 48コマ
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
    const sw = [0, 0, 1, 2, 3, 3, 2, 1, 0, 0, 0, 0][Math.floor(f / 2) % 12];
    const stars = [];
    for (let k = 0; k < 3; k++) {
      const a = t * TAU + k * TAU / 3;
      stars.push([34 + Math.cos(a) * 24, 16 + Math.sin(a) * 6, Math.sin(a), k]);
    }
    const star = ([x, y]) => part(() => {
      const p = [];
      for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 2.5 : 5.6; p.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
      poly(p, (px, py) => py < y + 0.6 ? 1 : 0.7);
      ell(x, y + 0.4, 0.7, 0.7, B);
    }, 2.5);
    stars.filter(s => s[2] < 0).forEach(star);
    // 黒い丸髪と耳と顔
    part(() => ell(34, 41, 24, 21, [0, 0.32]), 2.5);
    for (const s of [-1, 1]) part(() => { ell(34 + s * 21, 46, 4.5, 5.5, [0.7, 1]); arc(34 + s * 21, 46, 1.8, 2.8, -1.8, 1.8, 0.35, 1.6); }, 2.2);
    part(() => ell(34, 46, 20, 16, [0.78, 1]), 2.2);
    part(() => {
      ell(34, 34, 21, 11, [0, 0.3]);
      poly([[13, 33], [20, 33], [17, 46], [13, 41]], 0.08);
      poly([[55, 33], [48, 33], [51, 46], [55, 41]], B);
      for (const [x, w] of [[18, 9], [27, 10], [37, 9], [45, 8]]) poly([[x, 37], [x + w, 37], [x + w / 2 - 2, 44]], 0.07);
      arc(34, 37, 18, 11, 3.6, 4.4, W, 2.2);
      arc(34, 37, 16, 9, 3.8, 4.25, 0.6, 1.8);
      arc(34, 37, 18, 11, 5.3, 5.7, 0.6, 1.6);
    }, 2);
    // こぶと十字テープ
    const by = 19 - sw * 0.7;
    part(() => {
      scan(22, by - 11, 46, 27, (x, y) => {
        const r = 9 + sw * 0.75, nx = (x - 34) / r, ny = (y - by) / r, d = nx * nx + ny * ny;
        if (d > 1 || y > 27) return null;
        return 0.36 + 0.62 * clamp(0.45 - 0.5 * nx - 0.55 * ny + 0.3 * Math.sqrt(1 - d));
      });
      ell(29.6, by - 4.4, 1.6, 1.3, W);
    }, 2.5);
    part(() => {
      seg(31, by - 3, 39, by + 4, 1.7, 1.7, W);
      seg(39, by - 3, 31, by + 4, 1.7, 1.7, W);
      ell(35, by + 0.5, 1, 1, 0.6);
    }, 2);
    // 痛がる顔
    for (const s of [-1, 1]) {
      const x = 34 + s * 9;
      path([[x + s * 3, 45.4], [x - s * 2, 48.4], [x + s * 3, 51]], B, 3);
      for (let k = 0; k < 3; k++) line(x + s * 4 - 1.6 + k * 1.6, 54.6, x + s * 4 - 0.8 + k * 1.6, 53, 0.25, 1.3);
    }
    if (sw > 1) {
      ell(34, 56, 4, 3.3, B);
      ell(34, 57.2, 2.6, 1.6, 0.6);
    } else path([[30, 56], [32, 54], [34, 56], [36, 54], [38, 56]], B, 2.4);
    // 涙
    const tear = f % 24, ty = 49.5 + tear * 0.25;
    part(() => { ell(18, ty, 2.1, 2.6, W); poly([[16.1, ty - 0.8], [18, ty - 5], [19.9, ty - 0.8]], W); ell(18.6, ty + 0.6, 0.8, 1, 0.45); }, 2);
    stars.filter(s => s[2] >= 0).forEach(star);
    if (sw === 3) for (const s of [-1, 1]) {
      part(() => line(34 + s * 15, by - 5, 34 + s * 18, by - 8, W, 3), 1.6);
      part(() => line(34 + s * 16, by, 34 + s * 20, by, W, 3), 1.6);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    wipe(base);
    scene(f, f / N);
    return present();
  };
})();
return bump_on_head_mono;
},
function(){
const kick_the_can_mono = (() => {
  // 缶けり 1bit 12fps 48コマ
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
    // 地面と白い輪
    part(() => {
      ell(34, 52, 29, 11, (x, y) => 0.55 + (y - 52) * -0.012);
      for (const [x, y] of [[10, 51], [20, 60], [48, 60], [58, 50], [28, 46], [44, 45], [14, 56], [53, 56]]) { line(x, y, x + 1.6, y, B, 2); line(x, y + 1, x + 1.6, y + 1, W, 1.4); }
      arc(34, 52, 21, 7.5, 0, TAU, B, 6);
      arc(34, 52, 21, 7.5, 0, TAU, W, 3);
    }, 2.5);
    const u = f < 8 ? 0 : f < 40 ? (f - 8) / 32 : 0;
    const cx = 34 + Math.sin(u * TAU) * 7;
    const cy = 42 - 4 * u * (1 - u) * 29;
    const ang = u * TAU * 2 + (f >= 40 && f < 46 ? [0.3, -0.22, 0.14, -0.08, 0.04, 0][f - 40] : 0);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const R = (x, y) => [cx + x * ca - y * sa, cy + x * sa + y * ca];
    if (u > 0) ell(cx, 52, 7 - 3 * Math.sin(u * Math.PI), 2.5, 0.12);
    // 缶
    const oval = (py, tone) => {
      const p = [];
      for (let i = 0; i < 20; i++) { const a = i * TAU / 20; p.push(R(Math.cos(a) * 7.8, py + Math.sin(a) * 3)); }
      poly(p, tone);
    };
    part(() => {
      part(() => oval(11, 0.4), 1.5);
      poly([R(-8, -11), R(8, -11), R(8, 11), R(-8, 11)], (x, y) => {
        const lx = (x - cx) * ca + (y - cy) * sa, ly = -(x - cx) * sa + (y - cy) * ca;
        if (Math.abs(ly) > 8) return lx < -3 ? 1 : lx < 3 ? 0.7 : 0.35;
        if (Math.abs(ly) > 6.8) return B;
        if (Math.abs(ly) < 3) return lx < 3 ? 0.97 : 0.7;
        if (Math.abs(ly) < 4) return B;
        return lx < -5 ? 0.6 : lx < -3 ? 0.9 : lx < 3 ? 0.35 : lx < 6 ? 0.2 : 0.08;
      });
      part(() => { oval(-11, 0.9); const h = R(2, -11.2); ell(h[0], h[1], 1.7, 1.2, B); }, 1.6);
      const a = R(-3, -11), b = R(-1, -11); line(a[0], a[1], b[0], b[1], B, 1.6);
      const c = R(-4, 0), d = R(4, 0); line(c[0], c[1], d[0], d[1], 0.4, 2);
    }, 2.5);
    // 蹴り足
    const kick = f >= 3 && f < 8 ? (f - 2) / 5 : f >= 8 && f < 16 ? 1 - (f - 8) / 8 : 0;
    const sx = 11 + kick * 10, sy = 49 - kick * 5;
    part(() => {
      seg(sx - 4, sy - 12, sx - 1, sy - 3, 3.4, 3, 0.25);
      part(() => seg(sx - 1, sy - 5, sx - 1, sy - 2, 2.8, 2.8, W), 1.5);
      part(() => {
        ell(sx + 1, sy + 1, 6.5, 4.4, [0.2, 0.85]);
        rect(sx - 5, sy + 3, 13, 2.4, W);
        ell(sx + 6, sy + 1, 2.4, 2.4, W);
        line(sx - 1, sy - 1, sx + 2, sy, W, 2);
      }, 2);
    }, 2.5);
    if (f >= 7 && f < 12) {
      spark(25, 44, 7 - (f - 7), 2.5);
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1]]) { const d = f - 3; part(() => line(25 + a * d, 44 + b * d, 25 + a * (d + 2.4), 44 + b * (d + 2.4), W, 3), 1.5); }
    }
    // 回転の風切り線
    if (u > 0.08 && u < 0.92) {
      for (const [dx, dy] of [[-12, 4], [12, -2]]) {
        const p = [];
        for (let k = 1; k <= 5; k++) {
          const v = u - k * 0.03;
          if (v > 0) p.push([34 + Math.sin(v * TAU) * 7 + dx, 42 - 4 * v * (1 - v) * 29 + dy]);
        }
        if (p.length > 1) part(() => path(p, W, 2.6), 1.4);
      }
    }
    if (f >= 40 && f < 47) {
      const d = f - 40;
      for (const s of [-1, 1]) part(() => ell(34 + s * (11 + d * 1.6), 54 - d * 0.5, 3.6 - d * 0.35, 3.1 - d * 0.3, [0.7, 1]), 2);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    wipe(base);
    scene(f, f / N);
    return present();
  };
})();
return kick_the_can_mono;
},
function(){
const tabletop_smoker_mono = (() => {
  // 卓上燻製器 1bit 12fps 48コマ
  const D = 72, M = 2;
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
    const lift = f < 24 ? 0 : f < 32 ? (f - 24) : f < 40 ? 8 : 8 - (f - 40);
    const fill = f < 24 ? 0.3 + f / 34 : f < 40 ? 1 - (f - 24) / 18 : 0.12 + (f - 40) / 45;
    // 木の台
    part(() => {
      ell(37, 56, 25, 8, [0.08, 0.6]);
      part(() => { ell(37, 54, 22, 6, 0.55); arc(37, 54, 19, 4.6, 0, TAU, 0.2, 1.3); arc(37, 54, 14, 3, 0.4, 2.8, 0.25, 1.2); }, 1.6);
    }, 2.5);
    // 網
    part(() => {
      for (let x = 20; x <= 54; x += 4) line(x, 47, x - 2, 53, 0.85, 2);
      rect(19, 47, 37, 2, W); rect(17, 52, 37, 1.2, 0.7);
    }, 1.8);
    // チーズと卵
    part(() => {
      poly([[22, 38], [35, 33], [38, 37], [38, 47], [22, 47]], (x, y) => y < 38 + (x > 34 ? 0 : 1) ? 0.95 : 0.72);
      poly([[35, 37], [38, 37], [38, 47], [35, 47]], 0.45);
      line(22, 38.6, 35, 37.4, B, 1.4);
      ell(27, 42, 2.1, 2.1, 0.25); ell(33, 44, 1.6, 1.6, 0.25); ell(31, 40, 0.9, 0.9, 0.25);
    }, 2.2);
    part(() => { ell(46, 41, 6.4, 7.6, [0.2, 0.95]); ell(43.6, 37.4, 1.4, 1.8, W); }, 2.2);
    // 煙（渦）
    const puff = [[24, 45], [50, 44], [36, 42], [28, 33], [45, 31], [36, 25], [23, 39], [53, 37]];
    const n = Math.round(Math.min(1, fill) * puff.length);
    for (let k = 0; k < n; k++) {
      const [x, y] = puff[k], a = t * TAU * 3 + k * 1.7;
      const xx = x + Math.cos(a) * 1.6, yy = y + Math.sin(a) * 1.4;
      scan(xx - 5.4, yy - 4.2, xx + 5.4, yy + 4.2, (px, py, X, Y) => {
        const d = (px - xx) ** 2 / 29 + (py - yy) ** 2 / 17;
        if (d > 1 || (d > 0.4 && (X + Y + k) % 2)) return null;
        return py < yy + 1 ? 1 : 0.75;
      });
      arc(xx, yy, 3, 2.2, a, a + 3.4, B, 1.5);
    }
    // ガラスの半球蓋
    const top = 50 - lift;
    part(() => arc(37, top, 22, 32, Math.PI, TAU, W, 3), 1.6);
    arc(37, top, 18.4, 27.6, 3.5, 4.25, B, 4.4);
    arc(37, top, 18.4, 27.6, 3.5, 4.25, W, 2.2);
    part(() => rect(15, top - 0.6, 45, 2.4, W), 1.6);
    line(55, top - 12, 56, top - 6, B, 3.6); line(55, top - 12, 56, top - 6, W, 1.6);
    part(() => { ell(37, top - 34, 4.8, 3.6, [0.1, 0.8]); rect(35, top - 31.6, 5, 1.8, 0.9); }, 2.2);
    // 燻煙器と管
    part(() => {
      const p = [];
      for (let i = 0; i <= 20; i++) { const u = i / 20; p.push([9 + u * 12, 42 - Math.sin(u * Math.PI) * 14 + u * 4]); }
      path(p, 0.55, 6.6);
      for (let i = 2; i < 20; i += 3) line(p[i][0] - 0.9, p[i][1] - 0.6, p[i][0] + 0.9, p[i][1] + 0.6, B, 2);
    }, 2.2);
    part(() => {
      rect(5, 43, 10, 17, cyl(4.5, 15, 0.08, 0.85));
      rect(5, 43, 10, 2.2, W);
      part(() => { rect(7, 49, 5, 4, W); ell(9.5, 51.6, 1.6, f % 8 < 4 ? 1.8 : 1.2, B); }, 1.4);
    }, 2.5);
    // 蓋が持ち上がると漏れる白煙
    if (lift > 2) {
      for (let k = 0; k < 6; k++) {
        const d = (f + k * 5) % 16, s = k % 2 ? 1 : -1;
        const x = 37 + s * (23 + d * 0.2), y = top - d * 1.3 - (k % 3) * 3;
        part(() => ell(x, y, 3.4 - d * 0.12, 3 - d * 0.1, [0.75, 1]), 1.6);
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    wipe(base);
    scene(f, f / N);
    return present();
  };
})();
return tabletop_smoker_mono;
},
function(){
const sugarcane_juice_mono = (() => {
  // サトウキビジュース 1bit 12fps 48コマ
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
    const turn = t * TAU * 3;
    // 節のある茎と葉
    [[7, 9, 11, 61], [15, 17, 13, 61]].forEach(([x0, y0, x1, y1], k) => {
      const mid = y => x0 + (x1 - x0) * (y - y0) / (y1 - y0);
      part(() => {
        seg(x0, y0, x1, y1, 2.6, 3, (x, y) => {
          const n = (y + k * 4 + 100) % 10, u = x - mid(y);
          if (n < 1) return B;
          if (n < 2) return 1;
          return u < -0.8 ? 0.85 : u > 1 ? 0.25 : 0.52;
        });
      }, 2.5);
      part(() => { seg(x0, y0, x0 + 5 - k * 2, y0 - 4, 1.6, 0.5, 0.35); line(x0, y0, x0 + 4 - k * 2, y0 - 3.2, 0.95, 1.3); });
      part(() => { seg(x0, y0, x0 - 3, y0 - 5, 1.4, 0.5, 0.7); line(x0, y0, x0 - 2.4, y0 - 4, B, 1.2); });
    });
    // 搾り器の鉄枠
    part(() => {
      rect(28, 9, 5, 43, cyl(27.5, 33, 0.15, 0.6)); rect(52, 9, 5, 43, cyl(51.5, 57, 0.08, 0.45));
      rect(26, 8, 33, 4, (x, y) => y < 9.2 ? 0.9 : 0.35);
      rect(30, 49, 28, 4, (x, y) => y < 50.2 ? 0.9 : 0.3);
      rect(32, 53, 4, 10, 0.32); rect(51, 53, 4, 10, 0.18);
      rect(29, 61, 10, 2.4, 0.25); rect(48, 61, 10, 2.4, 0.25);
      for (const [x, y] of [[30.5, 10], [54.5, 10], [30.5, 51], [54.5, 51]]) ell(x, y, 1, 1, W);
    }, 2.5);
    // 回る二本の筒
    for (const [cy, d] of [[19, 1], [34, -1]]) {
      part(() => {
        rect(33, cy - 7, 19, 15, (x, y) => {
          const v = y - cy;
          const stripe = ((v + d * Math.floor(f / 2)) % 4 + 4) % 4 < 1;
          const tone = v < -5 ? 0.45 : v < -1 ? 0.96 : v < 3 ? 0.66 : 0.34;
          return stripe ? tone - 0.34 : tone;
        });
        rect(33, cy - 7, 2, 15, 0.2); rect(50, cy - 7, 2, 15, 0.2);
      }, 2.5);
    }
    // 搾られる茎
    part(() => {
      rect(22, 23.6, 24, 6.6, (x, y) => {
        const n = ((x - Math.floor(f / 2)) % 8 + 8) % 8;
        if (n < 1) return B;
        if (n < 2) return 1;
        return y < 25.6 ? 0.9 : y > 27.6 ? 0.3 : 0.6;
      });
      part(() => { ell(22, 26.8, 2.2, 3.4, 0.9); ell(22, 26.8, 0.9, 1.6, 0.4); }, 1.5);
    }, 2.5);
    // 手回しハンドル
    const hx = 58 + Math.cos(turn) * 3, hy = 26 + Math.sin(turn) * 11;
    part(() => {
      seg(55, 26, hx, hy, 1.5, 1.5, 0.55);
      part(() => { ell(55, 26, 3.4, 3.4, [0.2, 1]); ell(55, 26, 1, 1, B); }, 1.5);
      part(() => ell(hx + 1, hy, 3, 3, [0.08, 0.8]), 2);
    }, 2.5);
    part(() => { poly([[31, 40], [47, 40], [41, 45], [33, 45]], 0.66); rect(31, 39.6, 17, 1.6, W); seg(34, 44, 30, 46, 1.4, 1.4, 0.5); }, 2);
    // 汁のカップ
    part(() => {
      poly([[20, 46], [42, 46], [39, 63], [23, 63]], (x, y) => y < 49.4 ? 0.98 : x < 26 ? 0.86 : x > 36 ? 0.45 : 0.66);
      rect(19, 45, 25, 2.2, W);
      line(21, 49.4, 41, 49.4, B, 1.5);
      line(24.4, 52, 25.4, 60, W, 2.4);
      part(() => { ell(32.4, 56, 3.2, 3.2, 0.95); arc(32.4, 56, 1.8, 1.8, 0, TAU, 0.3, 1.4); for (let k = 0; k < 3; k++) line(32.4, 56, 32.4 + Math.cos(k * TAU / 3) * 2.4, 56 + Math.sin(k * TAU / 3) * 2.4, 0.3, 1.1); }, 1.4);
      bead(36.4, 52.6, 0.6, 0.6, W, 1); bead(28.6, 59.4, 0.7, 0.7, W, 1);
    }, 2.5);
    // 垂れる汁
    const dr = f % 8;
    for (let k = 0; k < 2; k++) {
      const y = 45.6 + ((dr + k * 4) % 8) * 0.55;
      if (y < 49) bead(30, y, 0.9, 1.3, W, 1.6);
    }
    part(() => { seg(38, 52, 45, 41, 0.9, 0.9, (x, y) => Math.floor((y + 30) / 2) % 2 ? 1 : 0.3); }, 2);
    spark(46, 58, f % 24 < 12 ? 3.4 : 2.4);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    wipe(base);
    scene(f, f / N);
    return present();
  };
})();
return sugarcane_juice_mono;
},
function(){
const tsumami_zaiku_mono = (() => {
  // つまみ細工の髪飾り 1bit 12fps 48コマ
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

  // つまみ花びら：尖った袋状の布と折り目
  function flower(cx, cy, n, len, wid, lo, hi, rot, core) {
    for (let k = 0; k < n; k++) {
      const a = rot + k * TAU / n, ca = Math.cos(a), sa = Math.sin(a);
      const lit = clamp((-ca * 0.5 - sa * 0.7) * 0.7 + 0.5);
      part(() => {
        const at = (l, w) => [cx + ca * l - sa * w, cy + sa * l + ca * w];
        const base0 = lo + (hi - lo) * lit;
        poly([at(0, -1), at(len * 0.6, -wid), at(len * 0.9, -wid * 0.7), at(len + 1, 0), at(len * 0.9, wid * 0.7), at(len * 0.6, wid), at(0, 1)], (x, y) => {
          const l = (x - cx) * ca + (y - cy) * sa, w = -(x - cx) * sa + (y - cy) * ca;
          return base0 + (l / len - 0.6) * 0.45 + (w < 0 ? 0.12 : -0.12);
        });
        const p = at(len * 0.3, 0), q = at(len * 0.95, 0);
        line(p[0], p[1], q[0], q[1], B, 1.4);
        const r = at(len * 0.55, -wid * 0.5), s = at(len * 0.85, -wid * 0.36);
        line(r[0], r[1], s[0], s[1], W, 1.8);
      }, 2);
    }
    part(() => {
      ell(cx, cy, core, core, [0.4, 1]);
      for (let k = 0; k < 6; k++) ell(cx + Math.cos(k * TAU / 6) * core * 0.55, cy + Math.sin(k * TAU / 6) * core * 0.55, 0.6, 0.6, B);
      ell(cx, cy, 0.9, 0.9, W);
    }, 2.2);
  }
  function scene(f, t) {
    // 簪の脚と葉
    part(() => { seg(30, 24, 62, 8, 1.6, 0.8, 0.7); line(46, 15, 61, 7.4, W, 1.6); ell(61, 8, 2.6, 2.6, [0.3, 1]); }, 2.2);
    for (const [x, y, a] of [[10, 12, -2.5], [46, 37, 0.7], [11, 35, 2.5]]) {
      part(() => {
        const ca = Math.cos(a), sa = Math.sin(a);
        poly([[x - ca * 7, y - sa * 7], [x - sa * 4, y + ca * 4], [x + ca * 7, y + sa * 7], [x + sa * 4, y - ca * 4]], 0.22);
        line(x - ca * 5, y - sa * 5, x + ca * 5, y + sa * 5, 0.95, 1.5);
        for (const d of [-2, 1.6]) for (const s of [-1, 1]) line(x + ca * d, y + sa * d, x + ca * (d + 2) - sa * s * 2, y + sa * (d + 2) + ca * s * 2, 0.75, 1.1);
      }, 2);
    }
    // 揺れる下がり房
    [[18, 5, 0], [27, 4, 1], [37, 5, 2]].forEach(([x, n, k]) => {
      const sway = d => Math.sin(t * TAU * 2 - d * 0.55 + k * 0.8) * d * 0.55;
      const y0 = 34 + (k === 1 ? 4 : 0);
      for (let d = 1; d <= n; d++) {
        const xx = x + sway(d), y = y0 + d * 4.4;
        part(() => poly([[xx, y - 3], [xx + 3, y], [xx, y + 2.6], [xx - 3, y]], (px) => px < xx ? (d % 2 ? 0.68 : 1) : (d % 2 ? 0.36 : 0.8)), 2);
      }
      const xe = x + sway(n + 1), ye = y0 + (n + 1) * 4.4;
      part(() => { ell(xe, ye, 2.3, 2.7, [0.3, 1]); line(xe - 1.6, ye + 1, xe + 1.6, ye + 1, B, 1.2); }, 2);
      if ((Math.floor(f / 4) + k) % 3 === 0) spark(xe + 3.6, ye - 1, 1.8, 1.6);
    });
    flower(48, 27, 8, 11, 4.2, 0.16, 0.5, 0.4, 3);
    flower(25, 24, 8, 17, 6.4, 0.62, 1, 0.05, 5);
    flower(25, 24, 6, 9, 4, 0.18, 0.52, 0.5, 3.4);
    flower(44, 13, 5, 8, 3.8, 0.6, 1, -0.3, 2.4);
    const g1 = Math.floor(f / 8) % 6;
    const spots = [[20, 12], [53, 22], [44, 9], [12, 28], [30, 19], [55, 34]];
    spark(spots[g1][0], spots[g1][1], (f % 8) < 4 ? 3.6 : 2.2);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    wipe(base);
    scene(f, f / N);
    return present();
  };
})();
return tsumami_zaiku_mono;
},
function(){
const kairanban_mono = (() => {
  // 回覧板 1bit 12fps 48コマ
  const D = 72, M = 2;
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
    const count = f < 36 ? 1 + Math.floor(f / 6) : 0;
    const flip = f < 36 ? 0 : (f - 35) / 13;
    // 板
    part(() => {
      poly([[12, 8], [56, 8], [58, 10], [58, 61], [56, 63], [12, 63], [10, 61], [10, 10]], (x, y) => x < 13 || y < 10 ? 0.6 : x > 55 || y > 60 ? 0.12 : 0.3);
    }, 2.5);
    part(() => rect(15, 16, 39, 45, 0.75), 2);
    // 用紙と丸い確認印
    part(() => {
      rect(14, 14, 39, 45, (x) => x > 50 ? 0.82 : 1);
      rect(18, 19, 24, 3, B);
      for (let y = 25; y <= 33; y += 4) rect(18, y, y === 33 ? 20 : 31, 0.9, 0.3);
      for (let r = 0; r <= 2; r++) line(15.5, 36.6 + r * 10, 51.5, 36.6 + r * 10, B, 1.5);
      for (let c = 0; c <= 3; c++) line(15.5 + c * 12, 36.6, 15.5 + c * 12, 56.6, B, 1.5);
      for (let i = 0; i < count && i < 6; i++) {
        const x = 16 + (i % 3) * 12 + 5.5, y = 37 + Math.floor(i / 3) * 10 + 4.6;
        const pop = i === count - 1 && f % 6 < 2 ? 0.6 : 0;
        arc(x, y, 3.8 + pop, 3.8 + pop * 0.6, 0, TAU, B, 3);
        line(x - 1.8, y - 0.8, x + 1.8, y - 0.8, B, 1.6);
        line(x, y - 2.2, x, y + 2, B, 1.6);
        line(x - 1.8, y + 1.8, x + 1.8, y + 1.8, B, 1.6);
      }
    }, 2.2);
    // めくれる紙
    if (flip > 0) {
      const h = Math.round(45 * (1 - flip));
      if (h > 1) part(() => {
        const curl = Math.sin(flip * Math.PI) * 7;
        poly([[14, 14], [53, 14], [53 + curl * 0.6, 14 + h], [14 - curl * 0.3, 14 + h - curl * 0.6]], (x, y) => y > 14 + h - 6 ? 0.66 : 0.93);
        for (let y = 20; y < 14 + h - 8; y += 4) rect(19, y, 28, 0.9, 0.45);
        seg(14 - curl * 0.3, 14 + h - curl * 0.6, 53 + curl * 0.6, 14 + h, 1.4, 1.4, W);
      }, 2.5);
    }
    // 銀の留め具
    part(() => {
      part(() => { ell(34, 7.4, 6, 4, [0.35, 1]); ell(34, 6.4, 2, 1.6, B); }, 2);
      rect(22, 8, 24, 8, (x, y) => y < 10 ? 1 : y > 13 ? 0.35 : 0.72);
      for (const x of [26, 42]) ell(x, 12, 1.3, 1.3, B);
      line(24, 10.6, 44, 10.6, W, 1.4);
    }, 2.5);
    if (count > 0 && f % 6 < 3) {
      const i = count - 1, x = 16 + (i % 3) * 12, y = 37 + Math.floor(i / 3) * 10;
      spark(x + 10.4, y + 1, 3);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    wipe(base);
    scene(f, f / N);
    return present();
  };
})();
return kairanban_mono;
},
function(){
const boxing_gong_mono = (() => {
  // 試合開始のゴング 1bit 12fps 48コマ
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
    const h = f % 24;
    const since = h >= 8 ? h - 8 : h + 16;
    const vib = since < 10 ? [2, -2, 1, -1, 1, -1, 1, 0, 0, 0][since] : 0;
    // 台座
    part(() => {
      rect(25, 44, 8, 13, cyl(24.5, 33, 0.1, 0.65));
      poly([[13, 56], [45, 56], [50, 63], [8, 63]], (x, y) => y < 58 ? 0.6 : y > 61 ? 0.1 : 0.32);
      rect(21, 53, 16, 3, (x, y) => y < 54 ? 1 : 0.6);
    }, 2.5);
    // 真鍮の半球の鐘
    const cx = 29 + vib, cy = 27;
    part(() => {
      ell(cx, cy, 22, 22, [0.08, 0.72]);
      part(() => ell(cx, cy, 18.5, 18.5, [0.3, 1]), 1.6);
      arc(cx, cy, 13, 13, 0, TAU, B, 1.6);
      arc(cx, cy, 11.8, 11.8, 2.9, 5.2, W, 1.8);
      part(() => { ell(cx, cy, 6.5, 6.5, [0.2, 1]); ell(cx - 2, cy - 2.6, 1.7, 1.5, W); }, 2.2);
      arc(cx, cy, 15.6, 15.6, 3.4, 4.2, W, 3);
      for (let k = 0; k < 4; k++) {
        const a = 0.78 + k * TAU / 4;
        part(() => { ell(cx + Math.cos(a) * 19.8, cy + Math.sin(a) * 19.8, 1.6, 1.6, W); }, 1.6);
      }
    }, 2.5);
    // 槌
    const open = h >= 4 && h < 8 ? 1 - (h - 3) / 5 : h === 8 || h === 9 ? 0 : h > 9 ? Math.min(1, (h - 9) / 5) : 1;
    const hx = 45 + open * 9 + vib * 0.3, hy = 37 + open * 3;
    part(() => { seg(hx, hy, hx + 7 + (1 - open) * 4, hy + 18 - open * 2, 1.8, 2.2, 0.66); line(hx + 1, hy + 2, hx + 8 + (1 - open) * 4, hy + 17 - open * 2, 0.95, 1.6); }, 2.5);
    part(() => {
      seg(hx - 4, hy + 1, hx + 4, hy - 2, 4.2, 4.2, (x, y) => y < hy - 2 ? 0.55 : y > hy + 1 ? 0.08 : 0.26);
      part(() => ell(hx - 4, hy + 1, 2.4, 3.6, [0.5, 1]), 1.5);
    }, 2.5);
    if (since < 3) spark(43 + vib, 36, 8 - since, 2.5);
    // 広がる音の輪
    if (since < 14) {
      for (let k = 0; k < 2; k++) {
        const r = 25 + since * 0.8 - k * 4;
        if (r < 24) continue;
        for (const a of [Math.PI, -1.15]) part(() => arc(cx, cy, r, r, a - 0.5, a + 0.5, W, k ? 2.2 : 3), 1.4);
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    wipe(base);
    scene(f, f / N);
    return present();
  };
})();
return boxing_gong_mono;
},
function(){
const pinch_hanger_mono = (() => {
  // ピンチハンガー 1bit 12fps 48コマ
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
    const th = 0.45 + 0.3 * Math.sin(t * TAU);
    const cx = 34, cy = 22;
    const P = (u, v) => {
      const x = u * Math.cos(th) - v * Math.sin(th), z = u * Math.sin(th) + v * Math.cos(th);
      return [cx + x * 21, cy + z * 6.5, z];
    };
    const corner = [P(-1, -1), P(1, -1), P(1, 1), P(-1, 1)];
    const bar = (a, b) => part(() => {
      seg(a[0], a[1], b[0], b[1], 1.8, 1.8, 0.55);
      line(a[0], a[1] - 0.8, b[0], b[1] - 0.8, W, 2);
    }, 2.2);
    // 柄の違う靴下
    const sock = (p, style, k) => {
      const sway = Math.sin(t * TAU * 2 + k * 1.4) * 2.6;
      const x = p[0], y = p[1] + 8;
      const fill = (px, py) => {
        if (style === 0) return Math.floor((py - y) / 3) % 3 === 1 ? 1 : 0.32;
        if (style === 1) return (Math.floor((px + 60) / 2.4) + Math.floor((py + 60) / 2.4)) % 2 ? 0.92 : 0.5;
        if (style === 2) return Math.floor((px - y + py + 60) / 2.6) % 2 ? 0.14 : 0.45;
        return ((px - x + 60) % 3.4 < 1.4 && (py - y + 60) % 3.4 < 1.4) ? 0.15 : 0.95;
      };
      part(() => {
        const hx = x + sway * 0.6, side = k % 2 ? 1 : -1;
        seg(x, y, hx, y + 14, 3.6, 3.4, fill);
        seg(hx, y + 14, hx + side * 5 + sway * 0.4, y + 18, 3.8, 3, fill);
        ell(hx + side * 6 + sway * 0.4, y + 18, 2.7, 2.7, 0.75);
        ell(hx - side * 1, y + 16, 2, 2, 0.75);
        rect(Math.round(x) - 3.4, y - 1.4, 7.6, 3.2, (px) => Math.floor((px + 60) / 1.2) % 2 ? 1 : 0.6);
      }, 2.2);
    };
    const clip = (p, tone, k) => {
      const sway = Math.sin(t * TAU * 2 + k * 1.4) * 1.4;
      part(() => {
        line(p[0], p[1], p[0] + sway * 0.5, p[1] + 4, 0.9, 1.6);
        seg(p[0] + sway, p[1] + 5, p[0] + sway, p[1] + 9, 1.8, 1.4, tone);
        line(p[0] + sway, p[1] + 6, p[0] + sway, p[1] + 9.6, tone > 0.5 ? B : W, 1.1);
      }, 2);
    };
    const CC = [0.3, 1, 0.55, 0.15, 0.8];
    const items = [];
    [[-0.62, -1], [0.62, -1], [-0.55, 1], [0.55, 1]].forEach(([u, v], k) => { const p = P(u, v); items.push({ z: p[2], fn: () => sock(p, k, k) }); });
    [[0, -1], [-1, -0.35], [-1, 0.45], [1, -0.35], [1, 0.45], [0, 1], [-1, 1], [1, 1]].forEach(([u, v], k) => {
      const p = P(u, v); items.push({ z: p[2] + 0.01, fn: () => clip(p, CC[k % 5], k) });
    });
    // 吊りひもとフック
    part(() => { for (const c of corner) line(cx, 9, c[0], c[1], 0.95, 1.8); }, 2);
    part(() => {
      arc(cx, 6.5, 3.2, 3.2, -Math.PI, 0.9, 0.7, 4);
      ell(cx, 10.5, 2.6, 2, [0.3, 1]);
    }, 2);
    items.filter(i => i.z < 0).sort((a, b) => a.z - b.z).forEach(i => i.fn());
    for (let k = 0; k < 4; k++) if (corner[k][2] + corner[(k + 1) % 4][2] < 0) bar(corner[k], corner[(k + 1) % 4]);
    for (let k = 0; k < 4; k++) if (corner[k][2] + corner[(k + 1) % 4][2] >= 0) bar(corner[k], corner[(k + 1) % 4]);
    items.filter(i => i.z >= 0).sort((a, b) => a.z - b.z).forEach(i => i.fn());
    // 風
    for (let k = 0; k < 3; k++) {
      const x = 4 + (f + k * 16) % 48, y = 47 + k * 6;
      if (k !== 1 || f % 24 < 16) {
        const p = [];
        for (let i = 0; i < 6; i++) p.push([x + i, y + Math.sin(i * 0.8)]);
        part(() => path(p, W, 2.4), 1.4);
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    wipe(base);
    scene(f, f / N);
    return present();
  };
})();
return pinch_hanger_mono;
}
]);
