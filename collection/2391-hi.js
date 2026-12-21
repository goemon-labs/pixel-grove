window.pixelBatch("2391-hi",[
function(){
const dotpattern_hi = (() => {
  // ドットパターンパネル　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  function pack(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function mixRGB(a, b, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return [
      Math.round(a[0] + (b[0] - a[0]) * k),
      Math.round(a[1] + (b[1] - a[1]) * k),
      Math.round(a[2] + (b[2] - a[2]) * k)
    ];
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const BG_TL = [22, 34, 72], BG_BR = [9, 14, 34];
  const DOT_DIM = [32, 98, 174], DOT_MID = [72, 184, 248], DOT_HI = [166, 232, 255], DOT_PEAK = [255, 255, 255];

  // Pre-render frameless deep-navy square panel with silky Bayer-dithered diagonal gradient!
  // x=16..143, y=16..143 -> 128x128px = 80.0% occ (NO border frame!)
  const x0 = 16, y0 = 16, x1 = 143, y1 = 143;
  const baseBuf = new Uint32Array(size * size);
  const bgRGB = new Uint8Array(size * size * 3);
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const idx = y * size + x;
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.08;
      const g = clamp(((x - x0) * 0.35 + (y - y0) * 0.65) / 127 + dither, 0, 1);
      const c = mixRGB(BG_TL, BG_BR, g);
      // Subtle woven technical micro-grid accent inside navy panel
      if (((x - x0) % 20 === 0 || (y - y0) % 20 === 0) && ((x + y) & 1) === 0) {
        c[0] += 5; c[1] += 8; c[2] += 14;
      }
      bgRGB[idx * 3] = c[0]; bgRGB[idx * 3 + 1] = c[1]; bgRGB[idx * 3 + 2] = c[2];
      baseBuf[idx] = pack(c[0], c[1], c[2]);
    }
  }

  const count = 6;
  const pitch = 19.6;
  const start = 30.8;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    data.set(baseBuf);

    for (let r = 0; r < count; r++) {
      for (let c = 0; c < count; c++) {
        const cx = start + c * pitch;
        const cy = start + r * pitch;
        const wave = 0.5 + 0.5 * Math.cos(ph - (r + c) * 0.62);
        const w = Math.pow(wave, 1.5);
        const rad = 3.2 + w * 3.6;
        const haloR = rad + 3.2 * w;
        const rr = Math.ceil(haloR);
        const ix = Math.round(cx), iy = Math.round(cy);

        const bodyCol = w > 0.72 ? mixRGB(DOT_HI, DOT_PEAK, (w - 0.72) / 0.28)
                      : (w > 0.35 ? mixRGB(DOT_MID, DOT_HI, (w - 0.35) / 0.37)
                      : mixRGB(DOT_DIM, DOT_MID, w / 0.35));

        for (let dy = -rr; dy <= rr; dy++) {
          for (let dx = -rr; dx <= rr; dx++) {
            const d = Math.hypot(dx, dy);
            if (d > haloR) continue;
            const px = ix + dx, py = iy + dy;
            if (px < x0 || px > x1 || py < y0 || py > y1) continue;
            const idx = py * size + px;
            if (d > rad) {
              // Soft Bayer-dithered luminous halo bloom on panel
              const dither = bayer[py & 3][px & 3] / 16;
              const k = (1 - (d - rad) / (haloR - rad)) * w * 0.52;
              if (dither < k + 0.08) {
                const bg = [bgRGB[idx * 3], bgRGB[idx * 3 + 1], bgRGB[idx * 3 + 2]];
                const hc = mixRGB(bg, DOT_MID, k);
                data[idx] = pack(hc[0], hc[1], hc[2]);
              }
            } else {
              // Glossy dome micro-sphere dot!
              const nx = dx / rad, ny = dy / rad;
              let rgb = bodyCol;
              if (Math.hypot(nx + 0.32, ny + 0.34) < 0.34 && w > 0.32) rgb = DOT_PEAK;
              else if (nx > 0.4 && ny > 0.4) rgb = mixRGB(DOT_DIM, bodyCol, 0.55);
              data[idx] = pack(rgb[0], rgb[1], rgb[2]);
            }
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return dotpattern_hi;
},
function(){
const gridspace_hi = (() => {
  // グリッド空間パネル　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  function pack(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function mixRGB(a, b, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return [
      Math.round(a[0] + (b[0] - a[0]) * k),
      Math.round(a[1] + (b[1] - a[1]) * k),
      Math.round(a[2] + (b[2] - a[2]) * k)
    ];
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const SKY_TOP = [8, 11, 32], SKY_MID = [16, 28, 72], SKY_GLOW = [38, 92, 178];
  const FLOOR_FAR = [15, 32, 78], FLOOR_NEAR = [7, 12, 30];
  const GRID_FAR = [46, 144, 224], GRID_NEAR = [122, 228, 255];
  const HORIZON = [220, 248, 255];

  // Frameless square deep-indigo perspective grid panel (x=16..143, y=16..143 -> 128x128 = 80.0% occ)
  const x0 = 16, y0 = 16, x1 = 143, y1 = 143;
  const hzY = 64, vpX = 79.5;

  // Precompute static sky stars + floor depth & vertical grid flags
  const W = x1 - x0 + 1;
  const floorDepth = new Float32Array(size * size);
  const floorVFlag = new Uint8Array(size * size);
  const stars = [];
  for (let y = y0; y < hzY - 10; y++) {
    for (let x = x0; x <= x1; x++) {
      const h = (x * 19349663 ^ y * 83492791) >>> 0;
      if ((h % 197) === 0) stars.push(x, y, h % 100);
    }
  }
  for (let y = hzY + 1; y <= y1; y++) {
    const dy = y - hzY;
    const depth = (y1 - hzY) / dy;
    const vFloor = dy / (y1 - hzY);
    for (let x = x0; x <= x1; x++) {
      const idx = y * size + x;
      floorDepth[idx] = depth;
      const worldX = (x - vpX) * (depth * 0.145);
      const vxPhase = ((worldX % 1) + 1) % 1;
      const vxDist = Math.min(vxPhase, 1 - vxPhase);
      floorVFlag[idx] = vxDist < (0.045 + (1 - vFloor) * 0.03) ? 2 : (vxDist < (0.085 + (1 - vFloor) * 0.04) ? 1 : 0);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const scroll = (t / N) * 2;
    const pulse = 0.5 + 0.5 * Math.cos((t / N) * Math.PI * 2);
    data.fill(0);

    for (let y = y0; y <= y1; y++) {
      if (y < hzY) {
        const v = (y - y0) / (hzY - y0);
        for (let x = x0; x <= x1; x++) {
          const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.08;
          const vt = clamp(v + dither, 0, 1);
          let rgb = vt < 0.62 ? mixRGB(SKY_TOP, SKY_MID, vt / 0.62)
                              : mixRGB(SKY_MID, SKY_GLOW, (vt - 0.62) / 0.38 * (0.68 + 0.32 * pulse));
          const distVp = Math.hypot((x - vpX) * 0.62, (y - hzY) * 1.45);
          if (distVp < 40) {
            const g = Math.pow(1 - distVp / 40, 1.4) * (0.38 + 0.34 * pulse);
            rgb = mixRGB(rgb, HORIZON, g);
          }
          data[y * size + x] = pack(rgb[0], rgb[1], rgb[2]);
        }
      } else if (y === hzY) {
        const hc = mixRGB(GRID_NEAR, HORIZON, 0.5 + 0.5 * pulse);
        const pc = pack(hc[0], hc[1], hc[2]);
        for (let x = x0; x <= x1; x++) data[y * size + x] = pc;
      } else {
        const dy = y - hzY;
        const vFloor = dy / (y1 - hzY);
        const depth = (y1 - hzY) / dy;
        const hzPhase = ((depth * 1.25 - scroll) % 1 + 1) % 1;
        const hzDist = Math.min(hzPhase, 1 - hzPhase);
        const hzCore = 0.048 + vFloor * 0.045;
        const hzGlow = 0.095 + vFloor * 0.065;
        const hHit = hzDist < hzCore ? 2 : (hzDist < hzGlow ? 1 : 0);
        const baseBg = mixRGB(FLOOR_FAR, FLOOR_NEAR, vFloor);
        const lineCol = mixRGB(GRID_FAR, GRID_NEAR, vFloor);
        const glowCol = mixRGB(baseBg, lineCol, 0.45);

        for (let x = x0; x <= x1; x++) {
          const idx = y * size + x;
          const vHit = floorVFlag[idx];
          const vFade = clamp((dy - 2) / 14, 0, 1);
          const vStrength = vHit === 2 ? vFade : (vHit === 1 ? vFade * 0.42 : 0);
          const hStrength = hHit === 2 ? clamp(dy / 6, 0.35, 1) : (hHit === 1 ? 0.38 : 0);
          const strength = Math.max(hStrength, vStrength);
          let rgb;
          if (strength > 0.08) {
            const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.06;
            rgb = mixRGB(baseBg, lineCol, clamp(strength + dither, 0, 1));
          } else {
            const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.08;
            rgb = mixRGB(FLOOR_FAR, FLOOR_NEAR, clamp(vFloor + dither, 0, 1));
          }
          // Radiant cyan haze hugging horizon edge
          if (dy <= 10) {
            const dither = bayer[y & 3][x & 3] / 16;
            const k = (1 - dy / 10) * (0.40 + 0.24 * pulse);
            if (k > 0.05) rgb = mixRGB(rgb, HORIZON, clamp(k + (dither - 0.5) * 0.08, 0, 1));
          }
          data[idx] = pack(rgb[0], rgb[1], rgb[2]);
        }
      }
    }

    // Subtle twinkling stars high in midnight sky
    for (let i = 0; i < stars.length; i += 3) {
      const sx = stars[i], sy = stars[i + 1], sp = stars[i + 2];
      const tw = 0.5 + 0.5 * Math.cos((t / N) * Math.PI * 2 + sp);
      data[sy * size + sx] = tw > 0.65 ? pack(235, 246, 255) : pack(132, 168, 224);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return gridspace_hi;
},
function(){
const cybercircuit_hi = (() => {
  // サイバー回路パネル　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function mixC(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return pack(
      Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k),
      Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k),
      Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k)
    );
  }

  const P = {
    bgD: hex("#0b1128"), bgM: hex("#111a3b"), grid: hex("#192754"),
    trD: hex("#0f4a63"), trM: hex("#1b9aa8"), trHi: hex("#58e6f0"), trGlow: hex("#a8ffff"),
    white: hex("#ffffff"), padD: hex("#146c80"), padM: hex("#26b8c4"), padHi: hex("#8cf5fa")
  };

  // Frameless square deep-navy cyber PCB panel (x=16..143, y=16..143 -> 128x128 = 80.0% occ)
  const x0 = 16, y0 = 16, x1 = 143, y1 = 143;

  function expandPath(pts) {
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      let [x, y] = pts[i];
      const [tx, ty] = pts[i + 1];
      const dx = Math.sign(tx - x), dy = Math.sign(ty - y);
      while (x !== tx || y !== ty) {
        out.push([x, y]);
        if (x !== tx) x += dx;
        else if (y !== ty) y += dy;
      }
    }
    out.push(pts[pts.length - 1]);
    return out;
  }

  // Three main orthogonal teal-cyan circuit traces scaled cleanly across 16..143
  const paths = [
    expandPath([[16, 40], [56, 40], [56, 64], [92, 64], [92, 40], [121, 40]]),
    expandPath([[16, 84], [44, 84], [44, 103], [80, 103], [80, 79], [113, 79]]),
    expandPath([[44, 143], [44, 126], [104, 126], [104, 114], [123, 114]])
  ];
  const terms = [[121, 40], [113, 79], [123, 114]];
  const deco = [
    expandPath([[16, 59], [33, 59], [33, 28], [75, 28], [75, 16]]),
    expandPath([[143, 61], [126, 61], [126, 94], [143, 94]]),
    expandPath([[16, 118], [30, 118], [30, 134], [16, 134]]),
    expandPath([[110, 16], [110, 26], [143, 26]]),
    expandPath([[76, 143], [76, 135], [143, 135]])
  ];

  // Pre-render static PCB base + micro-grid + decorative traces + main traces
  const baseBuf = new Uint32Array(size * size);
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const dither = bayer[y & 3][x & 3] / 16;
      const diag = ((x - x0) + (y - y0)) / 254;
      let col = diag > 0.55 + (dither - 0.5) * 0.25 ? P.bgD : P.bgM;
      if ((x - x0) % 16 === 0 || (y - y0) % 16 === 0) col = P.grid;
      baseBuf[y * size + x] = col;
    }
  }
  const plotB = (x, y, c) => {
    if (x >= x0 && x <= x1 && y >= y0 && y <= y1) baseBuf[y * size + x] = c;
  };
  for (const dp of deco) {
    for (const [x, y] of dp) {
      plotB(x, y, P.trD);
      plotB(x, y + 1, P.trD);
    }
    const [ex, ey] = dp[dp.length - 1];
    if (ex > x0 + 3 && ex < x1 - 3 && ey > y0 + 3 && ey < y1 - 3) {
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dy) <= 2.3) plotB(ex + dx, ey + dy, Math.hypot(dx, dy) < 1.0 ? P.bgD : P.trD);
      }
    }
  }
  for (const path of paths) {
    for (const [x, y] of path) {
      for (let dy = -2; dy <= 3; dy++) {
        for (let dx = -2; dx <= 3; dx++) {
          if (Math.abs(dx) <= 1 && Math.abs(dy) <= 1) plotB(x + dx, y + dy, P.trM);
          else if (Math.abs(dx) <= 2 && Math.abs(dy) <= 2) plotB(x + dx, y + dy, P.trD);
        }
      }
    }
    for (const [x, y] of path) plotB(x, y, P.trHi);
  }

  const plotF = (x, y, c) => {
    if (x >= x0 && x <= x1 && y >= y0 && y <= y1) data[y * size + x] = c;
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const segLen = 16;
    const activeIdx = Math.floor(t / segLen) % 3;
    const localU = (t % segLen) / segLen;
    data.set(baseBuf);

    for (let p = 0; p < 3; p++) {
      const path = paths[p];
      const len = path.length;
      let padLit = 0;

      if (p === activeIdx) {
        const head = Math.floor(localU * (len + 22));
        for (let k = 28; k >= 0; k--) {
          const i = head - k;
          if (i < 0 || i >= len) continue;
          const [px, py] = path[i];
          const col = k <= 4 ? P.white : (k <= 12 ? P.trGlow : (k <= 20 ? P.trHi : P.trM));
          const rad = k <= 6 ? 2 : 1;
          for (let dy = -rad; dy <= rad; dy++) {
            for (let dx = -rad; dx <= rad; dx++) {
              plotF(px + dx, py + dy, (Math.abs(dx) <= 1 && Math.abs(dy) <= 1) ? col : mixC(P.bgD, P.trHi, 0.45));
            }
          }
        }
        if (head >= len - 4) padLit = 1;
      } else if (p === (activeIdx + 2) % 3 && localU < 0.40) {
        padLit = 1 - localU / 0.40;
      }

      // Layered concentric circular terminal via pad + dithered bloom when reached!
      const [tx, ty] = terms[p];
      const pr = padLit > 0.2 ? 12 : 8;
      for (let dy = -pr; dy <= pr; dy++) {
        for (let dx = -pr; dx <= pr; dx++) {
          const px = tx + dx, py = ty + dy;
          if (px < x0 || px > x1 || py < y0 || py > y1) continue;
          const d = Math.hypot(dx, dy);
          if (d <= 7.8) {
            let c;
            if (d <= 3.0) c = padLit > 0.25 ? P.white : P.bgD;
            else if (padLit > 0.55) c = d <= 5.5 ? P.white : P.padHi;
            else if (padLit > 0.15) c = d <= 5.5 ? P.padHi : P.padM;
            else c = d <= 5.2 ? P.trM : P.padD;
            data[py * size + px] = c;
          } else if (padLit > 0.2 && d <= 11.8) {
            const dither = bayer[py & 3][px & 3] / 16;
            const k = (1 - (d - 7.8) / 4.0) * padLit * 0.72;
            if (dither < k) data[py * size + px] = mixC(baseBuf[py * size + px], P.trHi, k);
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cybercircuit_hi;
},
function(){
const starrypanel_hi = (() => {
  // 星空パネル　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  function pack(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function mixRGB(a, b, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return [
      Math.round(a[0] + (b[0] - a[0]) * k),
      Math.round(a[1] + (b[1] - a[1]) * k),
      Math.round(a[2] + (b[2] - a[2]) * k)
    ];
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const SKY_TOP = [8, 12, 34], SKY_MID = [16, 26, 62], SKY_BOT = [32, 50, 106];
  const NEBULA = [52, 68, 138];
  const WHITE = pack(255, 255, 255);
  const ICE = pack(184, 224, 255);
  const GOLD = pack(255, 218, 92);
  const GOLD_DIM = pack(196, 152, 60);
  const STAR_DIM = pack(116, 144, 198);

  // Frameless deep-indigo square night sky panel (x=16..143, y=16..143 -> 128x128 = 80.0% occ)
  const x0 = 16, y0 = 16, x1 = 143, y1 = 143;
  const baseBuf = new Uint32Array(size * size);
  for (let y = y0; y <= y1; y++) {
    const v = (y - y0) / (y1 - y0);
    for (let x = x0; x <= x1; x++) {
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.08;
      const vt = clamp(v + dither, 0, 1);
      let rgb = vt < 0.5 ? mixRGB(SKY_TOP, SKY_MID, vt * 2) : mixRGB(SKY_MID, SKY_BOT, (vt - 0.5) * 2);
      // Soft diagonal Milky Way stardust veil using smooth noise + Bayer dithering
      const u = (x - x0) / 127;
      const band = Math.exp(-Math.pow((u * 0.72 + v * 0.68 - 0.72) / 0.24, 2));
      const n = smoothNoise(x * 0.06, y * 0.06) * 0.7 + smoothNoise(x * 0.14 + 3.1, y * 0.14 - 1.7) * 0.3;
      const mist = clamp(band * n * 0.68 + dither * 0.3, 0, 0.55);
      if (mist > 0.04) rgb = mixRGB(rgb, NEBULA, mist);
      baseBuf[y * size + x] = pack(rgb[0], rgb[1], rgb[2]);
    }
  }

  // Curated mix of large/medium/small white & golden stars
  const STARS = [
    [38, 35, 3, true, 0.0], [99, 31, 2, false, 0.25], [66, 56, 2, false, 0.55],
    [122, 66, 3, false, 0.15], [33, 90, 2, true, 0.72], [85, 95, 3, true, 0.42],
    [113, 116, 2, false, 0.85], [52, 123, 2, false, 0.12],
    [27, 61, 1, false, 0.3], [54, 28, 1, false, 0.6], [78, 38, 1, true, 0.1],
    [110, 49, 1, false, 0.48], [132, 40, 1, false, 0.8], [47, 73, 1, false, 0.9],
    [96, 73, 1, false, 0.22], [132, 94, 1, true, 0.5], [28, 118, 1, false, 0.35],
    [73, 132, 1, false, 0.65], [127, 130, 1, false, 0.05],
    // Fine cosmic dust specks
    [24, 42, 0, false, 0.2], [44, 48, 0, true, 0.45], [64, 22, 0, false, 0.7],
    [88, 24, 0, false, 0.1], [116, 25, 0, false, 0.5], [137, 56, 0, false, 0.88],
    [23, 81, 0, false, 0.62], [60, 82, 0, false, 0.33], [108, 84, 0, true, 0.75],
    [40, 108, 0, false, 0.18], [67, 112, 0, false, 0.58], [94, 120, 0, true, 0.92],
    [136, 114, 0, false, 0.27], [24, 134, 0, false, 0.40], [104, 136, 0, false, 0.80]
  ];

  function putPx(x, y, col) {
    if (x >= x0 && x <= x1 && y >= y0 && y <= y1) data[y * size + x] = col;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    data.set(baseBuf);

    // Alternating twinkling white & golden stars
    for (const [sx, sy, big, gold, p] of STARS) {
      const tw = 0.5 + 0.5 * Math.cos((u + p) * Math.PI * 2);
      const bright = tw > 0.50;
      const peak = tw > 0.82;
      const core = gold ? (peak ? WHITE : (bright ? GOLD : GOLD_DIM)) : (bright ? WHITE : ICE);
      const arm = gold ? GOLD_DIM : STAR_DIM;

      if (big === 0) {
        putPx(sx, sy, bright ? ICE : STAR_DIM);
      } else if (big === 1) {
        putPx(sx, sy, core);
        if (peak) {
          putPx(sx - 1, sy, arm); putPx(sx + 1, sy, arm);
          putPx(sx, sy - 1, arm); putPx(sx, sy + 1, arm);
        }
      } else if (big === 2) {
        putPx(sx, sy, peak ? WHITE : core);
        putPx(sx - 1, sy, arm); putPx(sx + 1, sy, arm);
        putPx(sx, sy - 1, arm); putPx(sx, sy + 1, arm);
        if (bright) {
          putPx(sx - 2, sy, arm); putPx(sx + 2, sy, arm);
          putPx(sx, sy - 2, arm); putPx(sx, sy + 2, arm);
        }
      } else {
        // Large crisp 4-point twinkling star
        for (let d = -1; d <= 1; d++) { putPx(sx + d, sy, core); putPx(sx, sy + d, core); }
        putPx(sx, sy, peak ? WHITE : core);
        const reach = bright ? (peak ? 6 : 4) : 2;
        for (let r = 2; r <= reach; r++) {
          const rc = r <= 3 ? core : arm;
          putPx(sx - r, sy, rc); putPx(sx + r, sy, rc);
          putPx(sx, sy - r, rc); putPx(sx, sy + r, rc);
        }
        if (peak) {
          putPx(sx - 1, sy - 1, arm); putPx(sx + 1, sy - 1, arm);
          putPx(sx - 1, sy + 1, arm); putPx(sx + 1, sy + 1, arm);
        }
      }
    }

    // Small white shooting star streaking gracefully top-right -> bottom-left!
    // Frame=0 catches it mid-flight across the upper-right sky
    const su = (u + 0.16) % 1;
    if (su < 0.44) {
      const p = su / 0.44;
      const hx = Math.round(135 - p * 105);
      const hy = Math.round(28 + p * 90);
      for (let k = 30; k >= 0; k--) {
        const tx = Math.round(hx + k * 0.92);
        const ty = Math.round(hy - k * 0.78);
        if (k <= 4) {
          putPx(tx, ty, WHITE);
          putPx(tx + 1, ty, k <= 2 ? WHITE : ICE);
          putPx(tx, ty + 1, ICE);
        } else if (k <= 14) {
          putPx(tx, ty, ICE);
          if ((k & 1) === 0) putPx(tx + 1, ty, STAR_DIM);
        } else if ((k & 1) === 0 || k < 20) {
          putPx(tx, ty, STAR_DIM);
        }
      }
      putPx(hx - 1, hy, WHITE); putPx(hx, hy - 1, WHITE);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return starrypanel_hi;
},
function(){
const hexmesh_hi = (() => {
  // 六角格子パネル　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  function pack(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function mixRGB(a, b, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return [
      Math.round(a[0] + (b[0] - a[0]) * k),
      Math.round(a[1] + (b[1] - a[1]) * k),
      Math.round(a[2] + (b[2] - a[2]) * k)
    ];
  }

  const CELL_D = [12, 24, 52], CELL_BASE = [18, 36, 72], CELL_LIT = [64, 142, 218];
  const WALL_D = [26, 74, 124], WALL_BASE = [46, 126, 188], WALL_LIT = [174, 236, 255];
  const PEAK = [245, 253, 255];

  // Pointy-top honeycomb hex lattice (x=16..143, y=16..143 -> 128x128 = 80.0% occ, NO frame!)
  const x0 = 16, y0 = 16, x1 = 143, y1 = 143;
  const R = 17.5;
  const wHex = Math.sqrt(3) * R;
  const hHex = 1.5 * R;
  const apothem = R * 0.866;

  // Precompute exact nearest-hex edgeDist, centerDist, and bevel flags once in init!
  const pxIdx = [], pxCDist = [], pxKind = [];
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const cx = x - 79.5, cy = y - 79.5;
      let bestD = Infinity, bestCx = 0, bestCy = 0;
      const row0 = Math.round(cy / hHex);
      for (let r = row0 - 1; r <= row0 + 1; r++) {
        const hy = r * hHex;
        const off = (r & 1) ? wHex * 0.5 : 0;
        const col0 = Math.round((cx - off) / wHex);
        for (let c = col0 - 1; c <= col0 + 1; c++) {
          const hx = c * wHex + off;
          const d = Math.hypot(cx - hx, cy - hy);
          if (d < bestD) { bestD = d; bestCx = hx; bestCy = hy; }
        }
      }
      const dx = cx - bestCx, dy = cy - bestCy;
      const lx = Math.abs(dx), ly = Math.abs(dy);
      const edgeDist = apothem - Math.max(lx, lx * 0.5 + ly * 0.866);
      const kind = edgeDist < 1.3 ? 3 : (edgeDist < 2.8 ? (dx + dy < -1 ? 4 : 2) : (edgeDist < 5.2 ? 1 : 0));
      pxIdx.push(y * size + x);
      pxCDist.push(Math.hypot(bestCx, bestCy));
      pxKind.push(kind);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const rippleR = (t / N) * 104;
    data.fill(0);

    for (let i = 0; i < pxIdx.length; i++) {
      const idx = pxIdx[i];
      const cd = pxCDist[i];
      const kind = pxKind[i];

      let dr = Math.abs(cd - rippleR);
      dr = Math.min(dr, Math.abs(cd - (rippleR - 104)));
      dr = Math.min(dr, Math.abs(cd - (rippleR + 104)));
      const glow = dr < 24.0 ? Math.cos((dr / 24.0) * Math.PI * 0.5) : 0;

      const x = idx % size, y = (idx / size) | 0;
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.08;
      let rgb;
      if (kind === 3) {
        rgb = glow > 0.68 ? PEAK : mixRGB(WALL_BASE, WALL_LIT, Math.max(0, Math.min(1, glow + dither)));
      } else if (kind === 4) {
        rgb = glow > 0.55 ? WALL_LIT : mixRGB(WALL_BASE, PEAK, glow * 0.85);
      } else if (kind === 2) {
        rgb = mixRGB(WALL_D, WALL_BASE, glow);
      } else if (kind === 1) {
        rgb = mixRGB(CELL_D, CELL_LIT, glow * 0.52);
      } else {
        rgb = mixRGB(CELL_BASE, CELL_LIT, Math.max(0, Math.min(1, glow * 0.78 + dither * 0.6)));
      }
      data[idx] = pack(rgb[0], rgb[1], rgb[2]);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return hexmesh_hi;
},
function(){
const datarain_hi = (() => {
  // データ光流パネル　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  function pack(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }

  const BG_D = pack(6, 10, 22), BG_M = pack(9, 15, 30), BG_STRIPE = pack(14, 22, 42);
  const WHITE = pack(244, 255, 248);
  const G_STEPS = [
    pack(14, 58, 38), pack(22, 108, 66), pack(40, 178, 104), pack(86, 236, 144), pack(172, 255, 198)
  ];
  const C_STEPS = [
    pack(14, 54, 92), pack(22, 106, 158), pack(42, 176, 224), pack(92, 228, 252), pack(184, 248, 255)
  ];

  // Frameless obsidian-navy square data rain panel (x=16..143, y=16..143 -> 128x128 = 80.0% occ, NO text!)
  const x0 = 16, y0 = 16, x1 = 143, y1 = 143;
  const baseBuf = new Uint32Array(size * size);
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const colMod = (x - x0) % 10;
      const dither = bayer[y & 3][x & 3] / 16;
      baseBuf[y * size + x] = colMod === 0 ? BG_STRIPE : ((y - y0) / 127 + (dither - 0.5) * 0.14 > 0.55 ? BG_D : BG_M);
    }
  }

  // 12 crisp columns of falling emerald & cyan glowing light droplets, integer-divisor speeds for seamless 48f loop!
  const COLS = [
    { x: 19,  speed: 2, offset: 3,  cyan: false, tail: 8 },
    { x: 29,  speed: 1, offset: 14, cyan: true,  tail: 10 },
    { x: 39,  speed: 3, offset: 8,  cyan: false, tail: 7 },
    { x: 49,  speed: 2, offset: 22, cyan: true,  tail: 9 },
    { x: 59,  speed: 1, offset: 5,  cyan: false, tail: 10 },
    { x: 69,  speed: 3, offset: 17, cyan: false, tail: 7 },
    { x: 79,  speed: 2, offset: 11, cyan: true,  tail: 9 },
    { x: 89,  speed: 1, offset: 20, cyan: true,  tail: 9 },
    { x: 99,  speed: 2, offset: 0,  cyan: false, tail: 8 },
    { x: 109, speed: 3, offset: 13, cyan: true,  tail: 7 },
    { x: 119, speed: 1, offset: 7,  cyan: false, tail: 10 },
    { x: 129, speed: 2, offset: 19, cyan: true,  tail: 8 }
  ];

  function putBlock(bx, by, w, h, mainCol, coreCol) {
    for (let dy = 0; dy < h; dy++) {
      const y = by + dy;
      if (y < y0 || y > y1) continue;
      for (let dx = 0; dx < w; dx++) {
        const x = bx + dx;
        if (x < x0 || x > x1) continue;
        const inner = dx >= 1 && dx < w - 1 && dy >= 1 && dy < h - 1;
        data[y * size + x] = inner && coreCol ? coreCol : mainCol;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.set(baseBuf);

    // 16 vertical slots x 8px pitch = 128px; speed 1,2,3 wraps seamlessly on N=48!
    const slots = 16;
    for (const col of COLS) {
      const steps = col.cyan ? C_STEPS : G_STEPS;
      const headSlot = ((col.offset + (t * col.speed) / 3) % slots + slots) % slots;
      const headIdx = Math.floor(headSlot);

      for (let k = col.tail; k >= 0; k--) {
        const s = (headIdx - k + slots) % slots;
        const py = y0 + s * 8 + 1;
        if (k === 0) {
          // Crisp luminous white jewel droplet head
          putBlock(col.x, py, 6, 6, steps[4], WHITE);
        } else {
          const idx = Math.max(0, Math.min(4, Math.floor((1 - k / col.tail) * 5)));
          const c = steps[idx];
          const shrink = k > col.tail - 2 ? 1 : 0;
          putBlock(col.x + shrink, py + shrink, 6 - shrink * 2, 6 - shrink * 2, c, idx >= 3 ? steps[4] : 0);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return datarain_hi;
},
function(){
const neonhorizon_hi = (() => {
  // ネオン地平線パネル　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  function pack(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function mixRGB(a, b, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return [
      Math.round(a[0] + (b[0] - a[0]) * k),
      Math.round(a[1] + (b[1] - a[1]) * k),
      Math.round(a[2] + (b[2] - a[2]) * k)
    ];
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const SKY_TOP = [18, 12, 46], SKY_MID = [56, 22, 92], SKY_HZ = [164, 46, 124];
  const FLOOR_FAR = [28, 14, 58], FLOOR_NEAR = [9, 9, 28];
  const GRID_CYAN = [66, 222, 248], GRID_BRIGHT = [194, 250, 255];
  const SUN_TOP = [255, 236, 134], SUN_MID = [255, 138, 98], SUN_BOT = [228, 56, 124];
  const REFL_COL = [255, 118, 152];

  // Frameless square synthwave neon horizon panel (x=16..143, y=16..143 -> 128x128 = 80.0% occ)
  const x0 = 16, y0 = 16, x1 = 143, y1 = 143;
  const hzY = 82, sunCx = 79.5, sunCy = 64.5, sunR = 32.5;

  // Precompute sky gradient + sun distance + floor vertical grid
  const floorVFlag = new Uint8Array(size * size);
  const skyRGB = new Uint8Array(size * size * 3);
  const stars = [];
  for (let y = y0; y < hzY; y++) {
    const v = (y - y0) / (hzY - y0);
    for (let x = x0; x <= x1; x++) {
      const idx = y * size + x;
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.08;
      const vt = clamp(v + dither, 0, 1);
      let rgb = vt < 0.54 ? mixRGB(SKY_TOP, SKY_MID, vt / 0.54) : mixRGB(SKY_MID, SKY_HZ, (vt - 0.54) / 0.46);
      // Warm magenta-peach atmospheric halo hugging the synthwave sun!
      const sd = Math.hypot(x - sunCx, y - sunCy);
      if (sd > sunR && sd < sunR + 18) {
        const halo = Math.pow(1 - (sd - sunR) / 18, 1.5) * 0.42;
        rgb = mixRGB(rgb, SUN_MID, halo);
      }
      skyRGB[idx * 3] = rgb[0]; skyRGB[idx * 3 + 1] = rgb[1]; skyRGB[idx * 3 + 2] = rgb[2];
      if (((x * 19349663 ^ y * 83492791) >>> 0) % 181 === 0 && y < hzY - 26 && sd > sunR + 4) {
        stars.push(x, y, x + y);
      }
    }
  }
  for (let y = hzY + 1; y <= y1; y++) {
    const dy = y - hzY;
    const depth = (y1 - hzY) / dy;
    const vFloor = dy / (y1 - hzY);
    for (let x = x0; x <= x1; x++) {
      const worldX = (x - sunCx) * (depth * 0.145);
      const vp = ((worldX % 1) + 1) % 1;
      const vd = Math.min(vp, 1 - vp);
      floorVFlag[y * size + x] = vd < 0.048 ? 2 : (vd < 0.095 + (1 - vFloor) * 0.03 ? 1 : 0);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const scroll = (t / N) * 2;
    data.fill(0);

    // 1. Sky + retro striped shimmering sun
    for (let y = y0; y < hzY; y++) {
      for (let x = x0; x <= x1; x++) {
        const idx = y * size + x;
        let rgb = [skyRGB[idx * 3], skyRGB[idx * 3 + 1], skyRGB[idx * 3 + 2]];

        const d = Math.hypot(x - sunCx, y - sunCy);
        if (d <= sunR) {
          const sv = (y - (sunCy - sunR)) / (sunR * 2);
          const waveOff = Math.sin(ph) * 1.8;
          const stripeMod = ((y + waveOff) % 8.4 + 8.4) % 8.4;
          const cutW = sv > 0.46 ? (sv - 0.46) * 7.6 : 0;
          if (stripeMod >= cutW) {
            const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.07;
            const st = clamp(sv + dither, 0, 1);
            rgb = st < 0.5 ? mixRGB(SUN_TOP, SUN_MID, st / 0.5) : mixRGB(SUN_MID, SUN_BOT, (st - 0.5) / 0.5);
          }
        }
        data[idx] = pack(rgb[0], rgb[1], rgb[2]);
      }
    }
    for (let i = 0; i < stars.length; i += 3) {
      const sx = stars[i], sy = stars[i + 1], sp = stars[i + 2];
      const tw = Math.cos(ph + sp) > 0;
      data[sy * size + sx] = tw ? pack(255, 240, 255) : pack(196, 178, 240);
    }

    // Horizon laser line
    const hzCol = pack(GRID_BRIGHT[0], GRID_BRIGHT[1], GRID_BRIGHT[2]);
    for (let x = x0; x <= x1; x++) data[hzY * size + x] = hzCol;

    // 2. Perspective cyan grid floor rushing toward viewer + shimmering peach-magenta sun reflection!
    for (let y = hzY + 1; y <= y1; y++) {
      const dy = y - hzY;
      const depth = (y1 - hzY) / dy;
      const vf = dy / (y1 - hzY);
      const hPhase = ((depth * 1.15 - scroll) % 1 + 1) % 1;
      const hDist = Math.min(hPhase, 1 - hPhase);
      const hHit = hDist < (0.055 + vf * 0.04) ? 2 : (hDist < (0.115 + vf * 0.06) ? 1 : 0);
      const baseFloor = mixRGB(FLOOR_FAR, FLOOR_NEAR, vf);
      const lineCol = dy < 12 ? GRID_BRIGHT : GRID_CYAN;

      for (let x = x0; x <= x1; x++) {
        const idx = y * size + x;
        const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.08;
        const vHit = floorVFlag[idx];
        const vFade = clamp((dy - 2) / 11, 0, 1);
        const vStr = vHit === 2 ? vFade : (vHit === 1 ? vFade * 0.42 : 0);
        const hStr = hHit === 2 ? clamp(dy / 5, 0.4, 1) : (hHit === 1 ? 0.38 : 0);
        const str = Math.max(hStr, vStr);
        let rgb;
        if (str > 0.08) {
          rgb = mixRGB(baseFloor, lineCol, clamp(str + dither * 0.5, 0, 1));
        } else {
          rgb = mixRGB(FLOOR_FAR, FLOOR_NEAR, clamp(vf + dither, 0, 1));
          // Subtle warm pink shimmer reflecting the sun down the center of the grid floor
          const rSpan = 28 - vf * 12;
          const dxS = Math.abs(x - sunCx);
          if (dxS < rSpan) {
            const rf = (1 - dxS / rSpan) * (1 - vf * 0.65) * 0.38 * (0.7 + 0.3 * Math.sin(ph + y * 0.25));
            rgb = mixRGB(rgb, REFL_COL, clamp(rf + dither * 0.25, 0, 1));
          }
        }
        data[idx] = pack(rgb[0], rgb[1], rgb[2]);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return neonhorizon_hi;
},
function(){
const radargrid_hi = (() => {
  // レーダー網パネル　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  function pack(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function mixRGB(a, b, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return [
      Math.round(a[0] + (b[0] - a[0]) * k),
      Math.round(a[1] + (b[1] - a[1]) * k),
      Math.round(a[2] + (b[2] - a[2]) * k)
    ];
  }

  const OUT_D = [6, 20, 13], OUT_L = [26, 86, 52];
  const BG_DK = [8, 30, 19], BG_MID = [14, 52, 31], GRID_LN = [34, 132, 70];
  const BEAM = [108, 255, 148], BEAM_HEAD = [230, 255, 236];
  const BLIP_HOT = [255, 255, 255], BLIP_GLOW = [92, 255, 142];

  // Circular deep-green radar scope disc (diameter 129px -> 80.6% occ, NO text!)
  const cx = 79.5, cy = 79.5, R = 63.2;
  const pxIdx = [], pxDist = [], pxAng = [], pxGrid = [], pxScan = [];

  for (let y = 14; y <= 145; y++) {
    for (let x = 14; x <= 145; x++) {
      const dx = x - cx, dy = y - cy;
      const d = Math.hypot(dx, dy);
      if (d > R + 1.4) continue;
      const a = Math.atan2(dy, dx);
      let isGrid = 0;
      if (d > R - 1.2) isGrid = 3; // rim outline
      else {
        if (Math.abs(d - 20.5) < 0.9 || Math.abs(d - 41.0) < 0.9 || Math.abs(d - 58.0) < 0.8) isGrid = 1;
        if (Math.abs(dx) < 0.8 || Math.abs(dy) < 0.8) isGrid = 1;
        // Delicate compass tick marks around outer circumference (no numbers!)
        if (d > R - 5.2 && d < R - 1.2) {
          const deg = ((a * 180 / Math.PI) + 360) % 360;
          if (Math.min(deg % 30, 30 - (deg % 30)) < 1.3) isGrid = 2;
        }
      }
      pxIdx.push(y * size + x);
      pxDist.push(d);
      pxAng.push(a);
      pxGrid.push(isGrid);
      pxScan.push((y & 1) ? 0.92 : 1.0); // subtle CRT phosphor scanline depth!
    }
  }

  const BLIPS = [
    { x: 105, y: 55, ang: Math.atan2(55 - cy, 105 - cx) },
    { x: 52,  y: 100, ang: Math.atan2(100 - cy, 52 - cx) }
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sweepAng = -Math.PI * 0.4 + (t / N) * Math.PI * 2;
    data.fill(0);

    for (let i = 0; i < pxIdx.length; i++) {
      const idx = pxIdx[i], d = pxDist[i], a = pxAng[i], g = pxGrid[i], scan = pxScan[i];
      const x = idx % size, y = (idx / size) | 0;
      let rgb;
      if (g === 3) {
        rgb = (x + y < 158) ? OUT_L : OUT_D;
      } else {
        const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.08;
        rgb = mixRGB(BG_MID, BG_DK, Math.max(0, Math.min(1, d / R + dither)));

        // Trailing Bayer-softened phosphor sweep wedge behind clockwise beam
        let delta = sweepAng - a;
        while (delta < 0) delta += Math.PI * 2;
        while (delta >= Math.PI * 2) delta -= Math.PI * 2;
        if (delta < 1.45) {
          const fade = Math.pow(1 - delta / 1.45, 1.7);
          rgb = mixRGB(rgb, BEAM, Math.max(0, Math.min(1, fade * 0.58 + dither * 0.14)));
        }

        if (g === 1) rgb = mixRGB(rgb, GRID_LN, 0.92);
        else if (g === 2) rgb = mixRGB(rgb, BEAM, 0.55);

        // Crisp glowing leading sweep line!
        if (delta < 0.055) {
          rgb = delta < 0.022 ? BEAM_HEAD : BEAM;
        }
        if (d < 4.0) rgb = d < 2.0 ? BEAM_HEAD : BEAM;
        rgb = [Math.round(rgb[0] * scan), Math.round(rgb[1] * scan), Math.round(rgb[2] * scan)];
      }
      data[idx] = pack(rgb[0], rgb[1], rgb[2]);
    }

    // Two target blips pulsing with faint expanding radar echo ring right after beam passes!
    for (const bp of BLIPS) {
      let delta = sweepAng - bp.ang;
      while (delta < 0) delta += Math.PI * 2;
      while (delta >= Math.PI * 2) delta -= Math.PI * 2;
      const life = Math.max(0, 1 - delta / (Math.PI * 1.45));
      if (life <= 0.04) continue;

      const echoR = 4.0 + (1 - life) * 10.5;
      const rr = Math.ceil(Math.max(8, echoR + 1.5));
      for (let dy = -rr; dy <= rr; dy++) {
        for (let dx = -rr; dx <= rr; dx++) {
          const px = bp.x + dx, py = bp.y + dy;
          if (Math.hypot(px - cx, py - cy) >= R - 1.5) continue;
          const d = Math.hypot(dx, dy);
          const idx = py * size + px;
          const cur = data[idx];
          const bg = [cur & 255, (cur >> 8) & 255, (cur >> 16) & 255];
          if (d <= 2.6 + life * 1.6) {
            const col = d <= 1.8 ? mixRGB(bg, BLIP_HOT, Math.min(1, life * 1.4))
                                 : mixRGB(bg, BLIP_GLOW, life * 0.85);
            data[idx] = pack(col[0], col[1], col[2]);
          } else if (life > 0.35 && Math.abs(d - echoR) < 1.1) {
            const col = mixRGB(bg, BLIP_GLOW, (life - 0.35) * 0.9);
            data[idx] = pack(col[0], col[1], col[2]);
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return radargrid_hi;
},
function(){
const pixelclouds_hi = (() => {
  // 青空雲パネル　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  function pack(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function mixRGB(a, b, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return [
      Math.round(a[0] + (b[0] - a[0]) * k),
      Math.round(a[1] + (b[1] - a[1]) * k),
      Math.round(a[2] + (b[2] - a[2]) * k)
    ];
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const SKY_TOP = [48, 142, 232], SKY_MID = [96, 186, 252], SKY_BOT = [174, 228, 255];
  const CL_HI = pack(255, 255, 255);
  const CL_MID = pack(232, 243, 255);
  const CL_SHAD = pack(180, 208, 242);
  const CL_DEEP = pack(148, 182, 228);

  // Frameless clear sky-blue square panel (x=16..143, y=16..143 -> 128x128 = 80.0% occ)
  const x0 = 16, y0 = 16, x1 = 143, y1 = 143;
  const WRAP = 192; // seamless edge crossing!

  // Pre-render silky Bayer-dithered sky gradient
  const baseBuf = new Uint32Array(size * size);
  for (let y = y0; y <= y1; y++) {
    const v = (y - y0) / (y1 - y0);
    for (let x = x0; x <= x1; x++) {
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.08;
      const vt = clamp(v + dither, 0, 1);
      const rgb = vt < 0.55 ? mixRGB(SKY_TOP, SKY_MID, vt / 0.55) : mixRGB(SKY_MID, SKY_BOT, (vt - 0.55) / 0.45);
      baseBuf[y * size + x] = pack(rgb[0], rgb[1], rgb[2]);
    }
  }

  // Precompute 3 crisp fluffy hi-bit stepped cumulus cloud sprites (distinct sizes!)
  function makeCloud(puffs) {
    let minX = 999, minY = 999, maxX = -999, maxY = -999;
    for (const [cx, cy, rx, ry] of puffs) {
      minX = Math.min(minX, Math.floor(cx - rx - 1));
      maxX = Math.max(maxX, Math.ceil(cx + rx + 1));
      minY = Math.min(minY, Math.floor(cy - ry - 1));
      maxY = Math.max(maxY, Math.ceil(cy + ry + 1));
    }
    const flatBot = maxY - 2;
    const w = maxX - minX + 1, h = flatBot - minY + 1;
    const cols = new Uint32Array(w * h);
    for (let y = minY; y <= flatBot; y++) {
      for (let x = minX; x <= maxX; x++) {
        let best = 99;
        for (const [cx, cy, rx, ry] of puffs) {
          const d = Math.hypot((x - cx) / rx, (y - cy) / ry);
          if (d < best) best = d;
        }
        if (best > 1.0) continue;
        // Crisp 16/hi-bit stepped soft belly shading + sunny top dome!
        const dither = (bayer[(y - minY) & 3][(x - minX) & 3] / 16 - 0.5) * 0.14;
        const vt = (y - minY) / Math.max(1, h - 1);
        let col = CL_MID;
        if (vt < 0.34 - dither * 0.5 && best > 0.45 || vt < 0.25) col = CL_HI;
        else if (vt > 0.80 + dither * 0.4) col = CL_DEEP;
        else if (vt > 0.62 + dither * 0.4) col = CL_SHAD;
        cols[(y - minY) * w + (x - minX)] = col;
      }
    }
    return { w, h, cols };
  }

  const cloudSm = makeCloud([[14, 12, 13, 6], [26, 9, 10, 8], [38, 12, 10, 6]]);
  const cloudMd = makeCloud([[18, 15, 16, 7], [34, 10, 14, 10], [50, 12, 12, 8], [62, 16, 11, 6]]);
  const cloudLg = makeCloud([[22, 19, 20, 9], [42, 11, 17, 13], [62, 14, 15, 11], [78, 19, 14, 8]]);

  function blitCloud(cl, ox, oy) {
    for (let j = 0; j < cl.h; j++) {
      const y = oy + j;
      if (y < y0 || y > y1) continue;
      for (let i = 0; i < cl.w; i++) {
        const col = cl.cols[j * cl.w + i];
        if (!col) continue;
        const x = ox + i;
        if (x >= x0 && x <= x1) data[y * size + x] = col;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.set(baseBuf);

    // Exact 1x, 2x, 3x parallax wrapping left -> right across N=48 frames!
    const drawWrap = (cl, startOff, oy) => {
      const raw = startOff % WRAP;
      for (const shift of [-WRAP, 0, WRAP]) {
        const x = Math.round(raw + shift);
        if (x + cl.w >= x0 && x <= x1) blitCloud(cl, x, oy);
      }
    };

    drawWrap(cloudSm, 42 + (t / N) * WRAP, 30);
    drawWrap(cloudMd, 104 + ((t * 2) / N) * WRAP, 65);
    drawWrap(cloudLg, 22 + ((t * 3) / N) * WRAP, 98);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pixelclouds_hi;
},
function(){
const prismwave_hi = (() => {
  // 光波グラデパネル　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  function pack(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function mixRGB(a, b, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return [
      Math.round(a[0] + (b[0] - a[0]) * k),
      Math.round(a[1] + (b[1] - a[1]) * k),
      Math.round(a[2] + (b[2] - a[2]) * k)
    ];
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Four silky layered prism aurora waves: indigo-violet -> royal cobalt -> aqua -> pastel rose pink!
  const TOP_A = [28, 18, 76], TOP_B = [52, 34, 118];
  const LAYERS = [
    { base: [82, 54, 182],  hi: [158, 134, 248], deep: [46, 26, 118],  baseY: 42,  amp: 10.5, freq: 0.058, speed: 1, ph0: 0.4 },
    { base: [38, 126, 226], hi: [128, 212, 255], deep: [18, 74, 158],  baseY: 68,  amp: 11.8, freq: 0.050, speed: 2, ph0: 1.6 },
    { base: [42, 202, 228], hi: [182, 250, 255], deep: [18, 126, 158], baseY: 94,  amp: 11.0, freq: 0.062, speed: 1, ph0: 2.9 },
    { base: [244, 138, 188], hi: [255, 224, 240], deep: [182, 74, 134], baseY: 118, amp: 9.8,  freq: 0.055, speed: 2, ph0: 4.1 }
  ];
  const WHITE = [255, 255, 255];

  // Frameless square panel (x=16..143, y=16..143 -> 128x128 = 80.0% occ, NO frame!)
  const x0 = 16, y0 = 16, x1 = 143, y1 = 143;
  const ys = [new Float32Array(size), new Float32Array(size), new Float32Array(size), new Float32Array(size)];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    data.fill(0);

    for (let i = 0; i < 4; i++) {
      const l = LAYERS[i], arr = ys[i];
      for (let x = x0; x <= x1; x++) {
        arr[x] = l.baseY + Math.sin(x * l.freq - ph * l.speed + l.ph0) * l.amp
                         + Math.cos(x * 0.035 + ph) * 3.2;
      }
    }

    for (let y = y0; y <= y1; y++) {
      const topT = clamp((y - y0) / 48, 0, 1);
      for (let x = x0; x <= x1; x++) {
        const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.09;
        let rgb = mixRGB(TOP_A, TOP_B, clamp(topT + dither, 0, 1));
        const streak = 0.5 + 0.5 * Math.cos(x * 0.068 - ph * 2 + y * 0.022);

        for (let i = 0; i < 4; i++) {
          const ly = ys[i][x];
          if (y >= ly) {
            const dist = y - ly;
            const lay = LAYERS[i];
            if (dist < 2.6) {
              rgb = streak > 0.68 ? WHITE : lay.hi;
            } else if (dist < 8.5) {
              const kt = clamp((dist - 2.6) / 5.9 + dither, 0, 1);
              rgb = mixRGB(lay.hi, lay.base, kt);
            } else {
              const dt = clamp((dist - 8.5) / 28.0 + dither, 0, 1);
              rgb = mixRGB(lay.base, lay.deep, dt * 0.72);
              if (streak > 0.78) rgb = mixRGB(rgb, lay.hi, (streak - 0.78) / 0.22 * 0.38);
            }
          }
        }
        data[y * size + x] = pack(rgb[0], rgb[1], rgb[2]);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return prismwave_hi;
}
]);
