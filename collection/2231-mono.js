window.pixelBatch("2231-mono",[
function(){
const waterblade_mono = (() => {
  // 水流斬波　12fps・36コマ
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

  const bubbles = [
    [-16, -34, 0.00, 5.2], [-27, -11, 0.22, 6.0], [-18, 11, 0.44, 4.8],
    [-31, 27, 0.66, 5.4], [-9, 36, 0.85, 4.5], [-36, -22, 0.35, 4.2],
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const lunge = Math.sin(phase) * 6.5 + 3.0;
    const cx = 76 + lunge, cy = 78;
    const r = 50.0, steps = 120;

    // Pass 1: crisp black blade border
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      const a = -1.24 + s * 2.48;
      const th = 12.2 * Math.pow(Math.sin(s * Math.PI), 0.78);
      if (th < 1.0) continue;
      disc(cx - 9 + Math.cos(a) * r, cy + Math.sin(a) * r, th + 2.0, 2, -1);
    }
    // Pass 2: shaded engraved translucent water body + pure white right crest edge
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      const a = -1.24 + s * 2.48;
      const bx = cx - 9 + Math.cos(a) * r;
      const by = cy + Math.sin(a) * r;
      const th = 12.2 * Math.pow(Math.sin(s * Math.PI), 0.78);
      if (th < 1.0) continue;
      const ri = Math.ceil(th);
      const ca = Math.cos(a), sa = Math.sin(a);
      const sheen = Math.sin(s * 10 - phase * 3);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -Math.ceil(th + 7.5); dx <= ri; dx++) {
          const ndx = dx < 0 ? dx * 0.74 : dx;
          const d = Math.hypot(ndx, dy);
          if (d > th) continue;
          const xx = Math.round(bx + dx), yy = Math.round(by + dy);
          const edgeGlow = ca * dx + sa * dy;
          let dens;
          if (edgeGlow > th * 0.44) dens = 0;
          else if (edgeGlow > th * 0.14) dens = sheen > 0.2 ? 0 : 2.2;
          else if (dx < -th * 0.35) dens = 10.5;
          else if (d < th * 0.62) dens = 5.2;
          else dens = 7.8;
          px(xx, yy, bayerVal(xx, yy) < dens ? 2 : 1);
        }
      }
    }

    // Trailing bubbly foam wake popping into droplets
    for (let i = 0; i < bubbles.length; i++) {
      const [ox, oy, ph, r0] = bubbles[i];
      const bu = (u + ph) % 1;
      const bx = Math.max(20, cx + ox - bu * 21);
      const by = cy + oy + Math.sin(bu * TAU + i) * 4.5;
      if (bu < 0.78) {
        const br = r0 * (0.65 + 0.42 * (1 - bu));
        disc(bx, by, br + 1.6, 2, -1);
        disc(bx, by, br, 1, 5.0);
        disc(bx - 1.0, by - 1.0, Math.max(1.0, br * 0.56), 1, 0);
      } else {
        const p = (bu - 0.78) / 0.22;
        const dr = 3.2 + p * 4.8;
        for (const [dx, dy] of [[-dr, 0], [dr, 0], [0, -dr], [0, dr]]) {
          disc(bx + dx, by + dy, 2.0, 2, -1);
          px(bx + dx, by + dy, 1);
        }
      }
    }

    // Leading white splash droplets off cutting edge
    for (let k = -2; k <= 2; k++) {
      const a = k * 0.44;
      const sx = cx + 44 * Math.cos(a) + 5, sy = cy + 44 * Math.sin(a);
      disc(sx, sy, 2.6, 2, -1);
      disc(sx, sy, 1.3, 1, -1);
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
return waterblade_mono;
},
function(){
const bubbleburst_mono = (() => {
  // 泡の破裂　12fps・48コマ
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
  function drawBubble(cx, cy, r) {
    const ri = Math.ceil(r + 2.2);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r + 1.9) continue;
        const xx = Math.round(cx + dx), yy = Math.round(cy + dy);
        if (d > r) { px(xx, yy, 2); continue; }
        if (d > r - 3.2) {
          const botShade = dx > r * 0.05 && dy > r * 0.05;
          const topLight = dx < 0 && dy < 0;
          const dens = botShade ? 7.8 : topLight ? 0.5 : 3.2;
          px(xx, yy, bayerVal(xx, yy) < dens ? 2 : 1);
        } else if (d > r - 6.0) {
          const dens = (dy < -r * 0.15 && dx < 0) ? 0.0 : (dx > r * 0.12 && dy > r * 0.12 ? 4.5 : 1.5);
          px(xx, yy, bayerVal(xx, yy) < dens ? 2 : 1);
        } else {
          px(xx, yy, bayerVal(xx, yy) < 0.8 ? 2 : 1);
        }
      }
    }
    // Glossy crisp curved highlight crescent
    const hx = cx - r * 0.36, hy = cy - r * 0.36;
    disc(hx, hy, Math.max(1.8, r * 0.22), 1, -1);
    if (r >= 14) {
      disc(hx + r * 0.26, hy - r * 0.10, 1.8, 1, -1);
      disc(hx - r * 0.10, hy + r * 0.26, 1.4, 1, -1);
    }
    disc(cx + r * 0.42, cy + r * 0.36, Math.max(1.2, r * 0.12), 1, -1);
  }
  function drawPop(cx, cy, r, k) {
    const ringR = r * (0.85 + k * 0.52);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + 0.3;
      const x0 = cx + Math.cos(a) * ringR, y0 = cy + Math.sin(a) * ringR;
      const dr = (1 - k * 0.65) * ((i & 1) ? 2.4 : 3.4);
      disc(x0, y0, Math.max(1.2, dr) + 1.5, 2, -1);
      disc(x0, y0, Math.max(0.8, dr), 1, (i % 3 === 0) ? 3.5 : 0);
    }
    if (k < 0.35) {
      for (let m = -5; m <= 5; m++) {
        px(cx + m, cy - 1, 2); px(cx + m, cy + 1, 2);
        px(cx - 1, cy + m, 2); px(cx + 1, cy + m, 2);
      }
      for (let m = -4; m <= 4; m++) { px(cx + m, cy, 1); px(cx, cy + m, 1); }
    }
  }

  const bubbles = [
    [51, 15.8, 0.72, 121, 40],
    [103, 18.0, 0.50, 121, 42],
    [76, 14.0, 0.30, 123, 45],
    [42, 11.8, 0.14, 123, 54],
    [112, 13.0, 0.92, 123, 49],
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    for (let i = 0; i < bubbles.length; i++) {
      const [bx0, r, ph, yBot, yTop] = bubbles[i];
      const bu = (u + ph) % 1;
      const bx = bx0 + Math.sin(bu * TAU * 1.5 + i * 1.7) * 5.0;
      if (bu < 0.78) {
        const rise = bu / 0.78;
        const by = yBot + (yTop - yBot) * rise;
        const grow = 0.78 + 0.24 * Math.sin(Math.min(1, rise * 1.2) * (Math.PI / 2));
        drawBubble(bx, by, r * grow);
      } else {
        drawPop(bx, yTop, r, (bu - 0.78) / 0.22);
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
return bubbleburst_mono;
},
function(){
const tsunamisurge_mono = (() => {
  // 大波のうねり　12fps・48コマ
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

    const surge = Math.sin(phase) * 5.5;
    const swell = Math.sin(phase) * 4.5;

    // 1. Iconic curling great tidal wave profile (woodblock wave engraving!)
    for (let y = 35; y <= 125; y++) {
      const row = y * S;
      for (let x = 19; x <= 134; x++) {
        const lx = x - surge;
        const backSlope = 121 - 71 * Math.pow(Math.max(0, Math.min(1, (lx - 22) / 76)), 1.35);
        const botY = 123 - Math.pow(Math.max(0, lx - 85) / 31, 2) * 7.8;
        if (y > botY) continue;
        const hx = lx - 107, hy = y - (91 - swell * 0.4);
        const hollow = Math.hypot(hx * 0.85, hy);
        const inBody = (y >= backSlope - swell * 0.4) && (lx <= 102) && (hollow >= 25.5 || lx < 80);
        const crestD = Math.hypot((lx - 96) * 0.9, y - (54 - swell * 0.6));
        const inHook = crestD <= 30.0 && (y <= 76 || lx >= 80) && hollow >= 18.2;
        if (!inBody && !inHook) continue;
        if (lx < 33 && y > 107 && Math.hypot(lx - 36, y - 107) > 19.0) continue;

        // Engraved woodblock wave bands flowing up the barrel curve!
        const flow = (y - backSlope) * 0.19 + lx * 0.06 - phase * 2;
        const stripe = Math.sin(flow * 2.2);
        let dens;
        if (y > 113) dens = 11.2;
        else if (hollow < 32 && lx > 76) dens = 12.2;
        else if (y < backSlope + 6.0 && lx > 44) dens = 1.5;
        else if (stripe > 0.72 && y < 108) dens = 0.0; // crisp white curved foam lines!
        else if (stripe > 0.35 && y < 108) dens = 5.0;
        else if (y > 96) dens = 9.5;
        else dens = 7.4;
        grid[row + x] = bayerVal(x, y) < dens ? 2 : 1;
      }
    }

    // 2. Sculpted frothy white curling foam wave crest
    const crest = [
      [65 + surge, 58 - swell, 6.8], [78 + surge, 47 - swell, 8.6],
      [94 + surge, 40 - swell, 9.8], [109 + surge, 47 - swell, 10.2],
      [120 + surge, 58 - swell, 9.2], [122 + surge, 69 - swell, 7.4],
      [113 + surge, 78 - swell, 5.6],
    ];
    for (let i = 0; i < crest.length; i++) {
      const [px0, py0, rr] = crest[i];
      disc(px0, py0 + Math.sin(phase * 2 + i * 1.1) * 2.0, rr + 1.8, 2, -1);
    }
    for (let i = 0; i < crest.length; i++) {
      const [px0, py0, rr] = crest[i];
      const wob = Math.sin(phase * 2 + i * 1.1) * 2.0;
      disc(px0, py0 + wob, rr, 1, 3.2);
      disc(px0 + 0.8, py0 - 1.4 + wob, rr * 0.78, 1, 0);
    }

    // Bottom foam churning lip
    for (let i = 0; i < 6; i++) {
      const fx = 31 + i * 11.6 + Math.sin(phase * 2 + i) * 3.1;
      disc(fx, 118 + (i & 1) * 2, 6.2, 2, -1);
      disc(fx, 117 + (i & 1) * 2, 4.5, 1, 1.5);
      disc(fx, 116 + (i & 1) * 2, 2.8, 1, 0);
    }

    // 3. Flying crisp white spray claws flinging right
    for (let i = 0; i < 9; i++) {
      const su = (u * 1.5 + i * 0.11) % 1;
      const sx = 111 + surge + su * 22;
      const sy = 45 - swell + i * 4.7 - Math.sin(su * Math.PI) * 12 + su * su * 29;
      if (sx > 139 || sy > 125 || sy < 16) continue;
      const dr = (1 - su * 0.55) * ((i & 1) ? 2.4 : 3.6);
      disc(sx, sy, dr + 1.6, 2, -1);
      disc(sx, sy, dr, 1, 0);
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
return tsunamisurge_mono;
},
function(){
const windblades_mono = (() => {
  // かまいたち　12fps・36コマ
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
  function sickle(cx, cy, sc, flash) {
    const r = 30 * sc, steps = 64;
    // Speed lines trailing behind
    for (let k = -1; k <= 1; k++) {
      const ty = Math.round(cy + k * (11.5 * sc));
      const tx1 = cx + (k === 0 ? 11 : 0) * sc;
      const tx0 = Math.max(14, tx1 - (32 + (k === 0 ? 13 : 0)) * sc);
      for (let x = Math.round(tx0); x <= Math.round(tx1); x++) {
        const f = (x - tx0) / Math.max(1, tx1 - tx0);
        if (f < 0.28 && ((x & 3) === 0)) continue;
        px(x, ty - 2, 2); px(x, ty + 2, 2);
        px(x, ty - 1, f > 0.5 ? 1 : 2);
        px(x, ty, 1);
        px(x, ty + 1, f > 0.5 ? 1 : 2);
      }
    }
    // Outer ink contour
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      const a = -1.18 + s * 2.36;
      const w = 7.2 * sc * Math.sin(s * Math.PI);
      if (w < 0.8) continue;
      disc(cx - 9 * sc + Math.cos(a) * r, cy + Math.sin(a) * r * 0.88, w + 1.8, 2, -1);
    }
    // Shaded trailing back & razor pure-white leading wind blade!
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      const a = -1.18 + s * 2.36;
      const x0 = cx - 9 * sc + Math.cos(a) * r;
      const y0 = cy + Math.sin(a) * r * 0.88;
      const w = 7.2 * sc * Math.sin(s * Math.PI);
      if (w < 0.8) continue;
      disc(x0, y0, w, 1, 6.8);
      disc(x0 + Math.cos(a) * w * 0.22, y0, w * 0.62, 1, flash > 0.4 ? 0 : 2.2);
    }
  }

  const blades = [
    [-38, -18, 0.95, 0.00],
    [0, 18, 1.15, 0.33],
    [38, -7, 0.90, 0.67],
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    for (let i = 0; i < 3; i++) {
      const [oy, ox, sc, ph] = blades[i];
      const bu = (u + ph) % 1;
      const xShift = Math.sin(bu * TAU) * 18.5 + (bu - 0.5) * 17.5;
      const cx = Math.max(46, Math.min(115, 76 + ox + xShift * 0.65));
      const flash = Math.pow(Math.sin(bu * Math.PI), 2);
      sickle(cx, 78 + oy, sc, flash);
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
return windblades_mono;
},
function(){
const featherflurry_mono = (() => {
  // 羽根吹雪　12fps・48コマ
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
  function drawFeather(cx, cy, ang, flip, sc, goldSide) {
    const cs = Math.cos(ang), sn = Math.sin(ang);
    const len = 18.8 * sc;
    const wid = 8.0 * sc * Math.max(0.45, Math.abs(flip));
    const r = Math.ceil(len + 3);
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const lx = dx * cs + dy * sn;
        const ly = -dx * sn + dy * cs;
        const u = (lx + len) / (2 * len);
        if (u < 0 || u > 1) continue;
        const curve = Math.sin(u * Math.PI) * 2.5 * sc;
        const dly = ly - curve;
        const xx = Math.round(cx + dx), yy = Math.round(cy + dy);
        if (u < 0.20) {
          if (Math.abs(dly) <= 1.2) px(xx, yy, 2);
          continue;
        }
        const wu = (u - 0.20) / 0.80;
        const w = wid * Math.pow(Math.sin(Math.pow(wu, 0.72) * Math.PI), 0.78);
        if (Math.abs(dly) > w) continue;
        if (Math.abs(dly) < 0.9) px(xx, yy, goldSide ? 1 : 2);
        else if (goldSide) {
          const dens = dly < 0 ? 3.5 : (wu > 0.5 ? 6.5 : 9.2);
          px(xx, yy, bayerVal(xx, yy) < dens ? 2 : 1);
        } else {
          const dens = dly < -w * 0.2 ? 0.0 : (wu < 0.35 ? 2.5 : 0.8);
          px(xx, yy, bayerVal(xx, yy) < dens ? 2 : 1);
        }
      }
    }
  }
  function crossStar(x, y, r) {
    const ix = Math.round(x), iy = Math.round(y);
    for (let k = -r - 1; k <= r + 1; k++) {
      px(ix + k, iy - 1, 2); px(ix + k, iy + 1, 2);
      px(ix - 1, iy + k, 2); px(ix + 1, iy + k, 2);
      px(ix + k, iy, 2); px(ix, iy + k, 2);
    }
    for (let k = -r; k <= r; k++) { px(ix + k, iy, 1); px(ix, iy + k, 1); }
  }

  const feathers = [
    [0.00, -27, 1.04], [0.14, 18, 0.92], [0.29, -4, 1.12],
    [0.43, 29, 0.88], [0.57, -31, 0.96], [0.71, 7, 1.06], [0.86, -13, 0.94],
  ];
  const motes = [
    [40, 49, 0.1], [76, 38, 0.3], [112, 51, 0.5], [56, 107, 0.7], [96, 112, 0.9], [116, 85, 0.4],
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    for (let i = 0; i < motes.length; i++) {
      const [mx, my, ph] = motes[i];
      const glow = Math.sin((u + ph) * TAU * 2) * 0.5 + 0.5;
      if (glow > 0.35) crossStar(mx + Math.sin(phase + i) * 3.5, my + Math.cos(phase + i) * 3.5, glow > 0.75 ? 5 : 3);
    }
    for (let i = 0; i < feathers.length; i++) {
      const [ph, oy, sc] = feathers[i];
      const fu = (u + ph) % 1;
      const x = 31 + fu * 94;
      const y = 78 + oy + Math.sin(fu * TAU * 1.2 - phase + i) * 11.5;
      const ang = -0.45 + Math.sin(phase + i * 1.3) * 0.55;
      const flip = Math.cos(phase + i * 1.15);
      drawFeather(x, y, ang, flip, sc, flip < 0);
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
return featherflurry_mono;
},
function(){
const leafstorm_mono = (() => {
  // 木の葉の嵐　12fps・48コマ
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
  function drawLeaf(cx, cy, ang, sc, bright) {
    const cs = Math.cos(ang), sn = Math.sin(ang);
    const len = 10.6 * sc, wid = 6.0 * sc;
    const r = Math.ceil(len + 2);
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const lx = dx * cs + dy * sn, ly = -dx * sn + dy * cs;
        const u = (lx + len) / (2 * len);
        if (u < 0 || u > 1) continue;
        const w = wid * Math.sin(u * Math.PI);
        if (Math.abs(ly) > w) continue;
        const xx = Math.round(cx + dx), yy = Math.round(cy + dy);
        if (Math.abs(ly) < 0.85 && u > 0.14 && u < 0.86) px(xx, yy, 2);
        else if (bright) px(xx, yy, bayerVal(xx, yy) < (ly < 0 ? 0.5 : 3.8) ? 2 : 1);
        else px(xx, yy, bayerVal(xx, yy) < (ly < 0 ? 5.2 : 9.4) ? 2 : 1);
      }
    }
  }

  const leaves = [];
  for (let i = 0; i < 12; i++) {
    leaves.push([(i / 12) * TAU, (i % 3 - 1) * 9.8, 0.86 + (i % 3) * 0.16, (i & 1) === 0, (i & 1) ? -2 : 2]);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const cx = 78, cy = 78;

    // 1. Short wispy curved wind arcs
    for (let arc = 0; arc < 3; arc++) {
      const a0 = phase + (arc / 3) * TAU;
      for (let s = 0; s <= 26; s++) {
        const f = s / 26;
        const a = a0 + f * 0.85;
        const x = cx + Math.cos(a) * (40 + arc * 5.0);
        const y = cy + Math.sin(a) * (32 + arc * 4.0);
        px(x, y - 1, 2); px(x, y + 1, 2);
        px(x, y, f > 0.2 && f < 0.8 ? 1 : 2);
      }
    }
    // Center wind curl
    for (let s = 0; s <= 30; s++) {
      const f = s / 30;
      const x = 51 + f * 54, y = 78 + Math.sin(f * TAU - phase * 2) * 11.2;
      px(x, y - 1, 2); px(x, y + 1, 2);
      px(x, y, f > 0.2 && f < 0.8 ? 1 : 2);
    }

    // 2. Swirling sculpted leaves
    for (let i = 0; i < 12; i++) {
      const [a0, rOff, sc, bright, spin] = leaves[i];
      const a = a0 + phase;
      drawLeaf(cx + Math.cos(a) * (46 + rOff), cy + Math.sin(a) * (37 + rOff * 0.75), a + phase * spin, sc, bright);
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
return leafstorm_mono;
},
function(){
const rockeruption_mono = (() => {
  // 岩石隆起　12fps・48コマ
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
  function rockSpike(bx, by, h, halfW, lean) {
    if (h < 18) return;
    const ty = by - h, botY = by + 7;
    for (let y = Math.round(ty); y <= Math.round(botY); y++) {
      const f = (y - ty) / Math.max(1, by - ty);
      let hw;
      if (y <= by) {
        const notch = Math.sin(f * 10 + bx) * 0.14;
        hw = halfW * Math.pow(f, 0.72) * (1 + notch);
      } else hw = halfW * (1 - ((y - by) / 7.8) * 0.45);
      const cx = bx + lean * Math.max(0, by - y);
      const xL = Math.round(cx - hw), xR = Math.round(cx + hw);
      const ridge = cx - hw * 0.12 + Math.sin(y * 0.18 + bx) * 2.5;
      for (let x = xL; x <= xR; x++) {
        if (x < xL + 2 || x > xR - 2 || y <= Math.round(ty) + 1) { px(x, y, 2); continue; }
        let dens;
        if (x < ridge) {
          dens = (f < 0.45 || x === xL + 2) ? 1.5 : 4.2;
          if (Math.abs(x - ridge + 1.5) < 1.2) dens = 0; // sharp sunlit vertical crest
        } else if (x < ridge + hw * 0.45) {
          dens = f < 0.30 ? 5.5 : 8.5;
        } else {
          dens = 12.2;
          if (((x - y) & 7) === 0) dens = 15.0; // engraved rock hatching
        }
        if ((y + x * 2) % 23 === 0 && x > xL + 4 && x < xR - 4) dens += 3.5;
        px(x, y, bayerVal(x, y) < dens ? 2 : 1);
      }
    }
  }

  const backPuffs = [[-38, -2, 13.8], [38, -2, 13.0], [-20, 4, 12.6], [20, 4, 12.0]];
  const frontPuffs = [[-29, 7, 11.2], [29, 7, 10.6], [0, 9, 10.2], [-47, 4, 8.5], [47, 4, 8.5]];
  const pebbles = [
    [-34, -20, 56, 0.0, 4.6], [31, 22, 62, 0.12, 5.1], [-16, -27, 71, 0.35, 4.0],
    [18, 25, 49, 0.55, 4.2], [-40, -9, 40, 0.72, 3.6], [40, 11, 45, 0.85, 3.8],
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    grid.fill(0);

    let emerge;
    if (u < 0.28) emerge = 1.0 - 0.04 * Math.sin((u / 0.28) * Math.PI);
    else if (u < 0.68) {
      const k = (u - 0.28) / 0.40;
      emerge = 1.0 - 0.42 * (k * k * (3 - 2 * k));
    } else if (u < 0.82) emerge = 0.58;
    else {
      const k = (u - 0.82) / 0.18;
      emerge = 0.58 + 0.42 * (1 - Math.pow(1 - k, 3));
    }

    const baseY = 123;
    for (let i = 0; i < 4; i++) {
      const [ox, oy, r0] = backPuffs[i];
      const rr = r0 + Math.sin(u * TAU + i * 1.4) * 2.0;
      const py0 = baseY + oy - (1 - emerge) * 6.5;
      disc(78 + ox, py0, rr + 1.8, 2, -1);
      disc(78 + ox, py0, rr, 1, 2.8);
      disc(78 + ox - 1.5, py0 - 2.4, rr * 0.65, 1, 0);
    }

    rockSpike(46, baseY, 70 * emerge, 18.5, -0.20);
    rockSpike(110, baseY, 61 * emerge, 17.2, 0.22);
    rockSpike(78, baseY + 2, 102 * emerge, 24.0, 0.02);

    for (let i = 0; i < 5; i++) {
      const [ox, oy, r0] = frontPuffs[i];
      const rr = r0 + Math.cos(u * TAU + i * 1.2) * 1.8;
      disc(78 + ox, baseY + oy, rr + 1.8, 2, -1);
    }
    for (let i = 0; i < 5; i++) {
      const [ox, oy, r0] = frontPuffs[i];
      const rr = r0 + Math.cos(u * TAU + i * 1.2) * 1.8;
      disc(78 + ox, baseY + oy, rr, 1, 4.2);
      disc(78 + ox - 1.2, baseY + oy - 2.4, rr * 0.68, 1, 0);
    }

    for (const [ox, xSp, h, ph, r] of pebbles) {
      const pu = (u + ph) % 1;
      const x0 = 78 + ox + xSp * pu;
      const y0 = baseY - 13 - 4 * h * pu * (1 - pu);
      if (y0 < 14 || x0 < 12 || x0 > S - 13) continue;
      disc(x0, y0, r + 1.6, 2, -1);
      disc(x0, y0, r, 1, 10.5);
      disc(x0 - 0.9, y0 - 0.9, r * 0.56, 1, 2.5);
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
return rockeruption_mono;
},
function(){
const sandstorm_mono = (() => {
  // 砂嵐の渦　12fps・48コマ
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

  const bands = [
    [44, 8.5, 0.0, 5.2], [67, 10.0, 1.5, 6.2],
    [90, 10.6, 3.1, 6.6], [112, 7.8, 4.5, 5.0],
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    // 1. Layered horizontal sweeping ochre wind ribbons
    for (let b = 0; b < 4; b++) {
      const [cy, amp, ph, w0] = bands[b];
      const steps = 110;
      for (let i = 0; i <= steps; i++) {
        const s = i / steps;
        const x = 19 + s * 116;
        const y = cy + Math.sin(s * TAU * 1.1 - phase * 2 + ph) * amp;
        const th = w0 * Math.pow(Math.sin(s * Math.PI), 0.78);
        if (th < 0.9) continue;
        disc(x, y, th + 1.6, 2, -1);
      }
      for (let i = 0; i <= steps; i++) {
        const s = i / steps;
        const x = 19 + s * 116;
        const y = cy + Math.sin(s * TAU * 1.1 - phase * 2 + ph) * amp;
        const th = w0 * Math.pow(Math.sin(s * Math.PI), 0.78);
        if (th < 0.9) continue;
        disc(x, y, th, 1, (b & 1) ? 8.2 : 6.0);
        disc(x, y - 0.9, Math.max(0.8, th * 0.56), 1, (b & 1) ? 2.5 : 0.8);
      }
    }

    // 2. Soft billowing translucent sand dust puffs mid-stream
    for (let i = 0; i < 4; i++) {
      const pu = (u + i * 0.25) % 1;
      const x0 = 29 + pu * 98;
      const y0 = 60 + (i & 1) * 31 + Math.sin(pu * TAU + i) * 6.8;
      const pr = Math.sin(pu * Math.PI) * 11.2;
      if (pr < 2.6) continue;
      disc(x0, y0, pr + 1.6, 2, -1);
      disc(x0, y0, pr, 1, 6.2);
      disc(x0 - 1.2, y0 - 2.0, pr * 0.62, 1, 1.5);
    }

    // 3. Abundant racing fine sand grains
    for (let i = 0; i < 28; i++) {
      const gu = (u * 2 + i * 0.0357) % 1;
      const gx = 19 + gu * 116;
      const gy = 31 + ((i * 37) % 94) + Math.sin(gu * TAU * 1.5 - phase + i) * 6.5;
      if (gy < 16 || gy > 138) continue;
      disc(gx, gy, (i % 4 === 0) ? 2.2 : 1.5, 2, -1);
      px(gx, gy, 1);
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
return sandstorm_mono;
},
function(){
const thornbind_mono = (() => {
  // 茨の拘束　12fps・48コマ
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
  function drawThorn(x, y, dirX, dirY) {
    const len = 10.6;
    for (let s = 0; s <= 10; s++) {
      const f = s / 10;
      const r = (1 - f) * 2.5;
      disc(x + dirX * len * f, y + dirY * len * f, r + 1.3, 2, -1);
    }
    for (let s = 0; s <= 10; s++) {
      const f = s / 10;
      const r = (1 - f) * 2.1;
      disc(x + dirX * len * f, y + dirY * len * f, Math.max(0.6, r), 1, f > 0.45 ? 0 : 6.0);
    }
  }
  function drawRoseBud(cx, cy, openAmt) {
    const r = 6.2 + openAmt * 1.6;
    disc(cx, cy, r + 1.8, 2, -1);
    disc(cx, cy, r, 1, 10.5);
    disc(cx, cy - 1.0, r * 0.72, 1, 3.8);
    if (openAmt > 0.35) {
      disc(cx - 4.2, cy - 2.2, 2.8, 2, -1);
      disc(cx + 4.2, cy - 2.2, 2.8, 2, -1);
      disc(cx - 4.2, cy - 2.4, 1.8, 1, 1.0);
      disc(cx + 4.2, cy - 2.4, 1.8, 1, 1.0);
      disc(cx, cy - 3.6, 1.8, 1, 0);
      px(cx, cy - 1.5, 2);
    } else {
      disc(cx - 1.0, cy - 2.4, 1.8, 1, 0);
    }
  }
  function vineStrand(frontPass, phase, tighten, openAmt, strandOff) {
    const samples = 150;
    const rxBase = 48 - tighten * 10;
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i <= samples; i++) {
        const s = i / samples;
        const a = s * TAU * 2.15 + strandOff + Math.sin(phase) * 0.25;
        const z = Math.sin(a);
        if (frontPass ? z < 0 : z >= 0) continue;
        const env = 0.72 + 0.28 * Math.sin(s * Math.PI);
        const x0 = 78 + Math.cos(a) * rxBase * env;
        const y0 = 130 - s * 107;
        const th = (frontPass ? 6.2 : 4.6) * (0.6 + 0.4 * Math.sin(s * Math.PI));
        if (th < 1.5) continue;
        if (pass === 0) {
          disc(x0, y0, th + 1.8, 2, -1);
        } else {
          if (frontPass) {
            disc(x0, y0, th, 1, 9.2);
            disc(x0 - 0.6, y0 - 1.4, th * 0.56, 1, 3.0);
            disc(x0 - 0.8, y0 - 2.2, th * 0.28, 1, 0);
          } else {
            disc(x0, y0, th, 1, 12.2);
            disc(x0, y0 - 1.0, th * 0.45, 1, 7.2);
          }
          if (i > 6 && i < samples - 6 && i % 15 === 0) {
            const ox = Math.cos(a), oy = -0.35, d = Math.hypot(ox, oy) || 1;
            drawThorn(x0, y0, ox / d, oy / d);
          }
          if (frontPass && ((strandOff === 0 && (i === 35 || i === 108)) || (strandOff > 0 && i === 72))) {
            drawRoseBud(x0, y0 - 5.0, openAmt);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const tighten = Math.sin(phase) * 0.5 + 0.5;
    const openAmt = Math.pow(tighten, 1.3);

    vineStrand(false, phase, tighten, openAmt, 0);
    vineStrand(false, phase, tighten, openAmt, Math.PI);
    vineStrand(true, phase, tighten, openAmt, 0);
    vineStrand(true, phase, tighten, openAmt, Math.PI);

    out.set(grid);
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return thornbind_mono;
},
function(){
const sunbeam_mono = (() => {
  // 閃光照射　12fps・48コマ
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
  function dustStar(x, y, r) {
    const ix = Math.round(x), iy = Math.round(y);
    for (let k = -r - 1; k <= r + 1; k++) {
      px(ix + k, iy - 1, 2); px(ix + k, iy + 1, 2);
      px(ix - 1, iy + k, 2); px(ix + 1, iy + k, 2);
      px(ix + k, iy, 2); px(ix, iy + k, 2);
    }
    for (let k = -r; k <= r; k++) { px(ix + k, iy, 1); px(ix, iy + k, 1); }
  }

  const motes = [
    [0.16, -4.5, 0.0], [0.34, 9.0, 0.22], [0.50, -11.2, 0.44], [0.64, 6.8, 0.66],
    [0.78, -6.8, 0.85], [0.30, -21, 0.35], [0.58, 20, 0.58], [0.42, 2.2, 0.74],
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const breath = Math.sin(phase) * 0.5 + 0.5;
    const x0 = 121, y0 = 33, x1 = 33, y1 = 121;
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy);
    const nx = -dy / len, ny = dx / len;
    const steps = 135;

    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      const bx = x0 + dx * s, by = y0 + dy * s;
      const hw = (11.2 + s * 30.0) * (0.94 + breath * 0.10);
      const tipFade = Math.min(1, (1 - s) / 0.14);
      const hwi = Math.ceil(hw + 2);
      for (let k = -hwi; k <= hwi; k++) {
        const ad = Math.abs(k);
        const rn = ad / Math.max(1, hw);
        const wx = Math.round(bx + nx * k), wy = Math.round(by + ny * k);
        if (s > 0.84 && rn > tipFade * 1.15 && bayerVal(wx, wy) > 7) continue;
        if (ad > hw) {
          if (s > 0.86 && bayerVal(wx, wy) > 8) continue;
          px(wx, wy, 2);
          continue;
        }
        const rayBand = Math.sin(rn * 9.0) * 0.5 + 0.5;
        let dens;
        if (rn < 0.34 + breath * 0.08 && s < 0.84) dens = 0;
        else if (rn < 0.58) dens = rayBand > 0.45 ? 0 : 2.0;
        else if (rn < 0.80) dens = rayBand > 0.5 ? 2.5 : 5.5;
        else dens = 9.0;
        if (s > 0.88) dens += 2.5;
        px(wx, wy, bayerVal(wx, wy) < dens ? 2 : 1);
      }
    }

    // Glowing solar burst crown at top-right source
    const flareR = 9.8 + breath * 3.4;
    disc(x0, y0, flareR + 2.4, 2, -1);
    disc(x0, y0, flareR, 1, 2.5);
    disc(x0, y0, flareR * 0.68, 1, 0);
    dustStar(x0, y0, 12);

    // Floating sunlit dust motes
    for (let i = 0; i < motes.length; i++) {
      const [ms0, mp0, ph] = motes[i];
      const mu = (u + ph) % 1;
      const ms = Math.max(0.12, Math.min(0.88, ms0 + Math.sin(mu * TAU) * 0.08));
      const mp = mp0 + Math.cos(mu * TAU + i) * 4.5;
      const mx = x0 + dx * ms + nx * mp, my = y0 + dy * ms + ny * mp;
      const glow = Math.sin(mu * TAU * 2 + i) * 0.5 + 0.5;
      if (glow > 0.62) dustStar(mx, my, 4);
      else { disc(mx, my, 2.6, 2, -1); disc(mx, my, 1.4, 1, -1); }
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
return sunbeam_mono;
}
]);
