window.pixelBatch("2201-iso",[
function(){
const thunderstrike_iso = (() => {
  // 雷撃（iso）　12fps・36コマ
  const S = 82;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const PAL_HEX = [
    "", "#101638", "#1c388a", "#2a6ce8",
    "#5cd6ff", "#c2f4ff", "#ffffff", "#fff4a8",
  ];
  const PAL32 = new Uint32Array(PAL_HEX.length);
  for (let i = 1; i < PAL_HEX.length; i++) {
    const n = parseInt(PAL_HEX[i].slice(1), 16);
    PAL32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;
  const cx = 41, baseY = 54, aspect = 0.48;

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
  function sharpSeg(x0, y0, x1, y1, hw0, hw1, c) {
    const len = Math.max(1, Math.hypot(x1 - x0, y1 - y0));
    const steps = Math.ceil(len * 1.8);
    const nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const hw = hw0 + (hw1 - hw0) * f;
      const bx = x0 + (x1 - x0) * f, by = y0 + (y1 - y0) * f;
      const hwi = Math.ceil(hw);
      for (let k = -hwi; k <= hwi; k++) {
        if (Math.abs(k) > hw + 0.15) continue;
        px(bx + nx * k, by + ny * k, c);
      }
    }
  }
  function drawRingHalf(rx, front, ringU, flash, seed, t) {
    const ry = rx * aspect;
    const steps = 110;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * TAU;
      const s = Math.sin(a);
      if (front ? s < 0 : s >= 0) continue;
      if (ringU > 0.56 && Math.sin(a * 6 + t * 0.85) < (ringU - 0.52) * 1.85) continue;
      const jit = Math.sin(a * 10 + seed * 2) * (0.5 + ringU * 1.0);
      const ex = cx + Math.cos(a) * (rx + jit);
      const ey = baseY + s * (ry + jit * 0.45);
      const th = (front ? 1.9 : 1.3) * (0.78 + flash * 0.3);
      disc(ex, ey, th, front ? 3 : 2);
      disc(ex, ey - 0.35, Math.max(0.5, th * 0.58), front ? 4 : 3);
      if (front && (flash > 0.45 || i % 5 === 0)) px(ex, ey - 0.5, flash > 0.6 ? 6 : 5);
    }
  }
  function makeBolt(seed) {
    const ys = [9, 18, 27, 36, 45, 53];
    const xs = [41, 35, 48, 34, 47, 41];
    const pts = [];
    for (let i = 0; i < ys.length; i++) {
      const wob = (i === 0 || i === ys.length - 1) ? 0 : Math.sin(seed + i * 2.3) * 2.6;
      pts.push([xs[i] + wob, ys[i]]);
    }
    return pts;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    const f1 = Math.exp(-Math.pow((u < 0.5 ? u : u - 1) / 0.08, 2));
    const f2 = Math.exp(-Math.pow((u - 0.32) / 0.085, 2));
    const flash = Math.min(1, f1 + f2 * 0.95);
    const seed = Math.floor(t / 3) * 1.9;
    const ringU = (u * 1.5) % 1;
    const rxOuter = 13 + ringU * 15.5;
    const rxInner = 8 + ((u * 1.5 + 0.4) % 1) * 13.0;

    // 1. Back halves of 2:1 isometric discharge rings
    drawRingHalf(rxOuter, false, ringU, flash, seed, t);
    drawRingHalf(rxInner, false, (u * 1.5 + 0.4) % 1, flash * 0.9, seed + 1, t);

    // 2. Back sparks
    for (let i = 0; i < 6; i++) {
      const life = (u * 2 + i * 0.16) % 1;
      const a = Math.PI + (i / 5) * Math.PI;
      const r = 7 + life * 17;
      const sx = cx + Math.cos(a) * r;
      const sy = baseY + Math.sin(a) * r * aspect - Math.sin(life * Math.PI) * 11;
      px(sx, sy, life < 0.4 ? 6 : 7);
    }

    // 3. Isometric vertical lightning pillar (faceted sharp segments)
    const pts = makeBolt(seed);
    const wMain = 3.2 + flash * 2.2;
    const layers = [
      [wMain + 1.6, 2],
      [wMain + 0.5, 3],
      [wMain - 0.6, 4],
      [Math.max(1.2, wMain - 1.6), 5],
      [Math.max(0.8, wMain - 2.4 + flash * 1.1), 6],
    ];
    for (const [w, col] of layers) {
      for (let i = 0; i < pts.length - 1; i++) {
        sharpSeg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], w, w * 0.92, col);
      }
    }

    // 3D isometric side forks
    const forks = [
      [1, -1, 12, 8], [2, 1, 13, 10], [3, -1, 11, 9], [4, 1, 10, 7],
    ];
    for (let b = 0; b < forks.length; b++) {
      const [idx, dir, dxL, dyL] = forks[b];
      if (flash < 0.25 && ((t + b * 4) % 10 > 4)) continue;
      const sx = pts[idx][0], sy = pts[idx][1];
      const mx = sx + dir * dxL * 0.56, my = sy + dyL * 0.34;
      const ex = sx + dir * dxL, ey = sy + dyL;
      sharpSeg(sx, sy, mx, my, 1.4, 0.95, 3);
      sharpSeg(mx, my, ex, ey, 0.95, 0.4, 3);
      sharpSeg(sx, sy, mx, my, 0.75, 0.45, flash > 0.45 ? 6 : 5);
      sharpSeg(mx, my, ex, ey, 0.45, 0.18, 5);
    }

    // Base impact 2:1 flare
    const fr = 4.5 + flash * 3.0;
    for (let dy = -Math.ceil(fr * aspect + 2); dy <= Math.ceil(fr * aspect + 2); dy++) {
      for (let dx = -Math.ceil(fr + 2); dx <= Math.ceil(fr + 2); dx++) {
        const d = Math.hypot(dx, dy / aspect);
        if (d > fr + 1.5) continue;
        px(cx + dx, baseY + dy, d < fr * 0.38 ? 6 : d < fr * 0.65 ? 5 : d < fr ? 4 : 3);
      }
    }

    // 4. Front halves of 2:1 isometric discharge rings
    drawRingHalf(rxOuter, true, ringU, flash, seed, t);
    drawRingHalf(rxInner, true, (u * 1.5 + 0.4) % 1, flash * 0.9, seed + 1, t);

    // 5. Front arcing 3D sparks
    for (let i = 0; i < 8; i++) {
      const life = (u * 2 + i * 0.125 + 0.08) % 1;
      const a = 0.08 + (i / 7) * (Math.PI - 0.16);
      const r = 8 + life * 19;
      const sx = cx + Math.cos(a) * r;
      const sy = baseY + Math.sin(a) * r * aspect - Math.sin(life * Math.PI) * 14;
      const col = life < 0.35 ? 6 : life < 0.72 ? 7 : 4;
      px(sx, sy, col);
      if (life < 0.48) px(sx + Math.cos(a) * 1.4, sy - 0.8, col);
    }

    // 1px dark outline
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
return thunderstrike_iso;
},
function(){
const icepillar_iso = (() => {
  // 氷柱の出現（iso）　12fps・48コマ
  const S = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const PAL_HEX = [
    "", "#142246", "#234b86", "#3a86c8",
    "#6ec8f2", "#b8ecff", "#e4faff", "#ffffff",
  ];
  const PAL32 = new Uint32Array(PAL_HEX.length);
  for (let i = 1; i < PAL_HEX.length; i++) {
    const n = parseInt(PAL_HEX[i].slice(1), 16);
    PAL32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;
  const aspect = 0.5;

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 3 || ix >= S - 3 || iy < 3 || iy >= S - 3) return;
    grid[iy * S + ix] = c;
  }
  function tri(ax, ay, bx, by, cx0, cy0, c, cEdge) {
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
          const onEdge = cEdge && (w1 < 0.09 || w2 < 0.09 || w3 < 0.09);
          px(x, y, onEdge ? cEdge : c);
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
  // True isometric 4-sided crystal prism with angled pyramidal cap
  function drawIsoCrystal(bx, by, rx, h, leanX, glintPos) {
    if (h < 8) return;
    const ry = rx * aspect;
    const shY = by - h * 0.64;
    const shX = bx + leanX * h * 0.64;
    const tx = bx + leanX * h;
    const ty = by - h;
    // Diamond base points (Left, Front, Right, Back)
    const bL = [bx - rx, by], bF = [bx, by + ry], bR = [bx + rx, by];
    const sL = [shX - rx * 1.06, shY], sF = [shX, shY + ry * 1.08], sR = [shX + rx * 1.06, shY];
    const sB = [shX, shY - ry * 1.04];

    // Internal outline separators drawn after fill for crisp crystal facets
    // Left bright sunlit shaft face
    tri(bL[0], bL[1], bF[0], bF[1], sF[0], sF[1], 4);
    tri(bL[0], bL[1], sF[0], sF[1], sL[0], sL[1], 5);
    // Right shaded deep glacial shaft face
    tri(bF[0], bF[1], bR[0], bR[1], sR[0], sR[1], 2);
    tri(bF[0], bF[1], sR[0], sR[1], sF[0], sF[1], 3);
    // Pyramid cap facets (Back-left brightest, Front-left bright, Right deep)
    tri(sL[0], sL[1], sB[0], sB[1], tx, ty, 6);
    tri(sB[0], sB[1], sR[0], sR[1], tx, ty, 4);
    tri(sL[0], sL[1], sF[0], sF[1], tx, ty, 5);
    tri(sF[0], sF[1], sR[0], sR[1], tx, ty, 3);

    // Subtle sheen highlight moving along front center ridge
    const gY = by - h * Math.max(0.08, Math.min(0.95, glintPos));
    const gX = bx + leanX * (by - gY);
    line(sL[0], sL[1], sF[0], sF[1], 6);
    line(sF[0], sF[1], sR[0], sR[1], 5);
    line(bF[0], bF[1], sF[0], sF[1], 6);
    line(sF[0], sF[1], tx, ty, 7);
    line(sL[0], sL[1], tx, ty, 7);
    // Traveling glint bar
    px(gX, gY, 7); px(gX - 1, gY, 7); px(gX + 1, gY, 6);
    px(gX, gY - 1, 7); px(gX, gY + 1, 6);
    px(tx, ty, 7);
    // Crisp dark silhouette edges for overlapping depth clarity
    line(bL[0], bL[1], sL[0], sL[1], 1);
    line(bR[0], bR[1], sR[0], sR[1], 1);
    line(bL[0], bL[1], bF[0], bF[1], 1);
    line(bF[0], bF[1], bR[0], bR[1], 1);
    line(sL[0], sL[1], tx, ty, 1);
    line(sR[0], sR[1], tx, ty, 1);
  }
  function sparkle(x, y, sz) {
    const ix = Math.round(x), iy = Math.round(y);
    px(ix, iy, 7);
    px(ix - 1, iy, 6); px(ix + 1, iy, 6);
    px(ix, iy - 1, 6); px(ix, iy + 1, 6);
    if (sz >= 2) {
      px(ix - 2, iy, 5); px(ix + 2, iy, 5);
      px(ix, iy - 2, 5); px(ix, iy + 2, 5);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    let emerge;
    if (u < 0.22) emerge = 1.0 - 0.03 * Math.sin((u / 0.22) * Math.PI);
    else if (u < 0.62) {
      const p = (u - 0.22) / 0.40;
      emerge = 1.0 - 0.42 * (p * p * (3 - 2 * p));
    } else if (u < 0.80) emerge = 0.58 + 0.04 * Math.sin(((u - 0.62) / 0.18) * Math.PI);
    else {
      const p = (u - 0.80) / 0.20;
      emerge = 0.58 + 0.42 * (1 - Math.pow(1 - p, 3));
    }

    const baseY = 59;
    const glintC = ((u * 2.1) + 0.55) % 1.2 - 0.1;
    const glintL = ((u * 2.1) + 0.25) % 1.2 - 0.1;
    const glintR = ((u * 2.1) + 0.85) % 1.2 - 0.1;

    // 1. Subtle 2:1 cold mist ring beneath crystal cluster (no flat ground)
    const mistRx = 26.5 + Math.sin(u * TAU * 2) * 1.5;
    for (let i = 0; i < 80; i++) {
      const a = (i / 80) * TAU;
      if (i % 3 === 0) continue;
      const mx = 41 + Math.cos(a) * mistRx;
      const my = baseY + Math.sin(a) * mistRx * aspect;
      px(mx, my, 5);
      px(mx, my - 1, Math.sin(a) > 0 ? 6 : 5);
    }

    // 2. Back flanking isometric crystal prisms
    drawIsoCrystal(26, baseY - 4, 8.8, 38 * Math.min(1, emerge * 1.04), -0.22, glintL);
    drawIsoCrystal(56, baseY - 3, 8.4, 34 * Math.min(1, emerge * 0.96 + 0.04), 0.24, glintR);

    // 3. Tall commanding center isometric crystal pillar
    drawIsoCrystal(41, baseY + 1, 11.4, 52 * emerge, 0.02, glintC);

    // 4. Small foreground isometric crystal splinters
    drawIsoCrystal(31, baseY + 6, 5.2, 18 * emerge + 4, -0.18, glintC);
    drawIsoCrystal(51, baseY + 6, 4.9, 15 * emerge + 4, 0.20, glintR);

    // 5. Floating frost motes & ridge glints
    const motes = [
      [14, 32, 0.0, 2], [68, 28, 0.2, 2], [18, 52, 0.45, 1],
      [64, 50, 0.65, 1], [31, 14, 0.15, 1], [53, 13, 0.52, 2],
      [13, 21, 0.78, 1], [69, 40, 0.34, 1],
    ];
    for (let i = 0; i < motes.length; i++) {
      const [mx, my, ph, sz] = motes[i];
      const mu = (u + ph) % 1;
      const dy = Math.sin(mu * TAU) * 3.5;
      const dx = Math.cos(mu * TAU + i) * 1.6;
      sparkle(mx + dx, my + dy, Math.sin(mu * TAU) > 0.2 ? sz : 1);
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
return icepillar_iso;
},
function(){
const poisonmist_iso = (() => {
  // 毒霧（iso）　12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const PAL_HEX = [
    "", "#1d0e2a", "#3d1958", "#6d2d94", "#a44ec8",
    "#1e5234", "#3ca842", "#8be848", "#e4ffad",
  ];
  const PAL32 = new Uint32Array(PAL_HEX.length);
  for (let i = 1; i < PAL_HEX.length; i++) {
    const n = parseInt(PAL_HEX[i].slice(1), 16);
    PAL32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;
  const cx = 40, cy = 47;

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

  // Isometric billowing dome puffs arranged across a 2:1 ground ellipse
  const baseLobes = [
    { x: -19, y: 1,  rx: 9.0, ry: 6.2, ph: 0.0, col: 0 },
    { x: -11, y: -9, rx: 9.8, ry: 7.4, ph: 1.1, col: 1 },
    { x: -4,  y: 8,  rx: 9.6, ry: 6.0, ph: 2.3, col: 0 },
    { x: 5,   y: -11, rx: 10.6, ry: 8.2, ph: 3.1, col: 1 },
    { x: 14,  y: 2,  rx: 9.8, ry: 6.4, ph: 4.1, col: 0 },
    { x: 20,  y: 6,  rx: 7.2, ry: 5.0, ph: 5.0, col: 1 },
    { x: 16,  y: -6, rx: 7.6, ry: 5.8, ph: 2.6, col: 0 },
    { x: 0,   y: -1, rx: 11.4, ry: 8.0, ph: 0.7, col: 0 },
  ];
  const bubbles = [
    { x: -14, z: -2, y0: 4,  y1: -22, r: 3.6, ph: 0.00 },
    { x: -2,  z: 4,  y0: 7,  y1: -26, r: 4.2, ph: 0.25 },
    { x: 10,  z: -3, y0: 3,  y1: -23, r: 3.4, ph: 0.50 },
    { x: 18,  z: 3,  y0: 5,  y1: -17, r: 2.8, ph: 0.75 },
    { x: -19, z: 3,  y0: 6,  y1: -15, r: 2.7, ph: 0.40 },
    { x: 5,   z: 5,  y0: 10, y1: -16, r: 3.0, ph: 0.14 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const lobes = baseLobes.map((l, i) => ({
      x: cx + l.x + Math.sin(phase + l.ph) * 2.2,
      y: cy + l.y + Math.cos(phase + l.ph * 1.2) * 1.6,
      rx: l.rx + Math.sin(phase * 2 + i) * 0.7,
      ry: l.ry + Math.sin(phase * 2 + i) * 0.5,
      col: l.col,
    }));

    // 1. Billowing layered isometric poison mist volume (lit top / deep shaded underside)
    const drift = u * 18;
    for (let y = 18; y < S - 10; y++) {
      for (let x = 6; x < S - 6; x++) {
        let minEdge = -Infinity;
        let maxI = 0;
        let bestVy = 0;
        for (let i = 0; i < lobes.length; i++) {
          const l = lobes[i];
          const nx = (x - l.x) / l.rx;
          const ny = (y - l.y) / l.ry;
          const margin = 1 - Math.hypot(nx, ny);
          if (margin > minEdge) {
            minEdge = margin;
            maxI = i;
            bestVy = ny;
          }
        }
        if (minEdge < 0) continue;

        const swirl =
          Math.sin((x - drift) * 0.22 + Math.sin(y * 0.2 + phase) * 1.6) +
          Math.cos((y * 1.4 + x * 0.3) * 0.18 - phase) * 0.7;
        const isGreen = swirl > 0.28 || (lobes[maxI].col === 1 && swirl > -0.2);
        const checker = ((x + y) & 1) === 0;
        const topLit = bestVy < -0.15;
        let c;
        if (isGreen) {
          if (minEdge < 0.18 || bestVy > 0.62) c = 5;
          else if (topLit && swirl > 0.85) c = 7;
          else if (topLit && checker && swirl > 0.48) c = 7;
          else c = 6;
        } else {
          if (minEdge < 0.18 || bestVy > 0.60) c = 2;
          else if (topLit && swirl < -0.42) c = 4;
          else if (topLit && checker && swirl < -0.15) c = 4;
          else c = 3;
        }
        px(x, y, c);
      }
    }

    // 2. Trailing wispy clouds drifting toward right-front (+x, +y*0.3)
    for (let k = 0; k < 2; k++) {
      const pu = (u + k * 0.5) % 1;
      const wx = cx + 23 + pu * 7.0;
      const wy = cy - 3 + k * 8 + pu * 2.5 + Math.sin(pu * TAU) * 1.8;
      const wr = 3.5 * Math.sin(pu * Math.PI) + 0.5;
      if (wr < 1.0) continue;
      disc(wx, wy, wr, k === 1 ? 5 : 2);
      disc(wx - 0.5, wy - 0.6, wr * 0.72, k === 1 ? 6 : 4);
    }

    // 3. Rising venom-green bubbles popping in 2:1 elliptical droplet rings
    for (let i = 0; i < bubbles.length; i++) {
      const b = bubbles[i];
      const bu = (u + b.ph) % 1;
      const bx = cx + b.x + Math.sin(bu * TAU + i) * 2.2 + bu * 3.5;
      const by = cy + b.z + b.y0 + (b.y1 - b.y0) * bu;
      if (bu < 0.80) {
        const br = b.r * (0.58 + 0.52 * (bu / 0.80));
        const ri = Math.ceil(br);
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            const d = Math.hypot(dx, dy);
            if (d > br) continue;
            if (d > br - 1.0) px(bx + dx, by + dy, 5);
            else if (dx < -br * 0.14 && dy < -br * 0.14) px(bx + dx, by + dy, 8);
            else if (dy < br * 0.22) px(bx + dx, by + dy, 7);
            else px(bx + dx, by + dy, 6);
          }
        }
      } else {
        const pop = (bu - 0.80) / 0.20;
        const pr = b.r * (0.95 + pop * 1.25);
        for (let k = 0; k < 6; k++) {
          const ang = (k / 6) * TAU + i * 0.5;
          px(bx + Math.cos(ang) * pr, by + Math.sin(ang) * pr * 0.52, pop < 0.5 ? 8 : 7);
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
return poisonmist_iso;
},
function(){
const holylight_iso = (() => {
  // 聖光（iso）　12fps・48コマ
  const S = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const PAL_HEX = [
    "", "#5a3310", "#a8681c", "#e8aa2c",
    "#ffd966", "#fff3b8", "#ffffff",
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
  function drawHaloHalf(cy, rx, front, colMain, colHi) {
    const ry = rx * aspect;
    const steps = 100;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * TAU;
      const s = Math.sin(a);
      if (front ? s < 0 : s >= 0) continue;
      if (!front && (i % 3 === 0)) continue;
      const ex = cx + Math.cos(a) * rx;
      const ey = cy + s * ry;
      disc(ex, ey, front ? 1.5 : 1.0, colMain);
      if (front) px(ex, ey - 0.7, colHi);
    }
  }
  function drawFeatherMote(x, y, dir, scale) {
    const ix = Math.round(x), iy = Math.round(y);
    px(ix, iy, 6); px(ix, iy - 1, 6);
    px(ix + dir, iy - 1, 4); px(ix + dir, iy, 3);
    px(ix, iy + 1, 4); px(ix - dir, iy + 1, 3);
    if (scale > 0.6) {
      px(ix + dir, iy - 2, 3); px(ix - dir, iy + 2, 2);
    }
  }
  function drawCrossStar(x, y, big) {
    const ix = Math.round(x), iy = Math.round(y);
    px(ix, iy, 6);
    px(ix - 1, iy, 5); px(ix + 1, iy, 5);
    px(ix, iy - 1, 5); px(ix, iy + 1, 5);
    if (big) {
      px(ix - 2, iy, 4); px(ix + 2, iy, 4);
      px(ix, iy - 2, 4); px(ix, iy + 2, 4);
    }
  }

  const feathers = [
    { a0: 0.4, ph: 0.05, dir: 1 }, { a0: 2.1, ph: 0.28, dir: -1 },
    { a0: 3.8, ph: 0.48, dir: 1 }, { a0: 5.2, ph: 0.68, dir: -1 },
    { a0: 1.2, ph: 0.84, dir: 1 }, { a0: 4.5, ph: 0.16, dir: -1 },
    { a0: 2.9, ph: 0.62, dir: 1 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const breathe = Math.sin(phase) * 0.5 + 0.5;
    const pulse = Math.sin(phase * 2 + 0.7) * 0.5 + 0.5;
    const baseRx = 22.0 + pulse * 2.5;
    const topRx = 14.5 + breathe * 1.2;

    // 1. Back halves of isometric lower & upper halos
    drawHaloHalf(botY, baseRx, false, 3, 5);
    drawHaloHalf(topY, topRx, false, 3, 5);

    // 2. Back flanking outer light bands placed on 2:1 ellipse
    const ribbonAngles = [Math.PI * 0.82, Math.PI * 0.18, Math.PI * 1.28, Math.PI * 1.72];
    for (let pass = 0; pass < 2; pass++) {
      if (pass === 1) {
        // Cylindrical flared light beam with 2:1 elliptical top cap & bottom base
        for (let y = topY; y <= botY; y++) {
          const ny = (y - topY) / (botY - topY);
          const waist = 0.88 + 0.30 * Math.pow(ny, 1.8) + 0.24 * Math.pow(1 - ny, 2.2);
          const hw = Math.round((11.5 + breathe * 1.1) * waist);
          for (let x = cx - hw; x <= cx + hw; x++) {
            const rn = Math.abs(x - cx) / Math.max(1, hw);
            const checker = ((x + y) & 1) === 0;
            const ray = Math.sin((x - cx) * 0.85 + Math.sin(phase) * 0.5) * 0.5 + 0.5;
            let c;
            if (rn < 0.30 + breathe * 0.08) c = 6;
            else if (rn < 0.58) c = (ray > 0.38 || checker) ? 6 : 5;
            else if (rn < 0.82) c = ray > 0.45 ? 5 : 4;
            else if (rn < 0.94) c = checker ? 4 : 3;
            else c = 2;
            px(x, y, c);
          }
        }
        // Soft curved isometric base & top discs for beam cylinder
        const botBeamR = 13.5 + breathe * 1.2;
        for (let dy = -Math.ceil(botBeamR * aspect); dy <= Math.ceil(botBeamR * aspect); dy++) {
          for (let dx = -Math.ceil(botBeamR); dx <= Math.ceil(botBeamR); dx++) {
            const d = Math.hypot(dx / botBeamR, dy / (botBeamR * aspect));
            if (d > 1) continue;
            px(cx + dx, botY + dy, d < 0.45 ? 6 : d < 0.78 ? 5 : 4);
          }
        }
        for (let dy = -Math.ceil(topRx * aspect * 0.8); dy <= Math.ceil(topRx * aspect * 0.8); dy++) {
          for (let dx = -Math.ceil(topRx * 0.82); dx <= Math.ceil(topRx * 0.82); dx++) {
            const d = Math.hypot(dx / (topRx * 0.82), dy / (topRx * aspect * 0.8));
            if (d > 1) continue;
            px(cx + dx, topY + dy, d < 0.45 ? 6 : d < 0.75 ? 5 : 4);
          }
        }
      }
      for (let r = 0; r < ribbonAngles.length; r++) {
        const a = ribbonAngles[r];
        const isFront = Math.sin(a) >= 0;
        if ((pass === 0) === isFront) continue;
        const rx = cx + Math.cos(a) * (20.5 + (r >= 2 ? 4.5 : 0));
        const ryOff = Math.sin(a) * 10.5 * aspect;
        const glow = 0.5 + 0.5 * Math.sin(phase * 2 + r * 1.4);
        const shrink = (1 - glow) * 4.5;
        const ys = topY + 6 + shrink, ye = botY - 4 - shrink;
        for (let y = Math.round(ys); y <= Math.round(ye); y++) {
          const ny = (y - ys) / Math.max(1, ye - ys);
          const hw = Math.max(0, Math.round(Math.sin(ny * Math.PI) * 1.8));
          for (let dx = -hw; dx <= hw; dx++) {
            px(rx + dx, y + ryOff, dx === 0 && glow > 0.5 ? 5 : (dx === 0 ? 4 : 3));
          }
        }
      }
    }

    // 3. Front halves of isometric base & upper halos
    drawHaloHalf(botY, baseRx, true, 4, 6);
    drawHaloHalf(topY, topRx, true, 4, 6);

    // 4. Feathers spiraling up inside pillar
    for (let i = 0; i < feathers.length; i++) {
      const f = feathers[i];
      const fu = (u + f.ph) % 1;
      const ang = f.a0 + fu * TAU * 0.8;
      const fx = cx + Math.cos(ang) * 9.5;
      const fy = botY - 6 - fu * (botY - topY - 12);
      drawFeatherMote(fx, fy, f.dir, Math.sin(fu * Math.PI));
    }
    const stars = [
      [15, 22, 0.1], [67, 26, 0.4], [14, 48, 0.7],
      [68, 50, 0.9], [28, 12, 0.55], [54, 14, 0.22],
    ];
    for (let i = 0; i < stars.length; i++) {
      const [sx, sy, ph] = stars[i];
      drawCrossStar(sx, sy + Math.sin(phase + i) * 2, Math.sin((u + ph) * TAU) > 0.1);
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
return holylight_iso;
},
function(){
const darkvortex_iso = (() => {
  // 闇の渦（iso）　12fps・48コマ
  const S = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const PAL_HEX = [
    "", "#10081e", "#090410", "#271244", "#4b2078",
    "#7b34b8", "#b658e8", "#e8bcff",
  ];
  const PAL32 = new Uint32Array(PAL_HEX.length);
  for (let i = 1; i < PAL_HEX.length; i++) {
    const n = parseInt(PAL_HEX[i].slice(1), 16);
    PAL32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;
  const cx = 41, topY = 34, aspect = 0.54;

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 3 || ix >= S - 3 || iy < 3 || iy >= S - 3) return;
    grid[iy * S + ix] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const pulse = Math.sin(phase * 2) * 0.5 + 0.5;
    const maxR = 32.0;

    // 1. Continuous cohesive 2:1 elliptical swirling vortex dish dipping into central void!
    const dishRx = 31.0, dishRy = dishRx * aspect;
    for (let dy = -Math.ceil(dishRy + 4); dy <= Math.ceil(dishRy + 12); dy++) {
      for (let dx = -Math.ceil(dishRx + 4); dx <= Math.ceil(dishRx + 4); dx++) {
        // funnel rim higher on back, dipping downward at center
        const rEst = Math.hypot(dx / dishRx, dy / dishRy);
        const a = Math.atan2(dy / aspect, dx);
        const spiral = Math.sin(a * 4 + rEst * 6.2 - phase * 2);
        const rimJag = Math.sin(a * 4 - phase * 2) * 0.08 + spiral * 0.04;
        const r = rEst + rimJag;
        if (r > 1.0) continue;
        if (r > 0.72 && spiral < -0.52) continue; // carved swirling tail cutouts around rim

        const sinkY = (1 - Math.min(1, r)) * 6.5;
        let c;
        if (r < 0.28 + pulse * 0.04) c = 2;
        else if (r < 0.36 + pulse * 0.04) c = 3;
        else if (r < 0.44 + pulse * 0.04) c = spiral > 0.15 ? 7 : 6;
        else if (spiral > 0.52) c = r < 0.72 ? 6 : 5;
        else if (spiral > -0.05) c = 5;
        else if (spiral > -0.52) c = 4;
        else c = 3;
        px(cx + dx, topY + dy + sinkY, c);
      }
    }

    // 2. Crisp sweeping outer spiral shadow arms wrapping around the 2:1 vortex rim
    for (let arm = 0; arm < 4; arm++) {
      const baseA = (arm / 4) * TAU - phase * 0.5;
      for (let s = 0; s <= 40; s++) {
        const p = s / 40;
        const r = maxR * (1 - p * 0.62);
        const a = baseA + p * 2.1;
        const sx = cx + Math.cos(a) * r;
        const sy = topY + Math.sin(a) * r * aspect + p * 7.0;
        const th = (1 - p * 0.5) * 2.1;
        const ri = Math.ceil(th);
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy <= th * th) {
              px(sx + dx, sy + dy, Math.hypot(dx, dy) < th * 0.45 ? (p > 0.5 ? 7 : 6) : (p > 0.4 ? 5 : 3));
            }
          }
        }
      }
    }

    // 3. Tiny glowing particles spiraling down into the abyss
    for (let i = 0; i < 6; i++) {
      const pu = (u * 2 + i * 0.166) % 1;
      const r = 30.5 - pu * 19.0;
      const a = i * 1.05 - phase * 1.5 + pu * 2.4;
      const px0 = cx + Math.cos(a) * r;
      const py0 = topY + Math.sin(a) * r * aspect + pu * 6.5;
      px(px0, py0, pu > 0.6 ? 7 : 6);
      px(px0 + 1, py0, 5);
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
return darkvortex_iso;
},
function(){
const magiccircle_iso = (() => {
  // 魔法陣（iso）　12fps・48コマ
  const S = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const PAL_HEX = [
    "", "#101d42", "#1e3d8a", "#3678dc", "#6cc2ff", "#d4f4ff",
    "#6b4410", "#cf8e1e", "#ffca3e", "#ffffff",
  ];
  const PAL32 = new Uint32Array(PAL_HEX.length);
  for (let i = 1; i < PAL_HEX.length; i++) {
    const n = parseInt(PAL_HEX[i].slice(1), 16);
    PAL32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;
  const cx = 41, baseCy = 46, aspect = 0.50;

  function proj(r, ang, zLift = 0) {
    return [cx + Math.cos(ang) * r, baseCy + Math.sin(ang) * r * aspect - zLift];
  }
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
  function line(x0, y0, x1, y1, r, c) {
    const steps = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      disc(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, r, c);
    }
  }
  function ring(r, w, zLift, colSide, colOuter, colInner) {
    const steps = Math.ceil(r * 9);
    // Extruded underside thickness for true isometric floating rune ring!
    if (colSide > 0) {
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * TAU;
        const [px0, py0] = proj(r, a, zLift - 2.2);
        disc(px0, py0, w, colSide);
      }
    }
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * TAU;
      const [px0, py0] = proj(r, a, zLift);
      disc(px0, py0, w, colOuter);
    }
    if (colInner > 0) {
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * TAU;
        const [px0, py0] = proj(r, a, zLift);
        disc(px0, py0, Math.max(0.5, w - 0.65), colInner);
      }
    }
  }
  function starFlare(x, y, sz) {
    const ix = Math.round(x), iy = Math.round(y);
    px(ix, iy, 9);
    for (let k = 1; k <= sz; k++) {
      const c = k === 1 ? 9 : k === 2 ? 5 : 4;
      px(ix - k, iy, c); px(ix + k, iy, c);
      px(ix, iy - k, c); px(ix, iy + k, c);
    }
    if (sz >= 2) {
      px(ix - 1, iy - 1, 8); px(ix + 1, iy - 1, 8);
      px(ix - 1, iy + 1, 8); px(ix + 1, iy + 1, 8);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const rotOuter = phase;
    const rotInner = -phase;

    // 1. Lower base arcane blue ring (strict 2:1 iso aspect = 0.50!)
    ring(32.5, 1.5, 0, 2, 2, 3);
    ring(26.8, 1.5, 0, 2, 2, 4);

    // 2. Slightly elevated golden ring (floating 3px higher for crisp depth!)
    ring(31.8, 1.5, 3.2, 6, 6, 8);
    for (let i = 0; i < 12; i++) {
      const a = rotOuter + (i / 12) * TAU;
      const [x0, y0] = proj(27.0, a, 1.6);
      const [x1, y1] = proj(30.8, a, 3.2);
      line(x0, y0, x1, y1, 0.7, i % 2 === 0 ? 8 : 4);
      const [xm, ym] = proj(29.0, a + TAU / 24, 2.4);
      disc(xm, ym, i % 2 === 0 ? 1.2 : 0.9, i % 2 === 0 ? 7 : 4);
      if (i % 2 === 0) px(xm, ym, 9);
    }

    // 3. Elevated inner ring & counter-rotating hexagram
    ring(22.8, 1.2, 4.2, 2, 2, 4);
    const verts = [];
    for (let i = 0; i < 6; i++) {
      const a = rotInner + (i / 6) * TAU - Math.PI / 2;
      verts.push(proj(22.4, a, 4.4));
    }
    const drawTri = (off, colRim, colCore) => {
      for (let i = 0; i < 3; i++) {
        const a = verts[(off + i * 2) % 6];
        const b = verts[(off + ((i + 1) % 3) * 2) % 6];
        line(a[0], a[1], b[0], b[1], 1.4, colRim);
        line(a[0], a[1], b[0], b[1], 0.65, colCore);
      }
    };
    drawTri(0, 6, 8);
    drawTri(1, 2, 4);

    // Central raised core crystal sigil
    ring(7.6, 1.2, 6.2, 2, 2, 5);
    disc(cx, baseCy - 6.2, 2.4 + Math.sin(phase * 2) * 0.6, 4);
    disc(cx, baseCy - 6.2, 1.2, 9);

    // 4. Six hexagram vertex light pillars rising vertically in turn!
    for (let i = 0; i < 6; i++) {
      const [vx, vy] = verts[i];
      const wave = Math.sin(phase * 2 - (i / 6) * TAU) * 0.5 + 0.5;
      const pilH = Math.round(4 + wave * 12);
      for (let h = 0; h <= pilH; h++) {
        px(vx, vy - h, h > pilH * 0.6 ? 9 : (wave > 0.5 ? 8 : 4));
        if (wave > 0.55 && h < pilH * 0.5) {
          px(vx - 1, vy - h, 4); px(vx + 1, vy - h, 4);
        }
      }
      disc(vx, vy, 2.1, 2);
      disc(vx, vy, 1.35, wave > 0.5 ? 8 : 4);
      if (wave > 0.62) starFlare(vx, vy - pilH * 0.7, wave > 0.85 ? 3 : 2);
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
return magiccircle_iso;
},
function(){
const multislash_iso = (() => {
  // 連続斬撃（iso）　12fps・36コマ
  const S = 82;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const PAL_HEX = [
    "", "#162140", "#2d4572", "#4f84c4", "#8fd8ff", "#d0e4f2", "#ffffff",
  ];
  const PAL32 = new Uint32Array(PAL_HEX.length);
  for (let i = 1; i < PAL_HEX.length; i++) {
    const n = parseInt(PAL_HEX[i].slice(1), 16);
    PAL32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;
  const cx = 41, cy = 41;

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

  // Three distinct intersecting 3D slash arcs all clearly legible at every frame!
  const slashes = [
    { x0: 14, y0: 60, x1: 68, y1: 20, bow: -11, w: 3.9, ph: 0.00 }, // SW -> NE diagonal
    { x0: 16, y0: 19, x1: 67, y1: 61, bow: 10,  w: 3.7, ph: 0.33 }, // NW -> SE diagonal
    { x0: 68, y0: 36, x1: 14, y1: 47, bow: -12, w: 3.5, ph: 0.67 }, // 2:1 sweeping horizontal arc
  ];

  function drawArc(sl, pulse) {
    const head = 0.78 + pulse * 0.22;
    const tail = (1 - pulse) * 0.14;
    const steps = 100;
    const mx = (sl.x0 + sl.x1) * 0.5, my = (sl.y0 + sl.y1) * 0.5;
    const dx = sl.x1 - sl.x0, dy = sl.y1 - sl.y0;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      if (s < tail || s > head) continue;
      const loc = (s - tail) / Math.max(0.1, head - tail);
      const tv = s * 2 - 1;
      const arch = (1 - tv * tv) * sl.bow;
      const bx = mx + dx * 0.5 * tv + nx * arch;
      const by = my + dy * 0.5 * tv + ny * arch;
      const env = Math.sin(Math.pow(loc, 0.78) * Math.PI);
      const w = sl.w * env * (0.64 + 0.44 * pulse);
      if (w < 0.42) continue;
      disc(bx, by, w, 2);
      if (w > 0.9) disc(bx, by, w * 0.76, pulse > 0.45 ? 4 : 3);
      if (w > 0.7) disc(bx + nx * 0.45, by + ny * 0.45, w * 0.48, pulse > 0.58 ? 6 : 5);
    }
    if (pulse > 0.52) {
      const tv = head * 2 - 1;
      const arch = (1 - tv * tv) * sl.bow;
      const tx = mx + dx * 0.5 * tv + nx * arch;
      const ty = my + dy * 0.5 * tv + ny * arch;
      for (let k = -3; k <= 3; k++) {
        px(tx + k, ty, Math.abs(k) <= 1 ? 6 : 4);
        px(tx, ty + k, Math.abs(k) <= 1 ? 6 : 4);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    for (let i = 0; i < slashes.length; i++) {
      const dist = ((u - slashes[i].ph) % 1 + 1) % 1;
      const pulse = Math.pow(Math.max(0, Math.cos(dist * Math.PI)), 2.0) * 0.75 + 0.25;
      drawArc(slashes[i], pulse);
    }

    const cross = Math.pow(Math.abs(Math.sin(u * Math.PI * 3)), 2.4);
    disc(cx, cy, 2.0 + cross * 1.5, 5);
    disc(cx, cy, 1.1 + cross * 1.0, 6);
    const fl = 4 + Math.round(cross * 4);
    for (let k = -fl; k <= fl; k++) {
      px(cx + k, cy, Math.abs(k) < 3 ? 6 : 4);
      px(cx, cy + k, Math.abs(k) < 3 ? 6 : 4);
    }

    for (let i = 0; i < 6; i++) {
      const su = (u * 2 + i * 0.166) % 1;
      const a = (i / 6) * TAU + 0.35;
      const r = 13 + su * 17;
      px(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.75, su < 0.45 ? 6 : 4);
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
return multislash_iso;
},
function(){
const blastwave_iso = (() => {
  // 爆発衝撃（iso）　12fps・36コマ
  const S = 82;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const PAL_HEX = [
    "", "#2e0d12", "#6e1717", "#c22d1b", "#f26a1c", "#ffaa26", "#ffe45e", "#ffffff",
  ];
  const PAL32 = new Uint32Array(PAL_HEX.length);
  for (let i = 1; i < PAL_HEX.length; i++) {
    const n = parseInt(PAL_HEX[i].slice(1), 16);
    PAL32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;
  const cx = 41, cy = 44, aspect = 0.50;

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
  function drawRingHalf(ringR, ringThick, p, t, front) {
    const steps = 160;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * TAU;
      const s = Math.sin(a);
      if (front ? s < 0 : s >= 0) continue;
      const spike = Math.pow(Math.abs(Math.sin(a * 6 + 0.4)), 1.4) * (p < 0.72 ? 3.8 : 2.0);
      if (p > 0.56 && p < 0.84) {
        const arc = Math.sin(a * 8 + t * 0.45);
        if (arc < -0.25) continue;
        const taper = Math.max(0.28, Math.min(1, (arc + 0.25) * 1.4));
        const r = ringR + spike;
        const px0 = cx + Math.cos(a) * r;
        const py0 = cy + s * r * aspect;
        const th = ringThick * taper * (front ? 1.05 : 0.78);
        disc(px0, py0, th, 2);
        disc(px0, py0 - 0.3, Math.max(0.5, th * 0.75), 3);
        disc(px0, py0 - 0.6, Math.max(0.4, th * 0.48), 4);
        if (front && taper > 0.65) px(px0, py0 - 0.8, 6);
        continue;
      }
      const r = ringR + spike;
      const px0 = cx + Math.cos(a) * r;
      const py0 = cy + s * r * aspect;
      const th = (ringThick + (spike > 1.8 ? 0.5 : 0)) * (front ? 1.05 : 0.8);
      disc(px0, py0, th, 2);
      disc(px0, py0 - 0.35, Math.max(0.6, th * 0.8), 3);
      disc(px0, py0 - 0.65, Math.max(0.5, th * 0.56), 4);
      if (front) disc(px0, py0 - 0.9, Math.max(0.45, th * 0.35), p < 0.5 ? 6 : 5);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const p = (u + 0.34) % 1;
    grid.fill(0);

    let ringR, ringThick, coreR, gather = 0;
    if (p < 0.72) {
      const k = p / 0.72;
      ringR = 11.0 + (1 - Math.pow(1 - k, 2.2)) * 16.5;
      ringThick = 4.6 * (1 - k * 0.54);
      coreR = 12.6 * (1 - k * 0.38);
    } else {
      const k = (p - 0.72) / 0.28;
      gather = k;
      ringR = 27.5 - k * 14.0;
      ringThick = 2.1 * (1 - k * 0.3);
      coreR = 7.8 + k * 4.8;
    }

    // 1. Back half of horizontal 2:1 fiery shock ring
    drawRingHalf(ringR, ringThick, p, t, false);

    // 2. Central 3D incandescent explosion dome rising slightly above shock plane
    const domeY = cy - 4.0;
    const maxCr = coreR + 4.4;
    const ri = Math.ceil(maxCr);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        // slightly flattened lower base sitting in shock plane
        const effDy = dy > 0 ? dy * 1.25 : dy * 0.88;
        const d = Math.hypot(dx, effDy);
        const a = Math.atan2(dy, dx);
        const rays = Math.pow(Math.abs(Math.cos(a * 4)), 3);
        const lim = coreR + rays * (gather > 0 ? 2.6 : 4.2);
        if (d > lim) continue;
        const f = d / Math.max(1, lim);
        const lightBias = (dx * 0.25 + dy * 0.35) / Math.max(1, lim);
        const g = f + lightBias * 0.14;
        px(cx + dx, domeY + dy, g < 0.38 ? 7 : g < 0.58 ? 6 : g < 0.76 ? 5 : g < 0.90 ? 4 : 3);
      }
    }

    // 3. Front half of horizontal 2:1 fiery shock ring (occludes bottom of fireball!)
    drawRingHalf(ringR, ringThick, p, t, true);

    // 4. 3D parabolic ember sparks flung upward & outward
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU + 0.18;
      const dist = p < 0.75 ? 11 + (p / 0.75) * 19.5 : 30.5 - ((p - 0.75) / 0.25) * 16;
      const rSafe = Math.min(31, Math.max(8, dist));
      const sx = cx + Math.cos(a) * rSafe;
      const sy = cy - 4 + Math.sin(a) * rSafe * aspect - Math.sin(p * Math.PI) * (9 + (i % 3) * 4);
      px(sx, sy, p < 0.45 ? 7 : p < 0.7 ? 6 : 4);
      if (i % 2 === 0 && p < 0.68) px(sx + Math.cos(a) * 1.4, sy - 0.8, 4);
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
return blastwave_iso;
},
function(){
const healaura_iso = (() => {
  // 回復オーラ（iso）　12fps・48コマ
  const S = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const PAL_HEX = [
    "", "#143624", "#1f643c", "#3cb050", "#88e44c", "#d8ff8a", "#ffffff",
  ];
  const PAL32 = new Uint32Array(PAL_HEX.length);
  for (let i = 1; i < PAL_HEX.length; i++) {
    const n = parseInt(PAL_HEX[i].slice(1), 16);
    PAL32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;
  const cx = 41, topY = 16, botY = 61, aspect = 0.48;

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
  function drawRibbon(frontPass, phase, strandOffset) {
    const samples = 155;
    for (let i = 0; i <= samples; i++) {
      const s = i / samples;
      const ang = s * TAU * 1.95 - phase + strandOffset;
      const z = Math.sin(ang);
      if (frontPass ? z < 0 : z >= 0) continue;
      const rx = 24.5 - s * 6.0;
      const px0 = cx + Math.cos(ang) * rx;
      // True 2:1 isometric helix perspective!
      const py0 = botY - s * (botY - topY) + z * rx * aspect;
      const env = Math.sin(Math.pow(s, 0.72) * Math.PI);
      const thick = (frontPass ? 2.5 : 1.7) * (0.42 + 0.62 * env);
      if (thick < 0.5) continue;
      if (frontPass) {
        disc(px0, py0, thick, 3);
        disc(px0, py0 - 0.35, Math.max(0.4, thick * 0.72), 4);
        disc(px0, py0 - 0.7, Math.max(0.35, thick * 0.45), s > 0.25 && s < 0.85 ? 6 : 5);
      } else {
        disc(px0, py0, thick, 2);
        disc(px0, py0 - 0.3, Math.max(0.35, thick * 0.52), 3);
      }
    }
  }
  function starMote(x, y, sz) {
    const ix = Math.round(x), iy = Math.round(y);
    px(ix, iy, 6);
    if (sz >= 1) {
      px(ix - 1, iy, 5); px(ix + 1, iy, 5);
      px(ix, iy - 1, 5); px(ix, iy + 1, 5);
    }
    if (sz >= 2) {
      px(ix - 2, iy, 4); px(ix + 2, iy, 4);
      px(ix, iy - 2, 4); px(ix, iy + 2, 4);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    // Subtle 2:1 isometric base aura ring (back half)
    for (let i = 0; i < 80; i++) {
      const a = (i / 80) * TAU;
      if (Math.sin(a) >= 0) continue;
      const ex = cx + Math.cos(a) * 24.5;
      const ey = botY + Math.sin(a) * 24.5 * aspect;
      disc(ex, ey, 1.0, 2);
    }
    drawRibbon(false, phase, 0);
    drawRibbon(false, phase, Math.PI);

    // Rising glowing motes swirling upward in cylinder center
    for (let i = 0; i < 8; i++) {
      const pu = (u + i * 0.125) % 1;
      const ang = pu * TAU + i * 0.8;
      const mx = cx + Math.cos(ang) * 10.0;
      const my = botY - 2 - pu * (botY - topY - 4) + Math.sin(ang) * 10.0 * aspect;
      disc(mx, my, 1.5 * Math.sin(pu * Math.PI) + 0.5, pu < 0.45 ? 4 : 5);
      px(mx, my, 6);
    }

    drawRibbon(true, phase, 0);
    drawRibbon(true, phase, Math.PI);

    // Base ring front half
    for (let i = 0; i < 80; i++) {
      const a = (i / 80) * TAU;
      if (Math.sin(a) < 0) continue;
      const ex = cx + Math.cos(a) * 24.5;
      const ey = botY + Math.sin(a) * 24.5 * aspect;
      disc(ex, ey, 1.25, 3);
      px(ex, ey - 0.6, 5);
    }

    // Outer sparkling healing stars
    const motes = [
      { x: -19, ph: 0.05 }, { x: 19, ph: 0.25 }, { x: -8, ph: 0.45 },
      { x: 10, ph: 0.65 },  { x: 0, ph: 0.85 },  { x: -23, ph: 0.55 },
      { x: 23, ph: 0.15 },  { x: 5, ph: 0.35 },
    ];
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      const mu = (u + m.ph) % 1;
      const mx = cx + m.x * (1 - mu * 0.22) + Math.sin(mu * TAU + i) * 2.2;
      const my = botY - 3 - mu * (botY - topY + 2);
      const sz = mu > 0.18 && mu < 0.78 ? (i % 2 === 0 ? 2 : 1) : 0;
      if (sz === 0) disc(mx, my, 0.85, 5);
      else starMote(mx, my, sz);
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
return healaura_iso;
},
function(){
const levelupglow_iso = (() => {
  // レベルアップ光（iso）　12fps・48コマ
  const S = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const PAL_HEX = [
    "", "#4a280e", "#8e5214", "#d48c1e", "#ffca38", "#fff098", "#ffffff",
  ];
  const PAL32 = new Uint32Array(PAL_HEX.length);
  for (let i = 1; i < PAL_HEX.length; i++) {
    const n = parseInt(PAL_HEX[i].slice(1), 16);
    PAL32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;
  const cx = 41, topY = 12, botY = 62, aspect = 0.46;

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
  function drawHaloHalf(cy, rx, front, flashAmt) {
    const ry = rx * aspect;
    const steps = 120;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * TAU;
      const z = Math.sin(a);
      if (front ? z < 0 : z >= 0) continue;
      const px0 = cx + Math.cos(a) * rx;
      const py0 = cy + z * ry;
      const th = front ? 2.1 : 1.4;
      disc(px0, py0 + 0.6, th, 2);
      disc(px0, py0, th * 0.78, flashAmt > 0.55 ? 6 : (front ? 4 : 3));
      if (front) px(px0, py0 - 0.8, flashAmt > 0.35 ? 6 : 5);
    }
  }
  function drawStar(x, y, sz) {
    const ix = Math.round(x), iy = Math.round(y);
    px(ix, iy, 6);
    if (sz >= 1) {
      px(ix - 1, iy, 5); px(ix + 1, iy, 5);
      px(ix, iy - 1, 5); px(ix, iy + 1, 5);
    }
    if (sz >= 2) {
      px(ix - 2, iy, 4); px(ix + 2, iy, 4);
      px(ix, iy - 2, 4); px(ix, iy + 2, 4);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const pulse = Math.sin(phase * 2) * 0.5 + 0.5;
    const rings = [0, 1, 2].map(i => {
      const ru = (u + i / 3) % 1;
      const ryPos = botY - 4 - ru * (botY - topY - 12);
      const rx = 23.0 + Math.sin(ru * Math.PI) * 3.8;
      const flash = Math.pow(Math.max(0, Math.sin((ru - 0.35) * Math.PI)), 2);
      return { ryPos, rx, flash };
    });

    // 1. Back halves of 3 rising 2:1 rings
    for (const r of rings) drawHaloHalf(r.ryPos, r.rx, false, r.flash);

    // 2. Cylindrical golden light pillar with rounded isometric top & bottom caps
    for (let y = topY; y <= botY; y++) {
      const ny = (y - topY) / (botY - topY);
      const endFade = Math.min(ny / 0.14, (1 - ny) / 0.14, 1);
      const hw = Math.round((10.0 + pulse * 1.4) * (0.55 + 0.45 * endFade));
      const checker = (y & 1) === 0;
      for (let x = cx - hw; x <= cx + hw; x++) {
        const rn = Math.abs(x - cx) / Math.max(1, hw);
        let c;
        if (rn < 0.30) c = 6;
        else if (rn < 0.56) c = ((x + y) & 1) === 0 ? 6 : 5;
        else if (rn < 0.78) c = checker ? 5 : 4;
        else c = 3;
        px(x, y, c);
      }
    }
    // 2:1 glowing base pad
    const br = 11.5 + pulse * 1.2;
    for (let dy = -Math.ceil(br * aspect); dy <= Math.ceil(br * aspect); dy++) {
      for (let dx = -Math.ceil(br); dx <= Math.ceil(br); dx++) {
        const d = Math.hypot(dx / br, dy / (br * aspect));
        if (d <= 1) px(cx + dx, botY + dy, d < 0.45 ? 6 : d < 0.78 ? 5 : 4);
      }
    }

    // 3. Front halves of 3 rising 2:1 rings (clean occlusion over pillar!)
    for (const r of rings) drawHaloHalf(r.ryPos, r.rx, true, r.flash);

    // 4. Ascending star sparkles orbiting around pillar
    const stars = [
      { a: 0.2, ph: 0.05 }, { a: 2.9, ph: 0.22 }, { a: 1.0, ph: 0.42 },
      { a: 2.1, ph: 0.58 }, { a: 3.5, ph: 0.75 }, { a: 5.9, ph: 0.90 },
      { a: 4.1, ph: 0.32 }, { a: 5.0, ph: 0.70 },
    ];
    for (let i = 0; i < stars.length; i++) {
      const st = stars[i];
      const su = (u + st.ph) % 1;
      const sx = cx + Math.cos(st.a + su * 1.2) * (18 + (i % 3) * 3.5);
      const sy = botY - 4 - su * (botY - topY - 8) + Math.sin(st.a) * 6;
      const sz = su > 0.15 && su < 0.8 ? (i % 2 === 0 ? 2 : 1) : 0;
      if (sz === 0) px(sx, sy, 6);
      else drawStar(sx, sy, sz);
    }
    drawStar(cx, topY - 1, pulse > 0.45 ? 2 : 1);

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
return levelupglow_iso;
}
]);
