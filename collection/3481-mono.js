window.pixelBatch("3481-mono",[
function(){
const plasma_arc_burst_mono = (() => {
  // プラズマ放電エフェクト 12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const PAD = 5;

  const dither = (x, y, d) => (B4[y & 3][x & 3] < d ? 2 : 1);
  function px(x, y, v, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!v || ix < PAD || ix >= S - PAD || iy < PAD || iy >= S - PAD) return;
    const i = iy * S + ix;
    buf[i] = v;
    kind[i] = k;
  }
  function line(x0, y0, x1, y1, v, r, k) {
    let ax = Math.round(x0), ay = Math.round(y0), bx = Math.round(x1), by = Math.round(y1);
    const dx = Math.abs(bx - ax), sx = ax < bx ? 1 : -1;
    const dy = -Math.abs(by - ay), sy = ay < by ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      if (r <= 0) px(ax, ay, v, k);
      else for (let oy = -r; oy <= r; oy++) for (let ox = -r; ox <= r; ox++) {
        if (ox * ox + oy * oy <= r * r + 0.35) px(ax + ox, ay + oy, v, k);
      }
      if (ax === bx && ay === by) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; ax += sx; }
      if (e2 <= dx) { err += dx; ay += sy; }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const nx = (i - cx) / rx, ny = (j - cy) / ry;
      const d = nx * nx + ny * ny;
      if (d <= 1.0) px(i, j, fn(i, j, Math.sqrt(d)), 1);
    }
  }
  function spark(cx, cy, r) {
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy - 1, 2, 2); px(cx + i, cy + 1, 2, 2);
      px(cx - 1, cy + i, 2, 2); px(cx + 1, cy + i, 2, 2);
    }
    for (let i = -r; i <= r; i++) { px(cx + i, cy, 1, 2); px(cx, cy + i, 1, 2); }
  }
  function hash(n) {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  }
  function bolt(x0, y0, ang, len, seed, isPink) {
    let cx = x0, cy = y0;
    const steps = 6;
    const segLen = len / steps;
    for (let s = 1; s <= steps; s++) {
      const jit = (hash(seed + s * 13.7) - 0.5) * 0.95;
      const nx = cx + Math.cos(ang + jit) * segLen;
      const ny = cy + Math.sin(ang + jit) * segLen;
      const outerR = s < 4 ? 3 : 2;
      line(cx, cy, nx, ny, 2, outerR, 2);
      if (isPink) {
        line(cx, cy, nx, ny, 1, s < 3 ? 2 : 1, 2);
      } else {
        line(cx, cy, nx, ny, 1, s < 4 ? 1 : 0, 2);
      }
      if (s === 2 || s === 4) {
        const bAng = ang + (hash(seed + s * 29.3) > 0.5 ? 0.65 : -0.65);
        const bx = nx + Math.cos(bAng) * (segLen * 1.4);
        const by = ny + Math.sin(bAng) * (segLen * 1.4);
        line(nx, ny, bx, by, 2, 1, 2);
        line(nx, ny, bx, by, 1, 0, 2);
      }
      cx = nx; cy = ny;
    }
  }
  function flush() {
    out.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (buf[i]) continue;
        const n4 = kind[i - 1] === 1 || kind[i + 1] === 1 || kind[i - S] === 1 || kind[i + S] === 1;
        const d4 = kind[i - S - 1] === 1 || kind[i - S + 1] === 1 || kind[i + S - 1] === 1 || kind[i + S + 1] === 1;
        const w2 = kind[i - 2] === 1 || kind[i + 2] === 1 || kind[i - 2 * S] === 1 || kind[i + 2 * S] === 1;
        if (n4 || d4 || w2) { out[i] = 2; continue; }
        const g4 = kind[i - 1] === 2 || kind[i + 1] === 2 || kind[i - S] === 2 || kind[i + S] === 2;
        if (g4) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const step = Math.floor(t / 2);
    const cx = 78, cy = 78;
    buf.fill(0); kind.fill(0);

    // 1. Six snapping radiating lightning arcs
    for (let i = 0; i < 6; i++) {
      const baseA = i * Math.PI / 3 + (hash(step * 7 + i * 3) - 0.5) * 0.45;
      const len = 44 + hash(step * 11 + i * 5) * 19;
      bolt(cx, cy, baseA, len, step * 53 + i * 19, (i & 1) === 0);
    }

    // 2. Center plasma core sphere
    ellipse(cx, cy, 20, 20, (x, y, d) => {
      if (d > 0.88) return 2;
      if (d > 0.65) return dither(x, y, 10.5);
      if (d > 0.38) return dither(x, y, 4.2);
      return 1;
    });
    spark(cx, cy, (step & 1) ? 15 : 11);

    // 3. Outer crackling sparks
    for (let k = 0; k < 7; k++) {
      const a = hash(step * 31 + k) * Math.PI * 2;
      const r = 34 + hash(step * 17 + k) * 25;
      spark(cx + Math.cos(a) * r, cy + Math.sin(a) * r, k % 3 === 0 ? 2 : 1);
    }

    flush();
    return canvas;
  };
})();
return plasma_arc_burst_mono;
},
function(){
const holo_glitch_wave_mono = (() => {
  // ホログラムノイズ波 12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const PAD = 5;

  const dither = (x, y, d) => (B4[y & 3][x & 3] < d ? 2 : 1);
  function px(x, y, v, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!v || ix < PAD || ix >= S - PAD || iy < PAD || iy >= S - PAD) return;
    const i = iy * S + ix;
    buf[i] = v;
    kind[i] = k;
  }
  function rect(x, y, w, h, v, k) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) px(i, j, v, k);
  }
  function flush() {
    out.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (buf[i]) continue;
        const n4 = kind[i - 1] === 1 || kind[i + 1] === 1 || kind[i - S] === 1 || kind[i + S] === 1;
        const d4 = kind[i - S - 1] === 1 || kind[i - S + 1] === 1 || kind[i + S - 1] === 1 || kind[i + S + 1] === 1;
        const w2 = kind[i - 2] === 1 || kind[i + 2] === 1 || kind[i - 2 * S] === 1 || kind[i + 2 * S] === 1;
        if (n4 || d4 || w2) { out[i] = 2; continue; }
        const g4 = kind[i - 1] === 2 || kind[i + 1] === 2 || kind[i - S] === 2 || kind[i + S] === 2;
        if (g4) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  const bands = [
    [27, 13, 68, 1], [44, 11, 76, -1], [59, 15, 84, 1],
    [78, 11, 80, -1], [93, 15, 74, 1], [112, 13, 59, -1]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const snap = (t % 24) >= 20;
    const amt = snap ? 0 : Math.sin(t * 0.9) * 7.5 + Math.cos(t * 2.1) * 3.8;
    buf.fill(0); kind.fill(0);

    bands.forEach(([y, h, w, dir], i) => {
      const jit = snap ? 0 : Math.round(amt * dir * (0.55 + (i % 3) * 0.25));
      const x0 = Math.max(23, Math.min(131 - w, Math.round(78 - w / 2) + jit));
      const shiftPink = snap ? 0 : (dir > 0 ? 7 : -7);

      // Rear chromatic ghost band (dense woodcut hatching)
      for (let yy = y; yy < y + h; yy++) {
        for (let xx = x0 + shiftPink; xx < x0 + w + shiftPink; xx++) {
          if (xx < 17 || xx > 137) continue;
          if (!snap && ((xx + yy * 3 + t * 2) % 19 === 0)) continue;
          if (yy === y || yy === y + h - 1) px(xx, yy, 2, 2);
          else if ((yy - y) % 3 === 0) px(xx, yy, dither(xx, yy, 11.2), 2);
          else px(xx, yy, dither(xx, yy, 7.5), 2);
        }
      }
      // Front crisp main scanline band
      for (let yy = y; yy < y + h; yy++) {
        for (let xx = x0; xx < x0 + w; xx++) {
          if (!snap && ((xx * 2 + yy + t * 5) % 23 === 0)) continue;
          if (yy === y || yy === y + h - 1 || xx === x0 || xx === x0 + w - 1) px(xx, yy, 2, 1);
          else if (yy <= y + 3) px(xx, yy, 1, 1);
          else if ((yy % 3) === 0) px(xx, yy, dither(xx, yy, (i & 1) ? 4.5 : 2.2), 1);
          else px(xx, yy, 1, 1);
        }
      }
    });

    if (!snap) {
      const sy1 = 32 + ((t * 15) % 88);
      const sy2 = 34 + ((t * 23 + 40) % 84);
      rect(29 + ((t * 6) % 25), sy1, 42, 3, 2, 2);
      rect(29 + ((t * 6) % 25), sy1 + 1, 42, 1, 1, 2);
      rect(72 - ((t * 10) % 25), sy2, 34, 3, 2, 2);
      rect(72 - ((t * 10) % 25), sy2 + 1, 34, 1, 1, 2);
      // Floating glitch pixel fragments
      rect(21 + (t % 8), 51 + (t % 17), 5, 3, 1, 2);
      rect(128 - (t % 8), 89 - (t % 17), 6, 3, 2, 2);
      rect(122 - (t % 8), 40, 4, 4, 1, 2);
    } else {
      rect(36, 74, 84, 6, 2, 2);
      rect(38, 75, 80, 4, 1, 2);
    }

    flush();
    return canvas;
  };
})();
return holo_glitch_wave_mono;
},
function(){
const ion_thruster_plume_mono = (() => {
  // イオン推進ジェット 12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const PAD = 5;

  const dither = (x, y, d) => (B4[y & 3][x & 3] < d ? 2 : 1);
  function px(x, y, v, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!v || ix < PAD || ix >= S - PAD || iy < PAD || iy >= S - PAD) return;
    const i = iy * S + ix;
    buf[i] = v;
    kind[i] = k;
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const nx = (i - cx) / rx, ny = (j - cy) / ry;
      const d = nx * nx + ny * ny;
      if (d <= 1.0) px(i, j, fn(i, j, Math.sqrt(d)), 2);
    }
  }
  function ring(cx, cy, rx, ry, thick, v) {
    const x0 = Math.floor(cx - rx - 2), x1 = Math.ceil(cx + rx + 2);
    const y0 = Math.floor(cy - ry - 2), y1 = Math.ceil(cy + ry + 2);
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const nx = (i - cx) / rx, ny = (j - cy) / ry;
      const d = Math.sqrt(nx * nx + ny * ny);
      if (Math.abs(d - 1.0) * Math.min(rx, ry) <= thick * 0.55) px(i, j, v, 2);
    }
  }
  function poly(pts, fn) {
    let minY = S, maxY = -1;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    const y0 = Math.max(PAD, Math.floor(minY)), y1 = Math.min(S - PAD - 1, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.ceil(xs[k]), xb = Math.floor(xs[k + 1]);
        for (let x = xa; x <= xb; x++) px(x, y, fn(x, y), 2);
      }
    }
  }
  function spark(cx, cy, r) {
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy - 1, 2, 2); px(cx + i, cy + 1, 2, 2);
      px(cx - 1, cy + i, 2, 2); px(cx + 1, cy + i, 2, 2);
    }
    for (let i = -r; i <= r; i++) { px(cx + i, cy, 1, 2); px(cx, cy + i, 1, 2); }
  }
  function flush() {
    out.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (buf[i]) continue;
        const n4 = kind[i - 1] === 1 || kind[i + 1] === 1 || kind[i - S] === 1 || kind[i + S] === 1;
        const d4 = kind[i - S - 1] === 1 || kind[i - S + 1] === 1 || kind[i + S - 1] === 1 || kind[i + S + 1] === 1;
        const w2 = kind[i - 2] === 1 || kind[i + 2] === 1 || kind[i - 2 * S] === 1 || kind[i + 2 * S] === 1;
        if (n4 || d4 || w2) { out[i] = 2; continue; }
        const g4 = kind[i - 1] === 2 || kind[i + 1] === 2 || kind[i - S] === 2 || kind[i + S] === 2;
        if (g4) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const flick = Math.sin(t * 1.45) * 7.5;
    const len = Math.round(109 + flick);
    const cy = 78;
    buf.fill(0); kind.fill(0);

    // 1. Translucent supersonic exhaust plume fanning rightward
    for (let dx = 0; dx <= len; dx++) {
      const u = dx / len;
      const x = 23 + dx;
      const half = Math.max(2, Math.sin(Math.pow(u, 0.55) * Math.PI) * 29 + (1 - u) * 6);
      for (let dy = -Math.ceil(half); dy <= Math.ceil(half); dy++) {
        const ad = Math.abs(dy) / half;
        if (u > 0.72 && ((x + dy + t) & 1) === 0 && ad > 0.35) continue;
        let tone;
        if (ad < 0.25 && u < 0.65) tone = 0.8;
        else if (ad < 0.55) tone = u < 0.5 ? 3.5 : 7.2;
        else if (ad < 0.82) tone = 10.5;
        else tone = 14.2;
        px(x, cy + dy, dither(x, cy + dy, tone), 1);
      }
    }

    // 2. Three shock-diamonds rippling left -> right inside plume
    const shift = (t * 4) % 29;
    for (let k = 0; k < 3; k++) {
      const dcx = 44 + k * 29 + (shift - 14) * 0.4;
      const rx = 11.5 - k * 1.7;
      const ry = 10.5 - k * 1.9;
      poly([[dcx - rx, cy], [dcx, cy - ry], [dcx + rx, cy], [dcx, cy + ry]], (x, y) => {
        const d = Math.abs(x - dcx) / rx + Math.abs(y - cy) / ry;
        if (d > 0.82) return 2;
        return 1;
      });
    }

    // 3. Two moving Mach ring bands sliding right
    for (let r = 0; r < 2; r++) {
      const rx = 38 + ((t * 6 + r * 46) % 88);
      const ry = Math.max(4, Math.round(21 * (1 - (rx - 38) / 109)));
      ring(rx, cy, 5.2, ry, 2.2, 2);
      ring(rx, cy, 4.2, ry - 1, 1.4, 1);
    }

    // 4. Blazing ignition core star at left nozzle mouth
    ellipse(25, cy, 11.5, 11.5, (x, y, d) => d > 0.82 ? 2 : 1);
    spark(25, cy, (t & 1) ? 13 : 10);

    // Exhaust spark flecks trailing right
    spark(118 + (t % 18), cy + ((t & 1) ? -11 : 11), 2);
    px(126 + ((t * 4) % 14), cy - 6 + (t % 12), 1, 2);

    flush();
    return canvas;
  };
})();
return ion_thruster_plume_mono;
},
function(){
const hyperdrive_rings_mono = (() => {
  // ハイパードライブ輪 12fps・48コマ
  const S = 152, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const PAD = 5;

  const dither = (x, y, d) => (B4[y & 3][x & 3] < d ? 2 : 1);
  function px(x, y, v, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!v || ix < PAD || ix >= S - PAD || iy < PAD || iy >= S - PAD) return;
    const i = iy * S + ix;
    buf[i] = v;
    kind[i] = k;
  }
  function line(x0, y0, x1, y1, v, k) {
    let ax = Math.round(x0), ay = Math.round(y0), bx = Math.round(x1), by = Math.round(y1);
    const dx = Math.abs(bx - ax), sx = ax < bx ? 1 : -1;
    const dy = -Math.abs(by - ay), sy = ay < by ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      px(ax, ay, v, k);
      if (ax === bx && ay === by) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; ax += sx; }
      if (e2 <= dx) { err += dx; ay += sy; }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const nx = (i - cx) / rx, ny = (j - cy) / ry;
      const d = nx * nx + ny * ny;
      if (d <= 1.0) px(i, j, fn(i, j, Math.sqrt(d)), 2);
    }
  }
  function ring(cx, cy, r, thick, fn, k) {
    const x0 = Math.floor(cx - r - thick - 1), x1 = Math.ceil(cx + r + thick + 1);
    const y0 = Math.floor(cy - r - thick - 1), y1 = Math.ceil(cy + r + thick + 1);
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const dx = i - cx, dy = j - cy;
      const d = Math.hypot(dx, dy);
      const diff = Math.abs(d - r);
      if (diff <= thick * 0.55) {
        px(i, j, fn(i, j, Math.atan2(dy, dx), diff / (thick * 0.55)), k);
      }
    }
  }
  function spark(cx, cy, r) {
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy - 1, 2, 2); px(cx + i, cy + 1, 2, 2);
      px(cx - 1, cy + i, 2, 2); px(cx + 1, cy + i, 2, 2);
    }
    for (let i = -r; i <= r; i++) { px(cx + i, cy, 1, 2); px(cx, cy + i, 1, 2); }
  }
  function flush() {
    out.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (buf[i]) continue;
        const n4 = kind[i - 1] === 1 || kind[i + 1] === 1 || kind[i - S] === 1 || kind[i + S] === 1;
        const d4 = kind[i - S - 1] === 1 || kind[i - S + 1] === 1 || kind[i + S - 1] === 1 || kind[i + S + 1] === 1;
        const w2 = kind[i - 2] === 1 || kind[i + 2] === 1 || kind[i - 2 * S] === 1 || kind[i + 2 * S] === 1;
        if (n4 || d4 || w2) { out[i] = 2; continue; }
        const g4 = kind[i - 1] === 2 || kind[i + 1] === 2 || kind[i - S] === 2 || kind[i + S] === 2;
        if (g4) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const cx = 76, cy = 76;
    buf.fill(0); kind.fill(0);

    // 1. Radial speed streaks bursting outward
    for (let i = 0; i < 16; i++) {
      const a = i * Math.PI / 8 + 0.1;
      const u = ((t / N) * 3 + (i % 4) * 0.25) % 1;
      const r0 = 11 + u * 34;
      const r1 = Math.min(61, r0 + 11 + u * 13);
      line(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0,
           cx + Math.cos(a) * r1, cy + Math.sin(a) * r1,
           2, 2);
      line(cx + Math.cos(a) * (r0 + 1), cy + Math.sin(a) * (r0 + 1),
           cx + Math.cos(a) * (r1 - 1), cy + Math.sin(a) * (r1 - 1),
           1, 2);
    }

    // 2. Five concentric expanding warp-drive rings (back -> front depth)
    const ringCount = 5;
    for (let k = 0; k < ringCount; k++) {
      const u = ((t / N) * 2 + k / ringCount) % 1;
      const r = 9 + Math.pow(u, 1.35) * 53;
      const thick = 3.2 + u * 4.8;
      ring(cx, cy, r, thick, (x, y, ang, edge) => {
        if (edge > 0.72) return 2;
        if (u > 0.72 && Math.sin(ang * 8 + t * 0.4) > 0.4) return dither(x, y, 11.2);
        if (Math.sin(ang * 4 - u * 4) > 0.35) return 1;
        return dither(x, y, u < 0.35 ? 1.5 : 5.5);
      }, u > 0.45 ? 1 : 2);
    }

    // 3. Blazing central vanishing point star
    ellipse(cx, cy, 8.5, 8.5, (x, y, d) => d > 0.78 ? 2 : 1);
    spark(cx, cy, (t & 1) ? 10 : 8);

    flush();
    return canvas;
  };
})();
return hyperdrive_rings_mono;
},
function(){
const emp_pulse_dome_mono = (() => {
  // 電磁パルス衝撃波 12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const PAD = 5;

  const dither = (x, y, d) => (B4[y & 3][x & 3] < d ? 2 : 1);
  function px(x, y, v, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!v || ix < PAD || ix >= S - PAD || iy < PAD || iy >= S - PAD) return;
    const i = iy * S + ix;
    buf[i] = v;
    kind[i] = k;
  }
  function line(x0, y0, x1, y1, v, r, k) {
    let ax = Math.round(x0), ay = Math.round(y0), bx = Math.round(x1), by = Math.round(y1);
    const dx = Math.abs(bx - ax), sx = ax < bx ? 1 : -1;
    const dy = -Math.abs(by - ay), sy = ay < by ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      if (r <= 0) px(ax, ay, v, k);
      else for (let oy = -r; oy <= r; oy++) for (let ox = -r; ox <= r; ox++) {
        if (ox * ox + oy * oy <= r * r + 0.35) px(ax + ox, ay + oy, v, k);
      }
      if (ax === bx && ay === by) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; ax += sx; }
      if (e2 <= dx) { err += dx; ay += sy; }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const nx = (i - cx) / rx, ny = (j - cy) / ry;
      const d = nx * nx + ny * ny;
      if (d <= 1.0) px(i, j, fn(i, j, Math.sqrt(d)), 2);
    }
  }
  function ring(cx, cy, rx, ry, thick, fn) {
    const x0 = Math.floor(cx - rx - 2), x1 = Math.ceil(cx + rx + 2);
    const y0 = Math.floor(cy - ry - 2), y1 = Math.ceil(cy + ry + 2);
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const nx = (i - cx) / rx, ny = (j - cy) / ry;
      const d = Math.sqrt(nx * nx + ny * ny);
      if (Math.abs(d - 1.0) * Math.min(rx, ry) <= thick * 0.55) {
        const v = fn(i, j);
        if (v) px(i, j, v, 1);
      }
    }
  }
  function spark(cx, cy, r) {
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy - 1, 2, 2); px(cx + i, cy + 1, 2, 2);
      px(cx - 1, cy + i, 2, 2); px(cx + 1, cy + i, 2, 2);
    }
    for (let i = -r; i <= r; i++) { px(cx + i, cy, 1, 2); px(cx, cy + i, 1, 2); }
  }
  function flush() {
    out.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (buf[i]) continue;
        const n4 = kind[i - 1] === 1 || kind[i + 1] === 1 || kind[i - S] === 1 || kind[i + S] === 1;
        const d4 = kind[i - S - 1] === 1 || kind[i - S + 1] === 1 || kind[i + S - 1] === 1 || kind[i + S + 1] === 1;
        const w2 = kind[i - 2] === 1 || kind[i + 2] === 1 || kind[i - 2 * S] === 1 || kind[i + 2 * S] === 1;
        if (n4 || d4 || w2) { out[i] = 2; continue; }
        const g4 = kind[i - 1] === 2 || kind[i + 1] === 2 || kind[i - S] === 2 || kind[i + S] === 2;
        if (g4) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = ((t + 12) % 24) / 24;
    const cx = 78, cy = 101;
    const R = 23 + Math.pow(u, 0.72) * 42;
    buf.fill(0); kind.fill(0);

    // 1. Expanding translucent hemispherical electric dome
    for (let y = Math.floor(cy - R - 4); y <= cy + 6; y++) {
      for (let x = Math.floor(cx - R - 4); x <= Math.ceil(cx + R + 4); x++) {
        if (y > cy + 4) continue;
        const dx = x - cx, dy = (y - cy) * 1.05;
        const r = Math.hypot(dx, dy);
        const rimW = u < 0.65 ? 5.2 : 3.2;
        if (Math.abs(r - R) < rimW) {
          if (u > 0.78 && ((x + y + t) % 4 === 0)) continue;
          const v = Math.abs(r - R) < 2.2 ? 1 : dither(x, y, u < 0.5 ? 6.2 : 10.5);
          px(x, y, v, 1);
        } else if (r < R - 2 && u < 0.75) {
          // Subtle woodcut contour band inside dome
          if (r > R * 0.62 && ((x + y) & 1) === 0) {
            px(x, y, dither(x, y, u < 0.35 ? 3.5 : 8.2), 1);
          }
        }
      }
    }

    // 2. Grounded elliptical shockwave base ring
    ring(cx, cy + 2, R, R * 0.34, u < 0.7 ? 4.4 : 2.8, (x, y) => {
      if (u > 0.75 && ((x + t) & 2) === 0) return 0;
      return u < 0.4 ? 1 : dither(x, y, 3.2);
    });

    // 3. Crawling jagged sparks along dome shell
    for (let s = 0; s < 4; s++) {
      const a0 = Math.PI + 0.3 + s * 0.65 + Math.sin(t * 0.7 + s) * 0.25;
      const a1 = a0 + 0.45;
      const x0 = cx + Math.cos(a0) * R, y0 = cy + Math.sin(a0) * R;
      const xm = cx + Math.cos((a0 + a1) * 0.5) * (R + ((t + s) & 1 ? 4 : -4));
      const ym = cy + Math.sin((a0 + a1) * 0.5) * (R + ((t + s) & 1 ? -4 : 4));
      const x1 = cx + Math.cos(a1) * R, y1 = cy + Math.sin(a1) * R;
      line(x0, y0, xm, ym, 2, 1, 2); line(x0, y0, xm, ym, 1, 0, 2);
      line(xm, ym, x1, y1, 2, 1, 2); line(xm, ym, x1, y1, 1, 0, 2);
    }

    // 4. Central EMP discharge ignition core
    const coreR = Math.max(5, 13 * (1 - u * 0.7));
    ellipse(cx, cy - 2, coreR, coreR * 0.75, (x, y, d) => d > 0.78 ? 2 : 1);
    spark(cx, cy - 2, u < 0.35 ? 12 : 6);

    // Popping outer spark dots
    for (let k = 0; k < 5; k++) {
      const a = Math.PI + 0.25 + k * 0.62;
      const sx = cx + Math.cos(a) * (R + 7 + (k & 1) * 2);
      const sy = cy + Math.sin(a) * (R + 7 + (k & 1) * 2);
      spark(sx, sy, k & 1 ? 2 : 1);
    }

    flush();
    return canvas;
  };
})();
return emp_pulse_dome_mono;
},
function(){
const cyber_data_stream_mono = (() => {
  // 電子データ光流 12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const PAD = 5;

  const dither = (x, y, d) => (B4[y & 3][x & 3] < d ? 2 : 1);
  function px(x, y, v, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!v || ix < PAD || ix >= S - PAD || iy < PAD || iy >= S - PAD) return;
    const i = iy * S + ix;
    buf[i] = v;
    kind[i] = k;
  }
  function rect(x, y, w, h, fn, k) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    const isFn = typeof fn === "function";
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) px(i, j, isFn ? fn(i, j) : fn, k);
  }
  function ring(cx, cy, rx, ry, thick, fn) {
    const x0 = Math.floor(cx - rx - 2), x1 = Math.ceil(cx + rx + 2);
    const y0 = Math.floor(cy - ry - 2), y1 = Math.ceil(cy + ry + 2);
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const nx = (i - cx) / rx, ny = (j - cy) / ry;
      const d = Math.sqrt(nx * nx + ny * ny);
      if (Math.abs(d - 1.0) * Math.min(rx, ry) <= thick * 0.55) px(i, j, fn(i, j), 2);
    }
  }
  function spark(cx, cy, r) {
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy - 1, 2, 2); px(cx + i, cy + 1, 2, 2);
      px(cx - 1, cy + i, 2, 2); px(cx + 1, cy + i, 2, 2);
    }
    for (let i = -r; i <= r; i++) { px(cx + i, cy, 1, 2); px(cx, cy + i, 1, 2); }
  }
  function flush() {
    out.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (buf[i]) continue;
        const n4 = kind[i - 1] === 1 || kind[i + 1] === 1 || kind[i - S] === 1 || kind[i + S] === 1;
        const d4 = kind[i - S - 1] === 1 || kind[i - S + 1] === 1 || kind[i + S - 1] === 1 || kind[i + S + 1] === 1;
        const w2 = kind[i - 2] === 1 || kind[i + 2] === 1 || kind[i - 2 * S] === 1 || kind[i + 2 * S] === 1;
        if (n4 || d4 || w2) { out[i] = 2; continue; }
        const g4 = kind[i - 1] === 2 || kind[i + 1] === 2 || kind[i - S] === 2 || kind[i + S] === 2;
        if (g4) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    buf.fill(0); kind.fill(0);

    // 1. Double-helix spiral energy ribbons ascending bottom -> top
    for (let y = 23; y <= 133; y++) {
      const u = (133 - y) / 110;
      const amp = 34 * (0.45 + 0.55 * Math.sin(u * Math.PI * 0.85));
      const x1 = 78 + Math.sin(u * Math.PI * 3.0 - ph * 2) * amp;
      const x2 = 78 + Math.sin(u * Math.PI * 3.0 - ph * 2 + Math.PI) * amp;
      rect(x1 - 1, y, 4, 1, 2, 2); px(x1, y, 1, 2);
      rect(x2 - 1, y, 4, 1, (x, py) => dither(x, py, 9.2), 2);
    }

    // 2. Rising crisp square voxel data cubes along spiral updraft
    const count = 26;
    for (let i = 0; i < count; i++) {
      const u = ((t / N) * 2 + i / count) % 1;
      const y = Math.round(129 - u * 103);
      const lane = i & 1;
      const amp = 34 * (0.45 + 0.55 * Math.sin(u * Math.PI * 0.9));
      const ang = u * Math.PI * 3.0 - ph * 2 + lane * Math.PI + (i % 3) * 0.25;
      const x = Math.round(78 + Math.sin(ang) * amp);
      const front = Math.cos(ang) >= 0;
      const sz = front ? (u > 0.82 ? 7 : 9) : 6;
      if (front && y + sz + 5 < 133) {
        rect(x + Math.floor(sz / 2), y + sz, 2, 9, (px0, py0) => (py0 & 1) ? 1 : 2, 2);
      }
      rect(x, y, sz, sz, (px0, py0) => {
        if (px0 === x || px0 === x + sz - 1 || py0 === y || py0 === y + sz - 1) return 2;
        if (py0 <= y + 2) return 1;
        return lane === 0 ? dither(px0, py0, front ? 2.5 : 8.5) : dither(px0, py0, front ? 9.5 : 13.5);
      }, 1);
    }

    // 3. Bottom swirl origin ring & top dissipating sparkles
    ring(78, 129, 25, 7.5, 2.8, (x) => ((x + t) & 2) ? 1 : 2);
    spark(78, 27, (t & 1) ? 5 : 3);
    spark(55, 25 + (t % 8), 2);
    spark(101, 29 + ((t + 4) % 8), 2);

    flush();
    return canvas;
  };
})();
return cyber_data_stream_mono;
},
function(){
const quantum_orbit_link_mono = (() => {
  // 量子もつれ光環 12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const PAD = 5;

  const dither = (x, y, d) => (B4[y & 3][x & 3] < d ? 2 : 1);
  function px(x, y, v, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!v || ix < PAD || ix >= S - PAD || iy < PAD || iy >= S - PAD) return;
    const i = iy * S + ix;
    buf[i] = v;
    kind[i] = k;
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const nx = (i - cx) / rx, ny = (j - cy) / ry;
      const d = nx * nx + ny * ny;
      if (d <= 1.0) px(i, j, fn(i, j, Math.sqrt(d)), 1);
    }
  }
  function ring(cx, cy, rx, ry, thick, fn) {
    const x0 = Math.floor(cx - rx - 2), x1 = Math.ceil(cx + rx + 2);
    const y0 = Math.floor(cy - ry - 2), y1 = Math.ceil(cy + ry + 2);
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const nx = (i - cx) / rx, ny = (j - cy) / ry;
      const d = Math.sqrt(nx * nx + ny * ny);
      if (Math.abs(d - 1.0) * Math.min(rx, ry) <= thick * 0.55) px(i, j, fn(i, j, Math.atan2(ny, nx)), 2);
    }
  }
  function spark(cx, cy, r) {
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy - 1, 2, 2); px(cx + i, cy + 1, 2, 2);
      px(cx - 1, cy + i, 2, 2); px(cx + 1, cy + i, 2, 2);
    }
    for (let i = -r; i <= r; i++) { px(cx + i, cy, 1, 2); px(cx, cy + i, 1, 2); }
  }
  function flush() {
    out.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (buf[i]) continue;
        const n4 = kind[i - 1] === 1 || kind[i + 1] === 1 || kind[i - S] === 1 || kind[i + S] === 1;
        const d4 = kind[i - S - 1] === 1 || kind[i - S + 1] === 1 || kind[i + S - 1] === 1 || kind[i + S + 1] === 1;
        const w2 = kind[i - 2] === 1 || kind[i + 2] === 1 || kind[i - 2 * S] === 1 || kind[i + 2 * S] === 1;
        if (n4 || d4 || w2) { out[i] = 2; continue; }
        const g4 = kind[i - 1] === 2 || kind[i + 1] === 2 || kind[i - S] === 2 || kind[i + S] === 2;
        if (g4) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    buf.fill(0); kind.fill(0);

    const lx = 44 + Math.round(Math.cos(ph) * 4.2);
    const ly = 78 + Math.round(Math.sin(ph) * 9.5);
    const rx = 112 + Math.round(Math.cos(ph + Math.PI) * 4.2);
    const ry = 78 + Math.round(Math.sin(ph + Math.PI) * 9.5);

    // 1. Intertwining twin sine-wave quantum entanglement ribbons
    const segs = 72;
    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      const x = lx + (rx - lx) * u;
      const baseY = ly + (ry - ly) * u;
      const w1 = Math.sin(u * Math.PI * 2 - ph * 3) * (17 * Math.sin(u * Math.PI));
      const y1 = baseY + w1;
      const y2 = baseY - w1;
      // Ribbon 1 (crisp white core + black border)
      px(x, y1 - 2, 2, 2); px(x, y1 - 1, 1, 2); px(x, y1, 1, 2); px(x, y1 + 1, 1, 2); px(x, y1 + 2, 2, 2);
      // Ribbon 2 (contrasting dark-dithered wave)
      px(x, y2 - 2, 2, 2); px(x, y2 - 1, dither(x, y2 - 1, 8.5), 2); px(x, y2, 2, 2); px(x, y2 + 1, dither(x, y2 + 1, 8.5), 2); px(x, y2 + 2, 2, 2);

      if (Math.abs(y1 - y2) < 4.4 && u > 0.15 && u < 0.85) {
        spark(x, baseY, (t & 1) ? 7 : 5);
      }
    }

    // 2. Orbit halos around each quantum orb
    ring(lx, ly, 18, 7.6, 2.2, (x, y, a) => Math.sin(a * 2 + ph * 2) > 0 ? 1 : 2);
    ring(rx, ry, 18, 7.6, 2.2, (x, y, a) => Math.sin(a * 2 - ph * 2) > 0 ? 2 : 1);

    // 3. Left light cyan-tone orb & right darker pink-tone orb
    ellipse(lx, ly, 14.5, 14.5, (x, y, d) => {
      if (d > 0.85) return 2;
      if (d > 0.58) return dither(x, y, 4.5);
      if (d > 0.3) return dither(x, y, 1.5);
      return 1;
    });
    spark(lx - 4, ly - 4, 2);

    ellipse(rx, ry, 14.5, 14.5, (x, y, d) => {
      if (d > 0.85) return 2;
      if (d > 0.58) return dither(x, y, 11.8);
      if (d > 0.3) return dither(x, y, 7.2);
      return 1;
    });
    spark(rx - 4, ry - 4, 2);

    flush();
    return canvas;
  };
})();
return quantum_orbit_link_mono;
},
function(){
const hex_forcefield_hit_mono = (() => {
  // 六角シールド波紋 12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const PAD = 5;

  const dither = (x, y, d) => (B4[y & 3][x & 3] < d ? 2 : 1);
  function px(x, y, v, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!v || ix < PAD || ix >= S - PAD || iy < PAD || iy >= S - PAD) return;
    const i = iy * S + ix;
    buf[i] = v;
    kind[i] = k;
  }
  function ellipse(cx, cy, rx, ry, v) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const nx = (i - cx) / rx, ny = (j - cy) / ry;
      if (nx * nx + ny * ny <= 1.0) px(i, j, v, 2);
    }
  }
  function spark(cx, cy, r) {
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy - 1, 2, 2); px(cx + i, cy + 1, 2, 2);
      px(cx - 1, cy + i, 2, 2); px(cx + 1, cy + i, 2, 2);
    }
    for (let i = -r; i <= r; i++) { px(cx + i, cy, 1, 2); px(cx, cy + i, 1, 2); }
  }
  function flush() {
    out.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (buf[i]) continue;
        const n4 = kind[i - 1] === 1 || kind[i + 1] === 1 || kind[i - S] === 1 || kind[i + S] === 1;
        const d4 = kind[i - S - 1] === 1 || kind[i - S + 1] === 1 || kind[i + S - 1] === 1 || kind[i + S + 1] === 1;
        const w2 = kind[i - 2] === 1 || kind[i + 2] === 1 || kind[i - 2 * S] === 1 || kind[i + 2 * S] === 1;
        if (n4 || d4 || w2) { out[i] = 2; continue; }
        const g4 = kind[i - 1] === 2 || kind[i + 1] === 2 || kind[i - S] === 2 || kind[i + S] === 2;
        if (g4) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t % 24) / 24;
    const waveR = u * 72;
    const cx = 78, cy = 78;
    buf.fill(0); kind.fill(0);

    // 1. Hexagonal honeycomb energy shield dome
    for (let y = 21; y <= 135; y++) {
      for (let x = 21; x <= 135; x++) {
        const dShield = Math.hypot((x - cx) / 51, (y - cy) / 53);
        if (dShield > 1.0) continue;
        const s = 15;
        const row = Math.floor(y / 13);
        const hx = ((x + ((row & 1) ? 7.5 : 0)) % s + s) % s;
        const hy = ((y % 13) + 13) % 13;
        const edge = (hx < 2.1 || hy < 2.1 || (Math.abs(hx - 7.5) < 1.3 && hy < 4.5));
        const dHit = Math.hypot(x - cx, y - cy);
        const nearWave = Math.abs(dHit - waveR);

        if (dShield > 0.91) {
          px(x, y, nearWave < 10 ? 1 : dither(x, y, 4.5), 1);
        } else if (edge) {
          if (nearWave < 9) px(x, y, 1, 1);
          else if (nearWave < 20) px(x, y, dither(x, y, 4.5), 1);
          else px(x, y, 2, 1);
        } else if (nearWave < 8 && u < 0.85) {
          px(x, y, dither(x, y, u < 0.35 ? 1.5 : 4.2), 1);
        } else if (dHit < 21 && u < 0.28) {
          px(x, y, 1, 1);
        } else if (dShield < 0.86) {
          px(x, y, dither(x, y, 12.2), 1);
        }
      }
    }

    // 2. Central blazing white impact flash at hit start
    if (u < 0.42) {
      const r = Math.round((1 - u / 0.42) * 15) + 4;
      spark(cx, cy, r);
      ellipse(cx, cy, Math.max(4, r * 0.45), Math.max(4, r * 0.45), 1);
    }
    // Outer ripple glint sparks
    if (u > 0.15 && u < 0.85) {
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI * 0.5 + 0.4;
        spark(cx + Math.cos(a) * Math.min(48, waveR), cy + Math.sin(a) * Math.min(48, waveR), 2);
      }
    }

    flush();
    return canvas;
  };
})();
return hex_forcefield_hit_mono;
},
function(){
const plasma_fuel_cell_mono = (() => {
  // プラズマ燃料セル 12fps・48コマ
  const S = 152, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const PAD = 5;
  let curK = 1;

  const dither = (x, y, d) => (B4[y & 3][x & 3] < d ? 2 : 1);
  function px(x, y, v, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!v || ix < PAD || ix >= S - PAD || iy < PAD || iy >= S - PAD) return;
    const i = iy * S + ix;
    buf[i] = v;
    kind[i] = k === undefined ? curK : k;
  }
  function rect(x, y, w, h, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    const isFn = typeof fn === "function";
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) px(i, j, isFn ? fn(i, j) : fn);
  }
  function rrect(x, y, w, h, r, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    const isFn = typeof fn === "function";
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
      const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
      if (dx * dx + dy * dy <= r * r + 0.35) px(i, j, isFn ? fn(i, j) : fn);
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    const isFn = typeof fn === "function";
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const nx = (i - cx) / rx, ny = (j - cy) / ry;
      const d = nx * nx + ny * ny;
      if (d <= 1.0) px(i, j, isFn ? fn(i, j, Math.sqrt(d)) : fn);
    }
  }
  function spark(cx, cy, r) {
    for (let i = -r; i <= r; i++) { px(cx + i, cy, 1, 2); px(cx, cy + i, 1, 2); }
    px(cx - 1, cy - 1, 2, 2); px(cx + 1, cy - 1, 2, 2);
    px(cx - 1, cy + 1, 2, 2); px(cx + 1, cy + 1, 2, 2);
  }
  function flush() {
    out.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (buf[i]) continue;
        const n4 = kind[i - 1] === 1 || kind[i + 1] === 1 || kind[i - S] === 1 || kind[i + S] === 1;
        const d4 = kind[i - S - 1] === 1 || kind[i - S + 1] === 1 || kind[i + S - 1] === 1 || kind[i + S + 1] === 1;
        const w2 = kind[i - 2] === 1 || kind[i + 2] === 1 || kind[i - 2 * S] === 1 || kind[i + 2 * S] === 1;
        if (n4 || d4 || w2) { out[i] = 2; continue; }
        const g4 = kind[i - 1] === 2 || kind[i + 1] === 2 || kind[i - S] === 2 || kind[i + S] === 2;
        if (g4) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const ledOn = (t % 16) < 8;
    buf.fill(0); kind.fill(0);
    curK = 1;

    // 1. Clear cylindrical tube filled with bubbling undulating plasma liquid
    rect(48, 32, 55, 88, (x, y) => {
      const wave = Math.sin(x * 0.16 + ph * 2) * 1.4;
      const dMid = Math.abs(x - 76);
      const glow = 0.5 + 0.5 * Math.sin(y * 0.12 - ph * 2 + wave);
      if (dMid < 9 && glow > 0.35) return 1;
      if (dMid < 18) return dither(x, y, glow > 0.45 ? 3.5 : 7.8);
      return dither(x, y, glow > 0.55 ? 8.2 : 12.2);
    });
    // Rising plasma bubbles
    for (let b = 0; b < 5; b++) {
      const u = ((t / N) * 2 + b * 0.2) % 1;
      const bx = 57 + (b * 11) % 38 + Math.round(Math.sin(u * Math.PI * 2 + b) * 3.2);
      const by = Math.round(114 - u * 78);
      const rad = b % 2 === 0 ? 5.2 : 3.6;
      ellipse(bx, by, rad, rad, (x, y, d) => d > 0.72 ? 2 : 1);
    }
    // Vertical specular glass sheen streak
    for (let y = 36; y <= 114; y++) {
      if ((y % 7) < 5) { px(55, y, 1); px(56, y, 1); }
      if ((y & 1) === 0) px(95, y, 1);
    }

    // 2. Protective silver outer cage struts & horizontal rings
    rect(42, 34, 8, 84, (x, y) => (x === 42 || x === 49) ? 2 : (x <= 44 ? 1 : dither(x, y, 6.2)));
    rect(101, 34, 8, 84, (x, y) => (x === 101 || x === 108) ? 2 : (x <= 103 ? dither(x, y, 5.2) : dither(x, y, 12.2)));
    [55, 76, 97].forEach((ry) => {
      rect(44, ry, 63, 6, (x, y) => {
        if (y === ry || y === ry + 5) return 2;
        if (y === ry + 1) return 1;
        return dither(x, y, x > 53 && x < 98 ? 8.2 : 11.8);
      });
    });

    // 3. Heavy top & bottom silver metallic caps
    rrect(36, 15, 80, 21, 6, (x, y) => {
      if (y < 20) return 1;
      if (y < 28) return dither(x, y, 5.2);
      return dither(x, y, 12.5);
    });
    rrect(36, 116, 80, 21, 6, (x, y) => {
      if (y < 121) return 1;
      if (y < 129) return dither(x, y, 7.5);
      return dither(x, y, 13.8);
    });
    // Terminal cap nub
    rrect(59, 9, 34, 8, 2, (x, y) => y < 12 ? 1 : dither(x, y, 6.5));

    // 4. Blinking status LEDs on both caps
    rect(67, 21, 17, 6, (x, y) => (y === 21 || y === 26 || x === 67 || x === 83) ? 2 : (ledOn ? 1 : dither(x, y, 11.2)));
    rect(67, 122, 17, 6, (x, y) => (y === 122 || y === 127 || x === 67 || x === 83) ? 2 : (ledOn ? 1 : dither(x, y, 11.2)));
    if (ledOn) spark(76, 24, 3);

    flush();
    return canvas;
  };
})();
return plasma_fuel_cell_mono;
},
function(){
const carbon_fiber_sheet_mono = (() => {
  // カーボン繊維プレート 12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const PAD = 5;

  const dither = (x, y, d) => (B4[y & 3][x & 3] < d ? 2 : 1);
  function px(x, y, v, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!v || ix < PAD || ix >= S - PAD || iy < PAD || iy >= S - PAD) return;
    const i = iy * S + ix;
    buf[i] = v;
    kind[i] = k;
  }
  function rrect(x, y, w, h, r, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    const isFn = typeof fn === "function";
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
      const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
      if (dx * dx + dy * dy <= r * r + 0.35) px(i, j, isFn ? fn(i, j) : fn, 1);
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const nx = (i - cx) / rx, ny = (j - cy) / ry;
      const d = nx * nx + ny * ny;
      if (d <= 1.0) px(i, j, fn(i, j, Math.sqrt(d)), 1);
    }
  }
  function spark(cx, cy, r) {
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy - 1, 2, 2); px(cx + i, cy + 1, 2, 2);
      px(cx - 1, cy + i, 2, 2); px(cx + 1, cy + i, 2, 2);
    }
    for (let i = -r; i <= r; i++) { px(cx + i, cy, 1, 2); px(cx, cy + i, 1, 2); }
  }
  function flush() {
    out.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (buf[i]) continue;
        const n4 = kind[i - 1] === 1 || kind[i + 1] === 1 || kind[i - S] === 1 || kind[i + S] === 1;
        const d4 = kind[i - S - 1] === 1 || kind[i - S + 1] === 1 || kind[i + S - 1] === 1 || kind[i + S + 1] === 1;
        const w2 = kind[i - 2] === 1 || kind[i + 2] === 1 || kind[i - 2 * S] === 1 || kind[i + 2 * S] === 1;
        if (n4 || d4 || w2) { out[i] = 2; continue; }
        const g4 = kind[i - 1] === 2 || kind[i + 1] === 2 || kind[i - S] === 2 || kind[i + S] === 2;
        if (g4) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sweep = -38 + (t / N) * 305;
    buf.fill(0); kind.fill(0);

    // 1. Thick beveled 3/4 slab underside thickness
    rrect(19, 40, 118, 82, 10, 2);

    // 2. Matte-black diagonal 2x2 twill carbon-fiber composite plate
    rrect(19, 32, 118, 82, 10, (x, y) => {
      if (y <= 34 || x <= 21) return 1;
      if (y >= 111 || x >= 134) return 2;

      const u = (x + y) & 15;
      const v = (x - y + 400) & 15;
      const weaveA = (u < 8 && v < 8) || (u >= 8 && v >= 8);
      const stripe = (x + y) & 1;

      const d = Math.abs((x * 1.1 + y * 0.9) - sweep);
      if (d < 4.5) return weaveA ? 1 : dither(x, y, 2.2);
      if (d < 11.5) return weaveA ? dither(x, y, 3.0) : dither(x, y, 6.2);
      if (d < 20.0) return weaveA ? dither(x, y, 7.5) : dither(x, y, 10.5);

      return weaveA ? dither(x, y, stripe ? 10.8 : 13.5) : dither(x, y, stripe ? 14.5 : 12.2);
    });

    // 3. Precision corner mounting rivet holes
    [[30,42],[126,42],[30,103],[126,103]].forEach(([rx, ry]) => {
      ellipse(rx, ry, 4.8, 4.8, (x, y, d) => {
        if (d > 0.78) return 1;
        return d < 0.45 ? 2 : dither(x, y, 10.5);
      });
      px(rx - 2, ry - 2, 1, 1);
    });

    // Sparkle glint riding along top bevel edge as gloss passes
    if (sweep > 46 && sweep < 168) {
      const gx = Math.max(27, Math.min(126, Math.round((sweep - 32) / 1.1)));
      spark(gx, 34, 4);
    }

    flush();
    return canvas;
  };
})();
return carbon_fiber_sheet_mono;
}
]);
