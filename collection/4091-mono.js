window.pixelBatch("4091-mono",[
function(){
const handpan_drum_mono = (() => {
  // ハンドパン　1bit 12fps 48コマ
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
    const cx = 36, cy = 39;
    // 下側の胴
    part(() => ball(cx, cy + 7, 30, 18, 0.02, 0.45), 2.4);
    part(() => {
      ell(cx, cy + 3, 31, 18.5, (x) => (x < 20 ? 0.45 : 0.14));
      ell(cx, cy, 31, 18.5, 1);
      ball(cx, cy, 29.6, 17.3, 0.3, 0.9);
    }, 2.4);
    const notes = [];
    for (let k = 0; k < 7; k++) {
      const a = PI / 2 + k * TAU / 7;
      notes.push([cx + Math.cos(a) * 20, cy + Math.sin(a) * 11.2]);
    }
    const step = Math.floor(f / 6) % 8;
    const order = [0, 3, 5, 1, 6, 2, 4];
    const lit = step === 7 ? -1 : order[step];
    notes.forEach(([x, y], k) => {
      const on = k === lit;
      part(() => {
        ell(x, y, 6.2, 4.4, on ? 1 : 0.95);
        ell(x, y + 0.5, 5.2, 3.5, on ? 1 : (lx, ly) => 0.12 + (ly - y + 3) * 0.1);
        ell(x - 0.2, y + 0.3, 2.4, 1.6, on ? 0.75 : 0.66);
      }, on ? 2.4 : 1.5);
      if (on) arc(x, y + 0.3, 3.8, 2.6, 0, TAU, 1.4, 0);
    });
    // 中央の丸い山
    part(() => {
      ball(cx, cy, 8.6, 5.6, step === 7 ? 0.8 : 0.3, step === 7 ? 1.4 : 0.95);
      arc(cx - 0.6, cy - 0.8, 5.4, 3.4, PI * 1.05, PI * 1.55, 1.8, 1);
    }, 2);
    // 同心円の響き
    const u = (f % 6) / 6;
    const [sx, sy] = lit < 0 ? [cx, cy] : notes[lit];
    CL = (x, y) => ((x - cx) / 29) ** 2 + ((y - cy) / 17) ** 2 < 1;
    for (let ring = 0; ring < 2; ring++) {
      const r = 6.6 + (u + ring) * 5;
      if (!ring) part(() => arc(sx, sy, r, r * 0.65, 0, TAU, 2, 1), 1.2);
      else for (let j = 0; j < 10; j++) part(() => arc(sx, sy, r, r * 0.65, j * TAU / 10, j * TAU / 10 + 0.3, 1.8, 1), 1);
    }
    CL = null;
    // 上へ広がる音
    for (let k = 0; k < 3; k++) {
      const v = (f / 24 + k / 3) % 1;
      const rx = 8 + v * 20, ry = 6 + v * 17;
      if (29 - ry > 20) continue;
      const a = Math.asin(clamp((29 - 20) / ry, -1, 1));
      const a0 = Math.max(-2.3, -PI + a), a1 = Math.min(-0.84, -a);
      if (a1 > a0) part(() => arc(cx, 29, rx, ry, a0, a1, v < 0.6 ? 2.6 : 1.6, 1), 1.4);
    }
    if (lit >= 0 && u < 0.5) spark(sx, sy - 4, 6);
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
return handpan_drum_mono;
},
function(){
const hurdy_gurdy_mono = (() => {
  // ハーディ・ガーディ　1bit 12fps 48コマ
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
    // 糸倉と渦巻き
    for (const [x, y] of [[15, 34], [20, 36]]) {
      part(() => { seg(x, y + 6, x, y, 0.9, 0.9, 0.4); ball(x, y, 2.5, 2.1, 0.6, 1.2); }, 1.6);
      part(() => { seg(x - 2, 46, x - 3, 51, 0.9, 0.9, 0.4); ball(x - 3, 52, 2.5, 2.1, 0.6, 1.2); }, 1.6);
    }
    part(() => {
      seg(21, 43, 10, 38, 4, 2.6, 0.35);
      ball(10, 36, 5.6, 5.6, 0.35, 1);
      arc(10.4, 36.4, 3, 3, -PI * 0.2, PI * 1.4, 1.8, 0);
      dot(11, 36.8, 1.4, 0);
    }, 2.2);
    // くびれのある胴
    const bodyShape = (dy, tone) => {
      ell(28, 45 + dy, 11, 12, tone);
      ell(48, 46 + dy, 15, 17, tone);
      poly([[27, 34 + dy], [36, 39 + dy], [45, 30 + dy], [45, 62 + dy], [36, 53 + dy], [27, 56 + dy]], tone);
    };
    part(() => bodyShape(3, (x) => (x < 30 ? 0.35 : 0.12)), 2.4);
    part(() => bodyShape(0, 0.3), 2.2);
    ell(28, 45, 9.5, 10.5, 0.72);
    ell(48, 46, 13.5, 15.5, (x, y) => 0.88 - (x - 36) * 0.012 - (y - 46) * 0.006);
    poly([[27, 36], [36, 41], [45, 32], [45, 60], [36, 51], [27, 54]], 0.74);
    for (const y of [38, 42, 57, 61]) line(40, y, 58, y + 0.6, 1.1, 0.55);
    // 響き穴
    path([[32, 49.5], [30, 52], [32, 54.5]], 2, 0);
    path([[43, 54], [45.5, 56], [43.5, 58.5]], 2, 0);
    // 緒止めと弦
    part(() => poly([[56, 42], [62, 40], [62, 51], [56, 49]], 0.2), 2);
    line(17, 43, 58, 43, 1.4, 0);
    line(17, 46, 58, 47, 1.4, 0);
    // 車輪カバー
    part(() => {
      const arch = [];
      for (let a = PI; a <= TAU + 0.01; a += PI / 10) arch.push([50 + Math.cos(a) * 5.2, 50 + Math.sin(a) * 14]);
      poly(arch, (x) => (x < 48 ? 0.9 : x < 52 ? 0.6 : 0.3));
      line(45, 49, 55, 49, 1.8, 0);
      line(48, 40, 47, 47, 1.4, 1);
    }, 2.2);
    // 鍵（下に突き出て順に押し込まれる）
    const press = Math.floor(f / 4) % 6;
    const seq = [0, 2, 4, 1, 5, 3];
    for (let k = 0; k < 6; k++) {
      const down = k === seq[press];
      const d = down ? -2.2 : 0;
      part(() => {
        rect(21 + k * 4, 46 + d, 2, 6, 0.4);
        rect(20 + k * 4, 51 + d, 3.6, 3.4, down ? 0.5 : 1);
      }, 1.6);
    }
    // 鍵の箱
    part(() => {
      rect(19, 36, 26, 11, (x, y) => (y < 38 ? 0.9 : y > 44 ? 0.3 : 0.55));
      rect(21, 40, 22, 3, 0.08);
      for (let k = 0; k < 6; k++) { rect(22 + k * 4, 39.6, 1.4, 2.4, 1); }
      line(19, 45, 44, 45, 1.4, 1);
    }, 2.2);
    // 回るハンドル
    const a = ph * 2;
    const ex = 62 + Math.cos(a) * 2, ey = 45 + Math.sin(a) * 9;
    part(() => ball(59, 45, 3.5, 5, 0.4, 1.2), 1.8);
    part(() => seg(60, 45, ex, ey, 1.6, 1.4, 0.8), 1.8);
    part(() => { ball(ex, ey, 2.9, 2.9, 0.05, 0.7); dot(ex - 1, ey - 1, 1.3, 1); }, 2);
    // 漂う音符
    for (let k = 0; k < 3; k++) {
      const u = (f / N + k / 3) % 1;
      const x = 24 + k * 15 + u * 6 + Math.sin(u * 8 + k) * 2;
      const y = 27 - u * 17;
      if (u > 0.9) { part(() => dot(x, y, 2, 1), 1.4); continue; }
      part(() => {
        ell(x, y, 2.5, 2, 1);
        line(x + 2, y, x + 2, y - 6, 1.8, 1);
        path([[x + 2, y - 6], [x + 4.4, y - 4.8], [x + 4.4, y - 2.8]], 1.8, 1);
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
return hurdy_gurdy_mono;
},
function(){
const instant_camera_mono = (() => {
  // インスタントカメラ　1bit 12fps 48コマ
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
    const t = (f / N + 0.55) % 1;
    const o = t < 0.14 ? 0 : t < 0.52 ? (t - 0.14) / 0.38 : t < 0.8 ? 1 : 1 - (t - 0.8) / 0.2;
    const down = t > 0.02 && t < 0.14 ? 2 : 0;
    part(() => rect(46, 8 + down, 9, 5, (x, y) => (y < 9 + down ? 0.8 : 0.25)), 2);
    // 本体
    part(() => {
      rr(10, 12, 52, 36.6, 5.5, (x, y) => (y < 14 ? 1 : y < 33 ? (x > 57 ? 0.65 : 0.95) : y < 35 ? 1 : x > 57 || y > 45 ? 0.3 : 0.5));
      line(11, 33.4, 61, 33.4, 1.4, 0);
    }, 2.8);
    // 虹色の帯
    [0, 0.3, 0.55, 0.8, 1, 0.15].forEach((tone, k) => rect(30 + k * 2, 36, 2, 12, tone));
    line(29.4, 36, 29.4, 48, 1.4, 0); line(41.8, 36, 41.8, 48, 1.4, 0);
    // 閃光窓とファインダー
    const flash = t < 0.1;
    part(() => {
      rect(14, 16, 12, 8, 0.3);
      rect(15, 17, 10, 6, flash ? 1 : (x, y) => (((x + y) % 3) < 0.8 ? 1 : x < 20 ? 0.7 : 0.45));
    }, 2);
    part(() => {
      rect(47, 16, 11, 9, 0.12);
      rect(49, 18, 7, 5, 0.35);
      line(50, 21, 52, 19, 1.6, 1);
    }, 2);
    part(() => ell(19, 29, 1.7, 1.7, 0.3), 1.6);
    // レンズ
    part(() => ball(36, 27, 13, 13, 0.5, 1.2), 2.4);
    part(() => ball(36, 27, 10.8, 10.8, 0.05, 0.4), 1.4);
    part(() => {
      ell(36, 27, 8.2, 8.2, 0);
      ell(36.5, 27.5, 6.2, 6.2, 0.2);
      ell(37, 28, 3.4, 3.4, 0);
      ell(32.8, 23.8, 2.2, 2.2, 1);
      arc(36, 27, 6.2, 6.2, PI * 0.1, PI * 0.42, 1.8, 0.8);
    }, 1.4);
    // 排出口と写真
    part(() => rect(17, 46, 39, 3.4, 0.05), 1.8);
    const h = o * 17;
    if (h > 0.5) {
      CL = (x, y) => y >= 48.4;
      const top = 48 + h - 17;
      part(() => {
        rect(21, top, 31, 18, (x) => (x > 49 ? 0.82 : 1));
        rect(24, top + 3, 25, 11, (x, y) => (y > top + 10 + Math.sin(x * 0.4) * 1.5 ? 0.15 : y > top + 7 && Math.abs(x - 34) < (y - top - 6) * 2 ? 0.35 : 0.72));
        ell(43, top + 6, 2.2, 2.2, 1);
        path([[23.6, top + 2.6], [48.6, top + 2.6], [48.6, top + 13.6], [23.6, top + 13.6], [23.6, top + 2.6]], 1.4, 0);
      }, 2);
      CL = null;
      line(20, 48.4, 53, 48.4, 2, 0);
    }
    // 閃光
    if (flash) {
      const r = t < 0.05 ? 9 : 6.5;
      for (let k = 0; k < 8; k++) {
        const a = k * PI / 4;
        part(() => line(18 + Math.cos(a) * 4, 18 + Math.sin(a) * 4, 18 + Math.cos(a) * r, 18 + Math.sin(a) * r, 2.2, 1), 1.5);
      }
      spark(18, 18, 9);
    } else if (t > 0.6 && t < 0.72) spark(57, 36, t < 0.63 || t > 0.69 ? 3 : 7);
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
return instant_camera_mono;
},
function(){
const floppy_disk_mono = (() => {
  // フロッピーディスク　1bit 12fps 48コマ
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
    const bob = Math.round(Math.sin(t * PI * 4));
    const open = t < 0.15 ? 0 : t < 0.38 ? (t - 0.15) / 0.23 : t < 0.65 ? 1 : t < 0.88 ? 1 - (t - 0.65) / 0.23 : 0;
    const ease = open * open * (3 - 2 * open);
    xf(0, 0, 0, 0, bob);
    // 本体
    part(() => {
      poly([[10, 10], [55, 10], [63.5, 18], [63.5, 64], [10, 64]], 0.12);
      poly([[9, 8], [54, 8], [61, 15], [61, 62], [9, 62]], 0.4);
      line(9.5, 8.6, 54, 8.6, 1.8, 1);
      line(9.8, 9, 9.8, 61, 1.8, 0.85);
      line(10, 61, 60.6, 61, 1.6, 0.15);
    }, 2.6);
    // シャッターの溝と磁気面
    part(() => rect(17, 10, 36, 19, 0.2), 1.6);
    part(() => {
      ell(31, 20, 8.5, 8.5, 0.05);
      rect(19, 11.5, 12, 16.5, (x, y) => (((x + y) % 7) < 1.6 ? 0.35 : 0.05));
    }, 0);
    // 銀のシャッター
    const x0 = 19 + ease * 12;
    part(() => {
      rect(x0, 9, 22, 19, (x, y) => (y < 10.5 ? 1 : x > x0 + 19 || y > 25.5 ? 0.55 : ((x - y + 66) % 22) < 4 ? 1 : 0.8));
      part(() => rect(x0 + 13, 12, 6, 13, 0.1), 1.4);
      line(x0 + 3, 13.5, x0 + 3, 23.5, 1.8, 1);
      line(x0 + 4.4, 13.5, x0 + 4.4, 23.5, 1.2, 0.2);
      line(x0 + 7, 13.5, x0 + 7, 23.5, 1.2, 0.35);
    }, 2.2);
    // 白いラベル
    part(() => {
      rect(16, 35, 39, 27, (x) => (x > 52 ? 0.82 : 1));
      rect(16, 35, 39, 5, 0.3);
      for (let y = 45; y < 60; y += 5) line(19, y, 51, y, 1.4, 0.2);
    }, 2.2);
    for (const x of [12.5, 57.8]) part(() => { rect(x - 1, 55, 3, 4, 0); dot(x, 56, 1, 0.7); }, 1.2);
    part(() => poly([[55, 31], [59.4, 31], [57.2, 34.4]], 1), 1.4);
    // 走る光沢
    const g0 = ((t * 2) % 1) * 150 - 30;
    shape(9, 8, 61, 62, 1, (x, y) => {
      const d = x + y * 0.7 - g0;
      if (d < 0 || d > 5 || (x > 54 && y - 8 < x - 54)) return false;
      const label = x >= 16 && x < 54 && y >= 34.6;
      const shutter = x >= x0 && x < x0 + 22 && y < 28;
      if (label) return y < 40 && d > 1.4 && d < 2.7;
      if (shutter) return d > 0.6 && d < 3.6;
      return d > 1.4 && d < 2.7;
    });
    xf();
    if (t > 0.38 && t < 0.56) spark(x0 + 3, 9.5 + bob, t < 0.42 || t > 0.52 ? 3 : 8);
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
return floppy_disk_mono;
},
function(){
const jade_rough_mono = (() => {
  // 翡翠の原石　1bit 12fps 48コマ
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
    const T = f / N;
    // 岩の塊
    part(() => {
      poly([[5, 50], [9, 30], [20, 17], [33, 9], [48, 13], [62, 27], [67, 45], [60, 59], [44, 65], [22, 63], [9, 59]], 0.72);
      poly([[9, 30], [20, 17], [33, 9], [30, 24], [16, 36]], 0.97);
      poly([[33, 9], [48, 13], [40, 21], [30, 24]], 0.86);
      poly([[5, 50], [9, 30], [16, 36], [19, 52], [9, 59]], 0.82);
      poly([[9, 59], [19, 52], [34, 58], [44, 65], [22, 63]], 0.45);
      poly([[62, 27], [67, 45], [60, 59], [55, 46]], 0.4);
      poly([[44, 65], [60, 59], [55, 46], [42, 57]], 0.28);
      path([[9, 30], [16, 36], [19, 52], [9, 59]], 1.4, 0.2);
      path([[16, 36], [30, 24], [33, 9]], 1.4, 0.2);
      path([[30, 24], [40, 21], [48, 13]], 1.4, 0.2);
      path([[55, 46], [62, 27]], 1.4, 0.1);
      for (let k = 0; k < 26; k++) {
        const x = 9 + (k * 19) % 17, y = 36 + (k * 11) % 24;
        dot(x, y, k % 3 ? 0.8 : 1.4, k % 2 ? 0.1 : 1);
      }
    }, 2.6);
    // 覗く翡翠
    const facets = [
      [[[29, 22], [42, 17], [44, 31], [33, 34]], 0.74],
      [[[42, 17], [55, 27], [44, 31]], 0.5],
      [[[29, 22], [33, 34], [20, 39]], 0.56],
      [[[20, 39], [33, 34], [32, 50], [23, 50]], 0.34],
      [[[33, 34], [44, 31], [47, 46], [32, 50]], 0.46],
      [[[44, 31], [55, 27], [58, 42], [47, 46]], 0.28],
      [[[32, 50], [47, 46], [42, 57], [31, 56]], 0.18],
      [[[23, 50], [32, 50], [31, 56]], 0.24],
      [[[47, 46], [58, 42], [53, 53], [42, 57]], 0.12]
    ];
    const g0 = T * 92 - 4;
    part(() => {
      for (const [q, tone] of facets) {
        poly(q, (x, y) => {
          const d = x + y * 0.55 - g0;
          return d >= 0 && d <= 10 ? tone + (d > 2 && d < 7 ? 0.55 : 0.3) : tone;
        });
      }
      for (const [a, b, c, d] of [[29, 22, 42, 17], [29, 22, 20, 39], [42, 17, 55, 27], [29, 22, 33, 34], [33, 34, 44, 31], [33, 34, 32, 50], [20, 39, 33, 34]]) line(a, b, c, d, 1.4, 1);
      line(44, 31, 47, 46, 1.3, 0.8); line(44, 31, 55, 27, 1.3, 0.7);
      poly([[33, 24], [39, 21], [40, 25], [34, 28]], 1);
    }, 2.6);
    // 割れ目の影
    path([[20, 39], [23, 51], [31, 57.6], [42, 58.6]], 2.6, 0);
    path([[29, 20.6], [42, 15.6], [56.4, 26], [59.6, 42], [54, 53.6], [42, 58.6]], 1.6, 0);
    // 欠け片
    part(() => poly([[52, 62], [56, 56], [63, 58], [64, 65], [56, 66]], (x, y) => (y < 60 ? 0.8 : x < 58 ? 0.45 : 0.18)), 2.2);
    part(() => poly([[7, 65], [10, 61], [15, 62], [16, 66]], (x, y) => (y < 63 ? 0.95 : 0.6)), 2);
    for (const [x, y, o] of [[36, 20, 0], [52, 35, 0.33], [26, 45, 0.66]]) {
      const u = (T * 2 + o) % 1;
      if (u < 0.3) spark(x, y, u < 0.08 || u > 0.22 ? 3 : 7);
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
return jade_rough_mono;
},
function(){
const marble_block_mono = (() => {
  // 大理石ブロック　1bit 12fps 48コマ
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
    const T = f / N;
    const top = [[36, 8], [63, 21], [36, 36], [9, 21]];
    const left = [[9, 21], [36, 36], [36, 64], [9, 49]];
    const right = [[36, 36], [63, 21], [63, 49], [36, 64]];
    const g0 = T * 130 - 24;
    const tone = (base) => (x, y) => {
      const d = x + y - g0;
      return d >= 0 && d < 9 ? base + (d > 2 && d < 6 ? 0.42 : 0.2) : base;
    };
    const vein = (pts, w, v) => path(pts, w, v);
    part(() => {
      poly(top, tone(0.92));
      poly(left, tone(0.68));
      poly(right, tone(0.34));
      vein([[19, 17], [27, 19], [32, 17], [41, 22], [46, 28]], 1.8, 0.3);
      vein([[32, 17], [38, 13], [47, 15]], 1.2, 0.45);
      vein([[24, 26], [31, 27], [36, 31]], 1.2, 0.45);
      vein([[10, 30], [16, 32], [19, 39], [27, 43], [29, 52], [35, 57]], 2, 0.15);
      vein([[19, 39], [22, 47], [20, 52]], 1.3, 0.2);
      vein([[27, 43], [33, 42]], 1.2, 0.2);
      vein([[38, 46], [45, 44], [48, 37], [56, 35], [62, 28]], 2, 0.85);
      vein([[45, 44], [49, 51], [55, 50]], 1.3, 0.8);
      vein([[40, 57], [44, 54]], 1.2, 0.75);
      line(9, 21, 36, 36, 2.2, 1);
      line(36, 36, 63, 21, 2, 0);
      line(36, 36, 36, 63, 2, 0);
      line(10, 23.4, 35, 37.4, 1.4, 0);
    }, 2.8);
    // 欠けた角
    part(() => {
      poly([[56, 17], [64, 21], [64, 28], [58, 25]], 0.2);
      poly([[56, 17], [58, 25], [52, 22]], 0.6);
      poly([[9, 43], [15, 46], [13, 52], [9, 49]], 0.12);
    }, 1.6);
    // 足元の欠片
    part(() => poly([[50, 63], [54, 60], [58, 62], [56, 66], [51, 66]], (x, y) => (y < 63 ? 0.95 : 0.45)), 2);
    part(() => poly([[13, 61], [17, 59], [19, 63], [14, 63]], 0.6), 2);
    // 角のきらめき
    for (const [x, y, o] of [[36, 36, 0], [12, 21, 0.4], [50, 15, 0.68]]) {
      const u = (T - o + 1 - 0.34) % 1;
      if (u < 0.22) spark(x, y, u < 0.05 ? 4 : u < 0.15 ? 10 : 4);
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
return marble_block_mono;
},
function(){
const login_bonus_calendar_mono = (() => {
  // ログインボーナス表　1bit 12fps 48コマ
  const N = 48, K = 2.14, CXD = 36, CYD = 36;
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
    // 金枠の盤
    part(() => {
      rect(6, 12, 61, 54, (x, y) => (x < 8 || y < 14 ? 1 : x > 64 || y > 63 ? 0.25 : ((x + y) % 9) < 3 ? 0.8 : 0.55));
    }, 2.6);
    part(() => rect(9, 15, 55, 48, 0.12), 1.4);
    // 見出しの帯
    part(() => {
      poly([[13, 7], [59, 7], [55, 12], [59, 17], [13, 17], [17, 12]], (x, y) => (y < 9 ? 0.7 : y > 14.4 ? 0.1 : 0.3));
      for (const x of [27, 36, 45]) {
        const q = [];
        for (let k = 0; k < 10; k++) {
          const a = -PI / 2 + k * PI / 5, r = k % 2 ? 1.6 : 3.8;
          q.push([x + Math.cos(a) * r, 12 + Math.sin(a) * r]);
        }
        poly(q, 1);
      }
    }, 2);
    const stamped = t > 0.42;
    const hop = t > 0.42 && t < 0.66 ? Math.sin((t - 0.42) / 0.24 * PI) * 4 : 0;
    const coin = (x, y) => {
      part(() => ball(x, y, 4.2, 4.2, 0.55, 1.1), 1.6);
      arc(x, y, 2.8, 2.8, 0, TAU, 1.2, 0.2);
      line(x, y - 1.4, x, y + 1.4, 1.8, 0);
    };
    const gem = (x, y) => {
      part(() => {
        poly([[x - 5, y - 1], [x - 2, y - 4], [x + 2, y - 4], [x + 5, y - 1], [x, y + 5]], (lx, ly) => (ly < y - 1 ? (lx < x ? 1 : 0.65) : lx < x ? 0.55 : 0.2));
        line(x - 4.4, y - 1, x + 4.4, y - 1, 1.2, 0);
      }, 1.6);
    };
    const box = (x, cy) => {
      const y = cy + 1;
      part(() => {
        rect(x - 4, y - 1.4, 9, 6.4, 0.55);
        part(() => rect(x - 4.8, y - 3.4, 10.6, 2.4, 0.85), 1.2);
        line(x + 0.5, y - 3, x + 0.5, y + 4.4, 2.6, 0);
        line(x + 0.5, y - 3, x + 0.5, y + 4.4, 1, 1);
        for (const dx of [-1.2, 2.2]) part(() => dot(x + dx, y - 4.2, 2.2, 1), 1.2);
      }, 1.6);
    };
    const icons = [coin, coin, gem, box, coin, gem, coin, coin, box, gem, coin, box];
    const today = 6;
    const cell = (k, lift) => {
      const x = 11 + (k % 4) * 13, y = 19 + Math.floor(k / 4) * 14 - lift;
      const isToday = k === today;
      const gold = isToday && stamped;
      part(() => {
        rect(x, y, 12, 13, (lx, ly) => (ly < y + 0.6 ? 1 : ly > y + 10 ? 0.7 : gold ? 0.82 : 1));
        if (gold) for (let j = 1.5; j < 11; j += 3) { dot(x + 1.2, y + j, 0.8, 0); dot(x + 9.8, y + j, 0.8, 0); }
      }, isToday ? 2.8 : 1.6);
      if (isToday) path([[x - 0.2, y - 0.2], [x + 11.2, y - 0.2], [x + 11.2, y + 12.2], [x - 0.2, y + 12.2], [x - 0.2, y - 0.2]], 1.4, 1);
      icons[k](x + (k < today ? 4.9 : 5.5), y + (k < today ? 5.4 : 6));
      if (k < today) {
        part(() => {
          ell(x + 9.2, y + 10, 2.8, 2.8, 0.1);
          path([[x + 7.9, y + 10], [x + 9, y + 11.1], [x + 10.8, y + 8.9]], 1.6, 1);
        }, 1.4);
      }
      if (isToday && stamped) {
        arc(x + 5.5, y + 6, 5.4, 5.4, 0, TAU, 2.6, 0);
        path([[x + 2.4, y + 6], [x + 4.6, y + 8.4], [x + 8.8, y + 3.6]], 4.4, 0);
        path([[x + 2.4, y + 6], [x + 4.6, y + 8.4], [x + 8.8, y + 3.6]], 1.6, 1);
      }
    };
    for (let k = 0; k < 12; k++) if (k !== today) cell(k, 0);
    cell(today, hop);
    const tx = 11 + (today % 4) * 13 + 5.5, ty = 19 + Math.floor(today / 4) * 14 + 6;
    // 振り下ろされる判子
    if (t > 0.14 && t < 0.42) {
      const u = Math.min(1, (t - 0.14) / 0.26);
      const y = ty - 20 * (1 - u * u);
      const x = tx + 9 * (1 - u);
      part(() => {
        cyl(x - 3, y - 12, 7, 8, 0.2, 0.9);
        ball(x, y - 13, 5, 4, 0.05, 0.75);
        part(() => rect(x - 6, y - 5, 13, 5, (lx, ly) => (ly < y - 3 ? 0.75 : 0.3)), 1.4);
        rect(x - 6, y, 13, 2, 0);
      }, 2.4);
    }
    if (t > 0.42 && t < 0.72) {
      const u = (t - 0.42) / 0.3;
      for (let k = 0; k < 8; k++) {
        const a = k * PI / 4 + 0.4, r = 8 + u * 9;
        const x = tx + Math.cos(a) * r, y = ty - hop + Math.sin(a) * r;
        if (u < 0.6) spark(x, y, k % 2 ? 6 : 4);
        else part(() => dot(x, y, 1.8, 1), 1.4);
      }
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
return login_bonus_calendar_mono;
},
function(){
const idea_lightbulb_burst_mono = (() => {
  // ひらめきエフェクト　1bit 12fps 36コマ
  const N = 36, K = 2.17, CXD = 36, CYD = 36;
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
    const t = (f / N + 0.36) % 1;
    let s = 1, hop = 0;
    if (t < 0.14) { s = 0.45 + t / 0.14 * 0.75; hop = (1 - t / 0.14) * 8; }
    else if (t < 0.24) { s = 1.2 - (t - 0.14) / 0.1 * 0.25; hop = -1; }
    else if (t < 0.32) { s = 0.95 + (t - 0.24) / 0.08 * 0.05; }
    else if (t > 0.86) { s = 1 - (t - 0.86) / 0.14 * 0.55; hop = (t - 0.86) / 0.14 * 8; }
    const bright = t > 0.28 && t < 0.72;
    const flash = t > 0.3 && t < 0.4;
    const cx = 36, cy = 33 + hop;
    // 放射線
    if (t > 0.2 && t < 0.82) {
      const u = (t - 0.2) / 0.62;
      const inner = 19 + (u < 0.25 ? u * 8 : 2), len = u < 0.2 ? u * 35 : u < 0.7 ? 7 : 7 * (1 - (u - 0.7) / 0.3);
      for (let k = 0; k < 8; k++) {
        const a = k * PI / 4 - PI / 2;
        if (k === 4) continue;
        const l = k % 2 ? len * 0.7 : len;
        if (l < 1) continue;
        part(() => seg(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner, cx + Math.cos(a) * (inner + l), cy + Math.sin(a) * (inner + l), 1.7, 1.1, 1), 2);
      }
    }
    const r = 15 * s;
    const by = cy + r * 0.95;
    // 口金
    part(() => {
      const w = Math.max(5, 13 * s);
      cyl(cx - w / 2, by, w, Math.max(4, 10 * s), 0.15, 1);
      for (let k = 1; k < 4; k++) line(cx - w / 2, by + k * 2.7 * s, cx + w / 2 - 0.6, by + k * 2.7 * s - 1, 1.6, 0);
      ell(cx, by + 10.5 * s, 4 * s, 2.5 * s, 0.15);
    }, 2);
    // 電球
    part(() => {
      const neck = [[cx - r * 0.75, cy + r * 0.5], [cx + r * 0.75, cy + r * 0.5], [cx + r * 0.42, by + 1], [cx - r * 0.42, by + 1]];
      poly(neck, flash ? 1 : bright ? 0.82 : 0.55);
      if (flash) ell(cx, cy, r, r, 1);
      else ball(cx, cy, r, r, bright ? 0.7 : 0.3, bright ? 1.25 : 0.9);
      poly([[cx - r * 0.6, cy + r * 0.62], [cx + r * 0.6, cy + r * 0.62], [cx + r * 0.42, by], [cx - r * 0.42, by]], flash ? 1 : bright ? 0.8 : 0.5);
    }, 2.6);
    // 中の光る芯
    line(cx - 4 * s, by - 1, cx - 4 * s, cy + 1, 1.6, 0);
    line(cx + 4 * s, by - 1, cx + 4 * s, cy + 1, 1.6, 0);
    const coil = [];
    for (let k = 0; k <= 8; k++) coil.push([cx - 4 * s + k * s, cy + 1 - (k % 2) * 3.2 * s]);
    path(coil, 2, 0);
    // つや
    part(() => arc(cx, cy, r * 0.7, r * 0.7, PI * 1.08, PI * 1.38, 2.6, 1), flash || bright ? 1 : 0);
    // 星と粒
    const stars = [[13, 16, 0], [59, 18, 0.1], [11, 46, 0.18], [61, 45, 0.06], [23, 61, 0.14], [50, 60, 0.22]];
    for (const [x, y, o] of stars) {
      const u = (t - 0.28 - o * 0.5) / 0.5;
      if (u < 0 || u > 1) continue;
      const grow = 0.65 + Math.min(1, u * 1.6) * 0.35;
      spark(cx + (x - cx) * grow, 33 + (y - 33) * grow, u < 0.12 ? 3 : u < 0.6 ? 7 : u < 0.8 ? 5 : 3);
    }
    if (t > 0.55) {
      const u = (t - 0.55) / 0.45;
      for (let k = 0; k < 12; k++) {
        const a = k * 0.5236 + 0.26;
        const d = 19 + u * 9;
        const x = cx + Math.cos(a) * d, y = 34 + Math.sin(a) * d + u * u * 5;
        if (y < 65) part(() => dot(x, y, u < 0.6 ? (k % 3 ? 2 : 2.8) : 1.3, 1), 1.4);
      }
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
return idea_lightbulb_burst_mono;
},
function(){
const oni_kanabo_mono = (() => {
  // 鬼の金棒　1bit 12fps 48コマ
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
    const t = f / N;
    const swing = 0.11 * Math.sin(ph * 2) + 0.03 * Math.sin(ph * 4);
    const ang = PI / 4;
    const rot = (lx, ly, a) => [36 + (lx - 36) * Math.cos(a) - (ly - 36) * Math.sin(a), 34 + (lx - 36) * Math.sin(a) + (ly - 36) * Math.cos(a)];
    const [gx, gy] = rot(36, 68, ang + swing * 0.5);
    const sway = Math.sin(ph * 2 - 1.2) * 3;
    // 振りの軌跡
    if (Math.abs(Math.cos(ph * 2)) > 0.6) {
      const dir = Math.cos(ph * 2) > 0 ? -1 : 1;
      for (let k = 0; k < 2; k++) {
        const rad = 30 - k * 8;
        const th = -PI / 4 + swing + dir * 0.25;
        part(() => arc(36, 36, rad, rad, th, th + dir * 0.36, 2, 1), 1.4);
      }
    }
    xf(ang + swing, 36, 36, -1, -2);
    // 本体（六角の三面）
    part(() => {
      poly([[26, 5], [31, 2], [41, 2], [46, 5], [39, 45], [33, 45]], (x, y) => {
        const w = 10 - (y - 4) * 0.17;
        const u = (x - 36) / w;
        return u < -0.4 ? 0.55 : u < -0.3 ? 1 : u < 0.35 ? 0.24 : u < 0.45 ? 0.6 : 0.08;
      });
      poly([[29, 5], [32, 2], [40, 2], [43, 5]], 0.7);
      line(29, 5.2, 43, 5.2, 1.4, 0);
    }, 2.6);
    // 銀の鋲
    const lit = Math.floor(t * 20) % 10;
    const studs = [];
    for (let r = 0; r < 5; r++) {
      const y = 8 + r * 7.5, w = 8 - (y - 4) * 0.122;
      studs.push([36 - w * 0.62, y, r * 2], [36 + w * 0.22, y + 3.6, r * 2 + 1]);
    }
    for (const [x, y, k] of studs) {
      const on = k === 9 - lit;
      part(() => ball(x, y, 1.9, 1.9, on ? 1 : 0.55, 1.35), 1.6);
    }
    for (let r = 0; r < 5; r++) {
      const y = 9 + r * 7.5, w = 8 - (y - 4) * 0.122;
      part(() => ell(36 + w * 0.92, y, 1.2, 2, 0.8), 1.2);
    }
    // 鍔
    part(() => rect(31, 45, 11, 4, (x, y) => (y < 46 ? 1 : x < 36 ? 0.75 : 0.4)), 2);
    // 赤い革の柄
    part(() => {
      cyl(33, 49, 7, 17, 0.08, 0.7);
      for (let y = 51; y < 66; y += 4) line(33, y + 1.8, 39, y - 1, 1.8, 0);
    }, 2.2);
    part(() => {
      rect(32, 65, 9, 4, (x, y) => (y < 66 ? 1 : x < 36 ? 0.75 : 0.4));
      ell(36.5, 70, 2.5, 1.8, 0.5);
    }, 2);
    xf();
    // 房紐
    const tx = gx + sway, ty = gy;
    part(() => path([[gx, gy], [gx + 5 + sway * 0.5, gy - 2], [tx + 7, ty]], 2.2, 0.7), 1.5);
    part(() => {
      const hx = tx + 7 + sway * 0.3;
      for (let k = -2; k <= 2; k++) seg(hx + k * 0.6, ty + 2, hx + k * 1.7 + sway * 0.8, ty + 8 - Math.abs(k), 0.9, 0.8, k % 2 ? 0.45 : 0.85);
      part(() => ball(hx, ty + 1, 2.5, 2.5, 0.45, 1.2), 1.4);
    }, 1.8);
    for (const [x, y, k] of studs) {
      if (k !== 9 - lit) continue;
      const [sx, sy] = rot(x, y, ang + swing);
      spark(sx - 0.6, sy - 0.6, 7);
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
return oni_kanabo_mono;
},
function(){
const alarm_bell_clock_mono = (() => {
  // ベル目覚まし時計　1bit 12fps 24コマ
  const N = 24, K = 2.17, CXD = 36, CYD = 36;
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
    const ringing = f < 18;
    const jump = ringing ? [0, -2, -3, -2, 0, 0][f % 6] : 0;
    const hit = ringing ? (Math.floor(f / 2) % 2 ? 1 : -1) : 0;
    const tilt = ringing ? hit * 0.045 : 0;
    xf(tilt, 36, 60, 0, jump);
    // 脚
    part(() => {
      for (const s of [-1, 1]) {
        seg(36 + s * 12, 57, 36 + s * 18, 64, 2.6, 2, s < 0 ? 0.4 : 0.2);
        ball(36 + s * 18.5, 64.5, 3, 2.5, 0.4, 1.1);
      }
    }, 2);
    // 持ち手の弧
    part(() => arc(36, 27, 17, 18, -2.5, -0.64, 5, 0.6), 1.8);
    // 銀のベル
    for (const s of [-1, 1]) {
      xf(tilt, 36, 60, hit === s ? s : 0, jump);
      part(() => seg(36 + s * 11, 27, 36 + s * 16, 19, 1.5, 1.5, 0.35), 1.6);
      const bx = 36 + s * 17, by = 18;
      xf(tilt + s * 0.65, bx, by + jump, hit === s ? s : 0, 0);
      part(() => {
        const dome = [];
        for (let a = PI; a <= TAU + 0.01; a += PI / 12) dome.push([bx + Math.cos(a) * 10, by + jump + 3 + Math.sin(a) * 11]);
        poly(dome, (x, y) => (x < bx - 7 ? 0.6 : x < bx - 2 && y < by + jump ? 1 : x < bx + 3 ? 0.82 : x < bx + 7 ? 0.55 : 0.3));
        part(() => rect(bx - 11, by + jump + 3, 23, 3, (x, y) => (y < by + jump + 4 ? 0.85 : 0.4)), 1.6);
        part(() => ball(bx, by + jump - 9, 2.2, 2, 0.5, 1.2), 1.4);
      }, 2.2);
    }
    xf(tilt, 36, 60, 0, jump);
    // 叩き棒
    part(() => {
      seg(36, 25, 36 + hit * 6, 13, 1.1, 1.1, 0.55);
      ball(36 + hit * 6.5, 12, 3.2, 3.2, 0.35, 1.15);
    }, 2);
    // 本体
    part(() => ball(36, 42, 21, 20.5, 0.04, 0.78), 2.8);
    part(() => ell(36, 42, 16.5, 16, (x, y) => (x + y < 74 ? 1 : 0.55)), 1.8);
    part(() => {
      ell(36, 42, 14.5, 14, 0.82);
      ell(35.5, 41.5, 13.5, 13, 1);
    }, 1.6);
    for (let k = 0; k < 12; k++) {
      const a = k * PI / 6;
      const c = Math.cos(a), s = Math.sin(a);
      if (k % 3 === 0) line(36 + c * 9.6, 42 + s * 9.4, 36 + c * 11.8, 42 + s * 11.5, 2.2, 0);
      else dot(36 + c * 11.3, 42 + s * 11, 1.1, 0);
    }
    line(36, 42, 31, 38, 3.2, 0);
    line(36, 42, 42.4, 36.4, 2.2, 0);
    line(36, 42, 36 + Math.cos(ph) * 9, 42 + Math.sin(ph) * 9, 1.2, 0.2);
    part(() => ell(36, 42, 1.6, 1.6, 0.8), 1.6);
    path([[23, 36], [23.6, 33], [25, 30.6], [27.4, 28.6]], 2.2, 1);
    xf();
    // 振動の線
    if (ringing) {
      const u = (f % 3) * 1.2;
      for (const s of [-1, 1]) {
        part(() => arc(36 + s * (26 + u * 0.6), 34, s * 4, 13, -0.5, 0.5, 2, 1), 1.4);
        part(() => line(36 + s * (25 + u), 50, 36 + s * (28 + u), 53, 2, 1), 1.4);
      }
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
return alarm_bell_clock_mono;
}
]);
