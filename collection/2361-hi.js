window.pixelBatch("2361-hi",[
function(){
const themetoggle_hi = (() => {
  // 明暗テーマ切替　12fps・48コマ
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
      a[0] + (b[0] - a[0]) * k,
      a[1] + (b[1] - a[1]) * k,
      a[2] + (b[2] - a[2]) * k
    ];
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(u) { const c = clamp(u, 0, 1); return c * c * (3 - 2 * c); }

  const OUT_D = [16, 20, 40];
  const OUT_L = [58, 78, 128];
  const DAY_TOP = [58, 152, 232], DAY_MID = [108, 204, 255], DAY_BOT = [168, 232, 255];
  const NGT_TOP = [14, 20, 48],   NGT_MID = [26, 38, 82],   NGT_BOT = [50, 68, 126];
  const GOLD_DK = [196, 120, 14], GOLD_MID = [255, 208, 52], GOLD_HI = [255, 250, 188];
  const WHITE = [255, 255, 255];
  const KNOB_MID = [228, 238, 250], KNOB_SHAD = [142, 164, 198], KNOB_OUT = [24, 34, 62];
  const CLOUD_SHAD = [206, 228, 248];

  function sdfCapsule(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const hw = (x1 - x0) * 0.5, hh = (y1 - y0) * 0.5;
    const qx = Math.max(0, Math.abs(x - cx) - (hw - r));
    const qy = Math.max(0, Math.abs(y - cy) - (hh - r));
    return Math.hypot(qx, qy) - r;
  }

  // Track spans x=15..144 (130px = 81.3% occ), y=45..114 (70px tall)
  const x0 = 15, y0 = 45, x1 = 144, y1 = 114, rad = 34.5;
  const trackPixels = [];
  for (let y = y0 - 2; y <= y1 + 2; y++) {
    for (let x = x0 - 2; x <= x1 + 2; x++) {
      const d = sdfCapsule(x, y, x0, y0, x1, y1, rad);
      if (d > 1.7) continue;
      trackPixels.push(x, y, d);
    }
  }

  const STARS = [[40, 64, 2.2], [58, 92, 1.8], [67, 67, 1.4], [36, 86, 1.5], [52, 74, 1.1]];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    let mode;
    if (u < 0.14) mode = 0;
    else if (u < 0.44) mode = ease((u - 0.14) / 0.30);
    else if (u < 0.64) mode = 1;
    else if (u < 0.94) mode = 1 - ease((u - 0.64) / 0.30);
    else mode = 0;

    data.fill(0);
    const knobX = 51 + mode * 57; // 51..108
    const knobY = 79.5;
    const knobR = 26.8;

    const bgTop = mixRGB(DAY_TOP, NGT_TOP, mode);
    const bgMid = mixRGB(DAY_MID, NGT_MID, mode);
    const bgBot = mixRGB(DAY_BOT, NGT_BOT, mode);

    for (let i = 0; i < trackPixels.length; i += 3) {
      const x = trackPixels[i], y = trackPixels[i + 1], d = trackPixels[i + 2];
      const idx = y * size + x;
      let rgb;
      if (d > 0.1) {
        rgb = y < 80 ? OUT_L : OUT_D;
      } else {
        const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.08;
        const vt = clamp((y - y0) / (y1 - y0) + dither, 0, 1);
        rgb = vt < 0.5 ? mixRGB(bgTop, bgMid, vt * 2) : mixRGB(bgMid, bgBot, (vt - 0.5) * 2);
        // Deep recessed inner top rim shadow + glossy lower lip
        if (d > -4.5) rgb = y < 80 ? mixRGB(rgb, OUT_D, 0.45) : mixRGB(rgb, WHITE, 0.36);

        // Day fluffy white clouds peeking right side when mode < 0.6
        if (mode < 0.6) {
          const cf = clamp((0.6 - mode) * 2.1, 0, 1);
          const dc1 = Math.hypot(x - 102, y - 92) - 11.5;
          const dc2 = Math.hypot(x - 117, y - 87) - 13.0;
          const dc3 = Math.hypot(x - 127, y - 96) - 9.8;
          const dc = Math.min(dc1, dc2, dc3);
          if (dc <= 0) {
            const clCol = y > 95 ? CLOUD_SHAD : WHITE;
            rgb = mixRGB(rgb, clCol, cf);
          }
        }
        // Night twinkling gold/white stars peeking left side when mode > 0.4
        if (mode > 0.4) {
          const sf = clamp((mode - 0.4) * 2.1, 0, 1);
          for (const [sx, sy, sr] of STARS) {
            const sd = Math.abs(x - sx) + Math.abs(y - sy);
            const tw = 0.75 + 0.25 * Math.sin(u * Math.PI * 4 + sx);
            if (sd <= sr * 1.4) rgb = mixRGB(rgb, GOLD_HI, sf * tw);
          }
        }

        // Cast drop shadow right behind sliding knob inside track
        const shd = Math.hypot(x - (knobX + 3.0), y - (knobY + 4.5));
        const kd = Math.hypot(x - knobX, y - knobY);
        if (shd <= knobR + 2.2 && kd > knobR) {
          const sAmt = shd < knobR ? 0.55 : 0.28;
          rgb = mixRGB(rgb, OUT_D, sAmt);
        }

        // Plump 3D white glossy knob with golden sun / crescent moon emblem!
        if (kd <= knobR + 1.4) {
          if (kd > knobR - 0.1) {
            rgb = KNOB_OUT;
          } else {
            const nx = (x - knobX) / knobR, ny = (y - knobY) / knobR;
            const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
            const lit = clamp(0.45 - nx * 0.35 - ny * 0.42 + nz * 0.32 + dither, 0, 1);
            rgb = lit < 0.42 ? mixRGB(KNOB_SHAD, KNOB_MID, lit / 0.42) : mixRGB(KNOB_MID, WHITE, (lit - 0.42) / 0.58);
            if (Math.hypot(nx + 0.36, ny + 0.38) < 0.24) rgb = WHITE;

            const ex = x - knobX, ey = y - knobY;
            if (mode < 0.5) {
              // Crisp golden sun + 8 sculpted rays
              const sr = Math.hypot(ex, ey);
              if (sr <= 10.2) {
                const sv = clamp(0.65 - (ex + ey) * 0.045, 0, 1);
                rgb = sr <= 4.5 ? GOLD_HI : mixRGB(GOLD_DK, GOLD_MID, sv);
              } else if (sr >= 12.6 && sr <= 17.5) {
                const ang = Math.atan2(ey, ex);
                const ray = Math.abs(Math.sin(ang * 4));
                if (ray < 0.26) rgb = ey > 4 ? GOLD_DK : GOLD_MID;
              }
            } else {
              // Sculpted golden crescent moon inside knob
              const dOut = Math.hypot(ex + 1.4, ey);
              const dCut = Math.hypot(ex - 6.0, ey + 3.2);
              if (dOut <= 13.0 && dCut >= 9.6) {
                const mv = clamp(0.55 - (ex + ey) * 0.045, 0, 1);
                rgb = ex < -4 && ey < 2 ? GOLD_HI : mixRGB(GOLD_DK, GOLD_MID, mv);
              }
            }
          }
        }
      }
      data[idx] = pack(Math.round(rgb[0]), Math.round(rgb[1]), Math.round(rgb[2]));
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return themetoggle_hi;
},
function(){
const toastnotice_hi = (() => {
  // トースト通知　12fps・48コマ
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function easeOutBack(u) {
    const c1 = 1.65, c3 = c1 + 1, x = clamp(u, 0, 1);
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  }
  function ease(u) { const c = clamp(u, 0, 1); return c * c * (3 - 2 * c); }

  const P = {
    outD: hex("#0c1020"), outL: hex("#354776"), white: hex("#ffffff"),
    n: [hex("#111730"), hex("#182246"), hex("#223060"), hex("#324682"), hex("#4d66ad"), hex("#7c96d6")],
    g: [hex("#0d4f28"), hex("#198444"), hex("#2ec468"), hex("#6cf09a"), hex("#ccffd9")],
    barD: hex("#8fa4c8"), barM: hex("#cbd9ef"), barL: hex("#f0f5fc")
  };

  function sdfRR(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const hw = (x1 - x0) * 0.5, hh = (y1 - y0) * 0.5;
    const qx = Math.max(0, Math.abs(x - cx) - (hw - r));
    const qy = Math.max(0, Math.abs(y - cy) - (hh - r));
    return Math.hypot(qx, qy) - r;
  }

  function distSeg(px, py, ax, ay, bx, by) {
    const ex = bx - ax, ey = by - ay;
    const k = clamp(((px - ax) * ex + (py - ay) * ey) / (ex * ex + ey * ey), 0, 1);
    return Math.hypot(px - (ax + ex * k), py - (ay + ey * k));
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Frame 0 showcases card risen proudly with glowing green check!
    const u = ((t / N) + 0.42) % 1;
    data.fill(0);

    let rise = 1, flash = 0;
    if (u < 0.24) rise = easeOutBack(u / 0.24);
    else if (u < 0.62) {
      rise = 1;
      if (u >= 0.28 && u <= 0.56) flash = Math.sin(((u - 0.28) / 0.28) * Math.PI);
    } else if (u < 0.86) rise = 1 - ease((u - 0.62) / 0.24);
    else rise = 0;

    const offsetY = Math.round((1 - rise) * 26);
    const x0 = 16, x1 = 143; // 128px wide = 80.0% occ
    const y0 = Math.max(18, 45 + offsetY);
    const y1 = Math.min(size - 12, 108 + offsetY);
    const cy = Math.round((y0 + y1) * 0.5) - 2;

    for (let y = y0 - 2; y <= y1 + 2; y++) {
      for (let x = x0 - 2; x <= x1 + 2; x++) {
        const d = sdfRR(x, y, x0, y0, x1, y1, 13.5);
        if (d > 1.5) continue;
        const idx = y * size + x;
        if (d > 0) {
          data[idx] = y < y0 + 18 ? P.outL : P.outD;
          continue;
        }
        const dither = bayer[y & 3][x & 3] / 16;
        const v = clamp(0.66 - ((y - y0) / (y1 - y0)) * 0.54 - ((x - x0) / (x1 - x0)) * 0.14, 0, 1);
        let col = P.n[clamp(Math.round((v + (dither - 0.5) * 0.12) * 5), 0, 5)];
        if (y >= y1 - 7.5) col = mixC(P.n[0], P.n[1], dither > 0.5 ? 0.5 : 0);
        else if (y >= y1 - 9.5 && x >= x0 + 12 && x <= x1 - 12) col = P.n[4];
        if (y <= y0 + 2.5) col = P.n[4];
        if (y <= y0 + 4.5 && y > y0 + 2.5 && x >= x0 + 14 && x <= x1 - 16) col = P.n[5];
        if (x <= x0 + 2.5 && y < y1 - 8) col = P.n[3];

        // Left emerald accent strip
        if (x >= x0 + 3 && x <= x0 + 9 && y >= y0 + 11 && y <= y1 - 14) {
          col = y < cy ? P.g[3] : P.g[2];
          if (x === x0 + 3) col = P.g[4];
        }

        // Green circular check badge (cx=50)
        const cd = Math.hypot(x - 51, y - cy);
        if (cd <= 18.8) {
          if (cd > 17.2) col = y < cy ? P.g[4] : P.outD;
          else {
            const nx = (x - 51) / 17.2, ny = (y - cy) / 17.2;
            const gv = clamp(0.55 - nx * 0.35 - ny * 0.42 + flash * 0.35, 0, 1);
            col = P.g[clamp(Math.round((gv + (dither - 0.5) * 0.12) * 4), 0, 4)];
            if (flash > 0.5 && cd < 13) col = mixC(P.g[4], P.white, flash * 0.85);
            if (Math.hypot(nx + 0.36, ny + 0.36) < 0.22) col = P.white;
          }
          // Thick crisp white checkmark
          const dC1 = distSeg(x, y, 42, cy, 48, cy + 7);
          const dC2 = distSeg(x, y, 48, cy + 7, 61, cy - 6);
          const dCk = Math.min(dC1, dC2);
          const dSh = Math.min(distSeg(x, y, 42, cy + 3, 48, cy + 10), distSeg(x, y, 48, cy + 10, 61, cy - 3));
          if (dCk <= 2.9) col = y < cy - 1 || flash > 0.3 ? P.white : P.barL;
          else if (dSh <= 2.9 && cd < 15.5) col = P.g[0];
        }

        // Two crisp white horizontal bars on right (no text)
        const b1 = sdfRR(x, y, 81, cy - 11, 128, cy - 3, 3.2);
        const b2 = sdfRR(x, y, 81, cy + 4, 111, cy + 11, 3.0);
        if (b1 <= 0) col = y <= cy - 9 ? P.white : (y >= cy - 4 ? P.barD : P.barM);
        else if (b2 <= 0) col = y <= cy + 6 ? P.barL : (y >= cy + 10 ? P.barD : P.barM);

        data[idx] = col;
      }
    }

    // Sparkle star above green check during flash
    if (flash > 0.35 && y0 >= 22) {
      const sx = 63, sy = y0 - 6;
      const sp = Math.round(4 + flash * 6);
      for (let i = -sp; i <= sp; i++) {
        const c = Math.abs(i) <= Math.ceil(sp * 0.45) ? P.white : P.g[4];
        if (sx + i >= 8 && sx + i < size - 8) data[sy * size + sx + i] = c;
        if (sy + i >= 8 && sy + i < size - 8) data[(sy + i) * size + sx] = c;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return toastnotice_hi;
},
function(){
const spinnerdots_hi = (() => {
  // ドット読み込み　12fps・36コマ
  const size = 160;
  const N = 36;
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const P = {
    outD: hex("#0e1834"), outL: hex("#2d4e8f"), white: hex("#ffffff"),
    bl: [hex("#123686"), hex("#1b58ba"), hex("#2e82ea"), hex("#5eb2ff"), hex("#9cd6ff"), hex("#d4f2ff")],
    shRim: hex("#94a9cc"), shCore: hex("#6179a6")
  };

  // Pre-rendered crisp glossy sphere helper — NO outer frame, NO text!
  const xs = [35, 80, 125]; // spans x=16..144 (129px = 80.6% occ)
  const baseY = 98;
  const rad = 17.5;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.fill(0);

    for (let i = 0; i < 3; i++) {
      let ph = (t / N) + 0.22 - i * 0.20;
      ph = ((ph % 1) + 1) % 1;
      let jump = 0, squash = 0;
      if (ph < 0.46) jump = Math.sin((ph / 0.46) * Math.PI);
      else if (ph < 0.56) squash = Math.sin(((ph - 0.46) / 0.10) * Math.PI) * 0.14;

      const cx = xs[i];
      const cy = baseY - jump * 40;
      const rx = rad * (1 + squash);
      const ry = rad * (1 - squash);

      // Ground contact shadow shrinking smoothly as orb rises
      const shW = rx * (0.95 - jump * 0.38);
      const shH = 5.4 * (1 - jump * 0.32);
      const sy0 = Math.floor(baseY + 21 - shH), sy1 = Math.ceil(baseY + 21 + shH);
      const sx0 = Math.floor(cx - shW), sx1 = Math.ceil(cx + shW);
      for (let sy = sy0; sy <= sy1; sy++) {
        for (let sx = sx0; sx <= sx1; sx++) {
          const nd = Math.hypot((sx - cx) / shW, (sy - (baseY + 21)) / shH);
          if (nd <= 1.0) {
            const dither = bayer[sy & 3][sx & 3] / 16;
            if (nd < 0.58) data[sy * size + sx] = P.shCore;
            else if (nd < 0.85 || dither > 0.45) data[sy * size + sx] = P.shRim;
          }
        }
      }

      // Glossy 3D orb shifting luminous aqua at apex
      const bright = jump * 0.38;
      const rrX = Math.ceil(rx + 2), rrY = Math.ceil(ry + 2);
      for (let dy = -rrY; dy <= rrY; dy++) {
        for (let dx = -rrX; dx <= rrX; dx++) {
          const nx = dx / rx, ny = dy / ry;
          const d = Math.hypot(nx, ny);
          if (d > 1.08) continue;
          const ox = Math.round(cx + dx), oy = Math.round(cy + dy);
          const idx = oy * size + ox;
          if (d > 1.0) {
            data[idx] = (nx + ny < -0.25) ? P.outL : P.outD;
            continue;
          }
          const nz = Math.sqrt(Math.max(0, 1 - d * d));
          const dither = bayer[oy & 3][ox & 3] / 16;
          // Soft studio sphere lighting + bottom cool bounce
          const bounce = d > 0.72 && ny > 0.35 ? 0.18 * ((d - 0.72) / 0.28) : 0;
          const v = clamp(0.32 - nx * 0.34 - ny * 0.40 + nz * 0.34 + bounce + bright, 0, 1);
          let col = P.bl[clamp(Math.round((v + (dither - 0.5) * 0.12) * 5), 0, 5)];
          if (Math.hypot(nx + 0.36, ny + 0.38) < 0.24) col = P.white;
          else if (Math.hypot(nx + 0.18, ny + 0.56) < 0.12) col = P.bl[5];
          if (d > 0.88 && nx + ny > 0.4) col = P.bl[0];
          data[idx] = col;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return spinnerdots_hi;
},
function(){
const spinnerorbit_hi = (() => {
  // 軌道スピナー　12fps・48コマ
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const P = {
    outD: hex("#0c1020"), outL: hex("#2d4578"), white: hex("#ffffff"),
    nav: [hex("#131d3d"), hex("#1f3062"), hex("#2e478c"), hex("#5472ba"), hex("#8aa6e6")],
    cyn: [hex("#104e8a"), hex("#1e82cc"), hex("#38b8f2"), hex("#86dbff"), hex("#ccf3ff")]
  };

  function angDiff(a, b) {
    let d = a - b;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return d;
  }

  // Precompute ring pixel metadata so every frame runs in ~0.15ms!
  const cx = 79.5, cy = 79.5;
  const rOut = 56.5, rIn = 34.0; // outer ring radius+halfT+out = ~63px -> 126px = 78.8% occ
  const outRing = [], inRing = [];
  for (let y = 12; y < 148; y++) {
    for (let x = 12; x < 148; x++) {
      const dx = x - cx, dy = y - cy;
      const d = Math.hypot(dx, dy);
      const a = Math.atan2(dy, dx);
      if (Math.abs(d - rOut) <= 5.8) outRing.push(x, y, d, a, dy);
      if (Math.abs(d - rIn) <= 5.4) inRing.push(x, y, d, a, dy);
    }
  }

  // Precompute center anchor jewel
  const centerJewel = [];
  for (let dy = -9; dy <= 9; dy++) {
    for (let dx = -9; dx <= 9; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 8.2) centerJewel.push(dx, dy, d);
    }
  }

  function drawOrb(ox, oy, rad) {
    const ix = Math.round(ox), iy = Math.round(oy);
    const rr = Math.ceil(rad + 2);
    for (let dy = -rr; dy <= rr; dy++) {
      for (let dx = -rr; dx <= rr; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > rad + 1.5) continue;
        const px = ix + dx, py = iy + dy;
        const idx = py * size + px;
        if (d > rad) data[idx] = (dx + dy < -2) ? P.cyn[4] : P.outD;
        else if (d <= rad - 3.0) data[idx] = P.white;
        else data[idx] = mixC(P.cyn[4], P.white, clamp(1 - (d - (rad - 3.0)) / 3.0, 0, 1));
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    data.fill(0);

    const aOut = -Math.PI * 0.35 + ph;   // clockwise
    const aIn = Math.PI * 0.75 - ph;     // counter-clockwise

    // Outer deep-navy ring + luminous comet trail
    for (let i = 0; i < outRing.length; i += 5) {
      const x = outRing[i], y = outRing[i + 1], d = outRing[i + 2], a = outRing[i + 3], dy = outRing[i + 4];
      const idx = y * size + x;
      const dist = Math.abs(d - rOut);
      if (dist > 4.4) {
        data[idx] = dy < 0 ? P.outL : P.outD;
        continue;
      }
      const dither = bayer[y & 3][x & 3] / 16;
      const trail = angDiff(aOut, a);
      let col;
      if (trail >= 0 && trail < 1.55) {
        const f = clamp(1 - trail / 1.55, 0, 1);
        col = f > 0.72 ? mixC(P.cyn[3], P.white, (f - 0.72) / 0.28)
            : (f > 0.35 ? mixC(P.cyn[2], P.cyn[3], (f - 0.35) / 0.37) : mixC(P.nav[2], P.cyn[2], f / 0.35));
      } else {
        const v = clamp(0.56 - (dy / rOut) * 0.28 - (dist / 4.4) * 0.26, 0, 1);
        col = P.nav[clamp(Math.round((v + (dither - 0.5) * 0.14) * 4), 0, 4)];
      }
      data[idx] = col;
    }

    // Inner bright-cyan ring + opposite comet trail
    for (let i = 0; i < inRing.length; i += 5) {
      const x = inRing[i], y = inRing[i + 1], d = inRing[i + 2], a = inRing[i + 3], dy = inRing[i + 4];
      const idx = y * size + x;
      const dist = Math.abs(d - rIn);
      if (dist > 4.0) {
        data[idx] = dy < 0 ? P.cyn[3] : P.outD;
        continue;
      }
      const dither = bayer[y & 3][x & 3] / 16;
      const trail = angDiff(a, aIn);
      let col;
      if (trail >= 0 && trail < 1.65) {
        const f = clamp(1 - trail / 1.65, 0, 1);
        col = f > 0.68 ? mixC(P.cyn[4], P.white, (f - 0.68) / 0.32) : mixC(P.cyn[2], P.cyn[4], f / 0.68);
      } else {
        const v = clamp(0.60 - (dy / rIn) * 0.24 - (dist / 4.0) * 0.24, 0, 1);
        col = P.cyn[clamp(Math.round((v + (dither - 0.5) * 0.14) * 4), 0, 4)];
      }
      data[idx] = col;
    }

    // Center anchor jewel dot
    for (let i = 0; i < centerJewel.length; i += 3) {
      const dx = centerJewel[i], dy = centerJewel[i + 1], d = centerJewel[i + 2];
      const idx = (80 + dy) * size + (80 + dx);
      if (d > 6.8) data[idx] = P.outD;
      else if (Math.hypot(dx + 2.2, dy + 2.2) < 2.2) data[idx] = P.white;
      else data[idx] = P.cyn[clamp(Math.round((0.7 - (dx + dy) * 0.05) * 4), 0, 4)];
    }

    // Two white luminous spheres orbiting oppositely
    drawOrb(cx + Math.cos(aOut) * rOut, cy + Math.sin(aOut) * rOut, 10.6);
    drawOrb(cx + Math.cos(aIn) * rIn, cy + Math.sin(aIn) * rIn, 9.4);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return spinnerorbit_hi;
},
function(){
const spinnerbars_hi = (() => {
  // バー読み込み　12fps・36コマ
  const size = 160;
  const N = 36;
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const P = {
    outD: hex("#0e1834"), outL: hex("#2c5896"), white: hex("#ffffff"),
    aq: [hex("#114585"), hex("#1c78c2"), hex("#34b2ed"), hex("#74d4ff"), hex("#c2f0ff")]
  };

  function sdfRR(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const hw = (x1 - x0) * 0.5, hh = (y1 - y0) * 0.5;
    const qx = Math.max(0, Math.abs(x - cx) - (hw - r));
    const qy = Math.max(0, Math.abs(y - cy) - (hh - r));
    return Math.hypot(qx, qy) - r;
  }

  // 5 vertical aqua rounded bars spanning x=18..141 (124px = 77.5% occ), NO frame, NO text
  const barXs = [18, 44, 70, 96, 122];
  const barW = 20;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.fill(0);

    for (let i = 0; i < 5; i++) {
      let ph = (t / N) - i * 0.14;
      ph = ((ph % 1) + 1) % 1;
      const wave = Math.pow(0.5 + 0.5 * Math.cos(ph * Math.PI * 2), 1.65);
      const hh = Math.round(21 + wave * 40); // height 43..123px -> ~77% occ vertically too
      const x0 = barXs[i], x1 = x0 + barW - 1;
      const y0 = 80 - hh, y1 = 79 + hh;
      const r = 9.0;

      for (let y = y0 - 2; y <= y1 + 2; y++) {
        for (let x = x0 - 2; x <= x1 + 2; x++) {
          const d = sdfRR(x, y, x0, y0, x1, y1, r);
          if (d > 1.45) continue;
          const idx = y * size + x;
          if (d > 0) {
            data[idx] = (x < (x0 + x1) * 0.5 && y < y1 - 8) ? P.outL : P.outD;
            continue;
          }
          const dither = bayer[y & 3][x & 3] / 16;
          // Cylindrical vertical sheen + bright apex white glow!
          const uBar = (x - x0) / barW;
          const vBar = (y - y0) / (y1 - y0);
          const cyl = Math.sin(uBar * Math.PI);
          let val = 0.25 + cyl * 0.36 + (1 - vBar) * 0.24 + wave * 0.34;
          let col = P.aq[clamp(Math.round((val + (dither - 0.5) * 0.12) * 4), 0, 4)];
          if (wave > 0.72 && cyl > 0.45 && vBar < 0.75) {
            col = mixC(col, P.white, (wave - 0.72) / 0.28 * 0.9);
          }
          if (x <= x0 + 3.0 && y < y1 - 6) col = mixC(P.aq[4], P.white, wave * 0.7);
          else if (x >= x1 - 2.5 || y >= y1 - 5.0) col = wave > 0.65 ? P.aq[1] : P.aq[0];
          if (y <= y0 + 5.0 && x > x0 + 2 && x < x1 - 2) col = mixC(P.aq[4], P.white, 0.35 + wave * 0.65);
          // Glossy vertical pill highlight on upper-left of tallest bars
          if (wave > 0.5 && x >= x0 + 4 && x <= x0 + 7 && y >= y0 + 7 && y <= y0 + 20) col = P.white;
          data[idx] = col;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return spinnerbars_hi;
},
function(){
const spinnerpulse_hi = (() => {
  // パルス待機　12fps・48コマ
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
      a[0] + (b[0] - a[0]) * k,
      a[1] + (b[1] - a[1]) * k,
      a[2] + (b[2] - a[2]) * k
    ];
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const K_OUTD = [14, 24, 52], K_OUTL = [48, 86, 152];
  const CORE_LO = [18, 56, 138], CORE_MID = [36, 128, 236], CORE_HI = [128, 212, 255];
  const WHITE = [255, 255, 255];
  const RING_BRIGHT = [54, 186, 252], RING_MID = [106, 206, 248], RING_FADE = [182, 218, 244];
  const RING_RIM_STRONG = [24, 78, 158], RING_RIM_SOFT = [118, 162, 214];

  // Precompute center distance + normalized coords for fast ring rendering
  const cx = 79.5, cy = 79.5;
  const distBuf = new Float32Array(size * size);
  const dxBuf = new Float32Array(size * size);
  const dyBuf = new Float32Array(size * size);
  for (let y = 10; y < 150; y++) {
    for (let x = 10; x < 150; x++) {
      const i = y * size + x;
      const dx = x - cx, dy = y - cy;
      dxBuf[i] = dx; dyBuf[i] = dy;
      distBuf[i] = Math.hypot(dx, dy);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.fill(0);

    const r1 = (t / N + 0.16) % 1;
    const r2 = (t / N + 0.66) % 1;
    const rings = [r1, r2];
    const pulse = 0.5 + 0.5 * Math.cos((t / N) * Math.PI * 4);
    const coreR = 22.0 + pulse * 3.4;

    for (let y = 11; y < 149; y++) {
      for (let x = 11; x < 149; x++) {
        const i = y * size + x;
        const d = distBuf[i];
        if (d > 68.0) continue;
        const dx = dxBuf[i], dy = dyBuf[i];
        const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.12;
        let rgb = null;

        // Expanding translucent-look aqua rings (strictly opaque alpha=255 + Bayer edge softening!)
        for (const p of rings) {
          const rad = 25.0 + p * 40.0; // max radius 65 -> diameter 130px = 81.3% occ
          const halfT = 6.2 - p * 2.6;
          const delta = Math.abs(d - rad);
          if (delta <= halfT + 1.8) {
            // Subtle Bayer fade near very end of ring lifecycle
            if (p > 0.80 && delta > halfT - 0.5 && dither > (1 - p) * 2.5 - 0.4) continue;
            const fillCol = mixRGB(RING_BRIGHT, RING_FADE, p * 0.82);
            const rimCol = mixRGB(RING_RIM_STRONG, RING_RIM_SOFT, p * 0.78);
            let c;
            if (delta > halfT) c = rimCol;
            else if (d < rad - 1.0 && p < 0.55) c = mixRGB(fillCol, WHITE, 0.45 * (1 - p));
            else if (d > rad + 1.0) c = mixRGB(fillCol, rimCol, 0.35);
            else c = mixRGB(fillCol, RING_MID, p * 0.5 + dither * 0.5);
            rgb = rgb === null ? c : mixRGB(rgb, c, 0.65);
          }
        }

        // Solid plump glossy blue core sphere pulsing gently in center
        if (d <= coreR + 1.8) {
          if (d > coreR) {
            rgb = dx + dy < -8 ? K_OUTL : K_OUTD;
          } else {
            const nx = dx / coreR, ny = dy / coreR;
            const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
            const v = clamp(0.38 - nx * 0.35 - ny * 0.40 + nz * 0.32 + dither, 0, 1);
            rgb = v < 0.4 ? mixRGB(CORE_LO, CORE_MID, v / 0.4) : mixRGB(CORE_MID, CORE_HI, (v - 0.4) / 0.6);
            if (Math.hypot(nx + 0.36, ny + 0.38) < 0.24) rgb = WHITE;
            else if (Math.hypot(nx + 0.16, ny + 0.56) < 0.11) rgb = CORE_HI;
            if (d > coreR - 2.4 && nx + ny > 0.35) rgb = CORE_LO;
          }
        }

        if (rgb !== null) {
          data[i] = pack(Math.round(rgb[0]), Math.round(rgb[1]), Math.round(rgb[2]));
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return spinnerpulse_hi;
},
function(){
const skeletonui_hi = (() => {
  // 骨格プレビュー　12fps・48コマ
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
  function sdfRR(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const hw = (x1 - x0) * 0.5, hh = (y1 - y0) * 0.5;
    const qx = Math.max(0, Math.abs(x - cx) - (hw - r));
    const qy = Math.max(0, Math.abs(y - cy) - (hh - r));
    return Math.hypot(qx, qy) - r;
  }

  const OUT_D = [46, 58, 86], OUT_L = [110, 128, 160];
  const CARD_LO = [178, 194, 218], CARD_MID = [228, 236, 248], CARD_HI = [248, 251, 255];
  const SK_OUT = [92, 108, 138], SK_LO = [148, 164, 190], SK_MID = [184, 198, 220], SK_HI = [212, 224, 240];
  const SHIM_A = [238, 246, 255], SHIM_B = [255, 255, 255];

  // Precompute card + rounded square + 2 right-side placeholder bars (NO text, NO icons!)
  // Card x=16..143 (128px = 80.0% occ), y=42..117 (76px tall)
  const bx0 = 16, by0 = 42, bx1 = 143, by1 = 117;
  const pxIdx = [], pxRGB = [], pxOnShape = [];
  for (let y = by0 - 2; y <= by1 + 2; y++) {
    for (let x = bx0 - 2; x <= bx1 + 2; x++) {
      const d = sdfRR(x, y, bx0, by0, bx1, by1, 14.0);
      if (d > 1.45) continue;
      let rgb, onShape = 0;
      if (d > 0) {
        rgb = y < 80 ? OUT_L : OUT_D;
        onShape = -1;
      } else {
        const dither = bayer[y & 3][x & 3] / 16;
        rgb = y <= by0 + 3 ? CARD_HI : (y >= by1 - 6 ? CARD_LO : CARD_MID);
        if (y >= by1 - 9 && y < by1 - 6 && dither > 0.45) rgb = CARD_LO;
        if (y <= by0 + 5 && y > by0 + 3) rgb = mixRGB(CARD_MID, CARD_HI, 0.5);

        // Left pale-gray rounded square (28..70, 56..98)
        const dSq = sdfRR(x, y, 28, 56, 70, 98, 8.2);
        // Top right bar (79..131, 59..74)
        const dB1 = sdfRR(x, y, 79, 59, 131, 74, 6.2);
        // Bottom right shorter bar (79..114, 81..96)
        const dB2 = sdfRR(x, y, 79, 81, 114, 96, 6.2);

        if (dSq <= 1.0) {
          onShape = 1;
          if (dSq > 0) rgb = SK_OUT;
          else if (y >= 94 || x >= 66) rgb = SK_LO;
          else if (y <= 60 || x <= 32) rgb = SK_HI;
          else rgb = SK_MID;
        } else if (dB1 <= 1.0) {
          onShape = 1;
          if (dB1 > 0) rgb = SK_OUT;
          else if (y >= 71) rgb = SK_LO;
          else if (y <= 62) rgb = SK_HI;
          else rgb = SK_MID;
        } else if (dB2 <= 1.0) {
          onShape = 1;
          if (dB2 > 0) rgb = SK_OUT;
          else if (y >= 93) rgb = SK_LO;
          else if (y <= 84) rgb = SK_HI;
          else rgb = SK_MID;
        }
      }
      pxIdx.push(y * size + x);
      pxRGB.push(rgb[0], rgb[1], rgb[2]);
      pxOnShape.push(onShape);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Diagonal white light band gliding continuously bottom-left -> top-right
    const diagPos = 10 + ((t / N) + 0.35) % 1 * 270;
    data.fill(0);

    for (let i = 0; i < pxIdx.length; i++) {
      const idx = pxIdx[i];
      const onS = pxOnShape[i];
      let r = pxRGB[i * 3], g = pxRGB[i * 3 + 1], b = pxRGB[i * 3 + 2];

      if (onS >= 0) {
        const x = idx % size, y = (idx / size) | 0;
        const d = Math.abs((x + (size - y) * 0.72) - diagPos);
        if (d < 10.5) {
          r = 255; g = 255; b = 255;
        } else if (d < 24.0) {
          const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.14;
          const k = Math.max(0, Math.min(1, ((24.0 - d) / 13.5) * 0.85 + dither));
          const tgt = onS ? SHIM_B : SHIM_A;
          r = Math.round(r + (tgt[0] - r) * k);
          g = Math.round(g + (tgt[1] - g) * k);
          b = Math.round(b + (tgt[2] - b) * k);
        }
      }
      data[idx] = pack(r, g, b);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return skeletonui_hi;
},
function(){
const commandpalette_hi = (() => {
  // コマンド検索窓　12fps・48コマ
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const P = {
    outD: hex("#0c1020"), outL: hex("#354776"), white: hex("#ffffff"),
    n: [hex("#10162d"), hex("#172145"), hex("#22305e"), hex("#324580"), hex("#4c65ab"), hex("#7c96d8")],
    recD: hex("#0b1022"), recM: hex("#131c3a"), recRim: hex("#314474"),
    cy: [hex("#145096"), hex("#268cd8"), hex("#54c4ff"), hex("#baf0ff")],
    barD: hex("#526694"), barM: hex("#94a9d1"), barL: hex("#ccd9ef"),
    actBgD: hex("#1a489c"), actBgL: hex("#2c74df"),
    actBarD: hex("#2b88f2"), actBarL: hex("#8ce0ff")
  };

  function sdfRR(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const hw = (x1 - x0) * 0.5, hh = (y1 - y0) * 0.5;
    const qx = Math.max(0, Math.abs(x - cx) - (hw - r));
    const qy = Math.max(0, Math.abs(y - cy) - (hh - r));
    return Math.hypot(qx, qy) - r;
  }

  // Pre-render dark navy rounded command panel casing + search recess (x=18..141, y=20..138 -> 124px = 77.5% occ)
  const baseBuf = new Uint32Array(size * size);
  const bx0 = 18, by0 = 20, bx1 = 141, by1 = 138;
  for (let y = by0 - 2; y <= by1 + 2; y++) {
    for (let x = bx0 - 2; x <= bx1 + 2; x++) {
      const d = sdfRR(x, y, bx0, by0, bx1, by1, 14.0);
      if (d > 1.5) continue;
      const idx = y * size + x;
      if (d > 0) {
        baseBuf[idx] = y < 60 || x < 50 ? P.outL : P.outD;
        continue;
      }
      const dither = bayer[y & 3][x & 3] / 16;
      const v = clamp(0.60 - ((y - by0) / (by1 - by0)) * 0.44 - ((x - bx0) / (bx1 - bx0)) * 0.14, 0, 1);
      let col = P.n[clamp(Math.round((v + (dither - 0.5) * 0.12) * 5), 0, 5)];
      if (y >= by1 - 8) col = mixC(P.n[0], P.n[1], dither > 0.5 ? 0.5 : 0);
      else if (y >= by1 - 10 && x >= bx0 + 12 && x <= bx1 - 12) col = P.n[4];
      if (y <= by0 + 2.5) col = P.n[4];
      if (y <= by0 + 4.5 && y > by0 + 2.5 && x >= bx0 + 14 && x <= bx1 - 16) col = P.n[5];
      if (x <= bx0 + 2.5 && y < by1 - 8) col = P.n[3];

      // Recessed top search bar (28..131, 32..61)
      const sd = sdfRR(x, y, 28, 32, 131, 61, 7.2);
      if (sd <= 1.0) {
        if (sd > 0) col = y > 50 ? P.recRim : P.outD;
        else col = (y <= 35 || x <= 31) ? P.recD : P.recM;
      }
      // Subtle blank cursor/search bar hint beside magnifying glass
      const cd = sdfRR(x, y, 71, 43, 114, 50, 2.5);
      if (cd <= 0) col = y <= 45 ? P.barL : P.barD;

      // Crisp bevel divider below search well
      if (y >= 66 && y <= 67 && x >= 22 && x <= 137) col = P.outD;
      else if (y === 68 && x >= 26 && x <= 133) col = P.n[4];

      baseBuf[idx] = col;
    }
  }

  function distSeg(px, py, ax, ay, bx, by) {
    const ex = bx - ax, ey = by - ay;
    const k = clamp(((px - ax) * ex + (py - ay) * ey) / (ex * ex + ey * ey), 0, 1);
    return Math.hypot(px - (ax + ex * k), py - (ay + ey * k));
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.set(baseBuf);

    // Phase timeline (48f): 0..9 glass flash + row 0, 10..21 row 1, 22..33 row 2, 34..47 rest
    let glassFlash = false, activeRow = -1;
    if (t < 10) { glassFlash = t < 7; activeRow = 0; }
    else if (t < 22) activeRow = 1;
    else if (t < 34) activeRow = 2;

    // 1. Cyan magnifying glass in top search well (cx=46, cy=45)
    const lx = 46, ly = 45;
    for (let y = 32; y <= 61; y++) {
      for (let x = 33; x <= 63; x++) {
        const dx = x - lx, dy = y - ly;
        const d = Math.hypot(dx, dy);
        const hDist = distSeg(x, y, 52.5, 51.5, 59.5, 58.0);
        const idx = y * size + x;
        if (d <= 10.6 && d >= 5.6) {
          const v = clamp(0.66 - (dx + dy) * 0.04, 0, 1);
          data[idx] = glassFlash ? P.white : P.cy[clamp(Math.round(v * 3), 0, 3)];
        } else if (d < 5.6) {
          data[idx] = glassFlash ? P.cy[3] : (dx + dy < -2 ? mixC(P.recM, P.cy[2], 0.35) : P.recM);
          if (Math.hypot(dx + 2.2, dy + 2.2) < 1.5) data[idx] = P.white;
        } else if (hDist <= 2.4 && x >= 52 && y >= 50) {
          data[idx] = glassFlash ? P.cy[3] : (y - x < 0 ? P.cy[2] : P.cy[0]);
        }
      }
    }
    if (glassFlash) {
      for (let i = -5; i <= 5; i++) {
        const c = Math.abs(i) <= 2 ? P.white : P.cy[3];
        data[38 * size + 40 + i] = c;
        data[(38 + i) * size + 40] = c;
      }
    }

    // Smooth pulsing cursor bar inside top search well beside magnifying glass
    const caretOn = (t % 12) < 6;
    const caretGlow = 0.5 + 0.5 * Math.cos((t / N) * Math.PI * 4);
    if (caretOn) {
      for (let y = 41; y <= 52; y++) {
        data[y * size + 67] = P.cy[3];
        data[y * size + 68] = P.white;
      }
    }
    // Subtle shimmer glide along active search bar hint
    const barWave = 72 + Math.floor(((t / N) * 42) % 42);
    for (let x = 72; x <= 113; x++) {
      const dist = Math.abs(x - barWave);
      if (dist < 6) {
        const c = dist < 2 ? P.white : P.cy[3];
        data[44 * size + x] = c;
        data[45 * size + x] = c;
      }
    }

    // 2. Three stacked horizontal command bars (no text!)
    const rowYs = [77, 96, 115];
    const rowLens = [82, 67, 52];
    for (let r = 0; r < 3; r++) {
      const ry0 = rowYs[r], ry1 = ry0 + 13;
      const isAct = r === activeRow;
      if (isAct) {
        // Highlighted glowing blue pill backing active row with gentle shimmer
        for (let y = ry0 - 2; y <= ry1 + 2; y++) {
          for (let x = 29; x <= 130; x++) {
            const d = sdfRR(x, y, 29, ry0 - 2, 130, ry1 + 2, 5.5);
            if (d <= 0) {
              const dither = bayer[y & 3][x & 3] / 16;
              let col = y < ry0 + 1 ? mixC(P.actBarL, P.white, 0.35 * caretGlow) : (y > ry1 ? P.actBgD : (y < ry0 + 5 || dither > 0.5 ? P.actBgL : P.actBgD));
              if (x <= 34 && y >= ry0 + 1 && y <= ry1 - 1) col = caretGlow > 0.5 ? P.cy[3] : P.cy[2];
              data[y * size + x] = col;
            }
          }
        }
      }
      const bxEnd = 41 + rowLens[r];
      for (let y = ry0 + 3; y <= ry1 - 3; y++) {
        for (let x = 41; x <= bxEnd; x++) {
          const d = sdfRR(x, y, 41, ry0 + 3, bxEnd, ry1 - 3, 3.0);
          if (d <= 0) {
            if (isAct) data[y * size + x] = y <= ry0 + 4 ? P.white : (y >= ry1 - 4 ? P.actBarD : P.actBarL);
            else data[y * size + x] = y <= ry0 + 4 ? P.barL : (y >= ry1 - 4 ? P.barD : P.barM);
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return commandpalette_hi;
},
function(){
const breadcrumb_hi = (() => {
  // パンくず階層　12fps・48コマ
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const P = {
    outD: hex("#0e1630"), outL: hex("#324e8c"), white: hex("#ffffff"),
    bl: [hex("#123278"), hex("#1c56b4"), hex("#2e80e6"), hex("#65b6ff"), hex("#c2e9ff")],
    ch: [hex("#2a3e6b"), hex("#5472a6"), hex("#8aa8d6"), hex("#cfe4ff")]
  };

  function sdfRR(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const hw = (x1 - x0) * 0.5, hh = (y1 - y0) * 0.5;
    const qx = Math.max(0, Math.abs(x - cx) - (hw - r));
    const qy = Math.max(0, Math.abs(y - cy) - (hh - r));
    return Math.hypot(qx, qy) - r;
  }
  function distSeg(px, py, ax, ay, bx, by) {
    const ex = bx - ax, ey = by - ay;
    const k = clamp(((px - ax) * ex + (py - ay) * ey) / (ex * ex + ey * ey), 0, 1);
    return Math.hypot(px - (ax + ex * k), py - (ay + ey * k));
  }
  function pulse(u, c, w) {
    let d = Math.abs(u - c);
    d = Math.min(d, 1 - d);
    return d >= w ? 0 : 0.5 * (1 + Math.cos((d / w) * Math.PI));
  }

  function drawBox(x0, y0, w, h, lit) {
    const shift = Math.round(-lit * 5.0);
    const ty0 = y0 + shift, ty1 = ty0 + h - 1;
    const x1 = x0 + w - 1;

    // Soft oval contact shadow beneath box when floating up
    const shCx = x0 + w * 0.5;
    const shCy = y0 + h + 8;
    const shRx = Math.round(w * 0.44 - lit * 2.5);
    const shRy = 2.6;
    for (let sy = Math.floor(shCy - shRy); sy <= Math.ceil(shCy + shRy); sy++) {
      for (let sx = Math.floor(shCx - shRx); sx <= Math.ceil(shCx + shRx); sx++) {
        const nd = Math.hypot((sx - shCx) / shRx, (sy - shCy) / shRy);
        if (nd <= 1.0) {
          const dither = bayer[sy & 3][sx & 3] / 16;
          if (nd < 0.6) data[sy * size + sx] = P.ch[0];
          else if (nd < 0.85 || dither > 0.45) data[sy * size + sx] = P.ch[1];
        }
      }
    }

    for (let y = ty0 - 2; y <= ty1 + 2; y++) {
      for (let x = x0 - 2; x <= x1 + 2; x++) {
        const d = sdfRR(x, y, x0, ty0, x1, ty1, 7.2);
        if (d > 1.45) continue;
        const idx = y * size + x;
        if (d > 0) {
          data[idx] = y < (ty0 + ty1) * 0.5 ? P.outL : P.outD;
          continue;
        }
        const dither = bayer[y & 3][x & 3] / 16;
        const v = clamp(0.70 - ((y - ty0) / h) * 0.55 - ((x - x0) / w) * 0.14 + lit * 0.34, 0, 1);
        let col = P.bl[clamp(Math.round((v + (dither - 0.5) * 0.12) * 4), 0, 4)];
        if (y <= ty0 + 2.5) col = mixC(P.bl[4], P.white, 0.35 + lit * 0.65);
        else if (y >= ty1 - 5.0) col = lit > 0.5 ? P.bl[1] : P.bl[0];
        if (x <= x0 + 2.0 && y < ty1 - 5) col = mixC(P.bl[3], P.white, lit * 0.65);
        if (lit > 0.45 && y < ty1 - 7 && dither > 0.35) col = mixC(col, P.white, lit * 0.38);
        // Glossy horizontal pill highlight inside box
        if (y >= ty0 + 6 && y <= ty0 + 9 && x >= x0 + 6 && x <= x0 + 13) col = P.white;
        data[idx] = col;
      }
    }
  }

  function drawChevron(cx, cy, lit) {
    for (let y = cy - 12; y <= cy + 12; y++) {
      for (let x = cx - 9; x <= cx + 9; x++) {
        const d = Math.min(
          distSeg(x, y, cx - 5, cy - 8, cx + 4, cy),
          distSeg(x, y, cx + 4, cy, cx - 5, cy + 8)
        );
        if (d > 4.2) continue;
        const idx = y * size + x;
        if (d > 2.8) {
          data[idx] = y < cy ? P.outL : P.outD;
        } else {
          let col = lit > 0.35 ? mixC(P.ch[3], P.white, lit) : (y < cy - 2 ? P.ch[3] : (y > cy + 2 ? P.ch[0] : P.ch[2]));
          data[idx] = col;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Frame 0 catches the gleaming full-lit climax!
    const u = ((t / N) + 0.72) % 1;
    data.fill(0);

    const allGlow = pulse(u, 0.74, 0.16);
    const l0 = Math.max(pulse(u, 0.14, 0.12), allGlow);
    const c0 = Math.max(pulse(u, 0.28, 0.10), allGlow);
    const l1 = Math.max(pulse(u, 0.42, 0.12), allGlow);
    const c1 = Math.max(pulse(u, 0.54, 0.10), allGlow);
    const l2 = Math.max(pulse(u, 0.64, 0.12), allGlow);

    // 3 boxes spanning x=16..143 (128px = 80.0% occ) with bold beveled `>` chevrons
    drawBox(16, 58, 27, 44, l0);
    drawChevron(54, 80, c0);
    drawBox(66, 58, 27, 44, l1);
    drawChevron(105, 80, c1);
    drawBox(117, 58, 27, 44, l2);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return breadcrumb_hi;
},
function(){
const tabgroup_hi = (() => {
  // タブ見出し群　12fps・48コマ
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(u) { const c = clamp(u, 0, 1); return c * c * (3 - 2 * c); }

  const P = {
    outD: hex("#10162b"), outL: hex("#3d5488"), white: hex("#ffffff"),
    inTab: [hex("#455882"), hex("#657ca8"), hex("#8ca2cc"), hex("#b2c4e3")],
    acTab: [hex("#b2d8fa"), hex("#d8eeff"), hex("#f0f8ff"), hex("#ffffff")],
    railD: hex("#1d2a4d"), railM: hex("#314678"), railL: hex("#637db0"),
    ul: [hex("#12398a"), hex("#1f64d6"), hex("#40a8ff"), hex("#aef0ff")],
    barDim: hex("#4d628c"), barAct: hex("#2878de")
  };

  function sdfRoundTop(x, y, x0, y0, x1, y1, r) {
    if (y > y1) return y - y1;
    const cx = (x0 + x1) * 0.5;
    const hw = (x1 - x0) * 0.5;
    const dx = Math.max(0, Math.abs(x - cx) - (hw - r));
    const dy = y < y0 + r ? (y0 + r - y) : 0;
    const outside = Math.hypot(dx, dy) - r;
    if (outside > 0) return outside;
    return Math.max(Math.abs(x - cx) - hw, y0 - y, outside);
  }
  function sdfRR(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const hw = (x1 - x0) * 0.5, hh = (y1 - y0) * 0.5;
    const qx = Math.max(0, Math.abs(x - cx) - (hw - r));
    const qy = Math.max(0, Math.abs(y - cy) - (hh - r));
    return Math.hypot(qx, qy) - r;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    data.fill(0);

    let pos = 0;
    if (u < 0.18) pos = 0;
    else if (u < 0.34) pos = ease((u - 0.18) / 0.16);
    else if (u < 0.52) pos = 1;
    else if (u < 0.68) pos = 1 + ease((u - 0.52) / 0.16);
    else if (u < 0.84) pos = 2;
    else pos = 2 * (1 - ease((u - 0.84) / 0.16));

    // Three rounded-top tabs spanning x=18..141 (124px = 77.5% occ)
    const tabXs = [18, 60, 102];
    const tabW = 39;
    const baseBot = 95;

    // Draw inactive tabs first, then active tab on top for crisp overlap
    const order = [0, 1, 2].sort((a, b) => Math.abs(pos - b) - Math.abs(pos - a));
    for (const i of order) {
      const dist = Math.abs(pos - i);
      const act = clamp(1 - dist * 1.4, 0, 1);
      const lift = Math.round(act * 15);
      const tx0 = tabXs[i], tx1 = tx0 + tabW - 1;
      const ty0 = 60 - lift, ty1 = baseBot;
      const ramp = act > 0.45 ? P.acTab : P.inTab;

      for (let y = ty0 - 2; y <= ty1; y++) {
        for (let x = tx0 - 2; x <= tx1 + 2; x++) {
          const d = sdfRoundTop(x, y, tx0, ty0, tx1, ty1, 9.5);
          if (d > 1.5) continue;
          const idx = y * size + x;
          if (d > 0) {
            data[idx] = y < ty0 + 14 ? P.outL : P.outD;
            continue;
          }
          const dither = bayer[y & 3][x & 3] / 16;
          const v = clamp(0.76 - ((y - ty0) / (ty1 - ty0)) * 0.58 - ((x - tx0) / tabW) * 0.14, 0, 1);
          let col = ramp[clamp(Math.round((v + (dither - 0.5) * 0.14) * 3), 0, 3)];
          if (y <= ty0 + 2.5) col = ramp[3];
          else if (x <= tx0 + 2.0) col = act > 0.45 ? P.white : P.inTab[3];
          else if (x >= tx1 - 2.0) col = ramp[0];
          // Subtle blank bar label indicator inside tab (no text)
          const bd = sdfRR(x, y, tx0 + 8, ty0 + 13, tx1 - 8, ty0 + 19, 2.5);
          if (bd <= 0) {
            col = act > 0.45 ? (y <= ty0 + 15 ? P.ul[2] : P.barAct) : P.barDim;
          }
          data[idx] = col;
        }
      }
    }

    // Bottom horizontal rail beneath all 3 tabs (x=16..143, y=95..107 -> 128px = 80.0% occ)
    for (let y = 94; y <= 108; y++) {
      for (let x = 15; x <= 144; x++) {
        const d = sdfRR(x, y, 16, 95, 143, 107, 4.5);
        if (d > 1.45) continue;
        const idx = y * size + x;
        if (d > 0) data[idx] = y < 100 ? P.outL : P.outD;
        else data[idx] = y <= 97 ? P.railL : (y >= 105 ? P.railD : P.railM);
      }
    }

    // Smoothly sliding glowing blue underline right under selected tab
    const ux0 = Math.round(18 + pos * 42);
    const ux1 = ux0 + tabW - 1;
    for (let y = 93; y <= 107; y++) {
      for (let x = ux0 - 1; x <= ux1 + 1; x++) {
        const d = sdfRR(x, y, ux0, 94, ux1, 106, 3.8);
        if (d > 0.5) continue;
        const idx = y * size + x;
        if (y <= 96) data[idx] = mixC(P.ul[3], P.white, 0.45);
        else if (y <= 99) data[idx] = P.ul[2];
        else if (y >= 104) data[idx] = P.ul[0];
        else data[idx] = P.ul[1];
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return tabgroup_hi;
}
]);
