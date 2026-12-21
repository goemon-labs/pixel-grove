window.pixelBatch("2151-hi",[
function(){
const shisoleaf_hi = (() => {
  // シソ　12fps・48コマ
  const size = 160;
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

  const P = {
    outD: hex("#112c1d"), outM: hex("#183f26"), outL: hex("#235830"),
    g0: hex("#103220"), g1: hex("#164a2b"), g2: hex("#1c6434"),
    g3: hex("#257e39"), g4: hex("#329837"), g5: hex("#49b232"),
    g6: hex("#66c93a"), g7: hex("#8cde4d"), g8: hex("#b4ee6b"),
    g9: hex("#d9f890"), gA: hex("#effdc2")
  };
  const ramp = [P.g0, P.g1, P.g2, P.g3, P.g4, P.g5, P.g6, P.g7, P.g8, P.g9, P.gA];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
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

  // Axis from lower-left petiole base toward upper-right pointed tip
  const bx = 39, by = 119;
  const tx = 132, ty = 28;
  const ax = tx - bx, ay = ty - by;
  const axisLen = Math.hypot(ax, ay);
  const ux = ax / axisLen, uy = ay / axisLen;
  const nx = -uy, ny = ux; // perpendicular (upper-left is negative)

  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);
  const distU = new Float32Array(size * size);

  function shade(val, dither) {
    return ramp[clamp(Math.floor(val * (ramp.length - 1) + (dither - 0.5) * 0.42), 0, ramp.length - 1)];
  }

  // Pre-render high-res shiso leaf (petiole + broad cordate body + big crisp sawtooth serration + fan veins)
  for (let y = 10; y < size - 10; y++) {
    for (let x = 10; x < size - 10; x++) {
      const dx = x - bx, dy = y - by;
      const s = dx * ux + dy * uy;
      const p = dx * nx + dy * ny;
      const u = s / axisLen; // 0 = base, 1 = tip

      // Short slender petiole stem
      if (s >= -22 && s <= 6) {
        const stemCurve = Math.sin((s + 22) * 0.08) * 1.4;
        const halfStem = s < -14 ? 3.0 : 2.6 + Math.max(0, (s + 14) / 20) * 1.4;
        if (Math.abs(p - stemCurve) <= halfStem) {
          const idx = y * size + x;
          occ[idx] = 1;
          distU[idx] = 0;
          const lit = clamp(0.50 - (p - stemCurve) / (halfStem * 1.6) * 0.30, 0.1, 0.9);
          baseBuf[idx] = shade(lit, bayer[y & 3][x & 3] / 16);
        }
      }

      if (u < -0.02 || u > 1.03) continue;
      // Broad heart/ovate shiso lamina envelope tapering to sharp tip
      const baseRound = u < 0.12 ? Math.pow(clamp((u + 0.02) / 0.14, 0, 1), 0.55) : 1.0;
      const mainBell = Math.sin(Math.pow(clamp(u, 0, 1), 0.68) * Math.PI);
      const tipPinch = u > 0.72 ? 1.0 - 0.32 * Math.pow((u - 0.72) / 0.28, 1.4) : 1.0;
      const bodyW = 54.0 * Math.pow(Math.max(0, mainBell), 0.78) * baseRound * tipPinch;

      // Iconic bold serrated sawtooth margin oriented slightly forward toward the tip
      const toothSide = p < 0 ? 0.0 : 0.35;
      const toothPhase = u * 9.5 + toothSide;
      const tf = toothPhase - Math.floor(toothPhase);
      const tooth = (u > 0.06 && u < 0.94)
        ? (tf < 0.72 ? Math.pow(tf / 0.72, 1.25) : Math.pow(1 - (tf - 0.72) / 0.28, 0.7)) * (0.20 * bodyW + 2.8)
        : 0;
      const maxW = bodyW + tooth;
      if (Math.abs(p) > maxW) continue;

      const idx = y * size + x;
      occ[idx] = 1;
      distU[idx] = clamp(u, 0, 1);

      const vNorm = maxW > 0.5 ? p / maxW : 0; // -1..1 across width
      const aV = Math.abs(vNorm);
      const edgeProx = clamp((aV - 0.78) / 0.22, 0, 1);

      // Arched lateral fan veins radiating from base midrib toward each sawtooth tip
      const midW = 2.6 * (1 - u * 0.72) + 0.7;
      const midDist = Math.abs(p - Math.sin(u * 4.5) * 1.1);
      const isMid = midDist < midW;

      const veinArc = u * 7.2 - Math.pow(Math.abs(p) / 48.0, 1.18) * 3.1 + (p < 0 ? 0.0 : 0.35);
      const vf = veinArc - Math.floor(veinArc);
      const vDist = Math.min(vf, 1 - vf);
      const isLat = vDist < 0.088 && u > 0.07 && u < 0.91 && aV < 0.88;
      const nearLatShadow = vDist >= 0.088 && vDist < 0.22 && u > 0.07 && u < 0.91 && aV < 0.88;

      // Quilted pillowy bumps between lateral veins characteristic of fresh shiso
      const pillow = Math.sin(vf * Math.PI);
      const micro = smoothNoise(x * 0.19, y * 0.19);
      const grain = smoothNoise(x * 0.45 + 3.1, y * 0.45 - 2.3);

      // Light from upper-left (-p, +mid-u)
      let val = 0.42 + pillow * 0.16 - vNorm * 0.20 + (u < 0.6 ? 0.08 : -0.10 * ((u - 0.6) / 0.4));
      val += (micro - 0.5) * 0.12 + (grain - 0.5) * 0.06;

      // Broad crisp sunlit reflection patch on left-center quilted face
      if (vNorm < -0.05 && vNorm > -0.78 && u > 0.16 && u < 0.72) {
        val += 0.10 * pillow * (1 - Math.abs(u - 0.42) * 1.8);
      }

      if (nearLatShadow) val -= 0.14;
      if (edgeProx > 0.0) val -= edgeProx * (vNorm > 0 ? 0.24 : 0.08);
      if (vNorm > 0.35) val -= 0.09;

      // Bright luminous yellow-green fan veins
      if (isMid) {
        val = midDist < midW * 0.45 ? 0.90 - u * 0.16 : 0.74 - u * 0.14;
      } else if (isLat) {
        const taper = 1 - aV * 0.65;
        val = Math.max(val + 0.14, 0.56 + 0.26 * taper - vNorm * 0.08);
      }
      // Subtle lower-right dark crease shadow hugging midrib
      if (!isMid && p > 0 && midDist < midW + 2.8) val -= 0.13;
      // Crisp bright highlight on sunlit left sawtooth crests
      if (vNorm < -0.82 && tf > 0.58 && tf < 0.84) val += 0.14;

      baseBuf[idx] = shade(val, bayer[y & 3][x & 3] / 16);
    }
  }

  // Build selective colored outline (1px lit upper-left, 2px firm forest bottom-right)
  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) {
        sprite[i] = baseBuf[i];
        continue;
      }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = x + y > 175 ? P.outD : x + y < 130 ? P.outL : P.outM;
      }
    }
  }
  for (let y = 2; y < size - 2; y++) {
    for (let x = 2; x < size - 2; x++) {
      const i = y * size + x;
      if (!sprite[i] && y > 78 && x > 62 && occ[i - size] && !occ[i + size]) sprite[i] = P.outD;
    }
  }

  // Precompute active bounds for ultra-fast animation blitting
  let minX = size, maxX = 0, minY = size, maxY = 0;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (sprite[y * size + x]) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = t * Math.PI / 24;
    const sinP = Math.sin(phase);
    const cosWave = [];
    for (let x = minX; x <= maxX; x++) {
      const lift = clamp((x - minX) / Math.max(1, maxX - minX), 0, 1);
      const off = 5.4 * sinP + 3.2 * Math.sin(x * 0.105 - phase * 2);
      cosWave[x] = Math.round(lift * off);
    }

    for (let y = minY; y <= maxY; y++) {
      const srcRow = y * size;
      for (let x = minX; x <= maxX; x++) {
        const col = sprite[srcRow + x];
        if (!col) continue;
        const dy = y - cosWave[x];
        if (dy >= 2 && dy < size - 2) {
          data[dy * size + x] = col;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return shisoleaf_hi;
},
function(){
const chives_hi = (() => {
  // ニラ　12fps・48コマ
  const size = 160;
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

  const P = {
    outD: hex("#0e2b24"), outM: hex("#153d30"), outL: hex("#225a3d"),
    r0: hex("#6e3a20"), r1: hex("#9e5d32"), r2: hex("#c9945a"),
    w0: hex("#d9c89d"), w1: hex("#efe4bf"), w2: hex("#faf6df"), w3: hex("#fffef6"),
    g0: hex("#10352b"), g1: hex("#145036"), g2: hex("#186c40"),
    g3: hex("#218842"), g4: hex("#34a342"), g5: hex("#52bc46"),
    g6: hex("#7cd34d"), g7: hex("#a8e862"), g8: hex("#d2f78e"),
    g9: hex("#eefec2")
  };
  const gRamp = [P.g0, P.g1, P.g2, P.g3, P.g4, P.g5, P.g6, P.g7, P.g8, P.g9];
  const wRamp = [P.r0, P.r1, P.r2, P.w0, P.w1, P.w2, P.w3];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Build individual pre-rendered blade layer buffer + selective outline
  function buildLayer(blades, hasBase) {
    const buf = new Uint32Array(size * size);
    const occ = new Uint8Array(size * size);

    for (const b of blades) {
      const steps = 190;
      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        const mt = 1 - u;
        const cx = mt * mt * mt * b.x0 + 3 * mt * mt * u * b.x1 + 3 * mt * u * u * b.x2 + u * u * u * b.x3;
        const cy = mt * mt * mt * b.y0 + 3 * mt * mt * u * b.y1 + 3 * mt * u * u * b.y2 + u * u * u * b.y3;
        const tx = 3 * mt * mt * (b.x1 - b.x0) + 6 * mt * u * (b.x2 - b.x1) + 3 * u * u * (b.x3 - b.x2);
        const ty = 3 * mt * mt * (b.y1 - b.y0) + 6 * mt * u * (b.y2 - b.y1) + 3 * u * u * (b.y3 - b.y2);
        const tl = Math.hypot(tx, ty) || 1;
        const nx = -ty / tl, ny = tx / tl;

        // Flat chive ribbon tapers softly to sharp point
        const hw = b.w * (1 - 0.88 * Math.pow(u, 1.85)) * (u < 0.08 ? 0.85 + u * 1.8 : 1.0);
        const ri = Math.ceil(hw + 1);
        for (let k = -ri; k <= ri; k++) {
          const px = Math.round(cx + nx * k);
          const py = Math.round(cy + ny * k);
          if (px < 4 || px >= size - 4 || py < 4 || py >= size - 4) continue;
          const v = k / Math.max(0.5, hw);
          if (Math.abs(v) > 1.0) continue;
          const idx = py * size + px;
          occ[idx] = 1;
          const dith = bayer[py & 3][px & 3] / 16 - 0.5;

          // Flat chive cross-section has subtle crisp center crease + bright left edge
          const crease = Math.exp(-v * v * 14) * 0.20;
          const edgeDark = Math.abs(v) > 0.78 ? 0.20 : 0;
          if (hasBase && u < b.whiteEnd) {
            const wt = u / b.whiteEnd;
            if (wt < 0.14 && b.cutRoot) {
              const rv = clamp(0.18 + (1 - Math.abs(v)) * 0.25 + dith * 0.12, 0, 0.42);
              buf[idx] = wRamp[clamp(Math.floor(rv * (wRamp.length - 1)), 0, 2)];
            } else {
              const wv = clamp(0.92 - Math.abs(v) * 0.28 - (v > 0 ? 0.14 : 0) + wt * 0.06 + dith * 0.10, 0, 1);
              if (wt > 0.62) {
                const blend = (wt - 0.62) / 0.38;
                buf[idx] = blend > dith + 0.5
                  ? gRamp[clamp(Math.floor((0.68 - Math.abs(v) * 0.25) * 9), 0, 9)]
                  : wRamp[clamp(Math.floor((3 + (1 - Math.abs(v)) * 3.2)), 3, 6)];
              } else {
                buf[idx] = wRamp[clamp(Math.floor(3 + wv * 3.4), 3, 6)];
              }
            }
          } else {
            let val = b.bright + (1 - u) * 0.06 + (u > 0.55 ? (u - 0.55) * 0.18 : 0);
            val += crease * 0.75 - (v > 0 ? v * 0.30 : -v * 0.08) - edgeDark;
            // Glossy lengthwise highlight near middle-upper curve
            if (u > 0.25 && u < 0.72 && Math.abs(v + 0.22) < 0.26) val += 0.18;
            // Fine subtle fibrous striation lines
            if (Math.abs(Math.sin(v * 9.0)) > 0.92 && u > 0.2) val -= 0.08;
            buf[idx] = gRamp[clamp(Math.floor(val * 9 + dith * 0.45), 0, 9)];
          }
        }
      }
    }

    // Selective colored outline per blade layer
    const out = new Uint32Array(size * size);
    let minX = size, maxX = 0, minY = size, maxY = 0;
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (occ[i]) {
          out[i] = buf[i];
        } else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          out[i] = y > 118 ? P.outD : x < 62 ? P.outL : P.outM;
        }
        if (out[i]) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    return { out, minX, maxX, minY, maxY };
  }

  // Rear layer: tall straightish blade on far-left + graceful arching right outer blade
  const rearLayer = buildLayer([
    { x0: 47, y0: 132, x1: 35, y1: 92, x2: 31, y2: 52, x3: 38, y3: 24, w: 6.4, bright: 0.40, whiteEnd: 0, cutRoot: false },
    { x0: 56, y0: 136, x1: 68, y1: 86, x2: 88, y2: 24, x3: 130, y3: 38, w: 6.8, bright: 0.48, whiteEnd: 0, cutRoot: false }
  ], false);

  // Middle layer: soaring upper-left blade + bold wide curving right blade
  const midLayer = buildLayer([
    { x0: 51, y0: 134, x1: 42, y1: 88, x2: 43, y2: 42, x3: 64, y3: 18, w: 6.6, bright: 0.56, whiteEnd: 0, cutRoot: false },
    { x0: 60, y0: 135, x1: 72, y1: 92, x2: 96, y2: 38, x3: 138, y3: 54, w: 7.4, bright: 0.62, whiteEnd: 0, cutRoot: false }
  ], false);

  // Front layer: white-green fibrous base cluster + crisp arching foreground blades
  const frontLayer = buildLayer([
    { x0: 48, y0: 136, x1: 44, y1: 112, x2: 32, y2: 78, x3: 26, y3: 60, w: 5.8, bright: 0.66, whiteEnd: 0.25, cutRoot: true },
    { x0: 55, y0: 138, x1: 58, y1: 102, x2: 66, y2: 56, x3: 84, y3: 36, w: 6.8, bright: 0.68, whiteEnd: 0.22, cutRoot: true },
    { x0: 61, y0: 136, x1: 70, y1: 106, x2: 92, y2: 64, x3: 134, y3: 82, w: 6.6, bright: 0.60, whiteEnd: 0.22, cutRoot: true }
  ], true);

  function blitBend(layer, pivotY, kAmp, sinVal) {
    const { out, minX, maxX, minY, maxY } = layer;
    for (let y = minY; y <= maxY; y++) {
      const dx = Math.round(Math.max(0, pivotY - y) * kAmp * sinVal);
      const srcRow = y * size;
      const dstRow = y * size;
      for (let x = minX; x <= maxX; x++) {
        const col = out[srcRow + x];
        if (!col) continue;
        const tx = x + dx;
        if (tx >= 2 && tx < size - 2) data[dstRow + tx] = col;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const a = t * Math.PI / 24;
    blitBend(rearLayer, 128, 0.068, Math.sin(a));
    blitBend(midLayer, 128, 0.078, Math.sin(a - 1.3));
    blitBend(frontLayer, 126, 0.112, Math.sin(a - 2.5));
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return chives_hi;
},
function(){
const radishsprouts_hi = (() => {
  // かいわれ大根　12fps・48コマ
  const size = 160;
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

  const P = {
    outD: hex("#1a2621"), outM: hex("#263d30"), outL: hex("#3b5245"),
    stOutD: hex("#6e5e56"), stOutL: hex("#948377"),
    r0: hex("#5e3022"), r1: hex("#8a5437"), r2: hex("#bd8f61"),
    w0: hex("#d6c5a3"), w1: hex("#ece0c2"), w2: hex("#f7f0db"), w3: hex("#fffef5"),
    g0: hex("#0f3626"), g1: hex("#165934"), g2: hex("#1f7c40"),
    g3: hex("#32a043"), g4: hex("#53be49"), g5: hex("#82dc54"),
    g6: hex("#b7ef75"), g7: hex("#e1fbac")
  };
  const gRamp = [P.g0, P.g1, P.g2, P.g3, P.g4, P.g5, P.g6, P.g7];
  const sRamp = [P.w0, P.w1, P.w2, P.w3];
  const rRamp = [P.r0, P.r1, P.r2, P.w0, P.w1, P.w2, P.w3];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Pre-render crisp tapered white root bundle
  const rootBuf = new Uint32Array(size * size);
  const rootOcc = new Uint8Array(size * size);
  for (let i = 0; i < 16; i++) {
    const f = i / 15;
    const x0 = 56 + f * 48;
    const y0 = 104 + Math.sin(f * Math.PI) * 3;
    const x1 = 76 + (f - 0.5) * 26 + Math.sin(i * 2.1) * 4;
    const y1 = 132 + Math.sin(i * 1.7) * 9;
    const r0 = 5.4, r1 = 1.6;
    for (let s = 0; s <= 40; s++) {
      const u = s / 40;
      const cx = x0 + (x1 - x0) * u + Math.sin(u * 4 + i) * 1.8;
      const cy = y0 + (y1 - y0) * u;
      const r = r0 + (r1 - r0) * u;
      const ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > r * r) continue;
          const px = Math.round(cx + dx), py = Math.round(cy + dy);
          if (px < 4 || px >= size - 4 || py < 4 || py >= size - 4) continue;
          const idx = py * size + px;
          rootOcc[idx] = 1;
          const lit = clamp(0.95 - u * 0.62 - (dx / r) * 0.25 + (bayer[py & 3][px & 3] / 16 - 0.5) * 0.14, 0, 1);
          rootBuf[idx] = rRamp[clamp(Math.floor(lit * (rRamp.length - 1)), 0, rRamp.length - 1)];
        }
      }
    }
  }
  const roots = new Uint32Array(size * size);
  for (let y = 96; y < 148; y++) {
    for (let x = 40; x < 120; x++) {
      const i = y * size + x;
      if (rootOcc[i]) roots[i] = rootBuf[i];
      else if (rootOcc[i - 1] || rootOcc[i + 1] || rootOcc[i - size] || rootOcc[i + size]) {
        roots[i] = y > 125 ? P.outD : P.stOutD;
      }
    }
  }

  // Pre-render glossy heart-shaped cotyledon double leaf sprite (44x32)
  function makeLeaf(brightBoost) {
    const w = 48, h = 34;
    const cx = 24, cy = 19;
    const occ = new Uint8Array(w * h);
    const col = new Uint32Array(w * h);
    for (let j = 2; j < h - 2; j++) {
      for (let i = 2; i < w - 2; i++) {
        // Twin angled rounded heart-shaped cotyledon lobes meeting at bottom center
        const x = (i - cx) / 17.5;
        const y = (cy - j) / 12.5;
        const ax = Math.abs(x);
        const lobeX = (ax - 0.48) / 0.56;
        const lobeY = (y - 0.22) / 0.62;
        const dLobe = lobeX * lobeX + lobeY * lobeY;
        const dBridge = (ax / 0.72) ** 2 + ((y + 0.18) / 0.58) ** 2;
        const inHeart = (dLobe <= 1.0 && y > -0.62) || (dBridge <= 0.88 && y > -0.62);
        if (!inHeart) continue;
        // Crisp shallow center cleft notch at top
        if (ax < 0.08 && y > 0.34) continue;
        const idx = j * w + i;
        occ[idx] = 1;
        const vein = Math.abs(lobeX - lobeY * 0.18) < 0.16 && y > -0.3 && y < 0.62;
        const d = (bayer[j & 3][i & 3] / 16 - 0.5) * 0.11;
        let v = 0.52 + brightBoost + (y * 0.22) - (x * 0.14) - (dLobe > 0.78 ? 0.20 : 0) + d;
        if (vein) v += 0.18;
        if (ax < 0.18 && y < 0.12) v -= 0.22;
        if (y > 0.22 && x < 0.2 && dLobe < 0.55) v += 0.14;
        col[idx] = gRamp[clamp(Math.floor(v * 7), 0, 7)];
      }
    }
    const out = new Uint32Array(w * h);
    for (let j = 1; j < h - 1; j++) {
      for (let i = 1; i < w - 1; i++) {
        const idx = j * w + i;
        if (occ[idx]) out[idx] = col[idx];
        else if (occ[idx - 1] || occ[idx + 1] || occ[idx - w] || occ[idx + w]) {
          out[idx] = j > 20 ? P.outD : P.outM;
        }
      }
    }
    return { w, h, cx, cy, out };
  }

  const leafBright = makeLeaf(0.16);
  const leafMid = makeLeaf(0.03);
  const leafDeep = makeLeaf(-0.08);

  const sprouts = [
    { bx: 58, by: 112, tx: 36, ty: 44, leaf: leafMid, phase: 0 },
    { bx: 70, by: 110, tx: 58, ty: 29, leaf: leafDeep, phase: 1 },
    { bx: 84, by: 110, tx: 96, ty: 33, leaf: leafMid, phase: 2 },
    { bx: 98, by: 112, tx: 122, ty: 52, leaf: leafMid, phase: 3 },
    { bx: 68, by: 114, tx: 60, ty: 56, leaf: leafBright, phase: 4 },
    { bx: 80, by: 114, tx: 82, ty: 48, leaf: leafBright, phase: 5 },
    { bx: 86, by: 116, tx: 78, ty: 72, leaf: leafMid, phase: 6 }
  ];

  function drawStem(bx, by, tx, ty, dxTop) {
    const steps = 82;
    const x1 = tx + dxTop;
    const midX = (bx + x1) * 0.5 + (tx - bx) * 0.14;
    const midY = (by + ty) * 0.5 + 4;
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const mt = 1 - u;
      const cx = mt * mt * bx + 2 * mt * u * midX + u * u * x1;
      const cy = mt * mt * by + 2 * mt * u * midY + u * u * ty;
      const r = 4.2 - u * 0.6;
      const ri = Math.ceil(r + 1);
      for (let ix = -ri; ix <= ri; ix++) {
        const px = Math.round(cx + ix);
        const py = Math.round(cy);
        if (px < 2 || px >= size - 2 || py < 2 || py >= size - 2) continue;
        const ad = Math.abs(ix);
        if (ad > r + 1.0) continue;
        if (ad > r) {
          data[py * size + px] = ix > 0 ? P.stOutD : P.stOutL;
        } else {
          const lit = clamp(0.84 - (ix / r) * 0.48 - (1 - u) * 0.18, 0, 1);
          data[py * size + px] = sRamp[clamp(Math.floor(lit * 3), 0, 3)];
        }
      }
    }
  }

  function blitLeaf(lf, cx, cy, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const { w, h, cx: lx0, cy: ly0, out } = lf;
    const rad = Math.ceil(Math.hypot(w, h) * 0.52);
    for (let dy = -rad; dy <= rad; dy++) {
      const py = cy + dy;
      if (py < 2 || py >= size - 2) continue;
      for (let dx = -rad; dx <= rad; dx++) {
        const px = cx + dx;
        if (px < 2 || px >= size - 2) continue;
        const si = Math.round(c * dx + s * dy + lx0);
        const sj = Math.round(-s * dx + c * dy + ly0);
        if (si < 0 || si >= w || sj < 0 || sj >= h) continue;
        const col = out[sj * w + si];
        if (col) data[py * size + px] = col;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const baseAng = t * Math.PI / 24;

    // 1. Roots base
    for (let y = 96; y < 148; y++) {
      const row = y * size;
      for (let x = 40; x < 120; x++) {
        const c = roots[row + x];
        if (c) data[row + x] = c;
      }
    }

    // 2. Stems and double leaves (back to front)
    for (const sp of sprouts) {
      const wave = Math.sin(baseAng - 0.78 * sp.phase);
      const dx = Math.round(wave * 5.0);
      drawStem(sp.bx, sp.by, sp.tx, sp.ty, dx);
      blitLeaf(sp.leaf, sp.tx + dx, sp.ty - 2, wave * 0.22);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return radishsprouts_hi;
},
function(){
const staranise_hi = (() => {
  // 八角　12fps・40コマ
  const size = 160;
  const N = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const P = {
    outD: hex("#260f1c"), outM: hex("#42191c"), outL: hex("#63281d"),
    w0: hex("#3b1518"), w1: hex("#571f1a"), w2: hex("#742c1a"),
    w3: hex("#933e1c"), w4: hex("#b4531f"), w5: hex("#d16e24"),
    w6: hex("#e88e36"), w7: hex("#f7b25a"), w8: hex("#ffda94"),
    s0: hex("#4a1518"), s1: hex("#76241a"), s2: hex("#a83b1c"),
    s3: hex("#d66122"), s4: hex("#f3953d"), s5: hex("#ffd582"),
    white: hex("#fffef6")
  };
  const woodRamp = [P.w0, P.w1, P.w2, P.w3, P.w4, P.w5, P.w6, P.w7, P.w8];
  const seedRamp = [P.s0, P.s1, P.s2, P.s3, P.s4, P.s5, P.white];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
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

  const cx = 80, cy = 80;
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);
  const seedCenters = [];

  // 8 woody boat-shaped pods radiating in a crisp natural star
  const podAngles = [];
  const podLens = [63, 60, 62, 58, 63, 61, 59, 62];
  for (let i = 0; i < 8; i++) {
    podAngles.push(i * Math.PI / 4 + 0.095 + Math.sin(i * 2.3) * 0.03);
  }

  // Paint woody 3D outer hull, raised lips, dark cavity, and central hub
  for (let y = 10; y < size - 10; y++) {
    for (let x = 10; x < size - 10; x++) {
      const dx = x - cx, dy = y - cy;
      const r = Math.hypot(dx, dy);
      if (r > 69) continue;

      let hit = false;
      let bestVal = 0;
      let bestSeed = false;

      // Check central gnarled woody hub
      if (r < 17) {
        hit = true;
        const hn = smoothNoise(x * 0.25, y * 0.25);
        const lit = 0.30 - (dx * 0.015 + dy * 0.018) + (hn - 0.5) * 0.32 - (r < 6 ? 0.22 : 0);
        bestVal = clamp(lit, 0.05, 0.72);
      }

      for (let i = 0; i < 8; i++) {
        const ang = podAngles[i];
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const u = (dx * ca + dy * sa); // along pod
        const v = (-dx * sa + dy * ca); // across pod
        const len = podLens[i];
        if (u < 6 || u > len) continue;
        const t = (u - 6) / (len - 6);
        // Sculpted boat pod widens around seed pocket then tapers to a blunt woody point
        const maxW = 16.5 * Math.pow(Math.sin(t * Math.PI * 0.92 + 0.08), 0.58) * (1.06 - 0.28 * t);
        if (Math.abs(v) > maxW) continue;
        const av = Math.abs(v) / maxW;

        hit = true;
        const woodGrain = smoothNoise(u * 0.22 + i * 5.3, v * 0.55);
        const dirLit = -(dx * 0.45 + dy * 0.65) / 68;

        // Raised boat side walls flanking recessed interior seed cavity
        const cavity = Math.hypot((u - 30) / 14.5, v / 7.8);
        if (av > 0.72) {
          // Outer sloped bark wall
          const sideSign = (v * (-sa) - dx * 0.001) > 0 ? 0.14 : -0.14;
          bestVal = clamp(0.42 + dirLit * 0.25 + (1 - av) * 0.65 + sideSign + (woodGrain - 0.5) * 0.18, 0.05, 0.85);
        } else if (av > 0.50 && t > 0.12 && t < 0.88) {
          // Crisp lit woody rim lip
          bestVal = clamp(0.68 + dirLit * 0.28 + (woodGrain - 0.5) * 0.16, 0.25, 0.96);
        } else if (cavity < 1.0) {
          // Dark hollowed cavity holding glossy seed
          const sc = Math.hypot((u - 30) / 10.5, v / 6.0);
          if (sc <= 1.0) {
            bestSeed = true;
            const snx = (u - 30) / 10.5;
            const sny = v / 6.0;
            const snz = Math.sqrt(Math.max(0, 1 - sc * sc));
            // Rotate normal back into screen space for consistent upper-left specular
            const lx = snx * ca - sny * sa;
            const ly = snx * sa + sny * ca;
            const diff = clamp(-lx * 0.45 - ly * 0.55 + snz * 0.70, 0, 1);
            bestVal = 0.14 + diff * 0.78;
          } else {
            bestVal = 0.04; // deep recessed pocket AO
          }
        } else {
          // Pointed woody beak ridge
          bestVal = clamp(0.32 + dirLit * 0.26 + (1 - av) * 0.30 + (woodGrain - 0.5) * 0.22, 0.08, 0.82);
        }
      }

      if (!hit) continue;
      const idx = y * size + x;
      occ[idx] = 1;
      const dith = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.11;
      if (bestSeed) {
        baseBuf[idx] = seedRamp[clamp(Math.floor(bestVal * 6 + dith * 0.8), 0, 6)];
      } else {
        baseBuf[idx] = woodRamp[clamp(Math.floor(bestVal * 8 + dith * 0.8), 0, 8)];
      }
    }
  }

  for (let i = 0; i < 8; i++) {
    const a = podAngles[i];
    seedCenters.push([cx + Math.cos(a) * 30, cy + Math.sin(a) * 30]);
  }

  // Selective warm dark plum-umber outline
  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) {
        sprite[i] = baseBuf[i];
      } else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = x + y > 175 ? P.outD : x + y < 140 ? P.outL : P.outM;
      }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  return function(frame = 0) {
    data.set(sprite);
    const t = ((frame % N) + N) % N;
    const idx = Math.floor(t / 5) % 8;
    const sub = t % 5;
    const [sx, sy] = seedCenters[idx];
    const peak = sub === 2 ? 1.0 : sub === 1 || sub === 3 ? 0.65 : 0.35;
    const rad = Math.round(3.5 + peak * 2.5);

    // Warm glossy rotating highlight traveling seed to seed
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > rad) continue;
        if (d < 1.8 && peak > 0.6) plot(sx + dx - 1, sy + dy - 1, P.white);
        else if (d < rad * 0.62) plot(sx + dx - 1, sy + dy - 1, P.s5);
        else if (d < rad * 0.92 && dx + dy < 1) plot(sx + dx, sy + dy, P.s4);
      }
    }
    if (sub === 2) {
      for (let k = -6; k <= 6; k++) {
        const c = Math.abs(k) <= 3 ? P.white : P.s5;
        plot(sx - 1 + k, sy - 1, c);
        plot(sx - 1, sy - 1 + k, c);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return staranise_hi;
},
function(){
const hazelnut_hi = (() => {
  // ヘーゼルナッツ　12fps・44コマ
  const size = 160;
  const N = 44;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const P = {
    outD: hex("#2d1220"), outM: hex("#4d1f18"), outL: hex("#72301a"),
    s0: hex("#522018"), s1: hex("#73311a"), s2: hex("#94451d"),
    s3: hex("#b35d20"), s4: hex("#d07925"), s5: hex("#e69836"),
    s6: hex("#f5b856"), s7: hex("#ffd582"), s8: hex("#ffecb0"),
    h0: hex("#8d6138"), h1: hex("#b28452"), h2: hex("#cfa772"),
    h3: hex("#e6c998"), h4: hex("#f5e2ba"), h5: hex("#fff3d4"),
    white: hex("#fffef2")
  };
  const shellRamp = [P.s0, P.s1, P.s2, P.s3, P.s4, P.s5, P.s6, P.s7, P.s8];
  const hilumRamp = [P.h0, P.h1, P.h2, P.h3, P.h4, P.h5];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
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

  const cx = 80, cy = 83;
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  // Plump teardrop-round hazelnut shell with subtle pointed apex crown + broad matte lower-front hilum
  for (let y = 12; y < size - 12; y++) {
    for (let x = 12; x < size - 12; x++) {
      const dx = x - cx, dy = y - cy;
      const v = dy / 56.0; // -1 apex .. +1 bottom
      if (v < -1.06 || v > 1.02) continue;

      // Narrow slightly at top into classic cute blunt-pointed hazelnut tip
      const widthMod = v < 0
        ? (1.0 - 0.52 * Math.pow(-v, 2.2) - (v < -0.78 ? Math.pow((-v - 0.78) / 0.28, 1.8) * 0.45 : 0))
        : (1.0 - 0.08 * v * v);
      const rx = 55.0 * Math.max(0.06, widthMod);
      const u = dx / rx;
      if (u * u + v * v * (v < -0.82 ? 0.90 : 1.0) > 1.0) continue;

      const rr = clamp(u * u + v * v, 0, 1);
      const nz = Math.sqrt(Math.max(0, 1 - rr));
      const idx = y * size + x;
      occ[idx] = 1;
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.10;

      // Broad rough pale-tan basal hilum facing slightly down-left
      const hu = (dx + 6) / 41.0;
      const hv = (dy - 26) / 23.0;
      const hWarp = (smoothNoise(x * 0.14, y * 0.14) - 0.5) * 0.08;
      const hd = Math.hypot(hu, hv) + hWarp;

      if (hd < 1.0 && dy > 2) {
        // Rough sandy matte hilum disc with concentric rim crease
        const grit = smoothNoise(x * 0.52, y * 0.52) * 0.65 + hash2(x, y) * 0.35;
        let hvVal = 0.56 - hu * 0.24 - hv * 0.26 + (grit - 0.5) * 0.42;
        if (hd > 0.87) hvVal -= 0.28; // crisp scar boundary lip
        baseBuf[idx] = hilumRamp[clamp(Math.floor(hvVal * 5 + dither), 0, 5)];
      } else {
        // Glossy striped chestnut shell with fine longitudinal grain grooves
        const striation = Math.sin(Math.asin(clamp(u, -1, 1)) * 16.0 + smoothNoise(x * 0.08, y * 0.08) * 1.6);
        const fineGrain = smoothNoise(u * 22.0, v * 5.0);
        const diff = clamp(-u * 0.50 - v * 0.52 + nz * 0.72, 0, 1);
        let val = 0.16 + diff * 0.72 + striation * 0.07 + (fineGrain - 0.5) * 0.10;

        // Warm rim bounce on bottom-right edge
        if (u > 0.4 && v > 0.2) val += 0.07 * nz;
        if (v < -0.78) val -= 0.18 * ((-v - 0.78) / 0.28);

        // Crisp glossy upper-left specular highlight
        const specDot = clamp(-u * 0.42 - v * 0.48 + nz * 0.77, 0, 1);
        const spec = Math.pow(specDot, 26);
        if (spec > 0.68 && u < 0.08 && v < -0.08) {
          baseBuf[idx] = spec > 0.84 ? P.white : P.s8;
        } else {
          // Dark shadow lip just above hilum scar edge
          if (hd < 1.10 && dy > 0) val -= 0.14;
          baseBuf[idx] = shellRamp[clamp(Math.floor(val * 8 + dither * 0.8), 0, 8)];
        }
      }
    }
  }

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) sprite[i] = baseBuf[i];
      else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 106 || x > 112 ? P.outD : y < 52 ? P.outL : P.outM;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const roll = pulse(t, 2, 15, 17, 30) - 0.32 * pulse(t, 29, 33, 34, 41);
    const ang = 0.31 * roll;
    const dxOff = Math.round(7.0 * roll);
    const dyOff = -Math.round(2.5 * roll);
    const c = Math.cos(ang), s = Math.sin(ang);

    for (let y = 10; y < size - 10; y++) {
      const ty = y - (cy + dyOff);
      for (let x = 10; x < size - 10; x++) {
        const tx = x - (cx + dxOff);
        const sx = Math.round(c * tx + s * ty + cx);
        const sy = Math.round(-s * tx + c * ty + cy);
        if (sx >= 0 && sx < size && sy >= 0 && sy < size) {
          const col = sprite[sy * size + sx];
          if (col) data[y * size + x] = col;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return hazelnut_hi;
},
function(){
const guava_hi = (() => {
  // グアバ　12fps・42コマ
  const size = 160;
  const N = 42;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const P = {
    outD: hex("#1a2b24"), outM: hex("#264428"), outL: hex("#3b5d2b"),
    skin0: hex("#164628"), skin1: hex("#2d6f2a"), skin2: hex("#579828"),
    skin3: hex("#8cb92b"), skin4: hex("#c4df63"), skin5: hex("#e5f49e"),
    pith0: hex("#e8dec0"), pith1: hex("#fff2cc"), pith2: hex("#fffdf2"),
    cal0: hex("#4d2219"), cal1: hex("#7c3820"), cal2: hex("#b25d2d"), cal3: hex("#dfa259"),
    fl0: hex("#ad264a"), fl1: hex("#d1395f"), fl2: hex("#eb5972"),
    fl3: hex("#f77d8c"), fl4: hex("#fca4ae"), fl5: hex("#ffc7cc"),
    fl6: hex("#ffe6e8"),
    sd0: hex("#c96528"), sd1: hex("#eb963a"), sd2: hex("#ffd178"), sd3: hex("#fff2c2"),
    white: hex("#ffffff")
  };
  const fleshRamp = [P.fl0, P.fl1, P.fl2, P.fl3, P.fl4, P.fl5, P.fl6];
  const skinRamp = [P.skin0, P.skin1, P.skin2, P.skin3, P.skin4, P.skin5];
  const seedRamp = [P.sd0, P.sd1, P.sd2, P.sd3];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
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

  const cx = 80, cy = 88, rx = 58, ry = 55;
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  // Small dried woody calyx crown tucked closely onto top of guava (花落ち)
  const calyxLobes = [
    [-10, 29, 4.4], [-3.5, 25, 4.8], [4, 26, 4.6], [10.5, 30, 4.2]
  ];
  for (let y = 18; y < 40; y++) {
    for (let x = 60; x < 102; x++) {
      let inCal = false;
      for (const [ox, oy, lr] of calyxLobes) {
        const px = cx + ox;
        if (Math.hypot((x - px) / lr, (y - oy) / (lr * 1.35)) <= 1.0) inCal = true;
      }
      if (Math.hypot((x - cx) / 13, (y - 34) / 7) <= 1.0) inCal = true;
      if (!inCal) continue;
      const idx = y * size + x;
      occ[idx] = 1;
      const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.14;
      const v = clamp(0.65 - (x - cx) * 0.025 - (y - 26) * 0.025 + d, 0, 1);
      baseBuf[idx] = v > 0.72 ? P.cal3 : v > 0.45 ? P.cal2 : v > 0.22 ? P.cal1 : P.cal0;
    }
  }

  // Plump green outer rind + pale pith ring + juicy deep rose-pink core flesh
  for (let y = 26; y < size - 10; y++) {
    for (let x = 14; x < size - 14; x++) {
      const u = (x - cx) / rx;
      const v = (y - cy) / ry;
      const ang = Math.atan2(v, u);
      const rMod = 1.0 + 0.022 * Math.sin(ang * 3 + 0.7) + 0.015 * Math.cos(ang * 5 - 1.1);
      const r = Math.hypot(u, v) / rMod;
      if (r > 1.0) continue;

      const idx = y * size + x;
      occ[idx] = 1;
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.09;
      const grain = smoothNoise(x * 0.28, y * 0.28);

      if (r > 0.82) {
        // Textured green outer guava peel
        const bump = (smoothNoise(x * 0.45, y * 0.45) - 0.5) * 0.16;
        const lit = clamp(0.55 - u * 0.35 - v * 0.38 + bump + dither, 0, 1);
        baseBuf[idx] = skinRamp[clamp(Math.floor(lit * 5), 0, 5)];
      } else if (r > 0.72) {
        // Pale creamy-lime pith transitional ring
        const t = (r - 0.72) / 0.10;
        if (t > 0.55 + dither * 0.8) baseBuf[idx] = (u + v < 0.2) ? P.pith1 : P.pith0;
        else baseBuf[idx] = (u + v < 0.1) ? P.pith2 : P.pith1;
      } else if (r > 0.65) {
        // Soft blush blend into rich pink guava flesh
        const t = (r - 0.65) / 0.07;
        baseBuf[idx] = t > 0.5 + dither ? P.fl5 : P.fl4;
      } else {
        // Deep juicy rose-pink core with radial fibrous texture & soft bowl depression
        const radial = Math.sin(ang * 24 + smoothNoise(x * 0.2, y * 0.2) * 2.0) * 0.06;
        const coreDepth = r < 0.44 ? 0.16 * (1 - r / 0.44) : 0;
        const lit = clamp(0.66 - u * 0.18 - v * 0.24 - coreDepth + radial + (grain - 0.5) * 0.10 + dither, 0, 1);
        baseBuf[idx] = fleshRamp[clamp(Math.floor(lit * 6), 0, 6)];
        // Glossy wet crescent inside upper-left rim
        if (r > 0.44 && r < 0.60 && u < -0.18 && v < -0.10 && grain > 0.46) {
          baseBuf[idx] = P.fl6;
        }
      }
    }
  }

  // Deterministic plump golden-ivory guava seeds arranged around center pulp pocket
  const seedRing = [
    [0, 0], [0.16, 0.08], [-0.14, 0.10], [0.05, -0.17], [-0.16, -0.12],
    [0.24, -0.12], [0.27, 0.14], [0.08, 0.28], [-0.14, 0.29], [-0.30, 0.12],
    [-0.31, -0.10], [-0.21, -0.27], [-0.01, -0.32], [0.20, -0.28],
    [0.37, -0.02], [0.32, 0.25], [0.12, 0.39], [-0.12, 0.39],
    [-0.34, 0.26], [-0.39, 0.0], [-0.29, -0.24], [0.15, -0.11]
  ];
  for (let i = 0; i < seedRing.length; i++) {
    const [su, sv] = seedRing[i];
    const sx = cx + su * rx * 0.92;
    const sy = cy + sv * ry * 0.92;
    const ang = Math.atan2(sv, su) + 0.15;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const lx = (dx * ca + dy * sa) / 4.2;
        const ly = (-dx * sa + dy * ca) / 2.8;
        const d = lx * lx + ly * ly;
        if (d > 1.25) continue;
        const px = Math.round(sx + dx), py = Math.round(sy + dy);
        const idx = py * size + px;
        if (d > 1.0) {
          baseBuf[idx] = P.fl0;
        } else {
          const lit = clamp(0.75 - dx * 0.12 - dy * 0.15, 0, 1);
          baseBuf[idx] = seedRamp[clamp(Math.floor(lit * 3), 0, 3)];
        }
      }
    }
  }

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) sprite[i] = baseBuf[i];
      else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 110 || x > 112 ? P.outD : y < 56 ? P.outL : P.outM;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }
  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  return function(frame = 0) {
    data.set(sprite);
    const t = ((frame % N) + N) % N;
    const gloss = pulse(t, 4, 19, 21, 36);
    if (gloss > 0) {
      const rad = Math.round(4 + gloss * 14);
      // Expanding wet rosy-white sheen gliding across the juicy flesh center
      for (let k = -rad; k <= rad; k++) {
        const px = 66 - Math.round(gloss * 12) + k;
        const py = 74 - Math.round(gloss * 12) - Math.round(k * 0.45);
        const w = Math.abs(k) < rad * 0.45 ? P.white : P.fl6;
        if (Math.abs(k) < rad * 0.72) {
          plot(px, py, w);
          plot(px, py + 1, P.fl5);
        }
        const qx = 92 + Math.round(gloss * 11) + k;
        const qy = 104 + Math.round(gloss * 10) - Math.round(k * 0.35);
        if (Math.abs(k) < rad * 0.58) {
          plot(qx, qy, Math.abs(k) < rad * 0.25 ? P.white : P.fl6);
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return guava_hi;
},
function(){
const datefruit_hi = (() => {
  // デーツ　12fps・44コマ
  const size = 160;
  const N = 44;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const P = {
    outD: hex("#260f1c"), outM: hex("#421922"), outL: hex("#632920"),
    d0: hex("#3b151a"), d1: hex("#571f1a"), d2: hex("#762c1c"),
    d3: hex("#993f1c"), d4: hex("#bc561f"), d5: hex("#dc7325"),
    d6: hex("#f29638"), d7: hex("#ffbe62"), d8: hex("#ffe09c"),
    d9: hex("#fff4cc"), white: hex("#fffef2"),
    cal0: hex("#3d2219"), cal1: hex("#69391e"), cal2: hex("#a15f27"), cal3: hex("#d99a48")
  };
  const ramp = [P.d0, P.d1, P.d2, P.d3, P.d4, P.d5, P.d6, P.d7, P.d8, P.d9];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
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

  // Oblong slightly tilted honeyed date fruit with deep longitudinal skin folds
  const cx = 80, cy = 83, tilt = 0.16;
  const ct = Math.cos(tilt), st = Math.sin(tilt);

  function heightField(u, v) {
    const rr = u * u + v * v * 0.96;
    if (rr > 1.06) return -1;
    let h = Math.sqrt(Math.max(0, 1 - rr * 0.92));

    // Domain-warped sweeping longitudinal wrinkles down the chewy skin
    const w = (smoothNoise(u * 3.0 + 1.1, v * 2.2 - 0.5) - 0.5) * 0.16;
    const f1 = Math.sin((u + w + 0.12 * v) * 14.5);
    const f2 = Math.sin((u - w * 0.8 + 0.45) * 8.2);
    h -= 0.105 * Math.pow(0.5 - 0.5 * f1, 1.45);
    h -= 0.08 * Math.pow(0.5 - 0.5 * f2, 1.6);
    // Subtle cross puckering near top and bottom rounded ends
    if (Math.abs(v) > 0.48) {
      h -= 0.03 * (Math.abs(v) - 0.48) * Math.sin(v * 20 + u * 6);
    }
    h += (smoothNoise(u * 9.0, v * 6.5) - 0.5) * 0.03;
    return h;
  }

  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  for (let y = 14; y < size - 14; y++) {
    for (let x = 22; x < size - 22; x++) {
      const dx = x - cx, dy = y - cy;
      const lx = dx * ct + dy * st;
      const ly = -dx * st + dy * ct;
      const u = lx / 44.0;
      const v = ly / 62.0;
      const ang = Math.atan2(v, u);
      const rMod = 1.0 + 0.035 * Math.sin(ang * 4 + 0.5) + 0.02 * Math.cos(ang * 6 - 0.8);
      const r = Math.hypot(u, v) / rMod;
      if (r > 1.0) continue;

      const idx = y * size + x;
      occ[idx] = 1;
      const eps = 0.035;
      const hC = heightField(u / rMod, v / rMod);
      const hx = (heightField((u + eps) / rMod, v / rMod) - heightField((u - eps) / rMod, v / rMod)) / (2 * eps);
      const hy = (heightField(u / rMod, (v + eps) / rMod) - heightField(u / rMod, (v - eps) / rMod)) / (2 * eps);
      const nLen = Math.hypot(-hx, -hy, 1.0) || 1;
      const nx = -hx / nLen, ny = -hy / nLen, nz = 1.0 / nLen;

      const diff = clamp(-nx * 0.48 - ny * 0.45 + nz * 0.74, 0, 1);
      const hL = Math.hypot(-0.32, -0.44, 0.84);
      const ndh = clamp((-nx * 0.32 - ny * 0.44 + nz * 0.84) / hL, 0, 1);
      const spec = Math.pow(ndh, 24);
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.08;
      let val = 0.08 + diff * 0.74 * clamp(0.42 + 0.65 * hC, 0.25, 1.0) + Math.pow(ndh, 7) * 0.16;
      if (r > 0.86) val -= 0.20 * ((r - 0.86) / 0.14);

      if (spec > 0.72 && u < 0.25 && v < 0.45) {
        baseBuf[idx] = spec > 0.88 ? P.white : P.d9;
      } else {
        baseBuf[idx] = ramp[clamp(Math.floor(val * 9 + dither), 0, 9)];
      }
    }
  }

  // Small scalloped golden-brown calyx cap at top-right shoulder
  for (let y = 14; y < 44; y++) {
    for (let x = 66; x < 114; x++) {
      const dx = x - 88, dy = y - 27;
      const a = Math.atan2(dy, dx);
      const rr = Math.hypot(dx / 17.5, dy / 10.5);
      if (rr > 0.92 + 0.16 * Math.cos(a * 5)) continue;
      const idx = y * size + x;
      occ[idx] = 1;
      const lit = clamp(0.65 - dx * 0.03 - dy * 0.05 + (bayer[y & 3][x & 3] / 16 - 0.5) * 0.16, 0, 1);
      baseBuf[idx] = lit > 0.72 ? P.cal3 : lit > 0.44 ? P.cal2 : lit > 0.20 ? P.cal1 : P.cal0;
    }
  }

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) sprite[i] = baseBuf[i];
      else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 110 || x > 106 ? P.outD : y < 52 ? P.outL : P.outM;
      }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  return function(frame = 0) {
    data.set(sprite);
    const t = ((frame % N) + N) % N;
    // Honey-like viscous sheen gliding softly down a longitudinal crease fold
    if (t < 29) {
      const u = t / 28;
      const py = 46 + u * 64;
      const px = 88 - u * 16 + Math.sin(u * 4.5) * 4;
      for (let k = -8; k <= 8; k++) {
        const y = py + k;
        const x = px + k * 0.22;
        if (Math.abs(k) < 3) {
          plot(x, y, P.white);
          plot(x + 1, y, P.d9);
          plot(x - 1, y, P.d8);
        } else if (Math.abs(k) < 6) {
          plot(x, y, P.d8);
          plot(x + 1, y, P.d7);
        } else {
          plot(x, y, P.d6);
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return datefruit_hi;
},
function(){
const ginkgonut_hi = (() => {
  // ぎんなん　12fps・44コマ
  const size = 160;
  const N = 44;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const P = {
    outD: hex("#281422"), outM: hex("#4d2a20"), outL: hex("#724930"),
    sh0: hex("#6e432a"), sh1: hex("#996640"), sh2: hex("#c49360"),
    sh3: hex("#dfb782"), sh4: hex("#efd3a2"), sh5: hex("#f9e8c5"),
    sh6: hex("#fff7e2"),
    n0: hex("#11402a"), n1: hex("#246f38"), n2: hex("#549f2e"),
    n3: hex("#91be2b"), n4: hex("#c4db3e"), n5: hex("#e4ef6a"),
    n6: hex("#f7faad"), white: hex("#fffef2")
  };
  const shellRamp = [P.sh0, P.sh1, P.sh2, P.sh3, P.sh4, P.sh5, P.sh6];
  const nutRamp = [P.n0, P.n1, P.n2, P.n3, P.n4, P.n5, P.n6];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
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

  const cx = 80, cy = 80;
  // Pre-render plump translucent yellow-green ginkgo kernel inside
  const nutBuf = new Uint32Array(size * size);
  const nutOcc = new Uint8Array(size * size);
  for (let y = 20; y < size - 20; y++) {
    for (let x = 30; x < size - 30; x++) {
      const u = (x - cx) / 38.0;
      const v = (y - (cy + 3)) / 50.0;
      const rr = u * u + v * v;
      if (rr > 1.0) continue;
      const idx = y * size + x;
      nutOcc[idx] = 1;
      const nz = Math.sqrt(Math.max(0, 1 - rr));
      const diff = clamp(-u * 0.48 - v * 0.50 + nz * 0.72, 0, 1);
      const spec = Math.pow(clamp(-u * 0.38 - v * 0.46 + nz * 0.80, 0, 1), 24);
      const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.09;
      if (spec > 0.74 && u < 0.05 && v < 0.1) {
        nutBuf[idx] = spec > 0.88 ? P.white : P.n6;
      } else {
        let val = 0.10 + diff * 0.82 + (smoothNoise(x * 0.25, y * 0.25) - 0.5) * 0.08;
        if (rr > 0.78) val -= 0.16 * ((rr - 0.78) / 0.22);
        nutBuf[idx] = nutRamp[clamp(Math.floor(val * 6 + d), 0, 6)];
      }
    }
  }
  const nutSprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (nutOcc[i]) nutSprite[i] = nutBuf[i];
      else if (nutOcc[i - 1] || nutOcc[i + 1] || nutOcc[i - size] || nutOcc[i + size]) {
        nutSprite[i] = y > 96 ? P.outD : P.n0;
      }
    }
  }

  // Pre-render left and right milk-ivory ridged shell halves with jagged crack edge
  function buildHalf(isRight) {
    const buf = new Uint32Array(size * size);
    const occ = new Uint8Array(size * size);
    for (let y = 14; y < size - 14; y++) {
      for (let x = 22; x < size - 22; x++) {
        const u = (x - cx) / 46.0;
        const v = (y - cy) / 60.0;
        const taper = v < 0 ? 1.0 - 0.28 * Math.pow(-v, 2.0) : 1.0 - 0.22 * Math.pow(v, 2.0);
        const rr = (u / taper) ** 2 + v * v;
        if (rr > 1.0) continue;

        // Organic slightly jagged vertical crack seam revealing bright green nut inside
        const crackX = -0.10 + Math.sin(v * 6.5) * 0.10 + Math.cos(v * 14.0) * 0.04;
        const gapHalf = v < 0.62 ? (0.14 + 0.10 * Math.pow(clamp(1 - (v + 1) * 0.5, 0, 1), 1.4)) : 0.02;
        if (!isRight && u > crackX - gapHalf * 0.45) continue;
        if (isRight && u < crackX + gapHalf * 0.75) continue;

        const idx = y * size + x;
        occ[idx] = 1;
        const nz = Math.sqrt(Math.max(0, 1 - rr));
        const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.08;
        const grain = (smoothNoise(x * 0.28, y * 0.28) - 0.5) * 0.10;
        const diff = clamp(-u * 0.50 - v * 0.48 + nz * 0.72, 0, 1);
        let val = 0.22 + diff * 0.70 + grain;
        // Subtle characteristic ginkgo shell edge ridge along sides
        if (Math.abs(u / taper) > 0.84) val += 0.10;
        // Warm inner thickness bevel along crack line
        const distCrack = Math.abs(u - (crackX + (isRight ? gapHalf * 0.75 : -gapHalf * 0.45)));
        if (distCrack < 0.075) val -= 0.34;
        else if (distCrack < 0.12) val += 0.10;
        if (rr > 0.86 && v > 0.2) val -= 0.22;
        buf[idx] = shellRamp[clamp(Math.floor(val * 6 + d), 0, 6)];
      }
    }
    const out = new Uint32Array(size * size);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (occ[i]) out[i] = buf[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          out[i] = y > 110 || x > 108 ? P.outD : y < 52 ? P.outL : P.outM;
        }
      }
    }
    return out;
  }

  const leftShell = buildHalf(false);
  const rightShell = buildHalf(true);

  function blitPivot(sprite, px, py, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    for (let y = 10; y < size - 10; y++) {
      const dy = y - py;
      for (let x = 10; x < size - 10; x++) {
        const dx = x - px;
        const sx = Math.round(c * dx + s * dy + px);
        const sy = Math.round(-s * dx + c * dy + py);
        if (sx >= 0 && sx < size && sy >= 0 && sy < size) {
          const col = sprite[sy * size + sx];
          if (col) data[y * size + x] = col;
        }
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.set(nutSprite);
    const t = ((frame % N) + N) % N;
    const split = pulse(t, 3, 16, 21, 38);
    // Hinged gently near bottom center
    blitPivot(leftShell, cx, 134, -0.14 * split);
    blitPivot(rightShell, cx, 134, 0.16 * split);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return ginkgonut_hi;
},
function(){
const misopaste_hi = (() => {
  // みそ　12fps・44コマ
  const size = 160;
  const N = 44;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const P = {
    outD: hex("#23111c"), outM: hex("#3e1c24"), outL: hex("#5f2b22"),
    w0: hex("#4d201c"), w1: hex("#72321e"), w2: hex("#994820"),
    w3: hex("#be6428"), w4: hex("#dc883a"), w5: hex("#f2b462"),
    hp0: hex("#34394f"), hp1: hex("#525c7c"), hp2: hex("#7988ae"), hp3: hex("#aab8d6"),
    m0: hex("#541e18"), m1: hex("#742c1a"), m2: hex("#953d1c"),
    m3: hex("#b7521f"), m4: hex("#d46d24"), m5: hex("#e98c35"),
    m6: hex("#f6b256"), m7: hex("#ffd582"), m8: hex("#ffefbe"),
    white: hex("#fffef2")
  };
  const woodRamp = [P.w0, P.w1, P.w2, P.w3, P.w4, P.w5];
  const hoopRamp = [P.hp0, P.hp1, P.hp2, P.hp3];
  const misoRamp = [P.m0, P.m1, P.m2, P.m3, P.m4, P.m5, P.m6, P.m7, P.m8];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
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

  const cx = 80, rimY = 76, rx = 58, ry = 23;
  const botY = 122;
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  // 1. Cedar wooden aging tub exterior with vertical staves & slate-steel hoop band
  for (let y = rimY; y <= botY + 18; y++) {
    const v = clamp((y - rimY) / (botY - rimY), 0, 1);
    const hw = rx * (1.0 - 0.14 * v);
    const botArc = botY + 17.5 * Math.sqrt(Math.max(0, 1 - Math.pow((0) / hw, 2)));
    for (let x = Math.round(cx - hw - 1); x <= Math.round(cx + hw + 1); x++) {
      const u = (x - cx) / hw;
      if (Math.abs(u) > 1.0) continue;
      const frontArc = rimY + ry * Math.sqrt(Math.max(0, 1 - u * u));
      const lowArc = botY + 16.5 * Math.sqrt(Math.max(0, 1 - u * u));
      if (y < frontArc - 2 || y > lowArc) continue;

      const idx = y * size + x;
      occ[idx] = 1;
      const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.11;
      const ang = Math.asin(clamp(u, -1, 1));
      const staveCoord = (ang + Math.PI / 2) / Math.PI * 10.0;
      const sf = staveCoord - Math.floor(staveCoord);
      const isSeam = sf < 0.08 || sf > 0.92;
      const grain = smoothNoise(x * 0.16, y * 0.42);
      const hoopArc = rimY + 26 + 19.5 * Math.sqrt(Math.max(0, 1 - u * u));

      if (Math.abs(y - hoopArc) <= 5.5) {
        // Woven iron-slate hoop band wrapping around tub
        const hy = (y - hoopArc) / 5.5;
        let hv = 0.54 - u * 0.34 - hy * 0.25 + (hy < -0.5 ? 0.18 : 0);
        baseBuf[idx] = hoopRamp[clamp(Math.floor(hv * 3 + d), 0, 3)];
      } else {
        // Warm cedar staves with slight value jump per stave
        const staveTint = (hash2(Math.floor(staveCoord), 7) - 0.5) * 0.14;
        let wv = 0.56 - u * 0.38 + staveTint + (grain - 0.5) * 0.16;
        if (isSeam) wv -= 0.28;
        if (y < frontArc + 4.5) wv -= 0.22; // rim overhang shadow
        if (y > hoopArc + 5.5 && y < hoopArc + 9.0) wv -= 0.20; // hoop shadow
        if (y > lowArc - 5) wv -= 0.22;
        baseBuf[idx] = woodRamp[clamp(Math.floor(wv * 5 + d), 0, 5)];
      }
    }
  }

  // 2. Wooden tub rim lip
  for (let y = rimY - ry - 4; y <= rimY + ry + 5; y++) {
    for (let x = cx - rx - 3; x <= cx + rx + 3; x++) {
      const u = (x - cx) / (rx + 1.5);
      const v = (y - rimY) / (ry + 1.5);
      const dd = u * u + v * v;
      if (dd > 1.0) continue;
      const idx = y * size + x;
      occ[idx] = 1;
      if (dd < 0.72) {
        // Fill tub interior completely with dark miso base so no empty hole ever shows
        baseBuf[idx] = P.m0;
        continue;
      }
      const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.10;
      let wv = 0.72 - u * 0.22 - v * 0.18 + (dd > 0.90 ? -0.18 : 0.08);
      if (v > 0.25) wv = 0.65 - u * 0.28 - (v - 0.25) * 0.28;
      baseBuf[idx] = woodRamp[clamp(Math.floor(wv * 5 + d), 0, 5)];
    }
  }

  // 3. Mounded coarse reddish-brown miso paste brimming to the inner wooden rim with spatula furrow!
  for (let y = 30; y <= rimY + ry; y++) {
    for (let x = cx - rx + 5; x <= cx + rx - 5; x++) {
      const u = (x - cx) / (rx - 6);
      const frontRim = rimY + (ry - 3.5) * Math.sqrt(Math.max(0, 1 - u * u * 0.98));
      if (y > frontRim) continue;
      const backArch = rimY - 36.0 * Math.sqrt(Math.max(0, 1 - Math.pow(u * 0.98, 2)));
      const edgeNoise = (smoothNoise(x * 0.20, y * 0.20) - 0.5) * 3.8;
      if (y < backArch + edgeNoise) continue;

      const v = (y - (rimY - 10)) / 36.0;
      const idx = y * size + x;
      occ[idx] = 1;
      const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.10;
      const coarse = smoothNoise(x * 0.34, y * 0.34) * 0.62 + smoothNoise(x * 0.78, y * 0.78) * 0.38;
      const beanBit = smoothNoise(x * 0.52 + 7.1, y * 0.52 - 3.4);

      // Curved diagonal spatula scoop groove pooled with dark glossy amber tamari
      const curveY = (rimY - 6) + Math.sin(u * 1.9 + 0.3) * 6.5 - u * 3.0;
      const furrowDist = Math.abs(y - curveY);
      const inFurrow = Math.abs(u) < 0.74 && furrowDist < 7.0;
      const fDepth = inFurrow ? Math.cos((furrowDist / 7.0) * Math.PI * 0.5) : 0;

      let mv = 0.50 - u * 0.22 - v * 0.24 + (coarse - 0.5) * 0.30 - fDepth * 0.28;
      // Soft rounded raised ridge lip along upper edge of spatula furrow
      if (Math.abs(u) < 0.72 && y < curveY - 5 && y > curveY - 10) mv += 0.14;
      // Pooled dark amber tamari sheen along bottom of furrow
      if (inFurrow && furrowDist < 2.2) mv += 0.16;
      // Distinct golden chunky crushed soybean pieces
      if (beanBit > 0.76 && !inFurrow) mv += 0.24;
      // Contact AO right where miso meets inner wooden rim
      if (y > frontRim - 3.5) mv -= 0.26;
      else if (Math.abs(u) > 0.88) mv -= 0.18;
      baseBuf[idx] = misoRamp[clamp(Math.floor(mv * 8 + d), 0, 8)];
    }
  }

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) sprite[i] = baseBuf[i];
      else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 110 || x > 118 ? P.outD : y < 56 ? P.outL : P.outM;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }
  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  return function(frame = 0) {
    data.set(sprite);
    const t = ((frame % N) + N) % N;
    const tinge = pulse(t, 1, 16, 19, 38);
    if (tinge > 0) {
      const u = -0.58 + 1.16 * tinge;
      const x0 = Math.round(cx + u * (rx - 6));
      const y0 = Math.round((rimY - 6) + Math.sin(u * 1.9 + 0.3) * 6.5 - u * 3.0);
      for (let dx = -8; dx <= 8; dx++) {
        for (let dy = -2; dy <= 2; dy++) {
          const dist = Math.hypot(dx / 8, dy / 2.2);
          if (dist > 1) continue;
          plot(x0 + dx, y0 + dy, dist < 0.35 ? P.white : dist < 0.68 ? P.m8 : P.m7);
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return misopaste_hi;
},
function(){
const pickledradish_hi = (() => {
  // たくあん　12fps・36コマ
  const size = 160;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const P = {
    outD: hex("#2e131e"), outM: hex("#572419"), outL: hex("#854414"),
    y0: hex("#944512"), y1: hex("#bc630c"), y2: hex("#da8408"),
    y3: hex("#efa60e"), y4: hex("#fcc41d"), y5: hex("#ffdb3b"),
    y6: hex("#ffec6d"), y7: hex("#fff6a2"), y8: hex("#fffce0"),
    white: hex("#ffffff")
  };
  const ramp = [P.y0, P.y1, P.y2, P.y3, P.y4, P.y5, P.y6, P.y7, P.y8];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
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

  const cx = 80, topY = 48, rx = 64, ry = 58;
  const thickY = 18; // perspective top cut face thickness
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  for (let y = 38; y < 130; y++) {
    for (let x = 14; x < 146; x++) {
      const u = (x - cx) / rx;
      if (Math.abs(u) > 1.0) continue;
      const topFront = topY + thickY * (0.28 + 0.16 * (1 - u * u));
      const botArc = topY + thickY * 0.25 + ry * Math.sqrt(Math.max(0, 1 - u * u));
      const rimNoise = (smoothNoise(x * 0.24, y * 0.24) - 0.5) * 2.0;

      if (y >= topY && y <= botArc + (y > botArc - 10 ? rimNoise * 0.4 : 0)) {
        const idx = y * size + x;
        occ[idx] = 1;
        const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.08;
        const ang = Math.atan2(y - topY, x - cx);
        const rad = Math.hypot(u, (y - topY) / ry);
        const fiber = Math.sin(ang * 22.0 + smoothNoise(x * 0.15, y * 0.15) * 1.8) * 0.06;

        if (y < topFront) {
          // Flat wet horizontal cut top surface showing subtle translucent radial fiber
          const t = (y - topY) / Math.max(1, topFront - topY);
          let val = 0.72 + (1 - Math.abs(u + 0.3)) * 0.16 + fiber * 0.8 + (t > 0.8 ? 0.12 : 0);
          if (u > -0.78 && u < -0.18 && t > 0.2 && t < 0.75) val += 0.14;
          baseBuf[idx] = val > 0.96 ? P.white : ramp[clamp(Math.floor(val * 8 + d), 0, 8)];
        } else {
          // Main vertical bright yellow half-moon slice face + curved pickled bottom rim
          const fy = (y - topFront) / Math.max(1, botArc - topFront);
          const wrinkle = Math.sin(ang * 17.0) * 0.08 * clamp((rad - 0.65) / 0.35, 0, 1);
          let val = 0.64 + (1 - fy) * 0.18 - u * 0.10 + fiber + wrinkle;
          // Crisp bright upper translucent sheen patch
          if (fy < 0.36 && u > -0.68 && u < -0.05) val += 0.14;
          if (rad > 0.82) val -= 0.34 * ((rad - 0.82) / 0.18);
          if (rad > 0.92 && y > botArc - 8) val -= 0.18;
          // Natural concentric pale radish ring
          if (Math.abs(rad - 0.48) < 0.05 && fy < 0.72) val += 0.08;
          if (Math.abs(rad - 0.84) < 0.028) val -= 0.12;
          baseBuf[idx] = ramp[clamp(Math.floor(val * 8 + d), 0, 8)];
        }
      }
    }
  }

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) sprite[i] = baseBuf[i];
      else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 96 ? P.outD : y < 56 ? P.outL : P.outM;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const spring = pulse(t, 4, 13, 15, 21) - 0.55 * pulse(t, 21, 24, 25, 32);

    for (let x = 10; x < size - 10; x++) {
      const u = (x - cx) / rx;
      const dy = Math.round((1 - u * u * 1.4) * 3.8 * spring);
      for (let y = 34; y < 132; y++) {
        const col = sprite[y * size + x];
        if (!col) continue;
        const ty = y + dy;
        if (ty >= 2 && ty < size - 2) data[ty * size + x] = col;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pickledradish_hi;
}
]);
