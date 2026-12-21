window.pixelBatch("1901-hi",[
function(){
const pressureplate_hi = (() => {
  // 感圧スイッチ　12fps・42コマ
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

  const outD = hex("#1b1324"), outM = hex("#2f2640"), outL = hex("#4c4666");
  const stoneR = [hex("#241e35"), hex("#322d4b"), hex("#434264"), hex("#575c82"), hex("#6f7ca5"), hex("#8aa0c8"), hex("#acc4e6"), hex("#cde1f8"), hex("#eff7ff")];
  const wellR = [hex("#161120"), hex("#221c30"), hex("#312c46")];
  const redR = [hex("#4d0d24"), hex("#6c1230"), hex("#8e1736"), hex("#b51b35"), hex("#d8243b"), hex("#f23845"), hex("#ff6265"), hex("#ff8e89"), hex("#ffc2b8"), hex("#fff2ee")];
  const offWin = [hex("#0a2f46"), hex("#0e4a67"), hex("#0b6d82"), hex("#1293a3"), hex("#48bcc6")];
  const onWin = [hex("#1a5c2d"), hex("#2b8f39"), hex("#43b746"), hex("#7dd94e"), hex("#b6f266"), hex("#edffba"), hex("#fffefb")];

  // Octagonal beveled dark-slate stone housing matching 16bit perspective
  const cx = 82, cy = 80;
  const rx = 68, ry = 46;
  const bevelH = 22;

  function octDist(x, y, sx, sy) {
    const ax = Math.abs(x) / sx;
    const ay = Math.abs(y) / sy;
    return Math.max(ax, ay, (ax + ay) * 0.725);
  }

  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  // Draw bottom extruded wall first (front side)
  for (let y = 26; y < 142; y++) {
    for (let x = 10; x < 154; x++) {
      const dx = x - cx, dy = y - (cy + 14);
      const d = octDist(dx, dy, rx, ry);
      if (d <= 1.0) {
        const idx = y * size + x;
        occ[idx] = 1;
        const dither = bayer[y & 3][x & 3] / 16;
        const grain = (smoothNoise(x * 0.22, y * 0.22) - 0.5) * 0.14 + (hash2(x, y) - 0.5) * 0.08;
        let v = 0.22 + grain;
        if (dx < -rx * 0.36) v += 0.20;
        else if (dx > rx * 0.36) v -= 0.07;
        else v += 0.06;
        // Front vertical seam lines splitting octagon facets
        if (Math.abs(Math.abs(dx) - rx * 0.44) < 1.3 && y > 86) v -= 0.18;
        if (y > cy + 36) v -= 0.08;
        // Subtle corner rivet bolts on front slope
        if (Math.abs(dx) > 25 && Math.abs(dx) < 42 && y > 102 && y < 118) {
          const rx0 = dx < 0 ? -34 : 34;
          const bd = Math.hypot(dx - rx0, y - 110);
          if (bd < 4.5) v = bd < 2.1 ? 0.80 : bd < 3.6 ? 0.36 : 0.08;
        }
        baseBuf[idx] = pick(stoneR, clamp(v, 0, 1), dither);
      }
    }
  }

  // Draw top beveled octagonal deck
  for (let y = 20; y < 126; y++) {
    for (let x = 10; x < 154; x++) {
      const dx = x - cx, dy = y - (cy - 6);
      const d = octDist(dx, dy, rx, ry);
      if (d <= 1.0) {
        const idx = y * size + x;
        occ[idx] = 1;
        const dither = bayer[y & 3][x & 3] / 16;
        const n = smoothNoise(x * 0.19 + 3, y * 0.19 - 2);
        const fine = (hash2(x * 2, y * 2) - 0.5) * 0.07;
        // Recessed circular/octagonal socket in center
        const holeD = Math.hypot(dx / 48, (dy + 1) / 31);
        if (holeD < 1.0) {
          // Dark stepped rim inside well
          const wall = holeD > 0.86 ? 0.55 - 0.3 * (dy / 31) : 0.1 + 0.15 * (1 - holeD);
          baseBuf[idx] = pick(wellR, clamp(wall + fine, 0, 1), dither);
          if (holeD > 0.94) baseBuf[idx] = outD;
          continue;
        }
        let v = 0.50 - dy * 0.0042 - dx * 0.0022 + (n - 0.5) * 0.16 + fine;
        // Crisp bevel highlight around outer edge and socket rim
        if (d > 0.89 && d <= 0.97) {
          v += dy < -8 || dx < -22 ? 0.24 : -0.14;
        } else if (d > 0.97) {
          v -= 0.22;
        }
        if (holeD < 1.08 && holeD >= 1.0) {
          v += dy > 4 ? 0.26 : -0.22;
        }
        // Subtle radial stone cracks / carved panel lines
        if (Math.abs(dx) < 1.0 && Math.abs(dy) > 33) v -= 0.16;
        if (Math.abs(dy) < 1.0 && Math.abs(dx) > 49) v -= 0.14;
        // Four tiny recessed corner bolts on top plate
        for (const [bx, by] of [[-46, -24], [46, -24], [-46, 22], [46, 22]]) {
          const bd = Math.hypot(dx - bx, dy - by);
          if (bd < 4.4) {
            if (bd > 3.2) v -= 0.26;
            else v = 0.72 - (dx - bx + dy - by) * 0.07;
          }
        }
        baseBuf[idx] = pick(stoneR, clamp(v, 0, 1), dither);
      }
    }
  }

  // Sharp ridge line between top deck and front skirt
  for (let x = 14; x < 150; x++) {
    for (let y = 80; y < 126; y++) {
      const dx = x - cx, dy = y - (cy - 6);
      const d = octDist(dx, dy, rx, ry);
      if (d > 0.96 && d <= 1.01 && dy > 10) {
        baseBuf[y * size + x] = y < 118 && dx < -25 ? stoneR[6] : stoneR[1];
      }
    }
  }

  // Indicator window recessed frame on the front bevel
  const winX0 = cx - 22, winX1 = cx + 22, winY0 = 104, winY1 = 123;
  for (let y = winY0 - 3; y <= winY1 + 3; y++) {
    for (let x = winX0 - 3; x <= winX1 + 3; x++) {
      if (y === winY0 - 3 || y === winY1 + 3 || x === winX0 - 3 || x === winX1 + 3) {
        baseBuf[y * size + x] = outD;
      } else if (y < winY0 || y > winY1 || x < winX0 || x > winX1) {
        baseBuf[y * size + x] = y < winY0 ? stoneR[1] : y > winY1 ? stoneR[5] : stoneR[2];
      }
    }
  }

  // Selective outline around stone housing
  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 110 ? outD : y < 44 ? outL : outM;
      }
    }
  }
  for (let y = 2; y < size - 2; y++) {
    for (let x = 2; x < size - 2; x++) {
      const i = y * size + x;
      if (!sprite[i] && y > 112 && occ[i - size] && !occ[i + size]) sprite[i] = outD;
    }
  }

  // Pre-build high-detail domed red button pad with top bevel, glossy highlight & side wall
  const pw = 98, ph = 82;
  const padBuf = new Uint32Array(pw * ph);
  const padOcc = new Uint8Array(pw * ph);
  const pcx = 49, pcy = 37;
  for (let j = 2; j < ph - 2; j++) {
    for (let i = 2; i < pw - 2; i++) {
      const dx = (i - pcx) / 45;
      const dyTop = (j - (pcy - 9)) / 27;
      const dyBot = (j - (pcy + 7)) / 27;
      const dTop = Math.hypot(dx, dyTop);
      const dBot = Math.hypot(dx, dyBot);
      const idx = j * pw + i;
      const dither = bayer[j & 3][i & 3] / 16;
      const inSide = dBot <= 1.0 && j >= pcy - 9 && (Math.abs(dx) <= 1.0);
      if (dTop <= 1.0) {
        padOcc[idx] = 1;
        // Slight pillowed dome + concentric molded pressure ring
        const dome = Math.sqrt(Math.max(0, 1 - dTop * dTop * 0.72));
        const ring = Math.abs(dTop - 0.64) < 0.045 ? -0.14 : (dTop < 0.64 && dTop > 0.56 ? 0.08 : 0);
        let v = 0.28 + 0.44 * dome - dx * 0.14 - dyTop * 0.20 + ring;
        // Glossy curved specular window upper-left
        const spec = Math.hypot((dx + 0.34) * 1.45, (dyTop + 0.36) * 2.1);
        if (spec < 0.36) v += 0.34 * (1 - spec / 0.36);
        else if (Math.hypot((dx + 0.06) * 1.9, (dyTop + 0.16) * 2.6) < 0.22) v += 0.18;
        // Soft edge bevel rim
        if (dTop > 0.90) v -= 0.18 + (dyTop > 0 ? 0.12 : 0);
        padBuf[idx] = pick(redR, clamp(v, 0, 1), dither);
      } else if (inSide) {
        padOcc[idx] = 1;
        const shade = 0.34 - dx * 0.16 - ((j - (pcy + 14)) * 0.015);
        padBuf[idx] = pick(redR, clamp(shade - (j > pcy + 27 ? 0.12 : 0), 0, 1), dither);
      }
    }
  }
  const padSprite = new Uint32Array(pw * ph);
  for (let j = 1; j < ph - 1; j++) {
    for (let i = 1; i < pw - 1; i++) {
      const idx = j * pw + i;
      if (padOcc[idx]) { padSprite[idx] = padBuf[idx]; continue; }
      if (padOcc[idx - 1] || padOcc[idx + 1] || padOcc[idx - pw] || padOcc[idx + pw]) padSprite[idx] = outD;
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.set(sprite);
    const t = frame % 42;
    const p = pulse(t, 6, 14, 25, 33);

    // Subtle animated red pad depression + slight compression
    const drop = Math.round(p * 11);
    const sy = 1 - p * 0.18;
    const drawH = Math.round(ph * sy);
    const ox = cx - pcx;
    const oy = 32 + drop + (ph - drawH);
    for (let j = 0; j < drawH; j++) {
      const sj = Math.min(ph - 1, Math.floor(j * ph / drawH));
      const ty = oy + j;
      if (ty < 0 || ty >= size) continue;
      for (let i = 0; i < pw; i++) {
        const col = padSprite[sj * pw + i];
        if (!col) continue;
        // Clip bottom of button slightly inside stone well rim when depressed
        const dx = ox + i - cx, dy = ty - (cy - 6);
        if (Math.hypot(dx / 47, (dy + 1) / 30) > 1.0 && ty > 72) continue;
        data[ty * size + ox + i] = col;
      }
    }

    // Indicator LED window: cool teal when idle, radiant emerald green when latched
    const lit = p > 0.72;
    const glow = lit ? Math.max(0.65, clamp((p - 0.72) / 0.22, 0, 1)) : 0;
    for (let y = winY0; y <= winY1; y++) {
      const v = (y - winY0) / (winY1 - winY0);
      for (let x = winX0; x <= winX1; x++) {
        const u = (x - winX0) / (winX1 - winX0);
        const dither = bayer[y & 3][x & 3] / 16;
        if (lit) {
          const core = 1 - Math.hypot((u - 0.42) * 1.4, (v - 0.42) * 1.6);
          let val = 0.38 + core * 0.56 * glow;
          if (v > 0.18 && v < 0.36 && u > 0.12 && u < 0.48) val += 0.24;
          data[y * size + x] = pick(onWin, clamp(val, 0, 1), dither);
        } else {
          let val = 0.22 + 0.48 * Math.sin(v * Math.PI) * (0.65 + 0.35 * (1 - u));
          if (v > 0.18 && v < 0.32 && u > 0.10 && u < 0.42) val += 0.22;
          data[y * size + x] = pick(offWin, clamp(val, 0, 1), dither);
        }
      }
    }

    // Soft crisp outer pixel glow around lit green window bezel
    if (lit) {
      const rimGlow = onWin[3];
      for (let x = winX0 - 1; x <= winX1 + 1; x++) {
        if ((x + t) & 1) { data[(winY0 - 1) * size + x] = rimGlow; data[(winY1 + 1) * size + x] = rimGlow; }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pressureplate_hi;
},
function(){
const trapdoor_hi = (() => {
  // 床下扉　12fps・48コマ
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

  const outD = hex("#22101d"), outM = hex("#45212a"), outL = hex("#6b3324");
  const woodR = [hex("#3a161b"), hex("#541f25"), hex("#742f22"), hex("#964225"), hex("#b95a2a"), hex("#d67834"), hex("#ec994b"), hex("#ffc274"), hex("#ffe3ab")];
  const wellR = [hex("#0e0812"), hex("#180f1d"), hex("#241727"), hex("#342031"), hex("#472a3b")];
  const ironR = [hex("#232136"), hex("#3a3954"), hex("#575677"), hex("#7b85aa"), hex("#a4b6d8"), hex("#d2e4fa"), hex("#fffefa")];

  // Outer oblique wooden floor hatch frame (matches trapdoor_16bit top-down oblique square)
  const fx0 = 18, fx1 = 146, fy0 = 26, fy1 = 136;
  const fw = 12, fh = 12;
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  function woodTex(x, y, horizontal, plankId) {
    const u = horizontal ? y : x;
    const v = horizontal ? x : y;
    const g = Math.sin(u * 0.55 + Math.sin(v * 0.08 + plankId * 2.1) * 1.8) * 0.08
      + (hash2(Math.floor(v * 0.14) + plankId * 17, u) - 0.5) * 0.06;
    return g;
  }

  for (let y = fy0; y <= fy1; y++) {
    for (let x = fx0; x <= fx1; x++) {
      // Slight rounded corners
      const cxCorner = x < fx0 + 6 ? fx0 + 6 - x : x > fx1 - 6 ? x - (fx1 - 6) : 0;
      const cyCorner = y < fy0 + 6 ? fy0 + 6 - y : y > fy1 - 6 ? y - (fy1 - 6) : 0;
      if (cxCorner && cyCorner && Math.hypot(cxCorner, cyCorner) > 6.4) continue;
      const idx = y * size + x;
      occ[idx] = 1;
      const dither = bayer[y & 3][x & 3] / 16;

      const inHole = x >= fx0 + fw && x <= fx1 - fw && y >= fy0 + fh && y <= fy1 - fh;
      if (!inHole) {
        // Mitered timber frame molding
        const isTop = y < fy0 + fh && (x - fx0) >= (y - fy0) && (fx1 - x) >= (y - fy0);
        const isBot = y > fy1 - fh && (x - fx0) >= (fy1 - y) && (fx1 - x) >= (fy1 - y);
        const isLeft = x < fx0 + fw && !isTop && !isBot;
        let val = isTop ? 0.68 : isLeft ? 0.54 : isBot ? 0.42 : 0.34;
        val += woodTex(x, y, isTop || isBot, isTop ? 1 : isBot ? 2 : isLeft ? 3 : 4);
        // Subtle light bevel on outer lip and dark inner lip
        if (y === fy0 + 1 || y === fy0 + 2 || x === fx0 + 1) val += 0.18;
        if (y >= fy1 - 2 || x >= fx1 - 2) val -= 0.16;
        if (y === fy0 + fh - 1 || x === fx0 + fw - 1 || y === fy1 - fh + 1 || x === fx1 - fw + 1) val -= 0.22;
        baseBuf[idx] = pick(woodR, clamp(val, 0, 1), dither);
      } else {
        // Deep dark recessed cellar opening with faint inner timber pit walls and joists
        const ix = x - (fx0 + fw), iy = y - (fy0 + fh);
        const iw = (fx1 - fw) - (fx0 + fw);
        const ih = (fy1 - fh) - (fy0 + fh);
        if (iy > ih - 24) {
          // Faintly lit back wall inside the cellar lip (bottom shows when front edge lifts!)
          const wv = 0.35 + 0.30 * ((ih - iy) / 24) + (hash2(x, y) - 0.5) * 0.08;
          let col = pick(wellR, clamp(wv, 0, 1), dither);
          if (iy === ih - 24 || iy === ih - 12 || (ix % 26 === 0)) col = wellR[1];
          baseBuf[idx] = col;
        } else if (ix < 8 || ix > iw - 8) {
          const sv = 0.24 + (ix < 8 ? 0.12 : 0.06) * (1 - Math.abs(ix - iw / 2) / (iw / 2));
          baseBuf[idx] = pick(wellR, clamp(sv, 0, 1), dither);
        } else {
          const abyss = clamp(0.06 + (iy / ih) * 0.22 + (hash2(x, y) - 0.5) * 0.04, 0, 1);
          baseBuf[idx] = pick(wellR, abyss, dither);
        }
        // Dark rim shadow under edges
        if (ix < 3 || ix > iw - 3 || iy < 3) baseBuf[idx] = wellR[0];
      }
    }
  }

  // Selective outline around outer frame
  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 120 ? outD : y < 34 ? outL : outM;
      }
    }
  }
  for (let y = 2; y < size - 2; y++) {
    for (let x = 2; x < size - 2; x++) {
      const i = y * size + x;
      if (!sprite[i] && y > 122 && occ[i - size] && !occ[i + size]) sprite[i] = outD;
    }
  }

  // Pre-render the wooden plank hatch lid (4 horizontal oak planks + vertical battens + iron studs)
  const lw = (fx1 - fw) - (fx0 + fw) + 3;
  const lh = (fy1 - fh) - (fy0 + fh) + 3;
  const lidBuf = new Uint32Array(lw * lh);
  for (let j = 0; j < lh; j++) {
    for (let i = 0; i < lw; i++) {
      const dither = bayer[j & 3][i & 3] / 16;
      if (i < 2 || i >= lw - 2 || j < 2 || j >= lh - 2) {
        lidBuf[j * lw + i] = outD;
        continue;
      }
      const pH = lh / 4;
      const pIdx = Math.min(3, Math.floor(j / pH));
      const pLoc = (j - pIdx * pH) / pH;
      let val = 0.62 - pIdx * 0.045 - (i / lw) * 0.14 + woodTex(i, j, true, pIdx + 10);
      // Warm sunlit bevel along upper half of each plank & dark recessed groove between planks
      if (pLoc < 0.11) val -= 0.42;
      else if (pLoc < 0.24) val += 0.18;
      else if (pLoc > 0.90) val -= 0.28;
      // Subtle vertical oak knot / batten seam
      const knot = Math.hypot((i - (24 + pIdx * 23)) * 0.8, (pLoc - 0.56) * 14);
      if (knot < 5.5) val -= 0.18 * (1 - knot / 5.5);
      // Vertical recessed plank iron straps at left & right
      if ((i > 12 && i < 24) || (i > lw - 25 && i < lw - 13)) {
        val -= 0.06;
        if (i === 13 || i === 23 || i === lw - 24 || i === lw - 14) val -= 0.20;
      }
      // Corner iron stud rivets
      for (const [rx, ry] of [[18, 12], [lw - 19, 12], [18, lh - 13], [lw - 19, lh - 13]]) {
        const bd = Math.hypot(i - rx, j - ry);
        if (bd < 4.2) {
          lidBuf[j * lw + i] = bd > 3.1 ? outD : pick(ironR, clamp(0.84 - (i - rx + j - ry) * 0.14, 0, 1), dither);
          continue;
        }
      }
      if (!lidBuf[j * lw + i]) lidBuf[j * lw + i] = pick(woodR, clamp(val, 0, 1), dither);
    }
  }
  // Small circular iron escutcheon plate seated at bottom center of lid
  const ecx = Math.floor(lw / 2), ecy = Math.floor(lh * 0.58);
  for (let j = ecy - 11; j <= ecy + 11; j++) {
    for (let i = ecx - 11; i <= ecx + 11; i++) {
      const d = Math.hypot(i - ecx, j - ecy);
      if (d > 10.6) continue;
      const dither = bayer[j & 3][i & 3] / 16;
      if (d > 9.0) lidBuf[j * lw + i] = outD;
      else lidBuf[j * lw + i] = pick(ironR, clamp(0.72 - (i - ecx) * 0.03 - (j - ecy) * 0.04, 0, 1), dither);
    }
  }

  // Two heavy iron hinges along top edge
  function drawHinge(cx0, cy0) {
    for (let j = cy0 - 11; j <= cy0 + 16; j++) {
      for (let i = cx0 - 8; i <= cx0 + 8; i++) {
        const dither = bayer[j & 3][i & 3] / 16;
        if (i === cx0 - 8 || i === cx0 + 8 || j === cy0 - 11 || j === cy0 + 16) {
          data[j * size + i] = outD;
        } else if (Math.abs(j - (cy0 + 1)) <= 2) {
          // Cylindrical hinge knuckle bar
          const v = 0.85 - Math.abs(j - cy0) * 0.22 - (i - cx0) * 0.03;
          data[j * size + i] = pick(ironR, clamp(v, 0, 1), dither);
        } else if (Math.abs(j - (cy0 + 1)) === 3) {
          data[j * size + i] = outD;
        } else {
          let v = 0.56 - (i - cx0) * 0.03 - (j - cy0) * 0.015;
          // Rivets
          for (const ry of [cy0 - 6, cy0 + 10]) {
            if (Math.hypot(i - cx0, j - ry) < 2.3) v = 0.90;
          }
          data[j * size + i] = pick(ironR, clamp(v, 0, 1), dither);
        }
      }
    }
  }

  // Pre-build circular iron pull ring
  const rw = 36, rh = 36;
  const ringBuf = new Uint32Array(rw * rh);
  const ringOcc = new Uint8Array(rw * rh);
  const rcx = 18, rcy = 18;
  for (let j = 1; j < rh - 1; j++) {
    for (let i = 1; i < rw - 1; i++) {
      const dx = i - rcx, dy = j - rcy;
      const d = Math.hypot(dx, dy);
      if (d >= 8.2 && d <= 14.5) {
        const idx = j * rw + i;
        ringOcc[idx] = 1;
        const tube = Math.sin(((d - 8.2) / 6.3) * Math.PI);
        const lit = clamp(0.28 + tube * 0.58 - dx * 0.02 - dy * 0.025, 0, 1);
        ringBuf[idx] = pick(ironR, lit, bayer[j & 3][i & 3] / 16);
      }
    }
  }
  const ringSprite = new Uint32Array(rw * rh);
  for (let j = 1; j < rh - 1; j++) {
    for (let i = 1; i < rw - 1; i++) {
      const idx = j * rw + i;
      if (ringOcc[idx]) { ringSprite[idx] = ringBuf[idx]; continue; }
      if (ringOcc[idx - 1] || ringOcc[idx + 1] || ringOcc[idx - rw] || ringOcc[idx + rw]) ringSprite[idx] = outD;
    }
  }

  function blitRot(src, w, h, pivX, pivY, dstX, dstY, angle) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const rad = Math.ceil(Math.hypot(w, h) * 0.55) + 2;
    for (let dy = -rad; dy <= rad; dy++) {
      const ty = dstY + dy;
      if (ty < 0 || ty >= size) continue;
      for (let dx = -rad; dx <= rad; dx++) {
        const tx = dstX + dx;
        if (tx < 0 || tx >= size) continue;
        const si = Math.round(c * dx + s * dy + pivX);
        const sj = Math.round(-s * dx + c * dy + pivY);
        if (si >= 0 && si < w && sj >= 0 && sj < h) {
          const col = src[sj * w + si];
          if (col) data[ty * size + tx] = col;
        }
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.set(sprite);
    const t = frame % 48;
    const open = pulse(t, 5, 19, 24, 39);
    const scale = 1 - 0.49 * open;

    // Foreshorten wooden hatch lid hinged along top edge
    const drawH = Math.max(6, Math.round(lh * scale));
    const lidX0 = fx0 + fw - 1;
    const lidY0 = fy0 + fh - 1;
    for (let j = 0; j < drawH; j++) {
      const sj = Math.min(lh - 1, Math.floor(j * lh / drawH));
      const ty = lidY0 + j;
      for (let i = 0; i < lw; i++) {
        const col = lidBuf[sj * lw + i];
        if (col) data[ty * size + lidX0 + i] = col;
      }
    }
    // Thick wooden edge underneath the lifted lid
    if (open > 0.08) {
      const thick = Math.max(3, Math.round(open * 10));
      for (let j = 0; j < thick; j++) {
        const ty = lidY0 + drawH + j;
        if (ty >= size) break;
        const col = j === thick - 1 ? outD : j < thick - 2 ? woodR[3] : woodR[1];
        for (let i = 0; i < lw; i++) {
          data[ty * size + lidX0 + i] = i === 0 || i === lw - 1 ? outD : col;
        }
      }
    }

    drawHinge(48, fy0 + fh - 2);
    drawHinge(116, fy0 + fh - 2);

    // Delayed swinging circular iron pull ring anchored to escutcheon
    const swing = 0.30 * Math.sin(open * 3.1 + t * Math.PI / 12) * pulse(t, 4, 12, 36, 46);
    const ringAnchorY = lidY0 + Math.round(lh * 0.58 * scale) + 2;
    blitRot(ringSprite, rw, rh, rcx, 7, 82, ringAnchorY, swing);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return trapdoor_hi;
},
function(){
const conveyor_hi = (() => {
  // ベルトコンベア　12fps・32コマ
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

  const outD = hex("#1a1426"), outM = hex("#2e2642");
  const rubberR = [hex("#1f1a2d"), hex("#2e2a45"), hex("#3f3e5f"), hex("#52567a"), hex("#6b789e"), hex("#8aa1c4")];
  const steelR = [hex("#2d2c47"), hex("#474d70"), hex("#687a9e"), hex("#90a8cc"), hex("#bacfe9"), hex("#e2f1ff"), hex("#fffefb")];
  const yelR = [hex("#6d2f18"), hex("#964319"), hex("#c06115"), hex("#e38b16"), hex("#f8b620"), hex("#ffdc45"), hex("#fff59c")];

  const leftCx = 42, rightCx = 122, beltCy = 78;
  const beltRx = 27, beltRy = 27;

  // Background rubber belt loop + silver rollers base layer
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);
  const treadMask = new Uint8Array(size * size);

  function inCapsule(x, y, x0, x1, cy, r) {
    const cx0 = x < x0 ? x0 : x > x1 ? x1 : x;
    return Math.hypot(x - cx0, y - cy) <= r;
  }

  // Outer rubber track (slightly taller oblique top perspective so treads are prominently visible!)
  for (let y = 44; y < 118; y++) {
    for (let x = 12; x < 152; x++) {
      const capD = Math.hypot(x - clamp(x, leftCx, rightCx), (y - beltCy) / 1.0);
      if (capD > beltRx) continue;
      const idx = y * size + x;
      occ[idx] = 1;
      const dither = bayer[y & 3][x & 3] / 16;

      // Top angled belt running surface
      if (y <= beltCy - 1 && Math.abs(x - 82) <= 49 && capD <= beltRx - 1) {
        treadMask[idx] = 1;
        const v = (y - (beltCy - beltRx)) / (beltRx - 1);
        baseBuf[idx] = pick(rubberR, clamp(0.32 + 0.24 * Math.sin(v * Math.PI), 0, 1), dither);
      } else if (capD > beltRx - 7) {
        // Thick edge of rubber belt wrapping rollers
        const ny = (y - beltCy) / beltRx;
        const val = 0.34 - ny * 0.28 + (x < leftCx ? 0.08 : x > rightCx ? -0.06 : 0);
        baseBuf[idx] = pick(rubberR, clamp(val, 0, 1), dither);
      } else {
        baseBuf[idx] = rubberR[1];
      }
    }
  }

  // Bright cylindrical end rollers nested inside the belt ends
  function drawRoller(rcx) {
    for (let y = beltCy - 22; y <= beltCy + 22; y++) {
      for (let x = rcx - 22; x <= rcx + 22; x++) {
        const d = Math.hypot(x - rcx, y - beltCy);
        if (d > 21.2) continue;
        const idx = y * size + x;
        occ[idx] = 1;
        treadMask[idx] = 0;
        const dither = bayer[y & 3][x & 3] / 16;
        if (d > 19.6) { baseBuf[idx] = outD; continue; }
        if (d > 15.8) {
          // Outer metallic rim bevel
          const v = 0.62 - ((y - beltCy) / 20) * 0.36 - ((x - rcx) / 20) * 0.14;
          baseBuf[idx] = pick(steelR, clamp(v, 0, 1), dither);
        } else if (d > 6.5) {
          // Brushed recessed steel disc face
          const v = 0.48 - ((y - beltCy) / 16) * 0.24 - ((x - rcx) / 16) * 0.16;
          baseBuf[idx] = pick(steelR, clamp(v, 0, 1), dither);
          if (Math.abs(d - 15.2) < 0.9) baseBuf[idx] = steelR[1];
        } else {
          // Dark center axle hub
          baseBuf[idx] = d > 5.0 ? outD : pick(steelR, clamp(0.75 - ((y - beltCy) + (x - rcx)) * 0.08, 0, 1), dither);
        }
      }
    }
  }

  drawRoller(leftCx);
  drawRoller(rightCx);

  // Yellow hazard-striped metal chassis bar mounted across the front face between rollers
  const cx0 = 40, cx1 = 124, cy0 = 78, cy1 = 114;
  for (let y = cy0; y <= cy1; y++) {
    for (let x = cx0; x <= cx1; x++) {
      // Chamfered corners
      if ((x === cx0 || x === cx1) && (y === cy0 || y === cy1)) continue;
      const idx = y * size + x;
      occ[idx] = 1;
      treadMask[idx] = 0;
      const dither = bayer[y & 3][x & 3] / 16;
      if (x <= cx0 + 1 || x >= cx1 - 1 || y <= cy0 + 1 || y >= cy1 - 1) {
        baseBuf[idx] = outD;
        continue;
      }
      const vy = (y - cy0) / (cy1 - cy0);
      if (vy < 0.18) {
        baseBuf[idx] = pick(yelR, clamp(0.84 - ((x - cx0) / 84) * 0.18, 0, 1), dither);
      } else if (vy > 0.84) {
        baseBuf[idx] = pick(yelR, clamp(0.28 - ((vy - 0.84) * 0.8), 0, 1), dither);
      } else {
        // Bold angled hazard stripe pattern!
        const stripe = ((x - cx0 + Math.floor((y - cy0) * 0.85)) % 24);
        if (stripe < 10) {
          const dshade = 0.18 - vy * 0.10;
          baseBuf[idx] = pick(yelR, clamp(dshade, 0, 1), dither);
        } else {
          const lit = 0.68 - vy * 0.22 + (stripe === 11 ? 0.14 : 0);
          baseBuf[idx] = pick(yelR, clamp(lit, 0, 1), dither);
        }
      }
    }
  }
  // Small corner mounting rivets on yellow frame
  for (const [rx, ry] of [[cx0 + 6, cy0 + 8], [cx1 - 6, cy0 + 8], [cx0 + 6, cy1 - 8], [cx1 - 6, cy1 - 8]]) {
    for (let j = -3; j <= 3; j++) {
      for (let i = -3; i <= 3; i++) {
        const d = Math.hypot(i, j);
        if (d <= 2.6) baseBuf[(ry + j) * size + rx + i] = d > 1.8 ? outD : steelR[4];
      }
    }
  }

  // Re-stamp silver end roller bezels slightly overlapping the edges of the yellow frame
  drawRoller(leftCx);
  drawRoller(rightCx);

  // Small metallic side brackets holding the axles
  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 96 ? outD : outM;
      }
    }
  }
  for (let y = 2; y < size - 2; y++) {
    for (let x = 2; x < size - 2; x++) {
      const i = y * size + x;
      if (!sprite[i] && y > 102 && occ[i - size] && !occ[i + size]) sprite[i] = outD;
    }
  }

  function disk(cx0, cy0, r, col) {
    for (let j = -r; j <= r; j++) {
      for (let i = -r; i <= r; i++) {
        if (i * i + j * j <= r * r + 1) {
          const x = cx0 + i, y = cy0 + j;
          if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = col;
        }
      }
    }
  }

  return function(frame = 0) {
    data.set(sprite);
    const t = frame % 32;
    // Belt chevron grooves scrolling smoothly rightward
    const offset = (t * 2) % 24;
    for (let y = 52; y <= 76; y++) {
      const dy = y - 64;
      const chev = Math.abs(dy) * 0.72;
      for (let x = 24; x < 140; x++) {
        const idx = y * size + x;
        if (!treadMask[idx]) continue;
        const p = (x - offset - chev + 240) % 24;
        if (p < 3) data[idx] = rubberR[0];
        else if (p < 7) data[idx] = rubberR[4];
        else if (p < 9) data[idx] = rubberR[5];
      }
    }

    // Rotating marker bolts on both end silver rollers
    const ang = t * Math.PI / 8;
    for (const rcx of [leftCx, rightCx]) {
      for (let k = 0; k < 2; k++) {
        const a = ang + k * Math.PI;
        const bx = Math.round(rcx + Math.cos(a) * 10.5);
        const by = Math.round(beltCy + Math.sin(a) * 10.5);
        disk(bx, by, 3, k === 0 ? steelR[6] : steelR[3]);
        data[(by + 1) * size + bx + 1] = outD;
      }
      // Rotating spoke glint inside hub
      const hx = Math.round(rcx + Math.cos(ang) * 3.5);
      const hy = Math.round(beltCy + Math.sin(ang) * 3.5);
      disk(hx, hy, 1, steelR[6]);
    }

    // Crisp rim specular moving across outer rubber curve left/right
    const rib = Math.floor(t / 2) % 8;
    for (let y = 54; y <= 102; y += 6) {
      const yy = y + (rib % 6);
      if (yy > beltCy - 22 && yy < beltCy + 22) continue;
      if (yy < 104 && yy > 52) {
        data[yy * size + leftCx - 24] = rubberR[5];
        data[yy * size + rightCx + 24] = rubberR[0];
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return conveyor_hi;
},
function(){
const farmgate_hi = (() => {
  // 牧場の門　12fps・56コマ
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

  const outD = hex("#24111f"), outM = hex("#452028"), outL = hex("#6b3222");
  const woodR = [hex("#3c171b"), hex("#592226"), hex("#7e3823"), hex("#a24c27"), hex("#c3692c"), hex("#df8a3c"), hex("#f3ad58"), hex("#ffd488"), hex("#fff0be")];
  const ironR = [hex("#242136"), hex("#3a3954"), hex("#575677"), hex("#7b85aa"), hex("#a4b6d8"), hex("#d2e4fa"), hex("#fffefa")];
  const brassR = [hex("#6d3018"), hex("#a04e1a"), hex("#d97e1c"), hex("#ffb936"), hex("#ffdf73"), hex("#fff8c2")];

  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  function drawPost(cx0) {
    const px0 = cx0 - 11, px1 = cx0 + 11, py0 = 46, py1 = 134;
    // Wooden vertical post
    for (let y = py0; y <= py1; y++) {
      for (let x = px0; x <= px1; x++) {
        const idx = y * size + x;
        occ[idx] = 1;
        const dither = bayer[y & 3][x & 3] / 16;
        const u = (x - px0) / (px1 - px0);
        const grain = Math.sin(x * 0.65 + Math.sin(y * 0.08 + cx0) * 1.4) * 0.09 + (hash2(x, y >> 2) - 0.5) * 0.06;
        let v = 0.68 - u * 0.44 + grain;
        if (y < py0 + 8) v -= 0.14;
        if (y > py1 - 12) v -= 0.18;
        if (u < 0.12) v += 0.10;
        baseBuf[idx] = pick(woodR, clamp(v, 0, 1), dither);
      }
    }
    // Weathered silver-iron cap on top of post
    for (let y = 30; y <= 49; y++) {
      const spread = y < 38 ? 2 : 0;
      for (let x = px0 - 3 + spread; x <= px1 + 3 - spread; x++) {
        const idx = y * size + x;
        occ[idx] = 1;
        const dither = bayer[y & 3][x & 3] / 16;
        const u = (x - (px0 - 3)) / (px1 - px0 + 6);
        let v = y < 38 ? 0.88 - u * 0.34 : y < 44 ? 0.66 - u * 0.32 : 0.32 - u * 0.16;
        if (y === 38) v += 0.14;
        if (y === 44) v -= 0.16;
        baseBuf[idx] = pick(ironR, clamp(v, 0, 1), dither);
      }
    }
  }
  drawPost(29);
  drawPost(135);

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 118 ? outD : y < 48 ? outL : outM;
      }
    }
  }

  // Right latch keeper slot recessed on right post
  for (let y = 63; y <= 77; y++) {
    for (let x = 123; x <= 134; x++) {
      const col = (y === 63 || y === 77 || x === 123 || x === 134) ? outD : ironR[y < 69 ? 4 : 2];
      sprite[y * size + x] = col;
    }
  }

  // Pre-render detailed wooden single-swing gate panel (horizontal rails, vertical stiles, Z diagonal brace)
  const gw = 88, gh = 74;
  const gBuf = new Uint32Array(gw * gh);
  const gOcc = new Uint8Array(gw * gh);

  function fillWood(i, j, horiz, bias) {
    const dither = bayer[j & 3][i & 3] / 16;
    const grain = horiz
      ? Math.sin(j * 0.62 + Math.sin(i * 0.08) * 1.3) * 0.09 + (hash2(i >> 2, j) - 0.5) * 0.05
      : Math.sin(i * 0.60 + Math.sin(j * 0.07) * 1.4) * 0.09 + (hash2(i, j >> 2) - 0.5) * 0.05;
    return pick(woodR, clamp(bias + grain, 0, 1), dither);
  }

  for (let j = 0; j < gh; j++) {
    for (let i = 0; i < gw; i++) {
      const idx = j * gw + i;
      const inTop = j >= 2 && j <= 17;
      const inBot = j >= gh - 18 && j <= gh - 3;
      const inMid = j >= 31 && j <= 43;
      const inLeft = i >= 1 && i <= 14;
      const inRight = i >= gw - 15 && i <= gw - 2;
      // Diagonal Z brace connecting bottom-left to top-right
      const diagY = (gh - 18) - ((i - 10) * ((gh - 34) / (gw - 20)));
      const inDiag = i >= 10 && i <= gw - 11 && Math.abs(j - diagY) < 6.5;

      if (inDiag && !inTop && !inBot) {
        gOcc[idx] = 1;
        const off = j - diagY;
        const v = off < -3.5 ? 0.72 : off > 3.5 ? 0.28 : 0.54;
        gBuf[idx] = fillWood(i + j, i - j, true, v);
      }
      if (inLeft || inRight) {
        gOcc[idx] = 1;
        const li = inLeft ? i - 1 : i - (gw - 15);
        const v = li < 3 ? 0.70 : li > 10 ? 0.30 : 0.54;
        gBuf[idx] = fillWood(i, j, false, v);
      }
      if (inTop || inMid || inBot) {
        gOcc[idx] = 1;
        const lj = inTop ? j - 2 : inMid ? j - 31 : j - (gh - 18);
        const lh = inMid ? 12 : 15;
        const v = lj < 3 ? 0.78 : lj > lh - 3 ? 0.26 : 0.56 - (i / gw) * 0.10;
        gBuf[idx] = fillWood(i, j, true, v);
      }
    }
  }
  // Iron rivets on rail intersections
  for (const [rx, ry] of [[8, 9], [gw - 9, 9], [8, 37], [gw - 9, 37], [8, gh - 10], [gw - 9, gh - 10]]) {
    for (let dj = -3; dj <= 3; dj++) {
      for (let di = -3; di <= 3; di++) {
        const d = Math.hypot(di, dj);
        if (d <= 2.6) gBuf[(ry + dj) * gw + rx + di] = d > 1.8 ? outD : ironR[di < 0 ? 5 : 2];
      }
    }
  }

  const gSprite = new Uint32Array(gw * gh);
  for (let j = 0; j < gh; j++) {
    for (let i = 0; i < gw; i++) {
      const idx = j * gw + i;
      if (gOcc[idx]) {
        const edge = i === 0 || i === gw - 1 || j === 0 || j === gh - 1 ||
          !gOcc[idx - 1] || !gOcc[idx + 1] || !gOcc[idx - gw] || !gOcc[idx + gw];
        gSprite[idx] = edge ? outD : gBuf[idx];
      }
    }
  }

  function drawHingePlate(x0, y0) {
    for (let j = 0; j < 13; j++) {
      for (let i = 0; i < 24; i++) {
        const dither = bayer[j & 3][i & 3] / 16;
        const isEdge = i === 0 || i === 23 || j === 0 || j === 12;
        if (isEdge) { data[(y0 + j) * size + x0 + i] = outD; continue; }
        let v = j < 4 ? 0.80 : j > 9 ? 0.28 : 0.56 - (i / 24) * 0.14;
        if (i === 10 || i === 12) v -= 0.26;
        if (i === 11) v = 0.88;
        if (Math.hypot(i - 5, j - 6) < 2.2 || Math.hypot(i - 18, j - 6) < 2.2) v = 0.92;
        data[(y0 + j) * size + x0 + i] = pick(ironR, clamp(v, 0, 1), dither);
      }
    }
  }

  function drawLatch(pivX, pivY, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    for (let dy = -20; dy <= 16; dy++) {
      for (let dx = -24; dx <= 16; dx++) {
        const tx = pivX + dx, ty = pivY + dy;
        if (tx < 0 || tx >= size || ty < 0 || ty >= size) continue;
        const si = Math.round(c * dx + s * dy);
        const sj = Math.round(-s * dx + c * dy);
        if (si >= -14 && si <= 12 && sj >= -5 && sj <= 5) {
          const edge = si === -14 || si === 12 || sj === -5 || sj === 5;
          const v = sj < -1 ? 0.82 : sj > 2 ? 0.25 : 0.58;
          data[ty * size + tx] = edge ? outD : pick(si < -3 ? brassR : ironR, v, bayer[ty & 3][tx & 3] / 16);
        }
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.set(sprite);
    const t = frame % 56;
    const open = pulse(t, 9, 23, 31, 45);
    const unlatch = pulse(t, 1, 8, 46, 53);
    const widthScale = 1 - 0.64 * open;

    // Foreshorten wooden gate panel swinging inward toward back-left
    const cols = Math.max(6, Math.round(gw * widthScale));
    const gx0 = 38;
    const gy0 = 56;
    for (let i = 0; i < cols; i++) {
      const u = i / Math.max(1, cols - 1);
      const srcCol = Math.min(gw - 1, Math.round(u * (gw - 1)));
      const yShift = -Math.round(u * open * 11);
      const perspH = Math.round(gh * (1 - u * open * 0.14));
      for (let j = 0; j < perspH; j++) {
        const sj = Math.min(gh - 1, Math.floor(j * gh / perspH));
        const col = gSprite[sj * gw + srcCol];
        if (col) data[(gy0 + yShift + j) * size + gx0 + i] = col;
      }
    }

    // Two solid iron hinge straps bolted across left post + gate edge
    drawHingePlate(28, 62);
    drawHingePlate(28, 108);

    // Lifting brass-tipped latch bar on right end of gate
    const latchX = gx0 + cols - 11;
    const latchY = 70 - Math.round(open * 9);
    drawLatch(latchX, latchY, -0.82 * unlatch);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return farmgate_hi;
},
function(){
const scarecrow_hi = (() => {
  // かかし　12fps・52コマ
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

  const outD = hex("#261221"), outM = hex("#4c242b"), outL = hex("#743c24");
  const woodR = [hex("#3f191d"), hex("#632920"), hex("#8c4125"), hex("#b5622e"), hex("#da8c44"), hex("#f6bc6e")];
  const shirtR = [hex("#14224f"), hex("#1a3e8c"), hex("#1a63c4"), hex("#1b8fe8"), hex("#4ec0ff"), hex("#9be2ff")];
  const redR = [hex("#5c1129"), hex("#8f1735"), hex("#c7223a"), hex("#f34148"), hex("#ff8078")];
  const strawR = [hex("#6b3818"), hex("#99581e"), hex("#c97e26"), hex("#eaab37"), hex("#ffd15c"), hex("#fff096")];
  const burlapR = [hex("#5e2e20"), hex("#884c2e"), hex("#b47244"), hex("#d89c62"), hex("#f0c488"), hex("#ffe6b8")];

  // Static wooden stake post bottom half
  const postSprite = new Uint32Array(size * size);
  const postOcc = new Uint8Array(size * size);
  for (let y = 96; y <= 146; y++) {
    for (let x = 75; x <= 89; x++) {
      const idx = y * size + x;
      postOcc[idx] = 1;
      const u = (x - 75) / 14;
      const grain = Math.sin(x * 0.72 + Math.sin(y * 0.09) * 1.4) * 0.1;
      postSprite[idx] = pick(woodR, clamp(0.68 - u * 0.42 + grain, 0, 1), bayer[y & 3][x & 3] / 16);
    }
  }
  for (let y = 95; y <= 147; y++) {
    for (let x = 74; x <= 90; x++) {
      const i = y * size + x;
      if (!postOcc[i] && (postOcc[i - 1] || postOcc[i + 1] || postOcc[i - size] || postOcc[i + size])) {
        postSprite[i] = outD;
      }
    }
  }

  // Helper to outline a layer buffer
  function makeOutlined(buf, occ, w, h) {
    const out = new Uint32Array(w * h);
    for (let j = 1; j < h - 1; j++) {
      for (let i = 1; i < w - 1; i++) {
        const idx = j * w + i;
        if (occ[idx]) { out[idx] = buf[idx]; continue; }
        if (occ[idx - 1] || occ[idx + 1] || occ[idx - w] || occ[idx + w]) {
          out[idx] = j > h * 0.7 ? outD : j < h * 0.25 ? outL : outM;
        }
      }
    }
    return out;
  }

  // Layer 1: Outstretched blue denim shirt + red yoke/scarf + straw hands & hem (146x82)
  const cw = 146, ch = 82;
  const cBuf = new Uint32Array(cw * ch);
  const cOcc = new Uint8Array(cw * ch);
  const cxC = 73;

  function drawStrawTuft(ox, oy, dir, len, spread) {
    for (let s = 0; s < 13; s++) {
      const ang = (s / 12 - 0.5) * spread + (dir === 0 ? Math.PI * 0.5 : dir < 0 ? Math.PI : 0);
      const l = len * (0.72 + hash2(s * 7, ox + oy) * 0.42);
      for (let r = 0; r <= l; r += 0.5) {
        const px = Math.round(ox + Math.cos(ang) * r);
        const py = Math.round(oy + Math.sin(ang) * r);
        if (px < 1 || px >= cw - 1 || py < 1 || py >= ch - 1) continue;
        for (let t = -1; t <= 1; t++) {
          const tx = dir === 0 ? px + t : px;
          const ty = dir === 0 ? py : py + t;
          if (tx < 1 || tx >= cw - 1 || ty < 1 || ty >= ch - 1) continue;
          const idx = ty * cw + tx;
          cOcc[idx] = 1;
          cBuf[idx] = t === 0 ? pick(strawR, clamp(0.76 - r / (l * 1.9), 0, 1), bayer[ty & 3][tx & 3] / 16) : strawR[1];
        }
      }
    }
  }
  // Straw hands poking out both sleeves & bottom hem
  drawStrawTuft(25, 22, -1, 13, 0.9);
  drawStrawTuft(121, 22, 1, 13, 0.9);
  for (let hx = 56; hx <= 90; hx += 6) drawStrawTuft(hx, 56, 0, 17, 0.45);

  // Shirt sleeves + torso
  for (let j = 6; j < 60; j++) {
    for (let i = 22; i < 124; i++) {
      const dx = Math.abs(i - cxC);
      const inTorso = dx <= 22 + (j > 42 ? (j - 42) * 0.14 : 0) && j >= 7 && j <= 57;
      const sleeveTop = 10 + dx * 0.04;
      const sleeveBot = 33 + Math.sin(dx * 0.15) * 1.5;
      const inSleeve = dx >= 18 && dx <= 48 && j >= sleeveTop && j <= sleeveBot;
      if (!inTorso && !inSleeve) continue;
      const idx = j * cw + i;
      cOcc[idx] = 1;
      const dither = bayer[j & 3][i & 3] / 16;

      // Red neckerchief / plaid yoke around top chest
      if (j < 24 - Math.abs(dx - 6) * 0.35 && dx < 20) {
        const fold = Math.sin(i * 0.38) * 0.12;
        cBuf[idx] = pick(redR, clamp(0.68 - (j - 7) * 0.025 + fold, 0, 1), dither);
      } else {
        const fold = Math.sin((inSleeve ? j * 0.4 : i * 0.25) + Math.sin(i * 0.1) * 2) * 0.10;
        let v = 0.62 - ((j - 10) / 50) * 0.34 - (i - cxC) * 0.002 + fold;
        // Patch sewn on front right belly
        if (i >= 76 && i <= 90 && j >= 34 && j <= 47) {
          cBuf[idx] = (i === 76 || i === 90 || j === 34 || j === 47) ? outD : pick(strawR, 0.56 - (j - 34) * 0.02, dither);
          continue;
        }
        // Center button placket & wooden buttons
        if (Math.abs(i - cxC) <= 2 && j >= 20 && j <= 56) {
          v = 0.25;
          if ((j === 28 || j === 38 || j === 48) && Math.abs(i - cxC) <= 1) {
            cBuf[idx] = strawR[5];
            continue;
          }
        }
        // Rope belt cinched at waist
        if (j >= 46 && j <= 51 && dx <= 24) {
          const twist = ((i + j) % 5) < 2 ? 0.2 : -0.15;
          cBuf[idx] = pick(strawR, clamp(0.56 + twist - (j - 46) * 0.06, 0, 1), dither);
          continue;
        }
        // Cuff seam at sleeves
        if (inSleeve && dx > 43) v -= 0.16;
        cBuf[idx] = pick(shirtR, clamp(v, 0, 1), dither);
      }
    }
  }
  const coatSprite = makeOutlined(cBuf, cOcc, cw, ch);

  // Layer 2: Stitched burlap head (52x50)
  const hw = 52, hh = 50;
  const hBuf = new Uint32Array(hw * hh);
  const hOcc = new Uint8Array(hw * hh);
  for (let j = 2; j < hh - 2; j++) {
    for (let i = 2; i < hw - 2; i++) {
      const dx = (i - 26) / 21, dy = (j - 25) / 21;
      const d = Math.hypot(dx, dy);
      if (d > 1.0) continue;
      const idx = j * hw + i;
      hOcc[idx] = 1;
      const dither = bayer[j & 3][i & 3] / 16;
      const weave = ((i + j) & 1) ? 0.04 : -0.04;
      let v = 0.66 - dx * 0.20 - dy * 0.18 + (1 - d) * 0.18 + weave;
      // Rosy cloth cheeks
      for (const cx0 of [15, 37]) {
        const cd = Math.hypot(i - cx0, j - 31);
        if (cd < 5.5) {
          hBuf[idx] = pick(redR, 0.72 - cd * 0.05, dither);
          break;
        }
      }
      if (hBuf[idx]) continue;
      hBuf[idx] = pick(burlapR, clamp(v, 0, 1), dither);
    }
  }
  // Button eyes, triangular orange nose patch, stitched smiling mouth
  for (const ex of [18, 34]) {
    for (let j = 19; j <= 25; j++) {
      for (let i = ex - 3; i <= ex + 3; i++) {
        if (Math.hypot(i - ex, j - 22) <= 3.1) hBuf[j * hw + i] = outD;
      }
    }
    hBuf[21 * hw + ex - 1] = strawR[5];
  }
  for (let j = 25; j <= 31; j++) {
    const span = Math.floor((j - 24) * 0.55);
    for (let i = 26 - span; i <= 26 + span; i++) hBuf[j * hw + i] = redR[3];
  }
  for (let i = 17; i <= 35; i++) {
    const sy = Math.round(37 - Math.pow((i - 26) / 9, 2) * 3.5);
    hBuf[sy * hw + i] = outD;
    hBuf[(sy + 1) * hw + i] = outD;
    if (i % 4 === 0) { hBuf[(sy - 2) * hw + i] = outD; hBuf[(sy + 2) * hw + i] = outD; }
  }
  const headSprite = makeOutlined(hBuf, hOcc, hw, hh);

  // Layer 3: Wide-brimmed golden straw hat with red ribbon band (90x46)
  const sw = 90, sh = 46;
  const sBuf = new Uint32Array(sw * sh);
  const sOcc = new Uint8Array(sw * sh);
  for (let j = 2; j < sh - 2; j++) {
    for (let i = 2; i < sw - 2; i++) {
      const dx = i - 45;
      // Wide brim ellipse
      const brimD = Math.hypot(dx / 41, (j - 30) / 11);
      // Tapered crown dome
      const crownW = 20 + (j - 6) * 0.14;
      const inCrown = j >= 6 && j <= 28 && Math.abs(dx) <= crownW && Math.hypot(dx / 21, (j - 19) / 14) <= 1.05;
      if (brimD > 1.0 && !inCrown) continue;
      const idx = j * sw + i;
      sOcc[idx] = 1;
      const dither = bayer[j & 3][i & 3] / 16;
      if (inCrown && j < 28) {
        if (j >= 21 && j <= 27) {
          sBuf[idx] = pick(redR, clamp(0.68 - dx * 0.015 - (j - 21) * 0.03, 0, 1), dither);
        } else {
          const braid = Math.sin(j * 0.85) * 0.08 + ((Math.floor(i / 4) + j) & 1) * 0.04;
          sBuf[idx] = pick(strawR, clamp(0.68 - dx * 0.016 - (j - 6) * 0.01 + braid, 0, 1), dither);
        }
      } else {
        const braid = Math.sin(brimD * 28) * 0.09;
        const v = 0.62 - dx * 0.006 - (j - 26) * 0.018 + braid;
        sBuf[idx] = pick(strawR, clamp(v, 0, 1), dither);
      }
    }
  }
  const hatSprite = makeOutlined(sBuf, sOcc, sw, sh);

  function blitBend(src, w, h, ox, oy, shiftFn) {
    for (let j = 0; j < h; j++) {
      const dx = Math.round(shiftFn(j, oy + j));
      const ty = oy + j;
      if (ty < 0 || ty >= size) continue;
      for (let i = 0; i < w; i++) {
        const col = src[j * w + i];
        if (!col) continue;
        const tx = ox + i + dx;
        if (tx >= 0 && tx < size) data[ty * size + tx] = col;
      }
    }
  }

  function blitRot(src, w, h, pivX, pivY, dstX, dstY, angle) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const rad = Math.ceil(Math.hypot(w, h) * 0.56) + 2;
    for (let dy = -rad; dy <= rad; dy++) {
      const ty = dstY + dy;
      if (ty < 0 || ty >= size) continue;
      for (let dx = -rad; dx <= rad; dx++) {
        const tx = dstX + dx;
        if (tx < 0 || tx >= size) continue;
        const si = Math.round(c * dx + s * dy + pivX);
        const sj = Math.round(-s * dx + c * dy + pivY);
        if (si >= 0 && si < w && sj >= 0 && sj < h) {
          const col = src[sj * w + si];
          if (col) data[ty * size + tx] = col;
        }
      }
    }
  }

  return function(frame = 0) {
    data.set(postSprite);
    const t = frame % 52;
    const wind = Math.sin(t * Math.PI / 26);

    blitBend(coatSprite, cw, ch, 9, 59, (_, y) => (108 - y) * wind * 0.14);
    blitRot(headSprite, hw, hh, 26, 40, 82 + Math.round(3.5 * wind), 66, 0.065 * wind);
    blitRot(hatSprite, sw, sh, 45, 32, 82 + Math.round(5.2 * wind), 47, 0.125 * wind + 0.035 * Math.sin(t * Math.PI / 13));

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return scarecrow_hi;
},
function(){
const barbedwire_hi = (() => {
  // 有刺鉄線　12fps・44コマ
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

  const outD = hex("#181324"), outM = hex("#2f2a45");
  const metalR = [hex("#29253f"), hex("#3e3e61"), hex("#5a648a"), hex("#7e92ba"), hex("#a8c0e4"), hex("#d5e7fc"), hex("#fffefb")];

  // Pre-render horizontal spiral barbed-wire coil with back-to-front depth sorting and sharp paired barbs
  const w = 152, h = 128;
  const zBuf = new Float32Array(w * h);
  const cBuf = new Uint32Array(w * h);
  const occ = new Uint8Array(w * h);
  zBuf.fill(-999);

  const barbsMeta = [];
  const steps = 680;
  for (let k = 0; k <= steps; k++) {
    const s = k / steps;
    const theta = s * Math.PI * 2 * 3.15 + 0.5;
    const px = 22 + s * 108 + Math.cos(theta) * 14;
    const py = 64 - Math.sin(theta) * 36;
    const pz = Math.cos(theta); // >0 front, <0 back

    const rTube = pz > 0 ? 4.4 : 3.6;
    const twist = Math.sin(k * 0.45) * 0.16;
    const ri = Math.ceil(rTube + 1);
    const ix = Math.round(px), iy = Math.round(py);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > rTube) continue;
        const tx = ix + dx, ty = iy + dy;
        if (tx < 2 || tx >= w - 2 || ty < 2 || ty >= h - 2) continue;
        const z = pz * 10 + Math.sqrt(Math.max(0, rTube * rTube - d * d));
        const idx = ty * w + tx;
        if (z < zBuf[idx]) continue;
        zBuf[idx] = z;
        occ[idx] = 1;
        const ny = dy / rTube, nx = dx / rTube;
        const depthDim = pz > 0 ? 0.12 : -0.18;
        const v = 0.54 - ny * 0.36 - nx * 0.14 + depthDim + twist;
        cBuf[idx] = pick(metalR, clamp(v, 0, 1), bayer[ty & 3][tx & 3] / 16);
      }
    }

    // Place sharp paired double-barbs along coil crests & troughs
    if (k === 58 || k === 155 || k === 265 || k === 362 || k === 465 || k === 575 || k === 640) {
      const bz = pz * 10 + 6;
      const baseAng = (k % 2 === 0 ? 0.65 : -0.75) + (pz > 0 ? 0 : 0.3);
      for (const side of [-1, 1]) {
        const ba = baseAng + side * Math.PI * 0.5 + (side === -1 ? 0.35 : -0.25);
        for (let r = 0; r <= 14; r += 0.4) {
          const bx = Math.round(px + Math.cos(ba) * r);
          const by = Math.round(py + Math.sin(ba) * r);
          const half = Math.max(0.6, 2.3 * (1 - r / 14.5));
          const hr = Math.ceil(half);
          for (let oy = -hr; oy <= hr; oy++) {
            for (let ox = -hr; ox <= hr; ox++) {
              if (Math.hypot(ox, oy) > half) continue;
              const tx = bx + ox, ty = by + oy;
              if (tx < 2 || tx >= w - 2 || ty < 2 || ty >= h - 2) continue;
              const idx = ty * w + tx;
              if (bz < zBuf[idx] - 1) continue;
              zBuf[idx] = bz;
              occ[idx] = 1;
              cBuf[idx] = pick(metalR, clamp(0.76 - oy * 0.16 + (r > 9 ? 0.2 : 0), 0, 1), bayer[ty & 3][tx & 3] / 16);
            }
          }
        }
      }
      // Small twisted center collar wrapping barb base
      for (let oy = -4; oy <= 4; oy++) {
        for (let ox = -4; ox <= 4; ox++) {
          if (Math.hypot(ox, oy) <= 4.1) {
            const tx = ix + ox, ty = iy + oy;
            const idx = ty * w + tx;
            occ[idx] = 1;
            zBuf[idx] = bz + 1;
            cBuf[idx] = pick(metalR, clamp(0.55 - oy * 0.12 + (((ox + oy) & 1) ? 0.12 : -0.08), 0, 1), bayer[ty & 3][tx & 3] / 16);
          }
        }
      }
      const tipX = Math.round(px + Math.cos(baseAng + Math.PI * 0.5 - 0.25) * 14);
      const tipY = Math.round(py + Math.sin(baseAng + Math.PI * 0.5 - 0.25) * 14);
      if (barbsMeta.length < 5 && (k === 58 || k === 265 || k === 465 || k === 575 || k === 362)) {
        barbsMeta.push([tipX - w / 2, tipY - h / 2, 5 + barbsMeta.length * 7]);
      }
    }
  }

  const sprite = new Uint32Array(w * h);
  for (let j = 1; j < h - 1; j++) {
    for (let i = 1; i < w - 1; i++) {
      const idx = j * w + i;
      if (occ[idx]) { sprite[idx] = cBuf[idx]; continue; }
      if (occ[idx - 1] || occ[idx + 1] || occ[idx - w] || occ[idx + w]) {
        sprite[idx] = j > h * 0.65 ? outD : outM;
      }
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = col;
  }
  function shine(cx0, cy0, r) {
    for (let i = -r; i <= r; i++) {
      const c = Math.abs(i) <= Math.ceil(r * 0.5) ? metalR[6] : metalR[4];
      plot(cx0 + i, cy0, c);
      plot(cx0, cy0 + i, c);
    }
    if (r >= 4) {
      plot(cx0 - 1, cy0 - 1, metalR[6]); plot(cx0 + 1, cy0 - 1, metalR[6]);
      plot(cx0 - 1, cy0 + 1, metalR[6]); plot(cx0 + 1, cy0 + 1, metalR[6]);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 44;
    const tension = pulse(t, 2, 15, 20, 35);
    const sx = 0.90 + 0.045 * tension;
    const sy = 1.0 - 0.13 * tension;
    const dw = Math.round(w * sx);
    const dh = Math.round(h * sy);
    const ox = Math.floor((size - dw) / 2);
    const oy = Math.floor((size - dh) / 2);

    for (let j = 0; j < dh; j++) {
      const sj = Math.min(h - 1, Math.floor(j * h / dh));
      const ty = oy + j;
      for (let i = 0; i < dw; i++) {
        const si = Math.min(w - 1, Math.floor(i * w / dw));
        const col = sprite[sj * w + si];
        if (col) data[ty * size + ox + i] = col;
      }
    }

    for (const [bx, by, at] of barbsMeta) {
      const gr = Math.round(6.5 * pulse(t, at - 4, at, at + 1, at + 5));
      if (gr >= 2) {
        shine(Math.round(82 + bx * sx), Math.round(82 + by * sy), gr);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return barbedwire_hi;
},
function(){
const steeldrum_hi = (() => {
  // ドラム缶　12fps・48コマ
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

  const outD = hex("#141329"), outM = hex("#1f2145"), outL = hex("#2f3e78");
  const blueR = [hex("#0e1c42"), hex("#152c64"), hex("#154699"), hex("#1469cb"), hex("#148cef"), hex("#2cb4fc"), hex("#63dcff"), hex("#a6f2ff"), hex("#ebfcff")];
  const rimR = [hex("#1f213d"), hex("#3c436b"), hex("#677aa6"), hex("#9cb5db"), hex("#d4e7fc"), hex("#fffefa")];

  const cx = 82;
  const rx = 46, ryTop = 18;
  const topY = 34, botY = 130;

  // Precompute drum mask, normal, rib profile, static top rim
  const occ = new Uint8Array(size * size);
  const faceType = new Uint8Array(size * size); // 1=top lid, 2=body
  const nxArr = new Float32Array(size * size);
  const nyArr = new Float32Array(size * size);
  const radArr = new Float32Array(size * size);

  function ribBump(y) {
    let b = 0;
    for (const ry of [62, 98]) {
      const d = Math.abs(y - ry);
      if (d < 5.5) b = Math.max(b, Math.cos((d / 5.5) * Math.PI * 0.5));
    }
    if (y >= topY && y <= topY + 6) b = Math.max(b, 0.72);
    if (y >= botY - 5 && y <= botY + 2) b = Math.max(b, 0.68);
    return b;
  }

  for (let y = 12; y <= 152; y++) {
    for (let x = 22; x <= 142; x++) {
      const dx = x - cx;
      const dTop = Math.hypot(dx / rx, (y - topY) / ryTop);
      const dBot = Math.hypot(dx / rx, (y - botY) / ryTop);
      const idx = y * size + x;
      if (dTop <= 1.0) {
        occ[idx] = 1;
        faceType[idx] = 1;
        radArr[idx] = dTop;
        nxArr[idx] = dx / rx;
        nyArr[idx] = (y - topY) / ryTop;
      } else if (y >= topY && y <= botY) {
        const bump = ribBump(y);
        const effRx = rx + bump * 4.2;
        if (Math.abs(dx) <= effRx) {
          occ[idx] = 1;
          faceType[idx] = 2;
          nxArr[idx] = dx / effRx;
          nyArr[idx] = bump;
        }
      } else if (dBot <= 1.0 && y > botY) {
        // Bottom curved skirt following ellipse
        const bump = 0.65;
        if (Math.hypot(dx / (rx + bump * 3.2), (y - botY) / (ryTop + 1.5)) <= 1.0) {
          occ[idx] = 1;
          faceType[idx] = 2;
          nxArr[idx] = dx / rx;
          nyArr[idx] = 0.5;
        }
      }
    }
  }

  // Also ensure rounded bottom edge curve matches cylinder perspective smoothly
  const bodyBase = new Uint32Array(size * size);
  const outMask = new Uint8Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        outMask[i] = y > 122 ? 2 : y < 28 ? 3 : 1;
      }
    }
  }
  for (let y = 2; y < size - 2; y++) {
    for (let x = 2; x < size - 2; x++) {
      const i = y * size + x;
      if (!occ[i] && !outMask[i] && y > 126 && occ[i - size] && !occ[i + size]) outMask[i] = 2;
    }
  }

  // Static outline + pixel prefill for top recessed rim
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = y * size + x;
      if (outMask[i]) bodyBase[i] = outMask[i] === 2 ? outD : outMask[i] === 3 ? outL : outM;
    }
  }

  return function(frame = 0) {
    data.set(bodyBase);
    const t = frame % 48;
    const angle = (t / 48) * Math.PI * 2;
    const specShift = Math.sin(angle) * 0.16;

    for (let y = 12; y <= 152; y++) {
      const rib = ribBump(y);
      const isTopBead = y >= topY - 2 && y <= topY + 5;
      const isBotBead = y >= botY - 5;
      const ribDeriv = (ribBump(y - 1) - ribBump(y + 1)) * 0.45;
      for (let x = 24; x <= 140; x++) {
        const i = y * size + x;
        if (!occ[i]) continue;
        const dither = bayer[y & 3][x & 3] / 16;
        const nx = nxArr[i];
        if (faceType[i] === 1) {
          const d = radArr[i];
          const ny = nyArr[i];
          if (d > 0.85) {
            // Thick rolled steel chime rim around top lid
            const rimT = (d - 0.85) / 0.15;
            const v = 0.34 + 0.56 * Math.sin(rimT * Math.PI) - nx * 0.16 - ny * 0.22;
            data[i] = pick(blueR, clamp(v, 0, 1), dither);
            if (d > 0.96 && ny < 0) data[i] = blueR[8];
          } else {
            // Recessed circular flat top face with inner rim cast shadow
            let v = 0.46 - nx * 0.10 - ny * 0.18 + (hash2(x, y) - 0.5) * 0.04;
            if (d > 0.72 && ny < 0.2) v -= 0.26 * ((d - 0.72) / 0.13);
            if (d > 0.76 && ny > 0.25) v += 0.10;
            // Subtle swirling specular glint tied to drum rotation
            const glintD = Math.abs(nx + Math.cos(angle) * 0.25 - ny * 0.4);
            if (glintD < 0.16) v += 0.14 * (1 - glintD / 0.16);
            data[i] = pick(blueR, clamp(v, 0, 1), dither);
          }
        } else {
          // Cylindrical painted steel drum body with smooth rotating specular ribbon & two heavy rolling hoops
          const cyl = Math.sqrt(Math.max(0, 1 - nx * nx));
          const lightX = nx + 0.34 - specShift;
          const mainSpec = Math.exp(-lightX * lightX * 7.5);
          const rimBack = nx > 0.65 ? (nx - 0.65) * 0.58 : 0; // Cool reflected sky bounce on right edge
          let v = 0.14 + 0.42 * cyl + 0.46 * mainSpec + rimBack;
          // Heavy rolling hoops (bright upper bevel, dark lower crease)
          if (rib > 0.05) {
            v += ribDeriv * 0.65 + (rib > 0.7 ? 0.08 : 0);
            if (rib < 0.22 && ribDeriv < 0) v -= 0.22;
          }
          // Subtle ambient shadow directly beneath top/bottom hoops & top chime
          if (Math.abs(y - 68) < 2.5 || Math.abs(y - 104) < 2.5 || (y > topY + 6 && y < topY + 12)) {
            v -= 0.18;
          }
          if (isTopBead || isBotBead) v -= 0.04;
          // Faint painted brushed metal grain
          v += (hash2(x, y >> 1) - 0.5) * 0.035;
          // Crisp vertical white-cyan highlight stripe shifting smoothly with rotation
          const stripX = nx + 0.28 - specShift * 0.85;
          if (Math.abs(stripX) < 0.09 && !isBotBead) v += 0.20;
          // Secondary crisp glint on hoops
          if (rib > 0.65 && Math.abs(stripX + 0.04) < 0.12) v += 0.22;
          data[i] = pick(blueR, clamp(v, 0, 1), dither);
        }
      }
    }

    // Orbiting silver-steel bung cap (large) & vent plug (small) on the elliptical top face
    function drawCap(ang, rOrbit, radCap, hCap) {
      const bx = Math.round(cx + Math.cos(ang) * rOrbit * rx);
      const by = Math.round(topY + Math.sin(ang) * rOrbit * ryTop);
      for (let j = -radCap - 2; j <= radCap + hCap; j++) {
        for (let i = -radCap - 2; i <= radCap + 2; i++) {
          const dTop = Math.hypot(i / radCap, (j + 1) / (radCap * 0.58));
          const inSide = Math.abs(i) <= radCap && j >= -1 && j <= hCap - 1;
          const dBot = Math.hypot(i / radCap, (j - (hCap - 1)) / (radCap * 0.58));
          const tx = bx + i, ty = by + j;
          if (dTop <= 1.0) {
            const v = 0.72 - i * 0.04 - j * 0.05;
            data[ty * size + tx] = dTop > 0.82 ? outD : pick(rimR, clamp(v, 0, 1), bayer[ty & 3][tx & 3] / 16);
          } else if (inSide || dBot <= 1.0) {
            const v = 0.36 - i * 0.03;
            data[ty * size + tx] = (Math.abs(i) === radCap || dBot > 0.82) ? outD : pick(rimR, clamp(v, 0, 1), bayer[ty & 3][tx & 3] / 16);
          }
        }
      }
    }
    drawCap(angle, 0.56, 7, 4);
    drawCap(angle + Math.PI, 0.52, 4, 3);

    // Subtle moving weld seam line on drum cylinder
    const seamAng = angle + 1.8;
    if (Math.sin(seamAng) > 0) {
      const sx = Math.round(cx + Math.cos(seamAng) * rx);
      if (sx > cx - rx + 4 && sx < cx + rx - 4) {
        for (let y = topY + 6; y < botY - 4; y++) {
          const i = y * size + sx;
          if (occ[i] && faceType[i] === 2) {
            data[i] = blueR[1];
            data[i + 1] = blueR[Math.min(7, 4)];
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return steeldrum_hi;
},
function(){
const mooringpost_hi = (() => {
  // 船の係留柱　12fps・42コマ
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
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (d - 0.5) * 0.42), 0, ramp.length - 1)];
  }

  const outD = hex("#181322"), outM = hex("#2e263c");
  const ironR = [hex("#1c192b"), hex("#2b2842"), hex("#3e3f61"), hex("#545c82"), hex("#7283ad"), hex("#9cb2d6"), hex("#cde0fa"), hex("#fffefa")];
  const yelR = [hex("#6d2f18"), hex("#98451a"), hex("#c76917"), hex("#eb931c"), hex("#ffc12b"), hex("#ffdf5e"), hex("#fff7ab"), hex("#fffefa")];

  // Heavy cast-iron bolted base plate (elliptical/rounded-square platform)
  const baseBuf = new Uint32Array(size * size);
  const baseOcc = new Uint8Array(size * size);
  const cx = 78, footCy = 114;

  for (let y = 84; y <= 146; y++) {
    for (let x = 16; x <= 142; x++) {
      const dx = (x - cx) / 57;
      const dyTop = (y - (footCy - 6)) / 22;
      const dyBot = (y - (footCy + 6)) / 22;
      const topR = Math.pow(Math.abs(dx), 2.5) + Math.pow(Math.abs(dyTop), 2.5);
      const botR = Math.pow(Math.abs(dx), 2.5) + Math.pow(Math.abs(dyBot), 2.5);
      const idx = y * size + x;
      const dither = bayer[y & 3][x & 3] / 16;
      const tex = (hash2(x, y) - 0.5) * 0.08;
      if (topR <= 1.0) {
        baseOcc[idx] = 1;
        let v = 0.34 - dx * 0.14 - dyTop * 0.22 + tex;
        if (topR > 0.78) v += dyTop < 0 ? 0.26 : -0.10;
        // Soft collar shadow beneath bollard neck
        if (Math.hypot((x - 66) / 26, (y - 107) / 11) < 1.0) v -= 0.20;
        baseBuf[idx] = pick(ironR, clamp(v, 0, 1), dither);
      } else if (y >= footCy - 6 && botR <= 1.0) {
        baseOcc[idx] = 1;
        let v = 0.22 - dx * 0.16 + tex;
        if (y > footCy + 21) v -= 0.10;
        if (y === footCy + 14) v += 0.10;
        baseBuf[idx] = pick(ironR, clamp(v, 0, 1), dither);
      }
    }
  }

  function drawBolt(bx, by) {
    for (let j = -7; j <= 8; j++) {
      for (let i = -8; i <= 8; i++) {
        const dTop = Math.hypot(i / 6.5, (j + 1.5) / 4.2);
        const inWall = Math.abs(i) <= 6 && j >= -1 && j <= 4;
        const dBot = Math.hypot(i / 6.5, (j - 3.5) / 4.2);
        const x = bx + i, y = by + j;
        if (dTop <= 1.0) {
          baseOcc[y * size + x] = 1;
          baseBuf[y * size + x] = dTop > 0.80 ? outD : pick(ironR, clamp(0.84 - i * 0.04 - j * 0.06, 0, 1), bayer[y & 3][x & 3] / 16);
        } else if (inWall || dBot <= 1.0) {
          baseOcc[y * size + x] = 1;
          baseBuf[y * size + x] = (Math.abs(i) >= 6 || dBot > 0.80) ? outD : pick(ironR, clamp(0.42 - i * 0.05, 0, 1), bayer[y & 3][x & 3] / 16);
        }
      }
    }
  }
  drawBolt(39, 98);
  drawBolt(117, 98);

  const footSprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (baseOcc[i]) { footSprite[i] = baseBuf[i]; continue; }
      if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - size] || baseOcc[i + size]) {
        footSprite[i] = y > 120 ? outD : outM;
      }
    }
  }

  // Front two hex anchor bolts drawn in front of bollard shaft
  const frontBoltSprite = new Uint32Array(size * size);
  function drawFrontBolt(bx, by) {
    for (let j = -7; j <= 8; j++) {
      for (let i = -8; i <= 8; i++) {
        const dTop = Math.hypot(i / 6.8, (j + 1.5) / 4.4);
        const inWall = Math.abs(i) <= 6 && j >= -1 && j <= 4;
        const dBot = Math.hypot(i / 6.8, (j - 3.5) / 4.4);
        const x = bx + i, y = by + j;
        if (dTop <= 1.0) {
          frontBoltSprite[y * size + x] = dTop > 0.80 ? outD : pick(ironR, clamp(0.86 - i * 0.04 - j * 0.06, 0, 1), bayer[y & 3][x & 3] / 16);
        } else if (inWall || dBot <= 1.0) {
          frontBoltSprite[y * size + x] = (Math.abs(i) >= 6 || dBot > 0.80) ? outD : pick(ironR, clamp(0.42 - i * 0.05, 0, 1), bayer[y & 3][x & 3] / 16);
        }
      }
    }
  }
  drawFrontBolt(41, 118);
  drawFrontBolt(115, 118);

  // Pre-build cast-iron curved T-head bollard casting with glossy yellow rounded top cap
  const cw = 128, ch = 104;
  const cBuf = new Uint32Array(cw * ch);
  const cOcc = new Uint8Array(cw * ch);

  for (let j = 2; j < ch - 2; j++) {
    for (let i = 2; i < cw - 2; i++) {
      const idx = j * cw + i;
      const dither = bayer[j & 3][i & 3] / 16;
      const tex = (hash2(i * 2, j * 2) - 0.5) * 0.07;

      // Cast-iron cylindrical base neck curving right under the yellow horn
      const neckCx = 38 + Math.pow(Math.max(0, 74 - j) / 48, 1.8) * 20;
      const neckHalfW = 24 - Math.max(0, 62 - j) * 0.06;
      const inNeck = j >= 38 && j <= 95 && Math.abs(i - neckCx) <= neckHalfW;
      const inBottomCurve = j > 88 && Math.hypot((i - 38) / 25, (j - 91) / 9) <= 1.0;

      // Sweeping yellow cast mooring horn dome arcing to the right
      const hornD = Math.hypot((i - 72) / 50, (j - 34) / 24);
      const lipCut = j > 48 + (i - 36) * 0.05;
      const inHorn = hornD <= 1.0 && !lipCut;
      const inHornFront = j >= 24 && j <= 52 && Math.hypot((i - 73) / 49, (j - 36) / 18) <= 1.0;

      if (inHorn || inHornFront) {
        cOcc[idx] = 1;
        const ux = (i - 72) / 50, uy = (j - 33) / 24;
        const dome = Math.sqrt(Math.max(0, 1 - Math.min(1, ux * ux + uy * uy) * 0.85));
        let v = 0.28 + 0.52 * dome - ux * 0.14 - uy * 0.24 + tex * 0.5;
        // Glossy curved enamel reflection upper-left on horn
        const spec = Math.hypot((ux + 0.28) * 1.4, (uy + 0.34) * 2.4);
        if (spec < 0.38) v += 0.36 * (1 - spec / 0.38);
        if (j > 44) v -= 0.18;
        cBuf[idx] = pick(yelR, clamp(v, 0, 1), dither);
        // Painted crisp dark separation stripe right beneath yellow cap skirt
        if (j >= 50 && j <= 53 && i >= 24 && i <= 116) cBuf[idx] = yelR[0];
      } else if (inNeck || inBottomCurve) {
        cOcc[idx] = 1;
        const nx = (i - neckCx) / neckHalfW;
        const cyl = Math.sqrt(Math.max(0, 1 - nx * nx));
        let v = 0.14 + 0.42 * cyl - nx * 0.18 + tex;
        // Strong cool reflection ridge on left side of cast-iron column
        if (nx > -0.68 && nx < -0.35) v += 0.24;
        // Deep cast shadow directly under yellow horn overhang
        if (j < 60) v -= 0.24 * ((60 - j) / 22);
        // Subtle base flare bevel
        if (j > 84) v += 0.08 * Math.sin(((j - 84) / 11) * Math.PI);
        cBuf[idx] = pick(ironR, clamp(v, 0, 1), dither);
      }
    }
  }

  const castSprite = new Uint32Array(cw * ch);
  for (let j = 1; j < ch - 1; j++) {
    for (let i = 1; i < cw - 1; i++) {
      const idx = j * cw + i;
      if (cOcc[idx]) { castSprite[idx] = cBuf[idx]; continue; }
      if (cOcc[idx - 1] || cOcc[idx + 1] || cOcc[idx - cw] || cOcc[idx + cw]) {
        castSprite[idx] = j > 72 ? outD : outM;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.set(footSprite);
    const t = frame % 42;
    const pull = pulse(t, 4, 14, 17, 34);

    // Draw bollard casting with subtle rightward elastic pull bending from base
    const ox = 24, oy = 21;
    for (let j = 0; j < ch; j++) {
      const bend = Math.round(Math.max(0, (86 - j) / 72) * 8.5 * pull);
      const ty = oy + j;
      if (ty < 0 || ty >= size) continue;
      for (let i = 0; i < cw; i++) {
        const col = castSprite[j * cw + i];
        if (!col) continue;
        const tx = ox + i + bend;
        if (tx >= 0 && tx < size) data[ty * size + tx] = col;
      }
    }

    // Sweeping specular gleam across the curved yellow dome
    if (t >= 8 && t <= 24) {
      const p = (t - 8) / 16;
      const gx = Math.round(52 + p * 74);
      const gy = Math.round(41 - Math.sin(p * Math.PI) * 7);
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          if (Math.hypot(dx / 5, dy / 3) <= 1.0) {
            const tx = gx + dx, ty = gy + dy;
            const i = ty * size + tx;
            if (data[i] && ty >= 26 && ty <= 58) data[i] = Math.hypot(dx, dy) < 2.2 ? yelR[7] : yelR[6];
          }
        }
      }
    }

    // Front mounting hex bolts overlay
    for (let i = 0; i < size * size; i++) {
      if (frontBoltSprite[i]) data[i] = frontBoltSprite[i];
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return mooringpost_hi;
},
function(){
const pier_hi = (() => {
  // 桟橋　12fps・44コマ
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

  const outD = hex("#21101d"), outM = hex("#452028"), outL = hex("#6b3322");
  const woodR = [hex("#38151a"), hex("#541f25"), hex("#752f22"), hex("#964324"), hex("#b95d2b"), hex("#d87b35"), hex("#ee9b4c"), hex("#ffca7e"), hex("#ffe6b2")];
  const wetR = [hex("#1f2336"), hex("#323a57"), hex("#4f5d80"), hex("#788db0")];

  // Underneath diagonal perspective stringer beams
  const beamBuf = new Uint32Array(size * size);
  const beamOcc = new Uint8Array(size * size);
  for (let y = 34; y <= 140; y++) {
    const t = (y - 34) / 106;
    const lx = Math.round(52 - t * 21);
    const rx = Math.round(112 + t * 21);
    for (const bx of [lx, rx]) {
      const half = Math.round(5 + t * 3);
      for (let x = bx - half; x <= bx + half; x++) {
        const idx = y * size + x;
        beamOcc[idx] = 1;
        beamBuf[idx] = pick(woodR, 0.14 + (bx === lx ? 0.10 : 0.04), bayer[y & 3][x & 3] / 16);
      }
    }
    // Front lower cross apron beam under nearest plank
    if (y >= 118 && y <= 136) {
      for (let x = lx - 4; x <= rx + 4; x++) {
        const idx = y * size + x;
        beamOcc[idx] = 1;
        beamBuf[idx] = pick(woodR, clamp(0.24 - ((y - 118) / 18) * 0.16, 0, 1), bayer[y & 3][x & 3] / 16);
      }
    }
  }
  const beamSprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (beamOcc[i]) { beamSprite[i] = beamBuf[i]; continue; }
      if (beamOcc[i - 1] || beamOcc[i + 1] || beamOcc[i - size] || beamOcc[i + size]) beamSprite[i] = outD;
    }
  }

  // 7 transverse perspective planks (back-to-front)
  const planks = [];
  const plankSpecs = [
    [35, 11, 56, 108],
    [47, 11, 53, 111],
    [59, 12, 49, 115],
    [72, 13, 45, 119],
    [86, 14, 41, 123],
    [101, 15, 36, 128],
    [117, 16, 31, 133]
  ];
  plankSpecs.forEach(([y0, h, x0, x1], pIdx) => {
    const pw = x1 - x0 + 6;
    const ph = h + 6;
    const buf = new Uint32Array(pw * ph);
    const occ = new Uint8Array(pw * ph);
    for (let j = 1; j < ph - 1; j++) {
      const topSlope = (j - 2) / (h - 2);
      const shrink = (1 - topSlope) * 1.4;
      for (let i = Math.round(2 + shrink); i <= Math.round(pw - 3 - shrink); i++) {
        if (j < 2 || j >= ph - 2) continue;
        const idx = j * pw + i;
        occ[idx] = 1;
        const dither = bayer[j & 3][i & 3] / 16;
        const grain = Math.sin((j + pIdx * 3) * 0.72 + Math.sin(i * 0.08 + pIdx * 1.9) * 1.5) * 0.10
          + (hash2(i >> 2, j + pIdx * 11) - 0.5) * 0.06;
        let v;
        if (j > ph - 5) {
          // Thick front plank lip edge
          v = 0.28 - ((j - (ph - 5)) * 0.08) + grain * 0.5;
        } else {
          v = 0.62 - ((i / pw) * 0.16) + ((pIdx & 1) ? 0.04 : -0.04) + grain;
          if (j <= 3) v += 0.20;
          // Small iron plank nails near both stringers
          for (const nx of [11, pw - 12]) {
            if (Math.hypot(i - nx, j - 6) < 1.8) v = 0.08;
          }
        }
        buf[idx] = pick(woodR, clamp(v, 0, 1), dither);
      }
    }
    const spr = new Uint32Array(pw * ph);
    for (let j = 1; j < ph - 1; j++) {
      for (let i = 1; i < pw - 1; i++) {
        const idx = j * pw + i;
        if (occ[idx]) { spr[idx] = buf[idx]; continue; }
        if (occ[idx - 1] || occ[idx + 1] || occ[idx - pw] || occ[idx + pw]) {
          spr[idx] = j > ph - 4 ? outD : j < 3 ? outL : outM;
        }
      }
    }
    planks.push({ x0: x0 - 3, y0: y0 - 2, w: pw, h: ph, spr });
  });

  // 3 pairs of round weathered timber pilings (far, mid, near)
  const pileDefs = [
    { x: 46, yTop: 22, r: 8, h: 42 },
    { x: 118, yTop: 22, r: 8, h: 42 },
    { x: 35, yTop: 52, r: 10, h: 52 },
    { x: 129, yTop: 52, r: 10, h: 52 },
    { x: 24, yTop: 88, r: 12, h: 56 },
    { x: 140, yTop: 88, r: 12, h: 56 }
  ];
  const pileSprites = pileDefs.map((p, idx) => {
    const pw = p.r * 2 + 6, ph = p.h + 12;
    const buf = new Uint32Array(pw * ph);
    const occ = new Uint8Array(pw * ph);
    const pcx = Math.floor(pw / 2);
    const ry = Math.round(p.r * 0.56);
    for (let j = 2; j < ph - 2; j++) {
      for (let i = 2; i < pw - 2; i++) {
        const dx = (i - pcx) / p.r;
        const dTop = Math.hypot(dx, (j - (ry + 2)) / ry);
        const dBot = Math.hypot(dx, (j - (ph - ry - 3)) / ry);
        const iIdx = j * pw + i;
        const dither = bayer[j & 3][i & 3] / 16;
        if (dTop <= 1.0) {
          occ[iIdx] = 1;
          // End-grain concentric wood growth rings on rounded top cap
          const ring = Math.sin(dTop * 12) * 0.08;
          const v = 0.72 + ring - dx * 0.14 - ((j - ry - 2) / ry) * 0.12;
          buf[iIdx] = dTop > 0.85 ? woodR[3] : pick(woodR, clamp(v, 0, 1), dither);
        } else if ((j >= ry + 2 && j <= ph - ry - 3 && Math.abs(dx) <= 1.0) || dBot <= 1.0) {
          occ[iIdx] = 1;
          const cyl = Math.sqrt(Math.max(0, 1 - dx * dx));
          const bark = Math.sin(i * 0.85 + idx * 1.3) * 0.10 + (hash2(i, j >> 2) - 0.5) * 0.06;
          let v = 0.18 + 0.44 * cyl - dx * 0.22 + bark;
          if (j < ry + 6) v -= 0.18;
          buf[iIdx] = pick(woodR, clamp(v, 0, 1), dither);
        }
      }
    }
    const spr = new Uint32Array(pw * ph);
    for (let j = 1; j < ph - 1; j++) {
      for (let i = 1; i < pw - 1; i++) {
        const iIdx = j * pw + i;
        if (occ[iIdx]) { spr[iIdx] = buf[iIdx]; continue; }
        if (occ[iIdx - 1] || occ[iIdx + 1] || occ[iIdx - pw] || occ[iIdx + pw]) {
          spr[iIdx] = j > ph - 8 ? outD : j < 6 ? outL : outM;
        }
      }
    }
    return { ox: p.x - pcx, oy: p.yTop, w: pw, h: ph, r: p.r, ry, occ, spr, pair: Math.floor(idx / 2) };
  });

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.set(beamSprite);
    const t = frame % 44;

    // Ripple each plank slightly upward back-to-front
    planks.forEach((pl, i) => {
      const lift = Math.round(3.0 * pulse(t, i * 4, 6 + i * 4, 8 + i * 4, 16 + i * 4));
      for (let j = 0; j < pl.h; j++) {
        const ty = pl.y0 + j - lift;
        if (ty < 0 || ty >= size) continue;
        for (let i2 = 0; i2 < pl.w; i2++) {
          const col = pl.spr[j * pl.w + i2];
          if (col) data[ty * size + pl.x0 + i2] = col;
        }
      }
    });

    // Pilings with animated rising/receding damp waterline bands
    for (const p of pileSprites) {
      const wetRise = Math.round(8 * pulse(t, p.pair * 9, 10 + p.pair * 9, 14 + p.pair * 9, 24 + p.pair * 9));
      const wetY = p.h - 14 - wetRise;
      for (let j = 0; j < p.h; j++) {
        const ty = p.oy + j;
        if (ty < 0 || ty >= size) continue;
        for (let i = 0; i < p.w; i++) {
          const col = p.spr[j * p.w + i];
          if (!col) continue;
          const tx = p.ox + i;
          if (p.occ[j * p.w + i] && j >= wetY && j <= wetY + 8) {
            const band = (j - wetY) / 8;
            const foam = j === wetY || j === wetY + 1;
            const v = foam ? 0.85 : clamp(0.45 - band * 0.35 - ((i - p.w / 2) / p.r) * 0.22, 0, 1);
            data[ty * size + tx] = pick(wetR, v, bayer[ty & 3][tx & 3] / 16);
          } else {
            data[ty * size + tx] = col;
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pier_hi;
},
function(){
const buoy_hi = (() => {
  // 航路ブイ　12fps・48コマ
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

  const outD = hex("#1b1326"), outM = hex("#36182c");
  const redR = [hex("#4d0d24"), hex("#741432"), hex("#9e1934"), hex("#c81d38"), hex("#f03542"), hex("#ff6866"), hex("#ff9c94"), hex("#ffd4cc")];
  const whiteR = [hex("#5b658a"), hex("#8394ba"), hex("#adc3e3"), hex("#d8ebfc"), hex("#f3f9ff"), hex("#fffefa")];
  const steelR = [hex("#24223a"), hex("#3c3e5e"), hex("#5e6a91"), hex("#8da3c9"), hex("#c1d6f0"), hex("#eef6ff")];
  const glowR = [hex("#d97a12"), hex("#ffa62b"), hex("#ffd84d"), hex("#fff49c"), hex("#fffefa")];

  // Pre-render upright marine navigation buoy centered in 128x146 sprite buffer
  const w = 128, h = 146;
  const buf = new Uint32Array(w * h);
  const occ = new Uint8Array(w * h);
  const bcx = 64;

  for (let j = 4; j < h - 4; j++) {
    for (let i = 4; i < w - 4; i++) {
      const idx = j * w + i;
      const dither = bayer[j & 3][i & 3] / 16;
      const dx = i - bcx;

      // 1. Top beacon lantern housing
      if (j >= 10 && j <= 28 && Math.abs(dx) <= 11) {
        const cap = j <= 15 && Math.hypot(dx / 9.5, (j - 15) / 5) <= 1.0;
        const lens = j > 15 && j <= 24 && Math.abs(dx) <= 8;
        const collar = j > 24 && j <= 28 && Math.abs(dx) <= 10.5;
        if (cap || lens || collar) {
          occ[idx] = 1;
          if (cap) buf[idx] = pick(redR, clamp(0.62 - dx * 0.05 - (j - 10) * 0.05, 0, 1), dither);
          else if (collar) buf[idx] = pick(steelR, clamp(0.54 - dx * 0.05, 0, 1), dither);
          else {
            const cyl = Math.sqrt(Math.max(0, 1 - (dx / 8) * (dx / 8)));
            buf[idx] = pick(redR, clamp(0.32 + 0.56 * cyl - dx * 0.04, 0, 1), dither);
          }
          continue;
        }
      }

      // 2. Slender steel mast cage + horizontal collar rings
      if (j >= 28 && j <= 68) {
        const mastHW = j > 58 ? 8 + (j - 58) * 0.9 : (j >= 43 && j <= 47 ? 10 : 6);
        const isRing = j >= 43 && j <= 48;
        const isSideBar = Math.abs(Math.abs(dx) - (7 + (j - 28) * 0.14)) < 1.8 && j > 30 && j < 66;
        if (Math.abs(dx) <= (isRing ? 10.5 : (j > 58 ? mastHW : 5.5)) || isSideBar) {
          occ[idx] = 1;
          const nx = dx / Math.max(5.5, mastHW);
          if (isRing) buf[idx] = pick(steelR, clamp(0.58 - nx * 0.28, 0, 1), dither);
          else if (j > 58) buf[idx] = pick(redR, clamp(0.45 + 0.35 * Math.sqrt(Math.max(0, 1 - nx * nx)) - nx * 0.22, 0, 1), dither);
          else buf[idx] = pick(redR, clamp(0.42 + 0.38 * Math.sqrt(Math.max(0, 1 - nx * nx)) - nx * 0.22, 0, 1), dither);
          continue;
        }
      }

      // 3. Conical red floating body with crisp white horizontal mid-band and dark ballast hull bottom
      if (j >= 66 && j <= 122) {
        const tCone = (j - 66) / 56;
        const coneHW = 16 + tCone * 36;
        const bowY = 122 + Math.sqrt(Math.max(0, 1 - (dx / 52) * (dx / 52))) * 14;
        if (Math.abs(dx) <= coneHW && j <= bowY) {
          occ[idx] = 1;
          const nx = dx / coneHW;
          const cyl = Math.sqrt(Math.max(0, 1 - nx * nx));
          // Curved perspective band arcs downward across the front of the cone
          const bandShift = cyl * 7.5;
          const yb = j - bandShift;
          let v = 0.16 + 0.56 * cyl - nx * 0.24;
          const spec = Math.exp(-Math.pow(nx + 0.36, 2) * 14);
          v += spec * 0.36;
          if (yb >= 74 && yb <= 93) {
            // Bright painted white band
            buf[idx] = pick(whiteR, clamp(v + 0.08, 0, 1), dither);
          } else if (yb >= 111) {
            // Heavy dark iron bottom ballast skirt
            buf[idx] = pick(steelR, clamp(0.18 + 0.32 * cyl - nx * 0.14 - (yb - 111) * 0.02, 0, 1), dither);
          } else {
            // Glossy red cone paint
            buf[idx] = pick(redR, clamp(v, 0, 1), dither);
            // Rivet band seam line
            if (Math.abs(yb - 73) < 1.2 || Math.abs(yb - 94) < 1.2 || Math.abs(yb - 110) < 1.2) {
              buf[idx] = redR[0];
            }
          }
          continue;
        }
      }

      // Rounded iron bottom keel shadow dome
      if (j > 116 && j <= 138) {
        const dBot = Math.hypot(dx / 52, (j - 120) / 16);
        if (dBot <= 1.0 && j > 120) {
          occ[idx] = 1;
          const nx = dx / 52;
          const cyl = Math.sqrt(Math.max(0, 1 - nx * nx));
          buf[idx] = pick(steelR, clamp(0.14 + 0.26 * cyl - nx * 0.12 - ((j - 120) / 16) * 0.14, 0, 1), dither);
        }
      }
    }
  }

  const sprite = new Uint32Array(w * h);
  for (let j = 1; j < h - 1; j++) {
    for (let i = 1; i < w - 1; i++) {
      const idx = j * w + i;
      if (occ[idx]) { sprite[idx] = buf[idx]; continue; }
      if (occ[idx - 1] || occ[idx + 1] || occ[idx - w] || occ[idx + w]) {
        sprite[idx] = j > 112 ? outD : outM;
      }
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = col;
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;
    const phase = t * Math.PI / 24;
    const rock = Math.sin(phase) * 0.15;
    const bob = -Math.round(4.0 * Math.sin(phase * 2));

    const pivX = bcx, pivY = 108;
    const dstX = 82, dstY = 116 + bob;
    const c = Math.cos(rock), s = Math.sin(rock);

    const rad = 112;
    for (let dy = -rad; dy <= 34; dy++) {
      const ty = dstY + dy;
      if (ty < 0 || ty >= size) continue;
      for (let dx = -70; dx <= 70; dx++) {
        const tx = dstX + dx;
        if (tx < 0 || tx >= size) continue;
        const si = Math.round(c * dx + s * dy + pivX);
        const sj = Math.round(-s * dx + c * dy + pivY);
        if (si >= 0 && si < w && sj >= 0 && sj < h) {
          const col = sprite[sj * w + si];
          if (col) data[ty * size + tx] = col;
        }
      }
    }

    // Double brief beacon light flash at top lantern (matching 16bit timing)
    const flash = (t >= 9 && t < 14) || (t >= 17 && t < 21);
    if (flash) {
      const lx = Math.round(dstX + (0 * c - (20 - pivY) * s));
      const ly = Math.round(dstY + (0 * s + (20 - pivY) * c));
      for (let dy = -11; dy <= 11; dy++) {
        for (let dx = -11; dx <= 11; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= 10.5) {
            const p = d < 4.5 ? 4 : d < 7 ? 3 : d < 9 ? 2 : 1;
            plot(lx + dx, ly + dy, glowR[p]);
          }
        }
      }
      // Crisp 4-point beacon star rays
      for (let k = -16; k <= 16; k++) {
        const col = Math.abs(k) < 7 ? glowR[4] : glowR[2];
        plot(lx + k, ly, col);
        plot(lx, ly + k, col);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return buoy_hi;
}
]);
