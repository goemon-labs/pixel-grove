window.pixelBatch("4901-mono",[
function(){
const leafcutter_ant_mono = (() => {
  // ハキリアリ　1bit 12fps 48コマ
  const S = 156, N = 48, K = 2.25, O = 1.5, NN = S * S;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const main = new Uint8Array(NN), layer = new Uint8Array(NN);
  let cur = main, clipOn = false, F = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  // 1画素を打つ（t: 明るさ0..1、Bayerディザで白黒化）
  function dot(x, y, t) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2 || t === null) return;
    const i = y * S + x;
    if (clipOn && !cur[i]) return;
    cur[i] = t > TH[(y & 3) * 4 + (x & 3)] ? 2 : 1;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 塗り指定: 数値=均一 / [影,光]=陰影 / 関数(x,y)=模様
  function val(t, u, x, y) {
    if (typeof t === "number") return t;
    if (typeof t === "function") return t((x - O) / K, (y - O) / K);
    return t[0] + (t[1] - t[0]) * (u < 0 ? 0 : u > 1 ? 1 : u);
  }
  function E(cx, cy, rx, ry, t) {
    const X = O + cx * K, Y = O + cy * K, a = rx * K, b = ry * K;
    if (a <= 0 || b <= 0) return;
    for (let y = Math.ceil(Y - b); y <= Math.floor(Y + b); y++) {
      const ny = (y - Y) / b, w = a * Math.sqrt(Math.max(0, 1 - ny * ny));
      for (let x = Math.ceil(X - w); x <= Math.floor(X + w); x++) {
        const nx = (x - X) / a;
        const u = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)) + 0.45) / 1.4;
        dot(x, y, val(t, u, x, y));
      }
    }
  }
  // 太さの変わる丸棒
  function C(x0, y0, x1, y1, r0, r1, t) {
    const ax = O + x0 * K, ay = O + y0 * K, dx = (x1 - x0) * K, dy = (y1 - y0) * K;
    const a = Math.max(0.8, r0 * K), b = Math.max(0.8, r1 * K), m = Math.max(a, b), len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(ay, ay + dy) - m); y <= Math.ceil(Math.max(ay, ay + dy) + m); y++) {
      for (let x = Math.floor(Math.min(ax, ax + dx) - m); x <= Math.ceil(Math.max(ax, ax + dx) + m); x++) {
        let s = ((x - ax) * dx + (y - ay) * dy) / len;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const r = a + (b - a) * s, nx = (x - ax - s * dx) / r, ny = (y - ay - s * dy) / r, d = nx * nx + ny * ny;
        if (d > 1) continue;
        dot(x, y, val(t, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.4, x, y));
      }
    }
  }
  function L(x0, y0, x1, y1, t, w) {
    const r = (w || 0.8) / 2;
    C(x0, y0, x1, y1, r, r, t || 0);
  }
  // 多角形（左上ほど明るい）
  function P(pts, t) {
    const q = pts.map(p => [O + p[0] * K, O + p[1] * K]);
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const p of q) {
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]);
      y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      const cut = [], yy = y + 0.01;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const a = q[i], b = q[j];
        if ((a[1] > yy) !== (b[1] > yy)) cut.push(a[0] + (b[0] - a[0]) * (yy - a[1]) / (b[1] - a[1]));
      }
      cut.sort((a, b) => a - b);
      for (let k = 0; k + 1 < cut.length; k += 2) {
        for (let x = Math.ceil(cut[k]); x <= Math.floor(cut[k + 1]); x++) {
          dot(x, y, val(t, 1 - 0.35 * (x - x0) / (x1 - x0 || 1) - 0.65 * (y - y0) / (y1 - y0 || 1), x, y));
        }
      }
    }
  }
  function R(x, y, w, h, t) {
    P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], t);
  }
  // 部品ごとに黒い主線を付けて重ねる
  function part(fn, th) {
    th = th || 2;
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    cur = layer;
    fn();
    cur = main;
    const n = Math.ceil(th), lim = th * th + 1;
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const i = y * S + x;
      if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
      for (let v = -n; v <= n; v++) for (let u = -n; u <= n; u++) {
        const X = x + u, Y = y + v;
        if (u * u + v * v <= lim && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !layer[Y * S + X]) main[Y * S + X] = 1;
      }
    }
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const i = y * S + x;
      if (layer[i]) { main[i] = layer[i]; layer[i] = 0; }
    }
  }
  // すでに描いた面の上だけに模様を重ねる
  function clip(fn) { clipOn = true; fn(); clipOn = false; }
  function sn(k, o) { return Math.sin(F * k * Math.PI * 2 / N + (o || 0)); }
  function arc(cx, cy, rx, ry, a0, a1, t, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 1.8));
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n;
      L(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cx + Math.cos(b) * rx, cy + Math.sin(b) * ry, t, w);
    }
  }

  function scene(f) {
    const ant = (ox, oy, s, ph) => {
      const X = v => ox + v * s, Y = v => oy + v * s;
      const bob = sn(8, ph) * 0.6;
      const legs = far => {
        for (let k = 0; k < 3; k++) {
          const sw = sn(6, ph + k * 2.1 + (far ? Math.PI : 0)) * 2 * s;
          const hx = X(14 + k * 4), tx = X(7 + k * 10) + sw + (far ? 2 : 0);
          const kx = (hx + tx) / 2 + (k - 1) * 2 * s, t = far ? 0.45 : 0.2;
          part(() => { C(hx, Y(19) + bob, kx, Y(20), 0.8, 0.7, t); C(kx, Y(20), tx, Y(far ? 25 : 27), 0.7, 0.55, t); }, 1);
        }
      };
      legs(true);
      part(() => E(X(7), Y(17) + bob, 8 * s, 6.5 * s, [0, 0.72]));
      clip(() => { for (const u of [4.5, 8, 11.5]) arc(X(u + 6), Y(17) + bob, 6 * s, 6.5 * s, 2.3, 4, 0, 0.6); });
      part(() => C(X(14), Y(18) + bob, X(21), Y(17) + bob, 3.2 * s, 3.6 * s, [0.05, 0.75]));
      legs(false);
      part(() => E(X(27), Y(14) + bob, 7.5 * s, 7 * s, [0.12, 0.92]));
      part(() => C(X(30), Y(19) + bob, X(34), Y(17) + bob, 1.2 * s, 0.6, 0.15), 1);
      E(X(28.5), Y(14) + bob, 2.6 * s, 3 * s, 0);
      E(X(27.7), Y(13) + bob, 0.9 * s, 0.9 * s, 1);
      L(X(24), Y(9) + bob, X(20) + bob, Y(3), 0, 1.3 * s);
      L(X(20) + bob, Y(3), X(16.5) + bob, Y(4.2), 0, 1.1 * s);
    };
    const leaf = (cx, cy, s, ph) => {
      const sw = sn(2, ph) * 3 * s;
      const pt = (x, y) => [cx + x * s - y * sw / 30, cy + y * s + x * sw / 30];
      part(() => P([pt(-17, 2), pt(-13, -8), pt(-3, -13), pt(9, -13), pt(18, -9), pt(13, -5), pt(17, 1), pt(9, 9), pt(-3, 11), pt(-12, 9)], [0.5, 1.05]));
      const a = pt(-14, 3), b = pt(15, -8);
      L(a[0], a[1], b[0], b[1], 0, 1.5 * s);
      for (const k of [0.22, 0.45, 0.68]) {
        const x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k;
        L(x, y, x + 1.5 * s, y - 7 * s, 0, 0.7);
        L(x, y, x + 6.5 * s, y + 4.5 * s, 0, 0.7);
      }
    };
    ant(5, 43, 0.6, 2);
    part(() => C(18, 51, 15, 41, 0.7, 0.7, 0.6), 1);
    leaf(13, 37, 0.45, 2);
    ant(21, 30, 1.15, 0);
    part(() => C(57, 49, 46, 30, 1.3, 1.1, [0.45, 1]));
    leaf(40, 21, 1.15, 0);
    part(() => C(55, 48, 59, 46, 1, 0.8, 0.35), 1);
    R(8, 61.5, 5, 1.2, 0); R(30, 62, 4, 1.2, 0); R(52, 62, 6, 1.2, 0);
  }

  return function(frame = 0) {
    F = ((frame % N) + N) % N;
    main.fill(0);
    cur = main;
    scene(F);
    for (let i = 0; i < NN; i++) px32[i] = main[i] === 1 ? BLACK : main[i] === 2 ? WHITE : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return leafcutter_ant_mono;
},
function(){
const wanyudo_mono = (() => {
  // 輪入道　1bit 12fps 48コマ
  const S = 156, N = 48, K = 2.25, O = 1.5, NN = S * S;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const main = new Uint8Array(NN), layer = new Uint8Array(NN);
  let cur = main, clipOn = false, F = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  // 1画素を打つ（t: 明るさ0..1、Bayerディザで白黒化）
  function dot(x, y, t) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2 || t === null) return;
    const i = y * S + x;
    if (clipOn && !cur[i]) return;
    cur[i] = t > TH[(y & 3) * 4 + (x & 3)] ? 2 : 1;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 塗り指定: 数値=均一 / [影,光]=陰影 / 関数(x,y)=模様
  function val(t, u, x, y) {
    if (typeof t === "number") return t;
    if (typeof t === "function") return t((x - O) / K, (y - O) / K);
    return t[0] + (t[1] - t[0]) * (u < 0 ? 0 : u > 1 ? 1 : u);
  }
  function E(cx, cy, rx, ry, t) {
    const X = O + cx * K, Y = O + cy * K, a = rx * K, b = ry * K;
    if (a <= 0 || b <= 0) return;
    for (let y = Math.ceil(Y - b); y <= Math.floor(Y + b); y++) {
      const ny = (y - Y) / b, w = a * Math.sqrt(Math.max(0, 1 - ny * ny));
      for (let x = Math.ceil(X - w); x <= Math.floor(X + w); x++) {
        const nx = (x - X) / a;
        const u = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)) + 0.45) / 1.4;
        dot(x, y, val(t, u, x, y));
      }
    }
  }
  // 太さの変わる丸棒
  function C(x0, y0, x1, y1, r0, r1, t) {
    const ax = O + x0 * K, ay = O + y0 * K, dx = (x1 - x0) * K, dy = (y1 - y0) * K;
    const a = Math.max(0.8, r0 * K), b = Math.max(0.8, r1 * K), m = Math.max(a, b), len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(ay, ay + dy) - m); y <= Math.ceil(Math.max(ay, ay + dy) + m); y++) {
      for (let x = Math.floor(Math.min(ax, ax + dx) - m); x <= Math.ceil(Math.max(ax, ax + dx) + m); x++) {
        let s = ((x - ax) * dx + (y - ay) * dy) / len;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const r = a + (b - a) * s, nx = (x - ax - s * dx) / r, ny = (y - ay - s * dy) / r, d = nx * nx + ny * ny;
        if (d > 1) continue;
        dot(x, y, val(t, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.4, x, y));
      }
    }
  }
  function L(x0, y0, x1, y1, t, w) {
    const r = (w || 0.8) / 2;
    C(x0, y0, x1, y1, r, r, t || 0);
  }
  // 多角形（左上ほど明るい）
  function P(pts, t) {
    const q = pts.map(p => [O + p[0] * K, O + p[1] * K]);
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const p of q) {
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]);
      y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      const cut = [], yy = y + 0.01;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const a = q[i], b = q[j];
        if ((a[1] > yy) !== (b[1] > yy)) cut.push(a[0] + (b[0] - a[0]) * (yy - a[1]) / (b[1] - a[1]));
      }
      cut.sort((a, b) => a - b);
      for (let k = 0; k + 1 < cut.length; k += 2) {
        for (let x = Math.ceil(cut[k]); x <= Math.floor(cut[k + 1]); x++) {
          dot(x, y, val(t, 1 - 0.35 * (x - x0) / (x1 - x0 || 1) - 0.65 * (y - y0) / (y1 - y0 || 1), x, y));
        }
      }
    }
  }
  function R(x, y, w, h, t) {
    P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], t);
  }
  // 部品ごとに黒い主線を付けて重ねる
  function part(fn, th) {
    th = th || 2;
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    cur = layer;
    fn();
    cur = main;
    const n = Math.ceil(th), lim = th * th + 1;
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const i = y * S + x;
      if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
      for (let v = -n; v <= n; v++) for (let u = -n; u <= n; u++) {
        const X = x + u, Y = y + v;
        if (u * u + v * v <= lim && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !layer[Y * S + X]) main[Y * S + X] = 1;
      }
    }
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const i = y * S + x;
      if (layer[i]) { main[i] = layer[i]; layer[i] = 0; }
    }
  }
  // すでに描いた面の上だけに模様を重ねる
  function clip(fn) { clipOn = true; fn(); clipOn = false; }
  function sn(k, o) { return Math.sin(F * k * Math.PI * 2 / N + (o || 0)); }

  function scene(f) {
    const cx = 34, cy = 37, rot = f * Math.PI / 2 / N;
    for (let k = 0; k < 11; k++) {
      const a = k * Math.PI * 2 / 11 + 0.2;
      const up = Math.max(0, -Math.sin(a)) * 3 + Math.max(0, -Math.cos(a)) * 3;
      const len = 5 + up + sn(3, k * 3.4) * 2, w = sn(4, k * 1.7) * 0.12;
      const at = (r, da) => [cx + Math.cos(a + da) * r, cy + Math.sin(a + da) * r];
      part(() => P([at(16, -0.34), at(21, -0.27), at(20 + len * 0.55, -0.06), at(20.5 + len * 0.6, 0.13), at(20 + len, 0.36 + w), at(21 + len * 0.3, 0.27), at(21.5, 0.29), at(16, 0.34)], 0.32), 1.6);
      P([at(18, -0.2), at(21.6, -0.13), at(20 + len * 0.6, 0.06), at(20 + len * 0.75, 0.24 + w * 0.6), at(20.5, 0.15), at(18, 0.2)], 1);
    }
    part(() => E(cx, cy, 20.4, 20.4, [0.02, 0.9]));
    E(cx, cy, 18.4, 18.4, 0);
    E(cx, cy, 17.6, 17.6, [0.25, 0.85]);
    clip(() => {
      for (let k = 0; k < 24; k++) {
        const a = rot + k * Math.PI / 12;
        L(cx + Math.cos(a) * 14, cy + Math.sin(a) * 14, cx + Math.cos(a + 0.12) * 17.5, cy + Math.sin(a + 0.12) * 17.5, 0, 0.6);
      }
    });
    for (let k = 0; k < 8; k++) {
      const a = rot + k * Math.PI / 4;
      part(() => C(cx + Math.cos(a) * 12, cy + Math.sin(a) * 12, cx + Math.cos(a) * 16, cy + Math.sin(a) * 16, 1.9, 1.6, [0.2, 1]), 1);
      E(cx + Math.cos(a + 0.39) * 19.4, cy + Math.sin(a + 0.39) * 19.4, 1, 1, 1);
    }
    part(() => E(cx, cy, 12.6, 13.2, (x, y) => {
      const d = Math.hypot((x - cx + 3) / 12.6, (y - cy + 3) / 13.2);
      return d < 0.8 ? 1 : d < 1.02 ? 0.82 : 0.62;
    }));
    E(cx - 4, cy - 9, 2.6, 1.6, 1);
    clip(() => { for (let i = -3; i <= 3; i++) L(cx + i * 2.4, cy - 12.6 + Math.abs(i) * 0.6, cx + i * 2.4, cy - 11.4 + Math.abs(i) * 0.6, 0, 0.5); });
    C(cx - 10, cy - 6.5, cx - 2, cy - 2, 1.1, 1.8, 0);
    C(cx + 10, cy - 6.5, cx + 2, cy - 2, 1.1, 1.8, 0);
    for (const s of [-1, 1]) {
      E(cx + s * 4.8, cy + 0.6, 3.2, 2.3, 0);
      E(cx + s * 4.8, cy + 0.8, 2.4, 1.5, 1);
      E(cx + s * 4.2, cy + 0.8, sn(2) > 0.6 ? 0.8 : 1.3, 1.5, 0);
      L(cx + s * 8, cy + 3.6, cx + s * 2.6, cy + 3.8, 0, 0.6);
      L(cx + s * 11, cy + 2, cx + s * 8.6, cy + 6, 0, 0.6);
    }
    L(cx + 0.5, cy, cx - 1.2, cy + 4.6, 0, 0.8); L(cx - 1.2, cy + 4.6, cx + 1.8, cy + 4.8, 0, 0.8);
    R(cx - 6, cy + 6.4, 12.5, 3.8, 0);
    R(cx - 5, cy + 7.1, 10.5, 1.3, 1);
    for (const x of [-2.6, 0, 2.6]) L(cx + x, cy + 7, cx + x, cy + 8.4, 0, 0.45);
    L(cx - 6, cy + 9, cx - 7.6, cy + 10.4, 0, 0.9); L(cx + 6, cy + 9, cx + 7.6, cy + 10.4, 0, 0.9);
    L(cx - 2.4, cy + 12, cx + 2.4, cy + 12, 0, 0.6);
    for (let k = 0; k < 9; k++) {
      const t = ((f + k * 11) % 24) / 24;
      const x = 18 - t * 13 + (k % 3) * 5, y = 16 - t * 11 + (k % 4) * 3 + (k % 2) * 30 * (k > 4 ? 1 : 0);
      part(() => E(x, y, 1.2 - t * 0.7, 1.2 - t * 0.7, 1), 1);
    }
  }

  return function(frame = 0) {
    F = ((frame % N) + N) % N;
    main.fill(0);
    cur = main;
    scene(F);
    for (let i = 0; i < NN; i++) px32[i] = main[i] === 1 ? BLACK : main[i] === 2 ? WHITE : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wanyudo_mono;
},
function(){
const andean_weaver_mono = (() => {
  // アンデスの織り手　1bit 12fps 48コマ
  const S = 156, N = 48, K = 2.25, O = 1.5, NN = S * S;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const main = new Uint8Array(NN), layer = new Uint8Array(NN);
  let cur = main, clipOn = false, F = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  // 1画素を打つ（t: 明るさ0..1、Bayerディザで白黒化）
  function dot(x, y, t) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2 || t === null) return;
    const i = y * S + x;
    if (clipOn && !cur[i]) return;
    cur[i] = t > TH[(y & 3) * 4 + (x & 3)] ? 2 : 1;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 塗り指定: 数値=均一 / [影,光]=陰影 / 関数(x,y)=模様
  function val(t, u, x, y) {
    if (typeof t === "number") return t;
    if (typeof t === "function") return t((x - O) / K, (y - O) / K);
    return t[0] + (t[1] - t[0]) * (u < 0 ? 0 : u > 1 ? 1 : u);
  }
  function E(cx, cy, rx, ry, t) {
    const X = O + cx * K, Y = O + cy * K, a = rx * K, b = ry * K;
    if (a <= 0 || b <= 0) return;
    for (let y = Math.ceil(Y - b); y <= Math.floor(Y + b); y++) {
      const ny = (y - Y) / b, w = a * Math.sqrt(Math.max(0, 1 - ny * ny));
      for (let x = Math.ceil(X - w); x <= Math.floor(X + w); x++) {
        const nx = (x - X) / a;
        const u = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)) + 0.45) / 1.4;
        dot(x, y, val(t, u, x, y));
      }
    }
  }
  // 太さの変わる丸棒
  function C(x0, y0, x1, y1, r0, r1, t) {
    const ax = O + x0 * K, ay = O + y0 * K, dx = (x1 - x0) * K, dy = (y1 - y0) * K;
    const a = Math.max(0.8, r0 * K), b = Math.max(0.8, r1 * K), m = Math.max(a, b), len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(ay, ay + dy) - m); y <= Math.ceil(Math.max(ay, ay + dy) + m); y++) {
      for (let x = Math.floor(Math.min(ax, ax + dx) - m); x <= Math.ceil(Math.max(ax, ax + dx) + m); x++) {
        let s = ((x - ax) * dx + (y - ay) * dy) / len;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const r = a + (b - a) * s, nx = (x - ax - s * dx) / r, ny = (y - ay - s * dy) / r, d = nx * nx + ny * ny;
        if (d > 1) continue;
        dot(x, y, val(t, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.4, x, y));
      }
    }
  }
  function L(x0, y0, x1, y1, t, w) {
    const r = (w || 0.8) / 2;
    C(x0, y0, x1, y1, r, r, t || 0);
  }
  // 多角形（左上ほど明るい）
  function P(pts, t) {
    const q = pts.map(p => [O + p[0] * K, O + p[1] * K]);
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const p of q) {
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]);
      y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      const cut = [], yy = y + 0.01;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const a = q[i], b = q[j];
        if ((a[1] > yy) !== (b[1] > yy)) cut.push(a[0] + (b[0] - a[0]) * (yy - a[1]) / (b[1] - a[1]));
      }
      cut.sort((a, b) => a - b);
      for (let k = 0; k + 1 < cut.length; k += 2) {
        for (let x = Math.ceil(cut[k]); x <= Math.floor(cut[k + 1]); x++) {
          dot(x, y, val(t, 1 - 0.35 * (x - x0) / (x1 - x0 || 1) - 0.65 * (y - y0) / (y1 - y0 || 1), x, y));
        }
      }
    }
  }
  function R(x, y, w, h, t) {
    P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], t);
  }
  // 部品ごとに黒い主線を付けて重ねる
  function part(fn, th) {
    th = th || 2;
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    cur = layer;
    fn();
    cur = main;
    const n = Math.ceil(th), lim = th * th + 1;
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const i = y * S + x;
      if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
      for (let v = -n; v <= n; v++) for (let u = -n; u <= n; u++) {
        const X = x + u, Y = y + v;
        if (u * u + v * v <= lim && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !layer[Y * S + X]) main[Y * S + X] = 1;
      }
    }
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const i = y * S + x;
      if (layer[i]) { main[i] = layer[i]; layer[i] = 0; }
    }
  }
  function sn(k, o) { return Math.sin(F * k * Math.PI * 2 / N + (o || 0)); }
  // 黒縁つきの十字の光
  function spark(x, y, r) {
    const X = Math.round(O + x * K), Y = Math.round(O + y * K), n = Math.round(r * K);
    if (n < 1) return;
    for (let i = -n - 1; i <= n + 1; i++) for (let j = -1; j <= 1; j++) { dot(X + i, Y + j, 0); dot(X + j, Y + i, 0); }
    for (let i = -n; i <= n; i++) { dot(X + i, Y, 1); dot(X, Y + i, 1); }
    if (n > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(X + a, Y + b, 1);
  }

  function scene(f) {
    const beat = sn(4), sh = sn(3) * 5;
    part(() => C(60, 34, 60, 61, 1.5, 1.5, [0.25, 0.9]));
    part(() => P([[29, 46], [59, 36], [59, 50], [30, 55]], 1));
    for (let k = 0; k < 6; k++) L(30, 47 + k * 1.6, 59, 37 + k * 2.6, 0, k % 2 ? 0.45 : 0.75);
    part(() => P([[30, 46], [50, 39], [50, 51.5], [30, 55]], (x, y) => {
      const u = (x - 30) / 29, top = 46 - 10 * u, bot = 55 - 5 * u, v = (y - top) / (bot - top);
      if (v < 0.18 || v > 0.82) return v < 0.08 || v > 0.92 ? 0 : 0.5;
      const m = (((x - 30 + Math.floor(F / 4)) % 6) + 6) % 6, d = Math.abs(m - 3) / 6 + Math.abs(v - 0.5);
      return d < 0.18 ? 1 : d < 0.34 ? 0 : d < 0.5 ? 1 : 0.35;
    }));
    part(() => C(46, 37 + sh * 0.2, 48, 54, 1, 1, [0.3, 0.9]), 1);
    part(() => C(49 - sh * 0.4, 43 + sh, 55 - sh * 0.4, 41 + sh, 1.8, 1.8, [0.4, 1]));
    part(() => E(18, 54, 15, 7.5, [0, 0.55]));
    L(5.5, 57, 30, 57, 1, 0.8); L(8, 59.4, 28, 59.4, 0.6, 1);
    for (let x = 8; x < 30; x += 4) L(x, 53, x - 1.5, 61, 0, 0.6);
    part(() => E(31, 60, 4.5, 2.4, [0.05, 0.6]));
    for (const [x0, y0, x1, y1, r0, r1] of [[10, 25, 7, 41, 2.5, 1.5], [27, 25, 29, 38, 2.3, 1.4]]) {
      part(() => C(x0, y0, x1, y1, r0, r1, 0));
      for (let u = 0.3; u < 0.95; u += 0.16) {
        const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u;
        L(x - 1.4, y, x + 1.2, y + 1.3, 1, 0.45);
      }
    }
    R(5.5, 39.5, 3.6, 2.2, 1); R(27.5, 36.5, 3.6, 2.2, 1);
    part(() => P([[12, 29], [24, 29], [31, 42], [31, 49], [18, 51], [5, 49], [5, 42]], (x, y) => {
      const k = Math.floor((y - 29 + Math.abs(x - 18) * 0.45) / 2.6) % 5;
      const t = [0, 1, 0.45, 1, 0.2][(k + 5) % 5];
      return x > 24 && t === 1 ? 0.72 : t;
    }));
    for (let x = 6; x <= 30; x += 2.4) L(x, 49.5, x, 52, 0, 0.7);
    part(() => E(19, 22, 8.5, 8.2, (x, y) => (x + (y - 22) * 0.4 > 24 ? 0.7 : 1)));
    R(10, 17, 3, 8, 0); R(12, 17, 14, 2.2, 0); R(25.5, 17, 2.4, 6, 0);
    for (const x of [16, 23]) {
      if (f % 24 > 21) L(x - 1, 23, x + 1.6, 23, 0, 0.8);
      else { E(x + 0.4, 22.4, 1.2, 1.8, 0); E(x, 21.6, 0.5, 0.5, 1); }
      E(x + (x < 19 ? -1 : 1), 25.6, 1.5, 0.9, 0.55);
    }
    L(18.6, 27, 21, 27, 0, 0.9);
    part(() => E(19, 11, 8, 7.5, [0, 0.75]));
    R(11, 12.4, 16, 2.6, 0); L(12, 13.6, 26, 13.6, 1, 0.6);
    part(() => C(8, 17, 30, 17, 1.6, 1.6, [0.05, 0.7]));
    const hy = beat * 1.5;
    part(() => C(24, 37, 29, 44 + hy, 2.4, 1.7, [0.55, 1]));
    part(() => E(32, 46 + hy, 2.4, 2.2, [0.7, 1]));
    part(() => C(10, 39, 21, 50 - hy, 2.3, 1.7, [0.55, 1]));
    part(() => E(25, 51 - hy, 2.4, 2.2, [0.7, 1]));
    spark(52, 30 + sh, beat > 0.5 ? 2.2 : 1.2);
  }

  return function(frame = 0) {
    F = ((frame % N) + N) % N;
    main.fill(0);
    cur = main;
    scene(F);
    for (let i = 0; i < NN; i++) px32[i] = main[i] === 1 ? BLACK : main[i] === 2 ? WHITE : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return andean_weaver_mono;
},
function(){
const dashiki_mono = (() => {
  // ダシキ　1bit 12fps 48コマ
  const S = 156, N = 48, K = 2.25, O = 1.5, NN = S * S;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const main = new Uint8Array(NN), layer = new Uint8Array(NN);
  let cur = main, clipOn = false, F = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  // 1画素を打つ（t: 明るさ0..1、Bayerディザで白黒化）
  function dot(x, y, t) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2 || t === null) return;
    const i = y * S + x;
    if (clipOn && !cur[i]) return;
    cur[i] = t > TH[(y & 3) * 4 + (x & 3)] ? 2 : 1;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 塗り指定: 数値=均一 / [影,光]=陰影 / 関数(x,y)=模様
  function val(t, u, x, y) {
    if (typeof t === "number") return t;
    if (typeof t === "function") return t((x - O) / K, (y - O) / K);
    return t[0] + (t[1] - t[0]) * (u < 0 ? 0 : u > 1 ? 1 : u);
  }
  function E(cx, cy, rx, ry, t) {
    const X = O + cx * K, Y = O + cy * K, a = rx * K, b = ry * K;
    if (a <= 0 || b <= 0) return;
    for (let y = Math.ceil(Y - b); y <= Math.floor(Y + b); y++) {
      const ny = (y - Y) / b, w = a * Math.sqrt(Math.max(0, 1 - ny * ny));
      for (let x = Math.ceil(X - w); x <= Math.floor(X + w); x++) {
        const nx = (x - X) / a;
        const u = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)) + 0.45) / 1.4;
        dot(x, y, val(t, u, x, y));
      }
    }
  }
  // 太さの変わる丸棒
  function C(x0, y0, x1, y1, r0, r1, t) {
    const ax = O + x0 * K, ay = O + y0 * K, dx = (x1 - x0) * K, dy = (y1 - y0) * K;
    const a = Math.max(0.8, r0 * K), b = Math.max(0.8, r1 * K), m = Math.max(a, b), len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(ay, ay + dy) - m); y <= Math.ceil(Math.max(ay, ay + dy) + m); y++) {
      for (let x = Math.floor(Math.min(ax, ax + dx) - m); x <= Math.ceil(Math.max(ax, ax + dx) + m); x++) {
        let s = ((x - ax) * dx + (y - ay) * dy) / len;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const r = a + (b - a) * s, nx = (x - ax - s * dx) / r, ny = (y - ay - s * dy) / r, d = nx * nx + ny * ny;
        if (d > 1) continue;
        dot(x, y, val(t, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.4, x, y));
      }
    }
  }
  function L(x0, y0, x1, y1, t, w) {
    const r = (w || 0.8) / 2;
    C(x0, y0, x1, y1, r, r, t || 0);
  }
  // 多角形（左上ほど明るい）
  function P(pts, t) {
    const q = pts.map(p => [O + p[0] * K, O + p[1] * K]);
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const p of q) {
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]);
      y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      const cut = [], yy = y + 0.01;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const a = q[i], b = q[j];
        if ((a[1] > yy) !== (b[1] > yy)) cut.push(a[0] + (b[0] - a[0]) * (yy - a[1]) / (b[1] - a[1]));
      }
      cut.sort((a, b) => a - b);
      for (let k = 0; k + 1 < cut.length; k += 2) {
        for (let x = Math.ceil(cut[k]); x <= Math.floor(cut[k + 1]); x++) {
          dot(x, y, val(t, 1 - 0.35 * (x - x0) / (x1 - x0 || 1) - 0.65 * (y - y0) / (y1 - y0 || 1), x, y));
        }
      }
    }
  }
  // 部品ごとに黒い主線を付けて重ねる
  function part(fn, th) {
    th = th || 2;
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    cur = layer;
    fn();
    cur = main;
    const n = Math.ceil(th), lim = th * th + 1;
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const i = y * S + x;
      if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
      for (let v = -n; v <= n; v++) for (let u = -n; u <= n; u++) {
        const X = x + u, Y = y + v;
        if (u * u + v * v <= lim && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !layer[Y * S + X]) main[Y * S + X] = 1;
      }
    }
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const i = y * S + x;
      if (layer[i]) { main[i] = layer[i]; layer[i] = 0; }
    }
  }
  // すでに描いた面の上だけに模様を重ねる
  function clip(fn) { clipOn = true; fn(); clipOn = false; }
  function sn(k, o) { return Math.sin(F * k * Math.PI * 2 / N + (o || 0)); }
  // 黒縁つきの十字の光
  function spark(x, y, r) {
    const X = Math.round(O + x * K), Y = Math.round(O + y * K), n = Math.round(r * K);
    if (n < 1) return;
    for (let i = -n - 1; i <= n + 1; i++) for (let j = -1; j <= 1; j++) { dot(X + i, Y + j, 0); dot(X + j, Y + i, 0); }
    for (let i = -n; i <= n; i++) { dot(X + i, Y, 1); dot(X, Y + i, 1); }
    if (n > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(X + a, Y + b, 1);
  }

  function scene(f) {
    const sw = sn(2) * 2, sw2 = sn(2, -1) * 1.5, cyc = Math.floor(f / 4) % 4;
    const shade = [1, 0.5, 0, 0.75];
    for (const s of [-1, 1]) {
      const X = v => 34 + s * v, lift = s * sw;
      part(() => P([[X(11), 12], [X(20), 14], [X(29), 33 + lift], [X(27), 39 + lift], [X(16), 38 + lift], [X(10), 28]], s < 0 ? [0.55, 0.95] : [0.3, 0.75]));
      part(() => P([[X(16), 33 + lift], [X(29), 30 + lift], [X(28), 39 + lift], [X(16), 38 + lift]], 0), 1);
      L(X(16.5), 33 + lift, X(28.5), 30.4 + lift, 1, 0.6);
      for (let k = 0; k < 3; k++) {
        const x = X(19 + k * 3.5), y = 35.3 + lift - k * 0.4, t = shade[(cyc + k) % 4];
        P([[x, y - 1.8], [x + 1.6, y], [x, y + 1.8], [x - 1.6, y]], 1);
        if (t < 0.9) E(x, y, 0.7, 0.7, 0);
      }
    }
    part(() => P([[22, 10], [46, 10], [49, 26], [50 + sw2, 60], [18 + sw2, 60], [19, 26]], [0.4, 0.9]));
    for (const x of [24, 44]) L(x, 30, x + sw2 * 0.7, 48, 0, 0.6);
    clip(() => {
      P([[17 + sw2, 49], [51 + sw2, 49], [52 + sw2, 57.5], [16 + sw2, 57.5]], (x, y) => {
        const xx = x - sw2;
        if (y < 50 || y > 56.6) return 0;
        if (y < 51 || y > 55.6) return 1;
        const m = (((xx + 3) % 8) + 8) % 8, d = Math.abs(m - 4) + Math.abs(y - 53.3);
        if (d < 1.9) return shade[(Math.floor(F / 6) + Math.floor((xx + 3) / 8)) % 4] > 0.6 ? 1 : 0.45;
        return d < 3.4 ? 1 : 0;
      });
    });
    part(() => P([[24, 10], [44, 10], [45, 22], [40, 30], [34, 42], [28, 30], [23, 22]], 0));
    const trace = (pts, k) => {
      const t = [1, 0.6, 1, 0.45][(cyc + k) % 4];
      for (let i = 0; i + 1 < pts.length; i++) L(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], t, 1);
    };
    trace([[25.5, 12], [25.5, 21.5], [29.5, 29], [34, 39], [38.5, 29], [42.5, 21.5], [42.5, 12]], 0);
    trace([[28.6, 14], [28.6, 21], [34, 33], [39.4, 21], [39.4, 14]], 1);
    for (const [x, y, k] of [[34, 27, 0], [34, 36, 2], [30.6, 23, 1], [37.4, 23, 3]]) {
      const r = (cyc + k) % 4 < 2 ? 1.6 : 1;
      P([[x, y - r], [x + r, y], [x, y + r], [x - r, y]], 1);
    }
    part(() => E(34, 12, 6.5, 6, 0.3));
    part(() => E(34, 11, 4.8, 4.2, [0, 0.45]), 1);
    L(28, 9.5, 31.5, 7, 1, 0.9); L(36.5, 7, 40, 9.5, 1, 0.9);
    if (f % 16 < 8) spark(54, 13, f % 8 < 4 ? 2.4 : 1.2);
    else spark(12, 49, f % 8 < 4 ? 2.4 : 1.2);
  }

  return function(frame = 0) {
    F = ((frame % N) + N) % N;
    main.fill(0);
    cur = main;
    scene(F);
    for (let i = 0; i < NN; i++) px32[i] = main[i] === 1 ? BLACK : main[i] === 2 ? WHITE : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dashiki_mono;
},
function(){
const paper_chromatography_mono = (() => {
  // 色が分かれるろ紙実験　1bit 12fps 48コマ
  const S = 156, N = 48, K = 2.25, O = 1.5, NN = S * S;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const main = new Uint8Array(NN), layer = new Uint8Array(NN);
  let cur = main, clipOn = false, F = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  // 1画素を打つ（t: 明るさ0..1、Bayerディザで白黒化）
  function dot(x, y, t) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2 || t === null) return;
    const i = y * S + x;
    if (clipOn && !cur[i]) return;
    cur[i] = t > TH[(y & 3) * 4 + (x & 3)] ? 2 : 1;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 塗り指定: 数値=均一 / [影,光]=陰影 / 関数(x,y)=模様
  function val(t, u, x, y) {
    if (typeof t === "number") return t;
    if (typeof t === "function") return t((x - O) / K, (y - O) / K);
    return t[0] + (t[1] - t[0]) * (u < 0 ? 0 : u > 1 ? 1 : u);
  }
  function E(cx, cy, rx, ry, t) {
    const X = O + cx * K, Y = O + cy * K, a = rx * K, b = ry * K;
    if (a <= 0 || b <= 0) return;
    for (let y = Math.ceil(Y - b); y <= Math.floor(Y + b); y++) {
      const ny = (y - Y) / b, w = a * Math.sqrt(Math.max(0, 1 - ny * ny));
      for (let x = Math.ceil(X - w); x <= Math.floor(X + w); x++) {
        const nx = (x - X) / a;
        const u = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)) + 0.45) / 1.4;
        dot(x, y, val(t, u, x, y));
      }
    }
  }
  // 太さの変わる丸棒
  function C(x0, y0, x1, y1, r0, r1, t) {
    const ax = O + x0 * K, ay = O + y0 * K, dx = (x1 - x0) * K, dy = (y1 - y0) * K;
    const a = Math.max(0.8, r0 * K), b = Math.max(0.8, r1 * K), m = Math.max(a, b), len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(ay, ay + dy) - m); y <= Math.ceil(Math.max(ay, ay + dy) + m); y++) {
      for (let x = Math.floor(Math.min(ax, ax + dx) - m); x <= Math.ceil(Math.max(ax, ax + dx) + m); x++) {
        let s = ((x - ax) * dx + (y - ay) * dy) / len;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const r = a + (b - a) * s, nx = (x - ax - s * dx) / r, ny = (y - ay - s * dy) / r, d = nx * nx + ny * ny;
        if (d > 1) continue;
        dot(x, y, val(t, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.4, x, y));
      }
    }
  }
  function L(x0, y0, x1, y1, t, w) {
    const r = (w || 0.8) / 2;
    C(x0, y0, x1, y1, r, r, t || 0);
  }
  // 多角形（左上ほど明るい）
  function P(pts, t) {
    const q = pts.map(p => [O + p[0] * K, O + p[1] * K]);
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const p of q) {
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]);
      y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      const cut = [], yy = y + 0.01;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const a = q[i], b = q[j];
        if ((a[1] > yy) !== (b[1] > yy)) cut.push(a[0] + (b[0] - a[0]) * (yy - a[1]) / (b[1] - a[1]));
      }
      cut.sort((a, b) => a - b);
      for (let k = 0; k + 1 < cut.length; k += 2) {
        for (let x = Math.ceil(cut[k]); x <= Math.floor(cut[k + 1]); x++) {
          dot(x, y, val(t, 1 - 0.35 * (x - x0) / (x1 - x0 || 1) - 0.65 * (y - y0) / (y1 - y0 || 1), x, y));
        }
      }
    }
  }
  function R(x, y, w, h, t) {
    P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], t);
  }
  // 部品ごとに黒い主線を付けて重ねる
  function part(fn, th) {
    th = th || 2;
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    cur = layer;
    fn();
    cur = main;
    const n = Math.ceil(th), lim = th * th + 1;
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const i = y * S + x;
      if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
      for (let v = -n; v <= n; v++) for (let u = -n; u <= n; u++) {
        const X = x + u, Y = y + v;
        if (u * u + v * v <= lim && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !layer[Y * S + X]) main[Y * S + X] = 1;
      }
    }
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const i = y * S + x;
      if (layer[i]) { main[i] = layer[i]; layer[i] = 0; }
    }
  }
  // 面取りした箱
  function B(x, y, w, h, t) {
    const c = Math.min(1, w / 5, h / 5);
    part(() => {
      P([[x + c, y], [x + w - c, y], [x + w, y + c], [x + w, y + h - c], [x + w - c, y + h], [x + c, y + h], [x, y + h - c], [x, y + c]], t);
      if (w > 4 && h > 3) {
        R(x + 0.8, y + h - 1.3, w - 1.4, 1.1, Math.max(0, t - 0.45));
        R(x + w - 1.4, y + 0.8, 1.2, h - 1.4, Math.max(0, t - 0.35));
        R(x + 1, y + 0.5, w - 2.8, 0.7, 1);
      }
    });
  }
  // 黒縁つきの十字の光
  function spark(x, y, r) {
    const X = Math.round(O + x * K), Y = Math.round(O + y * K), n = Math.round(r * K);
    if (n < 1) return;
    for (let i = -n - 1; i <= n + 1; i++) for (let j = -1; j <= 1; j++) { dot(X + i, Y + j, 0); dot(X + j, Y + i, 0); }
    for (let i = -n; i <= n; i++) { dot(X + i, Y, 1); dot(X, Y + i, 1); }
    if (n > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(X + a, Y + b, 1);
  }
  function arc(cx, cy, rx, ry, a0, a1, t, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 1.8));
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n;
      L(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cx + Math.cos(b) * rx, cy + Math.sin(b) * ry, t, w);
    }
  }

  function scene(f) {
    const run = Math.min(1, ((f + 32) % N) / N * 1.25);
    part(() => C(11, 9, 57, 9, 2, 2, [0.1, 0.85]));
    part(() => { P([[14, 34], [54, 34], [52, 61], [16, 61]], 1); E(34, 34, 20, 3.5, 1); });
    arc(34, 34, 20, 3.5, 0, Math.PI * 2, 0, 0.8);
    P([[15, 47], [53, 47], [51.5, 60], [16.5, 60]], (x, y) => (y < 48.2 ? 0 : y > 55 ? 0.35 : 0.7));
    part(() => R(24, 9, 21, 47, 1));
    R(42, 10, 2.4, 45, 0.82);
    const front = 46 - run * 30;
    R(26, front, 17, 46 - front, 0.93);
    L(26, front, 43, front, 0.3, 0.7);
    R(24.5, 47, 20, 8.5, 0.72);
    L(27, 44.5, 42, 44.5, 0, 0.6);
    const band = (speed, wd, t) => {
      const y = 43 - run * speed, h = 1.4 + run * 2.2;
      E(34, y, wd + 0.7, h + 0.7, 0);
      E(34, y, wd, h, t);
    };
    if (run > 0.22) {
      band(24, 6, [0.8, 1.15]);
      band(16, 5.8, [0.3, 0.75]);
      band(7, 5.4, [0, 0.4]);
    }
    if (run < 0.6) E(34, 43 - run * 16, 4 - run * 3, 3.5 - run * 2.5, 0);
    B(29, 6, 11, 7, 0.45);
    L(17, 38, 18.6, 56, 0, 0.6); L(19.6, 38, 20.4, 48, 0, 0.5); L(50.6, 39, 49.6, 54, 0.3, 0.9);
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 16) % N) / N, x = 20 + k * 13 + (k === 1 ? 14 : 0);
      E(x, 58 - u * 9, 1.3, 1.3, 0); E(x, 58 - u * 9, 0.6, 0.6, 1);
    }
    if (run > 0.7) spark(55, 20, f % 8 < 4 ? 2.4 : 1.2);
  }

  return function(frame = 0) {
    F = ((frame % N) + N) % N;
    main.fill(0);
    cur = main;
    scene(F);
    for (let i = 0; i < NN; i++) px32[i] = main[i] === 1 ? BLACK : main[i] === 2 ? WHITE : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return paper_chromatography_mono;
},
function(){
const titanium_joint_mono = (() => {
  // 人工股関節　1bit 12fps 48コマ
  const S = 156, N = 48, K = 2.25, O = 1.5, NN = S * S;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const main = new Uint8Array(NN), layer = new Uint8Array(NN);
  let cur = main, clipOn = false, F = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  // 1画素を打つ（t: 明るさ0..1、Bayerディザで白黒化）
  function dot(x, y, t) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2 || t === null) return;
    const i = y * S + x;
    if (clipOn && !cur[i]) return;
    cur[i] = t > TH[(y & 3) * 4 + (x & 3)] ? 2 : 1;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 塗り指定: 数値=均一 / [影,光]=陰影 / 関数(x,y)=模様
  function val(t, u, x, y) {
    if (typeof t === "number") return t;
    if (typeof t === "function") return t((x - O) / K, (y - O) / K);
    return t[0] + (t[1] - t[0]) * (u < 0 ? 0 : u > 1 ? 1 : u);
  }
  function E(cx, cy, rx, ry, t) {
    const X = O + cx * K, Y = O + cy * K, a = rx * K, b = ry * K;
    if (a <= 0 || b <= 0) return;
    for (let y = Math.ceil(Y - b); y <= Math.floor(Y + b); y++) {
      const ny = (y - Y) / b, w = a * Math.sqrt(Math.max(0, 1 - ny * ny));
      for (let x = Math.ceil(X - w); x <= Math.floor(X + w); x++) {
        const nx = (x - X) / a;
        const u = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)) + 0.45) / 1.4;
        dot(x, y, val(t, u, x, y));
      }
    }
  }
  // 太さの変わる丸棒
  function C(x0, y0, x1, y1, r0, r1, t) {
    const ax = O + x0 * K, ay = O + y0 * K, dx = (x1 - x0) * K, dy = (y1 - y0) * K;
    const a = Math.max(0.8, r0 * K), b = Math.max(0.8, r1 * K), m = Math.max(a, b), len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(ay, ay + dy) - m); y <= Math.ceil(Math.max(ay, ay + dy) + m); y++) {
      for (let x = Math.floor(Math.min(ax, ax + dx) - m); x <= Math.ceil(Math.max(ax, ax + dx) + m); x++) {
        let s = ((x - ax) * dx + (y - ay) * dy) / len;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const r = a + (b - a) * s, nx = (x - ax - s * dx) / r, ny = (y - ay - s * dy) / r, d = nx * nx + ny * ny;
        if (d > 1) continue;
        dot(x, y, val(t, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.4, x, y));
      }
    }
  }
  function L(x0, y0, x1, y1, t, w) {
    const r = (w || 0.8) / 2;
    C(x0, y0, x1, y1, r, r, t || 0);
  }
  // 多角形（左上ほど明るい）
  function P(pts, t) {
    const q = pts.map(p => [O + p[0] * K, O + p[1] * K]);
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const p of q) {
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]);
      y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      const cut = [], yy = y + 0.01;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const a = q[i], b = q[j];
        if ((a[1] > yy) !== (b[1] > yy)) cut.push(a[0] + (b[0] - a[0]) * (yy - a[1]) / (b[1] - a[1]));
      }
      cut.sort((a, b) => a - b);
      for (let k = 0; k + 1 < cut.length; k += 2) {
        for (let x = Math.ceil(cut[k]); x <= Math.floor(cut[k + 1]); x++) {
          dot(x, y, val(t, 1 - 0.35 * (x - x0) / (x1 - x0 || 1) - 0.65 * (y - y0) / (y1 - y0 || 1), x, y));
        }
      }
    }
  }
  // 部品ごとに黒い主線を付けて重ねる
  function part(fn, th) {
    th = th || 2;
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    cur = layer;
    fn();
    cur = main;
    const n = Math.ceil(th), lim = th * th + 1;
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const i = y * S + x;
      if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
      for (let v = -n; v <= n; v++) for (let u = -n; u <= n; u++) {
        const X = x + u, Y = y + v;
        if (u * u + v * v <= lim && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !layer[Y * S + X]) main[Y * S + X] = 1;
      }
    }
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const i = y * S + x;
      if (layer[i]) { main[i] = layer[i]; layer[i] = 0; }
    }
  }
  function sn(k, o) { return Math.sin(F * k * Math.PI * 2 / N + (o || 0)); }
  // 黒縁つきの十字の光
  function spark(x, y, r) {
    const X = Math.round(O + x * K), Y = Math.round(O + y * K), n = Math.round(r * K);
    if (n < 1) return;
    for (let i = -n - 1; i <= n + 1; i++) for (let j = -1; j <= 1; j++) { dot(X + i, Y + j, 0); dot(X + j, Y + i, 0); }
    for (let i = -n; i <= n; i++) { dot(X + i, Y, 1); dot(X, Y + i, 1); }
    if (n > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(X + a, Y + b, 1);
  }
  function arc(cx, cy, rx, ry, a0, a1, t, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 1.8));
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n;
      L(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cx + Math.cos(b) * rx, cy + Math.sin(b) * ry, t, w);
    }
  }

  function scene(f) {
    const a = sn(1) * 0.22, ox = 38, oy = 22;
    const rot = (x, y) => [ox + (x - ox) * Math.cos(a) - (y - oy) * Math.sin(a), oy + (x - ox) * Math.sin(a) + (y - oy) * Math.cos(a)];
    part(() => E(41, 20, 16, 13.5, (x, y) => {
      if ((x - 41) * -0.55 + (y - 20) * 0.83 > 3) return null;
      const d = Math.hypot((x - 36) / 16, (y - 14) / 13.5);
      return d < 0.35 ? 1 : d < 0.85 ? 0.62 : 0.3;
    }));
    for (const [x, y] of [[33, 11], [42, 9], [50, 12], [54, 19]]) { E(x, y, 1.5, 1.5, 0); E(x - 0.4, y - 0.4, 0.6, 0.6, 1); }
    part(() => E(38.5, 22.5, 13.5, 11.5, [0.75, 1.08]));
    arc(38.5, 22.5, 11, 9.2, -0.4, 1.9, 0.45, 1);
    part(() => P([[25, 31], [33, 37], [29, 46], [22, 57], [18, 58], [17, 54], [18, 45], [19, 36]].map(q => rot(q[0], q[1])), [0.2, 0.95]));
    L(...rot(21, 38), ...rot(19, 52), 1, 1.6);
    L(...rot(29, 37), ...rot(22, 53), 0, 0.7);
    for (const [x, y] of [[23, 41], [26, 39], [25, 44], [23, 48], [28, 42], [21, 45], [21, 52]]) E(...rot(x, y), 0.7, 0.7, 0);
    part(() => C(...rot(25, 34), ...rot(34, 26), 3.6, 3, [0.1, 1]));
    part(() => C(...rot(24, 35), ...rot(27, 32.5), 5, 4.6, [0.05, 0.9]));
    part(() => E(ox, oy, 8.6, 8.6, [0, 1.05]));
    const u = sn(1) * 3;
    E(ox - 3 + u, oy - 3, 2.2, 2.2, 1);
    arc(ox, oy, 6.4, 6.4, 0.5 - u * 0.1, 1.9 - u * 0.1, 1, 0.8);
    if (f % 24 < 10) spark(13, 16, f % 24 < 5 ? 3.4 : 2.2);
    else spark(52, 45, f % 24 < 17 ? 3.4 : 2.2);
  }

  return function(frame = 0) {
    F = ((frame % N) + N) % N;
    main.fill(0);
    cur = main;
    scene(F);
    for (let i = 0; i < NN; i++) px32[i] = main[i] === 1 ? BLACK : main[i] === 2 ? WHITE : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return titanium_joint_mono;
},
function(){
const vocal_cords_mono = (() => {
  // 声帯　1bit 12fps 48コマ
  const S = 156, N = 48, K = 2.25, O = 1.5, NN = S * S;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const main = new Uint8Array(NN), layer = new Uint8Array(NN);
  let cur = main, clipOn = false, F = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  // 1画素を打つ（t: 明るさ0..1、Bayerディザで白黒化）
  function dot(x, y, t) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2 || t === null) return;
    const i = y * S + x;
    if (clipOn && !cur[i]) return;
    cur[i] = t > TH[(y & 3) * 4 + (x & 3)] ? 2 : 1;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 塗り指定: 数値=均一 / [影,光]=陰影 / 関数(x,y)=模様
  function val(t, u, x, y) {
    if (typeof t === "number") return t;
    if (typeof t === "function") return t((x - O) / K, (y - O) / K);
    return t[0] + (t[1] - t[0]) * (u < 0 ? 0 : u > 1 ? 1 : u);
  }
  function E(cx, cy, rx, ry, t) {
    const X = O + cx * K, Y = O + cy * K, a = rx * K, b = ry * K;
    if (a <= 0 || b <= 0) return;
    for (let y = Math.ceil(Y - b); y <= Math.floor(Y + b); y++) {
      const ny = (y - Y) / b, w = a * Math.sqrt(Math.max(0, 1 - ny * ny));
      for (let x = Math.ceil(X - w); x <= Math.floor(X + w); x++) {
        const nx = (x - X) / a;
        const u = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)) + 0.45) / 1.4;
        dot(x, y, val(t, u, x, y));
      }
    }
  }
  // 太さの変わる丸棒
  function C(x0, y0, x1, y1, r0, r1, t) {
    const ax = O + x0 * K, ay = O + y0 * K, dx = (x1 - x0) * K, dy = (y1 - y0) * K;
    const a = Math.max(0.8, r0 * K), b = Math.max(0.8, r1 * K), m = Math.max(a, b), len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(ay, ay + dy) - m); y <= Math.ceil(Math.max(ay, ay + dy) + m); y++) {
      for (let x = Math.floor(Math.min(ax, ax + dx) - m); x <= Math.ceil(Math.max(ax, ax + dx) + m); x++) {
        let s = ((x - ax) * dx + (y - ay) * dy) / len;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const r = a + (b - a) * s, nx = (x - ax - s * dx) / r, ny = (y - ay - s * dy) / r, d = nx * nx + ny * ny;
        if (d > 1) continue;
        dot(x, y, val(t, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.4, x, y));
      }
    }
  }
  function L(x0, y0, x1, y1, t, w) {
    const r = (w || 0.8) / 2;
    C(x0, y0, x1, y1, r, r, t || 0);
  }
  // 多角形（左上ほど明るい）
  function P(pts, t) {
    const q = pts.map(p => [O + p[0] * K, O + p[1] * K]);
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const p of q) {
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]);
      y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      const cut = [], yy = y + 0.01;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const a = q[i], b = q[j];
        if ((a[1] > yy) !== (b[1] > yy)) cut.push(a[0] + (b[0] - a[0]) * (yy - a[1]) / (b[1] - a[1]));
      }
      cut.sort((a, b) => a - b);
      for (let k = 0; k + 1 < cut.length; k += 2) {
        for (let x = Math.ceil(cut[k]); x <= Math.floor(cut[k + 1]); x++) {
          dot(x, y, val(t, 1 - 0.35 * (x - x0) / (x1 - x0 || 1) - 0.65 * (y - y0) / (y1 - y0 || 1), x, y));
        }
      }
    }
  }
  // 部品ごとに黒い主線を付けて重ねる
  function part(fn, th) {
    th = th || 2;
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    cur = layer;
    fn();
    cur = main;
    const n = Math.ceil(th), lim = th * th + 1;
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const i = y * S + x;
      if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
      for (let v = -n; v <= n; v++) for (let u = -n; u <= n; u++) {
        const X = x + u, Y = y + v;
        if (u * u + v * v <= lim && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !layer[Y * S + X]) main[Y * S + X] = 1;
      }
    }
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const i = y * S + x;
      if (layer[i]) { main[i] = layer[i]; layer[i] = 0; }
    }
  }
  function sn(k, o) { return Math.sin(F * k * Math.PI * 2 / N + (o || 0)); }
  function arc(cx, cy, rx, ry, a0, a1, t, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 1.8));
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n;
      L(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cx + Math.cos(b) * rx, cy + Math.sin(b) * ry, t, w);
    }
  }

  function scene(f) {
    const open = (sn(6) + 1) / 2, gap = 1 + open * 9;
    part(() => E(34, 35, 20, 23, [0.2, 1]));
    part(() => E(34, 35, 15, 18, [0.1, 0.65]));
    E(34, 36, 13, 16, 0);
    for (const s of [-1, 1]) {
      part(() => P([[34 + s * 0.8, 20], [34 + s * 9, 25], [34 + s * 13, 37], [34 + s * 11, 47], [34 + s * gap, 49], [34 + s * (gap * 0.45 + 0.6), 34]], s < 0 ? [0.85, 1.2] : [0.72, 1.1]));
      L(34 + s * 6, 26, 34 + s * 10, 43, 0.3, 0.6);
      L(34 + s * 9, 28, 34 + s * 11.6, 40, 0.45, 0.5);
      part(() => E(34 + s * (gap + 3), 50, 3.6, 3.2, [0.3, 1]));
    }
    part(() => E(34, 17, 9, 5, [0.3, 1.05]));
    arc(34, 35, 17.6, 20.6, 3.5, 4.2, 1, 1.4);
    for (let k = 0; k < 2; k++) {
      const u = ((f + k * 8) % 16) / 16, r = 22.5 + u * 6;
      for (const base of [0, Math.PI]) arc(34, 32, r, r, base - 0.5, base + 0.5, 0, u < 0.5 ? 1.2 : 0.55);
    }
  }

  return function(frame = 0) {
    F = ((frame % N) + N) % N;
    main.fill(0);
    cur = main;
    scene(F);
    for (let i = 0; i < NN; i++) px32[i] = main[i] === 1 ? BLACK : main[i] === 2 ? WHITE : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return vocal_cords_mono;
},
function(){
const musical_chairs_mono = (() => {
  // 椅子取りゲーム　1bit 12fps 48コマ
  const S = 156, N = 48, K = 2.25, O = 1.5, NN = S * S;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const main = new Uint8Array(NN), layer = new Uint8Array(NN);
  let cur = main, clipOn = false, F = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  // 1画素を打つ（t: 明るさ0..1、Bayerディザで白黒化）
  function dot(x, y, t) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2 || t === null) return;
    const i = y * S + x;
    if (clipOn && !cur[i]) return;
    cur[i] = t > TH[(y & 3) * 4 + (x & 3)] ? 2 : 1;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 塗り指定: 数値=均一 / [影,光]=陰影 / 関数(x,y)=模様
  function val(t, u, x, y) {
    if (typeof t === "number") return t;
    if (typeof t === "function") return t((x - O) / K, (y - O) / K);
    return t[0] + (t[1] - t[0]) * (u < 0 ? 0 : u > 1 ? 1 : u);
  }
  function E(cx, cy, rx, ry, t) {
    const X = O + cx * K, Y = O + cy * K, a = rx * K, b = ry * K;
    if (a <= 0 || b <= 0) return;
    for (let y = Math.ceil(Y - b); y <= Math.floor(Y + b); y++) {
      const ny = (y - Y) / b, w = a * Math.sqrt(Math.max(0, 1 - ny * ny));
      for (let x = Math.ceil(X - w); x <= Math.floor(X + w); x++) {
        const nx = (x - X) / a;
        const u = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)) + 0.45) / 1.4;
        dot(x, y, val(t, u, x, y));
      }
    }
  }
  // 太さの変わる丸棒
  function C(x0, y0, x1, y1, r0, r1, t) {
    const ax = O + x0 * K, ay = O + y0 * K, dx = (x1 - x0) * K, dy = (y1 - y0) * K;
    const a = Math.max(0.8, r0 * K), b = Math.max(0.8, r1 * K), m = Math.max(a, b), len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(ay, ay + dy) - m); y <= Math.ceil(Math.max(ay, ay + dy) + m); y++) {
      for (let x = Math.floor(Math.min(ax, ax + dx) - m); x <= Math.ceil(Math.max(ax, ax + dx) + m); x++) {
        let s = ((x - ax) * dx + (y - ay) * dy) / len;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const r = a + (b - a) * s, nx = (x - ax - s * dx) / r, ny = (y - ay - s * dy) / r, d = nx * nx + ny * ny;
        if (d > 1) continue;
        dot(x, y, val(t, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.4, x, y));
      }
    }
  }
  function L(x0, y0, x1, y1, t, w) {
    const r = (w || 0.8) / 2;
    C(x0, y0, x1, y1, r, r, t || 0);
  }
  // 多角形（左上ほど明るい）
  function P(pts, t) {
    const q = pts.map(p => [O + p[0] * K, O + p[1] * K]);
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const p of q) {
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]);
      y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      const cut = [], yy = y + 0.01;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const a = q[i], b = q[j];
        if ((a[1] > yy) !== (b[1] > yy)) cut.push(a[0] + (b[0] - a[0]) * (yy - a[1]) / (b[1] - a[1]));
      }
      cut.sort((a, b) => a - b);
      for (let k = 0; k + 1 < cut.length; k += 2) {
        for (let x = Math.ceil(cut[k]); x <= Math.floor(cut[k + 1]); x++) {
          dot(x, y, val(t, 1 - 0.35 * (x - x0) / (x1 - x0 || 1) - 0.65 * (y - y0) / (y1 - y0 || 1), x, y));
        }
      }
    }
  }
  function R(x, y, w, h, t) {
    P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], t);
  }
  // 部品ごとに黒い主線を付けて重ねる
  function part(fn, th) {
    th = th || 2;
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    cur = layer;
    fn();
    cur = main;
    const n = Math.ceil(th), lim = th * th + 1;
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const i = y * S + x;
      if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
      for (let v = -n; v <= n; v++) for (let u = -n; u <= n; u++) {
        const X = x + u, Y = y + v;
        if (u * u + v * v <= lim && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !layer[Y * S + X]) main[Y * S + X] = 1;
      }
    }
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const i = y * S + x;
      if (layer[i]) { main[i] = layer[i]; layer[i] = 0; }
    }
  }
  function sn(k, o) { return Math.sin(F * k * Math.PI * 2 / N + (o || 0)); }
  // 面取りした箱
  function B(x, y, w, h, t) {
    const c = Math.min(1, w / 5, h / 5);
    part(() => {
      P([[x + c, y], [x + w - c, y], [x + w, y + c], [x + w, y + h - c], [x + w - c, y + h], [x + c, y + h], [x, y + h - c], [x, y + c]], t);
      if (w > 4 && h > 3) {
        R(x + 0.8, y + h - 1.3, w - 1.4, 1.1, Math.max(0, t - 0.45));
        R(x + w - 1.4, y + 0.8, 1.2, h - 1.4, Math.max(0, t - 0.35));
        R(x + 1, y + 0.5, w - 2.8, 0.7, 1);
      }
    });
  }
  // 黒縁つきの十字の光
  function spark(x, y, r) {
    const X = Math.round(O + x * K), Y = Math.round(O + y * K), n = Math.round(r * K);
    if (n < 1) return;
    for (let i = -n - 1; i <= n + 1; i++) for (let j = -1; j <= 1; j++) { dot(X + i, Y + j, 0); dot(X + j, Y + i, 0); }
    for (let i = -n; i <= n; i++) { dot(X + i, Y, 1); dot(X, Y + i, 1); }
    if (n > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(X + a, Y + b, 1);
  }

  function scene(f) {
    const tex = [
      0.38,
      (x, y) => ((Math.floor(y / 1.6) & 1) ? 0.95 : 0.25),
      1,
      0.45,
      (x, y) => ((Math.floor((x + y) / 1.8) & 1) ? 1 : 0.3),
      0.78
    ];
    const chairs = [];
    for (let k = 0; k < 6; k++) {
      const a = k * Math.PI / 3 - Math.PI / 2;
      chairs.push({ k, x: Math.round(34 + Math.cos(a) * 22), y: Math.round(39 + Math.sin(a) * 18), c: Math.cos(a), s: Math.sin(a) });
    }
    const chair = ch => {
      const { x, y, c, s, k } = ch, t = tex[k];
      const side = c > 0.3 ? -1 : c < -0.3 ? 1 : 0;
      const legs = () => { part(() => { R(x - 5, y + 3, 2, 6, 0.35); R(x + 4, y + 3, 2, 6, 0.35); }, 1); };
      const box = (bx, by, w, h) => part(() => R(bx, by, w, h, t));
      const seat = () => { box(x - 6, y, 13, 5); L(x - 5, y + 1, x + 6, y + 1, 1, 0.6); L(x - 5.5, y + 4.2, x + 6.5, y + 4.2, 0, 0.8); };
      legs();
      if (side) {
        box(x + side * 5 - 1, y - 11, 4, 13);
        seat();
      } else if (s < 0) {
        seat();
        box(x - 6, y - 7, 13, 9);
        R(x - 3, y - 5, 7, 3, 0);
      } else {
        box(x - 6, y - 11, 13, 11);
        R(x - 3, y - 8, 7, 5, 0);
        R(x - 2.2, y - 7.2, 5.4, 3.4, 1);
        seat();
      }
    };
    const gone = f >= 22 && f < 42;
    const list = chairs.slice().sort((a, b) => a.y - b.y);
    for (const ch of list) if (ch.y <= 39 && !(gone && ch.k === 1)) chair(ch);
    B(26, 32, 17, 14, 0.55);
    part(() => E(34, 40, 4.5, 4.5, [0, 0.4]), 1);
    E(34, 40, 1.6 + (sn(8) > 0 ? 0.6 : 0), 1.6, 1);
    R(28, 34, 13, 2, 0); R(29, 34.5, 4, 1, 1);
    for (const ch of list) if (ch.y > 39 && !(gone && ch.k === 1)) chair(ch);
    if (f >= 22 && f < 30) {
      const ch = chairs[1], u = f - 22;
      for (let k = 0; k < 6; k++) {
        const a = k * Math.PI / 3 + 0.4;
        part(() => E(ch.x + Math.cos(a) * u * 0.9, ch.y - 2 + Math.sin(a) * u * 0.9, 4 - u * 0.4, 4 - u * 0.4, [0.7, 1.1]));
      }
      spark(ch.x, ch.y - 2, 3);
    }
    if (f >= 38 && f < 42) spark(chairs[1].x, chairs[1].y - 2, 42 - f);
    for (let k = 0; k < 3; k++) {
      const a = f * Math.PI * 2 / N + k * Math.PI * 2 / 3;
      const x = Math.round(34 + Math.cos(a) * 11), y = Math.round(23 + Math.sin(a) * 4);
      part(() => { E(x - 1, y + 3, 3, 2.5, 1); R(x - 0.8, y - 3.8, 2.8, 7, 1); P([[x, y - 3.8], [x + 4.6, y - 1.2], [x + 3.4, y + 1.6], [x, y]], 1); }, 1);
      E(x - 1, y + 3, 2.1, 1.6, 0); R(x, y - 3, 1.1, 6, 0); P([[x + 1, y - 3], [x + 3.6, y - 1], [x + 3, y + 0.4], [x + 1, y - 1]], 0);
    }
  }

  return function(frame = 0) {
    F = ((frame % N) + N) % N;
    main.fill(0);
    cur = main;
    scene(F);
    for (let i = 0; i < NN; i++) px32[i] = main[i] === 1 ? BLACK : main[i] === 2 ? WHITE : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return musical_chairs_mono;
},
function(){
const fish_roaster_mono = (() => {
  // 無煙魚焼きロースター　1bit 12fps 48コマ
  const S = 156, N = 48, K = 2.25, O = 1.5, NN = S * S;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const main = new Uint8Array(NN), layer = new Uint8Array(NN);
  let cur = main, clipOn = false, F = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  // 1画素を打つ（t: 明るさ0..1、Bayerディザで白黒化）
  function dot(x, y, t) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2 || t === null) return;
    const i = y * S + x;
    if (clipOn && !cur[i]) return;
    cur[i] = t > TH[(y & 3) * 4 + (x & 3)] ? 2 : 1;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 塗り指定: 数値=均一 / [影,光]=陰影 / 関数(x,y)=模様
  function val(t, u, x, y) {
    if (typeof t === "number") return t;
    if (typeof t === "function") return t((x - O) / K, (y - O) / K);
    return t[0] + (t[1] - t[0]) * (u < 0 ? 0 : u > 1 ? 1 : u);
  }
  function E(cx, cy, rx, ry, t) {
    const X = O + cx * K, Y = O + cy * K, a = rx * K, b = ry * K;
    if (a <= 0 || b <= 0) return;
    for (let y = Math.ceil(Y - b); y <= Math.floor(Y + b); y++) {
      const ny = (y - Y) / b, w = a * Math.sqrt(Math.max(0, 1 - ny * ny));
      for (let x = Math.ceil(X - w); x <= Math.floor(X + w); x++) {
        const nx = (x - X) / a;
        const u = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)) + 0.45) / 1.4;
        dot(x, y, val(t, u, x, y));
      }
    }
  }
  // 太さの変わる丸棒
  function C(x0, y0, x1, y1, r0, r1, t) {
    const ax = O + x0 * K, ay = O + y0 * K, dx = (x1 - x0) * K, dy = (y1 - y0) * K;
    const a = Math.max(0.8, r0 * K), b = Math.max(0.8, r1 * K), m = Math.max(a, b), len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(ay, ay + dy) - m); y <= Math.ceil(Math.max(ay, ay + dy) + m); y++) {
      for (let x = Math.floor(Math.min(ax, ax + dx) - m); x <= Math.ceil(Math.max(ax, ax + dx) + m); x++) {
        let s = ((x - ax) * dx + (y - ay) * dy) / len;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const r = a + (b - a) * s, nx = (x - ax - s * dx) / r, ny = (y - ay - s * dy) / r, d = nx * nx + ny * ny;
        if (d > 1) continue;
        dot(x, y, val(t, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.4, x, y));
      }
    }
  }
  function L(x0, y0, x1, y1, t, w) {
    const r = (w || 0.8) / 2;
    C(x0, y0, x1, y1, r, r, t || 0);
  }
  // 多角形（左上ほど明るい）
  function P(pts, t) {
    const q = pts.map(p => [O + p[0] * K, O + p[1] * K]);
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const p of q) {
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]);
      y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      const cut = [], yy = y + 0.01;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const a = q[i], b = q[j];
        if ((a[1] > yy) !== (b[1] > yy)) cut.push(a[0] + (b[0] - a[0]) * (yy - a[1]) / (b[1] - a[1]));
      }
      cut.sort((a, b) => a - b);
      for (let k = 0; k + 1 < cut.length; k += 2) {
        for (let x = Math.ceil(cut[k]); x <= Math.floor(cut[k + 1]); x++) {
          dot(x, y, val(t, 1 - 0.35 * (x - x0) / (x1 - x0 || 1) - 0.65 * (y - y0) / (y1 - y0 || 1), x, y));
        }
      }
    }
  }
  function R(x, y, w, h, t) {
    P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], t);
  }
  // 部品ごとに黒い主線を付けて重ねる
  function part(fn, th) {
    th = th || 2;
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    cur = layer;
    fn();
    cur = main;
    const n = Math.ceil(th), lim = th * th + 1;
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const i = y * S + x;
      if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
      for (let v = -n; v <= n; v++) for (let u = -n; u <= n; u++) {
        const X = x + u, Y = y + v;
        if (u * u + v * v <= lim && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !layer[Y * S + X]) main[Y * S + X] = 1;
      }
    }
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const i = y * S + x;
      if (layer[i]) { main[i] = layer[i]; layer[i] = 0; }
    }
  }
  function sn(k, o) { return Math.sin(F * k * Math.PI * 2 / N + (o || 0)); }
  // 面取りした箱
  function B(x, y, w, h, t) {
    const c = Math.min(1, w / 5, h / 5);
    part(() => {
      P([[x + c, y], [x + w - c, y], [x + w, y + c], [x + w, y + h - c], [x + w - c, y + h], [x + c, y + h], [x, y + h - c], [x, y + c]], t);
      if (w > 4 && h > 3) {
        R(x + 0.8, y + h - 1.3, w - 1.4, 1.1, Math.max(0, t - 0.45));
        R(x + w - 1.4, y + 0.8, 1.2, h - 1.4, Math.max(0, t - 0.35));
        R(x + 1, y + 0.5, w - 2.8, 0.7, 1);
      }
    });
  }
  function arc(cx, cy, rx, ry, a0, a1, t, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 1.8));
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n;
      L(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cx + Math.cos(b) * rx, cy + Math.sin(b) * ry, t, w);
    }
  }

  function scene(f) {
    const glow = (sn(4) + 1) / 2;
    B(10, 52, 6, 5, 0.2);
    B(52, 52, 6, 5, 0.2);
    part(() => R(7, 11, 54, 41, [0.5, 1]));
    R(8, 49.5, 52, 1.8, 0.35); R(9, 12, 50, 0.8, 1);
    L(9, 17.6, 59, 17.6, 0, 0.7);
    part(() => R(12, 13, 20, 3, 0), 1);
    part(() => E(37, 15, 1.2, 1.2, glow > 0.5 ? 1 : 0.3), 1);
    part(() => E(41.5, 15, 1.2, 1.2, 1), 1);
    part(() => E(52, 14.5, 3, 3, [0.3, 1]));
    L(52, 14.5, 53.6, 12.6, 0, 0.7);
    B(10, 20, 48, 26, 0.4);
    R(12, 22, 44, 22, 0);
    R(12.5, 22.5, 43, 4.5, glow > 0.55 ? 0.3 : 0.12);
    for (let x = 13; x <= 54; x++) {
      const y = 24 + ((x >> 2) % 2);
      R(x, y, 1.05, glow > 0.3 ? 2 : 1, 1);
      if (glow > 0.7 && x % 5 === 0) R(x, y - 1.2, 0.8, 1, 1);
    }
    for (let x = 14; x <= 54; x += 5) L(x, 38, x - 2, 43, 0.7, 0.6);
    R(12, 39, 44, 0.9, 1); R(12, 43, 44, 0.9, 0.6);
    part(() => P([[43, 34], [53, 28], [51, 35], [53, 41], [43, 37]], [0.45, 1]));
    for (const y of [31.5, 35, 38.5]) L(45, 35.5, 51, y, 0, 0.45);
    part(() => P([[25, 30], [31, 26], [38, 30]], 0.55), 1);
    part(() => E(30, 35, 16, 6.8, (x, y) => (y < 32.6 ? 0.3 : y < 35 ? 0.72 : 1)));
    for (const x of [28, 33, 38]) { L(x + 2, 31, x - 1, 38, 0, 0.8); L(x + 3.2, 32, x + 1.2, 36.5, 0.35, 0.6); }
    arc(19.5, 35.5, 5, 5.5, -1, 1, 0, 0.6);
    E(18.5, 34, 2, 2, 0); E(18.5, 34, 1.4, 1.4, 1); E(18.2, 34, 0.7, 0.7, 0);
    L(14.2, 37.2, 17, 37, 0, 0.6);
    for (let k = 0; k < 7; k++) {
      const u = ((f + k * 5) % 12) / 12, x = 19 + k * 5, y = 40 - u * 5 - (k % 2);
      if (u < 0.7) { E(x, y, 1.1, 1.1, 0); E(x, y, 0.55, 0.55, 1); if (u < 0.3) { E(x - 1.3, y + 1.2, 0.5, 0.5, 1); E(x + 1.3, y + 1.2, 0.5, 0.5, 1); } }
    }
    L(52, 22.5, 55.5, 26, 1, 0.7); L(49, 22.5, 55.5, 30, 0.6, 0.5);
    B(21, 47, 26, 4, 0.8);
  }

  return function(frame = 0) {
    F = ((frame % N) + N) % N;
    main.fill(0);
    cur = main;
    scene(F);
    for (let i = 0; i < NN; i++) px32[i] = main[i] === 1 ? BLACK : main[i] === 2 ? WHITE : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fish_roaster_mono;
},
function(){
const garden_swing_bench_mono = (() => {
  // 屋根付きブランコベンチ　1bit 12fps 48コマ
  const S = 156, N = 48, K = 2.25, O = 1.5, NN = S * S;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const main = new Uint8Array(NN), layer = new Uint8Array(NN);
  let cur = main, clipOn = false, F = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  // 1画素を打つ（t: 明るさ0..1、Bayerディザで白黒化）
  function dot(x, y, t) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2 || t === null) return;
    const i = y * S + x;
    if (clipOn && !cur[i]) return;
    cur[i] = t > TH[(y & 3) * 4 + (x & 3)] ? 2 : 1;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 塗り指定: 数値=均一 / [影,光]=陰影 / 関数(x,y)=模様
  function val(t, u, x, y) {
    if (typeof t === "number") return t;
    if (typeof t === "function") return t((x - O) / K, (y - O) / K);
    return t[0] + (t[1] - t[0]) * (u < 0 ? 0 : u > 1 ? 1 : u);
  }
  function E(cx, cy, rx, ry, t) {
    const X = O + cx * K, Y = O + cy * K, a = rx * K, b = ry * K;
    if (a <= 0 || b <= 0) return;
    for (let y = Math.ceil(Y - b); y <= Math.floor(Y + b); y++) {
      const ny = (y - Y) / b, w = a * Math.sqrt(Math.max(0, 1 - ny * ny));
      for (let x = Math.ceil(X - w); x <= Math.floor(X + w); x++) {
        const nx = (x - X) / a;
        const u = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)) + 0.45) / 1.4;
        dot(x, y, val(t, u, x, y));
      }
    }
  }
  // 太さの変わる丸棒
  function C(x0, y0, x1, y1, r0, r1, t) {
    const ax = O + x0 * K, ay = O + y0 * K, dx = (x1 - x0) * K, dy = (y1 - y0) * K;
    const a = Math.max(0.8, r0 * K), b = Math.max(0.8, r1 * K), m = Math.max(a, b), len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(ay, ay + dy) - m); y <= Math.ceil(Math.max(ay, ay + dy) + m); y++) {
      for (let x = Math.floor(Math.min(ax, ax + dx) - m); x <= Math.ceil(Math.max(ax, ax + dx) + m); x++) {
        let s = ((x - ax) * dx + (y - ay) * dy) / len;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const r = a + (b - a) * s, nx = (x - ax - s * dx) / r, ny = (y - ay - s * dy) / r, d = nx * nx + ny * ny;
        if (d > 1) continue;
        dot(x, y, val(t, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.4, x, y));
      }
    }
  }
  function L(x0, y0, x1, y1, t, w) {
    const r = (w || 0.8) / 2;
    C(x0, y0, x1, y1, r, r, t || 0);
  }
  // 多角形（左上ほど明るい）
  function P(pts, t) {
    const q = pts.map(p => [O + p[0] * K, O + p[1] * K]);
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const p of q) {
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]);
      y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      const cut = [], yy = y + 0.01;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const a = q[i], b = q[j];
        if ((a[1] > yy) !== (b[1] > yy)) cut.push(a[0] + (b[0] - a[0]) * (yy - a[1]) / (b[1] - a[1]));
      }
      cut.sort((a, b) => a - b);
      for (let k = 0; k + 1 < cut.length; k += 2) {
        for (let x = Math.ceil(cut[k]); x <= Math.floor(cut[k + 1]); x++) {
          dot(x, y, val(t, 1 - 0.35 * (x - x0) / (x1 - x0 || 1) - 0.65 * (y - y0) / (y1 - y0 || 1), x, y));
        }
      }
    }
  }
  function R(x, y, w, h, t) {
    P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], t);
  }
  // 部品ごとに黒い主線を付けて重ねる
  function part(fn, th) {
    th = th || 2;
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    cur = layer;
    fn();
    cur = main;
    const n = Math.ceil(th), lim = th * th + 1;
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const i = y * S + x;
      if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
      for (let v = -n; v <= n; v++) for (let u = -n; u <= n; u++) {
        const X = x + u, Y = y + v;
        if (u * u + v * v <= lim && X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !layer[Y * S + X]) main[Y * S + X] = 1;
      }
    }
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const i = y * S + x;
      if (layer[i]) { main[i] = layer[i]; layer[i] = 0; }
    }
  }
  function sn(k, o) { return Math.sin(F * k * Math.PI * 2 / N + (o || 0)); }
  // 面取りした箱
  function B(x, y, w, h, t) {
    const c = Math.min(1, w / 5, h / 5);
    part(() => {
      P([[x + c, y], [x + w - c, y], [x + w, y + c], [x + w, y + h - c], [x + w - c, y + h], [x + c, y + h], [x, y + h - c], [x, y + c]], t);
      if (w > 4 && h > 3) {
        R(x + 0.8, y + h - 1.3, w - 1.4, 1.1, Math.max(0, t - 0.45));
        R(x + w - 1.4, y + 0.8, 1.2, h - 1.4, Math.max(0, t - 0.35));
        R(x + 1, y + 0.5, w - 2.8, 0.7, 1);
      }
    });
  }
  // 黒縁つきの十字の光
  function spark(x, y, r) {
    const X = Math.round(O + x * K), Y = Math.round(O + y * K), n = Math.round(r * K);
    if (n < 1) return;
    for (let i = -n - 1; i <= n + 1; i++) for (let j = -1; j <= 1; j++) { dot(X + i, Y + j, 0); dot(X + j, Y + i, 0); }
    for (let i = -n; i <= n; i++) { dot(X + i, Y, 1); dot(X, Y + i, 1); }
    if (n > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(X + a, Y + b, 1);
  }

  function scene(f) {
    const a = sn(2), dx = a * 3.5, dy = -Math.abs(a);
    part(() => C(13, 16, 17, 58, 1.3, 1.3, [0, 0.4]));
    part(() => C(55, 16, 51, 58, 1.3, 1.3, [0, 0.4]));
    part(() => C(13, 16, 8, 61, 1.7, 1.7, [0.2, 0.9]));
    part(() => C(55, 16, 60, 61, 1.7, 1.7, [0.2, 0.9]));
    part(() => C(11, 17, 57, 17, 1.6, 1.6, [0.2, 0.9]));
    for (const x of [20, 48]) {
      for (let k = 0; k <= 26; k += 2.6) {
        const u = k / 26;
        part(() => E(x + 0.5 + dx * u, 18.6 + k + dy * u, 0.7, 1.1, 1), 1);
      }
    }
    const X = v => v + dx, Y = v => v + dy;
    part(() => { for (let k = 0; k < 8; k++) R(X(18 + k * 4), Y(34), 2.6, 10, 1); }, 1);
    B(X(17), Y(31), 34, 4, 0.9);
    B(X(19), Y(40), 14, 5, 0.45);
    B(X(35), Y(40), 14, 5, 0.75);
    B(X(15), Y(45), 38, 6, 0.95);
    for (const x of [14, 51]) {
      part(() => R(X(x + 1), Y(41), 2, 4, 0.8), 1);
      B(X(x), Y(39), 4, 3, 1);
    }
    B(X(16), Y(51), 36, 3, 0.7);
    part(() => P([[14, 5], [54, 5], [63, 16], [5, 16]], (x, y) => {
      const half = 20 + (y - 5) * 9 / 11, u = (x - 34) / half;
      return Math.floor((u + 1) * 3.5) % 2 === 1 ? (y > 13 ? 0.82 : 1) : (y > 13 ? 0.15 : 0.3);
    }));
    for (let k = 0; k < 8; k++) {
      const x = 5 + k * 7.4;
      part(() => P([[x, 16.5], [x + 7.2, 16.5], [x + 7.2, 18.5], [x + 5.2, 21], [x + 2, 21], [x, 18.5]], k % 2 ? 1 : 0.3), 1);
    }
    for (let k = 0; k < 8; k++) {
      const x = 8.6 + k * 7.4, s = sn(2, k * 0.5 - 1) * 1.4;
      L(x, 21.5, x + s, 23.6, 0, 0.7);
      E(x + s, 24, 0.8, 0.9, 0);
    }
    for (let x = 6; x <= 62; x += 9) { L(x, 62.5, x, 60, 0, 0.7); L(x, 62.5, x - 1.6, 60.8, 0, 0.6); L(x, 62.5, x + 1.8, 60.8, 0, 0.6); }
    if (f % 24 < 8) spark(61, 27, 2.2);
  }

  return function(frame = 0) {
    F = ((frame % N) + N) % N;
    main.fill(0);
    cur = main;
    scene(F);
    for (let i = 0; i < NN; i++) px32[i] = main[i] === 1 ? BLACK : main[i] === 2 ? WHITE : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return garden_swing_bench_mono;
}
]);
