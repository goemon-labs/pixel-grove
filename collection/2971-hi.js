window.pixelBatch("2971-hi",[
function(){
const tonguedepressor_hi = (() => {
  // 舌圧子　12fps・48コマ
  const size = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpC(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function sNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sampleR(r, v, x, y, dith = 0.08) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const woodR = makeRamp(["#5c351a", "#8f582c", "#be8148", "#dca86c", "#f2cca0", "#fff0cf", "#ffffff"], 14);
  const outD = hex("#241512"), outM = hex("#59331f"), outL = hex("#8a5c3c");

  const occ = new Uint8Array(size * size);
  const col = new Uint32Array(size * size);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const ang = -0.68 + 0.08 * Math.sin(ph);
    const cosA = Math.cos(ang), sinA = Math.sin(ang);
    const pivX = 36, pivY = 127;
    const shinePos = -24 + ((t * 4.4) % 168);

    occ.fill(0);
    // Underside wooden slab edge thickness (+3.5, +6.0)
    for (let sy = 10; sy < size - 10; sy++) {
      const dy = sy - (pivY + 5.8);
      const row = sy * size;
      for (let sx = 10; sx < size - 10; sx++) {
        const dx = sx - (pivX + 3.4);
        const lx = dx * cosA + dy * sinA;
        const ly = -dx * sinA + dy * cosA;
        const cxC = clamp(lx, 10, 114);
        if (Math.hypot(lx - cxC, ly) > 17.5) continue;
        occ[row + sx] = 1;
        col[row + sx] = sampleR(woodR, ly > 4 ? 0.16 : 0.30, sx, sy, 0.05);
      }
    }
    // Flat smooth birchwood spatula top surface
    for (let sy = 10; sy < size - 10; sy++) {
      const dy = sy - pivY;
      const row = sy * size;
      for (let sx = 10; sx < size - 10; sx++) {
        const dx = sx - pivX;
        const lx = dx * cosA + dy * sinA;
        const ly = -dx * sinA + dy * cosA;
        const cxC = clamp(lx, 10, 114);
        const d = Math.hypot(lx - cxC, ly);
        if (d > 17.5) continue;

        // Organic longitudinal birchwood fibers & delicate wavy grain
        const warp = sNoise(lx * 0.055, ly * 0.18) * 2.2;
        const grain = Math.sin(ly * 0.85 + warp) * 0.09 + (sNoise(lx * 0.14, ly * 0.65) - 0.5) * 0.07;
        let v = 0.62 - (ly / 17.5) * 0.18 + grain;
        if (d > 15.0) v += ly < 0 ? 0.18 : -0.22;

        // Moving pale-white glossy sheen gliding from end to end
        const sd = lx - shinePos;
        if (Math.abs(sd) < 6.0) v = 0.99;
        else if (Math.abs(sd) < 14.0) v = Math.max(v, 0.84);

        occ[row + sx] = 1;
        col[row + sx] = sampleR(woodR, v, sx, sy, 0.06);
      }
    }

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = col[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          data[i] = y > 96 ? outD : y < 50 ? outL : outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return tonguedepressor_hi;
},
function(){
const gauzepack_hi = (() => {
  // 滅菌ガーゼ　12fps・48コマ
  const size = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpC(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sampleR(r, v, x, y, dith = 0.08) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const gauzeR = makeRamp(["#6b7b9e", "#9aaabf", "#c6d3e6", "#e5edf8", "#f7fafe", "#ffffff"], 12);
  const outD = hex("#1b1d36"), outM = hex("#475478"), outL = hex("#8494b5");

  const occ = new Uint8Array(size * size);
  const col = new Uint32Array(size * size);
  function setP(x, y, c) {
    if (x < 4 || x >= size - 4 || y < 4 || y >= size - 4) return;
    occ[y * size + x] = 1;
    col[y * size + x] = c;
  }

  const cx = 82, cy = 88, W = 60, H = 33;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const lift = 14 + 10.5 * Math.cos(ph);

    occ.fill(0);

    // 3 lower folded sterile cotton gauze plies
    for (let l = 3; l >= 1; l--) {
      const yC = cy + l * 9.5 - 10;
      for (let y = Math.floor(yC - H - 2); y <= Math.ceil(yC + H + 2); y++) {
        for (let x = cx - W - 2; x <= cx + W + 2; x++) {
          const u = (x - cx) / W, v = (y - yC) / H;
          const a = u + v, b = v - u;
          if (Math.abs(a) > 1.0 || Math.abs(b) > 1.0) continue;
          const weave = (((x + y) % 4 === 0) || ((x - y) % 4 === 0)) ? -0.10 : 0.04;
          let lv = (x < cx ? 0.60 : 0.40) - l * 0.06 + weave;
          if (a > 0.90 || b > 0.90) lv -= 0.16;
          setP(x, y, sampleR(gauzeR, lv, x, y, 0.05));
        }
      }
      // Subtle seam line separating folded gauze layers
      for (let x = cx - W; x <= cx + W; x++) {
        const dx = Math.abs(x - cx) / W;
        const yB = Math.round(yC + H * (1 - dx));
        if (yB > 4 && yB < size - 4) setP(x, yB, gauzeR[l === 3 ? 1 : 3]);
      }
    }

    // Top woven cotton gauze ply with right corner gently peeling up
    const yT = cy - 14;
    for (let y = yT - H - 2; y <= yT + H + 2; y++) {
      for (let x = cx - W - 2; x <= cx + W + 2; x++) {
        const u = (x - cx) / W, v = (y - yT) / H;
        const a = u + v, b = v - u;
        if (Math.abs(a) > 1.0 || Math.abs(b) > 1.0) continue;

        const wx = Math.floor(x - y * 1.35 + 400) % 5 === 0;
        const wy = Math.floor(x + y * 1.35 + 400) % 5 === 0;
        const weaveMod = (wx && wy) ? -0.26 : (wx || wy) ? -0.11 : 0.0;

        const foldLine = (a - b) - (2.0 - lift * 0.036);
        if (foldLine > 0.05) {
          // Under-layer revealed beneath lifted flap
          setP(x, y, sampleR(gauzeR, 0.62 + weaveMod * 0.8 - (foldLine * 0.18), x, y, 0.05));
          continue;
        }
        let tv = 0.90 + weaveMod - (u * 0.06 + v * 0.08);
        if (foldLine > -0.14) tv -= 0.24; // crease shadow next to lifting corner
        if (a > 0.92 || b > 0.92) tv = x < cx ? 0.68 : 0.44;
        setP(x, y, sampleR(gauzeR, tv, x, y, 0.05));
      }
    }

    // Softly curling lifted right corner triangle fluttering in air
    const tipX = cx + W;
    const flapL = Math.round(lift * 1.15);
    const flapH = Math.round(lift * 1.05);
    for (let dy = -flapL; dy <= 11; dy++) {
      for (let dx = -flapL - 8; dx <= 5; dx++) {
        if (dx + dy * 0.58 > 2) continue;
        if (dy - dx * 0.56 > 9) continue;
        if (dx < -flapL - 3 + Math.abs(dy) * 0.28) continue;
        const px = tipX - Math.round(flapL * 0.62) + dx;
        const py = yT - Math.round(flapH * 0.72) + dy;
        const wx = ((px - Math.round(py * 1.1) + 400) % 5 === 0);
        const wy = ((px + Math.round(py * 1.1) + 400) % 5 === 0);
        let fv = 0.94 + ((wx && wy) ? -0.22 : (wx || wy) ? -0.09 : 0);
        if (Math.abs(dx - dy) <= 2 && dy > -4) fv -= 0.18;
        if (dx <= -flapL - 1 || dy <= -flapL + 1) fv -= 0.26;
        setP(px, py, sampleR(gauzeR, fv, px, py, 0.05));
      }
    }

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = col[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          data[i] = y > 112 ? outD : y < 56 ? outL : outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return gauzepack_hi;
},
function(){
const plastercast_hi = (() => {
  // ギプス包帯　12fps・48コマ
  const size = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpC(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sampleR(r, v, x, y, dith = 0.08) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const castR = makeRamp(["#667494", "#9aa9c9", "#c8d4e8", "#e6ecf7", "#f8faff", "#ffffff"], 12);
  const holeR = makeRamp(["#22263b", "#3c4361", "#667094"], 6);
  const outD = hex("#1b1c30"), outM = hex("#455070"), outL = hex("#7f8eab");

  const occ = new Uint8Array(size * size);
  const col = new Uint32Array(size * size);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const tilt = 0.075 * Math.cos(ph);
    const cosA = Math.cos(tilt), sinA = Math.sin(tilt);
    const cx = 82, cy = 86;
    const shinePos = -64 + ((t * 4.2) % 200);

    occ.fill(0);
    for (let sy = 10; sy < size - 10; sy++) {
      const dy = sy - cy;
      const row = sy * size;
      for (let sx = 10; sx < size - 10; sx++) {
        const dx = sx - cx;
        const lx = dx * cosA + dy * sinA;
        const ly = -dx * sinA + dy * cosA;

        // Upper arm segment (-33,-47)->(-33,28) and Forearm segment (-33,28)->(47,27)
        const upY = clamp(ly, -47, 28);
        const dUp = Math.hypot(lx + 33, ly - upY);
        const rUp = 21.5 - ((upY + 47) / 75) * 1.0;

        const loX = clamp(lx, -33, 47);
        const dLo = Math.hypot(lx - loX, ly - 27.0);
        const rLo = 20.0 - ((loX + 33) / 80) * 3.4;

        const inUp = dUp <= rUp;
        const inLo = dLo <= rLo;
        if (!inUp && !inLo) continue;

        let c;
        const grit = (hash2(sx, sy) - 0.5) * 0.06;
        const topHole = Math.hypot((lx + 33) / 16.5, (ly + 48.0) / 7.8);
        const sideHole = Math.hypot((lx - 47.5) / 7.0, (ly - 27.0) / 12.6);

        if (topHole <= 1.0 && ly < -39.5) {
          c = sampleR(holeR, topHole > 0.72 ? 0.85 : 0.22 + grit, sx, sy, 0.05);
        } else if (sideHole <= 1.0 && lx > 40.5) {
          c = sampleR(holeR, sideHole > 0.72 ? 0.85 : 0.22 + grit, sx, sy, 0.05);
        } else {
          let v;
          if (inLo && (!inUp || ly > lx + 54)) {
            const ny = (ly - 27.0) / rLo;
            v = 0.68 - ny * 0.42 + grit;
            const wrap = Math.sin(lx * 0.42 + ly * 0.18);
            if (wrap > 0.78) v -= 0.24;
            else if (wrap < -0.76 && ny < 0.25) v += 0.16;
          } else {
            const nx = (lx + 33) / rUp;
            v = 0.68 - nx * 0.40 + grit;
            const wrap = Math.sin(ly * 0.40 - lx * 0.16);
            if (wrap > 0.80) v -= 0.24;
            else if (wrap < -0.76 && nx < 0.25) v += 0.16;
          }
          // Elbow rounded wrap crease line
          const dElbow = Math.hypot(lx + 33, ly - 26);
          if (Math.abs(dElbow - 21.0) < 1.8 && lx > -33 && ly < 26) v -= 0.20;

          // Slow diagonal soft light band passing across white plaster
          const sd = (lx + ly * 0.52) - shinePos;
          if (Math.abs(sd) < 6.0) v = 1.0;
          else if (Math.abs(sd) < 14.0) v = Math.max(v, 0.86);

          c = sampleR(castR, v, sx, sy, 0.06);
        }

        occ[row + sx] = 1;
        col[row + sx] = c;
      }
    }

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = col[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          data[i] = y > 118 || x > 120 ? outD : y < 52 ? outL : outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return plastercast_hi;
},
function(){
const dentalmirror_hi = (() => {
  // 歯科用ミラー　12fps・48コマ
  const size = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpC(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sampleR(r, v, x, y, dith = 0.08) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const silverR = makeRamp(["#303a56", "#5e6e94", "#96a8ca", "#cdd9ed", "#f2f7ff", "#ffffff"], 12);
  const glassR  = makeRamp(["#3e76b8", "#76b8ec", "#c2e7ff", "#ecf8ff", "#ffffff"], 10);
  const outD = hex("#161529"), outM = hex("#3a466b"), outL = hex("#7a8aa8");

  const occ = new Uint8Array(size * size);
  const col = new Uint32Array(size * size);
  function setP(x, y, c, k = 1) {
    if (x < 4 || x >= size - 4 || y < 4 || y >= size - 4) return;
    occ[y * size + x] = k;
    col[y * size + x] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const rot = 0.09 * Math.sin(ph);
    const ang = -0.78 + rot * 0.45;
    const cosA = Math.cos(ang), sinA = Math.sin(ang);
    const ox = 25, oy = 138;
    const glintPos = -42 + ((t * 3.8) % 104);

    occ.fill(0);

    // Knurled silver cylindrical handle & curved neck
    for (let sy = 10; sy < size - 10; sy++) {
      const dy = sy - oy;
      for (let sx = 10; sx < size - 10; sx++) {
        const dx = sx - ox;
        const lx = dx * cosA + dy * sinA;
        const ly = -dx * sinA + dy * cosA;
        let c = 0;

        if (lx >= 0 && lx <= 89) {
          const hw = 6.5 - Math.max(0, (lx - 75) * 0.14);
          if (Math.abs(ly) <= hw) {
            const un = ly / hw;
            let v = 0.60 - un * 0.32;
            if (lx > 12 && lx < 70) {
              v += (((Math.round(lx + ly) % 6) === 0) || ((Math.round(lx - ly) % 6) === 0)) ? -0.14 : 0.04;
            }
            const gleamY = -2.3 + Math.sin(ph) * 2.0;
            if (Math.abs(ly - gleamY) < 1.6 && lx > 6 && lx < 78) v = 0.98;
            c = sampleR(silverR, v, sx, sy, 0.05);
          }
        }
        if (Math.hypot(lx, ly) <= 6.8) {
          c = sampleR(silverR, 0.62 - (ly / 6.8) * 0.36, sx, sy, 0.05);
        }
        if (lx > 86 && lx <= 120) {
          const bend = Math.max(0, (lx - 98) * 0.26);
          const dist = Math.abs(ly + bend);
          if (dist <= 3.6) {
            c = sampleR(silverR, 0.62 - ((ly + bend) / 3.6) * 0.38, sx, sy, 0.04);
          }
        }
        if (c) setP(sx, sy, c);
      }
    }

    // Tilted circular mirror head (slight elliptical breathing as handle rotates!)
    const mx = Math.round(ox + 120 * cosA);
    const my = Math.round(oy + 120 * sinA - 7);
    const mrX = 26.2, mrY = 19.6 + Math.cos(ph) * 2.2;
    const mAng = -0.35;
    const cm = Math.cos(mAng), sm = Math.sin(mAng);

    // Underside metallic rim depth
    for (let y = my - 30; y <= my + 30; y++) {
      for (let x = mx - 30; x <= mx + 30; x++) {
        const dx = x - mx - 2.5, dy = y - my + 4.2;
        const ex = (dx * cm + dy * sm) / (mrX + 3.2);
        const ey = (-dx * sm + dy * cm) / (mrY + 3.2);
        if (ex * ex + ey * ey <= 1.0) {
          setP(x, y, sampleR(silverR, dy > 5 || dx > 5 ? 0.22 : 0.44, x, y, 0.05));
        }
      }
    }
    // Front chrome bezel + reflective pale-blue glass face
    for (let y = my - 28; y <= my + 28; y++) {
      for (let x = mx - 28; x <= mx + 28; x++) {
        const dx = x - mx, dy = y - my;
        const ex = (dx * cm + dy * sm) / mrX;
        const ey = (-dx * sm + dy * cm) / mrY;
        const d2 = ex * ex + ey * ey;
        if (d2 > 1.0) continue;
        if (d2 > 0.72) {
          let v = 0.60 - (dx + dy) * 0.015;
          if (d2 > 0.88 && dx < -6 && dy < -6) v = 0.98;
          setP(x, y, sampleR(silverR, v, x, y, 0.05));
        } else {
          let v = 0.56 - (ex + ey) * 0.24;
          const sd = (dx + dy * 1.1) - glintPos;
          if (Math.abs(sd) < 4.2) v = 1.0;
          else if (Math.abs(sd) < 9.5) v = Math.max(v, 0.85);
          setP(x, y, sampleR(glassR, v, x, y, 0.06));
        }
      }
    }

    // Crisp 4-point star sparkle popping on mirror rim when glint peaks
    if (t >= 18 && t <= 26) {
      const sx = mx - 10, sy = my - 9;
      for (let d = -8; d <= 8; d++) {
        const a = Math.abs(d);
        setP(sx + d, sy, glassR[a < 3 ? 9 : 7], 2);
        setP(sx, sy + d, glassR[a < 3 ? 9 : 7], 2);
      }
      for (let d = -4; d <= 4; d++) {
        setP(sx + d, sy + d, glassR[8], 2);
        setP(sx + d, sy - d, glassR[8], 2);
      }
    }

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = col[i]; continue; }
        const n = occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size];
        if (n && n !== 2) {
          data[i] = y > 110 ? outD : y < 44 ? outL : outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return dentalmirror_hi;
},
function(){
const oxygenmask_hi = (() => {
  // 酸素マスク　12fps・48コマ
  const size = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpC(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sampleR(r, v, x, y, dith = 0.08) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const aquaR  = makeRamp(["#1a4e8f", "#3082cf", "#68c2f8", "#bce8ff", "#f2fbff"], 10);
  const maskR  = makeRamp(["#52749e", "#8fb3d9", "#c2ddf5", "#e6f3ff", "#ffffff"], 10);
  const strapR = makeRamp(["#8fa0be", "#c8d5e8", "#eef3fa", "#ffffff"], 8);
  const outD = hex("#181b36"), outM = hex("#365682"), outL = hex("#668eb8");

  const occ = new Uint8Array(size * size);
  const col = new Uint32Array(size * size);
  function setP(x, y, c) {
    if (x < 4 || x >= size - 4 || y < 4 || y >= size - 4) return;
    occ[y * size + x] = 1;
    col[y * size + x] = c;
  }
  function tube(pts, r, fn) {
    for (let s = 0; s < pts.length - 1; s++) {
      const [x0, y0] = pts[s], [x1, y1] = pts[s + 1];
      const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4);
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        const mx = x0 + (x1 - x0) * k, my = y0 + (y1 - y0) * k;
        for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
          for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
            if (Math.hypot(dx, dy) <= r) setP(Math.round(mx + dx), Math.round(my + dy), fn(s, dx, dy));
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const fogAmt = 0.5 + 0.5 * Math.cos(ph);
    const sway = Math.sin(ph) * 7.0;

    occ.fill(0);

    // Delicate white elastic head straps looping cleanly out left & right
    tube([[48, 68], [26, 56], [17, 68], [26, 82], [44, 84]], 2.4, (s, dx, dy) => sampleR(strapR, dy < 0 ? 0.92 : 0.48, 80 + dx, 80 + dy, 0.04));
    tube([[116, 68], [138, 56], [147, 68], [138, 82], [120, 84]], 2.4, (s, dx, dy) => sampleR(strapR, dy < 0 ? 0.88 : 0.36, 80 + dx, 80 + dy, 0.04));

    // Swaying ribbed corrugated aqua oxygen tubing hanging from bottom connector hub
    const pts = [];
    for (let i = 0; i <= 18; i++) {
      const u = i / 18;
      pts.push([82 + Math.sin(u * Math.PI * 1.1) * sway * 1.3 + u * sway * 0.45, 102 + u * 42]);
    }
    tube(pts, 4.6, (s, dx, dy) => sampleR(aquaR, 0.58 - (dx / 4.6) * 0.32 + ((s & 1) ? 0.14 : -0.10), 82 + dx, 100 + dy, 0.05));

    // Rounded triangular translucent medical oxygen mask cone (nose y=24 -> chin y=92)
    for (let y = 24; y <= 92; y++) {
      const u = (y - 24) / 68;
      let hw;
      if (u < 0.82) hw = 7.5 + (u / 0.82) * 38.5;
      else {
        const k = (u - 0.82) / 0.18;
        hw = 46.0 * Math.sqrt(Math.max(0.2, 1 - k * k * 0.6));
      }
      for (let x = Math.floor(82 - hw); x <= Math.ceil(82 + hw); x++) {
        const nx = (x - 82) / hw;
        let c;
        if (Math.abs(nx) > 0.82 || y >= 87 || y <= 28) {
          c = sampleR(aquaR, (nx < -0.25 || y <= 28) ? 0.78 : (nx > 0.45 || y >= 89) ? 0.24 : 0.52, x, y, 0.05);
        } else {
          let v = 0.62 - nx * 0.22;
          if (Math.abs(nx) < 0.09 && y < 65) v = 0.94; // central nose ridge highlight
          if (Math.abs(nx) > 0.70 || y === 86) v = 0.32;
          // Expanding & clearing breathing condensation mist (opaque dither!)
          const fd = Math.hypot(nx * 1.15, (u - 0.62) * 1.75);
          const thr = fogAmt * 0.82;
          if (fd < thr) {
            const fogV = clamp(1.0 - (fd / thr) * 0.55, 0.55, 1.0);
            v = Math.max(v, fogV);
            c = sampleR(maskR, v, x, y, 0.16);
          } else {
            c = sampleR(maskR, v, x, y, 0.06);
          }
          // Twin side exhalation vent port holes
          if (Math.hypot(x - 56, y - 73) <= 3.8 || Math.hypot(x - 108, y - 73) <= 3.8) {
            c = aquaR[1];
          }
        }
        setP(x, y, c);
      }
    }

    // Metallic clip across nose bridge
    for (let y = 26; y <= 36; y++) {
      for (let x = 75; x <= 89; x++) {
        setP(x, y, sampleR(strapR, 0.72 - ((x - 82) / 7) * 0.36, x, y, 0.04));
      }
    }
    // Bottom cylindrical aqua swivel connector hub
    for (let y = 89; y <= 105; y++) {
      const hw = y >= 100 ? 7.2 : 9.4;
      for (let x = Math.floor(82 - hw); x <= Math.ceil(82 + hw); x++) {
        setP(x, y, sampleR(aquaR, 0.64 - ((x - 82) / hw) * 0.36 - (y === 100 ? 0.18 : 0), x, y, 0.05));
      }
    }

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = col[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          data[i] = y > 110 ? outD : y < 44 ? outL : outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return oxygenmask_hi;
},
function(){
const yogaball_hi = (() => {
  // バランスボール　12fps・48コマ
  const size = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpC(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sampleR(r, v, x, y, dith = 0.08) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const pinkR = makeRamp(["#6e143e", "#b02864", "#e0508c", "#f584b4", "#ffc2dc", "#ffe8f2", "#ffffff"], 14);
  const outD = hex("#2a1024"), outM = hex("#6b2650"), outL = hex("#a84d7e");

  const occ = new Uint8Array(size * size);
  const col = new Uint32Array(size * size);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    let cy = 82, rx = 53.5, ry = 53.5, flatBot = 0;
    if (u < 0.50) {
      const k = u / 0.50;
      const lift = Math.sin(k * Math.PI) * 23;
      cy = 88 - lift;
      const st = Math.abs(Math.cos(k * Math.PI)) * 3.2;
      rx = 52.5 - st * 0.55;
      ry = 52.5 + st * 0.78;
    } else if (u < 0.78) {
      const k = (u - 0.50) / 0.28;
      const sq = Math.sin(k * Math.PI);
      rx = 52.5 + sq * 8.6;
      ry = 52.5 - sq * 7.8;
      cy = 141 - ry;
      flatBot = sq;
    } else {
      const k = (u - 0.78) / 0.22;
      const sq2 = Math.sin(k * Math.PI * 2) * 0.3;
      rx = 52.5 + sq2 * 4.4;
      ry = 52.5 - sq2 * 4.4;
      cy = 141 - ry;
    }

    const cx = 82;
    occ.fill(0);
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      if (y < 4 || y >= size - 4) continue;
      const ny = (y - cy) / ry;
      const row = y * size;
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        if (x < 4 || x >= size - 4) continue;
        const nx = (x - cx) / rx;
        const d = (flatBot > 0.1 && ny > 0.3)
          ? (nx * nx + Math.pow(ny, 2.0 + flatBot * 1.8))
          : (nx * nx + ny * ny);
        if (d > 1.0) continue;

        const nz = Math.sqrt(Math.max(0, 1 - d));
        const diff = clamp(nx * -0.42 + ny * -0.46 + nz * 0.78, 0, 1);
        const hx = -0.42, hy = -0.46, hz = 1.78;
        const hl = Math.hypot(hx, hy, hz);
        const spec = Math.pow(clamp((nx * hx + ny * hy + nz * hz) / hl, 0, 1), 22);
        const bounce = clamp((nx * 0.55 + ny * 0.72) * (1 - nz) * 1.1, 0, 1);
        let v = 0.16 + diff * 0.58 + spec * 0.55 + bounce * 0.20;

        // Fine curved horizontal molded PVC seam ribs
        const ribC = ny - 0.18 * (1 - nx * nx);
        const ribP = Math.abs(((ribC * 5.0 + 10) % 1.0));
        if (Math.abs(ny) < 0.84) {
          if (ribP < 0.065) v -= 0.14;
          else if (ribP < 0.125) v += 0.08;
        }

        // Glossy curved specular highlight oval upper-left
        const hd = Math.hypot((nx + 0.42) / 0.19, (ny + 0.44) / 0.15);
        if (hd < 0.65) v = 1.0;
        else if (hd < 1.0) v = Math.max(v, 0.86);

        occ[row + x] = 1;
        col[row + x] = sampleR(pinkR, v, x, y, 0.06);
      }
    }

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = col[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          data[i] = y > 102 ? outD : y < 52 ? outL : outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return yogaball_hi;
},
function(){
const rollerskate_hi = (() => {
  // ローラースケート　12fps・48コマ
  const size = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpC(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sampleR(r, v, x, y, dith = 0.08) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const bootR   = makeRamp(["#6e7e9e", "#a2b2ce", "#cdd9ea", "#ecf1fa", "#ffffff"], 12);
  const wheelR  = makeRamp(["#6b0f22", "#b31932", "#e83446", "#ff7276", "#ffc8c4"], 10);
  const blueR   = makeRamp(["#113f8a", "#1f74cc", "#56b8f5", "#bae6ff"], 8);
  const metalR  = makeRamp(["#303852", "#5e6c8f", "#9baac9", "#dbe5f5"], 8);
  const outD = hex("#1a1428"), outM = hex("#453d5c"), outL = hex("#7e7ea0");

  const occ = new Uint8Array(size * size);
  const col = new Uint32Array(size * size);

  function drawWheel(wx, wy, r, ang, back) {
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const px = wx + dx, py = wy + dy;
        let c;
        if (d < r * 0.30) c = sampleR(bootR, 0.85 - (dx + dy) * 0.08, px, py, 0.04);
        else if (d < r * 0.48) c = sampleR(metalR, 0.32 - (dx + dy) * 0.06, px, py, 0.04);
        else {
          const a = Math.atan2(dy, dx) + ang;
          const spoke = Math.cos(a * 4.0) > 0.72;
          let v = (back ? 0.30 : 0.56) - (dx / r) * 0.20 - (dy / r) * 0.22;
          if (d > r - 2.6) v -= 0.16;
          if (spoke) v += back ? 0.20 : 0.36;
          c = sampleR(wheelR, v, px, py, 0.05);
        }
        occ[py * size + px] = 1;
        col[py * size + px] = c;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const wheelAng = ph * 2.0;
    const tilt = 0.045 * Math.sin(ph * 2.0);
    const cosA = Math.cos(tilt), sinA = Math.sin(tilt);
    const pivX = 54, pivY = 116;

    occ.fill(0);

    // Back pair of 2 darker red spinning wheels
    for (const [bx, by] of [[57, 118], [107, 118]]) {
      const rx = Math.round(pivX + (bx - pivX) * cosA - (by - pivY) * sinA);
      const ry = Math.round(pivY + (bx - pivX) * sinA + (by - pivY) * cosA);
      drawWheel(rx, ry, 14.5, wheelAng, true);
    }

    // White leather high-top quad roller boot
    for (let sy = 16; sy <= 122; sy++) {
      const dy = sy - pivY;
      for (let sx = 22; sx <= 148; sx++) {
        const dx = sx - pivX;
        const x = pivX + dx * cosA + dy * sinA;
        const y = pivY - dx * sinA + dy * cosA;
        let c = 0;

        // Aluminum chassis truck plate
        if (y >= 95 && y <= 106 && x >= 34 && x <= 121) {
          c = sampleR(metalR, 0.72 - ((y - 95) / 11) * 0.50, sx, sy, 0.05);
        }
        // High-top ankle boot shaft
        if (y >= 26 && y <= 95 && x >= 34 && x <= 84) {
          const lW = 36 + (y > 60 ? (y - 60) * 0.08 : 0);
          const rW = 78 + (y > 64 ? (y - 64) * 0.35 : 0);
          if (x >= lW && x <= rW) {
            let v = 0.76 - ((x - lW) / (rW - lW)) * 0.34 - ((y - 26) / 69) * 0.14;
            if (x <= lW + 6 || y <= 32) v = 0.96;
            c = sampleR(bootR, v, sx, sy, 0.05);
            if (y >= 30 && y <= 39) c = sampleR(blueR, 0.78 - (y - 30) * 0.06, sx, sy, 0.05);
            const st = (x - 46) + (y - 69) * 0.7;
            if (y >= 60 && y <= 88 && ((st > 2 && st < 9) || (st > 14 && st < 20))) c = sampleR(blueR, 0.65 - (y - 60) * 0.01, sx, sy, 0.04);
            if (x >= rW - 8 && x <= rW - 2 && y > 41 && y < 74 && (Math.round(y) % 9) < 3) c = metalR[2];
          }
        }
        // Foot vamp & rounded right toe box
        if (y >= 68 && y <= 96 && x >= 34 && x <= 130) {
          const u = x > 78 ? (x - 78) / 52 : 0;
          const minY = 69 + u * u * 16.0;
          if (x > 116 && y > 80 && Math.hypot((x - 116) / 13.0, (y - 87.5) / 9.2) > 1.0) continue;
          if (y >= minY && y <= 96) {
            if (y >= 90.5) c = sampleR(metalR, 0.45 - (y - 90.5) * 0.05, sx, sy, 0.04);
            else {
              let v = 0.80 - ((y - minY) / 26) * 0.34 - (x > 110 ? 0.18 : 0);
              if (y <= minY + 4.5) v = 0.98;
              c = sampleR(bootR, v, sx, sy, 0.05);
              if (x > 50 && x < 78 && y > 75 && y < 86) {
                const st = (x - 46) + (y - 69) * 0.7;
                if ((st > 2 && st < 9) || (st > 14 && st < 20)) c = blueR[4];
              }
              if (x >= 80 && x <= 104 && y <= minY + 5.5 && (Math.round(x) % 7) < 3) c = bootR[2];
            }
          }
        }
        // Heel wedge
        if (y >= 96 && y <= 104 && x >= 36 && x <= 66) c = metalR[2];
        // Toe-stop bracket arm & cobalt-blue rubber bulb
        if (x >= 112 && x <= 130 && y >= 96 && y <= 106 && Math.abs((y - 96) - (x - 112) * 0.5) < 3.6) {
          c = sampleR(metalR, 0.76 - (y - 96) * 0.04, sx, sy, 0.04);
        }
        const td = Math.hypot(x - 129, y - 107.5);
        if (td <= 9.8) {
          c = sampleR(blueR, 0.76 - (x - 129) * 0.04 - (y - 107.5) * 0.04, sx, sy, 0.05);
        }
        if (c) { occ[sy * size + sx] = 1; col[sy * size + sx] = c; }
      }
    }

    // Front pair of 2 bright crimson spinning wheels
    for (const [fx, fy] of [[45, 124], [96, 124]]) {
      const rx = Math.round(pivX + (fx - pivX) * cosA - (fy - pivY) * sinA);
      const ry = Math.round(pivY + (fx - pivX) * sinA + (fy - pivY) * cosA);
      drawWheel(rx, ry, 15.8, wheelAng, false);
    }

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = col[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          data[i] = y > 118 ? outD : y < 44 ? outL : outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return rollerskate_hi;
},
function(){
const dartboard_hi = (() => {
  // ダーツボード　12fps・48コマ
  const size = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpC(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const blkBase = hex("#202230"), blkHi = hex("#363a4f");
  const crmBase = hex("#e5dab8"), crmSh = hex("#bfb28e"), crmHi = hex("#fff9e3");
  const redD = hex("#991926"), redM = hex("#de2a38"), redHi = hex("#ff9e98"), redCore = hex("#ffffff");
  const grnD = hex("#14693b"), grnM = hex("#26a856"), grnHi = hex("#61e08a");
  const wireBase = hex("#7a88a3"), wireMid = hex("#bac9e0"), wireHi = hex("#ffffff");
  const outD = hex("#151221"), outM = hex("#2d2c42"), outL = hex("#585a75");

  const cx = 82, cy = 82, maxR = 68.5;
  const baseOcc = new Uint8Array(size * size);
  const baseCol = new Uint32Array(size * size);
  const wireAngMap = new Float32Array(size * size).fill(-10);
  const bullMask = new Uint8Array(size * size); // 1=outer bull, 2=inner red bull

  for (let y = 10; y <= 154; y++) {
    for (let x = 10; x <= 154; x++) {
      const dx = x - cx, dy = y - cy;
      const r = Math.hypot(dx, dy);
      if (r > maxR) continue;
      let ang = Math.atan2(dy, dx);
      if (ang < 0) ang += Math.PI * 2;
      const sect = Math.floor(((ang + Math.PI / 20) % (Math.PI * 2)) / (Math.PI / 10));
      const isEven = (sect & 1) === 0;
      const grit = (hash2(x, y) - 0.5) * 0.14;
      const light = clamp(0.08 - (dx + dy) * 0.002 + grit, -0.15, 0.18);

      let c = blkBase;
      if (r > 56.2) {
        c = r > 65.5 ? blkHi : blkBase;
        if (Math.abs(r - 63.4) < 1.55 || Math.abs(r - 56.6) < 1.35) {
          c = wireBase;
          wireAngMap[y * size + x] = ang;
        }
      } else if (r >= 47.6) {
        c = isEven ? (r > 52 ? redM : redD) : (r > 52 ? grnM : grnD);
      } else if (r >= 31.4) {
        c = isEven ? (light > 0.08 ? blkHi : blkBase) : (light > 0.10 ? crmHi : light < -0.05 ? crmSh : crmBase);
      } else if (r >= 24.0) {
        c = isEven ? (r > 27.6 ? redM : redD) : (r > 27.6 ? grnM : grnD);
      } else if (r >= 11.4) {
        c = isEven ? (light > 0.08 ? blkHi : blkBase) : (light > 0.10 ? crmHi : light < -0.05 ? crmSh : crmBase);
      } else if (r >= 5.8) {
        c = grnM;
        bullMask[y * size + x] = 1;
      } else {
        c = redM;
        bullMask[y * size + x] = 2;
      }

      // Razor-thin silver spider wires dividing 20 sectors & scoring rings
      if (r >= 10.6 && r <= 56.2) {
        const frac = (((ang + Math.PI / 20) % (Math.PI / 10)) / (Math.PI / 10));
        const wA = (frac < 0.038 || frac > 0.962) && r > 13.0;
        const wR = Math.abs(r - 47.6) < 1.1 || Math.abs(r - 31.4) < 1.1 || Math.abs(r - 24.0) < 1.1;
        if (wA || wR) { c = wireBase; wireAngMap[y * size + x] = ang; }
      }
      if (Math.abs(r - 11.4) < 1.1 || Math.abs(r - 5.8) < 1.0) {
        c = wireMid;
        wireAngMap[y * size + x] = -5; // flag bull wires
      }

      const i = y * size + x;
      baseOcc[i] = 1;
      baseCol[i] = c;
    }
  }

  // Precompute selective outline around circular board
  const outBuf = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    const row = y * size;
    for (let x = 1; x < size - 1; x++) {
      const i = row + x;
      if (baseOcc[i]) { outBuf[i] = baseCol[i]; continue; }
      if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - size] || baseOcc[i + size]) {
        outBuf[i] = y > 108 || x > 118 ? outD : y < 44 ? outL : outM;
      }
    }
  }

  // Collect dynamic wire & bull pixels for ultra-fast O(wire) per-frame update!
  const wireIdx = [], wireAng = [], bullIdx = [], bullKind = [], bullR = [];
  for (let i = 0; i < size * size; i++) {
    if (wireAngMap[i] > -9) { wireIdx.push(i); wireAng.push(wireAngMap[i]); }
    if (bullMask[i]) {
      const x = i % size, y = (i / size) | 0;
      bullIdx.push(i); bullKind.push(bullMask[i]); bullR.push(Math.hypot(x - cx, y - cy));
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sweepAng = (t / N) * Math.PI * 2;
    const flash = Math.cos(sweepAng) > 0.45;
    data.set(outBuf);

    for (let k = 0; k < wireIdx.length; k++) {
      const i = wireIdx[k], ang = wireAng[k];
      if (ang < -4) { data[i] = flash ? wireHi : wireMid; continue; }
      let d = Math.abs(ang - sweepAng);
      if (d > Math.PI) d = Math.PI * 2 - d;
      if (d < 0.32) data[i] = wireHi;
      else if (d < 0.72) data[i] = wireMid;
    }
    for (let k = 0; k < bullIdx.length; k++) {
      const i = bullIdx[k], kind = bullKind[k], r = bullR[k];
      if (kind === 1) data[i] = flash ? grnHi : grnM;
      else data[i] = flash ? (r < 2.6 ? redCore : redHi) : (r < 2.2 ? redHi : redM);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return dartboard_hi;
},
function(){
const kickboard_hi = (() => {
  // ビート板　12fps・48コマ
  const size = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpC(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sampleR(r, v, x, y, dith = 0.08) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const foamR = makeRamp(["#104d8f", "#1d80cc", "#44b8f5", "#9adfff", "#e3f8ff", "#ffffff"], 12);
  const outD = hex("#131c36"), outM = hex("#264f82"), outL = hex("#5896cc");

  function inBoard(lx, ly) {
    if (ly < -52 || ly > 52) return false;
    if (ly <= -5) return Math.hypot(lx / 47.0, (ly + 5.0) / 47.0) <= 1.0;
    const hw = 47.0 - ((ly + 5) / 57) * 7.0;
    const rx = Math.max(0, Math.abs(lx) - (hw - 9.5));
    const ry = Math.max(0, ly - 42.5);
    return Math.hypot(rx, ry) <= 9.5;
  }
  function inSlot(lx, ly) {
    const sL = Math.hypot(Math.max(0, Math.abs(lx + 17.5) - 6.0), ly + 24.5) <= 5.4;
    const sR = Math.hypot(Math.max(0, Math.abs(lx - 17.5) - 6.0), ly + 24.5) <= 5.4;
    return sL || sR;
  }

  const occ = new Uint8Array(size * size);
  const col = new Uint32Array(size * size);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const tilt = 0.14 * Math.cos(ph);
    const bobY = Math.sin(ph) * 4.5;
    const cosA = Math.cos(tilt), sinA = Math.sin(tilt);
    const cx = 82, cy = 81 + bobY;
    const shinePos = -56 + ((t * 4.5) % 168);

    occ.fill(0);
    // Shaded 3D EVA foam slab thickness underneath (+3.5, +8.5)
    for (let sy = 10; sy < size - 10; sy++) {
      const dy = sy - (cy + 8.5);
      const row = sy * size;
      for (let sx = 10; sx < size - 10; sx++) {
        const dx = sx - (cx + 3.5);
        const lx = dx * cosA + dy * sinA;
        const ly = -dx * sinA + dy * cosA;
        if (!inBoard(lx, ly) || inSlot(lx, ly)) continue;
        occ[row + sx] = 1;
        col[row + sx] = sampleR(foamR, (lx > 12 || ly > 36) ? 0.18 : 0.34, sx, sy, 0.05);
      }
    }
    // Front bright aqua EVA foam board face
    for (let sy = 10; sy < size - 10; sy++) {
      const dy = sy - cy;
      const row = sy * size;
      for (let sx = 10; sx < size - 10; sx++) {
        const dx = sx - cx;
        const lx = dx * cosA + dy * sinA;
        const ly = -dx * sinA + dy * cosA;
        if (!inBoard(lx, ly)) continue;
        if (inSlot(lx, ly)) {
          // Inner top bevel thickness inside handle cutouts
          if (!inSlot(lx, ly + 3.6) && ly < -24.5) {
            occ[row + sx] = 1;
            col[row + sx] = foamR[1];
          }
          continue;
        }
        const pore = (hash2(sx, sy) - 0.5) * 0.06;
        let v = 0.58 - (lx / 47) * 0.14 - (ly / 52) * 0.12 + pore;
        if (!inBoard(lx * 1.09, ly * 1.08)) v += (lx < 0 && ly < 10) ? 0.24 : -0.26;
        // Ergonomic contour grooves & athletic diagonal stripe
        if ((Math.abs(lx + 21) < 2.2 || Math.abs(lx - 21) < 2.2) && ly > -9 && ly < 37) v -= 0.16;
        if (Math.abs((ly - 14) + lx * 0.35) < 4.8 && Math.abs(lx) < 33 && ly > -7) v = Math.max(v, 0.78);
        // Bevel rim around hand slots
        if (inSlot(lx, ly - 3.0) || inSlot(lx, ly + 3.0)) v = ly > -24.5 ? 0.88 : 0.24;
        // Sweeping glossy water sheen
        const sd = (lx + ly * 0.65) - shinePos;
        if (Math.abs(sd) < 4.4) v = 1.0;
        else if (Math.abs(sd) < 11.0) v = Math.max(v, 0.84);

        occ[row + sx] = 1;
        col[row + sx] = sampleR(foamR, v, sx, sy, 0.06);
      }
    }

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = col[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          data[i] = y > 118 ? outD : y < 44 ? outL : outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return kickboard_hi;
},
function(){
const swimfin_hi = (() => {
  // 足ひれ　12fps・48コマ
  const size = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpC(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sampleR(r, v, x, y, dith = 0.08) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const navyR = makeRamp(["#0f1f4a", "#1a3c82", "#2f64c2", "#689cf0"], 8);
  const aquaR = makeRamp(["#115c9e", "#2094dc", "#50c4fa", "#a8e6ff", "#ecfbff"], 10);
  const holeCol = hex("#181c33");
  const outD = hex("#111329"), outM = hex("#263d70"), outL = hex("#5078ad");

  const occ = new Uint8Array(size * size);
  const col = new Uint32Array(size * size);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const waveAmp = 13.0;

    occ.fill(0);
    for (let x = 16; x <= 147; x++) {
      const u = (x - 16) / 131;
      const flex = u <= 0.32 ? 0 : Math.pow((u - 0.32) / 0.68, 1.45) * waveAmp * Math.sin(ph - (u - 0.32) * 2.8);
      const cY = 82 + flex;
      let topY, botY;
      if (u < 0.36) {
        const k = u / 0.36;
        topY = 82 - 22.0 * Math.sin(Math.pow(k, 0.55) * Math.PI * 0.72) + (k < 0.25 ? 5.5 : 0);
        botY = 82 + 24.5 * Math.sin(Math.pow(k, 0.50) * Math.PI * 0.62);
      } else {
        const k = (u - 0.36) / 0.64;
        const flare = 20.5 + 17.5 * Math.pow(k, 0.65);
        const endTaper = k > 0.90 ? (k - 0.90) / 0.10 : 0;
        const h = flare * (1 - endTaper * endTaper * 0.55);
        topY = cY - h * 0.85;
        botY = cY + h * 0.90;
      }

      for (let y = Math.floor(topY); y <= Math.ceil(botY); y++) {
        if (y < 6 || y >= size - 6) continue;
        const v = (y - topY) / Math.max(1, botY - topY);
        let c;
        if (u < 0.38) {
          if (u >= 0.04 && u <= 0.20 && v >= 0.18 && v <= 0.72) {
            c = v < 0.29 ? navyR[1] : holeCol;
          } else if (u >= 0.24 && u <= 0.36 && v > 0.62 && v < 0.86) {
            c = sampleR(aquaR, 0.72 - (v - 0.62) * 1.4, x, y, 0.05);
          } else {
            let nv = 0.66 - v * 0.50;
            if (v < 0.16 && u > 0.16) nv = 0.90;
            c = sampleR(navyR, nv, x, y, 0.05);
          }
        } else {
          const k = (u - 0.38) / 0.62;
          if (v < 0.125 || v > 0.875) {
            c = sampleR(navyR, v < 0.125 ? (0.85 - k * 0.25) : 0.22, x, y, 0.05);
          } else {
            let av = 0.68 - v * 0.36 + (Math.abs(flex) > 4.0 && v > 0.18 && v < 0.34 ? 0.26 : 0);
            const rib = Math.abs((v - 0.5) * 6.0);
            if (Math.abs(rib - 1.0) < 0.16 || Math.abs(rib - 2.0) < 0.15) av += v < 0.5 ? 0.18 : -0.18;
            if (Math.abs(v - 0.48) < 0.08) av = Math.max(av, 0.82);
            if (k > 0.93) av += 0.12;
            c = sampleR(aquaR, av, x, y, 0.06);
          }
        }
        occ[y * size + x] = 1;
        col[y * size + x] = c;
      }
    }

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = col[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          data[i] = y > 96 ? outD : y < 60 ? outL : outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return swimfin_hi;
}
]);
