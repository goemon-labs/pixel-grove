window.pixelBatch("2311-hi",[
function(){
const promptmagic_hi = (() => {
  // AI自動生成　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function mixCol(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    const r2 = c2 & 255, g2 = (c2 >> 8) & 255, b2 = (c2 >> 16) & 255;
    return rgb(Math.round(r1 + (r2 - r1) * k), Math.round(g1 + (g2 - g1) * k), Math.round(b1 + (b2 - b1) * k));
  }
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1);
      const a = Math.floor(f);
      const b = Math.min(stops.length - 1, a + 1);
      out[i] = mixCol(stops[a], stops[b], f - a);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const WHITE = hex("#ffffff");
  const OUT_D = hex("#0f142e");
  const OUT_B = hex("#183c82");
  const OUT_G = hex("#6c3a0a");
  const SHAFT = makeRamp([hex("#141a38"), hex("#222c5c"), hex("#364684"), hex("#586eb0"), hex("#8fa8e0")], 12);
  const METAL = makeRamp([hex("#5d6e92"), hex("#8ca0c4"), hex("#c2d2ea"), hex("#eef5ff"), hex("#ffffff")], 12);
  const CYAN = makeRamp([hex("#1458b4"), hex("#24a0ee"), hex("#5ed4ff"), hex("#bdf4ff"), hex("#ffffff")], 14);
  const GOLD = makeRamp([hex("#82420a"), hex("#c47214"), hex("#f0ae22"), hex("#ffdc54"), hex("#fff4ab"), hex("#ffffff")], 14);

  const occ = new Uint8Array(S * S);
  const colBuf = new Uint32Array(S * S);
  const partBuf = new Uint8Array(S * S);

  function drawStar4(cx, cy, rx, ry, ramp, part, flash) {
    const x0 = Math.max(4, Math.floor(cx - rx - 2)), x1 = Math.min(S - 5, Math.ceil(cx + rx + 2));
    const y0 = Math.max(4, Math.floor(cy - ry - 2)), y1 = Math.min(S - 5, Math.ceil(cy + ry + 2));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        const ax = Math.abs(dx), ay = Math.abs(dy);
        const d = Math.pow(ax, 0.56) + Math.pow(ay, 0.56);
        if (d > 1.0) continue;
        const r = Math.hypot(dx, dy);
        const lit = (dx < 0 && dy < 0 ? 0.90 : (dx < 0 || dy < 0 ? 0.62 : 0.30)) * (1 - d * 0.35) + flash * 0.30;
        let col = r < 0.24 + flash * 0.16 ? WHITE : ramp[clamp(Math.floor(lit * 13), 0, 13)];
        if (Math.min(ax, ay) < 0.08 && r < 0.85 && (flash > 0.3 || dx <= 0 || dy <= 0)) col = WHITE;
        const i = y * S + x;
        occ[i] = 1; colBuf[i] = col; partBuf[i] = part;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N) * Math.PI * 2;
    occ.fill(0); colBuf.fill(0); partBuf.fill(0); data.fill(0);

    const flick = (t >= 4 && t <= 18) ? Math.sin(((t - 4) / 14) * Math.PI) : 0;
    const x0 = 26, y0 = 130;
    const x1 = 90 + Math.round(flick * 5.2), y1 = 66 - Math.round(flick * 5.6);
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy);
    const ux = dx / len, uy = dy / len, nx = -uy, ny = ux;

    // 1. Slim diagonal magic wand with chrome tip ferrule & pommel ring
    for (let y = 46; y <= 142; y++) {
      for (let x = 14; x <= 104; x++) {
        const rx = x - x0, ry = y - y0;
        const along = rx * ux + ry * uy;
        const perp = rx * nx + ry * ny;
        if (along < -5.2 || along > len + 4.8) continue;
        const w = 8.4 - (Math.max(0, along) / len) * 1.4;
        if (Math.abs(perp) > w) continue;
        const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.05;
        const cy = 0.54 + (perp / w) * 0.42 + dither;
        const i = y * S + x;
        occ[i] = 1; partBuf[i] = 1;
        if (along > len - 17.5) colBuf[i] = METAL[clamp(Math.floor(cy * 11), 0, 11)];
        else if (along < 8.5) colBuf[i] = METAL[clamp(Math.floor((cy * 0.85) * 11), 0, 11)];
        else {
          if (Math.abs(along - (len - 18.0)) < 1.3) colBuf[i] = OUT_D;
          else colBuf[i] = SHAFT[clamp(Math.floor(cy * 11), 0, 11)];
        }
      }
    }

    // 2. Three sequential gemstone 4-point stars
    const f0 = Math.pow(Math.max(0, Math.sin(u + 0.5)), 2);
    const f1 = Math.pow(Math.max(0, Math.sin(u - 1.1)), 2);
    const f2 = Math.pow(Math.max(0, Math.sin(u - 2.6)), 2);
    drawStar4(108 + f0 * 3.2, 49 - f0 * 2.8, 20.5 + f0 * 4.2, 22.5 + f0 * 4.2, CYAN, 2, f0);
    drawStar4(127 + f1 * 2.4, 80 + f1 * 1.8, 14.5 + f1 * 3.8, 16.0 + f1 * 3.8, GOLD, 3, f1);
    drawStar4(78 - f2 * 1.4, 29 - f2 * 2.2, 13.5 + f2 * 3.4, 15.0 + f2 * 3.4, CYAN, 2, f2);

    // Subtle crisp sparkle dust near wand tip
    if (flick > 0.25) {
      for (const [gx, gy, c] of [[94, 57, WHITE], [99, 41, GOLD[10]], [84, 52, CYAN[10]]]) {
        for (let d = -2; d <= 2; d++) {
          occ[gy * S + gx + d] = 2; colBuf[gy * S + gx + d] = d === 0 ? WHITE : c;
          occ[(gy + d) * S + gx] = 2; colBuf[(gy + d) * S + gx] = d === 0 ? WHITE : c;
        }
      }
    }

    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = colBuf[i]; continue; }
        let n = 0;
        if (occ[i - 1] === 1) n = i - 1;
        else if (occ[i + 1] === 1) n = i + 1;
        else if (occ[i - S] === 1) n = i - S;
        else if (occ[i + S] === 1) n = i + S;
        if (!n) continue;
        data[i] = partBuf[n] === 3 ? OUT_G : (partBuf[n] === 2 ? OUT_B : OUT_D);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return promptmagic_hi;
},
function(){
const aibrain_hi = (() => {
  // 学習モデル　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function mixCol(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    const r2 = c2 & 255, g2 = (c2 >> 8) & 255, b2 = (c2 >> 16) & 255;
    return rgb(Math.round(r1 + (r2 - r1) * k), Math.round(g1 + (g2 - g1) * k), Math.round(b1 + (b2 - b1) * k));
  }
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1);
      const a = Math.floor(f);
      const b = Math.min(stops.length - 1, a + 1);
      out[i] = mixCol(stops[a], stops[b], f - a);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const WHITE = hex("#ffffff");
  const OUT_D = hex("#0e1632");
  const OUT_B = hex("#183c82");
  const BLUE = makeRamp([hex("#123694"), hex("#1c5fc8"), hex("#2e92f2"), hex("#66c2ff"), hex("#c2edff"), hex("#ffffff")], 16);
  const CYAN = makeRamp([hex("#1462b8"), hex("#2caef2"), hex("#74e0ff"), hex("#d8f8ff"), hex("#ffffff")], 12);

  const cx = 79.5, cy = 79.5, hexR = 52;
  const nodes = [];
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 3;
    nodes.push([cx + Math.cos(a) * hexR, cy + Math.sin(a) * hexR]);
  }

  // Pre-bake base hexagonal web links & radial spokes
  const webOcc = new Uint8Array(S * S);
  const webCol = new Uint32Array(S * S);
  function bakeSeg(x0, y0, x1, y1, r, ramp) {
    const steps = 90;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps, px = x0 + (x1 - x0) * u, py = y0 + (y1 - y0) * u;
      for (let y = Math.floor(py - r); y <= Math.ceil(py + r); y++) {
        for (let x = Math.floor(px - r); x <= Math.ceil(px + r); x++) {
          const dy = y - py;
          if (Math.hypot(x - px, dy) > r) continue;
          const idx = y * S + x;
          const v = clamp(0.56 - (dy / r) * 0.40, 0, 1);
          webOcc[idx] = 1;
          webCol[idx] = ramp[clamp(Math.floor(v * (ramp.length - 2)), 0, ramp.length - 2)];
        }
      }
    }
  }
  for (let i = 0; i < 6; i++) {
    const a = nodes[i], b = nodes[(i + 1) % 6];
    bakeSeg(a[0], a[1], b[0], b[1], 4.0, BLUE);
  }
  for (let i = 0; i < 6; i++) bakeSeg(cx, cy, nodes[i][0], nodes[i][1], 4.2, CYAN);

  const occ = new Uint8Array(S * S);
  const colBuf = new Uint32Array(S * S);

  function stampNode(nx, ny, rad, glow) {
    for (let y = Math.floor(ny - rad); y <= Math.ceil(ny + rad); y++) {
      for (let x = Math.floor(nx - rad); x <= Math.ceil(nx + rad); x++) {
        const dx = (x - nx) / rad, dy = (y - ny) / rad, r = Math.hypot(dx, dy);
        if (r > 1.0) continue;
        const i = y * S + x;
        const nz = Math.sqrt(Math.max(0.01, 1 - r * r * 0.94));
        const diff = clamp(dx * -0.45 + dy * -0.60 + nz * 0.66, 0, 1);
        const spec = Math.pow(clamp(dx * -0.35 + dy * -0.48 + nz * 0.80, 0, 1), 16);
        let val = 0.14 + diff * 0.66 + spec * 0.30 + (r > 0.86 ? -0.18 : 0) + (bayer[y & 3][x & 3] / 16 - 0.5) * 0.05;
        let col = BLUE[clamp(Math.floor(val * 15), 0, 15)];
        if (glow > 0.18) {
          if (r < 0.38 + glow * 0.28) col = WHITE;
          else if (r < 0.78) col = mixCol(col, CYAN[9], glow * 0.85);
        } else if (Math.hypot(dx + 0.32, dy + 0.34) < 0.22) col = WHITE;
        occ[i] = 1; colBuf[i] = col;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = t / N;
    occ.set(webOcc); colBuf.set(webCol); data.fill(0);

    // Radial cyan-white energy pulses along spokes
    for (let i = 0; i < 6; i++) {
      const lp = (p - i / 6 + 2) % 1;
      if (lp < 0.48) {
        const dist = lp / 0.48;
        const sx0 = cx + (nodes[i][0] - cx) * Math.max(0, dist - 0.24);
        const sy0 = cy + (nodes[i][1] - cy) * Math.max(0, dist - 0.24);
        const px = cx + (nodes[i][0] - cx) * dist;
        const py = cy + (nodes[i][1] - cy) * dist;
        for (let k = 0; k <= 18; k++) {
          const u = k / 18;
          const tx = sx0 + (px - sx0) * u, ty = sy0 + (py - sy0) * u;
          const rad = u > 0.75 ? 5.2 : 3.6;
          const col = u > 0.65 ? WHITE : CYAN[8];
          for (let y = Math.floor(ty - rad); y <= Math.ceil(ty + rad); y++) {
            for (let x = Math.floor(tx - rad); x <= Math.ceil(tx + rad); x++) {
              if (Math.hypot(x - tx, y - ty) <= rad) {
                const idx = y * S + x; occ[idx] = 1; colBuf[idx] = col;
              }
            }
          }
        }
      }
    }

    for (let i = 0; i < 6; i++) {
      const lp = (p - i / 6 + 2) % 1;
      const glow = (lp >= 0.44 && lp < 0.72) ? Math.sin(((lp - 0.44) / 0.28) * Math.PI) : 0;
      stampNode(nodes[i][0], nodes[i][1], 14.2, glow);
    }
    const cGlow = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(p * Math.PI * 4));
    stampNode(cx, cy, 20.5, cGlow);

    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = colBuf[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = y > 100 ? OUT_D : OUT_B;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return aibrain_hi;
},
function(){
const voiceprompt_hi = (() => {
  // 音声入力指示　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function mixCol(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    const r2 = c2 & 255, g2 = (c2 >> 8) & 255, b2 = (c2 >> 16) & 255;
    return rgb(Math.round(r1 + (r2 - r1) * k), Math.round(g1 + (g2 - g1) * k), Math.round(b1 + (b2 - b1) * k));
  }
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1);
      const a = Math.floor(f);
      const b = Math.min(stops.length - 1, a + 1);
      out[i] = mixCol(stops[a], stops[b], f - a);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rrSDF(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const bx = (x1 - x0) * 0.5 - r, by = (y1 - y0) * 0.5 - r;
    const qx = Math.abs(x - cx) - bx, qy = Math.abs(y - cy) - by;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const WHITE = hex("#ffffff");
  const OUT_D = hex("#0e1830");
  const OUT_B = hex("#183e82");
  const OUT_G = hex("#7a4208");
  const CYAN = makeRamp([hex("#124ea8"), hex("#1c8ede"), hex("#46c4ff"), hex("#9ceaff"), hex("#ffffff")], 16);
  const GOLD = makeRamp([hex("#82420a"), hex("#c47214"), hex("#f0ae22"), hex("#ffdc54"), hex("#fff4ab"), hex("#ffffff")], 14);

  const occ = new Uint8Array(S * S);
  const colBuf = new Uint32Array(S * S);
  const partBuf = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N) * Math.PI * 2;
    occ.fill(0); colBuf.fill(0); partBuf.fill(0); data.fill(0);

    const xs = [26, 54, 82, 110];
    const baseH = [28, 52, 38, 24];
    const phases = [0.2, 1.3, 2.5, 3.8];
    const cy = 89;

    // 1. Four glossy 3D cylindrical vertical cyan waveform bars
    for (let i = 0; i < 4; i++) {
      const wave = 0.5 + 0.5 * Math.sin(u * 2 + phases[i]);
      const halfH = Math.round(baseH[i] * 0.58 + wave * 22.5);
      const x0 = xs[i], x1 = xs[i] + 17;
      const y0 = Math.max(28, cy - halfH), y1 = Math.min(139, cy + halfH);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          if (rrSDF(x, y, x0, y0, x1, y1, 8.2) > 0) continue;
          const nx = (x - (x0 + 8.5)) / 8.5;
          const ny = (y - (y0 + y1) * 0.5) / Math.max(1, (y1 - y0) * 0.5);
          const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.05;
          let v = 0.56 - nx * 0.42 - ny * 0.14 + dither;
          if (y <= y0 + 7) v += 0.20;
          if (y >= y1 - 8) v -= 0.24;
          let col = CYAN[clamp(Math.floor(v * 15), 0, 15)];
          if (x >= x0 + 3 && x <= x0 + 5 && y >= y0 + 6 && y <= y1 - 10) col = mixCol(col, WHITE, 0.55);
          const idx = y * S + x;
          occ[idx] = 1; colBuf[idx] = col; partBuf[idx] = 1;
        }
      }
    }

    // 2. Faceted golden 4-point star twinkling at upper-right
    const sFlash = Math.pow(Math.max(0, Math.sin(u * 2 + 0.8)), 2);
    const sCx = 126, sCy = 39, sRx = 18.0 + sFlash * 4.5, sRy = 19.5 + sFlash * 4.8;
    for (let y = Math.floor(sCy - sRy - 2); y <= Math.ceil(sCy + sRy + 2); y++) {
      for (let x = Math.floor(sCx - sRx - 2); x <= Math.ceil(sCx + sRx + 2); x++) {
        if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) continue;
        const dx = (x - sCx) / sRx, dy = (y - sCy) / sRy;
        const d = Math.pow(Math.abs(dx), 0.55) + Math.pow(Math.abs(dy), 0.55);
        if (d > 1.0) continue;
        const r = Math.hypot(dx, dy);
        const lit = (dx < 0 && dy < 0 ? 0.90 : (dx < 0 || dy < 0 ? 0.62 : 0.28)) * (1 - d * 0.32) + sFlash * 0.28;
        let col = r < 0.26 + sFlash * 0.16 ? WHITE : GOLD[clamp(Math.floor(lit * 13), 0, 13)];
        const idx = y * S + x;
        occ[idx] = 1; colBuf[idx] = col; partBuf[idx] = 2;
      }
    }

    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = colBuf[i]; continue; }
        let n = 0;
        if (occ[i - 1]) n = i - 1;
        else if (occ[i + 1]) n = i + 1;
        else if (occ[i - S]) n = i - S;
        else if (occ[i + S]) n = i + S;
        if (!n) continue;
        data[i] = partBuf[n] === 2 ? OUT_G : (y > 110 ? OUT_D : OUT_B);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return voiceprompt_hi;
},
function(){
const contextmemory_hi = (() => {
  // 記憶コンテキスト　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function mixCol(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    const r2 = c2 & 255, g2 = (c2 >> 8) & 255, b2 = (c2 >> 16) & 255;
    return rgb(Math.round(r1 + (r2 - r1) * k), Math.round(g1 + (g2 - g1) * k), Math.round(b1 + (b2 - b1) * k));
  }
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1);
      const a = Math.floor(f);
      const b = Math.min(stops.length - 1, a + 1);
      out[i] = mixCol(stops[a], stops[b], f - a);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rrSDF(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const bx = (x1 - x0) * 0.5 - r, by = (y1 - y0) * 0.5 - r;
    const qx = Math.abs(x - cx) - bx, qy = Math.abs(y - cy) - by;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const WHITE = hex("#ffffff");
  const OUT_D = hex("#0f1936");
  const BLUE = makeRamp([hex("#123694"), hex("#1c5fc8"), hex("#2e92f2"), hex("#66c2ff"), hex("#c2edff"), hex("#ffffff")], 16);
  const PAPER = makeRamp([hex("#748ab4"), hex("#a2b6d8"), hex("#ccd8ee"), hex("#e8effa"), hex("#f7faff"), hex("#ffffff")], 14);
  const BAR_ON_W = hex("#3a98ee");
  const BAR_ON_B = hex("#a4e2ff");

  function drawCard(cx, cy, w, h, isBlue, gleam) {
    const x0 = Math.round(cx - w / 2), x1 = x0 + w - 1;
    const y0 = Math.round(cy - h / 2), y1 = y0 + h - 1;
    const ramp = isBlue ? BLUE : PAPER;
    const rMax = ramp.length - 1;

    // Soft dark drop shadow / crisp separator behind card so overlapping cards read crisply
    for (let y = y0 - 2; y <= y1 + 3; y++) {
      for (let x = x0 - 2; x <= x1 + 3; x++) {
        if (x < 3 || x >= S - 3 || y < 3 || y >= S - 3) continue;
        const d = rrSDF(x, y, x0 - 2, y0 - 2, x1 + 2, y1 + 2, 14);
        if (d <= 0) data[y * S + x] = OUT_D;
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = rrSDF(x, y, x0, y0, x1, y1, 12);
        if (d > 0) continue;
        const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.05;
        const py = (y - y0) / (y1 - y0);
        let v = (isBlue ? 0.58 : 0.78) - py * 0.34 + dither;
        if (y <= y0 + 6) v = gleam > 0.3 ? 1.0 : v + 0.24;
        if (y >= y1 - 8) v -= 0.28;
        else if (x >= x1 - 5) v -= 0.16;
        else if (x <= x0 + 4) v += 0.12;
        let col = ramp[clamp(Math.floor(v * rMax), 0, rMax)];
        // Diagonal specular gleam flash when rising to front
        if (gleam > 0.35 && Math.abs((x - x0) + (y - y0) - gleam * 105) < 10) {
          col = mixCol(col, WHITE, 0.85);
        }
        data[y * S + x] = col;
      }
    }
    // Abstract minimal rounded memory accent bars (no text)
    const barCol = isBlue ? BAR_ON_B : BAR_ON_W;
    const bars = [[x0 + 14, y0 + 21, x1 - 19], [x0 + 14, y0 + 37, x1 - 28], [x0 + 14, y0 + 53, x1 - 14]];
    for (const [bx0, by, bx1] of bars) {
      if (by + 5 < y1 - 10) {
        for (let y = by; y <= by + 5; y++) {
          for (let x = bx0; x <= bx1; x++) {
            if (rrSDF(x, y, bx0, by, bx1, by + 5, 2.5) <= 0) {
              data[y * S + x] = y <= by + 1 ? mixCol(barCol, WHITE, gleam > 0.4 ? 0.85 : 0.35) : barCol;
            }
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.fill(0);

    const slots = [
      { cx: 101, cy: 54, w: 76, h: 72 },
      { cx: 80, cy: 78, w: 80, h: 76 },
      { cx: 59, cy: 101, w: 84, h: 80 }
    ];
    const cardIsBlue = [true, false, true];
    const step = Math.floor(t / 16);
    const local = (t % 16) / 16;
    const ease = local < 0.7 ? 0.5 * (1 - Math.cos((local / 0.7) * Math.PI)) : 1;

    const list = [];
    for (let i = 0; i < 3; i++) {
      const curSlot = (i + step) % 3, nxtSlot = (curSlot + 1) % 3;
      const a = slots[curSlot], b = slots[nxtSlot];
      let cx = a.cx + (b.cx - a.cx) * ease;
      let cy = a.cy + (b.cy - a.cy) * ease;
      const w = a.w + (b.w - a.w) * ease;
      const h = a.h + (b.h - a.h) * ease;
      let depth = curSlot + (nxtSlot - curSlot) * ease;
      let gleam = 0;
      if (curSlot === 2) {
        cx += Math.sin(ease * Math.PI) * 12;
        cy -= Math.sin(ease * Math.PI) * 9;
        depth = ease < 0.5 ? 2.5 : -0.5;
      } else if (curSlot === 1) {
        gleam = ease > 0.35 ? Math.sin(((ease - 0.35) / 0.65) * Math.PI) : 0;
        depth = 1.0 + ease * 1.1;
      } else {
        depth = ease;
      }
      list.push({ depth, cx, cy, w, h, isBlue: cardIsBlue[i], gleam });
    }
    list.sort((a, b) => a.depth - b.depth);
    for (const c of list) drawCard(c.cx, c.cy, Math.round(c.w), Math.round(c.h), c.isBlue, c.gleam);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return contextmemory_hi;
},
function(){
const tokenmeter_hi = (() => {
  // 使用量メーター　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function mixCol(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    const r2 = c2 & 255, g2 = (c2 >> 8) & 255, b2 = (c2 >> 16) & 255;
    return rgb(Math.round(r1 + (r2 - r1) * k), Math.round(g1 + (g2 - g1) * k), Math.round(b1 + (b2 - b1) * k));
  }
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1);
      const a = Math.floor(f);
      const b = Math.min(stops.length - 1, a + 1);
      out[i] = mixCol(stops[a], stops[b], f - a);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const WHITE = hex("#ffffff");
  const OUT_D = hex("#0d1226");
  const OUT_L = hex("#3b4c80");
  const BEZEL = makeRamp([hex("#151c38"), hex("#26325e"), hex("#3e508c"), hex("#6c82be"), hex("#b2c4eb")], 12);
  const DIAL = makeRamp([hex("#0b1024"), hex("#121936"), hex("#1a2448")], 6);
  const GREEN_DIM = hex("#167640"), GREEN_ON = hex("#36de70"), GREEN_HI = hex("#b4ffc4");
  const YEL_DIM = hex("#9f7814"), YEL_ON = hex("#f8d22e"), YEL_HI = hex("#fff7ae");
  const ORA_DIM = hex("#9c4212"), ORA_ON = hex("#fb8224"), ORA_HI = hex("#ffd488");
  const NEEDLE_L = hex("#ffffff"), NEEDLE_R = hex("#b6c6e4");

  const cx = 79, cy = 112, outerR = 67, bandOut = 57.5, bandIn = 34.0;
  // Pre-bake dark bezel frame & dial recess
  const baseBuf = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);
  for (let y = 38; y <= 130; y++) {
    for (let x = 8; x <= 151; x++) {
      const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy);
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.05;
      const i = y * S + x;
      if (dy <= 0 && r <= outerR) {
        baseOcc[i] = 1;
        if (r > bandOut + 1.5) {
          const lit = clamp(0.55 - (dx * 0.35 + dy * 0.72) / outerR * 0.55 + dither, 0, 1);
          baseBuf[i] = BEZEL[clamp(Math.floor(lit * 11), 0, 11)];
        } else {
          const dv = clamp(0.35 + (r / bandOut) * 0.45 + dither * 0.5, 0, 1);
          baseBuf[i] = DIAL[clamp(Math.floor(dv * 5), 0, 5)];
        }
      } else if (dy > 0 && dy <= 14 && Math.abs(dx) <= outerR - 1.5) {
        baseOcc[i] = 1;
        const bv = dy <= 3 ? 0.78 : (dy >= 10 ? 0.14 : 0.42);
        baseBuf[i] = BEZEL[clamp(Math.floor(bv * 11), 0, 11)];
      }
    }
  }
  const outlineBuf = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (baseOcc[i]) { outlineBuf[i] = baseBuf[i]; continue; }
      if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - S] || baseOcc[i + S]) {
        outlineBuf[i] = y > 102 ? OUT_D : OUT_L;
      }
    }
  }
  for (let y = 2; y < S - 2; y++) {
    for (let x = 2; x < S - 2; x++) {
      const i = y * S + x;
      if (!outlineBuf[i] && y > 110 && baseOcc[i - S] && !baseOcc[i + S]) outlineBuf[i] = OUT_D;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 16) % N) / N;
    const val = p < 0.62 ? 0.5 * (1 - Math.cos((p / 0.62) * Math.PI)) : 0.5 * (1 + Math.cos(((p - 0.62) / 0.38) * Math.PI));
    data.set(outlineBuf);

    // Three vivid curved color bands (green / yellow / orange) lighting as needle sweeps past
    for (let y = 48; y <= 112; y++) {
      for (let x = 16; x <= 143; x++) {
        const dx = x - cx, dy = y - cy;
        if (dy > 0) continue;
        const r = Math.hypot(dx, dy);
        if (r < bandIn || r > bandOut) continue;
        const angNorm = 1 - Math.atan2(-dy, dx) / Math.PI;
        const i = y * S + x;
        if (Math.abs(angNorm - 0.333) < 0.016 || Math.abs(angNorm - 0.666) < 0.016) {
          data[i] = OUT_D;
          continue;
        }
        const active = val >= angNorm - 0.06;
        let dim, on, hi;
        if (angNorm < 0.333) { dim = GREEN_DIM; on = GREEN_ON; hi = GREEN_HI; }
        else if (angNorm < 0.666) { dim = YEL_DIM; on = YEL_ON; hi = YEL_HI; }
        else { dim = ORA_DIM; on = ORA_ON; hi = ORA_HI; }
        let col = active ? on : dim;
        if (r > bandOut - 5.5) col = active ? hi : mixCol(dim, on, 0.45);
        else if (r < bandIn + 4.5) col = mixCol(col, OUT_D, 0.32);
        data[i] = col;
      }
    }

    // Beveled white pointer needle with crisp dark backing border
    const nAng = Math.PI - val * (Math.PI - 0.24) - 0.12;
    const ux = Math.cos(nAng), uy = -Math.sin(nAng), nx = -uy, ny = ux;
    const nLen = 51;
    for (let y = 46; y <= 122; y++) {
      for (let x = 22; x <= 136; x++) {
        const rx = x - cx, ry = y - cy;
        const along = rx * ux + ry * uy;
        const perp = rx * nx + ry * ny;
        if (along < -5 || along > nLen + 3) continue;
        const hwOut = (1 - Math.max(0, along) / (nLen + 3.5)) * 7.4 + 2.8;
        if (Math.abs(perp) <= hwOut) {
          const i = y * S + x;
          data[i] = OUT_D;
          const hw = (1 - Math.max(0, along) / nLen) * 5.6 + 1.2;
          if (along >= -2 && along <= nLen && Math.abs(perp) <= hw) {
            data[i] = perp > 1.2 ? NEEDLE_R : NEEDLE_L;
          }
        }
      }
    }

    // Central glossy metallic pivot hub cap
    for (let dy = -15; dy <= 15; dy++) {
      for (let dx = -15; dx <= 15; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 14.8) continue;
        const i = (cy + dy) * S + (cx + dx);
        if (d > 12.0) data[i] = OUT_D;
        else if (d > 7.6) data[i] = BEZEL[clamp(Math.floor((0.55 - dy / 14) * 11), 0, 11)];
        else data[i] = dx < 0 && dy < 0 ? WHITE : (dy > 2 ? NEEDLE_R : NEEDLE_L);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tokenmeter_hi;
},
function(){
const branchfork_hi = (() => {
  // ブランチ分岐　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function mixCol(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return rgb(Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k), Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k), Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k));
  }
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1), a = Math.floor(f), b = Math.min(stops.length - 1, a + 1);
      out[i] = mixCol(stops[a], stops[b], f - a);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const WHITE = hex("#ffffff");
  const OUT_D = hex("#0c182e");
  const OUT_B = hex("#183c82");
  const OUT_G = hex("#0d4628");
  const BLUE = makeRamp([hex("#123694"), hex("#1c5fc8"), hex("#2e92f2"), hex("#66c2ff"), hex("#c2edff"), hex("#ffffff")], 16);
  const GREEN = makeRamp([hex("#0b4626"), hex("#157e44"), hex("#24b862"), hex("#54e488"), hex("#aefac2"), hex("#ffffff")], 16);

  function branchPt(u) {
    const x0 = 47, y0 = 120, x1 = 47, y1 = 71, x2 = 115, y2 = 96, x3 = 115, y3 = 49;
    const iu = 1 - u;
    return [
      iu * iu * iu * x0 + 3 * iu * iu * u * x1 + 3 * iu * u * u * x2 + u * u * u * x3,
      iu * iu * iu * y0 + 3 * iu * iu * u * y1 + 3 * iu * u * u * y2 + u * u * u * y3
    ];
  }

  const baseOcc = new Uint8Array(S * S);
  const baseCol = new Uint32Array(S * S);
  const basePart = new Uint8Array(S * S);

  for (let y = 39; y <= 120; y++) {
    for (let x = 40; x <= 54; x++) {
      const i = y * S + x, nx = (x - 47) / 7;
      const v = clamp(0.56 - nx * 0.42 + (bayer[y & 3][x & 3] / 16 - 0.5) * 0.04, 0, 1);
      baseOcc[i] = 1; baseCol[i] = BLUE[clamp(Math.floor(v * 14), 0, 14)]; basePart[i] = 1;
    }
  }
  for (let i = 0; i <= 180; i++) {
    const [px, py] = branchPt(i / 180);
    for (let y = Math.floor(py - 7.3); y <= Math.ceil(py + 7.3); y++) {
      for (let x = Math.floor(px - 7.3); x <= Math.ceil(px + 7.3); x++) {
        const dy = y - py;
        if (Math.hypot(x - px, dy) > 7.3) continue;
        const idx = y * S + x;
        const v = clamp(0.56 - (dy / 7.3) * 0.42, 0, 1);
        baseOcc[idx] = 1; baseCol[idx] = GREEN[clamp(Math.floor(v * 14), 0, 14)]; basePart[idx] = 2;
      }
    }
  }

  const occ = new Uint8Array(S * S);
  const colBuf = new Uint32Array(S * S);
  const partBuf = new Uint8Array(S * S);

  function stampNode(cx, cy, rad, ramp, part, glow) {
    for (let y = Math.floor(cy - rad); y <= Math.ceil(cy + rad); y++) {
      for (let x = Math.floor(cx - rad); x <= Math.ceil(cx + rad); x++) {
        const dx = (x - cx) / rad, dy = (y - cy) / rad, r = Math.hypot(dx, dy);
        if (r > 1.0) continue;
        const i = y * S + x;
        const nz = Math.sqrt(Math.max(0.01, 1 - r * r * 0.94));
        const diff = clamp(dx * -0.45 + dy * -0.60 + nz * 0.66, 0, 1);
        const spec = Math.pow(clamp(dx * -0.35 + dy * -0.48 + nz * 0.80, 0, 1), 16);
        let val = 0.14 + diff * 0.66 + spec * 0.30 + (r > 0.86 ? -0.18 : 0) + (bayer[y & 3][x & 3] / 16 - 0.5) * 0.05;
        let col = ramp[clamp(Math.floor(val * 15), 0, 15)];
        if (glow > 0.18) {
          if (r < 0.36 + glow * 0.28) col = WHITE;
          else if (r < 0.78) col = mixCol(col, ramp[13], glow * 0.85);
        } else if (Math.hypot(dx + 0.32, dy + 0.34) < 0.22) col = WHITE;
        occ[i] = 1; colBuf[i] = col; partBuf[i] = part;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 22) % N) / N;
    occ.set(baseOcc); colBuf.set(baseCol); partBuf.set(basePart); data.fill(0);

    const botGlow = p < 0.16 ? 1 - p / 0.16 : 0;
    const rightGlow = (p >= 0.68 && p < 0.96) ? Math.sin(((p - 0.68) / 0.28) * Math.PI) : 0;

    if (p >= 0.06 && p <= 0.72) {
      const u = (p - 0.06) / 0.66;
      for (let lag = 0; lag < 16; lag++) {
        const lu = Math.max(0, u - lag * 0.012);
        const [px, py] = branchPt(lu);
        const rad = lag < 5 ? 5.8 : 4.0;
        const col = lag < 6 ? WHITE : GREEN[12];
        for (let y = Math.floor(py - rad); y <= Math.ceil(py + rad); y++) {
          for (let x = Math.floor(px - rad); x <= Math.ceil(px + rad); x++) {
            const i = y * S + x;
            if (Math.hypot(x - px, y - py) <= rad && occ[i]) colBuf[i] = col;
          }
        }
      }
    }
    if (rightGlow > 0.32) {
      for (const [gx, gy] of [[115, 22], [139, 32], [142, 49]]) {
        for (let d = -2; d <= 2; d++) {
          occ[gy * S + gx + d] = 2; colBuf[gy * S + gx + d] = d === 0 ? WHITE : GREEN[11];
          occ[(gy + d) * S + gx] = 2; colBuf[(gy + d) * S + gx] = d === 0 ? WHITE : GREEN[11];
        }
      }
    }

    stampNode(47, 39, 20.2, BLUE, 1, 0);
    stampNode(47, 120, 20.2, BLUE, 1, botGlow);
    stampNode(115, 48, 20.2, GREEN, 2, rightGlow);

    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = colBuf[i]; continue; }
        let n = 0;
        if (occ[i - 1] === 1) n = i - 1;
        else if (occ[i + 1] === 1) n = i + 1;
        else if (occ[i - S] === 1) n = i - S;
        else if (occ[i + S] === 1) n = i + S;
        if (!n) continue;
        data[i] = y > 108 ? OUT_D : (partBuf[n] === 1 ? OUT_B : OUT_G);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return branchfork_hi;
},
function(){
const branchmerge_hi = (() => {
  // ブランチ合流　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function mixCol(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return rgb(Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k), Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k), Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k));
  }
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1), a = Math.floor(f), b = Math.min(stops.length - 1, a + 1);
      out[i] = mixCol(stops[a], stops[b], f - a);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const WHITE = hex("#ffffff");
  const OUT_D = hex("#0c182e");
  const OUT_B = hex("#183c82");
  const OUT_G = hex("#0d4628");
  const BLUE = makeRamp([hex("#123694"), hex("#1c5fc8"), hex("#2e92f2"), hex("#66c2ff"), hex("#c2edff"), hex("#ffffff")], 16);
  const GREEN = makeRamp([hex("#0b4626"), hex("#157e44"), hex("#24b862"), hex("#54e488"), hex("#aefac2"), hex("#ffffff")], 16);

  function leftPt(u) { return [47, 120 - u * 81]; }
  function rightPt(u) {
    const x0 = 115, y0 = 118, x1 = 115, y1 = 68, x2 = 47, y2 = 90, x3 = 47, y3 = 39;
    const iu = 1 - u;
    return [
      iu * iu * iu * x0 + 3 * iu * iu * u * x1 + 3 * iu * u * u * x2 + u * u * u * x3,
      iu * iu * iu * y0 + 3 * iu * iu * u * y1 + 3 * iu * u * u * y2 + u * u * u * y3
    ];
  }

  const baseOcc = new Uint8Array(S * S);
  const baseCol = new Uint32Array(S * S);
  const basePart = new Uint8Array(S * S);

  for (let y = 39; y <= 120; y++) {
    for (let x = 40; x <= 54; x++) {
      const i = y * S + x, nx = (x - 47) / 7;
      const v = clamp(0.56 - nx * 0.42 + (bayer[y & 3][x & 3] / 16 - 0.5) * 0.04, 0, 1);
      baseOcc[i] = 1; baseCol[i] = BLUE[clamp(Math.floor(v * 14), 0, 14)]; basePart[i] = 1;
    }
  }
  for (let i = 0; i <= 180; i++) {
    const [px, py] = rightPt(i / 180);
    for (let y = Math.floor(py - 7.3); y <= Math.ceil(py + 7.3); y++) {
      for (let x = Math.floor(px - 7.3); x <= Math.ceil(px + 7.3); x++) {
        const dy = y - py;
        if (Math.hypot(x - px, dy) > 7.3) continue;
        const idx = y * S + x;
        const v = clamp(0.56 - (dy / 7.3) * 0.42, 0, 1);
        baseOcc[idx] = 1; baseCol[idx] = GREEN[clamp(Math.floor(v * 14), 0, 14)]; basePart[idx] = 2;
      }
    }
  }

  const occ = new Uint8Array(S * S);
  const colBuf = new Uint32Array(S * S);
  const partBuf = new Uint8Array(S * S);

  function stampNode(cx, cy, rad, ramp, part, glow) {
    for (let y = Math.floor(cy - rad); y <= Math.ceil(cy + rad); y++) {
      for (let x = Math.floor(cx - rad); x <= Math.ceil(cx + rad); x++) {
        const dx = (x - cx) / rad, dy = (y - cy) / rad, r = Math.hypot(dx, dy);
        if (r > 1.0) continue;
        const i = y * S + x;
        const nz = Math.sqrt(Math.max(0.01, 1 - r * r * 0.94));
        const diff = clamp(dx * -0.45 + dy * -0.60 + nz * 0.66, 0, 1);
        const spec = Math.pow(clamp(dx * -0.35 + dy * -0.48 + nz * 0.80, 0, 1), 16);
        let val = 0.14 + diff * 0.66 + spec * 0.30 + (r > 0.86 ? -0.18 : 0) + (bayer[y & 3][x & 3] / 16 - 0.5) * 0.05;
        let col = ramp[clamp(Math.floor(val * 15), 0, 15)];
        if (glow > 0.18) {
          if (r < 0.36 + glow * 0.28) col = WHITE;
          else if (r < 0.78) col = mixCol(col, ramp[13], glow * 0.85);
        } else if (Math.hypot(dx + 0.32, dy + 0.34) < 0.22) col = WHITE;
        occ[i] = 1; colBuf[i] = col; partBuf[i] = part;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 20) % N) / N;
    occ.set(baseOcc); colBuf.set(baseCol); partBuf.set(basePart); data.fill(0);

    const topGlow = (p >= 0.64 && p < 0.96) ? Math.sin(((p - 0.64) / 0.32) * Math.PI) : 0;

    if (p >= 0.06 && p <= 0.68) {
      const u = (p - 0.06) / 0.62;
      for (let lag = 0; lag < 15; lag++) {
        const lu = Math.max(0, u - lag * 0.013);
        const rad = lag < 5 ? 5.8 : 4.0;
        for (const [fn, tailCol] of [[leftPt, BLUE[12]], [rightPt, GREEN[12]]]) {
          const [px, py] = fn(lu);
          const col = lag < 6 ? WHITE : tailCol;
          for (let y = Math.floor(py - rad); y <= Math.ceil(py + rad); y++) {
            for (let x = Math.floor(px - rad); x <= Math.ceil(px + rad); x++) {
              const i = y * S + x;
              if (Math.hypot(x - px, y - py) <= rad && occ[i]) colBuf[i] = col;
            }
          }
        }
      }
    }
    if (topGlow > 0.32) {
      for (const [gx, gy, c] of [[47, 11, WHITE], [21, 21, BLUE[11]], [73, 21, GREEN[11]]]) {
        for (let d = -2; d <= 2; d++) {
          occ[gy * S + gx + d] = 2; colBuf[gy * S + gx + d] = d === 0 ? WHITE : c;
          occ[(gy + d) * S + gx] = 2; colBuf[(gy + d) * S + gx] = d === 0 ? WHITE : c;
        }
      }
    }

    stampNode(47, 120, 20.2, BLUE, 1, 0);
    stampNode(115, 118, 20.2, GREEN, 2, 0);
    stampNode(47, 39, 21.6, BLUE, 1, topGlow);

    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = colBuf[i]; continue; }
        let n = 0;
        if (occ[i - 1] === 1) n = i - 1;
        else if (occ[i + 1] === 1) n = i + 1;
        else if (occ[i - S] === 1) n = i - S;
        else if (occ[i + S] === 1) n = i + S;
        if (!n) continue;
        data[i] = y > 108 ? OUT_D : (partBuf[n] === 1 ? OUT_B : OUT_G);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return branchmerge_hi;
},
function(){
const mergerequest_hi = (() => {
  // 変更統合リクエスト　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function mixCol(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return rgb(Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k), Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k), Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k));
  }
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1), a = Math.floor(f), b = Math.min(stops.length - 1, a + 1);
      out[i] = mixCol(stops[a], stops[b], f - a);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const WHITE = hex("#ffffff");
  const OUT_D = hex("#0c182e");
  const OUT_B = hex("#183c82");
  const OUT_G = hex("#0d4628");
  const BLUE = makeRamp([hex("#123694"), hex("#1c5fc8"), hex("#2e92f2"), hex("#66c2ff"), hex("#c2edff"), hex("#ffffff")], 16);
  const GREEN = makeRamp([hex("#0b4626"), hex("#157e44"), hex("#24b862"), hex("#54e488"), hex("#aefac2"), hex("#ffffff")], 16);

  function arrowPath(u) {
    if (u < 0.44) return [115, 118 - (u / 0.44) * 56];
    if (u < 0.74) {
      const ang = ((u - 0.44) / 0.30) * (Math.PI / 2);
      return [91 + Math.cos(ang) * 24, 62 - Math.sin(ang) * 24];
    }
    return [91 - ((u - 0.74) / 0.26) * 25, 38];
  }

  const baseOcc = new Uint8Array(S * S);
  const baseCol = new Uint32Array(S * S);
  const basePart = new Uint8Array(S * S);
  for (let y = 38; y <= 120; y++) {
    for (let x = 38; x <= 52; x++) {
      const i = y * S + x, nx = (x - 45) / 7;
      baseOcc[i] = 1; baseCol[i] = BLUE[clamp(Math.floor((0.56 - nx * 0.42) * 14), 0, 14)]; basePart[i] = 1;
    }
  }

  const occ = new Uint8Array(S * S);
  const colBuf = new Uint32Array(S * S);
  const partBuf = new Uint8Array(S * S);

  function stampNode(cx, cy, rad, ramp, part, glow) {
    for (let y = Math.floor(cy - rad); y <= Math.ceil(cy + rad); y++) {
      for (let x = Math.floor(cx - rad); x <= Math.ceil(cx + rad); x++) {
        const dx = (x - cx) / rad, dy = (y - cy) / rad, r = Math.hypot(dx, dy);
        if (r > 1.0) continue;
        const i = y * S + x;
        const nz = Math.sqrt(Math.max(0.01, 1 - r * r * 0.94));
        const diff = clamp(dx * -0.45 + dy * -0.60 + nz * 0.66, 0, 1);
        const spec = Math.pow(clamp(dx * -0.35 + dy * -0.48 + nz * 0.80, 0, 1), 16);
        let val = 0.14 + diff * 0.66 + spec * 0.30 + (r > 0.86 ? -0.18 : 0) + (bayer[y & 3][x & 3] / 16 - 0.5) * 0.05;
        let col = ramp[clamp(Math.floor(val * 15), 0, 15)];
        if (glow > 0.22) {
          if (r < 0.40 + glow * 0.26) col = WHITE;
          else if (r < 0.78) col = mixCol(col, ramp[13], glow * 0.85);
        } else if (Math.hypot(dx + 0.32, dy + 0.34) < 0.22) col = WHITE;
        occ[i] = 1; colBuf[i] = col; partBuf[i] = part;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 28) % N) / N;
    occ.set(baseOcc); colBuf.set(baseCol); partBuf.set(basePart); data.fill(0);

    let ext = 1.0, nodeGlow = 0;
    if (p < 0.45) ext = 0.52 + 0.48 * (p / 0.45);
    else if (p < 0.78) nodeGlow = Math.sin(((p - 0.45) / 0.33) * Math.PI);
    else ext = 1.0 - 0.48 * ((p - 0.78) / 0.22);

    const shaftMax = Math.max(0.1, ext - 0.08);
    const steps = 150;
    for (let i = 0; i <= Math.floor(steps * shaftMax); i++) {
      const [px, py] = arrowPath(i / steps);
      for (let y = Math.floor(py - 7.1); y <= Math.ceil(py + 7.1); y++) {
        for (let x = Math.floor(px - 7.1); x <= Math.ceil(px + 7.1); x++) {
          const dx = x - px, dy = y - py;
          if (Math.hypot(dx, dy) > 7.1) continue;
          const idx = y * S + x;
          let v = 0.56 - (dx * 0.24 + dy * 0.36) / 7.1;
          if (nodeGlow > 0.55 && i > steps * 0.7) v += 0.32 * nodeGlow;
          occ[idx] = 1; colBuf[idx] = GREEN[clamp(Math.floor(v * 15), 0, 15)]; partBuf[idx] = 2;
        }
      }
    }
    if (ext > 0.68) {
      const [tx, ty] = arrowPath(ext);
      const ax = Math.round(tx), ay = Math.round(ty);
      for (let d = 0; d <= 15; d++) {
        const px = ax + d;
        for (let dy = -d; dy <= d; dy++) {
          if (px >= 4 && px < S - 4 && ay + dy >= 4 && ay + dy < S - 4) {
            const idx = (ay + dy) * S + px;
            const v = nodeGlow > 0.6 ? 0.90 : clamp(0.62 - (dy / 14) * 0.45, 0, 1);
            occ[idx] = 1; colBuf[idx] = GREEN[clamp(Math.floor(v * 15), 0, 15)]; partBuf[idx] = 2;
          }
        }
      }
    }

    stampNode(45, 120, 19.3, BLUE, 1, 0);
    stampNode(115, 118, 19.3, GREEN, 2, 0);
    stampNode(45, 39, 19.8, BLUE, 1, nodeGlow);

    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = colBuf[i]; continue; }
        let n = 0;
        if (occ[i - 1]) n = i - 1;
        else if (occ[i + 1]) n = i + 1;
        else if (occ[i - S]) n = i - S;
        else if (occ[i + S]) n = i + S;
        if (!n) continue;
        data[i] = y > 108 ? OUT_D : (partBuf[n] === 1 ? OUT_B : OUT_G);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mergerequest_hi;
},
function(){
const commitnode_hi = (() => {
  // 変更コミット　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function mixCol(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return rgb(Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k), Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k), Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k));
  }
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1), a = Math.floor(f), b = Math.min(stops.length - 1, a + 1);
      out[i] = mixCol(stops[a], stops[b], f - a);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rrSDF(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const bx = (x1 - x0) * 0.5 - r, by = (y1 - y0) * 0.5 - r;
    const qx = Math.abs(x - cx) - bx, qy = Math.abs(y - cy) - by;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const WHITE = hex("#ffffff");
  const OUT_D = hex("#0c162e");
  const OUT_B = hex("#183c82");
  const BLUE = makeRamp([hex("#123694"), hex("#1c5fc8"), hex("#2e92f2"), hex("#66c2ff"), hex("#c2edff"), hex("#ffffff")], 16);
  const CYAN = makeRamp([hex("#1896dc"), hex("#54d0ff"), hex("#b8f2ff"), hex("#ffffff")], 8);
  const CORE = makeRamp([hex("#9bb2d4"), hex("#d2e0f4"), hex("#f2f7ff"), hex("#ffffff")], 8);

  const trunkOcc = new Uint8Array(S * S);
  const trunkCol = new Uint32Array(S * S);
  for (let y = 16; y <= 142; y++) {
    for (let x = 66; x <= 92; x++) {
      if (rrSDF(x, y, 66, 16, 92, 142, 12.5) > 0) continue;
      const i = y * S + x, nx = (x - 79) / 13;
      let v = 0.54 - nx * 0.44 + (bayer[y & 3][x & 3] / 16 - 0.5) * 0.04;
      if (y >= 134) v -= 0.24;
      let col = BLUE[clamp(Math.floor(v * 14), 0, 14)];
      if (x >= 69 && x <= 72 && y >= 26 && y <= 130) col = mixCol(col, WHITE, 0.55);
      trunkOcc[i] = 1; trunkCol[i] = col;
    }
  }

  const occ = new Uint8Array(S * S);
  const colBuf = new Uint32Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 16) % N) / N;
    const cx = 79, cy = 79;
    occ.fill(0); colBuf.fill(0); data.fill(0);

    // 1. Expanding cyan ripple ring
    if (p < 0.78) {
      const rp = p / 0.78;
      const rr = 34 + rp * 27;
      const half = rp < 0.5 ? 2.8 : 1.8;
      const cMain = rp < 0.35 ? CYAN[5] : CYAN[2];
      for (let y = 12; y <= 146; y++) {
        for (let x = 12; x <= 146; x++) {
          const d = Math.hypot(x - cx, y - cy);
          if (Math.abs(d - rr) <= half) {
            const i = y * S + x;
            occ[i] = 1; colBuf[i] = Math.abs(d - rr) < half * 0.45 && rp < 0.4 ? WHITE : cMain;
          }
        }
      }
    }

    // 2. Vertical pill trunk
    for (let i = 0; i < S * S; i++) {
      if (trunkOcc[i]) { occ[i] = 1; colBuf[i] = trunkCol[i]; }
    }

    // 3. Central commit node puffing up plumply with glossy white pearl core
    const puff = p < 0.42 ? Math.sin((p / 0.42) * Math.PI) : 0;
    const outerR = 29.6 + puff * 5.2;
    const innerR = 17.4 + puff * 3.2;
    for (let y = 40; y <= 118; y++) {
      for (let x = 40; x <= 118; x++) {
        const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy);
        if (d > outerR) continue;
        const i = y * S + x;
        occ[i] = 1;
        if (d <= innerR) {
          const rN = d / innerR;
          const nz = Math.sqrt(Math.max(0.01, 1 - rN * rN * 0.92));
          const diff = clamp((dx / innerR) * -0.45 + (dy / innerR) * -0.60 + nz * 0.66, 0, 1);
          colBuf[i] = Math.hypot(dx + innerR * 0.28, dy + innerR * 0.30) < innerR * 0.26 ? WHITE : CORE[clamp(Math.floor(diff * 7), 0, 7)];
        } else if (d <= innerR + 2.4) {
          colBuf[i] = OUT_D;
        } else {
          const rN = d / outerR;
          const nz = Math.sqrt(Math.max(0.01, 1 - rN * rN * 0.92));
          const diff = clamp((dx / outerR) * -0.45 + (dy / outerR) * -0.60 + nz * 0.66, 0, 1);
          colBuf[i] = BLUE[clamp(Math.floor((0.18 + diff * 0.78) * 15), 0, 15)];
        }
      }
    }

    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = colBuf[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = y > 102 ? OUT_D : OUT_B;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return commitnode_hi;
},
function(){
const codediff_hi = (() => {
  // コード差分　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function mixCol(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return rgb(Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k), Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k), Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k));
  }
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1), a = Math.floor(f), b = Math.min(stops.length - 1, a + 1);
      out[i] = mixCol(stops[a], stops[b], f - a);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rrSDF(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const bx = (x1 - x0) * 0.5 - r, by = (y1 - y0) * 0.5 - r;
    const qx = Math.abs(x - cx) - bx, qy = Math.abs(y - cy) - by;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const OUT_D = hex("#10162c");
  const OUT_M = hex("#3b4d78");
  const PAPER = makeRamp([hex("#7a8eb4"), hex("#a8b9d8"), hex("#d0dcef"), hex("#ecf2fb"), hex("#f8faff"), hex("#ffffff")], 12);
  const SLATE = makeRamp([hex("#2a3758"), hex("#465986"), hex("#6e84b8")], 6);
  const NEUTRAL = hex("#a4b6d4");
  const RED = makeRamp([hex("#8f1c2a"), hex("#d63844"), hex("#f76a6e"), hex("#ffb4b6")], 10);
  const GREEN = makeRamp([hex("#0d5c32"), hex("#22a85a"), hex("#5ce88c"), hex("#c8ffd4")], 10);

  const baseOcc = new Uint8Array(S * S);
  const baseCol = new Uint32Array(S * S);

  function bakeDoc(x0, y0, x1, y1) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (rrSDF(x, y, x0, y0, x1, y1, 9.5) > 0) continue;
        const i = y * S + x;
        baseOcc[i] = 1;
        const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.04;
        if (y <= y0 + 16 && rrSDF(x, y, x0 + 4, y0 + 4, x1 - 4, y0 + 22, 5) <= 0) {
          baseCol[i] = SLATE[clamp(Math.floor((0.72 - (y - y0) / 24) * 5), 0, 5)];
        } else {
          let v = 0.80 - ((y - y0) / (y1 - y0)) * 0.28 + dither;
          if (y <= y0 + 4) v = 1.0;
          if (y >= y1 - 8) v -= 0.36;
          else if (x >= x1 - 4) v -= 0.14;
          baseCol[i] = PAPER[clamp(Math.floor(v * 11), 0, 11)];
        }
      }
    }
  }
  bakeDoc(14, 28, 73, 130);
  bakeDoc(85, 28, 144, 130);
  for (let y = 73; y <= 82; y++) for (let x = 76; x <= 82; x++) {
    baseOcc[y * S + x] = 1; baseCol[y * S + x] = y < 77 ? SLATE[4] : SLATE[1];
  }

  function fillBar(x0, y0, x1, y1, colTop, colBot) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (rrSDF(x, y, x0, y0, x1, y1, 2.5) <= 0) {
          data[y * S + x] = y <= (y0 + y1) * 0.45 ? colTop : colBot;
        }
      }
    }
  }

  const outlineBuf = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (baseOcc[i]) { outlineBuf[i] = baseCol[i]; continue; }
      if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - S] || baseOcc[i + S]) {
        outlineBuf[i] = y > 108 ? OUT_D : OUT_M;
      }
    }
  }
  for (let y = 2; y < S - 2; y++) {
    for (let x = 2; x < S - 2; x++) {
      const i = y * S + x;
      if (!outlineBuf[i] && y > 118 && baseOcc[i - S] && !baseOcc[i + S]) outlineBuf[i] = OUT_D;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const diffPulse = 0.5 + 0.5 * Math.sin((t / N) * Math.PI * 2);
    data.set(outlineBuf);

    // Subtle neutral lines
    fillBar(23, 52, 54, 57, NEUTRAL, mixCol(NEUTRAL, OUT_M, 0.25));
    fillBar(94, 52, 125, 57, NEUTRAL, mixCol(NEUTRAL, OUT_M, 0.25));
    fillBar(23, 104, 49, 109, NEUTRAL, mixCol(NEUTRAL, OUT_M, 0.25));
    fillBar(94, 104, 120, 109, NEUTRAL, mixCol(NEUTRAL, OUT_M, 0.25));

    // Left red diff bands softening slightly
    const rShrink = Math.round(diffPulse * 5.2);
    const rTop = diffPulse > 0.55 ? RED[8] : RED[6];
    const rBot = diffPulse > 0.55 ? RED[6] : RED[2];
    fillBar(23, 66, 63 - rShrink, 74, rTop, rBot);
    fillBar(23, 82, 59 - rShrink, 92, rTop, rBot);

    // Right green diff bands brightening and extending
    const gExtend = Math.round(diffPulse * 9.5);
    const gTop = diffPulse > 0.58 ? GREEN[9] : GREEN[6];
    const gBot = diffPulse > 0.4 ? GREEN[6] : GREEN[3];
    fillBar(94, 66, Math.min(134, 122 + gExtend), 74, gTop, gBot);
    fillBar(94, 82, Math.min(134, 120 + gExtend), 92, gTop, gBot);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return codediff_hi;
}
]);
