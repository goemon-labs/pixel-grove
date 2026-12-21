window.pixelBatch("2141-hi",[
function(){
const sailplane_hi = (() => {
  // グライダー　12fps・48コマ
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

  const whiteRamp = [hex("#384066"), hex("#65769e"), hex("#9cb2d6"), hex("#cde0f5"), hex("#ebf4ff"), hex("#ffffff")];
  const redRamp = [hex("#661228"), hex("#b51833"), hex("#f03743"), hex("#ff8882")];
  const glassRamp = [hex("#11295c"), hex("#1459b0"), hex("#2699f5"), hex("#82dcff"), hex("#e3f8ff")];
  const outD = hex("#1b1933"), outM = hex("#454e75");

  function rasterPoly(pts, targetOcc, targetBuf, shadeFn) {
    let minX = size, maxX = 0, minY = size, maxY = 0;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    minX = Math.max(6, Math.floor(minX)); maxX = Math.min(size - 7, Math.ceil(maxX));
    minY = Math.max(6, Math.floor(minY)); maxY = Math.min(size - 7, Math.ceil(maxY));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi + 1e-6) + xi)) inside = !inside;
        }
        if (!inside) continue;
        const idx = y * size + x;
        targetOcc[idx] = 1;
        targetBuf[idx] = shadeFn(x, y);
      }
    }
  }

  function makeOutlined(occ, buf) {
    const out = new Uint32Array(size * size);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (occ[i]) out[i] = buf[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          out[i] = y > 90 ? outD : outM;
        }
      }
    }
    return out;
  }

  // 1. Far swept wing extending upward-left from fuselage root
  const bwOcc = new Uint8Array(size * size), bwBuf = new Uint32Array(size * size);
  rasterPoly([[74, 80], [92, 74], [52, 25], [39, 32]], bwOcc, bwBuf, (x, y) => {
    const d = bayer[y & 3][x & 3] / 16 - 0.5;
    if (y < 38) return redRamp[clamp(Math.floor((0.75 - (x - 39) * 0.015) * 3 + d * 0.3), 0, 3)];
    return whiteRamp[clamp(Math.floor((0.78 - (y - 38) * 0.008) * 5 + d * 0.3), 1, 5)];
  });
  const backWing = makeOutlined(bwOcc, bwBuf);

  // 2. Sleek slender fiberglass fuselage + tall T-tail stabilizer + blue nose canopy
  const hullOcc = new Uint8Array(size * size), hullBuf = new Uint32Array(size * size);
  // T-tail horizontal stabilizer bar + vertical red/white fin
  rasterPoly([[16, 46], [42, 46], [44, 52], [20, 54]], hullOcc, hullBuf, (x, y) => redRamp[y < 49 ? 2 : 1]);
  rasterPoly([[22, 52], [38, 52], [44, 80], [28, 86]], hullOcc, hullBuf, (x, y) => {
    const d = bayer[y & 3][x & 3] / 16 - 0.5;
    return whiteRamp[clamp(Math.floor((0.86 - (y - 52) * 0.012) * 5 + d * 0.3), 1, 5)];
  });
  // Sleek aerodynamic white fuselage needle body (left x=28 -> nose tip x=144)
  for (let y = 64; y <= 114; y++) {
    for (let x = 24; x <= 146; x++) {
      // Slightly pitched downward nose glide angle
      const t = (x - 26) / 120; // 0=tail, 1=nose
      const cy = 83 + t * 18;
      const hw = t < 0.45 ? 4.2 + t * 10 : t < 0.85 ? 8.7 + Math.sin((t - 0.45) / 0.40 * Math.PI) * 5.2 : 8.7 * Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.85) / 0.15, 2)));
      if (Math.abs(y - cy) > hw) continue;
      const yn = (y - cy) / hw;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      hullOcc[y * size + x] = 1;
      // Glossy cobalt-blue pilot canopy glass bubble along forward upper fuselage!
      if (t > 0.60 && t < 0.88 && yn < 0.12) {
        const gt = (t - 0.60) / 0.28;
        const streak = gt > 0.25 && gt < 0.55 && yn < -0.25 ? 0.45 : 0;
        hullBuf[y * size + x] = glassRamp[clamp(Math.floor((0.42 - yn * 0.3 + streak) * 4 + d * 0.3), 0, 4)];
      } else {
        let v = 0.88 - yn * 0.42;
        if (yn > 0.45) v -= 0.14;
        hullBuf[y * size + x] = whiteRamp[clamp(Math.floor(clamp(v, 0, 1) * 5 + d * 0.3), 0, 5)];
      }
    }
  }
  const hull = makeOutlined(hullOcc, hullBuf);

  // 3. Near swept main wing curving downward-left with crimson wingtip!
  const fwOcc = new Uint8Array(size * size), fwBuf = new Uint32Array(size * size);
  rasterPoly([[72, 86], [96, 86], [56, 134], [38, 128]], fwOcc, fwBuf, (x, y) => {
    const d = bayer[y & 3][x & 3] / 16 - 0.5;
    if (y > 120) return redRamp[clamp(Math.floor((0.80 - (y - 120) * 0.04) * 3 + d * 0.3), 0, 3)];
    return whiteRamp[clamp(Math.floor((0.94 - (y - 86) * 0.008 - (x - 56) * 0.004) * 5 + d * 0.3), 2, 5)];
  });
  const frontWing = makeOutlined(fwOcc, fwBuf);

  function blitTilt(src, pivX, pivY, ang, dyOff) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = 12; y < size - 12; y++) {
      const dy = y - dyOff - pivY;
      const row = y * size;
      for (let x = 12; x < size - 12; x++) {
        const dx = x - pivX;
        const sx = Math.round(pivX + dx * ca + dy * sa);
        const sy = Math.round(pivY - dx * sa + dy * ca);
        if (sx >= 6 && sx < size - 6 && sy >= 6 && sy < size - 6) {
          const c = src[sy * size + sx];
          if (c) data[row + x] = c;
        }
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;
    const roll = Math.sin(t * Math.PI / 24);
    const rise = Math.round(-4.0 * roll);

    // Subtle soaring roll banking both wings smoothly around fuselage root
    blitTilt(backWing, 82, 78, -0.07 * roll, rise);
    for (let y = 14; y < size - 14; y++) {
      const ty = y + rise;
      if (ty < 4 || ty >= size - 4) continue;
      const sRow = y * size, dRow = ty * size;
      for (let x = 14; x < size - 14; x++) {
        const c = hull[sRow + x];
        if (c) data[dRow + x] = c;
      }
    }
    blitTilt(frontWing, 84, 86, 0.14 * roll, rise);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return sailplane_hi;
},
function(){
const paddlesteamer_hi = (() => {
  // 外輪船　12fps・48コマ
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

  const hullRed = [hex("#4d0d22"), hex("#87142b"), hex("#c72235"), hex("#f24449"), hex("#ff8885")];
  const whiteRamp = [hex("#3e476e"), hex("#7889b0"), hex("#b5c8e3"), hex("#e3eefc"), hex("#ffffff")];
  const ironRamp = [hex("#161529"), hex("#2b2c47"), hex("#4c5175"), hex("#7c87ab"), hex("#b8c4db")];
  const glassBlue = [hex("#12265c"), hex("#1459a8"), hex("#3fa8f5")];
  const goldRamp = [hex("#7a3c12"), hex("#d98b18"), hex("#ffd447"), hex("#fff5b8")];
  const outD = hex("#181326"), outM = hex("#362b47");

  const occ = new Uint8Array(size * size);
  const baseBuf = new Uint32Array(size * size);

  function setPx(x, y, col) {
    if (x < 6 || x >= size - 6 || y < 6 || y >= size - 6) return;
    const i = y * size + x;
    occ[i] = 1;
    baseBuf[i] = col;
  }

  // 1. Two tall paired black smokestacks with red decorative bands & flared crowns
  for (const sx of [56, 86]) {
    for (let y = 24; y <= 60; y++) {
      const crown = y < 32 ? 12 - (y - 24) * 0.25 : 9;
      for (let dx = -Math.ceil(crown); dx <= Math.ceil(crown); dx++) {
        const un = dx / crown;
        const nz = Math.sqrt(Math.max(0.05, 1 - un * un));
        if (y >= 42 && y <= 50) {
          setPx(sx + dx, y, hullRed[clamp(Math.floor((0.4 + (-un * 0.3 + nz * 0.4)) * 4), 0, 4)]);
        } else {
          setPx(sx + dx, y, ironRamp[clamp(Math.floor((0.2 + (-un * 0.3 + nz * 0.45)) * 4), 0, 4)]);
        }
      }
    }
  }

  // 2. Upper passenger cabin deck (y=60..82, x=40..120)
  for (let y = 60; y <= 82; y++) {
    for (let x = 40; x <= 120; x++) {
      if (y <= 64) {
        setPx(x, y, hullRed[y <= 61 ? 3 : 1]); // crimson roof overhang
      } else if (y >= 67 && y <= 76 && ((x - 45) % 12 < 7) && x < 114) {
        setPx(x, y, glassBlue[y < 71 ? 2 : 0]);
      } else {
        setPx(x, y, whiteRamp[y > 79 ? 2 : 4]);
      }
    }
  }

  // 3. Lower broader passenger deck cabin & colonnade railings (y=83..108, x=30..128)
  for (let y = 83; y <= 108; y++) {
    for (let x = 30; x <= 128; x++) {
      if (y <= 87) {
        setPx(x, y, hullRed[y <= 84 ? 3 : 1]);
      } else if (y >= 90 && y <= 100 && ((x - 36) % 12 < 7) && x < 122) {
        setPx(x, y, glassBlue[y < 94 ? 2 : 0]);
      } else {
        setPx(x, y, whiteRamp[y > 105 ? 2 : 4]);
      }
    }
  }

  // 4. Curved classic crimson paddlewheeler hull right-facing bow (y=108..136, x=20..146)
  for (let y = 108; y <= 136; y++) {
    const t = (y - 108) / 28;
    const xL = 20 + Math.pow(t, 1.35) * 14;
    const xR = 145 - Math.pow(t, 1.15) * 20;
    for (let x = Math.round(xL); x <= Math.round(xR); x++) {
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      if (y <= 114) {
        setPx(x, y, whiteRamp[y <= 111 ? 4 : 2]); // bright white deck gunwale stripe
      } else {
        let v = 0.62 - t * 0.44 - Math.max(0, x - 110) * 0.008;
        if (x > xR - 8 && y > 114 && y < 122) v += 0.25;
        setPx(x, y, hullRed[clamp(Math.floor(clamp(v, 0, 1) * 4 + d * 0.3), 0, 4)]);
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
        sprite[i] = y > 106 ? outD : outM;
      }
    }
  }

  const wCx = 74, wCy = 114, wR = 25;

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;
    const wave = Math.sin(t * Math.PI / 24);
    const dyOff = Math.round(wave * 3.0);
    const tiltA = -0.032 * wave;
    const ca = Math.cos(tiltA), sa = Math.sin(tiltA);

    // Draw gently bobbing & pitching hull
    for (let y = 16; y < size - 12; y++) {
      const dy = y - dyOff - 84;
      const row = y * size;
      for (let x = 12; x < size - 12; x++) {
        const dx = x - 82;
        const sx = Math.round(82 + dx * ca + dy * sa);
        const sy = Math.round(84 - dx * sa + dy * ca);
        if (sx >= 6 && sx < size - 6 && sy >= 6 && sy < size - 6) {
          const c = sprite[sy * size + sx];
          if (c) data[row + x] = c;
        }
      }
    }

    // Rotating crimson wooden paddlewheel + spokes + golden center hub + dark wheel rim
    const rot = t * Math.PI / 24;
    const cyW = wCy + dyOff;
    for (let j = -wR - 2; j <= wR + 2; j++) {
      const py = cyW + j;
      if (py < 4 || py >= size - 4) continue;
      const row = py * size;
      for (let i = -wR - 2; i <= wR + 2; i++) {
        const rr = Math.hypot(i, j);
        if (rr > wR + 2) continue;
        const px = wCx + i;
        if (rr > wR) {
          data[row + px] = outD;
        } else if (rr > wR - 4.5) {
          // Outer wheel rim
          data[row + px] = j < -8 ? hullRed[4] : j > 10 ? hullRed[0] : hullRed[2];
        } else if (rr <= 6.5) {
          // Brass axle hub
          data[row + px] = rr > 5.2 ? outD : (i < 0 && j < 0 ? goldRamp[3] : goldRamp[1]);
        } else {
          // 8 rotating red wooden paddle spokes & outer float blades
          const ang = Math.atan2(j, i) - rot;
          const sp = Math.abs(Math.sin(ang * 4));
          if (sp < 0.22) {
            data[row + px] = rr > wR - 10 ? hullRed[3] : hullRed[1];
          } else if (rr > wR - 8 && Math.abs(Math.sin(ang * 4)) < 0.45) {
            data[row + px] = hullRed[4];
          } else if (rr < wR - 4.5) {
            // Hollow dark wheel well interior
            data[row + px] = ironRamp[0];
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return paddlesteamer_hi;
},
function(){
const bumpercar_hi = (() => {
  // バンパーカー　12fps・36コマ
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

  const yellowRamp = [hex("#662d14"), hex("#a85814"), hex("#e38b16"), hex("#ffc424"), hex("#ffe86b"), hex("#fffbd4")];
  const redRamp = [hex("#5c0f24"), hex("#a6162e"), hex("#eb3440"), hex("#ff8885")];
  const tireRamp = [hex("#161526"), hex("#282940"), hex("#444969"), hex("#727ea3"), hex("#b0bfd9")];
  const steelRamp = [hex("#3a4166"), hex("#7c8db5"), hex("#c7d9f2"), hex("#ffffff")];
  const outD = hex("#181326"), outM = hex("#453226");

  // 1. Pre-render flexible rear silver power collector pole + contact brush shoe
  const poleOcc = new Uint8Array(size * size), poleBuf = new Uint32Array(size * size);
  for (let y = 20; y <= 88; y++) {
    const t = (y - 24) / 64;
    const cxP = 28 + t * 20;
    for (let x = Math.round(cxP - 12); x <= Math.round(cxP + 12); x++) {
      // Top contact shoe disk/bar (y=20..28)
      if (y <= 28 && Math.abs(x - 32) <= 11) {
        poleOcc[y * size + x] = 1;
        poleBuf[y * size + x] = tireRamp[y < 24 ? 3 : 1];
      } else if (y > 28 && Math.abs(x - cxP) <= 2.3) {
        poleOcc[y * size + x] = 1;
        poleBuf[y * size + x] = steelRamp[x < cxP ? 3 : 1];
      }
    }
  }
  const poleOut = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (poleOcc[i]) poleOut[i] = poleBuf[i];
      else if (poleOcc[i - 1] || poleOcc[i + 1] || poleOcc[i - size] || poleOcc[i + size]) poleOut[i] = outD;
    }
  }

  // 2. Pre-render cute right-facing yellow bumper car body with thick black rubber tire skirt
  const carOcc = new Uint8Array(size * size), carBuf = new Uint32Array(size * size);
  function setCar(x, y, col) {
    if (x < 6 || x >= size - 6 || y < 6 || y >= size - 6) return;
    const i = y * size + x;
    carOcc[i] = 1;
    carBuf[i] = col;
  }

  // Low padded burgundy driver seat back (behind open cockpit) + angled steering column
  for (let y = 58; y <= 84; y++) {
    for (let x = 48; x <= 74; x++) {
      const dx = x - 62, dy = y - 70;
      if (Math.hypot(dx / 12, dy / 14) <= 1.0) {
        setCar(x, y, redRamp[dx < -2 && dy < -2 ? 2 : 0]);
      }
    }
  }
  // Angled steering wheel & shaft on right edge of cockpit
  for (let s = 0; s <= 18; s++) {
    const px = Math.round(92 - s * 0.5), py = Math.round(84 - s * 0.9);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) setCar(px + dx, py + dy, tireRamp[1]);
    }
  }
  for (let j = -7; j <= 7; j++) {
    for (let i = -3; i <= 3; i++) {
      if (Math.hypot(i / 3, j / 7) <= 1.0) setCar(82 + i, 68 + j, tireRamp[j < 0 ? 3 : 0]);
    }
  }

  // Bright yellow rounded bumper car enameled shell (x=28..134, y=72..108)
  for (let y = 66; y <= 108; y++) {
    for (let x = 28; x <= 136; x++) {
      // Rear rounded headrest fin + front swooping rounded hood nose
      const inRear = x >= 28 && x <= 76 && y >= 72 && y <= 106;
      const inHood = x >= 76 && x <= 136 && y >= 82 && y <= 106;
      if (!inRear && !inHood) continue;
      if (inRear && x < 54 && Math.hypot((x - 54) / 26, (y - 98) / 26) > 1.0) continue;
      if (inHood && x > 104 && Math.hypot((x - 104) / 32, (y - 102) / 22) > 1.0) continue;

      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      let lum = 0.72 - (y - 72) * 0.014 - Math.max(0, x - 110) * 0.01;
      if (y <= 78 || (x > 96 && y <= 88)) lum = 0.92;
      // Red decorative racing stripe on rear side tail
      if (x >= 32 && x <= 68 && y >= 94 && y <= 101) {
        setCar(x, y, redRamp[y < 97 ? 2 : 1]);
        continue;
      }
      setCar(x, y, yellowRamp[clamp(Math.floor(clamp(lum, 0, 1) * 5 + d * 0.3), 0, 5)]);
    }
  }

  // Small gleaming headlight on front right hood nose
  for (let j = -5; j <= 6; j++) {
    for (let i = -3; i <= 3; i++) {
      if (Math.hypot(i / 3.2, j / 5.5) <= 1.0) {
        setCar(132 + i, 94 + j, j < 0 ? yellowRamp[5] : yellowRamp[3]);
      }
    }
  }

  // Thick black matte rubber surround bumper tire skirt (x=22..140, y=104..132)
  for (let y = 104; y <= 132; y++) {
    for (let x = 22; x <= 140; x++) {
      const dxC = x < 34 ? 34 - x : x > 128 ? x - 128 : 0;
      const dyC = y < 114 ? 114 - y : y > 122 ? y - 122 : 0;
      if (dxC && dyC && Math.hypot(dxC, dyC) > 10.5) continue;
      // Slight rounded bottom wheel humps peeking below tire skirt
      if (y > 128 && x > 56 && x < 104) continue;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      let lum = y <= 112 ? 0.56 - (x > 100 ? 0.14 : 0) : y >= 122 ? 0.14 : 0.34;
      if (y >= 109 && y <= 111 && x > 32 && x < 126) lum = 0.85; // bright rubber rim gloss
      setCar(x, y, tireRamp[clamp(Math.floor(clamp(lum, 0, 1) * 4 + d * 0.3), 0, 4)]);
    }
  }

  const carOut = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (carOcc[i]) carOut[i] = carBuf[i];
      else if (carOcc[i - 1] || carOcc[i + 1] || carOcc[i - size] || carOcc[i + size]) {
        carOut[i] = y > 102 ? outD : outM;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 36;
    const dash = pulse(t, 2, 10, 11, 16);
    const rebound = pulse(t, 12, 16, 17, 26);
    const dxOff = Math.round(7.0 * dash - 2.5 * rebound);

    // 1. Flexible lagging rear power collector pole whips subtly backward/forward!
    const pivX = 48, pivY = 86;
    const pAng = 0.16 * (rebound - dash);
    const ca = Math.cos(pAng), sa = Math.sin(pAng);
    for (let y = 16; y <= 92; y++) {
      const dy = y - pivY;
      const row = y * size;
      for (let x = 10; x <= 74; x++) {
        const dx = x - dxOff - pivX;
        const sx = Math.round(pivX + dx * ca + dy * sa);
        const sy = Math.round(pivY - dx * sa + dy * ca);
        if (sx >= 6 && sx < size - 6 && sy >= 6 && sy < size - 6) {
          const c = poleOut[sy * size + sx];
          if (c) data[row + x] = c;
        }
      }
    }

    // 2. Bumper car with subtle impact squash & bounce!
    const sxScale = 1 - 0.05 * pulse(t, 9, 11, 12, 15);
    const syScale = 1 - 0.08 * rebound;
    const ancX = 80, ancY = 130;
    for (let y = 50; y <= 140; y++) {
      const sy = Math.round(ancY + (y - ancY) / syScale);
      if (sy < 0 || sy >= size) continue;
      const sRow = sy * size, dRow = y * size;
      for (let x = 10; x < size - 6; x++) {
        const sx = Math.round(ancX + (x - dxOff - ancX) / sxScale);
        if (sx >= 0 && sx < size) {
          const c = carOut[sRow + sx];
          if (c) data[dRow + x] = c;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return bumpercar_hi;
},
function(){
const palletjack_hi = (() => {
  // ハンドリフト　12fps・48コマ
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

  const yellowRamp = [hex("#5c2814"), hex("#9e4a14"), hex("#db8116"), hex("#ffc124"), hex("#ffe66b"), hex("#fffbd4")];
  const ironRamp = [hex("#161529"), hex("#2b2d4a"), hex("#4a5178"), hex("#7886ab"), hex("#b5c6e0")];
  const steelRamp = [hex("#384066"), hex("#6f80ab"), hex("#b4c9e6"), hex("#ffffff")];
  const outD = hex("#181326"), outM = hex("#3b2824");

  function drawLine(occ, buf, x0, y0, x1, y1, r, ramp) {
    const len = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let s = 0; s <= len; s++) {
      const px = x0 + (x1 - x0) * s / len;
      const py = y0 + (y1 - y0) * s / len;
      for (let j = -Math.ceil(r); j <= Math.ceil(r); j++) {
        for (let i = -Math.ceil(r); i <= Math.ceil(r); i++) {
          if (Math.hypot(i, j) > r) continue;
          const tx = Math.round(px + i), ty = Math.round(py + j);
          if (tx < 6 || tx >= size - 6 || ty < 6 || ty >= size - 6) continue;
          occ[ty * size + tx] = 1;
          buf[ty * size + tx] = ramp[clamp(Math.floor((0.55 - j * 0.14 - i * 0.08) * (ramp.length - 1)), 0, ramp.length - 1)];
        }
      }
    }
  }

  function makeOutlined(occ, buf) {
    const out = new Uint32Array(size * size);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (occ[i]) out[i] = buf[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          out[i] = outD;
        }
      }
    }
    return out;
  }

  // 1. Static undercarriage wheels & hydraulic rear strut base
  const baseOcc = new Uint8Array(size * size), baseBuf = new Uint32Array(size * size);
  // Rear large steering wheel at (46, 118)
  for (let j = -14; j <= 14; j++) {
    for (let i = -14; i <= 14; i++) {
      const r = Math.hypot(i, j);
      if (r <= 14) {
        baseOcc[(118 + j) * size + (46 + i)] = 1;
        baseBuf[(118 + j) * size + (46 + i)] = r < 5.5 ? steelRamp[i < 0 && j < 0 ? 3 : 1] : ironRamp[r > 10 ? 0 : 1];
      }
    }
  }
  // Right small dual front roller wheels at (124, 125)
  for (let j = -7; j <= 7; j++) {
    for (let i = -7; i <= 7; i++) {
      const r = Math.hypot(i, j);
      if (r <= 7) {
        baseOcc[(125 + j) * size + (124 + i)] = 1;
        baseBuf[(125 + j) * size + (124 + i)] = r < 2.8 ? steelRamp[2] : ironRamp[1];
      }
    }
  }
  // Horizontal dark linkage bar connecting rear frame to front roller
  drawLine(baseOcc, baseBuf, 46, 114, 124, 122, 3.2, ironRamp);
  const baseSprite = makeOutlined(baseOcc, baseBuf);

  // 2. Pivoting black D-loop steering handle (pivoting at 46, 102)
  const hOcc = new Uint8Array(size * size), hBuf = new Uint32Array(size * size);
  drawLine(hOcc, hBuf, 46, 102, 34, 46, 4.2, ironRamp);
  // Top ergonomic D-loop hand grip ring at (34, 34)
  for (let j = -15; j <= 15; j++) {
    for (let i = -16; i <= 16; i++) {
      const d = Math.hypot(i / 15, j / 13);
      if (d >= 0.65 && d <= 1.0) {
        hOcc[(36 + j) * size + (32 + i)] = 1;
        hBuf[(36 + j) * size + (32 + i)] = ironRamp[j < -4 ? 3 : j > 6 ? 0 : 1];
      }
    }
  }
  const gripSprite = makeOutlined(hOcc, hBuf);

  // 3. Lifting bright safety-yellow dual steel forks + vertical hydraulic housing apron
  const fOcc = new Uint8Array(size * size), fBuf = new Uint32Array(size * size);
  // Upright yellow apron housing behind pump (x=42..62, y=72..114)
  for (let y = 74; y <= 114; y++) {
    for (let x = 44; x <= 68; x++) {
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      const lum = clamp(0.75 - (x - 44) * 0.015 - (y - 74) * 0.008, 0.2, 0.96);
      fOcc[y * size + x] = 1;
      fBuf[y * size + x] = yellowRamp[clamp(Math.floor(lum * 5 + d * 0.3), 0, 5)];
    }
  }
  // Rear fork blade (slightly higher/back for crisp 3/4 depth!)
  for (let y = 92; y <= 104; y++) {
    for (let x = 66; x <= 140; x++) {
      const lum = y < 96 ? 0.62 : 0.36;
      fOcc[y * size + x] = 1;
      fBuf[y * size + x] = yellowRamp[clamp(Math.floor(lum * 5), 0, 4)];
    }
  }
  // Front long main fork blade extending right
  for (let y = 104; y <= 117; y++) {
    for (let x = 58; x <= 144; x++) {
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      let lum = y <= 108 ? 0.88 : y >= 114 ? 0.28 : 0.56;
      if (x > 136) lum -= 0.14;
      fOcc[y * size + x] = 1;
      fBuf[y * size + x] = yellowRamp[clamp(Math.floor(lum * 5 + d * 0.3), 0, 5)];
    }
  }
  const forkSprite = makeOutlined(fOcc, fBuf);

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;
    const pumpDown = pulse(t, 3, 16, 18, 26);
    const liftY = Math.round(12 * pulse(t, 8, 20, 30, 42));

    // 1. Undercarriage wheels
    data.set(baseSprite);

    // 2. Pivoting black D-loop handle pumping downward left
    const pivX = 46, pivY = 102;
    const ang = -0.25 * pumpDown;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = 12; y <= 114; y++) {
      const dy = y - pivY;
      const row = y * size;
      for (let x = 8; x <= 74; x++) {
        const dx = x - pivX;
        const sx = Math.round(pivX + dx * ca + dy * sa);
        const sy = Math.round(pivY - dx * sa + dy * ca);
        if (sx >= 6 && sx < size - 6 && sy >= 6 && sy < size - 6) {
          const c = gripSprite[sy * size + sx];
          if (c) data[row + x] = c;
        }
      }
    }

    // 3. Yellow hydraulic steel forks lifting smoothly upward
    for (let y = 66; y <= 124; y++) {
      const ty = y - liftY;
      if (ty < 6 || ty >= size - 6) continue;
      const sRow = y * size, dRow = ty * size;
      for (let x = 38; x <= 148; x++) {
        const c = forkSprite[sRow + x];
        if (c) data[dRow + x] = c;
      }
    }

    // 4. Shiny vertical steel hydraulic cylinder piston cap fixed on pivot base
    for (let y = 96; y <= 112; y++) {
      for (let x = 40; x <= 52; x++) {
        const rr = Math.hypot(x - 46, y - 104);
        if (rr <= 7.5) {
          data[y * size + x] = rr > 6.2 ? outD : (x < 45 && y < 103 ? steelRamp[3] : steelRamp[1]);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return palletjack_hi;
},
function(){
const planetaryrover_hi = (() => {
  // 惑星探査車　12fps・40コマ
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

  const goldRamp = [hex("#592a14"), hex("#8f4b14"), hex("#c77816"), hex("#f0ab24"), hex("#ffd44f"), hex("#fff2a8")];
  const steelRamp = [hex("#1f2036"), hex("#3a4166"), hex("#65769e"), hex("#9cb2d6"), hex("#dceaf7"), hex("#ffffff")];
  const lensRamp = [hex("#11265c"), hex("#1462b8"), hex("#3ab5ff"), hex("#d4f7ff")];
  const redBeacon = hex("#f33743"), tealLight = hex("#1adac3");
  const outD = hex("#181326"), outM = hex("#3e2f42");

  const occ = new Uint8Array(size * size);
  const baseBuf = new Uint32Array(size * size);

  function setPx(x, y, col) {
    if (x < 6 || x >= size - 6 || y < 6 || y >= size - 6) return;
    const i = y * size + x;
    occ[i] = 1;
    baseBuf[i] = col;
  }
  function drawBar(targetOcc, targetBuf, x0, y0, x1, y1, r, ramp) {
    const len = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let s = 0; s <= len; s++) {
      const px = x0 + (x1 - x0) * s / len;
      const py = y0 + (y1 - y0) * s / len;
      for (let j = -r; j <= r; j++) {
        for (let i = -r; i <= r; i++) {
          if (Math.hypot(i, j) > r + 0.2) continue;
          const tx = Math.round(px + i), ty = Math.round(py + j);
          if (tx < 6 || tx >= size - 6 || ty < 6 || ty >= size - 6) continue;
          targetOcc[ty * size + tx] = 1;
          targetBuf[ty * size + tx] = ramp[j < 0 ? 3 : j > 0 ? 1 : 2];
        }
      }
    }
  }

  // 1. Rear vertical red sensor mast & silver solar radiator panel + camera mast post
  drawBar(occ, baseBuf, 34, 42, 34, 72, 2.5, steelRamp);
  for (let j = -6; j <= 6; j++) {
    for (let i = -6; i <= 6; i++) {
      if (Math.hypot(i, j) <= 5.5) setPx(34 + i, 38 + j, j < -1 ? goldRamp[4] : redBeacon);
    }
  }
  // White radiator deck dish housing
  for (let y = 58; y <= 72; y++) {
    for (let x = 44; x <= 74; x++) setPx(x, y, steelRamp[y < 62 ? 4 : 2]);
  }
  // Tall camera mast pole (x=108, y=38..72)
  drawBar(occ, baseBuf, 108, 38, 108, 74, 3.2, steelRamp);

  // 2. Flat boxy crinkled gold-foil main body chassis (x=24..132, y=70..98)
  for (let y = 70; y <= 98; y++) {
    for (let x = 24; x <= 132; x++) {
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      // Subtle crinkled MLI gold thermal foil facets!
      const crinkle = Math.sin(x * 0.25 + y * 0.35) * 0.08 + Math.cos(x * 0.14 - y * 0.42) * 0.07;
      let lum = 0.62 - (y - 70) * 0.015 + crinkle;
      if (y <= 73) lum = 0.90;
      if (y >= 95) lum = 0.22;
      // Dark telemetry instrument vent box on front right side
      if (x >= 106 && x <= 126 && y >= 76 && y <= 90) {
        setPx(x, y, (y >= 80 && y <= 84 && x >= 110 && x <= 122) ? tealLight : steelRamp[1]);
        continue;
      }
      setPx(x, y, goldRamp[clamp(Math.floor(clamp(lum, 0, 1) * 5 + d * 0.35), 0, 5)]);
    }
  }

  // Rear & middle static articulated suspension struts down to wheels
  drawBar(occ, baseBuf, 54, 96, 36, 120, 3.0, steelRamp);
  drawBar(occ, baseBuf, 54, 96, 78, 120, 3.0, steelRamp);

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

  // Pre-render golden binocular stereo camera head (w=52, h=24)
  const camW = 54, camH = 26;
  const camBuf = new Uint32Array(camW * camH);
  for (let j = 0; j < camH; j++) {
    for (let i = 0; i < camW; i++) {
      const edge = i < 2 || i >= camW - 2 || j < 2 || j >= camH - 2;
      if (edge) { camBuf[j * camW + i] = outD; continue; }
      const d1 = Math.hypot(i - 18, j - 13);
      const d2 = Math.hypot(i - 38, j - 13);
      if (d1 <= 8.5 || d2 <= 8.5) {
        const dd = Math.min(d1, d2);
        const cxL = d1 <= d2 ? 18 : 38;
        if (dd > 6.5) camBuf[j * camW + i] = steelRamp[1];
        else camBuf[j * camW + i] = (i < cxL - 1 && j < 11) ? lensRamp[3] : lensRamp[dd < 3.5 ? 2 : 0];
      } else {
        const lum = j < 6 ? 4 : j > 20 ? 1 : 3;
        camBuf[j * camW + i] = goldRamp[lum];
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function drawWheel(wx, wy, rot) {
    const r = 17;
    for (let j = -r - 2; j <= r + 2; j++) {
      const py = wy + j;
      if (py < 4 || py >= size - 4) continue;
      const row = py * size;
      for (let i = -r - 2; i <= r + 2; i++) {
        const rr = Math.hypot(i, j);
        if (rr > r + 1.5) continue;
        const px = wx + i;
        if (rr > r) data[row + px] = outD;
        else if (rr > r - 5) {
          // Dark metal tire with rotating outer traction grouser treads
          const ang = Math.atan2(j, i) - rot;
          const tread = Math.sin(ang * 10) > 0.3;
          data[row + px] = tread ? steelRamp[2] : steelRamp[1];
        } else if (rr <= 5.5) {
          data[row + px] = i < 0 && j < 0 ? steelRamp[4] : steelRamp[2];
        } else {
          // Rotating spoke hub rim
          const ang = Math.atan2(j, i) - rot;
          data[row + px] = Math.abs(Math.sin(ang * 3)) < 0.25 ? steelRamp[3] : steelRamp[0];
        }
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 40;
    const bump = pulse(t, 5, 15, 18, 29);
    const dyFront = -Math.round(10 * bump);
    const dyBody = Math.round(dyFront / 3);
    const rot = t * Math.PI / 20;

    // 1. Articulated front rocker-bogie leg swinging up with front wheel
    const x0 = 96, y0 = 96 + dyBody, x1 = 126, y1 = 120 + dyFront;
    const len = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let s = 0; s <= len; s++) {
      const px = Math.round(x0 + (x1 - x0) * s / len);
      const py = Math.round(y0 + (y1 - y0) * s / len);
      for (let j = -4; j <= 4; j++) {
        for (let i = -4; i <= 4; i++) {
          const d = Math.hypot(i, j);
          if (d <= 4.2) data[(py + j) * size + (px + i)] = d > 2.8 ? outD : (j < 0 ? steelRamp[3] : steelRamp[2]);
        }
      }
    }

    // 2. Main golden chassis & masts bobbing subtly
    for (let y = 18; y <= 130; y++) {
      const ty = y + dyBody;
      if (ty < 4 || ty >= size - 4) continue;
      const sRow = y * size, dRow = ty * size;
      for (let x = 14; x < size - 10; x++) {
        const c = sprite[sRow + x];
        if (c) data[dRow + x] = c;
      }
    }

    // 3. Nodding binocular stereo camera head on mast top (108, 38+dyBody)
    const cAng = 0.25 * pulse(t, 8, 18, 22, 36);
    const ca = Math.cos(cAng), sa = Math.sin(cAng);
    const px = 108, py = 36 + dyBody;
    for (let j = -20; j <= 20; j++) {
      for (let i = -30; i <= 30; i++) {
        const sx = Math.round(i * ca + j * sa + 27);
        const sy = Math.round(-i * sa + j * ca + 13);
        if (sx >= 0 && sx < camW && sy >= 0 && sy < camH) {
          const c = camBuf[sy * camW + sx];
          if (c) data[(py + j) * size + (px + i)] = c;
        }
      }
    }

    // 4. Three spinning treaded planetary rover wheels
    drawWheel(36, 120, rot);
    drawWheel(78, 120, rot);
    drawWheel(126, 120 + dyFront, rot);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return planetaryrover_hi;
},
function(){
const glassprism_hi = (() => {
  // 三角プリズム　12fps・48コマ (100% opaque optical glass + Bayer-dithered rainbow dispersion!)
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

  const glassRamp = [
    hex("#1b4587"), hex("#2e75c9"), hex("#52b3f5"), hex("#8de0ff"),
    hex("#c7f3ff"), hex("#ebfbff"), hex("#ffffff")
  ];
  const rainbow = [
    hex("#f23847"), hex("#ff7f24"), hex("#ffd426"),
    hex("#6be655"), hex("#1cd6c9"), hex("#248cf7"), hex("#8e52e8")
  ];
  const outD = hex("#1a2442"), outM = hex("#365480");

  // 3/4 oblique prism matching glassprism_16bit:
  // Front triangle: left-bot (20, 128), top-front (62, 54), right-bot (106, 128)
  // Rear ridge top-back (106, 26), right-back-bot (144, 96)
  const A = [20, 128], B = [62, 54], C = [106, 128];
  const D = [106, 26], E = [144, 96];

  function pointInTri(px, py, p0, p1, p2) {
    const s = (p0[1] - p2[1]) * (px - p2[0]) + (p2[0] - p0[0]) * (py - p2[1]);
    const t = (p1[1] - p0[1]) * (px - p0[0]) + (p0[0] - p1[0]) * (py - p0[1]);
    const d = (p1[1] - p0[1]) * (p2[0] - p0[0]) + (p0[0] - p1[0]) * (p2[1] - p0[1]);
    if (d < 0) return s <= 0 && t <= 0 && s + t >= d;
    return s >= 0 && t >= 0 && s + t <= d;
  }

  function distSeg(px, py, p0, p1) {
    const dx = p1[0] - p0[0], dy = p1[1] - p0[1];
    const t = clamp(((px - p0[0]) * dx + (py - p0[1]) * dy) / (dx * dx + dy * dy), 0, 1);
    return Math.hypot(px - (p0[0] + dx * t), py - (p0[1] + dy * t));
  }

  const occ = new Uint8Array(size * size);
  const baseBuf = new Uint32Array(size * size);
  const frontMask = new Uint8Array(size * size);
  const slopeMask = new Uint8Array(size * size);

  for (let y = 18; y <= 140; y++) {
    for (let x = 14; x <= 150; x++) {
      const i = y * size + x;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;

      // 1. Slanted right glass side quad (B, D, E, C)
      const inSlope = pointInTri(x, y, B, D, E) || pointInTri(x, y, B, E, C);
      // 2. Left-facing glossy bevel edge (front triangle A, B, C)
      const inFront = pointInTri(x, y, A, B, C);

      if (inFront) {
        occ[i] = 1;
        frontMask[i] = 1;
        // Internal optical glass refraction gradient + crisp edge Fresnel sheen
        const ny = (y - 54) / 74;
        const dAB = distSeg(x, y, A, B);
        const dBC = distSeg(x, y, B, C);
        const dAC = distSeg(x, y, A, C);
        const minEdge = Math.min(dAB, dBC, dAC);
        let lum = 0.78 - ny * 0.28;
        // Simulated back edge refraction line visible through solid glass!
        if (Math.abs((x - 62) * 0.35 + (y - 96) * 0.25 - 6) < 3.0) lum += 0.14;
        if (minEdge < 3.2) lum = 0.96; // glowing white optical glass chamfer edges
        else if (minEdge < 7.5 && dAB < 7.5) lum += 0.12;
        baseBuf[i] = glassRamp[clamp(Math.floor(clamp(lum, 0, 1) * 6 + d * 0.32), 0, 6)];
      } else if (inSlope) {
        occ[i] = 1;
        slopeMask[i] = 1;
        const dBD = distSeg(x, y, B, D);
        const dDE = distSeg(x, y, D, E);
        const dCE = distSeg(x, y, C, E);
        const dBC = distSeg(x, y, B, C);
        const minEdge = Math.min(dBD, dDE, dCE, dBC);
        // Slightly deeper cool sky-cobalt internal reflection gradient on receding face
        const uDepth = clamp((x - 62) / 82, 0, 1);
        const vDrop = clamp((y - 26) / 102, 0, 1);
        let lum = 0.56 - uDepth * 0.34 - vDrop * 0.12;
        // Bright slanted glossy specular sheen diagonal band
        const sheen = Math.exp(-Math.pow((x - 94) + (y - 68) * 0.65, 2) / 220);
        lum += sheen * 0.38;
        if (minEdge < 2.8) lum = dBD < 2.8 || dBC < 2.8 ? 0.98 : 0.78;
        baseBuf[i] = glassRamp[clamp(Math.floor(clamp(lum, 0, 1) * 6 + d * 0.34), 0, 6)];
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
        sprite[i] = y > 96 || x > 120 ? outD : outM;
      }
    }
  }

  const frontIdx = [];
  const slopeIdx = [];
  for (let i = 0; i < size * size; i++) {
    if (frontMask[i]) frontIdx.push(i);
    if (slopeMask[i]) slopeIdx.push(i);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = frame % 48;
    const bloom = pulse(t, 2, 16, 24, 43);

    if (bloom > 0.04) {
      // Internal opaque Bayer-dithered rainbow spectrum dispersion fan spreading from entry point (48, 86) across front triangle!
      const ox = 48, oy = 86;
      const reach = 52 * bloom;
      for (let k = 0; k < frontIdx.length; k++) {
        const i = frontIdx[k];
        const x = i % size, y = (i / size) | 0;
        const dx = x - ox, dy = y - oy;
        if (dx < -4) continue;
        const dist = Math.hypot(dx, dy);
        if (dist > reach) continue;
        // Fan angle range from -0.25 (red top) to +0.85 (violet bottom)
        const ang = Math.atan2(dy, dx);
        const fNorm = (ang + 0.25) / 1.10;
        if (fNorm < 0 || fNorm > 1) continue;
        const dither = bayer[y & 3][x & 3] / 16;
        const edgeFade = Math.min(1, (reach - dist) / 12) * Math.min(1, fNorm * 6, (1 - fNorm) * 6);
        if (edgeFade * bloom > dither * 0.72 + 0.14) {
          if (dist < 10) data[i] = glassRamp[6]; // crisp white focal dispersion apex
          else {
            const ci = clamp(Math.floor(fNorm * 6.99), 0, 6);
            data[i] = rainbow[ci];
          }
        }
      }

      // Bright diagonal refracted highlight streak passing through the receding right face
      const sxCenter = 74 + bloom * 36;
      for (let k = 0; k < slopeIdx.length; k++) {
        const i = slopeIdx[k];
        const x = i % size, y = (i / size) | 0;
        const band = Math.abs((x - sxCenter) + (y - 72) * 0.42);
        if (band < 6.0) {
          const d = bayer[y & 3][x & 3] / 16;
          if (band < 2.8 || d > 0.38) {
            data[i] = band < 2.8 ? glassRamp[6] : glassRamp[5];
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return glassprism_hi;
},
function(){
const graduatedcylinder_hi = (() => {
  // メスシリンダー　12fps・40コマ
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

  const glassRamp = [hex("#29304f"), hex("#546591"), hex("#87a2cc"), hex("#bdd6f0"), hex("#e3f2ff"), hex("#ffffff")];
  const liqRamp = [hex("#113273"), hex("#145cc2"), hex("#1b94f2"), hex("#5cd1ff"), hex("#c2f4ff")];
  const markCol = hex("#262b4a");
  const outD = hex("#18162b"), outM = hex("#384266");

  const cx = 82;
  const occ = new Uint8Array(size * size);
  const baseBuf = new Uint32Array(size * size);
  const liqMask = new Uint8Array(size * size);

  function setPx(x, y, col, kind = 1) {
    if (x < 6 || x >= size - 6 || y < 6 || y >= size - 6) return;
    const i = y * size + x;
    occ[i] = kind;
    baseBuf[i] = col;
  }

  // 1. Thick flared hexagonal glass foot base (y=118..143)
  for (let y = 118; y <= 143; y++) {
    const t = (y - 118) / 25;
    const hw = y < 130 ? 22 + Math.pow(t / 0.48, 0.72) * 18 : 40 - (y - 130) * 0.4;
    for (let x = cx - 42; x <= cx + 42; x++) {
      const dx = x - cx;
      if (Math.abs(dx) > hw) continue;
      if (y > 134 && Math.hypot(dx / 40, (y - 133) / 10) > 1.02) continue;
      const un = dx / hw;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      // Faceted hexagonal glass bevel planes!
      const facet = Math.abs(un) < 0.35 ? 0.72 : un < 0 ? 0.88 : 0.42;
      let lum = facet - (y > 134 ? 0.24 : 0);
      if (y < 123) lum += 0.14;
      setPx(x, y, glassRamp[clamp(Math.floor(clamp(lum, 0, 1) * 5 + d * 0.3), 0, 5)]);
    }
  }

  // 2. Tall slender vertical glass cylinder shaft (x=63..101, y=22..120)
  for (let y = 20; y <= 122; y++) {
    // Flared pouring spout lip protruding gently toward upper-left!
    const spout = y < 30 ? (30 - y) * 0.75 : 0;
    const xL = cx - 19 - Math.round(spout);
    const xR = cx + 19 + Math.round(y < 27 ? (27 - y) * 0.35 : 0);
    for (let x = xL; x <= xR; x++) {
      const un = (x - cx) / 19;
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      // Hollow top rim ellipse (y=19..28)
      if (y < 28) {
        const inner = Math.hypot((x - cx) / 16, (y - 23) / 4.2);
        if (inner <= 1.0) {
          setPx(x, y, glassRamp[inner > 0.78 ? 5 : 1]);
          continue;
        }
        setPx(x, y, glassRamp[y < 23 ? 5 : 3]);
        continue;
      }
      // Curved glass cylinder sheen
      let lum = 0.62 - un * 0.18;
      if (Math.abs(un) > 0.74) lum = un < 0 ? 0.85 : 0.38;
      if (un > -0.58 && un < -0.34) lum = 0.98; // crisp continuous glass specular bar!
      setPx(x, y, glassRamp[clamp(Math.floor(clamp(lum, 0, 1) * 5 + d * 0.3), 0, 5)]);

      // Mark interior liquid column area (x=67..97, y=58..119)
      if (x >= cx - 15 && x <= cx + 15 && y >= 58 && y <= 119) {
        liqMask[y * size + x] = 1;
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
        sprite[i] = y > 110 || x > cx + 22 ? outD : outM;
      }
    }
  }

  // Precompute etched graduation tick marks along right cylinder wall (NO numbers!)
  const ticks = [];
  for (let y = 38; y <= 112; y += 6) {
    const major = ((y - 38) % 18 === 0);
    const len = major ? 15 : 8;
    for (let i = 0; i < len; i++) {
      ticks.push(y * size + (cx + 15 - i));
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = frame % 40;
    const wave = Math.sin(t * Math.PI / 10) * pulse(t, 0, 7, 13, 34);

    // Draw vibrant cobalt-to-cyan blue liquid column with gently undulating meniscus surface!
    for (let x = cx - 15; x <= cx + 15; x++) {
      const un = (x - cx) / 15;
      // Subtle concave meniscus curve dipping slightly in center + gentle slosh wave
      const meniscus = Math.round(74 + (1 - un * un) * 2.0 + wave * 4.5 * Math.sin(un * 1.9 + t * 0.28));
      for (let y = meniscus; y <= 119; y++) {
        const idx = y * size + x;
        if (!liqMask[idx]) continue;
        const d = bayer[y & 3][x & 3] / 16 - 0.5;
        if (y <= meniscus + 2) {
          data[idx] = y === meniscus ? liqRamp[4] : liqRamp[3];
        } else {
          // Glossy curved cylinder refraction highlight preserved right through the blue liquid!
          const depth = (y - meniscus) / 45;
          let lum = 0.52 - un * 0.22 - depth * 0.16;
          if (un > -0.58 && un < -0.34) lum = 0.96;
          data[idx] = liqRamp[clamp(Math.floor(clamp(lum, 0, 1) * 4 + d * 0.34), 0, 4)];
        }
      }
    }

    // Etched horizontal graduation tick lines drawn crisply on outer front glass
    for (let k = 0; k < ticks.length; k++) {
      data[ticks[k]] = markCol;
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return graduatedcylinder_hi;
},
function(){
const eyedropper_hi = (() => {
  // スポイト　12fps・40コマ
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

  const glassRamp = [hex("#29304f"), hex("#5c6f9c"), hex("#96b2d9"), hex("#c7dff5"), hex("#e8f4ff"), hex("#ffffff")];
  const liqRamp = [hex("#11295c"), hex("#1452ad"), hex("#1a8cf0"), hex("#5cd1ff"), hex("#baf2ff"), hex("#ffffff")];
  const redRamp = [hex("#590e22"), hex("#96132b"), hex("#cf2237"), hex("#f5454d"), hex("#ff8885"), hex("#ffd4d1")];
  const outD = hex("#18162b"), outM = hex("#3a4063");

  // Axis from lower-left tapered tip (28, 126) -> upper-right bulb center (114, 42)
  const ux = Math.SQRT1_2, uy = -Math.SQRT1_2; // pointing upper-right (+s)
  const vx = Math.SQRT1_2, vy = Math.SQRT1_2;  // perpendicular down-right (+u)
  const px0 = 84, py0 = 72; // glass-to-bulb collar junction

  const occTube = new Uint8Array(size * size);
  const tubeBuf = new Uint32Array(size * size);
  const liqMask = new Uint8Array(size * size);
  const sBuf = new Float32Array(size * size);
  const unBuf = new Float32Array(size * size);

  for (let y = 44; y < size - 16; y++) {
    for (let x = 16; x < 118; x++) {
      const rx = x - px0, ry = y - py0;
      const s = rx * ux + ry * uy; // -78 (tip) .. +12 (collar)
      const u = rx * vx + ry * vy;
      if (s < -78 || s > 10) continue;
      // Straight cylindrical tube tapering sharply near tip (s < -48)
      const w = s < -44 ? 12.0 * clamp((s + 78) / 34, 0.18, 1.0) : 12.0;
      if (Math.abs(u) <= w) {
        const i = y * size + x;
        const un = u / w;
        const d = bayer[y & 3][x & 3] / 16 - 0.5;
        let lum = 0.68 - un * 0.24;
        if (Math.abs(un) > 0.72) lum = un < 0 ? 0.86 : 0.36;
        if (un > -0.58 && un < -0.32) lum = 0.98; // crisp glossy pipette highlight streak
        occTube[i] = 1;
        tubeBuf[i] = glassRamp[clamp(Math.floor(clamp(lum, 0, 1) * 5 + d * 0.3), 0, 5)];
        // Internal hollow liquid cavity
        if (Math.abs(u) < w - 3.2 && s > -74 && s < 2) {
          liqMask[i] = 1;
          sBuf[i] = s;
          unBuf[i] = u / Math.max(1, w - 3.2);
        }
      }
    }
  }

  const tubeOut = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occTube[i]) tubeOut[i] = tubeBuf[i];
      else if (occTube[i - 1] || occTube[i + 1] || occTube[i - size] || occTube[i + size]) {
        tubeOut[i] = y > 96 ? outD : outM;
      }
    }
  }

  // Pre-render plump red rubber squeeze bulb (s = 2..56, collar flange at s=2..12)
  const bOcc = new Uint8Array(size * size);
  const bBuf = new Uint32Array(size * size);
  for (let y = 14; y < 96; y++) {
    for (let x = 68; x < size - 12; x++) {
      const rx = x - px0, ry = y - py0;
      const s = rx * ux + ry * uy;
      const u = rx * vx + ry * vy;
      if (s < 0 || s > 60) continue;
      let w;
      if (s <= 12) w = 15.5; // thick rolled rubber rim collar
      else if (s <= 20) w = 12.2; // narrow neck
      else {
        const p = (s - 20) / 40;
        w = 21.5 * Math.sin(clamp(p * 0.90 + 0.10, 0, 1) * Math.PI);
        if (p < 0.25) w = Math.max(w, 12.2 + p * 34);
      }
      if (Math.abs(u) <= w) {
        const i = y * size + x;
        const un = u / Math.max(1, w);
        const nz = Math.sqrt(Math.max(0.05, 1 - un * un));
        const d = bayer[y & 3][x & 3] / 16 - 0.5;
        let lum = 0.20 + (-un * 0.34 + nz * 0.44);
        if (s > 24 && Math.hypot(un + 0.36, (s - 40) / 14) < 0.34) lum = 0.94;
        if (s <= 12 && (s < 3 || s > 9)) lum -= 0.16;
        bOcc[i] = 1;
        bBuf[i] = redRamp[clamp(Math.floor(clamp(lum, 0, 1) * 5 + d * 0.32), 0, 5)];
      }
    }
  }
  const bulbOut = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (bOcc[i]) bulbOut[i] = bBuf[i];
      else if (bOcc[i - 1] || bOcc[i + 1] || bOcc[i - size] || bOcc[i + size]) bulbOut[i] = outD;
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  const tipX = 28, tipY = 126;

  return function(frame = 0) {
    data.fill(0);
    data.set(tubeOut);
    const t = frame % 40;
    const press = pulse(t, 2, 11, 17, 32);

    // 1. Blue liquid level receding downward toward tip when rubber bulb squeezes!
    const fillTop = -22 - press * 28;
    for (let y = 50; y < size - 20; y++) {
      const row = y * size;
      for (let x = 18; x < 110; x++) {
        const i = row + x;
        if (!liqMask[i]) continue;
        if (sBuf[i] <= fillTop) {
          const un = unBuf[i];
          const d = bayer[y & 3][x & 3] / 16 - 0.5;
          if (sBuf[i] > fillTop - 3.5) {
            data[i] = liqRamp[4]; // bright curved meniscus rim
          } else {
            let lum = 0.54 - un * 0.25;
            if (un > -0.58 && un < -0.32) lum = 0.98; // glossy highlight preserved over blue fluid
            data[i] = liqRamp[clamp(Math.floor(clamp(lum, 0, 1) * 4 + d * 0.32), 0, 4)];
          }
        }
      }
    }

    // 2. Squeezing red rubber bulb pinching slightly inward around its axis
    const sx = 1 - 0.14 * press;
    const sy = 1 - 0.10 * press;
    const bxC = 92, byC = 64;
    for (let y = 10; y < 100; y++) {
      const sySrc = Math.round(byC + (y - byC) / sy);
      if (sySrc < 0 || sySrc >= size) continue;
      const sRow = sySrc * size, dRow = y * size;
      for (let x = 62; x < size - 8; x++) {
        const sxSrc = Math.round(bxC + (x - bxC) / sx);
        if (sxSrc < 0 || sxSrc >= size) continue;
        const c = bulbOut[sRow + sxSrc];
        if (c) data[dRow + x] = c;
      }
    }

    // 3. Single glossy blue droplet swelling & falling straight down from tip!
    if (t > 6 && t < 24) {
      const fall = Math.max(0, t - 14);
      const dy = Math.round(tipY + 5 + fall * 2.2);
      const r = t < 10 ? 3 : t > 20 ? 3 : 5;
      if (dy + r < size - 4) {
        for (let j = -r - 2; j <= r; j++) {
          const py = dy + j;
          const p = (j + r + 2) / (2 * r + 2);
          const w = Math.round(r * Math.sin(clamp(p, 0, 1) * Math.PI * 0.92));
          for (let i = -w; i <= w; i++) {
            const px = tipX + i;
            const edge = Math.abs(i) === w || j === r;
            data[py * size + px] = edge ? liqRamp[0] : (i < 0 && j < 0 ? liqRamp[5] : liqRamp[2]);
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return eyedropper_hi;
},
function(){
const watermolecule_hi = (() => {
  // 水分子　12fps・36コマ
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

  const redRamp = [
    hex("#4d0d22"), hex("#80142b"), hex("#b51b33"), hex("#e32a3c"),
    hex("#ff575c"), hex("#ff918d"), hex("#ffccc7"), hex("#ffffff")
  ];
  const whiteRamp = [
    hex("#29304f"), hex("#54628c"), hex("#889ec4"), hex("#bdd1eb"),
    hex("#e3eefc"), hex("#f5f9ff"), hex("#ffffff")
  ];
  const bondRamp = [hex("#1c1d33"), hex("#475178"), hex("#879cc4"), hex("#d8e8fa")];
  const outD = hex("#1b1529"), outR = hex("#451324"), outM = hex("#4a5378");

  // Pre-render smooth shaded 3D glossy atomic spheres!
  function makeSphere(radius, ramp, outlineDark, outlineLit) {
    const pad = 2;
    const w = (radius + pad) * 2 + 1;
    const buf = new Uint32Array(w * w);
    const c = radius + pad;
    for (let j = 0; j < w; j++) {
      for (let i = 0; i < w; i++) {
        const dx = i - c, dy = j - c;
        const dist = Math.hypot(dx, dy);
        if (dist > radius + 1.4) continue;
        if (dist > radius) {
          buf[j * w + i] = (dx + dy > 0) ? outlineDark : outlineLit;
          continue;
        }
        const nx = dx / radius, ny = dy / radius;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const diff = clamp(-0.46 * nx - 0.54 * ny + 0.70 * nz, 0, 1);
        const spec = Math.pow(clamp(-0.36 * nx - 0.44 * ny + 0.82 * nz, 0, 1), 16);
        const rim = dist / radius > 0.72 && (nx + ny > 0.35) ? 0.16 : 0;
        const d = bayer[j & 3][i & 3] / 16 - 0.5;
        const lum = clamp(0.08 + diff * 0.66 + spec * 0.54 + rim, 0, 1);
        buf[j * w + i] = ramp[clamp(Math.floor(lum * (ramp.length - 1) + d * 0.34), 0, ramp.length - 1)];
      }
    }
    return { w, c, buf };
  }

  const oxygen = makeSphere(31, redRamp, outR, hex("#7d2236"));
  const hydrogen = makeSphere(21, whiteRamp, outD, outM);

  function stampSphere(sp, cx, cy) {
    const ox = Math.round(cx) - sp.c;
    const oy = Math.round(cy) - sp.c;
    for (let j = 0; j < sp.w; j++) {
      const ty = oy + j;
      if (ty < 0 || ty >= size) continue;
      const dRow = ty * size, sRow = j * sp.w;
      for (let i = 0; i < sp.w; i++) {
        const col = sp.buf[sRow + i];
        if (col) data[dRow + ox + i] = col;
      }
    }
  }

  function drawBond(x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len;
    const vx = -uy, vy = ux;
    const hw = 7.5;
    const minX = Math.max(4, Math.floor(Math.min(x0, x1) - hw - 2));
    const maxX = Math.min(size - 5, Math.ceil(Math.max(x0, x1) + hw + 2));
    const minY = Math.max(4, Math.floor(Math.min(y0, y1) - hw - 2));
    const maxY = Math.min(size - 5, Math.ceil(Math.max(y0, y1) + hw + 2));
    for (let y = minY; y <= maxY; y++) {
      const row = y * size;
      for (let x = minX; x <= maxX; x++) {
        const rx = x - x0, ry = y - y0;
        const s = rx * ux + ry * uy;
        const u = rx * vx + ry * vy;
        if (s < 0 || s > len || Math.abs(u) > hw + 1.2) continue;
        if (Math.abs(u) > hw - 0.3) {
          data[row + x] = outD;
        } else {
          const un = u / hw;
          const z = Math.sqrt(Math.max(0.05, 1 - un * un));
          const v = clamp(0.24 + (-un * 0.42 + z * 0.46), 0, 1);
          data[row + x] = bondRamp[clamp(Math.floor(v * 3.5), 0, 3)];
        }
      }
    }
  }

  const ox = 82, oy = 56;

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 36;
    const bend = Math.sin(t * Math.PI / 18);
    // Symmetric H-O-H scissoring bending vibration!
    const hxOff = 44 + bend * 4.2;
    const hy = 104 - bend * 5.8;

    drawBond(ox, oy + 6, ox - hxOff, hy);
    drawBond(ox, oy + 6, ox + hxOff, hy);
    stampSphere(oxygen, ox, oy);
    stampSphere(hydrogen, ox - hxOff, hy);
    stampSphere(hydrogen, ox + hxOff, hy);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return watermolecule_hi;
},
function(){
const resistor_hi = (() => {
  // 抵抗器　12fps・42コマ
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

  const tanRamp = [hex("#592f1a"), hex("#8c4d24"), hex("#bf7634"), hex("#e3a352"), hex("#f7ca7c"), hex("#ffebad"), hex("#fff7d9")];
  const steelRamp = [hex("#202138"), hex("#474d70"), hex("#7c8db5"), hex("#bdd4ed"), hex("#e6f2ff"), hex("#ffffff")];
  const bandBrown = [hex("#361516"), hex("#66291a"), hex("#964322"), hex("#c76832")];
  const bandBlack = [hex("#12101f"), hex("#26263d"), hex("#444763"), hex("#727999")];
  const bandRed = [hex("#590e22"), hex("#a6162e"), hex("#eb3440"), hex("#ff8885")];
  const bandGold = [hex("#663114"), hex("#bf7019"), hex("#f5b828"), hex("#ffeb85"), hex("#ffffff")];
  const outD = hex("#1b1324"), outM = hex("#472a24");

  const cx = 82, cy = 76;
  const occ = new Uint8Array(size * size);
  const baseBuf = new Uint32Array(size * size);
  const wireMask = new Uint8Array(size * size);
  const bodyMask = new Uint8Array(size * size);
  const goldMask = new Uint8Array(size * size);

  function setPx(x, y, col, kind = 1) {
    if (x < 6 || x >= size - 6 || y < 6 || y >= size - 6) return;
    const i = y * size + x;
    occ[i] = kind;
    baseBuf[i] = col;
  }

  // 1. Bent axial silver metal leads descending down on both left & right sides (x=18..146)
  for (let y = 70; y <= 112; y++) {
    for (let x = 18; x <= 146; x++) {
      const horiz = (x >= 20 && x <= 144 && y >= 71 && y <= 81);
      const legL = (x >= 18 && x <= 28 && y >= 76 && y <= 112);
      const legR = (x >= 136 && x <= 146 && y >= 76 && y <= 112);
      if (!horiz && !legL && !legR) continue;
      const i = y * size + x;
      let v = 3;
      if (horiz) {
        const un = (y - cy) / 5.0;
        v = un < -0.35 ? 5 : un < 0.2 ? 4 : un < 0.65 ? 2 : 1;
      } else {
        const lx = x < 82 ? x - 23 : x - 141;
        v = lx < -2 ? 4 : lx < 2 ? 3 : 1;
      }
      setPx(x, y, steelRamp[v], 2);
      wireMask[i] = 1;
    }
  }

  // 2. Classic peanut/barbell ceramic resistor body (x=36..128)
  for (let x = 36; x <= 128; x++) {
    const dx = Math.abs(x - cx); // 0..46
    // Rounded swollen bulbous end caps transitioning to slightly narrower waist
    let rad;
    if (dx > 34) {
      const p = (dx - 34) / 12;
      rad = 24 * Math.sqrt(Math.max(0.18, 1 - p * p * 0.82));
    } else if (dx > 20) {
      const p = (dx - 20) / 14;
      rad = 18.5 + Math.sin(p * Math.PI * 0.5) * 5.5;
    } else {
      rad = 18.5;
    }

    for (let y = Math.round(cy - rad); y <= Math.round(cy + rad); y++) {
      const dy = y - cy;
      if (Math.abs(dy) > rad) continue;
      const un = dy / rad;
      const nz = Math.sqrt(Math.max(0.05, 1 - un * un));
      const d = bayer[y & 3][x & 3] / 16 - 0.5;
      // Cylindrical ceramic lighting with crisp horizontal specular band!
      let lum = 0.26 + (-un * 0.42 + nz * 0.44);
      if (un > -0.58 && un < -0.28) lum = 0.94;
      const i = y * size + x;
      bodyMask[i] = 1;

      // Wrap 4 color-code bands around curved ceramic body: Brown, Black, Red, Gold!
      if (x >= 49 && x <= 57) {
        setPx(x, y, bandBrown[clamp(Math.floor(clamp(lum, 0, 1) * 3 + d * 0.3), 0, 3)]);
      } else if (x >= 67 && x <= 75) {
        setPx(x, y, bandBlack[clamp(Math.floor(clamp(lum, 0, 1) * 3 + d * 0.3), 0, 3)]);
      } else if (x >= 83 && x <= 91) {
        setPx(x, y, bandRed[clamp(Math.floor(clamp(lum, 0, 1) * 3 + d * 0.3), 0, 3)]);
      } else if (x >= 104 && x <= 113) {
        goldMask[i] = 1;
        setPx(x, y, bandGold[clamp(Math.floor(clamp(lum, 0, 1) * 3.8 + d * 0.3), 0, 4)]);
      } else {
        setPx(x, y, tanRamp[clamp(Math.floor(clamp(lum, 0, 1) * 6 + d * 0.34), 0, 6)]);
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
        sprite[i] = y > 92 ? outD : outM;
      }
    }
  }

  function plot(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }
  function shine(px, py, r) {
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.ceil(r * 0.5) ? bandGold[4] : bandGold[3];
      plot(px + i, py, c);
      plot(px, py + i, c);
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = frame % 42;

    // Traveling metallic reflection running left lead -> across body -> glints on gold band -> right lead!
    if (t < 7) {
      const gy = Math.round(108 - t * 5.2);
      for (let x = 20; x <= 26; x++) {
        for (let dy = -2; dy <= 2; dy++) {
          const idx = (gy + dy) * size + x;
          if (wireMask[idx]) data[idx] = steelRamp[5];
        }
      }
    } else if (t >= 7 && t < 35) {
      const gx = Math.round(36 + (t - 7) * 3.3);
      for (let y = 52; y <= 98; y++) {
        const row = y * size;
        for (let dx = -3; dx <= 3; dx++) {
          const x = gx + dx;
          if (x < 36 || x > 128) continue;
          const idx = row + x;
          if (bodyMask[idx] && y < 74) {
            data[idx] = Math.abs(dx) <= 1 ? steelRamp[5] : tanRamp[6];
          }
        }
      }
      if (gx >= 102 && gx <= 116) {
        shine(108, 63, 7);
      }
    } else {
      const gy = Math.round(74 + (t - 35) * 5.2);
      for (let x = 138; x <= 144; x++) {
        for (let dy = -2; dy <= 2; dy++) {
          const idx = (gy + dy) * size + x;
          if (wireMask[idx]) data[idx] = steelRamp[5];
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return resistor_hi;
}
]);
