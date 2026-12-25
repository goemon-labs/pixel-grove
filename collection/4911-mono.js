window.pixelBatch("4911-mono",[
function(){
const ginger_honey_yu_mono = (() => {
  // しょうが湯　1bit 12fps 48コマ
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
    part(() => B(22, 58, 18, 4, 0.3));
    part(() => P([[12.6, 29], [49.4, 29], [48, 50], [42, 59], [20, 59], [14, 50]], (x, y) => {
      const u = (x - 31) / 18;
      if (y > 47.6) return u < -0.4 ? 0.62 : u < 0.45 ? 0.35 : 0.15;
      if (y > 45.6) return 1;
      return u < -0.75 ? 0.45 : u < -0.5 ? 0.7 : u < 0.35 ? 0.3 : 0.1;
    }));
    R(19, 35, 2, 8, 1);
    for (const x of [28, 37, 44]) { P([[x, 37], [x + 2.2, 40], [x, 43], [x - 2.2, 40]], 1); E(x, 40, 0.7, 0.7, 0); }
    part(() => E(31, 29, 18.5, 6.5, [0.6, 1.15]));
    E(31, 29.5, 16.2, 5.2, 0);
    E(31, 29.5, 15.4, 4.6, (x, y) => (y < 28 ? 0.3 : 0.55));
    arc(31, 29.5, 11, 3, 0.4, 2.2, 1, 0.6);
    const bob = sn(2) > 0 ? 1 : 0;
    for (const [x, y] of [[23, 29 + bob], [34, 31 - bob]]) {
      part(() => E(x, y, 5.5, 2.8, [0.8, 1.1]));
      arc(x, y, 3.2, 1.3, 0, Math.PI * 2, 0.4, 0.5);
      E(x - 0.5, y, 0.5, 0.5, 0);
    }
    part(() => C(45, 17, 60, 6, 1.8, 1.8, [0.2, 0.9]));
    part(() => E(42, 19, 6.5, 6, [0.25, 1]));
    for (const d of [-2.6, 0.4, 3.4]) L(38.5 + d, 18.4 - d, 44 + d, 23.4 - d, 0, 0.9);
    const u = (f % 24) / 24, len = 2 + Math.round(u * 4);
    part(() => { C(41, 24, 41, 24 + len * 0.7, 1.3, 0.7, 0.6); E(41, 24 + len, 1.8, 2.2, [0.35, 1]); });
    for (let k = 0; k < 3; k++) {
      const t = ((f + k * 16) % N) / N;
      const x = 13 + k * 9, y = 20 - t * 9, n = 3 + Math.round(Math.sin(t * Math.PI) * 6);
      if (t < 0.9) {
        const at = j => x + Math.sin((j + t * 12) * 0.8 + k) * 2 + 1;
        for (let j = 0; j < n; j++) L(at(j), y - j, at(j + 1), y - j - 1, 0, j > n - 3 ? 0.6 : 1.1);
      }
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
return ginger_honey_yu_mono;
},
function(){
const whirling_pole_mono = (() => {
  // 回旋塔の遊具　1bit 12fps 48コマ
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
  function arc(cx, cy, rx, ry, a0, a1, t, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 1.8));
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n;
      L(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cx + Math.cos(b) * rx, cy + Math.sin(b) * ry, t, w);
    }
  }

  function scene(f) {
    const th = f * Math.PI * 2 / N / 2, spread = 18 + sn(1) * 3.5;
    const tex = [0.05, 1, 0.45, (x, y) => ((Math.floor(x / 1.6) & 1) ? 1 : 0.15), 0.72, (x, y) => ((Math.floor((x - y) / 1.8) & 1) ? 1 : 0.3)];
    const items = [];
    for (let k = 0; k < 6; k++) {
      const a = th * 2 + k * Math.PI / 3;
      items.push({ x: 34 + Math.cos(a) * spread, y: 39 - (spread - 15) * 0.5 + Math.sin(a) * 8, s: Math.sin(a), k });
    }
    const draw = it => {
      for (let j = 1; j < 9; j++) {
        const u = j / 9;
        E(34 + (it.x - 34) * u, 10 + (it.y - 14) * u, 0.8, 0.8, 0);
      }
      const t = tex[it.k];
      part(() => E(it.x, it.y, 6.6, 5, (x, y) => {
        const d = ((x - it.x) / 6.6) ** 2 + ((y - it.y) / 5) ** 2;
        return d < 0.26 ? null : typeof t === "function" ? t(x, y) : t;
      }));
      arc(it.x, it.y, 5.2, 3.9, 3.4, 4.4, it.k === 1 ? 0.3 : 1, 0.8);
    };
    part(() => E(34, 59, 22, 4.5, [0.35, 1]));
    items.filter(i => i.s < 0).forEach(draw);
    part(() => C(34, 12, 34, 58, 2.6, 2.6, [0.25, 1.1]));
    for (let y = 16; y < 55; y += 8) R(31.8, y + ((f >> 1) % 8), 4.6, 2.2, 0);
    B(28, 53, 13, 6, 0.4);
    items.filter(i => i.s >= 0).forEach(draw);
    part(() => E(34, 11, 8, 4.5, [0, 0.7]));
    part(() => E(34, 7.2, 3, 3, [0.5, 1.2]));
    if (f % 16 < 8) { spark(9, 22, 1.4); spark(58, 24, 1.4); }
    else { spark(8, 31, 1.4); spark(59, 16, 1.4); }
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
return whirling_pole_mono;
},
function(){
const macrame_hanger_mono = (() => {
  // マクラメの鉢吊り　1bit 12fps 48コマ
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
    const sw = sn(1) * 3;
    const X = (x, y) => x + sw * (y - 4) / 58;
    const cord = (x0, y0, x1, y1) => {
      part(() => C(X(x0, y0), y0, X(x1, y1), y1, 1, 1, 0.95), 1);
      const n = Math.floor(Math.hypot(x1 - x0, y1 - y0) / 2.4);
      for (let k = 1; k < n; k++) {
        const x = X(x0, y0) + (X(x1, y1) - X(x0, y0)) * k / n, y = y0 + (y1 - y0) * k / n;
        L(x - 0.7, y - 0.4, x + 0.7, y + 0.5, 0.2, 0.45);
      }
    };
    const knot = (x, y) => { part(() => E(X(x, y), y, 2.3, 2.1, [0.45, 1.15])); L(X(x, y) - 1.4, y - 1, X(x, y) + 1.4, y + 1, 0, 0.45); };
    part(() => arc(34, 8, 3.6, 3.6, 0, Math.PI * 2, 0.55, 1.8), 1);
    cord(34, 11, 34, 17);
    B(31 + sw * 0.2, 13, 7, 5, 0.9);
    cord(32, 18, 17, 36); cord(36, 18, 51, 36); cord(34, 18, 34, 30);
    const leaf = (x, y, s, ph) => {
      const cx = X(x, y) + sn(2, ph) * 1.2;
      part(() => E(cx, y, 3.6 * s, 2.8 * s, [0.05, 0.75]));
      L(cx - 2 * s, y + 0.8, cx + 2 * s, y - 0.8, 1, 0.5);
    };
    leaf(26, 31, 1.3, 0); leaf(42, 30, 1.3, 1); leaf(34, 28, 1.4, 2); leaf(20, 35, 1.1, 3); leaf(48, 35, 1.1, 4);
    part(() => P([[X(20, 36), 36], [X(48, 36), 36], [X(42.5, 50), 50], [X(25.5, 50), 50]], [0.1, 0.75]));
    B(19 + sw * 0.55, 34, 31, 4, 0.55);
    cord(17, 37, 26, 45); cord(26, 45, 34, 52); cord(51, 37, 42, 45); cord(42, 45, 34, 52); cord(26, 45, 34, 38); cord(42, 45, 34, 38);
    knot(17, 37); knot(51, 37); knot(26, 45); knot(42, 45); knot(34, 52);
    const t = sn(1, -0.8) * 2.5;
    for (let k = -3; k <= 3; k++) part(() => L(X(34 + k * 0.6, 53), 54, X(34, 61) + k * 2.2 + t, 61 - Math.abs(k) * 0.4, 1, 0.8), 1);
    B(31 + sw * 0.86, 53, 7, 3, 0.9);
    for (const [bx, by, len, ph] of [[20, 37, 21, 0], [48, 37, 18, 2], [40, 38, 8, 4]]) {
      const at = k => X(bx, by + k) + (bx < 34 ? -1 : 1) * Math.sin(k / len * 2) * 5 + sn(2, ph + k / len * 3) * 2 * k / len;
      for (let k = 0; k < len; k++) L(at(k), by + k, at(k + 1), by + k + 1, 0, 0.7);
      for (let k = 2; k <= len; k += 4) {
        const s = (k >> 2) % 2 ? 1 : -1;
        part(() => E(at(k) + s * 2.4, by + k, 2.5, 1.9, [0.2, 0.95]), 1);
      }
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
return macrame_hanger_mono;
},
function(){
const finger_sack_mono = (() => {
  // 事務用指サック　1bit 12fps 48コマ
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

  function scene(f) {
    const u = (f % 24) / 24;
    const push = u < 0.25 ? u * 4 : u < 0.75 ? 1 : (1 - u) * 4;
    part(() => P([[6, 38], [32, 32], [53, 44], [53, 52], [27, 60], [6, 46]], (x, y) => 0.9));
    for (let k = 1; k <= 4; k++) { L(6.5, 38 + k * 2, 27, 52 + k * 2, 0, 0.55); L(27, 52 + k * 2, 52.5, 44 + k * 2, 0.3, 0.55); }
    part(() => P([[6, 37], [32, 31], [53, 43], [27, 51]], 1));
    for (let k = 0; k < 5; k++) L(15 + k * 4, 37.5 + k * 1.7, 30 + k * 3.4, 34 + k * 2, 0.35, 0.6);
    const lift = u < 0.2 ? 0 : u < 0.75 ? (u - 0.2) / 0.55 : 0;
    if (lift > 0) {
      const ex = 53 - lift * 30, ey = 43 - Math.sin(lift * Math.PI) * 14 - lift * 4;
      part(() => P([[32, 31], [ex - lift * 6, ey - 8], [ex, ey], [27 + (1 - lift) * 2, 51]], [0.75, 1.15]));
    }
    const ox = -push * 5, oy = push * 3;
    part(() => C(57, 13, 51 + ox, 25 + oy, 5.5, 5, [0.6, 1.15]));
    part(() => C(52 + ox, 25 + oy, 43 + ox, 36 + oy, 5.8, 4.8, [0.05, 0.75]));
    part(() => C(53 + ox, 24 + oy, 52 + ox, 25 + oy, 6.4, 6.4, [0.15, 0.85]));
    for (const [x, y] of [[46, 29], [50, 30], [43, 33], [47, 34], [43, 38]]) { E(x + ox + 0.6, y + oy + 0.6, 0.9, 0.9, 0); E(x + ox, y + oy, 0.7, 0.7, 1); }
    const cap = (x, y, t, d) => {
      part(() => C(x, y, x, y + 9, 5, 5.4, t));
      for (let j = 1; j <= 7; j += 3) for (let i = -3; i <= 3; i += 3) E(x + i + (j === 4 ? 1 : 0), y + j, 0.65, 0.65, d);
      part(() => E(x, y + 11, 6, 2.6, t));
      E(x, y + 11.5, 3.5, 1.2, 0);
    };
    cap(13, 13, [0.05, 0.7], 1);
    cap(27, 9, [0.55, 1.15], 0);
    cap(56, 47, [0.05, 0.7], 1);
    if (u > 0.2 && u < 0.6) { L(22, 22, 24.5, 24.5, 0, 0.8); L(27.5, 20.5, 28, 23.5, 0, 0.8); L(20.5, 26.5, 23.5, 27, 0, 0.8); }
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
return finger_sack_mono;
},
function(){
const sky_temple_clouds_mono = (() => {
  // 雲上の神殿　1bit 12fps 48コマ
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
    const inside = (x, y) => {
      const ax = Math.max(0, Math.abs(x - 34) - 21), ay = Math.max(0, Math.abs(y - 34) - 21);
      return ax * ax + ay * ay <= 64;
    };
    const masked = fn => (x, y) => (inside(x, y) ? fn(x, y) : null);
    part(() => R(5, 5, 58, 58, masked((x, y) => Math.min(1, 0.12 + (y - 5) / 48))));
    for (let k = 0; k < 3; k++) {
      const on = sn(1, k * 2.1);
      if (on < -0.4) continue;
      const x = 10 + k * 10, w = on > 0.5 ? 3 : 1.6;
      P([[x + 3, 6], [x + 3 + w, 6], [x + 25 + w, 46], [x + 25, 46]], masked((px, py) => Math.min(1, 0.55 + (py - 5) / 40)));
    }
    const cloud = (cy, r, speed, ph, low) => {
      for (let k = -1; k < 6; k++) {
        const x = ((k * 16 + ph + f * speed / N * 16) % 96 + 96) % 96 - 14;
        const rr = r + (((k % 3) + 3) % 3);
        E(x, cy + 0.9, rr + 3, rr, masked(() => low));
        E(x, cy, rr + 2.6, rr - 0.6, masked((px, py) => ((py - cy) / rr + (px - x) / (rr * 3) > 0.25 ? 0.75 : 1)));
      }
    };
    cloud(19, 2, 1, 4, 0.55);
    cloud(46, 5, 1, 9, 0.3);
    B(18, 40, 33, 4, 0.8);
    B(21, 37, 27, 3, 0.95);
    part(() => R(22, 24, 25, 13, 0));
    for (let k = 0; k < 5; k++) {
      R(22.4 + k * 6, 24, 2.4, 13, 1); R(23.8 + k * 6, 24, 1, 13, 0.55);
      R(21.4 + k * 6, 24, 4.4, 1, 1); R(21.4 + k * 6, 36, 4.4, 1, 1);
    }
    part(() => R(32, 29, 5, 8, 0.6), 1);
    R(33.4, 30, 2.2, 7, 1);
    B(19, 21, 31, 3, 1);
    part(() => P([[34, 9], [52, 21], [16, 21]], [0.3, 1]));
    L(34, 11.5, 20, 20, 1, 0.8);
    part(() => P([[34, 13], [44, 19], [24, 19]], 0.3), 1);
    part(() => E(34, 9, 2.6, 2.6, [0.4, 1.2]));
    for (let k = 0; k < 8; k++) {
      const w = 7 + k, x = 34 - (w >> 1) - Math.sin(k / 7 * 3.1) * 2;
      R(x - 0.7, 44 + k * 2, w + 1.4, 2, 0);
      R(x, 44 + k * 2, w, 1.1, 1);
    }
    cloud(57, 6, 1, 0, 0.4);
    cloud(63, 6, 2, 8, 0.3);
    for (const [bx, sp] of [[10, 1], [58, -1]]) {
      const x = bx + sn(1) * 4 * sp;
      part(() => E(x, 42, 8, 3, masked((px, py) => (py > 42.6 ? 0.72 : 1))), 1);
    }
    spark(34, 9, f % 16 < 8 ? 3.4 : 2.2);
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
return sky_temple_clouds_mono;
},
function(){
const handball_throw_mono = (() => {
  // ハンドボールのシュート　1bit 12fps 48コマ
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

  function scene(f) {
    const shake = f >= 22 && f < 38 ? Math.sin((f - 22) * 1.3) * (1 - (f - 22) / 16) : 0;
    const bulge = f >= 22 && f < 38 ? Math.round((1 - (f - 22) / 16) * 4 + shake * 2) : 0;
    for (let k = 0; k <= 5; k++) {
      const y = 24 + k * 6, mid = Math.sin(k / 5 * Math.PI) * bulge;
      L(41, y, 49 + mid, y + 1 + shake, 0, 0.5); L(49 + mid, y + 1 + shake, 57, y + 3, 0, 0.5);
    }
    for (let k = 0; k <= 4; k++) {
      const x = 41 + k * 4, b = Math.sin((k + 0.5) / 5 * Math.PI) * bulge;
      L(x, 23 + k * 0.6, x + b, 39, 0, 0.5); L(x + b, 39, x, 57, 0, 0.5);
    }
    const post = (x0, y0, x1, y1) => {
      part(() => C(x0 + 1.5, y0 + 1.5, x1 + 1.5, y1 + 1.5, 1.6, 1.6, 1));
      const n = Math.floor(Math.hypot(x1 - x0, y1 - y0) / 4);
      for (let i = 0; i < n; i += 2) {
        const a = i / n, b = (i + 1) / n;
        L(x0 + 1.5 + (x1 - x0) * a, y0 + 1.5 + (y1 - y0) * a, x0 + 1.5 + (x1 - x0) * b, y0 + 1.5 + (y1 - y0) * b, 0.12, 2.8);
      }
    };
    post(57, 26, 57, 57);
    post(40, 22, 57, 26);
    post(38, 22, 38, 60);
    let hx, hy, held = true;
    if (f < 12) { hx = 15 - f * 0.25; hy = 19 + sn(4); }
    else if (f < 17) { const u = (f - 12) / 5; hx = 12 + u * 15; hy = 19 + Math.sin(u * Math.PI) * -6 + u * 6; }
    else if (f < 40) { hx = 27; hy = 31; held = false; }
    else { const u = (f - 40) / 8; hx = 27 - u * 12; hy = 31 - u * 12; held = f >= 44; }
    const ex = 7 + (hx - 8) * 0.3, ey = 40 + (hy - 19) * 0.3;
    part(() => C(17, 52, ex, ey, 4.8, 4.2, [0.55, 1.15]));
    part(() => C(ex, ey, hx - 2, hy + 7, 4.4, 3.4, [0.55, 1.15]));
    part(() => P([[5, 61], [7, 51], [14, 46], [24, 49], [30, 55], [31, 61]], [0.1, 0.65]));
    L(8, 56.5, 29, 57.5, 1, 1.3);
    part(() => C(15, 50, 19, 52, 5.2, 4.8, [0.1, 0.75]));
    L(13, 47, 17, 45.6, 1, 0.8);
    part(() => E(hx - 1, hy + 4, 5, 5, [0.6, 1.15]));
    const ball = (x, y) => {
      part(() => E(x, y, 6.3, 6.3, [0.05, 0.9]));
      const t = held ? 0 : f * 0.5;
      for (let a = -1.2; a <= 1.2; a += 0.12) E(x + Math.cos(a + t) * 4 - Math.cos(t) * 2, y + Math.sin(a + t) * 5.3, 0.6, 0.6, 1);
      E(x - 2.6, y - 3, 1.2, 1, 1);
    };
    if (held) {
      ball(hx + 2, hy - 3);
      part(() => C(hx - 3, hy + 3, hx - 3, hy - 4, 1.8, 1.4, [0.65, 1.15]));
      part(() => C(hx + 2, hy + 5, hx + 8, hy + 1, 1.8, 1.4, [0.65, 1.15]));
    } else {
      for (let k = 0; k < 3; k++) part(() => C(hx + 1, hy + 2 + k * 3, hx + 7, hy + 1 + k * 4, 1.6, 1.2, [0.65, 1.15]), 1);
      let bx, by;
      if (f < 22) { const u = (f - 16) / 6; bx = 30 + u * 22; by = 28 + u * 11; }
      else if (f < 34) { bx = 52 + bulge * 0.5; by = 39 + (f > 26 ? (f - 26) * 1.6 : 0); }
      else { bx = 52; by = 52 - (f < 38 ? (38 - f) * 0.5 : 0); }
      ball(bx, by);
      if (f < 24) for (let k = 0; k < 3; k++) { const y = by - 4 + k * 4; L(bx - 15, y - 4, bx - 9, y - 1, 0, 0.8); }
      if (f >= 22 && f < 27) spark(56, 36, 27 - f);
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
return handball_throw_mono;
},
function(){
const wall_arrow_trap_mono = (() => {
  // 矢が飛び出す罠の壁　1bit 12fps 48コマ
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

  function scene(f) {
    const t = (f + 5) % 24, down = t < 12;
    part(() => R(6, 8, 23, 45, 0.15));
    const rows = [[8, [6, 16, 29]], [15, [6, 11, 22, 29]], [22, [6, 17, 29]], [29, [6, 10, 23, 29]], [36, [6, 18, 29]], [43, [6, 12, 24, 29]]];
    for (const [y, xs] of rows) for (let i = 0; i + 1 < xs.length; i++) B(xs[i], y, xs[i + 1] - xs[i] - 1, 6, 0.68);
    B(6, 50, 23, 3, 0.4);
    part(() => {
      for (let x = 5; x <= 30; x++) {
        const h = 2 + ((x * 7) % 5 > 2 ? 2 : 0) + (x % 9 === 0 ? 3 : 0);
        R(x, 6, 1.05, h + 1, 0.3);
        R(x, 6, 1.05, 1, 0.8);
      }
    });
    for (const [x, y] of [[8, 30], [9, 30], [8, 31], [25, 45], [26, 46], [25, 46], [7, 47], [13, 22]]) { E(x, y, 1, 1, 0); E(x, y - 0.6, 0.5, 0.5, 1); }
    const mouths = [18, 31, 44];
    for (const y of mouths) {
      part(() => E(22, y, 6.8, 5.6, [0.35, 1.1]));
      E(22.5, y + 0.5, 4.8, 3.8, 0);
      for (const x of [19.2, 22.5, 25.6]) {
        P([[x - 1.2, y - 3], [x + 1.2, y - 3], [x, y - 0.4]], 1);
        P([[x - 1, y + 4], [x + 1, y + 4], [x, y + 2]], 1);
      }
      for (const x of [18.6, 25.6]) { E(x, y - 5, 1.6, 1.4, 0); E(x, y - 5, down ? 0.5 : 0.9, down ? 0.5 : 0.9, 1); }
    }
    part(() => R(5, 55, 58, 7, [0.25, 0.85]));
    R(5.5, 55.5, 57, 1, 1);
    for (const x of [18, 34, 51]) L(x, 56.5, x, 61.5, 0, 0.8);
    const py = down ? 54 : 51;
    B(37, py, 17, 56 - py + (down ? 1 : 0), 0.9);
    E(39.5, py + 1.6, 0.7, 0.7, 0); E(51.5, py + 1.6, 0.7, 0.7, 0);
    for (let k = 0; k < 3; k++) {
      const u = (t - k * 3 + 24) % 24;
      if (u > 11) continue;
      const y = mouths[k], head = Math.min(61, 30 + u * 4.5), tail = Math.max(24, head - 17);
      part(() => R(tail, y, head - tail - 3, 1.8, 0.85), 1.6);
      if (head - 17 >= 24) {
        part(() => P([[tail, y], [tail + 4.5, y], [tail + 1.5, y - 3.8], [tail - 2, y - 3.8]], 0.4), 1);
        part(() => P([[tail, y + 1.8], [tail + 4.5, y + 1.8], [tail + 1.5, y + 5.6], [tail - 2, y + 5.6]], 0.4), 1);
      }
      part(() => P([[head - 5.5, y - 3.2], [head + 1, y + 0.9], [head - 5.5, y + 5]], [0.55, 1.15]));
      for (let i = 2; i < 8; i += 2) E(tail - i, y + (i % 4 ? -1.2 : 2.8), 0.6, 0.4, 0);
    }
    if (t < 4) for (const x of [35, 56]) part(() => E(x + (x < 45 ? -t : t), 53 - t, 2.5 - t * 0.3, 2.2 - t * 0.3, 1), 1.5);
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
return wall_arrow_trap_mono;
},
function(){
const glass_harp_mono = (() => {
  // グラスハープ　1bit 12fps 48コマ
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
  function arc(cx, cy, rx, ry, a0, a1, t, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 1.8));
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n;
      L(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cx + Math.cos(b) * rx, cy + Math.sin(b) * ry, t, w);
    }
  }

  function scene(f) {
    const a = f * Math.PI * 2 / 12;
    B(5, 54, 58, 6, 0.4);
    B(8, 60, 5, 3, 0.2);
    B(55, 60, 5, 3, 0.2);
    for (let x = 9; x < 60; x += 7) L(x, 57, x + 4, 57.4, 0, 0.45);
    const water = [
      (x, y) => ((Math.floor(y / 1.5) & 1) ? 0.7 : 0.2),
      0.55,
      0.25,
      0.8
    ];
    [[13, 40], [27, 34], [41, 37], [55, 31]].forEach(([x, level], k) => {
      const top = 24, bot = 45;
      const pts = [];
      for (let y = top; y <= bot; y += 1.5) {
        const v = (y - top) / (bot - top);
        pts.push([v < 0.55 ? 6 : 6 * Math.sqrt(Math.max(0.05, 1 - ((v - 0.55) / 0.48) ** 2)), y]);
      }
      const outline = pts.map(p => [x - p[0], p[1]]).concat(pts.slice().reverse().map(p => [x + p[0], p[1]]));
      part(() => R(x - 0.7, bot, 1.6, 8, 1), 1.6);
      part(() => E(x, 53, 5.6, 1.6, [0.6, 1.1]), 1.6);
      part(() => P(outline, 1));
      const low = pts.filter(p => p[1] >= level).map(p => [Math.max(0, p[0] - 1), Math.min(p[1], bot - 0.8)]);
      P(low.map(p => [x - p[0], p[1]]).concat(low.slice().reverse().map(p => [x + p[0], p[1]])), water[k]);
      L(x - 5.2, level, x + 5.2, level, 0, 0.7);
      arc(x, top + 0.6, 5.6, 1.5, 0, Math.PI * 2, 0, 0.55);
      L(x - 3.8, top + 3, x - 3.8, bot - 7, 1, 1.1);
      for (let y = level + 3; y < bot - 1; y += 5) E(x + 2 + ((y + f + k) % 3) - 1, y - ((f >> 2) % 3), 0.7, 0.7, 1);
    });
    const gx = 27, u = (f % 12) / 12;
    for (const s of [-1, 1]) L(gx + s * (1 + u * 3), 34, gx + s * (2.4 + u * 3.4), 35.2, 1, 0.8);
    const px = gx + Math.cos(a) * 4.5, py = 23 + Math.sin(a) * 1.3;
    part(() => C(px + 16, py - 13, px + 9, py - 8, 4.8, 4.4, [0, 0.65]));
    part(() => C(px + 10, py - 10, px + 1, py - 2, 3.8, 2.3, [0.55, 1.15]));
    E(px + 1.4, py - 2.8, 1.1, 0.8, 1);
    arc(px + 2.4, py - 3.4, 1.8, 1.4, 2.2, 4.6, 0, 0.45);
    for (let k = 0; k < 2; k++) {
      const v = ((f + k * 12) % 24) / 24, r = 6 + v * 9;
      arc(gx, 23, r, r, -2.9, -1.8, 0, v < 0.5 ? 1.1 : 0.6);
    }
    spark(9, 13 + sn(2) * 2, f % 16 < 8 ? 2.6 : 1.6);
    spark(57, 17 + sn(2, 2), f % 12 < 6 ? 2 : 1.2);
    spark(gx - 7, 25, f % 12 < 6 ? 1.6 : 1);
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
return glass_harp_mono;
},
function(){
const whoopee_cushion_mono = (() => {
  // ブーブークッション　1bit 12fps 48コマ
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
    const t = (f + 30) % N;
    let k;
    if (t < 24) k = 0.35 + 0.65 * Math.sin(t / 24 * Math.PI / 2);
    else if (t < 29) k = 1 + (t % 2) * 0.03;
    else if (t < 34) k = 1 - (t - 29) / 5;
    else k = Math.max(0, (t - 44) / 4) * 0.35;
    const ry = 8 + k * 12, rx = 19 - k * 2, cy = 54 - ry;
    const air = t >= 29 && t < 42, wob = air ? (t % 2) * 2 - 1 : 0;
    part(() => E(25, cy + 1, rx + 2, ry * 0.45 + 1, [0.1, 0.6]));
    part(() => E(25, cy, rx, ry, [0, 0.85]));
    E(24 - rx * 0.42, cy - ry * 0.46, rx * 0.2, ry * 0.15, 1);
    E(24 - rx * 0.6, cy - ry * 0.2, rx * 0.06, ry * 0.07, 1);
    arc(25, cy, rx * 0.74, ry * 0.7, 0.35, 2.8, 0, 0.8);
    if (k < 0.45) { L(14, cy - 1, 23, cy + 2, 0, 0.9); L(30, cy - 3, 37, cy, 0, 0.9); L(22, cy + 4, 34, cy + 3, 0, 0.9); }
    const ny = cy + 3;
    part(() => P([[23 + rx, ny - 3], [46, ny - 3 + wob], [46, ny + 4 + wob], [23 + rx, ny + 4]], [0.15, 0.7]));
    part(() => C(46, ny - 3 + wob, 46, ny + 4 + wob, 1.6, 1.6, [0.45, 1]));
    if (air) {
      const u = (t - 29) / 13;
      for (let j = 0; j < 3; j++) {
        const x = Math.min(58, 52 + u * 3 + (j === 1 ? 3 : 0)), y = cy + 3 + (j - 1) * (6 + u * 7);
        const r = 5 - u * 2.2 - (j !== 1 ? 1 : 0);
        const at = q => [x + Math.cos(q + u * 9 + j) * r * (1 - q / 8), y + Math.sin(q + u * 9 + j) * r * (1 - q / 8)];
        for (let q = 0; q < 5.2; q += 0.4) L(...at(q), ...at(q + 0.4), 0, q < 2.5 ? 1.3 : 0.7);
      }
      for (let j = 0; j < 5; j++) L(48.5 + u * 6, cy + 3 + (j - 2) * 3, 51 + u * 8, cy + 3 + (j - 2) * (4 + u * 2), 0, 0.6);
    } else if (t < 24) {
      for (let j = 0; j < 3; j++) { const x = 60 - ((t + j * 4) % 12); L(x, cy - 2 + j * 5, x + 3, cy - 2 + j * 5, 0, 0.8); }
    }
    if (t >= 24 && t < 29) { spark(11, cy - ry - 3, 2); spark(42, cy - ry - 2, 3); }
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
return whoopee_cushion_mono;
},
function(){
const portable_power_station_mono = (() => {
  // ポータブル電源　1bit 12fps 48コマ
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

  function scene(f) {
    const level = Math.min(5, Math.floor(((f + 24) % N) / 8) + 1);
    part(() => { C(18, 16, 20, 8, 2.6, 2.6, [0.2, 0.9]); C(20, 8, 46, 8, 2.6, 2.6, [0.2, 0.9]); C(46, 8, 48, 16, 2.6, 2.6, [0.2, 0.9]); });
    part(() => P([[9, 16], [59, 16], [61, 18], [61, 56], [59, 58], [9, 58], [7, 56], [7, 18]], [0.45, 0.95]));
    B(6, 18, 7, 38, 0.25);
    B(55, 18, 7, 38, 0.25);
    for (let y = 24; y < 52; y += 4) { L(8, y, 11, y, 0, 0.7); L(57, y, 60, y, 0, 0.7); }
    B(11, 58, 9, 4, 0.15);
    B(48, 58, 9, 4, 0.15);
    B(15, 20, 38, 35, 0.4);
    part(() => R(17, 22, 34, 16, 0), 1);
    for (let k = 0; k < 5; k++) {
      const x = 19 + k * 4;
      if (k < level) R(x, 26, 3, 9, level === 1 ? 0.6 : 1);
      else R(x, 26, 3, 9, 0.18);
    }
    L(19, 23.6, 34, 23.6, 0.6, 0.5);
    const bright = f % 8 < 4;
    part(() => P([[47, 23], [41, 31], [44, 31], [41, 37], [49, 28], [45, 28], [49, 23]], bright ? 1 : 0.7), bright ? 1.6 : 1);
    for (const x of [18, 29]) {
      B(x, 41, 9, 11, 0.92);
      R(x + 2, 43.5, 1.2, 4, 0); R(x + 5.8, 43.5, 1.2, 4, 0); E(x + 4.5, 49.8, 1.1, 1.1, 0);
    }
    for (let k = 0; k < 2; k++) {
      B(41, 41 + k * 6, 10, 4, 0.2);
      R(43, 42.3 + k * 6, 6, 1.2, 1);
    }
    for (const [x, y] of [[10, 21], [58, 21], [10, 53], [58, 53]]) E(x, y, 0.9, 0.9, 0);
    E(14, 21.5, 1, 1, level === 5 || f % 12 < 6 ? 1 : 0);
    if (level >= 4) { spark(56, 9, f % 8 < 4 ? 3 : 2); spark(10, 10, f % 8 < 4 ? 1.2 : 2); }
    else { spark(57, 10, 1.2); spark(10, 11, 1.2); }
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
return portable_power_station_mono;
}
]);
