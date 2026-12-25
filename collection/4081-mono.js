window.pixelBatch("4081-mono",[
function(){
const water_ring_game_mono = (() => {
  // ウォーターリングゲーム　1bit 12fps 48コマ
  const N = 48, K = 2.17, CXD = 36, CYD = 36;
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const PI = Math.PI, TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mk = () => ({ p: new Uint8Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [], discs = {};
  let cur = base, depth = 0, CL = null;
  let CA = 1, SA = 0, PX = 0, PY = 0, TX = 0, TY = 0;

  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.p.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  function set(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur.p[y * S + x] = v;
    if (x < cur.x0) cur.x0 = x;
    if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  // tone: 0 = black, 1 = white, between = ordered dither
  const ink = (v, x, y) => (v > (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? 2 : 1);
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); PX = ox || 0; PY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // design point -> device pixel
  function scr(u, v) {
    const dx = u - PX, dy = v - PY;
    return [(PX + TX + dx * CA - dy * SA - CXD) * K + S / 2 - 0.5, (PY + TY + dx * SA + dy * CA - CYD) * K + S / 2 - 0.5];
  }
  function shape(x0, y0, x1, y1, fill, test) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const [X, Y] = scr(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(f));
    const fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5 - S / 2) / K + CYD;
      for (let x = xa; x <= xb; x++) {
        const u = (x + 0.5 - S / 2) / K + CXD;
        const dx = u - PX - TX, dy = v - PY - TY;
        const lx = PX + dx * CA + dy * SA, ly = PY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        if (test && !test(lx, ly)) continue;
        if (CL && !CL(u, v)) continue;
        const t = fn ? fill(lx, ly, x, y) : fill;
        if (t === null) continue;
        set(x, y, ink(t, x, y));
      }
    }
  }
  function rect(x, y, w, h, fill) { shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, fill); }
  function rr(x, y, w, h, r, fill) {
    shape(x, y, x + w, y + h, fill, (lx, ly) => {
      const dx = lx - clamp(lx, x + r, x + w - r), dy = ly - clamp(ly, y + r, y + h - r);
      return dx * dx + dy * dy <= r * r;
    });
  }
  function ell(cx, cy, rx, ry, fill) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, fill, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      return nx * nx + ny * ny <= 1;
    });
  }
  // shaded ellipsoid, light from upper left
  function ball(cx, cy, rx, ry, lo, hi) {
    ell(cx, cy, rx, ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((l + 0.35) / 1.25, 0, 1);
    });
  }
  function cyl(x, y, w, h, lo, hi) {
    const c = [0.45, 0.8, 1, 0.7, 0.45, 0.2, 0];
    rect(x, y, w, h, (lx) => {
      const p = clamp((lx - x + 0.5) / w * 6, 0, 5.999), i = p | 0;
      return lo + (hi - lo) * (c[i] + (c[i + 1] - c[i]) * (p - i));
    });
  }
  function inPoly(q, x, y) {
    let inside = false;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      const xi = q[i][0], yi = q[i][1], xj = q[j][0], yj = q[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(q, fill) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const p of q) { a = Math.min(a, p[0]); e = Math.max(e, p[0]); b = Math.min(b, p[1]); f = Math.max(f, p[1]); }
    shape(a, b, e, f, fill, (lx, ly) => inPoly(q, lx, ly));
  }
  function seg(x0, y0, x1, y1, r0, r1, fill) {
    const R = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, fill, (lx, ly) => {
      const t = clamp(((lx - x0) * ux + (ly - y0) * uy) / L, 0, 1);
      const qx = x0 + t * ux - lx, qy = y0 + t * uy - ly, r = r0 + (r1 - r0) * t;
      return qx * qx + qy * qy <= r * r;
    });
  }
  // stroke with width in device pixels
  function line(x0, y0, x1, y1, w, t) {
    const [ax, ay] = scr(x0, y0), [bx, by] = scr(x1, y1);
    const ux = bx - ax, uy = by - ay, L = ux * ux + uy * uy || 1, r = w / 2;
    for (let y = Math.floor(Math.min(ay, by) - r); y <= Math.ceil(Math.max(ay, by) + r); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - r); x <= Math.ceil(Math.max(ax, bx) + r); x++) {
        const k = clamp(((x - ax) * ux + (y - ay) * uy) / L, 0, 1);
        const qx = ax + k * ux - x, qy = ay + k * uy - y;
        if (qx * qx + qy * qy > r * r + 0.05) continue;
        if (CL && !CL((x + 0.5 - S / 2) / K + CXD, (y + 0.5 - S / 2) / K + CYD)) continue;
        set(x, y, ink(t, x, y));
      }
    }
  }
  function path(pts, w, t) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, t);
  }
  function arc(cx, cy, rx, ry, a0, a1, w, t) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, w, t);
  }
  // round dot, radius in device pixels
  function dot(u, v, r, t) { line(u, v, u, v, r * 2, t); }
  function disc(r) {
    if (!discs[r]) {
      const o = [], n = Math.ceil(r);
      for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (x * x + y * y <= r * r + 0.3) o.push([x, y]);
      discs[r] = o;
    }
    return discs[r];
  }
  // draw on a separate layer, then composite with a black outline of ow pixels
  function part(draw, ow) {
    const width = ow === undefined ? 2 : ow;
    const prev = cur, L = pool[depth] || (pool[depth] = mk());
    depth++; cur = L; draw(); cur = prev; depth--;
    if (L.x1 < 0) return;
    const p = L.p;
    if (width > 0) {
      const o = disc(width);
      for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (!p[i] || (p[i - 1] && p[i + 1] && p[i - S] && p[i + S])) continue;
        for (let k = 0; k < o.length; k++) {
          const X = x + o[k][0], Y = y + o[k][1];
          if (!p[Y * S + X]) set(X, Y, 1);
        }
      }
    }
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const v = p[y * S + x];
      if (v) set(x, y, v);
    }
    wipe(L);
  }
  // white four-point glint with black halo, arm length in device pixels
  function spark(u, v, r) {
    if (r < 1) return;
    const [X, Y] = scr(u, v), x = Math.round(X), y = Math.round(Y);
    part(() => {
      for (let i = -r; i <= r; i++) { set(x + i, y, 2); set(x, y + i, 2); }
      const c = Math.max(1, Math.floor(r / 3));
      for (let j = -c; j <= c; j++) for (let i = -c; i <= c; i++) if (Math.abs(i) + Math.abs(j) <= c) set(x + i, y + j, 2);
    }, 1.6);
  }

  function scene(f) {
    const t = f / N;
    // 本体
    part(() => {
      rr(13, 5, 46, 62, 7, (x, y) => (x < 16 || y < 8 ? 0.9 : x > 55 || y > 63 ? 0.12 : y > 49 ? 0.35 : 0.5));
      line(16, 10, 16, 58, 1.6, 1);
    }, 2.6);
    // 水の窓
    part(() => rr(17, 9, 38, 40, 3, (x, y) => (y < 12 ? 1 : y < 28 ? 0.95 : y < 40 ? 0.86 : 0.74)), 3);
    line(18, 13, 24, 12, 1.6, 0.4); line(24, 12, 30, 13.4, 1.6, 0.4); line(30, 13.4, 36, 12, 1.6, 0.4);
    line(36, 12, 42, 13.4, 1.6, 0.4); line(42, 13.4, 48, 12, 1.6, 0.4); line(48, 12, 54, 13, 1.6, 0.4);
    // 棒
    for (const x of [28, 44]) {
      part(() => {
        cyl(x - 1.2, 24, 3.4, 22, 0.1, 0.8);
        ell(x + 0.2, 24, 1.8, 1.8, 0.9);
        part(() => rect(x - 4, 45, 9, 3, (lx) => (lx < x ? 0.6 : 0.3)), 1.4);
      }, 1.8);
    }
    // 漂う輪
    const lift = t < 0.08 ? 0 : t < 0.36 ? Math.sin((t - 0.08) / 0.28 * PI / 2) : 0.5 + 0.5 * Math.cos((t - 0.36) / 0.64 * PI);
    const rings = [[0.15, 23, 43, 26, 0], [1, 34, 45, 32, 1.7], [0.5, 49, 43, 24, 3.1], [0.9, 39, 33, 17, 4.4], [0, 28, 29, 13, 5.5]];
    for (const [tone, x0, y0, h, ph0] of rings) {
      const x = x0 + 3 * Math.sin(t * PI * 4 + ph0) * (0.3 + lift);
      const y = y0 - h * lift;
      const sq = 2.6 + 1.2 * Math.abs(Math.sin(t * PI * 4 + ph0));
      part(() => shape(x - 6, y - 5, x + 6, y + 5, (lx, ly) => (ly > y + 1 && tone > 0.4 ? tone * 0.6 : tone), (lx, ly) => {
        const nx = lx - x, ny = ly - y;
        return nx * nx / 33 + ny * ny / (sq * sq + 2) <= 1 && nx * nx / 7 + ny * ny / Math.max(1, (sq - 1.8) * (sq - 1.8)) >= 1;
      }), 1.8);
    }
    // 泡
    if (t > 0.04 && t < 0.6) {
      const u = (t - 0.04) / 0.56;
      for (let k = 0; k < 11; k++) {
        const x = 36 + ((k * 7) % 13 - 6) * (0.5 + u * 2) + Math.sin(k + f * 0.5);
        const y = 46 - u * (20 + (k * 5) % 17);
        const r = k % 3 === 0 ? 2.8 : 1.7;
        dot(x, y, r, 0);
        dot(x, y, r - 1.2, 1);
      }
    }
    // ガラスの反射
    part(() => { line(20, 28, 24.4, 15, 2, 1); line(23.5, 30, 25, 25.5, 1.6, 1); }, 1);
    // ボタンとねじ
    const down = t > 0.02 && t < 0.18 ? 2 : 0;
    part(() => ell(36, 58, 8.8, 6.2, 0.1), 2);
    part(() => {
      ball(36, 56 + down, 6.8, 4.8, 0.45, 1.15);
      line(32.5, 54.5 + down, 35, 53.4 + down, 2, 1);
    }, 1.8);
    for (const x of [21.5, 50.5]) {
      part(() => { ball(x, 57, 2.7, 2.7, 0.5, 1.2); line(x - 1.4, 58.2, x + 1.4, 55.8, 1.4, 0); }, 1.6);
    }
  }

  return function(frame = 0) {
    wipe(base);
    cur = base; depth = 0; CL = null;
    xf();
    scene(((frame % N) + N) % N);
    const p = base.p;
    for (let i = 0; i < p.length; i++) {
      const v = p[i];
      out[i] = v === 2 ? WHITE : v === 1 ? BLACK : p[i - 1] === 2 || p[i + 1] === 2 || p[i - S] === 2 || p[i + S] === 2 ? BLACK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return water_ring_game_mono;
},
function(){
const senbon_torii_path_mono = (() => {
  // 千本鳥居の小道　1bit 12fps 48コマ
  const N = 48, K = 2.17, CXD = 36, CYD = 36;
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const PI = Math.PI, TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mk = () => ({ p: new Uint8Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [], discs = {};
  let cur = base, depth = 0, CL = null;
  let CA = 1, SA = 0, PX = 0, PY = 0, TX = 0, TY = 0;

  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.p.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  function set(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur.p[y * S + x] = v;
    if (x < cur.x0) cur.x0 = x;
    if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  // tone: 0 = black, 1 = white, between = ordered dither
  const ink = (v, x, y) => (v > (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? 2 : 1);
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); PX = ox || 0; PY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // design point -> device pixel
  function scr(u, v) {
    const dx = u - PX, dy = v - PY;
    return [(PX + TX + dx * CA - dy * SA - CXD) * K + S / 2 - 0.5, (PY + TY + dx * SA + dy * CA - CYD) * K + S / 2 - 0.5];
  }
  function shape(x0, y0, x1, y1, fill, test) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const [X, Y] = scr(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(f));
    const fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5 - S / 2) / K + CYD;
      for (let x = xa; x <= xb; x++) {
        const u = (x + 0.5 - S / 2) / K + CXD;
        const dx = u - PX - TX, dy = v - PY - TY;
        const lx = PX + dx * CA + dy * SA, ly = PY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        if (test && !test(lx, ly)) continue;
        if (CL && !CL(u, v)) continue;
        const t = fn ? fill(lx, ly, x, y) : fill;
        if (t === null) continue;
        set(x, y, ink(t, x, y));
      }
    }
  }
  function rect(x, y, w, h, fill) { shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, fill); }
  function rr(x, y, w, h, r, fill) {
    shape(x, y, x + w, y + h, fill, (lx, ly) => {
      const dx = lx - clamp(lx, x + r, x + w - r), dy = ly - clamp(ly, y + r, y + h - r);
      return dx * dx + dy * dy <= r * r;
    });
  }
  function ell(cx, cy, rx, ry, fill) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, fill, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      return nx * nx + ny * ny <= 1;
    });
  }
  // shaded ellipsoid, light from upper left
  function ball(cx, cy, rx, ry, lo, hi) {
    ell(cx, cy, rx, ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((l + 0.35) / 1.25, 0, 1);
    });
  }
  function cyl(x, y, w, h, lo, hi) {
    const c = [0.45, 0.8, 1, 0.7, 0.45, 0.2, 0];
    rect(x, y, w, h, (lx) => {
      const p = clamp((lx - x + 0.5) / w * 6, 0, 5.999), i = p | 0;
      return lo + (hi - lo) * (c[i] + (c[i + 1] - c[i]) * (p - i));
    });
  }
  function inPoly(q, x, y) {
    let inside = false;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      const xi = q[i][0], yi = q[i][1], xj = q[j][0], yj = q[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(q, fill) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const p of q) { a = Math.min(a, p[0]); e = Math.max(e, p[0]); b = Math.min(b, p[1]); f = Math.max(f, p[1]); }
    shape(a, b, e, f, fill, (lx, ly) => inPoly(q, lx, ly));
  }
  function seg(x0, y0, x1, y1, r0, r1, fill) {
    const R = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, fill, (lx, ly) => {
      const t = clamp(((lx - x0) * ux + (ly - y0) * uy) / L, 0, 1);
      const qx = x0 + t * ux - lx, qy = y0 + t * uy - ly, r = r0 + (r1 - r0) * t;
      return qx * qx + qy * qy <= r * r;
    });
  }
  // stroke with width in device pixels
  function line(x0, y0, x1, y1, w, t) {
    const [ax, ay] = scr(x0, y0), [bx, by] = scr(x1, y1);
    const ux = bx - ax, uy = by - ay, L = ux * ux + uy * uy || 1, r = w / 2;
    for (let y = Math.floor(Math.min(ay, by) - r); y <= Math.ceil(Math.max(ay, by) + r); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - r); x <= Math.ceil(Math.max(ax, bx) + r); x++) {
        const k = clamp(((x - ax) * ux + (y - ay) * uy) / L, 0, 1);
        const qx = ax + k * ux - x, qy = ay + k * uy - y;
        if (qx * qx + qy * qy > r * r + 0.05) continue;
        if (CL && !CL((x + 0.5 - S / 2) / K + CXD, (y + 0.5 - S / 2) / K + CYD)) continue;
        set(x, y, ink(t, x, y));
      }
    }
  }
  function path(pts, w, t) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, t);
  }
  function arc(cx, cy, rx, ry, a0, a1, w, t) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, w, t);
  }
  // round dot, radius in device pixels
  function dot(u, v, r, t) { line(u, v, u, v, r * 2, t); }
  function disc(r) {
    if (!discs[r]) {
      const o = [], n = Math.ceil(r);
      for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (x * x + y * y <= r * r + 0.3) o.push([x, y]);
      discs[r] = o;
    }
    return discs[r];
  }
  // draw on a separate layer, then composite with a black outline of ow pixels
  function part(draw, ow) {
    const width = ow === undefined ? 2 : ow;
    const prev = cur, L = pool[depth] || (pool[depth] = mk());
    depth++; cur = L; draw(); cur = prev; depth--;
    if (L.x1 < 0) return;
    const p = L.p;
    if (width > 0) {
      const o = disc(width);
      for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (!p[i] || (p[i - 1] && p[i + 1] && p[i - S] && p[i + S])) continue;
        for (let k = 0; k < o.length; k++) {
          const X = x + o[k][0], Y = y + o[k][1];
          if (!p[Y * S + X]) set(X, Y, 1);
        }
      }
    }
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const v = p[y * S + x];
      if (v) set(x, y, v);
    }
    wipe(L);
  }
  // white four-point glint with black halo, arm length in device pixels
  function spark(u, v, r) {
    if (r < 1) return;
    const [X, Y] = scr(u, v), x = Math.round(X), y = Math.round(Y);
    part(() => {
      for (let i = -r; i <= r; i++) { set(x + i, y, 2); set(x, y + i, 2); }
      const c = Math.max(1, Math.floor(r / 3));
      for (let j = -c; j <= c; j++) for (let i = -c; i <= c; i++) if (Math.abs(i) + Math.abs(j) <= c) set(x + i, y + j, 2);
    }, 1.6);
  }

  let forest = null;
  function scene(f) {
    const ph = f / N * TAU;
    const inPanel = (x, y) => {
      const dx = x - clamp(x, 10, 62), dy = y - clamp(y, 10, 62);
      return dx * dx + dy * dy <= 27;
    };
    // 背景の森は一度だけ描いて使い回す
    if (forest) {
      base.p.set(forest.p);
      base.x0 = forest.x0; base.y0 = forest.y0; base.x1 = forest.x1; base.y1 = forest.y1;
      CL = inPanel;
    } else {
      part(() => rr(4.8, 4.8, 62.4, 62.4, 5.2, 0.1), 2.4);
      CL = inPanel;
      // 森
      const leaves = [[9, 12], [16, 8], [8, 24], [17, 20], [62, 13], [55, 8], [63, 26], [54, 20], [10, 37], [61, 39], [20, 30], [51, 30], [9, 50], [63, 52], [27, 9], [45, 8], [36, 7], [22, 39], [50, 39]];
      leaves.forEach(([x, y], k) => part(() => {
        ball(x, y, 7, 6, -0.05, k % 3 ? 0.38 : 0.52);
        arc(x, y + 0.6, 4.6, 3.8, PI * 1.1, PI * 1.55, 1.4, 0.8);
      }, 1.6));
      forest = { p: base.p.slice(), x0: base.x0, y0: base.y0, x1: base.x1, y1: base.y1 };
    }
    // 奥の明かり
    const glow = 0.5 + 0.5 * Math.sin(ph * 2);
    ell(36, 32, 10 + glow * 2.5, 11 + glow * 2.5, 0.55);
    ell(36, 32, 7.5 + glow * 1.6, 9 + glow * 1.6, 0.82);
    ell(36, 33, 5 + glow, 7 + glow, 1);
    // 石畳
    part(() => {
      poly([[33, 36], [39, 36], [61, 68], [11, 68]], (x, y) => {
        const d = y - 34;
        const row = Math.floor(Math.sqrt(d) * 2.6), prev = Math.floor(Math.sqrt(Math.max(0, d - 0.8)) * 2.6);
        if (row !== prev && y > 37) return 0;
        const w = Math.max(3.4, d * 0.34);
        if (((x - 36 + (row % 2) * w / 2 + 200) % w) < 0.6) return 0;
        return row % 3 === 0 ? 0.9 : x > 44 ? 0.5 : 0.7;
      });
    }, 2);
    // 鳥居（奥から手前へ）
    for (const s of [0.2, 0.3, 0.44, 0.64, 0.95]) {
      const hw = 25 * s, top = 33 - 26 * s, bot = 35 + 29 * s;
      const th = Math.max(1.3, 4.8 * s);
      const l = 36 - hw * 0.82, r = 36 + hw * 0.82;
      part(() => {
        for (const x of [l, r - th + 1]) {
          part(() => {
            rect(x, top + th, th, bot - top - th, (lx) => (lx < x + th * 0.25 ? 1 : lx > x + th * 0.6 ? 0.35 : 0.78));
            if (s > 0.25) rect(x - 0.5, bot - th, th + 1, th, 0);
          }, s < 0.4 ? 1 : 1.8);
        }
        part(() => rect(l - 1.4, top + th + 5 * s, r - l + 3.8, Math.max(1, th - 1.2), 0.7), s < 0.4 ? 1 : 1.6);
        part(() => {
          rect(36 - hw, top, hw * 2 + 1, th, (lx, ly) => (ly < top + th * 0.3 ? 1 : 0.72));
          rect(36 - hw - 1, top - Math.max(1, th - 2), hw * 2 + 3, Math.max(1, th - 2), 0);
          if (s > 0.25) {
            poly([[36 - hw - 2, top - th * 0.9], [36 - hw + 3 * s + 1, top - th * 0.5], [36 - hw - 1, top]], 0);
            poly([[36 + hw + 2, top - th * 0.9], [36 + hw - 3 * s - 1, top - th * 0.5], [36 + hw + 1, top]], 0);
          }
        }, s < 0.4 ? 1 : 1.8);
        if (s > 0.4) rect(35, top + th, 2.6, 5 * s, 0.3);
      }, s < 0.25 ? 0 : 1);
    }
    // 木漏れ日の粒
    for (let k = 0; k < 14; k++) {
      const u = (f / N + k * 0.137) % 1;
      const x = 12 + (k * 23) % 49 + Math.sin(ph + k) * 2;
      const y = 12 + (k * 13) % 34 + u * 14;
      const on = Math.sin(u * PI);
      if (on > 0.75) spark(x, y, 4);
      else if (on > 0.3) { dot(x, y, 2.2, 0); dot(x, y, 1, 1); }
    }
    CL = null;
  }

  return function(frame = 0) {
    wipe(base);
    cur = base; depth = 0; CL = null;
    xf();
    scene(((frame % N) + N) % N);
    const p = base.p;
    for (let i = 0; i < p.length; i++) {
      const v = p[i];
      out[i] = v === 2 ? WHITE : v === 1 ? BLACK : p[i - 1] === 2 || p[i + 1] === 2 || p[i - S] === 2 || p[i + S] === 2 ? BLACK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return senbon_torii_path_mono;
},
function(){
const sky_lantern_night_mono = (() => {
  // 天灯の夜空　1bit 12fps 60コマ
  const N = 60, K = 2.17, CXD = 36, CYD = 36;
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const PI = Math.PI, TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mk = () => ({ p: new Uint8Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [], discs = {};
  let cur = base, depth = 0, CL = null;
  let CA = 1, SA = 0, PX = 0, PY = 0, TX = 0, TY = 0;

  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.p.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  function set(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur.p[y * S + x] = v;
    if (x < cur.x0) cur.x0 = x;
    if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  // tone: 0 = black, 1 = white, between = ordered dither
  const ink = (v, x, y) => (v > (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? 2 : 1);
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); PX = ox || 0; PY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // design point -> device pixel
  function scr(u, v) {
    const dx = u - PX, dy = v - PY;
    return [(PX + TX + dx * CA - dy * SA - CXD) * K + S / 2 - 0.5, (PY + TY + dx * SA + dy * CA - CYD) * K + S / 2 - 0.5];
  }
  function shape(x0, y0, x1, y1, fill, test) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const [X, Y] = scr(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(f));
    const fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5 - S / 2) / K + CYD;
      for (let x = xa; x <= xb; x++) {
        const u = (x + 0.5 - S / 2) / K + CXD;
        const dx = u - PX - TX, dy = v - PY - TY;
        const lx = PX + dx * CA + dy * SA, ly = PY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        if (test && !test(lx, ly)) continue;
        if (CL && !CL(u, v)) continue;
        const t = fn ? fill(lx, ly, x, y) : fill;
        if (t === null) continue;
        set(x, y, ink(t, x, y));
      }
    }
  }
  function rect(x, y, w, h, fill) { shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, fill); }
  function rr(x, y, w, h, r, fill) {
    shape(x, y, x + w, y + h, fill, (lx, ly) => {
      const dx = lx - clamp(lx, x + r, x + w - r), dy = ly - clamp(ly, y + r, y + h - r);
      return dx * dx + dy * dy <= r * r;
    });
  }
  function ell(cx, cy, rx, ry, fill) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, fill, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      return nx * nx + ny * ny <= 1;
    });
  }
  // shaded ellipsoid, light from upper left
  function ball(cx, cy, rx, ry, lo, hi) {
    ell(cx, cy, rx, ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((l + 0.35) / 1.25, 0, 1);
    });
  }
  function cyl(x, y, w, h, lo, hi) {
    const c = [0.45, 0.8, 1, 0.7, 0.45, 0.2, 0];
    rect(x, y, w, h, (lx) => {
      const p = clamp((lx - x + 0.5) / w * 6, 0, 5.999), i = p | 0;
      return lo + (hi - lo) * (c[i] + (c[i + 1] - c[i]) * (p - i));
    });
  }
  function inPoly(q, x, y) {
    let inside = false;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      const xi = q[i][0], yi = q[i][1], xj = q[j][0], yj = q[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(q, fill) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const p of q) { a = Math.min(a, p[0]); e = Math.max(e, p[0]); b = Math.min(b, p[1]); f = Math.max(f, p[1]); }
    shape(a, b, e, f, fill, (lx, ly) => inPoly(q, lx, ly));
  }
  function seg(x0, y0, x1, y1, r0, r1, fill) {
    const R = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, fill, (lx, ly) => {
      const t = clamp(((lx - x0) * ux + (ly - y0) * uy) / L, 0, 1);
      const qx = x0 + t * ux - lx, qy = y0 + t * uy - ly, r = r0 + (r1 - r0) * t;
      return qx * qx + qy * qy <= r * r;
    });
  }
  // stroke with width in device pixels
  function line(x0, y0, x1, y1, w, t) {
    const [ax, ay] = scr(x0, y0), [bx, by] = scr(x1, y1);
    const ux = bx - ax, uy = by - ay, L = ux * ux + uy * uy || 1, r = w / 2;
    for (let y = Math.floor(Math.min(ay, by) - r); y <= Math.ceil(Math.max(ay, by) + r); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - r); x <= Math.ceil(Math.max(ax, bx) + r); x++) {
        const k = clamp(((x - ax) * ux + (y - ay) * uy) / L, 0, 1);
        const qx = ax + k * ux - x, qy = ay + k * uy - y;
        if (qx * qx + qy * qy > r * r + 0.05) continue;
        if (CL && !CL((x + 0.5 - S / 2) / K + CXD, (y + 0.5 - S / 2) / K + CYD)) continue;
        set(x, y, ink(t, x, y));
      }
    }
  }
  function path(pts, w, t) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, t);
  }
  function arc(cx, cy, rx, ry, a0, a1, w, t) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, w, t);
  }
  // round dot, radius in device pixels
  function dot(u, v, r, t) { line(u, v, u, v, r * 2, t); }
  function disc(r) {
    if (!discs[r]) {
      const o = [], n = Math.ceil(r);
      for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (x * x + y * y <= r * r + 0.3) o.push([x, y]);
      discs[r] = o;
    }
    return discs[r];
  }
  // draw on a separate layer, then composite with a black outline of ow pixels
  function part(draw, ow) {
    const width = ow === undefined ? 2 : ow;
    const prev = cur, L = pool[depth] || (pool[depth] = mk());
    depth++; cur = L; draw(); cur = prev; depth--;
    if (L.x1 < 0) return;
    const p = L.p;
    if (width > 0) {
      const o = disc(width);
      for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (!p[i] || (p[i - 1] && p[i + 1] && p[i - S] && p[i + S])) continue;
        for (let k = 0; k < o.length; k++) {
          const X = x + o[k][0], Y = y + o[k][1];
          if (!p[Y * S + X]) set(X, Y, 1);
        }
      }
    }
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const v = p[y * S + x];
      if (v) set(x, y, v);
    }
    wipe(L);
  }
  // white four-point glint with black halo, arm length in device pixels
  function spark(u, v, r) {
    if (r < 1) return;
    const [X, Y] = scr(u, v), x = Math.round(X), y = Math.round(Y);
    part(() => {
      for (let i = -r; i <= r; i++) { set(x + i, y, 2); set(x, y + i, 2); }
      const c = Math.max(1, Math.floor(r / 3));
      for (let j = -c; j <= c; j++) for (let i = -c; i <= c; i++) if (Math.abs(i) + Math.abs(j) <= c) set(x + i, y + j, 2);
    }, 1.6);
  }

  function scene(f) {
    const T = f / N;
    part(() => rr(4.8, 4.8, 62.4, 62.4, 5.2, (x, y) => (y < 24 ? 0.03 : y < 40 ? 0.09 : y < 52 ? 0.19 : 0.3)), 2.4);
    CL = (x, y) => {
      const dx = x - clamp(x, 10, 62), dy = y - clamp(y, 10, 62);
      return dx * dx + dy * dy <= 27;
    };
    for (let k = 0; k < 22; k++) {
      const x = 8 + (k * 37) % 56, y = 8 + (k * 17) % 40;
      const on = Math.sin(T * PI * 4 + k * 1.7);
      if (on > 0.7) { line(x - 0.9, y, x + 0.9, y, 1.2, 1); line(x, y - 0.9, x, y + 0.9, 1.2, 1); }
      else if (on > -0.3) dot(x, y, 0.8, 1);
    }
    const lantern = (cx, cy, w, h, lit) => {
      const half = w / 2, top = cy - h / 2;
      const wid = (v) => half * (v < 0.3 ? 0.66 + v * 1.13 : 1 - (v - 0.3) * 0.55);
      part(() => {
        shape(cx - half, top, cx + half, top + h, (lx, ly) => {
          const v = (ly - top) / h, e = Math.abs(lx - cx) / wid(v);
          let t = 1.2 - e * e * 0.4 - (1 - v) * 0.35;
          if (!lit) t -= 0.1;
          if (v < 0.14) t -= 0.2;
          return t;
        }, (lx, ly) => Math.abs(lx - cx) <= wid((ly - top) / h));
        if (half > 3) {
          path([[cx - half * 0.34, top + 0.8], [cx - half * 0.4, top + h - 1.6]], 1, 0.3);
          path([[cx + half * 0.34, top + 0.8], [cx + half * 0.4, top + h - 1.6]], 1, 0.3);
          line(cx - wid(0.98), top + h - 0.4, cx + wid(0.98), top + h - 0.4, 2.2, 0);
          ell(cx, top + h - 2.6, half * 0.3, 1.8, 1);
          line(cx - half * 0.55, top + 0.4, cx + half * 0.55, top + 0.4, 1.6, 0);
        }
      }, half > 3 ? 1.8 : 1.3);
    };
    [[13, 0.1], [27, 0.55], [46, 0.8], [58, 0.35], [36, 0.28], [20, 0.83]].forEach(([x, o], k) => {
      const u = (T + o) % 1;
      lantern(x + Math.sin(T * PI * 4 + k), 70 - u * 70, 4.2, 5, false);
    });
    [[22, 0.62, 13, 16], [50, 0.2, 15, 18], [38, 0.95, 9, 11], [57, 0.68, 8, 10], [13, 0.3, 9, 11]].forEach(([x, o, w, h], k) => {
      const u = (T + o) % 1;
      lantern(x + 1.6 * Math.sin(T * PI * 4 + k * 2), 78 - u * 88, w, h, Math.sin(T * PI * 12 + k * 2) > 0);
    });
    // 山の影
    const ridge = [[4, 57], [15, 48], [23, 56], [36, 51], [49, 61], [58, 53], [68, 60]];
    part(() => poly([[4, 68], ...ridge, [68, 68]], 0), 0);
    path(ridge, 2.2, 0.75);
    for (const [x, y] of [[15, 51], [36, 54], [58, 56]]) line(x - 2, y + 2, x + 1, y + 1, 1.2, 0.4);
    for (const [x, y] of [[14, 62], [18, 63], [44, 64], [47, 63], [59, 62]]) dot(x, y, (x + Math.floor(f / 6)) % 3 ? 1.5 : 0.8, 1);
    CL = null;
  }

  return function(frame = 0) {
    wipe(base);
    cur = base; depth = 0; CL = null;
    xf();
    scene(((frame % N) + N) % N);
    const p = base.p;
    for (let i = 0; i < p.length; i++) {
      const v = p[i];
      out[i] = v === 2 ? WHITE : v === 1 ? BLACK : p[i - 1] === 2 || p[i + 1] === 2 || p[i - S] === 2 || p[i + S] === 2 ? BLACK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sky_lantern_night_mono;
},
function(){
const firefly_stream_mono = (() => {
  // 蛍舞う夜の小川　1bit 12fps 48コマ
  const N = 48, K = 2.17, CXD = 36, CYD = 36;
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const PI = Math.PI, TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mk = () => ({ p: new Uint8Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [], discs = {};
  let cur = base, depth = 0, CL = null;
  let CA = 1, SA = 0, PX = 0, PY = 0, TX = 0, TY = 0;

  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.p.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  function set(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur.p[y * S + x] = v;
    if (x < cur.x0) cur.x0 = x;
    if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  // tone: 0 = black, 1 = white, between = ordered dither
  const ink = (v, x, y) => (v > (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? 2 : 1);
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); PX = ox || 0; PY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // design point -> device pixel
  function scr(u, v) {
    const dx = u - PX, dy = v - PY;
    return [(PX + TX + dx * CA - dy * SA - CXD) * K + S / 2 - 0.5, (PY + TY + dx * SA + dy * CA - CYD) * K + S / 2 - 0.5];
  }
  function shape(x0, y0, x1, y1, fill, test) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const [X, Y] = scr(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(f));
    const fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5 - S / 2) / K + CYD;
      for (let x = xa; x <= xb; x++) {
        const u = (x + 0.5 - S / 2) / K + CXD;
        const dx = u - PX - TX, dy = v - PY - TY;
        const lx = PX + dx * CA + dy * SA, ly = PY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        if (test && !test(lx, ly)) continue;
        if (CL && !CL(u, v)) continue;
        const t = fn ? fill(lx, ly, x, y) : fill;
        if (t === null) continue;
        set(x, y, ink(t, x, y));
      }
    }
  }
  function rect(x, y, w, h, fill) { shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, fill); }
  function rr(x, y, w, h, r, fill) {
    shape(x, y, x + w, y + h, fill, (lx, ly) => {
      const dx = lx - clamp(lx, x + r, x + w - r), dy = ly - clamp(ly, y + r, y + h - r);
      return dx * dx + dy * dy <= r * r;
    });
  }
  function ell(cx, cy, rx, ry, fill) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, fill, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      return nx * nx + ny * ny <= 1;
    });
  }
  // shaded ellipsoid, light from upper left
  function ball(cx, cy, rx, ry, lo, hi) {
    ell(cx, cy, rx, ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((l + 0.35) / 1.25, 0, 1);
    });
  }
  function cyl(x, y, w, h, lo, hi) {
    const c = [0.45, 0.8, 1, 0.7, 0.45, 0.2, 0];
    rect(x, y, w, h, (lx) => {
      const p = clamp((lx - x + 0.5) / w * 6, 0, 5.999), i = p | 0;
      return lo + (hi - lo) * (c[i] + (c[i + 1] - c[i]) * (p - i));
    });
  }
  function inPoly(q, x, y) {
    let inside = false;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      const xi = q[i][0], yi = q[i][1], xj = q[j][0], yj = q[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(q, fill) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const p of q) { a = Math.min(a, p[0]); e = Math.max(e, p[0]); b = Math.min(b, p[1]); f = Math.max(f, p[1]); }
    shape(a, b, e, f, fill, (lx, ly) => inPoly(q, lx, ly));
  }
  function seg(x0, y0, x1, y1, r0, r1, fill) {
    const R = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, fill, (lx, ly) => {
      const t = clamp(((lx - x0) * ux + (ly - y0) * uy) / L, 0, 1);
      const qx = x0 + t * ux - lx, qy = y0 + t * uy - ly, r = r0 + (r1 - r0) * t;
      return qx * qx + qy * qy <= r * r;
    });
  }
  // stroke with width in device pixels
  function line(x0, y0, x1, y1, w, t) {
    const [ax, ay] = scr(x0, y0), [bx, by] = scr(x1, y1);
    const ux = bx - ax, uy = by - ay, L = ux * ux + uy * uy || 1, r = w / 2;
    for (let y = Math.floor(Math.min(ay, by) - r); y <= Math.ceil(Math.max(ay, by) + r); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - r); x <= Math.ceil(Math.max(ax, bx) + r); x++) {
        const k = clamp(((x - ax) * ux + (y - ay) * uy) / L, 0, 1);
        const qx = ax + k * ux - x, qy = ay + k * uy - y;
        if (qx * qx + qy * qy > r * r + 0.05) continue;
        if (CL && !CL((x + 0.5 - S / 2) / K + CXD, (y + 0.5 - S / 2) / K + CYD)) continue;
        set(x, y, ink(t, x, y));
      }
    }
  }
  function path(pts, w, t) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, t);
  }
  function arc(cx, cy, rx, ry, a0, a1, w, t) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, w, t);
  }
  // round dot, radius in device pixels
  function dot(u, v, r, t) { line(u, v, u, v, r * 2, t); }
  function disc(r) {
    if (!discs[r]) {
      const o = [], n = Math.ceil(r);
      for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (x * x + y * y <= r * r + 0.3) o.push([x, y]);
      discs[r] = o;
    }
    return discs[r];
  }
  // draw on a separate layer, then composite with a black outline of ow pixels
  function part(draw, ow) {
    const width = ow === undefined ? 2 : ow;
    const prev = cur, L = pool[depth] || (pool[depth] = mk());
    depth++; cur = L; draw(); cur = prev; depth--;
    if (L.x1 < 0) return;
    const p = L.p;
    if (width > 0) {
      const o = disc(width);
      for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (!p[i] || (p[i - 1] && p[i + 1] && p[i - S] && p[i + S])) continue;
        for (let k = 0; k < o.length; k++) {
          const X = x + o[k][0], Y = y + o[k][1];
          if (!p[Y * S + X]) set(X, Y, 1);
        }
      }
    }
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const v = p[y * S + x];
      if (v) set(x, y, v);
    }
    wipe(L);
  }
  // white four-point glint with black halo, arm length in device pixels
  function spark(u, v, r) {
    if (r < 1) return;
    const [X, Y] = scr(u, v), x = Math.round(X), y = Math.round(Y);
    part(() => {
      for (let i = -r; i <= r; i++) { set(x + i, y, 2); set(x, y + i, 2); }
      const c = Math.max(1, Math.floor(r / 3));
      for (let j = -c; j <= c; j++) for (let i = -c; i <= c; i++) if (Math.abs(i) + Math.abs(j) <= c) set(x + i, y + j, 2);
    }, 1.6);
  }

  function scene(f) {
    const T = f / N, ph = T * TAU;
    part(() => rr(4.8, 4.8, 62.4, 62.4, 5.2, (x, y) => (y < 17 ? 0.04 : y < 25 ? 0.12 : 0.22)), 2.4);
    CL = (x, y) => {
      const dx = x - clamp(x, 10, 62), dy = y - clamp(y, 10, 62);
      return dx * dx + dy * dy <= 27;
    };
    for (let k = 0; k < 9; k++) dot(9 + (k * 29) % 53, 7 + (k * 11) % 15, Math.sin(ph * 2 + k) > 0 ? 1.2 : 0.7, 1);
    part(() => {
      ell(53, 15, 6.2, 6.2, 1);
      ell(50.5, 13.5, 2, 1.7, 0.72); ell(52, 17.5, 1.2, 1, 0.75);
    }, 1.8);
    for (const [x, y, r] of [[8, 25, 9], [18, 28, 7], [27, 30, 6], [46, 30, 6], [56, 28, 8], [66, 25, 8]]) {
      part(() => ell(x, y, r, r, 0), 0);
      arc(x, y, r - 0.6, r - 0.6, PI * 1.15, PI * 1.6, 1.6, 0.5);
    }
    // 草の岸
    rect(4, 31, 64, 37, (x, y) => (y > 50 ? 0.2 : 0.34));
    line(4, 31, 68, 31, 1.6, 0);
    for (let k = 0; k < 40; k++) {
      const x = 6 + (k * 23) % 61, y = 34 + (k * 17) % 31;
      line(x, y, x - 0.7, y - 1.6, 1.2, 0.8);
    }
    // 小川
    const mid = (y) => 33 + 9 * Math.sin((y - 31) * 0.13 + 0.3);
    const wid = (y) => 3 + (y - 31) * 0.55;
    part(() => shape(4, 31, 68, 68, (x, y) => {
      const d = x - mid(y), w = wid(y);
      if (Math.abs(d) > w - 0.9) return 1;
      const wave = (y * 3 - f / 2 + Math.floor((x + 3 * Math.sin(y * 0.7)) / 4) * 5 + 480) % 12;
      if (wave < 1.2 && (Math.floor(x) + Math.floor(y) * 7) % 9 < 6) return 1;
      return Math.abs(d) < w * 0.5 ? 0.14 : 0.04;
    }, (x, y) => Math.abs(x - mid(y)) <= wid(y)), 2);
    // 月の映り込み
    for (let y = 34; y < 62; y += 3) {
      const x = mid(y) + 3 + Math.sin(ph * 2 + y);
      line(x, y, x + 3 - (y % 2), y, 1.4, 1);
    }
    // 石と白い水
    for (const [x, y, rx, ry] of [[30, 46, 6, 4], [43, 55, 5, 3.5], [24, 60, 7, 4.5]]) {
      part(() => { ball(x, y, rx, ry, 0.2, 1.05); line(x - 2, y - 2, x + 0.5, y - 2.6, 1.6, 1); }, 2.2);
      for (let k = -rx; k <= rx; k++) {
        const yy = y + ry + (Math.abs(k) > rx - 2 ? -0.6 : 0.6);
        if ((k + Math.floor(f / 3) + 60) % 4 < 2) dot(x + k, yy, 1.2, 1);
        if ((k + Math.floor(f / 3) + 60) % 5 === 0) dot(x + k, yy + 1.4, 0.9, 1);
      }
    }
    // 草むら
    for (const [x, y, h] of [[12, 44, 9], [58, 41, 8], [10, 63, 13], [62, 62, 14], [54, 66, 9]]) {
      part(() => {
        for (let k = -3; k <= 3; k++) {
          const sway = Math.sin(ph + x + k) * 1.2;
          line(x + k, y, x + k * 1.8 + sway, y - h + Math.abs(k) * 1.5, 1.8, k % 2 ? 0.9 : 0.55);
        }
      }, 1.3);
    }
    // 蛍
    [[15, 33], [24, 22], [47, 27], [58, 46], [35, 39], [13, 52], [50, 58], [39, 18], [60, 31]].forEach(([x0, y0], k) => {
      const x = x0 + 3.5 * Math.sin(ph + k * 2.1);
      const y = y0 + 3 * Math.sin(ph * 2 + k * 1.3);
      const on = Math.sin(ph * 2 + k * 2.4);
      if (on > 0.3) {
        dot(x, y, 4.4, 0);
        dot(x, y, 2.6, 1);
        const n = on > 0.8 ? 8 : 4, R = on > 0.8 ? 3 : 2.5;
        for (let j = 0; j < n; j++) dot(x + Math.cos(j * TAU / n + 0.4) * R, y + Math.sin(j * TAU / n + 0.4) * R, 0.7, 1);
        if (y > 33 && Math.abs(x - mid(y + 6)) < wid(y + 6) - 2) line(x - 1, y + 6.5, x + 1, y + 6.5, 1.4, 1);
      } else if (on > -0.5) { dot(x, y, 2.6, 0); dot(x, y, 1.3, 1); }
      else dot(x, y, 0.8, 0.7);
    });
    CL = null;
  }

  return function(frame = 0) {
    wipe(base);
    cur = base; depth = 0; CL = null;
    xf();
    scene(((frame % N) + N) % N);
    const p = base.p;
    for (let i = 0; i < p.length; i++) {
      const v = p[i];
      out[i] = v === 2 ? WHITE : v === 1 ? BLACK : p[i - 1] === 2 || p[i + 1] === 2 || p[i - S] === 2 || p[i + S] === 2 ? BLACK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return firefly_stream_mono;
},
function(){
const cloud_platform_mono = (() => {
  // 雲の足場　1bit 12fps 48コマ
  const N = 48, K = 2.17, CXD = 36, CYD = 36;
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const PI = Math.PI, TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mk = () => ({ p: new Uint8Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [], discs = {};
  let cur = base, depth = 0, CL = null;
  let CA = 1, SA = 0, PX = 0, PY = 0, TX = 0, TY = 0;

  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.p.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  function set(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur.p[y * S + x] = v;
    if (x < cur.x0) cur.x0 = x;
    if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  // tone: 0 = black, 1 = white, between = ordered dither
  const ink = (v, x, y) => (v > (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? 2 : 1);
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); PX = ox || 0; PY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // design point -> device pixel
  function scr(u, v) {
    const dx = u - PX, dy = v - PY;
    return [(PX + TX + dx * CA - dy * SA - CXD) * K + S / 2 - 0.5, (PY + TY + dx * SA + dy * CA - CYD) * K + S / 2 - 0.5];
  }
  function shape(x0, y0, x1, y1, fill, test) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const [X, Y] = scr(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(f));
    const fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5 - S / 2) / K + CYD;
      for (let x = xa; x <= xb; x++) {
        const u = (x + 0.5 - S / 2) / K + CXD;
        const dx = u - PX - TX, dy = v - PY - TY;
        const lx = PX + dx * CA + dy * SA, ly = PY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        if (test && !test(lx, ly)) continue;
        if (CL && !CL(u, v)) continue;
        const t = fn ? fill(lx, ly, x, y) : fill;
        if (t === null) continue;
        set(x, y, ink(t, x, y));
      }
    }
  }
  function rect(x, y, w, h, fill) { shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, fill); }
  function rr(x, y, w, h, r, fill) {
    shape(x, y, x + w, y + h, fill, (lx, ly) => {
      const dx = lx - clamp(lx, x + r, x + w - r), dy = ly - clamp(ly, y + r, y + h - r);
      return dx * dx + dy * dy <= r * r;
    });
  }
  function ell(cx, cy, rx, ry, fill) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, fill, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      return nx * nx + ny * ny <= 1;
    });
  }
  // shaded ellipsoid, light from upper left
  function ball(cx, cy, rx, ry, lo, hi) {
    ell(cx, cy, rx, ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((l + 0.35) / 1.25, 0, 1);
    });
  }
  function cyl(x, y, w, h, lo, hi) {
    const c = [0.45, 0.8, 1, 0.7, 0.45, 0.2, 0];
    rect(x, y, w, h, (lx) => {
      const p = clamp((lx - x + 0.5) / w * 6, 0, 5.999), i = p | 0;
      return lo + (hi - lo) * (c[i] + (c[i + 1] - c[i]) * (p - i));
    });
  }
  function inPoly(q, x, y) {
    let inside = false;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      const xi = q[i][0], yi = q[i][1], xj = q[j][0], yj = q[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(q, fill) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const p of q) { a = Math.min(a, p[0]); e = Math.max(e, p[0]); b = Math.min(b, p[1]); f = Math.max(f, p[1]); }
    shape(a, b, e, f, fill, (lx, ly) => inPoly(q, lx, ly));
  }
  function seg(x0, y0, x1, y1, r0, r1, fill) {
    const R = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, fill, (lx, ly) => {
      const t = clamp(((lx - x0) * ux + (ly - y0) * uy) / L, 0, 1);
      const qx = x0 + t * ux - lx, qy = y0 + t * uy - ly, r = r0 + (r1 - r0) * t;
      return qx * qx + qy * qy <= r * r;
    });
  }
  // stroke with width in device pixels
  function line(x0, y0, x1, y1, w, t) {
    const [ax, ay] = scr(x0, y0), [bx, by] = scr(x1, y1);
    const ux = bx - ax, uy = by - ay, L = ux * ux + uy * uy || 1, r = w / 2;
    for (let y = Math.floor(Math.min(ay, by) - r); y <= Math.ceil(Math.max(ay, by) + r); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - r); x <= Math.ceil(Math.max(ax, bx) + r); x++) {
        const k = clamp(((x - ax) * ux + (y - ay) * uy) / L, 0, 1);
        const qx = ax + k * ux - x, qy = ay + k * uy - y;
        if (qx * qx + qy * qy > r * r + 0.05) continue;
        if (CL && !CL((x + 0.5 - S / 2) / K + CXD, (y + 0.5 - S / 2) / K + CYD)) continue;
        set(x, y, ink(t, x, y));
      }
    }
  }
  function path(pts, w, t) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, t);
  }
  function arc(cx, cy, rx, ry, a0, a1, w, t) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, w, t);
  }
  // round dot, radius in device pixels
  function dot(u, v, r, t) { line(u, v, u, v, r * 2, t); }
  function disc(r) {
    if (!discs[r]) {
      const o = [], n = Math.ceil(r);
      for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (x * x + y * y <= r * r + 0.3) o.push([x, y]);
      discs[r] = o;
    }
    return discs[r];
  }
  // draw on a separate layer, then composite with a black outline of ow pixels
  function part(draw, ow) {
    const width = ow === undefined ? 2 : ow;
    const prev = cur, L = pool[depth] || (pool[depth] = mk());
    depth++; cur = L; draw(); cur = prev; depth--;
    if (L.x1 < 0) return;
    const p = L.p;
    if (width > 0) {
      const o = disc(width);
      for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (!p[i] || (p[i - 1] && p[i + 1] && p[i - S] && p[i + S])) continue;
        for (let k = 0; k < o.length; k++) {
          const X = x + o[k][0], Y = y + o[k][1];
          if (!p[Y * S + X]) set(X, Y, 1);
        }
      }
    }
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const v = p[y * S + x];
      if (v) set(x, y, v);
    }
    wipe(L);
  }
  // white four-point glint with black halo, arm length in device pixels
  function spark(u, v, r) {
    if (r < 1) return;
    const [X, Y] = scr(u, v), x = Math.round(X), y = Math.round(Y);
    part(() => {
      for (let i = -r; i <= r; i++) { set(x + i, y, 2); set(x, y + i, 2); }
      const c = Math.max(1, Math.floor(r / 3));
      for (let j = -c; j <= c; j++) for (let i = -c; i <= c; i++) if (Math.abs(i) + Math.abs(j) <= c) set(x + i, y + j, 2);
    }, 1.6);
  }

  function scene(f) {
    const ph = f / N * TAU;
    const bob = 2.4 * Math.sin(ph);
    xf(0, 0, 0, 0, bob);
    const puff = (x, y, rx, ry, lo) => part(() => {
      ball(x, y, rx, ry, lo, 1.25);
      arc(x, y, rx * 0.66, ry * 0.66, PI * 0.2, PI * 0.62, 1.6, 0.25);
    }, 2.2);
    puff(21, 45, 11, 10, 0.42);
    puff(51, 44, 12, 10, 0.42);
    puff(36, 48, 14, 12, 0.45);
    puff(13, 37, 8.5, 8, 0.55);
    puff(59, 36, 8, 8, 0.55);
    puff(27, 40, 10, 8, 0.65);
    puff(46, 39, 11, 8, 0.65);
    // 平らな上面
    part(() => {
      ell(36, 30, 29, 8.5, 0.5);
      ell(36, 29, 28, 7, 0.8);
      ell(34, 28, 25, 5.6, 1);
      for (const [x, y] of [[18, 28], [30, 25.5], [44, 30], [50, 26.5], [26, 31]]) line(x, y, x + 4, y, 1.6, 0.6);
    }, 2.4);
    xf();
    // ちぎれて戻る小雲
    const o = 0.5 - 0.5 * Math.cos(ph);
    const small = (x, y, s) => part(() => {
      ball(x - s * 0.8, y + 1, s, s * 0.8, 0.45, 1.25);
      ball(x + s * 0.9, y + 1, s * 0.9, s * 0.7, 0.45, 1.25);
      ball(x, y - 1, s * 1.1, s, 0.55, 1.3);
    }, 2);
    small(17 - o * 6, 55 + o * 5 + Math.sin(ph * 2), 3.6);
    small(55 + o * 5, 54 + o * 3 - Math.sin(ph * 2), 4.2);
    small(54 + o * 4, 17 - o * 4, 3);
    // きらめき
    if (f % 24 < 12) spark(17, 16 + bob, f % 24 < 4 || f % 24 > 8 ? 3 : 7);
    else spark(36, 64, f % 24 < 16 || f % 24 > 20 ? 3 : 5);
  }

  return function(frame = 0) {
    wipe(base);
    cur = base; depth = 0; CL = null;
    xf();
    scene(((frame % N) + N) % N);
    const p = base.p;
    for (let i = 0; i < p.length; i++) {
      const v = p[i];
      out[i] = v === 2 ? WHITE : v === 1 ? BLACK : p[i - 1] === 2 || p[i + 1] === 2 || p[i - S] === 2 || p[i + S] === 2 ? BLACK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloud_platform_mono;
},
function(){
const stepping_stones_mono = (() => {
  // 飛び石の小川　1bit 12fps 48コマ
  const N = 48, K = 2.17, CXD = 36, CYD = 36;
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const PI = Math.PI, TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mk = () => ({ p: new Uint8Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [], discs = {};
  let cur = base, depth = 0, CL = null;
  let CA = 1, SA = 0, PX = 0, PY = 0, TX = 0, TY = 0;

  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.p.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  function set(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur.p[y * S + x] = v;
    if (x < cur.x0) cur.x0 = x;
    if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  // tone: 0 = black, 1 = white, between = ordered dither
  const ink = (v, x, y) => (v > (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? 2 : 1);
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); PX = ox || 0; PY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // design point -> device pixel
  function scr(u, v) {
    const dx = u - PX, dy = v - PY;
    return [(PX + TX + dx * CA - dy * SA - CXD) * K + S / 2 - 0.5, (PY + TY + dx * SA + dy * CA - CYD) * K + S / 2 - 0.5];
  }
  function shape(x0, y0, x1, y1, fill, test) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const [X, Y] = scr(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(f));
    const fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5 - S / 2) / K + CYD;
      for (let x = xa; x <= xb; x++) {
        const u = (x + 0.5 - S / 2) / K + CXD;
        const dx = u - PX - TX, dy = v - PY - TY;
        const lx = PX + dx * CA + dy * SA, ly = PY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        if (test && !test(lx, ly)) continue;
        if (CL && !CL(u, v)) continue;
        const t = fn ? fill(lx, ly, x, y) : fill;
        if (t === null) continue;
        set(x, y, ink(t, x, y));
      }
    }
  }
  function rect(x, y, w, h, fill) { shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, fill); }
  function rr(x, y, w, h, r, fill) {
    shape(x, y, x + w, y + h, fill, (lx, ly) => {
      const dx = lx - clamp(lx, x + r, x + w - r), dy = ly - clamp(ly, y + r, y + h - r);
      return dx * dx + dy * dy <= r * r;
    });
  }
  function ell(cx, cy, rx, ry, fill) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, fill, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      return nx * nx + ny * ny <= 1;
    });
  }
  // shaded ellipsoid, light from upper left
  function ball(cx, cy, rx, ry, lo, hi) {
    ell(cx, cy, rx, ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((l + 0.35) / 1.25, 0, 1);
    });
  }
  function cyl(x, y, w, h, lo, hi) {
    const c = [0.45, 0.8, 1, 0.7, 0.45, 0.2, 0];
    rect(x, y, w, h, (lx) => {
      const p = clamp((lx - x + 0.5) / w * 6, 0, 5.999), i = p | 0;
      return lo + (hi - lo) * (c[i] + (c[i + 1] - c[i]) * (p - i));
    });
  }
  function inPoly(q, x, y) {
    let inside = false;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      const xi = q[i][0], yi = q[i][1], xj = q[j][0], yj = q[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(q, fill) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const p of q) { a = Math.min(a, p[0]); e = Math.max(e, p[0]); b = Math.min(b, p[1]); f = Math.max(f, p[1]); }
    shape(a, b, e, f, fill, (lx, ly) => inPoly(q, lx, ly));
  }
  function seg(x0, y0, x1, y1, r0, r1, fill) {
    const R = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, fill, (lx, ly) => {
      const t = clamp(((lx - x0) * ux + (ly - y0) * uy) / L, 0, 1);
      const qx = x0 + t * ux - lx, qy = y0 + t * uy - ly, r = r0 + (r1 - r0) * t;
      return qx * qx + qy * qy <= r * r;
    });
  }
  // stroke with width in device pixels
  function line(x0, y0, x1, y1, w, t) {
    const [ax, ay] = scr(x0, y0), [bx, by] = scr(x1, y1);
    const ux = bx - ax, uy = by - ay, L = ux * ux + uy * uy || 1, r = w / 2;
    for (let y = Math.floor(Math.min(ay, by) - r); y <= Math.ceil(Math.max(ay, by) + r); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - r); x <= Math.ceil(Math.max(ax, bx) + r); x++) {
        const k = clamp(((x - ax) * ux + (y - ay) * uy) / L, 0, 1);
        const qx = ax + k * ux - x, qy = ay + k * uy - y;
        if (qx * qx + qy * qy > r * r + 0.05) continue;
        if (CL && !CL((x + 0.5 - S / 2) / K + CXD, (y + 0.5 - S / 2) / K + CYD)) continue;
        set(x, y, ink(t, x, y));
      }
    }
  }
  function path(pts, w, t) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, t);
  }
  function arc(cx, cy, rx, ry, a0, a1, w, t) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, w, t);
  }
  // round dot, radius in device pixels
  function dot(u, v, r, t) { line(u, v, u, v, r * 2, t); }
  function disc(r) {
    if (!discs[r]) {
      const o = [], n = Math.ceil(r);
      for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (x * x + y * y <= r * r + 0.3) o.push([x, y]);
      discs[r] = o;
    }
    return discs[r];
  }
  // draw on a separate layer, then composite with a black outline of ow pixels
  function part(draw, ow) {
    const width = ow === undefined ? 2 : ow;
    const prev = cur, L = pool[depth] || (pool[depth] = mk());
    depth++; cur = L; draw(); cur = prev; depth--;
    if (L.x1 < 0) return;
    const p = L.p;
    if (width > 0) {
      const o = disc(width);
      for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (!p[i] || (p[i - 1] && p[i + 1] && p[i - S] && p[i + S])) continue;
        for (let k = 0; k < o.length; k++) {
          const X = x + o[k][0], Y = y + o[k][1];
          if (!p[Y * S + X]) set(X, Y, 1);
        }
      }
    }
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const v = p[y * S + x];
      if (v) set(x, y, v);
    }
    wipe(L);
  }
  // white four-point glint with black halo, arm length in device pixels
  function spark(u, v, r) {
    if (r < 1) return;
    const [X, Y] = scr(u, v), x = Math.round(X), y = Math.round(Y);
    part(() => {
      for (let i = -r; i <= r; i++) { set(x + i, y, 2); set(x, y + i, 2); }
      const c = Math.max(1, Math.floor(r / 3));
      for (let j = -c; j <= c; j++) for (let i = -c; i <= c; i++) if (Math.abs(i) + Math.abs(j) <= c) set(x + i, y + j, 2);
    }, 1.6);
  }

  function scene(f) {
    const T = f / N, ph = T * TAU;
    // 岸と水
    part(() => ell(36, 38, 30, 27, 0.25), 2.4);
    part(() => ell(36, 37, 29, 25, (x, y) => (((x * 1.3 | 0) + (y * 1.7 | 0)) % 7 === 0 ? 0.2 : 0.55)), 1.4);
    part(() => {
      ell(36, 38, 25.5, 22, 0.12);
      ell(36, 39, 24.5, 20, 0.3);
      ell(34, 40, 20, 15, 0.42);
    }, 2.2);
    // 流れ
    for (let k = 0; k < 16; k++) {
      const u = (T + k * 0.29) % 1;
      const y = 21 + (k * 11) % 35;
      const x = 12 + u * 46;
      const nx = (x + 2 - 36) / 24, ny = (y - 38) / 19;
      if (nx * nx + ny * ny < 0.92) {
        const yy = y + Math.sin(u * 9 + k);
        path([[x, yy], [x + 1.2, yy - 0.9], [x + 2.6, yy - 0.9], [x + 4, yy]], 1.4, 1);
      }
    }
    const stones = [[20, 51, 9, 6], [32, 41, 8.5, 5.5], [43, 33, 8, 5], [52, 24, 7.5, 4.8]];
    // 波紋
    stones.forEach(([x, y, rx, ry], k) => {
      const u = (T * 2 + k * 0.27) % 1;
      const gr = 1.4 + u * 3.4;
      if (u < 0.5) arc(x, y + 2, rx + gr, ry + gr * 0.6, 0, TAU, 2, 1);
      else for (let j = 0; j < 8; j++) arc(x, y + 2, rx + gr, ry + gr * 0.6, j * TAU / 8, j * TAU / 8 + 0.4, 1.4, 1);
    });
    stones.forEach(([x, y, rx, ry], k) => {
      part(() => {
        ell(x, y + 3, rx, ry, 0.18);
        part(() => ball(x, y, rx, ry, 0.5, 1.15), 1.4);
        line(x - 4, y - 2, x - 1.5, y - 2.8, 1.8, 1);
        for (const [a, b] of [[2, 1], [3.6, -0.4], [0, 2.4]]) dot(x + a, y + b, 1, 0);
      }, 2.2);
      if (k % 2 === 0) part(() => {
        ell(x + rx * 0.45, y + ry * 0.38, 3.4, 2.1, 0.25);
        for (const [a, b] of [[-1.6, -0.4], [0, -1], [1.4, 0.2], [-0.2, 0.6]]) dot(x + rx * 0.45 + a, y + ry * 0.38 + b, 0.9, 1);
      }, 1.2);
    });
    // 草と花
    for (const [x, y] of [[14, 27], [22, 19], [58, 50], [49, 58], [11, 41]]) {
      part(() => {
        for (let k = -2; k <= 2; k++) seg(x + k, y, x + k * 2.6 + Math.sin(ph + x) * 1.2, y - 9 + Math.abs(k) * 2.5, 1.2, 0.5, k < 1 ? 0.95 : 0.6);
        ell(x, y, 4.5, 2.5, 0.45);
      }, 1.8);
    }
    for (const [x, y] of [[16, 22], [55, 55], [44, 61]]) {
      part(() => {
        for (const [a, b] of [[-1.2, 0], [1.2, 0], [0, -1.2], [0, 1.2]]) dot(x + a, y + b, 1.8, 1);
        dot(x, y, 0.9, 0);
      }, 1.4);
    }
  }

  return function(frame = 0) {
    wipe(base);
    cur = base; depth = 0; CL = null;
    xf();
    scene(((frame % N) + N) % N);
    const p = base.p;
    for (let i = 0; i < p.length; i++) {
      const v = p[i];
      out[i] = v === 2 ? WHITE : v === 1 ? BLACK : p[i - 1] === 2 || p[i + 1] === 2 || p[i - S] === 2 || p[i + S] === 2 ? BLACK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stepping_stones_mono;
},
function(){
const tea_field_rows_mono = (() => {
  // 茶畑の畝　1bit 12fps 48コマ
  const N = 48, K = 2.17, CXD = 36, CYD = 36;
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const PI = Math.PI, TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mk = () => ({ p: new Uint8Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [], discs = {};
  let cur = base, depth = 0, CL = null;
  let CA = 1, SA = 0, PX = 0, PY = 0, TX = 0, TY = 0;

  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.p.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  function set(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur.p[y * S + x] = v;
    if (x < cur.x0) cur.x0 = x;
    if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  // tone: 0 = black, 1 = white, between = ordered dither
  const ink = (v, x, y) => (v > (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? 2 : 1);
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); PX = ox || 0; PY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // design point -> device pixel
  function scr(u, v) {
    const dx = u - PX, dy = v - PY;
    return [(PX + TX + dx * CA - dy * SA - CXD) * K + S / 2 - 0.5, (PY + TY + dx * SA + dy * CA - CYD) * K + S / 2 - 0.5];
  }
  function shape(x0, y0, x1, y1, fill, test) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const [X, Y] = scr(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(f));
    const fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5 - S / 2) / K + CYD;
      for (let x = xa; x <= xb; x++) {
        const u = (x + 0.5 - S / 2) / K + CXD;
        const dx = u - PX - TX, dy = v - PY - TY;
        const lx = PX + dx * CA + dy * SA, ly = PY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        if (test && !test(lx, ly)) continue;
        if (CL && !CL(u, v)) continue;
        const t = fn ? fill(lx, ly, x, y) : fill;
        if (t === null) continue;
        set(x, y, ink(t, x, y));
      }
    }
  }
  function rect(x, y, w, h, fill) { shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, fill); }
  function rr(x, y, w, h, r, fill) {
    shape(x, y, x + w, y + h, fill, (lx, ly) => {
      const dx = lx - clamp(lx, x + r, x + w - r), dy = ly - clamp(ly, y + r, y + h - r);
      return dx * dx + dy * dy <= r * r;
    });
  }
  function ell(cx, cy, rx, ry, fill) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, fill, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      return nx * nx + ny * ny <= 1;
    });
  }
  // shaded ellipsoid, light from upper left
  function ball(cx, cy, rx, ry, lo, hi) {
    ell(cx, cy, rx, ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((l + 0.35) / 1.25, 0, 1);
    });
  }
  function cyl(x, y, w, h, lo, hi) {
    const c = [0.45, 0.8, 1, 0.7, 0.45, 0.2, 0];
    rect(x, y, w, h, (lx) => {
      const p = clamp((lx - x + 0.5) / w * 6, 0, 5.999), i = p | 0;
      return lo + (hi - lo) * (c[i] + (c[i + 1] - c[i]) * (p - i));
    });
  }
  function inPoly(q, x, y) {
    let inside = false;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      const xi = q[i][0], yi = q[i][1], xj = q[j][0], yj = q[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(q, fill) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const p of q) { a = Math.min(a, p[0]); e = Math.max(e, p[0]); b = Math.min(b, p[1]); f = Math.max(f, p[1]); }
    shape(a, b, e, f, fill, (lx, ly) => inPoly(q, lx, ly));
  }
  function seg(x0, y0, x1, y1, r0, r1, fill) {
    const R = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, fill, (lx, ly) => {
      const t = clamp(((lx - x0) * ux + (ly - y0) * uy) / L, 0, 1);
      const qx = x0 + t * ux - lx, qy = y0 + t * uy - ly, r = r0 + (r1 - r0) * t;
      return qx * qx + qy * qy <= r * r;
    });
  }
  // stroke with width in device pixels
  function line(x0, y0, x1, y1, w, t) {
    const [ax, ay] = scr(x0, y0), [bx, by] = scr(x1, y1);
    const ux = bx - ax, uy = by - ay, L = ux * ux + uy * uy || 1, r = w / 2;
    for (let y = Math.floor(Math.min(ay, by) - r); y <= Math.ceil(Math.max(ay, by) + r); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - r); x <= Math.ceil(Math.max(ax, bx) + r); x++) {
        const k = clamp(((x - ax) * ux + (y - ay) * uy) / L, 0, 1);
        const qx = ax + k * ux - x, qy = ay + k * uy - y;
        if (qx * qx + qy * qy > r * r + 0.05) continue;
        if (CL && !CL((x + 0.5 - S / 2) / K + CXD, (y + 0.5 - S / 2) / K + CYD)) continue;
        set(x, y, ink(t, x, y));
      }
    }
  }
  function path(pts, w, t) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, t);
  }
  function arc(cx, cy, rx, ry, a0, a1, w, t) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, w, t);
  }
  // round dot, radius in device pixels
  function dot(u, v, r, t) { line(u, v, u, v, r * 2, t); }
  function disc(r) {
    if (!discs[r]) {
      const o = [], n = Math.ceil(r);
      for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (x * x + y * y <= r * r + 0.3) o.push([x, y]);
      discs[r] = o;
    }
    return discs[r];
  }
  // draw on a separate layer, then composite with a black outline of ow pixels
  function part(draw, ow) {
    const width = ow === undefined ? 2 : ow;
    const prev = cur, L = pool[depth] || (pool[depth] = mk());
    depth++; cur = L; draw(); cur = prev; depth--;
    if (L.x1 < 0) return;
    const p = L.p;
    if (width > 0) {
      const o = disc(width);
      for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (!p[i] || (p[i - 1] && p[i + 1] && p[i - S] && p[i + S])) continue;
        for (let k = 0; k < o.length; k++) {
          const X = x + o[k][0], Y = y + o[k][1];
          if (!p[Y * S + X]) set(X, Y, 1);
        }
      }
    }
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const v = p[y * S + x];
      if (v) set(x, y, v);
    }
    wipe(L);
  }
  // white four-point glint with black halo, arm length in device pixels
  function spark(u, v, r) {
    if (r < 1) return;
    const [X, Y] = scr(u, v), x = Math.round(X), y = Math.round(Y);
    part(() => {
      for (let i = -r; i <= r; i++) { set(x + i, y, 2); set(x, y + i, 2); }
      const c = Math.max(1, Math.floor(r / 3));
      for (let j = -c; j <= c; j++) for (let i = -c; i <= c; i++) if (Math.abs(i) + Math.abs(j) <= c) set(x + i, y + j, 2);
    }, 1.6);
  }

  let soil = null;
  const rowCache = [];
  function scene(f) {
    const T = f / N;
    // 動かない土地は一度だけ描いて使い回す
    if (soil) {
      base.p.set(soil.p);
      base.x0 = soil.x0; base.y0 = soil.y0; base.x1 = soil.x1; base.y1 = soil.y1;
    } else {
      // 土地の断面
      part(() => {
        poly([[5, 24], [36, 13], [67, 24], [67, 54], [36, 66], [5, 54]], 0.45);
        poly([[5, 49], [36, 61], [36, 66], [5, 54]], 0.45);
        poly([[36, 61], [67, 49], [67, 54], [36, 66]], 0.18);
        for (const [x, y] of [[10, 53], [17, 55], [25, 60], [31, 61], [45, 60], [53, 58], [62, 53]]) dot(x, y, 1.4, 0);
        line(5, 49.5, 36, 61.5, 1.4, 0); line(36, 61.5, 67, 49.5, 1.4, 0); line(36, 61, 36, 66, 1.4, 0);
      }, 2.4);
      part(() => poly([[5, 22], [36, 11], [67, 22], [67, 49], [36, 61], [5, 49]], (x, y) => (((x | 0) * 3 + (y | 0) * 5) % 13 === 0 ? 0.6 : 0.93)), 2);
      soil = { p: base.p.slice(), x0: base.x0, y0: base.y0, x1: base.x1, y1: base.y1 };
    }
    // 畝
    const wave = T * 90 - 15;
    for (let row = 0; row < 5; row++) {
      const by = 19 + row * 8.6;
      const x0 = row === 0 ? 17 : 10, x1 = row === 0 ? 55 : 62;
      const yAt = (x) => by - 2.2 * Math.sin((x - 8) / 56 * PI) + (x - 36) * 0.06;
      const lit = (x) => { const d = Math.abs(x + row * 7 - wave); return d < 3.5 ? 0.42 : d < 7 ? 0.2 : 0; };
      if (!rowCache[row]) {
        const top = (x) => yAt(x) - 3 - 1.9 * Math.abs(Math.sin((x - x0) * PI / 5)) + (x < x0 ? (x0 - x) * 0.7 : x > x1 ? (x - x1) * 0.7 : 0);
        const list = [];
        shape(x0 - 4.6, by - 10, x1 + 4.6, by + 8, (x, y, X, Y) => {
          const d = y - top(x);
          const n = (((x * 1.4 | 0) * 7 + (y * 1.8 | 0) * 13 + row * 5) % 11 + 11) % 11;
          let t = d < 1.6 ? 0.66 : d < 3.6 ? 0.42 : 0.14;
          if (n < 2) t += 0.24; else if (n > 8) t -= 0.2;
          list.push(X, Y, t, x);
          return null;
        }, (x, y) => y >= top(x) && y <= yAt(x) + 2.1);
        rowCache[row] = list;
      }
      part(() => {
        const c = rowCache[row];
        for (let i = 0; i < c.length; i += 4) set(c[i], c[i + 1], ink(c[i + 2] + lit(c[i + 3]), c[i], c[i + 1]));
        for (let x = x0 + 2.5; x <= x1; x += 5) arc(x, yAt(x) - 1.6, 2.2, 2.2, PI * 1.1, PI * 1.75, 1.3, lit(x) > 0.3 ? 1 : 0.85);
      }, 2);
    }
    // 風に舞う葉
    for (let k = 0; k < 4; k++) {
      const u = (T + k * 0.25) % 1;
      const x = 9 + u * 52, y = 9 + k * 3 + Math.sin(u * 12 + k) * 2;
      part(() => { seg(x, y, x + 2.6, y - 1.2, 1, 0.4, 0.75); dot(x + 0.6, y - 0.3, 1.2, 1); }, 1.4);
    }
  }

  return function(frame = 0) {
    wipe(base);
    cur = base; depth = 0; CL = null;
    xf();
    scene(((frame % N) + N) % N);
    const p = base.p;
    for (let i = 0; i < p.length; i++) {
      const v = p[i];
      out[i] = v === 2 ? WHITE : v === 1 ? BLACK : p[i - 1] === 2 || p[i + 1] === 2 || p[i - S] === 2 || p[i + S] === 2 ? BLACK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tea_field_rows_mono;
},
function(){
const tanzaku_paper_mono = (() => {
  // 短冊と色紙　1bit 12fps 48コマ
  const N = 48, K = 2.15, CXD = 36, CYD = 36;
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const PI = Math.PI, TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mk = () => ({ p: new Uint8Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [], discs = {};
  let cur = base, depth = 0, CL = null;
  let CA = 1, SA = 0, PX = 0, PY = 0, TX = 0, TY = 0;

  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.p.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  function set(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur.p[y * S + x] = v;
    if (x < cur.x0) cur.x0 = x;
    if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  // tone: 0 = black, 1 = white, between = ordered dither
  const ink = (v, x, y) => (v > (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? 2 : 1);
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); PX = ox || 0; PY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // design point -> device pixel
  function scr(u, v) {
    const dx = u - PX, dy = v - PY;
    return [(PX + TX + dx * CA - dy * SA - CXD) * K + S / 2 - 0.5, (PY + TY + dx * SA + dy * CA - CYD) * K + S / 2 - 0.5];
  }
  function shape(x0, y0, x1, y1, fill, test) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const [X, Y] = scr(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(f));
    const fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5 - S / 2) / K + CYD;
      for (let x = xa; x <= xb; x++) {
        const u = (x + 0.5 - S / 2) / K + CXD;
        const dx = u - PX - TX, dy = v - PY - TY;
        const lx = PX + dx * CA + dy * SA, ly = PY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        if (test && !test(lx, ly)) continue;
        if (CL && !CL(u, v)) continue;
        const t = fn ? fill(lx, ly, x, y) : fill;
        if (t === null) continue;
        set(x, y, ink(t, x, y));
      }
    }
  }
  function rect(x, y, w, h, fill) { shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, fill); }
  function rr(x, y, w, h, r, fill) {
    shape(x, y, x + w, y + h, fill, (lx, ly) => {
      const dx = lx - clamp(lx, x + r, x + w - r), dy = ly - clamp(ly, y + r, y + h - r);
      return dx * dx + dy * dy <= r * r;
    });
  }
  function ell(cx, cy, rx, ry, fill) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, fill, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      return nx * nx + ny * ny <= 1;
    });
  }
  // shaded ellipsoid, light from upper left
  function ball(cx, cy, rx, ry, lo, hi) {
    ell(cx, cy, rx, ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((l + 0.35) / 1.25, 0, 1);
    });
  }
  function cyl(x, y, w, h, lo, hi) {
    const c = [0.45, 0.8, 1, 0.7, 0.45, 0.2, 0];
    rect(x, y, w, h, (lx) => {
      const p = clamp((lx - x + 0.5) / w * 6, 0, 5.999), i = p | 0;
      return lo + (hi - lo) * (c[i] + (c[i + 1] - c[i]) * (p - i));
    });
  }
  function inPoly(q, x, y) {
    let inside = false;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      const xi = q[i][0], yi = q[i][1], xj = q[j][0], yj = q[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(q, fill) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const p of q) { a = Math.min(a, p[0]); e = Math.max(e, p[0]); b = Math.min(b, p[1]); f = Math.max(f, p[1]); }
    shape(a, b, e, f, fill, (lx, ly) => inPoly(q, lx, ly));
  }
  function seg(x0, y0, x1, y1, r0, r1, fill) {
    const R = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, fill, (lx, ly) => {
      const t = clamp(((lx - x0) * ux + (ly - y0) * uy) / L, 0, 1);
      const qx = x0 + t * ux - lx, qy = y0 + t * uy - ly, r = r0 + (r1 - r0) * t;
      return qx * qx + qy * qy <= r * r;
    });
  }
  // stroke with width in device pixels
  function line(x0, y0, x1, y1, w, t) {
    const [ax, ay] = scr(x0, y0), [bx, by] = scr(x1, y1);
    const ux = bx - ax, uy = by - ay, L = ux * ux + uy * uy || 1, r = w / 2;
    for (let y = Math.floor(Math.min(ay, by) - r); y <= Math.ceil(Math.max(ay, by) + r); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - r); x <= Math.ceil(Math.max(ax, bx) + r); x++) {
        const k = clamp(((x - ax) * ux + (y - ay) * uy) / L, 0, 1);
        const qx = ax + k * ux - x, qy = ay + k * uy - y;
        if (qx * qx + qy * qy > r * r + 0.05) continue;
        if (CL && !CL((x + 0.5 - S / 2) / K + CXD, (y + 0.5 - S / 2) / K + CYD)) continue;
        set(x, y, ink(t, x, y));
      }
    }
  }
  function path(pts, w, t) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, t);
  }
  function arc(cx, cy, rx, ry, a0, a1, w, t) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, w, t);
  }
  // round dot, radius in device pixels
  function dot(u, v, r, t) { line(u, v, u, v, r * 2, t); }
  function disc(r) {
    if (!discs[r]) {
      const o = [], n = Math.ceil(r);
      for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (x * x + y * y <= r * r + 0.3) o.push([x, y]);
      discs[r] = o;
    }
    return discs[r];
  }
  // draw on a separate layer, then composite with a black outline of ow pixels
  function part(draw, ow) {
    const width = ow === undefined ? 2 : ow;
    const prev = cur, L = pool[depth] || (pool[depth] = mk());
    depth++; cur = L; draw(); cur = prev; depth--;
    if (L.x1 < 0) return;
    const p = L.p;
    if (width > 0) {
      const o = disc(width);
      for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (!p[i] || (p[i - 1] && p[i + 1] && p[i - S] && p[i + S])) continue;
        for (let k = 0; k < o.length; k++) {
          const X = x + o[k][0], Y = y + o[k][1];
          if (!p[Y * S + X]) set(X, Y, 1);
        }
      }
    }
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const v = p[y * S + x];
      if (v) set(x, y, v);
    }
    wipe(L);
  }
  // white four-point glint with black halo, arm length in device pixels
  function spark(u, v, r) {
    if (r < 1) return;
    const [X, Y] = scr(u, v), x = Math.round(X), y = Math.round(Y);
    part(() => {
      for (let i = -r; i <= r; i++) { set(x + i, y, 2); set(x, y + i, 2); }
      const c = Math.max(1, Math.floor(r / 3));
      for (let j = -c; j <= c; j++) for (let i = -c; i <= c; i++) if (Math.abs(i) + Math.abs(j) <= c) set(x + i, y + j, 2);
    }, 1.6);
  }

  function scene(f) {
    const ph = f / N * TAU;
    // 色紙
    xf(-0.07, 25, 41, 0, 0);
    part(() => {
      rect(8, 23, 35, 38, (x, y) => (((x - 8 + y - 23) % 7 + 7) % 7 < 3 ? 0.8 : 0.45));
      line(8, 23, 42, 23, 1.6, 1); line(8, 23, 8, 60, 1.6, 1);
    }, 2.6);
    part(() => {
      rect(11, 26, 29, 32, 1);
      // もみじと流水
      const leaf = (cx, cy, r, tone) => {
        part(() => {
          for (const [deg, len] of [[-90, 1.15], [-42, 1], [-138, 1], [8, 0.82], [172, 0.82], [58, 0.5], [122, 0.5]]) {
            const a = deg * PI / 180;
            seg(cx, cy, cx + Math.cos(a) * r * len, cy + Math.sin(a) * r * len, 1.9 * Math.min(1, len), 0.2, tone);
          }
          ell(cx, cy, r * 0.34, r * 0.34, tone);
        }, 1.2);
        line(cx, cy, cx, cy + r * 0.8, 1.2, 0);
        dot(cx, cy, 1, 1);
      };
      line(17, 29, 27, 33.5, 1.6, 0);
      leaf(29, 36, 7.8, 0.3);
      leaf(19, 43, 5.8, 0.6);
      for (const [by, p] of [[50, 0], [54, 1.5]]) {
        const pts = [];
        for (let x = 12; x <= 39; x++) pts.push([x, by + 2 * Math.sin(x * 0.4 + p)]);
        path(pts, 1.6, 0);
      }
    }, 2);
    // 金縁の光
    const g0 = (f % 48) * 2 - 10;
    shape(8, 23, 42, 60, 1, (x, y) => {
      const d = x - 8 + y - 23 - g0;
      return (x < 10.5 || x > 39.5 || y < 25.5 || y > 57.5) && d >= 0 && d < 6;
    });
    xf();
    // 短冊
    const slip = (ax, len, ang, turn, light) => {
      xf(ang, ax, 8, 0, 0);
      part(() => line(ax, 8, ax, 16, 1.4, 1), 1.2);
      const w = Math.max(2, Math.abs(Math.cos(turn)) * 6);
      const back = Math.cos(turn) < 0;
      part(() => {
        rect(ax - w, 16, w * 2 + 1, len, (x) => {
          if (back) return x < ax ? light - 0.22 : light - 0.38;
          if (x < ax - w * 0.5) return 1;
          if (x > ax + w * 0.55) return light - 0.3;
          return light;
        });
        if (!back && w > 3) {
          for (let j = 0; j < 4; j++) {
            const y = 24 + j * 8, x = ax + (j % 2 ? 1.5 : -1.5) * Math.cos(turn);
            for (let k = 0; k < 5; k++) dot(x + Math.cos(k * TAU / 5 - 1.57) * 1.3, y + Math.sin(k * TAU / 5 - 1.57) * 1.3, 1.6, light > 0.7 ? 0.2 : 1);
            dot(x, y, 0.9, light > 0.7 ? 1 : 0);
          }
          line(ax - w, 16 + len - 4.6, ax + w + 0.6, 16 + len - 4.6, 1.4, 0);
          line(ax - w, 16 + len - 2.8, ax + w + 0.6, 16 + len - 2.8, 1.4, 0);
        }
        rect(ax - w, 16, w * 2 + 1, 2.4, 0.2);
      }, 2.2);
      dot(ax, 17, 1.4, 1);
      part(() => ball(ax, 8, 1.9, 1.9, 0.4, 1.1), 1.4);
      xf();
    };
    slip(46, 39, 0.09 * Math.sin(ph), ph, 0.88);
    slip(59, 43, 0.07 * Math.sin(ph + 1.7) - 0.02, ph + 2.2, 0.74);
    if (f % 24 > 14) spark(10, 17, f % 24 > 17 && f % 24 < 21 ? 7 : 3);
  }

  return function(frame = 0) {
    wipe(base);
    cur = base; depth = 0; CL = null;
    xf();
    scene(((frame % N) + N) % N);
    const p = base.p;
    for (let i = 0; i < p.length; i++) {
      const v = p[i];
      out[i] = v === 2 ? WHITE : v === 1 ? BLACK : p[i - 1] === 2 || p[i + 1] === 2 || p[i - S] === 2 || p[i + S] === 2 ? BLACK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tanzaku_paper_mono;
},
function(){
const date_stamp_rotary_mono = (() => {
  // 回転日付印　1bit 12fps 48コマ
  const N = 48, K = 2.17, CXD = 36, CYD = 36;
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const PI = Math.PI, TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mk = () => ({ p: new Uint8Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [], discs = {};
  let cur = base, depth = 0, CL = null;
  let CA = 1, SA = 0, PX = 0, PY = 0, TX = 0, TY = 0;

  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.p.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  function set(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur.p[y * S + x] = v;
    if (x < cur.x0) cur.x0 = x;
    if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  // tone: 0 = black, 1 = white, between = ordered dither
  const ink = (v, x, y) => (v > (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? 2 : 1);
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); PX = ox || 0; PY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // design point -> device pixel
  function scr(u, v) {
    const dx = u - PX, dy = v - PY;
    return [(PX + TX + dx * CA - dy * SA - CXD) * K + S / 2 - 0.5, (PY + TY + dx * SA + dy * CA - CYD) * K + S / 2 - 0.5];
  }
  function shape(x0, y0, x1, y1, fill, test) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const [X, Y] = scr(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(f));
    const fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5 - S / 2) / K + CYD;
      for (let x = xa; x <= xb; x++) {
        const u = (x + 0.5 - S / 2) / K + CXD;
        const dx = u - PX - TX, dy = v - PY - TY;
        const lx = PX + dx * CA + dy * SA, ly = PY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        if (test && !test(lx, ly)) continue;
        if (CL && !CL(u, v)) continue;
        const t = fn ? fill(lx, ly, x, y) : fill;
        if (t === null) continue;
        set(x, y, ink(t, x, y));
      }
    }
  }
  function rect(x, y, w, h, fill) { shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, fill); }
  function rr(x, y, w, h, r, fill) {
    shape(x, y, x + w, y + h, fill, (lx, ly) => {
      const dx = lx - clamp(lx, x + r, x + w - r), dy = ly - clamp(ly, y + r, y + h - r);
      return dx * dx + dy * dy <= r * r;
    });
  }
  function ell(cx, cy, rx, ry, fill) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, fill, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      return nx * nx + ny * ny <= 1;
    });
  }
  // shaded ellipsoid, light from upper left
  function ball(cx, cy, rx, ry, lo, hi) {
    ell(cx, cy, rx, ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((l + 0.35) / 1.25, 0, 1);
    });
  }
  function cyl(x, y, w, h, lo, hi) {
    const c = [0.45, 0.8, 1, 0.7, 0.45, 0.2, 0];
    rect(x, y, w, h, (lx) => {
      const p = clamp((lx - x + 0.5) / w * 6, 0, 5.999), i = p | 0;
      return lo + (hi - lo) * (c[i] + (c[i + 1] - c[i]) * (p - i));
    });
  }
  function inPoly(q, x, y) {
    let inside = false;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      const xi = q[i][0], yi = q[i][1], xj = q[j][0], yj = q[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(q, fill) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const p of q) { a = Math.min(a, p[0]); e = Math.max(e, p[0]); b = Math.min(b, p[1]); f = Math.max(f, p[1]); }
    shape(a, b, e, f, fill, (lx, ly) => inPoly(q, lx, ly));
  }
  function seg(x0, y0, x1, y1, r0, r1, fill) {
    const R = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, fill, (lx, ly) => {
      const t = clamp(((lx - x0) * ux + (ly - y0) * uy) / L, 0, 1);
      const qx = x0 + t * ux - lx, qy = y0 + t * uy - ly, r = r0 + (r1 - r0) * t;
      return qx * qx + qy * qy <= r * r;
    });
  }
  // stroke with width in device pixels
  function line(x0, y0, x1, y1, w, t) {
    const [ax, ay] = scr(x0, y0), [bx, by] = scr(x1, y1);
    const ux = bx - ax, uy = by - ay, L = ux * ux + uy * uy || 1, r = w / 2;
    for (let y = Math.floor(Math.min(ay, by) - r); y <= Math.ceil(Math.max(ay, by) + r); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - r); x <= Math.ceil(Math.max(ax, bx) + r); x++) {
        const k = clamp(((x - ax) * ux + (y - ay) * uy) / L, 0, 1);
        const qx = ax + k * ux - x, qy = ay + k * uy - y;
        if (qx * qx + qy * qy > r * r + 0.05) continue;
        if (CL && !CL((x + 0.5 - S / 2) / K + CXD, (y + 0.5 - S / 2) / K + CYD)) continue;
        set(x, y, ink(t, x, y));
      }
    }
  }
  function path(pts, w, t) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, t);
  }
  function arc(cx, cy, rx, ry, a0, a1, w, t) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, w, t);
  }
  // round dot, radius in device pixels
  function dot(u, v, r, t) { line(u, v, u, v, r * 2, t); }
  function disc(r) {
    if (!discs[r]) {
      const o = [], n = Math.ceil(r);
      for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (x * x + y * y <= r * r + 0.3) o.push([x, y]);
      discs[r] = o;
    }
    return discs[r];
  }
  // draw on a separate layer, then composite with a black outline of ow pixels
  function part(draw, ow) {
    const width = ow === undefined ? 2 : ow;
    const prev = cur, L = pool[depth] || (pool[depth] = mk());
    depth++; cur = L; draw(); cur = prev; depth--;
    if (L.x1 < 0) return;
    const p = L.p;
    if (width > 0) {
      const o = disc(width);
      for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (!p[i] || (p[i - 1] && p[i + 1] && p[i - S] && p[i + S])) continue;
        for (let k = 0; k < o.length; k++) {
          const X = x + o[k][0], Y = y + o[k][1];
          if (!p[Y * S + X]) set(X, Y, 1);
        }
      }
    }
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const v = p[y * S + x];
      if (v) set(x, y, v);
    }
    wipe(L);
  }
  // white four-point glint with black halo, arm length in device pixels
  function spark(u, v, r) {
    if (r < 1) return;
    const [X, Y] = scr(u, v), x = Math.round(X), y = Math.round(Y);
    part(() => {
      for (let i = -r; i <= r; i++) { set(x + i, y, 2); set(x, y + i, 2); }
      const c = Math.max(1, Math.floor(r / 3));
      for (let j = -c; j <= c; j++) for (let i = -c; i <= c; i++) if (Math.abs(i) + Math.abs(j) <= c) set(x + i, y + j, 2);
    }, 1.6);
  }

  function scene(f) {
    const t = (f / N + 0.62) % 1;
    const down = t < 0.25 ? 0 : t < 0.36 ? (t - 0.25) / 0.11 : t < 0.48 ? 1 : t < 0.62 ? 1 - (t - 0.48) / 0.14 : 0;
    const marked = t >= 0.36;
    const slide = t > 0.9 ? (t - 0.9) / 0.1 * 64 : 0;
    // 紙片（印の付いた紙は左へ抜け、次の紙が右から入る）
    CL = (x) => x >= 6 && x <= 66;
    const paper = (dx, mark) => part(() => {
      poly([[14 + dx, 52], [61 + dx, 52], [58 + dx, 65], [9 + dx, 65]], (x, y) => (y > 63.4 ? 0.7 : 1));
      for (let y = 56; y < 64; y += 3.6) line(14 + dx - (y - 52) * 0.3, y, 21 + dx - (y - 52) * 0.3, y, 1.4, 0.3);
      if (mark) {
        const cx = 36 + dx, cy = 59;
        arc(cx, cy, 11, 5.5, 0, TAU, 2.8, 0);
        line(cx - 9, cy - 1.8, cx + 9, cy - 1.8, 1.4, 0);
        line(cx - 9, cy + 1.8, cx + 9, cy + 1.8, 1.4, 0);
        for (const k of [-4.6, -2.4, 0, 2.4, 4.6]) dot(cx + k, cy, 1.3, 0);
        dot(cx, cy - 3.6, 1.3, 0); dot(cx, cy + 3.6, 1.3, 0);
      }
    }, 2);
    paper(-slide, marked);
    if (slide) paper(64 - slide, false);
    CL = null;
    // 印本体
    xf(0, 0, 0, 0, down * 14 - 2);
    part(() => {
      cyl(32, 17, 9, 9, 0.02, 0.6);
      ball(36.5, 13, 10.2, 7.2, -0.05, 0.6);
      arc(36.5, 13, 7, 4.6, PI * 1.05, PI * 1.45, 2, 1);
    }, 2.2);
    part(() => cyl(29, 24, 15, 4, 0.2, 1), 2);
    part(() => {
      rect(20, 27, 33, 4, (x, y) => (y < 28 ? 1 : y > 29.6 ? 0.4 : 0.75));
      cyl(20, 30, 5, 18, 0.25, 1);
      cyl(48, 30, 5, 18, 0.15, 0.85);
    }, 2.2);
    // 回転ゴム輪
    const turn = t > 0.62 && t < 0.86 ? Math.floor((t - 0.62) * 60) : 0;
    for (let k = 0; k < 4; k++) {
      const x = 25 + k * 6;
      part(() => {
        rect(x, 32, 5, 18, (lx, ly) => {
          const v = (((ly + turn * (k === 3 ? 1 : 0) + k * 2) % 4) + 4) % 4;
          if (v < 1) return 0;
          return ly < 34 || ly > 47 ? 0.15 : lx < x + 1.5 ? 0.6 : 0.3;
        });
        rect(x + 0.6, 38.5, 3.8, 5, 1);
        line(x + 2.2, 39.6, x + 2.2, 42, 1.4, 0);
        dot(x + 1.2 + (k % 3), 40, 0.8, 0);
      }, 1.6);
    }
    for (const x of [22, 51]) part(() => { ball(x, 40, 3, 3, 0.35, 1.15); dot(x, 40, 1.4, 0); }, 1.6);
    part(() => rect(23, 49, 27, 3, (x, y) => (y < 50 ? 0.6 : 0.2)), 1.8);
    xf();
    // 押した瞬間の衝撃
    if (t >= 0.36 && t < 0.46) {
      const u = (t - 0.36) * 60;
      for (const s of [-1, 1]) part(() => {
        line(36 + s * (21 + u * 0.6), 57, 36 + s * (24 + u * 0.6), 55, 2, 1);
        line(36 + s * (20 + u * 0.6), 50, 36 + s * (23 + u * 0.6), 46, 2, 1);
      }, 1.5);
    }
    if (t > 0.62 && t < 0.78) spark(54, 17, t < 0.66 || t > 0.74 ? 3 : 7);
  }

  return function(frame = 0) {
    wipe(base);
    cur = base; depth = 0; CL = null;
    xf();
    scene(((frame % N) + N) % N);
    const p = base.p;
    for (let i = 0; i < p.length; i++) {
      const v = p[i];
      out[i] = v === 2 ? WHITE : v === 1 ? BLACK : p[i - 1] === 2 || p[i + 1] === 2 || p[i - S] === 2 || p[i + S] === 2 ? BLACK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return date_stamp_rotary_mono;
},
function(){
const harpsichord_mono = (() => {
  // チェンバロ　1bit 12fps 48コマ
  const N = 48, K = 2.17, CXD = 36, CYD = 36;
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const PI = Math.PI, TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mk = () => ({ p: new Uint8Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const base = mk(), pool = [], discs = {};
  let cur = base, depth = 0, CL = null;
  let CA = 1, SA = 0, PX = 0, PY = 0, TX = 0, TY = 0;

  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.p.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  function set(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur.p[y * S + x] = v;
    if (x < cur.x0) cur.x0 = x;
    if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  // tone: 0 = black, 1 = white, between = ordered dither
  const ink = (v, x, y) => (v > (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? 2 : 1);
  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); PX = ox || 0; PY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  // design point -> device pixel
  function scr(u, v) {
    const dx = u - PX, dy = v - PY;
    return [(PX + TX + dx * CA - dy * SA - CXD) * K + S / 2 - 0.5, (PY + TY + dx * SA + dy * CA - CYD) * K + S / 2 - 0.5];
  }
  function shape(x0, y0, x1, y1, fill, test) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const [X, Y] = scr(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(f));
    const fn = typeof fill === "function";
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5 - S / 2) / K + CYD;
      for (let x = xa; x <= xb; x++) {
        const u = (x + 0.5 - S / 2) / K + CXD;
        const dx = u - PX - TX, dy = v - PY - TY;
        const lx = PX + dx * CA + dy * SA, ly = PY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        if (test && !test(lx, ly)) continue;
        if (CL && !CL(u, v)) continue;
        const t = fn ? fill(lx, ly, x, y) : fill;
        if (t === null) continue;
        set(x, y, ink(t, x, y));
      }
    }
  }
  function rect(x, y, w, h, fill) { shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, fill); }
  function rr(x, y, w, h, r, fill) {
    shape(x, y, x + w, y + h, fill, (lx, ly) => {
      const dx = lx - clamp(lx, x + r, x + w - r), dy = ly - clamp(ly, y + r, y + h - r);
      return dx * dx + dy * dy <= r * r;
    });
  }
  function ell(cx, cy, rx, ry, fill) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, fill, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      return nx * nx + ny * ny <= 1;
    });
  }
  // shaded ellipsoid, light from upper left
  function ball(cx, cy, rx, ry, lo, hi) {
    ell(cx, cy, rx, ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * clamp((l + 0.35) / 1.25, 0, 1);
    });
  }
  function cyl(x, y, w, h, lo, hi) {
    const c = [0.45, 0.8, 1, 0.7, 0.45, 0.2, 0];
    rect(x, y, w, h, (lx) => {
      const p = clamp((lx - x + 0.5) / w * 6, 0, 5.999), i = p | 0;
      return lo + (hi - lo) * (c[i] + (c[i + 1] - c[i]) * (p - i));
    });
  }
  function inPoly(q, x, y) {
    let inside = false;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      const xi = q[i][0], yi = q[i][1], xj = q[j][0], yj = q[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(q, fill) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const p of q) { a = Math.min(a, p[0]); e = Math.max(e, p[0]); b = Math.min(b, p[1]); f = Math.max(f, p[1]); }
    shape(a, b, e, f, fill, (lx, ly) => inPoly(q, lx, ly));
  }
  function seg(x0, y0, x1, y1, r0, r1, fill) {
    const R = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, fill, (lx, ly) => {
      const t = clamp(((lx - x0) * ux + (ly - y0) * uy) / L, 0, 1);
      const qx = x0 + t * ux - lx, qy = y0 + t * uy - ly, r = r0 + (r1 - r0) * t;
      return qx * qx + qy * qy <= r * r;
    });
  }
  // stroke with width in device pixels
  function line(x0, y0, x1, y1, w, t) {
    const [ax, ay] = scr(x0, y0), [bx, by] = scr(x1, y1);
    const ux = bx - ax, uy = by - ay, L = ux * ux + uy * uy || 1, r = w / 2;
    for (let y = Math.floor(Math.min(ay, by) - r); y <= Math.ceil(Math.max(ay, by) + r); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - r); x <= Math.ceil(Math.max(ax, bx) + r); x++) {
        const k = clamp(((x - ax) * ux + (y - ay) * uy) / L, 0, 1);
        const qx = ax + k * ux - x, qy = ay + k * uy - y;
        if (qx * qx + qy * qy > r * r + 0.05) continue;
        if (CL && !CL((x + 0.5 - S / 2) / K + CXD, (y + 0.5 - S / 2) / K + CYD)) continue;
        set(x, y, ink(t, x, y));
      }
    }
  }
  function path(pts, w, t) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, t);
  }
  function arc(cx, cy, rx, ry, a0, a1, w, t) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, w, t);
  }
  // round dot, radius in device pixels
  function dot(u, v, r, t) { line(u, v, u, v, r * 2, t); }
  function disc(r) {
    if (!discs[r]) {
      const o = [], n = Math.ceil(r);
      for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (x * x + y * y <= r * r + 0.3) o.push([x, y]);
      discs[r] = o;
    }
    return discs[r];
  }
  // draw on a separate layer, then composite with a black outline of ow pixels
  function part(draw, ow) {
    const width = ow === undefined ? 2 : ow;
    const prev = cur, L = pool[depth] || (pool[depth] = mk());
    depth++; cur = L; draw(); cur = prev; depth--;
    if (L.x1 < 0) return;
    const p = L.p;
    if (width > 0) {
      const o = disc(width);
      for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (!p[i] || (p[i - 1] && p[i + 1] && p[i - S] && p[i + S])) continue;
        for (let k = 0; k < o.length; k++) {
          const X = x + o[k][0], Y = y + o[k][1];
          if (!p[Y * S + X]) set(X, Y, 1);
        }
      }
    }
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const v = p[y * S + x];
      if (v) set(x, y, v);
    }
    wipe(L);
  }
  // white four-point glint with black halo, arm length in device pixels
  function spark(u, v, r) {
    if (r < 1) return;
    const [X, Y] = scr(u, v), x = Math.round(X), y = Math.round(Y);
    part(() => {
      for (let i = -r; i <= r; i++) { set(x + i, y, 2); set(x, y + i, 2); }
      const c = Math.max(1, Math.floor(r / 3));
      for (let j = -c; j <= c; j++) for (let i = -c; i <= c; i++) if (Math.abs(i) + Math.abs(j) <= c) set(x + i, y + j, 2);
    }, 1.6);
  }

  function scene(f) {
    // 脚
    part(() => {
      for (const x of [13, 37, 58]) {
        seg(x, 52, x, 57, 2.6, 1.6, 0.85);
        seg(x, 57, x, 64, 1.6, 1.2, 0.3);
        rect(x - 2, 64, 5, 2, 0.6);
      }
    }, 2);
    // 開いた蓋
    part(() => {
      poly([[9, 36], [9, 9], [18, 5], [27, 9], [31, 18], [41, 22], [52, 24], [55, 29], [55, 36]], 0.85);
      poly([[11, 34], [11, 11], [18, 7], [25, 10], [29, 20], [40, 24], [51, 26], [53, 30], [53, 34]], (x, y) => (y < 22 ? 0.28 : 0.16));
    }, 2.4);
    // 蓋の花の絵
    for (const [x, y, r] of [[18, 17, 4.2], [27, 27, 3.6], [15.5, 28, 2.8]]) {
      part(() => {
        for (let k = 0; k < 5; k++) {
          const a = k * 1.2566 - 1.57;
          part(() => ell(x + Math.cos(a) * r * 0.75, y + Math.sin(a) * r * 0.75, r * 0.6, r * 0.6, 1), 1);
        }
        ell(x, y, 1.6, 1.6, 0.4);
      }, 1.4);
    }
    for (const [x, y] of [[22, 22], [32, 29], [36.5, 30.5], [21, 28], [13, 21.5], [43, 29.5], [47, 31]]) line(x, y, x + 1.6, y + 0.8, 2.2, 0.9);
    part(() => line(55, 34, 40, 22.5, 1.6, 0.9), 1.4);
    // 胴
    part(() => {
      poly([[6, 37], [10, 34], [55, 34], [61, 36], [65, 41], [65, 53], [6, 53]], (x, y) => (y < 40 ? 0.45 : y > 50 ? 0.08 : x > 60 ? 0.14 : 0.24));
      line(8, 37, 64, 37, 1.4, 1);
      line(6, 40, 65, 40, 2, 0.9);
      line(6, 51.6, 65, 51.6, 2, 0.75);
      path([[56, 43], [63, 43], [63, 49.6], [56, 49.6], [56, 43]], 1.4, 0.9);
      part(() => ball(59.5, 46.4, 2, 2, 0.5, 1.2), 1.2);
      for (const x of [8.4]) { dot(x, 43.6, 1.3, 1); dot(x, 48.4, 1.3, 1); }
    }, 2.4);
    // 二段の鍵盤
    const press = Math.floor(f / 3) % 16;
    const order = [0, 4, 8, 2, 10, 6, 12, 14, 1, 5, 9, 3, 11, 7, 13, 15];
    const keys = (y, h, x0, n, lit) => part(() => {
      rect(x0 - 2, y - 1, n * 3 + 4, h + 2, 0);
      for (let k = 0; k < n; k++) {
        const d = k === lit ? 1.4 : 0;
        rect(x0 + k * 3, y + d, 2.5, h - d, d ? 0.55 : 1);
      }
      for (let k = 0; k < n - 1; k++) if (k % 7 !== 2 && k % 7 !== 6) rect(x0 + k * 3 + 1.8, y, 2, h - 2, 0);
    }, 1.8);
    keys(41, 5, 12, 13, order[press] % 13);
    keys(47, 5, 9, 14, order[(press + 7) % 16] % 14);
    // 立ち昇る音符
    for (let k = 0; k < 3; k++) {
      const u = (f / N + k / 3) % 1;
      const x = 39 + k * 9 + Math.sin(u * 9 + k) * 2.5;
      const y = 29 - u * 18;
      if (u > 0.92) { part(() => dot(x, y, 2, 1), 1.4); continue; }
      part(() => {
        ell(x, y, 2.6, 2, 1);
        line(x + 2, y, x + 2, y - 7, 1.8, 1);
        if (k % 2) path([[x + 2, y - 7], [x + 4.6, y - 5.6], [x + 4.6, y - 3.4]], 1.8, 1);
        else {
          line(x + 2, y - 7, x + 7, y - 7, 2.6, 1);
          ell(x + 5, y, 2.4, 1.8, 1);
          line(x + 7, y - 7, x + 7, y, 1.8, 1);
        }
      }, 1.8);
    }
  }

  return function(frame = 0) {
    wipe(base);
    cur = base; depth = 0; CL = null;
    xf();
    scene(((frame % N) + N) % N);
    const p = base.p;
    for (let i = 0; i < p.length; i++) {
      const v = p[i];
      out[i] = v === 2 ? WHITE : v === 1 ? BLACK : p[i - 1] === 2 || p[i + 1] === 2 || p[i - S] === 2 || p[i + S] === 2 ? BLACK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return harpsichord_mono;
}
]);
