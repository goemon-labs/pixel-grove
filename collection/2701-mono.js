window.pixelBatch("2701-mono",[
function(){
const espresso_shot_mono = (() => {
  // エスプレッソ　12fps・48コマ
  const S = 152;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const base = new Uint8Array(S * S); // 0 empty, 1 white, 2 black
  const cupMask = new Uint8Array(S * S);
  const steamBuf = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  const cx = 68, rimY = 70, rx = 42, ry = 17.5, botY = 135;
  const liqRx = 33, liqRy = 13.0;

  function px(buf, x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) buf[yi * S + xi] = v;
  }

  // Thick white porcelain demitasse cup + right handle
  for (let y = 40; y <= botY + 3; y++) {
    for (let x = 20; x <= 136; x++) {
      const idx = y * S + x;
      const dx = x - cx;

      // Handle on right
      const hx = cx + 39, hy = rimY + 29;
      const hdx = x - hx, hdy = y - hy;
      const dOut = (hdx / 20.5) * (hdx / 20.5) + (hdy / 20.0) * (hdy / 20.0);
      const dIn = ((hdx - 1) / 9.8) * ((hdx - 1) / 9.8) + (hdy / 10.6) * (hdy / 10.6);
      if (hdx > -8 && dOut <= 1.0 && dIn >= 1.0) {
        cupMask[idx] = 1;
        let dens = 0;
        if (hdy < -8) dens = 0;
        else if (hdy > 8 || hdx > 13.5) dens = 9.5;
        else if (dIn < 1.38) dens = 5.0;
        else if (hdy > 2) dens = 3.2;
        if (dOut > 0.78 || dIn < 1.22) base[idx] = 2;
        else base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }

      // Stout porcelain foot ring
      if (y >= botY - 9 && y <= botY) {
        const v = (y - (botY - 9)) / 9;
        const hw = 24 - v * 2.2;
        const dSide = hw - Math.abs(dx);
        if (dSide >= 0) {
          cupMask[idx] = 1;
          if (dSide < 2.6 || y >= botY - 2.6) base[idx] = 2;
          else {
            const u = dx / hw;
            const dens = u < -0.3 ? 1.0 : (u > 0.42 ? 8.8 : 4.2);
            base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
          }
          continue;
        }
      }

      // Rounded thick-walled belly
      if (y >= rimY && y <= botY - 6) {
        const v = (y - rimY) / (botY - 6 - rimY);
        const curve = Math.pow(Math.max(0, 1 - Math.pow(v, 2.3)), 0.48);
        const hw = 24 + (rx - 24) * curve;
        const dSide = hw - Math.abs(dx);
        if (dSide >= 0) {
          cupMask[idx] = 1;
          const u = dx / hw;
          if (dSide < 2.8 || y > botY - 8.6) {
            base[idx] = 2;
          } else {
            let dens = 0.0;
            if (u > 0.68 || v > 0.84) dens = 7.8;
            else if (u > 0.40) dens = 4.2;
            else if (u > 0.08) dens = 1.6;
            // Subtle engraved shadow line under rim lip
            if (v > 0.13 && v < 0.18 && Math.abs(u) < 0.85) dens = Math.max(dens, u < -0.1 ? 3.5 : 6.5);
            // Crisp glossy white porcelain reflection stripe
            if (u > -0.66 && u < -0.38 && v > 0.22 && v < 0.72) dens = 0;
            if (u > 0.56 && u < 0.65 && v > 0.28 && v < 0.64) dens = 1.0;
            base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
          }
          continue;
        }
      }

      // Thick porcelain rim ellipse
      const nx = dx / rx, ny = (y - rimY) / ry;
      const d2 = nx * nx + ny * ny;
      if (d2 <= 1.0 && d2 >= 0.60) {
        cupMask[idx] = 1;
        if (d2 > 0.90 || (d2 < 0.65 && d2 >= 0.60)) base[idx] = 2;
        else if (d2 >= 0.76) {
          const dens = (ny > 0.35 && nx > 0.28) ? 3.2 : (nx > 0.58 ? 2.6 : 0.0);
          base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        } else {
          const dens = ny < 0 ? 5.6 : 2.2;
          base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    out.set(base);

    // Rich dark espresso with golden tiger-striped crema swirl
    const glintX = -0.30 + Math.sin(p) * 0.22;
    const glintY = 0.08 + Math.cos(p * 2) * 0.12;
    const y0 = Math.floor(rimY - liqRy), y1 = Math.ceil(rimY + liqRy);
    const x0 = Math.floor(cx - liqRx), x1 = Math.ceil(cx + liqRx);
    for (let y = y0; y <= y1; y++) {
      const ny = (y - rimY) / liqRy;
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / liqRx;
        const r2 = nx * nx + ny * ny;
        if (r2 > 1.0) continue;
        const r = Math.sqrt(r2);
        const swirl = Math.sin(r * 11.0 + Math.atan2(ny, nx) * 2.0 + Math.sin(p) * 0.6);
        let dens = 8.4;
        if (r > 0.87) dens = 14.2;
        else if (r > 0.72) dens = swirl > 0.3 ? 9.5 : 12.2;
        else if (swirl > 0.48) dens = 4.6;
        else if (swirl < -0.55) dens = 12.0;
        else if (nx > 0.28 && ny < -0.1) dens = 10.2;
        if (ny < -0.66 && r > 0.62) dens = 14.0;
        const gx = (nx - glintX) / 0.28;
        const gy = (ny - glintY) / 0.24;
        const gd = gx * gx + gy * gy;
        if (gd < 1.0 && r < 0.78) dens = gd < 0.44 ? 0.0 : 2.6;
        out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // Crisp curling white steam ribbon + delicate secondary puff
    steamBuf.fill(0);
    const prog = t / N;
    for (let i = 0; i <= 54; i++) {
      const s = i / 54;
      const py = rimY - 12 - s * 46;
      const wave = Math.sin(s * Math.PI * 2.4 - prog * Math.PI * 2) * (7.2 + s * 4.5);
      const sx = cx - 2 + wave;
      const rad = (s < 0.14 || s > 0.85) ? 2.1 : 3.4;
      const ri = Math.ceil(rad);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rad * rad) px(steamBuf, Math.round(sx + dx), Math.round(py + dy), 1);
        }
      }
    }
    const puffP = ((t + 20) % N) / N;
    if (puffP > 0.08 && puffP < 0.88) {
      const puffY = rimY - 18 - puffP * 34;
      const puffX = cx + 16 + Math.sin(puffP * Math.PI * 2) * 5.0;
      const pr = puffP < 0.3 || puffP > 0.7 ? 2.2 : 3.2;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx + dy * dy <= pr * pr) px(steamBuf, Math.round(puffX + dx), Math.round(puffY + dy), 1);
        }
      }
    }
    // Paint steam with crisp 2px ink contour
    for (let y = 8; y < rimY - 6; y++) {
      const row = y * S;
      for (let x = 22; x < 120; x++) {
        const i = row + x;
        if (steamBuf[i]) {
          out[i] = 1;
        } else if (out[i] === 0 && (
          steamBuf[i - 1] || steamBuf[i + 1] || steamBuf[i - S] || steamBuf[i + S] ||
          steamBuf[i - 2] || steamBuf[i + 2] || steamBuf[i - S * 2] || steamBuf[i + S * 2] ||
          steamBuf[i - S - 1] || steamBuf[i - S + 1] || steamBuf[i + S - 1] || steamBuf[i + S + 1]
        )) {
          out[i] = 2;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return espresso_shot_mono;
},
function(){
const latte_art_cup_mono = (() => {
  // ラテアート　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const base = new Uint8Array(S * S);
  const steamBuf = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  const cx = 69, rimY = 74, rx = 51, ry = 23.5, botY = 136;
  const liqRx = 43, liqRy = 18.6;

  function px(buf, x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) buf[yi * S + xi] = v;
  }

  // Wide-mouth pale sage ceramic cup with rounded handle
  for (let y = 46; y <= botY + 2; y++) {
    for (let x = 14; x <= 146; x++) {
      const idx = y * S + x;
      const dx = x - cx;

      // Ear handle on right
      const hx = cx + 47, hy = rimY + 26;
      const hdx = x - hx, hdy = y - hy;
      const dOut = (hdx / 18.5) * (hdx / 18.5) + (hdy / 18.0) * (hdy / 18.0);
      const dIn = ((hdx - 0.6) / 8.5) * ((hdx - 0.6) / 8.5) + (hdy / 9.2) * (hdy / 9.2);
      if (hdx > -6 && dOut <= 1.0 && dIn >= 1.0) {
        if (dOut > 0.78 || dIn < 1.24) base[idx] = 2;
        else {
          const dens = hdy < -6 ? 1.5 : (hdy > 7 || hdx > 12 ? 9.8 : (dIn < 1.48 ? 6.2 : 3.8));
          base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        }
      }

      // Low foot ring
      if (y >= botY - 8 && y <= botY) {
        const v = (y - (botY - 8)) / 8;
        const hw = 25 - v * 1.2;
        const dSide = hw - Math.abs(dx);
        if (dSide >= 0) {
          if (dSide < 2.6 || y >= botY - 2.6) base[idx] = 2;
          else {
            const u = dx / hw;
            base[idx] = bayer[y & 3][x & 3] < (u < -0.25 ? 2.5 : (u > 0.4 ? 9.5 : 5.8)) ? 2 : 1;
          }
          continue;
        }
      }

      // Wide rounded bowl body (sage ceramic mid-light engraved tone)
      if (y >= rimY && y <= botY - 5) {
        const v = (y - rimY) / (botY - 5 - rimY);
        const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.0)));
        const hw = 25 + (rx - 25) * curve;
        const dSide = hw - Math.abs(dx);
        if (dSide >= 0) {
          const u = dx / hw;
          if (dSide < 2.8 || y > botY - 7.8) base[idx] = 2;
          else {
            let dens = 4.2;
            if (u < -0.52) dens = 2.0;
            else if (u < 0.08) dens = 4.2;
            else if (u < 0.50) dens = 6.8;
            else dens = 9.8;
            if (v > 0.84) dens = Math.max(dens, 9.6);
            if (u > -0.68 && u < -0.44 && v > 0.22 && v < 0.68) dens = 0.0; // ceramic glaze sheen
            // Subtle horizontal wheel-thrown pottery grooves
            if (((y + 1) % 7) === 0 && dens > 1 && dens < 9) dens += 1.1;
            base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
          }
          continue;
        }
      }

      // Rim ellipse
      const nx = dx / rx, ny = (y - rimY) / ry;
      const d2 = nx * nx + ny * ny;
      if (d2 <= 1.0 && d2 >= 0.66) {
        if (d2 > 0.92 || (d2 < 0.71 && d2 >= 0.66)) base[idx] = 2;
        else if (d2 >= 0.78) {
          const dens = nx > 0.52 ? 4.2 : (ny > 0.35 && nx > 0.25 ? 3.5 : 0.0);
          base[idx] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        } else {
          base[idx] = bayer[y & 3][x & 3] < (ny < 0 ? 6.4 : 2.8) ? 2 : 1;
        }
      }
    }
  }

  const pairs = [
    { vy: 0.36, w: 0.30, h: 0.14 },
    { vy: 0.12, w: 0.44, h: 0.16 },
    { vy: -0.14, w: 0.40, h: 0.16 },
    { vy: -0.38, w: 0.26, h: 0.14 }
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    const sway = Math.sin(p) * 0.05;
    out.set(base);

    // Rich caramel latte surface + crisp pure-white rosetta leaf latte art
    const y0 = Math.floor(rimY - liqRy), y1 = Math.ceil(rimY + liqRy);
    const x0 = Math.floor(cx - liqRx), x1 = Math.ceil(cx + liqRx);
    for (let y = y0; y <= y1; y++) {
      const v = (y - rimY) / liqRy;
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / liqRx;
        const r2 = u * u + v * v;
        if (r2 > 1.0) continue;
        const r = Math.sqrt(r2);

        let isArt = false;
        let isGap = false;
        let uu = u - sway * (0.5 - v);
        if (r2 < 0.78) {
          if (Math.abs(uu) < 0.045 && v > -0.56 && v < 0.62) isArt = true;
          if (!isArt) {
            for (let k = 0; k < 4; k++) {
              const lf = pairs[k];
              const dy = (v - lf.vy) + Math.abs(uu) * 0.34;
              const dxL = (uu + lf.w * 0.56) / (lf.w * 0.48);
              const dxR = (uu - lf.w * 0.56) / (lf.w * 0.48);
              const dL = dxL * dxL + (dy / (lf.h * 0.72)) * (dy / (lf.h * 0.72));
              const dR = dxR * dxR + (dy / (lf.h * 0.72)) * (dy / (lf.h * 0.72));
              if (dL < 0.86 || dR < 0.86) { isArt = true; break; }
              if (dL < 1.32 || dR < 1.32) isGap = true;
            }
          }
          if (!isArt) {
            const hx = uu / 0.16, hy = (v + 0.56) / 0.15;
            if (hx * hx + hy * hy < 0.90) isArt = true;
          }
        }

        if (isArt) {
          const isTip = ((uu / 0.16) * (uu / 0.16) + ((v + 0.56) / 0.15) * ((v + 0.56) / 0.15)) < 0.90;
          const crease = Math.abs(uu) < 0.018 && !isTip;
          out[row + x] = crease ? (bayer[y & 3][x & 3] < 6.0 ? 2 : 1) : 1;
        } else {
          const ripple = Math.sin(r * 10 - p) * 0.04;
          let dens = isGap ? 11.4 : 9.4;
          if (r > 0.88 || (v < -0.7 && r > 0.65)) dens = 13.0;
          else if (!isGap && r + ripple < 0.66 && u < 0.2) dens = 7.6;
          out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        }
      }
    }

    // Two gentle steam wisps unwinding upward
    steamBuf.fill(0);
    for (let k = 0; k < 2; k++) {
      const shift = (t / N + k * 0.5) % 1;
      const py0 = rimY - 16 - shift * 34;
      const px0 = cx + (k === 0 ? -16 : 14);
      for (let i = 0; i <= 26; i++) {
        const s = i / 26;
        const py = py0 - s * 22;
        if (py < 11) continue;
        const sx = px0 + Math.sin(s * 3.8 + shift * Math.PI * 2 + k * 2) * 6.5;
        const rad = (s < 0.18 || s > 0.82) ? 1.8 : 2.9;
        const ri = Math.ceil(rad);
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy <= rad * rad) px(steamBuf, Math.round(sx + dx), Math.round(py + dy), 1);
          }
        }
      }
    }
    for (let y = 8; y < rimY - 8; y++) {
      const row = y * S;
      for (let x = 22; x < 120; x++) {
        const i = row + x;
        if (steamBuf[i]) out[i] = 1;
        else if (out[i] === 0 && (
          steamBuf[i - 1] || steamBuf[i + 1] || steamBuf[i - S] || steamBuf[i + S] ||
          steamBuf[i - 2] || steamBuf[i + 2] || steamBuf[i - S * 2] || steamBuf[i + S * 2] ||
          steamBuf[i - S - 1] || steamBuf[i - S + 1] || steamBuf[i + S - 1] || steamBuf[i + S + 1]
        )) out[i] = 2;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return latte_art_cup_mono;
},
function(){
const matcha_latte_mono = (() => {
  // 抹茶ラテ　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const cx = 78, topY = 29, botY = 138, liqTop = 46, ry = 16.5;
  const out = new Uint8Array(S * S);

  function halfW(y) {
    const v = Math.max(0, Math.min(1, (y - topY) / (botY - topY)));
    return 44 + Math.sin(v * Math.PI) * 8.4 - v * 7.2;
  }

  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) out[yi * S + xi] = v;
  }

  function drawIceCube(icx, icy, sz, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const hs = sz * 0.5;
    const lim = Math.ceil(sz * 0.78);
    for (let dy = -lim; dy <= lim; dy++) {
      for (let dx = -lim; dx <= lim; dx++) {
        const rx = dx * c + dy * s;
        const ry2 = -dx * s + dy * c;
        if (Math.abs(rx) > hs || Math.abs(ry2) > hs) continue;
        if (Math.abs(rx) > hs - 2.2 && Math.abs(ry2) > hs - 2.2) continue;
        const x = Math.round(icx + dx), y = Math.round(icy + dy);
        if (Math.abs(rx) > hs - 2.0 || Math.abs(ry2) > hs - 2.0) {
          px(x, y, 2);
        } else {
          const lit = rx < 1.5 && ry2 < 2.2;
          const dens = lit ? 0.0 : (rx > hs - 4.0 || ry2 > hs - 4.0 ? 5.6 : 2.6);
          px(x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
        }
      }
    }
  }

  const hwTop = halfW(topY);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    out.fill(0);

    // 1. Back rim glass ellipse
    for (let y = Math.floor(topY - ry); y <= Math.ceil(topY + 4); y++) {
      const ny = (y - topY) / ry;
      for (let x = Math.floor(cx - hwTop); x <= Math.ceil(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && ny <= 0.15) {
          if (d > 0.87) out[y * S + x] = 2;
          else if (d > 0.72) out[y * S + x] = 1;
          else out[y * S + x] = bayer[y & 3][x & 3] < 2.4 ? 2 : 1;
        }
      }
    }

    // 2. Rounded tumbler body with two-layer milk & matcha + swirling marble seam
    for (let y = topY; y <= botY + 9; y++) {
      const hw = halfW(Math.min(botY, y));
      const row = y * S;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 4.0 + 9.0 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        const edgeSide = hw - Math.abs(x - cx);
        if (edgeSide < 2.8 || y > botArc - 2.8) { out[row + x] = 2; continue; }
        // Thick clear glass base
        if (y > botArc - 10.5) {
          const dens = y > botArc - 5.8 ? 6.8 : (u < -0.25 && u > -0.7 ? 0.0 : 2.6);
          out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
          continue;
        }
        // Glass side wall rim
        if (Math.abs(u) > 0.89) {
          out[row + x] = u < 0 ? 1 : (bayer[y & 3][x & 3] < 4.4 ? 2 : 1);
          continue;
        }
        const wave = Math.sin(u * 3.8 + p) * 2.0;
        if (y < liqTop + wave * 0.4) {
          out[row + x] = bayer[y & 3][x & 3] < (u > 0.5 ? 4.2 : 1.0) ? 2 : 1;
          continue;
        }
        const splitY = 90.0 + Math.sin(u * 3.6 + p) * 5.2 + Math.cos(u * 6.2 - p) * 2.5;
        let dens = 0;
        if (y > splitY + 6.5) {
          // Creamy white milk bottom layer
          dens = u < -0.4 ? 0.0 : (u < 0.25 ? 0.9 : (u < 0.65 ? 2.4 : 4.2));
          if (y > botArc - 14.0) dens += 1.2;
        } else if (y > splitY - 6.0) {
          // Marbled blending boundary
          const mix = (y - (splitY - 6.0)) / 12.5;
          dens = (1 - mix) * 9.8 + mix * 1.4 + Math.sin(u * 9 + y * 0.4) * 1.4;
        } else {
          // Vibrant rich matcha green top layer
          dens = u < -0.45 ? 7.2 : (u < 0.25 ? 9.6 : 11.6);
          if (y < liqTop + 9) dens -= 1.8;
        }
        out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // 3. Matcha top liquid ellipse
    const hwL = halfW(liqTop) - 4.6;
    for (let y = Math.floor(liqTop - 13.5); y <= Math.ceil(liqTop + 13.5); y++) {
      const ny = (y - liqTop) / 13.2;
      const row = y * S;
      for (let x = Math.floor(cx - hwL); x <= Math.ceil(cx + hwL); x++) {
        const nx = (x - cx) / hwL;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        let dens = 7.4;
        if (d > 0.85) dens = 12.2;
        else if (nx < -0.15 && ny < 0.25) dens = 4.2;
        else if (nx > 0.35) dens = 9.5;
        out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // 4. Two bobbing clear ice cubes
    drawIceCube(cx - 14.5, liqTop - 1.5 + Math.sin(p) * 3.0, 20, 0.24 + Math.sin(p) * 0.08);
    drawIceCube(cx + 14.5, liqTop + 2.2 + Math.cos(p + 0.8) * 3.2, 20, -0.22 + Math.cos(p) * 0.08);

    // 5. Crisp front glass rim lip
    for (let y = Math.floor(topY - ry); y <= Math.ceil(topY + ry + 2); y++) {
      const ny = (y - topY) / ry;
      const row = y * S;
      for (let x = Math.floor(cx - hwTop); x <= Math.ceil(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.76 && (ny >= -0.04 || d >= 0.90)) {
          if (d > 0.93 || (d < 0.80 && ny > 0.1)) out[row + x] = 2;
          else out[row + x] = 1;
        }
      }
    }

    // 6. Signature white glass specular bars + base glint
    for (let y = topY + 14; y <= botY - 16; y++) {
      const hw = halfW(y);
      const lx = Math.round(cx - hw * 0.69);
      out[y * S + lx] = 1;
      out[y * S + lx + 1] = 1;
      if (y % 9 !== 0 && y < botY - 32) out[y * S + lx + 2] = 1;
      if (y > topY + 24 && y < botY - 26 && (y & 1) === 0) {
        const rx2 = Math.round(cx + hw * 0.74);
        out[y * S + rx2] = 1;
      }
    }
    for (let x = cx - 20; x <= cx - 4; x++) {
      out[(botY - 6) * S + x] = 1;
      out[(botY - 5) * S + x] = 1;
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return matcha_latte_mono;
},
function(){
const iced_coffee_mono = (() => {
  // アイスコーヒー　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const cx = 78, topY = 39, botY = 144, liqY = 50, ry = 11.8;
  const out = new Uint8Array(S * S);

  function halfW(y) {
    const v = Math.max(0, Math.min(1, (y - topY) / (botY - topY)));
    return 34.5 - v * 5.8;
  }

  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) out[yi * S + xi] = v;
  }

  function drawStraw(yStart, yEnd, submerged) {
    for (let y = yStart; y <= yEnd; y++) {
      const sx = cx + 18.5 - (y - 14) * 0.24;
      for (let w = -4; w <= 4; w++) {
        const x = Math.round(sx + w);
        if (Math.abs(w) === 4) {
          px(x, y, 2);
        } else if (submerged) {
          px(x, y, w === -1 ? (bayer[y & 3][x & 3] < 6 ? 2 : 1) : 2);
        } else {
          // Black straw with crisp white highlight edge so it reads cleanly
          const isGlint = (w === -1 || w === -2) && y > 16;
          px(x, y, isGlint ? 1 : 2);
        }
      }
    }
    if (!submerged) {
      const sx = cx + 18.5;
      for (let w = -3; w <= 3; w++) px(Math.round(sx + w), yStart - 1, 2);
    }
  }

  function drawIce(icx, icy, sz, ang, submerged) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const hs = sz * 0.5;
    const lim = Math.ceil(sz * 0.78);
    for (let dy = -lim; dy <= lim; dy++) {
      for (let dx = -lim; dx <= lim; dx++) {
        const rx = dx * c + dy * s;
        const ry2 = -dx * s + dy * c;
        if (Math.abs(rx) > hs || Math.abs(ry2) > hs) continue;
        if (Math.abs(rx) > hs - 2.0 && Math.abs(ry2) > hs - 2.0) continue;
        const x = Math.round(icx + dx), y = Math.round(icy + dy);
        if (Math.abs(rx) > hs - 1.9 || Math.abs(ry2) > hs - 1.9) {
          px(x, y, 2);
        } else {
          const lit = rx < 1.2 && ry2 < 1.6;
          const dens = submerged ? (lit ? 2.8 : 7.8) : (lit ? 0.0 : (rx > hs - 3.6 || ry2 > hs - 3.6 ? 5.2 : 2.2));
          px(x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
        }
      }
    }
  }

  const hwTop = halfW(topY);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    out.fill(0);

    // 1. Upper black straw behind lip
    drawStraw(14, liqY + 4, false);

    // 2. Back rim
    for (let y = Math.floor(topY - ry); y <= Math.ceil(topY + 2); y++) {
      const ny = (y - topY) / ry;
      for (let x = Math.floor(cx - hwTop); x <= Math.ceil(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && ny <= 0.1) {
          out[y * S + x] = d > 0.87 ? 2 : (d > 0.72 ? 1 : (bayer[y & 3][x & 3] < 2.2 ? 2 : 1));
        }
      }
    }

    // 3. Tall glass tumbler & rich dark engraved iced coffee
    for (let y = topY; y <= botY + 6; y++) {
      const hw = halfW(Math.min(botY, y));
      const row = y * S;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 3.0 + 5.5 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        const edgeSide = hw - Math.abs(x - cx);
        if (edgeSide < 2.8 || y > botArc - 2.8) { out[row + x] = 2; continue; }
        if (y > botArc - 9.8) {
          const dens = y > botArc - 5.2 ? 6.6 : (u < -0.2 ? 0.0 : 2.8);
          out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
          continue;
        }
        if (Math.abs(u) > 0.87) {
          out[row + x] = u < 0 ? 1 : (bayer[y & 3][x & 3] < 4.5 ? 2 : 1);
          continue;
        }
        if (y < liqY) {
          out[row + x] = bayer[y & 3][x & 3] < (u > 0.45 ? 3.5 : 0.8) ? 2 : 1;
          continue;
        }
        // Rich dark coffee (never solid black slab: engraved 8.5..13.8 density + amber glow left)
        let dens = 11.4;
        if (u > 0.45 || y > botArc - 16) dens = 13.2;
        else if (u < -0.45 && y < botArc - 22) dens = 7.0;
        if (u < -0.58 && y > liqY + 16 && y < botArc - 26) dens = 4.6;
        if ((y & 3) === 0 && u < 0.2 && dens > 10) dens -= 1.0;
        out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // 4. Submerged straw
    drawStraw(liqY + 2, botY - 19, true);

    // 5. Three bobbing ice cubes
    drawIce(cx - 11.5, 65 + Math.sin(p) * 2.5, 18, 0.25 + Math.sin(p) * 0.08, false);
    drawIce(cx + 7.2, 57 + Math.cos(p + 1.0) * 2.8, 18, -0.30 + Math.cos(p) * 0.08, false);
    drawIce(cx - 2.2, 88 + Math.sin(p + 2.2) * 2.2, 18, 0.14 - Math.sin(p) * 0.06, true);

    // 6. Coffee surface meniscus rim
    const hwL = halfW(liqY) - 4.0;
    for (let y = Math.floor(liqY - 8.5); y <= Math.ceil(liqY + 8.5); y++) {
      const ny = (y - liqY) / 8.2;
      const row = y * S;
      for (let x = Math.floor(cx - hwL); x <= Math.ceil(cx + hwL); x++) {
        const nx = (x - cx) / hwL;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d > 0.72) out[row + x] = ny < 0 ? 2 : 1;
      }
    }

    // 7. Upper straw cleanly over liquid edge
    drawStraw(14, liqY + 2, false);

    // 8. Front rim lip
    for (let y = Math.floor(topY - ry); y <= Math.ceil(topY + ry + 2); y++) {
      const ny = (y - topY) / ry;
      const row = y * S;
      for (let x = Math.floor(cx - hwTop); x <= Math.ceil(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.74 && (ny >= -0.05 || d >= 0.89)) {
          out[row + x] = (d > 0.93 || (d < 0.79 && ny > 0.1)) ? 2 : 1;
        }
      }
    }

    // 9. Crisp vertical white glass specular bar
    for (let y = topY + 12; y <= botY - 16; y++) {
      const hw = halfW(y);
      const lx = Math.round(cx - hw * 0.67);
      out[y * S + lx] = 1;
      out[y * S + lx + 1] = 1;
      if (y % 7 !== 0 && y < botY - 28) out[y * S + lx + 2] = 1;
    }

    // 10. Single sliding clear droplet on right front glass wall
    const dp = ((t + 16) % N) / N;
    const dy = 56 + dp * 72;
    const dhw = halfW(dy);
    const dx = Math.round(cx + dhw * 0.50);
    const idy = Math.round(dy);
    for (let oy = -4; oy <= 5; oy++) {
      for (let ox = -3; ox <= 3; ox++) {
        const d = (ox / 2.6) * (ox / 2.6) + ((oy - 0.5) / 3.8) * ((oy - 0.5) / 3.8);
        if (d <= 1.0) px(dx + ox, idy + oy, (d > 0.58 || (ox > 1 && oy > 0)) ? 2 : 1);
      }
    }
    if (dp > 0.08) { px(dx, idy - 7, 1); px(dx + 1, idy - 7, 2); }
    if (dp > 0.16) { px(dx, idy - 12, 1); }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return iced_coffee_mono;
},
function(){
const cold_brew_bottle_mono = (() => {
  // コールドブリュー　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const cx = 78, liqBase = 67;
  const out = new Uint8Array(S * S);

  function bottleHalfW(y) {
    if (y < 30) return 13.5;
    if (y < 50) return 12.6 + (y - 30) * 0.14;
    if (y < 78) {
      const u = (y - 50) / 28;
      return 15.4 + (1 - Math.pow(1 - u, 2.2)) * 24.8;
    }
    if (y <= 132) {
      const u = (y - 78) / 54;
      return 40.2 + Math.sin(u * Math.PI) * 3.0 - u * 1.7;
    }
    return Math.max(0, 38.5 - (y - 132) * 4.6);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    out.fill(0);

    // 1. Glass bottle body & amber-to-deep-roast coffee gradient
    for (let y = 30; y <= 141; y++) {
      const hw = bottleHalfW(y);
      if (hw < 2) continue;
      const row = y * S;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = 136.5 + 6.8 * Math.sqrt(Math.max(0, 1 - u * u * 0.92));
        if (y > botArc) continue;
        const edgeSide = hw - Math.abs(x - cx);
        if (edgeSide < 2.8 || y > botArc - 2.8) { out[row + x] = 2; continue; }
        // Thick clear glass base
        if (y > botArc - 9.2) {
          const dens = y > botArc - 4.4 ? 6.6 : (u < -0.2 ? 0.0 : 2.6);
          out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
          continue;
        }
        // Glass side wall rim
        if (Math.abs(u) > 0.87) {
          out[row + x] = u < 0 ? 1 : (bayer[y & 3][x & 3] < 4.5 ? 2 : 1);
          continue;
        }
        // Upper clear glass neck
        const wave = Math.sin(u * 4.2 + p) * 2.4;
        if (y < liqBase + wave) {
          const dens = u < -0.4 ? 0.0 : (y < 50 && Math.abs(u) > 0.62 ? 5.2 : (u > 0.35 ? 3.0 : 0.9));
          out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
          continue;
        }
        // Coffee meniscus bright lip
        if (y < liqBase + wave + 3.8) {
          out[row + x] = (y < liqBase + wave + 1.8) ? 2 : 1;
          continue;
        }
        // Translucent amber top grading to dark cold-brew bottom
        const depth = Math.max(0, Math.min(1, (y - (liqBase + wave)) / (botArc - 9 - liqBase)));
        let dens = 4.6 + depth * 8.6 + (u > 0.35 ? 1.8 : (u < -0.35 ? -1.4 : 0));
        if (depth > 0.78) dens = Math.max(dens, 12.2);
        out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // 2. Rolled glass neck lip collar under cap
    for (let y = 30; y <= 37; y++) {
      const hw = 16.2;
      const row = y * S;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        const edge = Math.abs(x - cx) > hw - 2.4 || y === 37 || y === 36;
        out[row + x] = edge ? 2 : (bayer[y & 3][x & 3] < (u < -0.15 ? 0.0 : (u > 0.45 ? 4.8 : 1.8)) ? 2 : 1);
      }
    }

    // 3. Sleek black stopper cap with crisp highlight strip
    for (let y = 14; y <= 30; y++) {
      const hw = y < 17 ? 12.4 + (y - 14) * 0.8 : 14.8;
      const row = y * S;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        if (y < 17 || y > 28 || Math.abs(x - cx) > hw - 2.4) {
          out[row + x] = 2;
        } else {
          // Glossy black stopper with bold white vertical reflection
          const dens = (u > -0.64 && u < -0.26) ? 1.4 : (u < 0.15 ? 11.2 : 14.2);
          out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        }
      }
    }

    // 4. Smoothly gliding curved glass specular bar + drifting shoulder glare
    const sweep = Math.sin(p) * 0.11;
    for (let y = 52; y <= 124; y++) {
      const hw = bottleHalfW(y);
      const lx = Math.round(cx - hw * (0.64 + sweep * (y < 92 ? 1.2 : 0.4)));
      const row = y * S;
      out[row + lx] = 1;
      out[row + lx + 1] = 1;
      if (y > 58 && y < 96) out[row + lx + 2] = 1;
      if (y > 65 && y < 116 && (y & 1) === 0) {
        out[row + Math.round(cx + hw * 0.72)] = 1;
      }
    }
    const sx0 = cx - 20 + Math.round(Math.sin(p) * 4.5);
    const sy0 = 67;
    for (let dy = -2; dy <= 4; dy++) {
      for (let dx = -3; dx <= 5; dx++) {
        const d = (dx / 4.2) * (dx / 4.2) + (dy / 3.0) * (dy / 3.0);
        if (d <= 1.0) out[(sy0 + dy) * S + (sx0 + dx)] = 1;
      }
    }
    for (let x = cx - 24; x <= cx - 8; x++) {
      out[129 * S + x] = 1;
      out[130 * S + x] = 1;
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cold_brew_bottle_mono;
},
function(){
const cafe_mocha_mono = (() => {
  // カフェモカ　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const cx = 71, topY = 65, botY = 142, ry = 11.6;
  const base = new Uint8Array(S * S);
  const steamBuf = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function halfW(y) {
    const v = Math.max(0, Math.min(1, (y - topY) / (botY - topY)));
    return 39.0 - v * 6.5;
  }

  function px(buf, x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) buf[yi * S + xi] = v;
  }

  // Static heat-resistant glass mug + handle + chocolate/milk layers
  for (let y = 55; y <= botY + 7; y++) {
    const row = y * S;
    for (let x = 25; x <= 140; x++) {
      // Clear glass handle on right
      const hx = cx + 38, hy = 99;
      const hdx = x - hx, hdy = y - hy;
      const dOut = (hdx / 18.6) * (hdx / 18.6) + (hdy / 20.2) * (hdy / 20.2);
      const dIn = ((hdx - 1) / 9.2) * ((hdx - 1) / 9.2) + (hdy / 11.2) * (hdy / 11.2);
      if (hdx > -6 && dOut <= 1.0 && dIn >= 1.0) {
        if (dOut > 0.78 || dIn < 1.25) base[row + x] = 2;
        else {
          const dens = hdy < -9 ? 0.0 : (hdy > 8 || hdx > 13 ? 7.2 : (dIn < 1.45 ? 3.2 : 0.8));
          base[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        }
      }
    }
  }
  for (let y = topY; y <= botY + 6; y++) {
    const hw = halfW(Math.min(botY, y));
    const row = y * S;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const u = (x - cx) / hw;
      const botArc = botY - 3.2 + 6.0 * Math.sqrt(Math.max(0, 1 - u * u));
      if (y > botArc) continue;
      if (hw - Math.abs(x - cx) < 2.8 || y > botArc - 2.8) { base[row + x] = 2; continue; }
      if (y > botArc - 8.8) {
        const dens = y > botArc - 4.2 ? 6.4 : (u < -0.25 ? 0.0 : 2.8);
        base[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        continue;
      }
      if (Math.abs(u) > 0.87) {
        base[row + x] = u < 0 ? 1 : (bayer[y & 3][x & 3] < 4.5 ? 2 : 1);
        continue;
      }
      // Rich layered dark chocolate -> warm mocha -> pale milk
      const wave = Math.sin(u * 4.5) * 3.0;
      const yy = y + wave;
      let dens = 12.2;
      if (yy > 115) dens = u < -0.45 ? 11.2 : 13.6;
      else if (yy > 95) dens = u < -0.35 ? 8.2 : 10.6;
      else if (yy > 80) dens = u < -0.25 ? 1.8 : 3.8;
      else dens = u < -0.25 ? 5.6 : 8.0;
      base[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
    }
  }
  // Front glass rim lip
  const hwTop = halfW(topY);
  for (let y = Math.floor(topY - ry); y <= Math.ceil(topY + ry + 2); y++) {
    const ny = (y - topY) / ry;
    const row = y * S;
    for (let x = Math.floor(cx - hwTop); x <= Math.ceil(cx + hwTop); x++) {
      const nx = (x - cx) / hwTop;
      const d = nx * nx + ny * ny;
      if (d <= 1.0 && d >= 0.74 && (ny >= -0.05 || d >= 0.89)) {
        base[row + x] = (d > 0.93 || (d < 0.79 && ny > 0.1)) ? 2 : 1;
      }
    }
  }
  // Crisp white vertical glass highlight
  for (let y = topY + 12; y <= botY - 16; y++) {
    const hw = halfW(y);
    const lx = Math.round(cx - hw * 0.68);
    base[y * S + lx] = 1;
    base[y * S + lx + 1] = 1;
    if (y % 7 !== 0 && y < botY - 28) base[y * S + lx + 2] = 1;
  }

  // Whipped cream dome static base (drawn over glass rim with crisp ink edges)
  const tiers = [
    { y: 63.5, rx: 35.0, ry: 11.8 },
    { y: 54.0, rx: 28.0, ry: 10.4 },
    { y: 45.5, rx: 20.4, ry: 9.4 },
    { y: 38.0, rx: 12.4, ry: 7.4 }
  ];
  for (let ti = 0; ti < tiers.length; ti++) {
    const tr = tiers[ti];
    for (let y = Math.floor(tr.y - tr.ry); y <= Math.ceil(tr.y + tr.ry); y++) {
      const ny = (y - tr.y) / tr.ry;
      const row = y * S;
      for (let x = Math.floor(cx - tr.rx); x <= Math.ceil(cx + tr.rx); x++) {
        const nx = (x - cx) / tr.rx;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        if (d > 0.82 && (ny > -0.25 || ti > 0)) {
          base[row + x] = 2;
        } else if (d > 0.82) {
          base[row + x] = 2;
        } else {
          const ruffle = Math.sin(nx * 9.0 + ny * 3.0);
          let dens = 0.4;
          if (ny > 0.42 || nx > 0.56) dens = 5.4;
          else if (nx > 0.20 || ny > 0.18) dens = 2.2;
          else if (nx < -0.25 && ny < 0.05) dens = 0.0;
          if (ruffle < -0.68 && d > 0.35) dens = Math.max(dens, 6.2);
          base[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        }
      }
    }
  }
  // Cute swirl tip peak
  for (let dy = -3; dy <= 5; dy++) {
    for (let dx = -3; dx <= 5; dx++) {
      const rx2 = (dx - 1) / 3.8, ry2 = dy / 4.2;
      const d = rx2 * rx2 + ry2 * ry2;
      if (d <= 1.0 && dx > -3 + dy * 0.2) base[(30 + dy) * S + (cx + 2 + dx)] = d > 0.55 ? 2 : 1;
    }
  }
  // Cocoa powder dusting specks
  const specks = [
    [-13, 56], [-4, 50], [7, 54], [15, 58], [-19, 61], [-7, 41],
    [4, 43], [11, 47], [-11, 46], [0, 58], [2, 35], [-2, 52],
    [9, 62], [-15, 51], [6, 39], [-3, 38]
  ];
  for (const [dx, py] of specks) {
    base[py * S + cx + dx] = 2;
    base[py * S + cx + dx + 1] = 2;
    base[(py + 1) * S + cx + dx] = 2;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    out.set(base);

    // Moving glossy white glint on whipped cream peak
    const gx = cx - 4 + Math.round(Math.sin(p) * 7.5);
    const gy = 43 + Math.round(Math.cos(p * 2) * 2.0);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx + dy * dy <= 7) px(out, gx + dx, gy + dy, 1);
      }
    }
    // Crisp tiny sparkle cross next to peak
    if ((t % 24) < 14) {
      const spx = cx + 18, spy = 29;
      for (let k = -3; k <= 3; k++) { px(out, spx + k, spy, 2); px(out, spx, spy + k, 2); }
      px(out, spx, spy, 1);
    }

    // Thin curling steam rising from glass rim beside cream
    steamBuf.fill(0);
    const prog = t / N;
    for (let i = 0; i <= 38; i++) {
      const s = i / 38;
      const py = 54 - s * 36;
      if (py < 12) continue;
      const sx = cx - 33 + Math.sin(s * 5.2 - prog * Math.PI * 2) * 4.8;
      const rad = (s < 0.14 || s > 0.86) ? 1.7 : 2.6;
      const ri = Math.ceil(rad);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rad * rad) px(steamBuf, Math.round(sx + dx), Math.round(py + dy), 1);
        }
      }
    }
    for (let y = 8; y < 58; y++) {
      const row = y * S;
      for (let x = 20; x < 62; x++) {
        const i = row + x;
        if (steamBuf[i]) out[i] = 1;
        else if (out[i] === 0 && (
          steamBuf[i - 1] || steamBuf[i + 1] || steamBuf[i - S] || steamBuf[i + S] ||
          steamBuf[i - 2] || steamBuf[i + 2] || steamBuf[i - S * 2] || steamBuf[i + S * 2] ||
          steamBuf[i - S - 1] || steamBuf[i - S + 1] || steamBuf[i + S - 1] || steamBuf[i + S + 1]
        )) out[i] = 2;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cafe_mocha_mono;
},
function(){
const iced_chai_latte_mono = (() => {
  // アイスチャイ　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const cx = 74, topY = 43, botY = 139, liqY = 56, ry = 13.5;
  const out = new Uint8Array(S * S);

  function halfW(y) {
    const v = Math.max(0, Math.min(1, (y - topY) / (botY - topY)));
    return 39.0 - v * 6.0;
  }

  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) out[yi * S + xi] = v;
  }

  function drawIce(icx, icy, sz, ang, submerged) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const hs = sz * 0.5;
    const lim = Math.ceil(sz * 0.78);
    for (let dy = -lim; dy <= lim; dy++) {
      for (let dx = -lim; dx <= lim; dx++) {
        const rx = dx * c + dy * s;
        const ry2 = -dx * s + dy * c;
        if (Math.abs(rx) > hs || Math.abs(ry2) > hs) continue;
        if (Math.abs(rx) > hs - 2.0 && Math.abs(ry2) > hs - 2.0) continue;
        const x = Math.round(icx + dx), y = Math.round(icy + dy);
        if (Math.abs(rx) > hs - 1.9 || Math.abs(ry2) > hs - 1.9) px(x, y, 2);
        else {
          const lit = rx < 1.2 && ry2 < 1.6;
          const dens = submerged ? (lit ? 1.8 : 5.4) : (lit ? 0.0 : (rx > hs - 3.6 || ry2 > hs - 3.6 ? 4.8 : 2.0));
          px(x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
        }
      }
    }
  }

  function drawCinnamon(p, sEnd) {
    const tilt = Math.sin(p) * 0.03;
    for (let s = 0; s <= sEnd; s++) {
      const cxS = 106.5 - s * (0.38 + tilt);
      const cyS = 19.0 + s * 0.86;
      const inDrink = cyS > liqY;
      for (let w = -5; w <= 5; w++) {
        const x = Math.round(cxS + w), y = Math.round(cyS);
        if (Math.abs(w) === 5) px(x, y, 2);
        else {
          let dens = w < -1 ? 4.6 : (w < 2 ? 8.8 : 12.2);
          if (inDrink) dens += 2.0;
          if ((s % 8 === 1 || s % 8 === 2) && !inDrink && w < 2) dens = 13.0; // bark ridge lines
          px(x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
        }
      }
    }
    // Spiral rolled cross-section cap at top tip
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = (dx / 5.0) * (dx / 5.0) + (dy / 3.0) * (dy / 3.0);
        if (d <= 1.0) {
          const x = Math.round(106.5 + dx), y = Math.round(18.5 + dy);
          px(x, y, (d > 0.72 || d < 0.25) ? 2 : 1);
        }
      }
    }
  }

  const hwTop = halfW(topY);
  const specks = [
    [-18, -2], [-7, 4], [4, -4], [11, 2], [-13, 5], [0, 0], [18, -2], [-2, -6], [9, 5], [-9, -3]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    out.fill(0);

    // 1. Back rim wall
    for (let y = Math.floor(topY - ry); y <= Math.ceil(topY + 2); y++) {
      const ny = (y - topY) / ry;
      for (let x = Math.floor(cx - hwTop); x <= Math.ceil(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && ny <= 0.1) out[y * S + x] = d > 0.87 ? 2 : (d > 0.72 ? 1 : (bayer[y & 3][x & 3] < 2.2 ? 2 : 1));
      }
    }

    // 2. Cinnamon stick behind front lip
    drawCinnamon(p, 70);

    // 3. Glass tumbler & warm cinnamon chai milk tea
    for (let y = topY; y <= botY + 7; y++) {
      const hw = halfW(Math.min(botY, y));
      const row = y * S;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 3.2 + 6.5 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        if (hw - Math.abs(x - cx) < 2.8 || y > botArc - 2.8) { out[row + x] = 2; continue; }
        if (y > botArc - 9.0) {
          const dens = y > botArc - 4.4 ? 6.4 : (u < -0.2 ? 0.0 : 2.8);
          out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
          continue;
        }
        if (Math.abs(u) > 0.87) {
          out[row + x] = u < 0 ? 1 : (bayer[y & 3][x & 3] < 4.5 ? 2 : 1);
          continue;
        }
        if (y < liqY) {
          out[row + x] = bayer[y & 3][x & 3] < (u > 0.45 ? 3.5 : 0.8) ? 2 : 1;
          continue;
        }
        let dens = 5.4;
        if (u > 0.45 || y > botArc - 17) dens = 8.4;
        else if (u < -0.40) dens = 3.2;
        if (y < liqY + 11 && u < 0.25) dens = 1.6;
        if (Math.sin(y * 0.22 + u * 3.2) > 0.72 && u < 0.2 && y > 76 && y < 122) dens = 9.0; // spice swirl
        out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // 4. Two bobbing ice cubes
    drawIce(cx - 12.0, 65 + Math.sin(p) * 3.2, 18, 0.2 + Math.sin(p) * 0.08, false);
    drawIce(cx + 6.5, 85 + Math.cos(p + 0.9) * 2.8, 18, -0.26 + Math.cos(p) * 0.07, true);

    // 5. Chai liquid surface ellipse & floating fine spice specks
    const hwL = halfW(liqY) - 4.0;
    for (let y = Math.floor(liqY - 10.5); y <= Math.ceil(liqY + 10.5); y++) {
      const ny = (y - liqY) / 10.0;
      const row = y * S;
      for (let x = Math.floor(cx - hwL); x <= Math.ceil(cx + hwL); x++) {
        const nx = (x - cx) / hwL;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        let dens = 3.8;
        if (d > 0.83) dens = 9.5;
        else if (nx < -0.15) dens = 1.4;
        out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }
    for (let i = 0; i < specks.length; i++) {
      const [sx, sy] = specks[i];
      const dx = Math.round(cx + sx + Math.sin(p + i * 1.1) * 2.0);
      const dy = Math.round(liqY + sy + Math.cos(p + i * 0.8) * 1.0);
      px(dx, dy, 2); px(dx + 1, dy, 2); px(dx, dy + 1, 2);
    }

    // 6. Redraw exposed upper cinnamon stick cleanly above surface
    drawCinnamon(p, 41);

    // 7. Front rim lip
    for (let y = Math.floor(topY - ry); y <= Math.ceil(topY + ry + 2); y++) {
      const ny = (y - topY) / ry;
      const row = y * S;
      for (let x = Math.floor(cx - hwTop); x <= Math.ceil(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.74 && (ny >= -0.05 || d >= 0.89)) {
          out[row + x] = (d > 0.93 || (d < 0.79 && ny > 0.1)) ? 2 : 1;
        }
      }
    }

    // 8. Vertical white glass highlight
    for (let y = topY + 13; y <= botY - 17; y++) {
      const hw = halfW(y);
      const lx = Math.round(cx - hw * 0.68);
      out[y * S + lx] = 1;
      out[y * S + lx + 1] = 1;
      if (y % 7 !== 0 && y < botY - 30) out[y * S + lx + 2] = 1;
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return iced_chai_latte_mono;
},
function(){
const hot_cocoa_mug_mono = (() => {
  // ホットココア　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const cx = 69, rimY = 69, rx = 45.5, ry = 18.8, botY = 136;
  const liqRx = 38.0, liqRy = 14.8;
  const base = new Uint8Array(S * S);
  const steamBuf = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(buf, x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) buf[yi * S + xi] = v;
  }

  // Round reddish-brown ceramic mug (mid-dark woodcut shading + cream band)
  for (let y = 44; y <= botY + 7; y++) {
    const row = y * S;
    for (let x = 18; x <= 146; x++) {
      const hx = cx + 44, hy = rimY + 33;
      const hdx = x - hx, hdy = y - hy;
      const dOut = (hdx / 20.5) * (hdx / 20.5) + (hdy / 22.8) * (hdy / 22.8);
      const dIn = ((hdx - 1) / 9.8) * ((hdx - 1) / 9.8) + (hdy / 12.0) * (hdy / 12.0);
      if (hdx > -6 && dOut <= 1.0 && dIn >= 1.0) {
        if (dOut > 0.78 || dIn < 1.24) base[row + x] = 2;
        else {
          const dens = hdy < -11 ? 2.0 : (hdy < -4 ? 5.2 : (hdy > 9 || hdx > 14 ? 11.4 : 8.2));
          base[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        }
      }
    }
  }
  for (let y = rimY; y <= botY + 6; y++) {
    const v = Math.min(1, (y - rimY) / (botY - rimY));
    const belly = Math.sin(Math.pow(v, 0.85) * Math.PI) * 4.8;
    const taper = Math.pow(Math.max(0, 1 - Math.pow(v, 3.0)), 0.35);
    const hw = (rx + belly) * (0.72 + 0.28 * taper);
    const row = y * S;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const u = (x - cx) / hw;
      const botArc = botY - 4.0 + 6.8 * Math.sqrt(Math.max(0, 1 - u * u));
      if (y > botArc) continue;
      if (hw - Math.abs(x - cx) < 2.9 || y > botArc - 2.9) { base[row + x] = 2; continue; }
      let dens = 7.4;
      if (u < -0.52) dens = 5.2;
      else if (u < 0.12) dens = 7.4;
      else if (u < 0.55) dens = 9.8;
      else dens = 12.2;
      if (y > botArc - 7.5) dens = 12.6;
      // Glazed vertical highlight streak
      if (u > -0.68 && u < -0.44 && v > 0.18 && v < 0.72) dens = 0.0;
      // Cream clay decorative band below rim
      if (v > 0.13 && v < 0.19 && Math.abs(u) < 0.84) dens = u < 0 ? 1.8 : 4.6;
      base[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
    }
  }
  for (let y = Math.floor(rimY - ry - 2); y <= Math.ceil(rimY + ry + 2); y++) {
    const ny = (y - rimY) / ry;
    const row = y * S;
    for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
      const nx = (x - cx) / rx;
      const d = nx * nx + ny * ny;
      if (d <= 1.0 && d >= 0.62) {
        if (d > 0.91 || (d < 0.67 && d >= 0.62)) base[row + x] = 2;
        else if (d >= 0.76) {
          const dens = (ny > 0.35 && nx > 0.3) ? 6.2 : (nx > 0.55 ? 7.2 : 0.8);
          base[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        } else {
          base[row + x] = bayer[y & 3][x & 3] < (ny < 0 ? 10.6 : 5.4) ? 2 : 1;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const waveR = (t / N) * 0.9;
    out.set(base);

    // Rich dark cocoa surface with expanding concentric sheen ripples
    for (let y = Math.floor(rimY - liqRy); y <= Math.ceil(rimY + liqRy); y++) {
      const ny = (y - rimY) / liqRy;
      const row = y * S;
      for (let x = Math.floor(cx - liqRx); x <= Math.ceil(cx + liqRx); x++) {
        const nx = (x - cx) / liqRx;
        const r2 = nx * nx + ny * ny;
        if (r2 > 1.0) continue;
        const r = Math.sqrt(r2);
        let dens = 11.4;
        if (r > 0.86 || ny < -0.58) dens = 13.8;
        else if (nx < -0.18 && ny < 0.32) dens = 9.4;
        if (Math.abs(r - waveR * 0.82) < 0.08 && r < 0.74) dens = 2.0;
        else if (Math.abs(r - ((waveR + 0.5) % 1) * 0.82) < 0.06 && r < 0.64) dens = 4.6;
        if (nx > -0.55 && nx < -0.25 && ny > 0.08 && ny < 0.38) dens = 0.0;
        out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // Two gentle sweet rising steam ribbons
    steamBuf.fill(0);
    for (let k = 0; k < 2; k++) {
      const phase = (t / N + k * 0.5) % 1;
      const by0 = rimY - 12 - k * 4;
      const bx0 = cx + (k === 0 ? -17 : 16);
      for (let i = 0; i <= 42; i++) {
        const s = i / 42;
        const py = by0 - s * 42;
        if (py < 11) continue;
        const sx = bx0 + Math.sin(s * 4.5 - phase * Math.PI * 2 + k) * 5.8;
        const rad = (s < 0.14 || s > 0.86) ? 1.8 : 2.9;
        const ri = Math.ceil(rad);
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy <= rad * rad) px(steamBuf, Math.round(sx + dx), Math.round(py + dy), 1);
          }
        }
      }
    }
    for (let y = 8; y < rimY - 6; y++) {
      const row = y * S;
      for (let x = 22; x < 120; x++) {
        const i = row + x;
        if (steamBuf[i]) out[i] = 1;
        else if (out[i] === 0 && (
          steamBuf[i - 1] || steamBuf[i + 1] || steamBuf[i - S] || steamBuf[i + S] ||
          steamBuf[i - 2] || steamBuf[i + 2] || steamBuf[i - S * 2] || steamBuf[i + S * 2] ||
          steamBuf[i - S - 1] || steamBuf[i - S + 1] || steamBuf[i + S - 1] || steamBuf[i + S + 1]
        )) out[i] = 2;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hot_cocoa_mug_mono;
},
function(){
const marshmallow_cocoa_mono = (() => {
  // マシュマロココア　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const cx = 68, rimY = 70, rx = 45.5, ry = 19.0, botY = 136;
  const liqRx = 38.0, liqRy = 14.8;
  const base = new Uint8Array(S * S);
  const steamBuf = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(buf, x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) buf[yi * S + xi] = v;
  }

  // Light cream ceramic mug with subtle lower band
  for (let y = 44; y <= botY + 7; y++) {
    const row = y * S;
    for (let x = 18; x <= 146; x++) {
      const hx = cx + 44, hy = rimY + 31;
      const hdx = x - hx, hdy = y - hy;
      const dOut = (hdx / 19.8) * (hdx / 19.8) + (hdy / 22.0) * (hdy / 22.0);
      const dIn = ((hdx - 1) / 9.5) * ((hdx - 1) / 9.5) + (hdy / 11.6) * (hdy / 11.6);
      if (hdx > -6 && dOut <= 1.0 && dIn >= 1.0) {
        if (dOut > 0.78 || dIn < 1.24) base[row + x] = 2;
        else {
          const dens = hdy < -9 ? 0.0 : (hdy > 8 || hdx > 13 ? 8.8 : 2.6);
          base[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        }
      }
    }
  }
  for (let y = rimY; y <= botY + 6; y++) {
    const v = Math.min(1, (y - rimY) / (botY - rimY));
    const belly = Math.sin(Math.pow(v, 0.85) * Math.PI) * 3.6;
    const taper = Math.pow(Math.max(0, 1 - Math.pow(v, 3.0)), 0.35);
    const hw = (rx + belly) * (0.74 + 0.26 * taper);
    const row = y * S;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const u = (x - cx) / hw;
      const botArc = botY - 4.0 + 6.4 * Math.sqrt(Math.max(0, 1 - u * u));
      if (y > botArc) continue;
      if (hw - Math.abs(x - cx) < 2.8 || y > botArc - 2.8) { base[row + x] = 2; continue; }
      let dens = 1.6;
      if (u < -0.52) dens = 0.0;
      else if (u < 0.14) dens = 1.6;
      else if (u < 0.56) dens = 4.6;
      else dens = 8.4;
      if (y > botArc - 6.8) dens = 9.0;
      if (u > -0.68 && u < -0.44 && v > 0.18 && v < 0.72) dens = 0.0;
      if (v > 0.70 && v < 0.80) dens = u < 0 ? 5.6 : 9.4; // cute lower accent band
      base[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
    }
  }
  for (let y = Math.floor(rimY - ry - 2); y <= Math.ceil(rimY + ry + 2); y++) {
    const ny = (y - rimY) / ry;
    const row = y * S;
    for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
      const nx = (x - cx) / rx;
      const d = nx * nx + ny * ny;
      if (d <= 1.0 && d >= 0.62) {
        if (d > 0.91 || (d < 0.67 && d >= 0.62)) base[row + x] = 2;
        else if (d >= 0.76) {
          const dens = (ny > 0.35 && nx > 0.3) ? 4.2 : (nx > 0.55 ? 4.2 : 0.0);
          base[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        } else base[row + x] = bayer[y & 3][x & 3] < (ny < 0 ? 6.5 : 2.6) ? 2 : 1;
      }
    }
  }

  function drawMarshmallow(mx, my) {
    const hw = 10.2, hh = 7.2;
    for (let dy = -10; dy <= 10; dy++) {
      for (let dx = -13; dx <= 13; dx++) {
        const rx2 = dx / hw, ry2 = dy / hh;
        const d = rx2 * rx2 + ry2 * ry2;
        if (d > 1.38) continue;
        const x = Math.round(mx + dx), y = Math.round(my + dy);
        if (d > 0.85) { px(out, x, y, 2); continue; }
        let dens = 0.0;
        if (dy > 2.4) dens = 4.6;
        else if (dx > 4.8 || dy > 0.5) dens = 1.6;
        px(out, x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
      }
    }
    // Delicate cylindrical crease line separating flat top from side
    for (let dx = -5; dx <= 4; dx++) {
      const y = Math.round(my + 0.8 - (dx * dx) * 0.02);
      if ((dx & 1) === 0) px(out, Math.round(mx + dx), y, 2);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    out.set(base);

    // Rich dark cocoa surface
    for (let y = Math.floor(rimY - liqRy); y <= Math.ceil(rimY + liqRy); y++) {
      const ny = (y - rimY) / liqRy;
      const row = y * S;
      for (let x = Math.floor(cx - liqRx); x <= Math.ceil(cx + liqRx); x++) {
        const nx = (x - cx) / liqRx;
        const r2 = nx * nx + ny * ny;
        if (r2 > 1.0) continue;
        let dens = 11.4;
        if (r2 > 0.72 || ny < -0.58) dens = 13.8;
        else if (nx < -0.15) dens = 9.4;
        out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // Three pure-white marshmallows bobbing sequentially
    drawMarshmallow(cx - 15.2, rimY - 4.8 + Math.sin(p) * 3.0);
    drawMarshmallow(cx + 14.2, rimY - 3.2 + Math.sin(p + 2.1) * 3.0);
    drawMarshmallow(cx + 0.0, rimY + 4.0 + Math.sin(p + 4.2) * 3.0);

    // Thin curling steam rising from between marshmallows
    steamBuf.fill(0);
    const prog = t / N;
    for (let i = 0; i <= 38; i++) {
      const s = i / 38;
      const py = rimY - 17 - s * 38;
      if (py < 11) continue;
      const sx = cx - 4 + Math.sin(s * 5.0 - prog * Math.PI * 2) * 5.2;
      const rad = (s < 0.14 || s > 0.85) ? 1.8 : 2.8;
      const ri = Math.ceil(rad);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rad * rad) px(steamBuf, Math.round(sx + dx), Math.round(py + dy), 1);
        }
      }
    }
    for (let y = 8; y < rimY - 10; y++) {
      const row = y * S;
      for (let x = 28; x < 108; x++) {
        const i = row + x;
        if (steamBuf[i]) out[i] = 1;
        else if (out[i] === 0 && (
          steamBuf[i - 1] || steamBuf[i + 1] || steamBuf[i - S] || steamBuf[i + S] ||
          steamBuf[i - 2] || steamBuf[i + 2] || steamBuf[i - S * 2] || steamBuf[i + S * 2] ||
          steamBuf[i - S - 1] || steamBuf[i - S + 1] || steamBuf[i + S - 1] || steamBuf[i + S + 1]
        )) out[i] = 2;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return marshmallow_cocoa_mono;
},
function(){
const genmaicha_cup_mono = (() => {
  // 玄米茶　12fps・48コマ
  const S = 152;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const cx = 76, rimY = 67, rx = 42.0, ry = 17.4, botY = 136;
  const liqRx = 34.0, liqRy = 13.8;
  const base = new Uint8Array(S * S);
  const steamBuf = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(buf, x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) buf[yi * S + xi] = v;
  }

  // Handleless rustic ribbed pottery yunomi
  for (let y = 46; y <= botY; y++) {
    const row = y * S;
    for (let x = 28; x <= 124; x++) {
      const dx = x - cx;
      // Foot ring (koudai)
      if (y >= botY - 9 && y <= botY) {
        const hw = 28.0 - (y - (botY - 9)) * 0.8;
        const dSide = hw - Math.abs(dx);
        if (dSide >= 0) {
          if (dSide < 2.6 || y >= botY - 2.6) base[row + x] = 2;
          else {
            const u = dx / hw;
            base[row + x] = bayer[y & 3][x & 3] < (u < -0.25 ? 6.2 : 10.6) ? 2 : 1;
          }
          continue;
        }
      }
      // Ribbed stoneware body
      if (y >= rimY && y <= botY - 6) {
        const v = (y - rimY) / (botY - 6 - rimY);
        const rib = Math.sin(v * Math.PI * 10.0);
        const hw = 42.0 - v * 8.4 + rib * 0.85;
        const dSide = hw - Math.abs(dx);
        if (dSide >= 0) {
          if (dSide < 2.8 || y > botY - 8.4) base[row + x] = 2;
          else {
            const u = dx / hw;
            let dens = 5.4;
            if (u < -0.52) dens = 2.8;
            else if (u < 0.12) dens = 5.4;
            else if (u < 0.55) dens = 8.4;
            else dens = 11.2;
            if (rib > 0.35 && u < 0.45) dens -= 1.6;
            else if (rib < -0.35) dens += 2.2;
            if (v > 0.86) dens = 11.6;
            if (((x * 13 + y * 29) % 53) === 0 && Math.abs(u) < 0.72) dens = 13.5; // clay iron speck
            if (u > -0.66 && u < -0.48 && v > 0.18 && v < 0.65) dens = 0.0;
            base[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
          }
          continue;
        }
      }
      // Thick hand-thrown ceramic rim ellipse
      const nx = dx / rx, ny = (y - rimY) / ry;
      const d = nx * nx + ny * ny;
      if (d <= 1.0 && d >= 0.60) {
        if (d > 0.90 || (d < 0.66 && d >= 0.60)) base[row + x] = 2;
        else if (d >= 0.74) {
          const dens = nx > 0.52 ? 5.6 : (ny > 0.35 && nx > 0.25 ? 4.2 : 0.4);
          base[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        } else base[row + x] = bayer[y & 3][x & 3] < (ny < 0 ? 8.2 : 3.8) ? 2 : 1;
      }
    }
  }

  const grains = [
    { rad: 0.48, a0: 0.2, pop: false },
    { rad: 0.35, a0: 1.5, pop: true },
    { rad: 0.58, a0: 2.7, pop: false },
    { rad: 0.44, a0: 3.9, pop: false },
    { rad: 0.28, a0: 4.8, pop: true },
    { rad: 0.62, a0: 5.5, pop: false }
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    out.set(base);

    // Clear yellow-green genmaicha tea surface (airy light-mid stipple)
    for (let y = Math.floor(rimY - liqRy); y <= Math.ceil(rimY + liqRy); y++) {
      const ny = (y - rimY) / liqRy;
      const row = y * S;
      for (let x = Math.floor(cx - liqRx); x <= Math.ceil(cx + liqRx); x++) {
        const nx = (x - cx) / liqRx;
        const r2 = nx * nx + ny * ny;
        if (r2 > 1.0) continue;
        let dens = 4.6;
        if (r2 > 0.76 || ny < -0.55) dens = 7.8;
        else if (nx < -0.2 && ny < 0.28) dens = 2.4;
        if (nx > -0.55 && nx < -0.22 && ny > 0.0 && ny < 0.3) dens = 0.0;
        out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // Orbiting toasted brown rice grains & popped white rice
    for (let i = 0; i < grains.length; i++) {
      const g = grains[i];
      const ang = g.a0 + p * 0.45;
      const gx = Math.round(cx + Math.cos(ang) * liqRx * g.rad);
      const gy = Math.round(rimY + Math.sin(ang) * liqRy * g.rad);
      if (g.pop) {
        // Plump popped flower-like white grain with black outline
        for (let dy = -4; dy <= 4; dy++) {
          for (let dx = -5; dx <= 5; dx++) {
            const d = (dx / 4.2) * (dx / 4.2) + (dy / 3.2) * (dy / 3.2);
            if (d <= 1.25) px(out, gx + dx, gy + dy, d > 0.65 ? 2 : 1);
          }
        }
      } else {
        // Roasted brown rice grain
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -4; dx <= 4; dx++) {
            const d = (dx / 3.8) * (dx / 3.8) + (dy / 2.2) * (dy / 2.2);
            if (d <= 1.0) px(out, gx + dx, gy + dy, (d > 0.42 || dy > 0) ? 2 : 1);
          }
        }
      }
    }

    // Delicate tapering rising steam curl
    steamBuf.fill(0);
    const prog = t / N;
    for (let i = 0; i <= 38; i++) {
      const s = i / 38;
      if (s > 0.78 && (i % 4 === 1)) continue;
      const py = rimY - 12 - s * 44;
      if (py < 11) continue;
      const sx = cx - 2 + Math.sin(s * 5.2 - prog * Math.PI * 2) * 6.2;
      const rad = s > 0.65 ? 1.7 : 2.6;
      const ri = Math.ceil(rad);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rad * rad) px(steamBuf, Math.round(sx + dx), Math.round(py + dy), 1);
        }
      }
    }
    for (let y = 8; y < rimY - 6; y++) {
      const row = y * S;
      for (let x = 40; x < 112; x++) {
        const i = row + x;
        if (steamBuf[i]) out[i] = 1;
        else if (out[i] === 0 && (
          steamBuf[i - 1] || steamBuf[i + 1] || steamBuf[i - S] || steamBuf[i + S] ||
          steamBuf[i - 2] || steamBuf[i + 2] || steamBuf[i - S * 2] || steamBuf[i + S * 2] ||
          steamBuf[i - S - 1] || steamBuf[i - S + 1] || steamBuf[i + S - 1] || steamBuf[i + S + 1]
        )) out[i] = 2;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return genmaicha_cup_mono;
}
]);
