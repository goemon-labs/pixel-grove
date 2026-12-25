window.pixelBatch("4641-mono",[
function(){
const vietnamese_coffee_mono = (() => {
  const K = 2.3, OX = -0.2, OY = 0;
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
    const wob = x => Math.sin(x * 0.4 + ph) * 1.6 + Math.sin(x * 0.9 - ph * 2) * 0.8;
    part(() => {
      poly([[17, 27], [51, 27], [48, 62], [20, 62]], lx => lx < 22 ? 1 : lx > 46 ? 0.75 : 0.93);
    });
    part(() => {
      poly([[20, 36], [48, 36], [46, 59], [22, 59]], (lx, ly) => {
        const milk = 49 + wob(lx);
        if (ly > milk + 3) return lx > 42 ? 0.75 : 1;
        if (ly > milk) return 0.65;
        if (ly > milk - 3) return 0.38;
        if (ly > milk - 6 + Math.sin(lx * 0.7 + ph * 2) * 2) return 0.18;
        return lx < 24 ? 0.18 : 0;
      });
      ln(21, 36.4, 47, 36.4, 2, 0.5);
    });
    ln(21, 59.6, 47, 59.6, 3, 0.4);
    ln(20, 30, 22.4, 55, 2.6, 1); ln(45.6, 31, 44.6, 52, 2, 1);
    part(() => { ell(34, 27, 19, 3.6, 0.3, 0.85); part(() => { ell(34, 26, 15, 2, 0.95); }); });
    still('filter', () => {
      part(() => {
        rect(23, 12, 23, 13, 0.6); rect(23, 12, 4, 13, 0.85); rect(27, 12, 3, 13, 1);
        rect(40, 12, 6, 13, 0.25); ln(23, 23.5, 46, 23.5, 3, 0); ln(23, 15, 46, 15, 2.4, 0); ln(23, 14, 46, 14, 1.4, 1);
        for (let x = 31; x < 40; x += 3) for (let y = 18; y < 22; y += 2.5) ell(x, y, 0.8, 0.8, 0);
      });
      part(() => { ell(34.5, 11.5, 14, 3.3, 0.35, 1); ln(23, 11.5, 45, 11.5, 1.2, 0); });
      part(() => { rect(31, 6, 7, 4, 0.55); part(() => { rect(32, 5, 5, 2, 1); }); });
    });
    for (const [i, x] of [[0, 30], [1, 38], [2, 34]]) {
      const u = (t + i * 4) % 12;
      if (u < 3) part(() => { rect(x, 30, 2, 1 + u, 0); }, 2);
      else {
        const y = 31 + (u - 3);
        if (y < 36) part(() => { ell(x + 0.5, y + 1, 1.3, 1.9, 0); ell(x, y + 0.4, 0.5, 0.5, 1); }, 2);
        else { grain(x - 2 - (u - 8), 36, 1); grain(x + 3 + (u - 8), 36, 1); }
      }
    }
    for (let i = 0; i < 4; i++) {
      const u = ((t + i * 12) % 48) / 48;
      grain(26 + i * 5 + Math.sin(u * TAU) * 2, 38 + u * 10, 1);
    }
    if (t % 24 < 6) spark(27, 14, t % 24 < 3 ? 5 : 7);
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
return vietnamese_coffee_mono;
},
function(){
const tsurushi_bina_mono = (() => {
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
    still('ring', () => {
      part(() => { ln(34, 4, 34, 9, 3, 0); ell(34, 5, 2.6, 2.6, 0.4, 1); });
      ln(34, 7, 13, 12, 2, 0); ln(34, 7, 55, 12, 2, 0);
      part(() => {
        shape(9, 8, 59, 18, (lx, ly) => {
          const d = ((lx - 34) / 24) ** 2 + ((ly - 13) / 4.8) ** 2;
          if (d > 1 || d < 0.48) return null;
          return Math.sin((lx + ly * 0.6) * 1.4) > 0.55 ? 1 : ly < 12 ? 0.08 : lx < 34 ? 0.45 : 0.28;
        });
      });
    });
    function peach(x, y, w) {
      part(() => {
        seg(x, y - 6, x, y - 2, 0.8, 2.6 * w, 0.85);
        ell(x - 2.4 * w, y, 4.4 * w + 0.6, 5, 0.45, 1);
        ell(x + 2.4 * w, y, 4.4 * w + 0.6, 5, 0.35, 1);
        curve([x, y - 4], [x + 1.6 * w, y - 1], [x + w, y + 3], 0.45, 0.45, 0);
      });
      for (const s of [-1, 1]) part(() => { ell(x + s * 3 * w, y + 4.2, 3 * w + 0.6, 2, 0.15, 0.6); ln(x + s * w, y + 4.2, x + s * 5 * w, y + 4.2, 1.2, 1); });
    }
    function rabbit(x, y, w) {
      part(() => {
        for (const s of [-1, 1]) part(() => { ell(x + s * 2.5 * w, y - 5, 1.9, 4.3, 0.85, 1); ln(x + s * 2.5 * w, y - 7, x + s * 2.5 * w, y - 3.5, 2.2, 0.4); });
      });
      part(() => { ell(x, y + 1, 5.5 * w + 0.8, 4.7, 0.8, 1); });
      const e = 2 * w;
      ell(x - e - 0.3, y + 0.6, 0.95, 1.1, 0); ell(x + e + 0.3, y + 0.6, 0.95, 1.1, 0);
      ln(x - 0.6, y + 2.6, x + 0.6, y + 2.6, 2, 0);
      part(() => { poly([[x - 4 * w, y + 4.4], [x + 4 * w, y + 4.4], [x + 3 * w, y + 7.4], [x - 3 * w, y + 7.4]], 0.2); ln(x - 2.5 * w, y + 5.8, x + 2.5 * w, y + 5.8, 1.4, 1); });
    }
    function temari(x, y, spin) {
      part(() => {
        shape(x - 6, y - 6, x + 6, y + 6, (lx, ly) => {
          const nx = (lx - x) / 5.8, ny = (ly - y) / 5.8, d = nx * nx + ny * ny;
          if (d > 1) return null;
          const lon = Math.asin(Math.max(-1, Math.min(1, nx / Math.sqrt(1 - ny * ny + 0.001)))) + spin;
          if (Math.abs(ny) < 0.16) return Math.abs(ny) < 0.06 ? 0 : 1;
          const k = ((Math.floor((lon + Math.abs(ny) * 1.4) / 0.8) % 4) + 4) % 4;
          const v = [0.12, 1, 0.5, 0.85][k];
          return nx + ny > 0.6 ? v * 0.55 : v;
        });
      });
    }
    function tassel(x, y, sw) {
      part(() => {
        poly([[x - 2, y + 1], [x + 2, y + 1], [x + 3.4 + sw, y + 8.5], [x - 3.4 + sw, y + 8.5]], 0.2);
        for (let k = -2; k <= 2; k += 2) ln(x + k * 0.5, y + 2.5, x + k * 1.3 + sw, y + 8, 1.4, 1);
        part(() => { ell(x, y, 2.2, 2.2, 0.5, 1); });
      });
    }
    const strands = [
      { x: 14, top: 14, items: [[peach, 24], [temari, 40], [rabbit, 52]] },
      { x: 34, top: 17, items: [[rabbit, 29], [peach, 44], [tassel, 54]] },
      { x: 54, top: 14, items: [[temari, 24], [rabbit, 38], [peach, 52]] }
    ];
    strands.forEach((st, i) => {
      const off = y => Math.sin(ph - i * 1.3 - (y - st.top) * 0.03) * 3 * (y - st.top) / 44;
      let px = st.x, py = st.top;
      for (let y = st.top + 4; y <= st.items[2][1]; y += 4) {
        const x = st.x + off(y);
        ln(px, py, x, y, 2, 0);
        px = x; py = y;
      }
      st.items.forEach(([fn, y], k) => {
        const x = st.x + off(y), a = ph + i * 2.1 + k * 1.7;
        if (fn === temari) fn(x, y, ph * 2 + i);
        else if (fn === tassel) fn(x, y, off(y));
        else fn(x, y, 0.65 + 0.35 * Math.abs(Math.cos(a)));
      });
    });
    if (t % 16 < 5) spark(48, 9, t % 16 < 2 ? 3 : 7);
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
return tsurushi_bina_mono;
},
function(){
const climbing_chalk_bag_mono = (() => {
  const K = 2.3, OX = -0.2, OY = 0;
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
    const dip = u < 8 ? u / 8 : u < 13 ? 1 : u < 19 ? 1 - (u - 13) / 6 : 0;
    const sway = Math.sin(ph * 2) * 1.2, X0 = sway;
    still('belt', () => {
      part(() => {
        rect(7, 23, 48, 7, 0.15); ln(7, 23.6, 54, 23.6, 2, 0.8); ln(8, 26.5, 54, 26.5, 1.4, 0);
        for (let x = 9; x < 53; x += 4) ln(x, 26.5, x + 2, 26.5, 2, 1);
      });
      part(() => { rect(8, 21, 8, 11, 0.85); part(() => { rect(10, 23, 4, 7, 0); }); ln(10.5, 26, 16, 26, 3.4, 1); });
    });
    part(() => {
      for (const x of [21, 40]) { seg(x, 25, x + 1 + sway * 0.5, 38, 1.8, 1.8, 0.5); part(() => { ell(x, 26, 2.6, 2.6, 0.2, 1); }); }
    });
    part(() => { ell(32 + X0, 37, 16, 6, 0); ell(32 + X0, 37, 13, 4, 0.55); ell(32 + X0, 38, 12, 3.5, 0.9, 1); });
    part(() => {
      const hx = 43 - dip * 10, hy = 15 + dip * 15;
      part(() => { seg(hx + 12, hy - 8, hx + 5, hy - 2, 4.5, 4.2, 0.75); ln(hx + 7, hy - 7, hx + 11, hy - 3, 5, 0.15); });
      part(() => {
        ell(hx + 2, hy + 1, 5.5, 5, 0.65, 1);
        for (let k = 0; k < 4; k++) part(() => { seg(hx - 3 + k * 3, hy + 2, hx - 6 + k * 3, hy + 8, 1.7, 1.4, 0.88); });
        part(() => { seg(hx - 2, hy - 2, hx - 7, hy + 1, 1.7, 1.4, 0.8); });
      });
    });
    part(() => {
      poly([[16 + X0, 38], [32 + X0, 43], [48 + X0, 38], [49 + X0, 51], [44 + X0, 58], [32 + X0, 60], [20 + X0, 58], [15 + X0, 51]], (lx, ly, px, py) => {
        const s = (lx - X0 - 27) / 22 + (ly - 49) / 30;
        return s < -0.4 ? 0.9 : s < 0.05 ? 0.7 : s < 0.55 ? 0.45 : 0.22;
      });
      curve([23 + X0, 44], [20 + X0, 53], [25 + X0, 60], 0.6, 0.6, 0);
      curve([41 + X0, 44], [44 + X0, 53], [39 + X0, 60], 0.6, 0.6, 0);
    });
    part(() => {
      poly([[28 + X0, 49], [36 + X0, 49], [39 + X0, 56], [25 + X0, 56]], 0);
      poly([[28 + X0, 55], [30 + X0, 52], [32 + X0, 54], [34 + X0, 50], [37 + X0, 55]], 1);
    });
    part(() => {
      for (let k = 0; k <= 10; k++) {
        const a = k / 10 * Math.PI;
        part(() => { ell(32 + X0 - Math.cos(a) * 16, 37 + Math.sin(a) * 6, 3.4, 3, 0.55, 1); }, 2);
      }
    });
    if (u >= 8 && u < 23) {
      const k = (u - 8) / 15;
      for (let i = 0; i < 9; i++) {
        const a = Math.PI * (0.95 + i * 0.11);
        const x = 30 + Math.cos(a) * (8 + k * 17) + (i % 3) - 1;
        const y = 34 + Math.sin(a) * (6 + k * 20) + k * k * 8;
        const r = (1 - k) * (i % 2 ? 3.8 : 2.8) + 0.6;
        part(() => { ell(x, y, r, r * 0.85, 0.75, 1); });
      }
    }
    for (const [x, y] of [[13, 59], [52, 57], [55, 53]]) { grain(x, y, 1); grain(x + 1.3, y + 0.3, 0); }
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
return climbing_chalk_bag_mono;
},
function(){
const neon_tetra_mono = (() => {
  const K = 2.3, OX = -0.2, OY = -0.5;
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
    function fish(cx, cy, lag, idx) {
      const u = (t - lag + 48) % 48;
      let s = 1;
      if (u >= 20 && u < 28) s = Math.cos((u - 20) / 8 * Math.PI);
      else if (u >= 28 && u < 36) s = -1;
      else if (u >= 36 && u < 42) s = -Math.cos((u - 36) / 6 * Math.PI);
      const dir = s >= 0 ? 1 : -1;
      s = dir * Math.max(0.45, Math.abs(s));
      const x = cx + Math.sin(ph + idx) * 2, y = cy + Math.sin(ph * 2 + idx * 1.7) * 1.5;
      const P = v => x + v * s;
      const flick = Math.sin(ph * 6 + idx * 2) * 1.6;
      part(() => {
        part(() => {
          poly([[P(-7), y], [P(-14), y - 5 + flick], [P(-11.5), y], [P(-14), y + 5 + flick]], 0.9);
          ln(P(-8), y, P(-13), y - 3.4 + flick, 1.2, 0); ln(P(-8), y, P(-13), y + 3.4 + flick, 1.2, 0);
        });
        part(() => { poly([[P(-2), y - 4], [P(3), y - 8], [P(5), y - 4]], 0.7); });
        part(() => { poly([[P(-4), y + 4], [P(-1), y + 7.5], [P(2), y + 4]], 0.7); });
      });
      part(() => {
        poly([[P(-9), y - 1.5], [P(-3), y - 4.5], [P(5), y - 5], [P(11), y - 2.5], [P(13), y], [P(10), y + 3], [P(3), y + 5], [P(-4), y + 4], [P(-9), y + 1.5]], (lx, ly, px, py) => {
          const v = (lx - x) / s, k = ly - y + v * 0.08;
          if (k < -3) return 0.1;
          if (k < -2.2) return 0;
          if (k < 0.3) return Math.abs(v - (((t * 2 + idx * 9) % 32) - 11)) < 2.5 ? 0.45 : 1;
          if (k < 1.1) return 0;
          if (v < 2) return k < 2.8 ? 0.3 : 0.18;
          return k < 2.5 ? 0.95 : 0.8;
        });
        curve([P(5.5), y - 3.5], [P(3.5), y], [P(5.5), y + 3.5], 0.35, 0.35, 0);
      });
      part(() => { ell(P(8.4), y - 1.2, 2.1, 2.1, 1); });
      ell(P(8.9), y - 1.1, 1.25, 1.35, 0); ell(P(8.4), y - 1.7, 0.45, 0.45, 1);
      if (Math.floor((t + idx * 11) / 4) % 6 === 0) spark(P(-1), y - 1.5, 6);
    }
    fish(22, 14, 0, 0);
    fish(44, 26, 2, 1);
    fish(20, 39, 3, 2);
    fish(43, 53, 5, 3);
    for (let i = 0; i < 4; i++) {
      const u = ((t + i * 12) % 48) / 48;
      const x = [52, 10, 58, 16][i] + Math.sin(u * 9) * 1.5, y = [18, 30, 46, 60][i] - u * 10;
      part(() => { ell(x, y, 1.6, 1.6, 1); ell(x + 0.3, y + 0.3, 0.6, 0.6, 0); }, 2);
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
return neon_tetra_mono;
},
function(){
const kyosoku_mono = (() => {
  const K = 2.26, OX = 1, OY = 0.5;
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
    still('stand', () => {
      part(() => {
        poly([[12, 47], [56, 47], [61, 59], [7, 59]], (lx, ly) => (lx + ly * 2) % 9 < 1.6 || (lx - ly * 2 + 200) % 9 < 1.6 ? 0.75 : 0.3);
        rect(7, 59, 55, 4, 0.15); ln(7, 59, 61, 59, 2, 0.9);
        curve([14, 49], [34, 52], [54, 49], 0.5, 0.5, 1);
      });
      for (const [x, f] of [[7, 1], [61, -1]]) part(() => { ell(x + f, 61, 2.1, 2.1, 0.4, 1); });
      part(() => {
        rect(9, 49, 50, 5, 0); ln(9, 49.6, 58, 49.6, 2, 1);
        for (let x = 13; x < 57; x += 5) { ell(x, 52, 1.1, 1, 1); ell(x, 52, 0.4, 0.4, 0); }
      });
      for (const [x, f] of [[17, -1], [50, 1]]) {
        part(() => {
          curve([x, 25], [x - f * 6, 37], [x + f * 3, 50], 4.2, 4.2, 0);
          curve([x - 1.5, 27], [x - f * 6 - 1.5, 37], [x + f * 3 - 2.4, 46], 0.4, 0.4, 1);
          ell(x, 37, 2.4, 2.4, 0.5, 1); ell(x, 37, 0.9, 0.9, 0);
          for (const [a, b] of [[-3.2, 37], [3.2, 37], [0, 33], [0, 41]]) ell(x + a, b, 0.8, 0.8, 1);
        });
      }
      part(() => {
        rect(9, 17, 50, 10, 0); rect(7, 19, 54, 6, 0);
        ln(9.5, 17.8, 58, 17.8, 2.4, 1);
        for (const x of [9, 54]) {
          ln(x, 20.5, x + 4, 20.5, 2, 1); ln(x + 1, 22.5, x + 5, 22.5, 2, 0.7); ell(x + 2, 24.5, 0.7, 0.7, 1);
        }
      });
      part(() => { ell(34, 17, 22, 6, 0.1, 0.6); ln(14, 18, 54, 18, 1.4, 0); });
      part(() => {
        poly([[20, 11], [48, 11], [50, 18], [48, 33], [20, 33], [18, 18]], (lx, ly) => {
          if (ly > 30) return 0.85;
          const a = Math.floor((lx + ly) / 5), b = Math.floor((lx - ly + 68) / 5);
          if (((lx + ly) % 5) < 0.8 || ((lx - ly + 68) % 5) < 0.8) return 1;
          return (a + b) % 4 < 2 ? (lx > 41 ? 0.08 : 0.2) : (lx > 41 ? 0.35 : 0.55);
        });
        rect(19, 14, 31, 2, 1); ln(19, 16, 49, 16, 1.4, 0); ln(20, 29.6, 48, 29.6, 2.4, 0);
        part(() => {
          ell(34, 22, 5.4, 5.4, 1);
          for (let k = 0; k < 6; k++) ell(34 + Math.cos(k * TAU / 6) * 3.6, 22 + Math.sin(k * TAU / 6) * 3.6, 1.1, 1.1, 0);
          ell(34, 22, 1.8, 1.8, 0);
        });
      });
    });
    for (const [x, f] of [[21, 0], [47, 1.4]]) {
      const sw = Math.sin(ph * 2 + f) * 2.6;
      part(() => {
        ln(x, 32, x + sw * 0.5, 38, 3, 1);
        part(() => {
          poly([[x - 1.5 + sw * 0.5, 39], [x + 1.5 + sw * 0.5, 39], [x + 3.2 + sw, 46.5], [x - 3.2 + sw, 46.5]], 0.95);
          for (let k = -1; k <= 1; k++) ln(x + k * 0.6 + sw * 0.55, 40, x + k * 1.9 + sw, 46, 1.4, 0);
        });
        part(() => { ell(x + sw * 0.5, 38, 2.3, 2.3, 0.45, 1); });
      });
    }
    const k = Math.floor(t / 12);
    const spots = [[10, 20], [17, 37], [57, 20], [50, 37]];
    if (t % 12 < 7) spark(spots[k][0], spots[k][1], t % 12 < 2 || t % 12 > 4 ? 5 : 9);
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
return kyosoku_mono;
},
function(){
const deer_crossing_sign_mono = (() => {
  const K = 2.3, OX = -0.2, OY = 0;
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
    const cx = 34, cy = 30, R = 26;
    still('post', () => {
      part(() => { rect(31, 46, 7, 16, 0.8); rect(32, 46, 2, 16, 1); rect(36, 46, 2, 16, 0.3); });
      part(() => { rect(26, 59, 17, 3, 0.35); ln(26, 59.3, 42, 59.3, 2, 1); });
      part(() => {
        shape(cx - R, cy - R, cx + R, cy + R, (lx, ly) => {
          const d = Math.abs(lx - cx) + Math.abs(ly - cy);
          if (d > R) return null;
          if (d > R - 2) return ly < cy ? 1 : 0.55;
          if (d > R - 3.6) return 0;
          return lx - cx + (ly - cy) > 14 ? 0.8 : 1;
        });
      });
    });
    const u = t % 24;
    const j = u < 16 ? Math.sin(u / 16 * Math.PI) * 4 : 0;
    const air = j > 1, y = 2 - j;
    // silhouette scaled to sit inside the plate
    const sx = v => 34 + (v - 33) * 0.78, sy = v => 30.5 + (v - 28) * 0.78;
    const bar = (x0, y0, x1, y1, r0, r1) => seg(sx(x0), sy(y0 + y), sx(x1), sy(y1 + y), r0 * 0.8, r1 * 0.8, 0);
    bar(26, 30, 40, 28, 4.6, 4.8); bar(39, 27, 43, 19, 3, 2); bar(43, 18, 46.5, 18, 3.2, 2.6); bar(46, 19, 49, 21, 1.8, 1.2);
    poly([[42, 17], [38, 14], [43, 15]].map(p => [sx(p[0]), sy(p[1] + y)]), 0);
    bar(43, 16, 40, 10, 0.8, 0.8); bar(41, 13, 37, 12, 0.7, 0.7); bar(45, 15, 47, 10, 0.8, 0.8); bar(46, 12, 50, 12, 0.7, 0.7);
    bar(22, 28, 19, 24, 1.6, 0.8);
    const limb = (a, b, c, r0, r1) => { bar(a[0], a[1], b[0], b[1], r0, r1); bar(b[0], b[1], c[0], c[1], r1, 0.9); };
    if (air) {
      limb([39, 31], [46, 32], [47, 37], 2, 1.3); limb([37, 32], [42, 36], [41, 40], 1.6, 1.1);
      limb([25, 32], [19, 34], [16, 39], 2.4, 1.3); limb([28, 33], [24, 38], [22, 43], 1.8, 1.1);
    } else {
      limb([39, 31], [41, 37], [40, 44], 2, 1.3); limb([36, 32], [35.5, 38], [35, 44], 1.6, 1.1);
      limb([25, 32], [22, 37], [24, 44], 2.4, 1.4); limb([29, 33], [29, 38], [29, 44], 1.6, 1.1);
    }
    ell(sx(46), sy(17.2 + y), 0.75, 0.75, 1);
    curve([sx(24), sy(27.5 + y)], [sx(31), sy(25 + y)], [sx(39), sy(24.5 + y)], 0.35, 0.35, 1);
    ell(sx(21), sy(28 + y), 1.3, 1.6, 1);
    const corners = [[cx, cy - R + 1], [cx + R - 1, cy], [cx, cy + R - 1], [cx - R + 1, cy]];
    for (let k = 0; k < 4; k++) {
      const p = corners[k], q = corners[(k + 1) % 4];
      for (let m = 1; m < 4; m++) {
        const on = (m + k + Math.floor(t / 6)) % 2;
        part(() => { ell(p[0] + (q[0] - p[0]) * m / 4, p[1] + (q[1] - p[1]) * m / 4, 1.3, 1.3, on ? 1 : 0); }, 2);
      }
    }
    const s = t / 12, i = Math.floor(s) % 4, f = s - Math.floor(s);
    const a = corners[i], b = corners[(i + 1) % 4];
    spark(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, t % 4 < 2 ? 7 : 5);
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
return deer_crossing_sign_mono;
},
function(){
const night_market_lanterns_mono = (() => {
  const K = 2.2, OX = 3.2, OY = 3.2;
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
    still('street', () => {
      part(() => { rect(7, 5, 54, 58, 0); rect(5, 7, 58, 54, 0); });
      rect(5, 24, 58, 5, 0.07); rect(5, 29, 58, 7, 0.14); rect(5, 36, 58, 8, 0.25);
      part(() => {
        poly([[25, 44], [25, 32], [30, 32], [30, 27], [37, 27], [37, 33], [43, 33], [43, 44]], 0.55);
        ln(25, 32, 30, 32, 1.6, 1); ln(30, 27, 37, 27, 1.6, 1); ln(37, 33, 43, 33, 1.6, 1);
        for (const [x, y] of [[27, 36], [32, 30], [34, 36], [40, 37]]) rect(x, y, 2, 2, 0);
      });
      poly([[27, 43], [41, 43], [62, 62], [6, 62]], (lx, ly) => {
        const d = ly - 43;
        if (Math.floor(d * d / 22) % 2 === 0 && d > 3 && Math.floor((lx - 34) * 14 / (d + 6)) % 3 === 0) return 0.25;
        return d < 5 ? 0.9 : d < 11 ? 0.7 : 0.5;
      });
      for (const side of [-1, 1]) {
        const M = v => side < 0 ? v : 67 - v;
        const P = pts => pts.map(p => [M(p[0]), p[1]]);
        part(() => {
          poly(P([[5, 34], [26, 39], [26, 48], [5, 62]]), 0.3);
          poly(P([[5, 37], [23, 41], [23, 46], [5, 52]]), 0.85);
          part(() => { poly(P([[5, 50], [24, 45], [24, 48], [5, 57]]), 0.65); });
          for (const [x, y, c] of [[9, 47, 0.2], [13, 46, 0.55], [17, 45, 1], [21, 44, 0.35]]) part(() => { ell(M(x), y, 2.1, 2.1, c); ell(M(x) - 0.6, y - 0.6, 0.6, 0.6, 1); });
          part(() => { ell(M(10), 41.5, 2.6, 3, 0); ln(M(10), 44, M(14), 45, 3, 0); });
          ln(M(14.5), 38, M(14.5), 44, 3, 0);
        });
        part(() => {
          poly(P([[5, 25], [27, 35], [28, 40], [5, 36]]), lx => Math.floor(M(lx) / 4) % 2 ? 1 : 0.3);
          ln(M(5), 25, M(27), 35, 2, 1);
          for (let x = 7; x <= 27; x += 5) part(() => { ell(M(x), 36 + (x - 5) * 0.19, 2.4, 2, x % 10 === 7 ? 0.3 : 1); }, 2);
        });
        ln(M(25), 39, M(25), 49, 3, 0); ln(M(25.5), 40, M(25.5), 48, 1.2, 1);
      }
      part(() => { rect(33, 45, 3, 5, 0); part(() => { ell(34, 44, 1.7, 1.7, 0.5, 1); }); });
      curve([5, 10], [34, 24], [63, 10], 0.45, 0.45, 0.6);
      curve([14, 29], [34, 34], [54, 29], 0.45, 0.45, 0.6);
    });
    for (const [i, x, y] of [[0, 11, 9], [1, 25, 7], [2, 47, 8], [3, 57, 13], [4, 37, 11], [5, 17, 27], [6, 52, 27]]) {
      if ((i + Math.floor(t / 6)) % 3) rect(x, y, 0.8, 0.8, 1);
      else { ln(x - 1, y, x + 1, y, 2, 1); ln(x, y - 1, x, y + 1, 2, 1); }
    }
    for (let i = 0; i < 6; i++) {
      const u = ((t + i * 8) % 48) / 48;
      const side = i % 2 ? 1 : -1;
      const x = 34 + side * (18 - i) + Math.sin(u * 7 + i) * 2, y = 46 - u * 16;
      const r = 1 + u * 1.8;
      if (u < 0.85) part(() => { ell(x, y, r, r * 0.8, u < 0.45 ? 0.95 : 0.6); }, 2);
    }
    function lantern(x, y, r, lag, sy) {
      if (r < 2) {
        const qx = x + Math.sin(ph * 2 - lag) * r * 0.3;
        ln(x, sy, qx, y - r, 1.4, 0.6);
        part(() => {
          ell(qx, y, r + 0.2, r * 1.15, 1);
          ln(qx - r * 0.7, y, qx + r * 0.7, y, 1.2, Math.sin(ph * 4 + lag) > 0 ? 0.5 : 0);
          rect(qx - 0.8, y - r * 1.15 - 0.6, 2, 1, 0); rect(qx - 0.8, y + r * 1.15, 2, 1, 0);
        });
        return;
      }
      const lx = x + Math.sin(ph * 2 - lag) * r * 0.3;
      const bright = Math.sin(ph * 4 + lag) > 0;
      ln(x, sy, lx, y - r, 1.6, 0.6);
      if (r > 3.5) {
        const glow = bright ? 0.3 : 0.18;
        shape(lx - r - 2.6, y - r - 2.6, lx + r + 2.6, y + r + 2.6, (qx, qy) => {
          const d = Math.hypot(qx - lx, (qy - y) / 1.1);
          return d < r + 2.4 && d > r ? glow : null;
        });
      }
      part(() => {
        ell(lx, y, r, r * 1.1, 0.35, 0.85);
        ell(lx, y, r * 0.6, r * 0.8, bright ? 1 : 0.8);
        for (const v of [-0.45, 0.05, 0.5]) curve([lx - r * 0.95, y + r * v], [lx, y + r * v + 1], [lx + r * 0.95, y + r * v], 0.25, 0.25, 0, true);
        for (const s of [-1, 1]) {
          part(() => { rect(lx - r * 0.55, y + s * r * 1.1 - 1, r * 1.1 + 1, 2, 0); });
        }
        ln(lx, y + r * 1.1 + 1, lx, y + r * 1.7 + 1, 2, 1);
      });
      if ((t + Math.round(lag * 7)) % 24 < 12 && r > 3) {
        for (const [dx, dy] of [[-r - 3, 0], [r + 3, 0], [-r - 2, -r], [r + 2, r]]) rect(lx + dx, y + dy, 0.8, 0.8, 1);
      }
    }
    lantern(13, 19, 5.2, 0, 13);
    lantern(55, 19, 5.2, 2.5, 13);
    lantern(23, 23, 4.2, 0.8, 16);
    lantern(45, 23, 4.2, 1.8, 16);
    lantern(34, 23, 3.4, 1.2, 17);
    for (let i = 0; i < 4; i++) lantern(25 + i * 6, 34 + (i === 1 || i === 2 ? 1 : 0), 1.9, i, 31);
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
return night_market_lanterns_mono;
},
function(){
const rolling_boulder_slope_mono = (() => {
  const K = 2.3, OX = -0.2, OY = 1;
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
    const top = x => 27 + (x - 5) * 0.46;
    still('wall', () => {
      part(() => {
        poly([[5, 5], [63, 5], [63, 55], [5, 29]], (lx, ly) => {
          const row = Math.floor(ly / 7), off = (row % 2) * 6;
          if (ly - row * 7 < 0.8 || (lx + off) % 12 < 0.8) return 0;
          return (row + Math.floor((lx + off) / 12)) % 3 ? 0.22 : 0.12;
        });
      });
      part(() => {
        poly([[5, top(5)], [63, top(63)], [63, 62], [5, 62]], (lx, ly) => {
          const d = ly - top(lx);
          if (d < 2) return 1;
          if (d < 3) return 0;
          const row = Math.floor((d - 3) / 7), off = (row % 2) * 6, q = (d - 3) % 7, w = (lx + off) % 13;
          if (q > 6 || w < 0.9) return 0;
          if (q < 1 || w < 2) return 1;
          return [0.5, 0.75, 0.75, 0.88][(row * 3 + Math.floor((lx + off) / 13)) % 4];
        });
      });
    });
    const bx = -8 + ((t + 24) % 48) / 48 * 84;
    const R = 13;
    const by = top(bx) - R * 1.08 - Math.abs(Math.sin(t * Math.PI / 6)) * 2;
    const rot = (bx + 8) / R;
    part(() => {
      shape(Math.max(6, bx - R - 1.4), Math.max(6, by - R - 1.4), Math.min(62, bx + R + 1.4), by + R + 1.4, (lx, ly) => {
        const dx = lx - bx, dy = ly - by, d = Math.sqrt(dx * dx + dy * dy);
        if (d > R + 1.3) return null;
        const a = Math.atan2(dy, dx);
        const rr = R + Math.sin((a - rot) * 5) * 0.7 + Math.sin((a - rot) * 3 + 1) * 0.6;
        if (d > rr) return null;
        if (d > rr - 1) return 0;
        const nx = dx / R, ny = dy / R;
        const v = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const sector = Math.floor((a - rot + TAU * 4) / (TAU / 7));
        const facet = d > R * 0.55 ? (sector % 2 ? 0.14 : -0.1) : 0;
        return Math.max(0.12, Math.min(1, v * 1.05 + 0.22 + facet));
      });
      const pt = (r, a) => [bx + Math.cos(a + rot) * r, by + Math.sin(a + rot) * r];
      const inside = p => p[0] > 7 && p[0] < 61 && p[1] > 9;
      for (const [r, a, rad] of [[8, 0.4, 1.8], [9, 2.6, 1.4], [5, 4.3, 1.2]]) {
        const p = pt(r, a);
        if (inside(p)) { ell(p[0], p[1], rad, rad * 0.8, 0); ell(p[0] + 0.3, p[1] + 0.4, rad * 0.5, rad * 0.35, 1); }
      }
      for (const [r0, a0, r1, a1] of [[1, 0, 6, 1.5], [6, 1.5, 12, 1.4], [1, 0, 7, 3.5], [7, 3.5, 12, 3.9], [7, 3.5, 11, 3], [1, 0, 8, 5.4], [8, 5.4, 12, 5.8]]) {
        const p = pt(r0, a0), q = pt(r1, a1);
        if (inside(p) && inside(q)) ln(p[0], p[1], q[0], q[1], 2, 0);
      }
    });
    still('frame', () => {
      for (const x of [5, 59]) {
        part(() => {
          const bottom = x < 30 ? 30 : 56;
          rect(x, 5, 4, bottom - 5, 0.75);
          ln(x + 0.2, 6, x + 0.2, bottom - 2, 2, 1);
          for (let y = 10; y < bottom; y += 7) ln(x, y, x + 3, y, 2, 0);
        });
      }
      part(() => { rect(5, 4, 58, 5, 0.75); ln(5, 4.2, 62, 4.2, 2, 1); for (let x = 12; x < 62; x += 9) ln(x, 5, x, 8, 2, 0); });
    });
    for (let i = 0; i < 6; i++) {
      const k = ((t * 2 + i * 8) % 24) / 24;
      const x = bx - 9 - k * 14 - (i % 2) * 2;
      if (x < 9 || x > 57) continue;
      const y = top(x) - 2 - k * 6 - (i % 3);
      const r = 3.2 * (1 - k) + 0.8;
      part(() => { ell(x, y, r, r * 0.8, 0.75, 1); });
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
return rolling_boulder_slope_mono;
},
function(){
const talking_drum_mono = (() => {
  const K = 2.22, OX = 4, OY = 3.5;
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
    const u = t % 12, hit = u < 2 ? 1 : u < 4 ? 0.4 : 0;
    const sq = 0.5 - 0.5 * Math.cos(ph * 2);
    const waist = 11 - sq * 5, cx = 29;
    const half = y => { const k = (y - 39) / 22; return waist + (19 - waist) * k * k; };
    part(() => {
      curve([11, 18], [1, 40], [11, 60], 1.8, 1.8, 0.2);
      curve([11, 18], [1, 40], [11, 60], 0.4, 0.4, 1, true);
    });
    part(() => {
      shape(cx - 20, 18, cx + 20, 60, (lx, ly) => {
        const w = half(ly) - 1.5, v = (lx - cx) / w;
        if (Math.abs(v) > 1) return null;
        const grain0 = Math.sin(v * 17 + Math.sin(ly * 0.3)) > 0.9 ? 0.25 : 0;
        return (v < -0.7 ? 0.45 : v < -0.3 ? 0.85 : v < 0.25 ? 0.6 : v < 0.7 ? 0.35 : 0.15) - grain0;
      });
    });
    for (let i = 0; i < 7; i++) {
      const v = (i - 3) / 3 * 0.93;
      part(() => {
        let px = cx + v * 18.5, py = 18 + (1 - v * v) * 3;
        for (let k = 1; k <= 10; k++) {
          const y = 18 + k * 4.2, x = cx + v * half(y);
          const ny = y + (1 - v * v) * (3 - k * 0.6);
          seg(px, py, x, ny, 0.6, 0.6, 1);
          px = x; py = ny;
        }
      });
    }
    part(() => {
      const w = half(39);
      for (let x = cx - w; x <= cx + w; x += 0.8) {
        const y = 39 + (1 - ((x - cx) / w) ** 2) * 1.5;
        seg(x, y - 2, x, y + 1.4, 0.6, 0.6, Math.floor(x * 0.8) % 2 ? 0.15 : 0.5);
      }
      for (let x = cx - w + 1; x < cx + w - 1; x += 2.6) ln(x, 37.6, x + 1.4, 40.4, 1.4, 1);
    });
    part(() => { ell(cx, 58, 20, 4.5, 0.2, 0.8); part(() => { ell(cx, 57, 18, 2.4, 0.8, 1); }); });
    part(() => {
      ell(cx, 17, 20, 7, 0.2, 0.9);
      part(() => { ell(cx, 16, 17.5, 5.2, 0.85, 1); });
      ell(cx + 2, 16 + (hit > 0.5 ? 1 : 0), 8, 2.4, hit > 0.5 ? 0.3 : 0.75);
      for (let i = 0; i < 14; i++) {
        const a = i * TAU / 14;
        ell(cx + Math.cos(a) * 18.8, 17 + Math.sin(a) * 6.1, 0.8, 0.8, 1);
      }
    });
    const lift = u < 2 ? 0 : u < 8 ? Math.min(1, (u - 1) / 5) : Math.max(0, 1 - (u - 7) / 5);
    const hx = 36 + lift * 6, hy = 15 - lift * 4;
    part(() => {
      curve([hx, hy], [hx + 6, hy - 8], [hx + 13, hy - 1], 2.1, 2.3, 0.55);
      curve([hx + 0.5, hy - 1.2], [hx + 6, hy - 8.8], [hx + 12, hy - 2.4], 0.35, 0.35, 1, true);
      part(() => { ell(hx, hy, 3.1, 2.7, 0.2, 0.85); });
    });
    part(() => { ell(hx + 13, hy + 2, 4.2, 4, 0.65, 1); ln(hx + 11, hy + 2.5, hx + 14, hy + 4, 1.4, 0); });
    if (u < 4) {
      for (const [dx, dy] of [[-6, -2], [-4, -6], [1, -8], [6, 4]]) {
        const x = 37 + dx - (dx < 0 ? u : -u), y = 15 + dy - u / 2;
        part(() => { ln(x, y, x + dx * 0.4, y + dy * 0.4, 2.4, 1); }, 2);
      }
    }
    if (sq > 0.5) {
      const g2 = (sq - 0.5) * 4;
      for (const s of [-1, 1]) {
        const x = cx + s * (waist + 9 - g2);
        part(() => { curve([x + s * 3, 35.5], [x - s * 1.6, 39], [x + s * 3, 42.5], 0.6, 0.6, 1); }, 2);
        part(() => { curve([x + s * 6, 36.5], [x + s * 2.6, 39], [x + s * 6, 41.5], 0.5, 0.5, 1); }, 2);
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
return talking_drum_mono;
},
function(){
const hatching_egg_toy_mono = (() => {
  const K = 2.26, OX = 1, OY = 0.5;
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
    const u = (t + 22) % 48;
    const rise = u < 14 ? 0 : u < 22 ? (u - 14) / 8 : u < 38 ? 1 : u < 46 ? 1 - (u - 38) / 8 : 0;
    const crack = u < 4 ? 0 : u < 14 ? (u - 4) / 10 : 1;
    const cx = 34;
    still('bowl', () => {
      part(() => { ell(cx, 37, 28, 25, 0.75, 1); rect(cx - 19, 10, 39, 6, 0.95); });
      shape(8, 21, 60, 61, (lx, ly) => {
        const d = ((lx - cx) / 26) ** 2 + ((ly - 37) / 23) ** 2;
        if (d > 1) return null;
        return d > 0.82 && lx > cx ? 0.55 : ly < 44 ? 0.88 : 0.68;
      });
    });
    for (let x = 10; x <= 58; x += 0.5) {
      const y = 21 + Math.sin(x * 0.5 + ph * 2) * 0.8;
      ln(x, y - 0.6, x, y, 2, 1); ln(x, y + 0.9, x, y + 1.4, 2, 0);
    }
    still('pebbles', () => {
      for (const [x, y, r, c] of [[16, 55, 3.4, 0.55], [23, 58, 3, 0.2], [45, 58, 3.4, 0.55], [52, 54, 3, 0.15], [34, 60, 3, 0.5]]) part(() => { ell(x, y, r, r * 0.75, c * 0.4, c + 0.4); });
    });
    const eggW = y => { const k = (y - 43) / 16; return k * k >= 1 ? 0 : 14.5 * Math.sqrt(1 - k * k) * (1 + k * 0.14); };
    const zig = x => { const q = x - cx + 40, o = Math.floor(q / 4) % 2; return 40 + (o ? 3 : -1) + (q % 4) * (o ? -1 : 1); };
    const spots = [[-7, 33, 2.6], [5, 31, 2], [8, 47, 3], [-5, 52, 2.4], [-10, 44, 1.8], [2, 55, 1.6], [0, 36, 1.5]];
    function shellHalf(upper, dy, tilt) {
      xf(tilt, cx, 40 - dy, 0, 0);
      part(() => {
        shape(cx - 16, 26 - dy, cx + 16, 60 - dy, (lx, ly) => {
          const y = ly + dy, w = eggW(y);
          if (!w || Math.abs(lx - cx) > w) return null;
          const z = zig(lx);
          if (upper ? y > z : y <= z) return null;
          const nx = (lx - cx) / 15, ny = (y - 43) / 16;
          const v = Math.max(0, -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)));
          for (const p of spots) if ((lx - cx - p[0]) ** 2 + (y - p[1]) ** 2 < p[2] * p[2]) return v * 0.4;
          return 0.6 + v * 0.55;
        });
      });
      xf();
    }
    const dy = rise * 15;
    if (rise > 0) {
      part(() => { ell(cx, 41, 13.5, 3.5, 0); });
      const hy = 45 - rise * 14;
      const blink = u >= 30 && u < 32;
      part(() => {
        for (const [x, y] of [[cx + 8, hy - 7], [cx + 11, hy - 2]]) part(() => { poly([[x - 3, y - 1], [x + 3, y - 3], [x + 1, y + 3]], 0.8); });
        part(() => { ell(cx, hy + 8, 8, 7, 0.2, 0.65); });
        part(() => { ell(cx, hy, 11, 9, 0.25, 0.8); ell(cx, hy + 4, 7, 4.5, 0.6, 0.95); });
      });
      for (const x of [cx - 5, cx + 5]) {
        if (blink) ln(x - 2, hy, x + 2, hy, 2.4, 0);
        else { part(() => { ell(x, hy - 1, 2.6, 3, 1); }); ell(x + 0.2, hy - 0.4, 1.6, 2.1, 0); ell(x - 0.4, hy - 1.4, 0.6, 0.6, 1); }
      }
      ell(cx - 1.8, hy + 3, 0.6, 0.6, 0); ell(cx + 1.8, hy + 3, 0.6, 0.6, 0);
      part(() => { rect(cx - 3.5, hy + 5, 8, 2.4, 0); });
      for (const x of [cx - 2, cx + 2]) poly([[x - 0.8, hy + 4.7], [x + 0.8, hy + 4.7], [x, hy + 6.4]], 1);
    }
    shellHalf(false, 0, 0);
    if (rise > 0) {
      for (const x of [cx - 9, cx + 9]) part(() => { ell(x, 41, 3, 2.6, 0.3, 0.85); ln(x, 42, x, 43.5, 1.4, 0); });
      shellHalf(true, dy + (rise > 0.5 ? 1 : 0), rise * 0.22);
    } else {
      shellHalf(true, 0, 0);
      if (crack > 0) {
        const n = Math.round(crack * 28);
        for (let i = 0; i < n; i++) {
          const x = cx + (i % 2 ? Math.ceil(i / 2) : -i / 2);
          const x2 = x + (i % 2 ? -1 : 1);
          if (Math.abs(x - cx) < eggW(zig(x)) - 0.5) ln(x, zig(x), x2, zig(x2), 2.6, 0);
        }
      }
    }
    part(() => { rect(cx - 21, 10, 43, 4, 0.85); ln(cx - 21, 10.2, cx + 21, 10.2, 2, 1); ln(cx - 21, 13, cx + 21, 13, 2, 0.2); });
    for (let i = 0; i < 9; i++) {
      const k = ((t + i * 16 / 3) % 16) / 16;
      const x = [13, 18, 52, 56, 15, 50, 22, 47, 54][i] + Math.sin(k * 8 + i) * 1.5;
      const y = 56 - (i % 3) * 5 - k * 24;
      if (y < 24) continue;
      part(() => { ell(x, y, 1.5, 1.5, 1); ell(x + 0.3, y + 0.3, 0.55, 0.55, 0.3); }, 2);
    }
    ln(11, 29, 10, 42, 3, 1); ln(12, 46, 14, 49, 3, 1);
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
return hatching_egg_toy_mono;
}
]);
