window.pixelBatch("2131-hi",[
function(){
const waterdispenser_hi = (() => {
  // ウォーターサーバー　12fps・48コマ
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

  const bodyRamp = [hex("#292b47"), hex("#54608a"), hex("#8fa3c7"), hex("#c2d4eb"), hex("#e6effa"), hex("#ffffff")];
  const waterRamp = [hex("#11295c"), hex("#1452ad"), hex("#1a8cf0"), hex("#57cfff"), hex("#b5f2ff"), hex("#f0fcff"), hex("#ffffff")];
  const redRamp = [hex("#631024"), hex("#bd1734"), hex("#f33743"), hex("#ff918d")];
  const tealLed = hex("#1adac3");
  const outD = hex("#19172e"), outM = hex("#3a4063");

  const cx = 82;
  const occ = new Uint8Array(size * size);
  const baseBuf = new Uint32Array(size * size);
  const bottleMask = new Uint8Array(size * size);

  function setPx(x, y, col, kind = 1) {
    if (x < 6 || x >= size - 6 || y < 6 || y >= size - 6) return;
    const i = y * size + x;
    occ[i] = kind;
    baseBuf[i] = col;
  }

  // 1. Inverted big blue translucent-look 5-gallon water bottle (100% opaque!) y=17..65
  for (let y = 17; y <= 65; y++) {
    let hw = 27;
    if (y < 29) {
      const t = (29 - y) / 12;
      hw = 27 * Math.sqrt(Math.max(0.28, 1 - t * t * 0.72));
    } else if (y > 54) {
      const t = (y - 54) / 11;
      hw = 27 - t * 8;
    }
    for (let x = cx - 30; x <= cx + 30; x++) {
      const dx = x - cx;
      if (Math.abs(dx) > hw) continue;
      const un = dx / hw;
      const nz = Math.sqrt(Math.max(0.05, 1 - un * un));
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      // Molded horizontal structural bottle ribs
      const rib = (Math.abs(y - 34) < 2 || Math.abs(y - 47) < 2) ? -0.18 : 0;
      let lum = 0.28 + (-un * 0.34 + nz * 0.42) + rib;
      // Curved glossy glass specular band on left edge
      if (un > -0.78 && un < -0.45 && y > 22 && y < 56) lum = 0.94;
      if (un > 0.72) lum += 0.14;
      // Slight pale top air pocket inside inverted jug bottom
      if (y < 26) lum = clamp(lum + 0.22, 0, 1);
      setPx(x, y, waterRamp[clamp(Math.floor(clamp(lum, 0, 1) * 6 + d * 0.35), 0, 6)], 2);
      bottleMask[y * size + x] = 1;
    }
  }

  // 2. White vertical dispenser cabinet body (x=46..118, y=64..143)
  for (let y = 64; y <= 143; y++) {
    for (let x = 46; x <= 118; x++) {
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      let lum = 0.74 - Math.max(0, x - 92) * 0.008 - (y > 134 ? 0.22 : 0);
      if (y <= 67) lum = 0.95;
      if (y === 68 || y === 78) lum = 0.25;
      // Little black rubber leveling feet cutout at center bottom
      if (y >= 139 && x >= 60 && x <= 104) lum = 0.18;
      // Small teal power indicator dot on upper right control bar
      if (Math.hypot(x - 106, y - 73) < 2.8) {
        setPx(x, y, tealLed);
        continue;
      }
      // Subtle vertical seam shading on right edge
      if (x >= 111) lum -= 0.18;
      setPx(x, y, bodyRamp[clamp(Math.floor(clamp(lum, 0, 1) * 5 + d * 0.3), 0, 5)]);
    }
  }

  // Bottle collar neck ring resting on top of dispenser
  for (let y = 60; y <= 66; y++) {
    for (let x = cx - 22; x <= cx + 22; x++) {
      setPx(x, y, bodyRamp[y < 63 ? 3 : 1]);
    }
  }

  // 3. Recessed gray dispenser tap alcove (x=54..108, y=82..106)
  for (let y = 82; y <= 106; y++) {
    for (let x = 54; x <= 108; x++) {
      const border = x === 54 || x === 108 || y === 82 || y === 106;
      const lum = border ? 0.15 : (0.34 + (y - 82) * 0.012);
      setPx(x, y, bodyRamp[clamp(Math.floor(lum * 5), 0, 4)]);
    }
  }

  // White drip tray shelf & dark drain grille bars below alcove (y=107..116)
  for (let y = 107; y <= 116; y++) {
    for (let x = 52; x <= 110; x++) {
      if (y >= 109 && y <= 113 && x > 56 && x < 106) {
        setPx(x, y, (x % 6 < 3) ? hex("#1c1c33") : bodyRamp[2]);
      } else {
        setPx(x, y, bodyRamp[y <= 108 ? 5 : 2]);
      }
    }
  }

  // Lower cabinet front door panel seam & recessed grip
  for (let y = 119; y <= 135; y++) {
    for (let x = 56; x <= 108; x++) {
      const edge = x === 56 || x === 108 || y === 119 || y === 135;
      setPx(x, y, edge ? bodyRamp[2] : (x < 68 && y < 126 ? bodyRamp[5] : bodyRamp[4]));
    }
  }

  // Selective colored outline
  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) sprite[i] = baseBuf[i];
      else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 96 || x > 112 ? outD : outM;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function drawLever(x0, y0, ramp) {
    for (let y = y0; y <= y0 + 14; y++) {
      for (let x = x0; x <= x0 + 14; x++) {
        const edge = x === x0 || x === x0 + 14 || y === y0 || y === y0 + 14;
        const v = edge ? 0 : (y < y0 + 4 ? 3 : y > y0 + 10 ? 1 : 2);
        data[y * size + x] = edge ? outD : ramp[v];
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = frame % 48;
    const tap = Math.round(5 * pulse(t, 5, 10, 23, 28));

    // Hot (red) lever static + Cold (blue) lever presses down
    drawLever(60, 86, redRamp);
    drawLever(86, 86 + tap, [waterRamp[0], waterRamp[1], waterRamp[2], waterRamp[4]]);

    // Rising opaque cyan-white air bubbles inside inverted blue bottle
    for (let b = 0; b < 3; b++) {
      const rise = t - 9 - b * 6;
      if (rise < 0 || rise > 19) continue;
      const bx = Math.round(cx + 3 + Math.sin(rise * 0.45 + b * 1.4) * 7);
      const by = Math.round(56 - rise * 1.75);
      const r = (b % 2) ? 4 : 3;
      for (let j = -r; j <= r; j++) {
        for (let i = -r; i <= r; i++) {
          const dd = Math.hypot(i, j);
          if (dd > r) continue;
          const idx = (by + j) * size + (bx + i);
          if (bottleMask[idx]) {
            data[idx] = dd > r - 1.1 ? waterRamp[1] : (i < 0 && j < 0 ? waterRamp[6] : waterRamp[4]);
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return waterdispenser_hi;
},
function(){
const condenserunit_hi = (() => {
  // エアコンの室外機　12fps・48コマ
  const size = 160;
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

  const metalRamp = [hex("#1e1f36"), hex("#3c4266"), hex("#657299"), hex("#96a8cc"), hex("#c7d6ed"), hex("#e8f0fa"), hex("#ffffff")];
  const rotorRamp = [hex("#202138"), hex("#383f5e"), hex("#5c688f"), hex("#8c9bc2")];
  const brassRamp = [hex("#663114"), hex("#bf7019"), hex("#f5b828"), hex("#ffeb85")];
  const tealBadge = hex("#1adac3");
  const outD = hex("#18162b"), outM = hex("#383d5c");

  const fanCx = 62, fanCy = 80, fanR = 35;
  const occ = new Uint8Array(size * size);
  const baseBuf = new Uint32Array(size * size);

  function setPx(x, y, col, kind = 1) {
    if (x < 6 || x >= size - 6 || y < 6 || y >= size - 6) return;
    const i = y * size + x;
    occ[i] = kind;
    baseBuf[i] = col;
  }

  // 1. Short dark leveling rubber/metal legs (left & right bottom feet)
  for (const fx of [28, 102]) {
    for (let y = 123; y <= 132; y++) {
      for (let x = fx; x <= fx + 24; x++) {
        setPx(x, y, metalRamp[y < 126 ? 2 : (x < fx + 6 ? 1 : 0)]);
      }
    }
  }

  // 2. Side refrigerant valve caps & connection block on far right (x=136..145)
  for (let y = 90; y <= 112; y++) {
    for (let x = 136; x <= 145; x++) {
      const top = y >= 93 && y <= 100;
      const bot = y >= 103 && y <= 110;
      if (top || bot) {
        setPx(x, y, brassRamp[y === 94 || y === 104 ? 3 : y === 99 || y === 109 ? 0 : 1]);
      } else {
        setPx(x, y, metalRamp[1]);
      }
    }
  }

  // 3. White horizontal outdoor AC cabinet box (x=18..137, y=36..123)
  for (let y = 36; y <= 123; y++) {
    for (let x = 18; x <= 137; x++) {
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      let lum = 0.72 - Math.max(0, x - 95) * 0.005 - (y > 116 ? 0.25 : 0);
      if (y <= 40) lum = 0.94;
      if (y === 41 || y === 42) lum = 0.42;
      if (x === 104 || x === 105) lum = 0.36; // vertical panel divider seam
      setPx(x, y, metalRamp[clamp(Math.floor(clamp(lum, 0, 1) * 6 + d * 0.3), 0, 6)]);
    }
  }

  // Right side teal emblem badge + horizontal louver vent slots
  for (let y = 48; y <= 57; y++) {
    for (let x = 112; x <= 126; x++) {
      setPx(x, y, (x === 112 || x === 126 || y === 48 || y === 57) ? metalRamp[2] : tealBadge);
    }
  }
  for (let sy = 68; sy <= 110; sy += 8) {
    for (let x = 112; x <= 130; x++) {
      setPx(x, sy, metalRamp[2]);
      setPx(x, sy + 1, metalRamp[4]);
    }
  }

  // 4. Deep dark circular fan cavity recess (fanCx, fanCy, r=35)
  for (let y = fanCy - fanR - 4; y <= fanCy + fanR + 4; y++) {
    for (let x = fanCx - fanR - 4; x <= fanCx + fanR + 4; x++) {
      const rr = Math.hypot(x - fanCx, y - fanCy);
      if (rr > fanR + 3.5) continue;
      if (rr > fanR) {
        const dx = x - fanCx, dy = y - fanCy;
        setPx(x, y, metalRamp[dx + dy < 0 ? 2 : 5]); // recessed beveled circular lip
      } else {
        setPx(x, y, hex("#121226"), 2);
      }
    }
  }

  // Selective colored outline
  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) sprite[i] = baseBuf[i];
      else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 96 || x > 128 ? outD : outM;
      }
    }
  }

  // Precompute foreground thin concentric wire safety grille mask
  const wirePix = [];
  for (let y = fanCy - fanR; y <= fanCy + fanR; y++) {
    for (let x = fanCx - fanR; x <= fanCx + fanR; x++) {
      const dx = x - fanCx, dy = y - fanCy;
      const rr = Math.hypot(dx, dy);
      if (rr > fanR) continue;
      const ring = Math.abs(rr - 13) < 0.8 || Math.abs(rr - 24) < 0.8 || Math.abs(rr - 33.5) < 0.9;
      const spoke = Math.abs(dx) < 0.8 || Math.abs(dy) < 0.8 || Math.abs(Math.abs(dx) - Math.abs(dy)) < 0.8;
      if (ring || spoke) {
        wirePix.push({ i: y * size + x, c: (dx + dy < 0) ? metalRamp[4] : metalRamp[3] });
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = frame % 48;
    // Accelerates then slows smoothly over 48 frames
    const angle = Math.PI * 2 * (1 - Math.cos(Math.PI * t / 48));

    // Draw 3 sweeping curved rotating fan blades inside dark cavity
    for (let y = fanCy - fanR + 1; y <= fanCy + fanR - 1; y++) {
      const row = y * size;
      for (let x = fanCx - fanR + 1; x <= fanCx + fanR - 1; x++) {
        const dx = x - fanCx, dy = y - fanCy;
        const rr = Math.hypot(dx, dy);
        if (rr >= fanR) continue;
        if (rr <= 8.5) {
          // Center motor hub cap
          data[row + x] = rr > 7.2 ? rotorRamp[0] : (dx < -1 && dy < -1 ? metalRamp[4] : rotorRamp[2]);
          continue;
        }
        const a = Math.atan2(dy, dx) - angle - rr * 0.015;
        const sector = ((a % (Math.PI * 2 / 3)) + Math.PI * 2 / 3) % (Math.PI * 2 / 3);
        const bladeFrac = sector / (Math.PI * 2 / 3);
        if (bladeFrac < 0.44 && rr < fanR - 2.5) {
          const v = clamp(0.25 + (1 - bladeFrac / 0.44) * 0.72 - rr * 0.008, 0, 1);
          data[row + x] = rotorRamp[clamp(Math.floor(v * 3.5), 0, 3)];
        }
      }
    }

    // Crisp circular safety grille wires over the spinning fan
    for (let k = 0; k < wirePix.length; k++) {
      data[wirePix[k].i] = wirePix[k].c;
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return condenserunit_hi;
},
function(){
const soupspoon_hi = (() => {
  // れんげ　12fps・38コマ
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

  const porcRamp = [
    hex("#363e5c"), hex("#5d6c94"), hex("#8fa3c9"), hex("#bfd1eb"),
    hex("#e0ecfa"), hex("#f2f7ff"), hex("#ffffff")
  ];
  const blueRim = [hex("#122e73"), hex("#1c52b5"), hex("#3a80e0")];
  const outD = hex("#262238"), outM = hex("#3a4263");

  const occ = new Uint8Array(size * size);
  const baseBuf = new Uint32Array(size * size);
  const bowlMask = new Uint8Array(size * size);

  // Diagonal ceramic spoon: deep oval bowl centered lower-left (60, 102), upturned handle curving to (134, 26)
  for (let y = 18; y < size - 16; y++) {
    for (let x = 18; x < size - 16; x++) {
      const i = y * size + x;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;

      // 1. Thick rounded white porcelain handle from bowl back (74, 88) -> tip (136, 28)
      const tx = (x - 74) / 62;
      if (tx >= -0.05 && tx <= 1.06) {
        const spY = 88 - Math.pow(clamp(tx, 0, 1), 1.32) * 58;
        const hw = 10.5 - clamp(tx, 0, 1) * 1.4;
        const perp = Math.abs(y - spY);
        const capD = tx > 0.84 ? Math.hypot((x - 130) / 9.2, (y - 30) / 9.2) : 9.0;
        if ((tx <= 0.92 && perp <= hw) || capD <= 1.0) {
          occ[i] = 1;
          const yn = (y - spY) / hw;
          let lum = 0.88 - yn * 0.34 + (yn < -0.35 ? 0.12 : 0);
          if (yn > 0.35) lum -= 0.24;
          if (tx < 0.08 && Math.abs(yn) < 0.55) {
            baseBuf[i] = porcRamp[5];
          } else {
            baseBuf[i] = porcRamp[clamp(Math.floor(clamp(lum, 0, 1) * 6 + d * 0.3), 0, 6)];
          }
          continue;
        }
      }

      // 2. Deep oval soup bowl tilted toward viewer (center 60, 102, rotated slightly)
      const dx = x - 60, dy = y - 102;
      const ca = Math.cos(0.45), sa = Math.sin(0.45);
      const lx = dx * ca + dy * sa;
      const ly = -dx * sa + dy * ca;
      const ellOuter = Math.hypot(lx / 38, ly / 24);
      const ellBack = Math.hypot(lx / 36.5, (ly - 7) / 23);

      if (ellOuter <= 1.0) {
        occ[i] = 1;
        const inner = Math.hypot(lx / 32, (ly + 1) / 18.5);
        if (inner > 1.0) {
          const rimLit = clamp(0.92 - (ly / 24) * 0.18, 0.5, 1.0);
          baseBuf[i] = porcRamp[clamp(Math.floor(rimLit * 6), 0, 6)];
        } else if (inner > 0.85) {
          baseBuf[i] = blueRim[ly < 0 ? 1 : 0];
        } else {
          bowlMask[i] = 1;
          const bLum = clamp(0.46 + (ly / 18) * 0.38 - (lx / 32) * 0.14, 0.18, 0.96);
          baseBuf[i] = porcRamp[clamp(Math.floor(bLum * 6 + d * 0.34), 0, 6)];
        }
      } else if (ellBack <= 1.0 && ly > 1) {
        // Curved smooth outer belly underside of porcelain bowl
        occ[i] = 1;
        const u = lx / 36.5;
        const bLum = clamp(0.38 - (dy - 4) * 0.015 - u * 0.12, 0.1, 0.72);
        baseBuf[i] = porcRamp[clamp(Math.floor(bLum * 6 + d * 0.34), 0, 4)];
      }
    }
  }

  // Store inner porcelain pixels only (outline is drawn cleanly post-rotation so edges stay unbroken!)
  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) sprite[i] = baseBuf[i];
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  const pivX = 128, pivY = 34;

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 38;
    const scoop = pulse(t, 3, 14, 16, 32);
    const ang = 0.14 * scoop;
    const dyOff = Math.round(4 * scoop);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const glintX = Math.round(52 + scoop * 18);
    const glintY = Math.round(108 - scoop * 8);

    for (let y = 10; y < size - 10; y++) {
      const dy = y - dyOff - pivY;
      const row = y * size;
      for (let x = 10; x < size - 10; x++) {
        const dx = x - pivX;
        const sx = Math.round(pivX + dx * ca + dy * sa);
        const sy = Math.round(pivY - dx * sa + dy * ca);
        if (sx >= 10 && sx < size - 10 && sy >= 10 && sy < size - 10) {
          const si = sy * size + sx;
          let col = sprite[si];
          if (!col) continue;
          if (scoop > 0.05 && bowlMask[si] && Math.hypot((sx - glintX) / 8, (sy - glintY) / 3.5) < 1.0) {
            col = porcRamp[6];
          }
          data[row + x] = col;
        }
      }
    }
    // Crisp unbroken selective colored outline pass drawn post-rotation
    const outMask = new Uint8Array(size * size);
    for (let y = 10; y < size - 10; y++) {
      const row = y * size;
      for (let x = 10; x < size - 10; x++) {
        const i = row + x;
        if (!data[i] && (data[i - 1] || data[i + 1] || data[i - size] || data[i + size])) {
          outMask[i] = y > 96 ? 2 : 1;
        }
      }
    }
    for (let y = 10; y < size - 10; y++) {
      const row = y * size;
      for (let x = 10; x < size - 10; x++) {
        const m = outMask[row + x];
        if (m) data[row + x] = m === 2 ? outD : outM;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return soupspoon_hi;
},
function(){
const floursieve_hi = (() => {
  // 粉ふるい　12fps・40コマ
  const size = 160;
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

  const steelRamp = [
    hex("#1e1f36"), hex("#343959"), hex("#545f87"), hex("#7c8db8"),
    hex("#abc2e3"), hex("#d8e8fa"), hex("#f2f8ff"), hex("#ffffff")
  ];
  const outD = hex("#181629"), outM = hex("#363d5e");

  const cupCx = 66, cupRx = 40;
  const occ = new Uint8Array(size * size);
  const baseBuf = new Uint32Array(size * size);

  function setPx(x, y, col, kind = 1) {
    if (x < 6 || x >= size - 6 || y < 6 || y >= size - 6) return;
    const i = y * size + x;
    occ[i] = kind;
    baseBuf[i] = col;
  }

  // 1. Hollow angular brushed steel mug handle on right (x=104..136, y=54..116)
  for (let y = 54; y <= 116; y++) {
    for (let x = 104; x <= 136; x++) {
      // Top & bottom brackets + outer grip bar
      const inTop = y >= 54 && y <= 63 && x <= 134;
      const inBot = y >= 106 && y <= 116 && x <= 134;
      const inBar = x >= 125 && x <= 136 && y >= 56 && y <= 114;
      if (!inTop && !inBot && !inBar) continue;
      const lum = inBar ? clamp(0.75 - (x - 125) * 0.05, 0.2, 0.9) : (y < 59 || y < 110 ? 0.78 : 0.34);
      setPx(x, y, steelRamp[clamp(Math.floor(lum * 7), 0, 7)]);
    }
  }

  // 2. Cylindrical brushed stainless-steel cup body (y=46..126)
  for (let y = 44; y <= 138; y++) {
    for (let x = cupCx - cupRx; x <= cupCx + cupRx; x++) {
      const dx = x - cupCx;
      const un = dx / cupRx;
      const nz = Math.sqrt(Math.max(0.04, 1 - un * un));
      const d = bayer[y & 3][x & 3] / 16 - 0.5;

      // Top rim ellipse check (y <= 62)
      const topEll = Math.hypot(dx / cupRx, (y - 47) / 14);
      const innerEll = Math.hypot(dx / (cupRx - 4), (y - 47) / 10.5);
      // Bottom rounded base ellipse
      const botEll = Math.hypot(dx / cupRx, (y - 120) / 14);

      if (y < 47 && topEll > 1.0) continue;
      if (y > 120 && botEll > 1.0) continue;

      if (y >= 33 && y <= 60 && innerEll <= 1.0) {
        // Dark hollow interior cylindrical wall looking down toward bottom screen
        const inLum = clamp(0.18 + Math.max(0, un) * 0.34 - (y - 34) * 0.008, 0.06, 0.58);
        setPx(x, y, steelRamp[clamp(Math.floor(inLum * 7 + d * 0.3), 0, 4)], 2);
        continue;
      }
      if (y >= 33 && y <= 61 && topEll <= 1.0 && innerEll > 1.0) {
        setPx(x, y, steelRamp[y < 48 ? 7 : 4]);
        continue;
      }

      // Metallic curved brushed cylinder exterior wall with classic multi-band sheen
      const refl = Math.cos((un + 0.38) * 3.3);
      let lum = 0.24 + Math.max(0, refl) * 0.62 + (un > 0.60 ? 0.18 : 0) + nz * 0.10;
      // Molded embossed horizontal beads around upper & lower belly
      if (y === 65 || y === 106 || y === 110) lum -= 0.26;
      if (y === 66 || y === 107) lum += 0.22;
      // Fine stainless wire mesh pattern visible near lower band (y=114..128)
      if (y >= 114 && y <= 128 && botEll <= 1.0) {
        const mesh = ((x % 4 === 0) || (y % 4 === 0));
        lum = mesh ? clamp(lum * 0.92, 0.2, 0.95) : 0.12;
      }
      // Subtle vertical brushed sheen highlight
      if (un > -0.45 && un < -0.25 && y > 68 && y < 104) lum = 0.96;

      setPx(x, y, steelRamp[clamp(Math.floor(clamp(lum, 0, 1) * 7 + d * 0.34), 0, 7)]);
    }
  }

  // Selective colored outline
  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) sprite[i] = baseBuf[i];
      else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 96 || x > 118 ? outD : outM;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = frame % 40;
    const press = pulse(t, 4, 10, 12, 17) + pulse(t, 18, 23, 24, 30);
    const leverShift = Math.round(7 * press);

    // 1. Sliding trigger lever tucked inside handle opening
    const lx0 = 111 + leverShift;
    for (let y = 66; y <= 104; y++) {
      for (let x = lx0; x <= lx0 + 8; x++) {
        const edge = x === lx0 || x === lx0 + 8 || y === 66 || y === 104;
        data[y * size + x] = edge ? outD : (x < lx0 + 3 ? steelRamp[6] : steelRamp[3]);
      }
    }

    // 2. Rotating internal agitator cross-paddle bar visible inside open top rim
    const ang = Math.PI * (Math.min(1, Math.max(0, (t - 4) / 9)) + Math.min(1, Math.max(0, (t - 18) / 7)));
    const ax = Math.cos(ang) * 24;
    const ay = Math.sin(ang) * 5.5;
    for (let s = -16; s <= 16; s++) {
      const f = s / 16;
      const px = Math.round(cupCx + ax * f);
      const py = Math.round(48 + ay * f);
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const tx = px + dx, ty = py + dy;
          if (occ[ty * size + tx] === 2) {
            data[ty * size + tx] = dy < 0 ? steelRamp[6] : steelRamp[2];
          }
        }
      }
    }
    // Center spindle hub knob
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        if (Math.hypot(dx, dy) <= 4.0) {
          data[(48 + dy) * size + (cupCx + dx)] = dx < 0 && dy < 0 ? steelRamp[7] : steelRamp[3];
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return floursieve_hi;
},
function(){
const earthenpot_hi = (() => {
  // 土鍋　12fps・44コマ (100% opaque Bayer-dithered steam wisps!)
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

  const clayRamp = [
    hex("#2b141a"), hex("#4a211c"), hex("#6b311f"), hex("#914624"),
    hex("#b8612c"), hex("#db8240"), hex("#f2ac66")
  ];
  const sandRamp = [
    hex("#6b3a22"), hex("#995c34"), hex("#c78a52"), hex("#e6b97c"),
    hex("#f7dcb0"), hex("#fff2d4"), hex("#ffffff")
  ];
  const steamRamp = [hex("#9eb4cf"), hex("#c9daed"), hex("#e8f2ff"), hex("#ffffff")];
  const outD = hex("#241219"), outM = hex("#4d251d");

  const cx = 82;
  const occPot = new Uint8Array(size * size);
  const potBuf = new Uint32Array(size * size);

  function setPot(x, y, col) {
    if (x < 6 || x >= size - 6 || y < 6 || y >= size - 6) return;
    const i = y * size + x;
    occPot[i] = 1;
    potBuf[i] = col;
  }

  // 1. Sturdy dark brown side ear handles (x=14..32 & x=132..150, y=82..100)
  for (const side of [-1, 1]) {
    const hx0 = cx + side * 52;
    for (let y = 79; y <= 104; y++) {
      for (let dx = -16; dx <= 16; dx++) {
        const x = hx0 + dx;
        const dd = Math.hypot(dx / 15, (y - 91) / 11);
        if (dd > 1.0) continue;
        const d = bayer[y & 3][x & 3] / 16 - 0.5;
        const lum = clamp(0.62 - (y - 79) * 0.025 - (side > 0 ? 0.14 : 0), 0.1, 0.9);
        setPot(x, y, clayRamp[clamp(Math.floor(lum * 6 + d * 0.35), 0, 6)]);
      }
    }
  }

  // 2. Plump wide dark-brown stoneware pot belly (y=72..140)
  for (let y = 72; y <= 140; y++) {
    const yn = (y - 96) / 44;
    const rad = 57 * Math.sqrt(Math.max(0.24, 1 - yn * yn * 0.65));
    for (let x = cx - 60; x <= cx + 60; x++) {
      const dx = x - cx;
      if (Math.abs(dx) > rad) continue;
      const rimEll = Math.hypot(dx / 55, (y - 81) / 16);
      if (y < 78 && rimEll > 1.0) continue;
      const un = dx / rad;
      const nz = Math.sqrt(Math.max(0.05, 1 - un * un));
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      const speck = (hash2(x, y) - 0.5) * 0.10;
      let lum = 0.20 + (-un * 0.34 + nz * 0.44) - Math.max(0, yn) * 0.22 + speck;
      // Subtle matte stoneware sheen highlight near left shoulder
      if (Math.hypot((un + 0.42) * 1.4, (yn + 0.06) * 2.1) < 0.28) lum += 0.24;
      setPot(x, y, clayRamp[clamp(Math.floor(clamp(lum, 0, 1) * 6 + d * 0.38), 0, 6)]);
    }
  }

  // Dark inner pot lip opening seen briefly when lid tilts up
  for (let y = 66; y <= 88; y++) {
    for (let x = cx - 50; x <= cx + 50; x++) {
      if (Math.hypot((x - cx) / 50, (y - 78) / 13) <= 1.0) {
        setPot(x, y, clayRamp[0]);
      }
    }
  }

  const potSprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occPot[i]) potSprite[i] = potBuf[i];
      else if (occPot[i - 1] || occPot[i + 1] || occPot[i - size] || occPot[i + size]) {
        potSprite[i] = y > 96 || x > cx + 40 ? outD : outM;
      }
    }
  }

  // 3. Pre-render thick sand-beige domed ceramic lid with chunky top knob & steam vent hole
  const occLid = new Uint8Array(size * size);
  const lidBuf = new Uint32Array(size * size);
  function setLid(x, y, col) {
    if (x < 6 || x >= size - 6 || y < 6 || y >= size - 6) return;
    const i = y * size + x;
    occLid[i] = 1;
    lidBuf[i] = col;
  }

  // Domed sandy ceramic lid body (y=53..94)
  for (let y = 52; y <= 95; y++) {
    for (let x = cx - 51; x <= cx + 51; x++) {
      const dx = x - cx, dy = y - 78;
      const rr = Math.hypot(dx / 50, dy / 20);
      if (rr > 1.0) continue;
      // Flatten underside curvature slightly toward rear
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      const un = dx / 50, vn = dy / 20;
      const speck = (hash2(x + 17, y + 31) - 0.5) * 0.09;
      let lum = 0.66 - un * 0.20 - vn * 0.26 + speck;
      if (Math.hypot((un + 0.34) * 1.3, (vn + 0.32) * 1.8) < 0.28) lum = 0.96;
      if (rr > 0.88 && vn > 0.2) lum -= 0.24;
      // Small dark round steam vent hole on right shoulder (cx+21, 71)
      if (Math.hypot(x - (cx + 21), y - 70) <= 3.6) {
        setLid(x, y, hex("#2b151a"));
        continue;
      }
      setLid(x, y, sandRamp[clamp(Math.floor(clamp(lum, 0, 1) * 6 + d * 0.35), 0, 6)]);
    }
  }

  // Fat sand-beige cylindrical knob centered on top of lid (y=41..62)
  for (let y = 41; y <= 62; y++) {
    for (let x = cx - 15; x <= cx + 15; x++) {
      const dx = x - cx;
      const hw = y < 51 ? 14 : 11.5 - (y - 51) * 0.2;
      if (Math.abs(dx) > hw) continue;
      if (y < 46 && Math.hypot(dx / 14, (y - 47) / 6) > 1.0) continue;
      const un = dx / hw;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      let lum = y <= 49 ? 0.86 - un * 0.16 : 0.52 - un * 0.26;
      if (y >= 59) lum *= 0.62;
      setLid(x, y, sandRamp[clamp(Math.floor(clamp(lum, 0, 1) * 6 + d * 0.3), 0, 6)]);
    }
  }

  const lidSprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occLid[i]) lidSprite[i] = lidBuf[i];
      else if (occLid[i - 1] || occLid[i + 1] || occLid[i - size] || occLid[i + size]) {
        lidSprite[i] = y > 78 ? outD : outM;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(potSprite);
    const t = frame % 44;
    const heat = pulse(t, 4, 11, 13, 17) + 0.7 * pulse(t, 17, 20, 21, 24);
    const ang = -0.065 * heat;
    const dyOff = -Math.round(heat * 3.0);
    const pivX = 48, pivY = 78;
    const ca = Math.cos(ang), sa = Math.sin(ang);

    // Draw slightly tilted lid
    for (let y = 34; y <= 104; y++) {
      const dy = y - dyOff - pivY;
      const row = y * size;
      for (let x = 24; x <= 140; x++) {
        const dx = x - pivX;
        const sx = Math.round(pivX + dx * ca + dy * sa);
        const sy = Math.round(pivY - dx * sa + dy * ca);
        if (sx >= 24 && sx <= 140 && sy >= 34 && sy <= 104) {
          const c = lidSprite[sy * size + sx];
          if (c) data[row + x] = c;
        }
      }
    }

    // 100% opaque Bayer-dithered curling steam wisps rising clearly from the steam hole (cx+21, 66)!
    for (let s = 0; s < 2; s++) {
      const age = t - s * 10 - 1;
      if (age < 1 || age > 26) continue;
      const startJ = Math.max(0, age - 15);
      const endJ = Math.min(22, age);
      for (let j = startJ; j < endJ; j++) {
        const frac = j / 22;
        const wy = Math.round(62 + dyOff - j * 2.15);
        if (wy < 12) continue;
        const wx = Math.round(cx + 21 + j * 0.55 + Math.sin((j + s * 3) * 0.52) * 5.0);
        const r = Math.round(4.0 + frac * 5.2);
        for (let py = wy - r; py <= wy + r; py++) {
          if (py < 8 || py >= size - 8) continue;
          const row = py * size;
          for (let px = wx - r; px <= wx + r; px++) {
            const dist = Math.hypot(px - wx, py - wy) / r;
            if (dist > 1.0) continue;
            // Dissolve wisps purely using Bayer threshold (ZERO alpha transparency!)
            const density = (1 - dist * 0.72) * (1 - Math.max(0, frac - 0.55) * 1.15);
            const thr = bayer[py & 3][px & 3] / 16;
            if (density > thr * 0.75 + 0.10) {
              data[row + px] = density > 0.62 ? steamRamp[3] : density > 0.36 ? steamRamp[1] : steamRamp[0];
            }
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return earthenpot_hi;
},
function(){
const tableknife_hi = (() => {
  // テーブルナイフ　12fps・38コマ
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

  const steelRamp = [
    hex("#22243b"), hex("#3a4166"), hex("#5e6d94"), hex("#879cc4"),
    hex("#b4c9e6"), hex("#dceaf7"), hex("#f2f8ff"), hex("#ffffff")
  ];
  const outD = hex("#181629"), outM = hex("#3a4263");
  const white = hex("#ffffff"), ice = hex("#e3f2ff");

  // Axis lower-left thick rounded handle butt (28, 134) -> upper-right broad butter blade tip (136, 26)
  const cx0 = 82, cy0 = 80;
  const ux = Math.SQRT1_2, uy = -Math.SQRT1_2; // toward blade tip (+s)
  const vx = Math.SQRT1_2, vy = Math.SQRT1_2;  // perpendicular down-right (+u)

  const occ = new Uint8Array(size * size);
  const baseBuf = new Uint32Array(size * size);
  const bladeMask = new Uint8Array(size * size);

  for (let y = 12; y < size - 12; y++) {
    for (let x = 12; x < size - 12; x++) {
      const rx = x - cx0, ry = y - cy0;
      const s = rx * ux + ry * uy; // -72..+72
      const u = rx * vx + ry * vy;
      const i = y * size + x;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;

      // 1. Thick rounded ergonomic silver handle (s = -72..-6)
      if (s >= -72 && s < -4) {
        const t = (s + 72) / 68;
        // Gently swelling rounded butt handle tapering toward bolster neck
        let w = 12.2 - t * 4.2 + Math.sin(t * Math.PI * 0.85) * 1.6;
        if (s < -62) {
          const bt = (-62 - s) / 10;
          w *= Math.sqrt(Math.max(0.08, 1 - bt * bt));
        }
        if (Math.abs(u) <= w) {
          const un = u / Math.max(1, w);
          const nz = Math.sqrt(Math.max(0.05, 1 - un * un));
          // Glossy rounded cutlery chrome reflection band
          const refl = Math.cos((un + 0.36) * 3.1);
          let lum = 0.24 + Math.max(0, refl) * 0.62 + (un > 0.62 ? 0.16 : 0) + nz * 0.12;
          // Recessed bolster collar ring seam at s = -8..-5
          if (s > -9) lum *= 0.68;
          occ[i] = 1;
          baseBuf[i] = steelRamp[clamp(Math.floor(clamp(lum, 0, 1) * 7 + d * 0.35), 0, 7)];
          continue;
        }
      }

      // 2. Broad classic rounded table knife blade (s = -5..+72)
      if (s >= -5 && s <= 72) {
        const t = (s + 5) / 77;
        // Straight spine on top (-u) curving softly into rounded butter tip; slightly wider belly along cutting edge (+u)
        const topE = s > 56 ? -9.5 + Math.pow((s - 56) / 16, 1.8) * 10.5 : -7.5 - t * 2.0;
        let botE = s > 56 ? 12.5 - Math.pow((s - 56) / 16, 1.8) * 11.5 : 8.5 + Math.sin(t * Math.PI * 0.85) * 4.5;
        if (s > 56) {
          const cap = Math.hypot((s - 56) / 15.5, (u - 1.0) / 11.2);
          if (cap > 1.0) continue;
        }
        if (u >= topE && u <= botE) {
          const un = (u - topE) / Math.max(1, botE - topE);
          // Flat brushed stainless steel upper blade + gleaming beveled lower cutting edge
          let lum = 0.72 - un * 0.34 + Math.sin(s * 0.08) * 0.06;
          if (un < 0.22) lum += 0.22; // crisp sunlit blade spine highlight
          if (un > 0.72) lum = 0.88 - (un - 0.72) * 0.5; // polished sharp edge gleam
          // Bolster drop shadow where blade joins handle
          if (s < 3) lum *= 0.74;
          occ[i] = 1;
          bladeMask[i] = 1;
          baseBuf[i] = steelRamp[clamp(Math.floor(clamp(lum, 0, 1) * 7 + d * 0.34), 0, 7)];
        }
      }
    }
  }

  // Selective colored outline
  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) sprite[i] = baseBuf[i];
      else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 96 ? outD : outM;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 38;
    const draw = Math.round(6.5 * pulse(t, 4, 16, 18, 31));
    const glintS = 8 + (t - 9) * 5.2;

    for (let y = 8; y < size - 8; y++) {
      const sy = y - draw;
      if (sy < 0 || sy >= size) continue;
      const sRow = sy * size, dRow = y * size;
      for (let x = 8; x < size - 8; x++) {
        const sx = x + draw;
        if (sx < 0 || sx >= size) continue;
        const si = sRow + sx;
        let col = sprite[si];
        if (!col) continue;
        if (t > 9 && t < 23 && bladeMask[si]) {
          const sLocal = (sx - cx0) * ux + (sy - cy0) * uy;
          if (Math.abs(sLocal - glintS) < 5.5) {
            col = Math.abs(sLocal - glintS) < 2.6 ? white : ice;
          }
        }
        data[dRow + x] = col;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return tableknife_hi;
},
function(){
const embroideryhoop_hi = (() => {
  // 刺繍枠　12fps・42コマ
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

  const woodRamp = [hex("#4d201a"), hex("#78361c"), hex("#a85924"), hex("#d48132"), hex("#f2ae52"), hex("#ffd480")];
  const clothRamp = [hex("#9e6b46"), hex("#cf9b6b"), hex("#ebcc9c"), hex("#fae8c2"), hex("#fff7e0"), hex("#ffffff")];
  const steelRamp = [hex("#262740"), hex("#4c557a"), hex("#8596bd"), hex("#c7d8f0"), hex("#ffffff")];
  const outD = hex("#26141c"), outM = hex("#593224");

  const cx = 82, cy = 84;

  // 1. Pre-render loose ruffled excess cream linen pleats behind hoop
  const foldOcc = new Uint8Array(size * size);
  const foldBuf = new Uint32Array(size * size);
  for (let y = 26; y <= 146; y++) {
    for (let x = 14; x <= 150; x++) {
      const dx = x - cx, dy = y - cy;
      const rr = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      // Organic wavy pleated excess cloth edge billowing around the circular wooden ring
      const edgeR = 60 + 4.5 * Math.sin(ang * 7 + 0.4) + 3.0 * Math.cos(ang * 11 - 0.8) + (dy > 10 ? 5 : 0);
      if (rr > edgeR || rr < 44) continue;
      // Tuck gap under screw hardware top
      if (y < 33 && Math.abs(dx) < 16) continue;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      const pleat = Math.sin(ang * 14 + rr * 0.14) * 0.18;
      const weave = (((x & 1) ^ (y & 1)) ? 0.03 : -0.02);
      const lum = clamp(0.68 - dy * 0.004 - dx * 0.002 + pleat + weave - (rr < 56 ? 0.16 : 0), 0, 1);
      foldOcc[y * size + x] = 1;
      foldBuf[y * size + x] = clothRamp[clamp(Math.floor(lum * 5 + d * 0.35), 0, 5)];
    }
  }
  const foldOut = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (foldOcc[i]) foldOut[i] = foldBuf[i];
      else if (foldOcc[i - 1] || foldOcc[i + 1] || foldOcc[i - size] || foldOcc[i + size]) {
        foldOut[i] = y > 96 ? outD : outM;
      }
    }
  }

  // 2. Double wooden circular hoop rings + taut center linen canvas + brass top lugs
  const hoopOcc = new Uint8Array(size * size);
  const hoopBuf = new Uint32Array(size * size);
  const clothMask = new Uint8Array(size * size);

  for (let y = 16; y <= 144; y++) {
    for (let x = 22; x <= 142; x++) {
      const dx = x - cx, dy = y - cy;
      const rr = Math.hypot(dx, dy);
      const i = y * size + x;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;

      // Top wooden mounting bracket lugs flanking the tightening screw
      if (y >= 20 && y <= 34 && Math.abs(dx) >= 4 && Math.abs(dx) <= 13) {
        hoopOcc[i] = 1;
        hoopBuf[i] = woodRamp[y < 24 ? 4 : Math.abs(dx) > 10 ? 1 : 3];
        continue;
      }

      if (rr <= 54 && rr >= 42) {
        // Double concentric wooden clamping rings with slight wood grain
        hoopOcc[i] = 1;
        const ang = Math.atan2(dy, dx);
        const grain = Math.sin(ang * 9 + rr * 0.4) * 0.08;
        const ringSeam = Math.abs(rr - 46.5) < 1.0 ? -0.28 : 0;
        const lum = clamp(0.56 - (dx * 0.005 + dy * 0.005) + (rr > 50 ? 0.14 : -0.06) + grain + ringSeam, 0, 1);
        hoopBuf[i] = woodRamp[clamp(Math.floor(lum * 5 + d * 0.35), 0, 5)];
      } else if (rr < 42) {
        // Taut cream linen canvas stretched across inside of hoop!
        hoopOcc[i] = 1;
        clothMask[i] = 1;
        // Distinct woven linen Aida crosshatch texture
        const warp = (x % 4 === 0) ? -0.07 : 0;
        const weft = (y % 4 === 0) ? -0.07 : 0;
        const rimAO = rr > 37 ? -(rr - 37) * 0.04 : 0;
        const lum = clamp(0.86 - (dx * 0.0018 + dy * 0.0018) + warp + weft + rimAO, 0, 1);
        hoopBuf[i] = clothRamp[clamp(Math.floor(lum * 5 + d * 0.25), 0, 5)];
      }
    }
  }

  const hoopOut = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (hoopOcc[i]) hoopOut[i] = hoopBuf[i];
      else if (hoopOcc[i - 1] || hoopOcc[i + 1] || hoopOcc[i - size] || hoopOcc[i + size]) {
        hoopOut[i] = y > 96 ? outD : outM;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 42;
    const tension = pulse(t, 4, 19, 24, 38);

    // 1. Loose outer fabric folds pull slightly taut inward as screw tightens
    const scale = 1 - 0.065 * tension;
    for (let y = 20; y < size - 10; y++) {
      const sy = Math.round(cy + (y - cy) / scale);
      if (sy < 0 || sy >= size) continue;
      const sRow = sy * size, dRow = y * size;
      for (let x = 10; x < size - 10; x++) {
        const sx = Math.round(cx + (x - cx) / scale);
        if (sx < 0 || sx >= size) continue;
        const c = foldOut[sRow + sx];
        if (c) data[dRow + x] = c;
      }
    }

    // 2. Wooden hoop & stretched linen center
    for (let i = 0; i < size * size; i++) {
      if (hoopOut[i]) data[i] = hoopOut[i];
    }

    // Subtle diagonal fabric wrinkle creases fading away as tension rises!
    if (tension < 0.85) {
      const fade = 1 - tension / 0.85;
      for (let y = cy - 36; y <= cy + 36; y++) {
        const row = y * size;
        for (let x = cx - 36; x <= cx + 36; x++) {
          const i = row + x;
          if (!clothMask[i]) continue;
          const dx = x - cx, dy = y - cy;
          const wr = Math.sin((dx * 0.16 + dy * 0.09)) * Math.exp(-(dx * dx + dy * dy) / 700);
          if (wr < -0.35 * (1 - fade * 0.6)) {
            if (((x + y) & 1) === 0 || fade > 0.6) data[i] = clothRamp[2];
          }
        }
      }
    }

    // 3. Top horizontal threaded metal screw bolt & rotating wingnut knob!
    for (let y = 25; y <= 29; y++) {
      for (let x = cx - 18; x <= cx + 18; x++) {
        const thread = ((x & 1) === 0 && Math.abs(x - cx) > 12) ? 1 : 2;
        data[y * size + x] = y === 25 ? steelRamp[4] : y === 29 ? steelRamp[0] : steelRamp[thread];
      }
    }
    const nx = cx + 18 - Math.round(tension * 4);
    const spin = Math.abs(Math.sin(tension * Math.PI * 2));
    const nh = Math.max(4, Math.round(9 - spin * 4));
    for (let y = 27 - nh; y <= 27 + nh; y++) {
      for (let x = nx - 3; x <= nx + 3; x++) {
        const edge = x === nx - 3 || x === nx + 3 || y === 27 - nh || y === 27 + nh;
        data[y * size + x] = edge ? steelRamp[0] : (y < 27 ? steelRamp[4] : steelRamp[2]);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return embroideryhoop_hi;
},
function(){
const threadsnips_hi = (() => {
  // 糸切りばさみ　12fps・42コマ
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

  const ironRamp = [hex("#181629"), hex("#2b2c47"), hex("#474d70"), hex("#7480a6"), hex("#aebcde")];
  const steelRamp = [hex("#262942"), hex("#474f75"), hex("#7585ad"), hex("#abc2e3"), hex("#dceaf7"), hex("#ffffff")];
  const cordRamp = [hex("#590e24"), hex("#96132b"), hex("#cf2237"), hex("#f5474e"), hex("#ff918d")];
  const outD = hex("#181326"), outM = hex("#362b47");

  // 1. Pre-render U-shaped forged black iron spring loop at bottom-left (cx=46, cy=118)
  const spOcc = new Uint8Array(size * size);
  const spBuf = new Uint32Array(size * size);
  for (let y = 84; y <= 148; y++) {
    for (let x = 16; x <= 76; x++) {
      const dx = x - 44, dy = y - 118;
      // Tilted U-loop pointing bottom-left
      const ca = Math.cos(0.785), sa = Math.sin(0.785);
      const lx = dx * ca + dy * sa;
      const ly = -dx * sa + dy * ca;
      // Rounded arch curve opening toward upper-right (+lx)
      const dist = lx < 0 ? Math.hypot(lx / 20, ly / 20) : Math.abs(ly) / 20;
      if (dist >= 0.62 && dist <= 1.0 && lx <= 16) {
        const i = y * size + x;
        const lum = clamp(0.45 - (dist - 0.80) * 1.4 - lx * 0.01 - ly * 0.015, 0.1, 0.9);
        spOcc[i] = 1;
        spBuf[i] = ironRamp[clamp(Math.floor(lum * 4), 0, 4)];
      }
    }
  }
  const spOut = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (spOcc[i]) spOut[i] = spBuf[i];
      else if (spOcc[i - 1] || spOcc[i + 1] || spOcc[i - size] || spOcc[i + size]) spOut[i] = outD;
    }
  }

  // Helper to pre-render one shank (red thread-wrapped grip + pointed silver blade)
  function makeArm(isUpper) {
    const occ = new Uint8Array(size * size);
    const buf = new Uint32Array(size * size);
    // Axis from pivot (isUpper: 36, 108; lower: 52, 124) toward upper-right blade tips!
    const px0 = isUpper ? 36 : 52;
    const py0 = isUpper ? 108 : 124;
    const ang = isUpper ? -0.88 : -0.68; // fanned apart slightly open at rest
    const ux = Math.cos(ang), uy = Math.sin(ang);
    const vx = -uy, vy = ux;

    for (let y = 12; y < size - 14; y++) {
      for (let x = 16; x < size - 12; x++) {
        const rx = x - px0, ry = y - py0;
        const s = rx * ux + ry * uy; // 0..124
        const u = rx * vx + ry * vy;
        if (s < -2 || s > 120) continue;
        const i = y * size + x;
        const d = bayer[y & 3][x & 3] / 16 - 0.5;

        if (s < 58) {
          // Red thread-wrapped shank grip (ribbed horizontal cord coils!)
          if (Math.abs(u) <= 7.2) {
            const un = u / 7.2;
            const z = Math.sqrt(Math.max(0.05, 1 - un * un));
            const coil = Math.sin(s * 1.45) * 0.14;
            const v = clamp(0.24 + (-un * 0.36 + z * 0.44) + coil, 0, 1);
            occ[i] = 1;
            buf[i] = cordRamp[clamp(Math.floor(v * 4 + d * 0.32), 0, 4)];
          }
        } else {
          // Short sharp pointed silver scissor blade (s = 58..120)
          const p = (s - 58) / 62;
          // Straight inner cutting edge facing opposite blade, curving outer spine!
          const innerEdge = isUpper ? 1.5 : -1.5;
          const outerEdge = isUpper ? -(12.5 * (1 - Math.pow(p, 1.35)) - 0.5) : (12.5 * (1 - Math.pow(p, 1.35)) - 0.5);
          const lo = Math.min(innerEdge, outerEdge);
          const hi = Math.max(innerEdge, outerEdge);
          if (u >= lo && u <= hi) {
            const span = Math.max(1, hi - lo);
            const frac = isUpper ? (u - lo) / span : (hi - u) / span; // 0=spine, 1=cutting edge
            let lum = isUpper ? (0.48 + frac * 0.48) : (0.34 + frac * 0.42);
            if (p < 0.08) lum *= 0.65;
            if (frac > 0.80) lum = isUpper ? 0.98 : 0.84; // gleaming sharpened bevel
            occ[i] = 1;
            buf[i] = steelRamp[clamp(Math.floor(clamp(lum, 0, 1) * 5 + d * 0.3), 0, 5)];
          }
        }
      }
    }
    const out = new Uint32Array(size * size);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (occ[i]) out[i] = buf[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          out[i] = y < 65 ? outM : outD;
        }
      }
    }
    return { out, px0, py0 };
  }

  const upper = makeArm(true);
  const lower = makeArm(false);

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function blitRot(arm, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const { out, px0, py0 } = arm;
    for (let y = 10; y < size - 10; y++) {
      const dy = y - py0;
      const row = y * size;
      for (let x = 10; x < size - 10; x++) {
        const dx = x - px0;
        const sx = Math.round(px0 + dx * ca + dy * sa);
        const sy = Math.round(py0 - dx * sa + dy * ca);
        if (sx >= 10 && sx < size - 10 && sy >= 10 && sy < size - 10) {
          const c = out[sy * size + sx];
          if (c) data[row + x] = c;
        }
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(spOut);
    const t = frame % 42;
    const close = pulse(t, 6, 11, 12, 16) + pulse(t, 17, 21, 22, 28);
    // Lower then upper blades scissor crisply shut twice!
    blitRot(lower, -0.135 * close);
    blitRot(upper, 0.135 * close);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return threadsnips_hi;
},
function(){
const gluegun_hi = (() => {
  // グルーガン　12fps・42コマ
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

  const tealRamp = [hex("#0c2e40"), hex("#0d5c6b"), hex("#129699"), hex("#26ccc0"), hex("#75eddc"), hex("#ccfcef")];
  const orangeRamp = [hex("#662614"), hex("#a84316"), hex("#e66e1c"), hex("#ffa62b"), hex("#ffe17d")];
  const brassRamp = [hex("#592f10"), hex("#a86518"), hex("#ebb024"), hex("#fff09c")];
  const stickRamp = [hex("#7896bf"), hex("#abc8e8"), hex("#d8eeff"), hex("#f2fbff"), hex("#ffffff")];
  const outD = hex("#131a2b"), outM = hex("#1f4552");

  const occ = new Uint8Array(size * size);
  const baseBuf = new Uint32Array(size * size);

  function setPx(x, y, col) {
    if (x < 6 || x >= size - 6 || y < 6 || y >= size - 6) return;
    const i = y * size + x;
    occ[i] = 1;
    baseBuf[i] = col;
  }

  // 1. Opaque translucent-look glue stick feeding into rear left barrel (x=18..48, y=49..62)
  for (let y = 49; y <= 62; y++) {
    for (let x = 18; x <= 48; x++) {
      const un = (y - 55.5) / 6.5;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      let lum = clamp(0.68 - un * 0.34, 0, 1);
      if (un > -0.6 && un < -0.25) lum = 0.98;
      if (x < 21) lum -= 0.14;
      setPx(x, y, stickRamp[clamp(Math.floor(lum * 4 + d * 0.32), 0, 4)]);
    }
  }

  // 2. Short tapered brass nozzle cone on right tip (x=118..141, y=49..65)
  for (let y = 48; y <= 66; y++) {
    for (let x = 118; x <= 141; x++) {
      const t = (x - 118) / 23;
      const hw = 9.0 - t * 6.0;
      if (Math.abs(y - 57) > hw) continue;
      const un = (y - 57) / hw;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      let lum = clamp(0.56 - un * 0.42 + (t < 0.25 ? -0.14 : 0), 0, 1);
      if (un > -0.6 && un < -0.3) lum = 0.98;
      setPx(x, y, brassRamp[clamp(Math.floor(lum * 3 + d * 0.3), 0, 3)]);
    }
  }

  // 3. Teal molded ergonomic pistol body & angled grip handle
  for (let y = 32; y <= 140; y++) {
    for (let x = 36; x <= 122; x++) {
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      // Upper barrel shell (x=38..120, y=35..73)
      let hit = false;
      let lum = 0.56;
      if (x >= 38 && x <= 120 && y >= 35 && y <= 73) {
        const dxC = x < 46 ? 46 - x : x > 113 ? x - 113 : 0;
        const dyC = y < 43 ? 43 - y : y > 65 ? y - 65 : 0;
        if (!(dxC && dyC && Math.hypot(dxC, dyC) > 8.2)) {
          hit = true;
          const yn = (y - 54) / 19;
          lum = 0.58 - yn * 0.34 - Math.max(0, x - 95) * 0.008;
          if (yn < -0.45 && x > 48 && x < 104) lum += 0.22; // sleek glossy plastic shoulder highlight
          // Molded dark side cooling vents near rear barrel (x=54..72)
          if (x >= 54 && x <= 74 && y >= 47 && y <= 61 && ((y - 47) % 5 < 2)) {
            lum = 0.14;
          }
          // Subtle molded screw boss near x=88, y=54
          if (Math.hypot(x - 92, y - 54) < 3.4) lum = 0.18;
        }
      }
      // Angled ergonomic handle grip descending to bottom-left (y=68..134)
      if (!hit && y >= 68 && y <= 134) {
        const ht = (y - 68) / 66;
        const cxGrip = 66 - ht * 16;
        const halfW = 14.5 + (ht > 0.85 ? 2 : 0);
        if (Math.abs(x - cxGrip) <= halfW) {
          hit = true;
          const un = (x - cxGrip) / halfW;
          lum = 0.46 - un * 0.30 - ht * 0.12;
          // Recessed dark grip finger notches along right edge
          if (un > 0.65 && ((y - 76) % 10 < 4) && ht > 0.2 && ht < 0.8) lum -= 0.18;
        }
      }
      // Bottom cord boot base cap
      if (!hit && y > 134 && y <= 140 && x >= 38 && x <= 62) {
        hit = true;
        lum = 0.20;
      }
      if (hit) setPx(x, y, tealRamp[clamp(Math.floor(clamp(lum, 0, 1) * 5 + d * 0.34), 0, 5)]);
    }
  }

  // Selective colored outline
  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) sprite[i] = baseBuf[i];
      else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 96 || x > 118 ? outD : outM;
      }
    }
  }

  // Precompute orange trigger blade
  const trW = 24, trH = 30;
  const trBuf = new Uint32Array(trW * trH);
  for (let j = 0; j < trH; j++) {
    const t = j / trH;
    const xCtr = 10 + t * 5 - Math.sin(t * Math.PI) * 5;
    for (let i = 0; i < trW; i++) {
      if (Math.abs(i - xCtr) <= 5.5) {
        const edge = Math.abs(i - xCtr) > 4.2 || j === 0 || j === trH - 1;
        trBuf[j * trW + i] = edge ? outD : orangeRamp[i < xCtr ? 3 : 1];
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 42;
    const pull = pulse(t, 2, 10, 18, 26);

    // 1. Orange trigger drawn behind teal casing seam, pivoting back on squeeze
    const pivX = 78, pivY = 72;
    const ang = 0.34 * pull;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let j = 0; j < trH + 4; j++) {
      for (let i = -8; i < trW + 4; i++) {
        const tx = pivX + i, ty = pivY + j;
        const sx = Math.round(i * ca + j * sa);
        const sy = Math.round(-i * sa + j * ca);
        if (sx >= 0 && sx < trW && sy >= 0 && sy < trH) {
          const c = trBuf[sy * trW + sx];
          if (c) data[ty * size + tx] = c;
        }
      }
    }

    // 2. Main teal housing & brass nozzle
    for (let i = 0; i < size * size; i++) {
      if (sprite[i]) data[i] = sprite[i];
    }

    // 3. Glossy opaque pale glue droplet swelling cleanly at brass nozzle tip!
    const sz = pulse(t, 8, 21, 23, 35);
    if (sz > 0.08) {
      const r = Math.max(2, Math.round(sz * 6.5));
      const dxC = 143, dyC = 57 + Math.round(sz * 4.5);
      for (let j = -r - 2; j <= r + 1; j++) {
        const py = dyC + j;
        const p = (j + r) / (2 * r + 1);
        const w = Math.round(r * Math.sqrt(Math.max(0, Math.sin(clamp(p, 0, 1) * Math.PI))) * (0.65 + 0.35 * p));
        for (let i = -w; i <= w; i++) {
          const px = dxC + i;
          const edge = Math.abs(i) === w || j === -r - 2 || j === r + 1;
          data[py * size + px] = edge ? outM : (i < 0 && j < 0 ? stickRamp[4] : stickRamp[2]);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return gluegun_hi;
},
function(){
const weldingmask_hi = (() => {
  // 溶接面　12fps・48コマ
  const size = 160;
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

  const shellRamp = [hex("#141326"), hex("#242442"), hex("#3a3d63"), hex("#58618c"), hex("#8291ba"), hex("#b8c8e3")];
  const clearLens = [hex("#0e385c"), hex("#146eb8"), hex("#3aa9f7"), hex("#9ce4ff"), hex("#ebfbff")];
  const greenLens = [hex("#0e2e26"), hex("#125937"), hex("#1a964e"), hex("#52d668"), hex("#c2ff9c")];
  const outD = hex("#121021"), outM = hex("#2e304f");

  const occ = new Uint8Array(size * size);
  const baseBuf = new Uint32Array(size * size);

  // Curved dark-navy welding helmet shell slightly angled right (x=28..130, y=18..142)
  for (let y = 18; y <= 142; y++) {
    for (let x = 28; x <= 132; x++) {
      const dx = x - 78, dy = y - 78;
      // Domed crown top tapering into sloped protective chin shield bottom
      const rx = y < 86 ? 50 : 50 - Math.pow((y - 86) / 56, 1.3) * 26;
      const topCut = y < 78 ? Math.hypot(dx / 50, (y - 76) / 58) : 0;
      if (topCut > 1.0) continue;
      if (Math.abs(dx) > rx) continue;
      // Taper bottom right chin curve asymmetrically slightly rightward
      if (y > 128 && Math.hypot((dx - 4) / 26, (y - 118) / 24) > 1.0) continue;

      const i = y * size + x;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      const un = dx / rx;
      const nz = Math.sqrt(Math.max(0.05, 1 - un * un));
      let lum = 0.22 + (-un * 0.36 + nz * 0.42);
      // Crown ridge specular sheen
      if (y < 52 && un < 0.15) lum += 0.18;
      // Sloped chin bevel crease
      if (y > 92 && y < 104) lum -= 0.12;
      else if (y >= 104 && un < 0.3) lum += 0.08;
      // Side round knurled headgear pivot knob (left side x=42, y=72)
      const kd = Math.hypot(x - 42, y - 72);
      if (kd <= 10.5) {
        if (kd > 8.6) lum = 0.08;
        else lum = clamp(0.56 - (x - 42) * 0.04 - (y - 72) * 0.04, 0.18, 0.92);
        occ[i] = 1;
        baseBuf[i] = shellRamp[clamp(Math.floor(lum * 5 + d * 0.3), 0, 5)];
        continue;
      }
      // Subtle molded brow ridge above visor frame
      if (y >= 46 && y <= 50 && dx > -24 && dx < 46) lum += 0.16;

      occ[i] = 1;
      baseBuf[i] = shellRamp[clamp(Math.floor(clamp(lum, 0, 1) * 5 + d * 0.34), 0, 5)];
    }
  }

  // Inner clear sky-blue protective lens bezel (x=54..122, y=52..88)
  for (let y = 52; y <= 88; y++) {
    for (let x = 54; x <= 122; x++) {
      const i = y * size + x;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      if (x <= 57 || x >= 119 || y <= 55 || y >= 85) {
        baseBuf[i] = shellRamp[y <= 55 ? 4 : 0];
      } else {
        const streak = Math.sin(((x - 58) + (y - 56) * 0.9) * 0.18);
        const v = clamp(0.45 + (streak > 0.25 ? 0.42 : 0.08) + (85 - y) * 0.012, 0, 1);
        baseBuf[i] = clearLens[clamp(Math.floor(v * 4 + d * 0.3), 0, 4)];
      }
    }
  }

  // Selective colored outline
  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) sprite[i] = baseBuf[i];
      else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 96 || x > 116 ? outD : outM;
      }
    }
  }

  // Pre-render flip-up dark green shaded welding visor frame (w=72, h=40)
  const vW = 72, vH = 40;
  const vBuf = new Uint32Array(vW * vH);
  for (let j = 0; j < vH; j++) {
    for (let i = 0; i < vW; i++) {
      const border = i < 4 || i >= vW - 4 || j < 4 || j >= vH - 4;
      if (i === 0 || i === vW - 1 || j === 0 || j === vH - 1) {
        vBuf[j * vW + i] = outD;
      } else if (border) {
        vBuf[j * vW + i] = shellRamp[j < 5 ? 5 : j > vH - 5 ? 1 : 2];
      } else if (i === 5 || i === vW - 6 || j === 5 || j === vH - 6) {
        vBuf[j * vW + i] = greenLens[0];
      } else {
        const d = bayer[j & 3][i & 3] / 16 - 0.5;
        const streak = ((i + j * 1.1) > 18 && (i + j * 1.1) < 38) ? 0.34 : 0;
        const v = clamp(0.32 + streak + (vH - j) * 0.01, 0, 1);
        vBuf[j * vW + i] = greenLens[clamp(Math.floor(v * 4 + d * 0.32), 0, 4)];
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = frame % 48;
    const open = pulse(t, 5, 18, 26, 40);
    const ang = Math.PI * 0.62 * open;
    const cosA = Math.cos(ang);
    const sy = Math.max(0.18, Math.abs(cosA));
    const curH = Math.round(vH * sy);
    const yHinge = 51;
    const x0 = 52;

    const tyStart = cosA >= 0 ? yHinge : yHinge - curH + 4;
    for (let j = 0; j < curH; j++) {
      const sj = Math.min(vH - 1, Math.round(j * (vH - 1) / Math.max(1, curH - 1)));
      const ty = tyStart + j;
      if (ty < 6 || ty >= size - 6) continue;
      const row = ty * size, sRow = sj * vW;
      for (let i = 0; i < vW; i++) {
        // Slight outward perspective flip width when swinging up
        const tx = x0 + i + (cosA < 0 ? Math.round((i - vW / 2) * 0.06) : 0);
        if (tx >= 6 && tx < size - 6) {
          // If upside down, render dark metallic back face of flip visor!
          if (cosA < 0 && i > 2 && i < vW - 3 && j > 2 && j < curH - 3) {
            data[row + tx] = shellRamp[j < curH / 2 ? 3 : 1];
          } else {
            data[row + tx] = vBuf[sRow + i];
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return weldingmask_hi;
}
]);
