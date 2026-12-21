window.pixelBatch("1781-hi",[
function(){
const tamagoyaki_hi = (() => {
  // 卵焼き　12fps・50コマ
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
  // Richer, warmer golden-egg palette matching tamagoyaki_16bit
  const P = {
    outD: hex("#321528"), outM: hex("#5a1f16"), outL: hex("#85341b"),
    e0: hex("#7c2d17"), e1: hex("#9e3e1b"), e2: hex("#bd551a"),
    e3: hex("#d96c18"), e4: hex("#ee8318"), e5: hex("#fa9d1c"),
    e6: hex("#ffb426"), e7: hex("#ffcb3a"), e8: hex("#ffe05b"),
    e9: hex("#ffef8d"), eA: hex("#fff7c2")
  };
  const rampEgg = [P.e0, P.e1, P.e2, P.e3, P.e4, P.e5, P.e6, P.e7, P.e8, P.e9, P.eA];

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

  // Slightly wider, lower, pillowy block orientation matching tamagoyaki_16bit (spiral on right!)
  const cx = 82, cy = 85;
  const axLen = 39, ayLen = 19; // length axis -> right-front
  const bxLen = 28, byLen = -14; // cut-face depth axis -> back-right
  const hz = 24; // plump half-height
  const det = axLen * byLen - bxLen * ayLen;

  function toUV(dx, dy, w) {
    const rhsY = dy + w * hz;
    const u = (dx * byLen - bxLen * rhsY) / det;
    const v = (axLen * rhsY - dx * ayLen) / det;
    return [u, v];
  }

  function roundedBoxSDF(u, v, w) {
    const puff = 1.0 + 0.045 * (1 - w * w);
    const ru = 1.02 * puff, rv = 0.99 * puff, rw = 0.96;
    const qx = Math.max(Math.abs(u) - (ru - 0.19), 0);
    const qy = Math.max(Math.abs(v) - (rv - 0.19), 0);
    const qz = Math.max(Math.abs(w) - (rw - 0.25), 0);
    const d = Math.hypot(qx * 1.12, qy * 0.95, qz * 1.05);
    const inside = Math.min(Math.max(Math.abs(u) - (ru - 0.19), Math.abs(v) - (rv - 0.19), Math.abs(w) - (rw - 0.25)), 0);
    return d + inside - 0.20;
  }

  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function shadeEgg(val, dither) {
    const i = clamp(Math.floor(val * (rampEgg.length - 1) + (dither - 0.5) * 0.42), 0, rampEgg.length - 1);
    return rampEgg[i];
  }

  for (let sy = 8; sy < size - 8; sy++) {
    for (let sx = 8; sx < size - 8; sx++) {
      const dx = sx - cx, dy = sy - cy;
      let hit = false;
      let tu = 0, tv = 0, tw = 0;
      for (let step = 0; step <= 115; step++) {
        const w = 1.45 - step * 0.024;
        const [u0, v0] = toUV(dx, dy, w);
        if (Math.abs(u0) > 1.35 || Math.abs(v0) > 1.35) continue;
        if (roundedBoxSDF(u0, v0, w) <= 0) {
          let lo = w, hi = w + 0.024;
          for (let k = 0; k < 5; k++) {
            const mid = (lo + hi) * 0.5;
            const [mu, mv] = toUV(dx, dy, mid);
            if (roundedBoxSDF(mu, mv, mid) <= 0) lo = mid; else hi = mid;
          }
          [tu, tv] = toUV(dx, dy, lo);
          tw = lo;
          hit = true;
          break;
        }
      }
      if (!hit) continue;
      const idx = sy * size + sx;
      occ[idx] = 1;

      const eps = 0.02;
      const nU = roundedBoxSDF(tu + eps, tv, tw) - roundedBoxSDF(tu - eps, tv, tw);
      const nV = roundedBoxSDF(tu, tv + eps, tw) - roundedBoxSDF(tu, tv - eps, tw);
      const nW = roundedBoxSDF(tu, tv, tw + eps) - roundedBoxSDF(tu, tv, tw - eps);
      const nLen = Math.hypot(nU, nV, nW) || 1;
      const nu = nU / nLen, nv = nV / nLen, nw = nW / nLen;

      const light = clamp(0.42 + 0.44 * nw - 0.14 * nu - 0.24 * nv, 0, 1);
      const dither = bayer[sy & 3][sx & 3] / 16;
      const pore = smoothNoise(sx * 0.22, sy * 0.22);
      const fine = hash2(sx, sy);

      if (nw > 0.58 && nw >= nu && nw >= -nv) {
        // TOP FACE: rich golden omelet yellow with organic pan-seared amber patches!
        const nWarp = smoothNoise(tu * 3.8 + 1.4, tv * 3.2 - 0.8);
        const nSpot = smoothNoise(tu * 6.5 - 2.1, tv * 5.8 + 1.3);
        const searBand = Math.max(0, Math.sin((tu * 1.15 + nWarp * 0.48) * Math.PI * 2.1 + 0.5));
        const toast = clamp(Math.pow(searBand, 1.8) * (0.45 + 0.65 * nSpot) + (nSpot > 0.78 ? 0.24 : 0), 0, 1);
        let val = 0.66 + light * 0.22 - toast * 0.54;
        // Soft oily sheen on upper-left pillowy curve
        if (tu < 0.05 && tv < 0.15 && pore > 0.56 && toast < 0.32) val += 0.13;
        // Tiny golden-brown blister specks
        if (fine > 0.93 && toast > 0.38) val -= 0.16;
        // Warm highlight catching front top bevel edge
        if (tv < -0.66 && toast < 0.35) val += 0.08;
        // Soft darker rear roll edge
        if (tv > 0.70) val -= 0.20 * ((tv - 0.70) / 0.30);
        baseBuf[idx] = shadeEgg(val, dither);
      } else if (nu > -nv && nu > 0.36) {
        // RIGHT FRONT CUT FACE: plump rolled tamagoyaki spiral with crisp caramelized amber seams!
        const spX = tv * 1.03;
        const spY = (tw + 0.02) * 1.08;
        const ang = Math.atan2(spY, spX);
        const rad = Math.hypot(spX * 1.08, spY * 1.18);
        const waveR = rad + 0.026 * smoothNoise(spX * 7.2, spY * 7.2);
        const spiralPhase = (waveR * 2.45 - (ang + Math.PI) / (Math.PI * 2));
        const frac = spiralPhase - Math.floor(spiralPhase);
        const distSeam = Math.min(frac, 1 - frac);
        let val = 0.58 + light * 0.16;
        if (distSeam < 0.11 && waveR > 0.10 && waveR < 0.94) {
          // Rich caramelized orange-brown spiral seam
          val = 0.12 + distSeam * 1.4;
        } else if (distSeam < 0.19 && waveR > 0.10 && waveR < 0.94) {
          val = 0.36 + (distSeam - 0.11) * 3.0;
        } else {
          // Rounded golden egg fold highlight inside each curl
          const bump = Math.sin(frac * Math.PI);
          val = 0.54 + 0.28 * bump + (spY > 0.15 ? 0.08 : -0.10);
          if (rad < 0.11) val = 0.18; // inner tucked curl crease
          if (pore > 0.70 && fine > 0.52) val -= 0.16;
          if (pore < 0.22 && spY > 0.05) val += 0.08;
        }
        if (tw < -0.58) val -= 0.30 * ((-0.58 - tw) / 0.38);
        if (rad > 0.88) val -= 0.28 * ((rad - 0.88) / 0.16);
        baseBuf[idx] = shadeEgg(val, dither);
      } else {
        // LEFT FRONT FACE: soft plump horizontal folded egg layers
        const wavy = tw + 0.04 * Math.sin(tu * 4.8 + 0.5) + 0.025 * smoothNoise(tu * 5.5, tw * 5.5);
        const layerPhase = (wavy + 1.0) * 1.85;
        const lFrac = layerPhase - Math.floor(layerPhase);
        const seam = Math.min(lFrac, 1 - lFrac);
        let val = 0.62 + light * 0.17;
        if (seam < 0.095 && Math.abs(tw) < 0.72) {
          val = 0.20 + seam * 2.2;
        } else {
          val = 0.56 + 0.26 * Math.sin(lFrac * Math.PI);
        }
        if (tu < -0.58 && tw > 0.15) val -= 0.18;
        if (tw < -0.48) val -= 0.38 * ((-0.48 - tw) / 0.48);
        if (tw > 0.62 && tu > -0.35) val += 0.10;
        if (pore > 0.72 && fine > 0.48) val -= 0.14;
        baseBuf[idx] = shadeEgg(val, dither);
      }
    }
  }

  // Selective warm brown-umber outline (1px lit top, 2px firm shadow bottom)
  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) {
        sprite[i] = baseBuf[i];
        continue;
      }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 96 || x > 120 ? P.outD : y < 58 ? P.outL : P.outM;
      }
    }
  }
  for (let y = 2; y < size - 2; y++) {
    for (let x = 2; x < size - 2; x++) {
      const i = y * size + x;
      if (!sprite[i] && y > 88 && occ[i - size] && !occ[i + size]) sprite[i] = P.outD;
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 50;
    const puff = pulse(t, 1, 12, 16, 31);
    const lower = pulse(t, 9, 20, 23, 39);
    for (let y = 0; y < size; y++) {
      const lift = Math.round(
        Math.max(0, (112 - y) / 68) * 6.5 * puff +
        Math.max(0, 1 - Math.abs(y - 95) / 34) * 4.5 * lower
      );
      const sy = y + lift;
      if (sy < 0 || sy >= size) continue;
      const srcRow = sy * size;
      const dstRow = y * size;
      for (let x = 0; x < size; x++) {
        const col = sprite[srcRow + x];
        if (col) data[dstRow + x] = col;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return tamagoyaki_hi;
},
function(){
const salmonroe_hi = (() => {
  // いくら　12fps・40コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const P = {
    outD: hex("#590e1c"), outM: hex("#7c1220"), outL: hex("#9e1824"),
    ao: hex("#4d0a16"),
    rim: hex("#b5141c"), deep: hex("#cf1818"),
    red0: hex("#df2015"), red1: hex("#f2320e"), red2: hex("#ff4710"),
    ora0: hex("#ff6216"), ora1: hex("#ff7f1e"), ora2: hex("#ff9e2b"),
    core0: hex("#cc240c"), core1: hex("#ee4d12"), core2: hex("#ff7c1c"),
    caus0: hex("#ffa62d"), caus1: hex("#ffc44a"), caus2: hex("#ffe282"),
    pink0: hex("#ff9a73"), pink1: hex("#ffc8aa"),
    cream: hex("#fff2cf"), white: hex("#ffffff")
  };
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  // Pre-render translucent ruby-vermilion ikura pearl with soft orange nucleus and delicate wet droplet sheen
  function makePearl(radius, coreOffX, coreOffY, specAng, tint) {
    const pad = 2;
    const w = (radius + pad) * 2 + 1;
    const pixels = new Uint32Array(w * w);
    const c = radius + pad;
    const sxC = Math.cos(specAng) * 0.42;
    const syC = Math.sin(specAng) * 0.42;

    for (let j = 0; j < w; j++) {
      for (let i = 0; i < w; i++) {
        const dx = i - c, dy = j - c;
        const rNorm = Math.hypot(dx, dy) / radius;
        if (rNorm > 1.0 + 1.35 / radius) continue;

        // Soft selective colored outline (deeper ruby-plum bottom-right, soft crimson top-left)
        if (rNorm > 1.0) {
          const lit = dx + dy < -radius * 0.35;
          pixels[j * w + i] = lit ? P.outL : dx + dy > radius * 0.4 ? P.outD : P.outM;
          continue;
        }

        const u = dx / radius, v = dy / radius;
        const dither = (bayer[j & 3][i & 3] / 16 - 0.5) * 0.08;

        // Translucent jelly sphere + soft warm bottom caustic glow
        const rimF = rNorm + dither;
        const caustic = Math.max(0, 1 - Math.hypot((u - 0.04) * 1.15, (v - 0.66) * 2.05));
        const midGlow = Math.max(0, 1 - Math.hypot(u * 0.85, (v - 0.14) * 0.90));
        let col;
        if (rimF > 0.92) col = (u + v > 0.25) ? P.rim : P.deep;
        else if (caustic > 0.78) col = P.caus2;
        else if (caustic > 0.56) col = P.caus1;
        else if (caustic > 0.36) col = tint ? P.caus0 : P.ora2;
        else if (rimF > 0.80 && v < 0.25) col = P.red0;
        else if (midGlow > 0.52) col = tint ? P.ora0 : P.red2;
        else col = u + v > 0.42 ? P.deep : P.red1;

        // Concentrated deep-orange oil nucleus (核) softly glowing inside
        const nu = (u - coreOffX) / 0.38;
        const nv = (v - coreOffY) / 0.37;
        const nd = Math.hypot(nu, nv);
        if (nd < 1.18) {
          if (nd > 0.95) col = P.core0;
          else if (nd > 0.60) col = v > coreOffY ? P.ora2 : P.core1;
          else if (nd < 0.34 && nu + nv < -0.05) col = P.caus0;
          else col = P.core2;
        }

        // Delicate wet curved upper-left highlight (varied per pearl so they look juicy, never stamped marbles!)
        const duS = (u - sxC), dvS = (v - syC);
        const tangent = (-duS * Math.sin(specAng) + dvS * Math.cos(specAng));
        const radial = (duS * Math.cos(specAng) + dvS * Math.sin(specAng));
        const specDist = Math.hypot(radial * 1.9, tangent * 1.05);
        if (specDist < 0.14) col = P.white;
        else if (specDist < 0.23 && u + v < -0.3) col = P.cream;
        else if (specDist < 0.34 && u < -0.1 && v < 0.0) col = P.pink0;

        // Tiny secondary crisp membrane sparkle dot
        if (Math.hypot(u - sxC * 0.42, v - syC * 1.28) < 0.075) col = P.white;
        // Soft warm pink-orange bounce along bottom-right curve
        if (Math.hypot(u - 0.52, v - 0.50) < 0.11 && rNorm > 0.66 && rNorm < 0.89) col = P.pink0;

        pixels[j * w + i] = col;
      }
    }
    return { w, pixels, c, r: radius };
  }

  // Distinct slight variations across pearls
  const pA = makePearl(22, -0.03, 0.02, -2.35, 0);
  const pB = makePearl(21,  0.04, 0.06, -2.42, 1);
  const pC = makePearl(20, -0.05, 0.04, -2.28, 0);
  const pD = makePearl(23,  0.02, 0.04, -2.38, 1);

  // Compact pyramid mound matching salmonroe_16bit (NO bowl!)
  const ordered = [
    { p: pC, x: 42, y: 78, move: 0 },
    { p: pB, x: 112, y: 78, move: 0 },
    { p: pA, x: 64, y: 69, move: 0 },
    { p: pB, x: 96, y: 69, move: 0 },
    { p: pA, x: 40, y: 102, move: 0 },
    { p: pC, x: 118, y: 102, move: 0 },
    { p: pB, x: 54, y: 55, move: 1 },
    { p: pC, x: 101, y: 54, move: 2 },
    { p: pD, x: 78, y: 44, move: 3 },
    { p: pD, x: 61, y: 112, move: 0 },
    { p: pA, x: 97, y: 112, move: 0 },
    { p: pC, x: 79, y: 118, move: 0 },
    { p: pB, x: 80, y: 86, move: 4 }
  ];

  // Subtle deep-cherry contact occlusion ring stamped onto already-drawn pearls underneath
  function stampPearl(entry, dx, dy) {
    const { w, pixels, c, r } = entry.p;
    const cx = Math.round(entry.x + dx);
    const cy = Math.round(entry.y + dy);

    for (let dy2 = -r - 2; dy2 <= r + 3; dy2++) {
      const ty = cy + dy2;
      if (ty < 0 || ty >= size) continue;
      for (let dx2 = -r - 2; dx2 <= r + 2; dx2++) {
        const tx = cx + dx2;
        if (tx < 0 || tx >= size) continue;
        if (!data[ty * size + tx]) continue;
        const d = Math.hypot(dx2, dy2 - 1);
        if (d > r + 0.2 && d < r + 2.6) {
          data[ty * size + tx] = P.ao;
        }
      }
    }

    const ox = cx - c;
    const oy = cy - c;
    for (let j = 0; j < w; j++) {
      const ty = oy + j;
      if (ty < 0 || ty >= size) continue;
      for (let i = 0; i < w; i++) {
        const col = pixels[j * w + i];
        if (!col) continue;
        const tx = ox + i;
        if (tx >= 0 && tx < size) data[ty * size + tx] = col;
      }
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  function shine(cx, cy, r) {
    for (let i = -r; i <= r; i++) {
      const col = Math.abs(i) <= Math.ceil(r * 0.55) ? P.white : P.cream;
      plot(cx + i, cy, col);
      plot(cx, cy + i, col);
    }
    if (r >= 4) {
      plot(cx - 1, cy - 1, P.cream);
      plot(cx + 1, cy - 1, P.cream);
      plot(cx - 1, cy + 1, P.cream);
      plot(cx + 1, cy + 1, P.cream);
      plot(cx, cy, P.white);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Placed on glossy red shoulders so every flash pops crisply!
  const flashes = [
    [60, 48, 0],
    [88, 36, 7],
    [110, 48, 14],
    [88, 79, 21],
    [106, 106, 28]
  ];

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 40;
    const wave = Math.sin(t * Math.PI / 20);
    const bob = Math.sin(t * Math.PI / 10);

    for (const entry of ordered) {
      let dx = 0, dy = 0;
      if (entry.move === 1) dx = -Math.round(wave * 2);
      else if (entry.move === 2) dx = Math.round(wave * 2);
      else if (entry.move === 3) { dx = Math.round(wave * 3); dy = Math.round(bob * 1.8); }
      else if (entry.move === 4) dy = Math.round(wave * 1.6);
      stampPearl(entry, dx, dy);
    }

    for (const [x, y, lag] of flashes) {
      const f = pulse(t - lag, 0, 4, 5, 9);
      const r = Math.round(6.5 * f);
      if (r >= 2) shine(x, y, r);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return salmonroe_hi;
},
function(){
const driedplum_hi = (() => {
  // 梅干し　12fps・52コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const P = {
    outD: hex("#2d0b1b"), outM: hex("#4d0f24"), outL: hex("#72152b"),
    p0: hex("#3d0c1f"), p1: hex("#560e24"), p2: hex("#721127"),
    p3: hex("#8f142a"), p4: hex("#ad1a2f"), p5: hex("#c92334"),
    p6: hex("#df303c"), p7: hex("#ef484f"), p8: hex("#f76a69"),
    p9: hex("#fc948c"), pA: hex("#ffbbb1"),
    wet0: hex("#ffd6ca"), wet1: hex("#fff0cb"), wet2: hex("#ffffff")
  };
  const ramp = [P.p0, P.p1, P.p2, P.p3, P.p4, P.p5, P.p6, P.p7, P.p8, P.p9, P.pA];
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
  function fbm(x, y) {
    return 0.62 * smoothNoise(x, y) + 0.28 * smoothNoise(x * 2.1 + 3.1, y * 2.1 - 1.7) + 0.10 * smoothNoise(x * 4.3 - 2.4, y * 4.3 + 5.2);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const cx = 80, cy = 81, baseRx = 62, baseRy = 58;

  // Soft plump slightly asymmetrical pickled plum contour
  function plumRadius(ang) {
    return 1.0
      + 0.030 * Math.sin(ang * 3 + 0.8)
      + 0.022 * Math.cos(ang * 5 - 1.2)
      + 0.015 * Math.sin(ang * 2 + 0.4);
  }

  // Soft continuous diagonal billowing creases using domain-warped fbm (zero zipper banding, zero face pareidolia!)
  function heightField(u, v) {
    const rr = u * u + v * v;
    if (rr > 1.12) return -1;
    let h = Math.sqrt(Math.max(0, 1 - rr * 0.94));

    // Domain warp gives genuinely organic squishy pickled skin folds
    const wx = u + 0.20 * (fbm(u * 2.6 + 1.1, v * 2.6 - 0.7) - 0.5);
    const wy = v + 0.20 * (fbm(u * 2.6 - 2.3, v * 2.6 + 1.9) - 0.5);

    // Broad asymmetrical soft dimple tucked into the upper-right-center flesh
    const dPit = Math.hypot((wx - 0.14) * 1.12, (wy + 0.04) * 0.90);
    h -= 0.13 * Math.exp(-(dPit * dPit) / 0.11);

    // Soft sweeping diagonal wrinkles (angled so they read unmistakably as fruit skin creases!)
    // Primary sweeping S-curve crease from lower-left up to upper-right shoulder
    const t1 = wx * 0.76 - wy * 0.65;
    const s1 = wx * 0.65 + wy * 0.76;
    const env1 = Math.exp(-(s1 * s1) / 0.55);
    h -= 0.115 * Math.exp(-(t1 * t1) / 0.022) * env1;

    // Gentle branching side fold dipping down-right from upper edge
    const t2 = (wx - 0.26) * 0.88 + (wy - 0.14) * 0.47;
    const s2 = -(wx - 0.26) * 0.47 + (wy - 0.14) * 0.88;
    const env2 = Math.exp(-(s2 * s2) / 0.34);
    h -= 0.095 * Math.exp(-(t2 * t2) / 0.020) * env2;

    // Soft secondary billowing crease tucking across the lower-left curve
    const t3 = (wx + 0.30) * 0.60 + (wy - 0.34) * 0.80;
    const s3 = -(wx + 0.30) * 0.80 + (wy - 0.34) * 0.60;
    const env3 = Math.exp(-(s3 * s3) / 0.30);
    h -= 0.075 * Math.exp(-(t3 * t3) / 0.024) * env3;

    // Soft upper pillowy ridge puff catching main light
    const qLobe = Math.pow((u + 0.28) / 0.45, 2) + Math.pow((v + 0.30) / 0.40, 2);
    h += 0.08 * Math.exp(-qLobe);

    // Gentle pickled-skin ripple grain (multi-octave ridged fbm)
    const ridge1 = 1.0 - Math.abs(fbm(wx * 4.4 + 0.5, wy * 4.4 + 1.2) * 2.0 - 1.0);
    h -= 0.048 * Math.pow(ridge1, 2.2) * (0.35 + 0.65 * Math.min(1, dPit * 1.6));
    h += (fbm(u * 9.0, v * 9.0) - 0.5) * 0.022;
    return h;
  }

  const basePixels = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);
  for (let y = 10; y < size - 10; y++) {
    for (let x = 10; x < size - 10; x++) {
      const u = (x - cx) / baseRx;
      const v = (y - cy) / baseRy;
      const rMod = plumRadius(Math.atan2(v, u));
      const r = Math.hypot(u, v) / rMod;
      if (r > 1.0) continue;
      const idx = y * size + x;
      occ[idx] = 1;

      const eps = 0.032; // slightly wider sample step for silky smooth plump shading
      const hC = heightField(u / rMod, v / rMod);
      const hx = (heightField((u + eps) / rMod, v / rMod) - heightField((u - eps) / rMod, v / rMod)) / (2 * eps);
      const hy = (heightField(u / rMod, (v + eps) / rMod) - heightField(u / rMod, (v - eps) / rMod)) / (2 * eps);

      const nLen = Math.hypot(-hx, -hy, 1.0) || 1;
      const nx = -hx / nLen, ny = -hy / nLen, nz = 1.0 / nLen;

      const diff = clamp(nx * -0.50 + ny * -0.55 + nz * 0.67, 0, 1);
      const ao = clamp(0.45 + 0.55 * hC, 0.22, 1.0);
      const bounce = r > 0.72 && u + v > 0.35 ? 0.14 * ((r - 0.72) / 0.28) : 0;

      // Moist briny pickled skin sheen
      const hLen = Math.hypot(-0.36, -0.44, 0.82);
      const ndh = clamp((nx * -0.36 + ny * -0.44 + nz * 0.82) / hLen, 0, 1);
      const spec = Math.pow(ndh, 28);
      const specSoft = Math.pow(ndh, 9);

      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.045;
      let val = 0.16 + diff * 0.70 * ao + bounce + specSoft * 0.20 + dither;
      if (r > 0.84) val -= 0.26 * ((r - 0.84) / 0.16);

      if (spec > 0.72 && v < 0.25) {
        basePixels[idx] = spec > 0.86 ? P.wet2 : P.wet1;
      } else if (spec > 0.50 && v < 0.42) {
        basePixels[idx] = P.wet0;
      } else {
        basePixels[idx] = ramp[clamp(Math.floor(val * (ramp.length - 1)), 0, ramp.length - 1)];
      }
    }
  }

  // Selective colored outline
  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) {
        sprite[i] = basePixels[i];
        continue;
      }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = x + y > 175 ? P.outD : x + y < 120 ? P.outL : P.outM;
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
    data.fill(0);
    const t = frame % 52;
    const pucker = pulse(t, 4, 14, 18, 36);
    const sx = 1 - 0.08 * pucker;
    const sy = 1 - 0.05 * pucker;

    for (let y = 10; y < size - 10; y++) {
      const dy = y - (cy - 3);
      const srcY = Math.round((cy - 3) + dy / sy);
      if (srcY < 0 || srcY >= size) continue;
      for (let x = 10; x < size - 10; x++) {
        const dx = x - (cx + 4);
        const pinch = Math.sign(dx) * Math.max(0, 1 - Math.abs(dx) / 42) * 3.0 * pucker;
        const srcX = Math.round((cx + 4) + dx / sx + pinch);
        if (srcX < 0 || srcX >= size) continue;
        const col = sprite[srcY * size + srcX];
        if (col) data[y * size + x] = col;
      }
    }

    // 締まった瞬間に上側の丸い尾根の湿ったつやが強まる
    if (pucker > 0.45) {
      for (let i = 0; i < 6; i++) {
        plot(52 + i, 45 + Math.floor(i * 0.25), i >= 2 && i <= 4 ? P.wet2 : P.wet1);
      }
      plot(53, 46, P.wet1);
      plot(54, 46, P.wet2);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return driedplum_hi;
},
function(){
const hamburgsteak_hi = (() => {
  // ハンバーグ　12fps・48コマ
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
    outD: hex("#260d1b"), outM: hex("#42141e"), outL: hex("#66221b"),
    m0: hex("#3b121b"), m1: hex("#54191e"), m2: hex("#72241d"),
    m3: hex("#91331e"), m4: hex("#b24722"), m5: hex("#cf5e26"),
    m6: hex("#e57b2d"), m7: hex("#f59c3c"), m8: hex("#ffc062"),
    s0: hex("#2b0d17"), s1: hex("#3e1218"), s2: hex("#571c19"),
    s3: hex("#752b1b"), s4: hex("#963f22"), s5: hex("#be6436"),
    s6: hex("#e89f68"), s7: hex("#ffd7a0"),
    j0: hex("#6c2610"), j1: hex("#a84817"), j2: hex("#de7a22"),
    j3: hex("#f8a832"), j4: hex("#ffd25e"), j5: hex("#fff2be"), j6: hex("#ffffff")
  };
  const meatRamp = [P.m0, P.m1, P.m2, P.m3, P.m4, P.m5, P.m6, P.m7, P.m8];
  const sauceRamp = [P.s0, P.s1, P.s2, P.s3, P.s4, P.s5, P.s6, P.s7];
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
  function fbm(x, y) {
    return 0.58 * smoothNoise(x, y) + 0.28 * smoothNoise(x * 2.1 + 4.1, y * 2.1 - 2.3) + 0.14 * smoothNoise(x * 4.5 - 1.7, y * 4.5 + 3.1);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const cx = 82, cy = 83;
  const rx = 64, ry = 46;

  // Thick plump oval patty height
  function pattyDist(u, v) {
    const ang = Math.atan2(v, u);
    const wob = 1 + 0.025 * Math.sin(ang * 3 + 0.5) + 0.018 * Math.cos(ang * 5 - 0.9);
    // Slightly fuller lower belly for thick 3/4 view
    const vy = v > 0 ? v * 0.96 : v * 1.04;
    return Math.hypot(u, vy) / wob;
  }

  function pattyHeight(u, v) {
    const d = pattyDist(u, v);
    if (d > 1.02) return -1;
    // Pillow dome top + steeper side rim
    const dome = Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, d), 2.35)), 0.58);
    // Coarse minced beef texture
    const g1 = fbm(u * 6.5 + 2.2, v * 5.8 - 1.1);
    const g2 = smoothNoise(u * 15.0, v * 13.0);
    // Subtle organic crevices
    const crack = Math.pow(1 - Math.abs(g1 * 2 - 1), 3.0);
    return dome + (g1 - 0.5) * 0.12 + (g2 - 0.5) * 0.07 - crack * 0.06;
  }

  // Glossy dark brown demi-glace sauce draped from top-center downward in modest drips (showing plump roasted meat!)
  function sauceMask(u, v) {
    const drip1 = Math.exp(-Math.pow((u + 0.30) / 0.16, 2)) * 0.38;
    const drip2 = Math.exp(-Math.pow((u - 0.04) / 0.22, 2)) * 0.56;
    const drip3 = Math.exp(-Math.pow((u - 0.36) / 0.15, 2)) * 0.34;
    const wobble = (smoothNoise(u * 5.5 + 1.2, v * 4.5) - 0.5) * 0.10;
    const bottomEdge = -0.34 + drip1 + drip2 + drip3 + wobble;
    const topEdge = -0.78 + 0.52 * u * u + wobble * 0.35;
    if (v > topEdge && v < bottomEdge && Math.abs(u) < 0.68 - Math.max(0, v) * 0.18) {
      const eBottom = bottomEdge - v;
      const eTop = v - topEdge;
      const eSide = (0.68 - Math.max(0, v) * 0.18) - Math.abs(u);
      return Math.min(eBottom, eTop * 1.4, eSide * 1.5);
    }
    return -1;
  }

  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  for (let y = 12; y < size - 12; y++) {
    for (let x = 10; x < size - 10; x++) {
      const u = (x - cx) / rx;
      const v = (y - cy) / ry;
      const d = pattyDist(u, v);
      if (d > 1.0) continue;

      const idx = y * size + x;
      occ[idx] = 1;

      const eps = 0.028;
      const hC = pattyHeight(u, v);
      const hx = (pattyHeight(u + eps, v) - pattyHeight(u - eps, v)) / (2 * eps);
      const hy = (pattyHeight(u, v + eps) - pattyHeight(u, v - eps)) / (2 * eps);
      const nl = Math.hypot(-hx * 1.4, -hy * 1.4, 1.0) || 1;
      const nx = -hx * 1.4 / nl, ny = -hy * 1.4 / nl, nz = 1.0 / nl;

      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.08;
      const grain = fbm(u * 10.5 - 3.0, v * 9.0 + 2.0);
      const speck = hash2(x, y);

      // Thick 3/4 front belly darkening below v > 0.25
      const sideBand = clamp((v - 0.24) / 0.72, 0, 1);
      const diff = clamp(nx * -0.45 + ny * -0.58 + nz * 0.68, 0, 1);
      const ao = clamp(0.48 + 0.52 * hC, 0.28, 1.0);

      // Rough grill-sear crust patches & rich roasted meat sheen
      const sear = clamp(Math.sin((u * 3.8 + v * 2.1 + grain * 0.7) * Math.PI) * 0.5 + 0.5, 0, 1);
      const searDark = (d < 0.85 && v < 0.38) ? Math.pow(sear, 3.6) * 0.26 : 0;

      let val = 0.28 + diff * 0.62 * ao - sideBand * 0.24 - searDark + (grain - 0.5) * 0.16 + dither;
      if (d > 0.88) val -= 0.22 * ((d - 0.88) / 0.12);
      // Warm sizzling top-left meat highlight
      if (u < 0.15 && v < 0.05 && grain > 0.58 && speck > 0.25) val += 0.16;
      // Dark roasted crumb flecks
      if (speck > 0.90 && grain < 0.42) val -= 0.20;
      // Subtle roasted edge rim highlight along lower curve bounce
      if (v > 0.78 && d > 0.84 && d < 0.96) val += 0.08;

      let col = meatRamp[clamp(Math.floor(val * (meatRamp.length - 1)), 0, meatRamp.length - 1)];

      // Sauce coat over the upper-center mound
      const sm = sauceMask(u, v);
      if (sm > 0 && d < 0.94) {
        const edgeBulge = clamp(sm / 0.11, 0, 1);
        const snx = nx * 0.42 + (sauceMask(u + 0.025, v) - sauceMask(u - 0.025, v)) * -1.8;
        const sny = ny * 0.42 + (sauceMask(u, v + 0.025) - sauceMask(u, v - 0.025)) * -1.8;
        const snz = 0.88;
        const snl = Math.hypot(snx, sny, snz) || 1;
        const sDiff = clamp((snx * -0.42 + sny * -0.56 + snz * 0.71) / snl, 0, 1);
        const shx = -0.35, shy = -0.48, shz = 0.80;
        const shl = Math.hypot(shx, shy, shz);
        const ndh = clamp((snx * shx + sny * shy + snz * shz) / (snl * shl), 0, 1);
        const sSpec = Math.pow(ndh, 18);

        let sval = 0.16 + sDiff * 0.44 * (0.65 + 0.35 * edgeBulge) + dither * 0.7;
        // Onion/herb tiny flecks in demi-glace sauce
        if (grain > 0.72 && speck > 0.55) sval += 0.10;
        if (sm < 0.045) sval -= 0.14; // thick dark sauce lip shadow
        if (sSpec > 0.74 && v < 0.25) col = P.s7;
        else if (sSpec > 0.52 && v < 0.38) col = P.s6;
        else if (sSpec > 0.36 && v < 0.45) col = P.s5;
        else col = sauceRamp[clamp(Math.floor(sval * (sauceRamp.length - 2)), 0, sauceRamp.length - 2)];
      } else if (sm > -0.055 && d < 0.94 && v > -0.3) {
        // Dark wet contact shadow directly beneath the sauce drips
        col = meatRamp[clamp(Math.floor(val * (meatRamp.length - 1)) - 2, 0, meatRamp.length - 1)];
      }

      baseBuf[idx] = col;
    }
  }

  // Selective warm umber outline (1px top, 2px bottom)
  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 96 ? P.outD : y < 56 ? P.outL : P.outM;
      }
    }
  }
  for (let y = 2; y < size - 2; y++) {
    for (let x = 2; x < size - 2; x++) {
      const i = y * size + x;
      if (!sprite[i] && y > 96 && occ[i - size] && !occ[i + size]) sprite[i] = P.outD;
    }
  }

  // Pre-render glistening gravy/meat-juice bubble sprites
  function makeBubble(rad) {
    const w = rad * 2 + 3, c = rad + 1;
    const pix = new Uint32Array(w * w);
    for (let j = 0; j < w; j++) {
      for (let i = 0; i < w; i++) {
        const dx = i - c, dy = j - c;
        const d = Math.hypot(dx, dy) / rad;
        if (d > 1 + 1.05 / rad) continue;
        if (d > 1) { pix[j * w + i] = P.j0; continue; }
        const u = dx / rad, v = dy / rad;
        if (Math.hypot(u + 0.34, v + 0.36) < 0.28) pix[j * w + i] = P.j6;
        else if (Math.hypot(u + 0.25, v + 0.26) < 0.45) pix[j * w + i] = P.j5;
        else if (d > 0.80) pix[j * w + i] = v > 0.1 ? P.j1 : P.j2;
        else if (v > 0.35) pix[j * w + i] = P.j4;
        else pix[j * w + i] = P.j3;
      }
    }
    return { w, c, pix };
  }
  const bubbles = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(r => r >= 2 ? makeBubble(r) : null);

  function stamp(spr, cx0, cy0) {
    const ox = Math.round(cx0) - spr.c;
    const oy = Math.round(cy0) - spr.c;
    for (let j = 0; j < spr.w; j++) {
      const ty = oy + j;
      if (ty < 0 || ty >= size) continue;
      for (let i = 0; i < spr.w; i++) {
        const col = spr.pix[j * spr.w + i];
        if (!col) continue;
        const tx = ox + i;
        if (tx >= 0 && tx < size) data[ty * size + tx] = col;
      }
    }
  }
  function disk(cx0, cy0, r, col) {
    const xi = Math.round(cx0), yi = Math.round(cy0);
    for (let dy = -r; dy <= r; dy++) {
      const ty = yi + dy;
      if (ty < 0 || ty >= size) continue;
      const sp = Math.floor(Math.sqrt(r * r + r * 0.4 - dy * dy));
      for (let dx = -sp; dx <= sp; dx++) {
        const tx = xi + dx;
        if (tx >= 0 && tx < size) data[ty * size + tx] = col;
      }
    }
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  const pops = [
    [64, 70, 0],
    [102, 74, 11],
    [80, 92, 26]
  ];

  return function(frame = 0) {
    data.set(sprite);
    const t = frame % 48;
    // Gentle sizzling micro-sheen shimmer on top sauce curve
    if ((t % 12) < 5) {
      const sx = 68 + (t % 12) * 3;
      const sy = 56;
      data[sy * size + sx] = P.s7;
      data[sy * size + sx + 1] = P.s7;
    }
    for (const [bx, by, delay] of pops) {
      const age = t - delay;
      const heat = pulse(age, 0, 6, 8, 11);
      if (heat > 0.22) {
        const r = Math.min(9, Math.max(2, Math.round(heat * 8.5)));
        stamp(bubbles[r], bx, by + (1 - heat) * 4);
      }
      if (age > 9 && age <= 17) {
        const p = age - 8;
        for (const side of [-1, 1]) {
          const dx = side * Math.round(p * 1.9);
          const dy = Math.round(14 - Math.pow(age - 13, 2) * 0.9);
          disk(bx + dx, by - dy, 3, P.j0);
          disk(bx + dx, by - dy, 2, side > 0 ? P.j4 : P.j5);
          const px = bx + dx - 1, py = by - dy - 1;
          if (px >= 0 && px < size && py >= 0 && py < size) data[py * size + px] = P.j6;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return hamburgsteak_hi;
},
function(){
const soba_hi = (() => {
  // ざるそば　12fps・62コマ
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
    outD: hex("#2a121f"), outM: hex("#4d221c"), outL: hex("#703620"),
    b0: hex("#572419"), b1: hex("#78361c"), b2: hex("#994b1e"),
    b3: hex("#bb6522"), b4: hex("#d98229"), b5: hex("#efa33d"),
    b6: hex("#ffc45e"), b7: hex("#ffe090"), b8: hex("#fff4c4"),
    n0: hex("#32221f"), n1: hex("#493530"), n2: hex("#634c43"),
    n3: hex("#7d6458"), n4: hex("#998070"), n5: hex("#b59c8b"),
    n6: hex("#cfb8a2"), n7: hex("#e5d3bd"), n8: hex("#fbf2df"),
    wet: hex("#fffef5"), glare: hex("#fff6d0")
  };
  const bRamp = [P.b0, P.b1, P.b2, P.b3, P.b4, P.b5, P.b6, P.b7, P.b8];
  const nRamp = [P.n0, P.n1, P.n2, P.n3, P.n4, P.n5, P.n6, P.n7, P.n8];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const cx = 82, cy = 92;
  const rxB = 68, ryB = 47;

  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);
  const noodleMask = new Uint8Array(size * size);

  // 1. Round woven bamboo zaru basket
  for (let y = 30; y < size - 14; y++) {
    for (let x = 8; x < size - 8; x++) {
      const dx = x - cx, dy = y - cy;
      const d = Math.hypot(dx / rxB, dy / ryB);
      if (d > 1.0) continue;
      const idx = y * size + x;
      occ[idx] = 1;
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.08;

      if (d > 0.87) {
        // Thick coiled bamboo rim bevel
        const rimT = (d - 0.87) / 0.13;
        const rimArc = Math.sin(rimT * Math.PI);
        const ang = Math.atan2(dy, dx);
        // Lash bindings around the rim
        const bind = ((ang + Math.PI) * 10 / Math.PI) % 1;
        const light = 0.45 + 0.40 * rimArc - 0.25 * (dy / ryB) - 0.14 * (dx / rxB);
        let val = light + dither;
        if (bind < 0.09) val -= 0.26;
        else if (bind > 0.90) val += 0.08;
        if (rimT > 0.86) val -= 0.24;
        if (rimT < 0.12) val -= 0.20;
        baseBuf[idx] = bRamp[clamp(Math.floor(val * (bRamp.length - 1)), 0, bRamp.length - 1)];
      } else {
        // Crisp over-under bamboo weave
        const u = (x + 20) / 10.0;
        const v = (y + 10) / 7.5;
        const iu = Math.floor(u), iv = Math.floor(v);
        const fu = u - iu, fv = v - iv;
        const over = ((iu + iv) & 1) === 0;
        let stripProfile;
        if (over) {
          stripProfile = Math.sin(fv * Math.PI) * (0.72 + 0.28 * Math.sin(fu * Math.PI));
        } else {
          stripProfile = Math.sin(fu * Math.PI) * (0.58 + 0.34 * Math.sin(fv * Math.PI));
        }
        const grain = (hash2(over ? x : iu * 7 + y, over ? iv * 13 : y) - 0.5) * 0.09;
        // Inner bowl depth curvature
        const bowl = 0.20 + 0.42 * (1 - d * d) + 0.30 * stripProfile - 0.18 * (dy / ryB);
        // Dark seam directly between strips
        const seam = (over ? Math.min(fv, 1 - fv) : Math.min(fu, 1 - fu)) < 0.10;
        let val = bowl + grain + dither - (seam ? 0.28 : 0);
        if (d > 0.78) val -= 0.22 * ((d - 0.78) / 0.09); // inner rim shadow
        baseBuf[idx] = bRamp[clamp(Math.floor(val * (bRamp.length - 1)), 0, bRamp.length - 1)];
      }
    }
  }

  // 2. Mound of folded gray-brown wet soba noodles with glossy strands
  const ncx = 82, ncy = 72, rxN = 52, ryN = 39;

  // Ambient shadow cast onto bamboo basket directly beneath the noodle mound
  for (let y = 32; y < size - 18; y++) {
    for (let x = 14; x < size - 14; x++) {
      const idx = y * size + x;
      if (!occ[idx]) continue;
      const dSh = Math.hypot((x - (ncx + 3)) / (rxN + 5), (y - (ncy + 8)) / (ryN + 4));
      if (dSh < 1.0) {
        const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.15;
        if (dSh + dither < 0.96) baseBuf[idx] = dSh < 0.80 ? P.b0 : P.b1;
      }
    }
  }

  // Draw crisp layered curved soba ribbons back-to-front so they genuinely overlap!
  function drawStrandRibbon(points, halfW, shadeBias, wetGlint) {
    const segs = 90;
    const samplePt = (s) => {
      const t = s * (points.length - 1);
      const i = Math.min(points.length - 2, Math.floor(t));
      const f = t - i;
      const p0 = points[Math.max(0, i - 1)], p1 = points[i], p2 = points[i + 1], p3 = points[Math.min(points.length - 1, i + 2)];
      // Catmull-Rom
      const f2 = f * f, f3 = f2 * f;
      const x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * f + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * f2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * f3);
      const y = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * f + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * f2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * f3);
      return [x, y];
    };
    const pts = [];
    for (let k = 0; k <= segs; k++) pts.push(samplePt(k / segs));
    for (let k = 0; k < segs; k++) {
      const [x0, y0] = pts[k], [x1, y1] = pts[k + 1];
      const tx = x1 - x0, ty = y1 - y0;
      const tl = Math.hypot(tx, ty) || 1;
      const nx = -ty / tl, ny = tx / tl;
      // Draw rounded cross-section across perpendicular
      for (let step = -halfW - 1; step <= halfW + 1; step += 0.5) {
        const px = Math.round(x0 + nx * step);
        const py = Math.round(y0 + ny * step);
        if (px < 1 || px >= size - 1 || py < 1 || py >= size - 1) continue;
        const idx = py * size + px;
        if (Math.abs(step) > halfW) {
          // Dark noodle crease separator
          if (noodleMask[idx] || occ[idx]) baseBuf[idx] = P.n0;
          continue;
        }
        const rn = step / halfW; // -1..1 across noodle thickness
        const round = Math.sqrt(Math.max(0, 1 - rn * rn));
        const endFade = Math.sin((k / segs) * Math.PI);
        const litTop = (-ny * rn) * 0.25 + (-nx * rn) * 0.10;
        const dither = (bayer[py & 3][px & 3] / 16 - 0.5) * 0.06;
        let val = shadeBias + 0.34 * round + litTop + 0.10 * endFade + dither;
        // Subtle buckwheat husk specks
        if (hash2(px * 3, py * 3) > 0.94) val -= 0.18;
        let col = nRamp[clamp(Math.floor(val * (nRamp.length - 1)), 0, nRamp.length - 1)];
        if (wetGlint && Math.abs(rn + 0.25) < 0.25 && k > segs * 0.22 && k < segs * 0.58 && (k % 9) < 5) {
          col = P.n8;
        }
        baseBuf[idx] = col;
        occ[idx] = 1;
        noodleMask[idx] = 1;
      }
    }
  }

  // First fill solid mound core so there are zero background holes inside the noodle pile
  for (let y = 30; y < 118; y++) {
    for (let x = 24; x < 140; x++) {
      const u = (x - ncx) / rxN, v = (y - ncy) / ryN;
      const d = Math.hypot(u, v);
      if (d > 0.98) continue;
      const idx = y * size + x;
      occ[idx] = 1;
      noodleMask[idx] = 1;
      const val = clamp(0.18 + 0.22 * (1 - d * d) - 0.16 * v, 0, 1);
      baseBuf[idx] = nRamp[clamp(Math.floor(val * (nRamp.length - 1)), 0, nRamp.length - 1)];
    }
  }

  // Back-to-front folded soba arcs sweeping horizontally & gently arched like classic zaru soba
  const ribbons = [
    [[[38, 66], [62, 36], [100, 35], [126, 62]], 3.0, 0.24, false],
    [[[33, 74], [58, 42], [102, 41], [131, 70]], 3.2, 0.30, false],
    [[[32, 82], [58, 48], [104, 48], [132, 78]], 3.2, 0.36, true],
    [[[34, 88], [60, 56], [102, 55], [129, 86]], 3.2, 0.32, false],
    [[[40, 58], [72, 45], [110, 50], [126, 74]], 3.2, 0.42, true],
    [[[35, 78], [66, 60], [108, 61], [130, 84]], 3.4, 0.34, false],
    [[[38, 92], [68, 66], [104, 67], [126, 92]], 3.3, 0.38, true],
    [[[44, 64], [76, 52], [112, 58], [124, 82]], 3.2, 0.44, false],
    [[[42, 98], [70, 74], [102, 75], [122, 98]], 3.3, 0.36, true],
    [[[46, 52], [78, 39], [108, 44], [120, 62]], 3.2, 0.48, true],
    [[[48, 86], [76, 64], [104, 69], [119, 96]], 3.3, 0.44, false],
    [[[39, 84], [62, 68], [94, 72], [118, 102]], 3.2, 0.38, false],
    [[[52, 104], [78, 82], [104, 83], [118, 103]], 3.2, 0.35, true],
    [[[54, 72], [78, 56], [100, 60], [114, 86]], 3.2, 0.46, true],
    [[[48, 94], [76, 78], [100, 80], [114, 104]], 3.1, 0.40, false],
    [[[56, 60], [82, 46], [104, 52], [112, 70]], 3.0, 0.50, false],
    [[[58, 98], [82, 86], [102, 88], [112, 105]], 3.0, 0.34, false],
    [[[37, 94], [52, 78], [74, 84], [96, 106]], 3.0, 0.36, false],
    [[[68, 70], [88, 62], [106, 72], [116, 92]], 3.0, 0.48, true],
    [[[50, 101], [68, 88], [88, 92], [102, 107]], 3.0, 0.38, false]
  ];
  for (const [pts, hw, sh, wg] of ribbons) drawStrandRibbon(pts, hw, sh, wg);

  // Subtle rim highlight along top arch of noodles
  for (let x = 58; x < 108; x++) {
    for (let y = 32; y < 52; y++) {
      const idx = y * size + x;
      if (noodleMask[idx] && !noodleMask[idx - size]) {
        baseBuf[idx] = P.n0;
      }
    }
  }

  // Selective outline around entire dish
  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 118 ? P.outD : y < 52 ? P.outL : P.outM;
      }
    }
  }
  for (let y = 2; y < size - 2; y++) {
    for (let x = 2; x < size - 2; x++) {
      const i = y * size + x;
      if (!sprite[i] && y > 116 && occ[i - size] && !occ[i + size]) sprite[i] = P.outD;
    }
  }

  // Pre-build sliding front soba strand
  const strandW = 88, strandH = 34;
  const strandBuf = new Uint32Array(strandW * strandH);
  for (let k = 0; k <= 120; k++) {
    const s = k / 120;
    const bx = 6 + s * 76;
    const by = 8 + Math.sin(s * Math.PI) * 18;
    // Tangent for smooth round strand cross-section
    const ty = Math.cos(s * Math.PI) * Math.PI * 18;
    const tx = 76;
    const tl = Math.hypot(tx, ty);
    const nx = -ty / tl, ny = tx / tl;
    for (let r = -4.2; r <= 4.2; r += 0.4) {
      const px = Math.round(bx + nx * r), py = Math.round(by + ny * r);
      if (px < 0 || px >= strandW || py < 0 || py >= strandH) continue;
      if (Math.abs(r) > 3.1) { strandBuf[py * strandW + px] = P.n0; continue; }
      const rn = r / 3.1;
      const round = Math.sqrt(Math.max(0, 1 - rn * rn));
      let val = 0.34 + 0.44 * round + (ny * rn) * -0.18;
      let col = nRamp[clamp(Math.floor(val * (nRamp.length - 1)), 0, nRamp.length - 1)];
      if (s > 0.14 && s < 0.42 && Math.abs(rn + 0.25) < 0.28) col = P.n8;
      strandBuf[py * strandW + px] = col;
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }
  function shine(cx0, cy0, r) {
    for (let i = -r; i <= r; i++) {
      const col = Math.abs(i) <= Math.ceil(r * 0.5) ? P.wet : P.glare;
      plot(cx0 + i, cy0, col);
      plot(cx0, cy0 + i, col);
    }
    if (r >= 4) {
      plot(cx0 - 1, cy0 - 1, P.glare); plot(cx0 + 1, cy0 - 1, P.glare);
      plot(cx0 - 1, cy0 + 1, P.glare); plot(cx0 + 1, cy0 + 1, P.glare);
    }
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.set(sprite);
    const t = frame % 62;
    const slide = pulse(t, 3, 18, 25, 49);
    const baseOx = 38, baseOy = 82 + Math.round(slide * 8);
    for (let j = 0; j < strandH; j++) {
      const dx = Math.round((j - 4) * 0.22 * slide);
      const ty = baseOy + j;
      if (ty < 0 || ty >= size) continue;
      for (let i = 0; i < strandW; i++) {
        const col = strandBuf[j * strandW + i];
        if (!col) continue;
        const tx = baseOx + i + dx;
        if (tx >= 0 && tx < size) data[ty * size + tx] = col;
      }
    }
    // Glistening water glint gliding over the wet buckwheat noodles
    if (t < 34) {
      const gx = 42 + Math.round(t * 2.4);
      const gy = 60 + Math.round(8 * Math.sin(t * Math.PI / 17));
      const gr = Math.round(5.2 * Math.abs(Math.sin(t * 0.28)));
      if (gr >= 2) shine(gx, gy, gr);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return soba_hi;
},
function(){
const kamaboko_hi = (() => {
  // かまぼこ　12fps・44コマ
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
    outD: hex("#2d1127"), outM: hex("#541937"), outL: hex("#85254d"),
    p0: hex("#7c163a"), p1: hex("#a5214d"), p2: hex("#cc3465"),
    p3: hex("#e85282"), p4: hex("#fb769f"), p5: hex("#ffa0bd"),
    p6: hex("#ffc7d8"), p7: hex("#ffe6ee"), p8: hex("#fff8fa"),
    w0: hex("#c4b2ad"), w1: hex("#ddd0c8"), w2: hex("#efe5dc"),
    w3: hex("#f9f3ea"), w4: hex("#fffaf3"), w5: hex("#fffef9"),
    w6: hex("#ffffff"),
    warm: hex("#f2cda7"), warmL: hex("#fae1c4")
  };
  const pinkRamp = [P.p0, P.p1, P.p2, P.p3, P.p4, P.p5, P.p6, P.p7, P.p8];
  const whiteRamp = [P.w0, P.w1, P.w2, P.w3, P.w4, P.w5, P.w6];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const cx = 82, cy = 118;
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  // Arch slice dimensions: front cut face + extruded plump pink arch top/side receding slightly up-left
  const rxF = 55, ryF = 60;
  const offX = -10, offY = -12; // depth extrusion toward upper-left

  function inArch(dx, dy, rx, ry) {
    if (dy > 4) return false;
    const ny = Math.min(0, dy) / ry;
    const nx = dx / rx;
    return nx * nx + ny * ny <= 1.0;
  }

  for (let y = 26; y < 136; y++) {
    for (let x = 14; x < 150; x++) {
      const idx = y * size + x;
      const fx = x - (cx + 4);
      const fy = y - (cy - 2);
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.08;

      const onFront = inArch(fx, fy, rxF, ryF);
      // Side bevel extruded up-left to give a thick plump slice of kamaboko!
      let onBack = false;
      let depthT = 0;
      if (!onFront) {
        for (let s = 1; s <= 16; s++) {
          const t = s / 16;
          if (inArch(fx - offX * t, fy - offY * t, rxF, ryF)) {
            onBack = true;
            depthT = t;
            break;
          }
        }
      }

      if (!onFront && !onBack) continue;
      occ[idx] = 1;

      if (onBack) {
        // Thick glossy pink outer skin curving over the top arch!
        const sx = (fx - offX * depthT) / rxF;
        const sy = Math.min(0, fy - offY * depthT) / ryF;
        const ang = Math.atan2(sy, sx); // -PI..0
        // Brightest highlight on the upper-left curve
        const lit = clamp(0.46 + 0.42 * Math.sin(ang + Math.PI * 0.85) - 0.28 * depthT + dither, 0, 1);
        let col = pinkRamp[clamp(Math.floor(lit * (pinkRamp.length - 1)), 0, pinkRamp.length - 1)];
        // Glossy wet band running along the curved pink crest
        if (ang > -2.55 && ang < -1.85 && depthT > 0.16 && depthT < 0.72) {
          col = depthT > 0.28 && depthT < 0.52 ? P.p8 : P.p7;
        }
        // Subtle darker rim crease where pink wraps to bottom-right
        if (sx > 0.65 && sy > -0.35) col = P.p0;
        baseBuf[idx] = col;
      } else {
        const nx = fx / rxF;
        const ny = Math.min(0, fy) / ryF;
        const r = Math.hypot(nx, ny);
        const isPinkRim = r > 0.81 || fy > -2;
        if (isPinkRim && fy <= -2) {
          // Pink outer ring seen on the cut face
          const rimLit = clamp(0.42 - 0.30 * nx - 0.28 * ny + dither, 0, 1);
          let col = pinkRamp[clamp(Math.floor(rimLit * (pinkRamp.length - 1)), 0, pinkRamp.length - 1)];
          if (r > 0.96) col = nx < 0 ? P.p4 : P.p1;
          else if (nx < -0.25 && ny < -0.35 && r < 0.92 && r > 0.84) col = P.p7;
          baseBuf[idx] = col;
        } else if (fy > -2) {
          // Flat bottom beveled base (slightly warm toasted wood-board edge tone)
          const t = (fy + 2) / 6;
          if (t < 0.45) baseBuf[idx] = P.warmL;
          else if (t < 0.78) baseBuf[idx] = P.warm;
          else baseBuf[idx] = P.p1;
        } else {
          // Smooth silky springy white fish-cake cross section
          const dome = 1 - r * r * 0.22;
          const fine = (hash2(x, y) - 0.5) * 0.05;
          let val = 0.68 + 0.16 * dome - 0.14 * nx - 0.12 * ny + fine + dither;
          // Soft pink inner bleed where pink skin meets white paste
          if (r > 0.76) {
            baseBuf[idx] = (bayer[y & 3][x & 3] & 1) ? P.p6 : P.w3;
          } else {
            // Subtle glossy sheen oval on upper-left white face
            const sd = Math.hypot((nx + 0.24) / 0.30, (ny + 0.42) / 0.22);
            if (sd < 0.95) val += 0.22;
            // Subtle tiny air pores in fish paste
            const pore = hash2(x >> 1, y >> 1);
            if (pore > 0.985 && (x & 1) === 0 && (y & 1) === 0 && sd > 1.0) val -= 0.22;
            // Warm bounce reflection near the flat bottom edge
            if (fy > -11) val -= 0.10 * ((fy + 11) / 9);
            baseBuf[idx] = whiteRamp[clamp(Math.floor(val * (whiteRamp.length - 1)), 0, whiteRamp.length - 1)];
          }
        }
      }
    }
  }

  // Selective berry-plum outline
  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 116 ? P.outD : y < 60 ? P.outL : P.outM;
      }
    }
  }
  for (let y = 2; y < size - 2; y++) {
    for (let x = 2; x < size - 2; x++) {
      const i = y * size + x;
      if (!sprite[i] && y > 116 && occ[i - size] && !occ[i + size]) sprite[i] = P.outD;
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 44;
    const wobble = Math.sin(t * Math.PI / 17) * pulse(t, 0, 6, 12, 41);
    for (let y = 0; y < size; y++) {
      const shift = Math.round(Math.max(0, 120 - y) * 0.125 * wobble);
      const srcRow = y * size;
      const dstRow = y * size;
      for (let x = 0; x < size; x++) {
        const col = sprite[srcRow + x];
        if (!col) continue;
        const tx = x + shift;
        if (tx >= 0 && tx < size) data[dstRow + tx] = col;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return kamaboko_hi;
},
function(){
const porkbun_hi = (() => {
  // 肉まん　12fps・60コマ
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
    outD: hex("#321528"), outM: hex("#633e32"), outL: hex("#94705c"),
    d0: hex("#7d503a"), d1: hex("#a36f52"), d2: hex("#c49270"),
    d3: hex("#dfb695"), d4: hex("#efd4b8"), d5: hex("#f7e7cf"),
    d6: hex("#fcf2e1"), d7: hex("#fff9ee"), d8: hex("#fffef9"), d9: hex("#ffffff"),
    s0: hex("#c4ae9c"), s1: hex("#e3d4c2"), s2: hex("#f5ede0"), s3: hex("#fffef9")
  };
  const ramp = [P.d0, P.d1, P.d2, P.d3, P.d4, P.d5, P.d6, P.d7, P.d8, P.d9];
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

  const cx = 82, cy = 97;
  const rx = 60, ry = 49;
  const twistX = 81, twistY = 62;

  function bunRadius(ang) {
    // Slightly flattened wide bottom, softly puffed dome top
    const bottomFlat = Math.sin(ang) > 0.35 ? -0.10 * Math.pow((Math.sin(ang) - 0.35) / 0.65, 1.4) : 0;
    const tipBump = Math.sin(ang) < -0.82 ? 0.045 * Math.pow((-Math.sin(ang) - 0.82) / 0.18, 2) : 0;
    return 1 + bottomFlat + tipBump + 0.015 * Math.cos(ang * 3);
  }

  // Heightfield with radial twisted nikuman pleats at top center
  function heightField(x, y) {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const rMod = bunRadius(Math.atan2(v, u));
    const r = Math.hypot(u, v) / rMod;
    if (r > 1.03) return -1;

    let h = Math.sqrt(Math.max(0, 1 - r * r * 0.94));
    // Radial spiral pleats fanning from the pinched top apex
    const tx = (x - twistX) / 48;
    const ty = (y - twistY) / 36;
    const td = Math.hypot(tx, ty);
    if (td < 1.15) {
      const ang = Math.atan2(ty, tx);
      // Slight gentle swirl like hand-pinched nikuman
      const swirl = ang + td * 0.62;
      const pleats = 9;
      const w = Math.cos(swirl * pleats + 0.25 * (smoothNoise(x * 0.06, y * 0.06) - 0.5));
      const env = Math.exp(-Math.pow((td - 0.38) / 0.38, 2)) * clamp(td / 0.08, 0, 1);
      // Sharp creases between puffy rounded folds
      const crease = w < 0 ? Math.pow(-w, 1.45) * -0.14 : Math.pow(w, 0.72) * 0.095;
      h += crease * env;
      // Central pinched button dimple
      h -= 0.05 * Math.exp(-td * td / 0.016);
    }
    // Delicate steamed dough grain
    h += (smoothNoise(x * 0.14, y * 0.14) - 0.5) * 0.022;
    return h;
  }

  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  for (let y = 36; y < 150; y++) {
    for (let x = 16; x < 148; x++) {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const rMod = bunRadius(Math.atan2(v, u));
      const r = Math.hypot(u, v) / rMod;
      if (r > 1.0) continue;
      const idx = y * size + x;
      occ[idx] = 1;

      const eps = 2.0;
      const hC = heightField(x, y);
      const hx = (heightField(x + eps, y) - heightField(x - eps, y)) / (2 * eps) * 28;
      const hy = (heightField(x, y + eps) - heightField(x, y - eps)) / (2 * eps) * 28;
      const nl = Math.hypot(-hx, -hy, 1.0) || 1;
      const nx = -hx / nl, ny = -hy / nl, nz = 1.0 / nl;

      const diff = clamp(nx * -0.44 + ny * -0.58 + nz * 0.68, 0, 1);
      const ao = clamp(0.48 + 0.52 * hC, 0.25, 1.0);
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.05;
      let val = 0.26 + diff * 0.68 * ao + dither;
      // Soft pillowy warm underside shadow
      if (v > 0.42) val -= 0.22 * ((v - 0.42) / 0.52);
      // Slight dimple darkness inside pleated folds
      const td = Math.hypot((x - twistX) / 48, (y - twistY) / 36);
      if (td < 0.09) val -= 0.14;
      // Soft warm dough rim bounce at left/bottom
      if (r > 0.85 && v < 0.35) val += 0.04;
      // Tiny steamed pores
      if (hash2(x, y) > 0.965) val -= 0.09;

      baseBuf[idx] = ramp[clamp(Math.floor(val * (ramp.length - 1)), 0, ramp.length - 1)];
    }
  }

  // Selective warm brown-plum outline
  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 128 ? P.outD : y < 64 ? P.outL : P.outM;
      }
    }
  }
  for (let y = 2; y < size - 2; y++) {
    for (let x = 2; x < size - 2; x++) {
      const i = y * size + x;
      if (!sprite[i] && y > 128 && occ[i - size] && !occ[i + size]) sprite[i] = P.outD;
    }
  }

  function disk(cx0, cy0, r, col) {
    const xi = Math.round(cx0), yi = Math.round(cy0);
    for (let dy = -r; dy <= r; dy++) {
      const ty = yi + dy;
      if (ty < 0 || ty >= size) continue;
      const sp = Math.floor(Math.sqrt(r * r + r * 0.3 - dy * dy));
      for (let dx = -sp; dx <= sp; dx++) {
        const tx = xi + dx;
        if (tx >= 0 && tx < size) data[ty * size + tx] = col;
      }
    }
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  const baseLine = 136;

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 60;
    const fluff = pulse(t, 2, 17, 21, 39);
    const sx = 1 + 0.032 * fluff;
    const sy = 1 + 0.075 * fluff;

    for (let y = 28; y < 146; y++) {
      const srcY = Math.round(baseLine + (y - baseLine) / sy);
      if (srcY < 0 || srcY >= size) continue;
      const dstRow = y * size, srcRow = srcY * size;
      for (let x = 12; x < 152; x++) {
        const srcX = Math.round(cx + (x - cx) / sx);
        if (srcX < 0 || srcX >= size) continue;
        const col = sprite[srcRow + srcX];
        if (col) data[dstRow + x] = col;
      }
    }

    // Two delicate rising curling wisps of white steam
    for (const start of [5, 32]) {
      const age = t - start;
      const steam = pulse(age, 0, 8, 12, 26);
      if (steam < 0.22) continue;
      const bx = start < 20 ? 73 : 91;
      for (let k = 0; k < 24; k++) {
        const f = k / 23;
        const px = bx + Math.sin(age * 0.28 + f * 3.8) * (4 + f * 4);
        const py = 46 - k * 1.15 - age * 0.35;
        const rad = Math.max(1, Math.round(steam * (2.6 - Math.abs(f - 0.45) * 2.2)));
        disk(px + 1, py + 1, rad, P.s0);
      }
      for (let k = 0; k < 24; k++) {
        const f = k / 23;
        const px = bx + Math.sin(age * 0.28 + f * 3.8) * (4 + f * 4);
        const py = 46 - k * 1.15 - age * 0.35;
        const rad = Math.max(1, Math.round(steam * (2.3 - Math.abs(f - 0.45) * 2.0)));
        disk(px, py, rad, f > 0.65 ? P.s2 : P.s3);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return porkbun_hi;
},
function(){
const creambun_hi = (() => {
  // クリームパン　12fps・54コマ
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
    outD: hex("#2d1122"), outM: hex("#592218"), outL: hex("#853a1d"),
    b0: hex("#5e2414"), b1: hex("#823518"), b2: hex("#a6481a"),
    b3: hex("#c7601c"), b4: hex("#e27b1e"), b5: hex("#f59828"),
    b6: hex("#ffb538"), b7: hex("#ffd05c"), b8: hex("#ffe48c"),
    b9: hex("#fff3c2"), bA: hex("#fffbe3"),
    c0: hex("#9e550e"), c1: hex("#d48a14"), c2: hex("#f5be2a"),
    c3: hex("#ffdf59"), c4: hex("#fff29e"), c5: hex("#fffde3"),
    crumb: hex("#fbe1a8"), crumbD: hex("#d69648")
  };
  const breadRamp = [P.b0, P.b1, P.b2, P.b3, P.b4, P.b5, P.b6, P.b7, P.b8, P.b9, P.bA];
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

  // Classic plump Japanese glove-shaped cream pan with soft curving scalloped notches on the upper curve
  function ellipSDF(x, y, cx, cy, rx, ry) {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    return (Math.hypot(u, v) - 1.0) * Math.min(rx, ry);
  }
  function smin(a, b, k) {
    const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1);
    return b * (1 - h) + a * h - k * h * (1 - h);
  }

  // Smooth scalloped glove lobes (wider rounded body on lower-right, curved plump knuckles up-left)
  function lobeDist(x, y) {
    const palm = ellipSDF(x, y, 86, 94, 58, 39);
    const l1 = ellipSDF(x, y, 41, 86, 23, 27);
    const l2 = ellipSDF(x, y, 60, 62, 23, 24);
    const l3 = ellipSDF(x, y, 86, 54, 24, 23);
    const l4 = ellipSDF(x, y, 114, 62, 23, 24);
    let d = smin(palm, l1, 8);
    d = smin(d, l2, 7);
    d = smin(d, l3, 7);
    d = smin(d, l4, 7);
    return d;
  }

  // Precompute soft height & curved finger dimples (curved gentle indents, NOT harsh ruler lines!)
  const hBuf = new Float32Array(size * size);
  const dBuf = new Float32Array(size * size);
  const gBuf = new Float32Array(size * size);

  function segDist(px, py, ax, ay, bx, by) {
    const pax = px - ax, pay = py - ay;
    const bax = bx - ax, bay = by - ay;
    const t = clamp((pax * bax + pay * bay) / (bax * bax + bay * bay), 0, 1);
    return Math.hypot(pax - bax * t, pay - bay * t);
  }

  for (let y = 24; y < 142; y++) {
    for (let x = 12; x < 152; x++) {
      const idx = y * size + x;
      const d = lobeDist(x, y);
      dBuf[idx] = d;
      if (d > 4) continue;
      // Soft pillowy bun dome
      const dome = d < 0 ? Math.pow(Math.min(1, -d / 32), 0.56) : 0;
      // Three gentle short fan-shaped glove-knuckle dimples near the top curve
      const s1 = segDist(x, y, 49, 64, 59, 77);
      const s2 = segDist(x, y, 73, 47, 75, 65);
      const s3 = segDist(x, y, 99, 50, 96, 68);
      const c1 = Math.exp(-s1 * s1 / 14) * 0.14;
      const c2 = Math.exp(-s2 * s2 / 14) * 0.14;
      const c3 = Math.exp(-s3 * s3 / 14) * 0.14;
      // Soft peeking slit pocket at front-left crease
      const g = Math.max(c1, c2, c3);
      gBuf[idx] = g;
      const n = (smoothNoise(x * 0.10, y * 0.10) - 0.5) * 0.04;
      hBuf[idx] = dome - g + n;
    }
  }

  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  for (let y = 26; y < 140; y++) {
    for (let x = 14; x < 150; x++) {
      const idx = y * size + x;
      const d = dBuf[idx];
      if (d > 0) continue;
      occ[idx] = 1;

      const hx = (hBuf[idx + 2] - hBuf[idx - 2]) * 10.5;
      const hy = (hBuf[idx + size * 2] - hBuf[idx - size * 2]) * 10.5;
      const nl = Math.hypot(-hx, -hy, 1.0) || 1;
      const nx = -hx / nl, ny = -hy / nl, nz = 1.0 / nl;

      const diff = clamp(nx * -0.40 + ny * -0.56 + nz * 0.72, 0, 1);
      const hLen = Math.hypot(-0.32, -0.48, 0.81);
      const ndh = clamp((nx * -0.32 + ny * -0.48 + nz * 0.81) / hLen, 0, 1);
      const spec = Math.pow(ndh, 16);
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.06;

      // Golden glazed top fading down to soft lighter baked rim near the oven tray bottom
      const underPale = clamp((y - 98) / 34, 0, 1);
      let val = 0.28 + diff * 0.62 - gBuf[idx] * 1.4 + dither;
      if (y < 60 && d > -10) val -= 0.07;
      if (d > -4) val -= 0.14;
      // Soft glossy egg-wash highlights on each plump knuckle & main dome
      if (spec > 0.68 && y < 100 && gBuf[idx] < 0.04) val += 0.28;
      else if (spec > 0.44 && y < 108 && gBuf[idx] < 0.04) val += 0.14;
      if (underPale > 0.18 && d < -5) val += 0.20 * underPale;
      val += (smoothNoise(x * 0.13 + 3.1, y * 0.13 - 2.2) - 0.5) * 0.07;

      let col = breadRamp[clamp(Math.floor(val * (breadRamp.length - 1)), 0, breadRamp.length - 1)];
      if (gBuf[idx] > 0.115) col = P.b2;
      baseBuf[idx] = col;
    }
  }

  // Diagonal curved pastry pocket tucked along upper-left crease (avoids face pareidolia!)
  for (let y = 58; y < 86; y++) {
    for (let x = 30; x < 68; x++) {
      const lx = (x - 48) * 0.85 + (y - 72) * 0.52;
      const ly = -(x - 48) * 0.52 + (y - 72) * 0.85;
      const u = lx / 15;
      const dy = Math.abs(ly);
      if (Math.abs(u) < 0.96 && dy < 7.2 * (1 - u * u * 0.65)) {
        const idx = y * size + x;
        if (!occ[idx]) continue;
        if (dy < 3.4 * (1 - u * u * 0.65)) baseBuf[idx] = P.b1;
        else if (dy < 5.3 * (1 - u * u * 0.65)) baseBuf[idx] = P.crumbD;
        else baseBuf[idx] = P.crumb;
      }
    }
  }

  // Selective outline
  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 118 ? P.outD : y < 56 ? P.outL : P.outM;
      }
    }
  }
  for (let y = 2; y < size - 2; y++) {
    for (let x = 2; x < size - 2; x++) {
      const i = y * size + x;
      if (!sprite[i] && y > 118 && occ[i - size] && !occ[i + size]) sprite[i] = P.outD;
    }
  }

  // Pre-rendered smooth glossy yellow custard cream swirl peeking from the slit
  const cw = 34, ch = 22;
  const creamBuf = new Uint32Array(cw * ch);
  for (let j = 0; j < ch; j++) {
    for (let i = 0; i < cw; i++) {
      const dx = (i - 16.5) / 14.0;
      const dy = (j - 10.5) / 8.5;
      const bulge = dy > 0 ? 1 + 0.14 * Math.sin(dx * Math.PI) : 0.92;
      const d = Math.hypot(dx / bulge, dy);
      if (d > 1.15) continue;
      if (d > 0.96) { creamBuf[j * cw + i] = P.c0; continue; }
      if (Math.hypot(dx + 0.24, dy + 0.26) < 0.24) creamBuf[j * cw + i] = P.c5;
      else if (Math.hypot(dx + 0.16, dy + 0.20) < 0.44) creamBuf[j * cw + i] = P.c4;
      else if (d > 0.78 || dy > 0.48) creamBuf[j * cw + i] = P.c1;
      else if (dx + dy > 0.28) creamBuf[j * cw + i] = P.c2;
      else creamBuf[j * cw + i] = P.c3;
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.set(sprite);
    const t = frame % 54;
    const show = pulse(t, 3, 17, 21, 37);
    const sc = 0.62 + 0.54 * show;
    const dw = Math.round(cw * sc), dh = Math.round(ch * sc);
    const ox = 47, oy = 73 + Math.round(show * 4);
    for (let j = 0; j < dh; j++) {
      const sj = Math.min(ch - 1, Math.floor(j * ch / dh));
      const ty = oy - Math.floor(dh * 0.5) + j;
      if (ty < 0 || ty >= size) continue;
      for (let i = 0; i < dw; i++) {
        const si = Math.min(cw - 1, Math.floor(i * cw / dw));
        const col = creamBuf[sj * cw + si];
        if (!col) continue;
        const tx = ox - Math.floor(dw * 0.5) + i;
        if (tx >= 0 && tx < size) data[ty * size + tx] = col;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return creambun_hi;
},
function(){
const yokan_hi = (() => {
  // ようかん　12fps・48コマ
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
    outD: hex("#220718"), outM: hex("#3d0e23"), outL: hex("#611a34"),
    y0: hex("#2e091b"), y1: hex("#420e23"), y2: hex("#59152f"),
    y3: hex("#721f3a"), y4: hex("#8c2d46"), y5: hex("#a83e54"),
    y6: hex("#c25666"), y7: hex("#d97882"), y8: hex("#eba5a5"),
    sheen0: hex("#ffd5c2"), sheen1: hex("#ffecd4"), sheen2: hex("#ffffff")
  };
  const ramp = [P.y0, P.y1, P.y2, P.y3, P.y4, P.y5, P.y6, P.y7, P.y8];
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

  // Crisp moist rectangular block matching yokan_16bit (top face slanted back-right, front cut face left-front, narrow shaded side right!)
  const axX = 92, axY = 0;     // front horizontal width
  const bxX = 36, bxY = -36;   // depth receding back-right
  const hH = 66;               // tall block height
  const ox = 20, oy = 66;      // front-top-left corner

  function cross(ax, ay, bx, by) { return ax * by - ay * bx; }
  function inQuad(px, py, p0, p1, p2, p3) {
    const c1 = cross(p1[0] - p0[0], p1[1] - p0[1], px - p0[0], py - p0[1]);
    const c2 = cross(p2[0] - p1[0], p2[1] - p1[1], px - p1[0], py - p1[1]);
    const c3 = cross(p3[0] - p2[0], p3[1] - p2[1], px - p2[0], py - p2[1]);
    const c4 = cross(p0[0] - p3[0], p0[1] - p3[1], px - p3[0], py - p3[1]);
    return (c1 >= 0 && c2 >= 0 && c3 >= 0 && c4 >= 0) || (c1 <= 0 && c2 <= 0 && c3 <= 0 && c4 <= 0);
  }

  const FL = [ox, oy];
  const FR = [ox + axX, oy + axY];
  const BL = [ox + bxX, oy + bxY];
  const BR = [ox + axX + bxX, oy + axY + bxY];
  const FBL = [FL[0], FL[1] + hH];
  const FBR = [FR[0], FR[1] + hH];
  const BBR = [BR[0], BR[1] + hH];

  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);
  const faceMask = new Uint8Array(size * size); // 1=top, 2=front, 3=side

  for (let y = 20; y < 146; y++) {
    for (let x = 14; x < 154; x++) {
      const idx = y * size + x;
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.06;
      const bean = smoothNoise(x * 0.16, y * 0.16);
      const speck = hash2(x, y);

      if (inQuad(x, y, BL, BR, FR, FL)) {
        occ[idx] = 1;
        faceMask[idx] = 1;
        // Smooth moist agar-jelly top surface
        const u = ((x - FL[0]) - (y - FL[1]) * (bxX / bxY)) / axX;
        const v = (FL[1] - y) / (-bxY);
        let val = 0.54 + 0.12 * (1 - u) + 0.08 * (1 - v) + (bean - 0.5) * 0.08 + dither;
        // Glossy front-top bevel highlight
        if (v < 0.14) val += 0.24;
        if (u < 0.06) val += 0.14;
        if (v > 0.88 || u > 0.94) val -= 0.14;
        // Soft glossy translucent pooling sheen
        if (u > 0.10 && u < 0.36 && v > 0.16 && v < 0.72) val += 0.16;
        baseBuf[idx] = ramp[clamp(Math.floor(val * (ramp.length - 1)), 0, ramp.length - 1)];
      } else if (inQuad(x, y, FL, FR, FBR, FBL)) {
        occ[idx] = 1;
        faceMask[idx] = 2;
        // Front moist cut face showing subtle azuki bean paste marbling
        const u = (x - FL[0]) / axX;
        const v = (y - FL[1]) / hH;
        const marble = smoothNoise(u * 4.5 + 1.2, v * 5.0 - 0.8);
        let val = 0.44 - 0.12 * u - 0.16 * v + (marble - 0.5) * 0.18 + (bean - 0.5) * 0.10 + dither;
        // Subtle darker translucent vertical bands from knife cut
        val -= 0.04 * Math.sin(u * Math.PI * 5.0);
        // Tiny shiny red bean flecks caught on cut surface
        if (speck > 0.985) val += 0.22;
        if (speck < 0.025) val -= 0.18;
        // Crisp moist lip at very top edge
        if (v < 0.07) val += 0.28;
        // Left bevel highlight
        if (u < 0.04) val += 0.12;
        // Rich dark shadow near base
        if (v > 0.84) val -= 0.22 * ((v - 0.84) / 0.16);
        // Subtle right crease darkening next to side face
        if (u > 0.92) val -= 0.16 * ((u - 0.92) / 0.08);
        baseBuf[idx] = ramp[clamp(Math.floor(val * (ramp.length - 1)), 0, ramp.length - 1)];
      } else if (inQuad(x, y, FR, BR, BBR, FBR)) {
        occ[idx] = 1;
        faceMask[idx] = 3;
        // Right shaded side face
        const u = (x - FR[0]) / bxX;
        const v = (y - (FR[1] + u * bxY)) / hH;
        let val = 0.26 - 0.10 * u - 0.12 * v + (bean - 0.5) * 0.10 + dither;
        // Slight reflected light catching side bevel
        if (u < 0.16 && v < 0.85) val += 0.10;
        if (u > 0.25 && u < 0.52 && v > 0.15 && v < 0.65) val += 0.08;
        if (v > 0.82) val -= 0.16;
        baseBuf[idx] = ramp[clamp(Math.floor(val * (ramp.length - 1)), 0, ramp.length - 1)];
      }
    }
  }

  // Selective outline
  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 118 || x > 138 ? P.outD : y < 44 ? P.outL : P.outM;
      }
    }
  }
  for (let y = 2; y < size - 2; y++) {
    for (let x = 2; x < size - 2; x++) {
      const i = y * size + x;
      if (!sprite[i] && y > 118 && occ[i - size] && !occ[i + size]) sprite[i] = P.outD;
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;
    const shake = pulse(t, 1, 9, 13, 31) * Math.sin(t * Math.PI / 8);
    // Keep crisp corners while gently swaying horizontally from the base
    for (let y = 0; y < size; y++) {
      const shift = Math.round(Math.max(0, 128 - y) * shake * 0.055);
      const srcRow = y * size, dstRow = y * size;
      for (let x = 0; x < size; x++) {
        const col = sprite[srcRow + x];
        if (!col) continue;
        const tx = x + shift;
        if (tx >= 0 && tx < size) data[dstRow + tx] = col;
      }
    }
    // Travelling specular gloss sweep across the flat top surface
    const pos = t * 3.8 - 20;
    if (pos > -10 && pos < 150) {
      for (let y = 30; y <= 65; y++) {
        const shift = Math.round(Math.max(0, 128 - y) * shake * 0.055);
        for (let k = -4; k <= 4; k++) {
          const x = Math.round(pos + (65 - y) * 0.65) + k;
          if (x < 0 || x >= size) continue;
          if (faceMask[y * size + x] === 1) {
            const tx = x + shift;
            if (tx >= 0 && tx < size) {
              data[y * size + tx] = Math.abs(k) <= 1 ? P.sheen2 : Math.abs(k) <= 2 ? P.sheen1 : P.sheen0;
            }
          }
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return yokan_hi;
},
function(){
const flatbread_hi = (() => {
  // ナン　12fps・56コマ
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
    outD: hex("#321528"), outM: hex("#632b19"), outL: hex("#944920"),
    d0: hex("#592214"), d1: hex("#7c351a"), d2: hex("#a35020"),
    d3: hex("#c46d28"), d4: hex("#df8f38"), d5: hex("#f2b04d"),
    d6: hex("#fcce72"), d7: hex("#ffe29b"), d8: hex("#fff0c6"), d9: hex("#fff8df"),
    c0: hex("#3b1512"), c1: hex("#612618"), c2: hex("#8a3e1c"),
    but: hex("#fffbe8")
  };
  const ramp = [P.d0, P.d1, P.d2, P.d3, P.d4, P.d5, P.d6, P.d7, P.d8, P.d9];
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

  // Smooth plump teardrop naan tapering cleanly to the upper-right (centered, ~80% occupancy!)
  const cx = 82, cy = 83;
  const ang = -Math.PI * 0.25;
  const ca = Math.cos(ang), sa = Math.sin(ang);

  function naanDist(x, y) {
    const dx = x - cx, dy = y - cy;
    const t = (dx * ca + dy * sa) / 82; // -1 = rounded bottom-left, +1 = tapered upper-right tip
    const w = (-dx * sa + dy * ca);
    if (t <= -0.94 || t >= 0.96) return 2.0;
    const u = (t + 0.94) / 1.90; // 0..1
    // Wide plump belly near u=0.32, tapering smoothly to rounded point at u=1
    const env = Math.pow(Math.max(0, Math.sin(u * Math.PI)), 0.72);
    const taper = 1.0 - 0.54 * Math.pow(u, 1.35);
    const baseW = 76 * env * taper;
    if (baseW <= 1.0) return 2.0;
    const wob = 1.0 + 0.055 * Math.sin(u * 8.5 + 0.5) + 0.03 * Math.cos(u * 13.0 - 0.4);
    return Math.abs(w) / (baseW * wob);
  }

  // Blister spots (charred tandoor bubbles) placed organically inside the naan
  const blisters = [
    [104, 48, 11, 8], [78, 65, 13, 9], [56, 97, 13, 10],
    [95, 97, 11, 8], [42, 118, 9, 8], [122, 36, 7, 5],
    [65, 80, 6, 5], [82, 119, 9, 7], [112, 66, 8, 6]
  ];

  // Precompute coarse height buffer for fast normals & init speed (~12ms!)
  const hBuf = new Float32Array(size * size);
  const dBuf = new Float32Array(size * size);
  const texBuf = new Float32Array(size * size);

  for (let y = 14; y < 150; y++) {
    for (let x = 14; x < 150; x++) {
      const idx = y * size + x;
      const d = naanDist(x, y);
      dBuf[idx] = d;
      if (d > 1.06) { hBuf[idx] = 0; continue; }
      const tex = smoothNoise(x * 0.11 + 1.4, y * 0.11 - 2.1);
      texBuf[idx] = tex;
      const rim = Math.exp(-Math.pow((d - 0.78) / 0.22, 2)) * 0.36;
      const interior = Math.sqrt(Math.max(0, 1 - Math.min(1, d * d))) * 0.54;
      let h = rim + interior + (tex - 0.5) * 0.16;
      for (let k = 0; k < blisters.length; k++) {
        const b = blisters[k];
        const bdx = (x - b[0]) / b[2], bdy = (y - b[1]) / b[3];
        const b2 = bdx * bdx + bdy * bdy;
        if (b2 < 1.5) h += 0.24 * Math.exp(-b2 * 2.2);
      }
      hBuf[idx] = h;
    }
  }

  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  for (let y = 16; y < 148; y++) {
    for (let x = 16; x < 148; x++) {
      const idx = y * size + x;
      const d = dBuf[idx];
      if (d > 1.0) continue;
      occ[idx] = 1;

      const hx = (hBuf[idx + 2] - hBuf[idx - 2]) * 4.5;
      const hy = (hBuf[idx + size * 2] - hBuf[idx - size * 2]) * 4.5;
      const nl = Math.hypot(-hx, -hy, 1.0) || 1;
      const nx = -hx / nl, ny = -hy / nl, nz = 1.0 / nl;

      const diff = clamp(nx * -0.45 + ny * -0.55 + nz * 0.70, 0, 1);
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.06;
      const tex = texBuf[idx];

      let val = 0.44 + diff * 0.46 + (tex - 0.5) * 0.15 + dither;
      if (d > 0.86) val -= 0.24 * ((d - 0.86) / 0.14);
      // Warm ghee butter sheen along upper puffed belly
      if (nx < -0.14 && ny < -0.14 && tex > 0.58 && d < 0.84) val += 0.14;

      let col = ramp[clamp(Math.floor(val * (ramp.length - 1)), 0, ramp.length - 1)];

      // Tandoor blister char marks
      for (let k = 0; k < blisters.length; k++) {
        const b = blisters[k];
        const bdx = (x - b[0]) / b[2], bdy = (y - b[1]) / b[3];
        if (Math.abs(bdx) > 1.2 || Math.abs(bdy) > 1.2) continue;
        const nb = Math.hypot(bdx, bdy) + (smoothNoise(x * 0.23, y * 0.23) - 0.5) * 0.32;
        if (nb < 0.44) col = P.c0;
        else if (nb < 0.68) col = P.c1;
        else if (nb < 0.90) col = P.c2;
      }
      baseBuf[idx] = col;
    }
  }

  // Selective outline
  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 118 ? P.outD : y < 56 ? P.outL : P.outM;
      }
    }
  }
  for (let y = 2; y < size - 2; y++) {
    for (let x = 2; x < size - 2; x++) {
      const i = y * size + x;
      if (!sprite[i] && y > 118 && occ[i - size] && !occ[i + size]) sprite[i] = P.outD;
    }
  }

  function drawPuff(px, py, rx, ry, lift) {
    if (lift <= 0.05) return;
    const w = Math.ceil(rx * (0.85 + 0.35 * lift));
    const h = Math.ceil(ry * (0.82 + 0.42 * lift));
    for (let dy = -h - 1; dy <= h + 1; dy++) {
      const ty = Math.round(py + dy - lift * 3);
      if (ty < 0 || ty >= size) continue;
      for (let dx = -w - 1; dx <= w + 1; dx++) {
        const tx = Math.round(px + dx);
        if (tx < 0 || tx >= size) continue;
        if (!occ[ty * size + tx]) continue;
        const d = Math.hypot(dx / w, dy / h);
        if (d > 1.05) continue;
        const u = dx / w, v = dy / h;
        const dome = Math.sqrt(Math.max(0, 1 - Math.min(1, d * d)));
        const val = clamp(0.45 + 0.48 * dome - 0.14 * u - 0.18 * v, 0, 1);
        let col = ramp[clamp(Math.floor(val * (ramp.length - 1)), 0, ramp.length - 1)];
        if (d > 0.88 && v > 0.2) col = P.d2;
        else if (Math.hypot(u + 0.22, v + 0.28) < 0.26 && lift > 0.45) col = P.but;
        else if (Math.hypot(u + 0.08, v + 0.05) < 0.34 && px < 80) col = P.c1;
        data[ty * size + tx] = col;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.set(sprite);
    const t = frame % 56;
    const dough = pulse(t, 1, 13, 20, 32);
    const edge = pulse(t, 15, 27, 33, 48);
    drawPuff(73, 86, 17, 13, dough);
    drawPuff(90, 114, 15, 10, edge);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return flatbread_hi;
}
]);
