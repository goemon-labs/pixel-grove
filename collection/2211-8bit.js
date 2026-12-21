window.pixelBatch("2211-8bit",[
function(){
const warpbeam_8bit = (() => {
  // ワープ光　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const TAU = Math.PI * 2;
  const PAL = [
    "",
    "#183a8f", // 1 deep cobalt
    "#2c7be3", // 2 electric sapphire
    "#6cd4ff", // 3 bright sky cyan
    "#d4f6ff", // 4 pale ice
    "#ffffff"  // 5 pure white core
  ];
  const grid = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function ringHalf(cy, rx, ry, front, hl) {
    for (let i = 0; i <= 40; i++) {
      const a = (i / 40) * TAU;
      const z = Math.sin(a);
      if (front ? z < 0 : z >= 0) continue;
      const x = 10.5 + Math.cos(a) * rx;
      const y = cy + z * ry;
      if (front) {
        px(x, y + 0.6, 1);
        px(x, y, hl > 0.45 ? 5 : 3);
      } else {
        px(x, y, hl > 0.5 ? 2 : 1);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const ph = u * TAU;
    grid.fill(0);

    const cx = 10.5, topY = 2, botY = 19;
    const blink = Math.sin(ph * 4) * 0.5 + 0.5;
    const blinkAlt = Math.sin(ph * 4 + Math.PI) * 0.5 + 0.5;

    const rings = [0, 1, 2].map(i => {
      const base = 5.5 + i * 5.0;
      const cy = Math.max(4, Math.min(17, base + Math.sin(ph * 2 + i * 1.45) * 2.3));
      const rx = 6.2 + Math.cos(ph * 2 + i * 1.45) * 0.8;
      const hl = Math.max(0, Math.sin(ph * 2 + i * 1.45 + 0.7));
      return { cy, rx, ry: 1.5, hl };
    });

    for (const r of rings) ringHalf(r.cy, r.rx, r.ry, false, r.hl);

    // 縦の光筋と明滅する脇の筋
    for (let y = topY; y <= botY; y++) {
      const ny = (y - topY) / (botY - topY);
      const edge = ny < 0.1 || ny > 0.9;
      px(cx, y, blink > 0.25 ? 5 : 4);
      px(cx - 1, y, edge ? 2 : (blink > 0.55 ? 4 : 3));
      px(cx + 1, y, edge ? 2 : (blink > 0.55 ? 4 : 3));
      if (!edge && blink > 0.35) {
        px(cx - 2, y, 1);
        px(cx + 2, y, 1);
      }
      const side = [-3.5, 3.5];
      for (let s = 0; s < 2; s++) {
        if (y < 4 || y > 17) continue;
        const w = Math.sin(y * 0.85 - ph * 4 + s * 2.1);
        if (w < -0.2 && blinkAlt < 0.55) continue;
        px(cx + side[s], y, blinkAlt > 0.6 && w > 0.2 ? 5 : 2);
      }
    }

    for (const r of rings) ringHalf(r.cy, r.rx, r.ry, true, r.hl);

    // 上へ瞬く転移粒
    for (let i = 0; i < 4; i++) {
      const pu = (u * 2 + i * 0.25) % 1;
      const sx = cx + (i % 2 === 0 ? -1 : 1) * (5.2 + (i > 1 ? 1.4 : 0));
      const sy = botY - 2 - pu * 14;
      px(sx, sy, pu > 0.25 && pu < 0.75 ? 5 : 2);
    }

    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = grid[y * S + x];
        if (!c) continue;
        ctx.fillStyle = PAL[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    return canvas;
  };
})();
return warpbeam_8bit;
},
function(){
const focuslines_8bit = (() => {
  // 集中線　12fps・24コマ
  const S = 24;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const TAU = Math.PI * 2;
  const COUNT = 16;
  const PAL = [
    "",
    "#9c6914", // 1 deep warm ochre edge
    "#e3b129", // 2 golden yellow rim
    "#ffec7a", // 3 pale yellow glow
    "#ffffff"  // 4 pure white core
  ];
  const grid = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    const i = iy * S + ix;
    if (c > grid[i] || grid[i] === 0) grid[i] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const swap = (t >> 1) & 1;
    const beat = Math.sin((t / N) * TAU * 4) * 0.5 + 0.5;
    grid.fill(0);

    const cx = 11.5, cy = 11.5;
    for (let i = 0; i < COUNT; i++) {
      const a = (i / COUNT) * TAU + (swap ? 0.05 : -0.05);
      const isLong = ((i + swap) & 1) === 0;
      const ca = Math.cos(a), sa = Math.sin(a);
      const nx = -sa, ny = ca;
      const rIn = isLong ? 3.8 - beat * 0.7 : 5.7 - beat * 0.5;
      const rOut = 9.8;
      const hw0 = isLong ? 0.85 : 0.55;

      for (let s = 0; s <= 14; s++) {
        const p = s / 14;
        const r = rOut + (rIn - rOut) * p;
        const hw = hw0 * (1 - p * 0.85);
        const bx = cx + ca * r;
        const by = cy + sa * r;
        px(bx + nx * (hw + 0.45), by + ny * (hw + 0.45), isLong ? 1 : 2);
        px(bx - nx * (hw + 0.45), by - ny * (hw + 0.45), isLong ? 1 : 2);
        // 先端付近まで明るい淡黄・金と白芯で明るい背景にも負けない放射線にする
        px(bx, by, p > 0.75 ? 2 : p > 0.35 ? 4 : 3);
      }
    }

    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = grid[y * S + x];
        if (!c) continue;
        ctx.fillStyle = PAL[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    return canvas;
  };
})();
return focuslines_8bit;
},
function(){
const hitspark_8bit = (() => {
  // ヒットスパーク　12fps・30コマ
  const S = 22;
  const N = 30;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const TAU = Math.PI * 2;
  const PAL = [
    "",
    "#a83214", // 1 burnt amber-red
    "#f06d1d", // 2 blazing orange
    "#ffbe2e", // 3 vivid golden yellow
    "#fff294", // 4 pale lemon flash
    "#ffffff"  // 5 pure white hit core
  ];
  const grid = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    const i = iy * S + ix;
    if (c > grid[i] || grid[i] === 0) grid[i] = c;
  }

  function spike(cx, cy, a, len, hw, bright) {
    const ca = Math.cos(a), sa = Math.sin(a);
    const nx = -sa, ny = ca;
    const steps = Math.ceil(len * 2);
    for (let s = 0; s <= steps; s++) {
      const p = s / steps;
      const w = hw * (1 - p);
      const bx = cx + ca * len * p;
      const by = cy + sa * len * p;
      const wi = Math.ceil(w);
      for (let k = -wi; k <= wi; k++) {
        if (Math.abs(k) > w + 0.1) continue;
        const c = p < 0.4 ? (Math.abs(k) < 0.6 && bright ? 5 : 4) : p < 0.72 ? 3 : 2;
        px(bx + nx * k, by + ny * k, c);
      }
    }
    px(cx + ca * len, cy + sa * len, 1);
  }

  const rays = [
    { a: -0.15, len: 7.4, w: 1.4 }, { a: Math.PI * 0.42, len: 6.4, w: 1.2 },
    { a: Math.PI * 0.92, len: 7.6, w: 1.4 }, { a: -Math.PI * 0.58, len: 6.6, w: 1.2 },
    { a: 0.48, len: 4.6, w: 0.9 }, { a: 2.08, len: 4.8, w: 0.9 },
    { a: -2.55, len: 4.3, w: 0.8 }, { a: -0.95, len: 4.8, w: 0.9 }
  ];
  const shards = [
    { a: 0.18, ph: 0.0 }, { a: 0.85, ph: 0.14 }, { a: 1.52, ph: 0.28 },
    { a: 2.38, ph: 0.08 }, { a: -2.92, ph: 0.34 }, { a: -2.12, ph: 0.20 },
    { a: -1.32, ph: 0.42 }, { a: -0.52, ph: 0.10 }
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    const cx = 10.5, cy = 10.5;
    let cSc, rSc;
    if (u < 0.20) {
      const k = u / 0.20;
      cSc = 1.0 - 0.12 * k;
      rSc = 1.0 + 0.06 * k;
    } else if (u < 0.74) {
      const k = (u - 0.20) / 0.54;
      cSc = 0.88 - 0.42 * k;
      rSc = 1.06 - 0.34 * k;
    } else {
      const k = (u - 0.74) / 0.26;
      cSc = 0.46 + 0.54 * (k * k);
      rSc = 0.72 + 0.28 * (k * k);
    }

    const wob = Math.sin(u * TAU) * 0.06;
    for (let i = 0; i < rays.length; i++) {
      const r = rays[i];
      spike(cx, cy, r.a + wob, r.len * rSc, r.w * (0.7 + 0.3 * cSc), i < 4);
    }

    // 中心の白熱フラッシュ核
    const cr = 2.1 * cSc + 0.6;
    const ri = Math.ceil(cr + 0.8);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > cr + 0.6) continue;
        px(cx + dx, cy + dy, d < cr * 0.58 ? 5 : d < cr * 0.9 ? 4 : 3);
      }
    }

    // 飛び散る火花片
    for (let i = 0; i < shards.length; i++) {
      const sh = shards[i];
      const su = (u + sh.ph) % 1;
      const d = 3.2 + su * 4.9;
      px(cx + Math.cos(sh.a) * d, cy + Math.sin(sh.a) * d, su < 0.35 ? 5 : su < 0.68 ? 3 : 1);
    }

    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = grid[y * S + x];
        if (!c) continue;
        ctx.fillStyle = PAL[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    return canvas;
  };
})();
return hitspark_8bit;
},
function(){
const shieldshatter_8bit = (() => {
  // シールド破砕　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const TAU = Math.PI * 2;
  const cx = 10.5, cy = 10.5, R = 6.8;
  const PAL = [
    "",
    "#1a4f99", // 1 deep barrier blue
    "#2c92e6", // 2 cyan shield
    "#7ad8ff", // 3 bright crystal cyan
    "#d4f5ff", // 4 pale ice sheen
    "#ffffff"  // 5 white crack flash
  ];
  const grid = new Uint8Array(S * S);

  const hexPts = [];
  const dirs = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU - Math.PI / 2;
    hexPts.push([Math.cos(a) * R, Math.sin(a) * R]);
    const da = ((i + 0.5) / 6) * TAU - Math.PI / 2;
    dirs.push([Math.cos(da), Math.sin(da), i % 2 === 0 ? 1 : -1]);
  }

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function triIn(px0, py0, ax, ay, bx, by, cx0, cy0) {
    const d1 = (px0 - bx) * (ay - by) - (ax - bx) * (py0 - by);
    const d2 = (px0 - cx0) * (by - cy0) - (bx - cx0) * (py0 - cy0);
    const d3 = (px0 - ax) * (cy0 - ay) - (cx0 - ax) * (py0 - ay);
    return !(((d1 < 0) || (d2 < 0) || (d3 < 0)) && ((d1 > 0) || (d2 > 0) || (d3 > 0)));
  }

  function line(x0, y0, x1, y1, c) {
    const d = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.6));
    for (let i = 0; i <= d; i++) {
      const f = i / d;
      px(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, c);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    let burst = 0, shrink = 1, reform = 0;
    if (u < 0.18) burst = (u / 0.18) * 0.7;
    else if (u < 0.68) {
      const k = (u - 0.18) / 0.50;
      burst = 0.7 + Math.pow(k, 0.85) * 3.1;
      shrink = 1.0 - k * 0.52;
    } else reform = (u - 0.68) / 0.32;

    if (reform === 0) {
      for (let i = 0; i < 6; i++) {
        const pA = hexPts[i], pB = hexPts[(i + 1) % 6];
        const [dx, dy, sp] = dirs[i];
        const dist = burst * (i % 2 === 0 ? 1.0 : 0.85);
        const mx = (pA[0] + pB[0]) / 3, my = (pA[1] + pB[1]) / 3;
        const rot = burst > 0.7 ? (burst - 0.7) * 0.14 * sp : 0;
        const cs = Math.cos(rot), sn = Math.sin(rot);
        const xf = (vx, vy) => {
          const lx = (vx - mx) * shrink, ly = (vy - my) * shrink;
          return [cx + mx + dx * dist + (lx * cs - ly * sn), cy + my + dy * dist + (lx * sn + ly * cs)];
        };
        const v0 = xf(0, 0), v1 = xf(pA[0], pA[1]), v2 = xf(pB[0], pB[1]);
        const x0 = Math.max(2, Math.floor(Math.min(v0[0], v1[0], v2[0])));
        const x1 = Math.min(S - 3, Math.ceil(Math.max(v0[0], v1[0], v2[0])));
        const y0 = Math.max(2, Math.floor(Math.min(v0[1], v1[1], v2[1])));
        const y1 = Math.min(S - 3, Math.ceil(Math.max(v0[1], v1[1], v2[1])));
        for (let y = y0; y <= y1; y++) {
          for (let x = x0; x <= x1; x++) {
            if (!triIn(x, y, v0[0], v0[1], v1[0], v1[1], v2[0], v2[1])) continue;
            px(x, y, i === 0 || i === 5 ? 3 : i === 2 || i === 3 ? 1 : 2);
          }
        }
        line(v1[0], v1[1], v2[0], v2[1], 1);
        line(v0[0], v0[1], v1[0], v1[1], 5);
        line(v0[0], v0[1], v2[0], v2[1], 5);
      }

      if (u < 0.16) {
        px(cx, cy, 5);
        px(cx - 1, cy, 4); px(cx + 1, cy, 4);
        px(cx, cy - 1, 4); px(cx, cy + 1, 4);
      }
      if (burst > 0.6) {
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * TAU - Math.PI / 2 + 0.18;
          const r = 4.6 + burst * 1.1;
          if (r < 8.4) px(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 5);
        }
      }
    } else {
      const sc = 0.85 + reform * 0.15;
      for (let i = 0; i < 6; i++) {
        const a0 = hexPts[i], b0 = hexPts[(i + 1) % 6];
        for (let s = 0; s <= 10; s++) {
          if (reform < 0.7 && (s + i) % 3 === 0) continue;
          const f = s / 10;
          px(cx + (a0[0] + (b0[0] - a0[0]) * f) * sc, cy + (a0[1] + (b0[1] - a0[1]) * f) * sc, reform > 0.6 ? 2 : 1);
        }
      }
      if (reform > 0.55) {
        for (let y = 5; y <= 16; y += 2) {
          for (let x = 5; x <= 16; x += 2) {
            if (Math.hypot(x - cx, y - cy) < R * 0.65) px(x, y, 3);
          }
        }
      }
    }

    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = grid[y * S + x];
        if (!c) continue;
        ctx.fillStyle = PAL[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    return canvas;
  };
})();
return shieldshatter_8bit;
},
function(){
const flamepillar_8bit = (() => {
  // 炎の柱　12fps・36コマ
  const S = 22;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const TAU = Math.PI * 2;
  const PAL = [
    "",
    "#8c1b18", // 1 dark crimson
    "#db341a", // 2 fiery scarlet
    "#ff7b24", // 3 blazing orange
    "#ffc938", // 4 bright gold flame
    "#fff28a", // 5 hot yellow
    "#ffffff"  // 6 white core
  ];
  const grid = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    const i = iy * S + ix;
    if (c > grid[i] || grid[i] === 0) grid[i] = c;
  }

  function tongue(bx, by, h, bw, lean) {
    const steps = Math.ceil(h * 1.5);
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const x = bx + Math.sin(f * Math.PI) * lean * 1.1;
      const y = by - f * h;
      const hw = bw * Math.pow(1 - f, 0.85);
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        if (Math.abs(dx) > hw + 0.1) continue;
        px(x + dx, y, f > 0.7 ? 2 : Math.abs(dx) < hw * 0.45 && f < 0.45 ? 4 : 3);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const ph = u * TAU;
    grid.fill(0);

    const cx = 10.5, topY = 3, botY = 19;

    // 1. 螺旋状にうねって噴き上がる炎柱本体
    for (let y = topY + 1; y <= botY; y++) {
      const ny = (botY - y) / (botY - topY);
      const sway = Math.sin(ny * 6.5 - ph * 2) * 0.8;
      const taper = Math.pow(1 - ny, 0.45) * 4.2 + 0.7;
      const ripple = Math.sin(ny * 13 - ph * 4) * 0.65;
      const baseR = ny < 0.1 ? Math.sin((ny / 0.1) * Math.PI * 0.5) : 1;
      const hw = Math.max(0.7, (taper + ripple) * baseR);
      const helix = Math.sin(ny * 10 - ph * 2) * hw * 0.42;

      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const rn = Math.abs(dx) / Math.max(0.8, hw);
        if (rn > 1.05) continue;
        const hd = Math.abs(dx - helix) / Math.max(0.8, hw);
        let c;
        if (ny < 0.65 && ny > 0.06 && (rn < 0.3 || hd < 0.18)) c = 6;
        else if (rn < 0.52 || hd < 0.32) c = 5;
        else if (rn < 0.76) c = 4;
        else if (rn < 0.92) c = 3;
        else c = 1;
        px(cx + sway + dx, y, c);
      }
    }

    // 2. 上へ舐める炎の舌
    const ts = [
      { oy: 0, ox: -3.4, h: 6, w: 1.5, l: -1, p: 0.0 },
      { oy: -1, ox: 3.4, h: 6.2, w: 1.5, l: 1, p: 0.32 },
      { oy: -6, ox: -2.8, h: 5.5, w: 1.2, l: -1, p: 0.56 },
      { oy: -7, ox: 2.8, h: 5.2, w: 1.2, l: 1, p: 0.8 },
      { oy: -12, ox: 0, h: 5.5, w: 1.5, l: Math.sin(ph * 2) * 0.6, p: 0.4 }
    ];
    for (const tg of ts) {
      const wv = Math.sin(ph * 2 + tg.p * TAU);
      tongue(cx + tg.ox + wv * 0.4, botY + tg.oy, tg.h + wv * 0.9, tg.w, tg.l);
    }

    // 3. 舞い上がる火の粉
    for (let i = 0; i < 6; i++) {
      const eu = (u + i / 6) % 1;
      const side = i % 2 === 0 ? -1 : 1;
      const ex = cx + side * (4.2 + (i % 3) * 1.1 + eu * 1.2) + Math.sin(eu * TAU * 2 + i) * 0.6;
      const ey = botY - 1.5 - eu * 15;
      px(ex, ey, eu < 0.35 ? 5 : eu < 0.7 ? 4 : 2);
    }

    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = grid[y * S + x];
        if (!c) continue;
        ctx.fillStyle = PAL[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    return canvas;
  };
})();
return flamepillar_8bit;
},
function(){
const windvortex_8bit = (() => {
  // 風の竜巻　12fps・36コマ
  const S = 22;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const TAU = Math.PI * 2;
  const PAL = [
    "",
    "#1c6b54", // 1 dark wind teal (back)
    "#33ab80", // 2 crisp jade wind
    "#7be8b3", // 3 fresh mint breeze
    "#ccfde5", // 4 pale seafoam
    "#ffffff"  // 5 pure white wind core
  ];
  const grid = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  // 下から上へ広がる逆円錐の斜め螺旋バンド（顔に見えないスッキリ竜巻）
  function spiral(front, ph, off) {
    for (let i = 0; i <= 70; i++) {
      const s = i / 70;
      const a = s * TAU * 3.1 - ph * 2 + off;
      const z = Math.sin(a);
      if (front ? z < 0 : z >= 0) continue;
      const sway = Math.sin(s * 5.0 - ph * 2) * 0.9;
      const rx = 1.6 + Math.pow(s, 0.92) * 5.4;
      const x = 10.5 + sway + Math.cos(a) * rx;
      const y = 18.4 - s * 14.8;
      if (front) {
        px(x, y + 0.55, 2);
        px(x, y, s > 0.3 ? 3 : 2);
        if (Math.cos(a) > -0.2) px(x, y - 0.45, 5);
      } else {
        px(x, y, 1);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const ph = u * TAU;
    grid.fill(0);

    spiral(false, ph, 0);
    spiral(false, ph, Math.PI * 0.95);

    // 中心のうねる細い白風筋
    for (let y = 4; y <= 18; y++) {
      const ny = (18 - y) / 14;
      const sway = Math.sin(ny * 5.0 - ph * 2) * 0.9;
      px(10.5 + sway, y, ny > 0.4 ? 5 : 4);
    }

    spiral(true, ph, 0);
    spiral(true, ph, Math.PI * 0.95);

    // 外周を高速で周回する小さな三日月風刃
    const blades = [
      { y: 5.8, r: 7.4, p: 0.0 },
      { y: 11.4, r: 5.4, p: 2.2 },
      { y: 15.8, r: 3.6, p: 4.3 }
    ];
    for (const bl of blades) {
      const a = ph * 2 + bl.p;
      const bx = 10.5 + Math.cos(a) * bl.r;
      const by = bl.y + Math.sin(a) * 1.1;
      px(bx, by, 5);
      px(bx - Math.sin(a), by + Math.cos(a) * 0.5, 2);
    }

    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = grid[y * S + x];
        if (!c) continue;
        ctx.fillStyle = PAL[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    return canvas;
  };
})();
return windvortex_8bit;
},
function(){
const meteorcrater_8bit = (() => {
  // 隕石落下跡　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const TAU = Math.PI * 2;
  const PAL = [
    "",
    "#331c20", // 1 charred dark rock
    "#6b423c", // 2 dark crater stone
    "#9c6250", // 3 lit rim stone
    "#c92b1a", // 4 crimson lava
    "#f56c1d", // 5 orange magma
    "#ffc933", // 6 blazing amber
    "#fff6b5"  // 7 incandescent core
  ];
  const grid = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  const cracks = [[0.08, 7.6], [0.95, 6.8], [2.12, 7.0], [3.08, 7.6], [4.15, 6.2], [5.25, 6.4]];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const ph = u * TAU;
    grid.fill(0);

    const cx = 10.5, cy = 14.2;
    const pulse = Math.sin(ph * 2) * 0.5 + 0.5;

    // 1. 焦げたクレーターの岩ボウル
    const rx = 8.4, ry = 4.3;
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const a = Math.atan2(dy / ry, dx / rx);
        const rn = Math.hypot(dx / rx, dy / ry) + Math.sin(a * 7 + 0.5) * 0.08;
        if (rn > 1.0) continue;
        let c;
        if (rn < 0.36 + pulse * 0.08) c = pulse > 0.45 ? 7 : 6;
        else if (rn < 0.58) c = dy < 0 ? 5 : 6;
        else if (rn < 0.72) c = (dy < 0 && ((dx + dy) & 1) === 0) ? 4 : 1;
        else if (rn < 0.88) c = dy > 1 ? 3 : 2;
        else c = 1;
        px(cx + dx, cy + dy, c);
      }
    }

    // 2. 放射状に脈打つ溶岩の亀裂
    for (let i = 0; i < cracks.length; i++) {
      const [baseA, len] = cracks[i];
      for (let s = 0; s <= 10; s++) {
        const p = s / 10;
        const r = 1.6 + p * len;
        const a = baseA + Math.sin(p * 10 + i * 2) * 0.14;
        px(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.52, p < 0.45 && pulse > 0.35 ? 7 : p < 0.7 ? 5 : 4);
      }
    }

    // 3. 岩縁の突起
    const rocks = [[-6.0, -0.8], [6.0, -0.5], [-4.0, 2.5], [4.0, 2.5], [0, 3.5]];
    for (const [ox, oy] of rocks) {
      px(cx + ox, cy + oy, 3);
      px(cx + ox, cy + oy + 1, 1);
    }

    // 4. 噴き上がる橙の火柱
    const pTop = 2.6 + (1 - pulse) * 1.1;
    for (let y = Math.round(pTop); y <= Math.round(cy - 1); y++) {
      const ny = (cy - 1 - y) / Math.max(1, cy - 1 - pTop);
      const sway = Math.sin(ny * 6.5 - ph * 3) * 0.7;
      const hw = 3.0 * Math.pow(1 - ny, 0.55) + 0.6 + Math.sin(ny * 9 - ph * 4) * 0.45;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const rn = Math.abs(dx) / Math.max(0.8, hw);
        if (rn > 1) continue;
        px(cx + sway + dx, y, rn < 0.32 && ny < 0.65 ? 7 : rn < 0.58 && ny < 0.85 ? 6 : rn < 0.8 ? 5 : 4);
      }
    }

    // 5. 上昇する火の粉
    for (let i = 0; i < 5; i++) {
      const eu = (u + i * 0.2) % 1;
      const ex = cx + (i % 2 === 0 ? -1 : 1) * (2.5 + (i % 3) * 1.6) + Math.sin(eu * TAU * 2 + i) * 0.6;
      const ey = cy - 2 - eu * 11;
      px(ex, ey, eu < 0.4 ? 7 : eu < 0.7 ? 6 : 5);
    }

    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = grid[y * S + x];
        if (!c) continue;
        ctx.fillStyle = PAL[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    return canvas;
  };
})();
return meteorcrater_8bit;
},
function(){
const waterpillar_8bit = (() => {
  // 水柱　12fps・36コマ
  const S = 22;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const TAU = Math.PI * 2;
  const PAL = [
    "",
    "#184299", // 1 deep cobalt water
    "#237ee0", // 2 vivid ocean blue
    "#57c4ff", // 3 bright aqua stream
    "#c2f0ff", // 4 pale foam spray
    "#ffffff"  // 5 pure white crest
  ];
  const grid = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const ph = u * TAU;
    grid.fill(0);

    const cx = 10.5, topY = 4, botY = 17;
    const surge = Math.sin(ph * 2) * 0.5 + 0.5;
    const ru = (u * 2) % 1;
    const rx = 4.2 + ru * 3.4, ry = 1.3 + ru * 0.7;

    // 1. 根元の泡輪（奥側）
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * TAU;
      if (Math.sin(a) >= 0) continue;
      px(cx + Math.cos(a) * rx, botY + Math.sin(a) * ry, 2);
    }

    // 2. 力強く噴き上がる水柱
    for (let y = topY; y <= botY; y++) {
      const ny = (botY - y) / (botY - topY);
      const flare = ny > 0.78 ? (ny - 0.78) * 4.5 : 0;
      const bFlare = ny < 0.18 ? (0.18 - ny) * 6 : 0;
      const hw = 2.3 + flare + bFlare + Math.sin(ny * 8 - ph * 3) * 0.35;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        if (Math.abs(dx) > hw + 0.2) continue;
        const streak = Math.sin(dx * 1.4) + Math.sin(y * 0.8 + ph * 4);
        let c;
        if (dx > hw * 0.45) c = 1;
        else if (dx < -hw * 0.35 && streak > -0.2) c = 4;
        else if (Math.abs(dx) < 0.8 && streak > 0.45) c = 5;
        else if (dx < 0) c = 3;
        else c = 2;
        if (ny > 0.86 && streak > -0.2) c = Math.max(c, 4);
        px(cx + dx, y, c);
      }
    }

    // 3. 頂点の泡の冠
    const crown = [[-2.4, topY + 0.5], [2.4, topY + 0.5], [-1, topY - 0.6], [1, topY - 0.6], [0, topY - 0.8 - surge * 0.4]];
    for (const [ox, oy] of crown) {
      px(cx + ox, oy + 0.7, 3);
      px(cx + ox, oy, 5);
    }

    // 4. 左右へ弧を描いて落ちる大粒しぶき
    for (let i = 0; i < 6; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const du = (u * 2 + (i >> 1) * 0.33) % 1;
      const wx = cx + side * (2.4 + du * (4.2 + (i % 3) * 0.8));
      const wy = topY + Math.pow(du - 0.25, 2) * 14 - 0.8;
      if (wy < 19) {
        px(wx, wy, du < 0.35 ? 5 : 4);
        px(wx, wy + 0.8, 2);
      }
    }

    // 5. 根元の泡輪（手前側）
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * TAU;
      if (Math.sin(a) < 0) continue;
      const x = cx + Math.cos(a) * rx, y = botY + Math.sin(a) * ry;
      px(x, y + 0.6, 1);
      px(x, y, Math.sin(a * 6 - ph * 3) > 0.2 ? 5 : 3);
    }

    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = grid[y * S + x];
        if (!c) continue;
        ctx.fillStyle = PAL[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    return canvas;
  };
})();
return waterpillar_8bit;
},
function(){
const petalswirl_8bit = (() => {
  // 花吹雪　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const TAU = Math.PI * 2;
  const PAL = [
    "",
    "#b03f6c", // 1 deep rose back
    "#eb7ea8", // 2 sakura pink
    "#ffc4db", // 3 soft pale pink
    "#ffffff"  // 4 pure white glint
  ];
  const grid = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  // はっきり読める可愛い花びら（2x2〜3x2の塊）
  function petal(x, y, dark, ang) {
    const cx = Math.round(x), cy = Math.round(y);
    const dx = Math.cos(ang) > 0 ? 1 : -1;
    if (dark) {
      px(cx, cy, 2);
      px(cx + dx, cy, 1);
      px(cx, cy + 1, 1);
    } else {
      px(cx, cy, 3);
      px(cx - dx, cy, 4);
      px(cx, cy + 1, 2);
      px(cx + dx, cy + 1, 2);
    }
  }

  const petals = [
    { ph: 0.00, off: -3.6 }, { ph: 0.12, off: 2.2 }, { ph: 0.25, off: -0.6 },
    { ph: 0.37, off: 3.6 },  { ph: 0.50, off: -3.2 }, { ph: 0.62, off: 1.2 },
    { ph: 0.75, off: 3.0 },  { ph: 0.87, off: -1.8 }
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const ph = u * TAU;
    grid.fill(0);

    // 舞い降りながら裏返る桜の花びら8枚
    for (let i = 0; i < petals.length; i++) {
      const p = petals[i];
      const pu = (u + p.ph) % 1;
      const x = 3.2 + pu * 14.8 + Math.sin(pu * TAU * 1.5 + i) * 0.6;
      const y = 5.2 + pu * 10.8 + Math.sin(pu * TAU + i * 0.8) * 1.2 + p.off * 0.7;
      const ang = pu * TAU * (i % 2 === 0 ? 1 : -1) + i * 0.9;
      const flip = Math.cos(ph * 2 + i * 1.3);
      petal(x, y, flip < 0, ang);
    }

    // 淡い風のきらめき粒
    for (let i = 0; i < 3; i++) {
      const pu = (u + i * 0.33) % 1;
      px(3.5 + pu * 14.5, 5.5 + pu * 10 + (i - 1) * 3.2, 4);
    }

    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = grid[y * S + x];
        if (!c) continue;
        ctx.fillStyle = PAL[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    return canvas;
  };
})();
return petalswirl_8bit;
},
function(){
const lightningchain_8bit = (() => {
  // 電撃鎖　12fps・36コマ
  const S = 24;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const TAU = Math.PI * 2;
  const PAL = [
    "",
    "#143487", // 1 deep cobalt link shade
    "#287de8", // 2 electric blue body
    "#6cd4ff", // 3 bright cyan charge
    "#ccf6ff", // 4 pale ice
    "#ffffff"  // 5 pure white bolt
  ];
  const grid = new Uint8Array(S * S);

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function seg(x0, y0, x1, y1, c) {
    const d = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.8));
    for (let i = 0; i <= d; i++) {
      const f = i / d;
      px(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, c);
    }
  }

  // 穴あきの明確な鎖リンク
  function ovalLink(cx, cy, energy) {
    const rx = 2.0, ry = 1.4;
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * TAU;
      const x = cx + Math.cos(a) * rx;
      const y = cy + Math.sin(a) * ry;
      px(x, y, energy > 0.65 ? 5 : Math.sin(a) < 0 ? 3 : 1);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const ph = u * TAU;
    grid.fill(0);

    const pulsePos = u < 0.5 ? u * 2 : 2 - u * 2;
    const pts = [];
    for (let i = 0; i < 5; i++) {
      const f = i / 4;
      const lx = 3.5 + f * 16.5;
      const ly = 11.5 + Math.sin(f * TAU - ph) * 2.6;
      pts.push([lx, ly, f]);
    }

    // 1. 繋ぎの横リンク（奥）
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0, f0] = pts[i], [x1, y1, f1] = pts[i + 1];
      const e = Math.exp(-Math.pow(((f0 + f1) * 0.5 - pulsePos) / 0.25, 2));
      seg(x0 + 1.2, y0, x1 - 1.2, y1, e > 0.5 ? 5 : 2);
    }

    // 2. 穴の抜けた楕円リンク
    for (let i = 0; i < pts.length; i++) {
      const [x, y, f] = pts[i];
      ovalLink(x, y, Math.exp(-Math.pow((f - pulsePos) / 0.24, 2)));
    }

    // 3. 上下へ走るシャープな稲妻アーク
    const seed = Math.floor(t / 2) * 2.3;
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0, f0] = pts[i], [x1, y1, f1] = pts[i + 1];
      const e = Math.exp(-Math.pow(((f0 + f1) * 0.5 - pulsePos) / 0.28, 2));
      if (e < 0.14 && (i + Math.floor(t / 3)) % 2 === 1) continue;
      const sign = ((i + Math.floor(t / 3)) & 1) === 0 ? -1 : 1;
      const mx = (x0 + x1) * 0.5;
      const my = (y0 + y1) * 0.5 + sign * (2.6 + e * 1.4 + Math.sin(seed + i * 2) * 0.5);
      seg(x0, y0, mx, my, e > 0.35 ? 5 : 3);
      seg(mx, my, x1, y1, e > 0.35 ? 5 : 3);
    }

    // 活性リンクから弾ける火花
    const act = pts[Math.round(pulsePos * (pts.length - 1))];
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * TAU + t * 0.65;
      px(act[0] + Math.cos(a) * 3.4, act[1] + Math.sin(a) * 3.4, 5);
    }

    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = grid[y * S + x];
        if (!c) continue;
        ctx.fillStyle = PAL[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    return canvas;
  };
})();
return lightningchain_8bit;
}
]);
