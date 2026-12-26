window.pixelBatch("5431-mono",[
function(){
const moccasins_mono = (() => {
  // ビーズ刺繍のモカシン　12fps・48コマ
  const S = 156, K = 2.2, O = 3, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffffbff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const g = new Uint8Array(S * S); // 0 透明 1 白 2 黒
  const mask = new Int32Array(S * S);
  const list = new Int32Array(S * S);
  let gen = 0, count = 0;
  const top = [];

  const px = u => O + u * K;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 濃さ 0=白 16=黒
  function put(x, y, tone) {
    const i = y * S + x;
    g[i] = BAYER[(y & 3) * 4 + (x & 3)] < tone ? 2 : 1;
    mask[i] = gen; list[count++] = i;
  }
  const clip = v => v < 1 ? 1 : v > S - 2 ? S - 2 : v;
  // o: 輪郭の太さ(px)。wht=true で白い縁
  function edge(o, wht) {
    if (!o) return;
    const col = wht ? 1 : 2;
    for (let k = 0; k < count; k++) {
      const i = list[k], x = i % S, y = (i / S) | 0;
      if (x > 0 && x < S - 1 && y > 0 && y < S - 1 && mask[i - 1] === gen && mask[i + 1] === gen && mask[i - S] === gen && mask[i + S] === gen) continue;
      for (let dy = -o; dy <= o; dy++) {
        for (let dx = -o; dx <= o; dx++) {
          if (Math.abs(dx) + Math.abs(dy) > o) continue;
          const xx = x + dx, yy = y + dy;
          if (xx < 0 || yy < 0 || xx >= S || yy >= S) continue;
          const j = yy * S + xx;
          if (mask[j] !== gen && g[j]) g[j] = col;
        }
      }
    }
  }
  const val = (tone, x, y, s, t) => typeof tone === "function" ? tone((x - O) / K, (y - O) / K, s, t, x, y) : tone;

  // 多角形
  function P(p, tone, o = 2, wht) {
    gen++; count = 0;
    const q = p.map(a => [px(a[0]), px(a[1])]);
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const v of q) { a = Math.min(a, v[0]); c = Math.max(c, v[0]); b = Math.min(b, v[1]); d = Math.max(d, v[1]); }
    const xs = [];
    for (let y = clip(Math.floor(b)); y <= clip(Math.ceil(d)); y++) {
      const ty = y + 0.02;
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const yi = q[i][1], yj = q[j][1];
        if ((yi > ty) !== (yj > ty)) xs.push((q[j][0] - q[i][0]) * (ty - yi) / (yj - yi) + q[i][0]);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = clip(Math.ceil(xs[k])); x <= clip(Math.floor(xs[k + 1])); x++) {
          const v = val(tone, x, y, (x - a) / (c - a || 1), (y - b) / (d - b || 1));
          if (v !== null) put(x, y, v);
        }
      }
    }
    edge(o, wht);
  }
  function R(x, y, w, h, tone, o = 2, wht) { P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], tone, o, wht); }
  // 楕円
  function E(cx, cy, rx, ry, tone, o = 2, wht) {
    gen++; count = 0;
    const X = px(cx), Y = px(cy), A = rx * K, B = ry * K;
    for (let y = clip(Math.ceil(Y - B)); y <= clip(Math.floor(Y + B)); y++) {
      const ny = (y - Y) / B, w = A * Math.sqrt(Math.max(0, 1 - ny * ny));
      for (let x = clip(Math.ceil(X - w)); x <= clip(Math.floor(X + w)); x++) {
        const v = val(tone, x, y, ((x - X) / A + 1) / 2, (ny + 1) / 2);
        if (v !== null) put(x, y, v);
      }
    }
    edge(o, wht);
  }
  // 太い線(丸端)
  function C(x0, y0, x1, y1, r, tone, o = 2, wht) {
    gen++; count = 0;
    const ax = px(x0), ay = px(y0), dx = px(x1) - ax, dy = px(y1) - ay, rr = r * K, L = dx * dx + dy * dy || 1;
    for (let y = clip(Math.floor(Math.min(ay, ay + dy) - rr)); y <= clip(Math.ceil(Math.max(ay, ay + dy) + rr)); y++) {
      for (let x = clip(Math.floor(Math.min(ax, ax + dx) - rr)); x <= clip(Math.ceil(Math.max(ax, ax + dx) + rr)); x++) {
        let h = ((x - ax) * dx + (y - ay) * dy) / L;
        h = h < 0 ? 0 : h > 1 ? 1 : h;
        const ex = x - ax - dx * h, ey = y - ay - dy * h;
        if (ex * ex + ey * ey > rr * rr) continue;
        const v = val(tone, x, y, 0.5 + (ex + ey) / (2.8 * rr || 1), h);
        if (v !== null) put(x, y, v);
      }
    }
    edge(o, wht);
  }
  // 任意形状 fn(u,v) は濃さか null
  function F(x0, y0, x1, y1, fn, o = 2, wht) {
    gen++; count = 0;
    for (let y = clip(Math.floor(px(y0))); y <= clip(Math.ceil(px(y1))); y++) {
      for (let x = clip(Math.floor(px(x0))); x <= clip(Math.ceil(px(x1))); x++) {
        const v = fn((x - O) / K, (y - O) / K, x, y);
        if (v !== null) put(x, y, v);
      }
    }
    edge(o, wht);
  }
  // 画素単位の細線。col 1=白 2=黒
  function L(p, col, w = 1) {
    const lo = -Math.floor((w - 1) / 2), hi = Math.floor(w / 2);
    for (let k = 1; k < p.length; k++) {
      const ax = px(p[k - 1][0]), ay = px(p[k - 1][1]), bx = px(p[k][0]), by = px(p[k][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(ax + (bx - ax) * i / n), y = Math.round(ay + (by - ay) * i / n);
        for (let a = lo; a <= hi; a++) for (let b = lo; b <= hi; b++) {
          if (x + a > 0 && y + b > 0 && x + a < S - 1 && y + b < S - 1) g[(y + b) * S + x + a] = col;
        }
      }
    }
  }
  function dot(u, v, col, s = 2) {
    const x = Math.round(px(u) - s / 2), y = Math.round(px(v) - s / 2);
    for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) {
      if (x + a > 0 && y + b > 0 && x + a < S - 1 && y + b < S - 1) g[(y + b) * S + x + a] = col;
    }
  }
  // 最前面の光(黒い縁つきの白)
  function glint(u, v, r = 1) { top.push([Math.round(px(u)), Math.round(px(v)), r, 0]); }
  function star(u, v, r) { top.push([Math.round(px(u)), Math.round(px(v)), Math.round(r * K), 1]); }
  function tset(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  function drawTop() {
    for (const pass of [2, 1]) {
      const e = pass === 2 ? 1 : 0;
      for (const [x, y, r, kind] of top) {
        if (kind) {
          for (let k = -r; k <= r; k++) {
            for (let a = -e; a <= e; a++) for (let b = -e; b <= e; b++) { tset(x + k + a, y + b, pass); tset(x + a, y + k + b, pass); }
          }
          for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) tset(x + a, y + b, pass);
        } else {
          const R2 = r + e;
          for (let a = -R2; a <= R2; a++) for (let b = -R2; b <= R2; b++) if (a * a + b * b <= R2 * R2 + e) tset(x + a, y + b, pass);
        }
      }
    }
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 陰影: H 円柱 / V 上が明るい / D 左上光 / Q 球
  const H = (a, b) => (u, v, s) => a + (b - a) * Math.min(1, Math.abs(s - 0.32) * 1.6);
  const V = (a, b) => (u, v, s, t) => a + (b - a) * t;
  const D = (a, b) => (u, v, s, t) => a + (b - a) * (s + t) / 2;
  const Q = (a, b) => (u, v, s, t) => {
    const nx = s * 2 - 1, ny = t * 2 - 1;
    const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return b + (a - b) * Math.max(0, Math.min(1, (l + 0.3) / 1.25));
  };

  function render() {
    for (let i = 0; i < g.length; i++) data[i] = g[i] === 2 ? BLACK : g[i] === 1 ? WHITE : 0;
    // 外周の太い主線
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] || (x > 1 && g[i - 2]) || (x < S - 2 && g[i + 2]) || (y > 1 && g[i - 2 * S]) || (y < S - 2 && g[i + 2 * S]) || g[i - S - 1] || g[i - S + 1] || g[i + S - 1] || g[i + S + 1]) data[i] = BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    const weave = (lo) => (u, v, s, tt, x, y) => lo + Math.max(0, (s + tt - 0.9) * 7) + (hash(x, y) > 0.93 ? 8 : 0);
    const shoe = (ox, oy, ph) => {
      const X = p => p.map(q => [q[0] + ox, q[1] + oy]);
      // 底と本体
      P(X([[3, 13], [6, 8], [16, 6], [24, 8], [31, 4], [39, 5], [41, 14], [39, 20], [30, 22], [12, 22], [4, 19]]), weave(2));
      P(X([[4, 19], [12, 21.5], [30, 21.5], [40, 19], [39, 22.5], [30, 24.5], [12, 24.5], [5, 22]]), 14);
      for (let x = 7; x < 38; x += 4) L(X([[x, 21], [x + 1.5, 23]]), 1);
      // 履き口
      E(32 + ox, 8 + oy, 7.5, 3.2, D(16, 12));
      L(X([[25, 9], [28, 11.5], [34, 11.8], [39, 9]]), 1, 1);
      // 甲の縫い目とビーズ
      E(15 + ox, 13 + oy, 10, 5.5, 1);
      for (let i = 0; i < 18; i++) {
        const a = i * TAU / 18;
        dot(15 + ox + Math.cos(a) * 11.2, 13 + oy + Math.sin(a) * 6.6, 2, 2);
      }
      for (let i = 0; i < 5; i++) {
        const x = 8 + i * 3.5 + ox, y = 13 + oy;
        const lit = (i + Math.floor(f / 4) + ph) % 5 === 0;
        P([[x, y - 3.2], [x + 1.8, y], [x, y + 3.2], [x - 1.8, y]], lit ? 0 : i % 2 ? 16 : 9, 1);
        if (lit) star(x, y, 2);
      }
      for (let x = 7; x < 25; x += 2.4) { dot(x + ox, 8.6 + oy + Math.abs(x - 15) * 0.1, 2, 2); dot(x + ox, 17.6 + oy - Math.abs(x - 15) * 0.1, 2, 2); }
      // 房紐
      const sway = Math.sin(t * 2 + ph) * 1.8;
      for (let i = 0; i < 4; i++) {
        const x = 25 + i * 2.2 + ox, y = 11 + oy;
        L([[x, y], [x + sway * 0.4, y + 4], [x + sway + i * 0.4, y + 7 + i % 2]], 2, 3);
        L([[x, y], [x + sway * 0.4, y + 4], [x + sway + i * 0.4, y + 7 + i % 2]], 1, 1);
        E(x + sway + i * 0.4, y + 8 + i % 2, 1.1, 1.3, 14, 1);
      }
      E(28 + ox, 11 + oy, 2, 1.8, 16, 1, true);
    };
    shoe(20, 10, 2);
    shoe(7, 34, 0);
    if (f % 24 < 8) star(55, 46, f % 24 < 4 ? 2 : 3);
    if ((f + 12) % 24 < 8) star(13, 25, (f + 12) % 24 < 4 ? 2 : 3);
  }

  return function(frame = 0) {
    g.fill(0);
    top.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N * TAU);
    drawTop();
    render();
    return canvas;
  };
})();
return moccasins_mono;
},
function(){
const boater_hat_mono = (() => {
  // カンカン帽　12fps・48コマ
  const S = 156, K = 2.2, O = 3, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffffbff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const g = new Uint8Array(S * S); // 0 透明 1 白 2 黒
  const mask = new Int32Array(S * S);
  const list = new Int32Array(S * S);
  let gen = 0, count = 0;
  const top = [];

  const px = u => O + u * K;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 濃さ 0=白 16=黒
  function put(x, y, tone) {
    const i = y * S + x;
    g[i] = BAYER[(y & 3) * 4 + (x & 3)] < tone ? 2 : 1;
    mask[i] = gen; list[count++] = i;
  }
  const clip = v => v < 1 ? 1 : v > S - 2 ? S - 2 : v;
  // o: 輪郭の太さ(px)。wht=true で白い縁
  function edge(o, wht) {
    if (!o) return;
    const col = wht ? 1 : 2;
    for (let k = 0; k < count; k++) {
      const i = list[k], x = i % S, y = (i / S) | 0;
      if (x > 0 && x < S - 1 && y > 0 && y < S - 1 && mask[i - 1] === gen && mask[i + 1] === gen && mask[i - S] === gen && mask[i + S] === gen) continue;
      for (let dy = -o; dy <= o; dy++) {
        for (let dx = -o; dx <= o; dx++) {
          if (Math.abs(dx) + Math.abs(dy) > o) continue;
          const xx = x + dx, yy = y + dy;
          if (xx < 0 || yy < 0 || xx >= S || yy >= S) continue;
          const j = yy * S + xx;
          if (mask[j] !== gen && g[j]) g[j] = col;
        }
      }
    }
  }
  const val = (tone, x, y, s, t) => typeof tone === "function" ? tone((x - O) / K, (y - O) / K, s, t, x, y) : tone;

  // 多角形
  function P(p, tone, o = 2, wht) {
    gen++; count = 0;
    const q = p.map(a => [px(a[0]), px(a[1])]);
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const v of q) { a = Math.min(a, v[0]); c = Math.max(c, v[0]); b = Math.min(b, v[1]); d = Math.max(d, v[1]); }
    const xs = [];
    for (let y = clip(Math.floor(b)); y <= clip(Math.ceil(d)); y++) {
      const ty = y + 0.02;
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const yi = q[i][1], yj = q[j][1];
        if ((yi > ty) !== (yj > ty)) xs.push((q[j][0] - q[i][0]) * (ty - yi) / (yj - yi) + q[i][0]);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = clip(Math.ceil(xs[k])); x <= clip(Math.floor(xs[k + 1])); x++) {
          const v = val(tone, x, y, (x - a) / (c - a || 1), (y - b) / (d - b || 1));
          if (v !== null) put(x, y, v);
        }
      }
    }
    edge(o, wht);
  }
  function R(x, y, w, h, tone, o = 2, wht) { P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], tone, o, wht); }
  // 楕円
  function E(cx, cy, rx, ry, tone, o = 2, wht) {
    gen++; count = 0;
    const X = px(cx), Y = px(cy), A = rx * K, B = ry * K;
    for (let y = clip(Math.ceil(Y - B)); y <= clip(Math.floor(Y + B)); y++) {
      const ny = (y - Y) / B, w = A * Math.sqrt(Math.max(0, 1 - ny * ny));
      for (let x = clip(Math.ceil(X - w)); x <= clip(Math.floor(X + w)); x++) {
        const v = val(tone, x, y, ((x - X) / A + 1) / 2, (ny + 1) / 2);
        if (v !== null) put(x, y, v);
      }
    }
    edge(o, wht);
  }
  // 太い線(丸端)
  function C(x0, y0, x1, y1, r, tone, o = 2, wht) {
    gen++; count = 0;
    const ax = px(x0), ay = px(y0), dx = px(x1) - ax, dy = px(y1) - ay, rr = r * K, L = dx * dx + dy * dy || 1;
    for (let y = clip(Math.floor(Math.min(ay, ay + dy) - rr)); y <= clip(Math.ceil(Math.max(ay, ay + dy) + rr)); y++) {
      for (let x = clip(Math.floor(Math.min(ax, ax + dx) - rr)); x <= clip(Math.ceil(Math.max(ax, ax + dx) + rr)); x++) {
        let h = ((x - ax) * dx + (y - ay) * dy) / L;
        h = h < 0 ? 0 : h > 1 ? 1 : h;
        const ex = x - ax - dx * h, ey = y - ay - dy * h;
        if (ex * ex + ey * ey > rr * rr) continue;
        const v = val(tone, x, y, 0.5 + (ex + ey) / (2.8 * rr || 1), h);
        if (v !== null) put(x, y, v);
      }
    }
    edge(o, wht);
  }
  // 任意形状 fn(u,v) は濃さか null
  function F(x0, y0, x1, y1, fn, o = 2, wht) {
    gen++; count = 0;
    for (let y = clip(Math.floor(px(y0))); y <= clip(Math.ceil(px(y1))); y++) {
      for (let x = clip(Math.floor(px(x0))); x <= clip(Math.ceil(px(x1))); x++) {
        const v = fn((x - O) / K, (y - O) / K, x, y);
        if (v !== null) put(x, y, v);
      }
    }
    edge(o, wht);
  }
  // 画素単位の細線。col 1=白 2=黒
  function L(p, col, w = 1) {
    const lo = -Math.floor((w - 1) / 2), hi = Math.floor(w / 2);
    for (let k = 1; k < p.length; k++) {
      const ax = px(p[k - 1][0]), ay = px(p[k - 1][1]), bx = px(p[k][0]), by = px(p[k][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(ax + (bx - ax) * i / n), y = Math.round(ay + (by - ay) * i / n);
        for (let a = lo; a <= hi; a++) for (let b = lo; b <= hi; b++) {
          if (x + a > 0 && y + b > 0 && x + a < S - 1 && y + b < S - 1) g[(y + b) * S + x + a] = col;
        }
      }
    }
  }
  function dot(u, v, col, s = 2) {
    const x = Math.round(px(u) - s / 2), y = Math.round(px(v) - s / 2);
    for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) {
      if (x + a > 0 && y + b > 0 && x + a < S - 1 && y + b < S - 1) g[(y + b) * S + x + a] = col;
    }
  }
  // 最前面の光(黒い縁つきの白)
  function glint(u, v, r = 1) { top.push([Math.round(px(u)), Math.round(px(v)), r, 0]); }
  function star(u, v, r) { top.push([Math.round(px(u)), Math.round(px(v)), Math.round(r * K), 1]); }
  function tset(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  function drawTop() {
    for (const pass of [2, 1]) {
      const e = pass === 2 ? 1 : 0;
      for (const [x, y, r, kind] of top) {
        if (kind) {
          for (let k = -r; k <= r; k++) {
            for (let a = -e; a <= e; a++) for (let b = -e; b <= e; b++) { tset(x + k + a, y + b, pass); tset(x + a, y + k + b, pass); }
          }
          for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) tset(x + a, y + b, pass);
        } else {
          const R2 = r + e;
          for (let a = -R2; a <= R2; a++) for (let b = -R2; b <= R2; b++) if (a * a + b * b <= R2 * R2 + e) tset(x + a, y + b, pass);
        }
      }
    }
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 陰影: H 円柱 / V 上が明るい / D 左上光 / Q 球
  const H = (a, b) => (u, v, s) => a + (b - a) * Math.min(1, Math.abs(s - 0.32) * 1.6);
  const V = (a, b) => (u, v, s, t) => a + (b - a) * t;
  const D = (a, b) => (u, v, s, t) => a + (b - a) * (s + t) / 2;
  const Q = (a, b) => (u, v, s, t) => {
    const nx = s * 2 - 1, ny = t * 2 - 1;
    const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return b + (a - b) * Math.max(0, Math.min(1, (l + 0.3) / 1.25));
  };

  function render() {
    for (let i = 0; i < g.length; i++) data[i] = g[i] === 2 ? BLACK : g[i] === 1 ? WHITE : 0;
    // 外周の太い主線
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] || (x > 1 && g[i - 2]) || (x < S - 2 && g[i + 2]) || (y > 1 && g[i - 2 * S]) || (y < S - 2 && g[i + 2 * S]) || g[i - S - 1] || g[i - S + 1] || g[i + S - 1] || g[i + S + 1]) data[i] = BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    let hop = 0, spin = 0, tilt = 0;
    if (f >= 8 && f < 36) {
      const u = (f - 8) / 28;
      hop = Math.sin(u * Math.PI) * 17;
      spin = u * TAU * 2;
      tilt = Math.sin(u * TAU) * 0.22;
    } else if (f >= 36 && f < 42) {
      hop = [0, 2, 3, 2, 1, 0][f - 36];
      tilt = [0.07, 0.04, 0, -0.04, -0.02, 0][f - 36];
    }
    const sh = 1 - hop / 40;
    E(34, 58, 22 * sh, 3.5 * sh, 8, 0);
    const cy = 44 - hop, cx = 34;
    const Rt = (u, v) => [cx + u * Math.cos(tilt) - v * Math.sin(tilt), cy + u * Math.sin(tilt) + v * Math.cos(tilt)];
    const loc = (x, y) => [(x - cx) * Math.cos(tilt) + (y - cy) * Math.sin(tilt), -(x - cx) * Math.sin(tilt) + (y - cy) * Math.cos(tilt)];
    const oval = (u, v, rx, ry, fn, o) => F(cx - v * Math.sin(tilt) - rx - 1, cy + v - ry - 6, cx - v * Math.sin(tilt) + rx + 1, cy + v + ry + 6, (x, y, X, Y) => {
      const p = loc(x, y), nx = (p[0] - u) / rx, ny = (p[1] - v) / ry, d = nx * nx + ny * ny;
      return d > 1 ? null : fn(nx, ny, d, p, X, Y);
    }, o);
    // つば
    oval(0, 4.5, 24, 9.5, () => 13, 2);
    oval(0, 2, 24, 9.5, (nx, ny, d) => {
      if (d > 0.86) return ny < 0 ? 0 : 3;
      if ((Math.sqrt(d) * 11 % 1) < 0.22) return 14;
      return nx < -0.2 ? 1 : nx > 0.5 ? 7 : 3;
    }, 1);
    // クラウン
    F(cx - 19, cy - 19, cx + 19, cy + 10, (x, y, X, Y) => {
      const p = loc(x, y), u = p[0], v = p[1];
      if (Math.abs(u) > 16) return null;
      const e = 5.5 * Math.sqrt(1 - (u / 16) * (u / 16));
      if (v < -14 || v > e) return null;
      const shade = u < -11 ? 3 : u < -3 ? 0 : u < 6 ? 2 : u < 12 ? 6 : 10;
      if (v > e - 9) {
        const a = Math.asin(u / 16.01) - spin;
        const mark = ((a % (TAU / 6)) + TAU / 6) % (TAU / 6) < 0.16;
        if (v > e - 6 && v < e - 3) return mark ? 4 : u > 8 ? 12 : 8;
        return mark ? 6 : u < -5 && u > -10 ? 11 : 16;
      }
      return shade + ((Math.floor((u + spin * 6) / 2) + Math.floor(v / 2)) % 2 ? 0 : 4);
    }, 2);
    oval(0, -14, 16, 5.5, (nx, ny, d) => d > 0.7 ? (ny < 0 ? 0 : 2) : (Math.sqrt(d) * 5 + 0.2) % 2 < 0.6 ? 10 : 2, 1);
    // 帯の結び目
    const ka = spin - 0.7;
    if (Math.cos(ka) > 0.05) {
      const u = Math.sin(ka) * 14.5, v = 5.5 * Math.cos(ka) - 4.5, w = 0.35 + 0.65 * Math.cos(ka);
      const k = Rt(u, v);
      C(k[0], k[1], k[0] - 5 * w, k[1] + 7, 1.8, 16, 2, true);
      C(k[0], k[1], k[0] + 3 * w, k[1] + 8, 1.8, 16, 2, true);
      E(k[0], k[1], 3.6 * w + 0.6, 3.4, Q(1, 12), 2);
    }
    if (f >= 6 && f < 11) { star(11, 50, 2 + (f % 2)); glint(8, 45, 2); glint(15, 56, 2); }
    if (f >= 36 && f < 41) { const d = f - 36; for (const s of [-1, 1]) { glint(34 + s * (25 + d), 56 - d, 2); glint(34 + s * (23 + d), 60, 1); } }
    if (hop === 0 && f % 16 < 6) star(22, cy - 12, f % 16 < 3 ? 2 : 3);
  }

  return function(frame = 0) {
    g.fill(0);
    top.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N * TAU);
    drawTop();
    render();
    return canvas;
  };
})();
return boater_hat_mono;
},
function(){
const inverness_cape_mono = (() => {
  // 二重仕立てのインバネス　12fps・48コマ
  const S = 156, K = 2.2, O = 3, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffffbff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const g = new Uint8Array(S * S); // 0 透明 1 白 2 黒
  const mask = new Int32Array(S * S);
  const list = new Int32Array(S * S);
  let gen = 0, count = 0;
  const top = [];

  const px = u => O + u * K;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 濃さ 0=白 16=黒
  function put(x, y, tone) {
    const i = y * S + x;
    g[i] = BAYER[(y & 3) * 4 + (x & 3)] < tone ? 2 : 1;
    mask[i] = gen; list[count++] = i;
  }
  const clip = v => v < 1 ? 1 : v > S - 2 ? S - 2 : v;
  // o: 輪郭の太さ(px)。wht=true で白い縁
  function edge(o, wht) {
    if (!o) return;
    const col = wht ? 1 : 2;
    for (let k = 0; k < count; k++) {
      const i = list[k], x = i % S, y = (i / S) | 0;
      if (x > 0 && x < S - 1 && y > 0 && y < S - 1 && mask[i - 1] === gen && mask[i + 1] === gen && mask[i - S] === gen && mask[i + S] === gen) continue;
      for (let dy = -o; dy <= o; dy++) {
        for (let dx = -o; dx <= o; dx++) {
          if (Math.abs(dx) + Math.abs(dy) > o) continue;
          const xx = x + dx, yy = y + dy;
          if (xx < 0 || yy < 0 || xx >= S || yy >= S) continue;
          const j = yy * S + xx;
          if (mask[j] !== gen && g[j]) g[j] = col;
        }
      }
    }
  }
  const val = (tone, x, y, s, t) => typeof tone === "function" ? tone((x - O) / K, (y - O) / K, s, t, x, y) : tone;

  // 多角形
  function P(p, tone, o = 2, wht) {
    gen++; count = 0;
    const q = p.map(a => [px(a[0]), px(a[1])]);
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const v of q) { a = Math.min(a, v[0]); c = Math.max(c, v[0]); b = Math.min(b, v[1]); d = Math.max(d, v[1]); }
    const xs = [];
    for (let y = clip(Math.floor(b)); y <= clip(Math.ceil(d)); y++) {
      const ty = y + 0.02;
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const yi = q[i][1], yj = q[j][1];
        if ((yi > ty) !== (yj > ty)) xs.push((q[j][0] - q[i][0]) * (ty - yi) / (yj - yi) + q[i][0]);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = clip(Math.ceil(xs[k])); x <= clip(Math.floor(xs[k + 1])); x++) {
          const v = val(tone, x, y, (x - a) / (c - a || 1), (y - b) / (d - b || 1));
          if (v !== null) put(x, y, v);
        }
      }
    }
    edge(o, wht);
  }
  function R(x, y, w, h, tone, o = 2, wht) { P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], tone, o, wht); }
  // 楕円
  function E(cx, cy, rx, ry, tone, o = 2, wht) {
    gen++; count = 0;
    const X = px(cx), Y = px(cy), A = rx * K, B = ry * K;
    for (let y = clip(Math.ceil(Y - B)); y <= clip(Math.floor(Y + B)); y++) {
      const ny = (y - Y) / B, w = A * Math.sqrt(Math.max(0, 1 - ny * ny));
      for (let x = clip(Math.ceil(X - w)); x <= clip(Math.floor(X + w)); x++) {
        const v = val(tone, x, y, ((x - X) / A + 1) / 2, (ny + 1) / 2);
        if (v !== null) put(x, y, v);
      }
    }
    edge(o, wht);
  }
  // 太い線(丸端)
  function C(x0, y0, x1, y1, r, tone, o = 2, wht) {
    gen++; count = 0;
    const ax = px(x0), ay = px(y0), dx = px(x1) - ax, dy = px(y1) - ay, rr = r * K, L = dx * dx + dy * dy || 1;
    for (let y = clip(Math.floor(Math.min(ay, ay + dy) - rr)); y <= clip(Math.ceil(Math.max(ay, ay + dy) + rr)); y++) {
      for (let x = clip(Math.floor(Math.min(ax, ax + dx) - rr)); x <= clip(Math.ceil(Math.max(ax, ax + dx) + rr)); x++) {
        let h = ((x - ax) * dx + (y - ay) * dy) / L;
        h = h < 0 ? 0 : h > 1 ? 1 : h;
        const ex = x - ax - dx * h, ey = y - ay - dy * h;
        if (ex * ex + ey * ey > rr * rr) continue;
        const v = val(tone, x, y, 0.5 + (ex + ey) / (2.8 * rr || 1), h);
        if (v !== null) put(x, y, v);
      }
    }
    edge(o, wht);
  }
  // 任意形状 fn(u,v) は濃さか null
  function F(x0, y0, x1, y1, fn, o = 2, wht) {
    gen++; count = 0;
    for (let y = clip(Math.floor(px(y0))); y <= clip(Math.ceil(px(y1))); y++) {
      for (let x = clip(Math.floor(px(x0))); x <= clip(Math.ceil(px(x1))); x++) {
        const v = fn((x - O) / K, (y - O) / K, x, y);
        if (v !== null) put(x, y, v);
      }
    }
    edge(o, wht);
  }
  // 画素単位の細線。col 1=白 2=黒
  function L(p, col, w = 1) {
    const lo = -Math.floor((w - 1) / 2), hi = Math.floor(w / 2);
    for (let k = 1; k < p.length; k++) {
      const ax = px(p[k - 1][0]), ay = px(p[k - 1][1]), bx = px(p[k][0]), by = px(p[k][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(ax + (bx - ax) * i / n), y = Math.round(ay + (by - ay) * i / n);
        for (let a = lo; a <= hi; a++) for (let b = lo; b <= hi; b++) {
          if (x + a > 0 && y + b > 0 && x + a < S - 1 && y + b < S - 1) g[(y + b) * S + x + a] = col;
        }
      }
    }
  }
  function dot(u, v, col, s = 2) {
    const x = Math.round(px(u) - s / 2), y = Math.round(px(v) - s / 2);
    for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) {
      if (x + a > 0 && y + b > 0 && x + a < S - 1 && y + b < S - 1) g[(y + b) * S + x + a] = col;
    }
  }
  // 最前面の光(黒い縁つきの白)
  function glint(u, v, r = 1) { top.push([Math.round(px(u)), Math.round(px(v)), r, 0]); }
  function star(u, v, r) { top.push([Math.round(px(u)), Math.round(px(v)), Math.round(r * K), 1]); }
  function tset(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  function drawTop() {
    for (const pass of [2, 1]) {
      const e = pass === 2 ? 1 : 0;
      for (const [x, y, r, kind] of top) {
        if (kind) {
          for (let k = -r; k <= r; k++) {
            for (let a = -e; a <= e; a++) for (let b = -e; b <= e; b++) { tset(x + k + a, y + b, pass); tset(x + a, y + k + b, pass); }
          }
          for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) tset(x + a, y + b, pass);
        } else {
          const R2 = r + e;
          for (let a = -R2; a <= R2; a++) for (let b = -R2; b <= R2; b++) if (a * a + b * b <= R2 * R2 + e) tset(x + a, y + b, pass);
        }
      }
    }
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 陰影: H 円柱 / V 上が明るい / D 左上光 / Q 球
  const H = (a, b) => (u, v, s) => a + (b - a) * Math.min(1, Math.abs(s - 0.32) * 1.6);
  const V = (a, b) => (u, v, s, t) => a + (b - a) * t;
  const D = (a, b) => (u, v, s, t) => a + (b - a) * (s + t) / 2;
  const Q = (a, b) => (u, v, s, t) => {
    const nx = s * 2 - 1, ny = t * 2 - 1;
    const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return b + (a - b) * Math.max(0, Math.min(1, (l + 0.3) / 1.25));
  };

  function render() {
    for (let i = 0; i < g.length; i++) data[i] = g[i] === 2 ? BLACK : g[i] === 1 ? WHITE : 0;
    // 外周の太い主線
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] || (x > 1 && g[i - 2]) || (x < S - 2 && g[i + 2]) || (y > 1 && g[i - 2 * S]) || (y < S - 2 && g[i + 2 * S]) || g[i - S - 1] || g[i - S + 1] || g[i + S - 1] || g[i + S + 1]) data[i] = BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    const plaid = base => (u, v, s, tt, x, y) => {
      const a = x % 14 < 4, b = y % 14 < 4;
      if (x % 14 === 9 || y % 14 === 9) return 1;
      return Math.min(16, a && b ? 15 : a || b ? base + 4 : base - 2);
    };
    const gust = Math.max(0, Math.sin(t)) + 0.14 * Math.sin(t * 4);
    const lift = Math.max(0, gust);
    const flut = Math.sin(t * 3);
    P([[25, 12], [41, 12], [45, 30], [50 + lift * 3, 57 + flut], [42, 60], [34, 59], [24, 60], [16, 58], [22, 30]], plaid(9));
    L([[33.5, 34], [32.5, 59]], 2, 3); L([[35, 35], [34, 58]], 1, 1);
    L([[24, 40], [21, 56]], 2, 2); L([[43, 40], [46, 56]], 2, 2);
    for (let y = 40; y < 56; y += 6) E(36.5, y, 1.5, 1.5, 0, 2);
    const rx = 50 + lift * 8, ry = 36 - lift * 14;
    P([[34, 12], [24, 13], [18, 18], [10 - flut * 0.6, 34], [16, 37], [21, 35], [27, 38], [33, 33]], plaid(6), 2, true);
    L([[20, 20], [15, 34]], 2, 2); L([[26, 24], [25, 35]], 2, 2);
    if (lift > 0.15) {
      P([[44, 20], [rx + 1, ry], [rx - 3, ry + 4 + lift * 5], [49, 32], [46, 39], [40, 36]], (u, v, s, tt, x, y) => (x + y) % 6 < 2 ? 12 : 2);
    }
    const hem = [[rx + 2, ry - 1], [rx - 1, ry + 2], [47, 36 - lift * 10], [41, 37 - lift * 5], [35, 33]];
    P([[34, 12], [44, 13], [50, 18]].concat(hem), plaid(8), 2, true);
    L([[45, 19], [rx - 3, ry - 2]], 2, 2);
    L(hem.slice(1), 1, 1);
    L([[11, 33], [16, 35], [21, 33], [27, 36], [33, 31]], 1, 2);
    P([[25, 11], [28, 5], [34, 9], [40, 5], [43, 11], [38, 17], [34, 12], [30, 17]], D(9, 16), 2, true);
    L([[34, 13], [34, 33]], 2, 2);
    for (let y = 19; y < 32; y += 6) E(31, y, 1.5, 1.5, 0, 2);
    if (lift > 0.35) {
      const d = (f * 2) % 10;
      L([[4 + d * 0.6, 48], [9 + d * 0.6, 47.5]], 2, 2);
      L([[6 + d * 0.6, 54], [10 + d * 0.6, 54]], 2, 2);
    }
  }

  return function(frame = 0) {
    g.fill(0);
    top.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N * TAU);
    drawTop();
    render();
    return canvas;
  };
})();
return inverness_cape_mono;
},
function(){
const blue_hawaii_mono = (() => {
  // 青い常夏カクテル　12fps・48コマ
  const S = 156, K = 2.2, O = 3, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffffbff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const g = new Uint8Array(S * S); // 0 透明 1 白 2 黒
  const mask = new Int32Array(S * S);
  const list = new Int32Array(S * S);
  let gen = 0, count = 0;
  const top = [];

  const px = u => O + u * K;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 濃さ 0=白 16=黒
  function put(x, y, tone) {
    const i = y * S + x;
    g[i] = BAYER[(y & 3) * 4 + (x & 3)] < tone ? 2 : 1;
    mask[i] = gen; list[count++] = i;
  }
  const clip = v => v < 1 ? 1 : v > S - 2 ? S - 2 : v;
  // o: 輪郭の太さ(px)。wht=true で白い縁
  function edge(o, wht) {
    if (!o) return;
    const col = wht ? 1 : 2;
    for (let k = 0; k < count; k++) {
      const i = list[k], x = i % S, y = (i / S) | 0;
      if (x > 0 && x < S - 1 && y > 0 && y < S - 1 && mask[i - 1] === gen && mask[i + 1] === gen && mask[i - S] === gen && mask[i + S] === gen) continue;
      for (let dy = -o; dy <= o; dy++) {
        for (let dx = -o; dx <= o; dx++) {
          if (Math.abs(dx) + Math.abs(dy) > o) continue;
          const xx = x + dx, yy = y + dy;
          if (xx < 0 || yy < 0 || xx >= S || yy >= S) continue;
          const j = yy * S + xx;
          if (mask[j] !== gen && g[j]) g[j] = col;
        }
      }
    }
  }
  const val = (tone, x, y, s, t) => typeof tone === "function" ? tone((x - O) / K, (y - O) / K, s, t, x, y) : tone;

  // 多角形
  function P(p, tone, o = 2, wht) {
    gen++; count = 0;
    const q = p.map(a => [px(a[0]), px(a[1])]);
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const v of q) { a = Math.min(a, v[0]); c = Math.max(c, v[0]); b = Math.min(b, v[1]); d = Math.max(d, v[1]); }
    const xs = [];
    for (let y = clip(Math.floor(b)); y <= clip(Math.ceil(d)); y++) {
      const ty = y + 0.02;
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const yi = q[i][1], yj = q[j][1];
        if ((yi > ty) !== (yj > ty)) xs.push((q[j][0] - q[i][0]) * (ty - yi) / (yj - yi) + q[i][0]);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = clip(Math.ceil(xs[k])); x <= clip(Math.floor(xs[k + 1])); x++) {
          const v = val(tone, x, y, (x - a) / (c - a || 1), (y - b) / (d - b || 1));
          if (v !== null) put(x, y, v);
        }
      }
    }
    edge(o, wht);
  }
  function R(x, y, w, h, tone, o = 2, wht) { P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], tone, o, wht); }
  // 楕円
  function E(cx, cy, rx, ry, tone, o = 2, wht) {
    gen++; count = 0;
    const X = px(cx), Y = px(cy), A = rx * K, B = ry * K;
    for (let y = clip(Math.ceil(Y - B)); y <= clip(Math.floor(Y + B)); y++) {
      const ny = (y - Y) / B, w = A * Math.sqrt(Math.max(0, 1 - ny * ny));
      for (let x = clip(Math.ceil(X - w)); x <= clip(Math.floor(X + w)); x++) {
        const v = val(tone, x, y, ((x - X) / A + 1) / 2, (ny + 1) / 2);
        if (v !== null) put(x, y, v);
      }
    }
    edge(o, wht);
  }
  // 太い線(丸端)
  function C(x0, y0, x1, y1, r, tone, o = 2, wht) {
    gen++; count = 0;
    const ax = px(x0), ay = px(y0), dx = px(x1) - ax, dy = px(y1) - ay, rr = r * K, L = dx * dx + dy * dy || 1;
    for (let y = clip(Math.floor(Math.min(ay, ay + dy) - rr)); y <= clip(Math.ceil(Math.max(ay, ay + dy) + rr)); y++) {
      for (let x = clip(Math.floor(Math.min(ax, ax + dx) - rr)); x <= clip(Math.ceil(Math.max(ax, ax + dx) + rr)); x++) {
        let h = ((x - ax) * dx + (y - ay) * dy) / L;
        h = h < 0 ? 0 : h > 1 ? 1 : h;
        const ex = x - ax - dx * h, ey = y - ay - dy * h;
        if (ex * ex + ey * ey > rr * rr) continue;
        const v = val(tone, x, y, 0.5 + (ex + ey) / (2.8 * rr || 1), h);
        if (v !== null) put(x, y, v);
      }
    }
    edge(o, wht);
  }
  // 任意形状 fn(u,v) は濃さか null
  function F(x0, y0, x1, y1, fn, o = 2, wht) {
    gen++; count = 0;
    for (let y = clip(Math.floor(px(y0))); y <= clip(Math.ceil(px(y1))); y++) {
      for (let x = clip(Math.floor(px(x0))); x <= clip(Math.ceil(px(x1))); x++) {
        const v = fn((x - O) / K, (y - O) / K, x, y);
        if (v !== null) put(x, y, v);
      }
    }
    edge(o, wht);
  }
  // 画素単位の細線。col 1=白 2=黒
  function L(p, col, w = 1) {
    const lo = -Math.floor((w - 1) / 2), hi = Math.floor(w / 2);
    for (let k = 1; k < p.length; k++) {
      const ax = px(p[k - 1][0]), ay = px(p[k - 1][1]), bx = px(p[k][0]), by = px(p[k][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(ax + (bx - ax) * i / n), y = Math.round(ay + (by - ay) * i / n);
        for (let a = lo; a <= hi; a++) for (let b = lo; b <= hi; b++) {
          if (x + a > 0 && y + b > 0 && x + a < S - 1 && y + b < S - 1) g[(y + b) * S + x + a] = col;
        }
      }
    }
  }
  function dot(u, v, col, s = 2) {
    const x = Math.round(px(u) - s / 2), y = Math.round(px(v) - s / 2);
    for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) {
      if (x + a > 0 && y + b > 0 && x + a < S - 1 && y + b < S - 1) g[(y + b) * S + x + a] = col;
    }
  }
  // 最前面の光(黒い縁つきの白)
  function glint(u, v, r = 1) { top.push([Math.round(px(u)), Math.round(px(v)), r, 0]); }
  function star(u, v, r) { top.push([Math.round(px(u)), Math.round(px(v)), Math.round(r * K), 1]); }
  function tset(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  function drawTop() {
    for (const pass of [2, 1]) {
      const e = pass === 2 ? 1 : 0;
      for (const [x, y, r, kind] of top) {
        if (kind) {
          for (let k = -r; k <= r; k++) {
            for (let a = -e; a <= e; a++) for (let b = -e; b <= e; b++) { tset(x + k + a, y + b, pass); tset(x + a, y + k + b, pass); }
          }
          for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) tset(x + a, y + b, pass);
        } else {
          const R2 = r + e;
          for (let a = -R2; a <= R2; a++) for (let b = -R2; b <= R2; b++) if (a * a + b * b <= R2 * R2 + e) tset(x + a, y + b, pass);
        }
      }
    }
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 陰影: H 円柱 / V 上が明るい / D 左上光 / Q 球
  const H = (a, b) => (u, v, s) => a + (b - a) * Math.min(1, Math.abs(s - 0.32) * 1.6);
  const V = (a, b) => (u, v, s, t) => a + (b - a) * t;
  const D = (a, b) => (u, v, s, t) => a + (b - a) * (s + t) / 2;
  const Q = (a, b) => (u, v, s, t) => {
    const nx = s * 2 - 1, ny = t * 2 - 1;
    const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return b + (a - b) * Math.max(0, Math.min(1, (l + 0.3) / 1.25));
  };

  function render() {
    for (let i = 0; i < g.length; i++) data[i] = g[i] === 2 ? BLACK : g[i] === 1 ? WHITE : 0;
    // 外周の太い主線
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] || (x > 1 && g[i - 2]) || (x < S - 2 && g[i + 2]) || (y > 1 && g[i - 2 * S]) || (y < S - 2 && g[i + 2 * S]) || g[i - S - 1] || g[i - S + 1] || g[i + S - 1] || g[i + S + 1]) data[i] = BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    // 脚と台
    E(31, 57, 13, 3.8, Q(0, 8));
    R(29, 46, 4, 11, H(0, 9));
    // 杯
    F(13, 24, 49, 48, (x, y, X, Y) => {
      const nx = (x - 31) / 18, ny = (y - 32) / 16, d = nx * nx + ny * ny;
      if (d > 1 || y < 24) return null;
      const lv = 26.5 + Math.sin(x * 0.45 + t) * 0.8;
      if (y < lv) return d > 0.8 ? 4 : 0;
      if (d > 0.82) return nx < 0 ? 2 : 16;
      if (y < lv + 1.6) return 1;
      return Math.max(5, Math.min(15, 10 + nx * 5 + ny * 3));
    });
    // 氷
    for (const [x, y, p] of [[23, 31, 0], [36, 33, 2], [29, 37, 4]]) {
      const b = Math.sin(t * 2 + p);
      P([[x - 4, y - 2 + b], [x + 1, y - 4 + b], [x + 5, y - 1 + b], [x + 3, y + 4 + b], [x - 3, y + 3 + b]], D(0, 7), 1);
      L([[x - 2, y - 1 + b], [x + 1, y - 2 + b], [x + 1, y + 2 + b]], 2);
    }
    for (let i = 0; i < 9; i++) {
      const y = 44 - ((f * (i % 2 + 1) * 17 / N + i * 5) % 17);
      const x = 21 + (i * 7) % 22 + Math.sin(t * 2 + i);
      dot(x, y, 1, i % 3 ? 2 : 3);
    }
    L([[17, 31], [18, 37], [22, 42]], 1, 2);
    const rim = [];
    for (let i = 0; i <= 48; i++) { const a = i * TAU / 48; rim.push([31 + Math.cos(a) * 16, 24 + Math.sin(a) * 2.2]); }
    L(rim, 2, 3); L(rim, 1, 1);
    // 傘
    const hx = 43, hy = 12;
    C(hx, hy, 36, 30, 0.9, 6, 1);
    const spin = f / N * 4;
    F(hx - 15, hy - 9, hx + 15, hy + 6, (x, y, X, Y) => {
      const u = (x - hx) / 14, v = y - hy;
      if (Math.abs(u) > 1) return null;
      const topY = -8 * (1 - u * u);
      const botY = 1 + 2 * Math.sqrt(1 - u * u) - Math.abs(Math.sin((Math.asin(u) / Math.PI + 0.5) * 6 * Math.PI)) * 1.6;
      if (v < topY || v > botY) return null;
      const ang = Math.asin(Math.max(-1, Math.min(1, u / Math.max(0.15, Math.min(1, (v - topY + 1) / (botY - topY + 1))))));
      const sg = Math.floor(ang / Math.PI * 6 + spin + 60);
      return sg % 2 ? (u > 0.45 ? 16 : 13) : (u > 0.45 ? 5 : 0);
    });
    C(hx, hy - 8, hx, hy - 10, 0.9, 16, 1, true);
    // パイン片
    P([[6, 14], [20, 22], [17, 29], [12, 30], [7, 27], [5, 21]], D(0, 7));
    L([[6, 15], [5, 21], [7, 27], [12, 30]], 2, 2);
    for (const [x, y] of [[9, 20], [12, 23], [10, 25], [15, 25], [12, 19], [16, 22]]) { L([[x, y], [x + 1.4, y + 1.4]], 2, 2); }
    P([[7, 15], [6, 7], [10, 12], [12, 6], [13, 13], [18, 9], [14, 18]], H(8, 15), 2, true);
    // 紫の花
    const fx0 = 47, fy0 = 28;
    for (let i = 0; i < 5; i++) {
      const a = i * TAU / 5 - 1.4 + Math.sin(t) * 0.12;
      E(fx0 + Math.cos(a) * 4.5, fy0 + Math.sin(a) * 4.5, 3.6, 3.6, Q(3, 13), 1);
    }
    E(fx0, fy0, 2.2, 2.2, 0, 2);
    if (f % 24 < 8) star(20, 33, f % 24 < 4 ? 2 : 3);
  }

  return function(frame = 0) {
    g.fill(0);
    top.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N * TAU);
    drawTop();
    render();
    return canvas;
  };
})();
return blue_hawaii_mono;
},
function(){
const cider_bottle_glass_mono = (() => {
  // りんごの発泡酒シードル　12fps・48コマ
  const S = 156, K = 2.2, O = 3, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffffbff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const g = new Uint8Array(S * S); // 0 透明 1 白 2 黒
  const mask = new Int32Array(S * S);
  const list = new Int32Array(S * S);
  let gen = 0, count = 0;
  const top = [];

  const px = u => O + u * K;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 濃さ 0=白 16=黒
  function put(x, y, tone) {
    const i = y * S + x;
    g[i] = BAYER[(y & 3) * 4 + (x & 3)] < tone ? 2 : 1;
    mask[i] = gen; list[count++] = i;
  }
  const clip = v => v < 1 ? 1 : v > S - 2 ? S - 2 : v;
  // o: 輪郭の太さ(px)。wht=true で白い縁
  function edge(o, wht) {
    if (!o) return;
    const col = wht ? 1 : 2;
    for (let k = 0; k < count; k++) {
      const i = list[k], x = i % S, y = (i / S) | 0;
      if (x > 0 && x < S - 1 && y > 0 && y < S - 1 && mask[i - 1] === gen && mask[i + 1] === gen && mask[i - S] === gen && mask[i + S] === gen) continue;
      for (let dy = -o; dy <= o; dy++) {
        for (let dx = -o; dx <= o; dx++) {
          if (Math.abs(dx) + Math.abs(dy) > o) continue;
          const xx = x + dx, yy = y + dy;
          if (xx < 0 || yy < 0 || xx >= S || yy >= S) continue;
          const j = yy * S + xx;
          if (mask[j] !== gen && g[j]) g[j] = col;
        }
      }
    }
  }
  const val = (tone, x, y, s, t) => typeof tone === "function" ? tone((x - O) / K, (y - O) / K, s, t, x, y) : tone;

  // 多角形
  function P(p, tone, o = 2, wht) {
    gen++; count = 0;
    const q = p.map(a => [px(a[0]), px(a[1])]);
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const v of q) { a = Math.min(a, v[0]); c = Math.max(c, v[0]); b = Math.min(b, v[1]); d = Math.max(d, v[1]); }
    const xs = [];
    for (let y = clip(Math.floor(b)); y <= clip(Math.ceil(d)); y++) {
      const ty = y + 0.02;
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const yi = q[i][1], yj = q[j][1];
        if ((yi > ty) !== (yj > ty)) xs.push((q[j][0] - q[i][0]) * (ty - yi) / (yj - yi) + q[i][0]);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = clip(Math.ceil(xs[k])); x <= clip(Math.floor(xs[k + 1])); x++) {
          const v = val(tone, x, y, (x - a) / (c - a || 1), (y - b) / (d - b || 1));
          if (v !== null) put(x, y, v);
        }
      }
    }
    edge(o, wht);
  }
  function R(x, y, w, h, tone, o = 2, wht) { P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], tone, o, wht); }
  // 楕円
  function E(cx, cy, rx, ry, tone, o = 2, wht) {
    gen++; count = 0;
    const X = px(cx), Y = px(cy), A = rx * K, B = ry * K;
    for (let y = clip(Math.ceil(Y - B)); y <= clip(Math.floor(Y + B)); y++) {
      const ny = (y - Y) / B, w = A * Math.sqrt(Math.max(0, 1 - ny * ny));
      for (let x = clip(Math.ceil(X - w)); x <= clip(Math.floor(X + w)); x++) {
        const v = val(tone, x, y, ((x - X) / A + 1) / 2, (ny + 1) / 2);
        if (v !== null) put(x, y, v);
      }
    }
    edge(o, wht);
  }
  // 太い線(丸端)
  function C(x0, y0, x1, y1, r, tone, o = 2, wht) {
    gen++; count = 0;
    const ax = px(x0), ay = px(y0), dx = px(x1) - ax, dy = px(y1) - ay, rr = r * K, L = dx * dx + dy * dy || 1;
    for (let y = clip(Math.floor(Math.min(ay, ay + dy) - rr)); y <= clip(Math.ceil(Math.max(ay, ay + dy) + rr)); y++) {
      for (let x = clip(Math.floor(Math.min(ax, ax + dx) - rr)); x <= clip(Math.ceil(Math.max(ax, ax + dx) + rr)); x++) {
        let h = ((x - ax) * dx + (y - ay) * dy) / L;
        h = h < 0 ? 0 : h > 1 ? 1 : h;
        const ex = x - ax - dx * h, ey = y - ay - dy * h;
        if (ex * ex + ey * ey > rr * rr) continue;
        const v = val(tone, x, y, 0.5 + (ex + ey) / (2.8 * rr || 1), h);
        if (v !== null) put(x, y, v);
      }
    }
    edge(o, wht);
  }
  // 任意形状 fn(u,v) は濃さか null
  function F(x0, y0, x1, y1, fn, o = 2, wht) {
    gen++; count = 0;
    for (let y = clip(Math.floor(px(y0))); y <= clip(Math.ceil(px(y1))); y++) {
      for (let x = clip(Math.floor(px(x0))); x <= clip(Math.ceil(px(x1))); x++) {
        const v = fn((x - O) / K, (y - O) / K, x, y);
        if (v !== null) put(x, y, v);
      }
    }
    edge(o, wht);
  }
  // 画素単位の細線。col 1=白 2=黒
  function L(p, col, w = 1) {
    const lo = -Math.floor((w - 1) / 2), hi = Math.floor(w / 2);
    for (let k = 1; k < p.length; k++) {
      const ax = px(p[k - 1][0]), ay = px(p[k - 1][1]), bx = px(p[k][0]), by = px(p[k][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(ax + (bx - ax) * i / n), y = Math.round(ay + (by - ay) * i / n);
        for (let a = lo; a <= hi; a++) for (let b = lo; b <= hi; b++) {
          if (x + a > 0 && y + b > 0 && x + a < S - 1 && y + b < S - 1) g[(y + b) * S + x + a] = col;
        }
      }
    }
  }
  function dot(u, v, col, s = 2) {
    const x = Math.round(px(u) - s / 2), y = Math.round(px(v) - s / 2);
    for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) {
      if (x + a > 0 && y + b > 0 && x + a < S - 1 && y + b < S - 1) g[(y + b) * S + x + a] = col;
    }
  }
  // 最前面の光(黒い縁つきの白)
  function glint(u, v, r = 1) { top.push([Math.round(px(u)), Math.round(px(v)), r, 0]); }
  function star(u, v, r) { top.push([Math.round(px(u)), Math.round(px(v)), Math.round(r * K), 1]); }
  function tset(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  function drawTop() {
    for (const pass of [2, 1]) {
      const e = pass === 2 ? 1 : 0;
      for (const [x, y, r, kind] of top) {
        if (kind) {
          for (let k = -r; k <= r; k++) {
            for (let a = -e; a <= e; a++) for (let b = -e; b <= e; b++) { tset(x + k + a, y + b, pass); tset(x + a, y + k + b, pass); }
          }
          for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) tset(x + a, y + b, pass);
        } else {
          const R2 = r + e;
          for (let a = -R2; a <= R2; a++) for (let b = -R2; b <= R2; b++) if (a * a + b * b <= R2 * R2 + e) tset(x + a, y + b, pass);
        }
      }
    }
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 陰影: H 円柱 / V 上が明るい / D 左上光 / Q 球
  const H = (a, b) => (u, v, s) => a + (b - a) * Math.min(1, Math.abs(s - 0.32) * 1.6);
  const V = (a, b) => (u, v, s, t) => a + (b - a) * t;
  const D = (a, b) => (u, v, s, t) => a + (b - a) * (s + t) / 2;
  const Q = (a, b) => (u, v, s, t) => {
    const nx = s * 2 - 1, ny = t * 2 - 1;
    const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return b + (a - b) * Math.max(0, Math.min(1, (l + 0.3) / 1.25));
  };

  function render() {
    for (let i = 0; i < g.length; i++) data[i] = g[i] === 2 ? BLACK : g[i] === 1 ? WHITE : 0;
    // 外周の太い主線
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] || (x > 1 && g[i - 2]) || (x < S - 2 && g[i + 2]) || (y > 1 && g[i - 2 * S]) || (y < S - 2 && g[i + 2 * S]) || g[i - S - 1] || g[i - S + 1] || g[i + S - 1] || g[i + S + 1]) data[i] = BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    // 瓶
    const A = 0.42;
    const Rb = p => rot(p, 41, 14, A);
    P(Rb([[24, 11.5], [31, 11.5], [36, 8], [56, 8], [58, 10], [58, 19], [56, 21], [36, 21], [31, 17.5], [24, 17.5]]), (x, y) => {
      const v = (y - 14 - (x - 41) * Math.tan(A)) * Math.cos(A);
      return v < -4 ? 9 : v < -2 ? 1 : v < 2 ? 11 : v < 5 ? 14 : 16;
    });
    P(Rb([[39, 9], [52, 9], [52, 20], [39, 20]]), H(0, 6), 2, true);
    const lab = Rb([[45.5, 14.5]])[0];
    E(lab[0], lab[1], 3, 3, Q(5, 14), 1);
    C(lab[0], lab[1] - 3, lab[0] + 1, lab[1] - 5, 0.5, 16, 0);
    P(Rb([[23, 10.5], [26, 10.5], [26, 18.5], [23, 18.5]]), 7);
    const m = Rb([[22.5, 14.5]])[0];
    // 椀の奥
    E(27, 44, 20, 6, D(2, 10));
    E(27, 44, 17, 4.4, 4, 2);
    // 注がれる液
    const pts = [];
    for (let i = 0; i <= 10; i++) {
      const u = i / 10;
      pts.push([m[0] - 6 * u + Math.sin(u * 9 - t * 4) * 0.5 * u, m[1] + (44 - m[1]) * u * u * 0.55 + (44 - m[1]) * u * 0.45]);
    }
    L(pts, 2, 8); L(pts, 1, 4);
    for (let i = 0; i < 4; i++) { const p = pts[Math.floor((f / 3 + i * 3) % 11)]; dot(p[0] + 0.3, p[1], 2, 2); }
    const end = pts[10];
    for (let i = 0; i < 7; i++) {
      const r = 1.7 + Math.sin(t * 3 + i * 2.1) * 0.7;
      E(end[0] - 6 + i * 2, 43.5 + (i % 2), r, r * 0.8, 0, 1);
    }
    for (let i = 0; i < 6; i++) {
      const u = ((f + i * 8) % 16) / 16, s = i % 2 ? 1 : -1;
      glint(end[0] + s * u * (6 + i), 42 - Math.sin(u * Math.PI) * (5 + i % 3 * 2), 1);
    }
    // 椀の手前
    P([[7, 44], [9, 46.5], [15, 49], [27, 50.5], [39, 49], [45, 46.5], [47, 44], [45, 52], [39, 57], [33, 58], [32, 61], [22, 61], [21, 58], [15, 57], [9, 52]], H(0, 12));
    L([[9, 45], [15, 48], [27, 50], [39, 48], [45, 45]], 1, 2);
    L([[12, 53], [18, 55], [27, 56], [36, 55], [42, 53]], 2, 2);
    for (let x = 15; x < 42; x += 5) dot(x, 53, 2, 3);
    // りんご
    E(49, 52, 9, 8.5, Q(3, 16), 2, true);
    E(55.5, 53, 6, 7.5, Q(5, 16), 1, true);
    L([[52, 45], [52, 46.5], [51, 47.5]], 2, 2);
    C(52, 45, 54, 40, 0.8, 16, 1, true);
    P([[54, 42], [58, 38], [61, 39], [59, 43]], D(4, 12));
    E(46, 49, 2, 2.4, 0, 0);
    if (f % 16 < 6) star(46, 49, f % 16 < 3 ? 2 : 3);
  }

  return function(frame = 0) {
    g.fill(0);
    top.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N * TAU);
    drawTop();
    render();
    return canvas;
  };
})();
return cider_bottle_glass_mono;
},
function(){
const buttered_rum_mono = (() => {
  // ホットバタードラム　12fps・48コマ
  const S = 156, K = 2.2, O = 3, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffffbff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const g = new Uint8Array(S * S); // 0 透明 1 白 2 黒
  const mask = new Int32Array(S * S);
  const list = new Int32Array(S * S);
  let gen = 0, count = 0;
  const top = [];

  const px = u => O + u * K;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 濃さ 0=白 16=黒
  function put(x, y, tone) {
    const i = y * S + x;
    g[i] = BAYER[(y & 3) * 4 + (x & 3)] < tone ? 2 : 1;
    mask[i] = gen; list[count++] = i;
  }
  const clip = v => v < 1 ? 1 : v > S - 2 ? S - 2 : v;
  // o: 輪郭の太さ(px)。wht=true で白い縁
  function edge(o, wht) {
    if (!o) return;
    const col = wht ? 1 : 2;
    for (let k = 0; k < count; k++) {
      const i = list[k], x = i % S, y = (i / S) | 0;
      if (x > 0 && x < S - 1 && y > 0 && y < S - 1 && mask[i - 1] === gen && mask[i + 1] === gen && mask[i - S] === gen && mask[i + S] === gen) continue;
      for (let dy = -o; dy <= o; dy++) {
        for (let dx = -o; dx <= o; dx++) {
          if (Math.abs(dx) + Math.abs(dy) > o) continue;
          const xx = x + dx, yy = y + dy;
          if (xx < 0 || yy < 0 || xx >= S || yy >= S) continue;
          const j = yy * S + xx;
          if (mask[j] !== gen && g[j]) g[j] = col;
        }
      }
    }
  }
  const val = (tone, x, y, s, t) => typeof tone === "function" ? tone((x - O) / K, (y - O) / K, s, t, x, y) : tone;

  // 多角形
  function P(p, tone, o = 2, wht) {
    gen++; count = 0;
    const q = p.map(a => [px(a[0]), px(a[1])]);
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const v of q) { a = Math.min(a, v[0]); c = Math.max(c, v[0]); b = Math.min(b, v[1]); d = Math.max(d, v[1]); }
    const xs = [];
    for (let y = clip(Math.floor(b)); y <= clip(Math.ceil(d)); y++) {
      const ty = y + 0.02;
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const yi = q[i][1], yj = q[j][1];
        if ((yi > ty) !== (yj > ty)) xs.push((q[j][0] - q[i][0]) * (ty - yi) / (yj - yi) + q[i][0]);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = clip(Math.ceil(xs[k])); x <= clip(Math.floor(xs[k + 1])); x++) {
          const v = val(tone, x, y, (x - a) / (c - a || 1), (y - b) / (d - b || 1));
          if (v !== null) put(x, y, v);
        }
      }
    }
    edge(o, wht);
  }
  function R(x, y, w, h, tone, o = 2, wht) { P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], tone, o, wht); }
  // 楕円
  function E(cx, cy, rx, ry, tone, o = 2, wht) {
    gen++; count = 0;
    const X = px(cx), Y = px(cy), A = rx * K, B = ry * K;
    for (let y = clip(Math.ceil(Y - B)); y <= clip(Math.floor(Y + B)); y++) {
      const ny = (y - Y) / B, w = A * Math.sqrt(Math.max(0, 1 - ny * ny));
      for (let x = clip(Math.ceil(X - w)); x <= clip(Math.floor(X + w)); x++) {
        const v = val(tone, x, y, ((x - X) / A + 1) / 2, (ny + 1) / 2);
        if (v !== null) put(x, y, v);
      }
    }
    edge(o, wht);
  }
  // 太い線(丸端)
  function C(x0, y0, x1, y1, r, tone, o = 2, wht) {
    gen++; count = 0;
    const ax = px(x0), ay = px(y0), dx = px(x1) - ax, dy = px(y1) - ay, rr = r * K, L = dx * dx + dy * dy || 1;
    for (let y = clip(Math.floor(Math.min(ay, ay + dy) - rr)); y <= clip(Math.ceil(Math.max(ay, ay + dy) + rr)); y++) {
      for (let x = clip(Math.floor(Math.min(ax, ax + dx) - rr)); x <= clip(Math.ceil(Math.max(ax, ax + dx) + rr)); x++) {
        let h = ((x - ax) * dx + (y - ay) * dy) / L;
        h = h < 0 ? 0 : h > 1 ? 1 : h;
        const ex = x - ax - dx * h, ey = y - ay - dy * h;
        if (ex * ex + ey * ey > rr * rr) continue;
        const v = val(tone, x, y, 0.5 + (ex + ey) / (2.8 * rr || 1), h);
        if (v !== null) put(x, y, v);
      }
    }
    edge(o, wht);
  }
  // 任意形状 fn(u,v) は濃さか null
  function F(x0, y0, x1, y1, fn, o = 2, wht) {
    gen++; count = 0;
    for (let y = clip(Math.floor(px(y0))); y <= clip(Math.ceil(px(y1))); y++) {
      for (let x = clip(Math.floor(px(x0))); x <= clip(Math.ceil(px(x1))); x++) {
        const v = fn((x - O) / K, (y - O) / K, x, y);
        if (v !== null) put(x, y, v);
      }
    }
    edge(o, wht);
  }
  // 画素単位の細線。col 1=白 2=黒
  function L(p, col, w = 1) {
    const lo = -Math.floor((w - 1) / 2), hi = Math.floor(w / 2);
    for (let k = 1; k < p.length; k++) {
      const ax = px(p[k - 1][0]), ay = px(p[k - 1][1]), bx = px(p[k][0]), by = px(p[k][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(ax + (bx - ax) * i / n), y = Math.round(ay + (by - ay) * i / n);
        for (let a = lo; a <= hi; a++) for (let b = lo; b <= hi; b++) {
          if (x + a > 0 && y + b > 0 && x + a < S - 1 && y + b < S - 1) g[(y + b) * S + x + a] = col;
        }
      }
    }
  }
  function dot(u, v, col, s = 2) {
    const x = Math.round(px(u) - s / 2), y = Math.round(px(v) - s / 2);
    for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) {
      if (x + a > 0 && y + b > 0 && x + a < S - 1 && y + b < S - 1) g[(y + b) * S + x + a] = col;
    }
  }
  // 最前面の光(黒い縁つきの白)
  function glint(u, v, r = 1) { top.push([Math.round(px(u)), Math.round(px(v)), r, 0]); }
  function star(u, v, r) { top.push([Math.round(px(u)), Math.round(px(v)), Math.round(r * K), 1]); }
  function tset(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  function drawTop() {
    for (const pass of [2, 1]) {
      const e = pass === 2 ? 1 : 0;
      for (const [x, y, r, kind] of top) {
        if (kind) {
          for (let k = -r; k <= r; k++) {
            for (let a = -e; a <= e; a++) for (let b = -e; b <= e; b++) { tset(x + k + a, y + b, pass); tset(x + a, y + k + b, pass); }
          }
          for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) tset(x + a, y + b, pass);
        } else {
          const R2 = r + e;
          for (let a = -R2; a <= R2; a++) for (let b = -R2; b <= R2; b++) if (a * a + b * b <= R2 * R2 + e) tset(x + a, y + b, pass);
        }
      }
    }
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 陰影: H 円柱 / V 上が明るい / D 左上光 / Q 球
  const H = (a, b) => (u, v, s) => a + (b - a) * Math.min(1, Math.abs(s - 0.32) * 1.6);
  const V = (a, b) => (u, v, s, t) => a + (b - a) * t;
  const D = (a, b) => (u, v, s, t) => a + (b - a) * (s + t) / 2;
  const Q = (a, b) => (u, v, s, t) => {
    const nx = s * 2 - 1, ny = t * 2 - 1;
    const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return b + (a - b) * Math.max(0, Math.min(1, (l + 0.3) / 1.25));
  };

  function render() {
    for (let i = 0; i < g.length; i++) data[i] = g[i] === 2 ? BLACK : g[i] === 1 ? WHITE : 0;
    // 外周の太い主線
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] || (x > 1 && g[i - 2]) || (x < S - 2 && g[i + 2]) || (y > 1 && g[i - 2 * S]) || (y < S - 2 && g[i + 2 * S]) || g[i - S - 1] || g[i - S + 1] || g[i + S - 1] || g[i + S + 1]) data[i] = BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    // 取っ手
    F(38, 29, 59, 55, (x, y) => {
      const nx = (x - 44) / 14, ny = (y - 42) / 12, ix = (x - 44) / 8, iy = (y - 42) / 7;
      if (x < 44 || nx * nx + ny * ny > 1 || ix * ix + iy * iy < 1) return null;
      return y < 36 ? 0 : y < 45 ? 2 : 7;
    });
    // 杯
    F(10, 27, 47, 61, (x, y, X, Y) => {
      if (x < 11 || x > 46) return null;
      const b = 57 + 3.5 * Math.sqrt(Math.max(0, 1 - Math.pow((x - 28.5) / 17.5, 2)));
      if (y < 29 || y > b) return null;
      const u = (x - 11) / 35;
      if (y > b - 4) return u < 0.3 ? 0 : u < 0.7 ? 3 : 7;
      if (x < 13 || x > 44) return x < 13 ? 0 : 6;
      return u < 0.12 ? 8 : u < 0.28 ? 4 : u < 0.55 ? 9 : u < 0.8 ? 12 : 15;
    });
    L([[11, 53], [18, 55.5], [28.5, 57], [40, 55.5], [46, 53]], 2, 2);
    L([[16, 36], [16, 51]], 1, 3); L([[19.5, 37], [19.5, 45]], 1, 2); L([[19.5, 48], [19.5, 52]], 1, 2);
    for (let i = 0; i < 7; i++) { const x = 22 + (i * 7) % 20, y = 53 - ((f * 16 / N + i * 6) % 16); dot(x, y, 1, 3); dot(x + 0.3, y + 0.3, 2, 1); }
    E(28.5, 30, 17.5, 5.5, 0);
    E(28.5, 30.5, 15.5, 4.2, D(5, 12), 2);
    // 肉桂棒
    C(38, 30, 50, 12, 2.4, H(2, 14), 2, true);
    L([[38, 29], [49, 13]], 2, 2); L([[39.5, 30], [50.5, 14]], 2);
    E(50.5, 11.5, 2.4, 2.4, 3, 2);
    E(50.5, 11.5, 1, 1, 16, 0);
    // 溶けるバター
    const melt = (1 - Math.cos(t)) / 2;
    E(25, 31, 6 + melt * 6, 2 + melt * 1.4, 1, 1);
    const w = 6.5 - melt * 2, h = 6 - melt * 2.5;
    const cx = 25 + Math.sin(t) * 2;
    const c = [0, 1, 2, 3].map(i => [cx + Math.cos(t + i * Math.PI / 2) * w, 27.5 + melt * 2 + Math.sin(t + i * Math.PI / 2) * w * 0.4]);
    for (let i = 0; i < 4; i++) {
      const p = c[i], q = c[(i + 1) % 4];
      if (p[1] + q[1] > 2 * (27.5 + melt * 2) - 0.01) {
        P([p, q, [q[0], q[1] + h], [p[0], p[1] + h]], p[0] + q[0] > 2 * cx + 1 ? 3 : 8, 2);
      }
    }
    P(c, 0, 2);
    // 湯気
    for (let k = 0; k < 3; k++) {
      for (let i = 0; i < 16; i++) {
        const y = 22 - i;
        if ((i + 32 - Math.floor(f * 32 / N) - k * 5) % 16 > 9 || y < 4) continue;
        glint(15 + k * 9 + Math.sin(i * 0.42 - t * 2 + k * 2) * 2.4, y, 1);
      }
    }
  }

  return function(frame = 0) {
    g.fill(0);
    top.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N * TAU);
    drawTop();
    render();
    return canvas;
  };
})();
return buttered_rum_mono;
},
function(){
const honey_lemonade_jar_mono = (() => {
  // はちみつレモンの仕込み湯　12fps・48コマ
  const S = 156, K = 2.2, O = 3, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffffbff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const g = new Uint8Array(S * S); // 0 透明 1 白 2 黒
  const mask = new Int32Array(S * S);
  const list = new Int32Array(S * S);
  let gen = 0, count = 0;
  const top = [];

  const px = u => O + u * K;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 濃さ 0=白 16=黒
  function put(x, y, tone) {
    const i = y * S + x;
    g[i] = BAYER[(y & 3) * 4 + (x & 3)] < tone ? 2 : 1;
    mask[i] = gen; list[count++] = i;
  }
  const clip = v => v < 1 ? 1 : v > S - 2 ? S - 2 : v;
  // o: 輪郭の太さ(px)。wht=true で白い縁
  function edge(o, wht) {
    if (!o) return;
    const col = wht ? 1 : 2;
    for (let k = 0; k < count; k++) {
      const i = list[k], x = i % S, y = (i / S) | 0;
      if (x > 0 && x < S - 1 && y > 0 && y < S - 1 && mask[i - 1] === gen && mask[i + 1] === gen && mask[i - S] === gen && mask[i + S] === gen) continue;
      for (let dy = -o; dy <= o; dy++) {
        for (let dx = -o; dx <= o; dx++) {
          if (Math.abs(dx) + Math.abs(dy) > o) continue;
          const xx = x + dx, yy = y + dy;
          if (xx < 0 || yy < 0 || xx >= S || yy >= S) continue;
          const j = yy * S + xx;
          if (mask[j] !== gen && g[j]) g[j] = col;
        }
      }
    }
  }
  const val = (tone, x, y, s, t) => typeof tone === "function" ? tone((x - O) / K, (y - O) / K, s, t, x, y) : tone;

  // 多角形
  function P(p, tone, o = 2, wht) {
    gen++; count = 0;
    const q = p.map(a => [px(a[0]), px(a[1])]);
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const v of q) { a = Math.min(a, v[0]); c = Math.max(c, v[0]); b = Math.min(b, v[1]); d = Math.max(d, v[1]); }
    const xs = [];
    for (let y = clip(Math.floor(b)); y <= clip(Math.ceil(d)); y++) {
      const ty = y + 0.02;
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const yi = q[i][1], yj = q[j][1];
        if ((yi > ty) !== (yj > ty)) xs.push((q[j][0] - q[i][0]) * (ty - yi) / (yj - yi) + q[i][0]);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = clip(Math.ceil(xs[k])); x <= clip(Math.floor(xs[k + 1])); x++) {
          const v = val(tone, x, y, (x - a) / (c - a || 1), (y - b) / (d - b || 1));
          if (v !== null) put(x, y, v);
        }
      }
    }
    edge(o, wht);
  }
  function R(x, y, w, h, tone, o = 2, wht) { P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], tone, o, wht); }
  // 楕円
  function E(cx, cy, rx, ry, tone, o = 2, wht) {
    gen++; count = 0;
    const X = px(cx), Y = px(cy), A = rx * K, B = ry * K;
    for (let y = clip(Math.ceil(Y - B)); y <= clip(Math.floor(Y + B)); y++) {
      const ny = (y - Y) / B, w = A * Math.sqrt(Math.max(0, 1 - ny * ny));
      for (let x = clip(Math.ceil(X - w)); x <= clip(Math.floor(X + w)); x++) {
        const v = val(tone, x, y, ((x - X) / A + 1) / 2, (ny + 1) / 2);
        if (v !== null) put(x, y, v);
      }
    }
    edge(o, wht);
  }
  // 太い線(丸端)
  function C(x0, y0, x1, y1, r, tone, o = 2, wht) {
    gen++; count = 0;
    const ax = px(x0), ay = px(y0), dx = px(x1) - ax, dy = px(y1) - ay, rr = r * K, L = dx * dx + dy * dy || 1;
    for (let y = clip(Math.floor(Math.min(ay, ay + dy) - rr)); y <= clip(Math.ceil(Math.max(ay, ay + dy) + rr)); y++) {
      for (let x = clip(Math.floor(Math.min(ax, ax + dx) - rr)); x <= clip(Math.ceil(Math.max(ax, ax + dx) + rr)); x++) {
        let h = ((x - ax) * dx + (y - ay) * dy) / L;
        h = h < 0 ? 0 : h > 1 ? 1 : h;
        const ex = x - ax - dx * h, ey = y - ay - dy * h;
        if (ex * ex + ey * ey > rr * rr) continue;
        const v = val(tone, x, y, 0.5 + (ex + ey) / (2.8 * rr || 1), h);
        if (v !== null) put(x, y, v);
      }
    }
    edge(o, wht);
  }
  // 任意形状 fn(u,v) は濃さか null
  function F(x0, y0, x1, y1, fn, o = 2, wht) {
    gen++; count = 0;
    for (let y = clip(Math.floor(px(y0))); y <= clip(Math.ceil(px(y1))); y++) {
      for (let x = clip(Math.floor(px(x0))); x <= clip(Math.ceil(px(x1))); x++) {
        const v = fn((x - O) / K, (y - O) / K, x, y);
        if (v !== null) put(x, y, v);
      }
    }
    edge(o, wht);
  }
  // 画素単位の細線。col 1=白 2=黒
  function L(p, col, w = 1) {
    const lo = -Math.floor((w - 1) / 2), hi = Math.floor(w / 2);
    for (let k = 1; k < p.length; k++) {
      const ax = px(p[k - 1][0]), ay = px(p[k - 1][1]), bx = px(p[k][0]), by = px(p[k][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(ax + (bx - ax) * i / n), y = Math.round(ay + (by - ay) * i / n);
        for (let a = lo; a <= hi; a++) for (let b = lo; b <= hi; b++) {
          if (x + a > 0 && y + b > 0 && x + a < S - 1 && y + b < S - 1) g[(y + b) * S + x + a] = col;
        }
      }
    }
  }
  function dot(u, v, col, s = 2) {
    const x = Math.round(px(u) - s / 2), y = Math.round(px(v) - s / 2);
    for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) {
      if (x + a > 0 && y + b > 0 && x + a < S - 1 && y + b < S - 1) g[(y + b) * S + x + a] = col;
    }
  }
  // 最前面の光(黒い縁つきの白)
  function glint(u, v, r = 1) { top.push([Math.round(px(u)), Math.round(px(v)), r, 0]); }
  function star(u, v, r) { top.push([Math.round(px(u)), Math.round(px(v)), Math.round(r * K), 1]); }
  function tset(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  function drawTop() {
    for (const pass of [2, 1]) {
      const e = pass === 2 ? 1 : 0;
      for (const [x, y, r, kind] of top) {
        if (kind) {
          for (let k = -r; k <= r; k++) {
            for (let a = -e; a <= e; a++) for (let b = -e; b <= e; b++) { tset(x + k + a, y + b, pass); tset(x + a, y + k + b, pass); }
          }
          for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) tset(x + a, y + b, pass);
        } else {
          const R2 = r + e;
          for (let a = -R2; a <= R2; a++) for (let b = -R2; b <= R2; b++) if (a * a + b * b <= R2 * R2 + e) tset(x + a, y + b, pass);
        }
      }
    }
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 陰影: H 円柱 / V 上が明るい / D 左上光 / Q 球
  const H = (a, b) => (u, v, s) => a + (b - a) * Math.min(1, Math.abs(s - 0.32) * 1.6);
  const V = (a, b) => (u, v, s, t) => a + (b - a) * t;
  const D = (a, b) => (u, v, s, t) => a + (b - a) * (s + t) / 2;
  const Q = (a, b) => (u, v, s, t) => {
    const nx = s * 2 - 1, ny = t * 2 - 1;
    const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return b + (a - b) * Math.max(0, Math.min(1, (l + 0.3) / 1.25));
  };

  function render() {
    for (let i = 0; i < g.length; i++) data[i] = g[i] === 2 ? BLACK : g[i] === 1 ? WHITE : 0;
    // 外周の太い主線
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] || (x > 1 && g[i - 2]) || (x < S - 2 && g[i + 2]) || (y > 1 && g[i - 2 * S]) || (y < S - 2 && g[i + 2 * S]) || g[i - S - 1] || g[i - S + 1] || g[i + S - 1] || g[i + S + 1]) data[i] = BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    const sink = (1 - Math.cos(t)) / 2;
    // 取っ手
    F(36, 33, 60, 58, (x, y) => {
      const nx = (x - 43) / 14, ny = (y - 45) / 11.5, ix = (x - 43) / 8, iy = (y - 45) / 6;
      if (x < 43 || nx * nx + ny * ny > 1 || ix * ix + iy * iy < 1) return null;
      return y < 40 ? 4 : y < 49 ? 8 : 13;
    });
    // 本体
    P([[8, 35], [47, 35], [47, 52], [44, 58], [36, 61], [19, 61], [11, 58], [8, 52]], H(3, 15));
    L([[9, 41], [18, 43], [28, 43.5], [38, 43], [46, 41]], 1, 2);
    L([[10, 55], [19, 57], [28, 57.5], [38, 57], [45, 55]], 1, 2);
    for (let x = 14; x < 45; x += 9) {
      E(x, 50, 3.4, 3.4, 0, 1);
      for (let i = 0; i < 6; i++) { const a = i * TAU / 6; L([[x, 50], [x + Math.cos(a) * 2.6, 50 + Math.sin(a) * 2.6]], 2); }
    }
    E(27.5, 35, 19.5, 7, D(0, 7));
    E(27.5, 35.5, 17, 5.4, 6, 2);
    const lemon = (x, y, ph) => {
      const by = y + Math.sin(t * 2 + ph) * 0.8;
      E(x, by, 8, 4, 2, 2);
      E(x, by, 6.4, 3, 0, 1);
      for (let i = 0; i < 6; i++) {
        const a = i * TAU / 6 + 0.3;
        L([[x, by], [x + Math.cos(a) * 5.8, by + Math.sin(a) * 2.7]], 2);
      }
      dot(x, by, 1, 3);
    };
    lemon(19, 35, 0);
    lemon(36, 37, 2);
    // 蜜すくい
    const hx = 34 - sink * 2, hy = 17 + sink * 10;
    C(hx + 2, hy - 2, hx + 21, hy - 11 + sink, 1.7, H(3, 12), 2, true);
    const u = [Math.cos(-0.45), Math.sin(-0.45)];
    C(hx - 5 * u[0], hy - 5 * u[1], hx + 3 * u[0], hy + 3 * u[1], 5, H(2, 11), 2, true);
    for (const k of [-4, -1, 2]) {
      const x = hx + k * u[0], y = hy + k * u[1];
      L([[x + u[1] * 4.8, y - u[0] * 4.8], [x - u[1] * 4.8, y + u[0] * 4.8]], 2, 2);
    }
    // 金の糸
    const sx = hx - 3, sy = hy + 6, strand = [];
    for (let y = sy; y < 35; y += 1) strand.push([sx + Math.sin(y * 0.6 - t * 3) * 0.6, y]);
    strand.push([sx, 35]);
    L(strand, 2, 6); L(strand, 1, 2);
    E(sx, sy, 2.4, 2.6, Q(0, 9), 2);
    E(sx, 35, 3.5 + Math.sin(t * 3), 1.4, 1, 1);
    // 湯気
    for (const [bx, ph] of [[13, 0], [23, 2.4]]) {
      for (let i = 0; i < 18; i++) {
        if ((i + 36 - Math.floor(f * 36 / N) + Math.floor(ph * 3)) % 18 > 11) continue;
        const a = i * 0.45 - t * 2 + ph;
        glint(bx + Math.sin(a) * (1 + i * 0.16), 26 - i, 1);
      }
    }
  }

  return function(frame = 0) {
    g.fill(0);
    top.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N * TAU);
    drawTop();
    render();
    return canvas;
  };
})();
return honey_lemonade_jar_mono;
},
function(){
const lamp_alley_night_mono = (() => {
  // ガス灯の石畳路地　12fps・48コマ
  const S = 156, K = 2.2, O = 3, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffffbff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const g = new Uint8Array(S * S); // 0 透明 1 白 2 黒
  const mask = new Int32Array(S * S);
  const list = new Int32Array(S * S);
  let gen = 0, count = 0;
  const top = [];

  const px = u => O + u * K;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 濃さ 0=白 16=黒
  function put(x, y, tone) {
    const i = y * S + x;
    g[i] = BAYER[(y & 3) * 4 + (x & 3)] < tone ? 2 : 1;
    mask[i] = gen; list[count++] = i;
  }
  const clip = v => v < 1 ? 1 : v > S - 2 ? S - 2 : v;
  // o: 輪郭の太さ(px)。wht=true で白い縁
  function edge(o, wht) {
    if (!o) return;
    const col = wht ? 1 : 2;
    for (let k = 0; k < count; k++) {
      const i = list[k], x = i % S, y = (i / S) | 0;
      if (x > 0 && x < S - 1 && y > 0 && y < S - 1 && mask[i - 1] === gen && mask[i + 1] === gen && mask[i - S] === gen && mask[i + S] === gen) continue;
      for (let dy = -o; dy <= o; dy++) {
        for (let dx = -o; dx <= o; dx++) {
          if (Math.abs(dx) + Math.abs(dy) > o) continue;
          const xx = x + dx, yy = y + dy;
          if (xx < 0 || yy < 0 || xx >= S || yy >= S) continue;
          const j = yy * S + xx;
          if (mask[j] !== gen && g[j]) g[j] = col;
        }
      }
    }
  }
  const val = (tone, x, y, s, t) => typeof tone === "function" ? tone((x - O) / K, (y - O) / K, s, t, x, y) : tone;

  // 多角形
  function P(p, tone, o = 2, wht) {
    gen++; count = 0;
    const q = p.map(a => [px(a[0]), px(a[1])]);
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const v of q) { a = Math.min(a, v[0]); c = Math.max(c, v[0]); b = Math.min(b, v[1]); d = Math.max(d, v[1]); }
    const xs = [];
    for (let y = clip(Math.floor(b)); y <= clip(Math.ceil(d)); y++) {
      const ty = y + 0.02;
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const yi = q[i][1], yj = q[j][1];
        if ((yi > ty) !== (yj > ty)) xs.push((q[j][0] - q[i][0]) * (ty - yi) / (yj - yi) + q[i][0]);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = clip(Math.ceil(xs[k])); x <= clip(Math.floor(xs[k + 1])); x++) {
          const v = val(tone, x, y, (x - a) / (c - a || 1), (y - b) / (d - b || 1));
          if (v !== null) put(x, y, v);
        }
      }
    }
    edge(o, wht);
  }
  function R(x, y, w, h, tone, o = 2, wht) { P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], tone, o, wht); }
  // 楕円
  function E(cx, cy, rx, ry, tone, o = 2, wht) {
    gen++; count = 0;
    const X = px(cx), Y = px(cy), A = rx * K, B = ry * K;
    for (let y = clip(Math.ceil(Y - B)); y <= clip(Math.floor(Y + B)); y++) {
      const ny = (y - Y) / B, w = A * Math.sqrt(Math.max(0, 1 - ny * ny));
      for (let x = clip(Math.ceil(X - w)); x <= clip(Math.floor(X + w)); x++) {
        const v = val(tone, x, y, ((x - X) / A + 1) / 2, (ny + 1) / 2);
        if (v !== null) put(x, y, v);
      }
    }
    edge(o, wht);
  }
  // 太い線(丸端)
  function C(x0, y0, x1, y1, r, tone, o = 2, wht) {
    gen++; count = 0;
    const ax = px(x0), ay = px(y0), dx = px(x1) - ax, dy = px(y1) - ay, rr = r * K, L = dx * dx + dy * dy || 1;
    for (let y = clip(Math.floor(Math.min(ay, ay + dy) - rr)); y <= clip(Math.ceil(Math.max(ay, ay + dy) + rr)); y++) {
      for (let x = clip(Math.floor(Math.min(ax, ax + dx) - rr)); x <= clip(Math.ceil(Math.max(ax, ax + dx) + rr)); x++) {
        let h = ((x - ax) * dx + (y - ay) * dy) / L;
        h = h < 0 ? 0 : h > 1 ? 1 : h;
        const ex = x - ax - dx * h, ey = y - ay - dy * h;
        if (ex * ex + ey * ey > rr * rr) continue;
        const v = val(tone, x, y, 0.5 + (ex + ey) / (2.8 * rr || 1), h);
        if (v !== null) put(x, y, v);
      }
    }
    edge(o, wht);
  }
  // 任意形状 fn(u,v) は濃さか null
  function F(x0, y0, x1, y1, fn, o = 2, wht) {
    gen++; count = 0;
    for (let y = clip(Math.floor(px(y0))); y <= clip(Math.ceil(px(y1))); y++) {
      for (let x = clip(Math.floor(px(x0))); x <= clip(Math.ceil(px(x1))); x++) {
        const v = fn((x - O) / K, (y - O) / K, x, y);
        if (v !== null) put(x, y, v);
      }
    }
    edge(o, wht);
  }
  // 画素単位の細線。col 1=白 2=黒
  function L(p, col, w = 1) {
    const lo = -Math.floor((w - 1) / 2), hi = Math.floor(w / 2);
    for (let k = 1; k < p.length; k++) {
      const ax = px(p[k - 1][0]), ay = px(p[k - 1][1]), bx = px(p[k][0]), by = px(p[k][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(ax + (bx - ax) * i / n), y = Math.round(ay + (by - ay) * i / n);
        for (let a = lo; a <= hi; a++) for (let b = lo; b <= hi; b++) {
          if (x + a > 0 && y + b > 0 && x + a < S - 1 && y + b < S - 1) g[(y + b) * S + x + a] = col;
        }
      }
    }
  }
  function dot(u, v, col, s = 2) {
    const x = Math.round(px(u) - s / 2), y = Math.round(px(v) - s / 2);
    for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) {
      if (x + a > 0 && y + b > 0 && x + a < S - 1 && y + b < S - 1) g[(y + b) * S + x + a] = col;
    }
  }
  // 最前面の光(黒い縁つきの白)
  function glint(u, v, r = 1) { top.push([Math.round(px(u)), Math.round(px(v)), r, 0]); }
  function star(u, v, r) { top.push([Math.round(px(u)), Math.round(px(v)), Math.round(r * K), 1]); }
  function tset(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  function drawTop() {
    for (const pass of [2, 1]) {
      const e = pass === 2 ? 1 : 0;
      for (const [x, y, r, kind] of top) {
        if (kind) {
          for (let k = -r; k <= r; k++) {
            for (let a = -e; a <= e; a++) for (let b = -e; b <= e; b++) { tset(x + k + a, y + b, pass); tset(x + a, y + k + b, pass); }
          }
          for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) tset(x + a, y + b, pass);
        } else {
          const R2 = r + e;
          for (let a = -R2; a <= R2; a++) for (let b = -R2; b <= R2; b++) if (a * a + b * b <= R2 * R2 + e) tset(x + a, y + b, pass);
        }
      }
    }
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 陰影: H 円柱 / V 上が明るい / D 左上光 / Q 球
  const H = (a, b) => (u, v, s) => a + (b - a) * Math.min(1, Math.abs(s - 0.32) * 1.6);
  const V = (a, b) => (u, v, s, t) => a + (b - a) * t;
  const D = (a, b) => (u, v, s, t) => a + (b - a) * (s + t) / 2;
  const Q = (a, b) => (u, v, s, t) => {
    const nx = s * 2 - 1, ny = t * 2 - 1;
    const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return b + (a - b) * Math.max(0, Math.min(1, (l + 0.3) / 1.25));
  };

  function render() {
    for (let i = 0; i < g.length; i++) data[i] = g[i] === 2 ? BLACK : g[i] === 1 ? WHITE : 0;
    // 外周の太い主線
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] || (x > 1 && g[i - 2]) || (x < S - 2 && g[i + 2]) || (y > 1 && g[i - 2 * S]) || (y < S - 2 && g[i + 2 * S]) || g[i - S - 1] || g[i - S + 1] || g[i + S - 1] || g[i + S + 1]) data[i] = BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    P([[6, 14], [9, 9], [14, 6], [54, 6], [59, 9], [62, 14], [62, 58], [58, 62], [10, 62], [6, 58]], (u, v) => v < 17 ? 15 : v < 27 ? 14 : 12);
    for (const [x, y, p] of [[27, 10, 0], [34, 15, 2], [43, 8, 4], [30, 19, 1], [37, 23, 3]]) {
      if ((f + p * 8) % 24 < 18) { dot(x, y, 1, 2); if ((f + p * 8) % 24 < 8) { dot(x - 0.9, y, 1, 1); dot(x + 0.9, y, 1, 1); dot(x, y - 0.9, 1, 1); dot(x, y + 0.9, 1, 1); } } else dot(x, y, 1, 1);
    }
    E(34, 11, 3.2, 3.2, 0, 0); E(36.2, 10, 2.8, 2.8, 15, 0);
    // 奥の家
    P([[25, 36], [25, 26], [31, 21], [37, 26], [37, 36]], 11, 1);
    L([[25, 26], [31, 21], [37, 26]], 1, 1);
    R(29, 27, 3.5, 4, 0, 1);
    // 左右の建物
    const brick = base => (u, v, s, tt, x, y) => (y % 7 === 0 || (x + (Math.floor(y / 7) % 2) * 5) % 11 === 0) ? 16 : base;
    P([[6, 12], [17, 10], [25, 24], [25, 42], [6, 56]], brick(8), 2);
    P([[62, 14], [50, 11], [38, 25], [38, 40], [62, 56]], brick(10), 2);
    L([[6, 12], [17, 10], [25, 24], [25, 42]], 1, 2); L([[62, 14], [50, 11], [38, 25], [38, 40]], 1, 2);
    const pane = (x, y, w, h, on) => {
      R(x, y, w, h, on ? 0 : 15, 2);
      L([[x + w / 2, y], [x + w / 2, y + h]], on ? 2 : 1);
      L([[x, y + h / 2], [x + w, y + h / 2]], on ? 2 : 1);
      L([[x - 1, y + h + 1.2], [x + w + 1, y + h + 1.2]], 1, 2);
    };
    pane(10, 18, 5.5, 7, true);
    pane(12, 30, 5, 6, f % 48 < 30);
    pane(54, 22, 4.5, 7, true);
    pane(46, 24, 4, 5, false);
    pane(52, 36, 5, 6, f % 48 > 10);
    // 石段
    P([[25, 34], [38, 34], [62, 56], [58, 62], [10, 62], [6, 58], [6, 56], [25, 42]], (u, v, s, tt, x, y) => hash(x >> 1, y >> 1) > 0.75 ? 10 : 5, 1);
    for (const [y, a, b] of [[36, 24, 38], [40, 21, 42], [45, 17, 47], [51, 12, 53], [57, 8, 58]]) {
      const e = b + (y - 36) * 0.3;
      L([[a, y], [e, y]], 1, 2);
      L([[a, y + 1], [e, y + 1]], 2, 2);
      for (let x = a + 2; x < e - 1; x += 6) L([[x + (y % 3), y + 1.5], [x + (y % 3), y + 3.5]], 2);
    }
    const fl = [0, 0, 1, 0, 0, 0, 1, 1, 0, 0, 0, 0][f % 12];
    E(45, 54, 11 - fl, 4, 2, 0); E(45, 54, 6 - fl, 2.2, 0, 0);
    // ガス灯
    C(48, 26, 48, 52, 1.2, 16, 1, true);
    R(45, 51, 6, 3, 16, 1, true);
    for (let k = 0; k < 16; k++) {
      const a = k * TAU / 16;
      L([[48 + Math.cos(a) * 7, 20.5 + Math.sin(a) * 7], [48 + Math.cos(a) * (10 - fl - (k % 2) * 2), 20.5 + Math.sin(a) * (10 - fl - (k % 2) * 2)]], 1, 1);
    }
    P([[43.5, 17], [52.5, 17], [51, 26], [45, 26]], fl ? 1 : 0, 2);
    L([[48, 18], [48, 25]], 2);
    E(48, 22, 1.6, 2.4, 0, 1);
    P([[42, 17], [48, 12], [54, 17]], 16, 1, true);
    dot(48, 11, 1, 3);
    R(45, 26, 6, 1.2, 16, 1, true);
    // 黒猫の影
    const cx = 2 + f * 1.25;
    if (f > 3 && f < 46) {
      const cy = 50, gait = Math.floor(f / 3) % 2;
      F(Math.max(7, cx - 11), cy - 8, Math.min(61, cx + 11), cy + 6, (u, v) => {
        const x = u - cx, y = v - cy;
        if (u < 7 || u > 61) return null;
        if (x * x / 36 + y * y / 9 <= 1) return 16;
        if ((x - 7) * (x - 7) + (y + 3) * (y + 3) <= 11) return 16;
        if (y >= -8 && y <= -5 && (Math.abs(x - 5) <= (y + 8) * 0.45 || Math.abs(x - 9) <= (y + 8) * 0.45)) return 16;
        for (let i = 0; i < 4; i++) {
          const s = (i + gait) % 2, lx = [-4, -2, 2, 4][i] + (y > 3 ? s : 0);
          if (y > 1 && y < 5.5 && Math.abs(x - lx) < 0.7) return 16;
        }
        const tx = -8 - Math.sin((-y) * 0.5) * 1.2;
        if (y > -7 && y < 0 && Math.abs(x - tx) < 1) return 16;
        return null;
      }, 1, true);
      if (cx + 9 < 60 && cx + 5 > 8) { dot(cx + 5.8, cy - 3.3, 1, 2); dot(cx + 8.8, cy - 3.3, 1, 2); }
    }
  }

  return function(frame = 0) {
    g.fill(0);
    top.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N * TAU);
    drawTop();
    render();
    return canvas;
  };
})();
return lamp_alley_night_mono;
},
function(){
const lava_forge_cavern_mono = (() => {
  // 溶岩の大鍛冶洞　12fps・48コマ
  const S = 156, K = 2.2, O = 3, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffffbff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const g = new Uint8Array(S * S); // 0 透明 1 白 2 黒
  const mask = new Int32Array(S * S);
  const list = new Int32Array(S * S);
  let gen = 0, count = 0;
  const top = [];

  const px = u => O + u * K;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 濃さ 0=白 16=黒
  function put(x, y, tone) {
    const i = y * S + x;
    g[i] = BAYER[(y & 3) * 4 + (x & 3)] < tone ? 2 : 1;
    mask[i] = gen; list[count++] = i;
  }
  const clip = v => v < 1 ? 1 : v > S - 2 ? S - 2 : v;
  // o: 輪郭の太さ(px)。wht=true で白い縁
  function edge(o, wht) {
    if (!o) return;
    const col = wht ? 1 : 2;
    for (let k = 0; k < count; k++) {
      const i = list[k], x = i % S, y = (i / S) | 0;
      if (x > 0 && x < S - 1 && y > 0 && y < S - 1 && mask[i - 1] === gen && mask[i + 1] === gen && mask[i - S] === gen && mask[i + S] === gen) continue;
      for (let dy = -o; dy <= o; dy++) {
        for (let dx = -o; dx <= o; dx++) {
          if (Math.abs(dx) + Math.abs(dy) > o) continue;
          const xx = x + dx, yy = y + dy;
          if (xx < 0 || yy < 0 || xx >= S || yy >= S) continue;
          const j = yy * S + xx;
          if (mask[j] !== gen && g[j]) g[j] = col;
        }
      }
    }
  }
  const val = (tone, x, y, s, t) => typeof tone === "function" ? tone((x - O) / K, (y - O) / K, s, t, x, y) : tone;

  // 多角形
  function P(p, tone, o = 2, wht) {
    gen++; count = 0;
    const q = p.map(a => [px(a[0]), px(a[1])]);
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const v of q) { a = Math.min(a, v[0]); c = Math.max(c, v[0]); b = Math.min(b, v[1]); d = Math.max(d, v[1]); }
    const xs = [];
    for (let y = clip(Math.floor(b)); y <= clip(Math.ceil(d)); y++) {
      const ty = y + 0.02;
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const yi = q[i][1], yj = q[j][1];
        if ((yi > ty) !== (yj > ty)) xs.push((q[j][0] - q[i][0]) * (ty - yi) / (yj - yi) + q[i][0]);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = clip(Math.ceil(xs[k])); x <= clip(Math.floor(xs[k + 1])); x++) {
          const v = val(tone, x, y, (x - a) / (c - a || 1), (y - b) / (d - b || 1));
          if (v !== null) put(x, y, v);
        }
      }
    }
    edge(o, wht);
  }
  function R(x, y, w, h, tone, o = 2, wht) { P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], tone, o, wht); }
  // 楕円
  function E(cx, cy, rx, ry, tone, o = 2, wht) {
    gen++; count = 0;
    const X = px(cx), Y = px(cy), A = rx * K, B = ry * K;
    for (let y = clip(Math.ceil(Y - B)); y <= clip(Math.floor(Y + B)); y++) {
      const ny = (y - Y) / B, w = A * Math.sqrt(Math.max(0, 1 - ny * ny));
      for (let x = clip(Math.ceil(X - w)); x <= clip(Math.floor(X + w)); x++) {
        const v = val(tone, x, y, ((x - X) / A + 1) / 2, (ny + 1) / 2);
        if (v !== null) put(x, y, v);
      }
    }
    edge(o, wht);
  }
  // 太い線(丸端)
  function C(x0, y0, x1, y1, r, tone, o = 2, wht) {
    gen++; count = 0;
    const ax = px(x0), ay = px(y0), dx = px(x1) - ax, dy = px(y1) - ay, rr = r * K, L = dx * dx + dy * dy || 1;
    for (let y = clip(Math.floor(Math.min(ay, ay + dy) - rr)); y <= clip(Math.ceil(Math.max(ay, ay + dy) + rr)); y++) {
      for (let x = clip(Math.floor(Math.min(ax, ax + dx) - rr)); x <= clip(Math.ceil(Math.max(ax, ax + dx) + rr)); x++) {
        let h = ((x - ax) * dx + (y - ay) * dy) / L;
        h = h < 0 ? 0 : h > 1 ? 1 : h;
        const ex = x - ax - dx * h, ey = y - ay - dy * h;
        if (ex * ex + ey * ey > rr * rr) continue;
        const v = val(tone, x, y, 0.5 + (ex + ey) / (2.8 * rr || 1), h);
        if (v !== null) put(x, y, v);
      }
    }
    edge(o, wht);
  }
  // 任意形状 fn(u,v) は濃さか null
  function F(x0, y0, x1, y1, fn, o = 2, wht) {
    gen++; count = 0;
    for (let y = clip(Math.floor(px(y0))); y <= clip(Math.ceil(px(y1))); y++) {
      for (let x = clip(Math.floor(px(x0))); x <= clip(Math.ceil(px(x1))); x++) {
        const v = fn((x - O) / K, (y - O) / K, x, y);
        if (v !== null) put(x, y, v);
      }
    }
    edge(o, wht);
  }
  // 画素単位の細線。col 1=白 2=黒
  function L(p, col, w = 1) {
    const lo = -Math.floor((w - 1) / 2), hi = Math.floor(w / 2);
    for (let k = 1; k < p.length; k++) {
      const ax = px(p[k - 1][0]), ay = px(p[k - 1][1]), bx = px(p[k][0]), by = px(p[k][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(ax + (bx - ax) * i / n), y = Math.round(ay + (by - ay) * i / n);
        for (let a = lo; a <= hi; a++) for (let b = lo; b <= hi; b++) {
          if (x + a > 0 && y + b > 0 && x + a < S - 1 && y + b < S - 1) g[(y + b) * S + x + a] = col;
        }
      }
    }
  }
  function dot(u, v, col, s = 2) {
    const x = Math.round(px(u) - s / 2), y = Math.round(px(v) - s / 2);
    for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) {
      if (x + a > 0 && y + b > 0 && x + a < S - 1 && y + b < S - 1) g[(y + b) * S + x + a] = col;
    }
  }
  // 最前面の光(黒い縁つきの白)
  function glint(u, v, r = 1) { top.push([Math.round(px(u)), Math.round(px(v)), r, 0]); }
  function star(u, v, r) { top.push([Math.round(px(u)), Math.round(px(v)), Math.round(r * K), 1]); }
  function tset(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  function drawTop() {
    for (const pass of [2, 1]) {
      const e = pass === 2 ? 1 : 0;
      for (const [x, y, r, kind] of top) {
        if (kind) {
          for (let k = -r; k <= r; k++) {
            for (let a = -e; a <= e; a++) for (let b = -e; b <= e; b++) { tset(x + k + a, y + b, pass); tset(x + a, y + k + b, pass); }
          }
          for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) tset(x + a, y + b, pass);
        } else {
          const R2 = r + e;
          for (let a = -R2; a <= R2; a++) for (let b = -R2; b <= R2; b++) if (a * a + b * b <= R2 * R2 + e) tset(x + a, y + b, pass);
        }
      }
    }
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 陰影: H 円柱 / V 上が明るい / D 左上光 / Q 球
  const H = (a, b) => (u, v, s) => a + (b - a) * Math.min(1, Math.abs(s - 0.32) * 1.6);
  const V = (a, b) => (u, v, s, t) => a + (b - a) * t;
  const D = (a, b) => (u, v, s, t) => a + (b - a) * (s + t) / 2;
  const Q = (a, b) => (u, v, s, t) => {
    const nx = s * 2 - 1, ny = t * 2 - 1;
    const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return b + (a - b) * Math.max(0, Math.min(1, (l + 0.3) / 1.25));
  };

  function render() {
    for (let i = 0; i < g.length; i++) data[i] = g[i] === 2 ? BLACK : g[i] === 1 ? WHITE : 0;
    // 外周の太い主線
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] || (x > 1 && g[i - 2]) || (x < S - 2 && g[i + 2]) || (y > 1 && g[i - 2 * S]) || (y < S - 2 && g[i + 2 * S]) || g[i - S - 1] || g[i - S + 1] || g[i + S - 1] || g[i + S + 1]) data[i] = BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    const rock = base => (u, v, s, tt, x, y) => { const h = hash((x + (y >> 2)) >> 2, y >> 2); return base + (h > 0.7 ? 4 : h < 0.25 ? -3 : 0); };
    P([[6, 18], [10, 9], [19, 6], [34, 5], [50, 6], [59, 11], [62, 22], [62, 56], [57, 62], [11, 62], [6, 56]], rock(10));
    P([[10, 22], [15, 13], [26, 10], [44, 10], [55, 16], [58, 28], [58, 50], [10, 50]], (u, v) => v > 42 ? 12 : v > 32 ? 14 : 16, 1);
    for (const [a, b, c] of [[14, 9, 8], [23, 7, 6], [47, 8, 9], [55, 13, 6]]) {
      P([[a - 3, b], [a + 3, b], [a, b + c]], H(3, 13), 2);
    }
    for (let y = 9; y < 23; y += 4) { E(19, y + 1.5, 1.6, 2.3, 0, 1); E(19, y + 1.5, 0.6, 1.2, 16, 0); }
    E(19, 26, 3.2, 3.2, 1, 1); E(19, 26, 1.3, 1.3, 16, 1);
    // 溶岩の川
    F(8, 43, 60, 60, (x, y, X, Y) => {
      const topY = 47 + Math.sin(x * 0.35 + t) * 1.2;
      if (y < topY || y > 59 - (x < 12 || x > 56 ? 2 : 0)) return null;
      if (y < topY + 2) return 0;
      const v = Math.sin(x * 0.55 - t * 2 + Math.sin(y * 0.8 + t) * 1.6 + y * 0.5);
      return v > 0.82 ? 16 : v > 0.55 ? 7 : v > -0.4 ? 1 : 0;
    }, 2);
    P([[6, 46], [10, 50], [12, 57], [10, 62], [6, 56]], rock(11), 2, true);
    P([[62, 45], [58, 50], [55, 59], [57, 62], [62, 56]], rock(12), 2, true);
    for (const [bx, p] of [[18, 0], [50, 17], [21, 33]]) {
      const u = (f + p) % 24;
      if (u < 14) { E(bx, 55, 1 + u / 5, 0.8 + u / 8, 1, 1); dot(bx - 0.5, 54.6, 1, 2); }
      else if (u < 19) for (const s of [-1, 0, 1]) glint(bx + s * (u - 12), 53 - (u - 13) - (s === 0 ? 2 : 0), 1);
    }
    P([[26, 55], [29, 46], [41, 46], [44, 55], [41, 59], [29, 59]], D(9, 16), 2, true);
    L([[31, 50], [34, 53], [33, 56]], 1); L([[39, 49], [37, 52], [40, 55]], 1);
    // 金床
    P([[29, 41], [41, 41], [39, 44], [45, 47], [25, 47], [31, 44]], H(4, 16), 2, true);
    P([[14, 33], [22, 32], [47, 32], [47, 38], [41, 42], [28, 42], [24, 38], [18, 36]], V(3, 15), 2, true);
    L([[15, 33.5], [46, 33.5]], 1, 2);
    const u = f % 24;
    R(27, 29.5, 13, 2.5, u >= 10 && u < 16 ? 0 : 2, 2);
    // 槌
    const ang = u < 8 ? 0.75 + u * 0.04 : u < 10 ? [0.6, 0.0][u - 8] : u < 14 ? (u - 10) * 0.03 : 0.1 + (u - 14) * 0.065;
    const hx = 52 - Math.cos(ang) * 18, hy = 27 - Math.sin(ang) * 18;
    C(52, 29, hx, hy, 1.3, 4, 2, true);
    P(rot([[hx - 4, hy - 6], [hx + 4, hy - 6], [hx + 4, hy + 4], [hx - 4, hy + 4]], hx, hy, ang), H(3, 15), 2, true);
    if (u >= 10 && u < 18) {
      const d = u - 9;
      for (let i = 0; i < 9; i++) {
        const a = -Math.PI * (0.06 + i * 0.11);
        const r = d * (2 + i % 3 * 0.6);
        const x = 33 + Math.cos(a) * r, y = 29 + Math.sin(a) * r + d * d * 0.18;
        glint(x, y, d < 4 ? 2 : 1); glint(x - Math.cos(a), y - Math.sin(a), 1);
      }
      if (d < 3) star(33, 28, 5);
    }
    for (let i = 0; i < 6; i++) {
      const y = 46 - ((f + i * 8) % 24) * 1.1;
      glint(11 + i * 9 + Math.sin(t * 2 + i) * 2, y, 1);
    }
  }

  return function(frame = 0) {
    g.fill(0);
    top.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N * TAU);
    drawTop();
    render();
    return canvas;
  };
})();
return lava_forge_cavern_mono;
},
function(){
const world_tree_hamlet_mono = (() => {
  // 大樹の根元の村　12fps・48コマ
  const S = 156, K = 2.2, O = 3, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffffbff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const g = new Uint8Array(S * S); // 0 透明 1 白 2 黒
  const mask = new Int32Array(S * S);
  const list = new Int32Array(S * S);
  let gen = 0, count = 0;
  const top = [];

  const px = u => O + u * K;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 濃さ 0=白 16=黒
  function put(x, y, tone) {
    const i = y * S + x;
    g[i] = BAYER[(y & 3) * 4 + (x & 3)] < tone ? 2 : 1;
    mask[i] = gen; list[count++] = i;
  }
  const clip = v => v < 1 ? 1 : v > S - 2 ? S - 2 : v;
  // o: 輪郭の太さ(px)。wht=true で白い縁
  function edge(o, wht) {
    if (!o) return;
    const col = wht ? 1 : 2;
    for (let k = 0; k < count; k++) {
      const i = list[k], x = i % S, y = (i / S) | 0;
      if (x > 0 && x < S - 1 && y > 0 && y < S - 1 && mask[i - 1] === gen && mask[i + 1] === gen && mask[i - S] === gen && mask[i + S] === gen) continue;
      for (let dy = -o; dy <= o; dy++) {
        for (let dx = -o; dx <= o; dx++) {
          if (Math.abs(dx) + Math.abs(dy) > o) continue;
          const xx = x + dx, yy = y + dy;
          if (xx < 0 || yy < 0 || xx >= S || yy >= S) continue;
          const j = yy * S + xx;
          if (mask[j] !== gen && g[j]) g[j] = col;
        }
      }
    }
  }
  const val = (tone, x, y, s, t) => typeof tone === "function" ? tone((x - O) / K, (y - O) / K, s, t, x, y) : tone;

  // 多角形
  function P(p, tone, o = 2, wht) {
    gen++; count = 0;
    const q = p.map(a => [px(a[0]), px(a[1])]);
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const v of q) { a = Math.min(a, v[0]); c = Math.max(c, v[0]); b = Math.min(b, v[1]); d = Math.max(d, v[1]); }
    const xs = [];
    for (let y = clip(Math.floor(b)); y <= clip(Math.ceil(d)); y++) {
      const ty = y + 0.02;
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const yi = q[i][1], yj = q[j][1];
        if ((yi > ty) !== (yj > ty)) xs.push((q[j][0] - q[i][0]) * (ty - yi) / (yj - yi) + q[i][0]);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = clip(Math.ceil(xs[k])); x <= clip(Math.floor(xs[k + 1])); x++) {
          const v = val(tone, x, y, (x - a) / (c - a || 1), (y - b) / (d - b || 1));
          if (v !== null) put(x, y, v);
        }
      }
    }
    edge(o, wht);
  }
  function R(x, y, w, h, tone, o = 2, wht) { P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], tone, o, wht); }
  // 楕円
  function E(cx, cy, rx, ry, tone, o = 2, wht) {
    gen++; count = 0;
    const X = px(cx), Y = px(cy), A = rx * K, B = ry * K;
    for (let y = clip(Math.ceil(Y - B)); y <= clip(Math.floor(Y + B)); y++) {
      const ny = (y - Y) / B, w = A * Math.sqrt(Math.max(0, 1 - ny * ny));
      for (let x = clip(Math.ceil(X - w)); x <= clip(Math.floor(X + w)); x++) {
        const v = val(tone, x, y, ((x - X) / A + 1) / 2, (ny + 1) / 2);
        if (v !== null) put(x, y, v);
      }
    }
    edge(o, wht);
  }
  // 太い線(丸端)
  function C(x0, y0, x1, y1, r, tone, o = 2, wht) {
    gen++; count = 0;
    const ax = px(x0), ay = px(y0), dx = px(x1) - ax, dy = px(y1) - ay, rr = r * K, L = dx * dx + dy * dy || 1;
    for (let y = clip(Math.floor(Math.min(ay, ay + dy) - rr)); y <= clip(Math.ceil(Math.max(ay, ay + dy) + rr)); y++) {
      for (let x = clip(Math.floor(Math.min(ax, ax + dx) - rr)); x <= clip(Math.ceil(Math.max(ax, ax + dx) + rr)); x++) {
        let h = ((x - ax) * dx + (y - ay) * dy) / L;
        h = h < 0 ? 0 : h > 1 ? 1 : h;
        const ex = x - ax - dx * h, ey = y - ay - dy * h;
        if (ex * ex + ey * ey > rr * rr) continue;
        const v = val(tone, x, y, 0.5 + (ex + ey) / (2.8 * rr || 1), h);
        if (v !== null) put(x, y, v);
      }
    }
    edge(o, wht);
  }
  // 任意形状 fn(u,v) は濃さか null
  function F(x0, y0, x1, y1, fn, o = 2, wht) {
    gen++; count = 0;
    for (let y = clip(Math.floor(px(y0))); y <= clip(Math.ceil(px(y1))); y++) {
      for (let x = clip(Math.floor(px(x0))); x <= clip(Math.ceil(px(x1))); x++) {
        const v = fn((x - O) / K, (y - O) / K, x, y);
        if (v !== null) put(x, y, v);
      }
    }
    edge(o, wht);
  }
  // 画素単位の細線。col 1=白 2=黒
  function L(p, col, w = 1) {
    const lo = -Math.floor((w - 1) / 2), hi = Math.floor(w / 2);
    for (let k = 1; k < p.length; k++) {
      const ax = px(p[k - 1][0]), ay = px(p[k - 1][1]), bx = px(p[k][0]), by = px(p[k][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(ax + (bx - ax) * i / n), y = Math.round(ay + (by - ay) * i / n);
        for (let a = lo; a <= hi; a++) for (let b = lo; b <= hi; b++) {
          if (x + a > 0 && y + b > 0 && x + a < S - 1 && y + b < S - 1) g[(y + b) * S + x + a] = col;
        }
      }
    }
  }
  function dot(u, v, col, s = 2) {
    const x = Math.round(px(u) - s / 2), y = Math.round(px(v) - s / 2);
    for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) {
      if (x + a > 0 && y + b > 0 && x + a < S - 1 && y + b < S - 1) g[(y + b) * S + x + a] = col;
    }
  }
  // 最前面の光(黒い縁つきの白)
  function glint(u, v, r = 1) { top.push([Math.round(px(u)), Math.round(px(v)), r, 0]); }
  function star(u, v, r) { top.push([Math.round(px(u)), Math.round(px(v)), Math.round(r * K), 1]); }
  function tset(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  function drawTop() {
    for (const pass of [2, 1]) {
      const e = pass === 2 ? 1 : 0;
      for (const [x, y, r, kind] of top) {
        if (kind) {
          for (let k = -r; k <= r; k++) {
            for (let a = -e; a <= e; a++) for (let b = -e; b <= e; b++) { tset(x + k + a, y + b, pass); tset(x + a, y + k + b, pass); }
          }
          for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) tset(x + a, y + b, pass);
        } else {
          const R2 = r + e;
          for (let a = -R2; a <= R2; a++) for (let b = -R2; b <= R2; b++) if (a * a + b * b <= R2 * R2 + e) tset(x + a, y + b, pass);
        }
      }
    }
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 陰影: H 円柱 / V 上が明るい / D 左上光 / Q 球
  const H = (a, b) => (u, v, s) => a + (b - a) * Math.min(1, Math.abs(s - 0.32) * 1.6);
  const V = (a, b) => (u, v, s, t) => a + (b - a) * t;
  const D = (a, b) => (u, v, s, t) => a + (b - a) * (s + t) / 2;
  const Q = (a, b) => (u, v, s, t) => {
    const nx = s * 2 - 1, ny = t * 2 - 1;
    const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return b + (a - b) * Math.max(0, Math.min(1, (l + 0.3) / 1.25));
  };

  function render() {
    for (let i = 0; i < g.length; i++) data[i] = g[i] === 2 ? BLACK : g[i] === 1 ? WHITE : 0;
    // 外周の太い主線
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] || (x > 1 && g[i - 2]) || (x < S - 2 && g[i + 2]) || (y > 1 && g[i - 2 * S]) || (y < S - 2 && g[i + 2 * S]) || g[i - S - 1] || g[i - S + 1] || g[i + S - 1] || g[i + S + 1]) data[i] = BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    E(34, 55, 25, 5.5, (u, v, s, tt, x, y) => hash(x, y >> 1) > 0.7 ? 13 : 4);
    // 幹
    P([[24, 20], [44, 20], [43, 34], [47, 44], [58, 56], [48, 55], [44, 58], [39, 49], [34, 59], [29, 50], [24, 57], [20, 54], [10, 56], [21, 43], [25, 34]], (u, v, s, tt, x, y) => {
      const k = Math.sin(u * 2.3 + Math.sin(v * 0.35) * 2);
      return Math.min(16, (s < 0.3 ? 2 : s < 0.6 ? 6 : 10) + (k > 0.8 ? 8 : 0));
    });
    L([[29, 24], [30, 36], [26, 48], [22, 54]], 2, 2);
    L([[39, 24], [37, 36], [42, 48], [47, 53]], 2, 2);
    E(34, 44, 4, 4.5, 0, 2); R(30, 44, 8, 5.5, 0, 0);
    L([[30, 49], [30, 43], [32, 40], [36, 40], [38, 43], [38, 49]], 2, 2);
    L([[34, 41], [34, 49]], 2); dot(35.5, 45.5, 2, 2);
    // 葉
    const br = Math.sin(t);
    const clumps = [[15, 22, 9, 7], [53, 22, 9, 7], [21, 16, 11, 8], [47, 16, 11, 8], [34, 14, 13, 8], [27, 22, 9, 6], [42, 22, 9, 6]];
    for (let i = 0; i < clumps.length; i++) {
      const c = clumps[i], dx = (i % 2 ? br : -br) * (i < 4 ? 1 : 0);
      const cx = c[0] + dx;
      F(cx - c[2] - 1, c[1] - c[3] - 1, cx + c[2] + 1, c[1] + c[3] + 1, (u, v) => {
        const nx = (u - cx) / c[2], ny = (v - c[1]) / c[3], a = Math.atan2(ny, nx);
        const d = Math.sqrt(nx * nx + ny * ny);
        if (d > 0.94 + 0.09 * Math.abs(Math.sin(a * 7 + i))) return null;
        const lx = u - dx + i * 2, ly = v + (Math.floor(lx / 4) % 2) * 2;
        const leaf = Math.abs(((lx % 4) + 4) % 4 - 2) + Math.abs(((ly % 4) + 4) % 4 - 2) < 1.5;
        const base = Math.max(3, Math.min(14, 8 + nx * 4 + ny * 5));
        return leaf ? base - 6 : base + 2;
      });
    }
    for (const [x, y, p] of [[20, 12, 0], [44, 9, 12], [52, 24, 24], [31, 18, 36]]) {
      const u = (f + p) % 48;
      if (u < 18) star(x, y, u < 5 || u > 13 ? 1.2 : 2.3);
    }
    const house = (x, y, w, tone, ph) => {
      R(x, y, w, 9, H(0, 7), 2);
      P([[x - 3, y + 1], [x + w / 2, y - 7], [x + w + 3, y + 1]], (u, v, s, tt, X, Y) => (Y % 4 === 0 || (X + (Y >> 2) * 3) % 6 === 0) ? 16 - tone : tone, 2, true);
      const lit = (f + ph) % 24 < 18;
      E(x + w / 2, y + 4.5, 2.8, 2.8, 16, 0);
      E(x + w / 2, y + 4.5, 1.9, 1.9, lit ? 0 : 5, 0);
      L([[x + w / 2 - 2, y + 4.5], [x + w / 2 + 2, y + 4.5]], 2);
      L([[x + w / 2, y + 2.5], [x + w / 2, y + 6.5]], 2);
    };
    house(10, 45, 11, 12, 0);
    house(47, 45, 11, 4, 9);
    house(22, 51, 8, 12, 17);
    L([[34, 50], [36, 53], [35, 56], [39, 59]], 1, 4);
    for (let i = 0; i < 9; i++) {
      const bx = [11, 18, 27, 41, 52, 57, 45, 14, 55][i], by = [38, 33, 38, 34, 32, 40, 52, 50, 56][i];
      const x = bx + Math.sin(t + i * 2.3) * 3, y = by + Math.cos(t * 2 + i) * 2;
      if ((f + i * 5) % 16 < 11) { if ((f + i * 5) % 16 < 6) star(x, y, 1.3); else glint(x, y, 1); }
    }
  }

  return function(frame = 0) {
    g.fill(0);
    top.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N * TAU);
    drawTop();
    render();
    return canvas;
  };
})();
return world_tree_hamlet_mono;
}
]);
