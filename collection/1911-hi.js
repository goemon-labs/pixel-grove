window.pixelBatch("1911-hi",[
function(){
const gasbottle_hi = (() => {
  // ガスボンベ　12fps・42コマ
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

  const outD = hex("#181426"), outM = hex("#2e2945");
  const steelR = [hex("#232238"), hex("#383959"), hex("#525c82"), hex("#7688b0"), hex("#a2b8dc"), hex("#d0e4fa"), hex("#f2f8ff"), hex("#fffefa")];
  const brassR = [hex("#5c2814"), hex("#8c4218"), hex("#bf6818"), hex("#eb9924"), hex("#ffca48"), hex("#fff09c")];
  const redR = [hex("#5e112b"), hex("#961836"), hex("#d4243d"), hex("#f7434b"), hex("#ff8880")];

  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);
  const cx = 82;

  // 1. Flared circular steel foot ring
  for (let y = 122; y <= 146; y++) {
    for (let x = 44; x <= 120; x++) {
      const dx = (x - cx) / 34;
      const botY = 136 + Math.sqrt(Math.max(0, 1 - dx * dx)) * 9;
      if (Math.abs(dx) <= 1.0 && y <= botY) {
        const idx = y * size + x;
        occ[idx] = 1;
        const cyl = Math.sqrt(Math.max(0, 1 - dx * dx));
        let v = 0.22 + 0.38 * cyl - dx * 0.16;
        if (y < 128) v -= 0.14;
        if (y > botY - 3) v -= 0.14;
        baseBuf[idx] = pick(steelR, clamp(v, 0, 1), bayer[y & 3][x & 3] / 16);
      }
    }
  }

  // 2. Squat brushed-steel propane tank body with welded mid seam
  for (let y = 44; y <= 130; y++) {
    for (let x = 32; x <= 132; x++) {
      const dx = x - cx;
      let halfW = 0;
      let ny = 0;
      if (y < 68) {
        // Rounded upper dome shoulder
        const t = (68 - y) / 24;
        if (t > 1) continue;
        halfW = 46 * Math.sqrt(Math.max(0, 1 - t * t * 0.90));
        ny = -t * 0.72;
      } else if (y <= 106) {
        halfW = 46;
        ny = 0;
      } else {
        const t = (y - 106) / 24;
        if (t > 1) continue;
        halfW = 46 * Math.sqrt(Math.max(0, 1 - t * t * 0.94));
        ny = t * 0.78;
      }
      if (Math.abs(dx) > halfW) continue;
      const idx = y * size + x;
      occ[idx] = 1;
      const nx = dx / Math.max(1, halfW);
      const cyl = Math.sqrt(Math.max(0, 1 - nx * nx));
      const spec = Math.exp(-Math.pow(nx + 0.38, 2) * 10);
      let v = 0.18 + 0.44 * cyl + 0.38 * spec - ny * 0.24;
      // Right ambient bounce rim
      if (nx > 0.68) v += (nx - 0.68) * 0.55;
      // Horizontal welded steel mid-seam band
      if (Math.abs(y - 88) <= 2) {
        v = y === 88 ? 0.22 : y === 87 ? 0.78 : 0.40;
      }
      // Subtle vertical brushed sheen
      v += (hash2(x, y >> 2) - 0.5) * 0.03;
      baseBuf[idx] = pick(steelR, clamp(v, 0, 1), bayer[y & 3][x & 3] / 16);
    }
  }

  // 3. Protective vented top steel collar shroud (open window in front showing valve!)
  for (let y = 18; y <= 50; y++) {
    for (let x = 52; x <= 112; x++) {
      const dx = x - cx;
      if (Math.abs(dx) > 27) continue;
      const dTop = Math.hypot(dx / 27, (y - 23) / 7);
      const inWindow = y >= 27 && y <= 44 && Math.abs(dx) <= 18;
      const idx = y * size + x;
      if (inWindow) {
        // Dark inside collar cavity background
        occ[idx] = 1;
        baseBuf[idx] = steelR[0];
        continue;
      }
      if (y < 23 && dTop > 1.0) continue;
      if (y > 46 && Math.hypot(dx / 27, (y - 45) / 6) > 1.0) continue;
      occ[idx] = 1;
      const nx = dx / 27;
      const cyl = Math.sqrt(Math.max(0, 1 - nx * nx));
      let v = 0.28 + 0.46 * cyl - nx * 0.20;
      if (y <= 22) v += 0.18;
      if (Math.abs(dx) === 19 && y >= 27 && y <= 44) v = 0.10;
      baseBuf[idx] = pick(steelR, clamp(v, 0, 1), bayer[y & 3][x & 3] / 16);
    }
  }
  // Cut away upper inner oval hole in protective guard collar to show brass valve & knob clearly
  for (let y = 26; y <= 45; y++) {
    for (let x = cx - 19; x <= cx + 19; x++) {
      if (y === 26 || y === 45 || Math.abs(x - cx) === 19) baseBuf[y * size + x] = outD;
    }
  }

  // Brass gas valve stem & right outlet nozzle inside window
  for (let y = 34; y <= 45; y++) {
    for (let x = cx - 6; x <= cx + 14; x++) {
      const inStem = Math.abs(x - cx) <= 5;
      const inOut = y >= 37 && y <= 43 && x >= cx && x <= cx + 13;
      if (!inStem && !inOut) continue;
      const v = 0.72 - ((y - 34) / 11) * 0.34 - ((x - cx) * 0.03);
      baseBuf[y * size + x] = (inOut && x === cx + 13) ? outD : pick(brassR, clamp(v, 0, 1), bayer[y & 3][x & 3] / 16);
    }
  }

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 124 ? outD : outM;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.set(sprite);
    const t = frame % 42;
    const turn = pulse(t, 3, 18, 21, 36);

    // Animated turning red star handwheel knob inside the protective collar
    const kw = Math.max(6, Math.round(15 * (1 - 0.50 * turn)));
    for (let y = 28; y <= 36; y++) {
      for (let x = cx - kw; x <= cx + kw; x++) {
        const edge = Math.abs(x - cx) === kw || y === 28 || y === 36;
        if (edge) { data[y * size + x] = outD; continue; }
        const u = (x - cx) / kw;
        const v = (y - 28) / 8;
        const grip = Math.abs(Math.sin((u + turn * 2.0) * 3.8)) > 0.72 ? -0.18 : 0;
        const l = 0.76 - v * 0.42 - u * 0.16 + grip;
        data[y * size + x] = pick(redR, clamp(l, 0, 1), bayer[y & 3][x & 3] / 16);
      }
    }

    // Gliding curved specular highlight across upper steel dome shoulder
    const gx = Math.round(58 + turn * 18);
    const gy = Math.round(62 + Math.sin(turn * Math.PI) * 3);
    for (let dy = -6; dy <= 10; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        if (Math.hypot(dx / 4.8, dy / 9.2) <= 1.0) {
          const tx = gx + dx, ty = gy + dy;
          if (occ[ty * size + tx]) {
            data[ty * size + tx] = Math.hypot(dx, dy * 0.6) < 2.8 ? steelR[7] : steelR[6];
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return gasbottle_hi;
},
function(){
const gatevalve_hi = (() => {
  // 仕切り弁　12fps・46コマ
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

  const outD = hex("#141328"), outM = hex("#212245");
  const blueR = [hex("#101e4a"), hex("#15357d"), hex("#1856b8"), hex("#177ee6"), hex("#32aefa"), hex("#74d9ff"), hex("#c7f6ff")];
  const steelR = [hex("#24223a"), hex("#3b3e5e"), hex("#5d6a91"), hex("#8aa0c8"), hex("#bed3ed"), hex("#edf6ff"), hex("#fffefa")];
  const redR = [hex("#4d0d24"), hex("#7a1535"), hex("#b51b35"), hex("#ec3241"), hex("#ff706e"), hex("#ffc2b8")];
  const brassR = [hex("#6b2f16"), hex("#a4511a"), hex("#e08b1f"), hex("#ffca40"), hex("#fff299")];

  const cx = 82, pipeCy = 98;
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  // 1. Horizontal blue industrial pipe + spherical center valve chamber
  for (let y = 58; y <= 142; y++) {
    for (let x = 16; x <= 148; x++) {
      const dx = x - cx, dy = y - pipeCy;
      const inPipe = Math.abs(dx) <= 60 && Math.abs(dy) <= 19;
      const inBody = Math.hypot(dx / 30, dy / 34) <= 1.0;
      const inBonnet = Math.abs(dx) <= 21 && y >= 62 && y <= 84;
      if (!inPipe && !inBody && !inBonnet) continue;
      const idx = y * size + x;
      occ[idx] = 1;
      const dither = bayer[y & 3][x & 3] / 16;
      if (inBody) {
        const nx = dx / 30, ny = dy / 34;
        const z = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const spec = Math.exp(-((nx + 0.34) ** 2 + (ny + 0.34) ** 2) * 8);
        baseBuf[idx] = pick(blueR, clamp(0.16 + 0.56 * z + 0.34 * spec, 0, 1), dither);
      } else if (inBonnet) {
        const nx = dx / 21;
        const cyl = Math.sqrt(Math.max(0, 1 - nx * nx));
        baseBuf[idx] = pick(blueR, clamp(0.18 + 0.58 * cyl - nx * 0.16, 0, 1), dither);
      } else {
        const ny = dy / 19;
        const cyl = Math.sqrt(Math.max(0, 1 - ny * ny));
        baseBuf[idx] = pick(blueR, clamp(0.18 + 0.56 * cyl - ny * 0.22 + (ny < -0.5 ? 0.18 : 0), 0, 1), dither);
      }
    }
  }

  // 2. Thick bolted flanges at left and right ends + silver top bonnet flange collar
  function drawFlange(fx, w, hHalf) {
    for (let y = pipeCy - hHalf; y <= pipeCy + hHalf; y++) {
      for (let x = fx - w; x <= fx + w; x++) {
        const idx = y * size + x;
        occ[idx] = 1;
        const ny = (y - pipeCy) / hHalf;
        const cyl = Math.sqrt(Math.max(0, 1 - ny * ny));
        let v = 0.20 + 0.52 * cyl - ny * 0.24;
        if (Math.abs(x - fx) >= w - 1) v -= 0.18;
        baseBuf[idx] = pick(blueR, clamp(v, 0, 1), bayer[y & 3][x & 3] / 16);
      }
    }
    for (const by of [pipeCy - hHalf + 6, pipeCy + hHalf - 6]) {
      for (let j = -3; j <= 3; j++) {
        for (let i = -3; i <= 3; i++) {
          if (Math.hypot(i, j) <= 2.8) baseBuf[(by + j) * size + fx + i] = steelR[j < 0 ? 5 : 2];
        }
      }
    }
  }
  drawFlange(28, 7, 29);
  drawFlange(136, 7, 29);

  // Dark inner bore openings on left/right faces
  for (let y = pipeCy - 17; y <= pipeCy + 17; y++) {
    for (const ex of [20, 144]) {
      const ny = (y - pipeCy) / 17;
      for (let i = -3; i <= 3; i++) {
        const x = ex + i;
        if (Math.hypot(i / 3.6, ny) <= 1.0) baseBuf[y * size + x] = blueR[0];
      }
    }
  }

  // Bonnet steel bolted collar + brass packing gland nut
  for (let y = 59; y <= 67; y++) {
    for (let x = cx - 24; x <= cx + 24; x++) {
      occ[y * size + x] = 1;
      const nx = (x - cx) / 24;
      const cyl = Math.sqrt(Math.max(0, 1 - nx * nx));
      baseBuf[y * size + x] = pick(steelR, clamp(0.26 + 0.56 * cyl - nx * 0.16 - (y > 64 ? 0.18 : 0), 0, 1), bayer[y & 3][x & 3] / 16);
    }
  }
  for (let y = 51; y <= 59; y++) {
    for (let x = cx - 10; x <= cx + 10; x++) {
      occ[y * size + x] = 1;
      const nx = (x - cx) / 10;
      baseBuf[y * size + x] = pick(brassR, clamp(0.32 + 0.54 * (1 - Math.abs(nx)) - nx * 0.18, 0, 1), bayer[y & 3][x & 3] / 16);
    }
  }

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 116 ? outD : outM;
      }
    }
  }

  function disk(cx0, cy0, r, col) {
    const ri = Math.ceil(r);
    for (let j = -ri; j <= ri; j++) {
      for (let i = -ri; i <= ri; i++) {
        if (i * i + j * j <= r * r) {
          const x = cx0 + i, y = cy0 + j;
          if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = col;
        }
      }
    }
  }

  function drawLine(x0, y0, x1, y1, r, col) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    for (let k = 0; k <= steps; k++) {
      disk(Math.round(x0 + (x1 - x0) * k / steps), Math.round(y0 + (y1 - y0) * k / steps), r, col);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.set(sprite);
    const t = frame % 46;
    const lift = pulse(t, 3, 18, 26, 43);
    const wy = 40 - Math.round(lift * 12);

    // Rising threaded silver valve stem
    for (let y = wy; y <= 51; y++) {
      const thread = ((y + Math.round(lift * 14)) % 4) < 2;
      for (let x = cx - 6; x <= cx + 6; x++) {
        const edge = Math.abs(x - cx) === 6;
        if (edge) { data[y * size + x] = outD; continue; }
        const nx = (x - cx) / 5.5;
        const v = (thread ? 0.72 : 0.34) - Math.abs(nx) * 0.25 - nx * 0.14;
        data[y * size + x] = pick(steelR, clamp(v, 0, 1), bayer[y & 3][x & 3] / 16);
      }
    }

    // Spoked red elliptical handwheel (depth-sorted: back rim, spokes, front rim, center brass nut)
    const rxW = 38, ryW = 14;
    const spokeAng = lift * Math.PI * 2.2;
    // Back half of outer wheel ring
    for (let dy = -ryW - 5; dy <= 0; dy++) {
      for (let dx = -rxW - 5; dx <= rxW + 5; dx++) {
        const d = Math.hypot(dx / rxW, dy / ryW);
        if (d >= 0.74 && d <= 1.15) {
          const x = cx + dx, y = wy + dy;
          if (d < 0.79 || d > 1.10) data[y * size + x] = outD;
          else {
            const tube = Math.sin(((d - 0.79) / 0.31) * Math.PI);
            data[y * size + x] = pick(redR, clamp(0.28 + 0.56 * tube - (dx / rxW) * 0.20, 0, 1), bayer[y & 3][x & 3] / 16);
          }
        }
      }
    }
    // 4 rotating spokes
    for (let k = 0; k < 4; k++) {
      const a = spokeAng + k * Math.PI * 0.5;
      const sx = cx + Math.cos(a) * (rxW - 2);
      const sy = wy + Math.sin(a) * (ryW - 1);
      drawLine(cx, wy, sx, sy, 4.2, outD);
      drawLine(cx, wy, sx, sy, 2.7, redR[3]);
      drawLine(cx, wy - 1, sx, sy - 1, 1.0, redR[4]);
    }
    // Front half of outer wheel ring
    for (let dy = 0; dy <= ryW + 5; dy++) {
      for (let dx = -rxW - 5; dx <= rxW + 5; dx++) {
        const d = Math.hypot(dx / rxW, dy / ryW);
        if (d >= 0.74 && d <= 1.15) {
          const x = cx + dx, y = wy + dy;
          if (d < 0.79 || d > 1.10) data[y * size + x] = outD;
          else {
            const tube = Math.sin(((d - 0.79) / 0.31) * Math.PI);
            data[y * size + x] = pick(redR, clamp(0.32 + 0.58 * tube - (dx / rxW) * 0.22, 0, 1), bayer[y & 3][x & 3] / 16);
          }
        }
      }
    }
    // Center brass lock nut
    for (let dy = -6; dy <= 5; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const d = Math.hypot(dx / 7, dy / 5.5);
        if (d <= 1.0) {
          const x = cx + dx, y = wy + dy;
          data[y * size + x] = d > 0.80 ? outD : pick(brassR, clamp(0.78 - dx * 0.05 - dy * 0.08, 0, 1), bayer[y & 3][x & 3] / 16);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return gatevalve_hi;
},
function(){
const piston_hi = (() => {
  // エンジンピストン　12fps・24コマ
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

  const outD = hex("#181324"), outM = hex("#2f2a46");
  const alumR = [hex("#232136"), hex("#383a59"), hex("#545f85"), hex("#7a8eb8"), hex("#a8c0e4"), hex("#d5e8fc"), hex("#f3f9ff"), hex("#fffefa")];
  const grooveR = [hex("#181426"), hex("#262238"), hex("#3b3854")];

  // Pre-render forged I-beam connecting rod with circular big-end crank journal (60x92)
  const rw = 60, rh = 92;
  const rBuf = new Uint32Array(rw * rh);
  const rOcc = new Uint8Array(rw * rh);
  const rcx = 30;
  for (let j = 2; j < rh - 2; j++) {
    for (let i = 2; i < rw - 2; i++) {
      const dx = i - rcx;
      const idx = j * rw + i;
      const dither = bayer[j & 3][i & 3] / 16;
      // Top small-end boss around wrist pin (rcx, 12)
      const dTop = Math.hypot(dx, j - 12);
      // Tapered I-beam shank
      const shankHalf = 8 + ((j - 18) / 42) * 3.5;
      const inShank = j >= 14 && j <= 62 && Math.abs(dx) <= shankHalf;
      // Bottom big-end bearing ring (rcx, 68)
      const dBot = Math.hypot(dx, j - 68);
      if (dBot <= 22 && dBot >= 10.5) {
        rOcc[idx] = 1;
        const ringT = (dBot - 10.5) / 11.5;
        let v = 0.24 + 0.50 * Math.sin(ringT * Math.PI) - (dx / 22) * 0.24 - ((j - 68) / 22) * 0.20;
        // Side crank cap bolt lugs
        if (dBot > 18 && Math.abs(j - 68) < 6) v += 0.14;
        rBuf[idx] = pick(alumR, clamp(v, 0, 1), dither);
      } else if (dBot < 10.5) {
        // Transparent center crank hole!
      } else if (inShank) {
        rOcc[idx] = 1;
        const u = Math.abs(dx) / shankHalf;
        // Recessed I-beam center flute
        let v = u < 0.50 ? 0.30 - (dx / shankHalf) * 0.12 : 0.72 - (dx / shankHalf) * 0.26;
        if (u > 0.45 && u < 0.55) v -= 0.18;
        rBuf[idx] = pick(alumR, clamp(v, 0, 1), dither);
      } else if (dTop <= 11) {
        rOcc[idx] = 1;
        rBuf[idx] = pick(alumR, clamp(0.62 - dx * 0.04 - (j - 12) * 0.03, 0, 1), dither);
      }
    }
  }
  const rodSprite = new Uint32Array(rw * rh);
  for (let j = 1; j < rh - 1; j++) {
    for (let i = 1; i < rw - 1; i++) {
      const idx = j * rw + i;
      if (rOcc[idx]) { rodSprite[idx] = rBuf[idx]; continue; }
      if (rOcc[idx - 1] || rOcc[idx + 1] || rOcc[idx - rw] || rOcc[idx + rw]) rodSprite[idx] = outD;
    }
  }

  // Pre-render machined cylindrical aluminum piston head (84x80)
  const pw = 84, ph = 80;
  const pBuf = new Uint32Array(pw * ph);
  const pOcc = new Uint8Array(pw * ph);
  const pcx = 42, topY = 18, botY = 66;
  const prx = 34, pry = 12;

  for (let j = 2; j < ph - 2; j++) {
    for (let i = 2; i < pw - 2; i++) {
      const dx = i - pcx;
      const nx = dx / prx;
      const dTop = Math.hypot(nx, (j - topY) / pry);
      const dBot = Math.hypot(nx, (j - botY) / (pry * 0.92));
      const idx = j * pw + i;
      const dither = bayer[j & 3][i & 3] / 16;

      if (dTop <= 1.0) {
        pOcc[idx] = 1;
        // Flat machined crown with subtle recessed dish bowl
        const ny = (j - topY) / pry;
        let v = 0.62 - nx * 0.14 - ny * 0.22 + (hash2(i, j) - 0.5) * 0.04;
        if (dTop > 0.80) v += ny < 0 ? 0.22 : -0.14;
        else if (dTop < 0.58) v = 0.44 + nx * 0.08 + ny * 0.14;
        pBuf[idx] = pick(alumR, clamp(v, 0, 1), dither);
      } else if ((j >= topY && j <= botY && Math.abs(nx) <= 1.0) || (j > botY && dBot <= 1.0)) {
        pOcc[idx] = 1;
        const cyl = Math.sqrt(Math.max(0, 1 - nx * nx));
        const spec = Math.exp(-Math.pow(nx + 0.36, 2) * 12);
        const rimRight = nx > 0.68 ? (nx - 0.68) * 0.52 : 0;
        let v = 0.18 + 0.44 * cyl + 0.38 * spec + rimRight;

        // Three curved horizontal compression ring grooves following cylinder ellipse
        const curveJ = j - cyl * 6.5;
        const inRing1 = Math.abs(curveJ - 24) < 1.9;
        const inRing2 = Math.abs(curveJ - 32) < 1.9;
        const inRing3 = Math.abs(curveJ - 40) < 1.9;
        if (inRing1 || inRing2 || inRing3) {
          pBuf[idx] = pick(grooveR, clamp(0.18 + spec * 0.65, 0, 1), dither);
          continue;
        }
        // Subtle gleaming upper edge below each compression ring
        if (Math.abs(curveJ - 26.5) < 1.0 || Math.abs(curveJ - 34.5) < 1.0 || Math.abs(curveJ - 42.5) < 1.0) {
          v += 0.20;
        }
        // Circular recessed wrist-pin boss & dark center bore
        const pinD = Math.hypot((dx) / 11.5, (j - 59) / 10.5);
        if (pinD < 1.0 && j < 72) {
          if (pinD > 0.80) v = 0.22;
          else if (pinD > 0.52) v = 0.72 - nx * 0.18 - ((j - 59) / 10) * 0.22;
          else { pBuf[idx] = grooveR[0]; continue; }
        }
        // Machined micro-lathe lines
        v += (Math.sin(curveJ * 2.2) * 0.025);
        pBuf[idx] = pick(alumR, clamp(v, 0, 1), dither);
      }
    }
  }

  const pistonSprite = new Uint32Array(pw * ph);
  for (let j = 1; j < ph - 1; j++) {
    for (let i = 1; i < pw - 1; i++) {
      const idx = j * pw + i;
      if (pOcc[idx]) { pistonSprite[idx] = pBuf[idx]; continue; }
      if (pOcc[idx - 1] || pOcc[idx + 1] || pOcc[idx - pw] || pOcc[idx + pw]) {
        pistonSprite[idx] = j > 60 ? outD : outM;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 24;
    const angle = (t / 24) * Math.PI * 2;
    // Piston translates vertically (stroke = 10px), rod big-end orbits cleanly below
    const shift = Math.round(5 - 5 * Math.cos(angle));
    const pinX = 82, pinY = 74 + shift;
    const swing = -0.32 * Math.sin(angle);

    const c = Math.cos(swing), s = Math.sin(swing);
    const rad = 82;
    for (let dy = -20; dy <= rad; dy++) {
      const ty = pinY + dy;
      if (ty < 0 || ty >= size) continue;
      for (let dx = -44; dx <= 44; dx++) {
        const tx = pinX + dx;
        if (tx < 0 || tx >= size) continue;
        const si = Math.round(c * dx + s * dy + rcx);
        const sj = Math.round(-s * dx + c * dy + 12);
        if (si >= 0 && si < rw && sj >= 0 && sj < rh) {
          const col = rodSprite[sj * rw + si];
          if (col) data[ty * size + tx] = col;
        }
      }
    }

    // Piston skirt overlaid in front of rod small-end
    const px0 = 82 - pcx, py0 = 16 + shift;
    for (let j = 0; j < ph; j++) {
      const ty = py0 + j;
      if (ty < 0 || ty >= size) continue;
      for (let i = 0; i < pw; i++) {
        const col = pistonSprite[j * pw + i];
        if (col) data[ty * size + px0 + i] = col;
      }
    }

    // Re-draw polished wrist pin end glint centered on piston skirt
    const pinCy = py0 + 59;
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx / 5.5, dy / 4.8);
        if (d <= 1.0 && d > 0.62) {
          data[(pinCy + dy) * size + 82 + dx] = alumR[dx < 0 && dy < 0 ? 7 : 5];
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return piston_hi;
},
function(){
const woodscrew_hi = (() => {
  // 木ねじ　12fps・44コマ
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

  const outD = hex("#181426"), outM = hex("#2e2945");
  const steelR = [hex("#242138"), hex("#3a3c5c"), hex("#56628a"), hex("#7c91ba"), hex("#a8c0e4"), hex("#d6e8fc"), hex("#f2f8ff"), hex("#fffefa")];

  // Diagonal axis from lower-left tip (-1,-1 direction in screen y-down -> (-0.707, +0.707)) to upper-right head (+0.707, -0.707)
  const ux = 0.7071, uy = -0.7071; // along shaft toward head
  const vx = 0.7071, vy = 0.7071;  // perpendicular across shaft

  function renderScrew(phase, shiftPx) {
    const occ = new Uint8Array(size * size);
    const colBuf = new Uint32Array(size * size);

    const cx = 82 - shiftPx, cy = 83 + shiftPx;
    // s ranges from -70 (sharp tip) to +58 (flat top of countersunk head)
    for (let y = 10; y < 154; y++) {
      for (let x = 10; x < 154; x++) {
        const dx = x - cx, dy = y - cy;
        const s = dx * ux + dy * uy;
        const r = dx * vx + dy * vy;
        const dither = bayer[y & 3][x & 3] / 16;

        // 1. Flat countersunk oval cap facing upper-right (s centered near +50)
        const hS = s - 50;
        const headD = Math.hypot(hS / 19.5, r / 33.0);
        if (headD <= 1.0 && s >= 30) {
          const idx = y * size + x;
          occ[idx] = 1;
          const u = r / 33.0, w = hS / 19.5;
          const dome = Math.sqrt(Math.max(0, 1 - headD * headD * 0.4));
          let v = 0.46 + 0.34 * dome - u * 0.24 - w * 0.14;
          if (headD > 0.85) v += u < 0 ? 0.24 : -0.18;
          // Rotating Phillips cross recess centered on flat oval head
          const ang = phase * Math.PI * 1.4;
          const ca = Math.cos(ang), sa = Math.sin(ang);
          const rx0 = ca * u - sa * w * 1.15;
          const ry0 = sa * u + ca * w * 1.15;
          const inArm1 = Math.abs(rx0) < 0.16 && Math.abs(ry0) < 0.56;
          const inArm2 = Math.abs(ry0) < 0.16 && Math.abs(rx0) < 0.56;
          if (inArm1 || inArm2) {
            const inner = Math.abs(rx0) < 0.08 && Math.abs(ry0) < 0.08;
            v = inner ? 0.06 : 0.16 + (rx0 + ry0) * 0.06;
          }
          colBuf[idx] = pick(steelR, clamp(v, 0, 1), dither);
          continue;
        }

        // 2. Countersunk tapered bevel neck directly behind head (s from +24 to +49)
        if (s >= 24 && s < 49) {
          const tNeck = (s - 24) / 25;
          const neckR = 13.0 + tNeck * 19.5;
          if (Math.abs(r) <= neckR) {
            const idx = y * size + x;
            occ[idx] = 1;
            const nr = r / neckR;
            const cyl = Math.sqrt(Math.max(0, 1 - nr * nr));
            const spec = Math.exp(-Math.pow(nr + 0.38, 2) * 10);
            colBuf[idx] = pick(steelR, clamp(0.16 + 0.44 * cyl + 0.40 * spec, 0, 1), dither);
            continue;
          }
        }

        // 3. Tapered threaded shaft (s from -70 to +25) with sharp helical ridges
        if (s >= -70 && s < 25) {
          const coreR = s < -14 ? 1.2 + ((s + 70) / 56) * 11.2 : 12.4;
          // Helical spiral thread profile wrapping shaft
          const pitch = 13.0;
          const hel = ((s + r * 0.32 - phase * pitch * 2.2) % pitch + pitch) % pitch;
          const ridgeDist = Math.abs(hel - pitch * 0.5) / (pitch * 0.5);
          const ridgeH = s > 18 ? 0 : Math.max(0, 1 - ridgeDist * 2.1) * (s < -44 ? ((s + 70) / 26) * 6.8 : 6.8);
          const totR = coreR + ridgeH;

          if (Math.abs(r) <= totR) {
            const idx = y * size + x;
            occ[idx] = 1;
            const nr = r / Math.max(1, totR);
            const cyl = Math.sqrt(Math.max(0, 1 - nr * nr));
            const spec = Math.exp(-Math.pow(nr + 0.36, 2) * 9);
            const ridgeShade = ridgeH > 0.9 ? (hel < pitch * 0.5 ? 0.28 : -0.24) : -0.14;
            let v = 0.24 + 0.38 * cyl + 0.34 * spec + (s > 16 ? 0 : ridgeShade);
            if (s >= 17) v = 0.20 + 0.48 * cyl + 0.34 * spec;
            colBuf[idx] = pick(steelR, clamp(v, 0, 1), dither);
          }
        }
      }
    }

    // Apply selective crisp dark/mid outline
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (occ[i]) { data[i] = colBuf[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          data[i] = (y > 86 || x > 106) ? outD : outM;
        }
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 44;
    const twist = pulse(t, 4, 17, 23, 39);
    renderScrew(twist, Math.round(5.5 * twist));
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return woodscrew_hi;
},
function(){
const flatwasher_hi = (() => {
  // 平座金　12fps・46コマ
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

  const outD = hex("#181324"), outM = hex("#2f2b46");
  const steelR = [hex("#232138"), hex("#3a3c5c"), hex("#57628a"), hex("#7e93bd"), hex("#a9c1e5"), hex("#d6e9fc"), hex("#f2f8ff"), hex("#fffefa")];

  // Precompute washer sprite at init so per-frame render is blazingly fast (<0.3ms!)
  const w = 136, h = 114;
  const buf = new Uint32Array(w * h);
  const occ = new Uint8Array(w * h);
  const topMask = new Uint8Array(w * h);
  const wcx = 68, wcy = 48;
  const rxOut = 64, ryOut = 44;
  const rxIn = 27, ryIn = 18.5;
  const thick = 16;

  for (let j = 2; j < h - 2; j++) {
    for (let i = 2; i < w - 2; i++) {
      const dx = i - wcx;
      const dTopOut = Math.hypot(dx / rxOut, (j - wcy) / ryOut);
      const dTopIn = Math.hypot(dx / rxIn, (j - wcy) / ryIn);
      const dBotOut = Math.hypot(dx / rxOut, (j - (wcy + thick)) / ryOut);
      const dBotIn = Math.hypot(dx / rxIn, (j - (wcy + thick)) / ryIn);
      const idx = j * w + i;
      const dither = bayer[j & 3][i & 3] / 16;

      if (dTopOut <= 1.0 && dTopIn >= 1.0) {
        occ[idx] = 1;
        topMask[idx] = 1;
        const ang = Math.atan2((j - wcy) / ryOut, dx / rxOut);
        const brushed = Math.cos(ang * 2 + 0.9) * 0.24;
        const radial = Math.sin(dTopOut * 55) * 0.025;
        let v = 0.56 + brushed + radial - (dx / rxOut) * 0.08 - ((j - wcy) / ryOut) * 0.14;
        if (dTopOut > 0.93) v += j < wcy ? 0.22 : -0.18;
        if (dTopIn < 1.12) v += j > wcy ? 0.18 : -0.22;
        buf[idx] = pick(steelR, clamp(v, 0, 1), dither);
      } else if (dTopIn < 1.0 && j < wcy + ryIn && dBotIn >= 1.0) {
        occ[idx] = 1;
        const nx = dx / rxIn;
        const cyl = Math.sqrt(Math.max(0, 1 - nx * nx));
        let v = 0.16 + 0.32 * cyl + nx * 0.14;
        if (nx > 0.25 && nx < 0.65) v += 0.18;
        buf[idx] = pick(steelR, clamp(v, 0, 1), dither);
      } else if (dTopOut > 1.0 && j >= wcy && ((Math.abs(dx) <= rxOut && j <= wcy + thick) || dBotOut <= 1.0)) {
        occ[idx] = 1;
        const nx = dx / rxOut;
        const cyl = Math.sqrt(Math.max(0, 1 - nx * nx));
        let v = 0.14 + 0.36 * cyl - nx * 0.20;
        if (nx > -0.62 && nx < -0.28) v += 0.24;
        if (j > wcy + thick + 10) v -= 0.08;
        buf[idx] = pick(steelR, clamp(v, 0, 1), dither);
      }
    }
  }

  const sprite = new Uint32Array(w * h);
  for (let j = 1; j < h - 1; j++) {
    for (let i = 1; i < w - 1; i++) {
      const idx = j * w + i;
      if (occ[idx]) { sprite[idx] = buf[idx]; continue; }
      if (occ[idx - 1] || occ[idx + 1] || occ[idx - w] || occ[idx + w]) {
        sprite[idx] = j > wcy + 8 ? outD : outM;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 46;
    const rock = pulse(t, 3, 16, 20, 40);
    const sy = 1.0 - 0.33 * rock;
    const dh = Math.round(h * sy);
    const ox = Math.floor((size - w) / 2);
    const oy = Math.floor((size - dh) / 2);
    const sheenX = t >= 4 && t < 28 ? 8 + ((t - 4) / 24) * 120 : -999;

    for (let j = 0; j < dh; j++) {
      const sj = Math.min(h - 1, Math.floor(j * h / dh));
      const row = sj * w;
      const dstRow = (oy + j) * size + ox;
      const sOff = sheenX - (sj - wcy) * 0.45;
      for (let i = 0; i < w; i++) {
        const col = sprite[row + i];
        if (!col) continue;
        if (topMask[row + i] && sheenX > -100) {
          const d = Math.abs(i - sOff);
          if (d < 4.5) { data[dstRow + i] = steelR[7]; continue; }
          if (d < 10.5) { data[dstRow + i] = steelR[6]; continue; }
        }
        data[dstRow + i] = col;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return flatwasher_hi;
},
function(){
const whetstone_hi = (() => {
  // 砥石　12fps・42コマ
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
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function pick(ramp, v, d) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (d - 0.5) * 0.42), 0, ramp.length - 1)];
  }

  const outD = hex("#261221"), outM = hex("#4d252a"), outL = hex("#7a3d34");
  const clayR = [hex("#521f29"), hex("#743038"), hex("#984536"), hex("#bd5d40"), hex("#df7c52"), hex("#f5a071"), hex("#ffc89c"), hex("#ffecd4")];
  const grayR = [hex("#2f2c45"), hex("#474a69"), hex("#657196"), hex("#8ba0c4"), hex("#b9cee8"), hex("#e2effc")];
  const dropR = [hex("#0d4261"), hex("#147bb8"), hex("#2cb5f5"), hex("#7ee3ff"), hex("#fffefa")];

  // Isometric dual-layer rectangular Japanese sharpening stone angled upper-right
  const cx = 82, cy = 78;
  const axLen = 40, ayLen = -20; // long axis -> upper-right
  const bxLen = 24, byLen = 12;  // width axis -> lower-right
  const hz = 22;                 // total half-height
  const det = axLen * byLen - bxLen * ayLen;

  function toUV(dx, dy, w) {
    const rhsY = dy + w * hz;
    return [
      (dx * byLen - bxLen * rhsY) / det,
      (axLen * rhsY - dx * ayLen) / det
    ];
  }
  function boxSDF(u, v, w) {
    const ru = 1.02, rv = 0.96, rw = 0.96;
    const qx = Math.max(Math.abs(u) - (ru - 0.08), 0);
    const qy = Math.max(Math.abs(v) - (rv - 0.08), 0);
    const qz = Math.max(Math.abs(w) - (rw - 0.08), 0);
    const out = Math.hypot(qx, qy, qz);
    const inside = Math.min(Math.max(Math.abs(u) - (ru - 0.08), Math.abs(v) - (rv - 0.08), Math.abs(w) - (rw - 0.08)), 0);
    return out + inside - 0.08;
  }

  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);
  const topMask = new Uint8Array(size * size);

  for (let sy = 16; sy < size - 16; sy++) {
    for (let sx = 12; sx < size - 12; sx++) {
      const dx = sx - cx, dy = sy - cy;
      let hit = false, tu = 0, tv = 0, tw = 0;
      for (let step = 0; step <= 18; step++) {
        const w = 1.35 - step * 0.14;
        const [u0, v0] = toUV(dx, dy, w);
        if (Math.abs(u0) > 1.3 || Math.abs(v0) > 1.3) continue;
        if (boxSDF(u0, v0, w) <= 0) {
          let lo = w, hi = w + 0.14;
          for (let k = 0; k < 6; k++) {
            const mid = (lo + hi) * 0.5;
            const [mu, mv] = toUV(dx, dy, mid);
            if (boxSDF(mu, mv, mid) <= 0) lo = mid; else hi = mid;
          }
          [tu, tv] = toUV(dx, dy, lo);
          tw = lo;
          hit = true;
          break;
        }
      }
      if (!hit) continue;
      const idx = sy * size + sx;
      occ[idx] = 1;

      const eps = 0.02;
      const nU = boxSDF(tu + eps, tv, tw) - boxSDF(tu - eps, tv, tw);
      const nV = boxSDF(tu, tv + eps, tw) - boxSDF(tu, tv - eps, tw);
      const nW = boxSDF(tu, tv, tw + eps) - boxSDF(tu, tv, tw - eps);
      const nl = Math.hypot(nU, nV, nW) || 1;
      const nw = nW / nl, nv = nV / nl;

      const dither = bayer[sy & 3][sx & 3] / 16;
      const speck = (hash2(sx, sy) - 0.5) * 0.14;
      const mottle = (smoothNoise(sx * 0.18, sy * 0.18) - 0.5) * 0.14;
      const isGrayBase = tw < -0.18;

      if (nw > 0.62) {
        // Wet terracotta honing top face with fine ceramic stone grit & slight worn hollow
        topMask[idx] = 1;
        const wet = smoothNoise(tu * 3.0 + 1.2, tv * 3.0 - 0.7);
        let val = 0.66 - tu * 0.12 - tv * 0.10 + speck * 0.7 + mottle + (wet > 0.62 ? 0.10 : 0);
        if (Math.hypot(tu * 0.9, tv * 1.1) < 0.65) val -= 0.05;
        if (tu < -0.82 || tv < -0.82) val += 0.16;
        baseBuf[idx] = pick(clayR, clamp(val, 0, 1), dither);
      } else if (nv > 0.55) {
        // Front-left face showing crisp dual-layer bond seam between terracotta & gray coarse layer
        let val = (isGrayBase ? 0.58 : 0.48) + speck + mottle * 0.6;
        if (Math.abs(tw + 0.18) < 0.07) val -= 0.24;
        if (tw < -0.82) val -= 0.14;
        baseBuf[idx] = pick(isGrayBase ? grayR : clayR, clamp(val, 0, 1), dither);
      } else {
        // Shaded front-right side face
        let val = (isGrayBase ? 0.36 : 0.28) + speck + mottle * 0.5;
        if (Math.abs(tw + 0.18) < 0.07) val -= 0.20;
        baseBuf[idx] = pick(isGrayBase ? grayR : clayR, clamp(val, 0, 1), dither);
      }
    }
  }

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 96 ? outD : y < 52 ? outL : outM;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.set(sprite);
    const t = frame % 42;

    // Glistening thin wet sheen sliding along top face toward upper-right
    if (t < 26) {
      const p = t / 25;
      const sx = 44 + p * 74;
      const sy = 76 - p * 36;
      for (let k = -10; k <= 10; k++) {
        for (let w = -2; w <= 2; w++) {
          const px = Math.round(sx + k * 0.9 + w * 0.45);
          const py = Math.round(sy + k * 0.45 - w * 0.9);
          if (px >= 0 && px < size && py >= 0 && py < size && topMask[py * size + px]) {
            data[py * size + px] = Math.abs(w) === 0 && Math.abs(k) < 7 ? clayR[7] : clayR[6];
          }
        }
      }
    }

    // Clear blue water droplet swelling and sliding down the front bevel edge
    const dropSize = pulse(t, 6, 14, 26, 36);
    if (dropSize > 0.25) {
      const dx0 = 72;
      const dy0 = Math.round(92 + 24 * pulse(t, 11, 30, 35, 41));
      const r = 4.6 * dropSize;
      const ri = Math.ceil(r + 1);
      for (let j = -ri; j <= ri + 1; j++) {
        for (let i = -ri; i <= ri; i++) {
          const d = Math.hypot(i / r, (j - (j < 0 ? 0 : 0.4)) / (r * 1.18));
          if (d <= 1.0) {
            const x = dx0 + i, y = dy0 + j;
            if (d > 0.78) data[y * size + x] = dropR[0];
            else if (i < -0.5 && j < -0.5) data[y * size + x] = dropR[4];
            else data[y * size + x] = pick(dropR, clamp(0.68 - d * 0.35 + (j > 0 ? 0.16 : 0), 0, 1), bayer[y & 3][x & 3] / 16);
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return whetstone_hi;
},
function(){
const tweezers_hi = (() => {
  // ピンセット　12fps・40コマ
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

  const outD = hex("#181324"), outM = hex("#2e2a45");
  const steelR = [hex("#242138"), hex("#3a3c5c"), hex("#57628a"), hex("#7e93bd"), hex("#a9c1e5"), hex("#d6e9fc"), hex("#f2f8ff"), hex("#fffefa")];

  // Build single curved tapered stainless tweezer arm buffer rotated around welded heel at (22, 134)
  function buildArm(isUpper) {
    const w = 152, h = 152;
    const buf = new Uint32Array(w * h);
    const occ = new Uint8Array(w * h);
    const ax = 24, ay = 132;
    // Tip ends pointing upper-right; upper arm arches slightly higher than lower arm
    const steps = 260;
    for (let k = 0; k <= steps; k++) {
      const s = k / steps;
      const spread = isUpper ? -1 : 1;
      const baseX = ax + s * 114;
      const baseY = ay - s * 104;
      // Subtle graceful opening divergence toward tips
      const open = (isUpper ? -10 : 12) * Math.pow(s, 0.85) + spread * 1.5;
      const px = baseX + open * 0.68;
      const py = baseY + open * 0.68;
      // Flat blade width tapers finely to a needle point
      const halfThick = s < 0.08 ? 6.5 : 6.2 * (1 - s * 0.78);
      const hr = Math.ceil(halfThick + 1);
      for (let dy = -hr; dy <= hr; dy++) {
        for (let dx = -hr; dx <= hr; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > halfThick) continue;
          const tx = Math.round(px + dx), ty = Math.round(py + dy);
          if (tx < 2 || tx >= w - 2 || ty < 2 || ty >= h - 2) continue;
          const idx = ty * w + tx;
          occ[idx] = 1;
          // Perpendicular bevel shading across flat brushed steel strip
          const n = (-dx * 0.707 - dy * 0.707) / halfThick;
          let v = 0.54 + n * 0.30 + (isUpper ? 0.14 : -0.10) + Math.sin(s * 6) * 0.06;
          // Milled diagonal anti-slip grip ribs near mid-handle
          if (s > 0.28 && s < 0.58) {
            const rib = (s * 42) % 1;
            if (rib < 0.28) v -= 0.26;
            else if (rib < 0.45) v += 0.16;
          }
          buf[idx] = pick(steelR, clamp(v, 0, 1), bayer[ty & 3][tx & 3] / 16);
        }
      }
    }
    const spr = new Uint32Array(w * h);
    for (let j = 1; j < h - 1; j++) {
      for (let i = 1; i < w - 1; i++) {
        const idx = j * w + i;
        if (occ[idx]) { spr[idx] = buf[idx]; continue; }
        if (occ[idx - 1] || occ[idx + 1] || occ[idx - w] || occ[idx + w]) {
          spr[idx] = j > h * 0.65 ? outD : outM;
        }
      }
    }
    return { w, h, pivX: ax, pivY: ay, spr };
  }

  const upperArm = buildArm(true);
  const lowerArm = buildArm(false);

  // Welded rounded heel cap drawn over pivot so join looks solid and seamless
  const heelR = 8;
  function drawHeel(hx, hy) {
    for (let dy = -heelR - 1; dy <= heelR + 1; dy++) {
      for (let dx = -heelR - 1; dx <= heelR + 1; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > heelR + 1.1) continue;
        const x = hx + dx, y = hy + dy;
        if (d > heelR - 0.6) data[y * size + x] = outD;
        else {
          const v = 0.62 - dx * 0.04 - dy * 0.05;
          data[y * size + x] = pick(steelR, clamp(v, 0, 1), bayer[y & 3][x & 3] / 16);
        }
      }
    }
  }

  function blitRot(arm, dstX, dstY, angle) {
    const c = Math.cos(angle), s = Math.sin(angle);
    for (let ty = 8; ty < size - 8; ty++) {
      const dy = ty - dstY;
      for (let tx = 8; tx < size - 8; tx++) {
        const dx = tx - dstX;
        const si = Math.round(c * dx + s * dy + arm.pivX);
        const sj = Math.round(-s * dx + c * dy + arm.pivY);
        if (si >= 0 && si < arm.w && sj >= 0 && sj < arm.h) {
          const col = arm.spr[sj * arm.w + si];
          if (col) data[ty * size + tx] = col;
        }
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 40;
    const squeeze = pulse(t, 3, 10, 12, 18) + pulse(t, 19, 24, 26, 35);
    const angle = 0.082 * squeeze;

    blitRot(lowerArm, 28, 134, -angle);
    blitRot(upperArm, 28, 134, angle);
    drawHeel(28, 134);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return tweezers_hi;
},
function(){
const pipewrench_hi = (() => {
  // パイプレンチ　12fps・40コマ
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

  const outD = hex("#1b1324"), outM = hex("#3a1b2b");
  const redR = [hex("#520e26"), hex("#7c1634"), hex("#ad1a35"), hex("#de283d"), hex("#f5454a"), hex("#ff827d"), hex("#ffc2b8")];
  const steelR = [hex("#232138"), hex("#3a3c5c"), hex("#58638c"), hex("#7e93bd"), hex("#a9c1e5"), hex("#d6e9fc"), hex("#fffefa")];
  const nutR = [hex("#1c1a2e"), hex("#31304a"), hex("#4d5173"), hex("#7886ab"), hex("#b5c7e3")];

  // Diagonal basis: u points upper-right (handle axis), v points lower-right (jaw cross axis)
  const ux = 0.7071, uy = -0.7071;
  const vx = 0.7071, vy = 0.7071;
  const cx = 80, cy = 84;

  // Static red cast-iron body & fixed lower serrated heel jaw
  const bodyBuf = new Uint32Array(size * size);
  const bodyOcc = new Uint8Array(size * size);

  for (let y = 10; y < 154; y++) {
    for (let x = 10; x < 154; x++) {
      const dx = x - cx, dy = y - cy;
      const u = dx * ux + dy * uy;
      const v = dx * vx + dy * vy;
      const idx = y * size + x;
      const dither = bayer[y & 3][x & 3] / 16;

      // Red tapered handle with recessed I-beam web and hanging eye hole
      if (u >= -74 && u <= 36) {
        const hw = u < -50 ? 11.5 - ((-50 - u) / 24) * 1.5 : 11.5 + ((u + 50) / 86) * 5.0;
        if (Math.abs(v) <= hw) {
          if (Math.hypot(u + 64, v) < 4.8) continue;
          bodyOcc[idx] = 1;
          const nv = v / hw;
          // Recessed center groove along handle
          let sh = Math.abs(nv) < 0.45 && u < 14 && u > -48 ? 0.34 : 0.62 - nv * 0.28;
          if (nv < -0.58) sh += 0.20;
          if (Math.abs(Math.abs(nv) - 0.46) < 0.08 && u < 14 && u > -48) sh -= 0.18;
          bodyBuf[idx] = pick(redR, clamp(sh, 0, 1), dither);
        }
      }

      // Red housing collar frame around adjusting nut (u from 18 to 44)
      if (u >= 18 && u <= 44 && v >= -17 && v <= 16) {
        // Leave central window open for knurled black adjusting wheel
        const inSlot = u >= 24 && u <= 36 && v >= -14 && v <= 13;
        if (!inSlot) {
          bodyOcc[idx] = 1;
          const sh = 0.56 - (v / 17) * 0.26 + (u > 38 ? 0.10 : 0);
          bodyBuf[idx] = pick(redR, clamp(sh, 0, 1), dither);
        }
      }

      // Fixed lower silver serrated heel jaw jutting out to lower-right
      if (u >= 32 && u <= 51 && v >= 11 && v <= 33) {
        const tooth = v >= 12 && v <= 16 && u > 34 ? (((Math.floor((v + u) * 0.6)) & 1) ? 0.85 : 0.25) : -1;
        // Upper edge serrated face angled against pipe
        if (u > 49 && v > 26) continue;
        bodyOcc[idx] = 1;
        if (u >= 46 && v >= 14) {
          const saw = (Math.floor((v - 14) / 3.8) & 1) ? 0.80 : 0.22;
          bodyBuf[idx] = pick(steelR, saw, dither);
        } else {
          const sh = tooth >= 0 ? tooth : 0.62 - ((v - 11) / 22) * 0.28 + ((u - 32) / 19) * 0.14;
          bodyBuf[idx] = pick(steelR, clamp(sh, 0, 1), dither);
        }
      }
    }
  }

  const bodySprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (bodyOcc[i]) { bodySprite[i] = bodyBuf[i]; continue; }
      if (bodyOcc[i - 1] || bodyOcc[i + 1] || bodyOcc[i - size] || bodyOcc[i + size]) {
        bodySprite[i] = y > 92 ? outD : outM;
      }
    }
  }

  // Sliding L-shaped upper silver hook jaw buffer (in u,v coordinates relative to slide offset)
  function drawHookAndNut(shift, spinPhase) {
    const hOcc = new Uint8Array(size * size);
    const hBuf = new Uint32Array(size * size);
    for (let y = 14; y < 140; y++) {
      for (let x = 24; x < 150; x++) {
        const dx = x - cx, dy = y - cy;
        const u = dx * ux + dy * uy;
        const v = dx * vx + dy * vy;
        const dither = bayer[y & 3][x & 3] / 16;

        // Sliding vertical steel shank + curved upper L-hook jaw with opposing serrated teeth
        const vSlide = v - shift;
        const inShank = u >= 24 && u <= 37 && vSlide >= -24 && vSlide <= 14;
        const inTop = u >= 26 && u <= 60 && vSlide >= -24 && vSlide <= -10;
        const inTip = u >= 47 && u <= 61 && vSlide >= -16 && vSlide <= 18;
        if (inShank || inTop || inTip) {
          // Taper curved outer back corner of hook nicely
          if (u > 52 && vSlide < -16 && Math.hypot(u - 52, vSlide + 16) > 8.5) continue;
          if (u < 30 && vSlide < -18 && Math.hypot(u - 30, vSlide + 18) > 6.5) continue;
          const idx = y * size + x;
          hOcc[idx] = 1;
          let sh = 0.66 - (vSlide / 24) * 0.16 + ((u - 30) / 30) * 0.12;
          // Sharp serrated teeth along inside face pointing down-left toward fixed heel jaw
          if (inTip && u <= 50 && vSlide >= -6 && vSlide <= 16) {
            sh = (Math.floor((vSlide + 6) / 3.8) & 1) ? 0.88 : 0.24;
          }
          if (inShank && u < 29) sh += 0.16;
          if (inTop && vSlide < -20) sh += 0.18;
          // Shank threaded teeth inside housing
          if (inShank && vSlide >= -4 && vSlide <= 12) {
            sh += (Math.floor((vSlide + 10) * 0.8) & 1) ? 0.12 : -0.18;
          }
          hBuf[idx] = pick(steelR, clamp(sh, 0, 1), dither);
        }
      }
    }
    // Paint sliding jaw behind collar outline first
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (hOcc[i]) { data[i] = hBuf[i]; continue; }
        if (hOcc[i - 1] || hOcc[i + 1] || hOcc[i - size] || hOcc[i + size]) {
          if (!data[i]) data[i] = outD;
        }
      }
    }
    // Stamp red cast-iron body over shank pass-through so jaw cleanly slides through collar
    for (let i = 0; i < size * size; i++) {
      if (bodySprite[i]) data[i] = bodySprite[i];
    }

    // Draw knurled black/steel cylindrical adjusting nut seated inside the open window
    for (let y = 36; y < 100; y++) {
      for (let x = 76; x < 138; x++) {
        const dx = x - cx, dy = y - cy;
        const u = dx * ux + dy * uy;
        const v = dx * vx + dy * vy;
        if (u >= 23 && u <= 37 && v >= -13 && v <= 12) {
          const edge = u < 24 || u > 36 || v < -12 || v > 11;
          if (edge) { data[y * size + x] = outD; continue; }
          const nv = v / 12;
          const cyl = Math.sqrt(Math.max(0, 1 - nv * nv));
          const knurl = Math.sin((u * 0.85 + spinPhase * 5.0)) > 0 ? 0.22 : -0.22;
          const cross = Math.sin((v * 0.75)) > 0 ? 0.08 : -0.08;
          data[y * size + x] = pick(nutR, clamp(0.42 + 0.34 * cyl + knurl + cross, 0, 1), bayer[y & 3][x & 3] / 16);
        }
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 40;
    const p = pulse(t, 3, 16, 22, 37);
    const shift = Math.round(-7 + p * 12); // -7 open -> +5 narrow grip
    drawHookAndNut(shift, p * 4);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pipewrench_hi;
},
function(){
const staplegun_hi = (() => {
  // タッカー　12fps・42コマ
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

  const outD = hex("#181426"), outM = hex("#2e2945");
  const steelR = [hex("#232138"), hex("#3a3c5c"), hex("#58638c"), hex("#7e93bd"), hex("#a9c1e5"), hex("#d6e9fc"), hex("#f2f8ff"), hex("#fffefa")];
  const redR = [hex("#4d0d24"), hex("#7a1535"), hex("#b51b35"), hex("#eb3241"), hex("#ff706e"), hex("#ffc2b8")];

  // Pre-build angular silver staple gun body with large ergonomic hand hole & recessed red lock latch
  const bw = 132, bh = 86;
  const bBuf = new Uint32Array(bw * bh);
  const bOcc = new Uint8Array(bw * bh);

  for (let j = 2; j < bh - 2; j++) {
    for (let i = 2; i < bw - 2; i++) {
      const idx = j * bw + i;
      const dither = bayer[j & 3][i & 3] / 16;

      // Angular staple gun silhouette: flat bottom track, rounded upper-front nose, chamfered rear handle arch
      const inBaseTrack = j >= 50 && j <= 76 && i >= 6 && i <= 122;
      const inMainArch = j >= 10 && j <= 52 && i >= 12 && i <= 118 &&
        !(i > 106 && j < 20 && (i - 106) + (20 - j) > 12) &&
        !(i < 22 && j < 22 && (22 - i) + (22 - j) > 14);
      const inRearButt = i >= 6 && i <= 26 && j >= 24 && j <= 74;

      if (!inBaseTrack && !inMainArch && !inRearButt) continue;

      // Large rounded rectangular hand-grip cutout opening!
      const hx = (i - 54) / 29;
      const hy = (j - 36) / 15;
      const holeR = Math.pow(Math.abs(hx), 3.0) + Math.pow(Math.abs(hy), 3.0);
      if (holeR <= 1.0) continue;

      bOcc[idx] = 1;
      let v = 0.62 - (j / bh) * 0.28 - (i / bw) * 0.12;
      if (j <= 14) v += 0.24;
      if (j >= 70) v -= 0.22;
      // Inner bevel lip around hand opening
      if (holeR < 1.24) v += j < 36 ? -0.22 : 0.18;
      // Front embossed vertical recessed grip ribs near firing nose
      if (i >= 94 && i <= 114 && j >= 20 && j <= 52) {
        if (Math.abs(i - 94) < 1.5 || Math.abs(i - 114) < 1.5) v -= 0.22;
        if (i >= 100 && i <= 106 && j >= 26 && j <= 46) v += 0.24;
      }
      // Steel rail track lower groove seam
      if (j >= 54 && j <= 58) v -= 0.24;
      else if (j >= 59 && j <= 63) v += 0.18;
      // Small red safety lock toggle resting inside bottom-center arch
      if (i >= 46 && i <= 68 && j >= 52 && j <= 62) {
        bBuf[idx] = (i === 46 || i === 68 || j === 52 || j === 62) ? outD : pick(redR, clamp(0.68 - (j - 52) * 0.04, 0, 1), dither);
        continue;
      }
      // Corner housing screws
      for (const [sx, sy] of [[18, 22], [18, 66], [88, 22], [112, 66]]) {
        const sd = Math.hypot(i - sx, j - sy);
        if (sd < 3.4) {
          bBuf[idx] = sd > 2.4 ? outD : pick(steelR, sd < 1.3 ? 0.16 : 0.78, dither);
          continue;
        }
      }
      if (!bBuf[idx]) bBuf[idx] = pick(steelR, clamp(v, 0, 1), dither);
    }
  }
  const bodySprite = new Uint32Array(bw * bh);
  for (let j = 1; j < bh - 1; j++) {
    for (let i = 1; i < bw - 1; i++) {
      const idx = j * bw + i;
      if (bOcc[idx]) { bodySprite[idx] = bBuf[idx]; continue; }
      if (bOcc[idx - 1] || bOcc[idx + 1] || bOcc[idx - bw] || bOcc[idx + bw]) {
        bodySprite[idx] = j > 58 ? outD : outM;
      }
    }
  }

  // Pre-build long floating red squeeze lever pivoted near right top shoulder (108, 18 in canvas coords)
  const lw = 112, lh = 52;
  const lBuf = new Uint32Array(lw * lh);
  const lOcc = new Uint8Array(lw * lh);
  for (let k = 0; k <= 180; k++) {
    const s = k / 180;
    const lx = 10 + s * 96;
    const ly = 12 + Math.pow(s, 1.3) * 28;
    const thick = 8.5 - s * 2.0;
    const ri = Math.ceil(thick + 1);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (Math.hypot(dx, dy) > thick) continue;
        const tx = Math.round(lx + dx), ty = Math.round(ly + dy);
        if (tx < 2 || tx >= lw - 2 || ty < 2 || ty >= lh - 2) continue;
        const idx = ty * lw + tx;
        lOcc[idx] = 1;
        const ny = dy / thick;
        let v = 0.62 - ny * 0.34 - s * 0.14;
        if (ny < -0.45 && s < 0.72) v += 0.24;
        lBuf[idx] = pick(redR, clamp(v, 0, 1), bayer[ty & 3][tx & 3] / 16);
      }
    }
  }
  const leverSprite = new Uint32Array(lw * lh);
  for (let j = 1; j < lh - 1; j++) {
    for (let i = 1; i < lw - 1; i++) {
      const idx = j * lw + i;
      if (lOcc[idx]) { leverSprite[idx] = lBuf[idx]; continue; }
      if (lOcc[idx - 1] || lOcc[idx + 1] || lOcc[idx - lw] || lOcc[idx + lw]) leverSprite[idx] = outD;
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 42;
    const squeeze = pulse(t, 4, 12, 15, 23) + pulse(t, 24, 30, 32, 39);
    const kick = (t === 13 || t === 31) ? 5 : 0;

    // 1. Lower-right steel striker anvil popping slightly downward on firing beat
    const sy0 = 114 + kick;
    for (let y = sy0; y <= sy0 + 18; y++) {
      for (let x = 116; x <= 136; x++) {
        const edge = y === sy0 || y === sy0 + 18 || x === 116 || x === 136;
        const v = 0.72 - ((x - 116) / 20) * 0.28 - ((y - sy0) / 18) * 0.22;
        data[y * size + x] = edge ? outD : pick(steelR, clamp(v, 0, 1), bayer[y & 3][x & 3] / 16);
      }
    }

    // 2. Red squeeze handle rotating down cleanly toward body top
    const pivX = 104, pivY = 38;
    const dstX = 118, dstY = 62 - kick;
    const ang = -0.32 * squeeze + 0.14;
    const c = Math.cos(ang), s = Math.sin(ang);
    for (let ty = 12; ty < 110; ty++) {
      const dy = ty - dstY;
      for (let tx = 10; tx < 140; tx++) {
        const dx = tx - dstX;
        const si = Math.round(c * dx + s * dy + pivX);
        const sj = Math.round(-s * dx + c * dy + pivY);
        if (si >= 0 && si < lw && sj >= 0 && sj < lh) {
          const col = leverSprite[sj * lw + si];
          if (col) data[ty * size + tx] = col;
        }
      }
    }

    // 3. Silver angular staple gun body (recoils slightly upward on shot)
    const ox = 16, oy = 47 - kick;
    for (let j = 0; j < bh; j++) {
      const ty = oy + j;
      for (let i = 0; i < bw; i++) {
        const col = bodySprite[j * bw + i];
        if (col) data[ty * size + ox + i] = col;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return staplegun_hi;
},
function(){
const hosereel_hi = (() => {
  // ホースリール　12fps・48コマ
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

  const outD = hex("#141328"), outM = hex("#212245");
  const blueR = [hex("#0e1f4d"), hex("#153882"), hex("#1659bf"), hex("#1684eb"), hex("#3fb7fc"), hex("#96ebff"), hex("#ebfcff")];
  const greenR = [hex("#0f3328"), hex("#145938"), hex("#1f8241"), hex("#43b746"), hex("#7ee055"), hex("#b8f570"), hex("#edffba")];
  const steelR = [hex("#24223a"), hex("#3a3c5c"), hex("#58638c"), hex("#7e93bd"), hex("#a9c1e5"), hex("#d6e9fc"), hex("#fffefa")];
  const brassR = [hex("#6b2f16"), hex("#a4511a"), hex("#e08b1f"), hex("#ffca40"), hex("#fff299")];

  // Static frame/cradle + coiled bright emerald green garden hose drum behind front flange
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  // Rear carry arch handle + sturdy tubular steel cradle stand
  for (let y = 20; y <= 142; y++) {
    for (let x = 22; x <= 142; x++) {
      const idx = y * size + x;
      const dither = bayer[y & 3][x & 3] / 16;

      // Bottom blue/steel base rail
      if (y >= 122 && y <= 136 && x >= 24 && x <= 132) {
        if ((x === 24 || x === 132) && (y === 122 || y === 136)) continue;
        occ[idx] = 1;
        baseBuf[idx] = pick(steelR, clamp(0.66 - (y - 122) * 0.035, 0, 1), dither);
      }
      // Top carry handle bar curving from rear side frame
      if (y >= 22 && y <= 40 && x >= 34 && x <= 104) {
        if (y <= 32 || x <= 44 || x >= 94) {
          occ[idx] = 1;
          baseBuf[idx] = pick(steelR, clamp(0.72 - (y - 22) * 0.03, 0, 1), dither);
        }
      }
      // Vertical rear left support frame leg
      if (x >= 26 && x <= 38 && y >= 34 && y <= 130) {
        occ[idx] = 1;
        baseBuf[idx] = pick(steelR, clamp(0.62 - (x - 26) * 0.035, 0, 1), dither);
      }
    }
  }

  // Thick coiled emerald green garden hose drum centered at (86, 82)
  const hCx = 86, hCy = 82;
  for (let y = 38; y <= 126; y++) {
    for (let x = 52; x <= 132; x++) {
      const dy = (y - hCy) / 40;
      // Cylindrical stack of wound green hose loops extruded right behind front flange
      if (Math.abs(dy) <= 1.0) {
        const rightEnd = 104 + Math.sqrt(Math.max(0, 1 - dy * dy)) * 22;
        if (x >= 60 && x <= rightEnd) {
          const idx = y * size + x;
          occ[idx] = 1;
          const dither = bayer[y & 3][x & 3] / 16;
          const cyl = Math.sqrt(Math.max(0, 1 - dy * dy));
          // Wound circular coils visible along cylinder axis (vertical curved grooves)
          const coilCoord = (x - 60 - cyl * 8);
          const coilFrac = ((coilCoord % 9) + 9) % 9 / 9;
          const round = Math.sin(coilFrac * Math.PI);
          const seam = coilFrac < 0.14 || coilFrac > 0.88 ? -0.34 : 0;
          let v = 0.14 + 0.34 * cyl + 0.34 * round - dy * 0.22 + seam;
          if (dy < -0.5 && round > 0.65) v += 0.18;
          baseBuf[idx] = pick(greenR, clamp(v, 0, 1), dither);
        }
      }
    }
  }

  // Back blue circular flange peeking behind the green hose coils on the right
  for (let y = 34; y <= 130; y++) {
    for (let x = 94; x <= 136; x++) {
      const d = Math.hypot((x - 104) / 30, (y - hCy) / 46);
      if (d <= 1.0 && x >= 104 && d > 0.80) {
        const idx = y * size + x;
        occ[idx] = 1;
        baseBuf[idx] = pick(blueR, clamp(0.45 - ((y - hCy) / 46) * 0.25, 0, 1), bayer[y & 3][x & 3] / 16);
      }
    }
  }

  // Front circular molded blue spool flange (slightly left-foreground in 3/4 view)
  const fCx = 66, fCy = 84;
  for (let y = 36; y <= 132; y++) {
    for (let x = 22; x <= 112; x++) {
      const dx = (x - fCx) / 41, dy = (y - fCy) / 46;
      const d = Math.hypot(dx, dy);
      if (d > 1.0) continue;
      // 4 fan-shaped cutout windows showing green hose behind!
      const ang = Math.atan2(dy, dx);
      const sector = ((ang + Math.PI) * 4 / (Math.PI * 2)) % 1;
      if (d > 0.36 && d < 0.78 && sector > 0.18 && sector < 0.82) continue;

      const idx = y * size + x;
      occ[idx] = 1;
      const dither = bayer[y & 3][x & 3] / 16;
      let v = 0.56 - dx * 0.16 - dy * 0.26;
      if (d > 0.88) v += dy < 0 ? 0.22 : -0.16;
      else if (d < 0.36) v += 0.10;
      else if (d > 0.78 && d < 0.84) v -= 0.20;
      baseBuf[idx] = pick(blueR, clamp(v, 0, 1), dither);
    }
  }

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 116 ? outD : outM;
      }
    }
  }

  function disk(cx0, cy0, r, col) {
    const ri = Math.ceil(r);
    for (let j = -ri; j <= ri; j++) {
      for (let i = -ri; i <= ri; i++) {
        if (i * i + j * j <= r * r) {
          const x = cx0 + i, y = cy0 + j;
          if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = col;
        }
      }
    }
  }
  function line(x0, y0, x1, y1, r, col) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    for (let k = 0; k <= steps; k++) {
      disk(Math.round(x0 + (x1 - x0) * k / steps), Math.round(y0 + (y1 - y0) * k / steps), r, col);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.set(sprite);
    const t = frame % 48;
    const reelIn = pulse(t, 1, 20, 27, 47);

    // Retracting/extending green hose tail + brass spray nozzle on right side
    const tipX = Math.round(138 - reelIn * 18);
    const ny = 104;
    for (let x = 108; x <= tipX; x++) {
      for (let j = -5; j <= 5; j++) {
        const y = ny + j;
        if (Math.abs(j) === 5) { data[y * size + x] = outD; continue; }
        const v = 0.58 - j * 0.08;
        data[y * size + x] = pick(x > tipX - 14 ? brassR : greenR, clamp(v, 0, 1), bayer[y & 3][x & 3] / 16);
      }
    }
    // Nozzle flare tip cap
    for (let j = -7; j <= 7; j++) {
      const y = ny + j;
      for (let x = tipX; x <= tipX + 7; x++) {
        const edge = Math.abs(j) === 7 || x === tipX || x === tipX + 7;
        data[y * size + x] = edge ? outD : pick(brassR, clamp(0.76 - j * 0.06, 0, 1), bayer[y & 3][x & 3] / 16);
      }
    }

    // Rotating front crank arm & grip knob on blue spool
    const ang = Math.PI * (1.25 + reelIn * 2.0);
    const hx = Math.round(fCx + Math.cos(ang) * 24);
    const hy = Math.round(fCy + Math.sin(ang) * 26);
    line(fCx, fCy, hx, hy, 5.5, outD);
    line(fCx, fCy, hx, hy, 3.6, steelR[3]);
    line(fCx - 1, fCy - 1, hx - 1, hy - 1, 1.1, steelR[6]);
    disk(fCx, fCy, 7, outD);
    disk(fCx, fCy, 5, blueR[3]);
    disk(fCx - 1, fCy - 1, 2, steelR[6]);
    // Crank handle knob
    disk(hx, hy, 8.5, outD);
    disk(hx, hy, 6.5, steelR[2]);
    disk(hx - 1, hy - 1, 4.0, steelR[4]);
    disk(hx - 2, hy - 2, 1.8, steelR[6]);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return hosereel_hi;
}
]);
