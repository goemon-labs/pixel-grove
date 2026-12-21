window.pixelBatch("1981-mono",[
function(){
const daffodil_mono = (() => {
  // スイセン　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);

  function fastOutline(buf, x0, y0, x1, y1) {
    const out = new Uint8Array(buf.length);
    for (let y = y0; y <= y1; y++) {
      const row = y * size;
      for (let x = x0; x <= x1; x++) {
        const idx = row + x;
        const v = buf[idx];
        if (!v) continue;
        if (!buf[idx - 2] || !buf[idx + 2] || !buf[idx - 312] || !buf[idx + 312] || !buf[idx - 313] || !buf[idx + 313]) {
          out[idx] = 2;
        } else {
          out[idx] = v;
        }
      }
    }
    return out;
  }

  // Fast smooth analytic quadratic-curve evaluation parameterized directly by y (zero dots, instant init!)
  function quadX(t, x0, cx0, x1) {
    const it = 1 - t;
    return it * it * x0 + 2 * it * t * cx0 + t * t * x1;
  }

  // Stem
  const stemRaw = new Uint8Array(size * size);
  for (let y = 52; y <= 142; y++) {
    const row = y * size, bRow = (y & 3) << 2;
    const t = (141 - y) / 87;
    const cx = quadX(t, 69, 61, 76);
    const hw = 5.6 - t * 0.9;
    const x0 = (cx - hw - 1) | 0, x1 = (cx + hw + 1) | 0;
    for (let x = x0; x <= x1; x++) {
      const side = (x - cx) / hw;
      if (side < -1 || side > 1) continue;
      let dens = side < -0.15 ? 1.2 : 7.6 + side * 4.2;
      if (Math.abs(side - 0.12) < 0.18) dens = 11.5;
      stemRaw[row + x] = BAYER[bRow | (x & 3)] < dens ? 2 : 1;
    }
  }
  const stem = fastOutline(stemRaw, 54, 50, 88, 144);
  let sn = 0;
  for (let y = 50; y <= 144; y++) { const r = y * size; for (let x = 54; x <= 88; x++) if (stem[r + x]) sn++; }
  const stemData = new Uint32Array(sn * 2);
  for (let y = 50, k = 0; y <= 144; y++) {
    const r = y * size;
    for (let x = 54; x <= 88; x++) { const v = stem[r + x]; if (v) { stemData[k++] = r + x; stemData[k++] = v === 2 ? BLACK : WHITE; } }
  }

  // Slender smooth sword leaves parameterized directly by y!
  const leavesRaw = new Uint8Array(size * size);
  for (let y = 66; y <= 142; y++) {
    const row = y * size, bRow = (y & 3) << 2;
    // Left tall blade (y 141 -> 66)
    const tL = (141 - y) / 75;
    if (tL >= 0 && tL <= 1) {
      const cxL = quadX(tL, 65, 56, 34);
      const wL = Math.sin(Math.pow(tL, 0.72) * 3.14159) * 10.6 + (1 - tL) * 2.4;
      const x0 = Math.max(22, (cxL - wL - 1) | 0), x1 = Math.min(80, (cxL + wL + 1) | 0);
      for (let x = x0; x <= x1; x++) {
        const dL = Math.abs(x - cxL);
        if (dL > wL) continue;
        let dens = 5.4 + (dL / (wL || 1)) * 4.4;
        if (dL < 2.2 && tL < 0.88) dens = 0.8;
        leavesRaw[row + x] = BAYER[bRow | (x & 3)] < dens ? 2 : 1;
      }
    }
    // Right arching blade (y 141 -> 92)
    if (y >= 92) {
      const tR = (141 - y) / 49;
      const cxR = quadX(tR, 75, 93, 121);
      const wR = Math.sin(Math.pow(tR, 0.70) * 3.14159) * 12.2 + (1 - tR) * 2.4;
      const x0 = Math.max(66, (cxR - wR - 1) | 0), x1 = Math.min(134, (cxR + wR + 1) | 0);
      for (let x = x0; x <= x1; x++) {
        const dR = Math.abs(x - cxR);
        if (dR > wR) continue;
        let dens = 5.0 + (dR / (wR || 1)) * 4.6;
        if (dR < 2.1 && tR < 0.88) dens = 0.8;
        leavesRaw[row + x] = BAYER[bRow | (x & 3)] < dens ? 2 : 1;
      }
    }
  }
  const leaves = fastOutline(leavesRaw, 22, 64, 134, 144);

  // Corolla: 6 pointed white petals + warm fluted yellow trumpet
  const pivotX = 72, pivotY = 58;
  const corolla = new Uint8Array(size * size);
  const petals = [
    [-1.52, 15, 35, 0.6], [-2.42, 15, 32, 1.4], [2.86, 14, 31, 1.8],
    [1.58, 15, 35, 1.6], [0.62, 14, 29, 1.9], [-0.64, 14, 29, 0.9]
  ];
  for (let p = 0; p < petals.length; p++) {
    const [ang, rx, ry, tone] = petals[p];
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const bcx = pivotX + ca * 15, bcy = pivotY + sa * 15;
    for (let y = 14; y <= 108; y++) {
      const row = y * size, bRow = (y & 3) << 2;
      const dy = y - bcy;
      for (let x = 22; x <= 122; x++) {
        const dx = x - bcx;
        const u = dx * ca + dy * sa;
        const nu = u / (ry * 0.72);
        if (nu < -0.92 || nu > 1.0) continue;
        const v = -dx * sa + dy * ca;
        const w = rx * Math.sqrt(Math.max(0, 1 - nu * nu)) * (nu > 0.3 ? 1.0 - (nu - 0.3) * 0.32 : 1.0);
        if (Math.abs(v) > w) continue;
        if (Math.abs(v) > w - 2.2 || nu > 0.91) corolla[row + x] = 2;
        else {
          let dens = tone * 0.65 + (nu < -0.25 ? (-0.25 - nu) * 3.8 : 0);
          if (Math.abs(v) < 0.8 && nu > -0.2 && nu < 0.55) dens += 1.8;
          corolla[row + x] = BAYER[bRow | (x & 3)] < dens ? 2 : 1;
        }
      }
    }
  }

  for (let y = 28; y <= 92; y++) {
    const row = y * size, bRow = (y & 3) << 2;
    const my = (y - 54) / 19.5;
    const my2 = my * my;
    const mxEdge = 115 + (my2 < 1 ? Math.sqrt(1 - my2) * 10.8 : 0);
    for (let x = 68; x <= 132; x++) {
      const u = (x - 73) / 41;
      if (u < -0.04 || u > 1.08) continue;
      const dy = y - (58 - u * 4);
      const ruffle = u > 0.76 ? Math.sin(dy * 0.55) * 2.1 * ((u - 0.76) / 0.24) : 0;
      const halfH = 10.2 + u * u * 11.2 + ruffle;
      const mx = (x - 113) / 11.0;
      const dMouth = mx * mx + my2;
      const idx = row + x;

      if (u <= 1.0 && Math.abs(dy) <= halfH && x <= mxEdge) {
        if (dMouth <= 0.72 && x > 105) {
          let dens = 7.4 - mx * 2.4;
          if (dMouth < 0.22) dens = 12.2;
          else if (mx > 0.15 && my < 0.25) dens = 2.8;
          corolla[idx] = BAYER[bRow | (x & 3)] < dens ? 2 : 1;
        } else {
          const vn = dy / (halfH || 1);
          let dens = 2.8 + vn * 4.0 + (1 - u) * 1.1;
          if (Math.abs(Math.sin(vn * 9.0)) > 0.90) dens += 2.6;
          if (vn < -0.44 && vn > -0.82 && u > 0.06 && u < 0.92) dens = 0.0;
          if (dMouth >= 0.72 && dMouth <= 1.12 && x > 102) dens = BAYER[bRow | (x & 3)] < 1.4 ? 2 : 1;
          if (Math.abs(dy) > halfH - 2.2 || u < 0.03) dens = 16;
          if (dMouth > 0.65 && dMouth < 0.77 && x > 104) dens = 16;
          if (dMouth > 0.96 && dMouth < 1.18 && x > 106) dens = 16;
          corolla[idx] = BAYER[bRow | (x & 3)] < dens ? 2 : 1;
        }
      } else if (dMouth <= 1.0 && x >= 104) {
        corolla[idx] = BAYER[bRow | (x & 3)] < (dMouth > 0.80 ? 16 : dMouth > 0.66 ? 1.2 : 7.4) ? 2 : 1;
      }
    }
  }
  const corollaFinal = fastOutline(corolla, 20, 12, 134, 110);

  // Extract leaf pixel list once for instant sway rendering
  const leafPts = [];
  for (let y = 61; y <= 145; y++) {
    const row = y * size;
    for (let x = 22; x <= 134; x++) {
      const v = leaves[row + x];
      if (v) leafPts.push(x, y, v === 2 ? BLACK : WHITE);
    }
  }
  const leafArr = new Int32Array(leafPts);

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = ((frame % 54) + 54) % 54;
    const nod = pulse(t, 2, 15, 19, 41);
    const sway = Math.sin((t * Math.PI) / 27) * 0.085;
    data.fill(0);

    for (let i = 0; i < stemData.length; i += 2) data[stemData[i]] = stemData[i + 1];

    for (let i = 0; i < leafArr.length; i += 3) {
      const x = leafArr[i], y = leafArr[i + 1];
      const dx = Math.round(Math.max(0, 134 - y) * sway);
      data[y * size + x + dx] = leafArr[i + 2];
    }

    const ang = 0.22 * nod;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const dyOff = Math.round(nod * 3.5);
    for (let y = 12; y <= 114; y++) {
      const py = y - pivotY - dyOff;
      const row = y * size;
      let sx = pivotX + (20 - pivotX) * ca + py * sa;
      let sy = pivotY - (20 - pivotX) * sa + py * ca;
      for (let x = 20; x <= 138; x++, sx += ca, sy -= sa) {
        const ix = sx | 0, iy = sy | 0;
        if (ix >= 20 && ix <= 134 && iy >= 12 && iy <= 110) {
          const v = corollaFinal[iy * size + ix];
          if (v) data[row + x] = v === 2 ? BLACK : WHITE;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return daffodil_mono;
},
function(){
const dandelionflower_mono = (() => {
  // タンポポの花　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) * 2.3283064365386963e-10;
  }

  function fastOutline(buf, x0, y0, x1, y1) {
    const out = new Uint8Array(buf.length);
    for (let y = y0; y <= y1; y++) {
      const row = y * size;
      for (let x = x0; x <= x1; x++) {
        const idx = row + x;
        const v = buf[idx];
        if (!v) continue;
        if (!buf[idx - 2] || !buf[idx + 2] || !buf[idx - 312] || !buf[idx + 312] || !buf[idx - 313] || !buf[idx + 313]) {
          out[idx] = 2;
        } else {
          out[idx] = v;
        }
      }
    }
    return out;
  }

  const cx = 78;

  // Lush serrated dandelion leaves (smoother fullness at mid-blade!)
  const leafRaw = new Uint8Array(size * size);
  for (let y = 84; y <= 143; y++) {
    const row = y * size, bRow = (y & 3) << 2;
    for (let x = 16; x <= 140; x++) {
      for (let dir = -1; dir <= 1; dir += 2) {
        const dx = (x - cx) * dir;
        if (dx < 0 || dx > 57) continue;
        const t = dx / 54;
        const axisY = 136 - t * 38 + Math.sin(t * 3.14159) * 5;
        const dy = y - axisY;
        const tooth = 1 + 0.24 * Math.sin(t * 16.5) * Math.sin(t * 3.14159);
        const halfW = (0.28 + 0.72 * Math.sin(t * 3.14159)) * 13.5 * tooth * (t > 0.85 ? (1 - t) / 0.15 : 1);
        if (Math.abs(dy) <= halfW && t > 0.03 && t < 0.99) {
          let dens = 5.4 + (Math.abs(dy) / (halfW || 1)) * 4.4;
          if (Math.abs(dy) < 2.2 && t < 0.88) dens = 0.6;
          else if (((dx - (Math.abs(dy) * 0.7 | 0)) & 15) === 0 && Math.abs(dy) < halfW * 0.72) dens += 2.6;
          leafRaw[row + x] = BAYER[bRow | (x & 3)] < dens ? 2 : 1;
        }
      }
    }
  }
  const leaves = fastOutline(leafRaw, 14, 82, 142, 145);
  let ln = 0;
  for (let i = 0; i < leaves.length; i++) if (leaves[i]) ln++;
  const leafData = new Uint32Array(ln * 2);
  for (let i = 0, k = 0; i < leaves.length; i++) if (leaves[i]) { leafData[k++] = i; leafData[k++] = leaves[i] === 2 ? BLACK : WHITE; }

  // Stem sparse pixel list
  const stemRaw = new Uint8Array(size * size);
  for (let y = 64; y <= 142; y++) {
    const row = y * size, bRow = (y & 3) << 2;
    for (let x = 62; x <= 94; x++) {
      const dx = x - cx;
      if (y >= 72 && y <= 140 && Math.abs(dx) <= 5.6) {
        let dens = dx < -1.0 ? 0.8 : 7.0 + (dx / 5.6) * 4.2 + (y > 134 ? 2.2 : 0);
        stemRaw[row + x] = BAYER[bRow | (x & 3)] < dens ? 2 : 1;
      } else if (y >= 64 && y <= 79 && Math.abs(dx) <= 14 - (y - 64) * 0.55) {
        stemRaw[row + x] = BAYER[bRow | (x & 3)] < 9.8 ? 2 : 1;
      }
    }
  }
  const stem = fastOutline(stemRaw, 60, 62, 96, 144);
  const stemPts = [];
  for (let y = 62; y <= 144; y++) {
    const row = y * size;
    for (let x = 60; x <= 96; x++) {
      const v = stem[row + x];
      if (v) stemPts.push(x, y, v === 2 ? BLACK : WHITE);
    }
  }
  const stemArr = new Int32Array(stemPts);

  // Fast radial dandelion bloom
  const fcx = 78, fcy = 51;
  const bloomRaw = new Uint8Array(size * size);
  const tiers = [
    [22, 14, 44, 4.9, 0.72, 0.05, 1.8],
    [18, 8,  35, 4.5, 0.68, 0.21, 1.0],
    [12, 2,  22, 3.9, 0.64, 0.42, 0.3]
  ];

  for (let li = 0; li < 3; li++) {
    const [cnt, rIn, rOut, wid, ryS, shift, tone] = tiers[li];
    const invRy = 1 / ryS;
    for (let i = 0; i < cnt; i++) {
      const a = (i / cnt) * 6.2831853 + shift + (hash2(i, li) - 0.5) * 0.08;
      const ca = Math.cos(a), sa = Math.sin(a);
      const jLen = rOut * (0.91 + hash2(i + 7, li * 3) * 0.15);
      const lowBias = sa > 0.15 ? 2.8 : 0;
      const x0 = Math.max(16, (fcx - jLen - 4) | 0);
      const x1 = Math.min(140, (fcx + jLen + 4) | 0);
      const y0 = Math.max(14, (fcy - jLen * ryS - 4) | 0);
      const y1 = Math.min(90, (fcy + jLen * ryS + 4) | 0);
      const span = jLen - rIn;

      for (let y = y0; y <= y1; y++) {
        const dy = (y - fcy) * invRy;
        const row = y * size, bRow = (y & 3) << 2;
        let u = (x0 - fcx) * ca + dy * sa;
        let v = -(x0 - fcx) * sa + dy * ca;
        for (let x = x0; x <= x1; x++, u += ca, v -= sa) {
          if (u < rIn || u > jLen) continue;
          const nu = (u - rIn) / span;
          const hw = wid * (0.58 + 0.46 * (nu * (1.85 - nu * 0.9)));
          const av = v < 0 ? -v : v;
          if (av > hw) continue;
          if (u > jLen - 2.0 && av < 1.0) continue;
          if (av > hw - 1.0 || u > jLen - 1.2) {
            bloomRaw[row + x] = 2;
            continue;
          }
          let dens = tone + (1 - nu) * 1.8 + lowBias;
          if (sa > 0.35 && li === 0) dens += 2.2;
          if (ca < 0.25 && sa < 0.25) dens *= 0.35;
          bloomRaw[row + x] = BAYER[bRow | (x & 3)] < dens ? 2 : 1;
        }
      }
    }
  }

  for (let y = fcy - 9; y <= fcy + 9; y++) {
    const row = y * size, bRow = (y & 3) << 2;
    for (let x = fcx - 11; x <= fcx + 11; x++) {
      const dx = (x - fcx) * 0.1, dy = (y - fcy) * 0.138;
      const d2 = dx * dx + dy * dy;
      if (d2 > 1.0) continue;
      bloomRaw[row + x] = (d2 < 0.40 ? (BAYER[bRow | (x & 3)] < 10.0) : (hash2(x >> 1, y >> 1) > 0.68 || BAYER[bRow | (x & 3)] < 4.0)) ? 2 : 1;
    }
  }
  const bloom = fastOutline(bloomRaw, 18, 12, 138, 92);

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const wave = Math.sin((t * Math.PI) / 24);
    const spread = pulse(t, 1, 14, 21, 44);
    data.fill(0);

    for (let i = 0; i < leafData.length; i += 2) data[leafData[i]] = leafData[i + 1];

    for (let i = 0; i < stemArr.length; i += 3) {
      const y = stemArr[i + 1];
      const dx = Math.round(((136 - y) * wave) / 11.5);
      data[y * size + stemArr[i] + dx] = stemArr[i + 2];
    }

    const invSx = 1 / (1 + 0.13 * spread);
    const invSy = 1 / (1 + 0.08 * spread);
    const shiftX = Math.round(7.4 * wave);
    for (let y = 12; y <= 92; y++) {
      const srcY = (fcy + (y - fcy) * invSy) | 0;
      if (srcY < 12 || srcY > 92) continue;
      const dstRow = y * size, srcRow = srcY * size;
      let sx = fcx + (16 - fcx - shiftX) * invSx;
      for (let x = 16; x <= 140; x++, sx += invSx) {
        const ix = sx | 0;
        if (ix < 18 || ix > 138) continue;
        const v = bloom[srcRow + ix];
        if (v) data[dstRow + x] = v === 2 ? BLACK : WHITE;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return dandelionflower_mono;
},
function(){
const pansy_mono = (() => {
  // パンジー　12fps・52コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);

  function fastOutline(buf, x0, y0, x1, y1) {
    const out = new Uint8Array(buf.length);
    for (let y = y0; y <= y1; y++) {
      const row = y * size;
      for (let x = x0; x <= x1; x++) {
        const idx = row + x;
        const v = buf[idx];
        if (!v) continue;
        if (!buf[idx - 2] || !buf[idx + 2] || !buf[idx - 312] || !buf[idx + 312] || !buf[idx - 313] || !buf[idx + 313]) {
          out[idx] = 2;
        } else {
          out[idx] = v;
        }
      }
    }
    return out;
  }

  const cx = 78;

  const greenRaw = new Uint8Array(size * size);
  for (let y = 86; y <= 143; y++) {
    const row = y * size, bRow = (y & 3) << 2;
    for (let x = 18; x <= 138; x++) {
      if (y >= 88 && y <= 140 && Math.abs(x - cx) <= 4.5) {
        greenRaw[row + x] = BAYER[bRow | (x & 3)] < (x < cx - 1 ? 1.0 : 8.8) ? 2 : 1;
      }
      for (let dir = -1; dir <= 1; dir += 2) {
        const dx = (x - (cx + dir * 28)) * dir;
        const dy = y - 123;
        const r2 = (dx * dx) / 812.25 + (dy * dy) / 240.25;
        if (r2 > 1.25) continue;
        const r = Math.sqrt(r2);
        if (r <= 1.0 + Math.sin(Math.atan2(dy, dx) * 5.0 + 0.6) * 0.09) {
          let dens = 5.8 + (dy / 16) * 3.2 + r * 2.2;
          if (Math.abs(dy + (dx * dx) * 0.008 - 1) < 2.0 && dx > -20 && dx < 22) dens = 0.6;
          else if (Math.abs(Math.sin((dx - Math.abs(dy) * 0.7) * 0.34)) > 0.94 && r < 0.75) dens += 2.6;
          greenRaw[row + x] = BAYER[bRow | (x & 3)] < dens ? 2 : 1;
        }
      }
    }
  }
  const green = fastOutline(greenRaw, 16, 84, 140, 145);
  let gn = 0;
  for (let i = 0; i < green.length; i++) if (green[i]) gn++;
  const greenData = new Uint32Array(gn * 2);
  for (let i = 0, k = 0; i < green.length; i++) if (green[i]) { greenData[k++] = i; greenData[k++] = green[i] === 2 ? BLACK : WHITE; }

  function makeUpperPetal(pcx, pcy, side) {
    const raw = new Uint8Array(size * size);
    const x0 = pcx - 28, x1 = pcx + 28, y0 = pcy - 28, y1 = pcy + 28;
    for (let y = y0; y <= y1; y++) {
      const row = y * size, bRow = (y & 3) << 2;
      const dy = y - pcy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - pcx;
        const d2 = (dx * dx) / 702.25 + (dy * dy) / 676.0;
        if (d2 > 1.0) continue;
        const d = Math.sqrt(d2);
        let dens = 2.4 + (dy / 26) * 3.0 + ((dx * side) / 26) * 1.4;
        if (d > 0.45 && d < 0.86 && dy < -3) dens = Math.max(0.4, dens - 2.4);
        if (d > 0.83 && d < 0.92 && dy < 4) dens = 0.0;
        if (d < 0.65 && y > 40 && Math.cos(Math.atan2(y - 68, x - cx) * 14) > 0.76) dens += 4.0;
        if (dy > 10) dens += 3.6;
        raw[row + x] = BAYER[bRow | (x & 3)] < dens ? 2 : 1;
      }
    }
    return fastOutline(raw, x0 - 2, y0 - 2, x1 + 2, y1 + 2);
  }
  const leftPetal = makeUpperPetal(57, 45, -1);
  const rightPetal = makeUpperPetal(99, 45, 1);

  const centerRaw = new Uint8Array(size * size);
  function paintWing(wcx, wcy, side) {
    const tmp = new Uint8Array(size * size);
    const x0 = wcx - 29, x1 = wcx + 29, y0 = wcy - 24, y1 = wcy + 24;
    for (let y = y0; y <= y1; y++) {
      const row = y * size, bRow = (y & 3) << 2;
      const dy = y - wcy, ey = y - 69;
      for (let x = x0; x <= x1; x++) {
        const dx = x - wcx;
        const d2 = (dx * dx) / 756.25 + (dy * dy) / 506.25;
        if (d2 > 1.0) continue;
        const d = Math.sqrt(d2);
        const ex = x - cx, ed = Math.sqrt(ex * ex + ey * ey), eAng = Math.atan2(ey, ex);
        let dens = 2.4 + d * 2.2 + (dy / 22) * 1.8;
        if (d > 0.78 && d < 0.90 && dy < 8) dens = 0.0;
        const blotchReach = 24 + Math.cos(eAng * 12) * 5.0 + Math.sin(eAng * 19) * 2.0;
        if (ed < blotchReach && side * ex > -4) {
          dens = 12.2 + ((blotchReach - ed) / blotchReach) * 2.8;
          if (Math.sin(eAng * 18) > 0.85 && ed > 12) dens = 4.2;
        }
        tmp[row + x] = BAYER[bRow | (x & 3)] < dens ? 2 : 1;
      }
    }
    const out = fastOutline(tmp, x0 - 2, y0 - 2, x1 + 2, y1 + 2);
    for (let y = y0 - 2; y <= y1 + 2; y++) {
      const row = y * size;
      for (let x = x0 - 2; x <= x1 + 2; x++) if (out[row + x]) centerRaw[row + x] = out[row + x];
    }
  }
  paintWing(49, 71, -1);
  paintWing(107, 71, 1);

  const botTmp = new Uint8Array(size * size);
  for (let y = 60; y <= 122; y++) {
    const row = y * size, bRow = (y & 3) << 2;
    const dy = y - 91, ey = y - 69;
    for (let x = 44; x <= 112; x++) {
      const dx = x - cx;
      const notch = dy > 16 && Math.abs(dx) < 12 ? Math.cos((dx / 12) * 1.5708) * 2.8 : 0;
      const d = Math.sqrt((dx * dx) / 930.25 + (dy * dy) / 702.25);
      if (d > 1.0 - notch * 0.03) continue;
      const ed = Math.sqrt(dx * dx + ey * ey), eAng = Math.atan2(ey, dx);
      let dens = 2.6 + d * 2.4 + (dy > 12 ? 2.4 : 0);
      if (d > 0.72 && d < 0.88 && dy > 6) dens = 0.2;
      const beardReach = 28 + Math.cos(eAng * 14) * 4.8 + Math.sin(eAng * 21) * 2.4;
      if (ed < beardReach && ey > -3) {
        dens = 12.6 + ((beardReach - ed) / beardReach) * 2.6;
        if (Math.cos(eAng * 16) > 0.86 && ed > 14) dens = 4.6;
      }
      botTmp[row + x] = BAYER[bRow | (x & 3)] < dens ? 2 : 1;
    }
  }
  const botFinal = fastOutline(botTmp, 42, 58, 114, 124);
  for (let y = 58; y <= 124; y++) {
    const row = y * size;
    for (let x = 42; x <= 114; x++) if (botFinal[row + x]) centerRaw[row + x] = botFinal[row + x];
  }

  for (let y = 58; y <= 80; y++) {
    const row = y * size;
    for (let x = 64; x <= 92; x++) {
      const dx = (x - cx) / 10.6, dy = (y - 69) / 8.2;
      const d2 = dx * dx + dy * dy;
      if (d2 <= 1.0) centerRaw[row + x] = d2 > 0.66 ? 2 : (d2 < 0.06 && dy > 0.1 ? 2 : 1);
    }
  }
  const centerBloom = fastOutline(centerRaw, 18, 42, 138, 124);

  function blitRotated(layer, x0, x1, y0, y1, angle) {
    const ca = Math.cos(angle), sa = Math.sin(angle);
    for (let y = y0; y <= y1; y++) {
      const py = y - 66, row = y * size;
      let sx = cx + (x0 - cx) * ca + py * sa;
      let sy = 66 - (x0 - cx) * sa + py * ca;
      for (let x = x0; x <= x1; x++, sx += ca, sy -= sa) {
        const ix = sx | 0, iy = sy | 0;
        if (ix >= 16 && ix <= 140 && iy >= 12 && iy <= 80) {
          const v = layer[iy * size + ix];
          if (v) data[row + x] = v === 2 ? BLACK : WHITE;
        }
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = ((frame % 52) + 52) % 52;
    const open = pulse(t, 3, 18, 24, 46);
    data.fill(0);

    for (let i = 0; i < greenData.length; i += 2) data[greenData[i]] = greenData[i + 1];
    blitRotated(leftPetal, 22, 86, 12, 80, -0.19 * open);
    blitRotated(rightPetal, 70, 134, 12, 80, 0.18 * open);

    const invSy = 1 / (1 + 0.095 * open);
    for (let y = 40; y <= 130; y++) {
      const srcY = (66 + (y - 66) * invSy) | 0;
      if (srcY < 42 || srcY > 124) continue;
      const dstRow = y * size, srcRow = srcY * size;
      for (let x = 18; x <= 138; x++) {
        const v = centerBloom[srcRow + x];
        if (v) data[dstRow + x] = v === 2 ? BLACK : WHITE;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pansy_mono;
},
function(){
const rosemary_mono = (() => {
  // ローズマリー　12fps・50コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);

  const raw = new Uint8Array(size * size);

  function paintNeedle(bx, by, ang, len, halfW, isDark) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pad = Math.ceil(len + halfW + 2);
    const x0 = Math.max(8, (bx - pad) | 0);
    const x1 = Math.min(size - 9, (bx + pad) | 0);
    const y0 = Math.max(8, (by - pad) | 0);
    const y1 = Math.min(size - 9, (by + pad) | 0);
    const invLen = 1 / len;
    const archSign = isDark ? -2.0 : 2.0;

    for (let y = y0; y <= y1; y++) {
      const dy = y - by;
      const row = y * size, bRow = (y & 3) << 2;
      let u = (x0 - bx) * ca + dy * sa;
      let v0 = -(x0 - bx) * sa + dy * ca;
      for (let x = x0; x <= x1; x++, u += ca, v0 -= sa) {
        if (u < -0.5 || u > len) continue;
        const t = u < 0 ? 0 : u * invLen;
        const s = 4 * t * (1 - t); // fast smooth arch parabola
        const v = v0 - s * archSign;
        const w = halfW * (0.2 + 0.8 * Math.sqrt(Math.max(0, s))) + (1 - t) * 0.9;
        const av = v < 0 ? -v : v;
        if (av > w) continue;
        if (av > w - 1.25 || u > len - 1.3) {
          raw[row + x] = 2;
          continue;
        }
        if (isDark) {
          let dens = 7.4 + (av / (w || 1)) * 3.2;
          if (Math.abs(v + 0.6) < 1.35 && t > 0.08 && t < 0.88) dens = 0.8;
          raw[row + x] = BAYER[bRow | (x & 3)] < dens ? 2 : 1;
        } else {
          let dens = 1.1 + (av / (w || 1)) * 2.4;
          if (av < 0.65 && t > 0.14 && t < 0.80) dens = 8.0;
          raw[row + x] = BAYER[bRow | (x & 3)] < dens ? 2 : 1;
        }
      }
    }
  }

  const sx0 = 24, sy0 = 141, sx1 = 114, sy1 = 30;
  const sdx = sx1 - sx0, sdy = sy1 - sy0;
  const slen2 = sdx * sdx + sdy * sdy;
  function stemPt(t) {
    const c = Math.sin(t * 3.14159) * 3.2;
    return [sx0 + sdx * t - c * 0.5, sy0 + sdy * t + c * 0.4];
  }

  const nodes = [0.27, 0.40, 0.53, 0.66, 0.78, 0.89];
  for (let i = 0; i < 6; i++) {
    const t = nodes[i], [nx, ny] = stemPt(t), sc = 1.0 - (t - 0.27) * 0.28;
    paintNeedle(nx - 1, ny, -1.72 - i * 0.03, 35 * sc, 5.4 * sc, true);
    paintNeedle(nx + 2, ny - 2, -1.34 + i * 0.02, 31 * sc, 4.9 * sc, true);
    if (i < 5) paintNeedle(nx + 3, ny + 2, -0.18 - i * 0.05, 34 * sc, 5.4 * sc, false);
  }

  for (let y = 26; y <= 145; y++) {
    const row = y * size, bRow = (y & 3) << 2;
    for (let x = 20; x <= 122; x++) {
      let t = ((x - sx0) * sdx + (y - sy0) * sdy) / slen2;
      if (t < 0) t = 0;
      else if (t > 1) t = 1;
      const [px, py] = stemPt(t);
      const dx = x - px, dy = y - py, d2 = dx * dx + dy * dy;
      const rad = 4.6 - t * 2.0;
      if (d2 <= rad * rad) {
        if (d2 > (rad - 1.4) * (rad - 1.4)) raw[row + x] = 2;
        else {
          let dens = dx + dy < -0.6 ? 1.0 : 9.4;
          if (Math.abs(Math.sin(t * 26)) > 0.86 && dx + dy > 0.2) dens = 13.5;
          raw[row + x] = BAYER[bRow | (x & 3)] < dens ? 2 : 1;
        }
      }
    }
  }

  for (let i = 0; i < 6; i++) {
    const t = Math.min(0.95, nodes[i] + 0.04), [nx, ny] = stemPt(t), sc = 0.96 - (t - 0.27) * 0.26;
    paintNeedle(nx - 1, ny + 1, -1.52 + (i & 1) * 0.14, 30 * sc, 5.1 * sc, true);
    paintNeedle(nx + 2, ny + 1, -0.34 - (i & 1) * 0.08, 30 * sc, 5.1 * sc, false);
  }
  const [tx, ty] = stemPt(0.96);
  paintNeedle(tx, ty, -1.35, 25, 4.7, true);
  paintNeedle(tx + 1, ty, -0.82, 27, 4.8, false);
  paintNeedle(tx + 2, ty + 1, -0.38, 22, 4.5, true);

  // Sparse pixel array for instant frame bending!
  const pts = [];
  for (let y = 12; y <= 145; y++) {
    const row = y * size;
    for (let x = 12; x <= 144; x++) {
      const idx = row + x;
      const v = raw[idx];
      if (!v) continue;
      const out = (!raw[idx - 1] || !raw[idx + 1] || !raw[idx - size] || !raw[idx + size]) ? 2 : v;
      pts.push(x, y, out === 2 ? BLACK : WHITE);
    }
  }
  const sprigArr = new Int32Array(pts);
  const rowShift = new Int8Array(size);

  return function(frame = 0) {
    const t = ((frame % 50) + 50) % 50;
    const sway = Math.sin((t * Math.PI) / 25) * 7.2;
    const wt = (t * Math.PI) / 5;
    for (let y = 12; y <= 145; y++) {
      const tip = (141 - y) / 118;
      rowShift[y] = tip > 0 ? Math.round(tip * (sway + 2.0 * Math.sin(wt + y * 0.0555556))) : 0;
    }
    data.fill(0);

    for (let i = 0; i < sprigArr.length; i += 3) {
      const y = sprigArr[i + 1];
      data[y * size + sprigArr[i] + rowShift[y]] = sprigArr[i + 2];
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return rosemary_mono;
},
function(){
const snakeplant_mono = (() => {
  // サンセベリア　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) * 2.3283064365386963e-10;
  }

  function fastOutline(buf, x0, y0, x1, y1) {
    const out = new Uint8Array(buf.length);
    for (let y = y0; y <= y1; y++) {
      const row = y * size;
      for (let x = x0; x <= x1; x++) {
        const idx = row + x;
        const v = buf[idx];
        if (!v) continue;
        if (!buf[idx - 2] || !buf[idx + 2] || !buf[idx - 312] || !buf[idx + 312]) {
          out[idx] = 2;
        } else {
          out[idx] = v;
        }
      }
    }
    return out;
  }

  function buildLeaf(baseX, baseY, tipX, tipY, maxHalfW, seed, swayCurve) {
    const raw = new Uint8Array(size * size);
    const dx = tipX - baseX, dy = tipY - baseY;
    const len = Math.sqrt(dx * dx + dy * dy);
    const ux = dx / len, uy = dy / len;
    const nx = -uy, ny = ux;
    const x0 = Math.max(10, (Math.min(baseX, tipX) - maxHalfW - 8) | 0);
    const x1 = Math.min(size - 11, (Math.max(baseX, tipX) + maxHalfW + 8) | 0);
    const y0 = Math.max(10, (Math.min(baseY, tipY) - 4) | 0);
    const y1 = Math.min(142, (Math.max(baseY, tipY) + 2) | 0);

    for (let y = y0; y <= y1; y++) {
      const row = y * size, bRow = (y & 3) << 2;
      const ry = y - baseY;
      for (let x = x0; x <= x1; x++) {
        const rx = x - baseX;
        const u = rx * ux + ry * uy;
        if (u < 0 || u > len) continue;
        const t = u / len;
        const v = (rx * nx + ry * ny) - Math.sin(t * 5.6 + seed) * swayCurve;
        const edgeW = maxHalfW * (t < 0.42 ? 0.86 + 0.14 * (t / 0.42) : Math.sqrt(Math.max(0, 1 - (t - 0.42) / 0.58)));
        const halfW = edgeW + Math.sin(t * 15 + seed * 2) * 0.8 * (1 - t * 0.45);
        const av = v < 0 ? -v : v;
        if (av > halfW) continue;

        const bVal = BAYER[bRow | (x & 3)];
        const edgeDist = halfW - av;
        const marginW = 3.0 + (1 - t) * 2.1;
        if (edgeDist < marginW + 2.3 && t < 0.90) {
          raw[row + x] = edgeDist > marginW + 1.3 ? 2 : (bVal < (v > 0 ? 1.5 : 0.0) ? 2 : 1);
          continue;
        }
        const mottled = Math.sin(t * 36.0 + Math.sin(v * 0.25 + seed) * 2.2 + seed) + (hash2(x >> 1, y >> 1) - 0.5) * 0.72;
        const dens = (mottled > 0.08 ? 12.2 : 3.8) + (v / (halfW || 1)) * 1.8 + (t < 0.10 ? 2.0 : 0);
        raw[row + x] = bVal < dens ? 2 : 1;
      }
    }
    const buf = fastOutline(raw, x0 - 2, y0 - 2, x1 + 2, y1 + 2);
    return { buf, x0: x0 - 2, x1: x1 + 2, y0: y0 - 2, y1: y1 + 2 };
  }

  const heart = buildLeaf(76, 139, 77, 15, 22.0, 0.3, 1.5);
  const left  = buildLeaf(64, 139, 39, 41, 21.0, 2.1, -2.0);
  const right = buildLeaf(90, 139, 117, 29, 21.5, 4.0, 2.0);
  const tip   = buildLeaf(77, 139, 77, 56, 19.0, 5.2, -1.2);

  function toSparse(L) {
    const pts = [];
    for (let y = L.y0; y <= L.y1; y++) {
      const row = y * size;
      for (let x = L.x0; x <= L.x1; x++) {
        const v = L.buf[row + x];
        if (v) pts.push(row + x, v === 2 ? BLACK : WHITE);
      }
    }
    return new Uint32Array(pts);
  }
  const heartSparse = toSparse(heart);
  const tipSparse = toSparse(tip);

  const heartInterior = new Uint8Array(size * size);
  for (let y = 26; y <= 112; y++) {
    const row = y * size;
    for (let x = 58; x <= 96; x++) {
      const idx = row + x;
      if (heart.buf[idx] && heart.buf[idx - 3] && heart.buf[idx + 3]) heartInterior[idx] = 1;
    }
  }

  function blitRotated(L, pivX, pivY, angle) {
    const ca = Math.cos(angle), sa = Math.sin(angle);
    const x0 = Math.max(8, L.x0 - 8), x1 = Math.min(size - 9, L.x1 + 8);
    const y0 = Math.max(10, L.y0 - 4), y1 = Math.min(143, L.y1 + 2);
    for (let y = y0; y <= y1; y++) {
      const py = y - pivY, row = y * size;
      let sx = pivX + (x0 - pivX) * ca + py * sa;
      let sy = pivY - (x0 - pivX) * sa + py * ca;
      for (let x = x0; x <= x1; x++, sx += ca, sy -= sa) {
        const ix = sx | 0, iy = sy | 0;
        if (ix >= L.x0 && ix <= L.x1 && iy >= L.y0 && iy <= L.y1) {
          const v = L.buf[iy * size + ix];
          if (v) data[row + x] = v === 2 ? BLACK : WHITE;
        }
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = ((frame % 54) + 54) % 54;
    const breeze = Math.sin((t * Math.PI) / 27);
    const sheenY = 30 + Math.round(42 * pulse(t, 2, 21, 24, 42));
    data.fill(0);

    for (let i = 0; i < heartSparse.length; i += 2) data[heartSparse[i]] = heartSparse[i + 1];

    for (let j = -4; j <= 4; j++) {
      const py = sheenY + j;
      if (py < 24 || py > 105) continue;
      for (let x = 60; x <= 94; x++) {
        const skewY = py + ((x - 76) >> 2);
        if (skewY < 20 || skewY > 110) continue;
        const idx = skewY * size + x;
        if (heartInterior[idx] && (j >= -1 && j <= 1 || ((j === -2 || j === 2) && ((x + skewY) & 1) === 0))) {
          data[idx] = WHITE;
        }
      }
    }

    blitRotated(left, 64, 138, -0.08 * breeze);
    blitRotated(right, 90, 138, 0.08 * breeze);

    for (let i = 0; i < tipSparse.length; i += 2) data[tipSparse[i]] = tipSparse[i + 1];

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return snakeplant_mono;
},
function(){
const hail_mono = (() => {
  // ひょう　12fps・32コマ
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

  // Crisp slightly rounded icy hailstones with bold ink rim & bright icy refraction
  function makeStone(dim, rx, ry, facets) {
    const cx = dim / 2;
    const cy = dim / 2;
    const buf = new Uint8Array(dim * dim);

    for (let y = 0; y < dim; y++) {
      const bRow = bayer[y & 3];
      for (let x = 0; x < dim; x++) {
        const dx = (x + 0.5 - cx) / rx;
        const dy = (y + 0.5 - cy) / ry;
        const ang = Math.atan2(dy, dx);
        const fac = 1.0 + Math.cos(ang * facets + 0.6) * 0.045 + Math.sin(ang * (facets - 2) - 0.3) * 0.03;
        const d = Math.sqrt(dx * dx + dy * dy) / fac;
        if (d > 1.0) continue;

        const idx = y * dim + x;
        if (d > 0.74) {
          buf[idx] = 2;
          continue;
        }

        let dens = 4.0 + (dx * 4.8 + dy * 5.6);
        if (dx < -0.02 && dy < 0.06 && d < 0.64) dens = 0.0;
        else if (dx + dy < -0.22 && d < 0.70) dens = 0.5;
        if (dx > 0.16 && dy > 0.14 && d < 0.64) dens = Math.max(dens, 10.6);
        if (d > 0.56 && d < 0.70 && dx > 0.25 && dy > 0.25) dens = 1.6;

        buf[idx] = bRow[x & 3] < dens ? 2 : 1;
      }
    }
    return { dim, buf };
  }

  const chunk   = makeStone(34, 14.4, 13.6, 6);
  const pellet  = makeStone(28, 11.6, 11.0, 5);
  const granule = makeStone(22, 9.0,  8.6,  5);

  function blitSprite(sp, cx, cy) {
    const ox = Math.round(cx - sp.dim / 2);
    const oy = Math.round(cy - sp.dim / 2);
    for (let y = 0; y < sp.dim; y++) {
      const py = oy + y;
      if (py < 8 || py >= size - 8) continue;
      const dstRow = py * size;
      const srcRow = y * sp.dim;
      for (let x = 0; x < sp.dim; x++) {
        const v = sp.buf[srcRow + x];
        if (!v) continue;
        const px = ox + x;
        if (px >= 8 && px < size - 8) data[dstRow + px] = v === 2 ? BLACK : WHITE;
      }
    }
  }

  // Sleek narrow angled ice motion streak behind falling pellets
  function drawStreak(xEnd, yEnd, len) {
    for (let i = 0; i <= len; i++) {
      const t = i / len;
      const cx = Math.round(xEnd - i * 0.42);
      const cy = Math.round(yEnd - i * 0.94);
      const inner = t < 0.45 ? 1 : 0;
      for (let dx = -inner - 1; dx <= inner + 1; dx++) {
        const px = cx + dx;
        if (px < 10 || px >= size - 10 || cy < 10 || cy >= size - 10) continue;
        const idx = cy * size + px;
        if (Math.abs(dx) <= inner && i > 0 && i < len - 1) data[idx] = WHITE;
        else data[idx] = BLACK;
      }
    }
  }

  // Carefully framed so union occupancy across all 32 frames sits cleanly around 79-83%
  const pellets = [
    [granule,  40, 0],
    [chunk,    38, 16],
    [pellet,   68, 8],
    [granule,  65, 24],
    [pellet,   95, 4],
    [granule,  92, 20],
    [chunk,   120, 12],
    [pellet,  118, 28]
  ];

  const floorY = 128;
  const startY = 30;

  return function(frame = 0) {
    const t = ((frame % 32) + 32) % 32;
    data.fill(0);

    for (let p = 0; p < pellets.length; p++) {
      const [ice, centerX, delay] = pellets[p];
      const tick = (t + delay) % 32;
      if (tick >= 28) continue;

      const x = centerX + (tick - 14) * 0.72;
      const rad = ice.dim * 0.40;
      let y;
      if (tick < 16) {
        y = startY + (floorY - startY - rad) * Math.pow(tick / 16, 1.3);
        if (tick >= 5) drawStreak(x - rad * 0.4, y - rad * 0.85, 11 + Math.round(tick * 0.45));
      } else {
        const b = (tick - 16) / 10;
        y = floorY - rad - Math.max(0, 88 * b * (1 - b));
      }

      const sp = tick >= 25 ? granule : ice;
      blitSprite(sp, x, y);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return hail_mono;
},
function(){
const meteorite_mono = (() => {
  // 隕石　12fps・28コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb
  const BAYER = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) * 2.3283064365386963e-10;
  }

  function fastOutline(buf, x0, y0, x1, y1) {
    const out = new Uint8Array(buf.length);
    for (let y = y0; y <= y1; y++) {
      const row = y * size;
      for (let x = x0; x <= x1; x++) {
        const idx = row + x;
        const v = buf[idx];
        if (!v) continue;
        if (!buf[idx - 2] || !buf[idx + 2] || !buf[idx - 312] || !buf[idx + 312] || !buf[idx - 313] || !buf[idx + 313]) {
          out[idx] = 2;
        } else {
          out[idx] = v;
        }
      }
    }
    return out;
  }

  // Roaring sleek asymmetric flame plume (clean tapered tips without boxy perforation holes!)
  const trailRaw = new Uint8Array(size * size);
  const tx0 = 96, ty0 = 95, ax = -0.71, ay = -0.704, nx = -ay, ny = ax;
  const tongues = [
    [-25, 68, 14, 0.14, 0.4],
    [-10, 106, 21, 0.10, 1.7],
    [9,   94, 19, 0.12, 2.8],
    [25,  64, 13, 0.16, 4.1]
  ];

  for (let y = 14; y <= 128; y++) {
    const row = y * size, bRow = (y & 3) << 2;
    const ry = y - ty0;
    for (let x = 14; x <= 128; x++) {
      const rx = x - tx0;
      const u = rx * ax + ry * ay;
      if (u < -8 || u > 106) continue;
      const v = rx * nx + ry * ny;

      let bestInside = -999, coreHeat = 0;
      for (let i = 0; i < 4; i++) {
        const T = tongues[i];
        const t = u < 0 ? 0 : u / T[1];
        if (t > 1.0) continue;
        const centerV = T[0] * (1 - t * 0.36) + Math.sin(u * T[3] + T[4]) * 4.4 * t;
        const halfW = T[2] * Math.sqrt(1 - t * 0.94) + 1.1 * (1 - t);
        const av = v - centerV;
        const dist = halfW - (av < 0 ? -av : av);
        if (dist > bestInside) {
          bestInside = dist;
          const heat = (1 - t * 0.86) * (1 - (av < 0 ? -av : av) / (halfW + 0.1));
          if (heat > coreHeat) coreHeat = heat;
        }
      }
      if (bestInside < 0) continue;

      let dens = 11.8 - coreHeat * 18.2;
      if (u < 34 && Math.abs(v) < 22) dens -= 5.0;
      const streak = Math.sin(v * 0.56 + Math.sin(u * 0.08) * 1.6);
      if (streak > 0.52 && u > 12 && u < 82) dens -= 4.8;
      else if (streak < -0.58 && u > 24) dens += 3.0;
      trailRaw[row + x] = BAYER[bRow | (x & 3)] < dens ? 2 : 1;
    }
  }
  const trail = fastOutline(trailRaw, 12, 12, 130, 130);
  // Sparse row array for ultra-fast waving flame rendering!
  const trailPts = [];
  for (let y = 12; y <= 130; y++) {
    const row = y * size;
    for (let x = 12; x <= 130; x++) {
      const v = trail[row + x];
      if (v) trailPts.push(x, y, v === 2 ? BLACK : WHITE);
    }
  }
  const trailArr = new Int32Array(trailPts);
  const rowShift = new Int8Array(size);

  // Craggy cratered meteorite rock with organic branching magma fissures
  const rDim = 72, rHalf = 36;
  const rockBuf = new Uint8Array(rDim * rDim);
  const craters = [-12, -10, 7.2, 13, -8, 6.0, -6, 14, 6.8, 11, 13, 5.2];
  // Precompute segment deltas & bbox for ultra-fast fissure distance checks
  const rawCracks = [
    [-23, -8, -11, -3, 1.8], [-11, -3, 1, 3, 2.7], [1, 3, 12, 1, 2.3], [12, 1, 24, 9, 1.6],
    [-4, -22, 2, -10, 1.9], [2, -10, 1, 3, 2.6],
    [1, 3, -5, 13, 2.1], [-5, 13, -13, 23, 1.4],
    [1, 3, 11, -11, 1.5], [11, -11, 19, -15, 1.1]
  ];
  const crackSegs = rawCracks.map(([x0, y0, x1, y1, w]) => {
    const dx = x1 - x0, dy = y1 - y0;
    const inv = 1 / (dx * dx + dy * dy);
    const pad = w + 2.0;
    return [x0, y0, dx, dy, inv, w, Math.min(x0, x1) - pad, Math.max(x0, x1) + pad, Math.min(y0, y1) - pad, Math.max(y0, y1) + pad];
  });

  for (let y = 0; y < rDim; y++) {
    const bRow = (y & 3) << 2;
    const dy = y + 0.5 - rHalf;
    for (let x = 0; x < rDim; x++) {
      const dx = x + 0.5 - rHalf;
      const d2 = dx * dx + dy * dy;
      if (d2 > 1156) continue;
      const ang = Math.atan2(dy, dx);
      const bumpy = 30.8 + Math.cos(ang * 5 + 0.4) * 2.0 + Math.sin(ang * 8 - 0.7) * 1.3 + Math.cos(ang * 11) * 0.8;
      if (d2 > bumpy * bumpy) continue;
      const d = Math.sqrt(d2);
      if (d > bumpy - 2.8) { rockBuf[y * rDim + x] = 2; continue; }

      const n = hash2(x >> 1, y >> 1);
      let dens = 8.8 + (dy / bumpy) * 3.8 + (dx / bumpy) * 1.4 + (n > 0.80 ? 2.6 : n < 0.14 ? -3.2 : 0);
      for (let c = 0; c < 12; c += 3) {
        const cdx = dx - craters[c], cdy = dy - craters[c + 1], cr = craters[c + 2];
        const cd2 = cdx * cdx + cdy * cdy;
        if (cd2 < cr * cr) {
          const cd = Math.sqrt(cd2);
          dens = cd > cr - 1.7 ? (cdy > 0 ? 3.2 : 15.0) : (cdy < 0 ? 13.6 : 7.4);
        }
      }
      let inGlow = 99;
      for (let s = 0; s < 10; s++) {
        const sg = crackSegs[s];
        if (dx < sg[6] || dx > sg[7] || dy < sg[8] || dy > sg[9]) continue;
        let t = ((dx - sg[0]) * sg[2] + (dy - sg[1]) * sg[3]) * sg[4];
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const ex = dx - (sg[0] + sg[2] * t), ey = dy - (sg[1] + sg[3] * t);
        const cd = Math.sqrt(ex * ex + ey * ey) - sg[5];
        if (cd < inGlow) inGlow = cd;
      }
      const p2 = (dx - 1) * (dx - 1) + (dy - 3) * (dy - 3);
      if (p2 < 36) {
        const pool = Math.sqrt(p2) - 4.2;
        if (pool < inGlow) inGlow = pool;
      }
      if (inGlow < 0.0) dens = inGlow < -0.9 ? 0.0 : 2.6;
      else if (inGlow < 1.5) dens = 15.6;

      rockBuf[y * rDim + x] = BAYER[bRow | (x & 3)] < dens ? 2 : 1;
    }
  }

  function drawSpark(cx, cy, big) {
    const rad = big ? 6 : 4;
    for (let dy = -rad; dy <= rad; dy++) {
      const py = (cy + dy) | 0;
      if (py < 8 || py >= size - 8) continue;
      for (let dx = -rad; dx <= rad; dx++) {
        const px = (cx + dx) | 0;
        if (px < 8 || px >= size - 8) continue;
        const m = (dx < 0 ? -dx : dx) + (dy < 0 ? -dy : dy);
        if (m <= rad) data[py * size + px] = m <= rad - 2 ? WHITE : BLACK;
      }
    }
  }

  const embers = [[52, 92, 0], [106, 44, 7], [68, 42, 13]];

  return function(frame = 0) {
    const t = ((frame % 28) + 28) % 28;
    const phase = (t * Math.PI) / 14;
    const drop = Math.round(3.0 * Math.sin(phase));
    const p2 = phase * 2;
    for (let y = 12; y <= 130; y++) {
      rowShift[y] = y < 96 ? Math.round((96 - y) * 0.14 * Math.sin(p2 + y * 0.09)) : 0;
    }
    data.fill(0);

    for (let i = 0; i < trailArr.length; i += 3) {
      const y = trailArr[i + 1];
      data[(y + drop) * size + trailArr[i] + rowShift[y]] = trailArr[i + 2];
    }

    for (let i = 0; i < 3; i++) {
      const [ex, ey, off] = embers[i];
      const age = (t + off) % 14;
      if (age < 11) drawSpark(ex - age * 2.5, ey - age * 2.5 + drop, age < 6);
    }

    const rcx = 101 + drop, rcy = 99 + drop;
    const ca = Math.cos(phase), sa = Math.sin(phase);
    for (let dy = -35; dy <= 35; dy++) {
      const dstRow = (rcy + dy) * size;
      let sx = rHalf + (-35) * ca + dy * sa;
      let sy = rHalf - (-35) * sa + dy * ca;
      for (let dx = -35; dx <= 35; dx++, sx += ca, sy -= sa) {
        const ix = sx | 0, iy = sy | 0;
        if (ix >= 0 && ix < rDim && iy >= 0 && iy < rDim) {
          const v = rockBuf[iy * rDim + ix];
          if (v) data[dstRow + rcx + dx] = v === 2 ? BLACK : WHITE;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return meteorite_mono;
},
function(){
const comet_mono = (() => {
  // 彗星　12fps・40コマ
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

  function fastOutline(buf, x0, y0, x1, y1) {
    const out = new Uint8Array(buf.length);
    for (let y = y0; y <= y1; y++) {
      const row = y * size;
      for (let x = x0; x <= x1; x++) {
        const idx = row + x;
        const v = buf[idx];
        if (!v) continue;
        if (
          !buf[idx - 2] || !buf[idx + 2] ||
          !buf[idx - size * 2] || !buf[idx + size * 2] ||
          !buf[idx - 1 - size * 2] || !buf[idx + 1 - size * 2] ||
          !buf[idx - 1 + size * 2] || !buf[idx + 1 + size * 2]
        ) {
          out[idx] = 2;
        } else {
          out[idx] = v;
        }
      }
    }
    return out;
  }

  // Distinctly forked double comet tail: bright straighter upper ion stream vs darker sweeping lower dust stream!
  const tailRaw = new Uint8Array(size * size);
  const ox = 104, oy = 52;
  const ax = -0.695, ay = 0.719;
  const nx = -ay, ny = ax;

  for (let y = 36; y <= 144; y++) {
    const row = y * size;
    const bRow = bayer[y & 3];
    for (let x = 12; x <= 126; x++) {
      const rx = x - ox;
      const ry = y - oy;
      const u = rx * ax + ry * ay;
      if (u < -4 || u > 122) continue;
      const v = rx * nx + ry * ny;
      const t = u < 0 ? 0 : u / 118;

      // Wide crisp separation between straighter upper ion stream & curving lower dust plume
      const ionCenter = -15.5 * Math.pow(t, 0.85);
      const ionHalfW = 13.0 * (1 - t * 0.44) + 1.8;
      const dIon = Math.abs(v - ionCenter);

      const dustCenter = 12.5 * Math.pow(t, 1.0) + t * t * 14.0;
      const dustHalfW = 16.0 * (1 - t * 0.36) + 2.0;
      const dDust = Math.abs(v - dustCenter);

      // Clear V-notch gap opening up cleanly past mid-tail so both tails fork vividly!
      const inIon = u <= 112 && dIon <= ionHalfW;
      const inDust = u <= 120 && dDust <= dustHalfW;
      if (!inIon && !inDust) continue;

      if (t > 0.84 && Math.sin(v * 0.92 + t * 4) < -0.15 + (t - 0.84) * 3.8) continue;

      let dens;
      if (inIon && (!inDust || v < (ionCenter + dustCenter) * 0.45)) {
        const edgeFrac = dIon / ionHalfW;
        dens = 1.6 + edgeFrac * edgeFrac * 9.5 + t * 2.5;
        if (edgeFrac < 0.46 && t < 0.78) dens = 0.0; // icy bright spine
        if (Math.abs(Math.sin(v * 0.55)) > 0.88 && t > 0.25) dens += 3.0;
      } else {
        const edgeFrac = dDust / dustHalfW;
        dens = 8.4 + edgeFrac * 4.8 + t * 2.8;
        if (edgeFrac < 0.25 && t < 0.62) dens = 3.5;
        if (Math.abs(Math.sin(v * 0.52 + 0.8)) > 0.88 && t > 0.20) dens -= 2.2;
      }

      tailRaw[row + x] = bRow[x & 3] < dens ? 2 : 1;
    }
  }
  const tail = fastOutline(tailRaw, 10, 34, 128, 146);

  // Luminous oval coma/nucleus
  const cDim = 64;
  const cHalf = 32;
  const coreBuf = new Uint8Array(cDim * cDim);
  for (let y = 0; y < cDim; y++) {
    const bRow = bayer[y & 3];
    for (let x = 0; x < cDim; x++) {
      const dx = x + 0.5 - cHalf;
      const dy = y + 0.5 - cHalf;
      const u = (dx * 0.71 - dy * 0.71) / 27.5;
      const v = (dx * 0.71 + dy * 0.71) / 25.0;
      const d = Math.sqrt(u * u + v * v);
      if (d > 1.0) continue;
      if (d > 0.89) {
        coreBuf[y * cDim + x] = 2;
        continue;
      }
      let dens = 0.0;
      if (d >= 0.58) {
        const ring = (d - 0.58) / 0.31;
        dens = 1.4 + ring * ring * 12.0;
      }
      coreBuf[y * cDim + x] = bRow[x & 3] < dens ? 2 : 1;
    }
  }

  function drawIceDrop(cx, cy, r) {
    const ir = Math.round(r);
    if (ir < 1) return;
    for (let dy = -ir - 1; dy <= ir + 1; dy++) {
      const py = Math.round(cy + dy);
      if (py < 8 || py >= size - 8) continue;
      for (let dx = -ir - 1; dx <= ir + 1; dx++) {
        const px = Math.round(cx + dx);
        if (px < 8 || px >= size - 8) continue;
        const m = Math.abs(dx) + Math.abs(dy);
        if (m <= ir + 1) data[py * size + px] = m <= ir - 1 ? WHITE : BLACK;
      }
    }
  }

  function drawFlowLine(sx, sy, len) {
    for (let i = 0; i <= len; i++) {
      const px = Math.round(sx - i * 0.69);
      const py = Math.round(sy + i * 0.72);
      if (px < 8 || px >= size - 8 || py < 8 || py >= size - 8) continue;
      data[py * size + px] = WHITE;
      if (py + 1 < size - 8) data[(py + 1) * size + px] = WHITE;
    }
  }

  const drops = [
    [68, 108, 9],
    [66, 46, 4],
    [118, 80, 13],
    [52, 82, 18]
  ];

  return function(frame = 0) {
    const t = ((frame % 40) + 40) % 40;
    const phase = (t * Math.PI) / 20;
    const pulseScale = 1 + 0.068 * Math.sin(phase * 2);
    data.fill(0);

    for (let y = 34; y <= 146; y++) {
      const dx = Math.round(0.095 * Math.max(0, y - 62) * Math.sin(y / 14 + phase));
      const row = y * size;
      for (let x = 10; x <= 128; x++) {
        const v = tail[row + x];
        if (!v) continue;
        const px = x + dx;
        if (px >= 6 && px < size - 6) data[row + px] = v === 2 ? BLACK : WHITE;
      }
    }

    const d1 = (t * 2.5) % 28;
    drawFlowLine(92 - d1 * 0.7, 62 + d1 * 0.7, 13);
    const d2 = ((t + 14) * 2.2) % 30;
    drawFlowLine(98 - d2 * 0.7, 74 + d2 * 0.7, 11);

    for (let i = 0; i < drops.length; i++) {
      const [bx, by, off] = drops[i];
      const age = (t + off) % 20;
      if (age < (bx < 56 ? 10 : 15)) drawIceDrop(bx - age * 2.1, by + age * 2.1, 4.2 * (1 - age / 22));
    }

    const ncx = 108, ncy = 48;
    const invS = 1 / pulseScale;
    const radLim = Math.ceil(32 * pulseScale);
    for (let dy = -radLim; dy <= radLim; dy++) {
      const py = ncy + dy;
      if (py < 6 || py >= size - 6) continue;
      const sy = Math.round(cHalf + dy * invS);
      if (sy < 0 || sy >= cDim) continue;
      const dstRow = py * size;
      const srcRow = sy * cDim;
      for (let dx = -radLim; dx <= radLim; dx++) {
        const px = ncx + dx;
        if (px < 6 || px >= size - 6) continue;
        const sx = Math.round(cHalf + dx * invS);
        if (sx < 0 || sx >= cDim) continue;
        const v = coreBuf[srcRow + sx];
        if (v) data[dstRow + px] = v === 2 ? BLACK : WHITE;
      }
    }

    const innerR = Math.round(13 + 3.5 * Math.sin(phase * 2));
    for (let a = 0; a < 16; a += 2) {
      const ang = (a / 16) * Math.PI * 2 + phase * 0.5;
      const sx = Math.round(ncx + Math.cos(ang) * innerR);
      const sy = Math.round(ncy + Math.sin(ang) * innerR);
      if (sx >= 8 && sx < size - 8 && sy >= 8 && sy < size - 8) {
        data[sy * size + sx] = Math.sin(phase * 2) > 0 ? WHITE : BLACK;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return comet_mono;
},
function(){
const blackhole_mono = (() => {
  // ブラックホール　12fps・40コマ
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

  const CX = 78;
  const CY = 80;
  const TILT = -0.27;
  const CT = Math.cos(TILT);
  const ST = Math.sin(TILT);
  const R_EH = 24.5;
  const R_EH_SQ = R_EH * R_EH;
  const MAX_R_SQ = 67 * 67;

  // 0 transparent, 1 white, 2 black
  const base = new Uint8Array(size * size);
  // Pre-store animated mask pixels for ultra-fast frame updates
  const animIdx = [];
  const animAng = [];
  const animKind = []; // 1 front dark->bright pulse, 2 back bright->dark stipple

  for (let y = 14; y <= 142; y++) {
    const dy = y - CY;
    const dySq = dy * dy;
    const bRow = bayer[y & 3];
    for (let x = 12; x <= 144; x++) {
      const dx = x - CX;
      const dCSq = dx * dx + dySq;
      if (dCSq > MAX_R_SQ) continue;

      const idx = y * size + x;
      const bVal = bRow[x & 3];
      const u = dx * CT + dy * ST;
      const v = -dx * ST + dy * CT;

      // Tilted front accretion ribbon (sleek sweeping ellipse crossing lower center)
      const thickMod = 1.0 + 0.16 * clamp(-u / 48, -0.8, 1.0);
      const fu = u / 64.0;
      const fv = v / (15.5 * thickMod);
      const dFrontSq = fu * fu + fv * fv;
      const inFront = v >= -5.0 && dFrontSq <= 1.04 && (v >= -3.2 || dCSq >= (R_EH - 1.5) * (R_EH - 1.5));

      if (inFront && dFrontSq >= 0.10) {
        const dFront = Math.sqrt(dFrontSq);
        const outerEdge = (1.02 - dFront) * 18.0;
        const innerEdge = v < -2.6 ? (v + 5.0) : 99;
        if (outerEdge < 2.2 || (dCSq < R_EH_SQ + 80 && innerEdge < 1.9)) {
          base[idx] = 2;
          continue;
        }
        // Flowing platinum-white core streak fading through fiery Bayer bands to vermilion rim!
        const nr = clamp(dFront, 0.28, 1.0);
        // Ribbon cross-profile: 0 at top edge (hot inner edge), 1 at bottom edge (cooler outer red edge)
        const vProf = clamp((fv + 0.28) / 1.28, 0, 1);
        const leftBoost = clamp(-u / 52, -0.4, 0.9);
        const streak = Math.sin(vProf * 15.0 + u * 0.065) * 0.5 + 0.5;
        let density = 1.2 + vProf * 8.2 + (nr > 0.78 ? (nr - 0.78) * 16.0 : 0) - leftBoost * 2.8 - streak * 2.6;
        // Blinding platinum-white hot inner spine crossing diagonally across center!
        if (vProf < 0.26 && nr < 0.90) density = 0.2;
        else if (vProf > 0.78) density += 2.6;
        const isBlk = bVal < density;
        base[idx] = isBlk ? 2 : 1;
        if (isBlk && vProf < 0.72) {
          animIdx.push(idx);
          animAng.push(Math.atan2(fv, fu));
          animKind.push(1);
        }
        continue;
      }

      // Event horizon pure black void
      if (dCSq < R_EH_SQ) {
        const dC = Math.sqrt(dCSq);
        // Razor-thin glowing photon ring hugging upper-left inner rim
        if (dC > R_EH - 2.1 && dy < 2 && dx < 12 && bVal < 11) {
          base[idx] = 1;
        } else {
          base[idx] = 2;
        }
        continue;
      }

      // Gravitational lensing upper arch (tall glowing platinum-to-vermilion arc)
      const adyT = dy + 4.0;
      const dTopSq = dx * dx * 0.96 + adyT * adyT * 1.02;
      if (dy <= 5 && dTopSq <= 45.5 * 45.5) {
        const dA = Math.sqrt(dTopSq);
        const outerA = 41.5 + (dx < 0 ? 1.8 : 0.4) + (hash2(x >> 2, y >> 2) - 0.5) * 0.9;
        if (dA >= R_EH - 0.8 && dA <= outerA) {
          const outerE = outerA - dA;
          if (outerE < 2.3) {
            base[idx] = 2;
            continue;
          }
          const nr = clamp((dA - R_EH) / (outerA - R_EH), 0, 1);
          const ang = Math.atan2(adyT, dx);
          const wave = Math.sin(nr * 13.0 + ang * 2.5) * 0.5 + 0.5;
          // Crisp platinum inner photon ring -> striated golden/orange Bayer bands!
          let density = nr * 10.6 - (dx < 6 ? 1.8 : -0.4) - wave * 2.4;
          if (nr < 0.25) density = 0.0;
          else if (outerE < 4.6) density += 2.8;
          const isBlk = bVal < density;
          base[idx] = isBlk ? 2 : 1;
          if (!isBlk && nr > 0.30) {
            animIdx.push(idx);
            animAng.push(ang);
            animKind.push(2);
          }
          continue;
        }
      }

      // Lower gravitationally lensed rim
      const adyB = dy - 2.5;
      const dBotSq = dx * dx * 0.98 + adyB * adyB * 1.06;
      if (dy >= 0 && dBotSq <= 39.0 * 39.0) {
        const dA = Math.sqrt(dBotSq);
        const outerB = 36.8 + (hash2(x >> 2, y >> 2) - 0.5) * 0.8;
        if (dA >= R_EH - 0.8 && dA <= outerB) {
          const outerE = outerB - dA;
          if (outerE < 2.3) {
            base[idx] = 2;
            continue;
          }
          const nr = clamp((dA - R_EH) / (outerB - R_EH), 0, 1);
          let density = nr * 9.8 + 1.0;
          if (nr < 0.26) density = 0.4;
          base[idx] = bVal < density ? 2 : 1;
          continue;
        }
      }

      // Sweeping trailing back accretion loop behind upper-right horizon
      const ru = (dx - 16) * CT + (dy + 1) * ST;
      const rv = -(dx - 16) * ST + (dy + 1) * CT;
      const dTrailSq = (ru / 48.0) * (ru / 48.0) + (rv / 15.0) * (rv / 15.0);
      if (dx > 12 && v < 4 && dTrailSq >= 0.38 && dTrailSq <= 1.02) {
        const dT = Math.sqrt(dTrailSq);
        if ((1.02 - dT) * 18.0 < 2.2) {
          base[idx] = 2;
          continue;
        }
        const tr = clamp((dT - 0.62) / 0.40, 0, 1);
        const density = 5.4 + tr * 4.8 + Math.sin(tr * 15.0) * 2.0;
        base[idx] = bVal < density ? 2 : 1;
        continue;
      }

      // Back disk curve wrapping behind left edge
      const eu = u / 64.0;
      const ev = v / 14.5;
      const dEllSq = eu * eu + ev * ev;
      if (v < 2.0 && dEllSq >= 0.14 && dEllSq <= 1.0) {
        const dE = Math.sqrt(dEllSq);
        if ((1.0 - dE) * 16.0 < 2.1) {
          base[idx] = 2;
          continue;
        }
        const nr = clamp((dE - 0.37) / 0.63, 0, 1);
        base[idx] = bVal < (3.8 + nr * 5.8) ? 2 : 1;
      }
    }
  }

  const animCount = animIdx.length;
  const animIdxArr = new Int32Array(animIdx);
  const animAngArr = new Float32Array(animAng);
  const animKindArr = new Uint8Array(animKind);

  function drawFlare(cx, cy, rx, ry) {
    const icx = Math.round(cx), icy = Math.round(cy);
    for (let j = -ry - 2; j <= ry + 2; j++) {
      for (let i = -rx - 2; i <= rx + 2; i++) {
        const ax = Math.abs(i), ay = Math.abs(j);
        const s = ax / (rx + 1.8) + ay / (ry + 1.8);
        if (s <= 1.0 || (ay <= 1 && ax <= rx + 1) || (ax <= 1 && ay <= ry + 1)) {
          const px = icx + i, py = icy + j;
          if (px >= 2 && px < size - 2 && py >= 2 && py < size - 2) data[py * size + px] = BLACK;
        }
      }
    }
    for (let j = -ry; j <= ry; j++) {
      for (let i = -rx; i <= rx; i++) {
        const ax = Math.abs(i), ay = Math.abs(j);
        const core = ax / (rx * 0.62) + ay / (ry * 0.72);
        if (core <= 1.0 || (ay === 0 && ax <= rx) || (ax === 0 && ay <= ry)) {
          const px = icx + i, py = icy + j;
          if (px >= 2 && px < size - 2 && py >= 2 && py < size - 2) data[py * size + px] = WHITE;
        }
      }
    }
  }

  const specks = [
    [22, 46, 0],
    [134, 114, 20],
    [40, 126, 10],
    [122, 34, 30]
  ];

  function plot(x, y, col) {
    if (x >= 2 && x < size - 2 && y >= 2 && y < size - 2) data[y * size + x] = col;
  }

  return function(frame = 0) {
    const t = ((frame % 40) + 40) % 40;
    const phase = t * Math.PI / 20;

    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // Orbiting bright shimmer along disk bands
    const p2 = phase * 2.0;
    for (let k = 0; k < animCount; k++) {
      const kind = animKindArr[k];
      const idx = animIdxArr[k];
      if (kind === 1) {
        const da = Math.cos(animAngArr[k] - p2);
        if (da > 0.86) {
          const bVal = bayer[((idx / size) | 0) & 3][(idx % size) & 3];
          if (bVal < (da - 0.86) * 95) data[idx] = WHITE;
        }
      } else {
        const da = Math.cos(animAngArr[k] + phase);
        if (da > 0.80) {
          const bVal = bayer[((idx / size) | 0) & 3][(idx % size) & 3];
          if (bVal < (da - 0.80) * 58) data[idx] = BLACK;
        }
      }
    }

    // Two bright orbiting hotspots 180 deg apart
    for (let i = 0; i < 2; i++) {
      const a = phase + i * Math.PI;
      const sx = 52 * Math.cos(a);
      const sy = 9.0 * Math.sin(a);
      if (sy >= 0) {
        drawFlare(CX + CT * sx - ST * sy, CY + ST * sx + CT * sy, 7, 3);
      } else {
        drawFlare(CX + 33.5 * Math.cos(a - 0.22), CY + 33.5 * Math.sin(a - 0.22) - 4.0, 5, 5);
      }
    }

    for (let k = 0; k < specks.length; k++) {
      const [sx, sy, off] = specks[k];
      const dt = (t - off + 40) % 40;
      if (dt >= 2 && dt <= 6) {
        const r = dt <= 4 ? dt - 1 : 7 - dt;
        plot(sx, sy, BLACK); plot(sx - 1, sy, BLACK); plot(sx + 1, sy, BLACK);
        plot(sx, sy - 1, BLACK); plot(sx, sy + 1, BLACK); plot(sx, sy, WHITE);
        if (r >= 2) {
          plot(sx - 2, sy, WHITE); plot(sx + 2, sy, WHITE);
          plot(sx, sy - 2, WHITE); plot(sx, sy + 2, WHITE);
          plot(sx - 3, sy, BLACK); plot(sx + 3, sy, BLACK);
          plot(sx, sy - 3, BLACK); plot(sx, sy + 3, BLACK);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return blackhole_mono;
},
function(){
const fissure_mono = (() => {
  // 地割れ　12fps・46コマ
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

  // Asymmetric jagged main chasm seam matching 16bit ref silhouette
  const mainSeam = [
    [16, 108], [30, 102], [44, 106], [56, 86], [71, 78],
    [82, 72], [96, 62], [112, 54], [126, 38], [140, 26]
  ];

  const seamYTable = new Float32Array(size);
  for (let x = 0; x < size; x++) {
    let sy = mainSeam[mainSeam.length - 1][1];
    if (x <= mainSeam[0][0]) sy = mainSeam[0][1];
    else {
      for (let i = 0; i < mainSeam.length - 1; i++) {
        const a = mainSeam[i], b = mainSeam[i + 1];
        if (x <= b[0]) {
          sy = a[1] + (b[1] - a[1]) * ((x - a[0]) / (b[0] - a[0]));
          break;
        }
      }
    }
    seamYTable[x] = sy;
  }

  // Dramatic asymmetric rock-edge lip polygons (NO uniform caterpillar ticks!)
  // Upper rocky lip polygon (sunlit bevel edge above main seam)
  const upperLipPts = [
    [16, 107], [28, 96], [39, 94], [42, 72], [35, 48], [46, 54],
    [52, 74], [58, 72], [70, 56], [76, 62], [86, 54], [98, 42],
    [104, 48], [116, 34], [128, 26], [140, 25], [134, 34], [118, 49],
    [104, 60], [88, 69], [72, 79], [56, 88], [44, 107], [30, 104]
  ];

  // Lower rocky lip polygon (shaded undercut ledge below main seam)
  const lowerLipPts = [
    [16, 109], [30, 104], [44, 108], [56, 89], [72, 80], [88, 71],
    [104, 62], [118, 51], [134, 36], [140, 28], [136, 44], [124, 58],
    [114, 64], [124, 78], [118, 86], [104, 74], [98, 76], [86, 92],
    [76, 90], [64, 98], [54, 122], [46, 132], [42, 124], [46, 109],
    [32, 118], [22, 118]
  ];

  // Small thin jagged crack lines branching inside the rock plates
  // [ax, ay, bx, by, thick]
  const upperCracks = [
    [40, 86, 36, 52, 2.2],
    [60, 74, 71, 60, 2.0],
    [92, 60, 100, 46, 2.0],
    [112, 48, 127, 30, 1.8]
  ];
  const lowerCracks = [
    [52, 102, 47, 128, 2.2],
    [68, 88, 82, 84, 1.8],
    [100, 68, 119, 82, 2.2],
    [36, 109, 25, 114, 1.8]
  ];

  function pointInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  function polyMargin(px, py, pts) {
    let minD2 = 1e9;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const ax = pts[j][0], ay = pts[j][1];
      const dx = pts[i][0] - ax, dy = pts[i][1] - ay;
      const lenSq = dx * dx + dy * dy || 1;
      const t = clamp(((px - ax) * dx + (py - ay) * dy) / lenSq, 0, 1);
      const ex = px - (ax + dx * t);
      const ey = py - (ay + dy * t);
      const d2 = ex * ex + ey * ey;
      if (d2 < minD2) minD2 = d2;
    }
    return Math.sqrt(minD2);
  }

  function crackHit(px, py, segs) {
    for (let i = 0; i < segs.length; i++) {
      const [ax, ay, bx, by, w] = segs[i];
      const pad = w + 1;
      if (px < Math.min(ax, bx) - pad || px > Math.max(ax, bx) + pad) continue;
      if (py < Math.min(ay, by) - pad || py > Math.max(ay, by) + pad) continue;
      const dx = bx - ax, dy = by - ay;
      const lenSq = dx * dx + dy * dy || 1;
      const t = clamp(((px - ax) * dx + (py - ay) * dy) / lenSq, 0, 1);
      const ex = px - (ax + dx * t);
      const ey = py - (ay + dy * t);
      if (ex * ex + ey * ey <= w * w) return true;
    }
    return false;
  }

  // Tight bbox baking for upper & lower rock lips (~8ms total!)
  const upperLayer = new Uint8Array(size * size);
  const lowerLayer = new Uint8Array(size * size);

  function bakeSlab(pts, cracks, outArr, isUpper) {
    let minX = 999, maxX = -1, minY = 999, maxY = -1;
    for (const [x, y] of pts) {
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (y < minY) minY = y; if (y > maxY) maxY = y;
    }
    const x0 = Math.max(4, minX - 1), x1 = Math.min(size - 5, maxX + 1);
    const y0 = Math.max(4, minY - 1), y1 = Math.min(size - 5, maxY + 1);
    for (let y = y0; y <= y1; y++) {
      const bRow = bayer[y & 3];
      for (let x = x0; x <= x1; x++) {
        if (!pointInPoly(x, y, pts)) continue;
        const m = polyMargin(x, y, pts);
        const idx = y * size + x;
        if (m < 2.2) {
          outArr[idx] = 2;
          continue;
        }
        if (crackHit(x, y, cracks)) {
          outArr[idx] = 2;
          continue;
        }
        const sy = seamYTable[x];
        const distSeam = isUpper ? (sy - y) : (y - sy);
        const facet = hash2(x >> 2, y >> 2);
        // Sunlit lip bevel edge outside a crisp deep black central chasm shadow!
        let density = isUpper
          ? (distSeam < 3.0 ? 1.8 : (distSeam < 6.0 ? 0.4 : 2.6 + (facet > 0.55 ? -1.8 : 1.4)))
          : (distSeam < 2.8 ? 2.2 : (distSeam < 5.6 ? 0.8 : 4.2 + (facet > 0.58 ? -2.0 : 1.8)));
        outArr[idx] = bRow[x & 3] < density ? 2 : 1;
      }
    }
  }

  bakeSlab(upperLipPts, upperCracks, upperLayer, true);
  bakeSlab(lowerLipPts, lowerCracks, lowerLayer, false);

  function drawPebble(cx, cy, r) {
    if (r < 1.6) return;
    const ir = Math.ceil(r + 1);
    const ix0 = Math.round(cx), iy0 = Math.round(cy);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        const px = ix0 + dx, py = iy0 + dy;
        if (px < 2 || px >= size - 2 || py < 2 || py >= size - 2) continue;
        const d2 = dx * dx * 0.9 + dy * dy * 1.15;
        if (d2 > r * r) continue;
        const d = Math.sqrt(d2);
        if (d > r - 2.0) data[py * size + px] = BLACK;
        else if (dx + dy < -r * 0.1) data[py * size + px] = WHITE;
        else data[py * size + px] = bayer[py & 3][px & 3] < 6.0 ? BLACK : WHITE;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = ((frame % 46) + 46) % 46;
    const crack = pulse(t, 1, 15, 19, 42);
    const maxGap = 11.5 * crack;

    data.fill(0);

    // Split rock lips cleanly along main jagged seam
    for (let x = 15; x <= 141; x++) {
      const sy = seamYTable[x];
      const weight = Math.max(0, 1.0 - Math.abs(x - 76) / 56.0);
      const half = Math.round(maxGap * weight * weight + (weight > 0.12 ? 2.0 * crack : 0));

      // Solid dark chasm inside gap even at rest (clear deep earth split!)
      const halfSeam = Math.max(2, half);
      const yTop = Math.round(sy - halfSeam);
      const yBot = Math.round(sy + halfSeam);
      for (let y = yTop; y <= yBot; y++) {
        if (y >= 6 && y < size - 6) {
          const mid = Math.abs(y - sy);
          data[y * size + x] = (half > 5 && mid < 2 && ((x + y) % 13 === 0)) ? WHITE : BLACK;
        }
      }

      // Upper lip shifted upward, lower lip shifted downward
      for (let y = 20; y <= 136; y++) {
        const uv = upperLayer[y * size + x];
        if (uv) {
          const ty = y - half;
          if (ty >= 6 && ty < size - 6) data[ty * size + x] = uv === 2 ? BLACK : WHITE;
        }
        const lv = lowerLayer[y * size + x];
        if (lv) {
          const ty = y + half;
          if (ty >= 6 && ty < size - 6) data[ty * size + x] = lv === 2 ? BLACK : WHITE;
        }
      }
    }

    // Three tumbling faceted pebbles dropping into the wide central fissure
    const drops = [
      [58, 80, 4],
      [96, 54, 9],
      [78, 66, 16]
    ];
    for (const [px, py, at] of drops) {
      const step = (t - at) / 11;
      if (step >= 0 && step < 0.88) {
        drawPebble(px + step * 4.5, py + step * step * 21.0 + step * 4.0, 6.4 * (1 - step * 0.62));
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return fissure_mono;
}
]);
