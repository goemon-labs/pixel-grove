window.pixelBatch("1971-hi",[
function(){
const zucchini_hi = (() => {
  // ズッキーニ　12fps・50コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const P = {
    outD: hex("#1a1426"), outM: hex("#222d2d"), outL: hex("#2d4a31"),
    s0: hex("#0b2826"), s1: hex("#113733"), s2: hex("#104d38"),
    s3: hex("#12603c"), s4: hex("#1d7a42"), s5: hex("#299146"),
    s6: hex("#4ba847"), s7: hex("#80c848"), s8: hex("#b4e362"),
    s9: hex("#d9f482"),
    t0: hex("#1f3a1d"), t1: hex("#335c24"), t2: hex("#4d812b"),
    t3: hex("#72a634"), t4: hex("#9ec844"), t5: hex("#c5e25c"),
    t6: hex("#dff385"),
    scar0: hex("#3d2d20"), scar1: hex("#6e5332"), scar2: hex("#9c7c48"),
    sheen: hex("#bcf685"), white: hex("#fffef6")
  };
  const bodyRamp = [P.s0, P.s1, P.s2, P.s3, P.s4, P.s5, P.s6, P.s7, P.s8, P.s9];
  const stalkRamp = [P.t0, P.t1, P.t2, P.t3, P.t4, P.t5, P.t6];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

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

  // Body axis: bottom-left plump blossom end -> upper-right tapering collar
  const cx = 78, cy = 86;
  const ux = 0.72, uy = -0.694;
  const vx = 0.694, vy = 0.72;
  const sMin = -63, sMax = 45;

  function bodyRadius(s) {
    if (s < sMin || s > sMax) return -1;
    const u = (s - sMin) / (sMax - sMin); // 0=blossom end, 1=collar
    // Gentle classic zucchini club taper: plump near u=0.18..0.38, slims toward u=1
    let r = 27.5 - 12.2 * Math.pow(u, 1.12);
    // Slight subtle waist/curve swell
    r += 1.8 * Math.sin(u * Math.PI * 1.15);
    // Smooth elliptical rounding at bottom-left tip (NO cut face)
    if (u < 0.24) {
      const k = u / 0.24;
      r *= Math.sqrt(Math.max(0, 1 - Math.pow(1 - k, 2.05)));
    }
    // Slight pinched rounding at collar neck right beneath the thick stalk
    if (u > 0.90) {
      const k = (u - 0.90) / 0.10;
      r *= Math.sqrt(Math.max(0.25, 1 - 0.42 * k * k));
    }
    return r;
  }

  // Subtle natural bend along axis
  function bendOffset(s) {
    const u = (s - sMin) / (sMax - sMin);
    return 4.5 * Math.sin(u * Math.PI) - 2.0;
  }

  // Build zucchini body base sprite (without stalk so they animate independently)
  const bodyCol = new Uint32Array(size * size);
  const bodyOcc = new Uint8Array(size * size);
  const bodyUV = new Float32Array(size * size * 2); // store (u, vNorm) for dynamic sheen band

  for (let y = 10; y < size - 10; y++) {
    for (let x = 10; x < size - 10; x++) {
      const dx = x - cx, dy = y - cy;
      const s = dx * ux + dy * uy;
      if (s < sMin || s > sMax) continue;
      const r = bodyRadius(s);
      if (r <= 0.5) continue;
      const perp = dx * vx + dy * vy - bendOffset(s);
      if (Math.abs(perp) > r) continue;

      const idx = y * size + x;
      bodyOcc[idx] = 1;
      const u = (s - sMin) / (sMax - sMin);
      const vn = perp / r; // -1 upper-left, +1 lower-right
      const z = Math.sqrt(Math.max(0, 1 - vn * vn));
      bodyUV[idx * 2] = u;
      bodyUV[idx * 2 + 1] = vn;

      // 3D normal in screen space
      const slope = -0.14 * (1 - u);
      let nx = vx * vn - ux * slope;
      let ny = vy * vn - uy * slope;
      let nz = z;
      const nl = Math.hypot(nx, ny, nz) || 1;
      nx /= nl; ny /= nl; nz /= nl;

      // Upper-left light source
      const diff = clamp(nx * -0.48 + ny * -0.56 + nz * 0.68, 0, 1);
      // Specular waxy band
      const hx = -0.34, hy = -0.40, hz = 0.85;
      const hlen = Math.hypot(hx, hy, hz);
      const spec = Math.pow(clamp((nx * hx + ny * hy + nz * hz) / hlen, 0, 1), 11);

      // Longitudinal ribs & subtle dark/light green stripes
      const theta = Math.asin(clamp(vn, -1, 1));
      const rib = Math.sin(theta * 5.6 + Math.sin(u * 4.2) * 0.12);
      const fineStripe = Math.sin(theta * 13.5 + smoothNoise(u * 6, theta * 2) * 0.4);
      const speckle = smoothNoise(x * 0.34, y * 0.34);
      const tinyDot = hash2(x * 3 + 7, y * 3 + 11);
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.085;

      // Richer emerald-pine tone matching fresh zucchini skin (clearly distinct from cucumber)
      let val = 0.09 + diff * 0.56 + spec * 0.26 + rib * 0.068 + fineStripe * 0.055 + dither;
      // Subtle yellow-green waxy speckles characteristic of fresh zucchini
      if (speckle > 0.68 && tinyDot > 0.52 && vn < 0.44) val += 0.085;
      if (speckle < 0.28 && vn > -0.15) val -= 0.075;
      // Slightly deeper pine-green collar near stalk base
      if (u > 0.82) val -= 0.14 * ((u - 0.82) / 0.18);
      // Ambient bounce light along lower-right rim
      if (vn > 0.68 && u < 0.85) val += 0.06 * ((vn - 0.68) / 0.32);

      // Subtle organic dark-olive blossom-end scar dimple at bottom-left tip (NO cut face)
      if (u < 0.058 && Math.abs(vn) < 0.34) {
        const dScar = Math.hypot((u - 0.022) / 0.032, vn / 0.24);
        if (dScar < 1.0) {
          bodyCol[idx] = dScar < 0.48 ? P.s0 : P.scar0;
          continue;
        }
      }

      bodyCol[idx] = bodyRamp[clamp(Math.floor(val * (bodyRamp.length - 1)), 0, bodyRamp.length - 1)];
    }
  }

  // Build selective-outlined body sprite
  const bodySprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (bodyOcc[i]) { bodySprite[i] = bodyCol[i]; continue; }
      if (bodyOcc[i - 1] || bodyOcc[i + 1] || bodyOcc[i - size] || bodyOcc[i + size]) {
        const diag = x + y;
        bodySprite[i] = diag > 192 || y > 120 ? P.outD : diag < 142 ? P.outL : P.outM;
      }
    }
  }
  for (let y = 2; y < size - 2; y++) {
    for (let x = 2; x < size - 2; x++) {
      const i = y * size + x;
      if (!bodySprite[i] && y > 110 && bodyOcc[i - size] && !bodyOcc[i + size]) bodySprite[i] = P.outD;
    }
  }

  // Build thick ribbed yellow-green stalk (hetta) sprite
  const stalkCol = new Uint32Array(size * size);
  const stalkOcc = new Uint8Array(size * size);
  const sx0 = 110, sy0 = 53; // attachment collar base

  for (let y = 12; y < 74; y++) {
    for (let x = 96; x < 152; x++) {
      const dx = x - sx0, dy = y - sy0;
      // Gently arching up-right stalk curve
      let bestT = -1, bestDist = 999, bestSigned = 0, bestHalfW = 1;
      for (let k = 0; k <= 32; k++) {
        const t = k / 32; // 0=base collar, 1=stalk tip
        const px = t * 26 - t * t * 1.2;
        const py = -t * 28 - Math.sin(t * Math.PI) * 2.8;
        // Stubby thick ribbed calyx flaring firmly around zucchini neck
        const halfW = t < 0.32
          ? 15.2 - (t / 0.32) * 5.6
          : 9.6 - ((t - 0.32) / 0.68) * 3.0 + 0.7 * Math.sin(t * Math.PI * 1.4);
        const tx = 26 - 2.4 * t;
        const ty = -28 - Math.cos(t * Math.PI) * Math.PI * 2.8;
        const tl = Math.hypot(tx, ty);
        const nx = -ty / tl, ny = tx / tl;
        const distAlong = Math.abs((dx - px) * (tx / tl) + (dy - py) * (ty / tl));
        if (distAlong > 1.9) continue;
        const signed = (dx - px) * nx + (dy - py) * ny;
        const ad = Math.abs(signed);
        if (ad <= halfW && ad < bestDist) {
          bestDist = ad;
          bestT = t;
          bestSigned = signed;
          bestHalfW = halfW;
        }
      }
      if (bestT < 0) continue;

      const idx = y * size + x;
      stalkOcc[idx] = 1;
      const rn = bestSigned / bestHalfW; // -1 upper-left, +1 lower-right
      const z = Math.sqrt(Math.max(0, 1 - rn * rn));
      // 5 distinct woody longitudinal calyx ribs
      const ridge = Math.cos(rn * Math.PI * 2.6);
      const rough = (hash2(x * 2, y * 2) - 0.5) * 0.08;
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.08;
      let val = 0.28 + z * 0.34 - rn * 0.24 + ridge * 0.16 + rough + dither;
      // Bright fresh yellow-green ridge crest and natural rounded woody tip
      if (bestT > 0.88) {
        val += 0.16 * (1 - rn * 0.5);
        if (bestT > 0.95 && rn > 0.2) val -= 0.22;
      }
      // Collar calyx leaf flare darker under-rim
      if (bestT < 0.16) val -= 0.16 * (1 - bestT / 0.16);
      // Deep rib grooves
      if (ridge < -0.58) val -= 0.18;
      stalkCol[idx] = stalkRamp[clamp(Math.floor(val * (stalkRamp.length - 1)), 0, stalkRamp.length - 1)];
    }
  }

  const stalkSprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (stalkOcc[i]) { stalkSprite[i] = stalkCol[i]; continue; }
      if (stalkOcc[i - 1] || stalkOcc[i + 1] || stalkOcc[i - size] || stalkOcc[i + size]) {
        stalkSprite[i] = x > 125 || y > 54 ? P.outD : P.outL;
      }
    }
  }

  function blitTilt(src, cxP, cyP, angle, dx, dy, isBody, sheenShift) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const minY = isBody ? 18 : 8, maxY = isBody ? 156 : 78;
    const minX = isBody ? 10 : 88, maxX = isBody ? 148 : 158;
    for (let y = minY; y < maxY; y++) {
      const ty = y + dy;
      if (ty < 0 || ty >= size) continue;
      const ry = y - cyP;
      const dstRow = ty * size;
      for (let x = minX; x < maxX; x++) {
        const rx = x - cxP;
        const sx = Math.round(cxP + c * rx + s * ry);
        const sy = Math.round(cyP - s * rx + c * ry);
        if (sx < 0 || sx >= size || sy < 0 || sy >= size) continue;
        const si = sy * size + sx;
        let col = src[si];
        if (!col) continue;
        if (isBody && bodyOcc[si]) {
          // Animated glossy waxy sheen band sliding softly across the curved fruit
          const u = bodyUV[si * 2];
          const vn = bodyUV[si * 2 + 1];
          const targetV = -0.38 + sheenShift * 0.34;
          const dv = Math.abs(vn - targetV);
          if (u > 0.14 && u < 0.78) {
            const taper = Math.sin(((u - 0.14) / 0.64) * Math.PI);
            if (dv < 0.068 * taper && u > 0.22 && u < 0.44 && Math.abs(vn - targetV + 0.015) < 0.042) {
              col = P.white;
            } else if (dv < 0.135 * taper) {
              col = dv < 0.072 * taper ? P.sheen : P.s8;
            }
          }
        }
        const tx = x + dx;
        if (tx >= 0 && tx < size) data[dstRow + tx] = col;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 50;
    const turn = pulse(t, 3, 17, 23, 43);
    blitTilt(bodySprite, 82, 82, -0.075 * turn, 0, 0, true, turn);
    blitTilt(stalkSprite, 111, 51, 0.21 * turn, -Math.round(turn * 2), -Math.round(turn * 2), false, 0);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return zucchini_hi;
},
function(){
const radish_hi = (() => {
  // ラディッシュ　12fps・46コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const P = {
    outD: hex("#241226"), outM: hex("#3b1a2f"), outL: hex("#2b4630"),
    r0: hex("#57092a"), r1: hex("#7e0d38"), r2: hex("#a8123c"),
    r3: hex("#c9143e"), r4: hex("#e82048"), r5: hex("#f53257"),
    r6: hex("#ff5e78"), r7: hex("#ff8a9b"), r8: hex("#ffb6c0"),
    w0: hex("#8d9ebd"), w1: hex("#b9cae0"), w2: hex("#dfeefa"),
    w3: hex("#f2f9fe"), w4: hex("#fffef6"),
    g0: hex("#0e3229"), g1: hex("#124b37"), g2: hex("#167341"),
    g3: hex("#289444"), g4: hex("#43b746"), g5: hex("#76d44e"),
    g6: hex("#b1ed58"), g7: hex("#dcfa7d"), g8: hex("#f5ffba")
  };
  const redRamp = [P.r0, P.r1, P.r2, P.r3, P.r4, P.r5, P.r6, P.r7, P.r8];
  const whiteRamp = [P.w0, P.w1, P.w2, P.w3, P.w4];
  const greenRamp = [P.g0, P.g1, P.g2, P.g3, P.g4, P.g5, P.g6, P.g7, P.g8];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // 1. Leafy crown (drawn behind root crown with notched pinnate lobes)
  const leafCol = new Uint32Array(size * size);
  const leafOcc = new Uint8Array(size * size);

  function addLeafBlade(ox, oy, angle, length, maxW, flipWave, shadeBias) {
    const ca = Math.cos(angle), sa = Math.sin(angle);
    const nx = -sa, ny = ca;
    for (let u = 0; u <= length; u += 0.5) {
      const t = u / length;
      // Lobed notched radish-leaf silhouette
      const baseEnv = Math.sin(Math.pow(t, 0.72) * Math.PI);
      const lobe = 0.74 + 0.28 * Math.sin(t * Math.PI * 5.2 + flipWave);
      const tipCut = t > 0.86 ? (1 - (t - 0.86) / 0.14) * 0.45 + 0.55 : 1;
      const hw = Math.max(1.8, maxW * baseEnv * (t < 0.28 ? 0.58 + t * 1.55 : lobe) * tipCut);
      const curve = Math.sin(t * Math.PI) * flipWave * 4.5;
      const mx = ox + ca * u + nx * curve;
      const my = oy + sa * u + ny * curve;
      for (let v = -hw; v <= hw; v += 0.5) {
        const px = Math.round(mx + nx * v);
        const py = Math.round(my + ny * v);
        if (px < 10 || px >= size - 10 || py < 12 || py >= 96) continue;
        const idx = py * size + px;
        const rn = v / hw;
        const cup = Math.abs(rn);
        const vein = Math.sin((t * 14 - Math.abs(rn) * 2.4) * Math.PI);
        const dither = (bayer[py & 3][px & 3] / 16 - 0.5) * 0.08;
        // Upper-left lighting onto blade
        const dirLit = (-nx * rn * 0.16) + (-sa * 0.12 - ca * 0.06);
        let val = shadeBias + 0.30 * (1 - cup * 0.6) + 0.24 * t + dirLit + dither;
        if (cup < 0.12) {
          // Bright crisp central midrib
          val = 0.74 + 0.16 * (1 - t * 0.4);
        } else if (vein > 0.82 && cup < 0.82 && t > 0.22 && t < 0.90) {
          val += 0.14;
        } else if (vein < -0.78 && cup > 0.18 && cup < 0.86) {
          val -= 0.10;
        }
        // Darkened crease near root crown
        if (t < 0.18) val -= 0.18 * (1 - t / 0.18);
        leafOcc[idx] = 1;
        leafCol[idx] = greenRamp[clamp(Math.floor(val * (greenRamp.length - 1)), 0, greenRamp.length - 1)];
      }
    }
  }

  // Back small accent stems + 3 main lush notched radish leaves firmly rooted into crown
  addLeafBlade(74, 73, -2.50, 55, 16.5, 1.0, 0.24);
  addLeafBlade(88, 73, -0.60, 56, 16.5, -1.0, 0.19);
  addLeafBlade(82, 74, -1.52, 54, 17.5, 0.45, 0.36);
  // Crisp overlapping foreground side leaf sprigs
  addLeafBlade(71, 76, -2.12, 49, 14.5, 0.7, 0.40);
  addLeafBlade(93, 76, -0.98, 48, 14.5, -0.7, 0.30);

  const leafSprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (leafOcc[i]) { leafSprite[i] = leafCol[i]; continue; }
      if (leafOcc[i - 1] || leafOcc[i + 1] || leafOcc[i - size] || leafOcc[i + size]) {
        leafSprite[i] = y > 64 ? P.g0 : P.outL;
      }
    }
  }

  // 2. Round glossy crimson-red root + white blush + tapering delicate white taproot tail
  const rootCol = new Uint32Array(size * size);
  const rootOcc = new Uint8Array(size * size);
  const rcx = 82, rcy = 99;
  const rxR = 40, ryR = 34;

  for (let y = 62; y < 140; y++) {
    for (let x = 38; x < 126; x++) {
      const ux = (x - rcx) / rxR;
      const uy = (y - rcy) / ryR;
      // Slight gentle heart/radish taper toward the bottom
      const taper = uy > 0 ? 1 - 0.14 * uy * uy : 1 - 0.04 * uy * uy;
      const d = Math.hypot(ux / taper, uy);
      if (d > 1.0) continue;
      const idx = y * size + x;
      rootOcc[idx] = 1;

      const nx = ux * 0.92;
      const ny = uy * 0.98;
      const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, nx * nx + ny * ny)));
      const diff = clamp(nx * -0.45 + ny * -0.52 + nz * 0.72, 0, 1);
      const hx = -0.32, hy = -0.42, hz = 0.85;
      const hl = Math.hypot(hx, hy, hz);
      const spec = Math.pow(clamp((nx * hx + ny * hy + nz * hz) / hl, 0, 1), 16);
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.09;

      // Subtle organic horizontal soil rings across red skin
      const ring = Math.sin(uy * 16 + Math.sin(ux * 3.5) * 0.6) > 0.90 && uy > -0.15 && uy < 0.65 && Math.abs(ux) < 0.65;

      // Silky-smooth organic red->pink->cream-white blush fade matching radish_16bit
      const blushWave = 0.08 * Math.sin(ux * 3.6 + 0.4) - 0.14 * (1 - ux * ux);
      const whiteMix = clamp((uy - 0.44 - blushWave + d * 0.10) / 0.48 + dither * 2.6, 0, 1);
      if (whiteMix > 0.68) {
        let wv = 0.42 + diff * 0.58 + dither * 0.5;
        if (ux > 0.32) wv -= 0.14;
        rootCol[idx] = whiteRamp[clamp(Math.floor(wv * (whiteRamp.length - 1)), 0, whiteRamp.length - 1)];
      } else {
        let rv = 0.08 + diff * 0.68 + dither;
        if (ring) rv -= 0.10;
        // Soft bounce reflection at lower-right edge
        if (nx > 0.42 && ny > 0.12 && ny < 0.62) rv += 0.12;
        // Wide dithered pastel pink blush halo smoothly fading into pearl white
        if (whiteMix > 0.22) {
          const halo = (whiteMix - 0.22) / 0.46;
          if (halo + dither * 1.8 > 0.72) {
            rootCol[idx] = halo > 0.84 ? P.w2 : P.r8;
            continue;
          }
          rv += halo * 0.42;
        }
        // Crisp glossy window highlight upper-left
        const g1 = Math.hypot((ux + 0.36) / 0.20, (uy + 0.36) / 0.17);
        const g2 = Math.hypot((ux + 0.18) / 0.07, (uy + 0.50) / 0.06);
        if (g1 < 0.68 || g2 < 0.85 || spec > 0.84) {
          rootCol[idx] = P.w4;
        } else if (g1 < 1.15) {
          rootCol[idx] = P.r8;
        } else {
          // Subtle tiny sheen dot near right shoulder
          const g3 = Math.hypot((ux - 0.32) / 0.10, (uy + 0.28) / 0.14);
          if (g3 < 0.72) rv += 0.18;
          // Deep recessed shadow directly beneath leaves
          if (uy < -0.78 && Math.abs(ux) < 0.48) rv -= 0.30 * ((-0.78 - uy) / 0.22);
          rootCol[idx] = redRamp[clamp(Math.floor(rv * (redRamp.length - 1)), 0, redRamp.length - 1)];
        }
      }
      if (hash2(x * 5, y * 5) > 0.985 && whiteMix < 0.3 && uy > -0.2) rootCol[idx] = P.r7;
    }
  }

  // Slender tapering wavy white taproot tail seamlessly flaring out of bulb bottom
  for (let s = 0; s <= 24; s += 0.2) {
    const t = s / 24;
    const cxTail = 82 + Math.sin(t * Math.PI * 1.15) * 3.0 - t * 2.2;
    const cyTail = 125 + s;
    const hw = Math.max(0.55, 8.8 * Math.pow(1 - t, 1.95) + 0.8 * (1 - t));
    for (let dx = -hw; dx <= hw; dx += 0.35) {
      const px = Math.round(cxTail + dx);
      const py = Math.round(cyTail);
      if (px < 0 || px >= size || py < 0 || py >= size - 4) continue;
      const rn = dx / hw;
      const idx = py * size + px;
      rootOcc[idx] = 1;
      const wv = 0.76 - rn * 0.30 - t * 0.24;
      rootCol[idx] = whiteRamp[clamp(Math.floor(wv * (whiteRamp.length - 1)), 0, whiteRamp.length - 1)];
    }
  }
  // Tiny delicate lateral whisker root hairs
  const whiskers = [
    [83, 134, 91, 138],
    [80, 140, 72, 143]
  ];
  for (const [x0, y0, x1, y1] of whiskers) {
    for (let k = 0; k <= 12; k++) {
      const t = k / 12;
      const px = Math.round(x0 + (x1 - x0) * t);
      const py = Math.round(y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * 1.2);
      const idx = py * size + px;
      rootOcc[idx] = 1;
      rootCol[idx] = t > 0.6 ? P.w1 : P.w3;
    }
  }

  const rootSprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (rootOcc[i]) { rootSprite[i] = rootCol[i]; continue; }
      if (rootOcc[i - 1] || rootOcc[i + 1] || rootOcc[i - size] || rootOcc[i + size]) {
        rootSprite[i] = y > 122 || x > 112 ? P.outD : P.outM;
      }
    }
  }
  for (let y = 2; y < size - 2; y++) {
    for (let x = 2; x < size - 2; x++) {
      const i = y * size + x;
      if (!rootSprite[i] && y > 118 && y < 134 && rootOcc[i - size] && !rootOcc[i + size]) rootSprite[i] = P.outD;
    }
  }

  // Tiny crisp collar base shadow where leaves sprout out of red crown
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 46;
    const lean = Math.sin(t * Math.PI / 23);
    const hop = Math.round(pulse(t, 9, 14, 15, 22) * 4);

    // Draw swaying notched leaves first (behind root crown)
    for (let y = 10; y < 86; y++) {
      const shiftX = Math.round(Math.max(0, 74 - y) * lean * 0.16);
      const ty = y - hop;
      if (ty < 0 || ty >= size) continue;
      const srcRow = y * size;
      const dstRow = ty * size;
      for (let x = 10; x < size - 10; x++) {
        const col = leafSprite[srcRow + x];
        if (!col) continue;
        const tx = x + shiftX;
        if (tx >= 0 && tx < size) data[dstRow + tx] = col;
      }
    }

    // Draw plump glossy red root + white tail firmly in foreground
    for (let i = 0; i < size * size; i++) {
      const col = rootSprite[i];
      if (col) data[i] = col;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return radish_hi;
},
function(){
const bokchoy_hi = (() => {
  // チンゲンサイ　12fps・46コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const P = {
    outD: hex("#182026"), outM: hex("#1d3a2c"), outL: hex("#2d5834"),
    g0: hex("#092622"), g1: hex("#0e332d"), g2: hex("#114a32"),
    g3: hex("#126136"), g4: hex("#1e7c3a"), g5: hex("#32993e"),
    g6: hex("#54b846"), g7: hex("#85cf50"), g8: hex("#b7e378"),
    p0: hex("#266a38"), p1: hex("#459944"), p2: hex("#72c450"),
    p3: hex("#9fdb62"), p4: hex("#c7eb88"), p5: hex("#e3f7b8"),
    p6: hex("#f4fde0"), p7: hex("#fffef6"),
    c0: hex("#7e411d"), c1: hex("#a85926"), c2: hex("#cb7130"), c3: hex("#e59d52")
  };
  const leafRamp = [P.g0, P.g1, P.g2, P.g3, P.g4, P.g5, P.g6, P.g7, P.g8];
  const petRamp = [P.p0, P.p1, P.p2, P.p3, P.p4, P.p5, P.p6, P.p7];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smoothstep(a, b, x) {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function makeOutlined(colBuf, occBuf, bottomY) {
    const out = new Uint32Array(size * size);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (occBuf[i]) { out[i] = colBuf[i]; continue; }
        if (occBuf[i - 1] || occBuf[i + 1] || occBuf[i - size] || occBuf[i + size]) {
          out[i] = y > bottomY ? P.outD : y < 52 ? P.outL : P.outM;
        }
      }
    }
    return out;
  }

  function makeLeafSprite(ox, oy, angle, length, maxW, curveAmp, shadeBias) {
    const col = new Uint32Array(size * size);
    const occ = new Uint8Array(size * size);
    const ca = Math.cos(angle), sa = Math.sin(angle);
    const nx = -sa, ny = ca;
    for (let u = 0; u <= length; u += 0.45) {
      const t = u / length;
      // Classic rounded paddle/spoon bok choy blade profile
      const env = t < 0.28
        ? 0.24 + 0.76 * smoothstep(0.0, 0.28, t)
        : Math.sin(Math.pow((t - 0.14) / 0.86, 0.84) * Math.PI * 0.94);
      const ruffle = 1 + 0.04 * Math.sin(t * Math.PI * 5.0);
      const hw = Math.max(2.0, maxW * env * ruffle);
      const bend = Math.sin(t * Math.PI) * curveAmp;
      const mx = ox + ca * u + nx * bend;
      const my = oy + sa * u + ny * bend;
      for (let v = -hw; v <= hw; v += 0.45) {
        const px = Math.round(mx + nx * v);
        const py = Math.round(my + ny * v);
        if (px < 10 || px >= size - 10 || py < 12 || py >= size - 16) continue;
        const rn = v / hw;
        const ar = Math.abs(rn);
        const dither = (bayer[py & 3][px & 3] / 16 - 0.5) * 0.075;
        // Delicate pinnate veins fanning softly outward (rich deep jade blades!)
        const veinCoord = (t * 6.5 - Math.pow(ar, 1.3) * 1.9);
        const veinWave = Math.sin(veinCoord * Math.PI * 2);
        const litDir = -nx * rn * 0.22 - sa * 0.14 - ca * 0.08;
        let val = shadeBias * 0.72 + 0.22 * (1 - ar * ar * 0.65) + 0.18 * Math.sin(t * Math.PI * 0.85) + litDir + dither;
        if (ar < 0.085 * (1 - t * 0.52)) {
          // Slender pale-green bok choy central rib extending up blade
          const ribT = 0.62 - t * 0.30 - ar * 0.5;
          occ[py * size + px] = 1;
          col[py * size + px] = petRamp[clamp(Math.floor(ribT * (petRamp.length - 1)), 0, petRamp.length - 1)];
          continue;
        }
        if (veinWave > 0.88 && ar < 0.84 && t > 0.22 && t < 0.88) val += 0.11;
        else if (veinWave < -0.82 && ar < 0.84 && t > 0.18) val -= 0.10;
        if (ar > 0.80) val -= 0.14;
        if (t < 0.28) val -= 0.22 * (1 - t / 0.28);
        occ[py * size + px] = 1;
        col[py * size + px] = leafRamp[clamp(Math.floor(val * (leafRamp.length - 1)), 0, leafRamp.length - 1)];
      }
    }
    return makeOutlined(col, occ, 90);
  }

  const midLeaf = makeLeafSprite(82, 86, -1.56, 68, 30, 1.5, 0.34);
  const leftLeaf = makeLeafSprite(69, 91, -2.04, 62, 26, 4.0, 0.38);
  const rightLeaf = makeLeafSprite(95, 91, -1.08, 61, 26, -4.0, 0.25);

  // Build bulbous overlapping pale-green/ivory petioles gathered at the base
  const stemCol = new Uint32Array(size * size);
  const stemOcc = new Uint8Array(size * size);

  function addBulbStem(x0, y0, x1, y1, bulgX, maxW, topW, shadeBias, isCenter) {
    for (let k = 0; k <= 120; k++) {
      const t = k / 120; // 0 = base root butt, 1 = top where leaf joins
      const px = x0 + (x1 - x0) * t + Math.sin(t * Math.PI) * bulgX;
      const py = y0 + (y1 - y0) * t;
      // Bulbous spoon swell around t=0.35..0.58 then narrow neck toward leaf
      const bulb = Math.sin(Math.pow(t, 0.72) * Math.PI);
      const hw = maxW * (0.48 + 0.56 * bulb) * (1 - t * 0.45) + topW * t;
      for (let dx = -hw; dx <= hw; dx += 0.45) {
        const ix = Math.round(px + dx);
        const iy = Math.round(py);
        if (ix < 14 || ix >= size - 14 || iy < 44 || iy >= 148) continue;
        const rn = dx / hw;
        const z = Math.sqrt(Math.max(0, 1 - rn * rn));
        const dither = (bayer[iy & 3][ix & 3] / 16 - 0.5) * 0.06;
        // Glossy fibrous ridges vertically along stalk
        const fiber = Math.sin(rn * 9.5) * 0.045;
        let val = shadeBias + 0.44 * z - rn * 0.22 + fiber + dither;
        // Pale bright ivory belly on lower-middle bulb
        if (t > 0.14 && t < 0.70 && z > 0.58 && rn < 0.26) val += 0.16;
        // Cool light-green transition upward into leaf base
        if (t > 0.72) val -= 0.24 * ((t - 0.72) / 0.28);
        // Gentle soft crevice shading between overlapping plump stalks (no harsh black stripes)
        if (Math.abs(rn) > 0.86) val -= isCenter ? 0.22 : 0.18;
        // Warm tan cut root base right at bottom tip
        const idx = iy * size + ix;
        stemOcc[idx] = 1;
        if (t < 0.085 && isCenter) {
          const ct = 0.72 - rn * 0.4 - (0.085 - t) * 3.8;
          stemCol[idx] = ct > 0.52 ? P.c3 : ct > 0.30 ? P.c2 : ct > 0.12 ? P.c1 : P.c0;
        } else if (t < 0.105) {
          stemCol[idx] = rn > 0.2 ? P.p1 : P.p2;
        } else {
          stemCol[idx] = petRamp[clamp(Math.floor(val * (petRamp.length - 1)), 0, petRamp.length - 1)];
        }
      }
    }
  }

  // Back side shoots, left bulb, right bulb, front plump wrapping center stalks
  addBulbStem(77, 141, 61, 80, -14, 14.5, 5.2, 0.32, false);
  addBulbStem(87, 141, 104, 82, 14, 14.5, 5.0, 0.22, false);
  addBulbStem(74, 142, 48, 86, -18, 12.5, 3.8, 0.44, false);
  addBulbStem(90, 142, 117, 88, 17, 12.0, 3.8, 0.30, false);
  // Central spoon petiole wrapping cleanly in front
  addBulbStem(82, 144, 82, 66, -3, 19.5, 4.6, 0.46, true);
  // Subtle highlight crescent gleam on left side of front bulb
  for (let y = 98; y < 126; y++) {
    for (let x = 68; x < 76; x++) {
      const d = Math.hypot((x - 71.5) / 3.0, (y - 112) / 11);
      if (d < 0.85 && stemOcc[y * size + x]) stemCol[y * size + x] = P.p7;
    }
  }

  const stemSprite = makeOutlined(stemCol, stemOcc, 118);

  function blitTilt(src, cxP, cyP, angle) {
    const c = Math.cos(angle), s = Math.sin(angle);
    for (let y = 10; y < 116; y++) {
      const ry = y - cyP;
      const dstRow = y * size;
      for (let x = 12; x < size - 12; x++) {
        const rx = x - cxP;
        const sx = Math.round(cxP + c * rx + s * ry);
        const sy = Math.round(cyP - s * rx + c * ry);
        if (sx < 0 || sx >= size || sy < 0 || sy >= size) continue;
        const col = src[sy * size + sx];
        if (col) data[dstRow + x] = col;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 46;
    const fan = pulse(t, 4, 16, 21, 41);
    blitTilt(midLeaf, 82, 92, 0.095 * Math.sin(t * Math.PI / 23));
    blitTilt(leftLeaf, 70, 96, -0.17 * fan);
    blitTilt(rightLeaf, 94, 94, 0.145 * fan);
    for (let i = 0; i < size * size; i++) {
      const col = stemSprite[i];
      if (col) data[i] = col;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return bokchoy_hi;
},
function(){
const parsley_hi = (() => {
  // パセリ　12fps・50コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const P = {
    outD: hex("#15201e"), outM: hex("#183327"), outL: hex("#28522d"),
    g0: hex("#0b2c22"), g1: hex("#0f3d2d"), g2: hex("#115734"),
    g3: hex("#137339"), g4: hex("#2a9434"), g5: hex("#49b52e"),
    g6: hex("#76cc31"), g7: hex("#9dda33"), g8: hex("#c6eb52"),
    g9: hex("#e4f682"),
    cut0: hex("#a5ba3f"), cut1: hex("#dcec62")
  };
  const ramp = [P.g0, P.g1, P.g2, P.g3, P.g4, P.g5, P.g6, P.g7, P.g8, P.g9];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function outlineBuf(col, occ, cutY) {
    const out = new Uint32Array(size * size);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (occ[i]) { out[i] = col[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          out[i] = y > cutY ? P.outD : y < 50 ? P.outL : P.outM;
        }
      }
    }
    return out;
  }

  // 1. Slender branching pale-green main stem and 3 petioles
  const stemCol = new Uint32Array(size * size);
  const stemOcc = new Uint8Array(size * size);

  function drawStem(pts, w0, w1, showCut) {
    const segs = 70;
    for (let k = 0; k <= segs; k++) {
      const s = k / segs;
      const t = s * (pts.length - 1);
      const i = Math.min(pts.length - 2, Math.floor(t));
      const f = t - i;
      const x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f;
      const y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f;
      const tx = pts[i + 1][0] - pts[i][0];
      const ty = pts[i + 1][1] - pts[i][1];
      const tl = Math.hypot(tx, ty) || 1;
      const nx = -ty / tl, ny = tx / tl;
      const hw = w0 + (w1 - w0) * s;
      for (let d = -hw; d <= hw; d += 0.45) {
        const px = Math.round(x + nx * d);
        const py = Math.round(y + ny * d);
        if (px < 10 || px >= size - 10 || py < 10 || py >= size - 10) continue;
        const idx = py * size + px;
        stemOcc[idx] = 1;
        const rn = d / hw;
        const round = Math.sqrt(Math.max(0, 1 - rn * rn));
        let val = 0.42 + 0.34 * round - rn * 0.16;
        if (showCut && k < 5) {
          stemCol[idx] = round > 0.55 ? P.cut1 : P.cut0;
        } else {
          stemCol[idx] = ramp[clamp(Math.floor(val * (ramp.length - 1)), 0, ramp.length - 1)];
        }
      }
    }
  }
  drawStem([[65, 145], [75, 125], [82, 102]], 3.2, 2.7, true);
  drawStem([[82, 102], [63, 89], [46, 74]], 2.5, 1.7, false);
  drawStem([[82, 102], [83, 76], [84, 52]], 2.4, 1.6, false);
  drawStem([[82, 102], [101, 88], [119, 71]], 2.5, 1.7, false);
  const stemSprite = outlineBuf(stemCol, stemOcc, 118);

  // 2. Lush ruffled curly-parsley cluster generator
  function makeCurlyCluster(cx, cy, rx, ry, seed, count) {
    const col = new Uint32Array(size * size);
    const occ = new Uint8Array(size * size);

    // Deterministic ruffled curl lobes sorted back-to-front so folds overlap authentically
    const lobes = [];
    for (let i = 0; i < count; i++) {
      const a = hash2(i * 11 + seed, seed * 7) * Math.PI * 2;
      const dist = Math.sqrt(hash2(seed * 3, i * 17 + 5)) * 0.88;
      const lx = cx + Math.cos(a) * rx * dist;
      const ly = cy + Math.sin(a) * ry * dist;
      const lr = 7.0 + hash2(i * 23, seed * 13) * 6.5;
      // Depth bias: lower-right deeper inside, upper-left bright outer curl
      const depth = (ly - cy) / ry * 0.55 + (lx - cx) / rx * 0.25 + (hash2(i, seed) - 0.5) * 0.6;
      lobes.push({ lx, ly, lr, a: hash2(seed, i * 29) * Math.PI * 2, depth });
    }
    lobes.sort((p, q) => q.depth - p.depth);

    // Lighter core so airy curly parsley fronds show delicate leaf gaps rather than dense broccoli domes
    for (let y = Math.floor(cy - ry * 0.44); y <= Math.ceil(cy + ry * 0.44); y++) {
      for (let x = Math.floor(cx - rx * 0.44); x <= Math.ceil(cx + rx * 0.44); x++) {
        if (Math.hypot((x - cx) / (rx * 0.44), (y - cy) / (ry * 0.44)) <= 1.0) {
          const i = y * size + x;
          occ[i] = 1;
          col[i] = P.g0;
        }
      }
    }

    for (const lb of lobes) {
      const minX = Math.max(8, Math.floor(lb.lx - lb.lr - 3));
      const maxX = Math.min(size - 9, Math.ceil(lb.lx + lb.lr + 3));
      const minY = Math.max(8, Math.floor(lb.ly - lb.lr - 3));
      const maxY = Math.min(size - 9, Math.ceil(lb.ly + lb.lr + 3));
      for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
          const dx = x - lb.lx, dy = y - lb.ly;
          const r = Math.hypot(dx, dy);
          const ang = Math.atan2(dy, dx);
          // Deeply ruffled serrated curly-parsley leaflet lobes!
          const ruffle = 0.62 + 0.30 * Math.cos(ang * 5 + lb.a) + 0.18 * Math.sin(ang * 10 - lb.a * 1.4);
          const maxR = lb.lr * ruffle;
          if (r > maxR) continue;
          const rn = r / maxR;
          const i = y * size + x;
          // Recessed dark seam right outside/under overlapping ruffle
          if (rn > 0.87 && occ[i] && lb.depth < 0.2) {
            col[i] = P.g0;
            continue;
          }
          occ[i] = 1;
          const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.08;
          // Upper-left curled rim catches vivid yellow-green sunlight while inner folds stay dark emerald
          const lobeLit = clamp(0.18 + (1 - rn * 0.45) * 0.26 - (dy / lb.lr) * 0.22 - (dx / lb.lr) * 0.16, 0, 1);
          const globalLit = clamp(0.55 - (y - cy) / (ry * 2.1) - (x - cx) / (rx * 2.6), 0, 1);
          let val = lobeLit * 0.55 + globalLit * 0.45 + dither;
          // Highlight ruffled scalloped tips
          if (rn > 0.62 && rn < 0.90 && dy < 0.35 * lb.lr && Math.cos(ang * 5 + lb.a) > 0.25) val += 0.22;
          // Deep curled fold trough in the middle of the floret
          if (rn < 0.28) val -= 0.22;
          col[i] = ramp[clamp(Math.floor(val * (ramp.length - 1)), 0, ramp.length - 1)];
        }
      }
    }
    return outlineBuf(col, occ, 96);
  }

  const leftSprite = makeCurlyCluster(45, 72, 27, 25, 19, 24);
  const rightSprite = makeCurlyCluster(119, 69, 27, 26, 43, 25);
  const crownSprite = makeCurlyCluster(84, 44, 29, 25, 71, 26);

  function blitTilt(src, cxP, cyP, angle, dy) {
    const c = Math.cos(angle), s = Math.sin(angle);
    for (let y = 10; y < 118; y++) {
      const ty = y + dy;
      if (ty < 0 || ty >= size) continue;
      const ry = y - cyP;
      const dstRow = ty * size;
      for (let x = 10; x < size - 10; x++) {
        const rx = x - cxP;
        const sx = Math.round(cxP + c * rx + s * ry);
        const sy = Math.round(cyP - s * rx + c * ry);
        if (sx < 0 || sx >= size || sy < 0 || sy >= size) continue;
        const col = src[sy * size + sx];
        if (col) data[dstRow + x] = col;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 50;
    const unfoldL = pulse(t, 3, 16, 20, 39);
    const unfoldR = pulse(t, 7, 20, 24, 45);
    const liftC = Math.round(5 * pulse(t, 10, 20, 23, 41));

    for (let i = 0; i < size * size; i++) {
      const col = stemSprite[i];
      if (col) data[i] = col;
    }
    blitTilt(leftSprite, 68, 92, -0.15 * unfoldL, 0);
    blitTilt(rightSprite, 97, 90, 0.16 * unfoldR, 0);
    blitTilt(crownSprite, 84, 70, 0, -liftC);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return parsley_hi;
},
function(){
const adzukibean_hi = (() => {
  // 小豆　12fps・42コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const P = {
    outD: hex("#260c20"), outM: hex("#3b132b"), outL: hex("#571c31"),
    b0: hex("#301129"), b1: hex("#4c192f"), b2: hex("#661e33"),
    b3: hex("#782536"), b4: hex("#9e3444"), b5: hex("#c45456"),
    b6: hex("#e8826f"), b7: hex("#f7ad90"), b8: hex("#ffcb97"),
    w: hex("#fffefa"),
    h0: hex("#3a1226"), h1: hex("#7c3f3d"), h2: hex("#c78b72"),
    h3: hex("#edb581"), h4: hex("#ffe2b4"), h5: hex("#fff4d6"),
    h6: hex("#fffefa")
  };
  const beanRamp = [P.b0, P.b1, P.b2, P.b3, P.b4, P.b5, P.b6, P.b7, P.b8];
  const hilumRamp = [P.h1, P.h2, P.h3, P.h4, P.h5, P.h6];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Pre-bake base plump azuki bean sprite ONCE in init so frames run super fast (<0.5ms)!
  const rx = 61, ry = 49;
  const cx0 = 82, cy0 = 82;
  const baseCol = new Uint32Array(size * size);
  const baseOcc = new Uint8Array(size * size);

  for (let y = 26; y <= 138; y++) {
    const v0 = (y - cy0) / ry;
    const row = y * size;
    for (let x = 16; x <= 148; x++) {
      const u0 = (x - cx0) / rx;
      // Slightly plump kidney-rounded square-oval azuki silhouette matching adzukibean_16bit
      const kidney = 0.055 * (1 - u0 * u0);
      const d2 = u0 * u0 * (1 + 0.06 * v0 * v0) + Math.pow(v0 - kidney * (v0 < 0 ? 1 : 0.4), 2) * (1 + 0.14 * u0 * u0);
      if (d2 > 1.0) continue;

      const idx = row + x;
      baseOcc[idx] = 1;
      const pz = Math.sqrt(Math.max(0, 1 - d2));
      const nl = Math.hypot(u0, v0, pz) || 1;
      const nx = u0 / nl, ny = v0 / nl, nz = pz / nl;

      const diff = clamp(nx * -0.45 + ny * -0.52 + nz * 0.72, 0, 1);
      const hx = -0.34, hy = -0.44, hz = 0.83;
      const hl = Math.hypot(hx, hy, hz);
      const spec = Math.pow(clamp((nx * hx + ny * hy + nz * hz) / hl, 0, 1), 18);
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.095;
      const grain = (hash2(x * 2, y * 2) - 0.5) * 0.055;
      // Subtle warm subsurface maroon bounce along bottom-right belly
      const rim = clamp((ny * 0.65 + nx * 0.30) * (1 - nz * 0.72), 0, 1);

      let val = 0.12 + diff * 0.60 + rim * 0.24 + grain + dither;
      const g1 = Math.hypot((u0 + 0.42) / 0.17, (v0 + 0.38) / 0.12);
      const g2 = Math.hypot((u0 + 0.18) / 0.065, (v0 + 0.47) / 0.05);
      if (g1 < 0.70 || g2 < 0.80 || spec > 0.88) {
        baseCol[idx] = P.w;
      } else if (g1 < 1.12) {
        baseCol[idx] = P.b8;
      } else {
        baseCol[idx] = beanRamp[clamp(Math.floor(val * (beanRamp.length - 1)), 0, beanRamp.length - 1)];
      }
    }
  }

  const beanSprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (baseOcc[i]) { beanSprite[i] = baseCol[i]; continue; }
      if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - size] || baseOcc[i + size]) {
        beanSprite[i] = y > 96 || x > 122 ? P.outD : y < 54 ? P.outL : P.outM;
      }
    }
  }
  for (let y = 96; y < size - 2; y++) {
    for (let x = 16; x < 148; x++) {
      const i = y * size + x;
      if (!beanSprite[i] && baseOcc[i - size] && !baseOcc[i + size]) beanSprite[i] = P.outD;
    }
  }

  // Pre-bake slim slightly-curved cream hilum ("へそ") sprite with deep maroon collar lip
  const hw = 58, hh = 22;
  const hilumBuf = new Uint32Array(hw * hh);
  for (let j = 0; j < hh; j++) {
    for (let i = 0; i < hw; i++) {
      const u = (i - hw / 2) / (hw * 0.44); // -1..1 across length
      // Gentle natural bean-hilum smile arch
      const arch = Math.pow(u, 2) * 0.22;
      const v = (j - hh / 2) / (hh * 0.38) + arch - 0.08;
      const cap = Math.hypot(Math.max(0, Math.abs(u) - 0.62) / 0.36, v / 0.88);
      if (cap > 1.38) continue;
      if (cap > 1.02) {
        hilumBuf[j * hw + i] = cap > 1.24 ? P.b1 : P.h0;
        continue;
      }
      const dither = (bayer[j & 3][i & 3] / 16 - 0.5) * 0.08;
      const groove = Math.abs(v) / 0.88;
      let hv = 0.72 + 0.28 * (1 - cap * cap) - (groove < 0.20 ? 0.32 : 0) - u * 0.08 - v * 0.16 + dither;
      if (Math.abs(u) > 0.72) hv -= 0.16;
      hilumBuf[j * hw + i] = hilumRamp[clamp(Math.floor(hv * (hilumRamp.length - 1)), 0, hilumRamp.length - 1)];
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 42;
    const roll = pulse(t, 3, 15, 18, 35) - 0.13 * pulse(t, 35, 38, 39, 42);
    const dxShift = Math.round(5 * roll);
    const tiltAng = -0.09 - 0.13 * roll;
    const c = Math.cos(tiltAng), s = Math.sin(tiltAng);

    // 1. Fast blit of pre-baked glossy azuki body (bbox only)
    for (let y = 22; y <= 144; y++) {
      const ry0 = y - cy0;
      const dstRow = y * size;
      for (let x = 14; x <= 152; x++) {
        const rx0 = x - cx0 - dxShift;
        const sx = Math.round(cx0 + c * rx0 + s * ry0);
        const sy = Math.round(cy0 - s * rx0 + c * ry0);
        if (sx < 0 || sx >= size || sy < 0 || sy >= size) continue;
        const col = beanSprite[sy * size + sx];
        if (col) data[dstRow + x] = col;
      }
    }

    // 2. Roll the slender cream hilum upward along the bean surface with subtle foreshortening!
    const hAngle = -0.10 - 0.11 * roll;
    const ch = Math.cos(hAngle), sh = Math.sin(hAngle);
    const hcx = cx0 + dxShift - Math.round(roll * 2);
    const hcy = cy0 - Math.round(roll * 16);
    const syScale = 1 - Math.abs(roll) * 0.24;
    for (let j = -14; j <= 14; j++) {
      for (let i = -32; i <= 32; i++) {
        const si = Math.round(hw / 2 + ch * i + sh * j);
        const sj = Math.round(hh / 2 + (-sh * i + ch * j) / syScale);
        if (si < 0 || si >= hw || sj < 0 || sj >= hh) continue;
        const col = hilumBuf[sj * hw + si];
        if (!col) continue;
        const tx = hcx + i, ty = hcy + j;
        if (tx >= 0 && tx < size && ty >= 0 && ty < size && data[ty * size + tx]) {
          data[ty * size + tx] = col;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return adzukibean_hi;
},
function(){
const breadroll_hi = (() => {
  // バターロール　12fps・46コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const P = {
    outD: hex("#321528"), outM: hex("#592219"), outL: hex("#82361c"),
    c0: hex("#6e2918"), c1: hex("#8e3920"), c2: hex("#b2501e"),
    c3: hex("#d9711a"), c4: hex("#ec8424"), c5: hex("#f59330"),
    c6: hex("#ffbb37"), c7: hex("#ffd55e"), c8: hex("#ffe579"),
    p0: hex("#e5ab62"), p1: hex("#ffcf78"), p2: hex("#ffe4a0"),
    p3: hex("#fff2c8"),
    gloss: hex("#fffefa")
  };
  const ramp = [P.c0, P.c1, P.c2, P.c3, P.c4, P.c5, P.c6, P.c7, P.c8, P.p2];
  const paleRamp = [P.c2, P.p0, P.p1, P.p2, P.p3];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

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

  // Helper: cohesive horizontal Japanese butter-roll ovoid with overlapping curved coil seams!
  function buildRollLayer(mode) {
    const col = new Uint32Array(size * size);
    const occ = new Uint8Array(size * size);
    const cx = 82, cy = 83;
    const rx = 64, ry = 41;

    for (let y = 32; y <= 134; y++) {
      for (let x = 14; x <= 150; x++) {
        const u = (x - cx) / rx; // -1 left end .. +1 right end
        const v = (y - cy) / ry; // -1 top crest .. +1 bottom belly

        // Cohesive slightly tapered egg-like butter roll silhouette (flatter underside, plump domed top)
        const yMod = v > 0 ? v * 1.18 : v * 0.96;
        // Subtle gentle arched bulge in the middle where the dough strip wraps over
        const crown = mode === "center" ? 0.08 * (1 - u * u) : 0;
        const bodyD = Math.hypot(u, yMod + crown);
        if (bodyD > 1.0) continue;

        // Partition into outer left/right rolled bands (base) vs plump center wrapped band (fold)
        // Curved overlap seam sweeping diagonally across the coiled dough!
        const seamL = -0.34 - 0.14 * Math.sin(v * 1.6) - 0.10 * v * v;
        const seamR = 0.34 - 0.12 * Math.sin(v * 1.6) + 0.10 * v * v;

        if (mode === "center") {
          // Center overlapping coiled strip wrapping across top-middle of roll!
          const distSide = Math.max(seamL - u, u - seamR);
          if (distSide > 0) continue;
          // Slightly rounded tuck at the lower edge so center band hugs softly over base
          const tuckEdge = v > 0.68 && Math.abs(u) > 0.22;
          if (tuckEdge && bodyD > 0.92) continue;
        } else {
          // Base keeps outer coiled ends + peeking lower underbelly!
          if (u > seamL + 0.04 && u < seamR - 0.04 && v < 0.56) continue;
        }

        const idx = y * size + x;
        occ[idx] = 1;

        const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, bodyD * bodyD)));
        const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.085;
        const pore = smoothNoise(x * 0.24, y * 0.24);

        // Local rounded bump profile of EACH rolled dough ribbon (makes seams look 3D!)
        let bandCenter, bandHalf;
        if (mode === "center") {
          bandCenter = 0.0; bandHalf = 0.38;
        } else if (u < 0) {
          bandCenter = -0.68; bandHalf = 0.36;
        } else {
          bandCenter = 0.68; bandHalf = 0.36;
        }
        const localU = clamp((u - bandCenter) / bandHalf, -1, 1);
        const coilArch = Math.sqrt(Math.max(0.08, 1 - localU * localU * 0.85));

        const diff = clamp(u * -0.26 + v * -0.46 + nz * 0.66 + coilArch * 0.24, 0, 1);

        // Soft curved inner tuck grooves on outer left/right rolled bands
        let innerCrease = 0;
        if (mode === "base") {
          const lCurve = Math.abs(u + 0.68 + 0.16 * Math.sin(v * 1.4) + v * 0.10);
          const rCurve = Math.abs(u - 0.66 + 0.16 * Math.sin(v * 1.4) + v * 0.10);
          if (lCurve < 0.042 && v < 0.38) innerCrease = clamp(1 - lCurve / 0.042, 0, 1);
          if (rCurve < 0.042 && v < 0.34) innerCrease = clamp(1 - rCurve / 0.042, 0, 1);
        }

        // Smooth oven-baked golden-to-pale-cream belly gradient (NO sharp horizontal line!)
        const paleBlend = clamp((v - 0.26 + dither * 1.4 - coilArch * 0.08) / 0.58, 0, 1);
        const seamNear = Math.min(Math.abs(u - seamL), Math.abs(u - seamR));

        if (paleBlend > 0.42 && v > 0.25) {
          let dv = 0.24 + diff * 0.72 + (pore - 0.5) * 0.14 + dither - innerCrease * 0.25;
          if (v > 0.72) dv -= 0.28 * ((v - 0.72) / 0.28);
          if (seamNear < 0.08 && mode === "center") dv -= 0.20;
          col[idx] = paleRamp[clamp(Math.floor(dv * (paleRamp.length - 1)), 0, paleRamp.length - 1)];
        } else {
          let val = 0.08 + diff * 0.72 + (pore - 0.5) * 0.12 + dither - innerCrease * 0.28;
          if (paleBlend > 0.18) val += (paleBlend - 0.18) * 0.42;
          // Deep warm caramelized amber shadow hugging coil overlap grooves
          if (seamNear < 0.075 && v < 0.60) val -= 0.30 * (1 - seamNear / 0.075);
          if (v > 0.66) val -= 0.24 * ((v - 0.66) / 0.34);

          // Glossy egg-wash brush shine crests along upper-left curve of each rolled band
          const gCenter = mode === "center" && Math.hypot((u + 0.07) / 0.20, (v + 0.42) / 0.14);
          const gLeft = mode === "base" && Math.hypot((u + 0.64) / 0.16, (v + 0.32) / 0.13);
          const gRight = mode === "base" && Math.hypot((u - 0.54) / 0.13, (v + 0.34) / 0.11);
          if ((mode === "center" && gCenter < 0.55) || (mode === "base" && gLeft < 0.48)) {
            col[idx] = P.gloss;
          } else if ((mode === "center" && gCenter < 0.96) || (mode === "base" && (gLeft < 0.92 || gRight < 0.85))) {
            val += 0.18;
            col[idx] = ramp[clamp(Math.floor(val * (ramp.length - 1)), 0, ramp.length - 1)];
          } else {
            col[idx] = ramp[clamp(Math.floor(val * (ramp.length - 1)), 0, ramp.length - 1)];
          }
        }
      }
    }

    const out = new Uint32Array(size * size);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (occ[i]) { out[i] = col[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          if (mode === "center") {
            out[i] = y > 98 ? P.c2 : y < 52 ? P.outL : P.c0;
          } else {
            out[i] = y > 106 || x > 130 ? P.outD : y < 56 ? P.outL : P.outM;
          }
        }
      }
    }
    return out;
  }

  const baseSprite = buildRollLayer("base");
  const foldSprite = buildRollLayer("center");

  function blitStretch(src, cx, cy, sx, sy) {
    const invX = 1 / sx, invY = 1 / sy;
    const minY = Math.max(0, Math.floor(cy + (30 - cy) * sy) - 2);
    const maxY = Math.min(size - 1, Math.ceil(cy + (136 - cy) * sy) + 2);
    const minX = Math.max(0, Math.floor(cx + (10 - cx) * sx) - 2);
    const maxX = Math.min(size - 1, Math.ceil(cx + (154 - cx) * sx) + 2);
    for (let y = minY; y <= maxY; y++) {
      const syi = Math.round(cy + (y - cy) * invY);
      if (syi < 0 || syi >= size) continue;
      const srcRow = syi * size;
      const dstRow = y * size;
      for (let x = minX; x <= maxX; x++) {
        const sxi = Math.round(cx + (x - cx) * invX);
        if (sxi < 0 || sxi >= size) continue;
        const col = src[srcRow + sxi];
        if (col) data[dstRow + x] = col;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 46;
    const rise = pulse(t, 1, 14, 18, 43);
    blitStretch(baseSprite, 82, 120, 1 + 0.03 * rise, 1 + 0.045 * rise);
    blitStretch(foldSprite, 82, 120, 1 + 0.055 * rise, 1 + 0.095 * rise);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return breadroll_hi;
},
function(){
const rusk_hi = (() => {
  // ラスク　12fps・44コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const P = {
    outD: hex("#321528"), outM: hex("#592219"), outL: hex("#7e331b"),
    c0: hex("#6e2918"), c1: hex("#9e4320"), c2: hex("#c45c1e"),
    c3: hex("#e58222"),
    b0: hex("#be641b"), b1: hex("#e08222"), b2: hex("#f59c34"),
    b3: hex("#ffbc3d"), b4: hex("#ffd06f"), b5: hex("#ffe4a8"),
    b6: hex("#fff2c8"),
    sugarY: hex("#ffe579"), sugarW: hex("#fffefa")
  };
  const crustRamp = [P.c0, P.c1, P.c2, P.c3];
  const crumbRamp = [P.b0, P.b1, P.b2, P.b3, P.b4, P.b5, P.b6];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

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

  // Diagonal up-right oval baguette rusk slice with thick toasted lower-right crust slab
  const cx = 77, cy = 76;
  const rx = 58, ry = 37;
  const ang = -0.45;
  const ca = Math.cos(-ang), sa = Math.sin(-ang);
  const thickX = 11, thickY = 15;

  function sliceDist(x, y, ox, oy) {
    const dx = x - ox, dy = y - oy;
    const u = (ca * dx - sa * dy) / rx;
    const v = (sa * dx + ca * dy) / ry;
    return Math.hypot(u, v);
  }

  // Deterministic airy baguette bread pores (varied small-medium soft golden alveoli)
  const pores = [];
  for (let i = 0; i < 42; i++) {
    const pu = (hash2(i * 13, 17) - 0.5) * 1.58;
    const pv = (hash2(29, i * 19) - 0.5) * 1.52;
    if (Math.hypot(pu, pv) > 0.78) continue;
    const pr = 1.6 + Math.pow(hash2(i * 31, 41), 1.4) * 3.8;
    const px = cx + ca * (pu * rx) + sa * (pv * ry);
    const py = cy - sa * (pu * rx) + ca * (pv * ry);
    pores.push({ px, py, prx: pr * (0.9 + hash2(i, 7) * 0.45), pry: pr * (0.62 + hash2(i, 11) * 0.42) });
  }

  // Static resting sugar crystal flecks on surface
  const grains = [];
  for (let i = 0; i < 56; i++) {
    const gu = (hash2(i * 23 + 3, 73) - 0.5) * 1.62;
    const gv = (hash2(89, i * 29 + 5) - 0.5) * 1.56;
    if (Math.hypot(gu, gv) > 0.78) continue;
    const gx = Math.round(cx + ca * (gu * rx) + sa * (gv * ry));
    const gy = Math.round(cy - sa * (gu * rx) + ca * (gv * ry));
    grains.push([gx, gy]);
  }

  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  // 1. Thick toasted brown side wall (extruded down-right behind top face)
  for (let step = 16; step >= 1; step--) {
    const frac = step / 16;
    const ox = cx + thickX * frac;
    const oy = cy + thickY * frac;
    for (let y = 16; y < size - 14; y++) {
      for (let x = 14; x < size - 12; x++) {
        const d = sliceDist(x, y, ox, oy);
        if (d > 1.0) continue;
        const idx = y * size + x;
        occ[idx] = 1;
        const rough = (smoothNoise(x * 0.32, y * 0.32) - 0.5) * 0.25;
        const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.14;
        const val = clamp(0.76 - frac * 0.42 + rough + dither - (y > 96 ? 0.16 : 0), 0, 1);
        baseBuf[idx] = crustRamp[clamp(Math.floor(val * (crustRamp.length - 1)), 0, crustRamp.length - 1)];
      }
    }
  }

  // 2. Crisp golden toasted top face with thick crust bevel & airy bread holes
  for (let y = 16; y < size - 18; y++) {
    for (let x = 14; x < size - 14; x++) {
      const dx = x - cx, dy = y - cy;
      const u = (ca * dx - sa * dy) / rx;
      const v = (sa * dx + ca * dy) / ry;
      const wobble = (smoothNoise(u * 5.2, v * 5.2) - 0.5) * 0.045;
      const d = Math.hypot(u, v) + wobble;
      if (d > 1.0) continue;
      const idx = y * size + x;
      occ[idx] = 1;
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.08;
      const grain = (smoothNoise(x * 0.42, y * 0.42) - 0.5) * 0.14;

      if (d > 0.87) {
        // Thick toasted baguette ear crust rim
        const rt = (d - 0.87) / 0.13;
        const cv = clamp(0.76 - rt * 0.56 - u * 0.18 - v * 0.24 + grain + dither, 0, 1);
        baseBuf[idx] = crustRamp[clamp(Math.floor(cv * (crustRamp.length - 1)), 0, crustRamp.length - 1)];
        continue;
      }

      // Golden buttery crumb gradient (bright sunlit upper-left, deeper amber toward bottom-right)
      let val = 0.72 - u * 0.14 - v * 0.18 + grain + dither;
      if (d > 0.76) val -= 0.20 * ((d - 0.76) / 0.11); // slight crust toast halo

      // Recessed oval alveoli air holes with soft warm golden-amber hollows
      for (const p of pores) {
        const pdx = (x - p.px) / p.prx;
        const pdy = (y - p.py) / p.pry;
        const pd = pdx * pdx + pdy * pdy;
        if (pd < 1.0) {
          val = pdx + pdy < 0.20 ? 0.28 : 0.46;
          break;
        } else if (pd < 1.44 && pdx + pdy > 0.35) {
          val += 0.18;
        }
      }
      baseBuf[idx] = crumbRamp[clamp(Math.floor(val * (crumbRamp.length - 1)), 0, crumbRamp.length - 1)];
    }
  }

  // Static tiny twinkling sugar crystal dots
  for (let i = 0; i < grains.length; i++) {
    const [gx, gy] = grains[i];
    const idx = gy * size + gx;
    if (occ[idx]) baseBuf[idx] = i % 3 === 0 ? P.sugarW : P.sugarY;
  }

  // Selective outline around rusk slice
  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 96 || x > 118 ? P.outD : y < 56 ? P.outL : P.outM;
      }
    }
  }
  for (let y = 2; y < size - 2; y++) {
    for (let x = 2; x < size - 2; x++) {
      const i = y * size + x;
      if (!sprite[i] && y > 94 && occ[i - size] && !occ[i + size]) sprite[i] = P.outD;
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = col;
  }
  function shine(x, y, r) {
    for (let i = -r; i <= r; i++) {
      plot(x + i, y, Math.abs(i) <= Math.ceil(r * 0.55) ? P.sugarW : P.sugarY);
      plot(x, y + i, Math.abs(i) <= Math.ceil(r * 0.55) ? P.sugarW : P.sugarY);
    }
    if (r >= 4) {
      plot(x - 1, y - 1, P.sugarY); plot(x + 1, y - 1, P.sugarY);
      plot(x - 1, y + 1, P.sugarY); plot(x + 1, y + 1, P.sugarY);
      plot(x - 2, y - 2, P.sugarW); plot(x + 2, y + 2, P.sugarW);
    }
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Sequential sparkles gliding from lower-left across sugar face to upper-right
  const sparkles = [
    [40, 96, 0],
    [54, 78, 6],
    [68, 86, 12],
    [82, 64, 18],
    [94, 76, 23],
    [108, 56, 30],
    [118, 44, 34]
  ];

  return function(frame = 0) {
    data.set(sprite);
    const t = frame % 44;
    for (const [sx, sy, start] of sparkles) {
      const r = Math.round(6.8 * pulse(t, start, start + 4, start + 5, start + 10));
      if (r >= 1) shine(sx, sy, r);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return rusk_hi;
},
function(){
const friedtofu_hi = (() => {
  // 油揚げ　12fps・46コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const P = {
    outD: hex("#321528"), outM: hex("#592219"), outL: hex("#82361c"),
    t0: hex("#6e2918"), t1: hex("#8e3920"), t2: hex("#b2501e"),
    t3: hex("#db6d13"), t4: hex("#e98623"), t5: hex("#ffa02c"),
    t6: hex("#ffb332"), t7: hex("#ffce70"), t8: hex("#ffe98d"),
    t9: hex("#fff3a6")
  };
  const ramp = [P.t0, P.t1, P.t2, P.t3, P.t4, P.t5, P.t6, P.t7, P.t8, P.t9];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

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

  // Diagonal thin puffed rectangular aburaage matching friedtofu_16bit
  // Bottom-left to upper-right long axis (u), upper-left to bottom-right width axis (v)
  const cx = 82, cy = 79;
  const axX = 43, axY = -27;
  const bxX = 24, bxY = 23;
  const det = axX * bxY - bxX * axY;

  function toUV(dx, dy) {
    const u = (dx * bxY - bxX * dy) / det;
    const v = (axX * dy - dx * axY) / det;
    return [u, v];
  }

  function roundedRectSDF(u, v) {
    const qx = Math.max(Math.abs(u) - 0.86, 0);
    const qy = Math.max(Math.abs(v) - 0.82, 0);
    return Math.hypot(qx, qy) - 0.17;
  }

  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  // 1. Thin crispy toasted underside bevel thickness (visible along front edges)
  for (let step = 9; step >= 1; step--) {
    for (let y = 18; y < size - 14; y++) {
      for (let x = 12; x < size - 12; x++) {
        const [u, v] = toUV(x - cx, y - (cy + step));
        if (roundedRectSDF(u, v) > 0) continue;
        const idx = y * size + x;
        occ[idx] = 1;
        const grain = (smoothNoise(x * 0.35, y * 0.35) - 0.5) * 0.22;
        const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.09;
        const sideLit = v > 0 ? 0.28 : 0.42;
        const val = clamp(sideLit - step * 0.032 + grain + dither - (u > 0.2 ? 0.14 : 0), 0, 1);
        baseBuf[idx] = ramp[clamp(Math.floor(val * (ramp.length - 1)), 0, ramp.length - 1)];
      }
    }
  }

  // 2. Puffed golden fried surface with organic wrinkles and tiny crispy oil blisters
  for (let y = 16; y < size - 18; y++) {
    for (let x = 12; x < size - 12; x++) {
      const [u, v] = toUV(x - cx, y - cy);
      const sd = roundedRectSDF(u, v);
      if (sd > 0) continue;
      const idx = y * size + x;
      occ[idx] = 1;

      const edgeT = clamp(-sd / 0.22, 0, 1);
      // Soft pillowed puff dome higher in center
      const dome = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u * 0.65 + v * v * 0.72)));
      // Fine aburaage wrinkled skin texture with soft diagonal pillow creases
      const w1 = smoothNoise(u * 5.8 + 2.1, v * 5.4 - 1.3);
      const w2 = smoothNoise(u * 13.5 - 3.2, v * 12.2 + 2.7);
      const fold = Math.sin((u * 3.8 - v * 2.2) + w1 * 2.8) * 0.08;
      const ripple = Math.sin(u * 11 + w1 * 4.5) * 0.055 + Math.cos(v * 10 - w1 * 4.0) * 0.048;
      const speck = hash2(x * 3, y * 3);
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.08;

      let val = 0.44 + dome * 0.32 - u * 0.06 - v * 0.16 + fold + ripple + (w2 - 0.5) * 0.18 + dither;
      // Crisp bright golden pillow highlight along upper-left puff shoulder
      if (u > -0.68 && u < 0.30 && v < 0.12 && w1 > 0.42) val += 0.18;
      // Tiny puffed blister dots (fried tofu pores/bubbles)
      if (w2 > 0.76 && speck > 0.45) val += 0.18;
      else if (w2 < 0.24 && speck < 0.55) val -= 0.19;
      // Richer deep-fried orange-brown rim edging
      if (edgeT < 0.56) val -= (1 - edgeT / 0.56) * 0.38;
      if (u > 0.42 && v > 0.18) val -= 0.20;

      baseBuf[idx] = ramp[clamp(Math.floor(val * (ramp.length - 1)), 0, ramp.length - 1)];
    }
  }

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 96 || x > 120 ? P.outD : y < 56 ? P.outL : P.outM;
      }
    }
  }
  for (let y = 2; y < size - 2; y++) {
    for (let x = 2; x < size - 2; x++) {
      const i = y * size + x;
      if (!sprite[i] && y > 90 && occ[i - size] && !occ[i + size]) sprite[i] = P.outD;
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 46;
    const puff = pulse(t, 2, 18, 21, 40);
    // Center gently lifts upward while outer left/right corners stay low & flex
    for (let x = 10; x < size - 10; x++) {
      const nx = (x - cx) / 64;
      const arch = Math.max(0, 1 - nx * nx);
      const lift = Math.round(arch * 9.0 * puff);
      for (let y = 12; y < size - 10; y++) {
        const col = sprite[y * size + x];
        if (!col) continue;
        const ty = y - lift;
        if (ty >= 0 && ty < size) data[ty * size + x] = col;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return friedtofu_hi;
},
function(){
const potatosalad_hi = (() => {
  // ポテトサラダ　12fps・36コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const P = {
    outD: hex("#1a1530"), outM: hex("#322847"), outL: hex("#593a2f"),
    // Cobalt glazed ceramic bowl matching potatosalad_16bit
    a0: hex("#13204f"), a1: hex("#1b2b61"), a2: hex("#1a54b2"),
    a3: hex("#198be8"), a4: hex("#55cdff"), a5: hex("#a3e7ff"),
    a6: hex("#deeeff"), a7: hex("#fffefa"),
    in0: hex("#484866"), in1: hex("#666a8f"), in2: hex("#94a4c4"),
    // Creamy mashed potato salad
    s0: hex("#a65a1e"), s1: hex("#d9711a"), s2: hex("#f5a638"),
    s3: hex("#ffca5d"), s4: hex("#ffe498"), s5: hex("#fff0be"),
    s6: hex("#fff7d9"), s7: hex("#fffefa"),
    // Diced carrot
    c0: hex("#9c192b"), c1: hex("#e02b38"), c2: hex("#f33743"), c3: hex("#ff8885"),
    // Cucumber slice
    k0: hex("#124135"), k1: hex("#167341"), k2: hex("#43b746"),
    k3: hex("#8de052"), k4: hex("#c5f28a"), k5: hex("#ecfac8")
  };
  const bowlRamp = [P.a0, P.a1, P.a2, P.a3, P.a4, P.a5, P.a6, P.a7];
  const saladRamp = [P.s0, P.s1, P.s2, P.s3, P.s4, P.s5, P.s6, P.s7];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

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

  const cx = 82;
  const rimY = 82, rxBowl = 62, ryRim = 24, bowlBotY = 140;

  // 1. Blue ceramic bowl back interior + outer cobalt body
  const bowlCol = new Uint32Array(size * size);
  const bowlOcc = new Uint8Array(size * size);

  for (let y = 56; y <= bowlBotY; y++) {
    for (let x = 16; x <= size - 16; x++) {
      const dx = x - cx;
      // Upper elliptical rim opening
      const dRim = Math.hypot(dx / rxBowl, (y - rimY) / ryRim);
      if (dRim <= 1.0 && y <= rimY + ryRim) {
        const idx = y * size + x;
        bowlOcc[idx] = 1;
        if (dRim > 0.89) {
          bowlCol[idx] = y < rimY ? P.a3 : P.a6;
        } else {
          const depth = clamp((y - 60) / 44, 0, 1);
          bowlCol[idx] = depth > 0.36 ? P.in0 : depth > 0.16 ? P.in1 : P.in2;
        }
      }
      // Outer rounded bowl silhouette below rim
      if (y >= rimY) {
        const v = (y - rimY) / (bowlBotY - rimY); // 0=rim, 1=base foot
        let halfW;
        if (v < 0.86) {
          const k = v / 0.86;
          halfW = rxBowl * Math.sqrt(Math.max(0, 1 - k * k * 0.72));
        } else {
          // Tapered ceramic foot ring
          const k = (v - 0.86) / 0.14;
          halfW = rxBowl * 0.529 * (1 - 0.22 * k);
        }
        if (Math.abs(dx) <= halfW) {
          const rn = dx / halfW;
          const idx = y * size + x;
          bowlOcc[idx] = 1;
          const nz = Math.sqrt(Math.max(0, 1 - rn * rn));
          const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.08;
          // Crisp white-to-cobalt ceramic glaze bands wrapping down the bowl
          let val = 0.20 + nz * 0.44 - rn * 0.28 + (1 - v) * 0.16 + dither;
          // Smooth curved ceramic glazed highlight band (matches white lower sheen in 16bit)
          const gl = Math.hypot((rn + 0.34) / 0.22, (v - 0.48) / 0.16);
          if (gl < 0.65) {
            bowlCol[idx] = P.a7;
          } else if (v > 0.86) {
            // Subtle darker cobalt foot ring at base
            bowlCol[idx] = rn > 0.1 ? P.a0 : P.a1;
          } else if (v < 0.14) {
            // Glazed white rim band right beneath front lip
            val += 0.34;
            bowlCol[idx] = bowlRamp[clamp(Math.floor(val * (bowlRamp.length - 1)), 0, bowlRamp.length - 1)];
          } else {
            // Bold blue outer band wrapping horizontally
            if (v > 0.56 && v < 0.82 && rn > -0.65) val -= 0.12;
            bowlCol[idx] = bowlRamp[clamp(Math.floor(val * (bowlRamp.length - 1)), 0, bowlRamp.length - 1)];
          }
        }
      }
    }
  }

  const bowlSprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (bowlOcc[i]) { bowlSprite[i] = bowlCol[i]; continue; }
      if (bowlOcc[i - 1] || bowlOcc[i + 1] || bowlOcc[i - size] || bowlOcc[i + size]) {
        bowlSprite[i] = y > 118 || x > 122 ? P.outD : P.outM;
      }
    }
  }

  // 2. Plump curved front ceramic lip overlapping the front base of the potato salad
  const lipSprite = new Uint32Array(size * size);
  for (let y = rimY - 2; y <= rimY + ryRim + 5; y++) {
    for (let x = 16; x <= size - 16; x++) {
      const dx = x - cx;
      const outer = Math.hypot(dx / rxBowl, (y - rimY) / (ryRim + 1.5));
      const inner = Math.hypot(dx / (rxBowl - 6.5), (y - rimY) / (ryRim - 5.5));
      if (outer <= 1.0 && inner >= 1.0 && y >= rimY + 2) {
        const idx = y * size + x;
        const rn = dx / rxBowl;
        const mid = (outer + inner) * 0.5;
        if (outer > 0.96 || inner < 1.03) {
          lipSprite[idx] = P.a1;
        } else if (Math.abs(rn + 0.25) < 0.28 && mid > 0.92 && mid < 1.05) {
          lipSprite[idx] = P.a7;
        } else {
          const val = clamp(0.68 - rn * 0.22 + (y - rimY) / 40 * 0.14, 0, 1);
          lipSprite[idx] = bowlRamp[clamp(Math.floor(val * (bowlRamp.length - 1)), 0, bowlRamp.length - 1)];
        }
      }
    }
  }

  // 3. Plump chunky creamy mashed potato salad mound with diced carrots!
  const salCol = new Uint32Array(size * size);
  const salOcc = new Uint8Array(size * size);
  const srx = 55, sry = 51, scy = 81;

  for (let y = 22; y <= 98; y++) {
    for (let x = 22; x <= size - 22; x++) {
      const u = (x - cx) / srx;
      const v = (y - scy) / sry;
      // Only upper dome + slightly curved base sitting tucked inside the bowl rim
      if (v > 0.34) continue;
      // Chunky lumpy potato mound contour!
      const ang = Math.atan2(v, u);
      const lump = 0.055 * Math.sin(ang * 5 + 0.8) + 0.035 * Math.cos(ang * 9 - 0.5);
      const d = Math.hypot(u, v * 0.98) + lump;
      if (d > 0.96) continue;
      const idx = y * size + x;
      salOcc[idx] = 1;

      const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, d * d)));
      const scoop = smoothNoise(x * 0.11 + 1.2, y * 0.11 - 0.8);
      const fine = smoothNoise(x * 0.32 - 2.1, y * 0.32 + 1.9);
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.08;
      // Chunky mashed potato scoops & creamy pale-yellow mayonnaise gloss
      let val = 0.34 + nz * 0.36 - u * 0.18 - v * 0.22 + (scoop - 0.5) * 0.44 + (fine - 0.5) * 0.12 + dither;
      if (scoop > 0.68 && u < 0.28 && v < 0.08) val += 0.22; // creamy mayo gloss crest
      if (d > 0.78 && (u > 0.15 || v > 0.10)) val -= 0.20; // lower-right shadow scoop
      // Soft contact shadow where bowl lip hugs front
      if (v > 0.14) val -= 0.16 * ((v - 0.14) / 0.20);
      salCol[idx] = saladRamp[clamp(Math.floor(val * (saladRamp.length - 1)), 0, saladRamp.length - 1)];
    }
  }

  // Nestle slightly smaller soft-beveled diced carrot pieces organically inside the cream
  const carrots = [
    [60, 68, 7, 6, -0.35],
    [98, 56, 6, 6, 0.38],
    [108, 74, 6, 5, -0.22]
  ];
  for (const [kx, ky, kw, kh, kr] of carrots) {
    const ck = Math.cos(kr), sk = Math.sin(kr);
    for (let dy = -kh; dy <= kh; dy++) {
      for (let dx = -kw; dx <= kw; dx++) {
        const lu = Math.abs(ck * dx - sk * dy) / kw;
        const lv = Math.abs(sk * dx + ck * dy) / kh;
        if (Math.hypot(Math.max(0, lu - 0.55), Math.max(0, lv - 0.55)) > 0.35) continue;
        const px = Math.round(kx + dx), py = Math.round(ky + dy);
        const idx = py * size + px;
        if (!salOcc[idx]) continue;
        const edge = Math.max(lu, lv) > 0.68;
        if (edge) salCol[idx] = dx + dy > 0 ? P.c0 : P.c1;
        else if (dx < -1 && dy < -1) salCol[idx] = P.c3;
        else salCol[idx] = dx + dy > 2 ? P.c1 : P.c2;
      }
    }
  }

  // Tiny subtle flecked green herb/cucumber bits inside potato cream
  for (let i = 0; i < 12; i++) {
    const px = Math.round(44 + hash2(i * 17, 13) * 76);
    const py = Math.round(42 + hash2(23, i * 19) * 44);
    if (salOcc[py * size + px]) {
      salCol[py * size + px] = P.k1;
      if (salOcc[py * size + px + 1]) salCol[py * size + px + 1] = P.k2;
    }
  }

  const saladSprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (salOcc[i]) { saladSprite[i] = salCol[i]; continue; }
      if (y < 94 && (salOcc[i - 1] || salOcc[i + 1] || salOcc[i - size] || salOcc[i + size])) {
        saladSprite[i] = y < 50 ? P.outL : P.s0;
      }
    }
  }

  // 4. Crisp translucent round cucumber slice sprite generator
  function makeCucumber(rX, rY) {
    const w = rX * 2 + 6, h = rY * 2 + 6;
    const buf = new Uint32Array(w * h);
    const oc = new Uint8Array(w * h);
    const mx = w / 2, my = h / 2;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const u = (x - mx) / rX, v = (y - my) / rY;
        const d = Math.hypot(u, v);
        if (d > 1.0) continue;
        oc[y * w + x] = 1;
        if (d > 0.80) buf[y * w + x] = u + v > 0.25 ? P.k0 : P.k1; // crisp dark green skin rim
        else if (d > 0.44) buf[y * w + x] = u + v < -0.25 ? P.k4 : P.k3; // juicy translucent green flesh
        else {
          // Pale crisp seeded center triangle pattern
          const ang = Math.atan2(v, u);
          const seed = Math.cos(ang * 3) > 0.52 && d > 0.14 && d < 0.36;
          buf[y * w + x] = seed ? P.k5 : P.k4;
        }
      }
    }
    const out = new Uint32Array(w * h);
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        if (oc[i]) { out[i] = buf[i]; continue; }
        if (oc[i - 1] || oc[i + 1] || oc[i - w] || oc[i + w]) out[i] = P.k1;
      }
    }
    return { buf: out, w, h };
  }
  const cucTop = makeCucumber(14, 11);
  const cucSide = makeCucumber(13, 10);

  function blitCuc(cuc, px, py, angle) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const hw = cuc.w / 2, hh = cuc.h / 2;
    const rad = Math.ceil(Math.hypot(hw, hh)) + 2;
    for (let dy = -rad; dy <= rad; dy++) {
      const ty = Math.round(py + dy);
      if (ty < 0 || ty >= size) continue;
      for (let dx = -rad; dx <= rad; dx++) {
        const sx = Math.round(hw + c * dx + s * dy);
        const sy = Math.round(hh - s * dx + c * dy);
        if (sx < 0 || sx >= cuc.w || sy < 0 || sy >= cuc.h) continue;
        const col = cuc.buf[sy * cuc.w + sx];
        if (!col) continue;
        const tx = Math.round(px + dx);
        if (tx >= 0 && tx < size) data[ty * size + tx] = col;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 36;
    const settle = pulse(t, 2, 12, 16, 24) - 0.44 * pulse(t, 24, 27, 28, 35);
    const press = Math.round(settle * 7);

    // 1. Blue bowl body
    for (let i = 0; i < size * size; i++) {
      const col = bowlSprite[i];
      if (col) data[i] = col;
    }

    // 2. Squishing & bouncing creamy potato salad mound
    const sx = 1 + 0.024 * settle;
    const sy = 1 - 0.125 * settle;
    const invX = 1 / sx, invY = 1 / sy;
    const anchorY = 90;
    for (let y = 18; y <= 96; y++) {
      const syi = Math.round(anchorY + (y - anchorY) * invY);
      if (syi < 0 || syi >= size) continue;
      const srcRow = syi * size;
      const dstRow = y * size;
      for (let x = 18; x <= size - 18; x++) {
        const sxi = Math.round(cx + (x - cx) * invX);
        if (sxi < 0 || sxi >= size) continue;
        const col = saladSprite[srcRow + sxi];
        if (col) data[dstRow + x] = col;
      }
    }

    // 3. Crisp translucent cucumber slices riding the potato salad mound
    blitCuc(cucTop, 67, 46 + press, 0.22 * settle - 0.30);
    blitCuc(cucSide, 94, 78 + Math.round(settle * 2.5), 1.05);

    // 4. Shiny curved front ceramic lip overlapping base cleanly
    for (let i = 0; i < size * size; i++) {
      const col = lipSprite[i];
      if (col) data[i] = col;
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return potatosalad_hi;
},
function(){
const dryspaghetti_hi = (() => {
  // スパゲッティの乾麺　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const P = {
    outD: hex("#321528"), outM: hex("#592219"), outL: hex("#82361c"),
    p0: hex("#6e2918"), p1: hex("#8e3920"), p2: hex("#b2501e"),
    p3: hex("#d9711a"), p4: hex("#f59330"), p5: hex("#ffbb37"),
    p6: hex("#ffcf78"), p7: hex("#ffe579"), p8: hex("#fff2b5"),
    p9: hex("#fffbe0"),
    r0: hex("#520e24"), r1: hex("#7a1536"), r2: hex("#a81635"),
    r3: hex("#bd1734"), r4: hex("#e0283d"), r5: hex("#f33743"),
    r6: hex("#ff7f7d"), r7: hex("#ffb5b0"), r8: hex("#fffefa")
  };
  const pastaRamp = [P.p0, P.p1, P.p2, P.p3, P.p4, P.p5, P.p6, P.p7, P.p8, P.p9];
  const redRamp = [P.r0, P.r1, P.r2, P.r3, P.r4, P.r5, P.r6, P.r7, P.r8];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Diagonal bundle axis: bottom-left (34, 130) -> upper-right (130, 34)
  const cx = 82, cy = 82;
  const ux = 0.7071, uy = -0.7071;
  const vx = 0.7071, vy = 0.7071;
  const halfLen = 64;
  const halfW = 24;

  // 1. Main tightly packed bundle of cylindrical golden dry spaghetti sticks
  const baseCol = new Uint32Array(size * size);
  const baseOcc = new Uint8Array(size * size);

  // Back flat-cut spaghetti circular ends clustered at top-right (s = +halfLen)
  const numSticks = 11;
  const stickHalfW = (halfW * 2) / numSticks / 2;

  for (let y = 12; y < size - 12; y++) {
    for (let x = 12; x < size - 12; x++) {
      const dx = x - cx, dy = y - cy;
      const s = dx * ux + dy * uy;
      const v = dx * vx + dy * vy;
      if (Math.abs(v) > halfW) continue;

      // Stepped/staggered organic round end lengths matching 16bit bundle
      const stickIdx = Math.floor((v + halfW) / (stickHalfW * 2));
      const vCenter = -halfW + (stickIdx + 0.5) * (stickHalfW * 2);
      const vn = (v - vCenter) / stickHalfW; // -1..1 across single stick
      const stagger = ((stickIdx * 7) % 5) * 1.4 - 2.8;
      // Round top-right & bottom-left ends slightly convex across cylinder
      const curveEnd = -Math.pow(v / halfW, 2) * 3.5;
      const sTop = halfLen + stagger + curveEnd;
      const sBot = -halfLen - stagger * 0.6 + curveEnd * -0.5;
      if (s < sBot - 1 || s > sTop + 2.8) continue;

      const idx = y * size + x;
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.07;

      // Upper-right flat circular cut noodle face
      if (s > sTop - 2.5) {
        const endDist = Math.hypot((s - sTop) / 2.2, vn);
        if (endDist > 1.0) continue;
        baseOcc[idx] = 1;
        baseCol[idx] = endDist > 0.72 ? P.p2 : endDist > 0.42 ? P.p6 : P.p8;
        continue;
      }

      baseOcc[idx] = 1;
      // Individual round pasta cylinder shading + global bundle lighting (upper-left bright)
      const round = Math.sqrt(Math.max(0, 1 - vn * vn));
      const globalLit = 0.25 - (v / halfW) * 0.26;
      const seam = Math.abs(vn) > 0.85 ? -0.34 : 0;
      let val = 0.24 + round * 0.44 + globalLit + seam + dither;
      // Crisp golden-yellow highlight stripe running down upper-left side of each stick
      if (vn > -0.52 && vn < -0.10 && v < 8) val += 0.14;
      // Ambient occlusion shadow cast by the red paper sleeve & soft lower-left end curve
      if (Math.abs(s + 2) > 13 && Math.abs(s + 2) < 19) val -= 0.20 * (1 - (Math.abs(s + 2) - 13) / 6);
      if (s < sBot + 9) val -= 0.18 * (1 - (s - sBot) / 9);
      baseCol[idx] = pastaRamp[clamp(Math.floor(val * (pastaRamp.length - 1)), 0, pastaRamp.length - 1)];
    }
  }

  // Selective outline around main spaghetti bundle
  const baseSprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (baseOcc[i]) { baseSprite[i] = baseCol[i]; continue; }
      if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - size] || baseOcc[i + size]) {
        baseSprite[i] = y > 106 || x > 118 ? P.outD : y < 52 ? P.outL : P.outM;
      }
    }
  }

  // 2. Pre-build 5 individual animated upper spaghetti strands (slide & fan out at top-right!)
  function makeSingleStrand(vOffset, len) {
    const col = new Uint32Array(size * size);
    const occ = new Uint8Array(size * size);
    for (let y = 10; y < 120; y++) {
      for (let x = 50; x < size - 10; x++) {
        const dx = x - cx, dy = y - cy;
        const s = dx * ux + dy * uy;
        const v = dx * vx + dy * vy - vOffset;
        if (s < -14 || s > len + 2.4 || Math.abs(v) > 3.2) continue;
        const vn = v / 2.25;
        if (Math.abs(vn) > 1.0) continue;
        const idx = y * size + x;
        if (s > len - 1.8) {
          const ed = Math.hypot((s - len) / 2.0, vn);
          if (ed > 1.0) continue;
          occ[idx] = 1;
          col[idx] = ed > 0.72 ? P.p2 : P.p9;
        } else {
          occ[idx] = 1;
          const r = Math.sqrt(Math.max(0, 1 - vn * vn));
          const val = 0.34 + r * 0.44 - vn * 0.16;
          col[idx] = pastaRamp[clamp(Math.floor(val * (pastaRamp.length - 1)), 0, pastaRamp.length - 1)];
        }
      }
    }
    const out = new Uint32Array(size * size);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (occ[i]) { out[i] = col[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) out[i] = P.p2;
      }
    }
    return out;
  }

  const strandDefs = [
    { sprite: makeSingleStrand(-14.5, 64), angleBias: -1.6, slideMul: 3.0 },
    { sprite: makeSingleStrand(-7.2, 66), angleBias: -0.8, slideMul: 5.2 },
    { sprite: makeSingleStrand(0, 67), angleBias: 0.0, slideMul: 2.5 },
    { sprite: makeSingleStrand(7.2, 65), angleBias: 0.8, slideMul: 5.8 },
    { sprite: makeSingleStrand(14.5, 62), angleBias: 1.6, slideMul: 3.4 }
  ];

  // 3. Foreground glossy crimson-red paper sleeve wrapping snugly across bundle center
  const bandCol = new Uint32Array(size * size);
  const bandOcc = new Uint8Array(size * size);
  const bandCenterS = -2;
  const bandHalfS = 14;
  const bandHalfW = halfW + 2.2;

  for (let y = 40; y < 126; y++) {
    for (let x = 40; x < 126; x++) {
      const dx = x - cx, dy = y - cy;
      const s = dx * ux + dy * uy - bandCenterS;
      const v = dx * vx + dy * vy;
      // Gently curved paper sleeve wrapping around cylinder belly
      const wrapBend = Math.pow(v / bandHalfW, 2) * 2.4;
      if (Math.abs(s + wrapBend) > bandHalfS || Math.abs(v) > bandHalfW) continue;

      const idx = y * size + x;
      bandOcc[idx] = 1;
      const vn = v / bandHalfW;
      const nz = Math.sqrt(Math.max(0, 1 - vn * vn));
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.07;

      // Cylindrical glossy crimson paper gradient matching dryspaghetti_16bit
      let val = 0.16 + nz * 0.52 - vn * 0.24 + dither;
      const edgeS = Math.abs(s + wrapBend);
      if (edgeS > bandHalfS - 1.6) {
        val -= 0.28; // crisp paper thickness border
      } else if (edgeS > bandHalfS - 3.4 && edgeS < bandHalfS - 2.3) {
        val -= 0.14; // subtle clean folded edge crease
      }
      // Glossy diagonal specular highlight sheen across upper-left of curved band
      if (vn > -0.58 && vn < -0.18 && Math.abs(s + 1.5) < 7.5) {
        bandCol[idx] = vn > -0.44 && vn < -0.28 && Math.abs(s + 1.5) < 4.5 ? P.r8 : P.r7;
        continue;
      }
      // Folded bottom shadow wrapping under the pasta
      if (vn > 0.72) val -= 0.24 * ((vn - 0.72) / 0.28);
      bandCol[idx] = redRamp[clamp(Math.floor(val * (redRamp.length - 1)), 0, redRamp.length - 1)];
    }
  }

  const bandSprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (bandOcc[i]) { bandSprite[i] = bandCol[i]; continue; }
      if (bandOcc[i - 1] || bandOcc[i + 1] || bandOcc[i - size] || bandOcc[i + size]) {
        bandSprite[i] = P.outD;
      }
    }
  }

  function blitStrand(src, angle, slideX, slideY) {
    const c = Math.cos(angle), s = Math.sin(angle);
    for (let y = 6; y < 120; y++) {
      const ty = y + slideY;
      if (ty < 0 || ty >= size) continue;
      const ry = y - cy;
      const dstRow = ty * size;
      for (let x = 44; x < size - 4; x++) {
        const rx = x - cx;
        const sx = Math.round(cx + c * rx + s * ry);
        const sy = Math.round(cy - s * rx + c * ry);
        if (sx < 0 || sx >= size || sy < 0 || sy >= size) continue;
        const col = src[sy * size + sx];
        if (!col) continue;
        const tx = x + slideX;
        if (tx >= 0 && tx < size) data[dstRow + tx] = col;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;
    const flare = pulse(t, 4, 19, 23, 42);

    // 1. Main static spaghetti bundle
    for (let i = 0; i < size * size; i++) {
      const col = baseSprite[i];
      if (col) data[i] = col;
    }

    // 2. Five loose upper spaghetti strands fanning & sliding out slightly
    for (const st of strandDefs) {
      const sl = Math.round(st.slideMul * flare);
      blitStrand(st.sprite, 0.048 * st.angleBias * flare, sl, -sl);
    }

    // 3. Foreground glossy crimson paper band wrapping solidly around the bundle
    for (let i = 0; i < size * size; i++) {
      const col = bandSprite[i];
      if (col) data[i] = col;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return dryspaghetti_hi;
}
]);
