window.pixelBatch("5281-mono",[
function(){
const lamassu_mono = (() => {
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
  // 人面有翼の守護牛ラマッス
  const STONE = [0.04, 0.62], FAR = [0.5, 0.9], FEA = [0, 0.55], GOLD = [0, 0.6], HAIR = [0.6, 1];
  function leg(x, top, m, fwd) {
    part(() => {
      seg(x, top, x + fwd, 58, 3.6, 2.6, m);
      seg(x + fwd, 58, x + fwd - 1, 65, 2.6, 2.4, m);
      line(x + fwd - 1, top + 3, x + fwd - 0.5, 57, 0.8, 1);
      rect(x + fwd - 4, 65, 7, 4, [0.5, 1]);
      line(x + fwd - 3, 65.5, x + fwd + 1, 65.5, 0, 1);
    });
  }
  function scene(f) {
    const ph = f * TAU / N;
    const open = 0.5 - 0.5 * Math.cos(ph + 2.2);
    const wing = (bx, by, spread, m, scale) => {
      for (let i = 0; i < 7; i++) {
        const j = i / 6;
        const a = -0.12 - j * (0.45 + 0.85 * spread) - (1 - spread) * 0.08;
        const len = (20 + 14 * j) * (0.72 + 0.28 * spread) * scale;
        const mx = bx + Math.cos(a) * len * 0.55, my = by + Math.sin(a) * len * 0.55 - 3;
        const ex = bx + Math.cos(a) * len, ey = by + Math.sin(a) * len - 1;
        part(() => {
          curve([bx, by], [mx, my], [ex, ey], 3.4, 1.4, m);
          line(bx + (mx - bx) * 0.7, by + (my - by) * 0.7, ex - 1, ey, 1, 1);
        });
      }
      part(() => {
        ell(bx + 4, by - 3, 7, 5, m, -0.6);
        for (let i = 0; i < 4; i++) line(bx + i * 2.6, by - 3 - i * 1.2, bx + 2 + i * 2.6, by - 1 - i * 1.2, 1, 1);
      });
    };
    wing(36, 35, open, FAR, 0.92);
    part(() => curve([60, 42], [70, 42], [66, 58 + Math.round(Math.sin(ph))], 1.6, 1.2, STONE));
    part(() => ell(66 + Math.round(Math.sin(ph)), 60, 2.8, 4.5, HAIR));
    leg(33, 50, FAR, 2);
    leg(53, 50, FAR, -1);
    part(() => {
      ell(44, 46, 19, 11, STONE);
      ell(57, 45, 8.5, 9.5, STONE);
      poly([[22, 34], [34, 34], [38, 50], [28, 56], [22, 50]], STONE);
      for (let i = 0; i < 4; i++) curve([44 + i * 3.5, 49], [46 + i * 3.5, 53], [45 + i * 3.5, 56], 0.4, 0.4, 0.9);
      for (let i = 0; i < 9; i++) dot(30 + (i % 3) * 3, 40 + Math.floor(i / 3) * 3.4, 1.3, 1);
    });
    leg(28, 51, STONE, -2);
    leg(58, 49, STONE, 1);
    part(() => ell(56, 49, 5, 7, STONE, -0.4));
    wing(38, 39, open, FEA, 1);
    part(() => {
      ell(25, 27, 9, 10, HAIR);
      for (let i = 0; i < 4; i++) { ell(31, 27 + i * 4, 3.2, 2.6, HAIR); dot(30.5, 26.5 + i * 4, 1.4, 0); }
    });
    part(() => ell(20, 26, 7.5, 8, [0, 0.4]));
    part(() => {
      poly([[11, 29], [16, 31], [24, 31], [29, 27], [29, 42], [25, 49], [21, 45], [17, 50], [12, 43]], HAIR);
      for (let r = 34; r < 47; r += 3) for (let c = 13; c < 28; c += 3) {
        const x = c + (r % 2);
        line(x, r, x + 1, r + 0.6, 0, 1); line(x + 1, r + 0.6, x + 0.4, r + 1.6, 0, 1);
      }
    });
    part(() => { seg(14, 32, 19, 30, 0.9, 1.4, 1); seg(19, 30, 25, 32, 1.4, 0.9, 1); }, true);
    const blink = f % 48 > 30 && f % 48 < 34;
    for (const ex of [15, 22]) {
      line(ex - 1.5, 22.5, ex + 2.5, 22, 1, 3);
      if (blink) line(ex - 0.5, 25, ex + 2.5, 25, 1, 2);
      else { rect(ex - 1, 24, 4, 2, 0); line(ex - 0.5, 23.6, ex + 2.5, 23.6, 1, 1); rect(ex + 0.5, 23.8, 1.4, 2.4, 1); }
    }
    line(19, 24, 19.5, 28, 0.8, 2); line(17, 28.4, 19.5, 28.4, 1, 1);
    line(17, 34, 20.4, 34, 1, 2); line(17.5, 35.4, 20, 35.4, 0, 2);
    part(() => {
      rect(13, 9, 15, 8, GOLD);
      for (const x of [13, 18, 23]) poly([[x, 10], [x + 2.5, 5], [x + 5, 10]], GOLD);
      rect(12, 16, 17, 3, 0);
      for (let x = 14; x < 28; x += 4) dot(x, 17, 2, 1);
      line(13, 13, 27, 13, 1, 2);
      for (let x = 15; x < 27; x += 3) line(x, 14, x, 15.4, 1, 1);
    });
    dot(20, 11, 2.6, 1); dot(19.7, 10.7, 1, 0);
    const tw = f % 16;
    if (tw < 6) spark([14, 26, 20][Math.floor(f / 16)], [10, 9, 6][Math.floor(f / 16)], [1, 2, 3, 2, 1, 1][tw]);
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lamassu_mono;
},
function(){
const peryton_mono = (() => {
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
  // 鳥翼の鹿ペリュトン
  const FUR = [0.3, 0.9], GRN = [0.08, 0.72], HORN = [0, 0.4];
  function scene(f) {
    const ph = f * TAU / N;
    const bob = Math.round(1.8 * Math.sin(ph));
    const flap = Math.sin(ph * 2 + 0.6);
    const wx = Math.round(1.8 * Math.sin(ph * 2)), squash = bob * 0.5;
    // 人の形の影
    part(() => {
      ell(14 + wx, 65, 4.5 - squash * 0.3, 3, 1);
      poly([[19, 63], [34 + wx, 62], [36, 66], [20, 67]], 1);
      seg(24, 63, 31 + wx * 2, 60, 1, 1, 1);
      seg(34, 63, 48 - wx, 61, 1.6, 1, 1);
      seg(35, 66, 49 + wx, 67, 1.6, 1, 1);
      line(22, 65, 32 + wx, 64, 0.5, 2);
    });
    const wing = (sx, sy, dir, m, rib) => {
      const tipx = sx + dir * 20, tipy = sy - 5 - flap * 15;
      for (let i = 0; i < 6; i++) {
        const j = i / 5;
        const ex = tipx - dir * j * 17, ey = tipy + j * (12 + flap * 6) + (1 - flap) * 2;
        const c = [sx + dir * 9, sy - 9 - flap * 8];
        part(() => {
          curve([sx, sy], c, [ex, ey], 3.4, 1.3, m);
          line((sx + 2 * c[0] + ex) / 4, (sy + 2 * c[1] + ey) / 4, ex - dir * 0.6, ey, rib, 1);
        });
      }
      part(() => curve([sx, sy], [sx + dir * 9, sy - 9 - flap * 8], [sx + dir * 15, sy - 5 - flap * 11], 3.6, 2, [m[0] * 0.5, m[1] * 0.8]));
    };
    const y = bob;
    wing(43, 32 + y, 1, [0.55, 1], 0);
    for (let i = 0; i < 4; i++) {
      const e = [63 - i * 2, 37 + y + i * 6 + Math.round(Math.sin(ph + i))];
      part(() => {
        curve([49, 39 + y], [58, 39 + y + i * 3], e, 3, 1.4, GRN);
        line(55, 39.5 + y + i * 2.6, e[0] - 1, e[1], 1, 1);
      });
    }
    for (const [x, j] of [[45, 1], [34, 0]]) {
      part(() => {
        seg(x, 43 + y, x + 3 - j * 6, 50 + y, 2.6, 1.6, FUR);
        seg(x + 3 - j * 6, 50 + y, x - 1 - j * 2, 56 + y, 1.4, 1.2, FUR);
        seg(x - 1 - j * 2, 57 + y, x - 2 - j * 2, 58 + y, 1.6, 1.8, 1);
      });
    }
    part(() => {
      ell(40, 39 + y, 13, 8.5, FUR, -0.12);
      ell(38, 43 + y, 8, 3.6, [0, 0.4]);
      seg(32, 37 + y, 23, 27 + y, 5.4, 3.8, FUR);
      for (let i = 0; i < 6; i++) dot(37 + (i % 3) * 4.4 + (i > 2 ? 2 : 0), 35 + y + (i > 2 ? 3.6 : 0), 1.3, 0);
    });
    part(() => {
      ell(21, 24 + y, 6.5, 6, [0.2, 0.75]);
      seg(19, 26 + y, 11, 30 + y, 4.2, 2.6, [0.2, 0.75]);
      ell(12, 31 + y, 3, 2.2, [0, 0.3]);
    });
    part(() => ell(10, 29 + y, 1.6, 1.4, 1));
    part(() => { ell(28, 20 + y, 5, 2.4, FUR, -0.6); ell(27.8, 20.2 + y, 3, 1, 0, -0.6); });
    dot(19.8, 23.4 + y, 3.4, 0); dot(19.8, 23.4 + y, 2.2, 1); dot(19.3, 22.8 + y, 0.8, 0);
    line(12, 32.4 + y, 16, 31 + y, 1, 1);
    part(() => {
      curve([22, 19 + y], [20, 8 + y], [12, 7 + y], 1.7, 0.8, HORN);
      seg(19, 13 + y, 12, 14 + y, 1, 0.5, HORN);
      seg(18, 9 + y, 18, 4 + y, 1, 0.5, HORN);
      curve([25, 19 + y], [29, 8 + y], [38, 6 + y], 1.7, 0.8, HORN);
      seg(28, 12 + y, 36, 14 + y, 1, 0.5, HORN);
      seg(31, 8 + y, 30, 4 + y, 1, 0.5, HORN);
    });
    wing(39, 35 + y, 1, GRN, 1);
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return peryton_mono;
},
function(){
const akaname_mono = (() => {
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
  // 長い舌の垢嘗
  const SKIN = [0.03, 0.55], WD = [0.1, 0.75], MOP = [0.65, 1], TNG = [0.3, 0.8];
  function scene(f) {
    const ph = f * TAU / N;
    const lick = 0.5 - 0.5 * Math.cos(f * TAU / 24);
    const br = Math.round(Math.sin(ph * 2) * 0.8);
    part(() => {
      ell(31, 48, 24, 7, WD);
      ell(31, 48, 21, 5, (x, y) => y < 47 ? 0.9 : 0.65);
    });
    part(() => {
      ell(24, 43 + br, 11, 10, SKIN);
      poly([[15, 42], [34, 42], [31, 51], [17, 51]], [0.55, 0.95]);
      for (let x = 18; x < 32; x += 4) line(x, 44, x - 0.5, 50, 0, 1);
    });
    part(() => {
      scan(6, 48, 56, 66, (x, y) => {
        const u = (x - 31) / 24, e = Math.sqrt(Math.max(0, 1 - u * u));
        const top = 48 + 6.5 * e, bot = 59 + 6 * e;
        if (Math.abs(u) > 1 || y < top || y > bot) return null;
        const s = clamp(Math.abs(u + 0.4) * 0.72, 0, 1);
        if ((y - top > 2 && y - top < 5) || (bot - y > 1.5 && bot - y < 4.5)) {
          const edge = (y - top > 2 && y - top < 2.6) || (y - top < 5 && y - top > 4.4) || (bot - y > 1.5 && bot - y < 2.1) || (bot - y < 4.5 && bot - y > 3.9);
          return edge ? 1 : 0.35 + s * 0.6;
        }
        const g = (x + 3) % 7;
        return g < 0.6 ? 1 : g < 1.2 ? 0 : s * 0.85 + (Math.abs(g - 4 - Math.sin(y * 0.8) * 0.6) < 0.25 ? 0.5 : 0);
      });
    });
    for (const d of [-1, 1]) {
      part(() => {
        seg(24 + d * 7, 46 + br, 24 + d * 13, 40, 4, 3.4, SKIN);
        seg(24 + d * 13, 40, 24 + d * 10, 52, 3, 2, SKIN);
        for (let j = -1; j <= 1; j++) seg(24 + d * 10, 52, 24 + d * 10 + j * 3, 56, 1.1, 0.7, SKIN);
      });
    }
    const hy = 27 + br + Math.round(lick * 2), hx = 30 + Math.round(lick * 2);
    part(() => {
      const locks = [[-12, 4, -20, 16], [-13, -1, -23, 4], [-10, -8, -19, -10], [-4, -11, -8, -19], [3, -11, 6, -20], [9, -8, 17, -14], [11, -2, 21, -2], [-9, 8, -13, 20]];
      locks.forEach((l, i) => {
        const w = Math.sin(ph * 2 + i * 1.3) * 1.2;
        part(() => {
          curve([hx, hy - 3], [hx + l[0], hy + l[1]], [hx + l[2] + w, hy + l[3]], 4.5, 0.7, MOP);
          line(hx + l[0] * 0.7, hy - 1 + l[1] * 0.8, hx + (l[0] + l[2]) * 0.5 + w, hy + (l[1] + l[3]) * 0.5, 0, 1);
        }, true);
      });
      ell(hx - 1, hy - 3, 12, 10, MOP);
    });
    part(() => ell(hx + 2, hy + 1, 10, 9, SKIN));
    part(() => {
      for (const [dx, tip] of [[-6, 3], [-1, 6], [4, 2], [8, 5]]) poly([[hx + dx - 2, hy - 9], [hx + dx + 4, hy - 8], [hx + dx + tip - 3, hy - 2]], MOP);
    });
    for (const ex of [hx - 1, hx + 8]) {
      ell(ex, hy, 3.3, 3.3, 1);
      ell(ex, hy, 2.3, 2.3, 0);
      rect(ex - 0.2, hy - 0.2, 1.8, 1.8, 1);
    }
    dot(hx + 4, hy + 3, 1, 1); dot(hx + 6, hy + 3, 1, 1);
    part(() => ell(hx + 4, hy + 6, 5.5, 2.6, 1));
    for (const x of [hx + 1, hx + 7]) poly([[x - 1, hy + 3.6], [x + 1.4, hy + 3.6], [x + 0.2, hy + 6.4]], 0);
    const tx = 55 + Math.round(lick * 6), ty = 55 - Math.round(lick * 19);
    part(() => {
      curve([hx + 4, hy + 7], [hx + 11, hy + 23], [46, 46 - lick * 2], 3, 3.8, TNG);
      curve([46, 46 - lick * 2], [56 + lick * 3, 46 - lick * 6], [tx, ty], 3.8, 2.6, TNG);
      curve([hx + 5, hy + 9], [hx + 12, hy + 21], [46, 45 - lick * 2], 0.45, 0.45, 1);
      curve([hx + 4, hy + 8], [hx + 9, hy + 20], [44, 44 - lick * 2], 0.4, 0.4, 0);
    });
    if (lick > 0.85) for (const [dx, dy] of [[3, -5], [6, 1], [-3, -7]]) glint(tx + dx, ty + dy, 1.4);
    const dq = (f % 24) / 24;
    glint(52, 45 + Math.round(dq * 16), dq < 0.5 ? 1.6 : 0.8);
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return akaname_mono;
},
function(){
const ratatoskr_mono = (() => {
  const S = 78;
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
  // 世界樹を駆ける栗鼠
  const RF = [0.3, 0.85], SIL = [0, 0.4], LF = [0.2, 0.8];
  function scene(f) {
    const ph = f * TAU / N;
    const y = 37 - Math.round(7 * Math.cos(ph));
    const atEnd = Math.abs(Math.sin(ph)) < 0.38;
    const d = f < 24 ? 1 : -1;
    part(() => {
      poly([[17, 6], [39, 6], [37, 24], [39, 44], [38, 54], [46, 62], [34, 60], [28, 62], [22, 60], [10, 62], [18, 54], [19, 40], [17, 24]], (x, yy, X, Y) => {
        const u = (x - 28) / 11;
        const g = (x * 2.4 + Math.sin(yy * 0.3 + x * 0.7) * 2 + 110) % 8;
        if (g < 1.5) return 1;
        if (g < 2.4) return 0.05;
        return clamp(0.3 + Math.abs(u + 0.35) * 0.55, 0, 0.85) + (hash(X >> 2, Y >> 1) > 0.86 ? 0.25 : 0);
      });
      ell(24, 34, 2.4, 3.6, 0);
      ell(24.3, 34.2, 1.7, 2.8, 1);
    });
    part(() => curve([19, 17], [12, 14], [8, 17], 2.6, 1.4, [0.35, 0.9]));
    const clump = (cx, cy, i) => {
      const s = Math.round(Math.sin(ph + i) * 0.8);
      for (let j = 0; j < 7; j++) {
        const an = j * TAU / 7 + i, x = cx + s + Math.cos(an) * 4.6, yy = cy + Math.sin(an) * 3.2;
        const ca = Math.cos(an), sa = Math.sin(an);
        part(() => {
          poly([[x - ca * 3.6, yy - sa * 3.6], [x - sa * 2.3, yy + ca * 2.3], [x + ca * 4, yy + sa * 4], [x + sa * 2.3, yy - ca * 2.3]], j % 2 ? [0.1, 0.55] : [0.55, 0.95]);
          line(x - ca * 2.6, yy - sa * 2.6, x + ca * 2.6, yy + sa * 2.6, j % 2 ? 1 : 0, 1);
        }, true);
      }
    };
    clump(11, 17, 1); clump(16, 9, 2); clump(27, 8, 3); clump(40, 9, 4); clump(50, 12, 5);
    // 栗鼠：d=+1 で頭が下、-1 で頭が上
    const sx = 40;
    const Y = o => y + o * d;
    part(() => {
      const w = Math.sin(ph * 4) * 1.5;
      curve([sx + 4, Y(-7)], [sx + 22 + w, Y(-7)], [sx + 18, Y(-18)], 4, 7, RF);
      curve([sx + 18, Y(-18)], [sx + 14 + w, Y(-23)], [sx + 9 + w, Y(-18)], 5.5, 2.4, RF);
      curve([sx + 8, Y(-8)], [sx + 18 + w, Y(-11)], [sx + 16, Y(-17)], 1.4, 1.4, 0);
      for (let j = 0; j < 5; j++) line(sx + 19 + j * 0.3, Y(-8 - j * 2), sx + 22, Y(-10 - j * 2), 0, 1);
    });
    const step = atEnd ? 0 : (f % 6 < 3 ? 2 : -1);
    part(() => {
      seg(sx + 2, Y(-5), sx - 7, Y(-9 - step), 2.6, 1.6, RF);
      seg(sx + 2, Y(5), sx - 7, Y(9 + step), 2.4, 1.5, RF);
    });
    part(() => {
      ell(sx + 2, Y(0), 6.6, 10, RF);
      ell(sx - 1, Y(1), 3.4, 7.5, SIL);
    });
    part(() => {
      ell(sx + 5, Y(-5), 4.6, 5.4, RF);
      seg(sx - 7, Y(-9 - step), sx - 9, Y(-9 - step), 1.3, 1.3, 0);
      seg(sx - 7, Y(9 + step), sx - 9, Y(9 + step), 1.3, 1.3, 0);
    });
    part(() => {
      ell(sx + 3, Y(11), 7, 6.4, [0.34, 0.82]);
      ell(sx - 1, Y(13), 4, 3.6, SIL);
      poly([[sx + 6, Y(8)], [sx + 14, Y(5)], [sx + 9, Y(12)]], RF);
      poly([[sx + 8, Y(12)], [sx + 15, Y(13)], [sx + 8, Y(16)]], RF);
    });
    part(() => poly([[sx - 1.4, Y(15)], [sx - 1, Y(21.4)], [sx + 3.4, Y(15.6)]], [0, 0.35]));
    dot(sx + 1, Y(10), 3.6, 0); dot(sx + 1, Y(10), 2.6, 1); dot(sx + 0.5, Y(10) - 0.5, 0.9, 0);
    dot(sx - 4.6, Y(12.6), 1.6, 1);
    if (atEnd && f % 6 < 3) { line(sx - 4, Y(15), sx - 0.5, Y(15), 1, 3); dot(sx - 2.6, Y(14.2), 1, 0); }
    else line(sx - 4, Y(14), sx - 2, Y(15), 1, 2);
    if (atEnd) {
      const j = f % 6 < 3 ? 0 : 1;
      for (const [dx, dy] of [[-9, 13.5], [-11, 17], [-8, 10]]) stroke([[sx + dx - j, Y(dy)], [sx + dx - 2 - j, Y(dy + 0.6)]], 1);
    }
    for (let i = 0; i < 2; i++) {
      const q = ((f + i * 24) % N) / N;
      part(() => ell(11 + i * 46 + Math.sin(q * TAU) * 3, 23 + q * 36, 2.2, 1.3, [0.1, 0.7], q * 8));
    }
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ratatoskr_mono;
},
function(){
const hand_brace_mono = (() => {
  const S = 72;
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
  // 手回しのクリックボール
  const WD = [0.08, 0.75], IRON = [0.05, 0.9];
  function scene(f) {
    const a = f * TAU / 24;
    const off = Math.cos(a) * 18, front = Math.sin(a);
    const cx = 30;
    part(() => {
      poly([[10, 57], [16, 53], [58, 53], [52, 57]], (x, y) => Math.abs(y - 55.2 - Math.sin(x * 0.3) * 0.6) < 0.3 ? 0.7 : 0.04);
      poly([[10, 57], [52, 57], [52, 67], [10, 67]], (x, y) => {
        const g = (y - 57 + Math.sin(x * 0.22) * 1.3 + 30) % 3.6;
        return g < 0.6 ? 1 : x < 12 ? 0.15 : 0.45;
      });
      poly([[52, 57], [58, 53], [58, 63], [52, 67]], (x, y) => Math.hypot(x - 55, y - 60) % 2.4 < 0.7 ? 1 : 0.7);
      ell(cx, 55, 3.4, 1.4, 1);
    });
    part(() => {
      seg(cx, 41, cx, 53, 2.4, 2.4, (x, y) => {
        const s = (y * 2 + (x - cx) * 2 - f * 2 + 4800) % 8;
        return s < 2.4 ? 0 : s < 4.4 ? 0.35 : s < 6.4 ? 0.65 : 1;
      });
      poly([[cx - 2.4, 53], [cx + 2.4, 53], [cx, 57.4]], 0.6);
    });
    const bend = () => {
      const x = cx + off, r = front > 0 ? 2.5 : 2;
      const m = front > 0 ? IRON : [0.6, 1];
      part(() => {
        seg(cx, 15, cx, 18, r, r, m);
        seg(cx, 18, x, 22, r, r, m);
        seg(x, 22, x, 34, r, r, m);
        seg(x, 34, cx, 37, r, r, m);
        if (front > 0) line(cx, 17.4, x, 21.4, 0, 1);
      });
      part(() => {
        const w = front > 0 ? 4.4 : 3.6;
        ell(x, 28, w, 6.6, front > 0 ? WD : [0.55, 1]);
        line(x - w + 1, 25, x + w - 1, 25, 1, 2);
        line(x - w + 1, 31, x + w - 1, 31, 1, 2);
        line(x - w * 0.45, 26, x - w * 0.45, 30, 0, 2);
      });
    };
    if (front <= 0) bend();
    part(() => {
      seg(cx, 37, cx, 39, 3, 3, IRON);
      poly([[cx - 4, 38], [cx + 4, 38], [cx + 3, 44], [cx - 3, 44]], IRON);
      line(cx - 3.4, 41, cx + 3.4, 41, 1, 2);
      line(cx - 2, 39, cx - 1.8, 43.4, 0, 2);
    });
    if (front > 0) bend();
    part(() => {
      seg(cx, 13, cx, 16, 2.6, 2.6, IRON);
      ell(cx, 9, 11, 5.4, WD);
      rect(cx - 6, 12, 13, 2, 0);
      line(cx - 6, 13.6, cx + 6, 13.6, 1, 1);
    });
    line(cx - 7, 7.4, cx - 2, 5.8, 0, 3);
    curve_grain(cx);
    const curl = (x, y, r, rot) => part(() => {
      let ax = x, ay = y;
      for (let i = 1; i <= 16; i++) {
        const t = i / 16, ang = rot + t * TAU * 1.7, rr = r * (1 - t * 0.7);
        const bx = x + Math.cos(ang) * rr - r, by = y + Math.sin(ang) * rr;
        if (i > 1) seg(ax, ay, bx, by, 0.9, 0.9, i % 4 < 2 ? 0 : 0.3);
        ax = bx; ay = by;
      }
    });
    for (let i = 0; i < 3; i++) {
      const q = ((f + i * 16) % N) / N, side = i % 2 ? 1 : -1;
      const x = cx + side * (5 + q * 17) + 3, y = 52 - Math.sin(q * Math.PI) * 11 + q * 9;
      curl(x, Math.min(y, 61), 3.8, a * side + i);
    }
    curl(54, 60, 3.4, 1);
  }
  function curve_grain(cx) {
    line(cx - 8, 10.5, cx - 3, 11.6, 0.9, 1);
    line(cx, 8, cx + 7, 8.8, 0.9, 1);
    line(cx + 1, 11.4, cx + 8, 10.4, 0.9, 1);
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hand_brace_mono;
},
function(){
const leather_punch_set_mono = (() => {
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
  // 革細工の菱目打ちと木槌
  const WD = [0.04, 0.7], IRON = [0.1, 0.9];
  const HOLE = [13, 27, 41];
  function diamond(x, y) {
    poly([[x, y - 3], [x + 1.7, y], [x, y + 2.6], [x - 1.7, y]], 1);
    line(x - 1.6, y + 1.4, x, y + 3.2, 0, 1); line(x, y + 3.2, x + 1.6, y + 1.4, 0, 1);
  }
  function scene(f) {
    const q = (f + 24) % N, step = Math.floor(q / 16), j = q % 16;
    const hit = j >= 6 && j < 9;
    part(() => {
      poly([[10, 42], [58, 40], [65, 58], [8, 62]], (x, y, X, Y) => {
        const n = hash(X >> 1, Y >> 1);
        return clamp(0.22 + (x - 8) / 57 * 0.2 + (y - 40) / 22 * 0.15 + (n > 0.93 ? 0.4 : n < 0.07 ? -0.25 : 0), 0, 1);
      });
      poly([[8, 62], [65, 58], [64, 62], [9, 66]], 0.85);
    });
    for (let x = 13; x < 57; x += 4) line(x, 44 - (x - 10) / 24, x + 2, 43.9 - (x - 10) / 24, 0, 2);
    for (let n = 0; n < 3; n++) {
      if (n < step || (n === step && j >= 7)) for (let i = 0; i < 4; i++) diamond(HOLE[n] + i * 4, 54 - (n * 0.6 | 0));
    }
    const moveX = j >= 12 && step < 2 ? Math.round((HOLE[step + 1] - HOLE[step]) * (j - 11) / 4) : 0;
    const x0 = HOLE[step] + moveX;
    const lift = j < 7 ? 5 : j < 12 ? 0 : 5;
    const top = 52 - lift + (hit ? 1 : 0);
    part(() => {
      for (let i = 0; i < 4; i++) {
        poly([[x0 + i * 4 - 1.5, top - 9], [x0 + i * 4 + 1.5, top - 9], [x0 + i * 4, top + 0.6]], IRON);
      }
      rect(x0 - 2, top - 13, 17, 5, IRON);
      line(x0 - 1, top - 12, x0 + 13, top - 12, 0, 2);
    });
    part(() => {
      rect(x0 + 2, top - 26, 9, 14, IRON);
      rect(x0 + 1, top - 28, 11, 3, IRON);
      for (let y = top - 23; y < top - 15; y += 3) line(x0 + 2, y, x0 + 10, y, 1, 2);
    });
    const raise = [8, 9, 10, 10, 9, 7, 0, 0, 0, 2, 4, 5, 6, 7, 7, 8][j];
    const headX = x0 + 7 + Math.round(raise * 0.7), hy = Math.max(8, top - 33 - raise * 0.55);
    part(() => curve([headX + 3, hy + 1], [headX + 14, hy + 2], [62, hy + 12 + raise * 0.3], 2, 2.8, [0.2, 0.85]));
    part(() => {
      const a = -raise * 0.035, ca = Math.cos(a), sa = Math.sin(a);
      const R = (u, v) => [headX + u * ca - v * sa, hy + u * sa + v * ca];
      poly([R(-7, -4), R(7, -4), R(7, 4), R(-7, 4)], WD);
      const l = R(-7, 0), r = R(7, 0);
      ell(l[0], l[1], 2.6, 4.2, WD, a);
      ell(r[0], r[1], 2.6, 4.2, [0.5, 1], a);
      for (const v of [-2.2, 0.6, 2.6]) { const s = R(-4, v), t = R(4, v + 0.5); line(s[0], s[1], t[0], t[1], 0.9, 1); }
      const s = R(-4.6, -4), t = R(-4.6, 4); line(s[0], s[1], t[0], t[1], 1, 2);
    });
    if (j >= 6 && j < 10) {
      const r = j - 5;
      for (const [dx, dy] of [[-4 - r, -2 - r], [17 + r, -1 - r], [-3 - r, 2]]) spark(x0 + dx, top - 6 + dy, j < 8 ? 1.6 : 0.6);
    }
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return leather_punch_set_mono;
},
function(){
const hangiri_sushi_tub_mono = (() => {
  const S = 72;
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
  // 寿司飯の半切り桶
  const WD = [0.06, 0.7];
  function scene(f) {
    const ph = f * TAU / N;
    const cut = Math.sin(ph * 2);
    part(() => {
      scan(4, 36, 62, 68, (x, y) => {
        const u = (x - 33) / 28, e = Math.sqrt(Math.max(0, 1 - u * u));
        const top = 45, bot = 54 + 11 * e;
        if (Math.abs(u) > 1 || y < top || y > bot) return null;
        const s = clamp(Math.abs(u + 0.4) * 0.66, 0, 1);
        const a = bot - y, b = y - 45 - 11 * e;
        if ((a < 5 && a > 2) || (b > 1 && b < 4)) {
          const edge = (a < 5 && a > 4.4) || (a > 2 && a < 2.6) || (b > 1 && b < 1.6) || (b < 4 && b > 3.4);
          const twist = (x + y * 0.8 + 100) % 3 < 1;
          return edge ? 1 : twist ? 0.9 : 0.25 + s * 0.6;
        }
        const g = (x + 2) % 8;
        return g < 0.6 ? 1 : g < 1.3 ? 0 : s + (Math.abs(g - 4.5 - Math.sin(y * 0.6 + x * 0.1) * 0.7) < 0.25 ? 0.55 : 0);
      });
      ell(33, 45, 28, 12, (x, y) => y < 45 ? 0.04 : 0.22);
      ell(33, 45, 25, 9.6, (x, y) => y < 40 ? 0.95 : 0.62);
    });
    const hx = 30 + Math.round(cut * 12);
    part(() => {
      ell(33, 47, 22, 7.4, [0, 0.22]);
      ell(27 - Math.round(cut * 2), 43, 13, 7, [0, 0.22]);
      ell(43, 45, 9, 5, [0, 0.22]);
      for (let i = 0; i < 64; i++) {
        const a = i * 2.399, r = Math.sqrt((i + 0.5) / 64);
        const x = 33 + Math.cos(a) * 20 * r, y = 45 + Math.sin(a) * 7 * r - (1 - r) * 3;
        line(x - 0.6, y + (i % 2 ? 0.4 : -0.4), x + 0.6, y + (i % 2 ? -0.4 : 0.4), i % 3 ? 0.8 : 1, 1);
      }
    });
    part(() => {
      seg(hx + 3, 39, hx + 17, 29, 2.4, 2, WD);
      seg(hx + 17, 29, hx + 20, 27, 2.6, 2.6, WD);
      line(hx + 5, 38.4, hx + 16, 30.6, 0.85, 1);
    });
    part(() => {
      ell(hx, 43, 8.4, 5.4, [0.12, 0.7], -0.55);
      line(hx - 4, 43.6, hx + 3, 39.4, 0, 2);
      line(hx - 2, 45.4, hx + 5, 41.2, 0.9, 1);
    });
    part(() => {
      ell(hx - 6, 47, 6, 2.4, 0);
      for (let i = -2; i <= 2; i++) dot(hx - 6 + i * 1.8, 47 + (i % 2) * 0.8, 0.8, 1);
    }, true);
    // うちわ
    const tilt = Math.sin(ph * 4) * 0.34;
    const ox = 58, oy = 34;
    const R = (u, v) => [ox + u * Math.cos(-0.6 + tilt) + v * Math.sin(0.6 - tilt), oy + u * Math.sin(-0.6 + tilt) + v * Math.cos(-0.6 + tilt)];
    part(() => seg(R(0, 1)[0], R(0, 1)[1], R(0, -11)[0], R(0, -11)[1], 1.6, 1.6, WD));
    part(() => {
      const c = R(0, -19);
      ell(c[0], c[1], 11, 9.4, [0.55, 0.95], -0.6 + tilt);
      ell(c[0], c[1], 8.4, 7, 0, -0.6 + tilt);
      for (let i = -2; i <= 2; i++) { const a = R(0, -11), b = R(i * 3.6, -25 + Math.abs(i)); line(a[0], a[1], b[0], b[1], 1, 1); }
      const d = R(0, -20);
      ell(d[0], d[1], 3.2, 3.2, [0.4, 0.95]);
    });
    // 風と湯気
    for (let i = 0; i < 3; i++) {
      const q = ((f + i * 16) % N) / N;
      const bx = 38 - i * 7 - q * 14, by = 33 - q * 17 + i * 2;
      const len = 3 + Math.round(Math.sin(q * Math.PI) * 5);
      const pts = [];
      for (let n = 0; n <= len; n++) if (bx + n >= 4) pts.push([bx + n, by + Math.sin(n * 0.8 + ph * 4) * 1.4 + n * 0.35]);
      stroke(pts, 2);
    }
    const w = f % 12;
    for (const [x, y] of [[49, 22], [52, 29]]) stroke([[x - w * 0.6, y], [x - w * 0.6 - 3, y + 0.6]], 1);
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hangiri_sushi_tub_mono;
},
function(){
const stonemason_mono = (() => {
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
  // 石工の親方
  const SKIN = [0, 0.45], INDIGO = [0.6, 0.98], ST = [0.02, 0.6], IRON = [0.1, 0.9], WD = [0.15, 0.8], CLOTH = [0, 0.35];
  function scene(f) {
    const j = f % 16, stage = Math.floor(f / 16);
    const hit = j >= 8 && j < 11;
    const bob = hit ? 1 : 0;
    part(() => {
      seg(16, 50, 29, 55, 4.6, 4, INDIGO); seg(29, 55, 28, 63, 3.6, 3, INDIGO);
      seg(12, 52, 10, 63, 4.6, 3.6, INDIGO);
      line(17, 49, 29, 53.6, 0, 1); line(11, 54, 9.6, 61, 0, 1);
      ell(30, 65, 5, 2.6, [0.5, 1]);
      ell(11, 65, 5, 2.6, [0.5, 1]);
    });
    part(() => {
      poly([[37, 46], [44, 40], [66, 40], [59, 46]], (x, y, X, Y) => hash(X >> 1, Y >> 1) > 0.95 ? 0.8 : 0.02);
      poly([[37, 46], [59, 46], [59, 67], [37, 67]], (x, y, X, Y) => {
        const n = hash(X >> 2, Y >> 2);
        const rough = x > 41 + stage * 7;
        return clamp(0.2 + (y - 46) / 60 + (rough ? (n < 0.22 ? 0.55 : n > 0.8 ? -0.25 : 0) : -0.08), 0, 1);
      });
      poly([[59, 46], [66, 40], [66, 61], [59, 67]], (x, y, X, Y) => hash(X >> 1, Y >> 1) > 0.85 ? 1 : 0.65);
      line(37, 46, 59, 46, 1, 2); line(59, 46, 59, 67, 1, 2);
      for (let x = 41 + stage * 7; x < 57; x += 5) { line(x, 45, x + 2.5, 43.4, 1, 2); line(x + 1, 46, x + 2, 49, 0.9, 1); }
    });
    part(() => {
      poly([[11, 34 + bob], [24, 30 + bob], [30, 36 + bob], [26, 54], [10, 55]], INDIGO);
      line(17, 33 + bob, 24, 43 + bob, 0, 4);
      line(17.6, 33 + bob, 24.6, 43 + bob, 1, 1);
      rect(11, 49, 16, 3, 0.15);
      for (let x = 12; x < 27; x += 2.5) line(x, 49.4, x + 1.2, 51.4, 1, 1);
    });
    const hx = 25, hy = 22 + bob;
    part(() => ell(hx, hy, 9, 9.4, SKIN));
    part(() => {
      scan(hx - 11, hy - 11, hx + 11, hy - 3, (x, y) => {
        const dx = (x - hx) / 9.8, dy = (y - hy) / 10.4;
        if (dx * dx + dy * dy > 1 || y > hy - 4) return null;
        if (y >= hy - 5) return 0.25;
        return (x * 1.0 + y * 1.6 + 90) % 4.4 < 1.1 ? 0.95 : 0.03;
      });
      poly([[hx - 8, hy - 6], [hx - 15, hy - 9], [hx - 13, hy - 4]], CLOTH);
      poly([[hx - 8, hy - 5], [hx - 14, hy], [hx - 9, hy]], CLOTH);
    });
    part(() => ell(hx - 7, hy + 1, 2.2, 3, SKIN));
    line(hx + 0.6, hy - 2.2, hx + 4, hy - 0.8, 1, 3); line(hx + 6, hy - 0.8, hx + 8.6, hy - 2.2, 1, 3);
    rect(hx + 2, hy + 0.2, 1.8, hit ? 1 : 2.8, 1); rect(hx + 6, hy + 0.2, 1.8, hit ? 1 : 2.8, 1);
    line(hx + 9, hy + 1.6, hx + 9.4, hy + 3.4, 1, 1);
    line(hx + 3, hy + 6.2, hx + 6.6, hy + 6.2, 1, 3);
    for (let i = 0; i < 18; i++) dot(hx - 1 + (i * 5) % 10, hy + 7 + (i % 3) * 0.7, 0.6, 1);
    const cx = 48 + stage * 4;
    part(() => {
      seg(cx - 6, 32 + bob, cx, 43 + bob, 1.8, 1.8, IRON);
      seg(cx, 43 + bob, cx + 1, 45 + bob, 1.6, 0.6, [0, 0.5]);
    });
    part(() => {
      seg(24, 37 + bob, 34, 43 + bob, 4, 3, INDIGO);
      line(25, 35.6 + bob, 34, 41 + bob, 0, 1);
      seg(34, 43 + bob, cx - 4, 37 + bob, 2.8, 2.6, SKIN);
    });
    part(() => ell(cx - 3, 37 + bob, 3, 3, SKIN));
    const up = [6, 8, 10, 11, 11, 10, 8, 4, 0, 0, 1, 2, 3, 4, 5, 5][j];
    const tx = cx - 7, ty = 29 + bob;
    const hxm = tx + 1 + up * 0.25, hym = ty - up * 1.3;
    const hand = [cx - 14 - up * 0.1, ty + 3 - up * 0.9];
    part(() => seg(hand[0], hand[1], hxm, hym, 1.6, 1.6, WD));
    part(() => {
      const a = up * 0.07;
      ell(hxm, hym, 4.2, 6, IRON, a);
      line(hxm - 3.4, hym + 2.4, hxm + 3.4, hym - 1.4, 1, 2);
      dot(hxm - 1.4, hym - 2.6, 1.6, 0);
    });
    part(() => {
      seg(17, 37 + bob, hand[0] - 7, hand[1] + 7, 4, 3, INDIGO);
      line(16, 36 + bob, hand[0] - 8, hand[1] + 6, 0, 1);
      seg(hand[0] - 7, hand[1] + 7, hand[0], hand[1], 2.8, 2.6, SKIN);
    });
    part(() => ell(hand[0], hand[1], 3, 3, SKIN));
    if (j >= 8 && j < 14) {
      const r = j - 7, ox = cx + 1, oy = 44;
      if (j < 11) spark(ox, oy, 4 - (j - 8));
      for (let i = 0; i < 6; i++) {
        const a = -0.2 - i * 0.55, d = r * (1.2 + i % 3 * 0.5);
        glint(ox + Math.cos(a) * d * 1.3, oy + Math.sin(a) * d + r * r * 0.18, i % 2 ? 1 : 1.8);
      }
    }
    for (const [x, y] of [[34, 67], [63, 66], [66, 67]]) part(() => ell(x, y, 2, 1.3, ST));
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stonemason_mono;
},
function(){
const salt_farmer_mono = (() => {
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
  // 塩田の塩づくり職人
  const SALT = [0, 0.3], SKIN = [0, 0.45], SHIRT = [0.35, 0.85], HAT = [0.02, 0.5], WD = [0.3, 0.9];
  function scene(f) {
    const ph = f * TAU / N;
    const pull = 0.5 - 0.5 * Math.cos(ph * 2);
    part(() => {
      poly([[8, 52], [64, 52], [69, 67], [3, 67]], (x, y, X, Y) => clamp(0.4 + (y - 52) / 34 + (hash(X >> 1, Y >> 1) > 0.88 ? 0.35 : 0), 0, 1));
      for (let r = 0; r < 3; r++) {
        const y = 55 + r * 4;
        for (let x = 9 - r; x < 44; x += 11) {
          line(x, y + 0.4, x + 9, y + 0.4, 0, 4);
          line(x, y + 1.7, x + 9, y + 1.7, 1, 1);
          dot(x + 2, y - 0.4, 0.7, 1); dot(x + 7, y + 0.2, 0.7, 1);
        }
      }
    });
    const hm = 18 + Math.sin(ph) * 1.5;
    part(() => {
      poly([[44, 63], [50, 55], [55, 63 - hm], [58, 63 - hm], [62, 55], [67, 63]], (x, y, X, Y) => {
        const s = x < 56 ? 0 : 0.28;
        return hash(X >> 1, Y >> 1) > 0.93 ? 0.8 : s + (x > 62 ? 0.15 : 0);
      });
      ell(55.5, 63, 11.5, 2.6, (x, y) => y > 62 ? (x < 55 ? 0.05 : 0.45) : null);
      line(55, 64 - hm, 52, 57, 0.8, 1); line(58, 65 - hm, 60, 57, 1, 1);
    });
    const hx = 25 + Math.round(pull * -2), bob = Math.round(pull * 2);
    part(() => {
      seg(hx - 3, 43, hx - 10, 60, 4, 3, [0.6, 1]);
      seg(hx + 3, 43, hx + 7, 60, 4, 3, [0.6, 1]);
      line(hx - 4, 44, hx - 10, 58, 0, 1); line(hx + 2, 44, hx + 5.6, 58, 0, 1);
      ell(hx - 9, 62, 4.4, 2.2, SKIN); ell(hx + 9, 62, 4.4, 2.2, SKIN);
    });
    part(() => {
      poly([[hx - 8, 27 + bob], [hx + 6, 27 + bob], [hx + 8, 45], [hx - 8, 45]], SHIRT);
      rect(hx - 8, 42, 17, 3, 0.05);
      line(hx - 8, 43.6, hx + 8, 43.6, 1, 1);
      line(hx - 2, 28 + bob, hx + 3, 36 + bob, 0, 3);
    });
    const hy = 21 + bob;
    part(() => ell(hx + 1, hy, 8, 8.4, SKIN));
    rect(hx + 2, hy + 0.6, 1.8, 2.2, 1); rect(hx + 6, hy + 0.6, 1.8, 2.2, 1);
    line(hx - 0.4, hy + 4, hx + 0.8, hy + 3.4, 1, 1);
    line(hx + 3, hy + 5.2, hx + 6, hy + 5.2, 1, 2);
    part(() => {
      poly([[hx - 17, hy - 3], [hx - 6, hy - 10], [hx + 1, hy - 13], [hx + 8, hy - 10], [hx + 19, hy - 3], [hx + 10, hy - 4], [hx + 1, hy - 3], [hx - 8, hy - 4]], (x, y) => {
        const s = (x - hx - 1) / (y - hy + 14.5);
        const t = (s * 2.4 + 100) % 1;
        return t < 0.2 ? 0.9 : clamp(0.03 + (x - hx + 17) / 70, 0, 0.6);
      });
      line(hx - 15, hy - 3.4, hx + 17, hy - 3.4, 1, 2);
    });
    const tip = 30 + Math.round((1 - pull) * 13), ry = 58;
    const grip = [hx + 9 + Math.round((1 - pull) * 3), 40 + bob];
    part(() => seg(grip[0] - 8, grip[1] - 7, tip, ry - 3, 1.5, 1.5, WD));
    part(() => {
      rect(tip - 5, ry - 4, 11, 4, WD);
      for (let i = -4; i <= 4; i += 4) rect(tip + i - 1, ry, 2, 4, WD);
      line(tip - 4, ry - 3, tip + 4, ry - 3, 0, 2);
    });
    part(() => ell(tip - 6, ry + 4, 4 + pull * 2, 2.4, SALT));
    part(() => {
      seg(hx - 6, 33 + bob, grip[0] - 7, grip[1] + 3, 3, 2.6, SHIRT);
      seg(grip[0] - 7, grip[1] + 3, grip[0] - 3, grip[1] - 3, 2.6, 2.4, SKIN);
      seg(hx + 4, 34 + bob, grip[0] + 2, grip[1] + 1, 2.8, 2.2, SKIN);
    });
    part(() => { ell(grip[0] - 3, grip[1] - 3, 2.6, 2.6, SKIN); ell(grip[0] + 2, grip[1] + 2, 2.6, 2.6, SKIN); });
    for (let i = 0; i < 3; i++) glint(54 + i * 2, 41 + ((f + i * 4) % 12) * 0.8, 1);
    [[52, 55], [60, 58], [56, 51], [18, 55], [32, 63]].forEach((p, i) => {
      const t = (f + i * 9) % 24;
      if (t < 6) spark(p[0], p[1], [0.6, 1.4, 1.4, 0.8, 0.6, 0][t]);
    });
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return salt_farmer_mono;
},
function(){
const kamishibai_man_mono = (() => {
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
  // 自転車の紙芝居屋
  const WD = [0.2, 0.85], COAT = [0.45, 0.92], CAP = [0.25, 0.8], SKIN = [0, 0.45];
  function wheel(cx, cy, r, rot) {
    part(() => {
      scan(cx - r, cy - r, cx + r, cy + r, (x, y) => {
        const d = Math.hypot(x - cx, y - cy);
        return d <= r && d >= r - 2.8 ? (d > r - 1.6 ? 1 : 0.1) : null;
      });
      for (let i = 0; i < 6; i++) { const a = rot + i * TAU / 6; line(cx, cy, cx + Math.cos(a) * (r - 2), cy + Math.sin(a) * (r - 2), 1, 2); }
      ell(cx, cy, 2.2, 2.2, [0, 0.8]);
    });
  }
  function picture(n, u, v) {
    if (n === 0) {
      const sun = (u - 22) * (u - 22) + (v - 5) * (v - 5);
      if (sun < 10) return 0;
      if (sun < 16) return 1;
      if (v > 19 - Math.max(0, 11 - Math.abs(u - 10))) return v < 13 && Math.abs(u - 10) < 3 ? 0 : 0.8;
      if (v > 15) return 0.4;
      return 0.15;
    }
    if (n === 1) {
      const d = (u - 15) * (u - 15) / 64 + (v - 11) * (v - 11) / 49;
      if (d < 1) {
        if ((Math.abs(u - 12) < 1.3 || Math.abs(u - 18) < 1.3) && Math.abs(v - 9) < 1.6) return 1;
        if (v > 12.4 && v < 15 && Math.abs(u - 15) < 3.6) return 1;
        return d > 0.75 ? 1 : 0.05;
      }
      if (Math.abs(Math.abs(u - 15) - 6) < 1.2 && v > 1 && v < 6) return 0;
      return (u + v) % 6 < 3 ? 1 : 0.6;
    }
    const d = Math.hypot(u - 15, v - 12);
    if (d < 6) return d > 4.8 ? 1 : v < 12 ? 0.45 : 0;
    if (Math.abs(u - 15) < 1.4 && v < 7) return 1;
    if (v > 16) return 0.7;
    return Math.floor(Math.atan2(v - 12, u - 15) * 4) & 1 ? 0.25 : 0;
  }
  function scene(f) {
    const ph = f * TAU / N;
    const n = Math.floor(f / 16), j = f % 16;
    const pull = j < 8 ? 0 : (j - 7) / 8;
    wheel(48, 58, 11, ph);
    part(() => {
      seg(48, 58, 40, 45, 1.3, 1.3, 0.8); seg(48, 58, 30, 61, 1.3, 1.3, 0.8);
      seg(30, 61, 40, 45, 1.3, 1.3, 0.8); seg(36, 45, 62, 45, 1.6, 1.6, 0.8);
    });
    part(() => { rect(36, 41, 30, 4, WD); line(36, 42, 65, 42, 0, 1); });
    const fx = 33, fy = 16;
    part(() => {
      rect(fx, fy, 36, 26, (x, y) => clamp(0.3 + (y - fy) / 60 + ((y + Math.sin(x * 0.4) + 40) % 3 < 0.7 ? 0.4 : 0), 0, 1));
      poly([[fx - 1, fy], [fx + 6, fy - 6], [fx + 30, fy - 6], [fx + 36, fy]], (x, y) => (x * 1.0 + 40) % 4 < 1 ? 1 : 0.6);
    });
    const next = (n + 1) % 3;
    rect(fx + 3, fy + 3, 30, 20, (x, y) => picture(next, x - fx - 3, y - fy - 3));
    line(fx + 2.4, fy + 2.4, fx + 33, fy + 2.4, 1, 2); line(fx + 2.4, fy + 23.4, fx + 33, fy + 23.4, 0, 2);
    const cardX = fx + 3 - Math.round(pull * pull * 24);
    part(() => {
      rect(cardX, fy + 3, 30, 20, (x, y) => {
        const u = x - cardX, v = y - fy - 3;
        return u < 0.6 || u > 28.4 || v < 0.4 || v > 18.6 ? 0 : picture(n, u, v);
      });
    });
    const hy = 24 + (j < 3 ? 1 : 0);
    part(() => {
      seg(13, 49, 11, 66, 3.6, 3, [0.65, 1]);
      seg(20, 49, 23, 66, 3.6, 3, [0.65, 1]);
      line(13, 52, 11.6, 64, 0, 1); line(20, 52, 22.4, 64, 0, 1);
      ell(12, 68, 4.4, 2.2, 1); ell(25, 68, 4.4, 2.2, 1);
      line(10, 67, 13, 66.8, 0, 2); line(23, 67, 26, 66.8, 0, 2);
    });
    part(() => {
      poly([[10, 33], [23, 33], [26, 52], [8, 52]], COAT);
      poly([[14, 33], [20, 33], [17, 40]], 0);
      poly([[16, 34], [18, 34], [19, 40], [17, 42], [15, 40]], 1);
      dot(17, 45, 1.8, 0); dot(17, 49, 1.8, 0);
    });
    part(() => ell(17, hy, 8.4, 8.8, SKIN));
    part(() => {
      ell(16, hy - 6, 10, 5, (x, y) => ((x + y) % 4 < 1 || (x - y + 80) % 4 < 1) ? 0.85 : 0.3);
      poly([[19, hy - 6], [31, hy - 4], [28, hy - 2], [20, hy - 3]], CAP);
      line(12, hy - 10, 16, hy - 3, 1, 1);
    });
    part(() => ell(9, hy + 1, 2, 3, 0.9));
    rect(18, hy, 1.8, 2.2, 1); rect(23, hy, 1.8, 2.2, 1);
      part(() => ell(21, hy + 5.4, 1.8, j % 4 < 2 ? 1.5 : 0.8, 1), true);
    const gap = [6, 7, 5, 0, 0, 2, 4, 6, 7, 7, 7, 7, 7, 7, 7, 7][j];
    const cy = 42;
    part(() => {
      seg(11, 36, 9, 45, 3, 2.6, COAT); seg(9, 45, 17 - gap, cy + 2, 2.6, 2.2, COAT);
      seg(22, 36, 27, 45, 3, 2.6, COAT); seg(27, 45, 21 + gap, cy + 2, 2.6, 2.2, COAT);
      line(10, 37, 8.4, 44, 0, 1); line(23, 37, 27, 44, 0, 1);
    });
    for (const s of [-1, 1]) {
      const x = 19 + s * (2 + gap);
      part(() => { rect(x - 1, cy - 8, 3, 12, [0, 0.55]); line(x, cy - 7, x, cy - 1, 0.8, 1); });
      part(() => ell(x, cy + 2, 2.6, 2.6, SKIN));
    }
    if (j >= 3 && j < 7) {
      for (const [dx, dy] of [[-6, -11], [0, -13], [6, -11]]) spark(19 + dx, cy + dy, j < 5 ? 1 : 0);
    }
  }
  return function(frame = 0) {
    render(((frame % N) + N) % N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return kamishibai_man_mono;
}
]);
