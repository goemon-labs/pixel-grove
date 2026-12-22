window.pixelBatch("3321-mono",[
function(){
const acidpool_mono = (() => {
  // 沸き立つ酸だまり　12fps・48コマ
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

  function bubble(cx, cy, r, pri) {
    discTone(cx, cy, r + 1.2, 0, pri);
    discTone(cx, cy, r, 3, pri + 1);
    discTone(cx - 0.6, cy - 0.6, r * 0.80, 11, pri + 2);
    discTone(cx - 1.1, cy - 1.1, r * 0.55, 15, pri + 3);
    if (r > 4.0) discTone(cx - r * 0.36, cy - r * 0.36, 1.5, 16, pri + 4);
  }

  const bubs = [
    [-32, 2, 9.6, 0.00], [-13, -8.5, 11.2, 0.22], [8.5, 8.5, 9.0, 0.45],
    [30, -4.5, 10.4, 0.66], [0, -2, 8.2, 0.84], [-24, 11, 7.2, 0.56]
  ];
  const wisps = [
    [-30, 52, 0.12], [-6.5, 60, 0.48], [19, 56, 0.74], [38, 43, 0.30]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);
    mask.fill(0);

    const cx = 77.5;
    const cy = 96.0;
    const rx = 56.5;
    const ry = 29.0;

    // Organic bubbling acid pool
    for (let y = 58; y <= 134; y++) {
      const dy = (y - cy) / ry;
      for (let x = 14; x <= 141; x++) {
        const dx = (x - cx) / rx;
        const a = Math.atan2(dy, dx);
        const lobe = 1.0 + 0.08 * Math.sin(a * 5 + phase) + 0.05 * Math.cos(a * 3 - phase * 2);
        const d = Math.hypot(dx / lobe, dy / lobe);
        if (d > 1.0) continue;
        const swirl = Math.sin(d * 8.0 - phase * 2 + a * 2);
        let lvl = 10;
        if (d > 0.86) lvl = 2;
        else if (d > 0.72) lvl = 6;
        else if (swirl > 0.45 && d < 0.65) lvl = 14;
        else if (swirl < -0.5) lvl = 6;
        if (d < 0.28 && swirl > 0.1) lvl = 16;
        setTone(x, y, lvl, 4);
      }
    }

    // Crisp bright rim crescent along upper-back edge
    for (let i = 0; i < 90; i++) {
      const a = Math.PI + (i / 90) * Math.PI;
      const lobe = 1.0 + 0.08 * Math.sin(a * 5 + phase) + 0.05 * Math.cos(a * 3 - phase * 2);
      discTone(cx + Math.cos(a) * rx * 0.87 * lobe, cy + Math.sin(a) * ry * 0.87 * lobe, 1.3, 16, 8);
    }

    // Swelling & popping viscous bubbles
    for (let i = 0; i < bubs.length; i++) {
      const [ox, oy, rMax, off] = bubs[i];
      const bp = (u * 2 + off) % 1;
      const bx = cx + ox;
      const by = cy + oy;
      if (bp < 0.78) {
        const r = 2.6 + Math.sin((bp / 0.78) * Math.PI * 0.5) * rMax;
        bubble(bx, by - r * 0.35, r, 12 + i * 5);
      }
    }

    // Rising thin smoke wisps inside main outline pass
    for (let i = 0; i < wisps.length; i++) {
      const [ox, h, off] = wisps[i];
      const wp = (u + off) % 1;
      for (let k = 0; k < 8; k++) {
        const p = k / 8;
        const wy = cy - 13 - wp * h + k * 3.0;
        if (wy < 15) continue;
        const wx = cx + ox + Math.sin(wy * 0.13 + phase * 2 + i) * 5.4;
        const r = (3.2 - p * 1.2) * (wp < 0.75 ? 1.0 : 0.65);
        discTone(wx, wy, Math.max(1.0, r), p < 0.45 ? 15 : 10, 50);
      }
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

    // Popped bubble splash droplets
    for (let i = 0; i < bubs.length; i++) {
      const [ox, oy, rMax, off] = bubs[i];
      const bp = (u * 2 + off) % 1;
      if (bp < 0.78) continue;
      const pp = (bp - 0.78) / 0.22;
      const sr = rMax * (0.85 + pp * 0.45);
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * TAU + i;
        const dx = (cx + ox + Math.cos(a) * sr + 0.5) | 0;
        const dy = (cy + oy - 6.5 - pp * 8.5 + Math.sin(a) * sr * 0.5 + 0.5) | 0;
        setRaw(dx - 1, dy, 2); setRaw(dx + 1, dy, 2);
        setRaw(dx, dy - 1, 2); setRaw(dx, dy + 1, 2);
        setRaw(dx, dy, 1);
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
return acidpool_mono;
},
function(){
const solarflare_mono = (() => {
  // 太陽の閃炎爆　12fps・36コマ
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

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    const pulse = 0.5 + 0.5 * Math.cos(phase);
    grid.fill(0);
    mask.fill(0);

    const cx = 77.5;
    const cy = 77.5;

    // 8 radial curving solar corona flame arcs
    for (let k = 0; k < 8; k++) {
      const baseA = (k / 8) * TAU + phase * 0.5;
      const long = (k & 1) === 0;
      const reach = (long ? 45 : 34) + pulse * (long ? 13.5 : 10.5);
      const curve = (k & 1 ? 1 : -1) * 0.42;
      for (let i = 0; i <= 30; i++) {
        const p = i / 30;
        const r = 13 + p * (reach - 13);
        const a = baseA + Math.sin(p * Math.PI) * curve + Math.sin(phase * 2 + k) * 0.08 * p;
        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r;
        const w = Math.pow(1 - p, 0.72) * (long ? 9.4 : 7.2);
        if (w < 0.9) continue;
        discTone(x, y, w, 2, 10);
        if (w > 1.8) discTone(x, y, w * 0.76, 6, 12);
        if (w > 2.2) discTone(x, y, w * 0.58, 10, 14);
        if (w > 2.0 && p < 0.78) discTone(x, y, w * 0.42, 14, 16);
        if (p < 0.55) discTone(x, y, Math.max(1.0, w * 0.28), 16, 18);
      }
    }

    // Blazing solar sphere
    const baseR = 24.5 + pulse * 8.0;
    discTone(cx, cy, baseR + 3.0, 3, 22);
    discTone(cx, cy, baseR, 8, 24);
    discTone(cx, cy, baseR * 0.84, 12, 26);
    discTone(cx, cy, baseR * 0.68, 15, 28);
    discTone(cx, cy, baseR * 0.50, 16, 30);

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

    // Sharp cross flash needles
    const fl = Math.round(15 + pulse * 14);
    const ci = cx | 0;
    for (let k = -fl; k <= fl; k++) {
      setRaw(ci + k, ci, 1);
      setRaw(ci, ci + k, 1);
      if (Math.abs(k) < fl * 0.45) {
        setRaw(ci + k, ci - 1, 1); setRaw(ci + k, ci + 1, 1);
        setRaw(ci - 1, ci + k, 1); setRaw(ci + 1, ci + k, 1);
      }
    }

    // Orbiting solar sparks
    for (let i = 0; i < 8; i++) {
      const sp = (u * 2 + i * 0.13) % 1;
      const a = i * (TAU / 8) + phase * 0.5 + 0.35;
      const d = 36 + sp * 19;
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
return solarflare_mono;
},
function(){
const holycrossbeam_mono = (() => {
  // 聖十字の裁き光　12fps・36コマ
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

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const pulse = 0.5 + 0.5 * Math.cos(u * TAU);
    const beam = 0.72 + 0.28 * pulse;
    grid.fill(0);
    mask.fill(0);

    const cx = 77.5;
    const cy = 77.5;

    // 4 sharp radiant judgment beams shooting up/down/left/right
    const len = 46 + Math.round(beam * 15);
    const halfW = 4.3 + pulse * 3.0;
    for (let k = -len; k <= len; k++) {
      const p = Math.abs(k) / len;
      const w = Math.max(1.0, halfW * (1 - p * 0.72));
      const eLvl = p < 0.65 ? 11 : 7;
      const cLvl = p < 0.75 ? 16 : 13;
      discTone(cx, cy + k, w + 1.8, 3, 8);
      discTone(cx, cy + k, w, eLvl, 10);
      discTone(cx, cy + k, Math.max(0.9, w * 0.56), cLvl, 12);
      discTone(cx + k, cy, w + 1.8, 3, 8);
      discTone(cx + k, cy, w, eLvl, 10);
      discTone(cx + k, cy, Math.max(0.9, w * 0.56), cLvl, 12);
    }

    // Ornate floating halo ring behind cross core
    for (let i = 0; i < 120; i++) {
      const a = (i / 120) * TAU;
      const r = 24.8 + pulse * 2.2;
      discTone(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 2.0, 5, 14);
      discTone(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 1.0, 14, 16);
    }

    // Diagonal star rays
    const dLen = 19 + Math.round(pulse * 8.5);
    for (let k = -dLen; k <= dLen; k++) {
      const p = Math.abs(k) / dLen;
      const lvl = p < 0.45 ? 16 : 10;
      discTone(cx + k, cy + k, Math.max(0.9, (1 - p) * 2.2), lvl, 18);
      discTone(cx + k, cy - k, Math.max(0.9, (1 - p) * 2.2), lvl, 18);
    }

    // Bold flared serif golden cross emblem
    for (let dy = -34; dy <= 34; dy++) {
      const flare = Math.abs(dy) > 26 ? 3.2 : 0;
      const hw = 5.6 + flare;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const adx = Math.abs(dx);
        const lvl = adx >= hw - 1.0 ? 0 : adx <= 2.2 ? (pulse > 0.35 ? 16 : 14) : dx < 0 ? 12 : 5;
        setTone(cx + dx, cy + dy, lvl, 22);
      }
    }
    for (let dx = -30; dx <= 30; dx++) {
      const flare = Math.abs(dx) > 22 ? 3.2 : 0;
      const hw = 5.6 + flare;
      for (let dy = -Math.ceil(hw); dy <= Math.ceil(hw); dy++) {
        const ady = Math.abs(dy);
        const lvl = ady >= hw - 1.0 ? 0 : ady <= 2.2 ? (pulse > 0.35 ? 16 : 14) : dy < 0 ? 12 : 5;
        setTone(cx + dx, cy + dy, lvl, 22);
      }
    }

    // Bright white central judgment nucleus
    discTone(cx, cy, 8.6 + pulse * 3.0, 13, 26);
    discTone(cx, cy, 5.4 + pulse * 1.9, 16, 28);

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

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return holycrossbeam_mono;
},
function(){
const shadowtendrils_mono = (() => {
  // 這い上がる闇の触手　12fps・48コマ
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

  function drawTendril(bx, h, baseW, amp, freq, phaseOff, ph, priBase) {
    const baseY = 128;
    const steps = 92;
    for (let i = 0; i <= steps; i++) {
      const p = i / steps;
      const y = baseY - p * h;
      const x = bx + Math.sin(p * freq + ph + phaseOff) * amp * Math.pow(p, 0.72);
      const w = Math.max(1.2, baseW * Math.pow(1 - p, 0.78) * (0.9 + 0.14 * Math.sin(p * 12)));
      // Deep shadow tentacle body with crisp glowing WHITE rim on lit curved edge!
      discTone(x, y, w, 4, priBase);
      if (w > 2.4) discTone(x - 1.0, y, w * 0.72, 1, priBase + 1);
      const side = Math.cos(p * freq + ph + phaseOff) > 0 ? 1 : -1;
      discTone(x + side * (w - 1.4), y, Math.max(0.9, w * 0.24), p > 0.40 ? 16 : 12, priBase + 2);
      if (w > 4.6) discTone(x + side * (w - 3.0), y, 1.1, 8, priBase + 1);
    }
  }

  const motes = [
    [-34, 0.10, 88], [-11, 0.35, 102], [17, 0.62, 92],
    [37, 0.85, 80], [-22, 0.50, 96], [4, 0.20, 104]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    const rise = 0.76 + 0.24 * Math.sin(phase);
    grid.fill(0);
    mask.fill(0);

    // Shadow puddle base with bright rim highlight
    for (let y = 117; y <= 136; y++) {
      const ny = (y - 127.0) / 9.2;
      for (let x = 30; x <= 125; x++) {
        const nx = (x - 77.5) / 44.0;
        const d = Math.hypot(nx, ny);
        if (d > 1.0) continue;
        setTone(x, y, d > 0.80 ? 14 : d > 0.55 ? 5 : 1, 2);
      }
    }

    // 3 writhing jet-black & dark-dithered tentacles intertwining upward
    drawTendril(50, 84 * rise, 11.2, 16.0, 4.8, 0.2, phase, 10);
    drawTendril(104, 80 * rise, 10.6, -15.4, 5.2, 2.3, phase, 14);
    drawTendril(77.5, 102 * rise, 13.4, 18.8, 5.6, 1.1, phase, 20);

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

    // Rising tiny shadow motes
    for (let i = 0; i < motes.length; i++) {
      const [ox, off, h] = motes[i];
      const mp = (u * 2 + off) % 1;
      const mx = (77.5 + ox + Math.sin(mp * TAU + i) * 5.4 + 0.5) | 0;
      const my = (120 - mp * h + 0.5) | 0;
      setRaw(mx - 1, my, 2); setRaw(mx + 1, my, 2);
      setRaw(mx, my - 1, 2); setRaw(mx, my + 1, 2);
      setRaw(mx, my, 1);
      if (mp < 0.42 && (i & 1) === 0) {
        setRaw(mx - 1, my + 2, 2); setRaw(mx + 1, my + 2, 2);
        setRaw(mx, my + 2, 1);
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
return shadowtendrils_mono;
},
function(){
const soulharvest_mono = (() => {
  // 魂の吸収流　12fps・48コマ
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

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);
    mask.fill(0);

    const cx = 77.5;
    const cy = 77.5;
    const pulse = Math.pow(0.5 + 0.5 * Math.cos(phase * 3), 2.5);

    // 3 curved white soul wisps spiraling inward toward dark vortex core
    for (let k = 0; k < 3; k++) {
      const baseA = k * (TAU / 3);
      const wp = (u + k / 3) % 1;
      for (let j = 0; j < 34; j++) {
        const lag = j / 34;
        const tp = Math.max(0.0, wp - lag * 0.42);
        const r = 55.0 * (1 - tp * 0.72);
        const a = baseA + tp * TAU * 0.85;
        const tx = cx + Math.cos(a) * r;
        const ty = cy + Math.sin(a) * r;
        const tw = (1 - lag) * 5.4;
        if (tw > 0.9) discTone(tx, ty, tw, lag > 0.55 ? 8 : 13, 10 + Math.round((1 - lag) * 4));
        if (lag < 0.32) discTone(tx, ty, Math.max(0.9, tw * 0.46), 16, 16);
      }
      const hr = 55.0 * (1 - wp * 0.72);
      const ha = baseA + wp * TAU * 0.85;
      const hx = cx + Math.cos(ha) * hr;
      const hy = cy + Math.sin(ha) * hr;
      const sz = 9.0 * (wp > 0.85 ? (1 - wp) / 0.15 * 0.5 + 0.5 : 1.0);
      discTone(hx, hy, sz, 7, 20);
      discTone(hx - 0.7, hy - 0.7, sz * 0.72, 13, 22);
      discTone(hx - 0.9, hy - 0.9, sz * 0.42, 16, 24);
    }

    // Central pulsing jet-black vortex core ringed with crisp bright glow
    const cr = 17.6 + pulse * 6.5;
    discTone(cx, cy, cr + 3.4, 15, 28);
    discTone(cx, cy, cr, 5, 30);
    discTone(cx, cy, cr * 0.74, 1, 32);

    // Inner glowing swirl crescent arcs inside black core
    for (let k = 0; k < 2; k++) {
      const a0 = -phase * 2 + k * Math.PI;
      for (let j = 0; j < 14; j++) {
        const a = a0 + j * 0.17;
        const r = cr * 0.48 * (1 - j / 20);
        discTone(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 1.3, 16, 36);
      }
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

    // Spiraling rim spark flecks
    for (let i = 0; i < 6; i++) {
      const sp = (u * 2 + i * 0.17) % 1;
      const r = 52 - sp * 28;
      const a = i * (TAU / 6) + sp * 1.4;
      const sx = (cx + Math.cos(a) * r + 0.5) | 0;
      const sy = (cy + Math.sin(a) * r + 0.5) | 0;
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
return soulharvest_mono;
},
function(){
const meteorrain_mono = (() => {
  // 小隕石の連撃　12fps・48コマ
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

  function drawMeteor(hx, hy, r, tailLen, ph, priBase) {
    const steps = Math.ceil(tailLen * 0.72);
    for (let i = steps; i >= 1; i--) {
      const p = i / steps;
      const tx = hx + p * tailLen * 0.72 + Math.sin(p * 7 - ph * 4) * 2.4;
      const ty = hy - p * tailLen * 0.72 + Math.cos(p * 7 - ph * 4) * 1.8;
      const tr = Math.max(1.0, r * 1.18 * Math.pow(1 - p, 0.72));
      const lvl = p > 0.72 ? 4 : p > 0.44 ? 8 : p > 0.18 ? 13 : 16;
      discTone(tx, ty, tr, lvl, priBase + Math.round((1 - p) * 2));
    }
    // Fiery envelope around front edge
    discTone(hx, hy, r + 2.4, 10, priBase + 3);
    // Scorched rocky asteroid head with bright top-left bevel & crater dot
    discTone(hx, hy, r, 3, priBase + 4);
    discTone(hx - r * 0.25, hy - r * 0.25, r * 0.65, 9, priBase + 5);
    discTone(hx - r * 0.40, hy + r * 0.40, 2.0, 16, priBase + 6);
    discTone(hx + r * 0.22, hy + r * 0.22, 2.0, 0, priBase + 6);
  }

  const meteors = [
    [104, 30, -64, 82, 9.6, 47, 0.00],
    [124, 52, -60, 71, 8.6, 43, 0.34],
    [82, 26, -52, 74, 7.8, 39, 0.67]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);
    mask.fill(0);

    for (let i = 0; i < meteors.length; i++) {
      const [sx, sy, dx, dy, r, tail, off] = meteors[i];
      const mp = (u * 2 + off) % 1;
      if (mp < 0.80) {
        const k = mp / 0.80;
        drawMeteor(sx + dx * k, sy + dy * k, r, tail * (0.75 + k * 0.25), phase + i * 2, 10 + i * 10);
      } else {
        const sp = (mp - 0.80) / 0.20;
        const ix = sx + dx;
        const iy = sy + dy;
        discTone(ix, iy, 6.8 * (1 - sp * 0.5), sp < 0.5 ? 16 : 10, 42);
      }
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

    // Impact scatter sparks
    for (let i = 0; i < meteors.length; i++) {
      const [sx, sy, dx, dy, , , off] = meteors[i];
      const mp = (u * 2 + off) % 1;
      if (mp < 0.80) continue;
      const sp = (mp - 0.80) / 0.20;
      const ix = sx + dx, iy = sy + dy;
      for (let s = 0; s < 5; s++) {
        const a = -Math.PI + s * 0.78 + i;
        const d = 8 + sp * 16;
        const px = (ix + Math.cos(a) * d + 0.5) | 0;
        const py = (iy + Math.sin(a) * d + 0.5) | 0;
        setRaw(px - 1, py, 2); setRaw(px + 1, py, 2);
        setRaw(px, py - 1, 2); setRaw(px, py + 1, 2);
        setRaw(px, py, 1);
      }
    }

    // Trailing diagonal ember specks
    for (let i = 0; i < 6; i++) {
      const sp = (u * 3 + i * 0.17) % 1;
      const px = (116 - i * 11 - sp * 6.5 + 0.5) | 0;
      const py = (39 + i * 13 + sp * 4.5 + 0.5) | 0;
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
return meteorrain_mono;
},
function(){
const crystalspike_mono = (() => {
  // 水晶棘の噴出　12fps・48コマ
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

  function setRaw(x, y, col) {
    const ix = (x + 0.5) | 0, iy = (y + 0.5) | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    out[iy * S + ix] = col;
  }

  function drawSpike(bx, by, h, hw, lean, flash) {
    const hi = Math.ceil(h);
    const tipH = h * 0.42;
    for (let j = 0; j <= hi; j++) {
      const y = (by - j + 0.5) | 0;
      if (y < 6 || y >= S - 6) continue;
      const v = j / Math.max(1, h);
      const fromTop = hi - j;
      const taper = fromTop < tipH ? fromTop / Math.max(1, tipH) : 1.0 - (1 - v) * 0.12;
      const half = Math.max(1.2, hw * taper);
      const cx = bx + lean * v;
      const x0 = Math.round(cx - half);
      const x1 = Math.round(cx + half);
      const bRow = (y & 3) * 4;
      for (let x = x0; x <= x1; x++) {
        if (x < 6 || x >= S - 6) continue;
        const u = (x - cx) / Math.max(1.2, half);
        let lvl;
        if (x === x0 || x === x1 || fromTop < 2) lvl = 0;
        else if (Math.abs(u + 0.18) < 0.13 && fromTop > 4) lvl = 16;
        else if (Math.abs(u - 0.34) < 0.12 && fromTop > 4) lvl = 0;
        else if (u < -0.18) lvl = flash && v > 0.4 ? 16 : 14;
        else if (u < 0.34) lvl = 8;
        else lvl = u > 0.65 ? 2 : 5;
        grid[y * S + x] = BAYER[bRow + (x & 3)] < lvl ? 1 : 2;
      }
    }
  }

  const spikes = [
    [-39, -4, 58, 9.8, -16.2, 0.14],
    [39, -4, 56, 9.5, 16.2, 0.14],
    [-19, -2, 76, 11.2, -9.0, 0.06],
    [19, -2, 74, 11.0, 9.0, 0.06],
    [0, 0, 102, 13.8, 0.0, 0.00],
    [-28, 4, 41, 8.6, -12.0, 0.18],
    [28, 4, 39, 8.4, 11.2, 0.18]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N + 0.40) % 1;
    const surge = u < 0.26
      ? Math.sin((u / 0.26) * Math.PI * 0.5)
      : u < 0.72 ? 1.0 : 1.0 - Math.pow((u - 0.72) / 0.28, 1.3) * 0.38;
    const flashPeak = u >= 0.26 && u <= 0.62;
    grid.fill(0);

    const cx = 77.5;
    const baseY = 127.0;
    let tipX = cx, tipY = baseY;

    for (let i = 0; i < spikes.length; i++) {
      const [ox, oy, h, hw, lean, delay] = spikes[i];
      const st = Math.max(0.24, Math.min(1.0, surge * (1.06 - delay)));
      drawSpike(cx + ox, baseY + oy, h * st, hw, lean * st, i === 4 && flashPeak);
      if (i === 4) { tipX = cx + lean * st; tipY = baseY + oy - h * st; }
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

    // Center crystal tip cross flash
    if (flashPeak) {
      const tx = (tipX + 0.5) | 0, ty = (tipY + 0.5) | 0;
      for (let k = -10; k <= 10; k++) {
        setRaw(tx + k, ty - 1, 2); setRaw(tx + k, ty + 1, 2);
        setRaw(tx - 1, ty + k, 2); setRaw(tx + 1, ty + k, 2);
      }
      for (let k = -9; k <= 9; k++) {
        setRaw(tx + k, ty, 1); setRaw(tx, ty + k, 1);
      }
    }

    // Rising crystalline sparkles
    for (let i = 0; i < 8; i++) {
      const sp = (u * 2 + i * 0.13) % 1;
      const sx = (cx + Math.sin(i * 2.0 + u * TAU) * 43 + 0.5) | 0;
      const sy = (baseY - 26 - sp * 74 + 0.5) | 0;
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
return crystalspike_mono;
},
function(){
const whirlpoolwave_mono = (() => {
  // 渦巻く水魔法　12fps・48コマ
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

  function setRaw(x, y, col) {
    const ix = (x + 0.5) | 0, iy = (y + 0.5) | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    out[iy * S + ix] = col;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const cx = 77.5;
    const cy = 83.5;
    const rx = 58.0;
    const ry = 37.5;

    // Oblique swirling water disc vortex with 3 logarithmic spiral arms
    for (let y = 40; y <= 126; y++) {
      const ny = (y - cy) / ry;
      const bRow = (y & 3) * 4;
      for (let x = 14; x <= 141; x++) {
        const nx = (x - cx) / rx;
        const r = Math.hypot(nx, ny);
        if (r > 1.0) continue;
        const a = Math.atan2(ny, nx);
        const sp = Math.sin(a * 3 + r * 9.5 - phase * 2);
        const sp2 = Math.cos(a * 3 + r * 9.5 - phase * 2);
        let lvl = 6;
        if (r < 0.22) lvl = 1;
        else if (r > 0.90) lvl = sp > 0.1 ? 14 : 9;
        else if (sp > 0.58) lvl = 16;
        else if (sp > 0.24) lvl = 12;
        else if (sp > -0.15) lvl = 8;
        else if (sp < -0.58) lvl = 2;
        if (r < 0.30 && r > 0.18 && sp2 > 0.2) lvl = 16;
        grid[y * S + x] = BAYER[bRow + (x & 3)] < lvl ? 1 : 2;
      }
    }

    // Raised crest splashes around outer spinning rim
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU + phase;
      const sx = cx + Math.cos(a) * (rx * 0.92);
      const sy = cy + Math.sin(a) * (ry * 0.92) - 5.4 - Math.abs(Math.sin(phase * 2 + k)) * 7.5;
      const r2 = 16;
      const x0 = Math.floor(sx - 4), x1 = Math.ceil(sx + 4);
      const y0 = Math.floor(sy - 4), y1 = Math.ceil(sy + 4);
      for (let y = y0; y <= y1; y++) {
        const dy = y - sy;
        for (let x = x0; x <= x1; x++) {
          const dx = x - sx;
          if (dx * dx + dy * dy <= r2 && x > 5 && x < S - 5 && y > 5 && y < S - 5) {
            grid[y * S + x] = dy < 0 ? 1 : (BAYER[(y & 3) * 4 + (x & 3)] < 7 ? 1 : 2);
          }
        }
      }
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

    // Tiny leaping droplets arching upward
    for (let i = 0; i < 6; i++) {
      const dp = (u * 2 + i * 0.17) % 1;
      const a = i * (TAU / 6) + phase * 0.5;
      const r = 39 + dp * 19;
      const dx = (cx + Math.cos(a) * r + 0.5) | 0;
      const dy = (cy + Math.sin(a) * r * 0.55 - Math.sin(dp * Math.PI) * 30 + 0.5) | 0;
      setRaw(dx - 1, dy, 2); setRaw(dx + 1, dy, 2);
      setRaw(dx, dy - 1, 2); setRaw(dx, dy + 1, 2);
      setRaw(dx, dy, 1);
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return whirlpoolwave_mono;
},
function(){
const darkaura_mono = (() => {
  // 暗黒の瘴気オーラ　12fps・36コマ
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

  function setRaw(x, y, col) {
    const ix = (x + 0.5) | 0, iy = (y + 0.5) | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    out[iy * S + ix] = col;
  }

  function drawPlume(bx, by, h, baseW, sway, ph, bias, pri) {
    const hi = Math.ceil(h);
    for (let j = 0; j <= hi; j++) {
      const v = j / Math.max(1, h);
      const y = (by - j + 0.5) | 0;
      if (y < 6 || y >= S - 6) continue;
      const x = bx + Math.sin(v * 5.2 - ph * 2) * sway * Math.pow(v, 0.85);
      const hw = baseW * Math.pow(Math.max(0, 1 - v), 0.72);
      if (hw < 0.8) continue;
      const xi = Math.ceil(hw);
      const bRow = (y & 3) * 4;
      for (let dx = -xi; dx <= xi; dx++) {
        const px = (x + dx + 0.5) | 0;
        if (px < 6 || px >= S - 6) continue;
        const d = Math.abs(dx) / Math.max(1.0, hw);
        const depth = (1 - d * 0.85) * (1 - v * 0.45) + bias;
        let lvl = 6;
        if (depth > 0.62) lvl = 1;       // heavy jet-black heart
        else if (depth > 0.36) lvl = 3;  // dark miasma body
        else if (d > 0.76 && v < 0.88) lvl = 16; // sharp bright rim edge
        const idx = y * S + px;
        if (pri >= mask[idx]) {
          mask[idx] = pri;
          grid[idx] = BAYER[bRow + (px & 3)] < lvl ? 1 : 2;
        }
      }
    }
  }

  function drawBolt(pts) {
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const d = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
      for (let j = 0; j <= d; j++) {
        const p = j / d;
        const x = (x0 + (x1 - x0) * p + 0.5) | 0;
        const y = (y0 + (y1 - y0) * p + 0.5) | 0;
        setRaw(x - 1, y, 2); setRaw(x + 1, y, 2);
        setRaw(x, y - 1, 2); setRaw(x, y + 1, 2);
      }
    }
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const d = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
      for (let j = 0; j <= d; j++) {
        const p = j / d;
        const x = (x0 + (x1 - x0) * p + 0.5) | 0;
        const y = (y0 + (y1 - y0) * p + 0.5) | 0;
        setRaw(x, y, 1);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    const step = (t / 3) | 0;
    grid.fill(0);
    mask.fill(0);

    const cx = 77.5;
    const baseY = 125.0;

    // 5 billowing dark miasma plumes
    drawPlume(cx - 37, baseY - 4, 50 + Math.sin(phase * 2 + 0.5) * 9, 13.4, -12.5, phase + 0.6, -0.06, 2);
    drawPlume(cx + 37, baseY - 4, 52 + Math.cos(phase * 2 + 0.2) * 9, 13.4, 12.5, phase + 1.5, -0.06, 2);
    drawPlume(cx - 19, baseY, 76 + Math.sin(phase * 2 + 1.1) * 10, 17.6, -9.8, phase + 0.9, 0.04, 4);
    drawPlume(cx + 19, baseY, 80 + Math.cos(phase * 2 + 0.9) * 10, 17.2, 9.8, phase + 2.0, 0.04, 4);
    drawPlume(cx, baseY + 2, 104 + Math.sin(phase * 2) * 8, 22.4, 9.0, phase, 0.14, 6);

    // Base pooling dark surge wave
    for (let dy = -9; dy <= 11; dy++) {
      const y = (baseY + dy) | 0;
      const bRow = (y & 3) * 4;
      for (let dx = -47; dx <= 47; dx++) {
        const d = Math.hypot(dx / 46.5, dy / 10.2);
        if (d > 1.0) continue;
        const x = (cx + dx) | 0;
        const lvl = d < 0.55 ? 1 : d < 0.84 ? 4 : 13;
        grid[y * S + x] = BAYER[bRow + (x & 3)] < lvl ? 1 : 2;
      }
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

    // Two sharp crackling white electric sparks inside dark aura
    if ((step & 1) === 0 || (step % 3) === 0) {
      const lx = cx - 19 + (step % 3) * 4.4;
      const ly = 78 + (step & 1) * 9;
      drawBolt([[lx - 9, ly - 11], [lx + 4, ly - 2], [lx - 4, ly + 9], [lx + 9, ly + 17]]);
    }
    if ((step & 1) === 1 || (step & 3) === 0) {
      const rx = cx + 19 - (step % 3) * 4.4;
      const ry = 60 + (step & 1) * 13;
      drawBolt([[rx + 9, ry - 9], [rx - 4, ry], [rx + 6.5, ry + 11], [rx - 4, ry + 19]]);
    }

    // Drifting haloed wisps above
    for (let i = 0; i < 6; i++) {
      const wp = (u * 2 + i * 0.17) % 1;
      const wx = (cx + Math.sin(i * 2.2 + phase) * 30 + 0.5) | 0;
      const wy = (91 - wp * 65 + 0.5) | 0;
      setRaw(wx - 1, wy, 2); setRaw(wx + 1, wy, 2);
      setRaw(wx, wy - 1, 2); setRaw(wx, wy + 1, 2);
      setRaw(wx, wy, 1);
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return darkaura_mono;
},
function(){
const holyaura_mono = (() => {
  // 祝福の黄金オーラ　12fps・48コマ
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

  function crossStar(cx, cy, len) {
    const ix = (cx + 0.5) | 0, iy = (cy + 0.5) | 0;
    for (let k = -len - 1; k <= len + 1; k++) {
      setRaw(ix + k, iy - 1, 2); setRaw(ix + k, iy + 1, 2);
      setRaw(ix - 1, iy + k, 2); setRaw(ix + 1, iy + k, 2);
    }
    for (let k = -len; k <= len; k++) {
      setRaw(ix + k, iy, 1); setRaw(ix, iy + k, 1);
    }
    setRaw(ix - 1, iy - 1, 1); setRaw(ix + 1, iy + 1, 1);
  }

  const bands = [
    [-34, 6.5, 69, 0.05], [-19, 7.8, 90, 0.32], [-2, 9.6, 102, 0.60],
    [17, 7.8, 88, 0.18], [34, 6.2, 71, 0.78]
  ];
  const stars = [
    [-41, 82, 6, 0.12], [-15, 98, 8, 0.44], [8.5, 104, 8, 0.70],
    [34, 86, 6, 0.25], [24, 94, 5, 0.88], [-26, 92, 5, 0.58]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);
    mask.fill(0);

    const cx = 77.5;
    const baseY = 125.0;

    // Glowing oblique base ring
    for (let i = 0; i < 140; i++) {
      const a = (i / 140) * TAU;
      const x = cx + Math.cos(a) * 49.5;
      const y = baseY + Math.sin(a) * 14.0;
      discTone(x, y, 3.0, 4, 8);
      discTone(x, y, 1.4, Math.sin(a) > 0 ? 16 : 12, 10);
    }

    // 5 soft tapered ascending golden light ribbons
    for (let b = 0; b < bands.length; b++) {
      const [ox, w0, h] = bands[b];
      const hi = Math.ceil(h);
      for (let j = 0; j <= hi; j += 2) {
        const v = j / h;
        const wave = Math.sin(v * 4.5 - phase * 2 + b * 1.1) * 3.4;
        const px = cx + ox + wave;
        const py = baseY - j;
        const env = Math.sin(Math.pow(1 - v, 0.7) * Math.PI * 0.5);
        const pulse = 0.78 + 0.22 * Math.sin(v * 5.0 - phase * 2 + b);
        const hw = w0 * env * pulse;
        if (hw < 0.9) continue;
        discTone(px, py, hw, v > 0.6 ? 12 : 8, 12);
        discTone(px, py, hw * 0.66, 14, 14);
        if (v < 0.78) discTone(px, py, Math.max(0.9, hw * 0.34), 16, 16);
      }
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

    // Twinkling ascending cross stars
    for (let i = 0; i < stars.length; i++) {
      const [ox, h, len, off] = stars[i];
      const sp = (u + off) % 1;
      const sx = cx + ox + Math.sin(sp * TAU + i) * 3.4;
      const sy = baseY - 4 - sp * h;
      const sz = Math.max(2, Math.round(len * Math.sin(sp * Math.PI)));
      crossStar(sx, sy, sz);
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return holyaura_mono;
}
]);
