window.pixelBatch("2211-mono",[
function(){
const warpbeam_mono = (() => {
  // ワープ光　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function bayerVal(x, y) { return BAYER[((y & 3) << 2) | (x & 3)]; }
  function px(x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    grid[iy * S + ix] = v;
  }
  function disc(cx, cy, r, v, dith) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let dy = -ri; dy <= ri; dy++) {
      const yy = y0 + dy;
      if (yy < 5 || yy >= S - 5) continue;
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy > r2) continue;
        const xx = x0 + dx;
        if (xx < 5 || xx >= S - 5) continue;
        grid[yy * S + xx] = dith >= 0 ? (bayerVal(xx, yy) < dith ? 2 : 1) : v;
      }
    }
  }
  function drawRingHalf(cy, rx, ry, front, hl) {
    const steps = 150;
    const th = front ? 4.4 : 3.0;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * TAU;
      const z = Math.sin(a);
      if (front ? z < 0 : z >= 0) continue;
      disc(78 + Math.cos(a) * rx, cy + z * ry, th + 1.6, 2, -1);
    }
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * TAU;
      const z = Math.sin(a);
      if (front ? z < 0 : z >= 0) continue;
      const x0 = 78 + Math.cos(a) * rx;
      const y0 = cy + z * ry;
      const dith = front ? (hl > 0.5 ? 1.5 : 4.5) : 9.0;
      disc(x0, y0, th, 1, dith);
      if (front) disc(x0, y0 - 1.1, th * 0.45, 1, 0);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const cx = 78, topY = 14, botY = 138;
    const blink = Math.sin(phase * 4) * 0.5 + 0.5;
    const blinkAlt = Math.sin(phase * 4 + Math.PI) * 0.5 + 0.5;

    const rings = [0, 1, 2].map(i => {
      const baseY = 38 + i * 38;
      const osc = Math.sin(phase * 2 + i * 1.45) * 16.5;
      return {
        cy: Math.max(27, Math.min(125, baseY + osc)),
        rx: 46 + Math.cos(phase * 2 + i * 1.45) * 5.6,
        ry: 11.2,
        hl: Math.max(0, Math.sin(phase * 2 + i * 1.45 + 0.7)),
      };
    });

    // 1. Back ring halves
    for (const r of rings) drawRingHalf(r.cy, r.rx, r.ry, false, r.hl);

    // 2. Central slender pulsing vertical warp beam + flanking dashed lines
    const streaks = [-25, -13, 13, 25];
    for (let y = topY; y <= botY; y++) {
      const ny = (y - topY) / (botY - topY);
      const endFade = Math.min(ny / 0.14, (1 - ny) / 0.14, 1);
      const hw = Math.round((7.4 + blink * 4.0) * (0.55 + 0.45 * endFade));
      const row = y * S;
      for (let x = cx - hw; x <= cx + hw; x++) {
        const dx = Math.abs(x - cx);
        if (dx >= hw - 1) { grid[row + x] = 2; continue; }
        const rn = dx / Math.max(1, hw);
        const dens = rn < 0.42 ? (blink > 0.25 ? 0 : 2.0) : rn < 0.72 ? 4.5 : 8.5;
        grid[row + x] = bayerVal(x, y) < dens ? 2 : 1;
      }

      for (let s = 0; s < 4; s++) {
        const sx = cx + streaks[s];
        const act = (s === 1 || s === 2) ? blinkAlt : blink;
        const margin = (s === 0 || s === 3) ? 18 : 9;
        if (y < topY + margin || y > botY - margin) continue;
        const wave = Math.sin(y * 0.13 - phase * 4 + s * 1.6);
        if (wave < -0.25 && act < 0.55) continue;
        const sw = (s === 1 || s === 2) ? 2 : 1;
        for (let dx = -sw - 1; dx <= sw + 1; dx++) {
          const ad = Math.abs(dx);
          if (ad >= sw) grid[row + sx + dx] = 2;
          else grid[row + sx + dx] = (act > 0.55 && wave > 0.15) ? 1 : (bayerVal(sx + dx, y) < 5 ? 2 : 1);
        }
      }
    }

    // 3. Front ring halves (crisp occlusion over warp streaks!)
    for (const r of rings) drawRingHalf(r.cy, r.rx, r.ry, true, r.hl);

    // 4. Vertically teleporting diamond sparkles
    for (let i = 0; i < 6; i++) {
      const pu = (u * 2 + i * 0.166) % 1;
      const sx = cx + ((i & 1) ? 1 : -1) * (31 + (i % 3) * 6.5);
      const sy = botY - 18 - pu * 98;
      disc(sx, sy, 3.0, 2, -1);
      disc(sx, sy, 1.6, 1, -1);
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return warpbeam_mono;
},
function(){
const focuslines_mono = (() => {
  // 集中線　12fps・24コマ
  const S = 160;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;
  const LINE_COUNT = 20;

  function bayerVal(x, y) { return BAYER[((y & 3) << 2) | (x & 3)]; }
  function px(x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    grid[iy * S + ix] = v;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const swap = (t >> 1) & 1;
    const beat = Math.sin((t / N) * TAU * 4) * 0.5 + 0.5;
    grid.fill(0);

    const cx = 79.5, cy = 79.5;
    for (let i = 0; i < LINE_COUNT; i++) {
      const ang = (i / LINE_COUNT) * TAU + (swap ? 0.04 : -0.04);
      const isLong = ((i + swap) & 1) === 0;
      const cosA = Math.cos(ang), sinA = Math.sin(ang);
      const perpX = -sinA, perpY = cosA;

      const rInner = isLong ? 24 - beat * 4.5 : 37 - beat * 4.0;
      const rOuter = 67.5;
      const baseHW = isLong ? 5.6 + beat * 1.1 : 3.9 + beat * 0.6;
      const steps = 66;

      // Pass 1: sharp black ink silhouette wedge
      for (let s = 0; s <= steps; s++) {
        const p = s / steps;
        const r = rOuter + (rInner - rOuter) * p;
        const hw = baseHW * (1 - p * 0.94);
        const bx = cx + cosA * r, by = cy + sinA * r;
        const hwi = Math.ceil(hw + 1.4);
        for (let k = -hwi; k <= hwi; k++) {
          if (Math.abs(k) > hw + 1.35) continue;
          px(bx + perpX * k, by + perpY * k, 2);
        }
      }
      // Pass 2: bright pure white razor wedge interior (+ subtle Bayer outer tail on short lines)
      for (let s = 0; s <= steps; s++) {
        const p = s / steps;
        const r = rOuter + (rInner - rOuter) * p;
        const hw = baseHW * (1 - p * 0.94);
        if (hw < 0.6) continue;
        const bx = cx + cosA * r, by = cy + sinA * r;
        const hwi = Math.ceil(hw);
        for (let k = -hwi; k <= hwi; k++) {
          const ad = Math.abs(k);
          if (ad > hw - 0.1) continue;
          const xx = Math.round(bx + perpX * k);
          const yy = Math.round(by + perpY * k);
          if (p > 0.62 || ad < hw * 0.56) {
            px(xx, yy, 1);
          } else {
            const dens = isLong ? 2.0 : 5.5;
            px(xx, yy, bayerVal(xx, yy) < dens ? 2 : 1);
          }
        }
      }
    }

    out.set(grid);
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return focuslines_mono;
},
function(){
const hitspark_mono = (() => {
  // ヒットスパーク　12fps・30コマ
  const S = 156;
  const N = 30;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function bayerVal(x, y) { return BAYER[((y & 3) << 2) | (x & 3)]; }
  function px(x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    grid[iy * S + ix] = v;
  }
  function disc(cx, cy, r, v, dith) {
    const ri = Math.ceil(r), r2 = r * r;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let dy = -ri; dy <= ri; dy++) {
      const yy = y0 + dy;
      if (yy < 5 || yy >= S - 5) continue;
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy > r2) continue;
        const xx = x0 + dx;
        if (xx < 5 || xx >= S - 5) continue;
        grid[yy * S + xx] = dith >= 0 ? (bayerVal(xx, yy) < dith ? 2 : 1) : v;
      }
    }
  }
  function spike(cx, cy, ang, len, hw0, hero, pass) {
    const cosA = Math.cos(ang), sinA = Math.sin(ang);
    const perpX = -sinA, perpY = cosA;
    const steps = Math.ceil(len * 1.15);
    for (let s = 0; s <= steps; s++) {
      const p = s / steps;
      const hw = hw0 * (1 - p);
      const bx = cx + cosA * len * p;
      const by = cy + sinA * len * p;
      const pad = pass === 0 ? 1.8 : 0;
      const hwi = Math.ceil(hw + pad);
      for (let k = -hwi; k <= hwi; k++) {
        if (Math.abs(k) > hw + pad) continue;
        const xx = Math.round(bx + perpX * k);
        const yy = Math.round(by + perpY * k);
        if (pass === 0) px(xx, yy, 2);
        else {
          const rn = Math.abs(k) / Math.max(0.5, hw);
          const dens = p < 0.50 ? (rn < 0.62 ? 0 : (hero ? 2.0 : 5.0)) : (p < 0.80 ? (rn < 0.48 ? 1.5 : 5.5) : 7.5);
          px(xx, yy, bayerVal(xx, yy) < dens ? 2 : 1);
        }
      }
    }
  }

  const rays = [
    [-0.15, 58, 11.2], [Math.PI * 0.42, 50, 9.8],
    [Math.PI * 0.92, 60, 11.5], [-Math.PI * 0.58, 52, 10.0],
    [0.48, 37, 7.2], [2.08, 39, 7.4], [-2.55, 35, 6.8], [-0.95, 39, 7.6],
  ];
  const shards = [
    [0.18, 1.0, 0.0], [0.85, 0.8, 0.1], [1.52, 1.0, 0.25], [2.38, 0.88, 0.05],
    [-2.92, 0.95, 0.3], [-2.12, 0.85, 0.15], [-1.32, 0.95, 0.2], [-0.52, 0.9, 0.08],
    [1.18, 0.7, 0.4], [-1.78, 0.75, 0.35],
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    const cx = 78, cy = 78;
    let coreScale, rayScale;
    if (u < 0.20) { const k = u / 0.20; coreScale = 1.0 - 0.12 * k; rayScale = 1.0 + 0.06 * k; }
    else if (u < 0.74) { const k = (u - 0.20) / 0.54; coreScale = 0.88 - 0.42 * k; rayScale = 1.06 - 0.34 * k; }
    else { const k = (u - 0.74) / 0.26; coreScale = 0.46 + 0.54 * k * k; rayScale = 0.72 + 0.28 * k * k; }

    const rotWob = Math.sin(u * TAU) * 0.06;
    for (let i = 0; i < 8; i++) {
      spike(cx, cy, rays[i][0] + rotWob, rays[i][1] * rayScale, rays[i][2] * (0.7 + 0.3 * coreScale), i < 4, 0);
    }
    for (let i = 0; i < 8; i++) {
      spike(cx, cy, rays[i][0] + rotWob, rays[i][1] * rayScale, rays[i][2] * (0.7 + 0.3 * coreScale), i < 4, 1);
    }

    const cr = 11.5 * coreScale + 2.8;
    disc(cx, cy, cr + 2.2, 2, -1);
    disc(cx, cy, cr + 0.8, 1, 3.0);
    disc(cx, cy, cr * 0.72, 1, 0);

    for (let i = 0; i < shards.length; i++) {
      const [a, sc, ph] = shards[i];
      const su = (u + ph) % 1;
      const dist = 21 + su * 36 * sc;
      const len = (1 - su * 0.65) * 9.5;
      if (len < 1.8) continue;
      const sx = cx + Math.cos(a) * dist, sy = cy + Math.sin(a) * dist;
      const ex = sx + Math.cos(a) * len, ey = sy + Math.sin(a) * len;
      spike(sx, sy, a, len, 2.3 * (1 - su * 0.4), su < 0.4, 0);
      spike(sx, sy, a, len, 2.0 * (1 - su * 0.4), su < 0.4, 1);
      if (ex < 8 || ey < 8) px(78, 78, 1);
    }

    out.set(grid);
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hitspark_mono;
},
function(){
const shieldshatter_mono = (() => {
  // シールド破砕　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;
  const cx = 78, cy = 78, R = 43.0;

  const hexPts = [];
  const shardDirs = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU - Math.PI / 2;
    hexPts.push([Math.cos(a) * R, Math.sin(a) * R]);
    const aMid = ((i + 0.5) / 6) * TAU - Math.PI / 2;
    shardDirs.push([Math.cos(aMid), Math.sin(aMid), (i & 1) ? -0.45 : 0.45]);
  }

  function bayerVal(x, y) { return BAYER[((y & 3) << 2) | (x & 3)]; }
  function px(x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    grid[iy * S + ix] = v;
  }
  function line(x0, y0, x1, y1, w, v) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.1));
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const bx = x0 + (x1 - x0) * f, by = y0 + (y1 - y0) * f;
      for (let dy = -w; dy <= w; dy++) {
        for (let dx = -w; dx <= w; dx++) {
          if (dx * dx + dy * dy <= w * w) px(bx + dx, by + dy, v);
        }
      }
    }
  }
  function triIn(px0, py0, ax, ay, bx, by, cx0, cy0) {
    const d1 = (px0 - bx) * (ay - by) - (ax - bx) * (py0 - by);
    const d2 = (px0 - cx0) * (by - cy0) - (bx - cx0) * (py0 - cy0);
    const d3 = (px0 - ax) * (cy0 - ay) - (cx0 - ax) * (py0 - ay);
    return !(((d1 < 0) || (d2 < 0) || (d3 < 0)) && ((d1 > 0) || (d2 > 0) || (d3 > 0)));
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    // Frame 0 starts right at dramatic fracture burst!
    let burst = 0, shrink = 1, reform = 0;
    if (u < 0.18) { burst = 2.6 + (u / 0.18) * 3.8; shrink = 1.0; }
    else if (u < 0.68) {
      const k = (u - 0.18) / 0.50;
      burst = 6.0 + Math.pow(k, 0.85) * 15.5;
      shrink = 1.0 - k * 0.56;
    } else {
      reform = (u - 0.68) / 0.32;
    }

    if (reform === 0) {
      for (let i = 0; i < 6; i++) {
        const pA = hexPts[i], pB = hexPts[(i + 1) % 6];
        const [dx, dy, spin] = shardDirs[i];
        const dist = burst * ((i & 1) ? 0.86 : 1.0);
        const mx = (pA[0] + pB[0]) / 3, my = (pA[1] + pB[1]) / 3;
        const rot = burst > 5 ? (burst - 5) * 0.036 * spin : 0;
        const cs = Math.cos(rot), sn = Math.sin(rot);
        const xf = (vx, vy) => {
          const lx = (vx - mx) * shrink, ly = (vy - my) * shrink;
          return [cx + mx + dx * dist + (lx * cs - ly * sn), cy + my + dy * dist + (lx * sn + ly * cs)];
        };
        const v0 = xf(0, 0), v1 = xf(pA[0], pA[1]), v2 = xf(pB[0], pB[1]);
        const xMin = Math.max(6, Math.floor(Math.min(v0[0], v1[0], v2[0]) - 1));
        const xMax = Math.min(S - 7, Math.ceil(Math.max(v0[0], v1[0], v2[0]) + 1));
        const yMin = Math.max(6, Math.floor(Math.min(v0[1], v1[1], v2[1]) - 1));
        const yMax = Math.min(S - 7, Math.ceil(Math.max(v0[1], v1[1], v2[1]) + 1));
        const eLen = Math.max(1, Math.hypot(v2[0] - v1[0], v2[1] - v1[1]));

        for (let y = yMin; y <= yMax; y++) {
          for (let x = xMin; x <= xMax; x++) {
            if (!triIn(x, y, v0[0], v0[1], v1[0], v1[1], v2[0], v2[1])) continue;
            const dEdge = Math.abs((y - v1[1]) * (v2[0] - v1[0]) - (x - v1[0]) * (v2[1] - v1[1])) / eLen;
            const sheen = ((x - cx) + (y - cy)) * 0.065;
            let dens;
            if (dEdge < 4.5) dens = 0.0;
            else if (sheen > -1.0 && sheen < 1.0) dens = 0.5;
            else if (i === 0 || i === 5) dens = 2.0;
            else if (i === 2 || i === 3) dens = 8.8;
            else dens = 5.2;
            grid[y * S + x] = bayerVal(x, y) < dens ? 2 : 1;
          }
        }
        // Crisp black outer rim & glowing white fractured inner seams
        line(v0[0], v0[1], v1[0], v1[1], 1.6, 1);
        line(v0[0], v0[1], v2[0], v2[1], 1.6, 1);
        line(v1[0], v1[1], v2[0], v2[1], 2.0, 2);
        line(v1[0], v1[1], v2[0], v2[1], 0.8, 1);
      }

      // Sharp flying crystal splinters
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TAU - Math.PI / 2 + 0.18;
        const r = 30 + burst * 1.35;
        if (r > 58) continue;
        const sx = cx + Math.cos(a) * r, sy = cy + Math.sin(a) * r;
        line(sx, sy, sx + Math.cos(a) * 5.5, sy + Math.sin(a) * 5.5, 1.8, 2);
        line(sx, sy, sx + Math.cos(a) * 4.5, sy + Math.sin(a) * 4.5, 0.9, 1);
      }

      // Dramatic white center shatter cross on early frames
      if (u < 0.18) {
        const cr = 10;
        for (let k = -cr; k <= cr; k++) {
          px(cx + k, cy - 1, 2); px(cx + k, cy + 1, 2);
          px(cx - 1, cy + k, 2); px(cx + 1, cy + k, 2);
        }
        for (let k = -cr; k <= cr; k++) {
          px(cx + k, cy, 1); px(cx, cy + k, 1);
        }
      }
    } else {
      // Shimmering dashed hexagonal barrier reforming
      const sc = 0.86 + reform * 0.14;
      for (let i = 0; i < 6; i++) {
        const pA = hexPts[i], pB = hexPts[(i + 1) % 6];
        const x0 = cx + pA[0] * sc, y0 = cy + pA[1] * sc;
        const x1 = cx + pB[0] * sc, y1 = cy + pB[1] * sc;
        const steps = 48;
        for (let s = 0; s <= steps; s++) {
          if (reform < 0.7 && (s + i * 3) % 3 === 0) continue;
          const f = s / steps;
          const px0 = x0 + (x1 - x0) * f, py0 = y0 + (y1 - y0) * f;
          line(px0, py0, px0, py0, 2.2, 2);
          line(px0, py0, px0, py0, 1.1, 1);
        }
      }
      if (reform > 0.40) {
        for (let i = 0; i < 6; i++) {
          const pA = hexPts[i], pB = hexPts[(i + 1) % 6];
          const xMin = Math.floor(cx + Math.min(0, pA[0], pB[0]) * sc);
          const xMax = Math.ceil(cx + Math.max(0, pA[0], pB[0]) * sc);
          const yMin = Math.floor(cy + Math.min(0, pA[1], pB[1]) * sc);
          const yMax = Math.ceil(cy + Math.max(0, pA[1], pB[1]) * sc);
          for (let y = yMin; y <= yMax; y++) {
            for (let x = xMin; x <= xMax; x++) {
              if (bayerVal(x, y) > 3) continue;
              if (triIn(x, y, cx, cy, cx + pA[0] * sc, cy + pA[1] * sc, cx + pB[0] * sc, cy + pB[1] * sc)) {
                px(x, y, 1);
              }
            }
          }
        }
      }
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return shieldshatter_mono;
},
function(){
const flamepillar_mono = (() => {
  // 炎の柱　12fps・36コマ
  const S = 156;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function bayerVal(x, y) { return BAYER[((y & 3) << 2) | (x & 3)]; }
  function px(x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    grid[iy * S + ix] = v;
  }
  function tongue(bx, by, h, baseW, lean, pass) {
    const steps = Math.ceil(h * 1.15);
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const y = by - f * h;
      const x = bx + Math.sin(f * Math.PI * 1.1) * lean * 8 + lean * f * 4.5;
      const hw = baseW * Math.pow(1 - f, 0.85);
      const pad = pass === 0 ? 1.8 : 0;
      const hwi = Math.ceil(hw + pad);
      for (let dx = -hwi; dx <= hwi; dx++) {
        if (Math.abs(dx) > hw + pad) continue;
        const xx = Math.round(x + dx), yy = Math.round(y);
        if (pass === 0) px(xx, yy, 2);
        else {
          const rn = Math.abs(dx) / Math.max(1, hw);
          const dens = f > 0.72 ? 8.5 : rn < 0.42 && f < 0.50 ? 0.5 : rn < 0.72 ? 4.5 : 8.5;
          px(xx, yy, bayerVal(xx, yy) < dens ? 2 : 1);
        }
      }
    }
  }

  const tongues = [
    [0, -22, 40, 10.2, -1, 0.0], [-9, 22, 42, 10.2, 1, 0.3],
    [-40, -20, 38, 9.0, -1, 0.55], [-44, 20, 36, 8.8, 1, 0.8],
    [-76, -11, 34, 8.2, -0.7, 0.15], [-78, 11, 36, 8.2, 0.7, 0.65],
    [-80, 0, 41, 10.6, 0, 0.4],
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const cx = 78, topY = 18, botY = 135;

    // 1. Licking side flame tongues (ink contour pass)
    for (let i = 0; i < tongues.length; i++) {
      const [oy, ox, h, w, lean, ph] = tongues[i];
      const wave = Math.sin(phase * 2 + ph * TAU);
      tongue(cx + ox + wave * 3.1, botY + oy, h + wave * 6.8, w, (i === 6 ? Math.sin(phase * 2) * 0.6 : lean) + wave * 0.35, 0);
    }

    // 2. Main roaring flame column contour
    for (let y = topY + 14; y <= botY; y++) {
      const ny = (botY - y) / (botY - topY);
      const sway = Math.sin(ny * 6.5 - phase * 2) * 5.0;
      const taper = Math.pow(1 - ny, 0.42) * 26.5 + 3.4;
      const ripple = Math.sin(ny * 14 - phase * 4) * 5.2;
      const baseRound = ny < 0.09 ? Math.sin((ny / 0.09) * (Math.PI / 2)) : 1;
      const hw = Math.max(2.2, (taper + ripple * 0.65) * baseRound);
      for (let dx = -Math.ceil(hw + 2); dx <= Math.ceil(hw + 2); dx++) {
        px(cx + sway + dx, y, 2);
      }
    }

    // 3. Fill main flame column with helical white-hot core & engraved Bayer heat bands
    for (let y = topY + 14; y <= botY; y++) {
      const ny = (botY - y) / (botY - topY);
      const sway = Math.sin(ny * 6.5 - phase * 2) * 5.0;
      const taper = Math.pow(1 - ny, 0.42) * 26.5 + 3.4;
      const ripple = Math.sin(ny * 14 - phase * 4) * 5.2;
      const baseRound = ny < 0.09 ? Math.sin((ny / 0.09) * (Math.PI / 2)) : 1;
      const hw = Math.max(2.2, (taper + ripple * 0.65) * baseRound);
      const helix = Math.sin(ny * 11 - phase * 2) * hw * 0.38;
      const pulse = Math.sin(ny * 7 - phase * 3) * 0.5 + 0.5;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const rn = Math.abs(dx) / Math.max(1, hw);
        if (rn > 1) continue;
        const hDist = Math.abs(dx - helix) / Math.max(1, hw);
        const xx = Math.round(cx + sway + dx);
        let dens;
        if (ny < 0.70 && (rn < 0.30 + pulse * 0.1 || hDist < 0.18) && ny > 0.05) dens = 0;
        else if (rn < 0.52 || hDist < 0.32) dens = 1.5;
        else if (rn < 0.74) dens = 5.2;
        else if (rn < 0.90) dens = 9.0;
        else dens = 12.2;
        px(xx, y, bayerVal(xx, y) < dens ? 2 : 1);
      }
    }

    // 4. Fill side flame tongues cleanly overlapping edge
    for (let i = 0; i < tongues.length; i++) {
      const [oy, ox, h, w, lean, ph] = tongues[i];
      const wave = Math.sin(phase * 2 + ph * TAU);
      tongue(cx + ox + wave * 3.1, botY + oy, h + wave * 6.8, w, (i === 6 ? Math.sin(phase * 2) * 0.6 : lean) + wave * 0.35, 1);
    }

    // 5. Rising hot ember sparks
    for (let i = 0; i < 10; i++) {
      const eu = (u + i * 0.1) % 1;
      const side = (i & 1) ? 1 : -1;
      const ex = cx + side * (26 + (i % 3) * 8 + eu * 7) + Math.sin(eu * TAU * 2 + i) * 4.5;
      const ey = botY - 13 - eu * 102;
      const r = eu < 0.4 ? 2.4 : 1.5;
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const dd = Math.hypot(dx, dy);
          if (dd <= r) px(ex + dx, ey + dy, 1);
          else if (dd <= r + 1.5) px(ex + dx, ey + dy, 2);
        }
      }
    }

    out.set(grid);
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return flamepillar_mono;
},
function(){
const windvortex_mono = (() => {
  // 風の竜巻　12fps・36コマ
  const S = 156;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function bayerVal(x, y) { return BAYER[((y & 3) << 2) | (x & 3)]; }
  function px(x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    grid[iy * S + ix] = v;
  }
  function disc(cx, cy, r, v, dith) {
    const ri = Math.ceil(r), r2 = r * r;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let dy = -ri; dy <= ri; dy++) {
      const yy = y0 + dy;
      if (yy < 5 || yy >= S - 5) continue;
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy > r2) continue;
        const xx = x0 + dx;
        if (xx < 5 || xx >= S - 5) continue;
        grid[yy * S + xx] = dith >= 0 ? (bayerVal(xx, yy) < dith ? 2 : 1) : v;
      }
    }
  }
  function drawWindBands(front, phase) {
    const bands = 6;
    for (let b = 0; b < bands; b++) {
      const ny = b / (bands - 1);
      const cy = 123 - ny * 89;
      const sway = Math.sin(ny * 4.5 - phase * 2) * 6.8;
      const rx = 15.5 + ny * 33.5;
      const ry = 5.4 + ny * 5.6;
      const rot = phase * 2 + b * 0.9;
      const steps = 110;
      for (let i = 0; i <= steps; i++) {
        const a = (i / steps) * TAU;
        const z = Math.sin(a);
        if (front ? z < 0 : z >= 0) continue;
        const gap = Math.sin(a - rot);
        if (gap < -0.55) continue;
        const th = (front ? 4.6 : 3.2) * (0.75 + 0.35 * ny) * (gap > 0.2 ? 1.1 : 0.78);
        disc(78 + sway + Math.cos(a) * rx, cy + z * ry, th + 1.6, 2, -1);
      }
      for (let i = 0; i <= steps; i++) {
        const a = (i / steps) * TAU;
        const z = Math.sin(a);
        if (front ? z < 0 : z >= 0) continue;
        const gap = Math.sin(a - rot);
        if (gap < -0.55) continue;
        const ex = 78 + sway + Math.cos(a) * rx;
        const ey = cy + z * ry;
        const th = (front ? 4.6 : 3.2) * (0.75 + 0.35 * ny) * (gap > 0.2 ? 1.1 : 0.78);
        disc(ex, ey, th, 1, front ? 4.2 : 9.2);
        if (front) disc(ex, ey - 0.9, th * 0.56, 1, gap > 0.2 ? 0 : 2.0);
      }
    }
  }
  function crescentBlade(cx, cy, ang, sz) {
    const steps = 22;
    for (let i = 0; i <= steps; i++) {
      const p = i / steps;
      const a = ang + (p - 0.5) * 1.9;
      const w = Math.sin(p * Math.PI) * 3.6;
      disc(cx + Math.cos(a) * sz * 1.15, cy + Math.sin(a) * sz * 0.58, w + 1.5, 2, -1);
    }
    for (let i = 0; i <= steps; i++) {
      const p = i / steps;
      const a = ang + (p - 0.5) * 1.9;
      const w = Math.sin(p * Math.PI) * 3.6;
      const bx = cx + Math.cos(a) * sz * 1.15, by = cy + Math.sin(a) * sz * 0.58;
      disc(bx, by, w, 1, 3.0);
      disc(bx + Math.cos(a) * 0.7, by + Math.sin(a) * 0.7, w * 0.52, 1, 0);
    }
  }

  const blades = [
    [45, 44, 0.0, 9.5], [76, 34, 2.1, 8.5], [105, 24, 4.2, 7.4],
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    // 1. Back wind funnel bands
    drawWindBands(false, phase);

    // 2. Back crescent wind blades
    for (const [y, r, ph, sz] of blades) {
      const a = phase * 2 + ph;
      if (Math.sin(a) < 0) crescentBlade(78 + Math.cos(a) * r, y + Math.sin(a) * 10, a, sz);
    }

    // 3. Undulating central vertical wind core stream
    for (let y = 24; y <= 128; y++) {
      const ny = (128 - y) / 104;
      const sway = Math.sin(ny * 4.5 - phase * 2) * 6.8 + Math.sin(ny * 9 - phase * 4) * 3.1;
      const hw = 3.6 + ny * 8.5;
      for (let dx = -Math.ceil(hw + 2); dx <= Math.ceil(hw + 2); dx++) {
        const ad = Math.abs(dx);
        const xx = Math.round(78 + sway + dx);
        if (ad > hw) px(xx, y, 2);
        else {
          const rn = ad / Math.max(1, hw);
          px(xx, y, bayerVal(xx, y) < (rn < 0.40 ? 0 : rn < 0.72 ? 3.5 : 7.5) ? 2 : 1);
        }
      }
    }

    // 4. Front sharp wind funnel ribbons
    drawWindBands(true, phase);

    // 5. Front crescent wind blades
    for (const [y, r, ph, sz] of blades) {
      const a = phase * 2 + ph;
      if (Math.sin(a) >= 0) crescentBlade(78 + Math.cos(a) * r, y + Math.sin(a) * 10, a, sz);
    }

    out.set(grid);
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return windvortex_mono;
},
function(){
const meteorcrater_mono = (() => {
  // 隕石落下跡　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function bayerVal(x, y) { return BAYER[((y & 3) << 2) | (x & 3)]; }
  function px(x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    grid[iy * S + ix] = v;
  }
  function disc(cx, cy, r, v, dith) {
    const ri = Math.ceil(r), r2 = r * r;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let dy = -ri; dy <= ri; dy++) {
      const yy = y0 + dy;
      if (yy < 5 || yy >= S - 5) continue;
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy > r2) continue;
        const xx = x0 + dx;
        if (xx < 5 || xx >= S - 5) continue;
        grid[yy * S + xx] = dith >= 0 ? (bayerVal(xx, yy) < dith ? 2 : 1) : v;
      }
    }
  }

  const cracks = [
    [0.08, 54], [0.95, 49], [2.12, 51], [3.08, 54], [4.15, 43], [5.25, 46],
  ];
  const rocks = [
    [-42, -4, 8.2], [42, -2, 7.8], [-29, 18, 8.6], [29, 18, 8.0], [0, 25, 9.0], [-49, 9, 6.4], [49, 9, 6.6],
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const cx = 78, cy = 99;
    const pulse = Math.sin(phase * 2) * 0.5 + 0.5;
    const flicker = Math.sin(phase * 4) * 0.5 + 0.5;

    // 1. Charred rocky crater bowl (elliptical impact rim, crisp engraved texture!)
    const rx = 59, ry = 30;
    for (let dy = -34; dy <= 34; dy++) {
      for (let dx = -63; dx <= 63; dx++) {
        const a = Math.atan2(dy / ry, dx / rx);
        const jagged = Math.sin(a * 7 + 0.5) * 0.08 + Math.cos(a * 11) * 0.04;
        const rn = Math.hypot(dx / rx, dy / ry) + jagged;
        if (rn > 1.0) continue;
        const xx = cx + dx, yy = cy + dy;
        const b = bayerVal(xx, yy);
        let dens;
        if (rn > 0.94) dens = 16;
        else if (rn < 0.36 + pulse * 0.06) dens = 0; // incandescent lava pit
        else if (rn < 0.56) dens = dy < 0 ? 3.5 : 1.5;
        else if (rn < 0.72) dens = dy < 0 ? 11.5 : 13.0;
        else if (rn < 0.88) dens = dy > 4 ? 5.5 : 9.2;
        else dens = dy < 0 ? 12.0 : 9.8;
        grid[yy * S + xx] = b < dens ? 2 : 1;
      }
    }

    // 2. Jagged glowing radial lava cracks pulsing outward
    for (let i = 0; i < cracks.length; i++) {
      const [baseA, len] = cracks[i];
      const steps = 34;
      for (let s = 0; s <= steps; s++) {
        const p = s / steps;
        const r = 10 + p * len * (0.94 + 0.06 * pulse);
        const a = baseA + Math.sin(p * 11 + i * 2.1) * 0.14;
        const ex = cx + Math.cos(a) * r;
        const ey = cy + Math.sin(a) * r * 0.53;
        const w = (1 - p * 0.65) * 4.4;
        disc(ex, ey, w + 1.4, 2, -1);
      }
      for (let s = 0; s <= steps; s++) {
        const p = s / steps;
        const r = 10 + p * len * (0.94 + 0.06 * pulse);
        const a = baseA + Math.sin(p * 11 + i * 2.1) * 0.14;
        const ex = cx + Math.cos(a) * r;
        const ey = cy + Math.sin(a) * r * 0.53;
        const w = (1 - p * 0.65) * 4.4;
        disc(ex, ey, Math.max(1.0, w * 0.68), 1, p < 0.55 || pulse > 0.45 ? 0 : 4.5);
      }
    }

    // 3. Chunky raised impact rim boulders (lit inner side facing magma, crosshatched outer side!)
    for (const [rx0, ry0, rr] of rocks) {
      const bx = cx + rx0, by = cy + ry0;
      const ri = Math.ceil(rr + 2);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > rr + 1.6) continue;
          const xx = Math.round(bx + dx), yy = Math.round(by + dy);
          if (d > rr - 0.5) px(xx, yy, 2);
          else {
            const innerLit = (dx * -rx0 + dy * -ry0) > rr * 1.4;
            const dens = innerLit ? 1.5 : (dy < 0 ? 6.8 : 11.8);
            px(xx, yy, bayerVal(xx, yy) < dens ? 2 : 1);
          }
        }
      }
    }

    // 4. Fierce fire pillar erupting straight up from crater center
    const pTop = 19 + (1 - pulse) * 7.8;
    for (let pass = 0; pass < 2; pass++) {
      for (let y = Math.round(pTop); y <= cy - 4; y++) {
        const ny = (cy - 4 - y) / Math.max(1, cy - 4 - pTop);
        const sway = Math.sin(ny * 7 - phase * 3) * 4.8;
        const hw = (21.5 * Math.pow(1 - ny, 0.55) + 4.0) + Math.sin(ny * 10 - phase * 4) * 3.1;
        const pad = pass === 0 ? 2 : 0;
        for (let dx = -Math.ceil(hw + pad); dx <= Math.ceil(hw + pad); dx++) {
          const ad = Math.abs(dx);
          const rn = ad / Math.max(1, hw);
          if (ny > 0.72 && rn > 0.65 && Math.sin(y * 0.5 + phase * 3) < 0) continue;
          const xx = Math.round(cx + sway + dx);
          if (pass === 0) px(xx, y, 2);
          else {
            if (rn > 1) continue;
            const dens = rn < 0.34 && ny < 0.70 ? 0 : rn < 0.58 && ny < 0.85 ? 2.5 : rn < 0.80 ? 6.5 : 10.5;
            px(xx, y, bayerVal(xx, y) < dens ? 2 : 1);
          }
        }
      }
    }

    // 5. Rising glowing ember sparks
    for (let i = 0; i < 9; i++) {
      const eu = (u + i * 0.111) % 1;
      const side = (i & 1) ? 1 : -1;
      const ex = cx + side * (11 + (i % 4) * 10) + Math.sin(eu * TAU * 2 + i) * 4.5;
      const ey = cy - 13 - eu * 78;
      disc(ex, ey, flicker > 0.4 && (i % 3 === 0) ? 2.8 : 2.1, 2, -1);
      disc(ex, ey, 1.3, 1, -1);
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return meteorcrater_mono;
},
function(){
const waterpillar_mono = (() => {
  // 水柱　12fps・36コマ
  const S = 156;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function bayerVal(x, y) { return BAYER[((y & 3) << 2) | (x & 3)]; }
  function px(x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    grid[iy * S + ix] = v;
  }
  function disc(cx, cy, r, v, dith) {
    const ri = Math.ceil(r), r2 = r * r;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let dy = -ri; dy <= ri; dy++) {
      const yy = y0 + dy;
      if (yy < 5 || yy >= S - 5) continue;
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy > r2) continue;
        const xx = x0 + dx;
        if (xx < 5 || xx >= S - 5) continue;
        grid[yy * S + xx] = dith >= 0 ? (bayerVal(xx, yy) < dith ? 2 : 1) : v;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const cx = 78, topY = 31, botY = 119;
    const surge = Math.sin(phase * 2) * 0.5 + 0.5;
    const ringU = (u * 2) % 1;
    const rx = 29 + ringU * 23;
    const ry = 9.5 + ringU * 4.2;

    // 1. Back half of expanding base foam ring
    for (let i = 0; i < 110; i++) {
      const a = (i / 110) * TAU;
      if (Math.sin(a) >= 0) continue;
      const th = 4.5 + Math.sin(a * 8 + phase * 3) * 1.4;
      disc(cx + Math.cos(a) * rx, botY + Math.sin(a) * ry, th + 1.6, 2, -1);
    }
    for (let i = 0; i < 110; i++) {
      const a = (i / 110) * TAU;
      if (Math.sin(a) >= 0) continue;
      const th = 4.5 + Math.sin(a * 8 + phase * 3) * 1.4;
      disc(cx + Math.cos(a) * rx, botY + Math.sin(a) * ry, th, 1, 7.2);
      disc(cx + Math.cos(a) * rx, botY + Math.sin(a) * ry - 1.1, th * 0.55, 1, 1.0);
    }

    // 2. Rising water column (white sunlit left streaks, engraved shaded right curve!)
    for (let y = topY; y <= botY; y++) {
      const ny = (botY - y) / (botY - topY);
      const flare = ny > 0.78 ? (ny - 0.78) * 31 : 0;
      const baseFlare = ny < 0.16 ? (0.16 - ny) * 40 : 0;
      const hw = 16.5 + flare + baseFlare + Math.sin(ny * 10 - phase * 3) * 2.2;
      const row = y * S;
      for (let dx = -Math.ceil(hw + 2); dx <= Math.ceil(hw + 2); dx++) {
        const ad = Math.abs(dx);
        const xx = cx + dx;
        if (ad > hw) { grid[row + xx] = 2; continue; }
        const streak = Math.sin(dx * 0.42) + Math.sin(y * 0.21 + phase * 4);
        let dens;
        if (dx > hw * 0.52) dens = 9.8;
        else if (dx < -hw * 0.35 && streak > -0.25) dens = 0.0;
        else if (ad < hw * 0.34 && streak > 0.35) dens = 0.0;
        else if (streak > 0.85) dens = 1.0;
        else if (dx < 0) dens = 3.2;
        else dens = 6.4;
        if (ny > 0.86 && streak > -0.3) dens = Math.max(0, dens - 3.5);
        grid[row + xx] = bayerVal(xx, y) < dens ? 2 : 1;
      }
    }

    // 3. Foaming crown puffs bursting at apex
    const puffs = [
      [-16, topY + 4, 9.4], [16, topY + 4, 9.4],
      [-7, topY - 2, 9.8], [7, topY - 2, 9.8], [0, topY - 2, 10.6 + surge * 1.6],
    ];
    for (const [ox, oy, rr] of puffs) {
      disc(cx + ox, oy + Math.sin(phase * 2 + ox) * 2.4, rr + 1.8, 2, -1);
    }
    for (const [ox, oy, rr] of puffs) {
      const yy = oy + Math.sin(phase * 2 + ox) * 2.4;
      disc(cx + ox, yy, rr, 1, 3.0);
      disc(cx + ox - 0.8, yy - 1.6, rr * 0.72, 1, 0);
    }

    // 4. Arcing water splash droplets symmetrically left & right
    for (let i = 0; i < 10; i++) {
      const side = (i & 1) ? 1 : -1;
      const du = (u * 2 + (i >> 1) * 0.2) % 1;
      const spread = 18 + (i % 3) * 7.8;
      const wx = cx + side * (13 + du * (25 + spread));
      const wy = topY - 2 + Math.pow(du - 0.25, 2) * 98 - 5.5;
      if (wy > 130 || wx < 12 || wx > S - 13) continue;
      const dr = 3.4 + (1 - du) * 2.6;
      disc(wx, wy, dr + 1.6, 2, -1);
      disc(wx, wy, dr, 1, du < 0.38 ? 0 : 4.2);
      disc(wx - dr * 0.25, wy - dr * 0.25, dr * 0.45, 1, 0);
    }

    // 5. Front half of expanding base foam ring (crisp occlusion!)
    for (let i = 0; i < 110; i++) {
      const a = (i / 110) * TAU;
      if (Math.sin(a) < 0) continue;
      const th = 5.2 + Math.sin(a * 7 - phase * 3) * 1.8;
      disc(cx + Math.cos(a) * rx, botY + Math.sin(a) * ry, th + 1.6, 2, -1);
    }
    for (let i = 0; i < 110; i++) {
      const a = (i / 110) * TAU;
      if (Math.sin(a) < 0) continue;
      const th = 5.2 + Math.sin(a * 7 - phase * 3) * 1.8;
      disc(cx + Math.cos(a) * rx, botY + Math.sin(a) * ry, th, 1, 3.8);
      disc(cx + Math.cos(a) * rx, botY + Math.sin(a) * ry - 1.3, th * 0.56, 1, 0);
    }

    out.set(grid);
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return waterpillar_mono;
},
function(){
const petalswirl_mono = (() => {
  // 花吹雪　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function bayerVal(x, y) { return BAYER[((y & 3) << 2) | (x & 3)]; }
  function px(x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    grid[iy * S + ix] = v;
  }

  function drawPetal(cx, cy, ang, flip, scale, backSide) {
    const cs = Math.cos(ang), sn = Math.sin(ang);
    const len = 10.2 * scale;
    const wid = 6.8 * scale * Math.max(0.32, Math.abs(flip));
    const r = Math.ceil(len + 2);
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const lx = dx * cs + dy * sn;
        const ly = -dx * sn + dy * cs;
        const u = (lx + len) / (2 * len);
        if (u < 0 || u > 1) continue;
        const w = wid * Math.sin(Math.pow(u, 0.72) * Math.PI) * 1.15;
        if (Math.abs(ly) > w) continue;
        if (u > 0.74 && Math.abs(ly) < (u - 0.74) * 11.2 * scale) continue;
        const xx = Math.round(cx + dx), yy = Math.round(cy + dy);
        if (backSide) {
          // Engraved mid-tone underside so petals clearly flip!
          const dens = u < 0.25 ? 4.5 : (Math.abs(ly) > w * 0.72 ? 5.0 : 8.2);
          px(xx, yy, bayerVal(xx, yy) < dens ? 2 : 1);
        } else {
          // Crisp snowy white top side with delicate shading near notch tip
          const dens = u < 0.35 ? 0 : (ly < -w * 0.15 ? 0 : (u > 0.65 ? 3.5 : 1.5));
          px(xx, yy, bayerVal(xx, yy) < dens ? 2 : 1);
        }
      }
    }
  }

  const petals = [
    [0.00, -23, 1.05], [0.08, 16, 0.90], [0.16, -4, 1.12], [0.24, 27, 0.92],
    [0.32, -27, 0.88], [0.40, 7, 1.06], [0.48, 22, 0.95], [0.56, -13, 1.10],
    [0.64, 11, 0.86], [0.72, -25, 0.98], [0.80, 25, 1.02], [0.88, -7, 0.92],
    [0.95, -18, 0.96],
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    // Subtle floating breeze glints
    for (let i = 0; i < 6; i++) {
      const pu = (u + i * 0.166) % 1;
      const sx = 29 + pu * 96;
      const sy = 41 + pu * 68 + ((i & 1) ? 20 : -20) + Math.sin(pu * TAU + i) * 6.2;
      for (let k = -2; k <= 2; k++) px(sx + k, sy, 1);
      px(sx, sy - 1, 1); px(sx, sy + 1, 1);
    }

    for (let i = 0; i < petals.length; i++) {
      const [ph, off, sc] = petals[i];
      const pu = (u + ph) % 1;
      const x = 30 + pu * 95 + Math.sin(pu * TAU * 1.5 + i) * 4.0;
      const y = 43 + pu * 66 + Math.sin(pu * TAU + i * 0.8) * 8.5 + off * 0.65;
      const ang = pu * TAU * ((i & 1) ? -1 : 1) + i * 0.9;
      const flip = Math.cos(phase * 2 + i * 1.3);
      drawPetal(x, y, ang, flip, sc, flip < 0);
    }

    // Crisp 1px woodcut black ink border around every delicate petal!
    out.set(grid);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return petalswirl_mono;
},
function(){
const lightningchain_mono = (() => {
  // 電撃鎖　12fps・36コマ
  const S = 156;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function bayerVal(x, y) { return BAYER[((y & 3) << 2) | (x & 3)]; }
  function px(x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    grid[iy * S + ix] = v;
  }
  function disc(cx, cy, r, v, dith) {
    const ri = Math.ceil(r), r2 = r * r;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let dy = -ri; dy <= ri; dy++) {
      const yy = y0 + dy;
      if (yy < 5 || yy >= S - 5) continue;
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy > r2) continue;
        const xx = x0 + dx;
        if (xx < 5 || xx >= S - 5) continue;
        grid[yy * S + xx] = dith >= 0 ? (bayerVal(xx, yy) < dith ? 2 : 1) : v;
      }
    }
  }
  function seg(x0, y0, x1, y1, r, v) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.1));
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      disc(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, r, v, -1);
    }
  }
  function drawLink(cx, cy, ang, edgeOn, energy) {
    const cs = Math.cos(ang), sn = Math.sin(ang);
    if (edgeOn) {
      seg(cx - 10 * cs, cy - 10 * sn, cx + 10 * cs, cy + 10 * sn, 4.6, 2);
      for (let k = -9.5; k <= 9.5; k += 1.2) {
        disc(cx + k * cs, cy + k * sn - 0.5, 2.7, 1, energy > 0.45 ? 0 : 4.5);
      }
      return;
    }
    const rx = 12.2, ry = 8.6, steps = 54;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * TAU;
      const lx = Math.cos(a) * rx, ly = Math.sin(a) * ry;
      disc(cx + lx * cs - ly * sn, cy + lx * sn + ly * cs, 4.5, 2, -1);
    }
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * TAU;
      const lx = Math.cos(a) * rx, ly = Math.sin(a) * ry;
      const dith = energy > 0.52 ? 0 : (Math.sin(a) < 0 ? 2.5 : 8.2);
      disc(cx + lx * cs - ly * sn, cy + lx * sn + ly * cs, 2.7, 1, dith);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const pulsePos = u < 0.5 ? u * 2 : 2 - u * 2;
    const linkCount = 7;
    const pts = [];
    for (let i = 0; i < linkCount; i++) {
      const f = i / (linkCount - 1);
      const lx = 33 + f * 90;
      const ly = 78 + Math.sin(f * TAU - phase) * 18.0;
      const slope = Math.cos(f * TAU - phase) * 0.4;
      pts.push([lx, ly, Math.atan(slope), f]);
    }

    // 1. Interlocking chain links (edge-on back pass, oval hollow links front pass)
    for (let i = 0; i < linkCount; i++) {
      if ((i & 1) === 1) {
        const [lx, ly, ang, f] = pts[i];
        drawLink(lx, ly, ang, true, Math.exp(-Math.pow((f - pulsePos) / 0.22, 2)));
      }
    }
    for (let i = 0; i < linkCount; i++) {
      if ((i & 1) === 0) {
        const [lx, ly, ang, f] = pts[i];
        drawLink(lx, ly, ang, false, Math.exp(-Math.pow((f - pulsePos) / 0.22, 2)));
      }
    }

    // 2. Jagged electric arcs leaping across charged links
    const seed = Math.floor(t / 2) * 2.3;
    for (let i = 0; i < linkCount - 1; i++) {
      const [x0, y0, , f0] = pts[i];
      const [x1, y1, , f1] = pts[i + 1];
      const energy = Math.exp(-Math.pow(((f0 + f1) * 0.5 - pulsePos) / 0.26, 2));
      if (energy < 0.12 && (i + Math.floor(t / 3)) % 2 === 1) continue;
      const sign = ((i + Math.floor(t / 3)) & 1) ? 1 : -1;
      const mx = (x0 + x1) * 0.5;
      const my = (y0 + y1) * 0.5 + sign * (12 + energy * 8 + Math.sin(seed + i * 3) * 3.2);
      seg(x0, y0, mx, my, 2.5, 2); seg(mx, my, x1, y1, 2.5, 2);
      seg(x0, y0, mx, my, 1.2, 1); seg(mx, my, x1, y1, 1.2, 1);
    }

    // 3. Sharp spark needles erupting from active link
    const act = pts[Math.round(pulsePos * (linkCount - 1))];
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU + t * 0.65;
      const r1 = 11.5, r2 = 19 + (k & 1) * 4.2;
      seg(act[0] + Math.cos(a) * r1, act[1] + Math.sin(a) * r1, act[0] + Math.cos(a) * r2, act[1] + Math.sin(a) * r2, 2.2, 2);
      seg(act[0] + Math.cos(a) * r1, act[1] + Math.sin(a) * r1, act[0] + Math.cos(a) * r2, act[1] + Math.sin(a) * r2, 1.0, 1);
    }

    out.set(grid);
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lightningchain_mono;
}
]);
