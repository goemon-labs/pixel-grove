window.pixelBatch("1901-mono",[
function(){
const pressureplate_mono = (() => {
  // 感圧スイッチ　12fps・42コマ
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

  // Octagonal stone bezel SDF helper
  function octDist(x, y, cx, cy, rx, ry) {
    const dx = Math.abs(x - cx) / rx;
    const dy = Math.abs(y - cy) / ry;
    return Math.max(dx, dy, (dx + dy) * 0.72) - 1.0;
  }

  const cx = 78, cy = 78;
  const base = new Uint8Array(size * size);

  for (let y = 32; y <= 128; y++) {
    for (let x = 14; x <= 142; x++) {
      const dTop = octDist(x, y, cx, 72, 62, 34);
      const dSide = octDist(x, y, cx, 89, 62, 34);
      const b = bayer[y & 3][x & 3];

      // 1. Stone octagonal top rim surface
      if (dTop <= 0.02) {
        if (dTop > -0.05) { base[y * size + x] = 2; continue; }
        // Dark socket cavity recess for the red button
        const dHole = Math.hypot((x - cx) / 44, (y - 72) / 21);
        if (dHole <= 1.02) {
          base[y * size + x] = dHole > 0.90 ? 2 : (b < 13.0 ? 2 : 1);
          continue;
        }
        // Chiseled dark-grey stone bezel surface with top-left bevel highlight!
        let den = 6.2 + ((x - cx) / 62) * 3.4 + ((y - 72) / 34) * 3.0;
        if (dTop > -0.14 && x < cx + 10 && y < 74) den = 0.8;
        if (dTop > -0.14 && (x > cx + 20 || y > 82)) den = 10.2;
        base[y * size + x] = b < den ? 2 : 1;
        continue;
      }

      // 2. Heavy stone front plinth skirt with indicator light window!
      if (dSide <= 0.02 && y > 72) {
        if (dSide > -0.05) { base[y * size + x] = 2; continue; }
        // Recessed indicator window centered on front stone wall!
        if (Math.abs(x - cx) <= 18 && y >= 103 && y <= 116) {
          if (Math.abs(x - cx) >= 15.5 || y <= 105 || y >= 114) {
            base[y * size + x] = 2;
          } else {
            base[y * size + x] = b < 11.2 ? 2 : 1; // unlit dark cyan window
          }
          continue;
        }
        // Beveled vertical stone facet lines
        let den = 9.2 + ((x - cx) / 62) * 3.6;
        if (x < 46) den = 5.4;
        if (Math.abs(x - 46) < 1.5 || Math.abs(x - 110) < 1.5) den = 15;
        base[y * size + x] = b < den ? 2 : 1;
      }
    }
  }

  return function(frame = 0) {
    const t = frame % 42;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    const pressure = pulse(t, 6, 14, 25, 33);
    const padDrop = Math.round(10 * pressure);
    const padTopY = 58 + padDrop;
    const padSideBot = 74 + Math.round(3 * pressure);

    // 1. Red button thick vertical rim skirt
    for (let y = padTopY; y <= padSideBot + 19; y++) {
      for (let x = cx - 42; x <= cx + 42; x++) {
        const dx = (x - cx) / 41;
        if (Math.abs(dx) > 1.0) continue;
        const arc = Math.sqrt(Math.max(0, 1 - dx * dx)) * 18;
        const topE = padTopY + arc;
        const botE = padSideBot + arc;
        if (y < topE || y > botE) continue;
        if (Math.abs(dx) > 0.94 || y > botE - 2.6) data[y * size + x] = BLACK;
        else data[y * size + x] = bayer[y & 3][x & 3] < (10.5 + dx * 2.5) ? BLACK : WHITE;
      }
    }

    // 2. Smooth glossy round red button top face
    for (let y = padTopY - 19; y <= padTopY + 19; y++) {
      const dy = (y - padTopY) / 18;
      for (let x = cx - 42; x <= cx + 42; x++) {
        const dx = (x - cx) / 41;
        const d = Math.hypot(dx, dy);
        if (d > 1.02) continue;
        if (d > 0.91) { data[y * size + x] = BLACK; continue; }
        let den = 6.2 + dx * 3.0 + dy * 3.0;
        if (Math.hypot((dx + 0.34) / 0.28, (dy + 0.26) / 0.22) < 1.0) den = 0.0; // glossy highlight!
        else if (Math.abs(d - 0.68) < 0.05 && dy < 0.2) den = 2.0;
        data[y * size + x] = bayer[y & 3][x & 3] < den ? BLACK : WHITE;
      }
    }

    // 3. Front indicator lamp glows bright white when pressed!
    if (pressure > 0.65) {
      for (let y = 106; y <= 113; y++) {
        for (let x = cx - 15; x <= cx + 15; x++) {
          data[y * size + x] = WHITE;
        }
      }
      // Subtle light tick rays on lamp glass
      data[106 * size + cx - 15] = BLACK;
      data[106 * size + cx + 15] = BLACK;
      data[113 * size + cx - 15] = BLACK;
      data[113 * size + cx + 15] = BLACK;
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pressureplate_mono;
},
function(){
const trapdoor_mono = (() => {
  // 床下扉　12fps・48コマ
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

  // Outer wooden frame + dark stairwell opening pit
  const base = new Uint8Array(size * size);
  const fx0 = 16, fy0 = 29, fx1 = 140, fy1 = 129;
  const ix0 = 28, iy0 = 40, ix1 = 128, iy1 = 117;

  for (let y = fy0; y <= fy1; y++) {
    for (let x = fx0; x <= fx1; x++) {
      const edge = x < fx0 + 3 || x > fx1 - 3 || y < fy0 + 3 || y > fy1 - 3;
      const inPit = x >= ix0 && x <= ix1 && y >= iy0 && y <= iy1;
      const b = bayer[y & 3][x & 3];
      if (edge) { base[y * size + x] = 2; continue; }
      if (inPit) {
        const pitEdge = x < ix0 + 3 || x > ix1 - 3 || y < iy0 + 3 || y > iy1 - 3;
        if (pitEdge) base[y * size + x] = 2;
        else {
          // Dark deep cellar well with faint lower wooden step rim!
          let d = 14.2;
          if (y > 92 && y < 104 && x > ix0 + 8 && x < ix1 - 8) d = 10.6;
          else if (y >= 104 && x > ix0 + 8 && x < ix1 - 8) d = 12.2;
          base[y * size + x] = b < d ? 2 : 1;
        }
        continue;
      }
      // Wooden outer frame border with plank grain & corner miters
      let d = 6.2 + ((x - fx0) / 124) * 3.0 + ((y - fy0) / 100) * 2.4;
      if (y < iy0) d = 3.2 + ((x - fx0) / 124) * 3.0; // sunlit top rim
      if (Math.sin((y > iy0 && y < iy1 ? x : y) * 0.55) > 0.72) d += 2.2;
      base[y * size + x] = b < d ? 2 : 1;
    }
  }

  // Precompute wooden plank trapdoor lid
  const lw = ix1 - ix0 + 1, lh = iy1 - iy0 + 1;
  const lid = new Uint8Array(lw * lh);
  for (let j = 0; j < lh; j++) {
    for (let i = 0; i < lw; i++) {
      const edge = i < 3 || i >= lw - 3 || j < 3 || j >= lh - 3;
      if (edge) { lid[j * lw + i] = 2; continue; }
      const b = bayer[j & 3][i & 3];
      // Horizontal plank seams at 1/3 and 2/3
      const seam = Math.abs(j - Math.round(lh / 3)) < 2 || Math.abs(j - Math.round(lh * 2 / 3)) < 2;
      if (seam) { lid[j * lw + i] = 2; continue; }
      // Wood plank grain & subtle iron rivets at corners!
      const isRivet = (Math.hypot(i - 10, j - 14) < 3.2 || Math.hypot(i - (lw - 10), j - 14) < 3.2 ||
        Math.hypot(i - 10, j - (lh - 14)) < 3.2 || Math.hypot(i - (lw - 10), j - (lh - 14)) < 3.2);
      if (isRivet) { lid[j * lw + i] = (j % 2 === 0 && i % 2 === 0) ? 1 : 2; continue; }
      // Horizontal timber batten highlights
      const rowPhase = (j % Math.round(lh / 3));
      let d = 4.6 + (i / lw) * 3.0 + (j / lh) * 2.2;
      if (rowPhase < 7) d -= 2.4;
      if (Math.sin(j * 0.6 + Math.sin(i * 0.08) * 1.5) > 0.75) d += 2.6;
      lid[j * lw + i] = b < d ? 2 : 1;
    }
  }

  function drawHinge(hx, hy) {
    for (let j = -10; j <= 14; j++) for (let i = -10; i <= 10; i++) {
      const px = hx + i, py = hy + j;
      if (px < 2 || px >= size - 2 || py < 2 || py >= size - 2) continue;
      if (Math.abs(i) >= 8 || j <= -8 || j >= 12) data[py * size + px] = BLACK;
      else if (Math.abs(j) <= 1) data[py * size + px] = BLACK;
      else {
        const b = bayer[py & 3][px & 3];
        data[py * size + px] = b < (i < -1 ? 1.5 : (j > 4 ? 9.5 : 5.5)) ? BLACK : WHITE;
      }
    }
  }

  function drawPullRing(rx, ry, sway) {
    const c = Math.cos(sway), s = Math.sin(sway);
    // Mounting plate behind ring
    for (let j = -10; j <= 6; j++) for (let i = -8; i <= 8; i++) {
      const px = Math.round(rx + i), py = Math.round(ry + j);
      if (Math.abs(i) >= 6 || j <= -8 || j >= 4) data[py * size + px] = BLACK;
      else data[py * size + px] = bayer[py & 3][px & 3] < (i < 0 ? 2.5 : 7.5) ? BLACK : WHITE;
    }
    // Hanging iron pull ring!
    for (let j = -16; j <= 20; j++) for (let i = -16; i <= 16; i++) {
      const lx = i * c + j * s;
      const ly = -i * s + j * c - 4;
      const d = Math.hypot(lx / 13, ly / 12);
      if (d > 1.05 || d < 0.62) continue;
      const px = Math.round(rx + i), py = Math.round(ry + 4 + j);
      if (px < 2 || px >= size - 2 || py < 2 || py >= size - 2) continue;
      if (d > 0.92 || d < 0.74) data[py * size + px] = BLACK;
      else data[py * size + px] = (ly < -2 && lx < 4) ? WHITE : (bayer[py & 3][px & 3] < 8.5 ? BLACK : WHITE);
    }
  }

  return function(frame = 0) {
    const t = frame % 48;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    const open = pulse(t, 5, 19, 24, 39);
    const scaleY = 1 - 0.50 * open;
    const drawH = Math.round(lh * scaleY);

    // 1. Swinging wooden door hinging upward along back edge iy0
    for (let j = 0; j < drawH; j++) {
      const srcY = Math.round(j * (lh - 1) / Math.max(1, drawH - 1));
      const py = iy0 + j;
      for (let i = 0; i < lw; i++) {
        data[py * size + (ix0 + i)] = lid[srcY * lw + i] === 2 ? BLACK : WHITE;
      }
    }
    // Crisp dark lip on raised bottom thickness edge when open
    if (open > 0.08) {
      const lipY = iy0 + drawH;
      for (let i = 0; i < lw; i++) {
        for (let k = 0; k < 5; k++) {
          data[(lipY + k) * size + (ix0 + i)] = (k === 0 || k === 4 || i < 2 || i >= lw - 2) ? BLACK : (bayer[k & 3][i & 3] < 9.5 ? BLACK : WHITE);
        }
      }
    }

    // 2. Two heavy iron hinges bolted along top frame
    drawHinge(48, 36);
    drawHinge(108, 36);

    // 3. Hanging iron ring handle lagging behind door swing!
    const ringY = Math.round(iy0 + drawH * 0.72);
    const sway = 0.25 * Math.sin(open * 3 + t * Math.PI / 12) * pulse(t, 4, 12, 36, 46);
    drawPullRing(78, ringY, sway);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return trapdoor_mono;
},
function(){
const conveyor_mono = (() => {
  // ベルトコンベア　12fps・32コマ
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

  function distPill(x, y, x0, x1, cy) {
    const cx = Math.max(x0, Math.min(x1, x));
    return Math.hypot(x - cx, y - cy);
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 32;
    const beltShift = (t * 2.5) % 16;
    const ang = t * Math.PI / 8;

    // 1. Slanted upper rubber belt track surface (visible top perspective strip!)
    for (let y = 48; y <= 76; y++) {
      const inset = Math.max(0, (76 - y) * 0.55);
      const xL = 22 + inset, xR = 134 - inset;
      for (let x = Math.floor(xL); x <= Math.ceil(xR); x++) {
        const edge = x < xL + 2.6 || x > xR - 2.6 || y < 51;
        if (edge) { data[y * size + x] = BLACK; continue; }
        // Moving chevron grooves traveling steadily RIGHT!
        const tread = (((x - beltShift - (76 - y) * 0.3) % 16) + 16) % 16;
        if (tread < 3.0) data[y * size + x] = WHITE;
        else if (tread < 5.2) data[y * size + x] = BLACK;
        else data[y * size + x] = bayer[y & 3][x & 3] < 9.5 ? BLACK : WHITE;
      }
    }

    // 2. Rounded front conveyor rubber loop band wrapping around both rollers!
    for (let y = 60; y <= 114; y++) {
      for (let x = 14; x <= 142; x++) {
        const d = distPill(x, y, 40, 116, 86);
        if (d > 25.4) continue;
        if (d > 22.4 || d < 16.5) {
          if (d >= 16.5) data[y * size + x] = BLACK;
          else {
            // Front yellow-striped metal side chassis beam!
            if (x >= 44 && x <= 112 && y >= 72 && y <= 100) {
              if (y < 75 || y > 97 || x < 47 || x > 109) data[y * size + x] = BLACK;
              else {
                // Bold hazard diagonal stripes across front steel guard!
                const stripe = (((x + y) % 18) + 18) % 18;
                data[y * size + x] = stripe < 8 ? BLACK : (bayer[y & 3][x & 3] < (y > 90 ? 5.2 : 1.5) ? BLACK : WHITE);
              }
            }
          }
          continue;
        }
        // Moving black rubber outer belt ring
        const tx = (((x - (y < 86 ? beltShift : -beltShift)) % 16) + 16) % 16;
        data[y * size + x] = tx < 3.0 && d > 19.0 ? WHITE : (bayer[y & 3][x & 3] < 12.2 ? BLACK : WHITE);
      }
    }

    // 3. Left and right spinning metallic silver rollers!
    for (const rx of [40, 116]) {
      const ry = 86;
      const dxR = Math.cos(ang) * 7.5;
      const dyR = Math.sin(ang) * 7.5;
      for (let j = -17; j <= 17; j++) {
        for (let i = -17; i <= 17; i++) {
          const d = Math.hypot(i, j);
          if (d > 16.8) continue;
          const x = rx + i, y = ry + j;
          if (d > 13.8) { data[y * size + x] = BLACK; continue; }
          const b = bayer[y & 3][x & 3];
          let den = 4.6 + (i / 14) * 3.8 + (j / 14) * 3.4;
          if (i < -3 && j < -3 && d > 5) den = 0.0; // metallic rim sheen!
          // Inner dark hub axle ring
          if (d < 4.5) den = 15;
          // Two spinning bolt markers rotating around hub!
          if (Math.hypot(i - dxR, j - dyR) < 3.0) { data[y * size + x] = WHITE; continue; }
          if (Math.hypot(i + dxR, j + dyR) < 3.0) { data[y * size + x] = BLACK; continue; }
          data[y * size + x] = b < den ? BLACK : WHITE;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return conveyor_mono;
},
function(){
const farmgate_mono = (() => {
  // 牧場の門　12fps・56コマ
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

  function drawWoodRect(x0, y0, x1, y1, grainH, shadeBase) {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      for (let x = Math.round(x0); x <= Math.round(x1); x++) {
        if (x < 2 || x >= size - 2 || y < 2 || y >= size - 2) continue;
        if (x <= x0 + 2.4 || x >= x1 - 2.4 || y <= y0 + 2.4 || y >= y1 - 2.4) {
          data[y * size + x] = BLACK;
          continue;
        }
        const b = bayer[y & 3][x & 3];
        const grain = grainH ? Math.sin(y * 0.65 + Math.sin(x * 0.08) * 1.4) : Math.sin(x * 0.65 + Math.sin(y * 0.08) * 1.4);
        let d = shadeBase + (grain > 0.72 ? 2.8 : 0);
        if (grainH && y < y0 + 6) d -= 2.4;
        if (!grainH && x < x0 + 6) d -= 2.4;
        data[y * size + x] = b < d ? BLACK : WHITE;
      }
    }
  }

  function drawPost(cx) {
    // Sturdy vertical square timber post
    drawWoodRect(cx - 10, 38, cx + 10, 126, false, 6.4);
    // Beveled metallic post cap crowning top!
    for (let y = 29; y <= 41; y++) {
      for (let x = cx - 13; x <= cx + 13; x++) {
        if (x <= cx - 11 || x >= cx + 11 || y <= 31 || y >= 39) data[y * size + x] = BLACK;
        else data[y * size + x] = bayer[y & 3][x & 3] < (y < 35 && x < cx + 2 ? 0.6 : 6.2) ? BLACK : WHITE;
      }
    }
  }

  function drawHinge(x0, y0) {
    for (let y = y0; y <= y0 + 13; y++) {
      for (let x = x0; x <= x0 + 24; x++) {
        if (x <= x0 + 2 || x >= x0 + 22 || y <= y0 + 2 || y >= y0 + 11) data[y * size + x] = BLACK;
        else {
          const b = bayer[y & 3][x & 3];
          data[y * size + x] = (Math.hypot(x - (x0 + 8), y - (y0 + 6.5)) < 2.2) ? WHITE : (b < (y < y0 + 6 ? 2.5 : 8.5) ? BLACK : WHITE);
        }
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 56;
    const open = pulse(t, 9, 23, 31, 45);
    const unlatch = pulse(t, 1, 8, 46, 53);
    const gateW = Math.round(92 * (1 - 0.64 * open));
    const lift = Math.round(open * 10);

    // 1. Left & right sturdy fence posts
    drawPost(26);
    drawPost(130);

    // 2. Swinging single-leaf timber gate hinged on left post!
    const gx0 = 33;
    const gx1 = gx0 + gateW;
    const topY = 48 - lift;
    const botY = 114 - lift;

    // Diagonal brace rail rising left-bottom to right-top!
    if (gateW > 10) {
      const steps = Math.max(gateW, 60);
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const px = Math.round(gx0 + 5 + u * (gateW - 10));
        const py = Math.round((botY - 8) - u * (botY - topY - 16) - u * lift * 0.2);
        for (let k = -6; k <= 6; k++) {
          const ty = py + k;
          if (Math.abs(k) >= 4.5) data[ty * size + px] = BLACK;
          else data[ty * size + px] = bayer[ty & 3][px & 3] < (k < -1 ? 1.5 : 5.8) ? BLACK : WHITE;
        }
      }
    }

    // Top, middle, and bottom horizontal wooden crossbars
    drawWoodRect(gx0, topY, gx1, topY + 13, true, 4.2);
    drawWoodRect(gx0, Math.round((topY + botY) / 2) - 6, gx1, Math.round((topY + botY) / 2) + 6, true, 4.8);
    drawWoodRect(gx0, botY - 13, gx1, botY, true, 5.6);

    // Left and right vertical gate end stiles
    drawWoodRect(gx0, topY, Math.min(gx1, gx0 + 11), botY, false, 4.6);
    if (gateW > 14) drawWoodRect(gx1 - 11, topY, gx1, botY, false, 6.2);

    // 3. Two heavy metal hinge straps on left post
    drawHinge(22, 50);
    drawHinge(22, 96);

    // 4. Right metal latch bar lifting upward before gate swings open!
    const latchX = Math.max(40, gx1 - 18);
    const latchY = topY + 4 - Math.round(unlatch * 10);
    const lx1 = Math.min(126, latchX + 24);
    for (let y = latchY; y <= latchY + 11; y++) {
      for (let x = latchX; x <= lx1; x++) {
        if (x <= latchX + 2 || x >= lx1 - 2 || y <= latchY + 2 || y >= latchY + 9) data[y * size + x] = BLACK;
        else data[y * size + x] = bayer[y & 3][x & 3] < (y < latchY + 5 ? 0.5 : 7.0) ? BLACK : WHITE;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return farmgate_mono;
},
function(){
const scarecrow_mono = (() => {
  // かかし　12fps・52コマ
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

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) data[yi * size + xi] = col;
  }

  function drawRectShade(x0, y0, x1, y1, shade, shiftX = 0) {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      const sh = Math.round(shiftX * (106 - y) / 50);
      for (let x = Math.round(x0); x <= Math.round(x1); x++) {
        const edge = x <= x0 + 2.4 || x >= x1 - 2.4 || y <= y0 + 2.4 || y >= y1 - 2.4;
        if (edge) plot(x + sh, y, BLACK);
        else plot(x + sh, y, bayer[y & 3][x & 3] < shade ? BLACK : WHITE);
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 52;
    const wind = Math.sin(t * Math.PI / 26);
    const sway = wind * 6.5;

    // 1. Sturdy wooden vertical support stake planted straight
    drawRectShade(71, 86, 85, 140, 6.8, 0);

    // 2. Straw tuft hands fanning out from left and right sleeves!
    for (const side of [-1, 1]) {
      const bx = side < 0 ? 33 : 123;
      for (let s = -2; s <= 2; s++) {
        for (let k = 0; k <= 16; k++) {
          const sx = bx + side * k + sway * 0.7;
          const sy = 76 + s * 4.5 + k * s * 0.14;
          plot(sx, sy - 2, BLACK);
          plot(sx, sy - 1, WHITE);
          plot(sx, sy, (s & 1) ? WHITE : BLACK);
          plot(sx, sy + 1, BLACK);
        }
      }
    }

    // 3. Blue patched work shirt + outstretched sleeves swaying in wind!
    for (let y = 63; y <= 114; y++) {
      const flex = Math.max(0, (112 - y) / 50);
      const sx = sway * flex;
      // Sleeves across y: 63..85
      if (y <= 85) {
        const xL = 33, xR = 123;
        for (let x = xL; x <= xR; x++) {
          const edge = x <= xL + 2.6 || x >= xR - 2.6 || y <= 65.6 || y >= 82.6;
          if (edge) plot(x + sx, y, BLACK);
          else {
            const b = bayer[y & 3][x & 3];
            let den = 7.4 + ((x - 78) / 46) * 2.8 + ((y - 63) / 22) * 2.0;
            // Contrasting shirt cuffs & front vertical button placket
            if (Math.abs(x - 78) < 4) den = 1.8;
            if (x < 40 || x > 116) den = 3.5;
            // Stitched square patch on shirt chest!
            if (x >= 83 && x <= 97 && y >= 85 && y <= 98) den = 2.0;
            plot(x + sx, y, b < den ? BLACK : WHITE);
          }
        }
      }
      // Shirt torso below arms (y: 82..106)
      if (y >= 82 && y <= 106) {
        const xL = 56, xR = 100;
        for (let x = xL; x <= xR; x++) {
          const edge = x <= xL + 2.6 || x >= xR - 2.6 || y >= 103.6;
          if (edge) plot(x + sx, y, BLACK);
          else {
            const b = bayer[y & 3][x & 3];
            let den = 7.8 + ((x - 78) / 22) * 3.0;
            if (x >= 84 && x <= 96 && y >= 87 && y <= 99) {
              den = (x === 84 || x === 96 || y === 87 || y === 99) ? 15 : 2.2;
            }
            if (Math.abs(x - 78) < 3) den = 1.5;
            if (y >= 100) den = 12.0; // rope belt line
            plot(x + sx, y, b < den ? BLACK : WHITE);
          }
        }
      }
      // Scalloped hanging straw skirt fringe under hem (y: 106..115)
      if (y >= 106) {
        for (let x = 58; x <= 98; x++) {
          const tooth = Math.abs(((x - 58) % 8) - 4);
          if (y - 106 > 9 - tooth * 1.4) continue;
          plot(x + sx, y, (tooth >= 3 || y === 106) ? BLACK : WHITE);
        }
      }
    }

    // Red scarf / neckerchief triangle beneath burlap head
    const hShift = sway * 1.05;
    for (let y = 62; y <= 76; y++) {
      const hw = 18 * (1 - (y - 62) / 14);
      for (let x = Math.floor(78 - hw); x <= Math.ceil(78 + hw); x++) {
        const edge = Math.abs(x - 78) > hw - 2.2 || y <= 64;
        plot(x + hShift, y, edge ? BLACK : (bayer[y & 3][x & 3] < 10.5 ? BLACK : WHITE));
      }
    }

    // 4. Stitched burlap sack head swaying softly
    for (let y = 34; y <= 66; y++) {
      for (let x = 57; x <= 99; x++) {
        const dx = (x - 78) / 20, dy = (y - 50) / 15.5;
        const d = Math.hypot(dx, dy);
        if (d > 1.02) continue;
        if (d > 0.85) plot(x + hShift, y, BLACK);
        else {
          const b = bayer[y & 3][x & 3];
          let den = 1.6 + dx * 2.4 + dy * 2.0;
          // Friendly stitched button eyes & grin!
          if (Math.hypot(x - 70, y - 48) < 3.0 || Math.hypot(x - 86, y - 48) < 3.0) {
            plot(x + hShift, y, BLACK); continue;
          }
          if (Math.abs(y - (57 - ((x - 78) / 10) ** 2 * 1.8)) < 1.2 && Math.abs(x - 78) < 8) {
            plot(x + hShift, y, BLACK); continue;
          }
          plot(x + hShift, y, b < den ? BLACK : WHITE);
        }
      }
    }

    // 5. Wide-brimmed straw hat tilting playfully in the breeze!
    const hatTilt = sway * 0.02 + Math.sin(t * Math.PI / 13) * 0.05;
    const hatCx = 78 + hShift * 1.15;
    const hatCy = 34;
    const c = Math.cos(hatTilt), s = Math.sin(hatTilt);
    // Hat brim ellipse + cone crown
    for (let y = 12; y <= 46; y++) {
      for (let x = 40; x <= 116; x++) {
        const rx = x - hatCx, ry = y - hatCy;
        const lx = rx * c + ry * s;
        const ly = -rx * s + ry * c;
        const dBrim = Math.hypot(lx / 36, (ly - 3) / 9);
        const dCrown = (ly <= 3 && ly >= -22) ? (Math.abs(lx) - (20 - (3 - ly) * 0.36)) : 99;
        const b = bayer[y & 3][x & 3];

        if (dCrown <= 0.2) {
          if (dCrown > -2.6 || ly < -19.5) plot(x, y, BLACK);
          else if (ly > -6) plot(x, y, b < 11.2 ? BLACK : WHITE); // dark hatband!
          else plot(x, y, b < (2.4 + (lx / 20) * 3.8 + (Math.sin(lx * 0.9) > 0.7 ? 2 : 0)) ? BLACK : WHITE);
        } else if (dBrim <= 1.02) {
          if (dBrim > 0.87) plot(x, y, BLACK);
          else plot(x, y, b < (3.0 + (ly / 9) * 3.2 + (Math.sin(lx * 0.65) > 0.7 ? 2 : 0)) ? BLACK : WHITE);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return scarecrow_mono;
},
function(){
const barbedwire_mono = (() => {
  // 有刺鉄線　12fps・44コマ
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

  // Two-pass coil drawer (pass 1: black ink outline; pass 2: metallic twisted steel core!)
  function drawCoilArc(lx, cy, rx, ry, a0, a1, halfW, isFront) {
    const steps = 110;
    const pts = [];
    for (let s = 0; s <= steps; s++) {
      const a = a0 + (a1 - a0) * (s / steps);
      pts.push([Math.round(lx + Math.cos(a) * rx), Math.round(cy + Math.sin(a) * ry), s]);
    }
    const rOut = Math.ceil(halfW);
    for (const [px, py] of pts) {
      for (let j = -rOut; j <= rOut; j++) for (let i = -rOut; i <= rOut; i++) {
        if (i * i + j * j <= halfW * halfW) plot(px + i, py + j, BLACK);
      }
    }
    const innerR = halfW - 2.2;
    const rIn = Math.ceil(innerR);
    for (const [px, py, s] of pts) {
      const twist = isFront ? ((s >> 2) & 1) : ((s >> 2) & 3) === 0;
      for (let j = -rIn; j <= rIn; j++) for (let i = -rIn; i <= rIn; i++) {
        if (i * i + j * j <= innerR * innerR) {
          const tx = px + i, ty = py + j;
          if (isFront) {
            plot(tx, ty, (j < 0 || twist) ? WHITE : (bayer[ty & 3][tx & 3] < 6.5 ? BLACK : WHITE));
          } else {
            plot(tx, ty, bayer[ty & 3][tx & 3] < (twist ? 4.0 : 9.5) ? BLACK : WHITE);
          }
        }
      }
    }
  }

  function drawBarb(bx, by, ang) {
    // Pass 1: crisp black razor silhouette; Pass 2: shining steel core!
    for (const side of [-0.60, 0.60]) {
      const a = ang + side;
      const dx = Math.cos(a), dy = Math.sin(a);
      for (let k = 0; k <= 14; k++) {
        const w = Math.max(1.2, 3.6 * (1 - k / 15));
        const px = Math.round(bx + dx * k), py = Math.round(by + dy * k);
        const rw = Math.ceil(w);
        for (let j = -rw; j <= rw; j++) for (let i = -rw; i <= rw; i++) {
          if (i * i + j * j <= w * w) plot(px + i, py + j, BLACK);
        }
      }
      for (let k = 1; k <= 11; k++) {
        const w = Math.max(0.8, 1.8 * (1 - k / 14));
        const px = Math.round(bx + dx * k), py = Math.round(by + dy * k);
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
          if (i * i + j * j <= w * w) plot(px + i, py + j, WHITE);
        }
      }
    }
  }

  function drawSpark(cx, cy, r) {
    const ix = Math.round(cx), iy = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(ix + i, iy, BLACK); plot(ix, iy + i, BLACK);
    }
    for (let i = -r; i <= r; i++) {
      plot(ix + i, iy, WHITE); plot(ix, iy + i, WHITE);
    }
    plot(ix - 1, iy - 1, WHITE); plot(ix + 1, iy + 1, WHITE);
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 44;
    const tension = pulse(t, 2, 15, 20, 35);
    const sx = 1 + 0.06 * tension;
    const sy = 1 - 0.14 * tension;
    const cy = 78;
    const rx = 25 * sx;
    const ry = 40 * sy;
    const loops = [42, 66, 90, 114];

    for (const lx of loops) drawCoilArc(lx, cy, rx, ry, Math.PI * 0.5, Math.PI * 1.5, 4.8, false);
    for (const lx of loops) drawCoilArc(lx, cy, rx, ry, -Math.PI * 0.5, Math.PI * 0.5, 5.2, true);

    const barbs = [
      [42, cy - ry, -Math.PI * 0.5, 5],
      [66, cy - ry, -Math.PI * 0.5, 13],
      [114, cy - ry, -Math.PI * 0.5, 21],
      [90, cy + ry, Math.PI * 0.5, 29],
      [54, cy + ry, Math.PI * 0.5, 36]
    ];
    for (const [bx, by, ang, at] of barbs) {
      drawBarb(bx, by, ang);
      const glint = Math.round(7 * pulse(t, at - 4, at, at + 1, at + 5));
      if (glint >= 2) drawSpark(bx, by + Math.sin(ang) * 12, glint);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return barbedwire_mono;
},
function(){
const steeldrum_mono = (() => {
  // ドラム缶　12fps・48コマ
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

  // Precompute ribbed steel barrel drum (no text!)
  const cx = 78, hw = 48, topY = 30, botY = 128, ry = 16;
  const base = new Uint8Array(size * size);

  for (let y = 14; y <= 146; y++) {
    for (let x = 24; x <= 132; x++) {
      const dx = x - cx;
      const b = bayer[y & 3][x & 3];

      // 1. Top elliptical lid surface with raised rim lip!
      const dTop = Math.hypot(dx / hw, (y - topY) / ry);
      if (dTop <= 1.03) {
        if (dTop > 0.90) base[y * size + x] = 2;
        else {
          const dIn = Math.hypot(dx / (hw - 7), (y - topY) / (ry - 4));
          if (dIn > 0.88 && dIn <= 1.0) base[y * size + x] = 2;
          else if (dIn > 1.0) base[y * size + x] = b < (y > topY ? 1.8 : 4.2) ? 2 : 1;
          else {
            let d = 5.2 + (dx / hw) * 3.0 + ((y - topY) / ry) * 2.4;
            if (dx < -8 && y < topY) d = 0.6;
            base[y * size + x] = b < d ? 2 : 1;
          }
        }
        continue;
      }

      // 2. Cylindrical steel body with 2 protruding rolling hoops (bands)!
      if (y <= topY) continue;
      const botDrop = Math.sqrt(Math.max(0, 1 - Math.min(1, (dx / hw) ** 2))) * ry;
      const maxBot = botY + botDrop;
      // Subtle outward bulge on the two raised rolling bands!
      const onBand1 = Math.abs(y - (61 + botDrop * 0.45)) < 6.0;
      const onBand2 = Math.abs(y - (96 + botDrop * 0.62)) < 6.0;
      const effHW = hw + (onBand1 || onBand2 ? 3.0 : 0);
      if (Math.abs(dx) > effHW || y > maxBot) continue;

      const isSide = Math.abs(dx) > effHW - 2.8;
      const isBot = y > maxBot - 3.0;
      if (isSide || isBot) { base[y * size + x] = 2; continue; }

      const nx = dx / hw;
      let d = 6.8 + nx * 4.8;
      // Vertical steel barrel specular reflection bands!
      if (nx > -0.72 && nx < -0.44) d = 0.2;
      else if (nx > -0.36 && nx < -0.22) d = 2.2;
      else if (nx > 0.72 && nx < 0.84) d = 3.2;

      // Crisp black outline & highlight lip along both rolling hoops!
      const b1 = y - (61 + botDrop * 0.45);
      const b2 = y - (96 + botDrop * 0.62);
      if (Math.abs(b1) < 6.0 || Math.abs(b2) < 6.0) {
        const db = Math.abs(b1) < 6.0 ? b1 : b2;
        if (Math.abs(db) > 4.2) base[y * size + x] = 2;
        else if (db < -1.0) d = Math.min(d, 1.4); // sunlit upper ridge of hoop!
        else if (db > 1.8) d = Math.max(d, 10.2); // shadow underside of hoop!
      }
      // Subtle top rim shadow under lid lip
      if (y - (topY + botDrop) < 6.0) d += 4.2;

      base[y * size + x] = b < d ? 2 : 1;
    }
  }

  return function(frame = 0) {
    const t = frame % 48;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    const ang = Math.PI * t / 24;

    // 1. Rotating metal bung spout cap orbiting top elliptical lid!
    const bx = Math.round(cx + 22 * Math.cos(ang));
    const by = Math.round(topY + 6 * Math.sin(ang));
    for (let j = -7; j <= 5; j++) for (let i = -8; i <= 8; i++) {
      const d = Math.hypot(i / 7.5, j / 5.2);
      if (d > 1.02) continue;
      if (d > 0.72) data[(by + j) * size + (bx + i)] = BLACK;
      else data[(by + j) * size + (bx + i)] = (i < 0 && j < 0) ? WHITE : (bayer[(by + j) & 3][(bx + i) & 3] < 4 ? BLACK : WHITE);
    }

    // 2. Shifting glossy vertical reflection stripe sweeping subtly along drum cylinder!
    const gx = Math.round(cx - 22 + Math.sin(ang) * 9);
    for (let y = 44; y <= 118; y++) {
      if (y === 60 || y === 61 || y === 95 || y === 96) continue;
      for (let k = 0; k < 4; k++) {
        data[y * size + (gx + k)] = WHITE;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return steeldrum_mono;
},
function(){
const mooringpost_mono = (() => {
  // 船の係留柱　12fps・42コマ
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

  // Heavy cast-iron harbor mooring bollard with bolted baseplate & right-bent yellow head!
  const basePlate = new Uint8Array(size * size);
  const cx = 78;

  for (let y = 84; y <= 136; y++) {
    for (let x = 18; x <= 138; x++) {
      const dTop = Math.hypot((x - cx) / 57, (y - 103) / 18);
      const dBot = Math.hypot((x - cx) / 57, (y - 115) / 18);
      const b = bayer[y & 3][x & 3];
      if (dTop <= 1.02) {
        if (dTop > 0.92) basePlate[y * size + x] = 2;
        else {
          let den = 8.4 + ((x - cx) / 57) * 2.8 + ((y - 103) / 18) * 2.0;
          if (x < 64 && y < 105) den = 4.5;
          basePlate[y * size + x] = b < den ? 2 : 1;
        }
      } else if (dBot <= 1.02 && y > 103) {
        if (dBot > 0.92) basePlate[y * size + x] = 2;
        else basePlate[y * size + x] = b < (12.0 + ((x - cx) / 57) * 2.0) ? 2 : 1;
      }
    }
  }

  function drawBolt(bx, by) {
    for (let j = -6; j <= 6; j++) for (let i = -7; i <= 7; i++) {
      const d = Math.hypot(i / 6.5, j / 5.2);
      if (d > 1.02) continue;
      if (d > 0.72) data[(by + j) * size + (bx + i)] = BLACK;
      else data[(by + j) * size + (bx + i)] = (i < 1 && j < 1) ? WHITE : (bayer[(by + j) & 3][(bx + i) & 3] < 6.5 ? BLACK : WHITE);
    }
  }

  return function(frame = 0) {
    const t = frame % 42;
    for (let i = 0; i < basePlate.length; i++) {
      const v = basePlate[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    const pull = pulse(t, 4, 14, 17, 34);
    const lean = pull * 10;

    // Thick cast-iron vertical neck curving right into bold bright yellow mooring head!
    for (let y = 26; y <= 108; y++) {
      const u = Math.max(0, (108 - y) / 82);
      const shift = lean * u;
      // Neck curves rightward above y=74!
      const curveX = y < 74 ? Math.pow((74 - y) / 48, 1.35) * 28 : 0;
      const hw = y < 56 ? (24 + (56 - y) * 0.25) : 24;
      const sx = 64 + curveX + shift;
      const isYellowHead = y < 58;

      for (let x = Math.floor(sx - hw - 3); x <= Math.ceil(sx + hw + 3); x++) {
        const lx = x - sx;
        const ax = Math.abs(lx);
        // Round off top horn cap smoothly!
        const capD = isYellowHead ? Math.hypot(lx / hw, (y - 42) / 17) : 0;
        if (isYellowHead && capD > 1.02 && y < 44) continue;
        if (ax > hw) continue;
        const b = bayer[y & 3][x & 3];

        if ((isYellowHead && y < 44 && capD > 0.86) || ax > hw - 2.9 || y >= 106) {
          data[y * size + x] = BLACK;
          continue;
        }
        if (Math.abs(y - 58) <= 1.6) { data[y * size + x] = BLACK; continue; }

        if (isYellowHead) {
          // Bright glossy yellow painted harbor safety cap!
          let den = 1.6 + (lx / hw) * 3.8 + ((y - 28) / 30) * 3.2;
          if (lx < -2 && y < 42) den = 0.0;
          if (y > 50) den = Math.max(den, 7.2);
          data[y * size + x] = b < den ? BLACK : WHITE;
        } else {
          // Heavy dark cast-iron column with crisp metallic sheen!
          let den = 10.6 + (lx / hw) * 3.4;
          if (lx > -17 && lx < -7) den = 3.2; // crisp reflected steel streak!
          else if (lx > -5 && lx < -2) den = 1.0;
          if (y > 96) den += 2.8;
          data[y * size + x] = b < den ? BLACK : WHITE;
        }
      }
    }

    // Sweeping specular gleam flashing across curved yellow bollard head!
    if (t >= 8 && t < 24) {
      const gx = Math.round(74 + (t - 8) * 2.8 + lean * 0.7);
      for (let j = -3; j <= 3; j++) for (let i = -4; i <= 4; i++) {
        if (Math.hypot(i / 4, j / 3) <= 1) data[(38 + j) * size + (gx + i)] = WHITE;
      }
    }

    // Four stout corner anchor bolts on cast-iron footplate!
    drawBolt(38, 102);
    drawBolt(118, 102);
    drawBolt(46, 114);
    drawBolt(110, 114);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return mooringpost_mono;
},
function(){
const pier_mono = (() => {
  // 桟橋　12fps・44コマ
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

  function drawPlank(yTop, h, hw, shade) {
    const cx = 78;
    const x0 = Math.round(cx - hw), x1 = Math.round(cx + hw);
    for (let y = yTop; y < yTop + h; y++) {
      const v = (y - yTop) / h;
      for (let x = x0; x <= x1; x++) {
        const edge = x <= x0 + 2 || x >= x1 - 2 || y === yTop || y >= yTop + h - 2;
        if (edge) { data[y * size + x] = BLACK; continue; }
        const b = bayer[y & 3][x & 3];
        let d = shade + ((x - x0) / (hw * 2)) * 2.8 + v * 2.0;
        if (v < 0.28) d = Math.max(0, d - 3.2); // crisp top edge!
        if (v > 0.72) d += 4.2; // front plank thickness drop shadow!
        if (Math.sin(y * 1.1 + x * 0.08) > 0.75) d += 2.2;
        // Subtle nail heads near ends
        if ((Math.abs(x - (x0 + 8)) < 2 || Math.abs(x - (x1 - 8)) < 2) && Math.abs(y - (yTop + h * 0.42)) < 2) {
          d = 15;
        }
        data[y * size + x] = b < d ? BLACK : WHITE;
      }
    }
  }

  function drawPile(px, topY, botY, r, wetOffset) {
    for (let y = topY; y <= botY; y++) {
      const isWet = y > botY - 14 - wetOffset;
      for (let x = Math.round(px - r); x <= Math.round(px + r); x++) {
        const lx = x - px;
        const dCap = Math.hypot(lx / r, (y - (topY + 5)) / 5.5);
        if (y < topY + 6 && dCap > 1.02) continue;
        if (y < topY + 6) {
          if (dCap > 0.78) data[y * size + x] = BLACK;
          else {
            // Wood ring grain on flat round post top!
            const b = bayer[y & 3][x & 3];
            data[y * size + x] = dCap < 0.35 ? BLACK : (b < 2.2 ? BLACK : WHITE);
          }
          continue;
        }
        if (Math.abs(lx) > r - 2.4 || y >= botY - 2.2) {
          data[y * size + x] = BLACK;
          continue;
        }
        const b = bayer[y & 3][x & 3];
        let d = (isWet ? 10.6 : 4.6) + (lx / r) * 5.0;
        if (isWet && Math.abs(y - (botY - 14 - wetOffset)) < 2) d = 14.5;
        if (!isWet && lx < -r * 0.25) d = 0.8;
        data[y * size + x] = b < d ? BLACK : WHITE;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 44;

    // 1. Diagonal dark timber stringer beams beneath planks going back into perspective!
    for (let y = 34; y <= 118; y++) {
      const u = (y - 34) / 84;
      const spread = 26 + u * 26;
      for (const side of [-1, 1]) {
        const bx = Math.round(78 + side * spread);
        for (let k = -5; k <= 5; k++) {
          data[y * size + (bx + k)] = Math.abs(k) >= 3 ? BLACK : (bayer[y & 3][(bx + k) & 3] < 11.5 ? BLACK : WHITE);
        }
      }
    }

    // 2. Seven perspective horizontal planks rippling gently from back to front!
    for (let i = 0; i < 7; i++) {
      const u = i / 6;
      const lift = Math.round(3.5 * pulse(t, i * 4, 6 + i * 4, 8 + i * 4, 16 + i * 4));
      const yTop = Math.round(34 + i * 11.5) - lift;
      const h = Math.round(9 + u * 4);
      const hw = 28 + u * 26;
      drawPlank(yTop, h, hw, 3.6 + u * 1.4);
    }

    // 3. Three pairs of sturdy round wooden mooring piles with shifting wet tide marks!
    for (let i = 0; i < 3; i++) {
      const u = i / 2;
      const wet = Math.round(5 * pulse(t, 9 * i, 10 + 9 * i, 14 + 9 * i, 22 + 9 * i));
      const pxOff = Math.round(32 + u * 23);
      const topY = Math.round(24 + i * 24);
      const botY = Math.round(62 + i * 36);
      const r = 7.0 + u * 3.0;
      drawPile(78 - pxOff, topY, botY, r, wet);
      drawPile(78 + pxOff, topY, botY, r, wet);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pier_mono;
},
function(){
const buoy_mono = (() => {
  // 航路ブイ　12fps・48コマ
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

  // Precompute upright conical harbor buoy buffer (96x130)
  const w = 100, h = 132;
  const buf = new Uint8Array(w * h);
  const cx = 50;

  for (let y = 2; y < h - 2; y++) {
    for (let x = 2; x < w - 2; x++) {
      const lx = x - cx;
      const b = bayer[y & 3][x & 3];

      // 1. Round beacon lamp dome at very top (y: 6..26)
      if (y <= 27) {
        const dLamp = Math.hypot(lx / 11, (y - 17) / 10);
        if (dLamp <= 1.02) {
          buf[y * w + x] = dLamp > 0.78 ? 2 : (b < (lx < 0 && y < 17 ? 1.5 : 8.5) ? 2 : 1);
          continue;
        }
      }

      // 2. Dark mounting collar under lamp (y: 25..34)
      if (y >= 25 && y <= 34 && Math.abs(lx) <= 13) {
        buf[y * w + x] = (Math.abs(lx) > 10 || y > 32) ? 2 : (b < (lx < 0 ? 3.5 : 10.5) ? 2 : 1);
        continue;
      }

      // 3. Slender central mast column (y: 34..54)
      if (y > 34 && y <= 54 && Math.abs(lx) <= 7.5) {
        buf[y * w + x] = Math.abs(lx) > 5.0 ? 2 : (b < (lx < -1 ? 2.5 : 9.0) ? 2 : 1);
        continue;
      }

      // 4. Steel flange collar ring (y: 50..60)
      if (y >= 50 && y <= 60 && Math.abs(lx) <= 19) {
        const isEdge = Math.abs(lx) > 16 || y < 52 || y > 58;
        buf[y * w + x] = isEdge ? 2 : (b < (lx < -3 ? 2.2 : 9.5) ? 2 : 1);
        continue;
      }

      // 5. Iconic red-and-white striped conical buoy float body! (y: 60..118)
      if (y > 60 && y <= 118) {
        const v = (y - 60) / 58;
        const hw = v < 0.74 ? (17 + v * 39) : (46 - (v - 0.74) * 42);
        const arcDrop = 10 * Math.sqrt(Math.max(0, 1 - Math.min(1, (lx / hw) ** 2)));
        const maxBot = 108 + arcDrop;
        if (Math.abs(lx) > hw || y > maxBot) continue;

        const isEdge = Math.abs(lx) > hw - 3.0 || y > maxBot - 3.0;
        if (isEdge) { buf[y * w + x] = 2; continue; }

        const nx = lx / hw;
        const curvedY = y - arcDrop * 0.45;
        // Bold crisp snowy white stripe band wrapping around middle of red cone!
        if (curvedY > 74 && curvedY < 91) {
          if (Math.abs(curvedY - 75) < 1.3 || Math.abs(curvedY - 90) < 1.3) buf[y * w + x] = 2;
          else buf[y * w + x] = b < (nx > 0.35 ? 3.2 : 0.0) ? 2 : 1;
        } else {
          // Rich dark halftone red cone hull with crisp specular highlight streak!
          let den = 8.4 + nx * 4.4 + v * 2.0;
          if (nx > -0.68 && nx < -0.35) den = 0.8;
          else if (nx > -0.30 && nx < -0.18) den = 3.2;
          buf[y * w + x] = b < den ? 2 : 1;
        }
      }

      // 6. Heavy ballast skirt ring tucked at very bottom (y: 112..126)
      if (y >= 112 && y <= 126 && Math.abs(lx) <= 28) {
        const dBase = Math.hypot(lx / 28, (y - 116) / 10);
        if (dBase <= 1.02) buf[y * w + x] = dBase > 0.78 ? 2 : (b < 12.2 ? 2 : 1);
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;
    const phase = t * Math.PI / 24;
    const rock = Math.sin(phase) * 0.145;
    const bob = Math.round(-4.0 * Math.sin(phase * 2));
    const flash = (t >= 9 && t < 14) || (t >= 17 && t < 21);

    const c = Math.cos(rock), s = Math.sin(rock);
    const px = 78, py = 104 + bob;
    const lpx = 50, lpy = 90;

    for (let y = 10; y < size - 6; y++) {
      const dy = y - py;
      for (let x = 14; x < size - 14; x++) {
        const dx = x - px;
        const i = Math.round(dx * c + dy * s + lpx);
        const j = Math.round(-dx * s + dy * c + lpy);
        if (i >= 0 && i < w && j >= 0 && j < h) {
          const v = buf[j * w + i];
          if (v) data[y * size + x] = v === 2 ? BLACK : WHITE;
        }
      }
    }

    // Bright twin-flash beacon glow starburst around top signal lamp!
    if (flash) {
      const lx = Math.round(px + (0 - (lpy - 17)) * s);
      const ly = Math.round(py + (17 - lpy) * c);
      for (let j = -14; j <= 14; j++) for (let i = -14; i <= 14; i++) {
        const d = Math.hypot(i, j);
        const tx = lx + i, ty = ly + j;
        if (tx < 2 || tx >= size - 2 || ty < 2 || ty >= size - 2) continue;
        if (d <= 8.0) data[ty * size + tx] = WHITE;
        else if (d <= 9.8) data[ty * size + tx] = BLACK;
      }
      // Crisp 4-way beacon light rays!
      for (let k = -15; k <= 15; k++) {
        if (Math.abs(k) > 9) {
          data[ly * size + (lx + k)] = BLACK;
          data[(ly + k) * size + lx] = BLACK;
          data[(ly - 1) * size + (lx + k)] = WHITE;
          data[ly * size + (lx + k)] = WHITE;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return buoy_mono;
}
]);
