window.pixelBatch("4631-mono",[
function(){
const ibex_mono = (() => {
  const K = 2.28, OX = 0.5, OY = 0.5;
  const S = 156, N = 48, TAU = Math.PI * 2, A = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const mk = () => ({ d: new Uint8Array(A), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [], cache = [], fx = [];
  let cur = base, ca = 1, sa = 0, ox = 0, oy = 0, tx = 0, ty = 0;
  function xf(a, x, y, dx, dy) {
    ca = Math.cos(a || 0); sa = Math.sin(a || 0); ox = x || 0; oy = y || 0; tx = dx || 0; ty = dy || 0;
  }
  const X = x => Math.round(OX + x * K), Y = y => Math.round(OY + y * K);
  function set(i, x, y, v) {
    cur.d[i] = v;
    if (x < cur.x0) cur.x0 = x; if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y; if (y > cur.y1) cur.y1 = y;
  }
  // v: 0 = black, 1 = white, between = ordered dither, null = skip
  function shape(x0, y0, x1, y1, fn, clip) {
    let l = 1e9, t = 1e9, r = -1e9, b = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - ox, cy = (k & 2 ? y1 : y0) - oy;
      const qx = OX + (ox + tx + cx * ca - cy * sa) * K, qy = OY + (oy + ty + cx * sa + cy * ca) * K;
      if (qx < l) l = qx; if (qx > r) r = qx; if (qy < t) t = qy; if (qy > b) b = qy;
    }
    l = Math.max(3, Math.floor(l)); t = Math.max(3, Math.floor(t));
    r = Math.min(S - 4, Math.ceil(r)); b = Math.min(S - 4, Math.ceil(b));
    const flat = typeof fn !== "function";
    for (let py = t; py <= b; py++) {
      for (let px = l; px <= r; px++) {
        const i = py * S + px;
        if (clip && !cur.d[i]) continue;
        const dx = (px - OX) / K - ox - tx, dy = (py - OY) / K - oy - ty;
        const lx = ox + dx * ca + dy * sa, ly = oy - dx * sa + dy * ca;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = flat ? fn : fn(lx, ly, px, py);
        if (v === null) continue;
        set(i, px, py, v > THR[(py & 3) * 4 + (px & 3)] ? 2 : 1);
      }
    }
  }
  function rect(x, y, w, h, col, clip) { shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, col, clip); }
  // shaded ellipse: tone lo (shadow) .. hi (lit from upper left)
  function ell(cx, cy, rx, ry, lo, hi, clip) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (hi === undefined) return lo;
      const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d);
      return lo + (hi - lo) * Math.max(0, Math.min(1, v * 1.25));
    }, clip);
  }
  function seg(x0, y0, x1, y1, r0, r1, col, clip) {
    const R = Math.max(r0, r1), ex = x1 - x0, ey = y1 - y0, L2 = ex * ex + ey * ey || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, px, py) => {
      let t = ((lx - x0) * ex + (ly - y0) * ey) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ex - lx, qy = y0 + t * ey - ly, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return null;
      return typeof col === "function" ? col(lx, ly, px, py, t) : col;
    }, clip);
  }
  // line with width in device pixels
  function ln(x0, y0, x1, y1, w, col, clip) { seg(x0, y0, x1, y1, w / 2 / K, w / 2 / K, col, clip); }
  function curve(p0, p1, p2, r0, r1, col, clip) {
    let qx = p0[0], qy = p0[1];
    for (let k = 1; k <= 10; k++) {
      const t = k / 10, u = 1 - t;
      const x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const y = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      seg(qx, qy, x, y, r0 + (r1 - r0) * (k - 1) / 10, r0 + (r1 - r0) * t, col, clip);
      qx = x; qy = y;
    }
  }
  function poly(pts, col, clip) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, px, py) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(lx, ly, px, py) : col) : null;
    }, clip);
  }
  const RING = [];
  for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if ((i || j) && i * i + j * j <= 5) RING.push(j * S + i);
  // composite a layer, outlining it where it overlaps what is behind
  function paste(L, prev, edge) {
    const s = L.d, d = prev.d, keep = cur;
    cur = prev;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (!s[i] || (s[i - 1] && s[i + 1] && s[i - S] && s[i + S])) continue;
        for (let k = 0; k < RING.length; k++) { const j = i + RING[k]; if (!s[j] && d[j]) d[j] = edge || 1; }
      }
    }
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (s[i]) set(i, x, y, s[i]);
      }
    }
    cur = keep;
  }
  function part(fn, edge) {
    const L = pool.pop() || mk(), prev = cur;
    cur = L; fn(); cur = prev;
    paste(L, prev, edge);
    L.d.fill(0); L.x0 = L.y0 = S; L.x1 = L.y1 = -1; pool.push(L);
  }
  // motionless artwork: rendered once, then pasted
  const baked = {};
  function still(key, fn) {
    let L = baked[key];
    if (!L) {
      L = baked[key] = mk();
      const prev = cur;
      cur = L; fn(); cur = prev;
    }
    paste(L, cur);
  }
  // overlay marks in device pixels, drawn above the outline
  function mark(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) base.d[y * S + x] = c; }
  function disc(cx, cy, r, c) {
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r * 0.6) mark(cx + i, cy + j, c);
  }
  function grain(x, y, r) { fx.push(() => { disc(X(x), Y(y), r + 1, 1); if (r > 0) disc(X(x), Y(y), r, 2); else mark(X(x), Y(y), 2); }); }
  function spark(x, y, r) {
    fx.push(() => {
      const cx = X(x), cy = Y(y);
      for (let i = -r - 1; i <= r + 1; i++) for (let j = -1; j <= 1; j++) { mark(cx + i, cy + j, 1); mark(cx + j, cy + i, 1); }
      for (let i = -r; i <= r; i++) { mark(cx + i, cy, 2); mark(cx, cy + i, 2); }
      if (r > 3) disc(cx, cy, 1, 2);
    });
  }
  function flush() {
    const d = base.d;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, v = d[i];
        if (v !== 1 && v !== 2) continue;
        if (d[i - 1] % 3 && d[i + 1] % 3 && d[i - S] % 3 && d[i + S] % 3) continue;
        for (let k = 0; k < RING.length; k++) { const j = i + RING[k]; if (!d[j]) d[j] = 3; }
      }
    }
    for (const f of fx) f();
    for (let i = 0; i < A; i++) { const v = d[i]; px32[i] = v === 2 ? 0xfffbffff : v ? 0xff1a1010 : 0; }
  }

  function scene(t, ph) {
    const u = t % 24, hop = u < 12 ? Math.sin(u / 12 * Math.PI) * 4 : 0;
    const nod = Math.sin(ph * 2) * 1.5, y = -hop;
    still('rock', () => part(() => {
      poly([[7, 61], [12, 55], [17, 53], [22, 50], [30, 52], [38, 49], [43, 51], [50, 50], [55, 55], [60, 61]], 0.2);
      poly([[7, 61], [12, 55], [17, 53], [22, 50], [30, 52], [28, 61]], 0.55);
      poly([[38, 49], [43, 51], [50, 50], [46, 57], [34, 61], [36, 55]], 0.5);
      poly([[22, 50], [30, 52], [38, 49], [36, 54], [26, 55]], 1);
      ln(17, 54, 14, 61, 2, 0); ln(30, 53, 33, 61, 2, 0); ln(50, 51, 52, 61, 2, 0); ln(22, 51, 26, 55, 1.4, 0); ln(43, 52, 46, 57, 1.4, 0);
    }));
    const horn = (dx, dy, back) => {
      const p0 = [46 + dx, 21 + y + dy], p1 = [41 + dx - nod, 5 + y + dy], p2 = [18 + dx - nod, 15 + y + dy + nod];
      part(() => {
        curve(p0, p1, p2, 3.8, 1, back ? 0.45 : 1);
        for (let k = 1; k < 8; k++) {
          const s = k / 9, q = 1 - s;
          const px = q * q * p0[0] + 2 * q * s * p1[0] + s * s * p2[0];
          const py = q * q * p0[1] + 2 * q * s * p1[1] + s * s * p2[1];
          part(() => { ell(px, py - 1.5, 2.6 - s * 1.4, 2.4 - s * 1.2, back ? 0.1 : 0.4, back ? 0.55 : 1); });
        }
      });
    };
    const leg = (x, hy, fx0, fy, tone) => part(() => {
      const kx = (x + fx0) / 2 + 1, ky = (hy + fy) / 2 + 1;
      seg(x, hy, kx, ky, 3, 2, tone);
      seg(kx, ky, fx0, fy - 2, 2, 1.6, tone);
      rect(fx0 - 2, fy - 2, 5, 3, 0);
      ln(fx0 - 1, fy - 1.5, fx0, fy - 1.5, 1.4, 1);
    });
    const fur = (base) => (lx, ly) => {
      const v = Math.sin(lx * 1.7 + ly * 0.6) * Math.sin(ly * 1.4 - lx * 0.3);
      return v > 0.62 ? base * 0.25 : base;
    };
    horn(4, 1, true);
    const tuck = hop > 1 ? 3 : 0;
    leg(22, 37 + y, 24 + tuck, 52 + y - tuck, 0.2);
    leg(40, 39 + y, 43 - tuck, 51 + y - tuck, 0.2);
    part(() => {
      seg(16, 31 + y, 13, 26 + y - (u < 12 ? 1 : 0), 2.6, 1.2, 0.25);
      ell(29, 36 + y, 15, 10, 0.2, 0.85);
      ell(38, 34 + y, 10, 10.5, 0.3, 0.9);
      shape(14, 24 + y, 49, 47 + y, (lx, ly) => Math.sin(lx * 1.7 + ly * 0.6) * Math.sin(ly * 1.4 - lx * 0.3) > 0.68 ? 0 : null, true);
      ell(30, 43 + y, 10, 3, 1, undefined, true);
    });
    leg(18, 38 + y, 17 + tuck, 53 + y - tuck, 0.6);
    leg(37, 40 + y, 36 - tuck, 52 + y - tuck, 0.6);
    part(() => {
      poly([[36, 29 + y], [45, 20 + y], [52, 25 + y], [48, 38 + y], [40, 40 + y]], fur(0.75));
      ell(49, 25 + y, 7.5, 6.5, 0.45, 1);
      ell(55, 29 + y, 6, 4.2, 0.55, 1);
      part(() => { ell(57, 30 + y, 3.4, 2.6, 1); });
    });
    part(() => { ell(59.3, 29 + y, 1.2, 1, 0); });
    ln(55.5, 32 + y, 58, 31.8 + y, 1.6, 0);
    part(() => { poly([[52, 32 + y], [56.5, 33 + y], [53, 40 + y + nod]], 0.3); });
    part(() => { seg(44, 22 + y, 39, 25 + y, 2.2, 0.9, 0.8); ln(43, 22.8 + y, 40.5, 24.5 + y, 1.6, 0); });
    horn(0, 0, false);
    if (t % 24 === 20 || t % 24 === 21) ln(49.5, 24.5 + y, 53, 24.5 + y, 2.2, 0);
    else { ell(51.3, 24 + y, 2.3, 2.3, 0); ell(51.3, 24 + y, 1.6, 1.6, 1); ell(51.8, 24 + y, 1, 1.2, 0); }
    if (u >= 11 && u < 17) {
      for (const [x, s] of [[13, -1], [27, 1], [47, 1]]) {
        grain(x + s * (u - 11), 52 - (u - 11) / 2, 1); grain(x + s * (u - 10), 53, 1);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    if (cache[t]) px32.set(cache[t]);
    else {
      base.d.fill(0); base.x0 = base.y0 = S; base.x1 = base.y1 = -1; fx.length = 0; cur = base; xf();
      scene(t, t * TAU / N);
      flush();
      cache[t] = px32.slice();
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ibex_mono;
},
function(){
const jiangshi_mono = (() => {
  const K = 2.25, OX = 8, OY = 3;
  const S = 156, N = 48, TAU = Math.PI * 2, A = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const mk = () => ({ d: new Uint8Array(A), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [], cache = [], fx = [];
  let cur = base, ca = 1, sa = 0, ox = 0, oy = 0, tx = 0, ty = 0;
  function xf(a, x, y, dx, dy) {
    ca = Math.cos(a || 0); sa = Math.sin(a || 0); ox = x || 0; oy = y || 0; tx = dx || 0; ty = dy || 0;
  }
  const X = x => Math.round(OX + x * K), Y = y => Math.round(OY + y * K);
  function set(i, x, y, v) {
    cur.d[i] = v;
    if (x < cur.x0) cur.x0 = x; if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y; if (y > cur.y1) cur.y1 = y;
  }
  // v: 0 = black, 1 = white, between = ordered dither, null = skip
  function shape(x0, y0, x1, y1, fn, clip) {
    let l = 1e9, t = 1e9, r = -1e9, b = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - ox, cy = (k & 2 ? y1 : y0) - oy;
      const qx = OX + (ox + tx + cx * ca - cy * sa) * K, qy = OY + (oy + ty + cx * sa + cy * ca) * K;
      if (qx < l) l = qx; if (qx > r) r = qx; if (qy < t) t = qy; if (qy > b) b = qy;
    }
    l = Math.max(3, Math.floor(l)); t = Math.max(3, Math.floor(t));
    r = Math.min(S - 4, Math.ceil(r)); b = Math.min(S - 4, Math.ceil(b));
    const flat = typeof fn !== "function";
    for (let py = t; py <= b; py++) {
      for (let px = l; px <= r; px++) {
        const i = py * S + px;
        if (clip && !cur.d[i]) continue;
        const dx = (px - OX) / K - ox - tx, dy = (py - OY) / K - oy - ty;
        const lx = ox + dx * ca + dy * sa, ly = oy - dx * sa + dy * ca;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = flat ? fn : fn(lx, ly, px, py);
        if (v === null) continue;
        set(i, px, py, v > THR[(py & 3) * 4 + (px & 3)] ? 2 : 1);
      }
    }
  }
  function rect(x, y, w, h, col, clip) { shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, col, clip); }
  // shaded ellipse: tone lo (shadow) .. hi (lit from upper left)
  function ell(cx, cy, rx, ry, lo, hi, clip) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (hi === undefined) return lo;
      const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d);
      return lo + (hi - lo) * Math.max(0, Math.min(1, v * 1.25));
    }, clip);
  }
  function seg(x0, y0, x1, y1, r0, r1, col, clip) {
    const R = Math.max(r0, r1), ex = x1 - x0, ey = y1 - y0, L2 = ex * ex + ey * ey || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, px, py) => {
      let t = ((lx - x0) * ex + (ly - y0) * ey) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ex - lx, qy = y0 + t * ey - ly, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return null;
      return typeof col === "function" ? col(lx, ly, px, py, t) : col;
    }, clip);
  }
  // line with width in device pixels
  function ln(x0, y0, x1, y1, w, col, clip) { seg(x0, y0, x1, y1, w / 2 / K, w / 2 / K, col, clip); }
  function curve(p0, p1, p2, r0, r1, col, clip) {
    let qx = p0[0], qy = p0[1];
    for (let k = 1; k <= 10; k++) {
      const t = k / 10, u = 1 - t;
      const x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const y = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      seg(qx, qy, x, y, r0 + (r1 - r0) * (k - 1) / 10, r0 + (r1 - r0) * t, col, clip);
      qx = x; qy = y;
    }
  }
  function poly(pts, col, clip) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, px, py) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(lx, ly, px, py) : col) : null;
    }, clip);
  }
  const RING = [];
  for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if ((i || j) && i * i + j * j <= 5) RING.push(j * S + i);
  // composite a layer, outlining it where it overlaps what is behind
  function paste(L, prev, edge) {
    const s = L.d, d = prev.d, keep = cur;
    cur = prev;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (!s[i] || (s[i - 1] && s[i + 1] && s[i - S] && s[i + S])) continue;
        for (let k = 0; k < RING.length; k++) { const j = i + RING[k]; if (!s[j] && d[j]) d[j] = edge || 1; }
      }
    }
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (s[i]) set(i, x, y, s[i]);
      }
    }
    cur = keep;
  }
  function part(fn, edge) {
    const L = pool.pop() || mk(), prev = cur;
    cur = L; fn(); cur = prev;
    paste(L, prev, edge);
    L.d.fill(0); L.x0 = L.y0 = S; L.x1 = L.y1 = -1; pool.push(L);
  }
  // motionless artwork: rendered once, then pasted
  const baked = {};
  function still(key, fn) {
    let L = baked[key];
    if (!L) {
      L = baked[key] = mk();
      const prev = cur;
      cur = L; fn(); cur = prev;
    }
    paste(L, cur);
  }
  // overlay marks in device pixels, drawn above the outline
  function mark(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) base.d[y * S + x] = c; }
  function disc(cx, cy, r, c) {
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r * 0.6) mark(cx + i, cy + j, c);
  }
  function grain(x, y, r) { fx.push(() => { disc(X(x), Y(y), r + 1, 1); if (r > 0) disc(X(x), Y(y), r, 2); else mark(X(x), Y(y), 2); }); }
  function spark(x, y, r) {
    fx.push(() => {
      const cx = X(x), cy = Y(y);
      for (let i = -r - 1; i <= r + 1; i++) for (let j = -1; j <= 1; j++) { mark(cx + i, cy + j, 1); mark(cx + j, cy + i, 1); }
      for (let i = -r; i <= r; i++) { mark(cx + i, cy, 2); mark(cx, cy + i, 2); }
      if (r > 3) disc(cx, cy, 1, 2);
    });
  }
  function flush() {
    const d = base.d;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, v = d[i];
        if (v !== 1 && v !== 2) continue;
        if (d[i - 1] % 3 && d[i + 1] % 3 && d[i - S] % 3 && d[i + S] % 3) continue;
        for (let k = 0; k < RING.length; k++) { const j = i + RING[k]; if (!d[j]) d[j] = 3; }
      }
    }
    for (const f of fx) f();
    for (let i = 0; i < A; i++) { const v = d[i]; px32[i] = v === 2 ? 0xfffbffff : v ? 0xff1a1010 : 0; }
  }

  function scene(t, ph) {
    const u = t % 24;
    const air = u < 16 ? Math.sin(u / 16 * Math.PI) : 0;
    const y = -air * 4;
    const by = y + (u >= 17 && u < 20 ? 2 : u >= 20 && u < 22 ? 1 : 0);
    part(() => { ell(30, 61.8, 15 - air * 5, 1.6 - air * 0.5, 0.25); });
    const arm = (dx, dy, lo, hi) => {
      part(() => {
        poly([[32 + dx, 36 + by + dy], [50 + dx, 37 + by + dy], [51 + dx, 46 + by + dy], [44 + dx, 45 + by + dy], [33 + dx, 44 + by + dy]], (lx, ly) => ly < 39 + by + dy ? hi : ly < 43 + by + dy ? lo : lo * 0.4);
        part(() => { rect(48 + dx, 37 + by + dy, 3, 9, 1); ln(49 + dx, 39 + by + dy, 49 + dx, 44 + by + dy, 1.4, 0); });
      });
      part(() => {
        ell(54 + dx, 40 + by + dy, 3.5, 3, 0.6, 1);
        for (let k = 0; k < 3; k++) part(() => { seg(54 + dx + k * 2, 41 + by + dy, 55 + dx + k * 2, 45 + by + dy + (air > 0.5 ? -1 : 0), 1, 0.6, 0.85); });
      });
    };
    arm(3, -5, 0.12, 0.3);
    part(() => {
      for (const x of [22, 34]) part(() => { rect(x, 55 + y, 7, 6, 0); rect(x, 59 + y, 10, 3, 0); ln(x, 61 + y, x + 9, 61 + y, 2, 1); ln(x + 1.2, 56 + y, x + 1.2, 58 + y, 1.4, 1); });
    });
    part(() => {
      poly([[22, 35 + by], [39, 35 + by], [43, 57 + y], [17, 57 + y]], lx => lx < 24 ? 0.45 : lx < 36 ? 0.18 : 0.06);
      poly([[24, 45 + by], [36, 45 + by], [38, 57 + y], [22, 57 + y]], 0);
      ln(30, 46 + by, 30, 56 + y, 1.4, 1);
      rect(17, 54 + y, 27, 3.4, 0);
      for (let x = 18; x < 43; x += 4) curve([x, 57 + y], [x + 1.6, 52.6 + y], [x + 3.4, 57 + y], 0.55, 0.55, 1);
      ln(17, 53.6 + y, 43, 53.6 + y, 2, 1);
      part(() => { rect(20, 44 + by, 21, 3, 0.55); ln(20, 44.2 + by, 40, 44.2 + by, 1.6, 1); });
      part(() => { ell(30, 40.5 + by, 4.2, 3.7, 1); ell(30, 40.5 + by, 2.4, 2, 0.35); });
      rect(29, 40 + by, 3, 2, 0);
      ln(23, 35 + by, 30, 37.5 + by, 3, 1); ln(38, 35 + by, 30, 37.5 + by, 3, 1);
    });
    part(() => {
      ell(30, 26 + by, 11.5, 10.5, 0.75, 1);
      part(() => { ell(19, 27 + by, 2.2, 3, 0.8); ln(19, 26 + by, 19.3, 28.5 + by, 1.4, 0); });
    });
    for (const x of [23, 34]) {
      ell(x + 2, 25.8 + by, 2.9, 2.4, 0); ell(x + 2, 26 + by, 1.6, 1.2, 1); ell(x + 2.2, 26.2 + by, 0.7, 0.7, 0);
      ln(x - 1, 21.8 + by + (x < 30 ? -0.8 : 1), x + 4, 21.8 + by + (x < 30 ? 1 : -0.8), 2.6, 0);
    }
    ell(21.5, 30.5 + by, 2, 1.3, 0.5); ell(39.5, 30.5 + by, 2, 1.3, 0.5);
    rect(27, 31 + by, 7, 2.6, 0);
    for (const x of [28, 32]) poly([[x - 0.8, 32.4 + by], [x + 0.8, 32.4 + by], [x, 35 + by]], 1);
    part(() => { ell(30, 15.5 + by, 10, 5.5, 0, 0.55); });
    part(() => {
      poly([[15, 16 + by], [20, 13 + by], [40, 13 + by], [45, 16 + by], [42, 20 + by], [18, 20 + by]], (lx, ly) => ly < 16 + by ? 0.25 : 0);
      ln(17, 16.5 + by, 43, 16.5 + by, 2.4, 1);
    });
    part(() => { ell(30, 9.8 + by, 2.8, 2.8, 0.15, 1); });
    const flap = air * 4 + Math.sin(ph * 4);
    part(() => {
      poly([[27.5, 17 + by], [34.5, 17 + by], [34.5 + flap, 30 + by - flap / 2], [27.5 + flap, 30 + by - flap / 2]], 1);
      ln(28.5 + flap * 0.1, 18.5 + by, 33.5 + flap * 0.1, 18.5 + by, 1.6, 0);
      ln(29.5 + flap * 0.85, 27.5 + by - flap / 2, 32.5 + flap * 0.85, 27.5 + by - flap / 2, 1.6, 0);
    });
    arm(0, 0, 0.3, 0.6);
    if (u >= 16 && u < 21) {
      for (const s of [-1, 1]) {
        const d = 14 + (u - 16) * 1.5;
        grain(30 + s * d, 61, 1); grain(30 + s * (d + 2), 58.5, 1); grain(30 + s * (d - 1), 56, 0);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    if (cache[t]) px32.set(cache[t]);
    else {
      base.d.fill(0); base.x0 = base.y0 = S; base.x1 = base.y1 = -1; fx.length = 0; cur = base; xf();
      scene(t, t * TAU / N);
      flush();
      cache[t] = px32.slice();
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return jiangshi_mono;
},
function(){
const animal_onesie_mono = (() => {
  const K = 2.26, OX = 1, OY = 1;
  const S = 156, N = 48, TAU = Math.PI * 2, A = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const mk = () => ({ d: new Uint8Array(A), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [], cache = [], fx = [];
  let cur = base, ca = 1, sa = 0, ox = 0, oy = 0, tx = 0, ty = 0;
  function xf(a, x, y, dx, dy) {
    ca = Math.cos(a || 0); sa = Math.sin(a || 0); ox = x || 0; oy = y || 0; tx = dx || 0; ty = dy || 0;
  }
  const X = x => Math.round(OX + x * K), Y = y => Math.round(OY + y * K);
  function set(i, x, y, v) {
    cur.d[i] = v;
    if (x < cur.x0) cur.x0 = x; if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y; if (y > cur.y1) cur.y1 = y;
  }
  // v: 0 = black, 1 = white, between = ordered dither, null = skip
  function shape(x0, y0, x1, y1, fn, clip) {
    let l = 1e9, t = 1e9, r = -1e9, b = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - ox, cy = (k & 2 ? y1 : y0) - oy;
      const qx = OX + (ox + tx + cx * ca - cy * sa) * K, qy = OY + (oy + ty + cx * sa + cy * ca) * K;
      if (qx < l) l = qx; if (qx > r) r = qx; if (qy < t) t = qy; if (qy > b) b = qy;
    }
    l = Math.max(3, Math.floor(l)); t = Math.max(3, Math.floor(t));
    r = Math.min(S - 4, Math.ceil(r)); b = Math.min(S - 4, Math.ceil(b));
    const flat = typeof fn !== "function";
    for (let py = t; py <= b; py++) {
      for (let px = l; px <= r; px++) {
        const i = py * S + px;
        if (clip && !cur.d[i]) continue;
        const dx = (px - OX) / K - ox - tx, dy = (py - OY) / K - oy - ty;
        const lx = ox + dx * ca + dy * sa, ly = oy - dx * sa + dy * ca;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = flat ? fn : fn(lx, ly, px, py);
        if (v === null) continue;
        set(i, px, py, v > THR[(py & 3) * 4 + (px & 3)] ? 2 : 1);
      }
    }
  }
  function rect(x, y, w, h, col, clip) { shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, col, clip); }
  // shaded ellipse: tone lo (shadow) .. hi (lit from upper left)
  function ell(cx, cy, rx, ry, lo, hi, clip) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (hi === undefined) return lo;
      const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d);
      return lo + (hi - lo) * Math.max(0, Math.min(1, v * 1.25));
    }, clip);
  }
  function seg(x0, y0, x1, y1, r0, r1, col, clip) {
    const R = Math.max(r0, r1), ex = x1 - x0, ey = y1 - y0, L2 = ex * ex + ey * ey || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, px, py) => {
      let t = ((lx - x0) * ex + (ly - y0) * ey) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ex - lx, qy = y0 + t * ey - ly, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return null;
      return typeof col === "function" ? col(lx, ly, px, py, t) : col;
    }, clip);
  }
  // line with width in device pixels
  function ln(x0, y0, x1, y1, w, col, clip) { seg(x0, y0, x1, y1, w / 2 / K, w / 2 / K, col, clip); }
  function curve(p0, p1, p2, r0, r1, col, clip) {
    let qx = p0[0], qy = p0[1];
    for (let k = 1; k <= 10; k++) {
      const t = k / 10, u = 1 - t;
      const x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const y = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      seg(qx, qy, x, y, r0 + (r1 - r0) * (k - 1) / 10, r0 + (r1 - r0) * t, col, clip);
      qx = x; qy = y;
    }
  }
  function poly(pts, col, clip) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, px, py) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(lx, ly, px, py) : col) : null;
    }, clip);
  }
  const RING = [];
  for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if ((i || j) && i * i + j * j <= 5) RING.push(j * S + i);
  // composite a layer, outlining it where it overlaps what is behind
  function paste(L, prev, edge) {
    const s = L.d, d = prev.d, keep = cur;
    cur = prev;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (!s[i] || (s[i - 1] && s[i + 1] && s[i - S] && s[i + S])) continue;
        for (let k = 0; k < RING.length; k++) { const j = i + RING[k]; if (!s[j] && d[j]) d[j] = edge || 1; }
      }
    }
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (s[i]) set(i, x, y, s[i]);
      }
    }
    cur = keep;
  }
  function part(fn, edge) {
    const L = pool.pop() || mk(), prev = cur;
    cur = L; fn(); cur = prev;
    paste(L, prev, edge);
    L.d.fill(0); L.x0 = L.y0 = S; L.x1 = L.y1 = -1; pool.push(L);
  }
  // motionless artwork: rendered once, then pasted
  const baked = {};
  function still(key, fn) {
    let L = baked[key];
    if (!L) {
      L = baked[key] = mk();
      const prev = cur;
      cur = L; fn(); cur = prev;
    }
    paste(L, cur);
  }
  // overlay marks in device pixels, drawn above the outline
  function mark(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) base.d[y * S + x] = c; }
  function disc(cx, cy, r, c) {
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r * 0.6) mark(cx + i, cy + j, c);
  }
  function grain(x, y, r) { fx.push(() => { disc(X(x), Y(y), r + 1, 1); if (r > 0) disc(X(x), Y(y), r, 2); else mark(X(x), Y(y), 2); }); }
  function spark(x, y, r) {
    fx.push(() => {
      const cx = X(x), cy = Y(y);
      for (let i = -r - 1; i <= r + 1; i++) for (let j = -1; j <= 1; j++) { mark(cx + i, cy + j, 1); mark(cx + j, cy + i, 1); }
      for (let i = -r; i <= r; i++) { mark(cx + i, cy, 2); mark(cx, cy + i, 2); }
      if (r > 3) disc(cx, cy, 1, 2);
    });
  }
  function flush() {
    const d = base.d;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, v = d[i];
        if (v !== 1 && v !== 2) continue;
        if (d[i - 1] % 3 && d[i + 1] % 3 && d[i - S] % 3 && d[i + S] % 3) continue;
        for (let k = 0; k < RING.length; k++) { const j = i + RING[k]; if (!d[j]) d[j] = 3; }
      }
    }
    for (const f of fx) f();
    for (let i = 0; i < A; i++) { const v = d[i]; px32[i] = v === 2 ? 0xfffbffff : v ? 0xff1a1010 : 0; }
  }

  function scene(t, ph) {
    const wag = Math.sin(ph * 2), bob = Math.max(0, Math.sin(ph * 4));
    const fleece = (lx, ly, px, py) => (((px + (py >> 2) * 3) % 6 === 0 && py % 4 < 2) ? 0 : null);
    const spike = (x, y, a, r) => part(() => {
      const c = Math.cos(a), s = Math.sin(a);
      poly([[x - s * r, y + c * r], [x + c * r * 1.7, y + s * r * 1.7], [x + s * r, y - c * r]], (lx, ly) => ly - y < (lx - x) * 0.3 ? 1 : 0.5);
    });
    spike(45, 14 - bob, -0.6, 3.5); spike(48, 22 - bob, 0, 3.5);
    const tx0 = 57 + wag * 3, ty0 = 43 - wag * 5;
    spike(48, 47, -1.3 - wag * 0.2, 3); spike(53, 46 - wag * 2, -1.1 - wag * 0.3, 2.8);
    part(() => {
      curve([40, 50], [52, 56], [tx0, ty0], 6.5, 1.8, (lx, ly) => ly < 50 - wag * 2 ? 0.55 : 0.25);
      shape(34, 30, 62, 60, fleece, true);
    });
    part(() => {
      part(() => { seg(20, 36, 9, 46 + bob, 5.5, 4.5, 0.6); shape(4, 30, 26, 52, fleece, true); });
      part(() => { ell(9, 47 + bob, 4.5, 4, 0.3, 0.85); });
      part(() => { seg(41, 36, 51, 44 - bob, 5.5, 4.5, 0.4); shape(36, 30, 57, 50, fleece, true); });
      part(() => { ell(51, 45 - bob, 4.5, 4, 0.2, 0.75); });
    });
    part(() => {
      seg(24, 46, 21, 57, 7, 5.5, 0.55); seg(38, 46, 41, 57, 7, 5.5, 0.4);
      ell(30.5, 42, 13.5, 14, 0.25, 0.75);
      shape(14, 28, 48, 62, fleece, true);
    });
    for (const x of [20, 41]) {
      part(() => { ell(x, 57.5, 7.5, 4.5, 0.3, 0.85); });
      for (let k = -1; k <= 1; k++) part(() => { ell(x + k * 4, 59.8, 1.4, 1.6, 1); });
    }
    part(() => { ell(30.5, 45, 8, 10, 0.85, 1); for (let y = 41; y < 54; y += 4) curve([23, y], [30.5, y + 2], [38, y], 0.3, 0.3, 0, true); });
    ln(30.5, 34.5, 30.5, 39, 1.6, 0);
    part(() => { ell(30.5, 40.5, 1.6, 1.6, 0.5, 1); });
    for (const [x] of [[17], [44]]) {
      part(() => { ell(x, 11 - bob, 6, 6, 0.3, 0.85); part(() => { ell(x, 11 - bob, 3, 3, 1); ell(x, 11.8 - bob, 1.8, 1.6, 0.4); }); });
    }
    spike(30.5, 10 - bob, -Math.PI / 2, 3.5); spike(24, 11 - bob, -1.95, 2.6); spike(37, 11 - bob, -1.19, 2.6);
    part(() => { ell(30.5, 22 - bob, 16.5, 14, 0.25, 0.8); shape(13, 7, 48, 37, fleece, true); });
    part(() => { ell(30.5, 26 - bob, 10.8, 8.8, 1); part(() => { ell(30.5, 27 - bob, 8.5, 7, 0, 0.2); }); });
    for (let k = 0; k < 4; k++) {
      const x = 24 + k * 4.4, y = 19.3 - bob + (k === 0 || k === 3 ? 1.5 : 0);
      poly([[x - 1.7, y], [x + 1.7, y], [x, y + 3.8]], 1);
    }
    for (const x of [23.8, 37.2]) {
      part(() => { ell(x, 13.2 - bob, 2.8, 3.2, 1); });
      ell(x + 0.3, 13.8 - bob, 1.6, 2.1, 0); ell(x - 0.2, 12.9 - bob, 0.6, 0.6, 1);
    }
    ell(29, 16.5 - bob, 0.7, 0.6, 0); ell(32, 16.5 - bob, 0.7, 0.6, 0);
    for (const [x0, x1] of [[27, 25], [34, 36]]) {
      ln(x0, 34 - bob, x1, 40, 3.4, 0); ln(x0, 34 - bob, x1, 40, 1.4, 1);
      part(() => { ell(x1, 41, 1.8, 1.8, 0.7, 1); });
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    if (cache[t]) px32.set(cache[t]);
    else {
      base.d.fill(0); base.x0 = base.y0 = S; base.x1 = base.y1 = -1; fx.length = 0; cur = base; xf();
      scene(t, t * TAU / N);
      flush();
      cache[t] = px32.slice();
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return animal_onesie_mono;
},
function(){
const galette_des_rois_mono = (() => {
  const K = 2.28, OX = 2, OY = 1.5;
  const S = 156, N = 48, TAU = Math.PI * 2, A = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const mk = () => ({ d: new Uint8Array(A), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [], cache = [], fx = [];
  let cur = base, ca = 1, sa = 0, ox = 0, oy = 0, tx = 0, ty = 0;
  function xf(a, x, y, dx, dy) {
    ca = Math.cos(a || 0); sa = Math.sin(a || 0); ox = x || 0; oy = y || 0; tx = dx || 0; ty = dy || 0;
  }
  const X = x => Math.round(OX + x * K), Y = y => Math.round(OY + y * K);
  function set(i, x, y, v) {
    cur.d[i] = v;
    if (x < cur.x0) cur.x0 = x; if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y; if (y > cur.y1) cur.y1 = y;
  }
  // v: 0 = black, 1 = white, between = ordered dither, null = skip
  function shape(x0, y0, x1, y1, fn, clip) {
    let l = 1e9, t = 1e9, r = -1e9, b = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - ox, cy = (k & 2 ? y1 : y0) - oy;
      const qx = OX + (ox + tx + cx * ca - cy * sa) * K, qy = OY + (oy + ty + cx * sa + cy * ca) * K;
      if (qx < l) l = qx; if (qx > r) r = qx; if (qy < t) t = qy; if (qy > b) b = qy;
    }
    l = Math.max(3, Math.floor(l)); t = Math.max(3, Math.floor(t));
    r = Math.min(S - 4, Math.ceil(r)); b = Math.min(S - 4, Math.ceil(b));
    const flat = typeof fn !== "function";
    for (let py = t; py <= b; py++) {
      for (let px = l; px <= r; px++) {
        const i = py * S + px;
        if (clip && !cur.d[i]) continue;
        const dx = (px - OX) / K - ox - tx, dy = (py - OY) / K - oy - ty;
        const lx = ox + dx * ca + dy * sa, ly = oy - dx * sa + dy * ca;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = flat ? fn : fn(lx, ly, px, py);
        if (v === null) continue;
        set(i, px, py, v > THR[(py & 3) * 4 + (px & 3)] ? 2 : 1);
      }
    }
  }
  function rect(x, y, w, h, col, clip) { shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, col, clip); }
  // shaded ellipse: tone lo (shadow) .. hi (lit from upper left)
  function ell(cx, cy, rx, ry, lo, hi, clip) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (hi === undefined) return lo;
      const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d);
      return lo + (hi - lo) * Math.max(0, Math.min(1, v * 1.25));
    }, clip);
  }
  function seg(x0, y0, x1, y1, r0, r1, col, clip) {
    const R = Math.max(r0, r1), ex = x1 - x0, ey = y1 - y0, L2 = ex * ex + ey * ey || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, px, py) => {
      let t = ((lx - x0) * ex + (ly - y0) * ey) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ex - lx, qy = y0 + t * ey - ly, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return null;
      return typeof col === "function" ? col(lx, ly, px, py, t) : col;
    }, clip);
  }
  // line with width in device pixels
  function ln(x0, y0, x1, y1, w, col, clip) { seg(x0, y0, x1, y1, w / 2 / K, w / 2 / K, col, clip); }
  function curve(p0, p1, p2, r0, r1, col, clip) {
    let qx = p0[0], qy = p0[1];
    for (let k = 1; k <= 10; k++) {
      const t = k / 10, u = 1 - t;
      const x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const y = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      seg(qx, qy, x, y, r0 + (r1 - r0) * (k - 1) / 10, r0 + (r1 - r0) * t, col, clip);
      qx = x; qy = y;
    }
  }
  function poly(pts, col, clip) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, px, py) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(lx, ly, px, py) : col) : null;
    }, clip);
  }
  const RING = [];
  for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if ((i || j) && i * i + j * j <= 5) RING.push(j * S + i);
  // composite a layer, outlining it where it overlaps what is behind
  function paste(L, prev, edge) {
    const s = L.d, d = prev.d, keep = cur;
    cur = prev;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (!s[i] || (s[i - 1] && s[i + 1] && s[i - S] && s[i + S])) continue;
        for (let k = 0; k < RING.length; k++) { const j = i + RING[k]; if (!s[j] && d[j]) d[j] = edge || 1; }
      }
    }
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (s[i]) set(i, x, y, s[i]);
      }
    }
    cur = keep;
  }
  function part(fn, edge) {
    const L = pool.pop() || mk(), prev = cur;
    cur = L; fn(); cur = prev;
    paste(L, prev, edge);
    L.d.fill(0); L.x0 = L.y0 = S; L.x1 = L.y1 = -1; pool.push(L);
  }
  // motionless artwork: rendered once, then pasted
  const baked = {};
  function still(key, fn) {
    let L = baked[key];
    if (!L) {
      L = baked[key] = mk();
      const prev = cur;
      cur = L; fn(); cur = prev;
    }
    paste(L, cur);
  }
  // overlay marks in device pixels, drawn above the outline
  function mark(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) base.d[y * S + x] = c; }
  function disc(cx, cy, r, c) {
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r * 0.6) mark(cx + i, cy + j, c);
  }
  function grain(x, y, r) { fx.push(() => { disc(X(x), Y(y), r + 1, 1); if (r > 0) disc(X(x), Y(y), r, 2); else mark(X(x), Y(y), 2); }); }
  function spark(x, y, r) {
    fx.push(() => {
      const cx = X(x), cy = Y(y);
      for (let i = -r - 1; i <= r + 1; i++) for (let j = -1; j <= 1; j++) { mark(cx + i, cy + j, 1); mark(cx + j, cy + i, 1); }
      for (let i = -r; i <= r; i++) { mark(cx + i, cy, 2); mark(cx, cy + i, 2); }
      if (r > 3) disc(cx, cy, 1, 2);
    });
  }
  function flush() {
    const d = base.d;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, v = d[i];
        if (v !== 1 && v !== 2) continue;
        if (d[i - 1] % 3 && d[i + 1] % 3 && d[i - S] % 3 && d[i + S] % 3) continue;
        for (let k = 0; k < RING.length; k++) { const j = i + RING[k]; if (!d[j]) d[j] = 3; }
      }
    }
    for (const f of fx) f();
    for (let i = 0; i < A; i++) { const v = d[i]; px32[i] = v === 2 ? 0xfffbffff : v ? 0xff1a1010 : 0; }
  }

  function scene(t, ph) {
    const out = (0.5 - 0.5 * Math.cos(ph + 2.2)) * 9;
    const cx = 31, cy = 34, RX = 26, RY = 15, TH = 9;
    const A0 = 0.35, A1 = 1.35;
    const norm = (x, y) => Math.hypot((x - cx) / RX, (y - cy) / RY);
    const inCut = (x, y) => { const a = Math.atan2((y - cy) / RY, (x - cx) / RX); return a > A0 && a < A1; };
    function pie(dx, dy, slice) {
      const has = (x, y) => norm(x, y) <= 1 && inCut(x, y) === slice;
      part(() => {
        shape((slice ? cx - 1 : cx - RX) + dx, (slice ? cy - 1 : cy - RY) + dy, cx + RX + dx, cy + RY + TH + dy, (lx, ly) => {
          const x = lx - dx, y = ly - dy;
          if (has(x, y)) {
            const r = norm(x, y), a = Math.atan2((y - cy) / RY, (x - cx) / RX);
            if (r > 0.88) return Math.sin(a * 24) > 0.2 ? 0.2 : (x + y * 2 < cx + cy * 2 ? 0.9 : 0.55);
            if (r > 0.83) return 0;
            if (((x - cx + 14) ** 2 / 60 + (y - cy + 4) ** 2 / 9) < 1) return 1;
            const leaf = Math.sin(a * 9 + r * 7);
            return leaf > 0.86 ? 0 : leaf > 0.4 ? 0.95 : x + y < cx + cy - 8 ? 0.78 : 0.55;
          }
          for (let k = 1; k <= TH; k++) {
            if (has(x, y - k)) {
              if (!slice && inCut(x, y - k)) return null;
              const v = k < 2 ? 0 : k < 4 ? 0.9 : k < 6 ? 0.55 : k < 7 ? 0 : k < 9 ? 0.75 : 0.2;
              return x > cx + 14 && k > 1 ? v * 0.55 : v;
            }
          }
          return null;
        });
      });
    }
    function face(a, dx, dy) {
      const ex = cx + Math.cos(a) * RX + dx, ey = cy + Math.sin(a) * RY + dy;
      part(() => {
        poly([[cx + dx, cy + dy], [ex, ey], [ex, ey + TH], [cx + dx, cy + dy + TH]], (lx, ly) => {
          const s = (lx - cx - dx) / (ex - cx - dx || 1);
          const k = ly - (cy + dy + (ey - cy - dy) * s);
          return k < 1.5 ? 0.6 : k < 7 ? (Math.sin(lx * 2 + ly * 1.4) > 0.6 ? 0.45 : 1) : 0.3;
        });
      });
    }
    still('pie', () => { pie(0, 0, false); face(A0, 0, 0); });
    const fx0 = 38, fy = 40;
    if (out > 1) {
      part(() => {
        part(() => { ell(fx0, fy + 6, 3.6, 4, 0.1, 0.6); });
        part(() => { ell(fx0, fy + 1, 3, 3, 0.8, 1); });
        part(() => { poly([[fx0 - 3.4, fy - 0.5], [fx0, fy - 5], [fx0 + 3.4, fy - 0.5]], 0.35); });
        ell(fx0 - 1.2, fy + 1.2, 0.6, 0.6, 0); ell(fx0 + 1.2, fy + 1.2, 0.6, 0.6, 0);
        ln(fx0 - 2, fy + 6, fx0 + 2, fy + 6, 2, 1);
      });
      if (out > 4 && t % 8 < 5) spark(fx0 + 4.5, fy - 2, t % 8 < 2 ? 3 : 6);
    }
    const dx = out * 0.75, dy = out * 0.85;
    face(A1, dx, dy);
    pie(dx, dy, true);
    still('crown', () => {
      part(() => {
        poly([[20, 33], [18, 15], [25, 23], [30, 10], [35, 23], [43, 14], [41, 33], [30, 36]], lx => lx < 25 ? 1 : lx < 36 ? 0.85 : 0.5);
        curve([20, 30], [30, 36], [41, 30], 1.7, 1.7, 1);
        curve([20, 27.6], [30, 33.6], [41, 27.6], 0.4, 0.4, 0);
        curve([20, 32.6], [30, 38.6], [41, 32.6], 0.5, 0.5, 0);
        ln(22, 20, 23, 27, 1.4, 0); ln(30, 15, 29.5, 24, 1.4, 0); ln(40, 19, 38.5, 27, 1.4, 0);
        for (const [x, y, r] of [[30, 29.5, 2.6], [23, 28.5, 1.7], [37, 28.5, 1.7]]) part(() => { ell(x, y, r, r, 0.05, 0.9); });
      });
      for (const [x, y] of [[18, 14.5], [30, 9.8], [43, 13.5]]) part(() => { ell(x, y, 2.2, 2.2, 0.5, 1); });
    });
    if (t % 16 < 6) spark(24, 17, t % 16 < 3 ? 5 : 3);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    if (cache[t]) px32.set(cache[t]);
    else {
      base.d.fill(0); base.x0 = base.y0 = S; base.x1 = base.y1 = -1; fx.length = 0; cur = base; xf();
      scene(t, t * TAU / N);
      flush();
      cache[t] = px32.slice();
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return galette_des_rois_mono;
},
function(){
const snake_charmer_mono = (() => {
  const K = 2.28, OX = -1, OY = -1;
  const S = 156, N = 48, TAU = Math.PI * 2, A = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const mk = () => ({ d: new Uint8Array(A), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [], cache = [], fx = [];
  let cur = base, ca = 1, sa = 0, ox = 0, oy = 0, tx = 0, ty = 0;
  function xf(a, x, y, dx, dy) {
    ca = Math.cos(a || 0); sa = Math.sin(a || 0); ox = x || 0; oy = y || 0; tx = dx || 0; ty = dy || 0;
  }
  const X = x => Math.round(OX + x * K), Y = y => Math.round(OY + y * K);
  function set(i, x, y, v) {
    cur.d[i] = v;
    if (x < cur.x0) cur.x0 = x; if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y; if (y > cur.y1) cur.y1 = y;
  }
  // v: 0 = black, 1 = white, between = ordered dither, null = skip
  function shape(x0, y0, x1, y1, fn, clip) {
    let l = 1e9, t = 1e9, r = -1e9, b = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - ox, cy = (k & 2 ? y1 : y0) - oy;
      const qx = OX + (ox + tx + cx * ca - cy * sa) * K, qy = OY + (oy + ty + cx * sa + cy * ca) * K;
      if (qx < l) l = qx; if (qx > r) r = qx; if (qy < t) t = qy; if (qy > b) b = qy;
    }
    l = Math.max(3, Math.floor(l)); t = Math.max(3, Math.floor(t));
    r = Math.min(S - 4, Math.ceil(r)); b = Math.min(S - 4, Math.ceil(b));
    const flat = typeof fn !== "function";
    for (let py = t; py <= b; py++) {
      for (let px = l; px <= r; px++) {
        const i = py * S + px;
        if (clip && !cur.d[i]) continue;
        const dx = (px - OX) / K - ox - tx, dy = (py - OY) / K - oy - ty;
        const lx = ox + dx * ca + dy * sa, ly = oy - dx * sa + dy * ca;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = flat ? fn : fn(lx, ly, px, py);
        if (v === null) continue;
        set(i, px, py, v > THR[(py & 3) * 4 + (px & 3)] ? 2 : 1);
      }
    }
  }
  function rect(x, y, w, h, col, clip) { shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, col, clip); }
  // shaded ellipse: tone lo (shadow) .. hi (lit from upper left)
  function ell(cx, cy, rx, ry, lo, hi, clip) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (hi === undefined) return lo;
      const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d);
      return lo + (hi - lo) * Math.max(0, Math.min(1, v * 1.25));
    }, clip);
  }
  function seg(x0, y0, x1, y1, r0, r1, col, clip) {
    const R = Math.max(r0, r1), ex = x1 - x0, ey = y1 - y0, L2 = ex * ex + ey * ey || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, px, py) => {
      let t = ((lx - x0) * ex + (ly - y0) * ey) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ex - lx, qy = y0 + t * ey - ly, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return null;
      return typeof col === "function" ? col(lx, ly, px, py, t) : col;
    }, clip);
  }
  // line with width in device pixels
  function ln(x0, y0, x1, y1, w, col, clip) { seg(x0, y0, x1, y1, w / 2 / K, w / 2 / K, col, clip); }
  function curve(p0, p1, p2, r0, r1, col, clip) {
    let qx = p0[0], qy = p0[1];
    for (let k = 1; k <= 10; k++) {
      const t = k / 10, u = 1 - t;
      const x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const y = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      seg(qx, qy, x, y, r0 + (r1 - r0) * (k - 1) / 10, r0 + (r1 - r0) * t, col, clip);
      qx = x; qy = y;
    }
  }
  function poly(pts, col, clip) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, px, py) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(lx, ly, px, py) : col) : null;
    }, clip);
  }
  const RING = [];
  for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if ((i || j) && i * i + j * j <= 5) RING.push(j * S + i);
  // composite a layer, outlining it where it overlaps what is behind
  function paste(L, prev, edge) {
    const s = L.d, d = prev.d, keep = cur;
    cur = prev;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (!s[i] || (s[i - 1] && s[i + 1] && s[i - S] && s[i + S])) continue;
        for (let k = 0; k < RING.length; k++) { const j = i + RING[k]; if (!s[j] && d[j]) d[j] = edge || 1; }
      }
    }
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (s[i]) set(i, x, y, s[i]);
      }
    }
    cur = keep;
  }
  function part(fn, edge) {
    const L = pool.pop() || mk(), prev = cur;
    cur = L; fn(); cur = prev;
    paste(L, prev, edge);
    L.d.fill(0); L.x0 = L.y0 = S; L.x1 = L.y1 = -1; pool.push(L);
  }
  // motionless artwork: rendered once, then pasted
  const baked = {};
  function still(key, fn) {
    let L = baked[key];
    if (!L) {
      L = baked[key] = mk();
      const prev = cur;
      cur = L; fn(); cur = prev;
    }
    paste(L, cur);
  }
  // overlay marks in device pixels, drawn above the outline
  function mark(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) base.d[y * S + x] = c; }
  function disc(cx, cy, r, c) {
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r * 0.6) mark(cx + i, cy + j, c);
  }
  function grain(x, y, r) { fx.push(() => { disc(X(x), Y(y), r + 1, 1); if (r > 0) disc(X(x), Y(y), r, 2); else mark(X(x), Y(y), 2); }); }
  function spark(x, y, r) {
    fx.push(() => {
      const cx = X(x), cy = Y(y);
      for (let i = -r - 1; i <= r + 1; i++) for (let j = -1; j <= 1; j++) { mark(cx + i, cy + j, 1); mark(cx + j, cy + i, 1); }
      for (let i = -r; i <= r; i++) { mark(cx + i, cy, 2); mark(cx, cy + i, 2); }
      if (r > 3) disc(cx, cy, 1, 2);
    });
  }
  function flush() {
    const d = base.d;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, v = d[i];
        if (v !== 1 && v !== 2) continue;
        if (d[i - 1] % 3 && d[i + 1] % 3 && d[i - S] % 3 && d[i + S] % 3) continue;
        for (let k = 0; k < RING.length; k++) { const j = i + RING[k]; if (!d[j]) d[j] = 3; }
      }
    }
    for (const f of fx) f();
    for (let i = 0; i < A; i++) { const v = d[i]; px32[i] = v === 2 ? 0xfffbffff : v ? 0xff1a1010 : 0; }
  }

  function scene(t, ph) {
    const sw = Math.sin(ph), sw2 = Math.sin(ph * 2);
    still('man', () => {
      part(() => { ell(24, 57, 17, 5.5, 0.1, 0.5); ln(10, 57, 37, 57, 2, 1, true); });
      part(() => {
        ell(20, 45, 9, 10, 0.3, 0.85);
        part(() => { rect(12, 50, 17, 3, 0.2); ln(12, 50.2, 28, 50.2, 1.6, 1); });
        ln(20, 37, 20, 48, 1.6, 0); ln(15, 42, 17, 46, 1.4, 0);
      });
      part(() => {
        part(() => { seg(13, 54, 28, 57, 4, 4, 1); });
        part(() => { seg(29, 53, 15, 58, 4, 4, 0.75); });
        part(() => { ell(30, 55, 3.5, 2.5, 0.6, 1); }); part(() => { ell(11, 57, 3.5, 2.5, 0.6, 1); });
      });
      part(() => {
        ell(20, 29, 8, 8.5, 0.85, 1);
        part(() => { poly([[14, 34], [27, 34], [24.5, 39], [21, 42.5], [16, 38.5]], lx => lx < 19 ? 1 : 0.75); ln(17.5, 36, 19, 40, 1.4, 0); ln(23, 36, 22, 40, 1.4, 0); });
      });
      ln(16.5, 27.3, 20, 27.8, 2.2, 0); ln(22.5, 27.8, 26, 27.3, 2.2, 0);
      ell(19, 30, 1.2, 1.3, 0); ell(24.5, 30, 1.2, 1.3, 0);
      ln(22, 30.5, 23, 32.4, 1.6, 0);
      ln(18, 34, 27, 34, 2.6, 0); ln(19, 33.4, 26, 33.4, 1.2, 1);
      part(() => {
        ell(19.5, 19, 11, 7, 0.55, 1);
        curve([10, 22], [19, 13], [30, 19], 0.6, 0.6, 0);
        curve([10, 19], [21, 25], [29, 16], 0.6, 0.6, 0);
        curve([12, 16], [20, 17], [27, 14], 0.4, 0.4, 0);
        rect(11, 22.5, 18, 2.2, 0.2);
      });
      part(() => { ell(22, 18, 2.8, 3, 0.1, 1); });
    });
    const puff = t % 12 < 6 ? 1 : 0;
    part(() => { ell(16.5, 33, 2.2 + puff * 0.8, 2 + puff * 0.3, 0.85, 1); });
    part(() => { curve([23, 16], [23 + sw2, 8], [28.5 + sw2, 8], 2.1, 0.7, 1); curve([23, 15], [23.5 + sw2, 9], [28 + sw2, 8.5], 0.25, 0.25, 0, true); });
    part(() => {
      seg(25, 35, 40, 43, 1.4, 1.4, 0.7);
      part(() => { ell(29, 37, 3.4, 3.4, 0.25, 0.9); });
      part(() => { ell(41, 44, 3.4, 3.4, 0.2, 0.8); });
      for (let k = 0; k < 4; k++) ell(33 + k * 2, 39.7 + k, 0.6, 0.6, 0);
    });
    part(() => {
      part(() => { seg(13, 40, 24, 43, 3.6, 2.8, 0.5); seg(24, 43, 33, 40, 2.8, 2.2, 0.65); });
      part(() => { ell(34, 40, 2.8, 2.6, 0.8, 1); });
    });
    const hx = 47 + sw * 6, hy = 19 + Math.cos(ph * 2) * 2;
    part(() => {
      let px = 49, py = 49;
      const pts = [];
      for (let k = 1; k <= 14; k++) {
        const s = k / 14;
        const x = 49 + (hx - 49) * s * s + Math.sin(s * Math.PI * 2 - ph * 2) * 4 * (1 - s * 0.5);
        const y = 49 + (hy - 49) * s;
        seg(px, py, x, y, 3.2, 3, 0.35);
        pts.push([x, y]); px = x; py = y;
      }
      for (const [x, y] of pts) { ln(x - 0.4, y, x + 2.2, y, 2, 1, true); ln(x - 3, y - 0.8, x - 1.6, y + 0.4, 1.4, 0, true); }
      part(() => { ell(hx, hy + 3, 6.5, 6, 0.25, 0.7); ell(hx, hy + 4, 3, 4, 1); for (let k = 2; k < 8; k += 2) ln(hx - 2.5, hy + k + 0.5, hx + 2.5, hy + k + 0.5, 1.2, 0, true); });
      part(() => {
        ell(hx, hy - 2, 4.8, 4, 0.45, 0.9);
        for (const s of [-1, 1]) { ell(hx + s * 2.3, hy - 2.4, 1.5, 1.5, 1); ell(hx + s * 2.3, hy - 2.2, 0.6, 1.1, 0); }
      });
    });
    if (t % 12 < 5) {
      const y = hy + 0.6;
      part(() => { ln(hx, y, hx, y + 2, 2, 0); ln(hx, y + 2, hx - 1.4, y + 3.8, 1.6, 0); ln(hx, y + 2, hx + 1.4, y + 3.8, 1.6, 0); }, 2);
    }
    still('basket', () => part(() => {
      poly([[38, 47], [61, 47], [58, 61], [41, 61]], (lx, ly) => {
        const w = (Math.floor(lx / 3) + Math.floor(ly / 3)) % 2;
        const band = Math.floor(ly) % 3 === 0 || Math.floor(lx) % 3 === 0;
        return band ? 0.15 : lx > 55 ? (w ? 0.3 : 0.55) : w ? 0.65 : 1;
      });
      part(() => { ell(49.5, 47, 12, 3, 0.4, 1); ell(49.5, 47, 9, 1.8, 0); });
      part(() => { rect(40, 53, 20, 2.4, 0.9); });
    }));
    part(() => { seg(49, 47, 49 + Math.sin(-ph * 2) * 1.5, 43, 3, 3, 0.35); ln(50, 47, 50, 43, 2, 1); });
    for (let i = 0; i < 2; i++) {
      const u = ((t + i * 24) % 48) / 48;
      const x = 36 + u * 6 - i * 3 + Math.sin(u * 9) * 2, y = 30 - u * 22;
      part(() => { ell(x, y, 2.2, 1.7, 0); ln(x + 1.5, y, x + 1.5, y - 5.5, 2.2, 0); ln(x + 1.5, y - 5.5, x + 4, y - 3, 2.6, 0); }, 2);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    if (cache[t]) px32.set(cache[t]);
    else {
      base.d.fill(0); base.x0 = base.y0 = S; base.x1 = base.y1 = -1; fx.length = 0; cur = base; xf();
      scene(t, t * TAU / N);
      flush();
      cache[t] = px32.slice();
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return snake_charmer_mono;
},
function(){
const dry_ice_fog_mono = (() => {
  const K = 2.28, OX = 0.5, OY = 1.5;
  const S = 156, N = 48, TAU = Math.PI * 2, A = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const mk = () => ({ d: new Uint8Array(A), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [], cache = [], fx = [];
  let cur = base, ca = 1, sa = 0, ox = 0, oy = 0, tx = 0, ty = 0;
  function xf(a, x, y, dx, dy) {
    ca = Math.cos(a || 0); sa = Math.sin(a || 0); ox = x || 0; oy = y || 0; tx = dx || 0; ty = dy || 0;
  }
  const X = x => Math.round(OX + x * K), Y = y => Math.round(OY + y * K);
  function set(i, x, y, v) {
    cur.d[i] = v;
    if (x < cur.x0) cur.x0 = x; if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y; if (y > cur.y1) cur.y1 = y;
  }
  // v: 0 = black, 1 = white, between = ordered dither, null = skip
  function shape(x0, y0, x1, y1, fn, clip) {
    let l = 1e9, t = 1e9, r = -1e9, b = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - ox, cy = (k & 2 ? y1 : y0) - oy;
      const qx = OX + (ox + tx + cx * ca - cy * sa) * K, qy = OY + (oy + ty + cx * sa + cy * ca) * K;
      if (qx < l) l = qx; if (qx > r) r = qx; if (qy < t) t = qy; if (qy > b) b = qy;
    }
    l = Math.max(3, Math.floor(l)); t = Math.max(3, Math.floor(t));
    r = Math.min(S - 4, Math.ceil(r)); b = Math.min(S - 4, Math.ceil(b));
    const flat = typeof fn !== "function";
    for (let py = t; py <= b; py++) {
      for (let px = l; px <= r; px++) {
        const i = py * S + px;
        if (clip && !cur.d[i]) continue;
        const dx = (px - OX) / K - ox - tx, dy = (py - OY) / K - oy - ty;
        const lx = ox + dx * ca + dy * sa, ly = oy - dx * sa + dy * ca;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = flat ? fn : fn(lx, ly, px, py);
        if (v === null) continue;
        set(i, px, py, v > THR[(py & 3) * 4 + (px & 3)] ? 2 : 1);
      }
    }
  }
  function rect(x, y, w, h, col, clip) { shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, col, clip); }
  // shaded ellipse: tone lo (shadow) .. hi (lit from upper left)
  function ell(cx, cy, rx, ry, lo, hi, clip) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (hi === undefined) return lo;
      const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d);
      return lo + (hi - lo) * Math.max(0, Math.min(1, v * 1.25));
    }, clip);
  }
  function seg(x0, y0, x1, y1, r0, r1, col, clip) {
    const R = Math.max(r0, r1), ex = x1 - x0, ey = y1 - y0, L2 = ex * ex + ey * ey || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, px, py) => {
      let t = ((lx - x0) * ex + (ly - y0) * ey) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ex - lx, qy = y0 + t * ey - ly, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return null;
      return typeof col === "function" ? col(lx, ly, px, py, t) : col;
    }, clip);
  }
  // line with width in device pixels
  function ln(x0, y0, x1, y1, w, col, clip) { seg(x0, y0, x1, y1, w / 2 / K, w / 2 / K, col, clip); }
  function curve(p0, p1, p2, r0, r1, col, clip) {
    let qx = p0[0], qy = p0[1];
    for (let k = 1; k <= 10; k++) {
      const t = k / 10, u = 1 - t;
      const x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const y = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      seg(qx, qy, x, y, r0 + (r1 - r0) * (k - 1) / 10, r0 + (r1 - r0) * t, col, clip);
      qx = x; qy = y;
    }
  }
  function poly(pts, col, clip) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, px, py) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(lx, ly, px, py) : col) : null;
    }, clip);
  }
  const RING = [];
  for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if ((i || j) && i * i + j * j <= 5) RING.push(j * S + i);
  // composite a layer, outlining it where it overlaps what is behind
  function paste(L, prev, edge) {
    const s = L.d, d = prev.d, keep = cur;
    cur = prev;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (!s[i] || (s[i - 1] && s[i + 1] && s[i - S] && s[i + S])) continue;
        for (let k = 0; k < RING.length; k++) { const j = i + RING[k]; if (!s[j] && d[j]) d[j] = edge || 1; }
      }
    }
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (s[i]) set(i, x, y, s[i]);
      }
    }
    cur = keep;
  }
  function part(fn, edge) {
    const L = pool.pop() || mk(), prev = cur;
    cur = L; fn(); cur = prev;
    paste(L, prev, edge);
    L.d.fill(0); L.x0 = L.y0 = S; L.x1 = L.y1 = -1; pool.push(L);
  }
  // motionless artwork: rendered once, then pasted
  const baked = {};
  function still(key, fn) {
    let L = baked[key];
    if (!L) {
      L = baked[key] = mk();
      const prev = cur;
      cur = L; fn(); cur = prev;
    }
    paste(L, cur);
  }
  // overlay marks in device pixels, drawn above the outline
  function mark(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) base.d[y * S + x] = c; }
  function disc(cx, cy, r, c) {
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r * 0.6) mark(cx + i, cy + j, c);
  }
  function grain(x, y, r) { fx.push(() => { disc(X(x), Y(y), r + 1, 1); if (r > 0) disc(X(x), Y(y), r, 2); else mark(X(x), Y(y), 2); }); }
  function spark(x, y, r) {
    fx.push(() => {
      const cx = X(x), cy = Y(y);
      for (let i = -r - 1; i <= r + 1; i++) for (let j = -1; j <= 1; j++) { mark(cx + i, cy + j, 1); mark(cx + j, cy + i, 1); }
      for (let i = -r; i <= r; i++) { mark(cx + i, cy, 2); mark(cx, cy + i, 2); }
      if (r > 3) disc(cx, cy, 1, 2);
    });
  }
  function flush() {
    const d = base.d;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, v = d[i];
        if (v !== 1 && v !== 2) continue;
        if (d[i - 1] % 3 && d[i + 1] % 3 && d[i - S] % 3 && d[i + S] % 3) continue;
        for (let k = 0; k < RING.length; k++) { const j = i + RING[k]; if (!d[j]) d[j] = 3; }
      }
    }
    for (const f of fx) f();
    for (let i = 0; i < A; i++) { const v = d[i]; px32[i] = v === 2 ? 0xfffbffff : v ? 0xff1a1010 : 0; }
  }

  function scene(t, ph) {
    still('flask', () => {
      part(() => {
        ell(34, 42, 20, 19, 0.7, 1);
        rect(22, 20, 25, 10, 0.9);
      });
      part(() => { ell(34, 42, 17.5, 16.5, 0.3, 0.8); rect(24, 22, 21, 12, 0.85); });
    });
    for (let x = 18; x <= 50; x += 0.5) {
      const y = 33 + Math.sin(x * 0.5 + ph * 4) * 0.8;
      ln(x, y - 1, x, y, 2, 1); ln(x, y + 0.6, x, y + 1.2, 2, 0);
    }
    part(() => {
      poly([[25, 50], [30, 45], [37, 47], [42, 45], [45, 53], [39, 58], [29, 57]], (lx, ly) => lx + ly < 80 ? 1 : lx + ly < 90 ? 0.9 : 0.6);
      ln(30, 46, 33, 52, 1.4, 0); ln(33, 52, 40, 54, 1.4, 0); ln(33, 52, 31, 56, 1.4, 0);
    });
    for (let i = 0; i < 9; i++) {
      const u = ((t * 2 + i * 11) % 48) / 48;
      const x = 34 + ((i * 7) % 17) - 8 + Math.sin(u * 8 + i) * 2, y = 52 - u * 22;
      const r = i % 3 === 0 ? 2.4 : 1.6;
      part(() => { ell(x, y, r, r, 1); });
      ell(x + 0.4, y + 0.4, r - 0.9, r - 0.9, 0.5);
    }
    ln(19, 37, 18, 46, 3, 1); ln(20, 50, 23, 54, 3, 1);
    still('foot', () => {
      part(() => { ell(34, 61, 12, 2.6, 0.2, 0.8); });
    });
    part(() => { rect(19, 20, 31, 4, 0.9); ln(19, 20.2, 49, 20.2, 2, 1); ln(19, 23, 49, 23, 2, 0.2); });
    for (const side of [-1, 1]) {
      const puffs = [];
      for (let k = 0; k < 10; k++) {
        const u = (k + (t % 8) / 8) / 10;
        puffs.push([34 + side * (9 + Math.min(1, u * 2.2) * 9 + u * u * 5 + Math.sin(k * 2.4 + ph * 6) * 0.7), 17 + Math.max(0, u - 0.12) * 46, 5.4 - u * 2.4]);
      }
      part(() => {
        for (const [x, y, r] of puffs) ell(x, y, r, r, 0.7);
        for (const [x, y, r] of puffs) ell(x - 0.9, y - 0.5, r * 0.75, r * 0.9, 0.93, undefined, true);
        for (let k = 1; k < 9; k += 3) { const [x, y, r] = puffs[k]; curve([x - r * 0.6, y], [x, y + r * 0.6], [x + r * 0.6, y - 0.5], 0.3, 0.3, 0.2, true); }
      });
    }
    part(() => {
      for (const [dx, dy, r, off] of [[-9, 0, 6, 0], [9, 0, 6, 2], [-3, -3, 7.5, 4], [5, -2, 6.5, 1], [0, 1, 7, 3]]) {
        const w = Math.sin(ph * 2 + off);
        ell(34 + dx + w, 18 + dy - w * 1.2, r + w * 0.6, r * 0.75 + w * 0.5, 0.7, 1);
        curve([34 + dx - r * 0.5 + w, 18 + dy], [34 + dx + w, 18 + dy + r * 0.55], [34 + dx + r * 0.5 + w, 18 + dy - 1], 0.35, 0.35, 0.2);
      }
    });
    for (let i = 0; i < 3; i++) {
      const u = ((t + i * 16) % 48) / 48;
      const r = 4.5 * (1 - u) + 0.8;
      part(() => { ell(29 + i * 6 + Math.sin(u * 6 + i) * 3, 13 - u * 6, r, r * 0.8, 0.8, 1); });
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    if (cache[t]) px32.set(cache[t]);
    else {
      base.d.fill(0); base.x0 = base.y0 = S; base.x1 = base.y1 = -1; fx.length = 0; cur = base; xf();
      scene(t, t * TAU / N);
      flush();
      cache[t] = px32.slice();
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dry_ice_fog_mono;
},
function(){
const dental_braces_mono = (() => {
  const K = 2.25, OX = 2.5, OY = 0;
  const S = 156, N = 48, TAU = Math.PI * 2, A = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const mk = () => ({ d: new Uint8Array(A), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [], cache = [], fx = [];
  let cur = base, ca = 1, sa = 0, ox = 0, oy = 0, tx = 0, ty = 0;
  function xf(a, x, y, dx, dy) {
    ca = Math.cos(a || 0); sa = Math.sin(a || 0); ox = x || 0; oy = y || 0; tx = dx || 0; ty = dy || 0;
  }
  const X = x => Math.round(OX + x * K), Y = y => Math.round(OY + y * K);
  function set(i, x, y, v) {
    cur.d[i] = v;
    if (x < cur.x0) cur.x0 = x; if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y; if (y > cur.y1) cur.y1 = y;
  }
  // v: 0 = black, 1 = white, between = ordered dither, null = skip
  function shape(x0, y0, x1, y1, fn, clip) {
    let l = 1e9, t = 1e9, r = -1e9, b = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - ox, cy = (k & 2 ? y1 : y0) - oy;
      const qx = OX + (ox + tx + cx * ca - cy * sa) * K, qy = OY + (oy + ty + cx * sa + cy * ca) * K;
      if (qx < l) l = qx; if (qx > r) r = qx; if (qy < t) t = qy; if (qy > b) b = qy;
    }
    l = Math.max(3, Math.floor(l)); t = Math.max(3, Math.floor(t));
    r = Math.min(S - 4, Math.ceil(r)); b = Math.min(S - 4, Math.ceil(b));
    const flat = typeof fn !== "function";
    for (let py = t; py <= b; py++) {
      for (let px = l; px <= r; px++) {
        const i = py * S + px;
        if (clip && !cur.d[i]) continue;
        const dx = (px - OX) / K - ox - tx, dy = (py - OY) / K - oy - ty;
        const lx = ox + dx * ca + dy * sa, ly = oy - dx * sa + dy * ca;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = flat ? fn : fn(lx, ly, px, py);
        if (v === null) continue;
        set(i, px, py, v > THR[(py & 3) * 4 + (px & 3)] ? 2 : 1);
      }
    }
  }
  function rect(x, y, w, h, col, clip) { shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, col, clip); }
  // shaded ellipse: tone lo (shadow) .. hi (lit from upper left)
  function ell(cx, cy, rx, ry, lo, hi, clip) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (hi === undefined) return lo;
      const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d);
      return lo + (hi - lo) * Math.max(0, Math.min(1, v * 1.25));
    }, clip);
  }
  function seg(x0, y0, x1, y1, r0, r1, col, clip) {
    const R = Math.max(r0, r1), ex = x1 - x0, ey = y1 - y0, L2 = ex * ex + ey * ey || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, px, py) => {
      let t = ((lx - x0) * ex + (ly - y0) * ey) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ex - lx, qy = y0 + t * ey - ly, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return null;
      return typeof col === "function" ? col(lx, ly, px, py, t) : col;
    }, clip);
  }
  // line with width in device pixels
  function ln(x0, y0, x1, y1, w, col, clip) { seg(x0, y0, x1, y1, w / 2 / K, w / 2 / K, col, clip); }
  function curve(p0, p1, p2, r0, r1, col, clip) {
    let qx = p0[0], qy = p0[1];
    for (let k = 1; k <= 10; k++) {
      const t = k / 10, u = 1 - t;
      const x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const y = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      seg(qx, qy, x, y, r0 + (r1 - r0) * (k - 1) / 10, r0 + (r1 - r0) * t, col, clip);
      qx = x; qy = y;
    }
  }
  function poly(pts, col, clip) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, px, py) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(lx, ly, px, py) : col) : null;
    }, clip);
  }
  const RING = [];
  for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if ((i || j) && i * i + j * j <= 5) RING.push(j * S + i);
  // composite a layer, outlining it where it overlaps what is behind
  function paste(L, prev, edge) {
    const s = L.d, d = prev.d, keep = cur;
    cur = prev;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (!s[i] || (s[i - 1] && s[i + 1] && s[i - S] && s[i + S])) continue;
        for (let k = 0; k < RING.length; k++) { const j = i + RING[k]; if (!s[j] && d[j]) d[j] = edge || 1; }
      }
    }
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (s[i]) set(i, x, y, s[i]);
      }
    }
    cur = keep;
  }
  function part(fn, edge) {
    const L = pool.pop() || mk(), prev = cur;
    cur = L; fn(); cur = prev;
    paste(L, prev, edge);
    L.d.fill(0); L.x0 = L.y0 = S; L.x1 = L.y1 = -1; pool.push(L);
  }
  // motionless artwork: rendered once, then pasted
  const baked = {};
  function still(key, fn) {
    let L = baked[key];
    if (!L) {
      L = baked[key] = mk();
      const prev = cur;
      cur = L; fn(); cur = prev;
    }
    paste(L, cur);
  }
  // overlay marks in device pixels, drawn above the outline
  function mark(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) base.d[y * S + x] = c; }
  function disc(cx, cy, r, c) {
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r * 0.6) mark(cx + i, cy + j, c);
  }
  function grain(x, y, r) { fx.push(() => { disc(X(x), Y(y), r + 1, 1); if (r > 0) disc(X(x), Y(y), r, 2); else mark(X(x), Y(y), 2); }); }
  function spark(x, y, r) {
    fx.push(() => {
      const cx = X(x), cy = Y(y);
      for (let i = -r - 1; i <= r + 1; i++) for (let j = -1; j <= 1; j++) { mark(cx + i, cy + j, 1); mark(cx + j, cy + i, 1); }
      for (let i = -r; i <= r; i++) { mark(cx + i, cy, 2); mark(cx, cy + i, 2); }
      if (r > 3) disc(cx, cy, 1, 2);
    });
  }
  function flush() {
    const d = base.d;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, v = d[i];
        if (v !== 1 && v !== 2) continue;
        if (d[i - 1] % 3 && d[i + 1] % 3 && d[i - S] % 3 && d[i + S] % 3) continue;
        for (let k = 0; k < RING.length; k++) { const j = i + RING[k]; if (!d[j]) d[j] = 3; }
      }
    }
    for (const f of fx) f();
    for (let i = 0; i < A; i++) { const v = d[i]; px32[i] = v === 2 ? 0xfffbffff : v ? 0xff1a1010 : 0; }
  }

  function scene(t, ph) {
    const open = 1.5 - 1.5 * Math.cos(ph * 2);
    const curveY = x => (x - 33.5) * (x - 33.5) / 90;
    const xs = [7, 14, 21, 28, 35, 42, 49, 56];
    const spots = [];
    function jaw(upper) {
      const off = upper ? -open / 2 : open / 2;
      part(() => {
        shape(5, 6, 62, 62, (x, ly) => {
          const c = 8 - curveY(x);
          if (upper) {
            const top = 9 + (x - 33.5) * (x - 33.5) / 80 + off, bot = 23 + off - c * 0.2;
            if (ly < top || ly > bot) return null;
            return ly < top + 2 ? 0.8 : ly > bot - 3 ? 0.25 : 0.5;
          }
          const bot = 59 - (x - 33.5) * (x - 33.5) / 80 + off, top = 46 + off + c * 0.2;
          if (ly < top || ly > bot) return null;
          return ly < top + 3 ? 0.25 : ly > bot - 3 ? 0.15 : 0.5;
        });
      });
      xs.forEach((x, i) => {
        const big = i === 3 || i === 4;
        const h = upper ? (big ? 15 : i === 0 || i === 7 ? 10 : 13) : (big ? 12 : i === 0 || i === 7 ? 10 : 11);
        const dy = (x + 2.5 - 33.5) * (x + 2.5 - 33.5) / 220;
        const y = upper ? 19 + off - dy : 50 + off - h + dy;
        part(() => {
          rect(x, y + 1, 6, h - 2, 1); rect(x + 1, y, 4, h, 1);
          ln(x + 4.8, y + 2, x + 4.8, y + h - 3, 2, 0.6);
          ln(x + 1, upper ? y + h - 1.6 : y + 0.4, x + 4, upper ? y + h - 1.6 : y + 0.4, 1.6, 0.6);
        });
        spots.push([x + 2.5, y + h / 2 - 0.5, upper, i]);
      });
    }
    jaw(true);
    jaw(false);
    for (const upper of [true, false]) {
      const row = spots.filter(s => s[2] === upper);
      const wire = (x0, y0, x1, y1) => { ln(x0, y0, x1, y1, 3.4, 0); ln(x0, y0 - 0.2, x1, y1 - 0.2, 1, 1); };
      for (let k = 0; k < row.length - 1; k++) wire(row[k][0], row[k][1], row[k + 1][0], row[k + 1][1]);
      wire(row[0][0] - 3, row[0][1], row[0][0], row[0][1]);
      wire(row[7][0], row[7][1], row[7][0] + 3, row[7][1]);
      row.forEach(([x, y, u, i]) => {
        const band = [0, 0.5, 1, 0.2][(i + (u ? 0 : 3)) % 4];
        part(() => {
          ell(x, y, 2.35, 2.35, 0);
          ell(x, y, 1.75, 1.75, band);
          part(() => { rect(x - 0.6, y - 0.6, 2.2, 2.2, 0.85); });
          ln(x - 0.6, y - 0.6, x, y - 0.6, 1.6, 1); ln(x - 0.6, y + 0.4, x + 1.2, y + 0.4, 1.4, 0);
        });
      });
    }
    const idx = Math.floor(t / 3) % 16;
    const s = spots[idx < 8 ? idx : 23 - idx];
    spark(s[0] - 1, s[1] - 1, t % 3 === 1 ? 8 : 5);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    if (cache[t]) px32.set(cache[t]);
    else {
      base.d.fill(0); base.x0 = base.y0 = S; base.x1 = base.y1 = -1; fx.length = 0; cur = base; xf();
      scene(t, t * TAU / N);
      flush();
      cache[t] = px32.slice();
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dental_braces_mono;
},
function(){
const ram_curl_horns_mono = (() => {
  const K = 2.3, OX = 0, OY = -0.5;
  const S = 156, N = 48, TAU = Math.PI * 2, A = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const mk = () => ({ d: new Uint8Array(A), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [], cache = [], fx = [];
  let cur = base, ca = 1, sa = 0, ox = 0, oy = 0, tx = 0, ty = 0;
  function xf(a, x, y, dx, dy) {
    ca = Math.cos(a || 0); sa = Math.sin(a || 0); ox = x || 0; oy = y || 0; tx = dx || 0; ty = dy || 0;
  }
  const X = x => Math.round(OX + x * K), Y = y => Math.round(OY + y * K);
  function set(i, x, y, v) {
    cur.d[i] = v;
    if (x < cur.x0) cur.x0 = x; if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y; if (y > cur.y1) cur.y1 = y;
  }
  // v: 0 = black, 1 = white, between = ordered dither, null = skip
  function shape(x0, y0, x1, y1, fn, clip) {
    let l = 1e9, t = 1e9, r = -1e9, b = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - ox, cy = (k & 2 ? y1 : y0) - oy;
      const qx = OX + (ox + tx + cx * ca - cy * sa) * K, qy = OY + (oy + ty + cx * sa + cy * ca) * K;
      if (qx < l) l = qx; if (qx > r) r = qx; if (qy < t) t = qy; if (qy > b) b = qy;
    }
    l = Math.max(3, Math.floor(l)); t = Math.max(3, Math.floor(t));
    r = Math.min(S - 4, Math.ceil(r)); b = Math.min(S - 4, Math.ceil(b));
    const flat = typeof fn !== "function";
    for (let py = t; py <= b; py++) {
      for (let px = l; px <= r; px++) {
        const i = py * S + px;
        if (clip && !cur.d[i]) continue;
        const dx = (px - OX) / K - ox - tx, dy = (py - OY) / K - oy - ty;
        const lx = ox + dx * ca + dy * sa, ly = oy - dx * sa + dy * ca;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = flat ? fn : fn(lx, ly, px, py);
        if (v === null) continue;
        set(i, px, py, v > THR[(py & 3) * 4 + (px & 3)] ? 2 : 1);
      }
    }
  }
  function rect(x, y, w, h, col, clip) { shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, col, clip); }
  // shaded ellipse: tone lo (shadow) .. hi (lit from upper left)
  function ell(cx, cy, rx, ry, lo, hi, clip) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (hi === undefined) return lo;
      const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d);
      return lo + (hi - lo) * Math.max(0, Math.min(1, v * 1.25));
    }, clip);
  }
  function seg(x0, y0, x1, y1, r0, r1, col, clip) {
    const R = Math.max(r0, r1), ex = x1 - x0, ey = y1 - y0, L2 = ex * ex + ey * ey || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, px, py) => {
      let t = ((lx - x0) * ex + (ly - y0) * ey) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ex - lx, qy = y0 + t * ey - ly, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return null;
      return typeof col === "function" ? col(lx, ly, px, py, t) : col;
    }, clip);
  }
  // line with width in device pixels
  function ln(x0, y0, x1, y1, w, col, clip) { seg(x0, y0, x1, y1, w / 2 / K, w / 2 / K, col, clip); }
  function curve(p0, p1, p2, r0, r1, col, clip) {
    let qx = p0[0], qy = p0[1];
    for (let k = 1; k <= 10; k++) {
      const t = k / 10, u = 1 - t;
      const x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const y = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      seg(qx, qy, x, y, r0 + (r1 - r0) * (k - 1) / 10, r0 + (r1 - r0) * t, col, clip);
      qx = x; qy = y;
    }
  }
  function poly(pts, col, clip) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, px, py) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(lx, ly, px, py) : col) : null;
    }, clip);
  }
  const RING = [];
  for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if ((i || j) && i * i + j * j <= 5) RING.push(j * S + i);
  // composite a layer, outlining it where it overlaps what is behind
  function paste(L, prev, edge) {
    const s = L.d, d = prev.d, keep = cur;
    cur = prev;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (!s[i] || (s[i - 1] && s[i + 1] && s[i - S] && s[i + S])) continue;
        for (let k = 0; k < RING.length; k++) { const j = i + RING[k]; if (!s[j] && d[j]) d[j] = edge || 1; }
      }
    }
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (s[i]) set(i, x, y, s[i]);
      }
    }
    cur = keep;
  }
  function part(fn, edge) {
    const L = pool.pop() || mk(), prev = cur;
    cur = L; fn(); cur = prev;
    paste(L, prev, edge);
    L.d.fill(0); L.x0 = L.y0 = S; L.x1 = L.y1 = -1; pool.push(L);
  }
  // motionless artwork: rendered once, then pasted
  const baked = {};
  function still(key, fn) {
    let L = baked[key];
    if (!L) {
      L = baked[key] = mk();
      const prev = cur;
      cur = L; fn(); cur = prev;
    }
    paste(L, cur);
  }
  // overlay marks in device pixels, drawn above the outline
  function mark(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) base.d[y * S + x] = c; }
  function disc(cx, cy, r, c) {
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r * 0.6) mark(cx + i, cy + j, c);
  }
  function grain(x, y, r) { fx.push(() => { disc(X(x), Y(y), r + 1, 1); if (r > 0) disc(X(x), Y(y), r, 2); else mark(X(x), Y(y), 2); }); }
  function spark(x, y, r) {
    fx.push(() => {
      const cx = X(x), cy = Y(y);
      for (let i = -r - 1; i <= r + 1; i++) for (let j = -1; j <= 1; j++) { mark(cx + i, cy + j, 1); mark(cx + j, cy + i, 1); }
      for (let i = -r; i <= r; i++) { mark(cx + i, cy, 2); mark(cx, cy + i, 2); }
      if (r > 3) disc(cx, cy, 1, 2);
    });
  }
  function flush() {
    const d = base.d;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, v = d[i];
        if (v !== 1 && v !== 2) continue;
        if (d[i - 1] % 3 && d[i + 1] % 3 && d[i - S] % 3 && d[i + S] % 3) continue;
        for (let k = 0; k < RING.length; k++) { const j = i + RING[k]; if (!d[j]) d[j] = 3; }
      }
    }
    for (const f of fx) f();
    for (let i = 0; i < A; i++) { const v = d[i]; px32[i] = v === 2 ? 0xfffbffff : v ? 0xff1a1010 : 0; }
  }

  function scene(t, ph) {
    const hl = (t % 24) / 24;
    function horn(side) {
      const M = x => side < 0 ? x : 67 - x;
      const at = s => {
        const a = (-30 - s * 500) * Math.PI / 180;
        const r = 13.5 * (1 - s * 0.72);
        return [M(20.9 + Math.cos(a) * r - s * 0.5), 35 + Math.sin(a) * r * 1.05 + s * 2, 6.5 * (1 - s) + 1.3];
      };
      const paintRange = (i0, i1) => part(() => {
        for (let i = i0; i >= i1; i--) {
          const s = i / 40, [x, y, r] = at(s);
          if (Math.abs(s - hl) < 0.07) ell(x, y, r, r, 1);
          else ell(x, y, r, r, 0.25, 1);
        }
        for (let i = i1 + 1; i <= i0; i += 2) {
          const s = i / 40, [x, y, r] = at(s), [x2, y2] = at(s + 0.02);
          let nx = -(y2 - y), ny = x2 - x;
          const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
          if (Math.abs(s - hl) < 0.09) continue;
          curve([x - nx * r * 0.95, y - ny * r * 0.95], [x + (x2 - x) * 2.5, y + (y2 - y) * 2.5], [x + nx * r * 0.95, y + ny * r * 0.95], 0.45, 0.45, 0, true);
        }
      });
      paintRange(40, 27);
      paintRange(27, 14);
      paintRange(14, 0);
      const [gx, gy] = at(hl);
      if (t % 6 < 4) spark(gx, gy, 5);
    }
    still('head', () => part(() => {
      poly([[26, 24], [41, 24], [44, 34], [39, 50], [28, 50], [23, 34]], (lx, ly) => ly > 43 ? 0.12 : lx < 31 ? 0.55 : lx > 38 ? 0.15 : 0.35);
      for (let y = 36; y < 49; y += 3) curve([29.5, y], [33.5, y + 2.4], [37.5, y], 0.45, 0.45, 0);
      ln(33.5, 33, 33.5, 46, 1.4, 1);
    }));
    horn(-1);
    horn(1);
    still('tuft', () => part(() => {
      for (const [x, y, r] of [[28, 27, 5], [39, 27, 5], [33.5, 24, 6], [33.5, 30, 5]]) ell(x, y, r, r - 0.5, 0.5, 1);
      for (const [x, y] of [[29, 26], [35, 23], [38, 29], [32, 30], [33, 27], [27, 29], [39, 25]]) curve([x - 1.2, y], [x, y + 1.8], [x + 1.2, y - 0.4], 0.35, 0.35, 0);
    }));
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    if (cache[t]) px32.set(cache[t]);
    else {
      base.d.fill(0); base.x0 = base.y0 = S; base.x1 = base.y1 = -1; fx.length = 0; cur = base; xf();
      scene(t, t * TAU / N);
      flush();
      cache[t] = px32.slice();
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ram_curl_horns_mono;
},
function(){
const paper_sumo_mono = (() => {
  const K = 2.17, OX = 4, OY = 6;
  const S = 156, N = 48, TAU = Math.PI * 2, A = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const mk = () => ({ d: new Uint8Array(A), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [], cache = [], fx = [];
  let cur = base, ca = 1, sa = 0, ox = 0, oy = 0, tx = 0, ty = 0;
  function xf(a, x, y, dx, dy) {
    ca = Math.cos(a || 0); sa = Math.sin(a || 0); ox = x || 0; oy = y || 0; tx = dx || 0; ty = dy || 0;
  }
  const X = x => Math.round(OX + x * K), Y = y => Math.round(OY + y * K);
  function set(i, x, y, v) {
    cur.d[i] = v;
    if (x < cur.x0) cur.x0 = x; if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y; if (y > cur.y1) cur.y1 = y;
  }
  // v: 0 = black, 1 = white, between = ordered dither, null = skip
  function shape(x0, y0, x1, y1, fn, clip) {
    let l = 1e9, t = 1e9, r = -1e9, b = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - ox, cy = (k & 2 ? y1 : y0) - oy;
      const qx = OX + (ox + tx + cx * ca - cy * sa) * K, qy = OY + (oy + ty + cx * sa + cy * ca) * K;
      if (qx < l) l = qx; if (qx > r) r = qx; if (qy < t) t = qy; if (qy > b) b = qy;
    }
    l = Math.max(3, Math.floor(l)); t = Math.max(3, Math.floor(t));
    r = Math.min(S - 4, Math.ceil(r)); b = Math.min(S - 4, Math.ceil(b));
    const flat = typeof fn !== "function";
    for (let py = t; py <= b; py++) {
      for (let px = l; px <= r; px++) {
        const i = py * S + px;
        if (clip && !cur.d[i]) continue;
        const dx = (px - OX) / K - ox - tx, dy = (py - OY) / K - oy - ty;
        const lx = ox + dx * ca + dy * sa, ly = oy - dx * sa + dy * ca;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = flat ? fn : fn(lx, ly, px, py);
        if (v === null) continue;
        set(i, px, py, v > THR[(py & 3) * 4 + (px & 3)] ? 2 : 1);
      }
    }
  }
  function rect(x, y, w, h, col, clip) { shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, col, clip); }
  // shaded ellipse: tone lo (shadow) .. hi (lit from upper left)
  function ell(cx, cy, rx, ry, lo, hi, clip) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (hi === undefined) return lo;
      const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d);
      return lo + (hi - lo) * Math.max(0, Math.min(1, v * 1.25));
    }, clip);
  }
  function seg(x0, y0, x1, y1, r0, r1, col, clip) {
    const R = Math.max(r0, r1), ex = x1 - x0, ey = y1 - y0, L2 = ex * ex + ey * ey || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, px, py) => {
      let t = ((lx - x0) * ex + (ly - y0) * ey) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ex - lx, qy = y0 + t * ey - ly, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return null;
      return typeof col === "function" ? col(lx, ly, px, py, t) : col;
    }, clip);
  }
  // line with width in device pixels
  function ln(x0, y0, x1, y1, w, col, clip) { seg(x0, y0, x1, y1, w / 2 / K, w / 2 / K, col, clip); }
  function curve(p0, p1, p2, r0, r1, col, clip) {
    let qx = p0[0], qy = p0[1];
    for (let k = 1; k <= 10; k++) {
      const t = k / 10, u = 1 - t;
      const x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const y = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      seg(qx, qy, x, y, r0 + (r1 - r0) * (k - 1) / 10, r0 + (r1 - r0) * t, col, clip);
      qx = x; qy = y;
    }
  }
  function poly(pts, col, clip) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, px, py) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(lx, ly, px, py) : col) : null;
    }, clip);
  }
  const RING = [];
  for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if ((i || j) && i * i + j * j <= 5) RING.push(j * S + i);
  // composite a layer, outlining it where it overlaps what is behind
  function paste(L, prev, edge) {
    const s = L.d, d = prev.d, keep = cur;
    cur = prev;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (!s[i] || (s[i - 1] && s[i + 1] && s[i - S] && s[i + S])) continue;
        for (let k = 0; k < RING.length; k++) { const j = i + RING[k]; if (!s[j] && d[j]) d[j] = edge || 1; }
      }
    }
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (s[i]) set(i, x, y, s[i]);
      }
    }
    cur = keep;
  }
  function part(fn, edge) {
    const L = pool.pop() || mk(), prev = cur;
    cur = L; fn(); cur = prev;
    paste(L, prev, edge);
    L.d.fill(0); L.x0 = L.y0 = S; L.x1 = L.y1 = -1; pool.push(L);
  }
  // motionless artwork: rendered once, then pasted
  const baked = {};
  function still(key, fn) {
    let L = baked[key];
    if (!L) {
      L = baked[key] = mk();
      const prev = cur;
      cur = L; fn(); cur = prev;
    }
    paste(L, cur);
  }
  // overlay marks in device pixels, drawn above the outline
  function mark(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) base.d[y * S + x] = c; }
  function disc(cx, cy, r, c) {
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r * 0.6) mark(cx + i, cy + j, c);
  }
  function grain(x, y, r) { fx.push(() => { disc(X(x), Y(y), r + 1, 1); if (r > 0) disc(X(x), Y(y), r, 2); else mark(X(x), Y(y), 2); }); }
  function spark(x, y, r) {
    fx.push(() => {
      const cx = X(x), cy = Y(y);
      for (let i = -r - 1; i <= r + 1; i++) for (let j = -1; j <= 1; j++) { mark(cx + i, cy + j, 1); mark(cx + j, cy + i, 1); }
      for (let i = -r; i <= r; i++) { mark(cx + i, cy, 2); mark(cx, cy + i, 2); }
      if (r > 3) disc(cx, cy, 1, 2);
    });
  }
  function flush() {
    const d = base.d;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, v = d[i];
        if (v !== 1 && v !== 2) continue;
        if (d[i - 1] % 3 && d[i + 1] % 3 && d[i - S] % 3 && d[i + S] % 3) continue;
        for (let k = 0; k < RING.length; k++) { const j = i + RING[k]; if (!d[j]) d[j] = 3; }
      }
    }
    for (const f of fx) f();
    for (let i = 0; i < A; i++) { const v = d[i]; px32[i] = v === 2 ? 0xfffbffff : v ? 0xff1a1010 : 0; }
  }

  function scene(t, ph) {
    const tap = t % 8 < 2 ? 1 : 0, shake = t % 4 < 2 ? 1 : 0;
    const push = Math.sin(ph) * 3;
    part(() => {
      poly([[10, 37 + tap], [58, 37 + tap], [63, 50 + tap], [5, 50 + tap]], (lx, ly) => ly < 39 + tap ? 1 : 0.75);
      rect(5, 50 + tap, 59, 11, 0.4); rect(5, 50 + tap, 59, 2, 0.9); rect(5, 58 + tap, 59, 3, 0.12);
      ln(5, 49.8 + tap, 63, 49.8 + tap, 2, 0);
      for (let x = 10; x < 60; x += 9) { ln(x, 53 + tap, x + 3, 57 + tap, 2, 0); ln(x + 3, 53 + tap, x, 57 + tap, 1.2, 1); }
    });
    part(() => {
      ell(34, 44 + tap, 23, 5.8, 0);
      ell(34, 44 + tap, 21.6, 4.9, 1);
      ell(34, 43.8 + tap, 19, 3.8, 0);
      ell(34, 43.6 + tap, 18, 3.2, 0.82);
      ln(29.5, 42 + tap, 29.5, 45 + tap, 2, 0); ln(38.5, 42 + tap, 38.5, 45 + tap, 2, 0);
    });
    function rikishi(side, lo, mid, hi) {
      const P = v => 34 + push + side * v;
      const y = tap - (side < 0 ? shake : 1 - shake) + 2;
      const pg = (pts, v) => poly(pts.map(p => [P(p[0]), p[1] + y]), v);
      part(() => {
        part(() => { pg([[9, 31], [20, 33], [21, 44], [15, 44], [14, 37]], lo); });
        part(() => { pg([[8, 31], [14, 33], [9, 40], [10, 44], [3, 44], [4, 37]], mid); });
      });
      part(() => {
        pg([[3, 18], [15, 14], [21, 26], [17, 36], [5, 35]], mid);
        pg([[3, 18], [15, 14], [10, 26]], hi);
        pg([[15, 14], [21, 26], [10, 26]], lo);
        ln(P(3), 18 + y, P(10), 26 + y, 1.4, 0); ln(P(10), 26 + y, P(21), 26 + y, 1.4, 0);
        part(() => { pg([[5, 30], [18, 30], [17, 36], [5, 35]], 1); ln(P(5), 33 + y, P(17), 33.6 + y, 2, 0); });
      });
      part(() => {
        pg([[3, 9], [12, 5], [17, 12], [12, 20], [5, 17]], 1);
        pg([[12, 5], [17, 12], [12, 20], [11, 12]], 0.75);
        part(() => { pg([[3, 9], [12, 4], [18, 11], [15, 12], [10, 9]], 0); });
        part(() => { pg([[11, 5], [13, 1.5], [17, 5]], 0.15); });
        ell(P(6.5), 13 + y, 1.1, 1.2, 0);
        ln(P(4), 10.6 + y, P(8.5), 11.6 + y, 1.8, 0);
        ell(P(9), 15.4 + y, 1.6, 1, 0.5);
        ln(P(3.5), 15.8 + y, P(6), 16 + y, 1.6, 0);
      });
      part(() => {
        pg([[13, 20], [9, 27], [-1, 27], [-1, 22], [6, 22], [9, 18]], hi);
        ln(P(10), 23 + y, P(0), 25 + y, 1.6, 0);
      });
    }
    rikishi(-1, 0.08, 0.3, 0.6);
    rikishi(1, 0.45, 0.75, 1);
    const k = t % 8;
    if (k < 4) {
      for (const s of [-1, 1]) {
        const x = 34 + s * 25;
        part(() => { ln(x + s * k, 36 - k, x + s * (k + 2), 34 - k, 2, 0); ln(x + s * k, 40, x + s * (k + 3), 40, 2, 0); }, 2);
      }
    }
    if (t % 16 >= 8 && t % 16 < 13) spark(34 + push, 19, t % 16 < 10 ? 5 : 9);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    if (cache[t]) px32.set(cache[t]);
    else {
      base.d.fill(0); base.x0 = base.y0 = S; base.x1 = base.y1 = -1; fx.length = 0; cur = base; xf();
      scene(t, t * TAU / N);
      flush();
      cache[t] = px32.slice();
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return paper_sumo_mono;
},
function(){
const sensor_trash_bin_mono = (() => {
  const K = 2.3, OX = 1, OY = -0.5;
  const S = 156, N = 48, TAU = Math.PI * 2, A = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const mk = () => ({ d: new Uint8Array(A), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [], cache = [], fx = [];
  let cur = base, ca = 1, sa = 0, ox = 0, oy = 0, tx = 0, ty = 0;
  function xf(a, x, y, dx, dy) {
    ca = Math.cos(a || 0); sa = Math.sin(a || 0); ox = x || 0; oy = y || 0; tx = dx || 0; ty = dy || 0;
  }
  const X = x => Math.round(OX + x * K), Y = y => Math.round(OY + y * K);
  function set(i, x, y, v) {
    cur.d[i] = v;
    if (x < cur.x0) cur.x0 = x; if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y; if (y > cur.y1) cur.y1 = y;
  }
  // v: 0 = black, 1 = white, between = ordered dither, null = skip
  function shape(x0, y0, x1, y1, fn, clip) {
    let l = 1e9, t = 1e9, r = -1e9, b = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - ox, cy = (k & 2 ? y1 : y0) - oy;
      const qx = OX + (ox + tx + cx * ca - cy * sa) * K, qy = OY + (oy + ty + cx * sa + cy * ca) * K;
      if (qx < l) l = qx; if (qx > r) r = qx; if (qy < t) t = qy; if (qy > b) b = qy;
    }
    l = Math.max(3, Math.floor(l)); t = Math.max(3, Math.floor(t));
    r = Math.min(S - 4, Math.ceil(r)); b = Math.min(S - 4, Math.ceil(b));
    const flat = typeof fn !== "function";
    for (let py = t; py <= b; py++) {
      for (let px = l; px <= r; px++) {
        const i = py * S + px;
        if (clip && !cur.d[i]) continue;
        const dx = (px - OX) / K - ox - tx, dy = (py - OY) / K - oy - ty;
        const lx = ox + dx * ca + dy * sa, ly = oy - dx * sa + dy * ca;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = flat ? fn : fn(lx, ly, px, py);
        if (v === null) continue;
        set(i, px, py, v > THR[(py & 3) * 4 + (px & 3)] ? 2 : 1);
      }
    }
  }
  function rect(x, y, w, h, col, clip) { shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, col, clip); }
  // shaded ellipse: tone lo (shadow) .. hi (lit from upper left)
  function ell(cx, cy, rx, ry, lo, hi, clip) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (hi === undefined) return lo;
      const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d);
      return lo + (hi - lo) * Math.max(0, Math.min(1, v * 1.25));
    }, clip);
  }
  function seg(x0, y0, x1, y1, r0, r1, col, clip) {
    const R = Math.max(r0, r1), ex = x1 - x0, ey = y1 - y0, L2 = ex * ex + ey * ey || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, px, py) => {
      let t = ((lx - x0) * ex + (ly - y0) * ey) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x0 + t * ex - lx, qy = y0 + t * ey - ly, r = r0 + (r1 - r0) * t;
      if (qx * qx + qy * qy > r * r) return null;
      return typeof col === "function" ? col(lx, ly, px, py, t) : col;
    }, clip);
  }
  // line with width in device pixels
  function ln(x0, y0, x1, y1, w, col, clip) { seg(x0, y0, x1, y1, w / 2 / K, w / 2 / K, col, clip); }
  function curve(p0, p1, p2, r0, r1, col, clip) {
    let qx = p0[0], qy = p0[1];
    for (let k = 1; k <= 10; k++) {
      const t = k / 10, u = 1 - t;
      const x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const y = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      seg(qx, qy, x, y, r0 + (r1 - r0) * (k - 1) / 10, r0 + (r1 - r0) * t, col, clip);
      qx = x; qy = y;
    }
  }
  function poly(pts, col, clip) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of pts) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, px, py) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof col === "function" ? col(lx, ly, px, py) : col) : null;
    }, clip);
  }
  const RING = [];
  for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if ((i || j) && i * i + j * j <= 5) RING.push(j * S + i);
  // composite a layer, outlining it where it overlaps what is behind
  function paste(L, prev, edge) {
    const s = L.d, d = prev.d, keep = cur;
    cur = prev;
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (!s[i] || (s[i - 1] && s[i + 1] && s[i - S] && s[i + S])) continue;
        for (let k = 0; k < RING.length; k++) { const j = i + RING[k]; if (!s[j] && d[j]) d[j] = edge || 1; }
      }
    }
    for (let y = L.y0; y <= L.y1; y++) {
      for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (s[i]) set(i, x, y, s[i]);
      }
    }
    cur = keep;
  }
  function part(fn, edge) {
    const L = pool.pop() || mk(), prev = cur;
    cur = L; fn(); cur = prev;
    paste(L, prev, edge);
    L.d.fill(0); L.x0 = L.y0 = S; L.x1 = L.y1 = -1; pool.push(L);
  }
  // motionless artwork: rendered once, then pasted
  const baked = {};
  function still(key, fn) {
    let L = baked[key];
    if (!L) {
      L = baked[key] = mk();
      const prev = cur;
      cur = L; fn(); cur = prev;
    }
    paste(L, cur);
  }
  // overlay marks in device pixels, drawn above the outline
  function mark(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) base.d[y * S + x] = c; }
  function disc(cx, cy, r, c) {
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r * 0.6) mark(cx + i, cy + j, c);
  }
  function grain(x, y, r) { fx.push(() => { disc(X(x), Y(y), r + 1, 1); if (r > 0) disc(X(x), Y(y), r, 2); else mark(X(x), Y(y), 2); }); }
  function spark(x, y, r) {
    fx.push(() => {
      const cx = X(x), cy = Y(y);
      for (let i = -r - 1; i <= r + 1; i++) for (let j = -1; j <= 1; j++) { mark(cx + i, cy + j, 1); mark(cx + j, cy + i, 1); }
      for (let i = -r; i <= r; i++) { mark(cx + i, cy, 2); mark(cx, cy + i, 2); }
      if (r > 3) disc(cx, cy, 1, 2);
    });
  }
  function flush() {
    const d = base.d;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, v = d[i];
        if (v !== 1 && v !== 2) continue;
        if (d[i - 1] % 3 && d[i + 1] % 3 && d[i - S] % 3 && d[i + S] % 3) continue;
        for (let k = 0; k < RING.length; k++) { const j = i + RING[k]; if (!d[j]) d[j] = 3; }
      }
    }
    for (const f of fx) f();
    for (let i = 0; i < A; i++) { const v = d[i]; px32[i] = v === 2 ? 0xfffbffff : v ? 0xff1a1010 : 0; }
  }

  function scene(t, ph) {
    const open = t < 8 ? 0 : t < 16 ? (t - 8) / 8 : t < 32 ? 1 : t < 40 ? 1 - (t - 32) / 8 : 0;
    const hand = t < 12 ? t / 12 : t < 28 ? 1 : t < 40 ? 1 - (t - 28) / 12 : 0;
    still('can', () => part(() => {
      rect(22, 29, 30, 32, 0.8); rect(24, 28, 26, 33, 0.8);
      rect(22, 29, 4, 32, 0.45); rect(27, 29, 5, 32, 0.95); rect(29, 29, 1, 32, 1);
      rect(43, 29, 5, 32, 0.5); rect(48, 29, 4, 32, 0.25);
      for (let y = 46; y < 56; y += 2) ln(44, y, 47, y, 1.2, 1);
      rect(23, 57, 28, 4, 0); ln(23, 57.4, 50, 57.4, 2, 1);
    }));
    if (open > 0) {
      part(() => { ell(37, 28, 14, 3.5, 0); ell(37, 29, 11, 2, 0.25); });
    } else {
      rect(22, 28, 30, 2, 0.2);
    }
    const on = open > 0 || hand > 0.7;
    part(() => {
      rect(30, 35, 15, 9, 0); rect(31, 34, 13, 11, 0);
      part(() => { ell(37.5, 39.5, 3.8, 3.8, on ? 0.7 : 0.1, on ? 1 : 0.45); });
      ell(36.3, 38.3, 1, 1, 1);
    });
    const led = open > 0.3 ? (t % 4 < 2 ? 1 : 0.7) : 0.2;
    part(() => { rect(32, 49, 11, 3, 0); rect(33, 49.8, 9, 1.4, led); });
    if (open > 0.3) {
      for (let x = 33; x < 42; x += 2) grain(x, 53, 0);
      for (let k = 0; k < 6; k++) {
        const x = 27 + k * 4, y = 25 - ((t + k * 5) % 10);
        if (y > 17) part(() => { ln(x, y, x, y + 2, 2.4, 1); }, 2);
      }
      spark(37, 40, t % 8 < 4 ? 9 : 6);
    }
    xf(open * 0.52, 53, 28, 0, 0);
    part(() => {
      rect(23, 22, 30, 6, 0.75); rect(25, 20, 26, 3, 0.95);
      ln(23, 22.4, 52, 22.4, 2, 1); rect(23, 26, 30, 2, 0.35); ln(29, 20.6, 35, 20.6, 1.6, 1);
      part(() => { rect(32, 23, 12, 2.4, 0); rect(33.5, 23.6, 1.4, 1.2, led); });
    });
    xf();
    if (hand > 0) {
      const d = (1 - hand) * -6, x = 13 + d, y = 12 + d;
      part(() => {
        seg(7, 10 + d * 0.5, x, y, 3.4, 4, 0.2);
        ln(x - 4.5, y + 1.5, x - 1, y - 3.5, 3, 1);
        part(() => {
          ell(x + 2, y + 2, 5.5, 5, 0.65, 1);
          part(() => { seg(x + 4, y, x + 11, y + 2, 1.6, 1.3, 0.85); });
          part(() => { seg(x + 4, y + 3, x + 11, y + 7, 1.6, 1.3, 0.85); });
          part(() => { seg(x + 2, y + 5, x + 7, y + 11, 1.6, 1.3, 0.75); });
          part(() => { seg(x - 1, y + 5, x + 1, y + 10, 1.5, 1.2, 0.7); });
        });
      });
      if (hand > 0.9) for (let k = 0; k < 3; k++) grain(x + 9 + k * 2, y + 12 + k, t % 6 < 3 ? 1 : 0);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    if (cache[t]) px32.set(cache[t]);
    else {
      base.d.fill(0); base.x0 = base.y0 = S; base.x1 = base.y1 = -1; fx.length = 0; cur = base; xf();
      scene(t, t * TAU / N);
      flush();
      cache[t] = px32.slice();
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sensor_trash_bin_mono;
}
]);
