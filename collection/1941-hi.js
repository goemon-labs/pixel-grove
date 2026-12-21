window.pixelBatch("1941-hi",[
function(){
const scrubbrush_hi = (() => {
  // たわし　12fps・36コマ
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
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function pick(ramp, v, d) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (d - 0.5) * 0.4), 0, ramp.length - 1)];
  }

  const outD = hex("#22101d"), outM = hex("#451e22");
  const coirR = [hex("#38151a"), hex("#541f25"), hex("#783220"), hex("#9c4724"), hex("#be612b"), hex("#dc8238"), hex("#f2a852"), hex("#ffd07d")];
  const wireR = [hex("#29263d"), hex("#4f5678"), hex("#8aa0c8"), hex("#d8eafc")];

  // Oval Japanese kamenoko-tawashi scrub brush angled slightly upper-right
  const bw = 138, bh = 114;
  const bBuf = new Uint32Array(bw * bh);
  const bOcc = new Uint8Array(bw * bh);
  const bcx = 66, bcy = 60;

  // Small metal wire hanging loop protruding upper-right
  for (let k = 0; k <= 60; k++) {
    const a = -0.9 + (k / 60) * Math.PI * 1.45;
    const lx = 112 + Math.cos(a) * 14;
    const ly = 26 + Math.sin(a) * 11;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dy) <= 2.3) {
          const tx = Math.round(lx + dx), ty = Math.round(ly + dy);
          bOcc[ty * bw + tx] = 1;
          bBuf[ty * bw + tx] = pick(wireR, clamp(0.76 - dy * 0.14, 0, 1), bayer[ty & 3][tx & 3] / 16);
        }
      }
    }
  }

  // Dense radiating stiff coconut coir bristles forming plump turtle-shell oval pad
  const numBristles = 420;
  for (let s = 0; s < numBristles; s++) {
    const a = (s / numBristles) * Math.PI * 2;
    const jtr = (hash2(s, 31) - 0.5) * 0.08;
    const ang = a + jtr;
    // Slight diagonal ellipse orientation
    const rMax = 46 + (hash2(s, 73) - 0.5) * 8;
    for (let r = 4; r <= rMax; r += 0.6) {
      const lx0 = Math.cos(ang) * r * 1.18;
      const ly0 = Math.sin(ang) * r * 0.72;
      // Rotate oval -22 degrees
      const rx = lx0 * 0.927 + ly0 * 0.375;
      const ry = -lx0 * 0.375 + ly0 * 0.927;
      const tx = Math.round(bcx + rx);
      const ty = Math.round(bcy + ry);
      if (tx < 2 || tx >= bw - 2 || ty < 2 || ty >= bh - 2) continue;
      const idx = ty * bw + tx;
      bOcc[idx] = 1;
      // Central pinched wire binding cleft running diagonally down-right across the brush belly
      const cleft = Math.abs(rx * 0.375 + ry * 0.927);
      const tR = r / rMax;
      let v = 0.28 + 0.44 * (1 - tR * 0.55) - (ry / 40) * 0.20 + (hash2(s, Math.floor(r)) - 0.5) * 0.18;
      if (cleft < 4.5) v -= 0.34 * (1 - cleft / 4.5);
      else if (cleft < 9.0) v += 0.12;
      if (tR > 0.86) v += ry < 0 ? 0.16 : -0.18;
      bBuf[idx] = pick(coirR, clamp(v, 0, 1), bayer[ty & 3][tx & 3] / 16);
    }
  }
  // Extra center pinched dome thickness & darker fiber core inside seam
  for (let j = 10; j < bh - 10; j++) {
    for (let i = 10; i < bw - 10; i++) {
      const dx = i - bcx, dy = j - bcy;
      const rx = dx * 0.927 - dy * 0.375;
      const ry = dx * 0.375 + dy * 0.927;
      const d = Math.hypot(rx / 50, ry / 31);
      if (d < 0.88 && Math.abs(ry) < 3.6) {
        bOcc[j * bw + i] = 1;
        bBuf[j * bw + i] = Math.abs(ry) < 1.6 ? wireR[0] : coirR[1];
      }
    }
  }

  const brushSprite = new Uint32Array(bw * bh);
  for (let j = 1; j < bh - 1; j++) {
    for (let i = 1; i < bw - 1; i++) {
      const idx = j * bw + i;
      if (bOcc[idx]) { brushSprite[idx] = bBuf[idx]; continue; }
      if (bOcc[idx - 1] || bOcc[idx + 1] || bOcc[idx - bw] || bOcc[idx + bw]) {
        brushSprite[idx] = j > 66 ? outD : outM;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 36;
    const rub = Math.sin(t * Math.PI / 9) * pulse(t, 0, 4, 26, 36);
    const ox = 13, oy = 25;

    for (let j = 0; j < bh; j++) {
      // Top bristle dome scrubs opposite to lower base edge drag
      const shear = Math.round(((62 - j) / 14) * rub * 1.4);
      const ty = oy + j;
      for (let i = 0; i < bw; i++) {
        const col = brushSprite[j * bw + i];
        if (col && ox + i + shear >= 0 && ox + i + shear < size) {
          data[ty * size + ox + i + shear] = col;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return scrubbrush_hi;
},
function(){
const rubberglove_hi = (() => {
  // ゴム手袋　12fps・48コマ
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

  const outD = hex("#261321"), outM = hex("#572919");
  const yelR = [hex("#662a16"), hex("#964116"), hex("#c76216"), hex("#ee8918"), hex("#ffbc24"), hex("#ffdc52"), hex("#fff299"), hex("#fffefa")];

  // Build individual smooth glossy yellow rubber finger capsule
  function buildFinger(len, r) {
    const fw = Math.ceil(r * 2 + 8), fh = len + 10;
    const buf = new Uint32Array(fw * fh);
    const occ = new Uint8Array(fw * fh);
    const fcx = Math.floor(fw / 2);
    for (let j = 2; j < fh - 2; j++) {
      for (let i = 2; i < fw - 2; i++) {
        const dx = i - fcx;
        const dy = j < r + 4 ? j - (r + 4) : 0;
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const idx = j * fw + i;
        occ[idx] = 1;
        const nx = dx / r;
        const cyl = Math.sqrt(Math.max(0, 1 - nx * nx));
        const spec = Math.exp(-Math.pow(nx + 0.36, 2) * 10) * 0.30;
        let v = 0.24 + 0.48 * cyl + spec - (j / fh) * 0.14;
        if (j < r + 5) v += 0.16 * (1 - d / r);
        buf[idx] = pick(yelR, clamp(v, 0, 1), bayer[j & 3][i & 3] / 16);
      }
    }
    const spr = new Uint32Array(fw * fh);
    for (let j = 1; j < fh - 1; j++) {
      for (let i = 1; i < fw - 1; i++) {
        const idx = j * fw + i;
        if (occ[idx]) { spr[idx] = buf[idx]; continue; }
        if (occ[idx - 1] || occ[idx + 1] || occ[idx - fw] || occ[idx + fw]) {
          spr[idx] = j > fh * 0.65 ? outD : outM;
        }
      }
    }
    return { fw, fh, spr };
  }

  const digits = [
    { f: buildFinger(36, 7.6), x: 36, baseY: 72 }, // pinky
    { f: buildFinger(52, 8.2), x: 54, baseY: 70 }, // ring
    { f: buildFinger(58, 8.6), x: 73, baseY: 68 }, // middle
    { f: buildFinger(50, 8.2), x: 92, baseY: 70 }  // index
  ];

  // Separate angled thumb extending right
  const th = buildFinger(44, 9.2);

  // Sculpted glove palm + wide flared rolled cuff sleeve
  const pw = 108, ph = 92;
  const pBuf = new Uint32Array(pw * ph);
  const pOcc = new Uint8Array(pw * ph);
  for (let j = 2; j < ph - 2; j++) {
    for (let i = 2; i < pw - 2; i++) {
      const idx = j * pw + i;
      const dither = bayer[j & 3][i & 3] / 16;
      // Palm body widening gently down toward wrist then flaring into rolled cuff edge
      let hw, cxP = 48;
      if (j < 42) {
        hw = 36 - Math.sin((j / 42) * Math.PI * 0.5) * 4;
      } else if (j < 74) {
        hw = 32 + ((j - 42) / 32) * 10;
      } else {
        // Thick rolled rubber drip-catcher cuff edge band
        hw = 43 - Math.abs(j - 80) * 0.4;
      }
      if (Math.abs(i - cxP) > hw) continue;
      if (j < 8 && Math.hypot((i - cxP) / 35, (j - 8) / 8) > 1.0) continue;
      pOcc[idx] = 1;
      const nx = (i - cxP) / hw;
      const cyl = Math.sqrt(Math.max(0, 1 - nx * nx * 0.78));
      const spec = Math.exp(-Math.pow(nx + 0.42, 2) * 8) * 0.28;
      let v = 0.28 + 0.44 * cyl + spec;
      // Rolled cuff lip ridge shading
      if (j >= 72) {
        const ct = (j - 72) / 17;
        v = 0.22 + 0.62 * Math.sin(ct * Math.PI) - nx * 0.16;
      } else if (j > 66 && j < 72) {
        v -= 0.20;
      }
      // Subtle molded rubber palm grip texture ridges
      if (j >= 20 && j <= 40 && Math.abs(nx) < 0.65 && (j % 5 === 0)) v -= 0.08;
      pBuf[idx] = pick(yelR, clamp(v, 0, 1), dither);
    }
  }
  const palmSprite = new Uint32Array(pw * ph);
  for (let j = 1; j < ph - 1; j++) {
    for (let i = 1; i < pw - 1; i++) {
      const idx = j * pw + i;
      if (pOcc[idx]) { palmSprite[idx] = pBuf[idx]; continue; }
      if (pOcc[idx - 1] || pOcc[idx + 1] || pOcc[idx - pw] || pOcc[idx + pw]) {
        palmSprite[idx] = j > 60 ? outD : outM;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;

    // 1. Palm & rolled flared cuff
    const ox = 25, oy = 60;
    for (let j = 0; j < ph; j++) {
      const ty = oy + j;
      for (let i = 0; i < pw; i++) {
        const col = palmSprite[j * pw + i];
        if (col) data[ty * size + ox + i] = col;
      }
    }

    // 2. Four fingers curling sequentially from pinky to index
    digits.forEach((d, idx) => {
      const curl = pulse(t, 2 + idx * 3, 10 + idx * 3, 20 + idx * 3, 30 + idx * 3);
      const sy = 1.0 - 0.30 * curl;
      const dh = Math.max(12, Math.round(d.f.fh * sy));
      const fy0 = d.baseY - dh + 6;
      const fx0 = d.x;
      for (let j = 0; j < dh; j++) {
        const sj = Math.min(d.f.fh - 1, Math.floor(j * d.f.fh / dh));
        const ty = fy0 + j;
        for (let i = 0; i < d.f.fw; i++) {
          const col = d.f.spr[sj * d.f.fw + i];
          if (col) data[ty * size + fx0 + i] = col;
        }
      }
    });

    // 3. Thumb pivoting gently inward toward palm
    const tCurl = pulse(t, 10, 21, 25, 41);
    const ang = 0.72 - 0.28 * tCurl;
    const c = Math.cos(ang), s = Math.sin(ang);
    const px = 104, py = 96;
    for (let ty = 46; ty < 120; ty++) {
      const dy = ty - py;
      for (let tx = 86; tx < 152; tx++) {
        const dx = tx - px;
        const si = Math.round(c * dx + s * dy + th.fw / 2);
        const sj = Math.round(-s * dx + c * dy + th.fh - 6);
        if (si >= 0 && si < th.fw && sj >= 0 && sj < th.fh) {
          const col = th.spr[sj * th.fw + si];
          if (col) data[ty * size + tx] = col;
        }
      }
    }

    // Re-blend yellow seam over finger roots & cuff shadow so glove reads as one seamless piece
    for (let y = 62; y <= 82; y++) {
      for (let x = 35; x <= 108; x++) {
        const px = x - ox, py = y - oy;
        if (px >= 0 && px < pw && py >= 0 && py < ph && pOcc[py * pw + px]) {
          const nx = (x - 73) / 36;
          data[y * size + x] = pick(yelR, clamp(0.62 - nx * 0.16, 0, 1), bayer[y & 3][x & 3] / 16);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return rubberglove_hi;
},
function(){
const featherduster_hi = (() => {
  // はたき　12fps・40コマ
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
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function pick(ramp, v, d) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (d - 0.5) * 0.4), 0, ramp.length - 1)];
  }

  const outD = hex("#221226"), outM = hex("#45214a");
  const woodR = [hex("#54211b"), hex("#803820"), hex("#b55c28"), hex("#e68c3e"), hex("#ffca78")];
  const plumR = [hex("#2f1c4d"), hex("#472a73"), hex("#633fa6"), hex("#825dd6"), hex("#a685f5"), hex("#cbb8ff"), hex("#f0e8ff")];
  const blueR = [hex("#1f2c66"), hex("#2e489c"), hex("#446cd4"), hex("#6b99f5"), hex("#a8ccff")];
  const steelR = [hex("#2f2d47"), hex("#5c678f"), hex("#9ab0d6"), hex("#e2effc")];

  // Pre-build slender diagonal wooden handle + steel binding collar (100x100)
  const hw = 90, hh = 90;
  const hBuf = new Uint32Array(hw * hh);
  const hOcc = new Uint8Array(hw * hh);
  for (let k = 0; k <= 160; k++) {
    const s = k / 160;
    const px = 12 + s * 62;
    const py = 78 - s * 62;
    const half = 6.2 - s * 1.4;
    const ri = Math.ceil(half + 1);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (Math.hypot(dx, dy) > half) continue;
        const tx = Math.round(px + dx), ty = Math.round(py + dy);
        hOcc[ty * hw + tx] = 1;
        const n = (-dx * 0.707 - dy * 0.707) / half;
        if (s > 0.85) {
          hBuf[ty * hw + tx] = pick(steelR, clamp(0.54 + n * 0.36, 0, 1), bayer[ty & 3][tx & 3] / 16);
        } else {
          hBuf[ty * hw + tx] = pick(woodR, clamp(0.56 + n * 0.34, 0, 1), bayer[ty & 3][tx & 3] / 16);
        }
      }
    }
  }
  const shaftSprite = new Uint32Array(hw * hh);
  for (let j = 1; j < hh - 1; j++) {
    for (let i = 1; i < hw - 1; i++) {
      const idx = j * hw + i;
      if (hOcc[idx]) { shaftSprite[idx] = hBuf[idx]; continue; }
      if (hOcc[idx - 1] || hOcc[idx + 1] || hOcc[idx - hw] || hOcc[idx + hw]) shaftSprite[idx] = outD;
    }
  }

  // Pre-build lush layered periwinkle/indigo feather bouquet tuft (106x106)
  const tw = 106, th = 106;
  const tBuf = new Uint32Array(tw * th);
  const tOcc = new Uint8Array(tw * th);
  const rootX = 24, rootY = 82;

  const feathers = [
    [-1.25, 68, blueR], [-1.05, 76, plumR], [-0.88, 82, blueR],
    [-0.72, 86, plumR], [-0.55, 80, blueR], [-0.36, 76, plumR],
    [-0.18, 66, blueR], [-1.15, 58, plumR], [-0.80, 62, blueR],
    [-0.50, 56, plumR], [-0.95, 50, blueR], [-0.62, 50, plumR]
  ];
  for (let fi = 0; fi < feathers.length; fi++) {
    const [ang, len, ramp] = feathers[fi];
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let r = 0; r <= len; r += 0.6) {
      const s = r / len;
      const hwF = Math.sin(Math.pow(s, 0.72) * Math.PI) * 14.5 + 2.2;
      const px = rootX + ca * r;
      const py = rootY + sa * r;
      const nx = -sa, ny = ca;
      for (let w = -hwF; w <= hwF; w += 0.6) {
        // Soft jagged feather barb edge
        const barb = Math.sin(r * 0.65 + Math.abs(w) * 0.25) * 0.8 + (hash2(fi * 17, Math.floor(r)) - 0.5) * 1.4;
        if (Math.abs(w) > hwF - 1.5 + barb) continue;
        const tx = Math.round(px + nx * w), ty = Math.round(py + ny * w);
        if (tx < 2 || tx >= tw - 2 || ty < 2 || ty >= th - 2) continue;
        const idx = ty * tw + tx;
        tOcc[idx] = 1;
        const u = w / Math.max(1, hwF);
        // Central quill rib highlight + feathered sheen gradient
        let v = 0.24 + 0.44 * s + 0.22 * (1 - Math.abs(u)) - (u > 0 ? 0.14 : 0);
        if (Math.abs(w) < 1.1) v += 0.22;
        if (s > 0.78) v += 0.14;
        tBuf[idx] = pick(ramp, clamp(v, 0, 1), bayer[ty & 3][tx & 3] / 16);
      }
    }
  }
  const tuftSprite = new Uint32Array(tw * th);
  for (let j = 1; j < th - 1; j++) {
    for (let i = 1; i < tw - 1; i++) {
      const idx = j * tw + i;
      if (tOcc[idx]) { tuftSprite[idx] = tBuf[idx]; continue; }
      if (tOcc[idx - 1] || tOcc[idx + 1] || tOcc[idx - tw] || tOcc[idx + tw]) {
        tuftSprite[idx] = j > 60 ? outD : outM;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 40;
    const sweep = Math.sin(t * Math.PI / 20);
    const trail = Math.sin((t - 4) * Math.PI / 20);

    // 1. Rotating slender wooden handle from lower-left pivot
    const pivX = 14, pivY = 76;
    const dstX = 28, dstY = 136;
    const ang = sweep * 0.085;
    const c = Math.cos(ang), s = Math.sin(ang);
    for (let ty = 46; ty < 154; ty++) {
      const dy = ty - dstY;
      for (let tx = 8; tx < 116; tx++) {
        const dx = tx - dstX;
        const si = Math.round(c * dx + s * dy + pivX);
        const sj = Math.round(-s * dx + c * dy + pivY);
        if (si >= 0 && si < hw && sj >= 0 && sj < hh) {
          const col = shaftSprite[sj * hw + si];
          if (col) data[ty * size + tx] = col;
        }
      }
    }

    // 2. Soft violet/blue feather plumes bending with delayed follow-through
    const shiftX = Math.round(4.0 * sweep);
    const tx0 = 49 + shiftX;
    const ty0 = 14 + shiftX;
    for (let j = 0; j < th; j++) {
      const flex = Math.round(((84 - j) / 14) * trail * 1.35);
      const ty = ty0 + j;
      if (ty < 0 || ty >= size) continue;
      for (let i = 0; i < tw; i++) {
        const col = tuftSprite[j * tw + i];
        if (col && tx0 + i + flex >= 0 && tx0 + i + flex < size) {
          data[ty * size + tx0 + i + flex] = col;
        }
      }
    }

    // Crisp metallic binding ferrule collar overlay joining handle & tuft
    const cxC = 73 + shiftX, cyC = 92 + shiftX;
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const d = Math.hypot(dx + dy, (dx - dy) * 0.55);
        if (Math.abs(dx - dy) <= 10 && Math.abs(dx + dy) <= 14 && Math.hypot(dx, dy) <= 9.5) {
          const tx = cxC + dx, ty = cyC + dy;
          data[ty * size + tx] = Math.abs(dx + dy) >= 12 ? outD : pick(steelR, clamp(0.75 - (dx + dy) * 0.04, 0, 1), bayer[ty & 3][tx & 3] / 16);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return featherduster_hi;
},
function(){
const laundrynet_hi = (() => {
  // 洗濯ネット　12fps・50コマ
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

  const outD = hex("#1b1a33"), outM = hex("#36456b");
  const netR = [hex("#5b6b94"), hex("#8aa0c9"), hex("#b8d2ee"), hex("#e0f1ff"), hex("#fffefa")];
  const pinkR = [hex("#6b1236"), hex("#a31b50"), hex("#db3b75"), hex("#ff7aa6"), hex("#ffc4d6")];
  const metalR = [hex("#24223a"), hex("#474d70"), hex("#7c91ba"), hex("#c7dcf5"), hex("#fffefa")];

  // Pre-build pillowy rounded rectangular sky-blue & white mesh laundry bag body (132x96)
  const w = 132, h = 96;
  const nBuf = new Uint32Array(w * h);
  const nOcc = new Uint8Array(w * h);

  for (let j = 4; j < h - 4; j++) {
    for (let i = 4; i < w - 4; i++) {
      const ux = (i - 66) / 60;
      const uy = (j - 48) / 42;
      const d = Math.pow(Math.abs(ux), 4.0) + Math.pow(Math.abs(uy), 4.0);
      if (d > 1.0) continue;
      const idx = j * w + i;
      nOcc[idx] = 1;
      const dither = bayer[j & 3][i & 3] / 16;

      const pillow = Math.sqrt(Math.max(0, 1 - Math.min(1, d) * 0.72));
      // Stitched cloth edge binding around perimeter
      if (d > 0.78) {
        let bv = 0.62 + 0.24 * pillow - uy * 0.20 - ux * 0.12;
        if (Math.abs(d - 0.80) < 0.04) bv -= 0.20;
        nBuf[idx] = pick(netR, clamp(bv, 0, 1), dither);
        continue;
      }

      // Crisp breathable honeycomb / diamond mesh net pattern!
      const gx = (i + j) % 8;
      const gy = (i - j + 160) % 8;
      const strand = gx < 2 || gy < 2;
      let v = (strand ? 0.82 : 0.34) + 0.20 * pillow - uy * 0.16 - ux * 0.10;
      // Subtle lower seam fold shadow
      if (uy > 0.62) v -= 0.12;
      nBuf[idx] = pick(netR, clamp(v, 0, 1), dither);
    }
  }
  const netSprite = new Uint32Array(w * h);
  for (let j = 1; j < h - 1; j++) {
    for (let i = 1; i < w - 1; i++) {
      const idx = j * w + i;
      if (nOcc[idx]) { netSprite[idx] = nBuf[idx]; continue; }
      if (nOcc[idx - 1] || nOcc[idx + 1] || nOcc[idx - w] || nOcc[idx + w]) {
        netSprite[idx] = j > 56 ? outD : outM;
      }
    }
  }

  // Pink top fabric zipper trim tape (122x20)
  const zw = 122, zh = 20;
  const zBuf = new Uint32Array(zw * zh);
  for (let j = 0; j < zh; j++) {
    for (let i = 0; i < zw; i++) {
      if (i < 2 || i >= zw - 2 || j < 2 || j >= zh - 2) { zBuf[j * zw + i] = outD; continue; }
      if (j === 9 || j === 10) {
        // Interlocking metallic zipper teeth track
        zBuf[j * zw + i] = ((i >> 1) & 1) ? pinkR[4] : pinkR[0];
        continue;
      }
      const v = j < 9 ? 0.72 - (j / 9) * 0.18 : 0.42 - ((j - 10) / 10) * 0.22;
      zBuf[j * zw + i] = pick(pinkR, clamp(v, 0, 1), bayer[j & 3][i & 3] / 16);
    }
  }

  // Metallic zipper slider pull tab (18x26)
  function drawSlider(sx, sy) {
    for (let j = -10; j <= 16; j++) {
      for (let i = -8; i <= 8; i++) {
        const tx = sx + i, ty = sy + j;
        if (j <= 2 && Math.abs(i) <= 7 && j >= -8) {
          const edge = Math.abs(i) === 7 || j === -8 || j === 2;
          data[ty * size + tx] = edge ? outD : pick(metalR, clamp(0.84 - (j + 8) * 0.05 - i * 0.03, 0, 1), bayer[ty & 3][tx & 3] / 16);
        } else if (j > 2 && Math.abs(i) <= 5 && j <= 14) {
          const edge = Math.abs(i) === 5 || j === 14;
          const hole = j >= 6 && j <= 10 && Math.abs(i) <= 2;
          if (hole) continue;
          data[ty * size + tx] = edge ? outD : pick(metalR, clamp(0.76 - (j - 2) * 0.04, 0, 1), bayer[ty & 3][tx & 3] / 16);
        }
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 50;
    const open = pulse(t, 4, 18, 22, 42);

    // 1. Gently flexing mesh wash bag body
    const ox = 16, oy = 38;
    for (let j = 0; j < h; j++) {
      const flex = Math.round(Math.sin(j * 0.10) * 3.0 * open);
      const ty = oy + j;
      for (let i = 0; i < w; i++) {
        const col = netSprite[j * w + i];
        if (col && ox + i + flex >= 0 && ox + i + flex < size) data[ty * size + ox + i + flex] = col;
      }
    }

    // 2. Pink top zipper trim bar
    const zx0 = 21, zy0 = 33;
    for (let j = 0; j < zh; j++) {
      for (let i = 0; i < zw; i++) {
        data[(zy0 + j) * size + zx0 + i] = zBuf[j * zw + i];
      }
    }

    // 3. Dark gap peeking open right of slider as zipper opens leftward
    const sliderX = Math.round(126 - 72 * open);
    const endX = 132;
    if (sliderX < endX - 2 && open > 0.04) {
      for (let x = sliderX; x <= endX; x++) {
        const u = (x - sliderX) / Math.max(1, endX - sliderX);
        const halfGap = Math.round(5.0 * open * Math.sin(u * Math.PI));
        for (let dy = -halfGap; dy <= halfGap; dy++) {
          data[(zy0 + 10 + dy) * size + x] = Math.abs(dy) === halfGap ? pinkR[0] : outD;
        }
      }
    }

    // 4. Sliding chrome zipper pull tab
    drawSlider(sliderX, zy0 + 10);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return laundrynet_hi;
},
function(){
const lintroller_hi = (() => {
  // 粘着クリーナー　12fps・44コマ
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

  const outD = hex("#181529"), outM = hex("#322c4a");
  const redR = [hex("#4d0d24"), hex("#7c1535"), hex("#b51b35"), hex("#ea2e3e"), hex("#ff6e6c"), hex("#ffc2b8")];
  const steelR = [hex("#24223a"), hex("#474d70"), hex("#788db5"), hex("#b5cbe6"), hex("#e6f2ff"), hex("#fffefa")];
  const paperR = [hex("#4e5678"), hex("#7d8cb3"), hex("#b0c5e3"), hex("#dcebfa"), hex("#f3f9ff"), hex("#fffefa")];

  // Pre-build bent chrome axle wire + upper-left glossy crimson grip handle + white cylindrical paper roll
  const w = 136, h = 136;
  const hBuf = new Uint32Array(w * h), hOcc = new Uint8Array(w * h);

  // 1. Diagonal red ergonomic handle extending toward upper-left
  for (let k = 0; k <= 120; k++) {
    const s = k / 120;
    const px = 24 + s * 42;
    const py = 24 + s * 36;
    const half = 11.5 - Math.sin(s * Math.PI) * 1.4;
    const ri = Math.ceil(half + 1);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (Math.hypot(dx, dy) > half) continue;
        // Hanging eye hole near upper-left tip
        if (Math.hypot(px + dx - 28, py + dy - 27) < 4.4) continue;
        const tx = Math.round(px + dx), ty = Math.round(py + dy);
        hOcc[ty * w + tx] = 1;
        const n = (-dx * 0.65 - dy * 0.76) / half;
        let v = 0.56 + n * 0.34;
        if (s > 0.88) v -= 0.16;
        hBuf[ty * w + tx] = pick(redR, clamp(v, 0, 1), bayer[ty & 3][tx & 3] / 16);
      }
    }
  }

  // 2. Bent silver chrome wire arm curving down-left to left drum end cap
  const wirePts = [[63, 56], [58, 68], [32, 74], [24, 86], [24, 102], [38, 102]];
  for (let p = 0; p < wirePts.length - 1; p++) {
    const [x0, y0] = wirePts[p], [x1, y1] = wirePts[p + 1];
    const segs = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.6));
    for (let k = 0; k <= segs; k++) {
      const px = x0 + (x1 - x0) * k / segs;
      const py = y0 + (y1 - y0) * k / segs;
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > 3.8) continue;
          const tx = Math.round(px + dx), ty = Math.round(py + dy);
          hOcc[ty * w + tx] = 1;
          hBuf[ty * w + tx] = pick(steelR, clamp(0.76 - dy * 0.14 - dx * 0.08, 0, 1), bayer[ty & 3][tx & 3] / 16);
        }
      }
    }
  }

  const holderSprite = new Uint32Array(w * h);
  for (let j = 1; j < h - 1; j++) {
    for (let i = 1; i < w - 1; i++) {
      const idx = j * w + i;
      if (hOcc[idx]) { holderSprite[idx] = hBuf[idx]; continue; }
      if (hOcc[idx - 1] || hOcc[idx + 1] || hOcc[idx - w] || hOcc[idx + w]) holderSprite[idx] = outD;
    }
  }

  // 3. White cylindrical adhesive lint roller drum mask (base shading + scrolling perforated tear line!)
  const rx0 = 36, rx1 = 122, rCy = 100, rRad = 25;
  const rOcc = new Uint8Array(w * h);
  const rBase = new Float32Array(w * h);
  const rType = new Uint8Array(w * h); // 1=paper, 2=endcap

  for (let j = 68; j <= 132; j++) {
    for (let i = 28; i <= 130; i++) {
      const dy = (j - rCy) / rRad;
      const dLeft = Math.hypot((i - rx0) / 10, dy);
      const dRight = Math.hypot((i - rx1) / 10, dy);
      const idx = j * w + i;
      if (dRight <= 1.0 && i >= rx1) {
        rOcc[idx] = 1; rType[idx] = 2;
        const dIn = Math.hypot((i - rx1) / 6.2, dy / 0.62);
        rBase[idx] = dIn < 0.72 ? 0.16 : 0.62 - dy * 0.24;
      } else if ((i >= rx0 && i <= rx1 && Math.abs(dy) <= 1.0) || (i < rx0 && dLeft <= 1.0)) {
        rOcc[idx] = 1; rType[idx] = 1;
        const cyl = Math.sqrt(Math.max(0, 1 - dy * dy));
        const spec = Math.exp(-Math.pow(dy + 0.36, 2) * 8) * 0.26;
        rBase[idx] = 0.28 + 0.48 * cyl + spec - dy * 0.16;
      }
    }
  }
  const rOut = new Uint8Array(w * h);
  for (let j = 1; j < h - 1; j++) {
    for (let i = 1; i < w - 1; i++) {
      const idx = j * w + i;
      if (rOcc[idx]) continue;
      if (rOcc[idx - 1] || rOcc[idx + 1] || rOcc[idx - w] || rOcc[idx + w]) rOut[idx] = 1;
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 44;
    const roll = Math.sin(t * Math.PI / 22);
    const dx = Math.round(9 * roll);
    const ox = 14 + dx, oy = 14;

    // 1. Holder handle & chrome axle arm behind roller drum
    for (let j = 0; j < h; j++) {
      const ty = oy + j;
      for (let i = 0; i < w; i++) {
        const col = holderSprite[j * w + i];
        if (col && ox + i >= 0 && ox + i < size) data[ty * size + ox + i] = col;
      }
    }

    // 2. Rolling adhesive white paper drum with revolving dashed perforation seam!
    const perfPhase = Math.PI * (0.2 + 0.65 * roll);
    const perfY = rCy + Math.round(Math.sin(perfPhase) * (rRad - 3));
    const perfVis = Math.cos(perfPhase) > -0.25;

    for (let j = 66; j <= 134; j++) {
      const ty = oy + j;
      for (let i = 26; i <= 132; i++) {
        const idx = j * w + i;
        const tx = ox + i;
        if (tx < 0 || tx >= size) continue;
        if (rOut[idx]) { data[ty * size + tx] = j > 106 ? outD : outM; continue; }
        if (!rOcc[idx]) continue;
        if (rType[idx] === 2) {
          data[ty * size + tx] = pick(steelR, clamp(rBase[idx], 0, 1), bayer[ty & 3][tx & 3] / 16);
        } else {
          let v = rBase[idx];
          if (perfVis && i >= rx0 + 4 && i <= rx1 - 4 && Math.abs(j - perfY) <= 1 && ((i >> 2) & 1)) {
            v = 0.22;
          }
          // Subtle diagonal adhesive seam edge
          if (i >= rx0 && i <= rx0 + 4) v -= 0.14;
          data[ty * size + tx] = pick(paperR, clamp(v, 0, 1), bayer[ty & 3][tx & 3] / 16);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return lintroller_hi;
},
function(){
const toiletbrush_hi = (() => {
  // トイレブラシ　12fps・42コマ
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
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function pick(ramp, v, d) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (d - 0.5) * 0.4), 0, ramp.length - 1)];
  }

  const outD = hex("#18182e"), outM = hex("#2e3c6b");
  const blueR = [hex("#102454"), hex("#154aa6"), hex("#1485e8"), hex("#47c6ff"), hex("#a6f2ff"), hex("#ebfcff")];
  const brisR = [hex("#525e85"), hex("#7f94bd"), hex("#adc5e6"), hex("#d8ecfc"), hex("#f3f9ff"), hex("#fffefa")];

  // Pre-build long sky-blue diagonal plastic handle with hook hole at upper-left (106x106)
  const sw = 106, sh = 106;
  const sBuf = new Uint32Array(sw * sh), sOcc = new Uint8Array(sw * sh);
  for (let k = 0; k <= 190; k++) {
    const s = k / 190;
    const px = 22 + s * 66;
    const py = 20 + s * 64;
    const half = s < 0.16 ? 10.5 * (0.65 + 0.35 * Math.sin((s / 0.16) * Math.PI)) : (s > 0.85 ? 10.2 : 5.8);
    const ri = Math.ceil(half + 1);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (Math.hypot(dx, dy) > half) continue;
        // Oval hanging hook cutout hole near upper-left handle tip
        if (Math.hypot((px + dx - 28) / 4.2, (py + dy - 26) / 5.2) < 1.0) continue;
        const tx = Math.round(px + dx), ty = Math.round(py + dy);
        if (tx < 2 || tx >= sw - 2 || ty < 2 || ty >= sh - 2) continue;
        const idx = ty * sw + tx;
        sOcc[idx] = 1;
        const n = (-dx * 0.707 + dy * 0.707) / half;
        let v = 0.56 - n * 0.34;
        if (s > 0.84) v = 0.28 + 0.52 * Math.sqrt(Math.max(0, 1 - n * n)) - n * 0.16;
        sBuf[idx] = pick(blueR, clamp(v, 0, 1), bayer[ty & 3][tx & 3] / 16);
      }
    }
  }
  const stickSprite = new Uint32Array(sw * sh);
  for (let j = 1; j < sh - 1; j++) {
    for (let i = 1; i < sw - 1; i++) {
      const idx = j * sw + i;
      if (sOcc[idx]) { stickSprite[idx] = sBuf[idx]; continue; }
      if (sOcc[idx - 1] || sOcc[idx + 1] || sOcc[idx - sw] || sOcc[idx + sw]) {
        stickSprite[idx] = j > 60 ? outD : outM;
      }
    }
  }

  // Pre-build plump rounded cylindrical white synthetic bristle head (84x84)
  const hw = 84, hh = 84;
  const hBuf = new Uint32Array(hw * hh), hOcc = new Uint8Array(hw * hh);
  // Solid inner white bristle core + hundreds of radial radiating bristles
  for (let s = 0; s < 380; s++) {
    const a = (s / 380) * Math.PI * 2;
    const len = 31 + (hash2(s, 19) - 0.5) * 9;
    const rcx = 42 + (hash2(s, 51) - 0.5) * 14;
    const rcy = 42 + (hash2(s, 83) - 0.5) * 14;
    for (let r = 0; r <= len; r += 0.6) {
      const tx = Math.round(rcx + Math.cos(a) * r);
      const ty = Math.round(rcy + Math.sin(a) * r);
      if (tx < 2 || tx >= hw - 2 || ty < 2 || ty >= hh - 2) continue;
      const idx = ty * hw + tx;
      hOcc[idx] = 1;
      const u = (tx - 42) / 38, v = (ty - 42) / 38;
      const dome = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u + v * v) * 0.68));
      let br = 0.34 + 0.48 * dome - u * 0.14 - v * 0.18 + (r > len - 4 ? 0.16 : 0) + (hash2(s, Math.floor(r)) - 0.5) * 0.14;
      hBuf[idx] = pick(brisR, clamp(br, 0, 1), bayer[ty & 3][tx & 3] / 16);
    }
  }
  const headSprite = new Uint32Array(hw * hh);
  for (let j = 1; j < hh - 1; j++) {
    for (let i = 1; i < hw - 1; i++) {
      const idx = j * hw + i;
      if (hOcc[idx]) { headSprite[idx] = hBuf[idx]; continue; }
      if (hOcc[idx - 1] || hOcc[idx + 1] || hOcc[idx - hw] || hOcc[idx + hw]) {
        headSprite[idx] = j > 48 ? outD : outM;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 42;
    const press = pulse(t, 4, 14, 19, 34);
    const twist = Math.sin(t * Math.PI / 7) * press;

    // 1. White fluffy bristle brush head compressing/flaring slightly outward when pushed down
    const hsx = 1.0 + 0.10 * press;
    const hsy = 1.0 - 0.11 * press;
    const dwH = Math.round(hw * hsx), dhH = Math.round(hh * hsy);
    const hx0 = 104 - Math.floor(dwH / 2) + Math.round(4 * twist);
    const hy0 = 144 - dhH;
    for (let j = 0; j < dhH; j++) {
      const sj = Math.min(hh - 1, Math.floor(j * hh / dhH));
      const ty = hy0 + j;
      for (let i = 0; i < dwH; i++) {
        const si = Math.min(hw - 1, Math.floor(i * hw / dwH));
        const col = headSprite[sj * hw + si];
        if (col && hx0 + i >= 0 && hx0 + i < size) data[ty * size + hx0 + i] = col;
      }
    }

    // 2. Blue long handle pivoting slightly left/right while pressing down
    const ang = twist * 0.12;
    const c = Math.cos(ang), s = Math.sin(ang);
    const pivX = 88, pivY = 84;
    const dstX = 94 + Math.round(3.5 * press), dstY = 92 + Math.round(5.5 * press);
    for (let ty = 6; ty < 120; ty++) {
      const dy = ty - dstY;
      for (let tx = 6; tx < 124; tx++) {
        const dx = tx - dstX;
        const si = Math.round(c * dx + s * dy + pivX);
        const sj = Math.round(-s * dx + c * dy + pivY);
        if (si >= 0 && si < sw && sj >= 0 && sj < sh) {
          const col = stickSprite[sj * sw + si];
          if (col) data[ty * size + tx] = col;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return toiletbrush_hi;
},
function(){
const doorchain_hi = (() => {
  // ドアチェーン　12fps・48コマ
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

  const outD = hex("#181426"), outM = hex("#2f2a46");
  const steelR = [hex("#232138"), hex("#3a3c5c"), hex("#57628a"), hex("#7e93bd"), hex("#a9c1e5"), hex("#d6e9fc"), hex("#f2f8ff"), hex("#fffefa")];

  // Static left mounting bracket + right long slotted receiver track plate
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  function drawPlate(x0, y0, x1, y1, radius) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const cxC = x < x0 + radius ? x0 + radius - x : x > x1 - radius ? x - (x1 - radius) : 0;
        const cyC = y < y0 + radius ? y0 + radius - y : y > y1 - radius ? y - (y1 - radius) : 0;
        if (cxC && cyC && Math.hypot(cxC, cyC) > radius + 0.4) continue;
        const idx = y * size + x;
        occ[idx] = 1;
        const v = (y - y0) / (y1 - y0);
        const u = (x - x0) / (x1 - x0);
        let sh = 0.72 - v * 0.34 - u * 0.12;
        if (y <= y0 + 4) sh += 0.22;
        else if (y >= y1 - 4) sh -= 0.22;
        // Subtle brushed horizontal grain
        sh += Math.sin(y * 1.4) * 0.03;
        baseBuf[idx] = pick(steelR, clamp(sh, 0, 1), bayer[y & 3][x & 3] / 16);
      }
    }
  }
  function drawScrew(sx, sy) {
    for (let j = -4; j <= 4; j++) {
      for (let i = -4; i <= 4; i++) {
        const d = Math.hypot(i, j);
        if (d <= 3.8) {
          const x = sx + i, y = sy + j;
          if (d > 2.9) baseBuf[y * size + x] = outD;
          else if (Math.abs(j) <= 0 && Math.abs(i) <= 2) baseBuf[y * size + x] = outD;
          else baseBuf[y * size + x] = pick(steelR, clamp(0.80 - i * 0.08 - j * 0.08, 0, 1), bayer[y & 3][x & 3] / 16);
        }
      }
    }
  }

  // Left square anchor mounting plate
  drawPlate(14, 28, 52, 92, 6);
  drawScrew(33, 39);
  drawScrew(33, 81);
  // Right long horizontal slotted receiver plate
  drawPlate(62, 34, 150, 86, 8);
  drawScrew(139, 44);
  drawScrew(139, 76);

  // Dark horizontal sliding slot & keyhole round notch carved into right plate
  for (let y = 55; y <= 65; y++) {
    for (let x = 72; x <= 128; x++) {
      const idx = y * size + x;
      if (y === 55 || y === 65 || x === 72 || x === 128) baseBuf[idx] = steelR[1];
      else baseBuf[idx] = outD;
    }
  }
  // Keyhole entrance cutout on left side of track
  for (let y = 47; y <= 73; y++) {
    for (let x = 68; x <= 86; x++) {
      const d = Math.hypot(x - 77, y - 60);
      if (d <= 8.2) baseBuf[y * size + x] = d > 6.5 ? steelR[1] : outD;
    }
  }

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 72 ? outD : outM;
      }
    }
  }

  // Chain link shapes (flat oval link & edge-on vertical bar link)
  function drawLink(lx, ly, ang, flat) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const rx = 9.5, ry = flat ? 6.2 : 3.4;
    for (let dy = -12; dy <= 12; dy++) {
      for (let dx = -12; dx <= 12; dx++) {
        const tx = lx + dx, ty = ly + dy;
        if (tx < 0 || tx >= size || ty < 0 || ty >= size) continue;
        const u = (c * dx + s * dy) / rx;
        const v = (-s * dx + c * dy) / ry;
        const d = Math.hypot(u, v);
        if (flat) {
          if (d >= 0.48 && d <= 1.08) {
            const edge = d < 0.56 || d > 0.96;
            const sh = edge ? 0 : 0.72 - v * 0.25 - u * 0.14;
            data[ty * size + tx] = edge ? outD : pick(steelR, clamp(sh, 0, 1), bayer[ty & 3][tx & 3] / 16);
          }
        } else {
          if (d <= 1.0) {
            const edge = d > 0.76;
            data[ty * size + tx] = edge ? outD : pick(steelR, clamp(0.80 - v * 0.34, 0, 1), bayer[ty & 3][tx & 3] / 16);
          }
        }
      }
    }
  }

  function drawPin(px, py) {
    for (let j = -9; j <= 9; j++) {
      for (let i = -9; i <= 9; i++) {
        const d = Math.hypot(i, j);
        if (d <= 8.6) {
          const x = px + i, y = py + j;
          if (d > 6.8) data[y * size + x] = outD;
          else {
            const z = Math.sqrt(Math.max(0, 1 - (d / 6.8) ** 2));
            const sp = Math.exp(-(((i + 2.2) / 4) ** 2 + ((j + 2.2) / 4) ** 2) * 2.5);
            data[y * size + x] = pick(steelR, clamp(0.28 + 0.48 * z + 0.32 * sp, 0, 1), bayer[y & 3][x & 3] / 16);
          }
        }
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.set(sprite);
    const t = frame % 48;
    const slide = pulse(t, 3, 18, 26, 43);

    const startX = 33, startY = 60;
    const endX = Math.round(77 + 44 * slide), endY = 60;
    const sag = 68 - 22 * slide; // Deeper catenary slack when left, shallower taut arc when right

    const nLinks = 11;
    for (let i = 0; i < nLinks; i++) {
      const u = i / (nLinks - 1);
      const x = Math.round(startX + (endX - startX) * (0.5 - 0.5 * Math.cos(Math.PI * u)));
      const y = Math.round(startY + sag * Math.sin(Math.PI * u));
      const ang = Math.atan2(sag * Math.cos(Math.PI * u), (endX - startX) * 0.5 * Math.sin(Math.PI * u));
      drawLink(x, y, ang, (i & 1) === 1);
    }

    drawPin(startX, startY);
    drawPin(endX, endY);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return doorchain_hi;
},
function(){
const coolerbox_hi = (() => {
  // クーラーボックス　12fps・50コマ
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

  const outD = hex("#141329"), outM = hex("#26274a");
  const blueR = [hex("#0e1f4d"), hex("#153a87"), hex("#1662c4"), hex("#188ef0"), hex("#47c6ff"), hex("#a6f2ff")];
  const whiteR = [hex("#4e5678"), hex("#7d8db3"), hex("#b0c5e3"), hex("#dcebfa"), hex("#f3f9ff"), hex("#fffefa")];
  const steelR = [hex("#24223a"), hex("#484f73"), hex("#7c91ba"), hex("#c7dcf5"), hex("#fffefa")];

  // Static insulated royal-blue molded cooler chest with overhanging thick white lid
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  // Blue lower cooler chest body
  for (let y = 78; y <= 142; y++) {
    for (let x = 22; x <= 142; x++) {
      if ((x <= 25 || x >= 139) && y >= 139) continue;
      const idx = y * size + x;
      occ[idx] = 1;
      const dither = bayer[y & 3][x & 3] / 16;
      const u = (x - 22) / 120;
      const v = (y - 78) / 64;
      let sh = 0.62 - u * 0.20 - v * 0.24;
      // Molded vertical side ribs/indentations on front face
      if (y > 88 && y < 126 && (Math.abs(x - 42) < 2 || Math.abs(x - 122) < 2)) sh -= 0.14;
      // Subtle glossy highlight along front upper left chest panel
      if (x >= 30 && x <= 78 && y >= 86 && y <= 118) sh += 0.14 * (1 - (x - 30) / 56);
      // Darker rim cast shadow directly under lid overhang
      if (y <= 84) sh -= 0.24;
      // Reinforced bottom bumper base skirt
      if (y >= 130) sh -= 0.14;
      baseBuf[idx] = pick(blueR, clamp(sh, 0, 1), dither);
    }
  }

  // Thick overhanging white insulated lid (rounded bevel top face + crisp thick front skirt)
  for (let y = 46; y <= 82; y++) {
    for (let x = 18; x <= 146; x++) {
      const cxC = x < 24 ? 24 - x : x > 140 ? x - 140 : 0;
      const cyC = y < 52 ? 52 - y : 0;
      if (cxC && cyC && Math.hypot(cxC, cyC) > 6.2) continue;
      const idx = y * size + x;
      occ[idx] = 1;
      const dither = bayer[y & 3][x & 3] / 16;
      const u = (x - 18) / 128;
      if (y < 64) {
        // Sunlit top flat insulated lid deck with subtle curved ridge panel
        let sh = 0.90 - u * 0.14 - ((y - 46) / 18) * 0.08;
        if (x > 34 && x < 130 && y > 51 && y < 59) sh += 0.08;
        baseBuf[idx] = pick(whiteR, clamp(sh, 0, 1), dither);
      } else {
        // Front vertical lip of thick insulated lid
        let sh = 0.72 - u * 0.18 - ((y - 64) / 18) * 0.20;
        if (y === 64) sh += 0.14;
        if (y >= 79) sh -= 0.20;
        baseBuf[idx] = pick(whiteR, clamp(sh, 0, 1), dither);
      }
    }
  }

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

  // Side steel pivot bosses where swing bail handle attaches
  function drawPivotBoss(px, py) {
    for (let j = -7; j <= 7; j++) {
      for (let i = -7; i <= 7; i++) {
        const d = Math.hypot(i, j);
        if (d <= 6.8) {
          const x = px + i, y = py + j;
          data[y * size + x] = d > 5.2 ? outD : pick(steelR, clamp(0.80 - i * 0.05 - j * 0.06, 0, 1), bayer[y & 3][x & 3] / 16);
        }
      }
    }
  }

  // Pre-build arched tubular white carry handle (144x68)
  const hw = 144, hh = 68;
  const hBuf = new Uint32Array(hw * hh), hOcc = new Uint8Array(hw * hh);
  for (let j = 2; j < hh - 2; j++) {
    for (let i = 2; i < hw - 2; i++) {
      const leftArm = i >= 4 && i <= 15 && j >= 14 && j <= 64;
      const rightArm = i >= hw - 16 && i <= hw - 5 && j >= 14 && j <= 64;
      const topBar = j >= 6 && j <= 20 && i >= 6 && i <= hw - 7;
      if (!leftArm && !rightArm && !topBar) continue;
      // Round outer top corners
      if (i < 16 && j < 16 && Math.hypot(16 - i, 16 - j) > 10.5) continue;
      if (i > hw - 17 && j < 16 && Math.hypot(i - (hw - 17), 16 - j) > 10.5) continue;
      const idx = j * hw + i;
      hOcc[idx] = 1;
      const dither = bayer[j & 3][i & 3] / 16;
      if (topBar && j < 20) {
        // Thick contoured ergonomic white handle grip across top center
        const isGrip = i >= 42 && i <= hw - 43;
        const v = (isGrip ? 0.86 : 0.78) - ((j - 6) / 14) * 0.34;
        hBuf[idx] = pick(whiteR, clamp(v, 0, 1), dither);
      } else {
        const u = leftArm ? (i - 4) / 11 : (i - (hw - 16)) / 11;
        hBuf[idx] = pick(whiteR, clamp(0.76 - u * 0.36, 0, 1), dither);
      }
    }
  }
  const handleSprite = new Uint32Array(hw * hh);
  for (let j = 1; j < hh - 1; j++) {
    for (let i = 1; i < hw - 1; i++) {
      const idx = j * hw + i;
      if (hOcc[idx]) { handleSprite[idx] = hBuf[idx]; continue; }
      if (hOcc[idx - 1] || hOcc[idx + 1] || hOcc[idx - hw] || hOcc[idx + hw]) handleSprite[idx] = outD;
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.set(sprite);
    const t = frame % 50;
    const up = pulse(t, 0, 8, 9, 23) - 1.55 * pulse(t, 24, 31, 33, 47);
    const sy = 0.72 + up * 0.24;

    // 1. Swinging white bail handle arcing up above lid and down over lid edge
    const drawH = Math.max(10, Math.round(Math.abs(hh * sy)));
    const anchorY = 82;
    const hx0 = 10;
    if (sy >= 0) {
      const oy = anchorY - drawH;
      for (let j = 0; j < drawH; j++) {
        const sj = Math.min(hh - 1, Math.floor(j * hh / drawH));
        const ty = oy + j;
        if (ty < 0 || ty >= size) continue;
        for (let i = 0; i < hw; i++) {
          const col = handleSprite[sj * hw + i];
          if (col) data[ty * size + hx0 + i] = col;
        }
      }
    } else {
      // Handle flipped forward across front of lid
      for (let j = 0; j < drawH; j++) {
        const sj = Math.min(hh - 1, Math.floor((drawH - 1 - j) * hh / drawH));
        const ty = anchorY + j;
        if (ty < 0 || ty >= size) continue;
        for (let i = 0; i < hw; i++) {
          const col = handleSprite[sj * hw + i];
          if (col) data[ty * size + hx0 + i] = col;
        }
      }
    }

    // 2. Side handle pivot bosses
    drawPivotBoss(19, 82);
    drawPivotBoss(145, 82);

    // 3. Front silver latch clasp bouncing slightly when handle swings over
    const bounce = Math.round(5.0 * pulse(t, 19, 23, 24, 29));
    const ly0 = 70 - bounce;
    for (let y = ly0; y <= ly0 + 22; y++) {
      for (let x = 72; x <= 92; x++) {
        const edge = x === 72 || x === 92 || y === ly0 || y === ly0 + 22;
        if (edge) { data[y * size + x] = outD; continue; }
        const v = 0.80 - ((y - ly0) / 22) * 0.36 - ((x - 72) / 20) * 0.14;
        data[y * size + x] = pick(steelR, clamp(v + (y === ly0 + 8 ? -0.25 : 0), 0, 1), bayer[y & 3][x & 3] / 16);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return coolerbox_hi;
},
function(){
const messkit_hi = (() => {
  // 飯ごう　12fps・54コマ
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
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function pick(ramp, v, d) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (d - 0.5) * 0.4), 0, ramp.length - 1)];
  }

  const outD = hex("#1f1522"), outM = hex("#293026");
  const oliveR = [hex("#242b21"), hex("#384527"), hex("#53662c"), hex("#718536"), hex("#8fa345"), hex("#b5c75d"), hex("#dce892")];
  const steelR = [hex("#24223a"), hex("#474d70"), hex("#7c91ba"), hex("#b8d0eb"), hex("#ebf5ff"), hex("#fffefa")];

  // Pre-build slender arched silver wire bail handle (126x84)
  const bw = 126, bh = 84;
  const bBuf = new Uint32Array(bw * bh), bOcc = new Uint8Array(bw * bh);
  for (let k = 0; k <= 200; k++) {
    const a = Math.PI + (k / 200) * Math.PI; // upper semicircular arch
    const px = 63 + Math.cos(a) * 53;
    const py = 74 + Math.sin(a) * 64;
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.hypot(dx, dy) > 3.1) continue;
        const tx = Math.round(px + dx), ty = Math.round(py + dy);
        bOcc[ty * bw + tx] = 1;
        bBuf[ty * bw + tx] = pick(steelR, clamp(0.76 - dy * 0.14 - dx * 0.08, 0, 1), bayer[ty & 3][tx & 3] / 16);
      }
    }
  }
  const bailSprite = new Uint32Array(bw * bh);
  for (let j = 1; j < bh - 1; j++) {
    for (let i = 1; i < bw - 1; i++) {
      const idx = j * bw + i;
      if (bOcc[idx]) { bailSprite[idx] = bBuf[idx]; continue; }
      if (bOcc[idx - 1] || bOcc[idx + 1] || bOcc[idx - bw] || bOcc[idx + bw]) bailSprite[idx] = outD;
    }
  }

  // Static kidney-shaped deep olive-drab metal mess tin body
  const tinBuf = new Uint32Array(size * size);
  const tinOcc = new Uint8Array(size * size);
  const cx = 82;

  for (let y = 70; y <= 146; y++) {
    const t = (y - 70) / 76;
    const hw = 44 - Math.pow(t, 2.2) * 8;
    for (let x = 32; x <= 132; x++) {
      const dx = x - cx;
      const botCurve = 136 + Math.sqrt(Math.max(0, 1 - Math.pow(dx / Math.max(1, hw), 2))) * 8;
      if (Math.abs(dx) > hw || y > botCurve) continue;
      const idx = y * size + x;
      tinOcc[idx] = 1;
      const nx = dx / hw;
      // Classic kidney-bean concave center dimple visible down middle vertical crease!
      const kidney = Math.exp(-Math.pow(nx / 0.24, 2));
      const cyl = Math.sqrt(Math.max(0, 1 - nx * nx));
      const specL = Math.exp(-Math.pow(nx + 0.50, 2) * 18) * 0.34;
      const specR = Math.exp(-Math.pow(nx - 0.50, 2) * 20) * 0.22;
      const scuff = (hash2(x, y >> 1) - 0.5) * 0.04;
      let v = 0.20 + 0.42 * cyl - kidney * 0.34 + specL + specR + scuff - t * 0.14;
      if (y < 76) v -= 0.22; // Shadow under lid lip
      tinBuf[idx] = pick(oliveR, clamp(v, 0, 1), bayer[y & 3][x & 3] / 16);
    }
  }
  const tinSprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (tinOcc[i]) { tinSprite[i] = tinBuf[i]; continue; }
      if (tinOcc[i - 1] || tinOcc[i + 1] || tinOcc[i - size] || tinOcc[i + size]) {
        tinSprite[i] = y > 118 ? outD : outM;
      }
    }
  }

  // Side wire lug ears attached to tin rim
  function drawEar(ex, ey) {
    for (let j = -7; j <= 7; j++) {
      for (let i = -6; i <= 6; i++) {
        const edge = Math.abs(i) === 6 || Math.abs(j) === 7;
        tinSprite[(ey + j) * size + ex + i] = edge ? outD : pick(steelR, clamp(0.76 - j * 0.06, 0, 1), bayer[(ey + j) & 3][(ex + i) & 3] / 16);
      }
    }
  }
  drawEar(36, 79);
  drawEar(128, 79);

  // Overhanging flanged olive lid sprite (108x36)
  const lw = 108, lh = 36;
  const lBuf = new Uint32Array(lw * lh), lOcc = new Uint8Array(lw * lh);
  for (let j = 2; j < lh - 2; j++) {
    for (let i = 2; i < lw - 2; i++) {
      const dx = (i - 54) / 48;
      // Kidney top curve pinched subtly at center
      const dTop = Math.hypot(dx, (j - 14) / 11);
      const pinch = Math.exp(-Math.pow(dx / 0.25, 2)) * 3.2;
      const inTop = dTop <= 1.0 && !(j < 6 + pinch);
      const inSkirt = j >= 14 && j <= 32 && Math.abs(dx) <= 1.0;
      if (!inTop && !inSkirt) continue;
      const idx = j * lw + i;
      lOcc[idx] = 1;
      const dither = bayer[j & 3][i & 3] / 16;
      if (j < 19) {
        const v = 0.68 - Math.exp(-Math.pow(dx / 0.25, 2)) * 0.28 - dx * 0.16 - ((j - 4) / 15) * 0.10;
        lBuf[idx] = pick(oliveR, clamp(v, 0, 1), dither);
      } else {
        const cyl = Math.sqrt(Math.max(0, 1 - dx * dx));
        const kidney = Math.exp(-Math.pow(dx / 0.24, 2)) * 0.30;
        const spec = Math.exp(-Math.pow(dx + 0.50, 2) * 16) * 0.30;
        let v = 0.22 + 0.40 * cyl - kidney + spec - ((j - 19) / 13) * 0.16;
        if (j === 19) v += 0.18;
        lBuf[idx] = pick(oliveR, clamp(v, 0, 1), dither);
      }
    }
  }
  const lidSprite = new Uint32Array(lw * lh);
  for (let j = 1; j < lh - 1; j++) {
    for (let i = 1; i < lw - 1; i++) {
      const idx = j * lw + i;
      if (lOcc[idx]) { lidSprite[idx] = lBuf[idx]; continue; }
      if (lOcc[idx - 1] || lOcc[idx + 1] || lOcc[idx - lw] || lOcc[idx + lw]) lidSprite[idx] = outD;
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 54;
    const sway = Math.sin(t * Math.PI / 27);
    const rise = Math.round(6.5 * pulse(t, 8, 18, 21, 32));

    // 1. Arching silver wire bail handle gently bobbing/swaying behind lid
    const bSy = 0.94 + 0.08 * sway;
    const dhB = Math.round(bh * bSy);
    const bx0 = 19, by0 = 83 - dhB;
    for (let j = 0; j < dhB; j++) {
      const sj = Math.min(bh - 1, Math.floor(j * bh / dhB));
      const ty = by0 + j;
      if (ty < 0 || ty >= size) continue;
      for (let i = 0; i < bw; i++) {
        const col = bailSprite[sj * bw + i];
        if (col) data[ty * size + bx0 + i] = col;
      }
    }

    // 2. Olive mess tin body
    for (let i = 0; i < size * size; i++) {
      if (tinSprite[i]) data[i] = tinSprite[i];
    }

    // 3. Flanged olive lid lifting up slightly and settling back down
    const lx0 = 28, ly0 = 44 - rise;
    for (let j = 0; j < lh; j++) {
      const ty = ly0 + j;
      for (let i = 0; i < lw; i++) {
        const col = lidSprite[j * lw + i];
        if (col) data[ty * size + lx0 + i] = col;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return messkit_hi;
},
function(){
const tarpshelter_hi = (() => {
  // タープ　12fps・40コマ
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

  const outD = hex("#261221"), outM = hex("#57241e");
  const tarpR = [hex("#5e1326"), hex("#872226"), hex("#b5391e"), hex("#e35916"), hex("#ff8021"), hex("#ffa836"), hex("#ffd466"), hex("#fff2a6")];
  const poleR = [hex("#24223a"), hex("#474d70"), hex("#788db5"), hex("#b5cbe6"), hex("#ebf5ff")];
  const ropeR = [hex("#6b3818"), hex("#b56a2c"), hex("#f0ab58")];

  // Static aluminum upright tarp poles + angled taut guy-line ropes + tent pegs
  const supBuf = new Uint32Array(size * size);
  const supOcc = new Uint8Array(size * size);

  function drawLine(x0, y0, x1, y1, r, ramp, vBase) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    for (let k = 0; k <= steps; k++) {
      const px = x0 + (x1 - x0) * k / steps;
      const py = y0 + (y1 - y0) * k / steps;
      const ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (Math.hypot(dx, dy) > r) continue;
          const tx = Math.round(px + dx), ty = Math.round(py + dy);
          if (tx < 2 || tx >= size - 2 || ty < 2 || ty >= size - 2) continue;
          supOcc[ty * size + tx] = 1;
          supBuf[ty * size + tx] = pick(ramp, clamp(vBase - dx * 0.12 - dy * 0.08, 0, 1), bayer[ty & 3][tx & 3] / 16);
        }
      }
    }
  }

  // Two slender upright aluminum support poles aligned cleanly beneath the two ridge peaks
  drawLine(52, 48, 52, 134, 3.0, poleR, 0.72);
  drawLine(112, 48, 112, 134, 3.0, poleR, 0.62);
  // Taut guy-line ropes extending smoothly outward left & right from canopy eaves to stakes
  drawLine(18, 92, 14, 132, 1.3, ropeR, 0.68);
  drawLine(50, 48, 22, 128, 1.3, ropeR, 0.62);
  drawLine(114, 48, 142, 128, 1.3, ropeR, 0.58);
  drawLine(146, 92, 150, 132, 1.3, ropeR, 0.54);
  // Small steel stakes anchoring guy-lines
  for (const [sx, sy] of [[14, 132], [22, 128], [142, 128], [150, 132]]) {
    drawLine(sx, sy - 4, sx, sy + 4, 2.2, poleR, 0.48);
  }

  const supportSprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (supOcc[i]) { supportSprite[i] = supBuf[i]; continue; }
      if (supOcc[i - 1] || supOcc[i + 1] || supOcc[i - size] || supOcc[i + size]) supportSprite[i] = outD;
    }
  }

  // Pre-build open sunlit orange catenary camping tarp canopy (138x66)
  const cw = 138, ch = 66;
  const cBuf = new Uint32Array(cw * ch), cOcc = new Uint8Array(cw * ch);

  for (let j = 2; j < ch - 2; j++) {
    for (let i = 2; i < cw - 2; i++) {
      const u = (i - 69) / 64; // -1..1
      const au = Math.abs(u);
      if (au > 1.0) continue;

      // Sweeping wide pitched tarp roof sagging slightly between the two poles (at u = ±0.47)
      const poleSag = au < 0.47 ? 6 * (1 - Math.pow(au / 0.47, 2)) : 0;
      const topY = 8 + poleSag + Math.max(0, au - 0.47) * 66;
      const foldLine = 41 - (1 - au * au) * 14 + Math.pow(au, 1.8) * 18;
      const botY = foldLine + 12;

      if (j >= topY && j <= botY) {
        const idx = j * cw + i;
        cOcc[idx] = 1;
        const dither = bayer[j & 3][i & 3] / 16;

        if (j > foldLine) {
          // Warm dark crimson-orange shadowed inner canopy underside
          let v = 0.30 - (j - foldLine) * 0.018 - u * 0.10;
          if (Math.abs(j - foldLine) < 2.2) v -= 0.15;
          cBuf[idx] = pick(tarpR, clamp(v, 0, 1), dither);
        } else {
          // Bright sunlit tangerine nylon tarp top surface with crisp tension creases from poles
          const crease = Math.sin(u * 14 + (j - topY) * 0.14) * 0.055;
          let v = 0.72 - u * 0.14 - ((j - topY) / 36) * 0.16 + crease;
          if (j < topY + 6 && u < 0.28) v += 0.18;
          // Grommet reinforcement patches at pole tips
          if (Math.hypot(Math.abs(i - 69) - 30, j - 10) < 5.0) v = 0.16;
          cBuf[idx] = pick(tarpR, clamp(v, 0, 1), dither);
        }
      }
    }
  }
  const canopySprite = new Uint32Array(cw * ch);
  for (let j = 1; j < ch - 1; j++) {
    for (let i = 1; i < cw - 1; i++) {
      const idx = j * cw + i;
      if (cOcc[idx]) { canopySprite[idx] = cBuf[idx]; continue; }
      if (cOcc[idx - 1] || cOcc[idx + 1] || cOcc[idx - cw] || cOcc[idx + cw]) {
        canopySprite[idx] = j > 36 ? outD : outM;
      }
    }
  }

  return function(frame = 0) {
    data.set(supportSprite);
    const t = frame % 40;
    const breeze = Math.sin(t * Math.PI / 20);

    // Billowing orange tarp canopy whose center lifts softly in the wind
    const ox = 13, oy = 38;
    for (let i = 0; i < cw; i++) {
      const u = (i - 64) / 58;
      const lift = Math.round(Math.max(0, 1.0 - Math.abs(u) * 1.15) * 6.5 * breeze);
      for (let j = 0; j < ch; j++) {
        const col = canopySprite[j * cw + i];
        if (!col) continue;
        const ty = oy + j - lift;
        if (ty >= 0 && ty < size) data[ty * size + ox + i] = col;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return tarpshelter_hi;
}
]);
