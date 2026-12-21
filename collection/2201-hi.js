window.pixelBatch("2201-hi",[
function(){
const thunderstrike_hi = (() => {
  // 雷撃　12fps・36コマ
  const S = 164;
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
    hex("#16398f"), // 1 dark cobalt edge
    hex("#1e5ad4"), // 2 vivid electric blue
    hex("#2d8cff"), // 3 electric azure
    hex("#5ac6ff"), // 4 bright cyan glow
    hex("#9ee6ff"), // 5 luminous ice cyan
    hex("#d8f8ff"), // 6 pale white-blue
    hex("#ffffff"), // 7 pure incandescent white
    hex("#ffe470"), // 8 warm gold spark
    hex("#fff6bf"), // 9 bright gold spark tip
    hex("#0f1538"), // 10 outline deep indigo
    hex("#1c3270"), // 11 outline cobalt
    hex("#2e58a8"), // 12 outline electric rim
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

  function sharpSeg(x0, y0, x1, y1, hw0, hw1, c, ditherEdge) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.max(1, Math.hypot(dx, dy));
    const nx = -dy / len, ny = dx / len;
    const steps = Math.ceil(len * 2);
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const bx = x0 + dx * f;
      const by = y0 + dy * f;
      const hw = hw0 + (hw1 - hw0) * f;
      const hwi = Math.ceil(hw + 0.3);
      for (let k = -hwi; k <= hwi; k++) {
        if (Math.abs(k) > hw + 0.15) continue;
        const px = Math.round(bx + nx * k);
        const py = Math.round(by + ny * k);
        if (px < 5 || px >= S - 5 || py < 5 || py >= S - 5) continue;
        if (ditherEdge && Math.abs(k) > hw * 0.72) {
          const thr = BAYER[((py & 3) << 2) | (px & 3)] / 16;
          if (thr > 0.6) continue;
        }
        const idx = py * S + px;
        if (grid[idx] === 0 || c > grid[idx]) grid[idx] = c;
      }
    }
  }

  function makeBolt(seed) {
    const ys = [16, 36, 56, 76, 98, 120];
    const xs = [82, 68, 96, 66, 95, 82];
    const pts = [];
    for (let i = 0; i < ys.length; i++) {
      const wob = (i === 0 || i === ys.length - 1) ? 0 : Math.sin(seed + i * 2.4) * 5.8;
      pts.push([xs[i] + wob, ys[i]]);
    }
    return pts;
  }

  function starFlare(cx, cy, arm) {
    for (let k = -arm; k <= arm; k++) {
      const ak = Math.abs(k);
      const col = ak <= arm * 0.42 ? 7 : ak <= arm * 0.72 ? 5 : 4;
      setMax(cx + k, cy, col);
      setMax(cx, cy + k, col);
    }
    const diag = Math.floor(arm * 0.48);
    for (let k = -diag; k <= diag; k++) {
      const col = Math.abs(k) <= 2 ? 7 : 5;
      setMax(cx + k, cy + k, col);
      setMax(cx + k, cy - k, col);
    }
  }

  function drawRing(cx, cy, rx, ry, ringU, flash, seed, frontPass) {
    const steps = 190;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * TAU;
      const sn = Math.sin(a);
      if (frontPass ? sn < 0 : sn >= 0) continue;
      if (ringU > 0.55 && Math.sin(a * 6 + seed * 1.4) < (ringU - 0.52) * 1.8) continue;
      const jit = Math.sin(a * 11 + seed * 2.3) * (1.0 + ringU * 2.2);
      const ex = cx + Math.cos(a) * (rx + jit);
      const ey = cy + sn * (ry + jit * 0.34);
      const th = (frontPass ? 3.5 : 2.3) * (0.76 + flash * 0.35);
      discMax(ex, ey, th, frontPass ? 2 : 1);
      discMax(ex, ey - 0.4, Math.max(0.8, th * 0.68), frontPass ? 4 : 3);
      if (frontPass && (flash > 0.32 || i % 4 === 0)) {
        discMax(ex, ey - 0.8, Math.max(0.6, th * 0.36), flash > 0.55 ? 7 : 6);
      }
      if (frontPass && (i % 31 === ((seed * 7) | 0) % 31) && ringU < 0.86) {
        const ang2 = a + Math.sin(i + seed) * 0.5;
        sharpSeg(ex, ey, ex + Math.cos(ang2) * 8, ey - 5 - (i % 3) * 2, 1.3, 0.4, 5, false);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    const f1 = Math.exp(-Math.pow((u < 0.5 ? u : u - 1) / 0.08, 2));
    const f2 = Math.exp(-Math.pow((u - 0.32) / 0.085, 2));
    const flash = Math.min(1, f1 + f2 * 0.94);
    const seed = Math.floor(t / 3) * 1.9;
    const cx = 82, cy = 122;

    const ringU = (u * 1.5) % 1;
    const rx = 24 + ringU * 34;
    const ry = 8.8 + ringU * 10.6;

    // 1. Back half of ground discharge ring
    drawRing(cx, cy, rx, ry, ringU, flash, seed, false);

    // 2. Jagged vertical lightning pillar (layered max-priority ribbons — razor crisp!)
    const pts = makeBolt(seed);
    const wMain = 6.4 + flash * 4.8;
    const layers = [
      [wMain + 3.8, 1, true],
      [wMain + 1.4, 2, false],
      [wMain - 0.4, 3, false],
      [Math.max(2.6, wMain - 2.1), 4, false],
      [Math.max(1.8, wMain - 3.6), 5, false],
      [Math.max(1.2, wMain - 4.7 + flash * 1.5), 6, false],
      [Math.max(0.8, wMain - 5.4 + flash * 2.1), 7, false],
    ];
    for (const [w, col, dith] of layers) {
      for (let i = 0; i < pts.length - 1; i++) {
        sharpSeg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], w, w * 0.92, col, dith);
      }
    }

    // 3. Sharp jagged side lightning forks
    const forks = [
      [1, -1, 25, 19],
      [2, 1, 28, 22],
      [3, -1, 23, 20],
      [4, 1, 22, 18],
    ];
    for (let b = 0; b < forks.length; b++) {
      const [idx, dir, dxLen, dyLen] = forks[b];
      if (flash < 0.25 && ((t + b * 4) % 10 > 4)) continue;
      const sx = pts[idx][0], sy = pts[idx][1];
      const mx = sx + dir * dxLen * 0.56;
      const my = sy + dyLen * 0.34;
      const ex = sx + dir * dxLen;
      const ey = sy + dyLen;
      sharpSeg(sx, sy, mx, my, 3.0, 2.0, 2, false);
      sharpSeg(mx, my, ex, ey, 2.0, 0.7, 2, false);
      sharpSeg(sx, sy, mx, my, 1.9, 1.2, 4, false);
      sharpSeg(mx, my, ex, ey, 1.2, 0.4, 4, false);
      sharpSeg(sx, sy, mx, my, 1.0, 0.6, flash > 0.42 ? 7 : 6, false);
      sharpSeg(mx, my, ex, ey, 0.55, 0.25, 6, false);
    }

    // 4. Front half of discharge ring
    drawRing(cx, cy, rx, ry, ringU, flash, seed, true);

    // 5. Base impact starburst flare
    const flareR = 8 + flash * 7;
    discMax(cx, cy - 2, flareR + 3.2, 2);
    discMax(cx, cy - 2, flareR + 0.8, 4);
    discMax(cx, cy - 2, flareR * 0.72, 5);
    discMax(cx, cy - 2, flareR * 0.46, 7);
    starFlare(cx, cy - 2, Math.round(10 + flash * 9));

    // Top strike glint
    starFlare(cx, 18, Math.round(5 + flash * 5));

    // 6. Sharp flying golden-white & cyan sparks
    for (let i = 0; i < 16; i++) {
      const life = (u * 2 + i * 0.11) % 1;
      const a = -Math.PI * 0.96 + (i / 15) * Math.PI * 0.92;
      const dist = 16 + life * 40;
      const sx = cx + Math.cos(a) * dist * 1.12;
      const sy = cy - 2 + Math.sin(a) * dist * 0.65 + life * life * 9;
      if (sx < 10 || sx >= S - 10 || sy < 10 || sy >= S - 10) continue;
      const col = life < 0.28 ? 7 : life < 0.60 ? 8 : life < 0.82 ? 9 : 4;
      sharpSeg(sx - Math.cos(a) * 3.8, sy - Math.sin(a) * 2.6, sx, sy, 1.0, 0.4, col, false);
    }

    // 7. Selective 1px deep indigo/cobalt outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        const m = Math.max(grid[idx - 1], grid[idx + 1], grid[idx - S], grid[idx + S]);
        if (m === 0) continue;
        out[idx] = m >= 6 ? 12 : m >= 3 ? 11 : 10;
      }
    }

    for (let i = 0; i < S * S; i++) {
      data[i] = PAL[out[i]];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return thunderstrike_hi;
},
function(){
const icepillar_hi = (() => {
  // 氷柱の出現　12fps・48コマ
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
    hex("#132148"), // 1 outline deep glacial navy
    hex("#1f3a6d"), // 2 outline shadow blue
    hex("#315b99"), // 3 outline sunlit blue
    hex("#1f457e"), // 4 deep shadow facet
    hex("#2d63a9"), // 5 shadow mid facet
    hex("#3f82cc"), // 6 cool glacier blue
    hex("#5eaee6"), // 7 clear cyan mid
    hex("#8fd3f6"), // 8 sunlit sky ice
    hex("#c4ecff"), // 9 frost pale blue
    hex("#e6f9ff"), // 10 icy edge glint
    hex("#ffffff"), // 11 pure white ridge & crystal spark
  ]);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    grid[iy * S + ix] = c;
  }

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  function drawFacetedCrystal(bx, by, h, halfW, lean, glintPos) {
    if (h < 12) return;
    const tx = bx + lean * h;
    const ty = by - h;
    const shoulderY = by - h * 0.63;
    const botY = by + 7;

    function halfWidthAt(y) {
      if (y < ty || y > botY) return -1;
      if (y <= shoulderY) {
        const u = (y - ty) / Math.max(1, shoulderY - ty);
        return halfW * u;
      }
      if (y <= by) {
        const u = (y - shoulderY) / Math.max(1, by - shoulderY);
        return halfW * (1 - 0.14 * u);
      }
      const u = (y - by) / Math.max(1, botY - by);
      return halfW * 0.86 * (1 - u * 0.86);
    }

    const minY = Math.max(4, Math.floor(ty));
    const maxY = Math.min(S - 5, Math.ceil(botY));

    for (let y = minY; y <= maxY; y++) {
      const hw = halfWidthAt(y);
      if (hw <= 0.1) continue;
      const fracH = (by - y) / Math.max(1, h);
      const cx = bx + lean * Math.max(0, by - y);
      const xL = Math.max(4, Math.round(cx - hw));
      const xR = Math.min(S - 5, Math.round(cx + hw));
      const ridgeX = cx - hw * 0.17;
      const rightRidgeX = cx + hw * 0.34;
      const farLeftRidge = cx - hw * 0.62;
      const browY = y - shoulderY;

      for (let x = xL; x <= xR; x++) {
        if (x === xL || x === xR) {
          setPx(x, y, x === xL ? 3 : 1);
          continue;
        }
        const thr = BAYER[((y & 3) << 2) | (x & 3)] / 16;
        const micro = hash2(x, y);
        let c = 7;

        // Sharp upper pyramid shoulder bevel modulation
        const inCrown = y <= shoulderY;
        const crownShade = inCrown ? 0.14 * (1 - (y - ty) / Math.max(1, shoulderY - ty)) : 0;

        if (x < ridgeX) {
          // Sunlit left facet cluster (bright icy cyan & frosty sheen)
          const subFac = x < farLeftRidge ? 0.08 : 0;
          const v = 0.56 + fracH * 0.24 + crownShade + subFac + (thr - 0.5) * 0.1;
          c = v > 0.86 ? 10 : v > 0.72 ? 9 : v > 0.56 ? 8 : 7;
          if (x === xL + 1) c = 10;
          if (Math.abs(x - farLeftRidge) < 0.75 && !inCrown) c = 10;
        } else if (x < rightRidgeX) {
          // Main translucent center crystal face with subtle internal depth
          const v = 0.36 + fracH * 0.34 + crownShade + (thr - 0.5) * 0.11;
          c = v > 0.74 ? 9 : v > 0.58 ? 8 : v > 0.42 ? 7 : 6;
          // Crisp razor-white main center ridge
          if (Math.abs(x - ridgeX) < 1.35) c = fracH > 0.28 ? 11 : 10;
          else if (Math.abs(x - ridgeX) < 2.2 && thr > 0.4) c = 10;
        } else {
          // Shaded deep glacial right facet
          const v = 0.16 + fracH * 0.26 + crownShade + (thr - 0.5) * 0.09;
          c = v > 0.44 ? 6 : v > 0.28 ? 5 : 4;
          if (Math.abs(x - rightRidgeX) < 1.1) c = fracH > 0.45 ? 9 : 8;
        }

        // Sharp shoulder horizontal crease catching cold refraction
        if (Math.abs(browY) < 1.2 && x < rightRidgeX) {
          c = Math.max(c, x < ridgeX ? 11 : 9);
        }

        // Internal crystalline fracture veins & sparkling frozen bubbles
        const dLine1 = (x - cx) * 0.62 + (y - shoulderY) * 0.78;
        const dLine2 = (x - cx) * -0.52 + (y - (shoulderY + h * 0.22)) * 0.85;
        if (Math.abs(dLine1 - 7.5) < 0.8 && x < rightRidgeX) c = Math.max(c, 10);
        if (Math.abs(dLine1 + 14.0) < 0.75 && x >= ridgeX) c = Math.min(c, 5);
        if (Math.abs(dLine2 - 4.0) < 0.65 && fracH > 0.25 && fracH < 0.72) c = Math.max(c, 9);
        if (micro > 0.985 && fracH > 0.2 && x < rightRidgeX) c = 11;

        // Frozen base condensation frost near root
        if (fracH < 0.14 && thr + fracH * 3.5 < 0.9) {
          c = x < ridgeX ? 9 : 6;
        }

        // Tip gleam
        if (fracH > 0.89 && x <= ridgeX + 2.5) c = 11;

        // Traveling icy ridge sparkle sheen
        const gDist = Math.abs(fracH - glintPos);
        if (gDist < 0.09 && Math.abs(x - ridgeX) < 5.0) {
          c = gDist < 0.032 ? 11 : 10;
        }
        setPx(x, y, c);
      }
    }
    setPx(Math.round(tx), Math.round(ty), 11);
  }

  function mistPuff(cx, cy, r) {
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const px = Math.round(cx + dx), py = Math.round(cy + dy);
        if (px < 4 || px >= S - 4 || py < 4 || py >= S - 4) continue;
        const thr = BAYER[((py & 3) << 2) | (px & 3)] / 16;
        const f = 1 - d / r;
        if (f < thr * 0.45) continue;
        const col = dy < -r * 0.15 && f > 0.45 ? 10 : f > 0.35 ? 9 : 8;
        setPx(px, py, col);
      }
    }
  }

  function sparkle(x, y, arm) {
    const ix = Math.round(x), iy = Math.round(y);
    setPx(ix, iy, 11);
    for (let k = 1; k <= arm; k++) {
      const c = k <= Math.ceil(arm * 0.5) ? 11 : 9;
      setPx(ix - k, iy, c); setPx(ix + k, iy, c);
      setPx(ix, iy - k, c); setPx(ix, iy + k, c);
    }
    if (arm >= 4) {
      setPx(ix - 1, iy - 1, 10); setPx(ix + 1, iy - 1, 10);
      setPx(ix - 1, iy + 1, 10); setPx(ix + 1, iy + 1, 10);
    }
  }

  function snowflake(x, y, r) {
    const ix = Math.round(x), iy = Math.round(y);
    setPx(ix, iy, 11);
    for (let k = 1; k <= r; k++) {
      const c = k <= r * 0.6 ? 11 : 10;
      setPx(ix - k, iy, c); setPx(ix + k, iy, c);
      setPx(ix, iy - k, c); setPx(ix, iy + k, c);
      const dk = Math.round(k * 0.72);
      if (dk >= 1 && k <= r - 1) {
        setPx(ix - dk, iy - dk, 9); setPx(ix + dk, iy - dk, 9);
        setPx(ix - dk, iy + dk, 9); setPx(ix + dk, iy + dk, 9);
      }
    }
    if (r >= 4) {
      const t = r - 1;
      setPx(ix - t, iy - 1, 9); setPx(ix - t, iy + 1, 9);
      setPx(ix + t, iy - 1, 9); setPx(ix + t, iy + 1, 9);
      setPx(ix - 1, iy - t, 9); setPx(ix + 1, iy - t, 9);
      setPx(ix - 1, iy + t, 9); setPx(ix + 1, iy + t, 9);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    let emerge;
    if (u < 0.22) {
      emerge = 1.0 - 0.03 * Math.sin((u / 0.22) * Math.PI);
    } else if (u < 0.62) {
      const p = (u - 0.22) / 0.40;
      emerge = 1.0 - 0.44 * (p * p * (3 - 2 * p));
    } else if (u < 0.80) {
      emerge = 0.56 + 0.04 * Math.sin(((u - 0.62) / 0.18) * Math.PI);
    } else {
      const p = (u - 0.80) / 0.20;
      emerge = 0.56 + 0.44 * (1 - Math.pow(1 - p, 3));
    }

    const baseY = 128;
    const glintC = ((u * 2.1) + 0.55) % 1.2 - 0.1;
    const glintL = ((u * 2.1) + 0.25) % 1.2 - 0.1;
    const glintR = ((u * 2.1) + 0.85) % 1.2 - 0.1;

    // 1. Subtle back cold mist puffs near base (no ground)
    const puffOff = (1 - emerge) * 14;
    const puffs = [
      [44, baseY - 5, 8.2], [116, baseY - 5, 7.6],
      [62, baseY + 3, 7.2], [98, baseY + 3, 7.0],
    ];
    for (let i = 0; i < puffs.length; i++) {
      const [px0, py0, r0] = puffs[i];
      mistPuff(
        px0 + Math.sin(u * TAU + i * 1.4) * 3.4,
        py0 - puffOff * 0.4,
        r0 + Math.sin(u * TAU * 2 + i) * 1.4
      );
    }

    // 2. Flanking left & right angled ice pillars
    drawFacetedCrystal(48, baseY, 82 * Math.min(1, emerge * 1.04), 19.0, -0.24, glintL);
    drawFacetedCrystal(112, baseY, 72 * Math.min(1, emerge * 0.96 + 0.04), 17.5, 0.26, glintR);

    // 3. Tall commanding center hexagonal ice pillar
    const hCenter = 110 * emerge;
    drawFacetedCrystal(80, baseY + 2, hCenter, 24.5, 0.02, glintC);

    // 4. Foreground crystalline splinters at the base
    drawFacetedCrystal(61, baseY + 6, 33 * emerge + 9, 9.8, -0.22, glintC);
    drawFacetedCrystal(99, baseY + 6, 28 * emerge + 9, 9.2, 0.24, glintR);

    // 5. Floating cold crystal motes & snowflakes
    const motes = [
      [29, 64, 0.0, 2], [129, 50, 0.2, 2],
      [36, 102, 0.45, 1], [124, 96, 0.65, 1],
      [61, 29, 0.15, 1], [103, 25, 0.52, 2],
      [24, 38, 0.78, 1], [135, 73, 0.34, 1],
    ];
    for (let i = 0; i < motes.length; i++) {
      const [mx, my, ph, kind] = motes[i];
      const mu = (u + ph) % 1;
      const dy = Math.sin(mu * TAU) * 8;
      const dx = Math.cos(mu * TAU + i) * 3.5;
      const sz = Math.sin(mu * TAU) > 0.2 ? 5 : 3;
      if (kind === 2) snowflake(mx + dx, my + dy, sz);
      else sparkle(mx + dx, my + dy, sz);
    }

    if (u < 0.28 || u > 0.84) {
      sparkle(75, baseY - hCenter * 0.72, u < 0.14 || u > 0.90 ? 6 : 4);
    }

    // 6. Crisp selective 1px glacial-navy outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        const m = Math.max(grid[idx - 1], grid[idx + 1], grid[idx - S], grid[idx + S]);
        if (m === 0) continue;
        out[idx] = y < 65 && x < 90 ? 3 : y > 118 ? 1 : 2;
      }
    }

    for (let i = 0; i < S * S; i++) {
      data[i] = PAL[out[i]];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return icepillar_hi;
},
function(){
const poisonmist_hi = (() => {
  // 毒霧　12fps・48コマ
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
    hex("#1c0d29"), // 1 outline plum-black
    hex("#163320"), // 2 outline deep moss
    hex("#2d1244"), // 3 purple shadow 0
    hex("#481e6b"), // 4 purple shadow 1
    hex("#6a2c9a"), // 5 rich poison purple
    hex("#8f3ec4"), // 6 vivid orchid
    hex("#b868e0"), // 7 bright lavender highlight
    hex("#1a422b"), // 8 green shadow 0
    hex("#297337"), // 9 venom green dark
    hex("#41a840"), // 10 venom green mid
    hex("#7be042"), // 11 acid lime bright
    hex("#baff68"), // 12 toxic glow lime
    hex("#ebffd4"), // 13 toxic bubble specular
  ]);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    grid[iy * S + ix] = c;
  }

  const baseLobes = [
    { x: -39, y: 16, r: 17.5, ph: 0.0, col: 0 },
    { x: -25, y: -14, r: 19.2, ph: 1.2, col: 1 },
    { x: -7, y: 23, r: 18.2, ph: 2.3, col: 0 },
    { x: 9, y: -21, r: 20.6, ph: 3.1, col: 1 },
    { x: 28, y: 9, r: 19.6, ph: 4.1, col: 0 },
    { x: 43, y: 18, r: 15.0, ph: 5.0, col: 1 },
    { x: 34, y: -11, r: 14.8, ph: 2.6, col: 0 },
    { x: -5, y: 2, r: 21.0, ph: 0.7, col: 0 },
  ];

  const bubbles = [
    { x: -28, y0: 9, y1: -40, r: 7.4, ph: 0.00 },
    { x: -2, y0: 16, y1: -46, r: 8.8, ph: 0.25 },
    { x: 21, y0: 12, y1: -41, r: 7.0, ph: 0.50 },
    { x: 37, y0: 7, y1: -30, r: 5.8, ph: 0.75 },
    { x: -39, y0: 14, y1: -24, r: 5.6, ph: 0.40 },
    { x: 9, y0: 23, y1: -26, r: 6.5, ph: 0.14 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const cx = 78, cy = 90;
    const lobes = new Array(baseLobes.length);
    for (let i = 0; i < baseLobes.length; i++) {
      const l = baseLobes[i];
      lobes[i] = {
        x: cx + l.x + Math.sin(phase + l.ph) * 4.5,
        y: cy + l.y + Math.cos(phase + l.ph * 1.2) * 4.1,
        r: l.r + Math.sin(phase * 2 + i) * 1.6,
        col: l.col,
      };
    }

    const drift = u * 36;
    for (let y = 38; y <= 138; y++) {
      const ny = (y - (cy - 42)) / 84;
      const w1 = Math.sin(y * 0.095 + phase) * 1.8;
      for (let x = 12; x <= 148; x++) {
        // Domain-warped organic vapor billow silhouette
        let minEdge = -999;
        let maxI = 0;
        for (let i = 0; i < lobes.length; i++) {
          const l = lobes[i];
          const dx = x - l.x, dy = y - l.y;
          const m = l.r - Math.sqrt(dx * dx + dy * dy);
          if (m > minEdge) { minEdge = m; maxI = i; }
        }
        const puffNoise = Math.sin((x - drift * 0.5) * 0.14 + w1) * 1.8 + Math.cos((y + x * 0.4) * 0.16 - phase) * 1.4;
        if (minEdge + puffNoise * 0.7 < 0) continue;

        const wx = x - drift;
        const swirl =
          Math.sin(wx * 0.095 + Math.sin(y * 0.088 + phase) * 1.85) +
          Math.cos((y * 1.15 + x * 0.35) * 0.09 - phase) * 0.72 +
          Math.sin((wx * 0.21 - y * 0.17) + phase * 2) * 0.38;
        const thr = BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
        const isGreen = (swirl + (lobes[maxI].col === 1 ? 0.38 : -0.22) + thr * 0.26) > 0.28;
        // Billow top-lit cloud body shading (no dark spheres!)
        const edgeRim = minEdge < 3.0 ? (3.0 - minEdge) / 3.0 : 0;
        const lit = 0.66 - ny * 0.52 - edgeRim * 0.32 + swirl * 0.16 + thr * 0.16;

        let c;
        if (isGreen) {
          c = lit > 0.78 ? 12 : lit > 0.52 ? 11 : lit > 0.30 ? 10 : lit > 0.10 ? 9 : 8;
        } else {
          const pLit = 0.64 - ny * 0.50 - edgeRim * 0.32 - swirl * 0.14 + thr * 0.16;
          c = pLit > 0.74 ? 7 : pLit > 0.52 ? 6 : pLit > 0.30 ? 5 : pLit > 0.12 ? 4 : 3;
        }
        setPx(x, y, c);
      }
    }

    // Trailing wispy puffs drifting right
    for (let k = 0; k < 3; k++) {
      const pu = (u + k * 0.33) % 1;
      const wx = cx + 47 + pu * 17;
      const wy = cy - 12 + k * 14 + Math.sin(pu * TAU) * 4.5;
      const wr = 7.4 * Math.sin(pu * Math.PI) + 1.2;
      if (wr < 2.2) continue;
      const ri = Math.ceil(wr);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > wr) continue;
          const thr = BAYER[(((Math.round(wy) + dy) & 3) << 2) | ((Math.round(wx) + dx) & 3)] / 16;
          if (d > wr * 0.72 && thr > 0.56) continue;
          const isG = k === 1;
          setPx(Math.round(wx + dx), Math.round(wy + dy), isG ? (dy < 0 ? 11 : 9) : (dy < 0 ? 6 : 4));
        }
      }
    }

    // Glossy rising toxic bubbles that pop into radial droplets
    for (let i = 0; i < bubbles.length; i++) {
      const b = bubbles[i];
      const bu = (u + b.ph) % 1;
      const bx = cx + b.x + Math.sin(bu * TAU + i) * 4.5 + bu * 7.0;
      const by = cy + b.y0 + (b.y1 - b.y0) * bu;
      if (bu < 0.80) {
        const br = b.r * (0.55 + 0.52 * (bu / 0.80));
        const ri = Math.ceil(br);
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            const d = Math.hypot(dx, dy);
            if (d > br) continue;
            const nu = dx / br, nv = dy / br;
            let c;
            if (d > br - 1.35) c = nu + nv > 0.25 ? 8 : 9;
            else if (Math.hypot(nu + 0.36, nv + 0.36) < 0.26) c = 13;
            else if (Math.hypot(nu + 0.18, nv + 0.48) < 0.12) c = 13;
            else if (nv > 0.42 && Math.abs(nu) < 0.5) c = 11;
            else if (nv < 0.1) c = 11;
            else c = 10;
            if (Math.hypot(nu - 0.35, nv - 0.38) < 0.16) c = 12;
            setPx(Math.round(bx + dx), Math.round(by + dy), c);
          }
        }
      } else {
        const pop = (bu - 0.80) / 0.20;
        const pr = b.r * (0.9 + pop * 1.18);
        for (let k = 0; k < 8; k++) {
          const ang = (k / 8) * TAU + i * 0.5;
          const px = Math.round(bx + Math.cos(ang) * pr);
          const py = Math.round(by + Math.sin(ang) * pr);
          setPx(px, py, pop < 0.45 ? 13 : 12);
          if (pop < 0.6) setPx(px + (Math.cos(ang) > 0 ? 1 : -1), py, 10);
        }
      }
    }

    // Selective 1px deep plum/moss outline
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
return poisonmist_hi;
},
function(){
const holylight_hi = (() => {
  // 聖光　12fps・48コマ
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
    hex("#804b18"), // 1 outline warm amber-bronze
    hex("#ad6b1e"), // 2 outline soft gold-ochre
    hex("#b57320"), // 3 deep ochre ray
    hex("#de9a2a"), // 4 antique gold
    hex("#f7be3d"), // 5 radiant gold
    hex("#ffd966"), // 6 sunny gold
    hex("#ffeba1"), // 7 luminous cream gold
    hex("#fff7d4"), // 8 soft ivory light
    hex("#ffffff"), // 9 pure white holy core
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

  function setPx(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    grid[iy * S + ix] = c;
  }

  // Crisp glowing angelic feather mote (subtle warm rim so it reads sharply over pure white!)
  function featherMote(x, y, dir) {
    const ix = Math.round(x), iy = Math.round(y);
    const pts = [
      [0, -4, 5], [dir, -4, 4],
      [0, -3, 9], [dir, -3, 6], [dir * 2, -3, 4],
      [0, -2, 9], [dir, -2, 7], [dir * 2, -2, 5],
      [-dir, -1, 5], [0, -1, 9], [dir, -1, 6],
      [-dir, 0, 4], [0, 0, 9], [dir, 0, 5],
      [-dir, 1, 5], [0, 1, 8],
      [-dir, 2, 4], [0, 2, 6],
      [-dir * 2, 3, 4], [-dir, 3, 5],
    ];
    for (let i = 0; i < pts.length; i++) {
      setPx(ix + pts[i][0], iy + pts[i][1], pts[i][2]);
    }
  }

  function crossStar(x, y, arm) {
    const ix = Math.round(x), iy = Math.round(y);
    setMax(ix, iy, 9);
    for (let k = 1; k <= arm; k++) {
      const c = k <= Math.ceil(arm * 0.45) ? 9 : k <= arm * 0.78 ? 8 : 6;
      setMax(ix - k, iy, c); setMax(ix + k, iy, c);
      setMax(ix, iy - k, c); setMax(ix, iy + k, c);
    }
    if (arm >= 4) {
      setMax(ix - 1, iy - 1, 8); setMax(ix + 1, iy - 1, 8);
      setMax(ix - 1, iy + 1, 8); setMax(ix + 1, iy + 1, 8);
    }
  }

  const feathers = [
    { x: -17, ph: 0.05, dir: 1 },
    { x: 16, ph: 0.28, dir: -1 },
    { x: -4, ph: 0.48, dir: 1 },
    { x: 22, ph: 0.68, dir: -1 },
    { x: -23, ph: 0.84, dir: 1 },
    { x: 8, ph: 0.16, dir: -1 },
    { x: -11, ph: 0.62, dir: 1 },
  ];

  const ribbons = [
    { side: -1, dist: 38, y0: 31, y1: 124, ph: 0.0, w: 4.5 },
    { side: 1, dist: 38, y0: 27, y1: 128, ph: 1.5, w: 4.5 },
    { side: -1, dist: 50, y0: 47, y1: 112, ph: 2.8, w: 2.8 },
    { side: 1, dist: 50, y0: 44, y1: 115, ph: 4.1, w: 2.8 },
  ];

  const stars = [
    [31, 40, 0.1], [127, 49, 0.4], [27, 96, 0.7],
    [132, 102, 0.9], [52, 24, 0.55], [108, 28, 0.22],
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const cx = 80, topY = 16, botY = 139;
    const breathe = Math.sin(phase) * 0.5 + 0.5;
    const sidePulse = Math.sin(phase * 2 + 0.7) * 0.5 + 0.5;

    // 1. Gracefully flared hourglass beam with soft feathered top & bottom rays
    for (let y = topY; y <= botY; y++) {
      const ny = (y - topY) / (botY - topY);
      const waist = 0.86 + 0.34 * Math.pow(ny, 1.8) + 0.26 * Math.pow(1 - ny, 2.2);
      const halfW = (23.0 + breathe * 2.4) * waist;
      const hw = Math.round(halfW);
      const endFade = Math.min(ny / 0.12, (1 - ny) / 0.10, 1);

      for (let x = cx - hw; x <= cx + hw; x++) {
        const dx = Math.abs(x - cx);
        const rn = dx / Math.max(1, hw);
        const thr = BAYER[((y & 3) << 2) | (x & 3)] / 16;
        // Soft tapered god-ray dissolve at top & bottom ends
        const rayMask = Math.sin((x - cx) * 0.45) * 0.5 + 0.5;
        if (endFade < 1 && rn > 0.35 + endFade * 0.65 && thr > endFade * (0.65 + rayMask * 0.35)) continue;
        const ray = Math.sin((x - cx) * 0.34 + Math.sin(phase) * 0.7) * 0.5 + 0.5;
        const val = 1.05 - rn * 0.90 + ray * 0.18 + breathe * 0.08 + (thr - 0.5) * 0.10;
        let c;
        if (val > 0.82) c = 9;
        else if (val > 0.66) c = 8;
        else if (val > 0.48) c = 7;
        else if (val > 0.32) c = 6;
        else if (val > 0.18) c = 5;
        else c = 4;
        setMax(x, y, c);
      }
    }

    // 2. Flanking gently blinking outer light bands (max-priority core!)
    for (let r = 0; r < ribbons.length; r++) {
      const cfg = ribbons[r];
      const glow = 0.5 + 0.5 * Math.sin(phase * 2 + cfg.ph);
      const shrink = (1 - glow) * 10;
      const ys = cfg.y0 + shrink, ye = cfg.y1 - shrink;
      const rx = cx + cfg.side * (cfg.dist + (r >= 2 ? glow * 3.0 : 0));
      for (let y = Math.round(ys); y <= Math.round(ye); y++) {
        const ny = (y - ys) / Math.max(1, ye - ys);
        const w = Math.sin(ny * Math.PI) * cfg.w;
        const hw = Math.max(0, Math.round(w));
        for (let dx = -hw; dx <= hw; dx++) {
          const px = Math.round(rx + dx);
          const rn = Math.abs(dx) / Math.max(0.6, w);
          const c = rn < 0.32 && glow > 0.42 ? 9 : rn < 0.58 ? 8 : rn < 0.82 ? 6 : 5;
          setMax(px, y, c);
        }
      }
    }

    // 3. Soft shimmering golden base halo ellipse (clean layered pass!)
    const baseRx = 41 + sidePulse * 6;
    const baseRy = 8.4;
    for (let i = 0; i < 160; i++) {
      const a = (i / 160) * TAU;
      const sn = Math.sin(a);
      if (sn < -0.22 && (i & 1) === 1) continue;
      const ex = cx + Math.cos(a) * baseRx;
      const ey = 132 + sn * baseRy;
      setMax(Math.round(ex), Math.round(ey + 1), 4);
      setMax(Math.round(ex), Math.round(ey), sn > 0.2 ? 7 : 6);
      setMax(Math.round(ex), Math.round(ey - 1), sn > 0.25 ? 9 : 7);
    }

    // 4. Crisp floating feather motes rising inside beam
    for (let i = 0; i < feathers.length; i++) {
      const f = feathers[i];
      const fu = (u + f.ph) % 1;
      const fx = cx + f.x + Math.sin(fu * TAU * 1.5 + i) * 5.8;
      const fy = botY - 19 - fu * (botY - topY - 38);
      featherMote(fx, fy, f.dir);
    }

    // 5. Twinkling cross stars framing beam
    for (let i = 0; i < stars.length; i++) {
      const [sx, sy, ph] = stars[i];
      const sGlow = Math.sin((u + ph) * TAU) * 0.5 + 0.5;
      crossStar(sx, sy + Math.sin(phase + i) * 4.5, sGlow > 0.52 ? 5 : 3);
    }

    // 6. Selective light warm amber-bronze 1px outline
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
return holylight_hi;
},
function(){
const darkvortex_hi = (() => {
  // 闇の渦　12fps・48コマ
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
    hex("#120822"), // 1 outline outer dark indigo
    hex("#250e3d"), // 2 outline inner violet
    hex("#07020e"), // 3 abyssal black void core
    hex("#19092c"), // 4 deep void shadow
    hex("#2d114f"), // 5 dark shadow purple
    hex("#491b7c"), // 6 royal shadow violet
    hex("#6e29b0"), // 7 vivid dark purple
    hex("#9c42d9"), // 8 rich amethyst
    hex("#c76cf0"), // 9 eerie magenta-violet rim
    hex("#e9b2ff"), // 10 pale lavender glint
    hex("#fff0ff"), // 11 razor white-lavender spark
  ]);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    grid[iy * S + ix] = c;
  }

  // Precompute polar lookup table inside bounding disc for fast smooth spiral rendering!
  const cx = 80, cy = 80;
  const maxDisc = 66;
  const lutLen = (maxDisc * 2 + 1) * (maxDisc * 2 + 1);
  const lutR = new Float32Array(lutLen);
  const lutA = new Float32Array(lutLen);
  const span = maxDisc * 2 + 1;
  for (let dy = -maxDisc; dy <= maxDisc; dy++) {
    for (let dx = -maxDisc; dx <= maxDisc; dx++) {
      const idx = (dy + maxDisc) * span + (dx + maxDisc);
      lutR[idx] = Math.sqrt(dx * dx + dy * dy);
      lutA[idx] = Math.atan2(dy, dx);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const pulse = Math.sin(phase * 2) * 0.5 + 0.5;
    const coreR = 17.5 + pulse * 4.2;
    const maxR = 62.5;

    // 1. Multi-layered 4-arm swirling vortex via fast polar LUT
    for (let dy = -maxDisc; dy <= maxDisc; dy++) {
      const y = cy + dy;
      const row = (dy + maxDisc) * span;
      for (let dx = -maxDisc; dx <= maxDisc; dx++) {
        const idx = row + (dx + maxDisc);
        const r = lutR[idx];
        if (r > maxR) continue;
        const x = cx + dx;
        const a = lutA[idx];
        const rn = r / maxR;
        const thr = BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5;

        // Inner abyssal void core + pulsing magenta horizon rim
        const wob = Math.sin(a * 4 + phase * 1.5) * 1.5 + Math.cos(a * 7 - phase * 2) * 0.6;
        if (r < coreR + 6.4 + wob) {
          if (r < coreR - 1.2 + wob * 0.6) setPx(x, y, 3);
          else if (r < coreR + 1.2 + wob * 0.6) setPx(x, y, thr > 0 ? 5 : 4);
          else if (r < coreR + 3.4 + wob * 0.5) {
            const glint = Math.sin(a * 2 + phase * 1.5);
            setPx(x, y, glint > 0.35 ? 11 : glint > -0.1 ? 10 : 9);
          } else {
            setPx(x, y, thr > 0.1 ? 8 : 7);
          }
          continue;
        }

        // Logarithmic 4-arm spiral density field
        const spiralPhase = a + phase + rn * 3.7;
        const armWave = Math.cos(spiralPhase * 4);
        const subWave = Math.sin((a + phase + rn * 6.2) * 4 + 0.8);
        const envelope = Math.sin(Math.pow(1 - rn, 0.72) * Math.PI);
        const field = armWave * 0.72 + subWave * 0.28;
        const cut = 0.08 + rn * 0.52 - envelope * 0.44;
        if (field < cut) continue;

        const intensity = (field - cut) * 1.1 + (1 - rn) * 0.42 + thr * 0.16;
        // Sharp bright leading inner ridge along each spiral arm
        const ridge = Math.sin(spiralPhase * 4);
        let c;
        if (ridge > 0.25 && ridge < 0.72 && intensity > 0.42 && rn < 0.72) {
          c = intensity > 0.85 && pulse > 0.35 ? 11 : 10;
        } else if (intensity > 0.88) c = 9;
        else if (intensity > 0.66) c = 8;
        else if (intensity > 0.44) c = 7;
        else if (intensity > 0.24) c = 6;
        else c = 5;
        setPx(x, y, c);
      }
    }

    // 2. Crisp sweeping shadow streaks spiraling inward
    for (let k = 0; k < 10; k++) {
      const ku = (u * 1.5 + k * 0.1) % 1;
      const ang0 = (k / 10) * TAU - phase + ku * 1.9;
      const r0 = 65 - ku * 37;
      for (let seg = 0; seg < 18; seg++) {
        const f = seg / 18;
        const r = r0 - f * 10.5;
        if (r < coreR + 3.5) continue;
        const a = ang0 + f * 0.4;
        const px = Math.round(cx + Math.cos(a) * r);
        const py = Math.round(cy + Math.sin(a) * r);
        const col = seg < 4 ? 10 : seg < 9 ? 9 : seg < 13 ? 7 : 5;
        setPx(px, py, col);
        if (seg < 8) {
          setPx(px + 1, py, seg < 3 ? 9 : 6);
          setPx(px, py + 1, 5);
        }
      }
    }

    // 3. Sucked-in lavender motes
    for (let i = 0; i < 10; i++) {
      const pu = (u * 2 + i * 0.1) % 1;
      const r = 64 - pu * 42;
      const a = i * 0.63 - phase * 1.5 + pu * 2.2;
      const px = Math.round(cx + Math.cos(a) * r);
      const py = Math.round(cy + Math.sin(a) * r);
      setPx(px, py, pu > 0.62 ? 11 : 10);
      setPx(px + 1, py, 8);
      setPx(px, py + 1, 6);
    }

    // 4. Selective 1px deep indigo-violet outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        const m = Math.max(grid[idx - 1], grid[idx + 1], grid[idx - S], grid[idx + S]);
        if (m === 0) continue;
        out[idx] = m >= 9 ? 2 : 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      data[i] = PAL[out[i]];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return darkvortex_hi;
},
function(){
const magiccircle_hi = (() => {
  // 魔法陣　12fps・48コマ
  const S = 164;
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
    hex("#101b42"), // 1 outline deep navy
    hex("#362008"), // 2 outline deep bronze
    hex("#1b357c"), // 3 dark cobalt
    hex("#2759ba"), // 4 deep royal blue
    hex("#3e8be8"), // 5 arcane blue
    hex("#75cbff"), // 6 bright azure
    hex("#cbf0ff"), // 7 ice glow
    hex("#6b4010"), // 8 deep antique bronze
    hex("#a86a18"), // 9 shadow gold
    hex("#db9a26"), // 10 radiant gold
    hex("#ffd052"), // 11 bright gold
    hex("#ffeb99"), // 12 pale gold gleam
    hex("#ffffff"), // 13 pure white flash
  ]);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const cx = 82, cy = 82, tiltY = 0.64;

  function proj(r, ang) {
    return [cx + Math.cos(ang) * r, cy + Math.sin(ang) * r * tiltY];
  }

  function setPx(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    grid[iy * S + ix] = c;
  }

  function disc(x, y, r, c) {
    const ri = Math.ceil(r);
    const r2 = r * r;
    const x0 = Math.max(4, Math.floor(x - ri));
    const x1 = Math.min(S - 5, Math.ceil(x + ri));
    const y0 = Math.max(4, Math.floor(y - ri));
    const y1 = Math.min(S - 5, Math.ceil(y + ri));
    for (let py = y0; py <= y1; py++) {
      const dy = py - y;
      for (let px = x0; px <= x1; px++) {
        const dx = px - x;
        if (dx * dx + dy * dy <= r2) grid[py * S + px] = c;
      }
    }
  }

  function line(x0, y0, x1, y1, r, cOuter, cMid, cCore) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.max(1, Math.hypot(dx, dy));
    const steps = Math.ceil(len * 1.4);
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const px = x0 + dx * f, py = y0 + dy * f;
      disc(px, py, r, cOuter);
    }
    if (cMid) {
      for (let i = 0; i <= steps; i++) {
        const f = i / steps;
        disc(x0 + dx * f, y0 + dy * f, Math.max(0.6, r * 0.64), cMid);
      }
    }
    if (cCore) {
      for (let i = 0; i <= steps; i++) {
        const f = i / steps;
        setPx(Math.round(x0 + dx * f), Math.round(y0 + dy * f), cCore);
      }
    }
  }

  function ringBevel(r, w, cDark, cMid, cHi) {
    const steps = Math.ceil(r * 4.8);
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * TAU;
      const [px, py] = proj(r, a);
      disc(px, py, w, cDark);
    }
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * TAU;
      const [px, py] = proj(r, a);
      disc(px, py - 0.5, Math.max(0.6, w * 0.66), Math.sin(a) > 0.1 ? cHi : cMid);
    }
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * TAU;
      const [px, py] = proj(r, a);
      if (Math.sin(a - 0.6) > -0.2) setPx(Math.round(px), Math.round(py - 1), cHi === 11 ? 12 : 7);
    }
  }

  function starFlare(x, y, arm) {
    const ix = Math.round(x), iy = Math.round(y);
    setPx(ix, iy, 13);
    for (let k = 1; k <= arm; k++) {
      const c = k <= Math.ceil(arm * 0.45) ? 13 : k <= arm * 0.72 ? 7 : 6;
      setPx(ix - k, iy, c); setPx(ix + k, iy, c);
      setPx(ix, iy - k, c); setPx(ix, iy + k, c);
    }
    const d = Math.floor(arm * 0.48);
    for (let k = 1; k <= d; k++) {
      const c = k <= 2 ? 12 : 11;
      setPx(ix - k, iy - k, c); setPx(ix + k, iy - k, c);
      setPx(ix - k, iy + k, c); setPx(ix + k, iy + k, c);
    }
  }

  // Soft translucent-look floor glow ellipse using Bayer dither
  const glowR = 64;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const rotOuter = phase;
    const rotInner = -phase;

    // 1. Subtle arcane floor radiance ring via Bayer dither
    for (let y = 32; y <= 132; y++) {
      const dy = (y - cy) / tiltY;
      for (let x = 14; x <= 150; x++) {
        const dx = x - cx;
        const r = Math.sqrt(dx * dx + dy * dy);
        if (r > glowR + 2 || r < 49) continue;
        const f = 1 - Math.abs(r - 58) / 8.5;
        if (f <= 0) continue;
        const thr = BAYER[((y & 3) << 2) | (x & 3)] / 16;
        if (f * 0.65 > thr) grid[y * S + x] = f > 0.55 ? 4 : 3;
      }
    }

    // 2. Outer ornate bevelled double rings (gold outer + royal azure inner band)
    ringBevel(67.5, 3.4, 8, 10, 11);
    ringBevel(55.0, 3.6, 3, 5, 6);
    ringBevel(48.0, 2.3, 3, 5, 7);

    // 3. Geometric tick bars & diamond filigree between outer and inner rings (NO text!)
    for (let i = 0; i < 12; i++) {
      const a = rotOuter + (i / 12) * TAU;
      const [x0, y0] = proj(56.5, a);
      const [x1, y1] = proj(65.5, a);
      const isGold = (i & 1) === 0;
      line(x0, y0, x1, y1, 1.5, isGold ? 8 : 3, isGold ? 11 : 6, isGold ? 12 : 7);

      const [xm, ym] = proj(61.2, a + TAU / 24);
      disc(xm, ym, isGold ? 2.7 : 2.1, isGold ? 8 : 3);
      disc(xm, ym, isGold ? 1.8 : 1.3, isGold ? 11 : 6);
      if (isGold) setPx(Math.round(xm), Math.round(ym), 13);

      // Tiny sub-ticks flanking each spoke
      const [sx0, sy0] = proj(57.5, a + 0.13);
      const [sx1, sy1] = proj(64.0, a + 0.13);
      line(sx0, sy0, sx1, sy1, 0.75, 4, 6, 0);
    }

    // 4. Inner golden & cyan rings framing hexagram
    ringBevel(46.2, 1.3, 8, 10, 12);

    // 5. Counter-rotating hexagram (two interwoven equilateral triangles)
    const verts = [];
    for (let i = 0; i < 6; i++) {
      const a = rotInner + (i / 6) * TAU - Math.PI / 2;
      verts.push(proj(46.0, a));
    }
    const drawTri = (offset, cOut, cMid, cCore) => {
      for (let i = 0; i < 3; i++) {
        const pA = verts[(offset + i * 2) % 6];
        const pB = verts[(offset + ((i + 1) % 3) * 2) % 6];
        line(pA[0], pA[1], pB[0], pB[1], 3.1, cOut, cMid, cCore);
      }
    };
    drawTri(0, 8, 10, 12);
    drawTri(1, 3, 5, 7);

    // 6. Central pulsing geometric nexus circle
    ringBevel(15.5, 2.5, 3, 5, 7);
    ringBevel(12.0, 1.1, 8, 11, 12);
    const cp = 4.8 + Math.sin(phase * 2) * 1.3;
    disc(cx, cy, cp + 2.2, 4);
    disc(cx, cy, cp, 6);
    disc(cx, cy, cp * 0.56, 13);

    // 7. Six hexagram vertex lights twinkling sequentially
    for (let i = 0; i < 6; i++) {
      const [vx, vy] = verts[i];
      const wave = Math.sin(phase * 2 - (i / 6) * TAU) * 0.5 + 0.5;
      disc(vx, vy, 4.9, i % 2 === 0 ? 8 : 3);
      disc(vx, vy, 3.2, wave > 0.52 ? 11 : 6);
      if (wave > 0.65) {
        starFlare(vx, vy, wave > 0.86 ? 8 : 5);
      } else {
        disc(vx, vy, 1.6, 7);
      }
    }

    // 8. Selective 1px deep navy/bronze outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        const m = Math.max(grid[idx - 1], grid[idx + 1], grid[idx - S], grid[idx + S]);
        if (m === 0) continue;
        out[idx] = m >= 8 && m <= 12 ? 2 : 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      data[i] = PAL[out[i]];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return magiccircle_hi;
},
function(){
const multislash_hi = (() => {
  // 連続斬撃　12fps・36コマ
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
    hex("#162348"), // 1 outline deep steel navy
    hex("#264078"), // 2 outline bright steel
    hex("#2a4a8a"), // 3 dark steel trail edge
    hex("#437ed1"), // 4 cool azure trail
    hex("#6cb8f5"), // 5 sky cyan smear
    hex("#a8e4ff"), // 6 bright ice cyan
    hex("#d2ebfa"), // 7 gleaming silver
    hex("#edf8ff"), // 8 crisp white-silver
    hex("#ffffff"), // 9 blinding razor blade core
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

  function starFlare(cx, cy, arm) {
    for (let k = -arm; k <= arm; k++) {
      const ak = Math.abs(k);
      const col = ak <= arm * 0.44 ? 9 : ak <= arm * 0.74 ? 6 : 5;
      setMax(cx + k, cy, col);
      setMax(cx, cy + k, col);
    }
    const d = Math.floor(arm * 0.46);
    for (let k = -d; k <= d; k++) {
      setMax(cx + k, cy + k, Math.abs(k) <= 2 ? 9 : 6);
      setMax(cx + k, cy - k, Math.abs(k) <= 2 ? 9 : 6);
    }
  }

  const slashes = [
    { x0: 27, y0: 123, x1: 133, y1: 33, bow: -21, w: 9.2, ph: 0.00 },
    { x0: 33, y0: 31, x1: 130, y1: 125, bow: 19, w: 8.8, ph: 0.33 },
    { x0: 127, y0: 61, x1: 30, y1: 97, bow: -23, w: 8.2, ph: 0.67 },
  ];

  function drawArc(sl, pulse) {
    const head = 0.75 + pulse * 0.25;
    const tail = (1 - pulse) * 0.16;
    const steps = 160;
    const mx = (sl.x0 + sl.x1) * 0.5;
    const my = (sl.y0 + sl.y1) * 0.5;
    const dx = sl.x1 - sl.x0, dy = sl.y1 - sl.y0;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;

    // Smooth layered max-priority ribbon passes (zero speckle, razor sleek!)
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      if (s < tail || s > head) continue;
      const loc = (s - tail) / Math.max(0.1, head - tail);
      const t = s * 2 - 1;
      const arch = (1 - t * t) * sl.bow;
      const bx = mx + dx * 0.5 * t + nx * arch;
      const by = my + dy * 0.5 * t + ny * arch;
      const env = Math.sin(Math.pow(loc, 0.74) * Math.PI);
      const w = sl.w * env * (0.62 + 0.48 * pulse);
      if (w < 0.7) continue;

      discMax(bx, by, w, 3);
      if (w > 1.8) discMax(bx + nx * 0.3, by + ny * 0.3, w * 0.80, pulse > 0.4 ? 5 : 4);
      if (w > 1.4) discMax(bx + nx * 0.8, by + ny * 0.8, w * 0.58, pulse > 0.52 ? 7 : 6);
      if (w > 1.0) discMax(bx + nx * 1.4, by + ny * 1.4, Math.max(0.6, w * 0.36), pulse > 0.48 ? 9 : 8);
    }

    if (pulse > 0.50) {
      const t = head * 2 - 1;
      const arch = (1 - t * t) * sl.bow;
      const tx = Math.round(mx + dx * 0.5 * t + nx * arch);
      const ty = Math.round(my + dy * 0.5 * t + ny * arch);
      discMax(tx, ty, 3.8 + pulse * 2.2, 6);
      discMax(tx, ty, 2.2 + pulse * 1.4, 9);
      starFlare(tx, ty, Math.round(8 + pulse * 5));
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    for (let i = 0; i < slashes.length; i++) {
      const dist = ((u - slashes[i].ph) % 1 + 1) % 1;
      const pulse = Math.pow(Math.max(0, Math.cos(dist * Math.PI)), 2.2) * 0.85 + 0.15;
      drawArc(slashes[i], pulse);
    }

    // Central crossing impact flash
    const cross = Math.pow(Math.abs(Math.sin(u * Math.PI * 3)), 2.4);
    discMax(80, 80, 6.2 + cross * 4.5, 5);
    discMax(80, 80, 4.2 + cross * 3.0, 7);
    discMax(80, 80, 2.6 + cross * 2.0, 9);
    starFlare(80, 80, Math.round(8 + cross * 9));

    // Flying metallic glint sparks
    for (let i = 0; i < 10; i++) {
      const su = (u * 2 + i * 0.1) % 1;
      const a = (i / 10) * TAU + 0.35;
      const r = 24 + su * 36;
      const sx = 80 + Math.cos(a) * r;
      const sy = 80 + Math.sin(a) * r;
      const col = su < 0.42 ? 9 : su < 0.72 ? 6 : 5;
      for (let k = 0; k < 4; k++) {
        setMax(Math.round(sx - Math.cos(a) * k * 1.5), Math.round(sy - Math.sin(a) * k * 1.5), k === 0 ? col : 5);
      }
    }

    // Selective 1px deep steel-navy outline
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
return multislash_hi;
},
function(){
const blastwave_hi = (() => {
  // 爆発衝撃　12fps・36コマ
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
    hex("#2d0b10"), // 1 outline soot-crimson
    hex("#521216"), // 2 dark soot red
    hex("#871818"), // 3 deep crimson
    hex("#bf2818"), // 4 fiery red
    hex("#e85016"), // 5 scarlet-orange
    hex("#fc841e"), // 6 blazing orange
    hex("#ffb82e"), // 7 vivid amber
    hex("#ffdf5a"), // 8 lemon gold heat
    hex("#fff3a6"), // 9 hot pale yellow
    hex("#ffffff"), // 10 incandescent white core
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

  const cx = 80, cy = 80;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const p = (u + 0.34) % 1;
    grid.fill(0);

    let ringR, ringThick, coreR, gather = 0;
    if (p < 0.72) {
      const k = p / 0.72;
      const ease = 1 - Math.pow(1 - k, 2.2);
      ringR = 18.5 + ease * 31.5;
      ringThick = 10.6 * (1 - k * 0.54);
      coreR = 24.5 * (1 - k * 0.40);
    } else {
      const k = (p - 0.72) / 0.28;
      gather = k;
      ringR = 50.0 - k * 26.5;
      ringThick = 4.6 * (1 - k * 0.32);
      coreR = 14.5 + k * 10.0;
    }

    // 1. Sharp spiked fiery shock ring (layered max-priority for crisp blazing heat!)
    const steps = 260;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * TAU;
      const tooth = Math.pow(Math.abs(Math.sin(a * 6 + 0.4)), 2.2) * (p < 0.72 ? 8.6 : 4.6);
      const subTooth = Math.pow(Math.max(0, Math.sin(a * 12 - t * 0.35)), 3) * 3.8;
      if (p > 0.56 && p < 0.84) {
        const arc = Math.sin(a * 8 + t * 0.45);
        if (arc < -0.25) continue;
        const taper = Math.max(0.25, Math.min(1, (arc + 0.25) * 1.4));
        const r = ringR + tooth * 0.7;
        const th = ringThick * taper;
        discMax(cx + Math.cos(a) * r, cy + Math.sin(a) * r, th, 3);
        discMax(cx + Math.cos(a) * r, cy + Math.sin(a) * r, Math.max(1.0, th * 0.76), 5);
        discMax(cx + Math.cos(a) * (r - th * 0.2), cy + Math.sin(a) * (r - th * 0.2), Math.max(0.8, th * 0.46), 7);
        if (taper > 0.65) setMax(Math.round(cx + Math.cos(a) * (r - th * 0.3)), Math.round(cy + Math.sin(a) * (r - th * 0.3)), 9);
        continue;
      }
      const r = ringR + tooth + subTooth;
      const th = ringThick * (0.85 + (tooth > 4 ? 0.24 : 0));
      discMax(cx + Math.cos(a) * r, cy + Math.sin(a) * r, th, 3);
      discMax(cx + Math.cos(a) * (r - th * 0.08), cy + Math.sin(a) * (r - th * 0.08), th * 0.78, 4);
      discMax(cx + Math.cos(a) * (r - th * 0.16), cy + Math.sin(a) * (r - th * 0.16), th * 0.60, 6);
      discMax(cx + Math.cos(a) * (r - th * 0.26), cy + Math.sin(a) * (r - th * 0.26), th * 0.40, p < 0.5 ? 8 : 7);
      if (tooth > 4.5) {
        discMax(cx + Math.cos(a) * (r - th * 0.32), cy + Math.sin(a) * (r - th * 0.32), th * 0.22, 9);
      }
    }

    // 2. Incandescent sharp radial starburst core
    const maxCr = coreR + 12.5;
    const x0 = Math.max(5, Math.floor(cx - maxCr));
    const x1 = Math.min(S - 6, Math.ceil(cx + maxCr));
    const y0 = Math.max(5, Math.floor(cy - maxCr));
    const y1 = Math.min(S - 6, Math.ceil(cy + maxCr));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d > maxCr) continue;
        const a = Math.atan2(dy, dx);
        const rays = Math.pow(Math.abs(Math.cos(a * 4)), 4.2);
        const lim = coreR + rays * (gather > 0 ? 7.2 : 12.0);
        if (d > lim) continue;
        const f = d / Math.max(1, lim);
        const thr = BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
        const v = 1 - f + thr * 0.08;
        const c = v > 0.68 ? 10 : v > 0.50 ? 9 : v > 0.34 ? 8 : v > 0.20 ? 7 : v > 0.10 ? 6 : 5;
        const idx = y * S + x;
        if (grid[idx] === 0 || c > grid[idx]) grid[idx] = c;
      }
    }

    // 3. Flying elongated ember sparks & soot specks
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * TAU + 0.18;
      const dist = p < 0.75
        ? 22 + (p / 0.75) * 38 + (i % 3) * 2.5
        : 60 - ((p - 0.75) / 0.25) * 35;
      const rSafe = Math.min(62, Math.max(16, dist));
      const sx = cx + Math.cos(a) * rSafe;
      const sy = cy + Math.sin(a) * rSafe;
      const col = p < 0.42 ? 10 : p < 0.68 ? 8 : 6;
      const tail = i % 2 === 0 && p < 0.68 ? 5 : 2;
      for (let k = 0; k < tail; k++) {
        setMax(Math.round(sx - Math.cos(a) * k * 1.4), Math.round(sy - Math.sin(a) * k * 1.4), k === 0 ? col : 5);
      }
    }

    // 4. Selective 1px deep soot-crimson outline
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
return blastwave_hi;
},
function(){
const healaura_hi = (() => {
  // 回復オーラ　12fps・48コマ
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
    hex("#123622"), // 1 outline deep forest
    hex("#1e5932"), // 2 outline shadow emerald
    hex("#1b5c37"), // 3 dark emerald (back ribbon)
    hex("#298a47"), // 4 deep lush green
    hex("#42be52"), // 5 vibrant healing green
    hex("#7de04c"), // 6 bright yellow-green
    hex("#b8f56a"), // 7 luminous chartreuse
    hex("#e3ffb8"), // 8 soft pale glow
    hex("#ffffff"), // 9 pure white sparkle core
  ]);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    grid[iy * S + ix] = c;
  }

  function discGlow(cx, cy, r, cLow, cMid, cTop) {
    const ri = Math.ceil(r);
    const x0 = Math.max(5, Math.floor(cx - ri));
    const x1 = Math.min(S - 6, Math.ceil(cx + ri));
    const y0 = Math.max(5, Math.floor(cy - ri));
    const y1 = Math.min(S - 6, Math.ceil(cy + ri));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d > r) continue;
        const f = 1 - d / Math.max(0.5, r);
        const thr = BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5;
        const v = f + (dy < 0 ? 0.14 : -0.06) + thr * 0.16;
        const c = v > 0.72 ? cTop : v > 0.40 ? cMid : cLow;
        grid[y * S + x] = c;
      }
    }
  }

  function drawRibbon(frontPass, phase, strandOffset) {
    const samples = 240;
    const cx = 80, topY = 26, botY = 136;
    for (let i = 0; i <= samples; i++) {
      const s = i / samples;
      const ang = s * TAU * 1.85 - phase + strandOffset;
      const z = Math.sin(ang);
      if (frontPass ? z < 0 : z >= 0) continue;
      const rx = 47 - s * 11.5;
      const px0 = cx + Math.cos(ang) * rx;
      const py0 = botY - s * (botY - topY);
      const env = Math.sin(Math.pow(s, 0.72) * Math.PI);
      const thick = (frontPass ? 5.2 : 3.6) * (0.4 + 0.65 * env);
      if (thick < 1.0) continue;
      if (frontPass) {
        discGlow(px0, py0, thick, 5, 7, s > 0.22 && s < 0.85 ? 9 : 8);
      } else {
        discGlow(px0, py0, thick, 3, 4, 5);
      }
    }
  }

  function starMote(x, y, arm) {
    const ix = Math.round(x), iy = Math.round(y);
    setPx(ix, iy, 9);
    for (let k = 1; k <= arm; k++) {
      const c = k <= Math.ceil(arm * 0.48) ? 9 : k <= arm * 0.78 ? 8 : 6;
      setPx(ix - k, iy, c); setPx(ix + k, iy, c);
      setPx(ix, iy - k, c); setPx(ix, iy + k, c);
    }
    if (arm >= 4) {
      setPx(ix - 1, iy - 1, 8); setPx(ix + 1, iy - 1, 8);
      setPx(ix - 1, iy + 1, 8); setPx(ix + 1, iy + 1, 8);
    }
  }

  const motes = [
    { x: -37, ph: 0.05 }, { x: 37, ph: 0.25 }, { x: -16, ph: 0.45 },
    { x: 21, ph: 0.65 }, { x: 0, ph: 0.85 }, { x: -44, ph: 0.55 },
    { x: 44, ph: 0.15 }, { x: 10, ph: 0.35 }, { x: -28, ph: 0.72 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    drawRibbon(false, phase, 0);
    drawRibbon(false, phase, Math.PI);

    // Subtle rising glowing mist beads inside spiral core
    for (let i = 0; i < 12; i++) {
      const pu = (u + i / 12) % 1;
      const wx = 80 + Math.sin(pu * TAU * 1.5 + i * 2.1) * 22;
      const wy = 128 - pu * 101;
      const wr = 3.6 * Math.sin(pu * Math.PI) + 1.1;
      discGlow(wx, wy, wr, 5, 7, 9);
    }

    drawRibbon(true, phase, 0);
    drawRibbon(true, phase, Math.PI);

    // Delicate trailing upward shimmer threads
    for (let i = 0; i < 4; i++) {
      const su = (u + i * 0.25) % 1;
      const sx = 80 + Math.sin(su * TAU * 2 + i * 1.6) * 28;
      const yTop = 122 - su * 92;
      for (let k = 0; k < 12; k++) {
        const y = Math.round(yTop + k * 1.6);
        if ((k & 1) === 0 || k < 5) setPx(Math.round(sx), y, k < 4 ? 9 : 7);
      }
    }

    // Free-drifting twinkling healing stars
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      const mu = (u + m.ph) % 1;
      const mx = 80 + m.x * (1 - mu * 0.22) + Math.sin(mu * TAU + i) * 4.5;
      const my = 128 - mu * 108;
      const sz = mu > 0.16 && mu < 0.80 ? (i % 2 === 0 ? 5 : 3) : 1;
      if (sz === 1) discGlow(mx, my, 1.8, 7, 8, 9);
      else starMote(mx, my, sz);
    }

    // Selective 1px deep forest green outline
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
return healaura_hi;
},
function(){
const levelupglow_hi = (() => {
  // レベルアップ光　12fps・48コマ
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
    hex("#6b3c12"), // 1 outline deep bronze
    hex("#9e5c1a"), // 2 outline warm bronze
    hex("#b56c18"), // 3 dark rich gold rim
    hex("#de9422"), // 4 antique gold
    hex("#f5ba30"), // 5 radiant gold
    hex("#ffd452"), // 6 bright blessing gold
    hex("#ffea94"), // 7 luminous lemon sheen
    hex("#fff6cc"), // 8 soft ivory glow
    hex("#ffffff"), // 9 pure white flash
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

  // Layered gold halo passes so outer bronze rim NEVER overwrites bright radiant top!
  function drawHaloHalf(cy, rx, ry, front, flashAmt) {
    const steps = 190;
    const th = front ? 4.4 : 3.1;
    const cMid = flashAmt > 0.52 ? 9 : front ? 6 : 5;
    const cTop = flashAmt > 0.30 ? 9 : 8;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * TAU;
      const z = Math.sin(a);
      if (front ? z < 0 : z >= 0) continue;
      discMax(80 + Math.cos(a) * rx, cy + z * ry, th, 3);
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
        discMax(80 + Math.cos(a) * rx, cy + z * ry - 1.2, th * 0.40, cTop);
      }
    }
  }

  function drawStar(x, y, arm) {
    const ix = Math.round(x), iy = Math.round(y);
    setMax(ix, iy, 9);
    for (let k = 1; k <= arm; k++) {
      const c = k <= Math.ceil(arm * 0.45) ? 9 : k <= arm * 0.78 ? 8 : 6;
      setMax(ix - k, iy, c); setMax(ix + k, iy, c);
      setMax(ix, iy - k, c); setMax(ix, iy + k, c);
    }
    if (arm >= 4) {
      setMax(ix - 1, iy - 1, 8); setMax(ix + 1, iy - 1, 8);
      setMax(ix - 1, iy + 1, 8); setMax(ix + 1, iy + 1, 8);
    }
  }

  const stars = [
    { x: -44, ph: 0.05 }, { x: 44, ph: 0.22 }, { x: -32, ph: 0.42 },
    { x: 34, ph: 0.58 }, { x: -50, ph: 0.75 }, { x: 50, ph: 0.90 },
    { x: -19, ph: 0.32 }, { x: 21, ph: 0.70 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const cx = 80, topY = 16, botY = 140;
    const pulse = Math.sin(phase * 2) * 0.5 + 0.5;

    const rings = [0, 1, 2].map(i => {
      const ru = (u + i / 3) % 1;
      const ryPos = botY - 12 - ru * (botY - topY - 28);
      const rx = 47 + Math.sin(ru * Math.PI) * 8.5;
      const ry = 12.2;
      const flash = Math.pow(Math.max(0, Math.sin((ru - 0.35) * Math.PI)), 2);
      return { ryPos, rx, ry, flash, ru };
    });

    // 1. Back halves of stacked golden halos
    for (const r of rings) drawHaloHalf(r.ryPos, r.rx, r.ry, false, r.flash);

    // 2. Radiant vertical golden blessing pillar with smoothly dissolved ends
    for (let y = topY; y <= botY; y++) {
      const ny = (y - topY) / (botY - topY);
      const endFade = Math.min(ny / 0.16, (1 - ny) / 0.14, 1);
      const hw = Math.round((20.5 + pulse * 3.0) * (0.48 + 0.52 * endFade));
      for (let x = cx - hw; x <= cx + hw; x++) {
        const rn = Math.abs(x - cx) / Math.max(1, hw);
        const thr = BAYER[((y & 3) << 2) | (x & 3)] / 16;
        if (endFade < 1 && rn > 0.3 + endFade * 0.7 && thr > endFade * 0.85) continue;
        const ray = Math.sin((x - cx) * 0.42 + Math.sin(phase) * 0.5) * 0.08;
        const val = 1.0 - rn + ray + (thr - 0.5) * 0.12;
        const c = val > 0.66 ? 9 : val > 0.48 ? 8 : val > 0.30 ? 7 : val > 0.14 ? 6 : 5;
        setMax(x, y, c);
      }
    }

    // 3. Front halves of the 3 stacked glowing golden rings
    for (const r of rings) drawHaloHalf(r.ryPos, r.rx, r.ry, true, r.flash);

    // 4. Twinkling golden stars ascending around the pillar (NO text!)
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      const su = (u + s.ph) % 1;
      const sx = cx + s.x + Math.sin(su * TAU + i) * 3.2;
      const sy = botY - 18 - su * (botY - topY - 28);
      const sz = su > 0.15 && su < 0.82 ? (i % 2 === 0 ? 5 : 3) : 1;
      if (sz === 1) discMax(sx, sy, 1.5, 9);
      else drawStar(sx, sy, sz);
    }

    // Radiant crown burst at apex
    drawStar(cx, topY + 5, pulse > 0.45 ? 8 : 6);

    // 5. Selective 1px warm bronze outline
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
return levelupglow_hi;
}
]);
