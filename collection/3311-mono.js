window.pixelBatch("3311-mono",[
function(){
const firecircle_mono = (() => {
  // 業火の魔法陣　12fps・48コマ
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
    const ix = (x + 0.5) | 0, iy = (y + 0.5) | 0;
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    if (pri < mask[i]) return;
    mask[i] = pri;
    grid[i] = BAYER[(iy & 3) * 4 + (ix & 3)] < lvl ? 1 : 2;
  }

  function setRaw(x, y, col) {
    const ix = (x + 0.5) | 0, iy = (y + 0.5) | 0;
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

  function drawFlame(bx, by, h, wBase, sway, ph, bias, pri) {
    const hi = Math.ceil(h);
    for (let j = 0; j <= hi; j++) {
      const v = j / Math.max(1, h);
      const y = by - j;
      const x = bx + Math.sin(v * 5.2 - ph * 2) * sway * v;
      const hw = wBase * Math.pow(Math.max(0, 1 - v), 0.72);
      if (hw < 0.75) continue;
      const xi = Math.ceil(hw);
      for (let dx = -xi; dx <= xi; dx++) {
        const d = Math.abs(dx) / Math.max(1.0, hw);
        const heat = (1 - d * 0.82) * (1 - v * 0.65) + bias;
        let lvl = 2;
        if (heat > 0.76) lvl = 16;
        else if (heat > 0.56) lvl = 13;
        else if (heat > 0.36) lvl = 9;
        else if (heat > 0.18) lvl = 5;
        setTone(x + dx, y, lvl, pri);
      }
    }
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
            grid[i - 2] || grid[i + 2] || grid[i - S * 2] || grid[i + S * 2]) out[i] = 2;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);
    mask.fill(0);

    const cx = 77.5;
    const cy = 93.0;
    const rx = 56.5;
    const ry = 32.5;
    const pulse = 0.5 + 0.5 * Math.sin(phase * 2);

    // Outer double circle rings
    const steps = 160;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * TAU;
      const ca = Math.cos(a), sa = Math.sin(a);
      discTone(cx + ca * rx, cy + sa * ry, 4.3, 3, 10);
      discTone(cx + ca * rx, cy + sa * ry, 2.2, 14, 12);
      discTone(cx + ca * 42.8, cy + sa * 24.6, 3.0, 5, 10);
      discTone(cx + ca * 42.8, cy + sa * 24.6, 1.4, 16, 12);
    }

    // Small glowing crest diamonds along rim
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU + phase;
      const gx = cx + Math.cos(a) * 49.8;
      const gy = cy + Math.sin(a) * 28.6;
      discTone(gx, gy, 3.3, 5, 14);
      discTone(gx, gy, 1.8, pulse > 0.45 ? 16 : 12, 16);
    }

    // Back-half circling flame tongues
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU + phase;
      if (Math.sin(a) >= 0) continue;
      const h = 23 + 11.5 * Math.sin(phase * 3 + k * 1.4);
      drawFlame(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, h, 6.2, 4.2 * Math.cos(a), phase + k * 0.8, 0.04, 18);
    }

    // Center pulsing 8-pointed flaming sun crest
    for (let k = 0; k < 8; k++) {
      const a = k * (TAU / 8) + phase * 0.5;
      const len = (k % 2 === 0 ? 28 : 19) * (0.9 + 0.14 * pulse);
      for (let j = 0; j <= 16; j++) {
        const p = j / 16;
        const px = cx + Math.cos(a) * p * len;
        const py = cy + Math.sin(a) * p * len * 0.58;
        const w = Math.max(1.0, (1 - p) * 5.0);
        discTone(px, py, w, p < 0.45 ? 15 : p < 0.72 ? 10 : 5, 22);
      }
    }
    const cr = 8.8 + pulse * 3.2;
    discTone(cx, cy, cr, 6, 24);
    discTone(cx, cy, cr * 0.72, 12, 26);
    discTone(cx, cy, cr * 0.48, 16, 28);

    // Front-half circling flame tongues
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU + phase;
      if (Math.sin(a) < 0) continue;
      const h = 25 + 10.5 * Math.sin(phase * 3 + k * 1.7);
      drawFlame(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, h, 6.6, -3.8 * Math.cos(a), phase + k * 0.6, 0.1, 32);
    }

    applyOutline();

    // Rising crisp embers
    for (let i = 0; i < 6; i++) {
      const ep = (u * 2 + i * 0.17) % 1;
      const a = i * 1.1 + ep * 0.6;
      const ex = (cx + Math.cos(a) * (25 + (i % 3) * 13) + 0.5) | 0;
      const ey = (cy - 13 - ep * 50 + 0.5) | 0;
      setRaw(ex - 1, ey, 2); setRaw(ex + 1, ey, 2);
      setRaw(ex, ey - 1, 2); setRaw(ex, ey + 1, 2);
      setRaw(ex, ey, ep < 0.75 ? 1 : 2);
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return firecircle_mono;
},
function(){
const holybarrier_mono = (() => {
  // 聖光のドーム結界　12fps・48コマ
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

  const out = new Uint8Array(S * S);

  function setRaw(x, y, col) {
    const ix = (x + 0.5) | 0, iy = (y + 0.5) | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    out[iy * S + ix] = col;
  }

  function discRaw(cx, cy, r, col) {
    const r2 = r * r;
    const x0 = Math.max(4, Math.floor(cx - r));
    const x1 = Math.min(S - 5, Math.ceil(cx + r));
    const y0 = Math.max(4, Math.floor(cy - r));
    const y1 = Math.min(S - 5, Math.ceil(cy + r));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy * dy <= r2) out[y * S + x] = col;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    out.fill(0);

    const cx = 77.5;
    const baseY = 117.0;
    const rx = 58.0;
    const domeH = 72.0;
    const pulse = 0.5 + 0.5 * Math.sin(phase * 2);

    // Translucent airy dome surface using ordered Bayer stippling (never muddy!)
    const y0 = Math.floor(baseY - domeH);
    const y1 = Math.ceil(baseY + 17);
    const x0 = Math.floor(cx - rx);
    const x1 = Math.ceil(cx + rx);
    for (let y = y0; y <= y1; y++) {
      const ny = (baseY - y) / domeH;
      const bRow = (y & 3) * 4;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rx;
        const b = BAYER[bRow + (x & 3)];
        if (y < baseY) {
          const dDome = Math.hypot(nx, ny);
          if (dDome > 1.0) continue;
          const rim = dDome > 0.88;
          const midRim = dDome > 0.76;
          const lon = Math.asin(Math.max(-1, Math.min(1, nx / Math.max(0.08, Math.sqrt(Math.max(0.01, 1 - ny * ny))))));
          const band1 = Math.sin(lon * 2.5 - phase * 2);
          const band2 = Math.sin(lon * 2.5 + phase * 2);
          const onBand = band1 > 0.72 || band2 > 0.82;
          const onLat = Math.abs(ny - 0.34) < 0.025 || Math.abs(ny - 0.66) < 0.025;
          if (rim) {
            out[y * S + x] = b < (ny > 0.55 || nx < -0.2 ? 15 : 8) ? 1 : 2;
          } else if (onBand) {
            out[y * S + x] = band1 > 0.88 || b < 13 ? 1 : 2;
          } else if (onLat && b < 10) {
            out[y * S + x] = 2;
          } else if (midRim && b < 6) {
            out[y * S + x] = b < 4 ? 1 : 2;
          } else if (ny > 0.76 && b < 3) {
            out[y * S + x] = 1;
          } else if (b === 0) {
            out[y * S + x] = 1;
          }
        } else {
          const dBase = Math.hypot(nx, (y - baseY) / 16.0);
          if (dBase > 1.0) continue;
          if (dBase > 0.78) {
            out[y * S + x] = b < (dBase > 0.84 ? 14 : 6) ? 1 : 2;
          } else if (dBase > 0.52 && b < 4) {
            out[y * S + x] = 2;
          }
        }
      }
    }

    // Thick engraved black outer dome arch & crisp white inner sheen rim
    for (let i = 0; i <= 160; i++) {
      const a = Math.PI + (i / 160) * Math.PI;
      discRaw(cx + Math.cos(a) * rx, baseY + Math.sin(a) * domeH, 3.8, 2);
    }
    for (let i = 0; i <= 160; i++) {
      const a = Math.PI + (i / 160) * Math.PI;
      const ax = cx + Math.cos(a) * (rx - 1.0);
      const ay = baseY + Math.sin(a) * (domeH - 1.0);
      discRaw(ax, ay, Math.sin(a) < -0.45 ? 1.8 : 1.3, 1);
    }

    // Bottom elliptical front seal rim (bold ink + luminous white crest)
    for (let i = 0; i <= 160; i++) {
      const a = (i / 160) * Math.PI;
      discRaw(cx + Math.cos(a) * rx, baseY + Math.sin(a) * 15.5, 4.0, 2);
    }
    for (let i = 0; i <= 160; i++) {
      const a = (i / 160) * Math.PI;
      discRaw(cx + Math.cos(a) * rx, baseY + Math.sin(a) * 15.5, Math.abs(Math.cos(a)) < 0.55 ? 2.0 : 1.2, 1);
    }

    // Twinkling apex holy cross star
    const sx = cx;
    const sy = baseY - domeH - 7;
    const sl = 11 + Math.round(pulse * 8);
    const dl = (sl * 0.48) | 0;
    for (let k = -sl - 2; k <= sl + 2; k++) {
      setRaw(sx + k, sy - 1, 2); setRaw(sx + k, sy + 1, 2);
      setRaw(sx - 1, sy + k, 2); setRaw(sx + 1, sy + k, 2);
    }
    for (let k = -dl - 1; k <= dl + 1; k++) {
      setRaw(sx + k, sy + k - 1, 2); setRaw(sx + k, sy + k + 1, 2);
      setRaw(sx + k, sy - k - 1, 2); setRaw(sx + k, sy - k + 1, 2);
    }
    discRaw(sx, sy, 5.2, 2);
    for (let k = -sl; k <= sl; k++) {
      setRaw(sx + k, sy, 1); setRaw(sx, sy + k, 1);
    }
    for (let k = -dl; k <= dl; k++) {
      setRaw(sx + k, sy + k, 1); setRaw(sx + k, sy - k, 1);
    }
    discRaw(sx, sy, 3.0, 1);

    // Floating tiny sparkles rising inside dome
    for (let i = 0; i < 6; i++) {
      const sp = (u + i * 0.17) % 1;
      const px = (cx + Math.sin(i * 1.9 + phase) * 32 + 0.5) | 0;
      const py = (baseY - 6 - sp * 52 + 0.5) | 0;
      setRaw(px - 1, py, 2); setRaw(px + 1, py, 2);
      setRaw(px, py - 1, 2); setRaw(px, py + 1, 2);
      setRaw(px, py, 1);
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return holybarrier_mono;
},
function(){
const flamecloak_mono = (() => {
  // 火炎の守護輪　12fps・48コマ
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
    const ix = (x + 0.5) | 0, iy = (y + 0.5) | 0;
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    if (pri < mask[i]) return;
    mask[i] = pri;
    grid[i] = BAYER[(iy & 3) * 4 + (ix & 3)] < lvl ? 1 : 2;
  }

  function setRaw(x, y, col) {
    const ix = (x + 0.5) | 0, iy = (y + 0.5) | 0;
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

  function drawOrb(cx, cy, scale, ph, tangX, priBase) {
    // Flame tail sweeping backward
    for (let i = 0; i <= 16; i++) {
      const v = i / 16;
      const fx = cx - tangX * v * 20.5;
      const fy = cy - v * 11.0 + Math.sin(v * 6 - ph * 3) * 3.0;
      const r = (7.2 * scale) * (1 - v * 0.72);
      if (r < 1.0) continue;
      discTone(fx, fy, r, v < 0.25 ? 12 : v < 0.55 ? 8 : v < 0.8 ? 4 : 2, priBase + Math.round((1 - v) * 2));
    }
    const r = 13.8 * scale;
    discTone(cx, cy, r, 3, priBase + 3);
    discTone(cx - 0.6, cy - 0.6, r * 0.84, 6, priBase + 4);
    discTone(cx - 1.1, cy - 1.2, r * 0.66, 10, priBase + 5);
    discTone(cx - 1.3, cy - 1.5, r * 0.48, 14, priBase + 6);
    discTone(cx - 1.6, cy - 1.9, r * 0.32, 16, priBase + 7);
    // Pointed crown flame lick
    const tipH = 9.0 + Math.sin(ph * 4) * 3.0;
    for (let j = 1; j <= Math.ceil(tipH); j++) {
      const v = j / Math.max(1, tipH);
      const x = cx + Math.sin(v * 4 + ph * 3) * 2.8;
      const y = cy - r * 0.7 - j;
      discTone(x, y, Math.max(0.9, (1 - v * 0.75) * 4.5 * scale), v < 0.4 ? 12 : v < 0.75 ? 8 : 4, priBase + 3);
    }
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
            grid[i - 2] || grid[i + 2] || grid[i - S * 2] || grid[i + S * 2]) out[i] = 2;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);
    mask.fill(0);

    const cx = 77.5;
    const cy = 81.0;
    const rx = 49.5;
    const ry = 27.0;

    // Horizontal flame ribbon connecting orbiting fireballs
    const steps = 150;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * TAU;
      const wave = Math.sin(a * 6 - phase * 3) * 3.0;
      const x = cx + Math.cos(a) * rx;
      const y = cy + Math.sin(a) * ry + wave;
      const front = Math.sin(a) > 0;
      discTone(x, y, front ? 4.0 : 2.9, front ? 5 : 3, front ? 8 : 2);
      discTone(x, y, front ? 2.4 : 1.7, front ? 12 : 9, front ? 9 : 3);
      if (front || (i & 1) === 0) discTone(x, y, 1.0, front ? 16 : 13, front ? 10 : 4);
    }

    // 3 orbiting fireballs depth-sorted back-to-front
    const orbs = [];
    for (let k = 0; k < 3; k++) {
      const a = phase + k * (TAU / 3);
      const ox = cx + Math.cos(a) * rx;
      const oy = cy + Math.sin(a) * ry;
      const depth = (Math.sin(a) + 1) * 0.5;
      orbs.push({ ox, oy, scale: 0.78 + depth * 0.34, tangX: -Math.sin(a), k });
    }
    orbs.sort((p, q) => p.oy - q.oy);
    for (let i = 0; i < 3; i++) {
      const o = orbs[i];
      drawOrb(o.ox, o.oy, o.scale, phase + o.k * 2.1, o.tangX, 14 + i * 10);
    }

    applyOutline();

    // Trailing crisp embers peeling off orbit ring
    for (let i = 0; i < 12; i++) {
      const sp = (u * 2 + i * 0.11) % 1;
      const a = phase - sp * 1.4 + (i % 3) * (TAU / 3);
      const ex = (cx + Math.cos(a) * (rx + (i % 2 ? 5.5 : -5.5) * sp) + 0.5) | 0;
      const ey = (cy + Math.sin(a) * (ry + 3.2 * sp) - sp * 14 + 0.5) | 0;
      setRaw(ex - 1, ey, 2); setRaw(ex + 1, ey, 2);
      setRaw(ex, ey - 1, 2); setRaw(ex, ey + 1, 2);
      setRaw(ex, ey, sp < 0.7 ? 1 : 2);
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return flamecloak_mono;
},
function(){
const reflectmirror_mono = (() => {
  // 魔法反射の鏡面　12fps・36コマ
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

  const cx = 77.5;
  const cy = 77.5;
  const rx = 53.0;
  const ry = 59.0;
  const verts = [];
  const norms = [];
  for (let k = 0; k < 6; k++) {
    const a = k * (TAU / 6) - Math.PI * 0.5 + 0.14;
    verts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    const na = a + Math.PI / 6;
    const nx = Math.cos(na), ny = Math.sin(na);
    const ap = (rx * 0.866 * Math.abs(nx) + ry * 0.866 * Math.abs(ny)) / (Math.abs(nx) + Math.abs(ny));
    norms.push([nx, ny, 1 / Math.max(1, ap)]);
  }

  function hexDist(x, y) {
    const dx = x - cx, dy = y - cy;
    let m = 0;
    for (let k = 0; k < 6; k++) {
      const p = (dx * norms[k][0] + dy * norms[k][1]) * norms[k][2];
      if (p > m) m = p;
    }
    return m;
  }

  function setRaw(x, y, col) {
    const ix = (x + 0.5) | 0, iy = (y + 0.5) | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    out[iy * S + ix] = col;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    const bob = Math.sin(u * TAU) * 3.0;
    const rip = u;
    const sweep = -1.1 + u * 2.2;

    const y0 = Math.max(6, Math.floor(cy - ry + bob - 2));
    const y1 = Math.min(S - 7, Math.ceil(cy + ry + bob + 2));
    const x0 = Math.max(6, Math.floor(cx - rx - 2));
    const x1 = Math.min(S - 7, Math.ceil(cx + rx + 2));

    for (let y = y0; y <= y1; y++) {
      const by = y - bob;
      const bRow = (y & 3) * 4;
      for (let x = x0; x <= x1; x++) {
        const hd = hexDist(x, by);
        if (hd > 1.0) continue;
        const b = BAYER[bRow + (x & 3)];
        const diag = ((x - cx) + (by - cy)) / 90;
        const onSweep = Math.abs(diag - sweep) < 0.16;
        const onThin = Math.abs(diag - sweep - 0.24) < 0.055;
        let col;
        if (hd > 0.83) {
          const topLeft = (x - cx) * 0.7 + (by - cy) < 0;
          if (hd > 0.94) col = topLeft ? (b < 14 ? 1 : 2) : 2;
          else col = topLeft ? 1 : (b < 6 ? 1 : 2);
        } else if (hd > 0.77) {
          col = 2;
        } else if (onSweep) {
          col = 1;
        } else if (onThin && b < 12) {
          col = 1;
        } else {
          // Concentric prism ripple translated into distinct woodcut halftone rings
          const dr = Math.abs(hd - rip * 0.82);
          const dr2 = Math.abs(hd - ((rip + 0.5) % 1) * 0.82);
          if (dr < 0.055) col = 1;
          else if (dr < 0.105) col = ((x + y) & 3) === 0 ? 1 : 2;
          else if (dr < 0.155) col = b < 12 ? 1 : 2;
          else if (dr < 0.205) col = b < 5 ? 1 : 2;
          else if (dr < 0.245) col = ((x - y) & 3) === 0 ? 2 : 1;
          else if (dr2 < 0.05 && b < 11) col = 1;
          else {
            const facet = Math.abs(x - cx) < 13 && Math.abs(by - cy) < 13;
            col = b < (facet ? 13 : hd < 0.45 ? 11 : 8) ? 1 : 2;
          }
        }
        grid[y * S + x] = col;
      }
    }

    // Fast 2-pass rounded ink outline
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
            grid[i - 2] || grid[i + 2] || grid[i - S * 2] || grid[i + S * 2]) out[i] = 2;
      }
    }

    // 6 corner facet studs
    for (let k = 0; k < 6; k++) {
      const vx = (verts[k][0] + 0.5) | 0;
      const vy = (verts[k][1] + bob + 0.5) | 0;
      for (let dy = -6; dy <= 6; dy++) {
        for (let dx = -6; dx <= 6; dx++) {
          const ad = Math.abs(dx) + Math.abs(dy);
          if (ad <= 6) setRaw(vx + dx, vy + dy, ad >= 5 ? 2 : ad <= 2 ? 1 : ((dx + dy) & 1 ? 1 : 2));
        }
      }
    }

    // Center diamond flash at ripple birth
    if (u < 0.35 || u > 0.85) {
      const len = u < 0.35 ? Math.round((1 - u / 0.35) * 17) : Math.round(((u - 0.85) / 0.15) * 11);
      const cyb = (cy + bob + 0.5) | 0;
      const cxi = cx | 0;
      for (let k = -len - 1; k <= len + 1; k++) {
        setRaw(cxi + k, cyb - 1, 2); setRaw(cxi + k, cyb + 1, 2);
        setRaw(cxi - 1, cyb + k, 2); setRaw(cxi + 1, cyb + k, 2);
      }
      for (let k = -len; k <= len; k++) {
        setRaw(cxi + k, cyb, 1); setRaw(cxi, cyb + k, 1);
      }
    }

    // Floating mirror glint shards
    for (let i = 0; i < 4; i++) {
      const sp = (u + i * 0.25) % 1;
      const a = i * (TAU / 4) + 0.4;
      const sx = (cx + Math.cos(a) * (rx + 5 + sp * 4.5) + 0.5) | 0;
      const sy = (cy + bob + Math.sin(a) * (ry * 0.85 + sp * 4.5) + 0.5) | 0;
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
return reflectmirror_mono;
},
function(){
const sealchains_mono = (() => {
  // 封印の光鎖　12fps・36コマ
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

  function setTone(x, y, lvl) {
    const ix = (x + 0.5) | 0, iy = (y + 0.5) | 0;
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    grid[iy * S + ix] = BAYER[(iy & 3) * 4 + (ix & 3)] < lvl ? 1 : 2;
  }

  function discTone(cx, cy, r, lvl) {
    const r2 = r * r;
    const x0 = Math.max(5, Math.floor(cx - r));
    const x1 = Math.min(S - 6, Math.ceil(cx + r));
    const y0 = Math.max(5, Math.floor(cy - r));
    const y1 = Math.min(S - 6, Math.ceil(cy + r));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy * dy <= r2) setTone(x, y, lvl);
      }
    }
  }

  function setRaw(x, y, col) {
    const ix = (x + 0.5) | 0, iy = (y + 0.5) | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    out[iy * S + ix] = col;
  }

  function drawLink(cx, cy, ang, flat) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = -sa, ny = ca;
    const len = 8.4;
    const wid = flat ? 3.2 : 6.2;
    const steps = 32;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * TAU;
      const lx = Math.cos(a) * len;
      const ly = Math.sin(a) * wid;
      const x = cx + ca * lx + nx * ly;
      const y = cy + sa * lx + ny * ly;
      const s = Math.sin(a);
      discTone(x, y, flat ? 2.2 : 2.5, s > 0.4 ? 3 : 8);
      discTone(x, y, flat ? 1.1 : 1.3, s < -0.45 ? 16 : s < 0 ? 13 : 9);
    }
  }

  function drawChain(x0, y0, x1, y1, count) {
    const ang = Math.atan2(y1 - y0, x1 - x0);
    for (let i = 0; i < count; i++) {
      const p = (i / (count - 1)) * 0.96 + 0.02;
      drawLink(x0 + (x1 - x0) * p, y0 + (y1 - y0) * p, ang, (i & 1) === 1);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const lock = u < 0.40
      ? Math.pow(Math.sin((u / 0.40) * Math.PI * 0.5), 1.4)
      : u < 0.62 ? 1.0 : 1.0 - Math.sin(((u - 0.62) / 0.38) * Math.PI * 0.5);
    const flash = (u >= 0.36 && u <= 0.68) ? Math.sin(((u - 0.36) / 0.32) * Math.PI) : 0;
    grid.fill(0);

    const cx = 77.5;
    const cy = 77.5;
    const span = 58.0 - lock * 8.0;

    drawChain(cx - span, cy - span, cx + span, cy + span, 11);
    drawChain(cx + span, cy - span, cx - span, cy + span, 11);

    // Central diamond sealing crest
    const dr = 24.5 - lock * 4.8 + flash * 3.0;
    const dri = Math.ceil(dr + 2);
    for (let dy = -dri; dy <= dri; dy++) {
      const ady = Math.abs(dy);
      for (let dx = -dri; dx <= dri; dx++) {
        const md = Math.abs(dx) + ady;
        if (md > dr) continue;
        let lvl;
        if (md > dr - 5.0) lvl = flash > 0.35 ? 16 : 12;
        else if (md > dr - 7.8) lvl = 2;
        else if (md > dr - 11.2) lvl = 6;
        else if (md < 7.6 + flash * 4.8) lvl = 16;
        else lvl = flash > 0.45 ? 14 : 11;
        setTone(cx + dx, cy + dy, lvl);
      }
    }

    // Fast 2-pass outline (clean hollow chain links!)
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
        const c = (grid[i - S - 1] ? 1 : 0) + (grid[i - S + 1] ? 1 : 0) + (grid[i + S - 1] ? 1 : 0) + (grid[i + S + 1] ? 1 : 0);
        if (c > 0 && c < 4) out[i] = 2;
      }
    }

    // Seal cross flare on lock flash
    if (flash > 0.05) {
      const len = Math.round(13 + flash * 26);
      const ci = cx | 0;
      for (let k = -len - 1; k <= len + 1; k++) {
        setRaw(ci + k, ci - 1, 2); setRaw(ci + k, ci + 1, 2);
        setRaw(ci - 1, ci + k, 2); setRaw(ci + 1, ci + k, 2);
      }
      for (let k = -len; k <= len; k++) {
        setRaw(ci + k, ci, 1); setRaw(ci, ci + k, 1);
      }
    }

    // 4 floating cardinal lock rune crosses
    for (let i = 0; i < 4; i++) {
      const a = i * (TAU / 4);
      const d = 40.0 + (1 - lock) * 5.5;
      const rx = (cx + Math.cos(a) * d + 0.5) | 0;
      const ry = (cy + Math.sin(a) * d + 0.5) | 0;
      for (let k = -3; k <= 3; k++) {
        setRaw(rx + k, ry - 1, 2); setRaw(rx + k, ry + 1, 2);
        setRaw(rx - 1, ry + k, 2); setRaw(rx + 1, ry + k, 2);
      }
      for (let k = -2; k <= 2; k++) {
        setRaw(rx + k, ry, 1); setRaw(rx, ry + k, 1);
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
return sealchains_mono;
},
function(){
const teleportcircle_mono = (() => {
  // 転移のルーン陣　12fps・48コマ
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
    const ix = (x + 0.5) | 0, iy = (y + 0.5) | 0;
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    if (pri < mask[i]) return;
    mask[i] = pri;
    grid[i] = BAYER[(iy & 3) * 4 + (ix & 3)] < lvl ? 1 : 2;
  }

  function setRaw(x, y, col) {
    const ix = (x + 0.5) | 0, iy = (y + 0.5) | 0;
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

  function lineR(x0, y0, x1, y1, r, outerLvl, innerLvl, pri) {
    const d = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 0.8));
    for (let i = 0; i <= d; i++) {
      const p = i / d;
      const x = x0 + (x1 - x0) * p;
      const y = y0 + (y1 - y0) * p;
      discTone(x, y, r, outerLvl, pri);
      discTone(x, y, Math.max(0.9, r * 0.45), innerLvl, pri + 2);
    }
  }

  const needles = [
    [-26, 60, 0.05], [-13, 72, 0.32], [-2, 80, 0.62], [13, 70, 0.18],
    [26, 58, 0.50], [-39, 48, 0.78], [39, 50, 0.88], [6, 64, 0.42]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);
    mask.fill(0);

    const cx = 77.5;
    const cy = 104.0;
    const rx = 57.0;
    const ry = 29.0;
    const pulse = 0.5 + 0.5 * Math.sin(phase * 2);

    // Oblique octagonal magic base
    const oct = [];
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU + phase * 0.5;
      oct.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    for (let k = 0; k < 8; k++) {
      const p0 = oct[k], p1 = oct[(k + 1) % 8];
      lineR(p0[0], p0[1], p1[0], p1[1], 3.7, 3, pulse > 0.5 ? 16 : 12, 12);
      const p2 = oct[(k + 3) % 8];
      lineR(p0[0], p0[1], p2[0], p2[1], 2.0, 5, 14, 8);
    }

    // Inner pulsing core ring & center orb
    const rScale = 0.45 + pulse * 0.14;
    for (let i = 0; i < 100; i++) {
      const a = (i / 100) * TAU;
      discTone(cx + Math.cos(a) * rx * rScale, cy + Math.sin(a) * ry * rScale, 1.3, 16, 16);
    }
    discTone(cx, cy, 7.6 + pulse * 3.0, 8, 18);
    discTone(cx, cy, 4.3, 16, 20);

    // Vertex rune beads
    for (let k = 0; k < 8; k++) {
      discTone(oct[k][0], oct[k][1], 3.3, 8, 22);
      discTone(oct[k][0], oct[k][1], 1.5, 16, 24);
    }

    // Fast 2-pass outline on ground circle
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
        if (grid[i - S - 1] || grid[i - S + 1] || grid[i + S - 1] || grid[i + S + 1]) out[i] = 2;
      }
    }

    // 3 sleek spiraling teleport light ribbons ascending upward
    for (let s = 0; s < 3; s++) {
      const baseOff = s * (TAU / 3);
      for (let j = 0; j < 64; j++) {
        const v = j / 64;
        const a = baseOff + phase * 2 + v * TAU * 0.9;
        const r = (1 - v * 0.42) * 36.0;
        const x = (cx + Math.cos(a) * r + 0.5) | 0;
        const y = (cy - v * 74.0 + Math.sin(a) * r * 0.22 + 0.5) | 0;
        if (v > 0.85 && (j & 1)) continue;
        setRaw(x - 1, y, 2); setRaw(x + 1, y, 2);
        setRaw(x, y - 1, 2); setRaw(x, y + 1, 2);
      }
      for (let j = 0; j < 64; j++) {
        const v = j / 64;
        const a = baseOff + phase * 2 + v * TAU * 0.9;
        const r = (1 - v * 0.42) * 36.0;
        const x = (cx + Math.cos(a) * r + 0.5) | 0;
        const y = (cy - v * 74.0 + Math.sin(a) * r * 0.22 + 0.5) | 0;
        if (v > 0.85 && (j & 1)) continue;
        setRaw(x, y, 1);
        if (v < 0.65) setRaw(x, y - 1, 1);
      }
    }

    // 8 vertical rising rune light needles
    for (let i = 0; i < needles.length; i++) {
      const [ox, h, off] = needles[i];
      const np = (u * 2 + off) % 1;
      const ny0 = (cy + 4 - np * h + 0.5) | 0;
      const len = 11 + (i % 3) * 4;
      const nx = (cx + ox + 0.5) | 0;
      for (let k = -1; k <= len; k++) {
        const y = ny0 - k;
        if (y < 14) continue;
        setRaw(nx - 1, y, 2); setRaw(nx + 1, y, 2);
      }
      for (let k = 0; k < len; k++) {
        const y = ny0 - k;
        if (y < 15) continue;
        setRaw(nx, y, k >= len - 4 || (k & 1) === 0 ? 1 : 2);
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
return teleportcircle_mono;
},
function(){
const lightningorb_mono = (() => {
  // 放電する雷球　12fps・36コマ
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
    const ix = (x + 0.5) | 0, iy = (y + 0.5) | 0;
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    if (pri < mask[i]) return;
    mask[i] = pri;
    grid[i] = BAYER[(iy & 3) * 4 + (ix & 3)] < lvl ? 1 : 2;
  }

  function setRaw(x, y, col) {
    const ix = (x + 0.5) | 0, iy = (y + 0.5) | 0;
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

  function bolt(pts, r, edgeLvl, priBase) {
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const d = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 0.9));
      for (let j = 0; j <= d; j++) {
        const p = j / d;
        const x = x0 + (x1 - x0) * p;
        const y = y0 + (y1 - y0) * p;
        discTone(x, y, r, edgeLvl, priBase);
        discTone(x, y, Math.max(0.9, r * 0.45), 16, priBase + 4);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    const step = (t / 2) | 0;
    grid.fill(0);
    mask.fill(0);

    const cx = 77.5;
    const cy = 77.5;
    const pulse = 1.0 + 0.08 * Math.sin(phase * 3) + 0.06 * Math.cos(phase * 5);
    const r = 23.0 * pulse;

    // 6 sharp branching electric bolts snapping outward
    for (let b = 0; b < 6; b++) {
      const baseA = b * (TAU / 6) + Math.sin(step * 1.7 + b * 2.1) * 0.25;
      const on = ((step + b * 2) % 4) !== 3;
      if (!on && b >= 4) continue;
      const len = 25 + (b % 2 === 0 ? 20 : 14) + ((step + b) % 3) * 2.2;
      const pts = [];
      for (let s = 0; s <= 4; s++) {
        const p = s / 4;
        const d = r * 0.72 + p * (len - r * 0.15);
        const jit = s === 0 ? 0 : Math.sin(step * 3.1 + b * 2.7 + s * 2.2) * (7.8 + p * 4.8);
        pts.push([
          cx + Math.cos(baseA) * d - Math.sin(baseA) * jit,
          cy + Math.sin(baseA) * d + Math.cos(baseA) * jit
        ]);
      }
      bolt(pts, 2.5, b % 2 === 0 ? 11 : 6, 10);
      const mid = pts[2];
      const fa = baseA + (b % 2 ? 0.65 : -0.65);
      bolt([mid, [mid[0] + Math.cos(fa) * 13, mid[1] + Math.sin(fa) * 13]], 1.7, 12, 11);
    }

    // Pulsing plasma sphere body
    discTone(cx, cy, r + 2.6, 3, 20);
    discTone(cx, cy, r, 7, 22);
    discTone(cx - 1.8, cy - 1.8, r * 0.78, 12, 24);
    discTone(cx - 2.2, cy - 2.2, r * 0.56, 15, 26);
    discTone(cx - 2.2, cy - 2.2, r * 0.36, 16, 28);

    // Crackling surface arcs wrapping across sphere
    for (let k = 0; k < 3; k++) {
      const a0 = step * 1.1 + k * (TAU / 3);
      const pts = [];
      for (let s = 0; s <= 5; s++) {
        const a = a0 + s * 0.48;
        const rad = r * (0.72 + 0.35 * Math.sin(step * 2.4 + s * 1.9 + k));
        pts.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad]);
      }
      bolt(pts, 1.9, 2, 32);
    }

    // Fast 2-pass outline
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
            grid[i - 2] || grid[i + 2] || grid[i - S * 2] || grid[i + S * 2]) out[i] = 2;
      }
    }

    // Spark grains popping around perimeter
    for (let i = 0; i < 8; i++) {
      const sp = (u * 3 + i * 0.14) % 1;
      const a = i * (TAU / 8) + step * 0.3;
      const d = r + 6 + sp * 14;
      const sx = (cx + Math.cos(a) * d + 0.5) | 0;
      const sy = (cy + Math.sin(a) * d + 0.5) | 0;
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
return lightningorb_mono;
},
function(){
const icecrystaltrap_mono = (() => {
  // 凍結の氷檻　12fps・48コマ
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

  function setTone(x, y, lvl) {
    const ix = (x + 0.5) | 0, iy = (y + 0.5) | 0;
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    grid[iy * S + ix] = BAYER[(iy & 3) * 4 + (ix & 3)] < lvl ? 1 : 2;
  }

  function setRaw(x, y, col) {
    const ix = (x + 0.5) | 0, iy = (y + 0.5) | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    out[iy * S + ix] = col;
  }

  function drawPillar(bx, by, h, hw, lean, spark) {
    const hi = Math.ceil(h);
    const tipH = h * 0.28;
    for (let j = 0; j <= hi; j++) {
      const y = (by - j + 0.5) | 0;
      if (y < 6 || y >= S - 6) continue;
      const v = j / Math.max(1, h);
      const fromTop = hi - j;
      const taper = fromTop < tipH ? fromTop / Math.max(1, tipH) : 1.0 - (1 - v) * 0.14;
      const half = Math.max(1.2, hw * taper);
      const cx = bx + lean * v;
      const x0 = Math.round(cx - half);
      const x1 = Math.round(cx + half);
      for (let x = x0; x <= x1; x++) {
        if (x < 6 || x >= S - 6) continue;
        const u = (x - cx) / Math.max(1.2, half);
        let lvl;
        if (x === x0 || x === x1 || fromTop < 2) lvl = 0; // crisp dark facet frame
        else if (Math.abs(u + 0.34) < 0.12 && fromTop > 3) lvl = 16; // sharp white ridge
        else if (Math.abs(u - 0.34) < 0.11 && fromTop > 3) lvl = 0;  // engraved crease
        else if (u < -0.34) lvl = spark && v > 0.45 ? 16 : 14;       // lit left facet
        else if (u < 0.30) lvl = 9;                                  // halftone mid facet
        else lvl = u > 0.68 ? 2 : 5;                                 // shaded right facet
        grid[y * S + x] = BAYER[(y & 3) * 4 + (x & 3)] < lvl ? 1 : 2;
      }
    }
  }

  const pillars = [
    [-22, -8, 67, 9.8, -4.8],
    [22, -8, 69, 9.8, 4.8],
    [0, -13, 80, 10.8, 0.0],
    [-41, 2, 63, 9.5, -7.6],
    [41, 2, 61, 9.5, 7.6],
    [-24, 11, 54, 9.1, -3.9],
    [24, 11, 52, 9.1, 3.9]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N + 0.44) % 1;
    const rise = u < 0.28
      ? Math.sin((u / 0.28) * Math.PI * 0.5)
      : u < 0.72 ? 1.0 : 1.0 - Math.pow((u - 0.72) / 0.28, 1.3) * 0.38;
    const glintOn = u >= 0.28 && u <= 0.76;
    grid.fill(0);

    const cx = 77.5;
    const baseY = 116.0;

    // Translucent frost ring base
    for (let i = 0; i < 140; i++) {
      const a = (i / 140) * TAU;
      const x = cx + Math.cos(a) * 53.0;
      const y = baseY + Math.sin(a) * 17.2;
      setTone(x, y, Math.sin(a) < 0 ? 11 : 6);
      setTone(x, y - 1, 14);
      setTone(x, y + 1, 4);
    }

    const sparkFlags = [];
    for (let i = 0; i < pillars.length; i++) {
      const [ox, oy, h, hw, lean] = pillars[i];
      const stagger = Math.max(0.18, Math.min(1.0, rise * (1.12 - (i % 3) * 0.08)));
      const spark = glintOn && ((t + i * 5) % 14) < 5;
      sparkFlags.push([cx + ox + lean, baseY + oy - h * stagger, spark]);
      drawPillar(cx + ox, baseY + oy, h * stagger, hw, lean, spark);
    }

    // Fast 2-pass outline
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
            grid[i - 2] || grid[i + 2] || grid[i - S * 2] || grid[i + S * 2]) out[i] = 2;
      }
    }

    // Crisp tip sparkles
    for (let i = 0; i < sparkFlags.length; i++) {
      const [tx, ty, spark] = sparkFlags[i];
      if (!spark) continue;
      const ix = (tx + 0.5) | 0, iy = (ty + 0.5) | 0;
      for (let k = -6; k <= 6; k++) {
        setRaw(ix + k, iy - 1, 2); setRaw(ix + k, iy + 1, 2);
        setRaw(ix - 1, iy + k, 2); setRaw(ix + 1, iy + k, 2);
      }
      for (let k = -5; k <= 5; k++) {
        setRaw(ix + k, iy, 1); setRaw(ix, iy + k, 1);
      }
    }

    // Rising cold mist specks
    for (let i = 0; i < 8; i++) {
      const sp = (u * 2 + i * 0.13) % 1;
      const sx = (cx + Math.sin(i * 2.1 + u * TAU) * 43 + 0.5) | 0;
      const sy = (baseY - 13 - sp * 70 + 0.5) | 0;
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
return icecrystaltrap_mono;
},
function(){
const frostbreath_mono = (() => {
  // 冷気の吹雪ブレス　12fps・36コマ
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
    const ix = (x + 0.5) | 0, iy = (y + 0.5) | 0;
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    if (pri < mask[i]) return;
    mask[i] = pri;
    grid[i] = BAYER[(iy & 3) * 4 + (ix & 3)] < lvl ? 1 : 2;
  }

  function setRaw(x, y, col) {
    const ix = (x + 0.5) | 0, iy = (y + 0.5) | 0;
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

  function snowStar(cx, cy, big) {
    const ix = (cx + 0.5) | 0, iy = (cy + 0.5) | 0;
    const r = big ? 4 : 2;
    for (let k = -r - 1; k <= r + 1; k++) {
      setRaw(ix + k, iy - 1, 2); setRaw(ix + k, iy + 1, 2);
      setRaw(ix - 1, iy + k, 2); setRaw(ix + 1, iy + k, 2);
    }
    for (let k = -r; k <= r; k++) {
      setRaw(ix + k, iy, 1); setRaw(ix, iy + k, 1);
    }
    if (big) {
      setRaw(ix - 2, iy - 2, 1); setRaw(ix + 2, iy + 2, 1);
      setRaw(ix - 2, iy + 2, 1); setRaw(ix + 2, iy - 2, 1);
    }
  }

  const streams = [-1, -0.5, 0, 0.5, 1];
  const flakes = [
    [-0.75, 0.08, 1], [0.68, 0.25, 1], [-0.25, 0.45, 0], [0.22, 0.62, 1],
    [-0.52, 0.78, 0], [0.82, 0.88, 0], [-0.05, 0.16, 0], [0.48, 0.36, 0]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);
    mask.fill(0);

    // Fan-shaped blizzard cone roaring left -> right
    for (let k = 0; k < streams.length; k++) {
      const sy = streams[k];
      const absS = Math.abs(sy);
      for (let i = 0; i <= 54; i++) {
        const p = i / 54;
        const x = 22 + p * 108;
        const spread = 4.4 + Math.pow(p, 0.85) * 43.0;
        const wave = Math.sin(p * 7.5 - phase * 2 + k * 1.1) * (3.2 + p * 5.5);
        const y = 77.5 + sy * spread + wave;
        const r = (4.6 + Math.pow(p, 0.8) * 8.2) * (p > 0.85 ? (1 - p) / 0.15 * 0.65 + 0.35 : 1.0);
        if (p > 0.90 && (i & 1)) continue;
        discTone(x, y, r, absS > 0.7 ? 5 : 8, 10 - Math.round(absS * 3));
        if (r > 2.8) discTone(x, y - 1.1, r * 0.72, absS > 0.4 ? 12 : 14, 14 - Math.round(absS * 3));
        if (absS <= 0.5 && p < 0.76) discTone(x, y - 1.3, Math.max(1.2, r * 0.44), 16, 18);
      }
    }

    // Origin cold core on left
    discTone(23, 77.5, 7.0, 11, 22);
    discTone(23, 77.5, 4.0, 16, 24);

    // Fast 2-pass outline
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
            grid[i - 2] || grid[i + 2] || grid[i - S * 2] || grid[i + S * 2]) out[i] = 2;
      }
    }

    // Rushing horizontal white wind ribbons
    for (let r = 0; r < 3; r++) {
      const rp = (u * 2 + r * 0.33) % 1;
      const x0 = 26 + rp * 74;
      for (let j = 0; j < 26; j++) {
        const x = (x0 + j) | 0;
        const p = (x - 22) / 112;
        const y = (77.5 + (r - 1) * (6.5 + p * 26) + Math.sin(p * 8 - phase * 2) * 3.2 + 0.5) | 0;
        setRaw(x, y - 1, 2); setRaw(x, y + 1, 2);
        setRaw(x, y, 1);
      }
    }

    // Crisp snowflake specks racing left -> right
    for (let i = 0; i < flakes.length; i++) {
      const [sy, off, big] = flakes[i];
      const fp = (u + off) % 1;
      const fx = 26 + fp * 105;
      const fy = 77.5 + sy * (5.5 + fp * 45.0) + Math.sin(fp * TAU + i) * 3.8;
      snowStar(fx, fy, big && fp > 0.25 && fp < 0.85);
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return frostbreath_mono;
},
function(){
const flamebreath_mono = (() => {
  // 紅蓮の火炎ブレス　12fps・36コマ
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
    const ix = (x + 0.5) | 0, iy = (y + 0.5) | 0;
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    if (pri < mask[i]) return;
    mask[i] = pri;
    grid[i] = BAYER[(iy & 3) * 4 + (ix & 3)] < lvl ? 1 : 2;
  }

  function setRaw(x, y, col) {
    const ix = (x + 0.5) | 0, iy = (y + 0.5) | 0;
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

  const streams = [-1, -0.5, 0, 0.5, 1];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);
    mask.fill(0);

    // 5 roaring jagged dragon fire ribbons fanning left -> right
    for (let k = 0; k < streams.length; k++) {
      const sy = streams[k];
      const absS = Math.abs(sy);
      const tipCut = 0.88 + 0.12 * Math.sin(phase * 3 + k * 2.1);
      for (let i = 0; i <= 54; i++) {
        const p = i / 54;
        if (p > tipCut) continue;
        const x = 20 + p * 110;
        const spread = 4.4 + Math.pow(p, 0.85) * 42.0;
        const wave = Math.sin(p * 8.0 - phase * 2 + k * 1.4) * (2.6 + p * 6.8);
        const y = 77.5 + sy * spread + wave;
        const r = (5.2 + Math.pow(p, 0.72) * 11.2) * (1 - Math.pow(p / tipCut, 3.0) * 0.72);
        discTone(x, y, r, 2, 10);
        discTone(x - 1.1, y, r * 0.82, 5, 12);
        discTone(x - 1.8, y, r * 0.66, 9, 14);
        if (p < 0.78) discTone(x - 2.2, y, r * 0.48, 12, 16);
        if (absS <= 0.5 && p < 0.65) discTone(x - 2.6, y, r * 0.34, 15, 18);
        if (absS === 0 && p < 0.44) discTone(x - 2.2, y, r * 0.25, 16, 20);
      }
    }

    // White-hot throat nozzle on left
    discTone(24, 77.5, 11.2, 11, 24);
    discTone(23, 77.5, 8.2, 14, 26);
    discTone(22, 77.5, 5.0, 16, 28);

    // Fast 2-pass outline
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
            grid[i - 2] || grid[i + 2] || grid[i - S * 2] || grid[i + S * 2]) out[i] = 2;
      }
    }

    // Floating flame embers peeled off edges
    for (let i = 0; i < 9; i++) {
      const ep = (u * 2 + i * 0.12) % 1;
      const side = i % 2 ? 1 : -1;
      const ex = (47 + ep * 82 + 0.5) | 0;
      const ey = (77.5 + side * (24 + ep * 25) + Math.sin(phase * 2 + i) * 4.4 + 0.5) | 0;
      const r = ep < 0.35 ? 2 : 1;
      for (let dy = -r - 1; dy <= r + 1; dy++) {
        for (let dx = -r - 1; dx <= r + 1; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= r + 1) setRaw(ex + dx, ey + dy, 2);
        }
      }
      setRaw(ex, ey, 1);
      if (ep < 0.35) { setRaw(ex - 1, ey, 1); setRaw(ex + 1, ey, 1); setRaw(ex, ey - 1, 1); }
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return flamebreath_mono;
}
]);
