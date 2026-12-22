window.pixelBatch("3301-16bit",[
function(){
const spinningslash_16bit = (() => {
  // 回転斬りの軌跡　12fps・36コマ
  const S = 72;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [18, 28, 52],      // 1: deep navy outline
    [28, 74, 128],     // 2: deep cobalt outer trail
    [46, 134, 204],    // 3: crisp azure mid band
    [98, 206, 246],    // 4: vivid cyan edge
    [194, 244, 255],   // 5: icy silver-cyan
    [234, 248, 255],   // 6: bright silver-white
    [255, 255, 255],   // 7: pure white blade core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 3 || ix >= S - 3 || iy < 3 || iy >= S - 3) return;
    if (c > grid[iy * S + ix]) grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  function star(cx, cy, len, cCore, cArm) {
    const ix = Math.round(cx), iy = Math.round(cy);
    disc(ix, iy, 1.5, cCore);
    for (let k = -len; k <= len; k++) {
      const c = Math.abs(k) < len * 0.45 ? cCore : cArm;
      setPx(ix + k, iy, c);
      setPx(ix, iy + k, c);
    }
    const dl = Math.floor(len * 0.45);
    for (let k = -dl; k <= dl; k++) {
      setPx(ix + k, iy + k, cArm);
      setPx(ix + k, iy - k, cArm);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    const cx = 35.5;
    const cy = 35.5;
    const headA = u * TAU - 0.6;
    const rx = 24.0;
    const ry = 16.0;

    // Secondary thin inner slipstream echo
    const innerSteps = 100;
    for (let i = 0; i <= innerSteps; i++) {
      const p = i / innerSteps; // 0 = tail, 1 = head
      const a = headA - (1 - p) * TAU * 0.72;
      const depth = Math.sin(a);
      const rScale = 0.68 + 0.04 * Math.sin(p * 6);
      const x = cx + Math.cos(a) * rx * rScale;
      const y = cy + Math.sin(a) * ry * rScale - depth * 1.2;
      const w = 1.6 * Math.sin(p * Math.PI * 0.85);
      if (w < 0.35) continue;
      disc(x, y, w, 2);
      if (p > 0.45) disc(x, y, Math.max(0.4, w * 0.65), 4);
      if (p > 0.72) setPx(x, y, 6);
    }

    // Main horizontal razor-sharp 360-degree circular slash ribbon
    const steps = 180;
    for (let i = 0; i <= steps; i++) {
      const p = i / steps; // 0 = tapering tail end, 1 = rushing blade tip
      const a = headA - (1 - p) * TAU * 0.94;
      const cos = Math.cos(a);
      const sin = Math.sin(a);
      const x = cx + cos * rx;
      const y = cy + sin * ry;
      // Front half slightly thicker for 3D horizontal depth
      const persp = 0.82 + (sin + 1) * 0.19;
      const env = p < 0.86
        ? Math.pow(p / 0.86, 0.85)
        : Math.sin(((1 - p) / 0.14) * Math.PI * 0.5);
      const w = (0.7 + 4.3 * env) * persp;
      if (w < 0.4) continue;

      disc(x, y, w, p > 0.25 ? 2 : 2);
      if (w > 0.9) {
        disc(x + cos * 0.6, y + sin * 0.4, w * 0.82, p > 0.18 ? 3 : 2);
      }
      if (w > 1.0 && p > 0.16) {
        disc(x + cos * 1.0, y + sin * 0.6, w * 0.66, 4);
      }
      if (p > 0.32 && w > 0.9) {
        disc(x + cos * 1.2, y + sin * 0.7, w * 0.48, 5);
      }
      if (p > 0.50 && w > 0.8) {
        disc(x + cos * 1.4, y + sin * 0.75, Math.max(0.45, w * 0.34), 6);
      }
      if (p > 0.66) {
        disc(x + cos * 1.6, y + sin * 0.85, Math.max(0.45, w * 0.24), 7);
      }
    }

    // Crisp outer razor highlight arc near leading edge
    for (let i = 0; i <= 40; i++) {
      const p = i / 40;
      const a = headA - (1 - p) * 1.35;
      const x = cx + Math.cos(a) * (rx + 2.8 * (0.4 + 0.6 * p));
      const y = cy + Math.sin(a) * (ry + 1.8 * (0.4 + 0.6 * p));
      setPx(x, y, p > 0.4 ? 7 : 5);
      if (p > 0.65) setPx(x + Math.cos(a), y + Math.sin(a), 6);
    }

    // Bright glint star at the speeding blade tip
    const hx = cx + Math.cos(headA) * rx;
    const hy = cy + Math.sin(headA) * ry;
    const glintLen = 4 + Math.round(2 * (0.5 + 0.5 * Math.sin(u * TAU * 3)));
    star(hx, hy, glintLen, 7, 5);

    // Trailing silver-cyan spark shards flung tangentially off the slash ring
    const sparks = [
      { lag: 0.22, dr: 2.2, dy: -1.5, s: 1 },
      { lag: 0.45, dr: 2.0, dy: 2.0, s: 0 },
      { lag: 0.70, dr: 2.6, dy: -1.0, s: 1 },
      { lag: 0.96, dr: 1.9, dy: 1.4, s: 0 },
      { lag: 1.28, dr: 2.4, dy: -1.8, s: 0 },
      { lag: 1.60, dr: 1.8, dy: 0.9, s: 0 },
      { lag: 2.05, dr: 1.6, dy: -1.0, s: 0 },
    ];
    for (let i = 0; i < sparks.length; i++) {
      const sp = sparks[i];
      const pulse = (u * 3 + i * 0.19) % 1;
      const a = headA - sp.lag - pulse * 0.28;
      const rOff = sp.dr + pulse * 1.4;
      const sx = cx + Math.cos(a) * (rx + rOff);
      const sy = cy + Math.sin(a) * (ry + rOff * 0.65) + sp.dy;
      const c = pulse < 0.45 ? 7 : pulse < 0.75 ? 5 : 4;
      setPx(sx, sy, c);
      if (sp.s && pulse < 0.5) {
        setPx(sx + 1, sy, 5);
        setPx(sx, sy - 1, 5);
      }
    }

    // Center subtle wind-swirl ring dots to tie the horizontal spin plane
    for (let k = 0; k < 6; k++) {
      const a = headA + k * (TAU / 6);
      const x = cx + Math.cos(a) * 11;
      const y = cy + Math.sin(a) * 6.5;
      setPx(x, y, k % 2 === 0 ? 5 : 4);
      setPx(x + Math.cos(a + 0.12) * 1.4, y + Math.sin(a + 0.12) * 0.9, 3);
    }

    // 1px deep navy outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return spinningslash_16bit;
},
function(){
const upperslash_16bit = (() => {
  // 斬り上げの弧　12fps・36コマ
  const S = 72;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [14, 22, 54],      // 1: deep indigo outline
    [22, 52, 138],     // 2: royal shadow blue
    [36, 102, 214],    // 3: cobalt mid blue
    [82, 174, 250],    // 4: vivid sky cyan
    [176, 226, 255],   // 5: pale azure glow
    [232, 246, 255],   // 6: frosty white
    [255, 255, 255],   // 7: pure white core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 3 || ix >= S - 3 || iy < 3 || iy >= S - 3) return;
    if (c > grid[iy * S + ix]) grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  function flare(cx, cy, len, c0, c1) {
    const ix = Math.round(cx), iy = Math.round(cy);
    disc(ix, iy, 1.8, c0);
    for (let k = -len; k <= len; k++) {
      const c = Math.abs(k) <= len * 0.45 ? c0 : c1;
      setPx(ix + k, iy, c);
      setPx(ix, iy + k, c);
    }
    const d = Math.floor(len * 0.55);
    for (let k = -d; k <= d; k++) {
      setPx(ix + k, iy + k, c1);
      setPx(ix + k, iy - k, c1);
    }
  }

  function arcPoint(s) {
    // Sweeps sharply from bottom-left (16, 56) bowing down-right toward top-right (55, 14)
    const x = 15 + s * 40 + Math.sin(s * Math.PI) * 14.5;
    const y = 57 - s * 43 + Math.sin(s * Math.PI) * 10.5;
    return [x, y];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Start at bright full-height slash at frame 0, then fade/restart rising cleanly
    const u = (t / N + 0.52) % 1;
    grid.fill(0);

    // Phase: 0..0.55 rapid rise, 0.55..0.82 tip flare & hold, 0.82..1.0 thin fade
    const headS = Math.min(1.0, u / 0.50);
    const tailS = u < 0.25 ? 0 : Math.min(0.86, Math.pow((u - 0.25) / 0.75, 1.35) * 0.88);
    const widthScale = u < 0.55 ? 0.92 + 0.22 * (u / 0.55) : Math.max(0.36, 1.14 - (u - 0.55) * 1.7);

    // Always keep base crescent faintly anchored in silhouette so occ stays balanced and loop feels snappy
    const steps = 150;
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      // Ghost echo trailing behind
      const [gx, gy] = arcPoint(s);
      if (s >= 0.02 && s <= 0.96) {
        const gEnv = Math.sin(s * Math.PI);
        const gw = 1.6 * gEnv;
        if (gw > 0.45) {
          disc(gx - 3.0, gy - 2.0, gw, 2);
          if (gEnv > 0.35) setPx(gx - 3.0, gy - 2.0, 3);
        }
      }

      if (s < tailS || s > headS) continue;
      const span = Math.max(0.18, headS - tailS);
      const p = (s - tailS) / span; // 0 tail -> 1 tip
      const [x, y] = arcPoint(s);
      const env = Math.sin(Math.pow(p, 0.72) * Math.PI * 0.92);
      const w = (0.7 + 6.4 * env * widthScale) * (0.55 + 0.45 * Math.sin(s * Math.PI * 0.8 + 0.25));
      if (w < 0.4) continue;

      disc(x, y, w, 2);
      if (w > 1.0) disc(x + 0.9, y + 0.6, w * 0.80, 3);
      if (w > 1.2) disc(x + 1.5, y + 1.0, w * 0.62, 4);
      if (w > 1.1 && p > 0.16) disc(x + 2.0, y + 1.1, w * 0.46, 5);
      if (w > 0.9 && p > 0.34) disc(x + 2.2, y + 1.2, w * 0.34, 6);
      if (p > 0.52) disc(x + 2.4, y + 1.3, Math.max(0.45, w * 0.24), 7);
    }

    // Secondary crisp upper inner energy streak
    for (let i = 0; i <= 70; i++) {
      const s = 0.08 + (i / 70) * 0.84;
      if (s > headS || s < tailS * 0.8) continue;
      const [x, y] = arcPoint(s);
      const nx = x - 3.6 - Math.sin(s * Math.PI) * 3.0;
      const ny = y - 2.6 - Math.sin(s * Math.PI) * 2.0;
      const p = (s - tailS * 0.8) / Math.max(0.2, headS - tailS * 0.8);
      setPx(nx, ny, p > 0.55 ? 6 : 4);
      if (p > 0.4 && i % 2 === 0) setPx(nx - 1, ny - 1, 3);
    }

    // Brilliant flash flare at tip (strongest right when reaching upper-right)
    const [tx, ty] = arcPoint(headS);
    const tipBoost = u >= 0.42 && u <= 0.78
      ? Math.sin(((u - 0.42) / 0.36) * Math.PI)
      : 0.22;
    const flen = Math.round(4 + tipBoost * 5.5);
    flare(tx, ty, flen, 7, tipBoost > 0.45 ? 5 : 4);

    // Rising cobalt & white sparks trailing off the upward arc
    for (let i = 0; i < 8; i++) {
      const su = (u * 1.5 + i * 0.13) % 1;
      const s = 0.08 + (i / 8) * 0.82;
      const [bx, by] = arcPoint(s);
      const sx = bx - 5 + (i % 3) * 4 + su * 4;
      const sy = by - su * 6;
      const c = su < 0.35 ? 7 : su < 0.65 ? 5 : 3;
      setPx(sx, sy, c);
      if (su < 0.3 && i % 2 === 0) setPx(sx + 1, sy, 5);
    }

    // 1px deep indigo outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return upperslash_16bit;
},
function(){
const flameslash_16bit = (() => {
  // 炎を纏う斬撃　12fps・36コマ
  const S = 72;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [46, 12, 16],      // 1: dark maroon-black outline
    [122, 18, 22],     // 2: deep crimson edge
    [196, 36, 24],     // 3: blazing crimson
    [238, 86, 24],     // 4: vivid flame orange
    [252, 152, 34],    // 5: bright amber
    [255, 214, 68],    // 6: golden flame core
    [255, 246, 164],   // 7: hot pale yellow
    [255, 255, 238],   // 8: incandescent white-gold
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    if (c > grid[iy * S + ix]) grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  function arcPoint(s) {
    // Sweeping razor diagonal arc top-left (14, 15) -> bottom-right (57, 57) bowing strongly outward
    const x = 13 + s * 44 + Math.sin(s * Math.PI) * 12.5;
    const y = 14 + s * 43 - Math.sin(s * Math.PI) * 12.5;
    return [x, y];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N + 0.50) % 1;
    const phase = (t / N) * TAU;
    grid.fill(0);

    // Wild sweeping crimson & orange flame licks trailing backward-upward from the blade edge
    for (let i = 0; i < 10; i++) {
      const s = 0.08 + i * 0.082;
      const [bx, by] = arcPoint(s);
      const flick = Math.sin(phase * 3 + i * 1.7);
      const arch = Math.sin(s * Math.PI);
      const len = 6 + arch * 12 + flick * 2.8;
      const steps = Math.ceil(len * 1.3);
      for (let j = 0; j <= steps; j++) {
        const v = j / Math.max(1, steps);
        const fx = bx - v * (len * 0.92) + Math.sin(v * 5.0 - phase * 3 + i) * 2.0 * v;
        const fy = by - v * (len * 0.18) - Math.sin(v * 3.0) * 1.6 + v * (len * 0.35);
        const r = Math.pow(1 - v, 0.72) * (2.6 + arch * 1.3);
        const c = v < 0.2 ? 6 : v < 0.42 ? 5 : v < 0.65 ? 4 : v < 0.85 ? 3 : 2;
        if (r > 0.35) disc(fx, fy, r, c);
      }
    }

    // Razor crescent fire-blade sweeping top-left to bottom-right
    const pulse = 0.5 + 0.5 * Math.cos(phase);
    const headS = Math.min(1.0, 0.76 + pulse * 0.24);
    const steps = 160;
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      if (s > headS) continue;
      const p = s / Math.max(0.2, headS);
      const [x, y] = arcPoint(s);
      // Taper sharply to razor needles at both ends!
      const env = Math.sin(Math.pow(p, 0.78) * Math.PI);
      const w = Math.pow(env, 0.92) * 5.8;
      if (w < 0.38) continue;

      disc(x, y, w, 2);
      if (w > 0.9) disc(x + 0.6, y - 0.5, w * 0.80, 3);
      if (w > 1.0) disc(x + 1.2, y - 1.0, w * 0.62, 4);
      if (w > 1.0) disc(x + 1.6, y - 1.3, w * 0.44, 5);
      if (p > 0.18 && p < 0.92) disc(x + 2.0, y - 1.6, Math.max(0.45, w * 0.30), 6);
      if (p > 0.38 && p < 0.90) disc(x + 2.2, y - 1.8, Math.max(0.45, w * 0.20), p > 0.55 ? 8 : 7);
    }

    // Leading razor-sharp incandescent flame spark at head tip
    const [hx, hy] = arcPoint(headS);
    const fl = 3 + Math.round(pulse * 3);
    for (let k = -fl; k <= fl; k++) {
      setPx(hx + k, hy, Math.abs(k) <= 1 ? 8 : 6);
      setPx(hx, hy + k, Math.abs(k) <= 1 ? 8 : 6);
    }

    // Scattered crisp orange embers trailing behind the fiery slash
    for (let i = 0; i < 8; i++) {
      const ep = (u * 2 + i * 0.14) % 1;
      const s = 0.12 + i * 0.10;
      const [bx, by] = arcPoint(s);
      const ex = bx - (6 + ep * 12) + (i % 3) * 2;
      const ey = by + (i % 2 ? -5 : 5) * ep - ep * 3;
      setPx(ex, ey, ep < 0.35 ? 7 : ep < 0.68 ? 5 : 3);
      if (ep < 0.3 && i % 2 === 0) setPx(ex - 1, ey, 4);
    }

    // 1px deep maroon-black outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return flameslash_16bit;
},
function(){
const frostslash_16bit = (() => {
  // 氷結の斬撃　12fps・36コマ
  const S = 72;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [16, 30, 56],      // 1: deep frost-navy outline
    [34, 88, 148],     // 2: glacial deep blue
    [62, 152, 222],    // 3: icy sapphire mid
    [124, 212, 250],   // 4: crisp ice cyan
    [194, 240, 255],   // 5: pale frost crystal
    [232, 250, 255],   // 6: near-white ice rim
    [255, 255, 255],   // 7: pure white glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    if (c > grid[iy * S + ix]) grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  function crystal(cx, cy, ang, len, wid) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = -sa, ny = ca;
    const steps = Math.ceil(len * 1.6);
    for (let i = -steps; i <= steps; i++) {
      const p = i / steps;
      const w = (1 - Math.abs(p)) * wid;
      const wi = Math.ceil(w);
      for (let j = -wi; j <= wi; j++) {
        const px = cx + ca * p * len + nx * j;
        const py = cy + sa * p * len + ny * j;
        const c = j < 0 ? 7 : Math.abs(j) < w * 0.5 ? 5 : 3;
        setPx(px, py, c);
      }
    }
  }

  function arcPoint(s) {
    // Sleek sweeping left-to-right glacial blade crescent
    const x = 10 + s * 52;
    const y = 41 - Math.sin(s * Math.PI) * 16 - s * 4;
    return [x, y];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const flash = Math.cos(phase) * 0.5 + 0.5;
    const headS = Math.min(1.0, 0.80 + flash * 0.20);
    const tailS = Math.max(0.0, (1 - flash) * 0.14);

    // Sweeping razor-clean ice slash crescent (sleek wide front, crisp sharp horns)
    const steps = 170;
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      if (s < tailS || s > headS) continue;
      const p = (s - tailS) / Math.max(0.2, headS - tailS);
      const [x, y] = arcPoint(s);
      const arch = Math.sin(Math.pow(p, 0.8) * Math.PI);
      const w = Math.pow(arch, 0.9) * (6.2 + flash * 1.4);
      if (w < 0.36) continue;

      disc(x, y, w, 2);
      if (w > 0.9) disc(x, y - 0.7, w * 0.80, 3);
      if (w > 1.0) disc(x + 0.3, y - 1.2, w * 0.62, 4);
      if (w > 0.9) disc(x + 0.5, y - 1.6, w * 0.44, 5);
      if (p > 0.14 && p < 0.94) disc(x + 0.6, y - 1.9, Math.max(0.42, w * 0.28), 7);
    }

    // Crisp trailing cold mist wake lines inside the arc curve
    for (let k = 0; k < 2; k++) {
      for (let i = 0; i <= 50; i++) {
        const s = 0.10 + (i / 50) * 0.72;
        const [bx, by] = arcPoint(s);
        const yOff = 6.5 + k * 4.5 + Math.sin(s * 9 - phase * 2) * 1.2;
        setPx(bx, by + yOff, k === 0 ? 5 : 4);
      }
    }

    // Leading tip bright cross glint
    const [tx, ty] = arcPoint(headS);
    const gl = 4 + Math.round(flash * 4);
    for (let k = -gl; k <= gl; k++) {
      setPx(tx + k, ty, Math.abs(k) < gl * 0.4 ? 7 : 5);
      setPx(tx, ty + k, Math.abs(k) < gl * 0.4 ? 7 : 5);
    }

    // Asymmetric sharp diamond ice crystals crackling off the rim!
    const shards = [
      { s: 0.22, vx: -5, vy: -12, a: -0.9, l: 4.5, w: 2.0 },
      { s: 0.38, vx: -2, vy: 13,  a: 0.6,  l: 3.6, w: 1.7 },
      { s: 0.52, vx: 3,  vy: -14, a: -0.4, l: 4.8, w: 2.2 },
      { s: 0.68, vx: 6,  vy: 12,  a: 0.9,  l: 3.8, w: 1.8 },
      { s: 0.80, vx: 8,  vy: -11, a: -0.7, l: 3.4, w: 1.6 },
    ];
    for (let i = 0; i < shards.length; i++) {
      const sh = shards[i];
      const sp = (u * 2 + i * 0.20) % 1;
      const sx = arcPoint(sh.s)[0] + sh.vx * (0.4 + sp * 0.6);
      const sy = arcPoint(sh.s)[1] + sh.vy * (0.4 + sp * 0.6);
      crystal(sx, sy, sh.a + sp * 0.5, sh.l * (1 - sp * 0.35), sh.w);
    }

    // Tiny frost sparkle diamonds
    for (let i = 0; i < 6; i++) {
      const sp = (u * 3 + i * 0.17) % 1;
      const x = 14 + i * 9;
      const y = (i % 2 ? 48 : 16) + Math.sin(phase * 2 + i) * 3;
      setPx(x, y, sp < 0.5 ? 7 : 5);
    }

    // 1px deep frost-navy outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return frostslash_16bit;
},
function(){
const thunderslash_16bit = (() => {
  // 雷光の疾風斬撃　12fps・36コマ
  const S = 72;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [32, 22, 16],      // 1: dark bronze-black outline
    [138, 76, 16],     // 2: deep amber edge
    [224, 152, 22],    // 3: rich electric gold
    [252, 212, 42],    // 4: vivid electric yellow
    [255, 246, 134],   // 5: bright lemon bolt
    [176, 226, 255],   // 6: electric cyan-white spark
    [255, 255, 255],   // 7: blazing pure white bolt
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    if (c > grid[iy * S + ix]) grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  function bolt(pts, r, cOut, cMid, cCore) {
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const d = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.6));
      for (let j = 0; j <= d; j++) {
        const p = j / d;
        const x = x0 + (x1 - x0) * p;
        const y = y0 + (y1 - y0) * p;
        disc(x, y, r, cOut);
        if (cMid && r > 0.8) disc(x, y, r * 0.72, cMid);
        if (cCore) disc(x, y, Math.max(0.4, r * 0.42), cCore);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const step = (t / 3) | 0;
    const pulse = Math.cos(u * TAU) * 0.5 + 0.5;
    grid.fill(0);

    // Thin razor-sharp diagonal wind-slash streak behind lightning
    const steps = 130;
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      const x = 58 - s * 44;
      const y = 13 + s * 45;
      const w = Math.sin(s * Math.PI) * 2.5 * (0.75 + 0.35 * pulse);
      disc(x, y, Math.max(0.4, w), 2);
      if (w > 0.8) disc(x, y, w * 0.65, 4);
      if (w > 1.0) setPx(x, y, 7);
    }

    // Two fierce crisscrossing jagged yellow-white lightning ribbons slicing diagonally!
    const mainPts = [];
    for (let i = 0; i <= 8; i++) {
      const s = i / 8;
      const bx = 59 - s * 46;
      const by = 13 + s * 46;
      const edge = (i === 0 || i === 8) ? 0 : 1;
      const jit = (i % 2 === 0 ? 1 : -1) * (5.8 + Math.sin(step * 2.5 + i) * 2.6) * edge;
      mainPts.push([bx + jit * 0.7, by + jit * 0.7]);
    }
    bolt(mainPts, 2.1 + pulse * 0.5, 3, 5, 7);

    // Secondary thinner crackling electric echo ribbon
    const subPts = [];
    for (let i = 0; i <= 8; i++) {
      const s = i / 8;
      const bx = 59 - s * 46;
      const by = 13 + s * 46;
      const edge = (i === 0 || i === 8) ? 0 : 1;
      const jit = (i % 2 === 0 ? -1 : 1) * (4.2 + Math.cos(step * 3.1 + i * 1.4) * 2.0) * edge;
      subPts.push([bx + jit * 0.7, by + jit * 0.7]);
    }
    bolt(subPts, 1.0, 4, 6, 7);

    // Sharp electric forks snapping off vertices
    for (let k = 1; k <= 6; k += 2) {
      const p = mainPts[k];
      const dir = k % 4 === 1 ? -1 : 1;
      const mx = p[0] + dir * 7;
      const my = p[1] - dir * 5 + Math.sin(step * 3 + k) * 3;
      const ex = mx + dir * 6;
      const ey = my - dir * 4;
      bolt([p, [mx, my], [ex, ey]], 0.95, 3, 5, 7);
    }

    // Center white flash star cross
    const cx = 36, cy = 36;
    const fl = 5 + Math.round(pulse * 5);
    for (let k = -fl; k <= fl; k++) {
      setPx(cx + k, cy, Math.abs(k) <= 2 ? 7 : 5);
      setPx(cx, cy + k, Math.abs(k) <= 2 ? 7 : 5);
    }

    // Crisp jumping spark specks
    for (let i = 0; i < 8; i++) {
      const sp = (u * 3 + i * 0.16) % 1;
      const a = i * (TAU / 8) + step * 0.4;
      const d = 14 + sp * 13;
      setPx(cx + Math.cos(a) * d, cy + Math.sin(a) * d, i % 2 === 0 ? 7 : 6);
    }

    // 1px dark bronze-black outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return thunderslash_16bit;
},
function(){
const darkslash_16bit = (() => {
  // 漆黒の闇斬撃　12fps・36コマ
  const S = 72;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [14, 8, 22],       // 1: obsidian outline
    [28, 16, 46],      // 2: abyss black-violet core
    [60, 26, 94],      // 3: dark plum mid
    [112, 46, 162],    // 4: vivid shadow violet
    [152, 22, 52],     // 5: deep crimson edge shadow
    [224, 38, 72],     // 6: bright ominous crimson rim
    [255, 134, 154],   // 7: razor pale-rose glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 3 || ix >= S - 3 || iy < 3 || iy >= S - 3) return;
    grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  function arcPoint(s) {
    // Sweeping from left (10, 42) across to right (62, 30), curving prominently upward
    const x = 10 + s * 52;
    const y = 42 - Math.sin(s * Math.PI) * 16 - s * 12;
    return [x, y];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    // Trailing dark purple smoke puffs peeling backward off the slash wake
    const puffs = [
      { s: 0.14, oy: 6, r: 3.4 },
      { s: 0.25, oy: 11, r: 4.0 },
      { s: 0.37, oy: 8, r: 3.6 },
      { s: 0.48, oy: 13, r: 4.3 },
      { s: 0.62, oy: 9, r: 3.8 },
      { s: 0.75, oy: 11, r: 3.5 },
      { s: 0.86, oy: 6, r: 2.8 },
    ];
    for (let i = 0; i < puffs.length; i++) {
      const pf = puffs[i];
      const sp = (u + i * 0.16) % 1;
      const [bx, by] = arcPoint(pf.s);
      const px = bx - sp * 4.5 + Math.sin(phase + i * 1.3) * 1.4;
      const py = by + pf.oy + sp * 7.5;
      const r = pf.r * (0.65 + 0.42 * Math.sin(sp * Math.PI));
      disc(px, py, r, 3);
      if (r > 1.6) disc(px + 0.4, py - 0.5, r * 0.68, 4);
      if (r > 2.2 && sp < 0.6) disc(px - 0.3, py + 0.6, r * 0.45, 2);
    }

    // Sweeping dark slash body (black-violet interior with thin glowing crimson rim trim!)
    const pulse = Math.cos(phase) * 0.5 + 0.5;
    const headS = Math.min(1.0, 0.80 + pulse * 0.20);
    const tailS = Math.max(0.0, (1 - pulse) * 0.12);
    const steps = 170;

    // Pass 1: thin glowing crimson rim on leading edge
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      if (s < tailS || s > headS) continue;
      const p = (s - tailS) / Math.max(0.2, headS - tailS);
      const [x, y] = arcPoint(s);
      const w = (0.8 + 6.8 * Math.pow(Math.sin(p * Math.PI), 0.72)) * (0.85 + 0.18 * pulse);
      disc(x + 0.6, y - 0.9, w + 1.0, 5);
      disc(x + 0.9, y - 1.3, w * 0.88, 6);
    }

    // Pass 2: ominous obsidian black-violet interior carving out the blade crescent
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      if (s < tailS || s > headS) continue;
      const p = (s - tailS) / Math.max(0.2, headS - tailS);
      const [x, y] = arcPoint(s);
      const w = (0.5 + 5.7 * Math.pow(Math.sin(p * Math.PI), 0.72)) * (0.85 + 0.18 * pulse);
      if (w < 0.4) continue;
      disc(x - 0.2, y + 0.4, w, 3);
      if (w > 1.0) disc(x - 0.3, y + 0.6, w * 0.76, 2);
      if (w > 1.6 && p > 0.24 && p < 0.82) {
        setPx(x - 0.5, y + w * 0.45, 4);
      }
    }

    // Pass 3: razor-thin crimson & rose gleam along the very front edge of the crescent
    for (let i = 0; i <= 90; i++) {
      const s = 0.06 + (i / 90) * 0.88;
      if (s < tailS || s > headS) continue;
      const [x, y] = arcPoint(s);
      const arch = Math.sin(s * Math.PI);
      const rx = x + 0.8;
      const ry = y - arch * 5.2 - 1.8;
      setPx(rx, ry, s > 0.45 && s < 0.92 && pulse > 0.3 ? 7 : 6);
    }

    // Tip crimson glint flare
    const [tx, ty] = arcPoint(headS);
    const gl = 3 + Math.round(pulse * 3);
    for (let k = -gl; k <= gl; k++) {
      setPx(tx + k, ty, Math.abs(k) <= 1 ? 7 : 6);
      setPx(tx, ty + k, Math.abs(k) <= 1 ? 7 : 6);
    }

    // Floating tiny crimson-violet embers rising softly off the edge
    for (let i = 0; i < 6; i++) {
      const sp = (u * 2 + i * 0.19) % 1;
      const s = 0.18 + i * 0.13;
      const [bx, by] = arcPoint(s);
      setPx(bx - sp * 3, by - 8 - sp * 8, sp < 0.45 ? 7 : sp < 0.75 ? 6 : 4);
    }

    // 1px deep obsidian outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return darkslash_16bit;
},
function(){
const hammercrush_16bit = (() => {
  // 重撃の粉砕衝撃　12fps・36コマ
  const S = 72;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [34, 24, 24],      // 1: dark stone-black outline
    [92, 82, 78],      // 2: stone shadow slate-brown
    [138, 126, 118],   // 3: stone mid gray-brown
    [194, 182, 168],   // 4: lit stone chip bevel
    [224, 124, 26],    // 5: impact orange-gold
    [255, 206, 68],    // 6: bright shockwave gold
    [255, 244, 162],   // 7: pale flash yellow
    [255, 255, 255],   // 8: pure white core burst
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  function spike(cx, cy, ang, r0, r1, wBase, cEdge, cMid, cCore) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = -sa, ny = ca;
    const len = Math.max(1, r1 - r0);
    const steps = Math.ceil(len * 1.6);
    for (let i = 0; i <= steps; i++) {
      const p = i / steps;
      const r = r0 + len * p;
      const hw = wBase * (1 - p * 0.92);
      const hwi = Math.ceil(hw);
      for (let j = -hwi; j <= hwi; j++) {
        const px = cx + ca * r + nx * j;
        const py = cy + sa * r + ny * j;
        const ratio = Math.abs(j) / Math.max(0.5, hw);
        const c = ratio < 0.35 && p < 0.8 ? cCore : ratio < 0.72 ? cMid : cEdge;
        setPx(px, py, c);
      }
    }
  }

  function rockChip(cx, cy, r, rot) {
    const ri = Math.ceil(r + 1);
    const cr = Math.cos(rot), sr = Math.sin(rot);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const lx = dx * cr + dy * sr;
        const ly = -dx * sr + dy * cr;
        // Faceted chunky pebble shape
        if (Math.abs(lx) * 0.9 + Math.abs(ly) * 1.15 <= r * 1.25 && Math.hypot(lx, ly) <= r * 1.1) {
          const c = (dx < 0 && dy < 0) ? 4 : (dx > 0.6 || dy > 0.6) ? 2 : 3;
          setPx(cx + dx, cy + dy, c);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    // Explosive burst outward then recoil back to core smoothly
    const burst = Math.sin(u * TAU * 0.5) * 0.5 + 0.5;
    const pulse = u < 0.45
      ? Math.sin((u / 0.45) * Math.PI * 0.5)
      : 1 - Math.pow((u - 0.45) / 0.55, 1.2) * 0.65;
    grid.fill(0);

    const cx = 35.5;
    const cy = 35.5;

    // Expanding shockwave ring segments
    const ringR = 11 + pulse * 14.5;
    const segs = 120;
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * TAU;
      if (((i / 10) | 0) % 2 === 1 && pulse > 0.65 && (i % 10) < 2) continue;
      const x = cx + Math.cos(a) * ringR;
      const y = cy + Math.sin(a) * ringR;
      const w = 1.6 + (1 - pulse * 0.5) * 1.4;
      disc(x, y, w, 5);
      disc(x, y, Math.max(0.5, w * 0.65), 6);
      if (w > 1.2) setPx(x, y, 7);
    }

    // 10 radial sharp yellow-white impact spikes bursting from core
    const rays = 10;
    for (let k = 0; k < rays; k++) {
      const a = (k / rays) * TAU + (k % 2) * 0.08 + 0.15;
      const long = k % 2 === 0;
      const r0 = 3 + pulse * 2.5;
      const r1 = (long ? 22 : 16) + pulse * (long ? 7.5 : 5.5);
      const wb = long ? 3.2 : 2.3;
      spike(cx, cy, a, r0, r1, wb, 5, 6, pulse < 0.65 ? 8 : 7);
    }

    // Central blinding white-gold flash nucleus
    const coreR = 5.5 + (1 - pulse * 0.35) * 3.8;
    disc(cx, cy, coreR, 5);
    disc(cx, cy, coreR * 0.80, 6);
    disc(cx, cy, coreR * 0.58, 7);
    disc(cx, cy, coreR * 0.36, 8);

    // Flying faceted pebble / stone chips scattering outward and recoiling back
    const chips = [
      { a: -2.4, d0: 14, d1: 26, r: 3.4 },
      { a: -0.9, d0: 15, d1: 27, r: 3.1 },
      { a: -0.15, d0: 14, d1: 26, r: 2.9 },
      { a: 0.72, d0: 15, d1: 27, r: 3.6 },
      { a: 1.65, d0: 14, d1: 25, r: 3.2 },
      { a: 2.52, d0: 15, d1: 26, r: 3.3 },
      { a: -1.62, d0: 15, d1: 26, r: 2.8 },
    ];
    for (let i = 0; i < chips.length; i++) {
      const ch = chips[i];
      const dist = ch.d0 + (ch.d1 - ch.d0) * (0.2 + 0.8 * pulse);
      const x = cx + Math.cos(ch.a) * dist;
      const y = cy + Math.sin(ch.a) * dist;
      rockChip(x, y, ch.r, ch.a + u * TAU * (i % 2 ? 1 : -1));
    }

    // Crisp 1px dark earth-black outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hammercrush_16bit;
},
function(){
const counterburst_16bit = (() => {
  // 反撃の衝撃波　12fps・36コマ
  const S = 72;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [16, 26, 52],      // 1: deep steel-navy outline
    [32, 74, 146],     // 2: cobalt shadow wave
    [62, 138, 224],    // 3: crisp azure mid
    [122, 198, 248],   // 4: bright blue-silver
    [196, 234, 255],   // 5: pale steel-ice
    [232, 246, 255],   // 6: frosty silver highlight
    [255, 255, 255],   // 7: pure white spark core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 3 || ix >= S - 3 || iy < 3 || iy >= S - 3) return;
    if (c > grid[iy * S + ix]) grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  function diamondRing(cx, cy, rx, ry, thick, cOuter, cMid, cHi) {
    const x0 = Math.max(3, Math.floor(cx - rx - thick));
    const x1 = Math.min(S - 4, Math.ceil(cx + rx + thick));
    const y0 = Math.max(3, Math.floor(cy - ry - thick));
    const y1 = Math.min(S - 4, Math.ceil(cy + ry + thick));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        // Concave-edged sharp 4-point diamond contour (Manhattan + subtle pinch)
        const nx = Math.abs(x - cx) / Math.max(1, rx);
        const ny = Math.abs(y - cy) / Math.max(1, ry);
        const d = nx + ny + 0.14 * Math.min(nx, ny);
        const dist = Math.abs(d - 1.0) * Math.min(rx, ry);
        if (dist <= thick) {
          const norm = dist / Math.max(0.5, thick);
          const c = norm < 0.34 ? cHi : norm < 0.7 ? cMid : cOuter;
          setPx(x, y, c);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const exp = u < 0.62 ? Math.sin((u / 0.62) * Math.PI * 0.5) : 1 - (u - 0.62) / 0.38 * 0.38;
    const flash = Math.pow(Math.cos(u * TAU) * 0.5 + 0.5, 1.5);
    grid.fill(0);

    const cx = 35.5;
    const cy = 35.5;

    // Outer razor-sharp expanding diamond blue-silver shockwave
    const orx = 18 + exp * 11;
    const ory = 18 + exp * 11;
    diamondRing(cx, cy, orx, ory, 2.2 + (1 - exp * 0.4) * 1.4, 2, 4, exp > 0.4 ? 7 : 6);

    // Inner counter-phase sharp diamond wave
    const irx = 9 + ((exp + 0.38) % 1) * 13;
    diamondRing(cx, cy, irx, irx, 1.8, 2, 3, 5);

    // 4 razor cardinal shock needles stabbing outward along diamond points
    const needleLen = 22 + exp * 7.5;
    for (let k = -Math.round(needleLen); k <= Math.round(needleLen); k++) {
      const p = Math.abs(k) / needleLen;
      const w = (1 - p) * 2.5;
      const c = p < 0.45 ? 7 : p < 0.72 ? 5 : 4;
      disc(cx + k, cy, Math.max(0.45, w), p < 0.85 ? c : 3);
      disc(cx, cy + k, Math.max(0.45, w), p < 0.85 ? c : 3);
    }

    // 4 diagonal secondary silver spikes
    const diagLen = Math.round(11 + exp * 5);
    for (let k = -diagLen; k <= diagLen; k++) {
      const p = Math.abs(k) / diagLen;
      const c = p < 0.4 ? 7 : p < 0.75 ? 4 : 3;
      setPx(cx + k, cy + k, c);
      setPx(cx + k, cy - k, c);
      if (p < 0.5) {
        setPx(cx + k + 1, cy + k, 4);
        setPx(cx + k + 1, cy - k, 4);
      }
    }

    // Blazing blue-white counter spark core
    const cr = 5.2 + flash * 3.0;
    disc(cx, cy, cr, 3);
    disc(cx, cy, cr * 0.78, 5);
    disc(cx, cy, cr * 0.55, 6);
    disc(cx, cy, cr * 0.34, 7);

    // Corner spark chips flying off diamond vertices
    const verts = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (let i = 0; i < 4; i++) {
      const sp = (u * 2 + i * 0.25) % 1;
      const d = 19 + sp * 10;
      const sx = cx + verts[i][0] * d;
      const sy = cy + verts[i][1] * d;
      setPx(sx, sy, sp < 0.5 ? 7 : 5);
      setPx(sx + verts[i][1] * 2, sy + verts[i][0] * 2, 4);
      setPx(sx - verts[i][1] * 2, sy - verts[i][0] * 2, 4);
    }

    // 1px deep steel-navy outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return counterburst_16bit;
},
function(){
const healcircle_16bit = (() => {
  // 治癒の魔法陣　12fps・48コマ
  const S = 72;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [14, 42, 32],      // 1: deep forest outline
    [24, 96, 66],      // 2: deep emerald ring
    [42, 164, 102],    // 3: crisp jade green
    [88, 224, 128],    // 4: vivid heal green
    [172, 248, 152],   // 5: soft lime glow
    [226, 255, 198],   // 6: pale yellow-green highlight
    [255, 255, 244],   // 7: pure healing white
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 3 || ix >= S - 3 || iy < 3 || iy >= S - 3) return;
    if (c > grid[iy * S + ix]) grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  function ellipseRing(cx, cy, rx, ry, thick, cOuter, cInner) {
    const steps = 200;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * TAU;
      const x = cx + Math.cos(a) * rx;
      const y = cy + Math.sin(a) * ry;
      disc(x, y, thick, cOuter);
      if (cInner) disc(x, y, Math.max(0.45, thick * 0.54), cInner);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const cx = 35.5;
    const cy = 41.5; // shifted slightly low so rising green motes balance vertical framing
    const pulse = 0.5 + 0.5 * Math.sin(phase * 2);

    // Oblique double rings (outer emerald/lime ring)
    ellipseRing(cx, cy, 27.5, 16.5, 2.0, 2, 4);
    ellipseRing(cx, cy, 27.5, 16.5, 0.9, 5, pulse > 0.5 ? 7 : 6);

    // Rotating outer tiny glyph ticks around outer ring
    for (let k = 0; k < 12; k++) {
      const a = phase + (k / 12) * TAU;
      const x = cx + Math.cos(a) * 23.2;
      const y = cy + Math.sin(a) * 13.8;
      disc(x, y, 1.35, 3);
      setPx(x, y, k % 2 === 0 ? 7 : 5);
    }

    // Inner counter-rotating ring
    ellipseRing(cx, cy, 19.0, 11.4, 1.6, 2, 4);
    ellipseRing(cx, cy, 19.0, 11.4, 0.7, 6, 7);

    // Counter-rotating petal / floral cross emblem inside the inner circle
    const rotIn = -phase;
    for (let k = 0; k < 4; k++) {
      const a = rotIn + k * (TAU / 4);
      const px = Math.cos(a), py = Math.sin(a);
      const nx = -py, ny = px;
      for (let i = 0; i <= 28; i++) {
        const p = i / 28;
        const r = 1.5 + p * 16.0;
        const w = Math.sin(p * Math.PI) * 3.8;
        const bx = cx + px * r;
        const by = cy + py * r * 0.6;
        disc(bx, by, Math.max(0.5, w * 0.65), 3);
        if (w > 1.2) disc(bx, by, w * 0.44, 5);
        if (w > 1.4 && p > 0.2 && p < 0.85) setPx(bx, by, 7);
        // tiny petal highlight edge
        if (i % 6 === 3 && w > 1.0) setPx(bx + nx * w * 0.3, by + ny * w * 0.18, 6);
      }
    }

    // Center soft floral cross core
    disc(cx, cy, 3.6 + pulse * 0.7, 4);
    disc(cx, cy, 2.4, 6);
    disc(cx, cy, 1.4, 7);

    // Gentle rising yellow-green healing light motes floating upward
    const motes = [
      { ox: -18, oy: 4, sp: 1, off: 0.05, h: 24, big: 1 },
      { ox: -10, oy: -4, sp: 1, off: 0.38, h: 29, big: 0 },
      { ox: -2,  oy: 7, sp: 1, off: 0.68, h: 28, big: 1 },
      { ox: 8,   oy: -5, sp: 1, off: 0.20, h: 27, big: 0 },
      { ox: 17,  oy: 3, sp: 1, off: 0.54, h: 24, big: 1 },
      { ox: 22,  oy: -2, sp: 1, off: 0.82, h: 20, big: 0 },
      { ox: -22, oy: -3, sp: 1, off: 0.72, h: 21, big: 0 },
      { ox: 2,   oy: 1, sp: 1, off: 0.12, h: 31, big: 1 },
      { ox: -13, oy: 8, sp: 1, off: 0.90, h: 20, big: 0 },
      { ox: 12,  oy: 7, sp: 1, off: 0.44, h: 22, big: 0 },
    ];
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      const mp = (u * m.sp + m.off) % 1;
      const mx = cx + m.ox + Math.sin(mp * TAU + i) * 1.6;
      const my = cy + m.oy - mp * m.h;
      const c = mp < 0.3 ? 7 : mp < 0.62 ? 6 : mp < 0.84 ? 5 : 4;
      if (m.big && mp < 0.7) {
        disc(mx, my, 1.3, 4);
        setPx(mx, my, c);
        if (mp < 0.45) {
          setPx(mx - 2, my, 5); setPx(mx + 2, my, 5);
          setPx(mx, my - 2, 5); setPx(mx, my + 2, 5);
        }
      } else {
        setPx(mx, my, c);
        if (mp < 0.5) setPx(mx, my + 1, 4);
      }
    }

    // 1px deep forest outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return healcircle_16bit;
},
function(){
const summoncircle_16bit = (() => {
  // 召喚の魔法陣　12fps・48コマ
  const S = 72;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [24, 8, 28],       // 1: deep plum-black outline
    [98, 18, 52],      // 2: dark wine crimson
    [186, 30, 68],     // 3: vivid summon crimson
    [246, 84, 114],    // 4: bright rose-red ring
    [104, 34, 166],    // 5: rich violet pillar shadow
    [176, 86, 246],    // 6: bright violet light beam
    [242, 206, 255],   // 7: luminous pale lavender
    [255, 255, 255],   // 8: pure white apex spark
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 3 || ix >= S - 3 || iy < 3 || iy >= S - 3) return;
    if (c > grid[iy * S + ix]) grid[iy * S + ix] = c;
  }

  function disc(cx, cy, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) setPx(cx + dx, cy + dy, c);
      }
    }
  }

  function lineR(x0, y0, x1, y1, r, cOuter, cInner) {
    const d = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.6));
    for (let i = 0; i <= d; i++) {
      const p = i / d;
      const x = x0 + (x1 - x0) * p;
      const y = y0 + (y1 - y0) * p;
      disc(x, y, r, cOuter);
      if (cInner) disc(x, y, Math.max(0.45, r * 0.5), cInner);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const cx = 35.5;
    const cy = 43.0;
    const rx = 27.0;
    const ry = 15.8;

    // Outer crimson & rose geometric double ring
    const steps = 200;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * TAU;
      disc(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, 1.9, 2);
      disc(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, 1.0, 4);
      disc(cx + Math.cos(a) * 21.8, cy + Math.sin(a) * 12.7, 1.35, 3);
      if (i % 2 === 0) setPx(cx + Math.cos(a) * 21.8, cy + Math.sin(a) * 12.7, 4);
    }

    // Outer rim geometric notches spinning slowly
    for (let k = 0; k < 10; k++) {
      const a = phase + (k / 10) * TAU;
      const x0 = cx + Math.cos(a) * 22.0;
      const y0 = cy + Math.sin(a) * 12.8;
      const x1 = cx + Math.cos(a) * 26.8;
      const y1 = cy + Math.sin(a) * 15.7;
      lineR(x0, y0, x1, y1, 0.9, 3, k % 2 === 0 ? 7 : 4);
    }

    // Five rotating pentagram vertices
    const pts = [];
    for (let k = 0; k < 5; k++) {
      const a = phase * 0.5 * 2 + (k / 5) * TAU - Math.PI * 0.5;
      pts.push([cx + Math.cos(a) * 21.2, cy + Math.sin(a) * 12.3]);
    }
    // Star chords: 0-2-4-1-3-0
    const order = [0, 2, 4, 1, 3];
    for (let k = 0; k < 5; k++) {
      const p0 = pts[order[k]];
      const p1 = pts[order[(k + 1) % 5]];
      lineR(p0[0], p0[1], p1[0], p1[1], 1.35, 2, 4);
      lineR(p0[0], p0[1], p1[0], p1[1], 0.55, 6, 7);
    }

    // Center summoning nucleus
    const pulse = 0.5 + 0.5 * Math.sin(phase * 2);
    disc(cx, cy, 3.8 + pulse, 5);
    disc(cx, cy, 2.3, 6);
    disc(cx, cy, 1.3, 8);

    // Thin purple light pillars rising sequentially from the 5 pentagram vertices!
    for (let k = 0; k < 5; k++) {
      const [vx, vy] = pts[k];
      const wave = ((u * 2 + k * 0.2) % 1);
      const active = Math.sin(wave * Math.PI);
      const h = 8 + active * 24;
      const stepsH = Math.ceil(h);
      for (let j = 0; j <= stepsH; j++) {
        const v = j / Math.max(1, stepsH);
        const pw = (1.7 + active * 0.8) * (1 - v * 0.65);
        const px = vx;
        const py = vy - j;
        if (pw > 0.5) disc(px, py, pw, 5);
        if (pw > 0.45 && v < 0.82) disc(px, py, pw * 0.6, 6);
        if (v < 0.55 && active > 0.3) setPx(px, py, v < 0.25 ? 8 : 7);
      }
      // Bright flare base dot at each vertex
      disc(vx, vy, 1.8 + active * 0.9, 6);
      setPx(vx, vy, 8);
    }

    // 1px deep plum-black outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return summoncircle_16bit;
}
]);
