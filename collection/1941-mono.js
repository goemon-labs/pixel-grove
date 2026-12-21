window.pixelBatch("1941-mono",[
function(){
const scrubbrush_mono = (() => {
  // たわし　12fps・36コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const P = 36;
  const cx = 75, cy = 81;
  // Positive angle lifts upper-right corner ('/' tilt matching scrubbrush_16bit!)
  const ang = 0.72;
  const cosA = Math.cos(ang), sinA = Math.sin(ang);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pulse(t, start, peak, release, end) {
    return clamp(Math.min((t - start) / (peak - start), (end - t) / (end - release)), 0, 1);
  }
  function hash1(n) {
    let h = Math.imul(n ^ 374761393, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const base = new Uint8Array(size * size);

  // 1. Prominent metallic hanging wire loop sticking out at upper-right end (local x=48..70)
  for (let y = 14; y <= 62; y++) {
    const bRow = bayer[y & 3];
    for (let x = 92; x <= 142; x++) {
      const px = x - cx, py = y - cy;
      const lx = px * cosA - py * sinA;
      const ly = px * sinA + py * cosA;
      const rx = (lx - 53) / 16.0;
      const ry = ly / 11.2;
      const d = Math.sqrt(rx * rx + ry * ry);
      if (d >= 0.48 && d <= 1.06 && lx > 40) {
        const idx = y * size + x;
        if (d < 0.65 || d > 0.89) base[idx] = 2;
        else base[idx] = bRow[x & 3] < (ly < 0 ? 1.0 : 7.8) ? 2 : 1;
      }
    }
  }

  // 2. Plump oval coir brush body tilted '/' with bright sunlit woodcut bristles!
  const rxBody = 54.0;
  const ryBody = 35.5;
  const tuftCount = 46;
  const invRx = 1 / rxBody;
  const invRy = 1 / ryBody;

  // Precompute spike silhouette LUT around 2*PI (256 bins -> blazing fast init!)
  const SPK_N = 256;
  const spikeLut = new Float32Array(SPK_N + 1);
  for (let i = 0; i <= SPK_N; i++) {
    const theta = (i / SPK_N) * Math.PI * 2 - Math.PI;
    const sw = Math.abs(Math.sin(theta * tuftCount * 0.5));
    const jitter = 0.72 + hash1(Math.floor((theta + Math.PI) * 18)) * 0.52;
    spikeLut[i] = 1 / (1.0 + 0.14 * sw * sw * jitter);
  }
  const radToBin = SPK_N / (Math.PI * 2);

  for (let y = 16; y <= 142; y++) {
    const bRow = bayer[y & 3];
    const rowOff = y * size;
    const py = y - cy;
    let lx = (12 - cx) * cosA - py * sinA;
    let ly = (12 - cx) * sinA + py * cosA;
    for (let x = 12; x <= 142; x++, lx += cosA, ly += sinA) {
      // Fast coarse bounding ellipse reject (skips empty corners immediately!)
      const ex0 = lx * invRx;
      const ey0 = ly * invRy;
      if (ex0 * ex0 + ey0 * ey0 > 1.32) continue;

      const theta = Math.atan2(ey0, ex0);
      const bin = Math.min(SPK_N, Math.max(0, ((theta + Math.PI) * radToBin) | 0));
      const invExt = spikeLut[bin];
      const ex = ex0 * invExt;
      const ey = ey0 * invExt;
      const r2 = ex * ex + ey * ey;
      if (r2 > 1.0) continue;

      const bVal = bRow[x & 3];
      if (r2 > 0.865) {
        base[rowOff + x] = 2;
        continue;
      }

      const cleftDist = ly < 0 ? -ly : ly;
      if (lx > -30 && lx < 22 && cleftDist < 5.6) {
        const taper = 1 - Math.abs(lx + 4) / 28;
        const cW = taper > 0 ? 4.6 * Math.sqrt(taper) : 0;
        if (cleftDist < cW * 0.62) { base[rowOff + x] = 2; continue; }
        if (cleftDist < cW) { base[rowOff + x] = bVal < 11.5 ? 2 : 1; continue; }
      }

      const spineX = clamp(lx * 0.78, -28, 22);
      const fAng = Math.atan2(ly, lx - spineX);
      const fiberStreak = Math.sin(fAng * 34);
      const px = x - cx;
      const lightDot = (-px * 0.55 - py * 0.68) * 0.0178;
      let dens = 4.6 - lightDot * 4.4 + r2 * 2.4;

      if (fiberStreak > 0.42) dens += 3.0;
      else if (fiberStreak < -0.42) dens -= 3.2;
      if (lx > -30 && lx < 22 && cleftDist < 8.8) dens += (8.8 - cleftDist) * 0.35;
      if (lightDot > 0.18 && r2 > 0.04 && r2 < 0.64 && fiberStreak < 0.08) dens = Math.min(dens, 1.0);
      if (ly > 0 && r2 > 0.42 && lightDot < -0.1) dens += 2.0;
      if (lx > 44 && cleftDist < 9) dens = 11.5;

      base[rowOff + x] = bVal < dens ? 2 : 1;
    }
  }

  return function(frame = 0) {
    const t = ((frame % P) + P) % P;
    const rub = Math.sin((t * Math.PI * 2) / 18) * pulse(t, 0, 4, 26, 36);

    data.fill(0);

    for (let y = 12; y <= 148; y++) {
      const shiftX = Math.round((5.8 - Math.max(-20, y - cy) * 0.11) * rub);
      const shiftY = Math.round(1.6 * rub);
      const sy = y - shiftY;
      if (sy < 0 || sy >= size) continue;
      const srcOff = sy * size;
      const dstOff = y * size;
      for (let x = 8; x <= 148; x++) {
        const sx = x - shiftX;
        if (sx < 0 || sx >= size) continue;
        const v = base[srcOff + sx];
        if (v) data[dstOff + x] = v === 2 ? BLACK : WHITE;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return scrubbrush_mono;
},
function(){
const rubberglove_mono = (() => {
  // ゴム手袋　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const P = 48;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pulse(t, start, peak, release, end) {
    return clamp(Math.min((t - start) / (peak - start), (end - t) / (end - release)), 0, 1);
  }

  // Fast squared-distance capsule drawer with soft organic fingertip rounding!
  function drawCapsule(ax, ay, bx, by, r, isThumb = false) {
    const x0 = Math.max(8, Math.floor(Math.min(ax, bx) - r - 1));
    const x1 = Math.min(size - 9, Math.ceil(Math.max(ax, bx) + r + 1));
    const y0 = Math.max(8, Math.floor(Math.min(ay, by) - r - 1));
    const y1 = Math.min(size - 9, Math.ceil(Math.max(ay, by) + r + 1));

    const dx = bx - ax, dy = by - ay;
    const len2 = dx * dx + dy * dy;
    const invLen2 = len2 > 0 ? 1 / len2 : 0;
    const invLen = len2 > 0 ? 1 / Math.sqrt(len2) : 1;
    const nxAxis = -dy * invLen;
    const nyAxis = dx * invLen;
    const r2 = r * r;
    const inR2 = (r - 2.75) * (r - 2.75);
    const invR = 1 / r;

    for (let y = y0; y <= y1; y++) {
      const bRow = bayer[y & 3];
      const rowOff = y * size;
      const pyA = y - ay;
      for (let x = x0; x <= x1; x++) {
        const pxA = x - ax;
        const u = clamp((pxA * dx + pyA * dy) * invLen2, 0, 1);
        const ex = pxA - dx * u;
        const ey = pyA - dy * u;
        const d2 = ex * ex + ey * ey;
        if (d2 > r2) continue;

        if (d2 > inR2) {
          data[rowOff + x] = BLACK;
          continue;
        }
        const lat = (ex * nxAxis + ey * nyAxis) * invR;
        let dens = 2.2 + (lat > 0 ? lat * 5.6 : -lat * 0.5) + (1 - u) * 1.4;
        if (lat < -0.08 && lat > -0.66 && u > 0.14 && u < 0.90) dens = 0.0;
        if (u > 0.78 && lat < 0.18) dens = 0.0;
        if (lat > 0.56) dens += 2.6;
        if (isThumb && u < 0.18) dens += 1.5;
        data[rowOff + x] = bRow[x & 3] < dens ? BLACK : WHITE;
      }
    }
  }

  // Fast vertical finger capsule (zero dot-product overhead!)
  function drawVertFinger(cxF, yBase, len, r) {
    const yTip = yBase - len;
    const x0 = Math.floor(cxF - r);
    const x1 = Math.ceil(cxF + r);
    const y0 = Math.floor(yTip - r);
    const y1 = Math.ceil(yBase);
    const r2 = r * r;
    const inR2 = (r - 2.75) * (r - 2.75);
    const invR = 1 / r;
    const invLen = 1 / Math.max(1, len);

    for (let y = y0; y <= y1; y++) {
      const bRow = bayer[y & 3];
      const rowOff = y * size;
      const inCap = y < yTip;
      const u = clamp((yBase - y) * invLen, 0, 1);
      // Slight gentle taper near rounded fingertip for natural organic glove silhouette
      const rr = r * (0.94 + 0.08 * (1 - u));
      const rr2 = rr * rr;
      const inRR2 = (rr - 2.75) * (rr - 2.75);
      const ey = inCap ? y - yTip : 0;
      const ey2 = ey * ey;

      for (let x = x0; x <= x1; x++) {
        const ex = x - cxF;
        const d2 = ex * ex + ey2;
        if (d2 > (inCap ? r2 : rr2)) continue;
        if (d2 > (inCap ? inR2 : inRR2)) { data[rowOff + x] = BLACK; continue; }
        const lat = ex * invR;
        let dens = 2.0 + (lat > 0 ? lat * 5.8 : -lat * 0.4) + (1 - u) * 1.3;
        if (lat < -0.10 && lat > -0.66 && u > 0.14 && u < 0.90) dens = 0.0;
        if (inCap && lat < 0.20) dens = 0.0;
        if (lat > 0.56) dens += 2.6;
        data[rowOff + x] = bRow[x & 3] < dens ? BLACK : WHITE;
      }
    }
  }

  // Pre-bake static palm + flared cuff + rolled bottom collar
  const palmBase = new Uint8Array(size * size);
  const palmJoin = new Uint8Array(size * size);

  for (let y = 58; y <= 140; y++) {
    const bRow = bayer[y & 3];
    const rowOff = y * size;
    for (let x = 24; x <= 116; x++) {
      const bVal = bRow[x & 3];

      if (y >= 118 && y <= 137) {
        const cuffHw = 36.0 + Math.sin(((y - 118) / 19) * Math.PI) * 5.0;
        const dx = x - 69;
        const adx = Math.abs(dx);
        const normX = adx / Math.max(1, cuffHw);
        const topC = 119 - (1 - normX * normX) * 3.5;
        const botC = 136 - (1 - normX * normX) * 2.5;
        if (adx <= cuffHw && y >= topC && y <= botC) {
          if (cuffHw - adx < 3.0 || y - topC < 2.6 || botC - y < 3.0) { palmBase[rowOff + x] = 2; continue; }
          const v = (y - topC) / Math.max(1, botC - topC);
          let dens = 2.6 + v * 5.5 + (dx / cuffHw) * 2.8;
          if (v > 0.14 && v < 0.45 && dx < 12) dens = 0.0;
          if (v > 0.72) dens += 3.0;
          palmBase[rowOff + x] = bVal < dens ? 2 : 1;
          continue;
        }
      }

      if (y >= 62 && y <= 121) {
        let hw = 31.0;
        if (y < 88) hw = 31.5 - (y - 62) * 0.08;
        else if (y < 106) hw = 29.4 - Math.sin(((y - 88) / 18) * Math.PI * 0.72) * 5.5;
        else hw = 25.0 + ((y - 106) / 15) * 10.5;
        const dx = x - 69;
        const adx = Math.abs(dx);
        if (adx > hw) continue;
        const sideEdge = hw - adx;
        if (sideEdge < 2.9 || y - 62 < 2.8) { palmBase[rowOff + x] = 2; continue; }
        const u = dx / hw;
        let dens = 1.6 + Math.max(0, u) * 5.0 + (u > 0.62 ? 2.5 : 0);
        if (u > -0.78 && u < -0.26 && y > 68 && y < 118) dens = 0.0;
        if (y > 97 && y < 103 && Math.abs(u + 0.1) < 0.62 && Math.abs(y - (100 + u * 3)) < 1.3) dens = 10.5;
        if (y > 107 && y < 113 && Math.abs(u - 0.1) < 0.55 && Math.abs(y - (110 - u * 3)) < 1.2) dens = 9.0;
        if (y > 116) dens += 3.2;
        palmBase[rowOff + x] = bVal < dens ? 2 : 1;
        if (y >= 65 && y <= 84 && sideEdge >= 3.2) palmJoin[rowOff + x] = bVal < dens ? 2 : 1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % P) + P) % P;
    data.fill(0);

    // 1. Plump curved thumb extending right, pulling gently inward
    const thumbPull = pulse(t, 10, 21, 25, 41);
    const thAng = -0.62 - 0.25 * thumbPull;
    drawCapsule(94, 94, 94 + Math.sin(-thAng) * 34.5, 94 - Math.cos(-thAng) * 34.5, 11.2, true);

    // 2. Palm & cuff
    for (let i = 0; i < palmBase.length; i++) {
      const v = palmBase[i];
      if (v) data[i] = v === 2 ? BLACK : WHITE;
    }

    // 3. 4 fingers curling sequentially from pinky to index
    const fingerSpecs = [[44, 68, 30, 8.3], [60, 65, 43, 8.9], [76, 63, 47, 9.1], [92, 65, 41, 8.9]];
    for (let i = 0; i < 4; i++) {
      const [fx, fy, restLen, rad] = fingerSpecs[i];
      const curl = pulse(t, 2 + i * 3, 10 + i * 3, 20 + i * 3, 30 + i * 3);
      drawVertFinger(fx, fy, restLen * (1 - 0.34 * curl), rad);
    }

    // 4. Seamless knuckle overlap + short crisp web creases
    for (let i = 0; i < palmJoin.length; i++) {
      const v = palmJoin[i];
      if (v) data[i] = v === 2 ? BLACK : WHITE;
    }
    for (const wx of [52, 68, 84]) {
      for (let dy = 0; dy < 4; dy++) {
        data[(64 + dy) * size + wx] = BLACK;
        data[(64 + dy) * size + wx + 1] = BLACK;
      }
    }
    for (let j = 0; j < 18; j++) {
      const px = Math.round(92 - j * 0.48 - Math.sin(j * 0.16) * 3.0);
      const py = Math.round(96 - j * 0.65);
      data[py * size + px] = BLACK;
      data[py * size + px + 1] = BLACK;
      data[py * size + px - 2] = WHITE;
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return rubberglove_mono;
},
function(){
const featherduster_mono = (() => {
  // はたき　12fps・40コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const P = 40;

  // Precompute soft PLUMP ROUNDED oval/club feather plume width LUT (NO pointy lotus tips!)
  const LUT = 128;
  const plumeW = new Float32Array(LUT + 1);
  for (let i = 0; i <= LUT; i++) {
    const u = i / LUT; // 0 ferrule base -> 1 plump rounded puff tip
    if (u < 0.72) {
      // Gently broadening fluffy plume shaft toward fat crown
      plumeW[i] = 0.24 + 0.76 * Math.sin((u / 0.72) * Math.PI * 0.5);
    } else {
      // Soft semicircular rounded pillow tip!
      const v = (u - 0.72) / 0.28;
      plumeW[i] = Math.sqrt(Math.max(0, 1 - v * v));
    }
  }

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Tightly rasterized wooden handle
  function drawHandle(angle) {
    const pivX = 28, pivY = 128;
    const baseAng = -0.785 + angle;
    const ux = Math.cos(baseAng), uy = Math.sin(baseAng);
    const vx = -uy, vy = ux;
    const len = 62;

    for (let y = 72; y <= 142; y++) {
      const bRow = bayer[y & 3];
      const rowOff = y * size;
      const py = y - pivY;
      // Solve tight horizontal x span intersecting handle along s in [-9..len], |p| <= 9.5
      const sxCenter = pivX + Math.round((py) * (ux / uy));
      const x0 = Math.max(12, sxCenter - 18);
      const x1 = Math.min(88, sxCenter + 18);
      const sBase = py * uy;
      const pBase = py * vy;
      for (let x = x0; x <= x1; x++) {
        const px = x - pivX;
        const s = px * ux + sBase;
        if (s < -8.5 || s > len) continue;
        const p = px * vx + pBase;
        const hw = s < 0
          ? 7.4 * Math.sqrt(Math.max(0, 1 - (s / 8.5) * (s / 8.5)))
          : 6.8 + (s < len * 0.5 ? s * 0.04 : (len - s) * 0.04) - (s / len) * 0.8;
        const ap = p < 0 ? -p : p;
        if (ap > hw) continue;
        if (hw - ap < 2.6 || s < -6.0) { data[rowOff + x] = BLACK; continue; }
        const lat = p / hw;
        let dens = 3.0 + (lat + 1) * 4.2;
        if (lat < -0.18 && lat > -0.68) dens = 0.0;
        if (((Math.round(p * 2) + ((s * 0.1) | 0)) & 3) === 0 && lat > -0.2) dens += 2.0;
        data[rowOff + x] = bRow[x & 3] < dens ? BLACK : WHITE;
      }
    }
  }

  // Ultra-fast incremental-span feather plume renderer (zero redundant multiplies!)
  function drawFeather(bx, by, angle, length, maxW, layer, bendAmt) {
    const ux = Math.cos(angle), uy = Math.sin(angle);
    const vx = -uy, vy = ux;
    const invLen = 1 / length;
    const flexScale = bendAmt * 17.0;
    const baseDens = layer === 0 ? 8.4 : layer === 1 ? 5.2 : 2.8;
    const flexAbs = Math.abs(flexScale);
    const padP = maxW + flexAbs + 2;

    // Solve exact bounding polygon corners
    const xEnd = bx + ux * length;
    const yEnd = by + uy * length;
    const exX = Math.abs(vx) * padP;
    const exY = Math.abs(vy) * padP;
    const y0 = Math.max(8, Math.floor(Math.min(by, yEnd) - exY));
    const y1 = Math.min(size - 9, Math.ceil(Math.max(by, yEnd) + exY));
    const xMinG = Math.max(8, Math.floor(Math.min(bx, xEnd) - exX));
    const xMaxG = Math.min(size - 9, Math.ceil(Math.max(bx, xEnd) + exX));

    // Exact scanline clipping from linear inequalities: 0 <= s <= length and |p| <= padP
    const absUx = Math.abs(ux), absVx = Math.abs(vx);
    const invAbsUx = absUx > 0.08 ? 1 / ux : 0;
    const invAbsVx = absVx > 0.08 ? 1 / vx : 0;
    const lutMul = LUT * invLen;

    for (let y = y0; y <= y1; y++) {
      const py = y - by;
      const sBase = py * uy;
      const pBase = py * vy;
      let lo = xMinG, hi = xMaxG;
      if (invAbsUx) {
        const a = bx - sBase * invAbsUx;
        const b = bx + (length - sBase) * invAbsUx;
        const sLo = a < b ? a : b;
        const sHi = a < b ? b : a;
        if (sLo > lo) lo = Math.floor(sLo);
        if (sHi < hi) hi = Math.ceil(sHi);
      }
      if (invAbsVx) {
        const a = bx + (-padP - pBase) * invAbsVx;
        const b = bx + (padP - pBase) * invAbsVx;
        const pLo = a < b ? a : b;
        const pHi = a < b ? b : a;
        if (pLo > lo) lo = Math.floor(pLo);
        if (pHi < hi) hi = Math.ceil(pHi);
      }
      if (lo > hi) continue;

      const bRow = bayer[y & 3];
      const rowOff = y * size;
      let s = (lo - bx) * ux + sBase;
      let pRaw = (lo - bx) * vx + pBase;

      for (let x = lo; x <= hi; x++, s += ux, pRaw += vx) {
        if (s < 0 || s > length) continue;
        const u = s * invLen;
        const p = pRaw - flexScale * u * u;
        const hw = maxW * plumeW[(s * lutMul) | 0];
        const ap = p < 0 ? -p : p;
        if (ap > hw) continue;

        if (hw - ap < 2.3 || u > 0.96) {
          data[rowOff + x] = BLACK;
          continue;
        }
        let dens = baseDens;
        const stripe = ((s - ap * 0.75) | 0) & 7;
        if (stripe === 0 || stripe === 1) dens += 1.6;
        else if (stripe === 4) dens -= 1.4;
        if (layer >= 1 && (p < -0.18 * hw || (u > 0.74 && p < 0.30 * hw))) dens = Math.min(dens, 1.0);
        if (layer === 2 && ap < 1.0 && u > 0.16 && u < 0.78) dens = 0.0;
        if (u < 0.24) dens += (0.24 - u) * 16;
        data[rowOff + x] = bRow[x & 3] < dens ? BLACK : WHITE;
      }
    }
  }

  function drawFerrule(fx, fy, angle) {
    const ux = Math.cos(angle), uy = Math.sin(angle);
    const vx = -uy, vy = ux;
    for (let y = 66; y <= 112; y++) {
      const bRow = bayer[y & 3];
      const rowOff = y * size;
      const py = y - fy;
      const sBase = py * uy;
      const pBase = py * vy;
      for (let x = 48; x <= 96; x++) {
        const px = x - fx;
        const s = px * ux + sBase;
        if (s < -7.8 || s > 7.8) continue;
        const hw = 13.5 + s * 0.16;
        const p = px * vx + pBase;
        const ap = p < 0 ? -p : p;
        if (ap > hw) continue;
        if (hw - ap < 2.6 || 7.8 - Math.abs(s) < 2.3) { data[rowOff + x] = BLACK; continue; }
        const lat = p / hw;
        let dens = 4.4 + lat * 5.2;
        if (lat > -0.65 && lat < -0.20) dens = 0.0;
        if (Math.abs(s) < 1.0 && ap < hw - 3) dens = 12.0;
        data[rowOff + x] = bRow[x & 3] < dens ? BLACK : WHITE;
      }
    }
  }

  // Lush plump bouquet of 13 soft overlapping rounded feathers
  const feathers = [
    [-0.95, 52, 13.0, 0],
    [-0.60, 65, 13.8, 0],
    [-0.22, 72, 14.5, 0],
    [0.16, 72, 14.5, 0],
    [0.54, 65, 13.8, 0],
    [0.88, 54, 13.0, 0],
    [-0.72, 54, 12.8, 1],
    [-0.36, 62, 13.8, 1],
    [0.02, 65, 14.2, 1],
    [0.38, 61, 13.6, 1],
    [0.72, 52, 12.4, 1],
    [-0.28, 49, 13.0, 2],
    [0.24, 48, 12.8, 2]
  ];

  return function(frame = 0) {
    const t = ((frame % P) + P) % P;
    const sweep = Math.sin((t * Math.PI * 2) / P);
    const trail = Math.sin(((t - 4) * Math.PI * 2) / P);
    const handleAng = sweep * 0.09;

    data.fill(0);
    drawHandle(handleAng);

    const baseAng = -0.785 + handleAng;
    const fx = 28 + Math.cos(baseAng) * 58;
    const fy = 128 + Math.sin(baseAng) * 58;

    for (let i = 0; i < feathers.length; i++) {
      const [aOff, len, w, layer] = feathers[i];
      drawFeather(fx, fy, baseAng + aOff, len, w, layer, trail * (0.85 + 0.15 * Math.cos(aOff * 2)));
    }
    drawFerrule(fx, fy, baseAng);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return featherduster_mono;
},
function(){
const laundrynet_mono = (() => {
  // 洗濯ネット　12fps・50コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const P = 50;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pulse(t, start, peak, release, end) {
    return clamp(Math.min((t - start) / (peak - start), (end - t) / (end - release)), 0, 1);
  }
  function sdRoundRectFast(dx, dy, hw, hh, r) {
    const qx = (dx < 0 ? -dx : dx) - hw + r;
    const qy = (dy < 0 ? -dy : dy) - hh + r;
    if (qx <= 0 && qy <= 0) return (qx > qy ? qx : qy) - r;
    if (qx <= 0) return qy - r;
    if (qy <= 0) return qx - r;
    return Math.sqrt(qx * qx + qy * qy) - r;
  }

  function drawSlider(sx, sy) {
    const x0 = Math.max(8, Math.floor(sx - 10));
    const x1 = Math.min(size - 9, Math.ceil(sx + 10));
    const y0 = Math.max(18, Math.floor(sy - 10));
    const y1 = Math.min(size - 19, Math.ceil(sy + 24));
    for (let y = y0; y <= y1; y++) {
      const bRow = bayer[y & 3];
      const rowOff = y * size;
      const dy = y - sy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - sx;
        const dHead = sdRoundRectFast(dx, dy + 2, 8.2, 6.2, 2.5);
        if (dHead <= 0) {
          if (dHead > -2.4) { data[rowOff + x] = BLACK; continue; }
          const dens = (dx < -1 && dy < -1) ? 0.0 : 4.5 + dx * 0.44 + (dy + 2) * 0.4;
          data[rowOff + x] = bRow[x & 3] < dens ? BLACK : WHITE;
          continue;
        }
        const dTab = sdRoundRectFast(dx, dy - 12.5, 5.2, 10.0, 3.0);
        if (dTab <= 0) {
          const dHole = sdRoundRectFast(dx, dy - 14.5, 2.0, 3.5, 1.2);
          if (dHole <= 0 || dTab > -2.2) { data[rowOff + x] = BLACK; continue; }
          const dens = dx < -0.5 ? 0.0 : 5.0 + dx * 0.64;
          data[rowOff + x] = bRow[x & 3] < dens ? BLACK : WHITE;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % P) + P) % P;
    const open = pulse(t, 4, 18, 22, 42);
    data.fill(0);

    const cx = 78, cy = 79;
    const hw = 62, hh = 50, rr = 14;
    const invHW = 1 / hw, invHH = 1 / hh;

    for (let y = 26; y <= 132; y++) {
      const bRow = bayer[y & 3];
      const rowOff = y * size;
      const dy = y - cy;
      const v = dy * invHH;
      const sway = Math.sin((y - 28) * 0.085) * 3.4 * open;
      const meshBend = Math.sin(y * 0.06) * 1.4 * open;
      const isZipY = y <= 49;
      const isZipBottom = y >= 46.8;
      const isZipHighlight = y < 36.5;
      const isZipTeeth = y >= 38 && y <= 42;
      const xMin = Math.max(8, Math.floor(cx - hw + sway - 1));
      const xMax = Math.min(size - 9, Math.ceil(cx + hw + sway + 1));
      const vShade = v > 0.55 ? (v - 0.55) * 6.5 : 0;
      const topShadow = y < 56 ? (56 - y) * 0.65 : 0;

      for (let x = xMin; x <= xMax; x++) {
        const bx = x - sway;
        const dx = bx - cx;
        const d = sdRoundRectFast(dx, dy, hw, hh, rr);
        if (d > 0) continue;

        if (d > -3.1) { data[rowOff + x] = BLACK; continue; }
        const bVal = bRow[x & 3];

        // Distinct rose zipper tape across top
        if (isZipY) {
          if (isZipBottom) { data[rowOff + x] = BLACK; continue; }
          if (dx < -hw + 8 || dx > hw - 8) { data[rowOff + x] = bVal < 11.5 ? BLACK : WHITE; continue; }
          let dens = isZipHighlight ? 1.4 : (y > 41 ? 8.2 : 5.8);
          if (isZipTeeth) {
            dens = ((Math.round(bx) >> 1) & 1) === 0 ? (y === 40 ? 13.0 : 8.8) : 1.0;
          }
          data[rowOff + x] = bVal < dens ? BLACK : WHITE;
          continue;
        }

        // Rounded outer piping border with crisp inner stitch seam & bounce glint
        if (d > -9.2) {
          let dens = 1.6;
          if (y > cy + hh - 10 || dx > hw - 10) dens = 6.2;
          if (dx < -hw + 12 && y > cy + 28) dens = 0.0;
          if (d < -7.4 && y < cy + hh - 7) dens = 8.6;
          data[rowOff + x] = bVal < dens ? BLACK : WHITE;
          continue;
        }

        // Crisp airy diamond/square laundry mesh lattice (period 12 -> unmistakably net weave!)
        const mx = bx + meshBend + 240;
        const my = y + 240;
        const a1 = (mx + my) % 12;
        const a2 = (mx - my + 240) % 12;
        const onThread = (a1 < 1.35 || a1 > 10.65 || a2 < 1.35 || a2 > 10.65);

        let dens = 0.0;
        if (onThread) {
          dens = ((x + y) & 1) === 0 ? 6.8 : 3.2;
        }
        const u = dx * invHW;
        dens += vShade + (u > 0.62 ? (u - 0.62) * 5.5 : 0) + topShadow;
        data[rowOff + x] = bVal < dens ? BLACK : WHITE;
      }
    }

    const sliderX = 114 - 66 * open;
    if (open > 0.05) {
      const startX = Math.max(24, Math.floor(sliderX + 2));
      const endX = 124;
      for (let x = startX; x <= endX; x++) {
        const u = (x - startX) / Math.max(1, endX - startX);
        const gap = Math.round(5.4 * open * Math.sin(u * Math.PI));
        if (gap <= 0) continue;
        for (let dy = -gap; dy <= gap; dy++) {
          const py = 40 + dy;
          data[py * size + x] = (Math.abs(dy) === gap || bayer[py & 3][x & 3] < 13.8) ? BLACK : WHITE;
        }
      }
    }

    drawSlider(sliderX, 40);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return laundrynet_mono;
},
function(){
const lintroller_mono = (() => {
  // 粘着クリーナー　12fps・44コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function distSegSq(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const lenSq = dx * dx + dy * dy || 1;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / lenSq, 0, 1);
    const ex = px - (ax + dx * t);
    const ey = py - (ay + dy * t);
    return ex * ex + ey * ey;
  }

  function makeLayer() {
    return new Uint8Array(size * size);
  }

  function outlineStamp(dst, src, x0, y0, x1, y1, r2) {
    const minX = Math.max(3, x0 - 3), maxX = Math.min(size - 4, x1 + 3);
    const minY = Math.max(3, y0 - 3), maxY = Math.min(size - 4, y1 + 3);
    for (let y = minY; y <= maxY; y++) {
      const row = y * size;
      for (let x = minX; x <= maxX; x++) {
        const v = src[row + x];
        if (v) continue;
        let hit = false;
        for (let dy = -3; dy <= 3 && !hit; dy++) {
          const ny = y + dy;
          if (ny < 0 || ny >= size) continue;
          const nrow = ny * size;
          const dy2 = dy * dy;
          for (let dx = -3; dx <= 3; dx++) {
            if (dx * dx + dy2 > r2) continue;
            const nx = x + dx;
            if (nx >= 0 && nx < size && src[nrow + nx]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) dst[row + x] = 2;
      }
    }
    for (let y = minY; y <= maxY; y++) {
      const row = y * size;
      for (let x = minX; x <= maxX; x++) {
        const v = src[row + x];
        if (v) dst[row + x] = v;
      }
    }
  }

  // Static roller body (pre-baked without animated perforation line)
  const staticBuf = makeLayer();
  const rollerLeft = 51;
  const rollerRight = 118;
  const rollerCy = 104;
  const rollerRy = 31;
  const rollerRx = 15;

  // 1) Bent silver wire rod + side axle cap
  const rodLayer = makeLayer();
  const rodPts = [
    [54, 48],
    [32, 66],
    [32, 104],
    [49, 104]
  ];
  for (let y = 40; y <= 116; y++) {
    for (let x = 22; x <= 58; x++) {
      let best = 1e9;
      let segIdx = 0;
      for (let s = 0; s < 3; s++) {
        const d2 = distSegSq(x, y, rodPts[s][0], rodPts[s][1], rodPts[s + 1][0], rodPts[s + 1][1]);
        if (d2 < best) { best = d2; segIdx = s; }
      }
      if (best <= 21) {
        const d = Math.sqrt(best);
        let density = 4.5;
        if (segIdx === 0) {
          // angled upper arm: bright upper-left edge
          const nx = (x - 43) * 0.65 + (y - 57) * 0.76;
          density = nx < -1.2 ? 0.0 : nx < 1.2 ? 2.5 : nx < 3.0 ? 9.5 : 13.5;
        } else if (segIdx === 1) {
          // vertical stem: gleaming left side
          const dx = x - 32;
          density = dx < -1.5 ? 0.5 : dx < 0.8 ? 1.5 : dx < 2.5 ? 8.5 : 12.5;
        } else {
          // horizontal axle into roll
          const dy = y - 104;
          density = dy < -1.2 ? 0.0 : dy < 1.2 ? 4.0 : 12.0;
        }
        if (d > 3.9) density = 14.0;
        rodLayer[y * size + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }
  }
  outlineStamp(staticBuf, rodLayer, 20, 38, 60, 118, 7);

  // Small metal axle boss where shaft enters left cap of roll
  const bossLayer = makeLayer();
  for (let y = 92; y <= 116; y++) {
    for (let x = 40; x <= 57; x++) {
      const dx = (x - 48) / 7.5;
      const dy = (y - 104) / 10.5;
      if (dx * dx + dy * dy <= 1.0) {
        let density = 3.5 + (y - 94) * 0.42;
        if (y < 99) density = 0.0;
        else if (y > 109) density += 3.5;
        bossLayer[y * size + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }
  }
  outlineStamp(staticBuf, bossLayer, 38, 90, 59, 118, 6);

  // 2) Angled red grip handle (upper-left)
  const handleLayer = makeLayer();
  const hAx = 34, hAy = 28, hBx = 63, hBy = 49;
  const hLenX = hBx - hAx, hLenY = hBy - hAy;
  const hLenSq = hLenX * hLenX + hLenY * hLenY;
  const hLen = Math.sqrt(hLenSq);
  const hxU = hLenX / hLen, hyU = hLenY / hLen;
  const nxU = -hyU, nyU = hxU; // normal pointing up-right

  for (let y = 14; y <= 66; y++) {
    for (let x = 18; x <= 80; x++) {
      const px = x - hAx, py = y - hAy;
      const along = clamp(px * hxU + py * hyU, 0, hLen);
      const t = along / hLen;
      const cx = hAx + hxU * along;
      const cy = hAy + hyU * along;
      const ex = x - cx, ey = y - cy;
      const rad = 10.6 - 1.2 * Math.abs(t - 0.5) + 0.6 * Math.sin(t * Math.PI);
      const d2 = ex * ex + ey * ey;
      if (d2 <= rad * rad) {
        const perp = (ex * nxU + ey * nyU) / rad; // -1 bottom-left, +1 top-right
        // Woodcut dark-mid red handle with crisp white top specular ribbon
        let density = 8.4;
        if (perp > 0.36 && perp < 0.72 && t > 0.14 && t < 0.84) {
          density = 0.0; // glossy white highlight streak
        } else if (perp > 0.22 && perp < 0.84) {
          density = 4.2 + Math.abs(perp - 0.54) * 5;
        } else if (perp < -0.25) {
          density = 11.5 + (-perp - 0.25) * 6;
        }
        // Subtle flared end collar rings
        if (t > 0.88) {
          density = perp > 0.3 ? 6.5 : 13.5;
        } else if (t > 0.82 && t <= 0.86) {
          density = 14.5;
        }
        // End-cap shading
        if (t < 0.08 && perp > -0.2 && perp < 0.55) {
          density = Math.max(0, density - 3.5);
        }
        // Fine engraved cross-lines for grip texture
        if (t > 0.18 && t < 0.78 && perp > -0.45 && perp < 0.18) {
          const rib = ((Math.round(along * 0.9) % 4) === 0);
          if (rib) density += 2.2;
        }
        // Bottom-right cap shadow separating handle from rod
        if (Math.abs(perp) > 0.92) density = 14.0;
        handleLayer[y * size + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }
  }
  outlineStamp(staticBuf, handleLayer, 16, 12, 82, 68, 8);

  // 3) White cylindrical paper roll + exposed right cardboard core face
  const rollLayer = makeLayer();
  const coreX0 = rollerRight;
  for (let y = rollerCy - rollerRy - 2; y <= rollerCy + rollerRy + 2; y++) {
    for (let x = rollerLeft - rollerRx - 1; x <= rollerRight + rollerRx + 2; x++) {
      const dy = y - rollerCy;
      const ady = Math.abs(dy);
      if (ady > rollerRy) continue;
      const halfSpanX = rollerRx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (rollerRy * rollerRy)));
      const leftEdge = rollerLeft - halfSpanX * 0.62;
      const rightEdge = rollerRight + halfSpanX;
      if (x < leftEdge || x > rightEdge) continue;

      const onRightFace = ((x - coreX0) / rollerRx) * ((x - coreX0) / rollerRx) + (dy / rollerRy) * (dy / rollerRy) <= 1.0;
      if (onRightFace) {
        const rxn = (x - coreX0) / rollerRx;
        const ryn = dy / rollerRy;
        const r2 = rxn * rxn + ryn * ryn;
        const r = Math.sqrt(r2);
        // Inner hollow tube hole
        if (r < 0.37) {
          const hx = (x - (coreX0 + 1.5)) / (rollerRx * 0.37);
          const hy = (y - (rollerCy + 1)) / (rollerRy * 0.37);
          const hr = Math.sqrt(hx * hx + hy * hy);
          const density = hr < 0.52 ? 15.2 : hx < -0.15 ? 7.5 : 13.0;
          rollLayer[y * size + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
        } else if (r < 0.45) {
          rollLayer[y * size + x] = 2; // crisp core lip ring
        } else if (r < 0.59) {
          // Cardboard core thickness bevel
          const dCard = ryn > 0.2 ? 9.5 : rxn > 0.1 ? 6.5 : 2.5;
          rollLayer[y * size + x] = bayer[y & 3][x & 3] < dCard ? 2 : 1;
        } else if (r < 0.65) {
          rollLayer[y * size + x] = bayer[y & 3][x & 3] < 13.0 ? 2 : 1;
        } else {
          // Spiral layered edge of adhesive paper sheets
          const spiral = Math.sin(r * 34) > 0.55;
          let density = ryn < -0.35 ? 0.6 : ryn > 0.35 ? 4.8 + ryn * 4 : 1.5 + rxn * 2.2;
          if (spiral && r > 0.68 && r < 0.94) density += 3.8;
          rollLayer[y * size + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
        }
      } else {
        // Curved outer cylindrical surface of white adhesive paper
        const yn = dy / rollerRy; // -1 top, +1 bottom
        // Rim line separating front cylinder from right oval face
        const dxFace = coreX0 - Math.sqrt(Math.max(0, 1 - yn * yn)) * rollerRx - x;
        if (dxFace < 2.2 && dxFace > -1.0) {
          rollLayer[y * size + x] = 2;
          continue;
        }
        let density = 0.0;
        if (yn < -0.78) {
          density = 4.2 + (-yn - 0.78) * 18;
        } else if (yn < -0.58) {
          density = 1.1;
        } else if (yn < 0.12) {
          density = 0.0; // crisp snowy white sunlit band
        } else if (yn < 0.48) {
          density = (yn - 0.12) * 5.8;
        } else if (yn < 0.78) {
          density = 2.1 + (yn - 0.48) * 12.5;
        } else {
          density = 5.9 + (yn - 0.78) * 26.0;
        }
        // Subtle vertical curvature shading near far left edge
        const leftRimDist = x - leftEdge;
        if (leftRimDist < 5.5) density += (5.5 - leftRimDist) * 0.95;
        // Delicate paper grain stipple (very sparse)
        if (yn > -0.55 && yn < 0.42 && hash2(x >> 1, y >> 1) > 0.94) density += 1.8;
        rollLayer[y * size + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
      }
    }
  }
  outlineStamp(staticBuf, rollLayer, 36, 70, 136, 138, 8);

  // Clean horizontal-curved perforation tear line bounds
  return function(frame = 0) {
    const t = ((frame % 44) + 44) % 44;
    const roll = Math.sin(t * Math.PI / 22);
    const shiftX = Math.round(7 * roll);
    const angle = 0.08 + roll * 0.92; // rolls smoothly up and down on front face

    data.fill(0);
    for (let y = 0; y < size; y++) {
      const row = y * size;
      const sxStart = Math.max(0, -shiftX);
      const sxEnd = Math.min(size, size - shiftX);
      for (let sx = sxStart; sx < sxEnd; sx++) {
        const v = staticBuf[row + sx];
        if (v) data[row + sx + shiftX] = v === 2 ? BLACK : WHITE;
      }
    }

    // Wrap dashed perforation line + subtle lifted paper edge around the curved roll
    const sinA = Math.sin(angle);
    const cosA = Math.cos(angle);
    if (cosA > 0.12) {
      const tearY = rollerCy + sinA * (rollerRy - 1.5);
      const tearX0 = rollerLeft - Math.sqrt(Math.max(0, 1 - sinA * sinA)) * rollerRx * 0.56 + 2;
      const tearX1 = coreX0 - Math.sqrt(Math.max(0, 1 - sinA * sinA)) * rollerRx - 2.5;
      const dashLen = 6;
      const gapLen = 4;
      const ty = Math.round(tearY);
      const thick = cosA > 0.55 ? 2 : 1;
      for (let x = Math.ceil(tearX0); x <= Math.floor(tearX1); x++) {
        const tx = x + shiftX;
        if (tx < 0 || tx >= size) continue;
        const local = Math.floor(x - rollerLeft + 30) % (dashLen + gapLen);
        if (local < dashLen) {
          for (let k = 0; k < thick; k++) {
            const py = ty + k;
            if (py >= rollerCy - rollerRy + 3 && py <= rollerCy + rollerRy - 3) {
              if (rollLayer[py * size + x]) {
                data[py * size + tx] = BLACK;
              }
            }
          }
        }
        // Subtle crisp white highlight edge right above the tear seam on shaded bottom
        if (sinA > 0.32 && local < dashLen + 1) {
          const py = ty - 1;
          if (py >= rollerCy - rollerRy + 3 && rollLayer[py * size + x]) {
            data[py * size + tx] = WHITE;
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return lintroller_mono;
},
function(){
const toiletbrush_mono = (() => {
  // トイレブラシ　12fps・42コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const INV_SQ2 = 0.70710678;

  // Sparse-neighbor rounded outline helper (only scans around filled pixels -> very fast!)
  function addOutline(src, w, h, r2) {
    const out = new Uint8Array(w * h);
    const maxD = r2 > 6 ? 3 : 2;
    const offsets = [];
    for (let dy = -maxD; dy <= maxD; dy++) {
      for (let dx = -maxD; dx <= maxD; dx++) {
        if (dx * dx + dy * dy <= r2 && (dx || dy)) offsets.push([dx, dy]);
      }
    }
    for (let y = 0; y < h; y++) {
      const row = y * w;
      for (let x = 0; x < w; x++) {
        const v = src[row + x];
        if (!v) continue;
        out[row + x] = v;
        for (let k = 0; k < offsets.length; k++) {
          const nx = x + offsets[k][0];
          const ny = y + offsets[k][1];
          if (nx >= 0 && nx < w && ny >= 0 && ny < h) {
            const ni = ny * w + nx;
            if (!out[ni]) out[ni] = 2;
          }
        }
      }
    }
    // Re-apply interior pixels cleanly over outline stamps
    for (let i = 0; i < src.length; i++) {
      if (src[i]) out[i] = src[i];
    }
    return out;
  }

  // Handle + collar in compact local buffer
  const stickW = 84, stickH = 84;
  const stickBuf = new Uint8Array(stickW * stickH);
  const stickOx = 22, stickOy = 22;

  for (let ly = 0; ly < stickH; ly++) {
    const y = ly + stickOy;
    const bRow = bayer[y & 3];
    for (let lx = 0; lx < stickW; lx++) {
      const x = lx + stickOx;
      const dx = x - 33, dy = y - 31;
      const u = (dx + dy) * INV_SQ2;
      const v = (dx - dy) * INV_SQ2;

      let inside = false;
      let density = 5.8;

      if (u >= -10 && u <= 60) {
        const halfW = u < 4
          ? 13.8 * Math.sqrt(Math.max(0, 1 - ((4 - u) / 14) * ((4 - u) / 14)))
          : u < 48
            ? 13.8 - (u - 4) * 0.155
            : 7.0;
        if (Math.abs(v) <= halfW) {
          const hx = (u - 5.2) / 5.4;
          const hy = v / 4.4;
          const h2 = hx * hx + hy * hy;
          if (h2 <= 1.0) continue;
          inside = true;
          const vn = v / Math.max(1, halfW);
          if (vn > 0.22 && vn < 0.72 && u > 12 && u < 49) {
            density = 0.0;
          } else if (vn > 0.02 && vn < 0.85) {
            density = 4.2 + Math.abs(vn - 0.45) * 3.6;
          } else if (vn <= -0.15) {
            density = 9.4 + (-vn - 0.15) * 5.0;
          } else {
            density = 6.2;
          }
          if (h2 > 1.0 && h2 < 1.85) {
            density = vn > 0 ? 13.5 : 15.0;
          }
        }
      }

      if (u >= 45 && u <= 67) {
        const cu = (u - 56.5) / 10.8;
        const cv = v / 12.0;
        if (cu * cu + cv * cv <= 1.0) {
          inside = true;
          const vn = v / 12.0;
          if (u < 51.0) {
            density = 13.6;
          } else if (vn > 0.14 && vn < 0.72 && u > 52 && u < 62) {
            density = 0.0;
          } else if (vn > -0.15) {
            density = 4.2;
          } else {
            density = 10.6 + (-vn) * 4.2;
          }
          if (u > 64.2) density = 14.0;
        }
      }

      if (inside) {
        stickBuf[ly * stickW + lx] = bRow[x & 3] < density ? 2 : 1;
      }
    }
  }
  const stickOut = addOutline(stickBuf, stickW, stickH, 7);

  // Convert stickOut into pre-baked 32-bit colors for zero-branch blit
  const stick32 = new Uint32Array(stickW * stickH);
  for (let i = 0; i < stickOut.length; i++) {
    const v = stickOut[i];
    if (v) stick32[i] = v === 2 ? BLACK : WHITE;
  }

  // Bristle head in compact local buffer
  const headW = 92, headH = 92;
  const headBuf = new Uint8Array(headW * headH);
  const headCx = 46, headCy = 46;

  // Precompute tuft lengths once (no sqrt inside pixel loop!)
  const tufts = [];
  const tuftCount = 26;
  for (let i = 0; i < tuftCount; i++) {
    const a = (i / tuftCount) * Math.PI * 2 + (hash2(i, 17) - 0.5) * 0.14;
    const len = 30.5 + hash2(i, 31) * 7.0;
    const ca = Math.cos(a), sa = Math.sin(a);
    const stretch = 1.0 + 0.16 * (ca * sa * 2);
    const totalLen = len * stretch;
    const w = 5.2 + hash2(i, 43) * 2.0;
    tufts.push({
      dx: ca,
      dy: sa,
      tx: ca * totalLen,
      ty: sa * totalLen,
      len: totalLen,
      w,
      endR2: (w * 0.48) * (w * 0.48),
      minX: Math.min(ca * 14, ca * totalLen) - w - 1,
      maxX: Math.max(ca * 14, ca * totalLen) + w + 1,
      minY: Math.min(sa * 14, sa * totalLen) - w - 1,
      maxY: Math.max(sa * 14, sa * totalLen) + w + 1
    });
  }

  // Rasterize oval core first
  for (let ly = 0; ly < headH; ly++) {
    const ry = ly - headCy;
    for (let lx = 0; lx < headW; lx++) {
      const rx = lx - headCx;
      const u = (rx + ry) * INV_SQ2;
      const v = (rx - ry) * INV_SQ2;
      if (u * u * (1 / 900) + v * v * (1 / 529) <= 1.0) {
        headBuf[ly * headW + lx] = 1;
      }
    }
  }
  // Stamp each tuft strictly within its tiny bounding box!
  for (let i = 0; i < tuftCount; i++) {
    const tf = tufts[i];
    const x0 = Math.max(3, Math.floor(headCx + tf.minX));
    const x1 = Math.min(headW - 4, Math.ceil(headCx + tf.maxX));
    const y0 = Math.max(3, Math.floor(headCy + tf.minY));
    const y1 = Math.min(headH - 4, Math.ceil(headCy + tf.maxY));
    for (let ly = y0; ly <= y1; ly++) {
      const ry = ly - headCy;
      for (let lx = x0; lx <= x1; lx++) {
        const idx = ly * headW + lx;
        if (headBuf[idx]) continue;
        const rx = lx - headCx;
        const proj = rx * tf.dx + ry * tf.dy;
        if (proj < 14 || proj > tf.len + tf.w * 0.5) continue;
        const perp = rx * (-tf.dy) + ry * tf.dx;
        const frac = proj / tf.len;
        if (frac <= 1.02 && Math.abs(perp) <= tf.w * (1.12 - frac * 0.62)) {
          headBuf[idx] = frac > 0.72 ? 3 : 1; // 3 marks outer tip zone
        } else {
          const ex = rx - tf.tx, ey = ry - tf.ty;
          if (ex * ex + ey * ey <= tf.endR2) headBuf[idx] = 3;
        }
      }
    }
  }

  // Shade filled bristle pixels (skip empty background!)
  for (let ly = 0; ly < headH; ly++) {
    const ry = ly - headCy;
    const bRow = bayer[ly & 3];
    for (let lx = 0; lx < headW; lx++) {
      const idx = ly * headW + lx;
      const m = headBuf[idx];
      if (!m) continue;
      const rx = lx - headCx;
      const u = (rx + ry) * INV_SQ2;
      const v = (rx - ry) * INV_SQ2;
      const vn = clamp(v / 26, -1, 1);
      const un = clamp(u / 32, -1, 1);
      let density = 0.0;

      if (vn < -0.15) density = (-vn - 0.15) * 6.5 + Math.max(0, un) * 2.0;
      if (un > 0.45 && vn < 0.2) density += (un - 0.45) * 6.0;

      const radialSq = rx * rx + ry * ry;
      if (radialSq > 196) {
        const ang = Math.atan2(ry, rx);
        const spoke = Math.abs(Math.sin(ang * 13));
        const spoke2 = Math.abs(Math.sin(ang * 19 + 1.1));
        if (spoke < 0.14 && hash2(lx >> 1, ly >> 1) > 0.28) {
          density += vn > 0.15 ? 4.2 : 7.8;
        } else if (radialSq > 400 && spoke2 < 0.12 && vn < 0.1) {
          density += 6.2;
        }
        if (m === 3 && spoke < 0.24) density = Math.max(density, 10.2);
      }
      if (vn > 0.18 && un > -0.55 && un < 0.5 && density < 4.0) density = 0.0;
      if (vn < -0.55 && radialSq > 400) density += 2.8;

      headBuf[idx] = bRow[lx & 3] < density ? 2 : 1;
    }
  }
  const headOut = addOutline(headBuf, headW, headH, 7);
  const head32 = new Uint32Array(headW * headH);
  for (let i = 0; i < headOut.length; i++) {
    const v = headOut[i];
    if (v) head32[i] = v === 2 ? BLACK : WHITE;
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = ((frame % 42) + 42) % 42;
    const press = pulse(t, 4, 14, 19, 34);
    const twist = Math.sin(t * Math.PI / 7) * press;

    data.fill(0);

    // 1) Draw bristle head using incremental DDA stepping (zero mul/round in inner loop!)
    const hCx = 99 + ((4 * twist) | 0);
    const hCy = 100 + ((1.5 * press) | 0);
    const invSx = 1 / (1.0 + 0.14 * press);
    const invSy = 1 / (1.0 - 0.12 * press);
    const hAng = twist * 0.11;
    const hc = Math.cos(hAng), hs = Math.sin(hAng);
    const hdxX = hc * invSx, hdyX = -hs * invSy;
    const hdxY = hs * invSx, hdyY = hc * invSy;
    const hx0 = Math.max(4, hCx - 48), hx1 = Math.min(size - 5, hCx + 48);
    const hy0 = Math.max(4, hCy - 48), hy1 = Math.min(size - 5, hCy + 48);

    let ryRow = (hx0 - hCx) * hdyX + (hy0 - hCy) * hdyY + headCy + 0.5;
    let rxRow = (hx0 - hCx) * hdxX + (hy0 - hCy) * hdxY + headCx + 0.5;
    for (let y = hy0; y <= hy1; y++) {
      let rx = rxRow, ry = ryRow;
      const dRow = y * size;
      for (let x = hx0; x <= hx1; x++) {
        const ix = rx | 0, iy = ry | 0;
        if (ix >= 0 && ix < headW && iy >= 0 && iy < headH) {
          const col = head32[iy * headW + ix];
          if (col) data[dRow + x] = col;
        }
        rx += hdxX;
        ry += hdyX;
      }
      rxRow += hdxY;
      ryRow += hdyY;
    }

    // 2) Draw handle + collar using incremental DDA stepping
    const pivX = 79 + ((3.5 * press + 1.5 * twist) | 0);
    const pivY = 77 + ((5.0 * press) | 0);
    const sAng = twist * 0.14;
    const sc = Math.cos(sAng), ss = Math.sin(sAng);
    const pivLx = 79 - stickOx + 0.5, pivLy = 77 - stickOy + 0.5;
    const sx0 = 10, sx1 = 108, sy0 = 10, sy1 = 108;

    let lxRow = (sx0 - pivX) * sc + (sy0 - pivY) * ss + pivLx;
    let lyRow = -(sx0 - pivX) * ss + (sy0 - pivY) * sc + pivLy;
    for (let y = sy0; y <= sy1; y++) {
      let lx = lxRow, ly = lyRow;
      const dRow = y * size;
      for (let x = sx0; x <= sx1; x++) {
        const ix = lx | 0, iy = ly | 0;
        if (ix >= 0 && ix < stickW && iy >= 0 && iy < stickH) {
          const col = stick32[iy * stickW + ix];
          if (col) data[dRow + x] = col;
        }
        lx += sc;
        ly -= ss;
      }
      lxRow += ss;
      lyRow += sc;
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return toiletbrush_mono;
},
function(){
const doorchain_mono = (() => {
  // ドアチェーン　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function sdRoundRect(px, py, cx, cy, hw, hh, r) {
    const dx = Math.abs(px - cx) - hw + r;
    const dy = Math.abs(py - cy) - hh + r;
    const ox = dx > 0 ? dx : 0, oy = dy > 0 ? dy : 0;
    return Math.sqrt(ox * ox + oy * oy) + Math.min(Math.max(dx, dy), 0) - r;
  }

  // Fast pre-baked 32-bit hardware plate layer for instant data.set() per frame!
  const plates32 = new Uint32Array(size * size);

  // Left vertical anchor plate: x 16..51, y 35..106
  const lpCx = 33.5, lpCy = 70.5, lpHw = 17.5, lpHh = 35.5, lpR = 7.5;
  for (let y = 33; y <= 108; y++) {
    const row = y * size;
    const bRow = bayer[y & 3];
    for (let x = 14; x <= 53; x++) {
      const sd = sdRoundRect(x, y, lpCx, lpCy, lpHw, lpHh, lpR);
      if (sd > 0) continue;
      if (sd > -2.8) {
        plates32[row + x] = BLACK;
        continue;
      }
      const inner = sdRoundRect(x, y, lpCx, lpCy, lpHw - 5, lpHh - 5, 4.5);
      let density = 4.2 + (y - 36) * 0.04;
      if (inner > 0) {
        if (y < 43) density = 0.0;
        else if (y > 97) density = 10.6;
        else if (x < 24) density = 1.6;
        else density = 8.4;
      } else {
        const sheen = (x - 20) + (y - 45) * 0.65;
        if (sheen > 9 && sheen < 22) density = 0.4;
        else if (sheen >= 22 && sheen < 28) density = 2.4;
        else density = 5.0 + (y - 45) * 0.03;
      }
      for (const [sx, sy] of [[33.5, 47], [33.5, 94]]) {
        const dx = x - sx, dy = y - sy;
        const d2 = dx * dx + dy * dy;
        if (d2 <= 38 && d2 > 22) density = 13.5;
        else if (d2 <= 22) {
          if (Math.abs(dx - dy) < 1.1 && d2 < 12) density = 15.0;
          else if (dx + dy < -1.5) density = 0.0;
          else density = 6.8;
        }
      }
      plates32[row + x] = bRow[x & 3] < density ? BLACK : WHITE;
    }
  }

  // Right horizontal slide track plate: x 56..140, y 46..95 (brighter brushed silver!)
  const rpCx = 98, rpCy = 70.5, rpHw = 42, rpHh = 24.5, rpR = 8.0;
  for (let y = 44; y <= 97; y++) {
    const row = y * size;
    const bRow = bayer[y & 3];
    for (let x = 54; x <= 142; x++) {
      const sd = sdRoundRect(x, y, rpCx, rpCy, rpHw, rpHh, rpR);
      if (sd > 0) continue;
      if (sd > -2.8) {
        plates32[row + x] = BLACK;
        continue;
      }
      const inner = sdRoundRect(x, y, rpCx, rpCy, rpHw - 5.2, rpHh - 5.2, 4.5);
      let density = 3.8;
      if (inner > 0) {
        if (y < 54) density = 0.0;
        else if (y > 86) density = 10.6;
        else if (x < 64) density = 1.4;
        else density = 8.5;
      } else {
        const sheen = (x - 62) * 0.55 + (y - 52) * 1.1;
        if (sheen > 5 && sheen < 18) density = 0.0;
        else if (y < 61) density = 2.0;
        else if (y > 79) density = 7.4 + (y - 79) * 0.42;
        else density = 4.2;
      }

      const slotSd = sdRoundRect(x, y, 95, 70.5, 25, 4.0, 4.0);
      const khdx = x - 71, khdy = y - 70.5;
      const kh2 = khdx * khdx + khdy * khdy;
      if (slotSd < 0 || kh2 < 78) {
        if (slotSd > -2.0 && y > 70 && kh2 >= 62) density = 1.8;
        else if (slotSd > -2.2 && y <= 70) density = 14.8;
        else density = 15.6;
      } else if (slotSd < 2.2 || kh2 < 110) {
        density = y < 70.5 ? 10.8 : 0.0;
      }

      const rdx = x - 128, rdy = y - 70.5;
      const rd2 = rdx * rdx + rdy * rdy;
      if (rd2 <= 36 && rd2 > 22) density = 13.5;
      else if (rd2 <= 22) {
        if (Math.abs(rdx) < 1.1 && Math.abs(rdy) < 3.4) density = 15.2;
        else if (rdy < -0.5) density = 0.0;
        else density = 7.6;
      }

      plates32[row + x] = bRow[x & 3] < density ? BLACK : WHITE;
    }
  }

  // Pre-bake dome stud pin (22x22) for instant blit
  const pinSize = 22, pinHalf = 11;
  const pin32 = new Uint32Array(pinSize * pinSize);
  const pinR = 9.8, pinIn = (pinR - 2.3) * (pinR - 2.3);
  for (let py = 0; py < pinSize; py++) {
    const dy = py - pinHalf;
    const bRow = bayer[py & 3];
    for (let px = 0; px < pinSize; px++) {
      const dx = px - pinHalf;
      const d2 = dx * dx + dy * dy;
      if (d2 > pinR * pinR) continue;
      if (d2 > pinIn) {
        pin32[py * pinSize + px] = BLACK;
      } else {
        const nx = dx / pinR, ny = dy / pinR;
        let density = 4.0 + (ny + 0.4) * 5.8 + nx * 2.0;
        if ((nx + 0.32) * (nx + 0.32) + (ny + 0.32) * (ny + 0.32) < 0.16) density = 0.0;
        else if (ny > 0.42) density += 3.0;
        pin32[py * pinSize + px] = bRow[px & 3] < density ? BLACK : WHITE;
      }
    }
  }

  function blitPin(cx, cy) {
    const ox = ((cx - pinHalf + 0.5) | 0);
    const oy = ((cy - pinHalf + 0.5) | 0);
    for (let py = 0; py < pinSize; py++) {
      const ty = oy + py;
      if (ty < 0 || ty >= size) continue;
      const dRow = ty * size + ox;
      const sRow = py * pinSize;
      for (let px = 0; px < pinSize; px++) {
        const col = pin32[sRow + px];
        if (col) data[dRow + px] = col;
      }
    }
  }

  // Zero-sqrt fast flat oval link
  function drawFlatLink(cx, cy, angle) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const icx = cx | 0, icy = cy | 0;
    const box = 12;
    const x0 = Math.max(0, icx - box), x1 = Math.min(size - 1, icx + box);
    const y0 = Math.max(0, icy - box), y1 = Math.min(size - 1, icy + box);
    let uRow = (x0 - cx) * c + (y0 - cy) * s;
    let vRow = -(x0 - cx) * s + (y0 - cy) * c;
    for (let y = y0; y <= y1; y++) {
      let u = uRow, v = vRow;
      const dRow = y * size;
      const bRow = bayer[y & 3];
      for (let x = x0; x <= x1; x++) {
        const u2 = u * u, v2 = v * v;
        const outer = u2 * (1 / 110.25) + v2 * (1 / 46.24);
        if (outer <= 1.0) {
          const inner = u2 * (1 / 20.25) + v2 * (1 / 6.76);
          if (inner >= 0.78) {
            if (outer > 0.60 || inner < 1.22) {
              data[dRow + x] = BLACK;
            } else {
              const density = v < -0.5 ? 0.0 : v < 1.4 ? 4.2 : 9.4;
              data[dRow + x] = bRow[x & 3] < density ? BLACK : WHITE;
            }
          }
        }
        u += c;
        v -= s;
      }
      uRow += s;
      vRow += c;
    }
  }

  // Zero-sqrt fast edge-on pill link
  function drawEdgeLink(cx, cy, angle) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const icx = cx | 0, icy = cy | 0;
    const box = 11;
    const x0 = Math.max(0, icx - box), x1 = Math.min(size - 1, icx + box);
    const y0 = Math.max(0, icy - box), y1 = Math.min(size - 1, icy + box);
    let uRow = (x0 - cx) * c + (y0 - cy) * s;
    let vRow = -(x0 - cx) * s + (y0 - cy) * c;
    for (let y = y0; y <= y1; y++) {
      let u = uRow, v = vRow;
      const dRow = y * size;
      const bRow = bayer[y & 3];
      for (let x = x0; x <= x1; x++) {
        const au = u < 0 ? -u : u;
        const av = v < 0 ? -v : v;
        const ex = au > 5.4 ? au - 5.4 : 0;
        const d2 = ex * ex + av * av;
        if (d2 <= 17.64) {
          if (d2 > 5.29) data[dRow + x] = BLACK;
          else {
            const density = v < -0.4 ? 0.0 : v < 0.8 ? 3.8 : 9.8;
            data[dRow + x] = bRow[x & 3] < density ? BLACK : WHITE;
          }
        }
        u += c;
        v -= s;
      }
      uRow += s;
      vRow += c;
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const slide = pulse(t, 3, 18, 26, 43);

    data.set(plates32);

    const startX = 41, startY = 70.5;
    const endX = 71 + ((45 * slide + 0.5) | 0);
    const sag = 51 - 22 * slide;
    const linkCount = 9;

    for (let i = 0; i < linkCount; i++) {
      const u = i / (linkCount - 1);
      const x = startX + (endX - startX) * (0.5 - 0.5 * Math.cos(Math.PI * u));
      const y = startY + sag * Math.sin(Math.PI * u);
      const tx = (endX - startX) * 0.5 * Math.PI * Math.sin(Math.PI * u);
      const ty = sag * Math.PI * Math.cos(Math.PI * u);
      const angle = Math.atan2(ty, tx);
      if (i & 1) drawFlatLink(x, y, angle);
      else drawEdgeLink(x, y, angle);
    }

    blitPin(startX, startY);
    blitPin(endX, 70.5);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return doorchain_mono;
},
function(){
const coolerbox_mono = (() => {
  // クーラーボックス　12fps・50コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const bayer = new Uint8Array([
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ]);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function sdRoundRect(px, py, cx, cy, hw, hh, r) {
    const dx = Math.abs(px - cx) - hw + r;
    const dy = Math.abs(py - cy) - hh + r;
    const ox = dx > 0 ? dx : 0, oy = dy > 0 ? dy : 0;
    return Math.sqrt(ox * ox + oy * oy) + Math.min(Math.max(dx, dy), 0) - r;
  }

  // Pre-baked 32-bit static cooler shell for instant data.set()
  const box32 = new Uint32Array(size * size);

  for (let y = 70; y <= 137; y++) {
    const row = y * size;
    const bOff = (y & 3) << 2;
    for (let x = 25; x <= 131; x++) {
      const sd = sdRoundRect(x, y, 78, 103.5, 51, 31.5, 11.5);
      if (sd > 0) continue;
      if (sd > -3.0) {
        box32[row + x] = BLACK;
        continue;
      }
      const u = clamp((x - 30) / 96, 0, 1);
      const v = clamp((y - 76) / 56, 0, 1);
      let density = 8.0 + v * 2.2;
      if (y < 82) density = 12.2 + (82 - y) * 0.45;
      if (u < 0.08) density = 11.0;
      else if (u > 0.90) density = 11.4;
      if (x >= 38 && x <= 57 && y >= 85 && y <= 119) {
        if (x >= 41 && x <= 50 && y >= 87 && y <= 112) density = 0.0;
        else density = 2.8;
      }
      if (x >= 107 && x <= 113 && y >= 86 && y <= 115) density = 4.4;
      if (y >= 122 && y < 126) density = 13.5;
      else if (y >= 126) density = 11.2 + (y - 126) * 0.35;
      if (x >= 63 && x <= 93 && y < 91) density = Math.max(density, 12.6);
      box32[row + x] = bayer[bOff | (x & 3)] < density ? BLACK : WHITE;
    }
  }

  for (let y = 40; y <= 82; y++) {
    const row = y * size;
    const bOff = (y & 3) << 2;
    for (let x = 19; x <= 137; x++) {
      const sd = sdRoundRect(x, y, 78, 60.5, 57, 18.5, 8.5);
      if (sd > 0) continue;
      if (sd > -3.0) {
        box32[row + x] = BLACK;
        continue;
      }
      let density = 0.0;
      if (y < 49) density = 1.6;
      else if (y >= 55 && y <= 63) density = 0.0;
      else if (y > 63 && y <= 66) density = 3.2;
      else if (y > 66 && y <= 72) density = 1.2 + (y - 66) * 0.35;
      else if (y > 72) density = 5.0 + (y - 72) * 1.4;
      if (x < 29) density += 2.0;
      else if (x > 125) density += 2.8;
      if (x >= 62 && x <= 94 && y >= 68) density = Math.max(density, 11.0);
      box32[row + x] = bayer[bOff | (x & 3)] < density ? BLACK : WHITE;
    }
  }

  // Pre-baked knob (20x24) and latch (28x26) sprites for zero-cost blit per frame
  const knobW = 20, knobH = 24;
  const knob32 = new Uint32Array(knobW * knobH);
  for (let py = 0; py < knobH; py++) {
    const dy = (py - 12) / 10.2;
    const bOff = (py & 3) << 2;
    for (let px = 0; px < knobW; px++) {
      const dx = (px - 10) / 8.4;
      const d2 = dx * dx + dy * dy;
      if (d2 > 1.0) continue;
      if (d2 > 0.54) knob32[py * knobW + px] = BLACK;
      else {
        let density = 2.6 + (dy + 0.5) * 6.2;
        if (dx < 0.0 && dy < -0.1) density = 0.0;
        else if (dy > 0.35) density += 3.6;
        knob32[py * knobW + px] = bayer[bOff | (px & 3)] < density ? BLACK : WHITE;
      }
    }
  }

  const latchW = 28, latchH = 26;
  const latch32 = new Uint32Array(latchW * latchH);
  for (let py = 0; py < latchH; py++) {
    const dy = py - 13;
    const bOff = (py & 3) << 2;
    for (let px = 0; px < latchW; px++) {
      const sd = sdRoundRect(px, py, 14, 13, 12.2, 11.6, 4.6);
      if (sd > 0) continue;
      if (sd > -2.5) latch32[py * latchW + px] = BLACK;
      else {
        let density = 3.0;
        if (dy < -4) density = 0.0;
        else if (dy > 5) density = 10.2;
        else if (Math.abs(px - 14) > 6.5) density = 6.5;
        else density = 1.4;
        latch32[py * latchW + px] = bayer[bOff | (px & 3)] < density ? BLACK : WHITE;
      }
    }
  }

  function blitSprite(src, sw, sh, ox, oy) {
    for (let py = 0; py < sh; py++) {
      const dRow = (oy + py) * size + ox;
      const sRow = py * sw;
      for (let px = 0; px < sw; px++) {
        const col = src[sRow + px];
        if (col) data[dRow + px] = col;
      }
    }
  }

  // Zero-sqrt fast analytic handle renderer cached by integer topY (only ~37 unique heights!)
  const handleCache = new Map();
  function buildHandle(topY) {
    const baseY = 77;
    const dir = topY < baseY ? 1 : -1;
    const spanY = Math.abs(baseY - topY);
    const hw = 58;
    const cr = clamp(spanY * 0.45, 6, 17);
    const halfT = 5.0;
    const outT = halfT + 2.5;
    const minX = 12, maxX = 144;
    const minY = Math.max(4, Math.floor(Math.min(topY, baseY) - outT - 3));
    const maxY = Math.min(size - 5, Math.ceil(Math.max(topY, baseY) + outT + 1));
    const hW = maxX - minX + 1;
    const hH = maxY - minY + 1;
    const buf = new Uint32Array(hW * hH);

    for (let y = minY; y <= maxY; y++) {
      if (dir > 0 && y > baseY + 1) continue;
      if (dir < 0 && y < baseY - 1) continue;
      const lRow = (y - minY) * hW;
      const bOff = (y & 3) << 2;
      const dyRaw = (y - topY) * dir;
      const dyTop = cr - dyRaw;
      for (let x = minX; x <= maxX; x++) {
        const dx = Math.abs(x - 78) - hw + cr;
        let d;
        if (dx > 0 && dyTop > 0) d = Math.sqrt(dx * dx + dyTop * dyTop) - cr;
        else if (dyTop >= dx && dyRaw <= cr) d = -dyRaw;
        else d = Math.abs(x - 78) - hw;
        const ad = d < 0 ? -d : d;
        if (ad <= outT) {
          if (ad > halfT) buf[lRow + (x - minX)] = BLACK;
          else {
            let density = 0.0;
            if (x < 33) density = d < -1.8 ? 5.6 : 0.0;
            else if (x > 123) density = d > 1.8 ? 7.4 : 0.8;
            else density = d < -1.8 ? 5.8 : 0.0;
            buf[lRow + (x - minX)] = bayer[bOff | (x & 3)] < density ? BLACK : WHITE;
          }
        }
      }
    }

    const gY0 = Math.max(minY, Math.floor(topY - 7.5));
    const gY1 = Math.min(maxY, Math.ceil(topY + 7.5));
    for (let y = gY0; y <= gY1; y++) {
      const lRow = (y - minY) * hW;
      const bOff = (y & 3) << 2;
      const dy = y - topY;
      for (let x = 50; x <= 106; x++) {
        const sd = sdRoundRect(x, y, 78, topY, 26, 6.2, 3.0);
        if (sd > 0) continue;
        if (sd > -2.3) buf[lRow + (x - minX)] = BLACK;
        else {
          let density = dy < -1.2 ? 0.0 : dy < 2.0 ? 3.2 : 8.2;
          if (Math.abs(x - 78) > 22) density = 12.2;
          buf[lRow + (x - minX)] = bayer[bOff | (x & 3)] < density ? BLACK : WHITE;
        }
      }
    }
    return { buf, minX, minY, hW, hH };
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = ((frame % 50) + 50) % 50;
    const up = pulse(t, 0, 8, 9, 23);
    const down = pulse(t, 24, 31, 33, 47);
    const handleTopY = Math.round(31 - 9 * up + 27 * down);
    const latchPop = Math.round(7 * pulse(t, 19, 23, 24, 29));

    data.set(box32);

    let h = handleCache.get(handleTopY);
    if (!h) {
      h = buildHandle(handleTopY);
      handleCache.set(handleTopY, h);
    }
    blitSprite(h.buf, h.hW, h.hH, h.minX, h.minY);
    blitSprite(knob32, knobW, knobH, 10, 65);
    blitSprite(knob32, knobW, knobH, 126, 65);
    blitSprite(latch32, latchW, latchH, 64, 63 - latchPop);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return coolerbox_mono;
},
function(){
const messkit_mono = (() => {
  // 飯ごう　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Static lower olive-green kidney/waisted mess tin body
  const tinBuf = new Uint8Array(size * size);

  function tinHalfWidth(y) {
    // Slightly wider top rim, gentle inward taper down to rounded twin lobes at bottom
    const v = clamp((y - 58) / 76, 0, 1);
    return 49.5 - 6.8 * Math.pow(v, 0.85) - 3.5 * Math.pow(Math.max(0, v - 0.72) / 0.28, 2);
  }
  function tinBottomY(x) {
    // Twin rounded kidney-bean bottom lobes with smooth shallow center pinch
    const dx = Math.abs(x - 78);
    const pinch = Math.exp(-(dx * dx) / (15 * 15)) * 7.5;
    const outerDrop = Math.pow(clamp((dx - 24) / 21, 0, 1), 2) * 11;
    return 136 - pinch - outerDrop;
  }

  for (let y = 55; y <= 139; y++) {
    const hw = tinHalfWidth(y);
    for (let x = 26; x <= 130; x++) {
      const dx = Math.abs(x - 78);
      const by = tinBottomY(x);
      if (dx > hw || y > by) continue;
      // Dark interior cavity visible when lid lifts up!
      if (y < 63) {
        const rimX = hw - dx;
        tinBuf[y * size + x] = rimX < 3.2 || y < 58 ? 2 : bayer[y & 3][x & 3] < 14.5 ? 2 : 1;
        continue;
      }
      const distSide = hw - dx;
      const distBot = by - y;
      const distEdge = Math.min(distSide, distBot);
      if (distEdge < 3.0) {
        tinBuf[y * size + x] = 2;
        continue;
      }

      // Twin curved vertical olive-metal lobes pinched down the center seam (x=78)
      const cx = x - 78;
      const adx = Math.abs(cx);
      let density = 7.4; // rich olive metal mid-dark woodcut tone
      const v = clamp((y - 63) / 68, 0, 1);

      // Strong vertical pinch crease down the exact center dividing left/right lobes
      if (adx < 4.5) {
        density = 13.8 - adx * 0.6;
      } else if (cx < 0) {
        // Left lobe (sunlit side!)
        const lobeU = (cx + hw) / Math.max(1, hw - 4.5); // 0 far left, 1 center crease
        if (lobeU > 0.14 && lobeU < 0.34 && v < 0.85) density = 1.6;
        else if (lobeU > 0.34 && lobeU < 0.48 && v < 0.82) density = 3.8;
        else if (lobeU < 0.10) density = 10.2;
        else density = 6.2 + (lobeU - 0.5) * 4.5;
      } else {
        // Right lobe (slightly deeper shade with secondary catchlight)
        const lobeU = (cx - 4.5) / Math.max(1, hw - 4.5); // 0 center, 1 far right
        if (lobeU > 0.16 && lobeU < 0.32 && v < 0.82) density = 3.2;
        else if (lobeU > 0.72) density = 11.4;
        else density = 8.4 + lobeU * 2.2;
      }
      // Subtle cast shadow right beneath overhanging lid rim
      if (y < 71) density = Math.max(density, 12.2);
      // Lower curved underside shadow
      if (distBot < 12) density += (12 - distBot) * 0.48;
      tinBuf[y * size + x] = bayer[y & 3][x & 3] < density ? 2 : 1;
    }
  }

  // Static flared overhanging lid (translated vertically per frame)
  const lidW = 112, lidH = 44;
  const lidBuf = new Uint8Array(lidW * lidH);
  const lidOx = 22, lidOy = 30;
  for (let ly = 0; ly < lidH; ly++) {
    const y = ly + lidOy;
    for (let lx = 0; lx < lidW; lx++) {
      const x = lx + lidOx;
      const cx = x - 78;
      const adx = Math.abs(cx);
      // Crown curves gently upward on left and right lobes with shallow center waist dip
      const topY = 39 + Math.exp(-(cx * cx) / (14 * 14)) * 3.8 + Math.pow(clamp((adx - 32) / 23, 0, 1), 2) * 10;
      const botY = 67 + Math.exp(-(cx * cx) / (30 * 30)) * 2.0;
      // Slightly wider lip right at lower lid rim
      const flare = y > 55 ? 3.5 : 0;
      const hw = 49.0 + flare - Math.pow(clamp((48 - y) / 14, 0, 1), 2) * 5.0;
      if (adx > hw || y < topY || y > botY) continue;
      const edge = Math.min(hw - adx, y - topY, botY - y);
      if (edge < 2.8) {
        lidBuf[ly * lidW + lx] = 2;
        continue;
      }
      // Beveled lid crown + overhanging rim flange
      let density = 6.8;
      const lipY = 56 + Math.exp(-(cx * cx) / (30 * 30)) * 1.5;
      if (Math.abs(y - lipY) < 1.6) {
        density = 14.2; // crisp rim lip crease
      } else if (y < lipY) {
        // Crown face
        if (cx < -10 && cx > -38 && y < 52) density = 0.2; // bright sunlit highlight
        else if (adx < 4.2) density = 12.6; // center waist dip
        else if (cx > 16) density = 8.8;
        else density = 5.4;
      } else {
        // Lower overhanging skirt band
        if (cx < -12 && cx > -44) density = 2.0;
        else if (adx < 4) density = 11.5;
        else if (cx > 16) density = 10.2;
        else density = 6.4;
        if (y > botY - 4.5) density = 13.0;
      }
      lidBuf[ly * lidW + lx] = bayer[y & 3][x & 3] < density ? 2 : 1;
    }
  }

  // Round silver side wire-bail lugs
  function drawLug(cx, cy) {
    const r = 8.6;
    for (let y = Math.floor(cy - r - 1); y <= Math.ceil(cy + r + 1); y++) {
      for (let x = Math.floor(cx - r - 1); x <= Math.ceil(cx + r + 1); x++) {
        const dx = x - cx, dy = y - cy;
        const d2 = dx * dx + dy * dy;
        if (d2 > r * r) continue;
        if (d2 > (r - 2.3) * (r - 2.3)) {
          data[y * size + x] = BLACK;
        } else {
          const density = (dx + 2) * (dx + 2) + (dy + 2) * (dy + 2) < 12 ? 0.0 : dy > 2.5 ? 9.5 : 3.2;
          data[y * size + x] = bayer[y & 3][x & 3] < density ? BLACK : WHITE;
        }
      }
    }
  }

  // Thin arching silver bail handle wire (swings cleanly in height & slight tilt)
  function drawBail(scaleY, shiftX) {
    const pts = [];
    const segs = 34;
    for (let i = 0; i <= segs; i++) {
      const a = Math.PI - (i / segs) * Math.PI; // left lug PI -> top PI/2 -> right lug 0
      const lx = Math.cos(a);
      const ly = Math.sin(a);
      const x = 78 + lx * 53 + ly * shiftX;
      const y = 66 - Math.pow(ly, 0.88) * 46 * scaleY;
      pts.push([x, y]);
    }
    const rIn = 2.8, rOut = 5.4;
    const mask = new Uint8Array(size * 72); // y 0..71 only
    for (let s = 0; s < pts.length - 1; s++) {
      const ax = pts[s][0], ay = pts[s][1];
      const bx = pts[s + 1][0], by = pts[s + 1][1];
      const dx = bx - ax, dy = by - ay;
      const lenSq = dx * dx + dy * dy || 1;
      const x0 = Math.max(12, Math.floor(Math.min(ax, bx) - rOut - 1));
      const x1 = Math.min(size - 13, Math.ceil(Math.max(ax, bx) + rOut + 1));
      const y0 = Math.max(8, Math.floor(Math.min(ay, by) - rOut - 1));
      const y1 = Math.min(71, Math.ceil(Math.max(ay, by) + rOut + 1));
      for (let y = y0; y <= y1; y++) {
        const row = y * size;
        for (let x = x0; x <= x1; x++) {
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / lenSq, 0, 1);
          const ex = x - (ax + dx * t);
          const ey = y - (ay + dy * t);
          const d2 = ex * ex + ey * ey;
          if (d2 <= rIn * rIn) mask[row + x] = 1;
          else if (d2 <= rOut * rOut && !mask[row + x]) mask[row + x] = 2;
        }
      }
    }
    for (let y = 8; y <= 71; y++) {
      const row = y * size;
      for (let x = 12; x < size - 12; x++) {
        const m = mask[row + x];
        if (!m) continue;
        data[row + x] = m === 2 ? BLACK : (y < 32 && bayer[y & 3][x & 3] < 2 ? BLACK : WHITE);
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = ((frame % 54) + 54) % 54;
    const sway = Math.sin(t * Math.PI / 27);
    const rise = Math.round(7.5 * pulse(t, 8, 18, 21, 32));

    data.fill(0);

    // Draw bail wire behind top edge of lid/tin
    drawBail(0.95 + 0.08 * sway, 3.5 * sway);

    // Draw static lower tin body
    for (let i = 0; i < tinBuf.length; i++) {
      const v = tinBuf[i];
      if (v) data[i] = v === 2 ? BLACK : WHITE;
    }

    // Draw lid shifted straight upward cleanly on lift
    const dy = -rise;
    for (let ly = 0; ly < lidH; ly++) {
      const y = ly + lidOy + dy;
      if (y < 0 || y >= size) continue;
      const dRow = y * size;
      const sRow = ly * lidW;
      for (let lx = 0; lx < lidW; lx++) {
        const v = lidBuf[sRow + lx];
        if (v) data[dRow + lx + lidOx] = v === 2 ? BLACK : WHITE;
      }
    }

    // Re-stamp silver side lug pins on top cleanly
    drawLug(27, 66);
    drawLug(129, 66);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return messkit_mono;
},
function(){
const tarpshelter_mono = (() => {
  // タープ　12fps・40コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const bayer = new Uint8Array([
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ]);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function distSegSq(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const lenSq = dx * dx + dy * dy || 1;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / lenSq, 0, 1);
    const ex = px - (ax + dx * t);
    const ey = py - (ay + dy * t);
    return { d2: ex * ex + ey * ey, t };
  }

  // Pre-baked 32-bit static poles + braided guy ropes + pegs
  const support32 = new Uint32Array(size * size);
  const poles = [
    [43, 35, 43, 126],
    [113, 35, 113, 126]
  ];
  const ropes = [
    [40, 42, 16, 121],
    [116, 42, 140, 121]
  ];

  for (const [ax, ay, bx, by] of poles) {
    for (let y = ay - 3; y <= by + 4; y++) {
      const row = y * size;
      const bOff = (y & 3) << 2;
      for (let x = ax - 7; x <= ax + 7; x++) {
        const { d2 } = distSegSq(x, y, ax, ay, bx, by);
        if (d2 <= 18) {
          if (d2 > 6.5) support32[row + x] = BLACK;
          else support32[row + x] = (x - ax) <= 0 ? WHITE : bayer[bOff | (x & 3)] < 8.0 ? BLACK : WHITE;
        }
      }
    }
  }

  for (let ri = 0; ri < ropes.length; ri++) {
    const [ax, ay, bx, by] = ropes[ri];
    const x0 = Math.max(8, Math.floor(Math.min(ax, bx) - 6));
    const x1 = Math.min(size - 9, Math.ceil(Math.max(ax, bx) + 6));
    for (let y = ay - 3; y <= by + 5; y++) {
      const row = y * size;
      const bOff = (y & 3) << 2;
      for (let x = x0; x <= x1; x++) {
        const { d2, t } = distSegSq(x, y, ax, ay, bx, by);
        if (d2 <= 14.5) {
          if (d2 > 4.2) support32[row + x] = BLACK;
          else {
            const twist = ((Math.round(t * 28) & 1) === 0);
            support32[row + x] = twist ? WHITE : bayer[bOff | (x & 3)] < 7 ? BLACK : WHITE;
          }
        }
      }
    }
    const px = bx, py = by + 1;
    for (let y = py - 5; y <= py + 6; y++) {
      const row = y * size;
      for (let x = px - 7; x <= px + 7; x++) {
        const dx = x - px, dy = y - py;
        const d2 = dx * dx + dy * dy;
        if (d2 <= 22) {
          support32[row + x] = d2 > 8 ? BLACK : (dx < 0 && dy < 1 ? WHITE : BLACK);
        }
      }
    }
  }

  function drawPeakCap(cx, cy) {
    for (let y = cy - 6; y <= cy + 6; y++) {
      const dRow = y * size;
      for (let x = cx - 7; x <= cx + 7; x++) {
        const dx = (x - cx) / 5.8, dy = (y - cy) / 4.4;
        const d2 = dx * dx + dy * dy;
        if (d2 <= 1.0) data[dRow + x] = d2 > 0.42 ? BLACK : WHITE;
      }
    }
  }

  // Reusable per-column curve arrays + precomputed sine LUT (zero Math.sin in inner loop!)
  const yTopArr = new Float32Array(size);
  const yLipArr = new Float32Array(size);
  const yBotArr = new Float32Array(size);
  const foldLUT = new Uint8Array(256);
  for (let i = 0; i < 256; i++) {
    foldLUT[i] = Math.sin((i / 256) * Math.PI * 2) > 0.42 ? 1 : 0;
  }

  // Precomputed base canopy curves per column (no Math.pow per frame!)
  const xL = 19, xR = 137;
  const pL = 43, pR = 113;
  const baseTop = new Float32Array(size);
  const baseLip = new Float32Array(size);
  const baseBot = new Float32Array(size);
  const liftTopK = new Float32Array(size);
  const liftLipK = new Float32Array(size);
  const baseDensX = new Float32Array(size);
  for (let x = xL; x <= xR; x++) {
    const uMid = (x - 78) / 59;
    const windEnv = Math.max(0, 1 - uMid * uMid);
    if (x < pL) {
      const s = (pL - x) / (pL - xL);
      baseTop[x] = 34 + Math.pow(s, 0.92) * 58;
      baseLip[x] = 86 + s * 10;
      baseBot[x] = baseLip[x] + 5.8;
      liftTopK[x] = 6.5 * windEnv * 0.25;
      liftLipK[x] = 6.5 * windEnv * 0.20;
    } else if (x > pR) {
      const s = (x - pR) / (xR - pR);
      baseTop[x] = 34 + Math.pow(s, 0.92) * 58;
      baseLip[x] = 86 + s * 10;
      baseBot[x] = baseLip[x] + 5.8;
      liftTopK[x] = 6.5 * windEnv * 0.25;
      liftLipK[x] = 6.5 * windEnv * 0.20;
    } else {
      const m = (x - 78) / 35;
      const sag = 1 - m * m;
      baseTop[x] = 34 + sag * 12.5;
      baseLip[x] = 86 - sag * 11.5;
      baseBot[x] = baseLip[x] + 6.2 + (1 - sag) * 3.8;
      liftTopK[x] = 6.5 * windEnv * 0.95;
      liftLipK[x] = 6.5 * windEnv * 1.15;
    }
    let bx = 3.4 + (uMid > 0 ? uMid * 2.6 : 0);
    if (uMid > 0.35) bx += (uMid - 0.35) * 3.2;
    baseDensX[x] = bx;
  }

  return function(frame = 0) {
    const t = ((frame % 40) + 40) % 40;
    const breeze = Math.sin(t * Math.PI / 20);

    data.set(support32);

    // Step 1: fast linear column curve update
    for (let x = xL; x <= xR; x++) {
      let yTop = baseTop[x] - breeze * liftTopK[x];
      let yLip = baseLip[x] - breeze * liftLipK[x];
      let yBot = baseBot[x] - breeze * liftLipK[x];
      if (x < xL + 4 || x > xR - 4) {
        if (yLip < yTop + 4) yLip = yTop + 4;
        yBot = yLip + 2.8;
      }
      yTopArr[x] = yTop;
      yLipArr[x] = yLip;
      yBotArr[x] = yBot;
    }

    // Step 2: fast vertical-band outline pass
    for (let x = xL - 2; x <= xR + 2; x++) {
      const cx = x < xL ? xL : x > xR ? xR : x;
      const yt = yTopArr[cx], yb = yBotArr[cx];
      const ot0 = Math.max(12, (yt - 2.6) | 0);
      const ot1 = Math.min(114, (yt + 3.5) | 0);
      const ob0 = Math.max(12, (yb - 2.4) | 0);
      const ob1 = Math.min(114, (yb + 3.5) | 0);
      if (x < xL || x > xR) {
        for (let y = ot0; y <= ob1; y++) data[y * size + x] = BLACK;
      } else {
        for (let y = ot0; y <= ot1; y++) data[y * size + x] = BLACK;
        for (let y = ob0; y <= ob1; y++) data[y * size + x] = BLACK;
      }
    }

    // Step 3: ultra-fast LUT-based sunlit taut canvas + underside arch
    const breezePhase = breeze * 16.3;
    for (let x = xL; x <= xR; x++) {
      const yTop = yTopArr[x], yLip = yLipArr[x], yBot = yBotArr[x];
      const u = (x - 78) * 0.016949;
      const spanTop = yLip - yTop > 1 ? yLip - yTop : 1;
      const invTop = 1 / spanTop;
      const spanBot = yBot - yLip > 1 ? yBot - yLip : 1;
      const invBot = 1 / spanBot;
      const sideEdge = (x < xL + 3 || x > xR - 3);
      const nearPole = (x > pL - 8 && x < pL + 8) || (x > pR - 8 && x < pR + 8);
      const seamV = 0.64 + 0.08 * (1 - u * u);
      const seamOn = (u > -0.85 && u < 0.85);
      const bxDens = baseDensX[x];
      const foldBase = (x - 56) * 3.463 - breezePhase;
      const bx = x & 3;
      const iyTop = Math.max(12, (yTop + 2.4 + 0.99) | 0);
      const iyLip = yLip | 0;
      const iyBot = Math.min(112, (yBot - 2.0) | 0);
      const leftSlope = u < 0.02;
      const foldZone = u < 0.16;
      const yTopCorner = yTop + 11;

      for (let y = iyTop; y <= iyLip; y++) {
        if (sideEdge) {
          data[y * size + x] = BLACK;
          continue;
        }
        const v = (y - yTop) * invTop;
        let density = bxDens + v * 2.2;
        if (foldZone && v > 0.16 && v < 0.72 && foldLUT[((foldBase + v * 57) | 0) & 255]) {
          density = 0.0;
        } else if (leftSlope && v < 0.52) {
          density = density > 2.5 ? density - 2.5 : 0.0;
        }
        if (nearPole && y < yTopCorner) density = 11.6;
        if (seamOn) {
          const sd = v - seamV;
          if (sd > -0.032 && sd < 0.032) density = 9.8;
        }
        const dlip = yLip - y;
        if (dlip <= 0.8) density = 14.2;
        else if (dlip < 2.6) density = 0.0;

        data[y * size + x] = bayer[((y & 3) << 2) | bx] < density ? BLACK : WHITE;
      }

      for (let y = iyLip + 1; y <= iyBot; y++) {
        if (sideEdge) {
          data[y * size + x] = BLACK;
          continue;
        }
        const vf = (y - yLip) * invBot;
        const density = vf < 0.28 ? 14.2 : 10.6 + (1 - vf) * 2.4;
        data[y * size + x] = bayer[((y & 3) << 2) | bx] < density ? BLACK : WHITE;
      }
    }

    drawPeakCap(43, 34);
    drawPeakCap(113, 34);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return tarpshelter_mono;
}
]);
