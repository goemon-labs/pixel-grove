window.pixelBatch("2311-mono",[
function(){
const promptmagic_mono = (() => {
  // AI自動生成　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const mask = new Uint8Array(S * S);

  function drawStar4(cx, cy, rx, ry, isGold, flash) {
    const x0 = Math.max(4, Math.floor(cx - rx - 3));
    const x1 = Math.min(S - 5, Math.ceil(cx + rx + 3));
    const y0 = Math.max(4, Math.floor(cy - ry - 3));
    const y1 = Math.min(S - 5, Math.ceil(cy + ry + 3));
    const pinch = 0.58;
    const invRx = 1 / rx, invRy = 1 / ry;
    for (let y = y0; y <= y1; y++) {
      const dyRaw = (y - cy) * invRy;
      const ayP = Math.pow(Math.abs(dyRaw), pinch);
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const dxRaw = (x - cx) * invRx;
        const d = Math.pow(Math.abs(dxRaw), pinch) + ayP;
        if (d > 1.0) continue;
        const eps = 0.04;
        const g1 = (Math.pow(Math.abs(dxRaw) + eps, pinch) + ayP - d) / eps;
        const g2 = (Math.pow(Math.abs(dyRaw) + eps, pinch) + Math.pow(Math.abs(dxRaw), pinch) - d) / eps;
        const grad = Math.hypot(g1 / rx, g2 / ry) || 1;
        const pxDist = (1 - d) / grad;
        if (pxDist < 2.6) { mask[row + x] = 2; continue; }
        const r = Math.hypot(dxRaw, dyRaw);
        let density = 0;
        if (r < 0.28 + flash * 0.20) density = 0;
        else if (isGold) {
          // Gold star: bright crisp white with subtle bottom-right shadow lip
          density = (dxRaw + dyRaw > 0.15) ? 4.8 : 0.4;
          if (flash > 0.45 && (Math.abs(dxRaw) < 0.12 || Math.abs(dyRaw) < 0.12)) density = 0;
        } else {
          // Cyan star: airy halftone bottom-right facet + bright top-left ridge
          density = (dxRaw + dyRaw < 0.05) ? 0.5 : (d > 0.65 ? 7.2 : 3.2);
          if (((x - y) & 3) === 0 && dxRaw > 0 && dyRaw > 0) density += 2.2;
          if (flash > 0.5 && (Math.abs(dxRaw) < 0.12 || Math.abs(dyRaw) < 0.12)) density = 0;
        }
        mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }
  }

  function plotSpark(cx, cy) {
    for (let k = -4; k <= 4; k++) {
      if (cx + k >= 4 && cx + k < S - 4) mask[cy * S + cx + k] = 2;
      if (cy + k >= 4 && cy + k < S - 4) mask[(cy + k) * S + cx] = 2;
    }
    for (let k = -2; k <= 2; k++) {
      mask[cy * S + cx + k] = 1;
      mask[(cy + k) * S + cx] = 1;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N) * Math.PI * 2;
    mask.fill(0);

    const flick = (t >= 4 && t <= 18) ? Math.sin(((t - 4) / 14) * Math.PI) : 0;
    const tipShiftX = Math.round(flick * 5.0);
    const tipShiftY = Math.round(-flick * 5.5);

    // 1. Diagonal dark-navy wand shaft with bright silver tip ferrule
    const x0 = 25, y0 = 126;
    const x1 = 87 + tipShiftX, y1 = 64 + tipShiftY;
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy);
    const ux = dx / len, uy = dy / len;
    const nx = -uy, ny = ux; // points toward upper-left bevel

    for (let y = 44; y <= 138; y++) {
      const row = y * S;
      for (let x = 14; x <= 104; x++) {
        const rx = x - x0, ry = y - y0;
        const along = rx * ux + ry * uy;
        const perp = rx * nx + ry * ny;
        if (along < -5.2 || along > len + 4.8) continue;
        const w = 8.4 - (Math.max(0, along) / len) * 1.4;
        if (Math.abs(perp) > w) continue;
        const endDist = Math.min(along + 5.2, len + 4.8 - along);
        const sideDist = w - Math.abs(perp);
        if (endDist < 2.6 || sideDist < 2.6) { mask[row + x] = 2; continue; }

        let density;
        if (along > len - 17.5) {
          // Crisp bright silver ferrule tip
          if (Math.abs(along - (len - 17.5)) < 2.2) { mask[row + x] = 2; continue; }
          density = perp > 1.0 ? 0.0 : (perp < -2.6 ? 7.8 : 2.0);
        } else if (along < 6.5) {
          // Small silver pommel cap
          density = perp > -1.8 ? 1.5 : 8.2;
        } else {
          // Dark engraved wand shaft with sharp top-left white sheen stripe
          if (Math.abs(along - 6.5) < 2.0) { mask[row + x] = 2; continue; }
          density = perp > 2.2 ? 2.6 : (perp < -2.2 ? 14.8 : 11.6);
        }
        mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }

    // 2. Three 4-point stars popping sequentially off upper-right tip
    const f0 = Math.pow(Math.max(0, Math.sin(u + 0.5)), 2);
    const f1 = Math.pow(Math.max(0, Math.sin(u - 1.1)), 2);
    const f2 = Math.pow(Math.max(0, Math.sin(u - 2.6)), 2);

    drawStar4(106 + f0 * 3.2, 48 - f0 * 2.8, 20.0 + f0 * 4.2, 22.0 + f0 * 4.2, false, f0);
    drawStar4(124 + f1 * 2.2, 78 + f1 * 1.8, 14.2 + f1 * 3.6, 15.6 + f1 * 3.6, true, f1);
    drawStar4(76 - f2 * 1.4, 29 - f2 * 2.2, 13.4 + f2 * 3.4, 14.8 + f2 * 3.4, false, f2);

    if (flick > 0.3) {
      plotSpark(91, 56);
      plotSpark(96, 38);
    }

    for (let i = 0; i < S * S; i++) {
      const v = mask[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return promptmagic_mono;
},
function(){
const aibrain_mono = (() => {
  // 学習モデル　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const mask = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }

  const cx = 77.5, cy = 77.5, hexR = 50.5;
  const nodes = [];
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 3;
    nodes.push([cx + Math.cos(a) * hexR, cy + Math.sin(a) * hexR]);
  }

  // Precompute static hexagonal web & radial spokes SDF
  const linkBase = new Uint8Array(S * S);
  for (let y = 16; y <= 139; y++) {
    const row = y * S;
    for (let x = 16; x <= 139; x++) {
      let dMin = 99, isRadial = false;
      for (let i = 0; i < 6; i++) {
        const a = nodes[i], b = nodes[(i + 1) % 6];
        const dp = distSeg(x, y, a[0], a[1], b[0], b[1]);
        if (dp < dMin) { dMin = dp; isRadial = false; }
        const dr = distSeg(x, y, cx, cy, a[0], a[1]);
        if (dr < dMin) { dMin = dr; isRadial = true; }
      }
      if (dMin > 5.8) continue;
      if (dMin > 3.2) { linkBase[row + x] = 2; continue; }
      const density = isRadial ? 4.8 : 8.6;
      linkBase[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
    }
  }

  function stampNode(nx, ny, rad, glow) {
    for (let y = Math.floor(ny - rad - 1); y <= Math.ceil(ny + rad + 1); y++) {
      const row = y * S;
      for (let x = Math.floor(nx - rad - 1); x <= Math.ceil(nx + rad + 1); x++) {
        const dx = x - nx, dy = y - ny;
        const d = Math.hypot(dx, dy) / rad;
        if (d > 1.0) continue;
        if (d > 1.0 - (dy > 0.2 ? 0.16 : 0.14)) { mask[row + x] = 2; continue; }
        const lit = -(dx * 0.45 + dy * 0.72) / rad;
        let density = lit > 0.45 ? 0.8 : lit > 0.12 ? 4.6 : lit < -0.32 ? 12.2 : 8.2;
        if (d > 0.76 && dy > 0.15) density = 12.0;
        if (glow > 0.25) {
          if (d < 0.40 + glow * 0.28) density = 0.0;
          else if (d < 0.78) density = Math.min(density, 1.8);
          else density = Math.min(density, 5.4);
        } else if (Math.hypot(dx + rad * 0.28, dy + rad * 0.30) < rad * 0.22) {
          density = 0.0;
        }
        mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = t / N;
    mask.set(linkBase);

    // Radial luminous white pulse beads radiating along all 6 spokes
    for (let i = 0; i < 6; i++) {
      const lp = (p - i * (1 / 6) + 2) % 1;
      if (lp < 0.48) {
        const dist = lp / 0.48;
        const px = cx + (nodes[i][0] - cx) * dist;
        const py = cy + (nodes[i][1] - cy) * dist;
        const tx = cx + (nodes[i][0] - cx) * Math.max(0, dist - 0.24);
        const ty = cy + (nodes[i][1] - cy) * Math.max(0, dist - 0.24);
        const x0 = Math.floor(Math.min(px, tx) - 6), x1 = Math.ceil(Math.max(px, tx) + 6);
        const y0 = Math.floor(Math.min(py, ty) - 6), y1 = Math.ceil(Math.max(py, ty) + 6);
        for (let y = y0; y <= y1; y++) {
          const row = y * S;
          for (let x = x0; x <= x1; x++) {
            const ds = distSeg(x, y, tx, ty, px, py);
            if (ds <= 3.0) mask[row + x] = 1;
            const dh = Math.hypot(x - px, y - py);
            if (dh <= 5.8) mask[row + x] = dh > 3.8 ? 2 : 1;
          }
        }
      }
    }

    // Outer 6 nodes light up sequentially
    for (let i = 0; i < 6; i++) {
      const lp = (p - i * (1 / 6) + 2) % 1;
      const glow = (lp >= 0.44 && lp < 0.72) ? Math.sin(((lp - 0.44) / 0.28) * Math.PI) : 0;
      stampNode(nodes[i][0], nodes[i][1], 14.0, glow);
    }

    // Larger center node gently breathing white core
    const cGlow = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(p * Math.PI * 4));
    stampNode(cx, cy, 19.8, cGlow);

    for (let i = 0; i < S * S; i++) {
      const v = mask[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return aibrain_mono;
},
function(){
const voiceprompt_mono = (() => {
  // 音声入力指示　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const mask = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rrDist(x, y, x0, y0, x1, y1, r) {
    if (x >= x0 + r && x <= x1 - r && y >= y0 + r && y <= y1 - r) {
      return -Math.min(x - x0, x1 - x, y - y0, y1 - y);
    }
    const cx = clamp(x, x0 + r, x1 - r);
    const cy = clamp(y, y0 + r, y1 - r);
    return Math.hypot(x - cx, y - cy) - r;
  }

  function drawStar4(cx, cy, r, flash) {
    const x0 = Math.max(4, Math.floor(cx - r - 3));
    const x1 = Math.min(S - 5, Math.ceil(cx + r + 3));
    const y0 = Math.max(4, Math.floor(cy - r - 4));
    const y1 = Math.min(S - 5, Math.ceil(cy + r + 4));
    const ry = r + 1.8;
    for (let y = y0; y <= y1; y++) {
      const dy = (y - cy) / ry;
      const ayP = Math.pow(Math.abs(dy), 0.56);
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / r;
        const d = Math.pow(Math.abs(dx), 0.56) + ayP;
        if (d > 1.0) continue;
        const eps = 0.04;
        const g1 = (Math.pow(Math.abs(dx) + eps, 0.56) + ayP - d) / eps;
        const g2 = (Math.pow(Math.abs(dy) + eps, 0.56) + Math.pow(Math.abs(dx), 0.56) - d) / eps;
        const grad = Math.hypot(g1 / r, g2 / ry) || 1;
        if ((1 - d) / grad < 2.6) { mask[row + x] = 2; continue; }
        let density = (Math.hypot(dx, dy) < 0.30 + flash * 0.18) ? 0.0 : (dx + dy > 0.12 ? 5.2 : 1.0);
        mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }
  }

  const xs = [25, 53, 81, 109];
  const baseH = [27, 50, 36, 23];
  const phases = [0.2, 1.3, 2.5, 3.8];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N) * Math.PI * 2;
    mask.fill(0);

    const cy = 87;
    for (let i = 0; i < 4; i++) {
      const wave = 0.5 + 0.5 * Math.sin(u * 2 + phases[i]);
      const halfH = Math.round(baseH[i] * 0.58 + wave * 21.5);
      const x0 = xs[i], x1 = xs[i] + 17;
      const y0 = Math.max(26, cy - halfH);
      const y1 = Math.min(136, cy + halfH);
      for (let y = y0; y <= y1; y++) {
        const row = y * S;
        for (let x = x0; x <= x1; x++) {
          const d = rrDist(x, y, x0, y0, x1, y1, 8.2);
          if (d > 0) continue;
          if (d > -2.8) { mask[row + x] = 2; continue; }
          let density = 5.4;
          if (x <= x0 + 6 && y < y1 - 8) density = 0.8;
          if (x >= x0 + 4 && x <= x0 + 6 && y >= y0 + 5 && y <= y1 - 10) density = 0.0;
          if (y <= y0 + 6) density = Math.min(density, 1.4);
          if (x >= x1 - 5 || y >= y1 - 6) density = 10.6;
          mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
        }
      }
    }

    const sFlash = Math.pow(Math.max(0, Math.sin(u * 2 + 0.8)), 2);
    drawStar4(122.5, 37.5, 17.5 + sFlash * 4.5, sFlash);

    for (let i = 0; i < S * S; i++) {
      const v = mask[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return voiceprompt_mono;
},
function(){
const contextmemory_mono = (() => {
  // 記憶コンテキスト　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const mask = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rrDist(x, y, x0, y0, x1, y1, r) {
    if (x >= x0 + r && x <= x1 - r && y >= y0 + r && y <= y1 - r) {
      return -Math.min(x - x0, x1 - x, y - y0, y1 - y);
    }
    const cx = clamp(x, x0 + r, x1 - r);
    const cy = clamp(y, y0 + r, y1 - r);
    return Math.hypot(x - cx, y - cy) - r;
  }

  function drawCard(cx, cy, w, h, isBlue, gleam) {
    const x0 = Math.round(cx - w / 2), x1 = x0 + w - 1;
    const y0 = Math.round(cy - h / 2), y1 = y0 + h - 1;
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const d = rrDist(x, y, x0, y0, x1, y1, 11.5);
        if (d > 0) continue;
        if (d > -3.0) { mask[row + x] = 2; continue; }
        let density;
        if (isBlue) {
          density = 7.6;
          if (y <= y0 + 7) density = gleam > 0.3 ? 0.0 : 1.6;
          else if (x <= x0 + 5) density = 2.6;
          else if (y >= y1 - 8 || x >= x1 - 6) density = 12.2;
        } else {
          density = 0.2;
          if (y >= y1 - 7) density = 5.4;
          else if (x >= x1 - 5) density = 2.6;
        }
        if (gleam > 0.4 && Math.abs((x - x0) + (y - y0) - gleam * 98) < 10.5) {
          density = 0.0;
        }
        mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }
    // Minimal abstract horizontal bars (zero text)
    const bars = [
      [x0 + 14, y0 + 20, x1 - 18],
      [x0 + 14, y0 + 36, x1 - 28],
      [x0 + 14, y0 + 52, x1 - 14]
    ];
    for (const [bx0, by, bx1] of bars) {
      if (by + 5 < y1 - 12) {
        for (let y = by; y <= by + 5; y++) {
          const row = y * S;
          for (let x = bx0; x <= bx1; x++) {
            if (isBlue) mask[row + x] = (y === by + 5 && gleam < 0.5) ? 2 : 1;
            else mask[row + x] = bayer[y & 3][x & 3] < (gleam > 0.5 ? 2.5 : 8.8) ? 2 : 1;
          }
        }
      }
    }
  }

  const slots = [
    { cx: 99, cy: 53, w: 73, h: 69 },
    { cx: 78, cy: 76, w: 78, h: 73 },
    { cx: 57, cy: 99, w: 83, h: 78 }
  ];
  const cardIsBlue = [true, false, true];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const step = Math.floor(t / 16);
    const local = (t % 16) / 16;
    const ease = local < 0.7 ? 0.5 * (1 - Math.cos((local / 0.7) * Math.PI)) : 1;

    const drawList = [];
    for (let i = 0; i < 3; i++) {
      const curSlot = (i + step) % 3;
      const nxtSlot = (curSlot + 1) % 3;
      const a = slots[curSlot], b = slots[nxtSlot];
      let cx = a.cx + (b.cx - a.cx) * ease;
      let cy = a.cy + (b.cy - a.cy) * ease;
      const w = a.w + (b.w - a.w) * ease;
      const h = a.h + (b.h - a.h) * ease;
      let depth = curSlot + (nxtSlot - curSlot) * ease;
      let gleam = 0;
      if (curSlot === 2) {
        cx += Math.sin(ease * Math.PI) * 11.5;
        cy -= Math.sin(ease * Math.PI) * 9.0;
        depth = ease < 0.5 ? 2.5 : -0.5;
      } else if (curSlot === 1) {
        gleam = ease > 0.35 ? Math.sin(((ease - 0.35) / 0.65) * Math.PI) : 0;
        depth = 1.0 + ease * 1.1;
      } else {
        depth = ease;
      }
      drawList.push({ depth, cx, cy, w, h, isBlue: cardIsBlue[i], gleam });
    }
    drawList.sort((a, b) => a.depth - b.depth);

    mask.fill(0);
    for (const c of drawList) {
      drawCard(c.cx, c.cy, Math.round(c.w), Math.round(c.h), c.isBlue, c.gleam);
    }

    for (let i = 0; i < S * S; i++) {
      const v = mask[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return contextmemory_mono;
},
function(){
const tokenmeter_mono = (() => {
  // 使用量メーター　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const base = new Uint8Array(S * S);
  const mask = new Uint8Array(S * S);

  const cx = 77.5, cy = 110.0;
  const outerR = 65.5, bandOut = 56.0, bandIn = 33.0;

  // Precompute static semicircular dark bezel casing
  for (let y = 38; y <= 128; y++) {
    const row = y * S;
    for (let x = 10; x <= 145; x++) {
      const dx = x - cx, dy = y - cy;
      const r = Math.hypot(dx, dy);
      if (dy <= 0 && r <= outerR) {
        if (r > outerR - 3.2) { base[row + x] = 2; continue; }
        if (r > bandOut + 1.5) {
          const density = dy < -18 ? (r > outerR - 6.0 ? 2.5 : 8.8) : 12.6;
          base[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
        } else if (r > bandOut - 1.0) {
          base[row + x] = 2;
        } else {
          // Dark inner dial background so white needle & colored bands pop
          base[row + x] = (bayer[y & 3][x & 3] < 14.5) ? 2 : 1;
        }
      } else if (dy > 0 && dy <= 14 && Math.abs(dx) <= outerR - 1.0) {
        if (dy >= 11 || Math.abs(dx) > outerR - 4.0) { base[row + x] = 2; continue; }
        const density = dy <= 3 ? 2.2 : (dy >= 8 ? 13.8 : 9.4);
        base[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 16) % N) / N;
    const val = p < 0.62
      ? 0.5 * (1 - Math.cos((p / 0.62) * Math.PI))
      : 0.5 * (1 + Math.cos(((p - 0.62) / 0.38) * Math.PI));

    mask.set(base);

    // 1. Three distinct engraved arc bands: Green (light halftone), Yellow (bright white), Orange (dense crosshatch)
    for (let y = 48; y <= 110; y++) {
      const row = y * S;
      for (let x = 16; x <= 139; x++) {
        const dx = x - cx, dy = y - cy;
        if (dy > 0) continue;
        const r = Math.hypot(dx, dy);
        if (r < bandIn || r > bandOut - 1.2) continue;
        if (r < bandIn + 2.4) { mask[row + x] = 2; continue; }
        const angNorm = 1 - Math.atan2(-dy, dx) / Math.PI;
        if (Math.abs(angNorm - 0.333) < 0.018 || Math.abs(angNorm - 0.666) < 0.018) {
          mask[row + x] = 2;
          continue;
        }
        const active = val >= angNorm - 0.06;
        let density;
        if (angNorm < 0.333) {
          // Green band: airy light halftone
          density = active ? 2.4 : 6.2;
          if (((x - y) & 3) === 0 && !active) density += 2.0;
        } else if (angNorm < 0.666) {
          // Yellow band: snowy bright
          density = active ? 0.0 : 3.2;
        } else {
          // Orange band: rich woodcut hatching
          density = active ? 5.6 : 9.8;
          if (((x + y) & 3) === 0) density += 2.8;
        }
        if (active && r > bandOut - 5.5) density = Math.max(0, density - 2.4);
        mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }

    // 2. Crisp white beveled pointer needle with bold black ink halo
    const nAng = Math.PI - val * (Math.PI - 0.24) - 0.12;
    const ux = Math.cos(nAng), uy = -Math.sin(nAng);
    const nx = -uy, ny = ux;
    const nLen = 50.0;
    for (let y = 46; y <= 118; y++) {
      const row = y * S;
      for (let x = 20; x <= 135; x++) {
        const rx = x - cx, ry = y - cy;
        const along = rx * ux + ry * uy;
        const perp = rx * nx + ry * ny;
        if (along < -5 || along > nLen + 3.2) continue;
        const hwOut = (1 - Math.max(0, along) / (nLen + 3.4)) * 7.2 + 3.2;
        if (Math.abs(perp) > hwOut) continue;
        const hwIn = (1 - Math.max(0, along) / nLen) * 5.6 + 1.1;
        if (along >= -2 && along <= nLen && Math.abs(perp) <= hwIn) {
          mask[row + x] = (perp > 1.8 && bayer[y & 3][x & 3] < 5.0) ? 2 : 1;
        } else {
          mask[row + x] = 2;
        }
      }
    }

    // 3. Center pivot hub cap
    for (let dy = -15; dy <= 15; dy++) {
      const row = (Math.round(cy) + dy) * S;
      for (let dx = -15; dx <= 15; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 14.5) continue;
        if (d > 11.4) mask[row + Math.round(cx) + dx] = 2;
        else if (d > 7.5) mask[row + Math.round(cx) + dx] = dy < 0 ? (bayer[(110 + dy) & 3][(78 + dx) & 3] < 4 ? 2 : 1) : 2;
        else mask[row + Math.round(cx) + dx] = (dx < 1 && dy < 1) || d < 4.5 ? 1 : 2;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = mask[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return tokenmeter_mono;
},
function(){
const branchfork_mono = (() => {
  // ブランチ分岐　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const mask = new Uint8Array(S * S);

  function branchPt(u) {
    const x0 = 46, y0 = 117, x1 = 46, y1 = 69, x2 = 112, y2 = 94, x3 = 112, y3 = 48;
    const iu = 1 - u;
    return [
      iu * iu * iu * x0 + 3 * iu * iu * u * x1 + 3 * iu * u * u * x2 + u * u * u * x3,
      iu * iu * iu * y0 + 3 * iu * iu * u * y1 + 3 * iu * u * u * y2 + u * u * u * y3
    ];
  }

  // Precompute static branch pipe SDF
  const pDist = new Float32Array(S * S).fill(99);
  const pDy = new Float32Array(S * S);
  for (let i = 0; i <= 150; i++) {
    const [px, py] = branchPt(i / 150);
    for (let y = Math.floor(py - 12); y <= Math.ceil(py + 12); y++) {
      for (let x = Math.floor(px - 12); x <= Math.ceil(px + 12); x++) {
        const d = Math.hypot(x - px, y - py);
        const idx = y * S + x;
        if (d < pDist[idx]) { pDist[idx] = d; pDy[idx] = y - py; }
      }
    }
  }

  function stampNode(cx, cy, rad, isGreen, glow) {
    for (let y = Math.floor(cy - rad - 1); y <= Math.ceil(cy + rad + 1); y++) {
      const row = y * S;
      for (let x = Math.floor(cx - rad - 1); x <= Math.ceil(cx + rad + 1); x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy) / rad;
        if (d > 1.0) continue;
        if (d > 1.0 - (dy > 0.2 ? 0.15 : 0.13)) { mask[row + x] = 2; continue; }
        const lit = -(dx * 0.45 + dy * 0.72) / rad;
        let density;
        if (isGreen) {
          density = lit > 0.44 ? 0.0 : lit > 0.12 ? 2.2 : lit < -0.35 ? 8.8 : 4.2;
          if (((x - y) & 3) === 0 && lit <= 0.44) density += 1.8;
        } else {
          density = lit > 0.46 ? 0.8 : lit > 0.14 ? 4.6 : lit < -0.32 ? 12.2 : 8.4;
        }
        if (d > 0.78 && dy > 0.15) density = Math.max(density, isGreen ? 9.6 : 12.0);
        if (glow > 0.2) {
          if (d < 0.36 + glow * 0.26) density = 0.0;
          else if (d < 0.74) density = Math.min(density, 1.5);
          else density = Math.min(density, 4.8);
        } else if (Math.hypot(dx + 6.0, dy + 6.0) < 4.6) {
          density = 0.0;
        }
        mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 22) % N) / N;
    mask.fill(0);

    // 1. Vertical blue trunk
    for (let y = 37; y <= 118; y++) {
      const row = y * S;
      for (let x = 36; x <= 56; x++) {
        if (x <= 38 || x >= 54) { mask[row + x] = 2; continue; }
        const density = x <= 42 ? 1.8 : (x >= 50 ? 12.0 : 8.2);
        mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }

    // 2. Curved green branch pipe
    const rPipe = 9.8;
    for (let i = 0; i < S * S; i++) {
      const d = pDist[i];
      if (d > rPipe) continue;
      if (d > rPipe - 2.7) { mask[i] = 2; continue; }
      const x = i % S, y = (i / S) | 0;
      const dy = pDy[i];
      let density = dy < -2.4 ? 0.4 : (dy > 2.8 ? 9.2 : 4.2);
      if (((x - y) & 3) === 0 && dy >= -2.4 && dy <= 2.8) density += 2.0;
      mask[i] = bayer[y & 3][x & 3] < density ? 2 : 1;
    }

    // 3. White traveling spark gliding up green branch
    let rightGlow = 0, botGlow = 0;
    if (p < 0.16) botGlow = 1 - p / 0.16;
    if (p >= 0.06 && p <= 0.72) {
      const u = (p - 0.06) / 0.66;
      for (let lag = 12; lag >= 0; lag--) {
        const lu = Math.max(0, u - lag * 0.018);
        const [px, py] = branchPt(lu);
        const r = lag < 4 ? 6.0 : 4.0;
        for (let y = Math.floor(py - r - 2); y <= Math.ceil(py + r + 2); y++) {
          const row = y * S;
          for (let x = Math.floor(px - r - 2); x <= Math.ceil(px + r + 2); x++) {
            const dist = Math.hypot(x - px, y - py);
            if (pDist[row + x] <= rPipe - 1.2) {
              if (lag < 5 && dist <= r + 1.4 && dist > r - 0.5) mask[row + x] = 2;
              else if (dist <= r) mask[row + x] = 1;
            }
          }
        }
      }
    }
    if (p >= 0.68 && p < 0.96) rightGlow = Math.sin(((p - 0.68) / 0.28) * Math.PI);

    if (rightGlow > 0.35) {
      for (const [sx, sy] of [[112, 20], [135, 30], [140, 48]]) {
        for (let k = -3; k <= 3; k++) {
          mask[sy * S + sx + k] = Math.abs(k) >= 2 ? 2 : 1;
          mask[(sy + k) * S + sx] = Math.abs(k) >= 2 ? 2 : 1;
        }
      }
    }

    stampNode(46, 38, 19.8, false, 0);
    stampNode(46, 117, 19.8, false, botGlow);
    stampNode(112, 47, 19.8, true, rightGlow);

    for (let i = 0; i < S * S; i++) {
      const v = mask[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return branchfork_mono;
},
function(){
const branchmerge_mono = (() => {
  // ブランチ合流　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const mask = new Uint8Array(S * S);

  function leftPt(u) { return [46, 117 - u * 79]; }
  function rightPt(u) {
    const x0 = 112, y0 = 115, x1 = 112, y1 = 67, x2 = 46, y2 = 87, x3 = 46, y3 = 38;
    const iu = 1 - u;
    return [
      iu * iu * iu * x0 + 3 * iu * iu * u * x1 + 3 * iu * u * u * x2 + u * u * u * x3,
      iu * iu * iu * y0 + 3 * iu * iu * u * y1 + 3 * iu * u * u * y2 + u * u * u * y3
    ];
  }

  const pDist = new Float32Array(S * S).fill(99);
  const pDy = new Float32Array(S * S);
  for (let i = 0; i <= 150; i++) {
    const [px, py] = rightPt(i / 150);
    for (let y = Math.floor(py - 12); y <= Math.ceil(py + 12); y++) {
      for (let x = Math.floor(px - 12); x <= Math.ceil(px + 12); x++) {
        const d = Math.hypot(x - px, y - py);
        const idx = y * S + x;
        if (d < pDist[idx]) { pDist[idx] = d; pDy[idx] = y - py; }
      }
    }
  }

  function stampNode(cx, cy, rad, isGreen, glow) {
    for (let y = Math.floor(cy - rad - 1); y <= Math.ceil(cy + rad + 1); y++) {
      const row = y * S;
      for (let x = Math.floor(cx - rad - 1); x <= Math.ceil(cx + rad + 1); x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy) / rad;
        if (d > 1.0) continue;
        if (d > 1.0 - (dy > 0.2 ? 0.15 : 0.13)) { mask[row + x] = 2; continue; }
        const lit = -(dx * 0.45 + dy * 0.72) / rad;
        let density;
        if (isGreen) {
          density = lit > 0.44 ? 0.0 : lit > 0.12 ? 2.2 : lit < -0.35 ? 8.8 : 4.2;
          if (((x - y) & 3) === 0 && lit <= 0.44) density += 1.8;
        } else {
          density = lit > 0.46 ? 0.8 : lit > 0.14 ? 4.6 : lit < -0.32 ? 12.2 : 8.4;
        }
        if (d > 0.78 && dy > 0.15) density = Math.max(density, isGreen ? 9.6 : 12.0);
        if (glow > 0.2) {
          if (d < 0.36 + glow * 0.30) density = 0.0;
          else if (d < 0.76) density = Math.min(density, 1.5);
          else density = Math.min(density, 4.8);
        } else if (Math.hypot(dx + 6.0, dy + 6.0) < 4.6) {
          density = 0.0;
        }
        mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 20) % N) / N;
    mask.fill(0);

    // 1. Vertical blue trunk
    for (let y = 37; y <= 118; y++) {
      const row = y * S;
      for (let x = 36; x <= 56; x++) {
        if (x <= 38 || x >= 54) { mask[row + x] = 2; continue; }
        const density = x <= 42 ? 1.8 : (x >= 50 ? 12.0 : 8.2);
        mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }

    // 2. Curved green branch pipe
    const rPipe = 9.8;
    for (let i = 0; i < S * S; i++) {
      const d = pDist[i];
      if (d > rPipe) continue;
      if (d > rPipe - 2.7) { mask[i] = 2; continue; }
      const x = i % S, y = (i / S) | 0;
      const dy = pDy[i];
      let density = dy < -2.4 ? 0.4 : (dy > 2.8 ? 9.2 : 4.2);
      if (((x - y) & 3) === 0 && dy >= -2.4 && dy <= 2.8) density += 2.0;
      mask[i] = bayer[y & 3][x & 3] < density ? 2 : 1;
    }

    // 3. Two simultaneous ascending white sparks
    let topGlow = 0;
    if (p >= 0.06 && p <= 0.68) {
      const u = (p - 0.06) / 0.62;
      for (let lag = 10; lag >= 0; lag--) {
        const lu = Math.max(0, u - lag * 0.018);
        const r = lag < 4 ? 6.0 : 4.0;
        for (const fn of [leftPt, rightPt]) {
          const [px, py] = fn(lu);
          for (let y = Math.floor(py - r - 2); y <= Math.ceil(py + r + 2); y++) {
            const row = y * S;
            for (let x = Math.floor(px - r - 2); x <= Math.ceil(px + r + 2); x++) {
              const dist = Math.hypot(x - px, y - py);
              const inside = fn === rightPt ? pDist[row + x] <= rPipe - 1.2 : (x >= 38 && x <= 54);
              if (inside) {
                if (lag < 5 && dist <= r + 1.4 && dist > r - 0.5) mask[row + x] = 2;
                else if (dist <= r) mask[row + x] = 1;
              }
            }
          }
        }
      }
    }
    if (p >= 0.64 && p < 0.96) topGlow = Math.sin(((p - 0.64) / 0.32) * Math.PI);

    if (topGlow > 0.35) {
      for (const [sx, sy] of [[46, 12], [20, 21], [72, 21]]) {
        for (let k = -3; k <= 3; k++) {
          mask[sy * S + sx + k] = Math.abs(k) >= 2 ? 2 : 1;
          mask[(sy + k) * S + sx] = Math.abs(k) >= 2 ? 2 : 1;
        }
      }
    }

    stampNode(46, 117, 19.8, false, 0);
    stampNode(112, 115, 19.8, true, 0);
    stampNode(46, 38, 21.2, false, topGlow);

    for (let i = 0; i < S * S; i++) {
      const v = mask[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return branchmerge_mono;
},
function(){
const mergerequest_mono = (() => {
  // 変更統合リクエスト　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const mask = new Uint8Array(S * S);

  function arrowPath(u) {
    if (u < 0.44) {
      return [112, 115 - (u / 0.44) * 54];
    } else if (u < 0.74) {
      const ang = ((u - 0.44) / 0.30) * (Math.PI / 2);
      return [89 + Math.cos(ang) * 23, 61 - Math.sin(ang) * 23];
    }
    return [89 - ((u - 0.74) / 0.26) * 24, 38];
  }

  function stampNode(cx, cy, rad, isGreen, glow) {
    for (let y = Math.floor(cy - rad - 1); y <= Math.ceil(cy + rad + 1); y++) {
      const row = y * S;
      for (let x = Math.floor(cx - rad - 1); x <= Math.ceil(cx + rad + 1); x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy) / rad;
        if (d > 1.0) continue;
        if (d > 1.0 - (dy > 0.2 ? 0.15 : 0.13)) { mask[row + x] = 2; continue; }
        const lit = -(dx * 0.45 + dy * 0.72) / rad;
        let density;
        if (isGreen) {
          density = lit > 0.44 ? 0.0 : lit > 0.12 ? 2.2 : lit < -0.35 ? 8.8 : 4.2;
          if (((x - y) & 3) === 0 && lit <= 0.44) density += 1.8;
        } else {
          density = lit > 0.46 ? 0.8 : lit > 0.14 ? 4.6 : lit < -0.32 ? 12.2 : 8.4;
        }
        if (d > 0.78 && dy > 0.15) density = Math.max(density, isGreen ? 9.6 : 12.0);
        if (glow > 0.25) {
          if (d < 0.42 + glow * 0.26) density = 0.0;
          else if (d < 0.76) density = Math.min(density, 1.5);
          else density = Math.min(density, 4.8);
        } else if (Math.hypot(dx + 5.6, dy + 5.6) < 4.4) {
          density = 0.0;
        }
        mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }
  }

  const arrowMask = new Float32Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 28) % N) / N;
    mask.fill(0);
    arrowMask.fill(99);

    // 1. Left vertical blue trunk
    for (let y = 37; y <= 118; y++) {
      const row = y * S;
      for (let x = 34; x <= 54; x++) {
        if (x <= 36 || x >= 52) { mask[row + x] = 2; continue; }
        const density = x <= 40 ? 1.8 : (x >= 48 ? 12.0 : 8.2);
        mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }

    // 2. Green curved merge arrow extending up and bending left
    let ext = 1.0, nodeGlow = 0;
    if (p < 0.45) ext = 0.52 + 0.48 * (p / 0.45);
    else if (p < 0.78) {
      ext = 1.0;
      nodeGlow = Math.sin(((p - 0.45) / 0.33) * Math.PI);
    } else {
      ext = 1.0 - 0.48 * ((p - 0.78) / 0.22);
    }

    const shaftMax = Math.max(0.1, ext - 0.08);
    const steps = 110;
    for (let i = 0; i <= Math.floor(steps * shaftMax); i++) {
      const [px, py] = arrowPath(i / steps);
      for (let dy = -10; dy <= 10; dy++) {
        for (let dx = -10; dx <= 10; dx++) {
          const d = Math.hypot(dx, dy);
          const ix = Math.round(px + dx), iy = Math.round(py + dy);
          const idx = iy * S + ix;
          if (d < arrowMask[idx]) arrowMask[idx] = d;
        }
      }
    }

    const rShaft = 9.5;
    for (let y = 24; y <= 120; y++) {
      const row = y * S;
      for (let x = 50; x <= 126; x++) {
        const d = arrowMask[row + x];
        if (d > rShaft) continue;
        if (d > rShaft - 2.7) { mask[row + x] = 2; continue; }
        let density = nodeGlow > 0.65 && y < 70 ? 0.6 : 4.2;
        if (((x - y) & 3) === 0 && nodeGlow <= 0.65) density += 2.0;
        mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }

    // Crisp left-pointing arrowhead
    if (ext > 0.68) {
      const [tx, ty] = arrowPath(ext);
      const ax = Math.round(tx), ay = Math.round(ty);
      for (let d = 0; d <= 16; d++) {
        const px = ax + d;
        for (let dy = -d; dy <= d; dy++) {
          if (px < 10 || px >= S - 10 || ay + dy < 10 || ay + dy >= S - 10) continue;
          const edge = (d <= 2) || (Math.abs(dy) >= d - 2) || (d >= 14);
          if (edge) { mask[(ay + dy) * S + px] = 2; continue; }
          let density = nodeGlow > 0.7 ? 0.0 : (dy < -3 ? 0.6 : (dy > 5 ? 9.4 : 4.0));
          mask[(ay + dy) * S + px] = bayer[(ay + dy) & 3][px & 3] < density ? 2 : 1;
        }
      }
    }

    stampNode(44, 117, 19.0, false, 0);
    stampNode(112, 115, 19.0, true, 0);
    stampNode(44, 38, 19.5, false, nodeGlow);

    for (let i = 0; i < S * S; i++) {
      const v = mask[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return mergerequest_mono;
},
function(){
const commitnode_mono = (() => {
  // 変更コミット　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const mask = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rrDist(x, y, x0, y0, x1, y1, r) {
    if (x >= x0 + r && x <= x1 - r && y >= y0 + r && y <= y1 - r) {
      return -Math.min(x - x0, x1 - x, y - y0, y1 - y);
    }
    const cx = clamp(x, x0 + r, x1 - r);
    const cy = clamp(y, y0 + r, y1 - r);
    return Math.hypot(x - cx, y - cy) - r;
  }

  // Precompute static vertical pill trunk
  const trunk = new Uint8Array(S * S);
  for (let y = 15; y <= 139; y++) {
    const row = y * S;
    for (let x = 63; x <= 91; x++) {
      const d = rrDist(x, y, 64, 16, 90, 138, 12);
      if (d > 0) continue;
      if (d > -2.9) { trunk[row + x] = 2; continue; }
      let density = 8.4;
      if (x <= 70) density = 1.6;
      if (x >= 68 && x <= 70 && y >= 25 && y <= 128) density = 0.0;
      if (x >= 84 || y >= 131) density = 12.2;
      trunk[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 16) % N) / N;
    mask.fill(0);

    const cx = 77.0, cy = 77.0;

    // 1. Expanding engraved ripple ring
    if (p < 0.78) {
      const rp = p / 0.78;
      const rr = 33.5 + rp * 26.5;
      const thick = rp < 0.5 ? 6.6 : 4.6;
      const y0 = Math.max(8, Math.floor(cy - rr - thick)), y1 = Math.min(S - 9, Math.ceil(cy + rr + thick));
      const x0 = Math.max(8, Math.floor(cx - rr - thick)), x1 = Math.min(S - 9, Math.ceil(cx + rr + thick));
      for (let y = y0; y <= y1; y++) {
        const row = y * S;
        for (let x = x0; x <= x1; x++) {
          const d = Math.abs(Math.hypot(x - cx, y - cy) - rr);
          if (d <= thick) {
            mask[row + x] = (d > thick - 2.0 || (rp > 0.55 && ((x + y) & 1))) ? 2 : 1;
          }
        }
      }
    }

    // 2. Vertical pill trunk
    for (let i = 0; i < S * S; i++) if (trunk[i]) mask[i] = trunk[i];

    // 3. Plump central commit node (white spherical core inside blue glossy collar)
    const puff = p < 0.42 ? Math.sin((p / 0.42) * Math.PI) : 0;
    const outerR = 29.0 + puff * 5.0;
    const innerR = 17.0 + puff * 3.2;
    const b0 = Math.floor(cy - outerR - 2), b1 = Math.ceil(cy + outerR + 2);
    for (let y = b0; y <= b1; y++) {
      const row = y * S;
      for (let x = b0; x <= b1; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > outerR) continue;
        if (d > outerR - 3.0) { mask[row + x] = 2; continue; }
        if (d <= innerR) {
          const lit = -(dx * 0.42 + dy * 0.68) / innerR;
          const density = lit > 0.05 ? 0.0 : (lit > -0.45 ? 1.8 : 4.2);
          mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
        } else if (d <= innerR + 2.6) {
          mask[row + x] = 2;
        } else {
          const lit = -(dx * 0.45 + dy * 0.72) / outerR;
          const density = lit > 0.45 ? 0.4 : lit > 0.12 ? 4.4 : lit < -0.35 ? 12.2 : 8.2;
          mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = mask[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return commitnode_mono;
},
function(){
const codediff_mono = (() => {
  // コード差分　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const base = new Uint8Array(S * S);
  const mask = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rrDist(x, y, x0, y0, x1, y1, r) {
    if (x >= x0 + r && x <= x1 - r && y >= y0 + r && y <= y1 - r) {
      return -Math.min(x - x0, x1 - x, y - y0, y1 - y);
    }
    const cx = clamp(x, x0 + r, x1 - r);
    const cy = clamp(y, y0 + r, y1 - r);
    return Math.hypot(x - cx, y - cy) - r;
  }

  function bakeDoc(x0, y0, x1, y1) {
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const d = rrDist(x, y, x0, y0, x1, y1, 9.5);
        if (d > 0) continue;
        if (d > -2.8) { base[row + x] = 2; continue; }
        if (y <= y0 + 17) {
          if (y >= y0 + 15) base[row + x] = 2;
          else base[row + x] = bayer[y & 3][x & 3] < (y <= y0 + 5 ? 8.0 : 12.2) ? 2 : 1;
          continue;
        }
        let density = 0.0;
        if (y >= y1 - 8) density = 5.4;
        else if (x >= x1 - 5) density = 2.6;
        base[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }
  }
  bakeDoc(14, 27, 71, 126);
  bakeDoc(83, 27, 140, 126);

  // Subtle center bridge connector
  for (let y = 72; y <= 81; y++) {
    for (let x = 71; x <= 83; x++) {
      base[y * S + x] = (y === 72 || y === 81) ? 2 : 1;
    }
  }
  // Neutral clean stub lines inside both docs (solid crisp horizontal lines)
  for (const [bx0, by, bx1] of [[23, 52, 53], [92, 52, 122], [23, 102, 49], [92, 102, 118]]) {
    for (let x = bx0; x <= bx1; x++) {
      base[by * S + x] = 2;
      base[(by + 1) * S + x] = 2;
      if ((x & 1) === 0) base[(by + 2) * S + x] = 2;
    }
  }

  function fillDiffBand(x0, y0, x1, y1, isGreen, fade) {
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const edge = (y === y0 || y === y1 || x === x0 || x === x1);
        if (edge) { mask[row + x] = 2; continue; }
        let density;
        if (isGreen) {
          // Green added band: airy crisp diagonal halftone
          density = fade ? 1.5 : 3.8;
          if (((x - y) & 3) === 0 && !fade) density += 2.2;
        } else {
          // Red deleted band: dense dark crosshatch engraving
          density = fade ? 6.2 : 10.6;
          if (((x + y) & 3) === 0 || ((x - y) & 3) === 0) density += fade ? 1.8 : 3.2;
        }
        mask[row + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const diffPulse = 0.5 + 0.5 * Math.sin((t / N) * Math.PI * 2);
    mask.set(base);

    const rFade = diffPulse > 0.55;
    const rShrink = Math.round(diffPulse * 5.2);
    fillDiffBand(23, 64, 62 - rShrink, 73, false, rFade);
    fillDiffBand(23, 80, 58 - rShrink, 91, false, rFade);

    const gExtend = Math.round(diffPulse * 9.5);
    const gBright = diffPulse > 0.5;
    fillDiffBand(92, 64, Math.min(131, 120 + gExtend), 73, true, gBright);
    fillDiffBand(92, 80, Math.min(131, 117 + gExtend), 91, true, gBright);

    for (let i = 0; i < S * S; i++) {
      const v = mask[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return codediff_mono;
}
]);
