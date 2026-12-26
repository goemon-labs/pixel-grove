window.pixelBatch("5291-mono",[
function(){
const grape_stomper_mono = (() => {
  const S = 76;
  const D = 156, N = 48, TAU = Math.PI * 2, k = D / S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(D * D), lay = new Uint8Array(D * D), list = new Int32Array(D * D);
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const OFF = [
    [-1, 1, -D, D],
    [-1, 1, -D, D, -D - 1, -D + 1, D - 1, D + 1, -2, 2, -2 * D, 2 * D]
  ];
  let cnt = 0, inPart = false;
  const post = [];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const hash = (a, b) => {
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const HX = x => (x + 0.5) * k - 0.5;
  // 濃さ d（0=白, 1=黒）を組織的ディザで2値化して置く
  function put(X, Y, d) {
    if (X < 0 || Y < 0 || X >= D || Y >= D) return;
    const i = Y * D + X, c = d * 16 > BAY[(Y & 3) * 4 + (X & 3)] + 0.5 ? 2 : 1;
    if (inPart) { if (!lay[i]) list[cnt++] = i; lay[i] = c; }
    else main[i] = c;
  }
  // 素材：数値=平塗り, 配列=[明部, 影部], 関数=模様
  function tone(m, light, x, y, X, Y) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(x, y, X, Y, light);
    const s = (0.74 - light) * 1.7;
    return m[0] + (m[1] - m[0]) * (s < 0 ? 0 : s > 1 ? 1 : s);
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(HX(x0) - 1)), xb = Math.min(D - 1, Math.ceil(HX(x1) + 1));
    const ya = Math.max(0, Math.floor(HX(y0) - 1)), yb = Math.min(D - 1, Math.ceil(HX(y1) + 1));
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / k - 0.5;
      for (let X = xa; X <= xb; X++) {
        const v = fn((X + 0.5) / k - 0.5, y, X, Y);
        if (v != null) put(X, Y, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y, X, Y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return null;
      return tone(m, 0.08 - 0.45 * dx / R - 0.55 * dy / R + 0.68 * Math.sqrt(1 - d), x, y, X, Y);
    });
  }
  function poly(p, m) {
    let a = 999, b = 999, e = -999, f = -999;
    const q = p.map(v => {
      a = Math.min(a, v[0]); e = Math.max(e, v[0]); b = Math.min(b, v[1]); f = Math.max(f, v[1]);
      return [HX(v[0]), HX(v[1])];
    });
    const ya = Math.max(0, Math.ceil(HX(b))), yb = Math.min(D - 1, Math.floor(HX(f)));
    const xs = [];
    for (let Y = ya; Y <= yb; Y++) {
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const s = q[i], t = q[j];
        if ((s[1] > Y) !== (t[1] > Y)) xs.push((t[0] - s[0]) * (Y - s[1]) / (t[1] - s[1]) + s[0]);
      }
      xs.sort((m1, m2) => m1 - m2);
      const y = (Y + 0.5) / k - 0.5;
      for (let n = 0; n + 1 < xs.length; n += 2) {
        for (let X = Math.ceil(xs[n]); X <= xs[n + 1]; X++) {
          const x = (X + 0.5) / k - 0.5;
          const v = tone(m, 1 - 0.45 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1), x, y, X, Y);
          if (v != null) put(X, Y, v);
        }
      }
    }
  }
  function rect(x0, y0, w, h, m) {
    const xa = Math.round(x0 * k), xb = Math.round((x0 + w) * k), ya = Math.round(y0 * k), yb = Math.round((y0 + h) * k);
    for (let Y = ya; Y < yb; Y++) {
      for (let X = xa; X < xb; X++) {
        const x = (X + 0.5) / k - 0.5, y = (Y + 0.5) / k - 0.5;
        const v = tone(m, 1 - Math.abs((X - xa) / (xb - xa) - 0.3) * 1.35, x, y, X, Y);
        if (v != null) put(X, Y, v);
      }
    }
  }
  function px(x, y, d) { rect(Math.round(x), Math.round(y), 1, 1, d); }
  function seg(x0, y0, x1, y1, r0, r1, m) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2), R = Math.max(r0, r1) + 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny * 1.3 > 0) { nx = -nx; ny = -ny; }
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      return tone(m, 0.52 + 0.48 * (ex * nx + ey * ny) / (r || 1), x, y, X, Y);
    });
  }
  function curve(a, b, c, r0, r1, m) {
    let p = a;
    for (let i = 1; i <= 8; i++) {
      const t = i / 8, u = 1 - t;
      const q = [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
      seg(p[0], p[1], q[0], q[1], r0 + (r1 - r0) * (i - 1) / 8, r0 + (r1 - r0) * t, m);
      p = q;
    }
  }
  // 太さ w（実ピクセル）の線
  function line(x0, y0, x1, y1, d, w) {
    const s = w || 2, ax = HX(x0), ay = HX(y0), bx = HX(x1), by = HX(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const h = (s - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n - h), Y = Math.round(ay + (by - ay) * i / n - h);
      for (let v = 0; v < s; v++) for (let u = 0; u < s; u++) put(X + u, Y + v, d);
    }
  }
  // 半径 r（実ピクセル）の丸
  function dot(x, y, r, d) {
    const cx = Math.round(HX(x)), cy = Math.round(HX(y)), R = Math.ceil(r);
    for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) if (u * u + v * v <= r * r + 0.3) put(cx + u, cy + v, d);
  }
  // 輪郭つきの部品を重ねる
  function part(fn, thin) {
    inPart = true; cnt = 0;
    fn();
    inPart = false;
    const off = OFF[thin ? 0 : 1];
    for (let j = 0; j < cnt; j++) {
      const i = list[j];
      if (lay[i - 1] && lay[i + 1] && lay[i - D] && lay[i + D]) continue;
      for (let n = 0; n < off.length; n++) {
        const t = i + off[n];
        if (main[t] && !lay[t]) main[t] = 2;
      }
    }
    for (let j = 0; j < cnt; j++) { const i = list[j]; main[i] = lay[i]; }
    for (let j = 0; j < cnt; j++) lay[list[j]] = 0;
  }
  // 光・しぶき・湯気（最後に黒縁つきの白で描く）
  function spark(x, y, r) {
    post.push(() => {
      const L = Math.round(r * k) + 2;
      const cx = Math.round(HX(x)), cy = Math.round(HX(y));
      for (let i = -L; i <= L; i++) for (let j = -1; j <= 1; j++) { put(cx + i, cy + j, 1); put(cx + j, cy + i, 1); }
      for (let v = -3; v <= 3; v++) for (let u = -3; u <= 3; u++) if (Math.abs(u) + Math.abs(v) <= 3) put(cx + u, cy + v, 1);
      for (let i = -L + 1; i <= L - 1; i++) { put(cx + i, cy, 0); put(cx, cy + i, 0); }
      for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) put(cx + u, cy + v, 0);
    });
  }
  function glint(x, y, r) {
    post.push(() => { const s = r || 1.2; dot(x, y, s + 1.5, 1); dot(x, y, s, 0); });
  }
  function stroke(pts, w, ink) {
    post.push(() => {
      for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], ink ? 0 : 1, w + 2);
      for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], ink ? 1 : 0, w);
    });
  }
  function render(f) {
    main.fill(0);
    post.length = 0;
    scene(f);
    const off = OFF[1];
    for (let i = D; i < D * D - D; i++) {
      const v = main[i];
      if (!v || v === 3) continue;
      if (main[i - 1] && main[i + 1] && main[i - D] && main[i + D]) continue;
      for (let n = 0; n < off.length; n++) if (!main[i + off[n]]) main[i + off[n]] = 3;
    }
    for (let n = 0; n < post.length; n++) post[n]();
    for (let i = 0; i < D * D; i++) out[i] = main[i] === 0 ? 0 : main[i] === 1 ? 0xfffbffff : 0xff1a1010;
  }
  // 葡萄踏みの娘
  const WD = [0.15, 0.8], SKIN = [0, 0.4], GRP = [0.3, 1], HAIR = [0.5, 0.95], DRESS = [0.35, 0.85];
  function scene(f) {
    const ph = f * TAU / 24;
    const s = Math.sin(ph);
    const l = Math.round(Math.max(0, s) * 7), r = Math.round(Math.max(0, -s) * 7);
    const bob = Math.abs(s) > 0.6 ? -1 : 0;
    part(() => {
      ell(35, 50, 27, 6, WD);
      ell(35, 50, 24, 4.4, 0.75);
    });
    for (const [x, lift, d] of [[29, l, -1], [42, r, 1]]) {
      part(() => {
        seg(x + d, 33 + bob, x + d * (2 + lift * 0.6), 43 - lift * 0.5, 3.8, 3.2, SKIN);
        seg(x + d * (2 + lift * 0.6), 43 - lift * 0.5, x, 52 - lift, 3, 2.4, SKIN);
        ell(x + d * 2, 52 - lift, 4.2, 2.4, SKIN);
      });
      if (lift > 1) for (let i = 0; i < 3; i++) dot(x + d * 2 - 2 + i * 2, 53 - lift, 1.4, 0.85);
    }
    const grape = (x, y) => part(() => { ell(x, y, 3.1, 3, GRP); dot(x - 1, y - 1, 1.3, 0); }, true);
    for (let i = 0; i < 9; i++) grape(15 + i * 5 + (i % 2), 51 + (i % 2));
    for (let i = 0; i < 8; i++) grape(18 + i * 5, 54 + (i % 2));
    part(() => {
      poly([[29, 20 + bob], [42, 20 + bob], [43, 30 + bob], [28, 30 + bob]], [0, 0.3]);
      poly([[30, 26 + bob], [41, 26 + bob], [42, 31 + bob], [29, 31 + bob]], 0.9);
      for (let y = 27; y < 31; y += 1.5) line(33.6, y + bob, 37.4, y + 1 + bob, 0, 1);
      poly([[28, 29 + bob], [43, 29 + bob], [51, 35 + bob], [46, 34 + bob], [41, 37 + bob], [35.5, 33 + bob], [30, 37 + bob], [25, 34 + bob], [20, 35 + bob]], DRESS);
      line(30, 32 + bob, 24, 36 + bob, 1, 1); line(41, 32 + bob, 47, 36 + bob, 1, 1);
      line(35.5, 30 + bob, 35.5, 34 + bob, 1, 1);
      line(21, 34 + bob, 25, 33 + bob, 0, 2); line(46, 33 + bob, 50, 34 + bob, 0, 2);
    });
    for (const d of [-1, 1]) {
      const sx = 35.5 + d * 7;
      part(() => {
        ell(sx, 22 + bob, 3.6, 3.6, [0, 0.35]);
        seg(sx + d, 23 + bob, sx + d * 8, 28 + bob, 2.4, 2, SKIN);
        seg(sx + d * 8, 28 + bob, sx + d * 6, 35 + bob - (d < 0 ? l : r) * 0.3, 2, 1.8, SKIN);
      });
    }
    const hy = 13 + bob;
    part(() => {
      ell(35.5, hy, 10, 9.6, HAIR);
      curve([43, hy + 1], [53, hy + 4 + s * 2], [50 + s, hy + 14], 3.6, 1.2, HAIR);
      curve([44, hy + 2], [51, hy + 5 + s * 2], [50 + s, hy + 11], 0.4, 0.4, 0);
    });
    part(() => ell(35.5, hy + 2, 7.6, 7, SKIN));
    part(() => {
      scan(25, hy - 10, 47, hy - 2, (x, y) => {
        const dx = (x - 35.5) / 10, dy = (y - hy) / 9.6;
        return dx * dx + dy * dy <= 1 && y <= hy - 3 - (Math.abs(x - 36) > 5 ? -2 : 0) ? (x < 38 ? 0 : 0.22) : null;
      });
      line(28, hy - 5, 43, hy - 5, 1, 3);
      for (let x = 29; x < 43; x += 3) dot(x, hy - 5, 0.5, 0);
    });
    for (const ex of [31, 38]) {
      if (f % 48 > 20 && f % 48 < 32) { line(ex - 0.4, hy + 3, ex + 1, hy + 1.8, 1, 2); line(ex + 1, hy + 1.8, ex + 2.4, hy + 3, 1, 2); }
      else { rect(ex, hy + 1, 2, 3, 1); dot(ex + 0.3, hy + 1.5, 0.8, 0); }
    }
    for (const x of [29, 41]) { line(x, hy + 5.4, x + 0.6, hy + 4.8, 1, 1); line(x + 1.4, hy + 5.4, x + 2, hy + 4.8, 1, 1); }
    line(34, hy + 6.2, 37.4, hy + 6.2, 1, 2); line(35, hy + 7.4, 36.4, hy + 7.4, 1, 1);
    part(() => {
      scan(6, 46, 64, 70, (x, y) => {
        const u = (x - 35) / 27, e = Math.sqrt(Math.max(0, 1 - u * u));
        const top = 50 + 5.6 * e, bot = 60 + 7 * e;
        if (Math.abs(u) > 1 || y < top || y > bot) return null;
        const v = clamp(Math.abs(u + 0.4) * 0.66, 0, 1);
        const a = y - top, b = bot - y;
        if ((a > 2 && a < 5) || (b > 1.5 && b < 4.5)) {
          const edge = (a > 2 && a < 2.6) || (a < 5 && a > 4.4) || (b > 1.5 && b < 2.1) || (b < 4.5 && b > 3.9);
          return edge ? 1 : v * 0.9;
        }
        const g = (x + 3) % 8;
        return g < 0.6 ? 1 : g < 1.3 ? 0.05 : clamp(0.3 + v + (Math.abs(g - 4.5 - Math.sin(y * 0.7) * 0.7) < 0.25 ? 0.5 : 0), 0, 1);
      });
      scan(8, 49, 62, 58, (x, y) => {
        const u = (x - 35) / 27, e = Math.sqrt(Math.max(0, 1 - u * u));
        return Math.abs(u) <= 1 && y >= 50 + 4.4 * e && y <= 50 + 6 * e ? (x < 35 ? 0 : 0.3) : null;
      });
    });
    part(() => { rect(49, 60, 5, 4, [0, 0.55]); rect(51, 57, 2, 3, [0, 0.55]); });
    part(() => {
      curve([54, 62], [60, 61], [62, 67], 1.4, 1.6, (x, y) => (y * 2 - f * 2 + 960) % 8 < 3 ? 0.1 : 0.9);
      ell(61, 67, 6, 1.6, 0.8);
    });
    glint(58 + (f % 6 < 3 ? 0 : 1), 66, 0.8);
    for (const [x, t] of [[29, (f + 12) % 24], [42, f % 24]]) {
      if (t < 8) {
        for (let i = 0; i < 6; i++) {
          const d = (i - 2.5) * (1 + t * 0.55), y = 49 - t * (2.4 - Math.abs(i - 2.5) * 0.4) + t * t * 0.22;
          post.push(() => { dot(x + d * 1.3, y, 2.6, 0); dot(x + d * 1.3, y, 1.6, 1); });
        }
      }
    }
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return grape_stomper_mono;
},
function(){
const background_blur_mono = (() => {
  const S = 74;
  const D = 156, N = 48, TAU = Math.PI * 2, k = D / S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(D * D), lay = new Uint8Array(D * D), list = new Int32Array(D * D);
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const OFF = [
    [-1, 1, -D, D],
    [-1, 1, -D, D, -D - 1, -D + 1, D - 1, D + 1, -2, 2, -2 * D, 2 * D]
  ];
  let cnt = 0, inPart = false;
  const post = [];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const hash = (a, b) => {
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const HX = x => (x + 0.5) * k - 0.5;
  // 濃さ d（0=白, 1=黒）を組織的ディザで2値化して置く
  function put(X, Y, d) {
    if (X < 0 || Y < 0 || X >= D || Y >= D) return;
    const i = Y * D + X, c = d * 16 > BAY[(Y & 3) * 4 + (X & 3)] + 0.5 ? 2 : 1;
    if (inPart) { if (!lay[i]) list[cnt++] = i; lay[i] = c; }
    else main[i] = c;
  }
  // 素材：数値=平塗り, 配列=[明部, 影部], 関数=模様
  function tone(m, light, x, y, X, Y) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(x, y, X, Y, light);
    const s = (0.74 - light) * 1.7;
    return m[0] + (m[1] - m[0]) * (s < 0 ? 0 : s > 1 ? 1 : s);
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(HX(x0) - 1)), xb = Math.min(D - 1, Math.ceil(HX(x1) + 1));
    const ya = Math.max(0, Math.floor(HX(y0) - 1)), yb = Math.min(D - 1, Math.ceil(HX(y1) + 1));
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / k - 0.5;
      for (let X = xa; X <= xb; X++) {
        const v = fn((X + 0.5) / k - 0.5, y, X, Y);
        if (v != null) put(X, Y, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y, X, Y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return null;
      return tone(m, 0.08 - 0.45 * dx / R - 0.55 * dy / R + 0.68 * Math.sqrt(1 - d), x, y, X, Y);
    });
  }
  function poly(p, m) {
    let a = 999, b = 999, e = -999, f = -999;
    const q = p.map(v => {
      a = Math.min(a, v[0]); e = Math.max(e, v[0]); b = Math.min(b, v[1]); f = Math.max(f, v[1]);
      return [HX(v[0]), HX(v[1])];
    });
    const ya = Math.max(0, Math.ceil(HX(b))), yb = Math.min(D - 1, Math.floor(HX(f)));
    const xs = [];
    for (let Y = ya; Y <= yb; Y++) {
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const s = q[i], t = q[j];
        if ((s[1] > Y) !== (t[1] > Y)) xs.push((t[0] - s[0]) * (Y - s[1]) / (t[1] - s[1]) + s[0]);
      }
      xs.sort((m1, m2) => m1 - m2);
      const y = (Y + 0.5) / k - 0.5;
      for (let n = 0; n + 1 < xs.length; n += 2) {
        for (let X = Math.ceil(xs[n]); X <= xs[n + 1]; X++) {
          const x = (X + 0.5) / k - 0.5;
          const v = tone(m, 1 - 0.45 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1), x, y, X, Y);
          if (v != null) put(X, Y, v);
        }
      }
    }
  }
  function rect(x0, y0, w, h, m) {
    const xa = Math.round(x0 * k), xb = Math.round((x0 + w) * k), ya = Math.round(y0 * k), yb = Math.round((y0 + h) * k);
    for (let Y = ya; Y < yb; Y++) {
      for (let X = xa; X < xb; X++) {
        const x = (X + 0.5) / k - 0.5, y = (Y + 0.5) / k - 0.5;
        const v = tone(m, 1 - Math.abs((X - xa) / (xb - xa) - 0.3) * 1.35, x, y, X, Y);
        if (v != null) put(X, Y, v);
      }
    }
  }
  function px(x, y, d) { rect(Math.round(x), Math.round(y), 1, 1, d); }
  function seg(x0, y0, x1, y1, r0, r1, m) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2), R = Math.max(r0, r1) + 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny * 1.3 > 0) { nx = -nx; ny = -ny; }
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      return tone(m, 0.52 + 0.48 * (ex * nx + ey * ny) / (r || 1), x, y, X, Y);
    });
  }
  function curve(a, b, c, r0, r1, m) {
    let p = a;
    for (let i = 1; i <= 8; i++) {
      const t = i / 8, u = 1 - t;
      const q = [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
      seg(p[0], p[1], q[0], q[1], r0 + (r1 - r0) * (i - 1) / 8, r0 + (r1 - r0) * t, m);
      p = q;
    }
  }
  // 太さ w（実ピクセル）の線
  function line(x0, y0, x1, y1, d, w) {
    const s = w || 2, ax = HX(x0), ay = HX(y0), bx = HX(x1), by = HX(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const h = (s - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n - h), Y = Math.round(ay + (by - ay) * i / n - h);
      for (let v = 0; v < s; v++) for (let u = 0; u < s; u++) put(X + u, Y + v, d);
    }
  }
  // 半径 r（実ピクセル）の丸
  function dot(x, y, r, d) {
    const cx = Math.round(HX(x)), cy = Math.round(HX(y)), R = Math.ceil(r);
    for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) if (u * u + v * v <= r * r + 0.3) put(cx + u, cy + v, d);
  }
  // 輪郭つきの部品を重ねる
  function part(fn, thin) {
    inPart = true; cnt = 0;
    fn();
    inPart = false;
    const off = OFF[thin ? 0 : 1];
    for (let j = 0; j < cnt; j++) {
      const i = list[j];
      if (lay[i - 1] && lay[i + 1] && lay[i - D] && lay[i + D]) continue;
      for (let n = 0; n < off.length; n++) {
        const t = i + off[n];
        if (main[t] && !lay[t]) main[t] = 2;
      }
    }
    for (let j = 0; j < cnt; j++) { const i = list[j]; main[i] = lay[i]; }
    for (let j = 0; j < cnt; j++) lay[list[j]] = 0;
  }
  // 光・しぶき・湯気（最後に黒縁つきの白で描く）
  function spark(x, y, r) {
    post.push(() => {
      const L = Math.round(r * k) + 2;
      const cx = Math.round(HX(x)), cy = Math.round(HX(y));
      for (let i = -L; i <= L; i++) for (let j = -1; j <= 1; j++) { put(cx + i, cy + j, 1); put(cx + j, cy + i, 1); }
      for (let v = -3; v <= 3; v++) for (let u = -3; u <= 3; u++) if (Math.abs(u) + Math.abs(v) <= 3) put(cx + u, cy + v, 1);
      for (let i = -L + 1; i <= L - 1; i++) { put(cx + i, cy, 0); put(cx, cy + i, 0); }
      for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) put(cx + u, cy + v, 0);
    });
  }
  function glint(x, y, r) {
    post.push(() => { const s = r || 1.2; dot(x, y, s + 1.5, 1); dot(x, y, s, 0); });
  }
  function stroke(pts, w, ink) {
    post.push(() => {
      for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], ink ? 0 : 1, w + 2);
      for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], ink ? 1 : 0, w);
    });
  }
  function render(f) {
    main.fill(0);
    post.length = 0;
    scene(f);
    const off = OFF[1];
    for (let i = D; i < D * D - D; i++) {
      const v = main[i];
      if (!v || v === 3) continue;
      if (main[i - 1] && main[i + 1] && main[i - D] && main[i + D]) continue;
      for (let n = 0; n < off.length; n++) if (!main[i + off[n]]) main[i + off[n]] = 3;
    }
    for (let n = 0; n < post.length; n++) post[n]();
    for (let i = 0; i < D * D; i++) out[i] = main[i] === 0 ? 0 : main[i] === 1 ? 0xfffbffff : 0xff1a1010;
  }
  // 背景ぼかし切替
  const SKIN = [0, 0.4], HAIR = [0.65, 1], SWE = [0.4, 0.85];
  const BOOKS = [0.75, 0.3, 0.05, 0.9, 0.5, 0.15, 0, 0.65];
  function shelf(x, y) {
    for (const top of [9, 24, 39]) {
      if (y >= top + 12.5 && y < top + 14.5) return y < top + 13.5 ? 0 : 1;
    }
    const row = y < 23.5 ? 0 : y < 38.5 ? 1 : 2;
    const base = [21.5, 36.5, 51.5][row];
    const bx = x + row * 2, id = Math.floor(bx / 4), m = bx - id * 4;
    const h = 8 + ((id * 5 + row * 3) % 5);
    if ((id + row * 2) % 7 === 3) {
      const dx = m + (id % 2 ? 0 : 1) - 2;
      if (y > base - 4.5) return dx < 0 ? 0.25 : 0.65;
      if (y > base - 10 && Math.hypot(dx, y - base + 7) < 3.4) return (x + y * 1.4) % 3 < 1.4 ? 0.2 : 0.9;
      return 0.85;
    }
    if (y < base - h) return 0.85;
    if (m < 0.8) return 1;
    if ((y > base - h + 1.4 && y < base - h + 2.6) || (y > base - 3.4 && y < base - 2.4)) return BOOKS[(id * 3 + row * 5) & 7] > 0.5 ? 0 : 1;
    return BOOKS[(id * 3 + row * 5) & 7];
  }
  function scene(f) {
    const q = (f + 8) % 48;
    const on = q < 24;
    const wipe = on ? Math.min(1, (q + 1) / 6) : Math.max(0, 1 - (q - 23) / 6);
    const wx = 7 + Math.round(wipe * 58);
    part(() => {
      scan(4, 5, 67, 66, (x, y) => {
        const cx = clamp(x, 10, 61), cy = clamp(y, 11, 60);
        const d = Math.hypot(x - cx, y - cy);
        if (d > 6.2) return null;
        return d > 5 ? 1 : y > 53 ? 0.2 : 0;
      });
    });
    const edgeX = on ? wx : 65 - Math.round((1 - wipe) * 58);
    scan(6.6, 7.6, 64.4, 52.4, (x, y) => {
      const blurred = on ? x < edgeX : (q >= 29 ? false : x >= edgeX);
      if (!blurred) return shelf(x, y) * 0.6;
      const bx = Math.floor((x - 6.6) / 5) * 5 + 9, by = Math.floor((y - 7.6) / 5) * 5 + 10;
      return shelf(bx, Math.min(by, 51)) * 0.6;
    });
    line(6.6, 7.6, 64.4, 7.6, 1, 2); line(6.6, 7.6, 6.6, 52.4, 1, 2); line(64.4, 7.6, 64.4, 52.4, 1, 2);
    if (q < 6 || (q >= 24 && q < 29)) { line(edgeX, 8, edgeX, 52, 1, 6); line(edgeX, 8, edgeX, 52, 0, 2); }
    const br = Math.round(Math.sin(f * TAU / 24) * 0.6);
    part(() => {
      poly([[17, 52], [19, 45], [26, 39 + br], [33, 37 + br], [42, 37 + br], [50, 40 + br], [55, 46], [56, 52]], SWE);
      seg(36, 33 + br, 36, 38 + br, 3.6, 3.6, SKIN);
      line(32, 38 + br, 37, 42 + br, 0, 4); line(37, 42 + br, 42, 38 + br, 0, 4);
      line(22, 47 + br, 24, 52, 1, 1); line(50, 47 + br, 48, 52, 1, 1);
    });
    part(() => ell(36, 23 + br, 12.4, 12.4, HAIR));
    part(() => ell(36, 27 + br, 9, 9.4, SKIN));
    part(() => {
      poly([[26, 24 + br], [27, 16 + br], [36, 13 + br], [46, 17 + br], [47, 26 + br], [43, 22 + br], [40, 18 + br], [36, 22 + br], [30, 23 + br], [28, 28 + br]], HAIR);
      curve([29, 19 + br], [34, 14 + br], [40, 16 + br], 0.4, 0.4, 0);
    });
    const blink = q > 38 && q < 41;
    for (const ex of [31, 39]) {
      if (blink) rect(ex, 28 + br, 3, 1, 1);
      else { rect(ex, 26 + br, 2, 4, 1); dot(ex + 0.2, 26.6 + br, 1, 0); }
      line(ex - 0.4, 24.6 + br, ex + 2, 24.4 + br, 1, 1);
    }
    for (const x of [28.6, 42]) { line(x, 32 + br, x + 0.6, 31 + br, 1, 1); line(x + 1.4, 32 + br, x + 2, 31 + br, 1, 1); }
    line(34, 33 + br, 35.4, 34.2 + br, 1, 2); line(35.4, 34.2 + br, 36.8, 34.2 + br, 1, 2); line(36.8, 34.2 + br, 38, 33 + br, 1, 2);
    // 切替スイッチ
    part(() => {
      seg(31, 59, 43, 59, 4, 4, on ? 0.9 : 0.15);
    });
    part(() => ell(31 + wipe * 12, 59, 3.2, 3.2, [0, 0.3]));
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) rect(14 + i * 3, 55 + j * 3, 2, 2, (i + j) % 2 ? 0.35 : on ? 0 : 1);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if (on && !((i + j) % 2)) { line(14 + i * 3, 55 + j * 3, 15 + i * 3, 55 + j * 3, 1, 1); line(14 + i * 3, 56 + j * 3, 15 + i * 3, 56 + j * 3, 1, 1); }
    ell(54, 59, 3.6, 3.6, 1); ell(54, 59, 2.4, 2.4, 0); ell(54, 59, 1.4, 1.4, q % 16 < 8 ? 1 : 0.35);
    if (q >= 5 && q < 10) spark(45, 55, q < 8 ? 1.6 : 0.6);
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return background_blur_mono;
},
function(){
const marmot_mono = (() => {
  const S = 70;
  const D = 156, N = 48, TAU = Math.PI * 2, k = D / S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(D * D), lay = new Uint8Array(D * D), list = new Int32Array(D * D);
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const OFF = [
    [-1, 1, -D, D],
    [-1, 1, -D, D, -D - 1, -D + 1, D - 1, D + 1, -2, 2, -2 * D, 2 * D]
  ];
  let cnt = 0, inPart = false;
  const post = [];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const hash = (a, b) => {
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const HX = x => (x + 0.5) * k - 0.5;
  // 濃さ d（0=白, 1=黒）を組織的ディザで2値化して置く
  function put(X, Y, d) {
    if (X < 0 || Y < 0 || X >= D || Y >= D) return;
    const i = Y * D + X, c = d * 16 > BAY[(Y & 3) * 4 + (X & 3)] + 0.5 ? 2 : 1;
    if (inPart) { if (!lay[i]) list[cnt++] = i; lay[i] = c; }
    else main[i] = c;
  }
  // 素材：数値=平塗り, 配列=[明部, 影部], 関数=模様
  function tone(m, light, x, y, X, Y) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(x, y, X, Y, light);
    const s = (0.74 - light) * 1.7;
    return m[0] + (m[1] - m[0]) * (s < 0 ? 0 : s > 1 ? 1 : s);
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(HX(x0) - 1)), xb = Math.min(D - 1, Math.ceil(HX(x1) + 1));
    const ya = Math.max(0, Math.floor(HX(y0) - 1)), yb = Math.min(D - 1, Math.ceil(HX(y1) + 1));
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / k - 0.5;
      for (let X = xa; X <= xb; X++) {
        const v = fn((X + 0.5) / k - 0.5, y, X, Y);
        if (v != null) put(X, Y, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y, X, Y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return null;
      return tone(m, 0.08 - 0.45 * dx / R - 0.55 * dy / R + 0.68 * Math.sqrt(1 - d), x, y, X, Y);
    });
  }
  function poly(p, m) {
    let a = 999, b = 999, e = -999, f = -999;
    const q = p.map(v => {
      a = Math.min(a, v[0]); e = Math.max(e, v[0]); b = Math.min(b, v[1]); f = Math.max(f, v[1]);
      return [HX(v[0]), HX(v[1])];
    });
    const ya = Math.max(0, Math.ceil(HX(b))), yb = Math.min(D - 1, Math.floor(HX(f)));
    const xs = [];
    for (let Y = ya; Y <= yb; Y++) {
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const s = q[i], t = q[j];
        if ((s[1] > Y) !== (t[1] > Y)) xs.push((t[0] - s[0]) * (Y - s[1]) / (t[1] - s[1]) + s[0]);
      }
      xs.sort((m1, m2) => m1 - m2);
      const y = (Y + 0.5) / k - 0.5;
      for (let n = 0; n + 1 < xs.length; n += 2) {
        for (let X = Math.ceil(xs[n]); X <= xs[n + 1]; X++) {
          const x = (X + 0.5) / k - 0.5;
          const v = tone(m, 1 - 0.45 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1), x, y, X, Y);
          if (v != null) put(X, Y, v);
        }
      }
    }
  }
  function rect(x0, y0, w, h, m) {
    const xa = Math.round(x0 * k), xb = Math.round((x0 + w) * k), ya = Math.round(y0 * k), yb = Math.round((y0 + h) * k);
    for (let Y = ya; Y < yb; Y++) {
      for (let X = xa; X < xb; X++) {
        const x = (X + 0.5) / k - 0.5, y = (Y + 0.5) / k - 0.5;
        const v = tone(m, 1 - Math.abs((X - xa) / (xb - xa) - 0.3) * 1.35, x, y, X, Y);
        if (v != null) put(X, Y, v);
      }
    }
  }
  function px(x, y, d) { rect(Math.round(x), Math.round(y), 1, 1, d); }
  function seg(x0, y0, x1, y1, r0, r1, m) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2), R = Math.max(r0, r1) + 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny * 1.3 > 0) { nx = -nx; ny = -ny; }
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      return tone(m, 0.52 + 0.48 * (ex * nx + ey * ny) / (r || 1), x, y, X, Y);
    });
  }
  function curve(a, b, c, r0, r1, m) {
    let p = a;
    for (let i = 1; i <= 8; i++) {
      const t = i / 8, u = 1 - t;
      const q = [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
      seg(p[0], p[1], q[0], q[1], r0 + (r1 - r0) * (i - 1) / 8, r0 + (r1 - r0) * t, m);
      p = q;
    }
  }
  // 太さ w（実ピクセル）の線
  function line(x0, y0, x1, y1, d, w) {
    const s = w || 2, ax = HX(x0), ay = HX(y0), bx = HX(x1), by = HX(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const h = (s - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n - h), Y = Math.round(ay + (by - ay) * i / n - h);
      for (let v = 0; v < s; v++) for (let u = 0; u < s; u++) put(X + u, Y + v, d);
    }
  }
  // 半径 r（実ピクセル）の丸
  function dot(x, y, r, d) {
    const cx = Math.round(HX(x)), cy = Math.round(HX(y)), R = Math.ceil(r);
    for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) if (u * u + v * v <= r * r + 0.3) put(cx + u, cy + v, d);
  }
  // 輪郭つきの部品を重ねる
  function part(fn, thin) {
    inPart = true; cnt = 0;
    fn();
    inPart = false;
    const off = OFF[thin ? 0 : 1];
    for (let j = 0; j < cnt; j++) {
      const i = list[j];
      if (lay[i - 1] && lay[i + 1] && lay[i - D] && lay[i + D]) continue;
      for (let n = 0; n < off.length; n++) {
        const t = i + off[n];
        if (main[t] && !lay[t]) main[t] = 2;
      }
    }
    for (let j = 0; j < cnt; j++) { const i = list[j]; main[i] = lay[i]; }
    for (let j = 0; j < cnt; j++) lay[list[j]] = 0;
  }
  // 光・しぶき・湯気（最後に黒縁つきの白で描く）
  function spark(x, y, r) {
    post.push(() => {
      const L = Math.round(r * k) + 2;
      const cx = Math.round(HX(x)), cy = Math.round(HX(y));
      for (let i = -L; i <= L; i++) for (let j = -1; j <= 1; j++) { put(cx + i, cy + j, 1); put(cx + j, cy + i, 1); }
      for (let v = -3; v <= 3; v++) for (let u = -3; u <= 3; u++) if (Math.abs(u) + Math.abs(v) <= 3) put(cx + u, cy + v, 1);
      for (let i = -L + 1; i <= L - 1; i++) { put(cx + i, cy, 0); put(cx, cy + i, 0); }
      for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) put(cx + u, cy + v, 0);
    });
  }
  function glint(x, y, r) {
    post.push(() => { const s = r || 1.2; dot(x, y, s + 1.5, 1); dot(x, y, s, 0); });
  }
  function stroke(pts, w, ink) {
    post.push(() => {
      for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], ink ? 0 : 1, w + 2);
      for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], ink ? 1 : 0, w);
    });
  }
  function render(f) {
    main.fill(0);
    post.length = 0;
    scene(f);
    const off = OFF[1];
    for (let i = D; i < D * D - D; i++) {
      const v = main[i];
      if (!v || v === 3) continue;
      if (main[i - 1] && main[i + 1] && main[i - D] && main[i + D]) continue;
      for (let n = 0; n < off.length; n++) if (!main[i + off[n]]) main[i + off[n]] = 3;
    }
    for (let n = 0; n < post.length; n++) post[n]();
    for (let i = 0; i < D * D; i++) out[i] = main[i] === 0 ? 0 : main[i] === 1 ? 0xfffbffff : 0xff1a1010;
  }
  // 叫ぶマーモット
  const FUR = [0.28, 0.88], BEL = [0, 0.4];
  function scene(f) {
    const q = f % 24;
    const call = q < 16;
    const openAmt = call ? [3, 4, 5, 5, 4.5, 5, 5, 4.5, 5, 5, 4.5, 4, 3.5, 3, 2.5, 2][q] : [1, 0.5, 0.5, 0.5, 0.5, 1, 1.5, 2][q - 16];
    const lean = call ? 1 : 0;
    part(() => {
      poly([[5, 66], [9, 56], [17, 51], [30, 50], [42, 52], [50, 58], [55, 66]], (x, y, X, Y) => {
        const crack = Math.abs((x - 16) - (y - 52) * 0.6) < 0.6 || (Math.abs((x - 42) + (y - 54) * 0.5) < 0.6 && y > 55);
        if (crack) return 1;
        const d = y < 54 ? 0 : x < 22 ? 0.12 : x > 40 ? 0.7 : 0.38;
        return hash(X >> 1, Y >> 1) > 0.93 ? 0.85 : d;
      });
    });
    for (const [x, y] of [[9, 56], [46, 55], [51, 61]]) {
      part(() => { for (let i = -1; i <= 1; i++) seg(x, y, x + i * 3, y - 4 - (i ? 0 : 1) + Math.round(Math.sin(f * TAU / 24 + x) * 0.5), 0.9, 0.4, 0.8); }, true);
    }
    part(() => curve([20, 48], [10, 52], [9, 44 + Math.round(Math.sin(f * TAU / 24))], 4, 2.6, [0.55, 0.98]));
    part(() => {
      ell(27, 41, 13, 13, FUR);
      ell(29, 33, 10.5, 12, FUR);
      ell(31, 41, 7.6, 10, BEL);
      for (let i = 0; i < 22; i++) {
        const x = 16 + hash(i, 3) * 9, y = 30 + hash(i, 7) * 20;
        line(x, y, x - 0.9, y + 1.6, i % 3 ? 1 : 0, 1);
      }
      for (let i = 0; i < 9; i++) line(28 + (i % 3) * 3, 37 + Math.floor(i / 3) * 4, 27.4 + (i % 3) * 3, 38.6 + Math.floor(i / 3) * 4, 0.9, 1);
    });
    for (const [x, d] of [[21, -1], [34, 1]]) part(() => { ell(x, 52, 5.4, 2.8, [0.45, 0.9]); line(x + d, 52.4, x + d, 54, 1, 2); line(x + d + 2.4, 52.4, x + d + 2.4, 54, 1, 2); });
    const hx = 31 + lean, hy = 21 - lean * 2;
    part(() => { ell(hx - 9, hy - 6, 3, 3.4, FUR); ell(hx + 2, hy - 9, 3, 3.4, FUR); });
    ell(hx - 9, hy - 6, 1.3, 1.6, 1); ell(hx + 2, hy - 9, 1.3, 1.6, 1);
    part(() => {
      ell(hx - 1, hy, 11, 9.6, [0.2, 0.75]);
      ell(hx + 6, hy + 1, 6, 4.6, BEL);
    });
    part(() => {
      poly([[hx + 4, hy + 2], [hx + 13, hy - 1 - openAmt * 0.4], [hx + 12, hy + 3 + openAmt], [hx + 6, hy + 4 + openAmt]], 1);
      if (openAmt > 2) ell(hx + 9, hy + 2 + openAmt, 2.6, 1.6, 0.35);
    });
    if (openAmt > 1.5) { rect(hx + 9.6, hy - openAmt * 0.2 - 0.4, 1.8, 2.4, 0); dot(hx + 9, hy + 2.4 + openAmt, 1.2, 0); }
    part(() => ell(hx + 11, hy - 3 - (openAmt > 3 ? 1 : 0), 2.4, 1.8, 1));
    dot(hx + 10.4, hy - 3.6 - (openAmt > 3 ? 1 : 0), 0.8, 0);
    if (call && q > 2) { line(hx - 1.4, hy - 2.6, hx + 1, hy - 4, 1, 3); line(hx + 1, hy - 4, hx + 3.4, hy - 1.8, 1, 3); }
    else { dot(hx + 1, hy - 3, 3.8, 0); dot(hx + 1, hy - 3, 2.8, 1); dot(hx + 0.4, hy - 3.6, 0.9, 0); }
    for (const d of [0, 2.4]) line(hx + 3, hy + 2 + d, hx - 2, hy + 2.6 + d * 1.5, 1, 1);
    part(() => {
      seg(22, 33, 19, 41, 3.4, 2.2, [0.4, 0.9]);
      seg(36, 33, 39, 40 - lean, 3.4, 2.2, [0.4, 0.9]);
      line(19, 41, 18.4, 43, 1, 2); line(39, 40 - lean, 40, 42 - lean, 1, 2);
    });
    for (let i = 0; i < 3; i++) {
      const t = (f + i * 8) % 24;
      const r = 5 + t * 0.62;
      const pts = [];
      for (let a = -0.85; a <= 0.6; a += 0.16) {
        const x = hx + 12 + Math.cos(a) * r, y = hy + 1 + Math.sin(a) * r;
        if (x < 66) pts.push([x, y]);
      }
      stroke(pts, t < 8 ? 3 : t < 16 ? 2 : 1, true);
    }
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return marmot_mono;
},
function(){
const pink_river_dolphin_mono = (() => {
  const S = 77;
  const D = 156, N = 48, TAU = Math.PI * 2, k = D / S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(D * D), lay = new Uint8Array(D * D), list = new Int32Array(D * D);
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const OFF = [
    [-1, 1, -D, D],
    [-1, 1, -D, D, -D - 1, -D + 1, D - 1, D + 1, -2, 2, -2 * D, 2 * D]
  ];
  let cnt = 0, inPart = false;
  const post = [];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const hash = (a, b) => {
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const HX = x => (x + 0.5) * k - 0.5;
  // 濃さ d（0=白, 1=黒）を組織的ディザで2値化して置く
  function put(X, Y, d) {
    if (X < 0 || Y < 0 || X >= D || Y >= D) return;
    const i = Y * D + X, c = d * 16 > BAY[(Y & 3) * 4 + (X & 3)] + 0.5 ? 2 : 1;
    if (inPart) { if (!lay[i]) list[cnt++] = i; lay[i] = c; }
    else main[i] = c;
  }
  // 素材：数値=平塗り, 配列=[明部, 影部], 関数=模様
  function tone(m, light, x, y, X, Y) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(x, y, X, Y, light);
    const s = (0.74 - light) * 1.7;
    return m[0] + (m[1] - m[0]) * (s < 0 ? 0 : s > 1 ? 1 : s);
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(HX(x0) - 1)), xb = Math.min(D - 1, Math.ceil(HX(x1) + 1));
    const ya = Math.max(0, Math.floor(HX(y0) - 1)), yb = Math.min(D - 1, Math.ceil(HX(y1) + 1));
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / k - 0.5;
      for (let X = xa; X <= xb; X++) {
        const v = fn((X + 0.5) / k - 0.5, y, X, Y);
        if (v != null) put(X, Y, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y, X, Y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return null;
      return tone(m, 0.08 - 0.45 * dx / R - 0.55 * dy / R + 0.68 * Math.sqrt(1 - d), x, y, X, Y);
    });
  }
  function poly(p, m) {
    let a = 999, b = 999, e = -999, f = -999;
    const q = p.map(v => {
      a = Math.min(a, v[0]); e = Math.max(e, v[0]); b = Math.min(b, v[1]); f = Math.max(f, v[1]);
      return [HX(v[0]), HX(v[1])];
    });
    const ya = Math.max(0, Math.ceil(HX(b))), yb = Math.min(D - 1, Math.floor(HX(f)));
    const xs = [];
    for (let Y = ya; Y <= yb; Y++) {
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const s = q[i], t = q[j];
        if ((s[1] > Y) !== (t[1] > Y)) xs.push((t[0] - s[0]) * (Y - s[1]) / (t[1] - s[1]) + s[0]);
      }
      xs.sort((m1, m2) => m1 - m2);
      const y = (Y + 0.5) / k - 0.5;
      for (let n = 0; n + 1 < xs.length; n += 2) {
        for (let X = Math.ceil(xs[n]); X <= xs[n + 1]; X++) {
          const x = (X + 0.5) / k - 0.5;
          const v = tone(m, 1 - 0.45 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1), x, y, X, Y);
          if (v != null) put(X, Y, v);
        }
      }
    }
  }
  function rect(x0, y0, w, h, m) {
    const xa = Math.round(x0 * k), xb = Math.round((x0 + w) * k), ya = Math.round(y0 * k), yb = Math.round((y0 + h) * k);
    for (let Y = ya; Y < yb; Y++) {
      for (let X = xa; X < xb; X++) {
        const x = (X + 0.5) / k - 0.5, y = (Y + 0.5) / k - 0.5;
        const v = tone(m, 1 - Math.abs((X - xa) / (xb - xa) - 0.3) * 1.35, x, y, X, Y);
        if (v != null) put(X, Y, v);
      }
    }
  }
  function px(x, y, d) { rect(Math.round(x), Math.round(y), 1, 1, d); }
  function seg(x0, y0, x1, y1, r0, r1, m) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2), R = Math.max(r0, r1) + 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny * 1.3 > 0) { nx = -nx; ny = -ny; }
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      return tone(m, 0.52 + 0.48 * (ex * nx + ey * ny) / (r || 1), x, y, X, Y);
    });
  }
  function curve(a, b, c, r0, r1, m) {
    let p = a;
    for (let i = 1; i <= 8; i++) {
      const t = i / 8, u = 1 - t;
      const q = [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
      seg(p[0], p[1], q[0], q[1], r0 + (r1 - r0) * (i - 1) / 8, r0 + (r1 - r0) * t, m);
      p = q;
    }
  }
  // 太さ w（実ピクセル）の線
  function line(x0, y0, x1, y1, d, w) {
    const s = w || 2, ax = HX(x0), ay = HX(y0), bx = HX(x1), by = HX(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const h = (s - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n - h), Y = Math.round(ay + (by - ay) * i / n - h);
      for (let v = 0; v < s; v++) for (let u = 0; u < s; u++) put(X + u, Y + v, d);
    }
  }
  // 半径 r（実ピクセル）の丸
  function dot(x, y, r, d) {
    const cx = Math.round(HX(x)), cy = Math.round(HX(y)), R = Math.ceil(r);
    for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) if (u * u + v * v <= r * r + 0.3) put(cx + u, cy + v, d);
  }
  // 輪郭つきの部品を重ねる
  function part(fn, thin) {
    inPart = true; cnt = 0;
    fn();
    inPart = false;
    const off = OFF[thin ? 0 : 1];
    for (let j = 0; j < cnt; j++) {
      const i = list[j];
      if (lay[i - 1] && lay[i + 1] && lay[i - D] && lay[i + D]) continue;
      for (let n = 0; n < off.length; n++) {
        const t = i + off[n];
        if (main[t] && !lay[t]) main[t] = 2;
      }
    }
    for (let j = 0; j < cnt; j++) { const i = list[j]; main[i] = lay[i]; }
    for (let j = 0; j < cnt; j++) lay[list[j]] = 0;
  }
  // 光・しぶき・湯気（最後に黒縁つきの白で描く）
  function spark(x, y, r) {
    post.push(() => {
      const L = Math.round(r * k) + 2;
      const cx = Math.round(HX(x)), cy = Math.round(HX(y));
      for (let i = -L; i <= L; i++) for (let j = -1; j <= 1; j++) { put(cx + i, cy + j, 1); put(cx + j, cy + i, 1); }
      for (let v = -3; v <= 3; v++) for (let u = -3; u <= 3; u++) if (Math.abs(u) + Math.abs(v) <= 3) put(cx + u, cy + v, 1);
      for (let i = -L + 1; i <= L - 1; i++) { put(cx + i, cy, 0); put(cx, cy + i, 0); }
      for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) put(cx + u, cy + v, 0);
    });
  }
  function glint(x, y, r) {
    post.push(() => { const s = r || 1.2; dot(x, y, s + 1.5, 1); dot(x, y, s, 0); });
  }
  function stroke(pts, w, ink) {
    post.push(() => {
      for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], ink ? 0 : 1, w + 2);
      for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], ink ? 1 : 0, w);
    });
  }
  function render(f) {
    main.fill(0);
    post.length = 0;
    scene(f);
    const off = OFF[1];
    for (let i = D; i < D * D - D; i++) {
      const v = main[i];
      if (!v || v === 3) continue;
      if (main[i - 1] && main[i + 1] && main[i - D] && main[i + D]) continue;
      for (let n = 0; n < off.length; n++) if (!main[i + off[n]]) main[i + off[n]] = 3;
    }
    for (let n = 0; n < post.length; n++) post[n]();
    for (let i = 0; i < D * D; i++) out[i] = main[i] === 0 ? 0 : main[i] === 1 ? 0xfffbffff : 0xff1a1010;
  }
  // 桃色のカワイルカ
  const PINK = [0, 0.48];
  function scene(f) {
    const ph = f * TAU / N;
    const mid = -1.57 + Math.sin(ph) * 0.24;
    const CX = 35, CY = 51, R = 26;
    const P = (t, off) => {
      const a = mid - 0.8 + t * 1.6, rr = R + (off || 0);
      return [CX + Math.cos(a) * rr * 1.02, CY + Math.sin(a) * rr * 0.94 + Math.cos(ph) * 1.2];
    };
    part(() => {
      const b = P(0.04);
      const a = mid - 0.8;
      const tx = Math.sin(a), ty = -Math.cos(a), nx = Math.cos(a), ny = Math.sin(a);
      const Q = (u, v) => [b[0] + (tx * u + nx * v) * 0.7, b[1] + (ty * u + ny * v) * 0.7];
      poly([Q(-1, 0), Q(5, 10), Q(10, 11), Q(7, 4), Q(5, 0), Q(8, -5), Q(10, -10), Q(4, -9)], [0.15, 0.7]);
      const c = Q(0, 0), d = Q(8, 8), e = Q(8, -7);
      line(c[0], c[1], d[0], d[1], 1, 1); line(c[0], c[1], e[0], e[1], 1, 1);
    });
    part(() => curve(P(0.56, -4), P(0.5, -10), P(0.45, -14), 3.6, 1, [0.3, 0.8]));
    part(() => {
      const width = [1.8, 2.8, 4.2, 5.6, 6.8, 7.8, 8.2, 8, 7.2, 6.6];
      const pts = [];
      for (let i = 0; i <= 36; i++) {
        const w = i / 36 * 9, j = Math.min(8, Math.floor(w));
        pts.push([i / 36 * 0.8, width[j] + (width[j + 1] - width[j]) * (w - j)]);
      }
      const outer = pts.map(p => P(p[0], p[1])), inner = pts.slice().reverse().map(p => P(p[0], -p[1]));
      poly(outer.concat(inner), (x, y) => {
        const rr = Math.hypot((x - CX) / 1.02, (y - CY - Math.cos(ph) * 1.2) / 0.94) - R;
        return rr > 5.4 ? 0.55 : rr > 2.6 ? 0.34 : rr > -2 ? 0.16 : rr > -4.6 ? 0.04 : 0;
      });
      const h = P(0.8);
      ell(h[0], h[1], 7.4, 7.2, PINK);
      const m = P(0.82, 2.6);
      ell(m[0], m[1], 5, 4.6, [0, 0.3]);
      poly([P(0.33, 6), P(0.38, 11.4), P(0.53, 7.6)], [0.3, 0.8]);
    });
    const h0 = P(0.8, 0), t0 = P(0.76, 0);
    const th = Math.atan2(h0[1] - t0[1], h0[0] - t0[0]) - 0.22;
    const B = (u, v) => [h0[0] + Math.cos(th) * u - Math.sin(th) * v, h0[1] + Math.sin(th) * u + Math.cos(th) * v];
    part(() => curve(B(4, 2), B(10, 2.4), B(15, 3.4), 2.8, 1.2, [0.05, 0.6]));
    const m0 = B(6, 2.6), m1 = B(15, 3.4);
    line(m0[0], m0[1], m1[0], m1[1], 1, 2);
    const e = P(0.83, 2.6);
    dot(e[0], e[1], 4.6, 0); dot(e[0], e[1], 3.4, 1); dot(e[0] - 0.6, e[1] - 0.6, 1, 0);
    const ck = P(0.78, -2);
    for (let i = -1; i <= 1; i++) line(ck[0] + i * 1.3, ck[1] + 0.8, ck[0] + i * 1.3 + 0.7, ck[1] - 0.6, 1, 1);
    part(() => curve(P(0.62, -4), P(0.56, -11), P(0.48, -13), 3, 1, [0.2, 0.7]));
    // 水面
    part(() => {
      scan(4, 50, 67, 67, (x, y) => {
        const top = 54 + Math.sin(x * 0.34 + ph * 2) * 1.7;
        const dx = (x - 35.5) / 31.5, bot = 56 + 11 * Math.sqrt(Math.max(0, 1 - dx * dx));
        if (Math.abs(dx) > 1 || y < top || y > bot) return null;
        if (y < top + 1.5) return 0;
        if (y < top + 2.6) return 1;
        const wave = (y + Math.sin(x * 0.5 - ph * 4 + y) * 0.9 + 60) % 3.6;
        if ((x + y * 3 + f) % 16 < 6 && wave < 0.9) return 0;
        return y < 60 ? 0.5 : y < 63 ? 0.7 : 0.9;
      });
    });
    for (const [sx, o] of [[14, 0], [57, 12]]) {
      const t = (f + o) % 24;
      for (let i = 0; i < 7; i++) {
        const d = (i - 3) * (0.8 + t * 0.14), y = 54 - Math.sin(t / 24 * Math.PI) * (10 - Math.abs(i - 3) * 1.8);
        if (t > 1 && t < 22) glint(sx + d, y, i % 2 ? 0.8 : 1.5);
      }
    }
    for (let i = 0; i < 5; i++) {
      const t = ((f + i * 10) % 24) / 24;
      post.push(() => { dot(14 + i * 11, 64 - t * 7, 2.4, 0); dot(14 + i * 11, 64 - t * 7, 1.2, 1); });
    }
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pink_river_dolphin_mono;
},
function(){
const turaco_mono = (() => {
  const S = 75;
  const D = 156, N = 48, TAU = Math.PI * 2, k = D / S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(D * D), lay = new Uint8Array(D * D), list = new Int32Array(D * D);
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const OFF = [
    [-1, 1, -D, D],
    [-1, 1, -D, D, -D - 1, -D + 1, D - 1, D + 1, -2, 2, -2 * D, 2 * D]
  ];
  let cnt = 0, inPart = false;
  const post = [];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const hash = (a, b) => {
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const HX = x => (x + 0.5) * k - 0.5;
  // 濃さ d（0=白, 1=黒）を組織的ディザで2値化して置く
  function put(X, Y, d) {
    if (X < 0 || Y < 0 || X >= D || Y >= D) return;
    const i = Y * D + X, c = d * 16 > BAY[(Y & 3) * 4 + (X & 3)] + 0.5 ? 2 : 1;
    if (inPart) { if (!lay[i]) list[cnt++] = i; lay[i] = c; }
    else main[i] = c;
  }
  // 素材：数値=平塗り, 配列=[明部, 影部], 関数=模様
  function tone(m, light, x, y, X, Y) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(x, y, X, Y, light);
    const s = (0.74 - light) * 1.7;
    return m[0] + (m[1] - m[0]) * (s < 0 ? 0 : s > 1 ? 1 : s);
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(HX(x0) - 1)), xb = Math.min(D - 1, Math.ceil(HX(x1) + 1));
    const ya = Math.max(0, Math.floor(HX(y0) - 1)), yb = Math.min(D - 1, Math.ceil(HX(y1) + 1));
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / k - 0.5;
      for (let X = xa; X <= xb; X++) {
        const v = fn((X + 0.5) / k - 0.5, y, X, Y);
        if (v != null) put(X, Y, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y, X, Y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return null;
      return tone(m, 0.08 - 0.45 * dx / R - 0.55 * dy / R + 0.68 * Math.sqrt(1 - d), x, y, X, Y);
    });
  }
  function poly(p, m) {
    let a = 999, b = 999, e = -999, f = -999;
    const q = p.map(v => {
      a = Math.min(a, v[0]); e = Math.max(e, v[0]); b = Math.min(b, v[1]); f = Math.max(f, v[1]);
      return [HX(v[0]), HX(v[1])];
    });
    const ya = Math.max(0, Math.ceil(HX(b))), yb = Math.min(D - 1, Math.floor(HX(f)));
    const xs = [];
    for (let Y = ya; Y <= yb; Y++) {
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const s = q[i], t = q[j];
        if ((s[1] > Y) !== (t[1] > Y)) xs.push((t[0] - s[0]) * (Y - s[1]) / (t[1] - s[1]) + s[0]);
      }
      xs.sort((m1, m2) => m1 - m2);
      const y = (Y + 0.5) / k - 0.5;
      for (let n = 0; n + 1 < xs.length; n += 2) {
        for (let X = Math.ceil(xs[n]); X <= xs[n + 1]; X++) {
          const x = (X + 0.5) / k - 0.5;
          const v = tone(m, 1 - 0.45 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1), x, y, X, Y);
          if (v != null) put(X, Y, v);
        }
      }
    }
  }
  function rect(x0, y0, w, h, m) {
    const xa = Math.round(x0 * k), xb = Math.round((x0 + w) * k), ya = Math.round(y0 * k), yb = Math.round((y0 + h) * k);
    for (let Y = ya; Y < yb; Y++) {
      for (let X = xa; X < xb; X++) {
        const x = (X + 0.5) / k - 0.5, y = (Y + 0.5) / k - 0.5;
        const v = tone(m, 1 - Math.abs((X - xa) / (xb - xa) - 0.3) * 1.35, x, y, X, Y);
        if (v != null) put(X, Y, v);
      }
    }
  }
  function px(x, y, d) { rect(Math.round(x), Math.round(y), 1, 1, d); }
  function seg(x0, y0, x1, y1, r0, r1, m) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2), R = Math.max(r0, r1) + 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny * 1.3 > 0) { nx = -nx; ny = -ny; }
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      return tone(m, 0.52 + 0.48 * (ex * nx + ey * ny) / (r || 1), x, y, X, Y);
    });
  }
  function curve(a, b, c, r0, r1, m) {
    let p = a;
    for (let i = 1; i <= 8; i++) {
      const t = i / 8, u = 1 - t;
      const q = [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
      seg(p[0], p[1], q[0], q[1], r0 + (r1 - r0) * (i - 1) / 8, r0 + (r1 - r0) * t, m);
      p = q;
    }
  }
  // 太さ w（実ピクセル）の線
  function line(x0, y0, x1, y1, d, w) {
    const s = w || 2, ax = HX(x0), ay = HX(y0), bx = HX(x1), by = HX(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const h = (s - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n - h), Y = Math.round(ay + (by - ay) * i / n - h);
      for (let v = 0; v < s; v++) for (let u = 0; u < s; u++) put(X + u, Y + v, d);
    }
  }
  // 半径 r（実ピクセル）の丸
  function dot(x, y, r, d) {
    const cx = Math.round(HX(x)), cy = Math.round(HX(y)), R = Math.ceil(r);
    for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) if (u * u + v * v <= r * r + 0.3) put(cx + u, cy + v, d);
  }
  // 輪郭つきの部品を重ねる
  function part(fn, thin) {
    inPart = true; cnt = 0;
    fn();
    inPart = false;
    const off = OFF[thin ? 0 : 1];
    for (let j = 0; j < cnt; j++) {
      const i = list[j];
      if (lay[i - 1] && lay[i + 1] && lay[i - D] && lay[i + D]) continue;
      for (let n = 0; n < off.length; n++) {
        const t = i + off[n];
        if (main[t] && !lay[t]) main[t] = 2;
      }
    }
    for (let j = 0; j < cnt; j++) { const i = list[j]; main[i] = lay[i]; }
    for (let j = 0; j < cnt; j++) lay[list[j]] = 0;
  }
  // 光・しぶき・湯気（最後に黒縁つきの白で描く）
  function spark(x, y, r) {
    post.push(() => {
      const L = Math.round(r * k) + 2;
      const cx = Math.round(HX(x)), cy = Math.round(HX(y));
      for (let i = -L; i <= L; i++) for (let j = -1; j <= 1; j++) { put(cx + i, cy + j, 1); put(cx + j, cy + i, 1); }
      for (let v = -3; v <= 3; v++) for (let u = -3; u <= 3; u++) if (Math.abs(u) + Math.abs(v) <= 3) put(cx + u, cy + v, 1);
      for (let i = -L + 1; i <= L - 1; i++) { put(cx + i, cy, 0); put(cx, cy + i, 0); }
      for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) put(cx + u, cy + v, 0);
    });
  }
  function glint(x, y, r) {
    post.push(() => { const s = r || 1.2; dot(x, y, s + 1.5, 1); dot(x, y, s, 0); });
  }
  function stroke(pts, w, ink) {
    post.push(() => {
      for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], ink ? 0 : 1, w + 2);
      for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], ink ? 1 : 0, w);
    });
  }
  function render(f) {
    main.fill(0);
    post.length = 0;
    scene(f);
    const off = OFF[1];
    for (let i = D; i < D * D - D; i++) {
      const v = main[i];
      if (!v || v === 3) continue;
      if (main[i - 1] && main[i + 1] && main[i - D] && main[i + D]) continue;
      for (let n = 0; n < off.length; n++) if (!main[i + off[n]]) main[i + off[n]] = 3;
    }
    for (let n = 0; n < post.length; n++) post[n]();
    for (let i = 0; i < D * D; i++) out[i] = main[i] === 0 ? 0 : main[i] === 1 ? 0xfffbffff : 0xff1a1010;
  }
  // 冠羽のエボシドリ
  const GRN = [0.12, 0.72], RED = [0.45, 0.92], BLU = [0.65, 1], WD = [0.3, 0.95];
  function scene(f) {
    const q = f % 48;
    const spread = q < 20 ? Math.min(1, q / 4, (20 - q) / 4) : 0;
    const flap = Math.sin(q * TAU / 10) * spread;
    const hopT = q >= 24 && q < 34 ? (q - 24) / 10 : q >= 36 && q < 46 ? (q - 36) / 10 : -1;
    const hop = hopT >= 0 ? Math.round(Math.sin(hopT * Math.PI) * 6) : 0;
    const dx = q >= 24 && q < 34 ? Math.round(hopT * 4) : q >= 34 && q < 36 ? 4 : q >= 36 && q < 46 ? 4 - Math.round(hopT * 4) : 0;
    part(() => {
      curve([8, 57], [32, 51], [64, 56], 3.4, 2.6, WD);
      seg(52, 54, 61, 64, 1.8, 1, WD);
      curve([10, 55.6], [32, 50], [62, 54.6], 0.35, 0.35, 0);
    });
    for (const [x, y, a] of [[12, 62, 0.6], [61, 64, -0.5], [63, 49, -0.8]]) part(() => { ell(x, y, 4.6, 2.4, GRN, a); line(x - 3, y - a * 2, x + 3, y + a * 2, 1, 1); });
    const x = 32 + dx, y = -hop;
    part(() => {
      seg(x - 6, 44 + y, x - 21, 55 + y * 0.5, 4.4, 3, BLU);
      seg(x - 5, 43 + y, x - 20, 51 + y * 0.5, 3, 2.4, [0.3, 0.8]);
      line(x - 7, 45 + y, x - 19, 53.6 + y * 0.5, 0, 1);
    });
    const wing = (sx, sy, dir, shade) => {
      for (let i = 0; i < 6; i++) {
        const a = -1.45 + i * 0.27 - flap * 0.35;
        const len = (21 - Math.abs(i - 2) * 1.5) * (0.5 + 0.5 * spread);
        const ex = sx + Math.cos(a) * len * dir, ey = sy + Math.sin(a) * len;
        part(() => {
          seg(sx, sy, ex, ey, 2.4, 2.8, RED);
          line(sx, sy, ex, ey, 0, 1);
          seg(ex, ey, ex + Math.cos(a) * 3 * dir, ey + Math.sin(a) * 3, 2.6, 1, 1);
        });
      }
      part(() => curve([sx, sy], [sx + dir * 5, sy - 8], [sx + dir * 9, sy - 9 - flap * 3], 4, 2.6, shade));
    };
    if (spread > 0) wing(x + 2, 34 + y, 1, [0.6, 0.95]);
    for (const lx of [x - 3, x + 5]) {
      part(() => {
        seg(lx, 45 + y, lx + 1, 52 + y, 1.4, 1.2, 0.8);
        seg(lx - 2, 53 + y, lx + 4, 53 + y, 1.2, 1.2, 0.8);
      });
    }
    part(() => {
      ell(x, 39 + y, 12.5, 9.6, GRN, -0.45);
      seg(x + 5, 36 + y, x + 10, 27 + y, 7, 5.4, GRN);
      for (let i = 0; i < 9; i++) {
        const u = x - 2 + (i % 3) * 4 + Math.floor(i / 3), v = 37 + y + Math.floor(i / 3) * 3.4 - (i % 3);
        line(u - 1.2, v, u, v + 1.2, 0, 1); line(u, v + 1.2, u + 1.2, v, 0, 1);
      }
    });
    const hx = x + 11, hy = 24 + y;
    part(() => {
      const w = Math.round(Math.sin(f * TAU / 12) * 0.7);
      poly([[hx - 7, hy - 2], [hx - 8 + w, hy - 11], [hx - 3 + w, hy - 15], [hx + 3, hy - 14], [hx + 6, hy - 6], [hx + 1, hy - 5]], GRN);
      line(hx - 8 + w, hy - 11, hx - 3 + w, hy - 15, 0, 4); line(hx - 3 + w, hy - 15, hx + 3 + w, hy - 14, 0, 4);
      line(hx - 8 + w, hy - 10, hx - 7, hy - 4, 0, 3);
      line(hx - 4, hy - 11, hx - 2.4, hy - 6, 1, 1); line(hx, hy - 12, hx + 1, hy - 7, 1, 1);
    });
    part(() => ell(hx, hy, 7.4, 7, GRN));
    part(() => poly([[hx + 5, hy - 2], [hx + 10, hy - 1], [hx + 13, hy + 2], [hx + 11, hy + 4], [hx + 6, hy + 3]], [0, 0.55]));
    line(hx + 7, hy + 1.6, hx + 11.6, hy + 2.2, 1, 2);
    ell(hx + 1, hy - 1, 3.8, 3.4, 1);
    ell(hx + 1, hy - 1, 2.9, 2.6, 0);
    dot(hx + 1.3, hy - 1, 3, 1); dot(hx + 0.8, hy - 1.5, 0.9, 0);
    line(hx - 3, hy - 4.6, hx + 4, hy - 4.6, 0, 3);
    line(hx - 4, hy + 1, hx + 3, hy + 2, 1, 2);
    line(hx - 4, hy + 2.4, hx + 3, hy + 3.4, 0, 3);
    if (spread > 0) wing(x - 3, 36 + y, -1, GRN);
    else {
      part(() => {
        ell(x - 4, 40 + y, 11, 6, [0.3, 0.85], -0.5);
        curve([x - 8, 43 + y], [x - 13, 47 + y], [x - 18, 50 + y], 3, 1.4, BLU);
        line(x - 9, 41.6 + y, x, 37.4 + y, 0, 3); line(x - 9, 44 + y, x + 1, 40 + y, 1, 2);
        line(x - 9, 46 + y, x - 1, 43 + y, 0, 1);
      });
    }
    if (q >= 4 && q < 14) spark(x - 20, 19 + y, q % 4 < 2 ? 1 : 2);
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return turaco_mono;
},
function(){
const alligator_turtle_mono = (() => {
  const S = 76;
  const D = 156, N = 48, TAU = Math.PI * 2, k = D / S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(D * D), lay = new Uint8Array(D * D), list = new Int32Array(D * D);
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const OFF = [
    [-1, 1, -D, D],
    [-1, 1, -D, D, -D - 1, -D + 1, D - 1, D + 1, -2, 2, -2 * D, 2 * D]
  ];
  let cnt = 0, inPart = false;
  const post = [];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const hash = (a, b) => {
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const HX = x => (x + 0.5) * k - 0.5;
  // 濃さ d（0=白, 1=黒）を組織的ディザで2値化して置く
  function put(X, Y, d) {
    if (X < 0 || Y < 0 || X >= D || Y >= D) return;
    const i = Y * D + X, c = d * 16 > BAY[(Y & 3) * 4 + (X & 3)] + 0.5 ? 2 : 1;
    if (inPart) { if (!lay[i]) list[cnt++] = i; lay[i] = c; }
    else main[i] = c;
  }
  // 素材：数値=平塗り, 配列=[明部, 影部], 関数=模様
  function tone(m, light, x, y, X, Y) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(x, y, X, Y, light);
    const s = (0.74 - light) * 1.7;
    return m[0] + (m[1] - m[0]) * (s < 0 ? 0 : s > 1 ? 1 : s);
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(HX(x0) - 1)), xb = Math.min(D - 1, Math.ceil(HX(x1) + 1));
    const ya = Math.max(0, Math.floor(HX(y0) - 1)), yb = Math.min(D - 1, Math.ceil(HX(y1) + 1));
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / k - 0.5;
      for (let X = xa; X <= xb; X++) {
        const v = fn((X + 0.5) / k - 0.5, y, X, Y);
        if (v != null) put(X, Y, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y, X, Y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return null;
      return tone(m, 0.08 - 0.45 * dx / R - 0.55 * dy / R + 0.68 * Math.sqrt(1 - d), x, y, X, Y);
    });
  }
  function poly(p, m) {
    let a = 999, b = 999, e = -999, f = -999;
    const q = p.map(v => {
      a = Math.min(a, v[0]); e = Math.max(e, v[0]); b = Math.min(b, v[1]); f = Math.max(f, v[1]);
      return [HX(v[0]), HX(v[1])];
    });
    const ya = Math.max(0, Math.ceil(HX(b))), yb = Math.min(D - 1, Math.floor(HX(f)));
    const xs = [];
    for (let Y = ya; Y <= yb; Y++) {
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const s = q[i], t = q[j];
        if ((s[1] > Y) !== (t[1] > Y)) xs.push((t[0] - s[0]) * (Y - s[1]) / (t[1] - s[1]) + s[0]);
      }
      xs.sort((m1, m2) => m1 - m2);
      const y = (Y + 0.5) / k - 0.5;
      for (let n = 0; n + 1 < xs.length; n += 2) {
        for (let X = Math.ceil(xs[n]); X <= xs[n + 1]; X++) {
          const x = (X + 0.5) / k - 0.5;
          const v = tone(m, 1 - 0.45 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1), x, y, X, Y);
          if (v != null) put(X, Y, v);
        }
      }
    }
  }
  function rect(x0, y0, w, h, m) {
    const xa = Math.round(x0 * k), xb = Math.round((x0 + w) * k), ya = Math.round(y0 * k), yb = Math.round((y0 + h) * k);
    for (let Y = ya; Y < yb; Y++) {
      for (let X = xa; X < xb; X++) {
        const x = (X + 0.5) / k - 0.5, y = (Y + 0.5) / k - 0.5;
        const v = tone(m, 1 - Math.abs((X - xa) / (xb - xa) - 0.3) * 1.35, x, y, X, Y);
        if (v != null) put(X, Y, v);
      }
    }
  }
  function px(x, y, d) { rect(Math.round(x), Math.round(y), 1, 1, d); }
  function seg(x0, y0, x1, y1, r0, r1, m) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2), R = Math.max(r0, r1) + 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny * 1.3 > 0) { nx = -nx; ny = -ny; }
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      return tone(m, 0.52 + 0.48 * (ex * nx + ey * ny) / (r || 1), x, y, X, Y);
    });
  }
  function curve(a, b, c, r0, r1, m) {
    let p = a;
    for (let i = 1; i <= 8; i++) {
      const t = i / 8, u = 1 - t;
      const q = [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
      seg(p[0], p[1], q[0], q[1], r0 + (r1 - r0) * (i - 1) / 8, r0 + (r1 - r0) * t, m);
      p = q;
    }
  }
  // 太さ w（実ピクセル）の線
  function line(x0, y0, x1, y1, d, w) {
    const s = w || 2, ax = HX(x0), ay = HX(y0), bx = HX(x1), by = HX(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const h = (s - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n - h), Y = Math.round(ay + (by - ay) * i / n - h);
      for (let v = 0; v < s; v++) for (let u = 0; u < s; u++) put(X + u, Y + v, d);
    }
  }
  // 半径 r（実ピクセル）の丸
  function dot(x, y, r, d) {
    const cx = Math.round(HX(x)), cy = Math.round(HX(y)), R = Math.ceil(r);
    for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) if (u * u + v * v <= r * r + 0.3) put(cx + u, cy + v, d);
  }
  // 輪郭つきの部品を重ねる
  function part(fn, thin) {
    inPart = true; cnt = 0;
    fn();
    inPart = false;
    const off = OFF[thin ? 0 : 1];
    for (let j = 0; j < cnt; j++) {
      const i = list[j];
      if (lay[i - 1] && lay[i + 1] && lay[i - D] && lay[i + D]) continue;
      for (let n = 0; n < off.length; n++) {
        const t = i + off[n];
        if (main[t] && !lay[t]) main[t] = 2;
      }
    }
    for (let j = 0; j < cnt; j++) { const i = list[j]; main[i] = lay[i]; }
    for (let j = 0; j < cnt; j++) lay[list[j]] = 0;
  }
  // 光・しぶき・湯気（最後に黒縁つきの白で描く）
  function spark(x, y, r) {
    post.push(() => {
      const L = Math.round(r * k) + 2;
      const cx = Math.round(HX(x)), cy = Math.round(HX(y));
      for (let i = -L; i <= L; i++) for (let j = -1; j <= 1; j++) { put(cx + i, cy + j, 1); put(cx + j, cy + i, 1); }
      for (let v = -3; v <= 3; v++) for (let u = -3; u <= 3; u++) if (Math.abs(u) + Math.abs(v) <= 3) put(cx + u, cy + v, 1);
      for (let i = -L + 1; i <= L - 1; i++) { put(cx + i, cy, 0); put(cx, cy + i, 0); }
      for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) put(cx + u, cy + v, 0);
    });
  }
  function glint(x, y, r) {
    post.push(() => { const s = r || 1.2; dot(x, y, s + 1.5, 1); dot(x, y, s, 0); });
  }
  function stroke(pts, w, ink) {
    post.push(() => {
      for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], ink ? 0 : 1, w + 2);
      for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], ink ? 1 : 0, w);
    });
  }
  function render(f) {
    main.fill(0);
    post.length = 0;
    scene(f);
    const off = OFF[1];
    for (let i = D; i < D * D - D; i++) {
      const v = main[i];
      if (!v || v === 3) continue;
      if (main[i - 1] && main[i + 1] && main[i - D] && main[i + D]) continue;
      for (let n = 0; n < off.length; n++) if (!main[i + off[n]]) main[i + off[n]] = 3;
    }
    for (let n = 0; n < post.length; n++) post[n]();
    for (let i = 0; i < D * D; i++) out[i] = main[i] === 0 ? 0 : main[i] === 1 ? 0xfffbffff : 0xff1a1010;
  }
  // ワニガメ
  const SH = [0.3, 0.95], SKIN = [0.18, 0.75];
  function claws(x, y) { for (let i = 0; i < 3; i++) line(x - 4 + i * 3, y + 1.6, x - 5 + i * 3, y + 3.6, 0, 3); }
  function scales(pts) { for (const [x, y] of pts) { dot(x, y, 1.6, 1); dot(x - 0.4, y - 0.4, 0.7, 0); } }
  function scene(f) {
    const ph = f * TAU / N;
    const br = Math.round(Math.sin(ph) * 0.8);
    const gape = 1.5 + Math.sin(ph) * 1.5;
    part(() => curve([54, 48], [68, 48], [68, 62 + Math.round(Math.sin(ph))], 5, 1.2, SKIN));
    for (let i = 0; i < 4; i++) part(() => poly([[58 + i * 2.6, 47 + i * 3], [63 + i * 2, 45 + i * 3.4], [62 + i * 2, 50 + i * 3]], [0.4, 0.9]), true);
    part(() => seg(34, 50, 30, 59, 4.6, 3.6, [0.55, 0.95]));
    part(() => seg(52, 50, 58, 60, 5, 3.6, [0.55, 0.95]));
    part(() => {
      ell(43, 44 + br, 22, 17, (x, y, X, Y, light) => {
        if (y > 49 + br) return null;
        return 0.55 + clamp((0.7 - light) * 1.4, 0, 1) * 0.45;
      });
    });
    for (const [x0, y0, dx, h, n] of [[28, 36, 8.4, 7, 4], [27, 43, 8.8, 6, 5], [34, 30, 7.6, 7, 3]]) {
      for (let i = 0; i < n; i++) {
        const x = x0 + i * dx, y = y0 + br + Math.round(Math.pow(i - (n - 1) / 2, 2) * 1.2);
        part(() => {
          poly([[x - 4, y + 2], [x + 1, y - h + 1], [x + 5, y + 2]], (u, v) => u < x + 1 + (v - y + h - 1) * 0.12 ? 0.15 : 0.7);
          line(x + 1, y - h + 2, x + 2, y + 1.6, 1, 1);
          line(x - 1.6, y + 0.6, x + 0.4, y - 2.6, 0, 1);
        });
      }
    }
    part(() => {
      scan(20, 46, 66, 55, (x, y) => {
        const u = (x - 43) / 22.5, top = 49 + br - Math.abs(u) * 2;
        if (Math.abs(u) > 1 || y < top - 1 || y > top + 4 - Math.abs(u) * 2) return null;
        return x % 7 < 1 ? 1 : y < top + 1 ? 0.05 : 0.45;
      });
    });
    part(() => { seg(27, 50, 19, 60, 5.4, 4, SKIN); ell(18, 61, 6, 3.2, SKIN); scales([[25, 52], [22, 55], [25.6, 55.6], [21, 58]]); });
    part(() => { seg(47, 51, 47, 61, 5.6, 4.2, SKIN); ell(46, 62, 6.4, 3.2, SKIN); scales([[45, 53], [49, 55], [46, 57], [48.6, 59]]); });
    claws(17, 61); claws(45, 62);
    part(() => poly([[7, 32], [24, 30], [28, 42], [23, 52 + gape], [8, 51 + gape]], [0.85, 1]));
    part(() => {
      seg(28, 42 + br, 22, 27, 7, 8, SKIN);
      ell(19, 27, 11, 8, SKIN);
      poly([[9, 25], [15, 22], [21, 32], [8, 34], [6, 39], [4, 31]], SKIN);
    });
    part(() => {
      poly([[8, 51 + gape], [13, 50 + gape], [23, 49 + gape], [28, 40], [32, 48], [24, 56 + gape], [11, 56 + gape], [6, 53 + gape], [5, 46 + gape]], [0, 0.55]);
      for (let i = 0; i < 4; i++) line(11 + i * 4.4, 54 + gape, 12 + i * 4.4, 56 + gape, 1, 1);
    });
    const w = Math.sin(f * TAU / 8), w2 = Math.cos(f * TAU / 12);
    part(() => {
      curve([19, 49 + gape], [15 + w * 3, 43], [11 + w2 * 2, 41 + w], 1.6, 1.1, [0, 0.4]);
      curve([15, 45 + gape * 0.5], [18, 40 + w2], [22 + w * 2, 42 - w2], 1.3, 0.9, [0, 0.4]);
    });
    if (f % 12 < 6) spark(11 + Math.round(w2 * 2), 36, f % 12 < 3 ? 1 : 0);
    for (const x of [11, 15]) {
      poly([[x - 1, 32], [x + 1.4, 32], [x + 0.2, 35.6]], 0);
      poly([[x, 51 + gape], [x + 2.6, 51 + gape], [x + 1.3, 47.4 + gape]], 0);
    }
    ell(20, 25, 3.8, 3.6, 1); ell(20, 25, 2.8, 2.8, 0);
    if (f > 36 && f < 40) line(18, 25, 22, 25, 1, 2);
    else { rect(19, 23.6, 2, 3, 1); dot(19.2, 24, 0.7, 0); }
    line(15.4, 20.4, 24.6, 21.4, 1, 3);
    dot(7.4, 28.4, 1.2, 1); dot(10, 26.4, 1.2, 1);
    scales([[25.6, 27], [27.6, 32], [23.4, 21], [15, 28.6], [28.6, 38], [24, 36]]);
    for (let i = 0; i < 3; i++) {
      const q = ((f + i * 16) % N) / N;
      post.push(() => {
        const x = 7 + i * 2 + Math.sin(q * TAU * 2) * 1.5, y = 20 - q * 13;
        dot(x, y, 3.2, 1); dot(x, y, 2, 0); dot(x, y, 0.6, 0.5);
      });
    }
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return alligator_turtle_mono;
},
function(){
const koshari_mono = (() => {
  const S = 76;
  const D = 156, N = 48, TAU = Math.PI * 2, k = D / S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(D * D), lay = new Uint8Array(D * D), list = new Int32Array(D * D);
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const OFF = [
    [-1, 1, -D, D],
    [-1, 1, -D, D, -D - 1, -D + 1, D - 1, D + 1, -2, 2, -2 * D, 2 * D]
  ];
  let cnt = 0, inPart = false;
  const post = [];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const hash = (a, b) => {
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const HX = x => (x + 0.5) * k - 0.5;
  // 濃さ d（0=白, 1=黒）を組織的ディザで2値化して置く
  function put(X, Y, d) {
    if (X < 0 || Y < 0 || X >= D || Y >= D) return;
    const i = Y * D + X, c = d * 16 > BAY[(Y & 3) * 4 + (X & 3)] + 0.5 ? 2 : 1;
    if (inPart) { if (!lay[i]) list[cnt++] = i; lay[i] = c; }
    else main[i] = c;
  }
  // 素材：数値=平塗り, 配列=[明部, 影部], 関数=模様
  function tone(m, light, x, y, X, Y) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(x, y, X, Y, light);
    const s = (0.74 - light) * 1.7;
    return m[0] + (m[1] - m[0]) * (s < 0 ? 0 : s > 1 ? 1 : s);
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(HX(x0) - 1)), xb = Math.min(D - 1, Math.ceil(HX(x1) + 1));
    const ya = Math.max(0, Math.floor(HX(y0) - 1)), yb = Math.min(D - 1, Math.ceil(HX(y1) + 1));
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / k - 0.5;
      for (let X = xa; X <= xb; X++) {
        const v = fn((X + 0.5) / k - 0.5, y, X, Y);
        if (v != null) put(X, Y, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y, X, Y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return null;
      return tone(m, 0.08 - 0.45 * dx / R - 0.55 * dy / R + 0.68 * Math.sqrt(1 - d), x, y, X, Y);
    });
  }
  function poly(p, m) {
    let a = 999, b = 999, e = -999, f = -999;
    const q = p.map(v => {
      a = Math.min(a, v[0]); e = Math.max(e, v[0]); b = Math.min(b, v[1]); f = Math.max(f, v[1]);
      return [HX(v[0]), HX(v[1])];
    });
    const ya = Math.max(0, Math.ceil(HX(b))), yb = Math.min(D - 1, Math.floor(HX(f)));
    const xs = [];
    for (let Y = ya; Y <= yb; Y++) {
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const s = q[i], t = q[j];
        if ((s[1] > Y) !== (t[1] > Y)) xs.push((t[0] - s[0]) * (Y - s[1]) / (t[1] - s[1]) + s[0]);
      }
      xs.sort((m1, m2) => m1 - m2);
      const y = (Y + 0.5) / k - 0.5;
      for (let n = 0; n + 1 < xs.length; n += 2) {
        for (let X = Math.ceil(xs[n]); X <= xs[n + 1]; X++) {
          const x = (X + 0.5) / k - 0.5;
          const v = tone(m, 1 - 0.45 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1), x, y, X, Y);
          if (v != null) put(X, Y, v);
        }
      }
    }
  }
  function rect(x0, y0, w, h, m) {
    const xa = Math.round(x0 * k), xb = Math.round((x0 + w) * k), ya = Math.round(y0 * k), yb = Math.round((y0 + h) * k);
    for (let Y = ya; Y < yb; Y++) {
      for (let X = xa; X < xb; X++) {
        const x = (X + 0.5) / k - 0.5, y = (Y + 0.5) / k - 0.5;
        const v = tone(m, 1 - Math.abs((X - xa) / (xb - xa) - 0.3) * 1.35, x, y, X, Y);
        if (v != null) put(X, Y, v);
      }
    }
  }
  function px(x, y, d) { rect(Math.round(x), Math.round(y), 1, 1, d); }
  function seg(x0, y0, x1, y1, r0, r1, m) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2), R = Math.max(r0, r1) + 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny * 1.3 > 0) { nx = -nx; ny = -ny; }
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      return tone(m, 0.52 + 0.48 * (ex * nx + ey * ny) / (r || 1), x, y, X, Y);
    });
  }
  function curve(a, b, c, r0, r1, m) {
    let p = a;
    for (let i = 1; i <= 8; i++) {
      const t = i / 8, u = 1 - t;
      const q = [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
      seg(p[0], p[1], q[0], q[1], r0 + (r1 - r0) * (i - 1) / 8, r0 + (r1 - r0) * t, m);
      p = q;
    }
  }
  // 太さ w（実ピクセル）の線
  function line(x0, y0, x1, y1, d, w) {
    const s = w || 2, ax = HX(x0), ay = HX(y0), bx = HX(x1), by = HX(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const h = (s - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n - h), Y = Math.round(ay + (by - ay) * i / n - h);
      for (let v = 0; v < s; v++) for (let u = 0; u < s; u++) put(X + u, Y + v, d);
    }
  }
  // 半径 r（実ピクセル）の丸
  function dot(x, y, r, d) {
    const cx = Math.round(HX(x)), cy = Math.round(HX(y)), R = Math.ceil(r);
    for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) if (u * u + v * v <= r * r + 0.3) put(cx + u, cy + v, d);
  }
  // 輪郭つきの部品を重ねる
  function part(fn, thin) {
    inPart = true; cnt = 0;
    fn();
    inPart = false;
    const off = OFF[thin ? 0 : 1];
    for (let j = 0; j < cnt; j++) {
      const i = list[j];
      if (lay[i - 1] && lay[i + 1] && lay[i - D] && lay[i + D]) continue;
      for (let n = 0; n < off.length; n++) {
        const t = i + off[n];
        if (main[t] && !lay[t]) main[t] = 2;
      }
    }
    for (let j = 0; j < cnt; j++) { const i = list[j]; main[i] = lay[i]; }
    for (let j = 0; j < cnt; j++) lay[list[j]] = 0;
  }
  // 光・しぶき・湯気（最後に黒縁つきの白で描く）
  function spark(x, y, r) {
    post.push(() => {
      const L = Math.round(r * k) + 2;
      const cx = Math.round(HX(x)), cy = Math.round(HX(y));
      for (let i = -L; i <= L; i++) for (let j = -1; j <= 1; j++) { put(cx + i, cy + j, 1); put(cx + j, cy + i, 1); }
      for (let v = -3; v <= 3; v++) for (let u = -3; u <= 3; u++) if (Math.abs(u) + Math.abs(v) <= 3) put(cx + u, cy + v, 1);
      for (let i = -L + 1; i <= L - 1; i++) { put(cx + i, cy, 0); put(cx, cy + i, 0); }
      for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) put(cx + u, cy + v, 0);
    });
  }
  function glint(x, y, r) {
    post.push(() => { const s = r || 1.2; dot(x, y, s + 1.5, 1); dot(x, y, s, 0); });
  }
  function stroke(pts, w, ink) {
    post.push(() => {
      for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], ink ? 0 : 1, w + 2);
      for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], ink ? 1 : 0, w);
    });
  }
  function render(f) {
    main.fill(0);
    post.length = 0;
    scene(f);
    const off = OFF[1];
    for (let i = D; i < D * D - D; i++) {
      const v = main[i];
      if (!v || v === 3) continue;
      if (main[i - 1] && main[i + 1] && main[i - D] && main[i + D]) continue;
      for (let n = 0; n < off.length; n++) if (!main[i + off[n]]) main[i + off[n]] = 3;
    }
    for (let n = 0; n < post.length; n++) post[n]();
    for (let i = 0; i < D * D; i++) out[i] = main[i] === 0 ? 0 : main[i] === 1 ? 0xfffbffff : 0xff1a1010;
  }
  // エジプトのコシャリ
  const RICE = [0, 0.3], RED = [0.55, 0.95], ON = [0.3, 0.8], CUP = [0, 0.45], BOWL = [0.35, 0.9];
  function scene(f) {
    const ph = f * TAU / N;
    const amt = Math.min(1, (f + 24) % 48 / 30);
    part(() => ell(36, 44, 28, 8, [0, 0.45]));
    part(() => {
      ell(36, 39, 24, 14, (x, y) => y < 44 ? clamp(0.02 + (x - 12) / 140, 0, 1) : null);
      ell(36, 43, 25, 5, RICE);
      for (let i = 0; i < 90; i++) {
        const a = i * 2.399, r = Math.sqrt((i + 0.5) / 90);
        const x = 36 + Math.cos(a) * 22 * r, y = 40 + Math.sin(a) * 9 * r - (1 - r) * 5;
        if (i % 5 === 0) { ell(x, y, 1.7, 1.2, 1); dot(x - 0.6, y - 0.4, 0.6, 0); }
        else if (i % 7 === 3) { curve([x - 1.6, y + 1], [x, y - 2], [x + 1.6, y], 0.5, 0.5, 0.95); }
        else if (i % 9 === 4) { ell(x, y, 1.6, 1.3, 1); ell(x, y, 0.9, 0.7, 0.15); }
        else line(x - 0.6, y + 0.3, x + 0.6, y - 0.3, i % 2 ? 0.9 : 0.5, 1);
      }
    });
    const spread = 7 + amt * 12;
    part(() => {
      ell(36, 33, spread, 3.6 + amt * 3, RED);
      for (const [dx, l] of [[-0.85, 10], [-0.35, 7], [0.4, 11], [0.85, 8]]) {
        const x = 36 + dx * spread;
        seg(x, 35, x + dx * 2, 35 + l * amt, 1.7, 1.4, RED);
      }
    });
    line(36 - spread * 0.6, 33.4, 36 - spread * 0.3, 31.4, 0, 3);
    for (let i = 0; i < 6; i++) {
      const x = 27 + (i * 11) % 19, y = 28 + (i * 5) % 7, a = i * 1.9;
      part(() => curve([x - Math.cos(a) * 3, y - Math.sin(a) * 1.6], [x, y - 3], [x + Math.cos(a) * 3, y + Math.sin(a) * 1.6], 1.1, 0.8, ON));
    }
    part(() => {
      scan(7, 42, 65, 66, (x, y) => {
        const u = (x - 36) / 27, e = Math.sqrt(Math.max(0, 1 - u * u));
        const top = 43 + 6.4 * e, bot = 43 + 22 * Math.pow(e, 0.7);
        if (Math.abs(u) > 1 || y < top || y > bot) return null;
        const s = clamp(Math.abs(u + 0.4) * 0.62 + (y - top) / 90, 0, 1);
        if (y < top + 2) return s * 0.4;
        if (y < top + 2.8) return 1;
        const zig = Math.abs((x % 8 + 8) % 8 - 4);
        const z = Math.abs(y - top - 8 + zig * 0.8);
        if (z < 1.4) return s * 0.45;
        if (z < 2.1) return 1;
        return 0.45 + s * 0.6;
      });
    });
    part(() => rect(26, 64, 21, 4, BOWL));
    if (amt < 1) {
      part(() => curve([43, 17], [37, 18], [36 + Math.sin(f * TAU / 12) * 0.6, 33], 1.8, 2.4, (x, y) => (y * 2 - f * 3 + 960) % 9 < 2 ? 0.1 : x < 37 ? 0.65 : 0.9));
    } else {
      const d = (f + 24) % 48 - 30;
      if (d < 9) part(() => ell(42 - d * 0.5, 19 + d * d * 0.2, 1.6, 2.4, RED));
    }
    const tilt = amt < 1 ? 0 : Math.min(3, ((f + 24) % 48 - 30) / 3);
    part(() => {
      curve([58, 8 - tilt], [68, 6], [62, 19 - tilt], 1.8, 1.8, CUP);
      poly([[40, 15 + tilt], [46, 9], [60, 5 - tilt], [64, 18 - tilt], [50, 23 - tilt * 0.6], [46, 18]], CUP);
      ell(53, 9 - tilt * 0.5, 8, 2.8, RED, -0.28);
      line(49, 19, 61, 15 - tilt, 1, 2); line(49.6, 21, 61.4, 17 - tilt, 0.6, 2);
    });
    for (let i = 0; i < 2; i++) {
      const q = ((f + i * 24) % N) / N;
      const x = 14 + i * 7, y = 34 - q * 18, pts = [];
      for (let j = 0; j < 6; j++) pts.push([x + Math.sin(j * 0.9 + ph * 2 + i) * 1.6, y - j]);
      stroke(pts, 2);
    }
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return koshari_mono;
},
function(){
const pani_puri_mono = (() => {
  const S = 76;
  const D = 156, N = 48, TAU = Math.PI * 2, k = D / S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(D * D), lay = new Uint8Array(D * D), list = new Int32Array(D * D);
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const OFF = [
    [-1, 1, -D, D],
    [-1, 1, -D, D, -D - 1, -D + 1, D - 1, D + 1, -2, 2, -2 * D, 2 * D]
  ];
  let cnt = 0, inPart = false;
  const post = [];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const hash = (a, b) => {
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const HX = x => (x + 0.5) * k - 0.5;
  // 濃さ d（0=白, 1=黒）を組織的ディザで2値化して置く
  function put(X, Y, d) {
    if (X < 0 || Y < 0 || X >= D || Y >= D) return;
    const i = Y * D + X, c = d * 16 > BAY[(Y & 3) * 4 + (X & 3)] + 0.5 ? 2 : 1;
    if (inPart) { if (!lay[i]) list[cnt++] = i; lay[i] = c; }
    else main[i] = c;
  }
  // 素材：数値=平塗り, 配列=[明部, 影部], 関数=模様
  function tone(m, light, x, y, X, Y) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(x, y, X, Y, light);
    const s = (0.74 - light) * 1.7;
    return m[0] + (m[1] - m[0]) * (s < 0 ? 0 : s > 1 ? 1 : s);
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(HX(x0) - 1)), xb = Math.min(D - 1, Math.ceil(HX(x1) + 1));
    const ya = Math.max(0, Math.floor(HX(y0) - 1)), yb = Math.min(D - 1, Math.ceil(HX(y1) + 1));
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / k - 0.5;
      for (let X = xa; X <= xb; X++) {
        const v = fn((X + 0.5) / k - 0.5, y, X, Y);
        if (v != null) put(X, Y, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y, X, Y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return null;
      return tone(m, 0.08 - 0.45 * dx / R - 0.55 * dy / R + 0.68 * Math.sqrt(1 - d), x, y, X, Y);
    });
  }
  function poly(p, m) {
    let a = 999, b = 999, e = -999, f = -999;
    const q = p.map(v => {
      a = Math.min(a, v[0]); e = Math.max(e, v[0]); b = Math.min(b, v[1]); f = Math.max(f, v[1]);
      return [HX(v[0]), HX(v[1])];
    });
    const ya = Math.max(0, Math.ceil(HX(b))), yb = Math.min(D - 1, Math.floor(HX(f)));
    const xs = [];
    for (let Y = ya; Y <= yb; Y++) {
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const s = q[i], t = q[j];
        if ((s[1] > Y) !== (t[1] > Y)) xs.push((t[0] - s[0]) * (Y - s[1]) / (t[1] - s[1]) + s[0]);
      }
      xs.sort((m1, m2) => m1 - m2);
      const y = (Y + 0.5) / k - 0.5;
      for (let n = 0; n + 1 < xs.length; n += 2) {
        for (let X = Math.ceil(xs[n]); X <= xs[n + 1]; X++) {
          const x = (X + 0.5) / k - 0.5;
          const v = tone(m, 1 - 0.45 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1), x, y, X, Y);
          if (v != null) put(X, Y, v);
        }
      }
    }
  }
  function rect(x0, y0, w, h, m) {
    const xa = Math.round(x0 * k), xb = Math.round((x0 + w) * k), ya = Math.round(y0 * k), yb = Math.round((y0 + h) * k);
    for (let Y = ya; Y < yb; Y++) {
      for (let X = xa; X < xb; X++) {
        const x = (X + 0.5) / k - 0.5, y = (Y + 0.5) / k - 0.5;
        const v = tone(m, 1 - Math.abs((X - xa) / (xb - xa) - 0.3) * 1.35, x, y, X, Y);
        if (v != null) put(X, Y, v);
      }
    }
  }
  function px(x, y, d) { rect(Math.round(x), Math.round(y), 1, 1, d); }
  function seg(x0, y0, x1, y1, r0, r1, m) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2), R = Math.max(r0, r1) + 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny * 1.3 > 0) { nx = -nx; ny = -ny; }
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      return tone(m, 0.52 + 0.48 * (ex * nx + ey * ny) / (r || 1), x, y, X, Y);
    });
  }
  function curve(a, b, c, r0, r1, m) {
    let p = a;
    for (let i = 1; i <= 8; i++) {
      const t = i / 8, u = 1 - t;
      const q = [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
      seg(p[0], p[1], q[0], q[1], r0 + (r1 - r0) * (i - 1) / 8, r0 + (r1 - r0) * t, m);
      p = q;
    }
  }
  // 太さ w（実ピクセル）の線
  function line(x0, y0, x1, y1, d, w) {
    const s = w || 2, ax = HX(x0), ay = HX(y0), bx = HX(x1), by = HX(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const h = (s - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n - h), Y = Math.round(ay + (by - ay) * i / n - h);
      for (let v = 0; v < s; v++) for (let u = 0; u < s; u++) put(X + u, Y + v, d);
    }
  }
  // 半径 r（実ピクセル）の丸
  function dot(x, y, r, d) {
    const cx = Math.round(HX(x)), cy = Math.round(HX(y)), R = Math.ceil(r);
    for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) if (u * u + v * v <= r * r + 0.3) put(cx + u, cy + v, d);
  }
  // 輪郭つきの部品を重ねる
  function part(fn, thin) {
    inPart = true; cnt = 0;
    fn();
    inPart = false;
    const off = OFF[thin ? 0 : 1];
    for (let j = 0; j < cnt; j++) {
      const i = list[j];
      if (lay[i - 1] && lay[i + 1] && lay[i - D] && lay[i + D]) continue;
      for (let n = 0; n < off.length; n++) {
        const t = i + off[n];
        if (main[t] && !lay[t]) main[t] = 2;
      }
    }
    for (let j = 0; j < cnt; j++) { const i = list[j]; main[i] = lay[i]; }
    for (let j = 0; j < cnt; j++) lay[list[j]] = 0;
  }
  // 光・しぶき・湯気（最後に黒縁つきの白で描く）
  function spark(x, y, r) {
    post.push(() => {
      const L = Math.round(r * k) + 2;
      const cx = Math.round(HX(x)), cy = Math.round(HX(y));
      for (let i = -L; i <= L; i++) for (let j = -1; j <= 1; j++) { put(cx + i, cy + j, 1); put(cx + j, cy + i, 1); }
      for (let v = -3; v <= 3; v++) for (let u = -3; u <= 3; u++) if (Math.abs(u) + Math.abs(v) <= 3) put(cx + u, cy + v, 1);
      for (let i = -L + 1; i <= L - 1; i++) { put(cx + i, cy, 0); put(cx, cy + i, 0); }
      for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) put(cx + u, cy + v, 0);
    });
  }
  function glint(x, y, r) {
    post.push(() => { const s = r || 1.2; dot(x, y, s + 1.5, 1); dot(x, y, s, 0); });
  }
  function stroke(pts, w, ink) {
    post.push(() => {
      for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], ink ? 0 : 1, w + 2);
      for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], ink ? 1 : 0, w);
    });
  }
  function render(f) {
    main.fill(0);
    post.length = 0;
    scene(f);
    const off = OFF[1];
    for (let i = D; i < D * D - D; i++) {
      const v = main[i];
      if (!v || v === 3) continue;
      if (main[i - 1] && main[i + 1] && main[i - D] && main[i + D]) continue;
      for (let n = 0; n < off.length; n++) if (!main[i + off[n]]) main[i + off[n]] = 3;
    }
    for (let n = 0; n < post.length; n++) post[n]();
    for (let i = 0; i < D * D; i++) out[i] = main[i] === 0 ? 0 : main[i] === 1 ? 0xfffbffff : 0xff1a1010;
  }
  // 一口パニプーリー
  const CR = [0, 0.7], POT = [0, 0.3], PEA = [0.2, 0.75], WAT = [0.35, 0.8], CUP = [0, 0.45], PLATE = [0, 0.45];
  function scene(f) {
    const q = (f + 24) % N;
    const lv = q < 34 ? q / 34 : 1;
    const pour = q < 34;
    const puff = q >= 34 && q < 40 ? 1 : 0;
    const cx = 32, cy = 43;
    part(() => ell(34, 61, 27, 6, PLATE));
    ell(34, 61, 20, 3.6, (x, y) => y < 60 ? 0.3 : 0.1);
    part(() => ell(cx, cy, 22 + puff * 0.6, 19 + puff * 0.6, CR));
    for (let i = 0; i < 46; i++) {
      const a = i * 2.399, r = 0.45 + 0.5 * Math.sqrt((i + 0.5) / 46);
      const x = cx + Math.cos(a) * 20 * r, y = cy + Math.sin(a) * 17 * r;
      if (y < cy - 6 && Math.abs(x - cx) < 16) continue;
      if (i % 3) { line(x - 0.6, y, x + 0.6, y - 0.4, 0.85, 1); } else { dot(x, y, 1.6, 0); dot(x + 0.6, y + 0.6, 0.6, 1); }
    }
    const oy = 32;
    part(() => ell(cx, oy, 15, 8.4, (x, y) => clamp((x - cx + 10) / 60 + (y > oy + 4 ? -0.05 : 0.05), 0, 1)));
    part(() => ell(cx, oy, 12.4, 6.4, 0.95));
    const inHole = (x, y) => (x - cx) * (x - cx) / 154 + (y - oy) * (y - oy) / 41 < 1;
    for (const [x, y, r] of [[25, 33, 4], [33, 30, 4.4], [39, 34, 3.6], [31, 35, 3.4]]) part(() => { ell(x, y, r, r * 0.75, POT); dot(x + 1, y + 0.4, 0.6, 1); }, true);
    for (const [x, y] of [[29, 30], [38, 30], [24, 30], [36, 34]]) part(() => { ell(x, y, 2.2, 2, PEA); dot(x - 0.6, y - 0.8, 0.9, 0); });
    for (const [x, y] of [[27, 33], [34, 33], [33, 28], [40, 33]]) line(x, y, x + 0.8, y + 0.4, 1, 2);
    if (lv > 0.05) {
      const wy = oy + 7 - lv * 8;
      scan(cx - 13, oy - 8, cx + 13, oy + 8, (x, y) => {
        if (!inHole(x, y) || y < wy) return null;
        if (y < wy + 0.9) return 0;
        if (hash(Math.floor(x * 0.9), Math.floor(y * 0.9)) > 0.94) return 1;
        return y < wy + 5 ? 0.3 : 0.65;
      });
      if (lv > 0.7) { const r = 3 + Math.sin(f * TAU / 12) * 1.5; for (let a = 0; a < TAU; a += 0.3) if (Math.sin(a * 3) > 0) dot(cx - 4 + Math.cos(a) * r * 1.6, wy + 3 + Math.sin(a) * r * 0.6, 0.8, 0); }
    }
    part(() => {
      scan(cx - 16, oy, cx + 16, oy + 10, (x, y) => {
        const u = (x - cx) / 15, v = (y - oy) / 8.4;
        const d = u * u + v * v, di = (x - cx) * (x - cx) / 154 + (y - oy) * (y - oy) / 41;
        return d <= 1 && di >= 1 ? (y > oy + 6 ? 0 : x > cx + 6 ? 0.3 : 0.08) : null;
      });
    });
    ell(18, 41, 2.2, 4.6, 0, 0.6);
    const t = pour ? 0 : Math.min(4, (q - 34) * 1.5) - Math.max(0, q - 44) * 1.5;
    if (pour) part(() => curve([43, 16], [35, 17], [33 + Math.sin(f * TAU / 12) * 0.7, 31], 1.5, 2.2, (x, y) => (y * 2 - f * 3 + 960) % 9 < 3 ? 0 : 0.6));
    else if (q < 39) part(() => ell(40 - (q - 34), 18 + (q - 34) * (q - 34) * 0.6, 1.5, 2.2, WAT));
    part(() => {
      curve([55, 10 - t], [66, 6 - t], [60, 19 - t], 1.6, 1.6, CUP);
      poly([[41, 14], [47, 8 - t * 0.5], [58, 6 - t], [61, 19 - t], [51, 22 - t * 0.5], [46, 18]], CUP);
      ell(52, 8 - t * 0.7, 7, 2.6, WAT, -0.2 - t * 0.04);
      line(48, 18, 60, 15 - t, 1, 2);
    });
    if (pour && lv > 0.1) for (let i = 0; i < 3; i++) {
      const a = (f * 2 + i * 7) % 12;
      if (a < 6) glint(33 + (i - 1) * (3 + a * 0.6), 27 - a * 0.7, 1);
    }
    if (q >= 33 && q < 45) spark(19, 27, [1, 2, 3, 3, 4, 3, 3, 2, 2, 1, 1, 0][q - 33]);
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pani_puri_mono;
},
function(){
const chitose_ame_mono = (() => {
  const S = 76;
  const D = 156, N = 48, TAU = Math.PI * 2, k = D / S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(D * D), lay = new Uint8Array(D * D), list = new Int32Array(D * D);
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const OFF = [
    [-1, 1, -D, D],
    [-1, 1, -D, D, -D - 1, -D + 1, D - 1, D + 1, -2, 2, -2 * D, 2 * D]
  ];
  let cnt = 0, inPart = false;
  const post = [];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const hash = (a, b) => {
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const HX = x => (x + 0.5) * k - 0.5;
  // 濃さ d（0=白, 1=黒）を組織的ディザで2値化して置く
  function put(X, Y, d) {
    if (X < 0 || Y < 0 || X >= D || Y >= D) return;
    const i = Y * D + X, c = d * 16 > BAY[(Y & 3) * 4 + (X & 3)] + 0.5 ? 2 : 1;
    if (inPart) { if (!lay[i]) list[cnt++] = i; lay[i] = c; }
    else main[i] = c;
  }
  // 素材：数値=平塗り, 配列=[明部, 影部], 関数=模様
  function tone(m, light, x, y, X, Y) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(x, y, X, Y, light);
    const s = (0.74 - light) * 1.7;
    return m[0] + (m[1] - m[0]) * (s < 0 ? 0 : s > 1 ? 1 : s);
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(HX(x0) - 1)), xb = Math.min(D - 1, Math.ceil(HX(x1) + 1));
    const ya = Math.max(0, Math.floor(HX(y0) - 1)), yb = Math.min(D - 1, Math.ceil(HX(y1) + 1));
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / k - 0.5;
      for (let X = xa; X <= xb; X++) {
        const v = fn((X + 0.5) / k - 0.5, y, X, Y);
        if (v != null) put(X, Y, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y, X, Y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return null;
      return tone(m, 0.08 - 0.45 * dx / R - 0.55 * dy / R + 0.68 * Math.sqrt(1 - d), x, y, X, Y);
    });
  }
  function poly(p, m) {
    let a = 999, b = 999, e = -999, f = -999;
    const q = p.map(v => {
      a = Math.min(a, v[0]); e = Math.max(e, v[0]); b = Math.min(b, v[1]); f = Math.max(f, v[1]);
      return [HX(v[0]), HX(v[1])];
    });
    const ya = Math.max(0, Math.ceil(HX(b))), yb = Math.min(D - 1, Math.floor(HX(f)));
    const xs = [];
    for (let Y = ya; Y <= yb; Y++) {
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const s = q[i], t = q[j];
        if ((s[1] > Y) !== (t[1] > Y)) xs.push((t[0] - s[0]) * (Y - s[1]) / (t[1] - s[1]) + s[0]);
      }
      xs.sort((m1, m2) => m1 - m2);
      const y = (Y + 0.5) / k - 0.5;
      for (let n = 0; n + 1 < xs.length; n += 2) {
        for (let X = Math.ceil(xs[n]); X <= xs[n + 1]; X++) {
          const x = (X + 0.5) / k - 0.5;
          const v = tone(m, 1 - 0.45 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1), x, y, X, Y);
          if (v != null) put(X, Y, v);
        }
      }
    }
  }
  function rect(x0, y0, w, h, m) {
    const xa = Math.round(x0 * k), xb = Math.round((x0 + w) * k), ya = Math.round(y0 * k), yb = Math.round((y0 + h) * k);
    for (let Y = ya; Y < yb; Y++) {
      for (let X = xa; X < xb; X++) {
        const x = (X + 0.5) / k - 0.5, y = (Y + 0.5) / k - 0.5;
        const v = tone(m, 1 - Math.abs((X - xa) / (xb - xa) - 0.3) * 1.35, x, y, X, Y);
        if (v != null) put(X, Y, v);
      }
    }
  }
  function px(x, y, d) { rect(Math.round(x), Math.round(y), 1, 1, d); }
  function seg(x0, y0, x1, y1, r0, r1, m) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2), R = Math.max(r0, r1) + 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny * 1.3 > 0) { nx = -nx; ny = -ny; }
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      return tone(m, 0.52 + 0.48 * (ex * nx + ey * ny) / (r || 1), x, y, X, Y);
    });
  }
  function curve(a, b, c, r0, r1, m) {
    let p = a;
    for (let i = 1; i <= 8; i++) {
      const t = i / 8, u = 1 - t;
      const q = [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
      seg(p[0], p[1], q[0], q[1], r0 + (r1 - r0) * (i - 1) / 8, r0 + (r1 - r0) * t, m);
      p = q;
    }
  }
  // 太さ w（実ピクセル）の線
  function line(x0, y0, x1, y1, d, w) {
    const s = w || 2, ax = HX(x0), ay = HX(y0), bx = HX(x1), by = HX(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const h = (s - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n - h), Y = Math.round(ay + (by - ay) * i / n - h);
      for (let v = 0; v < s; v++) for (let u = 0; u < s; u++) put(X + u, Y + v, d);
    }
  }
  // 半径 r（実ピクセル）の丸
  function dot(x, y, r, d) {
    const cx = Math.round(HX(x)), cy = Math.round(HX(y)), R = Math.ceil(r);
    for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) if (u * u + v * v <= r * r + 0.3) put(cx + u, cy + v, d);
  }
  // 輪郭つきの部品を重ねる
  function part(fn, thin) {
    inPart = true; cnt = 0;
    fn();
    inPart = false;
    const off = OFF[thin ? 0 : 1];
    for (let j = 0; j < cnt; j++) {
      const i = list[j];
      if (lay[i - 1] && lay[i + 1] && lay[i - D] && lay[i + D]) continue;
      for (let n = 0; n < off.length; n++) {
        const t = i + off[n];
        if (main[t] && !lay[t]) main[t] = 2;
      }
    }
    for (let j = 0; j < cnt; j++) { const i = list[j]; main[i] = lay[i]; }
    for (let j = 0; j < cnt; j++) lay[list[j]] = 0;
  }
  // 光・しぶき・湯気（最後に黒縁つきの白で描く）
  function spark(x, y, r) {
    post.push(() => {
      const L = Math.round(r * k) + 2;
      const cx = Math.round(HX(x)), cy = Math.round(HX(y));
      for (let i = -L; i <= L; i++) for (let j = -1; j <= 1; j++) { put(cx + i, cy + j, 1); put(cx + j, cy + i, 1); }
      for (let v = -3; v <= 3; v++) for (let u = -3; u <= 3; u++) if (Math.abs(u) + Math.abs(v) <= 3) put(cx + u, cy + v, 1);
      for (let i = -L + 1; i <= L - 1; i++) { put(cx + i, cy, 0); put(cx, cy + i, 0); }
      for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) put(cx + u, cy + v, 0);
    });
  }
  function glint(x, y, r) {
    post.push(() => { const s = r || 1.2; dot(x, y, s + 1.5, 1); dot(x, y, s, 0); });
  }
  function stroke(pts, w, ink) {
    post.push(() => {
      for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], ink ? 0 : 1, w + 2);
      for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], ink ? 1 : 0, w);
    });
  }
  function render(f) {
    main.fill(0);
    post.length = 0;
    scene(f);
    const off = OFF[1];
    for (let i = D; i < D * D - D; i++) {
      const v = main[i];
      if (!v || v === 3) continue;
      if (main[i - 1] && main[i + 1] && main[i - D] && main[i + D]) continue;
      for (let n = 0; n < off.length; n++) if (!main[i + off[n]]) main[i + off[n]] = 3;
    }
    for (let n = 0; n < post.length; n++) post[n]();
    for (let i = 0; i < D * D; i++) out[i] = main[i] === 0 ? 0 : main[i] === 1 ? 0xfffbffff : 0xff1a1010;
  }
  // 紅白の千歳飴
  const BAG = [0.5, 0.92], PAPER = [0, 0.25], GOLD = [0, 0.5], PINK = [0.45, 0.85], WHITE = [0, 0.35];
  function scene(f) {
    const ph = f * TAU / N;
    const sw = Math.sin(ph) * 0.11;
    const cs = Math.cos(sw), sn = Math.sin(sw);
    const R = (x, y) => [37 + x * cs - y * sn, 70 + x * sn + y * cs];
    const L = (x, y) => { const dx = x - 37, dy = y - 70; return [dx * cs + dy * sn, dy * cs - dx * sn]; };
    [[-9, -0.2, PINK, 0], [2, 0.02, WHITE, 8], [10, 0.2, PINK, 16], [-3, -0.07, WHITE, 24], [6, 0.11, PINK, 32]].forEach(c => {
      const t = (f + 48 - c[3]) % 48;
      const pop = t < 14 ? Math.sin(t / 14 * Math.PI) * 6 : 0;
      const h = 56 + pop;
      const a = R(c[0], -28), b = R(c[0] + c[1] * (h - 28), -h);
      part(() => {
        seg(a[0], a[1], b[0], b[1], 3.1, 3.1, c[2]);
        for (let j = 0.62; j < 0.95; j += 0.14) {
          const x = a[0] + (b[0] - a[0]) * j, y = a[1] + (b[1] - a[1]) * j;
          line(x - 2.2, y + 1.1, x + 2.2, y - 1.1, c[2] === PINK ? 0 : 0.9, c[2] === PINK ? 3 : 2);
        }
      });
      if (pop > 5) spark(b[0] + 5, b[1] + 1, 1);
    });
    part(() => {
      poly([R(-15, -43), R(15, -43), R(14, -2), R(-14, -2)], (x, y) => {
        const [u, v] = L(x, y);
        if (v < -39) return v < -41.4 ? 0 : v < -40.4 ? 0.15 : 1;
        if (v > -4) return 0.2;
        if (v > -5) return 1;
        if (Math.abs(u) > 13) return u < 0 ? 0.1 : 1;
        const a = (u + 40) % 8, b = (v + 60) % 8;
        if (Math.abs(a - 1) + Math.abs(b - 1) < 1.4) return 0;
        return clamp(0.62 + u / 40, 0, 1);
      });
    });
    const P = R;
    // 鶴
    part(() => {
      poly([P(-3, -31), P(-12, -37), P(-9, -30), P(-12, -29), P(-6, -25), P(0, -25)], PAPER);
      poly([P(0, -28), P(4, -37), P(11, -39), P(8, -34), P(9, -31), P(4, -26)], PAPER);
      const c = P(0, -26); ell(c[0], c[1], 5.6, 3.6, PAPER, sw - 0.2);
      const a = P(-3, -26), b = P(-7, -33), h = P(-4, -35);
      curve(a, b, h, 1.6, 1.3, PAPER);
      ell(h[0], h[1], 2, 1.8, PAPER);
      const t = P(4, -24), t2 = P(11, -22);
      seg(t[0], t[1], t2[0], t2[1], 2, 0.6, 1);
      for (const [u, v] of [[[-9, -34], [-3, -29]], [[-10, -30], [-4, -27]], [[9, -37], [3, -29]], [[9, -33], [4, -28]]]) {
        const m = P(u[0], u[1]), n = P(v[0], v[1]); line(m[0], m[1], n[0], n[1], 1, 1);
      }
    });
    const cr = P(-4, -37); dot(cr[0] + 0.4, cr[1], 2, 1);
    const ey = P(-4, -35); dot(ey[0], ey[1], 0.9, 1);
    const bk = P(-6, -34.6), bk2 = P(-10, -33); line(bk[0], bk[1], bk2[0], bk2[1], 0, 2);
    // 亀
    part(() => {
      for (const [x, y] of [[-6, -14], [5, -14], [-6, -8], [5, -8]]) { const p = P(x, y); ell(p[0], p[1], 2.4, 1.8, [0, 0.4]); }
      const hd = P(-9, -13); ell(hd[0], hd[1], 3, 2.6, [0, 0.4]);
      const c = P(0, -11); ell(c[0], c[1], 7.6, 6, GOLD, sw);
    });
    part(() => { const c = P(0, -11); ell(c[0], c[1], 5.6, 4.4, [0.55, 0.9], sw); });
    for (const [a, b] of [[[-2, -13], [2, -13]], [[2, -13], [3, -11]], [[3, -11], [2, -9]], [[2, -9], [-2, -9]], [[-2, -9], [-3, -11]], [[-3, -11], [-2, -13]], [[3, -11], [5, -11]], [[-3, -11], [-5, -11]]]) {
      const p = P(a[0], a[1]), r = P(b[0], b[1]);
      line(p[0], p[1], r[0], r[1], 0, 2);
    }
    const te = P(-10, -13.6); dot(te[0], te[1], 1, 1);
    part(() => { curve(P(-11, -42), P(-20, -36), P(-19, -26), 1, 1, 0); const p = P(-19, -23); ell(p[0], p[1], 2.4, 3.2, [0.35, 0.9]); line(p[0] - 1, p[1] + 1, p[0] - 1.4, p[1] + 3, 0, 1); });
    const s = f % 24;
    if (s < 6) { const p = P(9, -20); spark(p[0], p[1], [0, 1, 2, 2, 1, 0][s]); }
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return chitose_ame_mono;
},
function(){
const trdelnik_mono = (() => {
  const S = 74;
  const D = 156, N = 48, TAU = Math.PI * 2, k = D / S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(D * D), lay = new Uint8Array(D * D), list = new Int32Array(D * D);
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const OFF = [
    [-1, 1, -D, D],
    [-1, 1, -D, D, -D - 1, -D + 1, D - 1, D + 1, -2, 2, -2 * D, 2 * D]
  ];
  let cnt = 0, inPart = false;
  const post = [];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const hash = (a, b) => {
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const HX = x => (x + 0.5) * k - 0.5;
  // 濃さ d（0=白, 1=黒）を組織的ディザで2値化して置く
  function put(X, Y, d) {
    if (X < 0 || Y < 0 || X >= D || Y >= D) return;
    const i = Y * D + X, c = d * 16 > BAY[(Y & 3) * 4 + (X & 3)] + 0.5 ? 2 : 1;
    if (inPart) { if (!lay[i]) list[cnt++] = i; lay[i] = c; }
    else main[i] = c;
  }
  // 素材：数値=平塗り, 配列=[明部, 影部], 関数=模様
  function tone(m, light, x, y, X, Y) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(x, y, X, Y, light);
    const s = (0.74 - light) * 1.7;
    return m[0] + (m[1] - m[0]) * (s < 0 ? 0 : s > 1 ? 1 : s);
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(HX(x0) - 1)), xb = Math.min(D - 1, Math.ceil(HX(x1) + 1));
    const ya = Math.max(0, Math.floor(HX(y0) - 1)), yb = Math.min(D - 1, Math.ceil(HX(y1) + 1));
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / k - 0.5;
      for (let X = xa; X <= xb; X++) {
        const v = fn((X + 0.5) / k - 0.5, y, X, Y);
        if (v != null) put(X, Y, v);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y, X, Y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return null;
      return tone(m, 0.08 - 0.45 * dx / R - 0.55 * dy / R + 0.68 * Math.sqrt(1 - d), x, y, X, Y);
    });
  }
  function poly(p, m) {
    let a = 999, b = 999, e = -999, f = -999;
    const q = p.map(v => {
      a = Math.min(a, v[0]); e = Math.max(e, v[0]); b = Math.min(b, v[1]); f = Math.max(f, v[1]);
      return [HX(v[0]), HX(v[1])];
    });
    const ya = Math.max(0, Math.ceil(HX(b))), yb = Math.min(D - 1, Math.floor(HX(f)));
    const xs = [];
    for (let Y = ya; Y <= yb; Y++) {
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const s = q[i], t = q[j];
        if ((s[1] > Y) !== (t[1] > Y)) xs.push((t[0] - s[0]) * (Y - s[1]) / (t[1] - s[1]) + s[0]);
      }
      xs.sort((m1, m2) => m1 - m2);
      const y = (Y + 0.5) / k - 0.5;
      for (let n = 0; n + 1 < xs.length; n += 2) {
        for (let X = Math.ceil(xs[n]); X <= xs[n + 1]; X++) {
          const x = (X + 0.5) / k - 0.5;
          const v = tone(m, 1 - 0.45 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (f - b || 1), x, y, X, Y);
          if (v != null) put(X, Y, v);
        }
      }
    }
  }
  function rect(x0, y0, w, h, m) {
    const xa = Math.round(x0 * k), xb = Math.round((x0 + w) * k), ya = Math.round(y0 * k), yb = Math.round((y0 + h) * k);
    for (let Y = ya; Y < yb; Y++) {
      for (let X = xa; X < xb; X++) {
        const x = (X + 0.5) / k - 0.5, y = (Y + 0.5) / k - 0.5;
        const v = tone(m, 1 - Math.abs((X - xa) / (xb - xa) - 0.3) * 1.35, x, y, X, Y);
        if (v != null) put(X, Y, v);
      }
    }
  }
  function px(x, y, d) { rect(Math.round(x), Math.round(y), 1, 1, d); }
  function seg(x0, y0, x1, y1, r0, r1, m) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2), R = Math.max(r0, r1) + 1;
    let nx = -dy / L, ny = dx / L;
    if (nx + ny * 1.3 > 0) { nx = -nx; ny = -ny; }
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      return tone(m, 0.52 + 0.48 * (ex * nx + ey * ny) / (r || 1), x, y, X, Y);
    });
  }
  function curve(a, b, c, r0, r1, m) {
    let p = a;
    for (let i = 1; i <= 8; i++) {
      const t = i / 8, u = 1 - t;
      const q = [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
      seg(p[0], p[1], q[0], q[1], r0 + (r1 - r0) * (i - 1) / 8, r0 + (r1 - r0) * t, m);
      p = q;
    }
  }
  // 太さ w（実ピクセル）の線
  function line(x0, y0, x1, y1, d, w) {
    const s = w || 2, ax = HX(x0), ay = HX(y0), bx = HX(x1), by = HX(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const h = (s - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n - h), Y = Math.round(ay + (by - ay) * i / n - h);
      for (let v = 0; v < s; v++) for (let u = 0; u < s; u++) put(X + u, Y + v, d);
    }
  }
  // 半径 r（実ピクセル）の丸
  function dot(x, y, r, d) {
    const cx = Math.round(HX(x)), cy = Math.round(HX(y)), R = Math.ceil(r);
    for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) if (u * u + v * v <= r * r + 0.3) put(cx + u, cy + v, d);
  }
  // 輪郭つきの部品を重ねる
  function part(fn, thin) {
    inPart = true; cnt = 0;
    fn();
    inPart = false;
    const off = OFF[thin ? 0 : 1];
    for (let j = 0; j < cnt; j++) {
      const i = list[j];
      if (lay[i - 1] && lay[i + 1] && lay[i - D] && lay[i + D]) continue;
      for (let n = 0; n < off.length; n++) {
        const t = i + off[n];
        if (main[t] && !lay[t]) main[t] = 2;
      }
    }
    for (let j = 0; j < cnt; j++) { const i = list[j]; main[i] = lay[i]; }
    for (let j = 0; j < cnt; j++) lay[list[j]] = 0;
  }
  // 光・しぶき・湯気（最後に黒縁つきの白で描く）
  function spark(x, y, r) {
    post.push(() => {
      const L = Math.round(r * k) + 2;
      const cx = Math.round(HX(x)), cy = Math.round(HX(y));
      for (let i = -L; i <= L; i++) for (let j = -1; j <= 1; j++) { put(cx + i, cy + j, 1); put(cx + j, cy + i, 1); }
      for (let v = -3; v <= 3; v++) for (let u = -3; u <= 3; u++) if (Math.abs(u) + Math.abs(v) <= 3) put(cx + u, cy + v, 1);
      for (let i = -L + 1; i <= L - 1; i++) { put(cx + i, cy, 0); put(cx, cy + i, 0); }
      for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) put(cx + u, cy + v, 0);
    });
  }
  function glint(x, y, r) {
    post.push(() => { const s = r || 1.2; dot(x, y, s + 1.5, 1); dot(x, y, s, 0); });
  }
  function stroke(pts, w, ink) {
    post.push(() => {
      for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], ink ? 0 : 1, w + 2);
      for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], ink ? 1 : 0, w);
    });
  }
  function render(f) {
    main.fill(0);
    post.length = 0;
    scene(f);
    const off = OFF[1];
    for (let i = D; i < D * D - D; i++) {
      const v = main[i];
      if (!v || v === 3) continue;
      if (main[i - 1] && main[i + 1] && main[i - D] && main[i + D]) continue;
      for (let n = 0; n < off.length; n++) if (!main[i + off[n]]) main[i + off[n]] = 3;
    }
    for (let n = 0; n < post.length; n++) post[n]();
    for (let i = 0; i < D * D; i++) out[i] = main[i] === 0 ? 0 : main[i] === 1 ? 0xfffbffff : 0xff1a1010;
  }
  // 煙突形の巻き焼き菓子
  const WD = [0.25, 0.85];
  function scene(f) {
    const ph = f * TAU / N;
    const bake = 0.5 - 0.5 * Math.cos(ph + 2);
    part(() => {
      poly([[9, 55], [63, 55], [59, 67], [13, 67]], [0.45, 0.95]);
      rect(8, 53, 57, 4, [0, 0.55]);
      line(9, 56.6, 63, 56.6, 1, 2);
      for (let x = 19; x < 55; x += 8) { rect(x, 60, 4, 3, 1); line(x, 63.2, x + 3.4, 63.2, 0, 1); }
    });
    for (let i = 0; i < 9; i++) {
      const x = 14 + i * 5.6, y = 51 - (i % 3);
      part(() => {
        ell(x, y, 4, 3, 1);
        const hot = Math.sin(f * TAU / 16 + i * 2.1);
        line(x - 1.6, y + 0.4, x, y - 0.6, 0, hot > 0 ? 3 : 1); line(x, y - 0.6, x + 1.6, y + 0.8, 0, hot > 0.5 ? 3 : 1);
        if (hot > 0) dot(x, y - 1.6, 0.8, 0);
      });
    }
    for (let i = 0; i < 6; i++) {
      const x = 17 + i * 8, h = 4 + Math.sin(f * TAU / 8 + i * 1.7) * 2.4;
      part(() => {
        poly([[x - 2.8, 49], [x + Math.sin(ph * 4 + i), 49 - h - 2.4], [x + 2.8, 49]], 0);
        poly([[x - 1.2, 49], [x, 49 - h * 0.6], [x + 1.4, 49]], 0.45);
      });
    }
    for (const x of [11, 61]) part(() => { rect(x - 2, 28, 4, 26, [0.1, 0.9]); line(x - 1, 30, x - 1, 52, 0, 1); });
    part(() => seg(9, 28, 63, 28, 2.6, 2.6, WD));
    part(() => {
      seg(9, 28, 7, 28, 3.4, 3.4, WD);
      seg(63, 28, 65, 28, 3.4, 3.4, WD);
    });
    const hx = 66, a = f * TAU / 24;
    part(() => { seg(hx, 28, hx - 1, 28 + Math.sin(a) * 7, 1.2, 1.2, [0.1, 0.8]); ell(hx - 1, 28 + Math.sin(a) * 8, 2, 2.4, WD); });
    const phase = f * 12 / 24;
    part(() => {
      scan(14, 13, 58, 43, (x, y) => {
        const s = (x + (y - 28) * 0.5 - phase + 480) % 12;
        const bulge = s < 6 ? Math.sin(s / 6 * Math.PI) : Math.sin((s - 6) / 6 * Math.PI);
        const h = 11.5 + bulge * 1.6;
        const dy = (y - 28) / h;
        if (Math.abs(dy) > 1 || x < 15 || x > 57) return null;
        if ((x < 15.6 || x > 56.4) && Math.abs(dy) > 0.8) return null;
        const m = (x - (y - 28) * 0.55 - phase + 480) % 12;
        if (m < 1.1) return 1;
        const base = 0.08 + bake * 0.3;
        return clamp(base + dy * 0.42 + Math.abs(dy) * 0.18 + (m < 3.5 ? -0.2 : m > 9.5 ? 0.28 : 0), 0, 1);
      });
    });
    for (let i = 0; i < 56; i++) {
      const x = 17 + ((i * 17 + phase) % 40), y = 18 + (i * 11) % 21;
      if (i % 4 === 1) dot(x, y, 0.8, 0); else dot(x, y, 0.6, 1);
    }
    part(() => { ell(57, 28, 3.4, 11.6, [0, 0.4]); ell(57, 28, 2.2, 6.4, 1); ell(57, 28, 1.4, 4.6, WD); });
    for (let i = 0; i < 5; i++) {
      const q = ((f + i * 10) % 24) / 24;
      glint(16 + i * 10 + Math.sin(q * TAU) * 2, 42 - q * 3, 0.8);
    }
    for (let i = 0; i < 3; i++) {
      const q = ((f + i * 16) % N) / N, x = 22 + i * 13, y = 13 - q * 6, pts = [];
      for (let j = 0; j < 6; j++) pts.push([x + Math.sin(j * 0.9 + ph * 3 + i) * 1.7, y - j + 1]);
      stroke(pts, 2);
    }
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return trdelnik_mono;
}
]);
