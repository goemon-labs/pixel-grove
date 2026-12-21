window.pixelBatch("1921-mono",[
function(){
const skis_mono = (() => {
  // スキー板　12fps・44コマ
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Precompute single tall curved red ski sprite (30x126) with bold white racing stripes & black binding!
  const sw = 32, sh = 128, scx = 16;
  const ski = new Uint8Array(sw * sh);
  for (let y = 2; y < sh - 2; y++) {
    const v = (y - 2) / (sh - 4);
    // Pointed curved ski tip at top, square rounded tail at bottom!
    const hw = v < 0.20 ? 11.5 * Math.pow(v / 0.20, 0.52) : (v > 0.94 ? 11.5 * Math.sqrt(Math.max(0, 1 - ((v - 0.94) / 0.06) ** 2)) : 11.5);
    for (let x = 0; x < sw; x++) {
      const lx = x - scx;
      const ax = Math.abs(lx);
      if (ax > hw) continue;
      if (ax > hw - 2.6 || y < 5 || y > sh - 5) { ski[y * sw + x] = 2; continue; }
      const b = bayer[y & 3][x & 3];

      // Black boot binding block mounted slightly below middle!
      if (y >= 54 && y <= 84) {
        if (y <= 56 || y >= 82 || (y >= 68 && y <= 70)) { ski[y * sw + x] = 2; continue; }
        let d = (y < 68 ? 10.6 : 11.8) + (lx / hw) * 2.5;
        if (lx < -2 && y < 65) d = 1.6;
        if (y > 60 && y < 65 && Math.abs(lx) < 5) d = 2.0; // metal toe clamp
        ski[y * sw + x] = b < d ? 2 : 1;
        continue;
      }

      // Bold white racing stripe bands running across curved red ski surface!
      if ((y >= 24 && y <= 36) || (y >= 102 && y <= 112) || (Math.abs(lx) < 2.8 && y > 10 && y < 52)) {
        ski[y * sw + x] = b < (lx > 4 ? 2.0 : 0.0) ? 2 : 1;
        continue;
      }

      // Glossy red ski deck halftone
      let d = 7.4 + (lx / hw) * 3.8 + v * 1.4;
      if (lx < -3 && v < 0.45) d = 1.2;
      ski[y * sw + x] = b < d ? 2 : 1;
    }
  }

  function blitSki(pivotX, pivotY, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const lpx = scx, lpy = 112;
    for (let y = 10; y < size - 10; y++) {
      const dy = y - pivotY;
      for (let x = 14; x < size - 14; x++) {
        const dx = x - pivotX;
        const i = Math.round(dx * c + dy * s + lpx);
        const j = Math.round(-dx * s + dy * c + lpy);
        if (i >= 0 && i < sw && j >= 0 && j < sh) {
          const v = ski[j * sw + i];
          if (v) data[y * size + x] = v === 2 ? BLACK : WHITE;
        }
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 44;
    const spread = 0.21 + 0.20 * pulse(t, 1, 13, 15, 29) - 0.19 * pulse(t, 29, 34, 35, 43);
    blitSki(66, 128, -spread);
    blitSki(90, 128, spread);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return skis_mono;
},
function(){
const surfboard_mono = (() => {
  // サーフボード　12fps・52コマ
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

  // Precompute tall vertical cyan surfboard sprite with crisp white center stringer stripe & bottom skeg fin!
  const bw = 72, bh = 132, bcx = 34;
  const buf = new Uint8Array(bw * bh);

  for (let y = 4; y < bh - 2; y++) {
    const v = (y - 4) / (bh - 8);
    // Pointed nose top, graceful curved width peaking ~42%, rounded pintail bottom!
    let hw = 0;
    if (v <= 0.96) {
      hw = 27 * Math.sin(Math.pow(v / 0.96, 0.72) * Math.PI);
      if (v > 0.85) hw = Math.max(hw, 10 * (1 - (v - 0.85) / 0.11));
    }
    for (let x = 0; x < bw; x++) {
      const lx = x - bcx;
      const b = bayer[y & 3][x & 3];

      // Curved swept bottom skeg fin solidly attached to bottom-right tail!
      if (y >= 94 && y <= 125 && lx >= 4 && lx <= 31) {
        const fu = (y - 94) / 31;
        const fL = 6 + fu * 9;
        const fR = 13 + Math.sin(fu * Math.PI * 0.65) * 16;
        if (lx >= fL && lx <= fR) {
          buf[y * bw + x] = (lx < fL + 2.4 || lx > fR - 2.4 || y > 122) ? 2 : (b < (8.5 + fu * 3.0) ? 2 : 1);
        }
      }

      if (Math.abs(lx) > hw || v > 0.96) continue;
      if (Math.abs(lx) > hw - 2.9 || v < 0.025 || v > 0.935) { buf[y * bw + x] = 2; continue; }

      // Crisp white center racing stringer line!
      if (Math.abs(lx) <= 2.6) { buf[y * bw + x] = 1; continue; }
      if (Math.abs(lx) <= 4.0) { buf[y * bw + x] = 2; continue; }

      // Light-toned glossy cyan fiberglass deck halftone!
      const nx = lx / Math.max(1, hw);
      let den = 3.6 + nx * 4.4 + v * 1.4;
      if (nx < -0.35 && v > 0.15 && v < 0.78) den = 0.0; // crisp sunlit deck sheen!
      else if (nx < -0.15 && v > 0.10 && v < 0.85) den = 1.6;
      buf[y * bw + x] = b < den ? 2 : 1;
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 52;
    const slope = Math.sin(t * Math.PI / 26);
    const ang = 0.145 * slope;
    const c = Math.cos(ang), s = Math.sin(ang);
    const px = 76, py = 82, lpx = bcx, lpy = 68;

    for (let y = 8; y < size - 8; y++) {
      const dy = y - py;
      for (let x = 24; x < size - 24; x++) {
        const dx = x - px;
        const i = Math.round(dx * c + dy * s + lpx);
        const j = Math.round(-dx * s + dy * c + lpy);
        if (i >= 0 && i < bw && j >= 0 && j < bh) {
          const v = buf[j * bw + i];
          if (v) data[y * size + x] = v === 2 ? BLACK : WHITE;
        }
      }
    }

    // Flowing curved edge sparkle sliding downward along rounded left rail!
    if (t < 32) {
      const gy = Math.round(30 + t * 2.9);
      const v = (gy - 14) / 124;
      const hw = 27 * Math.sin(Math.pow(Math.max(0.05, Math.min(0.95, v)), 0.72) * Math.PI);
      const gx = Math.round(px - hw * 0.72 + (gy - py) * slope * 0.15);
      for (let j = -3; j <= 3; j++) for (let i = -2; i <= 2; i++) {
        data[(gy + j) * size + (gx + i)] = WHITE;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return surfboard_mono;
},
function(){
const boxingglove_mono = (() => {
  // ボクシンググローブ　12fps・36コマ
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Smooth-min for organic continuous leather glove union!
  function smin(a, b, k) {
    const h = Math.max(k - Math.abs(a - b), 0) / k;
    return Math.min(a, b) - h * h * k * 0.25;
  }

  // Precompute unified plump red leather boxing glove fist + attached thumb + wrist neck! (122x104)
  const gw = 122, gh = 104;
  const glove = new Uint8Array(gw * gh);
  for (let y = 2; y < gh - 2; y++) {
    for (let x = 2; x < gw - 2; x++) {
      const b = bayer[y & 3][x & 3];
      // 1. Main plump padded fist dome (centered around 50, 44)
      const dFist = (Math.hypot((x - 50) / 43, (y - 44) / 39) - 1.0) * 40;
      // 2. Wrist heel tapering down into cuff (centered around 52, 82)
      const dWrist = (Math.hypot((x - 52) / 31, (y - 80) / 22) - 1.0) * 24;
      // 3. Attached curved thumb wrapping downward along right front side!
      const dThumb = (Math.hypot((x - 88) / 18, (y - 59) / 26) - 1.0) * 20;

      const dBody = smin(dFist, dWrist, 14);
      const d = smin(dBody, dThumb, 8);
      if (d > 0.2) continue;

      if (d > -2.9) { glove[y * gw + x] = 2; continue; }

      // Crisp inner leather stitch seam separating tucked thumb from main fist!
      const isThumbSeam = x > 64 && x < 92 && y > 35 && y < 86 && Math.abs(dThumb - 0.5) < 1.8 && dBody < -1.5;
      if (isThumbSeam) { glove[y * gw + x] = 2; continue; }

      // Thumb surface shading
      if (dThumb < dBody + 2.0 && x > 68 && y > 34) {
        const tx = (x - 88) / 18, ty = (y - 59) / 26;
        let den = 7.4 + tx * 3.8 + ty * 3.4;
        if (Math.hypot((tx + 0.28) / 0.34, (ty + 0.36) / 0.26) < 1.0) den = 0.0;
        glove[y * gw + x] = b < den ? 2 : 1;
        continue;
      }

      // Main fist padded leather dome shading (rich dark red halftone + glossy top-left shine!)
      const nx = (x - 50) / 43, ny = (y - 44) / 39;
      let den = 8.4 + nx * 4.2 + ny * 3.8;
      // Bold curved glossy boxing-leather highlight crescent!
      const spec = Math.hypot((nx + 0.36) / 0.28, (ny + 0.36) / 0.20);
      if (spec < 0.78) den = 0.0;
      else if (spec < 1.12) den = 2.4;
      // Secondary softer highlight dot
      if (Math.hypot(nx + 0.14, ny + 0.54) < 0.10) den = 0.0;
      // Subtle reflected bottom rim near cuff transition
      if (y > 76 && nx > -0.55 && nx < 0.25) den = Math.min(den, 4.8);
      // Curved knuckle fold crease tick
      if (Math.abs(Math.hypot((x - 58) / 26, (y - 68) / 16) - 1.0) < 0.08 && x > 42 && x < 72 && y > 58) {
        den = 13.5;
      }
      glove[y * gw + x] = b < den ? 2 : 1;
    }
  }

  // Precompute rounded wrist cuff strap with crisp white velcro band! (76x36)
  const cw = 78, ch = 36;
  const cuff = new Uint8Array(cw * ch);
  for (let y = 1; y < ch - 1; y++) {
    for (let x = 1; x < cw - 1; x++) {
      const dx = Math.abs(x - cw / 2) - 29;
      const dy = Math.abs(y - ch / 2) - 9;
      const d = Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - 6;
      if (d > 0.2) continue;
      if (d > -2.8) { cuff[y * cw + x] = 2; continue; }
      const b = bayer[y & 3][x & 3];
      // Upper/lower thin red leather cuff trim + wide snowy white velcro strap!
      if (y < 9 || y > ch - 9) {
        if (y === 8 || y === ch - 8) cuff[y * cw + x] = 2;
        else cuff[y * cw + x] = b < (x > 46 ? 11.4 : 7.8) ? 2 : 1;
      } else {
        let den = x < 34 ? 0.0 : (x > 54 ? 4.4 : 1.2);
        if (y > ch - 13) den += 1.6;
        cuff[y * cw + x] = b < den ? 2 : 1;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 36;
    const pull = pulse(t, 2, 8, 9, 13);
    const punch = pulse(t, 9, 13, 15, 26);
    const shift = Math.round(10 * punch - 6 * pull);

    // 1. Unified plump leather boxing glove dome
    const sx = 1 - 0.05 * punch;
    const sy = 1 + 0.035 * pull;
    const dw = Math.round(gw * sx), dh = Math.round(gh * sy);
    const gx = Math.round(74 + shift - dw / 2);
    const gy = Math.round(115 - dh - 3 * punch);
    for (let j = 0; j < dh; j++) {
      const py = gy + j;
      if (py < 2 || py >= size - 2) continue;
      const srcY = Math.round(j * (gh - 1) / Math.max(1, dh - 1));
      for (let i = 0; i < dw; i++) {
        const px = gx + i;
        if (px < 2 || px >= size - 2) continue;
        const srcX = Math.round(i * (gw - 1) / Math.max(1, dw - 1));
        const v = glove[srcY * gw + srcX];
        if (v) data[py * size + px] = v === 2 ? BLACK : WHITE;
      }
    }

    // 2. Rounded wrist velcro cuff firmly wrapped around glove wrist base!
    const ang = 0.14 * punch;
    const c = Math.cos(ang), s = Math.sin(ang);
    const wx = 66 + shift, wy = 119;
    for (let y = 96; y <= 144; y++) {
      const dy = y - wy;
      for (let x = 22; x <= 120; x++) {
        const dx = x - wx;
        const i = Math.round(dx * c + dy * s + cw / 2);
        const j = Math.round(-dx * s + dy * c + ch / 2);
        if (i >= 0 && i < cw && j >= 0 && j < ch) {
          const v = cuff[j * cw + i];
          if (v) data[y * size + x] = v === 2 ? BLACK : WHITE;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return boxingglove_mono;
},
function(){
const hurdle_mono = (() => {
  // ハードル　12fps・42コマ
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function plot(x, y, col) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) data[yi * size + xi] = col;
  }

  // Precompute static rear base L-feet angled backward into perspective!
  const feet = new Uint8Array(size * size);
  for (const fx of [36, 120]) {
    // Diagonal foot bar receding up-right into perspective
    for (let s = 0; s <= 40; s++) {
      const px = Math.round(fx - 12 + s * 0.45);
      const py = Math.round(120 - s * 0.85);
      for (let j = -7; j <= 7; j++) for (let i = -8; i <= 8; i++) {
        const edge = Math.abs(i) >= 6 || Math.abs(j) >= 5;
        const tx = px + i, ty = py + j;
        if (edge) feet[ty * size + tx] = 2;
        else feet[ty * size + tx] = bayer[ty & 3][tx & 3] < (j < -1 ? 1.8 : 7.8) ? 2 : 1;
      }
    }
    // White rubber end-cap bumper at front of each base foot!
    for (let y = 114; y <= 128; y++) for (let x = fx - 21; x <= fx - 1; x++) {
      const edge = y <= 116 || y >= 126 || x <= fx - 19 || x >= fx - 3;
      feet[y * size + x] = edge ? 2 : (bayer[y & 3][x & 3] < (y < 121 ? 0.0 : 4.5) ? 2 : 1);
    }
  }

  return function(frame = 0) {
    const t = frame % 42;
    for (let i = 0; i < feet.length; i++) {
      const v = feet[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    const lean = pulse(t, 4, 14, 17, 29) - 0.24 * pulse(t, 29, 32, 33, 39);
    const dx = Math.round(8 * lean);
    const dy = Math.round(12 * lean);

    // 1. Two slender blue upright posts flexing slightly backward with crossbar!
    for (const fx of [36, 120]) {
      const topY = 44 + dy;
      const botY = 120;
      for (let y = topY; y <= botY; y++) {
        const u = (botY - y) / Math.max(1, botY - topY);
        const px = Math.round(fx - 8 + u * dx);
        for (let i = -7; i <= 7; i++) {
          const edge = Math.abs(i) >= 5;
          const b = bayer[y & 3][(px + i) & 3];
          let den = 6.4 + (i / 5) * 3.8;
          if (i < -1) den = 0.8;
          if (Math.abs(y - 86) < 3) den = 14.5; // height adjustment latch ring!
          plot(px + i, y, edge ? BLACK : (b < den ? BLACK : WHITE));
        }
      }
    }

    // 2. Classic white-and-red alternating striped wooden/plastic hurdle crossbar!
    const bx0 = 16 + dx, bx1 = 140 + dx;
    const by0 = 32 + dy, by1 = 56 + dy;
    for (let y = by0; y <= by1; y++) {
      const v = (y - by0) / 24;
      for (let x = bx0; x <= bx1; x++) {
        const edge = x <= bx0 + 2 || x >= bx1 - 2 || y <= by0 + 2 || y >= by1 - 2;
        if (edge) { plot(x, y, BLACK); continue; }
        const stripe = Math.floor((x - bx0) / 20) & 1;
        const seam = ((x - bx0) % 20) === 0;
        if (seam) { plot(x, y, BLACK); continue; }
        const b = bayer[y & 3][x & 3];
        if (stripe === 0) {
          // Bold dark halftone red stripe with top glossy ridge!
          plot(x, y, b < (v < 0.25 ? 2.2 : (v > 0.78 ? 11.4 : 8.2)) ? BLACK : WHITE);
        } else {
          // Crisp bright white stripe with subtle shadow lip at bottom!
          plot(x, y, b < (v > 0.80 ? 3.5 : 0.0) ? BLACK : WHITE);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return hurdle_mono;
},
function(){
const baton_mono = (() => {
  // リレーバトン　12fps・36コマ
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Hollow golden relay baton tilted bottom-left to top-right!
  function drawBaton(ang, shift, glintU) {
    const cx = 78 + shift, cy = 78;
    const c = Math.cos(ang), s = Math.sin(ang);

    for (let y = 12; y <= 144; y++) {
      const ry = y - cy;
      for (let x = 12; x <= 144; x++) {
        const rx = x - cx;
        const u = rx * c - ry * s;  // +u toward top-right opening
        const v = rx * s + ry * c;
        if (u < -64 || u > 66) continue;
        const b = bayer[y & 3][x & 3];

        // 1. Hollow elliptical top-right rolled rim opening (u ~ +54)
        const dOpen = Math.hypot((u - 52) / 11.5, v / 20);
        if (dOpen <= 1.02) {
          if (dOpen > 0.85) { data[y * size + x] = BLACK; continue; }
          const dHole = Math.hypot((u - 52) / 7.2, v / 14);
          if (dHole <= 1.0) {
            data[y * size + x] = dHole > 0.80 ? BLACK : (b < (11.5 + (v / 14) * 3.0) ? BLACK : WHITE);
          } else {
            // Rolled metallic rim bevel!
            data[y * size + x] = b < (v < 0 ? 0.5 : 5.5) ? BLACK : WHITE;
          }
          continue;
        }

        // 2. Bottom-left rounded closed end cap
        const dBot = Math.hypot((u + 52) / 10, v / 20);
        if (u < -52 && dBot <= 1.02) {
          if (dBot > 0.85) data[y * size + x] = BLACK;
          else data[y * size + x] = b < (5.0 + (v / 20) * 5.2) ? BLACK : WHITE;
          continue;
        }
        if (u < -52 || u > 52) continue;

        const av = Math.abs(v);
        if (av > 20) continue;
        if (av > 17.0) { data[y * size + x] = BLACK; continue; }

        // Brushed anodized golden cylinder shading with bold crisp white metallic sheen!
        let d = 4.6 + (v / 20) * 6.4;
        if (v > -11.5 && v < -3.5) d = 0.0; // primary longitudinal specular band!
        else if (v >= -3.5 && v < 1.0) d = 1.6;
        else if (v > 12.5 && v < 15.5) d = 2.8; // reflected bottom rim highlight!

        // Traveling sparkle passing up the shaft!
        if (glintU > -50 && Math.abs(u - glintU) < 6 && Math.abs(v + 6) < 6) d = 0.0;
        data[y * size + x] = b < d ? BLACK : WHITE;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 36;
    const swing = pulse(t, 1, 12, 14, 28);
    const ang = Math.PI * 0.25 - 0.14 * swing;
    const shift = Math.round(5 * swing);
    const glintU = (t >= 4 && t <= 24) ? (-44 + 86 * ((t - 4) / 20)) : -99;
    drawBaton(ang, shift, glintU);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return baton_mono;
},
function(){
const hockeystick_mono = (() => {
  // アイスホッケーのスティック　12fps・44コマ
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const u = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
    return { d: Math.hypot(px - (ax + dx * u), py - (ay + dy * u)), u };
  }

  // Precompute diagonal hockey stick sprite pivoting around top grip (26, 22)
  const w = 148, h = 148;
  const buf = new Uint8Array(w * h);

  for (let y = 10; y < h - 8; y++) {
    for (let x = 10; x < w - 8; x++) {
      // Long slanted shaft from top grip (22, 18) to curved heel (74, 122)
      const sRes = distSeg(x, y, 22, 18, 74, 122);
      // Curved white-taped blade sweeping RIGHT from heel (74, 122) to toe (134, 104)!
      const bRes = distSeg(x, y, 74, 122, 134, 104);
      const b = bayer[y & 3][x & 3];

      const inShaft = sRes.d <= 8.2;
      const inBlade = bRes.d <= 12.6;
      if (!inShaft && !inBlade) continue;

      if (inBlade && bRes.u > 0.08) {
        if (bRes.d > 9.8) { buf[y * w + x] = 2; continue; }
        // Crisp diagonal white athletic tape wrap stripes along blade!
        const tape = (((Math.round(bRes.u * 40)) % 9) + 9) % 9;
        if (bRes.u < 0.22) {
          buf[y * w + x] = b < 10.5 ? 2 : 1; // dark carbon heel
        } else if (tape < 2) {
          buf[y * w + x] = 2;
        } else {
          buf[y * w + x] = b < (tape < 6 ? 0.0 : 3.2) ? 2 : 1;
        }
        continue;
      }

      // Shaft: black grip top end -> blue brand stripe middle -> black lower carbon shaft!
      if (sRes.d > 5.6) { buf[y * w + x] = 2; continue; }
      if (sRes.u < 0.16) {
        buf[y * w + x] = b < (x < 24 + sRes.u * 50 ? 6.0 : 12.2) ? 2 : 1;
      } else if (sRes.u < 0.62) {
        // Bold blue racing stripe with crisp white edge!
        const isStripe = Math.abs(sRes.u - 0.36) < 0.04 || Math.abs(sRes.u - 0.48) < 0.04;
        buf[y * w + x] = isStripe ? 1 : (b < 6.8 ? 2 : 1);
      } else {
        buf[y * w + x] = b < (sRes.d < 3.0 && x < 74 ? 5.2 : 11.4) ? 2 : 1;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 44;
    const back = pulse(t, 3, 10, 12, 16);
    const strike = pulse(t, 12, 16, 18, 34);
    const ang = 0.16 * back - 0.13 * strike;
    const dxShift = -Math.round(4 * back);
    const c = Math.cos(ang), s = Math.sin(ang);
    const px = 26 + dxShift, py = 22;

    for (let y = 6; y < size - 4; y++) {
      const dy = y - py;
      for (let x = 6; x < size - 4; x++) {
        const dx = x - px;
        const i = Math.round(dx * c + dy * s + 22);
        const j = Math.round(-dx * s + dy * c + 18);
        if (i >= 0 && i < w && j >= 0 && j < h) {
          const v = buf[j * w + i];
          if (v) data[y * size + x] = v === 2 ? BLACK : WHITE;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return hockeystick_mono;
},
function(){
const hockeypuck_mono = (() => {
  // アイスホッケーのパック　12fps・40コマ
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  const rx = 58, ry = 27, thick = 32;

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 40;
    const glide = pulse(t, 1, 17, 22, 39);
    const cx = Math.round(73 + glide * 10);
    const topY = 66;
    const knurlShift = glide * 42;

    // 1. Thick vertical rubber side wall with rotating diamond knurled grip pattern!
    for (let y = topY; y <= topY + ry + thick + 2; y++) {
      for (let x = cx - rx - 2; x <= cx + rx + 2; x++) {
        const dx = (x - cx) / rx;
        if (Math.abs(dx) > 1.0) continue;
        const topE = topY + Math.sqrt(Math.max(0, 1 - dx * dx)) * ry;
        const botE = topE + thick;
        if (y < topE || y > botE) continue;
        if (Math.abs(dx) > 0.955 || y > botE - 3.0) { data[y * size + x] = BLACK; continue; }

        // Diamond knurl texture wrapping around dark rubber edge!
        const theta = Math.acos(Math.max(-1, Math.min(1, dx))) * rx;
        const gx = ((theta - knurlShift) % 10 + 10) % 10;
        const gy = ((y - topE) % 10 + 10) % 10;
        const isRidge = Math.abs(gx - gy) < 2.2 || Math.abs((10 - gx) - gy) < 2.2;
        const isLightZone = dx > -0.68 && dx < -0.25;
        const b = bayer[y & 3][x & 3];
        if (isRidge) {
          data[y * size + x] = isLightZone ? WHITE : (b < 7.5 ? BLACK : WHITE);
        } else {
          data[y * size + x] = b < (isLightZone ? 10.2 : 13.5) ? BLACK : WHITE;
        }
      }
    }

    // 2. Flat dark rubber top elliptical face with concentric recessed ring grooves!
    const spinAng = 1.25 * Math.PI * glide;
    const spX = cx + Math.cos(spinAng) * 38;
    const spY = topY + Math.sin(spinAng) * 16;

    for (let y = topY - ry - 2; y <= topY + ry + 2; y++) {
      const dy = (y - topY) / ry;
      for (let x = cx - rx - 2; x <= cx + rx + 2; x++) {
        const dx = (x - cx) / rx;
        const d = Math.hypot(dx, dy);
        if (d > 1.02) continue;
        const b = bayer[y & 3][x & 3];
        if (d > 0.94) { data[y * size + x] = BLACK; continue; }
        // Crisp bright rim bevel lip along front/left edge so black puck pops!
        if (d > 0.87 && dy < 0.3) { data[y * size + x] = (dx < 0.1) ? WHITE : (b < 4.5 ? BLACK : WHITE); continue; }
        // Subtle molded concentric rings on vulcanized rubber top!
        let den = 10.8 + dx * 2.2 + dy * 2.0;
        if (Math.abs(d - 0.68) < 0.045 || Math.abs(d - 0.38) < 0.045) den = 15.0;
        else if (Math.abs(d - 0.62) < 0.04 && dy < 0) den = 5.5;
        if (Math.hypot(dx + 0.32, dy + 0.25) < 0.28) den = 6.2;
        data[y * size + x] = b < den ? BLACK : WHITE;
      }
    }

    // Rotating crisp specular fleck confirming spin!
    for (let j = -2; j <= 2; j++) for (let i = -3; i <= 3; i++) {
      if (Math.hypot(i / 3, j / 2) <= 1.0) {
        data[Math.round(spY + j) * size + Math.round(spX + i)] = WHITE;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return hockeypuck_mono;
},
function(){
const curlingstone_mono = (() => {
  // カーリングストーン　12fps・48コマ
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

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Precompute rounded granite curling stone body + upper red disc collar! (118x84)
  const sw = 122, sh = 86, scx = 61;
  const stone = new Uint8Array(sw * sh);
  for (let y = 2; y < sh - 2; y++) {
    for (let x = 2; x < sw - 2; x++) {
      const lx = x - scx;
      const d = Math.hypot(lx / 55, (y - 44) / 38);
      if (d > 1.02) continue;
      if (d > 0.94) { stone[y * sw + x] = 2; continue; }
      const b = bayer[y & 3][x & 3];
      const speckle = (hash2(x, y) - 0.5) * 3.8;

      // Top glossy red disc collar dome! (y < 36)
      const dTopRed = Math.hypot(lx / 47, (y - 24) / 18);
      if (dTopRed <= 1.0 && y < 38) {
        if (dTopRed > 0.89) { stone[y * sw + x] = 2; continue; }
        let den = 7.4 + (lx / 47) * 3.4 + ((y - 24) / 18) * 2.2;
        if (Math.hypot((lx + 16) / 13, (y - 17) / 6.5) < 1.0) den = 0.0;
        stone[y * sw + x] = b < den ? 2 : 1;
        continue;
      }

      // Polished running striking band around equator (lighter bright belt!)
      const bandTop = 40 + (1 - Math.min(1, (lx / 55) ** 2)) * 8;
      if (y >= bandTop && y <= bandTop + 14) {
        if (Math.abs(y - bandTop) < 1.6 || Math.abs(y - (bandTop + 14)) < 1.6) {
          stone[y * sw + x] = 2;
        } else {
          let den = 2.0 + (lx / 55) * 3.2;
          if (lx < -10) den = 0.0;
          stone[y * sw + x] = b < den ? 2 : 1;
        }
        continue;
      }

      // Speckled grey granite upper & lower body!
      let den = (y < bandTop ? 5.6 : 9.4) + (lx / 55) * 3.0 + speckle;
      stone[y * sw + x] = b < den ? 2 : 1;
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;
    const slide = pulse(t, 2, 18, 22, 44);
    const sx = Math.round(14 + slide * 8);
    const sy = 52;

    // 1. Granite stone body gliding slightly right
    for (let j = 0; j < sh; j++) {
      const py = sy + j;
      for (let i = 0; i < sw; i++) {
        const v = stone[j * sw + i];
        if (v) data[py * size + sx + i] = v === 2 ? BLACK : WHITE;
      }
    }

    // 2. Gliding bright glint across curved polished granite belt!
    const gx = Math.round(sx + scx - 28 + 50 * slide);
    const gy = Math.round(sy + 48 + Math.sin(slide * Math.PI) * 3);
    for (let j = -3; j <= 3; j++) for (let i = -5; i <= 5; i++) {
      if (Math.hypot(i / 5, j / 3) <= 1) data[(gy + j) * size + (gx + i)] = WHITE;
    }

    // 3. Curved red gooseneck handle mounted on top, subtly turning right!
    const hBaseX = sx + scx - 8 + slide * 6;
    const hBaseY = sy + 18;
    const hLen = 40 - slide * 16;
    // Neck post rising up
    for (let y = hBaseY - 28; y <= hBaseY + 6; y++) {
      for (let x = Math.round(hBaseX - 9); x <= Math.round(hBaseX + 9); x++) {
        const edge = Math.abs(x - hBaseX) > 6.5 || y >= hBaseY + 4;
        data[y * size + x] = edge ? BLACK : (bayer[y & 3][x & 3] < (x < hBaseX ? 2.0 : 9.5) ? BLACK : WHITE);
      }
    }
    // Horizontal curved red handle bar pointing right!
    for (let y = hBaseY - 34; y <= hBaseY - 19; y++) {
      for (let x = Math.round(hBaseX - 9); x <= Math.round(hBaseX + hLen); x++) {
        const edge = y <= hBaseY - 31 || y >= hBaseY - 22 || x <= hBaseX - 7 || x >= hBaseX + hLen - 2;
        data[y * size + x] = edge ? BLACK : (bayer[y & 3][x & 3] < (y < hBaseY - 27 ? 0.5 : 8.5) ? BLACK : WHITE);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return curlingstone_mono;
},
function(){
const yogamat_mono = (() => {
  // ヨガマット　12fps・42コマ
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 42;
    const open = pulse(t, 2, 16, 21, 40);
    const rollShift = Math.round(12 * open);
    const rollR = 32 - 5 * open;

    // 1. Flat unrolled purple yoga mat extending diagonally down-left!
    const matLeft = Math.round(24 - open * 8);
    const matRight = Math.round(96 + rollShift);
    for (let y = 68; y <= 118; y++) {
      const uY = (y - 68) / 50;
      const xStart = matLeft + (1 - uY) * 24;
      const xEnd = matRight + (1 - uY) * 18;
      for (let x = Math.floor(xStart); x <= Math.ceil(xEnd); x++) {
        if (x < 4 || x >= size - 4) continue;
        const b = bayer[y & 3][x & 3];
        // Thick darker purple bottom edge border (y > 106)
        if (y > 108) {
          const edge = x < xStart + 2.6 || y > 115.5;
          data[y * size + x] = edge ? BLACK : (b < 11.2 ? BLACK : WHITE);
          continue;
        }
        if (x < xStart + 2.6 || y < 70.6 || y > 106.5) { data[y * size + x] = BLACK; continue; }
        // Crisp textured non-slip ribbed lines running across mat!
        const rib = ((Math.round((x - xStart) * 0.6 + (y - 68) * 0.25) % 8) === 0);
        let den = 4.2 + uY * 2.8;
        if (rib) den += 2.6;
        if (uY < 0.18 && x < xStart + 44) den = 0.8;
        data[y * size + x] = b < den ? BLACK : WHITE;
      }
    }

    // 2. Plump rolled cylinder end on the right showing crisp spiral layers!
    const rx = Math.round(104 + rollShift);
    const ry = 80;
    // Cylinder body extending back-right slightly for 3D perspective
    for (let y = Math.floor(ry - rollR - 3); y <= Math.ceil(ry + rollR + 18); y++) {
      for (let x = Math.floor(rx - rollR - 2); x <= Math.ceil(rx + rollR + 22); x++) {
        if (x >= size - 4 || y >= size - 4) continue;
        const dFront = Math.hypot((x - rx) / (rollR * 0.82), (y - ry) / rollR);
        const dBack = Math.hypot((x - (rx + 14)) / (rollR * 0.82), (y - (ry - 10)) / rollR);
        const b = bayer[y & 3][x & 3];

        // Side rolled barrel linking front spiral to back edge!
        if (dBack <= 1.02 && dFront > 0.96 && x > rx - 6 && y < ry + rollR * 0.6) {
          if (dBack > 0.91 || Math.abs(y - (ry - rollR * 0.6)) < 2.2) data[y * size + x] = BLACK;
          else {
            const v = (y - (ry - rollR - 8)) / (rollR * 2);
            let den = 5.4 + v * 5.2;
            if (v < 0.25) den = 0.4;
            data[y * size + x] = b < den ? BLACK : WHITE;
          }
        }
      }
    }

    // Front spiral swirl cross-section face!
    for (let y = Math.floor(ry - rollR - 2); y <= Math.ceil(ry + rollR + 2); y++) {
      for (let x = Math.floor(rx - rollR - 2); x <= Math.ceil(rx + rollR + 2); x++) {
        if (x >= size - 4 || y >= size - 4) continue;
        const dx = (x - rx) / (rollR * 0.82);
        const dy = (y - ry) / rollR;
        const d = Math.hypot(dx, dy);
        if (d > 1.02) continue;
        if (d > 0.91) { data[y * size + x] = BLACK; continue; }

        // Crisp Archimedes spiral coil!
        const ang = Math.atan2(dy, dx);
        const normA = (ang + Math.PI) / (Math.PI * 2);
        const spiral = ((d * 3.1 - normA) % 1 + 1) % 1;
        if (d < 0.22) {
          data[y * size + x] = BLACK; // dark center core hole!
        } else if (spiral < 0.24) {
          data[y * size + x] = BLACK; // crisp spiral ink crease!
        } else {
          data[y * size + x] = bayer[y & 3][x & 3] < (spiral > 0.68 ? 8.2 : 2.6) ? BLACK : WHITE;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return yogamat_mono;
},
function(){
const pommelhorse_mono = (() => {
  // あん馬　12fps・48コマ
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Precompute static two sturdy blue angled legs & silver base feet!
  const legs = new Uint8Array(size * size);
  for (const fx of [46, 110]) {
    for (let y = 78; y <= 122; y++) {
      for (let x = fx - 9; x <= fx + 9; x++) {
        if (Math.abs(x - fx) >= 7) legs[y * size + x] = 2;
        else legs[y * size + x] = bayer[y & 3][x & 3] < (x < fx - 1 ? 1.5 : 8.2) ? 2 : 1;
      }
    }
    // Wide bolted silver footplate shoe
    for (let y = 114; y <= 130; y++) {
      for (let x = fx - 16; x <= fx + 16; x++) {
        if (Math.abs(x - fx) >= 14 || y <= 116 || y >= 128) legs[y * size + x] = 2;
        else legs[y * size + x] = bayer[y & 3][x & 3] < (y < 121 ? 0.6 : 7.5) ? 2 : 1;
      }
    }
  }

  function drawPommel(px, py) {
    // Classic arched white gymnastics pommel handle loop!
    for (let y = py - 24; y <= py + 12; y++) {
      for (let x = px - 18; x <= px + 18; x++) {
        const lx = x - px, ly = y - py;
        const dArc = Math.hypot(lx / 15, (ly + 4) / 18);
        if (y <= py + 4 && dArc <= 1.04 && dArc >= 0.56) {
          if (dArc > 0.90 || dArc < 0.68) data[y * size + x] = BLACK;
          else data[y * size + x] = (ly < -10 && lx < 4) ? WHITE : (bayer[y & 3][x & 3] < 2.2 ? BLACK : WHITE);
        }
        // Dark steel mounting bracket bases on saddle!
        if (y >= py + 2 && y <= py + 11 && Math.abs(Math.abs(lx) - 12) <= 5) {
          data[y * size + x] = (y <= py + 3 || y >= py + 10 || Math.abs(Math.abs(lx) - 12) >= 3.5) ? BLACK : (bayer[y & 3][x & 3] < 6.0 ? BLACK : WHITE);
        }
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;
    const left = Math.round(6 * pulse(t, 3, 13, 16, 25));
    const right = Math.round(6 * pulse(t, 25, 34, 37, 46));
    const flexY = Math.round((left + right) * 0.4);
    const slope = (right - left) * 0.015;

    // 1. Sturdy blue legs
    for (let i = 0; i < legs.length; i++) {
      if (legs[i]) data[i] = legs[i] === 2 ? BLACK : WHITE;
    }

    // 2. Plump rounded horizontal brown leather gymnastics horse body!
    const cx = 78;
    for (let y = 44; y <= 98; y++) {
      for (let x = 16; x <= 140; x++) {
        const lx = x - cx;
        const shiftY = flexY + lx * slope;
        const ly = y - (71 + shiftY);
        // Rounded pill capsule body
        const capX = Math.max(-36, Math.min(36, lx));
        const d = Math.hypot(lx - capX, ly) / 22;
        if (d > 1.02) continue;
        if (d > 0.89) { data[y * size + x] = BLACK; continue; }
        const b = bayer[y & 3][x & 3];
        const v = (ly + 22) / 44;
        // Rich padded leather halftone with crisp top sheen & stitched underside!
        let den = 4.6 + v * 6.8 + (lx / 60) * 1.4;
        if (v < 0.28) den = 0.2;
        else if (v < 0.36) den = 1.8;
        if (v > 0.78) den = 11.4;
        // Leather stitching seam ticks!
        if (Math.abs(ly - 8) < 1.0 && ((x % 7) < 4)) den = 14.5;
        data[y * size + x] = b < den ? BLACK : WHITE;
      }
    }

    // 3. Two arched white pommel handles pressing down alternately!
    drawPommel(54, 42 + left);
    drawPommel(102, 42 + right);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pommelhorse_mono;
}
]);
