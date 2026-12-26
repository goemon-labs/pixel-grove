window.pixelBatch("5821-mono",[
function(){
const pecking_hens_mono = (() => {
  // つつきニワトリの板　1bit 12fps 48コマ
  const K = 2.1402, OX = 2.33, OY = -9.14;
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
    const a = ph * 2;
    const bx = 33 + Math.cos(a) * 11, by = 56 + Math.sin(a) * 3;
    seg(55, 42, 63, 49, 3.5, 3.5, 0.45); ball(62.5, 49, 2.8, 2.8, 0.6);
    ell(33, 43, 29, 10, 0.25); rect(4, 39, 58, 4, 0.25, { lw: 0 });
    ell(33, 39, 29, 10, (x, y, px, py) => ((px % 6 === 0 && py % 3 === 0 && x > 40) || (px * 5 + py * 9) % 47 === 0 ? B : W));
    ell(33, 39, 25.5, 8, -1, { lw: 1 }); 
    curve(10, 42, 22, 47, 40, 46, B); curve(16, 33, 30, 29.5, 50, 33, B); curve(21, 45, 26, 42, 34, 45, B);
    const hens = [[35, 33, 1, 0], [50, 42, -1, 1], [16, 42, 1, 2]];
    for (const x of [14, 33, 52]) line(x, x === 33 ? 52 : 50, bx, by, B, 2);
    for (const [cx, cy] of [[31, 41], [34, 43], [37, 40], [29, 44], [33, 46]]) ell(cx, cy, 0.9, 0.7, B, { lw: 0 });
    hens.forEach(([x, y, d, c], i) => {
      const base = [0.97, 0.16, 0.56][c], mark = c === 1 ? W : B;
      const peck = Math.max(0, Math.cos(a - i * Math.PI * 2 / 3));
      const p = peck > 0.55 ? (peck - 0.55) / 0.45 : 0;
      ell(x, y + 4.5, 8, 1.8, 0.35, { lw: 0 });
      line(x - 1, y + 2, x - 1, y + 5.5, B, 2); line(x + 2, y + 2, x + 2, y + 5.5, B, 2);
      poly([[x - d * 4, y - 3], [x - d * 11, y - 11 - p * 3], [x - d * 10, y - 4], [x - d * 12.5, y - 2], [x - d * 5, y + 2]], base * 0.8 + 0.05);
      line(x - d * 6, y - 3, x - d * 10, y - 8.5 - p * 2, mark);
      ball(x - d, y - 2, 7.2, 5.7, base, undefined, 0.45);
      curve(x - d * 5.5, y - 3, x - d * 2, y + 2.5, x + d * 2.5, y - 2, mark);
      curve(x - d * 4, y - 3, x - d * 2, y - 0.5, x + d * 0.5, y - 3, mark);
      const hx = x + d * (5 + p * 4), hy = y - 11 + p * 11;
      seg(x + d * 3, y - 3, hx, hy, 2.9, 2.5, base);
      ell(hx - d, hy - 4.5, 1.6, 1.6, 0.25, { lw: 1 }); ell(hx + d, hy - 4, 1.3, 1.3, 0.25, { lw: 1 });
      ball(hx, hy, 4, 3.8, base, undefined, 0.4);
      poly([[hx + d * 3, hy - 1.3], [hx + d * 7.5, hy + 1 + p], [hx + d * 3, hy + 2.3]], c === 0 ? 0.5 : W);
      ell(hx + d * 1.2, hy - 0.6, 1.3, 1.3, W, { lw: 0 }); dot(hx + d * 1.4, hy - 0.6, B, 2);
      ell(hx + d * 2, hy + 3.6, 1, 1.4, 0.25, { lw: 1 });
      if (p > 0.85) sparkle(x + d * 15, y + 4, 3);
    });
    ball(bx, by, 6.2, 6.2, 0.35);
    ell(bx - 2, by - 2.4, 1.6, 1.2, W, { lw: 0 });
    rect(bx - 1.5, by - 7.5, 3, 2.2, 0.8, { lw: 1 });
    for (let k = 1; k <= 3; k++) bit(33 + Math.cos(a - k * 0.35) * 11, 63 + Math.sin(a - k * 0.35), 0.9 - k * 0.15);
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
return pecking_hens_mono;
},
function(){
const jai_alai_mono = (() => {
  // 曲がった籠のハイアライ　1bit 12fps 48コマ
  const K = 2.1651, OX = 5.31, OY = 4.54;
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
    const u = t % 16, fly = u < 8 ? u / 8 : (16 - u) / 8;
    const swing = u < 2 ? 1 : u < 4 ? 0.6 : u > 13 ? (u - 13) / 3 * -0.6 : 0;
    poly([[53, 5], [59, 5], [63, 9], [63, 59], [53, 59]], (x, y) => (x > 59 ? 0.15 : (y % 6 < 0.6 || (x + Math.floor(y / 6) * 3) % 7 < 0.6) ? 0.15 : 0.55));
    rect(53, 39.5, 6, 2.4, W, { lw: 1 });
    rect(3, 60, 61, 3.2, (x) => (x % 9 < 0.7 ? 0 : 0.8));
    const lx = swing * 2;
    seg(17 + lx, 44, 10, 57, 3.7, 2.9, 0.95);
    seg(22 + lx, 44, 28, 57, 3.7, 2.9, 0.75);
    ball(9, 59, 4.7, 2.4, 0.3); ball(30, 59, 4.7, 2.4, 0.3);
    seg(17 + lx, 33, 8, 39 - swing * 4, 3.1, 2.4, 0.78);
    poly([[14 + lx, 28], [25 + lx, 28], [26 + lx, 44], [14 + lx, 44]], (x) => 0.42 - (x - 14 - lx) / 60);
    rect(14 + lx, 41, 12.5, 3, W, { lw: 1 });
    line(16 + lx, 30, 23 + lx, 40, W, 3);
    ball(20 + lx, 19, 8.2, 8.2, 0.95, undefined, 0.35);
    poly([[11 + lx, 17], [14.5 + lx, 17], [13 + lx, 25]], 0.2, { lw: 0 });
    ball(20 + lx, 12.5, 9.2, 4.2, 0.35); rect(23 + lx, 14.5, 8.5, 2, 0.25, { lw: 1 });
    curve(14 + lx, 11, 19 + lx, 8.5, 25 + lx, 11, W);
    ell(24 + lx, 20.3, 1.1, 1.8, B, { lw: 0 }); line(22 + lx, 17.3, 26 + lx, 18.2, B, 2);
    line(23.5 + lx, 24.5, 26.5 + lx, 24, B, 2); curve(27.5 + lx, 19, 29.5 + lx, 22, 27.5 + lx, 22.5, B);
    const sx = 24 + lx, sy = 32;
    const ang = swing > 0 ? -0.35 - swing * 0.75 : -0.35 - swing * 1.2;
    const ex = sx + Math.cos(ang * 0.6 + 0.3) * 9, ey = sy + Math.sin(ang * 0.6 + 0.3) * 9;
    seg(sx, sy, ex, ey, 3.3, 2.7, 0.92);
    seg(sx, sy, sx + (ex - sx) * 0.4, sy + (ey - sy) * 0.4, 3.7, 3.5, 0.4);
    const c = Math.cos(ang), s = Math.sin(ang);
    const rot = (p, q) => [ex + p * c - q * s, ey + p * s + q * c];
    poly([rot(-3, -3), rot(5, -2), rot(11, -3), rot(17, -8), rot(19, -13), rot(21.5, -7), rot(17.5, 0), rot(10, 4.2), rot(1, 3.2), rot(-3, 2)], (x, y, px, py) => ((px + py) % 5 === 0 ? 0.2 : 0.85));
    stroke([rot(-2, 0), rot(9, 1), rot(16, -3), rot(19.5, -9)], B, 2);
    for (let k = 0; k < 5; k++) { const p = rot(2 + k * 3.4, 3 - k * 0.6), q = rot(4 + k * 3.4, -2 - k * 1.5); line(p[0], p[1], q[0], q[1], B); }
    const tip = rot(14, -2);
    const bx = u < 1 || u > 15 ? tip[0] : tip[0] + (50 - tip[0]) * fly;
    const by = u < 8 ? tip[1] + (24 - tip[1]) * fly : 24 + (tip[1] - 24) * (1 - fly) - Math.sin((1 - fly) * Math.PI) * 8;
    const dir = u < 8 ? -1 : 1;
    if (u > 1 && u !== 8) for (const o of [-1.6, 1.6]) line(bx + dir * 4, by + o, bx + dir * 9, by + o + (u < 8 ? 2 : -1), B, 1);
    ball(bx, by, 2.9, 2.9, 0.92);
    curve(bx - 2, by - 1, bx, by + 1, bx + 2, by - 1, B);
    if (u >= 8 && u < 11) for (let k = 0; k < 6; k++) {
      const q = Math.PI * 0.5 + k * Math.PI / 5, d = 4 + (u - 8) * 2;
      seg(52 + Math.cos(q) * d, 24 + Math.sin(q) * d, 52 + Math.cos(q) * (d + 3), 24 + Math.sin(q) * (d + 3), 0.9, 0.3, W, { lw: 1 });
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
return jai_alai_mono;
},
function(){
const kulfi_mono = (() => {
  // 棒つき濃厚クルフィ　1bit 12fps 48コマ
  const K = 2.1906, OX = 1.33, OY = 2.11;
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
    const by = Math.sin(ph * 2);
    seg(27, 48 + by, 20, 61 + by, 3.1, 3.1, (x, y) => (Math.abs(Math.sin(x * 2.6 + y)) < 0.15 ? 0.3 : 0.72));
    const cone = [[38, 5], [41, 6], [46, 16], [50, 29], [50, 42], [44, 50], [34, 52], [23, 48], [20, 43], [24, 30], [30, 16], [35, 7]].map(p => [p[0], p[1] + by]);
    poly(cone, (x, y, px, py) => {
      const mid = 33 - (y - 30) * 0.08;
      if ((px * 11 + py * 7) % 61 === 0) return 0.35;
      return Math.max(0.35, Math.min(1, 1.08 - Math.max(0, x - mid) / 24 - Math.max(0, mid - x) / 70));
    });
    curve(34, 14 + by, 29, 24 + by, 26, 39 + by, W, 3);
    curve(40, 17 + by, 46, 30 + by, 45.5, 40 + by, B);
    ell(34, 48 + by, 13.5, 3, 0.75, { lw: 1 });
    const nuts = [[37, 10, 2], [33, 17, 1], [42, 20, 2], [36, 26, 1], [29, 31, 2], [44, 32, 1], [39, 37, 2], [32, 42, 1], [46, 42, 2], [27, 43, 1], [41, 46, 1], [39, 15, 1]];
    nuts.forEach(([x, y, s], i) => {
      poly([[x, y + by], [x + s + 1, y - 0.6 + by], [x + s + 1.6, y + s + by], [x + 0.6, y + s + 0.6 + by]], i % 2 ? B : 0.45, { lw: 1 });
      dot(x + 0.9, y + 0.6 + by, W, 1);
    });
    for (const [x, y] of [[31, 23], [41, 29], [25, 38], [35, 33], [43, 25]]) line(x, y + by, x + 1.8, y - 1 + by, B, 1);
    const u = t % 48, slide = u < 24 ? u / 24 : 1, dy = 37 + slide * 8 + by;
    if (u < 30) {
      path(bez(26, 36 + by, 21.5, 40 + by, 22.5, dy, 8), 1, 1, W, { lw: 1 });
      ball(22.5, dy + 1, 1.7 + slide * 0.8, 2.2 + slide, 0.9);
    } else {
      path(bez(26, 36 + by, 21.5, 40 + by, 22.5, 45 + by, 8), 1, 0.6, W, { lw: 1 });
      const q = (u - 30) / 12;
      if (q < 1) {
        const y = 48 + q * q * 13;
        poly([[19.8, y - 0.5], [22, y - 6], [24.2, y - 0.5]], W);
        ball(22, y, 2.3, 2.7, 0.9);
        ell(22, y - 1.6, 1.4, 1.4, W, { lw: 0 });
      } else ell(22, 63, 4 + (u - 42) * 0.4, 1.5, W);
    }
    for (let k = 0; k < 4; k++) {
      const q = ((t + k * 12) % 48) / 48, side = k % 2 ? 1 : -1;
      const x = 35 + side * (20 + Math.sin(q * Math.PI) * 3), y = 50 - q * 30;
      const len = 4 + Math.sin(q * Math.PI) * 7, p = [];
      for (let j = 0; j <= 6; j++) { const v = y - len * j / 6; p.push([x + 2.2 * Math.sin(v * 0.55 + k), v]); }
      path(p, 1.2, 0.4, W, { lw: 1 });
    }
    if (t % 24 < 8) sparkle(15, 18, t % 24 < 4 ? 5 : 3.5);
    if ((t + 12) % 24 < 8) sparkle(54, 12, 3.5);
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
return kulfi_mono;
},
function(){
const clouded_leopard_mono = (() => {
  // 雲模様のウンピョウ　1bit 12fps 48コマ
  const K = 1.96, OX = 12.9, OY = 7.3;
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
    const sway = Math.sin(ph * 2);
    const breathe = 0.6 + 0.6 * Math.sin(ph * 3);
    const yawn = t >= 18 && t < 34 ? Math.min(1, Math.min(t - 17, 34 - t) / 5) : 0;
    seg(12, 47, 7, 58, 2.5, 1.3, 0.35); seg(56, 44, 62, 35, 2.1, 1, 0.35);
    seg(4, 47, 63, 44, 4.6, 3.9, (x, y) => (Math.abs(Math.sin(y * 2.2 + Math.sin(x * 0.5) * 1.5)) < 0.22 ? 0.1 : y < 44.5 ? 0.6 : 0.32));
    for (const [x, y, s] of [[7, 59, 1], [62, 34, -1], [59, 52, 1]]) {
      for (const [a, b, rx, ry] of [[0, -1, 4, 2.4], [s * 2, 2.4, 3, 2]]) { ell(x + a, y + b, rx, ry, 0.55); line(x + a - rx * 0.7, y + b, x + a + rx * 0.7, y + b, B); }
    }
    const spot = (x, y, rx, ry) => {
      ell(x, y, rx, ry, B, { lw: 0, on: true });
      ell(x - 0.8, y - 0.3, rx - 1.2, ry - 1.1, 0.5, { lw: 0, on: true });
    };
    ball(36, 33 - breathe * 0.5, 18, 11 + breathe * 0.5, 0.88, undefined, 0.45);
    ball(48, 36, 10.2, 9.2, 0.84, { lw: 1 }, 0.45);
    spot(37, 26.5 - breathe, 4.8, 3.6); spot(47.5, 27.5 - breathe, 4.6, 4.1); spot(55, 35, 3.3, 4.5); spot(41, 35, 4.6, 3.6); spot(49, 41, 4.2, 3.1); spot(31, 33, 2.8, 2.6);
    const tail = [];
    for (let k = 0; k <= 9; k++) { const q = k / 9; tail.push([53 + Math.sin(q * 2.4) * 6 + sway * 5 * q * q, 37 + q * 23 - q * q]); }
    path(tail, 3.9, 3.9, 0.88);
    for (const q of [0.3, 0.5, 0.68, 0.85]) {
      const x = 53 + Math.sin(q * 2.4) * 6 + sway * 5 * q * q, y = 37 + q * 22;
      seg(x - 4, y - 1, x + 4, y + 1, 1.4, 1.4, B, { lw: 0, on: true });
    }
    ell(tail[9][0], tail[9][1], 3.9, 3.9, B, { lw: 0 });
    seg(44, 39, 36, 45, 4.6, 3.6, 0.8); ell(35, 45.3, 4.7, 3.2, W);
    const hx = 19, hy = 30 - yawn * 2;
    for (const s of [-1, 1]) { ball(hx + s * 10, hy - 10, 4.6, 4.6, 0.82); ell(hx + s * 10, hy - 10, 2.5, 2.5, B, { lw: 0 }); ell(hx + s * 10, hy - 9.4, 1.1, 1.1, 0.6, { lw: 0 }); }
    ball(hx, hy, 13.8, 11.8, 0.93, undefined, 0.35);
    seg(hx - 2.2, hy - 11, hx - 3, hy - 6, 1.1, 0.4, B, { lw: 0 }); seg(hx + 2.2, hy - 11, hx + 3, hy - 6, 1.1, 0.4, B, { lw: 0 }); line(hx, hy - 10, hx, hy - 7, B);
    for (const s of [-1, 1]) { seg(hx + s * 13, hy + 1, hx + s * 8, hy + 2, 1, 0.3, B, { lw: 0 }); seg(hx + s * 12, hy + 4.2, hx + s * 9, hy + 5, 0.9, 0.3, B, { lw: 0 }); seg(hx + s * 9, hy - 7, hx + s * 7, hy - 5.5, 1.2, 0.6, B, { lw: 0 }); }
    ell(hx, hy + 5, 7.2, 4.6 + yawn, W, { lw: 0 });
    for (const s of [-1, 1]) {
      const ex = hx + s * 5.5, ey = hy - 1;
      ell(ex, ey, 3.8, 3.2, W, { lw: 0 });
      if (yawn > 0.3 || (t >= 42 && t < 45)) curve(ex - 2.8, ey, ex, ey + 2.6, ex + 2.8, ey, B, 2);
      else {
        ell(ex, ey, 2.9, 2.8, B, { lw: 0 });
        ell(ex, ey, 1.9, 1.9, 0.7, { lw: 0 });
        ell(ex, ey, 0.7, 2, B, { lw: 0 });
        dot(ex - 1, ey - 1, W, 2);
      }
    }
    poly([[hx - 2.6, hy + 2], [hx + 2.6, hy + 2], [hx, hy + 4.6]], 0.35, { lw: 1 });
    if (yawn > 0) {
      const mh = 1 + yawn * 3.5;
      ell(hx, hy + 6 + yawn * 2, 3 + yawn * 2, mh, B);
      ell(hx, hy + 7 + yawn * 3, 2 + yawn, mh * 0.35, 0.6, { lw: 0 });
      if (yawn > 0.5) for (const s of [-1, 1]) { poly([[hx + s * 3.8, hy + 4.5], [hx + s * 2, hy + 4.5], [hx + s * 2.8, hy + 7.4]], W, { lw: 0 }); dot(hx + s * 2.2, hy + 8.6 + yawn, W, 2); }
    } else {
      line(hx, hy + 4.4, hx, hy + 5.6, B);
      curve(hx - 3.2, hy + 6, hx - 1, hy + 7.8, hx, hy + 5.4, B); curve(hx + 3.2, hy + 6, hx + 1, hy + 7.8, hx, hy + 5.4, B);
    }
    for (const s of [-1, 1]) { line(hx + s * 6, hy + 4, hx + s * 17, hy + 2, B); line(hx + s * 6, hy + 6, hx + s * 16, hy + 7.5, B); for (const k of [0, 1]) dot(hx + s * (4 + k * 1.4), hy + 4.6 + k * 0.9, B, 1); }
    seg(27, 39, 20, 45, 4.1, 3.6, 0.9); ell(19, 45.3, 4.7, 3.2, W);
    for (const x of [17.5, 20.5, 33.5, 36.5]) line(x, 45.5, x, 47.8, B);
    if (yawn > 0.6) sparkle(39, 12, 4);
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
return clouded_leopard_mono;
},
function(){
const weapon_wheel_mono = (() => {
  // 武器の円形選択盤　1bit 12fps 48コマ
  const K = 2.1402, OX = 5.39, OY = 5.39;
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
    const sel = Math.floor(t / 12) % 4, u = t % 12;
    const pop = u < 1 ? 1 : u < 2 ? 3 : u < 10 ? 2 : 1;
    const dirs = [[0, -1], [1, 0], [0, 1], [-1, 0]];
    const icon = [
      (x, y) => {
        poly([[x + 7, y - 8], [x + 8, y - 4], [x, y + 4], [x - 4, y], [x + 4, y - 7]], W, { lw: 1 });
        line(x + 6, y - 6, x - 1, y + 1, B);
        seg(x - 6, y - 2, x + 1.5, y + 5, 1.4, 1.4, 0.55, { lw: 1 }); seg(x - 3, y + 2.5, x - 6, y + 5.5, 1.3, 1.3, B, { lw: 0 }); ell(x - 6.5, y + 6, 1.7, 1.7, W, { lw: 1 });
      },
      (x, y) => {
        line(x - 3, y - 8, x - 3, y + 8, B, 1);
        path(bez(x - 3, y - 8, x + 10, y, x - 3, y + 8, 12), 1.7, 1.7, B, { lw: 1, lc: 1 });
        seg(x - 7, y, x + 5, y, 0.7, 0.7, W, { lw: 1 }); poly([[x + 4, y - 2.8], [x + 9, y], [x + 4, y + 2.8]], W, { lw: 1 });
        for (const s of [-1, 1]) poly([[x - 8, y + s * 2.8], [x - 5, y + s * 0.3], [x - 3.5, y + s * 0.3], [x - 6, y + s * 2.8]], W, { lw: 1 });
      },
      (x, y) => {
        seg(x - 8, y + 4.5, x + 1, y - 1, 1.5, 1.5, 0.3, { lw: 1 });
        path(bez(x, y - 1, x - 1.5, y - 7.5, x + 4, y - 7.5, 6), 1, 0.7, W, { lw: 1 }); path(bez(x + 2, y + 2, x + 9.5, y + 2.5, x + 9, y - 4, 6), 1, 0.7, W, { lw: 1 });
        ball(x + 4, y - 2, 4.2, 4.2, 0.65, { lw: 1 }); dot(x + 2.6, y - 3.6, W, 3);
      },
      (x, y) => {
        ell(x - 1, y + 2, 6.2, 6.2, B, { lw: 1, lc: 1 });
        curve(x - 4.5, y + 2, x - 4.5, y - 2, x - 1, y - 2, W, 2);
        rect(x + 1, y - 5.5, 4.4, 3.2, 0.55, { lw: 1 });
        curve(x + 3, y - 6, x + 3.5, y - 9.5, x + 6, y - 8.5, B, 2);
        sparkle(x + 6.5, y - 8.5, t % 4 < 2 ? 3.6 : 2.4);
      }
    ];
    const sector = i => {
      const on = i === sel, [dx, dy] = dirs[i];
      const ox = on ? dx * pop : 0, oy = on ? dy * pop : 0;
      const base = Math.atan2(dy, dx), shape = [];
      for (const [r, dir] of [[28, 1], [7, -1]]) {
        const half = Math.PI / 4 - Math.asin(0.72 / r);
        for (let k = 0; k <= 12; k++) { const q = base + dir * half * (k / 6 - 1); shape.push([34 + ox + Math.cos(q) * r, 34 + oy + Math.sin(q) * r]); }
      }
      poly(shape, (x, y, px, py) => {
        const ax = x - ox - 34, ay = y - oy - 34, r = Math.sqrt(ax * ax + ay * ay);
        if (r > 25) return (px + py) % 4 === 0 ? 0.2 : 0.8;
        if (r > 23.6) return B;
        return on ? (r > 21.5 ? 0.7 : W) : 0.38 - (x + y - 68) / 260;
      });
      const ix = 34 + dx * 16.5 + ox, iy = 34 + dy * 16.5 + oy;
      if (!on) ell(ix, iy, 9.6, 9.6, 0.8, { lw: 0 });
      icon[i](ix, iy);
      if (on && u > 1) sparkle(34 + dx * 23 + ox + dy * 12, 34 + dy * 23 + oy - dx * 12, u % 4 < 2 ? 4 : 2.8);
    };
    for (let i = 0; i < 4; i++) if (i !== sel) sector(i);
    sector(sel);
    ball(34, 34, 7.6, 7.6, 0.8);
    ball(34, 34, 4.6, 4.6, 0.3, { lw: 1 });
    dot(32.4, 32.4, W, 3);
    const [dx, dy] = dirs[sel];
    poly([[34 + dx * 11, 34 + dy * 11], [34 + dx * 6 + dy * 3.4, 34 + dy * 6 - dx * 3.4], [34 + dx * 6 - dy * 3.4, 34 + dy * 6 + dx * 3.4]], W);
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
return weapon_wheel_mono;
},
function(){
const ornate_scabbard_mono = (() => {
  // 宝石を散らした剣の鞘　12fps・48コマ
  const S = 156, N = 48, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const THR = new Float32Array(64);
  [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].forEach((v, i) => { THR[i] = (v + 0.5) / 64; });
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const span = (f, a, b) => clamp((f - a) / (b - a), 0, 1);
  const ease = (p) => p * p * (3 - 2 * p);
  const lerp = (a, b, p) => a + (b - a) * p;
  const mod = (a, m) => ((a % m) + m) % m;
  let K = 2.3, OX = 78 - 34 * 2.3, OY = 78 - 34 * 2.3;
  function view(k, cx, cy) { K = k; OX = 78 - cx * k; OY = 78 - cy * k; }

  const mk = () => ({ v: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [];
  let cur = base, depth = 0, M = [1, 0, 0, 1, 0, 0];
  const post = [];

  // every drawing call ends up here: design coords -> device pixels
  function area(x0, y0, x1, y1, fn) {
    const a = M[0], b = M[1], c = M[2], d = M[3], e = M[4], f = M[5];
    let lx0 = 1e9, ly0 = 1e9, lx1 = -1e9, ly1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const x = k & 1 ? x1 : x0, y = k & 2 ? y1 : y0;
      const X = OX + K * (a * x + c * y + e), Y = OY + K * (b * x + d * y + f);
      if (X < lx0) lx0 = X; if (X > lx1) lx1 = X; if (Y < ly0) ly0 = Y; if (Y > ly1) ly1 = Y;
    }
    const xa = Math.max(1, Math.floor(lx0)), xb = Math.min(S - 2, Math.ceil(lx1));
    const ya = Math.max(1, Math.floor(ly0)), yb = Math.min(S - 2, Math.ceil(ly1));
    const det = a * d - b * c, ia = d / det, ib = -b / det, ic = -c / det, id = a / det;
    const buf = cur.v;
    for (let Y = ya; Y <= yb; Y++) {
      const dy = (Y + 0.5 - OY) / K - f;
      for (let X = xa; X <= xb; X++) {
        const dx = (X + 0.5 - OX) / K - e;
        const x = ia * dx + ic * dy, y = ib * dx + id * dy;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        const v = fn(x, y, X, Y);
        if (v === null || v === undefined) continue;
        buf[Y * S + X] = v < 0 ? 0 : v > 1 ? 1 : v;
        if (X < cur.x0) cur.x0 = X; if (X > cur.x1) cur.x1 = X;
        if (Y < cur.y0) cur.y0 = Y; if (Y > cur.y1) cur.y1 = Y;
      }
    }
  }
  const val = (v, x, y, X, Y) => typeof v === "function" ? v(x, y, X, Y) : v;
  function el(cx, cy, rx, ry, v) {
    if (!M[1] && !M[2] && M[0] === 1 && M[3] === 1) {
      const e = M[4], f = M[5], fnc = typeof v === "function", buf = cur.v;
      const Cy = OY + K * (cy + f), Cx = OX + K * (cx + e), Ry = ry * K, Rx = rx * K;
      const ya = Math.max(1, Math.ceil(Cy - Ry - 0.5)), yb = Math.min(S - 2, Math.floor(Cy + Ry - 0.5));
      for (let Y = ya; Y <= yb; Y++) {
        const ny = (Y + 0.5 - Cy) / Ry, h = Rx * Math.sqrt(Math.max(0, 1 - ny * ny));
        const xa = Math.max(1, Math.ceil(Cx - h - 0.5)), xb = Math.min(S - 2, Math.floor(Cx + h - 0.5));
        if (xb < xa) continue;
        const y = (Y + 0.5 - OY) / K - f;
        for (let X = xa; X <= xb; X++) {
          let t = v;
          if (fnc) { t = v((X + 0.5 - OX) / K - e, y, X, Y); if (t === null) continue; }
          buf[Y * S + X] = t < 0 ? 0 : t > 1 ? 1 : t;
        }
        if (xa < cur.x0) cur.x0 = xa; if (xb > cur.x1) cur.x1 = xb;
        if (Y < cur.y0) cur.y0 = Y; if (Y > cur.y1) cur.y1 = Y;
      }
      return;
    }
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      return nx * nx + ny * ny > 1 ? null : val(v, x, y, X, Y);
    });
  }
  // lit ellipsoid: lo = shadow tone, hi = light tone
  function ball(cx, cy, rx, ry, lo, hi) {
    el(cx, cy, rx, ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const l = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lerp(lo, hi, clamp((l + 0.35) / 1.25, 0, 1));
    });
  }
  // scanline polygon fill in device space (fast path for flat and shaded parts)
  function po(p, v) {
    const a = M[0], b = M[1], c = M[2], d = M[3], e = M[4], f = M[5];
    const n = p.length, px = new Array(n), py = new Array(n);
    let top = 1e9, bot = -1e9;
    for (let i = 0; i < n; i++) {
      px[i] = OX + K * (a * p[i][0] + c * p[i][1] + e);
      py[i] = OY + K * (b * p[i][0] + d * p[i][1] + f);
      if (py[i] < top) top = py[i]; if (py[i] > bot) bot = py[i];
    }
    const det = a * d - b * c, ia = d / det, ib = -b / det, ic = -c / det, id = a / det;
    const fnc = typeof v === "function", buf = cur.v, xs = [];
    const ya = Math.max(1, Math.ceil(top - 0.5)), yb = Math.min(S - 2, Math.floor(bot - 0.5));
    for (let Y = ya; Y <= yb; Y++) {
      const yc = Y + 0.5;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        if ((py[i] > yc) !== (py[j] > yc)) {
          const x = (px[j] - px[i]) * (yc - py[i]) / (py[j] - py[i]) + px[i];
          let k = xs.length;
          while (k > 0 && xs[k - 1] > x) { xs[k] = xs[k - 1]; k--; }
          xs[k] = x;
        }
      }
      const dy = (yc - OY) / K - f;
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(xs[k] - 0.5)), xb = Math.min(S - 2, Math.ceil(xs[k + 1] - 0.5) - 1);
        if (xb < xa) continue;
        for (let X = xa; X <= xb; X++) {
          let t = v;
          if (fnc) {
            const dx = (X + 0.5 - OX) / K - e;
            t = v(ia * dx + ic * dy, ib * dx + id * dy, X, Y);
            if (t === null) continue;
          }
          buf[Y * S + X] = t < 0 ? 0 : t > 1 ? 1 : t;
        }
        if (xa < cur.x0) cur.x0 = xa; if (xb > cur.x1) cur.x1 = xb;
        if (Y < cur.y0) cur.y0 = Y; if (Y > cur.y1) cur.y1 = Y;
      }
    }
  }
  function box(x, y, w, h, v) { po([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], v); }
  // capsule; a function tone receives (x, y, t along, signed side -1..1 toward the light)
  function cap(x0, y0, x1, y1, r0, r1, v) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    let ux = -dy / L, uy = dx / L;
    if (ux * -0.45 + uy * -0.55 < 0) { ux = -ux; uy = -uy; }
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      return typeof v === "function" ? v(x, y, t, (ex * ux + ey * uy) / (r || 1)) : v;
    });
  }
  function rod(x0, y0, x1, y1, r0, r1, lo, hi) {
    cap(x0, y0, x1, y1, r0, r1, (x, y, t, s) => lerp(lo, hi, clamp(0.5 + 0.7 * s, 0, 1)));
  }
  function cyl(x, y, w, h, lo, hi) {
    box(x, y, w, h, (a) => lerp(lo, hi, clamp(Math.cos(((a - x) / w - 0.32) * 2.6), 0, 1)));
  }
  // stroke with a width given in device pixels
  function ln(x0, y0, x1, y1, v, th) { const r = (th || 2) / 2 / K; cap(x0, y0, x1, y1, r, r, v); }
  function path(p, v, th) { for (let k = 1; k < p.length; k++) ln(p[k - 1][0], p[k - 1][1], p[k][0], p[k][1], v, th); }
  function ring(cx, cy, rx, ry, th, v) {
    el(cx, cy, rx, ry, (x, y, X, Y) => {
      const mx = (x - cx) / Math.max(0.3, rx - th), my = (y - cy) / Math.max(0.3, ry - th);
      return mx * mx + my * my >= 1 ? val(v, x, y, X, Y) : null;
    });
  }
  function star(cx, cy, r, ri, n, rot, v) {
    const p = [];
    for (let k = 0; k < n * 2; k++) {
      const a = rot + k * Math.PI / n, q = k % 2 ? ri : r;
      p.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]);
    }
    po(p, v);
  }

  // a separate part: own thick outline over what is below, optional rotate / shift
  function layer(fn, o) {
    o = o || {};
    const under = cur, m = M;
    const top = pool[depth] || (pool[depth] = mk());
    depth++;
    const an = o.a || 0, ox = o.ox === undefined ? 34 : o.ox, oy = o.oy === undefined ? 34 : o.oy;
    const tx = o.tx || 0, ty = o.ty || 0;
    if (an || tx || ty) {
      const co = Math.cos(an), si = Math.sin(an);
      const e = ox + tx - co * ox + si * oy, f = oy + ty - si * ox - co * oy;
      M = [m[0] * co + m[2] * si, m[1] * co + m[3] * si, -m[0] * si + m[2] * co, -m[1] * si + m[3] * co,
        m[0] * e + m[2] * f + m[4], m[1] * e + m[3] * f + m[5]];
    }
    cur = top;
    fn();
    cur = under; M = m; depth--;
    if (top.x1 < 0) return;
    const th = o.line === undefined ? 2 : o.line, tv = o.oc || 0;
    const s = top.v, u = under.v;
    const put = (j, v) => {
      u[j] = v;
      const X = j % S, Y = (j / S) | 0;
      if (X < under.x0) under.x0 = X; if (X > under.x1) under.x1 = X;
      if (Y < under.y0) under.y0 = Y; if (Y > under.y1) under.y1 = Y;
    };
    if (th) {
      const off = th > 1 ? [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1] : [-1, 1, -S, S];
      for (let y = top.y0; y <= top.y1; y++) {
        for (let x = top.x0; x <= top.x1; x++) {
          const i = y * S + x;
          if (s[i] < 0 || (s[i - 1] >= 0 && s[i + 1] >= 0 && s[i - S] >= 0 && s[i + S] >= 0)) continue;
          for (let k = 0; k < off.length; k++) { const j = i + off[k]; if (s[j] < 0 && u[j] >= 0) u[j] = tv; }
        }
      }
    }
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (s[i] >= 0) { put(i, s[i]); s[i] = -1; }
      }
    }
    top.x0 = S; top.y0 = S; top.x1 = -1; top.y1 = -1;
  }

  // particles laid over the finished picture (design coords, radius in device pixels)
  function dot(x, y, r, c) { post.push([0, Math.round(OX + x * K), Math.round(OY + y * K), r || 2, c === undefined ? 1 : c]); }
  function spark(x, y, r) { post.push([1, Math.round(OX + x * K), Math.round(OY + y * K), Math.max(2, Math.round(r * K)), 1]); }
  function mark(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }

  function begin() { base.v.fill(-1); base.x0 = S; base.y0 = S; base.x1 = -1; base.y1 = -1; post.length = 0; }
  function end() {
    const v = base.v;
    out.fill(0);
    const xa = Math.max(0, base.x0 - 2), xb = Math.min(S - 1, base.x1 + 2);
    const ya = Math.max(0, base.y0 - 2), yb = Math.min(S - 1, base.y1 + 2);
    for (let y = ya; y <= yb; y++) {
      const row = (y & 7) * 8;
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x, t = v[i];
        if (t >= 0) { out[i] = t > THR[row + (x & 7)] ? WHITE : BLACK; continue; }
        if (x > 1 && y > 1 && x < S - 2 && y < S - 2 &&
          (v[i - 1] >= 0 || v[i + 1] >= 0 || v[i - S] >= 0 || v[i + S] >= 0 || v[i - 2] >= 0 || v[i + 2] >= 0 ||
            v[i - 2 * S] >= 0 || v[i + 2 * S] >= 0 || v[i - S - 1] >= 0 || v[i - S + 1] >= 0 || v[i + S - 1] >= 0 || v[i + S + 1] >= 0)) out[i] = BLACK;
      }
    }
    for (const p of post) {
      const X = p[1], Y = p[2], r = p[3];
      if (p[0] === 0) {
        const c = p[4] ? WHITE : BLACK, rim = p[4] ? BLACK : WHITE;
        const R = r + 1, n = Math.ceil(R);
        for (let dy = -n; dy <= n; dy++) {
          for (let dx = -n; dx <= n; dx++) {
            const d = Math.sqrt(dx * dx + dy * dy);
            if (d <= r - 0.5) mark(X + dx, Y + dy, c);
            else if (d <= R) mark(X + dx, Y + dy, p[4] || out[(Y + dy) * S + X + dx] ? rim : 0);
          }
        }
      } else {
        const w = (i) => Math.max(0, Math.round((r - i) * 0.34));
        for (let i = -r; i <= r; i++) {
          const h = w(Math.abs(i)) + 1;
          for (let j = -h; j <= h; j++) { mark(X + i, Y + j, BLACK); mark(X + j, Y + i, BLACK); }
        }
        mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
        for (let i = 1 - r; i < r; i++) {
          const h = w(Math.abs(i));
          for (let j = -h; j <= h; j++) { mark(X + i, Y + j, WHITE); mark(X + j, Y + i, WHITE); }
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }


  function scene(f) {
    const x0 = 47, y0 = 12, x1 = 14, y1 = 56;
    const at = (t, s) => [lerp(x0, x1, t) + 0.8 * s, lerp(y0, y1, t) + 0.6 * s];
    cap(x0, y0, x1, y1, 6.2, 4.4, (x, y, t, s) => s > 0.62 && s < 0.82 ? 0.95 : lerp(0.04, 0.46, clamp(0.5 + 0.6 * s, 0, 1)));
    // gold arabesque
    const vine = [];
    for (let k = 0; k <= 60; k++) {
      const t = 0.09 + 0.77 * k / 60;
      vine.push(at(t, 3 * Math.sin(t * 38)));
    }
    path(vine, 0, 3.6);
    path(vine, 1, 1.6);
    for (let k = 4; k < 60; k += 8) {
      const t = 0.09 + 0.77 * k / 60, q = at(t, -2.7 * Math.sin(t * 38));
      el(q[0], q[1], 1.5, 1.5, 0); el(q[0], q[1], 0.8, 0.8, 0.95);
    }
    const band = (t, len, r) => layer(() => {
      const a = at(t, 0), b = at(t + len, 0);
      rod(a[0], a[1], b[0], b[1], r, r, 0.4, 1.0);
      const c = at(t + len / 2, -r), d = at(t + len / 2, r);
      ln(c[0], c[1], d[0], d[1], 0, 1.4);
    });
    band(0.0, 0.06, 6.6);
    band(0.4, 0.04, 6.1);
    band(0.9, 0.1, 4.7);
    layer(() => { ball(50, 9, 5.6, 4.2, 0.35, 1); el(50.6, 8.4, 2.8, 1.8, 0); });
    // jewels light up in turn
    const lit = Math.floor(f / 12) % 4;
    [0.16, 0.29, 0.57, 0.73].forEach((t, k) => {
      const p = at(t, 0);
      layer(() => {
        el(p[0], p[1], 3.5, 3.5, 0.95);
        el(p[0], p[1], 2.6, 2.6, 0);
        if (k === lit) { ball(p[0], p[1], 2.5, 2.5, 0.5, 1); el(p[0], p[1], 0.9, 0.9, 1); }
        else { po([[p[0] - 1.8, p[1] - 0.2], [p[0] - 0.2, p[1] - 1.8], [p[0] - 0.4, p[1] - 0.4]], 1); el(p[0] + 0.8, p[1] + 0.8, 0.9, 0.9, 0.5); }
      });
      if (k === lit) spark(p[0] - 1, p[1] - 1, f % 12 > 3 && f % 12 < 9 ? 3.6 : 2.4);
    });
    // cord and swaying tassel
    const sw = Math.sin(f / N * TAU) * 3;
    const k = at(0.42, 1);
    const twist = (x, y, t, s) => mod((x - y) * 0.85, 2) < 0.5 ? 0 : s > 0 ? 0.92 : 0.6;
    layer(() => {
      cap(k[0], k[1], k[0] + 9, k[1] + 5, 1.5, 1.5, twist);
      cap(k[0] + 9, k[1] + 5, k[0] + 12 + sw * 0.5, k[1] + 15, 1.5, 1.5, twist);
      cap(k[0], k[1], k[0] + 4 + sw * 0.3, k[1] + 12, 1.3, 1.3, twist);
    });
    layer(() => { ball(k[0], k[1], 3, 3, 0.1, 0.9); });
    const tx = k[0] + 12 + sw * 0.5, ty = k[1] + 16;
    layer(() => {
      po([[tx - 2, ty], [tx + 3, ty], [tx + 6 + sw, ty + 13], [tx - 5 + sw, ty + 13]], (x, y) => {
        const h = clamp((y - ty) / 13, 0, 1), u = x - tx - 0.5 - sw * h;
        return mod(u / (1 + h * 1.1), 1) < 0.34 ? 0 : u < 0 ? 0.96 : 0.62;
      });
    });
    layer(() => { ball(tx + 0.5, ty, 3.2, 2.6, 0.35, 1); ln(tx - 2.4, ty + 0.8, tx + 3.4, ty + 0.8, 0, 1.5); });
  }

  return function(frame = 0) {
    begin();
    scene(mod(Math.floor(frame), N));
    return end();
  };
})();
return ornate_scabbard_mono;
},
function(){
const emergency_stop_mono = (() => {
  // 赤い非常停止ボタン　12fps・48コマ
  const S = 156, N = 48, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const THR = new Float32Array(64);
  [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].forEach((v, i) => { THR[i] = (v + 0.5) / 64; });
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const span = (f, a, b) => clamp((f - a) / (b - a), 0, 1);
  const ease = (p) => p * p * (3 - 2 * p);
  const lerp = (a, b, p) => a + (b - a) * p;
  const mod = (a, m) => ((a % m) + m) % m;
  let K = 2.3, OX = 78 - 34 * 2.3, OY = 78 - 34 * 2.3;
  function view(k, cx, cy) { K = k; OX = 78 - cx * k; OY = 78 - cy * k; }

  const mk = () => ({ v: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [];
  let cur = base, depth = 0, M = [1, 0, 0, 1, 0, 0];
  const post = [];

  // every drawing call ends up here: design coords -> device pixels
  function area(x0, y0, x1, y1, fn) {
    const a = M[0], b = M[1], c = M[2], d = M[3], e = M[4], f = M[5];
    let lx0 = 1e9, ly0 = 1e9, lx1 = -1e9, ly1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const x = k & 1 ? x1 : x0, y = k & 2 ? y1 : y0;
      const X = OX + K * (a * x + c * y + e), Y = OY + K * (b * x + d * y + f);
      if (X < lx0) lx0 = X; if (X > lx1) lx1 = X; if (Y < ly0) ly0 = Y; if (Y > ly1) ly1 = Y;
    }
    const xa = Math.max(1, Math.floor(lx0)), xb = Math.min(S - 2, Math.ceil(lx1));
    const ya = Math.max(1, Math.floor(ly0)), yb = Math.min(S - 2, Math.ceil(ly1));
    const det = a * d - b * c, ia = d / det, ib = -b / det, ic = -c / det, id = a / det;
    const buf = cur.v;
    for (let Y = ya; Y <= yb; Y++) {
      const dy = (Y + 0.5 - OY) / K - f;
      for (let X = xa; X <= xb; X++) {
        const dx = (X + 0.5 - OX) / K - e;
        const x = ia * dx + ic * dy, y = ib * dx + id * dy;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        const v = fn(x, y, X, Y);
        if (v === null || v === undefined) continue;
        buf[Y * S + X] = v < 0 ? 0 : v > 1 ? 1 : v;
        if (X < cur.x0) cur.x0 = X; if (X > cur.x1) cur.x1 = X;
        if (Y < cur.y0) cur.y0 = Y; if (Y > cur.y1) cur.y1 = Y;
      }
    }
  }
  const val = (v, x, y, X, Y) => typeof v === "function" ? v(x, y, X, Y) : v;
  function el(cx, cy, rx, ry, v) {
    if (!M[1] && !M[2] && M[0] === 1 && M[3] === 1) {
      const e = M[4], f = M[5], fnc = typeof v === "function", buf = cur.v;
      const Cy = OY + K * (cy + f), Cx = OX + K * (cx + e), Ry = ry * K, Rx = rx * K;
      const ya = Math.max(1, Math.ceil(Cy - Ry - 0.5)), yb = Math.min(S - 2, Math.floor(Cy + Ry - 0.5));
      for (let Y = ya; Y <= yb; Y++) {
        const ny = (Y + 0.5 - Cy) / Ry, h = Rx * Math.sqrt(Math.max(0, 1 - ny * ny));
        const xa = Math.max(1, Math.ceil(Cx - h - 0.5)), xb = Math.min(S - 2, Math.floor(Cx + h - 0.5));
        if (xb < xa) continue;
        const y = (Y + 0.5 - OY) / K - f;
        for (let X = xa; X <= xb; X++) {
          let t = v;
          if (fnc) { t = v((X + 0.5 - OX) / K - e, y, X, Y); if (t === null) continue; }
          buf[Y * S + X] = t < 0 ? 0 : t > 1 ? 1 : t;
        }
        if (xa < cur.x0) cur.x0 = xa; if (xb > cur.x1) cur.x1 = xb;
        if (Y < cur.y0) cur.y0 = Y; if (Y > cur.y1) cur.y1 = Y;
      }
      return;
    }
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      return nx * nx + ny * ny > 1 ? null : val(v, x, y, X, Y);
    });
  }
  // lit ellipsoid: lo = shadow tone, hi = light tone
  function ball(cx, cy, rx, ry, lo, hi) {
    el(cx, cy, rx, ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const l = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lerp(lo, hi, clamp((l + 0.35) / 1.25, 0, 1));
    });
  }
  // scanline polygon fill in device space (fast path for flat and shaded parts)
  function po(p, v) {
    const a = M[0], b = M[1], c = M[2], d = M[3], e = M[4], f = M[5];
    const n = p.length, px = new Array(n), py = new Array(n);
    let top = 1e9, bot = -1e9;
    for (let i = 0; i < n; i++) {
      px[i] = OX + K * (a * p[i][0] + c * p[i][1] + e);
      py[i] = OY + K * (b * p[i][0] + d * p[i][1] + f);
      if (py[i] < top) top = py[i]; if (py[i] > bot) bot = py[i];
    }
    const det = a * d - b * c, ia = d / det, ib = -b / det, ic = -c / det, id = a / det;
    const fnc = typeof v === "function", buf = cur.v, xs = [];
    const ya = Math.max(1, Math.ceil(top - 0.5)), yb = Math.min(S - 2, Math.floor(bot - 0.5));
    for (let Y = ya; Y <= yb; Y++) {
      const yc = Y + 0.5;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        if ((py[i] > yc) !== (py[j] > yc)) {
          const x = (px[j] - px[i]) * (yc - py[i]) / (py[j] - py[i]) + px[i];
          let k = xs.length;
          while (k > 0 && xs[k - 1] > x) { xs[k] = xs[k - 1]; k--; }
          xs[k] = x;
        }
      }
      const dy = (yc - OY) / K - f;
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(xs[k] - 0.5)), xb = Math.min(S - 2, Math.ceil(xs[k + 1] - 0.5) - 1);
        if (xb < xa) continue;
        for (let X = xa; X <= xb; X++) {
          let t = v;
          if (fnc) {
            const dx = (X + 0.5 - OX) / K - e;
            t = v(ia * dx + ic * dy, ib * dx + id * dy, X, Y);
            if (t === null) continue;
          }
          buf[Y * S + X] = t < 0 ? 0 : t > 1 ? 1 : t;
        }
        if (xa < cur.x0) cur.x0 = xa; if (xb > cur.x1) cur.x1 = xb;
        if (Y < cur.y0) cur.y0 = Y; if (Y > cur.y1) cur.y1 = Y;
      }
    }
  }
  function box(x, y, w, h, v) { po([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], v); }
  // capsule; a function tone receives (x, y, t along, signed side -1..1 toward the light)
  function cap(x0, y0, x1, y1, r0, r1, v) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    let ux = -dy / L, uy = dx / L;
    if (ux * -0.45 + uy * -0.55 < 0) { ux = -ux; uy = -uy; }
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      return typeof v === "function" ? v(x, y, t, (ex * ux + ey * uy) / (r || 1)) : v;
    });
  }
  function rod(x0, y0, x1, y1, r0, r1, lo, hi) {
    cap(x0, y0, x1, y1, r0, r1, (x, y, t, s) => lerp(lo, hi, clamp(0.5 + 0.7 * s, 0, 1)));
  }
  function cyl(x, y, w, h, lo, hi) {
    box(x, y, w, h, (a) => lerp(lo, hi, clamp(Math.cos(((a - x) / w - 0.32) * 2.6), 0, 1)));
  }
  // stroke with a width given in device pixels
  function ln(x0, y0, x1, y1, v, th) { const r = (th || 2) / 2 / K; cap(x0, y0, x1, y1, r, r, v); }
  function path(p, v, th) { for (let k = 1; k < p.length; k++) ln(p[k - 1][0], p[k - 1][1], p[k][0], p[k][1], v, th); }
  function ring(cx, cy, rx, ry, th, v) {
    el(cx, cy, rx, ry, (x, y, X, Y) => {
      const mx = (x - cx) / Math.max(0.3, rx - th), my = (y - cy) / Math.max(0.3, ry - th);
      return mx * mx + my * my >= 1 ? val(v, x, y, X, Y) : null;
    });
  }
  function star(cx, cy, r, ri, n, rot, v) {
    const p = [];
    for (let k = 0; k < n * 2; k++) {
      const a = rot + k * Math.PI / n, q = k % 2 ? ri : r;
      p.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]);
    }
    po(p, v);
  }

  // a separate part: own thick outline over what is below, optional rotate / shift
  function layer(fn, o) {
    o = o || {};
    const under = cur, m = M;
    const top = pool[depth] || (pool[depth] = mk());
    depth++;
    const an = o.a || 0, ox = o.ox === undefined ? 34 : o.ox, oy = o.oy === undefined ? 34 : o.oy;
    const tx = o.tx || 0, ty = o.ty || 0;
    if (an || tx || ty) {
      const co = Math.cos(an), si = Math.sin(an);
      const e = ox + tx - co * ox + si * oy, f = oy + ty - si * ox - co * oy;
      M = [m[0] * co + m[2] * si, m[1] * co + m[3] * si, -m[0] * si + m[2] * co, -m[1] * si + m[3] * co,
        m[0] * e + m[2] * f + m[4], m[1] * e + m[3] * f + m[5]];
    }
    cur = top;
    fn();
    cur = under; M = m; depth--;
    if (top.x1 < 0) return;
    const th = o.line === undefined ? 2 : o.line, tv = o.oc || 0;
    const s = top.v, u = under.v;
    const put = (j, v) => {
      u[j] = v;
      const X = j % S, Y = (j / S) | 0;
      if (X < under.x0) under.x0 = X; if (X > under.x1) under.x1 = X;
      if (Y < under.y0) under.y0 = Y; if (Y > under.y1) under.y1 = Y;
    };
    if (th) {
      const off = th > 1 ? [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1] : [-1, 1, -S, S];
      for (let y = top.y0; y <= top.y1; y++) {
        for (let x = top.x0; x <= top.x1; x++) {
          const i = y * S + x;
          if (s[i] < 0 || (s[i - 1] >= 0 && s[i + 1] >= 0 && s[i - S] >= 0 && s[i + S] >= 0)) continue;
          for (let k = 0; k < off.length; k++) { const j = i + off[k]; if (s[j] < 0 && u[j] >= 0) u[j] = tv; }
        }
      }
    }
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (s[i] >= 0) { put(i, s[i]); s[i] = -1; }
      }
    }
    top.x0 = S; top.y0 = S; top.x1 = -1; top.y1 = -1;
  }

  // particles laid over the finished picture (design coords, radius in device pixels)
  function dot(x, y, r, c) { post.push([0, Math.round(OX + x * K), Math.round(OY + y * K), r || 2, c === undefined ? 1 : c]); }
  function spark(x, y, r) { post.push([1, Math.round(OX + x * K), Math.round(OY + y * K), Math.max(2, Math.round(r * K)), 1]); }
  function mark(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }

  function begin() { base.v.fill(-1); base.x0 = S; base.y0 = S; base.x1 = -1; base.y1 = -1; post.length = 0; }
  function end() {
    const v = base.v;
    out.fill(0);
    const xa = Math.max(0, base.x0 - 2), xb = Math.min(S - 1, base.x1 + 2);
    const ya = Math.max(0, base.y0 - 2), yb = Math.min(S - 1, base.y1 + 2);
    for (let y = ya; y <= yb; y++) {
      const row = (y & 7) * 8;
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x, t = v[i];
        if (t >= 0) { out[i] = t > THR[row + (x & 7)] ? WHITE : BLACK; continue; }
        if (x > 1 && y > 1 && x < S - 2 && y < S - 2 &&
          (v[i - 1] >= 0 || v[i + 1] >= 0 || v[i - S] >= 0 || v[i + S] >= 0 || v[i - 2] >= 0 || v[i + 2] >= 0 ||
            v[i - 2 * S] >= 0 || v[i + 2 * S] >= 0 || v[i - S - 1] >= 0 || v[i - S + 1] >= 0 || v[i + S - 1] >= 0 || v[i + S + 1] >= 0)) out[i] = BLACK;
      }
    }
    for (const p of post) {
      const X = p[1], Y = p[2], r = p[3];
      if (p[0] === 0) {
        const c = p[4] ? WHITE : BLACK, rim = p[4] ? BLACK : WHITE;
        const R = r + 1, n = Math.ceil(R);
        for (let dy = -n; dy <= n; dy++) {
          for (let dx = -n; dx <= n; dx++) {
            const d = Math.sqrt(dx * dx + dy * dy);
            if (d <= r - 0.5) mark(X + dx, Y + dy, c);
            else if (d <= R) mark(X + dx, Y + dy, p[4] || out[(Y + dy) * S + X + dx] ? rim : 0);
          }
        }
      } else {
        const w = (i) => Math.max(0, Math.round((r - i) * 0.34));
        for (let i = -r; i <= r; i++) {
          const h = w(Math.abs(i)) + 1;
          for (let j = -h; j <= h; j++) { mark(X + i, Y + j, BLACK); mark(X + j, Y + i, BLACK); }
        }
        mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
        for (let i = 1 - r; i < r; i++) {
          const h = w(Math.abs(i));
          for (let j = -h; j <= h; j++) { mark(X + i, Y + j, WHITE); mark(X + j, Y + i, WHITE); }
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }


  function scene(f) {
    let dy = 0;
    if (f >= 8 && f < 12) dy = 7 * ease(span(f, 7, 11));
    else if (f >= 12 && f < 34) dy = 7;
    else if (f === 34) dy = 3;
    else if (f === 35) dy = -2;
    else if (f === 36) dy = -3;
    else if (f === 37) dy = -2;
    else if (f === 38) dy = 1;
    const held = f >= 11 && f < 34;
    // housing box
    po([[13, 35], [54, 35], [60, 47], [7, 47]], (x, y) => y < 40 ? 0.82 : 0.97);
    box(7, 47, 54, 14, (x, y) => x < 10 ? 1 : x > 55 ? 0.45 : y > 58 ? 0.45 : lerp(0.92, 0.66, (y - 47) / 11));
    ln(7, 47, 61, 47, 0, 2);
    for (const s of [[12, 51.5], [56, 51.5], [12, 57], [56, 57]]) {
      el(s[0], s[1], 2.2, 2.2, 0); ball(s[0], s[1], 1.6, 1.6, 0.3, 1);
      ln(s[0] - 0.9, s[1] + 0.9, s[0] + 0.9, s[1] - 0.9, 0, 1.2);
    }
    layer(() => box(19, 50.5, 30, 7, (x, y) => mod(x + y, 8) < 4 ? 0 : 1));
    // collar with warning ring
    const glow = held && (f % 6 < 3);
    layer(() => {
      ball(34, 41, 23, 7.8, 0.2, 0.85);
      ring(34, 41, 21.4, 6.9, 3, held ? (glow ? 1 : 0.55) : 0.08);
      ring(34, 41, 21.4, 6.9, 0.6, 0);
    });
    layer(() => cyl(27, 28 + dy, 15, 13 - dy, 0.12, 1));
    layer(() => {
      const cy = 21 + dy;
      ball(34, cy + 5, 18, 7, 0.0, 0.4);
      ball(34, cy, 18, 11, 0.05, 0.62);
      el(25.5, cy - 5.2, 5, 2.4, 0.97);
      el(33, cy - 7.8, 1.6, 1, 0.97);
      const turn = f >= 24 && f < 34 ? ease(span(f, 24, 33)) * (TAU / 2) : 0;
      for (let k = 0; k < 2; k++) {
        const b0 = turn + k * TAU / 2 + 0.3;
        const p = [];
        for (let a = 0; a <= 1.51; a += 0.15) p.push([34 + 11 * Math.cos(b0 + a), cy + 5.6 * Math.sin(b0 + a)]);
        path(p, 0, 4.6);
        path(p, 1, 2.4);
        const a = b0 + 1.5, ex = 34 + 11 * Math.cos(a), ey = cy + 5.6 * Math.sin(a);
        const ux = -11 * Math.sin(a), uy = 5.6 * Math.cos(a), L = Math.hypot(ux, uy);
        po([[ex + ux / L * 3.4, ey + uy / L * 3.4], [ex - uy / L * 2.6, ey + ux / L * 2.6], [ex + uy / L * 2.6, ey - ux / L * 2.6]], 1);
      }
    });
    if (held) {
      const r = f % 6 < 3 ? 0 : 1.6;
      for (const [x, y, ux, uy] of [[11, 36, -1, 0], [57, 36, 1, 0], [15, 24, -1, -0.8], [53, 24, 1, -0.8]]) {
        layer(() => cap(x + ux * (r - 1), y + uy * (r - 1), x + ux * (r + 3), y + uy * (r + 3), 0.9, 1.4, 1));
      }
    }
    if (f >= 35 && f < 42) {
      const r = f - 34;
      for (const [x, ux] of [[13, -1], [55, 1]]) spark(x + ux * r * 0.5, 16 - r * 0.5, r < 4 ? 3.4 : 2.2);
    }
  }

  return function(frame = 0) {
    begin();
    scene(mod(Math.floor(frame), N));
    return end();
  };
})();
return emergency_stop_mono;
},
function(){
const snowy_bus_stop_mono = (() => {
  // 雪夜の待合小屋　12fps・48コマ
  const S = 156, N = 48, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const THR = new Float32Array(64);
  [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].forEach((v, i) => { THR[i] = (v + 0.5) / 64; });
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const span = (f, a, b) => clamp((f - a) / (b - a), 0, 1);
  const ease = (p) => p * p * (3 - 2 * p);
  const lerp = (a, b, p) => a + (b - a) * p;
  const mod = (a, m) => ((a % m) + m) % m;
  let K = 2.3, OX = 78 - 34 * 2.3, OY = 78 - 34 * 2.3;
  function view(k, cx, cy) { K = k; OX = 78 - cx * k; OY = 78 - cy * k; }

  const mk = () => ({ v: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [];
  let cur = base, depth = 0, M = [1, 0, 0, 1, 0, 0];
  const post = [];

  // every drawing call ends up here: design coords -> device pixels
  function area(x0, y0, x1, y1, fn) {
    const a = M[0], b = M[1], c = M[2], d = M[3], e = M[4], f = M[5];
    let lx0 = 1e9, ly0 = 1e9, lx1 = -1e9, ly1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const x = k & 1 ? x1 : x0, y = k & 2 ? y1 : y0;
      const X = OX + K * (a * x + c * y + e), Y = OY + K * (b * x + d * y + f);
      if (X < lx0) lx0 = X; if (X > lx1) lx1 = X; if (Y < ly0) ly0 = Y; if (Y > ly1) ly1 = Y;
    }
    const xa = Math.max(1, Math.floor(lx0)), xb = Math.min(S - 2, Math.ceil(lx1));
    const ya = Math.max(1, Math.floor(ly0)), yb = Math.min(S - 2, Math.ceil(ly1));
    const det = a * d - b * c, ia = d / det, ib = -b / det, ic = -c / det, id = a / det;
    const buf = cur.v;
    for (let Y = ya; Y <= yb; Y++) {
      const dy = (Y + 0.5 - OY) / K - f;
      for (let X = xa; X <= xb; X++) {
        const dx = (X + 0.5 - OX) / K - e;
        const x = ia * dx + ic * dy, y = ib * dx + id * dy;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        const v = fn(x, y, X, Y);
        if (v === null || v === undefined) continue;
        buf[Y * S + X] = v < 0 ? 0 : v > 1 ? 1 : v;
        if (X < cur.x0) cur.x0 = X; if (X > cur.x1) cur.x1 = X;
        if (Y < cur.y0) cur.y0 = Y; if (Y > cur.y1) cur.y1 = Y;
      }
    }
  }
  const val = (v, x, y, X, Y) => typeof v === "function" ? v(x, y, X, Y) : v;
  function el(cx, cy, rx, ry, v) {
    if (!M[1] && !M[2] && M[0] === 1 && M[3] === 1) {
      const e = M[4], f = M[5], fnc = typeof v === "function", buf = cur.v;
      const Cy = OY + K * (cy + f), Cx = OX + K * (cx + e), Ry = ry * K, Rx = rx * K;
      const ya = Math.max(1, Math.ceil(Cy - Ry - 0.5)), yb = Math.min(S - 2, Math.floor(Cy + Ry - 0.5));
      for (let Y = ya; Y <= yb; Y++) {
        const ny = (Y + 0.5 - Cy) / Ry, h = Rx * Math.sqrt(Math.max(0, 1 - ny * ny));
        const xa = Math.max(1, Math.ceil(Cx - h - 0.5)), xb = Math.min(S - 2, Math.floor(Cx + h - 0.5));
        if (xb < xa) continue;
        const y = (Y + 0.5 - OY) / K - f;
        for (let X = xa; X <= xb; X++) {
          let t = v;
          if (fnc) { t = v((X + 0.5 - OX) / K - e, y, X, Y); if (t === null) continue; }
          buf[Y * S + X] = t < 0 ? 0 : t > 1 ? 1 : t;
        }
        if (xa < cur.x0) cur.x0 = xa; if (xb > cur.x1) cur.x1 = xb;
        if (Y < cur.y0) cur.y0 = Y; if (Y > cur.y1) cur.y1 = Y;
      }
      return;
    }
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      return nx * nx + ny * ny > 1 ? null : val(v, x, y, X, Y);
    });
  }
  // lit ellipsoid: lo = shadow tone, hi = light tone
  function ball(cx, cy, rx, ry, lo, hi) {
    el(cx, cy, rx, ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const l = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lerp(lo, hi, clamp((l + 0.35) / 1.25, 0, 1));
    });
  }
  // scanline polygon fill in device space (fast path for flat and shaded parts)
  function po(p, v) {
    const a = M[0], b = M[1], c = M[2], d = M[3], e = M[4], f = M[5];
    const n = p.length, px = new Array(n), py = new Array(n);
    let top = 1e9, bot = -1e9;
    for (let i = 0; i < n; i++) {
      px[i] = OX + K * (a * p[i][0] + c * p[i][1] + e);
      py[i] = OY + K * (b * p[i][0] + d * p[i][1] + f);
      if (py[i] < top) top = py[i]; if (py[i] > bot) bot = py[i];
    }
    const det = a * d - b * c, ia = d / det, ib = -b / det, ic = -c / det, id = a / det;
    const fnc = typeof v === "function", buf = cur.v, xs = [];
    const ya = Math.max(1, Math.ceil(top - 0.5)), yb = Math.min(S - 2, Math.floor(bot - 0.5));
    for (let Y = ya; Y <= yb; Y++) {
      const yc = Y + 0.5;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        if ((py[i] > yc) !== (py[j] > yc)) {
          const x = (px[j] - px[i]) * (yc - py[i]) / (py[j] - py[i]) + px[i];
          let k = xs.length;
          while (k > 0 && xs[k - 1] > x) { xs[k] = xs[k - 1]; k--; }
          xs[k] = x;
        }
      }
      const dy = (yc - OY) / K - f;
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(xs[k] - 0.5)), xb = Math.min(S - 2, Math.ceil(xs[k + 1] - 0.5) - 1);
        if (xb < xa) continue;
        for (let X = xa; X <= xb; X++) {
          let t = v;
          if (fnc) {
            const dx = (X + 0.5 - OX) / K - e;
            t = v(ia * dx + ic * dy, ib * dx + id * dy, X, Y);
            if (t === null) continue;
          }
          buf[Y * S + X] = t < 0 ? 0 : t > 1 ? 1 : t;
        }
        if (xa < cur.x0) cur.x0 = xa; if (xb > cur.x1) cur.x1 = xb;
        if (Y < cur.y0) cur.y0 = Y; if (Y > cur.y1) cur.y1 = Y;
      }
    }
  }
  function box(x, y, w, h, v) { po([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], v); }
  // capsule; a function tone receives (x, y, t along, signed side -1..1 toward the light)
  function cap(x0, y0, x1, y1, r0, r1, v) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    let ux = -dy / L, uy = dx / L;
    if (ux * -0.45 + uy * -0.55 < 0) { ux = -ux; uy = -uy; }
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      return typeof v === "function" ? v(x, y, t, (ex * ux + ey * uy) / (r || 1)) : v;
    });
  }
  function rod(x0, y0, x1, y1, r0, r1, lo, hi) {
    cap(x0, y0, x1, y1, r0, r1, (x, y, t, s) => lerp(lo, hi, clamp(0.5 + 0.7 * s, 0, 1)));
  }
  function cyl(x, y, w, h, lo, hi) {
    box(x, y, w, h, (a) => lerp(lo, hi, clamp(Math.cos(((a - x) / w - 0.32) * 2.6), 0, 1)));
  }
  // stroke with a width given in device pixels
  function ln(x0, y0, x1, y1, v, th) { const r = (th || 2) / 2 / K; cap(x0, y0, x1, y1, r, r, v); }
  function path(p, v, th) { for (let k = 1; k < p.length; k++) ln(p[k - 1][0], p[k - 1][1], p[k][0], p[k][1], v, th); }
  function ring(cx, cy, rx, ry, th, v) {
    el(cx, cy, rx, ry, (x, y, X, Y) => {
      const mx = (x - cx) / Math.max(0.3, rx - th), my = (y - cy) / Math.max(0.3, ry - th);
      return mx * mx + my * my >= 1 ? val(v, x, y, X, Y) : null;
    });
  }
  function star(cx, cy, r, ri, n, rot, v) {
    const p = [];
    for (let k = 0; k < n * 2; k++) {
      const a = rot + k * Math.PI / n, q = k % 2 ? ri : r;
      p.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]);
    }
    po(p, v);
  }

  // a separate part: own thick outline over what is below, optional rotate / shift
  function layer(fn, o) {
    o = o || {};
    const under = cur, m = M;
    const top = pool[depth] || (pool[depth] = mk());
    depth++;
    const an = o.a || 0, ox = o.ox === undefined ? 34 : o.ox, oy = o.oy === undefined ? 34 : o.oy;
    const tx = o.tx || 0, ty = o.ty || 0;
    if (an || tx || ty) {
      const co = Math.cos(an), si = Math.sin(an);
      const e = ox + tx - co * ox + si * oy, f = oy + ty - si * ox - co * oy;
      M = [m[0] * co + m[2] * si, m[1] * co + m[3] * si, -m[0] * si + m[2] * co, -m[1] * si + m[3] * co,
        m[0] * e + m[2] * f + m[4], m[1] * e + m[3] * f + m[5]];
    }
    cur = top;
    fn();
    cur = under; M = m; depth--;
    if (top.x1 < 0) return;
    const th = o.line === undefined ? 2 : o.line, tv = o.oc || 0;
    const s = top.v, u = under.v;
    const put = (j, v) => {
      u[j] = v;
      const X = j % S, Y = (j / S) | 0;
      if (X < under.x0) under.x0 = X; if (X > under.x1) under.x1 = X;
      if (Y < under.y0) under.y0 = Y; if (Y > under.y1) under.y1 = Y;
    };
    if (th) {
      const off = th > 1 ? [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1] : [-1, 1, -S, S];
      for (let y = top.y0; y <= top.y1; y++) {
        for (let x = top.x0; x <= top.x1; x++) {
          const i = y * S + x;
          if (s[i] < 0 || (s[i - 1] >= 0 && s[i + 1] >= 0 && s[i - S] >= 0 && s[i + S] >= 0)) continue;
          for (let k = 0; k < off.length; k++) { const j = i + off[k]; if (s[j] < 0 && u[j] >= 0) u[j] = tv; }
        }
      }
    }
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (s[i] >= 0) { put(i, s[i]); s[i] = -1; }
      }
    }
    top.x0 = S; top.y0 = S; top.x1 = -1; top.y1 = -1;
  }

  // particles laid over the finished picture (design coords, radius in device pixels)
  function dot(x, y, r, c) { post.push([0, Math.round(OX + x * K), Math.round(OY + y * K), r || 2, c === undefined ? 1 : c]); }
  function spark(x, y, r) { post.push([1, Math.round(OX + x * K), Math.round(OY + y * K), Math.max(2, Math.round(r * K)), 1]); }
  function mark(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }

  function begin() { base.v.fill(-1); base.x0 = S; base.y0 = S; base.x1 = -1; base.y1 = -1; post.length = 0; }
  function end() {
    const v = base.v;
    out.fill(0);
    const xa = Math.max(0, base.x0 - 2), xb = Math.min(S - 1, base.x1 + 2);
    const ya = Math.max(0, base.y0 - 2), yb = Math.min(S - 1, base.y1 + 2);
    for (let y = ya; y <= yb; y++) {
      const row = (y & 7) * 8;
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x, t = v[i];
        if (t >= 0) { out[i] = t > THR[row + (x & 7)] ? WHITE : BLACK; continue; }
        if (x > 1 && y > 1 && x < S - 2 && y < S - 2 &&
          (v[i - 1] >= 0 || v[i + 1] >= 0 || v[i - S] >= 0 || v[i + S] >= 0 || v[i - 2] >= 0 || v[i + 2] >= 0 ||
            v[i - 2 * S] >= 0 || v[i + 2 * S] >= 0 || v[i - S - 1] >= 0 || v[i - S + 1] >= 0 || v[i + S - 1] >= 0 || v[i + S + 1] >= 0)) out[i] = BLACK;
      }
    }
    for (const p of post) {
      const X = p[1], Y = p[2], r = p[3];
      if (p[0] === 0) {
        const c = p[4] ? WHITE : BLACK, rim = p[4] ? BLACK : WHITE;
        const R = r + 1, n = Math.ceil(R);
        for (let dy = -n; dy <= n; dy++) {
          for (let dx = -n; dx <= n; dx++) {
            const d = Math.sqrt(dx * dx + dy * dy);
            if (d <= r - 0.5) mark(X + dx, Y + dy, c);
            else if (d <= R) mark(X + dx, Y + dy, p[4] || out[(Y + dy) * S + X + dx] ? rim : 0);
          }
        }
      } else {
        const w = (i) => Math.max(0, Math.round((r - i) * 0.34));
        for (let i = -r; i <= r; i++) {
          const h = w(Math.abs(i)) + 1;
          for (let j = -h; j <= h; j++) { mark(X + i, Y + j, BLACK); mark(X + j, Y + i, BLACK); }
        }
        mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
        for (let i = 1 - r; i < r; i++) {
          const h = w(Math.abs(i));
          for (let j = -h; j <= h; j++) { mark(X + i, Y + j, WHITE); mark(X + j, Y + i, WHITE); }
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }


  view(2.22, 34, 34);
  function scene(f) {
    const t = f / N;
    ball(34, 56, 28.5, 6.4, 0.62, 1);
    // back wall planks
    box(11, 24, 32, 30, (x, y) => mod(x, 5) < 0.55 ? 0 : mod(x, 5) < 1.5 ? 0.55 : 0.3);
    box(11, 24, 32, 4.4, 0.08);
    // opening toward the road, headlights approaching
    box(16.4, 29.4, 21.2, 14.2, 0.9);
    box(17.6, 30.6, 18.8, 11.8, (x, y) => y > 38.5 ? 0.32 : 0.02);
    const near = f / N;
    const cx = 30 - 4 * near, cy = 36 + 3 * near, gap = 1.2 + 4.6 * near;
    for (const sx of [cx - gap, cx + gap]) {
      const r = near < 0.3 ? 0.8 : near < 0.65 ? 1.4 : 2.1;
      el(sx, cy, r, r, 1);
      if (near >= 0.3) { ln(sx - r - 1.4, cy, sx + r + 1.4, cy, 1, 1.2); ln(sx, cy - r - 1, sx, cy + r + 1, 1, 1.2); }
    }
    ln(27, 31, 27, 42, 0.9, 2);
    layer(() => { cyl(9, 24, 4.2, 32, 0.12, 0.85); });
    layer(() => { cyl(40.8, 24, 4.2, 32, 0.12, 0.85); });
    layer(() => {
      box(16, 49, 3, 7, 0.4); box(35, 49, 3, 7, 0.4);
      box(14, 45.6, 26, 4.4, (x, y) => y < 47 ? 0.95 : y > 48.8 ? 0.4 : 0.72);
    });
    // roof with snow load
    const thick = 1.4 * Math.sin(t * TAU - 1.2);
    layer(() => {
      po([[5, 27], [13, 17], [41, 17], [49, 27]], (x, y) => mod(x + (y - 17) * (x - 27) * -0.07, 3.6) < 0.8 ? 0 : 0.34);
      box(5, 25.6, 44, 2, 0.08);
    });
    layer(() => {
      po([[7, 23], [13, 15 - thick], [41, 15 - thick], [47, 23]], (x, y) => y > 20.5 ? 0.82 : 0.98);
      ball(19, 16 - thick, 8.4, 4.2, 0.72, 1);
      ball(33, 16 - thick, 10.4, 4.7, 0.72, 1);
      for (let x = 10; x <= 44; x += 7) ball(x, 23, 4, 2.2, 0.7, 1);
    });
    // street lamp
    layer(() => { cyl(54, 22, 3.2, 34, 0.05, 0.75); box(51.6, 53.6, 8, 3, 0.2); });
    const fl = f % 16 < 8 ? 0 : 1;
    layer(() => {
      box(50.6, 15, 9.8, 9.6, (x, y) => mod(x - 50.6, 4.9) < 0.6 ? 0 : 1);
      po([[47.6, 16.2], [55.5, 9.6], [63.4, 16.2]], 0.1);
      box(51.4, 24.2, 8.2, 2, 0.25);
    });
    layer(() => ball(55.5, 11.4, 5.2, 2.2, 0.75, 1));
    for (let k = 0; k < 9; k++) {
      const a = 0.45 + k * 0.28, r = 9.2 + fl + (k % 2) * 1.6;
      if (k % 2 === 0 || r > 9.5) dot(55.5 + Math.cos(a) * r, 21 + Math.sin(a) * r, 1.2);
    }
    // big falling flakes
    for (let k = 0; k < 13; k++) {
      const y = 6 + mod(k * 17 + f * (k % 3 === 0 ? 2 : 1), 48);
      const x = 6 + mod(k * 23, 55) + 1.6 * Math.sin(t * TAU + k);
      dot(x, y, k % 3 === 0 ? 2.8 : k % 2 ? 1.6 : 2.2);
    }
  }

  return function(frame = 0) {
    begin();
    scene(mod(Math.floor(frame), N));
    return end();
  };
})();
return snowy_bus_stop_mono;
},
function(){
const rolling_log_mono = (() => {
  // くるくる回る丸太足場　12fps・48コマ
  const S = 156, N = 48, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const THR = new Float32Array(64);
  [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].forEach((v, i) => { THR[i] = (v + 0.5) / 64; });
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const span = (f, a, b) => clamp((f - a) / (b - a), 0, 1);
  const ease = (p) => p * p * (3 - 2 * p);
  const lerp = (a, b, p) => a + (b - a) * p;
  const mod = (a, m) => ((a % m) + m) % m;
  let K = 2.3, OX = 78 - 34 * 2.3, OY = 78 - 34 * 2.3;
  function view(k, cx, cy) { K = k; OX = 78 - cx * k; OY = 78 - cy * k; }

  const mk = () => ({ v: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [];
  let cur = base, depth = 0, M = [1, 0, 0, 1, 0, 0];
  const post = [];

  // every drawing call ends up here: design coords -> device pixels
  function area(x0, y0, x1, y1, fn) {
    const a = M[0], b = M[1], c = M[2], d = M[3], e = M[4], f = M[5];
    let lx0 = 1e9, ly0 = 1e9, lx1 = -1e9, ly1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const x = k & 1 ? x1 : x0, y = k & 2 ? y1 : y0;
      const X = OX + K * (a * x + c * y + e), Y = OY + K * (b * x + d * y + f);
      if (X < lx0) lx0 = X; if (X > lx1) lx1 = X; if (Y < ly0) ly0 = Y; if (Y > ly1) ly1 = Y;
    }
    const xa = Math.max(1, Math.floor(lx0)), xb = Math.min(S - 2, Math.ceil(lx1));
    const ya = Math.max(1, Math.floor(ly0)), yb = Math.min(S - 2, Math.ceil(ly1));
    const det = a * d - b * c, ia = d / det, ib = -b / det, ic = -c / det, id = a / det;
    const buf = cur.v;
    for (let Y = ya; Y <= yb; Y++) {
      const dy = (Y + 0.5 - OY) / K - f;
      for (let X = xa; X <= xb; X++) {
        const dx = (X + 0.5 - OX) / K - e;
        const x = ia * dx + ic * dy, y = ib * dx + id * dy;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        const v = fn(x, y, X, Y);
        if (v === null || v === undefined) continue;
        buf[Y * S + X] = v < 0 ? 0 : v > 1 ? 1 : v;
        if (X < cur.x0) cur.x0 = X; if (X > cur.x1) cur.x1 = X;
        if (Y < cur.y0) cur.y0 = Y; if (Y > cur.y1) cur.y1 = Y;
      }
    }
  }
  const val = (v, x, y, X, Y) => typeof v === "function" ? v(x, y, X, Y) : v;
  function el(cx, cy, rx, ry, v) {
    if (!M[1] && !M[2] && M[0] === 1 && M[3] === 1) {
      const e = M[4], f = M[5], fnc = typeof v === "function", buf = cur.v;
      const Cy = OY + K * (cy + f), Cx = OX + K * (cx + e), Ry = ry * K, Rx = rx * K;
      const ya = Math.max(1, Math.ceil(Cy - Ry - 0.5)), yb = Math.min(S - 2, Math.floor(Cy + Ry - 0.5));
      for (let Y = ya; Y <= yb; Y++) {
        const ny = (Y + 0.5 - Cy) / Ry, h = Rx * Math.sqrt(Math.max(0, 1 - ny * ny));
        const xa = Math.max(1, Math.ceil(Cx - h - 0.5)), xb = Math.min(S - 2, Math.floor(Cx + h - 0.5));
        if (xb < xa) continue;
        const y = (Y + 0.5 - OY) / K - f;
        for (let X = xa; X <= xb; X++) {
          let t = v;
          if (fnc) { t = v((X + 0.5 - OX) / K - e, y, X, Y); if (t === null) continue; }
          buf[Y * S + X] = t < 0 ? 0 : t > 1 ? 1 : t;
        }
        if (xa < cur.x0) cur.x0 = xa; if (xb > cur.x1) cur.x1 = xb;
        if (Y < cur.y0) cur.y0 = Y; if (Y > cur.y1) cur.y1 = Y;
      }
      return;
    }
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      return nx * nx + ny * ny > 1 ? null : val(v, x, y, X, Y);
    });
  }
  // lit ellipsoid: lo = shadow tone, hi = light tone
  function ball(cx, cy, rx, ry, lo, hi) {
    el(cx, cy, rx, ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const l = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lerp(lo, hi, clamp((l + 0.35) / 1.25, 0, 1));
    });
  }
  // scanline polygon fill in device space (fast path for flat and shaded parts)
  function po(p, v) {
    const a = M[0], b = M[1], c = M[2], d = M[3], e = M[4], f = M[5];
    const n = p.length, px = new Array(n), py = new Array(n);
    let top = 1e9, bot = -1e9;
    for (let i = 0; i < n; i++) {
      px[i] = OX + K * (a * p[i][0] + c * p[i][1] + e);
      py[i] = OY + K * (b * p[i][0] + d * p[i][1] + f);
      if (py[i] < top) top = py[i]; if (py[i] > bot) bot = py[i];
    }
    const det = a * d - b * c, ia = d / det, ib = -b / det, ic = -c / det, id = a / det;
    const fnc = typeof v === "function", buf = cur.v, xs = [];
    const ya = Math.max(1, Math.ceil(top - 0.5)), yb = Math.min(S - 2, Math.floor(bot - 0.5));
    for (let Y = ya; Y <= yb; Y++) {
      const yc = Y + 0.5;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        if ((py[i] > yc) !== (py[j] > yc)) {
          const x = (px[j] - px[i]) * (yc - py[i]) / (py[j] - py[i]) + px[i];
          let k = xs.length;
          while (k > 0 && xs[k - 1] > x) { xs[k] = xs[k - 1]; k--; }
          xs[k] = x;
        }
      }
      const dy = (yc - OY) / K - f;
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(xs[k] - 0.5)), xb = Math.min(S - 2, Math.ceil(xs[k + 1] - 0.5) - 1);
        if (xb < xa) continue;
        for (let X = xa; X <= xb; X++) {
          let t = v;
          if (fnc) {
            const dx = (X + 0.5 - OX) / K - e;
            t = v(ia * dx + ic * dy, ib * dx + id * dy, X, Y);
            if (t === null) continue;
          }
          buf[Y * S + X] = t < 0 ? 0 : t > 1 ? 1 : t;
        }
        if (xa < cur.x0) cur.x0 = xa; if (xb > cur.x1) cur.x1 = xb;
        if (Y < cur.y0) cur.y0 = Y; if (Y > cur.y1) cur.y1 = Y;
      }
    }
  }
  function box(x, y, w, h, v) { po([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], v); }
  // capsule; a function tone receives (x, y, t along, signed side -1..1 toward the light)
  function cap(x0, y0, x1, y1, r0, r1, v) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    let ux = -dy / L, uy = dx / L;
    if (ux * -0.45 + uy * -0.55 < 0) { ux = -ux; uy = -uy; }
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      return typeof v === "function" ? v(x, y, t, (ex * ux + ey * uy) / (r || 1)) : v;
    });
  }
  function rod(x0, y0, x1, y1, r0, r1, lo, hi) {
    cap(x0, y0, x1, y1, r0, r1, (x, y, t, s) => lerp(lo, hi, clamp(0.5 + 0.7 * s, 0, 1)));
  }
  function cyl(x, y, w, h, lo, hi) {
    box(x, y, w, h, (a) => lerp(lo, hi, clamp(Math.cos(((a - x) / w - 0.32) * 2.6), 0, 1)));
  }
  // stroke with a width given in device pixels
  function ln(x0, y0, x1, y1, v, th) { const r = (th || 2) / 2 / K; cap(x0, y0, x1, y1, r, r, v); }
  function path(p, v, th) { for (let k = 1; k < p.length; k++) ln(p[k - 1][0], p[k - 1][1], p[k][0], p[k][1], v, th); }
  function ring(cx, cy, rx, ry, th, v) {
    el(cx, cy, rx, ry, (x, y, X, Y) => {
      const mx = (x - cx) / Math.max(0.3, rx - th), my = (y - cy) / Math.max(0.3, ry - th);
      return mx * mx + my * my >= 1 ? val(v, x, y, X, Y) : null;
    });
  }
  function star(cx, cy, r, ri, n, rot, v) {
    const p = [];
    for (let k = 0; k < n * 2; k++) {
      const a = rot + k * Math.PI / n, q = k % 2 ? ri : r;
      p.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]);
    }
    po(p, v);
  }

  // a separate part: own thick outline over what is below, optional rotate / shift
  function layer(fn, o) {
    o = o || {};
    const under = cur, m = M;
    const top = pool[depth] || (pool[depth] = mk());
    depth++;
    const an = o.a || 0, ox = o.ox === undefined ? 34 : o.ox, oy = o.oy === undefined ? 34 : o.oy;
    const tx = o.tx || 0, ty = o.ty || 0;
    if (an || tx || ty) {
      const co = Math.cos(an), si = Math.sin(an);
      const e = ox + tx - co * ox + si * oy, f = oy + ty - si * ox - co * oy;
      M = [m[0] * co + m[2] * si, m[1] * co + m[3] * si, -m[0] * si + m[2] * co, -m[1] * si + m[3] * co,
        m[0] * e + m[2] * f + m[4], m[1] * e + m[3] * f + m[5]];
    }
    cur = top;
    fn();
    cur = under; M = m; depth--;
    if (top.x1 < 0) return;
    const th = o.line === undefined ? 2 : o.line, tv = o.oc || 0;
    const s = top.v, u = under.v;
    const put = (j, v) => {
      u[j] = v;
      const X = j % S, Y = (j / S) | 0;
      if (X < under.x0) under.x0 = X; if (X > under.x1) under.x1 = X;
      if (Y < under.y0) under.y0 = Y; if (Y > under.y1) under.y1 = Y;
    };
    if (th) {
      const off = th > 1 ? [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1] : [-1, 1, -S, S];
      for (let y = top.y0; y <= top.y1; y++) {
        for (let x = top.x0; x <= top.x1; x++) {
          const i = y * S + x;
          if (s[i] < 0 || (s[i - 1] >= 0 && s[i + 1] >= 0 && s[i - S] >= 0 && s[i + S] >= 0)) continue;
          for (let k = 0; k < off.length; k++) { const j = i + off[k]; if (s[j] < 0 && u[j] >= 0) u[j] = tv; }
        }
      }
    }
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (s[i] >= 0) { put(i, s[i]); s[i] = -1; }
      }
    }
    top.x0 = S; top.y0 = S; top.x1 = -1; top.y1 = -1;
  }

  // particles laid over the finished picture (design coords, radius in device pixels)
  function dot(x, y, r, c) { post.push([0, Math.round(OX + x * K), Math.round(OY + y * K), r || 2, c === undefined ? 1 : c]); }
  function spark(x, y, r) { post.push([1, Math.round(OX + x * K), Math.round(OY + y * K), Math.max(2, Math.round(r * K)), 1]); }
  function mark(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }

  function begin() { base.v.fill(-1); base.x0 = S; base.y0 = S; base.x1 = -1; base.y1 = -1; post.length = 0; }
  function end() {
    const v = base.v;
    out.fill(0);
    const xa = Math.max(0, base.x0 - 2), xb = Math.min(S - 1, base.x1 + 2);
    const ya = Math.max(0, base.y0 - 2), yb = Math.min(S - 1, base.y1 + 2);
    for (let y = ya; y <= yb; y++) {
      const row = (y & 7) * 8;
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x, t = v[i];
        if (t >= 0) { out[i] = t > THR[row + (x & 7)] ? WHITE : BLACK; continue; }
        if (x > 1 && y > 1 && x < S - 2 && y < S - 2 &&
          (v[i - 1] >= 0 || v[i + 1] >= 0 || v[i - S] >= 0 || v[i + S] >= 0 || v[i - 2] >= 0 || v[i + 2] >= 0 ||
            v[i - 2 * S] >= 0 || v[i + 2 * S] >= 0 || v[i - S - 1] >= 0 || v[i - S + 1] >= 0 || v[i + S - 1] >= 0 || v[i + S + 1] >= 0)) out[i] = BLACK;
      }
    }
    for (const p of post) {
      const X = p[1], Y = p[2], r = p[3];
      if (p[0] === 0) {
        const c = p[4] ? WHITE : BLACK, rim = p[4] ? BLACK : WHITE;
        const R = r + 1, n = Math.ceil(R);
        for (let dy = -n; dy <= n; dy++) {
          for (let dx = -n; dx <= n; dx++) {
            const d = Math.sqrt(dx * dx + dy * dy);
            if (d <= r - 0.5) mark(X + dx, Y + dy, c);
            else if (d <= R) mark(X + dx, Y + dy, p[4] || out[(Y + dy) * S + X + dx] ? rim : 0);
          }
        }
      } else {
        const w = (i) => Math.max(0, Math.round((r - i) * 0.34));
        for (let i = -r; i <= r; i++) {
          const h = w(Math.abs(i)) + 1;
          for (let j = -h; j <= h; j++) { mark(X + i, Y + j, BLACK); mark(X + j, Y + i, BLACK); }
        }
        mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
        for (let i = 1 - r; i < r; i++) {
          const h = w(Math.abs(i));
          for (let j = -h; j <= h; j++) { mark(X + i, Y + j, WHITE); mark(X + j, Y + i, WHITE); }
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }


  const jags = new Float32Array(S), angs = new Float32Array(S);
  for (let i = 0; i < S; i++) {
    const x = (i + 0.5 - OX) / K;
    jags[i] = Math.sin(x * 0.55) * 0.16 + Math.sin(x * 0.23 + 2) * 0.12;
    angs[i] = Math.asin(clamp((i - 78) / 14 / K, -1, 1));
  }
  function scene(f) {
    const t = f / N, roll = t * TAU;
    const bob = Math.sin(t * TAU * 2);
    // water
    ball(34, 48, 27.5, 12.4, 0.2, 0.5);
    for (let k = 0; k < 9; k++) {
      const x = 9 + mod(k * 19 + f, 46), y = 45 + (k * 5) % 13;
      if (Math.pow((x + 2 - 34) / 25, 2) + Math.pow((y - 48) / 11, 2) < 1) ln(x, y, x + 4, y, 1, 1.8);
    }
    layer(() => {
      const cy = 31 + bob, r = 14;
      box(16, cy - r, 40, r * 2, (x, y, X, Y) => {
        const v = clamp((y - cy) / r, -1, 1), row = Math.round((y - cy) * K + 78);
        const u = mod((angs[clamp(row, 0, S - 1)] - roll + jags[X]) / (TAU / 10), 1);
        const lit = v < -0.65 ? 0.62 : v < -0.15 ? 0.74 : v < 0.35 ? 0.5 : v < 0.72 ? 0.3 : 0.14;
        if (u < 0.2) return 0;
        if (u < 0.38) return lit + 0.26;
        return lit;
      });
      ball(56, cy, 5, 14, 0.1, 0.5);
      const kt = mod(roll + 1, TAU);
      if (Math.cos(kt) > 0.2) {
        const ky = cy + Math.sin(kt) * 11, h = Math.cos(kt);
        el(40, ky, 4, 3.2 * h, 0); el(40, ky, 2.7, 2.1 * h, 0.85); el(40, ky, 1.2, 0.9 * h, 0);
      }
      if (Math.cos(roll + 3.6) > 0.3) {
        const my = cy + Math.sin(roll + 3.6) * 11, h = Math.cos(roll + 3.6);
        for (const [dx, dy, rr] of [[-2.2, 0.6, 2], [0, -0.6, 2.4], [2.4, 0.4, 1.8]]) {
          el(27 + dx, my + dy * h, rr, rr * h, (x, y, X, Y) => (X + Y * 2) % 4 === 0 ? 0 : 0.88);
        }
      }
    });
    layer(() => {
      const cy = 31 + bob;
      el(16, cy, 9.2, 14.6, 0.14);
      ball(16, cy, 7.6, 12.6, 0.66, 1);
      ring(16, cy, 6, 10, 0.9, 0.18);
      ring(16, cy, 3.6, 6, 0.9, 0.18);
      el(16, cy, 1.3, 2, 0);
      for (let k = 0; k < 3; k++) {
        const a = roll + k * TAU / 3;
        ln(16 + Math.cos(a) * 1.2, cy + Math.sin(a) * 2, 16 + Math.cos(a) * (k ? 5 : 7.2), cy + Math.sin(a) * (k ? 8.5 : 12), 0, 1.6);
      }
    });
    // water line lapping over the trunk
    const top = (x) => 43 + Math.sin(x * 0.45 + roll * 2) * 1.3 + bob;
    layer(() => {
      box(9, 40, 51, 10, (x, y) => {
        const d = y - top(x);
        if (d < 0 || y > 49.4) return null;
        return d < 1.2 ? 1 : d < 2.2 ? 0 : mod(x + y * 2 + Math.sin(x * 0.3), 7) < 1.2 ? 0.9 : 0.42;
      });
    });
    for (let k = 0; k < 10; k++) {
      const p = mod(f + k * 5, 16) / 16;
      const side = k % 2 ? 1 : -1;
      const x = 34 + side * (18 + (k % 5) * 1.2 + p * 4);
      const y = 43 - Math.sin(p * Math.PI) * (7 + (k % 3) * 4);
      dot(x, y, k % 3 === 0 ? 2.4 : 1.5);
    }
  }

  return function(frame = 0) {
    begin();
    scene(mod(Math.floor(frame), N));
    return end();
  };
})();
return rolling_log_mono;
},
function(){
const garden_gnome_mono = (() => {
  // 庭の小人の置き物　12fps・48コマ
  const S = 156, N = 48, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const THR = new Float32Array(64);
  [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].forEach((v, i) => { THR[i] = (v + 0.5) / 64; });
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const span = (f, a, b) => clamp((f - a) / (b - a), 0, 1);
  const ease = (p) => p * p * (3 - 2 * p);
  const lerp = (a, b, p) => a + (b - a) * p;
  const mod = (a, m) => ((a % m) + m) % m;
  let K = 2.3, OX = 78 - 34 * 2.3, OY = 78 - 34 * 2.3;
  function view(k, cx, cy) { K = k; OX = 78 - cx * k; OY = 78 - cy * k; }

  const mk = () => ({ v: new Float32Array(S * S).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [];
  let cur = base, depth = 0, M = [1, 0, 0, 1, 0, 0];
  const post = [];

  // every drawing call ends up here: design coords -> device pixels
  function area(x0, y0, x1, y1, fn) {
    const a = M[0], b = M[1], c = M[2], d = M[3], e = M[4], f = M[5];
    let lx0 = 1e9, ly0 = 1e9, lx1 = -1e9, ly1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const x = k & 1 ? x1 : x0, y = k & 2 ? y1 : y0;
      const X = OX + K * (a * x + c * y + e), Y = OY + K * (b * x + d * y + f);
      if (X < lx0) lx0 = X; if (X > lx1) lx1 = X; if (Y < ly0) ly0 = Y; if (Y > ly1) ly1 = Y;
    }
    const xa = Math.max(1, Math.floor(lx0)), xb = Math.min(S - 2, Math.ceil(lx1));
    const ya = Math.max(1, Math.floor(ly0)), yb = Math.min(S - 2, Math.ceil(ly1));
    const det = a * d - b * c, ia = d / det, ib = -b / det, ic = -c / det, id = a / det;
    const buf = cur.v;
    for (let Y = ya; Y <= yb; Y++) {
      const dy = (Y + 0.5 - OY) / K - f;
      for (let X = xa; X <= xb; X++) {
        const dx = (X + 0.5 - OX) / K - e;
        const x = ia * dx + ic * dy, y = ib * dx + id * dy;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        const v = fn(x, y, X, Y);
        if (v === null || v === undefined) continue;
        buf[Y * S + X] = v < 0 ? 0 : v > 1 ? 1 : v;
        if (X < cur.x0) cur.x0 = X; if (X > cur.x1) cur.x1 = X;
        if (Y < cur.y0) cur.y0 = Y; if (Y > cur.y1) cur.y1 = Y;
      }
    }
  }
  const val = (v, x, y, X, Y) => typeof v === "function" ? v(x, y, X, Y) : v;
  function el(cx, cy, rx, ry, v) {
    if (!M[1] && !M[2] && M[0] === 1 && M[3] === 1) {
      const e = M[4], f = M[5], fnc = typeof v === "function", buf = cur.v;
      const Cy = OY + K * (cy + f), Cx = OX + K * (cx + e), Ry = ry * K, Rx = rx * K;
      const ya = Math.max(1, Math.ceil(Cy - Ry - 0.5)), yb = Math.min(S - 2, Math.floor(Cy + Ry - 0.5));
      for (let Y = ya; Y <= yb; Y++) {
        const ny = (Y + 0.5 - Cy) / Ry, h = Rx * Math.sqrt(Math.max(0, 1 - ny * ny));
        const xa = Math.max(1, Math.ceil(Cx - h - 0.5)), xb = Math.min(S - 2, Math.floor(Cx + h - 0.5));
        if (xb < xa) continue;
        const y = (Y + 0.5 - OY) / K - f;
        for (let X = xa; X <= xb; X++) {
          let t = v;
          if (fnc) { t = v((X + 0.5 - OX) / K - e, y, X, Y); if (t === null) continue; }
          buf[Y * S + X] = t < 0 ? 0 : t > 1 ? 1 : t;
        }
        if (xa < cur.x0) cur.x0 = xa; if (xb > cur.x1) cur.x1 = xb;
        if (Y < cur.y0) cur.y0 = Y; if (Y > cur.y1) cur.y1 = Y;
      }
      return;
    }
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      return nx * nx + ny * ny > 1 ? null : val(v, x, y, X, Y);
    });
  }
  // lit ellipsoid: lo = shadow tone, hi = light tone
  function ball(cx, cy, rx, ry, lo, hi) {
    el(cx, cy, rx, ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const l = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lerp(lo, hi, clamp((l + 0.35) / 1.25, 0, 1));
    });
  }
  // scanline polygon fill in device space (fast path for flat and shaded parts)
  function po(p, v) {
    const a = M[0], b = M[1], c = M[2], d = M[3], e = M[4], f = M[5];
    const n = p.length, px = new Array(n), py = new Array(n);
    let top = 1e9, bot = -1e9;
    for (let i = 0; i < n; i++) {
      px[i] = OX + K * (a * p[i][0] + c * p[i][1] + e);
      py[i] = OY + K * (b * p[i][0] + d * p[i][1] + f);
      if (py[i] < top) top = py[i]; if (py[i] > bot) bot = py[i];
    }
    const det = a * d - b * c, ia = d / det, ib = -b / det, ic = -c / det, id = a / det;
    const fnc = typeof v === "function", buf = cur.v, xs = [];
    const ya = Math.max(1, Math.ceil(top - 0.5)), yb = Math.min(S - 2, Math.floor(bot - 0.5));
    for (let Y = ya; Y <= yb; Y++) {
      const yc = Y + 0.5;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        if ((py[i] > yc) !== (py[j] > yc)) {
          const x = (px[j] - px[i]) * (yc - py[i]) / (py[j] - py[i]) + px[i];
          let k = xs.length;
          while (k > 0 && xs[k - 1] > x) { xs[k] = xs[k - 1]; k--; }
          xs[k] = x;
        }
      }
      const dy = (yc - OY) / K - f;
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(xs[k] - 0.5)), xb = Math.min(S - 2, Math.ceil(xs[k + 1] - 0.5) - 1);
        if (xb < xa) continue;
        for (let X = xa; X <= xb; X++) {
          let t = v;
          if (fnc) {
            const dx = (X + 0.5 - OX) / K - e;
            t = v(ia * dx + ic * dy, ib * dx + id * dy, X, Y);
            if (t === null) continue;
          }
          buf[Y * S + X] = t < 0 ? 0 : t > 1 ? 1 : t;
        }
        if (xa < cur.x0) cur.x0 = xa; if (xb > cur.x1) cur.x1 = xb;
        if (Y < cur.y0) cur.y0 = Y; if (Y > cur.y1) cur.y1 = Y;
      }
    }
  }
  function box(x, y, w, h, v) { po([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], v); }
  // capsule; a function tone receives (x, y, t along, signed side -1..1 toward the light)
  function cap(x0, y0, x1, y1, r0, r1, v) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    let ux = -dy / L, uy = dx / L;
    if (ux * -0.45 + uy * -0.55 < 0) { ux = -ux; uy = -uy; }
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > r * r) return null;
      return typeof v === "function" ? v(x, y, t, (ex * ux + ey * uy) / (r || 1)) : v;
    });
  }
  function rod(x0, y0, x1, y1, r0, r1, lo, hi) {
    cap(x0, y0, x1, y1, r0, r1, (x, y, t, s) => lerp(lo, hi, clamp(0.5 + 0.7 * s, 0, 1)));
  }
  function cyl(x, y, w, h, lo, hi) {
    box(x, y, w, h, (a) => lerp(lo, hi, clamp(Math.cos(((a - x) / w - 0.32) * 2.6), 0, 1)));
  }
  // stroke with a width given in device pixels
  function ln(x0, y0, x1, y1, v, th) { const r = (th || 2) / 2 / K; cap(x0, y0, x1, y1, r, r, v); }
  function path(p, v, th) { for (let k = 1; k < p.length; k++) ln(p[k - 1][0], p[k - 1][1], p[k][0], p[k][1], v, th); }
  function ring(cx, cy, rx, ry, th, v) {
    el(cx, cy, rx, ry, (x, y, X, Y) => {
      const mx = (x - cx) / Math.max(0.3, rx - th), my = (y - cy) / Math.max(0.3, ry - th);
      return mx * mx + my * my >= 1 ? val(v, x, y, X, Y) : null;
    });
  }
  function star(cx, cy, r, ri, n, rot, v) {
    const p = [];
    for (let k = 0; k < n * 2; k++) {
      const a = rot + k * Math.PI / n, q = k % 2 ? ri : r;
      p.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]);
    }
    po(p, v);
  }

  // a separate part: own thick outline over what is below, optional rotate / shift
  function layer(fn, o) {
    o = o || {};
    const under = cur, m = M;
    const top = pool[depth] || (pool[depth] = mk());
    depth++;
    const an = o.a || 0, ox = o.ox === undefined ? 34 : o.ox, oy = o.oy === undefined ? 34 : o.oy;
    const tx = o.tx || 0, ty = o.ty || 0;
    if (an || tx || ty) {
      const co = Math.cos(an), si = Math.sin(an);
      const e = ox + tx - co * ox + si * oy, f = oy + ty - si * ox - co * oy;
      M = [m[0] * co + m[2] * si, m[1] * co + m[3] * si, -m[0] * si + m[2] * co, -m[1] * si + m[3] * co,
        m[0] * e + m[2] * f + m[4], m[1] * e + m[3] * f + m[5]];
    }
    cur = top;
    fn();
    cur = under; M = m; depth--;
    if (top.x1 < 0) return;
    const th = o.line === undefined ? 2 : o.line, tv = o.oc || 0;
    const s = top.v, u = under.v;
    const put = (j, v) => {
      u[j] = v;
      const X = j % S, Y = (j / S) | 0;
      if (X < under.x0) under.x0 = X; if (X > under.x1) under.x1 = X;
      if (Y < under.y0) under.y0 = Y; if (Y > under.y1) under.y1 = Y;
    };
    if (th) {
      const off = th > 1 ? [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1] : [-1, 1, -S, S];
      for (let y = top.y0; y <= top.y1; y++) {
        for (let x = top.x0; x <= top.x1; x++) {
          const i = y * S + x;
          if (s[i] < 0 || (s[i - 1] >= 0 && s[i + 1] >= 0 && s[i - S] >= 0 && s[i + S] >= 0)) continue;
          for (let k = 0; k < off.length; k++) { const j = i + off[k]; if (s[j] < 0 && u[j] >= 0) u[j] = tv; }
        }
      }
    }
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (s[i] >= 0) { put(i, s[i]); s[i] = -1; }
      }
    }
    top.x0 = S; top.y0 = S; top.x1 = -1; top.y1 = -1;
  }

  // particles laid over the finished picture (design coords, radius in device pixels)
  function dot(x, y, r, c) { post.push([0, Math.round(OX + x * K), Math.round(OY + y * K), r || 2, c === undefined ? 1 : c]); }
  function spark(x, y, r) { post.push([1, Math.round(OX + x * K), Math.round(OY + y * K), Math.max(2, Math.round(r * K)), 1]); }
  function mark(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c; }

  function begin() { base.v.fill(-1); base.x0 = S; base.y0 = S; base.x1 = -1; base.y1 = -1; post.length = 0; }
  function end() {
    const v = base.v;
    out.fill(0);
    const xa = Math.max(0, base.x0 - 2), xb = Math.min(S - 1, base.x1 + 2);
    const ya = Math.max(0, base.y0 - 2), yb = Math.min(S - 1, base.y1 + 2);
    for (let y = ya; y <= yb; y++) {
      const row = (y & 7) * 8;
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x, t = v[i];
        if (t >= 0) { out[i] = t > THR[row + (x & 7)] ? WHITE : BLACK; continue; }
        if (x > 1 && y > 1 && x < S - 2 && y < S - 2 &&
          (v[i - 1] >= 0 || v[i + 1] >= 0 || v[i - S] >= 0 || v[i + S] >= 0 || v[i - 2] >= 0 || v[i + 2] >= 0 ||
            v[i - 2 * S] >= 0 || v[i + 2 * S] >= 0 || v[i - S - 1] >= 0 || v[i - S + 1] >= 0 || v[i + S - 1] >= 0 || v[i + S + 1] >= 0)) out[i] = BLACK;
      }
    }
    for (const p of post) {
      const X = p[1], Y = p[2], r = p[3];
      if (p[0] === 0) {
        const c = p[4] ? WHITE : BLACK, rim = p[4] ? BLACK : WHITE;
        const R = r + 1, n = Math.ceil(R);
        for (let dy = -n; dy <= n; dy++) {
          for (let dx = -n; dx <= n; dx++) {
            const d = Math.sqrt(dx * dx + dy * dy);
            if (d <= r - 0.5) mark(X + dx, Y + dy, c);
            else if (d <= R) mark(X + dx, Y + dy, p[4] || out[(Y + dy) * S + X + dx] ? rim : 0);
          }
        }
      } else {
        const w = (i) => Math.max(0, Math.round((r - i) * 0.34));
        for (let i = -r; i <= r; i++) {
          const h = w(Math.abs(i)) + 1;
          for (let j = -h; j <= h; j++) { mark(X + i, Y + j, BLACK); mark(X + j, Y + i, BLACK); }
        }
        mark(X - r - 1, Y, BLACK); mark(X + r + 1, Y, BLACK); mark(X, Y - r - 1, BLACK); mark(X, Y + r + 1, BLACK);
        for (let i = 1 - r; i < r; i++) {
          const h = w(Math.abs(i));
          for (let j = -h; j <= h; j++) { mark(X + i, Y + j, WHITE); mark(X + j, Y + i, WHITE); }
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }


  function scene(f) {
    const t = f / N;
    const tilt = 0.2 * ease(span(f, 6, 14)) - 0.2 * ease(span(f, 28, 36));
    ball(32, 57, 21, 5.2, 0.25, 0.85);
    for (let k = 0; k < 18; k++) el(14 + mod(k * 11, 36), 55 + mod(k * 7, 5), 0.6, 0.45, 0.15);
    layer(() => { ball(24, 54, 8, 4.6, 0.0, 0.5); el(21, 52.4, 2.6, 0.9, 0.95); });
    layer(() => { ball(40, 54, 8, 4.6, 0.0, 0.5); el(37, 52.4, 2.6, 0.9, 0.95); });
    // coat
    layer(() => {
      po([[22, 33], [43, 33], [48, 53], [17, 53]], (x) => x < 23 ? 0.6 : x < 34 ? 0.4 : x < 43 ? 0.24 : 0.1);
      ln(32, 36, 32, 46, 0.9, 1.6);
      box(19, 46.4, 28, 3.6, 0);
      box(28.6, 45.4, 7, 5.6, 1); box(30.4, 47, 3.4, 2.4, 0);
    });
    layer(() => rod(22, 36, 17, 45, 4.1, 3.6, 0.15, 0.65));
    layer(() => ball(17, 46, 3.4, 3.4, 0.6, 1));
    // head, hat and beard tilt together
    layer(() => {
      layer(() => ball(32, 27, 11, 9, 0.6, 0.98));
      layer(() => {
        po([[20, 27], [24, 31], [32, 29], [40, 31], [44, 27], [43, 37], [37, 43], [32, 48.5], [27, 43], [21, 37]], (x) => x < 39 ? 1 : 0.8);
        for (const [a, b, c, d] of [[24, 33, 27, 40], [29, 36, 31, 45], [36, 36, 34, 44], [40, 33, 37, 40]]) ln(a, b, c, d, 0.1, 1.2);
      });
      layer(() => ball(27.6, 31.4, 5, 2.7, 0.78, 1));
      layer(() => ball(36.4, 31.4, 5, 2.7, 0.78, 1));
      layer(() => { ball(32, 28.5, 3.3, 2.9, 0.35, 0.85); el(31, 27.4, 0.9, 0.8, 1); });
      const blink = f === 40 || f === 41;
      for (const ex of [27.6, 36.4]) {
        if (blink) ln(ex - 1.5, 24.8, ex + 1.5, 24.8, 0, 1.8);
        else { el(ex, 24.4, 1.4, 1.9, 0); el(ex - 0.4, 23.7, 0.55, 0.55, 1); }
        ln(ex - 2.2, 21.6, ex + 2.2, 21.4, 0, 1.6);
      }
      for (const ex of [23.4, 40.6]) for (let k = 0; k < 3; k++) el(ex + k * 0.9, 28.2 - (k % 2) * 0.6, 0.45, 0.45, 0.1);
      layer(() => {
        po([[19, 22], [25, 13], [31, 6], [37, 4], [43.5, 8], [38, 9], [41, 15], [45, 22]], (x, y) => {
          const u = x - 32 + (y - 14) * 0.25;
          return u < -5 ? 0.62 : u < 0 ? 0.42 : u < 7 ? 0.24 : 0.08;
        });
        ball(32, 21.2, 13.6, 3, 0.05, 0.6);
        path([[24.5, 17], [27.5, 12.5], [31, 9]], 1, 2.2);
      });
    }, { a: tilt, ox: 32, oy: 33 });
    // raised arm with lantern
    layer(() => rod(42, 36, 49, 39, 4.1, 3.6, 0.15, 0.65));
    const glow = 0.5 + 0.5 * Math.sin(t * TAU * 3);
    layer(() => {
      path([[48, 37], [54, 33.6], [58.4, 38]], 0.25, 2.6);
      po([[47.4, 40.4], [53.5, 34.6], [59.6, 40.4]], 0.18);
      box(49, 40, 10, 11, 1);
      ball(54, 45.6, 2.2, 3.2, 0.3, 0.3 + glow * 0.7);
      for (const x of [49, 57.8]) box(x, 40, 1.2, 11, 0);
      box(48, 50, 12, 3, 0.35);
    });
    layer(() => ball(48, 39, 3.2, 3.2, 0.6, 1));
    if (glow > 0.3) {
      for (let k = 0; k < 6; k++) {
        const a = k * TAU / 6 + 0.3, r = 8.5 + glow * 2.5;
        const x = 54 + Math.cos(a) * r, y = 45 + Math.sin(a) * r * 1.1;
        if (x > 50 || y > 55) dot(x, y, 1.4);
      }
      if (glow > 0.55) spark(61, 32, 2.6);
    }
    if (f >= 16 && f < 28) spark(14, 14 + ((f >> 2) & 1), f % 4 < 2 ? 3.4 : 2.4);
  }

  return function(frame = 0) {
    begin();
    scene(mod(Math.floor(frame), N));
    return end();
  };
})();
return garden_gnome_mono;
}
]);
