window.pixelBatch("5441-mono",[
function(){
const quarry_steps_mono = (() => {
  // 段々に削られた石切り場　12fps・48コマ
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
    const block = (x, y, w, h, d, lit) => {
      P([[x, y], [x + d, y - d], [x + w + d, y - d], [x + w, y]], 0, 2);
      P([[x + w, y], [x + w + d, y - d], [x + w + d, y + h - d], [x + w, y + h]], (u, v, s, tt, X, Y) => (X + Y) % 4 < 2 ? 14 : 8, 2);
      R(x, y, w, h, lit ? 0 : (u, v, s, tt, X, Y) => hash(X, Y) > 0.9 ? 12 : 3 + tt * 3, 2);
      L([[x + 1, y + 1], [x + w - 1, y + 1]], 1, 1);
      for (let yy = y + 5; yy < y + h - 1; yy += 6) {
        L([[x, yy], [x + w, yy]], 2);
        for (let xx = x + 4 + (Math.floor(yy) % 4) * 2; xx < x + w - 2; xx += 9) L([[xx, yy], [xx, Math.min(yy + 6, y + h)]], 2);
      }
    };
    block(13, 24, 36, 16, 4);
    block(6, 18, 9, 32, 4);
    block(14, 31, 8, 19, 4);
    block(21, 41, 7, 10, 4);
    block(50, 27, 8, 25, 4);
    block(43, 37, 8, 15, 3);
    P([[6, 50], [21, 50], [27, 45], [45, 45], [50, 52], [58, 52], [62, 48], [62, 54], [56, 61], [12, 61], [6, 56]], (u, v, s, tt, x, y) => hash(x, y >> 1) > 0.85 ? 10 : 2);
    L([[14, 55], [30, 55], [33, 57]], 2); L([[40, 50], [48, 56]], 2);
    for (const [x, y] of [[9, 17], [13, 15], [56, 25]]) E(x, y, 3, 2, (u, v, s, tt, X, Y) => hash(X >> 1, Y >> 1) > 0.5 ? 16 : 9, 1);
    block(12, 53, 7, 5, 2); block(46, 54, 6, 5, 2);
    // 起重機
    C(55, 24, 55, 6, 1.4, 11, 2, true);
    C(55, 7, 32, 7, 1.3, 11, 2, true);
    C(55, 15, 47, 7, 0.9, 11, 2, true);
    L([[55, 6], [60, 22]], 2, 2);
    E(34, 8, 2.4, 2.4, 2, 2); dot(34, 8, 2, 2);
    const lift = (1 - Math.cos(t)) / 2;
    const by = 40 - lift * 22, bx = 30 + Math.sin(t * 2) * 1.2;
    L([[34, 10], [bx + 5, by - 6]], 2, 2);
    L([[bx, by], [bx + 5, by - 6], [bx + 10, by - 3]], 2, 2);
    E(bx + 5, by - 6, 1.2, 1.2, 0, 1);
    block(bx, by, 10, 8, 3, true);
    L([[bx + 2, by + 4], [bx + 8, by + 4]], 2);
    for (let i = 0; i < 12; i++) {
      const u = ((f + i * 4) % 24) / 24;
      glint(25 + (i * 11) % 22 + Math.sin(i + u * 4) * 3, 53 - u * 12, u < 0.5 ? 2 : 1);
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
return quarry_steps_mono;
},
function(){
const spike_needle_mountain_mono = (() => {
  // 鋭い針の山　12fps・48コマ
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
    E(34, 54, 27, 8, (u, v, s, tt, x, y) => hash(x >> 1, y >> 1) > 0.7 ? 16 : 11);
    const spike = (x, tip, base, w, tone) => {
      const lt = [9, 5, 2][tone];
      P([[x - w, base], [x - w * 0.4, tip + (base - tip) * 0.45], [x, tip], [x + 1, base + 2]], (u, v, s, tt, X, Y) => Math.min(16, lt + tt * 5 + ((X + Y * 2) % 11 === 0 ? 6 : 0)), 2, true);
      P([[x, tip], [x + w * 0.45, tip + (base - tip) * 0.4], [x + w, base], [x + 1, base + 2]], 16 - (2 - tone), 1, tone > 0);
      L([[x, tip + 1], [x - w * 0.4, tip + (base - tip) * 0.45], [x - w + 2, base - 2]], 1);
    };
    spike(18, 18, 46, 6, 0); spike(48, 13, 46, 6, 0); spike(28, 14, 46, 5, 0); spike(57, 30, 52, 4, 0);
    spike(10, 30, 54, 5, 1); spike(36, 8, 52, 8, 1); spike(52, 22, 54, 6, 1);
    spike(23, 23, 56, 7, 2); spike(44, 28, 58, 6, 2); spike(15, 40, 58, 4, 2); spike(34, 37, 59, 5, 2); spike(54, 42, 58, 4, 2);
    const tips = [[10, 30], [18, 18], [23, 23], [28, 14], [36, 8], [44, 28], [48, 13], [52, 22], [57, 30]];
    for (let i = 0; i < tips.length; i++) {
      const u = (f - i * 5 + 48) % 48;
      const p = tips[i];
      if (u < 8) {
        star(p[0], Math.max(p[1], 8), [1, 2, 3, 3.5, 3, 2, 1.5, 1][u]);
        L([[p[0], p[1]], [p[0] - 1, p[1] + 5]], 1, 2);
      }
    }
    // 黒い霧
    for (let i = 0; i < 9; i++) {
      const x = 13 + ((i * 5 + f * (i % 2 ? 1 : -1) + 480) % 48) * 0.875;
      const y = 54 + Math.sin(t + i * 1.7) * 2 + (i % 3) * 2;
      E(x, y, 5 + (i % 3), 2.4, (u, v, s, tt) => tt < 0.3 ? 8 : 15, 1, true);
      L([[x - 3, y], [x - 1, y - 0.8], [x + 2, y]], 1);
    }
    for (let i = 0; i < 8; i++) {
      const u = ((f + i * 6) % 24) / 24;
      E(9 + i * 7 + Math.sin(u * 5 + i) * 3, 52 - u * 16, u < 0.6 ? 1.4 : 0.8, u < 0.6 ? 1 : 0.6, 15, 1, true);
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
return spike_needle_mountain_mono;
},
function(){
const spring_water_mono = (() => {
  // 岩間の湧き水　12fps・48コマ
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
    const stone = base => (u, v, s, tt, x, y) => {
      const h = hash(x >> 1, y >> 1);
      return Math.max(0, base + s * 4 + tt * 3 + (h > 0.85 ? 6 : h < 0.12 ? -4 : 0));
    };
    P([[10, 36], [9, 23], [15, 14], [26, 9], [31, 14], [31, 40]], stone(1));
    P([[36, 14], [42, 8], [53, 13], [59, 24], [57, 37], [36, 40]], stone(3));
    P([[29, 17], [39, 17], [40, 38], [29, 38]], 15, 1);
    P([[6, 40], [9, 30], [18, 28], [23, 36], [21, 46], [9, 48]], stone(1));
    P([[47, 33], [55, 29], [62, 37], [60, 47], [49, 47]], stone(5));
    L([[17, 17], [20, 22], [18, 27]], 2, 2); L([[50, 17], [47, 23], [49, 28]], 2, 2);
    const moss = (u, v, s, tt, x, y) => hash(x, y >> 1) > 0.55 ? 16 : 8;
    for (const [x, y, rx, ry] of [[19, 12, 8, 3.5], [27, 12, 4, 3], [45, 11, 8, 3.5], [55, 19, 3, 5], [12, 22, 3, 5], [13, 30, 5, 2.5], [54, 31, 5, 2.5]]) E(x, y, rx, ry, moss, 1);
    for (const [x, y, p] of [[14, 10, 0], [50, 9, 2], [8, 31, 4]]) {
      const s = Math.sin(t + p);
      L([[x, y], [x - 2 + s, y - 4]], 2, 2); L([[x + 1, y], [x + 1 + s, y - 5]], 2, 2); L([[x + 2, y], [x + 4 + s, y - 3]], 2, 2);
    }
    // 池
    E(34, 49, 25, 12, D(1, 12));
    for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + 0.2; L([[34 + Math.cos(a) * 21.5, 48.5 + Math.sin(a) * 9], [34 + Math.cos(a) * 25, 49 + Math.sin(a) * 12]], 2, 2); }
    E(34, 48.5, 21.5, 9, V(14, 7), 2);
    E(34, 51, 14, 5, (u, v, s, tt, x, y) => hash(x, y) > 0.82 ? 14 : 3, 0);
    for (const [bx, p] of [[27, 0], [40, 8], [34, 16]]) {
      const u = (f + p) % 24;
      if (u < 12) {
        for (const s of [-2, -1, 1, 2]) dot(bx + s * (1 + u / 5), 53 - Math.sin(u / 12 * Math.PI) * (4 - Math.abs(s)), 2, 2);
        glint(bx, 53 - u * 0.6, 1);
      }
    }
    // 湧き水
    F(28, 24, 41, 46, (x, y) => {
      const half = 3 + (y - 24) * 0.14 + Math.sin(y * 0.7 - t * 4) * 0.5;
      const dx = x - 34.5;
      if (y < 25 || y > 45 || Math.abs(dx) > half) return null;
      const s = (y - f + Math.floor(dx * 3.7) + 480) % 8;
      return s < 3 ? 0 : dx > half - 1.3 ? 11 : s < 5 ? 2 : 5;
    });
    E(34.5, 25, 4, 1.8, 0, 2);
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 8) % 24) / 24;
      const rx = 5 + u * 15, ry = 2 + u * 6;
      for (let i = 0; i < 90; i++) {
        const a = i * TAU / 90;
        if (Math.sin(a) < -0.35 && rx < 9) continue;
        const x = 34.5 + Math.cos(a) * rx, y = 46.5 + Math.sin(a) * ry;
        if (((x - 34) / 20.5) ** 2 + ((y - 48.5) / 8.2) ** 2 < 1 && (u < 0.6 || i % 4 < 2)) dot(x, y, 1, u < 0.45 ? 2 : 1);
      }
    }
    for (let i = 0; i < 6; i++) {
      const u = ((f + i * 4) % 12) / 12, s = i % 2 ? 1 : -1;
      glint(34.5 + s * (4 + u * (4 + i)), 45 - Math.sin(u * Math.PI) * (3 + i % 3), 1);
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
return spring_water_mono;
},
function(){
const dashcam_mono = (() => {
  // ドライブレコーダー　12fps・48コマ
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
    // 吸盤と腕
    P([[23, 8], [45, 8], [42, 13], [37, 16], [31, 16], [26, 13]], H(4, 15));
    E(34, 8, 15, 3.6, D(0, 5));
    E(34, 7.8, 9, 1.6, 6, 1);
    C(34, 15, 34, 25, 2, H(3, 15), 2);
    E(34, 19.5, 3.6, 3.6, Q(4, 16), 2); dot(33.5, 18.5, 1, 2);
    C(41, 11, 49, 14, 1.3, 2, 2);
    // 本体
    P([[10, 27], [13, 24], [56, 24], [60, 28], [60, 52], [56, 56], [11, 56], [8, 53], [8, 30]], (u, v, s, tt, x, y) => 9 + tt * 6 + (hash(x, y) > 0.9 ? -4 : 0));
    L([[13, 25.5], [55, 25.5]], 1, 2);
    L([[9.5, 30], [9.5, 52]], 1, 1);
    for (let x = 41; x < 55; x += 3) L([[x, 52], [x + 1, 54]], 1, 1);
    // レンズ
    E(22, 41, 12.5, 12.5, Q(0, 10), 2);
    E(22, 41, 9.5, 9.5, 16, 1);
    E(22, 41, 7, 7, Q(6, 16), 1, true);
    E(22, 41, 3, 3, 16, 1, true);
    const gl = Math.sin(t) * 2;
    L([[18 + gl, 38.5], [19 + gl, 37], [21.5 + gl, 36]], 1, 3);
    dot(25 - gl, 45, 1, 3);
    // 小窓の道路
    R(36, 30, 21, 19, 16, 2, true);
    F(38, 32, 55, 47, (x, y, X, Y) => {
      const h = y - 37;
      if (h < 0) return y < 34 ? 6 : y < 35.5 ? 3 : (x * 1.3 % 9) < 5 && y > 35.5 ? 11 : 0;
      const half = 1 + h * 0.85, dx = x - 46.5;
      if (Math.abs(dx) > half + 1.2) return (y + Math.floor(f / 2)) % 4 < 2 ? 4 : 9;
      if (Math.abs(dx) > half) return 0;
      const phase = (Math.sqrt(h + 1) * 8 - f) % 8;
      if (Math.abs(dx) < 0.8 && (phase + 8) % 8 < 4) return 0;
      return 14;
    }, 0);
    for (const s of [-1, 1]) {
      const u = ((f + (s > 0 ? 8 : 0)) % 16) / 16;
      const x = 46.5 + s * (3 + u * u * 6), y = 36 + u * u * 6;
      L([[x, y], [x, y - 1 - u * 3]], 2, 2);
      E(x, y - 2 - u * 3, 0.7 + u * 1.5, 0.9 + u * 1.7, 16, 1, true);
    }
    // 録画灯
    const on = f % 16 < 9;
    E(38, 52.5, 2.3, 2.1, on ? 0 : 15, 2, true);
    if (on) { glint(34, 52.5, 1); glint(42, 52.5, 1); E(40.5, 34, 1.5, 1.5, 0, 2); }
    R(12, 24.5, 6, 1.5, 0, 1);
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
return dashcam_mono;
},
function(){
const bauble_ornament_mono = (() => {
  // 硝子の飾り玉　12fps・48コマ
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
    const cx = 34, cy = 39, Rr = 21;
    // 吊り輪
    const loop = [];
    for (let i = 0; i <= 32; i++) { const a = i * TAU / 32; loop.push([34 + Math.cos(a) * 4, 9.5 + Math.sin(a) * 4]); }
    L(loop, 2, 5); L(loop, 1, 1);
    const spin = f / N * TAU / 5;
    F(cx - Rr, cy - Rr, cx + Rr, cy + Rr, (x, y) => {
      const nx = (x - cx) / Rr, ny = (y - cy) / Rr, d = nx * nx + ny * ny;
      if (d > 1) return null;
      const nz = Math.sqrt(1 - d);
      let v = -0.45 * nx - 0.55 * ny + 0.7 * nz;
      if (d > 0.78 && nx + ny > 0.35) v = 0.55 + (nx + ny - 0.35) * 0.4;
      const lat = Math.asin(ny), lon = Math.asin(Math.max(-1, Math.min(1, nx / (Math.sqrt(1 - ny * ny) || 1)))) + spin;
      let silver = false;
      const step = TAU / 5;
      const du = ((lon % step) + step * 1.5) % step - step / 2;
      const a = du * Math.cos(lat) * Rr, b = (lat + 0.04) * Rr;
      const r = Math.hypot(a, b);
      if (r < 8) {
        const th = Math.atan2(b, a);
        const k = Math.abs((((th % (Math.PI / 3)) + Math.PI / 3) % (Math.PI / 3)) - Math.PI / 6);
        const off = (Math.PI / 6 - k) * r;
        if (off < 0.75 || r < 1.8 || (Math.abs(r - 4.5) < 0.65 && off < 2.2)) silver = true;
      }
      const zig = 0.64 + Math.abs(((lon * 9 / Math.PI) % 2 + 2) % 2 - 1) * 0.09;
      if (Math.abs(lat - zig) < 0.045 || Math.abs(lat + zig) < 0.045) silver = true;
      const dl = (((lon + step / 2) % step) + step) % step - step / 2;
      if (Math.hypot(dl * Math.cos(lat) * Rr, (lat - 0.38) * Rr) < 1.3 || Math.hypot(dl * Math.cos(lat) * Rr, (lat + 0.46) * Rr) < 1.3) silver = true;
      if (silver) return v > 0.35 ? 0 : 2;
      return Math.max(6, Math.min(16, 17 - v * 11));
    });
    E(25, 29, 3.4, 4.8, (u, v, s, tt, x, y) => (s - 0.4) * (s - 0.4) + (tt - 0.4) * (tt - 0.4) < 0.12 ? 0 : 4, 0);
    dot(29, 24, 1, 2); dot(21, 36, 1, 2); dot(21, 38, 1, 2);
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 16) % 48) / 48;
      const a = u * Math.PI;
      if (u > 0.08 && u < 0.92) glint(cx - Math.cos(a) * 16, cy + 8 + Math.sin(a) * 6 + k * 2, 1);
    }
    // 金具
    R(28, 13, 12, 7, H(0, 11), 2);
    for (let x = 30; x < 39; x += 2.5) L([[x, 15], [x, 19]], 2, 2);
    L([[28.5, 14], [39.5, 14]], 1, 2);
    for (let x = 28; x <= 40; x += 3) E(x, 20.3, 1.7, 1.6, 2, 1);
    if (f % 24 < 10) star(46, 27, [1, 2, 3, 3, 4, 4, 3, 2, 2, 1][f % 24]);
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
return bauble_ornament_mono;
},
function(){
const gingerbread_house_mono = (() => {
  // お菓子の家の置き飾り　12fps・48コマ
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
    const bake = (u, v, s, tt, x, y) => { const h = hash(x >> 1, y >> 1); return h > 0.85 ? 13 : h < 0.1 ? 5 : 9; };
    E(34, 57, 26, 5, D(0, 6));
    R(44, 13, 7, 17, H(5, 14));
    for (let y = 17; y < 29; y += 4) L([[44, y], [51, y]], 2);
    R(43, 11, 9, 4, 0);
    P([[14, 33], [34, 14], [54, 33], [54, 57], [14, 57]], bake);
    for (const s of [-1, 1]) {
      P([[34, 7], [34 + s * 27, 32], [34 + s * 23, 37], [34, 16]], s < 0 ? 0 : (u, v, s0, tt, x, y) => (x + y * 2) % 7 === 0 ? 8 : 1);
      for (let i = 1; i < 9; i++) E(34 + s * i * 2.7, 15.5 + i * 2.3, 1.6, 2.2, 0, 1);
      for (let i = 0; i < 4; i++) {
        const x = 34 + s * (4 + i * 6), y = 13 + i * 5.3, k = (i + (s > 0 ? 2 : 0)) % 4;
        E(x, y, 2.3, 2.3, Q(k % 2 ? 2 : 8, k % 2 ? 11 : 16), 2);
        dot(x - 0.8, y - 0.8, 1, 2);
      }
    }
    E(34, 9, 3.6, 3.6, Q(5, 16), 2, true);
    dot(33, 8, 1, 2);
    const glow = f % 24 < 12;
    E(34, 27, 5, 5, 0, 2);
    E(34, 27, 3.6, 3.6, glow ? 1 : 5, 2);
    L([[34, 23.5], [34, 30.5]], 2, 2); L([[30.5, 27], [37.5, 27]], 2, 2);
    for (const x of [17, 43]) {
      R(x - 1, 38, 10, 11, 0, 2);
      R(x, 39, 8, 9, glow ? 0 : 4, 2);
      R(x, 45, 8, 3, glow ? 3 : 8, 0);
      L([[x + 4, 39], [x + 4, 48]], 2, 2); L([[x, 43], [x + 8, 43]], 2, 2);
      L([[x - 1, 50], [x + 9, 50]], 1, 3);
      if (glow) { glint(x - 2.5, 43.5, 1); glint(x + 10.5, 43.5, 1); }
    }
    P([[28, 57], [28, 43], [30, 39.5], [34, 38], [38, 39.5], [40, 43], [40, 57]], 0, 2);
    P([[29.5, 57], [29.5, 43.5], [31.5, 40.5], [34, 39.5], [36.5, 40.5], [38.5, 43.5], [38.5, 57]], H(8, 15), 2);
    dot(37, 49.5, 1, 3);
    E(34, 44, 1.8, 1.8, 0, 2);
    // 飴の杖
    for (const s of [-1, 1]) {
      const x = 34 + s * 23;
      const cane = (u, v, s0, tt, X, Y) => (X + Y) % 7 < 3 ? 16 : 0;
      C(x, 56, x, 44, 1.4, cane, 2, true);
      C(x, 44, x - s * 2, 41.5, 1.4, cane, 1, true);
      C(x - s * 2, 41.5, x - s * 4, 44, 1.4, cane, 1, true);
    }
    for (const [x, k] of [[19, 6], [24, 12], [45, 3], [50, 9]]) { E(x, 57, 2.2, 2.2, Q(k - 3, k + 4), 2); dot(x - 0.7, 56.3, 1, 2); }
    for (let i = 0; i < 5; i++) {
      const u = ((f + i * 9.6) % 48) / 48;
      const r = u < 0.6 ? 2 : 1.2;
      E(47.5 + Math.sin(u * 6 + i) * 2 + u * 9, 9 - u * 5, r, r * 0.9, 0, 1);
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
return gingerbread_house_mono;
},
function(){
const tiki_statue_mono = (() => {
  // 南の島の木彫り神像　12fps・48コマ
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
    const bark = (lo) => (u, v, s, tt, x, y) => {
      const k = Math.sin(x * 0.75 + Math.sin(y * 0.09) * 3);
      return Math.min(16, Math.max(0, lo + Math.max(0, s - 0.3) * 9 + (k > 0.86 ? 6 : 0)));
    };
    E(34, 58.5, 26, 3.5, (u, v, s, tt, x, y) => hash(x >> 1, y) > 0.6 ? 12 : 6);
    for (const s of [-1, 1]) {
      const x = 34 + s * 21;
      C(x, 30, x, 57.5, 1.8, H(1, 12));
      for (let y = 36; y < 56; y += 7) { R(x - 2, y, 4, 1.6, 16, 0); L([[x - 2, y + 2.5], [x + 2, y + 2.5]], 1); }
      P([[x - 5, 24], [x + 5, 24], [x + 3, 31], [x - 3, 31]], H(4, 15));
      L([[x - 4.5, 25.5], [x + 4.5, 25.5]], 1, 2);
      const ph = t * 4 + (s > 0 ? 2 : 0);
      const sw = Math.sin(ph) * 2.2, h = 12 + Math.sin(t * 3 + s) * 2;
      P([[x - 5, 22], [x - 4, 18], [x - 1 + sw * 0.5, 17], [x + sw, 23 - h], [x + 2 + sw * 0.4, 16], [x + 4, 14 + Math.cos(ph)], [x + 5, 21], [x + 3, 24], [x - 3, 24]], (u, v) => v > 20 ? 2 : v > 16 ? 6 : 11, 2);
      E(x + sw * 0.3, 20, 2.8, 4, 1, 1);
      E(x + sw * 0.2, 21.5, 1.6, 2.4, 0, 0);
      const u = (f + (s > 0 ? 12 : 0)) % 24;
      glint(x + Math.sin(u * 0.5) * 3, 14 - u * 0.4, u < 12 ? 2 : 1);
    }
    // 像
    P([[24, 9], [28, 6], [40, 6], [44, 9], [46, 20], [44, 56], [47, 60], [21, 60], [24, 56], [22, 20]], bark(5), 2, true);
    P([[23, 9], [27, 4], [30, 9], [34, 4], [38, 9], [41, 4], [45, 9], [44, 13], [24, 13]], bark(8));
    L([[24, 14.5], [44, 14.5]], 2, 2); L([[24, 15.8], [44, 15.8]], 1, 2);
    P([[23, 17], [33, 20], [33, 23], [23, 20]], 2);
    P([[45, 17], [35, 20], [35, 23], [45, 20]], 5);
    const gold = f % 24 >= 8 && f % 24 < 20;
    for (const x of [28, 40]) {
      E(x, 26, 5.2, 4.8, gold ? 0 : 5, 2);
      const sp = [];
      for (let i = 0; i <= 40; i++) { const a = i * 0.34, r = i * 0.095; sp.push([x + Math.cos(a) * r, 26 + Math.sin(a) * r]); }
      L(sp, 2, 2);
    }
    if (gold && f % 24 < 14) { star(23, 23, 2.3); star(45, 23, 2.3); }
    P([[32, 23], [36, 23], [38, 36], [36, 38], [32, 38], [30, 36]], H(1, 11));
    dot(31.5, 35.8, 2, 3); dot(36.5, 35.8, 2, 3);
    P([[24, 40], [30, 39], [38, 39], [44, 40], [42, 48], [37, 51], [31, 51], [26, 48]], 16, 2, true);
    for (let x = 27; x < 42; x += 4) {
      P([[x, 40.5], [x + 3, 40.5], [x + 3, 43.5], [x, 43.5]], 0, 1);
      P([[x, 46], [x + 3, 46], [x + 3, 48.8], [x, 48.8]], 1, 1);
    }
    L([[30, 45], [38, 45]], 1, 1);
    L([[24, 53], [44, 53]], 2, 2); L([[24, 54.5], [44, 54.5]], 1, 1);
    for (let x = 24; x < 43; x += 5) L([[x, 59], [x + 2.5, 55.5], [x + 5, 59]], 2, 2);
    L([[23, 32], [27, 37]], 2, 2); L([[45, 32], [41, 37]], 2, 2);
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
return tiki_statue_mono;
},
function(){
const onigawara_mono = (() => {
  // 屋根の鬼瓦　12fps・48コマ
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
    const sheen = (f / N) * 110 - 25;
    const sil = base => (u, v, s, tt, x, y) => {
      const d = u + v * 0.6 - sheen;
      return Math.max(0, base + (s + tt - 1) * 5 - (d > 0 && d < 7 ? 3 : 0) - (d > 2 && d < 4 ? 3 : 0) + (hash(x, y) > 0.94 ? 4 : 0));
    };
    P([[8, 54], [60, 54], [62, 58], [6, 58]], sil(10));
    for (let x = 11; x <= 57; x += 9.2) E(x, 58.5, 4.2, 3.6, sil(8));
    for (let x = 11; x <= 57; x += 9.2) E(x, 58.5, 1.6, 1.4, 15, 0);
    P([[12, 55], [8, 46], [13, 42], [9, 34], [14, 29], [13, 18], [22, 12], [34, 9], [46, 12], [55, 18], [54, 29], [59, 34], [55, 42], [60, 46], [56, 55]], sil(10));
    for (const s of [-1, 1]) {
      const x = 34 + s * 20;
      L([[x, 46], [x + s * 2, 47], [x + s * 2, 50], [x - s, 51], [x - s * 3, 49], [x - s * 3, 45], [x, 43], [x + s * 3, 45]], 1, 2);
      P([[34 + s * 5, 20], [34 + s * 9, 11], [34 + s * 17, 7], [34 + s * 23, 6], [34 + s * 18, 11], [34 + s * 16, 17], [34 + s * 13, 22]], D(0, 4), 2);
      L([[34 + s * 9, 15], [34 + s * 13, 17]], 2, 2); L([[34 + s * 12, 11], [34 + s * 15, 13]], 2, 2);
      P([[34 + s * 2, 27], [34 + s * 6, 21], [34 + s * 15, 20], [34 + s * 20, 25], [34 + s * 14, 24], [34 + s * 7, 26], [34 + s * 3, 30]], sil(2), 2);
      E(34 + s * 15, 39, 6.5, 6, Q(3, 13), 2);
    }
    const glance = f < 12 ? 0 : f < 22 ? -2 : f < 34 ? 2 : 0;
    const flash = f >= 38 && f < 45;
    for (const s of [-1, 1]) {
      const x = 34 + s * 9;
      E(x, 31, 6, 5.2, sil(6), 2);
      E(x, 31, 4.4, 3.8, 0, 2);
      E(x + glance, 31.3, 2, 2.3, 16, 0);
      dot(x + glance - 0.8, 30.3, 1, 2);
      if (flash) star(x + s * 5, 26, f % 2 ? 2 : 3.2);
    }
    E(34, 36, 5.5, 5, Q(0, 11), 2);
    E(30.5, 38, 2.2, 2, Q(1, 12), 2); E(37.5, 38, 2.2, 2, Q(1, 12), 2);
    dot(30.5, 38.8, 2, 3); dot(37.5, 38.8, 2, 3);
    L([[34, 25], [34, 29]], 1, 2);
    P([[20, 43], [27, 42], [34, 43], [41, 42], [48, 43], [45, 50], [39, 53], [29, 53], [23, 50]], 16, 2, true);
    for (let x = 25; x < 43; x += 4) { R(x, 43.5, 3, 3, 3, 1); R(x, 50, 3, 2, 3, 1); }
    E(34, 49, 4, 2, 9, 1);
    P([[22, 43], [26, 43], [24, 50]], 0, 1);
    P([[42, 43], [46, 43], [44, 50]], 0, 1);
    P([[27, 52], [30, 52], [28, 46]], 0, 1);
    P([[38, 52], [41, 52], [40, 46]], 0, 1);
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
return onigawara_mono;
},
function(){
const african_wood_mask_mono = (() => {
  // 彫刻の祭礼仮面　12fps・48コマ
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
    const tilt = Math.sin(t) * 0.11;
    const cx = 34, cy = 32;
    const Rm = p => rot(p, cx, cy, tilt);
    const one = (x, y) => Rm([[x, y]])[0];
    const lit = Math.floor(f / 8) % 6;
    // 繊維の房
    for (let i = 0; i < 15; i++) {
      const a = 0.12 + i / 14 * (Math.PI - 0.24);
      const p = one(34 + Math.cos(a) * 13, 39 + Math.sin(a) * 11);
      const sway = Math.sin(t + i * 0.4) * 2.2 - Math.cos(t) * 1.5;
      const ex = p[0] + Math.cos(a) * 7 + sway, ey = Math.min(61, p[1] + 9 + (i % 3));
      C(p[0], p[1], ex, ey, 1.3, i % 2 ? 1 : 7, 2);
      L([[ex - 1.3, ey - 2], [ex + 1, ey - 2]], 2, 2);
    }
    P(Rm([[28, 13], [27, 6], [31, 9], [34, 4], [37, 9], [41, 6], [40, 13]]), D(6, 14));
    const grain = (u, v, s, tt, x, y) => {
      const k = Math.sin((u - 34) * 1.6 + Math.sin(v * 0.22) * 2.5);
      return Math.min(16, 7 + Math.max(0, s - 0.3) * 11 + (k > 0.85 ? 6 : 0) - (s < 0.2 ? 3 : 0));
    };
    P(Rm([[24, 13], [29, 10], [39, 10], [44, 13], [48, 23], [47, 34], [43, 45], [39, 53], [34, 55], [29, 53], [25, 45], [21, 34], [20, 23]]), grain, 2, true);
    for (const s of [-1, 1]) P(Rm([[34 + s * 14, 23], [34 + s * 19, 26], [34 + s * 18, 35], [34 + s * 13, 34]]), D(5, 13));
    for (const s of [-1, 1]) { const p = one(34 + s * 17, 36); E(p[0], p[1], 2.1, 2.1, 0, 2); dot(p[0], p[1], 2, 2); }
    // 額の三角
    for (let i = 0; i < 5; i++) {
      const x = 25 + i * 4;
      P(Rm([[x, 14], [x + 4, 14], [x + 2, 19]]), lit === 0 ? 0 : i % 2 ? 16 : 1, 2);
    }
    L(Rm([[23, 21.5], [45, 21.5]]), 2, 5); L(Rm([[23, 21.5], [45, 21.5]]), 1, lit === 1 ? 3 : 1);
    for (const s of [-1, 1]) {
      P(Rm([[34 + s * 2, 28], [34 + s * 7, 24], [34 + s * 12, 27], [34 + s * 8, 31], [34 + s * 3, 30]]), lit === 2 ? 0 : 2, 2);
      L(Rm([[34 + s * 4, 28], [34 + s * 9, 28]]), 2, 3);
      for (let k = 0; k < 3; k++) {
        const line = Rm([[34 + s * 12, 33 + k * 3], [34 + s * 6, 36 + k * 3]]);
        L(line, 2, 4); L(line, 1, lit === 3 ? 3 : 1);
      }
    }
    P(Rm([[32, 22], [36, 22], [37, 39], [34, 41], [31, 39]]), lit === 4 ? 2 : 13, 2, true);
    for (let y = 24; y < 38; y += 4) { const p = one(34, y); dot(p[0], p[1], 1, lit === 4 ? 3 : 2); }
    P(Rm([[29, 45], [34, 43], [39, 45], [34, 49]]), 0, 2);
    L(Rm([[30, 45], [34, 46], [38, 45]]), 2, 2);
    L(Rm([[32, 44], [32, 48]]), 2); L(Rm([[36, 44], [36, 48]]), 2);
    for (let i = 0; i < 3; i++) { const p = one(31 + i * 3, 52); E(p[0], p[1], 1.2, 1.2, lit === 5 ? 0 : 4, 1); }
    if (lit === 0) { const p = one(43, 13); star(p[0], p[1], 2.5); }
    if (lit === 3) { const p = one(20, 33); star(p[0], p[1], 2.5); }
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
return african_wood_mask_mono;
},
function(){
const carillon_bells_mono = (() => {
  // 鐘を連ねたカリヨン　12fps・48コマ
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
    P([[6, 15], [34, 5], [62, 15], [59, 18], [9, 18]], (u, v, s, tt, x, y) => (x % 8 === 0 || y % 5 === 0) ? 16 : 7 + s * 6, 2);
    L([[10, 15], [34, 7], [58, 15]], 1, 2);
    E(34, 5.5, 2, 2, 0, 2);
    const wood = (u, v, s, tt, x, y) => (s < 0.3 ? 5 : 11) + (hash(x, y >> 3) > 0.8 ? 4 : 0);
    for (const x of [9, 55]) R(x, 17, 4, 42, wood);
    R(12, 19, 44, 3, V(5, 14));
    R(12, 36, 44, 3, V(5, 14));
    R(6, 57, 56, 5, V(3, 13));
    for (const x of [12, 55]) { dot(x, 20.5, 1, 3); dot(x, 37.5, 1, 3); }
    const bells = [[19, 22, 4.5, 11, 0], [34, 22, 4.5, 11, 24], [49, 22, 4.5, 11, 8], [24, 39, 7.5, 15, 32], [44, 39, 7.5, 15, 16]];
    const rings = [];
    for (const [x, y, w, h, start] of bells) {
      const u = (f - start + 48) % 48;
      const ang = u < 24 ? Math.sin(u * Math.PI / 5) * 0.34 * (1 - u / 24) : 0;
      const Rb = p => rot(p, x, y, ang);
      C(x, y - 1, x, y + 2, 0.8, 16, 1, true);
      P(Rb([[x - w * 0.45, y + 3], [x - w * 0.25, y + 1], [x + w * 0.25, y + 1], [x + w * 0.45, y + 3], [x + w * 0.62, y + h * 0.65], [x + w, y + h - 1], [x + w, y + h], [x - w, y + h], [x - w, y + h - 1], [x - w * 0.62, y + h * 0.65]]), (a, b, s) => s < 0.22 ? 5 : s < 0.45 ? 1 : s < 0.65 ? 6 : s < 0.83 ? 11 : 15, 2);
      L(Rb([[x - w * 0.85, y + h - 2], [x + w * 0.85, y + h - 2]]), 2, 2);
      L(Rb([[x - w * 0.55, y + h * 0.45], [x + w * 0.55, y + h * 0.45]]), 2);
      L(Rb([[x - w * 0.55, y + h * 0.45 + 1.4], [x + w * 0.55, y + h * 0.45 + 1.4]]), 2);
      L(Rb([[x - w * 0.3, y + 4], [x - w * 0.45, y + h * 0.7]]), 1, 2);
      // 撞木
      const side = x < 34 ? -1 : 1;
      const gap = u < 3 ? 0 : u < 8 ? (u - 3) * 0.7 : u < 44 ? 3.5 : (48 - u) * 0.8;
      const hx = x + side * (w + 1.5 + gap * (w < 7 ? 0.7 : 1)), hy = y + h - 3;
      C(hx + side * 2.5, hy - 5, hx, hy, 0.6, 16, 1, true);
      E(hx, hy, 1.8, 1.8, Q(2, 14), 2);
      if (u < 16) rings.push([x, y + h * 0.6, w, u]);
      if (u < 3) star(x + side * w, y + h - 3, 2.3);
    }
    for (const [x, y, w, u] of rings) {
      const r = w + 1 + u * 0.55;
      for (let i = 0; i < 48; i++) {
        const a = i * TAU / 48;
        if (Math.abs(Math.sin(a)) > 0.6 || i % (u > 9 ? 6 : 3)) continue;
        const qx = x + Math.cos(a) * r, qy = y + Math.sin(a) * r;
        if (qx > 6 && qx < 62) dot(qx, qy, 1, 2);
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
return carillon_bells_mono;
}
]);
