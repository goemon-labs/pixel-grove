window.pixelBatch("4841-mono",[
function(){
const mirror_house_mono = (() => {
  // 鏡の館ミラーハウス 1bit 12fps 48コマ
  const S = 156, K = 2.15, O = 2.75, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(S * S); // 0 透明 / 1 黒 / 2 白
  const msk = new Uint8Array(S * S);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const RING = [0, 1, 2, 3].map(r => {
    const a = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 0.5) a.push(y * S + x);
    return a;
  });
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  let ca = 1, sa = 0, ox = 0, oy = 0, tx = 0, ty = 0;
  // 回転と平行移動（引数なしで解除）
  function xf(a, x, y, dx, dy) {
    ca = Math.cos(a || 0); sa = Math.sin(a || 0); ox = x || 0; oy = y || 0; tx = dx || 0; ty = dy || 0;
  }
  function dev(x, y) {
    return [O + (ox + tx + (x - ox) * ca - (y - oy) * sa) * K, O + (oy + ty + (x - ox) * sa + (y - oy) * ca) * K];
  }
  function bounds(x0, y0, x1, y1) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]);
    }
    return [Math.max(1, Math.floor(a)), Math.max(1, Math.floor(b)), Math.min(S - 2, Math.ceil(c)), Math.min(S - 2, Math.ceil(d))];
  }
  // 部品を塗り、外周に lw px の黒い主線を引く（tone: 0=黒 .. 1=白）
  function fill(x0, y0, x1, y1, inside, tone, lw) {
    const [a, b, c, d] = bounds(x0, y0, x1, y1);
    const fn = typeof tone === "function";
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const X = (x - O) / K - ox - tx, Y = (y - O) / K - oy - ty;
        const lx = ox + X * ca + Y * sa, ly = oy - X * sa + Y * ca;
        if (!inside(lx, ly)) continue;
        const i = y * S + x;
        msk[i] = 1;
        g[i] = (fn ? tone(lx, ly, x, y) : tone) > B4[(y & 3) * 4 + (x & 3)] ? 2 : 1;
      }
    }
    const ring = RING[lw === undefined ? 2 : lw];
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const i = y * S + x;
        if (!msk[i] || (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S])) continue;
        for (let k = 0; k < ring.length; k++) if (!msk[i + ring[k]]) g[i + ring[k]] = 1;
      }
    }
    for (let y = b; y <= d; y++) msk.fill(0, y * S + a, y * S + c + 1);
  }
  // 描画済みの画素だけに模様を重ねる（null は変更なし）
  function paint(x0, y0, x1, y1, fn) {
    const [a, b, c, d] = bounds(x0, y0, x1, y1);
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const i = y * S + x;
        if (!g[i]) continue;
        const X = (x - O) / K - ox - tx, Y = (y - O) / K - oy - ty;
        const v = fn(ox + X * ca + Y * sa, oy - X * sa + Y * ca, x, y);
        if (v !== null) g[i] = v > B4[(y & 3) * 4 + (x & 3)] ? 2 : 1;
      }
    }
  }
  function E(cx, cy, rx, ry, t, lw) {
    if (Array.isArray(t)) {
      const lo = t[0], hi = t[1];
      t = (x, y) => {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const s = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
        return lo + (hi - lo) * clamp((s + 0.45) / 1.3);
      };
    }
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, t, lw);
  }
  function P(p, t, lw) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), c = Math.max(...xs), d = Math.max(...ys);
    if (Array.isArray(t)) {
      const lo = t[0], hi = t[1];
      t = (x, y) => hi + (lo - hi) * clamp(((x - a) / (c - a || 1) * 1.2 + (y - b) / (d - b || 1) * 0.8) / 2);
    }
    fill(a, b, c, d, (x, y) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) hit = !hit;
      }
      return hit;
    }, t, lw);
  }
  function R(x, y, w, h, t, lw) { P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], t, lw); }
  // 太さの変わる丸棒
  function C(x0, y0, x1, y1, r0, r1, t, lw) {
    const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    const near = (x, y) => clamp(((x - x0) * dx + (y - y0) * dy) / l2);
    if (Array.isArray(t)) {
      const lo = t[0], hi = t[1];
      t = (x, y) => {
        const u = near(x, y), r = r0 + (r1 - r0) * u;
        return lo + (hi - lo) * clamp(0.5 - ((x - x0 - dx * u) * 0.55 + (y - y0 - dy * u) * 0.75) / r * 0.8);
      };
    }
    fill(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const u = near(x, y), r = r0 + (r1 - r0) * u, px = x - x0 - dx * u, py = y - y0 - dy * u;
      return px * px + py * py <= r * r;
    }, t, lw);
  }
  function put(x, y, c, clip) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (!clip || g[i]) g[i] = c ? 2 : 1;
  }
  // 線（c: 0=黒 1=白, w: 画面上の太さ, clip: 絵の上だけ）
  function L(x0, y0, x1, y1, c, w, clip) {
    const a = dev(x0, y0), b = dev(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    const s = w || 2;
    for (let k = 0; k <= n; k++) {
      const X = Math.round(a[0] + (b[0] - a[0]) * k / n - (s - 1) / 2);
      const Y = Math.round(a[1] + (b[1] - a[1]) * k / n - (s - 1) / 2);
      for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(X + i, Y + j, c, clip);
    }
  }
  function PL(p, c, w, clip) {
    for (let k = 0; k < p.length - 1; k++) L(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], c, w, clip);
  }
  // 点（r は画面上の半径）
  function D(x, y, r, c, clip) {
    const p = dev(x, y), X = Math.round(p[0]), Y = Math.round(p[1]), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.3) put(X + i, Y + j, c, clip);
  }
  // 十字のきらめき（r は画面上の長さ）
  function spark(x, y, r) {
    const p = dev(x, y), X = Math.round(p[0]), Y = Math.round(p[1]);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { put(X + i, Y + j, 0); put(X + j, Y + i, 0); }
    }
    for (let i = -r; i <= r; i++) { put(X + i, Y, 1); put(X, Y + i, 1); }
    if (r > 3) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(X + i, Y + j, 1);
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, off) {
    for (let k = 0; k < h; k += 0.5) {
      if ((k / h + 1 - t % 1) % 1 > 0.7) continue;
      D(x + 2 * Math.sin(k * 0.55 - t * TAU * 2 + off), y - k, k < h * 0.6 ? 1.6 : 1, 1);
    }
  }
  function bake(fn) { xf(); g.fill(0); fn(); return g.slice(); }
  function flush() {
    for (let i = 0; i < g.length; i++) {
      let v = g[i];
      if (!v && (g[i - 1] === 2 || g[i + 1] === 2 || g[i - S] === 2 || g[i + S] === 2)) v = 1;
      out[i] = v === 2 ? 0xfffbffff : v ? 0xff1a1010 : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const house = bake(() => {
    P([[35, 7], [63, 24], [7, 24]], (x, y) => {
      const k = Math.floor(((x - 35) / (y - 4)) * 2.6 + 20);
      return k % 2 ? (x > 38 ? 0.2 : 0.35) : (x > 38 ? 0.75 : 1);
    });
    for (let k = 0; k < 8; k++) E(10.5 + k * 7, 24, 3.6, 3.6, k % 2 ? [0.1, 0.55] : [0.6, 1.1], 1);
    R(9, 27, 53, 34, (x, y) => ((Math.round(y) % 4 === 0) ? 0.2 : 0.5));
    R(14, 30, 43, 31, 0);
    R(7, 61, 57, 3, (x, y) => (y < 62.2 ? 0.9 : 0.3));
  });
  function scene(f, t, ph) {
    g.set(house);
    R(34, 4.5, 1.5, 4, 0.9, 1);
    P([[36, 4], [44 + Math.sin(ph * 3), 6], [36, 8.8]], 0.3, 1);
    const fig = (cx, base, s, st, tone, clip) => {
      const h = 17 * s * (1 + st * 0.18), w = s * (1 - st * 0.14);
      const inside = (x, y) => x >= clip[0] && x <= clip[1] && y >= clip[2];
      const head = base - h + 3.5 * s;
      paint(cx - 5 * w, base - h - 1, cx + 5 * w, base, (x, y) => {
        if (!inside(x, y)) return null;
        const inHead = ((x - cx) / (4 * w)) ** 2 + ((y - head) / (4 * s)) ** 2 <= 1;
        const v = (y - (base - h + 7 * s)) / (h - 7 * s - h * 0.2);
        const inBody = v >= 0 && v <= 1 && Math.abs(x - cx) <= (3 + 1.5 * v) * w;
        const inLeg = y > base - h * 0.2 && y <= base && Math.abs(Math.abs(x - cx) - 2.2 * w) <= 1.1 * w;
        return inHead || inBody || inLeg ? tone : null;
      });
      if (s > 0.6 && inside(cx - 1.5 * w, head) && inside(cx + 1.5 * w, head)) { D(cx - 1.5 * w, head - 0.5 * s, 1.4, 1); D(cx + 1.5 * w, head - 0.5 * s, 1.4, 1); }
    };
    for (const p of [[15, 31, 12, 29, 1], [28.5, 33, 14, 27, 0], [44, 31, 12, 29, 2]]) {
      const [x, y, w, h, id] = p;
      R(x, y, w, h, (px, py) => 0.55 + 0.45 * (py - y) / h, 2);
      for (let n = 2; n >= 0; n--) {
        const s = [1, 0.72, 0.5][n];
        const off = id === 1 ? n * 2.6 : id === 2 ? -n * 2.6 : (n === 1 ? 3.6 : n === 2 ? -3.6 : 0);
        fig(x + w / 2 + off, y + h - 2 - n * 3, s, Math.sin(ph * 2 - n * 0.9 - id), [0, 0.2, 0.45][n], [x, x + w, y]);
      }
    }
    // 鏡面を走る光
    const sweep = (f % 24) * 4;
    paint(15, 31, 56, 60, (x, y) => {
      if ((x > 27 && x < 28.5) || (x > 42.5 && x < 44)) return null;
      const d = x + (y - 31) * 0.6 - 4 - sweep;
      return (d >= 0 && d < 3) || (d >= 4.5 && d < 5.5) ? 1 : null;
    });
    for (let k = 0; k < 4; k++) {
      for (const x of [11.5, 59.5]) {
        const on = (k + (f >> 2)) % 3 === 0;
        E(x, 33 + k * 7.5, 1.8, 1.8, on ? 1 : 0.15, 2);
        if (on) spark(x, 33 + k * 7.5, 4);
      }
    }
    if (f % 24 < 12) spark(18, 34, f % 12 < 6 ? 5 : 3);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(0);
    xf();
    scene(f, f / N, f * TAU / N);
    return flush();
  };
})();
return mirror_house_mono;
},
function(){
const lint_remover_mono = (() => {
  // 毛玉取り機 1bit 12fps 48コマ
  const S = 156, K = 2.15, O = 2.75, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(S * S); // 0 透明 / 1 黒 / 2 白
  const msk = new Uint8Array(S * S);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const RING = [0, 1, 2, 3].map(r => {
    const a = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 0.5) a.push(y * S + x);
    return a;
  });
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  let ca = 1, sa = 0, ox = 0, oy = 0, tx = 0, ty = 0;
  // 回転と平行移動（引数なしで解除）
  function xf(a, x, y, dx, dy) {
    ca = Math.cos(a || 0); sa = Math.sin(a || 0); ox = x || 0; oy = y || 0; tx = dx || 0; ty = dy || 0;
  }
  function dev(x, y) {
    return [O + (ox + tx + (x - ox) * ca - (y - oy) * sa) * K, O + (oy + ty + (x - ox) * sa + (y - oy) * ca) * K];
  }
  function bounds(x0, y0, x1, y1) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]);
    }
    return [Math.max(1, Math.floor(a)), Math.max(1, Math.floor(b)), Math.min(S - 2, Math.ceil(c)), Math.min(S - 2, Math.ceil(d))];
  }
  // 部品を塗り、外周に lw px の黒い主線を引く（tone: 0=黒 .. 1=白）
  function fill(x0, y0, x1, y1, inside, tone, lw) {
    const [a, b, c, d] = bounds(x0, y0, x1, y1);
    const fn = typeof tone === "function";
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const X = (x - O) / K - ox - tx, Y = (y - O) / K - oy - ty;
        const lx = ox + X * ca + Y * sa, ly = oy - X * sa + Y * ca;
        if (!inside(lx, ly)) continue;
        const i = y * S + x;
        msk[i] = 1;
        g[i] = (fn ? tone(lx, ly, x, y) : tone) > B4[(y & 3) * 4 + (x & 3)] ? 2 : 1;
      }
    }
    const ring = RING[lw === undefined ? 2 : lw];
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const i = y * S + x;
        if (!msk[i] || (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S])) continue;
        for (let k = 0; k < ring.length; k++) if (!msk[i + ring[k]]) g[i + ring[k]] = 1;
      }
    }
    for (let y = b; y <= d; y++) msk.fill(0, y * S + a, y * S + c + 1);
  }
  // 描画済みの画素だけに模様を重ねる（null は変更なし）
  function paint(x0, y0, x1, y1, fn) {
    const [a, b, c, d] = bounds(x0, y0, x1, y1);
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const i = y * S + x;
        if (!g[i]) continue;
        const X = (x - O) / K - ox - tx, Y = (y - O) / K - oy - ty;
        const v = fn(ox + X * ca + Y * sa, oy - X * sa + Y * ca, x, y);
        if (v !== null) g[i] = v > B4[(y & 3) * 4 + (x & 3)] ? 2 : 1;
      }
    }
  }
  function E(cx, cy, rx, ry, t, lw) {
    if (Array.isArray(t)) {
      const lo = t[0], hi = t[1];
      t = (x, y) => {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const s = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
        return lo + (hi - lo) * clamp((s + 0.45) / 1.3);
      };
    }
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, t, lw);
  }
  function P(p, t, lw) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), c = Math.max(...xs), d = Math.max(...ys);
    if (Array.isArray(t)) {
      const lo = t[0], hi = t[1];
      t = (x, y) => hi + (lo - hi) * clamp(((x - a) / (c - a || 1) * 1.2 + (y - b) / (d - b || 1) * 0.8) / 2);
    }
    fill(a, b, c, d, (x, y) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) hit = !hit;
      }
      return hit;
    }, t, lw);
  }
  function R(x, y, w, h, t, lw) { P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], t, lw); }
  // 太さの変わる丸棒
  function C(x0, y0, x1, y1, r0, r1, t, lw) {
    const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    const near = (x, y) => clamp(((x - x0) * dx + (y - y0) * dy) / l2);
    if (Array.isArray(t)) {
      const lo = t[0], hi = t[1];
      t = (x, y) => {
        const u = near(x, y), r = r0 + (r1 - r0) * u;
        return lo + (hi - lo) * clamp(0.5 - ((x - x0 - dx * u) * 0.55 + (y - y0 - dy * u) * 0.75) / r * 0.8);
      };
    }
    fill(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const u = near(x, y), r = r0 + (r1 - r0) * u, px = x - x0 - dx * u, py = y - y0 - dy * u;
      return px * px + py * py <= r * r;
    }, t, lw);
  }
  function put(x, y, c, clip) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (!clip || g[i]) g[i] = c ? 2 : 1;
  }
  // 線（c: 0=黒 1=白, w: 画面上の太さ, clip: 絵の上だけ）
  function L(x0, y0, x1, y1, c, w, clip) {
    const a = dev(x0, y0), b = dev(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    const s = w || 2;
    for (let k = 0; k <= n; k++) {
      const X = Math.round(a[0] + (b[0] - a[0]) * k / n - (s - 1) / 2);
      const Y = Math.round(a[1] + (b[1] - a[1]) * k / n - (s - 1) / 2);
      for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(X + i, Y + j, c, clip);
    }
  }
  function PL(p, c, w, clip) {
    for (let k = 0; k < p.length - 1; k++) L(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], c, w, clip);
  }
  // 点（r は画面上の半径）
  function D(x, y, r, c, clip) {
    const p = dev(x, y), X = Math.round(p[0]), Y = Math.round(p[1]), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.3) put(X + i, Y + j, c, clip);
  }
  // 十字のきらめき（r は画面上の長さ）
  function spark(x, y, r) {
    const p = dev(x, y), X = Math.round(p[0]), Y = Math.round(p[1]);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { put(X + i, Y + j, 0); put(X + j, Y + i, 0); }
    }
    for (let i = -r; i <= r; i++) { put(X + i, Y, 1); put(X, Y + i, 1); }
    if (r > 3) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(X + i, Y + j, 1);
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, off) {
    for (let k = 0; k < h; k += 0.5) {
      if ((k / h + 1 - t % 1) % 1 > 0.7) continue;
      D(x + 2 * Math.sin(k * 0.55 - t * TAU * 2 + off), y - k, k < h * 0.6 ? 1.6 : 1, 1);
    }
  }
  function bake(fn) { xf(); g.fill(0); fn(); return g.slice(); }
  function flush() {
    for (let i = 0; i < g.length; i++) {
      let v = g[i];
      if (!v && (g[i - 1] === 2 || g[i + 1] === 2 || g[i - S] === 2 || g[i + S] === 2)) v = 1;
      out[i] = v === 2 ? 0xfffbffff : v ? 0xff1a1010 : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function pill(x, y, r) {
    E(x, y, r, r * 0.92, [0.45, 1.15], 1);
    D(x - 0.6, y - 0.2, 0.8, 0); D(x + 0.7, y + 0.6, 0.8, 0);
  }
  const cloth = bake(() => {
    P([[8, 46], [61, 44], [64, 61], [60, 63], [9, 63], [5, 58]], (x, y, X, Y) => {
      const u = X % 8, v = (Y + (u < 4 ? u : 7 - u)) % 5;
      if (u === 0) return 0;
      return v === 0 ? 0 : y > 59 ? 0.25 : v < 3 ? 0.7 : 0.45;
    });
    for (let x = 9; x < 61; x += 4) L(x, 62, x, 64.5, 0, 3);
  });
  function scene(f, t, ph) {
    g.set(cloth);
    const mv = Math.sin(ph) * 7;
    for (const q of [[13, 50], [20, 57], [53, 49], [58, 56], [31, 59], [46, 59]]) {
      if (Math.abs(q[0] - (27 + mv)) > 11) pill(q[0], q[1], 2.6);
    }
    xf(0, 0, 0, mv, 0);
    E(27, 46, 14, 9, [0.15, 0.95]);
    E(27, 47.5, 11.5, 6.5, (x, y, X, Y) => {
      const u = (X + (f % 4) + (Math.floor(Y / 3) & 1) * 2) % 4;
      return u < 2 && Y % 3 < 2 ? 0 : 1;
    }, 1);
    P([[18, 24], [37, 20], [40, 40], [33, 43], [21, 43], [16, 38]], (x) => (x > 35 ? 0.75 : 1));
    [[0, 6, 2.8], [2.1, 5, 2.4], [4.2, 6.5, 2.2], [1.1, 2.5, 2], [3.3, 3, 2.6]].forEach((b) => {
      const a = b[0] + ph * 4;
      pill(28 + Math.cos(a) * b[1], 32 + Math.sin(a) * b[1], b[2]);
    });
    L(19.5, 27, 19.5, 36, 0, 1); L(19.5, 39, 19.5, 40, 0, 1);
    C(31, 21, 47, 11, 8, 6, [0.05, 0.75]);
    C(47, 11, 50, 10, 6, 5.5, [0.05, 0.75]);
    P([[17, 24], [37, 18], [39, 23], [18, 29]], (x, y) => (y < 23 ? 0.55 : 0.25));
    E(36, 17, 3.2, 3.2, [0.7, 1.2]); E(36, 17, 1.4, 1.4, 0.2, 1);
    PL([[39, 10.5], [47, 6.5]], 1, 2, true);
    xf();
    for (let k = 0; k < 3; k++) {
      const u = (t * 4 + k / 3) % 1;
      const x = 27 + mv + (k - 1) * 15 * (1 - u), y = 57 - u * 12;
      if (u < 0.85) pill(x, y, u > 0.6 ? 1.2 : 2);
    }
    for (let k = 0; k < 3; k++) {
      const x = 50 + mv * 0.5 + k * 3, y = 27 + k * 6;
      if ((f + k * 4) % 12 < 8) L(x, y, x + 5, y, 0, 2);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(0);
    xf();
    scene(f, f / N, f * TAU / N);
    return flush();
  };
})();
return lint_remover_mono;
},
function(){
const hiyashi_ame_mono = (() => {
  // 冷やし飴 1bit 12fps 48コマ
  const S = 156, K = 2.15, O = 2.75, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(S * S); // 0 透明 / 1 黒 / 2 白
  const msk = new Uint8Array(S * S);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const RING = [0, 1, 2, 3].map(r => {
    const a = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 0.5) a.push(y * S + x);
    return a;
  });
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  let ca = 1, sa = 0, ox = 0, oy = 0, tx = 0, ty = 0;
  // 回転と平行移動（引数なしで解除）
  function xf(a, x, y, dx, dy) {
    ca = Math.cos(a || 0); sa = Math.sin(a || 0); ox = x || 0; oy = y || 0; tx = dx || 0; ty = dy || 0;
  }
  function dev(x, y) {
    return [O + (ox + tx + (x - ox) * ca - (y - oy) * sa) * K, O + (oy + ty + (x - ox) * sa + (y - oy) * ca) * K];
  }
  function bounds(x0, y0, x1, y1) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]);
    }
    return [Math.max(1, Math.floor(a)), Math.max(1, Math.floor(b)), Math.min(S - 2, Math.ceil(c)), Math.min(S - 2, Math.ceil(d))];
  }
  // 部品を塗り、外周に lw px の黒い主線を引く（tone: 0=黒 .. 1=白）
  function fill(x0, y0, x1, y1, inside, tone, lw) {
    const [a, b, c, d] = bounds(x0, y0, x1, y1);
    const fn = typeof tone === "function";
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const X = (x - O) / K - ox - tx, Y = (y - O) / K - oy - ty;
        const lx = ox + X * ca + Y * sa, ly = oy - X * sa + Y * ca;
        if (!inside(lx, ly)) continue;
        const i = y * S + x;
        msk[i] = 1;
        g[i] = (fn ? tone(lx, ly, x, y) : tone) > B4[(y & 3) * 4 + (x & 3)] ? 2 : 1;
      }
    }
    const ring = RING[lw === undefined ? 2 : lw];
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const i = y * S + x;
        if (!msk[i] || (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S])) continue;
        for (let k = 0; k < ring.length; k++) if (!msk[i + ring[k]]) g[i + ring[k]] = 1;
      }
    }
    for (let y = b; y <= d; y++) msk.fill(0, y * S + a, y * S + c + 1);
  }
  // 描画済みの画素だけに模様を重ねる（null は変更なし）
  function paint(x0, y0, x1, y1, fn) {
    const [a, b, c, d] = bounds(x0, y0, x1, y1);
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const i = y * S + x;
        if (!g[i]) continue;
        const X = (x - O) / K - ox - tx, Y = (y - O) / K - oy - ty;
        const v = fn(ox + X * ca + Y * sa, oy - X * sa + Y * ca, x, y);
        if (v !== null) g[i] = v > B4[(y & 3) * 4 + (x & 3)] ? 2 : 1;
      }
    }
  }
  function E(cx, cy, rx, ry, t, lw) {
    if (Array.isArray(t)) {
      const lo = t[0], hi = t[1];
      t = (x, y) => {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const s = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
        return lo + (hi - lo) * clamp((s + 0.45) / 1.3);
      };
    }
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, t, lw);
  }
  function P(p, t, lw) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), c = Math.max(...xs), d = Math.max(...ys);
    if (Array.isArray(t)) {
      const lo = t[0], hi = t[1];
      t = (x, y) => hi + (lo - hi) * clamp(((x - a) / (c - a || 1) * 1.2 + (y - b) / (d - b || 1) * 0.8) / 2);
    }
    fill(a, b, c, d, (x, y) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) hit = !hit;
      }
      return hit;
    }, t, lw);
  }
  function R(x, y, w, h, t, lw) { P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], t, lw); }
  // 太さの変わる丸棒
  function C(x0, y0, x1, y1, r0, r1, t, lw) {
    const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    const near = (x, y) => clamp(((x - x0) * dx + (y - y0) * dy) / l2);
    if (Array.isArray(t)) {
      const lo = t[0], hi = t[1];
      t = (x, y) => {
        const u = near(x, y), r = r0 + (r1 - r0) * u;
        return lo + (hi - lo) * clamp(0.5 - ((x - x0 - dx * u) * 0.55 + (y - y0 - dy * u) * 0.75) / r * 0.8);
      };
    }
    fill(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const u = near(x, y), r = r0 + (r1 - r0) * u, px = x - x0 - dx * u, py = y - y0 - dy * u;
      return px * px + py * py <= r * r;
    }, t, lw);
  }
  function put(x, y, c, clip) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (!clip || g[i]) g[i] = c ? 2 : 1;
  }
  // 線（c: 0=黒 1=白, w: 画面上の太さ, clip: 絵の上だけ）
  function L(x0, y0, x1, y1, c, w, clip) {
    const a = dev(x0, y0), b = dev(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    const s = w || 2;
    for (let k = 0; k <= n; k++) {
      const X = Math.round(a[0] + (b[0] - a[0]) * k / n - (s - 1) / 2);
      const Y = Math.round(a[1] + (b[1] - a[1]) * k / n - (s - 1) / 2);
      for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(X + i, Y + j, c, clip);
    }
  }
  function PL(p, c, w, clip) {
    for (let k = 0; k < p.length - 1; k++) L(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], c, w, clip);
  }
  // 点（r は画面上の半径）
  function D(x, y, r, c, clip) {
    const p = dev(x, y), X = Math.round(p[0]), Y = Math.round(p[1]), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.3) put(X + i, Y + j, c, clip);
  }
  // 十字のきらめき（r は画面上の長さ）
  function spark(x, y, r) {
    const p = dev(x, y), X = Math.round(p[0]), Y = Math.round(p[1]);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { put(X + i, Y + j, 0); put(X + j, Y + i, 0); }
    }
    for (let i = -r; i <= r; i++) { put(X + i, Y, 1); put(X, Y + i, 1); }
    if (r > 3) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(X + i, Y + j, 1);
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, off) {
    for (let k = 0; k < h; k += 0.5) {
      if ((k / h + 1 - t % 1) % 1 > 0.7) continue;
      D(x + 2 * Math.sin(k * 0.55 - t * TAU * 2 + off), y - k, k < h * 0.6 ? 1.6 : 1, 1);
    }
  }
  function bake(fn) { xf(); g.fill(0); fn(); return g.slice(); }
  function flush() {
    for (let i = 0; i < g.length; i++) {
      let v = g[i];
      if (!v && (g[i - 1] === 2 || g[i + 1] === 2 || g[i - S] === 2 || g[i + S] === 2)) v = 1;
      out[i] = v === 2 ? 0xfffbffff : v ? 0xff1a1010 : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function ice(x, y, a) {
    xf(a, x, y);
    P([[x - 7, y - 5], [x - 5, y - 7], [x + 6, y - 7], [x + 7, y - 5], [x + 7, y + 6], [x + 5, y + 7], [x - 6, y + 7], [x - 7, y + 5]], (px, py) => (px > x + 4 || py > y + 4 ? 0.5 : 0.85));
    R(x - 5, y - 5, 8, 7.5, 1, 1);
    PL([[x + 3, y + 2.5], [x + 6, y + 6]], 0, 1);
    PL([[x - 5, y + 2.5], [x - 6.5, y + 6]], 0, 1);
    PL([[x + 3, y - 5], [x + 6, y - 6.5]], 0, 1);
    PL([[x - 3, y - 1], [x - 3, y - 3], [x - 1, y - 3]], 0, 1);
    PL([[x - 5, y - 5], [x - 7, y - 7]], 1, 1, true);
    xf();
  }
  function scene(f, t, ph) {
    const bob = Math.sin(ph * 2) * 1.5;
    // 持ち手（輪の内側は透明）
    fill(36, 25, 62, 53, (x, y) => ((x - 49) / 13) ** 2 + ((y - 39) / 14) ** 2 <= 1 && ((x - 48) / 7) ** 2 + ((y - 39) / 8.5) ** 2 >= 1, (x, y) => (x + y > 94 ? 0.55 : 1), 2);
    P([[10, 20], [48, 20], [46, 60], [42, 63], [16, 63], [12, 60]], (x) => (x > 43 ? 0.6 : 1));
    // 飴色の液
    const surf = x => 26 + Math.sin(x * 0.3 + ph * 2) * 0.8;
    paint(14, 24, 44, 56, (x, y) => {
      if (x < 14 || x > 44 || y > 56 || y < surf(x)) return null;
      if (y < surf(x) + 1.2) return 1;
      return 0.55 - Math.abs((x - 25) / 15) * 0.3 - (y - 26) * 0.004;
    });
    R(15, 57, 28, 4, 0.7, 1); L(18, 59, 29, 59, 1, 2);
    ice(36, 40 - bob, -0.25 + Math.sin(ph * 2) * 0.06);
    ice(23, 30 + bob, 0.28 - Math.sin(ph * 2) * 0.1);
    for (let k = 0; k < 6; k++) {
      const u = (t * 2 + k / 6) % 1;
      D(17 + (k * 11) % 25, 55 - u * 25, 1.2, 1);
    }
    E(29, 20, 20.5, 4.5, [0.6, 1.2]);
    E(29, 20, 17, 2.8, 0.35, 1);
    L(13.5, 27, 13.5, 49, 0, 1); L(13.5, 52, 13.5, 55, 0, 1);
    // 水滴
    for (const q of [[17, 0.1, 40], [42, 0.55, 30], [11, 0.8, 34], [45, 0.3, 42]]) {
      const u = (t + q[1]) % 1;
      const y = q[2] + u * u * (60 - q[2]);
      P([[q[0], y - 2.2], [q[0] + 1.2, y], [q[0] + 0.8, y + 1.2], [q[0] - 0.8, y + 1.2], [q[0] - 1.2, y]], 1, 1);
      L(q[0], y - 6, q[0], y - 4, 1, 1, true);
    }
    // 生姜
    E(55, 59, 8, 4.6, [0.3, 0.95]); E(60, 54, 3.4, 4, [0.3, 0.95]); E(50, 56, 3, 3, [0.45, 1.1]);
    PL([[53, 56], [55, 59], [55, 62]], 0, 1); PL([[59, 57], [60, 61]], 0, 1); L(58.5, 52, 61.5, 52, 0, 1);
    if (f % 24 < 8) spark(14, 12, f % 4 < 2 ? 6 : 4);
    if (f % 24 > 10 && f % 24 < 18) spark(48, 12, 4 + (f % 2) * 2);
    L(22, 11, 24, 14, 0, 2); L(29, 8, 29, 13, 0, 2); L(36, 11, 34, 14, 0, 2);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(0);
    xf();
    scene(f, f / N, f * TAU / N);
    return flush();
  };
})();
return hiyashi_ame_mono;
},
function(){
const fairy_light_jar_mono = (() => {
  // 電飾の光る瓶 1bit 12fps 48コマ
  const S = 156, K = 2.15, O = 2.75, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(S * S); // 0 透明 / 1 黒 / 2 白
  const msk = new Uint8Array(S * S);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const RING = [0, 1, 2, 3].map(r => {
    const a = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 0.5) a.push(y * S + x);
    return a;
  });
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  let ca = 1, sa = 0, ox = 0, oy = 0, tx = 0, ty = 0;
  // 回転と平行移動（引数なしで解除）
  function xf(a, x, y, dx, dy) {
    ca = Math.cos(a || 0); sa = Math.sin(a || 0); ox = x || 0; oy = y || 0; tx = dx || 0; ty = dy || 0;
  }
  function dev(x, y) {
    return [O + (ox + tx + (x - ox) * ca - (y - oy) * sa) * K, O + (oy + ty + (x - ox) * sa + (y - oy) * ca) * K];
  }
  function bounds(x0, y0, x1, y1) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]);
    }
    return [Math.max(1, Math.floor(a)), Math.max(1, Math.floor(b)), Math.min(S - 2, Math.ceil(c)), Math.min(S - 2, Math.ceil(d))];
  }
  // 部品を塗り、外周に lw px の黒い主線を引く（tone: 0=黒 .. 1=白）
  function fill(x0, y0, x1, y1, inside, tone, lw) {
    const [a, b, c, d] = bounds(x0, y0, x1, y1);
    const fn = typeof tone === "function";
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const X = (x - O) / K - ox - tx, Y = (y - O) / K - oy - ty;
        const lx = ox + X * ca + Y * sa, ly = oy - X * sa + Y * ca;
        if (!inside(lx, ly)) continue;
        const i = y * S + x;
        msk[i] = 1;
        g[i] = (fn ? tone(lx, ly, x, y) : tone) > B4[(y & 3) * 4 + (x & 3)] ? 2 : 1;
      }
    }
    const ring = RING[lw === undefined ? 2 : lw];
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const i = y * S + x;
        if (!msk[i] || (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S])) continue;
        for (let k = 0; k < ring.length; k++) if (!msk[i + ring[k]]) g[i + ring[k]] = 1;
      }
    }
    for (let y = b; y <= d; y++) msk.fill(0, y * S + a, y * S + c + 1);
  }
  // 描画済みの画素だけに模様を重ねる（null は変更なし）
  function paint(x0, y0, x1, y1, fn) {
    const [a, b, c, d] = bounds(x0, y0, x1, y1);
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const i = y * S + x;
        if (!g[i]) continue;
        const X = (x - O) / K - ox - tx, Y = (y - O) / K - oy - ty;
        const v = fn(ox + X * ca + Y * sa, oy - X * sa + Y * ca, x, y);
        if (v !== null) g[i] = v > B4[(y & 3) * 4 + (x & 3)] ? 2 : 1;
      }
    }
  }
  function E(cx, cy, rx, ry, t, lw) {
    if (Array.isArray(t)) {
      const lo = t[0], hi = t[1];
      t = (x, y) => {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const s = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
        return lo + (hi - lo) * clamp((s + 0.45) / 1.3);
      };
    }
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, t, lw);
  }
  function P(p, t, lw) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), c = Math.max(...xs), d = Math.max(...ys);
    if (Array.isArray(t)) {
      const lo = t[0], hi = t[1];
      t = (x, y) => hi + (lo - hi) * clamp(((x - a) / (c - a || 1) * 1.2 + (y - b) / (d - b || 1) * 0.8) / 2);
    }
    fill(a, b, c, d, (x, y) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) hit = !hit;
      }
      return hit;
    }, t, lw);
  }
  function R(x, y, w, h, t, lw) { P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], t, lw); }
  // 太さの変わる丸棒
  function C(x0, y0, x1, y1, r0, r1, t, lw) {
    const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    const near = (x, y) => clamp(((x - x0) * dx + (y - y0) * dy) / l2);
    if (Array.isArray(t)) {
      const lo = t[0], hi = t[1];
      t = (x, y) => {
        const u = near(x, y), r = r0 + (r1 - r0) * u;
        return lo + (hi - lo) * clamp(0.5 - ((x - x0 - dx * u) * 0.55 + (y - y0 - dy * u) * 0.75) / r * 0.8);
      };
    }
    fill(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const u = near(x, y), r = r0 + (r1 - r0) * u, px = x - x0 - dx * u, py = y - y0 - dy * u;
      return px * px + py * py <= r * r;
    }, t, lw);
  }
  function put(x, y, c, clip) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (!clip || g[i]) g[i] = c ? 2 : 1;
  }
  // 線（c: 0=黒 1=白, w: 画面上の太さ, clip: 絵の上だけ）
  function L(x0, y0, x1, y1, c, w, clip) {
    const a = dev(x0, y0), b = dev(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    const s = w || 2;
    for (let k = 0; k <= n; k++) {
      const X = Math.round(a[0] + (b[0] - a[0]) * k / n - (s - 1) / 2);
      const Y = Math.round(a[1] + (b[1] - a[1]) * k / n - (s - 1) / 2);
      for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(X + i, Y + j, c, clip);
    }
  }
  function PL(p, c, w, clip) {
    for (let k = 0; k < p.length - 1; k++) L(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], c, w, clip);
  }
  // 点（r は画面上の半径）
  function D(x, y, r, c, clip) {
    const p = dev(x, y), X = Math.round(p[0]), Y = Math.round(p[1]), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.3) put(X + i, Y + j, c, clip);
  }
  // 十字のきらめき（r は画面上の長さ）
  function spark(x, y, r) {
    const p = dev(x, y), X = Math.round(p[0]), Y = Math.round(p[1]);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { put(X + i, Y + j, 0); put(X + j, Y + i, 0); }
    }
    for (let i = -r; i <= r; i++) { put(X + i, Y, 1); put(X, Y + i, 1); }
    if (r > 3) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(X + i, Y + j, 1);
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, off) {
    for (let k = 0; k < h; k += 0.5) {
      if ((k / h + 1 - t % 1) % 1 > 0.7) continue;
      D(x + 2 * Math.sin(k * 0.55 - t * TAU * 2 + off), y - k, k < h * 0.6 ? 1.6 : 1, 1);
    }
  }
  function bake(fn) { xf(); g.fill(0); fn(); return g.slice(); }
  function flush() {
    for (let i = 0; i < g.length; i++) {
      let v = g[i];
      if (!v && (g[i - 1] === 2 || g[i + 1] === 2 || g[i - S] === 2 || g[i + S] === 2)) v = 1;
      out[i] = v === 2 ? 0xfffbffff : v ? 0xff1a1010 : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const jar = bake(() => {
    R(23, 12, 25, 9, 0.9);
    E(35, 39, 25.5, 24.5, 0.9);
    E(35, 39, 23, 22, (x, y) => (y > 52 ? 0.12 : 0), 1);
    R(25, 16, 21, 6, 0, 0);
    const wire = [[35, 14], [31, 22], [21, 27], [29, 31], [46, 27], [52, 35], [40, 39], [19, 38], [16, 47], [30, 46], [47, 47], [51, 52], [38, 53], [23, 53], [28, 58], [43, 58]];
    for (let k = 0; k < wire.length - 1; k++) {
      const a = wire[k], b = wire[k + 1];
      const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 + 3;
      for (let n = 0; n <= 16; n++) {
        const u = n / 16, v = 1 - u;
        D(v * v * a[0] + 2 * u * v * mx + u * u * b[0], v * v * a[1] + 2 * u * v * my + u * u * b[1], 0.5, 1);
      }
    }
    const shine = [];
    for (let y = 27; y < 50; y += 2) shine.push([35 - Math.sqrt(1 - ((y - 39) / 22) ** 2) * 20.5, y]);
    PL(shine, 1, 3);
    PL([[48, 56.5], [51, 55]], 1, 3); PL([[53.5, 50], [54.5, 47]], 1, 3);
    R(21, 16, 29, 5, [0.6, 1.2]);
    R(22, 7, 27, 10, (x, y) => (y < 9 ? 0.85 : y > 13.5 ? 0.2 : 0.55));
    for (let x = 25; x < 47; x += 3.5) L(x, 10, x + 0.6, 12.5, 0, 1);
    PL([[21, 19], [14, 14], [11, 16]], 0, 2);
    E(11, 18, 2.8, 2.8, [0.5, 1.1]); D(11, 18, 1.2, 0);
  });
  function scene(f, t, ph) {
    g.set(jar);
    const lamps = [[31, 22], [21, 27], [37, 29], [46, 27], [52, 35], [40, 39], [28, 36], [19, 38], [16, 47], [30, 46], [39, 47], [47, 47], [51, 52], [38, 53], [23, 53], [28, 59], [43, 58]];
    lamps.forEach((q, k) => {
      const v = (f - k * 5 + 96) % 24;
      const x = q[0], y = q[1];
      if (v < 9) {
        D(x, y, 3, 1);
        for (let n = 0; n < 8; n++) {
          const a = n * Math.PI / 4;
          D(x + Math.cos(a) * 2.6, y + Math.sin(a) * 2.6, 0.5, 1);
          if (v > 1 && v < 7 && n % 2 === 0) D(x + Math.cos(a) * 3.5, y + Math.sin(a) * 3.5, 0.5, 1);
        }
      } else if (v < 13) D(x, y, 2, 1);
      else D(x, y, 1, 1);
    });
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(0);
    xf();
    scene(f, f / N, f * TAU / N);
    return flush();
  };
})();
return fairy_light_jar_mono;
},
function(){
const discus_throw_mono = (() => {
  // 円盤投げの円盤 1bit 12fps 48コマ
  const S = 156, K = 2.15, O = 2.75, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(S * S); // 0 透明 / 1 黒 / 2 白
  const msk = new Uint8Array(S * S);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const RING = [0, 1, 2, 3].map(r => {
    const a = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 0.5) a.push(y * S + x);
    return a;
  });
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  let ca = 1, sa = 0, ox = 0, oy = 0, tx = 0, ty = 0;
  // 回転と平行移動（引数なしで解除）
  function xf(a, x, y, dx, dy) {
    ca = Math.cos(a || 0); sa = Math.sin(a || 0); ox = x || 0; oy = y || 0; tx = dx || 0; ty = dy || 0;
  }
  function dev(x, y) {
    return [O + (ox + tx + (x - ox) * ca - (y - oy) * sa) * K, O + (oy + ty + (x - ox) * sa + (y - oy) * ca) * K];
  }
  function bounds(x0, y0, x1, y1) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]);
    }
    return [Math.max(1, Math.floor(a)), Math.max(1, Math.floor(b)), Math.min(S - 2, Math.ceil(c)), Math.min(S - 2, Math.ceil(d))];
  }
  // 部品を塗り、外周に lw px の黒い主線を引く（tone: 0=黒 .. 1=白）
  function fill(x0, y0, x1, y1, inside, tone, lw) {
    const [a, b, c, d] = bounds(x0, y0, x1, y1);
    const fn = typeof tone === "function";
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const X = (x - O) / K - ox - tx, Y = (y - O) / K - oy - ty;
        const lx = ox + X * ca + Y * sa, ly = oy - X * sa + Y * ca;
        if (!inside(lx, ly)) continue;
        const i = y * S + x;
        msk[i] = 1;
        g[i] = (fn ? tone(lx, ly, x, y) : tone) > B4[(y & 3) * 4 + (x & 3)] ? 2 : 1;
      }
    }
    const ring = RING[lw === undefined ? 2 : lw];
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const i = y * S + x;
        if (!msk[i] || (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S])) continue;
        for (let k = 0; k < ring.length; k++) if (!msk[i + ring[k]]) g[i + ring[k]] = 1;
      }
    }
    for (let y = b; y <= d; y++) msk.fill(0, y * S + a, y * S + c + 1);
  }
  // 描画済みの画素だけに模様を重ねる（null は変更なし）
  function paint(x0, y0, x1, y1, fn) {
    const [a, b, c, d] = bounds(x0, y0, x1, y1);
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const i = y * S + x;
        if (!g[i]) continue;
        const X = (x - O) / K - ox - tx, Y = (y - O) / K - oy - ty;
        const v = fn(ox + X * ca + Y * sa, oy - X * sa + Y * ca, x, y);
        if (v !== null) g[i] = v > B4[(y & 3) * 4 + (x & 3)] ? 2 : 1;
      }
    }
  }
  function E(cx, cy, rx, ry, t, lw) {
    if (Array.isArray(t)) {
      const lo = t[0], hi = t[1];
      t = (x, y) => {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const s = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
        return lo + (hi - lo) * clamp((s + 0.45) / 1.3);
      };
    }
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, t, lw);
  }
  function P(p, t, lw) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), c = Math.max(...xs), d = Math.max(...ys);
    if (Array.isArray(t)) {
      const lo = t[0], hi = t[1];
      t = (x, y) => hi + (lo - hi) * clamp(((x - a) / (c - a || 1) * 1.2 + (y - b) / (d - b || 1) * 0.8) / 2);
    }
    fill(a, b, c, d, (x, y) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) hit = !hit;
      }
      return hit;
    }, t, lw);
  }
  function R(x, y, w, h, t, lw) { P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], t, lw); }
  // 太さの変わる丸棒
  function C(x0, y0, x1, y1, r0, r1, t, lw) {
    const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    const near = (x, y) => clamp(((x - x0) * dx + (y - y0) * dy) / l2);
    if (Array.isArray(t)) {
      const lo = t[0], hi = t[1];
      t = (x, y) => {
        const u = near(x, y), r = r0 + (r1 - r0) * u;
        return lo + (hi - lo) * clamp(0.5 - ((x - x0 - dx * u) * 0.55 + (y - y0 - dy * u) * 0.75) / r * 0.8);
      };
    }
    fill(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const u = near(x, y), r = r0 + (r1 - r0) * u, px = x - x0 - dx * u, py = y - y0 - dy * u;
      return px * px + py * py <= r * r;
    }, t, lw);
  }
  function put(x, y, c, clip) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (!clip || g[i]) g[i] = c ? 2 : 1;
  }
  // 線（c: 0=黒 1=白, w: 画面上の太さ, clip: 絵の上だけ）
  function L(x0, y0, x1, y1, c, w, clip) {
    const a = dev(x0, y0), b = dev(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    const s = w || 2;
    for (let k = 0; k <= n; k++) {
      const X = Math.round(a[0] + (b[0] - a[0]) * k / n - (s - 1) / 2);
      const Y = Math.round(a[1] + (b[1] - a[1]) * k / n - (s - 1) / 2);
      for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(X + i, Y + j, c, clip);
    }
  }
  function PL(p, c, w, clip) {
    for (let k = 0; k < p.length - 1; k++) L(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], c, w, clip);
  }
  // 点（r は画面上の半径）
  function D(x, y, r, c, clip) {
    const p = dev(x, y), X = Math.round(p[0]), Y = Math.round(p[1]), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.3) put(X + i, Y + j, c, clip);
  }
  // 十字のきらめき（r は画面上の長さ）
  function spark(x, y, r) {
    const p = dev(x, y), X = Math.round(p[0]), Y = Math.round(p[1]);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { put(X + i, Y + j, 0); put(X + j, Y + i, 0); }
    }
    for (let i = -r; i <= r; i++) { put(X + i, Y, 1); put(X, Y + i, 1); }
    if (r > 3) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(X + i, Y + j, 1);
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, off) {
    for (let k = 0; k < h; k += 0.5) {
      if ((k / h + 1 - t % 1) % 1 > 0.7) continue;
      D(x + 2 * Math.sin(k * 0.55 - t * TAU * 2 + off), y - k, k < h * 0.6 ? 1.6 : 1, 1);
    }
  }
  function bake(fn) { xf(); g.fill(0); fn(); return g.slice(); }
  function flush() {
    for (let i = 0; i < g.length; i++) {
      let v = g[i];
      if (!v && (g[i - 1] === 2 || g[i + 1] === 2 || g[i - S] === 2 || g[i + S] === 2)) v = 1;
      out[i] = v === 2 ? 0xfffbffff : v ? 0xff1a1010 : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f, t, ph) {
    const x = 37 + 8 * Math.sin(ph), y = 33 - 12 * Math.cos(ph);
    const tilt = -0.28 + 0.14 * Math.cos(ph);
    // 軌道の風（先に描き、円盤を手前にする）
    for (let n = 1; n < 22; n++) {
      const p = ph - n * 0.11;
      const X = 37 + 8 * Math.sin(p), Y = 33 - 12 * Math.cos(p);
      for (const o of [[-15, 8], [-6, 13], [4, 15]]) {
        if (n > 3 && (n + o[0] + 18) % 9 !== 0) D(X + o[0], Y + o[1], n < 9 ? 1.6 : n < 15 ? 1.1 : 0.5, 0);
      }
    }
    xf(tilt, x, y);
    E(x, y + 5, 18.5, 9.5, [0, 0.4]);
    R(x - 18.5, y, 37, 5, (px) => 0.55 - Math.abs(px - x + 8) / 40, 0);
    E(x, y, 19, 10.5, [0.3, 1.1]);
    E(x, y, 15.8, 8.4, (px, py) => {
      const r = Math.hypot((px - x) / 15.8, (py - y) / 8.4);
      return Math.sin(r * 17 + Math.sin(px * 0.5)) > 0.75 ? 0.15 : 0.55 - (px - x) * 0.008;
    }, 2);
    const rot = f / 24 * TAU;
    for (let k = 0; k < 8; k++) {
      const a = rot + k * Math.PI / 4, c = Math.cos(a), s = Math.sin(a);
      L(x + c * 8, y + s * 4, x + c * 14.5, y + s * 7.6, k % 2 ? 0 : 1, 2);
    }
    E(x + Math.cos(rot) * 11.5, y + Math.sin(rot) * 6.5, 2.4, 1.6, 1, 2);
    E(x - Math.cos(rot) * 11.5, y - Math.sin(rot) * 6.5, 2.4, 1.6, 0.1, 2);
    E(x, y, 8, 4.4, [0.4, 1.2]);
    E(x, y, 3.4, 2, 0.75, 1);
    for (let k = 0; k < 4; k++) {
      const a = rot + k * Math.PI / 2;
      D(x + Math.cos(a) * 5.5, y + Math.sin(a) * 2.8, 1.2, 0);
    }
    xf();
    if (f % 16 < 8) spark(x - 13, y - 5, f % 8 < 4 ? 6 : 4);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(0);
    xf();
    scene(f, f / N, f * TAU / N);
    return flush();
  };
})();
return discus_throw_mono;
},
function(){
const sifaka_mono = (() => {
  // 横跳びシファカ 1bit 12fps 48コマ
  const S = 156, K = 2.15, O = 2.75, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(S * S); // 0 透明 / 1 黒 / 2 白
  const msk = new Uint8Array(S * S);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const RING = [0, 1, 2, 3].map(r => {
    const a = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 0.5) a.push(y * S + x);
    return a;
  });
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  let ca = 1, sa = 0, ox = 0, oy = 0, tx = 0, ty = 0;
  // 回転と平行移動（引数なしで解除）
  function xf(a, x, y, dx, dy) {
    ca = Math.cos(a || 0); sa = Math.sin(a || 0); ox = x || 0; oy = y || 0; tx = dx || 0; ty = dy || 0;
  }
  function dev(x, y) {
    return [O + (ox + tx + (x - ox) * ca - (y - oy) * sa) * K, O + (oy + ty + (x - ox) * sa + (y - oy) * ca) * K];
  }
  function bounds(x0, y0, x1, y1) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]);
    }
    return [Math.max(1, Math.floor(a)), Math.max(1, Math.floor(b)), Math.min(S - 2, Math.ceil(c)), Math.min(S - 2, Math.ceil(d))];
  }
  // 部品を塗り、外周に lw px の黒い主線を引く（tone: 0=黒 .. 1=白）
  function fill(x0, y0, x1, y1, inside, tone, lw) {
    const [a, b, c, d] = bounds(x0, y0, x1, y1);
    const fn = typeof tone === "function";
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const X = (x - O) / K - ox - tx, Y = (y - O) / K - oy - ty;
        const lx = ox + X * ca + Y * sa, ly = oy - X * sa + Y * ca;
        if (!inside(lx, ly)) continue;
        const i = y * S + x;
        msk[i] = 1;
        g[i] = (fn ? tone(lx, ly, x, y) : tone) > B4[(y & 3) * 4 + (x & 3)] ? 2 : 1;
      }
    }
    const ring = RING[lw === undefined ? 2 : lw];
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const i = y * S + x;
        if (!msk[i] || (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S])) continue;
        for (let k = 0; k < ring.length; k++) if (!msk[i + ring[k]]) g[i + ring[k]] = 1;
      }
    }
    for (let y = b; y <= d; y++) msk.fill(0, y * S + a, y * S + c + 1);
  }
  // 描画済みの画素だけに模様を重ねる（null は変更なし）
  function paint(x0, y0, x1, y1, fn) {
    const [a, b, c, d] = bounds(x0, y0, x1, y1);
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const i = y * S + x;
        if (!g[i]) continue;
        const X = (x - O) / K - ox - tx, Y = (y - O) / K - oy - ty;
        const v = fn(ox + X * ca + Y * sa, oy - X * sa + Y * ca, x, y);
        if (v !== null) g[i] = v > B4[(y & 3) * 4 + (x & 3)] ? 2 : 1;
      }
    }
  }
  function E(cx, cy, rx, ry, t, lw) {
    if (Array.isArray(t)) {
      const lo = t[0], hi = t[1];
      t = (x, y) => {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const s = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
        return lo + (hi - lo) * clamp((s + 0.45) / 1.3);
      };
    }
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, t, lw);
  }
  function P(p, t, lw) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), c = Math.max(...xs), d = Math.max(...ys);
    if (Array.isArray(t)) {
      const lo = t[0], hi = t[1];
      t = (x, y) => hi + (lo - hi) * clamp(((x - a) / (c - a || 1) * 1.2 + (y - b) / (d - b || 1) * 0.8) / 2);
    }
    fill(a, b, c, d, (x, y) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) hit = !hit;
      }
      return hit;
    }, t, lw);
  }
  function R(x, y, w, h, t, lw) { P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], t, lw); }
  // 太さの変わる丸棒
  function C(x0, y0, x1, y1, r0, r1, t, lw) {
    const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    const near = (x, y) => clamp(((x - x0) * dx + (y - y0) * dy) / l2);
    if (Array.isArray(t)) {
      const lo = t[0], hi = t[1];
      t = (x, y) => {
        const u = near(x, y), r = r0 + (r1 - r0) * u;
        return lo + (hi - lo) * clamp(0.5 - ((x - x0 - dx * u) * 0.55 + (y - y0 - dy * u) * 0.75) / r * 0.8);
      };
    }
    fill(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const u = near(x, y), r = r0 + (r1 - r0) * u, px = x - x0 - dx * u, py = y - y0 - dy * u;
      return px * px + py * py <= r * r;
    }, t, lw);
  }
  function put(x, y, c, clip) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (!clip || g[i]) g[i] = c ? 2 : 1;
  }
  // 線（c: 0=黒 1=白, w: 画面上の太さ, clip: 絵の上だけ）
  function L(x0, y0, x1, y1, c, w, clip) {
    const a = dev(x0, y0), b = dev(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    const s = w || 2;
    for (let k = 0; k <= n; k++) {
      const X = Math.round(a[0] + (b[0] - a[0]) * k / n - (s - 1) / 2);
      const Y = Math.round(a[1] + (b[1] - a[1]) * k / n - (s - 1) / 2);
      for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(X + i, Y + j, c, clip);
    }
  }
  function PL(p, c, w, clip) {
    for (let k = 0; k < p.length - 1; k++) L(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], c, w, clip);
  }
  // 点（r は画面上の半径）
  function D(x, y, r, c, clip) {
    const p = dev(x, y), X = Math.round(p[0]), Y = Math.round(p[1]), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.3) put(X + i, Y + j, c, clip);
  }
  // 十字のきらめき（r は画面上の長さ）
  function spark(x, y, r) {
    const p = dev(x, y), X = Math.round(p[0]), Y = Math.round(p[1]);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { put(X + i, Y + j, 0); put(X + j, Y + i, 0); }
    }
    for (let i = -r; i <= r; i++) { put(X + i, Y, 1); put(X, Y + i, 1); }
    if (r > 3) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(X + i, Y + j, 1);
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, off) {
    for (let k = 0; k < h; k += 0.5) {
      if ((k / h + 1 - t % 1) % 1 > 0.7) continue;
      D(x + 2 * Math.sin(k * 0.55 - t * TAU * 2 + off), y - k, k < h * 0.6 ? 1.6 : 1, 1);
    }
  }
  function bake(fn) { xf(); g.fill(0); fn(); return g.slice(); }
  function flush() {
    for (let i = 0; i < g.length; i++) {
      let v = g[i];
      if (!v && (g[i - 1] === 2 || g[i + 1] === 2 || g[i - S] === 2 || g[i + S] === 2)) v = 1;
      out[i] = v === 2 ? 0xfffbffff : v ? 0xff1a1010 : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function fur(x, y, X, Y) {
    return (X * 5 + Math.floor(Y / 3) * 7) % 17 === 0 && Y % 3 < 2 ? 0 : (X * 3 + Y * 7) % 11 === 0 ? 0.6 : 1;
  }
  function scene(f, t, ph) {
    const hop = Math.abs(Math.sin(ph * 2));
    const x = 35 + 6 * Math.sin(ph);
    const dir = Math.cos(ph) >= 0 ? 1 : -1;
    const y = 11 - hop * 7;
    const squash = hop < 0.3 ? 2 : 0;
    const lag = Math.sin(ph * 4 - 1);
    const tx = x - dir * 7;
    const tail = [[tx, y + 36], [tx - dir * 7, y + 43], [tx - dir * 11, y + 39 - lag * 3], [tx - dir * 12, y + 30 - lag * 5], [tx - dir * 9, y + 24 - lag * 6]];
    for (let k = 0; k < 4; k++) C(tail[k][0], tail[k][1], tail[k + 1][0], tail[k + 1][1], 3.4 - k * 0.2, 3.2 - k * 0.2, fur);
    for (const s of [-1, 1]) {
      const kx = x + s * (11 + (hop < 0.3 ? 2 : 0)), ky = y + 39 + squash - hop * 2;
      const fx = x + s * 8 + dir * hop * 3, fy = y + 48 - (s === dir ? hop * 4 : 0);
      C(x + s * 4, y + 33, kx, ky, 4.6, 3.6, fur);
      C(kx, ky, fx, fy, 3.4, 2.4, fur);
      E(fx + s * 2, fy + 1.5, 4.4, 2.4, [0, 0.45]);
    }
    const wave = Math.sin(ph * 4) * 2;
    for (const s of [-1, 1]) {
      const ex = x + s * 13, ey = y + 22 + squash;
      const hx = x + s * 15, hy = y + 9 + squash + s * wave;
      C(x + s * 6, y + 24 + squash, ex, ey, 4, 3.2, fur);
      C(ex, ey, hx, hy, 3, 2.2, fur);
      for (let n = -1; n <= 1; n++) C(hx + n * 1.2, hy - 1, hx + n * 2.2, hy - 4.6, 0.9, 0.8, 0.1, 1);
      E(hx, hy - 1, 3, 3, [0, 0.45]);
    }
    E(x, y + 30 + squash, 9.5, 11 - squash * 0.5, [0.65, 1.3]);
    for (let k = -1; k <= 1; k++) PL([[x + k * 3, y + 27 + Math.abs(k) + squash], [x + k * 3.6, y + 31 + Math.abs(k) + squash]], 0, 1);
    const hy = y + 14 + squash;
    for (const s of [-1, 1]) { E(x + s * 10, hy - 6, 4, 4.4, [0.7, 1.2]); E(x + s * 10, hy - 5.5, 1.8, 2.2, 0.35, 1); }
    E(x, hy, 11.5, 10.5, [0.75, 1.3]);
    E(x, hy - 5, 8.5, 5.5, [0.05, 0.6], 1);
    E(x, hy + 2, 7.5, 6.5, 0.08, 1);
    for (const s of [-1, 1]) {
      const ex = x + s * 3.6 + dir * 0.5;
      E(ex, hy, 2.4, 2.4, 1, 1);
      D(ex + dir * 0.3, hy, 2.2, 0);
      D(ex - 0.5, hy - 0.8, 0.8, 1);
    }
    E(x + dir * 0.5, hy + 5, 3.4, 2.6, [0.3, 0.8], 1);
    E(x + dir * 0.5, hy + 3.8, 1.6, 1, 0, 0);
    PL([[x - 1 + dir * 0.5, hy + 6], [x + 1 + dir * 0.5, hy + 6]], 0, 1);
    for (let k = 0; k < 6; k++) {
      const u = (t * 4 + k / 6) % 1;
      const px = x - dir * (13 + u * 10 + (k % 3) * 2), py = y + 14 + k * 5 - u * 5;
      if (u < 0.7) L(px, py, px + dir * 1.6, py - 0.4, 0, 2);
    }
    if (hop < 0.35) {
      for (const s of [-1, 1]) {
        const d = 14 + hop * 14;
        PL([[x + s * d, 63.5], [x + s * (d + 1.5), 62], [x + s * (d + 3), 63.5]], 0, 2);
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(0);
    xf();
    scene(f, f / N, f * TAU / N);
    return flush();
  };
})();
return sifaka_mono;
},
function(){
const nagamochi_chest_mono = (() => {
  // 長持 1bit 12fps 48コマ
  const S = 156, K = 2.15, O = 2.75, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(S * S); // 0 透明 / 1 黒 / 2 白
  const msk = new Uint8Array(S * S);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const RING = [0, 1, 2, 3].map(r => {
    const a = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 0.5) a.push(y * S + x);
    return a;
  });
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  let ca = 1, sa = 0, ox = 0, oy = 0, tx = 0, ty = 0;
  // 回転と平行移動（引数なしで解除）
  function xf(a, x, y, dx, dy) {
    ca = Math.cos(a || 0); sa = Math.sin(a || 0); ox = x || 0; oy = y || 0; tx = dx || 0; ty = dy || 0;
  }
  function dev(x, y) {
    return [O + (ox + tx + (x - ox) * ca - (y - oy) * sa) * K, O + (oy + ty + (x - ox) * sa + (y - oy) * ca) * K];
  }
  function bounds(x0, y0, x1, y1) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]);
    }
    return [Math.max(1, Math.floor(a)), Math.max(1, Math.floor(b)), Math.min(S - 2, Math.ceil(c)), Math.min(S - 2, Math.ceil(d))];
  }
  // 部品を塗り、外周に lw px の黒い主線を引く（tone: 0=黒 .. 1=白）
  function fill(x0, y0, x1, y1, inside, tone, lw) {
    const [a, b, c, d] = bounds(x0, y0, x1, y1);
    const fn = typeof tone === "function";
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const X = (x - O) / K - ox - tx, Y = (y - O) / K - oy - ty;
        const lx = ox + X * ca + Y * sa, ly = oy - X * sa + Y * ca;
        if (!inside(lx, ly)) continue;
        const i = y * S + x;
        msk[i] = 1;
        g[i] = (fn ? tone(lx, ly, x, y) : tone) > B4[(y & 3) * 4 + (x & 3)] ? 2 : 1;
      }
    }
    const ring = RING[lw === undefined ? 2 : lw];
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const i = y * S + x;
        if (!msk[i] || (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S])) continue;
        for (let k = 0; k < ring.length; k++) if (!msk[i + ring[k]]) g[i + ring[k]] = 1;
      }
    }
    for (let y = b; y <= d; y++) msk.fill(0, y * S + a, y * S + c + 1);
  }
  // 描画済みの画素だけに模様を重ねる（null は変更なし）
  function paint(x0, y0, x1, y1, fn) {
    const [a, b, c, d] = bounds(x0, y0, x1, y1);
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const i = y * S + x;
        if (!g[i]) continue;
        const X = (x - O) / K - ox - tx, Y = (y - O) / K - oy - ty;
        const v = fn(ox + X * ca + Y * sa, oy - X * sa + Y * ca, x, y);
        if (v !== null) g[i] = v > B4[(y & 3) * 4 + (x & 3)] ? 2 : 1;
      }
    }
  }
  function E(cx, cy, rx, ry, t, lw) {
    if (Array.isArray(t)) {
      const lo = t[0], hi = t[1];
      t = (x, y) => {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const s = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
        return lo + (hi - lo) * clamp((s + 0.45) / 1.3);
      };
    }
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, t, lw);
  }
  function P(p, t, lw) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), c = Math.max(...xs), d = Math.max(...ys);
    if (Array.isArray(t)) {
      const lo = t[0], hi = t[1];
      t = (x, y) => hi + (lo - hi) * clamp(((x - a) / (c - a || 1) * 1.2 + (y - b) / (d - b || 1) * 0.8) / 2);
    }
    fill(a, b, c, d, (x, y) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) hit = !hit;
      }
      return hit;
    }, t, lw);
  }
  function R(x, y, w, h, t, lw) { P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], t, lw); }
  // 太さの変わる丸棒
  function C(x0, y0, x1, y1, r0, r1, t, lw) {
    const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    const near = (x, y) => clamp(((x - x0) * dx + (y - y0) * dy) / l2);
    if (Array.isArray(t)) {
      const lo = t[0], hi = t[1];
      t = (x, y) => {
        const u = near(x, y), r = r0 + (r1 - r0) * u;
        return lo + (hi - lo) * clamp(0.5 - ((x - x0 - dx * u) * 0.55 + (y - y0 - dy * u) * 0.75) / r * 0.8);
      };
    }
    fill(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const u = near(x, y), r = r0 + (r1 - r0) * u, px = x - x0 - dx * u, py = y - y0 - dy * u;
      return px * px + py * py <= r * r;
    }, t, lw);
  }
  function put(x, y, c, clip) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (!clip || g[i]) g[i] = c ? 2 : 1;
  }
  // 線（c: 0=黒 1=白, w: 画面上の太さ, clip: 絵の上だけ）
  function L(x0, y0, x1, y1, c, w, clip) {
    const a = dev(x0, y0), b = dev(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    const s = w || 2;
    for (let k = 0; k <= n; k++) {
      const X = Math.round(a[0] + (b[0] - a[0]) * k / n - (s - 1) / 2);
      const Y = Math.round(a[1] + (b[1] - a[1]) * k / n - (s - 1) / 2);
      for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(X + i, Y + j, c, clip);
    }
  }
  function PL(p, c, w, clip) {
    for (let k = 0; k < p.length - 1; k++) L(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], c, w, clip);
  }
  // 点（r は画面上の半径）
  function D(x, y, r, c, clip) {
    const p = dev(x, y), X = Math.round(p[0]), Y = Math.round(p[1]), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.3) put(X + i, Y + j, c, clip);
  }
  // 十字のきらめき（r は画面上の長さ）
  function spark(x, y, r) {
    const p = dev(x, y), X = Math.round(p[0]), Y = Math.round(p[1]);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { put(X + i, Y + j, 0); put(X + j, Y + i, 0); }
    }
    for (let i = -r; i <= r; i++) { put(X + i, Y, 1); put(X, Y + i, 1); }
    if (r > 3) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(X + i, Y + j, 1);
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, off) {
    for (let k = 0; k < h; k += 0.5) {
      if ((k / h + 1 - t % 1) % 1 > 0.7) continue;
      D(x + 2 * Math.sin(k * 0.55 - t * TAU * 2 + off), y - k, k < h * 0.6 ? 1.6 : 1, 1);
    }
  }
  function bake(fn) { xf(); g.fill(0); fn(); return g.slice(); }
  function flush() {
    for (let i = 0; i < g.length; i++) {
      let v = g[i];
      if (!v && (g[i - 1] === 2 || g[i + 1] === 2 || g[i - S] === 2 || g[i + S] === 2)) v = 1;
      out[i] = v === 2 ? 0xfffbffff : v ? 0xff1a1010 : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f, t, ph) {
    const u = clamp(0.5 - Math.cos(ph) * 0.85);
    const open = u * u * (3 - 2 * u) * 14;
    const creak = (f > 6 && f < 18) ? (f % 2) : 0;
    if (open > 0.6) {
      R(9, 33 - open, 52, open + 3, 0);
      const h = Math.min(open, 9);
      R(10, 34 - h, 50, h + 2, (x, y) => {
        const i = ((x % 8) + 8) % 8, j = ((y % 6) + 6) % 6;
        const d = Math.abs(i - 4) + Math.abs(j - 3);
        return d < 1.4 ? 1 : d < 2.6 ? 0 : d < 3.6 ? 0.9 : x < 27 ? 0.3 : x < 44 ? 0.55 : 0.3;
      });
    }
    // 蓋
    const ly = 24 - open + creak;
    P([[10, ly], [60, ly], [64, ly + 9], [6, ly + 9]], (x, y) => (y < ly + 2 ? 0.9 : y > ly + 7 ? 0.25 : ((y - ly) % 2.6 < 0.6 && (x % 11) > 2 ? 0.15 : 0.55)));
    R(6, ly + 9, 58, 3, 0.35);
    for (const x of [13, 33, 53]) {
      R(x, ly, 5, 12, (px, py) => (py < ly + 1.5 ? 0.7 : px < x + 1.4 ? 0.45 : 0));
      D(x + 2.6, ly + 3.4, 1.4, 1); D(x + 2.6, ly + 8, 1.4, 1);
    }
    // 箱
    R(8, 36, 55, 19, (x, y) => {
      const row = Math.floor((y - 36) / 5);
      if ((y - 36) % 5 < 0.6) return 0;
      return Math.sin(x * 0.45 + row * 2 + Math.sin(y * 1.7 + x * 0.12) * 2.4) > 0.8 ? 0.15 : 0.55 - (x - 35) * 0.005;
    });
    for (const x of [8, 58]) R(x, 36, 5, 19, (px) => (px < x + 1.4 ? 0.45 : 0));
    for (const x of [8, 49]) { R(x, 36, 14, 4, 0, 1); R(x, 51, 14, 4, 0, 1); L(x + 1, 36.6, x + 12, 36.6, 1, 1); L(x + 1, 51.6, x + 12, 51.6, 1, 1); }
    R(21, 36, 4, 19, 0, 1); R(46, 36, 4, 19, 0, 1);
    for (const q of [[10.5, 38], [60, 38], [10.5, 53], [60, 53], [23, 38], [48, 38], [23, 53], [48, 53], [23, 45.5], [48, 45.5]]) D(q[0], q[1], 1.6, 1);
    E(35.5, 43, 5.5, 5.5, [0.25, 1]); E(35.5, 43, 2.4, 2.4, 0.85, 1); R(34.8, 42, 1.4, 4.4, 0, 0); D(35.5, 42, 1.6, 0);
    for (const x of [16, 55]) { E(x, 46, 3.4, 4, [0.3, 1]); E(x, 46.5, 1.8, 2.2, 0.2, 1); }
    R(12, 55, 5, 3, 0.2); R(54, 55, 5, 3, 0.2);
    // 担ぎ棒
    C(8, 60, 62, 60, 2.6, 2.6, [0.1, 0.9]);
    for (const x of [8, 62]) E(x, 60, 2.6, 2.8, [0.4, 1.2]);
    if (open > 5) {
      for (let k = 0; k < 4; k++) {
        const x = 16 + k * 13, y = 30 - open * 0.5 - ((f + k * 5) % 12);
        spark(x, Math.max(6, y), (f + k * 3) % 12 < 6 ? 5 : 3);
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(0);
    xf();
    scene(f, f / N, f * TAU / N);
    return flush();
  };
})();
return nagamochi_chest_mono;
},
function(){
const led_bulletin_mono = (() => {
  // 電光掲示板 1bit 12fps 48コマ
  const S = 156, K = 2.15, O = 2.75, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(S * S); // 0 透明 / 1 黒 / 2 白
  const msk = new Uint8Array(S * S);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const RING = [0, 1, 2, 3].map(r => {
    const a = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 0.5) a.push(y * S + x);
    return a;
  });
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  let ca = 1, sa = 0, ox = 0, oy = 0, tx = 0, ty = 0;
  // 回転と平行移動（引数なしで解除）
  function xf(a, x, y, dx, dy) {
    ca = Math.cos(a || 0); sa = Math.sin(a || 0); ox = x || 0; oy = y || 0; tx = dx || 0; ty = dy || 0;
  }
  function dev(x, y) {
    return [O + (ox + tx + (x - ox) * ca - (y - oy) * sa) * K, O + (oy + ty + (x - ox) * sa + (y - oy) * ca) * K];
  }
  function bounds(x0, y0, x1, y1) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]);
    }
    return [Math.max(1, Math.floor(a)), Math.max(1, Math.floor(b)), Math.min(S - 2, Math.ceil(c)), Math.min(S - 2, Math.ceil(d))];
  }
  // 部品を塗り、外周に lw px の黒い主線を引く（tone: 0=黒 .. 1=白）
  function fill(x0, y0, x1, y1, inside, tone, lw) {
    const [a, b, c, d] = bounds(x0, y0, x1, y1);
    const fn = typeof tone === "function";
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const X = (x - O) / K - ox - tx, Y = (y - O) / K - oy - ty;
        const lx = ox + X * ca + Y * sa, ly = oy - X * sa + Y * ca;
        if (!inside(lx, ly)) continue;
        const i = y * S + x;
        msk[i] = 1;
        g[i] = (fn ? tone(lx, ly, x, y) : tone) > B4[(y & 3) * 4 + (x & 3)] ? 2 : 1;
      }
    }
    const ring = RING[lw === undefined ? 2 : lw];
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const i = y * S + x;
        if (!msk[i] || (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S])) continue;
        for (let k = 0; k < ring.length; k++) if (!msk[i + ring[k]]) g[i + ring[k]] = 1;
      }
    }
    for (let y = b; y <= d; y++) msk.fill(0, y * S + a, y * S + c + 1);
  }
  // 描画済みの画素だけに模様を重ねる（null は変更なし）
  function paint(x0, y0, x1, y1, fn) {
    const [a, b, c, d] = bounds(x0, y0, x1, y1);
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const i = y * S + x;
        if (!g[i]) continue;
        const X = (x - O) / K - ox - tx, Y = (y - O) / K - oy - ty;
        const v = fn(ox + X * ca + Y * sa, oy - X * sa + Y * ca, x, y);
        if (v !== null) g[i] = v > B4[(y & 3) * 4 + (x & 3)] ? 2 : 1;
      }
    }
  }
  function E(cx, cy, rx, ry, t, lw) {
    if (Array.isArray(t)) {
      const lo = t[0], hi = t[1];
      t = (x, y) => {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const s = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
        return lo + (hi - lo) * clamp((s + 0.45) / 1.3);
      };
    }
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, t, lw);
  }
  function P(p, t, lw) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), c = Math.max(...xs), d = Math.max(...ys);
    if (Array.isArray(t)) {
      const lo = t[0], hi = t[1];
      t = (x, y) => hi + (lo - hi) * clamp(((x - a) / (c - a || 1) * 1.2 + (y - b) / (d - b || 1) * 0.8) / 2);
    }
    fill(a, b, c, d, (x, y) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) hit = !hit;
      }
      return hit;
    }, t, lw);
  }
  function R(x, y, w, h, t, lw) { P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], t, lw); }
  // 太さの変わる丸棒
  function C(x0, y0, x1, y1, r0, r1, t, lw) {
    const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    const near = (x, y) => clamp(((x - x0) * dx + (y - y0) * dy) / l2);
    if (Array.isArray(t)) {
      const lo = t[0], hi = t[1];
      t = (x, y) => {
        const u = near(x, y), r = r0 + (r1 - r0) * u;
        return lo + (hi - lo) * clamp(0.5 - ((x - x0 - dx * u) * 0.55 + (y - y0 - dy * u) * 0.75) / r * 0.8);
      };
    }
    fill(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const u = near(x, y), r = r0 + (r1 - r0) * u, px = x - x0 - dx * u, py = y - y0 - dy * u;
      return px * px + py * py <= r * r;
    }, t, lw);
  }
  function put(x, y, c, clip) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (!clip || g[i]) g[i] = c ? 2 : 1;
  }
  // 線（c: 0=黒 1=白, w: 画面上の太さ, clip: 絵の上だけ）
  function L(x0, y0, x1, y1, c, w, clip) {
    const a = dev(x0, y0), b = dev(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    const s = w || 2;
    for (let k = 0; k <= n; k++) {
      const X = Math.round(a[0] + (b[0] - a[0]) * k / n - (s - 1) / 2);
      const Y = Math.round(a[1] + (b[1] - a[1]) * k / n - (s - 1) / 2);
      for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(X + i, Y + j, c, clip);
    }
  }
  function PL(p, c, w, clip) {
    for (let k = 0; k < p.length - 1; k++) L(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], c, w, clip);
  }
  // 点（r は画面上の半径）
  function D(x, y, r, c, clip) {
    const p = dev(x, y), X = Math.round(p[0]), Y = Math.round(p[1]), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.3) put(X + i, Y + j, c, clip);
  }
  // 十字のきらめき（r は画面上の長さ）
  function spark(x, y, r) {
    const p = dev(x, y), X = Math.round(p[0]), Y = Math.round(p[1]);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { put(X + i, Y + j, 0); put(X + j, Y + i, 0); }
    }
    for (let i = -r; i <= r; i++) { put(X + i, Y, 1); put(X, Y + i, 1); }
    if (r > 3) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(X + i, Y + j, 1);
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, off) {
    for (let k = 0; k < h; k += 0.5) {
      if ((k / h + 1 - t % 1) % 1 > 0.7) continue;
      D(x + 2 * Math.sin(k * 0.55 - t * TAU * 2 + off), y - k, k < h * 0.6 ? 1.6 : 1, 1);
    }
  }
  function bake(fn) { xf(); g.fill(0); fn(); return g.slice(); }
  function flush() {
    for (let i = 0; i < g.length; i++) {
      let v = g[i];
      if (!v && (g[i - 1] === 2 || g[i + 1] === 2 || g[i - S] === 2 || g[i + S] === 2)) v = 1;
      out[i] = v === 2 ? 0xfffbffff : v ? 0xff1a1010 : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const post0 = bake(() => {
    R(31, 42, 8, 19, (x) => 0.95 - Math.abs(x - 33.5) / 6);
    R(24, 59, 22, 5, [0.15, 0.85]);
    R(27, 43, 16, 4, [0.2, 0.9]);
    P([[18, 7], [52, 7], [56, 13], [14, 13]], (x, y) => (((x + (13 - y) * (x - 35) * 0.04) % 6 + 6) % 6 < 0.8 || Math.abs(y - 10) < 0.4 ? 1 : 0.2));
    R(33, 12.5, 4, 4, [0.2, 0.9]);
    R(6, 16, 59, 28, [0.4, 1]);
    R(9, 19, 53, 22, 0, 2);
    for (const q of [[7.5, 17.5], [62.5, 17.5], [7.5, 42], [62.5, 42]]) D(q[0], q[1], 1.6, 0);
    R(10, 14, 3, 2, 0.5, 1); R(58, 14, 3, 2, 0.5, 1);
  });
  const arrow = [".......##......", ".......###.....", "##########.....", "###########....", "############...", "###########....", "##########.....", ".......###.....", ".......##......"];
  const cloud = [".....####......", "...########....", "..##########...", ".#############.", "###############", ".#############."];
  const org = dev(10, 20);
  function scene(f, t, ph) {
    g.set(post0);
    const X0 = Math.round(org[0]), Y0 = Math.round(org[1]);
    for (let cy = 0; cy < 11; cy++) {
      for (let cx = 0; cx < 27; cx++) {
        const sx = (cx + 6 + Math.round(t * 34)) % 34;
        let kind = 0;
        if (cy < 9 && sx >= 1 && sx < 16 && arrow[cy][sx - 1] === "#") kind = 1;
        const rx = sx - 18;
        if (rx >= 0 && rx < 15) {
          if (cy < 6 && cloud[cy][rx] === "#") kind = 2;
          if (cy > 6 && cy < 10 && (rx + 1) % 4 === (cy === 7 ? 2 : cy === 8 ? 1 : 0) && rx > 0 && rx < 14) kind = 3;
        }
        const px = X0 + cx * 4, py = Y0 + cy * 4;
        if (!kind) { put(px + 1, py + 1, (cx + cy) % 2); continue; }
        for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
          // 矢印は塗りつぶし、雲は丸い粒、雨は縦長の粒
          if (kind === 2 && i !== 1 && j !== 1) continue;
          if (kind === 3 && i !== 1) continue;
          put(px + i, py + j, 1);
        }
      }
    }
    const on = f % 12 < 6;
    for (const [x, lit] of [[11, on], [59, !on]]) {
      E(x, 11, 3.4, 3.4, lit ? [0.85, 1.2] : [0, 0.45]);
      if (lit) { spark(x, 11, 6); D(x - 1.4, 9.6, 1, 1); D(x + 1.4, 12.4, 1, 1); }
      else D(x - 1, 10, 1.2, 1);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(0);
    xf();
    scene(f, f / N, f * TAU / N);
    return flush();
  };
})();
return led_bulletin_mono;
},
function(){
const throne_hall_carpet_mono = (() => {
  // 赤絨毯の王座の間 1bit 12fps 48コマ
  const S = 156, K = 2.15, O = 2.75, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(S * S); // 0 透明 / 1 黒 / 2 白
  const msk = new Uint8Array(S * S);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const RING = [0, 1, 2, 3].map(r => {
    const a = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 0.5) a.push(y * S + x);
    return a;
  });
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  let ca = 1, sa = 0, ox = 0, oy = 0, tx = 0, ty = 0;
  // 回転と平行移動（引数なしで解除）
  function xf(a, x, y, dx, dy) {
    ca = Math.cos(a || 0); sa = Math.sin(a || 0); ox = x || 0; oy = y || 0; tx = dx || 0; ty = dy || 0;
  }
  function dev(x, y) {
    return [O + (ox + tx + (x - ox) * ca - (y - oy) * sa) * K, O + (oy + ty + (x - ox) * sa + (y - oy) * ca) * K];
  }
  function bounds(x0, y0, x1, y1) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]);
    }
    return [Math.max(1, Math.floor(a)), Math.max(1, Math.floor(b)), Math.min(S - 2, Math.ceil(c)), Math.min(S - 2, Math.ceil(d))];
  }
  // 部品を塗り、外周に lw px の黒い主線を引く（tone: 0=黒 .. 1=白）
  function fill(x0, y0, x1, y1, inside, tone, lw) {
    const [a, b, c, d] = bounds(x0, y0, x1, y1);
    const fn = typeof tone === "function";
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const X = (x - O) / K - ox - tx, Y = (y - O) / K - oy - ty;
        const lx = ox + X * ca + Y * sa, ly = oy - X * sa + Y * ca;
        if (!inside(lx, ly)) continue;
        const i = y * S + x;
        msk[i] = 1;
        g[i] = (fn ? tone(lx, ly, x, y) : tone) > B4[(y & 3) * 4 + (x & 3)] ? 2 : 1;
      }
    }
    const ring = RING[lw === undefined ? 2 : lw];
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const i = y * S + x;
        if (!msk[i] || (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S])) continue;
        for (let k = 0; k < ring.length; k++) if (!msk[i + ring[k]]) g[i + ring[k]] = 1;
      }
    }
    for (let y = b; y <= d; y++) msk.fill(0, y * S + a, y * S + c + 1);
  }
  // 描画済みの画素だけに模様を重ねる（null は変更なし）
  function paint(x0, y0, x1, y1, fn) {
    const [a, b, c, d] = bounds(x0, y0, x1, y1);
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const i = y * S + x;
        if (!g[i]) continue;
        const X = (x - O) / K - ox - tx, Y = (y - O) / K - oy - ty;
        const v = fn(ox + X * ca + Y * sa, oy - X * sa + Y * ca, x, y);
        if (v !== null) g[i] = v > B4[(y & 3) * 4 + (x & 3)] ? 2 : 1;
      }
    }
  }
  function E(cx, cy, rx, ry, t, lw) {
    if (Array.isArray(t)) {
      const lo = t[0], hi = t[1];
      t = (x, y) => {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const s = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
        return lo + (hi - lo) * clamp((s + 0.45) / 1.3);
      };
    }
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, t, lw);
  }
  function P(p, t, lw) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), c = Math.max(...xs), d = Math.max(...ys);
    if (Array.isArray(t)) {
      const lo = t[0], hi = t[1];
      t = (x, y) => hi + (lo - hi) * clamp(((x - a) / (c - a || 1) * 1.2 + (y - b) / (d - b || 1) * 0.8) / 2);
    }
    fill(a, b, c, d, (x, y) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) hit = !hit;
      }
      return hit;
    }, t, lw);
  }
  function R(x, y, w, h, t, lw) { P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], t, lw); }
  // 太さの変わる丸棒
  function C(x0, y0, x1, y1, r0, r1, t, lw) {
    const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    const near = (x, y) => clamp(((x - x0) * dx + (y - y0) * dy) / l2);
    if (Array.isArray(t)) {
      const lo = t[0], hi = t[1];
      t = (x, y) => {
        const u = near(x, y), r = r0 + (r1 - r0) * u;
        return lo + (hi - lo) * clamp(0.5 - ((x - x0 - dx * u) * 0.55 + (y - y0 - dy * u) * 0.75) / r * 0.8);
      };
    }
    fill(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const u = near(x, y), r = r0 + (r1 - r0) * u, px = x - x0 - dx * u, py = y - y0 - dy * u;
      return px * px + py * py <= r * r;
    }, t, lw);
  }
  function put(x, y, c, clip) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (!clip || g[i]) g[i] = c ? 2 : 1;
  }
  // 線（c: 0=黒 1=白, w: 画面上の太さ, clip: 絵の上だけ）
  function L(x0, y0, x1, y1, c, w, clip) {
    const a = dev(x0, y0), b = dev(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    const s = w || 2;
    for (let k = 0; k <= n; k++) {
      const X = Math.round(a[0] + (b[0] - a[0]) * k / n - (s - 1) / 2);
      const Y = Math.round(a[1] + (b[1] - a[1]) * k / n - (s - 1) / 2);
      for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(X + i, Y + j, c, clip);
    }
  }
  function PL(p, c, w, clip) {
    for (let k = 0; k < p.length - 1; k++) L(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], c, w, clip);
  }
  // 点（r は画面上の半径）
  function D(x, y, r, c, clip) {
    const p = dev(x, y), X = Math.round(p[0]), Y = Math.round(p[1]), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.3) put(X + i, Y + j, c, clip);
  }
  // 十字のきらめき（r は画面上の長さ）
  function spark(x, y, r) {
    const p = dev(x, y), X = Math.round(p[0]), Y = Math.round(p[1]);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { put(X + i, Y + j, 0); put(X + j, Y + i, 0); }
    }
    for (let i = -r; i <= r; i++) { put(X + i, Y, 1); put(X, Y + i, 1); }
    if (r > 3) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(X + i, Y + j, 1);
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, off) {
    for (let k = 0; k < h; k += 0.5) {
      if ((k / h + 1 - t % 1) % 1 > 0.7) continue;
      D(x + 2 * Math.sin(k * 0.55 - t * TAU * 2 + off), y - k, k < h * 0.6 ? 1.6 : 1, 1);
    }
  }
  function bake(fn) { xf(); g.fill(0); fn(); return g.slice(); }
  function flush() {
    for (let i = 0; i < g.length; i++) {
      let v = g[i];
      if (!v && (g[i - 1] === 2 || g[i + 1] === 2 || g[i - S] === 2 || g[i + S] === 2)) v = 1;
      out[i] = v === 2 ? 0xfffbffff : v ? 0xff1a1010 : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const hallBase = bake(() => {
    R(6, 6, 58, 34, (x, y) => ((Math.round(y) % 5 === 0 || (Math.round(x) + (Math.floor(y / 5) % 2) * 4) % 9 === 0) ? 0.1 : 0.4));
    R(6, 40, 58, 24, (x, y) => {
      const d = (x - 35) / (y - 30);
      return (Math.floor(d * 4 + 40) + (y > 52 ? 1 : y > 45 ? 0 : 1)) % 2 ? 0.8 : 0.3;
    }, 1);
    // 窓
    E(35.5, 14, 6.5, 6.5, 0, 1); R(29, 14, 13, 8, 0, 0);
    E(35.5, 14, 4.8, 4.8, 1, 0); R(30.7, 14, 9.6, 6.4, 1, 0);
    L(35.5, 9, 35.5, 20, 0, 2); L(31, 15.5, 40.5, 15.5, 0, 2);
  });
  function scene(f, t, ph) {
    g.set(hallBase);
    const wide = Math.sin(ph) * 1.5;
    paint(10, 18, 60, 60, (x, y, X, Y) => {
      const a = 30 - (y - 17) * 0.75, b = 30 - (y - 17) * 0.45 + wide;
      const c = 40 + (y - 17) * 0.45 - wide, d = 40 + (y - 17) * 0.75;
      return ((x >= a && x <= b) || (x >= c && x <= d)) && (X + Y) % 3 === 0 ? 1 : null;
    });
    R(21, 41, 29, 3, 0.85, 1); R(18, 44, 35, 3, 0.7, 1);
    P([[29, 40], [42, 40], [55, 64], [16, 64]], (x, y) => {
      const hw = 6.5 + (y - 40) * 0.54, dx = Math.abs(x - 35.5);
      if (dx > hw - 1) return 1;
      if (dx > hw - 2.4) return 0;
      if (Math.abs(y - 44) < 0.5 || Math.abs(y - 47) < 0.5) return 0;
      return dx < hw * 0.45 ? 0.3 : 0.15;
    });
    // 玉座
    P([[27, 41], [27, 25], [31, 23], [35.5, 19], [40, 23], [44, 25], [44, 41]], (x) => (x > 41 ? 0.75 : 1), 3);
    R(30.5, 26, 10, 11, 0, 1);
    P([[35.5, 28], [38.5, 31.5], [35.5, 35], [32.5, 31.5]], 1, 0);
    D(35.5, 31.5, 1.6, 0);
    for (const x of [28, 43]) E(x, 25, 2.2, 2.2, [0.5, 1.2], 1);
    E(35.5, 21, 2, 2, 0.2, 1); D(35, 20.5, 0.8, 1);
    for (const x of [25, 42]) { R(x, 35, 4.6, 6, 0.6, 1); E(x + 2.3, 34.5, 2.8, 2.4, [0.5, 1.2], 1); }
    R(30, 37, 11.5, 2, 0.15, 1); R(30, 39, 11.5, 2, 0.9, 1);
    // 垂れ幕
    for (const x of [18, 47]) {
      const d = y => (y > 14 ? Math.sin(y * 0.3 - ph * 2 + x) * 0.8 : 0);
      const left = [], right = [];
      for (let y = 9; y <= 29; y += 4) { left.push([x + d(y), y]); right.unshift([x + 7 + d(y), y]); }
      P(left.concat([[x + d(33), 33], [x + 3.5 + d(30), 29.5], [x + 7 + d(33), 33]], right), (px, py) => {
        const u = px - x - d(py);
        return u < 1.2 ? 0.9 : u > 5.6 ? 0.05 : 0.3;
      }, 1);
      R(x - 1, 8, 9, 2, 0.95, 1);
      P([[x + 1.5 + d(18), 16], [x + 2.5 + d(18), 18], [x + 3.5 + d(18), 15.5], [x + 4.5 + d(18), 18], [x + 5.5 + d(18), 16], [x + 5 + d(20), 21], [x + 2 + d(20), 21]], 1, 1);
    }
    // 柱
    for (const [x, w, b] of [[13, 5, 41], [52, 5, 41], [6, 8, 56], [56, 8, 56]]) {
      R(x, 9, w, b - 9, (px) => 1 - Math.max(0, (px - x) / w - 0.3) * 1.1);
      for (let i = x + 1.8; i < x + w - 1; i += 2) L(i, 13, i, b - 5, 0, 1);
      const e = w > 6 ? 0 : 1;
      R(x - e, 6, w + e * 2, 4, 0.75, 1);
      R(x - e, b - 3, w + e * 2, 4, 0.75, 1);
    }
    R(6, 6, 58, 2.6, 0.15, 1); L(6, 8.6, 64, 8.6, 1, 2);
    // 燭台
    for (const [x, y] of [[18, 48], [52, 48], [22, 37], [49, 37]]) {
      const big = y > 40, h = big ? 9 : 5;
      R(x - 1, y, 2.4, h, 0.7, 1); R(x - 3, y + h, 6.4, 2, 1, 1);
      R(x - 2, y - 1, 4.4, 2, 1, 1); R(x - 0.9, y - (big ? 5 : 3), 2, big ? 4 : 2, 1, 1);
      const fl = (f + x) % 6, top = y - (big ? 6 : 4);
      const lean = fl < 2 ? 0 : fl < 4 ? -0.9 : 0.9;
      P([[x + lean, top - 5], [x + 1.6, top - 1.6], [x + 1, top + 0.4], [x - 1, top + 0.4], [x - 1.6, top - 1.6]], 1, 2);
      D(x + lean * 0.2, top - 1, 0.8, 0);
      if (big) for (const s of [[-4, -3], [4, -3], [0, -8]]) if ((fl + s[0] + 6) % 3) D(x + s[0], top + s[1], 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(0);
    xf();
    scene(f, f / N, f * TAU / N);
    return flush();
  };
})();
return throne_hall_carpet_mono;
},
function(){
const sea_stack_mono = (() => {
  // 海に立つ奇岩 1bit 12fps 48コマ
  const S = 156, K = 2.15, O = 2.75, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(S * S); // 0 透明 / 1 黒 / 2 白
  const msk = new Uint8Array(S * S);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const RING = [0, 1, 2, 3].map(r => {
    const a = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 0.5) a.push(y * S + x);
    return a;
  });
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  let ca = 1, sa = 0, ox = 0, oy = 0, tx = 0, ty = 0;
  // 回転と平行移動（引数なしで解除）
  function xf(a, x, y, dx, dy) {
    ca = Math.cos(a || 0); sa = Math.sin(a || 0); ox = x || 0; oy = y || 0; tx = dx || 0; ty = dy || 0;
  }
  function dev(x, y) {
    return [O + (ox + tx + (x - ox) * ca - (y - oy) * sa) * K, O + (oy + ty + (x - ox) * sa + (y - oy) * ca) * K];
  }
  function bounds(x0, y0, x1, y1) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]);
    }
    return [Math.max(1, Math.floor(a)), Math.max(1, Math.floor(b)), Math.min(S - 2, Math.ceil(c)), Math.min(S - 2, Math.ceil(d))];
  }
  // 部品を塗り、外周に lw px の黒い主線を引く（tone: 0=黒 .. 1=白）
  function fill(x0, y0, x1, y1, inside, tone, lw) {
    const [a, b, c, d] = bounds(x0, y0, x1, y1);
    const fn = typeof tone === "function";
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const X = (x - O) / K - ox - tx, Y = (y - O) / K - oy - ty;
        const lx = ox + X * ca + Y * sa, ly = oy - X * sa + Y * ca;
        if (!inside(lx, ly)) continue;
        const i = y * S + x;
        msk[i] = 1;
        g[i] = (fn ? tone(lx, ly, x, y) : tone) > B4[(y & 3) * 4 + (x & 3)] ? 2 : 1;
      }
    }
    const ring = RING[lw === undefined ? 2 : lw];
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const i = y * S + x;
        if (!msk[i] || (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S])) continue;
        for (let k = 0; k < ring.length; k++) if (!msk[i + ring[k]]) g[i + ring[k]] = 1;
      }
    }
    for (let y = b; y <= d; y++) msk.fill(0, y * S + a, y * S + c + 1);
  }
  // 描画済みの画素だけに模様を重ねる（null は変更なし）
  function paint(x0, y0, x1, y1, fn) {
    const [a, b, c, d] = bounds(x0, y0, x1, y1);
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const i = y * S + x;
        if (!g[i]) continue;
        const X = (x - O) / K - ox - tx, Y = (y - O) / K - oy - ty;
        const v = fn(ox + X * ca + Y * sa, oy - X * sa + Y * ca, x, y);
        if (v !== null) g[i] = v > B4[(y & 3) * 4 + (x & 3)] ? 2 : 1;
      }
    }
  }
  function E(cx, cy, rx, ry, t, lw) {
    if (Array.isArray(t)) {
      const lo = t[0], hi = t[1];
      t = (x, y) => {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const s = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
        return lo + (hi - lo) * clamp((s + 0.45) / 1.3);
      };
    }
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, t, lw);
  }
  function P(p, t, lw) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), c = Math.max(...xs), d = Math.max(...ys);
    if (Array.isArray(t)) {
      const lo = t[0], hi = t[1];
      t = (x, y) => hi + (lo - hi) * clamp(((x - a) / (c - a || 1) * 1.2 + (y - b) / (d - b || 1) * 0.8) / 2);
    }
    fill(a, b, c, d, (x, y) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) hit = !hit;
      }
      return hit;
    }, t, lw);
  }
  function R(x, y, w, h, t, lw) { P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], t, lw); }
  // 太さの変わる丸棒
  function C(x0, y0, x1, y1, r0, r1, t, lw) {
    const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    const near = (x, y) => clamp(((x - x0) * dx + (y - y0) * dy) / l2);
    if (Array.isArray(t)) {
      const lo = t[0], hi = t[1];
      t = (x, y) => {
        const u = near(x, y), r = r0 + (r1 - r0) * u;
        return lo + (hi - lo) * clamp(0.5 - ((x - x0 - dx * u) * 0.55 + (y - y0 - dy * u) * 0.75) / r * 0.8);
      };
    }
    fill(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const u = near(x, y), r = r0 + (r1 - r0) * u, px = x - x0 - dx * u, py = y - y0 - dy * u;
      return px * px + py * py <= r * r;
    }, t, lw);
  }
  function put(x, y, c, clip) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    const i = y * S + x;
    if (!clip || g[i]) g[i] = c ? 2 : 1;
  }
  // 線（c: 0=黒 1=白, w: 画面上の太さ, clip: 絵の上だけ）
  function L(x0, y0, x1, y1, c, w, clip) {
    const a = dev(x0, y0), b = dev(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    const s = w || 2;
    for (let k = 0; k <= n; k++) {
      const X = Math.round(a[0] + (b[0] - a[0]) * k / n - (s - 1) / 2);
      const Y = Math.round(a[1] + (b[1] - a[1]) * k / n - (s - 1) / 2);
      for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(X + i, Y + j, c, clip);
    }
  }
  function PL(p, c, w, clip) {
    for (let k = 0; k < p.length - 1; k++) L(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], c, w, clip);
  }
  // 点（r は画面上の半径）
  function D(x, y, r, c, clip) {
    const p = dev(x, y), X = Math.round(p[0]), Y = Math.round(p[1]), n = Math.ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.3) put(X + i, Y + j, c, clip);
  }
  // 十字のきらめき（r は画面上の長さ）
  function spark(x, y, r) {
    const p = dev(x, y), X = Math.round(p[0]), Y = Math.round(p[1]);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { put(X + i, Y + j, 0); put(X + j, Y + i, 0); }
    }
    for (let i = -r; i <= r; i++) { put(X + i, Y, 1); put(X, Y + i, 1); }
    if (r > 3) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(X + i, Y + j, 1);
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, off) {
    for (let k = 0; k < h; k += 0.5) {
      if ((k / h + 1 - t % 1) % 1 > 0.7) continue;
      D(x + 2 * Math.sin(k * 0.55 - t * TAU * 2 + off), y - k, k < h * 0.6 ? 1.6 : 1, 1);
    }
  }
  function bake(fn) { xf(); g.fill(0); fn(); return g.slice(); }
  function flush() {
    for (let i = 0; i < g.length; i++) {
      let v = g[i];
      if (!v && (g[i - 1] === 2 || g[i + 1] === 2 || g[i - S] === 2 || g[i + S] === 2)) v = 1;
      out[i] = v === 2 ? 0xfffbffff : v ? 0xff1a1010 : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const rock = bake(() => {
    P([[18, 58], [21, 47], [20, 40], [25, 33], [23, 26], [27, 18], [30, 13], [39, 12], [45, 17], [44, 25], [48, 31], [46, 39], [51, 46], [53, 58]], (x, y) => {
      const n = Math.sin(x * 0.9 + Math.sin(y * 0.5) * 2) + Math.sin(y * 0.8 + x * 0.3);
      const v = x < 29 ? 0.6 : x < 38 ? 0.35 : 0.18;
      return v + (n > 1.1 ? 0.25 : n < -0.9 ? -0.2 : 0);
    });
    for (const q of [[[29, 22], [33, 30], [31, 39]], [[41, 27], [38, 36], [41, 47]], [[26, 42], [29, 48], [27, 55]]]) {
      PL(q, 0, 3);
      PL(q.map(p => [p[0] - 1.2, p[1]]), 1, 1, true);
    }
    for (const q of [[22, 34, 8], [39, 33, 8], [24, 46, 6]]) { L(q[0], q[1], q[0] + q[2], q[1] + 1, 1, 1, true); L(q[0], q[1] + 1.2, q[0] + q[2], q[1] + 2.2, 0, 2, true); }
    const leaf = (x, y, X, Y) => {
      const u = (X + (Math.floor(Y / 4) & 1) * 3) % 6, v = Y % 4;
      if (v === 2 && (u === 1 || u === 2)) return y < 13 ? 0 : 1;
      return y < 9 ? 0.9 : y < 13 ? 0.55 : 0.2;
    };
    R(27, 16, 2, 4, 0.5, 1); R(43, 17, 2, 5, 0.5, 1); R(34, 17, 2, 3, 0.7, 1);
    for (const q of [[27, 15], [31, 17], [39, 17], [43, 15], [24.5, 12.5], [45.5, 12.5], [28, 10], [42, 10], [32, 7.5], [38, 7.5], [35, 14], [31, 12], [39, 12], [35, 9]]) E(q[0], q[1], 3.8, 3.3, leaf, 1);
  });
  function scene(f, t, ph) {
    const back = [];
    for (let x = 8; x <= 62; x += 3) back.push([x, 50 + Math.sin(x * 0.35 + ph * 2) * 1.5]);
    g.fill(0);
    P(back.concat([[62, 61], [8, 61]]), 0.3);
    for (let i = 0; i < g.length; i++) if (rock[i]) g[i] = rock[i];
    // 手前の波
    const top = x => 54 + Math.sin(x * 0.3 - ph * 3) * 2.4;
    const front = [];
    for (let x = 5; x <= 65; x += 2) front.push([x, top(x)]);
    P(front.concat([[65, 58], [61, 63], [9, 63], [5, 58]]), (x, y) => {
      const d = y - top(x);
      if (d < 1.4) return 1;
      if (d < 2.4) return 0;
      return d < 5 ? 0.45 : 0.12;
    });
    for (let k = 0; k < 7; k++) {
      const x = 10 + k * 8.5 + ((f / 4) % 8.5), y = 59 + (k % 2) * 2;
      if (x < 61) PL([[x - 2.5, y + 0.8], [x - 1, y - 0.6], [x + 1, y - 0.6], [x + 2, y + 0.4]], 1, 2, true);
    }
    // 砕ける白波
    const surge = (Math.sin(ph * 3) + 1) / 2;
    for (const [x, d] of [[19, -1], [52, 1]]) {
      E(x + d * 5, 56, 3 + surge, 2 + surge * 1.4, [0.7, 1.2], 1);
      E(x - d * 4, 56, 3.4, 2.4 + surge, [0.7, 1.2], 1);
      E(x, 55, 5 + surge * 2, 3 + surge * 2.4, [0.65, 1.25], 1);
      for (let k = 0; k < 5; k++) {
        const u = (t * 3 + k / 5 + (d > 0 ? 0.3 : 0)) % 1;
        D(x + d * (k * 2 - 2) + d * u * 6, 52 - Math.sin(u * Math.PI) * (6 + k % 3 * 3), k % 2 ? 1 : 1.6, 1);
      }
    }
    for (let x = 28; x < 46; x += 3) E(x, 55.5 + Math.sin(x + ph * 3), 2.2, 1.6, 1, 1);
    // 海鳥
    for (let k = 0; k < 3; k++) {
      const a = ph + k * TAU / 3;
      const x = 35 + Math.cos(a) * 24, y = 22 + Math.sin(a) * 9 + (k - 1) * 3;
      const up = (f + k * 3) % 12 < 6 ? -1 : 0.7;
      const dir = Math.sin(a) > 0 ? -1 : 1;
      for (const s of [-1, 1]) {
        C(x, y, x + s * 2.8, y + up * 2, 1.2, 0.9, 1, 2);
        C(x + s * 2.8, y + up * 2, x + s * 5.4, y + up * 1.2, 0.9, 0.4, 1, 2);
      }
      E(x + dir * 0.6, y + 0.4, 2, 1.4, 1, 2);
      D(x + dir * 2, y, 0.6, 0);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(0);
    xf();
    scene(f, f / N, f * TAU / N);
    return flush();
  };
})();
return sea_stack_mono;
}
]);
