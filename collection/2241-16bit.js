window.pixelBatch("2241-16bit",[
function(){
const starfall_16bit = (() => {
  // 星屑の雨　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [22, 30, 62],      // 1: deep midnight-indigo outline
    [186, 120, 22],    // 2: deep amber star shade
    [248, 198, 48],    // 3: radiant gold star
    [255, 240, 146],   // 4: pale gold twinkle
    [46, 134, 212],    // 5: rich azure star shade
    [114, 214, 255],   // 6: bright aqua star
    [255, 255, 255],   // 7: pure white core & glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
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
        if (d < outerR * 0.36 && twinkle > 0.35) c = 7;
        else if (isGold) c = dy < 0 ? (twinkle > 0.65 ? 7 : 4) : (dy > outerR * 0.25 ? 2 : 3);
        else c = dy < 0 ? (twinkle > 0.65 ? 7 : 6) : 5;
        setPx(cx + dx, cy + dy, c);
      }
    }
    if (twinkle > 0.7) {
      const g = Math.ceil(outerR + 1);
      setPx(cx - g, cy, 7); setPx(cx + g, cy, 7);
      setPx(cx, cy - g, 7); setPx(cx, cy + g, 7);
    }
  }

  // 8 shooting stars streaming upper-right -> lower-left along staggered tracks
  const stars = [
    { x0: 46, y0: 10, dist: 38, r: 4.8, gold: true,  ph: 0.00 },
    { x0: 58, y0: 18, dist: 40, r: 3.6, gold: false, ph: 0.14 },
    { x0: 34, y0: 8,  dist: 30, r: 4.1, gold: false, ph: 0.29 },
    { x0: 54, y0: 30, dist: 36, r: 4.6, gold: true,  ph: 0.43 },
    { x0: 40, y0: 20, dist: 34, r: 3.5, gold: true,  ph: 0.56 },
    { x0: 60, y0: 12, dist: 48, r: 5.0, gold: false, ph: 0.69 },
    { x0: 48, y0: 38, dist: 28, r: 3.7, gold: false, ph: 0.81 },
    { x0: 38, y0: 14, dist: 40, r: 4.2, gold: true,  ph: 0.92 },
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
      if (sx < 8 || sx > 62 || sy < 7 || sy > 62) continue;

      // Glowing tapered comet tail trailing upper-right!
      const tailLen = 11 + st.r * 1.4;
      for (let k = 1; k <= tailLen; k++) {
        const f = k / tailLen;
        const tx = sx + k * 0.72;
        const ty = sy - k * 0.72;
        if (tx > 64 || ty < 5) continue;
        const c = st.gold
          ? (f < 0.35 ? 7 : f < 0.68 ? 4 : 3)
          : (f < 0.35 ? 7 : f < 0.68 ? 6 : 5);
        setPx(tx, ty, c);
        if (f < 0.45) {
          setPx(tx + 0.5, ty + 0.5, st.gold ? 4 : 6);
        }
      }

      const twinkle = Math.sin(u * TAU * 3 + i * 1.35) * 0.5 + 0.5;
      drawStar5(sx, sy, st.r * (0.85 + 0.18 * twinkle), su * 1.2 + i, st.gold, twinkle);
    }

    // Crisp 1px deep midnight-indigo outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return starfall_16bit;
},
function(){
const moonblade_16bit = (() => {
  // 月光の刃　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [28, 22, 58],      // 1: deep midnight-violet outline
    [58, 52, 128],     // 2: cool twilight shadow
    [108, 114, 206],   // 3: silver-blue crescent mid
    [172, 160, 238],   // 4: soft mystical lavender
    [214, 228, 255],   // 5: pale moon-silver gleam
    [255, 255, 255],   // 6: pure white glossy blade sheen
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function starDust(x, y, sz) {
    const ix = Math.round(x), iy = Math.round(y);
    setPx(ix, iy, sz >= 2 ? 6 : 4);
    if (sz >= 1) {
      setPx(ix - 1, iy, 4); setPx(ix + 1, iy, 4);
      setPx(ix, iy - 1, 4); setPx(ix, iy + 1, 4);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    // Subtle graceful floating sway of the moon-blade crescent
    const cx = 31 + Math.sin(phase) * 2.2;
    const cy = 35 + Math.cos(phase * 2) * 1.1;
    // Glossy white highlight glides smoothly from top horn -> bottom horn
    const sheenY = -24 + u * 48;

    // 1. Trailing mystical lavender crescent wake & tiny star dust behind blade
    for (let i = 0; i < 9; i++) {
      const su = (u + i * 0.111) % 1;
      const sy = cy - 20 + i * 5.0 + Math.sin(phase + i) * 1.8;
      const sx = cx + 10 - su * 24 - Math.abs(sy - cy) * 0.42;
      if (sx < 6 || sy < 7 || sy > 62) continue;
      if (i % 2 === 0) starDust(sx, sy, su < 0.4 ? 1 : 0);
      else setPx(sx, sy, su < 0.35 ? 6 : 4);
    }

    // 2. Graceful right-facing slender crescent moon light blade
    const rOut = 26.2;
    const rIn = 23.4;
    const inOffX = -8.6;
    for (let y = 7; y <= 63; y++) {
      for (let x = 14; x <= 64; x++) {
        const dx = x - cx;
        const dy = y - cy;
        const dO = Math.hypot(dx, dy);
        if (dO > rOut) continue;
        const dI = Math.hypot(dx - inOffX, dy * 1.03);
        if (dI < rIn) continue;
        if (dx < -4) continue;

        const edge = rOut - dO;
        const along = Math.abs(dy - sheenY);
        const belly = Math.min(1, edge / 9.5);
        let c;
        if (along < 4.2 && edge < 6.0) c = 6;
        else if (along < 7.5 && edge < 7.2) c = 5;
        else if (edge < 2.1) c = 5;
        else if (belly < 0.48) c = 3;
        else if (dx < 8 && ((x + y) & 1) === 0) c = 4;
        else c = dx < 10 ? 2 : 3;

        if (dy < -18 || dy > 18) c = edge < 2.2 ? 6 : 4;
        setPx(x, y, c);
      }
    }

    // Razor tip stars at upper & lower crescent horns
    const hornGlow = Math.sin(phase * 2) * 0.5 + 0.5;
    starDust(cx + 11, cy - 24, hornGlow > 0.5 ? 2 : 1);
    starDust(cx + 11, cy + 24, hornGlow < 0.5 ? 2 : 1);

    // Crisp 1px deep midnight-violet outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return moonblade_16bit;
},
function(){
const shadowclaw_16bit = (() => {
  // 闇の爪痕　12fps・36コマ
  const S = 70;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [16, 8, 22],       // 1: abyssal obsidian-plum outline
    [40, 16, 56],      // 2: dark shadow purple fill
    [82, 30, 112],     // 3: sinister royal violet ridge
    [146, 22, 42],     // 4: deep crimson gash rim
    [224, 42, 62],     // 5: bright blood-crimson spark
    [255, 134, 140],   // 6: sharp hot rose spark tip
    [68, 48, 86],      // 7: drifting dark violet smoke puff
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    if (c > grid[iy * S + ix] || grid[iy * S + ix] === 0) grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r * r) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  // Four razor-sharp curved claw marks tapering fiercely to fine needle points!
  const claws = [
    { offX: -10, offY: -10, w: 2.3, bow: 3.4, len: 0.90, lag: 0.00 },
    { offX: -3,  offY: -3,  w: 2.8, bow: 4.0, len: 1.00, lag: 0.04 },
    { offX: 4,   offY: 4,   w: 2.8, bow: 3.8, len: 0.98, lag: 0.08 },
    { offX: 11,  offY: 11,  w: 2.2, bow: 3.2, len: 0.85, lag: 0.12 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const p = (u + 0.20) % 1;
    grid.fill(0);

    // Subtle dark shadow smoke wisps lifting gently from claw scars
    for (let i = 0; i < 4; i++) {
      const su = (u + i * 0.25) % 1;
      const sx = 24 + i * 6 + Math.sin(su * Math.PI * 2 + i) * 1.5;
      const sy = 40 - i * 3 - su * 9;
      const r = Math.sin(su * Math.PI) * 2.5;
      if (r < 0.8 || sy < 9) continue;
      disc(sx, sy, r, 7);
    }

    // Four sleek sharp claw slashes staying within occ ~85%!
    for (let c = 0; c < claws.length; c++) {
      const cl = claws[c];
      const lp = Math.max(0, Math.min(1, p - cl.lag));
      const pulse = Math.sin(lp * Math.PI * 2) * 0.5 + 0.5;
      const reach = 0.72 + pulse * 0.28;
      const fade = 0.52 + pulse * 0.48;

      const steps = 80;
      for (let i = 0; i <= steps; i++) {
        const s = i / steps;
        if (Math.abs(s - 0.5) * 2 > reach) continue;
        const tVal = s * 2 - 1;
        const span = tVal * 19.0 * cl.len;
        const bow = (1 - tVal * tVal) * cl.bow;
        const x = 35 + cl.offX - span + bow * 0.5;
        const y = 35 + cl.offY + span + bow * 0.5;
        const loc = 1 - Math.abs(tVal) / Math.max(0.15, reach);
        // Razor taper at both ends!
        const w = cl.w * Math.pow(Math.max(0, Math.min(1, loc)), 0.75) * (0.65 + 0.35 * fade);
        if (w < 0.35) continue;

        disc(x, y, w, 2);
        if (w > 0.9) disc(x - 0.35, y - 0.35, w * 0.62, 3);
        const edgeSide = (c < 2 ? -1 : 1) * w * 0.68;
        if (loc > 0.12 && fade > 0.35) {
          setPx(x + edgeSide * 0.7, y + edgeSide * 0.7, fade > 0.68 ? 5 : 4);
        }
        if (w > 1.6) setPx(x, y, 1);
      }

      // Sharp crimson ripping sparks bursting along edges
      const su = (u * 2.5 + c * 0.23) % 1;
      const pos = (c % 2 === 0 ? -6 : 6);
      const bx = 35 + cl.offX - pos;
      const by = 35 + cl.offY + pos;
      const dx = (c % 2 === 0 ? -1 : 1) * su * 5.5;
      const dy = (c % 2 === 0 ? 1 : -1) * su * 5.5;
      setPx(bx + dx, by + dy, su < 0.45 ? 6 : 5);
    }

    // Crisp 1px abyssal obsidian-plum outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return shadowclaw_16bit;
},
function(){
const curseseal_16bit = (() => {
  // 呪印の輪　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [20, 8, 24],       // 1: deep plum-black outline
    [54, 18, 76],      // 2: dark cursed purple
    [104, 34, 138],    // 3: sinister royal violet
    [154, 24, 52],     // 4: dark crimson rim
    [224, 38, 64],     // 5: blood-red curse pulse
    [255, 114, 128],   // 6: glowing red apex core
    [255, 224, 228],   // 7: eerie pale flash
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;
  const cx = 35;
  const cy = 35;

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function disc(x, y, r, c) {
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r * r) setPx(x + dx, y + dy, c);
      }
    }
  }

  function seg(x0, y0, x1, y1, r, c) {
    const d = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    for (let i = 0; i <= d; i++) {
      const f = i / d;
      disc(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, r, c);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    // Jerky stepped rotation for sinister inner cursed pattern!
    const stepIdx = Math.floor(u * 8);
    const sub = (u * 8) - stepIdx;
    const jerk = stepIdx + Math.min(1, sub * 3.5) * (sub < 0.28 ? 1 : 1);
    const rotInner = -(jerk / 8) * TAU;
    const rotOuter = u * TAU * 0.5;

    // Two sharp crimson tightening pulses per cycle!
    const p1 = Math.exp(-Math.pow((u < 0.5 ? u : u - 1) / 0.08, 2));
    const p2 = Math.exp(-Math.pow((u - 0.34) / 0.08, 2));
    const pulse = Math.min(1, p1 + p2);
    const squeeze = 1.0 - pulse * 0.09;

    // 1. Outer ominous dark purple & crimson double ring with outward sharp spikes
    const rOut = 26.8 * (1 - pulse * 0.03);
    const steps = 160;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * TAU;
      disc(cx + Math.cos(a) * rOut, cy + Math.sin(a) * rOut, 2.1, 2);
      disc(cx + Math.cos(a) * rOut, cy + Math.sin(a) * rOut, 1.15, pulse > 0.45 ? 5 : 3);
    }
    // Sharp outer diamond thorns (NO text!)
    for (let i = 0; i < 8; i++) {
      const a = rotOuter + (i / 8) * TAU;
      const tipR = rOut + 3.6;
      const b1 = a - 0.12, b2 = a + 0.12;
      seg(cx + Math.cos(b1) * (rOut - 1), cy + Math.sin(b1) * (rOut - 1), cx + Math.cos(a) * tipR, cy + Math.sin(a) * tipR, 0.8, 4);
      seg(cx + Math.cos(b2) * (rOut - 1), cy + Math.sin(b2) * (rOut - 1), cx + Math.cos(a) * tipR, cy + Math.sin(a) * tipR, 0.8, 4);
      setPx(cx + Math.cos(a) * tipR, cy + Math.sin(a) * tipR, pulse > 0.4 ? 6 : 5);
    }

    // 2. Inner jerkily rotating jagged angular seal ring with inward-pointing teeth!
    const rIn = 18.6 * squeeze;
    const teeth = 12;
    for (let i = 0; i < teeth; i++) {
      const a0 = rotInner + (i / teeth) * TAU;
      const aMid = rotInner + ((i + 0.5) / teeth) * TAU;
      const a1 = rotInner + ((i + 1) / teeth) * TAU;
      const x0 = cx + Math.cos(a0) * rIn;
      const y0 = cy + Math.sin(a0) * rIn;
      const xm = cx + Math.cos(aMid) * (rIn - 6.2);
      const ym = cy + Math.sin(aMid) * (rIn - 6.2);
      const x1 = cx + Math.cos(a1) * rIn;
      const y1 = cy + Math.sin(a1) * rIn;
      seg(x0, y0, xm, ym, 1.35, 3);
      seg(xm, ym, x1, y1, 1.35, 3);
      seg(x0, y0, xm, ym, 0.65, pulse > 0.35 ? 6 : 5);
      seg(xm, ym, x1, y1, 0.65, pulse > 0.35 ? 6 : 5);
      setPx(xm, ym, pulse > 0.5 ? 7 : 6);
    }
    // Inner connecting ring
    for (let i = 0; i < 120; i++) {
      const a = (i / 120) * TAU;
      disc(cx + Math.cos(a) * rIn, cy + Math.sin(a) * rIn, 1.3, 4);
      setPx(cx + Math.cos(a) * rIn, cy + Math.sin(a) * rIn, pulse > 0.4 ? 6 : 5);
    }

    // 3. Ominous pulsing crimson seal core diamond in center
    const coreR = 4.2 + pulse * 2.4;
    for (let dy = -Math.ceil(coreR); dy <= Math.ceil(coreR); dy++) {
      for (let dx = -Math.ceil(coreR); dx <= Math.ceil(coreR); dx++) {
        const man = Math.abs(dx) + Math.abs(dy);
        if (man > coreR + 0.4) continue;
        setPx(cx + dx, cy + dy, man < coreR * 0.4 ? (pulse > 0.45 ? 7 : 6) : (man < coreR * 0.72 ? 5 : 4));
      }
    }

    // Crisp 1px deep plum-black outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return curseseal_16bit;
},
function(){
const soulwisp_16bit = (() => {
  // 魂の浮遊火　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [16, 26, 56],      // 1: deep midnight-indigo outline
    [32, 74, 146],     // 2: cool spirit blue rim
    [68, 152, 224],    // 3: eerie azure flame
    [136, 218, 250],   // 4: pale cyan ghost glow
    [206, 246, 255],   // 5: misty white-blue sheen
    [255, 255, 255],   // 6: pure white spirit core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 3 || ix >= S - 3 || iy < 3 || iy >= S - 3) return;
    if (c > grid[iy * S + ix] || grid[iy * S + ix] === 0) grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r * r) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  function drawWisp(orbAngle, phase, idx, bright) {
    const cx = 35;
    const cy = 36;
    const rx = 20.5;
    const ry = 16.5;
    const hx = cx + Math.cos(orbAngle) * rx;
    const hy = cy + Math.sin(orbAngle) * ry + Math.sin(phase * 2 + idx * 2.1) * 2.6;

    const tailSegs = 26;
    for (let s = tailSegs; s >= 1; s--) {
      const f = s / tailSegs;
      const a = orbAngle - f * 1.25;
      const sway = Math.sin(f * 8 - phase * 4 + idx * 2) * 2.2 * f;
      const tx = cx + Math.cos(a) * (rx + sway * 0.6);
      const ty = cy + Math.sin(a) * (ry + sway) - f * 4.5;
      const tr = (1 - f * 0.85) * (4.6 + bright * 0.9);
      if (tr < 0.5) continue;
      disc(tx, ty, tr, f > 0.65 ? 2 : 3);
      disc(tx, ty - 0.3, tr * 0.7, f > 0.5 ? 3 : 4);
      if (f < 0.42 && bright > 0.35) disc(tx, ty - 0.5, tr * 0.45, 5);
    }

    const hr = 5.6 + bright * 1.2;
    for (let k = 1; k <= 7; k++) {
      const f = k / 7;
      const sway = Math.sin(f * 5 - phase * 4 + idx) * 1.4;
      disc(hx + sway, hy - hr * 0.5 - k * 1.15, (1 - f * 0.72) * 3.2, f > 0.6 ? 4 : 3);
      if (f < 0.65) disc(hx + sway, hy - hr * 0.5 - k * 1.1, (1 - f * 0.75) * 1.8, 5);
    }
    disc(hx, hy, hr, 2);
    disc(hx, hy - 0.3, hr * 0.84, 3);
    disc(hx, hy - 0.6, hr * 0.68, bright > 0.5 ? 5 : 4);
    disc(hx, hy - 0.7, hr * 0.46, bright > 0.3 ? 6 : 5);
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

    for (let i = 0; i < 6; i++) {
      const a = phase + (i / 6) * TAU + 0.4;
      const r = 16 + Math.sin(phase * 2 + i) * 3.5;
      setPx(35 + Math.cos(a) * r, 36 + Math.sin(a) * r * 0.8, i % 2 === 0 ? 6 : 4);
    }

    // Crisp 1px deep midnight-indigo outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return soulwisp_16bit;
},
function(){
const bloodsplash_16bit = (() => {
  // 紅の飛沫　12fps・36コマ
  const S = 70;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [40, 8, 14],       // 1: deep wine-black outline
    [110, 14, 24],     // 2: dark ruby shadow
    [186, 22, 36],     // 3: rich crimson liquid
    [234, 48, 58],     // 4: vivid scarlet highlight
    [255, 136, 142],   // 5: glossy rose sheen
    [255, 228, 232],   // 6: crisp specular droplet glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    if (c > grid[iy * S + ix] || grid[iy * S + ix] === 0) grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r * r) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  function drawDrop(x, y, ang, r, stretch) {
    const cs = Math.cos(ang), sn = Math.sin(ang);
    const tail = r * stretch;
    const steps = Math.max(3, Math.ceil(tail * 1.6));
    for (let s = 0; s <= steps; s++) {
      const f = s / steps;
      const px0 = x - cs * (tail * (1 - f));
      const py0 = y - sn * (tail * (1 - f));
      const rr = r * (0.28 + 0.72 * f);
      disc(px0, py0, rr, 2);
      disc(px0, py0 - 0.2, rr * 0.78, 3);
      if (f > 0.45) disc(px0 - 0.25, py0 - 0.45, rr * 0.55, 4);
    }
    if (r >= 1.9) {
      setPx(x - r * 0.3, y - r * 0.35, 6);
      setPx(x - r * 0.1, y - r * 0.45, 5);
    }
  }

  // Offset phases across 0..1 so frame 0 shows a bold fierce diagonal fan across the whole frame!
  const drops = [
    { a: -0.68, maxD: 48, r: 4.3, st: 2.5, ph: 0.48 },
    { a: -0.98, maxD: 44, r: 3.7, st: 2.2, ph: 0.36 },
    { a: -0.36, maxD: 46, r: 3.6, st: 2.3, ph: 0.58 },
    { a: -1.24, maxD: 35, r: 2.9, st: 2.0, ph: 0.26 },
    { a: -0.10, maxD: 36, r: 2.8, st: 1.9, ph: 0.42 },
    { a: -0.82, maxD: 54, r: 3.2, st: 2.6, ph: 0.66 },
    { a: -0.52, maxD: 34, r: 2.6, st: 1.8, ph: 0.16 },
    { a: -1.10, maxD: 30, r: 2.3, st: 1.7, ph: 0.74 },
    { a: -0.24, maxD: 28, r: 2.2, st: 1.7, ph: 0.84 },
    { a: -0.74, maxD: 42, r: 2.9, st: 2.2, ph: 0.08 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    const ox = 15;
    const oy = 54;

    // Punchy lower-left splash origin burst
    const basePulse = Math.sin(u * Math.PI * 2) * 0.5 + 0.5;
    drawDrop(ox + 3, oy - 2, -0.74, 3.8 + basePulse * 0.9, 1.5);

    for (let i = 0; i < drops.length; i++) {
      const dr = drops[i];
      const dp = (u + dr.ph) % 1;
      const dist = 5 + Math.pow(dp, 0.74) * dr.maxD;
      const grav = dp * dp * 7.5;
      const px0 = ox + Math.cos(dr.a) * dist;
      const py0 = oy + Math.sin(dr.a) * dist + grav;
      if (px0 < 7 || px0 > 61 || py0 < 7 || py0 > 61) continue;
      const sz = dr.r * (dp > 0.72 ? (1 - (dp - 0.72) * 2.0) : (0.82 + 0.22 * Math.sin(dp * Math.PI)));
      if (sz < 0.7) continue;
      drawDrop(px0, py0, Math.atan2(Math.sin(dr.a) + dp * 0.4, Math.cos(dr.a)), sz, dr.st);

      if (dp > 0.18 && dp < 0.85) {
        const bx = ox + Math.cos(dr.a) * (dist * 0.60);
        const by = oy + Math.sin(dr.a) * (dist * 0.60) + grav * 0.4;
        disc(bx, by, Math.max(0.6, sz * 0.36), 3);
        setPx(bx, by - 0.3, 5);
      }
    }

    // Crisp 1px deep wine-black outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bloodsplash_16bit;
},
function(){
const sonicwave_16bit = (() => {
  // 音波の輪　12fps・36コマ
  const S = 70;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [16, 30, 68],      // 1: deep navy outline
    [32, 78, 158],     // 2: cool cobalt outer rim
    [66, 156, 232],    // 3: crisp acoustic cyan
    [146, 222, 255],   // 4: bright pale-blue wave
    [255, 255, 255],   // 5: pure white crest highlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    if (c > grid[iy * S + ix] || grid[iy * S + ix] === 0) grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r * r) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    const originX = 11;
    const cy = 35;

    // Three concentric right-opening semicircle acoustic rings expanding steadily left -> right!
    for (let i = 0; i < 3; i++) {
      const ru = (u + i / 3) % 1;
      const r = 10 + ru * 39; // expands 10px -> 49px (reaches x=60!)
      const span = 1.05 - ru * 0.14;
      const fade = ru > 0.72 ? (1 - ru) / 0.28 : 1.0;
      const thick = (2.8 - ru * 1.4) * (0.65 + 0.35 * fade) + 0.4;
      const steps = Math.ceil(r * 4.5);

      for (let s = 0; s <= steps; s++) {
        const p = s / steps;
        const a = -span + p * (span * 2);
        const env = Math.sin(p * Math.PI);
        // Subtle acoustic shimmer break near far right end
        if (ru > 0.78 && (s % 4 === 0)) continue;
        const wx = originX + Math.cos(a) * r;
        const wy = cy + Math.sin(a) * r * 0.88;
        if (wx > 63 || wy < 6 || wy > 63) continue;
        const th = thick * (0.42 + 0.68 * env);
        if (th < 0.45) continue;

        disc(wx, wy, th, 2);
        disc(wx + 0.35, wy, th * 0.74, ru < 0.65 ? 3 : 2);
        if (th > 0.85) disc(wx + 0.65, wy, th * 0.48, ru < 0.55 ? 4 : 3);
        if (ru < 0.48 && env > 0.35) setPx(wx + 0.9, wy, 5);
      }
    }

    // Tiny acoustic pulse glint sparks dancing lightly between arcs (NO speaker/source!)
    for (let i = 0; i < 4; i++) {
      const pu = (u * 2 + i * 0.25) % 1;
      const a = (i - 1.5) * 0.48;
      const r = 13 + pu * 34;
      setPx(originX + Math.cos(a) * r, cy + Math.sin(a) * r * 0.85, pu < 0.45 ? 5 : 4);
    }

    // Crisp 1px deep navy outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sonicwave_16bit;
},
function(){
const gravityring_16bit = (() => {
  // 重力波紋　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [16, 10, 32],      // 1: deep void outline
    [36, 20, 74],      // 2: abyss indigo shadow
    [68, 36, 132],     // 3: deep gravity violet
    [118, 56, 188],    // 4: vivid dark purple
    [176, 98, 232],    // 5: bright rim violet-magenta
    [232, 188, 255],   // 6: sharp pressure glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    if (c > grid[iy * S + ix] || grid[iy * S + ix] === 0) grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r * r) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  function drawWarpedRing(cy, rx, ry, warpAmt, thick, breakAmt, rimBright) {
    const steps = 130;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * TAU;
      if (breakAmt > 0.2 && Math.sin(a * 8 + cy * 0.2) < -1 + breakAmt * 1.1) continue;
      const warp = Math.sin(a * 3 + cy * 0.14) * warpAmt;
      const ex = 35 + Math.cos(a) * (rx + warp);
      const ey = cy + Math.sin(a) * (ry + warp * 0.32);
      const back = Math.sin(a) < 0;
      const th = thick * (back ? 0.72 : 1.0);
      disc(ex, ey, th, 2);
      disc(ex, ey, th * 0.65, back ? 3 : 4);
      if (!back && rimBright > 0.2) setPx(ex, ey - 0.4, rimBright > 0.55 ? 6 : 5);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    // 1. Crisp vertical downward gravity pull arrows/lines along sides!
    for (let i = 0; i < 6; i++) {
      const su = (u * 2 + i * 0.166) % 1;
      const sx = 15 + i * 8.0;
      const sy0 = 11 + su * 36;
      const len = 6 + (i % 2) * 3;
      for (let k = 0; k < len; k++) {
        setPx(sx, sy0 + k, k === len - 1 ? 6 : 4);
      }
    }

    // 2. Three clearly separated slender warped gravity rings pressing down & shrinking!
    for (let i = 0; i < 3; i++) {
      const ru = (u + i / 3) % 1;
      const sink = Math.pow(ru, 1.35);
      const cy = 15 + sink * 34; // clean airy spacing between all 3!
      const rx = 25.0 - sink * 11.5;
      const ry = 6.2 - sink * 2.0;
      const th = 1.65 - sink * 0.35;
      drawWarpedRing(cy, rx, ry, 1.4, th, 0, 1 - sink * 0.45);
    }

    // 3. Wide dark flattening impact wave rippling outward at bottom!
    const impU = (u * 3) % 1;
    const irx = 13 + impU * 14.0;
    const iry = 3.2 + impU * 2.6;
    const breakAmt = impU > 0.55 ? (impU - 0.55) / 0.45 : 0;
    drawWarpedRing(56, irx, iry, 0.8, 1.4 * (1 - impU * 0.35), breakAmt, 0.7 * (1 - impU));

    // Crisp 1px deep void outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gravityring_16bit;
},
function(){
const timewarp_16bit = (() => {
  // 時間停止波　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [22, 26, 56],      // 1: deep navy-bronze outline
    [36, 78, 152],     // 2: deep chrono sapphire
    [78, 166, 232],    // 3: translucent blue time ripple
    [138, 92, 24],     // 4: dark clockwork gold
    [232, 182, 54],    // 5: bright antique gold gear
    [255, 234, 132],   // 6: pale golden glint
    [255, 255, 255],   // 7: pure white frozen time motes
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;
  const cx = 35;
  const cy = 35;

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function disc(x, y, r, c) {
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r * r) setPx(x + dx, y + dy, c);
      }
    }
  }

  // Orbiting light motes that literally FREEZE during time-stop hold!
  const motes = [
    { r: 22, a0: 0.2, spd: 1 }, { r: 26, a0: 1.1, spd: -1 },
    { r: 19, a0: 2.0, spd: 1 }, { r: 27, a0: 2.9, spd: -1 },
    { r: 21, a0: 3.7, spd: 1 }, { r: 25, a0: 4.5, spd: -1 },
    { r: 18, a0: 5.2, spd: 1 }, { r: 28, a0: 5.9, spd: -1 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Frame 0 = dramatic expanded gear-tooth time-stop wave holding frozen white motes!
    const u = t / N;
    grid.fill(0);

    // 0..0.34: time-stop FREEZE hold! Motes stop completely while wave shimmers!
    // 0.34..1.0: wave sweeps/cycles & motes move briskly again!
    let waveR, rot, motePhase, frozen = false;
    if (u < 0.34) {
      frozen = true;
      waveR = 25.0;
      rot = 0;
      motePhase = 0;
    } else {
      const k = (u - 0.34) / 0.66;
      waveR = 13.0 + Math.sin(k * Math.PI * 0.5) * 12.0;
      rot = k * (TAU / 12) * 2;
      motePhase = k * TAU;
    }

    // 1. Translucent-looking dithered blue chrono ripple inside gear ring
    const ir = waveR - 2.5;
    for (let dy = -Math.ceil(ir); dy <= Math.ceil(ir); dy++) {
      for (let dx = -Math.ceil(ir); dx <= Math.ceil(ir); dx++) {
        const d = Math.hypot(dx, dy);
        if (d > ir || d < ir - 5.5) continue;
        const checker = ((dx + dy + 200) & 1) === 0;
        if (d > ir - 2.2) setPx(cx + dx, cy + dy, 3);
        else if (checker) setPx(cx + dx, cy + dy, d > ir - 4.0 ? 3 : 2);
      }
    }

    // 2. Outer golden clockwork gear-toothed shockwave ring (NO digits/text!)
    const teeth = 12;
    const steps = 180;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * TAU;
      const toothWave = Math.cos((a - rot) * teeth);
      const isTooth = toothWave > 0.28;
      const rEdge = waveR + (isTooth ? 3.2 : 0);
      const rIn = waveR - 2.4;
      for (let r = rIn; r <= rEdge; r += 0.9) {
        const px0 = cx + Math.cos(a) * r;
        const py0 = cy + Math.sin(a) * r;
        let c;
        if (r > waveR + 1.8) c = frozen ? 6 : 5;
        else if (r > waveR - 0.6) c = 5;
        else if (r > waveR - 1.6) c = 4;
        else c = 2;
        setPx(px0, py0, c);
      }
    }

    // 3. Inner slim sapphire gear ring counter-rotating subtly
    const rSub = 11.2;
    for (let i = 0; i < 84; i++) {
      const a = (i / 84) * TAU;
      const tw = Math.cos((a + rot * 1.5) * 6) > 0.35 ? 1.8 : 0;
      disc(cx + Math.cos(a) * (rSub + tw * 0.5), cy + Math.sin(a) * (rSub + tw * 0.5), 1.0, tw > 0 ? 3 : 2);
      setPx(cx + Math.cos(a) * rSub, cy + Math.sin(a) * rSub, 6);
    }

    // Two sleek clock-hand-like golden needles (geometric, no numbers!)
    const handA1 = -Math.PI * 0.35 + (frozen ? 0 : rot * 3);
    const handA2 = Math.PI * 0.85 + (frozen ? 0 : rot * 0.5);
    for (let s = 0; s <= 10; s++) {
      setPx(cx + Math.cos(handA1) * s * 0.95, cy + Math.sin(handA1) * s * 0.95, s < 4 ? 7 : 6);
      if (s <= 7) setPx(cx + Math.cos(handA2) * s * 0.9, cy + Math.sin(handA2) * s * 0.9, 5);
    }
    disc(cx, cy, 1.9, 4);
    disc(cx, cy, 1.0, 7);

    // 4. White light motes that literally stop dead during time-stop hold!
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      const a = m.a0 + motePhase * 0.35 * m.spd;
      const mx = cx + Math.cos(a) * m.r;
      const my = cy + Math.sin(a) * m.r;
      setPx(mx, my, 7);
      if (frozen || i % 2 === 0) {
        setPx(mx - 1, my, 6); setPx(mx + 1, my, 6);
        setPx(mx, my - 1, 6); setPx(mx, my + 1, 6);
      }
    }

    // Crisp 1px deep navy-bronze outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return timewarp_16bit;
},
function(){
const beamcharge_16bit = (() => {
  // 光線収束　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [16, 26, 62],      // 1: deep indigo outline
    [28, 62, 146],     // 2: dark cobalt aura
    [56, 134, 228],    // 3: electric sapphire
    [118, 214, 255],   // 4: bright sky cyan
    [202, 244, 255],   // 5: pale ice glow
    [255, 255, 255],   // 6: pure white charge core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    if (c > grid[iy * S + ix] || grid[iy * S + ix] === 0) grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r * r) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  const motes = [];
  for (let i = 0; i < 12; i++) {
    motes.push({
      a: (i / 12) * TAU + 0.15,
      ph: (i * 0.27) % 1,
      speed: 1.0 + (i % 3) * 0.15,
    });
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    // Frame 0 = dramatic high-charge pulsing orb pulling streaks inward!
    const p = (u + 0.56) % 1;
    grid.fill(0);

    // 0..0.76: converging energy swells & vibrates faster; 0.76..1.0: intense white flash & resets
    let charge, flash = 0, jitter = 0;
    if (p < 0.76) {
      charge = p / 0.76;
      jitter = charge * 1.4;
    } else {
      const k = (p - 0.76) / 0.24;
      charge = 1.0 - k * 0.48;
      flash = Math.sin(k * Math.PI);
    }

    const cx = 35 + Math.sin(t * 2.7) * jitter;
    const cy = 35 + Math.cos(t * 3.3) * jitter;

    // 1. Thin radial light streaks rushing violently inward from all sides!
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      const mu = (u * 2.2 * m.speed + m.ph) % 1;
      const rOuter = 29.0 - mu * 21.0;
      const len = 5.5 + (1 - mu) * 5.5;
      const rInner = Math.max(5.5, rOuter - len);
      if (rOuter <= 6.5) continue;

      const cosA = Math.cos(m.a), sinA = Math.sin(m.a);
      const steps = Math.ceil((rOuter - rInner) * 1.5);
      for (let s = 0; s <= steps; s++) {
        const f = s / Math.max(1, steps); // 0 = outer tail, 1 = leading inward head
        const r = rOuter + (rInner - rOuter) * f;
        const px0 = 35 + cosA * r;
        const py0 = 35 + sinA * r;
        setPx(px0, py0, f > 0.7 ? 6 : f > 0.4 ? 4 : 3);
      }
      // Small bright glowing energy droplet pulled at leading tip of streak
      disc(35 + cosA * rInner, 35 + sinA * rInner, 1.15, mu > 0.55 ? 6 : 5);
    }

    // 2. Contracting pulsing cyan aura ring pulling tightly into the sphere
    const ringR = 23.0 - ((u * 2) % 1) * 12.5;
    for (let i = 0; i < 90; i++) {
      const a = (i / 90) * TAU;
      if (i % 3 === 0 && ringR > 16) continue;
      setPx(35 + Math.cos(a) * ringR, 35 + Math.sin(a) * ringR, ringR < 15 ? 5 : 4);
    }

    // 3. Central vibrating white charge sphere swelling with power!
    const coreR = 7.4 + charge * 5.8 + flash * 3.8;
    disc(cx, cy, coreR + 2.8, 2);
    disc(cx, cy, coreR + 1.6, 3);
    disc(cx, cy, coreR + 0.4, 4);
    disc(cx, cy, coreR * 0.84, 5);
    disc(cx, cy, coreR * 0.65, 6);

    // 4. Intense star flash flare during peak discharge release!
    if (flash > 0.15) {
      const fl = Math.round(coreR + 5 + flash * 8);
      for (let k = -fl; k <= fl; k++) {
        const px0 = cx + k, py0 = cy + k;
        if (px0 < 3 || px0 > S - 4 || py0 < 3 || py0 > S - 4) continue;
        setPx(cx + k, cy, Math.abs(k) < fl * 0.65 ? 6 : 4);
        setPx(cx, cy + k, Math.abs(k) < fl * 0.65 ? 6 : 4);
      }
    }

    // Crisp 1px deep indigo outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return beamcharge_16bit;
}
]);
