window.pixelBatch("2211-16bit",[
function(){
const warpbeam_16bit = (() => {
  // ワープ光　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [16, 26, 62],      // 1: deep midnight-indigo outline
    [28, 60, 140],     // 2: deep cobalt
    [52, 126, 224],    // 3: electric sapphire
    [104, 206, 255],   // 4: bright sky cyan
    [194, 242, 255],   // 5: pale ice glow
    [255, 255, 255],   // 6: pure white beam core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r * r) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  function drawRingHalf(cy, rx, ry, front, highlight) {
    const steps = 110;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * TAU;
      const z = Math.sin(a);
      if (front ? z < 0 : z >= 0) continue;
      const px0 = 35 + Math.cos(a) * rx;
      const py0 = cy + z * ry;
      const th = front ? 2.0 : 1.35;
      disc(px0, py0, th, 2);
      disc(px0, py0 - 0.3, th * 0.72, front ? (highlight > 0.5 ? 5 : 4) : 3);
      if (front) setPx(px0, py0 - 0.7, highlight > 0.3 ? 6 : 5);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const cx = 35;
    const topY = 6;
    const botY = 62;
    // Regular rhythmic blinking of inner vertical light streaks
    const blink = Math.sin(phase * 4) * 0.5 + 0.5;
    const blinkAlt = Math.sin(phase * 4 + Math.PI) * 0.5 + 0.5;

    // 3 horizontal rings smoothly reciprocating up and down
    const rings = [0, 1, 2].map(i => {
      const baseY = 17 + i * 17;
      const osc = Math.sin(phase * 2 + i * 1.45) * 7.5;
      const cy = Math.max(12, Math.min(56, baseY + osc));
      const rx = 20.5 + Math.cos(phase * 2 + i * 1.45) * 2.5;
      const ry = 5.0;
      const hl = Math.max(0, Math.sin(phase * 2 + i * 1.45 + 0.7));
      return { cy, rx, ry, hl };
    });

    // 1. Back halves of the 3 rings
    for (const r of rings) drawRingHalf(r.cy, r.rx, r.ry, false, r.hl);

    // 2. Vertical warp light streaks (central slender pulsing beam + crisp flanking lines)
    for (let y = topY; y <= botY; y++) {
      const ny = (y - topY) / (botY - topY);
      const endFade = Math.min(ny / 0.14, (1 - ny) / 0.14, 1);
      const hw = Math.round((3.4 + blink * 1.8) * (0.55 + 0.45 * endFade));
      for (let x = cx - hw; x <= cx + hw; x++) {
        const dx = Math.abs(x - cx);
        let c = dx <= 1 ? (blink > 0.25 ? 6 : 5) : (dx <= 2 ? 4 : 3);
        if (ny < 0.08 || ny > 0.92) {
          if (dx >= hw && ((y + x) & 1) === 1) continue;
          c = Math.min(c, 4);
        }
        setPx(x, y, c);
      }

      // Flanking delicate vertical energy streaks blinking alternately
      const streaks = [-11, -6, 6, 11];
      for (let s = 0; s < streaks.length; s++) {
        const sx = cx + streaks[s];
        const act = (s === 1 || s === 2) ? blinkAlt : blink;
        const margin = (s === 0 || s === 3) ? 8 : 4;
        if (y < topY + margin || y > botY - margin) continue;
        // Dashed traveling upward shimmer
        const wave = Math.sin(y * 0.28 - phase * 4 + s * 1.6);
        if (wave < -0.25 && act < 0.55) continue;
        setPx(sx, y, act > 0.65 && wave > 0.2 ? 6 : (s === 1 || s === 2 ? 5 : 4));
      }
    }

    // 3. Front halves of the 3 rings (clean front occlusion!)
    for (const r of rings) drawRingHalf(r.cy, r.rx, r.ry, true, r.hl);

    // 4. Tiny pixel sparkles teleporting vertically along beam edges
    for (let i = 0; i < 6; i++) {
      const pu = (u * 2 + i * 0.166) % 1;
      const sx = cx + (i % 2 === 0 ? -1 : 1) * (14 + (i % 3) * 3);
      const sy = botY - 8 - pu * 44;
      setPx(sx, sy, pu > 0.25 && pu < 0.75 ? 6 : 4);
      setPx(sx, sy + 1, 5);
    }

    // 5. Crisp 1px deep midnight-indigo outline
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
return warpbeam_16bit;
},
function(){
const focuslines_16bit = (() => {
  // 集中線　12fps・24コマ
  const S = 72;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [66, 46, 20],      // 1: crisp deep sepia-bronze outline
    [168, 124, 42],    // 2: warm ochre shading edge
    [238, 198, 72],    // 3: golden yellow rim
    [255, 240, 146],   // 4: pale yellow focus glow
    [255, 255, 255],   // 5: pure white razor core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;
  const LINE_COUNT = 20;

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    if (c > grid[iy * S + ix] || grid[iy * S + ix] === 0) grid[iy * S + ix] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Rapid energetic alternating pulse every 2 frames!
    const swap = (t >> 1) & 1;
    const beat = Math.sin((t / N) * TAU * 4) * 0.5 + 0.5;
    grid.fill(0);

    const cx = 35.5;
    const cy = 35.5;

    for (let i = 0; i < LINE_COUNT; i++) {
      const ang = (i / LINE_COUNT) * TAU + (swap ? 0.04 : -0.04);
      const isLong = ((i + swap) & 1) === 0;
      const cosA = Math.cos(ang), sinA = Math.sin(ang);
      const perpX = -sinA, perpY = cosA;

      const rInner = isLong
        ? 11.2 - beat * 2.2
        : 16.5 - beat * 1.8;
      const rOuter = 29.8;
      const baseHalfW = isLong ? 2.55 + beat * 0.45 : 1.75 + beat * 0.25;

      const steps = 42;
      for (let s = 0; s <= steps; s++) {
        const p = s / steps; // 0 = outer wide tail, 1 = sharp inner tip
        const r = rOuter + (rInner - rOuter) * p;
        const hw = baseHalfW * (1 - p * 0.94);
        const px0 = cx + cosA * r;
        const py0 = cy + sinA * r;
        const hwi = Math.ceil(hw);
        for (let k = -hwi; k <= hwi; k++) {
          const ad = Math.abs(k);
          if (ad > hw + 0.15) continue;
          let c;
          if (p > 0.72) c = ad < 0.7 ? 5 : 4;
          else if (ad <= hw * 0.42) c = 5;
          else if (ad <= hw * 0.75) c = 4;
          else c = isLong ? 3 : 2;
          setPx(px0 + perpX * k, py0 + perpY * k, c);
        }
      }
    }

    // Crisp 1px deep sepia-bronze outline so pale yellow & white lines pop boldly!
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
return focuslines_16bit;
},
function(){
const hitspark_16bit = (() => {
  // ヒットスパーク　12fps・30コマ
  const S = 70;
  const N = 30;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [54, 20, 14],      // 1: deep espresso-crimson outline
    [138, 42, 18],     // 2: burnt amber edge
    [224, 102, 24],    // 3: blazing orange spark
    [255, 188, 38],    // 4: vivid golden yellow
    [255, 242, 142],   // 5: pale lemon flash
    [255, 255, 255],   // 6: pure white hit core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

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

  function spike(cx, cy, ang, len, halfW, coreWhite) {
    const cosA = Math.cos(ang), sinA = Math.sin(ang);
    const px = -sinA, py = cosA;
    const steps = Math.ceil(len * 1.5);
    for (let s = 0; s <= steps; s++) {
      const p = s / steps;
      const hw = halfW * (1 - p);
      const bx = cx + cosA * len * p;
      const by = cy + sinA * len * p;
      const hwi = Math.ceil(hw);
      for (let k = -hwi; k <= hwi; k++) {
        if (Math.abs(k) > hw + 0.1) continue;
        const rn = Math.abs(k) / Math.max(0.5, hw);
        let c;
        if (p < 0.45) c = rn < 0.55 ? (coreWhite ? 6 : 5) : 4;
        else if (p < 0.78) c = rn < 0.42 ? 5 : 4;
        else c = 3;
        setPx(bx + px * k, by + py * k, c);
      }
    }
  }

  const rays = [
    { a: -0.15, len: 22, w: 4.2 },
    { a: Math.PI * 0.42, len: 19, w: 3.6 },
    { a: Math.PI * 0.92, len: 23, w: 4.3 },
    { a: -Math.PI * 0.58, len: 20, w: 3.8 },
    { a: 0.48, len: 14, w: 2.7 },
    { a: 2.08, len: 15, w: 2.8 },
    { a: -2.55, len: 13, w: 2.6 },
    { a: -0.95, len: 15, w: 3.0 },
  ];

  const shards = [
    { a: 0.18, s: 1.0, ph: 0.0 }, { a: 0.85, s: 0.8, ph: 0.1 },
    { a: 1.52, s: 1.0, ph: 0.25 }, { a: 2.38, s: 0.88, ph: 0.05 },
    { a: -2.92, s: 0.95, ph: 0.3 }, { a: -2.12, s: 0.85, ph: 0.15 },
    { a: -1.32, s: 0.95, ph: 0.2 }, { a: -0.52, s: 0.9, ph: 0.08 },
    { a: 1.18, s: 0.7, ph: 0.4 }, { a: -1.78, s: 0.75, ph: 0.35 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    const cx = 35;
    const cy = 35;

    let coreScale, rayScale;
    if (u < 0.20) {
      const k = u / 0.20;
      coreScale = 1.0 - 0.12 * k;
      rayScale = 1.0 + 0.06 * k;
    } else if (u < 0.74) {
      const k = (u - 0.20) / 0.54;
      coreScale = 0.88 - 0.42 * k;
      rayScale = 1.06 - 0.34 * k;
    } else {
      const k = (u - 0.74) / 0.26;
      coreScale = 0.46 + 0.54 * (k * k);
      rayScale = 0.72 + 0.28 * (k * k);
    }

    const rotWob = Math.sin(u * TAU) * 0.06;
    for (let i = 0; i < rays.length; i++) {
      const r = rays[i];
      spike(cx, cy, r.a + rotWob, r.len * rayScale, r.w * (0.7 + 0.3 * coreScale), i < 4);
    }

    const cr = 7.0 * coreScale + 1.5;
    disc(cx, cy, cr + 2.0, 3);
    disc(cx, cy, cr + 0.9, 4);
    disc(cx, cy, cr * 0.88, 5);
    disc(cx, cy, cr * 0.65, 6);

    for (let i = 0; i < shards.length; i++) {
      const sh = shards[i];
      const su = (u + sh.ph) % 1;
      const dist = 9 + su * 15.5 * sh.s;
      const len = (1 - su * 0.68) * 4.0;
      const sx = cx + Math.cos(sh.a) * dist;
      const sy = cy + Math.sin(sh.a) * dist;
      if (len < 0.7) continue;
      const steps = Math.ceil(len * 2);
      for (let k = 0; k <= steps; k++) {
        const f = k / steps;
        const c = su < 0.35 ? (f > 0.5 ? 6 : 5) : (su < 0.68 ? 4 : 3);
        setPx(sx + Math.cos(sh.a) * len * f, sy + Math.sin(sh.a) * len * f, c);
      }
    }

    // Crisp 1px deep espresso-crimson outline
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
return hitspark_16bit;
},
function(){
const shieldshatter_16bit = (() => {
  // シールド破砕　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [16, 36, 68],      // 1: deep sapphire-navy outline
    [32, 86, 150],     // 2: dark barrier blue
    [62, 162, 224],    // 3: translucent cyan barrier
    [130, 218, 250],   // 4: bright crystal cyan
    [204, 244, 255],   // 5: pale ice sheen
    [255, 255, 255],   // 6: crisp white fracture crack
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;
  const cx = 35;
  const cy = 35;
  const R = 21.5;

  // Build 6 triangular shards of a flat-top hexagon barrier with slight wobble offsets
  const hexPts = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU - Math.PI / 2;
    hexPts.push([Math.cos(a) * R, Math.sin(a) * R]);
  }
  const shardDirs = [];
  for (let i = 0; i < 6; i++) {
    const a = ((i + 0.5) / 6) * TAU - Math.PI / 2;
    shardDirs.push([Math.cos(a), Math.sin(a), (i % 2 === 0 ? 1 : -1) * 0.45]);
  }

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function triContains(px, py, ax, ay, bx, by, cx0, cy0) {
    const d1 = (px - bx) * (ay - by) - (ax - bx) * (py - by);
    const d2 = (px - cx0) * (by - cy0) - (bx - cx0) * (py - cy0);
    const d3 = (px - ax) * (cy0 - ay) - (cx0 - ax) * (py - ay);
    const hasNeg = (d1 < 0) || (d2 < 0) || (d3 < 0);
    const hasPos = (d1 > 0) || (d2 > 0) || (d3 > 0);
    return !(hasNeg && hasPos);
  }

  function line(x0, y0, x1, y1, c) {
    const d = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= d; i++) {
      const f = i / d;
      setPx(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, c);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    // Frame 0 starts right at dramatic CRACKING & SHATTER burst!
    // 0..0.18: spiderweb cracks flash bright white & start separating
    // 0.18..0.68: shards burst outward tumbling & shrink
    // 0.68..1.0: translucent cyan hexagon outline re-forms crisp & whole
    let burst = 0;
    let crack = 1;
    let shrink = 1;
    let reform = 0;
    if (u < 0.18) {
      burst = (u / 0.18) * 1.8;
      crack = 1.0;
      shrink = 1.0;
    } else if (u < 0.68) {
      const k = (u - 0.18) / 0.50;
      burst = 1.8 + Math.pow(k, 0.85) * 10.5;
      shrink = 1.0 - k * 0.56;
      crack = 1.0;
    } else {
      const k = (u - 0.68) / 0.32;
      reform = k;
      crack = 0;
    }

    if (reform === 0) {
      // Render 6 crystal hexagonal shards flying apart
      for (let i = 0; i < 6; i++) {
        const pA = hexPts[i];
        const pB = hexPts[(i + 1) % 6];
        const [dx, dy, spinRate] = shardDirs[i];
        const dist = burst * (i % 2 === 0 ? 1.0 : 0.86);
        const mx = (pA[0] + pB[0]) / 3;
        const my = (pA[1] + pB[1]) / 3;
        const rot = (burst > 2 ? (burst - 2) * 0.08 * spinRate : 0);
        const cs = Math.cos(rot), sn = Math.sin(rot);

        const xf = (vx, vy) => {
          const lx = (vx - mx) * shrink;
          const ly = (vy - my) * shrink;
          return [
            cx + mx + dx * dist + (lx * cs - ly * sn),
            cy + my + dy * dist + (lx * sn + ly * cs),
          ];
        };

        const v0 = xf(0, 0);
        const v1 = xf(pA[0], pA[1]);
        const v2 = xf(pB[0], pB[1]);

        const xMin = Math.max(2, Math.floor(Math.min(v0[0], v1[0], v2[0]) - 1));
        const xMax = Math.min(S - 3, Math.ceil(Math.max(v0[0], v1[0], v2[0]) + 1));
        const yMin = Math.max(2, Math.floor(Math.min(v0[1], v1[1], v2[1]) - 1));
        const yMax = Math.min(S - 3, Math.ceil(Math.max(v0[1], v1[1], v2[1]) + 1));

        for (let y = yMin; y <= yMax; y++) {
          for (let x = xMin; x <= xMax; x++) {
            if (!triContains(x, y, v0[0], v0[1], v1[0], v1[1], v2[0], v2[1])) continue;
            // Crystalline glass translucency: diagonal specular sheen + outer bevel
            const dEdge = Math.min(
              Math.abs((y - v1[1]) * (v2[0] - v1[0]) - (x - v1[0]) * (v2[1] - v1[1])) / Math.max(1, Math.hypot(v2[0] - v1[0], v2[1] - v1[1])),
            );
            const sheen = ((x - cx) + (y - cy)) * 0.14;
            let c;
            if (dEdge < 2.2) c = 5;
            else if (dEdge < 3.6) c = 4;
            else if (sheen > -1.2 && sheen < 1.2) c = 5;
            else if (i === 0 || i === 5) c = 4;
            else if (i === 2 || i === 3) c = ((x + y) & 1) === 0 ? 3 : 2;
            else c = 3;
            setPx(x, y, c);
          }
        }
        // Crisp white jagged fracture edges on the broken seams
        if (crack > 0.5) {
          line(v0[0], v0[1], v1[0], v1[1], 6);
          line(v0[0], v0[1], v2[0], v2[1], 6);
        }
        // Crisp outer rim highlight
        line(v1[0], v1[1], v2[0], v2[1], burst < 4 ? 5 : 4);
      }

      // Extra tiny sharp crystal splinters shooting outward on shatter
      if (burst > 1.0) {
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * TAU - Math.PI / 2 + 0.18;
          const r = 14 + burst * 1.4;
          if (r > 29) continue;
          const sx = cx + Math.cos(a) * r;
          const sy = cy + Math.sin(a) * r;
          setPx(sx, sy, 6);
          setPx(sx + Math.cos(a), sy + Math.sin(a), 4);
        }
      }

      // Bright impact center crack flash on early frames
      if (u < 0.16) {
        for (let k = -3; k <= 3; k++) {
          setPx(cx + k, cy, Math.abs(k) <= 1 ? 6 : 5);
          setPx(cx, cy + k, Math.abs(k) <= 1 ? 6 : 5);
        }
      }
    } else {
      // Re-forming faint translucent hexagonal shield outline!
      const sc = 0.85 + reform * 0.15;
      for (let i = 0; i < 6; i++) {
        const a0 = hexPts[i];
        const b0 = hexPts[(i + 1) % 6];
        const x0 = cx + a0[0] * sc, y0 = cy + a0[1] * sc;
        const x1 = cx + b0[0] * sc, y1 = cy + b0[1] * sc;
        const steps = 28;
        for (let s = 0; s <= steps; s++) {
          const f = s / steps;
          // Dashed shimmering rim materializing into solid hexagon
          if (reform < 0.7 && (s + i * 3) % 3 === 0) continue;
          const px0 = x0 + (x1 - x0) * f;
          const py0 = y0 + (y1 - y0) * f;
          setPx(px0, py0, reform > 0.65 ? 5 : 4);
          setPx(px0 + (cx - px0) * 0.08, py0 + (cy - py0) * 0.08, 3);
        }
      }
      // Faint glassy interior sheen appearing near end of cycle
      if (reform > 0.45) {
        for (let i = 0; i < 6; i++) {
          const pA = hexPts[i], pB = hexPts[(i + 1) % 6];
          const xMin = Math.floor(cx + Math.min(0, pA[0], pB[0]) * sc);
          const xMax = Math.ceil(cx + Math.max(0, pA[0], pB[0]) * sc);
          const yMin = Math.floor(cy + Math.min(0, pA[1], pB[1]) * sc);
          const yMax = Math.ceil(cy + Math.max(0, pA[1], pB[1]) * sc);
          for (let y = yMin; y <= yMax; y++) {
            for (let x = xMin; x <= xMax; x++) {
              if (((x + y) & 1) !== 0) continue;
              if (triContains(x, y, cx, cy, cx + pA[0] * sc, cy + pA[1] * sc, cx + pB[0] * sc, cy + pB[1] * sc)) {
                setPx(x, y, 3);
              }
            }
          }
        }
      }
    }

    // Crisp 1px deep sapphire-navy outline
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
return shieldshatter_16bit;
},
function(){
const flamepillar_16bit = (() => {
  // 炎の柱　12fps・36コマ
  const S = 70;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [48, 12, 16],      // 1: deep soot-maroon outline
    [122, 22, 18],     // 2: dark crimson edge
    [206, 48, 22],     // 3: fiery scarlet
    [244, 110, 26],    // 4: blazing orange
    [255, 182, 42],    // 5: bright golden flame
    [255, 238, 118],   // 6: hot yellow core
    [255, 255, 248],   // 7: incandescent white core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 3 || ix >= S - 3 || iy < 3 || iy >= S - 3) return;
    if (c > grid[iy * S + ix] || grid[iy * S + ix] === 0) grid[iy * S + ix] = c;
  }

  function lickTongue(bx, by, h, baseW, lean) {
    const steps = Math.ceil(h * 1.5);
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const y = by - f * h;
      const x = bx + Math.sin(f * Math.PI * 1.1) * lean * 3.5 + lean * f * 2;
      const hw = baseW * Math.pow(1 - f, 0.85);
      const hwi = Math.ceil(hw);
      for (let dx = -hwi; dx <= hwi; dx++) {
        if (Math.abs(dx) > hw + 0.1) continue;
        const rn = Math.abs(dx) / Math.max(0.5, hw);
        const c = f > 0.72 ? 3 : rn < 0.35 && f < 0.45 ? 5 : rn < 0.7 ? 4 : 3;
        setPx(x + dx, y, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const cx = 35;
    const topY = 8;
    const botY = 60;

    // 1. Sharp roaring flame column with undulating licking edges
    for (let y = topY + 6; y <= botY; y++) {
      const ny = (botY - y) / (botY - topY); // 0 = base, 1 = apex
      const sway = Math.sin(ny * 6.5 - phase * 2) * 2.2;
      const taper = Math.pow(1 - ny, 0.42) * 12.0 + 1.5;
      const ripple = Math.sin(ny * 14 - phase * 4) * 2.4;
      const baseRound = ny < 0.09 ? Math.sin((ny / 0.09) * (Math.PI / 2)) : 1;
      const hw = Math.max(1.0, (taper + ripple * 0.65) * baseRound);
      const helix = Math.sin(ny * 11 - phase * 2) * hw * 0.38;

      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const rn = Math.abs(dx) / Math.max(1, hw);
        if (rn > 1) continue;
        const hDist = Math.abs(dx - helix) / Math.max(1, hw);
        const pulse = Math.sin(ny * 7 - phase * 3) * 0.5 + 0.5;
        let c;
        if (ny < 0.68 && (rn < 0.28 + pulse * 0.1 || hDist < 0.16) && ny > 0.06) c = 7;
        else if (rn < 0.48 || hDist < 0.30) c = 6;
        else if (rn < 0.70) c = 5;
        else if (rn < 0.86) c = 4;
        else if (rn < 0.96) c = 3;
        else c = 2;
        setPx(cx + sway + dx, y, c);
      }
    }

    // 2. Sharp upward-licking side flame tongues breaking silhouette aggressively!
    const tongues = [
      { oy: 0,  ox: -10, h: 18, w: 4.5, lean: -1, ph: 0.0 },
      { oy: -4, ox: 10,  h: 19, w: 4.5, lean: 1,  ph: 0.3 },
      { oy: -18, ox: -9, h: 17, w: 4.0, lean: -1, ph: 0.55 },
      { oy: -20, ox: 9,  h: 16, w: 3.9, lean: 1,  ph: 0.8 },
      { oy: -34, ox: -5, h: 15, w: 3.6, lean: -0.7, ph: 0.15 },
      { oy: -35, ox: 5,  h: 16, w: 3.6, lean: 0.7, ph: 0.65 },
      { oy: -36, ox: 0,  h: 18, w: 4.8, lean: Math.sin(phase * 2) * 0.6, ph: 0.4 },
    ];
    for (let i = 0; i < tongues.length; i++) {
      const tg = tongues[i];
      const wave = Math.sin(phase * 2 + tg.ph * TAU);
      lickTongue(
        cx + tg.ox + wave * 1.4,
        botY + tg.oy,
        tg.h + wave * 3.0,
        tg.w,
        tg.lean + wave * 0.35
      );
    }

    // 3. Hot flying ember sparks rising cleanly
    for (let i = 0; i < 10; i++) {
      const eu = (u + i * 0.1) % 1;
      const side = i % 2 === 0 ? -1 : 1;
      const ex = cx + side * (12 + (i % 3) * 3.5 + eu * 3.5) + Math.sin(eu * TAU * 2 + i) * 2.0;
      const ey = botY - 6 - eu * 46;
      setPx(ex, ey, eu < 0.35 ? 6 : eu < 0.7 ? 5 : 4);
      if (i % 3 === 0) setPx(ex, ey + 1, 3);
    }

    // Crisp 1px deep soot-maroon outline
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
return flamepillar_16bit;
},
function(){
const windvortex_16bit = (() => {
  // 風の竜巻　12fps・36コマ
  const S = 70;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [18, 52, 46],      // 1: deep forest-teal outline
    [32, 102, 82],     // 2: dark wind teal (back swirl)
    [62, 168, 128],    // 3: crisp jade wind
    [126, 224, 174],   // 4: fresh mint breeze
    [200, 250, 224],   // 5: pale seafoam white
    [255, 255, 255],   // 6: pure white wind core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r * r) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  function drawWindBands(front, phase) {
    const bands = 6;
    for (let b = 0; b < bands; b++) {
      const ny = b / (bands - 1); // 0 = narrow bottom, 1 = wide top
      const cy = 55 - ny * 40;
      const sway = Math.sin(ny * 4.5 - phase * 2) * 3.0;
      const rx = 7.0 + ny * 15.0;
      const ry = 2.4 + ny * 2.5;
      const rot = phase * (front ? 2 : 2) + b * 0.9;
      const steps = 90;

      for (let i = 0; i <= steps; i++) {
        const a = (i / steps) * TAU;
        const z = Math.sin(a);
        if (front ? z < 0 : z >= 0) continue;
        // Leave dramatic swirling tail gaps on each ring
        const gap = Math.sin(a - rot);
        if (gap < -0.55) continue;
        const ex = 35 + sway + Math.cos(a) * rx;
        const ey = cy + z * ry;
        const th = (front ? 2.1 : 1.5) * (0.75 + 0.35 * ny) * (gap > 0.2 ? 1.1 : 0.78);
        disc(ex, ey, th, front ? 3 : 2);
        disc(ex, ey - 0.35, th * 0.68, front ? 4 : 3);
        if (front && gap > -0.1) setPx(ex, ey - 0.6, gap > 0.35 ? 6 : 5);
      }
    }
  }

  function drawCrescentBlade(cx, cy, ang, size) {
    const steps = 16;
    for (let i = 0; i <= steps; i++) {
      const p = i / steps;
      const a = ang + (p - 0.5) * 1.9;
      const r = size;
      const bx = cx + Math.cos(a) * r;
      const by = cy + Math.sin(a) * r;
      const w = Math.sin(p * Math.PI) * 1.6;
      disc(bx, by, w, 4);
      setPx(bx + Math.cos(a) * 0.4, by + Math.sin(a) * 0.4, p > 0.2 && p < 0.8 ? 6 : 5);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    // 1. Back wind funnel swirls
    drawWindBands(false, phase);

    // 2. Orbiting crescent wind blades (back half)
    const blades = [
      { y: 20, r: 22.5, ph: 0.0, sz: 4.5 },
      { y: 34, r: 17.5, ph: 2.1, sz: 4.0 },
      { y: 47, r: 12.5, ph: 4.2, sz: 3.5 },
    ];
    for (const bl of blades) {
      const a = phase * 2 + bl.ph;
      if (Math.sin(a) < 0) {
        const bx = 35 + Math.cos(a) * bl.r;
        const by = bl.y + Math.sin(a) * 4.5;
        drawCrescentBlade(bx, by, a, bl.sz);
      }
    }

    // 3. Undulating central vertical wind core stream
    for (let y = 11; y <= 57; y++) {
      const ny = (57 - y) / 46;
      const sway = Math.sin(ny * 4.5 - phase * 2) * 3.0 + Math.sin(ny * 9 - phase * 4) * 1.4;
      const hw = 1.6 + ny * 3.8;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const rn = Math.abs(dx) / Math.max(1, hw);
        if (rn > 1) continue;
        setPx(35 + sway + dx, y, rn < 0.35 ? 6 : rn < 0.7 ? 5 : 4);
      }
    }

    // 4. Front sharp wind funnel ribbons
    drawWindBands(true, phase);

    // 5. Orbiting crescent wind blades (front half)
    for (const bl of blades) {
      const a = phase * 2 + bl.ph;
      if (Math.sin(a) >= 0) {
        const bx = 35 + Math.cos(a) * bl.r;
        const by = bl.y + Math.sin(a) * 4.5;
        drawCrescentBlade(bx, by, a, bl.sz);
      }
    }

    // Crisp 1px deep forest-teal outline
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
return windvortex_16bit;
},
function(){
const meteorcrater_16bit = (() => {
  // 隕石落下跡　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [34, 18, 22],      // 1: deep obsidian outline
    [68, 42, 42],      // 2: charred dark rock
    [114, 70, 62],     // 3: warm dark crater stone
    [158, 96, 76],     // 4: lit crater rim stone
    [186, 36, 22],     // 5: crimson lava glow
    [244, 102, 26],    // 6: fiery orange magma
    [255, 198, 46],    // 7: blazing amber heat
    [255, 250, 186],   // 8: incandescent white-yellow core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r * r) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  // Radial jagged lava cracks radiating from crater core
  const cracks = [
    [0.08, 24.5], [0.95, 22.0], [2.12, 23.0],
    [3.08, 24.5], [4.15, 19.5], [5.25, 20.5],
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const cx = 35;
    const cy = 44;
    const pulse = Math.sin(phase * 2) * 0.5 + 0.5;
    const flicker = Math.sin(phase * 4) * 0.5 + 0.5;

    // 1. Charred rocky crater bowl (elliptical impact rim, no flat sky/ground plane)
    const rx = 26.5;
    const ry = 13.5;
    for (let dy = -16; dy <= 16; dy++) {
      for (let dx = -28; dx <= 28; dx++) {
        const a = Math.atan2(dy / ry, dx / rx);
        const jagged = Math.sin(a * 7 + 0.5) * 0.08 + Math.cos(a * 11) * 0.04;
        const rn = Math.hypot(dx / rx, dy / ry) + jagged;
        if (rn > 1.0) continue;

        let c;
        if (rn < 0.36 + pulse * 0.06) {
          c = pulse > 0.45 ? 8 : 7;
        } else if (rn < 0.58) {
          c = dy < 0 ? 6 : 7;
        } else if (rn < 0.72) {
          c = (dy < 0 && ((dx + dy) & 1) === 0) ? 5 : 2;
        } else if (rn < 0.88) {
          c = dy > 2 ? 4 : 3;
        } else {
          c = dy < 0 ? 2 : 3;
        }
        setPx(cx + dx, cy + dy, c);
      }
    }

    // 2. Jagged glowing radial lava cracks pulsing outward along rim
    for (let i = 0; i < cracks.length; i++) {
      const [baseA, len] = cracks[i];
      const steps = 26;
      for (let s = 0; s <= steps; s++) {
        const p = s / steps;
        const r = 4.5 + p * len * (0.94 + 0.06 * pulse);
        const jig = Math.sin(p * 11 + i * 2.1) * 0.14;
        const a = baseA + jig;
        const ex = cx + Math.cos(a) * r;
        const ey = cy + Math.sin(a) * r * 0.53;
        const w = (1 - p * 0.65) * 1.9;
        disc(ex, ey, w, 5);
        disc(ex, ey, Math.max(0.5, w * 0.62), (pulse > 0.45 || p < 0.5) ? 7 : 6);
        if (p < 0.48 && pulse > 0.3) setPx(ex, ey, 8);
      }
    }

    // 3. Chunky raised impact rim boulders glowing orange on inner side
    const rocks = [
      [-19, -2, 3.6], [19, -1, 3.4], [-13, 8, 3.8], [13, 8, 3.5], [0, 11, 4.0], [-22, 4, 2.8], [22, 4, 2.9],
    ];
    for (const [rx0, ry0, rr] of rocks) {
      const bx = cx + rx0, by = cy + ry0;
      const ri = Math.ceil(rr);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > rr * rr) continue;
          const innerLit = (dx * -rx0 + dy * -ry0) > rr * 0.6;
          setPx(bx + dx, by + dy, innerLit ? 5 : (dy < 0 ? 4 : 2));
        }
      }
    }

    // 4. Fierce orange fire pillar erupting straight upward from crater center
    const pTop = 9 + (1 - pulse) * 3.5;
    for (let y = Math.round(pTop); y <= cy - 2; y++) {
      const ny = (cy - 2 - y) / Math.max(1, cy - 2 - pTop);
      const sway = Math.sin(ny * 7 - phase * 3) * 2.1;
      const hw = (9.5 * Math.pow(1 - ny, 0.55) + 1.8) + Math.sin(ny * 10 - phase * 4) * 1.4;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const rn = Math.abs(dx) / Math.max(1, hw);
        if (rn > 1) continue;
        if (ny > 0.72 && rn > 0.65 && Math.sin(y * 1.1 + phase * 3) < 0) continue;
        let c;
        if (rn < 0.30 && ny < 0.68) c = 8;
        else if (rn < 0.55 && ny < 0.85) c = 7;
        else if (rn < 0.78) c = 6;
        else c = 5;
        setPx(cx + sway + dx, y, c);
      }
    }

    // 5. Rising glowing orange ember sparks drifting upward
    for (let i = 0; i < 9; i++) {
      const eu = (u + i * 0.111) % 1;
      const side = i % 2 === 0 ? -1 : 1;
      const ex = cx + side * (5 + (i % 4) * 4.5) + Math.sin(eu * TAU * 2 + i) * 2.0;
      const ey = cy - 6 - eu * 35;
      const col = eu < 0.35 ? 8 : eu < 0.65 ? 7 : 6;
      setPx(ex, ey, col);
      if (flicker > 0.4 && i % 3 === 0) setPx(ex, ey + 1, 5);
    }

    // Crisp 1px deep obsidian outline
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
return meteorcrater_16bit;
},
function(){
const waterpillar_16bit = (() => {
  // 水柱　12fps・36コマ
  const S = 70;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [16, 30, 68],      // 1: deep marine outline
    [22, 68, 152],     // 2: deep cobalt water shadow
    [38, 126, 218],    // 3: vivid ocean blue
    [82, 188, 246],    // 4: bright aqua stream
    [172, 232, 255],   // 5: pale seafoam spray
    [255, 255, 255],   // 6: pure white crest foam
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    grid[iy * S + ix] = c;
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
    const phase = u * TAU;
    grid.fill(0);

    const cx = 35;
    const topY = 14;
    const botY = 53;
    const surge = Math.sin(phase * 2) * 0.5 + 0.5;

    const ringU = (u * 2) % 1;
    const rx = 13 + ringU * 10.5;
    const ry = 4.2 + ringU * 1.9;
    for (let i = 0; i < 96; i++) {
      const a = (i / 96) * TAU;
      if (Math.sin(a) >= 0) continue;
      const ex = cx + Math.cos(a) * rx;
      const ey = botY + Math.sin(a) * ry;
      const th = 2.0 + Math.sin(a * 8 + phase * 3) * 0.6;
      disc(ex, ey, th, 3);
      disc(ex, ey - 0.5, th * 0.65, 5);
    }

    for (let y = topY; y <= botY; y++) {
      const ny = (botY - y) / (botY - topY);
      const flare = ny > 0.78 ? (ny - 0.78) * 14 : 0;
      const baseFlare = ny < 0.16 ? (0.16 - ny) * 18 : 0;
      const hw = 7.4 + flare + baseFlare + Math.sin(ny * 10 - phase * 3) * 1.0;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const rn = Math.abs(dx) / Math.max(1, hw);
        if (rn > 1) continue;
        const streak = Math.sin(dx * 0.85) + Math.sin(y * 0.45 + phase * 4);
        let c;
        if (dx > hw * 0.52) c = 2;
        else if (dx < -hw * 0.35 && streak > -0.2) c = 5;
        else if (rn < 0.32 && streak > 0.4) c = 6;
        else if (streak > 0.85) c = 5;
        else if (dx < 0) c = 4;
        else c = 3;
        if (ny > 0.88 && streak > -0.3) c = Math.max(c, 5);
        setPx(cx + dx, y, c);
      }
    }

    const crownPuffs = [
      [-7, topY + 2, 4.2], [7, topY + 2, 4.2],
      [-3, topY - 1, 4.4], [3, topY - 1, 4.4],
      [0, topY - 1, 4.8 + surge * 0.7],
    ];
    for (const [ox, oy, rr] of crownPuffs) {
      disc(cx + ox, oy + Math.sin(phase * 2 + ox) * 1.1, rr, 4);
      disc(cx + ox, oy - 1 + Math.sin(phase * 2 + ox) * 1.1, rr * 0.72, 5);
      disc(cx + ox - 0.5, oy - 1.6 + Math.sin(phase * 2 + ox) * 1.1, rr * 0.44, 6);
    }

    for (let i = 0; i < 10; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const du = (u * 2 + (i >> 1) * 0.2) % 1;
      const spread = 8 + (i % 3) * 3.5;
      const dx = side * (6 + du * (11 + spread));
      const dy = -1 + Math.pow(du - 0.25, 2) * 44 - 2.5;
      const wx = cx + dx;
      const wy = topY + dy;
      if (wy > 58 || wx < 8 || wx > S - 9) continue;
      const dr = 1.5 + (1 - du) * 1.2;
      disc(wx, wy, dr, 3);
      disc(wx, wy - 0.4, dr * 0.65, du < 0.35 ? 6 : 5);
    }

    for (let i = 0; i < 96; i++) {
      const a = (i / 96) * TAU;
      if (Math.sin(a) < 0) continue;
      const ex = cx + Math.cos(a) * rx;
      const ey = botY + Math.sin(a) * ry;
      const th = 2.4 + Math.sin(a * 7 - phase * 3) * 0.8;
      disc(ex, ey, th, 4);
      disc(ex, ey - 0.5, th * 0.7, 5);
      if (th > 2.2) disc(ex, ey - 0.9, th * 0.42, 6);
    }

    // Crisp 1px deep marine outline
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
return waterpillar_16bit;
},
function(){
const petalswirl_16bit = (() => {
  // 花吹雪　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [76, 30, 52],      // 1: deep berry-plum outline
    [168, 76, 112],    // 2: shaded rose petal back
    [232, 132, 168],   // 3: rich sakura pink
    [255, 192, 214],   // 4: soft pale pink
    [255, 240, 246],   // 5: bright white-pink glint
    [255, 255, 255],   // 6: pure white glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 6 || ix >= S - 6 || iy < 6 || iy >= S - 6) return;
    grid[iy * S + ix] = c;
  }

  function drawPetal(cx, cy, ang, flip, scale, darkSide) {
    const cs = Math.cos(ang), sn = Math.sin(ang);
    const len = 4.4 * scale;
    const wid = 3.0 * scale * Math.max(0.32, Math.abs(flip));
    const r = Math.ceil(len + 1);
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const lx = dx * cs + dy * sn;
        const ly = -dx * sn + dy * cs;
        const u = (lx + len) / (2 * len);
        if (u < 0 || u > 1) continue;
        const w = wid * Math.sin(Math.pow(u, 0.72) * Math.PI) * 1.15;
        if (Math.abs(ly) > w) continue;
        // Clear sakura petal cleft notch
        if (u > 0.74 && Math.abs(ly) < (u - 0.74) * 5.0 * scale) continue;

        let c;
        if (darkSide) {
          c = u < 0.3 ? 3 : 2;
        } else {
          c = u < 0.25 ? 6 : u < 0.62 ? 4 : 3;
          if (ly < -w * 0.2 && u > 0.25 && u < 0.8) c = Math.max(c, 5);
        }
        setPx(cx + dx, cy + dy, c);
      }
    }
  }

  // 13 distinct sakura petals floating freely upper-left -> lower-right (no bead-on-string line!)
  const petals = [
    { ph: 0.00, off: -10, sc: 1.05 }, { ph: 0.08, off: 7,  sc: 0.90 },
    { ph: 0.16, off: -2,  sc: 1.12 }, { ph: 0.24, off: 12, sc: 0.92 },
    { ph: 0.32, off: -12, sc: 0.88 }, { ph: 0.40, off: 3,  sc: 1.06 },
    { ph: 0.48, off: 10,  sc: 0.95 }, { ph: 0.56, off: -6, sc: 1.10 },
    { ph: 0.64, off: 5,   sc: 0.86 }, { ph: 0.72, off: -11, sc: 0.98 },
    { ph: 0.80, off: 11,  sc: 1.02 }, { ph: 0.88, off: -3, sc: 0.92 },
    { ph: 0.95, off: -8,  sc: 0.96 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    // Subtle floating white breeze glints (separate sparkles, not connecting strings)
    for (let i = 0; i < 6; i++) {
      const pu = (u + i * 0.166) % 1;
      const sx = 14 + pu * 42;
      const sy = 19 + pu * 30 + (i % 2 === 0 ? -9 : 9) + Math.sin(pu * TAU + i) * 2.8;
      setPx(sx, sy, 6);
      setPx(sx + 1, sy, 5);
    }

    for (let i = 0; i < petals.length; i++) {
      const p = petals[i];
      const pu = (u + p.ph) % 1;
      const x = 14 + pu * 42 + Math.sin(pu * TAU * 1.5 + i) * 1.8;
      const y = 20 + pu * 29 + Math.sin(pu * TAU + i * 0.8) * 3.8 + p.off * 0.65;
      const ang = pu * TAU * (i % 2 === 0 ? 1 : -1) + i * 0.9;
      const flip = Math.cos(phase * 2 + i * 1.3);
      drawPetal(x, y, ang, flip, p.sc, flip < 0);
    }

    // Crisp 1px deep berry-plum outline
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
return petalswirl_16bit;
},
function(){
const lightningchain_16bit = (() => {
  // 電撃鎖　12fps・36コマ
  const S = 70;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [16, 22, 56],      // 1: deep indigo outline
    [28, 56, 134],     // 2: dark cobalt link shade
    [54, 122, 226],    // 3: electric blue link body
    [108, 214, 255],   // 4: bright cyan charge
    [198, 246, 255],   // 5: pale ice lightning
    [255, 255, 255],   // 6: pure white bolt & flash
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r * r) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  function sharpSeg(x0, y0, x1, y1, c) {
    const d = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.8));
    for (let i = 0; i <= d; i++) {
      const f = i / d;
      setPx(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, c);
    }
  }

  function drawLink(cx, cy, ang, edgeOn, energy) {
    const cs = Math.cos(ang), sn = Math.sin(ang);
    if (edgeOn) {
      // Narrow connecting link seen edge-on (crystal-clear chain readability!)
      for (let k = -4.5; k <= 4.5; k += 0.6) {
        const px0 = cx + k * cs;
        const py0 = cy + k * sn;
        disc(px0, py0, 1.5, 2);
        disc(px0, py0 - 0.3, 0.95, energy > 0.5 ? 6 : 4);
      }
      return;
    }
    const rx = 5.4, ry = 3.8;
    const steps = 42;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * TAU;
      const lx = Math.cos(a) * rx;
      const ly = Math.sin(a) * ry;
      const px0 = cx + lx * cs - ly * sn;
      const py0 = cy + lx * sn + ly * cs;
      disc(px0, py0, 1.45, 2);
      disc(px0, py0, 0.95, energy > 0.6 ? 6 : (Math.sin(a) < 0 ? 4 : 3));
      if (energy > 0.45 && Math.sin(a) < 0.1) setPx(px0, py0, 6);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const pulsePos = u < 0.5 ? (u * 2) : (2 - u * 2);
    const linkCount = 7;
    const pts = [];
    for (let i = 0; i < linkCount; i++) {
      const f = i / (linkCount - 1);
      const lx = 12 + f * 46; // 12..58 -> keeps occ ~85%!
      const ly = 35 + Math.sin(f * TAU - phase) * 8.0;
      const slope = Math.cos(f * TAU - phase) * 0.4;
      pts.push([lx, ly, Math.atan(slope), f]);
    }

    // 1. Crisp interlocking chain links (edge-on first, then oval links cleanly on top)
    for (let i = 0; i < pts.length; i++) {
      if ((i & 1) === 1) {
        const [lx, ly, ang, f] = pts[i];
        drawLink(lx, ly, ang, true, Math.exp(-Math.pow((f - pulsePos) / 0.22, 2)));
      }
    }
    for (let i = 0; i < pts.length; i++) {
      if ((i & 1) === 0) {
        const [lx, ly, ang, f] = pts[i];
        drawLink(lx, ly, ang, false, Math.exp(-Math.pow((f - pulsePos) / 0.22, 2)));
      }
    }

    // 2. Single crisp zigzag electric arc leaping above/below charged segment!
    const seed = Math.floor(t / 2) * 2.3;
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0, , f0] = pts[i];
      const [x1, y1, , f1] = pts[i + 1];
      const energy = Math.exp(-Math.pow(((f0 + f1) * 0.5 - pulsePos) / 0.26, 2));
      if (energy < 0.12 && (i + Math.floor(t / 3)) % 2 === 1) continue;
      const sign = ((i + Math.floor(t / 3)) & 1) === 0 ? -1 : 1;
      const mx = (x0 + x1) * 0.5;
      const my = (y0 + y1) * 0.5 + sign * (5.2 + energy * 3.5 + Math.sin(seed + i * 3) * 1.4);
      sharpSeg(x0, y0, mx, my, energy > 0.35 ? 6 : 4);
      sharpSeg(mx, my, x1, y1, energy > 0.35 ? 6 : 4);
    }

    // 3. Sharp white spark needles erupting from active link
    const act = pts[Math.round(pulsePos * (pts.length - 1))];
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU + t * 0.65;
      const r1 = 5.5, r2 = 10.0 + (k % 2) * 2.5;
      sharpSeg(
        act[0] + Math.cos(a) * r1, act[1] + Math.sin(a) * r1,
        act[0] + Math.cos(a) * r2, act[1] + Math.sin(a) * r2,
        k % 2 === 0 ? 6 : 5
      );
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
return lightningchain_16bit;
}
]);
