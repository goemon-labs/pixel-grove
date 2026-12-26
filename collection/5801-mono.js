window.pixelBatch("5801-mono",[
function(){
const sand_cat_mono = (() => {
  // 砂漠のスナネコ　1bit 12fps 48コマ
  const K = 2.2707, OX = -1.47, OY = 0.15;
  const S = 156, N = 48, B = 0, W = 1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Int8Array(S * S);
  const M = new Uint8Array(S * S);
  const list = new Int32Array(S * S);
  const BM = [0,32,8,40,2,34,10,42,48,16,56,24,50,18,58,26,12,44,4,36,14,46,6,38,60,28,52,20,62,30,54,22,3,35,11,43,1,33,9,41,51,19,59,27,49,17,57,25,15,47,7,39,13,45,5,37,63,31,55,23,61,29,53,21];
  const DISC = [[], [[1,0],[-1,0],[0,1],[0,-1]], [], []];
  for (let r = 2; r <= 3; r++) for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + (r > 2 ? 1 : 0)) DISC[r].push([x, y]);

  function shade(i, x, y, v) {
    g[i] = v >= 0.9 ? 1 : v <= 0.08 ? 0 : v > (BM[(y & 7) * 8 + (x & 7)] + 0.5) / 64 ? 1 : 0;
  }
  // 図形を塗り、外周に主線を引く。lw=線の太さ(px)、lc=線の色、on=既存の絵の上だけ
  let n = 0;
  // 1行ぶんの区間[a,b]を塗り対象に加える
  function span(y, a, b, on) {
    let x = Math.ceil(a * K + OX - 0.5), e = Math.floor(b * K + OX - 0.5);
    if (x < 1) x = 1;
    if (e > S - 2) e = S - 2;
    for (let i = y * S + x; x <= e; x++, i++) {
      if (M[i] || (on && g[i] < 0)) continue;
      M[i] = 1; list[n++] = i;
    }
  }
  const rowA = v => Math.max(1, Math.ceil(v * K + OY - 0.5));
  const rowB = v => Math.min(S - 2, Math.floor(v * K + OY - 0.5));
  function finish(tone, o) {
    const lw = o.lw === undefined ? 2 : o.lw, lc = o.lc || 0, on = o.on;
    if (lw > 0) {
      const d = DISC[lw];
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (M[i - 1] && M[i + 1] && M[i - S] && M[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let q = 0; q < d.length; q++) {
          const u = x + d[q][0], v = y + d[q][1];
          if (u < 1 || v < 1 || u > S - 2 || v > S - 2) continue;
          const j = v * S + u;
          if (!M[j] && (!on || g[j] >= 0)) g[j] = lc;
        }
      }
    }
    if (typeof tone === "function") {
      for (let k = 0; k < n; k++) {
        const i = list[k], x = i % S, y = (i / S) | 0;
        const v = tone((x + 0.5 - OX) / K, (y + 0.5 - OY) / K, x, y);
        if (v >= 0) shade(i, x, y, v);
        M[i] = 0;
      }
    } else {
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (tone >= 0) shade(i, i % S, (i / S) | 0, tone);
        M[i] = 0;
      }
    }
    n = 0;
  }
  function raster(x0, y0, x1, y1, test, tone, o) {
    o = o || {};
    const ax = Math.max(1, Math.floor(x0 * K + OX) - 1), bx = Math.min(S - 2, Math.ceil(x1 * K + OX) + 1);
    const by = rowB(y1);
    for (let y = rowA(y0); y <= by; y++) {
      const dy = (y + 0.5 - OY) / K;
      for (let x = ax; x <= bx; x++) {
        const i = y * S + x;
        if (o.on && g[i] < 0) continue;
        if (!test((x + 0.5 - OX) / K, dy)) continue;
        M[i] = 1; list[n++] = i;
      }
    }
    finish(tone, o);
  }
  function ell(cx, cy, rx, ry, tone, o) {
    o = o || {};
    const by = rowB(cy + ry);
    for (let y = rowA(cy - ry); y <= by; y++) {
      const b = ((y + 0.5 - OY) / K - cy) / ry, h = rx * Math.sqrt(Math.max(0, 1 - b * b));
      span(y, cx - h, cx + h, o.on);
    }
    finish(tone, o);
  }
  // 左上から光が当たる丸み
  function lit(cx, cy, rx, ry, base, amp) {
    const a = amp === undefined ? 0.7 : amp;
    return (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return Math.max(0.1, Math.min(1, base + (v - 0.35) * a));
    };
  }
  function ball(cx, cy, rx, ry, base, o, amp) { ell(cx, cy, rx, ry, lit(cx, cy, rx, ry, base, amp), o); }
  function poly(p, tone, o) {
    o = o || {};
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const by = rowB(hi), xs = [];
    for (let y = rowA(lo); y <= by; y++) {
      const v = (y + 0.5 - OY) / K;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > v) !== (b[1] > v)) xs.push((b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((c, d) => c - d);
      for (let k = 0; k + 1 < xs.length; k += 2) span(y, xs[k], xs[k + 1], o.on);
    }
    finish(tone, o);
  }
  function rect(x, y, w, h, tone, o) {
    raster(x, y, x + w, y + h, (u, v) => u >= x && u < x + w && v >= y && v < y + h, tone, o);
  }
  function rr(x, y, w, h, r, tone, o) {
    raster(x, y, x + w, y + h, (u, v) => {
      if (u < x || u > x + w || v < y || v > y + h) return false;
      const a = u - Math.max(x + r, Math.min(x + w - r, u)), b = v - Math.max(y + r, Math.min(y + h - r, v));
      return a * a + b * b <= r * r;
    }, tone, o);
  }
  // 折れ線に太さを持たせた面（r0から r1へ細くなる）
  function path(p, r0, r1, tone, o) {
    o = o || {};
    const m = p.length - 1;
    for (let k = 0; k < m; k++) {
      const u = p[k], v = p[k + 1], dx = v[0] - u[0], dy = v[1] - u[1], len = dx * dx + dy * dy || 1;
      const ra = r0 + (r1 - r0) * k / m, rb = r0 + (r1 - r0) * (k + 1) / m, R = Math.max(ra, rb);
      const ax = Math.max(1, Math.floor((Math.min(u[0], v[0]) - R) * K + OX)), bx = Math.min(S - 2, Math.ceil((Math.max(u[0], v[0]) + R) * K + OX));
      const by = rowB(Math.max(u[1], v[1]) + R);
      for (let y = rowA(Math.min(u[1], v[1]) - R); y <= by; y++) {
        const py = (y + 0.5 - OY) / K - u[1];
        for (let x = ax, i = y * S + ax; x <= bx; x++, i++) {
          if (M[i] || (o.on && g[i] < 0)) continue;
          const px = (x + 0.5 - OX) / K - u[0];
          let t = (px * dx + py * dy) / len;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = px - t * dx, ey = py - t * dy, r = ra + (rb - ra) * t;
          if (ex * ex + ey * ey <= r * r) { M[i] = 1; list[n++] = i; }
        }
      }
    }
    finish(tone, o);
  }
  function seg(x0, y0, x1, y1, r0, r1, tone, o) { path([[x0, y0], [x1, y1]], r0, r1, tone, o); }
  function bez(x0, y0, cx, cy, x1, y1, n) {
    const p = [];
    n = n || 10;
    for (let k = 0; k <= n; k++) {
      const t = k / n, u = 1 - t;
      p.push([u * u * x0 + 2 * u * t * cx + t * t * x1, u * u * y0 + 2 * u * t * cy + t * t * y1]);
    }
    return p;
  }
  // 画素幅wの線（主線なし）
  function brush(x, y, c, w) {
    const ax = Math.round(x - w / 2), ay = Math.round(y - w / 2);
    for (let j = ay; j < ay + w; j++) for (let i = ax; i < ax + w; i++) if (i > 0 && j > 0 && i < S - 1 && j < S - 1) g[j * S + i] = c;
  }
  function line(x0, y0, x1, y1, c, w) {
    const ax = x0 * K + OX, ay = y0 * K + OY, bx = x1 * K + OX, by = y1 * K + OY;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let k = 0; k <= n; k++) brush(ax + (bx - ax) * k / n, ay + (by - ay) * k / n, c, w || 1);
  }
  function stroke(p, c, w) { for (let k = 0; k < p.length - 1; k++) line(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], c, w); }
  function curve(x0, y0, cx, cy, x1, y1, c, w) { stroke(bez(x0, y0, cx, cy, x1, y1, 12), c, w); }
  function dot(x, y, c, w) { brush(x * K + OX, y * K + OY, c, w || 2); }
  // 縁取り付きの白い小粒
  function bit(x, y, r) { ell(x, y, r, r, W, { lw: 1 }); }
  function sparkle(x, y, r) {
    const a = r * 0.28;
    poly([[x, y - r], [x + a, y - a], [x + r, y], [x + a, y + a], [x, y + r], [x - a, y + a], [x - r, y], [x - a, y - a]], W, { lw: 1 });
  }

  function scene(t, ph) {
    const dig = t >= 8 && t < 26;
    const scoop = dig ? Math.floor((t - 8) / 3) % 2 : 0;
    const twitch = (t >= 30 && t < 32) || (t >= 35 && t < 37) ? 2 : 0;
    const hy = dig ? 1 + scoop : Math.round(Math.sin(ph * 2) * 0.6);
    const sway = 2 * Math.sin(ph * 2);
    const tail = [[43, 53], [52, 54], [57, 50], [58 + sway, 42]];
    path(tail, 4.2, 3, (x, y) => (y < 45 ? 0 : 0.88));
    line(52, 50, 54, 57, B, 3); line(55, 47, 60, 51, B, 3);
    ball(34, 47, 13, 11, 0.78);
    ball(23, 52, 6.5, 6.5, 0.76); ball(45, 52, 6.5, 6.5, 0.66);
    ell(34, 47, 7, 9, W, { lw: 0 });
    for (const [x, y] of [[31, 44], [34, 46], [37, 44], [32, 49], [36, 49]]) curve(x - 1, y, x, y + 2, x + 1, y, B);
    ell(34, 59, 27, 4.5, (x, y, px, py) => ((px * 7 + py * 13) % 17 === 0 ? B : 0.66 - (y - 59) / 14));
    ell(20, 58, 9, 3, 0.8, { lw: 1 }); ell(49, 58, 10, 3, 0.62, { lw: 1 });
    const lift = scoop ? 3 : 0, lift2 = dig ? 3 - lift : 0;
    for (const [x, l] of [[28, lift], [40, lift2]]) {
      seg(x, 46, x, 55 - l, 3.1, 3.1, 0.88);
      ell(x, 56 - l, 4.2, 2.7, W);
      line(x - 1.4, 56 - l, x - 1.4, 58 - l, B); line(x + 1.4, 56 - l, x + 1.4, 58 - l, B);
      line(x - 3, 50, x, 51, B); line(x + 3, 52, x + 1, 53, B);
    }
    for (const s of [-1, 1]) {
      const tw = s > 0 ? twitch : 0;
      poly([[34 + s * 6, 19 + hy], [34 + s * (27 + tw), 6 + hy + tw], [34 + s * 21, 30 + hy]], 0.82);
      poly([[34 + s * 11, 19 + hy], [34 + s * (23 + tw), 10.5 + hy + tw], [34 + s * 18, 25 + hy]], (x, y) => 0.45 - (y - 18 - hy) / 40, { lw: 1 });
      seg(34 + s * (27 + tw), 6 + hy + tw, 34 + s * (22 + tw), 9 + hy + tw, 1.6, 0.6, B, { lw: 0 });
      for (let k = 0; k < 3; k++) line(34 + s * (13 + k * 2), 19 + hy + k, 34 + s * (18 + k * 2), 15 + hy + k, W);
    }
    poly([[17, 29 + hy], [10, 37 + hy], [23, 38 + hy]], 0.82);
    poly([[51, 29 + hy], [58, 37 + hy], [45, 38 + hy]], 0.7);
    ball(34, 29 + hy, 18, 13, 0.9, undefined, 0.45);
    ell(34, 37 + hy, 9.5, 5.2, W, { lw: 0 });
    for (const s of [-1, 1]) {
      const ex = 34 + s * 9, ey = 29 + hy;
      ell(ex, ey - 1, 5.8, 4, W, { lw: 0 });
      if (t >= 40 && t < 43) curve(ex - 4, ey, ex, ey + 3, ex + 4, ey, B, 2);
      else {
        ell(ex, ey, 4, 4.2, B, { lw: 0 });
        ell(ex, ey + 0.8, 2.8, 2.8, 0.55, { lw: 0 });
        ell(ex, ey, 1.2, 3, B, { lw: 0 });
        ell(ex - 1.3, ey - 1.5, 1.3, 1.3, W, { lw: 0 });
      }
      curve(ex - s * 4, ey - 4, ex, ey - 6, ex + s * 5, ey - 2, B, 2);
      line(ex + s * 3, ey + 4, ex + s * 7, ey + 8, B, 2);
      line(34 + s * 3, 18 + hy, 34 + s * 3.5, 22 + hy, B, 2);
      for (const [a, b] of [[0, -1], [2.5, 2.5]]) line(34 + s * 10, 37 + a + hy, 34 + s * 23, 36 + b + hy, B);
      for (const k of [0, 1, 2]) dot(34 + s * (4 + k * 1.6), 38 + (k % 2) * 1.4 + hy, B, 1);
    }
    line(34, 17 + hy, 34, 23 + hy, B, 2);
    poly([[31, 33.5 + hy], [37, 33.5 + hy], [34, 36.5 + hy]], 0.3, { lw: 1 });
    line(34, 36 + hy, 34, 38.5 + hy, B);
    curve(34, 38.5 + hy, 33, 41 + hy, 30.5, 39.5 + hy, B); curve(34, 38.5 + hy, 35, 41 + hy, 37.5, 39.5 + hy, B);
    if (dig) for (let k = 0; k < 7; k++) {
      const q = ((t + k * 3) % 9) / 9, s = k % 2 ? 1 : -1;
      bit(34 + s * (9 + q * (10 + k)), 56 - Math.sin(q * Math.PI) * (7 + k), k % 3 ? 0.8 : 1.3);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill(-1);
    scene(t, t * Math.PI * 2 / N);
    for (let i = 0; i < S * S; i++) out[i] = g[i] < 0 ? 0 : g[i] ? 0xfffbffff : 0xff1a1010;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sand_cat_mono;
},
function(){
const galton_board_mono = (() => {
  // 玉が降るゴルトン盤　1bit 12fps 48コマ
  const K = 2.1651, OX = 4.54, OY = 6.86;
  const S = 156, N = 48, B = 0, W = 1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Int8Array(S * S);
  const M = new Uint8Array(S * S);
  const list = new Int32Array(S * S);
  const BM = [0,32,8,40,2,34,10,42,48,16,56,24,50,18,58,26,12,44,4,36,14,46,6,38,60,28,52,20,62,30,54,22,3,35,11,43,1,33,9,41,51,19,59,27,49,17,57,25,15,47,7,39,13,45,5,37,63,31,55,23,61,29,53,21];
  const DISC = [[], [[1,0],[-1,0],[0,1],[0,-1]], [], []];
  for (let r = 2; r <= 3; r++) for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + (r > 2 ? 1 : 0)) DISC[r].push([x, y]);

  function shade(i, x, y, v) {
    g[i] = v >= 0.9 ? 1 : v <= 0.08 ? 0 : v > (BM[(y & 7) * 8 + (x & 7)] + 0.5) / 64 ? 1 : 0;
  }
  // 図形を塗り、外周に主線を引く。lw=線の太さ(px)、lc=線の色、on=既存の絵の上だけ
  let n = 0;
  // 1行ぶんの区間[a,b]を塗り対象に加える
  function span(y, a, b, on) {
    let x = Math.ceil(a * K + OX - 0.5), e = Math.floor(b * K + OX - 0.5);
    if (x < 1) x = 1;
    if (e > S - 2) e = S - 2;
    for (let i = y * S + x; x <= e; x++, i++) {
      if (M[i] || (on && g[i] < 0)) continue;
      M[i] = 1; list[n++] = i;
    }
  }
  const rowA = v => Math.max(1, Math.ceil(v * K + OY - 0.5));
  const rowB = v => Math.min(S - 2, Math.floor(v * K + OY - 0.5));
  function finish(tone, o) {
    const lw = o.lw === undefined ? 2 : o.lw, lc = o.lc || 0, on = o.on;
    if (lw > 0) {
      const d = DISC[lw];
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (M[i - 1] && M[i + 1] && M[i - S] && M[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let q = 0; q < d.length; q++) {
          const u = x + d[q][0], v = y + d[q][1];
          if (u < 1 || v < 1 || u > S - 2 || v > S - 2) continue;
          const j = v * S + u;
          if (!M[j] && (!on || g[j] >= 0)) g[j] = lc;
        }
      }
    }
    if (typeof tone === "function") {
      for (let k = 0; k < n; k++) {
        const i = list[k], x = i % S, y = (i / S) | 0;
        const v = tone((x + 0.5 - OX) / K, (y + 0.5 - OY) / K, x, y);
        if (v >= 0) shade(i, x, y, v);
        M[i] = 0;
      }
    } else {
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (tone >= 0) shade(i, i % S, (i / S) | 0, tone);
        M[i] = 0;
      }
    }
    n = 0;
  }
  function raster(x0, y0, x1, y1, test, tone, o) {
    o = o || {};
    const ax = Math.max(1, Math.floor(x0 * K + OX) - 1), bx = Math.min(S - 2, Math.ceil(x1 * K + OX) + 1);
    const by = rowB(y1);
    for (let y = rowA(y0); y <= by; y++) {
      const dy = (y + 0.5 - OY) / K;
      for (let x = ax; x <= bx; x++) {
        const i = y * S + x;
        if (o.on && g[i] < 0) continue;
        if (!test((x + 0.5 - OX) / K, dy)) continue;
        M[i] = 1; list[n++] = i;
      }
    }
    finish(tone, o);
  }
  function ell(cx, cy, rx, ry, tone, o) {
    o = o || {};
    const by = rowB(cy + ry);
    for (let y = rowA(cy - ry); y <= by; y++) {
      const b = ((y + 0.5 - OY) / K - cy) / ry, h = rx * Math.sqrt(Math.max(0, 1 - b * b));
      span(y, cx - h, cx + h, o.on);
    }
    finish(tone, o);
  }
  // 左上から光が当たる丸み
  function lit(cx, cy, rx, ry, base, amp) {
    const a = amp === undefined ? 0.7 : amp;
    return (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return Math.max(0.1, Math.min(1, base + (v - 0.35) * a));
    };
  }
  function ball(cx, cy, rx, ry, base, o, amp) { ell(cx, cy, rx, ry, lit(cx, cy, rx, ry, base, amp), o); }
  function poly(p, tone, o) {
    o = o || {};
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const by = rowB(hi), xs = [];
    for (let y = rowA(lo); y <= by; y++) {
      const v = (y + 0.5 - OY) / K;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > v) !== (b[1] > v)) xs.push((b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((c, d) => c - d);
      for (let k = 0; k + 1 < xs.length; k += 2) span(y, xs[k], xs[k + 1], o.on);
    }
    finish(tone, o);
  }
  function rect(x, y, w, h, tone, o) {
    raster(x, y, x + w, y + h, (u, v) => u >= x && u < x + w && v >= y && v < y + h, tone, o);
  }
  function rr(x, y, w, h, r, tone, o) {
    raster(x, y, x + w, y + h, (u, v) => {
      if (u < x || u > x + w || v < y || v > y + h) return false;
      const a = u - Math.max(x + r, Math.min(x + w - r, u)), b = v - Math.max(y + r, Math.min(y + h - r, v));
      return a * a + b * b <= r * r;
    }, tone, o);
  }
  // 折れ線に太さを持たせた面（r0から r1へ細くなる）
  function path(p, r0, r1, tone, o) {
    o = o || {};
    const m = p.length - 1;
    for (let k = 0; k < m; k++) {
      const u = p[k], v = p[k + 1], dx = v[0] - u[0], dy = v[1] - u[1], len = dx * dx + dy * dy || 1;
      const ra = r0 + (r1 - r0) * k / m, rb = r0 + (r1 - r0) * (k + 1) / m, R = Math.max(ra, rb);
      const ax = Math.max(1, Math.floor((Math.min(u[0], v[0]) - R) * K + OX)), bx = Math.min(S - 2, Math.ceil((Math.max(u[0], v[0]) + R) * K + OX));
      const by = rowB(Math.max(u[1], v[1]) + R);
      for (let y = rowA(Math.min(u[1], v[1]) - R); y <= by; y++) {
        const py = (y + 0.5 - OY) / K - u[1];
        for (let x = ax, i = y * S + ax; x <= bx; x++, i++) {
          if (M[i] || (o.on && g[i] < 0)) continue;
          const px = (x + 0.5 - OX) / K - u[0];
          let t = (px * dx + py * dy) / len;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = px - t * dx, ey = py - t * dy, r = ra + (rb - ra) * t;
          if (ex * ex + ey * ey <= r * r) { M[i] = 1; list[n++] = i; }
        }
      }
    }
    finish(tone, o);
  }
  function seg(x0, y0, x1, y1, r0, r1, tone, o) { path([[x0, y0], [x1, y1]], r0, r1, tone, o); }
  function bez(x0, y0, cx, cy, x1, y1, n) {
    const p = [];
    n = n || 10;
    for (let k = 0; k <= n; k++) {
      const t = k / n, u = 1 - t;
      p.push([u * u * x0 + 2 * u * t * cx + t * t * x1, u * u * y0 + 2 * u * t * cy + t * t * y1]);
    }
    return p;
  }
  // 画素幅wの線（主線なし）
  function brush(x, y, c, w) {
    const ax = Math.round(x - w / 2), ay = Math.round(y - w / 2);
    for (let j = ay; j < ay + w; j++) for (let i = ax; i < ax + w; i++) if (i > 0 && j > 0 && i < S - 1 && j < S - 1) g[j * S + i] = c;
  }
  function line(x0, y0, x1, y1, c, w) {
    const ax = x0 * K + OX, ay = y0 * K + OY, bx = x1 * K + OX, by = y1 * K + OY;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let k = 0; k <= n; k++) brush(ax + (bx - ax) * k / n, ay + (by - ay) * k / n, c, w || 1);
  }
  function stroke(p, c, w) { for (let k = 0; k < p.length - 1; k++) line(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], c, w); }
  function curve(x0, y0, cx, cy, x1, y1, c, w) { stroke(bez(x0, y0, cx, cy, x1, y1, 12), c, w); }
  function dot(x, y, c, w) { brush(x * K + OX, y * K + OY, c, w || 2); }
  // 縁取り付きの白い小粒
  function bit(x, y, r) { ell(x, y, r, r, W, { lw: 1 }); }
  function sparkle(x, y, r) {
    const a = r * 0.28;
    poly([[x, y - r], [x + a, y - a], [x + r, y], [x + a, y + a], [x, y + r], [x - a, y + a], [x - r, y], [x - a, y - a]], W, { lw: 1 });
  }

  // 動かない盤面・釘・仕切りは最初に一度だけ描いて使い回す
  function board() {
    rr(10, 6, 48, 55, 2, (x, y, px) => ((px + Math.floor(y * 1.3)) % 9 === 0 ? 0 : x < 34 ? 0.45 : 0.25));
    poly([[13, 2], [55, 2], [58, 6], [10, 6]], 0.75);
    rect(13, 9, 42, 49, (x, y) => (y < 11 || x < 15 ? 0.6 : 1));
    poly([[15, 9], [31, 9], [32, 15], [30, 15]], 0.55);
    poly([[53, 9], [37, 9], [36, 15], [38, 15]], 0.4);
    for (let row = 0; row < 5; row++) for (let k = 0; k <= row + 1; k++) {
      const x = 34 + (k - (row + 1) / 2) * 6, y = 19 + row * 5;
      ell(x, y, 1.1, 1.1, B, { lw: 0 }); dot(x - 0.4, y - 0.4, W, 1);
    }
    for (let k = 0; k <= 7; k++) rect(13 + k * 6 - 0.3, 43, 0.9, 15, B, { lw: 0 });
  }
  g.fill(-1);
  board();
  const base = g.slice();

  function ballAt(x, y, i, r) {
    const c = i % 3;
    ell(x, y, r, r, c === 0 ? W : c === 1 ? 0.45 : B, { lw: 1 });
    if (c) dot(x - r * 0.35, y - r * 0.35, W, 1); else dot(x + r * 0.35, y + r * 0.35, B, 1);
  }

  function scene(t) {
    const stock = 9 - Math.floor(t / 6);
    for (let i = 0; i < stock; i++) ballAt(29 + (i % 5) * 2.6, 11 + Math.floor(i / 5) * 2.4, i, 1.4);
    const paths = [[1, -1, 1, -1, -1], [-1, 1, 1, -1, 1], [1, 1, -1, 1, -1], [-1, -1, 1, 1, -1], [1, -1, -1, 1, 1], [-1, 1, -1, -1, -1]];
    const heights = [2, 4, 7, 10, 7, 4, 2];
    const level = t < 40 ? 0.55 + 0.45 * t / 40 : 1 - 0.45 * (t - 40) / 8;
    heights.forEach((h, k) => {
      const x = 16 + k * 6, n = Math.max(1, Math.round(h * level * 0.7));
      for (let j = 0; j < n; j++) {
        ballAt(x + 0.9, 56.4 - j * 2.1, k + j, 1.35);
        ballAt(x + 3.1, 56.4 - j * 2.1 + (j ? 0.6 : 0), k + j + 1, 1.35);
      }
    });
    paths.forEach((p, i) => {
      const q = ((t + i * 8) % 48) / 24;
      if (q >= 1) return;
      const s = q * 6, step = Math.min(5, Math.floor(s)), f = s - step;
      let x = 34;
      for (let k = 0; k < step; k++) x += p[k] * 3;
      const nx = step < 5 ? x + p[step] * 3 * f : x;
      const y = 14 + step * 5 + f * 5 - Math.sin(f * Math.PI) * 2;
      ballAt(nx, y, i, 2.1);
    });
    rr(8, 58, 52, 5.5, 1.5, (x, y) => (y < 60 ? 0.8 : 0.3));
    for (const x of [11, 55]) { ell(x, 8, 1, 1, W, { lw: 1 }); }
    if (t % 24 < 6) sparkle(16, 6, 3);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.set(base);
    scene(t);
    for (let i = 0; i < S * S; i++) out[i] = g[i] < 0 ? 0 : g[i] ? 0xfffbffff : 0xff1a1010;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return galton_board_mono;
},
function(){
const life_jacket_mono = (() => {
  // 橙の救命胴衣　1bit 12fps 48コマ
  const K = 2.2167, OX = 2, OY = 2.79;
  const S = 156, N = 48, B = 0, W = 1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Int8Array(S * S);
  const M = new Uint8Array(S * S);
  const list = new Int32Array(S * S);
  const BM = [0,32,8,40,2,34,10,42,48,16,56,24,50,18,58,26,12,44,4,36,14,46,6,38,60,28,52,20,62,30,54,22,3,35,11,43,1,33,9,41,51,19,59,27,49,17,57,25,15,47,7,39,13,45,5,37,63,31,55,23,61,29,53,21];
  const DISC = [[], [[1,0],[-1,0],[0,1],[0,-1]], [], []];
  for (let r = 2; r <= 3; r++) for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + (r > 2 ? 1 : 0)) DISC[r].push([x, y]);

  function shade(i, x, y, v) {
    g[i] = v >= 0.9 ? 1 : v <= 0.08 ? 0 : v > (BM[(y & 7) * 8 + (x & 7)] + 0.5) / 64 ? 1 : 0;
  }
  // 図形を塗り、外周に主線を引く。lw=線の太さ(px)、lc=線の色、on=既存の絵の上だけ
  let n = 0;
  // 1行ぶんの区間[a,b]を塗り対象に加える
  function span(y, a, b, on) {
    let x = Math.ceil(a * K + OX - 0.5), e = Math.floor(b * K + OX - 0.5);
    if (x < 1) x = 1;
    if (e > S - 2) e = S - 2;
    for (let i = y * S + x; x <= e; x++, i++) {
      if (M[i] || (on && g[i] < 0)) continue;
      M[i] = 1; list[n++] = i;
    }
  }
  const rowA = v => Math.max(1, Math.ceil(v * K + OY - 0.5));
  const rowB = v => Math.min(S - 2, Math.floor(v * K + OY - 0.5));
  function finish(tone, o) {
    const lw = o.lw === undefined ? 2 : o.lw, lc = o.lc || 0, on = o.on;
    if (lw > 0) {
      const d = DISC[lw];
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (M[i - 1] && M[i + 1] && M[i - S] && M[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let q = 0; q < d.length; q++) {
          const u = x + d[q][0], v = y + d[q][1];
          if (u < 1 || v < 1 || u > S - 2 || v > S - 2) continue;
          const j = v * S + u;
          if (!M[j] && (!on || g[j] >= 0)) g[j] = lc;
        }
      }
    }
    if (typeof tone === "function") {
      for (let k = 0; k < n; k++) {
        const i = list[k], x = i % S, y = (i / S) | 0;
        const v = tone((x + 0.5 - OX) / K, (y + 0.5 - OY) / K, x, y);
        if (v >= 0) shade(i, x, y, v);
        M[i] = 0;
      }
    } else {
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (tone >= 0) shade(i, i % S, (i / S) | 0, tone);
        M[i] = 0;
      }
    }
    n = 0;
  }
  function raster(x0, y0, x1, y1, test, tone, o) {
    o = o || {};
    const ax = Math.max(1, Math.floor(x0 * K + OX) - 1), bx = Math.min(S - 2, Math.ceil(x1 * K + OX) + 1);
    const by = rowB(y1);
    for (let y = rowA(y0); y <= by; y++) {
      const dy = (y + 0.5 - OY) / K;
      for (let x = ax; x <= bx; x++) {
        const i = y * S + x;
        if (o.on && g[i] < 0) continue;
        if (!test((x + 0.5 - OX) / K, dy)) continue;
        M[i] = 1; list[n++] = i;
      }
    }
    finish(tone, o);
  }
  function ell(cx, cy, rx, ry, tone, o) {
    o = o || {};
    const by = rowB(cy + ry);
    for (let y = rowA(cy - ry); y <= by; y++) {
      const b = ((y + 0.5 - OY) / K - cy) / ry, h = rx * Math.sqrt(Math.max(0, 1 - b * b));
      span(y, cx - h, cx + h, o.on);
    }
    finish(tone, o);
  }
  // 左上から光が当たる丸み
  function lit(cx, cy, rx, ry, base, amp) {
    const a = amp === undefined ? 0.7 : amp;
    return (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return Math.max(0.1, Math.min(1, base + (v - 0.35) * a));
    };
  }
  function ball(cx, cy, rx, ry, base, o, amp) { ell(cx, cy, rx, ry, lit(cx, cy, rx, ry, base, amp), o); }
  function poly(p, tone, o) {
    o = o || {};
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const by = rowB(hi), xs = [];
    for (let y = rowA(lo); y <= by; y++) {
      const v = (y + 0.5 - OY) / K;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > v) !== (b[1] > v)) xs.push((b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((c, d) => c - d);
      for (let k = 0; k + 1 < xs.length; k += 2) span(y, xs[k], xs[k + 1], o.on);
    }
    finish(tone, o);
  }
  function rect(x, y, w, h, tone, o) {
    raster(x, y, x + w, y + h, (u, v) => u >= x && u < x + w && v >= y && v < y + h, tone, o);
  }
  function rr(x, y, w, h, r, tone, o) {
    raster(x, y, x + w, y + h, (u, v) => {
      if (u < x || u > x + w || v < y || v > y + h) return false;
      const a = u - Math.max(x + r, Math.min(x + w - r, u)), b = v - Math.max(y + r, Math.min(y + h - r, v));
      return a * a + b * b <= r * r;
    }, tone, o);
  }
  // 折れ線に太さを持たせた面（r0から r1へ細くなる）
  function path(p, r0, r1, tone, o) {
    o = o || {};
    const m = p.length - 1;
    for (let k = 0; k < m; k++) {
      const u = p[k], v = p[k + 1], dx = v[0] - u[0], dy = v[1] - u[1], len = dx * dx + dy * dy || 1;
      const ra = r0 + (r1 - r0) * k / m, rb = r0 + (r1 - r0) * (k + 1) / m, R = Math.max(ra, rb);
      const ax = Math.max(1, Math.floor((Math.min(u[0], v[0]) - R) * K + OX)), bx = Math.min(S - 2, Math.ceil((Math.max(u[0], v[0]) + R) * K + OX));
      const by = rowB(Math.max(u[1], v[1]) + R);
      for (let y = rowA(Math.min(u[1], v[1]) - R); y <= by; y++) {
        const py = (y + 0.5 - OY) / K - u[1];
        for (let x = ax, i = y * S + ax; x <= bx; x++, i++) {
          if (M[i] || (o.on && g[i] < 0)) continue;
          const px = (x + 0.5 - OX) / K - u[0];
          let t = (px * dx + py * dy) / len;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = px - t * dx, ey = py - t * dy, r = ra + (rb - ra) * t;
          if (ex * ex + ey * ey <= r * r) { M[i] = 1; list[n++] = i; }
        }
      }
    }
    finish(tone, o);
  }
  function seg(x0, y0, x1, y1, r0, r1, tone, o) { path([[x0, y0], [x1, y1]], r0, r1, tone, o); }
  function bez(x0, y0, cx, cy, x1, y1, n) {
    const p = [];
    n = n || 10;
    for (let k = 0; k <= n; k++) {
      const t = k / n, u = 1 - t;
      p.push([u * u * x0 + 2 * u * t * cx + t * t * x1, u * u * y0 + 2 * u * t * cy + t * t * y1]);
    }
    return p;
  }
  // 画素幅wの線（主線なし）
  function brush(x, y, c, w) {
    const ax = Math.round(x - w / 2), ay = Math.round(y - w / 2);
    for (let j = ay; j < ay + w; j++) for (let i = ax; i < ax + w; i++) if (i > 0 && j > 0 && i < S - 1 && j < S - 1) g[j * S + i] = c;
  }
  function line(x0, y0, x1, y1, c, w) {
    const ax = x0 * K + OX, ay = y0 * K + OY, bx = x1 * K + OX, by = y1 * K + OY;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let k = 0; k <= n; k++) brush(ax + (bx - ax) * k / n, ay + (by - ay) * k / n, c, w || 1);
  }
  function stroke(p, c, w) { for (let k = 0; k < p.length - 1; k++) line(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], c, w); }
  function curve(x0, y0, cx, cy, x1, y1, c, w) { stroke(bez(x0, y0, cx, cy, x1, y1, 12), c, w); }
  function dot(x, y, c, w) { brush(x * K + OX, y * K + OY, c, w || 2); }
  // 縁取り付きの白い小粒
  function bit(x, y, r) { ell(x, y, r, r, W, { lw: 1 }); }
  function sparkle(x, y, r) {
    const a = r * 0.28;
    poly([[x, y - r], [x + a, y - a], [x + r, y], [x + a, y + a], [x, y + r], [x - a, y + a], [x - r, y], [x - a, y - a]], W, { lw: 1 });
  }

  function scene(t, ph) {
    const by = 2 * Math.sin(ph * 2);
    const body = [[18, 8], [27, 7], [29, 17], [34, 23], [39, 17], [41, 7], [50, 8], [52, 22], [57, 31], [55, 55], [49, 58], [36, 57], [34, 31], [32, 57], [19, 58], [13, 55], [11, 31], [16, 22]].map(p => [p[0], p[1] + by]);
    poly([[27, 8 + by], [30, 18 + by], [34, 23 + by], [38, 18 + by], [41, 8 + by], [39, 6 + by], [34, 12 + by], [29, 6 + by]], 0.25);
    poly(body, (x, y) => {
      const u = x < 34 ? (x - 11) / 22 : (x - 36) / 21;
      return 0.96 - Math.pow(Math.abs(u - 0.38), 1.6) * 1.1 - (y - by > 50 ? 0.15 : 0);
    });
    line(34, 24 + by, 34, 56 + by, B, 2);
    for (const x of [13, 37]) for (const y of [32, 44]) { curve(x, y + by, x + 9, y + 2 + by, x + 18, y + by, B, 2); curve(x + 1, y + 2 + by, x + 9, y + 4 + by, x + 17, y + 2 + by, W); }
    for (const x of [23, 45]) line(x, 35 + by, x, 55 + by, B);
    const flash = Math.floor(t / 3) % 16;
    for (const x of [17, 42]) {
      rect(x, 19 + by, 10, 5.5, (u, v, px, py) => ((px + py) % 4 === 0 ? 0.3 : 0.85));
      const s = x + flash - 1;
      if (flash < 11) poly([[s, 19 + by], [s + 2, 19 + by], [s - 1, 24.5 + by], [s - 3, 24.5 + by]].map(p => [Math.max(x, Math.min(x + 10, p[0])), p[1]]), W, { lw: 0 });
    }
    for (const y of [37, 49]) {
      rect(12, y + by, 45, 4, B);
      line(13, y + 1 + by, 28, y + 1 + by, W);
      line(40, y + 1 + by, 55, y + 1 + by, W);
      rr(29.5, y - 1.5 + by, 10, 7, 1.5, 0.85);
      rect(33.5, y + by, 2, 4, B, { lw: 0 });
      line(30.5, y - 0.5 + by, 38, y - 0.5 + by, W);
    }
    const sw = 1.5 * Math.sin(ph * 2 - 1);
    curve(42, 15 + by, 53 + sw, 21 + by, 48 + sw, 28 + by, B, 2);
    ball(48 + sw, 31.5 + by, 3.8, 3.8, 0.75);
    rr(48 + sw, 26.5 + by, 6, 3.6, 1, 0.9);
    ell(47.5 + sw, 32 + by, 1.1, 1.1, B, { lw: 0 });
    const sea = [];
    for (let x = 4; x <= 64; x += 2) sea.push([x, 55 + 1.8 * Math.sin(x * 0.33 + ph * 3)]);
    for (let x = 60; x >= 8; x -= 4) sea.push([x, 63.5 - Math.pow(Math.abs(x - 34) / 30, 4) * 4]);
    poly(sea, (x, y) => {
      const top = 55 + 1.8 * Math.sin(x * 0.33 + ph * 3);
      return y - top < 1.4 ? W : 0.72 - (y - top) / 12;
    });
    for (let k = 0; k < 4; k++) {
      const x = 9 + ((k * 15 + t) % 48);
      curve(x, 59.5 + (k % 2) * 2, x + 2, 58 + (k % 2) * 2, x + 4, 59.5 + (k % 2) * 2, W);
    }
    if (t % 16 < 8) sparkle(20, 13 + by, t % 16 < 4 ? 3.5 : 2.2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill(-1);
    scene(t, t * Math.PI * 2 / N);
    for (let i = 0; i < S * S; i++) out[i] = g[i] < 0 ? 0 : g[i] ? 0xfffbffff : 0xff1a1010;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return life_jacket_mono;
},
function(){
const toast_rack_mono = (() => {
  // 銀のトーストスタンド　1bit 12fps 48コマ
  const K = 2.2988, OX = 0, OY = -3.28;
  const S = 156, N = 48, B = 0, W = 1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Int8Array(S * S);
  const M = new Uint8Array(S * S);
  const list = new Int32Array(S * S);
  const BM = [0,32,8,40,2,34,10,42,48,16,56,24,50,18,58,26,12,44,4,36,14,46,6,38,60,28,52,20,62,30,54,22,3,35,11,43,1,33,9,41,51,19,59,27,49,17,57,25,15,47,7,39,13,45,5,37,63,31,55,23,61,29,53,21];
  const DISC = [[], [[1,0],[-1,0],[0,1],[0,-1]], [], []];
  for (let r = 2; r <= 3; r++) for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + (r > 2 ? 1 : 0)) DISC[r].push([x, y]);

  function shade(i, x, y, v) {
    g[i] = v >= 0.9 ? 1 : v <= 0.08 ? 0 : v > (BM[(y & 7) * 8 + (x & 7)] + 0.5) / 64 ? 1 : 0;
  }
  // 図形を塗り、外周に主線を引く。lw=線の太さ(px)、lc=線の色、on=既存の絵の上だけ
  let n = 0;
  // 1行ぶんの区間[a,b]を塗り対象に加える
  function span(y, a, b, on) {
    let x = Math.ceil(a * K + OX - 0.5), e = Math.floor(b * K + OX - 0.5);
    if (x < 1) x = 1;
    if (e > S - 2) e = S - 2;
    for (let i = y * S + x; x <= e; x++, i++) {
      if (M[i] || (on && g[i] < 0)) continue;
      M[i] = 1; list[n++] = i;
    }
  }
  const rowA = v => Math.max(1, Math.ceil(v * K + OY - 0.5));
  const rowB = v => Math.min(S - 2, Math.floor(v * K + OY - 0.5));
  function finish(tone, o) {
    const lw = o.lw === undefined ? 2 : o.lw, lc = o.lc || 0, on = o.on;
    if (lw > 0) {
      const d = DISC[lw];
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (M[i - 1] && M[i + 1] && M[i - S] && M[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let q = 0; q < d.length; q++) {
          const u = x + d[q][0], v = y + d[q][1];
          if (u < 1 || v < 1 || u > S - 2 || v > S - 2) continue;
          const j = v * S + u;
          if (!M[j] && (!on || g[j] >= 0)) g[j] = lc;
        }
      }
    }
    if (typeof tone === "function") {
      for (let k = 0; k < n; k++) {
        const i = list[k], x = i % S, y = (i / S) | 0;
        const v = tone((x + 0.5 - OX) / K, (y + 0.5 - OY) / K, x, y);
        if (v >= 0) shade(i, x, y, v);
        M[i] = 0;
      }
    } else {
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (tone >= 0) shade(i, i % S, (i / S) | 0, tone);
        M[i] = 0;
      }
    }
    n = 0;
  }
  function raster(x0, y0, x1, y1, test, tone, o) {
    o = o || {};
    const ax = Math.max(1, Math.floor(x0 * K + OX) - 1), bx = Math.min(S - 2, Math.ceil(x1 * K + OX) + 1);
    const by = rowB(y1);
    for (let y = rowA(y0); y <= by; y++) {
      const dy = (y + 0.5 - OY) / K;
      for (let x = ax; x <= bx; x++) {
        const i = y * S + x;
        if (o.on && g[i] < 0) continue;
        if (!test((x + 0.5 - OX) / K, dy)) continue;
        M[i] = 1; list[n++] = i;
      }
    }
    finish(tone, o);
  }
  function ell(cx, cy, rx, ry, tone, o) {
    o = o || {};
    const by = rowB(cy + ry);
    for (let y = rowA(cy - ry); y <= by; y++) {
      const b = ((y + 0.5 - OY) / K - cy) / ry, h = rx * Math.sqrt(Math.max(0, 1 - b * b));
      span(y, cx - h, cx + h, o.on);
    }
    finish(tone, o);
  }
  // 左上から光が当たる丸み
  function lit(cx, cy, rx, ry, base, amp) {
    const a = amp === undefined ? 0.7 : amp;
    return (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return Math.max(0.1, Math.min(1, base + (v - 0.35) * a));
    };
  }
  function ball(cx, cy, rx, ry, base, o, amp) { ell(cx, cy, rx, ry, lit(cx, cy, rx, ry, base, amp), o); }
  function poly(p, tone, o) {
    o = o || {};
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const by = rowB(hi), xs = [];
    for (let y = rowA(lo); y <= by; y++) {
      const v = (y + 0.5 - OY) / K;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > v) !== (b[1] > v)) xs.push((b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((c, d) => c - d);
      for (let k = 0; k + 1 < xs.length; k += 2) span(y, xs[k], xs[k + 1], o.on);
    }
    finish(tone, o);
  }
  function rect(x, y, w, h, tone, o) {
    raster(x, y, x + w, y + h, (u, v) => u >= x && u < x + w && v >= y && v < y + h, tone, o);
  }
  function rr(x, y, w, h, r, tone, o) {
    raster(x, y, x + w, y + h, (u, v) => {
      if (u < x || u > x + w || v < y || v > y + h) return false;
      const a = u - Math.max(x + r, Math.min(x + w - r, u)), b = v - Math.max(y + r, Math.min(y + h - r, v));
      return a * a + b * b <= r * r;
    }, tone, o);
  }
  // 折れ線に太さを持たせた面（r0から r1へ細くなる）
  function path(p, r0, r1, tone, o) {
    o = o || {};
    const m = p.length - 1;
    for (let k = 0; k < m; k++) {
      const u = p[k], v = p[k + 1], dx = v[0] - u[0], dy = v[1] - u[1], len = dx * dx + dy * dy || 1;
      const ra = r0 + (r1 - r0) * k / m, rb = r0 + (r1 - r0) * (k + 1) / m, R = Math.max(ra, rb);
      const ax = Math.max(1, Math.floor((Math.min(u[0], v[0]) - R) * K + OX)), bx = Math.min(S - 2, Math.ceil((Math.max(u[0], v[0]) + R) * K + OX));
      const by = rowB(Math.max(u[1], v[1]) + R);
      for (let y = rowA(Math.min(u[1], v[1]) - R); y <= by; y++) {
        const py = (y + 0.5 - OY) / K - u[1];
        for (let x = ax, i = y * S + ax; x <= bx; x++, i++) {
          if (M[i] || (o.on && g[i] < 0)) continue;
          const px = (x + 0.5 - OX) / K - u[0];
          let t = (px * dx + py * dy) / len;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = px - t * dx, ey = py - t * dy, r = ra + (rb - ra) * t;
          if (ex * ex + ey * ey <= r * r) { M[i] = 1; list[n++] = i; }
        }
      }
    }
    finish(tone, o);
  }
  function seg(x0, y0, x1, y1, r0, r1, tone, o) { path([[x0, y0], [x1, y1]], r0, r1, tone, o); }
  function bez(x0, y0, cx, cy, x1, y1, n) {
    const p = [];
    n = n || 10;
    for (let k = 0; k <= n; k++) {
      const t = k / n, u = 1 - t;
      p.push([u * u * x0 + 2 * u * t * cx + t * t * x1, u * u * y0 + 2 * u * t * cy + t * t * y1]);
    }
    return p;
  }
  // 画素幅wの線（主線なし）
  function brush(x, y, c, w) {
    const ax = Math.round(x - w / 2), ay = Math.round(y - w / 2);
    for (let j = ay; j < ay + w; j++) for (let i = ax; i < ax + w; i++) if (i > 0 && j > 0 && i < S - 1 && j < S - 1) g[j * S + i] = c;
  }
  function line(x0, y0, x1, y1, c, w) {
    const ax = x0 * K + OX, ay = y0 * K + OY, bx = x1 * K + OX, by = y1 * K + OY;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let k = 0; k <= n; k++) brush(ax + (bx - ax) * k / n, ay + (by - ay) * k / n, c, w || 1);
  }
  function stroke(p, c, w) { for (let k = 0; k < p.length - 1; k++) line(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], c, w); }
  function curve(x0, y0, cx, cy, x1, y1, c, w) { stroke(bez(x0, y0, cx, cy, x1, y1, 12), c, w); }
  function dot(x, y, c, w) { brush(x * K + OX, y * K + OY, c, w || 2); }
  // 縁取り付きの白い小粒
  function bit(x, y, r) { ell(x, y, r, r, W, { lw: 1 }); }
  function sparkle(x, y, r) {
    const a = r * 0.28;
    poly([[x, y - r], [x + a, y - a], [x + r, y], [x + a, y + a], [x, y + r], [x - a, y + a], [x - r, y], [x - a, y - a]], W, { lw: 1 });
  }

  function scene(t, ph) {
    let hop = 0;
    if (t < 8) hop = 8 * Math.sin(Math.PI * (0.5 + t / 16));
    else if (t < 11) hop = t === 9 ? 2 : 0;
    else if (t >= 36) hop = 8 * Math.sin(Math.PI * 0.5 * (t - 36) / 12);
    ell(34, 58, 29, 5, (x, y, px) => (Math.abs((y - 58) * 3 + Math.sin(x * 0.4)) % 4 < 0.7 ? 0 : 0.35 + (34 - x) / 120));
    const arch = x => {
      const p = bez(x, 52, x - 1, 36, x + 3, 36, 8).concat(bez(x + 3, 36, x + 7, 36, x + 6, 52, 8));
      path(p, 0.9, 0.9, W, { lw: 1 });
    };
    for (let i = 0; i < 4; i++) {
      const x = 11 + i * 11, y = 22 + (i % 2) * 2 - (i === 2 ? hop : 0);
      poly([[x + 2, y + 6], [x, y + 4], [x + 1, y + 1], [x + 5, y - 1], [x + 12, y], [x + 16, y + 3], [x + 15, y + 6], [x + 13, y + 7], [x + 9, y + 29], [x - 2, y + 27]], 0.3);
      poly([[x + 3, y + 6], [x + 2, y + 4], [x + 3, y + 2], [x + 6, y + 1], [x + 11, y + 2], [x + 13.5, y + 4], [x + 11.5, y + 7], [x + 7.5, y + 27], [x, y + 25.5]], (u, v) => 1 - Math.max(0, v - y - 12) / 40 - (u - x > 9 ? 0.15 : 0), { lw: 1 });
      for (const [a, b] of [[6, 6], [9, 10], [4, 14], [7, 18], [3, 22], [9, 4], [5, 11]]) curve(x + a - 0.8, y + b, x + a, y + b + 1.2, x + a + 1.2, y + b - 0.2, B);
    }
    for (let i = 0; i < 4; i++) arch(9 + i * 15);
    rr(8, 51, 53, 4.5, 2, (x, y) => (y < 52.6 ? 1 : 0.55));
    for (const x of [11, 34, 57]) ball(x, 57, 2.6, 2.6, 0.7);
    for (let k = 0; k < 3; k++) {
      const q = ((t + k * 16) % 48) / 48, x = 20 + k * 14, y = 20 - q * 12;
      const len = 7 - q * 4, p = [];
      for (let j = 0; j <= 5; j++) { const v = y + j * len / 5; p.push([x + 2 * Math.sin(v * 0.7 + ph * 2), v]); }
      path(p, 0.9, 0.9, W, { lw: 1 });
    }
    if (t >= 9 && t < 14) { sparkle(26, 21, 3.5); sparkle(48, 19, 2.5); }
    if (t % 24 < 6) sparkle(13, 52, 2.5);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill(-1);
    scene(t, t * Math.PI * 2 / N);
    for (let i = 0; i < S * S; i++) out[i] = g[i] < 0 ? 0 : g[i] ? 0xfffbffff : 0xff1a1010;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toast_rack_mono;
},
function(){
const bubble_ward_mono = (() => {
  // 虹色の泡の護り膜　1bit 12fps 48コマ
  const K = 2.0239, OX = 4.27, OY = 8.61;
  const S = 156, N = 48, B = 0, W = 1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Int8Array(S * S);
  const M = new Uint8Array(S * S);
  const list = new Int32Array(S * S);
  const BM = [0,32,8,40,2,34,10,42,48,16,56,24,50,18,58,26,12,44,4,36,14,46,6,38,60,28,52,20,62,30,54,22,3,35,11,43,1,33,9,41,51,19,59,27,49,17,57,25,15,47,7,39,13,45,5,37,63,31,55,23,61,29,53,21];
  const DISC = [[], [[1,0],[-1,0],[0,1],[0,-1]], [], []];
  for (let r = 2; r <= 3; r++) for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + (r > 2 ? 1 : 0)) DISC[r].push([x, y]);

  function shade(i, x, y, v) {
    g[i] = v >= 0.9 ? 1 : v <= 0.08 ? 0 : v > (BM[(y & 7) * 8 + (x & 7)] + 0.5) / 64 ? 1 : 0;
  }
  // 図形を塗り、外周に主線を引く。lw=線の太さ(px)、lc=線の色、on=既存の絵の上だけ
  let n = 0;
  // 1行ぶんの区間[a,b]を塗り対象に加える
  function span(y, a, b, on) {
    let x = Math.ceil(a * K + OX - 0.5), e = Math.floor(b * K + OX - 0.5);
    if (x < 1) x = 1;
    if (e > S - 2) e = S - 2;
    for (let i = y * S + x; x <= e; x++, i++) {
      if (M[i] || (on && g[i] < 0)) continue;
      M[i] = 1; list[n++] = i;
    }
  }
  const rowA = v => Math.max(1, Math.ceil(v * K + OY - 0.5));
  const rowB = v => Math.min(S - 2, Math.floor(v * K + OY - 0.5));
  function finish(tone, o) {
    const lw = o.lw === undefined ? 2 : o.lw, lc = o.lc || 0, on = o.on;
    if (lw > 0) {
      const d = DISC[lw];
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (M[i - 1] && M[i + 1] && M[i - S] && M[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let q = 0; q < d.length; q++) {
          const u = x + d[q][0], v = y + d[q][1];
          if (u < 1 || v < 1 || u > S - 2 || v > S - 2) continue;
          const j = v * S + u;
          if (!M[j] && (!on || g[j] >= 0)) g[j] = lc;
        }
      }
    }
    if (typeof tone === "function") {
      for (let k = 0; k < n; k++) {
        const i = list[k], x = i % S, y = (i / S) | 0;
        const v = tone((x + 0.5 - OX) / K, (y + 0.5 - OY) / K, x, y);
        if (v >= 0) shade(i, x, y, v);
        M[i] = 0;
      }
    } else {
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (tone >= 0) shade(i, i % S, (i / S) | 0, tone);
        M[i] = 0;
      }
    }
    n = 0;
  }
  function raster(x0, y0, x1, y1, test, tone, o) {
    o = o || {};
    const ax = Math.max(1, Math.floor(x0 * K + OX) - 1), bx = Math.min(S - 2, Math.ceil(x1 * K + OX) + 1);
    const by = rowB(y1);
    for (let y = rowA(y0); y <= by; y++) {
      const dy = (y + 0.5 - OY) / K;
      for (let x = ax; x <= bx; x++) {
        const i = y * S + x;
        if (o.on && g[i] < 0) continue;
        if (!test((x + 0.5 - OX) / K, dy)) continue;
        M[i] = 1; list[n++] = i;
      }
    }
    finish(tone, o);
  }
  function ell(cx, cy, rx, ry, tone, o) {
    o = o || {};
    const by = rowB(cy + ry);
    for (let y = rowA(cy - ry); y <= by; y++) {
      const b = ((y + 0.5 - OY) / K - cy) / ry, h = rx * Math.sqrt(Math.max(0, 1 - b * b));
      span(y, cx - h, cx + h, o.on);
    }
    finish(tone, o);
  }
  // 左上から光が当たる丸み
  function lit(cx, cy, rx, ry, base, amp) {
    const a = amp === undefined ? 0.7 : amp;
    return (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return Math.max(0.1, Math.min(1, base + (v - 0.35) * a));
    };
  }
  function ball(cx, cy, rx, ry, base, o, amp) { ell(cx, cy, rx, ry, lit(cx, cy, rx, ry, base, amp), o); }
  function poly(p, tone, o) {
    o = o || {};
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const by = rowB(hi), xs = [];
    for (let y = rowA(lo); y <= by; y++) {
      const v = (y + 0.5 - OY) / K;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > v) !== (b[1] > v)) xs.push((b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((c, d) => c - d);
      for (let k = 0; k + 1 < xs.length; k += 2) span(y, xs[k], xs[k + 1], o.on);
    }
    finish(tone, o);
  }
  function rect(x, y, w, h, tone, o) {
    raster(x, y, x + w, y + h, (u, v) => u >= x && u < x + w && v >= y && v < y + h, tone, o);
  }
  function rr(x, y, w, h, r, tone, o) {
    raster(x, y, x + w, y + h, (u, v) => {
      if (u < x || u > x + w || v < y || v > y + h) return false;
      const a = u - Math.max(x + r, Math.min(x + w - r, u)), b = v - Math.max(y + r, Math.min(y + h - r, v));
      return a * a + b * b <= r * r;
    }, tone, o);
  }
  // 折れ線に太さを持たせた面（r0から r1へ細くなる）
  function path(p, r0, r1, tone, o) {
    o = o || {};
    const m = p.length - 1;
    for (let k = 0; k < m; k++) {
      const u = p[k], v = p[k + 1], dx = v[0] - u[0], dy = v[1] - u[1], len = dx * dx + dy * dy || 1;
      const ra = r0 + (r1 - r0) * k / m, rb = r0 + (r1 - r0) * (k + 1) / m, R = Math.max(ra, rb);
      const ax = Math.max(1, Math.floor((Math.min(u[0], v[0]) - R) * K + OX)), bx = Math.min(S - 2, Math.ceil((Math.max(u[0], v[0]) + R) * K + OX));
      const by = rowB(Math.max(u[1], v[1]) + R);
      for (let y = rowA(Math.min(u[1], v[1]) - R); y <= by; y++) {
        const py = (y + 0.5 - OY) / K - u[1];
        for (let x = ax, i = y * S + ax; x <= bx; x++, i++) {
          if (M[i] || (o.on && g[i] < 0)) continue;
          const px = (x + 0.5 - OX) / K - u[0];
          let t = (px * dx + py * dy) / len;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = px - t * dx, ey = py - t * dy, r = ra + (rb - ra) * t;
          if (ex * ex + ey * ey <= r * r) { M[i] = 1; list[n++] = i; }
        }
      }
    }
    finish(tone, o);
  }
  function seg(x0, y0, x1, y1, r0, r1, tone, o) { path([[x0, y0], [x1, y1]], r0, r1, tone, o); }
  function bez(x0, y0, cx, cy, x1, y1, n) {
    const p = [];
    n = n || 10;
    for (let k = 0; k <= n; k++) {
      const t = k / n, u = 1 - t;
      p.push([u * u * x0 + 2 * u * t * cx + t * t * x1, u * u * y0 + 2 * u * t * cy + t * t * y1]);
    }
    return p;
  }
  // 画素幅wの線（主線なし）
  function brush(x, y, c, w) {
    const ax = Math.round(x - w / 2), ay = Math.round(y - w / 2);
    for (let j = ay; j < ay + w; j++) for (let i = ax; i < ax + w; i++) if (i > 0 && j > 0 && i < S - 1 && j < S - 1) g[j * S + i] = c;
  }
  function line(x0, y0, x1, y1, c, w) {
    const ax = x0 * K + OX, ay = y0 * K + OY, bx = x1 * K + OX, by = y1 * K + OY;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let k = 0; k <= n; k++) brush(ax + (bx - ax) * k / n, ay + (by - ay) * k / n, c, w || 1);
  }
  function stroke(p, c, w) { for (let k = 0; k < p.length - 1; k++) line(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], c, w); }
  function curve(x0, y0, cx, cy, x1, y1, c, w) { stroke(bez(x0, y0, cx, cy, x1, y1, 12), c, w); }
  function dot(x, y, c, w) { brush(x * K + OX, y * K + OY, c, w || 2); }
  // 縁取り付きの白い小粒
  function bit(x, y, r) { ell(x, y, r, r, W, { lw: 1 }); }
  function sparkle(x, y, r) {
    const a = r * 0.28;
    poly([[x, y - r], [x + a, y - a], [x + r, y], [x + a, y + a], [x, y + r], [x - a, y + a], [x - r, y], [x - a, y - a]], W, { lw: 1 });
  }

  function scene(t, ph) {
    const hits = [[-2.5, 0], [0.35, 16], [-0.7, 32]];
    const dents = hits.map(([a, start]) => {
      const u = (t - start + 48) % 48;
      return [a, u >= 7 && u < 17 ? 5 * Math.exp(-(u - 7) * 0.22) * Math.cos((u - 7) * 0.8) : 0, u];
    });
    const breathe = Math.sin(ph * 2) * 0.6;
    const radAt = a => {
      let r = 24.5 + breathe;
      for (const [ha, d] of dents) { const da = Math.atan2(Math.sin(a - ha), Math.cos(a - ha)); r -= d * Math.exp(-da * da * 9); }
      return r;
    };
    const lut = new Float32Array(257);
    for (let k = 0; k <= 256; k++) lut[k] = radAt(k / 256 * Math.PI * 2 - Math.PI);
    const ring = [];
    for (let k = 0; k < 64; k++) { const a = k / 64 * Math.PI * 2; ring.push([34 + Math.cos(a) * (radAt(a) + 1.3), 34 + Math.sin(a) * (radAt(a) + 1.3)]); }
    poly(ring, (x, y, px, py) => {
      const dx = x - 34, dy = y - 34, a = Math.atan2(dy, dx), e = Math.sqrt(dx * dx + dy * dy) - lut[((a + Math.PI) * 40.7437) | 0];
      if (e > -2.8) {
        const k = ((Math.floor((a / (Math.PI * 2)) * 16 + t / 3 + Math.sin(a * 3 + ph) * 1.2) % 4) + 4) % 4;
        return k === 0 ? W : k === 1 ? 0.65 : k === 2 ? 0.3 : 0.65;
      }
      if (e > -4) return W;
      if (e > -7 && Math.sin(a * 2 - ph * 2) > 0.2) return (px + py) % 4 === 0 && px % 2 === 0 ? B : W;
      return (px % 6 === 0 && py % 6 === 0) ? B : W;
    });
    curve(17, 31, 18, 19, 30, 15, B); curve(20, 31, 21, 22, 30, 18, B);
    curve(50, 41, 46, 50, 38, 52, B);
    const pulse = [0, 0, 1, 1, 2, 2, 1, 1][t % 8];
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4 + ph / 2, len = 14 + (k % 2 ? -2 : 2) + pulse;
      seg(34 + Math.cos(a) * 9, 34 + Math.sin(a) * 9, 34 + Math.cos(a) * len, 34 + Math.sin(a) * len, 1.1, 0.3, B, { lw: 0 });
    }
    ball(34, 34, 8 + pulse * 0.5, 8 + pulse * 0.5, 0.65);
    ell(33, 33, 4.2, 4.2, W, { lw: 0 });
    for (const [a, d, u] of dents) {
      if (u >= 16) continue;
      const dist = u < 7 ? 32 - u * 0.4 - (u > 4 ? (u - 4) * 0.8 : 0) : 27.5 + (u - 7) * 0.65;
      const x = 34 + Math.cos(a) * dist, y = 34 + Math.sin(a) * dist, tail = u < 7 ? 1 : -1;
      line(x + Math.cos(a) * 3 * tail, y + Math.sin(a) * 3 * tail, x + Math.cos(a) * 6.5 * tail, y + Math.sin(a) * 6.5 * tail, B, 2);
      ball(x, y, 2.8, 2.8, 0.25);
      dot(x - 1, y - 1, W, 2);
      if (u >= 7 && u < 11) sparkle(34 + Math.cos(a + 0.3) * 28, 34 + Math.sin(a + 0.3) * 28, 3.5);
    }
    if (t % 24 < 8) sparkle(21, 21, t % 24 < 4 ? 4.5 : 3);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill(-1);
    scene(t, t * Math.PI * 2 / N);
    for (let i = 0; i < S * S; i++) out[i] = g[i] < 0 ? 0 : g[i] ? 0xfffbffff : 0xff1a1010;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bubble_ward_mono;
},
function(){
const red_sprite_mono = (() => {
  // 雲上の赤いスプライト放電　1bit 12fps 48コマ
  const K = 2.2988, OX = 0, OY = 4.93;
  const S = 156, N = 48, B = 0, W = 1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Int8Array(S * S);
  const M = new Uint8Array(S * S);
  const list = new Int32Array(S * S);
  const BM = [0,32,8,40,2,34,10,42,48,16,56,24,50,18,58,26,12,44,4,36,14,46,6,38,60,28,52,20,62,30,54,22,3,35,11,43,1,33,9,41,51,19,59,27,49,17,57,25,15,47,7,39,13,45,5,37,63,31,55,23,61,29,53,21];
  const DISC = [[], [[1,0],[-1,0],[0,1],[0,-1]], [], []];
  for (let r = 2; r <= 3; r++) for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + (r > 2 ? 1 : 0)) DISC[r].push([x, y]);

  function shade(i, x, y, v) {
    g[i] = v >= 0.9 ? 1 : v <= 0.08 ? 0 : v > (BM[(y & 7) * 8 + (x & 7)] + 0.5) / 64 ? 1 : 0;
  }
  // 図形を塗り、外周に主線を引く。lw=線の太さ(px)、lc=線の色、on=既存の絵の上だけ
  let n = 0;
  // 1行ぶんの区間[a,b]を塗り対象に加える
  function span(y, a, b, on) {
    let x = Math.ceil(a * K + OX - 0.5), e = Math.floor(b * K + OX - 0.5);
    if (x < 1) x = 1;
    if (e > S - 2) e = S - 2;
    for (let i = y * S + x; x <= e; x++, i++) {
      if (M[i] || (on && g[i] < 0)) continue;
      M[i] = 1; list[n++] = i;
    }
  }
  const rowA = v => Math.max(1, Math.ceil(v * K + OY - 0.5));
  const rowB = v => Math.min(S - 2, Math.floor(v * K + OY - 0.5));
  function finish(tone, o) {
    const lw = o.lw === undefined ? 2 : o.lw, lc = o.lc || 0, on = o.on;
    if (lw > 0) {
      const d = DISC[lw];
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (M[i - 1] && M[i + 1] && M[i - S] && M[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let q = 0; q < d.length; q++) {
          const u = x + d[q][0], v = y + d[q][1];
          if (u < 1 || v < 1 || u > S - 2 || v > S - 2) continue;
          const j = v * S + u;
          if (!M[j] && (!on || g[j] >= 0)) g[j] = lc;
        }
      }
    }
    if (typeof tone === "function") {
      for (let k = 0; k < n; k++) {
        const i = list[k], x = i % S, y = (i / S) | 0;
        const v = tone((x + 0.5 - OX) / K, (y + 0.5 - OY) / K, x, y);
        if (v >= 0) shade(i, x, y, v);
        M[i] = 0;
      }
    } else {
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (tone >= 0) shade(i, i % S, (i / S) | 0, tone);
        M[i] = 0;
      }
    }
    n = 0;
  }
  function raster(x0, y0, x1, y1, test, tone, o) {
    o = o || {};
    const ax = Math.max(1, Math.floor(x0 * K + OX) - 1), bx = Math.min(S - 2, Math.ceil(x1 * K + OX) + 1);
    const by = rowB(y1);
    for (let y = rowA(y0); y <= by; y++) {
      const dy = (y + 0.5 - OY) / K;
      for (let x = ax; x <= bx; x++) {
        const i = y * S + x;
        if (o.on && g[i] < 0) continue;
        if (!test((x + 0.5 - OX) / K, dy)) continue;
        M[i] = 1; list[n++] = i;
      }
    }
    finish(tone, o);
  }
  function ell(cx, cy, rx, ry, tone, o) {
    o = o || {};
    const by = rowB(cy + ry);
    for (let y = rowA(cy - ry); y <= by; y++) {
      const b = ((y + 0.5 - OY) / K - cy) / ry, h = rx * Math.sqrt(Math.max(0, 1 - b * b));
      span(y, cx - h, cx + h, o.on);
    }
    finish(tone, o);
  }
  // 左上から光が当たる丸み
  function lit(cx, cy, rx, ry, base, amp) {
    const a = amp === undefined ? 0.7 : amp;
    return (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return Math.max(0.1, Math.min(1, base + (v - 0.35) * a));
    };
  }
  function ball(cx, cy, rx, ry, base, o, amp) { ell(cx, cy, rx, ry, lit(cx, cy, rx, ry, base, amp), o); }
  function poly(p, tone, o) {
    o = o || {};
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const by = rowB(hi), xs = [];
    for (let y = rowA(lo); y <= by; y++) {
      const v = (y + 0.5 - OY) / K;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > v) !== (b[1] > v)) xs.push((b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((c, d) => c - d);
      for (let k = 0; k + 1 < xs.length; k += 2) span(y, xs[k], xs[k + 1], o.on);
    }
    finish(tone, o);
  }
  function rect(x, y, w, h, tone, o) {
    raster(x, y, x + w, y + h, (u, v) => u >= x && u < x + w && v >= y && v < y + h, tone, o);
  }
  function rr(x, y, w, h, r, tone, o) {
    raster(x, y, x + w, y + h, (u, v) => {
      if (u < x || u > x + w || v < y || v > y + h) return false;
      const a = u - Math.max(x + r, Math.min(x + w - r, u)), b = v - Math.max(y + r, Math.min(y + h - r, v));
      return a * a + b * b <= r * r;
    }, tone, o);
  }
  // 折れ線に太さを持たせた面（r0から r1へ細くなる）
  function path(p, r0, r1, tone, o) {
    o = o || {};
    const m = p.length - 1;
    for (let k = 0; k < m; k++) {
      const u = p[k], v = p[k + 1], dx = v[0] - u[0], dy = v[1] - u[1], len = dx * dx + dy * dy || 1;
      const ra = r0 + (r1 - r0) * k / m, rb = r0 + (r1 - r0) * (k + 1) / m, R = Math.max(ra, rb);
      const ax = Math.max(1, Math.floor((Math.min(u[0], v[0]) - R) * K + OX)), bx = Math.min(S - 2, Math.ceil((Math.max(u[0], v[0]) + R) * K + OX));
      const by = rowB(Math.max(u[1], v[1]) + R);
      for (let y = rowA(Math.min(u[1], v[1]) - R); y <= by; y++) {
        const py = (y + 0.5 - OY) / K - u[1];
        for (let x = ax, i = y * S + ax; x <= bx; x++, i++) {
          if (M[i] || (o.on && g[i] < 0)) continue;
          const px = (x + 0.5 - OX) / K - u[0];
          let t = (px * dx + py * dy) / len;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = px - t * dx, ey = py - t * dy, r = ra + (rb - ra) * t;
          if (ex * ex + ey * ey <= r * r) { M[i] = 1; list[n++] = i; }
        }
      }
    }
    finish(tone, o);
  }
  function seg(x0, y0, x1, y1, r0, r1, tone, o) { path([[x0, y0], [x1, y1]], r0, r1, tone, o); }
  function bez(x0, y0, cx, cy, x1, y1, n) {
    const p = [];
    n = n || 10;
    for (let k = 0; k <= n; k++) {
      const t = k / n, u = 1 - t;
      p.push([u * u * x0 + 2 * u * t * cx + t * t * x1, u * u * y0 + 2 * u * t * cy + t * t * y1]);
    }
    return p;
  }
  // 画素幅wの線（主線なし）
  function brush(x, y, c, w) {
    const ax = Math.round(x - w / 2), ay = Math.round(y - w / 2);
    for (let j = ay; j < ay + w; j++) for (let i = ax; i < ax + w; i++) if (i > 0 && j > 0 && i < S - 1 && j < S - 1) g[j * S + i] = c;
  }
  function line(x0, y0, x1, y1, c, w) {
    const ax = x0 * K + OX, ay = y0 * K + OY, bx = x1 * K + OX, by = y1 * K + OY;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let k = 0; k <= n; k++) brush(ax + (bx - ax) * k / n, ay + (by - ay) * k / n, c, w || 1);
  }
  function stroke(p, c, w) { for (let k = 0; k < p.length - 1; k++) line(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], c, w); }
  function curve(x0, y0, cx, cy, x1, y1, c, w) { stroke(bez(x0, y0, cx, cy, x1, y1, 12), c, w); }
  function dot(x, y, c, w) { brush(x * K + OX, y * K + OY, c, w || 2); }
  // 縁取り付きの白い小粒
  function bit(x, y, r) { ell(x, y, r, r, W, { lw: 1 }); }
  function sparkle(x, y, r) {
    const a = r * 0.28;
    poly([[x, y - r], [x + a, y - a], [x + r, y], [x + a, y + a], [x, y + r], [x - a, y + a], [x - r, y], [x - a, y - a]], W, { lw: 1 });
  }

  function scene(t, ph) {
    const k = t < 4 ? 0.75 + t / 16 : t < 22 ? 1 : (30 - t) / 8;
    if (t < 30) {
      const w = 13 + 5 * k, thin = t >= 22;
      for (let i = 0; i < 9; i++) {
        const u = (i - 4) / 4, x0 = 34 + u * w * 0.8;
        const len = (26 - Math.abs(u) * 7 + (i % 2) * 4) * (0.45 + 0.55 * k);
        const x1 = 34 + u * (w + 7) + Math.sin(ph * 6 + i) * 1.4;
        path(bez(x0, 18 + Math.abs(u) * 3, x0 + u * 2, 30, x1, 20 + len, 8), thin ? 0.8 : i % 2 ? 1.6 : 1.1, 0.25, thin ? 0.5 : W, { lw: 1 });
        if (i % 2 === 0) stroke([[x0 + u * 2, 27], [x0 + u * 2 + (u < 0 ? -3 : 3), 30], [x0 + u * 2 + (u < 0 ? -4 : 4), 34]], B, 2);
        bit(x1, 22 + len, 0.7);
      }
      const hy = 8 * (0.6 + 0.4 * k);
      ell(34, 16, w, hy, (x, y) => {
        const d = Math.hypot((x - 34) / w, (y - 16) / hy);
        return d < 0.42 ? W : thin ? 0.3 : d < 0.7 ? 0.72 : 0.42;
      });
      for (let i = -2; i <= 2; i++) seg(34 + i * 4, 11 - (2 - Math.abs(i)) * 1.5, 34 + i * 5.5, 4 + Math.abs(i) * 2 - (k > 0.9 ? 1 : 0), 0.9, 0.3, W, { lw: 1 });
    } else {
      for (let i = 0; i < 6; i++) if ((t + i * 5) % 9 < 4) { const x = 20 + i * 6, y = 24 + (i * 7) % 12; seg(x, y, x, y + 2.5, 0.7, 0.3, 0.5, { lw: 1 }); }
      if (t % 6 < 3) sparkle(17, 14, 3);
      if (t % 8 < 4) sparkle(52, 22, 3);
    }
    const bright = (t >= 3 && t < 9) || (t >= 14 && t < 17) || (t >= 40 && t < 42);
    const puffs = [[14, 51, 9, 7], [54, 51, 9, 7], [23, 46, 10, 8], [44, 46, 11, 8], [34, 45, 9, 9]];
    for (const [x, y, rx, ry] of puffs) ball(x, y, rx, ry, bright ? 0.82 : 0.3, { lc: 0 }, bright ? 0.7 : 0.55);
    for (const [x, y, rx, ry] of [[22, 53, 10, 6], [46, 54, 12, 6], [34, 55, 27, 5]]) ball(x, y, rx, ry, bright ? 0.62 : 0.17, { lw: 1 }, 0.4);
    for (const [x, y] of [[14, 47], [23, 41], [34, 39], [44, 41], [54, 47]]) curve(x - 5, y + 1, x - 2, y - 2.5, x + 3, y - 1, W);
    if (bright || t < 3) { stroke([[30, 48], [27, 52], [31, 54], [28, 59]], B, 4); stroke([[30, 48], [27, 52], [31, 54], [28, 59]], W, 2); }
    if (t >= 14 && t < 17) { stroke([[47, 52], [44, 56], [48, 60]], B, 4); stroke([[47, 52], [44, 56], [48, 60]], W, 2); }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill(-1);
    scene(t, t * Math.PI * 2 / N);
    for (let i = 0; i < S * S; i++) out[i] = g[i] < 0 ? 0 : g[i] ? 0xfffbffff : 0xff1a1010;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return red_sprite_mono;
},
function(){
const pet_water_fountain_mono = (() => {
  // ペットの自動給水器　1bit 12fps 48コマ
  const K = 2.3275, OX = -1.8, OY = -5.96;
  const S = 156, N = 48, B = 0, W = 1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Int8Array(S * S);
  const M = new Uint8Array(S * S);
  const list = new Int32Array(S * S);
  const BM = [0,32,8,40,2,34,10,42,48,16,56,24,50,18,58,26,12,44,4,36,14,46,6,38,60,28,52,20,62,30,54,22,3,35,11,43,1,33,9,41,51,19,59,27,49,17,57,25,15,47,7,39,13,45,5,37,63,31,55,23,61,29,53,21];
  const DISC = [[], [[1,0],[-1,0],[0,1],[0,-1]], [], []];
  for (let r = 2; r <= 3; r++) for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + (r > 2 ? 1 : 0)) DISC[r].push([x, y]);

  function shade(i, x, y, v) {
    g[i] = v >= 0.9 ? 1 : v <= 0.08 ? 0 : v > (BM[(y & 7) * 8 + (x & 7)] + 0.5) / 64 ? 1 : 0;
  }
  // 図形を塗り、外周に主線を引く。lw=線の太さ(px)、lc=線の色、on=既存の絵の上だけ
  let n = 0;
  // 1行ぶんの区間[a,b]を塗り対象に加える
  function span(y, a, b, on) {
    let x = Math.ceil(a * K + OX - 0.5), e = Math.floor(b * K + OX - 0.5);
    if (x < 1) x = 1;
    if (e > S - 2) e = S - 2;
    for (let i = y * S + x; x <= e; x++, i++) {
      if (M[i] || (on && g[i] < 0)) continue;
      M[i] = 1; list[n++] = i;
    }
  }
  const rowA = v => Math.max(1, Math.ceil(v * K + OY - 0.5));
  const rowB = v => Math.min(S - 2, Math.floor(v * K + OY - 0.5));
  function finish(tone, o) {
    const lw = o.lw === undefined ? 2 : o.lw, lc = o.lc || 0, on = o.on;
    if (lw > 0) {
      const d = DISC[lw];
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (M[i - 1] && M[i + 1] && M[i - S] && M[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let q = 0; q < d.length; q++) {
          const u = x + d[q][0], v = y + d[q][1];
          if (u < 1 || v < 1 || u > S - 2 || v > S - 2) continue;
          const j = v * S + u;
          if (!M[j] && (!on || g[j] >= 0)) g[j] = lc;
        }
      }
    }
    if (typeof tone === "function") {
      for (let k = 0; k < n; k++) {
        const i = list[k], x = i % S, y = (i / S) | 0;
        const v = tone((x + 0.5 - OX) / K, (y + 0.5 - OY) / K, x, y);
        if (v >= 0) shade(i, x, y, v);
        M[i] = 0;
      }
    } else {
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (tone >= 0) shade(i, i % S, (i / S) | 0, tone);
        M[i] = 0;
      }
    }
    n = 0;
  }
  function raster(x0, y0, x1, y1, test, tone, o) {
    o = o || {};
    const ax = Math.max(1, Math.floor(x0 * K + OX) - 1), bx = Math.min(S - 2, Math.ceil(x1 * K + OX) + 1);
    const by = rowB(y1);
    for (let y = rowA(y0); y <= by; y++) {
      const dy = (y + 0.5 - OY) / K;
      for (let x = ax; x <= bx; x++) {
        const i = y * S + x;
        if (o.on && g[i] < 0) continue;
        if (!test((x + 0.5 - OX) / K, dy)) continue;
        M[i] = 1; list[n++] = i;
      }
    }
    finish(tone, o);
  }
  function ell(cx, cy, rx, ry, tone, o) {
    o = o || {};
    const by = rowB(cy + ry);
    for (let y = rowA(cy - ry); y <= by; y++) {
      const b = ((y + 0.5 - OY) / K - cy) / ry, h = rx * Math.sqrt(Math.max(0, 1 - b * b));
      span(y, cx - h, cx + h, o.on);
    }
    finish(tone, o);
  }
  // 左上から光が当たる丸み
  function lit(cx, cy, rx, ry, base, amp) {
    const a = amp === undefined ? 0.7 : amp;
    return (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return Math.max(0.1, Math.min(1, base + (v - 0.35) * a));
    };
  }
  function ball(cx, cy, rx, ry, base, o, amp) { ell(cx, cy, rx, ry, lit(cx, cy, rx, ry, base, amp), o); }
  function poly(p, tone, o) {
    o = o || {};
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const by = rowB(hi), xs = [];
    for (let y = rowA(lo); y <= by; y++) {
      const v = (y + 0.5 - OY) / K;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > v) !== (b[1] > v)) xs.push((b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((c, d) => c - d);
      for (let k = 0; k + 1 < xs.length; k += 2) span(y, xs[k], xs[k + 1], o.on);
    }
    finish(tone, o);
  }
  function rect(x, y, w, h, tone, o) {
    raster(x, y, x + w, y + h, (u, v) => u >= x && u < x + w && v >= y && v < y + h, tone, o);
  }
  function rr(x, y, w, h, r, tone, o) {
    raster(x, y, x + w, y + h, (u, v) => {
      if (u < x || u > x + w || v < y || v > y + h) return false;
      const a = u - Math.max(x + r, Math.min(x + w - r, u)), b = v - Math.max(y + r, Math.min(y + h - r, v));
      return a * a + b * b <= r * r;
    }, tone, o);
  }
  // 折れ線に太さを持たせた面（r0から r1へ細くなる）
  function path(p, r0, r1, tone, o) {
    o = o || {};
    const m = p.length - 1;
    for (let k = 0; k < m; k++) {
      const u = p[k], v = p[k + 1], dx = v[0] - u[0], dy = v[1] - u[1], len = dx * dx + dy * dy || 1;
      const ra = r0 + (r1 - r0) * k / m, rb = r0 + (r1 - r0) * (k + 1) / m, R = Math.max(ra, rb);
      const ax = Math.max(1, Math.floor((Math.min(u[0], v[0]) - R) * K + OX)), bx = Math.min(S - 2, Math.ceil((Math.max(u[0], v[0]) + R) * K + OX));
      const by = rowB(Math.max(u[1], v[1]) + R);
      for (let y = rowA(Math.min(u[1], v[1]) - R); y <= by; y++) {
        const py = (y + 0.5 - OY) / K - u[1];
        for (let x = ax, i = y * S + ax; x <= bx; x++, i++) {
          if (M[i] || (o.on && g[i] < 0)) continue;
          const px = (x + 0.5 - OX) / K - u[0];
          let t = (px * dx + py * dy) / len;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = px - t * dx, ey = py - t * dy, r = ra + (rb - ra) * t;
          if (ex * ex + ey * ey <= r * r) { M[i] = 1; list[n++] = i; }
        }
      }
    }
    finish(tone, o);
  }
  function seg(x0, y0, x1, y1, r0, r1, tone, o) { path([[x0, y0], [x1, y1]], r0, r1, tone, o); }
  function bez(x0, y0, cx, cy, x1, y1, n) {
    const p = [];
    n = n || 10;
    for (let k = 0; k <= n; k++) {
      const t = k / n, u = 1 - t;
      p.push([u * u * x0 + 2 * u * t * cx + t * t * x1, u * u * y0 + 2 * u * t * cy + t * t * y1]);
    }
    return p;
  }
  // 画素幅wの線（主線なし）
  function brush(x, y, c, w) {
    const ax = Math.round(x - w / 2), ay = Math.round(y - w / 2);
    for (let j = ay; j < ay + w; j++) for (let i = ax; i < ax + w; i++) if (i > 0 && j > 0 && i < S - 1 && j < S - 1) g[j * S + i] = c;
  }
  function line(x0, y0, x1, y1, c, w) {
    const ax = x0 * K + OX, ay = y0 * K + OY, bx = x1 * K + OX, by = y1 * K + OY;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let k = 0; k <= n; k++) brush(ax + (bx - ax) * k / n, ay + (by - ay) * k / n, c, w || 1);
  }
  function stroke(p, c, w) { for (let k = 0; k < p.length - 1; k++) line(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], c, w); }
  function curve(x0, y0, cx, cy, x1, y1, c, w) { stroke(bez(x0, y0, cx, cy, x1, y1, 12), c, w); }
  function dot(x, y, c, w) { brush(x * K + OX, y * K + OY, c, w || 2); }
  // 縁取り付きの白い小粒
  function bit(x, y, r) { ell(x, y, r, r, W, { lw: 1 }); }
  function sparkle(x, y, r) {
    const a = r * 0.28;
    poly([[x, y - r], [x + a, y - a], [x + r, y], [x + a, y + a], [x, y + r], [x - a, y + a], [x - r, y], [x - a, y - a]], W, { lw: 1 });
  }

  function scene(t, ph) {
    rect(6, 40, 57, 10, (x, y) => 0.95 - Math.pow((x - 22) / 42, 2) * 1.2);
    ell(34, 50, 28.5, 11, (x, y) => 0.9 - Math.pow((x - 22) / 42, 2) * 1.2);
    rect(8, 42, 53, 9, (x, y) => 0.95 - Math.pow((x - 22) / 42, 2) * 1.2, { lw: 0 });
    curve(7, 46, 34, 62, 62, 46, B);
    ell(34, 40, 28.5, 11, (x, y) => (y < 38 ? 0.85 : 0.55));
    ell(34, 40, 23.5, 8, (x, y) => (y < 36 ? 0.35 : 0.7));
    for (let k = 0; k < 3; k++) {
      const q = ((t + k * 8) % 24) / 24, rx = 6 + q * 15, ry = 2 + q * 5;
      for (let a = 0; a < 6.28; a += 0.04) if (Math.sin(a * 5 + k) > -0.4) dot(34 + Math.cos(a) * rx, 40 + Math.sin(a) * ry, q < 0.55 ? W : B, q < 0.55 ? 2 : 1);
    }
    seg(34, 40, 34, 26, 4.5, 3.5, (x) => (x < 33 ? 1 : x < 36 ? 0.7 : 0.4));
    [[-1, 18, 13, 37], [1, 18, 13, 37], [-1, 10, 16, 42], [1, 10, 16, 42]].forEach(([s, w, h, drop], i) => {
      path(bez(34, 22, 34 + s * w * 0.55, 24 - h, 34 + s * w, drop, 12), 1.1, 1.3, W, { lw: 1 });
      for (let k = 0; k < 3; k++) {
        const q = ((t + k * 4 + i) % 12) / 12, u = 1 - q;
        const x = u * u * 34 + 2 * u * q * (34 + s * w * 0.55) + q * q * (34 + s * w);
        const y = u * u * 22 + 2 * u * q * (24 - h) + q * q * drop;
        dot(x, y, B, 2);
      }
    });
    const open = Math.sin(ph * 4) > 0 ? 1 : 0;
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3 + 0.5, x = 34 + Math.cos(a) * (5 + open), y = 23 + Math.sin(a) * 3;
      ball(x, y, 3.8, 2.8, 0.75);
    }
    ball(34, 23, 3.2, 2.2, 0.35);
    for (let k = 0; k < 3; k++) bit(34 + (k - 1) * 1.6, 17 - ((t + k * 4) % 12) * 0.5, 0.8);
    const glow = Math.floor(t / 6) % 4, on = glow === 1 || glow === 2;
    for (const [x, y, rx, ry] of [[34, 56, 4.4, 3.2], [28, 53, 1.9, 2], [32, 51, 1.9, 2], [37, 51, 1.9, 2], [41.5, 53, 1.9, 2]]) ell(x, y, rx, ry, on ? W : 0.25);
    if (glow === 2) { sparkle(22, 55, 2.5); sparkle(47, 52, 3.5); }
    if (t % 16 < 8) sparkle(11, 37, t % 16 < 4 ? 4 : 2.8);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill(-1);
    scene(t, t * Math.PI * 2 / N);
    for (let i = 0; i < S * S; i++) out[i] = g[i] < 0 ? 0 : g[i] ? 0xfffbffff : 0xff1a1010;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pet_water_fountain_mono;
},
function(){
const locked_diary_mono = (() => {
  // 鍵付きの秘密日記帳　1bit 12fps 48コマ
  const K = 2.0239, OX = 2.83, OY = 8.61;
  const S = 156, N = 48, B = 0, W = 1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Int8Array(S * S);
  const M = new Uint8Array(S * S);
  const list = new Int32Array(S * S);
  const BM = [0,32,8,40,2,34,10,42,48,16,56,24,50,18,58,26,12,44,4,36,14,46,6,38,60,28,52,20,62,30,54,22,3,35,11,43,1,33,9,41,51,19,59,27,49,17,57,25,15,47,7,39,13,45,5,37,63,31,55,23,61,29,53,21];
  const DISC = [[], [[1,0],[-1,0],[0,1],[0,-1]], [], []];
  for (let r = 2; r <= 3; r++) for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + (r > 2 ? 1 : 0)) DISC[r].push([x, y]);

  function shade(i, x, y, v) {
    g[i] = v >= 0.9 ? 1 : v <= 0.08 ? 0 : v > (BM[(y & 7) * 8 + (x & 7)] + 0.5) / 64 ? 1 : 0;
  }
  // 図形を塗り、外周に主線を引く。lw=線の太さ(px)、lc=線の色、on=既存の絵の上だけ
  let n = 0;
  // 1行ぶんの区間[a,b]を塗り対象に加える
  function span(y, a, b, on) {
    let x = Math.ceil(a * K + OX - 0.5), e = Math.floor(b * K + OX - 0.5);
    if (x < 1) x = 1;
    if (e > S - 2) e = S - 2;
    for (let i = y * S + x; x <= e; x++, i++) {
      if (M[i] || (on && g[i] < 0)) continue;
      M[i] = 1; list[n++] = i;
    }
  }
  const rowA = v => Math.max(1, Math.ceil(v * K + OY - 0.5));
  const rowB = v => Math.min(S - 2, Math.floor(v * K + OY - 0.5));
  function finish(tone, o) {
    const lw = o.lw === undefined ? 2 : o.lw, lc = o.lc || 0, on = o.on;
    if (lw > 0) {
      const d = DISC[lw];
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (M[i - 1] && M[i + 1] && M[i - S] && M[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let q = 0; q < d.length; q++) {
          const u = x + d[q][0], v = y + d[q][1];
          if (u < 1 || v < 1 || u > S - 2 || v > S - 2) continue;
          const j = v * S + u;
          if (!M[j] && (!on || g[j] >= 0)) g[j] = lc;
        }
      }
    }
    if (typeof tone === "function") {
      for (let k = 0; k < n; k++) {
        const i = list[k], x = i % S, y = (i / S) | 0;
        const v = tone((x + 0.5 - OX) / K, (y + 0.5 - OY) / K, x, y);
        if (v >= 0) shade(i, x, y, v);
        M[i] = 0;
      }
    } else {
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (tone >= 0) shade(i, i % S, (i / S) | 0, tone);
        M[i] = 0;
      }
    }
    n = 0;
  }
  function raster(x0, y0, x1, y1, test, tone, o) {
    o = o || {};
    const ax = Math.max(1, Math.floor(x0 * K + OX) - 1), bx = Math.min(S - 2, Math.ceil(x1 * K + OX) + 1);
    const by = rowB(y1);
    for (let y = rowA(y0); y <= by; y++) {
      const dy = (y + 0.5 - OY) / K;
      for (let x = ax; x <= bx; x++) {
        const i = y * S + x;
        if (o.on && g[i] < 0) continue;
        if (!test((x + 0.5 - OX) / K, dy)) continue;
        M[i] = 1; list[n++] = i;
      }
    }
    finish(tone, o);
  }
  function ell(cx, cy, rx, ry, tone, o) {
    o = o || {};
    const by = rowB(cy + ry);
    for (let y = rowA(cy - ry); y <= by; y++) {
      const b = ((y + 0.5 - OY) / K - cy) / ry, h = rx * Math.sqrt(Math.max(0, 1 - b * b));
      span(y, cx - h, cx + h, o.on);
    }
    finish(tone, o);
  }
  // 左上から光が当たる丸み
  function lit(cx, cy, rx, ry, base, amp) {
    const a = amp === undefined ? 0.7 : amp;
    return (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return Math.max(0.1, Math.min(1, base + (v - 0.35) * a));
    };
  }
  function ball(cx, cy, rx, ry, base, o, amp) { ell(cx, cy, rx, ry, lit(cx, cy, rx, ry, base, amp), o); }
  function poly(p, tone, o) {
    o = o || {};
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const by = rowB(hi), xs = [];
    for (let y = rowA(lo); y <= by; y++) {
      const v = (y + 0.5 - OY) / K;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > v) !== (b[1] > v)) xs.push((b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((c, d) => c - d);
      for (let k = 0; k + 1 < xs.length; k += 2) span(y, xs[k], xs[k + 1], o.on);
    }
    finish(tone, o);
  }
  function rect(x, y, w, h, tone, o) {
    raster(x, y, x + w, y + h, (u, v) => u >= x && u < x + w && v >= y && v < y + h, tone, o);
  }
  function rr(x, y, w, h, r, tone, o) {
    raster(x, y, x + w, y + h, (u, v) => {
      if (u < x || u > x + w || v < y || v > y + h) return false;
      const a = u - Math.max(x + r, Math.min(x + w - r, u)), b = v - Math.max(y + r, Math.min(y + h - r, v));
      return a * a + b * b <= r * r;
    }, tone, o);
  }
  // 折れ線に太さを持たせた面（r0から r1へ細くなる）
  function path(p, r0, r1, tone, o) {
    o = o || {};
    const m = p.length - 1;
    for (let k = 0; k < m; k++) {
      const u = p[k], v = p[k + 1], dx = v[0] - u[0], dy = v[1] - u[1], len = dx * dx + dy * dy || 1;
      const ra = r0 + (r1 - r0) * k / m, rb = r0 + (r1 - r0) * (k + 1) / m, R = Math.max(ra, rb);
      const ax = Math.max(1, Math.floor((Math.min(u[0], v[0]) - R) * K + OX)), bx = Math.min(S - 2, Math.ceil((Math.max(u[0], v[0]) + R) * K + OX));
      const by = rowB(Math.max(u[1], v[1]) + R);
      for (let y = rowA(Math.min(u[1], v[1]) - R); y <= by; y++) {
        const py = (y + 0.5 - OY) / K - u[1];
        for (let x = ax, i = y * S + ax; x <= bx; x++, i++) {
          if (M[i] || (o.on && g[i] < 0)) continue;
          const px = (x + 0.5 - OX) / K - u[0];
          let t = (px * dx + py * dy) / len;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = px - t * dx, ey = py - t * dy, r = ra + (rb - ra) * t;
          if (ex * ex + ey * ey <= r * r) { M[i] = 1; list[n++] = i; }
        }
      }
    }
    finish(tone, o);
  }
  function seg(x0, y0, x1, y1, r0, r1, tone, o) { path([[x0, y0], [x1, y1]], r0, r1, tone, o); }
  function bez(x0, y0, cx, cy, x1, y1, n) {
    const p = [];
    n = n || 10;
    for (let k = 0; k <= n; k++) {
      const t = k / n, u = 1 - t;
      p.push([u * u * x0 + 2 * u * t * cx + t * t * x1, u * u * y0 + 2 * u * t * cy + t * t * y1]);
    }
    return p;
  }
  // 画素幅wの線（主線なし）
  function brush(x, y, c, w) {
    const ax = Math.round(x - w / 2), ay = Math.round(y - w / 2);
    for (let j = ay; j < ay + w; j++) for (let i = ax; i < ax + w; i++) if (i > 0 && j > 0 && i < S - 1 && j < S - 1) g[j * S + i] = c;
  }
  function line(x0, y0, x1, y1, c, w) {
    const ax = x0 * K + OX, ay = y0 * K + OY, bx = x1 * K + OX, by = y1 * K + OY;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let k = 0; k <= n; k++) brush(ax + (bx - ax) * k / n, ay + (by - ay) * k / n, c, w || 1);
  }
  function stroke(p, c, w) { for (let k = 0; k < p.length - 1; k++) line(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], c, w); }
  function curve(x0, y0, cx, cy, x1, y1, c, w) { stroke(bez(x0, y0, cx, cy, x1, y1, 12), c, w); }
  function dot(x, y, c, w) { brush(x * K + OX, y * K + OY, c, w || 2); }
  // 縁取り付きの白い小粒
  function bit(x, y, r) { ell(x, y, r, r, W, { lw: 1 }); }
  function sparkle(x, y, r) {
    const a = r * 0.28;
    poly([[x, y - r], [x + a, y - a], [x + r, y], [x + a, y + a], [x, y + r], [x - a, y + a], [x - r, y], [x - a, y - a]], W, { lw: 1 });
  }

  function scene(t, ph) {
    const open = t >= 20 && t < 40;
    const by = Math.sin(ph * 2);
    const Y = p => p.map(q => [q[0], q[1] + by]);
    const key = (x, y, turn) => {
      const w = Math.max(1.4, Math.abs(Math.cos(turn)) * 4.5);
      seg(x, y, x + 11, y, 1.2, 1.2, 0.95, { lw: 1 });
      rect(x + 1.5, y + 1, 2, 3, 0.8, { lw: 1 }); rect(x + 5, y + 1, 2, 2.2, 0.8, { lw: 1 });
      ball(x + 14, y, 3.8, w, 0.8);
      if (w > 2.6) ell(x + 14, y, 1.3, w - 2.3, B, { lw: 0 });
    };
    if (!open) {
      poly(Y([[13, 12], [50, 9], [54, 13], [54, 55], [18, 59], [13, 54]]), 0.3);
      poly(Y([[17, 54], [50, 51], [53, 54], [53, 56], [19, 58]]), W, { lw: 1 });
      line(19, 55.5 + by, 51, 53 + by, B); line(19, 57 + by, 52, 54.8 + by, B);
      poly(Y([[13, 11], [49, 8], [49, 51], [13, 55]]), (x, y, px, py) => ((px % 8 === 0 && py % 8 === 0) || (px % 8 === 4 && py % 8 === 4) ? 0 : 0.68 - (x - 13) / 130));
      line(18, 12 + by, 18, 53 + by, B, 2); line(20, 12 + by, 20, 53 + by, W);
      for (const [x, y, sx, sy] of [[21.5, 12, 1, 1], [47, 10, -1, 1], [21.5, 52, 1, -1], [47, 49.5, -1, -1]]) {
        poly(Y([[x, y], [x + sx * 7, y - sx * 0.5], [x, y + sy * 7]]), 0.95, { lw: 1 });
        dot(x + sx * 2, y + sy * 2 + by, B, 2);
      }
      const hx = 33, hy = 24 + by;
      ell(hx - 3.2, hy, 4, 3.8, W); ell(hx + 3.2, hy, 4, 3.8, W);
      poly([[hx - 7.2, hy + 0.6], [hx + 7.2, hy + 0.6], [hx, hy + 9.5]], W);
      rect(hx - 5, hy - 1, 10, 4, W, { lw: 0 });
      curve(hx - 5, hy, hx - 4, hy - 3, hx - 1.5, hy - 2, B);
      poly(Y([[38, 33], [55, 32], [57, 34], [57, 41], [38, 42]]), 0.2);
      path(bez(38, 36 + by, 38, 28 + by, 42.5, 28.5 + by, 6).concat(bez(42.5, 28.5 + by, 47, 28.5 + by, 46.5, 36 + by, 6)), 1.2, 1.2, W, { lw: 1 });
      rr(36, 35 + by, 13, 11.5, 2, (x, y) => (x < 40 ? 1 : x < 45 ? 0.82 : 0.55));
      ell(42.5, 39.5 + by, 1.8, 1.8, B, { lw: 0 }); poly(Y([[41.7, 40], [43.3, 40], [44, 44], [41, 44]]), B, { lw: 0 });
      if (t < 8) key(52 - t * 0.6 > 46 ? 52 - t : 46, 40 + by, 0);
      else if (t < 20) key(43, 40 + by, (t - 8) / 12 * Math.PI);
      else key(46, 40 + by, 0);
      if (t >= 17 && t < 20) sparkle(42, 33 + by, 5);
    } else {
      const u = t - 20;
      poly([[4, 19], [31, 22], [34, 26], [37, 22], [63, 19], [63, 55], [38, 58], [34, 61], [30, 58], [4, 55]], 0.45);
      poly([[7, 16], [22, 16], [33, 23], [33, 56], [22, 51], [7, 51]], (x) => (x > 29 ? 0.7 : 1));
      poly([[61, 16], [46, 16], [35, 23], [35, 56], [46, 51], [61, 51]], (x) => (x < 39 ? 0.6 : 0.92));
      line(8, 53, 22, 53, B); line(46, 53, 60, 53, B);
      for (let y = 24; y < 48; y += 5) {
        curve(11, y, 20, y - 1, 29, y + 4, B);
        if (y > 30) curve(39, y + 4, 48, y - 1, 57, y, B);
      }
      ell(46.5, 24.5, 2.6, 2.4, 0.35, { lw: 1 }); ell(50.5, 24.5, 2.6, 2.4, 0.35, { lw: 1 }); poly([[43.8, 25.5], [53.2, 25.5], [48.5, 31]], 0.35, { lw: 0 });
      seg(34, 24, 34, 57, 1, 1, 0.3, { lw: 1 }); poly([[32, 55], [36, 55], [37.5, 64], [34, 60.5], [30.5, 64]], 0.3);
      for (let k = 0; k < 7; k++) {
        const q = ((u + k * 3) % 20) / 20, a = -Math.PI * (0.12 + k * 0.125);
        if (q < 0.85) sparkle(34 + Math.cos(a) * (8 + q * 22), 30 + Math.sin(a) * (6 + q * 20), q < 0.5 ? 4 : 2.6);
      }
      const rise = Math.min(4, u * 0.5);
      poly([[34, 7 - rise / 2], [37.5, 15 - rise / 2], [34, 18 - rise / 2], [30.5, 15 - rise / 2]], 0.8);
      ell(34, 13 - rise, 3.2, 3.2, W);
    }
    if (t < 16 && t % 8 < 4) sparkle(57, 13, 4);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill(-1);
    scene(t, t * Math.PI * 2 / N);
    for (let i = 0; i < S * S; i++) out[i] = g[i] < 0 ? 0 : g[i] ? 0xfffbffff : 0xff1a1010;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return locked_diary_mono;
},
function(){
const street_piano_mono = (() => {
  // 自由に弾ける街角ピアノ　1bit 12fps 48コマ
  const K = 2.0022, OX = 9.35, OY = 15.79;
  const S = 156, N = 48, B = 0, W = 1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Int8Array(S * S);
  const M = new Uint8Array(S * S);
  const list = new Int32Array(S * S);
  const BM = [0,32,8,40,2,34,10,42,48,16,56,24,50,18,58,26,12,44,4,36,14,46,6,38,60,28,52,20,62,30,54,22,3,35,11,43,1,33,9,41,51,19,59,27,49,17,57,25,15,47,7,39,13,45,5,37,63,31,55,23,61,29,53,21];
  const DISC = [[], [[1,0],[-1,0],[0,1],[0,-1]], [], []];
  for (let r = 2; r <= 3; r++) for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + (r > 2 ? 1 : 0)) DISC[r].push([x, y]);

  function shade(i, x, y, v) {
    g[i] = v >= 0.9 ? 1 : v <= 0.08 ? 0 : v > (BM[(y & 7) * 8 + (x & 7)] + 0.5) / 64 ? 1 : 0;
  }
  // 図形を塗り、外周に主線を引く。lw=線の太さ(px)、lc=線の色、on=既存の絵の上だけ
  let n = 0;
  // 1行ぶんの区間[a,b]を塗り対象に加える
  function span(y, a, b, on) {
    let x = Math.ceil(a * K + OX - 0.5), e = Math.floor(b * K + OX - 0.5);
    if (x < 1) x = 1;
    if (e > S - 2) e = S - 2;
    for (let i = y * S + x; x <= e; x++, i++) {
      if (M[i] || (on && g[i] < 0)) continue;
      M[i] = 1; list[n++] = i;
    }
  }
  const rowA = v => Math.max(1, Math.ceil(v * K + OY - 0.5));
  const rowB = v => Math.min(S - 2, Math.floor(v * K + OY - 0.5));
  function finish(tone, o) {
    const lw = o.lw === undefined ? 2 : o.lw, lc = o.lc || 0, on = o.on;
    if (lw > 0) {
      const d = DISC[lw];
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (M[i - 1] && M[i + 1] && M[i - S] && M[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let q = 0; q < d.length; q++) {
          const u = x + d[q][0], v = y + d[q][1];
          if (u < 1 || v < 1 || u > S - 2 || v > S - 2) continue;
          const j = v * S + u;
          if (!M[j] && (!on || g[j] >= 0)) g[j] = lc;
        }
      }
    }
    if (typeof tone === "function") {
      for (let k = 0; k < n; k++) {
        const i = list[k], x = i % S, y = (i / S) | 0;
        const v = tone((x + 0.5 - OX) / K, (y + 0.5 - OY) / K, x, y);
        if (v >= 0) shade(i, x, y, v);
        M[i] = 0;
      }
    } else {
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (tone >= 0) shade(i, i % S, (i / S) | 0, tone);
        M[i] = 0;
      }
    }
    n = 0;
  }
  function raster(x0, y0, x1, y1, test, tone, o) {
    o = o || {};
    const ax = Math.max(1, Math.floor(x0 * K + OX) - 1), bx = Math.min(S - 2, Math.ceil(x1 * K + OX) + 1);
    const by = rowB(y1);
    for (let y = rowA(y0); y <= by; y++) {
      const dy = (y + 0.5 - OY) / K;
      for (let x = ax; x <= bx; x++) {
        const i = y * S + x;
        if (o.on && g[i] < 0) continue;
        if (!test((x + 0.5 - OX) / K, dy)) continue;
        M[i] = 1; list[n++] = i;
      }
    }
    finish(tone, o);
  }
  function ell(cx, cy, rx, ry, tone, o) {
    o = o || {};
    const by = rowB(cy + ry);
    for (let y = rowA(cy - ry); y <= by; y++) {
      const b = ((y + 0.5 - OY) / K - cy) / ry, h = rx * Math.sqrt(Math.max(0, 1 - b * b));
      span(y, cx - h, cx + h, o.on);
    }
    finish(tone, o);
  }
  // 左上から光が当たる丸み
  function lit(cx, cy, rx, ry, base, amp) {
    const a = amp === undefined ? 0.7 : amp;
    return (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return Math.max(0.1, Math.min(1, base + (v - 0.35) * a));
    };
  }
  function ball(cx, cy, rx, ry, base, o, amp) { ell(cx, cy, rx, ry, lit(cx, cy, rx, ry, base, amp), o); }
  function poly(p, tone, o) {
    o = o || {};
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const by = rowB(hi), xs = [];
    for (let y = rowA(lo); y <= by; y++) {
      const v = (y + 0.5 - OY) / K;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > v) !== (b[1] > v)) xs.push((b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((c, d) => c - d);
      for (let k = 0; k + 1 < xs.length; k += 2) span(y, xs[k], xs[k + 1], o.on);
    }
    finish(tone, o);
  }
  function rect(x, y, w, h, tone, o) {
    raster(x, y, x + w, y + h, (u, v) => u >= x && u < x + w && v >= y && v < y + h, tone, o);
  }
  function rr(x, y, w, h, r, tone, o) {
    raster(x, y, x + w, y + h, (u, v) => {
      if (u < x || u > x + w || v < y || v > y + h) return false;
      const a = u - Math.max(x + r, Math.min(x + w - r, u)), b = v - Math.max(y + r, Math.min(y + h - r, v));
      return a * a + b * b <= r * r;
    }, tone, o);
  }
  // 折れ線に太さを持たせた面（r0から r1へ細くなる）
  function path(p, r0, r1, tone, o) {
    o = o || {};
    const m = p.length - 1;
    for (let k = 0; k < m; k++) {
      const u = p[k], v = p[k + 1], dx = v[0] - u[0], dy = v[1] - u[1], len = dx * dx + dy * dy || 1;
      const ra = r0 + (r1 - r0) * k / m, rb = r0 + (r1 - r0) * (k + 1) / m, R = Math.max(ra, rb);
      const ax = Math.max(1, Math.floor((Math.min(u[0], v[0]) - R) * K + OX)), bx = Math.min(S - 2, Math.ceil((Math.max(u[0], v[0]) + R) * K + OX));
      const by = rowB(Math.max(u[1], v[1]) + R);
      for (let y = rowA(Math.min(u[1], v[1]) - R); y <= by; y++) {
        const py = (y + 0.5 - OY) / K - u[1];
        for (let x = ax, i = y * S + ax; x <= bx; x++, i++) {
          if (M[i] || (o.on && g[i] < 0)) continue;
          const px = (x + 0.5 - OX) / K - u[0];
          let t = (px * dx + py * dy) / len;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = px - t * dx, ey = py - t * dy, r = ra + (rb - ra) * t;
          if (ex * ex + ey * ey <= r * r) { M[i] = 1; list[n++] = i; }
        }
      }
    }
    finish(tone, o);
  }
  function seg(x0, y0, x1, y1, r0, r1, tone, o) { path([[x0, y0], [x1, y1]], r0, r1, tone, o); }
  function bez(x0, y0, cx, cy, x1, y1, n) {
    const p = [];
    n = n || 10;
    for (let k = 0; k <= n; k++) {
      const t = k / n, u = 1 - t;
      p.push([u * u * x0 + 2 * u * t * cx + t * t * x1, u * u * y0 + 2 * u * t * cy + t * t * y1]);
    }
    return p;
  }
  // 画素幅wの線（主線なし）
  function brush(x, y, c, w) {
    const ax = Math.round(x - w / 2), ay = Math.round(y - w / 2);
    for (let j = ay; j < ay + w; j++) for (let i = ax; i < ax + w; i++) if (i > 0 && j > 0 && i < S - 1 && j < S - 1) g[j * S + i] = c;
  }
  function line(x0, y0, x1, y1, c, w) {
    const ax = x0 * K + OX, ay = y0 * K + OY, bx = x1 * K + OX, by = y1 * K + OY;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let k = 0; k <= n; k++) brush(ax + (bx - ax) * k / n, ay + (by - ay) * k / n, c, w || 1);
  }
  function stroke(p, c, w) { for (let k = 0; k < p.length - 1; k++) line(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], c, w); }
  function curve(x0, y0, cx, cy, x1, y1, c, w) { stroke(bez(x0, y0, cx, cy, x1, y1, 12), c, w); }
  function dot(x, y, c, w) { brush(x * K + OX, y * K + OY, c, w || 2); }
  // 縁取り付きの白い小粒
  function bit(x, y, r) { ell(x, y, r, r, W, { lw: 1 }); }
  function sparkle(x, y, r) {
    const a = r * 0.28;
    poly([[x, y - r], [x + a, y - a], [x + r, y], [x + a, y + a], [x, y + r], [x - a, y + a], [x - r, y], [x - a, y - a]], W, { lw: 1 });
  }

  function scene(t, ph) {
    poly([[6, 56], [61, 56], [63, 61], [4, 61]], 0.55);
    rect(4, 61, 60, 3.2, 0.2);
    for (let x = 12; x < 60; x += 10) line(x, 57, x - 1, 60, B);
    rect(11, 16, 46, 41, (x) => (x < 15 ? 0.75 : x > 52 ? 0.25 : 0.45));
    rr(8, 13, 52, 5, 1, (x, y) => (y < 15 ? 0.95 : 0.55));
    rr(15, 20, 38, 14, 1.5, (x, y) => (x + y > 66 ? 0.75 : 1));
    const flower = (x, y, c, r) => {
      for (let i = 0; i < 5; i++) { const a = i * Math.PI * 0.4 - Math.PI / 2; ell(x + Math.cos(a) * 2.4 * r, y + Math.sin(a) * 2.4 * r, 1.8 * r, 1.8 * r, c, { lw: 1 }); }
      ell(x, y, 1.2 * r, 1.2 * r, c > 0.5 ? B : W, { lw: 1 });
    };
    curve(24, 29, 27, 33, 31, 31, B, 2); curve(38, 27, 41, 29, 43, 25, B, 2);
    flower(21.5, 26, 0.55, 1); flower(34, 27.5, W, 1.15); flower(46.5, 25.5, 0.25, 1);
    for (const [x, y] of [[28, 23], [40, 31.5], [17.5, 31.5], [50.5, 31.5], [41, 22.5]]) ell(x, y, 0.9, 0.9, B, { lw: 0 });
    rect(6, 36, 56, 11, (x, y) => (y < 38 ? 0.8 : 0.35));
    const pressed = [Math.floor(t / 3) * 5 % 13, (Math.floor(t / 4) * 3 + 7) % 13];
    rect(8, 39, 52, 7.4, W, { lw: 1 });
    for (let i = 0; i < 13; i++) {
      const x = 8 + i * 4;
      if (pressed.includes(i)) rect(x + 0.4, 40.5, 3.4, 5.9, 0.5, { lw: 0 });
      else rect(x + 0.4, 45, 3.4, 1.4, 0.7, { lw: 0 });
      line(x, 39, x, 46.2, B);
    }
    for (const i of [0, 1, 3, 4, 5, 7, 8, 10, 11]) rect(10.6 + i * 4, 39, 2.6, 4.2, B, { lw: 0 });
    for (const x of [9, 55]) rect(x, 47, 4, 10, (u) => (u < x + 1.5 ? 0.8 : 0.3));
    flower(21, 51.5, W, 0.9); flower(47, 51.5, 0.3, 0.9); flower(34, 50.5, 0.65, 0.9);
    for (const [x, y] of [[27, 49], [40, 53], [16, 54], [52, 49], [28, 54.5]]) ell(x, y, 1.1, 1.1, W, { lw: 1 });
    for (let k = 0; k < 4; k++) {
      const q = ((t + k * 12) % 48) / 48;
      const x = [14, 27, 43, 53][k] + 2 * Math.sin(q * 9 + k), y = 15 - q * 9, c = k % 2 ? B : W;
      ell(x, y, 2.2, 1.7, c, { lw: 1 });
      if (k % 2) { seg(x + 1.6, y, x + 1.6, y - 7, 0.6, 0.6, B, { lw: 0 }); path([[x + 1.6, y - 7], [x + 4.5, y - 4.5], [x + 4, y - 2.5]], 0.9, 0.3, B, { lw: 0 }); }
      else {
        ell(x + 5, y - 1, 2.2, 1.7, c, { lw: 1 });
        line(x + 1.8, y - 0.5, x + 1.8, y - 7, B, 2); line(x + 6.8, y - 1.5, x + 6.8, y - 8, B, 2); line(x + 1.8, y - 7, x + 6.8, y - 8, B, 4);
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill(-1);
    scene(t, t * Math.PI * 2 / N);
    for (let i = 0; i < S * S; i++) out[i] = g[i] < 0 ? 0 : g[i] ? 0xfffbffff : 0xff1a1010;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_piano_mono;
},
function(){
const chupacabra_mono = (() => {
  // 赤目のチュパカブラ　1bit 12fps 48コマ
  const K = 2.0022, OX = 10.07, OY = 16.5;
  const S = 156, N = 48, B = 0, W = 1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Int8Array(S * S);
  const M = new Uint8Array(S * S);
  const list = new Int32Array(S * S);
  const BM = [0,32,8,40,2,34,10,42,48,16,56,24,50,18,58,26,12,44,4,36,14,46,6,38,60,28,52,20,62,30,54,22,3,35,11,43,1,33,9,41,51,19,59,27,49,17,57,25,15,47,7,39,13,45,5,37,63,31,55,23,61,29,53,21];
  const DISC = [[], [[1,0],[-1,0],[0,1],[0,-1]], [], []];
  for (let r = 2; r <= 3; r++) for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + (r > 2 ? 1 : 0)) DISC[r].push([x, y]);

  function shade(i, x, y, v) {
    g[i] = v >= 0.9 ? 1 : v <= 0.08 ? 0 : v > (BM[(y & 7) * 8 + (x & 7)] + 0.5) / 64 ? 1 : 0;
  }
  // 図形を塗り、外周に主線を引く。lw=線の太さ(px)、lc=線の色、on=既存の絵の上だけ
  let n = 0;
  // 1行ぶんの区間[a,b]を塗り対象に加える
  function span(y, a, b, on) {
    let x = Math.ceil(a * K + OX - 0.5), e = Math.floor(b * K + OX - 0.5);
    if (x < 1) x = 1;
    if (e > S - 2) e = S - 2;
    for (let i = y * S + x; x <= e; x++, i++) {
      if (M[i] || (on && g[i] < 0)) continue;
      M[i] = 1; list[n++] = i;
    }
  }
  const rowA = v => Math.max(1, Math.ceil(v * K + OY - 0.5));
  const rowB = v => Math.min(S - 2, Math.floor(v * K + OY - 0.5));
  function finish(tone, o) {
    const lw = o.lw === undefined ? 2 : o.lw, lc = o.lc || 0, on = o.on;
    if (lw > 0) {
      const d = DISC[lw];
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (M[i - 1] && M[i + 1] && M[i - S] && M[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let q = 0; q < d.length; q++) {
          const u = x + d[q][0], v = y + d[q][1];
          if (u < 1 || v < 1 || u > S - 2 || v > S - 2) continue;
          const j = v * S + u;
          if (!M[j] && (!on || g[j] >= 0)) g[j] = lc;
        }
      }
    }
    if (typeof tone === "function") {
      for (let k = 0; k < n; k++) {
        const i = list[k], x = i % S, y = (i / S) | 0;
        const v = tone((x + 0.5 - OX) / K, (y + 0.5 - OY) / K, x, y);
        if (v >= 0) shade(i, x, y, v);
        M[i] = 0;
      }
    } else {
      for (let k = 0; k < n; k++) {
        const i = list[k];
        if (tone >= 0) shade(i, i % S, (i / S) | 0, tone);
        M[i] = 0;
      }
    }
    n = 0;
  }
  function raster(x0, y0, x1, y1, test, tone, o) {
    o = o || {};
    const ax = Math.max(1, Math.floor(x0 * K + OX) - 1), bx = Math.min(S - 2, Math.ceil(x1 * K + OX) + 1);
    const by = rowB(y1);
    for (let y = rowA(y0); y <= by; y++) {
      const dy = (y + 0.5 - OY) / K;
      for (let x = ax; x <= bx; x++) {
        const i = y * S + x;
        if (o.on && g[i] < 0) continue;
        if (!test((x + 0.5 - OX) / K, dy)) continue;
        M[i] = 1; list[n++] = i;
      }
    }
    finish(tone, o);
  }
  function ell(cx, cy, rx, ry, tone, o) {
    o = o || {};
    const by = rowB(cy + ry);
    for (let y = rowA(cy - ry); y <= by; y++) {
      const b = ((y + 0.5 - OY) / K - cy) / ry, h = rx * Math.sqrt(Math.max(0, 1 - b * b));
      span(y, cx - h, cx + h, o.on);
    }
    finish(tone, o);
  }
  // 左上から光が当たる丸み
  function lit(cx, cy, rx, ry, base, amp) {
    const a = amp === undefined ? 0.7 : amp;
    return (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return Math.max(0.1, Math.min(1, base + (v - 0.35) * a));
    };
  }
  function ball(cx, cy, rx, ry, base, o, amp) { ell(cx, cy, rx, ry, lit(cx, cy, rx, ry, base, amp), o); }
  function poly(p, tone, o) {
    o = o || {};
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const by = rowB(hi), xs = [];
    for (let y = rowA(lo); y <= by; y++) {
      const v = (y + 0.5 - OY) / K;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > v) !== (b[1] > v)) xs.push((b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((c, d) => c - d);
      for (let k = 0; k + 1 < xs.length; k += 2) span(y, xs[k], xs[k + 1], o.on);
    }
    finish(tone, o);
  }
  function rect(x, y, w, h, tone, o) {
    raster(x, y, x + w, y + h, (u, v) => u >= x && u < x + w && v >= y && v < y + h, tone, o);
  }
  function rr(x, y, w, h, r, tone, o) {
    raster(x, y, x + w, y + h, (u, v) => {
      if (u < x || u > x + w || v < y || v > y + h) return false;
      const a = u - Math.max(x + r, Math.min(x + w - r, u)), b = v - Math.max(y + r, Math.min(y + h - r, v));
      return a * a + b * b <= r * r;
    }, tone, o);
  }
  // 折れ線に太さを持たせた面（r0から r1へ細くなる）
  function path(p, r0, r1, tone, o) {
    o = o || {};
    const m = p.length - 1;
    for (let k = 0; k < m; k++) {
      const u = p[k], v = p[k + 1], dx = v[0] - u[0], dy = v[1] - u[1], len = dx * dx + dy * dy || 1;
      const ra = r0 + (r1 - r0) * k / m, rb = r0 + (r1 - r0) * (k + 1) / m, R = Math.max(ra, rb);
      const ax = Math.max(1, Math.floor((Math.min(u[0], v[0]) - R) * K + OX)), bx = Math.min(S - 2, Math.ceil((Math.max(u[0], v[0]) + R) * K + OX));
      const by = rowB(Math.max(u[1], v[1]) + R);
      for (let y = rowA(Math.min(u[1], v[1]) - R); y <= by; y++) {
        const py = (y + 0.5 - OY) / K - u[1];
        for (let x = ax, i = y * S + ax; x <= bx; x++, i++) {
          if (M[i] || (o.on && g[i] < 0)) continue;
          const px = (x + 0.5 - OX) / K - u[0];
          let t = (px * dx + py * dy) / len;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = px - t * dx, ey = py - t * dy, r = ra + (rb - ra) * t;
          if (ex * ex + ey * ey <= r * r) { M[i] = 1; list[n++] = i; }
        }
      }
    }
    finish(tone, o);
  }
  function seg(x0, y0, x1, y1, r0, r1, tone, o) { path([[x0, y0], [x1, y1]], r0, r1, tone, o); }
  function bez(x0, y0, cx, cy, x1, y1, n) {
    const p = [];
    n = n || 10;
    for (let k = 0; k <= n; k++) {
      const t = k / n, u = 1 - t;
      p.push([u * u * x0 + 2 * u * t * cx + t * t * x1, u * u * y0 + 2 * u * t * cy + t * t * y1]);
    }
    return p;
  }
  // 画素幅wの線（主線なし）
  function brush(x, y, c, w) {
    const ax = Math.round(x - w / 2), ay = Math.round(y - w / 2);
    for (let j = ay; j < ay + w; j++) for (let i = ax; i < ax + w; i++) if (i > 0 && j > 0 && i < S - 1 && j < S - 1) g[j * S + i] = c;
  }
  function line(x0, y0, x1, y1, c, w) {
    const ax = x0 * K + OX, ay = y0 * K + OY, bx = x1 * K + OX, by = y1 * K + OY;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let k = 0; k <= n; k++) brush(ax + (bx - ax) * k / n, ay + (by - ay) * k / n, c, w || 1);
  }
  function stroke(p, c, w) { for (let k = 0; k < p.length - 1; k++) line(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], c, w); }
  function curve(x0, y0, cx, cy, x1, y1, c, w) { stroke(bez(x0, y0, cx, cy, x1, y1, 12), c, w); }
  function dot(x, y, c, w) { brush(x * K + OX, y * K + OY, c, w || 2); }
  // 縁取り付きの白い小粒
  function bit(x, y, r) { ell(x, y, r, r, W, { lw: 1 }); }
  function sparkle(x, y, r) {
    const a = r * 0.28;
    poly([[x, y - r], [x + a, y - a], [x + r, y], [x + a, y + a], [x, y + r], [x - a, y + a], [x - r, y], [x - a, y - a]], W, { lw: 1 });
  }

  function scene(t, ph) {
    const u = t % 24;
    let jump = 0, squash = 0;
    if (u >= 6 && u < 18) jump = 5 * Math.sin(Math.PI * (u - 6) / 12);
    else if (u >= 3 && u < 6) squash = 2;
    else if (u >= 18 && u < 21) squash = 21 - u;
    const y = -jump + squash, legs = jump > 0 ? 3 : 0, snarl = u >= 18 || u < 2;
    ell(34, 61.5, 17 - jump * 0.8, 1.4, 0.3, { lw: 0 });
    const spikes = [[14, 22, 6, 18], [12, 31, 4, 30], [14, 41, 6, 43], [54, 22, 62, 18], [56, 31, 64, 30], [54, 41, 62, 43]];
    for (const [bx, by, tx, ty] of spikes) {
      const d = bx < 34 ? 6 : -6;
      poly([[bx + d, by - 4 + y], [tx, ty - 3 + y], [bx + d, by + 4 + y]], 0.22);
      line(bx + d * 0.6, by - 2 + y, tx - d * 0.1, ty - 2.5 + y, W);
    }
    poly([[27, 14 + y], [34, 3 + y], [41, 14 + y]], 0.22); line(34, 5 + y, 31, 11 + y, W);
    path([[53, 45 + y], [59, 51 + y], [63, 46 + y - legs]], 3, 1, 0.5);
    ball(34, 43 + y, 14 + squash * 0.5, 12 - squash * 0.5, 0.48);
    ball(34, 46 + y, 8, 8 - squash * 0.5, 0.82, { lw: 1 });
    for (const v of [43, 46.5, 50]) curve(28, v + y, 34, v + 2 + y, 40, v + y, B);
    for (const s of [-1, 1]) {
      ball(34 + s * 15, 48 + y - legs, 7 + squash * 0.5, 7, 0.52);
      seg(34 + s * 17, 51 + y - legs, 34 + s * 15, 57 + y - legs * 1.5, 3, 2.5, 0.45);
      ell(34 + s * 16, 58 + y - legs * 1.5, 6, 2.6, 0.55);
      for (let k = -1; k <= 1; k++) { const x = 34 + s * 16 + k * 4, v = 58.5 + y - legs * 1.5; poly([[x - 1.2, v], [x + 1.2, v], [x + s * 0.3, v + 3]], W, { lw: 1 }); }
      const hx = 34 + s * 7, hy = (jump > 0 ? 50 : 54) + y - legs;
      seg(34 + s * 11, 40 + y, hx + s, hy - 4, 3.3, 2.7, 0.62);
      ball(hx, hy - 2, 3.5, 2.9, 0.65);
      for (let k = -1; k <= 1; k++) poly([[hx + k * 2.3 - 0.9, hy], [hx + k * 2.3 + 0.9, hy], [hx + k * 2.3, hy + 3.2]], W, { lw: 1 });
    }
    for (const s of [-1, 1]) {
      const d = jump > 5 ? 2 : 0;
      poly([[34 + s * 9, 17 + y], [34 + s * 26, 6 + y + d], [34 + s * 17, 25 + y]], 0.5);
      poly([[34 + s * 13, 17 + y], [34 + s * 22, 10.5 + y + d], [34 + s * 16, 21 + y]], 0.2, { lw: 1 });
    }
    ball(34, 24 + y, 18, 13, 0.6);
    for (const [a, b] of [[-6, -9], [0, -10], [5, -8], [-14, 3], [13, 4], [-3, -6]]) { ell(34 + a, 24 + b + y, 1.1, 0.9, 0.2, { lw: 0 }); dot(34 + a - 0.3, 23.4 + b + y, W, 1); }
    ell(34, 31 + y, 9.5, 6, 0.85, { lw: 0 });
    for (const s of [-1, 1]) {
      const ex = 34 + s * 8.5, ey = 22 + y;
      ell(ex, ey, 6.5, 6, B, { lw: 0 });
      ell(ex, ey, 5, 4.6, W, { lw: 0 });
      ell(ex - s * 0.6, ey, u % 8 < 4 ? 3.2 : 2.6, 3.6, 0.3, { lw: 0 });
      ell(ex - s * 0.6, ey, 1.2, 3.2, B, { lw: 0 });
      ell(ex - s * 0.6 - 1.4, ey - 1.6, 1.1, 1.1, W, { lw: 0 });
      seg(ex + s * 6, ey - 8, ex - s * 5, ey - 4.5, 1, 1.3, B, { lw: 0 });
      if (u % 8 < 4) sparkle(ex + s * 11, ey - 1, 2.5);
    }
    dot(32.3, 29 + y, B, 2); dot(35.7, 29 + y, B, 2);
    const mh = snarl ? 5 : 2.4;
    poly([[25.5, 31.5 + y], [42.5, 31.5 + y], [39, 33 + mh + y], [29, 33 + mh + y]], B);
    if (snarl) ell(34, 36.5 + y, 3.2, 1.4, 0.5, { lw: 0 });
    for (const x of [28, 40]) poly([[x - 1.4, 32 + y], [x + 1.4, 32 + y], [x + (x < 34 ? 0.5 : -0.5), 37 + y]], W, { lw: 0 });
    for (const x of [31.5, 34, 36.5]) poly([[x - 1, 32 + y], [x + 1, 32 + y], [x, 34 + y]], W, { lw: 0 });
    if (u >= 18 && u < 22) for (const s of [-1, 1]) { const d = (u - 18) * 3; bit(34 + s * (21 + d), 59, 1.8); bit(34 + s * (24 + d), 57, 1.1); }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    g.fill(-1);
    scene(t, t * Math.PI * 2 / N);
    for (let i = 0; i < S * S; i++) out[i] = g[i] < 0 ? 0 : g[i] ? 0xfffbffff : 0xff1a1010;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return chupacabra_mono;
}
]);
