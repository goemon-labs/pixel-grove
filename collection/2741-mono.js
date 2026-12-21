window.pixelBatch("2741-mono",[
function(){
const sports_drink_bottle_mono = (() => {
  // スポーツドリンク　12fps・48コマ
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

  const cx = 80, liqBase = 74;
  const out = new Uint8Array(S * S);

  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) out[yi * S + xi] = v;
  }

  function bottleHalfW(y) {
    if (y < 30) return 9.2;
    if (y < 43) return 23.0;
    if (y < 59) {
      const u = (y - 43) / 16;
      return 23.0 + Math.sin(u * Math.PI * 0.5) * 12.2;
    }
    if (y < 93) {
      const u = (y - 59) / 34;
      return 35.2 - Math.sin(u * Math.PI) * 6.0;
    }
    if (y <= 136) {
      const u = (y - 93) / 43;
      return 35.2 + Math.sin(u * Math.PI * 0.7) * 1.8;
    }
    return Math.max(0, 35.2 - (y - 136) * 5.2);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    const tilt = Math.sin(p) * 4.4;
    out.fill(0);

    // 1. White pop-up sports drinking nozzle tip
    for (let y = 17; y <= 31; y++) {
      const hw = y < 20 ? 7.2 : (y < 26 ? 8.0 : 10.2);
      const row = y * S;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        if (hw - Math.abs(x - cx) < 2.3 || y <= 18) out[row + x] = 2;
        else {
          let dens = 1.0;
          if (u > 0.38) dens = 6.2;
          else if (u > 0.05) dens = 3.0;
          else if (u < -0.25) dens = 0.0;
          out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        }
      }
    }

    // 2. Contoured translucent plastic bottle & swaying pale-blue sports drink (no text!)
    for (let y = 41; y <= 145; y++) {
      const hw = bottleHalfW(y);
      if (hw < 2) continue;
      const row = y * S;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = 139.5 + 5.6 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        if (hw - Math.abs(x - cx) < 2.8 || y > botArc - 2.8) { out[row + x] = 2; continue; }
        if (y > botArc - 8.2) {
          out[row + x] = bayer[y & 3][x & 3] < (y > botArc - 3.8 ? 7.2 : (u < -0.2 ? 0.0 : 3.2)) ? 2 : 1;
          continue;
        }
        const inGrip = (y >= 67 && y <= 89);
        const ridge = inGrip && (y % 8 === 0 || y % 8 === 1);
        if (Math.abs(u) > 0.87) {
          out[row + x] = u < 0 ? 1 : (bayer[y & 3][x & 3] < 5.0 ? 2 : 1);
          continue;
        }
        const ly = liqBase + u * tilt;
        if (y < ly) {
          let dens = u < -0.35 ? 0.0 : (u > 0.45 ? 4.4 : 1.4);
          if (ridge) dens = u < 0 ? 0.0 : 8.4;
          out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
          continue;
        }
        if (y < ly + 2.6) { out[row + x] = 2; continue; }
        let dens = 4.6;
        if (u > 0.48 || y > botArc - 16) dens = 8.0;
        else if (u < -0.35) dens = 2.2;
        if (y < ly + 6.0) dens = 0.6;
        if (ridge) dens = u > 0.3 ? 10.6 : 1.2;
        out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // 3. White ribbed screw cap collar
    for (let y = 28; y <= 44; y++) {
      const hw = y < 31 ? 20.6 : 24.4;
      const row = y * S;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        if (hw - Math.abs(x - cx) < 2.6 || y <= 29 || y >= 42) { out[row + x] = 2; continue; }
        const rib = (Math.floor(x / 3) & 1) === 0;
        let dens = rib ? 2.8 : 0.4;
        if (u > 0.42) dens += 5.2;
        else if (u < -0.35) dens = rib ? 1.2 : 0.0;
        out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // 4. Crisp vertical white specular reflection streak
    for (let y = 50; y <= 130; y++) {
      const hw = bottleHalfW(y);
      const lx = Math.round(cx - hw * 0.68);
      if (y > liqBase) { out[y * S + lx - 1] = 2; out[y * S + lx + 2] = 2; }
      out[y * S + lx] = 1;
      out[y * S + lx + 1] = 1;
    }

    // 5. Gleaming sliding water droplet on outer bottle side
    const dp = ((t + 14) % N) / N;
    const dy = 56 + dp * 69;
    const dhw = bottleHalfW(dy);
    const dx = Math.round(cx + dhw * 0.56);
    const idy = Math.round(dy);
    for (let oy = -4; oy <= 5; oy++) {
      for (let ox = -3; ox <= 3; ox++) {
        const d = (ox / 2.6) * (ox / 2.6) + ((oy - 0.5) / 3.8) * ((oy - 0.5) / 3.8);
        if (d <= 1.0) px(dx + ox, idy + oy, (d > 0.56 || (ox > 1 && oy > 0)) ? 2 : 1);
      }
    }
    if (dp > 0.1) { px(dx, idy - 7, 1); px(dx + 1, idy - 7, 2); }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sports_drink_bottle_mono;
},
function(){
const protein_shaker_mono = (() => {
  // プロテインシェイカー　12fps・48コマ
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

  const cx = 80, topY = 45, botY = 141;
  const out = new Uint8Array(S * S);

  function cupHalfW(y) {
    const v = Math.max(0, Math.min(1, (y - topY) / (botY - topY)));
    return 35.8 - v * 8.2;
  }

  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) out[yi * S + xi] = v;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    const liqBase = 71 + Math.sin(p * 2) * 3.5;
    out.fill(0);

    // 1. Tapered frosted translucent shaker cup with brown protein shake
    for (let y = topY; y <= botY + 5; y++) {
      const hw = cupHalfW(Math.min(botY, y));
      const row = y * S;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 3.2 + 5.2 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        if (hw - Math.abs(x - cx) < 2.8 || y > botArc - 2.8) { out[row + x] = 2; continue; }
        if (y > botArc - 8.2) {
          out[row + x] = bayer[y & 3][x & 3] < (y > botArc - 3.8 ? 7.2 : (u < -0.25 ? 0.0 : 3.2)) ? 2 : 1;
          continue;
        }
        if (Math.abs(u) > 0.87) {
          out[row + x] = u < 0 ? 1 : (bayer[y & 3][x & 3] < 4.5 ? 2 : 1);
          continue;
        }
        const wave = Math.sin(u * 4.2 + p) * 3.0;
        const ly = liqBase + wave;
        if (y < ly) {
          out[row + x] = bayer[y & 3][x & 3] < (u < -0.35 ? 0.0 : (u > 0.45 ? 4.4 : 1.4)) ? 2 : 1;
          continue;
        }
        if (y < ly + 7.2) {
          // Creamy frothy foam top edge
          const froth = ((x + (t >> 1)) % 5 === 0) ? 0.0 : 3.8;
          out[row + x] = bayer[y & 3][x & 3] < froth ? 2 : 1;
          continue;
        }
        let dens = 9.0;
        if (u > 0.45 || y > botArc - 16) dens = 12.0;
        else if (u < -0.30) dens = 6.2;
        out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // 2. Round silver wire blender ball churning visibly inside shake!
    const bx = cx + 4.4 + Math.sin(p) * 4.0;
    const by = 106 + Math.cos(p * 2) * 5.2;
    const br = 13.6;
    for (let dy = -16; dy <= 16; dy++) {
      for (let dx = -16; dx <= 16; dx++) {
        const d = Math.hypot(dx, dy);
        const onWire = Math.abs(d - br) < 1.9 || (d < br && (Math.abs(dy) < 1.5 || Math.abs(dx - dy * 0.6) < 1.5 || Math.abs(dx + dy * 0.6) < 1.5));
        if (!onWire) continue;
        const x = Math.round(bx + dx), y = Math.round(by + dy);
        const isEdge = Math.abs(d - br) > 1.2;
        px(x, y, isEdge ? 2 : (dx < 2 && dy < 2 ? 1 : (bayer[y & 3][x & 3] < 4.5 ? 2 : 1)));
      }
    }

    // 3. Horizontal measurement tick lines on right side (NO text/numbers!)
    for (let k = 0; k < 5; k++) {
      const ty = 63 + k * 15;
      const hw = cupHalfW(ty);
      const len = k % 2 === 0 ? 12 : 7;
      for (let dx = 0; dx < len; dx++) {
        const tx = Math.round(cx + hw * 0.78) - dx;
        px(tx, ty, 2);
        px(tx, ty + 1, 2);
        px(tx, ty - 1, 1);
      }
    }

    // 4. Chunky black screw lid + raised flip-top spout + carry loop
    for (let y = 28; y <= 46; y++) {
      const hw = y < 32 ? 34.8 : 38.6;
      const row = y * S;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        if (hw - Math.abs(x - cx) < 2.8 || y <= 29 || y >= 44) { out[row + x] = 2; continue; }
        const grip = y > 32 && y < 43 && (Math.floor(x / 5) & 1) === 0;
        let dens = grip ? 13.6 : 10.6;
        if (u > 0.45) dens = 14.5;
        else if (u < -0.35) dens = grip ? 9.2 : 5.4;
        if (u > -0.68 && u < -0.50) dens = 0.0;
        out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }
    // Hinged flip spout cap (left-center of lid)
    for (let y = 17; y <= 29; y++) {
      for (let x = cx - 20; x <= cx - 2; x++) {
        const edge = x <= cx - 18 || x >= cx - 4 || y <= 19;
        if (edge) px(x, y, 2);
        else px(x, y, bayer[y & 3][x & 3] < (x < cx - 12 ? 4.2 : 12.2) ? 2 : 1);
      }
    }
    // Carry loop handle on lid right
    for (let dy = 0; dy <= 14; dy++) {
      for (let dx = 0; dx <= 16; dx++) {
        const inOuter = dx >= 0 && dx <= 16 && dy >= 0 && dy <= 14;
        const inInner = dx >= 5 && dx <= 11 && dy >= 5 && dy <= 14;
        if (inOuter && !inInner) {
          const isEdge = dx <= 1 || dx >= 15 || dy <= 1 || (dy >= 4 && dx >= 4 && dx <= 12);
          px(cx + 12 + dx, 17 + dy, isEdge ? 2 : (dy < 4 ? 1 : 2));
        }
      }
    }

    // 5. Vertical white specular highlight
    for (let y = 54; y <= 130; y++) {
      const hw = cupHalfW(y);
      const lx = Math.round(cx - hw * 0.68);
      out[y * S + lx - 1] = 2;
      out[y * S + lx] = 1;
      out[y * S + lx + 1] = 1;
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return protein_shaker_mono;
},
function(){
const tomato_soup_cup_mono = (() => {
  // トマトスープカップ　12fps・48コマ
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

  const cx = 69, rimY = 74, rx = 48.5, ry = 21.8, botY = 134;
  const soupRx = 41.4, soupRy = 17.4;
  const base = new Uint8Array(S * S);
  const steamBuf = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(buf, x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) buf[yi * S + xi] = v;
  }

  // White ceramic soup cup with single rounded handle on RIGHT
  for (let y = 50; y <= botY + 2; y++) {
    const row = y * S;
    for (let x = 16; x <= 146; x++) {
      const dx = x - cx;
      const hx = cx + 47, hy = rimY + 27;
      const hdx = x - hx, hdy = y - hy;
      const dOut = (hdx / 19.6) * (hdx / 19.6) + (hdy / 19.2) * (hdy / 19.2);
      const dIn = ((hdx - 1) / 9.4) * ((hdx - 1) / 9.4) + (hdy / 10.2) * (hdy / 10.2);
      if (hdx > -6 && dOut <= 1.0 && dIn >= 1.0) {
        if (dOut > 0.78 || dIn < 1.24) base[row + x] = 2;
        else {
          const dens = hdy < -8 ? 0.0 : (hdy > 8 || hdx > 13 ? 8.8 : (dIn < 1.46 ? 4.4 : 1.4));
          base[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        }
      }
      if (y >= botY - 8 && y <= botY) {
        const hw = 25.8 - (y - (botY - 8)) * 0.9;
        const dSide = hw - Math.abs(dx);
        if (dSide >= 0) {
          if (dSide < 2.8 || y >= botY - 2.6) base[row + x] = 2;
          else base[row + x] = bayer[y & 3][x & 3] < (dx < -4 ? 0.8 : (dx > 8 ? 8.6 : 4.2)) ? 2 : 1;
          continue;
        }
      }
      if (y >= rimY && y <= botY - 5) {
        const v = (y - rimY) / (botY - 5 - rimY);
        const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.0)));
        const hw = 25.8 + (rx - 25.8) * curve;
        const dSide = hw - Math.abs(dx);
        if (dSide >= 0) {
          if (dSide < 2.9 || y > botY - 7.8) base[row + x] = 2;
          else {
            const u = dx / hw;
            let dens = 0.0;
            if (u > 0.72 || v > 0.84) dens = 8.4;
            else if (u > 0.44) dens = 4.6;
            else if (u > 0.08) dens = 1.6;
            if (u > -0.68 && u < -0.44 && v > 0.22 && v < 0.68) dens = 0.0;
            base[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
          }
          continue;
        }
      }
      const nx = dx / rx, ny = (y - rimY) / ry;
      const d = nx * nx + ny * ny;
      if (d <= 1.0 && d >= 0.66) {
        if (d > 0.92 || (d < 0.71 && d >= 0.66)) base[row + x] = 2;
        else if (d >= 0.78) base[row + x] = bayer[y & 3][x & 3] < (nx > 0.56 ? 3.8 : 0.0) ? 2 : 1;
        else base[row + x] = bayer[y & 3][x & 3] < (ny < 0 ? 5.6 : 2.2) ? 2 : 1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    const wobble = Math.sin(p) * 0.35;
    out.set(base);

    // Rich vivid red tomato soup with pure-white creamy spiral swirl!
    for (let y = Math.floor(rimY - soupRy); y <= Math.ceil(rimY + soupRy); y++) {
      const ny = (y - rimY) / soupRy;
      const row = y * S;
      for (let x = Math.floor(cx - soupRx); x <= Math.ceil(cx + soupRx); x++) {
        const nx = (x - cx) / soupRx;
        const r2 = nx * nx + ny * ny;
        if (r2 > 1.0) continue;
        const r = Math.sqrt(r2);
        const ang = Math.atan2(ny, nx) - wobble;
        const sp = Math.sin(r * 13.0 - ang);
        const isCream = (r <= 0.12) || (r > 0.08 && r < 0.72 && sp > 0.62 - (1 - r) * 0.16);
        if (isCream) {
          out[row + x] = 1;
        } else {
          const near = r > 0.08 && r < 0.76 && sp > 0.44 - (1 - r) * 0.16;
          let dens = 8.4;
          if (near) dens = 13.0;
          else if (r > 0.86 || ny < -0.6) dens = 11.8;
          else if (r > 0.70 && ny < -0.1) dens = 9.6;
          else if (nx < -0.25 && ny > -0.1 && ny < 0.52) dens = 6.2;
          out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        }
      }
    }

    // Rising white steam curl
    steamBuf.fill(0);
    const prog = t / N;
    for (let i = 0; i <= 38; i++) {
      const s = i / 38;
      const py = rimY - 15 - s * 42;
      if (py < 11) continue;
      const sx = cx - 4 + Math.sin(s * 5.0 - prog * Math.PI * 2) * 6.2;
      const rad = (s < 0.14 || s > 0.84) ? 1.8 : 2.8;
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
return tomato_soup_cup_mono;
},
function(){
const pumpkin_soup_cup_mono = (() => {
  // かぼちゃスープ　12fps・48コマ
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

  const cx = 78, rimY = 74, rx = 51.2, ry = 22.8, botY = 134;
  const soupRx = 43.6, soupRy = 18.2;
  const base = new Uint8Array(S * S);
  const steamBuf = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(buf, x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) buf[yi * S + xi] = v;
  }

  // Handleless light-brown earthenware soup bowl with glazed accent band
  for (let y = 48; y <= botY; y++) {
    const row = y * S;
    for (let x = 22; x <= 134; x++) {
      const dx = x - cx;
      if (y >= botY - 8 && y <= botY) {
        const hw = 28.0 - (y - (botY - 8)) * 0.9;
        const dSide = hw - Math.abs(dx);
        if (dSide >= 0) {
          if (dSide < 2.8 || y >= botY - 2.6) base[row + x] = 2;
          else base[row + x] = bayer[y & 3][x & 3] < (dx < -4 ? 5.6 : (dx > 8 ? 10.6 : 7.8)) ? 2 : 1;
          continue;
        }
      }
      if (y >= rimY && y <= botY - 5) {
        const v = (y - rimY) / (botY - 5 - rimY);
        const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.0)));
        const hw = 28.0 + (rx - 28.0) * curve;
        const dSide = hw - Math.abs(dx);
        if (dSide >= 0) {
          if (dSide < 2.9 || y > botY - 7.8) base[row + x] = 2;
          else {
            const u = dx / hw;
            let dens = 5.4;
            if (u < -0.55) dens = 2.8;
            else if (u < 0.12) dens = 5.4;
            else if (u < 0.55) dens = 8.4;
            else dens = 11.4;
            if (v > 0.85) dens = 11.8;
            if (u > -0.68 && u < -0.44 && v > 0.22 && v < 0.68) dens = 0.0;
            if (v > 0.16 && v < 0.24 && Math.abs(u) < 0.85) dens = u < 0 ? 2.2 : 9.4;
            base[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
          }
          continue;
        }
      }
      const nx = dx / rx, ny = (y - rimY) / ry;
      const d = nx * nx + ny * ny;
      if (d <= 1.0 && d >= 0.66) {
        if (d > 0.92 || (d < 0.71 && d >= 0.66)) base[row + x] = 2;
        else if (d >= 0.78) base[row + x] = bayer[y & 3][x & 3] < (nx > 0.56 ? 6.2 : 1.0) ? 2 : 1;
        else base[row + x] = bayer[y & 3][x & 3] < (ny < 0 ? 9.8 : 4.2) ? 2 : 1;
      }
    }
  }

  const flakes = [
    [-13, -4], [7, -2], [-2, 6.5], [15.5, 4.4], [-20, 2.2], [2.2, -6.5], [11, 0]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    const waveR = (t / N) * 0.88;
    out.set(base);

    // Thick velvety yellow-orange pumpkin soup with expanding creamy ripple ring
    for (let y = Math.floor(rimY - soupRy); y <= Math.ceil(rimY + soupRy); y++) {
      const ny = (y - rimY) / soupRy;
      const row = y * S;
      for (let x = Math.floor(cx - soupRx); x <= Math.ceil(cx + soupRx); x++) {
        const nx = (x - cx) / soupRx;
        const r2 = nx * nx + ny * ny;
        if (r2 > 1.0) continue;
        const r = Math.sqrt(r2);
        let dens = 3.2;
        if (r > 0.86 || ny < -0.6) dens = 7.4;
        else if (r > 0.70 && ny < -0.1) dens = 5.0;
        else if (nx < -0.22 && ny > -0.1 && ny < 0.55) dens = 1.0;
        if (Math.abs(r - waveR * 0.78) < 0.08 && r < 0.70) dens = 0.0;
        out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // Scattered crisp green parsley flakes gently drifting
    for (let i = 0; i < flakes.length; i++) {
      const [fx, fy] = flakes[i];
      const ox = Math.round(cx + fx + Math.sin(p + i * 1.1) * 1.6);
      const oy = Math.round(rimY + fy + Math.cos(p + i * 0.9) * 0.9);
      px(out, ox - 1, oy, 2); px(out, ox, oy, 2); px(out, ox + 1, oy, 2);
      px(out, ox, oy - 1, 2); px(out, ox + 1, oy + 1, 2);
    }

    // Two gentle steam wisps unwinding upward
    steamBuf.fill(0);
    for (let k = 0; k < 2; k++) {
      const phase = (t / N + k * 0.5) % 1;
      const bx0 = cx + (k === 0 ? -15.5 : 13.5);
      for (let i = 0; i <= 36; i++) {
        const s = i / 36;
        const py = rimY - 15 - s * 40;
        if (py < 11) continue;
        const sx = bx0 + Math.sin(s * 4.5 - phase * Math.PI * 2 + k) * 5.6;
        const rad = (s < 0.14 || s > 0.84) ? 1.8 : 2.7;
        const ri = Math.ceil(rad);
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy <= rad * rad) px(steamBuf, Math.round(sx + dx), Math.round(py + dy), 1);
          }
        }
      }
    }
    for (let y = 8; y < rimY - 10; y++) {
      const row = y * S;
      for (let x = 30; x < 126; x++) {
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
return pumpkin_soup_cup_mono;
},
function(){
const ginger_ale_glass_mono = (() => {
  // ジンジャーエール　12fps・48コマ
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
    return 32.5 - v * 4.8;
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

  function drawLimeSlice(lx, ly, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    for (let dy = -16; dy <= 16; dy++) {
      for (let dx = -16; dx <= 16; dx++) {
        const rx = dx * c + dy * s;
        const ry2 = -dx * s + dy * c;
        if (ry2 > 2.4) continue;
        const d = Math.hypot(rx, ry2);
        if (d > 15.2) continue;
        const x = Math.round(lx + dx), y = Math.round(ly + dy);
        if (d > 13.0 || ry2 > 0.6) { px(x, y, 2); continue; }
        if (d > 10.6) { px(x, y, bayer[y & 3][x & 3] < (ry2 < -3 ? 7.8 : 11.4) ? 2 : 1); continue; }
        if (d > 9.0) { px(x, y, 1); continue; }
        const spoke = Math.abs(rx) < 1.0 || Math.abs(Math.abs(rx) - Math.abs(ry2) * 0.9) < 1.0;
        px(x, y, spoke ? 1 : (bayer[y & 3][x & 3] < 3.6 ? 2 : 1));
      }
    }
  }

  const bubbles = [
    { bx: -15, off: 0, sp: 1 }, { bx: 6, off: 4, sp: 2 }, { bx: -4, off: 9, sp: 1 },
    { bx: 13, off: 14, sp: 2 }, { bx: -11, off: 19, sp: 1 }, { bx: 2, off: 24, sp: 2 },
    { bx: 17, off: 29, sp: 1 }, { bx: -17, off: 34, sp: 2 }, { bx: 9, off: 39, sp: 1 },
    { bx: -2, off: 43, sp: 1 }, { bx: -9, off: 17, sp: 1 }, { bx: 11, off: 27, sp: 1 }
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
        if (d <= 1.0 && ny <= 0.1) out[y * S + x] = d > 0.87 ? 2 : 1;
      }
    }

    // 2. Slender clear glass & pale amber sparkling ginger ale
    for (let y = topY; y <= botY + 6; y++) {
      const hw = halfW(Math.min(botY, y));
      const row = y * S;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 3.2 + 5.2 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        if (hw - Math.abs(x - cx) < 2.8 || y > botArc - 2.8) { out[row + x] = 2; continue; }
        if (y > botArc - 9.4) { out[row + x] = bayer[y & 3][x & 3] < (y > botArc - 4.6 ? 6.6 : (u < -0.2 ? 0.0 : 2.8)) ? 2 : 1; continue; }
        if (Math.abs(u) > 0.86) { out[row + x] = u < 0 ? 1 : (bayer[y & 3][x & 3] < 4.5 ? 2 : 1); continue; }
        if (y < liqY) { out[row + x] = bayer[y & 3][x & 3] < (u > 0.45 ? 3.5 : 0.8) ? 2 : 1; continue; }
        let dens = 4.6;
        if (u > 0.48 || y > botArc - 16) dens = 8.0;
        else if (u < -0.32) dens = 2.6;
        if (u > -0.60 && u < -0.22 && y > liqY + 21 && y < botArc - 30) dens = 0.4;
        out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // 3. Fizzy bright liquid meniscus ellipse (drawn behind ice & lime!)
    const hwL = halfW(liqY) - 3.8;
    for (let y = Math.floor(liqY - 7.8); y <= Math.ceil(liqY + 7.8); y++) {
      const ny = (y - liqY) / 7.4;
      const row = y * S;
      for (let x = Math.floor(cx - hwL); x <= Math.ceil(cx + hwL); x++) {
        const nx = (x - cx) / hwL;
        const d = nx * nx + ny * ny;
        if (d <= 1.0) out[row + x] = d > 0.72 ? 2 : (bayer[y & 3][x & 3] < 2.0 ? 2 : 1);
      }
    }

    // 4. Tucked thin lime slice & two bobbing ice cubes cleanly visible on top
    drawLimeSlice(cx + 9.6, 52 + Math.cos(p) * 2.6, -0.45 + Math.sin(p) * 0.08);
    drawIce(cx - 9.6, 48 + Math.sin(p) * 3.0, 17, 0.25 + Math.sin(p) * 0.08);
    drawIce(cx + 1.0, 78 + Math.cos(p + 1.0) * 2.6, 17, -0.22 + Math.cos(p) * 0.08);

    // 5. Energetic fine white carbonation bubbles rising continuously
    for (let i = 0; i < bubbles.length; i++) {
      const b = bubbles[i];
      const u = ((t * b.sp + b.off) % N) / N;
      const by = Math.round((botY - 17) - u * (botY - 17 - liqY));
      const bx = Math.round(cx + b.bx + Math.sin(u * Math.PI * 4 + b.off) * 2.2);
      px(bx, by, 1); px(bx + 1, by, 1); px(bx, by - 1, 1);
      if (b.off % 3 === 0) px(bx + 1, by + 1, 2);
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
      out[y * S + lx - 1] = 2;
      out[y * S + lx] = 1;
      out[y * S + lx + 1] = 1;
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ginger_ale_glass_mono;
},
function(){
const strawberry_parfait_mono = (() => {
  // いちごパフェ　12fps・48コマ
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

  const cx = 82, topY = 65, bowlBot = 125;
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
      else base[row + x] = bayer[y & 3][x & 3] < (u < -0.15 ? 0.0 : (u > 0.35 ? 6.4 : 2.6)) ? 2 : 1;
    }
  }
  for (let y = 136; y <= 145; y++) {
    const v = (y - 136) / 9;
    const hw = 13.0 + v * 20.6;
    const row = y * S;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const u = (x - cx) / hw;
      if (hw - Math.abs(x - cx) < 2.6 || y >= 143) base[row + x] = 2;
      else base[row + x] = bayer[y & 3][x & 3] < (u < -0.2 ? 0.0 : (u > 0.45 ? 6.8 : 2.4)) ? 2 : 1;
    }
  }
  // Tall fluted parfait glass with red strawberry / cream / rosy pink layers
  for (let y = topY; y <= bowlBot; y++) {
    const v = (y - topY) / (bowlBot - topY);
    const hw = 39.2 * (1 - v * 0.56) + Math.sin(v * Math.PI) * 4.8;
    const row = y * S;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const u = (x - cx) / hw;
      if (hw - Math.abs(x - cx) < 2.8 || y > bowlBot - 2.6) { base[row + x] = 2; continue; }
      if (Math.abs(u) > 0.88) { base[row + x] = u < 0 ? 1 : (bayer[y & 3][x & 3] < 4.5 ? 2 : 1); continue; }
      if (y > bowlBot - 7.0) { base[row + x] = bayer[y & 3][x & 3] < (u < -0.2 ? 0.0 : 4.2) ? 2 : 1; continue; }
      const wave = Math.sin(u * 4.5) * 2.6;
      const yy = y + wave;
      let dens = 8.4;
      if (yy > 108) dens = u > 0.38 ? 12.2 : 9.4;            // bottom rich red sauce
      else if (yy > 93) dens = u > 0.42 ? 4.4 : 0.4;         // white cream band
      else if (yy > 78) dens = u > 0.40 ? 7.4 : (u < -0.2 ? 2.6 : 4.8); // rosy berry cream
      else dens = u > 0.42 ? 11.4 : 8.2;                     // sliced red strawberries
      if (u > -0.70 && u < -0.54) dens = 0.0;                // fluted vertical glass sheen
      base[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
    }
  }
  // Swirled white whipped cream dome
  const tiers = [
    { y: 63.8, rx: 35.6, ry: 11.8 },
    { y: 53.0, rx: 27.6, ry: 10.8 },
    { y: 44.2, rx: 19.0, ry: 9.8 }
  ];
  for (const tr of tiers) {
    for (let y = Math.floor(tr.y - tr.ry); y <= Math.ceil(tr.y + tr.ry); y++) {
      const ny = (y - tr.y) / tr.ry;
      const row = y * S;
      for (let x = Math.floor(cx - tr.rx); x <= Math.ceil(cx + tr.rx); x++) {
        const nx = (x - cx) / tr.rx;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        if (d > 0.80) { base[row + x] = 2; continue; }
        let dens = 0.0;
        if (ny > 0.44 || nx > 0.54) dens = 5.4;
        else if (nx > 0.16 || ny > 0.2) dens = 2.0;
        base[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }
  }
  // Front glass rim lip
  for (let y = topY - 2; y <= topY + 7; y++) {
    for (let x = Math.floor(cx - 39.2); x <= Math.ceil(cx + 39.2); x++) {
      const nx = (x - cx) / 39.2;
      const ry2 = topY + 2.2 + Math.round(Math.sqrt(Math.max(0, 1 - nx * nx)) * 3.0);
      if (Math.abs(y - ry2) <= 1.2) base[y * S + x] = y === ry2 ? 1 : 2;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    const sway = Math.sin(p) * 2.4;
    out.set(base);

    // Moving glossy sheen gliding across whipped cream & glass flute
    const gx = cx - 15 + Math.round(Math.sin(p) * 16.0);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx + dy * dy <= 7) px(out, gx + dx, 54 + dy, 1);
      }
    }
    const spY = 74 + Math.round((t / N) * 38);
    px(out, cx - 24, spY, 1); px(out, cx - 23, spY, 1); px(out, cx - 22, spY, 1);
    if ((t % 12) < 6) {
      const sx0 = cx + 21, sy0 = 27;
      for (let k = -3; k <= 3; k++) { px(out, sx0 + k, sy0, 2); px(out, sx0, sy0 + k, 2); }
      px(out, sx0, sy0, 1);
    }

    // Swaying fresh green mint leaf beside strawberry
    const mx = cx + 18.4 + sway * 0.7, my = 39.0;
    for (let dy = -15; dy <= 13; dy++) {
      for (let dx = -8; dx <= 15; dx++) {
        const rx = dx * 0.78 + dy * 0.62;
        const ry2 = -dx * 0.62 + dy * 0.78;
        const lim = 7.0 * Math.cos((ry2 / 13.0) * 1.3);
        if (Math.abs(ry2) > 13.8 || Math.abs(rx) > lim + 2.0) continue;
        const x = Math.round(mx + dx), y = Math.round(my + dy);
        if (Math.abs(ry2) > 11.8 || Math.abs(rx) > lim) { px(out, x, y, 2); continue; }
        const dens = Math.abs(rx) < 0.8 ? 0.0 : (rx > 2.4 ? 9.8 : 5.4);
        px(out, x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
      }
    }

    // Whole glossy bright-red strawberry crowned on top with crisp silhouette!
    const sx = cx - 1.5 + sway * 1.1, sy = 32.0;
    for (let dy = -16; dy <= 16; dy++) {
      const v = (dy + 16) / 31;
      const hw = Math.sin(Math.pow(Math.max(0, Math.min(1, v)), 0.74) * Math.PI) * 16.5;
      for (let dx = -Math.ceil(hw + 3.2); dx <= Math.ceil(hw + 3.2); dx++) {
        const x = Math.round(sx + dx), y = Math.round(sy + dy);
        if (Math.abs(dx) > hw || dy > 13.5 || dy < -14.5) {
          if (Math.abs(dx) <= hw + 3.0 && dy <= 15.8 && dy >= -15.5) px(out, x, y, 2);
          continue;
        }
        const u = hw > 0 ? dx / hw : 0;
        let dens = 8.8;
        if (u > 0.46 || dy > 7.6) dens = 12.6;
        else if (u < -0.22 && dy < 2) dens = 0.0;
        if (((dx * 7 + dy * 13 + 90) % 27) === 0 && dy > -8 && Math.abs(u) < 0.72) dens = 0.0;
        px(out, x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
      }
    }
    // Strawberry leafy crown hull
    for (let dx = -12; dx <= 12; dx++) {
      const hy = Math.round(sy - 14.0 + (Math.abs(dx) % 6 < 3 ? 2.2 : 0));
      px(out, Math.round(sx + dx), hy - 2, 2);
      px(out, Math.round(sx + dx), hy - 1, dx < 2 ? 1 : 2);
      px(out, Math.round(sx + dx), hy, 2);
      px(out, Math.round(sx + dx), hy + 1, 2);
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return strawberry_parfait_mono;
},
function(){
const chocolate_parfait_mono = (() => {
  // チョコパフェ　12fps・48コマ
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

  const cx = 82, topY = 63, bowlBot = 125;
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
      else base[row + x] = bayer[y & 3][x & 3] < (u < -0.15 ? 0.0 : (u > 0.35 ? 6.4 : 2.6)) ? 2 : 1;
    }
  }
  for (let y = 136; y <= 145; y++) {
    const v = (y - 136) / 9;
    const hw = 13.0 + v * 20.6;
    const row = y * S;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const u = (x - cx) / hw;
      if (hw - Math.abs(x - cx) < 2.6 || y >= 143) base[row + x] = 2;
      else base[row + x] = bayer[y & 3][x & 3] < (u < -0.2 ? 0.0 : (u > 0.45 ? 6.8 : 2.4)) ? 2 : 1;
    }
  }
  // Tall layered clear parfait glass
  for (let y = topY; y <= bowlBot; y++) {
    const v = (y - topY) / (bowlBot - topY);
    const hw = 38.0 * (1 - v * 0.54) + Math.sin(v * Math.PI) * 4.0;
    const row = y * S;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const u = (x - cx) / hw;
      if (hw - Math.abs(x - cx) < 2.8 || y > bowlBot - 2.6) { base[row + x] = 2; continue; }
      if (Math.abs(u) > 0.88) { base[row + x] = u < 0 ? 1 : (bayer[y & 3][x & 3] < 4.5 ? 2 : 1); continue; }
      if (y > bowlBot - 7.0) { base[row + x] = bayer[y & 3][x & 3] < (u < -0.2 ? 0.0 : 4.2) ? 2 : 1; continue; }
      const wave = Math.sin(u * 4.5) * 2.4;
      const yy = y + wave;
      let dens = 13.4;
      if (yy > 106) dens = u < -0.2 ? 11.4 : 13.8;          // dark bottom choco sauce
      else if (yy > 90) dens = u > 0.42 ? 4.4 : 0.4;         // white cream band
      else if (yy > 75) dens = u > 0.40 ? 12.6 : (u < -0.2 ? 7.8 : 10.2); // choco mousse
      else dens = u > 0.42 ? 4.4 : 0.4;                      // upper white cream band
      if (u > -0.70 && u < -0.54) dens = 0.0;
      base[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
    }
  }
  // Diagonal chunky molded chocolate bar piece on top-right
  for (let dy = -21; dy <= 16; dy++) {
    for (let dx = -15; dx <= 15; dx++) {
      const rx = dx * 0.90 + dy * 0.42;
      const ry = -dx * 0.42 + dy * 0.90;
      if (Math.abs(rx) > 14.0 || Math.abs(ry) > 18.2) continue;
      const x = Math.round(cx + 17.5 + dx), y = Math.round(37 + dy);
      if (Math.abs(rx) > 11.8 || Math.abs(ry) > 16.0) { base[y * S + x] = 2; continue; }
      let dens = 10.6;
      if (Math.abs(rx) < 1.8 || Math.abs(ry) < 1.8) dens = 14.8; // square molded bar groove
      else if (rx < -2.0 && ry < -2.0) dens = 6.2;
      else if (rx > 5.4 || ry > 8.6) dens = 13.6;
      base[y * S + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
    }
  }
  // Two golden banana rounds tucked left of cream
  for (const [bx, by] of [[cx - 21.5, 50.0], [cx - 14.6, 38.4]]) {
    for (let dy = -12; dy <= 12; dy++) {
      for (let dx = -12; dx <= 12; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 11.8) continue;
        const x = Math.round(bx + dx), y = Math.round(by + dy);
        if (d > 9.4) base[y * S + x] = 2;
        else {
          let dens = 0.8;
          if (d > 7.2 && (dx > 0 || dy > 0)) dens = 4.2;
          if (Math.abs(dx) < 1.4 && Math.abs(dy) < 1.4) dens = 6.8;
          base[y * S + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
        }
      }
    }
  }
  // Swirled white whipped cream dome
  const tiers = [
    { y: 62.6, rx: 34.4, ry: 11.2 },
    { y: 51.8, rx: 26.4, ry: 10.4 },
    { y: 42.2, rx: 17.6, ry: 9.0 }
  ];
  for (const tr of tiers) {
    for (let y = Math.floor(tr.y - tr.ry); y <= Math.ceil(tr.y + tr.ry); y++) {
      const ny = (y - tr.y) / tr.ry;
      const row = y * S;
      for (let x = Math.floor(cx - tr.rx); x <= Math.ceil(cx + tr.rx); x++) {
        const nx = (x - cx) / tr.rx;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        if (d > 0.80) { base[row + x] = 2; continue; }
        let dens = 0.0;
        if (ny > 0.44 || nx > 0.54) dens = 5.4;
        else if (nx > 0.16 || ny > 0.2) dens = 2.0;
        base[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }
  }
  // Front rim lip
  for (let y = topY - 2; y <= topY + 7; y++) {
    for (let x = Math.floor(cx - 38.0); x <= Math.ceil(cx + 38.0); x++) {
      const nx = (x - cx) / 38.0;
      const ry2 = topY + 2.2 + Math.round(Math.sqrt(Math.max(0, 1 - nx * nx)) * 3.0);
      if (Math.abs(y - ry2) <= 1.2) base[y * S + x] = y === ry2 ? 1 : 2;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sheenPos = t / N;
    out.set(base);

    // Graceful scalloped glossy chocolate sauce drips hugging the curved cream crown!
    const dripList = [
      { ox: -10, len: 18, w: 3.4 },
      { ox: -2, len: 24, w: 4.0 },
      { ox: 6, len: 20, w: 3.6 },
      { ox: 13, len: 12, w: 3.0 }
    ];
    for (let x = cx - 15; x <= cx + 15; x++) {
      const topCap = 36 + ((x - cx) * (x - cx)) * 0.025;
      for (let y = Math.round(topCap); y <= 44; y++) {
        const hitSheen = Math.abs((y - 36) / 28 - sheenPos) < 0.14 && x < cx - 2;
        px(out, x, y, hitSheen ? 1 : (bayer[y & 3][x & 3] < (x > cx + 4 ? 14.0 : 11.4) ? 2 : 1));
      }
    }
    for (const d of dripList) {
      for (let i = 0; i <= d.len; i++) {
        const py = 40 + i;
        const px0 = cx + d.ox;
        const hw = i > d.len - 4 ? d.w * 1.15 : d.w * 0.85;
        for (let wx = -Math.ceil(hw + 1); wx <= Math.ceil(hw + 1); wx++) {
          const x = Math.round(px0 + wx);
          if (Math.abs(wx) > hw || i >= d.len - 1) { px(out, x, py, 2); continue; }
          const hitSheen = Math.abs((i + 4) / 28 - sheenPos) < 0.15 && wx < 0;
          px(out, x, py, hitSheen ? 1 : (bayer[py & 3][x & 3] < (wx > 0 ? 14.2 : 11.2) ? 2 : 1));
        }
      }
    }

    // Sparkling star glinting on chocolate bar corner
    if ((t % 24) < 12) {
      const sx = cx + 18, sy = 22;
      const r = (t % 12) < 6 ? 5 : 3;
      for (let k = -r; k <= r; k++) { px(out, sx + k, sy, 2); px(out, sx, sy + k, 2); }
      for (let k = -r + 1; k <= r - 1; k++) { px(out, sx + k, sy, 1); px(out, sx, sy + k, 1); }
      px(out, sx, sy, 1);
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return chocolate_parfait_mono;
},
function(){
const basque_cheesecake_mono = (() => {
  // バスクチーズケーキ　12fps・48コマ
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

  const out = new Uint8Array(S * S);

  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) out[yi * S + xi] = v;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    const dip = (0.5 - 0.5 * Math.cos(p)) * 4.6;
    const sheenU = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(p));
    out.fill(0);

    // Classic 3/4 wedge slice of Basque cheesecake
    const p0x = 16, p0y = 78;
    const p1x = 98, p1y = 29;
    const p2x = 136, p2y = 71;
    const height = 53;

    // 1. Cut flat front face showing soft oozy creamy yellow interior!
    for (let s = 0; s <= 240; s++) {
      const u = s / 240;
      const x = Math.round(p0x + (p2x - p0x) * u);
      const sag = Math.sin(u * Math.PI) * dip;
      const yTop = p0y + (p2y - p0y) * u + sag;
      const yBot = p0y + height + (p2y - p0y) * u - Math.sin(u * Math.PI) * 2.6;
      for (let y = Math.floor(yTop); y <= Math.ceil(yBot); y++) {
        const v = (y - yTop) / Math.max(1, yBot - yTop);
        if (u < 0.025 || y >= yBot - 2.6) { px(x, y, 2); continue; }
        let dens = 1.6;
        if (v < 0.13) dens = u < 0.5 ? 7.8 : 11.4; // caramelized top crust lip
        else if (v > 0.88) dens = 5.4;            // baked bottom rim
        else if (u > 0.90) dens = 11.4;           // toasted outer right rind wall
        else if (u > 0.82) dens = 8.4;
        else if (v > 0.24 && v < 0.78 && u > 0.16 && u < 0.74) {
          dens = (v > 0.34 && v < 0.66 && u > 0.28 && u < 0.66) ? 0.0 : 0.8; // luscious soft center
        }
        if (Math.abs(u - sheenU) < 0.08 && v > 0.32 && v < 0.68 && u < 0.78) dens = 0.0;
        if (u < 0.06 && v > 0.14 && v < 0.86) dens = 3.8;
        px(x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
      }
    }

    // 2. Curved deeply browned rustic outer right side wall
    for (let s = 0; s <= 70; s++) {
      const u = s / 70;
      const x = Math.round(p2x + Math.sin(u * Math.PI) * 4.0 - u * 2.4);
      const yTop = p2y + u * 4.4;
      const yBot = p2y + height - 3.2;
      for (let y = Math.floor(yTop); y <= Math.ceil(yBot); y++) {
        if (s > 60 || y >= yBot - 2.2) px(x, y, 2);
        else px(x, y, bayer[y & 3][x & 3] < (Math.sin(y * 0.32) > 0.2 ? 9.4 : 12.2) ? 2 : 1);
      }
    }

    // 3. Deeply caramelized dark charred baked top crust (curved outer right arc!)
    for (let tX = 0; tX <= 240; tX++) {
      const u = tX / 240;
      const backX = p0x + (p1x - p0x) * u;
      const backY = p0y + (p1y - p0y) * u;
      const frontX = p0x + (p2x - p0x) * u;
      const frontY = p0y + (p2y - p0y) * u;
      const steps = Math.max(1, Math.ceil(Math.hypot(frontX - backX, frontY - backY) * 1.4));
      for (let j = 0; j <= steps; j++) {
        const w = j / steps;
        const bulge = u > 0.72 ? Math.sin(w * Math.PI) * ((u - 0.72) / 0.28) * 8.4 : 0;
        const px2 = Math.round(backX + (frontX - backX) * w + bulge);
        const sag = Math.sin(u * Math.PI) * Math.sin(w * Math.PI) * dip;
        const py2 = Math.round(backY + (frontY - backY) * w + sag);
        const onRim = (u < 0.025 || u > 0.985 || w < 0.03 || w > 0.97);
        if (onRim) { px(px2, py2, 2); continue; }
        const rCenter = Math.hypot((u - 0.62) * 1.25, (w - 0.48) * 1.35);
        const crinkle = Math.sin(px2 * 0.22 + py2 * 0.16) * 0.14;
        let dens = 11.4;
        if (u > 0.90 || w < 0.08 || w > 0.92) dens = (w < 0.25 && u < 0.85) ? 6.2 : 8.4;
        else if (rCenter + crinkle < 0.34) dens = 14.2;
        else if (rCenter + crinkle < 0.54) dens = 11.6;
        else dens = 8.4;
        if (Math.abs(u - sheenU) < 0.11 && w > 0.25 && w < 0.70 && dens > 10) dens = 6.2;
        if (Math.abs(u - sheenU) < 0.045 && w > 0.35 && w < 0.58 && u > 0.35) dens = 2.0;
        px(px2, py2, bayer[py2 & 3][px2 & 3] < dens ? 2 : 1);
      }
    }

    // 4. Crisp front edge separation ridge between dark burnt top and pale creamy interior
    for (let s = 0; s <= 240; s++) {
      const u = s / 240;
      const x = Math.round(p0x + (p2x - p0x) * u);
      const sag = Math.sin(u * Math.PI) * dip;
      const yTop = Math.round(p0y + (p2y - p0y) * u + sag);
      px(x, yTop, 2);
      px(x, yTop + 1, 2);
      px(x, yTop + 2, u < 0.38 ? 1 : 2);
    }

    // 5. Little crisp baked crust crumbs along back edge
    for (const [cx2, cy2] of [[p1x + 3, p1y + 3], [p1x + 7, p1y + 8], [p1x + 11, p1y + 13]]) {
      px(cx2, cy2, 2); px(cx2 + 1, cy2, 2); px(cx2, cy2 + 1, 2);
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return basque_cheesecake_mono;
},
function(){
const souffle_pancake_mono = (() => {
  // スフレパンケーキ　12fps・48コマ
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

  const cx = 78;
  const out = new Uint8Array(S * S);

  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) out[yi * S + xi] = v;
  }

  function drawPancakeLayer(topY, rx, ry, thickness, squashW) {
    const erx = rx + squashW;
    // Tall fluffy cylindrical side
    for (let y = Math.floor(topY); y <= Math.ceil(topY + thickness + ry); y++) {
      const row = y * S;
      for (let x = Math.floor(cx - erx - 2); x <= Math.ceil(cx + erx + 2); x++) {
        const u = (x - cx) / erx;
        if (Math.abs(u) > 1.0) continue;
        const arcTop = topY + ry * Math.sqrt(Math.max(0, 1 - u * u));
        const arcBot = topY + thickness + ry * Math.sqrt(Math.max(0, 1 - u * u));
        if (y < arcTop - 1.0 || y > arcBot) continue;
        if (erx - Math.abs(x - cx) < 2.8 || y > arcBot - 2.6) { out[row + x] = 2; continue; }
        const relV = (y - arcTop) / Math.max(1, thickness);
        let dens = 1.6;
        if (u > 0.52 || relV > 0.85) dens = 5.4;
        else if (u > 0.14 || relV > 0.65) dens = 3.2;
        else if (u < -0.32 && relV < 0.62) dens = 0.0;
        // Soft golden toasted rim bands right at top and bottom seams
        if (relV < 0.12) dens = u > 0.3 ? 10.6 : 7.6;
        else if (relV > 0.88) dens = 10.2;
        // Tiny airy souffle sponge pore specks
        if (((x * 11 + y * 19) % 61) === 0 && relV > 0.22 && relV < 0.78 && dens < 7) dens = 6.2;
        out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }
    // Softly browned flat golden top ellipse
    for (let y = Math.floor(topY - ry - 2); y <= Math.ceil(topY + ry + 2); y++) {
      const ny = (y - topY) / ry;
      const row = y * S;
      for (let x = Math.floor(cx - erx); x <= Math.ceil(cx + erx); x++) {
        const nx = (x - cx) / (erx * 0.94);
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        if (d > 0.89) { out[row + x] = 2; continue; }
        let dens = 7.6;
        if (nx < -0.15 && ny < 0.25) dens = 5.0;
        else if (nx > 0.42 || ny > 0.42) dens = 10.6;
        out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    const bounce = Math.sin(p * 2);
    const dy1 = bounce * 3.0;
    const dy2 = bounce * 1.3;
    const sq1 = -bounce * 2.2;
    const sq2 = -bounce * 1.1;
    out.fill(0);

    // 1. Lower fluffy souffle pancake
    drawPancakeLayer(87 + dy2, 54.0, 17.8, 34.5, sq2);

    // 2. Upper fluffy souffle pancake stacked generously on top
    drawPancakeLayer(45 + dy1, 51.0, 16.8, 36.8, sq1);

    // 3. Glossy rich amber maple syrup pooling on top & dripping playfully down!
    const syrupTopY = 45 + dy1;
    for (let y = Math.floor(syrupTopY - 9); y <= Math.ceil(syrupTopY + 13); y++) {
      const ny = (y - syrupTopY) / 10.4;
      const row = y * S;
      for (let x = cx - 35; x <= cx + 33; x++) {
        const nx = (x - cx) / 32.5;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        if (d > 0.82) { out[row + x] = 2; continue; }
        let dens = 10.2;
        if (nx > 0.4 || ny > 0.4) dens = 13.0;
        else if (nx < -0.15 && ny < 0.15) dens = 7.4;
        if (nx > -0.55 && nx < -0.25 && ny > -0.35 && ny < 0.0) dens = 0.0;
        out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }
    const drips = [
      { dx: -24, len: 39 },
      { dx: -6.5, len: 63 },
      { dx: 13, len: 47 },
      { dx: 28, len: 30 }
    ];
    for (const dr of drips) {
      const startY = syrupTopY + 6;
      for (let i = 0; i <= dr.len; i++) {
        const py = Math.round(startY + i);
        const px0 = cx + dr.dx + Math.sin(i * 0.12) * 1.3;
        const w = i > dr.len - 9 ? 4.8 : 3.2;
        for (let wx = -Math.ceil(w + 1.5); wx <= Math.ceil(w + 1.5); wx++) {
          const x = Math.round(px0 + wx);
          if (Math.abs(wx) > w || i >= dr.len - 1) { px(x, py, 2); continue; }
          let dens = wx > 0.5 ? 12.6 : (wx < -0.5 ? 7.6 : 10.2);
          if (i > dr.len - 7 && wx < -0.5) dens = 0.0; // glossy bead glint
          px(x, py, bayer[py & 3][x & 3] < dens ? 2 : 1);
        }
      }
    }

    // 4. Neat tilted isometric square pat of white melting butter on top!
    const bx = cx - 2, by = 37.0 + dy1;
    for (let dy = -14; dy <= 12; dy++) {
      for (let dx = -19; dx <= 19; dx++) {
        const u = dx + dy * 0.2;
        const top = (dy < -2 && Math.abs(u) + Math.abs(dy + 7.0) * 2.1 < 18.5);
        const frontL = (dy >= -2 && dy <= 7.8 && dx >= -15 && dx <= 0);
        const frontR = (dy >= -2 && dy <= 7.8 && dx > 0 && dx <= 15);
        const x = Math.round(bx + dx), y = Math.round(by + dy);
        if (top) {
          const rim = Math.abs(u) + Math.abs(dy + 7.0) * 2.1 > 15.6;
          px(x, y, rim ? 2 : 1);
        } else if (frontL) {
          px(x, y, (dx <= -13 || dy >= 5.6 || dy === -2) ? 2 : (bayer[y & 3][x & 3] < 1.6 ? 2 : 1));
        } else if (frontR) {
          px(x, y, (dx >= 13 || dy >= 5.6 || dy === -2) ? 2 : (bayer[y & 3][x & 3] < 4.6 ? 2 : 1));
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
return souffle_pancake_mono;
},
function(){
const fruit_sandwich_mono = (() => {
  // フルーツサンド　12fps・48コマ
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

  const out = new Uint8Array(S * S);

  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) out[yi * S + xi] = v;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    const bounce = Math.sin(p * 2) * 2.2;
    const gleam = 0.5 + 0.5 * Math.sin(p);
    out.fill(0);

    const cx = 73, topY = 40 + bounce * 0.4, botY = 122, maxHW = 49.0;
    const depthX = 15.5, depthY = -11.0;

    // 1. Back crustless white shokupan bread triangle peeking up-right
    for (let y = Math.floor(topY + depthY - 2); y <= Math.ceil(botY + depthY + 2); y++) {
      const v = (y - (topY + depthY)) / (botY - topY);
      if (v < -0.02 || v > 1.02) continue;
      const hw = maxHW * Math.max(0, v);
      const row = y * S;
      for (let x = Math.floor(cx + depthX - hw - 2); x <= Math.ceil(cx + depthX + hw + 2); x++) {
        const u = hw > 0 ? (x - (cx + depthX)) / hw : 0;
        const onRim = (v < 0.025 || v > 0.96 || Math.abs(u) > 0.93);
        if (onRim) { out[row + x] = 2; continue; }
        let dens = 2.0;
        if (u > 0.65 || v > 0.90) dens = 6.2;
        else if (u > 0.25) dens = 3.8;
        if (((x * 13 + y * 17) % 67) === 0 && dens < 5) dens += 3.5; // soft bread crumb pore
        out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // 2. Generous pure-white whipped cream cross-section filling
    for (let y = Math.floor(topY + 2); y <= Math.ceil(botY); y++) {
      const v = (y - (topY + 2)) / (botY - (topY + 2));
      const hw = (maxHW - 1.0) * v + Math.sin(v * Math.PI) * 2.4;
      const row = y * S;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = hw > 0 ? (x - cx) / hw : 0;
        if (hw - Math.abs(x - cx) < 2.8) { out[row + x] = 2; continue; }
        let dens = 0.0;
        if (v > 0.88 || u > 0.72) dens = 4.2;
        else if (u > 0.36 || v > 0.72) dens = 1.6;
        out[row + x] = bayer[y & 3][x & 3] < dens ? 2 : 1;
      }
    }

    // 3. Plump halved strawberry cross-section (heart/teardrop top, pointed tip bottom!)
    const sx = cx, sy = 75 + bounce * 0.3;
    for (let dy = -14; dy <= 16; dy++) {
      const v = (dy + 13) / 29;
      if (v < 0 || v > 1.0) continue;
      // Wide rounded shoulders at top (dy=-10..-2), tapering smoothly to berry tip at bottom!
      const hw = (1 - Math.pow(v, 1.35)) * 16.5 * Math.min(1, Math.sin(Math.min(1, v * 3.0) * Math.PI * 0.5) * 1.15);
      for (let dx = -Math.ceil(hw + 2.6); dx <= Math.ceil(hw + 2.6); dx++) {
        if (dy < -9 && Math.abs(dx) < 2.2) continue;
        const x = Math.round(sx + dx), y = Math.round(sy + dy);
        if (Math.abs(dx) > hw || dy > 14.5 || dy < -12.5) {
          if (Math.abs(dx) <= hw + 2.4 && dy <= 16.2 && dy >= -14.0) px(x, y, 2);
          continue;
        }
        const u = hw > 0 ? dx / hw : 0;
        let dens = 9.4;
        if (u > 0.62 || dy > 10.6) dens = 13.0;
        const coreDist = Math.hypot(dx / 6.2, (dy + 1.0) / 8.8);
        if (coreDist < 0.72) dens = 0.0; // crisp pale heart-shaped inner core
        else if (gleam > 0.58 && dx <= -4.4 && dy <= -2 && dy >= -9) dens = 0.0;
        px(x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
      }
    }

    // 4. Vivid green kiwi cross-section (lower-left, white core + radial black seeds!)
    const kx = cx - 21.0, ky = 103.5 + bounce * 0.2;
    for (let dy = -16; dy <= 16; dy++) {
      for (let dx = -16; dx <= 16; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 15.6) continue;
        const x = Math.round(kx + dx), y = Math.round(ky + dy);
        if (d > 13.2) { px(x, y, 2); continue; }
        let dens = 5.4;
        if (d > 10.8) dens = (dx > 2 || dy > 2) ? 9.4 : 6.4;
        else if (d < 4.5) dens = 0.0;
        else if (d > 5.4 && d < 8.0 && (((Math.atan2(dy, dx) * 4.2 + 12) % 1) < 0.34)) dens = 16.0;
        if (gleam > 0.55 && dx <= -4 && dy <= -4 && d < 10) dens = 0.0;
        px(x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
      }
    }

    // 5. Juicy orange mikan wedge cross-section (lower-right, crisp white segment spokes!)
    const ox = cx + 21.0, oy = 104.5 + bounce * 0.2;
    for (let dy = -14; dy <= 14; dy++) {
      for (let dx = -16; dx <= 16; dx++) {
        const d = (dx / 13.8) * (dx / 13.8) + (dy / 12.0) * (dy / 12.0);
        if (d > 1.38) continue;
        const x = Math.round(ox + dx), y = Math.round(oy + dy);
        if (d > 0.96) { px(x, y, 2); continue; }
        let dens = 3.2;
        if (d > 0.72) dens = (dx > 2 || dy > 2) ? 7.6 : 4.2;
        if (Math.abs(dx) < 1.2 || Math.abs(dy) < 1.1 || Math.abs(Math.abs(dx) - Math.abs(dy) * 1.12) < 1.1) dens = 0.0;
        else if (gleam > 0.5 && dx < 0 && dy < 0) dens = 0.0;
        px(x, y, bayer[y & 3][x & 3] < dens ? 2 : 1);
      }
    }

    // 6. Clean front crustless shokupan bread edges (left diagonal + bottom edge)
    for (let s = 0; s <= 180; s++) {
      const u = s / 180;
      const lx = cx - maxHW * u;
      const ly = topY + (botY - topY) * u;
      for (let d = 0; d <= 8; d++) {
        const px2 = Math.round(lx - d * 0.9), py2 = Math.round(ly - d * 0.25);
        px(px2, py2, (d === 0 || d >= 6) ? 2 : (bayer[py2 & 3][px2 & 3] < 1.6 ? 2 : 1));
      }
    }
    for (let x = Math.floor(cx - maxHW - 6); x <= Math.ceil(cx + maxHW + 2); x++) {
      px(x, 121, 2);
      px(x, 122, 1); px(x, 123, 1);
      px(x, 124, bayer[124 & 3][x & 3] < 3.2 ? 2 : 1);
      px(x, 125, 2); px(x, 126, 2);
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fruit_sandwich_mono;
}
]);
