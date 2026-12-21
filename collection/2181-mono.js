window.pixelBatch("2181-mono",[
function(){
const lotusleaf_mono = (() => {
  // ハスの葉　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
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
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const TAU = Math.PI * 2;
  const VEINS = 11;

  // Precompute static lotus leaf base geometry + LUT arrays so frame rendering is <0.4ms!
  const cx = 80, cy = 75, rxBase = 62, ryBase = 48;
  const navelX = cx, navelY = cy - 3.5;

  const baseW = 142, baseH = 122, ox0 = 9, oy0 = 15;
  const lutR = new Float32Array(baseW * baseH);
  const lutAng = new Float32Array(baseW * baseH);
  const lutScallop = new Float32Array(baseW * baseH);
  const lutSun = new Float32Array(baseW * baseH);
  const lutKind = new Uint8Array(baseW * baseH); // 0=normal, 1=white vein, 2=dark vein groove, 3=navel black, 4=navel lit
  const lutPleat = new Float32Array(baseW * baseH);

  for (let ly = 0; ly < baseH; ly++) {
    const y = oy0 + ly;
    const dy = (y - cy) / ryBase;
    const ny = (y - navelY) / ryBase;
    for (let lx = 0; lx < baseW; lx++) {
      const x = ox0 + lx;
      const dx = (x - cx) / rxBase;
      const nx = (x - navelX) / rxBase;
      const k = ly * baseW + lx;
      const r = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      lutR[k] = r;
      lutAng[k] = ang;
      lutScallop[k] = 0.94 + 0.068 * Math.sin(ang * 9 + 0.4) + 0.032 * Math.cos(ang * 13 - 0.8);

      const nr = Math.hypot(nx, ny);
      const nang = Math.atan2(ny, nx);
      const vCoord = ((nang + Math.PI) / TAU) * VEINS + 0.14 * Math.sin(nr * 3.2) + 0.25;
      const vFrac = vCoord - Math.floor(vCoord);
      const vDist = Math.abs(vFrac - 0.5) * 2;
      const vSubCoord = ((nang + Math.PI) / TAU) * (VEINS * 2) + 0.14 * Math.sin(nr * 3.2) + 0.25;
      const vSubDist = Math.abs((vSubCoord - Math.floor(vSubCoord)) - 0.5) * 2;

      lutSun[k] = -(nx * 0.52 + ny * 0.62);
      lutPleat[k] = Math.sin((vFrac - 0.5) * TAU);

      const mainW = 0.90 - (1 - nr) * 0.05;
      if (nr < 0.075) lutKind[k] = 3;
      else if (nr < 0.135) lutKind[k] = (ny < 0 && nx < 0.12) ? 4 : 5;
      else if (nr > 0.11 && nr < 0.91 && vDist > mainW) lutKind[k] = 1;
      else if (nr > 0.14 && nr < 0.85 && vDist > mainW - 0.12) lutKind[k] = 2;
      else if (nr > 0.52 && nr < 0.88 && vSubDist > 0.89 - nr * 0.04) lutKind[k] = 1;
    }
  }

  // Precompute ripple lookup table for 100% trig-free per-frame speed
  const sinR = new Float32Array(baseW * baseH);
  const cosR = new Float32Array(baseW * baseH);
  for (let i = 0; i < baseW * baseH; i++) {
    const r = lutR[i];
    sinR[i] = Math.sin(r * 5.6);
    cosR[i] = Math.cos(r * 5.6);
  }

  const buf = new Uint8Array(size * size);
  const out = new Uint8Array(size * size);

  return function(frame = 0) {
    const t = frame % N;
    const phase = (t / N) * TAU;
    const sP = Math.sin(phase), cP = Math.cos(phase);
    const rimWave = Math.sin(phase - 3.6);

    buf.fill(0);
    for (let ly = 0; ly < baseH; ly++) {
      const y = oy0 + ly;
      const kRow = ly * baseW;
      for (let lx = 0; lx < baseW; lx++) {
        const k = kRow + lx;
        const r = lutR[k];
        if (r > 1.08) continue;
        const maxR = lutScallop[k] + 0.02 * rimWave * (r > 0.85 ? 1 : 0);
        if (r > maxR) continue;

        const x = ox0 + lx;
        const waveSlope = cP * cosR[k] + sP * sinR[k];
        const flex = Math.round(2.4 * (sP * cosR[k] - cP * sinR[k]) * r);
        const ty = y + flex;
        if (ty < 6 || ty >= size - 12) continue;

        const idx = ty * size + x;
        const kind = lutKind[k];
        if (kind === 1 || kind === 4) { buf[idx] = 1; continue; }
        if (kind === 2 || kind === 3) { buf[idx] = 2; continue; }
        if (kind === 5) { buf[idx] = bayer[ty & 3][x & 3] < 9 ? 2 : 1; continue; }

        let dens = 7.4 - lutSun[k] * 4.2 - waveSlope * 3.4 * (0.35 + 0.65 * r) - lutPleat[k] * 1.8;
        if (r < 0.26) dens += (0.26 - r) * 14;
        buf[idx] = bayer[ty & 3][x & 3] < clamp(dens, 0.2, 14.5) ? 2 : 1;

        // Thick curled underside lip along bottom edge
        if (y > 78 && r > maxR - 0.14) {
          for (let h = 1; h <= 6; h++) {
            const by = ty + h;
            if (by < size - 4 && !buf[by * size + x]) {
              buf[by * size + x] = bayer[by & 3][x & 3] < (h < 3 ? 9.5 : 13.5) ? 2 : 1;
            }
          }
        }
      }
    }

    // Crisp 2px outer ink contour
    out.set(buf);
    for (let y = 4; y < size - 4; y++) {
      const row = y * size;
      for (let x = 6; x < size - 6; x++) {
        const i = row + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - size] || buf[i + size] ||
            buf[i - 2] || buf[i + 2] || buf[i - size * 2] || buf[i + size * 2]) out[i] = 2;
      }
    }
    for (let i = 0; i < out.length; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return lotusleaf_mono;
},
function(){
const eucalyptus_mono = (() => {
  // ユーカリ　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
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
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const TAU = Math.PI * 2;
  const sc = 2.34;

  const buf = new Uint8Array(size * size);
  const out = new Uint8Array(size * size);

  function stemPt(u, phase) {
    const sway = Math.sin(phase - u * 1.4) * (1.1 + u * u * 3.2);
    const bx = 16 + u * 34 + Math.sin(u * 2.2) * 1.6;
    const by = 54 - u * 38 - Math.sin(u * 2.0) * 1.1;
    return [(bx + sway * 0.68) * sc, (by + sway * 0.52) * sc];
  }

  function drawLeaf(cx, cy, ang, rx, ry, flipCos) {
    const isBack = flipCos < 0;
    const effRx = rx * Math.max(0.28, Math.abs(flipCos));
    const cA = Math.cos(ang), sA = Math.sin(ang);
    const rad = Math.ceil(Math.max(effRx, ry) + 3);
    const cxi = Math.round(cx), cyi = Math.round(cy);

    for (let dy = -rad; dy <= rad; dy++) {
      const py = cyi + dy;
      if (py < 3 || py >= size - 3) continue;
      for (let dx = -rad; dx <= rad; dx++) {
        const px = cxi + dx;
        if (px < 3 || px >= size - 3) continue;
        const lx = dx * cA + dy * sA;
        const ly = -dx * sA + dy * cA;
        const u = lx / effRx, v = ly / ry;
        const baseIndent = v > 0.55 ? 0.14 * (1 - Math.min(1, Math.abs(u) * 2.2)) : 0;
        const d2 = u * u + v * v + baseIndent;
        if (d2 > 1.24) continue;
        if (d2 > 0.90) {
          buf[py * size + px] = 2; // crisp separator ink outline between leaf pairs
          continue;
        }
        const onMidrib = Math.abs(u) < (isBack ? 0.16 : 0.12) && v > -0.78 && v < 0.85;
        const sun = -(dx * 0.55 + dy * 0.72) / Math.max(1, ry);
        if (!isBack) {
          // Frosted silver-green front face: rich mid-Bayer with bright white midrib & lit edge
          let dens = 6.2 - sun * 4.0;
          if (onMidrib) dens = 0.0;
          buf[py * size + px] = bayer[py & 3][px & 3] < clamp(dens, 0.2, 13.5) ? 2 : 1;
        } else {
          // Pale underside flipped open: bright snowy white with crisp dark-rimmed midrib!
          let dens = 1.6 - sun * 1.8;
          if (onMidrib) dens = 13.0;
          buf[py * size + px] = bayer[py & 3][px & 3] < clamp(dens, 0.0, 14.0) ? 2 : 1;
        }
      }
    }
  }

  const pairs = [
    { u: 0.20, rx: 7.4 * sc, ry: 8.2 * sc, angL: -2.05, angR: 0.92 },
    { u: 0.42, rx: 7.2 * sc, ry: 8.0 * sc, angL: -2.10, angR: 0.88 },
    { u: 0.64, rx: 6.5 * sc, ry: 7.3 * sc, angL: -2.16, angR: 0.82 },
    { u: 0.85, rx: 5.5 * sc, ry: 6.3 * sc, angL: -2.22, angR: 0.78 }
  ];

  return function(frame = 0) {
    const t = frame % N;
    const phase = (t / N) * TAU;
    buf.fill(0);

    for (let p = 0; p < pairs.length; p++) {
      const pr = pairs[p];
      const [sx, sy] = stemPt(pr.u, phase);
      const [tx, ty] = stemPt(Math.min(1, pr.u + 0.04), phase);
      const stemAng = Math.atan2(ty - sy, tx - sx);
      const tiltWave = Math.sin(phase - pr.u * 1.4) * (0.04 + pr.u * pr.u * 0.28);
      const effCosL = clamp((0.35 - pr.u * 0.15) + Math.cos(phase - p * 1.15 - 0.35) * (0.58 + pr.u * 0.36), -1, 1);
      const effCosR = clamp((0.35 - pr.u * 0.15) + Math.cos(phase - p * 1.15 - 1.25) * (0.58 + pr.u * 0.36), -1, 1);
      const lcx = sx + Math.cos(stemAng - 1.52) * pr.ry * 0.88;
      const lcy = sy + Math.sin(stemAng - 1.52) * pr.ry * 0.88;
      const rcx = sx + Math.cos(stemAng + 1.52) * pr.ry * 0.88;
      const rcy = sy + Math.sin(stemAng + 1.52) * pr.ry * 0.88;
      drawLeaf(lcx, lcy, stemAng + pr.angL + tiltWave, pr.rx, pr.ry, effCosL);
      drawLeaf(rcx, rcy, stemAng + pr.angR + tiltWave, pr.rx, pr.ry, effCosR);
    }

    // Small sprouting tip pair at apex
    const [tipX, tipY] = stemPt(0.99, phase);
    const [prevX, prevY] = stemPt(0.92, phase);
    const tipAng = Math.atan2(tipY - prevY, tipX - prevX);
    const tipFlip = Math.cos(phase - 4.2);
    drawLeaf(tipX + Math.cos(tipAng - 0.52) * 8.8, tipY + Math.sin(tipAng - 0.52) * 8.8, tipAng + 0.9, 3.6 * sc, 4.4 * sc, clamp(-0.15 + tipFlip * 0.9, -1, 1));
    drawLeaf(tipX + Math.cos(tipAng + 0.52) * 8.8, tipY + Math.sin(tipAng + 0.52) * 8.8, tipAng - 0.9, 3.6 * sc, 4.4 * sc, clamp(0.25 + tipFlip * 0.85, -1, 1));

    // Slender dark woodcut stem drawn crisply across node centers
    for (let i = 0; i <= 70; i++) {
      const u = i / 70;
      const [sx, sy] = stemPt(u, phase);
      const r = u < 0.38 ? 3.2 : 2.3;
      const ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r * r) {
            const px = Math.round(sx + dx), py = Math.round(sy + dy);
            buf[py * size + px] = (dx < 0 && dy < 0 && r > 2.5) ? 1 : 2;
          }
        }
      }
    }

    out.set(buf);
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - size] || buf[i + size]) out[i] = 2;
      }
    }
    for (let i = 0; i < out.length; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return eucalyptus_mono;
},
function(){
const chameleonplant_mono = (() => {
  // ドクダミ　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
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
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const TAU = Math.PI * 2;
  const sc = 2.34;

  const buf = new Uint8Array(size * size);
  const out = new Uint8Array(size * size);

  function drawHeartLeaf(cx, cy, scale, ang, swayY) {
    const cA = Math.cos(ang), sA = Math.sin(ang);
    const rad = Math.ceil(16 * scale * sc + 4);
    const cxi = Math.round(cx), cyi = Math.round(cy + swayY);
    const inv = 1 / (10.5 * scale * sc);

    for (let dy = -rad; dy <= rad; dy++) {
      const py = cyi + dy;
      if (py < 3 || py >= size - 3) continue;
      for (let dx = -rad; dx <= rad; dx++) {
        const px = cxi + dx;
        if (px < 3 || px >= size - 3) continue;
        const lx = (dx * cA + dy * sA) * inv * 1.08;
        const ly = -((-dx * sA + dy * cA) * inv) * 1.12 + 0.14;
        const a = lx * lx + ly * ly - 0.88;
        const val = a * a * a - lx * lx * ly * ly * ly * 1.15;
        if (val > 0.0) continue;
        if (val > -0.14 && Math.abs(lx) < 0.08 && ly > 0.3) { buf[py * size + px] = 2; continue; }
        if (val > -0.045) { buf[py * size + px] = 2; continue; }

        // Deep-green dokudami leaf with luminous engraved body & bright crisp veins
        const mainVein = Math.abs(lx) < 0.075 && ly > -0.92 && ly < 0.44;
        const sideVein = Math.abs(Math.abs(lx) - (0.36 + 0.16 * Math.sin(-ly * 2.2))) < 0.068 && ly > -0.62 && ly < 0.25;
        if (mainVein || sideVein) { buf[py * size + px] = 1; continue; }
        const sun = -(dx * 0.45 + dy * 0.75) / (12 * scale * sc);
        const dens = 6.4 - sun * 3.2;
        buf[py * size + px] = bayer[py & 3][px & 3] < clamp(dens, 2.2, 12.0) ? 2 : 1;
      }
    }
  }

  function drawBract(cx, cy, ang, len, wid, openAmt) {
    const cA = Math.cos(ang), sA = Math.sin(ang);
    const dist = (5.0 + openAmt * 2.6) * sc;
    const ox = Math.round(cx + cA * dist), oy = Math.round(cy + sA * dist);
    const rad = Math.ceil(Math.max(len, wid) + 4);

    for (let dy = -rad; dy <= rad; dy++) {
      const py = oy + dy;
      if (py < 3 || py >= size - 3) continue;
      for (let dx = -rad; dx <= rad; dx++) {
        const px = ox + dx;
        if (px < 3 || px >= size - 3) continue;
        const u = (dx * cA + dy * sA) / len;
        const v = (-dx * sA + dy * cA) / wid;
        const wm = 1 - 0.18 * Math.max(0, -u);
        const d2 = u * u + (v / wm) * (v / wm);
        if (d2 > 1.24) continue;
        if (d2 > 0.88) { buf[py * size + px] = 2; continue; }
        // Luminous pure snowy-white bract with subtle delicate base shadow toward center spike
        let dens = u < -0.45 ? 3.8 : (u < -0.15 ? 1.2 : 0.0);
        if (Math.abs(v) < 0.08 && u > -0.55 && u < 0.55) dens += 2.2;
        buf[py * size + px] = bayer[py & 3][px & 3] < dens ? 2 : 1;
      }
    }
  }

  return function(frame = 0) {
    const t = frame % N;
    const phase = (t / N) * TAU;
    const open = 0.5 - 0.5 * Math.cos(phase);
    const leafFlex = Math.sin(phase - 0.6) * 3.2;
    const flowerBob = Math.sin(phase) * 1.9;
    const fx = 80, fy = 51 + flowerBob;

    buf.fill(0);

    // 1. Slender reddish stem behind leaves
    for (let i = 0; i <= 62; i++) {
      const u = i / 62;
      const sx = Math.round(80 + Math.sin(u * 2.2) * 5.0 - u * 3.5);
      const sy = Math.round(58 + flowerBob + u * 72);
      for (let dx = -3; dx <= 3; dx++) {
        buf[sy * size + sx + dx] = Math.abs(dx) >= 2 ? 2 : (dx < 0 ? 1 : (bayer[sy & 3][(sx + dx) & 3] < 6.5 ? 2 : 1));
      }
    }

    // 2. Two deep-green heart-shaped leaves flanking stem
    drawHeartLeaf(51.5, 108, 1.02, 0.42 + leafFlex * 0.02, leafFlex * 0.65);
    drawHeartLeaf(108, 112, 0.90, -0.46 - leafFlex * 0.02, -leafFlex * 0.45);

    // Foreground stem bridge where leaves meet
    for (let i = 8; i <= 42; i++) {
      const u = i / 62;
      const sx = Math.round(80 + Math.sin(u * 2.2) * 5.0 - u * 3.5);
      const sy = Math.round(58 + flowerBob + u * 72);
      for (let dx = -3; dx <= 3; dx++) {
        buf[sy * size + sx + dx] = Math.abs(dx) >= 2 ? 2 : (dx < 0 ? 1 : (bayer[sy & 3][(sx + dx) & 3] < 6.5 ? 2 : 1));
      }
    }

    // 3. Four overlapping pure-white bracts (souhou)
    const bs = (0.94 + open * 0.13) * sc;
    drawBract(fx, fy, -Math.PI / 2, 7.6 * bs, 7.0 * bs, open);
    drawBract(fx, fy, Math.PI, 8.2 * bs, 7.0 * bs, open);
    drawBract(fx, fy, 0, 8.2 * bs, 7.0 * bs, open);
    drawBract(fx, fy, Math.PI / 2, 7.6 * bs, 6.9 * bs, open * 0.9);

    // 4. Upright conical stippled yellow flower spike (spadix)
    const sTop = Math.round(fy - (7 + open * 1.6) * sc);
    const sBot = Math.round(fy + 3 * sc);
    for (let y = sTop - 2; y <= sBot + 2; y++) {
      const u = (y - sTop) / Math.max(1, sBot - sTop);
      const hw = (y < sTop || y > sBot) ? 0 : Math.round((1.6 + Math.sin(clamp(u, 0, 1) * Math.PI * 0.88) * 2.1) * sc);
      if (y < sTop || y > sBot) {
        for (let dx = -4; dx <= 4; dx++) buf[y * size + fx + dx] = 2;
        continue;
      }
      buf[y * size + fx - hw - 1] = 2; buf[y * size + fx - hw - 2] = 2;
      buf[y * size + fx + hw + 1] = 2; buf[y * size + fx + hw + 2] = 2;
      for (let dx = -hw; dx <= hw; dx++) {
        // Textured little floret bumps
        const floret = ((dx + y) % 3 === 0) && dx > -hw * 0.4;
        buf[y * size + fx + dx] = (floret || dx > hw * 0.45) ? 2 : 1;
      }
    }

    out.set(buf);
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - size] || buf[i + size]) out[i] = 2;
      }
    }
    for (let i = 0; i < out.length; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return chameleonplant_mono;
},
function(){
const foxtailgrass_mono = (() => {
  // エノコログサ　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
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
  const TAU = Math.PI * 2;
  const sc = 2.34;

  const buf = new Uint8Array(size * size);
  const out = new Uint8Array(size * size);

  function quadPt(p0, p1, p2, u) {
    const v = 1 - u;
    return [v * v * p0[0] + 2 * v * u * p1[0] + u * u * p2[0], v * v * p0[1] + 2 * v * u * p1[1] + u * u * p2[1]];
  }
  function line(x0, y0, x1, y1, val, thick) {
    const steps = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const px = Math.round(x0 + (x1 - x0) * u), py = Math.round(y0 + (y1 - y0) * u);
      if (px < 3 || px >= size - 3 || py < 3 || py >= size - 3) continue;
      buf[py * size + px] = val;
      if (thick > 1) buf[py * size + px + 1] = val;
    }
  }

  return function(frame = 0) {
    const t = frame % N;
    const phase = (t / N) * TAU;
    const swayTip = Math.sin(phase) * 4.4 * sc;
    const swayMid = Math.sin(phase - 0.55) * 1.6 * sc;
    const hairLag = Math.sin(phase - 1.15);

    const p0 = [18 * sc, 59 * sc];
    const p1 = [14 * sc + swayMid * 0.5, 34 * sc];
    const p2 = [25 * sc + swayMid, 17 * sc];

    buf.fill(0);

    // 1. Two long slender arching grass blades
    const [laX, laY] = quadPt(p0, p1, p2, 0.24);
    const lSway = Math.sin(phase - 0.7) * 2.0 * sc;
    for (let i = 0; i <= 60; i++) {
      const u = i / 60;
      const [bx, by] = quadPt([laX, laY], [laX + 23, laY - 28], [laX + 63 + lSway, laY + 4 + lSway * 0.6], u);
      const r = u < 0.4 ? 2.6 : (u < 0.75 ? 1.8 : 1.0);
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        buf[Math.round(by + dy) * size + Math.round(bx)] = dy > 0 ? 2 : 1;
      }
    }
    const [lbX, lbY] = quadPt(p0, p1, p2, 0.42);
    const rSway = Math.sin(phase - 0.9) * 2.4 * sc;
    for (let i = 0; i <= 50; i++) {
      const u = i / 50;
      const [bx, by] = quadPt([lbX, lbY], [lbX - 18, lbY - 23], [lbX - 26 + rSway * 0.5, lbY - 48 + rSway * 0.3], u);
      const r = u < 0.45 ? 2.3 : 1.2;
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        buf[Math.round(by) * size + Math.round(bx + dx)] = dx > 0 ? 2 : 1;
      }
    }

    // 2. Slender curving stem rising into neck
    for (let i = 0; i <= 76; i++) {
      const u = i / 76;
      const [sx, sy] = quadPt(p0, p1, p2, u);
      const sxi = Math.round(sx), syi = Math.round(sy);
      buf[syi * size + sxi - 1] = 1;
      buf[syi * size + sxi] = 1;
      buf[syi * size + sxi + 1] = 2;
      buf[syi * size + sxi + 2] = 2;
    }

    // 3. Arched drooping fluffy cylindrical foxtail head
    const h0 = p2;
    const h1 = [38 * sc + swayTip * 0.55, 11 * sc + swayTip * 0.35];
    const h2 = [50 * sc + swayTip, 26 * sc + swayTip * 0.85];

    // Longer soft feathery outer bristles radiating around fuzzy brush head
    const pairs = 32;
    for (let i = 0; i <= pairs; i++) {
      const u = i / pairs;
      const [cx, cy] = quadPt(h0, h1, h2, u);
      const [nxPt, nyPt] = quadPt(h0, h1, h2, Math.min(1, u + 0.04));
      const tx = nxPt - cx, ty = nyPt - cy;
      const tLen = Math.max(0.01, Math.hypot(tx, ty));
      const ux = tx / tLen, uy = ty / tLen;
      const nx = -uy, ny = ux;
      const taper = Math.pow(Math.sin(u * Math.PI * 0.94 + 0.12), 0.55);
      const bLen = (6.8 + ((i * 7) % 3) * 1.1) * taper * sc;
      const localLag = Math.sin(phase - 1.0 - u * 1.2) * (1.0 + u * 1.6);
      const sweepX = ux * (2.6 + localLag * 0.45) * sc;
      const sweepY = uy * (2.6 + localLag * 0.45) * sc + hairLag * u * 2.4;

      for (const side of [-1, 1]) {
        const ex = cx + nx * side * bLen + sweepX;
        const ey = cy + ny * side * bLen + sweepY;
        line(cx + nx * side * (bLen * 0.25), cy + ny * side * (bLen * 0.25), ex, ey, side < 0 ? 1 : 2, 1);
      }
    }

    // Plump fuzzy inner cylindrical core over bristle bases
    for (let i = 0; i <= 54; i++) {
      const u = i / 54;
      const [cx, cy] = quadPt(h0, h1, h2, u);
      const taper = Math.pow(Math.sin(u * Math.PI * 0.94 + 0.12), 0.55);
      const rad = (1.8 + 4.1 * taper) * sc;
      const ri = Math.ceil(rad);
      const cxi = Math.round(cx), cyi = Math.round(cy);
      const r2 = rad * rad;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > r2) continue;
          const px = cxi + dx, py = cyi + dy;
          const sun = -(dx * 0.45 + dy * 0.8) / Math.max(1, rad);
          const dens = sun > 0.35 ? 1.0 : (sun > -0.15 ? 4.2 : 8.5);
          buf[py * size + px] = bayer[py & 3][px & 3] < dens ? 2 : 1;
        }
      }
    }

    // Highlighted fluffy bright streak along upper arch
    for (let i = 4; i < 48; i += 3) {
      const u = i / 54;
      const [cx, cy] = quadPt(h0, h1, h2, u);
      const px = Math.round(cx - 2), py = Math.round(cy - 5);
      buf[py * size + px] = 1;
      buf[py * size + px + 1] = 1;
      buf[(py - 1) * size + px] = 1;
    }

    // 2px crisp ink contour
    out.set(buf);
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - size] || buf[i + size]) out[i] = 2;
      }
    }
    for (let i = 0; i < out.length; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return foxtailgrass_mono;
},
function(){
const mapleseed_mono = (() => {
  // カエデの種　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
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
  const TAU = Math.PI * 2;
  const sc = 2.34;

  const buf = new Uint8Array(size * size);
  const wMask = new Uint8Array(size * size);
  const out = new Uint8Array(size * size);

  function drawWing(baseX, baseY, side, yawCos, brightBias, tiltAng) {
    const widthScale = Math.max(0.34, Math.abs(yawCos));
    const cT = Math.cos(-tiltAng), sT = Math.sin(-tiltAng);
    const invDet = 1.0 / (0.72 * 0.56 + 0.42 * 0.72);
    const maxLen = 28.5 * sc;

    const xMin = Math.max(3, Math.floor(baseX - 74));
    const xMax = Math.min(size - 4, Math.ceil(baseX + 74));
    const yMin = Math.max(3, Math.floor(baseY - 74));
    const yMax = Math.min(size - 4, Math.ceil(baseY + 20));
    wMask.fill(0);

    for (let py = yMin; py <= yMax; py++) {
      const dy = py - baseY;
      const row = py * size;
      for (let px = xMin; px <= xMax; px++) {
        const dx = px - baseX;
        const rx = dx * cT - dy * sT;
        const ry = dx * sT + dy * cT;
        const mx = (rx / widthScale) * side;
        const u = (0.56 * mx - 0.42 * ry) * invDet;
        if (u < 0 || u > maxLen) continue;
        const v = (0.72 * mx + 0.72 * ry) * invDet;
        const t = u / maxLen;
        const topEdge = (-2.4 - Math.sin(t * Math.PI * 0.92) * 3.0) * sc;
        const botEdge = (1.8 + Math.pow(Math.sin(t * Math.PI), 0.7) * 8.8 * (0.4 + 0.6 * t)) * sc;
        if (v < topEdge || v > botEdge) continue;

        const idx = row + px;
        wMask[idx] = 1;
        const er = (v - topEdge) / Math.max(1, botEdge - topEdge);
        const vein1 = Math.abs(er - 0.34 - Math.sin(t * 2.2) * 0.04) < 0.045 && t > 0.14 && t < 0.88;
        const vein2 = Math.abs(er - 0.58 - Math.sin(t * 2.5) * 0.06) < 0.04 && t > 0.24 && t < 0.84;
        const vein3 = Math.abs(er - 0.80) < 0.04 && t > 0.35 && t < 0.78;
        // Delicate papery maple samara wing: darker leading edge & fine carved veins!
        let dens = brightBias > 0 ? 1.8 : 6.2;
        if (er < 0.18) dens = brightBias > 0 ? 8.5 : 13.0; // sturdy leading vein rim
        else if (vein1 || vein2 || vein3) dens = 13.5;
        else if (er > 0.68 && brightBias > 0) dens = 0.0;
        buf[idx] = bayer[py & 3][px & 3] < dens ? 2 : 1;
      }
    }
    // Crisp 2px separator ink border around wing
    for (let y = yMin - 1; y <= yMax + 1; y++) {
      const row = y * size;
      for (let x = xMin - 1; x <= xMax + 1; x++) {
        const idx = row + x;
        if (wMask[idx]) continue;
        if (wMask[idx - 1] || wMask[idx + 1] || wMask[idx - size] || wMask[idx + size] ||
            wMask[idx - 2] || wMask[idx + 2] || wMask[idx - size * 2] || wMask[idx + size * 2]) {
          if (buf[idx]) buf[idx] = 2;
        }
      }
    }
  }

  function drawSeedPod(cx, cy, r) {
    const ri = Math.ceil(r + 3);
    const cxi = Math.round(cx), cyi = Math.round(cy);
    for (let dy = -ri; dy <= ri; dy++) {
      const py = cyi + dy;
      for (let dx = -ri; dx <= ri; dx++) {
        const px = cxi + dx;
        const d = Math.hypot(dx / r, dy / (r * 1.1));
        if (d > 1.24) continue;
        if (d > 0.90) { buf[py * size + px] = 2; continue; }
        // Rich plump engraved chestnut seed pod with bright curved upper-left highlight
        const sun = -(dx * 0.55 + dy * 0.72) / r;
        let dens = 8.4 - sun * 5.2;
        if (sun > 0.45 && d < 0.72) dens = 0.0;
        buf[py * size + px] = bayer[py & 3][px & 3] < dens ? 2 : 1;
      }
    }
  }

  return function(frame = 0) {
    const t = frame % N;
    const phase = (t / N) * TAU;
    const bobX = Math.sin(phase) * 2.2 * sc;
    const bobY = Math.sin(phase * 2) * 1.6 * sc;
    const tilt = Math.sin(phase) * 0.14;
    const turn = Math.sin(phase);
    const yawL = Math.cos(turn * 0.85 - 0.18);
    const yawR = Math.cos(turn * 0.85 + 0.18);
    const leftFront = turn >= 0;

    const cx = 78.5 + bobX, cy = 104 + bobY;
    const sep = 5.2 * sc * Math.max(0.65, Math.abs(Math.cos(turn * 0.55)));
    const lX = cx - sep, lY = cy - Math.sin(tilt) * sep;
    const rX = cx + sep, rY = cy + Math.sin(tilt) * sep;

    buf.fill(0);
    if (leftFront) {
      drawWing(rX, rY - 2, 1, yawR * 0.82, -0.4, tilt);
      drawSeedPod(rX, rY, 5.2 * sc);
      drawWing(lX, lY - 2, -1, 0.55 + 0.45 * yawL, 0.5, tilt);
      drawSeedPod(lX, lY, 5.9 * sc);
    } else {
      drawWing(lX, lY - 2, -1, yawL * 0.82, -0.4, tilt);
      drawSeedPod(lX, lY, 5.2 * sc);
      drawWing(rX, rY - 2, 1, 0.55 + 0.45 * yawR, 0.5, tilt);
      drawSeedPod(rX, rY, 5.9 * sc);
    }

    out.set(buf);
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (buf[i]) continue;
        if (
          buf[i - 1] || buf[i + 1] || buf[i - size] || buf[i + size] ||
          buf[i - 2] || buf[i + 2] || buf[i - size * 2] || buf[i + size * 2]
        ) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < out.length; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return mapleseed_mono;
},
function(){
const stunstatus_mono = (() => {
  // 気絶状態　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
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
  const TAU = Math.PI * 2;
  const sc = 2.34;

  const buf = new Uint8Array(size * size);
  const out = new Uint8Array(size * size);

  function orbitPt(ang, cx, cy, rx, ry, tilt) {
    const lx = Math.cos(ang) * rx, ly = Math.sin(ang) * ry;
    const cT = Math.cos(tilt), sT = Math.sin(tilt);
    return [cx + lx * cT - ly * sT, cy + lx * sT + ly * cT, Math.sin(ang)];
  }

  function drawOrbitHalf(cx, cy, rx, ry, tilt, frontHalf) {
    const steps = 180;
    for (let i = 0; i < steps; i++) {
      const ang = (i / steps) * TAU;
      const z = Math.sin(ang);
      if (frontHalf ? z < 0 : z >= 0) continue;
      const [px, py] = orbitPt(ang, cx, cy, rx, ry, tilt);
      const thick = (frontHalf ? 2.4 : 1.7) * sc;
      const ri = Math.ceil(thick);
      const pxi = Math.round(px), pyi = Math.round(py);
      const r2 = thick * thick;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > r2) continue;
          const x = pxi + dx, y = pyi + dy;
          const dens = frontHalf ? (dy < -1 ? 0.4 : (dy > 2 ? 10.2 : 4.8)) : 12.2;
          buf[y * size + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        }
      }
    }
  }

  function drawStar(cx, cy, outerR, rot, z, pulse) {
    const innerR = outerR * 0.48;
    const pts = [];
    for (let k = 0; k < 10; k++) {
      const a = rot - Math.PI / 2 + k * Math.PI / 5;
      const r = (k & 1) ? innerR : outerR;
      pts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    const rad = Math.ceil(outerR + 3);
    const w = rad * 2 + 1;
    const mask = new Uint8Array(w * w);

    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        let inside = false;
        for (let i = 0, j = 9; i < 10; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > dy) !== (yj > dy)) && (dx < ((xj - xi) * (dy - yi)) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) mask[(dy + rad) * w + (dx + rad)] = 1;
      }
    }
    const cxi = Math.round(cx), cyi = Math.round(cy);
    // Crisp dark separator halo around each star
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const mi = (dy + rad) * w + (dx + rad);
        if (mask[mi]) continue;
        if ((dx > -rad && mask[mi - 1]) || (dx < rad && mask[mi + 1]) ||
            (dy > -rad && mask[mi - w]) || (dy < rad && mask[mi + w]) ||
            (dx > -rad + 1 && mask[mi - 2]) || (dx < rad - 1 && mask[mi + 2]) ||
            (dy > -rad + 1 && mask[mi - w * 2]) || (dy < rad - 1 && mask[mi + w * 2])) {
          buf[(cyi + dy) * size + (cxi + dx)] = 2;
        }
      }
    }
    // 3D beveled radial star facets (front stars crisp snowy white + dark facet wedge; back stars mid-shaded)
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const mi = (dy + rad) * w + (dx + rad);
        if (!mask[mi]) continue;
        const x = cxi + dx, y = cyi + dy;
        const relAng = ((Math.atan2(dy, dx) - rot + Math.PI / 2) % TAU + TAU) % TAU;
        const wedge = Math.floor((relAng / TAU) * 10);
        const lit = (wedge & 1) === 0;
        let dens = z < -0.2 ? (lit ? 3.5 : 8.5) : (lit ? 0.0 : 5.2);
        if (z > 0.3 && Math.hypot(dx, dy) < outerR * 0.35) dens = 0.0;
        buf[y * size + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }
    // Crisp cross sparkle on frontmost star
    if (z > 0.55 && pulse > 0.5) {
      const gx = Math.round(cx - outerR * 0.25), gy = Math.round(cy - outerR * 0.78);
      for (let k = -4; k <= 4; k++) {
        buf[gy * size + gx + k] = 1;
        buf[(gy + k) * size + gx] = 1;
      }
      buf[gy * size + gx] = 1;
    }
  }

  return function(frame = 0) {
    const t = frame % N;
    const phase = (t / N) * TAU;
    const cx = 79, cy = 80, rx = 19.8 * sc, ry = 8.4 * sc, tilt = -0.24;

    const stars = [];
    for (let i = 0; i < 3; i++) {
      const ang = phase + i * TAU / 3 + 0.55;
      const [sx, sy, z] = orbitPt(ang, cx, cy, rx, ry, tilt);
      stars.push({ sx, sy, z, r: (5.6 + (z + 1) * 1.9) * sc, spin: Math.sin(phase * 2 + i * 2.1) * 0.16, pulse: 0.5 + 0.5 * Math.max(0, z) });
    }
    stars.sort((a, b) => a.z - b.z);

    buf.fill(0);
    drawOrbitHalf(cx, cy, rx, ry, tilt, false);
    for (const s of stars) if (s.z < 0) drawStar(s.sx, s.sy, s.r, s.spin, s.z, s.pulse);
    drawOrbitHalf(cx, cy, rx, ry, tilt, true);
    for (const s of stars) if (s.z >= 0) drawStar(s.sx, s.sy, s.r, s.spin, s.z, s.pulse);

    out.set(buf);
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - size] || buf[i + size] ||
            buf[i - 2] || buf[i + 2] || buf[i - size * 2] || buf[i + size * 2]) out[i] = 2;
      }
    }
    for (let i = 0; i < out.length; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return stunstatus_mono;
},
function(){
const silencestatus_mono = (() => {
  // 沈黙状態　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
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
  const sc = 2.34;
  function inRoundRect(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r;
  }
  function inTri(px, py, ax, ay, bx, by, cx, cy) {
    const d1 = (px - bx) * (ay - by) - (ax - bx) * (py - by);
    const d2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy);
    const d3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay);
    return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
  }
  function smoothStep(x) {
    const c = x < 0 ? 0 : x > 1 ? 1 : x;
    return c * c * (3 - 2 * c);
  }

  // Precompute static rounded white speech bubble buffer (1=white, 2=black, 0=empty)
  const bubble = new Uint8Array(size * size);
  const bx0 = 21, by0 = 28, bx1 = 138, by1 = 109, br = 21;
  const bMask = new Uint8Array(size * size);
  for (let y = 24; y <= 134; y++) {
    for (let x = 18; x <= 142; x++) {
      if (inRoundRect(x, y, bx0, by0, bx1, by1, br) || inTri(x, y, 42, 104, 65, 104, 35, 129)) {
        bMask[y * size + x] = 1;
      }
    }
  }
  for (let y = 22; y <= 136; y++) {
    for (let x = 16; x <= 144; x++) {
      const idx = y * size + x;
      if (bMask[idx]) {
        const edgeBot = !bMask[idx + size * 6] || !bMask[idx + size * 4];
        const edgeRight = !bMask[idx + 5];
        if (!bMask[idx - 2] || !bMask[idx + 2] || !bMask[idx - size * 2] || !bMask[idx + size * 2] ||
            !bMask[idx - 1] || !bMask[idx + 1] || !bMask[idx - size] || !bMask[idx + size]) {
          bubble[idx] = 2; // crisp 3px ink contour
        } else if (edgeBot || (edgeRight && y > 52)) {
          bubble[idx] = bayer[y & 3][x & 3] < 4.5 ? 2 : 1; // crisp 3D lower underside shading
        } else {
          bubble[idx] = 1;
        }
      } else if (bMask[idx - 1] || bMask[idx + 1] || bMask[idx - size] || bMask[idx + size]) {
        bubble[idx] = 2;
      }
    }
  }

  const dotCenters = [48, 79, 110];
  const dotY = 69;

  return function(frame = 0) {
    const t = frame % N;
    let slashFrac = 1.0;
    let dotScale = [0.64, 0.64, 0.64];
    let flashPos = -10;

    if (t >= 7 && t < 18) {
      const u = smoothStep((t - 7) / 11);
      slashFrac = 1.0 - 0.72 * u;
      dotScale = [0.64 + 0.46 * u, 0.64 + 0.46 * u, 0.64 + 0.46 * u];
    } else if (t >= 18 && t < 25) {
      slashFrac = 0.28;
      const b = Math.sin(((t - 18) / 7) * Math.PI);
      dotScale = [1.10 + 0.12 * b, 1.10 + 0.08 * Math.sin(((t - 19) / 7) * Math.PI), 1.10];
    } else if (t >= 25 && t < 39) {
      const u = smoothStep((t - 25) / 14);
      slashFrac = 0.28 + 0.72 * u;
      dotScale = [
        1.10 - 0.46 * smoothStep((t - 25) / 8),
        1.10 - 0.46 * smoothStep((t - 28) / 8),
        1.10 - 0.46 * smoothStep((t - 31) / 8)
      ];
      flashPos = u;
    } else if (t >= 39) {
      slashFrac = 1.0;
      flashPos = 0.5 + (t - 39) * 0.08;
    }

    for (let i = 0; i < bubble.length; i++) {
      const v = bubble[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // 3 dark ellipsis dots with tiny white specular highlight
    for (let k = 0; k < 3; k++) {
      const r = 9.6 * dotScale[k];
      const cx = dotCenters[k];
      const ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > r * r) continue;
          const x = Math.round(cx + dx), y = Math.round(dotY + dy);
          const isGlint = dx < -r * 0.2 && dy < -r * 0.2 && Math.hypot(dx + r * 0.35, dy + r * 0.35) < r * 0.28;
          data[y * size + x] = isGlint ? WHITE : BLACK;
        }
      }
    }

    // Bold diagonal slash sealing speech (top-left -> bottom-right)
    const sx0 = 30, sy0 = 23, sx1 = 129, sy1 = 122;
    const ex = sx0 + (sx1 - sx0) * slashFrac;
    const ey = sy0 + (sy1 - sy0) * slashFrac;
    const vx = ex - sx0, vy = ey - sy0;
    const vLen2 = Math.max(0.1, vx * vx + vy * vy);
    const halfW = 8.4;

    const minX = Math.max(2, Math.floor(Math.min(sx0, ex) - 16));
    const maxX = Math.min(size - 3, Math.ceil(Math.max(sx0, ex) + 16));
    const minY = Math.max(2, Math.floor(Math.min(sy0, ey) - 16));
    const maxY = Math.min(size - 3, Math.ceil(Math.max(sy0, ey) + 16));

    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const u = Math.max(0, Math.min(1, ((x - sx0) * vx + (y - sy0) * vy) / vLen2));
        const px = sx0 + u * vx, py = sy0 + u * vy;
        const d = Math.hypot(x - px, y - py);
        if (d > halfW + 4.8) continue;
        if (d > halfW + 2.6) {
          data[y * size + x] = WHITE; // crisp outer white halo separation against dots/edge
          continue;
        }
        if (d > halfW - 0.1) {
          data[y * size + x] = BLACK; // strong ink rim of slash bar
          continue;
        }
        const pOff = (x - px) * 0.707 - (y - py) * 0.707;
        let dens = 8.2;
        if (pOff > 4.0) dens = 1.2; // crisp top bevel sheen
        else if (pOff < -4.2) dens = 13.8; // dark underside thickness
        if (flashPos >= 0 && Math.abs(u - flashPos) < 0.16 && pOff >= -1.5) dens = 0.0;
        data[y * size + x] = bayer[y & 3][x & 3] < dens ? BLACK : WHITE;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return silencestatus_mono;
},
function(){
const confusionstatus_mono = (() => {
  // 混乱状態　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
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
  const TAU = Math.PI * 2;

  const face = new Uint8Array(size * size);
  const alongBuf = new Float32Array(size * size);
  const normBuf = new Float32Array(size * size);
  const merged = new Uint8Array(size * size);
  const out = new Uint8Array(size * size);

  return function(frame = 0) {
    const t = frame % N;
    const phase = (t / N) * TAU;
    const rockAng = Math.sin(phase) * 0.48;
    const breathe = 1.0 + Math.sin(phase * 2) * 0.04;
    const sheenU = ((t / N) * 1.35) % 1.0;

    const cx = 79, cy = 79;
    const maxR = 54.5 * breathe;
    const turns = 2.45;
    const samples = 290;

    face.fill(0);
    merged.fill(0);

    // 1. Thick chunky Archimedean spiral ribbon from outer tail -> inner tip
    for (let i = 0; i <= samples; i++) {
      const u = i / samples;
      const r = maxR * (1 - u) + 5.6 * u;
      const ang = -0.35 + rockAng + u * turns * TAU;
      const sx = cx + Math.cos(ang) * r;
      const sy = cy + Math.sin(ang) * r;
      const tubeR = 8.4 * (1 - 0.34 * u * u);
      const ri = Math.ceil(tubeR);
      const sxi = Math.round(sx), syi = Math.round(sy);
      const tr2 = tubeR * tubeR;

      for (let dy = -ri; dy <= ri; dy++) {
        const py = syi + dy;
        if (py < 4 || py >= size - 6) continue;
        const row = py * size;
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > tr2) continue;
          const px = sxi + dx;
          if (px < 4 || px >= size - 6) continue;
          const idx = row + px;
          const nLit = -(dx * 0.45 + dy * 0.72) / tubeR;
          if (!face[idx] || u >= alongBuf[idx] - 0.02) {
            face[idx] = 1;
            alongBuf[idx] = u;
            normBuf[idx] = nLit;
          }
        }
      }
    }

    // 2. 3D extruded underside thickness (+5px down-right)
    for (let y = 4; y < size - 6; y++) {
      const row = y * size;
      for (let x = 4; x < size - 6; x++) {
        if (!face[row + x]) continue;
        merged[(y + 3) * size + (x + 2)] = 2;
        merged[(y + 5) * size + (x + 3)] = 2;
      }
    }

    // 3. Shade rounded spiral coils with sharp coil seam & sweeping bright sheen!
    for (let y = 4; y < size - 6; y++) {
      const row = y * size;
      for (let x = 4; x < size - 6; x++) {
        const idx = row + x;
        if (!face[idx]) continue;
        const u = alongBuf[idx];
        const nearGap =
          (face[idx - 1] && Math.abs(alongBuf[idx - 1] - u) > 0.22) ||
          (face[idx + 1] && Math.abs(alongBuf[idx + 1] - u) > 0.22) ||
          (face[idx - size] && Math.abs(alongBuf[idx - size] - u) > 0.22) ||
          (face[idx + size] && Math.abs(alongBuf[idx + size] - u) > 0.22);
        const nLit = normBuf[idx];
        if (nearGap && nLit < 0.22) {
          merged[idx] = 2;
          continue;
        }
        let dSheen = Math.abs(u - sheenU);
        dSheen = Math.min(dSheen, 1.0 - dSheen);
        let dens = 7.4 - nLit * 5.2;
        if (dSheen < 0.14 && nLit > -0.25) dens = 0.0; // crisp moving white glossy sheen!
        else if (nLit > 0.45) dens = 1.6;
        else if (nLit < -0.45) dens = 12.6;
        merged[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // 4. Crisp 2px outer ink contour
    out.set(merged);
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (merged[i]) continue;
        if (merged[i - 1] || merged[i + 1] || merged[i - size] || merged[i + size] ||
            merged[i - 2] || merged[i + 2] || merged[i - size * 2] || merged[i + size * 2]) out[i] = 2;
      }
    }
    for (let i = 0; i < out.length; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return confusionstatus_mono;
},
function(){
const flee_mono = (() => {
  // 逃走　12fps・24コマ
  const size = 160;
  const N = 24;
  const canvas = document.createElement("canvas");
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
  const TAU = Math.PI * 2;
  const sc = 2.34;

  const buf = new Uint8Array(size * size);
  const out = new Uint8Array(size * size);

  function capsule(x0, y0, x1, y1, r0, r1, isBack, withSeam) {
    const steps = Math.max(4, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 0.9));
    // Optional dark crease ring for crisp overlapping limb separation
    if (withSeam) {
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const cx = x0 + (x1 - x0) * u, cy = y0 + (y1 - y0) * u;
        const r = r0 + (r1 - r0) * u + 2.2;
        const ri = Math.ceil(r);
        const cxi = Math.round(cx), cyi = Math.round(cy);
        const r2 = r * r;
        for (let dy = -ri; dy <= ri; dy++) {
          const py = cyi + dy;
          if (py < 3 || py >= size - 3) continue;
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const px = cxi + dx;
            if (px >= 3 && px < size - 3 && buf[py * size + px]) buf[py * size + px] = 2;
          }
        }
      }
    }
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const cx = x0 + (x1 - x0) * u, cy = y0 + (y1 - y0) * u;
      const r = r0 + (r1 - r0) * u;
      const ri = Math.ceil(r);
      const cxi = Math.round(cx), cyi = Math.round(cy);
      const r2 = r * r;
      for (let dy = -ri; dy <= ri; dy++) {
        const py = cyi + dy;
        if (py < 3 || py >= size - 3) continue;
        const ny = dy / r;
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > r2) continue;
          const px = cxi + dx;
          if (px < 3 || px >= size - 3) continue;
          // Far limbs shaded mid-Bayer so foreground pure-white limbs leap forward crisply!
          const dens = isBack ? (ny > 0.35 ? 9.2 : 5.4) : (ny > 0.55 ? 2.2 : 0.0);
          buf[py * size + px] = bayer[py & 3][px & 3] < dens ? 2 : 1;
        }
      }
    }
  }

  function solveLimb(hipX, hipY, ang, isLeg, isNear) {
    const s = Math.sin(ang), c = Math.cos(ang);
    if (isLeg) {
      const kx = hipX + (s * 10.5 + 2.5) * sc;
      const ky = hipY + (9.0 - Math.max(0, s) * 2.5 + (s < 0 ? 1.5 : 0)) * sc;
      const footLift = s > 0 ? Math.max(0, s * 2.0) : -s * 8.5;
      const fx = kx + (s > 0 ? 2.5 + s * 3.5 : -9.0 + c * 1.5) * sc;
      const fy = ky + (10.5 - footLift) * sc;
      capsule(hipX, hipY, kx, ky, 3.6 * sc, 2.9 * sc, !isNear, isNear);
      capsule(kx, ky, fx, fy, 2.8 * sc, 2.2 * sc, !isNear, isNear);
      capsule(fx, fy, fx + 3.2 * sc, fy + (s > 0 ? 1.2 : 3.5), 2.1 * sc, 1.5 * sc, !isNear, false);
    } else {
      const ex = hipX + (s * 8.0 - 1.5) * sc;
      const ey = hipY + (7.5 - Math.abs(s) * 2.2) * sc;
      const hx = ex + (6.5 + s * 2.5) * sc;
      const hy = ey + (s > 0 ? -4.5 : 2.5) * sc;
      capsule(hipX, hipY, ex, ey, 2.7 * sc, 2.3 * sc, !isNear, isNear);
      capsule(ex, ey, hx, hy, 2.2 * sc, 1.9 * sc, !isNear, isNear);
    }
  }

  function drawSpeedLine(xRight, y, len, thick) {
    const xLeft = xRight - len;
    for (let dx = 0; dx <= len; dx++) {
      const px = Math.round(xLeft + dx);
      if (px < 4 || px >= size - 4) continue;
      const u = dx / Math.max(1, len);
      const hh = Math.round(thick * Math.sin(Math.min(1, u * 1.45) * Math.PI * 0.5));
      for (let dy = -hh; dy <= hh; dy++) {
        buf[(y + dy) * size + px] = (dy === hh && hh >= 1) ? 2 : (u < 0.35 && (px & 1) ? 2 : 1);
      }
    }
  }

  return function(frame = 0) {
    const t = frame % N;
    const phase = (t / N) * TAU + 1.15;
    buf.fill(0);

    // 1. Dynamic leftward speed lines trailing runner
    const sl1 = ((t + 4) % 12) / 12, sl2 = ((t + 9) % 12) / 12;
    const sl3 = ((t + 1) % 12) / 12, sl4 = ((t + 6) % 12) / 12;
    drawSpeedLine(47 - Math.round(sl1 * 9), 40, Math.round((7 + Math.sin(sl1 * Math.PI) * 3) * sc), 3.0);
    drawSpeedLine(44 - Math.round(sl2 * 9), 58, Math.round((8 + Math.sin(sl2 * Math.PI) * 3) * sc), 3.5);
    drawSpeedLine(42 - Math.round(sl3 * 7), 80, Math.round((7 + Math.sin(sl3 * Math.PI) * 3) * sc), 3.0);
    drawSpeedLine(40 - Math.round(sl4 * 7), 100, Math.round((6 + Math.sin(sl4 * Math.PI) * 2) * sc), 2.5);

    // 2. Forward-leaning sprinting humanoid figure
    const bob = -Math.abs(Math.sin(phase)) * 2.4 * sc;
    const hipX = 82, hipY = 85 + bob;
    const shX = hipX + 6.8 * sc, shY = hipY - 12.8 * sc;
    const headX = shX + 3.2 * sc, headY = shY - 7.2 * sc;

    solveLimb(shX, shY, phase + Math.PI, false, false);
    solveLimb(hipX, hipY, phase + Math.PI, true, false);
    capsule(hipX, hipY, shX, shY, 4.4 * sc, 5.2 * sc, false, true);
    capsule(headX, headY, headX, headY, 5.4 * sc, 5.4 * sc, false, true);
    solveLimb(hipX, hipY, phase, true, true);
    solveLimb(shX, shY, phase, false, true);

    out.set(buf);
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - size] || buf[i + size] ||
            buf[i - 2] || buf[i + 2] || buf[i - size * 2] || buf[i + size * 2]) out[i] = 2;
      }
    }
    for (let i = 0; i < out.length; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return flee_mono;
},
function(){
const extralife_mono = (() => {
  // 残機追加　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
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
  const sc = 2.34;
  function smoothStep(x) {
    const c = x < 0 ? 0 : x > 1 ? 1 : x;
    return c * c * (3 - 2 * c);
  }

  const buf = new Uint8Array(size * size);
  const out = new Uint8Array(size * size);

  function drawPlusBadge(cx, cy, sx, sy, flash) {
    const hw = 9.0 * sc, ht = 3.2 * sc;
    const minX = Math.floor(cx - hw * sx - 8), maxX = Math.ceil(cx + hw * sx + 10);
    const minY = Math.floor(cy - hw * sy - 8), maxY = Math.ceil(cy + hw * sy + 12);

    // White/black halo border + 3D extrusion underneath
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const lx = (x - cx) / sx, ly = (y - cy) / sy;
        const inF = (Math.abs(lx) <= hw && Math.abs(ly) <= ht) || (Math.abs(ly) <= hw && Math.abs(lx) <= ht);
        const inB = (Math.abs((x - 1 - cx) / sx) <= hw + 3 && Math.abs((y - 5 - cy) / sy) <= ht + 3) ||
                    (Math.abs((y - 5 - cy) / sy) <= hw + 3 && Math.abs((x - 1 - cx) / sx) <= ht + 3);
        const inH = (Math.abs(lx) <= hw + 3.2 && Math.abs(ly) <= ht + 3.2) || (Math.abs(ly) <= hw + 3.2 && Math.abs(lx) <= ht + 3.2);
        if (inF) {
          // Crisp bright face with light/shaded bevel
          const dens = flash > 0.45 ? 0.0 : (ly > ht * 0.55 || (Math.abs(lx) > hw * 0.8 && ly > 0) ? 7.2 : (lx < -hw * 0.5 || ly < -ht * 0.5 ? 0.0 : 2.2));
          buf[y * size + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        } else if (inH || inB) {
          buf[y * size + x] = 2; // crisp dark rim & 3D thickness
        }
      }
    }
  }

  return function(frame = 0) {
    const t = frame % N;
    const cx = 72.5, cy = 75, R = 21.8 * sc;

    let spinAng = 0, sheenX = -95;
    if (t >= 8 && t < 28) {
      spinAng = smoothStep((t - 8) / 20) * Math.PI * 2;
    } else if (t < 8) {
      sheenX = -42 + t * 13;
    }
    const cosA = Math.cos(spinAng), sinA = Math.sin(spinAng);
    const isFront = cosA >= 0;
    const rx = R * Math.max(0.08, Math.abs(cosA));
    const edgeShift = sinA * 10.0;

    buf.fill(0);

    // 1. Extruded metallic coin rim thickness when turning
    const rInt = Math.ceil(R + 1);
    for (let s = 6; s >= 1; s--) {
      const ox = (edgeShift * s) / 6;
      for (let dy = -rInt; dy <= rInt; dy++) {
        const ny = dy / R;
        const maxDx = Math.floor(rx * Math.sqrt(Math.max(0, 1 - ny * ny)));
        const py = Math.round(cy + dy);
        for (let dx = -maxDx; dx <= maxDx; dx++) {
          const px = Math.round(cx + dx + ox);
          buf[py * size + px] = bayer[py & 3][px & 3] < (ny > 0.3 ? 13.5 : 8.5) ? 2 : 1;
        }
      }
    }

    // 2. Active medal face
    for (let dy = -rInt; dy <= rInt; dy++) {
      const ny = dy / R;
      const maxDx = Math.floor(rx * Math.sqrt(Math.max(0, 1 - ny * ny)));
      const py = Math.round(cy + dy);
      for (let dx = -maxDx; dx <= maxDx; dx++) {
        const nx = dx / rx;
        const d = Math.hypot(nx, ny);
        const px = Math.round(cx + dx);
        const sun = -(nx * 0.55 + ny * 0.72);
        const glint = Math.abs((dx + dy * 0.6) - sheenX) < 7.0;

        if (d > 0.945) { buf[py * size + px] = 2; continue; }
        if (d > 0.76) {
          // Sculpted bright metallic gold rim bevel
          let dens = sun > 0.25 ? 0.6 : (sun < -0.3 ? 7.8 : 2.8);
          if (glint && sun > -0.25) dens = 0.0;
          buf[py * size + px] = bayer[py & 3][px & 3] < dens ? 2 : 1;
        } else if (d > 0.695) {
          buf[py * size + px] = 2; // recessed enamel groove ring
        } else if (isFront) {
          // Deep dark enamel disc so white head-and-shoulders bust gleams unmistakably!
          const lx = nx / 0.68, ly = ny / 0.68;
          const inHead = Math.hypot(lx, ly + 0.28) <= 0.34;
          const inShoulders = ly >= 0.08 && ly <= 0.88 && Math.hypot(lx / 0.68, (ly - 0.86) / 0.74) <= 1.0;
          if (inHead || inShoulders) {
            buf[py * size + px] = (lx > 0.28 || ly > 0.78) ? (bayer[py & 3][px & 3] < 4 ? 2 : 1) : 1;
          } else {
            const dens = ny < -0.3 ? 12.2 : (glint ? 6.5 : 9.6);
            buf[py * size + px] = bayer[py & 3][px & 3] < dens ? 2 : 1;
          }
        } else {
          // Gleaming cross-hatched gold reverse side while spinning
          const inCross = (Math.abs(nx) < 0.16 && Math.abs(ny) < 0.42) || (Math.abs(ny) < 0.14 && Math.abs(nx) < 0.36);
          const dens = inCross ? 0.0 : (sun > 0.25 ? 2.2 : 6.2);
          buf[py * size + px] = bayer[py & 3][px & 3] < dens ? 2 : 1;
        }
      }
    }

    // 3. Cheerfully bouncing `+` badge at bottom-right
    let plusY = 110, pSx = 1.0, pSy = 1.0, pFlash = 0;
    if (t >= 28 && t < 43) {
      const u = (t - 28) / 15;
      const bounce = Math.sin(u * Math.PI);
      const sq = Math.sin(u * Math.PI * 2);
      plusY = 110 - Math.round(bounce * 11.5);
      pSx = 1.0 + 0.10 * sq;
      pSy = 1.0 - 0.10 * sq;
      pFlash = bounce;
    }
    drawPlusBadge(115, plusY, pSx, pSy, pFlash);

    out.set(buf);
    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - size] || buf[i + size] ||
            buf[i - 2] || buf[i + 2] || buf[i - size * 2] || buf[i + size * 2]) out[i] = 2;
      }
    }
    for (let i = 0; i < out.length; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return extralife_mono;
}
]);
