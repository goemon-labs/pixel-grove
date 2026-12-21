window.pixelBatch("1931-hi",[
function(){
const liver_hi = (() => {
  // 肝臓　12fps・54コマ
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
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, v, d) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (d - 0.5) * 0.4), 0, ramp.length - 1)];
  }

  const outD = hex("#241224"), outM = hex("#47172d");
  const liverR = [hex("#451226"), hex("#631830"), hex("#852034"), hex("#aa313b"), hex("#cc4b48"), hex("#e86f5b"), hex("#ffa082"), hex("#ffccb4")];
  const ligR = [hex("#7a5b55"), hex("#b58b6f"), hex("#e3be91"), hex("#fff0c7")];
  const bileR = [hex("#0f362c"), hex("#155e3b"), hex("#268f43"), hex("#58c74a"), hex("#a6ed5c"), hex("#edff9e")];

  // Small pear-shaped lime-green gallbladder tucked beneath right lobe
  const gw = 38, gh = 44;
  const gBuf = new Uint32Array(gw * gh);
  const gOcc = new Uint8Array(gw * gh);
  for (let j = 2; j < gh - 2; j++) {
    const v = (j - 2) / (gh - 4);
    const rx = 5 + Math.sin(Math.pow(v, 0.72) * Math.PI) * 11;
    for (let i = 2; i < gw - 2; i++) {
      const dx = i - 19;
      if (Math.abs(dx) > rx) continue;
      const idx = j * gw + i;
      gOcc[idx] = 1;
      const u = dx / rx;
      const dome = Math.sqrt(Math.max(0, 1 - u * u * 0.8));
      const spec = Math.exp(-((u + 0.32) ** 2 + (v - 0.48) ** 2) * 11);
      gBuf[idx] = pick(bileR, clamp(0.24 + 0.48 * dome + 0.36 * spec - v * 0.14, 0, 1), bayer[j & 3][i & 3] / 16);
    }
  }
  const bileSprite = new Uint32Array(gw * gh);
  for (let j = 1; j < gh - 1; j++) {
    for (let i = 1; i < gw - 1; i++) {
      const idx = j * gw + i;
      if (gOcc[idx]) { bileSprite[idx] = gBuf[idx]; continue; }
      if (gOcc[idx - 1] || gOcc[idx + 1] || gOcc[idx - gw] || gOcc[idx + gw]) bileSprite[idx] = outD;
    }
  }

  // Smooth plump anatomical liver silhouette (large right lobe left, tapering left lobe right)
  const lw = 140, lh = 104;
  const lBuf = new Uint32Array(lw * lh);
  const lOcc = new Uint8Array(lw * lh);

  for (let j = 2; j < lh - 2; j++) {
    for (let i = 2; i < lw - 2; i++) {
      const u = (i - 70) / 64; // -1..1
      const v = (j - 52) / 48; // -1..1
      // Combine plump broad right dome lobe + sweeping tapered left triangular wedge
      const dRight = Math.hypot((u + 0.36) / 0.62, (v - 0.04) / 0.90);
      const dMid = Math.hypot((u - 0.08) / 0.56, (v + 0.24) / 0.62);
      const slopeLine = v - (0.36 - u * 0.88); // diagonal lower edge sweeping upward-right
      const inLeft = u >= -0.05 && u <= 0.96 && v >= -0.78 && slopeLine < 0 && Math.hypot((u - 0.10) / 0.88, (v + 0.42) / 0.56) <= 1.05;
      if (dRight > 1.0 && dMid > 1.0 && !inLeft) continue;
      // Clean soft indentation under falciform ligament notch
      if (u > 0.02 && u < 0.16 && v > 0.26) continue;

      const idx = j * lw + i;
      lOcc[idx] = 1;
      const dither = bayer[j & 3][i & 3] / 16;

      // Smooth pillowed organ volume shading
      const dom = clamp(1 - Math.min(dRight, dMid) * 0.62, 0, 1);
      const spec1 = Math.exp(-((u + 0.48) ** 2 * 3.8 + (v + 0.38) ** 2 * 4.5));
      const spec2 = Math.exp(-((u - 0.34) ** 2 * 5.0 + (v + 0.44) ** 2 * 6.0));
      let val = 0.20 + 0.42 * dom + 0.38 * spec1 + 0.22 * spec2 - v * 0.22 - u * 0.08;
      // Glossy specular catchlight streaks matching moist organ surface
      if (Math.hypot((u + 0.54) * 2.4, (v + 0.36) * 3.4) < 0.32) val += 0.24;
      if (v > 0.55) val -= 0.18;

      // Crisp pale falciform ligament dividing right & left lobes
      const ligX = 0.09 + (v + 0.8) * 0.04 + Math.sin(v * 3.5) * 0.02;
      const ligDist = Math.abs(u - ligX);
      if (ligDist < 0.055 && v > -0.82 && v < 0.34) {
        if (ligDist > 0.036) lBuf[idx] = liverR[1];
        else lBuf[idx] = pick(ligR, clamp(0.72 - (u - ligX) * 8 - v * 0.16, 0, 1), dither);
        continue;
      }
      lBuf[idx] = pick(liverR, clamp(val, 0, 1), dither);
    }
  }
  const liverSprite = new Uint32Array(lw * lh);
  for (let j = 1; j < lh - 1; j++) {
    for (let i = 1; i < lw - 1; i++) {
      const idx = j * lw + i;
      if (lOcc[idx]) { liverSprite[idx] = lBuf[idx]; continue; }
      if (lOcc[idx - 1] || lOcc[idx + 1] || lOcc[idx - lw] || lOcc[idx + lw]) {
        liverSprite[idx] = j > 58 ? outD : outM;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 54;
    const breath = (1 - Math.cos(t * Math.PI / 27)) * 0.5;
    const lower = Math.round(5.5 * breath);

    // 1. Green gallbladder subtly bobbing beneath lower notch
    const gx = 54 - Math.round(2 * breath);
    const gy = 86 + lower + Math.round(2.5 * breath);
    for (let j = 0; j < gh; j++) {
      const ty = gy + j;
      for (let i = 0; i < gw; i++) {
        const col = bileSprite[j * gw + i];
        if (col) data[ty * size + gx + i] = col;
      }
    }

    // 2. Plump liver gently expanding lower margin with breathing
    const sy = 1.0 + 0.048 * breath;
    const dh = Math.round(lh * sy);
    const ox = 12;
    const oy = 26 + lower;
    for (let j = 0; j < dh; j++) {
      const sj = Math.min(lh - 1, Math.floor(j * lh / dh));
      const ty = oy + j;
      if (ty < 0 || ty >= size) continue;
      for (let i = 0; i < lw; i++) {
        const col = liverSprite[sj * lw + i];
        if (col) data[ty * size + ox + i] = col;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return liver_hi;
},
function(){
const kidneys_hi = (() => {
  // 腎臓　12fps・40コマ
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
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, v, d) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (d - 0.5) * 0.4), 0, ramp.length - 1)];
  }

  const outD = hex("#241224"), outM = hex("#47172d");
  const kidR = [hex("#4d0d24"), hex("#781430"), hex("#a61c35"), hex("#d42c3b"), hex("#f04c4a"), hex("#ff8875"), hex("#ffc7ba"), hex("#fff2ef")];
  const veinR = [hex("#102252"), hex("#154399"), hex("#1874d6"), hex("#47b2fc"), hex("#a6e8ff")];
  const tubeR = [hex("#8a4f24"), hex("#c77e36"), hex("#f0ab58"), hex("#ffd98a"), hex("#fff4c7")];

  // Center vascular trunk (red renal artery, blue renal vein, cream ureters)
  const vw = 104, vh = 122;
  const vBuf = new Uint32Array(vw * vh);
  const vOcc = new Uint8Array(vw * vh);
  const vcx = 52;

  function paintTube(pts, r, ramp) {
    const segs = 70;
    for (let k = 0; k <= segs; k++) {
      const t = (k / segs) * (pts.length - 1);
      const i0 = Math.min(pts.length - 2, Math.floor(t));
      const f = t - i0;
      const px = pts[i0][0] + (pts[i0 + 1][0] - pts[i0][0]) * f;
      const py = pts[i0][1] + (pts[i0 + 1][1] - pts[i0][1]) * f;
      const ri = Math.ceil(r + 1);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > r) continue;
          const tx = Math.round(px + dx), ty = Math.round(py + dy);
          if (tx < 2 || tx >= vw - 2 || ty < 2 || ty >= vh - 2) continue;
          const idx = ty * vw + tx;
          vOcc[idx] = 1;
          const shade = 0.28 + 0.56 * Math.sqrt(Math.max(0, 1 - (d / r) * (d / r))) - (dx / r) * 0.20 - (dy / r) * 0.16;
          vBuf[idx] = pick(ramp, clamp(shade, 0, 1), bayer[ty & 3][tx & 3] / 16);
        }
      }
    }
  }
  // Slender descending cream-yellow ureters
  paintTube([[32, 56], [42, 74], [40, 114]], 4.0, tubeR);
  paintTube([[72, 56], [62, 74], [64, 114]], 4.0, tubeR);
  // Blue renal vein branches curving upward to center
  paintTube([[22, 48], [46, 52], [46, 18]], 5.5, veinR);
  paintTube([[82, 48], [58, 52], [58, 18]], 5.5, veinR);
  // Red renal artery branches curving down from center
  paintTube([[26, 39], [48, 36], [48, 10]], 4.6, kidR);
  paintTube([[78, 39], [56, 36], [56, 10]], 4.6, kidR);

  const vesselSprite = new Uint32Array(vw * vh);
  for (let j = 1; j < vh - 1; j++) {
    for (let i = 1; i < vw - 1; i++) {
      const idx = j * vw + i;
      if (vOcc[idx]) { vesselSprite[idx] = vBuf[idx]; continue; }
      if (vOcc[idx - 1] || vOcc[idx + 1] || vOcc[idx - vw] || vOcc[idx + vw]) vesselSprite[idx] = outD;
    }
  }

  // Plump glossy crimson bean-shaped kidney lobe builder
  function buildKidney(isRight) {
    const kw = 62, kh = 96;
    const buf = new Uint32Array(kw * kh);
    const occ = new Uint8Array(kw * kh);
    const sign = isRight ? 1 : -1;
    for (let j = 2; j < kh - 2; j++) {
      for (let i = 2; i < kw - 2; i++) {
        // Bean shape: convex outer curve + concave inner hilum notch
        const u = ((i - 31) / 24) * sign; // +1 outer edge, -1 inner notch
        const v = (j - 48) / 41;
        const bend = u - 0.30 * (1 - v * v);
        const d = Math.hypot(bend / 0.88, v);
        const notch = Math.hypot((u + 0.52) / 0.44, v / 0.38);
        if (d > 1.0 || notch < 0.72) continue;
        const idx = j * kw + i;
        occ[idx] = 1;
        const dither = bayer[j & 3][i & 3] / 16;
        const z = Math.sqrt(Math.max(0, 1 - Math.min(1, d * d) * 0.82));
        const spec = Math.exp(-(((u * sign) + 0.25) ** 2 * 3.8 + (v + 0.45) ** 2 * 5.2));
        let val = 0.22 + 0.44 * z + 0.40 * spec - v * 0.16;
        if (u < -0.15 && Math.abs(v) < 0.4) val -= 0.18;
        if (d > 0.86) val -= 0.14;
        buf[idx] = pick(kidR, clamp(val, 0, 1), dither);
      }
    }
    const spr = new Uint32Array(kw * kh);
    for (let j = 1; j < kh - 1; j++) {
      for (let i = 1; i < kw - 1; i++) {
        const idx = j * kw + i;
        if (occ[idx]) { spr[idx] = buf[idx]; continue; }
        if (occ[idx - 1] || occ[idx + 1] || occ[idx - kw] || occ[idx + kw]) {
          spr[idx] = j > 58 ? outD : outM;
        }
      }
    }
    return { kw, kh, spr };
  }

  const leftKid = buildKidney(false);
  const rightKid = buildKidney(true);

  function blitScale(spr, sw, sh, cx0, cy0, sx, sy) {
    const dw = Math.round(sw * sx), dh = Math.round(sh * sy);
    const ox = cx0 - Math.floor(dw / 2), oy = cy0 - Math.floor(dh / 2);
    for (let j = 0; j < dh; j++) {
      const sj = Math.min(sh - 1, Math.floor(j * sh / dh));
      const ty = oy + j;
      if (ty < 0 || ty >= size) continue;
      for (let i = 0; i < dw; i++) {
        const si = Math.min(sw - 1, Math.floor(i * sw / dw));
        const col = spr[sj * sw + si];
        if (col && ox + i >= 0 && ox + i < size) data[ty * size + ox + i] = col;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 40;
    const beat = pulse(t, 5, 12, 14, 20) + 0.65 * pulse(t, 19, 23, 25, 31);

    blitScale(vesselSprite, vw, vh, 82, 86, 1.0, 1.0 + 0.048 * beat);
    blitScale(leftKid.spr, leftKid.kw, leftKid.kh, 44, 72, 1.0 + 0.08 * beat, 1.0 + 0.06 * beat);
    blitScale(rightKid.spr, rightKid.kw, rightKid.kh, 120, 72, 1.0 + 0.08 * beat, 1.0 + 0.06 * beat);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return kidneys_hi;
},
function(){
const nose_hi = (() => {
  // 鼻　12fps・42コマ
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
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, v, d) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (d - 0.5) * 0.4), 0, ramp.length - 1)];
  }

  const outD = hex("#3a1b2c"), outM = hex("#612a36"), outL = hex("#8a413b");
  const skinR = [hex("#5c242c"), hex("#873938"), hex("#b55746"), hex("#dc7c5e"), hex("#f2a37d"), hex("#ffc69c"), hex("#ffe2be"), hex("#fff5e0")];
  const blushR = [hex("#c95a50"), hex("#e87d68"), hex("#ffa68a")];
  const cavR = [hex("#1f0d1b"), hex("#361826"), hex("#542430")];

  // Pre-build right-facing nose bridge + tip silhouette (110x132)
  const nw = 110, nh = 132;
  const nBuf = new Uint32Array(nw * nh);
  const nOcc = new Uint8Array(nw * nh);

  for (let j = 6; j < nh - 6; j++) {
    const v = (j - 6) / (nh - 12); // 0=top bridge, 1=bottom base
    // Graceful curved human nose profile facing right, softly rounded top brow root
    let leftX = 28 - Math.sin(v * Math.PI * 0.7) * 6;
    let rightX;
    if (v < 0.08) {
      const tt = v / 0.08;
      leftX = 34 - tt * 6;
      rightX = 40 + tt * 6;
    } else if (v < 0.70) {
      rightX = 46 + Math.pow((v - 0.08) / 0.62, 1.32) * 44;
    } else if (v < 0.88) {
      // Plump rounded nasal tip curve
      const tt = (v - 0.70) / 0.18;
      rightX = 90 + Math.sin(tt * Math.PI) * 9 - tt * 10;
    } else {
      // Curves smoothly inward beneath tip to base
      const tt = (v - 0.88) / 0.12;
      rightX = 80 - tt * 36;
      leftX = 26 + tt * 14;
    }
    if (v > 0.94) continue;
    for (let i = Math.round(leftX); i <= Math.round(rightX); i++) {
      if (i < 2 || i >= nw - 2) continue;
      const idx = j * nw + i;
      nOcc[idx] = 1;
      const u = (i - leftX) / Math.max(1, rightX - leftX);
      const dither = bayer[j & 3][i & 3] / 16;
      // Softly sculpted nose plane shading (bright bridge ridge, warm rosy tip, gentle side slope shadow)
      let val = 0.36 + Math.pow(u, 0.75) * 0.44 - Math.max(0, v - 0.72) * 0.95;
      // Glossy bridge highlight streak
      if (u > 0.70 && u < 0.92 && v < 0.76) val += 0.20;
      // Soft rosy tint on plump nose tip
      const tipD = Math.hypot((i - 78) / 18, (j - 90) / 16);
      if (tipD < 1.0) {
        if (Math.hypot((i - 81) / 8, (j - 84) / 7) < 1.0) val += 0.26;
        else {
          nBuf[idx] = pick(blushR, clamp(0.45 + (1 - tipD) * 0.45, 0, 1), dither);
          continue;
        }
      }
      if (v > 0.80) val -= 0.16;
      nBuf[idx] = pick(skinR, clamp(val, 0, 1), dither);
    }
  }
  const bridgeSprite = new Uint32Array(nw * nh);
  for (let j = 1; j < nh - 1; j++) {
    for (let i = 1; i < nw - 1; i++) {
      const idx = j * nw + i;
      if (nOcc[idx]) { bridgeSprite[idx] = nBuf[idx]; continue; }
      if (nOcc[idx - 1] || nOcc[idx + 1] || nOcc[idx - nw] || nOcc[idx + nw]) {
        bridgeSprite[idx] = j > 94 ? outD : i > 58 ? outL : outM;
      }
    }
  }

  // Separate flared nostril wing (ala) & dark curved nostril hole that expands twice on inhale
  const ww = 64, wh = 54;
  const wBuf = new Uint32Array(ww * wh);
  const wOcc = new Uint8Array(ww * wh);
  for (let j = 4; j < wh - 4; j++) {
    for (let i = 4; i < ww - 4; i++) {
      const dx = (i - 30) / 24, dy = (j - 26) / 18;
      const d = Math.hypot(dx, dy);
      if (d > 1.0) continue;
      const idx = j * ww + i;
      wOcc[idx] = 1;
      const dither = bayer[j & 3][i & 3] / 16;
      // Dark curved teardrop nostril opening nestled beneath wing rim
      const nd = Math.hypot((i - 36) / 14, (j - 34) / 7.5);
      if (nd <= 1.0 && j > 28) {
        wBuf[idx] = pick(cavR, clamp(nd * 0.45, 0, 1), dither);
        continue;
      }
      const dome = Math.sqrt(Math.max(0, 1 - d * d * 0.78));
      let val = 0.28 + 0.48 * dome + dx * 0.14 - dy * 0.18;
      if (Math.hypot((i - 22) / 9, (j - 20) / 7) < 1.0) val += 0.24;
      // Curved crease outlining nostril wing on left side
      if (dx < -0.55 && Math.abs(dy) < 0.72) val -= 0.26;
      wBuf[idx] = pick(skinR, clamp(val, 0, 1), dither);
    }
  }
  const wingSprite = new Uint32Array(ww * wh);
  for (let j = 1; j < wh - 1; j++) {
    for (let i = 1; i < ww - 1; i++) {
      const idx = j * ww + i;
      if (wOcc[idx]) { wingSprite[idx] = wBuf[idx]; continue; }
      if (wOcc[idx - 1] || wOcc[idx + 1] || wOcc[idx - ww] || wOcc[idx + ww]) {
        wingSprite[idx] = i < 18 || j > 30 ? outM : outL;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 42;
    const inhale = pulse(t, 3, 11, 14, 19) + pulse(t, 20, 25, 27, 34);

    // 1. Nose bridge slightly lifts/shortens on breath
    const bSy = 1.0 - 0.03 * inhale;
    const dhB = Math.round(nh * bSy);
    const oxB = 26, oyB = 18;
    for (let j = 0; j < dhB; j++) {
      const sj = Math.min(nh - 1, Math.floor(j * nh / dhB));
      const ty = oyB + j;
      for (let i = 0; i < nw; i++) {
        const col = bridgeSprite[sj * nw + i];
        if (col) data[ty * size + oxB + i] = col;
      }
    }

    // 2. Plump nostril wing gently flaring outward twice
    const wSx = 1.0 + 0.14 * inhale;
    const wSy = 1.0 + 0.09 * inhale;
    const dwW = Math.round(ww * wSx), dhW = Math.round(wh * wSy);
    const oxW = 46 - Math.floor((dwW - ww) * 0.5);
    const oyW = 86 - Math.round(3.5 * inhale);
    for (let j = 0; j < dhW; j++) {
      const sj = Math.min(wh - 1, Math.floor(j * wh / dhW));
      const ty = oyW + j;
      if (ty < 0 || ty >= size) continue;
      for (let i = 0; i < dwW; i++) {
        const si = Math.min(ww - 1, Math.floor(i * ww / dwW));
        const col = wingSprite[sj * ww + si];
        if (col && oxW + i >= 0 && oxW + i < size) data[ty * size + oxW + i] = col;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return nose_hi;
},
function(){
const lips_hi = (() => {
  // 唇　12fps・46コマ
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
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, v, d) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (d - 0.5) * 0.4), 0, ramp.length - 1)];
  }

  const outD = hex("#3b132b"), outM = hex("#611738");
  const lipR = [hex("#59102c"), hex("#87143b"), hex("#b8204b"), hex("#e33c62"), hex("#fc6580"), hex("#ff96a8"), hex("#ffcad4"), hex("#fff5f7")];
  const mouthR = [hex("#24091a"), hex("#471026"), hex("#6e1a36")];
  const toothR = [hex("#8a95b8"), hex("#b8cbe3"), hex("#e4f0fc"), hex("#fffefa")];

  // Pre-build sculpted upper lip (Cupid's bow) and lush lower lip buffers
  const lw = 136, lh = 56;
  const upBuf = new Uint32Array(lw * lh), upOcc = new Uint8Array(lw * lh);
  const loBuf = new Uint32Array(lw * lh), loOcc = new Uint8Array(lw * lh);

  for (let j = 2; j < lh - 2; j++) {
    for (let i = 2; i < lw - 2; i++) {
      const u = (i - 68) / 62; // -1..1
      const au = Math.abs(u);
      if (au > 1.0) continue;
      const dither = bayer[j & 3][i & 3] / 16;

      // Upper lip with classic double-arch Cupid's bow
      const bow = 10 + Math.pow(au, 1.4) * 32 - Math.exp(-Math.pow((au - 0.30) / 0.24, 2)) * 12;
      const uBot = 46 - Math.pow(au, 1.8) * 6 + Math.exp(-Math.pow(au / 0.16, 2)) * 3;
      if (j >= bow && j <= uBot) {
        const idx = j * lw + i;
        upOcc[idx] = 1;
        const t = (j - bow) / Math.max(1, uBot - bow);
        let v = 0.28 + Math.sin(t * Math.PI) * 0.44 - au * 0.18;
        // Soft glossy Cupid's bow highlight peaks
        const hi = Math.exp(-Math.pow((au - 0.28) * 4.5, 2) - Math.pow((t - 0.32) * 3.8, 2));
        v += hi * 0.34;
        if (t > 0.80) v -= 0.22;
        upBuf[idx] = pick(lipR, clamp(v, 0, 1), dither);
      }

      // Lush plump rounded lower lip
      const lTop = 8 + Math.pow(au, 1.8) * 2;
      const lBot = 48 - Math.pow(au, 1.85) * 38;
      if (j >= lTop && j <= lBot) {
        const idx = j * lw + i;
        loOcc[idx] = 1;
        const t = (j - lTop) / Math.max(1, lBot - lTop);
        let v = 0.24 + Math.sin(t * Math.PI) * 0.48 - au * 0.16;
        // Lush wet vertical crease sheen & bright pillowy center highlight
        const spec = Math.exp(-Math.pow((u + 0.08) * 2.8, 2) - Math.pow((t - 0.42) * 3.2, 2));
        v += spec * 0.42;
        // Delicate vertical lip texture lines
        if (t > 0.15 && t < 0.78 && Math.abs(u) < 0.72) {
          v += Math.sin(u * 26) * 0.04;
        }
        if (t > 0.82) v -= 0.24;
        loBuf[idx] = pick(lipR, clamp(v, 0, 1), dither);
      }
    }
  }

  function outlineLip(buf, occ) {
    const out = new Uint32Array(lw * lh);
    for (let j = 1; j < lh - 1; j++) {
      for (let i = 1; i < lw - 1; i++) {
        const idx = j * lw + i;
        if (occ[idx]) { out[idx] = buf[idx]; continue; }
        if (occ[idx - 1] || occ[idx + 1] || occ[idx - lw] || occ[idx + lw]) {
          out[idx] = j > 32 ? outD : outM;
        }
      }
    }
    return out;
  }
  const upperSprite = outlineLip(upBuf, upOcc);
  const lowerSprite = outlineLip(loBuf, loOcc);

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 46;
    const purse = pulse(t, 0, 7, 9, 15);
    const speak = pulse(t, 12, 20, 23, 34);
    const wScale = 1.0 - 0.22 * purse - 0.06 * speak;
    const halfW = Math.round(68 * wScale);

    // 1. Interior dark mouth cavity + gleaming upper front teeth visible when lips part
    if (speak > 0.04) {
      const openHalfH = Math.round(24 * speak + 6);
      for (let dx = -halfW + 10; dx <= halfW - 10; dx++) {
        const u = dx / Math.max(1, halfW - 10);
        const hLoc = Math.round(openHalfH * (1 - u * u));
        const topTooth = 78 - hLoc;
        const teethEnd = topTooth + Math.round(hLoc * 0.85) + 4;
        for (let dy = -hLoc; dy <= hLoc; dy++) {
          const tx = 82 + dx, ty = 80 + dy;
          if (ty >= topTooth && ty <= Math.min(82, teethEnd) && Math.abs(u) < 0.68 && speak > 0.15) {
            const sep = Math.abs(dx) < 1 || Math.abs(Math.abs(dx) - 16) < 1;
            const tv = sep ? 0.30 : clamp(0.98 - (ty - topTooth) * 0.025 - Math.abs(u) * 0.22, 0, 1);
            data[ty * size + tx] = pick(toothR, tv, bayer[ty & 3][tx & 3] / 16);
          } else {
            const mv = clamp(0.16 + ((dy + hLoc) / Math.max(1, hLoc * 2)) * 0.50, 0, 1);
            data[ty * size + tx] = pick(mouthR, mv, bayer[ty & 3][tx & 3] / 16);
          }
        }
      }
    }

    // 2. Sculpted upper & lower lips bowing smoothly apart
    for (let dx = -halfW; dx <= halfW; dx++) {
      const u = dx / Math.max(1, halfW);
      const si = clamp(Math.round(68 + u * 67), 0, lw - 1);
      const archOff = Math.round(13 * speak * (1 - u * u));
      const tx = 82 + dx;
      for (let j = 0; j < lh; j++) {
        const colU = upperSprite[j * lw + si];
        if (colU) data[(38 + j - archOff) * size + tx] = colU;
        const colL = lowerSprite[j * lw + si];
        if (colL) data[(74 + j + archOff) * size + tx] = colL;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return lips_hi;
},
function(){
const redcell_hi = (() => {
  // 赤血球　12fps・42コマ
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
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, v, d) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (d - 0.5) * 0.4), 0, ramp.length - 1)];
  }

  const outD = hex("#261020"), outM = hex("#57142b");
  const cellR = [hex("#4d0d22"), hex("#78132a"), hex("#a8182e"), hex("#d62232"), hex("#f54038"), hex("#ff7261"), hex("#ffa690"), hex("#ffe2d0")];

  // Pre-render plump biconcave discoid red blood cell (136x112)
  const w = 136, h = 112;
  const buf = new Uint32Array(w * h);
  const occ = new Uint8Array(w * h);
  const cx = 68, cy = 50;

  for (let j = 2; j < h - 2; j++) {
    for (let i = 2; i < w - 2; i++) {
      const dx = (i - cx) / 60;
      const dyTop = (j - cy) / 40;
      const dyBot = (j - (cy + 15)) / 38;
      const dTop = Math.hypot(dx, dyTop);
      const dBot = Math.hypot(dx, dyBot);
      const idx = j * w + i;
      const dither = bayer[j & 3][i & 3] / 16;

      if (dTop <= 1.0) {
        occ[idx] = 1;
        // Authentic biconcave erythrocyte profile: plump torus rim with deep central shadowed dimple!
        const torus = Math.sin(Math.pow(clamp(dTop, 0, 1), 1.35) * Math.PI);
        const dimple = Math.exp(-Math.pow(dTop / 0.48, 2) * 1.9);
        const spec = Math.exp(-((dx + 0.48) ** 2 * 3.8 + (dyTop + 0.42) ** 2 * 5.2));
        const innerBounce = Math.exp(-((dx - 0.22) ** 2 * 6 + (dyTop - 0.24) ** 2 * 6));
        let v = 0.26 + 0.46 * torus - 0.42 * dimple + 0.40 * spec + 0.16 * innerBounce - dx * 0.12 - dyTop * 0.14;
        if (dTop > 0.90) v -= 0.18;
        buf[idx] = pick(cellR, clamp(v, 0, 1), dither);
      } else if (j >= cy && dBot <= 1.0) {
        occ[idx] = 1;
        // Shaded curved underside lip of discoid rim
        const shade = 0.18 + 0.22 * (1 - dBot) - dx * 0.16;
        buf[idx] = pick(cellR, clamp(shade, 0, 1), dither);
      }
    }
  }

  const cellSprite = new Uint32Array(w * h);
  for (let j = 1; j < h - 1; j++) {
    for (let i = 1; i < w - 1; i++) {
      const idx = j * w + i;
      if (occ[idx]) { cellSprite[idx] = buf[idx]; continue; }
      if (occ[idx - 1] || occ[idx + 1] || occ[idx - w] || occ[idx + w]) {
        cellSprite[idx] = j > 58 ? outD : outM;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 42;
    const rock = Math.sin(t * Math.PI / 21);
    const sy = 1.0 - 0.20 * rock;
    const sx = 1.0 + 0.04 * rock;
    const dw = Math.round(w * sx), dh = Math.round(h * sy);
    const ox = Math.floor((size - dw) / 2);
    const oy = Math.floor((size - dh) / 2);

    for (let j = 0; j < dh; j++) {
      const sj = Math.min(h - 1, Math.floor(j * h / dh));
      // Subtle organic membrane wobble wave
      const wob = Math.round(Math.sin(t * Math.PI / 10.5 + sj * 0.06) * 1.4);
      const ty = oy + j;
      for (let i = 0; i < dw; i++) {
        const si = Math.min(w - 1, Math.floor(i * w / dw));
        const col = cellSprite[sj * w + si];
        if (col && ox + i + wob >= 0 && ox + i + wob < size) data[ty * size + ox + i + wob] = col;
      }
    }

    // Gliding rim catchlight tracking the gentle tilt
    if (rock > -0.2) {
      const gx = Math.round(82 + 24 - 38 * rock);
      const gy = Math.round(82 + (24 - 0.25 * (gx - 82)) * sy);
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -6; dx <= 6; dx++) {
          if (Math.hypot(dx / 6, dy / 2.2) <= 1.0) {
            const tx = gx + dx, ty = gy + dy;
            if (data[ty * size + tx]) data[ty * size + tx] = cellR[Math.hypot(dx, dy) < 2.2 ? 7 : 6];
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return redcell_hi;
},
function(){
const virus_hi = (() => {
  // ウイルス　12fps・48コマ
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
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, v, d) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (d - 0.5) * 0.4), 0, ramp.length - 1)];
  }

  const outD = hex("#221226"), outM = hex("#451842");
  const shellR = [hex("#2f1745"), hex("#45215f"), hex("#652c8a"), hex("#863cb5"), hex("#a859db"), hex("#cc88ff"), hex("#f0d1ff")];
  const spikeR = [hex("#520f31"), hex("#7c1646"), hex("#ad2058"), hex("#db286a"), hex("#f55885"), hex("#ff96b0"), hex("#ffe4d6")];

  // Pre-build single trumpet-shaped magenta glycoprotein spike (36x42) pointing upward
  const sw = 36, sh = 42;
  const sBuf = new Uint32Array(sw * sh);
  const sOcc = new Uint8Array(sw * sh);
  for (let j = 2; j < sh - 2; j++) {
    for (let i = 2; i < sw - 2; i++) {
      const dx = i - 18;
      // Flared mushroom-trumpet cap head at top + narrow stalk descending to root
      const inCap = Math.hypot(dx / 13.5, (j - 12) / 8.5) <= 1.0;
      const stalkHW = 4.6 + Math.max(0, j - 16) * 0.04;
      const inStalk = j >= 14 && j <= 38 && Math.abs(dx) <= stalkHW;
      if (!inCap && !inStalk) continue;
      const idx = j * sw + i;
      sOcc[idx] = 1;
      const dither = bayer[j & 3][i & 3] / 16;
      if (inCap) {
        const u = dx / 13.5, v = (j - 12) / 8.5;
        const dome = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u + v * v) * 0.8));
        const spec = Math.exp(-((u + 0.30) ** 2 + (v + 0.35) ** 2) * 5);
        sBuf[idx] = pick(spikeR, clamp(0.28 + 0.44 * dome + 0.34 * spec, 0, 1), dither);
      } else {
        const nx = dx / stalkHW;
        const cyl = Math.sqrt(Math.max(0, 1 - nx * nx));
        sBuf[idx] = pick(spikeR, clamp(0.18 + 0.46 * cyl - nx * 0.22 - (j - 16) * 0.015, 0, 1), dither);
      }
    }
  }
  const spikeSprite = new Uint32Array(sw * sh);
  for (let j = 1; j < sh - 1; j++) {
    for (let i = 1; i < sw - 1; i++) {
      const idx = j * sw + i;
      if (sOcc[idx]) { spikeSprite[idx] = sBuf[idx]; continue; }
      if (sOcc[idx - 1] || sOcc[idx + 1] || sOcc[idx - sw] || sOcc[idx + sw]) spikeSprite[idx] = outD;
    }
  }

  // Pre-build spherical purple capsid shell (86x86)
  const cw = 86, ch = 86;
  const cBuf = new Uint32Array(cw * ch);
  const cOcc = new Uint8Array(cw * ch);
  for (let j = 2; j < ch - 2; j++) {
    for (let i = 2; i < cw - 2; i++) {
      const ux = (i - 43) / 38, uy = (j - 43) / 38;
      const d = Math.hypot(ux, uy);
      if (d > 1.0) continue;
      const idx = j * cw + i;
      cOcc[idx] = 1;
      const z = Math.sqrt(Math.max(0, 1 - d * d));
      const spec = Math.exp(-((ux + 0.35) ** 2 + (uy + 0.35) ** 2) * 5.2);
      // Subtle hex/cellular dimple pattern across viral protein shell
      const cell = Math.sin(ux * 11) * Math.sin(uy * 11) * 0.07;
      let v = 0.16 + 0.48 * z + 0.38 * spec + cell;
      if (d > 0.88) v -= 0.16;
      cBuf[idx] = pick(shellR, clamp(v, 0, 1), bayer[j & 3][i & 3] / 16);
    }
  }
  const coreSprite = new Uint32Array(cw * ch);
  for (let j = 1; j < ch - 1; j++) {
    for (let i = 1; i < cw - 1; i++) {
      const idx = j * cw + i;
      if (cOcc[idx]) { coreSprite[idx] = cBuf[idx]; continue; }
      if (cOcc[idx - 1] || cOcc[idx + 1] || cOcc[idx - cw] || cOcc[idx + cw]) {
        coreSprite[idx] = j > 48 ? outD : outM;
      }
    }
  }

  function blitRotSpike(dstX, dstY, angle) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const rad = 40;
    for (let dy = -rad; dy <= rad; dy++) {
      const ty = dstY + dy;
      if (ty < 0 || ty >= size) continue;
      for (let dx = -rad; dx <= rad; dx++) {
        const tx = dstX + dx;
        if (tx < 0 || tx >= size) continue;
        const si = Math.round(c * dx + s * dy + 18);
        const sj = Math.round(-s * dx + c * dy + 35);
        if (si >= 0 && si < sw && sj >= 0 && sj < sh) {
          const col = spikeSprite[sj * sw + si];
          if (col) data[ty * size + tx] = col;
        }
      }
    }
  }

  // Front glossy magenta protein nodules shifting across the spherical shell
  function drawNodule(nx, ny) {
    for (let dy = -8; dy <= 8; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 8.1) continue;
        const tx = nx + dx, ty = ny + dy;
        if (d > 6.8) data[ty * size + tx] = outD;
        else {
          const z = Math.sqrt(Math.max(0, 1 - (d / 6.8) ** 2));
          const sp = Math.exp(-(((dx + 2.2) / 4) ** 2 + ((dy + 2.2) / 4) ** 2) * 2.5);
          data[ty * size + tx] = pick(spikeR, clamp(0.24 + 0.44 * z + 0.36 * sp, 0, 1), bayer[ty & 3][tx & 3] / 16);
        }
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;
    const phase = t * Math.PI / 24;

    // 8 radial protruding trumpet spikes tilting in wave sequence
    for (let i = 0; i < 8; i++) {
      const a = Math.PI * i / 4;
      const lean = 0.21 * Math.sin(phase * 2 - 2 * a);
      const bx = Math.round(82 + 34 * Math.sin(a));
      const by = Math.round(82 - 34 * Math.cos(a));
      blitRotSpike(bx, by, a + lean);
    }

    // Main spherical purple shell
    const ox = 82 - 43, oy = 82 - 43;
    for (let j = 0; j < ch; j++) {
      const ty = oy + j;
      for (let i = 0; i < cw; i++) {
        const col = coreSprite[j * cw + i];
        if (col) data[ty * size + ox + i] = col;
      }
    }

    // 4 drifting surface protein nodules
    for (const [bx, by] of [[-18, 9], [4, -15], [18, 4], [2, 20]]) {
      drawNodule(
        Math.round(82 + bx + 4.5 * Math.sin(phase)),
        Math.round(82 + by + 2.5 * Math.sin(bx + phase * 2))
      );
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return virus_hi;
},
function(){
const bloodpressure_hi = (() => {
  // 血圧計　12fps・44コマ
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
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, v, d) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (d - 0.5) * 0.4), 0, ramp.length - 1)];
  }

  const outD = hex("#181529"), outM = hex("#2f3154");
  const whiteR = [hex("#525878"), hex("#7a88ad"), hex("#adc2e3"), hex("#dcebfa"), hex("#f3f9ff"), hex("#fffefa")];
  const navyR = [hex("#121933"), hex("#1d284f"), hex("#2e3f73"), hex("#475d99"), hex("#6e84bd"), hex("#9cb2dc")];
  const hoseR = [hex("#1f2036"), hex("#353959"), hex("#545f85"), hex("#7f91b8"), hex("#b5c7e3")];
  const screenR = [hex("#0a2f47"), hex("#0d526e"), hex("#0a7e94"), hex("#2bb5bd"), hex("#9effe4"), hex("#fffefa")];
  const btnR = [hex("#102254"), hex("#1648a3"), hex("#1880e8"), hex("#4fc8ff"), hex("#b8f4ff")];

  // Static connecting curved rubber air hose from meter bottom-left down-right to cuff side
  const hoseBuf = new Uint32Array(size * size);
  const hoseOcc = new Uint8Array(size * size);
  const pts = [[54, 114], [58, 134], [86, 138], [116, 132], [120, 108]];
  const segs = 120;
  for (let k = 0; k <= segs; k++) {
    const s = k / segs;
    const u = s * (pts.length - 1);
    const i0 = Math.min(pts.length - 2, Math.floor(u));
    const f = u - i0;
    // Simple smooth Catmull-like lerp via quadratic curve around mid
    const p0 = pts[Math.max(0, i0 - 1)], p1 = pts[i0], p2 = pts[i0 + 1], p3 = pts[Math.min(pts.length - 1, i0 + 2)];
    const f2 = f * f, f3 = f2 * f;
    const px = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * f + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * f2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * f3);
    const py = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * f + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * f2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * f3);
    const rib = (Math.floor(k / 3) & 1) ? 0.14 : -0.10;
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 4.6) continue;
        const tx = Math.round(px + dx), ty = Math.round(py + dy);
        hoseOcc[ty * size + tx] = 1;
        hoseBuf[ty * size + tx] = pick(hoseR, clamp(0.45 + 0.35 * (1 - d / 4.6) - dy * 0.08 + rib, 0, 1), bayer[ty & 3][tx & 3] / 16);
      }
    }
  }
  const hoseSprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (hoseOcc[i]) { hoseSprite[i] = hoseBuf[i]; continue; }
      if (hoseOcc[i - 1] || hoseOcc[i + 1] || hoseOcc[i - size] || hoseOcc[i + size]) hoseSprite[i] = outD;
    }
  }

  // Pre-build cylindrical wrapped dark-navy inflatable arm cuff (74x98)
  const cw = 74, ch = 98;
  const cBuf = new Uint32Array(cw * ch);
  const cOcc = new Uint8Array(cw * ch);
  for (let j = 2; j < ch - 2; j++) {
    for (let i = 2; i < cw - 2; i++) {
      const dx = (i - 37) / 31;
      const dTop = Math.hypot(dx, (j - 22) / 17);
      const dBot = Math.hypot(dx, (j - 78) / 16);
      const idx = j * cw + i;
      const dither = bayer[j & 3][i & 3] / 16;

      if (dTop <= 1.0) {
        cOcc[idx] = 1;
        const dIn = Math.hypot(dx / 0.62, (j - 22) / 10);
        if (dIn <= 1.0) {
          cBuf[idx] = pick(navyR, clamp(0.08 + 0.14 * (1 - dIn) - dx * 0.1, 0, 1), dither);
        } else {
          // Rolled top cloth cuff edge
          cBuf[idx] = pick(navyR, clamp(0.68 - dx * 0.24 - ((j - 22) / 17) * 0.18, 0, 1), dither);
        }
      } else if ((j >= 22 && j <= 78 && Math.abs(dx) <= 1.0) || (j > 78 && dBot <= 1.0)) {
        cOcc[idx] = 1;
        const cyl = Math.sqrt(Math.max(0, 1 - dx * dx));
        // Velcro closure overlap strip across front-right side
        const seam = Math.abs(i - 48) < 1.5 && j > 30 && j < 82;
        const inStrap = j >= 46 && j <= 66 && i >= 22 && i <= 62;
        let v = 0.20 + 0.48 * cyl - dx * 0.22;
        if (seam) v -= 0.26;
        if (inStrap) {
          // Subtle lighter blue Velcro tab flap
          cBuf[idx] = pick(btnR, clamp(0.18 + 0.40 * cyl - dx * 0.16, 0, 1), dither);
          if (j === 46 || j === 66 || i === 22) cBuf[idx] = outD;
          continue;
        }
        // Subtle fabric stitch seams near top/bottom rims
        if (Math.abs(j - 29) < 1 || Math.abs(j - 74) < 1) v -= 0.16;
        cBuf[idx] = pick(navyR, clamp(v, 0, 1), dither);
      }
    }
  }
  const cuffSprite = new Uint32Array(cw * ch);
  for (let j = 1; j < ch - 1; j++) {
    for (let i = 1; i < cw - 1; i++) {
      const idx = j * cw + i;
      if (cOcc[idx]) { cuffSprite[idx] = cBuf[idx]; continue; }
      if (cOcc[idx - 1] || cOcc[idx + 1] || cOcc[idx - cw] || cOcc[idx + cw]) cuffSprite[idx] = outD;
    }
  }

  // Pre-build tilted white digital blood pressure monitor housing (88x98)
  const mw = 88, mh = 98;
  const mBuf = new Uint32Array(mw * mh);
  const mOcc = new Uint8Array(mw * mh);
  for (let j = 4; j < mh - 4; j++) {
    for (let i = 4; i < mw - 4; i++) {
      // Slight tilted ergonomic desk monitor silhouette
      const skew = (j - 48) * 0.08;
      const lx = i - skew;
      const ux = (lx - 44) / 37, uy = (j - 49) / 42;
      const dBox = Math.pow(Math.abs(ux), 4.0) + Math.pow(Math.abs(uy), 4.0);
      if (dBox > 1.0) continue;
      const idx = j * mw + i;
      mOcc[idx] = 1;
      const dither = bayer[j & 3][i & 3] / 16;

      // Beveled side wall right edge thickness
      if (ux > 0.80) {
        mBuf[idx] = pick(whiteR, clamp(0.28 - uy * 0.14, 0, 1), dither);
        continue;
      }
      // Glossy slanted white plastic body face
      let v = 0.84 - ux * 0.14 - uy * 0.18;
      if (uy < -0.78) v += 0.16;
      if (uy > 0.78) v -= 0.24;
      mBuf[idx] = pick(whiteR, clamp(v, 0, 1), dither);

      // Recessed blue backlit LCD monitor bezel
      if (lx >= 16 && lx <= 69 && j >= 20 && j <= 54) {
        if (lx < 19 || lx > 66 || j < 23 || j > 51) {
          mBuf[idx] = pick(btnR, clamp(0.45 - (j - 20) * 0.015, 0, 1), dither);
        } else {
          const sv = 0.18 + 0.30 * (1 - Math.abs((j - 37) / 14));
          mBuf[idx] = pick(screenR, clamp(sv, 0, 1), dither);
        }
      }

      // Circular blue Start/Stop button below display
      const bd = Math.hypot(lx - 42, j - 71);
      if (bd <= 11.5) {
        if (bd > 9.5) mBuf[idx] = outD;
        else {
          const bv = 0.72 - ((lx - 42) / 11) * 0.22 - ((j - 71) / 11) * 0.28;
          mBuf[idx] = pick(btnR, clamp(bv, 0, 1), dither);
        }
      }
      // Subtle small gray indicator pills left of main button
      if (lx >= 18 && lx <= 27 && j >= 68 && j <= 74) {
        mBuf[idx] = pick(whiteR, 0.36, dither);
      }
    }
  }
  const meterSprite = new Uint32Array(mw * mh);
  for (let j = 1; j < mh - 1; j++) {
    for (let i = 1; i < mw - 1; i++) {
      const idx = j * mw + i;
      if (mOcc[idx]) { meterSprite[idx] = mBuf[idx]; continue; }
      if (mOcc[idx - 1] || mOcc[idx + 1] || mOcc[idx - mw] || mOcc[idx + mw]) {
        meterSprite[idx] = j > 60 ? outD : outM;
      }
    }
  }

  function drawLine(x0, y0, x1, y1, col) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let k = 0; k <= steps; k++) {
      const x = Math.round(x0 + (x1 - x0) * k / steps);
      const y = Math.round(y0 + (y1 - y0) * k / steps);
      data[y * size + x] = col;
      data[(y + 1) * size + x] = col;
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.set(hoseSprite);
    const t = frame % 44;
    const pump = pulse(t, 3, 17, 24, 41);

    // 1. Inflating dark-navy arm cuff on right
    const sx = 1.0 + 0.14 * pump, sy = 1.0 + 0.10 * pump;
    const dwC = Math.round(cw * sx), dhC = Math.round(ch * sy);
    const cx0 = 114 - Math.floor(dwC * 0.5);
    const cy0 = 76 - Math.floor(dhC * 0.5);
    for (let j = 0; j < dhC; j++) {
      const sj = Math.min(ch - 1, Math.floor(j * ch / dhC));
      const ty = cy0 + j;
      if (ty < 0 || ty >= size) continue;
      for (let i = 0; i < dwC; i++) {
        const si = Math.min(cw - 1, Math.floor(i * cw / dwC));
        const col = cuffSprite[sj * cw + si];
        if (col && cx0 + i >= 0 && cx0 + i < size) data[ty * size + cx0 + i] = col;
      }
    }

    // 2. White digital monitor body on left
    const mx0 = 14, my0 = 26;
    for (let j = 0; j < mh; j++) {
      const ty = my0 + j;
      for (let i = 0; i < mw; i++) {
        const col = meterSprite[j * mw + i];
        if (col) data[ty * size + mx0 + i] = col;
      }
    }

    // 3. Sweeping cyan pulse heartbeat ECG wave across backlit display
    const sig = [0, 0, 0, 2, -1, -6, 9, 3, -2, 0, 0, 0, 0, 0];
    const amp = 0.65 + 0.45 * pump;
    for (let k = 0; k < 20; k++) {
      const s0 = (k + Math.floor(t * 0.6)) % 14;
      const s1 = (k + 1 + Math.floor(t * 0.6)) % 14;
      const x0 = mx0 + 20 + k * 2.2;
      const x1 = mx0 + 20 + (k + 1) * 2.2;
      const y0 = my0 + 37 - Math.round(sig[s0] * amp);
      const y1 = my0 + 37 - Math.round(sig[s1] * amp);
      drawLine(x0, y0, x1, y1, screenR[4]);
    }
    // Button LED highlight when peak pressure reached
    if (pump > 0.80) {
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (Math.hypot(dx, dy) <= 3.0) data[(my0 + 71 + dy) * size + (mx0 + 44 + dx)] = btnR[4];
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return bloodpressure_hi;
},
function(){
const xray_hi = (() => {
  // レントゲン写真　12fps・48コマ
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
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, v, d) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (d - 0.5) * 0.4), 0, ramp.length - 1)];
  }

  const outD = hex("#131126"), outM = hex("#262a4d");
  const filmR = [hex("#0e1a36"), hex("#14264a"), hex("#1e3d69"), hex("#2e5a8c"), hex("#4779ad")];
  const boneR = [hex("#386591"), hex("#5e94c2"), hex("#8ec4eb"), hex("#c2e6ff"), hex("#edf8ff"), hex("#fffefa")];

  const fx0 = 28, fx1 = 136, fy0 = 14, fy1 = 150;
  const baseBuf = new Uint32Array(size * size);
  const boneVal = new Float32Array(size * size); // >0 indicates rib/spine bone intensity

  // 1. Dark-navy rounded X-ray radiograph film plate + subtle lung cavity shadows
  for (let y = fy0; y <= fy1; y++) {
    for (let x = fx0; x <= fx1; x++) {
      const cxC = x < fx0 + 6 ? fx0 + 6 - x : x > fx1 - 6 ? x - (fx1 - 6) : 0;
      const cyC = y < fy0 + 6 ? fy0 + 6 - y : y > fy1 - 6 ? y - (fy1 - 6) : 0;
      if (cxC && cyC && Math.hypot(cxC, cyC) > 6.2) continue;
      const idx = y * size + x;
      const dither = bayer[y & 3][x & 3] / 16;

      // Outer thin metallic film frame border
      if (x <= fx0 + 4 || x >= fx1 - 4 || y <= fy0 + 4 || y >= fy1 - 4) {
        if (x === fx0 || x === fx1 || y === fy0 || y === fy1) baseBuf[idx] = outD;
        else baseBuf[idx] = pick(boneR, y < fy0 + 5 || x < fx0 + 5 ? 0.36 : 0.14, dither);
        continue;
      }
      // Subtle translucent dark chest cavity / soft-tissue lung field silhouettes
      const dx = (x - 82) / 48;
      const dy = (y - 82) / 62;
      const lungL = Math.hypot((dx + 0.38) / 0.34, (dy + 0.12) / 0.56);
      const lungR = Math.hypot((dx - 0.38) / 0.34, (dy + 0.12) / 0.56);
      const torso = Math.hypot(dx / 0.96, (dy - 0.08) / 0.98);
      let fv = 0.08;
      if (torso < 1.0) fv = 0.34 - torso * 0.16;
      if (lungL < 1.0) fv -= (1 - lungL) * 0.22;
      if (lungR < 1.0) fv -= (1 - lungR) * 0.22;
      baseBuf[idx] = pick(filmR, clamp(fv, 0, 1), dither);
    }
  }

  // 2. Sculpted luminous white-blue radiograph skeleton (spine, curved paired ribs, clavicles)
  function stampBone(x, y, rx, ry, intensity) {
    const ri = Math.ceil(rx), rj = Math.ceil(ry);
    for (let j = -rj; j <= rj; j++) {
      for (let i = -ri; i <= ri; i++) {
        const d = Math.hypot(i / rx, j / ry);
        if (d <= 1.0) {
          const tx = Math.round(x + i), ty = Math.round(y + j);
          if (tx > fx0 + 5 && tx < fx1 - 5 && ty > fy0 + 5 && ty < fy1 - 5) {
            const val = intensity * (0.45 + 0.55 * (1 - d * d));
            if (val > boneVal[ty * size + tx]) boneVal[ty * size + tx] = val;
          }
        }
      }
    }
  }

  // Central segmented vertebral column (spine)
  for (let v = 0; v < 10; v++) {
    const vy = 29 + v * 11;
    stampBone(82, vy, 6.2, 3.8, 0.88);
    stampBone(82, vy + 5.2, 3.5, 1.5, 0.36);
  }
  // Upper sweeping collarbones (clavicles)
  for (const side of [-1, 1]) {
    for (let k = 0; k <= 40; k++) {
      const s = k / 40;
      const bx = 82 + side * (7 + s * 36);
      const by = 40 - Math.sin(s * Math.PI) * 5 - s * 5;
      stampBone(bx, by, 3.0, 2.8, 0.85);
    }
  }
  // Central sternum plate fading downward
  for (let y = 40; y <= 84; y++) {
    stampBone(82, y, 5.0 - Math.abs(y - 60) * 0.05, 3.0, 0.55);
  }
  // 7 pairs of arching curved thoracic ribs enclosing lung fields
  for (let r = 0; r < 7; r++) {
    const yStart = 44 + r * 11.5;
    const width = 26 + Math.sin((r / 6) * Math.PI * 0.82) * 16;
    const droop = 7 + r * 1.4;
    const fade = r > 4 ? 0.65 - (r - 4) * 0.14 : 0.84;
    for (const side of [-1, 1]) {
      for (let k = 0; k <= 55; k++) {
        const s = k / 55;
        const bx = 82 + side * (6 + Math.sin(s * Math.PI * 0.90) * width);
        const by = yStart + Math.pow(s, 1.15) * droop;
        stampBone(bx, by, 2.8, 2.5, fade * (1 - s * 0.20));
      }
    }
  }

  return function(frame = 0) {
    data.set(baseBuf);
    const t = frame % 48;
    const scanY = 142 - t * 2.75;

    for (let y = fy0 + 5; y <= fy1 - 5; y++) {
      const dist = Math.abs(y - scanY);
      const beam = dist < 14 ? Math.pow(1 - dist / 14, 1.6) : 0;
      for (let x = fx0 + 5; x <= fx1 - 5; x++) {
        const idx = y * size + x;
        const bv = boneVal[idx];
        const dither = bayer[y & 3][x & 3] / 16;
        if (bv > 0.05) {
          const lit = clamp(bv * 0.72 + beam * 0.58, 0, 1);
          data[idx] = pick(boneR, lit, dither);
        } else if (dist < 2) {
          data[idx] = filmR[4];
        } else if (dist < 6 && ((x + y) & 1)) {
          data[idx] = filmR[3];
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return xray_hi;
},
function(){
const petridish_hi = (() => {
  // シャーレ　12fps・54コマ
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
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, v, d) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (d - 0.5) * 0.4), 0, ramp.length - 1)];
  }

  const outD = hex("#1b1a30"), outM = hex("#36456b");
  const glassR = [hex("#38446b"), hex("#5e76a3"), hex("#8aaed6"), hex("#bce0fc"), hex("#e6f6ff"), hex("#fffefa")];
  const agarR = [hex("#8f4b1a"), hex("#bf711d"), hex("#e69a29"), hex("#ffbe45"), hex("#ffd870"), hex("#ffecb3"), hex("#fffbd6")];
  const colR = [hex("#b88032"), hex("#e0b25a"), hex("#f7db8f"), hex("#fff4c4"), hex("#fffefa")];

  const cx = 82, cy = 80;
  const rx = 64, ry = 46;
  const wallH = 19;

  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);
  const agarMask = new Uint8Array(size * size);

  // 1. Shallow clear glass outer dish wall (front curved rim + pale amber agar bottom disc)
  for (let y = 26; y <= 144; y++) {
    for (let x = 14; x <= 150; x++) {
      const dx = (x - cx) / rx;
      const dTop = Math.hypot(dx, (y - cy) / ry);
      const dBot = Math.hypot(dx, (y - (cy + wallH)) / ry);
      const idx = y * size + x;
      const dither = bayer[y & 3][x & 3] / 16;

      if (dTop <= 1.0) {
        occ[idx] = 1;
        const ny = (y - cy) / ry;
        if (dTop > 0.89) {
          // Pale blue-white glass top lip rim
          const gv = 0.62 + 0.30 * Math.sin(((dTop - 0.89) / 0.11) * Math.PI) - dx * 0.16 - ny * 0.14;
          baseBuf[idx] = pick(glassR, clamp(gv, 0, 1), dither);
        } else if (y < cy - ry * 0.30 + (dTop * 24) && dTop > 0.72) {
          // Clear inner back wall above amber agar meniscus
          baseBuf[idx] = pick(glassR, clamp(0.46 + (ny < 0 ? 0.16 : 0) - dx * 0.12, 0, 1), dither);
        } else {
          // Pale golden-amber translucent agar medium surface
          agarMask[idx] = 1;
          const dome = Math.sqrt(Math.max(0, 1 - dTop * dTop * 0.45));
          let av = 0.46 + 0.34 * dome - dx * 0.14 - ny * 0.16;
          if (Math.hypot((dx + 0.34) * 1.4, (ny + 0.25) * 2.0) < 0.45) av += 0.20;
          baseBuf[idx] = pick(agarR, clamp(av, 0, 1), dither);
        }
      } else if ((jInRange(y) && Math.abs(dx) <= 1.0) || (y > cy + wallH && dBot <= 1.0)) {
        // Glass side wall revealing golden amber medium layer inside!
        occ[idx] = 1;
        const cyl = Math.sqrt(Math.max(0, 1 - dx * dx));
        const topRim = cy + cyl * ry;
        const relY = y - topRim;
        if (relY >= 4 && relY <= wallH - 3) {
          baseBuf[idx] = pick(agarR, clamp(0.28 + 0.36 * cyl - dx * 0.18, 0, 1), dither);
        } else {
          baseBuf[idx] = pick(glassR, clamp(0.32 + 0.52 * cyl - dx * 0.18, 0, 1), dither);
        }
      }
    }
  }
  function jInRange(y) { return y >= cy && y <= cy + wallH; }

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 96 ? outD : outM;
      }
    }
  }

  // Bacterial colony coordinates (x, y, delay, maxRadius)
  const colonies = [
    [-14, -8, 0, 13.5],
    [22, -13, 6, 11.0],
    [14, 7, 12, 12.5],
    [-30, 8, 16, 9.2],
    [-2, -20, 20, 7.6],
    [35, 2, 9, 7.2]
  ];

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.set(sprite);
    const t = frame % 54;

    // Animated blooming milky-cream bacterial colonies across amber agar
    for (const [bx, by, delay, maxR] of colonies) {
      const g = 0.42 + 0.62 * pulse(t, delay, delay + 13, 37, 53);
      const rxC = maxR * g;
      const ryC = rxC * 0.72;
      const cx0 = cx + bx, cy0 = cy + by + 4;
      const ri = Math.ceil(rxC + 1), rj = Math.ceil(ryC + 1);
      for (let j = -rj; j <= rj; j++) {
        for (let i = -ri; i <= ri; i++) {
          const d = Math.hypot(i / rxC, j / ryC);
          if (d > 1.0) continue;
          const x = cx0 + i, y = cy0 + j;
          const idx = y * size + x;
          if (!agarMask[idx]) continue;
          const v = 0.90 - d * 0.56 - (j / Math.max(1, ryC)) * 0.12;
          data[idx] = pick(colR, clamp(v, 0, 1), bayer[y & 3][x & 3] / 16);
        }
      }
    }

    // Crisp curving glass front specular highlight arc drawn over agar
    for (let x = 28; x <= 136; x++) {
      const dx = (x - cx) / rx;
      if (Math.abs(dx) > 0.92) continue;
      const cyl = Math.sqrt(Math.max(0, 1 - dx * dx));
      const gy = Math.round(cy + cyl * ry) - 2;
      if (dx < -0.25 && dx > -0.82) {
        data[gy * size + x] = glassR[5];
        data[(gy + 1) * size + x] = glassR[4];
      } else if (dx > 0.35 && dx < 0.78) {
        data[gy * size + x] = glassR[4];
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return petridish_hi;
},
function(){
const spiritlamp_hi = (() => {
  // アルコールランプ　12fps・36コマ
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
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, v, d) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (d - 0.5) * 0.4), 0, ramp.length - 1)];
  }

  const outD = hex("#18162b"), outM = hex("#2e365c");
  const glassR = [hex("#38446b"), hex("#5e76a3"), hex("#8aaed6"), hex("#bce0fc"), hex("#e6f6ff"), hex("#fffefa")];
  const fuelR = [hex("#103e6b"), hex("#146ec4"), hex("#1ea8f5"), hex("#63ddff"), hex("#b8f5ff"), hex("#ebfcff")];
  const brassR = [hex("#6b2f16"), hex("#a4511a"), hex("#e08b1f"), hex("#ffca40"), hex("#fff299")];
  const flameR = [hex("#104a6e"), hex("#148cef"), hex("#47c8ff"), hex("#a6f2ff"), hex("#fffefa")];

  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);
  const cx = 82;

  // 1. Rounded clear glass reservoir bottle with pale cyan alcohol liquid inside
  for (let y = 74; y <= 146; y++) {
    for (let x = 32; x <= 132; x++) {
      const dx = (x - cx) / 46;
      const dy = (y - 110) / 34;
      const d = Math.hypot(dx, dy);
      if (d > 1.0) continue;
      if (y > 141) continue;
      const idx = y * size + x;
      occ[idx] = 1;
      const dither = bayer[y & 3][x & 3] / 16;

      if (y >= 98) {
        // Translucent cyan alcohol liquid body inside glass
        const cyl = Math.sqrt(Math.max(0, 1 - dx * dx));
        const meniscus = Math.abs(y - (98 + Math.pow(dx, 2) * 3)) < 3.0;
        let fv = 0.22 + 0.44 * cyl - dx * 0.14 + (y > 134 ? -0.14 : 0);
        if (meniscus) fv += 0.34;
        if (d > 0.88) fv = 0.72; // Glass thickness refracting rim
        // Curved bright reflection highlight on lower-right glass curve
        if (dx > 0.38 && dx < 0.72 && y > 116 && y < 136) fv += 0.32;
        baseBuf[idx] = pick(fuelR, clamp(fv, 0, 1), dither);
      } else {
        // Clear upper glass dome above alcohol meniscus
        const dome = Math.sqrt(Math.max(0, 1 - d * d));
        let gv = 0.32 + 0.44 * dome - dx * 0.16;
        if (d > 0.85) gv += 0.24;
        baseBuf[idx] = pick(glassR, clamp(gv, 0, 1), dither);
      }
      // Crisp bright glass specular streak curving down left shoulder
      if (dx > -0.68 && dx < -0.44 && y > 86 && y < 130) {
        baseBuf[idx] = glassR[5];
      }
    }
  }

  // 2. Brass burner collar neck + white braided cotton wick protruding up
  for (let y = 59; y <= 78; y++) {
    for (let x = cx - 22; x <= cx + 22; x++) {
      const dx = (x - cx) / 20;
      const inCollar = (y >= 62 && Math.abs(dx) <= 1.0) || Math.hypot(dx, (y - 62) / 5) <= 1.0;
      if (!inCollar) continue;
      const idx = y * size + x;
      occ[idx] = 1;
      const cyl = Math.sqrt(Math.max(0, 1 - dx * dx));
      let bv = 0.26 + 0.56 * cyl - dx * 0.20;
      if (y < 64) bv += 0.20;
      baseBuf[idx] = pick(brassR, clamp(bv, 0, 1), bayer[y & 3][x & 3] / 16);
    }
  }
  // White wick tip tube
  for (let y = 51; y <= 63; y++) {
    for (let x = cx - 5; x <= cx + 5; x++) {
      occ[y * size + x] = 1;
      baseBuf[y * size + x] = Math.abs(x - cx) === 5 ? outD : pick(glassR, 0.72 - (x - cx) * 0.08, bayer[y & 3][x & 3] / 16);
    }
  }

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 120 ? outD : outM;
      }
    }
  }

  return function(frame = 0) {
    data.set(sprite);
    const t = frame % 36;
    const sway = Math.sin(t * Math.PI / 9);
    const heat = Math.sin(t * Math.PI / 6);

    // Animated swaying slender cyan-blue spirit flame with glowing white inner core
    const fBaseY = 54;
    const fHeight = 36 + Math.round(heat * 3.5);
    for (let k = 0; k <= fHeight; k++) {
      const s = k / fHeight; // 0=base at wick, 1=pointed flickering tip
      const y = fBaseY - k;
      const hw = 12.5 * Math.sin(Math.pow(1 - s, 0.75) * Math.PI) + (1 - s) * 2.0;
      const cxF = cx + Math.pow(s, 1.5) * sway * 7.5;
      const ri = Math.ceil(hw + 1);
      for (let i = -ri; i <= ri; i++) {
        const x = Math.round(cxF + i);
        if (Math.abs(i) > hw + 1.0) continue;
        const idx = y * size + x;
        if (Math.abs(i) > hw) { data[idx] = flameR[0]; continue; }
        const u = Math.abs(i) / Math.max(1, hw);
        const core = s < 0.56 && u < 0.55 * (1 - s * 1.1);
        if (core) {
          data[idx] = u < 0.28 && s < 0.42 ? flameR[4] : flameR[3];
        } else {
          data[idx] = pick(flameR, clamp(0.68 - u * 0.48 - s * 0.14, 0, 1), bayer[y & 3][x & 3] / 16);
        }
      }
    }

    // Pulsing shoulder specular glint responding in sync to flame flicker
    const gx = Math.round(58 + sway * 2.2);
    const gy = 87;
    const gw = 4 + Math.round(heat * 1.2);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -gw; dx <= gw; dx++) {
        if (Math.hypot(dx / gw, dy / 2.2) <= 1.0 && occ[(gy + dy) * size + gx + dx]) {
          data[(gy + dy) * size + gx + dx] = glassR[5];
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return spiritlamp_hi;
}
]);
