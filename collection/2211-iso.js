window.pixelBatch("2211-iso",[
function(){
const warpbeam_iso = (() => {
  // ワープ光（iso）　12fps・48コマ
  const S = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const PAL_HEX = [
    "", "#101a3e", "#1c3c8c", "#347ee0", "#68ceff", "#c2f2ff", "#ffffff",
  ];
  const PAL32 = new Uint32Array(PAL_HEX.length);
  for (let i = 1; i < PAL_HEX.length; i++) {
    const n = parseInt(PAL_HEX[i].slice(1), 16);
    PAL32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;
  const cx = 41, topY = 11, botY = 63, aspect = 0.46;

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 3 || ix >= S - 3 || iy < 3 || iy >= S - 3) return;
    grid[iy * S + ix] = c;
  }
  function disc(x0, y0, r, c) {
    const ri = Math.ceil(r), r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) px(x0 + dx, y0 + dy, c);
      }
    }
  }
  function drawRingHalf(cy, rx, front, hl) {
    const ry = rx * aspect;
    const steps = 120;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * TAU;
      const z = Math.sin(a);
      if (front ? z < 0 : z >= 0) continue;
      const px0 = cx + Math.cos(a) * rx;
      const py0 = cy + z * ry;
      const th = front ? 2.1 : 1.4;
      // Extruded thickness rim underside for crisp isometric ring volume
      disc(px0, py0 + 0.9, th, 2);
      disc(px0, py0, th * 0.78, front ? (hl > 0.5 ? 5 : 4) : 3);
      if (front) px(px0, py0 - 0.8, hl > 0.3 ? 6 : 5);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const blink = Math.sin(phase * 4) * 0.5 + 0.5;
    const blinkAlt = Math.sin(phase * 4 + Math.PI) * 0.5 + 0.5;

    const rings = [0, 1, 2].map(i => {
      const baseY = 20 + i * 17;
      const osc = Math.sin(phase * 2 + i * 1.45) * 7.5;
      const cy = Math.max(17, Math.min(58, baseY + osc));
      const rx = 23.0 + Math.cos(phase * 2 + i * 1.45) * 2.6;
      const hl = Math.max(0, Math.sin(phase * 2 + i * 1.45 + 0.7));
      return { cy, rx, hl };
    });

    // 1. Back halves of 3 thick 2:1 rings
    for (const r of rings) drawRingHalf(r.cy, r.rx, false, r.hl);

    // 2. Cylindrical vertical light streaks orbiting inside field
    for (let y = topY; y <= botY; y++) {
      const ny = (y - topY) / (botY - topY);
      const endFade = Math.min(ny / 0.14, (1 - ny) / 0.14, 1);
      const hw = Math.round((3.8 + blink * 1.8) * (0.55 + 0.45 * endFade));
      for (let x = cx - hw; x <= cx + hw; x++) {
        const dx = Math.abs(x - cx);
        let c = dx <= 1 ? (blink > 0.25 ? 6 : 5) : (dx <= 2 ? 4 : 3);
        if ((ny < 0.08 || ny > 0.92) && dx >= hw && ((y + x) & 1) === 1) continue;
        px(x, y, c);
      }
      const streaks = [-14, -7.5, 7.5, 14];
      for (let s = 0; s < streaks.length; s++) {
        const sx = cx + streaks[s];
        const act = (s === 1 || s === 2) ? blinkAlt : blink;
        const margin = (s === 0 || s === 3) ? 8 : 4;
        if (y < topY + margin || y > botY - margin) continue;
        const wave = Math.sin(y * 0.26 - phase * 4 + s * 1.6);
        if (wave < -0.25 && act < 0.55) continue;
        px(sx, y, act > 0.65 && wave > 0.2 ? 6 : (s === 1 || s === 2 ? 5 : 4));
      }
    }

    // 3. Front halves of 3 thick 2:1 rings
    for (const r of rings) drawRingHalf(r.cy, r.rx, true, r.hl);

    // 4. Vertical teleport sparkles along edges
    for (let i = 0; i < 6; i++) {
      const pu = (u * 2 + i * 0.166) % 1;
      const sx = cx + (i % 2 === 0 ? -1 : 1) * (16 + (i % 3) * 3.5);
      const sy = botY - 6 - pu * 46;
      px(sx, sy, pu > 0.25 && pu < 0.75 ? 6 : 4);
      px(sx, sy + 1, 5);
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx]) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) if (out[i]) data[i] = PAL32[out[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return warpbeam_iso;
},
function(){
const focuslines_iso = (() => {
  // 集中線（iso）　12fps・24コマ
  const S = 80;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const PAL_HEX = [
    "", "#422e14", "#a87c2a", "#eec648", "#fff092", "#ffffff",
  ];
  const PAL32 = new Uint32Array(PAL_HEX.length);
  for (let i = 1; i < PAL_HEX.length; i++) {
    const n = parseInt(PAL_HEX[i].slice(1), 16);
    PAL32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;
  const LINE_COUNT = 20;
  const cx = 39.5, cy = 41.0, aspect = 0.62;

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 3 || ix >= S - 3 || iy < 3 || iy >= S - 3) return;
    if (c > grid[iy * S + ix] || grid[iy * S + ix] === 0) grid[iy * S + ix] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const swap = (t >> 1) & 1;
    const beat = Math.sin((t / N) * TAU * 4) * 0.5 + 0.5;
    grid.fill(0);

    // 2:1-leaning angled radial focus cone converging on center target point
    for (let i = 0; i < LINE_COUNT; i++) {
      const ang = (i / LINE_COUNT) * TAU + (swap ? 0.04 : -0.04);
      const isLong = ((i + swap) & 1) === 0;
      const cosA = Math.cos(ang), sinA = Math.sin(ang);
      const frontFactor = 1.0 + sinA * 0.16; // foreground spikes slightly larger/closer!
      const perpX = -sinA * aspect, perpY = cosA;
      const pLen = Math.hypot(perpX, perpY) || 1;
      const nx = perpX / pLen, ny = perpY / pLen;

      const rInner = (isLong ? 12.2 - beat * 2.2 : 18.0 - beat * 2.0) * frontFactor;
      const rOuter = 33.2;
      const baseHalfW = (isLong ? 2.7 + beat * 0.5 : 1.85 + beat * 0.25) * frontFactor;
      // Subtle upward cone rim lift at back -> lower at front for 3D depth
      const zLiftBase = -sinA * 4.5;

      const steps = 44;
      for (let s = 0; s <= steps; s++) {
        const p = s / steps;
        const r = rOuter + (rInner - rOuter) * p;
        const hw = baseHalfW * (1 - p * 0.94);
        const px0 = cx + cosA * r;
        const py0 = cy + sinA * r * aspect - zLiftBase * (1 - p * 0.65);
        const hwi = Math.ceil(hw);
        for (let k = -hwi; k <= hwi; k++) {
          const ad = Math.abs(k);
          if (ad > hw + 0.15) continue;
          let c;
          if (p > 0.72) c = ad < 0.7 ? 5 : 4;
          else if (ad <= hw * 0.42) c = 5;
          else if (ad <= hw * 0.76) c = 4;
          else c = isLong ? (sinA > 0 ? 3 : 2) : 2;
          px(px0 + nx * k, py0 + ny * k, c);
        }
      }
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx]) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) if (out[i]) data[i] = PAL32[out[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return focuslines_iso;
},
function(){
const hitspark_iso = (() => {
  // ヒットスパーク（iso）　12fps・30コマ
  const S = 80;
  const N = 30;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const PAL_HEX = [
    "", "#36140e", "#8a2a12", "#e06618", "#ffbc26", "#fff28e", "#ffffff",
  ];
  const PAL32 = new Uint32Array(PAL_HEX.length);
  for (let i = 1; i < PAL_HEX.length; i++) {
    const n = parseInt(PAL_HEX[i].slice(1), 16);
    PAL32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;
  const cx = 40, cy = 40, aspect = 0.50;

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 3 || ix >= S - 3 || iy < 3 || iy >= S - 3) return;
    if (c > grid[iy * S + ix] || grid[iy * S + ix] === 0) grid[iy * S + ix] = c;
  }
  function disc(x0, y0, r, c) {
    const ri = Math.ceil(r), r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) px(x0 + dx, y0 + dy, c);
      }
    }
  }
  function spike(ang, len, halfW, coreWhite, zStretch) {
    const cosA = Math.cos(ang), sinA = Math.sin(ang) * zStretch;
    const mag = Math.hypot(cosA, sinA) || 1;
    const dx = cosA / mag, dy = sinA / mag;
    const pxN = -dy, pyN = dx;
    const steps = Math.ceil(len * 1.5);
    for (let s = 0; s <= steps; s++) {
      const p = s / steps;
      const hw = halfW * (1 - p);
      const bx = cx + dx * len * p;
      const by = cy + dy * len * p;
      const hwi = Math.ceil(hw);
      for (let k = -hwi; k <= hwi; k++) {
        if (Math.abs(k) > hw + 0.1) continue;
        const rn = Math.abs(k) / Math.max(0.5, hw);
        let c;
        if (p < 0.45) c = rn < 0.55 ? (coreWhite ? 6 : 5) : 4;
        else if (p < 0.78) c = rn < 0.42 ? 5 : 4;
        else c = 3;
        px(bx + pxN * k, by + pyN * k, c);
      }
    }
  }

  // Isometric axes spikes (4 along 2:1 horizontal diagonals + 2 vertical + 2 diagonal)
  const rays = [
    { a: 0.46,  len: 27, w: 4.4, z: 1.0, wht: true },
    { a: -0.46, len: 25, w: 3.9, z: 1.0, wht: true },
    { a: Math.PI - 0.46, len: 27, w: 4.4, z: 1.0, wht: true },
    { a: Math.PI + 0.46, len: 24, w: 3.9, z: 1.0, wht: true },
    { a: -Math.PI / 2, len: 24, w: 4.0, z: 1.0, wht: true },
    { a: Math.PI / 2,  len: 21, w: 3.5, z: 1.0, wht: false },
    { a: 0.0, len: 18, w: 2.9, z: 1.0, wht: false },
    { a: Math.PI, len: 18, w: 2.9, z: 1.0, wht: false },
  ];
  const shards = [
    { a: 0.18, s: 1.0, ph: 0.0 }, { a: 0.85, s: 0.8, ph: 0.1 },
    { a: 1.52, s: 1.0, ph: 0.25 }, { a: 2.38, s: 0.88, ph: 0.05 },
    { a: -2.92, s: 0.95, ph: 0.3 }, { a: -2.12, s: 0.85, ph: 0.15 },
    { a: -1.32, s: 0.95, ph: 0.2 }, { a: -0.52, s: 0.9, ph: 0.08 },
    { a: 1.18, s: 0.72, ph: 0.4 }, { a: -1.78, s: 0.76, ph: 0.35 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    let coreScale, rayScale;
    if (u < 0.20) {
      const k = u / 0.20;
      coreScale = 1.0 - 0.12 * k;
      rayScale = 1.0 + 0.08 * k;
    } else if (u < 0.74) {
      const k = (u - 0.20) / 0.54;
      coreScale = 0.88 - 0.40 * k;
      rayScale = 1.08 - 0.34 * k;
    } else {
      const k = (u - 0.74) / 0.26;
      coreScale = 0.48 + 0.52 * (k * k);
      rayScale = 0.74 + 0.26 * (k * k);
    }

    // Subtle 2:1 horizontal shock ellipse behind spark burst
    const rx = 16.0 + (1 - coreScale) * 14.0;
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * TAU;
      if (Math.sin(a) >= 0) continue;
      if (i % 3 === 0) continue;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * rx * aspect, 4);
    }

    const rotWob = Math.sin(u * TAU) * 0.06;
    for (let i = 0; i < rays.length; i++) {
      const r = rays[i];
      spike(r.a + rotWob, r.len * rayScale, r.w * (0.72 + 0.28 * coreScale), r.wht, r.z);
    }

    // Central glossy impact sphere with light-biased core
    const cr = 8.0 * coreScale + 1.8;
    disc(cx, cy, cr + 2.0, 3);
    disc(cx, cy, cr + 0.8, 4);
    disc(cx - 0.5, cy - 0.5, cr * 0.85, 5);
    disc(cx - 0.8, cy - 0.8, cr * 0.62, 6);

    // Front half of 2:1 shock ring
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * TAU;
      if (Math.sin(a) < 0) continue;
      if (i % 3 === 0) continue;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * rx * aspect, coreScale > 0.7 ? 6 : 5);
    }

    for (let i = 0; i < shards.length; i++) {
      const sh = shards[i];
      const su = (u + sh.ph) % 1;
      const dist = 10 + su * 19.0 * sh.s;
      const len = (1 - su * 0.68) * 4.5;
      const sx = cx + Math.cos(sh.a) * dist;
      const sy = cy + Math.sin(sh.a) * dist * 0.85;
      if (len < 0.7) continue;
      const steps = Math.ceil(len * 2);
      for (let k = 0; k <= steps; k++) {
        const f = k / steps;
        px(sx + Math.cos(sh.a) * len * f, sy + Math.sin(sh.a) * len * 0.85 * f,
          su < 0.35 ? (f > 0.5 ? 6 : 5) : (su < 0.68 ? 4 : 3));
      }
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx]) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) if (out[i]) data[i] = PAL32[out[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hitspark_iso;
},
function(){
const shieldshatter_iso = (() => {
  // シールド破砕（iso）　12fps・48コマ
  const S = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const PAL_HEX = [
    "", "#102444", "#205696", "#3ea2e0", "#82dafa", "#ccf4ff", "#ffffff",
  ];
  const PAL32 = new Uint32Array(PAL_HEX.length);
  for (let i = 1; i < PAL_HEX.length; i++) {
    const n = parseInt(PAL_HEX[i].slice(1), 16);
    PAL32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;
  const cx = 41, cy = 41, aspect = 0.50;

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 3 || ix >= S - 3 || iy < 3 || iy >= S - 3) return;
    grid[iy * S + ix] = c;
  }
  function tri(ax, ay, bx, by, cx0, cy0, c, ditherDark) {
    const minX = Math.max(3, Math.floor(Math.min(ax, bx, cx0)));
    const maxX = Math.min(S - 4, Math.ceil(Math.max(ax, bx, cx0)));
    const minY = Math.max(3, Math.floor(Math.min(ay, by, cy0)));
    const maxY = Math.min(S - 4, Math.ceil(Math.max(ay, by, cy0)));
    const denom = (by - cy0) * (ax - cx0) + (cx0 - bx) * (ay - cy0);
    if (Math.abs(denom) < 0.001) return;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const w1 = ((by - cy0) * (x - cx0) + (cx0 - bx) * (y - cy0)) / denom;
        const w2 = ((cy0 - ay) * (x - cx0) + (ax - cx0) * (y - cy0)) / denom;
        const w3 = 1 - w1 - w2;
        if (w1 >= -0.02 && w2 >= -0.02 && w3 >= -0.02) {
          const sheen = Math.abs((x - cx) + (y - cy) * 0.6) < 3.0;
          px(x, y, sheen && c < 5 ? c + 1 : (ditherDark && ((x + y) & 1) === 0 ? 2 : c));
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const d = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= d; i++) {
      const f = i / d;
      px(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, c);
    }
  }

  const R = 21.0, H = 22.0;
  function hexV(i, yOff) {
    const a = (i / 6) * TAU;
    return [Math.cos(a) * R, Math.sin(a) * R * aspect + yOff];
  }
  const topPts = [], botPts = [];
  for (let i = 0; i < 6; i++) {
    topPts.push(hexV(i, -H * 0.5));
    botPts.push(hexV(i, H * 0.5));
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    // Slight phase offset so frame 0 shows crisp white spiderweb crack & initial shard separation!
    const p = (u + 0.14) % 1;
    grid.fill(0);

    let burst = 0, shrink = 1, reform = 0;
    if (p < 0.18) { burst = 1.6 + (p / 0.18) * 1.6; shrink = 1.0; }
    else if (p < 0.68) {
      const k = (p - 0.18) / 0.50;
      burst = 3.2 + Math.pow(k, 0.85) * 9.5;
      shrink = 1.0 - k * 0.52;
    } else {
      reform = (p - 0.68) / 0.32;
    }

    if (reform === 0) {
      const drawShard = (pts, dirX, dirY, col, ditherDark) => {
        let mx = 0, my = 0;
        for (const pt of pts) { mx += pt[0]; my += pt[1]; }
        mx /= pts.length; my /= pts.length;
        const rot = burst > 1.8 ? (burst - 1.8) * 0.045 * (dirX >= 0 ? 1 : -1) : 0;
        const cs = Math.cos(rot), sn = Math.sin(rot);
        const tp = pts.map(([vx, vy]) => {
          const lx = (vx - mx) * shrink, ly = (vy - my) * shrink;
          return [cx + mx + dirX * burst + (lx * cs - ly * sn), cy + my + dirY * burst + (lx * sn + ly * cs)];
        });
        for (let i = 1; i < tp.length - 1; i++) {
          tri(tp[0][0], tp[0][1], tp[i][0], tp[i][1], tp[i + 1][0], tp[i + 1][1], col, ditherDark);
        }
        for (let i = 0; i < tp.length; i++) {
          const a = tp[i], b = tp[(i + 1) % tp.length];
          line(a[0], a[1], b[0], b[1], 6);
        }
      };

      const frontWalls = [[0, 1, 3, true], [1, 2, 4, false], [2, 3, 5, false]];
      for (const [i0, i1, col, dk] of frontWalls) {
        const a = (i0 + 0.5) / 6 * TAU;
        drawShard([topPts[i0], topPts[i1], botPts[i1], botPts[i0]], Math.cos(a) * 1.1, 0.35 + Math.sin(a) * 0.4, col, dk);
      }
      const topCols = [4, 3, 3, 4, 5, 5];
      for (let i = 0; i < 6; i++) {
        const a = (i + 0.5) / 6 * TAU;
        drawShard([[0, -H * 0.5], topPts[i], topPts[(i + 1) % 6]], Math.cos(a), Math.sin(a) * 0.55 - 0.55, topCols[i], i === 1 || i === 2);
      }

      if (burst > 1.2) {
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * TAU + 0.2;
          const r = 16 + burst * 1.2;
          if (r > 32) continue;
          const sx = cx + Math.cos(a) * r, sy = cy + Math.sin(a) * r * 0.72;
          px(sx, sy, 6); px(sx + Math.cos(a), sy + Math.sin(a), 4);
        }
      }
      if (p < 0.22) {
        for (let k = -5; k <= 5; k++) {
          px(cx + k, cy - H * 0.4, Math.abs(k) <= 2 ? 6 : 5);
          px(cx, cy - H * 0.4 + k, Math.abs(k) <= 2 ? 6 : 5);
        }
      }
    } else {
      const sc = 0.85 + reform * 0.15;
      const eTop = topPts.map(([x, y]) => [cx + x * sc, cy + y * sc]);
      const eBot = botPts.map(([x, y]) => [cx + x * sc, cy + y * sc]);
      if (reform > 0.45) {
        for (let y = 12; y <= 68; y++) {
          for (let x = 14; x <= 68; x++) {
            if (((x + y) & 1) !== 0) continue;
            if (Math.hypot((x - cx) / (R * sc), (y - cy) / (R * sc * 0.9)) < 0.72) px(x, y, 3);
          }
        }
      }
      for (let i = 0; i < 6; i++) {
        const j = (i + 1) % 6;
        const c = reform > 0.65 ? 5 : 4;
        line(eTop[i][0], eTop[i][1], eTop[j][0], eTop[j][1], c);
        if (i <= 3) line(eTop[i][0], eTop[i][1], eBot[i][0], eBot[i][1], 4);
        if (i < 3) line(eBot[i][0], eBot[i][1], eBot[j][0], eBot[j][1], c);
      }
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx]) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) if (out[i]) data[i] = PAL32[out[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return shieldshatter_iso;
},
function(){
const flamepillar_iso = (() => {
  // 炎の柱（iso）　12fps・36コマ
  const S = 82;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const PAL_HEX = [
    "", "#300c10", "#7a1612", "#ce3016", "#f46e1a", "#ffb62a", "#ffee76", "#fffff8",
  ];
  const PAL32 = new Uint32Array(PAL_HEX.length);
  for (let i = 1; i < PAL_HEX.length; i++) {
    const n = parseInt(PAL_HEX[i].slice(1), 16);
    PAL32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;
  const cx = 41, topY = 14, botY = 60, aspect = 0.48;

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 7 || iy >= S - 7) return;
    if (c > grid[iy * S + ix] || grid[iy * S + ix] === 0) grid[iy * S + ix] = c;
  }
  function disc(x0, y0, r, c) {
    const ri = Math.ceil(r), r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) px(x0 + dx, y0 + dy, c);
      }
    }
  }
  function lickTongue(bx, by, h, baseW, lean) {
    const steps = Math.ceil(h * 1.5);
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const y = by - f * h;
      const x = bx + Math.sin(f * Math.PI * 1.1) * lean * 3.4 + lean * f * 1.8;
      const hw = baseW * Math.pow(1 - f, 0.85);
      const hwi = Math.ceil(hw);
      for (let dx = -hwi; dx <= hwi; dx++) {
        if (Math.abs(dx) > hw + 0.1) continue;
        const rn = Math.abs(dx) / Math.max(0.5, hw);
        px(x + dx, y, f > 0.72 ? 3 : rn < 0.35 && f < 0.45 ? 5 : rn < 0.7 ? 4 : 3);
      }
    }
  }
  function drawBaseRingHalf(rx, front, phase) {
    const ry = rx * aspect;
    const steps = 90;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * TAU;
      const s = Math.sin(a);
      if (front ? s < 0 : s >= 0) continue;
      const jit = Math.sin(a * 7 - phase * 3) * 1.4;
      const ex = cx + Math.cos(a) * (rx + jit);
      const ey = botY + s * (ry + jit * 0.38);
      disc(ex, ey, front ? 2.2 : 1.5, 2);
      disc(ex, ey - 0.5, front ? 1.65 : 1.1, 3);
      disc(ex, ey - 0.9, front ? 1.1 : 0.75, front ? 5 : 4);
      if (front && Math.sin(a * 5 + phase * 4) > 0.25) px(ex, ey - 1.2, 6);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    drawBaseRingHalf(20.0, false, phase);

    for (let y = topY + 6; y <= botY; y++) {
      const ny = (botY - y) / (botY - topY);
      const sway = Math.sin(ny * 6.5 - phase * 2) * 2.1;
      const taper = Math.pow(1 - ny, 0.44) * 13.0 + 1.6;
      const ripple = Math.sin(ny * 14 - phase * 4) * 2.2;
      const hw = Math.max(1.0, taper + ripple * 0.65);
      const helix = Math.sin(ny * 11 - phase * 2) * hw * 0.38;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const rn = Math.abs(dx) / Math.max(1, hw);
        if (rn > 1) continue;
        const hDist = Math.abs(dx - helix) / Math.max(1, hw);
        const pulse = Math.sin(ny * 7 - phase * 3) * 0.5 + 0.5;
        let c;
        if (ny < 0.68 && (rn < 0.28 + pulse * 0.1 || hDist < 0.18) && ny > 0.06) c = 7;
        else if (rn < 0.48 || hDist < 0.30) c = 6;
        else if (rn < 0.70) c = 5;
        else if (rn < 0.86) c = 4;
        else if (rn < 0.96) c = 3;
        else c = 2;
        px(cx + sway + dx, y, c);
      }
    }

    const tongues = [
      { oy: 0, ox: -11, h: 19, w: 4.5, lean: -1, ph: 0.0 },
      { oy: -4, ox: 11, h: 20, w: 4.5, lean: 1, ph: 0.3 },
      { oy: -18, ox: -9, h: 17, w: 4.0, lean: -1, ph: 0.55 },
      { oy: -20, ox: 9, h: 16, w: 3.9, lean: 1, ph: 0.8 },
      { oy: -32, ox: -4, h: 15, w: 3.6, lean: -0.7, ph: 0.15 },
      { oy: -33, ox: 4, h: 15, w: 3.6, lean: 0.7, ph: 0.65 },
      { oy: -34, ox: 0, h: 16, w: 4.6, lean: Math.sin(phase * 2) * 0.6, ph: 0.4 },
    ];
    for (const tg of tongues) {
      const wave = Math.sin(phase * 2 + tg.ph * TAU);
      lickTongue(cx + tg.ox + wave * 1.3, botY + tg.oy, tg.h + wave * 2.5, tg.w, tg.lean + wave * 0.35);
    }

    drawBaseRingHalf(20.0, true, phase);

    for (let i = 0; i < 10; i++) {
      const eu = (u + i * 0.1) % 1;
      const ang = eu * TAU * 1.4 + i * 0.65;
      const r = 13 + (i % 3) * 3.0 + eu * 3.5;
      const ex = cx + Math.cos(ang) * r;
      const ey = botY - 4 - eu * 44 + Math.sin(ang) * r * 0.18;
      px(ex, ey, eu < 0.35 ? 6 : eu < 0.7 ? 5 : 4);
      if (i % 3 === 0) px(ex, ey + 1, 3);
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx]) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) if (out[i]) data[i] = PAL32[out[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return flamepillar_iso;
},
function(){
const windvortex_iso = (() => {
  // 風の竜巻（iso）　12fps・36コマ
  const S = 82;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const PAL_HEX = [
    "", "#12342e", "#206652", "#3ea880", "#7ee0ae", "#c8fae0", "#ffffff",
  ];
  const PAL32 = new Uint32Array(PAL_HEX.length);
  for (let i = 1; i < PAL_HEX.length; i++) {
    const n = parseInt(PAL_HEX[i].slice(1), 16);
    PAL32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;
  const cx = 41, aspect = 0.46;

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 3 || ix >= S - 3 || iy < 3 || iy >= S - 3) return;
    grid[iy * S + ix] = c;
  }
  function disc(x0, y0, r, c) {
    const ri = Math.ceil(r), r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) px(x0 + dx, y0 + dy, c);
      }
    }
  }
  function drawWindBands(front, phase) {
    const bands = 6;
    for (let b = 0; b < bands; b++) {
      const ny = b / (bands - 1);
      const cy = 62 - ny * 40;
      const sway = Math.sin(ny * 4.5 - phase * 2) * 3.0;
      const rx = 7.5 + ny * 18.0;
      const ry = rx * aspect;
      const rot = phase * 2 + b * 0.9;
      const steps = 100;
      for (let i = 0; i <= steps; i++) {
        const a = (i / steps) * TAU;
        const z = Math.sin(a);
        if (front ? z < 0 : z >= 0) continue;
        const gap = Math.sin(a - rot);
        if (gap < -0.52) continue;
        const ex = cx + sway + Math.cos(a) * rx;
        const ey = cy + z * ry;
        const th = (front ? 2.2 : 1.55) * (0.75 + 0.35 * ny) * (gap > 0.2 ? 1.1 : 0.78);
        disc(ex, ey, th, front ? 3 : 2);
        disc(ex, ey - 0.35, th * 0.68, front ? 4 : 3);
        if (front && gap > -0.1) px(ex, ey - 0.65, gap > 0.35 ? 6 : 5);
      }
    }
  }
  function drawBlade(bx, by, ang, sz) {
    const steps = 16;
    for (let i = 0; i <= steps; i++) {
      const p = i / steps;
      const a = ang + (p - 0.5) * 1.9;
      const x = bx + Math.cos(a) * sz;
      const y = by + Math.sin(a) * sz * 0.72;
      disc(x, y, Math.sin(p * Math.PI) * 1.7, 4);
      px(x + Math.cos(a) * 0.4, y + Math.sin(a) * 0.3, p > 0.2 && p < 0.8 ? 6 : 5);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    drawWindBands(false, phase);

    const blades = [
      { y: 23, r: 27.0, ph: 0.0, sz: 5.0 },
      { y: 39, r: 21.0, ph: 2.1, sz: 4.4 },
      { y: 54, r: 14.5, ph: 4.2, sz: 3.8 },
    ];
    for (const bl of blades) {
      const a = phase * 2 + bl.ph;
      if (Math.sin(a) < 0) {
        drawBlade(cx + Math.cos(a) * bl.r, bl.y + Math.sin(a) * bl.r * aspect, a, bl.sz);
      }
    }

    // Undulating central funnel core
    for (let y = 16; y <= 64; y++) {
      const ny = (64 - y) / 48;
      const sway = Math.sin(ny * 4.5 - phase * 2) * 3.0 + Math.sin(ny * 9 - phase * 4) * 1.4;
      const hw = 1.8 + ny * 4.5;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const rn = Math.abs(dx) / Math.max(1, hw);
        if (rn > 1) continue;
        px(cx + sway + dx, y, rn < 0.35 ? 6 : rn < 0.7 ? 5 : 4);
      }
    }

    drawWindBands(true, phase);

    for (const bl of blades) {
      const a = phase * 2 + bl.ph;
      if (Math.sin(a) >= 0) {
        drawBlade(cx + Math.cos(a) * bl.r, bl.y + Math.sin(a) * bl.r * aspect, a, bl.sz);
      }
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx]) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) if (out[i]) data[i] = PAL32[out[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return windvortex_iso;
},
function(){
const meteorcrater_iso = (() => {
  // 隕石落下跡（iso）　12fps・48コマ
  const S = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const PAL_HEX = [
    "", "#221216", "#442a2a", "#72463e", "#9e604c",
    "#ba2416", "#f4661a", "#ffc62e", "#fffaba",
  ];
  const PAL32 = new Uint32Array(PAL_HEX.length);
  for (let i = 1; i < PAL_HEX.length; i++) {
    const n = parseInt(PAL_HEX[i].slice(1), 16);
    PAL32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;
  const cx = 41, cy = 51, aspect = 0.50;

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 3 || ix >= S - 3 || iy < 3 || iy >= S - 3) return;
    grid[iy * S + ix] = c;
  }
  function disc(x0, y0, r, c) {
    const ri = Math.ceil(r), r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) px(x0 + dx, y0 + dy, c);
      }
    }
  }
  const cracks = [
    [0.08, 29.0], [0.95, 26.0], [2.12, 27.0],
    [3.08, 29.0], [4.15, 23.0], [5.25, 24.0],
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const pulse = Math.sin(phase * 2) * 0.5 + 0.5;
    const flicker = Math.sin(phase * 4) * 0.5 + 0.5;
    const rx = 31.0, ry = rx * aspect;

    // 1. Thick isometric crater rim base slab / underside cliff edge
    for (let dy = -Math.ceil(ry + 3); dy <= Math.ceil(ry + 8); dy++) {
      for (let dx = -Math.ceil(rx + 3); dx <= Math.ceil(rx + 3); dx++) {
        const a = Math.atan2((dy - 4) / ry, dx / rx);
        const jag = Math.sin(a * 7 + 0.5) * 0.08 + Math.cos(a * 11) * 0.04;
        const rn = Math.hypot(dx / rx, (dy - 4) / ry) + jag;
        if (rn <= 1.0 && dy > 0) px(cx + dx, cy + dy, rn > 0.85 ? 2 : 3);
      }
    }
    // 2. Concave 2:1 crater bowl surface with molten magma center
    for (let dy = -Math.ceil(ry + 3); dy <= Math.ceil(ry + 3); dy++) {
      for (let dx = -Math.ceil(rx + 3); dx <= Math.ceil(rx + 3); dx++) {
        const a = Math.atan2(dy / ry, dx / rx);
        const jag = Math.sin(a * 7 + 0.5) * 0.08 + Math.cos(a * 11) * 0.04;
        const rn = Math.hypot(dx / rx, dy / ry) + jag;
        if (rn > 1.0) continue;
        let c;
        if (rn < 0.36 + pulse * 0.06) c = pulse > 0.45 ? 8 : 7;
        else if (rn < 0.58) c = dy < 0 ? 6 : 7;
        else if (rn < 0.73) c = (dy < 0 && ((dx + dy) & 1) === 0) ? 5 : 2;
        else if (rn < 0.88) c = dy > 2 ? 4 : 3;
        else c = dy < 0 ? 2 : 4;
        px(cx + dx, cy + dy, c);
      }
    }

    // 3. Radial glowing 2:1 lava cracks
    for (let i = 0; i < cracks.length; i++) {
      const [baseA, len] = cracks[i];
      for (let s = 0; s <= 28; s++) {
        const p = s / 28;
        const r = 5.0 + p * len * (0.94 + 0.06 * pulse);
        const a = baseA + Math.sin(p * 11 + i * 2.1) * 0.14;
        const ex = cx + Math.cos(a) * r;
        const ey = cy + Math.sin(a) * r * aspect;
        const w = (1 - p * 0.65) * 2.1;
        disc(ex, ey, w, 5);
        disc(ex, ey, Math.max(0.5, w * 0.62), (pulse > 0.45 || p < 0.5) ? 7 : 6);
        if (p < 0.48 && pulse > 0.3) px(ex, ey, 8);
      }
    }

    // 4. Back rocky crater rim chunks (occluded behind fire pillar!)
    const backRocks = [[-22, -4, 4.2], [22, -3, 4.0], [-12, -11, 4.2], [12, -11, 4.0]];
    for (const [ox, oy, rr] of backRocks) {
      const bx = cx + ox, by = cy + oy;
      const ri = Math.ceil(rr);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > rr * rr) continue;
          const innerLit = (dx * -ox + dy * -oy) > rr * 0.6;
          px(bx + dx, by + dy, innerLit ? 5 : (dy < 0 ? 4 : 2));
        }
      }
    }

    // 5. Erupting orange fire pillar
    const pTop = 10 + (1 - pulse) * 3.5;
    for (let y = Math.round(pTop); y <= cy - 2; y++) {
      const ny = (cy - 2 - y) / Math.max(1, cy - 2 - pTop);
      const sway = Math.sin(ny * 7 - phase * 3) * 2.3;
      const hw = (10.5 * Math.pow(1 - ny, 0.55) + 2.0) + Math.sin(ny * 10 - phase * 4) * 1.5;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const rn = Math.abs(dx) / Math.max(1, hw);
        if (rn > 1) continue;
        if (ny > 0.72 && rn > 0.65 && Math.sin(y * 1.1 + phase * 3) < 0) continue;
        let c;
        if (rn < 0.30 && ny < 0.68) c = 8;
        else if (rn < 0.55 && ny < 0.85) c = 7;
        else if (rn < 0.78) c = 6;
        else c = 5;
        px(cx + sway + dx, y, c);
      }
    }

    // 6. Front crater rim boulders occluding lower base
    const frontRocks = [[-16, 10, 4.4], [16, 10, 4.1], [0, 13, 4.6], [-25, 5, 3.2], [25, 5, 3.3]];
    for (const [ox, oy, rr] of frontRocks) {
      const bx = cx + ox, by = cy + oy;
      const ri = Math.ceil(rr);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > rr * rr) continue;
          const innerLit = (dx * -ox + dy * -oy) > rr * 0.6;
          px(bx + dx, by + dy, innerLit ? 5 : (dy < 0 ? 4 : 2));
        }
      }
    }

    // 7. Rising ember sparks
    for (let i = 0; i < 9; i++) {
      const eu = (u + i * 0.111) % 1;
      const side = i % 2 === 0 ? -1 : 1;
      const ex = cx + side * (6 + (i % 4) * 5.0) + Math.sin(eu * TAU * 2 + i) * 2.0;
      const ey = cy - 6 - eu * 40;
      px(ex, ey, eu < 0.35 ? 8 : eu < 0.65 ? 7 : 6);
      if (flicker > 0.4 && i % 3 === 0) px(ex, ey + 1, 5);
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx]) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) if (out[i]) data[i] = PAL32[out[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return meteorcrater_iso;
},
function(){
const waterpillar_iso = (() => {
  // 水柱（iso）　12fps・36コマ
  const S = 82;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const PAL_HEX = [
    "", "#101e44", "#164498", "#267eda", "#52bcf6", "#ace8ff", "#ffffff",
  ];
  const PAL32 = new Uint32Array(PAL_HEX.length);
  for (let i = 1; i < PAL_HEX.length; i++) {
    const n = parseInt(PAL_HEX[i].slice(1), 16);
    PAL32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;
  const cx = 41, topY = 18, botY = 58, aspect = 0.48;

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 3 || ix >= S - 3 || iy < 3 || iy >= S - 3) return;
    grid[iy * S + ix] = c;
  }
  function disc(x0, y0, r, c) {
    const ri = Math.ceil(r), r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) px(x0 + dx, y0 + dy, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const surge = Math.sin(phase * 2) * 0.5 + 0.5;
    const ringU = (u * 2) % 1;
    const rx = 15 + ringU * 12.5;
    const ry = rx * aspect;

    // 1. Back half of 2:1 foam base ripple ring
    for (let i = 0; i < 100; i++) {
      const a = (i / 100) * TAU;
      if (Math.sin(a) >= 0) continue;
      const ex = cx + Math.cos(a) * rx;
      const ey = botY + Math.sin(a) * ry;
      const th = 2.3 + Math.sin(a * 8 + phase * 3) * 0.65;
      disc(ex, ey, th, 3);
      disc(ex, ey - 0.5, th * 0.66, 5);
    }

    // 2. Cylindrical water pillar with curved side shading
    for (let y = topY; y <= botY; y++) {
      const ny = (botY - y) / (botY - topY);
      const flare = ny > 0.78 ? (ny - 0.78) * 16 : 0;
      const baseFlare = ny < 0.16 ? (0.16 - ny) * 20 : 0;
      const hw = 8.4 + flare + baseFlare + Math.sin(ny * 10 - phase * 3) * 1.1;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const rn = Math.abs(dx) / Math.max(1, hw);
        if (rn > 1) continue;
        const streak = Math.sin(dx * 0.8) + Math.sin(y * 0.42 + phase * 4);
        let c;
        if (dx > hw * 0.50) c = 2;
        else if (dx < -hw * 0.35 && streak > -0.2) c = 5;
        else if (rn < 0.32 && streak > 0.4) c = 6;
        else if (streak > 0.85) c = 5;
        else if (dx < 0) c = 4;
        else c = 3;
        if (ny > 0.88 && streak > -0.3) c = Math.max(c, 5);
        px(cx + dx, y, c);
      }
    }

    // 3. Sculpted foam crown cap dome (oblate isometric top)
    const crownPuffs = [
      [-8, topY + 2, 4.8], [8, topY + 2, 4.8],
      [-4, topY - 1, 5.0], [4, topY - 1, 5.0],
      [0, topY - 1, 5.4 + surge * 0.8],
      [0, topY + 4, 4.6],
    ];
    for (const [ox, oy, rr] of crownPuffs) {
      const wob = Math.sin(phase * 2 + ox) * 1.1;
      disc(cx + ox, oy + wob, rr, 4);
      disc(cx + ox, oy - 1 + wob, rr * 0.72, 5);
      disc(cx + ox - 0.5, oy - 1.7 + wob, rr * 0.44, 6);
    }

    // 4. 3D water splashes arcing radially from crown
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * TAU + 0.25;
      const du = (u * 2 + (i % 4) * 0.25) % 1;
      const spread = 10 + (i % 3) * 4.0;
      const dist = 7 + du * (12 + spread);
      const wx = cx + Math.cos(ang) * dist;
      const wy = topY + Math.sin(ang) * dist * 0.25 + Math.pow(du - 0.25, 2) * 52 - 3.5;
      if (wy > 68 || wx < 6 || wx > S - 7) continue;
      const dr = 1.6 + (1 - du) * 1.3;
      disc(wx, wy, dr, 3);
      disc(wx, wy - 0.4, dr * 0.65, du < 0.35 ? 6 : 5);
    }

    // 5. Front half of 2:1 foam base ripple ring
    for (let i = 0; i < 100; i++) {
      const a = (i / 100) * TAU;
      if (Math.sin(a) < 0) continue;
      const ex = cx + Math.cos(a) * rx;
      const ey = botY + Math.sin(a) * ry;
      const th = 2.6 + Math.sin(a * 7 - phase * 3) * 0.8;
      disc(ex, ey, th, 4);
      disc(ex, ey - 0.5, th * 0.7, 5);
      if (th > 2.3) disc(ex, ey - 0.9, th * 0.42, 6);
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx]) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) if (out[i]) data[i] = PAL32[out[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return waterpillar_iso;
},
function(){
const petalswirl_iso = (() => {
  // 花吹雪（iso）　12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const PAL_HEX = [
    "", "#4c1e34", "#a84c70", "#e884a8", "#ffc0d6", "#fff0f6", "#ffffff",
  ];
  const PAL32 = new Uint32Array(PAL_HEX.length);
  for (let i = 1; i < PAL_HEX.length; i++) {
    const n = parseInt(PAL_HEX[i].slice(1), 16);
    PAL32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    grid[iy * S + ix] = c;
  }
  function drawPetal(cx, cy, ang, flip, scale, darkSide) {
    const cs = Math.cos(ang), sn = Math.sin(ang);
    const len = 4.9 * scale;
    const wid = 3.3 * scale * Math.max(0.32, Math.abs(flip));
    const r = Math.ceil(len + 1);
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const lx = dx * cs + dy * sn;
        const ly = -dx * sn + dy * cs;
        const u = (lx + len) / (2 * len);
        if (u < 0 || u > 1) continue;
        const w = wid * Math.sin(Math.pow(u, 0.72) * Math.PI) * 1.15;
        if (Math.abs(ly) > w) continue;
        if (u > 0.74 && Math.abs(ly) < (u - 0.74) * 5.0 * scale) continue;
        let c;
        if (darkSide) c = u < 0.3 ? 3 : 2;
        else {
          c = u < 0.25 ? 6 : u < 0.62 ? 4 : 3;
          if (ly < -w * 0.2 && u > 0.25 && u < 0.8) c = Math.max(c, 5);
        }
        px(cx + dx, cy + dy, c);
      }
    }
  }

  const petals = [
    { ph: 0.00, off: -11, sc: 1.02 }, { ph: 0.08, off: 8, sc: 0.94 },
    { ph: 0.16, off: -2, sc: 1.12 },  { ph: 0.24, off: 13, sc: 0.92 },
    { ph: 0.32, off: -13, sc: 0.88 }, { ph: 0.40, off: 3, sc: 1.08 },
    { ph: 0.48, off: 11, sc: 0.96 },  { ph: 0.56, off: -6, sc: 1.10 },
    { ph: 0.64, off: 5, sc: 0.86 },   { ph: 0.72, off: -12, sc: 0.98 },
    { ph: 0.80, off: 12, sc: 1.02 },  { ph: 0.88, off: -3, sc: 0.94 },
    { ph: 0.95, off: -9, sc: 0.96 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    // Subtle 2:1 diagonal breeze glints (far-left -> near-right)
    for (let i = 0; i < 6; i++) {
      const pu = (u + i * 0.166) % 1;
      const sx = 14 + pu * 52;
      const sy = 25 + pu * 26 + (i % 2 === 0 ? -10 : 10) + Math.sin(pu * TAU + i) * 2.8;
      px(sx, sy, 6); px(sx + 1, sy, 5);
    }

    // Sort back-to-front along isometric depth so near petals overlap cleanly & look bigger
    const drawn = petals.map((p, i) => {
      const pu = (u + p.ph) % 1;
      const depthScale = 0.82 + pu * 0.34;
      const x = 14 + pu * 52 + Math.sin(pu * TAU * 1.5 + i) * 2.0;
      const y = 26 + pu * 26 + Math.sin(pu * TAU + i * 0.8) * 4.5 + p.off * 0.72;
      const ang = pu * TAU * (i % 2 === 0 ? 1 : -1) + i * 0.9;
      const flip = Math.cos(phase * 2 + i * 1.3);
      return { x, y, ang, flip, sc: p.sc * depthScale, z: pu * 10 + p.off * 0.2 };
    });
    drawn.sort((a, b) => a.z - b.z);
    for (const d of drawn) drawPetal(d.x, d.y, d.ang, d.flip, d.sc, d.flip < 0);

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx]) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) if (out[i]) data[i] = PAL32[out[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return petalswirl_iso;
},
function(){
const lightningchain_iso = (() => {
  // 電撃鎖（iso）　12fps・36コマ
  const S = 82;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const PAL_HEX = [
    "", "#101638", "#1c3886", "#367ae2", "#6cd6ff", "#c6f6ff", "#ffffff",
  ];
  const PAL32 = new Uint32Array(PAL_HEX.length);
  for (let i = 1; i < PAL_HEX.length; i++) {
    const n = parseInt(PAL_HEX[i].slice(1), 16);
    PAL32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    grid[iy * S + ix] = c;
  }
  function disc(x0, y0, r, c) {
    const ri = Math.ceil(r), r2 = r * r;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy <= r2) px(x0 + dx, y0 + dy, c);
      }
    }
  }
  function sharpSeg(x0, y0, x1, y1, c) {
    const d = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.8));
    for (let i = 0; i <= d; i++) {
      const f = i / d;
      px(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, c);
    }
  }
  function drawLink(cx, cy, ang, edgeOn, energy) {
    const cs = Math.cos(ang), sn = Math.sin(ang);
    if (edgeOn) {
      for (let k = -4.6; k <= 4.6; k += 0.6) {
        const px0 = cx + k * cs, py0 = cy + k * sn;
        disc(px0, py0 + 0.5, 1.65, 2);
        disc(px0, py0 - 0.3, 1.05, energy > 0.5 ? 6 : 4);
      }
      return;
    }
    const rx = 5.6, ry = 3.7;
    for (let i = 0; i < 42; i++) {
      const a = (i / 42) * TAU;
      const lx = Math.cos(a) * rx, ly = Math.sin(a) * ry;
      const px0 = cx + lx * cs - ly * sn, py0 = cy + lx * sn + ly * cs;
      disc(px0, py0 + 0.6, 1.5, 2);
      disc(px0, py0, 0.98, energy > 0.6 ? 6 : (Math.sin(a) < 0 ? 4 : 3));
      if (energy > 0.45 && Math.sin(a) < 0.1) px(px0, py0, 6);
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
    // Run diagonally along 2:1 isometric axis with clean padding inside 82px!
    for (let i = 0; i < linkCount; i++) {
      const f = i / (linkCount - 1);
      const lx = 17 + f * 48;
      const ly = 51 - f * 21 + Math.sin(f * TAU - phase) * 6.5;
      const slope = -0.44 + Math.cos(f * TAU - phase) * 0.35;
      pts.push([lx, ly, Math.atan(slope), f]);
    }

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

    const seed = Math.floor(t / 2) * 2.3;
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0, , f0] = pts[i];
      const [x1, y1, , f1] = pts[i + 1];
      const energy = Math.exp(-Math.pow(((f0 + f1) * 0.5 - pulsePos) / 0.26, 2));
      if (energy < 0.12 && (i + Math.floor(t / 3)) % 2 === 1) continue;
      const sign = ((i + Math.floor(t / 3)) & 1) === 0 ? -1 : 1;
      const mx = (x0 + x1) * 0.5;
      const my = (y0 + y1) * 0.5 + sign * (5.6 + energy * 3.4 + Math.sin(seed + i * 3) * 1.3);
      sharpSeg(x0, y0, mx, my, energy > 0.35 ? 6 : 4);
      sharpSeg(mx, my, x1, y1, energy > 0.35 ? 6 : 4);
    }

    const act = pts[Math.round(pulsePos * (pts.length - 1))];
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU + t * 0.65;
      const r1 = 5.4, r2 = 9.5 + (k % 2) * 2.2;
      sharpSeg(act[0] + Math.cos(a) * r1, act[1] + Math.sin(a) * r1,
        act[0] + Math.cos(a) * r2, act[1] + Math.sin(a) * r2, k % 2 === 0 ? 6 : 5);
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx]) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) out[idx] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) if (out[i]) data[i] = PAL32[out[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lightningchain_iso;
}
]);
