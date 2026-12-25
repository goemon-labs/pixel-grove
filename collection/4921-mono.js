window.pixelBatch("4921-mono",[
function(){
const rubber_latex_mono = (() => {
  // 天然ゴムの樹液　1bit 12fps 48コマ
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
    part(() => P([[14, 6], [40, 6], [40, 52], [46.4, 60.5], [7.6, 60.5], [14, 52]], (x, y) => {
      const u = (x - 14) / 26;
      let t = u < 0.14 ? 0.35 : u < 0.45 ? 0.62 : u < 0.7 ? 0.38 : u < 0.88 ? 0.22 : 0.08;
      if (Math.floor(x * 1.3 + Math.floor(y / 5) * 3.1) % 6 === 0 && (y % 5 + 5) % 5 > 1) t = 0;
      return t;
    }));
    part(() => E(27, 6.5, 13.5, 3, [0.5, 1]));
    arc(27, 6.5, 8, 1.6, 0, Math.PI * 2, 0, 0.6);
    arc(27, 6.5, 3.5, 0.7, 0, Math.PI * 2, 0, 0.5);
    for (const y of [14, 23, 32]) {
      part(() => L(17, y + 0.5, 34, y + 8.2, 1, 2.4), 1.8);
    }
    part(() => C(34, 23, 34, 46, 1.3, 1.6, 1), 1.8);
    for (let k = 0; k < 3; k++) {
      const y = 22 + ((f + k * 8) % 24);
      L(34, y, 34, y + 1.6, 0.4, 0.9);
    }
    part(() => P([[31, 43], [43, 46], [42, 49], [33, 47]], [0.45, 1]));
    const u = (f % 24) / 24;
    const dripY = 49 + Math.round(Math.max(0, u - 0.3) * 8);
    part(() => E(43, u < 0.3 ? 49 : dripY, 1.8, u < 0.3 ? 1.2 + u * 5 : 2.4, 1), 1.6);
    L(33, 40, 36, 52, 0, 0.7); L(33, 40, 56, 52, 0, 0.7);
    part(() => E(33, 40, 1.5, 1.5, 0.8));
    part(() => P([[35, 53], [58, 53], [54, 62], [39, 62]], [0.1, 0.8]));
    L(37, 56, 56, 56, 1, 0.7);
    part(() => E(46.5, 53, 11.8, 3.6, [0.4, 1]));
    E(46.5, 53.2, 10, 2.6, 0);
    E(46.5, 53.3, 9.2, 2.1, 1);
    if (u > 0.75 || u < 0.2) {
      const v = u > 0.75 ? u - 0.75 : u + 0.25, r = Math.min(8, 2 + v * 15);
      arc(45.5, 53.3, r, r * 0.22, 0, Math.PI * 2, 0, 0.5);
      if (v < 0.12) { E(40, 49.5, 0.8, 0.8, 0); E(50, 50, 0.8, 0.8, 0); }
    }
    const s = sn(1) * 1.5;
    part(() => P([[40, 14], [48 + s, 7], [59 + s, 9], [52 + s, 16]], [0.4, 0.95]));
    L(41, 14, 56 + s, 10, 0, 0.7);
    part(() => P([[40, 18], [50 - s, 17], [58 - s, 24], [47 - s, 24]], [0.15, 0.65]));
    L(41, 18, 55 - s, 23, 1, 0.6);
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
return rubber_latex_mono;
},
function(){
const hand_warmer_kairo_mono = (() => {
  // 使い捨てカイロ　1bit 12fps 48コマ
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

  function scene(f) {
    const dx = Math.sin(f * Math.PI / 4) * 2, dy = Math.sin(f * Math.PI / 2);
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 8) % 24) / 24, r = 20 + u * 9;
      const at = a => [34 + Math.cos(a) * (r + Math.sin(a * 14 + k) * 1.1), 34 + Math.sin(a) * (r + Math.sin(a * 14 + k) * 1.1) * 0.95];
      for (let a = -2.75; a < -0.45; a += 0.1) L(...at(a), ...at(a + 0.1), 0, u < 0.35 ? 1.3 : u < 0.7 ? 0.9 : 0.5);
    }
    const X = v => v + dx, Y = v => v + dy;
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) part(() => C(X(34 + s * 21), Y(45 - k * 6), X(34 + s * 17), Y(39 - k * 6), 3, 2.6, [0.5, 1]));
    part(() => R(X(17), Y(20), 35, 37, [0.88, 1.12]));
    for (let y = 26; y <= 50; y += 3.5) for (let x = 20; x <= 48; x += 3.5) E(X(x + ((y / 3.5) & 1) * 1.6), Y(y), 0.45, 0.45, 0);
    for (let x = 19; x <= 49; x += 2.2) { L(X(x), Y(21), X(x), Y(23.4), 0, 0.5); L(X(x), Y(53.6), X(x), Y(56), 0, 0.5); }
    E(X(34), Y(38), 11, 11, 0);
    E(X(34), Y(38), 10.2, 10.2, 1);
    const rr = 7.6 + sn(4);
    E(X(34), Y(38), rr, rr, 0.62);
    E(X(34), Y(38), rr - 1.6, rr - 1.6, 1);
    for (let k = -1; k <= 1; k++) {
      const at = y => [X(34.5 + k * 3.8 + Math.sin((y + f * Math.PI / 4) * 0.9) * 1.2), Y(38 + y)];
      for (let y = -4.6; y < 4.4; y += 1) L(...at(y), ...at(y + 1), 0, 1.3);
    }
    for (const s of [-1, 1]) {
      part(() => { C(34 + s * 24, 60, X(34 + s * 20), Y(50), 4.5, 5.5, [0.45, 1.05]); E(X(34 + s * 18), Y(50), 6.5, 6.5, [0.5, 1.1]); });
      part(() => C(X(34 + s * 17), Y(48), X(34 + s * 9), Y(52), 3.2, 2.7, [0.6, 1.15]));
      part(() => C(34 + s * 21, 59.5, 34 + s * 25, 59.5, 3.4, 3.4, [0, 0.6]));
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
return hand_warmer_kairo_mono;
},
function(){
const ink_splash_mono = (() => {
  // インクの大飛沫　1bit 12fps 48コマ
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
    const t = (f + 12) % N;
    const grow = t < 16 ? Math.sin(t / 16 * Math.PI / 2) : 1;
    const fade = t < 28 ? 1 : Math.max(0, 1 - (t - 28) / 18);
    const k = (0.2 + 0.8 * grow) * (0.15 + 0.85 * fade);
    if (fade > 0.05) {
      part(() => {
        for (const [a, len] of [[-3.0, 24], [-2.55, 20], [-2.1, 29], [-1.6, 22], [-1.1, 29], [-0.6, 21], [-0.15, 24]]) {
          const l = len * k, x = 34 + Math.cos(a) * l, y = 44 + Math.sin(a) * l;
          C(34 + Math.cos(a) * 7, 46 + Math.sin(a) * 4, x, y, 3.8 * fade + 0.5, 1, [0, 0.42]);
          E(x, y, 3.4 * fade + 0.3, 3.4 * fade + 0.3, [0, 0.55]);
        }
        E(34, 48, 5 + 17 * k, 2 + 7 * k, [0, 0.4]);
        E(34, 46, 3 + 9 * k, 2 + 4 * k, [0, 0.35]);
        for (const [x, r] of [[-20, 4], [-9, 5], [6, 4.5], [18, 4]]) E(34 + x * k, 51 + 2 * k, r * k + 0.5, r * k * 0.7 + 0.5, [0, 0.35]);
      });
      arc(34, 48, 4 + 13 * k, 1 + 4.5 * k, 3.4, 4.4, 1, 1);
      E(34 - 9 * k, 45.5, 3 * k, 1.2 * k, 1);
      for (const [a, len] of [[-2.1, 29], [-1.1, 29], [-3.0, 24], [-1.6, 22]]) E(34 + Math.cos(a) * len * k - 1, 44 + Math.sin(a) * len * k - 1, fade, fade, 1);
    }
    [[-2.85, 30, 2.8], [-2.35, 31, 2.2], [-1.85, 33, 3], [-1.35, 34, 2], [-0.85, 32, 3], [-0.3, 30, 2.4], [2.75, 27, 2], [0.35, 28, 2.6]].forEach(([a, len, r], i) => {
      const u = Math.min(1, t / 26);
      const d = 8 + (len - 10) * 0.9 * Math.sin(u * Math.PI / 2);
      const x = 34 + Math.cos(a) * d * 0.98, y = 42 + Math.sin(a) * d * 0.78 + u * u * 8;
      const s = r * (t < 30 ? 1 : Math.max(0, 1 - (t - 30) / 14)) * (i % 2 ? 1 : 1.1);
      if (s > 0.6) {
        part(() => E(x, Math.min(y, 61 - s), s, s, [0, 0.5]));
        if (s > 1.8) E(x - 0.9, Math.min(y, 61 - s) - 0.9, 0.7, 0.7, 1);
      }
    });
    if (fade <= 0.05) {
      part(() => E(34, 47, 9, 3.5, [0, 0.35]));
      E(30.5, 46, 2.2, 0.8, 1);
    }
    if (t >= 3 && t < 12) { spark(12, 14, 2); spark(56, 12, 3); }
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
return ink_splash_mono;
},
function(){
const recumbent_bike_mono = (() => {
  // 寝そべり型自転車　1bit 12fps 48コマ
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
  function arc(cx, cy, rx, ry, a0, a1, t, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 1.8));
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n;
      L(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cx + Math.cos(b) * rx, cy + Math.sin(b) * ry, t, w);
    }
  }

  function scene(f) {
    const a = f * Math.PI * 2 / 12;
    const wheel = (x, y, r, rot) => {
      arc(x, y, r - 0.8, r - 0.8, 0, Math.PI * 2, 0, 2.8);
      arc(x, y, r - 2.6, r - 2.6, 0, Math.PI * 2, 0.75, 0.8);
      for (let k = 0; k < 4; k++) {
        const b = rot + k * Math.PI / 4;
        L(x - Math.cos(b) * (r - 3), y - Math.sin(b) * (r - 3), x + Math.cos(b) * (r - 3), y + Math.sin(b) * (r - 3), 0, 0.55);
      }
      part(() => E(x, y, 2, 2, [0.3, 1]), 1);
    };
    part(() => C(9, 46, 6, 7, 0.6, 0.6, 0.9), 1);
    const wave = i => sn(4, -i * 0.45) * 1.8 * i / 17;
    part(() => {
      for (let i = 0; i < 18; i++) {
        const y = 7 + i * 0.27 + wave(i);
        R(7 + i, y, 1.05, 12 - i * 0.55, 0.35);
        R(7 + i, y + 1, 1.05, 1.6, 1);
      }
    });
    const bx = 45, by = 43;
    const pedal = ph => [bx + 8 + Math.cos(a + ph) * 4.5, by - 3 + Math.sin(a + ph) * 4.5];
    const leg = (ph, far) => {
      const p = pedal(ph), hip = [27, 41];
      const kx = (hip[0] + p[0]) / 2 - 1 + Math.cos(a + ph) * 1.5;
      const ky = Math.min(hip[1], p[1]) - 8 + Math.sin(a + ph) * 2.5;
      part(() => C(hip[0], hip[1], kx, ky, 3.4, 2.8, far ? [0, 0.35] : [0.1, 0.7]), 1.6);
      part(() => C(kx, ky, p[0], p[1], 2.6, 2, far ? [0.3, 0.6] : [0.65, 1.15]), 1.6);
      part(() => C(p[0], p[1] + 1, p[0] + 2, p[1] - 1, 2.2, 2.2, far ? 0.2 : [0.05, 0.6]), 1.6);
    };
    leg(Math.PI, true);
    wheel(16, 49, 12, f * Math.PI / 12);
    wheel(52, 53, 8, f * Math.PI / 8);
    for (const [x0, y0, x1, y1, r] of [[16, 49, 26, 48, 1.6], [26, 48, 44, 46, 1.8], [44, 46, 53, 40, 1.7], [44, 46, 52, 53, 1.4], [16, 49, 16, 37, 1.3]]) {
      part(() => C(x0, y0, x1, y1, r, r, [0.55, 1.15]), 1.6);
    }
    part(() => { C(18, 29, 23, 44, 2.8, 3, [0, 0.45]); C(23, 45, 31, 45, 2.6, 2.6, [0, 0.45]); });
    part(() => C(22, 29, 27, 40, 4.8, 4.5, [0.25, 0.85]));
    part(() => E(22, 19, 6.6, 6.6, [0.7, 1.15]));
    part(() => E(21.5, 16, 7.5, 5.5, (x, y) => (y < 18.6 ? (x < 19 && y < 14.5 ? 1 : 0.3) : null)));
    L(26, 18.2, 31.5, 18.4, 0, 1.3);
    E(26, 21, 0.9, 1.2, 0);
    L(25.6, 23.6, 27.4, 23.2, 0, 0.6);
    E(22.6, 23, 1.2, 0.8, 0.5);
    part(() => C(36, 47, 38, 36, 1.3, 1.3, 0.75), 1);
    part(() => C(24, 31, 31, 37, 2.4, 2, [0.25, 0.85]), 1.6);
    part(() => C(31, 37, 37, 36, 1.9, 1.7, [0.65, 1.15]), 1.6);
    part(() => C(37, 35, 41, 34, 1.3, 1.3, 0), 1);
    part(() => E(bx + 8, by - 3, 2.4, 2.4, [0.3, 1]), 1);
    leg(0, false);
    for (let k = 0; k < 3; k++) { const x = 30 - ((f * 2 + k * 9) % 24); if (x > 5) L(x, 60 + k, x + 4, 60 + k, 0, 0.6); }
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
return recumbent_bike_mono;
},
function(){
const button_mash_gauge_mono = (() => {
  // 連打ゲージ　1bit 12fps 48コマ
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
    const hit = f % 6 < 3, t = (f + 30) % N;
    const fill = Math.min(1, t / 36), full = fill >= 1;
    const cx = 34, cy = 37, a0 = Math.PI * 0.75, span = Math.PI * 1.5;
    part(() => R(cx - 27, cy - 27, 54, 54, (x, y) => {
      const d = Math.hypot(x - cx, y - cy);
      if (d > 26.5 || d < 18) return null;
      let a = Math.atan2(y - cy, x - cx) - a0;
      while (a < 0) a += Math.PI * 2;
      if (a > span + 0.04) return null;
      const u = a / span;
      if (Math.abs((u * 8) % 1) < 0.08 && u > 0.05 && u < 0.95) return 0;
      if (d > 24.8 || d < 19.6) return 0.3;
      if (u > fill) return 0.04;
      if (full && f % 4 < 2) return d > 23.2 ? 1 : 0.8;
      const base = [1, 0.8, 0.62, 0.45][Math.min(3, Math.floor(u * 4))];
      return d > 23.2 ? Math.min(1, base + 0.3) : d < 21 ? base - 0.25 : base;
    }));
    part(() => E(cx, cy + 3, 14.5, 13.5, [0.3, 1]));
    const push = hit ? 3 : 0;
    part(() => { E(cx, cy + 2, 11.5, 10.5, 0.15); R(cx - 11.5, cy - 2 + push, 23, 5 - push, 0.15); });
    part(() => E(cx, cy - 2 + push, 11.5, hit ? 9 : 10, [0, 0.9]));
    E(cx - 4, cy - 6 + push, 3.5, 2.2, 1);
    arc(cx, cy - 2 + push, 9, hit ? 6.8 : 7.6, 0.3, 1.5, 1, 0.8);
    if (hit) for (const [x, y, dx, dy] of [[-13, -7, -2.4, -1.4], [13, -7, 2.4, -1.4], [-15, 3, -2.4, 0], [15, 3, 2.4, 0]]) L(cx + x, cy + y, cx + x + dx, cy + y + dy, 0, 1.1);
    const a = a0 + span * fill, x = cx + Math.cos(a) * 22, y = cy + Math.sin(a) * 22;
    spark(x, y, hit ? 4 : 2);
    for (let k = 0; k < 4; k++) {
      const u = ((f + k * 3) % 8) / 8, an = a - 1.2 + k * 0.8;
      const px = x + Math.cos(an) * (3 + u * 5), py = y + Math.sin(an) * (3 + u * 5);
      L(px, py, px - Math.cos(an) * 1.5, py - Math.sin(an) * 1.5, 0, u < 0.5 ? 1.2 : 0.7);
    }
    if (full) { spark(9, 11, f % 8 < 4 ? 3 : 1.2); spark(59, 11, f % 8 < 4 ? 1.2 : 3); }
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
return button_mash_gauge_mono;
},
function(){
const parliament_hall_mono = (() => {
  // 議事堂 1bit 12fps 48コマ
  // 1bit toolkit: tone layers, ordered dither, thick rim lines (design grid 72)
  const S = 156, K = 2.1, O = 2.4, NN = S * S;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const E = -1, B = -2, W = -3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const mk = () => ({ t: new Float32Array(NN).fill(E), x0: S, y0: S, x1: -1, y1: -1 });
  const pool = [mk(), mk(), mk()];
  let depth = 0, cur = pool[0];
  const post = [];
  let CA = 1, SA = 0, XO = 0, YO = 0, XT = 0, YT = 0, SX = 1;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function xf(a, ox, oy, tx, ty, sx) {
    CA = Math.cos(a); SA = Math.sin(a); XO = ox; YO = oy; XT = tx || 0; YT = ty || 0; SX = sx || 1;
  }
  function still() { xf(0, 0, 0); }
  function fwd(x, y) {
    const dx = (x - XO) * SX, dy = y - YO;
    return [XO + XT + dx * CA - dy * SA, YO + YT + dx * SA + dy * CA];
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(E, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  function put(L, x, y, v) {
    L.t[y * S + x] = v;
    if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x;
    if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
  }
  // fn(lx, ly, X, Y) -> tone 0..1, B, W or null
  function shape(x0, y0, x1, y1, fn, clip) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const q = fwd(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]);
    }
    const xa = Math.max(2, Math.floor(O + a * K)), xb = Math.min(S - 3, Math.ceil(O + c * K));
    const ya = Math.max(2, Math.floor(O + b * K)), yb = Math.min(S - 3, Math.ceil(O + d * K));
    const L = cur;
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const dx = (X - O) / K - XO - XT, dy = (Y - O) / K - YO - YT;
        const lx = XO + (dx * CA + dy * SA) / SX, ly = YO - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        if (clip) { const u = L.t[Y * S + X]; if (u === E || u === B) continue; }
        const v = fn(lx, ly, X, Y);
        if (v !== null) put(L, X, Y, v);
      }
    }
  }
  // flat when hi is omitted, otherwise lit like a ball from the upper left
  function ell(cx, cy, rx, ry, lo, hi, clip) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (hi === undefined || hi === null) return lo;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return lo + (hi - lo) * clamp((v + 0.45) / 1.35, 0, 1);
    }, clip);
  }
  // rounded box; numeric tones get a lit top/left edge and a shaded bottom/right edge
  function box(x, y, w, h, t, r, clip) {
    r = r || 0;
    const x1 = x + w, y1 = y + h;
    shape(x, y, x1, y1, (lx, ly) => {
      const qx = Math.max(x + r - lx, lx - (x1 - r), 0), qy = Math.max(y + r - ly, ly - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.2) return null;
      if (t < 0) return t;
      if (y1 - ly < 2 || x1 - lx < 2) return clamp(t - 0.3, 0, 1);
      if (ly - y < 1.8 || lx - x < 1.8) return clamp(t + 0.3, 0, 1);
      return t;
    }, clip);
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, t, clip) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys),
      (x, y, X, Y) => (inPoly(p, x, y) ? (typeof t === "function" ? t(x, y, X, Y) : t) : null), clip);
  }
  // round-capped stroke with varying radius (design units); numeric tones are shaded across
  function tube(x0, y0, x1, y1, r0, r1, t, clip) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const u = clamp(((x - x0) * ax + (y - y0) * ay) / L2, 0, 1);
      const dx = x - x0 - u * ax, dy = y - y0 - u * ay, r = r0 + (r1 - r0) * u;
      if (dx * dx + dy * dy > r * r + 0.1) return null;
      if (t < 0) return t;
      return clamp(t - (dx * 0.6 + dy * 0.8) / (r + 0.01) * 0.3, 0, 1);
    }, clip);
  }
  function path(p, r0, r1, t, clip) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) tube(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, t, clip);
  }
  function stamp(L, X, Y, w, v) {
    const s = X - (w >> 1), u = Y - (w >> 1);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const x = s + i, y = u + j;
      if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) put(L, x, y, v);
    }
  }
  function stroke(L, a, b, w, v) {
    const X0 = O + a[0] * K, Y0 = O + a[1] * K, X1 = O + b[0] * K, Y1 = O + b[1] * K;
    const n = Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))) || 1;
    for (let i = 0; i <= n; i++) stamp(L, Math.round(X0 + (X1 - X0) * i / n), Math.round(Y0 + (Y1 - Y0) * i / n), w, v);
  }
  // thin line, width in device pixels
  function line(x0, y0, x1, y1, v, w) { stroke(cur, fwd(x0, y0), fwd(x1, y1), w || 2, v); }
  function dot(x, y, v, w) { const q = fwd(x, y); stamp(cur, Math.round(O + q[0] * K), Math.round(O + q[1] * K), w || 2, v); }
  // separate object: black rim inside and a hairline around it on what lies below
  function part(draw, rim) {
    rim = rim === undefined ? 2 : rim;
    const base = cur;
    const L = pool[++depth] || (pool[depth] = mk());
    cur = L;
    draw();
    cur = base;
    depth--;
    const t = L.t, edge = [], out = [];
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (t[i] === E) continue;
        const l = t[i - 1] === E, r = t[i + 1] === E, u = t[i - S] === E, d = t[i + S] === E;
        if (!(l || r || u || d)) continue;
        edge.push(i);
        if (l) out.push(i - 1); if (r) out.push(i + 1); if (u) out.push(i - S); if (d) out.push(i + S);
      }
    }
    if (rim) for (const i of edge) {
      t[i] = B;
      if (rim > 1) for (const j of [i - 1, i + 1, i - S, i + S]) if (t[j] !== E) t[j] = B;
    }
    if (rim) for (const i of out) if (base.t[i] !== E) base.t[i] = B;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const v = t[y * S + x];
        if (v !== E) put(base, x, y, v);
      }
    }
    wipe(L);
  }
  // overlays drawn after outlining: white marks with a black border (read on any backdrop)
  function mark(X, Y, v) { if (X >= 1 && Y >= 1 && X <= S - 2 && Y <= S - 2) px[Y * S + X] = v; }
  function fxPts(pts, w) {
    post.push(() => {
      const q = pts.map(p => [Math.round(O + p[0] * K), Math.round(O + p[1] * K)]);
      for (const pass of [0, 1]) {
        for (const p of q) {
          const r = pass ? 0 : 1;
          for (let j = -r; j < w + r; j++) for (let i = -r; i < w + r; i++) mark(p[0] + i, p[1] + j, pass ? WHITE : BLACK);
        }
      }
    });
  }
  function fxLine(x0, y0, x1, y1, w) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * K) || 1, pts = [];
    for (let i = 0; i <= n; i++) pts.push([x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n]);
    fxPts(pts, w || 2);
  }
  function arc(x, y, r, a0, a1, w) {
    const n = Math.ceil(Math.abs(a1 - a0) * r * K) + 1, pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
    }
    fxPts(pts, w || 2);
  }
  function spark(x, y, r) {
    if (r < 1) return;
    post.push(() => {
      const X = Math.round(O + x * K), Y = Math.round(O + y * K), n = r * 2 + 1;
      for (let i = -n; i <= n; i++) {
        mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK); mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
      }
      mark(X - n - 1, Y, BLACK); mark(X + n + 1, Y, BLACK); mark(X, Y - n - 1, BLACK); mark(X, Y + n + 1, BLACK);
      for (let i = -n; i <= n; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
      mark(X - 1, Y - 1, WHITE); mark(X + 1, Y + 1, WHITE); mark(X + 1, Y - 1, WHITE); mark(X - 1, Y + 1, WHITE);
    });
  }
  function steam(x, y, f, rise, phase) {
    const t = ((f + phase) % 24) / 24;
    const yy = y - t * rise, xx = x + Math.sin(t * 6.28) * 2.4, r = 1.8 + Math.sin(t * 3.14) * 1.8;
    part(() => {
      ell(xx, yy, r, r, 0.8, 1);
      if (t < 0.75) ell(xx + 2, yy + 3, r * 0.6, r * 0.6, 0.8, 1);
    }, 1);
  }
  function begin() {
    wipe(pool[0]); cur = pool[0]; depth = 0; post.length = 0; still();
  }
  function flush() {
    const t = pool[0].t;
    px.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, v = t[i];
        if (v === E) {
          if (t[i - 1] !== E || t[i + 1] !== E || t[i - S] !== E || t[i + S] !== E) px[i] = BLACK;
        } else if (v === B) px[i] = BLACK;
        else if (v === W) px[i] = WHITE;
        else px[i] = v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? WHITE : BLACK;
      }
    }
    for (const draw of post) draw();
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f, ph) {
    // 基壇の階段
    part(() => { box(9, 57, 54, 5, 0.75); });
    part(() => { box(5, 61, 62, 5, 0.62); for (let x = 12; x < 66; x += 7) line(x, 62, x, 65, B, 1); });
    // 左右の翼棟
    for (const x of [7, 46]) {
      part(() => {
        box(x, 39, 19, 19, 0.85);
        box(x + 2, 43, 15, 13, 0.15);
        for (let k = 0; k < 4; k++) {
          box(x + 2.2 + k * 4, 43, 2.6, 14, W);
          line(x + 4.2 + k * 4, 44, x + 4.2 + k * 4, 56, 0.5, 2);
        }
        box(x - 1, 34.5, 21, 6, 0.75);
        for (let k = 0; k < 5; k++) {
          const lit = (Math.floor(f / 4) + k) % 5 === 0;
          box(x + 1.4 + k * 3.8, 36, 2.6, 3, lit ? W : B);
        }
      });
    }
    // 中央の塔（階段状）
    part(() => {
      box(27, 25, 18, 13, 0.85);
      box(25, 23, 22, 3.5, 0.6);
      for (let k = 0; k < 3; k++) {
        const lit = (Math.floor(f / 6) + k) % 3 === 0;
        box(30 + k * 4.6, 28, 3, 6.5, lit ? W : B);
        line(31.5 + k * 4.6, 28, 31.5 + k * 4.6, 34, lit ? B : W, 1);
      }
    });
    part(() => {
      box(30, 17, 12, 7, 0.9);
      box(29, 15, 14, 3, 0.6);
      box(34, 18.5, 4, 4, f % 16 < 8 ? W : B);
    });
    part(() => { poly([[31, 15.5], [36, 9], [41, 15.5]], x => (x < 36 ? 0.55 : 0.2)); });
    // 旗
    part(() => { box(35.6, 3.5, 1.8, 7, W); }, 1);
    part(() => {
      for (let i = 0; i < 13; i++) {
        const dy = Math.sin(ph * 4 - i * 0.6) * Math.min(1.4, i * 0.3);
        box(37.5 + i, 3.5 + dy, 1.6, 7, i % 6 < 3 ? 0.55 : 0.3);
      }
    });
    // 正面の列柱と破風
    part(() => {
      box(22, 41, 28, 17, 0.55);
      box(32.5, 46.5, 8, 11.5, 0.2, 3.5);
      line(36.5, 49, 36.5, 57, B, 2); dot(34.8, 52.5, W); dot(38.2, 52.5, W);
    });
    for (const x of [23.5, 28, 41.5, 46]) {
      part(() => { box(x, 41.5, 3.4, 16, 0.95); line(x + 2.2, 43, x + 2.2, 56, 0.55, 2); }, 1);
    }
    part(() => { box(21, 37.5, 30, 4.5, 0.9); for (let x = 23; x < 50; x += 3) dot(x, 40, B, 2); });
    part(() => {
      poly([[19, 38], [36, 28.5], [53, 38]], 0.95);
      poly([[25.5, 36], [36, 31], [46.5, 36]], 0.5);
      ell(36, 34.5, 2.4, 2.4, W); dot(36, 34.5, B);
    });
    spark(f < 24 ? 12 : 59, 34, f % 24 < 6 ? (f % 24 < 3 ? 1 : 2) : 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    begin();
    scene(f, f * Math.PI / 24);
    return flush();
  };
})();
return parliament_hall_mono;
},
function(){
const frost_flower_mono = (() => {
  // フロストフラワー 1bit 12fps 48コマ
  // 1bit toolkit: tone layers, ordered dither, thick rim lines (design grid 72)
  const S = 156, K = 2.1, O = 2.4, NN = S * S;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const E = -1, B = -2, W = -3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const mk = () => ({ t: new Float32Array(NN).fill(E), x0: S, y0: S, x1: -1, y1: -1 });
  const pool = [mk(), mk(), mk()];
  let depth = 0, cur = pool[0];
  const post = [];
  let CA = 1, SA = 0, XO = 0, YO = 0, XT = 0, YT = 0, SX = 1;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function xf(a, ox, oy, tx, ty, sx) {
    CA = Math.cos(a); SA = Math.sin(a); XO = ox; YO = oy; XT = tx || 0; YT = ty || 0; SX = sx || 1;
  }
  function still() { xf(0, 0, 0); }
  function fwd(x, y) {
    const dx = (x - XO) * SX, dy = y - YO;
    return [XO + XT + dx * CA - dy * SA, YO + YT + dx * SA + dy * CA];
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(E, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  function put(L, x, y, v) {
    L.t[y * S + x] = v;
    if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x;
    if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
  }
  // fn(lx, ly, X, Y) -> tone 0..1, B, W or null
  function shape(x0, y0, x1, y1, fn, clip) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const q = fwd(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]);
    }
    const xa = Math.max(2, Math.floor(O + a * K)), xb = Math.min(S - 3, Math.ceil(O + c * K));
    const ya = Math.max(2, Math.floor(O + b * K)), yb = Math.min(S - 3, Math.ceil(O + d * K));
    const L = cur;
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const dx = (X - O) / K - XO - XT, dy = (Y - O) / K - YO - YT;
        const lx = XO + (dx * CA + dy * SA) / SX, ly = YO - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        if (clip) { const u = L.t[Y * S + X]; if (u === E || u === B) continue; }
        const v = fn(lx, ly, X, Y);
        if (v !== null) put(L, X, Y, v);
      }
    }
  }
  // flat when hi is omitted, otherwise lit like a ball from the upper left
  function ell(cx, cy, rx, ry, lo, hi, clip) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (hi === undefined || hi === null) return lo;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return lo + (hi - lo) * clamp((v + 0.45) / 1.35, 0, 1);
    }, clip);
  }
  // rounded box; numeric tones get a lit top/left edge and a shaded bottom/right edge
  function box(x, y, w, h, t, r, clip) {
    r = r || 0;
    const x1 = x + w, y1 = y + h;
    shape(x, y, x1, y1, (lx, ly) => {
      const qx = Math.max(x + r - lx, lx - (x1 - r), 0), qy = Math.max(y + r - ly, ly - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.2) return null;
      if (t < 0) return t;
      if (y1 - ly < 2 || x1 - lx < 2) return clamp(t - 0.3, 0, 1);
      if (ly - y < 1.8 || lx - x < 1.8) return clamp(t + 0.3, 0, 1);
      return t;
    }, clip);
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, t, clip) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys),
      (x, y, X, Y) => (inPoly(p, x, y) ? (typeof t === "function" ? t(x, y, X, Y) : t) : null), clip);
  }
  // round-capped stroke with varying radius (design units); numeric tones are shaded across
  function tube(x0, y0, x1, y1, r0, r1, t, clip) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const u = clamp(((x - x0) * ax + (y - y0) * ay) / L2, 0, 1);
      const dx = x - x0 - u * ax, dy = y - y0 - u * ay, r = r0 + (r1 - r0) * u;
      if (dx * dx + dy * dy > r * r + 0.1) return null;
      if (t < 0) return t;
      return clamp(t - (dx * 0.6 + dy * 0.8) / (r + 0.01) * 0.3, 0, 1);
    }, clip);
  }
  function path(p, r0, r1, t, clip) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) tube(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, t, clip);
  }
  function stamp(L, X, Y, w, v) {
    const s = X - (w >> 1), u = Y - (w >> 1);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const x = s + i, y = u + j;
      if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) put(L, x, y, v);
    }
  }
  function stroke(L, a, b, w, v) {
    const X0 = O + a[0] * K, Y0 = O + a[1] * K, X1 = O + b[0] * K, Y1 = O + b[1] * K;
    const n = Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))) || 1;
    for (let i = 0; i <= n; i++) stamp(L, Math.round(X0 + (X1 - X0) * i / n), Math.round(Y0 + (Y1 - Y0) * i / n), w, v);
  }
  // thin line, width in device pixels
  function line(x0, y0, x1, y1, v, w) { stroke(cur, fwd(x0, y0), fwd(x1, y1), w || 2, v); }
  function dot(x, y, v, w) { const q = fwd(x, y); stamp(cur, Math.round(O + q[0] * K), Math.round(O + q[1] * K), w || 2, v); }
  // separate object: black rim inside and a hairline around it on what lies below
  function part(draw, rim) {
    rim = rim === undefined ? 2 : rim;
    const base = cur;
    const L = pool[++depth] || (pool[depth] = mk());
    cur = L;
    draw();
    cur = base;
    depth--;
    const t = L.t, edge = [], out = [];
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (t[i] === E) continue;
        const l = t[i - 1] === E, r = t[i + 1] === E, u = t[i - S] === E, d = t[i + S] === E;
        if (!(l || r || u || d)) continue;
        edge.push(i);
        if (l) out.push(i - 1); if (r) out.push(i + 1); if (u) out.push(i - S); if (d) out.push(i + S);
      }
    }
    if (rim) for (const i of edge) {
      t[i] = B;
      if (rim > 1) for (const j of [i - 1, i + 1, i - S, i + S]) if (t[j] !== E) t[j] = B;
    }
    if (rim) for (const i of out) if (base.t[i] !== E) base.t[i] = B;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const v = t[y * S + x];
        if (v !== E) put(base, x, y, v);
      }
    }
    wipe(L);
  }
  // overlays drawn after outlining: white marks with a black border (read on any backdrop)
  function mark(X, Y, v) { if (X >= 1 && Y >= 1 && X <= S - 2 && Y <= S - 2) px[Y * S + X] = v; }
  function fxPts(pts, w) {
    post.push(() => {
      const q = pts.map(p => [Math.round(O + p[0] * K), Math.round(O + p[1] * K)]);
      for (const pass of [0, 1]) {
        for (const p of q) {
          const r = pass ? 0 : 1;
          for (let j = -r; j < w + r; j++) for (let i = -r; i < w + r; i++) mark(p[0] + i, p[1] + j, pass ? WHITE : BLACK);
        }
      }
    });
  }
  function fxLine(x0, y0, x1, y1, w) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * K) || 1, pts = [];
    for (let i = 0; i <= n; i++) pts.push([x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n]);
    fxPts(pts, w || 2);
  }
  function arc(x, y, r, a0, a1, w) {
    const n = Math.ceil(Math.abs(a1 - a0) * r * K) + 1, pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
    }
    fxPts(pts, w || 2);
  }
  function spark(x, y, r) {
    if (r < 1) return;
    post.push(() => {
      const X = Math.round(O + x * K), Y = Math.round(O + y * K), n = r * 2 + 1;
      for (let i = -n; i <= n; i++) {
        mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK); mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
      }
      mark(X - n - 1, Y, BLACK); mark(X + n + 1, Y, BLACK); mark(X, Y - n - 1, BLACK); mark(X, Y + n + 1, BLACK);
      for (let i = -n; i <= n; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
      mark(X - 1, Y - 1, WHITE); mark(X + 1, Y + 1, WHITE); mark(X + 1, Y - 1, WHITE); mark(X - 1, Y + 1, WHITE);
    });
  }
  function steam(x, y, f, rise, phase) {
    const t = ((f + phase) % 24) / 24;
    const yy = y - t * rise, xx = x + Math.sin(t * 6.28) * 2.4, r = 1.8 + Math.sin(t * 3.14) * 1.8;
    part(() => {
      ell(xx, yy, r, r, 0.8, 1);
      if (t < 0.75) ell(xx + 2, yy + 3, r * 0.6, r * 0.6, 0.8, 1);
    }, 1);
  }
  function begin() {
    wipe(pool[0]); cur = pool[0]; depth = 0; post.length = 0; still();
  }
  function flush() {
    const t = pool[0].t;
    px.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, v = t[i];
        if (v === E) {
          if (t[i - 1] !== E || t[i + 1] !== E || t[i - S] !== E || t[i + S] !== E) px[i] = BLACK;
        } else if (v === B) px[i] = BLACK;
        else if (v === W) px[i] = WHITE;
        else px[i] = v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? WHITE : BLACK;
      }
    }
    for (const draw of post) draw();
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f, ph) {
    // 薄い氷の面
    part(() => { ell(36, 59, 31, 8.5, 0.15, 0.5); });
    part(() => {
      ell(36, 57, 28, 6, 0.55, 0.9);
      line(15, 57, 25, 54, W, 2); line(45, 60, 56, 57.5, W, 2); line(23, 60, 31, 61.5, W, 1);
      line(48, 53.5, 55, 54.5, B, 1); line(17, 59, 21, 60, B, 1);
    });
    const grow = 0.92 + 0.08 * Math.sin(ph);
    const tips = [[-27, -13], [27, -13], [-21, -32], [21, -32], [0, -44], [-11, -20], [12, -22]];
    tips.forEach((t, n) => {
      const bx = 36, by = 53;
      const ex = bx + t[0] * grow, ey = by + t[1] * grow;
      const mx = bx + t[0] * 0.45, my = by + t[1] * 0.62;
      const pt = u => [(1 - u) * (1 - u) * bx + 2 * u * (1 - u) * mx + u * u * ex, (1 - u) * (1 - u) * by + 2 * u * (1 - u) * my + u * u * ey];
      const shade = n < 5 ? 0.82 : 0.95;
      part(() => {
        for (let k = 2; k <= 7; k++) {
          const u = k / 8, a = pt(u), b = pt(u + 0.05);
          const dir = Math.atan2(b[1] - a[1], b[0] - a[0]);
          const len = (1 - u) * 7.5 + 2.4;
          for (const s of [-1, 1]) {
            const q = dir + s * 0.95;
            tube(a[0], a[1], a[0] + Math.cos(q) * len, a[1] + Math.sin(q) * len, 1.4, 0.7, shade);
          }
        }
        for (let k = 0; k < 8; k++) {
          const a = pt(k / 8), b = pt((k + 1) / 8);
          tube(a[0], a[1], b[0], b[1], 2.3 - k * 0.17, 2.1 - k * 0.17, shade);
        }
        line(mx * 0.6 + bx * 0.4, my * 0.6 + by * 0.4, ex, ey, W, 1);
      }, 1);
    });
    part(() => {
      ell(36, 52, 7.5, 5.4, 0.3, 1);
      line(31, 52, 36, 56, B, 1); line(36, 56, 41, 52, B, 1);
    });
    part(() => { ell(36, 49.5, 3.4, 3.4, 0.25, 0.8); dot(35, 48.5, W, 3); });
    // 朝日のきらめき
    tips.slice(0, 5).forEach((t, n) => {
      const s = (f + n * 9) % 24;
      if (s < 12) spark(36 + t[0] * grow, 53 + t[1] * grow, s > 3 && s < 9 ? 2 : 1);
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    begin();
    scene(f, f * Math.PI / 24);
    return flush();
  };
})();
return frost_flower_mono;
},
function(){
const bola_weapon_mono = (() => {
  // 三つ球の投げ縄 1bit 12fps 48コマ
  // 1bit toolkit: tone layers, ordered dither, thick rim lines (design grid 72)
  const S = 156, K = 2.1, O = 2.4, NN = S * S;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const E = -1, B = -2, W = -3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const mk = () => ({ t: new Float32Array(NN).fill(E), x0: S, y0: S, x1: -1, y1: -1 });
  const pool = [mk(), mk(), mk()];
  let depth = 0, cur = pool[0];
  const post = [];
  let CA = 1, SA = 0, XO = 0, YO = 0, XT = 0, YT = 0, SX = 1;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function xf(a, ox, oy, tx, ty, sx) {
    CA = Math.cos(a); SA = Math.sin(a); XO = ox; YO = oy; XT = tx || 0; YT = ty || 0; SX = sx || 1;
  }
  function still() { xf(0, 0, 0); }
  function fwd(x, y) {
    const dx = (x - XO) * SX, dy = y - YO;
    return [XO + XT + dx * CA - dy * SA, YO + YT + dx * SA + dy * CA];
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(E, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  function put(L, x, y, v) {
    L.t[y * S + x] = v;
    if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x;
    if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
  }
  // fn(lx, ly, X, Y) -> tone 0..1, B, W or null
  function shape(x0, y0, x1, y1, fn, clip) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const q = fwd(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]);
    }
    const xa = Math.max(2, Math.floor(O + a * K)), xb = Math.min(S - 3, Math.ceil(O + c * K));
    const ya = Math.max(2, Math.floor(O + b * K)), yb = Math.min(S - 3, Math.ceil(O + d * K));
    const L = cur;
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const dx = (X - O) / K - XO - XT, dy = (Y - O) / K - YO - YT;
        const lx = XO + (dx * CA + dy * SA) / SX, ly = YO - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        if (clip) { const u = L.t[Y * S + X]; if (u === E || u === B) continue; }
        const v = fn(lx, ly, X, Y);
        if (v !== null) put(L, X, Y, v);
      }
    }
  }
  // flat when hi is omitted, otherwise lit like a ball from the upper left
  function ell(cx, cy, rx, ry, lo, hi, clip) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (hi === undefined || hi === null) return lo;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return lo + (hi - lo) * clamp((v + 0.45) / 1.35, 0, 1);
    }, clip);
  }
  // rounded box; numeric tones get a lit top/left edge and a shaded bottom/right edge
  function box(x, y, w, h, t, r, clip) {
    r = r || 0;
    const x1 = x + w, y1 = y + h;
    shape(x, y, x1, y1, (lx, ly) => {
      const qx = Math.max(x + r - lx, lx - (x1 - r), 0), qy = Math.max(y + r - ly, ly - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.2) return null;
      if (t < 0) return t;
      if (y1 - ly < 2 || x1 - lx < 2) return clamp(t - 0.3, 0, 1);
      if (ly - y < 1.8 || lx - x < 1.8) return clamp(t + 0.3, 0, 1);
      return t;
    }, clip);
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, t, clip) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys),
      (x, y, X, Y) => (inPoly(p, x, y) ? (typeof t === "function" ? t(x, y, X, Y) : t) : null), clip);
  }
  // round-capped stroke with varying radius (design units); numeric tones are shaded across
  function tube(x0, y0, x1, y1, r0, r1, t, clip) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const u = clamp(((x - x0) * ax + (y - y0) * ay) / L2, 0, 1);
      const dx = x - x0 - u * ax, dy = y - y0 - u * ay, r = r0 + (r1 - r0) * u;
      if (dx * dx + dy * dy > r * r + 0.1) return null;
      if (t < 0) return t;
      return clamp(t - (dx * 0.6 + dy * 0.8) / (r + 0.01) * 0.3, 0, 1);
    }, clip);
  }
  function path(p, r0, r1, t, clip) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) tube(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, t, clip);
  }
  function stamp(L, X, Y, w, v) {
    const s = X - (w >> 1), u = Y - (w >> 1);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const x = s + i, y = u + j;
      if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) put(L, x, y, v);
    }
  }
  function stroke(L, a, b, w, v) {
    const X0 = O + a[0] * K, Y0 = O + a[1] * K, X1 = O + b[0] * K, Y1 = O + b[1] * K;
    const n = Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))) || 1;
    for (let i = 0; i <= n; i++) stamp(L, Math.round(X0 + (X1 - X0) * i / n), Math.round(Y0 + (Y1 - Y0) * i / n), w, v);
  }
  // thin line, width in device pixels
  function line(x0, y0, x1, y1, v, w) { stroke(cur, fwd(x0, y0), fwd(x1, y1), w || 2, v); }
  function dot(x, y, v, w) { const q = fwd(x, y); stamp(cur, Math.round(O + q[0] * K), Math.round(O + q[1] * K), w || 2, v); }
  // separate object: black rim inside and a hairline around it on what lies below
  function part(draw, rim) {
    rim = rim === undefined ? 2 : rim;
    const base = cur;
    const L = pool[++depth] || (pool[depth] = mk());
    cur = L;
    draw();
    cur = base;
    depth--;
    const t = L.t, edge = [], out = [];
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (t[i] === E) continue;
        const l = t[i - 1] === E, r = t[i + 1] === E, u = t[i - S] === E, d = t[i + S] === E;
        if (!(l || r || u || d)) continue;
        edge.push(i);
        if (l) out.push(i - 1); if (r) out.push(i + 1); if (u) out.push(i - S); if (d) out.push(i + S);
      }
    }
    if (rim) for (const i of edge) {
      t[i] = B;
      if (rim > 1) for (const j of [i - 1, i + 1, i - S, i + S]) if (t[j] !== E) t[j] = B;
    }
    if (rim) for (const i of out) if (base.t[i] !== E) base.t[i] = B;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const v = t[y * S + x];
        if (v !== E) put(base, x, y, v);
      }
    }
    wipe(L);
  }
  // overlays drawn after outlining: white marks with a black border (read on any backdrop)
  function mark(X, Y, v) { if (X >= 1 && Y >= 1 && X <= S - 2 && Y <= S - 2) px[Y * S + X] = v; }
  function fxPts(pts, w) {
    post.push(() => {
      const q = pts.map(p => [Math.round(O + p[0] * K), Math.round(O + p[1] * K)]);
      for (const pass of [0, 1]) {
        for (const p of q) {
          const r = pass ? 0 : 1;
          for (let j = -r; j < w + r; j++) for (let i = -r; i < w + r; i++) mark(p[0] + i, p[1] + j, pass ? WHITE : BLACK);
        }
      }
    });
  }
  function fxLine(x0, y0, x1, y1, w) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * K) || 1, pts = [];
    for (let i = 0; i <= n; i++) pts.push([x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n]);
    fxPts(pts, w || 2);
  }
  function arc(x, y, r, a0, a1, w) {
    const n = Math.ceil(Math.abs(a1 - a0) * r * K) + 1, pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
    }
    fxPts(pts, w || 2);
  }
  function spark(x, y, r) {
    if (r < 1) return;
    post.push(() => {
      const X = Math.round(O + x * K), Y = Math.round(O + y * K), n = r * 2 + 1;
      for (let i = -n; i <= n; i++) {
        mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK); mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
      }
      mark(X - n - 1, Y, BLACK); mark(X + n + 1, Y, BLACK); mark(X, Y - n - 1, BLACK); mark(X, Y + n + 1, BLACK);
      for (let i = -n; i <= n; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
      mark(X - 1, Y - 1, WHITE); mark(X + 1, Y + 1, WHITE); mark(X + 1, Y - 1, WHITE); mark(X - 1, Y + 1, WHITE);
    });
  }
  function steam(x, y, f, rise, phase) {
    const t = ((f + phase) % 24) / 24;
    const yy = y - t * rise, xx = x + Math.sin(t * 6.28) * 2.4, r = 1.8 + Math.sin(t * 3.14) * 1.8;
    part(() => {
      ell(xx, yy, r, r, 0.8, 1);
      if (t < 0.75) ell(xx + 2, yy + 3, r * 0.6, r * 0.6, 0.8, 1);
    }, 1);
  }
  function begin() {
    wipe(pool[0]); cur = pool[0]; depth = 0; post.length = 0; still();
  }
  function flush() {
    const t = pool[0].t;
    px.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, v = t[i];
        if (v === E) {
          if (t[i - 1] !== E || t[i + 1] !== E || t[i - S] !== E || t[i + S] !== E) px[i] = BLACK;
        } else if (v === B) px[i] = BLACK;
        else if (v === W) px[i] = WHITE;
        else px[i] = v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? WHITE : BLACK;
      }
    }
    for (const draw of post) draw();
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f, ph) {
    const spin = f * Math.PI / 8;
    const balls = [0, 1, 2].map(k => {
      const a = spin + k * Math.PI * 2 / 3;
      return { a, x: 36 + Math.cos(a) * 21.5, y: 36 + Math.sin(a) * 20 };
    });
    for (const b of balls) {
      const p = [];
      for (let i = 0; i <= 8; i++) {
        const u = i / 8, a = b.a - Math.sin(u * Math.PI) * 0.45;
        p.push([36 + Math.cos(a) * 21.5 * u, 36 + Math.sin(a) * 20 * u]);
      }
      part(() => {
        path(p, 1.7, 1.7, 0.75);
        for (let i = 1; i < 8; i++) line(p[i][0] - 1, p[i][1] - 1, p[i][0] + 1, p[i][1] + 1, B, 1);
      }, 1);
    }
    part(() => {
      ell(36, 36, 5.2, 5.2, 0.1, 0.75);
      line(32.5, 33, 39.5, 39, W, 2); line(32.5, 39, 39.5, 33, W, 2);
    });
    for (const b of balls) {
      const c = Math.cos(b.a), s = Math.sin(b.a);
      part(() => {
        ell(b.x, b.y, 8.6, 8.6, 0.02, 0.85);
        // 革の縫い目
        for (let i = -6; i <= 6; i += 2) {
          const w = Math.cos(i / 8) * 3 - 3;
          const x = b.x - s * i + c * w, y = b.y + c * i + s * w;
          line(x - c, y - s, x + c, y + s, W, 1);
          dot(x - s, y + c, B);
        }
      });
      part(() => { ell(b.x - c * 7.4, b.y - s * 7.4, 2.8, 2.8, 0.4, 1); }, 1);
      dot(b.x - 3.4, b.y - 3.8, W, 4); dot(b.x - 1.8, b.y - 5, W, 2);
      // 風切りの筋
      const at = i => b.a - 0.5 - i * 0.06;
      arc(36, 36, 28.5, at(10), at(0), 2);
      arc(36, 36, 24, at(6), at(1), 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    begin();
    scene(f, f * Math.PI / 24);
    return flush();
  };
})();
return bola_weapon_mono;
},
function(){
const shoe_shine_kit_mono = (() => {
  // 靴磨きセット 1bit 12fps 48コマ
  // 1bit toolkit: tone layers, ordered dither, thick rim lines (design grid 72)
  const S = 156, K = 2.1, O = 2.4, NN = S * S;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const E = -1, B = -2, W = -3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const mk = () => ({ t: new Float32Array(NN).fill(E), x0: S, y0: S, x1: -1, y1: -1 });
  const pool = [mk(), mk(), mk()];
  let depth = 0, cur = pool[0];
  const post = [];
  let CA = 1, SA = 0, XO = 0, YO = 0, XT = 0, YT = 0, SX = 1;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function xf(a, ox, oy, tx, ty, sx) {
    CA = Math.cos(a); SA = Math.sin(a); XO = ox; YO = oy; XT = tx || 0; YT = ty || 0; SX = sx || 1;
  }
  function still() { xf(0, 0, 0); }
  function fwd(x, y) {
    const dx = (x - XO) * SX, dy = y - YO;
    return [XO + XT + dx * CA - dy * SA, YO + YT + dx * SA + dy * CA];
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(E, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  function put(L, x, y, v) {
    L.t[y * S + x] = v;
    if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x;
    if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
  }
  // fn(lx, ly, X, Y) -> tone 0..1, B, W or null
  function shape(x0, y0, x1, y1, fn, clip) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const q = fwd(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]);
    }
    const xa = Math.max(2, Math.floor(O + a * K)), xb = Math.min(S - 3, Math.ceil(O + c * K));
    const ya = Math.max(2, Math.floor(O + b * K)), yb = Math.min(S - 3, Math.ceil(O + d * K));
    const L = cur;
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const dx = (X - O) / K - XO - XT, dy = (Y - O) / K - YO - YT;
        const lx = XO + (dx * CA + dy * SA) / SX, ly = YO - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        if (clip) { const u = L.t[Y * S + X]; if (u === E || u === B) continue; }
        const v = fn(lx, ly, X, Y);
        if (v !== null) put(L, X, Y, v);
      }
    }
  }
  // flat when hi is omitted, otherwise lit like a ball from the upper left
  function ell(cx, cy, rx, ry, lo, hi, clip) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (hi === undefined || hi === null) return lo;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return lo + (hi - lo) * clamp((v + 0.45) / 1.35, 0, 1);
    }, clip);
  }
  // rounded box; numeric tones get a lit top/left edge and a shaded bottom/right edge
  function box(x, y, w, h, t, r, clip) {
    r = r || 0;
    const x1 = x + w, y1 = y + h;
    shape(x, y, x1, y1, (lx, ly) => {
      const qx = Math.max(x + r - lx, lx - (x1 - r), 0), qy = Math.max(y + r - ly, ly - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.2) return null;
      if (t < 0) return t;
      if (y1 - ly < 2 || x1 - lx < 2) return clamp(t - 0.3, 0, 1);
      if (ly - y < 1.8 || lx - x < 1.8) return clamp(t + 0.3, 0, 1);
      return t;
    }, clip);
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, t, clip) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys),
      (x, y, X, Y) => (inPoly(p, x, y) ? (typeof t === "function" ? t(x, y, X, Y) : t) : null), clip);
  }
  // round-capped stroke with varying radius (design units); numeric tones are shaded across
  function tube(x0, y0, x1, y1, r0, r1, t, clip) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const u = clamp(((x - x0) * ax + (y - y0) * ay) / L2, 0, 1);
      const dx = x - x0 - u * ax, dy = y - y0 - u * ay, r = r0 + (r1 - r0) * u;
      if (dx * dx + dy * dy > r * r + 0.1) return null;
      if (t < 0) return t;
      return clamp(t - (dx * 0.6 + dy * 0.8) / (r + 0.01) * 0.3, 0, 1);
    }, clip);
  }
  function path(p, r0, r1, t, clip) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) tube(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, t, clip);
  }
  function stamp(L, X, Y, w, v) {
    const s = X - (w >> 1), u = Y - (w >> 1);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const x = s + i, y = u + j;
      if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) put(L, x, y, v);
    }
  }
  function stroke(L, a, b, w, v) {
    const X0 = O + a[0] * K, Y0 = O + a[1] * K, X1 = O + b[0] * K, Y1 = O + b[1] * K;
    const n = Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))) || 1;
    for (let i = 0; i <= n; i++) stamp(L, Math.round(X0 + (X1 - X0) * i / n), Math.round(Y0 + (Y1 - Y0) * i / n), w, v);
  }
  // thin line, width in device pixels
  function line(x0, y0, x1, y1, v, w) { stroke(cur, fwd(x0, y0), fwd(x1, y1), w || 2, v); }
  function dot(x, y, v, w) { const q = fwd(x, y); stamp(cur, Math.round(O + q[0] * K), Math.round(O + q[1] * K), w || 2, v); }
  // separate object: black rim inside and a hairline around it on what lies below
  function part(draw, rim) {
    rim = rim === undefined ? 2 : rim;
    const base = cur;
    const L = pool[++depth] || (pool[depth] = mk());
    cur = L;
    draw();
    cur = base;
    depth--;
    const t = L.t, edge = [], out = [];
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (t[i] === E) continue;
        const l = t[i - 1] === E, r = t[i + 1] === E, u = t[i - S] === E, d = t[i + S] === E;
        if (!(l || r || u || d)) continue;
        edge.push(i);
        if (l) out.push(i - 1); if (r) out.push(i + 1); if (u) out.push(i - S); if (d) out.push(i + S);
      }
    }
    if (rim) for (const i of edge) {
      t[i] = B;
      if (rim > 1) for (const j of [i - 1, i + 1, i - S, i + S]) if (t[j] !== E) t[j] = B;
    }
    if (rim) for (const i of out) if (base.t[i] !== E) base.t[i] = B;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const v = t[y * S + x];
        if (v !== E) put(base, x, y, v);
      }
    }
    wipe(L);
  }
  // overlays drawn after outlining: white marks with a black border (read on any backdrop)
  function mark(X, Y, v) { if (X >= 1 && Y >= 1 && X <= S - 2 && Y <= S - 2) px[Y * S + X] = v; }
  function fxPts(pts, w) {
    post.push(() => {
      const q = pts.map(p => [Math.round(O + p[0] * K), Math.round(O + p[1] * K)]);
      for (const pass of [0, 1]) {
        for (const p of q) {
          const r = pass ? 0 : 1;
          for (let j = -r; j < w + r; j++) for (let i = -r; i < w + r; i++) mark(p[0] + i, p[1] + j, pass ? WHITE : BLACK);
        }
      }
    });
  }
  function fxLine(x0, y0, x1, y1, w) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * K) || 1, pts = [];
    for (let i = 0; i <= n; i++) pts.push([x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n]);
    fxPts(pts, w || 2);
  }
  function arc(x, y, r, a0, a1, w) {
    const n = Math.ceil(Math.abs(a1 - a0) * r * K) + 1, pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
    }
    fxPts(pts, w || 2);
  }
  function spark(x, y, r) {
    if (r < 1) return;
    post.push(() => {
      const X = Math.round(O + x * K), Y = Math.round(O + y * K), n = r * 2 + 1;
      for (let i = -n; i <= n; i++) {
        mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK); mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
      }
      mark(X - n - 1, Y, BLACK); mark(X + n + 1, Y, BLACK); mark(X, Y - n - 1, BLACK); mark(X, Y + n + 1, BLACK);
      for (let i = -n; i <= n; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
      mark(X - 1, Y - 1, WHITE); mark(X + 1, Y + 1, WHITE); mark(X + 1, Y - 1, WHITE); mark(X - 1, Y + 1, WHITE);
    });
  }
  function steam(x, y, f, rise, phase) {
    const t = ((f + phase) % 24) / 24;
    const yy = y - t * rise, xx = x + Math.sin(t * 6.28) * 2.4, r = 1.8 + Math.sin(t * 3.14) * 1.8;
    part(() => {
      ell(xx, yy, r, r, 0.8, 1);
      if (t < 0.75) ell(xx + 2, yy + 3, r * 0.6, r * 0.6, 0.8, 1);
    }, 1);
  }
  function begin() {
    wipe(pool[0]); cur = pool[0]; depth = 0; post.length = 0; still();
  }
  function flush() {
    const t = pool[0].t;
    px.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, v = t[i];
        if (v === E) {
          if (t[i - 1] !== E || t[i + 1] !== E || t[i - S] !== E || t[i + S] !== E) px[i] = BLACK;
        } else if (v === B) px[i] = BLACK;
        else if (v === W) px[i] = WHITE;
        else px[i] = v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? WHITE : BLACK;
      }
    }
    for (const draw of post) draw();
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f, ph) {
    // 足置き台
    part(() => {
      box(8, 49, 38, 17, 0.4, 2);
      for (let y = 52; y < 65; y += 3) line(10, y, 44, y + 0.8, 0.15, 1);
    });
    part(() => { box(13, 55, 28, 7, 0.6, 1); line(16, 59, 24, 59, B, 1); line(31, 59, 38, 59, B, 1); });
    part(() => { ell(27, 58.5, 2.4, 2.4, 0.4, 1); }, 1);
    part(() => { box(6, 46.5, 42, 5.5, 0.75, 1); });
    part(() => { poly([[16, 47], [20, 40], [36, 40], [40, 47]], 0.55); line(20, 41, 36, 41, W, 2); });
    // 革靴
    part(() => {
      const p = [[11, 39], [10, 28], [12, 21], [23, 21], [25, 25], [32, 29], [42, 31], [50, 32], [54, 35], [55, 39]];
      poly(p, (x, y) => {
        if (y > 36 || x < 14) return 0.06;
        return y < 30 ? 0.3 : 0.18;
      });
      ell(47, 34, 7, 3, 0.2, 0.75, true);
      ell(17.5, 22, 6, 2.2, B);
      line(12, 23, 17, 24.5, W, 1); line(17, 24.5, 23, 23, W, 1);
      line(25, 26, 34, 37, W, 1); line(41, 32, 43, 38, W, 1);
      for (let k = 0; k < 3; k++) { line(23 + k * 4, 29.5 + k * 0.8, 27 + k * 4, 26 + k * 0.8, W, 2); dot(23 + k * 4, 29.5 + k * 0.8, B); }
      line(13.5, 26, 13.5, 35, 0.7, 2);
      line(45, 33, 50, 33.6, W, 3); dot(52, 35.4, W);
    });
    part(() => { box(10, 39, 46, 3.6, 0.55, 1); box(10, 41, 10, 4, 0.2); for (let x = 22; x < 54; x += 3) dot(x, 40.4, B, 1); }, 1);
    // 靴墨の缶
    part(() => {
      box(49, 55, 17, 10, 0.35, 3);
      line(52, 56, 52, 63, W, 2); line(54.5, 56, 54.5, 63, 0.7, 1);
    });
    part(() => { ell(57.5, 61, 4.6, 3, 0.75, 1); line(55, 61, 60, 61, B, 1); }, 1);
    part(() => { ell(57.5, 55, 9, 3.6, 0.6, 1); ell(57.5, 55, 6.4, 2.1, B); line(53, 54.5, 57, 54, W, 1); });
    // ブラシ
    part(() => {
      for (let x = 49; x < 64.5; x += 1.5) line(x, 47, x, x % 3 < 1.5 ? 53 : 52, x % 3 < 1.5 ? B : 0.45, 2);
    }, 0);
    part(() => { box(48, 42, 17, 6.5, 0.7, 2.5); line(51, 45, 62, 45, 0.3, 1); });
    // 往復する磨き布
    const m = Math.sin(ph * 4) * 4;
    part(() => {
      poly([[43 + m, 28], [50 + m, 29], [57 + m * 0.4, 35], [60 + m * 0.3, 43], [53 + m * 0.3, 43], [51 + m, 36], [44 + m, 33]], x => (x > 56 ? 0.65 : 0.92));
      poly([[43 + m, 28], [37 + m, 31], [38 + m, 35], [44 + m, 33]], 0.75);
      line(46 + m, 29.5, 54 + m * 0.5, 36, B, 1); line(54 + m * 0.3, 40, 59 + m * 0.3, 40, B, 1);
      line(48 + m, 32, 53 + m * 0.4, 38, 0.5, 2);
    });
    const s = f % 24;
    if (s >= 12 && s < 22) spark(54, 26, s < 15 || s > 19 ? 1 : 3);
    if (s < 8) spark(16, 29, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    begin();
    scene(f, f * Math.PI / 24);
    return flush();
  };
})();
return shoe_shine_kit_mono;
},
function(){
const pomodoro_timer_ui_mono = (() => {
  // 集中タイマー 1bit 12fps 48コマ
  // 1bit toolkit: tone layers, ordered dither, thick rim lines (design grid 72)
  const S = 156, K = 2.1, O = 2.4, NN = S * S;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const E = -1, B = -2, W = -3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const mk = () => ({ t: new Float32Array(NN).fill(E), x0: S, y0: S, x1: -1, y1: -1 });
  const pool = [mk(), mk(), mk()];
  let depth = 0, cur = pool[0];
  const post = [];
  let CA = 1, SA = 0, XO = 0, YO = 0, XT = 0, YT = 0, SX = 1;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function xf(a, ox, oy, tx, ty, sx) {
    CA = Math.cos(a); SA = Math.sin(a); XO = ox; YO = oy; XT = tx || 0; YT = ty || 0; SX = sx || 1;
  }
  function still() { xf(0, 0, 0); }
  function fwd(x, y) {
    const dx = (x - XO) * SX, dy = y - YO;
    return [XO + XT + dx * CA - dy * SA, YO + YT + dx * SA + dy * CA];
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(E, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  function put(L, x, y, v) {
    L.t[y * S + x] = v;
    if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x;
    if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
  }
  // fn(lx, ly, X, Y) -> tone 0..1, B, W or null
  function shape(x0, y0, x1, y1, fn, clip) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const q = fwd(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]);
    }
    const xa = Math.max(2, Math.floor(O + a * K)), xb = Math.min(S - 3, Math.ceil(O + c * K));
    const ya = Math.max(2, Math.floor(O + b * K)), yb = Math.min(S - 3, Math.ceil(O + d * K));
    const L = cur;
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const dx = (X - O) / K - XO - XT, dy = (Y - O) / K - YO - YT;
        const lx = XO + (dx * CA + dy * SA) / SX, ly = YO - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        if (clip) { const u = L.t[Y * S + X]; if (u === E || u === B) continue; }
        const v = fn(lx, ly, X, Y);
        if (v !== null) put(L, X, Y, v);
      }
    }
  }
  // flat when hi is omitted, otherwise lit like a ball from the upper left
  function ell(cx, cy, rx, ry, lo, hi, clip) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (hi === undefined || hi === null) return lo;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return lo + (hi - lo) * clamp((v + 0.45) / 1.35, 0, 1);
    }, clip);
  }
  // rounded box; numeric tones get a lit top/left edge and a shaded bottom/right edge
  function box(x, y, w, h, t, r, clip) {
    r = r || 0;
    const x1 = x + w, y1 = y + h;
    shape(x, y, x1, y1, (lx, ly) => {
      const qx = Math.max(x + r - lx, lx - (x1 - r), 0), qy = Math.max(y + r - ly, ly - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.2) return null;
      if (t < 0) return t;
      if (y1 - ly < 2 || x1 - lx < 2) return clamp(t - 0.3, 0, 1);
      if (ly - y < 1.8 || lx - x < 1.8) return clamp(t + 0.3, 0, 1);
      return t;
    }, clip);
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, t, clip) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys),
      (x, y, X, Y) => (inPoly(p, x, y) ? (typeof t === "function" ? t(x, y, X, Y) : t) : null), clip);
  }
  // round-capped stroke with varying radius (design units); numeric tones are shaded across
  function tube(x0, y0, x1, y1, r0, r1, t, clip) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const u = clamp(((x - x0) * ax + (y - y0) * ay) / L2, 0, 1);
      const dx = x - x0 - u * ax, dy = y - y0 - u * ay, r = r0 + (r1 - r0) * u;
      if (dx * dx + dy * dy > r * r + 0.1) return null;
      if (t < 0) return t;
      return clamp(t - (dx * 0.6 + dy * 0.8) / (r + 0.01) * 0.3, 0, 1);
    }, clip);
  }
  function path(p, r0, r1, t, clip) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) tube(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, t, clip);
  }
  function stamp(L, X, Y, w, v) {
    const s = X - (w >> 1), u = Y - (w >> 1);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const x = s + i, y = u + j;
      if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) put(L, x, y, v);
    }
  }
  function stroke(L, a, b, w, v) {
    const X0 = O + a[0] * K, Y0 = O + a[1] * K, X1 = O + b[0] * K, Y1 = O + b[1] * K;
    const n = Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))) || 1;
    for (let i = 0; i <= n; i++) stamp(L, Math.round(X0 + (X1 - X0) * i / n), Math.round(Y0 + (Y1 - Y0) * i / n), w, v);
  }
  // thin line, width in device pixels
  function line(x0, y0, x1, y1, v, w) { stroke(cur, fwd(x0, y0), fwd(x1, y1), w || 2, v); }
  function dot(x, y, v, w) { const q = fwd(x, y); stamp(cur, Math.round(O + q[0] * K), Math.round(O + q[1] * K), w || 2, v); }
  // separate object: black rim inside and a hairline around it on what lies below
  function part(draw, rim) {
    rim = rim === undefined ? 2 : rim;
    const base = cur;
    const L = pool[++depth] || (pool[depth] = mk());
    cur = L;
    draw();
    cur = base;
    depth--;
    const t = L.t, edge = [], out = [];
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (t[i] === E) continue;
        const l = t[i - 1] === E, r = t[i + 1] === E, u = t[i - S] === E, d = t[i + S] === E;
        if (!(l || r || u || d)) continue;
        edge.push(i);
        if (l) out.push(i - 1); if (r) out.push(i + 1); if (u) out.push(i - S); if (d) out.push(i + S);
      }
    }
    if (rim) for (const i of edge) {
      t[i] = B;
      if (rim > 1) for (const j of [i - 1, i + 1, i - S, i + S]) if (t[j] !== E) t[j] = B;
    }
    if (rim) for (const i of out) if (base.t[i] !== E) base.t[i] = B;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const v = t[y * S + x];
        if (v !== E) put(base, x, y, v);
      }
    }
    wipe(L);
  }
  // overlays drawn after outlining: white marks with a black border (read on any backdrop)
  function mark(X, Y, v) { if (X >= 1 && Y >= 1 && X <= S - 2 && Y <= S - 2) px[Y * S + X] = v; }
  function fxPts(pts, w) {
    post.push(() => {
      const q = pts.map(p => [Math.round(O + p[0] * K), Math.round(O + p[1] * K)]);
      for (const pass of [0, 1]) {
        for (const p of q) {
          const r = pass ? 0 : 1;
          for (let j = -r; j < w + r; j++) for (let i = -r; i < w + r; i++) mark(p[0] + i, p[1] + j, pass ? WHITE : BLACK);
        }
      }
    });
  }
  function fxLine(x0, y0, x1, y1, w) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * K) || 1, pts = [];
    for (let i = 0; i <= n; i++) pts.push([x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n]);
    fxPts(pts, w || 2);
  }
  function arc(x, y, r, a0, a1, w) {
    const n = Math.ceil(Math.abs(a1 - a0) * r * K) + 1, pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
    }
    fxPts(pts, w || 2);
  }
  function spark(x, y, r) {
    if (r < 1) return;
    post.push(() => {
      const X = Math.round(O + x * K), Y = Math.round(O + y * K), n = r * 2 + 1;
      for (let i = -n; i <= n; i++) {
        mark(X + i, Y - 1, BLACK); mark(X + i, Y + 1, BLACK); mark(X - 1, Y + i, BLACK); mark(X + 1, Y + i, BLACK);
      }
      mark(X - n - 1, Y, BLACK); mark(X + n + 1, Y, BLACK); mark(X, Y - n - 1, BLACK); mark(X, Y + n + 1, BLACK);
      for (let i = -n; i <= n; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
      mark(X - 1, Y - 1, WHITE); mark(X + 1, Y + 1, WHITE); mark(X + 1, Y - 1, WHITE); mark(X - 1, Y + 1, WHITE);
    });
  }
  function steam(x, y, f, rise, phase) {
    const t = ((f + phase) % 24) / 24;
    const yy = y - t * rise, xx = x + Math.sin(t * 6.28) * 2.4, r = 1.8 + Math.sin(t * 3.14) * 1.8;
    part(() => {
      ell(xx, yy, r, r, 0.8, 1);
      if (t < 0.75) ell(xx + 2, yy + 3, r * 0.6, r * 0.6, 0.8, 1);
    }, 1);
  }
  function begin() {
    wipe(pool[0]); cur = pool[0]; depth = 0; post.length = 0; still();
  }
  function flush() {
    const t = pool[0].t;
    px.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, v = t[i];
        if (v === E) {
          if (t[i - 1] !== E || t[i + 1] !== E || t[i - S] !== E || t[i + S] !== E) px[i] = BLACK;
        } else if (v === B) px[i] = BLACK;
        else if (v === W) px[i] = WHITE;
        else px[i] = v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? WHITE : BLACK;
      }
    }
    for (const draw of post) draw();
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f, ph) {
    const done = f >= 36;
    const hop = done ? -Math.abs(Math.sin((f - 36) * Math.PI / 6)) * 4 : 0;
    xf(0, 0, 0, 0, hop);
    // 赤い実（完了後は緑＝明るい市松へ）
    part(() => {
      const lo = done ? 0.45 : 0.04, hi = done ? 1 : 0.62;
      ell(28, 41, 24, 24, lo, hi);
      ell(44, 41, 24, 24, lo, hi);
      ell(36, 41, 25, 25, lo, hi);
    }, 3);
    part(() => {
      for (const q of [[-14, 4], [-9, 11], [1, 13], [12, 9], [15, 2], [0, -3]]) {
        tube(36, 17, 36 + q[0], 17 + q[1], 3.4, 0.6, done ? 0.2 : 0.75);
        line(36, 17, 36 + q[0] * 0.7, 17 + q[1] * 0.7, done ? W : B, 1);
      }
      tube(36, 17, 39, 9, 2.5, 1.9, 0.4);
    });
    part(() => { ell(36, 43, 20, 20, 0.7, 1); });
    const left = done ? 1 : 1 - f / 36;
    shape(19, 26, 53, 60, (x, y) => {
      const dx = x - 36, dy = y - 43, d = Math.sqrt(dx * dx + dy * dy);
      if (d > 17 || d < 11) return null;
      if (d > 16 || d < 12) return B;
      const a = (Math.atan2(dx, -dy) + Math.PI * 2) % (Math.PI * 2);
      if (a < Math.PI * 2 * (1 - left)) return W;
      return done ? 0.4 : B;
    });
    for (let k = 0; k < 12; k++) dot(36 + Math.sin(k * Math.PI / 6) * 18.6, 43 - Math.cos(k * Math.PI / 6) * 18.6, B);
    part(() => {
      poly([[32, 36], [43.5, 43], [32, 50]], done ? 0.55 : 0.15);
      line(33.5, 39, 33.5, 46, W, 2);
    });
    // 実のつや
    line(15.5, 33, 20, 25, W, 4); dot(14.4, 37, W, 3);
    still();
    if (done) {
      const r = f % 6 < 3 ? 3 : 1;
      spark(9, 15, r); spark(62, 20, 4 - r); spark(61, 8, r - 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    begin();
    scene(f, f * Math.PI / 24);
    return flush();
  };
})();
return pomodoro_timer_ui_mono;
}
]);
