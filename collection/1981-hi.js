window.pixelBatch("1981-hi",[
function(){
const daffodil_hi = (() => {
  // スイセン　12fps・54コマ
  const size = 164;
  const canvas = document.createElement("canvas");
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
  function smooth(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function pulse(t, s, p, r, e) {
    return clamp(Math.min((t - s) / (p - s), (e - t) / (e - r)), 0, 1);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const P = {
    outK: hex("#26192c"), outP: hex("#4e3e58"), outG: hex("#0e3229"), outY: hex("#6e2e16"),
    // White petals with cool lavender shadows
    w0: hex("#5a4a66"), w1: hex("#7c6e8a"), w2: hex("#a5a4c2"),
    w3: hex("#c7cde5"), w4: hex("#e1ecf8"), w5: hex("#f2f7fc"), w6: hex("#fffef6"),
    // Trumpet corona yellow-orange
    c0: hex("#7e2c14"), c1: hex("#a64e29"), c2: hex("#d25a14"),
    c3: hex("#e87118"), c4: hex("#fa8e22"), c5: hex("#ffb719"),
    c6: hex("#ffd52e"), c7: hex("#ffe845"), c8: hex("#fff598"), c9: hex("#fff9d8"),
    // Stem & leaves
    g0: hex("#0e3128"), g1: hex("#124135"), g2: hex("#1d6443"),
    g3: hex("#2e8f45"), g4: hex("#43b746"), g5: hex("#76d64e"), g6: hex("#b1ed58"), g7: hex("#d9f896")
  };
  const wRamp = [P.w0, P.w1, P.w2, P.w3, P.w4, P.w5, P.w6];
  const cRamp = [P.c0, P.c1, P.c2, P.c3, P.c4, P.c5, P.c6, P.c7, P.c8, P.c9];
  const gRamp = [P.g0, P.g1, P.g2, P.g3, P.g4, P.g5, P.g6, P.g7];

  function rampAt(ramp, v, x, y, amt = 0.08) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor((v + d) * (ramp.length - 1) + 0.5), 0, ramp.length - 1)];
  }

  function sampleCatmull(pts, s) {
    const t = s * (pts.length - 1);
    const i = Math.min(pts.length - 2, Math.floor(t));
    const f = t - i, f2 = f * f, f3 = f2 * f;
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    return [
      0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * f + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * f2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * f3),
      0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * f + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * f2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * f3)
    ];
  }

  // Stem buffer (curved green stem going from bottom-center up-right to the corolla base)
  const stemBuf = new Uint32Array(size * size);
  const stemPts = [[70, 146], [68, 124], [67, 100], [69, 77], [77, 63], [88, 56]];
  const stemPath = [];
  for (let k = 0; k <= 120; k++) stemPath.push(sampleCatmull(stemPts, k / 120));
  for (let k = 0; k < stemPath.length - 1; k++) {
    const [x0, y0] = stemPath[k], [x1, y1] = stemPath[k + 1];
    const tx = x1 - x0, ty = y1 - y0;
    const tl = Math.hypot(tx, ty) || 1;
    const nx = -ty / tl, ny = tx / tl;
    const s = k / (stemPath.length - 1);
    const hw = s > 0.85 ? 4.8 + (s - 0.85) * 10 : 4.5 - s * 0.4;
    for (let r = -hw - 1; r <= hw + 1; r += 0.4) {
      const px = Math.round(x0 + nx * r), py = Math.round(y0 + ny * r);
      if (px < 2 || px >= size - 2 || py < 2 || py >= size - 2) continue;
      const idx = py * size + px;
      if (Math.abs(r) > hw) {
        if (!stemBuf[idx]) stemBuf[idx] = P.g0;
        continue;
      }
      const rn = r / hw;
      const cyl = Math.sqrt(Math.max(0, 1 - rn * rn));
      let v = 0.24 + 0.50 * cyl - 0.20 * rn + 0.08 * (1 - s);
      // Slight papery sheath/receptacle tint near top joint
      if (s > 0.86) v += 0.05;
      stemBuf[idx] = rampAt(gRamp, v, px, py, 0.07);
    }
  }

  // Long slender sword-like daffodil blades (left high blade + right shorter curving blade)
  function drawBlade(buf, pts, maxHW, shadeBias, tipSharp) {
    const path = [];
    for (let k = 0; k <= 140; k++) path.push(sampleCatmull(pts, k / 140));
    for (let k = 0; k < path.length - 1; k++) {
      const s = k / (path.length - 1);
      const [x0, y0] = path[k], [x1, y1] = path[k + 1];
      const tx = x1 - x0, ty = y1 - y0;
      const tl = Math.hypot(tx, ty) || 1;
      const nx = -ty / tl, ny = tx / tl;
      const profile = Math.pow(Math.sin(Math.pow(s, 0.65) * Math.PI), 0.72);
      const hw = Math.max(0.8, maxHW * profile * (s < 0.15 ? 0.85 + s : 1) * (s > 0.85 ? Math.max(0.2, (1 - s) / 0.15 * tipSharp) : 1));
      for (let r = -hw - 1; r <= hw + 1; r += 0.35) {
        const px = Math.round(x0 + nx * r), py = Math.round(y0 + ny * r);
        if (px < 2 || px >= size - 2 || py < 2 || py >= size - 2) continue;
        const idx = py * size + px;
        if (Math.abs(r) > hw) {
          if (!buf[idx]) buf[idx] = P.g0;
          continue;
        }
        const rn = r / hw;
        // Concave channel down middle of daffodil leaf
        const ridge = 1 - Math.abs(rn);
        const vein = Math.exp(-rn * rn * 18) * 0.22;
        const edgeHi = Math.exp(-((rn + 0.52) ** 2) * 14) * 0.20;
        const v = shadeBias + 0.22 * (1 - rn * rn) + edgeHi - vein * 0.5 + 0.14 * s - 0.12 * rn;
        if (Math.abs(rn) < 0.08 && s > 0.1 && s < 0.9) {
          buf[idx] = rampAt(gRamp, v + 0.14, px, py, 0.06);
        } else {
          buf[idx] = rampAt(gRamp, v + 0.04 * ridge, px, py, 0.07);
        }
      }
    }
  }
  const bladeBuf = new Uint32Array(size * size);
  // Left tall gracefully curving leaf
  drawBlade(bladeBuf, [[64, 146], [58, 128], [50, 108], [41, 86], [30, 68], [24, 58]], 7.2, 0.26, 0.85);
  // Inner secondary left blade tip behind right leaf
  drawBlade(bladeBuf, [[72, 146], [76, 130], [82, 114], [91, 98], [102, 86]], 5.8, 0.19, 0.8);
  // Right outer blade sweeping cleanly up-right
  drawBlade(bladeBuf, [[77, 146], [85, 132], [95, 118], [107, 104], [122, 92], [134, 86]], 6.8, 0.30, 0.9);

  // Corolla (flower head) pre-rendered around pivot (74, 56) into local buffer
  const cw = 118, ch = 118, cOx = 52, cOy = 58;
  const corollaBuf = new Uint32Array(cw * ch);
  const corollaMask = new Uint8Array(cw * ch);

  function drawPetal(angle, len, width, curveBias, shadeBias, inner) {
    const ca = Math.cos(angle), sa = Math.sin(angle);
    const nx = -sa, ny = ca;
    const minX = Math.max(2, Math.floor(cOx + Math.min(0, ca * len) - width - 8));
    const maxX = Math.min(cw - 3, Math.ceil(cOx + Math.max(0, ca * len) + width + 8));
    const minY = Math.max(2, Math.floor(cOy + Math.min(0, sa * len) - width - 8));
    const maxY = Math.min(ch - 3, Math.ceil(cOy + Math.max(0, sa * len) + width + 8));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const dx = x - cOx, dy = y - cOy;
        const u = dx * ca + dy * sa;
        if (u < -2 || u > len) continue;
        const s = u / len;
        const bend = curveBias * s * s;
        const v = dx * nx + dy * ny - bend;
        // Classic pointed ovate daffodil petal silhouette
        const env = Math.sin(Math.pow(clamp(s, 0, 1), 0.72) * Math.PI);
        const hw = width * env * (1 - 0.14 * s * s) + (s > 0.85 ? (1 - s) / 0.15 * 0.8 : 0);
        if (Math.abs(v) > hw + 1.0) continue;
        const idx = y * cw + x;
        if (Math.abs(v) > hw) {
          if (!corollaMask[idx]) { corollaBuf[idx] = P.w0; corollaMask[idx] = 1; }
          continue;
        }
        const rn = v / Math.max(0.5, hw);
        // Subtle vertical ridges & cupped concavity
        const centerVein = Math.exp(-rn * rn * 28) * 0.10;
        const sideRidge = Math.sin(rn * Math.PI * 3) * 0.035 * Math.sin(s * Math.PI);
        const cup = 1 - rn * rn * 0.52;
        const tipLight = Math.pow(s, 0.7) * 0.24;
        const baseShade = (1 - s) * (1 - s) * 0.42;
        const lightDir = (-dy / len) * 0.18 + (-dx / len) * 0.06;
        let val = shadeBias + cup * 0.34 + tipLight - baseShade + lightDir + sideRidge + centerVein;
        if (inner) val += 0.07;
        // Soft edge crispness
        if (Math.abs(rn) > 0.87) val -= 0.14;
        // Very warm cream touch near trumpet base
        let col;
        if (s < 0.22 && val < 0.56) {
          col = rampAt(wRamp, val + 0.04, x, y, 0.06);
        } else {
          col = rampAt(wRamp, val, x, y, 0.08);
        }
        corollaBuf[idx] = col;
        corollaMask[idx] = 2;
      }
    }
  }

  // Slight back-facing sepal tips/receptacle tube (greenish calyx at base behind flower)
  for (let y = cOy - 9; y <= cOy + 12; y++) {
    for (let x = cOx - 16; x <= cOx + 2; x++) {
      const dx = (x - (cOx - 7)) / 9.5, dy = (y - (cOy + 2)) / 8.5;
      const d = dx * dx + dy * dy;
      if (d <= 1.0 && x < cOx + 1) {
        const idx = y * cw + x;
        const v = 0.26 + 0.32 * (1 - d) - 0.18 * dy;
        corollaBuf[idx] = rampAt(gRamp, v, x, y, 0.07);
        corollaMask[idx] = 1;
      }
    }
  }

  // 6 white overlapping petals (3 outer behind, 3 inner in front) framing trumpet facing RIGHT
  // Back 3 outer petals
  drawPetal(-Math.PI * 0.63, 42, 16.5, -2.5, 0.34, false); // upper-left
  drawPetal(Math.PI * 0.58, 40, 15.5, 2.0, 0.24, false);   // lower-left
  drawPetal(-0.22, 34, 15.0, -1.5, 0.42, false);           // upper-right behind trumpet

  // Front 3 inner petals (larger, brighter, clean creases)
  drawPetal(-Math.PI * 0.42, 41, 16.0, 1.5, 0.46, true);   // top
  drawPetal(Math.PI * 0.90, 41, 15.5, -2.0, 0.38, true);   // far left
  drawPetal(Math.PI * 0.32, 39, 15.0, 2.5, 0.32, true);    // lower-right

  // Clean subtle shadow directly on white petals where trumpet casts shadow down-left
  for (let y = cOy - 16; y <= cOy + 24; y++) {
    for (let x = cOx - 4; x <= cOx + 24; x++) {
      const idx = y * cw + x;
      if (corollaMask[idx] !== 2) continue;
      const d = Math.hypot((x - (cOx + 7)) / 18, (y - (cOy + 7)) / 16);
      if (d < 1 && d > 0.35 && (bayer[y & 3][x & 3] / 16) < (1 - d) * 0.85) {
        corollaBuf[idx] = d < 0.72 ? P.w2 : P.w3;
      }
    }
  }

  // Yellow tubular trumpet corona facing RIGHT-SLIGHTLY-DOWN with ruffled flared rim
  // Axis goes from (cOx + 1, cOy + 2) to (cOx + 40, cOy - 1)
  const tx0 = cOx + 2, ty0 = cOy + 1;
  const tLen = 36;
  const tAng = -0.09;
  const tca = Math.cos(tAng), tsa = Math.sin(tAng);
  const tnx = -tsa, tny = tca;

  // Draw exterior tube back-to-front
  for (let sStep = 0; sStep <= 100; sStep++) {
    const s = sStep / 100;
    const baseR = 8.5 + 4.8 * Math.pow(s, 0.85) + 4.2 * Math.pow(Math.max(0, s - 0.62) / 0.38, 1.9);
    const cx = tx0 + tca * (s * tLen);
    const cy = ty0 + tsa * (s * tLen);
    for (let vStep = -26; vStep <= 26; vStep += 0.4) {
      const angle = Math.asin(clamp(vStep / Math.max(1, baseR), -1, 1));
      const ruffle = s > 0.55 ? Math.sin(angle * 7 + 0.4) * 2.2 * Math.pow((s - 0.55) / 0.45, 1.4) : 0;
      const rad = baseR + ruffle;
      if (Math.abs(vStep) > rad) continue;
      const px = Math.round(cx + tnx * vStep);
      const py = Math.round(cy + tny * vStep);
      if (px < 1 || px >= cw - 1 || py < 1 || py >= ch - 1) continue;
      const rn = vStep / rad;
      // Longitudinal pleating folds along trumpet
      const pleat = Math.sin(angle * 7 + 0.4) * (0.06 + 0.14 * s);
      const cyl = Math.sqrt(Math.max(0, 1 - rn * rn));
      const topLit = -rn * 0.24;
      const rimGlow = s > 0.84 ? (s - 0.84) / 0.16 * 0.26 : 0;
      let val = 0.26 + 0.42 * cyl + topLit + pleat + rimGlow - 0.14 * (1 - s);
      if (Math.abs(rn) > 0.90) val -= 0.18;
      // Slight orange blush right near flared rim lip (poet/yellow daffodil warmth)
      if (s > 0.88 && (pleat < -0.02)) val -= 0.10;
      corollaBuf[py * cw + px] = rampAt(cRamp, val, px, py, 0.08);
      corollaMask[py * cw + px] = 3;
    }
  }

  // Draw trumpet mouth opening ellipse facing RIGHT with deep warm orange throat, ruffled bright rim, and stamens
  const mCx = tx0 + tca * tLen, mCy = ty0 + tsa * tLen;
  const mRx = 9.5, mRy = 19.5;
  for (let y = Math.floor(mCy - mRy - 5); y <= Math.ceil(mCy + mRy + 5); y++) {
    for (let x = Math.floor(mCx - mRx - 5); x <= Math.ceil(mCx + mRx + 5); x++) {
      if (x < 1 || x >= cw - 1 || y < 1 || y >= ch - 1) continue;
      const dx = x - mCx, dy = y - mCy;
      // Rotate into tube frame
      const lx = dx * tca + dy * tsa;
      const ly = dx * tnx + dy * tny;
      const ang = Math.atan2(ly / mRy, lx / mRx);
      const ruf = 1 + 0.13 * Math.sin(ang * 7 + 0.3) + 0.05 * Math.cos(ang * 13);
      const d = Math.hypot(lx / mRx, ly / mRy) / ruf;
      if (d > 1.08) continue;
      const idx = y * cw + x;
      if (d > 0.88) {
        // Ruffled bright lemon-yellow/orange lip edge
        const lit = 0.62 + 0.28 * Math.sin(ang * 7 + 0.3) - 0.18 * (ly / mRy);
        corollaBuf[idx] = d > 1.02 ? P.c1 : rampAt(cRamp, lit, x, y, 0.07);
        corollaMask[idx] = 4;
      } else {
        // Deep hollow trumpet throat curving inward toward base (dark amber-orange inside)
        const depth = Math.pow(d / 0.88, 0.9);
        const pleat = Math.sin(ang * 7 + 0.3) * 0.08 * depth;
        const innerLit = 0.06 + 0.44 * depth + 0.14 * (lx / mRx) + pleat;
        corollaBuf[idx] = rampAt(cRamp, innerLit, x, y, 0.08);
        corollaMask[idx] = 4;
      }
    }
  }
  // Tiny stamen cluster peeking inside the throat
  const stamens = [[-1, -4, 3.5], [0, 1, 4.2], [-2, 4, 3.0], [2, -1, 3.6]];
  for (const [sx, sy, len] of stamens) {
    for (let k = 0; k <= 6; k++) {
      const f = k / 6;
      const px = Math.round(mCx - 4 + sx + f * len);
      const py = Math.round(mCy + sy - f * 0.8);
      corollaBuf[py * cw + px] = f > 0.65 ? P.c9 : P.c7;
      if (f > 0.65) {
        corollaBuf[py * cw + px + 1] = P.c8;
        corollaBuf[(py + 1) * cw + px] = P.c6;
      }
    }
  }

  // White selective crease/highlight pixels on petals so they pop crisply
  const work = new Uint32Array(size * size);

  function outlineFromCol(col, y) {
    const r = col & 255, g = (col >> 8) & 255, b = (col >> 16) & 255;
    // Greenish outline for leaves/stem, dark warm brown for trumpet, cool violet-charcoal for petals
    if (g > r + 20 && g > b + 10) return y > 118 ? P.outK : P.outG;
    if (r > b + 50 && g > b + 20) return P.outY;
    return y < 48 ? P.outP : P.outK;
  }

  const headPivotX = 80, headPivotY = 58;

  return function(frame = 0) {
    work.fill(0);
    const t = frame % 54;
    const nod = pulse(t, 2, 15, 19, 41);
    const swayWave = Math.sin(t * Math.PI / 27);

    // 1. Paint stem (slight top lean synced with nod)
    const stemTilt = nod * 3.0;
    for (let y = 40; y < 152; y++) {
      const lean = Math.round(stemTilt * Math.max(0, (112 - y) / 56));
      const rowOff = y * size;
      for (let x = 44; x < 104; x++) {
        const col = stemBuf[rowOff + x];
        if (!col) continue;
        const tx = x + lean;
        if (tx >= 1 && tx < size - 1) work[rowOff + tx] = col;
      }
    }

    // 2. Paint swaying blades
    for (let y = 46; y < 152; y++) {
      const lift = Math.max(0, 146 - y);
      const dx = Math.round(lift * swayWave * 0.14);
      const rowOff = y * size;
      for (let x = 8; x < 154; x++) {
        const col = bladeBuf[rowOff + x];
        if (!col) continue;
        const tx = x + dx;
        if (tx >= 1 && tx < size - 1) work[rowOff + tx] = col;
      }
    }

    // 3. Rotate & composite corolla around headPivot (inverse mapping => zero holes!)
    const ang = 0.24 * nod;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const dropY = Math.round(nod * 3.5);
    const shiftX = Math.round(nod * 2.5);
    const destCx = headPivotX + shiftX, destCy = headPivotY + dropY;
    const minY = Math.max(2, destCy - 66), maxY = Math.min(size - 3, destCy + 66);
    const minX = Math.max(2, destCx - 66), maxX = Math.min(size - 3, destCx + 66);
    for (let y = minY; y <= maxY; y++) {
      const dy = y - destCy;
      const rowOff = y * size;
      for (let x = minX; x <= maxX; x++) {
        const dx = x - destCx;
        const sx = Math.round(dx * ca + dy * sa + cOx);
        const sy = Math.round(-dx * sa + dy * ca + cOy);
        if (sx < 0 || sx >= cw || sy < 0 || sy >= ch) continue;
        const col = corollaBuf[sy * cw + sx];
        if (col) work[rowOff + x] = col;
      }
    }

    // 4. Crisp 1px selective outline
    data.set(work);
    for (let y = 1; y < size - 1; y++) {
      const rowOff = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = rowOff + x;
        if (work[i]) continue;
        const n = work[i - 1] || work[i + 1] || work[i - size] || work[i + size];
        if (n) data[i] = outlineFromCol(n, y);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return daffodil_hi;
},
function(){
const dandelionflower_hi = (() => {
  // タンポポの花　12fps・48コマ
  const size = 164;
  const canvas = document.createElement("canvas");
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
  function pulse(t, s, p, r, e) {
    return clamp(Math.min((t - s) / (p - s), (e - t) / (e - r)), 0, 1);
  }
  function hash(n) {
    let h = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b);
    h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const P = {
    outK: hex("#26192c"), outO: hex("#6c3408"), outG: hex("#0e3229"),
    // Bloom yellows -> warm amber-orange inner crevices
    y0: hex("#994604"), y1: hex("#cc6606"), y2: hex("#e47905"),
    y3: hex("#f59610"), y4: hex("#fba816"), y5: hex("#ffc00c"),
    y6: hex("#ffce0a"), y7: hex("#ffe22a"), y8: hex("#fff14c"), y9: hex("#fffad4"),
    // Greens
    g0: hex("#0e3128"), g1: hex("#124135"), g2: hex("#167341"),
    g3: hex("#2a9844"), g4: hex("#43b746"), g5: hex("#78d44f"), g6: hex("#b1ed58"), g7: hex("#dcf99a")
  };
  const yRamp = [P.y0, P.y1, P.y2, P.y3, P.y4, P.y5, P.y6, P.y7, P.y8, P.y9];
  const gRamp = [P.g0, P.g1, P.g2, P.g3, P.g4, P.g5, P.g6, P.g7];

  function rampAt(ramp, v, x, y, amt = 0.08) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor((v + d) * (ramp.length - 1) + 0.5), 0, ramp.length - 1)];
  }

  function sampleCatmull(pts, s) {
    const t = s * (pts.length - 1);
    const i = Math.min(pts.length - 2, Math.floor(t));
    const f = t - i, f2 = f * f, f3 = f2 * f;
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    return [
      0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * f + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * f2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * f3),
      0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * f + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * f2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * f3)
    ];
  }

  // Basal serrated rosette leaves (left sweeping jagged leaf, right sweeping jagged leaf, rear leaf)
  const leafBuf = new Uint32Array(size * size);
  function drawDandelionLeaf(pts, maxW, teethFreq, shadeBias, flipTeeth) {
    const path = [];
    for (let k = 0; k <= 140; k++) path.push(sampleCatmull(pts, k / 140));
    for (let k = 0; k < path.length - 1; k++) {
      const s = k / (path.length - 1);
      const [x0, y0] = path[k], [x1, y1] = path[k + 1];
      const tx = x1 - x0, ty = y1 - y0;
      const tl = Math.hypot(tx, ty) || 1;
      const nx = -ty / tl, ny = tx / tl;
      // Characteristic runcinate (backward-pointing sawtooth) dandelion lobes
      const baseEnv = Math.sin(Math.pow(s, 0.78) * Math.PI) * (0.52 + 0.55 * s);
      const saw = ((s * teethFreq) % 1);
      const tooth = s > 0.14 && s < 0.90 ? (saw < 0.28 ? saw / 0.28 : 1 - (saw - 0.28) / 0.72) : 0.2;
      const hwL = Math.max(1.0, maxW * baseEnv * (0.48 + 0.75 * Math.pow(tooth, 0.7)));
      const sawR = (((s * teethFreq + (flipTeeth ? 0.42 : 0.08)) % 1));
      const toothR = s > 0.14 && s < 0.90 ? (sawR < 0.28 ? sawR / 0.28 : 1 - (sawR - 0.28) / 0.72) : 0.2;
      const hwR = Math.max(1.0, maxW * baseEnv * (0.48 + 0.75 * Math.pow(toothR, 0.7)));

      for (let r = -hwL - 1.2; r <= hwR + 1.2; r += 0.35) {
        const px = Math.round(x0 + nx * r), py = Math.round(y0 + ny * r);
        if (px < 2 || px >= size - 2 || py < 2 || py >= size - 2) continue;
        const idx = py * size + px;
        if (r < -hwL || r > hwR) {
          if (!leafBuf[idx]) leafBuf[idx] = P.g0;
          continue;
        }
        const rn = r < 0 ? r / hwL : r / hwR;
        const midrib = Math.exp(-rn * rn * 38);
        const lateralVein = Math.abs(Math.sin((s * teethFreq - Math.abs(rn) * 0.45) * Math.PI)) < 0.14;
        let v = shadeBias + 0.24 * (1 - rn * rn * 0.7) + 0.18 * s - 0.14 * ny * rn + (r < 0 ? 0.05 : -0.06);
        if (midrib > 0.38) v += 0.28 * midrib;
        else if (lateralVein && s > 0.15) v -= 0.10;
        if (Math.abs(rn) > 0.88) v -= 0.18;
        leafBuf[idx] = rampAt(gRamp, v, px, py, 0.07);
      }
    }
  }
  // Small back upright leaf peeking slightly behind
  drawDandelionLeaf([[80, 144], [66, 132], [52, 114], [38, 92]], 10.5, 4.2, 0.18, false);
  // Main left jagged dandelion leaf
  drawDandelionLeaf([[80, 146], [62, 138], [43, 128], [26, 118], [16, 108]], 13.5, 4.8, 0.30, true);
  // Main right sweeping jagged leaf
  drawDandelionLeaf([[82, 146], [100, 138], [117, 125], [134, 108], [146, 94]], 13.5, 4.8, 0.34, false);

  // Straight central hollow-looking stem
  const stemBuf = new Uint32Array(size * size);
  for (let y = 72; y <= 148; y++) {
    const s = (148 - y) / 76;
    const hw = 4.6 + (1 - s) * 1.4;
    for (let x = Math.floor(81 - hw - 1); x <= Math.ceil(81 + hw + 1); x++) {
      const rn = (x - 81) / hw;
      if (Math.abs(rn) > 1.0) continue;
      const idx = y * size + x;
      const cyl = Math.sqrt(Math.max(0, 1 - rn * rn));
      let v = 0.24 + 0.50 * cyl - 0.22 * rn;
      if (Math.abs(rn + 0.32) < 0.18) v += 0.14;
      stemBuf[idx] = rampAt(gRamp, v, x, y, 0.07);
    }
  }

  // Dense circular yellow bloom head with layered narrow toothed ray florets + green calyx cup
  const bw = 128, bh = 104, bCx = 64, bCy = 52;
  const bloomBuf = new Uint32Array(bw * bh);
  const bloomDepth = new Float32Array(bw * bh);
  bloomDepth.fill(-1);

  // Green involucre / calyx bracts tucked under the yellow head
  for (let i = -5; i <= 5; i++) {
    const ang = Math.PI / 2 + i * 0.22;
    const len = 24 - Math.abs(i) * 1.2;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = -sa, ny = ca;
    for (let u = 8; u <= len; u += 0.5) {
      const s = (u - 8) / (len - 8);
      const hw = 4.8 * (1 - s * 0.85);
      for (let v = -hw - 0.8; v <= hw + 0.8; v += 0.4) {
        const px = Math.round(bCx + ca * u * 1.2 + nx * v);
        const py = Math.round(bCy + 10 + sa * u * 0.72 + ny * v);
        if (px < 1 || px >= bw - 1 || py < 1 || py >= bh - 1) continue;
        const idx = py * bw + px;
        if (Math.abs(v) > hw) {
          if (bloomDepth[idx] < 0) { bloomBuf[idx] = P.g0; bloomDepth[idx] = 0.1; }
          continue;
        }
        const rn = v / hw;
        const val = 0.22 + 0.34 * (1 - rn * rn) + 0.16 * s - 0.12 * Math.abs(i) / 5;
        bloomBuf[idx] = rampAt(gRamp, val, px, py, 0.06);
        bloomDepth[idx] = 0.2 + (5 - Math.abs(i)) * 0.02;
      }
    }
  }

  // Paint dense golden-yellow base disc so zero gaps show between narrow ray petals
  for (let y = 10; y < bh - 10; y++) {
    for (let x = 10; x < bw - 10; x++) {
      const dx = (x - bCx) / 42, dy = (y - bCy) / 31;
      const d = Math.hypot(dx, dy);
      if (d <= 0.86) {
        const idx = y * bw + x;
        bloomBuf[idx] = rampAt(yRamp, 0.20 + 0.22 * d - 0.12 * dy, x, y, 0.08);
        bloomDepth[idx] = 0.35;
      }
    }
  }

  // Draw concentric rings of narrow notched dandelion ray florets (back-to-front / outer-to-inner)
  function drawFloret(angle, startR, len, hw, depth, shadeBias, curve) {
    const ca = Math.cos(angle), sa = Math.sin(angle);
    const nx = -sa, ny = ca;
    // Slight foreshortening because the flower tilts slightly toward the viewer
    const squashY = 0.72;
    for (let u = 0; u <= len; u += 0.45) {
      const s = u / len;
      const r = startR + u;
      // Narrow strap petal flaring slightly near squared notched tip
      const width = hw * (0.70 + 0.45 * Math.sin(s * Math.PI * 0.72));
      const arc = curve * s * s;
      // Tip notches (classic 5-tooth dandelion ligule ends)
      const tipCut = s > 0.86 ? 0.5 + 0.5 * Math.sin((s - 0.86) * 20) : 1;
      for (let v = -width - 0.7; v <= width + 0.7; v += 0.38) {
        const vn = v / Math.max(0.4, width);
        if (s > 0.89 && Math.abs(Math.sin(vn * Math.PI * 2.5)) < 0.25 && tipCut > 0.2) continue;
        const bx = ca * r + nx * (v + arc);
        const by = (sa * r + ny * (v + arc)) * squashY - Math.sin(s * Math.PI) * 2.5 * (sa < 0 ? 1 : -0.4);
        const px = Math.round(bCx + bx);
        const py = Math.round(bCy + by);
        if (px < 1 || px >= bw - 1 || py < 1 || py >= bh - 1) continue;
        const idx = py * bw + px;
        if (Math.abs(v) > width) {
          if (bloomDepth[idx] < depth - 0.01) {
            bloomBuf[idx] = sa > 0.25 ? P.y0 : P.y1;
            bloomDepth[idx] = depth - 0.005;
          }
          continue;
        }
        const topBias = -sa * 0.14;
        const ridge = Math.cos(vn * Math.PI * 0.5) * 0.22;
        const groove = Math.abs(vn) > 0.72 ? -0.18 : 0;
        const tipGlow = Math.pow(s, 0.75) * 0.36;
        let val = shadeBias + ridge + tipGlow + topBias + groove;
        if (s > 0.86 && Math.abs(vn) < 0.6) val += 0.14;
        bloomBuf[idx] = rampAt(yRamp, val, px, py, 0.07);
        bloomDepth[idx] = depth + s * 0.02;
      }
    }
  }

  // 5 concentric floret whorls from outer wide bright petals to tight curled warm-orange center buds
  const rings = [
    { count: 32, r0: 14, len: 39, hw: 2.9, d: 0.45, sh: 0.30, c: 2.2 },
    { count: 28, r0: 11, len: 35, hw: 2.8, d: 0.55, sh: 0.36, c: -1.8 },
    { count: 24, r0: 8,  len: 29, hw: 2.6, d: 0.66, sh: 0.42, c: 1.4 },
    { count: 18, r0: 5,  len: 21, hw: 2.3, d: 0.78, sh: 0.38, c: -1.0 },
    { count: 14, r0: 2,  len: 13, hw: 1.9, d: 0.88, sh: 0.24, c: 0.6 }
  ];
  let seed = 1;
  for (const rg of rings) {
    for (let i = 0; i < rg.count; i++) {
      seed++;
      const jitter = (hash(seed) - 0.5) * (Math.PI * 2 / rg.count) * 0.45;
      const ang = (i / rg.count) * Math.PI * 2 + jitter;
      const lenJ = rg.len * (0.88 + 0.22 * hash(seed * 31));
      drawFloret(ang, rg.r0, lenJ, rg.hw, rg.d + (Math.sin(ang) * 0.015), rg.sh + (hash(seed * 17) - 0.5) * 0.08, rg.c * (hash(seed * 7) > 0.5 ? 1 : -1));
    }
  }

  // Tight golden-amber button right in the center
  for (let y = bCy - 9; y <= bCy + 9; y++) {
    for (let x = bCx - 11; x <= bCx + 11; x++) {
      const d = Math.hypot((x - bCx) / 10, (y - bCy) / 7.5);
      if (d <= 1.0) {
        const dotNoise = Math.sin(x * 1.9) * Math.cos(y * 1.9) * 0.14;
        const val = 0.22 + 0.28 * (1 - d) + dotNoise - (y - bCy) * 0.02;
        bloomBuf[y * bw + x] = rampAt(yRamp, val, x, y, 0.08);
      }
    }
  }

  const work = new Uint32Array(size * size);
  function outlineFromCol(col, y) {
    const r = col & 255, g = (col >> 8) & 255, b = (col >> 16) & 255;
    if (g > r + 15) return y > 125 ? P.outK : P.outG;
    return y > 68 ? P.outO : P.outK;
  }

  return function(frame = 0) {
    work.fill(0);
    const t = frame % 48;
    const wave = Math.sin(t * Math.PI / 24);
    const spread = pulse(t, 1, 14, 21, 44);

    // 1. Basal rosette leaves (stay grounded with very slight breathing nudge)
    for (let y = 84; y < 154; y++) {
      const rowOff = y * size;
      const swayL = y < 126 ? Math.round(wave * (126 - y) * 0.025) : 0;
      for (let x = 8; x < 156; x++) {
        const col = leafBuf[rowOff + x];
        if (!col) continue;
        const tx = x + swayL;
        if (tx >= 1 && tx < size - 1) work[rowOff + tx] = col;
      }
    }

    // 2. Bending stem
    for (let y = 72; y <= 148; y++) {
      const dx = Math.round(((146 - y) / 74) * wave * 8.5);
      const rowOff = y * size;
      for (let x = 70; x < 94; x++) {
        const col = stemBuf[rowOff + x];
        if (!col) continue;
        const tx = x + dx;
        if (tx >= 1 && tx < size - 1) work[rowOff + tx] = col;
      }
    }

    // 3. Bloom head follows stem tip and opens outward
    const sx = 1 + 0.13 * spread;
    const sy = 1 + 0.07 * spread;
    const headCx = 81 + Math.round(wave * 8.5);
    const headCy = 54 + Math.round(Math.abs(wave) * 1.5);
    const hw = Math.ceil((bw / 2) * sx) + 2;
    const hh = Math.ceil((bh / 2) * sy) + 2;
    for (let dy = -hh; dy <= hh; dy++) {
      const ty = headCy + dy;
      if (ty < 2 || ty >= size - 2) continue;
      const srcY = Math.round(bCy + dy / sy);
      if (srcY < 0 || srcY >= bh) continue;
      const rowOff = ty * size;
      const srcRow = srcY * bw;
      for (let dx = -hw; dx <= hw; dx++) {
        const tx = headCx + dx;
        if (tx < 2 || tx >= size - 2) continue;
        const srcX = Math.round(bCx + dx / sx);
        if (srcX < 0 || srcX >= bw) continue;
        const col = bloomBuf[srcRow + srcX];
        if (col) work[rowOff + tx] = col;
      }
    }

    // 4. Selective outline
    data.set(work);
    for (let y = 1; y < size - 1; y++) {
      const rowOff = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = rowOff + x;
        if (work[i]) continue;
        const n = work[i - 1] || work[i + 1] || work[i - size] || work[i + size];
        if (n) data[i] = outlineFromCol(n, y);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return dandelionflower_hi;
},
function(){
const pansy_hi = (() => {
  // パンジー　12fps・52コマ
  const size = 164;
  const canvas = document.createElement("canvas");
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
  function pulse(t, s, p, r, e) {
    return clamp(Math.min((t - s) / (p - s), (e - t) / (e - r)), 0, 1);
  }

  const P = {
    outK: hex("#241628"), outP: hex("#441f64"), outG: hex("#0e3229"),
    // Velvety purple petal ramp
    v0: hex("#280e44"), v1: hex("#36145e"), v2: hex("#4f1c80"),
    v3: hex("#67249d"), v4: hex("#813ac5"), v5: hex("#9750e6"),
    v6: hex("#b783ff"), v7: hex("#d8baff"), v8: hex("#ecdcff"),
    // Blush highlight tint on top edges (matches 16bit #ffced5)
    pk0: hex("#c78fe0"), pk1: hex("#e4aedc"), pk2: hex("#ffced5"),
    // Yellow eye center
    e0: hex("#c4750e"), e1: hex("#ffbf24"), e2: hex("#ffd954"), e3: hex("#fff18b"), e4: hex("#fffefa"),
    // Leaves & stem
    g0: hex("#0e3128"), g1: hex("#124135"), g2: hex("#1e6e3c"),
    g3: hex("#34903a"), g4: hex("#4ead38"), g5: hex("#7fcf48"), g6: hex("#b1ed58"), g7: hex("#d8f892")
  };
  const vRamp = [P.v0, P.v1, P.v2, P.v3, P.v4, P.v5, P.v6, P.v7, P.v8];
  const gRamp = [P.g0, P.g1, P.g2, P.g3, P.g4, P.g5, P.g6, P.g7];

  function rampAt(ramp, v, x, y, amt = 0.07) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor((v + d) * (ramp.length - 1) + 0.5), 0, ramp.length - 1)];
  }

  // Green stem + wavy scalloped pansy leaves
  const greenBuf = new Uint32Array(size * size);
  // Short central stem
  for (let y = 78; y <= 145; y++) {
    const s = (y - 78) / 67;
    const hw = 5.4 - s * 0.4;
    for (let x = Math.floor(82 - hw - 1); x <= Math.ceil(82 + hw + 1); x++) {
      const rn = (x - 82) / hw;
      if (Math.abs(rn) > 1) continue;
      const cyl = Math.sqrt(Math.max(0, 1 - rn * rn));
      greenBuf[y * size + x] = rampAt(gRamp, 0.20 + 0.48 * cyl - 0.22 * rn, x, y, 0.07);
    }
  }

  function drawWavyLeaf(cx, cy, rx, ry, ang, flipVein) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = Math.floor(cy - Math.max(rx, ry) - 10); y <= Math.ceil(cy + Math.max(rx, ry) + 10); y++) {
      for (let x = Math.floor(cx - Math.max(rx, ry) - 10); x <= Math.ceil(cx + Math.max(rx, ry) + 10); x++) {
        if (x < 2 || x >= size - 2 || y < 2 || y >= size - 2) continue;
        const dx = x - cx, dy = y - cy;
        const lx = dx * ca + dy * sa;
        const ly = -dx * sa + dy * ca;
        const theta = Math.atan2(ly / ry, lx / rx);
        // Gentle scalloped pansy leaf margin
        const scallop = 1 + 0.08 * Math.sin(theta * 9) + 0.03 * Math.cos(theta * 5);
        const d = Math.hypot(lx / rx, ly / ry) / scallop;
        if (d > 1.04) continue;
        const idx = y * size + x;
        if (d > 0.96) {
          if (!greenBuf[idx]) greenBuf[idx] = P.g0;
          continue;
        }
        const rn = ly / ry;
        const u = (lx / rx + 1) * 0.5; // 0 base -> 1 tip
        const waveShade = 0.09 * Math.sin(theta * 9) * d * d;
        const midrib = Math.exp(-rn * rn * 32) * (1 - 0.2 * u);
        const lat = Math.abs(Math.sin((u * 5.0 - Math.abs(rn) * 0.9) * Math.PI)) < 0.16;
        let v = 0.26 + 0.34 * (1 - d * d * 0.6) - 0.16 * (dy / ry) + waveShade;
        if (midrib > 0.42) v += 0.28 * midrib;
        else if (lat && d < 0.85) v -= 0.09;
        if (d > 0.84) v -= 0.16;
        if (flipVein) v -= 0.03;
        greenBuf[idx] = rampAt(gRamp, v, x, y, 0.07);
      }
    }
  }
  drawWavyLeaf(49, 121, 31, 21, 0.22, false);
  drawWavyLeaf(115, 123, 30, 20, -0.18, true);

  // Pre-build a single round velvet petal with radial veins, pink blush or deep blotch
  function drawRoundPetal(buf, bw, bh, cx, cy, rx, ry, ang, opts) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const { blush, blotch, shadeBias, rimLight, blotchSize } = opts;
    const bx = opts.baseX ?? cx;
    const by = opts.baseY ?? cy;
    const pad = 10;
    const minX = Math.max(1, Math.floor(cx - Math.max(rx, ry) - pad));
    const maxX = Math.min(bw - 2, Math.ceil(cx + Math.max(rx, ry) + pad));
    const minY = Math.max(1, Math.floor(cy - Math.max(rx, ry) - pad));
    const maxY = Math.min(bh - 2, Math.ceil(cy + Math.max(rx, ry) + pad));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const dx = x - cx, dy = y - cy;
        const lx = dx * ca + dy * sa;
        const ly = -dx * sa + dy * ca;
        const theta = Math.atan2(ly / ry, lx / rx);
        // Very subtle velvety ruffled edge
        const ruf = 1 + 0.04 * Math.sin(theta * 5 + opts.seed) + 0.025 * Math.cos(theta * 8);
        const d = Math.hypot(lx / rx, ly / ry) / ruf;
        if (d > 1.03) continue;
        const idx = y * bw + x;
        if (d > 0.96) {
          if (!buf[idx]) buf[idx] = P.v0;
          continue;
        }
        // Distance and angle relative to flower center pivot (bx, by)
        const rdx = x - bx, rdy = y - by;
        const rd = Math.hypot(rdx, rdy);
        const rAng = Math.atan2(rdy, rdx);
        const radialVein = Math.pow(0.5 + 0.5 * Math.sin(rAng * 18 + Math.sin(rd * 0.12) * 1.1), 4);
        const crease = Math.sin(theta * 5 + opts.seed) * 0.05 * d;
        const cup = 0.25 + 0.34 * (1 - Math.abs(d - 0.55) * 0.9) + rimLight * Math.pow(d, 1.8);
        let val = shadeBias + cup * 0.55 + crease - radialVein * 0.12 - (dy / ry) * 0.10;
        // Soft lilac outer rim gradient
        if (d > 0.72 && d < 0.92 && (!blotch || rd > 28)) val += 0.14;
        // Dark velvety blotch radiating from center with feathery dark whiskers
        if (blotch) {
          const whisker = Math.sin(rAng * 14 + Math.sin(rAng * 5) * 1.4) * 5.5 + Math.cos(rAng * 22) * 3.0;
          const bLimit = blotchSize + whisker;
          if (rd < bLimit) {
            const bT = clamp(rd / bLimit, 0, 1);
            val = Math.min(val, 0.04 + 0.24 * bT * bT + (radialVein > 0.6 ? -0.10 : 0));
          } else if (rd < bLimit + 7 && radialVein > 0.55) {
            val -= 0.20 * (1 - (rd - bLimit) / 7);
          }
        }
        // Delicate pale violet outer rim edge shadow
        if (d > 0.92) val -= 0.18;

        let col = rampAt(vRamp, val, x, y, 0.08);
        // Upper petal rose-pink highlight accent matching 16bit #ffced5
        if (blush) {
          const bDist = Math.hypot((x - opts.blushX) / 13, (y - opts.blushY) / 8);
          if (bDist < 1.0) {
            const dt = bayer[y & 3][x & 3] / 16;
            if (bDist + dt * 0.45 < 0.65) col = P.pk2;
            else if (bDist + dt * 0.40 < 0.95) col = P.pk1;
            else if (bDist + dt * 0.35 < 1.15) col = P.pk0;
          }
        }
        buf[idx] = col;
      }
    }
  }

  // Two separate top petal buffers (for opening/parting animation)
  const upW = 100, upH = 100, upOx = 50, upOy = 60;
  const leftPetalBuf = new Uint32Array(upW * upH);
  const rightPetalBuf = new Uint32Array(upW * upH);
  drawRoundPetal(leftPetalBuf, upW, upH, upOx - 16, upOy - 17, 30, 31, -0.35, {
    blush: true, blushX: upOx - 20, blushY: upOy - 34,
    blotch: true, blotchSize: 20, baseX: upOx + 4, baseY: upOy + 4,
    shadeBias: 0.34, rimLight: 0.22, seed: 0.7
  });
  drawRoundPetal(rightPetalBuf, upW, upH, upOx + 16, upOy - 17, 30, 31, 0.35, {
    blush: true, blushX: upOx + 21, blushY: upOy - 34,
    blotch: true, blotchSize: 20, baseX: upOx - 4, baseY: upOy + 4,
    shadeBias: 0.30, rimLight: 0.22, seed: 2.3
  });

  // Lower 3 petals (left wing, right wing, big wide bottom lip) + yellow center eye
  const loW = 140, loH = 112, loOx = 70, loOy = 40;
  const lowerBuf = new Uint32Array(loW * loH);
  // Left wing petal
  drawRoundPetal(lowerBuf, loW, loH, loOx - 28, loOy - 2, 31, 27, -0.18, {
    blush: false, blotch: true, blotchSize: 24, baseX: loOx, baseY: loOy,
    shadeBias: 0.30, rimLight: 0.26, seed: 1.5
  });
  // Right wing petal
  drawRoundPetal(lowerBuf, loW, loH, loOx + 28, loOy - 2, 31, 27, 0.18, {
    blush: false, blotch: true, blotchSize: 24, baseX: loOx, baseY: loOy,
    shadeBias: 0.28, rimLight: 0.26, seed: 3.1
  });
  // Pale lilac crescent highlights on wing petals (matching 16bit pansy)
  for (const side of [-1, 1]) {
    for (let y = loOy - 20; y <= loOy + 14; y++) {
      for (let x = loOx + side * 26 - 18; x <= loOx + side * 26 + 18; x++) {
        const d = Math.hypot((x - (loOx + side * 36)) / 15, (y - (loOy - 6)) / 11);
        if (d < 0.72 && (bayer[y & 3][x & 3] / 16) > d * 0.6) {
          lowerBuf[y * loW + x] = d < 0.38 ? P.v8 : P.v7;
        }
      }
    }
  }
  // Big rounded bottom petal
  drawRoundPetal(lowerBuf, loW, loH, loOx, loOy + 24, 38, 30, 0, {
    blush: false, blotch: true, blotchSize: 30, baseX: loOx, baseY: loOy,
    shadeBias: 0.26, rimLight: 0.24, seed: 4.4
  });
  // Bright pale-lavender reflection at base edge of bottom petal
  for (let y = loOy + 28; y <= loOy + 48; y++) {
    for (let x = loOx - 20; x <= loOx + 20; x++) {
      const d = Math.hypot((x - loOx) / 17, (y - (loOy + 38)) / 8);
      if (d < 0.85 && (bayer[y & 3][x & 3] / 16) < (1 - d) * 0.9) {
        lowerBuf[y * loW + x] = d < 0.42 ? P.v7 : P.v6;
      }
    }
  }
  // Deepest velvety dark blotch halo immediately framing the yellow eye
  for (let y = loOy - 22; y <= loOy + 26; y++) {
    for (let x = loOx - 28; x <= loOx + 28; x++) {
      const dx = x - loOx, dy = y - loOy;
      const ang = Math.atan2(dy, dx);
      const whisk = 1 + 0.35 * Math.sin(ang * 13) + 0.18 * Math.cos(ang * 7);
      const d = Math.hypot(dx / 17, dy / 14) / whisk;
      if (d < 1.0) {
        const dt = bayer[y & 3][x & 3] / 16;
        if (d + dt * 0.28 < 0.92) lowerBuf[y * loW + x] = d < 0.62 ? P.v0 : P.v1;
      }
    }
  }
  // Small glowing yellow-white pansy eye right at (loOx, loOy)
  for (let y = loOy - 10; y <= loOy + 10; y++) {
    for (let x = loOx - 12; x <= loOx + 12; x++) {
      const dx = (x - loOx) / 9.2, dy = (y - (loOy - 1)) / 7.5;
      const d = Math.hypot(dx, dy);
      if (d > 1.0) continue;
      // Heart/triangular pansy eye silhouette
      const mask = Math.hypot(dx, dy + (dx * dx * 0.28 - 0.1));
      if (mask > 0.96) continue;
      let col;
      if (d < 0.34) col = P.e4;
      else if (d < 0.60) col = P.e3;
      else if (d < 0.78) col = P.e2;
      else if (d < 0.90) col = P.e1;
      else col = P.e0;
      lowerBuf[y * loW + x] = col;
    }
  }
  // Tiny dark center slit/pinhole inside the yellow eye
  lowerBuf[(loOy + 1) * loW + loOx] = P.e0;
  lowerBuf[(loOy + 1) * loW + loOx - 1] = P.e1;

  const work = new Uint32Array(size * size);
  function blitRotated(src, sw, sh, ox, oy, cx, cy, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rad = Math.max(sw, sh) * 0.75;
    const minY = Math.max(2, Math.floor(cy - rad)), maxY = Math.min(size - 3, Math.ceil(cy + rad));
    const minX = Math.max(2, Math.floor(cx - rad)), maxX = Math.min(size - 3, Math.ceil(cx + rad));
    for (let y = minY; y <= maxY; y++) {
      const dy = y - cy;
      const rowOff = y * size;
      for (let x = minX; x <= maxX; x++) {
        const dx = x - cx;
        const sx = Math.round(dx * ca + dy * sa + ox);
        const sy = Math.round(-dx * sa + dy * ca + oy);
        if (sx < 0 || sx >= sw || sy < 0 || sy >= sh) continue;
        const col = src[sy * sw + sx];
        if (col) work[rowOff + x] = col;
      }
    }
  }

  function outlineFromCol(col, y) {
    const r = col & 255, g = (col >> 8) & 255, b = (col >> 16) & 255;
    if (g > r + 15 && g > b + 5) return y > 130 ? P.outK : P.outG;
    return y < 56 ? P.outP : P.outK;
  }

  return function(frame = 0) {
    work.fill(0);
    const t = frame % 52;
    const open = pulse(t, 3, 18, 24, 46);
    const swayX = Math.round(Math.sin(t * Math.PI / 26) * 2.0);

    // 1. Leaves & stem
    for (let y = 78; y < 149; y++) {
      const rowOff = y * size;
      for (let x = 14; x < 150; x++) {
        const col = greenBuf[rowOff + x];
        if (col) work[rowOff + x] = col;
      }
    }

    // 2. Top two purple petals separate gently & return
    const pivotX = 82 + swayX, pivotY = 67;
    blitRotated(leftPetalBuf, upW, upH, upOx, upOy, pivotX, pivotY, -0.20 * open);
    blitRotated(rightPetalBuf, upW, upH, upOx, upOy, pivotX, pivotY, 0.18 * open);

    // 3. Lower 3 petals gently stretch vertically/sway
    const sy = 1 + 0.10 * open;
    const sx = 1 + 0.03 * open;
    const minY = Math.max(2, Math.floor(pivotY - loOy * sy));
    const maxY = Math.min(size - 3, Math.ceil(pivotY + (loH - loOy) * sy));
    const minX = Math.max(2, Math.floor(pivotX - loOx * sx));
    const maxX = Math.min(size - 3, Math.ceil(pivotX + (loW - loOx) * sx));
    for (let y = minY; y <= maxY; y++) {
      const srcY = Math.round(loOy + (y - pivotY) / sy);
      if (srcY < 0 || srcY >= loH) continue;
      const rowOff = y * size;
      const srcRow = srcY * loW;
      for (let x = minX; x <= maxX; x++) {
        const srcX = Math.round(loOx + (x - pivotX) / sx);
        if (srcX < 0 || srcX >= loW) continue;
        const col = lowerBuf[srcRow + srcX];
        if (col) work[rowOff + x] = col;
      }
    }

    // 4. Selective outline
    data.set(work);
    for (let y = 1; y < size - 1; y++) {
      const rowOff = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = rowOff + x;
        if (work[i]) continue;
        const n = work[i - 1] || work[i + 1] || work[i - size] || work[i + size];
        if (n) data[i] = outlineFromCol(n, y);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pansy_hi;
},
function(){
const rosemary_hi = (() => {
  // ローズマリー　12fps・50コマ
  const size = 164;
  const canvas = document.createElement("canvas");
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
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const P = {
    outK: hex("#241628"), outG: hex("#0d2823"), outW: hex("#492116"),
    // Woody stem browns (matches 16bit #773520 -> #e67926)
    w0: hex("#3b1a14"), w1: hex("#5a2719"), w2: hex("#773520"),
    w3: hex("#9b4b22"), w4: hex("#c46123"), w5: hex("#e67926"), w6: hex("#f6a44e"),
    // Upper surface deep rich green needles
    g0: hex("#0e2b26"), g1: hex("#143832"), g2: hex("#176242"),
    g3: hex("#267746"), g4: hex("#368849"), g5: hex("#63ae56"), g6: hex("#95cf67"),
    // Underside silvery-sage green needles (tighter & slightly cooler sage contrast)
    s0: hex("#244c3c"), s1: hex("#386c52"), s2: hex("#5eaf73"),
    s3: hex("#86bf7c"), s4: hex("#a8d186"), s5: hex("#c4df91"), s6: hex("#e0eec2")
  };
  const wRamp = [P.w0, P.w1, P.w2, P.w3, P.w4, P.w5, P.w6];
  const gRamp = [P.g0, P.g1, P.g2, P.g3, P.g4, P.g5, P.g6];
  const sRamp = [P.s0, P.s1, P.s2, P.s3, P.s4, P.s5, P.s6];

  function rampAt(ramp, v, x, y, amt = 0.07) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor((v + d) * (ramp.length - 1) + 0.5), 0, ramp.length - 1)];
  }

  function sampleCatmull(pts, s) {
    const t = s * (pts.length - 1);
    const i = Math.min(pts.length - 2, Math.floor(t));
    const f = t - i, f2 = f * f, f3 = f2 * f;
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    return [
      0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * f + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * f2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * f3),
      0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * f + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * f2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * f3)
    ];
  }

  const sprigBuf = new Uint32Array(size * size);
  // Shifted slightly left for comfortable margin on right edge even at max sway
  const stemPts = [[24, 143], [45, 120], [67, 94], [91, 66], [112, 42], [126, 25]];

  // Slender sharply pointed rosemary needle leaf
  function drawNeedle(x0, y0, angle, len, maxHW, curve, underside, shadeBias) {
    const ca = Math.cos(angle), sa = Math.sin(angle);
    const nx = -sa, ny = ca;
    const steps = Math.ceil(len * 2.6);
    for (let k = 0; k <= steps; k++) {
      const s = k / steps;
      const dist = s * len;
      const arc = curve * Math.sin(s * Math.PI);
      // Narrow lanceolate pine-needle silhouette tapering to a crisp sharp point
      const hw = maxHW * (s < 0.14 ? 0.55 + s * 3.1 : Math.pow(1 - (s - 0.14) / 0.86, 0.78));
      const bx = x0 + ca * dist + nx * arc;
      const by = y0 + sa * dist + ny * arc;
      for (let r = -hw - 0.75; r <= hw + 0.75; r += 0.35) {
        const px = Math.round(bx + nx * r);
        const py = Math.round(by + ny * r);
        if (px < 4 || px >= size - 4 || py < 4 || py >= size - 4) continue;
        const idx = py * size + px;
        if (Math.abs(r) > hw) {
          if (!sprigBuf[idx]) sprigBuf[idx] = underside ? P.s0 : P.g0;
          continue;
        }
        const rn = r / Math.max(0.35, hw);
        const ridge = Math.sqrt(Math.max(0, 1 - rn * rn));
        if (underside) {
          let v = shadeBias + 0.38 * ridge + 0.18 * s - 0.14 * rn;
          if (Math.abs(rn) < 0.18) v -= 0.16; // concave silver mid-groove
          if (Math.abs(rn) > 0.78) v -= 0.28; // dark rolled leaf margin
          sprigBuf[idx] = rampAt(sRamp, v, px, py, 0.06);
        } else {
          let v = shadeBias + 0.42 * ridge + 0.22 * s - 0.16 * rn;
          if (Math.abs(rn + 0.22) < 0.22 && s > 0.12 && s < 0.88) v += 0.22;
          if (Math.abs(rn) > 0.80) v -= 0.22;
          sprigBuf[idx] = rampAt(gRamp, v, px, py, 0.06);
        }
      }
    }
  }

  // Paint woody stem first (back layer)
  for (let k = 0; k <= 180; k++) {
    const s = k / 180;
    const [x0, y0] = sampleCatmull(stemPts, s);
    const [x1, y1] = sampleCatmull(stemPts, Math.min(1, s + 0.01));
    const tx = x1 - x0, ty = y1 - y0;
    const tl = Math.hypot(tx, ty) || 1;
    const nx = -ty / tl, ny = tx / tl;
    const hw = 4.2 * (1 - s * 0.62);
    for (let r = -hw - 0.8; r <= hw + 0.8; r += 0.35) {
      const px = Math.round(x0 + nx * r);
      const py = Math.round(y0 + ny * r);
      if (px < 4 || px >= size - 4 || py < 4 || py >= size - 4) continue;
      const idx = py * size + px;
      if (Math.abs(r) > hw) {
        if (!sprigBuf[idx]) sprigBuf[idx] = P.w0;
        continue;
      }
      const rn = r / hw;
      const cyl = Math.sqrt(Math.max(0, 1 - rn * rn));
      const bark = (hash2(px, Math.floor(s * 42)) - 0.5) * 0.14;
      const node = Math.abs(Math.sin(s * Math.PI * 7)) < 0.12 ? -0.16 : 0;
      const v = 0.20 + 0.48 * cyl - 0.20 * rn + bark + node + 0.08 * s;
      if (s > 0.72) {
        sprigBuf[idx] = rampAt(gRamp, v * 0.88, px, py, 0.07);
      } else {
        sprigBuf[idx] = rampAt(wRamp, v, px, py, 0.07);
      }
    }
  }

  // Dense sharply angled V-shaped opposite pairs hugging upward along the woody sprig (true rosemary look!)
  const nodes = [0.20, 0.30, 0.40, 0.50, 0.60, 0.69, 0.78, 0.86, 0.93];
  for (let i = 0; i < nodes.length; i++) {
    const s = nodes[i];
    const [bx, by] = sampleCatmull(stemPts, s);
    const sizeScale = 1.0 - (s - 0.20) * 0.50;
    const hw = 2.75 * (0.85 + 0.20 * sizeScale);
    // Back upper needle giving layered lush density
    drawNeedle(bx - 1, by - 1, -Math.PI * 0.52 - 0.04 * (i % 2), 34 * sizeScale, hw * 0.90, -2.5, false, 0.20);
    // Main left-side deep pine-green sharp needle curving sharply upward
    drawNeedle(bx - 2, by, -Math.PI * 0.56 + 0.05 * Math.sin(i * 1.4), 40 * sizeScale, hw, -3.8, false, 0.30 + i * 0.02);
    // Companion narrow inner needle
    if (i < 7) {
      drawNeedle(bx - 1, by - 2, -Math.PI * 0.44, 28 * sizeScale, hw * 0.82, -1.8, false, 0.26);
    }
    // Right-side silver-green underside needle angled sleekly forward along the stem (not flat out sideways!)
    drawNeedle(bx + 1, by + 1, -0.22 - 0.07 * i, 37 * sizeScale, hw * 0.92, 2.2, true, 0.36 + i * 0.015);
    // Short paired lower-right needle showing darker edge contrast
    if (i < 6) {
      drawNeedle(bx + 2, by + 2, -0.02 - 0.05 * i, 27 * sizeScale, hw * 0.84, 2.5, i % 2 === 0, 0.28);
    }
  }
  // Sharp apical sprout cluster pointing up-right
  const [tx, ty] = sampleCatmull(stemPts, 0.96);
  drawNeedle(tx - 1, ty, -Math.PI * 0.52, 20, 2.3, -1.2, false, 0.38);
  drawNeedle(tx, ty, -Math.PI * 0.36, 22, 2.4, -0.5, false, 0.44);
  drawNeedle(tx + 1, ty + 1, -0.52, 18, 2.1, 1.0, true, 0.42);

  const work = new Uint32Array(size * size);
  function outlineFromCol(col, y) {
    const r = col & 255, g = (col >> 8) & 255, b = (col >> 16) & 255;
    if (r > g + 12) return y > 128 ? P.outK : P.outW;
    return y > 110 ? P.outK : P.outG;
  }

  return function(frame = 0) {
    work.fill(0);
    const t = frame % 50;
    const sway = Math.sin(t * Math.PI / 25);

    for (let y = 8; y < 152; y++) {
      const tip = Math.max(0, 143 - y) / 120;
      const dx = Math.round(tip * tip * (8.5 * sway) + tip * 2.0 * Math.sin(t * Math.PI / 5 + y / 18));
      const rowOff = y * size;
      for (let x = 8; x < 152; x++) {
        const col = sprigBuf[rowOff + x];
        if (!col) continue;
        const tx = x + dx;
        if (tx >= 4 && tx < size - 4) work[rowOff + tx] = col;
      }
    }

    data.set(work);
    for (let y = 1; y < size - 1; y++) {
      const rowOff = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = rowOff + x;
        if (work[i]) continue;
        const n = work[i - 1] || work[i + 1] || work[i - size] || work[i + size];
        if (n) data[i] = outlineFromCol(n, y);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return rosemary_hi;
},
function(){
const snakeplant_hi = (() => {
  // サンセベリア　12fps・54コマ
  const size = 164;
  const canvas = document.createElement("canvas");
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
  function pulse(t, s, p, r, e) {
    return clamp(Math.min((t - s) / (p - s), (e - t) / (e - r)), 0, 1);
  }

  const P = {
    outK: hex("#26192c"), outG: hex("#07281f"),
    // Rich high-contrast tiger-stripe snake plant greens
    g0: hex("#062019"), g1: hex("#0a382c"), g2: hex("#0d5338"),
    g3: hex("#127147"), g4: hex("#208e50"), g5: hex("#32a956"),
    g6: hex("#55bd62"), g7: hex("#78cd6e"), g8: hex("#ade48b"),
    // Golden-yellow variegated Laurentii margin
    y0: hex("#8a7d1a"), y1: hex("#bda924"), y2: hex("#d8c630"),
    y3: hex("#f0e14e"), y4: hex("#ffed74"), y5: hex("#fff8b6")
  };
  const gRamp = [P.g0, P.g1, P.g2, P.g3, P.g4, P.g5, P.g6, P.g7, P.g8];
  const yRamp = [P.y0, P.y1, P.y2, P.y3, P.y4, P.y5];

  function rampAt(ramp, v, x, y, amt = 0.08) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor((v + d) * (ramp.length - 1) + 0.5), 0, ramp.length - 1)];
  }

  function makeSwordLeaf(bw, bh, baseX, baseY, height, maxHW, twistAmp, seed, shadeBias) {
    const buf = new Uint32Array(bw * bh);
    for (let y = 0; y < bh; y++) {
      const distFromBase = baseY - y;
      if (distFromBase < -2 || distFromBase > height) continue;
      const s = clamp(distFromBase / height, 0, 1);
      const cx = baseX + Math.sin(s * Math.PI * 1.35 + seed) * twistAmp;
      let env;
      // Sturdy fleshy sword profile, narrower slightly at neck base, fuller belly, clean sharp apex
      if (s < 0.22) env = 0.66 + 0.34 * Math.sin((s / 0.22) * Math.PI * 0.5);
      else env = Math.pow(1 - (s - 0.22) / 0.78, 0.66);
      const hw = maxHW * env;
      if (hw < 0.6) continue;
      for (let x = Math.floor(cx - hw - 1.5); x <= Math.ceil(cx + hw + 1.5); x++) {
        if (x < 1 || x >= bw - 1) continue;
        const rn = (x - cx) / hw;
        if (Math.abs(rn) > 1.0) continue;
        const idx = y * bw + x;
        const thick = Math.sqrt(Math.max(0, 1 - rn * rn));
        // Distinct yellow edge border
        const margin = 0.74;
        if (Math.abs(rn) > margin || (s > 0.89 && thick > 0)) {
          const edgeLit = (rn < 0 ? 0.24 : -0.14) + 0.30 * thick + 0.20 * s;
          if (Math.abs(rn) > 0.94) buf[idx] = P.y0;
          else buf[idx] = rampAt(yRamp, 0.42 + edgeLit, x, y, 0.06);
          continue;
        }
        // Dark green separation line inside yellow margin for crispness
        if (Math.abs(rn) > margin - 0.08) {
          buf[idx] = rampAt(gRamp, 0.14 + 0.14 * thick, x, y, 0.05);
          continue;
        }
        // Sharper, punchier horizontal tiger bands matching 16bit contrast
        const warp = Math.sin(rn * 5.6 + seed * 2) * 0.028 + Math.cos(s * 22 + rn * 3.0) * 0.015;
        const bandPhase = (s * 7.8 + warp * 7.0 + seed * 0.6);
        const bandWave = Math.sin(bandPhase * Math.PI * 2);
        const bandFine = Math.sin((s * 16 + rn * 2.4 + seed) * Math.PI * 2) * 0.18;
        const stripe = bandWave + bandFine > 0.08 ? 0.38 : -0.26;
        // Slight central crease + crisp dark base occlusion
        const baseOcc = s < 0.14 ? -(0.14 - s) * 1.4 : 0;
        const v = shadeBias + 0.28 * thick - 0.22 * rn + stripe + 0.06 * s + baseOcc;
        buf[idx] = rampAt(gRamp, v, x, y, 0.07);
      }
    }
    return buf;
  }

  // Tightly bundled upright clump (matches 16bit silhouette!)
  const heartW = 68, heartH = 148, heartBx = 34, heartBy = 138;
  const heartBuf = makeSwordLeaf(heartW, heartH, heartBx, heartBy, 130, 19.5, 2.2, 0.2, 0.34);

  const leftW = 64, leftH = 126, leftBx = 32, leftBy = 118;
  const leftBuf = makeSwordLeaf(leftW, leftH, leftBx, leftBy, 108, 17.5, -2.5, 1.8, 0.26);

  const rightW = 66, rightH = 132, rightBx = 33, rightBy = 124;
  const rightBuf = makeSwordLeaf(rightW, rightH, rightBx, rightBy, 114, 18.0, 2.4, 3.4, 0.30);

  const frontW = 58, frontH = 98, frontBx = 29, frontBy = 90;
  const frontBuf = makeSwordLeaf(frontW, frontH, frontBx, frontBy, 82, 16.0, -1.2, 4.9, 0.36);

  const work = new Uint32Array(size * size);

  function blitLeaf(src, sw, sh, bx, by, destX, destY, ang, sheenY) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rad = sh + 16;
    const minY = Math.max(2, Math.floor(destY - rad)), maxY = Math.min(size - 3, Math.ceil(destY + 12));
    const minX = Math.max(2, Math.floor(destX - 52)), maxX = Math.min(size - 3, Math.ceil(destX + 52));
    for (let y = minY; y <= maxY; y++) {
      const dy = y - destY;
      const rowOff = y * size;
      for (let x = minX; x <= maxX; x++) {
        const dx = x - destX;
        const sx = Math.round(dx * ca + dy * sa + bx);
        const sy = Math.round(-dx * sa + dy * ca + by);
        if (sx < 0 || sx >= sw || sy < 0 || sy >= sh) continue;
        let col = src[sy * sw + sx];
        if (!col) continue;
        // Internal dark overlap border line separating overlapping leaves cleanly
        if (work[rowOff + x] && (sx <= bx - 10 || sx >= bx + 10) && (bayer[y & 3][x & 3] / 16) < 0.08) {
          // keep clean edge
        }
        if (sheenY >= 0 && Math.abs(sy - sheenY) < 6 && sx > bx - 12 && sx < bx + 8) {
          const dist = Math.abs(sy - sheenY) + Math.abs(sx - (bx - 2)) * 0.45;
          if (dist < 4.5) col = P.y5;
          else if (dist < 6.8 && (bayer[y & 3][x & 3] / 16) < 0.72) col = P.g8;
        }
        work[rowOff + x] = col;
      }
    }
  }

  return function(frame = 0) {
    work.fill(0);
    const t = frame % 54;
    const breeze = Math.sin(t * Math.PI / 27);
    const sheenY = 20 + Math.round(78 * pulse(t, 2, 21, 24, 42));

    // Upright tight sword rosette matching 16bit compactness & stance
    blitLeaf(heartBuf, heartW, heartH, heartBx, heartBy, 77, 144, -0.02 + 0.01 * breeze, sheenY);
    blitLeaf(leftBuf, leftW, leftH, leftBx, leftBy, 65, 144, -0.17 - 0.07 * breeze, -1);
    blitLeaf(rightBuf, rightW, rightH, rightBx, rightBy, 93, 144, 0.15 + 0.07 * breeze, -1);
    blitLeaf(frontBuf, frontW, frontH, frontBx, frontBy, 83, 146, -0.03 + 0.02 * breeze, -1);

    // Selective outline + subtle dark crease separating foreground leaf
    data.set(work);
    for (let y = 1; y < size - 1; y++) {
      const rowOff = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = rowOff + x;
        if (work[i]) continue;
        if (work[i - 1] || work[i + 1] || work[i - size] || work[i + size]) {
          data[i] = y > 120 ? P.outK : P.outG;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return snakeplant_hi;
},
function(){
const hail_hi = (() => {
  // ひょう　12fps・32コマ
  const size = 164;
  const canvas = document.createElement("canvas");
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

  const P = {
    outK: hex("#1b1933"),
    // Pale icy hailstone ramp (matches 16bit #1b1933, #485184, #778fbf, #abc7ea, #daefff, #ffffff)
    i0: hex("#323a6c"), i1: hex("#485184"), i2: hex("#6374aa"),
    i3: hex("#778fbf"), i4: hex("#94add8"), i5: hex("#abc7ea"),
    i6: hex("#c6e0f8"), i7: hex("#daefff"), i8: hex("#eff9ff"), w: hex("#ffffff"),
    // Bright cyan-blue crystalline hailstone ramp (matches 16bit #15295e, #336795, #4aa7f3, #84e1ff, #a6f2ff)
    c0: hex("#15295e"), c1: hex("#20477a"), c2: hex("#336795"),
    c3: hex("#3d88c8"), c4: hex("#4aa7f3"), c5: hex("#6ac5ff"),
    c6: hex("#84e1ff"), c7: hex("#a6f2ff"), c8: hex("#d9faff")
  };
  const iRamp = [P.i0, P.i1, P.i2, P.i3, P.i4, P.i5, P.i6, P.i7, P.i8, P.w];
  const cRamp = [P.c0, P.c1, P.c2, P.c3, P.c4, P.c5, P.c6, P.c7, P.c8, P.w];

  function rampAt(ramp, v, x, y, amt = 0.08) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor((v + d) * (ramp.length - 1) + 0.5), 0, ramp.length - 1)];
  }

  // Build crisp irregular rounded-lumpy ice hailstones (NO star/flower petals!)
  function makeIceSprite(rx, ry, cyan, seed) {
    const w = Math.ceil(Math.max(rx, ry) * 2 + 10);
    const cx = Math.floor(w / 2), cy = Math.floor(w / 2);
    const buf = new Uint32Array(w * w);
    const occ = new Uint8Array(w * w);
    const ramp = cyan ? cRamp : iRamp;
    for (let y = 1; y < w - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const dx = x - cx, dy = y - cy;
        const ang = Math.atan2(dy, dx);
        // Subtle natural lumpy ice-pebble asymmetry (never star-shaped!)
        const lump = 1 + 0.05 * Math.cos(ang * 2 + seed) + 0.035 * Math.sin(ang * 3 - seed * 1.4);
        const d = Math.hypot(dx / (rx * lump), dy / (ry * lump));
        if (d > 1.0) continue;
        const idx = y * w + x;
        occ[idx] = 1;
        // Onion-layered frozen ice core + smooth bevel planes
        const sphere = Math.sqrt(Math.max(0, 1 - d * d));
        const light = (-dx / rx - dy / ry) * 0.55;
        const onion = Math.abs(d - 0.42) < 0.14 ? 0.16 : d < 0.28 ? 0.26 : 0;
        const plane = (dx * 0.5 + dy * 0.3 > 0.2 * rx && dx * 0.5 - dy * 0.6 < 0.4 * rx) ? -0.10 : 0.05;
        let v = 0.26 + 0.34 * sphere + 0.26 * light + onion + plane;
        if (d > 0.78 && light < 0) v -= 0.24;
        let col = rampAt(ramp, v, x, y, 0.08);
        // Crisp hard specular glossy highlight patch on upper-left face
        if (Math.hypot((dx + rx * 0.32) / (rx * 0.32), (dy + ry * 0.32) / (ry * 0.28)) < 1.0) {
          col = P.w;
        } else if (d > 0.55 && d < 0.80 && dx > 0 && dy > 0 && (bayer[y & 3][x & 3] / 16) < 0.6) {
          col = cyan ? P.c6 : P.c5; // refracted icy bounce sheen
        }
        buf[idx] = col;
      }
    }
    const out = new Uint32Array(w * w);
    out.set(buf);
    for (let y = 1; y < w - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        if (occ[i]) continue;
        if (occ[i - 1] || occ[i + 1] || occ[i - w] || occ[i + w]) {
          out[i] = cyan ? P.c0 : P.outK;
        }
      }
    }
    return { w, cx, cy, r: Math.max(rx, ry), data: out };
  }

  const chunkA = makeIceSprite(12.0, 10.6, false, 0.4);
  const chunkB = makeIceSprite(10.8, 11.4, true, 1.8);
  const pelletA = makeIceSprite(9.4, 8.6, true, 0.9);
  const pelletB = makeIceSprite(8.4, 9.0, false, 2.5);
  const granule = makeIceSprite(6.4, 6.0, false, 1.2);
  const chip = makeIceSprite(4.2, 4.0, true, 3.1);

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) data[yi * size + xi] = col;
  }

  function blit(sp, cx, cy) {
    const x0 = Math.round(cx - sp.cx), y0 = Math.round(cy - sp.cy);
    for (let sy = 0; sy < sp.w; sy++) {
      const ty = y0 + sy;
      if (ty < 2 || ty >= size - 2) continue;
      const sOff = sy * sp.w, tOff = ty * size;
      for (let sx = 0; sx < sp.w; sx++) {
        const col = sp.data[sOff + sx];
        if (!col) continue;
        const tx = x0 + sx;
        if (tx >= 2 && tx < size - 2) data[tOff + tx] = col;
      }
    }
  }

  // Crisp clear diagonal falling speed streak visible on both light & dark transparent backdrops
  function drawStreak(x, y, len, width, cyan) {
    const ux = -0.32, uy = -0.947;
    const nx = -uy, ny = ux;
    for (let k = 0; k <= len; k++) {
      const s = k / len;
      const hw = width * (1 - s * 0.78);
      const bx = x + ux * k, by = y + uy * k;
      for (let r = -hw; r <= hw; r += 0.6) {
        const px = Math.round(bx + nx * r), py = Math.round(by + ny * r);
        if (px < 2 || px >= size - 2 || py < 2 || py >= size - 2) continue;
        const rn = Math.abs(r) / Math.max(0.5, hw);
        const fade = (1 - s * 0.92) * (1 - rn * 0.75);
        const d = bayer[py & 3][px & 3] / 16;
        if (d < fade * 1.15) {
          let col;
          if (rn > 0.72) col = P.c2;
          else if (fade > 0.68) col = cyan ? P.c7 : P.c6;
          else if (fade > 0.42) col = cyan ? P.c5 : P.c4;
          else col = P.c2;
          data[py * size + px] = col;
        }
      }
    }
  }

  // Tiny crisp bounce burst flecks when a hailstone hits the invisible floor line
  function drawBounceBurst(x, floorY, age) {
    const spread = 6 + age * 7;
    const h = 3 + (2 - age) * 3;
    const pts = [
      [-spread, -h], [-spread * 0.5, -h * 1.6], [spread * 0.55, -h * 1.5], [spread, -h * 0.9]
    ];
    for (const [ox, oy] of pts) {
      const px = Math.round(x + ox), py = Math.round(floorY + oy);
      if (age === 0) {
        plot(px, py, P.w);
        plot(px + 1, py, P.c4);
        plot(px, py + 1, P.c2);
      } else {
        plot(px, py, P.c4);
        if (age === 1) plot(px, py - 1, P.c6);
      }
    }
    if (age === 0) {
      for (let i = -5; i <= 5; i++) {
        plot(x + i, floorY - 1, Math.abs(i) < 3 ? P.w : P.c4);
      }
    }
  }

  const floorY = 140;
  const pellets = [
    { sp: granule,  x0: 36,  delay: 0,  cyan: false },
    { sp: chunkA,   x0: 38,  delay: 16, cyan: false },
    { sp: pelletA,  x0: 66,  delay: 8,  cyan: true  },
    { sp: granule,  x0: 64,  delay: 24, cyan: false },
    { sp: pelletB,  x0: 96,  delay: 4,  cyan: false },
    { sp: chunkB,   x0: 100, delay: 20, cyan: true  },
    { sp: chunkA,   x0: 126, delay: 12, cyan: false },
    { sp: pelletA,  x0: 128, delay: 28, cyan: true  }
  ];

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 32;

    for (const p of pellets) {
      const tick = (t + p.delay) % 32;
      if (tick >= 28) continue;
      const x = p.x0 + Math.round((tick - 12) * 0.85);
      const r = p.sp.r;
      let y;
      if (tick < 16) {
        const s = tick / 16;
        y = 20 + Math.round((floorY - r - 20) * Math.pow(s, 1.32));
        if (tick >= 3) {
          const streakLen = Math.min(34, 12 + tick * 1.7);
          drawStreak(x - 2, y - r * 0.55, streakLen, Math.max(2.0, r * 0.28), p.cyan);
        }
        blit(p.sp, x, y);
      } else {
        const bt = (tick - 16) / 11;
        const arc = Math.max(0, bt * (1 - bt));
        const bounceH = 88 - r * 1.8;
        y = floorY - r - Math.round(bounceH * arc);
        if (tick <= 18) drawBounceBurst(x - Math.round((tick - 16) * 0.6), floorY, tick - 16);
        const drawSp = tick >= 25 ? chip : tick >= 22 ? granule : p.sp;
        blit(drawSp, x, y + (p.sp.r - drawSp.r));
        if (tick >= 17 && tick <= 24) {
          const age = tick - 17;
          plot(x - 5 - age * 2, floorY - 5 - age * 2 + Math.floor(age * age * 0.3), age < 4 ? P.c4 : P.c2);
          plot(x + 4 + age * 2, floorY - 4 - age * 2 + Math.floor(age * age * 0.35), age < 3 ? P.c6 : P.c2);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return hail_hi;
},
function(){
const meteorite_hi = (() => {
  // 隕石　12fps・28コマ
  const size = 164;
  const canvas = document.createElement("canvas");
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

  const P = {
    outK: hex("#361525"),
    // Charred basaltic rock (matches 16bit #361525, #392338, #60404a, #8e5a51)
    r0: hex("#26121d"), r1: hex("#392338"), r2: hex("#4d3140"),
    r3: hex("#60404a"), r4: hex("#784d4d"), r5: hex("#8e5a51"), r6: hex("#ad725f"),
    // Molten glowing lava cracks inside rock (#7a1536, #bd1734, #ff3e13)
    l0: hex("#7a1536"), l1: hex("#bd1734"), l2: hex("#e62c1c"),
    l3: hex("#ff3e13"), l4: hex("#ff8818"), l5: hex("#ffed48"),
    // Incandescent flame tail (#80251d, #b02a16, #fa6e11, #ffb210, #ffed48, #fffefa)
    f0: hex("#541326"), f1: hex("#7a1536"), f2: hex("#9c1c28"),
    f3: hex("#b02a16"), f4: hex("#d94014"), f5: hex("#fa6e11"),
    f6: hex("#ff9614"), f7: hex("#ffb210"), f8: hex("#ffd52a"),
    f9: hex("#ffed48"), f10: hex("#fff8a4"), w: hex("#fffefa")
  };
  const rRamp = [P.r0, P.r1, P.r2, P.r3, P.r4, P.r5, P.r6];
  const fRamp = [P.f0, P.f1, P.f2, P.f3, P.f4, P.f5, P.f6, P.f7, P.f8, P.f9, P.f10, P.w];

  function rampAt(ramp, v, x, y, amt = 0.08) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor((v + d) * (ramp.length - 1) + 0.5), 0, ramp.length - 1)];
  }

  // Precompute tail coordinate LUT with compact constants => blazing fast (<1ms/frame)!
  const baseCx = 104, baseCy = 104;
  const ux = -0.715, uy = -0.699;
  const nx = -uy, ny = ux;
  const tailLen = 108;

  const tList = [];
  for (let y = 10; y <= 140; y++) {
    for (let x = 10; x <= 140; x++) {
      const dx = x - baseCx, dy = y - baseCy;
      const u = dx * ux + dy * uy;
      if (u < -26 || u > tailLen) continue;
      const v = dx * nx + dy * ny;
      const s = clamp((u + 8) / tailLen, 0, 1);
      const coneW = 31 * Math.pow(1 - s * 0.78, 0.72) * (u < 14 ? 1 + (1 - Math.abs(u - 3) / 18) * 0.18 : 1);
      if (Math.abs(v) > coneW + 9) continue;
      tList.push(x, y, u, v, s, coneW);
    }
  }
  const tCount = tList.length / 6;
  const tIdxArr = new Int32Array(tCount);
  const tU = new Float32Array(tCount);
  const tV = new Float32Array(tCount);
  const tS = new Float32Array(tCount);
  const tInvW = new Float32Array(tCount);
  const tWaveAmp = new Float32Array(tCount);
  const tTipMask = new Float32Array(tCount);
  const tU0Fade = new Float32Array(tCount);
  const tDith = new Float32Array(tCount);
  for (let k = 0, j = 0; k < tList.length; k += 6, j++) {
    const x = tList[k], y = tList[k + 1], u = tList[k + 2], s = tList[k + 4], w = tList[k + 5];
    tIdxArr[j] = y * size + x;
    tU[j] = u;
    tV[j] = tList[k + 3];
    tS[j] = s;
    tInvW[j] = 1 / Math.max(2, w);
    tWaveAmp[j] = 1.2 + 3.0 * s;
    tTipMask[j] = s > 0.56 ? 0.48 * ((s - 0.56) / 0.44) : 0;
    tU0Fade[j] = u < 0 ? clamp((u + 26) / 26, 0, 1) : 1;
    tDith[j] = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.11;
  }

  // Precompute sphere pixel offsets (radius ~33) for blazing fast 3D rotating meteorite!
  const rockR = 32;
  const craters = [
    [0.55, 0.35, 0.75, 0.36],
    [-0.62, 0.25, 0.74, 0.30],
    [0.12, -0.68, 0.72, 0.34],
    [-0.35, -0.45, -0.82, 0.38],
    [0.72, -0.18, -0.67, 0.31],
    [-0.20, 0.82, -0.53, 0.28]
  ];

  const work = new Uint32Array(size * size);
  const tailMask = new Uint8Array(size * size);
  const rockMask = new Uint8Array(size * size);

  function drawEmberBlob(bx, by, r, hot) {
    const ri = Math.ceil(r) + 1;
    for (let dy = -ri; dy <= ri; dy++) {
      const py = Math.round(by + dy);
      if (py < 4 || py >= size - 4) continue;
      for (let dx = -ri; dx <= ri; dx++) {
        const px = Math.round(bx + dx);
        if (px < 4 || px >= size - 4) continue;
        const d = Math.hypot(dx - dy * 0.15, dy + dx * 0.15) / r;
        if (d <= 1.0) {
          const idx = py * size + px;
          const v = (1 - d) * (hot ? 0.96 : 0.75);
          work[idx] = v > 0.68 ? P.f9 : v > 0.42 ? P.f6 : v > 0.22 ? P.f4 : P.f2;
          tailMask[idx] = 1;
        }
      }
    }
  }

  return function(frame = 0) {
    work.fill(0);
    tailMask.fill(0);
    rockMask.fill(0);
    const t = frame % 28;
    const phase = t * Math.PI / 14; // exact 2pi periodic loop
    const bob = Math.round(Math.sin(phase) * 2);
    const rockCx = baseCx + bob;
    const rockCy = baseCy + bob;
    const bobOff = bob * size + bob;

    // 1. Bold cohesive incandescent flame plume + crisp jagged tearing tips at the far left-top!
    const p2 = phase * 2;
    const fLen = fRamp.length - 1;
    const rLen = rRamp.length - 1;
    for (let j = 0; j < tCount; j++) {
      const u = tU[j];
      const v = tV[j];
      const s = tS[j];

      const vp = v - Math.sin(u * 0.11 - p2) * tWaveAmp[j];
      const avp = vp < 0 ? -vp : vp;
      const rNorm = avp * tInvW[j];
      if (rNorm > 1.28) continue;

      const streak = Math.sin(vp * 0.34 + Math.sin(u * 0.10 - phase) * 1.1);
      const tm = tTipMask[j];
      const tipTear = tm > 0 ? (0.5 + 0.5 * Math.sin(u * 0.21 - p2 + avp * 0.18)) * tm : 0;
      const rShape = rNorm * Math.sqrt(rNorm);
      const heat = ((1 - rShape) * (1 - s * 0.64) + streak * (0.11 + 0.14 * s) - tipTear) * tU0Fade[j];

      const d = tDith[j];
      if (heat + d > 0.16) {
        const idx = tIdxArr[j] + bobOff;
        let col;
        if (s < 0.46 && rNorm < 0.56 && heat > 0.60) {
          col = heat + d > 0.76 ? P.w : P.f10;
        } else {
          const fi = Math.floor((clamp((heat - 0.08) * 1.18, 0, 1) + d) * fLen + 0.5);
          col = fRamp[fi < 0 ? 0 : fi > fLen ? fLen : fi];
        }
        work[idx] = col;
        tailMask[idx] = 1;
      }
    }

    // 2. Small flying sparks / torn flame bits streaking cleanly up-left past tail tips
    const sparks = [
      [84, 52, 0, 4.6, true],
      [54, 72, 6, 4.0, false],
      [68, 38, 12, 3.8, true],
      [42, 48, 18, 3.2, false],
      [92, 40, 21, 3.2, true]
    ];
    for (const [sx, sy, off, rad, hot] of sparks) {
      const age = (t + off) % 14;
      if (age < 10) {
        const frac = age / 10;
        drawEmberBlob(sx - age * 2.5, sy - age * 2.4 + bob * 0.4, Math.max(1.2, rad * (1 - frac * 0.65)), hot && age < 5);
      }
    }

    // 3. 3D rotating jagged meteorite body with molten magma cracks & white-hot bow shock rim
    const cs = Math.cos(phase), ss = Math.sin(phase);
    const ca = 0.900447, sa = 0.434966; // cos/sin(0.45)
    const pad = rockR + 6;
    for (let dy = -pad; dy <= pad; dy++) {
      const py = rockCy + dy;
      if (py < 3 || py >= size - 3) continue;
      const rowOff = py * size;
      const bRow = bayer[py & 3];
      for (let dx = -pad; dx <= pad; dx++) {
        const px = rockCx + dx;
        if (px < 3 || px >= size - 3) continue;
        const ang = Math.atan2(dy, dx);
        const rimBump = 1 + 0.08 * Math.sin(ang * 3 + phase) + 0.055 * Math.cos(ang * 5 - phase);
        const effR = rockR * rimBump;
        const rr = dx * dx + dy * dy;
        const r2 = effR * effR;
        if (rr > r2) continue;

        const invR = 1 / effR;
        const sx = dx * invR, sy = dy * invR, sz = Math.sqrt(r2 - rr) * invR;
        const tx = sx * cs + sz * ss;
        const tz = -sx * ss + sz * cs;
        const rx = tx;
        const ry = sy * ca - tz * sa;
        const rz = sy * sa + tz * ca;

        let craterD = 0, craterR = 0;
        for (let k = 0; k < craters.length; k++) {
          const c = craters[k];
          const dot = rx * c[0] + ry * c[1] + rz * c[2];
          if (dot > 0.72) {
            const dist = Math.sqrt(Math.max(0, 2 - 2 * dot)) / c[3];
            if (dist < 1.0) craterD += (1 - dist * dist) * 0.34;
            else if (dist < 1.28) craterR += (1 - (dist - 1.0) / 0.28) * 0.16;
          }
        }

        const n = Math.sin(rx * 3.1 + ry * 2.4 + rz * 1.9) * 0.35 + Math.cos(ry * 4.3 - rz * 3.2 + rx * 1.4) * 0.30;
        const keyLight = clamp((-sx * 0.55 - sy * 0.52 + sz * 0.65) * 0.72 + 0.30, 0, 1);
        const bowDot = clamp((sx * 0.72 + sy * 0.70 - sz * 0.12), 0, 1);
        const dRim = Math.sqrt(rr) * invR;

        const cfA = Math.abs(Math.sin(rx * 2.8 + ry * 1.6 + Math.cos(rz * 2.5) * 0.9));
        const cfB = Math.abs(Math.cos(rz * 3.1 - rx * 1.5 + Math.sin(ry * 2.7) * 0.8));
        const cf = cfA < cfB + 0.04 ? cfA : cfB + 0.04;

        const idx = rowOff + px;
        rockMask[idx] = 1;

        if (cf < 0.085 && dRim < 0.96) {
          const glow = 1 - cf / 0.085;
          work[idx] = glow > 0.72 ? P.l5 : glow > 0.45 ? P.l4 : glow > 0.22 ? P.l3 : P.l1;
          continue;
        }
        let val = keyLight * 0.85 + n * 0.24 - craterD + craterR;
        if (cf < 0.145) val -= 0.18;
        const dt = bRow[px & 3] / 16;
        let col = rRamp[clamp(Math.floor((val + (dt - 0.5) * 0.10) * (rRamp.length - 1) + 0.5), 0, rRamp.length - 1)];
        if (cf < 0.13 && dt < (0.13 - cf) * 14) col = cf < 0.105 ? P.l2 : P.l0;
        if (dRim > 0.76 && bowDot > 0.36) {
          const hot = ((dRim - 0.76) / 0.24) * bowDot;
          if (hot > 0.52 || hot + dt * 0.25 > 0.66) col = P.f9;
          else if (hot + dt * 0.25 > 0.46) col = P.f6;
          else if (hot + dt * 0.25 > 0.28) col = P.l3;
        }
        if (dRim > 0.86 && sx < -0.15 && sy < -0.15 && dt < 0.55) col = P.l2;
        work[idx] = col;
      }
    }

    // 4. Clean selective outline around rock & flame plume (tight bounding scan!)
    data.set(work);
    for (let y = 10; y < 146; y++) {
      const rowOff = y * size;
      for (let x = 12; x < 146; x++) {
        const i = rowOff + x;
        if (work[i]) continue;
        if (rockMask[i - 1] || rockMask[i + 1] || rockMask[i - size] || rockMask[i + size]) {
          data[i] = P.outK;
        } else if (tailMask[i - 1] || tailMask[i + 1] || tailMask[i - size] || tailMask[i + size]) {
          data[i] = P.f0;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return meteorite_hi;
},
function(){
const comet_hi = (() => {
  // 彗星　12fps・40コマ
  const size = 164;
  const canvas = document.createElement("canvas");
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

  const P = {
    outK: hex("#191837"),
    // Ion tail & icy blue-white nucleus (matches 16bit #12286e, #1252ba, #108cf1, #40cdff, #9af4ff, #ffffff)
    b0: hex("#12286e"), b1: hex("#133b96"), b2: hex("#1252ba"),
    b3: hex("#106ed8"), b4: hex("#108cf1"), b5: hex("#26aff9"),
    b6: hex("#40cdff"), b7: hex("#72e3ff"), b8: hex("#9af4ff"), b9: hex("#d4fbff"), w: hex("#ffffff"),
    // Soft lavender-violet dust tail (matches 16bit #5039b5, #9660ec, #cda3ff)
    p0: hex("#2d1f6c"), p1: hex("#5039b5"), p2: hex("#734cd4"),
    p3: hex("#9660ec"), p4: hex("#b483f8"), p5: hex("#cda3ff"), p6: hex("#e8d4ff")
  };
  const bRamp = [P.b0, P.b1, P.b2, P.b3, P.b4, P.b5, P.b6, P.b7, P.b8, P.b9, P.w];
  const pRamp = [P.p0, P.p1, P.p2, P.p3, P.p4, P.p5, P.p6, P.w];

  // Head nucleus positioned upper-right; unified glowing tail sweeps down-left and SPLITS cleanly near the ends!
  const headX = 114, headY = 48;
  const ux = -0.78, uy = 0.625;
  // Perpendicular vector with POSITIVE pointing DOWN-RIGHT (lavender dust tail), NEGATIVE pointing UP-LEFT (cyan ion tail)!
  const nx = uy, ny = -ux;

  // Precompute tail candidate pixels & static curve constants once at init => blazing fast (<1ms/frame!)
  const tmp = [];
  for (let y = 14; y <= 152; y++) {
    for (let x = 10; x <= 148; x++) {
      const dx = x - headX, dy = y - headY;
      const u = dx * ux + dy * uy;
      if (u < -8 || u > 128) continue;
      const s = clamp(u / 124, 0, 1);
      const v = dx * nx + dy * ny;
      const upper = -26 * s - 22;
      const lower = 32 * s + 22;
      if (v < upper || v > lower) continue;
      tmp.push(x, y, u, v, s);
    }
  }
  const tCount = tmp.length / 5;
  const tIdx = new Int32Array(tCount);
  const tU = new Float32Array(tCount);
  const tV = new Float32Array(tCount);
  const tS = new Float32Array(tCount);
  const tFork = new Float32Array(tCount);
  const tInvIonW = new Float32Array(tCount);
  const tInvDustW = new Float32Array(tCount);
  const tFadeIon = new Float32Array(tCount);
  const tFadeDust = new Float32Array(tCount);
  const tNotchHalf = new Float32Array(tCount);
  const tDith = new Float32Array(tCount);
  for (let k = 0, j = 0; k < tmp.length; k += 5, j++) {
    const x = tmp[k], y = tmp[k + 1], s = tmp[k + 4];
    tIdx[j] = y * size + x;
    tU[j] = tmp[k + 2];
    tV[j] = tmp[k + 3];
    tS[j] = s;
    const fork = Math.pow(Math.max(0, s - 0.12) / 0.88, 1.35);
    tFork[j] = fork;
    const ionW = (22.0 - 19.2 * Math.pow(s, 0.78)) * (s < 0.08 ? 0.75 + s * 3.0 : 1);
    const dustW = (19.5 - 16.5 * Math.pow(s, 0.80)) * (s < 0.08 ? 0.75 + s * 3.0 : 1);
    tInvIonW[j] = 1 / Math.max(1.0, ionW);
    tInvDustW[j] = 1 / Math.max(1.0, dustW);
    tFadeIon[j] = s > 0.78 ? ((s - 0.78) / 0.22) * 0.42 : 0;
    tFadeDust[j] = s > 0.74 ? ((s - 0.74) / 0.26) * 0.46 : 0;
    tNotchHalf[j] = s > 0.52 ? (s - 0.52) * 14.0 : 0;
    tDith[j] = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.12;
  }

  const work = new Uint32Array(size * size);
  const mask = new Uint8Array(size * size);

  return function(frame = 0) {
    work.fill(0);
    mask.fill(0);
    const t = frame % 40;
    const phase = t * Math.PI / 20; // exact 2pi loop across ALL 40 unique frames!
    const pulse = 1 + 0.08 * Math.sin(phase * 2);

    // 1. Unified sweeping coma tail starting wide behind head, tapering and FORKING cleanly into two sharp tips!
    // Matches 16bit: UPPER-LEFT cyan ION stream + LOWER-RIGHT lavender DUST stream!
    const p2 = phase * 2;
    const bLen = bRamp.length - 1;
    const pLen = pRamp.length - 1;
    for (let j = 0; j < tCount; j++) {
      const u = tU[j];
      const v = tV[j];
      const s = tS[j];
      const d = tDith[j];
      const fork = tFork[j];
      const ripple = Math.sin(s * 10 - phase) * (1.0 + 2.8 * s);

      // Upper-left cyan ION branch (negative v side, straighter, sharper needle tip)
      const ionC = -2.0 - 11.5 * fork + ripple * 0.85;
      const vi = v - ionC;
      const ionD = (vi < 0 ? -vi : vi) * tInvIonW[j];
      // Lower-right lavender-violet DUST branch (positive v side, gently curving outward)
      const dustC = 2.0 + 18.0 * fork + ripple * 0.55;
      const vd = v - dustC;
      const dustD = (vd < 0 ? -vd : vd) * tInvDustW[j];
      if (ionD > 1.2 && dustD > 1.2) continue;

      let ionVal = -1, dustVal = -1;
      if (ionD <= 1.2) {
        const ionFlow = 0.5 + 0.5 * Math.sin(u * 0.22 - p2 + vi * 0.24);
        ionVal = (1 - ionD * Math.sqrt(ionD)) * (1 - s * 0.68) + (ionFlow - 0.5) * 0.14 * s - tFadeIon[j];
      }
      if (dustD <= 1.2) {
        const dustFlow = 0.5 + 0.5 * Math.sin(u * 0.18 - phase + vd * 0.20);
        dustVal = (1 - dustD * Math.sqrt(dustD)) * (1 - s * 0.70) + (dustFlow - 0.5) * 0.14 * s - tFadeDust[j];
      }

      const nh = tNotchHalf[j];
      if (nh > 0) {
        const nDist = Math.abs(v - (ionC + dustC) * 0.5);
        if (nDist < nh) {
          const cut = (1 - nDist / nh) * 0.90;
          ionVal -= cut;
          dustVal -= cut;
        }
      }

      const idx = tIdx[j];
      const ionHit = ionVal + d > 0.17;
      const dustHit = dustVal + d > 0.19;
      if (ionHit && (!dustHit || ionVal >= dustVal - 0.03)) {
        const ci = Math.floor((clamp((ionVal - 0.10) * 1.18, 0, 1) + d) * bLen + 0.5);
        work[idx] = bRamp[ci < 0 ? 0 : ci > bLen ? bLen : ci];
        mask[idx] = 1;
      } else if (dustHit) {
        const pi = Math.floor((clamp((dustVal - 0.12) * 1.15, 0, 1) + d) * pLen + 0.5);
        work[idx] = pRamp[pi < 0 ? 0 : pi > pLen ? pLen : pi];
        mask[idx] = 2;
      }
    }

    // 2. Crisp flowing luminous ice streaks rushing down both streams
    for (let k = 0; k < 6; k++) {
      const s = ((t * 0.025 + k / 6) % 1); // smooth 40-frame full travel
      const u = 18 + s * 84;
      const isIon = (k % 2 === 0);
      const fork = Math.pow(Math.max(0, s - 0.12) / 0.88, 1.35);
      const vBase = isIon ? (-2.0 - 11.5 * fork + (k === 2 ? -3 : 2)) : (2.0 + 18.0 * fork + (k === 1 ? -2 : 3));
      const len = 7 + Math.round((1 - s) * 9);
      for (let j = 0; j < len; j++) {
        const uu = u + j;
        const px = Math.round(headX + ux * uu + nx * vBase);
        const py = Math.round(headY + uy * uu + ny * vBase);
        if (px >= 5 && px < size - 5 && py >= 5 && py < size - 5) {
          const i = py * size + px;
          work[i] = j < len * 0.45 ? (isIon ? P.b9 : P.p6) : (isIon ? P.b7 : P.p4);
          mask[i] = isIon ? 1 : 2;
        }
      }
    }

    // 3. Unraveling dissolving icy granules drifting past both sharp tips (NO star shapes!)
    const specks = [
      [0.84, -14, 0, true, 2.8],
      [0.92, -8,  10, true, 2.2],
      [0.98, -17, 20, true, 2.0],
      [0.80, 18,  6, false, 3.0],
      [0.88, 24,  16, false, 2.3],
      [0.95, 19,  26, false, 1.9],
      [0.64, -16, 30, true, 2.0],
      [0.70, 26,  35, false, 2.2]
    ];
    for (const [s0, v0, off, isIon, rad] of specks) {
      const age = (t + off) % 20;
      if (age >= 15) continue;
      const frac = age / 15;
      const u = s0 * 102 + frac * 24;
      const px = Math.round(headX + ux * u + nx * v0);
      const py = Math.round(headY + uy * u + ny * v0);
      const r = Math.max(0.8, rad * (1 - frac * 0.65));
      const ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r * r) {
            const tx = px + dx, ty = py + dy;
            if (tx >= 4 && tx < size - 4 && ty >= 4 && ty < size - 4) {
              const i = ty * size + tx;
              work[i] = dx === 0 && dy === 0 && age < 8 ? P.w : isIon ? P.b7 : P.p5;
              mask[i] = isIon ? 1 : 2;
            }
          }
        }
      }
    }

    // 4. Oval icy-white glowing comet coma & dense bright nucleus facing upper-right
    const hAng = Math.atan2(uy, ux);
    const ca = Math.cos(-hAng), sa = Math.sin(-hAng);
    const rx = 25.0 * pulse;
    const ry = 21.0 * pulse;
    const padX = Math.ceil(rx + 4), padY = Math.ceil(ry + 4);
    for (let dy = -padY; dy <= padY; dy++) {
      const y = headY + dy;
      if (y < 4 || y >= size - 4) continue;
      const rowOff = y * size;
      const bRow = bayer[y & 3];
      for (let dx = -padX; dx <= padX; dx++) {
        const x = headX + dx;
        if (x < 4 || x >= size - 4) continue;
        const lx = dx * ca - dy * sa;
        const ly = dx * sa + dy * ca;
        const d = Math.hypot(lx / rx, ly / ry);
        if (d > 1.02) continue;
        const coreD = Math.hypot((lx + 3.8) / (rx * 0.60), ly / (ry * 0.60));
        let col;
        if (coreD < 0.44) col = P.w;
        else if (coreD < 0.70) {
          const dt = (bRow[x & 3] / 16 - 0.5) * 0.08;
          col = bRamp[clamp(Math.floor((0.90 - (coreD - 0.44) * 0.5 + dt) * (bRamp.length - 1) + 0.5), 0, bRamp.length - 1)];
        } else {
          const dt = (bRow[x & 3] / 16 - 0.5) * 0.14;
          const v = clamp(1 - d * 0.94 + dt, 0, 1);
          if (v < 0.15 && d > 0.80) continue;
          col = bRamp[clamp(Math.floor(v * (bRamp.length - 1) + 0.5), 0, bRamp.length - 1)];
        }
        work[rowOff + x] = col;
        mask[rowOff + x] = 3;
      }
    }

    // Subtle pulsing rounded core gleam (no star spikes!)
    const shimmerR = 6 + Math.round(3.5 * Math.sin(phase));
    for (let dy = -shimmerR; dy <= shimmerR; dy++) {
      for (let dx = -shimmerR; dx <= shimmerR; dx++) {
        if (dx * dx + dy * dy <= shimmerR * shimmerR * 0.48) {
          work[(headY - 2 + dy) * size + (headX + 2 + dx)] = P.w;
        }
      }
    }

    // 5. Selective dark indigo/deep violet outline (tight bounding scan!)
    data.set(work);
    for (let y = 20; y < 144; y++) {
      const rowOff = y * size;
      for (let x = 6; x < 145; x++) {
        const i = rowOff + x;
        if (work[i]) continue;
        const m = mask[i - 1] || mask[i + 1] || mask[i - size] || mask[i + size];
        if (m) data[i] = m === 2 ? P.p0 : P.outK;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return comet_hi;
},
function(){
const blackhole_hi = (() => {
  // ブラックホール　12fps・40コマ
  const size = 164;
  const canvas = document.createElement("canvas");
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

  const P = {
    voidK: hex("#070310"),
    outK: hex("#190e2b"),
    d0: hex("#3d091f"), d1: hex("#64112c"), d2: hex("#9c103d"),
    d3: hex("#cd2449"), d4: hex("#f44032"), d5: hex("#ff641b"),
    d6: hex("#ff9522"), d7: hex("#ffae18"), d8: hex("#ffdf53"),
    d9: hex("#fff5c9"), w: hex("#fffefa")
  };
  const dRamp = [P.d0, P.d1, P.d2, P.d3, P.d4, P.d5, P.d6, P.d7, P.d8, P.d9, P.w];

  const cx = 82, cy = 86;
  const tilt = -0.272;
  const ct = Math.cos(-tilt), st = Math.sin(-tilt);

  const bhR = 26.5;
  const diskOuterX = 72;
  const diskOuterY = 17.5;
  const diskInnerX = 27.0;
  const diskInnerY = 6.2;

  const N = size * size;
  const layer = new Uint8Array(N);
  const lutAngle = new Float32Array(N);
  const lutRad = new Float32Array(N);
  const lutBase = new Float32Array(N);
  const lutDoppler = new Float32Array(N);
  const active = [];

  for (let y = 6; y < size - 6; y++) {
    for (let x = 4; x < size - 4; x++) {
      const i = y * size + x;
      const dx = x - cx, dy = y - cy;
      const u = dx * ct - dy * st;
      const v = dx * st + dy * ct;
      const r = Math.hypot(u, v);

      const frontNorm = Math.hypot(u / diskOuterX, v / diskOuterY);
      const frontInner = Math.hypot(u / diskInnerX, v / diskInnerY);
      const isFrontDisk = v >= -2.5 && frontNorm <= 1.0 && (v > 2.2 ? true : Math.abs(u) > bhR * 0.42 || frontNorm > 0.25);

      if (isFrontDisk && (v >= -2.0 && v <= 16.5) && frontNorm <= 1.0 && frontInner >= 0.92) {
        const radial = clamp((frontNorm - 0.36) / 0.64, 0, 1);
        const angle = Math.atan2(v / diskOuterY, u / diskOuterX);
        const doppler = clamp((-u / diskOuterX) * 0.28 + 0.08, -0.22, 0.28);
        let baseHeat = Math.pow(1 - radial, 0.78) * 0.86 + 0.14;
        if (Math.abs(v - (diskInnerY * Math.sin(clamp(angle, 0.1, 3.0)))) < 3.0 && Math.abs(u) < bhR + 10) {
          baseHeat += 0.24;
        }
        if (frontNorm > 0.80) baseHeat -= ((frontNorm - 0.80) / 0.20) * 0.34;
        const vCenter = Math.sqrt(Math.max(0, 1 - (u / diskOuterX) * (u / diskOuterX))) * (diskOuterY * 0.46);
        const vDist = Math.abs(v - vCenter) / Math.max(2.6, (1 - Math.abs(u) / diskOuterX * 0.65) * 9.8);
        if (vDist <= 1.0 || r >= bhR + 1.5) {
          layer[i] = 3;
          lutAngle[i] = angle;
          lutRad[i] = frontNorm;
          lutBase[i] = baseHeat * (vDist < 1 ? (1 - vDist * 0.38) : 0.72);
          lutDoppler[i] = doppler;
          active.push(i);
          continue;
        }
      }

      if (r < bhR) {
        layer[i] = 1;
        active.push(i);
        continue;
      }

      const isUpper = v < 0;
      const archRx = isUpper ? 50.0 : 41.5;
      const archRy = isUpper ? 51.0 : 34.0;
      const archOffset = isUpper ? -1.5 : 1.0;
      const aNorm = Math.hypot(u / archRx, (v - archOffset) / archRy);
      const wingNorm = Math.hypot(u / diskOuterX, v / diskOuterY);

      if (wingNorm <= 1.0 && v < 3.5 && frontInner >= 0.90) {
        const radial = clamp((wingNorm - 0.35) / 0.65, 0, 1);
        const angle = Math.atan2(v / diskOuterY, u / diskOuterX);
        const doppler = clamp((-u / diskOuterX) * 0.30 + 0.06, -0.22, 0.30);
        let baseHeat = Math.pow(1 - radial, 0.76) * 0.88 + 0.12;
        if (wingNorm > 0.82) baseHeat -= ((wingNorm - 0.82) / 0.18) * 0.36;
        layer[i] = 2;
        lutAngle[i] = angle;
        lutRad[i] = wingNorm;
        lutBase[i] = baseHeat;
        lutDoppler[i] = doppler;
        active.push(i);
        continue;
      }

      if (r >= bhR && aNorm <= 1.0) {
        const tArch = clamp((r - bhR) / ((isUpper ? 25.5 : 12.5) * (1 - Math.abs(u) / (archRx * 1.45) * 0.32)), 0, 1.4);
        if (tArch < 1.0) {
          const angle = Math.atan2((v - archOffset) / archRy, u / archRx);
          const doppler = clamp((-u / archRx) * 0.28 + (isUpper ? 0.10 : -0.02), -0.22, 0.30);
          let baseHeat = Math.pow(1 - tArch, isUpper ? 0.90 : 1.12) * (isUpper ? 0.94 : 0.80);
          if (r < bhR + 3.4) baseHeat = Math.max(baseHeat, 0.94 - (r - bhR) * 0.08);
          layer[i] = 2;
          lutAngle[i] = angle;
          lutRad[i] = 0.38 + tArch * 0.62;
          lutBase[i] = baseHeat;
          lutDoppler[i] = doppler;
          active.push(i);
        }
      }
    }
  }

  const activeIdx = new Int32Array(active);
  const work = new Uint32Array(N);

  // Precompute photon ring points around shadow edge
  const ringPts = [];
  for (let k = 0; k < 180; k++) {
    const a = (k / 180) * Math.PI * 2;
    const rx = Math.round(cx + Math.cos(a) * (bhR + 0.8));
    const ry = Math.round(cy + Math.sin(a) * (bhR + 0.8));
    const idx = ry * size + rx;
    if (layer[idx] !== 3 && rx >= 2 && rx < size - 2 && ry >= 2 && ry < size - 2) {
      ringPts.push(idx, a);
    }
  }

  return function(frame = 0) {
    work.fill(0);
    const t = frame % 40;
    const phase = t * Math.PI / 20;

    for (let k = 0; k < activeIdx.length; k++) {
      const i = activeIdx[k];
      if (layer[i] === 1) {
        work[i] = P.voidK;
        continue;
      }
      const x = i % size, y = (i / size) | 0;
      const ang = lutAngle[i];
      const rad = lutRad[i];
      const spiral = Math.sin(ang * 3 - rad * 13.0 - phase * 2) * 0.5 + 0.5;
      const fine = Math.cos(ang * 6 - rad * 22.0 - phase * 2) * 0.5 + 0.5;
      // Distinct crisp orbiting bright platinum-gold hotspots chasing around front & upper arch!
      const h1 = Math.max(0, Math.cos(ang - phase));
      const h2 = Math.max(0, Math.cos(ang - phase - Math.PI));
      const hotspot = (h1 * h1 * h1 * h1 * h1 * h1) * 0.42 + (h2 * h2 * h2 * h2 * h2 * h2) * 0.30;
      const swirlMod = (spiral * 0.19 + fine * 0.10 - 0.12) * (1 - rad * 0.35);
      const heat = lutBase[i] + lutDoppler[i] + swirlMod + hotspot * (1 - rad * 0.40);
      const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.14;
      if (heat + d < 0.08) continue;
      work[i] = dRamp[clamp(Math.floor((clamp(heat, 0, 1) + d * 0.72) * (dRamp.length - 1) + 0.5), 0, dRamp.length - 1)];
    }

    for (let k = 0; k < ringPts.length; k += 2) {
      const idx = ringPts[k], a = ringPts[k + 1];
      const p = 0.85 + 0.15 * Math.cos(a - phase);
      work[idx] = p > 0.90 ? P.w : P.d9;
    }

    data.set(work);
    for (let y = 26; y < 130; y++) {
      const rowOff = y * size;
      for (let x = 3; x < size - 3; x++) {
        const i = rowOff + x;
        if (work[i]) continue;
        if (work[i - 1] || work[i + 1] || work[i - size] || work[i + size]) {
          data[i] = P.outK;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return blackhole_hi;
},
function(){
const fissure_hi = (() => {
  // 地割れ　12fps・46コマ
  const size = 164;
  const canvas = document.createElement("canvas");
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
  function pulse(t, s, p, r, e) {
    return clamp(Math.min((t - s) / (p - s), (e - t) / (e - r)), 0, 1);
  }
  function hash1(n) {
    let h = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b);
    h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const P = {
    abyss: hex("#0e0715"),
    k: hex("#170e20"),
    d0: hex("#291325"), d1: hex("#3b1a2c"), d2: hex("#58262e"),
    d3: hex("#763532"), d4: hex("#94412f"), d5: hex("#ae4d2d"),
    d6: hex("#cb6939"), d7: hex("#e68846"), d8: hex("#ea9956"),
    d9: hex("#f5ba6d"), hi: hex("#ffd588"), hiW: hex("#ffeec0")
  };
  const soilRamp = [P.d0, P.d1, P.d2, P.d3, P.d4, P.d5, P.d6, P.d7, P.d8, P.d9, P.hi];

  // Main jagged diagonal ground rupture (kept inside x:18..146 for ~82% occ!)
  const mainSpine = [
    [18, 122], [30, 118], [41, 108], [52, 106], [62, 92], [75, 89],
    [84, 78], [98, 73], [107, 60], [120, 56], [131, 42], [146, 36]
  ];

  // Asymmetric sharp jagged crack splinters branching organically (NOT centipede legs!)
  const branches = [
    { pts: [[41, 108], [32, 96], [24, 92]], w: 4.5, shiftY: -1 },
    { pts: [[62, 92], [58, 71], [50, 55], [47, 42]], w: 5.2, shiftY: -1 },
    { pts: [[76, 88], [72, 108], [62, 127], [56, 138]], w: 5.2, shiftY: 1 },
    { pts: [[98, 73], [114, 83], [128, 86], [140, 94]], w: 4.6, shiftY: 1 },
    { pts: [[109, 59], [104, 42], [109, 28]], w: 3.8, shiftY: -1 },
    { pts: [[42, 109], [46, 125], [39, 134]], w: 3.5, shiftY: 1 }
  ];

  function polyBounds(pts, pad) {
    let minX = 999, maxX = -999, minY = 999, maxY = -999;
    for (let i = 0; i < pts.length; i++) {
      const [px, py] = pts[i];
      if (px < minX) minX = px; if (px > maxX) maxX = px;
      if (py < minY) minY = py; if (py > maxY) maxY = py;
    }
    return { minX: minX - pad, maxX: maxX + pad, minY: minY - pad, maxY: maxY + pad };
  }
  const branchBounds = branches.map(b => polyBounds(b.pts, 12));

  function polyQuerySq(px, py, pts) {
    let bestD2 = 1e9, bestS = 0, bestSide = 1;
    const segCount = pts.length - 1;
    for (let k = 0; k < segCount; k++) {
      const a = pts[k], b = pts[k + 1];
      const abx = b[0] - a[0], aby = b[1] - a[1];
      const len2 = abx * abx + aby * aby || 1;
      let t = ((px - a[0]) * abx + (py - a[1]) * aby) / len2;
      if (t < 0) t = 0; else if (t > 1) t = 1;
      const dx = px - (a[0] + abx * t), dy = py - (a[1] + aby * t);
      const d2 = dx * dx + dy * dy;
      if (d2 < bestD2) {
        bestD2 = d2;
        bestS = (k + t) / segCount;
        bestSide = (px - a[0]) * aby - (py - a[1]) * abx >= 0 ? 1 : -1;
      }
    }
    return { d: Math.sqrt(bestD2), s: bestS, side: bestSide };
  }

  // Precompute all static distances & craggy jagged noise into a compact active-pixel LUT!
  const tmpIdx = [];
  const tmpMainD = [];
  const tmpMainCF = [];
  const tmpMainSide = [];
  const tmpBrD = [];
  const tmpBrTaper = [];
  const tmpBrW = [];
  const tmpBrSide = [];
  const tmpNoise = [];
  const tmpDith = [];
  const tmpTex = [];
  const tmpStrata = [];

  for (let y = 18; y <= 146; y++) {
    const strataY = Math.sin(y * 0.55) * 0.10;
    const bRow = bayer[y & 3];
    for (let x = 12; x <= 152; x++) {
      let bBestD = 999, bBestTaper = 0, bBestW = 0, bBestSide = 1;
      for (let bi = 0; bi < branches.length; bi++) {
        const bb = branchBounds[bi];
        if (x < bb.minX || x > bb.maxX || y < bb.minY || y > bb.maxY) continue;
        const br = branches[bi];
        const q = polyQuerySq(x, y, br.pts);
        const taper = 1 - q.s * 0.88;
        const reach = 5.0 + br.w * taper + 2.5;
        if (q.d < reach && q.d < bBestD) {
          bBestD = q.d; bBestTaper = taper; bBestW = br.w; bBestSide = q.side;
        }
      }
      const qm = polyQuerySq(x, y, mainSpine);
      const cf = Math.sin(qm.s * Math.PI);
      const maxMainR = 14.5 + 15.0 * cf + 3.2;
      if (qm.d > maxMainR && bBestD >= 900) continue;

      const crag =
        Math.sin(x * 0.37 - y * 0.29) * 0.8 +
        Math.cos(x * 0.71 + y * 0.59) * 0.45 +
        (hash1(x * 41 + y * 139) - 0.5) * 0.9;
      tmpIdx.push(y * size + x);
      tmpMainD.push(qm.d);
      tmpMainCF.push(cf);
      tmpMainSide.push(qm.side);
      tmpBrD.push(bBestD);
      tmpBrTaper.push(bBestTaper);
      tmpBrW.push(bBestW);
      tmpBrSide.push(bBestSide);
      tmpNoise.push(crag);
      tmpDith.push((bRow[x & 3] / 16 - 0.5) * 0.09);
      tmpTex.push(Math.sin(x * 0.45 - y * 0.38) * 0.08 + crag * 0.07);
      tmpStrata.push(strataY);
    }
  }

  const pCount = tmpIdx.length;
  const pIdx = new Int32Array(tmpIdx);
  const pMD = new Float32Array(tmpMainD);
  const pMC = new Float32Array(tmpMainCF);
  const pMSide = new Int8Array(tmpMainSide);
  const pBD = new Float32Array(tmpBrD);
  const pBTaper = new Float32Array(tmpBrTaper);
  const pBW = new Float32Array(tmpBrW);
  const pBSide = new Int8Array(tmpBrSide);
  const pN = new Float32Array(tmpNoise);
  const pDith = new Float32Array(tmpDith);
  const pTex = new Float32Array(tmpTex);
  const pStrata = new Float32Array(tmpStrata);

  function drawPebble(cx, cy, s, seed) {
    const r = Math.max(1.2, 4.4 * s);
    const ri = Math.ceil(r) + 1;
    for (let dy = -ri; dy <= ri; dy++) {
      const py = Math.round(cy + dy);
      if (py < 2 || py >= size - 2) continue;
      for (let dx = -ri; dx <= ri; dx++) {
        const px = Math.round(cx + dx);
        if (px < 2 || px >= size - 2) continue;
        const ang = Math.atan2(dy, dx);
        const d = Math.hypot(dx, dy) / (r * (1 + 0.16 * Math.sin(ang * 3 + seed)));
        if (d > 1.05) continue;
        const idx = py * size + px;
        if (d > 0.85) data[idx] = P.k;
        else {
          const lit = (-dx - dy) / (r * 1.4);
          data[idx] = lit > 0.3 ? P.hi : lit > 0 ? P.d8 : lit > -0.3 ? P.d5 : P.d3;
        }
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 46;
    const crackOpen = pulse(t, 1, 15, 19, 42);
    const spreadShift = crackOpen * 9.8;

    const rLen = soilRamp.length - 1;
    for (let k = 0; k < pCount; k++) {
      const idx = pIdx[k];
      const crag = pN[k];
      const cf = pMC[k];
      const md = pMD[k];
      const mSide = pMSide[k];
      const bd = pBD[k];

      const halfGap = (2.0 + spreadShift * cf) * (0.72 + 0.42 * cf);
      const rimOuter = halfGap + 3.4 + 6.4 * cf + crag * 2.2;

      let bHit = false, bGap = 0, bRim = 0;
      if (bd < 900) {
        const taper = pBTaper[k];
        bGap = (0.7 + spreadShift * 0.22) * taper;
        bRim = bGap + pBW[k] * taper + crag * 1.3;
        if (bd < bRim) bHit = true;
      }

      const inMainVoid = md < halfGap + crag * 1.05;
      const inBranchVoid = bHit && bd < bGap + crag * 0.65;

      if (inMainVoid || inBranchVoid) {
        const dRatio = inMainVoid ? md / Math.max(1, halfGap) : bd / Math.max(1, bGap);
        const onSunWall = inMainVoid ? (mSide > 0 && dRatio > 0.50) : (pBSide[k] > 0 && dRatio > 0.54);
        if (onSunWall) {
          const depthT = (dRatio - 0.50) * 2.0;
          const v = depthT * 0.62 + pStrata[k] + pDith[k];
          const si = Math.floor(v * rLen + 0.5);
          data[idx] = soilRamp[si < 0 ? 0 : si > rLen ? rLen : si];
        } else if (dRatio > 0.82) {
          data[idx] = P.d1;
        } else {
          data[idx] = P.abyss;
        }
        continue;
      }

      const inMainRim = md < rimOuter;
      if (inMainRim || bHit) {
        const pickMain = inMainRim && (!bHit || (md - halfGap) < (bd - bGap));
        const rimT = pickMain
          ? clamp((md - halfGap) / Math.max(1, rimOuter - halfGap), 0, 1)
          : clamp((bd - bGap) / Math.max(1, bRim - bGap), 0, 1);
        const side = pickMain ? mSide : pBSide[k];
        if (rimT > 0.86) {
          data[idx] = P.k;
        } else {
          const topLight = side < 0 ? 0.26 : -0.10;
          const bevel = rimT < 0.22 ? (side < 0 ? 0.26 : -0.16) : 0;
          const val = 0.54 - rimT * 0.30 + topLight + bevel + pTex[k] + pDith[k];
          if (rimT < 0.17 && side < 0 && val > 0.72) data[idx] = P.hiW;
          else {
            const si = Math.floor(val * rLen + 0.5);
            data[idx] = soilRamp[si < 0 ? 0 : si > rLen ? rLen : si];
          }
        }
      }
    }

    // Small broken soil pebbles dropping into the gaping dark crack
    const pebbles = [
      { x0: 66, y0: 84, at: 3,  vx: 5,  vy: 20, seed: 0.4 },
      { x0: 94, y0: 64, at: 8,  vx: -4, vy: 24, seed: 1.9 },
      { x0: 81, y0: 76, at: 14, vx: 3,  vy: 22, seed: 3.1 },
      { x0: 56, y0: 94, at: 20, vx: 6,  vy: 18, seed: 4.7 },
      { x0: 102, y0: 62, at: 11, vx: -6, vy: 20, seed: 2.6 }
    ];
    for (const pb of pebbles) {
      const step = (t - pb.at) / 11;
      if (step >= 0 && step < 0.92) {
        drawPebble(pb.x0 + pb.vx * step, pb.y0 + pb.vy * step * step, 1 - step * 0.72, pb.seed);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return fissure_hi;
}
]);
