window.pixelBatch("4831-mono",[
function(){
const tip_jar_button_mono = (() => {
  // 投げ銭を送る 1bit 12fps 48コマ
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

  function heart(x, y, s, tone, lw) {
    const pts = [[0, -1.2], [1.4, -2.6], [2.9, -2.4], [3.6, -0.8], [3, 0.8], [0, 3.6], [-3, 0.8], [-3.6, -0.8], [-2.9, -2.4], [-1.4, -2.6]];
    P(pts.map(p => [x + p[0] * s, y + p[1] * s]), tone, lw);
  }
  function coin(x, y, rx, ry) {
    E(x, y, rx, ry, [0.55, 1.1]);
    if (rx > 2.5) E(x, y, rx * 0.6, ry * 0.6, 0.65, 1);
    L(x, y - ry * 0.35, x, y + ry * 0.35, 0, 2);
  }
  function scene(f, t, ph) {
    const k = f % 24;
    const press = k < 4 ? 2 : 0;
    const sq = k >= 16 && k < 22 ? [2, 1, -2, -1, 1, 0][k - 16] : 0;
    // 瓶
    const x0 = 35 - sq, w = 28 + sq * 2, top = 30 + sq;
    P([[x0 + 4, top], [x0 + w - 4, top], [x0 + w, top + 6], [x0 + w, 60], [x0 + w - 3, 63], [x0 + 3, 63], [x0, 60], [x0, top + 6]], (x, y) => (x > x0 + w - 4 ? 0.45 : x < x0 + 2.5 ? 0.75 : 1));
    for (const c of [[42, 59], [50, 60], [57, 58], [46, 55], [54, 54], [40, 53], [49, 50], [57, 49]]) {
      E(c[0], c[1], 4.6, 3, [0.3, 0.95], 1);
      L(c[0] - 1.5, c[1] - 0.5, c[0] + 1.5, c[1] - 0.5, 0, 1);
    }
    L(x0 + 2.5, top + 8, x0 + 2.5, top + 26, 0, 1);
    L(x0 + 2.5, top + 29, x0 + 2.5, top + 31, 0, 1);
    R(x0 + 3, top - 4, w - 6, 5, [0.15, 0.9]);
    R(x0 + 7, top - 3, w - 14, 1.8, 0, 1);
    // ボタン
    const y = 46 + press;
    P([[9, y + 2], [29, y + 2], [32, y + 5], [32, y + 12], [29, y + 15], [9, y + 15], [6, y + 12], [6, y + 5]], 0.15);
    P([[9, y], [29, y], [32, y + 3], [32, y + 10], [29, y + 13], [9, y + 13], [6, y + 10], [6, y + 3]], (px, py) => (py < y + 2 ? 0.95 : py > y + 10.5 ? 0.3 : 0.55));
    heart(16.5, y + 6.5, 1.15, 1, 2);
    E(26, y + 6.5, 3.2, 3.2, [0.6, 1.1]);
    L(26, y + 5, 26, y + 8, 0, 2);
    if (press) { spark(5.5, 44, 4); spark(31, 43, 4); }
    // ハート
    for (let n = 0; n < 2; n++) {
      const u = ((f + 6 + n * 12) % 24) / 24;
      const x = (n ? 53 : 37) + 2 * Math.sin(u * 7), hy = 21 - u * 15;
      if (u < 0.85) {
        heart(x, hy, u < 0.15 ? 0.6 : 1.1, n ? 0.45 : 0.15, 1);
        D(x - 1.8, hy - 1.2, 1.2, 1);
      }
    }
    // 飛ぶ硬貨
    if (k >= 2 && k < 18) {
      const u = (k - 2) / 15;
      const pos = v => [19 + 30 * v, (1 - v) * (1 - v) * 41 - 12 * v * (1 - v) + v * v * 30];
      for (let n = 1; n < 5; n++) {
        const v = u - n * 0.055;
        if (v > 0) { const p = pos(v); D(p[0], p[1], n < 3 ? 1.8 : 1.1, 0); }
      }
      const p = pos(u);
      coin(p[0], p[1], [5.5, 4, 2, 4][f % 4], 5.5);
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
return tip_jar_button_mono;
},
function(){
const bouillabaisse_mono = (() => {
  // ブイヤベース 1bit 12fps 48コマ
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

  function clam(x, y, open) {
    if (open > 0.3) {
      E(x, y - open, 5.8, 3, [0, 0.35]);
      E(x, y - open + 1.2, 4.4, 1.7, 1, 1);
      E(x, y + 1, 4.6, 2.3, [0.45, 0.95], 1);
    }
    E(x, y + 3, 6, 3.3, [0, 0.4]);
    PL([[x - 4, y + 3], [x - 2, y + 1.6], [x, y + 1.4]], 1, 1);
    PL([[x - 2, y + 4.5], [x + 1, y + 3], [x + 3, y + 3]], 1, 1);
  }
  const pot = bake(() => {
    for (const x of [9, 61]) { E(x, 41, 5, 6, [0.3, 0.95]); E(x, 41, 2, 3, 0, 1); }
    P([[9, 36], [61, 36], [61, 57], [56, 62], [14, 62], [9, 57]], (x, y) => {
      const u = (x - 35) / 26;
      return 0.75 - Math.abs(u + 0.4) * 0.6 - (y > 57 ? 0.2 : 0);
    });
    L(11, 55, 59, 55, 1, 2);
    L(15, 45, 15, 52, 1, 3); L(15, 42.5, 15, 43, 1, 3);
    E(35, 36, 28, 11.5, [0.45, 1]);
    E(35, 36, 25, 9.5, 0.1, 1);
    E(35, 37, 24, 8.6, (x, y) => (Math.sin(x * 0.9 + y * 0.4) * Math.sin(y * 1.3 - x * 0.3) > 0.55 ? 0.85 : 0.4), 1);
  });
  function scene(f, t, ph) {
    g.set(pot);
    // 白身魚の頭
    P([[20, 22], [24, 17], [28, 24]], 0.55);
    P([[14, 36], [16, 27], [22, 22], [30, 25], [33, 34], [29, 39], [18, 40]], [0.65, 1.15]);
    E(21, 29, 3.6, 3.6, 1, 1); E(21.5, 29, 2, 2.2, 0, 0); D(21, 28, 1, 1);
    PL([[27, 26], [28.5, 30], [28, 34]], 0, 2);
    PL([[14.5, 34], [18, 36.5], [21, 36]], 0, 2);
    for (const q of [[24, 33], [25, 36], [30, 31], [30, 35]]) PL([[q[0], q[1] - 1], [q[0] + 1, q[1]], [q[0], q[1] + 1]], 0, 1);
    // 海老
    const pts = [[55, 39], [56, 33], [53, 28], [47, 26], [42, 29], [41, 33]];
    for (let k = 0; k < 5; k++) C(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], 4.6 - k * 0.6, 4 - k * 0.6, k % 2 ? [0.15, 0.65] : [0.3, 0.9]);
    P([[41, 32], [37, 37], [41, 36], [43, 39], [44, 33]], 0.4);
    E(55, 36, 1.5, 1.5, 0, 1); D(54.6, 35.6, 0.8, 1);
    const tw = Math.sin(ph * 2) * 1.5;
    PL([[55, 34], [60 + tw * 0.5, 28], [61 + tw, 22]], 0, 2);
    PL([[54, 32], [57 + tw * 0.5, 25], [56 + tw, 19]], 0, 2);
    // 二枚貝
    const op = o => clamp(Math.sin(ph + o) * 2 + 0.5) * 4;
    clam(36, 35, op(0));
    clam(23, 41, op(2.2));
    clam(48, 41, op(4.3));
    for (const q of [[33, 43], [42, 36], [52, 44], [15, 40], [38, 45]]) {
      E(q[0] - 1, q[1], 1.6, 0.9, 1, 1); E(q[0] + 1.2, q[1] + 0.8, 1.4, 0.9, 0.7, 1);
    }
    steam(27, 20, 15, t * 2, 0);
    steam(38, 24, 19, t * 2 + 0.4, 2);
    steam(48, 19, 13, t * 2 + 0.7, 4);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(0);
    xf();
    scene(f, f / N, f * TAU / N);
    return flush();
  };
})();
return bouillabaisse_mono;
},
function(){
const matamata_turtle_mono = (() => {
  // マタマタ亀 1bit 12fps 48コマ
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

  function fish(x, y, s) {
    P([[x - 3 * s, y], [x - 6 * s, y - 3 * s], [x - 6 * s, y + 3 * s]], 0.4, 1);
    E(x, y, 4.2 * s, 2.6 * s, [0.3, 1], 1);
    D(x + 2 * s, y - 0.6, 1.1, 0);
    L(x - 1.5 * s, y, x + 0.5 * s, y + 0.3, 0, 1);
  }
  function scene(f, t, ph) {
    const reach = Math.max(0, Math.sin(ph - 0.6));
    const hx = 25 - reach * 6;
    const suck = f >= 8 && f < 30;
    const bob = Math.sin(ph * 2) * 0.6;
    const leg = Math.sin(ph * 2) * 1.5;
    C(57, 47, 64, 50 + leg * 0.5, 2.5, 0.6, 0.3);
    C(37, 46, 34 - leg, 57, 3.6, 3, 0.2);
    C(52, 46, 55 + leg, 57, 3.6, 3, 0.2);
    // 首
    C(34, 43 + bob, hx + 6, 41 + bob, 5.8, 4.6, [0.2, 0.85]);
    for (let x = hx + 9; x < 33; x += 3.6) {
      D(x, 46 + bob, 1.6, 0); D(x + 1.6, 44 + bob, 1, 0);
      P([[x - 1.2, 37 + bob], [x, 35 + bob], [x + 1.2, 37 + bob]], 0.6, 1);
    }
    PL([[hx + 6, 43 + bob], [32, 45 + bob]], 1, 1, true);
    // 手前脚
    for (const q of [[33, 30, -1], [52, 56, 1]]) {
      const fx = q[1] + leg * q[2];
      C(q[0] + 4, 49, fx, 59, 4.6, 3.6, [0.15, 0.85]);
      for (let k = -1; k <= 1; k++) P([[fx + k * 2.8 - 1.2, 61.5], [fx + k * 2.8 + 1.2, 61.5], [fx + k * 2.8, 64]], 1, 1);
      for (const d of [[-1, 54], [1, 56], [-2, 58]]) D((q[0] + 4 + fx) / 2 + d[0], d[1], 1, 0, true);
    }
    // 甲羅
    P([[28, 47], [30, 36], [33, 27], [37, 30], [40, 21], [45, 27], [50, 19], [55, 29], [59, 27], [60, 36], [64, 45], [60, 49], [46, 52], [33, 51]], (x, y) => 0.45 + (44 - x) * 0.01 + (38 - y) * 0.022 + (Math.sin(x * 2.2) * Math.sin(y * 2) > 0.5 ? -0.25 : 0));
    for (const q of [[36, 36, 33, 27], [45, 33, 40, 22], [54, 34, 50, 20], [58, 37, 59, 28]]) {
      P([[q[0] - 5, q[1] + 4], [q[2], q[3]], [q[0], q[1] + 7]], [0.6, 1], 1);
      P([[q[0] + 5, q[1] + 4], [q[2], q[3]], [q[0], q[1] + 7]], [0.1, 0.45], 1);
      L(q[2] + (q[0] - q[2]) * 0.3 - 2, q[3] + (q[1] - q[3]) * 0.6 + 1, q[0] - 1, q[1] + 3, 0, 1);
    }
    for (let k = 0; k < 6; k++) E(33 + k * 5.6, 48 + Math.sin(k / 5 * Math.PI) * 2.5, 3.4, 2.8, [0.2, 0.9], 1);
    // 頭（枯れ葉形）
    C(hx - 5, 40 + bob, hx - 12, 39 + bob, 1.6, 1.1, [0.3, 0.9]);
    P([[hx - 7, 40 + bob], [hx - 2, 37 + bob], [hx + 7, 31 + bob], [hx + 8, 35 + bob], [hx + 13, 35 + bob], [hx + 10, 40 + bob], [hx + 13, 45 + bob], [hx + 6, 46 + bob], [hx + 4, 49 + bob], [hx - 1, 45 + bob]], (x, y) => (y < 39 + bob ? 0.95 : y > 43 + bob ? 0.3 : 0.65));
    PL([[hx - 3, 40 + bob], [hx + 10, 37 + bob]], 0, 1);
    PL([[hx + 2, 39.5 + bob], [hx + 6, 34 + bob]], 0, 1);
    PL([[hx + 3, 39 + bob], [hx + 10, 43 + bob]], 0, 1);
    PL([[hx + 6, 38 + bob], [hx + 11, 36.5 + bob]], 0, 1);
    D(hx - 12, 39 + bob, 1, 0);
    E(hx, 40 + bob, 1.9, 1.9, 1, 1); D(hx, 40 + bob, 1.6, 0); D(hx - 0.3, 39.6 + bob, 0.6, 1);
    const open = suck && f % 6 < 4 ? 2 : 0;
    if (open) P([[hx - 7, 42.5 + bob], [hx + 3, 44 + bob], [hx - 3, 46.5 + bob]], 0, 0);
    PL([[hx - 6, 42.5 + bob], [hx + 5, 44 + bob]], 0, 2);
    // 小魚と吸い込み
    const u = f < 30 ? f / 30 : -1;
    if (u >= 0) fish(10 + u * u * (hx - 14), 53 - u * u * (8 - bob) + Math.sin(f) * 0.8, u > 0.8 ? 0.65 : 1);
    else if (f > 34) fish(10, 53 + Math.sin(ph * 4), Math.min(1, (f - 34) / 6 + 0.4));
    if (suck) {
      for (let k = 0; k < 3; k++) {
        const x = hx - 13 - ((k * 5 - f * 2 + 600) % 14);
        if (x > 3) L(x, 41 + k * 3, x + 2.5, 41 + k * 3, 0, 2);
      }
    }
    for (let k = 0; k < 3; k++) {
      const v = (t * 2 + k / 3) % 1;
      const x = 14 + k * 4, y = 30 - v * 18;
      E(x, y, 1.6, 1.6, 1, 1); D(x + 0.4, y + 0.4, 0.6, 0);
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
return matamata_turtle_mono;
},
function(){
const barong_mono = (() => {
  // 聖獣バロン 1bit 12fps 48コマ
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
    const clack = [0, 1, 3, 5, 5, 3, 0, 0][f % 8] * (f % 24 < 16 ? 1 : 0);
    const sw = Math.sin(ph * 2) * 1.5;
    // 白いふさ毛
    [[14, 34], [56, 34], [12, 44], [58, 44], [16, 53], [54, 53], [23, 58], [47, 58], [35, 59]].forEach((q, k) => {
      const d = Math.sin(ph * 2 + k) * 1.2;
      const ex = q[0] + (q[0] - 35) * 0.12 + d;
      C(q[0], q[1] + 2, ex, q[1] + 8, 4.6, 0.7, [0.65, 1.1]);
      E(q[0], q[1], 8, 7, [0.6, 1.2]);
      PL([[q[0] - 3, q[1] - 1], [q[0] - 3 + d * 0.3, q[1] + 3], [q[0] - 1 + d, q[1] + 6]], 0, 1);
      PL([[q[0] + 1, q[1] + 1], [q[0] + 1 + d * 0.5, q[1] + 6]], 0, 1);
      PL([[q[0] + 4, q[1] - 2], [q[0] + 5 + d * 0.3, q[1] + 2], [q[0] + 4 + d, q[1] + 5]], 0, 1);
    });
    // 耳飾り
    for (const s of [-1, 1]) {
      const x = 35 + s * 22;
      P([[x - s * 6, 20], [x + s * 6, 14], [x + s * 4, 22], [x + s * 8, 25], [x + s * 2, 28], [x + s * 3, 35], [x - s * 6, 31]], (px, py) => (((px * 1.2 + py) % 4 + 4) % 4 < 1.2 ? 0.2 : 0.9));
      E(x, 24, 3, 3, [0.1, 0.7]); D(x - 0.8, 23.2, 1, 1);
      E(x + sw * 0.5, 38, 2.2, 3, [0.4, 1]);
    }
    // 冠
    for (let k = -3; k <= 3; k++) {
      const x = 35 + k * 6.5, y = 6 + Math.abs(k) * 2.6;
      P([[x - 4, 22], [x - 3, y + 5], [x, y], [x + 3, y + 5], [x + 4, 22]], (px) => (px < x ? 1 : 0.55), 1);
      E(x, y + 6, 1.7, 2.1, k % 2 ? 0.15 : 0.45, 1); D(x - 0.5, y + 5.4, 0.8, 1);
    }
    P([[17, 25], [21, 17], [49, 17], [53, 25]], (x, y) => (y < 19.5 ? 1 : ((x % 4) + 4) % 4 < 2 && y < 22 ? 0.2 : 0.75));
    R(19, 22, 32, 2, 0.15, 1);
    // 顔
    E(35, 34, 17, 13.5, [0.08, 0.7]);
    R(22, 40, 27, 5, 0.3, 0);
    // 下あご
    R(22, 44, 27, 5 + clack, 0);
    R(29, 46 + clack, 13, 3, 0.45, 1);
    P([[20, 46 + clack], [25, 49 + clack], [46, 49 + clack], [51, 46 + clack], [49, 53 + clack], [42, 56 + clack], [28, 56 + clack], [21, 53 + clack]], (x, y) => (y > 53 + clack ? 0.15 : 0.4));
    for (let x = 27; x <= 43; x += 4) R(x, 48 + clack, 3, 2, 1, 1);
    for (const x of [23, 46]) P([[x - 1, 49 + clack], [x + 3, 49 + clack], [x + 1, 43 + clack]], 1, 1);
    L(27, 54 + clack, 44, 54 + clack, 1, 2);
    for (let x = 23; x <= 45; x += 4) R(x, 44, 3, 3, 1, 1);
    for (const x of [24, 45]) P([[x - 2, 44], [x + 3, 44], [x + 0.5, 51]], 1, 1);
    R(20, 42, 31, 2, 0.95, 1);
    // 鼻と目
    E(35, 37.5, 7, 4.5, [0.25, 0.95]);
    E(32, 38, 1.6, 1.4, 0, 0); E(38, 38, 1.6, 1.4, 0, 0);
    for (const s of [-1, 1]) {
      const x = 35 + s * 8.5, px = x - s * 0.5 + sw * 0.6;
      E(x, 30, 6, 5.5, [0.8, 1.2], 3);
      E(px, 30.5, 2.9, 2.9, 0, 0);
      E(px, 30.5, 1.7, 1.7, 0.45, 0);
      D(px, 30.5, 1.6, 0);
      D(px - 1.2, 29.2, 1.4, 1);
      C(x - s * 6, 23, x, 24, 1.2, 1.8, 0.95, 1); C(x, 24, x + s * 7, 21.5, 1.8, 0.8, 0.95, 1);
    }
    // 鏡の飾り
    for (const m of [[35, 20], [24, 20.5], [46, 20.5]]) {
      E(m[0], m[1], 3.2, 3.2, 0, 1);
      E(m[0], m[1], 2.1, 2.1, (x, y) => (x - m[0] + y - m[1] < -0.4 ? 1 : 0.5), 0);
    }
    const sp = [[35, 19], [23, 20], [46, 20], [13, 23], [57, 23], [35, 10]][(f >> 3) % 6];
    spark(sp[0], sp[1], [2, 4, 6, 8, 8, 6, 4, 2][f % 8]);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(0);
    xf();
    scene(f, f / N, f * TAU / N);
    return flush();
  };
})();
return barong_mono;
},
function(){
const fur_anorak_mono = (() => {
  // 毛皮縁のアノラック 1bit 12fps 48コマ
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
    const sw = Math.sin(ph * 2);
    // 袖
    for (const s of [-1, 1]) {
      C(35 + s * 14, 33, 35 + s * 22, 51, 6.5, 5.4, s < 0 ? [0.35, 0.75] : [0.2, 0.55]);
      PL([[35 + s * 15, 37], [35 + s * 19, 46]], 0, 1);
      C(35 + s * 21.5, 49, 35 + s * 23.5, 52, 5.6, 5.6, (x, y) => (((x + y) % 4 + 4) % 4 < 2 ? 1 : 0.65));
      E(35 + s * 23, 56.5, 4, 3.6, [0.05, 0.5]);
    }
    // 胴
    P([[22, 29], [48, 29], [52, 42], [53, 63], [17, 63], [18, 42]], (x, y) => (x < 25 ? 0.7 : x > 46 ? 0.2 : x > 38 ? 0.35 : 0.5));
    // 裾の刺繍帯
    R(17.5, 52, 35, 8, 1);
    L(18, 53.2, 52, 53.2, 0, 1); L(18, 58.8, 52, 58.8, 0, 1);
    for (let x = 21; x < 52; x += 6) {
      P([[x, 54], [x + 2.4, 56], [x, 58], [x - 2.4, 56]], 0.15, 0);
      D(x, 56, 1, 1);
      D(x + 3, 56, 0.8, 0);
    }
    L(35, 34, 35, 51, 0, 3);
    for (const y of [36, 40]) R(33.8, y, 2.4, 1.6, 1, 1);
    for (const x of [23, 40]) { L(x, 43.5, x + 7, 43.5, 0, 2); L(x, 45.3, x + 7, 45.3, 1, 1); }
    // フード
    E(35, 21, 18, 16, [0.2, 0.75]);
    const fur = [];
    for (let k = 0; k < 18; k++) {
      const a = k / 18 * TAU;
      fur.push([35 + Math.cos(a) * 14, 23.5 + Math.sin(a) * 13, a, k]);
    }
    for (const q of fur) {
      const w = Math.sin(ph * 2 + q[3] * 1.3);
      C(q[0], q[1], q[0] + Math.cos(q[2]) * 3.2 + w * 1.2, q[1] + Math.sin(q[2]) * 3.2, 3, 1.7, 1, 1);
    }
    E(35, 23.5, 15, 14, (x, y, X, Y) => (y > 29 ? 0.8 : 1), 2);
    for (const q of fur) {
      const w = Math.sin(ph * 2 + q[3] * 1.3);
      PL([[q[0] - Math.cos(q[2]) * 1.6, q[1] - Math.sin(q[2]) * 1.6], [q[0] + Math.cos(q[2]) * 1.4 + w * 0.9, q[1] + Math.sin(q[2]) * 1.4]], 0, 1);
    }
    E(35, 23.5, 10.5, 10.5, 0.15, 2);
    E(35, 25.5, 8, 7, 0, 0);
    // ひも
    for (const s of [-1, 1]) {
      const x = 35 + s * 4, d = sw * 1.4;
      PL([[x, 36], [x + d, 45]], 1, 2);
      E(x + d, 47, 2.4, 2.4, [0.6, 1.2]);
    }
    // 雪
    const xs = [8, 13, 60, 56, 10, 61, 20, 50, 8, 58];
    for (let k = 0; k < xs.length; k++) {
      const u = (t + k * 0.137) % 1;
      const x = xs[k] + Math.sin(u * 9 + k) * 2, y = 7 + u * 54;
      if (k % 3 === 0) { spark(x, y, 4); D(x - 1, y - 1, 0.6, 1); D(x + 1, y + 1, 0.6, 1); }
      else D(x, y, 1.6, 1);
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
return fur_anorak_mono;
},
function(){
const khao_man_gai_mono = (() => {
  // カオマンガイ 1bit 12fps 48コマ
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

  const plate = bake(() => {
    E(35, 48, 30, 14.5, [0.4, 1.1]);
    E(35, 47, 26, 11.5, 0.75, 1);
    E(35, 46.5, 24, 10, 1, 0);
    // ご飯
    E(24, 40, 15, 12, [0.65, 1.2]);
    for (let k = 0; k < 34; k++) {
      const x = 12 + (k * 13) % 25, y = 31 + (k * 7) % 16;
      L(x, y, x + 1, y + (k % 3) * 0.4 - 0.4, 0, 1, true);
    }
    // きゅうり
    for (let k = 0; k < 4; k++) {
      const x = 13 + k * 7.5, y = 51 + Math.sin(k / 3 * Math.PI) * 3;
      E(x, y, 5.2, 4.6, 0.15);
      E(x, y, 4, 3.5, 0.75, 0);
      E(x, y, 2.3, 2, 1, 1);
      D(x - 1, y, 0.8, 0); D(x + 1, y - 0.8, 0.8, 0); D(x, y + 1, 0.8, 0);
    }
    // 蒸し鶏
    for (let k = 0; k < 5; k++) {
      const x = 33 + k * 5.6, y = 38 + k * 1.5;
      P([[x - 2, y - 8], [x + 4, y - 7], [x + 7, y + 7], [x + 2, y + 11], [x - 3, y + 9]], (px) => (px < x + 1.5 ? 1 : 0.8));
      P([[x - 3, y - 6], [x - 1, y - 9], [x + 4, y - 8], [x + 5, y - 4], [x + 2, y - 6]], 0.45, 1);
      PL([[x, y - 2], [x + 2, y + 7]], 0, 1);
      PL([[x - 1, y + 3], [x, y + 7]], 0, 1);
    }
  });
  function scene(f, t, ph) {
    g.set(plate);
    // かけたれ
    const run = Math.sin(ph) * 1.5 + 1.5;
    C(34, 37, 42, 38, 2, 2.4, [0, 0.35], 1); C(42, 38, 51, 42, 2.4, 1.8, [0, 0.35], 1);
    C(38, 39, 39, 43 + run, 1.3, 1.3, [0, 0.35], 1);
    C(47, 41, 48, 47 + run, 1.3, 1.5, [0, 0.35], 1);
    PL([[35, 36], [40, 36.4]], 1, 1); PL([[44, 37.6], [48, 39.4]], 1, 1);
    // たれの小さじ
    C(50, 17, 62, 7, 1.6, 1.6, [0.4, 1.1]);
    E(46, 20, 7.5, 5, [0.35, 1]);
    E(46, 19, 5.5, 2.8, [0, 0.3], 1);
    PL([[43, 18.5], [46, 17.6]], 1, 1);
    const dy = (f % 12) / 12;
    L(41, 22, 41, 24 + dy * 2, 0, 3);
    E(41, 25 + dy * dy * 9, 1.4, 2.2, 0.1, 1);
    // 香菜
    for (const q of [[30, 32], [33, 30.5], [33, 33.5]]) E(q[0], q[1], 2.1, 1.5, 0.35, 1);
    PL([[30, 32], [32, 34], [32, 36]], 0, 2);
    E(56, 51, 1.6, 0.9, 0.4, 1); E(59, 47, 1, 1.2, 0.2, 1);
    steam(14, 27, 16, t * 2, 0);
    steam(26, 23, 18, t * 2 + 0.45, 2);
    steam(60, 33, 13, t * 2 + 0.7, 4);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(0);
    xf();
    scene(f, f / N, f * TAU / N);
    return flush();
  };
})();
return khao_man_gai_mono;
},
function(){
const ekiben_vendor_mono = (() => {
  // 駅弁の立ち売り 1bit 12fps 48コマ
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
    const bob = Math.sin(ph * 4) * 0.8;
    const up = Math.sin(ph * 2) * 2;
    for (const x of [23, 33]) {
      R(x, 53, 7, 8, 0.25);
      E(x + 3.5, 61.5, 5, 2.6, [0, 0.55]);
    }
    // 法被
    P([[20, 30 + bob], [39, 30 + bob], [44, 55], [15, 55]], (x) => (x > 36 ? 0.2 : 0.4));
    P([[25, 30 + bob], [34, 30 + bob], [29.5, 40 + bob]], 1, 1);
    L(25.5, 31, 25.5, 54, 1, 3); L(33.5, 31, 33.5, 54, 1, 3);
    C(21, 33 + bob, 12, 43 + bob, 4.4, 3.8, [0.2, 0.65]);
    // 挙げた腕と弁当
    C(39, 34 + bob, 52, 30 + up, 4.6, 3.8, [0.2, 0.65]);
    C(52, 30 + up, 53, 23 + up, 2.8, 2.6, [0.65, 1.1]);
    R(46, 11 + up, 17, 10, 1);
    R(51.8, 11 + up, 4.2, 10, 0.3, 1);
    R(46, 14.2 + up, 17, 2.6, 0.3, 1);
    E(53, 22 + up, 3.6, 2.8, [0.65, 1.1]);
    // 頭
    E(29, 20 + bob, 12, 11, [0.7, 1.2]);
    R(17, 18 + bob, 3, 7, 0.1, 1); R(38.5, 18 + bob, 3, 7, 0.1, 1);
    E(29, 12.5 + bob, 12.5, 8, [0.1, 0.75]);
    R(16.5, 13 + bob, 25, 4, 0.2, 1);
    L(17, 13.6 + bob, 41, 13.6 + bob, 1, 2);
    E(29, 17.8 + bob, 14, 2.6, [0, 0.5]);
    E(29, 10 + bob, 2.6, 2.6, [0.6, 1.2]); D(29, 10 + bob, 1.2, 0);
    // 顔
    const blink = f % 24 === 20 || f % 24 === 21;
    for (const x of [24, 34]) {
      if (blink) L(x - 1.5, 23 + bob, x + 1.5, 23 + bob, 0, 2);
      else { E(x, 23 + bob, 1.6, 2.2, 0, 0); D(x - 0.5, 22 + bob, 1, 1); }
      L(x - 2, 20 + bob, x + 1.5, 19.6 + bob, 0, 2);
    }
    for (const x of [21.5, 36.5]) E(x, 26 + bob, 2, 1.2, 0.55, 0);
    const shout = f % 12 < 7;
    if (shout) { E(29.5, 27.8 + bob, 2.8, 2.6, 0, 0); E(29.5, 29 + bob, 1.6, 1, 0.55, 0); }
    else PL([[27.5, 27 + bob], [29.5, 28 + bob], [31.5, 27 + bob]], 0, 2);
    // 首紐
    PL([[22, 30 + bob], [15, 43 + bob]], 1, 4); PL([[22, 30 + bob], [15, 43 + bob]], 0, 2);
    PL([[37, 30 + bob], [45, 43 + bob]], 1, 4); PL([[37, 30 + bob], [45, 43 + bob]], 0, 2);
    // 木箱と弁当の山
    const stack = (x, y, tone, band) => { R(x, y, 12, 4.4, tone, 1); R(x + 4.8, y, 2.4, 4.4, band, 1); };
    stack(17, 37 + bob, 1, 0.45); stack(31, 37 + bob, 1, 0.1);
    stack(17, 41.2 + bob, 0.55, 1); stack(31, 41.2 + bob, 0.2, 0.9);
    R(11, 45 + bob, 38, 11, (x, y) => (y < 47 + bob ? 0.85 : (y * 1.2 + Math.sin(x * 0.4)) % 3 < 0.6 ? 0.15 : 0.6));
    R(14, 45.5 + bob, 2, 10, 0.2, 1); R(44, 45.5 + bob, 2, 10, 0.2, 1);
    E(30, 50.5 + bob, 5, 4, 1, 2); E(30, 50.5 + bob, 2.2, 2, 0.35, 1);
    for (const x of [13, 46]) E(x, 45 + bob, 3, 2.6, [0.65, 1.1]);
    // 呼び声の線
    if (shout) {
      const d = f % 12 < 3 ? 0 : 2;
      for (const s of [[14, 21, -1, -0.7], [13, 27, -1, 0], [14, 33, -1, 0.6]]) {
        L(s[0] + s[2] * d, s[1] + s[3] * d, s[0] + s[2] * (d + 5), s[1] + s[3] * (d + 5), 0, 3);
      }
    }
    if (f % 24 < 12) spark(62, 8 + up, f % 6 < 3 ? 5 : 3);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(0);
    xf();
    scene(f, f / N, f * TAU / N);
    return flush();
  };
})();
return ekiben_vendor_mono;
},
function(){
const magdeburg_hemispheres_mono = (() => {
  // マグデブルクの半球 1bit 12fps 48コマ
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
    const tug = Math.max(0, Math.sin(ph * 2));
    const sh = tug > 0.6 ? (f % 2 ? 0.8 : -0.8) : 0;
    const pull = tug * 2;
    const cy = 34 + sh;
    for (const s of [-1, 1]) {
      const rx = 35 + s * (13.5 + pull * 0.5), hx = 35 + s * (25 + pull);
      E(rx, cy, 3.6, 4.8, [0.3, 1]); E(rx, cy, 1.4, 2.4, 0, 1);
      for (const d of [-9, 9]) {
        const y1 = d * (tug * 0.25 + (1 - tug) * 0.75) + cy;
        C(rx + s * 3, cy, hx, y1, 1.5, 1.5, (x, y) => (((x * s + y) % 3 + 3) % 3 < 1.1 ? 0.2 : 1), 1);
      }
      C(hx + s * 0.5, cy - 11, hx + s * 0.5, cy + 11, 2.6, 2.6, [0.1, 0.8]);
      R(hx - 2, cy - 4.5, 5, 2, 1, 1); R(hx - 2, cy + 3, 5, 2, 1, 1);
    }
    E(35, cy, 12, 16, (x, y) => {
      const u = (x - 35) / 12, v = (y - cy) / 16;
      const l = 0.7 * Math.sqrt(Math.max(0, 1 - u * u - v * v)) - 0.5 * u - 0.45 * v;
      return 0.08 + clamp((l + 0.2) / 1.1) * 0.9 + (Math.abs(u - 0.7) < 0.1 ? 0.25 : 0);
    });
    R(33.5, cy - 16.5, 3, 33, 0, 0);
    R(31.2, cy - 15.4, 2.2, 31, (x, y) => (y < cy ? 1 : 0.7), 1);
    R(36.6, cy - 15.4, 2.2, 31, (x, y) => (y < cy ? 0.6 : 0.3), 1);
    for (let k = -2; k <= 2; k++) for (const x of [32.3, 37.7]) { D(x, cy + k * 6, 1.8, 0); D(x - 0.3, cy + k * 6 - 0.3, 0.7, 1); }
    E(28, cy - 7, 1.8, 4, 1, 0);
    R(33, cy + 16.5, 4, 6.5, [0.3, 1]); R(31, cy + 23, 8, 3, 0.85);
    const gl = f % 24 < 12 ? f % 12 : -1;
    if (gl >= 0) spark(27 + gl * 1.4, cy + 8 - gl, gl < 3 || gl > 8 ? 3 : 6);
    P([[22, 61], [48, 61], [51, 64], [19, 64]], (x, y) => (y < 62.2 ? 0.8 : 0.25));
    if (tug > 0.2) {
      for (const s of [-1, 1]) {
        const x = 35 + s * (23 + pull);
        L(x - s * 2, 14, x + s * 4, 14, 0, 3);
        PL([[x + s * 1, 11], [x + s * 4.5, 14], [x + s * 1, 17]], 0, 3);
      }
    }
    if (tug > 0.7) {
      for (const d of [-1, 1]) {
        const y = cy + d * 21;
        L(30, y, 28, y + d * 3, 0, 2); L(40, y, 42, y + d * 3, 0, 2);
      }
      spark(35, cy - 23, 4 + (f % 2) * 2);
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
return magdeburg_hemispheres_mono;
},
function(){
const portable_oxygen_cart_mono = (() => {
  // 携帯酸素ボンベの台車 1bit 12fps 48コマ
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
    const sw = Math.sin(ph * 2);
    C(15, 10, 22, 55, 1.8, 1.8, [0.25, 1]);
    C(31, 10, 36, 55, 1.8, 1.8, [0.25, 1]);
    C(15, 10, 31, 10, 2.4, 2.4, [0, 0.45]);
    C(19, 34, 34, 34, 1.3, 1.3, 0.7);
    C(21, 55, 40, 57, 2, 2, [0.1, 0.7]);
    // ボンベ
    const metal = (x) => 0.85 - Math.abs((x - 27) / 14) * 0.9;
    E(30, 25, 9.5, 7, [0.15, 0.85]);
    R(20.5, 25, 19, 31, metal);
    R(21, 33, 18.5, 11, (x) => (x > 36 ? 0.7 : 1), 1);
    E(28, 38.5, 4, 4, 0.2, 1); E(28, 38.5, 2, 2, 1, 1);
    L(33.5, 36.5, 37, 36.5, 0, 2); L(33.5, 39.5, 37, 39.5, 0, 2);
    L(23.5, 26, 23.5, 31, 1, 3); L(23.5, 46.5, 23.5, 53, 1, 3);
    R(20.5, 47.5, 19, 2.6, 0.15, 1);
    R(26.5, 15, 7, 4, [0.3, 1]); R(25, 10.5, 11, 5, [0.2, 0.85]);
    E(39, 14, 5, 5, [0.85, 1.2]);
    for (let k = -2; k <= 2; k++) D(39 + Math.sin(k * 0.8) * 3.6, 14 - Math.cos(k * 0.8) * 3.6, 0.8, 0);
    const a = -0.6 + Math.sin(ph) * 0.8;
    L(39, 14, 39 + Math.sin(a) * 3, 14 - Math.cos(a) * 3, 0, 2); D(39, 14, 1.4, 0);
    for (const x of [18, 40]) {
      E(x, 57, 7, 7, [0, 0.4]);
      E(x, 57, 3.8, 3.8, [0.6, 1.1], 1);
      for (let k = 0; k < 4; k++) {
        const b = k * Math.PI / 2 + Math.PI / 4;
        D(x + Math.cos(b) * 2.3, 57 + Math.sin(b) * 2.3, 1, 0);
      }
      E(x, 57, 1.3, 1.3, 0.3, 1);
    }
    // 管とカニューレ
    const tube = [[32, 16], [41, 26], [45, 40], [52, 45], [58, 40], [56, 31 + sw], [51, 27 + sw]];
    for (let k = 0; k < tube.length - 1; k++) C(tube[k][0], tube[k][1], tube[k + 1][0], tube[k + 1][1], 0.9, 0.9, 0.95, 1);
    C(46, 25 + sw, 57, 25 + sw, 1.5, 1.5, 0.9);
    C(46, 25 + sw, 45, 30 + sw, 1.2, 1, 0.7); C(57, 25 + sw, 59, 31 + sw, 1.2, 1, 0.7);
    R(48, 20 + sw, 2, 5, 1, 1); R(53, 20 + sw, 2, 5, 1, 1);
    for (let k = 0; k < 6; k++) {
      const u = (t * 3 + k / 6) % 1;
      const x = (k % 2 ? 54 : 49) + Math.sin(u * 6 + k) * 2 + (k % 2 ? u * 7 : -u * 4), y = 18 + sw - u * 13;
      if (u < 0.55) spark(x, y, 3);
      else { E(x, y, 1.2, 1.2, 1, 1); D(x + 0.3, y + 0.3, 0.5, 0); }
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
return portable_oxygen_cart_mono;
},
function(){
const knee_joint_mono = (() => {
  // 膝関節 1bit 12fps 48コマ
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

  function hatch(x, y, X, Y) { return (X + Y) % 5 < 2 ? 0.1 : 1; }
  function boneTone(x, y, X, Y) {
    return (X * 7 + Y * 11) % 29 < 2 ? 0 : x > 33 ? 0.72 : x > 29 ? 0.9 : 1;
  }
  function scene(f, t, ph) {
    const bend = (1 - Math.cos(ph)) / 2;
    const a = bend * 0.95;
    const jx = 30, jy = 35;
    const rot = (x, y) => [jx + (x - jx) * Math.cos(a) - (y - jy) * Math.sin(a), jy + (x - jx) * Math.sin(a) + (y - jy) * Math.cos(a)];
    // 大腿骨
    C(27, 10, 29, 25, 6, 5.6, boneTone);
    E(27, 9, 8.5, 4, boneTone);
    E(25, 28, 9, 7, boneTone);
    E(35, 28.5, 8, 6.5, boneTone);
    paint(14, 29, 46, 37, (x, y) => (y > 31.5 - (x - 30) * (x - 30) * 0.02 ? (y > 33.5 ? 0.2 : 0.55) : null));
    // 脛の骨
    xf(a, jx, jy);
    C(20, 46, 21, 59, 2.4, 2.4, boneTone);
    E(21, 60, 3, 2.6, boneTone);
    C(30, 45, 30, 58, 5.4, 4.8, boneTone);
    E(30, 44, 13, 5, boneTone);
    E(30, 59, 7, 3.6, boneTone);
    E(23.5, 40.2, 7.5, 2.4, 0.55);
    E(36.5, 40.2, 7.5, 2.4, 0.3);
    xf();
    // 十字の靱帯
    const c1 = [26, 33], c2 = rot(35, 41), d1 = [34, 33], d2 = rot(25, 41);
    C(d1[0], d1[1], d2[0], d2[1], 1, 1, 0.25, 1);
    C(c1[0], c1[1], c2[0], c2[1], 1, 1, hatch, 1);
    // 内側の靱帯
    const m1 = [19, 26], m2 = rot(19, 48);
    const mx = (m1[0] + m2[0]) / 2 - 2.5 + bend, my = (m1[1] + m2[1]) / 2;
    C(m1[0], m1[1], mx, my, 1.2, 1.4, hatch, 1); C(mx, my, m2[0], m2[1], 1.4, 1.2, hatch, 1);
    // 膝のお皿と腱
    const k = [47 - bend * 2, 29 + bend * 5];
    const low = rot(35, 50);
    C(34, 14, k[0], k[1] - 5, 1, 1.4, hatch, 1);
    C(k[0], k[1] + 5, low[0], low[1], 1.4, 1, hatch, 1);
    E(k[0], k[1], 4.4, 7, [0.55, 1.2]);
    D(k[0] + 1, k[1] + 2, 1, 0); D(k[0] - 1, k[1] - 1, 1, 0);
    // 動きの弧
    for (let n = 0; n < 9; n++) {
      const b = 1.3 - n * 0.09;
      const x = jx + 28 * Math.cos(b), y = jy + 28 * Math.sin(b);
      if (x < 62 && y < 62) D(x, y, n < 4 ? 1.8 : 1.1, 0);
    }
    if (bend > 0.85) spark(55, 33, f % 4 < 2 ? 6 : 4);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g.fill(0);
    xf();
    scene(f, f / N, f * TAU / N);
    return flush();
  };
})();
return knee_joint_mono;
}
]);
