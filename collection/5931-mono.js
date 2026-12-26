window.pixelBatch("5931-mono",[
function(){
const ship_chest_mono = (() => {
  // 船乗りの鉄金具箪笥 1bit 12fps 48コマ
  const W = 156, K = 2.25, O = 1.5;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const main = new Float32Array(W * W), layer = new Float32Array(W * W), mask = new Uint8Array(W * W);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const TAU = Math.PI * 2;
  const clamp = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { const c = clamp(v); return c * c * (3 - 2 * c); };
  const rnd = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  let buf = main, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // design point -> device pixel
  function dev(x, y) {
    const dx = x - OX, dy = y - OY;
    return [O + (OX + TX + dx * CA - dy * SA) * K, O + (OY + TY + dx * SA + dy * CA) * K];
  }
  function rot(a, ox, oy, fn, tx, ty) {
    const keep = [CA, SA, OX, OY, TX, TY];
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
    fn();
    [CA, SA, OX, OY, TX, TY] = keep;
  }
  // black rim along the edge of the current mask
  function edge(i, rim) {
    if (!mask[i - 1] || !mask[i + 1] || !mask[i - W] || !mask[i + W]) return true;
    if (rim < 2) return false;
    return !mask[i - 2] || !mask[i + 2] || !mask[i - 2 * W] || !mask[i + 2 * W] ||
      !mask[i - W - 1] || !mask[i - W + 1] || !mask[i + W - 1] || !mask[i + W + 1];
  }
  function shape(x0, y0, x1, y1, hit, tone, rim) {
    if (rim === undefined) rim = buf === layer ? 0 : 2;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, p[0]); c = Math.max(c, p[0]); b = Math.min(b, p[1]); d = Math.max(d, p[1]);
    }
    const xa = Math.max(2, Math.floor(a) - 1), xb = Math.min(W - 3, Math.ceil(c) + 1);
    const ya = Math.max(2, Math.floor(b) - 1), yb = Math.min(W - 3, Math.ceil(d) + 1);
    const isFn = typeof tone === "function";
    for (let y = ya; y <= yb; y++) {
      const gy = (y - O) / K - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const gx = (x - O) / K - OX - TX;
        const lx = OX + gx * CA + gy * SA, ly = OY - gx * SA + gy * CA;
        if (!hit(lx, ly)) continue;
        const i = y * W + x;
        const v = isFn ? tone(lx, ly, x, y) : tone;
        if (v === null) continue;
        mask[i] = 1;
        buf[i] = v;
      }
    }
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * W + x;
        if (mask[i] && rim > 0 && edge(i, rim)) buf[i] = 0;
      }
    }
    for (let y = ya; y <= yb; y++) mask.fill(0, y * W + xa, y * W + xb + 1);
  }
  // union of several shapes with one outline around the whole group
  function part(fn, rim) {
    layer.fill(-1);
    buf = layer;
    fn();
    buf = main;
    const w = rim === undefined ? 2 : rim;
    for (let i = 0; i < W * W; i++) mask[i] = layer[i] >= 0 ? 1 : 0;
    for (let i = 2 * W; i < W * W - 2 * W; i++) {
      if (mask[i]) main[i] = w > 0 && edge(i, w) ? 0 : layer[i];
    }
    mask.fill(0);
  }
  function E(cx, cy, rx, ry, tone, rim) {
    const t = Array.isArray(tone) ? (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return tone[0] + (tone[1] - tone[0]) * clamp((v + 0.45) / 1.3);
    } : tone;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      return nx * nx + ny * ny <= 1;
    }, t, rim);
  }
  // rectangle covering w x h cells; [lo, hi] shades it like an upright cylinder
  function R(x, y, w, h, tone, rim) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    const t = Array.isArray(tone) ? (lx) => {
      const u = (lx - x0) / w;
      return tone[0] + (tone[1] - tone[0]) * clamp(1 - Math.abs(u - 0.32) * 1.6);
    } : tone;
    shape(x0, y0, x1, y1, (lx, ly) => lx >= x0 && lx <= x1 && ly >= y0 && ly <= y1, t, rim);
  }
  // rounded box with a light top-left bevel and a shaded bottom-right bevel
  function B(x, y, w, h, tone, rad, rim) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, r = rad === undefined ? 2 : rad;
    const isFn = typeof tone === "function";
    shape(x0, y0, x1, y1, (lx, ly) => {
      if (lx < x0 || lx > x1 || ly < y0 || ly > y1) return false;
      const qx = Math.max(x0 + r - lx, lx - (x1 - r), 0), qy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      return qx * qx + qy * qy <= r * r + 0.3;
    }, (lx, ly, X, Y) => {
      const v = isFn ? tone(lx, ly, X, Y) : tone;
      if (ly < y0 + 2) return Math.min(1, v + 0.4);
      if (lx < x0 + 1.8) return Math.min(1, v + 0.25);
      if (ly > y1 - 2.2 || lx > x1 - 2.2) return Math.max(0.06, v - 0.28);
      return v;
    }, rim);
  }
  function P(pts, tone, rim) {
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside;
    }, tone, rim);
  }
  // tapered capsule; [lo, hi] lights its upper side
  function S(x0, y0, x1, y1, r0, r1, tone, rim) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    const near = (lx, ly) => {
      const t = clamp(((lx - x0) * ux + (ly - y0) * uy) / L2);
      return [x0 + t * ux - lx, y0 + t * uy - ly, r0 + (r1 - r0) * t];
    };
    const tn = Array.isArray(tone) ? (lx, ly) => {
      const q = near(lx, ly);
      return tone[0] + (tone[1] - tone[0]) * clamp(0.5 + (q[0] * 0.5 + q[1]) / q[2] * 0.7);
    } : tone;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly) => {
      const q = near(lx, ly);
      return q[0] * q[0] + q[1] * q[1] <= q[2] * q[2];
    }, tn, rim);
  }
  function dot(X, Y, v, w) {
    const x0 = Math.round(X - w / 2), y0 = Math.round(Y - w / 2);
    for (let j = 0; j < w; j++) {
      for (let i = 0; i < w; i++) {
        const x = x0 + i, y = y0 + j;
        if (x > 1 && y > 1 && x < W - 2 && y < W - 2) buf[y * W + x] = v;
      }
    }
  }
  function D(x, y, v, w) { const p = dev(x, y); dot(p[0], p[1], v, w || 2); }
  function L(x0, y0, x1, y1, v, w) {
    const a = dev(x0, y0), b = dev(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) dot(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, v, w || 2);
  }
  // four-point glint with a black halo, r in device pixels
  function spark(x, y, r) {
    if (r < 2) return;
    const p = dev(x, y), X = Math.round(p[0]), Y = Math.round(p[1]);
    for (let k = -r - 1; k <= r + 1; k++) { dot(X + k + 0.5, Y + 0.5, 0, 3); dot(X + 0.5, Y + k + 0.5, 0, 3); }
    for (let k = -r; k <= r; k++) { dot(X + k, Y, 1, 1); dot(X, Y + k, 1, 1); }
    dot(X + 0.5, Y + 0.5, 1, 3);
  }
  function flush() {
    px.fill(0);
    for (let y = 1; y < W - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x, v = main[i];
        if (v >= 0) px[i] = v > THR[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
        else if (main[i - 1] >= 0 || main[i + 1] >= 0 || main[i - W] >= 0 || main[i + W] >= 0 ||
          main[i - W - 1] >= 0 || main[i - W + 1] >= 0 || main[i + W - 1] >= 0 || main[i + W + 1] >= 0) px[i] = BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  function scene(f, t, ph) {
  const open = t < 0.35 ? 0 : t < 0.55 ? ease((t - 0.35) / 0.2) : t < 0.82 ? 1 : 1 - ease((t - 0.82) / 0.16);
  const spin = ease(t / 0.33) * Math.PI;
  B(9, 55, 11, 7, 0.15, 1); B(48, 55, 11, 7, 0.15, 1);
  const grain = (x, y) => (Math.abs(Math.sin(y * 0.8 + Math.sin(x * 0.16) * 1.6)) < 0.17 ? 0.3 : 0.8);
  B(6, 10, 56, 47, grain, 2);
  R(8, 24, 52, 2, 0.1, 0); R(8, 26, 52, 1, 1, 0);
  R(33, 27, 2, 28, 0.1, 0);
  // 鉄金具（透かし）
  const iron = (x, y, w, h) => {
    B(x, y, w, h, 0.14, 1);
    for (let j = y + 2; j < y + h - 1.5; j += 3) for (let i = x + 2.2; i < x + w - 1.5; i += 3) { D(i, j, 1, 3); D(i, j, 0, 1); }
  };
  iron(6, 10, 13, 8); iron(49, 10, 13, 8);
  iron(6, 49, 13, 8); iron(49, 49, 13, 8);
  iron(24, 10, 20, 5);
  iron(6, 23, 8, 6); iron(54, 23, 8, 6);
  for (const x of [19, 49]) { R(x - 6, 17, 13, 3, 0.25); E(x, 20.5, 3, 2.2, 0.8); E(x, 20, 1.2, 0.8, 0, 0); }
  // 丸い錠前
  E(20, 40, 11.5, 11.5, [0.1, 0.55]);
  E(20, 40, 8.5, 8.5, 0.92, 1);
  for (let k = 0; k < 4; k++) {
    const a = spin + k * Math.PI / 4;
    L(20 - Math.cos(a) * 8, 40 - Math.sin(a) * 8, 20 + Math.cos(a) * 8, 40 + Math.sin(a) * 8, k === 0 ? 0 : 0.2, k === 0 ? 4 : 2);
  }
  for (let k = 0; k < 8; k++) D(20 + Math.cos(k * TAU / 8 + 0.39) * 10, 40 + Math.sin(k * TAU / 8 + 0.39) * 10, 1, 2);
  E(20, 40, 3.8, 3.8, [0.4, 1]);
  E(20, 39.5, 1.1, 1.1, 0, 0); R(19.8, 40, 1, 2.6, 0, 0);
  // 小扉の中
  R(38, 30, 18, 22, 0.04);
  if (open > 0) {
    R(40, 32, 14, 18, 0.3, 0);
    E(47, 47, 7, 4, [0.5, 1]); E(44, 43, 3, 3, [0.5, 1]); E(50, 42, 3.5, 3.5, [0.5, 1]);
    E(46, 35.5, 3, 2.5, [0.5, 1]);
    R(40, 38, 14, 1, 0, 0);
  }
  const dw = 18 - open * 13;
  const x1 = 55.5, x0 = x1 - dw, skew = open * 3;
  P([[x0, 30 - skew], [x1, 29.6], [x1, 51.6], [x0, 51.4 + skew]], grain);
  R(x0 + 0.5, 33, dw - 0.5, 3, 0.15); R(x0 + 0.5, 46, dw - 0.5, 3, 0.15);
  E(x0 + 3, 41, 2, 2.6, 0.2);
  for (let i = x0 + 2; i < x1 - 1; i += 4) { D(i, 34, 1, 2); D(i, 47, 1, 2); }
  if (open > 0.6) {
    spark(42, 33, f % 8 < 4 ? 5 : 8);
    if (f % 12 < 6) spark(48, 41, 4);
  }
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    main.fill(-1);
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return ship_chest_mono;
},
function(){
const jelly_pouch_mono = (() => {
  // 飲むゼリーのパウチ 1bit 12fps 48コマ
  const W = 156, K = 2.25, O = 1.5;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const main = new Float32Array(W * W), layer = new Float32Array(W * W), mask = new Uint8Array(W * W);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const TAU = Math.PI * 2;
  const clamp = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { const c = clamp(v); return c * c * (3 - 2 * c); };
  const rnd = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  let buf = main, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // design point -> device pixel
  function dev(x, y) {
    const dx = x - OX, dy = y - OY;
    return [O + (OX + TX + dx * CA - dy * SA) * K, O + (OY + TY + dx * SA + dy * CA) * K];
  }
  function rot(a, ox, oy, fn, tx, ty) {
    const keep = [CA, SA, OX, OY, TX, TY];
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
    fn();
    [CA, SA, OX, OY, TX, TY] = keep;
  }
  // black rim along the edge of the current mask
  function edge(i, rim) {
    if (!mask[i - 1] || !mask[i + 1] || !mask[i - W] || !mask[i + W]) return true;
    if (rim < 2) return false;
    return !mask[i - 2] || !mask[i + 2] || !mask[i - 2 * W] || !mask[i + 2 * W] ||
      !mask[i - W - 1] || !mask[i - W + 1] || !mask[i + W - 1] || !mask[i + W + 1];
  }
  function shape(x0, y0, x1, y1, hit, tone, rim) {
    if (rim === undefined) rim = buf === layer ? 0 : 2;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, p[0]); c = Math.max(c, p[0]); b = Math.min(b, p[1]); d = Math.max(d, p[1]);
    }
    const xa = Math.max(2, Math.floor(a) - 1), xb = Math.min(W - 3, Math.ceil(c) + 1);
    const ya = Math.max(2, Math.floor(b) - 1), yb = Math.min(W - 3, Math.ceil(d) + 1);
    const isFn = typeof tone === "function";
    for (let y = ya; y <= yb; y++) {
      const gy = (y - O) / K - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const gx = (x - O) / K - OX - TX;
        const lx = OX + gx * CA + gy * SA, ly = OY - gx * SA + gy * CA;
        if (!hit(lx, ly)) continue;
        const i = y * W + x;
        const v = isFn ? tone(lx, ly, x, y) : tone;
        if (v === null) continue;
        mask[i] = 1;
        buf[i] = v;
      }
    }
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * W + x;
        if (mask[i] && rim > 0 && edge(i, rim)) buf[i] = 0;
      }
    }
    for (let y = ya; y <= yb; y++) mask.fill(0, y * W + xa, y * W + xb + 1);
  }
  // union of several shapes with one outline around the whole group
  function part(fn, rim) {
    layer.fill(-1);
    buf = layer;
    fn();
    buf = main;
    const w = rim === undefined ? 2 : rim;
    for (let i = 0; i < W * W; i++) mask[i] = layer[i] >= 0 ? 1 : 0;
    for (let i = 2 * W; i < W * W - 2 * W; i++) {
      if (mask[i]) main[i] = w > 0 && edge(i, w) ? 0 : layer[i];
    }
    mask.fill(0);
  }
  function E(cx, cy, rx, ry, tone, rim) {
    const t = Array.isArray(tone) ? (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return tone[0] + (tone[1] - tone[0]) * clamp((v + 0.45) / 1.3);
    } : tone;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      return nx * nx + ny * ny <= 1;
    }, t, rim);
  }
  // rectangle covering w x h cells; [lo, hi] shades it like an upright cylinder
  function R(x, y, w, h, tone, rim) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    const t = Array.isArray(tone) ? (lx) => {
      const u = (lx - x0) / w;
      return tone[0] + (tone[1] - tone[0]) * clamp(1 - Math.abs(u - 0.32) * 1.6);
    } : tone;
    shape(x0, y0, x1, y1, (lx, ly) => lx >= x0 && lx <= x1 && ly >= y0 && ly <= y1, t, rim);
  }
  // rounded box with a light top-left bevel and a shaded bottom-right bevel
  function B(x, y, w, h, tone, rad, rim) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, r = rad === undefined ? 2 : rad;
    const isFn = typeof tone === "function";
    shape(x0, y0, x1, y1, (lx, ly) => {
      if (lx < x0 || lx > x1 || ly < y0 || ly > y1) return false;
      const qx = Math.max(x0 + r - lx, lx - (x1 - r), 0), qy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      return qx * qx + qy * qy <= r * r + 0.3;
    }, (lx, ly, X, Y) => {
      const v = isFn ? tone(lx, ly, X, Y) : tone;
      if (ly < y0 + 2) return Math.min(1, v + 0.4);
      if (lx < x0 + 1.8) return Math.min(1, v + 0.25);
      if (ly > y1 - 2.2 || lx > x1 - 2.2) return Math.max(0.06, v - 0.28);
      return v;
    }, rim);
  }
  function P(pts, tone, rim) {
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside;
    }, tone, rim);
  }
  // tapered capsule; [lo, hi] lights its upper side
  function S(x0, y0, x1, y1, r0, r1, tone, rim) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    const near = (lx, ly) => {
      const t = clamp(((lx - x0) * ux + (ly - y0) * uy) / L2);
      return [x0 + t * ux - lx, y0 + t * uy - ly, r0 + (r1 - r0) * t];
    };
    const tn = Array.isArray(tone) ? (lx, ly) => {
      const q = near(lx, ly);
      return tone[0] + (tone[1] - tone[0]) * clamp(0.5 + (q[0] * 0.5 + q[1]) / q[2] * 0.7);
    } : tone;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly) => {
      const q = near(lx, ly);
      return q[0] * q[0] + q[1] * q[1] <= q[2] * q[2];
    }, tn, rim);
  }
  function dot(X, Y, v, w) {
    const x0 = Math.round(X - w / 2), y0 = Math.round(Y - w / 2);
    for (let j = 0; j < w; j++) {
      for (let i = 0; i < w; i++) {
        const x = x0 + i, y = y0 + j;
        if (x > 1 && y > 1 && x < W - 2 && y < W - 2) buf[y * W + x] = v;
      }
    }
  }
  function D(x, y, v, w) { const p = dev(x, y); dot(p[0], p[1], v, w || 2); }
  function L(x0, y0, x1, y1, v, w) {
    const a = dev(x0, y0), b = dev(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) dot(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, v, w || 2);
  }
  // four-point glint with a black halo, r in device pixels
  function spark(x, y, r) {
    if (r < 2) return;
    const p = dev(x, y), X = Math.round(p[0]), Y = Math.round(p[1]);
    for (let k = -r - 1; k <= r + 1; k++) { dot(X + k + 0.5, Y + 0.5, 0, 3); dot(X + 0.5, Y + k + 0.5, 0, 3); }
    for (let k = -r; k <= r; k++) { dot(X + k, Y, 1, 1); dot(X, Y + k, 1, 1); }
    dot(X + 0.5, Y + 0.5, 1, 3);
  }
  function flush() {
    px.fill(0);
    for (let y = 1; y < W - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x, v = main[i];
        if (v >= 0) px[i] = v > THR[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
        else if (main[i - 1] >= 0 || main[i + 1] >= 0 || main[i - W] >= 0 || main[i + W] >= 0 ||
          main[i - W - 1] >= 0 || main[i - W + 1] >= 0 || main[i + W - 1] >= 0 || main[i + W + 1] >= 0) px[i] = BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  function scene(f, t, ph) {
  const sq = ease(Math.sin(ph) * 1.4);
  const lip = sq * 3;
  const half = (y) => {
    const u = (y - 22) / 39;
    let w = u < 0.12 ? 9 + Math.max(0, u) / 0.12 * 7 : 16 - (u > 0.9 ? 1 : 0);
    w -= sq * 6 * Math.max(0, 1 - Math.abs(u - 0.5) / 0.3);
    return w;
  };
  const left = [], right = [];
  for (let y = 22; y <= 61; y += 1) { left.push([34 - half(y), y]); right.unshift([34 + half(y), y]); }
  P(left.concat(right), (x, y) => {
    const u = (x - 34) / half(y);
    const green = y > 33 && y < 54;
    let v = u < -0.72 ? 0.7 : u < -0.45 ? 1 : u < 0.3 ? 0.86 : u < 0.7 ? 0.62 : 0.35;
    if (green) v = u < -0.72 ? 0.25 : u < -0.45 ? 0.9 : u < 0.3 ? 0.4 : u < 0.7 ? 0.25 : 0.1;
    return v;
  });
  L(34 - half(33) + 1, 33, 34 + half(33) - 1, 33, 0, 2); L(34 - half(54) + 1, 54, 34 + half(54) - 1, 54, 0, 2);
  R(21, 58, 27, 1, 0.1, 0);
  for (let x = 22; x < 47; x += 3) L(x, 59, x, 61, 0.2, 1);
  // 果実のマーク
  E(34, 44, 7.4 - sq * 2, 7.2, [0.55, 1]);
  E(37.5, 36.5, 4, 2.2, 0.8);
  L(34, 37.5, 37, 36, 0, 1);
  E(32 + sq, 41, 1.6, 1.4, 1, 0);
  for (const q of [[35, 46], [37, 43], [32, 48]]) D(q[0], q[1], 0, 2);
  if (sq > 0.3) {
    L(23 + sq * 5, 39, 27 + sq * 2, 44, 0, 2);
    L(45 - sq * 5, 39, 41 - sq * 2, 44, 0, 2);
    L(24 + sq * 5, 49, 28 + sq * 2, 46, 0, 2);
    for (const s of [-1, 1]) for (const dy of [-6, 0, 6]) {
      const x = 34 + s * (20 + (1 - sq) * 2);
      L(x, 44 + dy, x + s * 4.5, 44 + dy * 1.4, 0.1, 2);
    }
  }
  // 白いねじ口
  R(28, 14, 12, 9, [0.45, 1]);
  for (let x = 30; x < 39; x += 2.6) L(x, 14.5, x, 19, 0, 1);
  R(26, 20, 16, 3, (x) => (x < 36 ? 0.95 : 0.6));
  E(34, 13.5, 6, 2.2, 0.55);
  if (lip > 0.3) {
    E(34, 12 - lip, 3 + lip * 0.5, 1.5 + lip, [0.2, 0.8]);
    D(32.5, 11 - lip, 1, 3);
  }
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    main.fill(-1);
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return jelly_pouch_mono;
},
function(){
const sand_mill_toy_mono = (() => {
  // 砂で回る水車玩具 1bit 12fps 48コマ
  const W = 156, K = 2.25, O = 1.5;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const main = new Float32Array(W * W), layer = new Float32Array(W * W), mask = new Uint8Array(W * W);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const TAU = Math.PI * 2;
  const clamp = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { const c = clamp(v); return c * c * (3 - 2 * c); };
  const rnd = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  let buf = main, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // design point -> device pixel
  function dev(x, y) {
    const dx = x - OX, dy = y - OY;
    return [O + (OX + TX + dx * CA - dy * SA) * K, O + (OY + TY + dx * SA + dy * CA) * K];
  }
  function rot(a, ox, oy, fn, tx, ty) {
    const keep = [CA, SA, OX, OY, TX, TY];
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
    fn();
    [CA, SA, OX, OY, TX, TY] = keep;
  }
  // black rim along the edge of the current mask
  function edge(i, rim) {
    if (!mask[i - 1] || !mask[i + 1] || !mask[i - W] || !mask[i + W]) return true;
    if (rim < 2) return false;
    return !mask[i - 2] || !mask[i + 2] || !mask[i - 2 * W] || !mask[i + 2 * W] ||
      !mask[i - W - 1] || !mask[i - W + 1] || !mask[i + W - 1] || !mask[i + W + 1];
  }
  function shape(x0, y0, x1, y1, hit, tone, rim) {
    if (rim === undefined) rim = buf === layer ? 0 : 2;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, p[0]); c = Math.max(c, p[0]); b = Math.min(b, p[1]); d = Math.max(d, p[1]);
    }
    const xa = Math.max(2, Math.floor(a) - 1), xb = Math.min(W - 3, Math.ceil(c) + 1);
    const ya = Math.max(2, Math.floor(b) - 1), yb = Math.min(W - 3, Math.ceil(d) + 1);
    const isFn = typeof tone === "function";
    for (let y = ya; y <= yb; y++) {
      const gy = (y - O) / K - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const gx = (x - O) / K - OX - TX;
        const lx = OX + gx * CA + gy * SA, ly = OY - gx * SA + gy * CA;
        if (!hit(lx, ly)) continue;
        const i = y * W + x;
        const v = isFn ? tone(lx, ly, x, y) : tone;
        if (v === null) continue;
        mask[i] = 1;
        buf[i] = v;
      }
    }
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * W + x;
        if (mask[i] && rim > 0 && edge(i, rim)) buf[i] = 0;
      }
    }
    for (let y = ya; y <= yb; y++) mask.fill(0, y * W + xa, y * W + xb + 1);
  }
  // union of several shapes with one outline around the whole group
  function part(fn, rim) {
    layer.fill(-1);
    buf = layer;
    fn();
    buf = main;
    const w = rim === undefined ? 2 : rim;
    for (let i = 0; i < W * W; i++) mask[i] = layer[i] >= 0 ? 1 : 0;
    for (let i = 2 * W; i < W * W - 2 * W; i++) {
      if (mask[i]) main[i] = w > 0 && edge(i, w) ? 0 : layer[i];
    }
    mask.fill(0);
  }
  function E(cx, cy, rx, ry, tone, rim) {
    const t = Array.isArray(tone) ? (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return tone[0] + (tone[1] - tone[0]) * clamp((v + 0.45) / 1.3);
    } : tone;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      return nx * nx + ny * ny <= 1;
    }, t, rim);
  }
  // rectangle covering w x h cells; [lo, hi] shades it like an upright cylinder
  function R(x, y, w, h, tone, rim) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    const t = Array.isArray(tone) ? (lx) => {
      const u = (lx - x0) / w;
      return tone[0] + (tone[1] - tone[0]) * clamp(1 - Math.abs(u - 0.32) * 1.6);
    } : tone;
    shape(x0, y0, x1, y1, (lx, ly) => lx >= x0 && lx <= x1 && ly >= y0 && ly <= y1, t, rim);
  }
  // rounded box with a light top-left bevel and a shaded bottom-right bevel
  function B(x, y, w, h, tone, rad, rim) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, r = rad === undefined ? 2 : rad;
    const isFn = typeof tone === "function";
    shape(x0, y0, x1, y1, (lx, ly) => {
      if (lx < x0 || lx > x1 || ly < y0 || ly > y1) return false;
      const qx = Math.max(x0 + r - lx, lx - (x1 - r), 0), qy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      return qx * qx + qy * qy <= r * r + 0.3;
    }, (lx, ly, X, Y) => {
      const v = isFn ? tone(lx, ly, X, Y) : tone;
      if (ly < y0 + 2) return Math.min(1, v + 0.4);
      if (lx < x0 + 1.8) return Math.min(1, v + 0.25);
      if (ly > y1 - 2.2 || lx > x1 - 2.2) return Math.max(0.06, v - 0.28);
      return v;
    }, rim);
  }
  function P(pts, tone, rim) {
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside;
    }, tone, rim);
  }
  // tapered capsule; [lo, hi] lights its upper side
  function S(x0, y0, x1, y1, r0, r1, tone, rim) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    const near = (lx, ly) => {
      const t = clamp(((lx - x0) * ux + (ly - y0) * uy) / L2);
      return [x0 + t * ux - lx, y0 + t * uy - ly, r0 + (r1 - r0) * t];
    };
    const tn = Array.isArray(tone) ? (lx, ly) => {
      const q = near(lx, ly);
      return tone[0] + (tone[1] - tone[0]) * clamp(0.5 + (q[0] * 0.5 + q[1]) / q[2] * 0.7);
    } : tone;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly) => {
      const q = near(lx, ly);
      return q[0] * q[0] + q[1] * q[1] <= q[2] * q[2];
    }, tn, rim);
  }
  function dot(X, Y, v, w) {
    const x0 = Math.round(X - w / 2), y0 = Math.round(Y - w / 2);
    for (let j = 0; j < w; j++) {
      for (let i = 0; i < w; i++) {
        const x = x0 + i, y = y0 + j;
        if (x > 1 && y > 1 && x < W - 2 && y < W - 2) buf[y * W + x] = v;
      }
    }
  }
  function D(x, y, v, w) { const p = dev(x, y); dot(p[0], p[1], v, w || 2); }
  function L(x0, y0, x1, y1, v, w) {
    const a = dev(x0, y0), b = dev(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) dot(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, v, w || 2);
  }
  // four-point glint with a black halo, r in device pixels
  function spark(x, y, r) {
    if (r < 2) return;
    const p = dev(x, y), X = Math.round(p[0]), Y = Math.round(p[1]);
    for (let k = -r - 1; k <= r + 1; k++) { dot(X + k + 0.5, Y + 0.5, 0, 3); dot(X + 0.5, Y + k + 0.5, 0, 3); }
    for (let k = -r; k <= r; k++) { dot(X + k, Y, 1, 1); dot(X, Y + k, 1, 1); }
    dot(X + 0.5, Y + 0.5, 1, 3);
  }
  function flush() {
    px.fill(0);
    for (let y = 1; y < W - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x, v = main[i];
        if (v >= 0) px[i] = v > THR[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
        else if (main[i - 1] >= 0 || main[i + 1] >= 0 || main[i - W] >= 0 || main[i + W] >= 0 ||
          main[i - W - 1] >= 0 || main[i - W + 1] >= 0 || main[i + W - 1] >= 0 || main[i + W + 1] >= 0) px[i] = BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  function scene(f, t, ph) {
  const wood = (x, y) => (Math.abs(Math.sin(x * 2.1 + Math.sin(y * 0.3) * 2)) < 0.22 ? 0.2 : 0.68);
  // 木の支柱と梁
  part(() => { R(8, 14, 5, 42, wood); R(55, 14, 5, 42, wood); E(10, 13, 3.5, 3.5, [0.3, 1]); E(57, 13, 3.5, 3.5, [0.3, 1]); });
  R(12, 15, 44, 3, (x, y) => (y < 16 ? 0.85 : 0.45));
  // 漏斗
  P([[18, 8], [48, 8], [36, 21], [30, 21]], (x) => (x < 25 ? 0.75 : x < 34 ? 0.5 : x < 41 ? 0.3 : 0.14));
  L(22, 10, 30, 19, 1, 2);
  R(30, 20, 7, 4, (x) => (x < 33 ? 0.6 : 0.2));
  E(33, 8, 15, 3.2, 0.3);
  E(33, 8, 12, 2.1, (x, y, X, Y) => (rnd(X, Y) > 0.7 ? 0 : 1), 1);
  // 水車
  const cx = 37, cy = 40;
  S(cx, cy, 55, cy, 2, 2, 0.45);
  for (let k = 0; k < 6; k++) {
    const a = t * TAU + k * TAU / 6;
    const c = Math.cos(a), s = Math.sin(a);
    const x = cx + c * 9, y = cy + s * 9;
    S(cx, cy, x, y, 1.6, 1.6, 0.25, 1);
    P([[x, y], [x + c * 3, y + s * 3], [x + c * 3 - s * 6, y + s * 3 + c * 6], [x - s * 4, y + c * 4]], k % 2 ? 0.75 : 0.35);
  }
  E(cx, cy, 5.2, 5.2, [0.15, 0.8]);
  E(cx, cy, 2.2, 2.2, [0.5, 1], 1);
  // 落ちる砂
  R(31.3, 24, 2.6, 10, (x, y) => (((y - f) % 4) + 4) % 4 < 2 ? 1 : 0.55, 1);
  for (const s of [-1, 1]) D(32.5 + s * (3 + f % 4), 31 + f % 4, 0.8, 2);
  for (let k = 0; k < 7; k++) {
    const u = ((f * 2 + k * 7) % 24) / 24;
    D(27 - u * 5 + (k % 3), 34 + u * u * 20, k % 2 ? 0.9 : 0.1, 2);
    D(26 - u * 3 + (k % 2), 36 + u * u * 17, 0.1, 2);
  }
  // 砂の山と受け皿
  P([[13, 56], [21, 52], [27, 47], [33, 51], [44, 54], [52, 56]], (x, y, X, Y) => {
    const v = x < 26 ? 0.95 : x < 34 ? 0.72 : 0.55;
    return rnd(X, Y) > 0.86 ? (v > 0.8 ? 0 : 1) : v;
  });
  P([[6, 55], [62, 55], [57, 62], [11, 62]], (x, y) => (y < 57 ? 0.9 : Math.abs(Math.sin(y * 2 + Math.sin(x * 0.3))) < 0.25 ? 0.12 : x < 34 ? 0.6 : 0.42));
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    main.fill(-1);
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return sand_mill_toy_mono;
},
function(){
const drone_race_gate_mono = (() => {
  // ドローン競走の光る門 1bit 12fps 48コマ
  const W = 156, K = 2.25, O = 1.5;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const main = new Float32Array(W * W), layer = new Float32Array(W * W), mask = new Uint8Array(W * W);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const TAU = Math.PI * 2;
  const clamp = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { const c = clamp(v); return c * c * (3 - 2 * c); };
  const rnd = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  let buf = main, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // design point -> device pixel
  function dev(x, y) {
    const dx = x - OX, dy = y - OY;
    return [O + (OX + TX + dx * CA - dy * SA) * K, O + (OY + TY + dx * SA + dy * CA) * K];
  }
  function rot(a, ox, oy, fn, tx, ty) {
    const keep = [CA, SA, OX, OY, TX, TY];
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
    fn();
    [CA, SA, OX, OY, TX, TY] = keep;
  }
  // black rim along the edge of the current mask
  function edge(i, rim) {
    if (!mask[i - 1] || !mask[i + 1] || !mask[i - W] || !mask[i + W]) return true;
    if (rim < 2) return false;
    return !mask[i - 2] || !mask[i + 2] || !mask[i - 2 * W] || !mask[i + 2 * W] ||
      !mask[i - W - 1] || !mask[i - W + 1] || !mask[i + W - 1] || !mask[i + W + 1];
  }
  function shape(x0, y0, x1, y1, hit, tone, rim) {
    if (rim === undefined) rim = buf === layer ? 0 : 2;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, p[0]); c = Math.max(c, p[0]); b = Math.min(b, p[1]); d = Math.max(d, p[1]);
    }
    const xa = Math.max(2, Math.floor(a) - 1), xb = Math.min(W - 3, Math.ceil(c) + 1);
    const ya = Math.max(2, Math.floor(b) - 1), yb = Math.min(W - 3, Math.ceil(d) + 1);
    const isFn = typeof tone === "function";
    for (let y = ya; y <= yb; y++) {
      const gy = (y - O) / K - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const gx = (x - O) / K - OX - TX;
        const lx = OX + gx * CA + gy * SA, ly = OY - gx * SA + gy * CA;
        if (!hit(lx, ly)) continue;
        const i = y * W + x;
        const v = isFn ? tone(lx, ly, x, y) : tone;
        if (v === null) continue;
        mask[i] = 1;
        buf[i] = v;
      }
    }
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * W + x;
        if (mask[i] && rim > 0 && edge(i, rim)) buf[i] = 0;
      }
    }
    for (let y = ya; y <= yb; y++) mask.fill(0, y * W + xa, y * W + xb + 1);
  }
  // union of several shapes with one outline around the whole group
  function part(fn, rim) {
    layer.fill(-1);
    buf = layer;
    fn();
    buf = main;
    const w = rim === undefined ? 2 : rim;
    for (let i = 0; i < W * W; i++) mask[i] = layer[i] >= 0 ? 1 : 0;
    for (let i = 2 * W; i < W * W - 2 * W; i++) {
      if (mask[i]) main[i] = w > 0 && edge(i, w) ? 0 : layer[i];
    }
    mask.fill(0);
  }
  function E(cx, cy, rx, ry, tone, rim) {
    const t = Array.isArray(tone) ? (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return tone[0] + (tone[1] - tone[0]) * clamp((v + 0.45) / 1.3);
    } : tone;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      return nx * nx + ny * ny <= 1;
    }, t, rim);
  }
  // rectangle covering w x h cells; [lo, hi] shades it like an upright cylinder
  function R(x, y, w, h, tone, rim) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    const t = Array.isArray(tone) ? (lx) => {
      const u = (lx - x0) / w;
      return tone[0] + (tone[1] - tone[0]) * clamp(1 - Math.abs(u - 0.32) * 1.6);
    } : tone;
    shape(x0, y0, x1, y1, (lx, ly) => lx >= x0 && lx <= x1 && ly >= y0 && ly <= y1, t, rim);
  }
  // rounded box with a light top-left bevel and a shaded bottom-right bevel
  function B(x, y, w, h, tone, rad, rim) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, r = rad === undefined ? 2 : rad;
    const isFn = typeof tone === "function";
    shape(x0, y0, x1, y1, (lx, ly) => {
      if (lx < x0 || lx > x1 || ly < y0 || ly > y1) return false;
      const qx = Math.max(x0 + r - lx, lx - (x1 - r), 0), qy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      return qx * qx + qy * qy <= r * r + 0.3;
    }, (lx, ly, X, Y) => {
      const v = isFn ? tone(lx, ly, X, Y) : tone;
      if (ly < y0 + 2) return Math.min(1, v + 0.4);
      if (lx < x0 + 1.8) return Math.min(1, v + 0.25);
      if (ly > y1 - 2.2 || lx > x1 - 2.2) return Math.max(0.06, v - 0.28);
      return v;
    }, rim);
  }
  function P(pts, tone, rim) {
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside;
    }, tone, rim);
  }
  // tapered capsule; [lo, hi] lights its upper side
  function S(x0, y0, x1, y1, r0, r1, tone, rim) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    const near = (lx, ly) => {
      const t = clamp(((lx - x0) * ux + (ly - y0) * uy) / L2);
      return [x0 + t * ux - lx, y0 + t * uy - ly, r0 + (r1 - r0) * t];
    };
    const tn = Array.isArray(tone) ? (lx, ly) => {
      const q = near(lx, ly);
      return tone[0] + (tone[1] - tone[0]) * clamp(0.5 + (q[0] * 0.5 + q[1]) / q[2] * 0.7);
    } : tone;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly) => {
      const q = near(lx, ly);
      return q[0] * q[0] + q[1] * q[1] <= q[2] * q[2];
    }, tn, rim);
  }
  function dot(X, Y, v, w) {
    const x0 = Math.round(X - w / 2), y0 = Math.round(Y - w / 2);
    for (let j = 0; j < w; j++) {
      for (let i = 0; i < w; i++) {
        const x = x0 + i, y = y0 + j;
        if (x > 1 && y > 1 && x < W - 2 && y < W - 2) buf[y * W + x] = v;
      }
    }
  }
  function D(x, y, v, w) { const p = dev(x, y); dot(p[0], p[1], v, w || 2); }
  function L(x0, y0, x1, y1, v, w) {
    const a = dev(x0, y0), b = dev(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) dot(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, v, w || 2);
  }
  // four-point glint with a black halo, r in device pixels
  function spark(x, y, r) {
    if (r < 2) return;
    const p = dev(x, y), X = Math.round(p[0]), Y = Math.round(p[1]);
    for (let k = -r - 1; k <= r + 1; k++) { dot(X + k + 0.5, Y + 0.5, 0, 3); dot(X + 0.5, Y + k + 0.5, 0, 3); }
    for (let k = -r; k <= r; k++) { dot(X + k, Y, 1, 1); dot(X, Y + k, 1, 1); }
    dot(X + 0.5, Y + 0.5, 1, 3);
  }
  function flush() {
    px.fill(0);
    for (let y = 1; y < W - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x, v = main[i];
        if (v >= 0) px[i] = v > THR[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
        else if (main[i - 1] >= 0 || main[i + 1] >= 0 || main[i - W] >= 0 || main[i + W] >= 0 ||
          main[i - W - 1] >= 0 || main[i - W + 1] >= 0 || main[i + W - 1] >= 0 || main[i + W + 1] >= 0) px[i] = BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  function scene(f, t, ph) {
  const blink = Math.floor(f / 6) % 2;
  const dx = 34 - 14 * Math.cos(ph);
  const front = Math.sin(ph) >= 0;
  const drone = (s) => {
    const y = 34 - Math.sin(ph) * 3 + Math.sin(ph * 2) * 2;
    rot(front ? 0.28 : -0.22, dx, y, () => {
      S(dx - 9 * s, y - 3 * s, dx + 9 * s, y - 3 * s, 1.3, 1.3, 0.35);
      for (const side of [-1, 1]) R(dx + side * 9 * s - 1.3, y - 6 * s, 3, 4 * s + 1, 0.7);
      E(dx, y, 8 * s, 4.8 * s, [0.05, 0.7]);
      E(dx + 2 * s, y - 2 * s, 3.6 * s, 2.7 * s, [0.6, 1]);
      D(dx - 4 * s, y - 1, 1, 3);
      for (const side of [-1, 1]) {
        S(dx + side * 5 * s, y + 4 * s, dx + side * 6 * s, y + 6.5 * s, 0.9, 0.9, 0.5);
        const w = (f % 2 ? 6 : 3.5) * s;
        E(dx + side * 9 * s, y - 7 * s, w, 1.1 * s + 0.2, f % 2 ? 0.85 : 0.55, 1);
      }
    });
  };
  const trail = () => {
    for (let k = 2; k <= 11; k++) {
      const a = ph - k * 0.12;
      if (Math.sin(a) >= 0 !== front) continue;
      const x = 34 - 14 * Math.cos(a), y = 34 - Math.sin(a) * 3 + Math.sin(a * 2) * 2;
      D(x, y, 1, k < 5 ? 5 : k < 8 ? 3 : 2);
      if (k < 7) { D(x, y - 3, 0.9, 2); D(x, y + 4, 0.9, 2); }
    }
  };
  if (!front) { trail(); drone(0.68); }
  // 光る四角い門
  part(() => {
    for (const s of [[10, 9, 10, 55], [10, 9, 58, 9], [58, 9, 58, 55]]) S(s[0], s[1], s[2], s[3], 3.2, 3.2, 0.15);
  });
  const tube = (x0, y0, x1, y1) => {
    L(x0, y0, x1, y1, 1, blink ? 6 : 4);
    if (!blink) L(x0, y0, x1, y1, 0.5, 1);
  };
  tube(10, 10, 10, 53); tube(58, 10, 58, 53); tube(12, 9, 56, 9);
  for (const c of [[10, 9], [58, 9]]) { E(c[0], c[1], 4.2, 4.2, [0.1, 0.7]); E(c[0], c[1], 2, 2, blink ? 1 : 0.35, 1); }
  B(6, 54, 10, 8, 0.45, 2); B(52, 54, 10, 8, 0.45, 2);
  R(8, 57, 5, 2.4, blink ? 1 : 0.15); R(55, 57, 5, 2.4, blink ? 0.15 : 1);
  if (front) { trail(); drone(1); }
  for (let x = 16; x <= 52; x += 6) D(x + (blink ? 3 : 0), 60, 0.9, 3);
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    main.fill(-1);
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return drone_race_gate_mono;
},
function(){
const black_forest_cake_mono = (() => {
  // 黒い森のさくらんぼケーキ 1bit 12fps 48コマ
  const W = 156, K = 2.25, O = 1.5;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const main = new Float32Array(W * W), layer = new Float32Array(W * W), mask = new Uint8Array(W * W);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const TAU = Math.PI * 2;
  const clamp = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { const c = clamp(v); return c * c * (3 - 2 * c); };
  const rnd = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  let buf = main, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // design point -> device pixel
  function dev(x, y) {
    const dx = x - OX, dy = y - OY;
    return [O + (OX + TX + dx * CA - dy * SA) * K, O + (OY + TY + dx * SA + dy * CA) * K];
  }
  function rot(a, ox, oy, fn, tx, ty) {
    const keep = [CA, SA, OX, OY, TX, TY];
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
    fn();
    [CA, SA, OX, OY, TX, TY] = keep;
  }
  // black rim along the edge of the current mask
  function edge(i, rim) {
    if (!mask[i - 1] || !mask[i + 1] || !mask[i - W] || !mask[i + W]) return true;
    if (rim < 2) return false;
    return !mask[i - 2] || !mask[i + 2] || !mask[i - 2 * W] || !mask[i + 2 * W] ||
      !mask[i - W - 1] || !mask[i - W + 1] || !mask[i + W - 1] || !mask[i + W + 1];
  }
  function shape(x0, y0, x1, y1, hit, tone, rim) {
    if (rim === undefined) rim = buf === layer ? 0 : 2;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, p[0]); c = Math.max(c, p[0]); b = Math.min(b, p[1]); d = Math.max(d, p[1]);
    }
    const xa = Math.max(2, Math.floor(a) - 1), xb = Math.min(W - 3, Math.ceil(c) + 1);
    const ya = Math.max(2, Math.floor(b) - 1), yb = Math.min(W - 3, Math.ceil(d) + 1);
    const isFn = typeof tone === "function";
    for (let y = ya; y <= yb; y++) {
      const gy = (y - O) / K - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const gx = (x - O) / K - OX - TX;
        const lx = OX + gx * CA + gy * SA, ly = OY - gx * SA + gy * CA;
        if (!hit(lx, ly)) continue;
        const i = y * W + x;
        const v = isFn ? tone(lx, ly, x, y) : tone;
        if (v === null) continue;
        mask[i] = 1;
        buf[i] = v;
      }
    }
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * W + x;
        if (mask[i] && rim > 0 && edge(i, rim)) buf[i] = 0;
      }
    }
    for (let y = ya; y <= yb; y++) mask.fill(0, y * W + xa, y * W + xb + 1);
  }
  // union of several shapes with one outline around the whole group
  function part(fn, rim) {
    layer.fill(-1);
    buf = layer;
    fn();
    buf = main;
    const w = rim === undefined ? 2 : rim;
    for (let i = 0; i < W * W; i++) mask[i] = layer[i] >= 0 ? 1 : 0;
    for (let i = 2 * W; i < W * W - 2 * W; i++) {
      if (mask[i]) main[i] = w > 0 && edge(i, w) ? 0 : layer[i];
    }
    mask.fill(0);
  }
  function E(cx, cy, rx, ry, tone, rim) {
    const t = Array.isArray(tone) ? (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return tone[0] + (tone[1] - tone[0]) * clamp((v + 0.45) / 1.3);
    } : tone;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      return nx * nx + ny * ny <= 1;
    }, t, rim);
  }
  // rectangle covering w x h cells; [lo, hi] shades it like an upright cylinder
  function R(x, y, w, h, tone, rim) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    const t = Array.isArray(tone) ? (lx) => {
      const u = (lx - x0) / w;
      return tone[0] + (tone[1] - tone[0]) * clamp(1 - Math.abs(u - 0.32) * 1.6);
    } : tone;
    shape(x0, y0, x1, y1, (lx, ly) => lx >= x0 && lx <= x1 && ly >= y0 && ly <= y1, t, rim);
  }
  // rounded box with a light top-left bevel and a shaded bottom-right bevel
  function B(x, y, w, h, tone, rad, rim) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, r = rad === undefined ? 2 : rad;
    const isFn = typeof tone === "function";
    shape(x0, y0, x1, y1, (lx, ly) => {
      if (lx < x0 || lx > x1 || ly < y0 || ly > y1) return false;
      const qx = Math.max(x0 + r - lx, lx - (x1 - r), 0), qy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      return qx * qx + qy * qy <= r * r + 0.3;
    }, (lx, ly, X, Y) => {
      const v = isFn ? tone(lx, ly, X, Y) : tone;
      if (ly < y0 + 2) return Math.min(1, v + 0.4);
      if (lx < x0 + 1.8) return Math.min(1, v + 0.25);
      if (ly > y1 - 2.2 || lx > x1 - 2.2) return Math.max(0.06, v - 0.28);
      return v;
    }, rim);
  }
  function P(pts, tone, rim) {
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside;
    }, tone, rim);
  }
  // tapered capsule; [lo, hi] lights its upper side
  function S(x0, y0, x1, y1, r0, r1, tone, rim) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    const near = (lx, ly) => {
      const t = clamp(((lx - x0) * ux + (ly - y0) * uy) / L2);
      return [x0 + t * ux - lx, y0 + t * uy - ly, r0 + (r1 - r0) * t];
    };
    const tn = Array.isArray(tone) ? (lx, ly) => {
      const q = near(lx, ly);
      return tone[0] + (tone[1] - tone[0]) * clamp(0.5 + (q[0] * 0.5 + q[1]) / q[2] * 0.7);
    } : tone;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly) => {
      const q = near(lx, ly);
      return q[0] * q[0] + q[1] * q[1] <= q[2] * q[2];
    }, tn, rim);
  }
  function dot(X, Y, v, w) {
    const x0 = Math.round(X - w / 2), y0 = Math.round(Y - w / 2);
    for (let j = 0; j < w; j++) {
      for (let i = 0; i < w; i++) {
        const x = x0 + i, y = y0 + j;
        if (x > 1 && y > 1 && x < W - 2 && y < W - 2) buf[y * W + x] = v;
      }
    }
  }
  function D(x, y, v, w) { const p = dev(x, y); dot(p[0], p[1], v, w || 2); }
  function L(x0, y0, x1, y1, v, w) {
    const a = dev(x0, y0), b = dev(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) dot(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, v, w || 2);
  }
  // four-point glint with a black halo, r in device pixels
  function spark(x, y, r) {
    if (r < 2) return;
    const p = dev(x, y), X = Math.round(p[0]), Y = Math.round(p[1]);
    for (let k = -r - 1; k <= r + 1; k++) { dot(X + k + 0.5, Y + 0.5, 0, 3); dot(X + 0.5, Y + k + 0.5, 0, 3); }
    for (let k = -r; k <= r; k++) { dot(X + k, Y, 1, 1); dot(X, Y + k, 1, 1); }
    dot(X + 0.5, Y + 0.5, 1, 3);
  }
  function flush() {
    px.fill(0);
    for (let y = 1; y < W - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x, v = main[i];
        if (v >= 0) px[i] = v > THR[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
        else if (main[i - 1] >= 0 || main[i + 1] >= 0 || main[i - W] >= 0 || main[i + W] >= 0 ||
          main[i - W - 1] >= 0 || main[i - W + 1] >= 0 || main[i + W - 1] >= 0 || main[i + W + 1] >= 0) px[i] = BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  function scene(f, t, ph) {
  E(34, 53, 29.5, 9.2, 0.45); E(34, 52, 25, 7, 0.9, 1);
  const curve = (x) => 6 * Math.sqrt(Math.max(0, 1 - Math.pow((x - 34) / 23, 2)));
  const pts = [[11, 29]];
  for (let x = 11; x <= 57; x += 2) pts.push([x, 47 + curve(x)]);
  pts.push([57, 29]);
  P(pts, (x, y, X, Y) => {
    const d = y - curve(x);
    const cream = (d > 34.6 && d < 36.6) || (d > 41 && d < 43);
    if (cream) return x > 49 ? 0.7 : 1;
    const crumb = rnd(X >> 1, Y >> 1);
    const v = x < 18 ? 0.3 : x > 49 ? 0.06 : 0.16;
    return crumb > 0.88 ? 0.85 : v;
  });
  for (const x of [17, 28, 40, 51]) { E(x, 38.6 + curve(x), 1.9, 1.7, 0.2, 1); D(x - 0.6, 38 + curve(x), 1, 2); }
  E(34, 29, 23.5, 8.2, [0.75, 1]);
  for (let x = 14; x <= 54; x += 5) E(x, 32 + curve(x) * 0.8, 2.5, 2.7, [0.75, 1], 1);
  const cherry = (x, y) => {
    part(() => { E(x, y + 3, 5, 3.4, [0.6, 1]); E(x, y + 1, 3, 2.4, 0.95); });
    L(x - 4, y + 3, x - 1, y + 1, 0, 1); L(x + 1, y + 1, x + 4, y + 3, 0, 1);
    E(x, y - 3, 4, 4, [0.02, 0.6]);
    L(x, y - 7, x + 2, y - 10, 0, 2); D(x + 3, y - 10, 0, 3);
    D(x - 1.6, y - 4.4, 1, 3);
  };
  cherry(24, 23); cherry(44, 23); cherry(16, 29); cherry(52, 29);
  const flakes = [[29, 27], [33, 29], [37, 26], [34, 24], [40, 29], [29, 31], [36, 32], [24, 30], [45, 31]];
  flakes.forEach((q, k) => S(q[0], q[1], q[0] + (k % 2 ? 3 : -2), q[1] - 1 - (k % 3 === 0 ? 1 : 0), 1.1, 0.8, k % 3 ? 0.1 : 0.35, 0));
  cherry(34, 31);
  // 舞う削りチョコ
  for (let k = 0; k < 6; k++) {
    const u = (t + k / 6) % 1;
    const x = 12 + (k * 23) % 44 + Math.sin(u * TAU * 2 + k) * 3;
    const y = 6 + u * 22;
    const flat = Math.floor(f / 4 + k) % 2;
    L(x - 1.4, y - (flat ? 0 : 1), x + 1.8, y + (flat ? 0.2 : 1), 0.12, 3);
    D(x, y - 0.5, 0.8, 1);
  }
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    main.fill(-1);
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return black_forest_cake_mono;
},
function(){
const bacteriophage_mono = (() => {
  // 細菌に降りるファージ 1bit 12fps 48コマ
  const W = 156, K = 2.25, O = 1.5;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const main = new Float32Array(W * W), layer = new Float32Array(W * W), mask = new Uint8Array(W * W);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const TAU = Math.PI * 2;
  const clamp = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { const c = clamp(v); return c * c * (3 - 2 * c); };
  const rnd = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  let buf = main, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // design point -> device pixel
  function dev(x, y) {
    const dx = x - OX, dy = y - OY;
    return [O + (OX + TX + dx * CA - dy * SA) * K, O + (OY + TY + dx * SA + dy * CA) * K];
  }
  function rot(a, ox, oy, fn, tx, ty) {
    const keep = [CA, SA, OX, OY, TX, TY];
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
    fn();
    [CA, SA, OX, OY, TX, TY] = keep;
  }
  // black rim along the edge of the current mask
  function edge(i, rim) {
    if (!mask[i - 1] || !mask[i + 1] || !mask[i - W] || !mask[i + W]) return true;
    if (rim < 2) return false;
    return !mask[i - 2] || !mask[i + 2] || !mask[i - 2 * W] || !mask[i + 2 * W] ||
      !mask[i - W - 1] || !mask[i - W + 1] || !mask[i + W - 1] || !mask[i + W + 1];
  }
  function shape(x0, y0, x1, y1, hit, tone, rim) {
    if (rim === undefined) rim = buf === layer ? 0 : 2;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, p[0]); c = Math.max(c, p[0]); b = Math.min(b, p[1]); d = Math.max(d, p[1]);
    }
    const xa = Math.max(2, Math.floor(a) - 1), xb = Math.min(W - 3, Math.ceil(c) + 1);
    const ya = Math.max(2, Math.floor(b) - 1), yb = Math.min(W - 3, Math.ceil(d) + 1);
    const isFn = typeof tone === "function";
    for (let y = ya; y <= yb; y++) {
      const gy = (y - O) / K - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const gx = (x - O) / K - OX - TX;
        const lx = OX + gx * CA + gy * SA, ly = OY - gx * SA + gy * CA;
        if (!hit(lx, ly)) continue;
        const i = y * W + x;
        const v = isFn ? tone(lx, ly, x, y) : tone;
        if (v === null) continue;
        mask[i] = 1;
        buf[i] = v;
      }
    }
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * W + x;
        if (mask[i] && rim > 0 && edge(i, rim)) buf[i] = 0;
      }
    }
    for (let y = ya; y <= yb; y++) mask.fill(0, y * W + xa, y * W + xb + 1);
  }
  // union of several shapes with one outline around the whole group
  function part(fn, rim) {
    layer.fill(-1);
    buf = layer;
    fn();
    buf = main;
    const w = rim === undefined ? 2 : rim;
    for (let i = 0; i < W * W; i++) mask[i] = layer[i] >= 0 ? 1 : 0;
    for (let i = 2 * W; i < W * W - 2 * W; i++) {
      if (mask[i]) main[i] = w > 0 && edge(i, w) ? 0 : layer[i];
    }
    mask.fill(0);
  }
  function E(cx, cy, rx, ry, tone, rim) {
    const t = Array.isArray(tone) ? (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return tone[0] + (tone[1] - tone[0]) * clamp((v + 0.45) / 1.3);
    } : tone;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      return nx * nx + ny * ny <= 1;
    }, t, rim);
  }
  // rectangle covering w x h cells; [lo, hi] shades it like an upright cylinder
  function R(x, y, w, h, tone, rim) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    const t = Array.isArray(tone) ? (lx) => {
      const u = (lx - x0) / w;
      return tone[0] + (tone[1] - tone[0]) * clamp(1 - Math.abs(u - 0.32) * 1.6);
    } : tone;
    shape(x0, y0, x1, y1, (lx, ly) => lx >= x0 && lx <= x1 && ly >= y0 && ly <= y1, t, rim);
  }
  // rounded box with a light top-left bevel and a shaded bottom-right bevel
  function B(x, y, w, h, tone, rad, rim) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, r = rad === undefined ? 2 : rad;
    const isFn = typeof tone === "function";
    shape(x0, y0, x1, y1, (lx, ly) => {
      if (lx < x0 || lx > x1 || ly < y0 || ly > y1) return false;
      const qx = Math.max(x0 + r - lx, lx - (x1 - r), 0), qy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      return qx * qx + qy * qy <= r * r + 0.3;
    }, (lx, ly, X, Y) => {
      const v = isFn ? tone(lx, ly, X, Y) : tone;
      if (ly < y0 + 2) return Math.min(1, v + 0.4);
      if (lx < x0 + 1.8) return Math.min(1, v + 0.25);
      if (ly > y1 - 2.2 || lx > x1 - 2.2) return Math.max(0.06, v - 0.28);
      return v;
    }, rim);
  }
  function P(pts, tone, rim) {
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside;
    }, tone, rim);
  }
  // tapered capsule; [lo, hi] lights its upper side
  function S(x0, y0, x1, y1, r0, r1, tone, rim) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    const near = (lx, ly) => {
      const t = clamp(((lx - x0) * ux + (ly - y0) * uy) / L2);
      return [x0 + t * ux - lx, y0 + t * uy - ly, r0 + (r1 - r0) * t];
    };
    const tn = Array.isArray(tone) ? (lx, ly) => {
      const q = near(lx, ly);
      return tone[0] + (tone[1] - tone[0]) * clamp(0.5 + (q[0] * 0.5 + q[1]) / q[2] * 0.7);
    } : tone;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly) => {
      const q = near(lx, ly);
      return q[0] * q[0] + q[1] * q[1] <= q[2] * q[2];
    }, tn, rim);
  }
  function dot(X, Y, v, w) {
    const x0 = Math.round(X - w / 2), y0 = Math.round(Y - w / 2);
    for (let j = 0; j < w; j++) {
      for (let i = 0; i < w; i++) {
        const x = x0 + i, y = y0 + j;
        if (x > 1 && y > 1 && x < W - 2 && y < W - 2) buf[y * W + x] = v;
      }
    }
  }
  function D(x, y, v, w) { const p = dev(x, y); dot(p[0], p[1], v, w || 2); }
  function L(x0, y0, x1, y1, v, w) {
    const a = dev(x0, y0), b = dev(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) dot(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, v, w || 2);
  }
  // four-point glint with a black halo, r in device pixels
  function spark(x, y, r) {
    if (r < 2) return;
    const p = dev(x, y), X = Math.round(p[0]), Y = Math.round(p[1]);
    for (let k = -r - 1; k <= r + 1; k++) { dot(X + k + 0.5, Y + 0.5, 0, 3); dot(X + 0.5, Y + k + 0.5, 0, 3); }
    for (let k = -r; k <= r; k++) { dot(X + k, Y, 1, 1); dot(X, Y + k, 1, 1); }
    dot(X + 0.5, Y + 0.5, 1, 3);
  }
  function flush() {
    px.fill(0);
    for (let y = 1; y < W - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x, v = main[i];
        if (v >= 0) px[i] = v > THR[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
        else if (main[i - 1] >= 0 || main[i + 1] >= 0 || main[i - W] >= 0 || main[i + W] >= 0 ||
          main[i - W - 1] >= 0 || main[i - W + 1] >= 0 || main[i + W - 1] >= 0 || main[i + W + 1] >= 0) px[i] = BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  function scene(f, t, ph) {
  const down = t < 0.4 ? ease(t / 0.4) : t < 0.75 ? 1 : 1 - ease((t - 0.75) / 0.25);
  const squeeze = t > 0.45 && t < 0.72 ? ease((t - 0.45) / 0.1) * (1 - ease((t - 0.62) / 0.1)) : 0;
  const oy = (down - 1) * 3;
  const sink = squeeze * 4;
  // 細菌
  S(16, 55, 52, 55, 7.2, 7.2, [0.4, 1]);
  for (const q of [[18, 54], [27, 58], [42, 57], [50, 53], [34, 58]]) { E(q[0], q[1], 2.3, 1.9, 0.3, 1); D(q[0] - 0.6, q[1] - 0.4, 1, 2); }
  L(13, 51, 24, 49.5, 1, 2);
  for (let k = 0; k < 12; k++) {
    D(7 + (k % 2), 52 + (k % 4) * 1.6, 0.6, 2);
    const x = 14 + k * 3.4;
    if (k % 2 === 0) L(x, 62, x + Math.sin(ph * 2 + k) * 1.6, 63.5, 0.4, 2);
  }
  // クモ状の脚
  const spread = 14 + down * 10;
  const base = 44 + oy + sink;
  for (const s of [-1, 1]) {
    S(34 + s * 4, base, 34 + s * (spread - 2), base - 10 + down * 5, 1.6, 1.3, 0.55);
    S(34 + s * (spread - 2), base - 10 + down * 5, 34 + s * (spread + 3), 47 + (down - 1) * 4, 1.4, 1.1, 0.8);
    E(34 + s * (spread - 2), base - 10 + down * 5, 2.1, 2.1, [0.2, 1]);
    S(34 + s * 3, base + 1, 34 + s * (spread - 10), base - 2 + down * 2, 1.4, 1.2, 0.3);
    S(34 + s * (spread - 10), base - 2 + down * 2, 34 + s * (spread - 8), 50 + (down - 1) * 5, 1.3, 1.1, 0.5);
  }
  // 尾の筒
  const top = 28 + oy + sink * 2;
  R(33, base, 3, 9, 0.85);
  R(29 - sink / 2, top, 11 + sink, base - top, [0.25, 1]);
  for (let y = top + 2; y < base - 1; y += Math.max(2.2, 3.4 - sink / 3)) L(29 - sink / 2, y, 39 + sink / 2, y, 0, 2);
  P([[25, base - 1], [43, base - 1], [39, base + 4], [29, base + 4]], (x) => (x < 34 ? 0.75 : 0.4));
  R(28, top - 2, 13, 3, (x) => (x < 35 ? 0.95 : 0.55));
  // 多面体の頭
  const hy = top - 11;
  P([[34, hy - 9], [46, hy - 5], [46, hy + 4], [34, hy + 9], [22, hy + 4], [22, hy - 5]], 0.55);
  P([[34, hy - 9], [46, hy - 5], [34, hy - 3]], 0.75, 1);
  P([[34, hy - 9], [22, hy - 5], [34, hy - 3]], 1, 1);
  P([[22, hy - 5], [34, hy - 3], [28, hy + 7], [22, hy + 4]], 0.85, 1);
  P([[46, hy - 5], [46, hy + 4], [40, hy + 7], [34, hy - 3]], 0.28, 1);
  P([[34, hy - 3], [40, hy + 7], [34, hy + 9], [28, hy + 7]], 0.65, 1);
  for (const s of [-1, 1]) {
    E(34.3 + s * 5, hy + 0.8, 1.9, 2.3, 0, 0);
    D(33.8 + s * 5, hy, 1, 2);
  }
  L(32.8, hy + 4.5, 35.8, hy + 4.5, 0, 2);
  if (t > 0.4 && t < 0.52) for (const s of [-1, 1]) spark(34 + s * 27, 45, 5);
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    main.fill(-1);
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return bacteriophage_mono;
},
function(){
const pith_helmet_mono = (() => {
  // 探検家のつば広ヘルメット 1bit 12fps 48コマ
  const W = 156, K = 2.25, O = 1.5;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const main = new Float32Array(W * W), layer = new Float32Array(W * W), mask = new Uint8Array(W * W);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const TAU = Math.PI * 2;
  const clamp = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { const c = clamp(v); return c * c * (3 - 2 * c); };
  const rnd = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  let buf = main, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // design point -> device pixel
  function dev(x, y) {
    const dx = x - OX, dy = y - OY;
    return [O + (OX + TX + dx * CA - dy * SA) * K, O + (OY + TY + dx * SA + dy * CA) * K];
  }
  function rot(a, ox, oy, fn, tx, ty) {
    const keep = [CA, SA, OX, OY, TX, TY];
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
    fn();
    [CA, SA, OX, OY, TX, TY] = keep;
  }
  // black rim along the edge of the current mask
  function edge(i, rim) {
    if (!mask[i - 1] || !mask[i + 1] || !mask[i - W] || !mask[i + W]) return true;
    if (rim < 2) return false;
    return !mask[i - 2] || !mask[i + 2] || !mask[i - 2 * W] || !mask[i + 2 * W] ||
      !mask[i - W - 1] || !mask[i - W + 1] || !mask[i + W - 1] || !mask[i + W + 1];
  }
  function shape(x0, y0, x1, y1, hit, tone, rim) {
    if (rim === undefined) rim = buf === layer ? 0 : 2;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, p[0]); c = Math.max(c, p[0]); b = Math.min(b, p[1]); d = Math.max(d, p[1]);
    }
    const xa = Math.max(2, Math.floor(a) - 1), xb = Math.min(W - 3, Math.ceil(c) + 1);
    const ya = Math.max(2, Math.floor(b) - 1), yb = Math.min(W - 3, Math.ceil(d) + 1);
    const isFn = typeof tone === "function";
    for (let y = ya; y <= yb; y++) {
      const gy = (y - O) / K - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const gx = (x - O) / K - OX - TX;
        const lx = OX + gx * CA + gy * SA, ly = OY - gx * SA + gy * CA;
        if (!hit(lx, ly)) continue;
        const i = y * W + x;
        const v = isFn ? tone(lx, ly, x, y) : tone;
        if (v === null) continue;
        mask[i] = 1;
        buf[i] = v;
      }
    }
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * W + x;
        if (mask[i] && rim > 0 && edge(i, rim)) buf[i] = 0;
      }
    }
    for (let y = ya; y <= yb; y++) mask.fill(0, y * W + xa, y * W + xb + 1);
  }
  // union of several shapes with one outline around the whole group
  function part(fn, rim) {
    layer.fill(-1);
    buf = layer;
    fn();
    buf = main;
    const w = rim === undefined ? 2 : rim;
    for (let i = 0; i < W * W; i++) mask[i] = layer[i] >= 0 ? 1 : 0;
    for (let i = 2 * W; i < W * W - 2 * W; i++) {
      if (mask[i]) main[i] = w > 0 && edge(i, w) ? 0 : layer[i];
    }
    mask.fill(0);
  }
  function E(cx, cy, rx, ry, tone, rim) {
    const t = Array.isArray(tone) ? (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return tone[0] + (tone[1] - tone[0]) * clamp((v + 0.45) / 1.3);
    } : tone;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      return nx * nx + ny * ny <= 1;
    }, t, rim);
  }
  // rectangle covering w x h cells; [lo, hi] shades it like an upright cylinder
  function R(x, y, w, h, tone, rim) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    const t = Array.isArray(tone) ? (lx) => {
      const u = (lx - x0) / w;
      return tone[0] + (tone[1] - tone[0]) * clamp(1 - Math.abs(u - 0.32) * 1.6);
    } : tone;
    shape(x0, y0, x1, y1, (lx, ly) => lx >= x0 && lx <= x1 && ly >= y0 && ly <= y1, t, rim);
  }
  // rounded box with a light top-left bevel and a shaded bottom-right bevel
  function B(x, y, w, h, tone, rad, rim) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, r = rad === undefined ? 2 : rad;
    const isFn = typeof tone === "function";
    shape(x0, y0, x1, y1, (lx, ly) => {
      if (lx < x0 || lx > x1 || ly < y0 || ly > y1) return false;
      const qx = Math.max(x0 + r - lx, lx - (x1 - r), 0), qy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      return qx * qx + qy * qy <= r * r + 0.3;
    }, (lx, ly, X, Y) => {
      const v = isFn ? tone(lx, ly, X, Y) : tone;
      if (ly < y0 + 2) return Math.min(1, v + 0.4);
      if (lx < x0 + 1.8) return Math.min(1, v + 0.25);
      if (ly > y1 - 2.2 || lx > x1 - 2.2) return Math.max(0.06, v - 0.28);
      return v;
    }, rim);
  }
  function P(pts, tone, rim) {
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside;
    }, tone, rim);
  }
  // tapered capsule; [lo, hi] lights its upper side
  function S(x0, y0, x1, y1, r0, r1, tone, rim) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    const near = (lx, ly) => {
      const t = clamp(((lx - x0) * ux + (ly - y0) * uy) / L2);
      return [x0 + t * ux - lx, y0 + t * uy - ly, r0 + (r1 - r0) * t];
    };
    const tn = Array.isArray(tone) ? (lx, ly) => {
      const q = near(lx, ly);
      return tone[0] + (tone[1] - tone[0]) * clamp(0.5 + (q[0] * 0.5 + q[1]) / q[2] * 0.7);
    } : tone;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly) => {
      const q = near(lx, ly);
      return q[0] * q[0] + q[1] * q[1] <= q[2] * q[2];
    }, tn, rim);
  }
  function dot(X, Y, v, w) {
    const x0 = Math.round(X - w / 2), y0 = Math.round(Y - w / 2);
    for (let j = 0; j < w; j++) {
      for (let i = 0; i < w; i++) {
        const x = x0 + i, y = y0 + j;
        if (x > 1 && y > 1 && x < W - 2 && y < W - 2) buf[y * W + x] = v;
      }
    }
  }
  function D(x, y, v, w) { const p = dev(x, y); dot(p[0], p[1], v, w || 2); }
  function L(x0, y0, x1, y1, v, w) {
    const a = dev(x0, y0), b = dev(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) dot(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, v, w || 2);
  }
  // four-point glint with a black halo, r in device pixels
  function spark(x, y, r) {
    if (r < 2) return;
    const p = dev(x, y), X = Math.round(p[0]), Y = Math.round(p[1]);
    for (let k = -r - 1; k <= r + 1; k++) { dot(X + k + 0.5, Y + 0.5, 0, 3); dot(X + 0.5, Y + k + 0.5, 0, 3); }
    for (let k = -r; k <= r; k++) { dot(X + k, Y, 1, 1); dot(X, Y + k, 1, 1); }
    dot(X + 0.5, Y + 0.5, 1, 3);
  }
  function flush() {
    px.fill(0);
    for (let y = 1; y < W - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x, v = main[i];
        if (v >= 0) px[i] = v > THR[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
        else if (main[i - 1] >= 0 || main[i + 1] >= 0 || main[i - W] >= 0 || main[i + W] >= 0 ||
          main[i - W - 1] >= 0 || main[i - W + 1] >= 0 || main[i + W - 1] >= 0 || main[i + W + 1] >= 0) px[i] = BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  function scene(f, t, ph) {
  const tilt = 0.17 * Math.sin(ph);
  const shade = (x, y) => {
    const u = ((x + y * 0.6 - t * 40) % 40 + 40) % 40;
    const v = y - x * 0.35;
    const leaf = (cu, cv, a, b) => Math.pow((u - cu) / a, 2) + Math.pow((v - cv - (u - cu) * 0.4) / b, 2) < 1;
    return leaf(8, 14, 7, 3) || leaf(17, 24, 5, 2.6) || leaf(28, 12, 6, 2.4) || leaf(31, 30, 7, 3);
  };
  rot(tilt, 34, 38, () => {
    E(34, 43, 28, 10, 0.25);
    P([[6, 43], [10, 37], [20, 34], [48, 34], [58, 37], [62, 43], [56, 48], [46, 50], [22, 50], [12, 48]], (x, y) => {
      const v = y > 47 ? 0.55 : x < 24 ? 1 : x < 46 ? 0.88 : 0.68;
      return shade(x, y) ? v - 0.45 : v;
    });
    const pts = [];
    for (let k = 0; k <= 24; k++) {
      const a = Math.PI + k / 24 * Math.PI;
      pts.push([34 + Math.cos(a) * 19, 40 + Math.sin(a) * 25]);
    }
    pts.push([46, 43], [34, 45], [22, 43]);
    P(pts, (x, y) => {
      const nx = (x - 34) / 19, ny = (y - 40) / 25;
      const l = -0.5 * nx - 0.6 * ny + 0.6 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      const v = l > 0.78 ? 1 : l > 0.45 ? 0.9 : l > 0.1 ? 0.7 : 0.45;
      return shade(x, y) ? v - 0.42 : v;
    });
    for (let y = 18; y < 33; y += 0.5) {
      const u = (40 - y) / 25, w = Math.sqrt(1 - u * u);
      D(34, y, 0.1, 1); D(34 - w * 10, y, 0.1, 1); D(34 + w * 10, y, 0.1, 1);
    }
    // 革の帯
    P([[15, 34], [24, 36], [34, 37], [44, 36], [53, 34], [53, 40], [44, 43], [34, 44], [24, 43], [15, 40]], (x, y) => {
      if (shade(x, y)) return 0.05;
      return x < 24 ? 0.35 : x < 44 ? 0.22 : 0.1;
    });
    L(17, 36, 34, 39, 0.9, 1); L(34, 39, 51, 36, 0.9, 1);
    B(20, 35, 7, 8, 0.8, 1); R(22, 37.3, 3, 3.6, 0.1);
    E(34, 15, 6, 3, [0.2, 0.8]); E(34, 12, 3, 2.6, [0.35, 1]);
    for (const x of [42, 46]) { E(x, 26.5 + (x - 42) / 2, 1.5, 1.5, 1, 1); D(x, 26.5 + (x - 42) / 2, 0, 2); }
  });
  // ひらりと舞う葉
  const lx = 54 + Math.sin(ph) * 4, ly = 13 + Math.sin(ph * 2) * 2;
  rot(Math.sin(ph) * 0.6, lx, ly, () => {
    P([[lx - 7, ly + 3], [lx - 5, ly - 1], [lx - 1, ly - 3.5], [lx + 7, ly - 4], [lx + 5, ly], [lx + 1, ly + 3]], (x, y) => (y - ly < -(x - lx) * 0.4 ? 0.8 : 0.35));
    L(lx - 6, ly + 2.5, lx + 5, ly - 3, 0, 2);
  });
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    main.fill(-1);
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return pith_helmet_mono;
},
function(){
const phototherapy_crib_mono = (() => {
  // 新生児の光線療法ベッド 1bit 12fps 48コマ
  const W = 156, K = 2.25, O = 1.5;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const main = new Float32Array(W * W), layer = new Float32Array(W * W), mask = new Uint8Array(W * W);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const TAU = Math.PI * 2;
  const clamp = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { const c = clamp(v); return c * c * (3 - 2 * c); };
  const rnd = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  let buf = main, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // design point -> device pixel
  function dev(x, y) {
    const dx = x - OX, dy = y - OY;
    return [O + (OX + TX + dx * CA - dy * SA) * K, O + (OY + TY + dx * SA + dy * CA) * K];
  }
  function rot(a, ox, oy, fn, tx, ty) {
    const keep = [CA, SA, OX, OY, TX, TY];
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
    fn();
    [CA, SA, OX, OY, TX, TY] = keep;
  }
  // black rim along the edge of the current mask
  function edge(i, rim) {
    if (!mask[i - 1] || !mask[i + 1] || !mask[i - W] || !mask[i + W]) return true;
    if (rim < 2) return false;
    return !mask[i - 2] || !mask[i + 2] || !mask[i - 2 * W] || !mask[i + 2 * W] ||
      !mask[i - W - 1] || !mask[i - W + 1] || !mask[i + W - 1] || !mask[i + W + 1];
  }
  function shape(x0, y0, x1, y1, hit, tone, rim) {
    if (rim === undefined) rim = buf === layer ? 0 : 2;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, p[0]); c = Math.max(c, p[0]); b = Math.min(b, p[1]); d = Math.max(d, p[1]);
    }
    const xa = Math.max(2, Math.floor(a) - 1), xb = Math.min(W - 3, Math.ceil(c) + 1);
    const ya = Math.max(2, Math.floor(b) - 1), yb = Math.min(W - 3, Math.ceil(d) + 1);
    const isFn = typeof tone === "function";
    for (let y = ya; y <= yb; y++) {
      const gy = (y - O) / K - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const gx = (x - O) / K - OX - TX;
        const lx = OX + gx * CA + gy * SA, ly = OY - gx * SA + gy * CA;
        if (!hit(lx, ly)) continue;
        const i = y * W + x;
        const v = isFn ? tone(lx, ly, x, y) : tone;
        if (v === null) continue;
        mask[i] = 1;
        buf[i] = v;
      }
    }
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * W + x;
        if (mask[i] && rim > 0 && edge(i, rim)) buf[i] = 0;
      }
    }
    for (let y = ya; y <= yb; y++) mask.fill(0, y * W + xa, y * W + xb + 1);
  }
  // union of several shapes with one outline around the whole group
  function part(fn, rim) {
    layer.fill(-1);
    buf = layer;
    fn();
    buf = main;
    const w = rim === undefined ? 2 : rim;
    for (let i = 0; i < W * W; i++) mask[i] = layer[i] >= 0 ? 1 : 0;
    for (let i = 2 * W; i < W * W - 2 * W; i++) {
      if (mask[i]) main[i] = w > 0 && edge(i, w) ? 0 : layer[i];
    }
    mask.fill(0);
  }
  function E(cx, cy, rx, ry, tone, rim) {
    const t = Array.isArray(tone) ? (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return tone[0] + (tone[1] - tone[0]) * clamp((v + 0.45) / 1.3);
    } : tone;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      return nx * nx + ny * ny <= 1;
    }, t, rim);
  }
  // rectangle covering w x h cells; [lo, hi] shades it like an upright cylinder
  function R(x, y, w, h, tone, rim) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    const t = Array.isArray(tone) ? (lx) => {
      const u = (lx - x0) / w;
      return tone[0] + (tone[1] - tone[0]) * clamp(1 - Math.abs(u - 0.32) * 1.6);
    } : tone;
    shape(x0, y0, x1, y1, (lx, ly) => lx >= x0 && lx <= x1 && ly >= y0 && ly <= y1, t, rim);
  }
  // rounded box with a light top-left bevel and a shaded bottom-right bevel
  function B(x, y, w, h, tone, rad, rim) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, r = rad === undefined ? 2 : rad;
    const isFn = typeof tone === "function";
    shape(x0, y0, x1, y1, (lx, ly) => {
      if (lx < x0 || lx > x1 || ly < y0 || ly > y1) return false;
      const qx = Math.max(x0 + r - lx, lx - (x1 - r), 0), qy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      return qx * qx + qy * qy <= r * r + 0.3;
    }, (lx, ly, X, Y) => {
      const v = isFn ? tone(lx, ly, X, Y) : tone;
      if (ly < y0 + 2) return Math.min(1, v + 0.4);
      if (lx < x0 + 1.8) return Math.min(1, v + 0.25);
      if (ly > y1 - 2.2 || lx > x1 - 2.2) return Math.max(0.06, v - 0.28);
      return v;
    }, rim);
  }
  function P(pts, tone, rim) {
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside;
    }, tone, rim);
  }
  // tapered capsule; [lo, hi] lights its upper side
  function S(x0, y0, x1, y1, r0, r1, tone, rim) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    const near = (lx, ly) => {
      const t = clamp(((lx - x0) * ux + (ly - y0) * uy) / L2);
      return [x0 + t * ux - lx, y0 + t * uy - ly, r0 + (r1 - r0) * t];
    };
    const tn = Array.isArray(tone) ? (lx, ly) => {
      const q = near(lx, ly);
      return tone[0] + (tone[1] - tone[0]) * clamp(0.5 + (q[0] * 0.5 + q[1]) / q[2] * 0.7);
    } : tone;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly) => {
      const q = near(lx, ly);
      return q[0] * q[0] + q[1] * q[1] <= q[2] * q[2];
    }, tn, rim);
  }
  function dot(X, Y, v, w) {
    const x0 = Math.round(X - w / 2), y0 = Math.round(Y - w / 2);
    for (let j = 0; j < w; j++) {
      for (let i = 0; i < w; i++) {
        const x = x0 + i, y = y0 + j;
        if (x > 1 && y > 1 && x < W - 2 && y < W - 2) buf[y * W + x] = v;
      }
    }
  }
  function D(x, y, v, w) { const p = dev(x, y); dot(p[0], p[1], v, w || 2); }
  function L(x0, y0, x1, y1, v, w) {
    const a = dev(x0, y0), b = dev(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) dot(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, v, w || 2);
  }
  // four-point glint with a black halo, r in device pixels
  function spark(x, y, r) {
    if (r < 2) return;
    const p = dev(x, y), X = Math.round(p[0]), Y = Math.round(p[1]);
    for (let k = -r - 1; k <= r + 1; k++) { dot(X + k + 0.5, Y + 0.5, 0, 3); dot(X + 0.5, Y + k + 0.5, 0, 3); }
    for (let k = -r; k <= r; k++) { dot(X + k, Y, 1, 1); dot(X, Y + k, 1, 1); }
    dot(X + 0.5, Y + 0.5, 1, 3);
  }
  function flush() {
    px.fill(0);
    for (let y = 1; y < W - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x, v = main[i];
        if (v >= 0) px[i] = v > THR[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
        else if (main[i - 1] >= 0 || main[i + 1] >= 0 || main[i - W] >= 0 || main[i + W] >= 0 ||
          main[i - W - 1] >= 0 || main[i - W + 1] >= 0 || main[i + W - 1] >= 0 || main[i + W + 1] >= 0) px[i] = BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  function scene(f, t, ph) {
  const k1 = Math.sin(ph * 2) * 2.4, k2 = Math.sin(ph * 2 + 2) * 2.4;
  R(56, 9, 5, 50, [0.25, 1]);
  S(14, 52, 12, 59, 1.6, 1.6, 0.6); S(50, 52, 52, 59, 1.6, 1.6, 0.6); R(12, 55, 41, 2, 0.45);
  for (const x of [12, 52, 59]) { E(x, 60, 2.6, 2.6, 0.2); D(x, 60, 1, 3); }
  // ベッドの奥（透明板）
  R(7, 34, 49, 15, (x, y) => (((x - y) % 17 + 17) % 17 < 2 ? 1 : y < 36 ? 0.55 : 0.18));
  B(9, 45, 45, 6, 0.45, 2);
  E(17, 44, 8, 3, 0.95);
  // 赤ちゃん
  S(30, 40, 35 + k1, 30 + Math.abs(k1), 2.7, 2.4, 0.86); E(35 + k1, 30 + Math.abs(k1), 2.9, 2.9, [0.75, 1]);
  S(40, 43, 47, 36 + k2, 3.3, 2.7, 0.72); S(47, 36 + k2, 51, 40 + k2, 2.7, 2.5, 0.86);
  E(33, 43, 9, 5.5, [0.7, 1]);
  E(39, 43, 5.7, 5.7, [0.3, 0.6]); L(36.5, 39, 36.5, 47, 0, 2); L(37, 41.5, 44, 41.5, 0, 1);
  S(39, 44, 45 - k1, 39 - k2 / 2, 3.3, 2.7, 0.9); S(45 - k1, 39 - k2 / 2, 49 - k1, 44, 2.7, 2.7, 0.95);
  S(31, 45, 29 + k2, 37, 2.5, 2.3, 0.9); E(29 + k2, 36, 2.7, 2.7, [0.75, 1]);
  E(18, 38, 8.8, 8.3, [0.72, 1]);
  L(20, 30, 18.5, 28, 0, 2); L(18.5, 28, 17, 29, 0, 2);
  P([[9.5, 34.5], [27, 36], [27, 39.5], [9.5, 39]], (x, y) => (y < 37 ? 0.55 : 0.2));
  E(15.5, 37, 2.8, 2.1, 0.1, 1); E(22.5, 37.5, 2.8, 2.1, 0.1, 1);
  D(14.5, 36.3, 1, 2); D(21.5, 36.8, 1, 2);
  for (const x of [13.5, 23]) { D(x, 42, 0.2, 1); D(x + 1.2, 42, 0.2, 1); }
  E(19.5, 42.8, 1.5, f % 24 < 6 ? 1.6 : 0.8, 0, 0);
  // 側板の縁と反射
  R(5, 49, 53, 4, (x, y) => (y < 50.5 ? 1 : 0.6));
  R(5, 33, 3, 17, (x) => (x < 6 ? 1 : 0.6)); R(54, 33, 3, 17, (x) => (x < 55 ? 1 : 0.6));
  L(44, 48.5, 51, 41, 1, 3); L(48, 48.5, 52, 44, 1, 1);
  // 光の筋
  const wob = Math.sin(ph * 3);
  for (let i = 0; i < 6; i++) {
    const x0 = 14 + i * 7;
    for (let y = 17; y < 29; y++) {
      const x = x0 + (i - 2.5) * (y - 17) * 0.12 + (i % 2 ? wob : -wob) * (y > 22 ? 1 : 0);
      if ((y + i * 2 - Math.floor(f / 2) + 48) % 5 < 2) D(x, y, (i + Math.floor(f / 6)) % 2 ? 1 : 0.55, 2);
    }
  }
  // 天板
  B(8, 6, 52, 8, 0.6, 3);
  R(12, 13, 41, 3, (x) => (((Math.floor((x - f) / 6) % 2) + 2) % 2 ? 0.65 : 1));
  D(14, 9, 0, 3); D(17, 9, 0, 3); R(48, 8.6, 6, 2.6, f % 16 < 8 ? 1 : 0.15, 1);
  for (let x = 25; x <= 41; x += 4) L(x, 8.5, x, 11, 0, 2);
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    main.fill(-1);
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return phototherapy_crib_mono;
},
function(){
const honey_dipper_mono = (() => {
  // 蜂蜜すくい棒 1bit 12fps 48コマ
  const W = 156, K = 2.25, O = 1.5;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const main = new Float32Array(W * W), layer = new Float32Array(W * W), mask = new Uint8Array(W * W);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const TAU = Math.PI * 2;
  const clamp = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { const c = clamp(v); return c * c * (3 - 2 * c); };
  const rnd = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  let buf = main, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // design point -> device pixel
  function dev(x, y) {
    const dx = x - OX, dy = y - OY;
    return [O + (OX + TX + dx * CA - dy * SA) * K, O + (OY + TY + dx * SA + dy * CA) * K];
  }
  function rot(a, ox, oy, fn, tx, ty) {
    const keep = [CA, SA, OX, OY, TX, TY];
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
    fn();
    [CA, SA, OX, OY, TX, TY] = keep;
  }
  // black rim along the edge of the current mask
  function edge(i, rim) {
    if (!mask[i - 1] || !mask[i + 1] || !mask[i - W] || !mask[i + W]) return true;
    if (rim < 2) return false;
    return !mask[i - 2] || !mask[i + 2] || !mask[i - 2 * W] || !mask[i + 2 * W] ||
      !mask[i - W - 1] || !mask[i - W + 1] || !mask[i + W - 1] || !mask[i + W + 1];
  }
  function shape(x0, y0, x1, y1, hit, tone, rim) {
    if (rim === undefined) rim = buf === layer ? 0 : 2;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, p[0]); c = Math.max(c, p[0]); b = Math.min(b, p[1]); d = Math.max(d, p[1]);
    }
    const xa = Math.max(2, Math.floor(a) - 1), xb = Math.min(W - 3, Math.ceil(c) + 1);
    const ya = Math.max(2, Math.floor(b) - 1), yb = Math.min(W - 3, Math.ceil(d) + 1);
    const isFn = typeof tone === "function";
    for (let y = ya; y <= yb; y++) {
      const gy = (y - O) / K - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const gx = (x - O) / K - OX - TX;
        const lx = OX + gx * CA + gy * SA, ly = OY - gx * SA + gy * CA;
        if (!hit(lx, ly)) continue;
        const i = y * W + x;
        const v = isFn ? tone(lx, ly, x, y) : tone;
        if (v === null) continue;
        mask[i] = 1;
        buf[i] = v;
      }
    }
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * W + x;
        if (mask[i] && rim > 0 && edge(i, rim)) buf[i] = 0;
      }
    }
    for (let y = ya; y <= yb; y++) mask.fill(0, y * W + xa, y * W + xb + 1);
  }
  // union of several shapes with one outline around the whole group
  function part(fn, rim) {
    layer.fill(-1);
    buf = layer;
    fn();
    buf = main;
    const w = rim === undefined ? 2 : rim;
    for (let i = 0; i < W * W; i++) mask[i] = layer[i] >= 0 ? 1 : 0;
    for (let i = 2 * W; i < W * W - 2 * W; i++) {
      if (mask[i]) main[i] = w > 0 && edge(i, w) ? 0 : layer[i];
    }
    mask.fill(0);
  }
  function E(cx, cy, rx, ry, tone, rim) {
    const t = Array.isArray(tone) ? (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return tone[0] + (tone[1] - tone[0]) * clamp((v + 0.45) / 1.3);
    } : tone;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      return nx * nx + ny * ny <= 1;
    }, t, rim);
  }
  // rectangle covering w x h cells; [lo, hi] shades it like an upright cylinder
  function R(x, y, w, h, tone, rim) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    const t = Array.isArray(tone) ? (lx) => {
      const u = (lx - x0) / w;
      return tone[0] + (tone[1] - tone[0]) * clamp(1 - Math.abs(u - 0.32) * 1.6);
    } : tone;
    shape(x0, y0, x1, y1, (lx, ly) => lx >= x0 && lx <= x1 && ly >= y0 && ly <= y1, t, rim);
  }
  // rounded box with a light top-left bevel and a shaded bottom-right bevel
  function B(x, y, w, h, tone, rad, rim) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, r = rad === undefined ? 2 : rad;
    const isFn = typeof tone === "function";
    shape(x0, y0, x1, y1, (lx, ly) => {
      if (lx < x0 || lx > x1 || ly < y0 || ly > y1) return false;
      const qx = Math.max(x0 + r - lx, lx - (x1 - r), 0), qy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      return qx * qx + qy * qy <= r * r + 0.3;
    }, (lx, ly, X, Y) => {
      const v = isFn ? tone(lx, ly, X, Y) : tone;
      if (ly < y0 + 2) return Math.min(1, v + 0.4);
      if (lx < x0 + 1.8) return Math.min(1, v + 0.25);
      if (ly > y1 - 2.2 || lx > x1 - 2.2) return Math.max(0.06, v - 0.28);
      return v;
    }, rim);
  }
  function P(pts, tone, rim) {
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside;
    }, tone, rim);
  }
  // tapered capsule; [lo, hi] lights its upper side
  function S(x0, y0, x1, y1, r0, r1, tone, rim) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    const near = (lx, ly) => {
      const t = clamp(((lx - x0) * ux + (ly - y0) * uy) / L2);
      return [x0 + t * ux - lx, y0 + t * uy - ly, r0 + (r1 - r0) * t];
    };
    const tn = Array.isArray(tone) ? (lx, ly) => {
      const q = near(lx, ly);
      return tone[0] + (tone[1] - tone[0]) * clamp(0.5 + (q[0] * 0.5 + q[1]) / q[2] * 0.7);
    } : tone;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly) => {
      const q = near(lx, ly);
      return q[0] * q[0] + q[1] * q[1] <= q[2] * q[2];
    }, tn, rim);
  }
  function dot(X, Y, v, w) {
    const x0 = Math.round(X - w / 2), y0 = Math.round(Y - w / 2);
    for (let j = 0; j < w; j++) {
      for (let i = 0; i < w; i++) {
        const x = x0 + i, y = y0 + j;
        if (x > 1 && y > 1 && x < W - 2 && y < W - 2) buf[y * W + x] = v;
      }
    }
  }
  function D(x, y, v, w) { const p = dev(x, y); dot(p[0], p[1], v, w || 2); }
  function L(x0, y0, x1, y1, v, w) {
    const a = dev(x0, y0), b = dev(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) dot(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, v, w || 2);
  }
  // four-point glint with a black halo, r in device pixels
  function spark(x, y, r) {
    if (r < 2) return;
    const p = dev(x, y), X = Math.round(p[0]), Y = Math.round(p[1]);
    for (let k = -r - 1; k <= r + 1; k++) { dot(X + k + 0.5, Y + 0.5, 0, 3); dot(X + 0.5, Y + k + 0.5, 0, 3); }
    for (let k = -r; k <= r; k++) { dot(X + k, Y, 1, 1); dot(X, Y + k, 1, 1); }
    dot(X + 0.5, Y + 0.5, 1, 3);
  }
  function flush() {
    px.fill(0);
    for (let y = 1; y < W - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x, v = main[i];
        if (v >= 0) px[i] = v > THR[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
        else if (main[i - 1] >= 0 || main[i + 1] >= 0 || main[i - W] >= 0 || main[i + W] >= 0 ||
          main[i - W - 1] >= 0 || main[i - W + 1] >= 0 || main[i + W - 1] >= 0 || main[i + W + 1] >= 0) px[i] = BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  function scene(f, t, ph) {
  const lift = Math.sin(ph) * 3;
  const hx = 30, hy = 22 + lift;
  // 壺
  part(() => {
    E(30, 49, 21, 13, [0.1, 0.85]);
    R(14, 57, 33, 5, (x) => (x < 22 ? 0.65 : x < 38 ? 0.45 : 0.22));
  });
  E(30, 38, 17, 5.2, [0.4, 1]); E(30, 38, 13, 3, 0.4, 1);
  E(30, 50, 12.5, 8.2, 0.95);
  E(30, 50, 4.6, 4.6, [0.3, 0.9], 1);
  for (const s of [[-7.5, -2], [7.5, 1]]) {
    E(30 + s[0], 47 + s[1], 1.8, 1.5, 1, 1);
    E(30 + s[0], 50 + s[1], 2.6, 2.1, 0.7, 1);
    L(30 + s[0], 48.5 + s[1], 30 + s[0], 52 + s[1], 0, 2);
  }
  L(11.5, 46, 16, 41, 1, 3); D(11.5, 49, 1, 3);
  // 蜜の糸
  const sway = Math.sin(ph * 2);
  S(hx - 1, hy + 9, hx - 1 + sway, 37.5, 2.3, 1.4, (x) => (x < hx - 1 ? 0.95 : 0.45), 1);
  E(hx - 1 + sway, 37.5, 5 - Math.abs(lift) * 0.3, 1.8, 0.7, 1);
  // 柄
  S(hx + 4, hy - 3, 56, 9, 2.8, 2.8, [0.3, 1]);
  S(54, 10.3, 57, 8.3, 3.4, 3.4, [0.25, 0.85]);
  L(hx + 8, hy - 5.5, 52, 11.2, 0.15, 1);
  // 溝つきの頭
  const ax = 0.82, ay = -0.57;
  for (let k = -2; k <= 2; k++) {
    const r = [6.2, 9, 9.5, 8.6, 6.2][k + 2];
    const cx = hx + ax * k * 4, cy = hy + ay * k * 4;
    S(cx - 0.57 * (r - 2), cy - 0.82 * (r - 2), cx + 0.57 * (r - 2), cy + 0.82 * (r - 2), 2.4, 2.4, (x, y) => {
      const v = (x - cx) * 0.57 + (y - cy) * 0.82;
      const spin = ((v + f * 0.75) % 6 + 6) % 6;
      if (spin < 1.3) return 1;
      return v < -r * 0.45 ? 0.82 : v < r * 0.2 ? 0.58 : 0.3;
    });
  }
  // 頭を覆う蜜
  part(() => {
    E(hx - 3, hy + 6, 5, 4, [0.25, 0.9]);
    S(hx - 6, hy + 3, hx - 7, hy + 9, 1.9, 1.5, 0.6);
  });
  D(hx - 5, hy + 4, 1, 4); D(hx - 3, hy + 3.5, 1, 2);
  const drip = (f % 16) / 16;
  E(hx - 8, hy + 11.5 + drip * drip * (26 - hy), 1.5, 2, 0.8, 1);
  spark(9, 30, f % 24 < 12 ? 6 : 3);
  spark(52, 32, f % 24 < 12 ? 3 : 6);
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    main.fill(-1);
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return honey_dipper_mono;
},
function(){
const atlas_moth_mono = (() => {
  // 蛇の頭模様のヨナグニサン 1bit 12fps 48コマ
  const W = 156, K = 2.25, O = 1.5;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const main = new Float32Array(W * W), layer = new Float32Array(W * W), mask = new Uint8Array(W * W);
  const THR = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const TAU = Math.PI * 2;
  const clamp = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (v) => { const c = clamp(v); return c * c * (3 - 2 * c); };
  const rnd = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  let buf = main, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  // design point -> device pixel
  function dev(x, y) {
    const dx = x - OX, dy = y - OY;
    return [O + (OX + TX + dx * CA - dy * SA) * K, O + (OY + TY + dx * SA + dy * CA) * K];
  }
  function rot(a, ox, oy, fn, tx, ty) {
    const keep = [CA, SA, OX, OY, TX, TY];
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
    fn();
    [CA, SA, OX, OY, TX, TY] = keep;
  }
  // black rim along the edge of the current mask
  function edge(i, rim) {
    if (!mask[i - 1] || !mask[i + 1] || !mask[i - W] || !mask[i + W]) return true;
    if (rim < 2) return false;
    return !mask[i - 2] || !mask[i + 2] || !mask[i - 2 * W] || !mask[i + 2 * W] ||
      !mask[i - W - 1] || !mask[i - W + 1] || !mask[i + W - 1] || !mask[i + W + 1];
  }
  function shape(x0, y0, x1, y1, hit, tone, rim) {
    if (rim === undefined) rim = buf === layer ? 0 : 2;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const p = dev(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, p[0]); c = Math.max(c, p[0]); b = Math.min(b, p[1]); d = Math.max(d, p[1]);
    }
    const xa = Math.max(2, Math.floor(a) - 1), xb = Math.min(W - 3, Math.ceil(c) + 1);
    const ya = Math.max(2, Math.floor(b) - 1), yb = Math.min(W - 3, Math.ceil(d) + 1);
    const isFn = typeof tone === "function";
    for (let y = ya; y <= yb; y++) {
      const gy = (y - O) / K - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const gx = (x - O) / K - OX - TX;
        const lx = OX + gx * CA + gy * SA, ly = OY - gx * SA + gy * CA;
        if (!hit(lx, ly)) continue;
        const i = y * W + x;
        const v = isFn ? tone(lx, ly, x, y) : tone;
        if (v === null) continue;
        mask[i] = 1;
        buf[i] = v;
      }
    }
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * W + x;
        if (mask[i] && rim > 0 && edge(i, rim)) buf[i] = 0;
      }
    }
    for (let y = ya; y <= yb; y++) mask.fill(0, y * W + xa, y * W + xb + 1);
  }
  // union of several shapes with one outline around the whole group
  function part(fn, rim) {
    layer.fill(-1);
    buf = layer;
    fn();
    buf = main;
    const w = rim === undefined ? 2 : rim;
    for (let i = 0; i < W * W; i++) mask[i] = layer[i] >= 0 ? 1 : 0;
    for (let i = 2 * W; i < W * W - 2 * W; i++) {
      if (mask[i]) main[i] = w > 0 && edge(i, w) ? 0 : layer[i];
    }
    mask.fill(0);
  }
  function E(cx, cy, rx, ry, tone, rim) {
    const t = Array.isArray(tone) ? (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return tone[0] + (tone[1] - tone[0]) * clamp((v + 0.45) / 1.3);
    } : tone;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      return nx * nx + ny * ny <= 1;
    }, t, rim);
  }
  // rectangle covering w x h cells; [lo, hi] shades it like an upright cylinder
  function R(x, y, w, h, tone, rim) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    const t = Array.isArray(tone) ? (lx) => {
      const u = (lx - x0) / w;
      return tone[0] + (tone[1] - tone[0]) * clamp(1 - Math.abs(u - 0.32) * 1.6);
    } : tone;
    shape(x0, y0, x1, y1, (lx, ly) => lx >= x0 && lx <= x1 && ly >= y0 && ly <= y1, t, rim);
  }
  // rounded box with a light top-left bevel and a shaded bottom-right bevel
  function B(x, y, w, h, tone, rad, rim) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, r = rad === undefined ? 2 : rad;
    const isFn = typeof tone === "function";
    shape(x0, y0, x1, y1, (lx, ly) => {
      if (lx < x0 || lx > x1 || ly < y0 || ly > y1) return false;
      const qx = Math.max(x0 + r - lx, lx - (x1 - r), 0), qy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      return qx * qx + qy * qy <= r * r + 0.3;
    }, (lx, ly, X, Y) => {
      const v = isFn ? tone(lx, ly, X, Y) : tone;
      if (ly < y0 + 2) return Math.min(1, v + 0.4);
      if (lx < x0 + 1.8) return Math.min(1, v + 0.25);
      if (ly > y1 - 2.2 || lx > x1 - 2.2) return Math.max(0.06, v - 0.28);
      return v;
    }, rim);
  }
  function P(pts, tone, rim) {
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside;
    }, tone, rim);
  }
  // tapered capsule; [lo, hi] lights its upper side
  function S(x0, y0, x1, y1, r0, r1, tone, rim) {
    const m = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1;
    const near = (lx, ly) => {
      const t = clamp(((lx - x0) * ux + (ly - y0) * uy) / L2);
      return [x0 + t * ux - lx, y0 + t * uy - ly, r0 + (r1 - r0) * t];
    };
    const tn = Array.isArray(tone) ? (lx, ly) => {
      const q = near(lx, ly);
      return tone[0] + (tone[1] - tone[0]) * clamp(0.5 + (q[0] * 0.5 + q[1]) / q[2] * 0.7);
    } : tone;
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly) => {
      const q = near(lx, ly);
      return q[0] * q[0] + q[1] * q[1] <= q[2] * q[2];
    }, tn, rim);
  }
  function dot(X, Y, v, w) {
    const x0 = Math.round(X - w / 2), y0 = Math.round(Y - w / 2);
    for (let j = 0; j < w; j++) {
      for (let i = 0; i < w; i++) {
        const x = x0 + i, y = y0 + j;
        if (x > 1 && y > 1 && x < W - 2 && y < W - 2) buf[y * W + x] = v;
      }
    }
  }
  function D(x, y, v, w) { const p = dev(x, y); dot(p[0], p[1], v, w || 2); }
  function L(x0, y0, x1, y1, v, w) {
    const a = dev(x0, y0), b = dev(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) dot(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, v, w || 2);
  }
  // four-point glint with a black halo, r in device pixels
  function spark(x, y, r) {
    if (r < 2) return;
    const p = dev(x, y), X = Math.round(p[0]), Y = Math.round(p[1]);
    for (let k = -r - 1; k <= r + 1; k++) { dot(X + k + 0.5, Y + 0.5, 0, 3); dot(X + 0.5, Y + k + 0.5, 0, 3); }
    for (let k = -r; k <= r; k++) { dot(X + k, Y, 1, 1); dot(X, Y + k, 1, 1); }
    dot(X + 0.5, Y + 0.5, 1, 3);
  }
  function flush() {
    px.fill(0);
    for (let y = 1; y < W - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x, v = main[i];
        if (v >= 0) px[i] = v > THR[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
        else if (main[i - 1] >= 0 || main[i + 1] >= 0 || main[i - W] >= 0 || main[i + W] >= 0 ||
          main[i - W - 1] >= 0 || main[i - W + 1] >= 0 || main[i + W - 1] >= 0 || main[i + W + 1] >= 0) px[i] = BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48;
  function scene(f, t, ph) {
  const s = 0.8 + 0.2 * Math.cos(ph);
  const lift = (1 - s) * 14;
  for (const m of [-1, 1]) {
    const X = (v) => 34 + m * v * s;
    const Yv = (v, y) => y - lift * (v / 29);
    const Q = (pts) => pts.map((p) => [X(p[0]), Yv(p[0], p[1])]);
    // 後翅
    P(Q([[1, 34], [14, 36], [23, 43], [23, 52], [17, 59], [10, 60], [3, 52]]), 0.82);
    P(Q([[2, 36], [13, 39], [19, 45], [19, 52], [14, 56], [9, 56], [4, 49]]), 0.3, 1);
    P(Q([[7, 41], [17, 45], [11, 52]]), 1);
    for (const p of [[21, 49], [18, 55], [13, 57.5], [7.5, 55]]) E(X(p[0]), Yv(p[0], p[1]), 1.5, 1.5, 0.1, 0);
    // 前翅
    P(Q([[1, 27], [8, 14], [18, 8], [25, 8], [29, 11], [29, 16], [25, 20], [28, 28], [26, 36], [16, 38], [2, 34]]), 0.82);
    P(Q([[3, 28], [10, 17], [18, 12], [21, 14], [21, 22], [24, 28], [23, 33], [15, 35], [4, 32]]), 0.45, 1);
    P(Q([[4, 30], [11, 21], [17, 18], [15, 30]]), 0.22, 0);
    for (let v = 6; v <= 22; v += 1) D(X(v), Yv(v, 33 - Math.sin(v * 1.3)), 1, 2);
    for (const e of [[24, 33], [20, 13], [8, 20]]) L(X(3), 29, X(e[0]), Yv(e[0], e[1]), 0, 1);
    // 透明窓（三角）
    P(Q([[8, 21], [20, 25], [11, 32]]), 1);
    L(X(11), Yv(11, 29), X(14), Yv(14, 25), 0, 1);
    // 蛇の頭模様
    P(Q([[18, 9], [24, 7.5], [29.5, 11], [29.5, 16], [24, 19.5], [19.5, 16]]), 0.95);
    P(Q([[22, 13.5], [29, 14], [28, 17], [24, 19], [21, 16]]), 0.6, 1);
    E(X(24), Yv(24, 11.5), 1.7, 1.7, 0, 0);
    D(X(23.6), Yv(24, 11), 1, 1);
    L(X(20.5), Yv(21, 15), X(28.5), Yv(28, 14.8), 0, 2);
    D(X(27.5), Yv(27, 11.8), 0, 2);
  }
  // 胴体
  E(34, 43, 4.2, 11, [0.2, 0.95]);
  for (let y = 39; y < 53; y += 3) L(30.8, y, 37.2, y, 0, 2);
  E(34, 30, 5, 6, (x, y, X, Y) => (rnd(X, Y) > 0.6 ? 0.9 : 0.25));
  E(34, 23, 4.4, 4.2, [0.3, 0.8]);
  E(31.8, 22.5, 1.5, 1.5, 0, 0); E(36.2, 22.5, 1.5, 1.5, 0, 0); D(31.4, 22, 1, 1); D(35.8, 22, 1, 1);
  const an = Math.sin(ph * 2);
  for (const m of [-1, 1]) {
    S(34 + m * 2, 19, 34 + m * (7 + an), 8, 0.8, 0.8, 0.5, 0);
    for (let k = 1; k < 5; k++) {
      const x = 34 + m * (2 + (5 + an) * k / 5), y = 19 - 11 * k / 5;
      L(x, y, x + m * 3, y + 0.5, 0.2, 2);
    }
  }
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    main.fill(-1);
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return atlas_moth_mono;
}
]);
