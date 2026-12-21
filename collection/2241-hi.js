window.pixelBatch("2241-hi",[
function(){
const starfall_hi = (() => {
  // 星屑の雨　12fps・48コマ
  const S = 160;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const PAL = new Uint32Array([
    0,
    hex("#161e40"), // 1 outline deep midnight-indigo
    hex("#2d3f75"), // 2 outline sapphire
    hex("#ab6814"), // 3 deep amber star shade
    hex("#ebb228"), // 4 radiant gold star
    hex("#ffe278"), // 5 bright pale gold
    hex("#256ebd"), // 6 deep azure star shade
    hex("#4eb0f5"), // 7 bright aqua star
    hex("#b5ecff"), // 8 luminous ice blue
    hex("#ffffff"), // 9 pure white star core
  ]);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    grid[iy * S + ix] = c;
  }

  function setMax(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const idx = iy * S + ix;
    if (grid[idx] === 0 || c > grid[idx]) grid[idx] = c;
  }

  function drawStar5(cx, cy, outerR, rot, isGold, twinkle) {
    const innerR = outerR * 0.44;
    const pts = [];
    for (let k = 0; k < 10; k++) {
      const a = rot - Math.PI / 2 + (k * Math.PI) / 5;
      const r = (k & 1) === 0 ? outerR : innerR;
      pts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    const rad = Math.ceil(outerR + 1);
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        let inside = false;
        for (let i = 0, j = 9; i < 10; j = i++) {
          const xi = pts[i][0], yi = pts[i][1];
          const xj = pts[j][0], yj = pts[j][1];
          if (((yi > dy) !== (yj > dy)) && (dx < ((xj - xi) * (dy - yi)) / (yj - yi) + xi)) inside = !inside;
        }
        if (!inside) continue;
        const d = Math.hypot(dx, dy);
        let c;
        if (d < outerR * 0.38 && twinkle > 0.3) c = 9;
        else if (isGold) c = dy < 0 ? (twinkle > 0.6 ? 9 : 5) : (dy > outerR * 0.25 ? 3 : 4);
        else c = dy < 0 ? (twinkle > 0.6 ? 9 : 8) : (dy > outerR * 0.25 ? 6 : 7);
        setPx(Math.round(cx + dx), Math.round(cy + dy), c);
      }
    }
    if (twinkle > 0.65) {
      const g = Math.ceil(outerR + 3);
      for (let k = -g; k <= g; k++) {
        if (Math.abs(k) > outerR * 0.65) {
          setMax(Math.round(cx + k), Math.round(cy), 9);
          setMax(Math.round(cx), Math.round(cy + k), 9);
        }
      }
    }
  }

  const stars = [
    { x0: 105, y0: 23, dist: 87, r: 10.8, gold: true, ph: 0.00 },
    { x0: 132, y0: 41, dist: 91, r: 8.2, gold: false, ph: 0.14 },
    { x0: 78, y0: 18, dist: 68, r: 9.2, gold: false, ph: 0.29 },
    { x0: 123, y0: 68, dist: 82, r: 10.4, gold: true, ph: 0.43 },
    { x0: 91, y0: 46, dist: 78, r: 8.0, gold: true, ph: 0.56 },
    { x0: 136, y0: 27, dist: 109, r: 11.4, gold: false, ph: 0.69 },
    { x0: 109, y0: 87, dist: 64, r: 8.4, gold: false, ph: 0.81 },
    { x0: 87, y0: 32, dist: 91, r: 9.6, gold: true, ph: 0.92 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    for (let i = 0; i < stars.length; i++) {
      const st = stars[i];
      const su = (u + st.ph) % 1;
      const sx = st.x0 - su * st.dist * 0.72;
      const sy = st.y0 + su * st.dist * 0.72;
      if (sx < 18 || sx > 142 || sy < 16 || sy > 142) continue;

      const tailLen = Math.round(25 + st.r * 2.8);
      for (let k = 1; k <= tailLen; k++) {
        const f = k / tailLen;
        const tx = Math.round(sx + k * 0.72);
        const ty = Math.round(sy - k * 0.72);
        if (tx > 146 || ty < 12) continue;
        const c = st.gold
          ? (f < 0.34 ? 9 : f < 0.68 ? 5 : 4)
          : (f < 0.34 ? 9 : f < 0.68 ? 8 : 7);
        setMax(tx, ty, c);
        if (f < 0.52) {
          setMax(tx + 1, ty, st.gold ? 5 : 8);
          setMax(tx, ty + 1, st.gold ? 4 : 7);
        }
      }

      const twinkle = Math.sin(u * TAU * 3 + i * 1.35) * 0.5 + 0.5;
      drawStar5(sx, sy, st.r * (0.85 + 0.18 * twinkle), su * 1.2 + i, st.gold, twinkle);
    }

    // Selective 1px deep midnight-indigo outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        const m = Math.max(grid[idx - 1], grid[idx + 1], grid[idx - S], grid[idx + S]);
        if (m === 0) continue;
        out[idx] = m >= 8 ? 2 : 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      data[i] = PAL[out[i]];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return starfall_hi;
},
function(){
const moonblade_hi = (() => {
  // 月光の刃　12fps・48コマ
  const S = 160;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const PAL = new Uint32Array([
    0,
    hex("#1c163a"), // 1 outline deep midnight violet
    hex("#3a3275"), // 2 outline twilight indigo
    hex("#38347d"), // 3 cool twilight shadow
    hex("#5a58b8"), // 4 deep silver-blue mid
    hex("#7e86d9"), // 5 silver-blue crescent
    hex("#b4a6f2"), // 6 mystical pale lavender
    hex("#d8e6ff"), // 7 pale moon-silver gleam
    hex("#ffffff"), // 8 pure white glossy sheen
  ]);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setMax(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const idx = iy * S + ix;
    if (grid[idx] === 0 || c > grid[idx]) grid[idx] = c;
  }

  function starDust(x, y, arm) {
    const ix = Math.round(x), iy = Math.round(y);
    setMax(ix, iy, arm >= 3 ? 8 : 6);
    for (let k = 1; k <= arm; k++) {
      const c = k <= arm * 0.45 ? 8 : 6;
      setMax(ix - k, iy, c); setMax(ix + k, iy, c);
      setMax(ix, iy - k, c); setMax(ix, iy + k, c);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const cx = 71 + Math.sin(phase) * 5.0;
    const cy = 80 + Math.cos(phase * 2) * 2.5;
    const sheenY = -55 + u * 110;

    // 1. Trailing mystical lavender star dust wake
    for (let i = 0; i < 14; i++) {
      const su = (u + i / 14) % 1;
      const sy = cy - 46 + i * 7.1 + Math.sin(phase + i) * 4.0;
      const sx = cx + 23 - su * 54 - Math.abs(sy - cy) * 0.42;
      if (sx < 14 || sy < 16 || sy > 142) continue;
      if (i % 2 === 0) starDust(sx, sy, su < 0.4 ? 3 : 1);
      else setMax(Math.round(sx), Math.round(sy), su < 0.35 ? 8 : 6);
    }

    // 2. Graceful right-facing slender crescent moon light blade
    const rOut = 60.0, rIn = 53.6, inOffX = -19.6;
    for (let y = 16; y <= 144; y++) {
      const dy = y - cy;
      for (let x = 32; x <= 148; x++) {
        const dx = x - cx;
        const dO = Math.sqrt(dx * dx + dy * dy);
        if (dO > rOut) continue;
        const dI = Math.hypot(dx - inOffX, dy * 1.03);
        if (dI < rIn) continue;
        if (dx < -9) continue;

        const edge = rOut - dO;
        const along = Math.abs(dy - sheenY);
        const belly = Math.min(1, edge / 21.6);
        const thr = BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
        let c;
        if (along < 9.5 && edge < 13.6) c = 8;
        else if (along < 17.0 && edge < 16.5) c = 7;
        else if (edge < 4.8) c = 7;
        else if (belly < 0.48) c = thr > 0.15 ? 6 : 5;
        else if (dx < 18 && thr > 0) c = 6;
        else c = dx < 23 ? 4 : 5;

        if (dy < -41 || dy > 41) c = edge < 5.0 ? 8 : 6;
        setMax(x, y, c);
      }
    }

    // Razor tip stars at upper & lower crescent horns
    const hornGlow = Math.sin(phase * 2) * 0.5 + 0.5;
    starDust(cx + 25, cy - 55, hornGlow > 0.5 ? 5 : 3);
    starDust(cx + 25, cy + 55, hornGlow < 0.5 ? 5 : 3);

    // Selective 1px deep midnight-violet outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        const m = Math.max(grid[idx - 1], grid[idx + 1], grid[idx - S], grid[idx + S]);
        if (m === 0) continue;
        out[idx] = m >= 7 ? 2 : 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      data[i] = PAL[out[i]];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return moonblade_hi;
},
function(){
const shadowclaw_hi = (() => {
  // 闇の爪痕　12fps・36コマ
  const S = 160;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const PAL = new Uint32Array([
    0,
    hex("#100816"), // 1 outline abyssal obsidian-plum
    hex("#281038"), // 2 dark shadow purple fill
    hex("#4f1c6e"), // 3 deep royal violet ridge
    hex("#7a2ba6"), // 4 sinister violet rim
    hex("#443056"), // 5 dark violet smoke puff
    hex("#941628"), // 6 deep crimson gash rim
    hex("#de283e"), // 7 bright blood-crimson spark
    hex("#ff858c"), // 8 sharp hot rose spark tip
    hex("#ffe3e5"), // 9 white-hot rip core
  ]);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function discMax(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    const x0 = Math.max(6, Math.floor(cx - ri));
    const x1 = Math.min(S - 7, Math.ceil(cx + ri));
    const y0 = Math.max(6, Math.floor(cy - ri));
    const y1 = Math.min(S - 7, Math.ceil(cy + ri));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy * dy <= r2) {
          const idx = y * S + x;
          if (grid[idx] === 0 || c > grid[idx]) grid[idx] = c;
        }
      }
    }
  }

  function setPx(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 6 || ix >= S - 6 || iy < 6 || iy >= S - 6) return;
    grid[iy * S + ix] = c;
  }

  function setMax(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 6 || ix >= S - 6 || iy < 6 || iy >= S - 6) return;
    const idx = iy * S + ix;
    if (grid[idx] === 0 || c > grid[idx]) grid[idx] = c;
  }

  const claws = [
    { offX: -23, offY: -23, w: 5.2, bow: 7.8, len: 0.90, lag: 0.00 },
    { offX: -7, offY: -7, w: 6.4, bow: 9.1, len: 1.00, lag: 0.04 },
    { offX: 9, offY: 9, w: 6.4, bow: 8.6, len: 0.98, lag: 0.08 },
    { offX: 25, offY: 25, w: 5.0, bow: 7.3, len: 0.85, lag: 0.12 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const p = (u + 0.20) % 1;
    grid.fill(0);

    // Subtle dark shadow smoke wisps lifting from claw scars
    for (let i = 0; i < 6; i++) {
      const su = (u + i / 6) % 1;
      const sx = 48 + i * 12 + Math.sin(su * Math.PI * 2 + i) * 3.4;
      const sy = 96 - i * 7 - su * 20;
      const r = Math.sin(su * Math.PI) * 5.8;
      if (r < 1.8 || sy < 20) continue;
      discMax(sx, sy, r, 5);
    }

    // Four razor-sharp curved claw marks tapering to needle points
    for (let c = 0; c < claws.length; c++) {
      const cl = claws[c];
      const lp = Math.max(0, Math.min(1, p - cl.lag));
      const pulse = Math.sin(lp * Math.PI * 2) * 0.5 + 0.5;
      const reach = 0.72 + pulse * 0.28;
      const fade = 0.52 + pulse * 0.48;

      const steps = 140;
      for (let i = 0; i <= steps; i++) {
        const s = i / steps;
        if (Math.abs(s - 0.5) * 2 > reach) continue;
        const tVal = s * 2 - 1;
        const span = tVal * 43 * cl.len;
        const bow = (1 - tVal * tVal) * cl.bow;
        const x = 80 + cl.offX - span + bow * 0.5;
        const y = 80 + cl.offY + span + bow * 0.5;
        const loc = 1 - Math.abs(tVal) / Math.max(0.15, reach);
        const w = cl.w * Math.pow(Math.max(0, Math.min(1, loc)), 0.75) * (0.65 + 0.35 * fade);
        if (w < 0.75) continue;

        discMax(x, y, w, 2);
        if (w > 2.0) discMax(x - 0.7, y - 0.7, w * 0.65, 3);
        if (w > 2.8) discMax(x - 1.0, y - 1.0, w * 0.36, 4);
        const edgeSide = (c < 2 ? -1 : 1) * w * 0.68;
        if (loc > 0.12 && fade > 0.32) {
          discMax(x + edgeSide * 0.7, y + edgeSide * 0.7, Math.max(0.9, w * 0.32), fade > 0.64 ? 7 : 6);
        }
        if (w > 3.6) setPx(Math.round(x), Math.round(y), 1);
      }

      // Sharp crimson ripping sparks bursting off scar edges
      for (let k = 0; k < 2; k++) {
        const su = (u * 2.5 + c * 0.23 + k * 0.5) % 1;
        const pos = (c % 2 === 0 ? -14 : 14) + k * 8;
        const bx = 80 + cl.offX - pos;
        const by = 80 + cl.offY + pos;
        const dx = (c % 2 === 0 ? -1 : 1) * su * 13;
        const dy = (c % 2 === 0 ? 1 : -1) * su * 13;
        setMax(Math.round(bx + dx), Math.round(by + dy), su < 0.35 ? 9 : su < 0.68 ? 8 : 7);
        setMax(Math.round(bx + dx * 0.8), Math.round(by + dy * 0.8), 7);
      }
    }

    // Crisp 1px abyssal obsidian-plum outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      data[i] = PAL[out[i]];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return shadowclaw_hi;
},
function(){
const curseseal_hi = (() => {
  // 呪印の輪　12fps・48コマ
  const S = 160;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const PAL = new Uint32Array([
    0,
    hex("#140818"), // 1 outline deep plum-black
    hex("#36124c"), // 2 dark cursed purple
    hex("#611f82"), // 3 sinister royal violet
    hex("#8a2ea8"), // 4 vivid purple crest
    hex("#9c1834"), // 5 dark crimson rim
    hex("#de2440"), // 6 blood-red curse pulse
    hex("#ff6e7e"), // 7 glowing red apex core
    hex("#ffe0e5"), // 8 eerie pale flash
  ]);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 80, cy = 80;

  function discMax(x, y, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    const x0 = Math.max(5, Math.floor(x - ri));
    const x1 = Math.min(S - 6, Math.ceil(x + ri));
    const y0 = Math.max(5, Math.floor(y - ri));
    const y1 = Math.min(S - 6, Math.ceil(y + ri));
    for (let py = y0; py <= y1; py++) {
      const dy = py - y;
      for (let px = x0; px <= x1; px++) {
        const dx = px - x;
        if (dx * dx + dy * dy <= r2) {
          const idx = py * S + px;
          if (grid[idx] === 0 || c > grid[idx]) grid[idx] = c;
        }
      }
    }
  }

  function segMax(x0, y0, x1, y1, r, c) {
    const d = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.25));
    for (let i = 0; i <= d; i++) {
      const f = i / d;
      discMax(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, r, c);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    // Jerky stepped rotation for sinister inner seal
    const stepIdx = Math.floor(u * 8);
    const sub = (u * 8) - stepIdx;
    const jerk = stepIdx + Math.min(1, sub * 3.5);
    const rotInner = -(jerk / 8) * TAU;
    const rotOuter = u * TAU * 0.5;

    const p1 = Math.exp(-Math.pow((u < 0.5 ? u : u - 1) / 0.08, 2));
    const p2 = Math.exp(-Math.pow((u - 0.34) / 0.08, 2));
    const pulse = Math.min(1, p1 + p2);
    const squeeze = 1.0 - pulse * 0.09;

    // 1. Outer ominous dark purple & crimson double ring
    const rOut = 61 * (1 - pulse * 0.03);
    const steps = 220;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * TAU;
      discMax(cx + Math.cos(a) * rOut, cy + Math.sin(a) * rOut, 4.8, 2);
    }
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * TAU;
      discMax(cx + Math.cos(a) * rOut, cy + Math.sin(a) * rOut, 2.7, pulse > 0.45 ? 6 : 4);
    }
    // Sharp outer diamond thorns (NO text!)
    for (let i = 0; i < 8; i++) {
      const a = rotOuter + (i / 8) * TAU;
      const tipR = rOut + 8.2;
      const b1 = a - 0.12, b2 = a + 0.12;
      segMax(cx + Math.cos(b1) * (rOut - 2), cy + Math.sin(b1) * (rOut - 2), cx + Math.cos(a) * tipR, cy + Math.sin(a) * tipR, 1.8, 5);
      segMax(cx + Math.cos(b2) * (rOut - 2), cy + Math.sin(b2) * (rOut - 2), cx + Math.cos(a) * tipR, cy + Math.sin(a) * tipR, 1.8, 5);
      discMax(cx + Math.cos(a) * tipR, cy + Math.sin(a) * tipR, 1.5, pulse > 0.4 ? 7 : 6);
    }

    // 2. Inner jerkily rotating jagged star-teeth ring
    const rIn = 42.5 * squeeze;
    const teeth = 12;
    for (let i = 0; i < teeth; i++) {
      const a0 = rotInner + (i / teeth) * TAU;
      const aMid = rotInner + ((i + 0.5) / teeth) * TAU;
      const a1 = rotInner + ((i + 1) / teeth) * TAU;
      const x0 = cx + Math.cos(a0) * rIn, y0 = cy + Math.sin(a0) * rIn;
      const xm = cx + Math.cos(aMid) * (rIn - 14.2), ym = cy + Math.sin(aMid) * (rIn - 14.2);
      const x1 = cx + Math.cos(a1) * rIn, y1 = cy + Math.sin(a1) * rIn;
      segMax(x0, y0, xm, ym, 3.1, 3);
      segMax(xm, ym, x1, y1, 3.1, 3);
      segMax(x0, y0, xm, ym, 1.5, pulse > 0.35 ? 7 : 6);
      segMax(xm, ym, x1, y1, 1.5, pulse > 0.35 ? 7 : 6);
      discMax(xm, ym, 1.8, pulse > 0.48 ? 8 : 7);
    }
    for (let i = 0; i < 180; i++) {
      const a = (i / 180) * TAU;
      discMax(cx + Math.cos(a) * rIn, cy + Math.sin(a) * rIn, 3.0, 5);
      discMax(cx + Math.cos(a) * rIn, cy + Math.sin(a) * rIn, 1.2, pulse > 0.4 ? 7 : 6);
    }

    // 3. Central ominous pulsing crimson seal diamond
    const coreR = 9.6 + pulse * 5.5;
    for (let dy = -Math.ceil(coreR); dy <= Math.ceil(coreR); dy++) {
      for (let dx = -Math.ceil(coreR); dx <= Math.ceil(coreR); dx++) {
        const man = Math.abs(dx) + Math.abs(dy);
        if (man > coreR + 0.8) continue;
        const c = man < coreR * 0.38 ? (pulse > 0.45 ? 8 : 7) : man < coreR * 0.72 ? 6 : 5;
        grid[(cy + dy) * S + (cx + dx)] = c;
      }
    }

    // Crisp 1px deep plum-black outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      data[i] = PAL[out[i]];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return curseseal_hi;
},
function(){
const soulwisp_hi = (() => {
  // 魂の浮遊火　12fps・48コマ
  const S = 160;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const PAL = new Uint32Array([
    0,
    hex("#101a38"), // 1 outline deep midnight indigo
    hex("#1e3d75"), // 2 outline sapphire
    hex("#1d4994"), // 3 cool spirit blue rim
    hex("#367bd1"), // 4 rich eerie blue
    hex("#5cb5f5"), // 5 azure spirit flame
    hex("#9ee0fc"), // 6 pale cyan ghost glow
    hex("#d6f6ff"), // 7 misty white-blue sheen
    hex("#ffffff"), // 8 pure white spirit core
  ]);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function discMax(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    const x0 = Math.max(5, Math.floor(cx - ri));
    const x1 = Math.min(S - 6, Math.ceil(cx + ri));
    const y0 = Math.max(5, Math.floor(cy - ri));
    const y1 = Math.min(S - 6, Math.ceil(cy + ri));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy * dy <= r2) {
          const idx = y * S + x;
          if (grid[idx] === 0 || c > grid[idx]) grid[idx] = c;
        }
      }
    }
  }

  function setMax(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const idx = iy * S + ix;
    if (grid[idx] === 0 || c > grid[idx]) grid[idx] = c;
  }

  function drawWisp(orbAngle, phase, idx, bright) {
    const cx = 80, cy = 82;
    const rx = 47, ry = 38;
    const hx = cx + Math.cos(orbAngle) * rx;
    const hy = cy + Math.sin(orbAngle) * ry + Math.sin(phase * 2 + idx * 2.1) * 5.9;

    const tailSegs = 40;
    for (let s = tailSegs; s >= 1; s--) {
      const f = s / tailSegs;
      const a = orbAngle - f * 1.25;
      const sway = Math.sin(f * 8 - phase * 4 + idx * 2) * 5.0 * f;
      const tx = cx + Math.cos(a) * (rx + sway * 0.6);
      const ty = cy + Math.sin(a) * (ry + sway) - f * 10.2;
      const tr = (1 - f * 0.85) * (10.5 + bright * 2.0);
      if (tr < 1.1) continue;
      discMax(tx, ty, tr, f > 0.65 ? 3 : 4);
      discMax(tx, ty - 0.7, tr * 0.72, f > 0.5 ? 5 : 6);
      if (f < 0.44 && bright > 0.35) discMax(tx, ty - 1.1, tr * 0.46, 7);
    }

    const hr = 12.8 + bright * 2.7;
    // Flickering upper flame crown rising off spirit orb (no face!)
    for (let k = 1; k <= 12; k++) {
      const f = k / 12;
      const sway = Math.sin(f * 5 - phase * 4 + idx) * 3.2;
      discMax(hx + sway, hy - hr * 0.5 - k * 1.5, (1 - f * 0.72) * 7.2, f > 0.6 ? 6 : 5);
      if (f < 0.65) discMax(hx + sway, hy - hr * 0.5 - k * 1.4, (1 - f * 0.75) * 4.2, 7);
    }
    discMax(hx, hy, hr, 3);
    discMax(hx, hy - 0.7, hr * 0.84, 5);
    discMax(hx, hy - 1.4, hr * 0.68, bright > 0.5 ? 7 : 6);
    discMax(hx, hy - 1.6, hr * 0.46, bright > 0.3 ? 8 : 7);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const wisps = [0, 1, 2].map(i => {
      const ang = phase + (i / 3) * TAU - 0.55;
      const bright = Math.pow(Math.sin(phase - (i / 3) * TAU) * 0.5 + 0.5, 1.4);
      return { ang, z: Math.sin(ang), idx: i, bright };
    });
    wisps.sort((a, b) => a.z - b.z);
    for (const w of wisps) drawWisp(w.ang, phase, w.idx, w.bright);

    // Floating ectoplasm spark motes
    for (let i = 0; i < 10; i++) {
      const a = phase + (i / 10) * TAU + 0.4;
      const r = 36 + Math.sin(phase * 2 + i) * 8.0;
      const sx = Math.round(80 + Math.cos(a) * r);
      const sy = Math.round(82 + Math.sin(a) * r * 0.8);
      setMax(sx, sy, i % 2 === 0 ? 8 : 6);
      if (i % 3 === 0) { setMax(sx - 1, sy, 6); setMax(sx + 1, sy, 6); }
    }

    // Selective 1px deep midnight-indigo outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        const m = Math.max(grid[idx - 1], grid[idx + 1], grid[idx - S], grid[idx + S]);
        if (m === 0) continue;
        out[idx] = m >= 7 ? 2 : 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      data[i] = PAL[out[i]];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return soulwisp_hi;
},
function(){
const bloodsplash_hi = (() => {
  // 紅の飛沫　12fps・36コマ
  const S = 160;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const PAL = new Uint32Array([
    0,
    hex("#28080e"), // 1 outline deep wine-black
    hex("#540c18"), // 2 outline ruby
    hex("#6e0e1c"), // 3 dark ruby shadow
    hex("#a81424"), // 4 deep crimson liquid
    hex("#d62230"), // 5 rich crimson mid
    hex("#f24952"), // 6 vivid scarlet highlight
    hex("#ff8e94"), // 7 glossy rose sheen
    hex("#ffe3e8"), // 8 crisp specular droplet glint
    hex("#ffffff"), // 9 bright wet dot
  ]);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function discMax(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    const x0 = Math.max(6, Math.floor(cx - ri));
    const x1 = Math.min(S - 7, Math.ceil(cx + ri));
    const y0 = Math.max(6, Math.floor(cy - ri));
    const y1 = Math.min(S - 7, Math.ceil(cy + ri));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy * dy <= r2) {
          const idx = y * S + x;
          if (grid[idx] === 0 || c > grid[idx]) grid[idx] = c;
        }
      }
    }
  }

  function setMax(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 6 || ix >= S - 6 || iy < 6 || iy >= S - 6) return;
    const idx = iy * S + ix;
    if (grid[idx] === 0 || c > grid[idx]) grid[idx] = c;
  }

  function drawDrop(x, y, ang, r, stretch) {
    const cs = Math.cos(ang), sn = Math.sin(ang);
    const tail = r * stretch;
    const steps = Math.max(6, Math.ceil(tail * 1.4));
    for (let s = 0; s <= steps; s++) {
      const f = s / steps;
      const px0 = x - cs * (tail * (1 - f));
      const py0 = y - sn * (tail * (1 - f));
      const rr = r * (0.26 + 0.74 * f);
      discMax(px0, py0, rr, 3);
      discMax(px0, py0 - 0.5, rr * 0.80, 4);
      if (f > 0.35) discMax(px0 - 0.5, py0 - 1.0, rr * 0.60, 5);
      if (f > 0.58) discMax(px0 - 0.7, py0 - 1.4, rr * 0.40, 6);
    }
    if (r >= 4.0) {
      discMax(x - r * 0.28, y - r * 0.34, r * 0.22, 8);
      setMax(Math.round(x - r * 0.30), Math.round(y - r * 0.36), 9);
      setMax(Math.round(x - r * 0.08), Math.round(y - r * 0.46), 7);
    }
  }

  const drops = [
    { a: -0.68, maxD: 110, r: 9.8, st: 2.5, ph: 0.48 },
    { a: -0.98, maxD: 100, r: 8.4, st: 2.2, ph: 0.36 },
    { a: -0.36, maxD: 105, r: 8.2, st: 2.3, ph: 0.58 },
    { a: -1.24, maxD: 80, r: 6.6, st: 2.0, ph: 0.26 },
    { a: -0.10, maxD: 82, r: 6.4, st: 1.9, ph: 0.42 },
    { a: -0.82, maxD: 122, r: 7.4, st: 2.6, ph: 0.66 },
    { a: -0.52, maxD: 78, r: 6.0, st: 1.8, ph: 0.16 },
    { a: -1.10, maxD: 68, r: 5.2, st: 1.7, ph: 0.74 },
    { a: -0.24, maxD: 64, r: 5.0, st: 1.7, ph: 0.84 },
    { a: -0.74, maxD: 96, r: 6.6, st: 2.2, ph: 0.08 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    const ox = 34, oy = 123;
    const basePulse = Math.sin(u * TAU) * 0.5 + 0.5;
    drawDrop(ox + 7, oy - 5, -0.74, 8.6 + basePulse * 2.0, 1.5);

    for (let i = 0; i < drops.length; i++) {
      const dr = drops[i];
      const dp = (u + dr.ph) % 1;
      const dist = 11 + Math.pow(dp, 0.74) * dr.maxD;
      const grav = dp * dp * 17;
      const px0 = ox + Math.cos(dr.a) * dist;
      const py0 = oy + Math.sin(dr.a) * dist + grav;
      if (px0 < 16 || px0 > 140 || py0 < 16 || py0 > 140) continue;
      const sz = dr.r * (dp > 0.72 ? 1 - (dp - 0.72) * 2.0 : 0.82 + 0.22 * Math.sin(dp * Math.PI));
      if (sz < 1.6) continue;
      drawDrop(px0, py0, Math.atan2(Math.sin(dr.a) + dp * 0.4, Math.cos(dr.a)), sz, dr.st);

      if (dp > 0.18 && dp < 0.85) {
        const bx = ox + Math.cos(dr.a) * (dist * 0.60);
        const by = oy + Math.sin(dr.a) * (dist * 0.60) + grav * 0.4;
        discMax(bx, by, Math.max(1.3, sz * 0.34), 4);
        discMax(bx - 0.4, by - 0.4, Math.max(0.7, sz * 0.20), 6);
        setMax(Math.round(bx - 0.5), Math.round(by - 0.7), 7);
      }
    }

    // Selective 1px deep wine-black outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        const m = Math.max(grid[idx - 1], grid[idx + 1], grid[idx - S], grid[idx + S]);
        if (m === 0) continue;
        out[idx] = m >= 7 ? 2 : 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      data[i] = PAL[out[i]];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bloodsplash_hi;
},
function(){
const sonicwave_hi = (() => {
  // 音波の輪　12fps・36コマ
  const S = 160;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const PAL = new Uint32Array([
    0,
    hex("#101e44"), // 1 outline deep navy
    hex("#21498a"), // 2 outline cobalt
    hex("#1c4a9e"), // 3 cool cobalt outer rim
    hex("#3888e0"), // 4 rich acoustic blue
    hex("#66bfff"), // 5 crisp acoustic cyan
    hex("#b5ebff"), // 6 bright pale-blue wave
    hex("#ffffff"), // 7 pure white crest highlight
  ]);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function discMax(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    const x0 = Math.max(5, Math.floor(cx - ri));
    const x1 = Math.min(S - 6, Math.ceil(cx + ri));
    const y0 = Math.max(5, Math.floor(cy - ri));
    const y1 = Math.min(S - 6, Math.ceil(cy + ri));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy * dy <= r2) {
          const idx = y * S + x;
          if (grid[idx] === 0 || c > grid[idx]) grid[idx] = c;
        }
      }
    }
  }

  function setMax(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const idx = iy * S + ix;
    if (grid[idx] === 0 || c > grid[idx]) grid[idx] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    const originX = 25, cy = 80;

    for (let i = 0; i < 3; i++) {
      const ru = (u + i / 3) % 1;
      const r = 23 + ru * 89;
      const span = 1.05 - ru * 0.14;
      const fade = ru > 0.72 ? (1 - ru) / 0.28 : 1.0;
      const thick = (6.4 - ru * 3.2) * (0.65 + 0.35 * fade) + 0.9;
      const steps = Math.ceil(r * 2.4);

      for (let s = 0; s <= steps; s++) {
        const p = s / steps;
        const a = -span + p * (span * 2);
        const env = Math.sin(p * Math.PI);
        if (ru > 0.78 && (s % 4 === 0)) continue;
        const wx = originX + Math.cos(a) * r;
        const wy = cy + Math.sin(a) * r * 0.88;
        if (wx > 144 || wy < 14 || wy > 145) continue;
        const th = thick * (0.42 + 0.68 * env);
        if (th < 0.9) continue;

        discMax(wx, wy, th, 3);
        discMax(wx + 0.8, wy, th * 0.76, ru < 0.65 ? 5 : 4);
        if (th > 1.8) discMax(wx + 1.4, wy, th * 0.50, ru < 0.55 ? 6 : 5);
        if (ru < 0.48 && env > 0.32) discMax(wx + 2.0, wy, Math.max(0.7, th * 0.26), 7);
      }
    }

    // Acoustic pulse glint sparks between arcs (no source object)
    for (let i = 0; i < 8; i++) {
      const pu = (u * 2 + i / 8) % 1;
      const a = ((i % 4) - 1.5) * 0.48;
      const r = 30 + pu * 77;
      const sx = Math.round(originX + Math.cos(a) * r);
      const sy = Math.round(cy + Math.sin(a) * r * 0.85);
      if (sx < 146) {
        setMax(sx, sy, pu < 0.45 ? 7 : 6);
        setMax(sx + 1, sy, 5);
      }
    }

    // Selective 1px deep navy outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        const m = Math.max(grid[idx - 1], grid[idx + 1], grid[idx - S], grid[idx + S]);
        if (m === 0) continue;
        out[idx] = m >= 6 ? 2 : 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      data[i] = PAL[out[i]];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sonicwave_hi;
},
function(){
const gravityring_hi = (() => {
  // 重力波紋　12fps・48コマ
  const S = 160;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const PAL = new Uint32Array([
    0,
    hex("#100a20"), // 1 outline deep void
    hex("#26144d"), // 2 outline abyss indigo
    hex("#24144a"), // 3 abyss indigo shadow
    hex("#442485"), // 4 deep gravity violet
    hex("#7638bc"), // 5 vivid dark purple
    hex("#b062e8"), // 6 bright rim violet-magenta
    hex("#e8bcff"), // 7 sharp pressure glint
    hex("#ffffff"), // 8 peak pressure spark
  ]);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function discMax(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    const x0 = Math.max(5, Math.floor(cx - ri));
    const x1 = Math.min(S - 6, Math.ceil(cx + ri));
    const y0 = Math.max(5, Math.floor(cy - ri));
    const y1 = Math.min(S - 6, Math.ceil(cy + ri));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy * dy <= r2) {
          const idx = y * S + x;
          if (grid[idx] === 0 || c > grid[idx]) grid[idx] = c;
        }
      }
    }
  }

  function setMax(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const idx = iy * S + ix;
    if (grid[idx] === 0 || c > grid[idx]) grid[idx] = c;
  }

  function drawWarpedRing(cy, rx, ry, warpAmt, thick, breakAmt, rimBright) {
    const steps = 190;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * TAU;
      if (breakAmt > 0.2 && Math.sin(a * 8 + cy * 0.088) < -1 + breakAmt * 1.1) continue;
      const warp = Math.sin(a * 3 + cy * 0.062) * warpAmt;
      const ex = 80 + Math.cos(a) * (rx + warp);
      const ey = cy + Math.sin(a) * (ry + warp * 0.32);
      const back = Math.sin(a) < 0;
      const th = thick * (back ? 0.72 : 1.0);
      discMax(ex, ey, th, 3);
    }
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * TAU;
      if (breakAmt > 0.2 && Math.sin(a * 8 + cy * 0.088) < -1 + breakAmt * 1.1) continue;
      const warp = Math.sin(a * 3 + cy * 0.062) * warpAmt;
      const ex = 80 + Math.cos(a) * (rx + warp);
      const ey = cy + Math.sin(a) * (ry + warp * 0.32);
      const back = Math.sin(a) < 0;
      const th = thick * (back ? 0.72 : 1.0);
      discMax(ex, ey, th * 0.68, back ? 4 : 5);
      if (!back && rimBright > 0.2) {
        discMax(ex, ey - 0.9, Math.max(0.7, th * 0.34), rimBright > 0.55 ? 7 : 6);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    // 1. Crisp vertical downward gravity pull streaks
    for (let i = 0; i < 8; i++) {
      const su = (u * 2 + i * 0.125) % 1;
      const sx = Math.round(31 + i * 14);
      const sy0 = Math.round(25 + su * 82);
      const len = 14 + (i & 1) * 7;
      for (let k = 0; k < len; k++) {
        const c = k >= len - 2 ? 8 : k > len - 6 ? 7 : 5;
        setMax(sx, sy0 + k, c);
        if (k > len - 5) setMax(sx + 1, sy0 + k, 5);
      }
    }

    // 2. Three clearly separated warped elliptical gravity rings pressing downward
    for (let i = 0; i < 3; i++) {
      const ru = (u + i / 3) % 1;
      const sink = Math.pow(ru, 1.35);
      const cy = 34 + sink * 78;
      const rx = 57 - sink * 26;
      const ry = 14.2 - sink * 4.6;
      const th = 3.8 - sink * 0.8;
      drawWarpedRing(cy, rx, ry, 3.2, th, 0, 1 - sink * 0.45);
    }

    // 3. Flattening dark impact wave rippling outward at bottom
    const impU = (u * 3) % 1;
    const irx = 30 + impU * 32;
    const iry = 7.3 + impU * 5.9;
    const breakAmt = impU > 0.55 ? (impU - 0.55) / 0.45 : 0;
    drawWarpedRing(128, irx, iry, 1.8, 3.2 * (1 - impU * 0.35), breakAmt, 0.7 * (1 - impU));

    // Selective 1px deep void outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        const m = Math.max(grid[idx - 1], grid[idx + 1], grid[idx - S], grid[idx + S]);
        if (m === 0) continue;
        out[idx] = m >= 7 ? 2 : 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      data[i] = PAL[out[i]];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gravityring_hi;
},
function(){
const timewarp_hi = (() => {
  // 時間停止波　12fps・48コマ
  const S = 160;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const PAL = new Uint32Array([
    0,
    hex("#161a38"), // 1 outline deep navy-bronze
    hex("#3a2810"), // 2 outline dark bronze
    hex("#1d4085"), // 3 deep chrono sapphire
    hex("#3678d1"), // 4 rich chrono blue
    hex("#5ec0f5"), // 5 translucent blue time ripple
    hex("#b0ebff"), // 6 pale cyan ripple edge
    hex("#8a5c18"), // 7 dark clockwork gold
    hex("#cfa028"), // 8 antique gold mid
    hex("#f2c844"), // 9 bright clockwork gold
    hex("#ffeb8f"), // 10 pale golden glint
    hex("#ffffff"), // 11 pure white frozen time motes
  ]);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 80, cy = 80;

  function setPx(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    grid[iy * S + ix] = c;
  }

  function setMax(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const idx = iy * S + ix;
    if (grid[idx] === 0 || c > grid[idx]) grid[idx] = c;
  }

  function discMax(x, y, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    const x0 = Math.max(5, Math.floor(x - ri));
    const x1 = Math.min(S - 6, Math.ceil(x + ri));
    const y0 = Math.max(5, Math.floor(y - ri));
    const y1 = Math.min(S - 6, Math.ceil(y + ri));
    for (let py = y0; py <= y1; py++) {
      const dy = py - y;
      for (let px = x0; px <= x1; px++) {
        const dx = px - x;
        if (dx * dx + dy * dy <= r2) {
          const idx = py * S + px;
          if (grid[idx] === 0 || c > grid[idx]) grid[idx] = c;
        }
      }
    }
  }

  const motes = [
    { r: 50, a0: 0.2, spd: 1 }, { r: 59, a0: 1.1, spd: -1 },
    { r: 43, a0: 2.0, spd: 1 }, { r: 61, a0: 2.9, spd: -1 },
    { r: 48, a0: 3.7, spd: 1 }, { r: 57, a0: 4.5, spd: -1 },
    { r: 41, a0: 5.2, spd: 1 }, { r: 63, a0: 5.9, spd: -1 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    let waveR, rot, motePhase, frozen = false;
    if (u < 0.34) {
      frozen = true;
      waveR = 57;
      rot = 0;
      motePhase = 0;
    } else {
      const k = (u - 0.34) / 0.66;
      waveR = 30 + Math.sin(k * Math.PI * 0.5) * 27;
      rot = k * (TAU / 12) * 2;
      motePhase = k * TAU;
    }

    // 1. Translucent Bayer-dithered blue chrono ripple inside gear ring
    const ir = waveR - 5.6;
    const irCeil = Math.ceil(ir);
    for (let dy = -irCeil; dy <= irCeil; dy++) {
      for (let dx = -irCeil; dx <= irCeil; dx++) {
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d > ir || d < ir - 13) continue;
        const px = cx + dx, py = cy + dy;
        const thr = BAYER[((py & 3) << 2) | (px & 3)] / 16;
        if (d > ir - 4.6) setPx(px, py, d > ir - 2.0 ? 6 : 5);
        else {
          const fade = 1 - (ir - 4.6 - d) / 8.4;
          if (fade > thr) setPx(px, py, d > ir - 9.0 ? 4 : 3);
        }
      }
    }

    // 2. Outer ornate golden clockwork gear-tooth wave ring (NO digits/text!)
    const teeth = 12;
    const steps = 320;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * TAU;
      const toothWave = Math.cos((a - rot) * teeth);
      const isTooth = toothWave > 0.28;
      const rEdge = waveR + (isTooth ? 7.4 : 0);
      const rIn = waveR - 5.5;
      const cosA = Math.cos(a), sinA = Math.sin(a);
      for (let r = rIn; r <= rEdge; r += 1.1) {
        const px0 = Math.round(cx + cosA * r);
        const py0 = Math.round(cy + sinA * r);
        let c;
        if (r > waveR + 4.2) c = frozen ? 10 : 9;
        else if (r > waveR - 1.2) c = toothWave > 0.1 ? 9 : 8;
        else if (r > waveR - 3.6) c = 7;
        else c = 3;
        setMax(px0, py0, c);
      }
    }

    // 3. Inner slim sapphire gear ring counter-rotating subtly
    const rSub = 25.5;
    for (let i = 0; i < 140; i++) {
      const a = (i / 140) * TAU;
      const tw = Math.cos((a + rot * 1.5) * 6) > 0.35 ? 4.2 : 0;
      discMax(cx + Math.cos(a) * (rSub + tw * 0.5), cy + Math.sin(a) * (rSub + tw * 0.5), 2.2, tw > 0 ? 5 : 3);
      setMax(Math.round(cx + Math.cos(a) * rSub), Math.round(cy + Math.sin(a) * rSub), 10);
    }

    // Two sleek geometric clock-hand needles (no numbers!)
    const handA1 = -Math.PI * 0.35 + (frozen ? 0 : rot * 3);
    const handA2 = Math.PI * 0.85 + (frozen ? 0 : rot * 0.5);
    for (let s = 0; s <= 24; s++) {
      discMax(cx + Math.cos(handA1) * s * 0.9, cy + Math.sin(handA1) * s * 0.9, s < 8 ? 1.4 : 0.9, s < 8 ? 11 : 10);
      if (s <= 17) discMax(cx + Math.cos(handA2) * s * 0.88, cy + Math.sin(handA2) * s * 0.88, 1.1, 9);
    }
    discMax(cx, cy, 4.4, 7);
    discMax(cx, cy, 2.8, 10);
    discMax(cx, cy, 1.5, 11);

    // 4. White light motes that literally freeze dead during time-stop hold!
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      const a = m.a0 + motePhase * 0.35 * m.spd;
      const mx = Math.round(cx + Math.cos(a) * m.r);
      const my = Math.round(cy + Math.sin(a) * m.r);
      setMax(mx, my, 11);
      if (frozen || i % 2 === 0) {
        for (let k = 1; k <= 3; k++) {
          const c = k === 1 ? 11 : 10;
          setMax(mx - k, my, c); setMax(mx + k, my, c);
          setMax(mx, my - k, c); setMax(mx, my + k, c);
        }
      }
    }

    // Selective 1px deep navy-bronze outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        const m = Math.max(grid[idx - 1], grid[idx + 1], grid[idx - S], grid[idx + S]);
        if (m === 0) continue;
        out[idx] = m >= 7 ? 2 : 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      data[i] = PAL[out[i]];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return timewarp_hi;
},
function(){
const beamcharge_hi = (() => {
  // 光線収束　12fps・48コマ
  const S = 160;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const PAL = new Uint32Array([
    0,
    hex("#101a3e"), // 1 outline deep indigo
    hex("#1e3d82"), // 2 outline cobalt
    hex("#1b3f94"), // 3 dark cobalt aura
    hex("#367de0"), // 4 electric sapphire
    hex("#6bc4ff"), // 5 bright sky cyan
    hex("#bdeeff"), // 6 pale ice glow
    hex("#e6faff"), // 7 blinding blue-white
    hex("#ffffff"), // 8 pure white charge core
  ]);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function discMax(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    const x0 = Math.max(5, Math.floor(cx - ri));
    const x1 = Math.min(S - 6, Math.ceil(cx + ri));
    const y0 = Math.max(5, Math.floor(cy - ri));
    const y1 = Math.min(S - 6, Math.ceil(cy + ri));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy * dy <= r2) {
          const idx = y * S + x;
          if (grid[idx] === 0 || c > grid[idx]) grid[idx] = c;
        }
      }
    }
  }

  function setMax(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const idx = iy * S + ix;
    if (grid[idx] === 0 || c > grid[idx]) grid[idx] = c;
  }

  const motes = [];
  for (let i = 0; i < 16; i++) {
    motes.push({
      a: (i / 16) * TAU + 0.15,
      ph: (i * 0.23) % 1,
      speed: 1.0 + (i % 3) * 0.15,
    });
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const p = (u + 0.56) % 1;
    grid.fill(0);

    let charge, flash = 0, jitter = 0;
    if (p < 0.76) {
      charge = p / 0.76;
      jitter = charge * 3.1;
    } else {
      const k = (p - 0.76) / 0.24;
      charge = 1.0 - k * 0.48;
      flash = Math.sin(k * Math.PI);
    }

    const cx = 80 + Math.sin(t * 2.7) * jitter;
    const cy = 80 + Math.cos(t * 3.3) * jitter;

    // 1. Thin radial light streaks converging rapidly inward
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      const mu = (u * 2.2 * m.speed + m.ph) % 1;
      const rOuter = 66 - mu * 47;
      const len = 12.5 + (1 - mu) * 12.5;
      const rInner = Math.max(12.5, rOuter - len);
      if (rOuter <= 15) continue;

      const cosA = Math.cos(m.a), sinA = Math.sin(m.a);
      const steps = Math.ceil((rOuter - rInner) * 1.1);
      for (let s = 0; s <= steps; s++) {
        const f = s / Math.max(1, steps);
        const r = rOuter + (rInner - rOuter) * f;
        const px0 = 80 + cosA * r;
        const py0 = 80 + sinA * r;
        discMax(px0, py0, f > 0.65 ? 1.4 : 0.9, f > 0.72 ? 8 : f > 0.42 ? 6 : 4);
      }
      discMax(80 + cosA * rInner, 80 + sinA * rInner, 2.5, mu > 0.55 ? 8 : 7);
    }

    // 2. Contracting pulsing cyan aura ring
    const ringR = 52.5 - ((u * 2) % 1) * 28.5;
    for (let i = 0; i < 150; i++) {
      const a = (i / 150) * TAU;
      if (i % 3 === 0 && ringR > 36) continue;
      discMax(80 + Math.cos(a) * ringR, 80 + Math.sin(a) * ringR, 1.4, ringR < 34 ? 7 : 5);
    }

    // 3. Central vibrating white charge sphere swelling with power
    const coreR = 17 + charge * 13 + flash * 8.6;
    discMax(cx, cy, coreR + 6.4, 3);
    discMax(cx, cy, coreR + 3.6, 4);
    discMax(cx, cy, coreR + 0.9, 5);
    discMax(cx, cy, coreR * 0.85, 6);
    discMax(cx, cy, coreR * 0.72, 7);
    discMax(cx, cy, coreR * 0.56, 8);

    // 4. Intense star flash flare during peak discharge release
    if (flash > 0.15) {
      const fl = Math.min(68, Math.round(coreR + 11 + flash * 18));
      for (let k = -fl; k <= fl; k++) {
        const ak = Math.abs(k);
        const col = ak < fl * 0.60 ? 8 : ak < fl * 0.82 ? 6 : 5;
        setMax(Math.round(cx + k), Math.round(cy), col);
        setMax(Math.round(cx), Math.round(cy + k), col);
        if (ak < fl * 0.35) {
          setMax(Math.round(cx + k), Math.round(cy + 1), 7);
          setMax(Math.round(cx + 1), Math.round(cy + k), 7);
        }
      }
    }

    // Selective 1px deep indigo outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        const m = Math.max(grid[idx - 1], grid[idx + 1], grid[idx - S], grid[idx + S]);
        if (m === 0) continue;
        out[idx] = m >= 7 ? 2 : 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      data[i] = PAL[out[i]];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return beamcharge_hi;
}
]);
