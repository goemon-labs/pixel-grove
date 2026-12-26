window.pixelBatch("5811-mono",[
function(){
const midwife_mono = (() => {
  // 赤子を抱く助産師　1bit 12fps 48コマ
  const K = 2.1906, OX = 4.46, OY = 6.81;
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
    const rock = 2.2 * Math.sin(ph * 2);
    const tilt = Math.sin(ph * 2);
    const hx = 33 + rock * 0.5;
    ball(hx + 1, 7, 7.5, 5, 0.22);
    curve(hx - 4, 6, hx + 1, 2.5, hx + 6, 6, W);
    poly([[24, 33], [43, 33], [47, 43], [53, 59], [14, 59], [20, 43]], (x, y) => 0.82 - Math.abs(x - 28) / 60);
    for (const [a, b] of [[27, 24], [40, 44], [34, 34], [20, 17], [47, 50]]) line(a, 48, b, 58, B);
    ell(26, 60.5, 5.2, 2.6, 0.25); ell(42, 60.5, 5.2, 2.6, 0.25);
    ball(hx, 20, 14, 13, 0.22);
    ball(hx, 22, 11.5, 11, 0.98, { lw: 1 }, 0.25);
    poly([[hx - 13, 21], [hx - 12, 13], [hx - 5, 8], [hx + 5, 8], [hx + 12, 13], [hx + 13, 21], [hx + 9, 15], [hx + 2, 14], [hx - 1, 17], [hx - 3, 14], [hx - 9, 17]], 0.18);
    curve(hx - 9, 13, hx - 4, 9, hx + 3, 10.5, W); curve(hx + 5, 11, hx + 9, 13, hx + 10, 16, W);
    rect(hx - 5, 8.5, 11, 2.6, W, { lw: 1 });
    for (const s of [-1, 1]) {
      const ex = hx + s * 5;
      curve(ex - 2.3, 23.5, ex, 20.8, ex + 2.3, 23.5, B, 2);
      line(ex - 2, 19.3, ex + 2, 18.8, B);
      for (let k = 0; k < 3; k++) line(ex + s * 1 + k * 1.3 - 1.3, 26.8, ex + s * 1 + k * 1.3 - 2, 27.8, B);
    }
    curve(hx - 2.4, 28.3, hx, 31, hx + 2.4, 28.3, B, 2);
    dot(hx, 25.5, B, 2);
    poly([[hx - 5.5, 33], [hx, 38], [hx + 5.5, 33]], W, { lw: 1 });
    const bx = 34 + rock, by = 43 + Math.abs(tilt) - 1;
    seg(23, 36, 18, 46 + tilt, 4.6, 4.1, 0.65);
    seg(45, 36, 50, 45 - tilt, 4.6, 4.1, 0.5);
    poly([[bx + 12, by - 2], [bx + 21, by + 3], [bx + 15, by + 8]], 0.85);
    ball(bx + 2, by + 3 - tilt, 16, 7.6, 0.95, undefined, 0.4);
    curve(bx - 4, by - 2 - tilt, bx + 4, by + 8, bx + 15, by, B);
    curve(bx - 1, by + 9 - tilt, bx + 7, by + 4, bx + 17, by + 6, B);
    ball(bx - 11, by - 1 + tilt, 8.2, 7.7, 0.9, undefined, 0.4);
    ball(bx - 10, by - 1 + tilt, 5.6, 5.6, 0.92, { lw: 1 }, 0.25);
    const fy = by - 1 + tilt;
    curve(bx - 13.5, fy - 1, bx - 12, fy + 0.5, bx - 10.8, fy - 1, B);
    curve(bx - 9.2, fy - 1, bx - 8, fy + 0.5, bx - 6.5, fy - 1, B);
    ell(bx - 10, fy + 2.4, 0.9, 0.9, B, { lw: 0 });
    curve(bx - 11.5, fy - 4.5, bx - 9.5, fy - 7, bx - 8.5, fy - 4.5, B);
    const wave = [0, 1, 2, 3, 2, 1][Math.floor(t / 4) % 6];
    seg(bx - 2, by + 1, bx - 1 + wave / 2, by - 4 - wave, 1.6, 1.6, W);
    ball(bx - 1 + wave / 2, by - 4 - wave, 2.3, 2.3, 0.95);
    line(bx - 1 + wave / 2, by - 6 - wave, bx - 1 + wave / 2, by - 4.5 - wave, B);
    seg(18, 46 + tilt, bx - 6, by + 8, 3.7, 3.1, 0.68);
    ball(bx - 3.5, by + 8, 3.7, 2.9, 0.92);
    seg(50, 45 - tilt, bx + 10, by + 8 - tilt, 3.7, 3.1, 0.52);
    ball(bx + 7.5, by + 9 - tilt, 3.7, 2.9, 0.92);
    for (const [x, v] of [[bx - 4, by + 8], [bx + 7, by + 9 - tilt]]) { line(x - 1, v, x + 1.5, v + 0.3, B); line(x - 1, v + 1.4, x + 1, v + 1.6, B); }
    for (let k = 0; k < 3; k++) {
      const q = ((t + k * 16) % 48) / 48, x = [11, 56, 51][k] + 2 * Math.sin(q * 7), v = 36 - q * 24;
      poly([[x, v + 3], [x - 3, v], [x - 2.5, v - 1.8], [x - 1, v - 1.8], [x, v - 0.6], [x + 1, v - 1.8], [x + 2.5, v - 1.8], [x + 3, v]], k % 2 ? 0.45 : W, { lw: 1 });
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
return midwife_mono;
},
function(){
const toyama_medicine_box_mono = (() => {
  // 置き薬の柳行李　1bit 12fps 48コマ
  const K = 2.1651, OX = -2.42, OY = 9.95;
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
    const u = (t + 18) % 48;
    const lift = u < 8 ? 0 : u < 14 ? (u - 8) * 1.7 : u < 36 ? 10 : u < 42 ? (42 - u) * 1.7 : 0;
    const weave = (x0, y0, w, h) => {
      rect(x0, y0, w, h, (x, y) => {
        const a = Math.floor((x - x0) / 2.6), b = Math.floor((y - y0) / 2);
        const fx = (x - x0) / 2.6 - a, fy = (y - y0) / 2 - b;
        if (fy > 0.72) return 0.15;
        const v = (a + b) % 2 ? (fx < 0.3 ? 0.4 : 1) : 0.45;
        return x > x0 + w - 6 ? v * 0.7 : v;
      });
      rr(x0 - 1, y0 - 0.5, w + 2, 2.8, 1, (x, y, px) => (px % 5 === 0 ? 0 : 0.9), { lw: 1 });
    };
    weave(9, 49, 44, 13);
    weave(9, 37, 44, 12);
    poly([[53, 38], [57, 34], [57, 58], [53, 61]], 0.2);
    if (lift > 1) {
      [[11, 0, W], [19, -3, 0.3], [27, 0, 0.75], [35, -2, 0.5], [43, 0, W]].forEach(([x, dy, c], i) => {
        const y = 39 - lift + dy;
        rect(x, y, 8, 13 - dy, c);
        rect(x + 1.8, y + 1.8, 4.4, 5.6, c === W ? 0.25 : W, { lw: 1 });
        stroke([[x + 3, y + 3], [x + 4.6, y + 4.4], [x + 3.2, y + 6]], c === W ? W : B, 1);
      });
    }
    rect(10, 37, 42, 3, 0.75);
    weave(9, 26 - lift, 44, 11);
    poly([[53, 27 - lift], [57, 23 - lift], [57, 33 - lift], [53, 36 - lift]], 0.2);
    poly([[13, 21 - lift], [56, 21 - lift], [53, 26 - lift], [9, 26 - lift]], (x, y, px, py) => ((px + py) % 6 === 0 || (px - py + 600) % 6 === 0 ? 0 : 0.95));
    const belt = (y, h) => { rect(24, y, 6, h, 0.2); line(25.3, y + 0.5, 25.3, y + h - 0.5, W); line(28.7, y + 0.5, 28.7, y + h - 0.5, W); };
    belt(21 - lift, 16); belt(40, 8); belt(52, 8);
    rr(23, 45.5, 8, 5, 1, 0.9); rect(25.5, 47, 3, 2, B, { lw: 0 });
    const q = (t % 16) / 16, bh = Math.sin(q * Math.PI) * 9, sq = q < 0.1 || q > 0.9 ? 1.5 : 0;
    const bx = 57, by = 17 - bh + sq;
    ell(bx, by, 7.4 + sq, 7.4 - sq, (x, y) => {
      const nx = (x - bx) / (7.4 + sq), ny = (y - by) / (7.4 - sq);
      const k = Math.floor((Math.atan(nx / Math.sqrt(Math.max(0.05, 1 - nx * nx - ny * ny))) + 1.6 + ph) / 0.8) % 4;
      const c = [0.3, 1, 0.65, 1][(k + 4) % 4];
      return Math.max(0.1, c - Math.max(0, nx * 0.3 + ny * 0.45));
    });
    ell(bx - 3, by - 3, 1.5, 1.1, W, { lw: 0 });
    rect(bx - 1.6, by - 8.6 + sq, 3.2, 2, B, { lw: 0 });
    if (lift >= 8) { if (t % 8 < 4) sparkle(15, 14, 4.5); else sparkle(38, 9, 4.5); }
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
return toyama_medicine_box_mono;
},
function(){
const soot_brush_mono = (() => {
  // 煙突すす払いブラシ　1bit 12fps 48コマ
  const K = 1.9809, OX = 10.79, OY = 15.74;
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
    const by = 7 * Math.sin(ph * 2);
    const cx = 37 + 2 * Math.sin(ph * 2 - 1), cy = 25 + by, rot = ph * 2;
    const midx = 17 - by * 0.6, midy = 44 + by * 0.4;
    const rod = bez(8, 61, midx, midy, cx, cy, 14);
    path(rod, 1.7, 1.7, 0.8);
    stroke(rod, B, 1);
    for (const k of [4, 8]) ell(rod[k][0], rod[k][1], 2.3, 2.3, 0.3, { lw: 1 });
    seg(7, 62, 12, 55, 3, 3, 0.35);
    for (const [a, b] of [[8, 60.5], [9.5, 58.5], [11, 56.5]]) line(a - 2, b - 1.4, a + 2, b + 1.4, W);
    const star = [];
    for (let i = 0; i < 44; i++) {
      const a = rot + i * Math.PI / 22, r = i % 2 ? 14 : 19 + (i % 4);
      star.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    poly(star, B);
    for (let i = 0; i < 22; i++) {
      const a = rot + i * Math.PI / 11;
      curve(cx + Math.cos(a) * 6, cy + Math.sin(a) * 6, cx + Math.cos(a) * 11, cy + Math.sin(a) * 11, cx + Math.cos(a - 0.3) * 16, cy + Math.sin(a - 0.3) * 16, W, 1);
    }
    curve(cx - 11, cy - 2, cx - 10, cy - 11, cx, cy - 12, W, 2);
    ball(cx, cy, 6, 6, 0.55, { lc: 1 });
    ell(cx, cy, 2, 2, B, { lw: 0 });
    for (const [x, off, s] of [[45, 0, 1], [30, 12, 0.8], [53, 24, 0.9], [39, 36, 1.1]]) {
      const q = ((t + off) % 48) / 48, r = (2 + Math.sin(q * Math.PI) * 3.5) * s;
      const u = x + 3 * Math.sin(q * 5), v = 41 + q * 16;
      const tone = q > 0.6 ? 0.72 : 0.42;
      ball(u - r * 0.8, v + 1, r * 0.65, r * 0.55, tone); ball(u + r * 0.9, v + 1, r * 0.75, r * 0.65, tone);
      ball(u, v, r, r * 0.85, tone);
      curve(u - r * 0.5, v, u, v - r * 0.6, u + r * 0.4, v - r * 0.1, W);
    }
    for (let k = 0; k < 10; k++) {
      const q = ((t * 2 + k * 11) % 48) / 48;
      dot(24 + (k * 13) % 34, 32 + q * 30, B, k % 3 ? 2 : 3);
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
return soot_brush_mono;
},
function(){
const mosaic_tiles_mono = (() => {
  // 色とりどりのモザイク片　1bit 12fps 48コマ
  const K = 2.2707, OX = 0.96, OY = 1.77;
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
    const art = ["..twt..", ".twwwt.", "twwgwwt", "wwgggww", "twwgwwt", "btwwwtb", ".btwtb."];
    const tile = (x, y, c) => {
      rect(x, y, 5, 5, (u, v) => {
        const a = u - x, b = v - y;
        const edge = a < 0.9 || b < 0.9, low = a > 4 || b > 4;
        if (c === "w") return low ? 0.6 : W;
        if (c === "g") return low ? B : edge ? W : (Math.floor(a * K / 2) + Math.floor(b * K / 2)) % 2 ? B : W;
        if (c === "t") return low ? B : edge ? 0.6 : 0.2;
        return edge ? 0.45 : B;
      });
      if (c === "b") dot(x + 1.4, y + 1.4, W, 2);
    };
    const cells = [];
    art.forEach((row, j) => { for (let i = 0; i < 7; i++) if (row[i] !== ".") cells.push([i, j, row[i]]); });
    const heap = [[5, 57], [11, 58], [17, 56], [23, 58], [29, 57], [35, 58], [41, 56], [47, 58], [53, 57], [58, 58], [9, 53], [20, 52], [32, 53], [44, 52], [52, 53], [15, 50], [38, 50], [27, 49]];
    const cols = ["t", "g", "w", "b", "t", "w"];
    heap.forEach(([x, y], i) => tile(x, y - (i % 3 === 0 ? 1 : 0), cols[(i * 5 + 1) % 6]));
    const n = cells.length, flying = [];
    cells.forEach(([i, j, c], k) => {
      const order = (k * 17) % n;
      let p = 1;
      if (t >= 30 && t < 36) p = 1 - Math.max(0, Math.min(1, (t - 30 - order / n * 2) / 4));
      else if (t >= 36) p = Math.max(0, Math.min(1, (t - 36 - order / n * 7) / 5));
      const tx = 14 + i * 6, ty = 4 + j * 6, h = heap[order % heap.length];
      if (p >= 1) tile(tx, ty, c);
      else if (p > 0) flying.push([h[0] + (tx - h[0]) * p, h[1] + (ty - h[1]) * p - Math.sin(p * Math.PI) * 4, c]);
    });
    for (const [x, y, c] of flying) tile(x, y, c);
    if (t < 30) {
      const d = (t * 4) % 120 - 10;
      if (d < 90) rect(8, 4, 48, 42, (x, y) => { const e = x - (8 + d - (y - 4)); return e >= 0 && e < 2 ? W : -1; }, { lw: 0, on: true });
      if (t % 12 < 6) sparkle(11, 9, t % 12 < 3 ? 5 : 3.5);
      else sparkle(57, 36, t % 12 < 9 ? 5 : 3.5);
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
return mosaic_tiles_mono;
},
function(){
const straddle_carrier_mono = (() => {
  // 港の門形荷役車　1bit 12fps 48コマ
  const K = 2.0462, OX = 8.58, OY = 15.88;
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
    const lift = 5 * Math.sin(ph);
    const blink = Math.floor(t / 3) % 2 === 0;
    const wheel = (x, y, r) => {
      ell(x, y, r, r, B);
      ell(x, y, r - 1.4, r - 1.4, 0.8, { lw: 0 });
      const a = ph * 6;
      line(x - Math.cos(a) * (r - 1.6), y - Math.sin(a) * (r - 1.6), x + Math.cos(a) * (r - 1.6), y + Math.sin(a) * (r - 1.6), B);
      line(x + Math.sin(a) * (r - 1.6), y - Math.cos(a) * (r - 1.6), x - Math.sin(a) * (r - 1.6), y + Math.cos(a) * (r - 1.6), B);
      dot(x, y, B, 3);
    };
    rect(18, 14, 4, 38, 0.3); rect(48, 14, 4, 38, 0.3); rect(17, 11, 36, 4, 0.45);
    wheel(21, 53, 3.8); wheel(50, 53, 3.8);
    const cy = 32 + lift;
    for (const x of [22.5, 46.5]) { line(x, 15, x, cy - 3, B, 2); line(x + 1, 15, x + 1, cy - 3, W); }
    rect(14, cy - 4, 41, 3, 0.75); rect(14, cy - 2, 3, 4, 0.55); rect(52, cy - 2, 3, 4, 0.55);
    rect(13, cy, 43, 19, (x, y) => {
      if (y < cy + 2) return 0.9;
      if (y > cy + 17 || x < 15.5 || x > 53.5) return 0.15;
      const f = ((x - 16) % 5 + 5) % 5;
      return f < 2 ? 0.25 : f < 3.2 ? 0.85 : 0.52;
    });
    rect(29, cy + 5.5, 13, 8, W);
    line(31, cy + 8, 40, cy + 8, B, 2); line(31, cy + 11, 37, cy + 11, B);
    for (const x of [8, 55]) {
      rect(x, 12, 5, 43, (u, v) => (v > 45 && v < 54 ? ((u + v) % 4 < 2 ? B : W) : u < x + 2 ? 1 : 0.62));
    }
    rect(6, 7, 56, 7, (x, y) => (y < 9 ? 1 : y > 12 ? 0.45 : 0.82));
    for (let x = 11; x < 42; x += 7) stroke([[x, 9], [x + 3.5, 12.5], [x + 7, 9]], B, 1);
    rr(45, 3.5, 14, 13, 2, 0.85);
    rect(47, 5.5, 10, 7, (x, y) => (x + y < 58 ? 0.75 : 0.25), { lw: 1 });
    line(48, 11, 52, 6.5, W, 2);
    rect(13.5, 5, 6, 2.4, 0.4);
    ball(16.5, 3.4, 2.4, 2.4, blink ? 1 : 0.3);
    if (blink) for (const [a, b] of [[-1, 0], [1, 0], [-0.7, -0.8], [0.7, -0.8], [0, -1]]) line(16.5 + a * 4, 3.4 + b * 4, 16.5 + a * 6.5, 3.4 + b * 6.5, B, 2);
    for (const x of [5, 47]) {
      rect(x, 53, 16, 4, (u, v) => (v < 54.5 ? 0.95 : 0.55));
      wheel(x + 4, 59, 4.2); wheel(x + 12, 59, 4.2);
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
return straddle_carrier_mono;
},
function(){
const roundhouse_shed_mono = (() => {
  // 扇形の機関車庫　1bit 12fps 48コマ
  const K = 2.0022, OX = 7.92, OY = 15.79;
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
    const lit4 = Math.floor(t / 12) % 4;
    const brick = base => (x, y) => {
      const row = Math.floor(y / 2.7);
      if (y - row * 2.7 < 0.6 || (x + (row % 2) * 2.7) % 5.4 < 0.6) return 0.12;
      return (Math.floor(x / 5.4) * 7 + row * 13) % 11 < 3 ? base + 0.2 : base;
    };
    poly([[4, 30], [21, 22], [21, 56], [4, 52]], brick(0.62));
    poly([[63, 30], [46, 22], [46, 56], [63, 52]], brick(0.38));
    rect(21, 22, 26, 34, brick(0.55));
    for (const x of [8, 56]) { rect(x, 17, 4, 10, brick(0.5)); rect(x - 1, 15.5, 6, 2.4, 0.9); }
    poly([[2, 28], [21, 17], [21, 23], [3, 32]], 0.35); line(3, 28.5, 20, 19, W);
    poly([[65, 28], [46, 17], [46, 23], [64, 32]], 0.2); line(64, 28.5, 47, 19, W);
    rect(32, 6, 5, 8, brick(0.5)); rect(31, 4.5, 7, 2.4, 0.9);
    poly([[19, 18], [25, 12], [43, 12], [49, 18], [49, 23], [19, 23]], (x, y) => ((x % 4) < 0.8 || y > 20.8 ? 0.15 : 0.55));
    ell(34, 18.5, 3.6, 3.6, W); stroke([[34, 16.5], [34, 18.5], [35.8, 19.3]], B, 1);
    [[13, 42, 6.5, 0.3], [54, 42, 6.5, 0.45], [34, 41, 10.2, 0.2]].forEach(([cx, top, w, c]) => {
      const i = cx < 20 ? 0 : cx > 45 ? 2 : 1;
      ell(cx, top - 3, w + 2.4, w + 1.4, 0.95); rect(cx - w - 2.4, top - 3, w * 2 + 4.8, 19, 0.95, { lw: 0 });
      ell(cx, top - 3, w, w - 0.8, B, { lw: 0 }); rect(cx - w, top - 3, w * 2, 19, B, { lw: 0 });
      const r = w - (i === 1 ? 2 : 1.2), ly = top + 4;
      rect(cx - 2.2, ly - r - 3, 4.4, 4, c, { lc: 1, lw: 1 });
      rect(cx - r, ly + r - 3, r * 2, 4, 0.55, { lc: 1, lw: 1 });
      ball(cx, ly, r, r, c, { lc: 1, lw: 1 });
      ell(cx, ly, r - 1.6, r - 1.6, B, { lw: 0 });
      ball(cx, ly, r - 2.2, r - 2.2, c, { lw: 0 });
      if (i === 1) for (let a = 0; a < 6.28; a += 0.8) dot(cx + Math.cos(a) * (r - 1), ly + Math.sin(a) * (r - 1), W, 1);
      const on = lit4 === i || lit4 === 3, lr = i === 1 ? 3 : 2.1;
      ell(cx, ly, lr, lr, on ? W : 0.4, { lw: 1 });
      if (!on) dot(cx - 0.7, ly - 0.7, W, 2);
      else for (let a = 0; a < 6.28; a += 0.785) line(cx + Math.cos(a + ph * 2) * (lr + 1), ly + Math.sin(a + ph * 2) * (lr + 1), cx + Math.cos(a + ph * 2) * (lr + 2.6), ly + Math.sin(a + ph * 2) * (lr + 2.6), W);
      for (const s of [-1, 1]) line(cx + s * (r - 1), top + 12, cx + s * (r + 1), top + 14, W, 2);
    });
    rect(3, 56, 62, 3, (x) => (x % 7 < 0.7 ? 0 : 0.85));
    for (const cx of [13, 34, 54]) {
      for (const [a, w] of [[60.3, 6], [62.6, 7.5]]) line(cx - w, a, cx + w, a, B, 3);
      line(cx - 4, 59, cx - 7, 65, B, 2); line(cx + 4, 59, cx + 7, 65, B, 2);
    }
    for (const [x, y, off] of [[34, 3, 0], [10, 13, 8], [58, 13, 16]]) {
      const q = ((t + off) % 24) / 24, r = 2 + q * 2.5;
      ball(x + q * 6 - r, y - q * 2 + 1.6, r * 0.65, r * 0.55, 0.85);
      ball(x + q * 6, y - q * 2 + 0.6, r, r * 0.8, 0.95);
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
return roundhouse_shed_mono;
},
function(){
const cat_whiskers_mono = (() => {
  // ぴんと伸びる猫ひげ　1bit 12fps 48コマ
  const K = 2.0689, OX = 7.07, OY = 11.5;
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
    const tw = t % 12 < 3 && t % 24 < 15 ? 1 : 0;
    poly([[15, 22], [18, 4], [31, 12]], 0.55);
    poly([[53, 22], [50, 4], [37, 12]], 0.4);
    ball(34, 30, 22, 22, 0.6);
    poly([[18.5, 16], [20, 8], [26.5, 12]], 0.85, { lw: 1 }); poly([[49.5, 16], [48, 8], [41.5, 12]], 0.85, { lw: 1 });
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) line(34 + s * (13 + k * 1.6), 13 + k, 34 + s * (12 + k * 1.4), 9 + k * 1.2, W);
    seg(34, 9.5, 34, 17, 1.2, 0.3, B, { lw: 0 }); seg(27.5, 10.5, 29, 16, 1.1, 0.3, B, { lw: 0 }); seg(40.5, 10.5, 39, 16, 1.1, 0.3, B, { lw: 0 });
    for (const s of [-1, 1]) for (const [a, b] of [[26, 27], [24, 33], [19, 39]]) seg(34 + s * 22, a, 34 + s * 16, a + 1.5, 1.3, 0.2, B, { lw: 0 });
    poly([[29, 18], [39, 18], [42, 34], [26, 34]], 0.93, { lw: 0 });
    for (const s of [-1, 1]) {
      const ex = 34 + s * 11, ey = 22;
      if (t >= 36 && t < 39) curve(ex - 4.5, ey, ex, ey + 2.5, ex + 4.5, ey, B, 2);
      else {
        ell(ex, ey, 5, 4.4, B, { lw: 0 });
        ball(ex, ey, 4, 3.4, 0.8, { lw: 0 });
        ell(ex, ey, 1.3 + (t % 48 > 20 && t % 48 < 32 ? 1.1 : 0), 3.4, B, { lw: 0 });
        ell(ex - 1.6, ey - 1.4, 1.1, 1.1, W, { lw: 0 });
      }
    }
    ball(34, 49, 9, 8, 0.92);
    for (const s of [-1, 1]) ball(34 + s * 9, 42 - tw, 11.2, 9.2, 0.98, undefined, 0.35);
    rect(31, 47, 6, 4, W, { lw: 0 });
    poly([[28, 31 - tw], [40, 31 - tw], [41, 34 - tw], [36, 39 - tw], [32, 39 - tw], [27, 34 - tw]], (x, y) => 0.55 - (y - 33) / 20);
    curve(29.5, 33 - tw, 31, 31.8 - tw, 34, 32 - tw, W, 2);
    ell(30.5, 35 - tw, 1.4, 1, B, { lw: 0 }); ell(37.5, 35 - tw, 1.4, 1, B, { lw: 0 });
    line(34, 39 - tw, 34, 45, B, 2);
    curve(34, 45, 31, 50, 26.5, 46, B, 2); curve(34, 45, 37, 50, 41.5, 46, B, 2);
    for (const s of [-1, 1]) for (const [a, b] of [[7, -3], [12, -2], [9, 1], [14, 2], [7, 4], [12, 5]]) ell(34 + s * a, 42 + b - tw, 0.8, 0.8, B, { lw: 0 });
    for (const s of [-1, 1]) {
      [[39, 29], [44, 43], [49, 57]].forEach(([y0, y1], i) => {
        const bend = 2.5 * Math.sin(ph * 3 - i * 1.4);
        path(bez(34 + s * 10, y0 - tw, 34 + s * 22, y0 - 5 + i * 2 + bend * 0.3, 34 + s * 32, y1 + bend, 14), 0.8, 0.2, W);
      });
      path(bez(34 + s * 10, 17, 34 + s * 14, 7, 34 + s * 23, 7 + Math.sin(ph * 2), 10), 0.6, 0.15, W);
    }
    if (t % 24 < 6) sparkle(61, 22, 4);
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
return cat_whiskers_mono;
},
function(){
const snow_angel_mono = (() => {
  // 雪の上の天使の跡　1bit 12fps 48コマ
  const K = 2.2167, OX = 2, OY = 3.58;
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
    const sw = 0.5 - 0.5 * Math.cos(ph * 3);
    const u = (t + 18) % 48, made = u < 16 ? u / 16 : 1, fade = u >= 42;
    const snow = [[34, 34, 29, 28], [14, 48, 10, 9], [54, 17, 10, 9], [52, 52, 10, 9], [14, 18, 9, 9]];
    if (scene.bg) g.set(scene.bg);
    else {
      for (const [x, y, rx, ry] of snow) ell(x, y, rx, ry, -1);
      for (const [x, y, rx, ry] of snow) ell(x, y, rx, ry, (a, b, px, py) => {
        const nx = (a - 34) / 29, ny = (b - 34) / 28;
        if (nx * nx + ny * ny > 0.74 && nx + ny > 0) return 0.78;
        return (px * 7 + py * 11) % 53 === 0 ? 0.3 : W;
      }, { lw: 0 });
      scene.bg = g.slice();
    }
    if (!fade) {
      for (const s of [-1, 1]) {
        const wing = [], a0 = 0.6 - 1.55 * made;
        for (let k = 0; k <= 12; k++) { const q = a0 + (0.6 - a0) * k / 12; wing.push([34 + s * Math.max(5, Math.cos(q) * 27), 29 + Math.sin(q) * 27]); }
        for (let k = 12; k >= 0; k--) { const q = a0 + (0.6 - a0) * k / 12; wing.push([34 + s * Math.max(5, Math.cos(q) * 9), 29 + Math.sin(q) * 9]); }
        poly(wing, (x, y) => {
          const r = Math.hypot(x - 34, y - 29), a = Math.atan2(y - 29, (x - 34) * s);
          return r > 24.8 ? 0.2 : (a * 7 + 20) % 1 < 0.18 ? 0.35 : 0.7;
        }, { lw: 1 });
      }
      poly([[34, 37], [34 + 8 + 10 * made, 61], [34 - 8 - 10 * made, 61]], 0.68, { lw: 1 });
      curve(34 - 8 - 10 * made, 61, 34, 65, 34 + 8 + 10 * made, 61, B, 2);
    }
    const armA = 0.55 - 1.3 * sw, legA = 0.12 + 0.36 * sw;
    for (const s of [-1, 1]) {
      seg(34 + s * 4, 43, 34 + s * (4 + Math.sin(legA) * 15), 43 + Math.cos(legA) * 13, 3.7, 3.3, 0.22);
      ball(34 + s * (4 + Math.sin(legA) * 16), 43 + Math.cos(legA) * 14, 4, 3.6, 0.4);
      const hx = 34 + s * (7 + Math.cos(armA) * 17), hy = 31 + Math.sin(armA) * 17;
      seg(34 + s * 6, 31, hx - s * Math.cos(armA) * 3, hy - Math.sin(armA) * 3, 3.9, 3.3, 0.45);
      seg(hx - s * Math.cos(armA) * 3, hy - Math.sin(armA) * 3, hx - s * Math.cos(armA) * 2, hy - Math.sin(armA) * 2, 3.5, 3.5, W, { lw: 1 });
      ball(hx, hy, 3.2, 3.2, 0.3);
    }
    poly([[27, 27], [41, 27], [45, 45], [23, 45]], (x) => 0.68 - (x - 23) / 55);
    line(34, 31, 34, 44, B, 2); rect(24, 43, 21, 2.4, W, { lw: 1 });
    dot(31.5, 34, W, 3); dot(31.5, 39, W, 3);
    ball(34, 19, 11.2, 10.7, 0.45);
    ell(34, 20, 8.4, 8.4, (x, y, px, py) => ((px + py) % 3 === 0 ? 0.5 : W), { lw: 1 });
    ball(34, 21, 6.6, 6.6, 0.99, { lw: 1 }, 0.2);
    poly([[28, 18], [34, 15], [40, 18], [36, 18], [33, 17], [31, 19]], 0.2, { lw: 0 });
    if (sw > 0.55) { curve(29.5, 22.5, 31, 20, 32.5, 22.5, B, 2); curve(35.5, 22.5, 37, 20, 38.5, 22.5, B, 2); }
    else { ell(31, 22, 1.2, 1.5, B, { lw: 0 }); ell(37, 22, 1.2, 1.5, B, { lw: 0 }); }
    for (const x of [29.5, 37.5]) { line(x, 25.4, x + 0.8, 24.4, B); line(x + 1.3, 25.4, x + 2.1, 24.4, B); }
    curve(32.5, 25, 34, 27.5, 35.5, 25, B, 2);
    rr(25.5, 27.5, 18, 3.6, 1.6, (x, y, px) => (px % 4 < 2 ? 0.95 : 0.65));
    ball(34, 8, 3.2, 3.2, 0.92);
    for (let k = 0; k < (fade ? 18 : 7); k++) bit(8 + (k * 17) % 53, 6 + ((k * 23 + t) % 48), k % 3 ? 0.6 : 1.2);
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
return snow_angel_mono;
},
function(){
const loft_bed_mono = (() => {
  // はしご付きロフトベッド　1bit 12fps 48コマ
  const K = 2.2167, OX = 2, OY = 9.92;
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
    const br = 1.3 + 1.3 * Math.sin(ph * 2);
    const flick = [0, 0, 1, 0, 1, 1, 0, 0][t % 8];
    const grain = base => (x, y) => (Math.abs(Math.sin(x * 2.3 + Math.sin(y * 0.4) * 2)) < 0.12 ? base - 0.4 : base);
    rect(10, 8, 3, 50, 0.55); rect(55, 8, 3, 50, 0.55);
    rect(17, 46, 25, 3, grain(0.85)); rect(19, 49, 2, 11, 0.6); rect(38, 49, 2, 11, 0.6);
    for (let k = 0; k < 9; k++) {
      const a = Math.PI * (0.05 + k * 0.11) + 0;
      line(26 + Math.cos(a) * 9, 40 + Math.sin(a) * 4, 26 + Math.cos(a) * (12 + flick * 2), 40 + Math.sin(a) * (7 + flick), B);
    }
    poly([[22, 35 - flick], [30, 35 - flick], [33, 41 - flick], [19, 41 - flick]], (x) => (x < 25 ? 1 : 0.7));
    rect(25, 41 - flick, 2, 4 + flick, 0.4, { lw: 1 }); ell(26, 45.3, 4.2, 1.5, 0.3, { lw: 1 });
    rect(32, 43, 8, 3, 0.3); rect(33, 40, 7, 3, 0.7);
    line(34, 41.5, 38, 41.5, B); line(34, 44.5, 37, 44.5, W);
    rect(29, 53, 10, 3, 0.45); rect(30, 56, 2, 5, 0.6); rect(36, 56, 2, 5, 0.6);
    rect(7, 27, 54, 7, grain(0.9));
    line(9, 28.5, 59, 28.5, W);
    rect(10, 20, 48, 7, 0.95);
    ball(17, 18, 8.2, 4.8, 0.85);
    ball(19, 15, 6.2, 5.6, 0.97, undefined, 0.25);
    ball(19, 11.5, 7.2, 4, 0.22); ball(14, 15, 3, 5, 0.22, { lw: 1 });
    curve(15, 10, 19, 8, 23, 10, W);
    curve(17, 15.5, 18.5, 17.2, 20, 15.5, B); curve(21.5, 15.5, 23, 17.2, 24.3, 15.5, B);
    line(17, 18.6, 18, 17.8, B); line(23, 18.6, 24, 17.8, B);
    poly([[24, 20 - br], [31, 16 - br], [43, 15 - br], [53, 18 - br], [59, 22], [59, 30], [24, 30], [22, 24]], (x, y) => 0.62 - (y - 22) / 40);
    poly([[23, 20 - br], [29, 17 - br], [29, 23 - br], [23, 25]], W, { lw: 1 });
    for (const [x, y] of [[34, 20], [43, 19], [51, 23], [38, 26], [47, 27]]) {
      const v = y - (y < 25 ? br : 0);
      sparkle(x, v, 2.6);
    }
    for (const x of [7, 57]) { rect(x, 6, 5, 55, (u) => (u < x + 2 ? 1 : u > x + 3.8 ? 0.45 : 0.82)); ball(x + 2.5, 6, 3, 3, 0.85); }
    rect(12, 22, 30, 2, 0.9); rect(20, 24, 2, 4, 0.7); rect(30, 24, 2, 4, 0.7);
    rect(12, 30, 45, 3, grain(0.75));
    for (const x of [43, 52]) rect(x, 24, 3, 37, (u) => (u < x + 1.4 ? 0.95 : 0.55));
    for (let y = 36; y < 58; y += 7) rect(45, y, 8, 3, 0.8);
    const u = (t % 24) / 24, zx = 27 + u * 8, zy = 10 - u * 5, n = u > 0.5 ? 4.5 : 3.5;
    path([[zx, zy - n], [zx + n, zy - n], [zx, zy], [zx + n, zy]], 0.8, 0.8, W, { lw: 1 });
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
return loft_bed_mono;
},
function(){
const dandelion_coffee_mono = (() => {
  // たんぽぽの根の珈琲　1bit 12fps 48コマ
  const K = 2.1651, OX = 6.86, OY = 3.77;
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
    ball(30, 59, 24.5, 4.5, 0.5);
    path(bez(44, 30, 58, 30, 54, 42, 10).concat(bez(54, 42, 51, 50, 42, 49, 10)), 2.4, 2.4, (x, y) => (y < 38 ? 0.95 : 0.6));
    poly([[13, 27], [46, 27], [45, 52], [40, 58], [19, 58], [14, 52]], (x, y, px, py) => {
      let v = 1 - Math.pow(Math.abs(x - 23) / 24, 1.5);
      if (y > 44.5) return Math.max(0.12, v * 0.45);
      if (y > 43) return B;
      if ((px * 7 + py * 13) % 41 === 0) return B;
      return v;
    });
    for (let x = 17; x < 45; x += 6) ell(x, 49, 1.4, 1.4, W, { lw: 1 });
    ell(29.5, 27, 16.6, 5.2, 0.92);
    ell(29.5, 27.5, 13.6, 3.6, (x, y) => (y < 26.5 ? B : 0.2), { lw: 1 });
    curve(19, 27.5, 22, 25.5, 30, 25.5, W);
    const bub = t % 12 < 6 ? 0 : 0.6;
    for (const [x, y] of [[23 + bub, 28.5], [36, 27], [34.5, 28]]) dot(x, y, W, 2);
    line(17, 32, 17, 41, W, 2);
    poly([[44, 57], [53, 49], [52, 55], [61, 54], [54, 60], [58, 63], [46, 61]], 0.38);
    stroke([[46, 59], [52, 57], [58, 55]], W, 1);
    seg(5, 55, 14, 60, 3, 1.9, 0.72); seg(14, 60, 25, 61, 1.9, 0.6, 0.72);
    seg(10, 58, 9, 63.5, 1, 0.5, 0.72); seg(16, 60, 20, 56.5, 1, 0.4, 0.72);
    for (const [x, y] of [[7, 55.5], [10, 57], [13, 59], [18, 60]]) curve(x - 0.5, y - 1.5, x + 1, y, x, y + 1.8, B);
    const sway = Math.sin(ph * 2);
    path(bez(50, 58, 58, 52, 54 + sway, 45, 10), 1.1, 1.1, 0.4);
    const fx = 53 + sway, fy = 43, petal = [];
    for (let i = 0; i < 32; i++) { const a = i * Math.PI / 16, r = i % 2 ? 0.66 : 1; petal.push([fx + Math.cos(a) * 10 * r, fy + Math.sin(a) * 7.8 * r]); }
    poly(petal, W);
    for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8 + 0.2; line(fx + Math.cos(a) * 3.5, fy + Math.sin(a) * 2.8, fx + Math.cos(a) * 6.5, fy + Math.sin(a) * 5, B); }
    ell(fx, fy, 3.4, 2.7, (x, y, px, py) => ((px + py) % 2 ? B : W), { lw: 0 });
    for (let k = 0; k < 3; k++) {
      const x = 21 + k * 8, p = [];
      for (let y = 21; y > 8 + (k % 2) * 3; y--) {
        if ((y * 2 + t + k * 9) % 24 < 15) p.push([x + 2.2 * Math.sin(y * 0.45 + ph * 2 + k * 2), y]);
        else if (p.length) { if (p.length > 1) path(p.slice(), 0.9, 0.9, W, { lw: 1 }); p.length = 0; }
      }
      if (p.length > 1) path(p, 0.9, 0.9, W, { lw: 1 });
    }
    for (let k = 0; k < 3; k++) {
      const q = ((t + k * 16) % 48) / 48;
      const x = 46 - q * 30 + Math.sin(q * 9 + k) * 5 + k * 3, y = 34 - q * 26;
      for (const [a, b] of [[-3, -2], [-1.5, -3.5], [0, -4], [1.5, -3.5], [3, -2]]) { line(x, y, x + a, y + b, B); bit(x + a, y + b, 0.7); }
      seg(x, y, x, y + 2.5, 0.5, 0.8, B, { lw: 0 });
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
return dandelion_coffee_mono;
}
]);
