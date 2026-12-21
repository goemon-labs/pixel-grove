window.pixelBatch("2711-mono",[
function(){
const kyusu_green_tea_mono = (() => {
  // 急須の緑茶　12fps・48コマ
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

  const cx = 71, cy = 96;
  const base = new Uint8Array(S * S);
  const steamBuf = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(buf, x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) buf[yi * S + xi] = v;
  }

  // Helper to stamp a clean solid 2px ink contour around shape mask
  const shape = new Uint8Array(S * S);
  const fill = new Uint8Array(S * S);

  function drawFilled(x, y, dens) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 5 || xi >= S - 5 || yi < 5 || yi >= S - 5) return;
    const idx = yi * S + xi;
    shape[idx] = 1;
    fill[idx] = bayer[yi & 3][xi & 3] < dens ? 2 : 1;
  }

  // 1. Short angled pouring spout on the left
  for (let s = 0; s <= 48; s++) {
    const u = s / 48;
    const sx = cx - 26 - u * 24;
    const sy = cy + 9 - u * 24;
    const thick = 9.2 - u * 3.8;
    for (let d = -Math.ceil(thick); d <= Math.ceil(thick); d++) {
      let dens = 7.4;
      if (d < -thick * 0.42) dens = 2.8;
      else if (d > thick * 0.42) dens = 12.2;
      else if (d > 0) dens = 9.8;
      if (s > 45 && d < 2) dens = 14.0;
      drawFilled(sx + d * 0.5, sy + d * 0.85, dens);
    }
  }

  // 2. Classic yokode straight hollow clay side handle extending right
  for (let s = 0; s <= 56; s++) {
    const u = s / 56;
    const hx = cx + 30 + u * 31;
    const hy = cy - 2 - u * 9.0;
    const r = 6.8 + u * 1.5;
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      let dens = 7.6;
      if (dy < -r * 0.48) dens = 1.6;
      else if (dy < 0.5) dens = 4.6;
      else if (dy > r * 0.48) dens = 12.4;
      else dens = 9.8;
      drawFilled(hx, hy + dy, dens);
    }
  }
  for (let dy = -8; dy <= 8; dy++) {
    for (let dx = -3; dx <= 5; dx++) {
      if (dx * dx + dy * dy <= 60) {
        drawFilled(cx + 62 + dx, cy - 11 + dy, dx > 1 ? 12.8 : 9.4);
      }
    }
  }

  // 3. Seated bottom foot ring
  for (let y = cy + 29; y <= cy + 34; y++) {
    for (let x = cx - 25; x <= cx + 25; x++) {
      drawFilled(x, y, y >= cy + 32 ? 13.0 : (Math.abs(x - cx) < 12 && x < cx ? 8.2 : 11.4));
    }
  }

  // 4. Round bulbous shudei teapot belly
  const rx = 39.5, ry = 32.0;
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
    const ny = (y - cy) / ry;
    if (ny > 0.90) continue;
    const flatten = ny > 0.7 ? 1.0 - (ny - 0.7) * 0.8 : 1.0;
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const nx = (x - cx) / rx;
      if (nx * nx + ny * ny > flatten) continue;
      let dens = 7.6;
      if (ny > 0.56 || nx > 0.58) dens = 12.0;
      else if (nx > 0.22 || ny > 0.30) dens = 9.8;
      else if (nx < -0.30 && ny < 0.15) dens = 4.2;
      if (nx > -0.62 && nx < -0.30 && ny > -0.45 && ny < 0.14) dens = 0.0; // satin clay highlight
      if (Math.abs(ny + 0.50) < 0.075) dens = nx < 0.2 ? 11.2 : 13.6; // carved rim band
      if (((x * 17 + y * 31) % 73) === 0 && dens < 11 && dens > 2) dens += 3.5;
      drawFilled(x, y, dens);
    }
  }

  // 5. Recessed domed lid with tiny steam hole + knob
  const lidY = cy - 25;
  for (let y = Math.floor(lidY - 13); y <= Math.ceil(lidY + 11); y++) {
    const ny = (y - lidY) / 11.8;
    for (let x = cx - 28; x <= cx + 28; x++) {
      const nx = (x - cx) / 26.5;
      const d = nx * nx + ny * ny;
      if (d > 1.0) continue;
      let dens = 7.6;
      if (d > 0.84 && ny > 0.15) dens = 13.2;
      else if (ny < -0.25 && nx < 0.15) dens = 4.0;
      else if (nx > 0.45 || ny > 0.45) dens = 12.0;
      else if (ny > 0.15) dens = 9.6;
      drawFilled(x, y, dens);
    }
  }
  const ky = lidY - 13.5;
  for (let y = Math.floor(ky - 7); y <= Math.ceil(ky + 7); y++) {
    for (let x = cx - 9; x <= cx + 9; x++) {
      const d = ((x - cx) / 8.4) * ((x - cx) / 8.4) + ((y - ky) / 6.2) * ((y - ky) / 6.2);
      if (d <= 1.0) {
        let dens = 7.2;
        if (d > 0.68) dens = 14.5;
        else if (d < 0.42 && x <= cx && y < ky) dens = 0.0;
        else if (x > cx + 2 || y > ky + 2) dens = 11.6;
        else if (x < cx) dens = 3.6;
        drawFilled(x, y, dens);
      }
    }
  }

  // Bake static outline (thick 2.6px black border) into base
  for (let y = 3; y < S - 3; y++) {
    const row = y * S;
    for (let x = 3; x < S - 3; x++) {
      const i = row + x;
      if (shape[i]) {
        base[i] = fill[i];
      } else if (
        shape[i - 1] || shape[i + 1] || shape[i - S] || shape[i + S] ||
        shape[i - 2] || shape[i + 2] || shape[i - S * 2] || shape[i + S * 2] ||
        shape[i - S - 1] || shape[i - S + 1] || shape[i + S - 1] || shape[i + S + 1] ||
        shape[i - S - 2] || shape[i - S + 2] || shape[i + S - 2] || shape[i + S + 2] ||
        shape[i - S * 2 - 1] || shape[i - S * 2 + 1] || shape[i + S * 2 - 1] || shape[i + S * 2 + 1]
      ) {
        base[i] = 2;
      }
    }
  }
  // Tiny lid rim separator + steam air-hole on right side of lid
  for (let x = cx - 25; x <= cx + 25; x++) {
    const nx = (x - cx) / 26.5;
    if (nx * nx < 0.96) {
      const ry2 = Math.round(lidY + Math.sqrt(1 - nx * nx) * 11.8);
      px(base, x, ry2, 2);
      px(base, x, ry2 + 1, 2);
    }
  }
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 5) px(base, cx + 14 + dx, Math.round(lidY - 4) + dy, 2);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    out.set(base);

    // Glistening green tea drop hanging & swelling from spout tip
    const dropScale = 0.5 + 0.5 * Math.sin(p);
    const dx0 = cx - 54;
    const dy0 = cy - 11 + dropScale * 3.5;
    const r = 2.8 + dropScale * 1.9;
    for (let dy = -Math.ceil(r + 3); dy <= Math.ceil(r + 3); dy++) {
      for (let dx = -Math.ceil(r + 2); dx <= Math.ceil(r + 2); dx++) {
        const stretchY = dy < 0 ? dy * 1.15 : dy * 0.85;
        const d = Math.hypot(dx, stretchY);
        if (d > r + 2.0) continue;
        const x = Math.round(dx0 + dx), y = Math.round(dy0 + dy);
        if (d > r) px(out, x, y, 2);
        else px(out, x, y, (dx <= 0 && dy <= 0) ? 1 : (bayer[y & 3][x & 3] < 5.0 ? 2 : 1));
      }
    }

    // Two sequential puffy steam clouds rising from lid air hole
    steamBuf.fill(0);
    for (let k = 0; k < 2; k++) {
      const prog = ((t / N) + k * 0.5) % 1;
      const py = (cy - 36) - prog * 40;
      if (py < 13) continue;
      const sx = cx + 19 + Math.sin(prog * Math.PI * 2 + k) * 4.5;
      const sr = prog < 0.3 ? 3.2 : (prog < 0.72 ? 5.2 : 3.6);
      const ri = Math.ceil(sr);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= sr * sr) px(steamBuf, Math.round(sx + dx), Math.round(py + dy), 1);
        }
      }
    }
    for (let y = 8; y < cy - 30; y++) {
      const row = y * S;
      for (let x = 68; x < 110; x++) {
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
return kyusu_green_tea_mono;
},
function(){
const roasted_hojicha_mono = (() => {
  // ほうじ茶　12fps・48コマ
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

  const cx = 76, rimY = 67, rx = 40.5, ry = 17.0, botY = 136;
  const liqRx = 33.0, liqRy = 13.4;
  const base = new Uint8Array(S * S);
  const steamBuf = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(buf, x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) buf[yi * S + xi] = v;
  }

  // Dark earthy stoneware yunomi (rich engraved tone + glaze band + mineral speckles)
  for (let y = 46; y <= botY; y++) {
    const row = y * S;
    for (let x = 30; x <= 122; x++) {
      const dx = x - cx;
      if (y >= botY - 9 && y <= botY) {
        const hw = 27.2 - (y - (botY - 9)) * 0.7;
        const dSide = hw - Math.abs(dx);
        if (dSide >= 0) {
          if (dSide < 2.6 || y >= botY - 2.6) base[row + x] = 2;
          else {
            const u = dx / hw;
            base[row + x] = bayer[y & 3][x & 3] < (u < -0.25 ? 7.4 : 11.4) ? 2 : 1;
          }
          continue;
        }
      }
      if (y >= rimY && y <= botY - 6) {
        const v = (y - rimY) / (botY - 6 - rimY);
        const hw = rx - v * 6.8 + Math.sin(v * Math.PI) * 3.1;
        const dSide = hw - Math.abs(dx);
        if (dSide >= 0) {
          if (dSide < 2.8 || y > botY - 8.4) base[row + x] = 2;
          else {
            const u = dx / hw;
            let dens = 9.4;
            if (u < -0.52) dens = 6.6;
            else if (u < 0.14) dens = 9.4;
            else if (u < 0.56) dens = 11.6;
            else dens = 13.4;
            // Horizontal brushed glaze accent band
            if (v > 0.34 && v < 0.44) dens = u < 0 ? 4.2 : 7.8;
            if (v > 0.85) dens = 13.4;
            if (((x * 19 + y * 23) % 47) === 0 && Math.abs(u) < 0.7) dens = 1.6;
            if (((x * 11 + y * 31) % 53) === 0 && Math.abs(u) < 0.7) dens = 14.5;
            if (u > -0.66 && u < -0.48 && v > 0.15 && v < 0.72) dens = 0.0;
            base[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
          }
          continue;
        }
      }
      const nx = dx / rx, ny = (y - rimY) / ry;
      const d = nx * nx + ny * ny;
      if (d <= 1.0 && d >= 0.60) {
        if (d > 0.90 || (d < 0.66 && d >= 0.60)) base[row + x] = 2;
        else if (d >= 0.74) {
          const dens = nx > 0.52 ? 8.2 : (ny > 0.35 && nx > 0.25 ? 6.4 : 1.0);
          base[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        } else base[row + x] = bayer[y & 3][x & 3] < (ny < 0 ? 11.8 : 6.4) ? 2 : 1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    const ringR = 0.24 + 0.28 * (0.5 + 0.5 * Math.sin(p));
    out.set(base);

    // Clear amber hojicha surface with softly oscillating bright light ring
    for (let y = Math.floor(rimY - liqRy); y <= Math.ceil(rimY + liqRy); y++) {
      const ny = (y - rimY) / liqRy;
      const row = y * S;
      for (let x = Math.floor(cx - liqRx); x <= Math.ceil(cx + liqRx); x++) {
        const nx = (x - cx) / liqRx;
        const r2 = nx * nx + ny * ny;
        if (r2 > 1.0) continue;
        const r = Math.sqrt(r2);
        let dens = 6.2;
        if (r > 0.85 || ny < -0.58) dens = 10.6;
        else if (nx < -0.2 && ny < 0.3) dens = 3.6;
        if (Math.abs(r - ringR) < 0.08 && r < 0.72) dens = 0.0;
        if (nx > -0.52 && nx < -0.22 && ny > 0.05 && ny < 0.3) dens = 0.0;
        out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // Two delicate aromatic rising steam ribbons
    steamBuf.fill(0);
    for (let k = 0; k < 2; k++) {
      const phase = (t / N + k * 0.45) % 1;
      const bx0 = cx + (k === 0 ? -14.5 : 12.5);
      for (let i = 0; i <= 38; i++) {
        const s = i / 38;
        const py = rimY - 12 - s * 44;
        if (py < 11) continue;
        const sx = bx0 + Math.sin(s * 4.6 - phase * Math.PI * 2 + k * 1.6) * 5.2;
        const rad = (s < 0.14 || s > 0.82) ? 1.7 : 2.6;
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
      for (let x = 32; x < 120; x++) {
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
return roasted_hojicha_mono;
},
function(){
const barley_tea_mono = (() => {
  // 麦茶　12fps・48コマ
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

  const cx = 78, topY = 30, botY = 136, liqY = 50, ry = 14.8;
  const out = new Uint8Array(S * S);

  function halfW(y) {
    const v = Math.max(0, Math.min(1, (y - topY) / (botY - topY)));
    return 40.0 + Math.sin(v * Math.PI) * 6.8 - v * 6.0;
  }

  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) out[yi * S + xi] = v;
  }

  function drawIce(icx, icy, sz, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const hs = sz * 0.5;
    const lim = Math.ceil(sz * 0.78);
    for (let dy = -lim; dy <= lim; dy++) {
      for (let dx = -lim; dx <= lim; dx++) {
        const rx = dx * c + dy * s;
        const ry2 = -dx * s + dy * c;
        if (Math.abs(rx) > hs || Math.abs(ry2) > hs) continue;
        if (Math.abs(rx) > hs - 2.1 && Math.abs(ry2) > hs - 2.1) continue;
        const x = Math.round(icx + dx), y = Math.round(icy + dy);
        if (Math.abs(rx) > hs - 2.0 || Math.abs(ry2) > hs - 2.0) px(x, y, 2);
        else {
          const lit = rx < 1.5 && ry2 < 2.0;
          px(x, y, bayer[y & 3][x & 3] < (lit ? 0.0 : (rx > hs - 3.8 || ry2 > hs - 3.8 ? 5.2 : 2.2)) ? 2 : 1);
        }
      }
    }
  }

  const hwTop = halfW(topY);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    out.fill(0);

    // 1. Back rim
    for (let y = Math.floor(topY - ry); y <= Math.ceil(topY + 3); y++) {
      const ny = (y - topY) / ry;
      for (let x = Math.floor(cx - hwTop); x <= Math.ceil(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && ny <= 0.1) out[y * S + x] = d > 0.87 ? 2 : (d > 0.72 ? 1 : (bayer[y & 3][x & 3] < 2.2 ? 2 : 1));
      }
    }

    // 2. Slightly rounded glass tumbler & clear cool barley tea
    for (let y = topY; y <= botY + 8; y++) {
      const hw = halfW(Math.min(botY, y));
      const row = y * S;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 3.2 + 7.4 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        if (hw - Math.abs(x - cx) < 2.8 || y > botArc - 2.8) { out[row + x] = 2; continue; }
        if (y > botArc - 9.6) {
          const dens = y > botArc - 4.8 ? 6.6 : (u < -0.25 ? 0.0 : 2.8);
          out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
          continue;
        }
        if (Math.abs(u) > 0.88) {
          out[row + x] = u < 0 ? 1 : (bayer[y & 3][x & 3] < 4.5 ? 2 : 1);
          continue;
        }
        if (y < liqY) {
          out[row + x] = bayer[y & 3][x & 3] < (u > 0.45 ? 3.6 : 0.8) ? 2 : 1;
          continue;
        }
        let dens = 7.4;
        if (u > 0.45 || y > botArc - 18.5) dens = 10.6;
        else if (u < -0.38) dens = 5.2;
        if (u > -0.62 && u < -0.28 && y > liqY + 17 && y < botArc - 28) dens = 3.0;
        out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // 3. Two tilting clear ice cubes
    drawIce(cx - 13.0, 56 + Math.sin(p) * 3.0, 20, 0.24 + Math.sin(p) * 0.12);
    drawIce(cx + 13.0, 61 + Math.cos(p) * 3.2, 20, -0.26 + Math.cos(p) * 0.12);

    // 4. Liquid top meniscus rim
    const hwL = halfW(liqY) - 4.2;
    for (let y = Math.floor(liqY - 11.2); y <= Math.ceil(liqY + 11.2); y++) {
      const ny = (y - liqY) / 10.8;
      const row = y * S;
      for (let x = Math.floor(cx - hwL); x <= Math.ceil(cx + hwL); x++) {
        const nx = (x - cx) / hwL;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d > 0.72) out[row + x] = ny < 0 ? 2 : 1;
      }
    }

    // 5. Front rim lip
    for (let y = Math.floor(topY - ry); y <= Math.ceil(topY + ry + 2); y++) {
      const ny = (y - topY) / ry;
      const row = y * S;
      for (let x = Math.floor(cx - hwTop); x <= Math.ceil(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.75 && (ny >= -0.05 || d >= 0.89)) {
          out[row + x] = (d > 0.93 || (d < 0.79 && ny > 0.1)) ? 2 : 1;
        }
      }
    }

    // 6. Crisp white vertical glass highlight
    for (let y = topY + 13; y <= botY - 17; y++) {
      const hw = halfW(y);
      const lx = Math.round(cx - hw * 0.68);
      out[y * S + lx] = 1;
      out[y * S + lx + 1] = 1;
      if (y % 8 !== 0 && y < botY - 32) out[y * S + lx + 2] = 1;
    }

    // 7. Single sliding clear droplet on outer right side
    const dp = ((t + 12) % N) / N;
    if (dp < 0.88) {
      const dy = 52 + (dp / 0.88) * 74;
      const dhw = halfW(dy);
      const dx = Math.round(cx + dhw * 0.54);
      const idy = Math.round(dy);
      for (let oy = -4; oy <= 5; oy++) {
        for (let ox = -3; ox <= 3; ox++) {
          const d = (ox / 2.8) * (ox / 2.8) + ((oy - 0.5) / 3.8) * ((oy - 0.5) / 3.8);
          if (d <= 1.0) px(dx + ox, idy + oy, (d > 0.56 || (ox > 1 && oy > 0)) ? 2 : 1);
        }
      }
      if (dp > 0.08) { px(dx, idy - 7, 1); px(dx + 1, idy - 7, 2); }
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return barley_tea_mono;
},
function(){
const matcha_bowl_mono = (() => {
  // 立てた抹茶　12fps・48コマ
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

  const cx = 78, rimY = 76, rx = 56.5, ry = 23.6, botY = 136;
  const liqRx = 46.8, liqRy = 18.8;
  const base = new Uint8Array(S * S);
  const steamBuf = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(buf, x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) buf[yi * S + xi] = v;
  }

  // Hand-shaped black Raku chawan (engraved deep charcoal so texture & form stay crisp!)
  for (let y = 48; y <= botY; y++) {
    const row = y * S;
    for (let x = 16; x <= 140; x++) {
      const dx = x - cx;
      // Low broad stoneware foot ring
      if (y >= botY - 8 && y <= botY) {
        const hw = 30.8 - (y - (botY - 8)) * 0.9;
        const dSide = hw - Math.abs(dx);
        if (dSide >= 0) {
          if (dSide < 2.8 || y >= botY - 2.6) base[row + x] = 2;
          else {
            const u = dx / hw;
            base[row + x] = bayer[y & 3][x & 3] < (u < -0.2 ? 8.6 : 12.2) ? 2 : 1;
          }
          continue;
        }
      }
      // Organic hand-built Raku bowl body
      if (y >= rimY - 2 && y <= botY - 5) {
        const v = Math.max(0, (y - rimY) / (botY - 5 - rimY));
        const wobble = Math.sin(v * 6.5) * 1.6;
        const curve = Math.pow(Math.max(0, 1 - Math.pow(v, 2.5)), 0.42);
        const hw = 31.2 + (rx - 31.2) * curve + wobble;
        const dSide = hw - Math.abs(dx);
        if (dSide >= 0) {
          if (dSide < 3.0 || y > botY - 7.8) base[row + x] = 2;
          else {
            const u = dx / hw;
            let dens = 11.4;
            if (u < -0.52) dens = 8.4;
            else if (u < 0.14) dens = 11.2;
            else dens = 13.4;
            if (v > 0.85) dens = 13.6;
            // Subtle matte clay facets carved on black glaze
            if (Math.sin(x * 0.28 + y * 0.18) > 0.72 && u < 0.3) dens -= 2.6;
            if (((x * 13 + y * 19) % 41) === 0 && u > -0.7 && u < 0.6) dens = 15.0;
            // Crisp curved kiln-glaze sheen on left shoulder
            if (u > -0.68 && u < -0.44 && v > 0.22 && v < 0.68) dens = 4.2;
            if (u > -0.62 && u < -0.50 && v > 0.28 && v < 0.48) dens = 0.0;
            base[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
          }
          continue;
        }
      }
      // Thick undulating black Raku rim lip
      const nx = dx / rx;
      const rimWave = Math.sin(nx * 5.2) * 0.075;
      const ny = (y - rimY) / ry - rimWave;
      const d = nx * nx + ny * ny;
      if (d <= 1.0 && d >= 0.64) {
        if (d > 0.92 || (d < 0.69 && d >= 0.64)) base[row + x] = 2;
        else if (d >= 0.76) {
          let dens = 6.2;
          if (ny < -0.38 && nx < 0.1) dens = 2.0;
          else if (nx > 0.45) dens = 10.6;
          base[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        } else base[row + x] = bayer[y & 3][x & 3] < (ny < 0 ? 12.6 : 7.8) ? 2 : 1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    const puff = 0.5 + 0.5 * Math.sin(p);
    out.set(base);

    // Bright frothy whisked jade matcha microfoam mound (clean contrast against dark bowl!)
    for (let y = Math.floor(rimY - liqRy - 3); y <= Math.ceil(rimY + liqRy); y++) {
      const ny = (y - rimY) / liqRy;
      const row = y * S;
      for (let x = Math.floor(cx - liqRx); x <= Math.ceil(cx + liqRx); x++) {
        const nx = (x - cx) / liqRx;
        const r2 = nx * nx + ny * ny;
        if (r2 > 1.0) continue;
        const r = Math.sqrt(r2);
        let dens = 2.6;
        if (r > 0.88) dens = 9.8;
        else if (r > 0.74) dens = 5.4;
        else if (r < 0.44 + puff * 0.10 && nx < 0.22 && ny < 0.28) dens = 0.8;
        else if (nx > 0.42 || ny > 0.48) dens = 5.0;
        const sp = (x * 17 + y * 29) % 23;
        if (r < 0.76 && sp === 0) dens = 0.0;
        else if (r < 0.76 && sp === 5) dens = 6.2;
        if (r < 0.28 && Math.abs(nx + 0.1) < 0.2 && Math.abs(ny + 0.08) < 0.22 && puff > 0.35) dens = 0.0;
        const lift = r < 0.42 ? Math.round(puff * 2.4) : 0;
        px(out, x, y - lift, bayer[y & 3][x & 3] < dens ? 2 : 1);
      }
    }
    // Cute crisp microfoam bubble rings on matcha surface
    const bx1 = Math.round(cx - 16), by1 = Math.round(rimY + 4);
    const bx2 = Math.round(cx + 18), by2 = Math.round(rimY - 3);
    for (const [bx, by, br] of [[bx1, by1, 3], [bx2, by2, 2], [cx + 4, rimY + 9, 2]]) {
      for (let dy = -br; dy <= br; dy++) {
        for (let dx = -br; dx <= br; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= br + 0.3) px(out, bx + dx, by + dy, d > br - 0.9 ? 2 : 1);
        }
      }
    }

    // Faint delicate rising steam curl
    steamBuf.fill(0);
    const prog = t / N;
    for (let i = 0; i <= 34; i++) {
      const s = i / 34;
      if (s > 0.76 && (i % 4 === 1)) continue;
      const py = rimY - 20 - s * 40;
      if (py < 12) continue;
      const sx = cx - 9 + Math.sin(s * 4.5 - prog * Math.PI * 2) * 6.5;
      const rad = s > 0.62 ? 1.6 : 2.5;
      const ri = Math.ceil(rad);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rad * rad) px(steamBuf, Math.round(sx + dx), Math.round(py + dy), 1);
        }
      }
    }
    for (let y = 8; y < rimY - 12; y++) {
      const row = y * S;
      for (let x = 40; x < 105; x++) {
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
return matcha_bowl_mono;
},
function(){
const herbal_tea_cup_mono = (() => {
  // ハーブティー　12fps・48コマ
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

  const cx = 69, rimY = 74, rx = 48.5, ry = 21.0, botY = 134;
  const liqRx = 41.8, liqRy = 16.8;
  const base = new Uint8Array(S * S);
  const steamBuf = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(buf, x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) buf[yi * S + xi] = v;
  }

  // Clear glass teacup with graceful handle + glowing ruby herbal tea
  for (let y = 50; y <= botY + 2; y++) {
    const row = y * S;
    for (let x = 16; x <= 145; x++) {
      const dx = x - cx;
      // Clear curved glass handle on right
      const hx = cx + 47, hy = rimY + 27;
      const hdx = x - hx, hdy = y - hy;
      const dOut = (hdx / 19.6) * (hdx / 19.6) + (hdy / 18.2) * (hdy / 18.2);
      const dIn = ((hdx - 0.8) / 10.6) * ((hdx - 0.8) / 10.6) + (hdy / 10.2) * (hdy / 10.2);
      if (hdx > -6 && dOut <= 1.0 && dIn >= 1.0) {
        if (dOut > 0.80 || dIn < 1.22) base[row + x] = 2;
        else {
          const dens = hdy < -8 ? 0.0 : (hdy > 8 || hdx > 13.5 ? 6.8 : (dIn < 1.42 ? 3.2 : 0.6));
          base[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        }
      }
      // Clear foot ring
      if (y >= botY - 8 && y <= botY) {
        const hw = 23.6 - (y - (botY - 8)) * 0.9;
        const dSide = hw - Math.abs(dx);
        if (dSide >= 0) {
          if (dSide < 2.6 || y >= botY - 2.6) base[row + x] = 2;
          else base[row + x] = bayer[y & 3][x & 3] < (dx < -4 ? 0.0 : (dx > 8 ? 6.2 : 2.6)) ? 2 : 1;
          continue;
        }
      }
      // Clear glass bowl filled with rich ruby herbal tea
      if (y >= rimY && y <= botY - 5) {
        const v = (y - rimY) / (botY - 5 - rimY);
        const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.0)));
        const hw = 23.6 + (rx - 23.6) * curve;
        const dSide = hw - Math.abs(dx);
        if (dSide >= 0) {
          const u = dx / hw;
          if (dSide < 2.8 || y > botY - 7.8) base[row + x] = 2;
          else if (Math.abs(u) > 0.89) base[row + x] = u < 0 ? 1 : (bayer[y & 3][x & 3] < 4.4 ? 2 : 1);
          else if (y > botY - 12.2) base[row + x] = bayer[y & 3][x & 3] < (u < -0.2 ? 0.0 : 4.2) ? 2 : 1;
          else {
            let dens = 8.4;
            if (u > 0.48 || v > 0.78) dens = 11.4;
            else if (u < -0.35 && v < 0.65) dens = 5.6;
            if (u > -0.62 && u < -0.30 && v > 0.25 && v < 0.62) dens = 2.8;
            base[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
          }
          continue;
        }
      }
    }
  }
  // Curved specular glass streak on bowl
  for (let y = rimY + 15; y <= botY - 18; y++) {
    const v = (y - rimY) / (botY - 5 - rimY);
    const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.0)));
    const hw = 23.6 + (rx - 23.6) * curve;
    const lx = Math.round(cx - hw * 0.68);
    base[y * S + lx] = 1;
    base[y * S + lx + 1] = 1;
    if (y % 7 !== 0 && y < botY - 30) base[y * S + lx + 2] = 1;
  }

  const petals = [
    { rad: 0.42, a0: 0.4 },
    { rad: 0.56, a0: 2.3 },
    { rad: 0.34, a0: 4.1 }
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    out.set(base);

    // Liquid ruby tea surface ellipse
    for (let y = Math.floor(rimY - liqRy); y <= Math.ceil(rimY + liqRy); y++) {
      const ny = (y - rimY) / liqRy;
      const row = y * S;
      for (let x = Math.floor(cx - liqRx); x <= Math.ceil(cx + liqRx); x++) {
        const nx = (x - cx) / liqRx;
        const r2 = nx * nx + ny * ny;
        if (r2 > 1.0) continue;
        let dens = 6.2;
        if (r2 > 0.78 || ny < -0.6) dens = 10.6;
        else if (nx > 0.3) dens = 8.4;
        else if (nx < -0.2 && ny > -0.2 && ny < 0.35) dens = 2.6;
        out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // Orbiting sculpted hibiscus petals (white highlights + crisp black ink rim)
    for (let i = 0; i < petals.length; i++) {
      const pt = petals[i];
      const ang = pt.a0 + p * 0.5;
      const px0 = Math.round(cx + Math.cos(ang) * liqRx * pt.rad);
      const py0 = Math.round(rimY + Math.sin(ang) * liqRy * pt.rad);
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -6; dx <= 6; dx++) {
          const d = (dx / 5.4) * (dx / 5.4) + ((dy + Math.sin(dx * 0.5) * 0.8) / 3.2) * ((dy + Math.sin(dx * 0.5) * 0.8) / 3.2);
          if (d <= 1.2) {
            px(out, px0 + dx, py0 + dy, d > 0.62 ? 2 : (dy < 0 ? 1 : (bayer[(py0 + dy) & 3][(px0 + dx) & 3] < 4.5 ? 2 : 1)));
          }
        }
      }
    }

    // Crisp clear glass rim lip
    for (let y = Math.floor(rimY - ry - 2); y <= Math.ceil(rimY + ry + 2); y++) {
      const ny = (y - rimY) / ry;
      const row = y * S;
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const nx = (x - cx) / rx;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.76) {
          if (d > 0.93 || (d < 0.80)) out[row + x] = 2;
          else out[row + x] = 1;
        }
      }
    }

    // Delicate rising steam curl
    steamBuf.fill(0);
    const prog = t / N;
    for (let i = 0; i <= 38; i++) {
      const s = i / 38;
      const py = rimY - 15 - s * 40;
      if (py < 11) continue;
      const sx = cx - 4 + Math.sin(s * 5.2 - prog * Math.PI * 2) * 6.5;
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
return herbal_tea_cup_mono;
},
function(){
const oolong_tea_glass_mono = (() => {
  // 烏龍茶　12fps・48コマ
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

  const cx = 80, topY = 20, botY = 142, liqY = 37, ry = 10.0;
  const out = new Uint8Array(S * S);

  function halfW(y) {
    const v = Math.max(0, Math.min(1, (y - topY) / (botY - topY)));
    return 32.0 - v * 4.8;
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
          const dens = submerged ? (lit ? 2.4 : 7.4) : (lit ? 0.0 : (rx > hs - 3.6 || ry2 > hs - 3.6 ? 4.8 : 2.0));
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

    // 1. Back rim
    for (let y = Math.floor(topY - ry); y <= Math.ceil(topY + 2); y++) {
      const ny = (y - topY) / ry;
      for (let x = Math.floor(cx - hwTop); x <= Math.ceil(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && ny <= 0.1) out[y * S + x] = d > 0.87 ? 2 : (d > 0.72 ? 1 : (bayer[y & 3][x & 3] < 2.2 ? 2 : 1));
      }
    }

    // 2. Tall slender glass & deep reddish-brown oolong tea with shifting amber glint
    const glintY = 66 + Math.sin(p) * 21;
    for (let y = topY; y <= botY + 6; y++) {
      const hw = halfW(Math.min(botY, y));
      const row = y * S;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 3.2 + 5.2 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        if (hw - Math.abs(x - cx) < 2.8 || y > botArc - 2.8) { out[row + x] = 2; continue; }
        if (y > botArc - 9.4) {
          const dens = y > botArc - 4.6 ? 6.6 : (u < -0.2 ? 0.0 : 2.8);
          out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
          continue;
        }
        if (Math.abs(u) > 0.86) {
          out[row + x] = u < 0 ? 1 : (bayer[y & 3][x & 3] < 4.5 ? 2 : 1);
          continue;
        }
        if (y < liqY) {
          out[row + x] = bayer[y & 3][x & 3] < (u > 0.45 ? 3.5 : 0.8) ? 2 : 1;
          continue;
        }
        let dens = 10.2;
        if (u > 0.45 || y > botArc - 17) dens = 12.6;
        else if (u < -0.35) dens = 7.4;
        if (u > -0.68 && u < -0.38 && y > liqY + 20 && y < botArc - 28) dens = 4.2;
        if (u > 0.62 && Math.abs(y - glintY) < 9) dens = 2.0; // shifting amber edge glint
        out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // 3. Three bobbing ice cubes
    drawIce(cx - 9.6, 50 + Math.sin(p) * 3.0, 17, 0.25 + Math.sin(p) * 0.08, false);
    drawIce(cx + 9.0, 56 + Math.cos(p) * 2.6, 17, -0.28 + Math.cos(p) * 0.08, false);
    drawIce(cx - 1.0, 84 + Math.sin(p + 1.8) * 2.8, 17, 0.14 - Math.sin(p) * 0.06, true);

    // 4. Liquid top ellipse with shimmering rim glint
    const hwL = halfW(liqY) - 3.8;
    for (let y = Math.floor(liqY - 7.8); y <= Math.ceil(liqY + 7.8); y++) {
      const ny = (y - liqY) / 7.4;
      const row = y * S;
      for (let x = Math.floor(cx - hwL); x <= Math.ceil(cx + hwL); x++) {
        const nx = (x - cx) / hwL;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d > 0.70) {
          const amber = Math.abs(nx - Math.sin(p) * 0.5) < 0.35 && ny > 0;
          out[row + x] = amber ? 1 : (ny < 0 ? 2 : 1);
        }
      }
    }

    // 5. Front rim lip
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

    // 6. Crisp white vertical glass highlight
    for (let y = topY + 12; y <= botY - 16; y++) {
      const hw = halfW(y);
      const lx = Math.round(cx - hw * 0.65);
      out[y * S + lx] = 1;
      out[y * S + lx + 1] = 1;
      if (y % 7 !== 0 && y < botY - 28) out[y * S + lx + 2] = 1;
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return oolong_tea_glass_mono;
},
function(){
const plain_melon_soda_mono = (() => {
  // メロンソーダ　12fps・48コマ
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

  const cx = 78, topY = 21, botY = 138, liqY = 38, ry = 10.0;
  const out = new Uint8Array(S * S);

  function halfW(y) {
    const v = Math.max(0, Math.min(1, (y - topY) / (botY - topY)));
    return 33.0 - v * 5.2;
  }

  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) out[yi * S + xi] = v;
  }

  function drawIce(icx, icy, sz, ang) {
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
          px(x, y, bayer[y & 3][x & 3] < (lit ? 0.0 : (rx > hs - 3.6 || ry2 > hs - 3.6 ? 4.8 : 2.0)) ? 2 : 1);
        }
      }
    }
  }

  const bubbles = [
    { bx: -15, off: 0, sp: 1 }, { bx: 6, off: 6, sp: 1 }, { bx: -4, off: 12, sp: 2 },
    { bx: 13, off: 18, sp: 1 }, { bx: -11, off: 24, sp: 2 }, { bx: 2, off: 30, sp: 1 },
    { bx: 17, off: 36, sp: 1 }, { bx: -17, off: 41, sp: 1 }, { bx: 9, off: 9, sp: 2 },
    { bx: -2, off: 21, sp: 1 }, { bx: 11, off: 29, sp: 2 }, { bx: -8, off: 38, sp: 1 },
    { bx: 4, off: 3, sp: 1 }, { bx: -13, off: 15, sp: 1 }, { bx: 15, off: 44, sp: 1 }
  ];
  const hwTop = halfW(topY);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    out.fill(0);

    // 1. Back rim
    for (let y = Math.floor(topY - ry); y <= Math.ceil(topY + 2); y++) {
      const ny = (y - topY) / ry;
      for (let x = Math.floor(cx - hwTop); x <= Math.ceil(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && ny <= 0.1) out[y * S + x] = d > 0.87 ? 2 : (d > 0.72 ? 1 : (bayer[y & 3][x & 3] < 2.2 ? 2 : 1));
      }
    }

    // 2. Clear glass & vivid sparkling melon soda
    for (let y = topY; y <= botY + 6; y++) {
      const hw = halfW(Math.min(botY, y));
      const row = y * S;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 3.2 + 5.2 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        if (hw - Math.abs(x - cx) < 2.8 || y > botArc - 2.8) { out[row + x] = 2; continue; }
        if (y > botArc - 9.4) {
          const dens = y > botArc - 4.6 ? 6.6 : (u < -0.2 ? 0.0 : 2.8);
          out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
          continue;
        }
        if (Math.abs(u) > 0.86) {
          out[row + x] = u < 0 ? 1 : (bayer[y & 3][x & 3] < 4.5 ? 2 : 1);
          continue;
        }
        if (y < liqY) {
          out[row + x] = bayer[y & 3][x & 3] < (u > 0.45 ? 3.5 : 0.8) ? 2 : 1;
          continue;
        }
        let dens = 7.4;
        if (u > 0.48 || y > botArc - 16) dens = 10.6;
        else if (u < -0.32) dens = 5.0;
        if (u > -0.60 && u < -0.20 && y > liqY + 20 && y < botArc - 28) dens = 2.6;
        out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // 3. Two crisp bobbing ice cubes
    drawIce(cx - 9.5, 52 + Math.sin(p) * 2.6, 17, 0.22 + Math.sin(p) * 0.08);
    drawIce(cx + 9.5, 65 + Math.cos(p) * 2.8, 17, -0.24 + Math.cos(p) * 0.08);

    // 4. Fizzy bright liquid top ellipse
    const hwL = halfW(liqY) - 3.8;
    for (let y = Math.floor(liqY - 7.8); y <= Math.ceil(liqY + 7.8); y++) {
      const ny = (y - liqY) / 7.4;
      const row = y * S;
      for (let x = Math.floor(cx - hwL); x <= Math.ceil(cx + hwL); x++) {
        const nx = (x - cx) / hwL;
        const d = nx * nx + ny * ny;
        if (d <= 1.0) out[row + x] = d > 0.72 ? 1 : (bayer[y & 3][x & 3] < 4.2 ? 2 : 1);
      }
    }

    // 5. Continuous rising crisp white carbonation bubbles & surface pops
    for (let i = 0; i < bubbles.length; i++) {
      const b = bubbles[i];
      const u = ((t * b.sp + b.off) % N) / N;
      const by = Math.round((botY - 17) - u * (botY - 17 - liqY));
      const bx = Math.round(cx + b.bx + Math.sin(u * Math.PI * 4 + b.off) * 2.4);
      if (u < 0.91) {
        const big = (b.off % 3 === 0);
        if (big) {
          px(bx - 1, by, 1); px(bx, by, 1); px(bx - 1, by - 1, 1); px(bx, by - 1, 1);
          px(bx + 1, by, 2); px(bx, by + 1, 2);
        } else {
          px(bx, by, 1); px(bx + 1, by, 1); px(bx, by - 1, 1);
        }
      } else {
        // Tiny sparkling burst above liquid surface
        px(bx - 3, liqY - 3, 2); px(bx - 2, liqY - 3, 1);
        px(bx + 3, liqY - 3, 2); px(bx + 2, liqY - 3, 1);
        px(bx, liqY - 5, 1); px(bx, liqY - 6, 2);
      }
    }

    // 6. Front rim lip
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

    // 7. Crisp vertical white glass highlight
    for (let y = topY + 12; y <= botY - 16; y++) {
      const hw = halfW(y);
      const lx = Math.round(cx - hw * 0.65);
      out[y * S + lx] = 1;
      out[y * S + lx + 1] = 1;
      if (y % 7 !== 0 && y < botY - 28) out[y * S + lx + 2] = 1;
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return plain_melon_soda_mono;
},
function(){
const blue_cream_soda_mono = (() => {
  // ブルークリームソーダ　12fps・48コマ
  const S = 164;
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

  const cx = 82, topY = 63, bowlBot = 123;
  const base = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(buf, x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) buf[yi * S + xi] = v;
  }

  // Stemmed pedestal foot
  for (let y = bowlBot; y <= 136; y++) {
    const hw = 10.0;
    const row = y * S;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const u = (x - cx) / hw;
      if (hw - Math.abs(x - cx) < 2.5) base[row + x] = 2;
      else base[row + x] = bayer[y & 3][x & 3] < (u < -0.15 ? 0.0 : (u > 0.35 ? 6.2 : 2.6)) ? 2 : 1;
    }
  }
  for (let y = 136; y <= 145; y++) {
    const v = (y - 136) / 9;
    const hw = 14.0 + v * 19.5;
    const row = y * S;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const u = (x - cx) / hw;
      if (hw - Math.abs(x - cx) < 2.6 || y >= 143) base[row + x] = 2;
      else base[row + x] = bayer[y & 3][x & 3] < (u < -0.2 ? 0.0 : (u > 0.45 ? 6.8 : 2.4)) ? 2 : 1;
    }
  }
  // Flared clear glass bowl filled with sky-blue soda
  for (let y = topY; y <= bowlBot; y++) {
    const v = (y - topY) / (bowlBot - topY);
    const curve = Math.pow(Math.max(0, 1 - Math.pow(v, 3.0)), 0.36);
    const hw = 35.4 * (0.48 + 0.52 * curve);
    const row = y * S;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const u = (x - cx) / hw;
      if (hw - Math.abs(x - cx) < 2.8 || y > bowlBot - 2.6) { base[row + x] = 2; continue; }
      if (Math.abs(u) > 0.87) { base[row + x] = u < 0 ? 1 : (bayer[y & 3][x & 3] < 4.5 ? 2 : 1); continue; }
      if (y > bowlBot - 8.2) { base[row + x] = bayer[y & 3][x & 3] < (u < -0.2 ? 0.0 : 4.2) ? 2 : 1; continue; }
      let dens = 6.2;
      if (u > 0.48 || y > bowlBot - 15) dens = 9.4;
      else if (u < -0.35) dens = 4.0;
      if (u > -0.60 && u < -0.24 && y > topY + 13 && y < bowlBot - 22) dens = 2.0;
      base[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
    }
  }
  // Crisp glass vertical specular bar
  for (let y = topY + 11; y <= bowlBot - 17; y++) {
    const v = (y - topY) / (bowlBot - topY);
    const curve = Math.pow(Math.max(0, 1 - Math.pow(v, 3.0)), 0.36);
    const hw = 35.4 * (0.48 + 0.52 * curve);
    const lx = Math.round(cx - hw * 0.68);
    base[y * S + lx] = 1;
    base[y * S + lx + 1] = 1;
  }

  const bubbles = [
    { bx: -15, off: 0 }, { bx: 6, off: 9 }, { bx: -4, off: 17 },
    { bx: 13, off: 25 }, { bx: -11, off: 33 }, { bx: 2, off: 41 },
    { bx: 17, off: 13 }, { bx: -17, off: 28 }, { bx: 9, off: 4 }
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    const bob = Math.sin(p) * 2.6;
    out.set(base);

    // Rising white fizz bubbles
    for (let i = 0; i < bubbles.length; i++) {
      const b = bubbles[i];
      const u = ((t + b.off) % N) / N;
      const by = Math.round((bowlBot - 14) - u * (bowlBot - 14 - topY - 4));
      const bx = Math.round(cx + b.bx + Math.sin(u * Math.PI * 3 + b.off) * 2.2);
      px(out, bx, by, 1); px(out, bx + 1, by, 1);
      if (b.off % 2 === 0) { px(out, bx, by - 1, 1); px(out, bx + 1, by + 1, 2); }
    }

    // Front glass rim lip
    const hwTop = 35.4;
    for (let y = topY - 9; y <= topY + 11; y++) {
      const ny = (y - topY) / 9.0;
      const row = y * S;
      for (let x = Math.floor(cx - hwTop); x <= Math.ceil(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.76 && ny > -0.1) {
          out[row + x] = (d > 0.93 || d < 0.80) ? 2 : 1;
        }
      }
    }

    // Plump round white vanilla ice cream scoop gently bobbing
    const sy = 50.0 + bob;
    const srx = 26.4, sry = 24.0;
    for (let y = Math.floor(sy - sry - 2); y <= Math.ceil(sy + sry + 3); y++) {
      const ny = (y - sy) / sry;
      const row = y * S;
      for (let x = Math.floor(cx - srx - 2); x <= Math.ceil(cx + srx + 2); x++) {
        const nx = (x - cx) / srx;
        const skirt = ny > 0.3 ? Math.sin(nx * 10.0) * 0.08 : 0;
        const d = nx * nx + ny * ny;
        const lim = 1.0 + skirt;
        if (d > lim + 0.16) continue;
        if (d > lim - 0.06) { out[row + x] = 2; continue; }
        let dens = 0.0;
        if (ny > 0.48 || nx > 0.52) dens = 5.4;
        else if (nx > 0.18 || ny > 0.22) dens = 2.0;
        if (nx > -0.58 && nx < -0.20 && ny > -0.72 && ny < -0.3) dens = 0.0;
        out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // Curving dark cherry stem
    const chx = cx + 9.5, chy = sy - 24.0;
    for (let s = 0; s <= 24; s++) {
      const u = s / 24;
      const sx = chx + u * 16.5;
      const sy2 = chy - 8 - Math.sin(u * 2.5) * 9.5 - u * 2.0;
      px(out, Math.round(sx), Math.round(sy2), 2);
      px(out, Math.round(sx), Math.round(sy2) + 1, 2);
      px(out, Math.round(sx) + 1, Math.round(sy2), 2);
    }

    // Glossy dark maraschino cherry perched on top
    for (let dy = -11; dy <= 11; dy++) {
      for (let dx = -11; dx <= 11; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 10.8) continue;
        const x = Math.round(chx + dx), y = Math.round(chy + dy);
        if (d > 8.6) px(out, x, y, 2);
        else {
          let dens = 10.6;
          if (dx > 3.2 || dy > 3.6) dens = 13.8;
          if (dx < -1.5 && dy < -1.5 && dx > -5.5 && dy > -5.5) dens = 0.0; // crisp white glint
          px(out, x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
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
return blue_cream_soda_mono;
},
function(){
const berry_smoothie_mono = (() => {
  // ベリースムージー　12fps・48コマ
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

  const cx = 80, topY = 50, botY = 142, ry = 13.4;
  const out = new Uint8Array(S * S);

  function halfW(y) {
    const v = Math.max(0, Math.min(1, (y - topY) / (botY - topY)));
    return 40.2 - v * 9.0 + Math.sin(v * Math.PI) * 3.0;
  }

  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) out[yi * S + xi] = v;
  }

  function drawStraw(yEnd) {
    for (let y = 15; y <= yEnd; y++) {
      const sx = cx + 21.5 - (y - 15) * 0.25;
      for (let w = -6; w <= 6; w++) {
        const x = Math.round(sx + w);
        if (Math.abs(w) >= 5) px(x, y, 2);
        else if (y <= 17 && Math.abs(w) <= 3) px(x, y, 2);
        else px(x, y, bayer[y & 3][x & 3] < (w > 1.5 ? 4.4 : 0.0) ? 2 : 1);
      }
    }
  }

  function drawBlueberry(bx, by) {
    for (let dy = -10; dy <= 10; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 9.8) continue;
        const x = Math.round(bx + dx), y = Math.round(by + dy);
        if (d > 7.8) px(x, y, 2);
        else {
          let dens = 10.4;
          if (dx > 2.5 || dy > 2.5) dens = 13.6;
          else if (dx <= -1.5 && dy <= -1.5 && dx >= -5 && dy >= -5) dens = 0.0;
          px(x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
        }
      }
    }
    // Crown dimple
    px(Math.round(bx + 2), Math.round(by - 4), 2);
    px(Math.round(bx + 3), Math.round(by - 4), 2);
    px(Math.round(bx + 2), Math.round(by - 3), 2);
  }

  const hwTop = halfW(topY);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    out.fill(0);

    // 1. Thick white straw behind front rim
    drawStraw(topY + 4);

    // 2. Back glass rim
    for (let y = Math.floor(topY - ry); y <= Math.ceil(topY + 2); y++) {
      const ny = (y - topY) / ry;
      for (let x = Math.floor(cx - hwTop); x <= Math.ceil(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && ny <= 0.1) out[y * S + x] = d > 0.87 ? 2 : 1;
      }
    }

    // 3. Clear cup filled with rich red-purple berry smoothie
    for (let y = topY; y <= botY + 6; y++) {
      const hw = halfW(Math.min(botY, y));
      const row = y * S;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 3.2 + 6.0 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        if (hw - Math.abs(x - cx) < 2.8 || y > botArc - 2.8) { out[row + x] = 2; continue; }
        if (y > botArc - 9.0) {
          const dens = y > botArc - 4.4 ? 6.6 : (u < -0.25 ? 0.0 : 2.8);
          out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
          continue;
        }
        if (Math.abs(u) > 0.87) {
          out[row + x] = u < 0 ? 1 : (bayer[y & 3][x & 3] < 4.5 ? 2 : 1);
          continue;
        }
        const swirl = Math.sin(y * 0.16 + u * 2.6);
        let dens = 9.4;
        if (u > 0.45 || y > botArc - 17) dens = 12.2;
        else if (u < -0.35) dens = 7.4;
        if (swirl > 0.52 && u < 0.28) dens = u < -0.2 ? 4.4 : 6.6;
        if (((x * 17 + y * 29) % 67) === 0 && Math.abs(u) < 0.72) dens = 14.5; // berry seed speck
        out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // 4. Thick creamy berry smoothie top surface with drifting sheen
    const sheenX = -0.25 + Math.sin(p) * 0.30;
    const srx = hwTop - 4.4, sry = 11.6;
    for (let y = Math.floor(topY - sry + 2); y <= Math.ceil(topY + sry + 2); y++) {
      const ny = (y - (topY + 2)) / sry;
      const row = y * S;
      for (let x = Math.floor(cx - srx); x <= Math.ceil(cx + srx); x++) {
        const nx = (x - cx) / srx;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        let dens = 7.2;
        if (d > 0.82) dens = 12.2;
        else if (ny > 0.35 || nx > 0.42) dens = 9.4;
        else if (nx < -0.15) dens = 5.0;
        const gd = ((nx - sheenX) / 0.28) * ((nx - sheenX) / 0.28) + ((ny + 0.08) / 0.28) * ((ny + 0.08) / 0.28);
        if (gd < 1.0 && d < 0.78) dens = gd < 0.44 ? 0.0 : 2.6;
        out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // 5. Two plump blueberries wobbling on top
    drawBlueberry(cx - 11.2, topY - 4.6 + Math.sin(p) * 2.0);
    drawBlueberry(cx + 3.2, topY - 2.4 + Math.cos(p + 0.6) * 2.0);

    // 6. Redraw white straw entering liquid
    drawStraw(topY + 3);

    // 7. Front rim lip
    for (let y = Math.floor(topY - ry); y <= Math.ceil(topY + ry + 2); y++) {
      const ny = (y - topY) / ry;
      const row = y * S;
      for (let x = Math.floor(cx - hwTop); x <= Math.ceil(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.76 && ny > 0.04) {
          out[row + x] = (d > 0.93 || d < 0.80) ? 2 : 1;
        }
      }
    }

    // 8. Crisp vertical white glass specular bar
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
return berry_smoothie_mono;
},
function(){
const green_smoothie_mono = (() => {
  // グリーンスムージー　12fps・48コマ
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

  const cx = 82, topY = 39, botY = 142, liqY = 56;
  const out = new Uint8Array(S * S);

  function jarHalfW(y) {
    if (y < 50) return 31.4;
    if (y < 65) {
      const u = (y - 50) / 15;
      return 31.4 + Math.sin(u * Math.PI * 0.5) * 8.6;
    }
    if (y <= 136) return 40.0;
    return Math.max(0, 40.0 - (y - 136) * 3.8);
  }

  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) out[yi * S + xi] = v;
  }

  function drawStraw(yEnd) {
    for (let y = 15; y <= yEnd; y++) {
      const sx = cx + 18.5 - (y - 15) * 0.24;
      for (let w = -4; w <= 4; w++) {
        const x = Math.round(sx + w);
        if (Math.abs(w) === 4) px(x, y, 2);
        else px(x, y, bayer[y & 3][x & 3] < (w > 1 ? 6.8 : 2.2) ? 2 : 1);
      }
    }
    const sx = cx + 18.5;
    for (let w = -3; w <= 3; w++) px(Math.round(sx + w), 14, 2);
  }

  function drawKiwiSlice(kx, ky) {
    const r = 22.8;
    for (let dy = -24; dy <= 10; dy++) {
      for (let dx = -24; dx <= 24; dx++) {
        const rx = dx * 0.90 + dy * 0.43;
        const ry = -dx * 0.43 + dy * 0.90;
        if (ry > 3.2) continue;
        const d = Math.hypot(rx, ry);
        if (d > r + 2.2) continue;
        const x = Math.round(kx + dx), y = Math.round(ky + dy);
        if (d > r || ry > 1.2) { px(x, y, 2); continue; }
        if (d > r - 3.6) {
          // Fuzzy brown peel band
          px(x, y, bayer[y & 3][x & 3] < 11.4 ? 2 : 1);
        } else if (d < 7.2) {
          // Pale creamy white core
          px(x, y, 1);
        } else {
          // Radial kiwi green flesh + tiny crisp black seeds
          const ang = Math.atan2(ry, rx);
          const isSeed = d > 9.2 && d < 12.6 && (((ang * 4.2 + 12) % 1) < 0.30);
          if (isSeed) px(x, y, 2);
          else {
            const dens = d > r - 6.8 ? 5.8 : 3.2;
            px(x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    out.fill(0);

    // 1. Straw leaning out top right behind collar
    drawStraw(liqY + 4);

    // 2. Clear mason glass jar with meadow-green veggie smoothie
    for (let y = topY; y <= botY + 5; y++) {
      const hw = jarHalfW(y);
      if (hw < 2) continue;
      const row = y * S;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 3.0 + 5.2 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        if (hw - Math.abs(x - cx) < 2.8 || y > botArc - 2.8) { out[row + x] = 2; continue; }
        if (y > botArc - 9.0) {
          const dens = y > botArc - 4.4 ? 6.6 : (u < -0.25 ? 0.0 : 2.8);
          out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
          continue;
        }
        if (Math.abs(u) > 0.88) {
          out[row + x] = u < 0 ? 1 : (bayer[y & 3][x & 3] < 4.5 ? 2 : 1);
          continue;
        }
        const wave = Math.sin(u * 4.2 + p) * 2.4;
        if (y < liqY + wave) {
          out[row + x] = bayer[y & 3][x & 3] < (u > 0.5 ? 4.0 : 0.8) ? 2 : 1;
          continue;
        }
        let dens = 5.4;
        if (u > 0.48 || y > botArc - 17) dens = 8.4;
        else if (u < -0.32) dens = 3.2;
        if (y < liqY + wave + 6.5) dens = u < 0.35 ? 1.4 : 3.2;
        if (((x * 13 + y * 23) % 59) === 0 && Math.abs(u) < 0.72) dens = 12.6; // fine herb speck
        out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // 3. Screw-thread glass collar bands
    for (const ty of [39, 45, 51]) {
      for (let x = Math.floor(cx - 33.0); x <= Math.ceil(cx + 33.0); x++) {
        const edge = Math.abs(x - cx) > 30.8;
        px(x, ty, edge ? 2 : 1);
        px(x, ty + 1, edge ? 2 : 1);
        if (ty !== 51) { px(x, ty + 2, 2); px(x, ty + 3, 2); }
      }
    }

    // 4. Half-moon kiwi slice perched on left rim
    drawKiwiSlice(cx - 31.2, 42.0);

    // 5. Redraw straw crisp over top collar
    drawStraw(51);

    // 6. Sliding vertical white light gleam sweeping down jar face
    const sweepY = 65 + (0.5 + 0.5 * Math.sin(p)) * 48;
    for (let y = 65; y <= 130; y++) {
      const lx = Math.round(cx - 26);
      const bright = Math.abs(y - sweepY) < 15;
      out[y * S + lx] = 1;
      out[y * S + lx + 1] = 1;
      if (bright) {
        out[y * S + lx + 2] = 1;
        out[y * S + lx + 3] = 1;
      }
    }
    for (let x = cx - 20; x <= cx - 6; x++) {
      out[133 * S + x] = 1;
      out[134 * S + x] = 1;
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return green_smoothie_mono;
}
]);
