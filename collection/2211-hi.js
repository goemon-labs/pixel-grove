window.pixelBatch("2211-hi",[
function(){
const warpbeam_hi = (() => {
  // ワープ光　12fps・48コマ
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
    hex("#101b42"), // 1 outline deep midnight indigo
    hex("#1e3d82"), // 2 outline cobalt rim
    hex("#1b3f94"), // 3 deep cobalt
    hex("#2d6bd1"), // 4 electric sapphire
    hex("#4ea0f5"), // 5 vibrant azure
    hex("#84d4ff"), // 6 bright sky cyan
    hex("#c8f0ff"), // 7 pale ice glow
    hex("#ffffff"), // 8 pure white beam core
  ]);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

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

  function drawRingHalf(cy, rx, ry, front, highlight) {
    const steps = 180;
    const th = front ? 4.4 : 3.0;
    const cRim = 3;
    const cMid = front ? (highlight > 0.5 ? 7 : 6) : 5;
    const cHi = highlight > 0.3 ? 8 : 7;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * TAU;
      const z = Math.sin(a);
      if (front ? z < 0 : z >= 0) continue;
      discMax(80 + Math.cos(a) * rx, cy + z * ry, th, cRim);
    }
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * TAU;
      const z = Math.sin(a);
      if (front ? z < 0 : z >= 0) continue;
      discMax(80 + Math.cos(a) * rx, cy + z * ry - 0.5, th * 0.72, cMid);
    }
    if (front) {
      for (let i = 0; i <= steps; i++) {
        const a = (i / steps) * TAU;
        const z = Math.sin(a);
        if (z < 0) continue;
        discMax(80 + Math.cos(a) * rx, cy + z * ry - 1.2, th * 0.36, cHi);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const cx = 80, topY = 14, botY = 142;
    const blink = Math.sin(phase * 4) * 0.5 + 0.5;
    const blinkAlt = Math.sin(phase * 4 + Math.PI) * 0.5 + 0.5;

    const rings = [0, 1, 2].map(i => {
      const baseY = 39 + i * 39;
      const osc = Math.sin(phase * 2 + i * 1.45) * 17;
      const cy = Math.max(27, Math.min(128, baseY + osc));
      const rx = 47 + Math.cos(phase * 2 + i * 1.45) * 5.6;
      const ry = 11.4;
      const hl = Math.max(0, Math.sin(phase * 2 + i * 1.45 + 0.7));
      return { cy, rx, ry, hl };
    });

    // 1. Back halves of horizontal warp rings
    for (const r of rings) drawRingHalf(r.cy, r.rx, r.ry, false, r.hl);

    // 2. Central slender pulsing vertical warp beam + blinking flanking energy streaks
    const streaks = [-26, -14, 14, 26];
    for (let y = topY; y <= botY; y++) {
      const ny = (y - topY) / (botY - topY);
      const endFade = Math.min(ny / 0.14, (1 - ny) / 0.14, 1);
      const hw = Math.round((8.0 + blink * 4.0) * (0.52 + 0.48 * endFade));
      for (let x = cx - hw; x <= cx + hw; x++) {
        const dx = Math.abs(x - cx);
        const rn = dx / Math.max(1, hw);
        const thr = BAYER[((y & 3) << 2) | (x & 3)] / 16;
        if (endFade < 1 && rn > 0.6 && thr > endFade) continue;
        const c = rn < 0.34 ? (blink > 0.22 ? 8 : 7) : rn < 0.64 ? 6 : rn < 0.85 ? 5 : 4;
        setMax(x, y, c);
      }

      for (let s = 0; s < streaks.length; s++) {
        const sx = cx + streaks[s];
        const act = (s === 1 || s === 2) ? blinkAlt : blink;
        const margin = (s === 0 || s === 3) ? 18 : 9;
        if (y < topY + margin || y > botY - margin) continue;
        const wave = Math.sin(y * 0.13 - phase * 4 + s * 1.6);
        if (wave < -0.25 && act < 0.55) continue;
        const c = act > 0.6 && wave > 0.2 ? 8 : (s === 1 || s === 2 ? 7 : 6);
        setMax(sx, y, c);
        setMax(sx + 1, y, Math.max(4, c - 1));
      }
    }

    // 3. Front halves of rings (clean occlusion over beam!)
    for (const r of rings) drawRingHalf(r.cy, r.rx, r.ry, true, r.hl);

    // 4. Tiny teleporting sparkles rising vertically along beam edges
    for (let i = 0; i < 10; i++) {
      const pu = (u * 2 + i * 0.1) % 1;
      const sx = cx + (i % 2 === 0 ? -1 : 1) * (32 + (i % 3) * 7);
      const sy = botY - 18 - pu * 102;
      const c = pu > 0.25 && pu < 0.75 ? 8 : 6;
      setMax(Math.round(sx), Math.round(sy), c);
      setMax(Math.round(sx), Math.round(sy + 2), 7);
      setMax(Math.round(sx), Math.round(sy + 4), 5);
    }

    // 5. Selective 1px deep indigo outline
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
return warpbeam_hi;
},
function(){
const focuslines_hi = (() => {
  // 集中線　12fps・24コマ
  const S = 164;
  const N = 24;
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
    hex("#422d12"), // 1 outline deep sepia-bronze
    hex("#704e1e"), // 2 outline warm ochre
    hex("#a87a26"), // 3 warm ochre edge
    hex("#e3b53b"), // 4 golden rim
    hex("#ffd966"), // 5 sunny yellow glow
    hex("#fff0a8"), // 6 pale yellow focus
    hex("#ffffff"), // 7 razor pure white core
  ]);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const LINE_COUNT = 24;

  function setMax(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const idx = iy * S + ix;
    if (grid[idx] === 0 || c > grid[idx]) grid[idx] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const swap = (t >> 1) & 1;
    const beat = Math.sin((t / N) * TAU * 4) * 0.5 + 0.5;
    grid.fill(0);

    const cx = 81.5, cy = 81.5;

    for (let i = 0; i < LINE_COUNT; i++) {
      const ang = (i / LINE_COUNT) * TAU + (swap ? 0.036 : -0.036);
      const isLong = ((i + swap) & 1) === 0;
      const cosA = Math.cos(ang), sinA = Math.sin(ang);
      const perpX = -sinA, perpY = cosA;

      const rInner = isLong ? 25.5 - beat * 5.2 : 37.5 - beat * 4.2;
      const rOuter = 68.0;
      const baseHalfW = isLong ? 5.6 + beat * 1.0 : 3.9 + beat * 0.6;

      const steps = 82;
      for (let s = 0; s <= steps; s++) {
        const p = s / steps;
        const r = rOuter + (rInner - rOuter) * p;
        const hw = baseHalfW * Math.pow(1 - p, 0.92);
        const px0 = cx + cosA * r;
        const py0 = cy + sinA * r;
        const hwi = Math.ceil(hw + 0.2);
        for (let k = -hwi; k <= hwi; k++) {
          const ad = Math.abs(k);
          if (ad > hw + 0.2) continue;
          let c;
          if (p > 0.72) c = ad < 1.1 ? 7 : 6;
          else if (ad <= hw * 0.42) c = 7;
          else if (ad <= hw * 0.66) c = 6;
          else if (ad <= hw * 0.84) c = isLong ? 5 : 4;
          else c = isLong ? 4 : 3;
          setMax(Math.round(px0 + perpX * k), Math.round(py0 + perpY * k), c);
        }
      }
    }

    // Crisp 1px selective sepia-bronze outline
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
return focuslines_hi;
},
function(){
const hitspark_hi = (() => {
  // ヒットスパーク　12fps・30コマ
  const S = 160;
  const N = 30;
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
    hex("#36130c"), // 1 outline deep espresso-crimson
    hex("#692212"), // 2 outline burnt amber
    hex("#942d12"), // 3 dark amber edge
    hex("#cf5214"), // 4 blazing red-orange
    hex("#f2831a"), // 5 vibrant orange
    hex("#ffbc2a"), // 6 vivid golden yellow
    hex("#ffe46e"), // 7 bright lemon flash
    hex("#fff6bf"), // 8 pale yellow hot
    hex("#ffffff"), // 9 incandescent white hit core
  ]);

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setMax(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const idx = iy * S + ix;
    if (grid[idx] === 0 || c > grid[idx]) grid[idx] = c;
  }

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

  function spike(cx, cy, ang, len, halfW, coreWhite) {
    const cosA = Math.cos(ang), sinA = Math.sin(ang);
    const px = -sinA, py = cosA;
    const steps = Math.ceil(len * 1.4);
    for (let s = 0; s <= steps; s++) {
      const p = s / steps;
      const hw = halfW * Math.pow(1 - p, 0.94);
      const bx = cx + cosA * len * p;
      const by = cy + sinA * len * p;
      const hwi = Math.ceil(hw + 0.2);
      for (let k = -hwi; k <= hwi; k++) {
        if (Math.abs(k) > hw + 0.15) continue;
        const rn = Math.abs(k) / Math.max(0.5, hw);
        let c;
        if (p < 0.42) c = rn < 0.46 ? (coreWhite ? 9 : 8) : rn < 0.72 ? 7 : 5;
        else if (p < 0.76) c = rn < 0.38 ? 8 : rn < 0.68 ? 6 : 4;
        else c = rn < 0.4 ? 6 : 4;
        setMax(Math.round(bx + px * k), Math.round(by + py * k), c);
      }
    }
  }

  const rays = [
    { a: -0.15, len: 51, w: 9.6 },
    { a: Math.PI * 0.42, len: 44, w: 8.2 },
    { a: Math.PI * 0.92, len: 53, w: 9.8 },
    { a: -Math.PI * 0.58, len: 46, w: 8.6 },
    { a: 0.48, len: 32, w: 6.2 },
    { a: 2.08, len: 34, w: 6.4 },
    { a: -2.55, len: 30, w: 5.9 },
    { a: -0.95, len: 34, w: 6.8 },
  ];

  const shards = [
    { a: 0.18, s: 1.0, ph: 0.0 }, { a: 0.85, s: 0.8, ph: 0.1 },
    { a: 1.52, s: 1.0, ph: 0.25 }, { a: 2.38, s: 0.88, ph: 0.05 },
    { a: -2.92, s: 0.95, ph: 0.3 }, { a: -2.12, s: 0.85, ph: 0.15 },
    { a: -1.32, s: 0.95, ph: 0.2 }, { a: -0.52, s: 0.9, ph: 0.08 },
    { a: 1.18, s: 0.72, ph: 0.4 }, { a: -1.78, s: 0.76, ph: 0.35 },
    { a: -0.28, s: 0.78, ph: 0.52 }, { a: 2.75, s: 0.82, ph: 0.65 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    const cx = 80, cy = 80;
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

    const cr = 16.0 * coreScale + 3.4;
    discMax(cx, cy, cr + 4.4, 4);
    discMax(cx, cy, cr + 2.2, 6);
    discMax(cx, cy, cr * 0.90, 7);
    discMax(cx, cy, cr * 0.72, 8);
    discMax(cx, cy, cr * 0.52, 9);

    for (let i = 0; i < shards.length; i++) {
      const sh = shards[i];
      const su = (u + sh.ph) % 1;
      const dist = 21 + su * 36 * sh.s;
      const len = (1 - su * 0.68) * 9.5;
      if (len < 1.6) continue;
      const sx = cx + Math.cos(sh.a) * dist;
      const sy = cy + Math.sin(sh.a) * dist;
      const col = su < 0.35 ? 9 : su < 0.62 ? 7 : 5;
      spike(sx, sy, sh.a, len, 1.9 * (1 - su * 0.5), su < 0.35);
      setMax(Math.round(sx), Math.round(sy), col);
    }

    // Selective 1px deep espresso-crimson outline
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
return hitspark_hi;
},
function(){
const shieldshatter_hi = (() => {
  // シールド破砕　12fps・48コマ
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
    hex("#12244a"), // 1 outline deep sapphire navy
    hex("#214a85"), // 2 outline crystal blue
    hex("#2058a0"), // 3 dark barrier blue
    hex("#368ad9"), // 4 rich cyan barrier
    hex("#60c0f2"), // 5 translucent crystal cyan
    hex("#a8e4fc"), // 6 bright crystal ice
    hex("#dcf7ff"), // 7 pale sheen
    hex("#ffffff"), // 8 crisp white fracture crack
  ]);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 80, cy = 80, R = 49.0;

  const hexPts = [];
  const shardDirs = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU - Math.PI / 2;
    hexPts.push([Math.cos(a) * R, Math.sin(a) * R]);
    const a2 = ((i + 0.5) / 6) * TAU - Math.PI / 2;
    shardDirs.push([Math.cos(a2), Math.sin(a2), (i % 2 === 0 ? 1 : -1) * 0.45]);
  }

  function setPx(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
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

  function line(x0, y0, x1, y1, r, c) {
    const len = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.3));
    for (let i = 0; i <= len; i++) {
      const f = i / len;
      const px = Math.round(x0 + (x1 - x0) * f);
      const py = Math.round(y0 + (y1 - y0) * f);
      if (r <= 1) setPx(px, py, c);
      else {
        setPx(px, py, c);
        setPx(px + 1, py, c);
        setPx(px, py + 1, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    let burst = 0, crack = 1, shrink = 1, reform = 0;
    if (u < 0.18) {
      burst = (u / 0.18) * 4.2;
    } else if (u < 0.68) {
      const k = (u - 0.18) / 0.50;
      burst = 4.2 + Math.pow(k, 0.85) * 24.0;
      shrink = 1.0 - k * 0.56;
    } else {
      reform = (u - 0.68) / 0.32;
      crack = 0;
    }

    if (reform === 0) {
      for (let i = 0; i < 6; i++) {
        const pA = hexPts[i];
        const pB = hexPts[(i + 1) % 6];
        const [dx, dy, spinRate] = shardDirs[i];
        const dist = burst * (i % 2 === 0 ? 1.0 : 0.86);
        const mx = (pA[0] + pB[0]) / 3;
        const my = (pA[1] + pB[1]) / 3;
        const rot = burst > 4.5 ? (burst - 4.5) * 0.035 * spinRate : 0;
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
        const edgeLen = Math.max(1, Math.hypot(v2[0] - v1[0], v2[1] - v1[1]));

        const xMin = Math.max(5, Math.floor(Math.min(v0[0], v1[0], v2[0]) - 1));
        const xMax = Math.min(S - 6, Math.ceil(Math.max(v0[0], v1[0], v2[0]) + 1));
        const yMin = Math.max(5, Math.floor(Math.min(v0[1], v1[1], v2[1]) - 1));
        const yMax = Math.min(S - 6, Math.ceil(Math.max(v0[1], v1[1], v2[1]) + 1));

        for (let y = yMin; y <= yMax; y++) {
          for (let x = xMin; x <= xMax; x++) {
            if (!triContains(x, y, v0[0], v0[1], v1[0], v1[1], v2[0], v2[1])) continue;
            const dOuter = Math.abs((y - v1[1]) * (v2[0] - v1[0]) - (x - v1[0]) * (v2[1] - v1[1])) / edgeLen;
            const sheen = ((x - cx) + (y - cy)) * 0.062;
            const thr = BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
            let c;
            if (dOuter < 4.5) c = dOuter < 2.2 ? 7 : 6;
            else if (dOuter < 8.0) c = 5;
            else if (sheen > -1.0 && sheen < 1.1) c = 7;
            else if (i === 0 || i === 5) c = thr > 0 ? 6 : 5;
            else if (i === 2 || i === 3) c = thr > 0.1 ? 4 : 3;
            else c = thr > 0 ? 5 : 4;
            setPx(x, y, c);
          }
        }
        // Subtle hexagonal honeycomb line etching inside crystal
        if (crack > 0.5) {
          line(v0[0], v0[1], v1[0], v1[1], 2, 8);
          line(v0[0], v0[1], v2[0], v2[1], 2, 8);
        }
        line(v1[0], v1[1], v2[0], v2[1], 1, burst < 9 ? 7 : 6);
      }

      // Flying sharp diamond crystal splinters
      if (burst > 2.2) {
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * TAU - Math.PI / 2 + 0.18;
          const r = Math.min(68, 32 + burst * 1.45);
          const sx = Math.round(cx + Math.cos(a) * r);
          const sy = Math.round(cy + Math.sin(a) * r);
          setPx(sx, sy, 8);
          setPx(sx + Math.round(Math.cos(a) * 2), sy + Math.round(Math.sin(a) * 2), 6);
          setPx(sx - Math.round(Math.cos(a) * 1.5), sy - Math.round(Math.sin(a) * 1.5), 5);
        }
      }

      // Central impact fracture star
      if (u < 0.16) {
        for (let k = -8; k <= 8; k++) {
          const c = Math.abs(k) <= 3 ? 8 : 6;
          setPx(cx + k, cy, c);
          setPx(cx, cy + k, c);
        }
      }
    } else {
      // Re-forming translucent hexagon barrier outline
      const sc = 0.85 + reform * 0.15;
      for (let i = 0; i < 6; i++) {
        const a0 = hexPts[i], b0 = hexPts[(i + 1) % 6];
        const x0 = cx + a0[0] * sc, y0 = cy + a0[1] * sc;
        const x1 = cx + b0[0] * sc, y1 = cy + b0[1] * sc;
        const steps = 60;
        for (let s = 0; s <= steps; s++) {
          if (reform < 0.7 && (s + i * 5) % 4 === 0) continue;
          const f = s / steps;
          const px = x0 + (x1 - x0) * f;
          const py = y0 + (y1 - y0) * f;
          setPx(Math.round(px), Math.round(py), reform > 0.65 ? 8 : 6);
          setPx(Math.round(px + (cx - px) * 0.06), Math.round(py + (cy - py) * 0.06), 5);
          setPx(Math.round(px + (cx - px) * 0.12), Math.round(py + (cy - py) * 0.12), 4);
        }
      }
      if (reform > 0.42) {
        for (let i = 0; i < 6; i++) {
          const pA = hexPts[i], pB = hexPts[(i + 1) % 6];
          const xMin = Math.floor(cx + Math.min(0, pA[0], pB[0]) * sc);
          const xMax = Math.ceil(cx + Math.max(0, pA[0], pB[0]) * sc);
          const yMin = Math.floor(cy + Math.min(0, pA[1], pB[1]) * sc);
          const yMax = Math.ceil(cy + Math.max(0, pA[1], pB[1]) * sc);
          for (let y = yMin; y <= yMax; y++) {
            for (let x = xMin; x <= xMax; x++) {
              const thr = BAYER[((y & 3) << 2) | (x & 3)] / 16;
              if (thr > (reform - 0.35) * 0.85) continue;
              if (triContains(x, y, cx, cy, cx + pA[0] * sc, cy + pA[1] * sc, cx + pB[0] * sc, cy + pB[1] * sc)) {
                setPx(x, y, 5);
              }
            }
          }
        }
      }
    }

    // Selective 1px deep sapphire-navy outline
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
return shieldshatter_hi;
},
function(){
const flamepillar_hi = (() => {
  // 炎の柱　12fps・36コマ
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
    hex("#300b10"), // 1 outline soot maroon
    hex("#5c1314"), // 2 outline warm crimson
    hex("#7a1614"), // 3 dark crimson rim
    hex("#b52916"), // 4 fiery scarlet
    hex("#e65318"), // 5 blazing orange-red
    hex("#fc8b1e"), // 6 vivid orange
    hex("#ffbe2e"), // 7 golden amber flame
    hex("#ffe66b"), // 8 hot yellow core
    hex("#fff8c7"), // 9 pale incandescent yellow
    hex("#ffffff"), // 10 white-hot core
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

  function lickTongue(bx, by, h, baseW, lean) {
    const steps = Math.ceil(h * 1.4);
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const y = Math.round(by - f * h);
      const x = bx + Math.sin(f * Math.PI * 1.1) * lean * 8.0 + lean * f * 4.5;
      const hw = baseW * Math.pow(1 - f, 0.85);
      const hwi = Math.ceil(hw + 0.2);
      for (let dx = -hwi; dx <= hwi; dx++) {
        if (Math.abs(dx) > hw + 0.15) continue;
        const px = Math.round(x + dx);
        const rn = Math.abs(dx) / Math.max(0.6, hw);
        const thr = BAYER[((y & 3) << 2) | (px & 3)] / 16 - 0.5;
        const v = (1 - f * 0.72) * (1 - rn * 0.65) + thr * 0.12;
        const c = v > 0.68 ? 8 : v > 0.50 ? 7 : v > 0.34 ? 6 : v > 0.18 ? 5 : 4;
        setMax(px, y, c);
      }
    }
  }

  const tongues = [
    { oy: 0, ox: -23, h: 41, w: 10.2, lean: -1, ph: 0.0 },
    { oy: -9, ox: 23, h: 44, w: 10.2, lean: 1, ph: 0.3 },
    { oy: -41, ox: -20, h: 39, w: 9.2, lean: -1, ph: 0.55 },
    { oy: -46, ox: 20, h: 37, w: 8.8, lean: 1, ph: 0.8 },
    { oy: -78, ox: -11, h: 35, w: 8.2, lean: -0.7, ph: 0.15 },
    { oy: -80, ox: 11, h: 37, w: 8.2, lean: 0.7, ph: 0.65 },
    { oy: -83, ox: 0, h: 42, w: 11.0, lean: 0, ph: 0.4 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const cx = 80, topY = 18, botY = 138;

    // 1. Roaring helical flame column with Bayer-dithered temperature bands
    for (let y = topY + 13; y <= botY; y++) {
      const ny = (botY - y) / (botY - topY);
      const sway = Math.sin(ny * 6.5 - phase * 2) * 5.0;
      const taper = Math.pow(1 - ny, 0.42) * 27.5 + 3.4;
      const ripple = Math.sin(ny * 14 - phase * 4) * 5.4;
      const baseRound = ny < 0.09 ? Math.sin((ny / 0.09) * (Math.PI / 2)) : 1;
      const hw = Math.max(2.0, (taper + ripple * 0.65) * baseRound);
      const helix = Math.sin(ny * 11 - phase * 2) * hw * 0.38;
      const pulse = Math.sin(ny * 7 - phase * 3) * 0.5 + 0.5;

      const hwi = Math.ceil(hw);
      for (let dx = -hwi; dx <= hwi; dx++) {
        const rn = Math.abs(dx) / Math.max(1, hw);
        if (rn > 1) continue;
        const px = Math.round(cx + sway + dx);
        const hDist = Math.abs(dx - helix) / Math.max(1, hw);
        const thr = BAYER[((y & 3) << 2) | (px & 3)] / 16 - 0.5;
        let c;
        if (ny < 0.70 && ny > 0.05 && (rn < 0.28 + pulse * 0.10 || hDist < 0.15)) {
          c = rn < 0.20 + pulse * 0.06 || hDist < 0.09 ? 10 : 9;
        } else {
          const heat = Math.max(1 - rn, (1 - hDist) * 0.85) + thr * 0.14 - ny * 0.18;
          c = heat > 0.74 ? 9 : heat > 0.56 ? 8 : heat > 0.38 ? 7 : heat > 0.22 ? 6 : heat > 0.08 ? 5 : 4;
        }
        setMax(px, y, c);
      }
    }

    // 2. Sharp upward-licking side flame tongues breaking silhouette
    for (let i = 0; i < tongues.length; i++) {
      const tg = tongues[i];
      const wave = Math.sin(phase * 2 + tg.ph * TAU);
      const lean = i === 6 ? Math.sin(phase * 2) * 0.6 : tg.lean;
      lickTongue(
        cx + tg.ox + wave * 3.2,
        botY + tg.oy,
        tg.h + wave * 7.0,
        tg.w,
        lean + wave * 0.35
      );
    }

    // 3. Hot flying ember sparks rising cleanly
    for (let i = 0; i < 16; i++) {
      const eu = (u + i / 16) % 1;
      const side = i % 2 === 0 ? -1 : 1;
      const ex = cx + side * (26 + (i % 3) * 8.0 + eu * 8.0) + Math.sin(eu * TAU * 2 + i) * 4.5;
      const ey = botY - 14 - eu * 106;
      const px = Math.round(ex), py = Math.round(ey);
      const col = eu < 0.35 ? 9 : eu < 0.68 ? 7 : 6;
      setMax(px, py, col);
      setMax(px, py + 1, col - 1);
      if (i % 2 === 0) setMax(px, py + 2, 5);
    }

    // 4. Selective 1px deep soot-maroon outline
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
return flamepillar_hi;
},
function(){
const windvortex_hi = (() => {
  // 風の竜巻　12fps・36コマ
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
    hex("#10322c"), // 1 outline deep forest teal
    hex("#1d5446"), // 2 outline shadow teal
    hex("#1c5e4b"), // 3 dark wind teal (back swirl)
    hex("#2d8c6d"), // 4 shaded jade wind
    hex("#48bd90"), // 5 crisp jade wind
    hex("#86e3ba"), // 6 fresh mint breeze
    hex("#c9fae2"), // 7 pale seafoam white
    hex("#ffffff"), // 8 pure white wind core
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

  function drawWindBands(front, phase) {
    const bands = 6;
    for (let b = 0; b < bands; b++) {
      const ny = b / (bands - 1);
      const cy = 126 - ny * 91;
      const sway = Math.sin(ny * 4.5 - phase * 2) * 6.8;
      const rx = 16 + ny * 34;
      const ry = 5.4 + ny * 5.6;
      const rot = phase * 2 + b * 0.9;
      const steps = 140;
      for (let i = 0; i <= steps; i++) {
        const a = (i / steps) * TAU;
        const z = Math.sin(a);
        if (front ? z < 0 : z >= 0) continue;
        const gap = Math.sin(a - rot);
        if (gap < -0.55) continue;
        const ex = 80 + sway + Math.cos(a) * rx;
        const ey = cy + z * ry;
        const th = (front ? 4.8 : 3.4) * (0.75 + 0.35 * ny) * (gap > 0.2 ? 1.1 : 0.78);
        discMax(ex, ey, th, front ? 4 : 3);
        discMax(ex, ey - 0.7, th * 0.72, front ? 6 : 4);
        if (front && gap > -0.1) {
          discMax(ex, ey - 1.2, th * 0.40, gap > 0.3 ? 8 : 7);
        }
      }
    }
  }

  function drawCrescentBlade(cx, cy, ang, size) {
    const steps = 28;
    for (let i = 0; i <= steps; i++) {
      const p = i / steps;
      const a = ang + (p - 0.5) * 1.9;
      const bx = cx + Math.cos(a) * size;
      const by = cy + Math.sin(a) * size;
      const w = Math.sin(p * Math.PI) * 3.5;
      discMax(bx, by, w, 5);
      discMax(bx + Math.cos(a) * 0.6, by + Math.sin(a) * 0.6, w * 0.6, 7);
      if (p > 0.2 && p < 0.8) setMax(Math.round(bx + Math.cos(a) * 1.1), Math.round(by + Math.sin(a) * 1.1), 8);
    }
  }

  const blades = [
    { y: 46, r: 51, ph: 0.0, sz: 10.4 },
    { y: 78, r: 40, ph: 2.1, sz: 9.2 },
    { y: 107, r: 28, ph: 4.2, sz: 8.0 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    drawWindBands(false, phase);
    for (const bl of blades) {
      const a = phase * 2 + bl.ph;
      if (Math.sin(a) < 0) drawCrescentBlade(80 + Math.cos(a) * bl.r, bl.y + Math.sin(a) * 10, a, bl.sz);
    }

    // Undulating central vertical wind core stream
    for (let y = 25; y <= 130; y++) {
      const ny = (130 - y) / 105;
      const sway = Math.sin(ny * 4.5 - phase * 2) * 6.8 + Math.sin(ny * 9 - phase * 4) * 3.2;
      const hw = 3.6 + ny * 8.6;
      const hwi = Math.ceil(hw);
      for (let dx = -hwi; dx <= hwi; dx++) {
        const rn = Math.abs(dx) / Math.max(1, hw);
        if (rn > 1) continue;
        setMax(Math.round(80 + sway + dx), y, rn < 0.34 ? 8 : rn < 0.66 ? 7 : 6);
      }
    }

    drawWindBands(true, phase);
    for (const bl of blades) {
      const a = phase * 2 + bl.ph;
      if (Math.sin(a) >= 0) drawCrescentBlade(80 + Math.cos(a) * bl.r, bl.y + Math.sin(a) * 10, a, bl.sz);
    }

    // Delicate wind sparkle motes sweeping around funnel
    for (let i = 0; i < 10; i++) {
      const mu = (u + i * 0.1) % 1;
      const a = mu * TAU * 2 + i * 1.4;
      const r = 20 + mu * 36;
      const sx = Math.round(80 + Math.cos(a) * r);
      const sy = Math.round(122 - mu * 90);
      setMax(sx, sy, 8);
      setMax(sx + 1, sy, 6);
    }

    // Selective 1px deep forest-teal outline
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
return windvortex_hi;
},
function(){
const meteorcrater_hi = (() => {
  // 隕石落下跡　12fps・48コマ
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
    hex("#1f0f13"), // 1 outline obsidian
    hex("#361b1b"), // 2 charred obsidian shadow
    hex("#52322d"), // 3 dark crater stone
    hex("#7d4c40"), // 4 warm crater stone mid
    hex("#ab6a52"), // 5 lit rim rock
    hex("#9c1c16"), // 6 deep crimson lava
    hex("#d9401a"), // 7 fiery red-orange lava
    hex("#f77d1e"), // 8 blazing orange magma
    hex("#ffbe2e"), // 9 bright amber heat
    hex("#fff29e"), // 10 hot yellow-white core
    hex("#ffffff"), // 11 pure white center flash
  ]);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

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

  const cracks = [
    [0.08, 56], [0.95, 50], [2.12, 52],
    [3.08, 56], [4.15, 45], [5.25, 47],
  ];

  const rocks = [
    [-44, -5, 8.4], [44, -2, 7.8], [-30, 18, 8.8],
    [30, 18, 8.2], [0, 25, 9.2], [-50, 9, 6.4], [50, 9, 6.6],
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const cx = 80, cy = 100;
    const pulse = Math.sin(phase * 2) * 0.5 + 0.5;
    const flicker = Math.sin(phase * 4) * 0.5 + 0.5;

    // 1. Charred rocky crater bowl with textured stone & glowing magma pool
    const rx = 60, ry = 31;
    for (let dy = -36; dy <= 36; dy++) {
      for (let dx = -64; dx <= 64; dx++) {
        const a = Math.atan2(dy / ry, dx / rx);
        const jagged = Math.sin(a * 7 + 0.5) * 0.08 + Math.cos(a * 11) * 0.04;
        const rn = Math.hypot(dx / rx, dy / ry) + jagged;
        if (rn > 1.0) continue;
        const px = cx + dx, py = cy + dy;
        const thr = BAYER[((py & 3) << 2) | (px & 3)] / 16 - 0.5;
        const rockGrain = Math.sin(dx * 0.31 + dy * 0.22) * 0.08 + Math.cos(dx * 0.19 - dy * 0.37) * 0.06;

        let c;
        if (rn < 0.34 + pulse * 0.06) {
          c = pulse > 0.45 && rn < 0.22 ? 11 : 10;
        } else if (rn < 0.56 + thr * 0.06) {
          c = dy < 0 ? 8 : 9;
        } else if (rn < 0.72 + rockGrain * 0.6) {
          c = dy < 0 && thr > -0.1 ? 7 : 6;
          if (dy > 4 && thr > 0.1) c = 2;
        } else if (rn < 0.89) {
          const lit = (dy > 3 ? 0.3 : 0) + rockGrain + thr * 0.14;
          c = lit > 0.22 ? 5 : lit > -0.05 ? 4 : 3;
        } else {
          c = dy < 0 ? 2 : 3;
        }
        setPx(px, py, c);
      }
    }

    // 2. Jagged glowing radial lava cracks pulsing along crater rim
    for (let i = 0; i < cracks.length; i++) {
      const [baseA, len] = cracks[i];
      const steps = 42;
      for (let s = 0; s <= steps; s++) {
        const p = s / steps;
        const r = 10 + p * len * (0.94 + 0.06 * pulse);
        const a = baseA + Math.sin(p * 11 + i * 2.1) * 0.14;
        const ex = cx + Math.cos(a) * r;
        const ey = cy + Math.sin(a) * r * 0.53;
        const w = (1 - p * 0.62) * 4.2;
        discMax(ex, ey, w, 6);
        discMax(ex, ey, Math.max(0.9, w * 0.66), (pulse > 0.45 || p < 0.52) ? 9 : 8);
        if (p < 0.46 && pulse > 0.28) discMax(ex, ey, Math.max(0.6, w * 0.32), 10);
      }
    }

    // 3. Chunky sculpted impact rim boulders glowing orange on inner heat-facing side
    for (const [rx0, ry0, rr] of rocks) {
      const bx = cx + rx0, by = cy + ry0;
      const ri = Math.ceil(rr);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx * 0.94, dy * 1.08);
          const facet = Math.sin(Math.atan2(dy, dx) * 3 + rx0) * 0.8;
          if (d > rr + facet) continue;
          const innerDot = (dx * -rx0 + dy * -ry0) / Math.max(1, Math.hypot(rx0, ry0));
          const px = bx + dx, py = by + dy;
          let c;
          if (innerDot > rr * 0.28) c = innerDot > rr * 0.55 ? 8 : 7;
          else if (dy < -rr * 0.15) c = 5;
          else if (dy < rr * 0.35) c = 4;
          else c = 2;
          setPx(px, py, c);
        }
      }
    }

    // 4. Fierce orange fire pillar erupting straight upward from crater core
    const pTop = 21 + (1 - pulse) * 8.0;
    for (let y = Math.round(pTop); y <= cy - 4; y++) {
      const ny = (cy - 4 - y) / Math.max(1, cy - 4 - pTop);
      const sway = Math.sin(ny * 7 - phase * 3) * 4.8;
      const hw = (22 * Math.pow(1 - ny, 0.55) + 4.0) + Math.sin(ny * 10 - phase * 4) * 3.2;
      const hwi = Math.ceil(hw);
      for (let dx = -hwi; dx <= hwi; dx++) {
        const rn = Math.abs(dx) / Math.max(1, hw);
        if (rn > 1) continue;
        if (ny > 0.72 && rn > 0.62 && Math.sin(y * 0.48 + phase * 3) < 0) continue;
        const px = Math.round(cx + sway + dx);
        const thr = BAYER[((y & 3) << 2) | (px & 3)] / 16 - 0.5;
        const heat = 1 - rn + thr * 0.14 - ny * 0.22;
        const c = heat > 0.68 && ny < 0.62 ? 11 : heat > 0.52 ? 10 : heat > 0.34 ? 9 : heat > 0.16 ? 8 : 7;
        setMax(px, y, c);
      }
    }

    // 5. Rising glowing embers drifting upward
    for (let i = 0; i < 14; i++) {
      const eu = (u + i / 14) % 1;
      const side = i % 2 === 0 ? -1 : 1;
      const ex = cx + side * (11 + (i % 4) * 10.5) + Math.sin(eu * TAU * 2 + i) * 4.5;
      const ey = cy - 14 - eu * 80;
      const col = eu < 0.32 ? 10 : eu < 0.64 ? 9 : 8;
      const px = Math.round(ex), py = Math.round(ey);
      setMax(px, py, col);
      if (flicker > 0.35 && i % 2 === 0) setMax(px, py + 1, 7);
    }

    // 6. Selective 1px deep obsidian outline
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
return meteorcrater_hi;
},
function(){
const waterpillar_hi = (() => {
  // 水柱　12fps・36コマ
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
    hex("#0e1f4a"), // 1 outline deep marine
    hex("#1b4382"), // 2 outline sapphire
    hex("#133e8f"), // 3 deep cobalt water shadow
    hex("#1d64bd"), // 4 rich ocean blue
    hex("#2f8de0"), // 5 vivid ocean blue
    hex("#5ec4fa"), // 6 bright aqua stream
    hex("#aee7ff"), // 7 pale seafoam spray
    hex("#e0f7ff"), // 8 frothy mist highlight
    hex("#ffffff"), // 9 pure white crest foam
  ]);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    grid[iy * S + ix] = c;
  }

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

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const cx = 80, topY = 32, botY = 121;
    const surge = Math.sin(phase * 2) * 0.5 + 0.5;
    const ringU = (u * 2) % 1;
    const rx = 30 + ringU * 24;
    const ry = 9.5 + ringU * 4.4;

    // 1. Back half of expanding base foam ring
    for (let i = 0; i < 150; i++) {
      const a = (i / 150) * TAU;
      if (Math.sin(a) >= 0) continue;
      const ex = cx + Math.cos(a) * rx;
      const ey = botY + Math.sin(a) * ry;
      const th = 4.6 + Math.sin(a * 8 + phase * 3) * 1.4;
      discMax(ex, ey, th, 4);
      discMax(ex, ey - 1.1, th * 0.66, 7);
    }

    // 2. Surging vertical geyser water column with rich current striations
    for (let y = topY; y <= botY; y++) {
      const ny = (botY - y) / (botY - topY);
      const flare = ny > 0.78 ? (ny - 0.78) * 32 : 0;
      const baseFlare = ny < 0.16 ? (0.16 - ny) * 41 : 0;
      const hw = 17 + flare + baseFlare + Math.sin(ny * 10 - phase * 3) * 2.2;
      const hwi = Math.ceil(hw);
      for (let dx = -hwi; dx <= hwi; dx++) {
        const rn = Math.abs(dx) / Math.max(1, hw);
        if (rn > 1) continue;
        const px = cx + dx;
        const thr = BAYER[((y & 3) << 2) | (px & 3)] / 16 - 0.5;
        const streak = Math.sin(dx * 0.38) + Math.sin(y * 0.21 + phase * 4);
        let c;
        if (dx > hw * 0.54) c = thr > 0.1 ? 4 : 3;
        else if (dx < -hw * 0.36 && streak > -0.2) c = streak > 0.6 ? 8 : 7;
        else if (rn < 0.34 && streak > 0.35) c = 9;
        else if (streak > 0.85) c = 7;
        else if (dx < 0) c = thr > 0 ? 6 : 5;
        else c = 5;
        if (ny > 0.88 && streak > -0.3) c = Math.max(c, 7);
        setPx(px, y, c);
      }
    }

    // 3. Roaring frothy white water crown puffs at apex
    const crownPuffs = [
      [-16, topY + 5, 9.6], [16, topY + 5, 9.6],
      [-7, topY - 2, 10.2], [7, topY - 2, 10.2],
      [0, topY - 3, 11.2 + surge * 1.6],
    ];
    for (const [ox, oy, rr] of crownPuffs) {
      const yy = oy + Math.sin(phase * 2 + ox) * 2.5;
      discMax(cx + ox, yy, rr, 6);
      discMax(cx + ox, yy - 2.2, rr * 0.72, 7);
      discMax(cx + ox - 1.2, yy - 3.6, rr * 0.48, 9);
    }

    // 4. Heavy splashing water droplets arcing cleanly left & right
    for (let i = 0; i < 16; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const du = (u * 2 + (i >> 1) * 0.125) % 1;
      const spread = 18 + (i % 3) * 8.0;
      const dx = side * (14 + du * (25 + spread));
      const dy = -2 + Math.pow(du - 0.25, 2) * 100 - 5.8;
      const wx = cx + dx, wy = topY + dy;
      if (wy > 134 || wx < 14 || wx > S - 15) continue;
      const dr = 3.2 + (1 - du) * 2.5;
      discMax(wx, wy, dr, 5);
      discMax(wx - 0.6, wy - 0.8, dr * 0.68, du < 0.35 ? 9 : 7);
      if (du < 0.45) setPx(Math.round(wx - 0.8), Math.round(wy - 1.1), 9);
    }

    // 5. Front half of churning white-cyan base foam ring
    for (let i = 0; i < 160; i++) {
      const a = (i / 160) * TAU;
      if (Math.sin(a) < 0) continue;
      const ex = cx + Math.cos(a) * rx;
      const ey = botY + Math.sin(a) * ry;
      const th = 5.4 + Math.sin(a * 7 - phase * 3) * 1.8;
      discMax(ex, ey, th, 6);
      discMax(ex, ey - 1.1, th * 0.72, 7);
      if (th > 4.8) discMax(ex, ey - 2.0, th * 0.42, 9);
    }

    // 6. Selective 1px deep marine outline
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
return waterpillar_hi;
},
function(){
const petalswirl_hi = (() => {
  // 花吹雪　12fps・48コマ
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
    hex("#521e38"), // 1 outline deep berry-plum
    hex("#823456"), // 2 outline warm rose
    hex("#9e4068"), // 3 deep rose back shadow
    hex("#cc5e88"), // 4 shaded sakura rose
    hex("#eb8eb0"), // 5 rich sakura pink
    hex("#ffbbd2"), // 6 soft pale pink
    hex("#ffe0ec"), // 7 delicate blossom white-pink
    hex("#fff7fa"), // 8 sunlit sakura edge
    hex("#ffffff"), // 9 pure white glint
  ]);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 8 || ix >= S - 8 || iy < 8 || iy >= S - 8) return;
    grid[iy * S + ix] = c;
  }

  function drawPetal(cx, cy, ang, flip, scale, darkSide) {
    const cs = Math.cos(ang), sn = Math.sin(ang);
    const len = 10.2 * scale;
    const wid = 6.9 * scale * Math.max(0.32, Math.abs(flip));
    const r = Math.ceil(len + 2);
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const lx = dx * cs + dy * sn;
        const ly = -dx * sn + dy * cs;
        const u = (lx + len) / (2 * len);
        if (u < 0 || u > 1) continue;
        const w = wid * Math.sin(Math.pow(u, 0.72) * Math.PI) * 1.15;
        if (Math.abs(ly) > w) continue;
        // Distinct sakura cleft notch at tip
        if (u > 0.74 && Math.abs(ly) < (u - 0.74) * 11.4 * scale) continue;

        const px = Math.round(cx + dx), py = Math.round(cy + dy);
        const thr = BAYER[((py & 3) << 2) | (px & 3)] / 16 - 0.5;
        let c;
        if (darkSide) {
          c = u < 0.25 ? 5 : u < 0.72 + thr * 0.14 ? 4 : 3;
          // Delicate darker central petal crease
          if (Math.abs(ly) < 0.7 && u > 0.2 && u < 0.72) c = 3;
        } else {
          c = u < 0.24 ? 8 : u < 0.56 + thr * 0.16 ? 7 : u < 0.80 ? 6 : 5;
          if (ly < -w * 0.22 && u > 0.2 && u < 0.84) c = Math.max(c, 8);
          if (Math.abs(ly) < 0.65 && u > 0.18 && u < 0.65) c = 5; // delicate vein
        }
        setPx(px, py, c);
      }
    }
  }

  const petals = [
    { ph: 0.00, off: -23, sc: 1.05 }, { ph: 0.08, off: 16, sc: 0.90 },
    { ph: 0.16, off: -5, sc: 1.12 }, { ph: 0.24, off: 27, sc: 0.92 },
    { ph: 0.32, off: -28, sc: 0.88 }, { ph: 0.40, off: 7, sc: 1.06 },
    { ph: 0.48, off: 23, sc: 0.95 }, { ph: 0.56, off: -14, sc: 1.10 },
    { ph: 0.64, off: 12, sc: 0.86 }, { ph: 0.72, off: -25, sc: 0.98 },
    { ph: 0.80, off: 25, sc: 1.02 }, { ph: 0.88, off: -7, sc: 0.92 },
    { ph: 0.95, off: -18, sc: 0.96 }, { ph: 0.52, off: 0, sc: 0.78 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    // Floating sunlit white breeze sparkles
    for (let i = 0; i < 10; i++) {
      const pu = (u + i * 0.1) % 1;
      const sx = Math.round(28 + pu * 102);
      const sy = Math.round(42 + pu * 72 + (i % 2 === 0 ? -20 : 20) + Math.sin(pu * TAU + i) * 6.4);
      setPx(sx, sy, 9);
      setPx(sx + 1, sy, 7);
      if (i % 3 === 0) {
        setPx(sx - 1, sy, 7); setPx(sx, sy - 1, 7); setPx(sx, sy + 1, 7);
      }
    }

    // Swirl of 14 flipping sakura petals flowing upper-left -> lower-right
    for (let i = 0; i < petals.length; i++) {
      const p = petals[i];
      const pu = (u + p.ph) % 1;
      const x = 30 + pu * 98 + Math.sin(pu * TAU * 1.5 + i) * 4.2;
      const y = 45 + pu * 67 + Math.sin(pu * TAU + i * 0.8) * 8.6 + p.off * 0.65;
      const ang = pu * TAU * (i % 2 === 0 ? 1 : -1) + i * 0.9;
      const flip = Math.cos(phase * 2 + i * 1.3);
      drawPetal(x, y, ang, flip, p.sc, flip < 0);
    }

    // Selective 1px deep berry-plum/rose outline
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
return petalswirl_hi;
},
function(){
const lightningchain_hi = (() => {
  // 電撃鎖　12fps・36コマ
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
    hex("#10173a"), // 1 outline deep indigo
    hex("#1d367a"), // 2 outline cobalt
    hex("#1b3a8f"), // 3 dark cobalt link shadow
    hex("#2d68d6"), // 4 electric blue link body
    hex("#4ea8f5"), // 5 vibrant sky blue
    hex("#8ce0ff"), // 6 bright cyan charge
    hex("#d2f5ff"), // 7 pale ice lightning
    hex("#ffffff"), // 8 pure white bolt & spark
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

  function sharpSeg(x0, y0, x1, y1, r, c) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.max(1, Math.hypot(dx, dy));
    const steps = Math.ceil(len * 1.4);
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      discMax(x0 + dx * f, y0 + dy * f, r, c);
    }
  }

  function drawLink(cx, cy, ang, edgeOn, energy) {
    const cs = Math.cos(ang), sn = Math.sin(ang);
    if (edgeOn) {
      for (let k = -10.5; k <= 10.5; k += 1.0) {
        const px0 = cx + k * cs, py0 = cy + k * sn;
        discMax(px0, py0, 3.4, 3);
      }
      for (let k = -10.5; k <= 10.5; k += 1.0) {
        const px0 = cx + k * cs, py0 = cy + k * sn;
        discMax(px0, py0 - 0.6, 2.2, energy > 0.5 ? 8 : 6);
      }
      return;
    }
    const rx = 12.6, ry = 8.8;
    const steps = 68;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * TAU;
      const lx = Math.cos(a) * rx, ly = Math.sin(a) * ry;
      discMax(cx + lx * cs - ly * sn, cy + lx * sn + ly * cs, 3.3, 3);
    }
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * TAU;
      const lx = Math.cos(a) * rx, ly = Math.sin(a) * ry;
      const col = energy > 0.62 ? 8 : (Math.sin(a) < 0 ? 6 : 4);
      discMax(cx + lx * cs - ly * sn, cy + lx * sn + ly * cs - 0.3, 2.1, col);
    }
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * TAU;
      if (Math.sin(a) >= 0.15) continue;
      const lx = Math.cos(a) * rx, ly = Math.sin(a) * ry;
      discMax(cx + lx * cs - ly * sn, cy + lx * sn + ly * cs - 0.8, 0.95, energy > 0.38 ? 8 : 7);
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
      const lx = 34 + f * 92;
      const ly = 80 + Math.sin(f * TAU - phase) * 18.0;
      const slope = Math.cos(f * TAU - phase) * 0.4;
      pts.push([lx, ly, Math.atan(slope), f]);
    }

    // 1. Edge-on links first, then beveled oval links cleanly interlocked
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

    // 2. Jagged leaping electric arcs snapping along chain links
    const seed = Math.floor(t / 2) * 2.3;
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0, , f0] = pts[i];
      const [x1, y1, , f1] = pts[i + 1];
      const energy = Math.exp(-Math.pow(((f0 + f1) * 0.5 - pulsePos) / 0.26, 2));
      if (energy < 0.12 && (i + Math.floor(t / 3)) % 2 === 1) continue;
      const sign = ((i + Math.floor(t / 3)) & 1) === 0 ? -1 : 1;
      const mx = (x0 + x1) * 0.5;
      const my = (y0 + y1) * 0.5 + sign * (12 + energy * 8.0 + Math.sin(seed + i * 3) * 3.2);
      sharpSeg(x0, y0, mx, my, 1.5, energy > 0.35 ? 6 : 5);
      sharpSeg(mx, my, x1, y1, 1.5, energy > 0.35 ? 6 : 5);
      sharpSeg(x0, y0, mx, my, 0.75, energy > 0.3 ? 8 : 7);
      sharpSeg(mx, my, x1, y1, 0.75, energy > 0.3 ? 8 : 7);
    }

    // 3. Sharp white spark needles erupting from active link
    const act = pts[Math.round(pulsePos * (pts.length - 1))];
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU + t * 0.65;
      const r1 = 11, r2 = 18 + (k % 2) * 4;
      sharpSeg(
        act[0] + Math.cos(a) * r1, act[1] + Math.sin(a) * r1,
        act[0] + Math.cos(a) * r2, act[1] + Math.sin(a) * r2,
        0.9, k % 2 === 0 ? 8 : 7
      );
    }

    // 4. Selective 1px deep indigo outline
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
return lightningchain_hi;
}
]);
