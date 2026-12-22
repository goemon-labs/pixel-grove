window.pixelBatch("3301-mono",[
function(){
const spinningslash_mono = (() => {
  // 回転斬りの軌跡　12fps・36コマ
  const S = 156;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // 0 empty, 1 WHITE, 2 BLACK
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const mask = new Uint8Array(S * S);

  function setTone(x, y, lvl, pri) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    if (pri < mask[i]) return;
    mask[i] = pri;
    const b = BAYER[(iy & 3) * 4 + (ix & 3)];
    grid[i] = b < lvl ? 1 : 2;
  }

  function setRaw(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    out[iy * S + ix] = col;
  }

  function discTone(cx, cy, r, lvl, pri) {
    const r2 = r * r;
    const x0 = Math.max(5, Math.floor(cx - r));
    const x1 = Math.min(S - 6, Math.ceil(cx + r));
    const y0 = Math.max(5, Math.floor(cy - r));
    const y1 = Math.min(S - 6, Math.ceil(cy + r));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy * dy <= r2) setTone(x, y, lvl, pri);
      }
    }
  }

  function applyOutline() {
    out.set(grid);
    // Pass 1: 4-neighbor ink ring
    for (let y = 3; y < S - 3; y++) {
      const row = y * S;
      for (let x = 3; x < S - 3; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 2;
      }
    }
    // Pass 2: rounded 2px outer ink ring (heavier on lower shadow edge)
    for (let y = 3; y < S - 3; y++) {
      const row = y * S;
      const bot = y > 82;
      for (let x = 3; x < S - 3; x++) {
        const i = row + x;
        if (out[i]) continue;
        if (grid[i - S - 1] || grid[i - S + 1] || grid[i + S - 1] || grid[i + S + 1] ||
            grid[i - 2] || grid[i + 2] || grid[i - S * 2] || (bot && grid[i + S * 2]) ||
            grid[i + S * 2]) {
          out[i] = 2;
        }
      }
    }
  }

  function sparkle(cx, cy, len) {
    const ix = Math.round(cx), iy = Math.round(cy);
    for (let k = -len - 1; k <= len + 1; k++) {
      setRaw(ix + k, iy - 1, 2);
      setRaw(ix + k, iy + 1, 2);
      setRaw(ix - 1, iy + k, 2);
      setRaw(ix + 1, iy + k, 2);
    }
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 4) setRaw(ix + dx, iy + dy, 2);
      }
    }
    for (let k = -len; k <= len; k++) {
      setRaw(ix + k, iy, 1);
      setRaw(ix, iy + k, 1);
    }
    const dl = Math.floor(len * 0.48);
    for (let k = -dl; k <= dl; k++) {
      setRaw(ix + k, iy + k, 1);
      setRaw(ix + k, iy - k, 1);
    }
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 2) setRaw(ix + dx, iy + dy, 1);
      }
    }
  }

  const sparks = [
    [0.22, 5.2, -3.2, 1],
    [0.45, 4.4, 4.4, 0],
    [0.70, 5.8, -2.2, 1],
    [0.96, 4.2, 3.0, 0],
    [1.28, 5.2, -3.8, 0],
    [1.60, 4.0, 2.0, 0],
    [2.05, 3.6, -2.2, 0]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);
    mask.fill(0);

    const cx = 77.5;
    const cy = 77.5;
    const headA = u * TAU - 0.6;
    const rx = 54.0;
    const ry = 36.0;

    // Inner slipstream echo ribbon
    for (let i = 0; i <= 110; i++) {
      const p = i / 110;
      const a = headA - (1 - p) * TAU * 0.72;
      const depth = Math.sin(a);
      const rScale = 0.67 + 0.035 * Math.sin(p * 6);
      const x = cx + Math.cos(a) * rx * rScale;
      const y = cy + Math.sin(a) * ry * rScale - depth * 2.5;
      const w = 3.6 * Math.sin(p * Math.PI * 0.85);
      if (w < 0.8) continue;
      discTone(x, y, w, p > 0.55 ? 8 : 4, 2);
      if (p > 0.45) discTone(x, y, w * 0.6, p > 0.72 ? 16 : 12, 3);
    }

    // Main horizontal 360-degree razor slash ribbon
    const steps = 200;
    for (let i = 0; i <= steps; i++) {
      const p = i / steps;
      const a = headA - (1 - p) * TAU * 0.94;
      const ca = Math.cos(a), sa = Math.sin(a);
      const x = cx + ca * rx;
      const y = cy + sa * ry;
      const persp = 0.82 + (sa + 1) * 0.19;
      const env = p < 0.86
        ? Math.pow(p / 0.86, 0.85)
        : Math.sin(((1 - p) / 0.14) * Math.PI * 0.5);
      const w = (1.5 + 9.8 * env) * persp;
      if (w < 0.9) continue;

      // Dark woodcut outer belly shading -> crisp halftone -> pure white razor leading edge
      discTone(x, y, w, 2, 10 + Math.round(p * 4));
      if (w > 2.2) {
        discTone(x + ca * 1.4, y + sa * 0.9, w * 0.84, p > 0.25 ? 6 : 3, 15 + Math.round(p * 4));
      }
      if (w > 2.4 && p > 0.16) {
        discTone(x + ca * 2.2, y + sa * 1.4, w * 0.68, p > 0.40 ? 11 : 8, 22 + Math.round(p * 4));
      }
      if (p > 0.30 && w > 2.0) {
        discTone(x + ca * 2.8, y + sa * 1.7, w * 0.52, 14, 30 + Math.round(p * 4));
      }
      if (p > 0.48 && w > 1.8) {
        discTone(x + ca * 3.3, y + sa * 2.0, Math.max(1.0, w * 0.38), 16, 40 + Math.round(p * 4));
      }
      if (p > 0.65) {
        discTone(x + ca * 3.8, y + sa * 2.2, Math.max(1.0, w * 0.26), 16, 50);
      }
    }

    // Bold engraved black ink outline (fast 2-pass)
    applyOutline();

    // Delicate center horizontal spin dashes (sleek 1px halo instead of chunky blobs)
    for (let k = 0; k < 6; k++) {
      const a = headA + k * (TAU / 6);
      for (let j = 0; j < 7; j++) {
        const aj = a + j * 0.055;
        const x = (cx + Math.cos(aj) * 23.5 + 0.5) | 0;
        const y = (cy + Math.sin(aj) * 14.0 + 0.5) | 0;
        setRaw(x, y - 1, 2); setRaw(x, y + 1, 2);
        setRaw(x - 1, y, 2); setRaw(x + 1, y, 2);
      }
      for (let j = 0; j < 7; j++) {
        const aj = a + j * 0.055;
        const x = (cx + Math.cos(aj) * 23.5 + 0.5) | 0;
        const y = (cy + Math.sin(aj) * 14.0 + 0.5) | 0;
        setRaw(x, y, j < 4 ? 1 : (j & 1 ? 1 : 2));
      }
    }

    // Crisp outer razor speed-arc highlight with ink backing
    for (let i = 0; i <= 68; i++) {
      const p = i / 68;
      const a = headA - (1 - p) * 1.38;
      const rr = rx + 6.5 * (0.35 + 0.65 * p);
      const ry2 = ry + 4.2 * (0.35 + 0.65 * p);
      const x = Math.round(cx + Math.cos(a) * rr);
      const y = Math.round(cy + Math.sin(a) * ry2);
      setRaw(x, y - 1, 2);
      setRaw(x, y + 1, 2);
      setRaw(x - 1, y, 2);
      setRaw(x + 1, y, 2);
    }
    for (let i = 0; i <= 68; i++) {
      const p = i / 68;
      const a = headA - (1 - p) * 1.38;
      const rr = rx + 6.5 * (0.35 + 0.65 * p);
      const ry2 = ry + 4.2 * (0.35 + 0.65 * p);
      const x = Math.round(cx + Math.cos(a) * rr);
      const y = Math.round(cy + Math.sin(a) * ry2);
      setRaw(x, y, p > 0.3 ? 1 : (i & 1 ? 1 : 2));
      if (p > 0.62) setRaw(x + Math.round(Math.cos(a)), y + Math.round(Math.sin(a)), 1);
    }

    // Trailing ink-haloed diamond sparks flung tangentially
    for (let i = 0; i < sparks.length; i++) {
      const [lag, dr, dy, big] = sparks[i];
      const pulse = (u * 3 + i * 0.19) % 1;
      const a = headA - lag - pulse * 0.28;
      const rOff = dr + pulse * 3.0;
      const sx = Math.round(cx + Math.cos(a) * (rx + rOff));
      const sy = Math.round(cy + Math.sin(a) * (ry + rOff * 0.65) + dy);
      if (big && pulse < 0.55) {
        sparkle(sx, sy, 4);
      } else {
        setRaw(sx - 1, sy, 2); setRaw(sx + 1, sy, 2);
        setRaw(sx, sy - 1, 2); setRaw(sx, sy + 1, 2);
        setRaw(sx, sy, 1);
      }
    }

    // Blazing tip glint star
    const hx = cx + Math.cos(headA) * rx;
    const hy = cy + Math.sin(headA) * ry;
    const glintLen = 10 + Math.round(4 * (0.5 + 0.5 * Math.sin(u * TAU * 3)));
    sparkle(hx, hy, glintLen);

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return spinningslash_mono;
},
function(){
const upperslash_mono = (() => {
  // 斬り上げの弧　12fps・36コマ
  const S = 156;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const mask = new Uint8Array(S * S);

  function setTone(x, y, lvl, pri) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    if (pri < mask[i]) return;
    mask[i] = pri;
    grid[i] = BAYER[(iy & 3) * 4 + (ix & 3)] < lvl ? 1 : 2;
  }

  function setRaw(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    out[iy * S + ix] = col;
  }

  function discTone(cx, cy, r, lvl, pri) {
    const r2 = r * r;
    const x0 = Math.max(5, Math.floor(cx - r));
    const x1 = Math.min(S - 6, Math.ceil(cx + r));
    const y0 = Math.max(5, Math.floor(cy - r));
    const y1 = Math.min(S - 6, Math.ceil(cy + r));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy * dy <= r2) setTone(x, y, lvl, pri);
      }
    }
  }

  function arcPoint(s) {
    const x = 32 + s * 86 + Math.sin(s * Math.PI) * 32;
    const y = 124 - s * 94 + Math.sin(s * Math.PI) * 23;
    return [x, y];
  }

  function applyOutline(thick) {
    out.set(grid);
    const t2 = thick * thick;
    const ti = Math.ceil(thick);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const idx = row + x;
        if (grid[idx]) continue;
        let hit = false;
        const lim = y > 82 ? ti : Math.min(ti, 2);
        for (let dy = -lim; dy <= lim && !hit; dy++) {
          const ny = y + dy;
          if (ny < 0 || ny >= S) continue;
          const nrow = ny * S;
          for (let dx = -lim; dx <= lim; dx++) {
            const nx = x + dx;
            if (nx < 0 || nx >= S) continue;
            if (dx * dx + dy * dy <= t2 + (dy < 0 ? 1.2 : 0) && grid[nrow + nx]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) out[idx] = 2;
      }
    }
  }

  function flare(cx, cy, len) {
    const ix = Math.round(cx), iy = Math.round(cy);
    for (let k = -len - 1; k <= len + 1; k++) {
      setRaw(ix + k, iy - 1, 2); setRaw(ix + k, iy + 1, 2);
      setRaw(ix - 1, iy + k, 2); setRaw(ix + 1, iy + k, 2);
    }
    const dl = Math.floor(len * 0.55);
    for (let k = -dl - 1; k <= dl + 1; k++) {
      setRaw(ix + k, iy + k - 1, 2); setRaw(ix + k, iy + k + 1, 2);
      setRaw(ix + k, iy - k - 1, 2); setRaw(ix + k, iy - k + 1, 2);
    }
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 4) setRaw(ix + dx, iy + dy, 2);
      }
    }
    for (let k = -len; k <= len; k++) {
      setRaw(ix + k, iy, 1); setRaw(ix, iy + k, 1);
    }
    for (let k = -dl; k <= dl; k++) {
      setRaw(ix + k, iy + k, 1); setRaw(ix + k, iy - k, 1);
    }
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 2) setRaw(ix + dx, iy + dy, 1);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N + 0.52) % 1;
    grid.fill(0);
    mask.fill(0);

    const headS = Math.min(1.0, u / 0.50);
    const tailS = u < 0.25 ? 0 : Math.min(0.86, Math.pow((u - 0.25) / 0.75, 1.35) * 0.88);
    const widthScale = u < 0.55 ? 0.92 + 0.22 * (u / 0.55) : Math.max(0.38, 1.14 - (u - 0.55) * 1.7);

    // Ghost echo ribbon behind main slash
    for (let i = 0; i <= 140; i++) {
      const s = i / 140;
      const [gx, gy] = arcPoint(s);
      if (s >= 0.02 && s <= 0.96) {
        const gEnv = Math.sin(s * Math.PI);
        const gw = 3.4 * gEnv;
        if (gw > 0.9) discTone(gx - 7, gy - 4.5, gw, 5, 2);
      }
    }

    // Main razor rising crescent slash
    const steps = 190;
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      if (s < tailS || s > headS) continue;
      const span = Math.max(0.18, headS - tailS);
      const p = (s - tailS) / span;
      const [x, y] = arcPoint(s);
      const env = Math.sin(Math.pow(p, 0.72) * Math.PI * 0.92);
      const w = (1.6 + 14.0 * env * widthScale) * (0.55 + 0.45 * Math.sin(s * Math.PI * 0.8 + 0.25));
      if (w < 0.9) continue;

      discTone(x, y, w, 2, 10);
      if (w > 2.2) discTone(x + 2.0, y + 1.3, w * 0.82, 6, 15);
      if (w > 2.6) discTone(x + 3.4, y + 2.2, w * 0.65, 11, 20);
      if (w > 2.4 && p > 0.14) discTone(x + 4.4, y + 2.6, w * 0.50, 14, 26);
      if (w > 2.0 && p > 0.30) discTone(x + 5.0, y + 2.9, w * 0.36, 16, 34);
      if (p > 0.50) discTone(x + 5.5, y + 3.1, Math.max(1.0, w * 0.25), 16, 42);
    }

    applyOutline(2.4);

    // Secondary crisp upper inner energy streak
    for (let i = 0; i <= 85; i++) {
      const s = 0.08 + (i / 85) * 0.84;
      if (s > headS || s < tailS * 0.8) continue;
      const [x, y] = arcPoint(s);
      const nx = x - 8.5 - Math.sin(s * Math.PI) * 6.5;
      const ny = y - 6.0 - Math.sin(s * Math.PI) * 4.5;
      const p = (s - tailS * 0.8) / Math.max(0.2, headS - tailS * 0.8);
      setRaw(nx - 1, ny, 2); setRaw(nx + 1, ny, 2);
      setRaw(nx, ny - 1, 2); setRaw(nx, ny + 1, 2);
      setRaw(nx, ny, p > 0.45 ? 1 : (i & 1 ? 1 : 2));
    }

    // Rising engraved spark flecks trailing off arc
    for (let i = 0; i < 8; i++) {
      const su = (u * 1.5 + i * 0.13) % 1;
      const s = 0.08 + (i / 8) * 0.82;
      const [bx, by] = arcPoint(s);
      const sx = bx - 11 + (i % 3) * 9 + su * 8;
      const sy = by - su * 13;
      setRaw(sx - 1, sy, 2); setRaw(sx + 1, sy, 2);
      setRaw(sx, sy - 1, 2); setRaw(sx, sy + 1, 2);
      setRaw(sx, sy, 1);
      if (su < 0.35 && i % 2 === 0) {
        setRaw(sx + 1, sy, 1); setRaw(sx + 2, sy, 2);
      }
    }

    // Strong tip flash flare
    const [tx, ty] = arcPoint(headS);
    const tipBoost = u >= 0.42 && u <= 0.78
      ? Math.sin(((u - 0.42) / 0.36) * Math.PI)
      : 0.22;
    flare(tx, ty, Math.round(9 + tipBoost * 11));

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return upperslash_mono;
},
function(){
const flameslash_mono = (() => {
  // 炎を纏う斬撃　12fps・36コマ
  const S = 156;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const mask = new Uint8Array(S * S);

  function setTone(x, y, lvl, pri) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    if (pri < mask[i]) return;
    mask[i] = pri;
    grid[i] = BAYER[(iy & 3) * 4 + (ix & 3)] < lvl ? 1 : 2;
  }

  function setRaw(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    out[iy * S + ix] = col;
  }

  function discTone(cx, cy, r, lvl, pri) {
    const r2 = r * r;
    const x0 = Math.max(5, Math.floor(cx - r));
    const x1 = Math.min(S - 6, Math.ceil(cx + r));
    const y0 = Math.max(5, Math.floor(cy - r));
    const y1 = Math.min(S - 6, Math.ceil(cy + r));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy * dy <= r2) setTone(x, y, lvl, pri);
      }
    }
  }

  function arcPoint(s) {
    const x = 28 + s * 96 + Math.sin(s * Math.PI) * 26;
    const y = 30 + s * 94 - Math.sin(s * Math.PI) * 26;
    return [x, y];
  }

  function applyOutline(thick) {
    out.set(grid);
    const t2 = thick * thick;
    const ti = Math.ceil(thick);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const idx = row + x;
        if (grid[idx]) continue;
        let hit = false;
        const lim = y > 82 ? ti : Math.min(ti, 2);
        for (let dy = -lim; dy <= lim && !hit; dy++) {
          const ny = y + dy;
          if (ny < 0 || ny >= S) continue;
          const nrow = ny * S;
          for (let dx = -lim; dx <= lim; dx++) {
            const nx = x + dx;
            if (nx < 0 || nx >= S) continue;
            if (dx * dx + dy * dy <= t2 + (dy < 0 ? 1.0 : 0) && grid[nrow + nx]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) out[idx] = 2;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N + 0.50) % 1;
    const phase = (t / N) * TAU;
    grid.fill(0);
    mask.fill(0);

    // Wild sweeping flame licks trailing backward-upward
    for (let i = 0; i < 10; i++) {
      const s = 0.08 + i * 0.082;
      const [bx, by] = arcPoint(s);
      const flick = Math.sin(phase * 3 + i * 1.7);
      const arch = Math.sin(s * Math.PI);
      const len = 13 + arch * 26 + flick * 6;
      const steps = Math.ceil(len * 0.8);
      for (let j = 0; j <= steps; j++) {
        const v = j / Math.max(1, steps);
        const fx = bx - v * (len * 0.90) + Math.sin(v * 5.0 - phase * 3 + i) * 4.5 * v;
        const fy = by - v * (len * 0.18) - Math.sin(v * 3.0) * 3.4 + v * (len * 0.34);
        const r = Math.pow(1 - v, 0.72) * (5.6 + arch * 2.8);
        if (r < 0.8) continue;
        // Heat-mapped 1-bit dithering: bright root -> halftone mid -> dark tip
        const lvl = v < 0.2 ? 14 : v < 0.42 ? 11 : v < 0.65 ? 7 : v < 0.85 ? 4 : 2;
        const pri = 1 + Math.round((1 - v) * 8);
        discTone(fx, fy, r, lvl, pri);
      }
    }

    // Razor crescent fire-blade sweeping top-left -> bottom-right
    const pulse = 0.5 + 0.5 * Math.cos(phase);
    const headS = Math.min(1.0, 0.76 + pulse * 0.24);
    const steps = 180;
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      if (s > headS) continue;
      const p = s / Math.max(0.2, headS);
      const [x, y] = arcPoint(s);
      const env = Math.sin(Math.pow(p, 0.78) * Math.PI);
      const w = Math.pow(env, 0.92) * 12.6;
      if (w < 0.85) continue;

      discTone(x, y, w, 2, 12);
      if (w > 2.0) discTone(x + 1.3, y - 1.1, w * 0.82, 5, 18);
      if (w > 2.2) discTone(x + 2.6, y - 2.2, w * 0.65, 9, 24);
      if (w > 2.2) discTone(x + 3.5, y - 2.8, w * 0.48, 13, 30);
      if (p > 0.16 && p < 0.94) discTone(x + 4.3, y - 3.4, Math.max(1.0, w * 0.34), 16, 38);
    }

    applyOutline(2.4);

    // Leading flame tip cross flare
    const [hx, hy] = arcPoint(headS);
    const fl = 8 + Math.round(pulse * 6);
    for (let k = -fl - 1; k <= fl + 1; k++) {
      setRaw(hx + k, hy - 1, 2); setRaw(hx + k, hy + 1, 2);
      setRaw(hx - 1, hy + k, 2); setRaw(hx + 1, hy + k, 2);
    }
    for (let k = -fl; k <= fl; k++) {
      setRaw(hx + k, hy, 1); setRaw(hx, hy + k, 1);
    }

    // Scattered crisp ink-rimmed embers trailing behind
    for (let i = 0; i < 8; i++) {
      const ep = (u * 2 + i * 0.14) % 1;
      const s = 0.12 + i * 0.10;
      const [bx, by] = arcPoint(s);
      const ex = Math.round(bx - (14 + ep * 26) + (i % 3) * 4);
      const ey = Math.round(by + (i % 2 ? -11 : 11) * ep - ep * 6);
      const sz = ep < 0.38 ? 2 : 1;
      for (let dy = -sz - 1; dy <= sz + 1; dy++) {
        for (let dx = -sz - 1; dx <= sz + 1; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= sz + 1) setRaw(ex + dx, ey + dy, 2);
        }
      }
      for (let dy = -sz; dy <= sz; dy++) {
        for (let dx = -sz; dx <= sz; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= sz - 1) setRaw(ex + dx, ey + dy, 1);
        }
      }
      setRaw(ex, ey, 1);
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return flameslash_mono;
},
function(){
const frostslash_mono = (() => {
  // 氷結の斬撃　12fps・36コマ
  const S = 156;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const mask = new Uint8Array(S * S);

  function setTone(x, y, lvl, pri) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    if (pri < mask[i]) return;
    mask[i] = pri;
    grid[i] = BAYER[(iy & 3) * 4 + (ix & 3)] < lvl ? 1 : 2;
  }

  function setRaw(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    out[iy * S + ix] = col;
  }

  function discTone(cx, cy, r, lvl, pri) {
    const r2 = r * r;
    const x0 = Math.max(5, Math.floor(cx - r));
    const x1 = Math.min(S - 6, Math.ceil(cx + r));
    const y0 = Math.max(5, Math.floor(cy - r));
    const y1 = Math.min(S - 6, Math.ceil(cy + r));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy * dy <= r2) setTone(x, y, lvl, pri);
      }
    }
  }

  function crystal(cx, cy, ang, len, wid) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = -sa, ny = ca;
    const steps = Math.ceil(len * 1.4);
    for (let i = -steps; i <= steps; i++) {
      const p = i / steps;
      const w = (1 - Math.abs(p)) * wid;
      const wi = Math.ceil(w);
      for (let j = -wi; j <= wi; j++) {
        const px = cx + ca * p * len + nx * j;
        const py = cy + sa * p * len + ny * j;
        // Faceted ice crystal: crisp white left facet, dithered right facet
        const lvl = j < 0 ? 16 : Math.abs(j) < w * 0.4 ? 11 : 5;
        setTone(px, py, lvl, 42);
      }
    }
  }

  function arcPoint(s) {
    const x = 22 + s * 112;
    const y = 89 - Math.sin(s * Math.PI) * 35 - s * 8.5;
    return [x, y];
  }

  function applyOutline(thick) {
    out.set(grid);
    const t2 = thick * thick;
    const ti = Math.ceil(thick);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const idx = row + x;
        if (grid[idx]) continue;
        let hit = false;
        const lim = y > 82 ? ti : Math.min(ti, 2);
        for (let dy = -lim; dy <= lim && !hit; dy++) {
          const ny = y + dy;
          if (ny < 0 || ny >= S) continue;
          const nrow = ny * S;
          for (let dx = -lim; dx <= lim; dx++) {
            const nx = x + dx;
            if (nx < 0 || nx >= S) continue;
            if (dx * dx + dy * dy <= t2 + (dy < 0 ? 1.0 : 0) && grid[nrow + nx]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) out[idx] = 2;
      }
    }
  }

  const shards = [
    [0.22, -11, -26, -0.9, 10.0, 4.4],
    [0.38, -4.5, 28, 0.6, 8.2, 3.8],
    [0.52, 6.5, -30, -0.4, 10.8, 4.8],
    [0.68, 13, 26, 0.9, 8.5, 4.0],
    [0.80, 17, -24, -0.7, 7.6, 3.6]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);
    mask.fill(0);

    const flash = Math.cos(phase) * 0.5 + 0.5;
    const headS = Math.min(1.0, 0.80 + flash * 0.20);
    const tailS = Math.max(0.0, (1 - flash) * 0.14);

    // Sweeping razor-clean ice blade crescent
    const steps = 190;
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      if (s < tailS || s > headS) continue;
      const p = (s - tailS) / Math.max(0.2, headS - tailS);
      const [x, y] = arcPoint(s);
      const arch = Math.sin(Math.pow(p, 0.8) * Math.PI);
      const w = Math.pow(arch, 0.9) * (13.4 + flash * 2.8);
      if (w < 0.85) continue;

      discTone(x, y, w, 3, 10);
      if (w > 2.0) discTone(x, y - 1.5, w * 0.80, 7, 16);
      if (w > 2.2) discTone(x + 0.7, y - 2.6, w * 0.62, 11, 22);
      if (w > 2.0) discTone(x + 1.1, y - 3.5, w * 0.45, 14, 28);
      if (p > 0.12 && p < 0.94) discTone(x + 1.4, y - 4.2, Math.max(1.0, w * 0.30), 16, 36);
    }

    // Sharp diamond ice crystals crackling off rim
    for (let i = 0; i < shards.length; i++) {
      const [s0, vx, vy, ang, len, wid] = shards[i];
      const sp = (u * 2 + i * 0.20) % 1;
      const [ax, ay] = arcPoint(s0);
      crystal(ax + vx * (0.4 + sp * 0.6), ay + vy * (0.4 + sp * 0.6), ang + sp * 0.5, len * (1 - sp * 0.35), wid);
    }

    applyOutline(2.3);

    // Crisp trailing double frost mist wake streaks
    for (let k = 0; k < 2; k++) {
      for (let i = 0; i <= 75; i++) {
        const s = 0.10 + (i / 75) * 0.72;
        const [bx, by] = arcPoint(s);
        const yOff = 14 + k * 9.5 + Math.sin(s * 9 - phase * 2) * 2.6;
        const x = Math.round(bx), y = Math.round(by + yOff);
        setRaw(x, y - 1, 2); setRaw(x, y + 1, 2);
        setRaw(x, y, k === 0 ? 1 : (i & 1 ? 1 : 2));
      }
    }

    // Leading cross glint
    const [tx, ty] = arcPoint(headS);
    const gl = 9 + Math.round(flash * 8);
    for (let k = -gl - 1; k <= gl + 1; k++) {
      setRaw(tx + k, ty - 1, 2); setRaw(tx + k, ty + 1, 2);
      setRaw(tx - 1, ty + k, 2); setRaw(tx + 1, ty + k, 2);
    }
    for (let k = -gl; k <= gl; k++) {
      setRaw(tx + k, ty, 1); setRaw(tx, ty + k, 1);
    }

    // Tiny frost sparkle diamonds
    for (let i = 0; i < 6; i++) {
      const sp = (u * 3 + i * 0.17) % 1;
      const x = Math.round(30 + i * 19);
      const y = Math.round((i % 2 ? 106 : 34) + Math.sin(phase * 2 + i) * 6.5);
      setRaw(x - 1, y, 2); setRaw(x + 1, y, 2);
      setRaw(x, y - 1, 2); setRaw(x, y + 1, 2);
      setRaw(x, y, sp < 0.75 ? 1 : 2);
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return frostslash_mono;
},
function(){
const thunderslash_mono = (() => {
  // 雷光の疾風斬撃　12fps・36コマ
  const S = 156;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const mask = new Uint8Array(S * S);

  function setTone(x, y, lvl, pri) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    if (pri < mask[i]) return;
    mask[i] = pri;
    grid[i] = BAYER[(iy & 3) * 4 + (ix & 3)] < lvl ? 1 : 2;
  }

  function setRaw(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    out[iy * S + ix] = col;
  }

  function discTone(cx, cy, r, lvl, pri) {
    const r2 = r * r;
    const x0 = Math.max(5, Math.floor(cx - r));
    const x1 = Math.min(S - 6, Math.ceil(cx + r));
    const y0 = Math.max(5, Math.floor(cy - r));
    const y1 = Math.min(S - 6, Math.ceil(cy + r));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy * dy <= r2) setTone(x, y, lvl, pri);
      }
    }
  }

  function bolt(pts, r, edgeLvl, midLvl, priBase) {
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const d = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 0.9));
      for (let j = 0; j <= d; j++) {
        const p = j / d;
        const x = x0 + (x1 - x0) * p;
        const y = y0 + (y1 - y0) * p;
        discTone(x, y, r, edgeLvl, priBase);
        if (r > 1.8) discTone(x, y, r * 0.72, midLvl, priBase + 4);
        discTone(x, y, Math.max(1.0, r * 0.45), 16, priBase + 8);
      }
    }
  }

  function applyOutline(thick) {
    out.set(grid);
    const t2 = thick * thick;
    const ti = Math.ceil(thick);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const idx = row + x;
        if (grid[idx]) continue;
        let hit = false;
        for (let dy = -ti; dy <= ti && !hit; dy++) {
          const ny = y + dy;
          if (ny < 0 || ny >= S) continue;
          const nrow = ny * S;
          for (let dx = -ti; dx <= ti; dx++) {
            const nx = x + dx;
            if (nx < 0 || nx >= S) continue;
            if (dx * dx + dy * dy <= t2 && grid[nrow + nx]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) out[idx] = 2;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const step = (t / 3) | 0;
    const pulse = Math.cos(u * TAU) * 0.5 + 0.5;
    grid.fill(0);
    mask.fill(0);

    // Thin razor diagonal wind-slash streak beneath bolts
    for (let i = 0; i <= 130; i++) {
      const s = i / 130;
      const x = 126 - s * 96;
      const y = 28 + s * 98;
      const w = Math.sin(s * Math.PI) * 5.6 * (0.75 + 0.35 * pulse);
      if (w < 0.9) continue;
      discTone(x, y, w, 5, 2);
      if (w > 1.8) discTone(x, y, w * 0.62, 12, 4);
      if (w > 2.2) discTone(x, y, Math.max(0.8, w * 0.3), 16, 6);
    }

    // Main jagged lightning ribbon
    const mainPts = [];
    for (let i = 0; i <= 8; i++) {
      const s = i / 8;
      const bx = 128 - s * 100;
      const by = 28 + s * 100;
      const edge = (i === 0 || i === 8) ? 0 : 1;
      const jit = (i % 2 === 0 ? 1 : -1) * (12.5 + Math.sin(step * 2.5 + i) * 5.5) * edge;
      mainPts.push([bx + jit * 0.7, by + jit * 0.7]);
    }
    bolt(mainPts, 4.8 + pulse * 1.1, 6, 13, 20);

    // Secondary thinner crackling lightning echo ribbon
    const subPts = [];
    for (let i = 0; i <= 8; i++) {
      const s = i / 8;
      const bx = 128 - s * 100;
      const by = 28 + s * 100;
      const edge = (i === 0 || i === 8) ? 0 : 1;
      const jit = (i % 2 === 0 ? -1 : 1) * (9.2 + Math.cos(step * 3.1 + i * 1.4) * 4.4) * edge;
      subPts.push([bx + jit * 0.7, by + jit * 0.7]);
    }
    bolt(subPts, 2.4, 9, 14, 10);

    // Snapping electric forks off main vertices
    for (let k = 1; k <= 6; k += 2) {
      const p = mainPts[k];
      const dir = k % 4 === 1 ? -1 : 1;
      const mx = p[0] + dir * 15;
      const my = p[1] - dir * 11 + Math.sin(step * 3 + k) * 6.5;
      const ex = mx + dir * 13;
      const ey = my - dir * 9;
      bolt([p, [mx, my], [ex, ey]], 2.1, 7, 13, 12);
    }

    applyOutline(2.4);

    // Center blinding cross flare
    const cx = 78, cy = 78;
    const fl = 11 + Math.round(pulse * 11);
    for (let k = -fl - 1; k <= fl + 1; k++) {
      setRaw(cx + k, cy - 1, 2); setRaw(cx + k, cy + 1, 2);
      setRaw(cx - 1, cy + k, 2); setRaw(cx + 1, cy + k, 2);
    }
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 4) setRaw(cx + dx, cy + dy, 2);
      }
    }
    for (let k = -fl; k <= fl; k++) {
      setRaw(cx + k, cy, 1); setRaw(cx, cy + k, 1);
    }
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 2) setRaw(cx + dx, cy + dy, 1);
      }
    }

    // Jumping crisp spark specks
    for (let i = 0; i < 8; i++) {
      const sp = (u * 3 + i * 0.16) % 1;
      const a = i * (TAU / 8) + step * 0.4;
      const d = 30 + sp * 28;
      const sx = Math.round(cx + Math.cos(a) * d);
      const sy = Math.round(cy + Math.sin(a) * d);
      setRaw(sx - 1, sy, 2); setRaw(sx + 1, sy, 2);
      setRaw(sx, sy - 1, 2); setRaw(sx, sy + 1, 2);
      setRaw(sx, sy, 1);
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return thunderslash_mono;
},
function(){
const darkslash_mono = (() => {
  // 漆黒の闇斬撃　12fps・36コマ
  const S = 156;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const mask = new Uint8Array(S * S);

  function setTone(x, y, lvl, pri) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    if (pri < mask[i]) return;
    mask[i] = pri;
    grid[i] = BAYER[(iy & 3) * 4 + (ix & 3)] < lvl ? 1 : 2;
  }

  function setRaw(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    out[iy * S + ix] = col;
  }

  function discTone(cx, cy, r, lvl, pri) {
    const r2 = r * r;
    const x0 = Math.max(5, Math.floor(cx - r));
    const x1 = Math.min(S - 6, Math.ceil(cx + r));
    const y0 = Math.max(5, Math.floor(cy - r));
    const y1 = Math.min(S - 6, Math.ceil(cy + r));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy * dy <= r2) setTone(x, y, lvl, pri);
      }
    }
  }

  function arcPoint(s) {
    const x = 22 + s * 112;
    const y = 91 - Math.sin(s * Math.PI) * 35 - s * 26;
    return [x, y];
  }

  function applyOutline() {
    out.set(grid);
    for (let y = 3; y < S - 3; y++) {
      const row = y * S;
      for (let x = 3; x < S - 3; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 2;
      }
    }
    for (let y = 3; y < S - 3; y++) {
      const row = y * S;
      for (let x = 3; x < S - 3; x++) {
        const i = row + x;
        if (out[i]) continue;
        if (grid[i - S - 1] || grid[i - S + 1] || grid[i + S - 1] || grid[i + S + 1] ||
            grid[i - 2] || grid[i + 2] || grid[i - S * 2] || grid[i + S * 2]) {
          out[i] = 2;
        }
      }
    }
  }

  const puffs = [
    [0.14, 13, 7.5],
    [0.25, 24, 8.8],
    [0.37, 17, 7.8],
    [0.48, 28, 9.4],
    [0.62, 20, 8.2],
    [0.75, 24, 7.6],
    [0.86, 13, 6.2]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);
    mask.fill(0);

    // Trailing dark woodcut smoke puffs with bright edge crescent
    for (let i = 0; i < puffs.length; i++) {
      const [s0, oy, r0] = puffs[i];
      const sp = (u + i * 0.16) % 1;
      const [bx, by] = arcPoint(s0);
      const px = bx - sp * 10 + Math.sin(phase + i * 1.3) * 3.0;
      const py = by + oy + sp * 16;
      const r = r0 * (0.65 + 0.42 * Math.sin(sp * Math.PI));
      discTone(px, py, r, 4, 2);
      if (r > 3.5) discTone(px + 1.0, py - 1.2, r * 0.72, 10, 4);
      if (r > 4.5 && sp < 0.65) discTone(px - 0.8, py + 1.4, r * 0.50, 1, 6);
    }

    const pulse = Math.cos(phase) * 0.5 + 0.5;
    const headS = Math.min(1.0, 0.80 + pulse * 0.20);
    const tailS = Math.max(0.0, (1 - pulse) * 0.12);
    const steps = 180;

    // Pass 1: crisp white glowing rim band (crimson edge translation for 1-bit contrast!)
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      if (s < tailS || s > headS) continue;
      const p = (s - tailS) / Math.max(0.2, headS - tailS);
      const [x, y] = arcPoint(s);
      const w = (1.8 + 14.8 * Math.pow(Math.sin(p * Math.PI), 0.72)) * (0.85 + 0.18 * pulse);
      discTone(x + 1.3, y - 2.0, w + 2.2, 10, 12);
      discTone(x + 2.0, y - 2.8, w * 0.88, 16, 16);
    }

    // Pass 2: ominous abyssal black-dithered interior blade crescent
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      if (s < tailS || s > headS) continue;
      const p = (s - tailS) / Math.max(0.2, headS - tailS);
      const [x, y] = arcPoint(s);
      const w = (1.2 + 12.2 * Math.pow(Math.sin(p * Math.PI), 0.72)) * (0.85 + 0.18 * pulse);
      if (w < 0.8) continue;
      discTone(x - 0.5, y + 1.0, w, 4, 24);
      if (w > 2.2) discTone(x - 0.7, y + 1.4, w * 0.76, 1, 28);
    }

    // Pass 3: etched diagonal white sheen slashes inside dark blade for woodcut energy
    for (let i = 0; i <= 90; i++) {
      const s = 0.12 + (i / 90) * 0.78;
      if (s < tailS || s > headS) continue;
      if ((i % 7) !== 0 && (i % 7) !== 1) continue;
      const [x, y] = arcPoint(s);
      const arch = Math.sin(s * Math.PI);
      discTone(x - 1.0, y + arch * 5.0, 1.4, 13, 32);
    }

    applyOutline();

    // Razor white leading gleam line framed in ink
    for (let i = 0; i <= 110; i++) {
      const s = 0.06 + (i / 110) * 0.88;
      if (s < tailS || s > headS) continue;
      const [x, y] = arcPoint(s);
      const arch = Math.sin(s * Math.PI);
      const rx = Math.round(x + 1.8);
      const ry = Math.round(y - arch * 11.4 - 4.0);
      setRaw(rx, ry, 1);
      setRaw(rx, ry + 1, 1);
    }

    // Sharp tip flare
    const [tx, ty] = arcPoint(headS);
    const gl = 7 + Math.round(pulse * 7);
    for (let k = -gl - 1; k <= gl + 1; k++) {
      setRaw(tx + k, ty - 1, 2); setRaw(tx + k, ty + 1, 2);
      setRaw(tx - 1, ty + k, 2); setRaw(tx + 1, ty + k, 2);
    }
    for (let k = -gl; k <= gl; k++) {
      setRaw(tx + k, ty, 1); setRaw(tx, ty + k, 1);
    }

    // Rising tiny embers
    for (let i = 0; i < 6; i++) {
      const sp = (u * 2 + i * 0.19) % 1;
      const s = 0.18 + i * 0.13;
      const [bx, by] = arcPoint(s);
      const ex = Math.round(bx - sp * 6.5);
      const ey = Math.round(by - 18 - sp * 17);
      setRaw(ex - 1, ey, 2); setRaw(ex + 1, ey, 2);
      setRaw(ex, ey - 1, 2); setRaw(ex, ey + 1, 2);
      setRaw(ex, ey, 1);
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return darkslash_mono;
},
function(){
const hammercrush_mono = (() => {
  // 重撃の粉砕衝撃　12fps・36コマ
  const S = 156;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const mask = new Uint8Array(S * S);

  function setTone(x, y, lvl, pri) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    if (pri < mask[i]) return;
    mask[i] = pri;
    grid[i] = BAYER[(iy & 3) * 4 + (ix & 3)] < lvl ? 1 : 2;
  }

  function discTone(cx, cy, r, lvl, pri) {
    const r2 = r * r;
    const x0 = Math.max(5, Math.floor(cx - r));
    const x1 = Math.min(S - 6, Math.ceil(cx + r));
    const y0 = Math.max(5, Math.floor(cy - r));
    const y1 = Math.min(S - 6, Math.ceil(cy + r));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy * dy <= r2) setTone(x, y, lvl, pri);
      }
    }
  }

  function spike(cx, cy, ang, r0, r1, wBase, bright) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = -sa, ny = ca;
    const len = Math.max(2, r1 - r0);
    const steps = Math.ceil(len * 0.9);
    for (let i = 0; i <= steps; i++) {
      const p = i / steps;
      const r = r0 + len * p;
      const hw = wBase * (1 - p * 0.92);
      const hwi = Math.ceil(hw);
      for (let j = -hwi; j <= hwi; j++) {
        const px = cx + ca * r + nx * j;
        const py = cy + sa * r + ny * j;
        const ratio = Math.abs(j) / Math.max(1.0, hw);
        const lvl = ratio < 0.42 && p < 0.85 ? (bright ? 16 : 14) : ratio < 0.74 ? 10 : 4;
        setTone(px, py, lvl, 18);
      }
    }
  }

  function rockChip(cx, cy, r, rot) {
    const ri = Math.ceil(r * 1.3);
    const cr = Math.cos(rot), sr = Math.sin(rot);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const lx = dx * cr + dy * sr;
        const ly = -dx * sr + dy * cr;
        if (Math.abs(lx) * 0.9 + Math.abs(ly) * 1.15 <= r * 1.25 && lx * lx + ly * ly <= r * r * 1.21) {
          // Engraved pebble facets: bright top-left, halftone mid, dark lower-right
          const lvl = (dx < -r * 0.1 && dy < -r * 0.1) ? 15 : (dx > r * 0.25 || dy > r * 0.25) ? 2 : 7;
          setTone(cx + dx, cy + dy, lvl, 40);
        }
      }
    }
  }

  function applyOutline(thick) {
    out.set(grid);
    const t2 = thick * thick;
    const ti = Math.ceil(thick);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const idx = row + x;
        if (grid[idx]) continue;
        let hit = false;
        for (let dy = -ti; dy <= ti && !hit; dy++) {
          const ny = y + dy;
          if (ny < 0 || ny >= S) continue;
          const nrow = ny * S;
          for (let dx = -ti; dx <= ti; dx++) {
            const nx = x + dx;
            if (nx < 0 || nx >= S) continue;
            if (dx * dx + dy * dy <= t2 && grid[nrow + nx]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) out[idx] = 2;
      }
    }
  }

  const chips = [
    [-2.4, 30, 56, 7.6],
    [-0.9, 32, 58, 7.0],
    [-0.15, 30, 56, 6.6],
    [0.72, 32, 58, 8.0],
    [1.65, 30, 54, 7.2],
    [2.52, 32, 56, 7.4],
    [-1.62, 32, 56, 6.4]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const pulse = u < 0.45
      ? Math.sin((u / 0.45) * Math.PI * 0.5)
      : 1 - Math.pow((u - 0.45) / 0.55, 1.2) * 0.65;
    grid.fill(0);
    mask.fill(0);

    const cx = 77.5;
    const cy = 77.5;

    // Expanding shockwave ring segments
    const ringR = 24 + pulse * 31;
    const segs = 130;
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * TAU;
      if (((i / 11) | 0) % 2 === 1 && pulse > 0.65 && (i % 11) < 2) continue;
      const x = cx + Math.cos(a) * ringR;
      const y = cy + Math.sin(a) * ringR;
      const w = 3.5 + (1 - pulse * 0.5) * 3.0;
      discTone(x, y, w, 4, 8);
      discTone(x, y, w * 0.65, 12, 10);
      discTone(x, y, Math.max(0.9, w * 0.32), 16, 12);
    }

    // 10 sharp radial impact spikes
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * TAU + (k % 2) * 0.08 + 0.15;
      const long = k % 2 === 0;
      const r0 = 7 + pulse * 5.5;
      const r1 = (long ? 48 : 35) + pulse * (long ? 16 : 12);
      spike(cx, cy, a, r0, r1, long ? 7.2 : 5.0, pulse < 0.65);
    }

    // Central blinding flash nucleus
    const coreR = 12.2 + (1 - pulse * 0.35) * 8.2;
    discTone(cx, cy, coreR, 4, 24);
    discTone(cx, cy, coreR * 0.80, 10, 26);
    discTone(cx, cy, coreR * 0.58, 14, 28);
    discTone(cx, cy, coreR * 0.38, 16, 30);

    // Flying faceted pebble / stone chips
    for (let i = 0; i < chips.length; i++) {
      const [ang, d0, d1, r] = chips[i];
      const dist = d0 + (d1 - d0) * (0.2 + 0.8 * pulse);
      const x = cx + Math.cos(ang) * dist;
      const y = cy + Math.sin(ang) * dist;
      rockChip(x, y, r, ang + u * TAU * (i % 2 ? 1 : -1));
    }

    applyOutline(2.4);

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hammercrush_mono;
},
function(){
const counterburst_mono = (() => {
  // 反撃の衝撃波　12fps・36コマ
  const S = 156;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const mask = new Uint8Array(S * S);

  function setTone(x, y, lvl, pri) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    if (pri < mask[i]) return;
    mask[i] = pri;
    grid[i] = BAYER[(iy & 3) * 4 + (ix & 3)] < lvl ? 1 : 2;
  }

  function setRaw(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    out[iy * S + ix] = col;
  }

  function discTone(cx, cy, r, lvl, pri) {
    const r2 = r * r;
    const x0 = Math.max(5, Math.floor(cx - r));
    const x1 = Math.min(S - 6, Math.ceil(cx + r));
    const y0 = Math.max(5, Math.floor(cy - r));
    const y1 = Math.min(S - 6, Math.ceil(cy + r));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy * dy <= r2) setTone(x, y, lvl, pri);
      }
    }
  }

  function diamondRing(cx, cy, r, thick, priBase, bright) {
    const x0 = Math.max(5, Math.floor(cx - r - thick));
    const x1 = Math.min(S - 6, Math.ceil(cx + r + thick));
    const y0 = Math.max(5, Math.floor(cy - r - thick));
    const y1 = Math.min(S - 6, Math.ceil(cy + r + thick));
    const ir = 1 / Math.max(1, r);
    for (let y = y0; y <= y1; y++) {
      const ny = Math.abs(y - cy) * ir;
      for (let x = x0; x <= x1; x++) {
        const nx = Math.abs(x - cx) * ir;
        const d = nx + ny + 0.14 * Math.min(nx, ny);
        const dist = Math.abs(d - 1.0) * r;
        if (dist <= thick) {
          const norm = dist / Math.max(1, thick);
          const lvl = norm < 0.36 ? (bright ? 16 : 13) : norm < 0.72 ? 9 : 3;
          setTone(x, y, lvl, priBase + (norm < 0.36 ? 2 : 0));
        }
      }
    }
  }

  function applyOutline(thick) {
    out.set(grid);
    const t2 = thick * thick;
    const ti = Math.ceil(thick);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const idx = row + x;
        if (grid[idx]) continue;
        let hit = false;
        for (let dy = -ti; dy <= ti && !hit; dy++) {
          const ny = y + dy;
          if (ny < 0 || ny >= S) continue;
          const nrow = ny * S;
          for (let dx = -ti; dx <= ti; dx++) {
            const nx = x + dx;
            if (nx < 0 || nx >= S) continue;
            if (dx * dx + dy * dy <= t2 && grid[nrow + nx]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) out[idx] = 2;
      }
    }
  }

  const verts = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const exp = u < 0.62 ? Math.sin((u / 0.62) * Math.PI * 0.5) : 1 - (u - 0.62) / 0.38 * 0.38;
    const flash = Math.pow(Math.cos(u * Math.PI * 2) * 0.5 + 0.5, 1.5);
    grid.fill(0);
    mask.fill(0);

    const cx = 77.5;
    const cy = 77.5;

    // Outer razor diamond wave
    diamondRing(cx, cy, 37 + exp * 20, 4.6 + (1 - exp * 0.4) * 2.8, 10, exp > 0.38);

    // Inner counter-phase diamond wave
    diamondRing(cx, cy, 18 + ((exp + 0.38) % 1) * 26, 3.6, 6, false);

    // 4 cardinal razor needles
    const needleLen = 43 + exp * 13;
    for (let k = -Math.round(needleLen); k <= Math.round(needleLen); k++) {
      const p = Math.abs(k) / needleLen;
      const w = Math.max(1.0, (1 - p) * 5.6);
      const lvl = p < 0.48 ? 16 : p < 0.76 ? 11 : 6;
      discTone(cx + k, cy, w, lvl, 20);
      discTone(cx, cy + k, w, lvl, 20);
    }

    // 4 diagonal silver spikes
    const diagLen = Math.round(24 + exp * 11);
    for (let k = -diagLen; k <= diagLen; k++) {
      const p = Math.abs(k) / diagLen;
      const w = Math.max(1.0, (1 - p) * 2.4);
      const lvl = p < 0.42 ? 16 : p < 0.78 ? 10 : 4;
      discTone(cx + k, cy + k, w, lvl, 16);
      discTone(cx + k, cy - k, w, lvl, 16);
    }

    // Blazing central spark core
    const cr = 11.4 + flash * 6.5;
    discTone(cx, cy, cr, 4, 28);
    discTone(cx, cy, cr * 0.78, 11, 30);
    discTone(cx, cy, cr * 0.56, 14, 32);
    discTone(cx, cy, cr * 0.35, 16, 34);

    applyOutline(2.4);

    // Flying corner diamond spark chips
    for (let i = 0; i < 4; i++) {
      const sp = (u * 2 + i * 0.25) % 1;
      const d = 38 + sp * 17;
      const sx = Math.round(cx + verts[i][0] * d);
      const sy = Math.round(cy + verts[i][1] * d);
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= 2) setRaw(sx + dx, sy + dy, 2);
        }
      }
      setRaw(sx, sy, 1);
      setRaw(sx + verts[i][1] * 4, sy + verts[i][0] * 4, 1);
      setRaw(sx - verts[i][1] * 4, sy - verts[i][0] * 4, 1);
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return counterburst_mono;
},
function(){
const healcircle_mono = (() => {
  // 治癒の魔法陣　12fps・48コマ
  const S = 156;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const mask = new Uint8Array(S * S);

  function setTone(x, y, lvl, pri) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    if (pri < mask[i]) return;
    mask[i] = pri;
    grid[i] = BAYER[(iy & 3) * 4 + (ix & 3)] < lvl ? 1 : 2;
  }

  function setRaw(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    out[iy * S + ix] = col;
  }

  function discTone(cx, cy, r, lvl, pri) {
    const r2 = r * r;
    const x0 = Math.max(5, Math.floor(cx - r));
    const x1 = Math.min(S - 6, Math.ceil(cx + r));
    const y0 = Math.max(5, Math.floor(cy - r));
    const y1 = Math.min(S - 6, Math.ceil(cy + r));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy * dy <= r2) setTone(x, y, lvl, pri);
      }
    }
  }

  function ellipseRing(cx, cy, rx, ry, thick, outerLvl, innerLvl, pri) {
    const steps = 210;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * TAU;
      const x = cx + Math.cos(a) * rx;
      const y = cy + Math.sin(a) * ry;
      discTone(x, y, thick, outerLvl, pri);
      discTone(x, y, thick * 0.54, innerLvl, pri + 2);
    }
  }

  function applyOutline(thick) {
    out.set(grid);
    const t2 = thick * thick;
    const ti = Math.ceil(thick);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const idx = row + x;
        if (grid[idx]) continue;
        let hit = false;
        for (let dy = -ti; dy <= ti && !hit; dy++) {
          const ny = y + dy;
          if (ny < 0 || ny >= S) continue;
          const nrow = ny * S;
          for (let dx = -ti; dx <= ti; dx++) {
            const nx = x + dx;
            if (nx < 0 || nx >= S) continue;
            if (dx * dx + dy * dy <= t2 && grid[nrow + nx]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) out[idx] = 2;
      }
    }
  }

  const motes = [
    [-39, 9, 0.05, 52, 1],
    [-22, -9, 0.38, 62, 0],
    [-4, 15, 0.68, 60, 1],
    [17, -11, 0.20, 58, 0],
    [37, 7, 0.54, 52, 1],
    [47, -4, 0.82, 44, 0],
    [-47, -6, 0.72, 46, 0],
    [4, 2, 0.12, 66, 1],
    [-28, 17, 0.90, 44, 0],
    [26, 15, 0.44, 48, 0]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);
    mask.fill(0);

    const cx = 77.5;
    const cy = 90.0;
    const pulse = 0.5 + 0.5 * Math.sin(phase * 2);

    // Outer double ring
    ellipseRing(cx, cy, 59.5, 35.8, 4.4, 4, pulse > 0.5 ? 16 : 13, 10);

    // Rotating glyph beads between rings
    for (let k = 0; k < 12; k++) {
      const a = phase + (k / 12) * TAU;
      const x = cx + Math.cos(a) * 50.2;
      const y = cy + Math.sin(a) * 30.0;
      discTone(x, y, 2.8, 4, 14);
      discTone(x, y, 1.4, k % 2 === 0 ? 16 : 11, 16);
    }

    // Inner counter-rotating ring
    ellipseRing(cx, cy, 41.2, 24.6, 3.6, 5, 16, 12);

    // Counter-rotating 4-petal floral cross emblem
    const rotIn = -phase;
    for (let k = 0; k < 4; k++) {
      const a = rotIn + k * (TAU / 4);
      const px = Math.cos(a), py = Math.sin(a);
      for (let i = 0; i <= 32; i++) {
        const p = i / 32;
        const r = 3.2 + p * 34.5;
        const w = Math.sin(p * Math.PI) * 8.2;
        if (w < 1.2) continue;
        const bx = cx + px * r;
        const by = cy + py * r * 0.6;
        discTone(bx, by, w * 0.64, 6, 18);
        discTone(bx, by, w * 0.44, 12, 20);
        if (p > 0.16 && p < 0.86) discTone(bx, by, Math.max(0.9, w * 0.2), 16, 22);
      }
    }

    // Pulsing center star core
    discTone(cx, cy, 7.8 + pulse * 1.6, 8, 26);
    discTone(cx, cy, 5.2, 13, 28);
    discTone(cx, cy, 3.1, 16, 30);

    applyOutline(2.2);

    // Gentle rising healing motes & cross sparkles
    for (let i = 0; i < motes.length; i++) {
      const [ox, oy, off, h, big] = motes[i];
      const mp = (u + off) % 1;
      const mx = Math.round(cx + ox + Math.sin(mp * TAU + i) * 3.4);
      const my = Math.round(cy + oy - mp * h);
      if (big && mp < 0.72) {
        const arm = mp < 0.45 ? 5 : 3;
        for (let k = -arm - 1; k <= arm + 1; k++) {
          setRaw(mx + k, my - 1, 2); setRaw(mx + k, my + 1, 2);
          setRaw(mx - 1, my + k, 2); setRaw(mx + 1, my + k, 2);
        }
        for (let k = -arm; k <= arm; k++) {
          setRaw(mx + k, my, 1); setRaw(mx, my + k, 1);
        }
      } else {
        setRaw(mx - 1, my, 2); setRaw(mx + 1, my, 2);
        setRaw(mx, my - 1, 2); setRaw(mx, my + 1, 2);
        setRaw(mx, my, 1);
        if (mp < 0.5) {
          setRaw(mx - 1, my + 2, 2); setRaw(mx + 1, my + 2, 2);
          setRaw(mx, my + 2, 1);
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return healcircle_mono;
},
function(){
const summoncircle_mono = (() => {
  // 召喚の魔法陣　12fps・48コマ
  const S = 156;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const mask = new Uint8Array(S * S);

  function setTone(x, y, lvl, pri) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    if (pri < mask[i]) return;
    mask[i] = pri;
    grid[i] = BAYER[(iy & 3) * 4 + (ix & 3)] < lvl ? 1 : 2;
  }

  function discTone(cx, cy, r, lvl, pri) {
    const r2 = r * r;
    const x0 = Math.max(5, Math.floor(cx - r));
    const x1 = Math.min(S - 6, Math.ceil(cx + r));
    const y0 = Math.max(5, Math.floor(cy - r));
    const y1 = Math.min(S - 6, Math.ceil(cy + r));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy * dy <= r2) setTone(x, y, lvl, pri);
      }
    }
  }

  function lineR(x0, y0, x1, y1, r, outerLvl, innerLvl, pri) {
    const d = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 0.85));
    for (let i = 0; i <= d; i++) {
      const p = i / d;
      const x = x0 + (x1 - x0) * p;
      const y = y0 + (y1 - y0) * p;
      discTone(x, y, r, outerLvl, pri);
      discTone(x, y, Math.max(0.9, r * 0.48), innerLvl, pri + 2);
    }
  }

  function applyOutline(thick) {
    out.set(grid);
    const t2 = thick * thick;
    const ti = Math.ceil(thick);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const idx = row + x;
        if (grid[idx]) continue;
        let hit = false;
        for (let dy = -ti; dy <= ti && !hit; dy++) {
          const ny = y + dy;
          if (ny < 0 || ny >= S) continue;
          const nrow = ny * S;
          for (let dx = -ti; dx <= ti; dx++) {
            const nx = x + dx;
            if (nx < 0 || nx >= S) continue;
            if (dx * dx + dy * dy <= t2 && grid[nrow + nx]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) out[idx] = 2;
      }
    }
  }

  const order = [0, 2, 4, 1, 3];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);
    mask.fill(0);

    const cx = 77.5;
    const cy = 93.0;
    const rx = 58.5;
    const ry = 34.0;

    // Outer double geometric circle
    const steps = 210;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * TAU;
      discTone(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, 4.2, 3, 10);
      discTone(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, 2.1, 13, 12);
      discTone(cx + Math.cos(a) * 47.0, cy + Math.sin(a) * 27.4, 2.9, 5, 10);
      discTone(cx + Math.cos(a) * 47.0, cy + Math.sin(a) * 27.4, 1.3, 15, 12);
    }

    // Spinning geometric rim notches
    for (let k = 0; k < 10; k++) {
      const a = phase + (k / 10) * TAU;
      lineR(
        cx + Math.cos(a) * 47.5, cy + Math.sin(a) * 27.6,
        cx + Math.cos(a) * 58.0, cy + Math.sin(a) * 33.8,
        1.9, 3, k % 2 === 0 ? 16 : 11, 14
      );
    }

    // Rotating pentagram star chords
    const pts = [];
    for (let k = 0; k < 5; k++) {
      const a = phase + (k / 5) * TAU - Math.PI * 0.5;
      pts.push([cx + Math.cos(a) * 46.0, cy + Math.sin(a) * 26.6]);
    }
    for (let k = 0; k < 5; k++) {
      const p0 = pts[order[k]];
      const p1 = pts[order[(k + 1) % 5]];
      lineR(p0[0], p0[1], p1[0], p1[1], 2.9, 2, 14, 18);
    }

    // Center summoning nucleus
    const pulse = 0.5 + 0.5 * Math.sin(phase * 2);
    discTone(cx, cy, 8.2 + pulse * 2.2, 4, 24);
    discTone(cx, cy, 5.0, 11, 26);
    discTone(cx, cy, 2.8, 16, 28);

    // 5 slender rising light pillars sequentially from pentagram vertices
    for (let k = 0; k < 5; k++) {
      const [vx, vy] = pts[k];
      const wave = (u * 2 + k * 0.2) % 1;
      const active = Math.sin(wave * Math.PI);
      const h = 18 + active * 52;
      const stepsH = Math.ceil(h);
      for (let j = 0; j <= stepsH; j++) {
        const v = j / Math.max(1, stepsH);
        const pw = (3.6 + active * 1.8) * (1 - v * 0.65);
        const py = vy - j;
        if (pw > 1.0) discTone(vx, py, pw, 4, 30);
        if (pw > 0.9 && v < 0.84) discTone(vx, py, pw * 0.62, 11, 32);
        if (v < 0.6 && active > 0.25) discTone(vx, py, Math.max(0.8, pw * 0.28), 16, 34);
      }
      discTone(vx, vy, 3.8 + active * 1.8, 8, 36);
      discTone(vx, vy, 1.8, 16, 38);
    }

    applyOutline(2.2);

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return summoncircle_mono;
}
]);
