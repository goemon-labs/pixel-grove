window.pixelBatch("5941-mono",[
function(){
const rhythm_lane_mono = (() => {
  // 落ちる音符のレーン 1bit 12fps 48コマ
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
  B(7, 6, 54, 56, 0.3, 3);
  const lanes = [18, 34, 50];
  for (let i = 0; i < 3; i++) {
    R(lanes[i] - 7, 8, 14, 51, (x, y) => ((((y - f * 2) % 12) + 12) % 12 < 1 ? 0.6 : 0.08), 0);
    L(lanes[i] - 7.6, 8, lanes[i] - 7.6, 58, 0.85, 2);
    L(lanes[i] + 7.3, 8, lanes[i] + 7.3, 58, 0.85, 2);
  }
  // 音符は丸の中の模様で色を区別する
  const fill = [
    (x, y, X, Y) => ((X + Y) % 4 < 2 ? 0 : 1),
    () => 1,
    (x, y, X, Y) => ((Y % 4) < 2 ? 0 : 1),
  ];
  for (let i = 0; i < 3; i++) {
    const u = (t * 2 + i / 3) % 1;
    const x = lanes[i];
    const hit = u >= 0.7;
    const k = (u - 0.7) / 0.3;
    for (let a = 0; a < 64; a++) {
      const an = a / 64 * TAU;
      D(x + Math.cos(an) * 6.3, 50 + Math.sin(an) * 6.3, 1, hit && k < 0.5 ? 3 : 2);
    }
    if (hit && k < 0.6) E(x, 50, 4.6, 4.6, fill[i]);
    if (!hit) {
      const y = 13 + u / 0.7 * 37;
      for (let j = 1; j < 4; j++) if (y - 5 - j * 3 > 8) R(x - 4 + j, y - 4 - j * 3, 9 - j * 2, 1, 0.9, 0);
      E(x, y, 6, 5.6, 1, 0);
      E(x, y, 5, 4.6, fill[i], 1);
      E(x - 2, y - 2, 1.5, 1.3, 1, 0);
    } else {
      const r = 4 + k * 7;
      if (k < 0.8) {
        for (let p = 0; p < 6; p++) {
          const an = p / 6 * TAU + k;
          const px = x + Math.cos(an) * r, py = 50 + Math.sin(an) * r;
          if (k < 0.45) spark(px, py, 6);
          else D(px, py, 1, 4);
          D(x + Math.cos(an) * r * 0.55, 50 + Math.sin(an) * r * 0.55, 1, 5);
        }
      }
      if (k < 0.3) spark(x, 50, 12);
    }
  }
  R(10, 59, 48, 1.4, 0.7, 0);
  for (let i = 0; i < 3; i++) R(lanes[i] - 4, 3, 9, 3, fill[i]);
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    main.fill(-1);
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return rhythm_lane_mono;
},
function(){
const meteor_hammer_mono = (() => {
  // 紐付きの流星錘 1bit 12fps 48コマ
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
  const an = ph + 0.6;
  const bx = 34 + Math.cos(an) * 23, by = 36 + Math.sin(an) * 17;
  const front = Math.sin(an) >= 0;
  const hx = 34 + Math.cos(an) * 5, hy = 29 + Math.sin(an) * 2;
  const weapon = () => {
    for (let k = 3; k <= 26; k++) {
      const a = an - k * 0.085;
      const x = 34 + Math.cos(a) * 23, y = 36 + Math.sin(a) * 17;
      D(x, y, k < 12 ? 1 : 0.6, k < 9 ? 6 : k < 16 ? 4 : k < 22 ? 3 : 2);
    }
    const mx = (hx + bx) / 2 + Math.sin(an) * 4, my = (hy + by) / 2 - Math.cos(an) * 3;
    part(() => { S(hx, hy, mx, my, 1.1, 1.1, 0.35); S(mx, my, bx, by, 1.1, 1.1, 0.35); });
    E(bx, by, 5.8, 5.8, [0.05, 0.9]);
    D(bx - 2, by - 2.6, 1, 4); D(bx + 2, by + 3, 0.8, 2);
  };
  if (!front) weapon();
  // 使い手
  S(31, 44, 26, 55, 3.4, 3, 0.2); S(37, 44, 42, 55, 3.4, 3, 0.3);
  E(25, 58, 4.6, 2.6, 0.08); E(43, 58, 4.6, 2.6, 0.12);
  D(23, 57, 1); D(41, 57, 1);
  P([[27, 30], [41, 30], [42, 46], [26, 46]], (x) => (x < 31 ? 0.85 : x < 37 ? 0.68 : 0.45));
  L(30, 31, 36, 40, 0, 2); L(38, 31, 33, 35.5, 0, 2);
  R(26, 41, 17, 3.4, 0.15); L(33, 43, 31, 49, 0.1, 3); R(32, 41, 3, 3, 0.9, 1);
  S(37, 33, hx, hy, 2.8, 2.2, 0.55); E(hx, hy, 2.7, 2.7, 0.95);
  S(29, 33, 22, 39, 2.8, 2.4, 0.8); E(21, 40, 2.7, 2.7, 0.95);
  E(34, 20, 10, 9.5, [0.75, 1]);
  part(() => { E(34, 14, 10.5, 5.5, 0.18); E(25, 18, 2.8, 6, 0.18); E(43, 18, 2.8, 6, 0.18); });
  L(28, 11.5, 33, 10.5, 0.85, 1); L(36, 11, 41, 13, 0.85, 1);
  R(25, 15, 19, 2.4, 0.95, 1);
  const look = Math.cos(an);
  R(29 + look, 21, 2, 3, 0, 0); R(37 + look, 21, 2, 3, 0, 0);
  D(29 + look, 21, 1, 1); D(37 + look, 21, 1, 1);
  L(28 + look, 19, 31 + look, 20, 0, 2); L(36 + look, 20, 39 + look, 19, 0, 2);
  for (const x of [27, 40]) { D(x, 25.5, 0.25, 1); D(x + 1.2, 25, 0.25, 1); }
  L(33, 26.5, 35, 26.5, 0, 2);
  E(34, 8, 4, 3.4, 0.18); L(32, 10.5, 36, 10.5, 0.9, 2);
  if (front) weapon();
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    main.fill(-1);
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return meteor_hammer_mono;
},
function(){
const boot_jack_mono = (() => {
  // ブーツ脱ぎ台 1bit 12fps 48コマ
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
  const tug = t < 0.3 ? Math.sin(t / 0.3 * Math.PI * 3) : 0;
  const pull = t < 0.3 ? 0 : t < 0.48 ? ease((t - 0.3) / 0.18) : t < 0.8 ? 1 : 1 - ease((t - 0.8) / 0.2);
  const fall = t < 0.42 ? 0 : t < 0.6 ? Math.pow((t - 0.42) / 0.18, 2) : t < 0.66 ? 1 - Math.sin((t - 0.6) / 0.06 * Math.PI) * 0.08 : t < 0.8 ? 1 : 1 - ease((t - 0.8) / 0.14);
  // 脱ぎ台の板
  P([[61, 55], [40, 50], [28, 50], [38, 54], [26, 57], [33, 59], [59, 60]], (x, y) => (Math.abs(Math.sin(y * 1.7 + x * 0.16)) < 0.2 ? 0.2 : y < 55 ? 0.92 : 0.7));
  P([[59, 60], [33, 59], [26, 57], [26, 59.5], [33, 62], [59, 62]], 0.25);
  B(52, 59, 8, 4, 0.45, 1);
  // 長靴
  rot(fall * 1.35, 34, 57, () => {
    P([[18, 30], [34, 30], [34, 45], [33, 56], [9, 56], [7, 53], [10, 48], [18, 45]], (x) => (x > 31 ? 0.08 : x > 27 ? 0.18 : x > 23 ? 0.5 : 0.22));
    R(8, 55, 26, 3, 0.04); R(28, 55, 6, 4, 0.04);
    for (let x = 10; x < 27; x += 3) D(x, 56.6, 0.9, 2);
    L(18, 47, 23, 50, 0, 2); L(11, 51, 15, 49, 1, 3); L(21, 37, 21, 45, 1, 2);
    E(26, 30, 8.5, 3, 0.7); E(26, 30, 6, 1.8, 0.04, 0);
    R(18, 34, 17, 3, (x) => (x < 26 ? 0.9 : 0.6));
    B(24, 33.5, 4, 4, 0.8, 0.5, 1);
  });
  // 足
  const fx = -pull * 5 + tug, fy = -pull * 15 - (tug > 0 ? 1 : 0);
  const sock = (x, y) => ((((y - fy) % 4) + 4) % 4 < 2 ? 1 : 0.3);
  if (pull > 0.05) {
    S(26 + fx, 26 + fy, 26 + fx, 35 + fy, 4.4, 4, sock);
    S(26 + fx, 36 + fy, 19 + fx, 38 + fy, 4, 3.6, (x) => (x < 21 + fx ? 0.35 : 0.95));
  }
  const top = 5 + fy * 0.07;
  P([[19 + fx, top], [33 + fx, top], [32 + fx, 29 + fy], [21 + fx, 29 + fy]], (x, y, X, Y) => {
    const v = x < 23 + fx ? 0.75 : x < 29 + fx ? 0.55 : 0.3;
    return (X - Y * 2 + 640) % 5 === 0 ? v - 0.3 : v;
  });
  R(20 + fx, 26 + fy, 13, 3, (x) => (x < 25 + fx ? 0.85 : 0.35));
  L(27 + fx, top + 3, 26 + fx, 23 + fy, 0, 1);
  if (pull > 0.15 && pull < 0.95 && t < 0.6) {
    L(10, 23, 10, 30, 0.1, 2); L(40, 14, 40, 22, 0.1, 2); L(44, 18, 44, 26, 0.1, 2);
  }
  if (t > 0.6 && t < 0.72) { spark(58, 27, 7); spark(48, 22, 4); }
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    main.fill(-1);
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return boot_jack_mono;
},
function(){
const pixel_dissolve_mono = (() => {
  // 粒になって消える分解 1bit 12fps 48コマ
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
  const amt = t < 0.15 ? 0 : t < 0.55 ? (t - 0.15) / 0.4 : t < 0.63 ? 1 : t < 0.95 ? 1 - (t - 0.63) / 0.32 : 0;
  // 元の立方体を一時レイヤーに描いて小片へ分ける
  layer.fill(-1);
  buf = layer;
  P([[34, 17], [53, 28], [34, 39], [15, 28]], 0.92, 2);
  P([[15, 28], [34, 39], [34, 61], [15, 50]], 0.6, 2);
  P([[34, 39], [53, 28], [53, 50], [34, 61]], 0.28, 2);
  P([[34, 22], [44, 28], [34, 34], [24, 28]], 0.65, 1);
  P([[19, 35], [30, 41], [30, 52], [19, 46]], 0.92, 1);
  P([[38, 41], [49, 35], [49, 46], [38, 52]], 0.6, 1);
  D(34, 28, 1, 6); L(22, 39, 22, 45, 0, 2); L(34, 40, 34, 58, 1, 1);
  const src = layer.slice();
  buf = main;
  const cell = 11;
  for (let j = 0; j < 10; j++) {
    for (let i = 0; i < 9; i++) {
      const x0 = 29 + i * cell, y0 = 34 + j * cell;
      const noise = ((i * 37 + j * 91 + i * j * 13) % 17) / 17;
      const order = clamp((8 - i + j) / 19 + noise * 0.3 - 0.05);
      const m = ease((amt - order * 0.55) / 0.45);
      const moving = m > 0.04;
      const dx = Math.round(m * (Math.sin(noise * 19 + m * 4) * 16 + (i - 4) * 3.6));
      const dy = Math.round(-m * (16 + noise * 30) * Math.min(1, (y0 - 14) / 56));
      const size = m > 0.6 ? 6 : moving ? 8 : cell;
      for (let b = 0; b < size; b++) {
        for (let a = 0; a < size; a++) {
          const X = x0 + a, Y = y0 + b;
          if (X >= W || Y >= W) continue;
          let v = src[Y * W + X];
          if (v < 0) continue;
          if (moving) {
            if (a === 0 || b === 0 || a === size - 1 || b === size - 1) v = 0;
            else if (a === 1 || b === 1) v = 1;
          }
          const tx = X + dx, ty = Y + dy;
          if (tx > 2 && ty > 2 && tx < W - 3 && ty < W - 3) main[ty * W + tx] = v;
        }
      }
    }
  }
  // 台座の光と漂う粒
  for (let x = 18; x <= 50; x += 3) D(x + (f % 2), 64, x % 2 ? 0.9 : 0.3, 3);
  for (let k = 0; k < 7; k++) {
    const u = (t * 2 + k / 7) % 1;
    const x = 8 + (k * 29) % 52, y = 52 - u * 40;
    if (u < 0.5) spark(x, y, 3); else D(x, y, 0.8, 3);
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
return pixel_dissolve_mono;
},
function(){
const burr_seeds_mono = (() => {
  // 服につくひっつき虫 1bit 12fps 48コマ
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
  const burr = (x, y, r, spin) => {
    for (let k = 0; k < 11; k++) {
      const a = spin + k / 11 * TAU;
      const len = r + Math.min(3, r * 0.55);
      const ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len;
      L(x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8, ex, ey, 0, 2);
      if (r > 4) L(ex, ey, ex - Math.sin(a) * 1.3, ey + Math.cos(a) * 1.3, 0, 2);
    }
    E(x, y, r, r * 1.08, [0.15, 0.95]);
    if (r > 3) for (const p of [[-2, -1], [1, 1], [2, -2], [-1, 3], [0, -3]]) { D(x + p[0], y + p[1], 0, 2); D(x + p[0], y + p[1] - 0.8, 1, 2); }
  };
  const sway = Math.sin(ph * 2);
  const hit = t > 0.36 ? Math.sin((t - 0.36) * 40) * Math.max(0, 1 - (t - 0.36) * 3.5) : 0;
  const cx = hit * 2;
  // 茎と葉
  S(14, 61, 17, 40, 1.8, 1.5, 0.45);
  S(17, 40, 14 + sway, 24, 1.5, 1.2, 0.45);
  S(17, 40, 28 + sway, 29, 1.3, 1.1, 0.35);
  S(16, 48, 25 + sway, 45, 1.3, 1.1, 0.35);
  P([[15, 54], [6, 47], [5, 41], [13, 45]], (x, y) => (y - 41 > (x - 5) * 1.3 ? 0.4 : 0.8));
  L(7, 44, 15, 53, 0, 1);
  P([[15, 58], [23, 52], [33, 54], [26, 61]], (x, y) => (y > 57 - (x - 15) * 0.2 ? 0.3 : 0.65));
  L(16, 58, 30, 54.5, 0, 1);
  burr(15 + sway, 21, 6, 0.2);
  burr(16, 37, 5.5, 0.7);
  burr(27 + sway, 46, 5.5, 0.4);
  // 布切れ（織り目）
  P([[39 + cx, 27], [60, 29], [60 - cx, 58], [56, 56], [51 - cx, 60], [45, 57], [38 - cx, 59]], (x, y, X, Y) => {
    const fold = Math.sin((x + cx * (y - 27) / 16) * 0.4);
    const v = fold > 0.3 ? 0.62 : fold > -0.6 ? 0.45 : 0.3;
    return (X % 4 === 0 || Y % 4 === 0) ? v - 0.3 : v;
  });
  for (let x = 42; x < 59; x += 3) L(x + cx / 2, 31, x + 1.4 + cx / 2, 31, 0, 2);
  // 跳ぶ一粒
  const home = [28 + sway, 24];
  if (t < 0.18) {
    burr(home[0] + (f % 2), home[1], 5.5, 0);
  } else if (t < 0.36) {
    const u = (t - 0.18) / 0.18;
    for (let k = 1; k < 4; k++) {
      const v = u - k * 0.12;
      if (v > 0) D(28 + v * 21, 24 + v * 18 - Math.sin(v * Math.PI) * 14, 1, 4 - k + 1);
    }
    burr(28 + u * 21, 24 + u * 18 - Math.sin(u * Math.PI) * 14, 5.5, u * 7);
  } else if (t < 0.78) {
    burr(49 + cx, 42, 5.5, 7);
    if (t < 0.46) { spark(40, 36, 5); spark(58, 37, 5); }
  } else if (t < 0.9) {
    const u = (t - 0.78) / 0.12;
    burr(49, 42 + u * u * 15, 5.5 - u * 2.5, 7 + u * 3);
  }
  if (t >= 0.8) burr(home[0], home[1], 1.5 + ease((t - 0.8) / 0.2) * 4, 0);
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    main.fill(-1);
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return burr_seeds_mono;
},
function(){
const cinnabar_mono = (() => {
  // 朱色の辰砂結晶 1bit 12fps 48コマ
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
  // 白い母岩
  const rock = (v) => (x, y, X, Y) => (rnd(X >> 1, Y >> 1) > 0.92 ? v - 0.4 : v);
  P([[5, 54], [9, 45], [18, 42], [27, 46], [40, 43], [52, 42], [61, 49], [63, 57], [54, 62], [14, 62]], rock(0.85));
  P([[9, 45], [18, 42], [27, 46], [20, 51], [10, 52]], rock(1), 1);
  P([[40, 43], [52, 42], [61, 49], [50, 50]], rock(0.92), 1);
  P([[5, 54], [20, 51], [30, 62], [14, 62]], rock(0.68), 1);
  P([[50, 50], [61, 49], [63, 57], [54, 62], [44, 62]], rock(0.5), 1);
  P([[20, 51], [36, 48], [50, 50], [40, 56], [28, 56]], rock(0.95), 1);
  const active = Math.floor(f / 8) % 6;
  const crystal = (id, bx, by, tx, ty, w) => {
    const dx = tx - bx, dy = ty - by, len = Math.sqrt(dx * dx + dy * dy);
    const nx = -dy / len, ny = dx / len;
    const at = (u, v) => [bx + dx * u + nx * v * w, by + dy * u + ny * v * w];
    const on = active === id;
    P([at(0, -1), at(0.74, -1), at(1, 0), at(0.74, 1), at(0, 1)], 0.25);
    P([at(0, -1), at(0.74, -1), at(0.82, -0.28), at(0, -0.28)], on ? 0.92 : 0.5, 1);
    P([at(0, 0.38), at(0.82, 0.38), at(0.74, 1), at(0, 1)], 0.06, 1);
    P([at(0.74, -1), at(1, 0), at(0.82, -0.28)], on ? 1 : 0.75, 1);
    P([at(1, 0), at(0.82, -0.28), at(0.82, 0.38)], on ? 0.8 : 0.45, 1);
    const p = at(0.74, -0.55), q = at(0.1, -0.55);
    L(p[0], p[1], q[0], q[1], 1, on ? 3 : 1);
    if (on) {
      const s = at(0.78, -0.4);
      spark(s[0], s[1], f % 8 < 2 || f % 8 > 5 ? 5 : 9);
    }
  };
  crystal(0, 24, 44, 11, 22, 5);
  crystal(1, 42, 44, 56, 21, 5.5);
  crystal(2, 33, 46, 32, 7, 8);
  crystal(3, 26, 49, 17, 33, 5);
  crystal(4, 42, 49, 50, 33, 5);
  crystal(5, 34, 52, 36, 33, 5.5);
  E(15, 51, 3, 2.6, [0.05, 0.7]); E(53, 53, 2.6, 2.2, [0.05, 0.7]);
  // 朱の粉
  for (let k = 0; k < 9; k++) {
    const u = (t * 2 + k * 0.37) % 1;
    const left = k % 2;
    const x = (left ? 8 : 59) + (left ? 1 : -1) * (k % 4) + Math.sin(u * 7 + k);
    const y = 24 + u * 26 + (k % 3) * 2;
    D(x, y, 0.15, k % 3 ? 2 : 3);
    if (u < 0.5) D(x, y - 2, 0.6, 1);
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
return cinnabar_mono;
},
function(){
const donation_bus_mono = (() => {
  // 献血の移動バス 1bit 12fps 48コマ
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
  const hop = Math.max(0, Math.sin(ph * 2)) * 3;
  const door = ease(Math.sin(ph) * 1.6);
  const bounce = f % 8 < 4 ? 0 : 1;
  B(22, 13, 24, 5, 0.6, 2);
  B(5, 17, 58, 36, 0.92, 6);
  R(6, 44, 56, 4, 0.22, 0); R(6, 48.6, 56, 1.2, 0, 0);
  P([[52, 22], [59, 22], [61, 25], [61, 35], [52, 35]], (x, y) => (x + y < 82 ? 0.75 : 0.3));
  L(54, 26, 57, 23, 1, 2);
  B(8, 22, 9, 11, 0.45, 2); L(10, 28, 14, 24, 1, 2);
  // 扉
  R(39, 27, 12, 23, 0.1);
  if (door > 0) {
    R(40, 29, 10, 20, 0.75, 0); R(40, 29, 10, 3, 0.35, 0);
    E(45, 37, 3, 3, 0.95, 1); E(45, 34.5, 3.4, 1.8, 0.1, 0);
    P([[41, 49], [42, 41], [48, 41], [49, 49]], 1, 1);
    D(44, 37, 0, 2); D(46.5, 37, 0, 2);
    R(44, 43.5, 3, 1.2, 0, 0); R(45, 42.6, 1.2, 3, 0, 0);
  }
  const w = 12 - door * 9;
  R(39, 27, w, 23, (x) => (x < 40.5 ? 1 : 0.8));
  if (w > 5) { R(41, 30, w - 4, 9, 0.4, 1); D(42, 32, 1, 2); }
  L(39 + w - 2, 40, 39 + w - 2, 43, 0, 2);
  // 張り出し日よけ
  P([[35, 22], [55, 22], [58, 27.5], [33, 27.5]], (x) => (Math.floor((x - 33) / 5) % 2 ? 1 : 0.2));
  for (let x = 35.5; x <= 56; x += 5) E(x + 0.5, 27.8, 2.4, 1.6, Math.floor((x - 33) / 5) % 2 ? 1 : 0.2, 1);
  // 雫とハート
  const y = 34 - hop;
  part(() => {
    E(25, y + 3, 5.8, 5.8, [0.02, 0.45]);
    P([[25, y - 9], [20, y + 1], [30, y + 1]], 0.2);
  });
  L(22, y + 1, 22, y + 4, 1, 2); D(23, y - 1, 1, 2);
  part(() => {
    E(11.5, 38 - bounce, 3.3, 3.1, 0.12); E(17, 38 - bounce, 3.3, 3.1, 0.12);
    P([[8.3, 39 - bounce], [20.3, 39 - bounce], [14.3, 45 - bounce]], 0.12);
  });
  D(10.5, 37 - bounce, 1, 3);
  if (hop > 1) for (let k = 0; k < 3; k++) { D(33, 33 - k * 2.4 - hop, 0, 2); D(17 - k * 1.6, 27 - k * 1.6, 0, 2); }
  R(59, 45, 3, 4, f % 12 < 6 ? 1 : 0.45);
  R(5, 40, 2, 4, 0.2);
  // 車輪
  for (const x of [17, 52]) {
    E(x, 53, 7.3, 7.3, 0.08);
    E(x, 53, 3.8, 3.8, [0.5, 1], 1);
    const a = t * TAU * 2;
    L(x - Math.cos(a) * 2.6, 53 - Math.sin(a) * 2.6, x + Math.cos(a) * 2.6, 53 + Math.sin(a) * 2.6, 0, 2);
  }
  R(26, 52.4, 17, 2, 0.3);
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    main.fill(-1);
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return donation_bus_mono;
},
function(){
const spherical_gas_tank_mono = (() => {
  // 球形のガス貯蔵タンク 1bit 12fps 48コマ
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
  const cx = 34, cy = 29, r = 22;
  R(5, 58, 59, 3.4, (x, y) => (y < 59 ? 0.75 : 0.3));
  for (const x of [23, 45]) R(x - 1, 42, 4, 16, [0.1, 0.5]);
  E(cx, cy, r, r, [0.12, 0.95]);
  // 回る反射
  for (const off of [0, 0.5]) {
    const u = (t + off) % 1;
    const a = u * Math.PI - Math.PI / 2;
    for (let y = -18; y <= 18; y += 0.5) {
      const w = Math.sqrt(r * r - y * y);
      const x = cx + Math.sin(a) * w;
      const thick = Math.abs(y + 6) < 8 ? 3 : 1;
      for (let k = 0; k < thick; k++) {
        if (Math.abs(x + k - cx) < w - 1.5) D(x + k, cy + y, 1, k === 1 ? 3 : 1);
      }
    }
  }
  for (let x = -21; x <= 21; x += 0.4) {
    const y = cy + 2 + 5 * Math.sqrt(Math.max(0, 1 - x * x / 484));
    D(cx + x, y, 0, 2); D(cx + x, y + 1.1, 1, 1);
  }
  E(23.5, 19, 4, 3, 1, 0);
  L(13, 44, 25, 57, 0.1, 2); L(25, 44, 13, 57, 0.1, 2); L(43, 44, 55, 57, 0.1, 2); L(55, 44, 43, 57, 0.1, 2);
  for (const x of [13, 27, 40, 53]) {
    const side = x === 13 || x === 53;
    R(x - 1, side ? 38 : 47, 4, side ? 20 : 11, [0.3, 1]);
    R(x - 2, 57, 6, 2.4, 0.2);
  }
  // 巻き階段
  const stairs = [];
  for (let k = 0; k <= 60; k++) {
    const u = k / 60;
    const y = 50 - u * 42;
    const w = Math.sqrt(Math.max(0, r * r - (y - cy) * (y - cy)));
    stairs.push([cx - Math.cos(u * Math.PI * 0.92) * (w + 1), y]);
  }
  part(() => { for (const p of stairs) R(p[0] - 1, p[1], 3, 2.2, 0.9); }, 1);
  stairs.forEach((p, k) => {
    if (k % 3 === 0) L(p[0], p[1], p[0], p[1] + 1.5, 0, 1);
    if (k % 5 === 0) L(p[0], p[1] - 4, p[0], p[1], 0, 2);
  });
  for (let k = 1; k < stairs.length; k++) L(stairs[k - 1][0], stairs[k - 1][1] - 4, stairs[k][0], stairs[k][1] - 4, 0, 2);
  R(27, 6, 15, 2.2, 0.7); R(32, 4, 5, 3, 0.2);
  const on = f % 16 < 8;
  E(34, 3.8, 2.5, 2.2, on ? 1 : 0.2);
  if (on) for (const s of [-1, 1]) { L(34 + s * 4.5, 3.5, 34 + s * 7, 3, 0.1, 2); L(34 + s * 4, 6, 34 + s * 6, 7.5, 0.1, 2); }
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    main.fill(-1);
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return spherical_gas_tank_mono;
},
function(){
const vanishing_message_mono = (() => {
  // 消えるメッセージ 1bit 12fps 48コマ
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
  const gone = t < 0.2 ? 0 : t < 0.62 ? (t - 0.2) / 0.42 : t < 0.72 ? 1 : t < 0.94 ? 1 - (t - 0.72) / 0.22 : 0;
  const edgeX = 55 - gone * 56;
  // 吹き出しを一時レイヤーに描く
  layer.fill(-1);
  buf = layer;
  B(6, 9, 48, 34, (x, y) => (y > 36 ? 0.55 : 0.8), 9, 2);
  P([[13, 40], [25, 41], [10.5, 53]], 0.55, 2);
  L(13, 42, 23, 42, 0.55, 4);
  const dots = f % 24;
  for (let k = 0; k < 3; k++) {
    const up = Math.floor(dots / 4) === k ? 1.4 : 0;
    E(19 + k * 11, 19 - up, 3.2, 3.2, 1, 2);
  }
  R(13, 28, 34, 3.4, 0.08, 0); R(13, 34.5, 24, 3.4, 0.15, 0);
  const src = layer.slice();
  buf = main;
  for (let y = 0; y < W; y++) {
    const gy = (y - O) / K;
    for (let x = 0; x < W; x++) {
      const v = src[y * W + x];
      if (v < 0) continue;
      const jag = (((Math.floor(y / 4) * 7) % 5) - 2) * (gone > 0 ? 1 : 0);
      if (gone === 0 || (x - O) / K + jag < edgeX) main[y * W + x] = v;
    }
  }
  // 点の粒になって消える
  if (gone > 0) {
    for (let y = 10; y < 52; y += 3.2) {
      for (let x = 8; x < 54; x += 3.2) {
        const X = Math.round(O + x * K), Y = Math.round(O + y * K);
        if (src[Y * W + X] < 0 || x < edgeX) continue;
        const d = (x - edgeX) / 18;
        if (d >= 1) continue;
        const px0 = x + d * 9 + Math.sin(y + d * 5) * 2, py = y - d * 8 + Math.cos(x) * d * 3;
        D(px0, py, (Math.floor(x + y)) % 3 ? 0.9 : 0.2, d < 0.35 ? 5 : d < 0.65 ? 3 : 2);
      }
    }
  }
  // 時計の輪
  const left = 1 - (t < 0.62 ? t / 0.62 : t < 0.72 ? 1 : 1 - (t - 0.72) / 0.28);
  E(50, 50, 11.5, 11.5, 1);
  E(50, 50, 10, 10, (x, y) => {
    const dx = x - 50, dy = y - 50, d = Math.sqrt(dx * dx + dy * dy);
    if (d < 6) return 1;
    const a = (Math.atan2(dx, -dy) + TAU) % TAU;
    return a >= (1 - left) * TAU ? 0.08 : 0.88;
  }, 1);
  E(50, 50, 6, 6, 1, 1);
  const h = (1 - left) * TAU;
  L(50, 50, 50 + Math.sin(h) * 4.4, 50 - Math.cos(h) * 4.4, 0, 2);
  L(50, 50, 50, 46.5, 0, 2); D(50, 50, 0, 4);
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    main.fill(-1);
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return vanishing_message_mono;
},
function(){
const ups_battery_mono = (() => {
  // 無停電電源装置 1bit 12fps 48コマ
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
  const power = t < 0.2 ? 0 : t < 0.85 ? 1 : 0;
  const bars = !power ? 1 : Math.min(5, 1 + Math.floor((t - 0.2) / 0.1));
  // ケーブル
  part(() => { S(12, 40, 8, 46, 1.7, 1.7, 0.25); S(8, 46, 8, 58, 1.7, 1.7, 0.25); S(8, 58, 14, 60, 1.7, 1.7, 0.25); });
  // 本体
  P([[10, 34], [18, 26], [62, 26], [55, 34]], (x, y) => (y < 28 ? 0.9 : x < 34 ? 0.65 : 0.5));
  P([[55, 34], [62, 26], [62, 50], [55, 58]], (x, y, X, Y) => ((X + Y) % 4 === 0 ? 0.6 : 0.08));
  B(10, 34, 46, 25, 0.22, 2);
  B(12, 59, 8, 3, 0.2, 0); B(46, 59, 8, 3, 0.2, 0);
  // 差込口
  for (const x of [21, 33, 45]) {
    P([[x, 32.4], [x + 4, 27.8], [x + 11, 27.8], [x + 7, 32.4]], 1);
    L(x + 4, 30, x + 4, 31.4, 0, 2); L(x + 7, 28.8, x + 7, 30.2, 0, 2);
  }
  // 電池の目盛り
  B(14, 39, 27, 13, 0.06, 1);
  R(41, 43, 2, 5, 0.8);
  for (let k = 0; k < 5; k++) {
    if (k < bars) { R(16 + k * 5, 41, 3.8, 9, power ? 1 : 0.5, 1); }
    else { R(16 + k * 5, 41, 3.8, 9, 0.5, 1); R(16.9 + k * 5, 42, 2, 7, 0.05, 0); }
  }
  // 灯と通気口
  const blink = f % 10 < 5;
  E(49, 42, 3.4, 3.4, blink ? [0.8, 1] : 0.3);
  E(49, 42, 3.4, 3.4, (x, y) => ((x - 49) * (x - 49) + (y - 42) * (y - 42) > 6 ? 0.9 : null), 0);
  if (blink) { L(49, 37.5, 49, 36, 1, 2); L(53.5, 42, 55, 42, 1, 2); L(52.5, 38.5, 53.8, 37.3, 1, 2); }
  E(49, 51, 2.8, 2.8, power ? 0.95 : 0.4);
  for (let y = 54; y < 58; y += 2) L(16, y, 39, y, 0.8, 1);
  L(58, 34, 58, 48, 0.9, 1); L(60, 32, 60, 46, 0.9, 1);
  // 稲妻の印
  const bolt = (big) => [[36, 6 - big], [23 - big, 17], [31, 17], [27, 27], [44 + big, 11], [35, 11], [42, 6 - big]];
  if (power && !(t < 0.3 && f % 2)) {
    P(bolt(t < 0.32 ? 1 : 0), (x, y) => (x + y < 48 ? 1 : x + y < 55 ? 0.85 : 0.65));
    spark(17, 12, f % 8 < 4 ? 8 : 3);
    spark(51, 18, f % 8 < 4 ? 3 : 8);
  } else if (!power) {
    const pts = bolt(0);
    pts.forEach((p, i) => {
      const q = pts[(i + 1) % pts.length];
      L(p[0], p[1], q[0], q[1], 0.25, 1);
    });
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
return ups_battery_mono;
}
]);
