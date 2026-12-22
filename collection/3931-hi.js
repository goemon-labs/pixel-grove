window.pixelBatch("3931-hi",[
function(){
const oauth_connect_hi = (() => {
  // 外部アカウント連携 12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  const BAYER = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const pack = (r, g, b) => (0xff000000 | (clamp(b | 0, 0, 255) << 16) | (clamp(g | 0, 0, 255) << 8) | clamp(r | 0, 0, 255)) >>> 0;
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1);
      const j = Math.min(stops.length - 2, f | 0), t = f - j;
      const a = stops[j], b = stops[j + 1];
      out[i] = pack(Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t));
    }
    return out;
  }
  function sample(ramp, v, x, y, dith = 0.4) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dith;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }
  function sdTri(px, py, ax, ay, bx, by, cx, cy) {
    const e0x = bx - ax, e0y = by - ay, e1x = cx - bx, e1y = cy - by, e2x = ax - cx, e2y = ay - cy;
    const v0x = px - ax, v0y = py - ay, v1x = px - bx, v1y = py - by, v2x = px - cx, v2y = py - cy;
    const c0 = clamp((v0x * e0x + v0y * e0y) / (e0x * e0x + e0y * e0y), 0, 1);
    const c1 = clamp((v1x * e1x + v1y * e1y) / (e1x * e1x + e1y * e1y), 0, 1);
    const c2 = clamp((v2x * e2x + v2y * e2y) / (e2x * e2x + e2y * e2y), 0, 1);
    const d0 = Math.hypot(v0x - e0x * c0, v0y - e0y * c0);
    const d1 = Math.hypot(v1x - e1x * c1, v1y - e1y * c1);
    const d2 = Math.hypot(v2x - e2x * c2, v2y - e2y * c2);
    const s = Math.sign(e0x * e2y - e0y * e2x);
    const inside = s * (v0x * e0y - v0y * e0x) >= 0 && s * (v1x * e1y - v1y * e1x) >= 0 && s * (v2x * e2y - v2y * e2x) >= 0;
    return inside ? -Math.min(d0, d1, d2) : Math.min(d0, d1, d2);
  }
  function inShield(px, py, cx, cy, hw, hh) {
    const ax = Math.abs(px - cx) / hw, ny = (py - cy) / hh;
    if (ny < -1 || ny > 1 || ax > 1) return false;
    let w;
    if (ny < -0.72) w = 0.85 * ((ny + 1) / 0.28);
    else if (ny < -0.15) w = 0.85 + 0.15 * ((ny + 0.72) / 0.57);
    else if (ny < 0.45) w = 1.0 - 0.22 * ((ny + 0.15) / 0.60);
    else w = 0.78 * (1.0 - (ny - 0.45) / 0.55);
    return ax <= w;
  }

  const rBlue = makeRamp([[14,48,134],[24,86,192],[48,142,244],[118,204,255],[214,244,255],[255,255,255]], 10);
  const rGreen = makeRamp([[12,78,48],[22,126,78],[42,196,112],[122,244,174],[216,255,232],[255,255,255]], 10);
  const rGold = makeRamp([[144,86,16],[218,154,28],[255,212,68],[255,248,194]], 7);
  const outD = pack(20, 22, 42), white = pack(255, 255, 255);

  const tmpM = new Uint8Array(S * S);

  function drawArrows(pT) {
    // Top arrow -> right (y: 62..78), Bottom arrow -> left (y: 90..106)
    for (let y = 52; y <= 84; y++) {
      for (let x = 58; x <= 112; x++) {
        const inShaft = x >= 60 && x <= 95 && y >= 64 && y <= 74;
        const inHead = sdTri(x, y, 91, 54, 109, 69, 91, 84) <= 0;
        if (!inShaft && !inHead) continue;
        const ty = (y - 54) / 30;
        buf[y * S + x] = sample(rBlue, clamp(0.84 - ty * 0.46, 0.1, 1), x, y, 0.35);
      }
    }
    for (let y = 82; y <= 114; y++) {
      for (let x = 52; x <= 106; x++) {
        const inShaft = x >= 69 && x <= 104 && y >= 92 && y <= 102;
        const inHead = sdTri(x, y, 73, 82, 55, 97, 73, 112) <= 0;
        if (!inShaft && !inHead) continue;
        const ty = (y - 82) / 30;
        buf[y * S + x] = sample(rBlue, clamp(0.68 - ty * 0.46, 0.08, 1), x, y, 0.35);
      }
    }
    if (pT >= 0) {
      const tx = 62 + pT * 38, bx = 102 - pT * 38;
      for (const [px, py] of [[tx, 69], [bx, 97]]) {
        for (let dy = -5; dy <= 5; dy++) {
          for (let dx = -5; dx <= 5; dx++) {
            const d = Math.hypot(dx, dy);
            if (d <= 5.0) buf[(Math.round(py) + dy) * S + (Math.round(px) + dx)] = d < 2.8 ? white : rBlue[7];
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    buf.fill(0);

    const pT = u < 0.62 ? u / 0.62 : -1;
    const endGlow = u >= 0.56 && u < 0.84;

    drawArrows(pT);

    // Left glossy blue person badge
    const lx = 41, ly = 82, lr = 27.5;
    for (let y = Math.floor(ly - lr - 2); y <= Math.ceil(ly + lr + 2); y++) {
      for (let x = Math.floor(lx - lr - 2); x <= Math.ceil(lx + lr + 2); x++) {
        const d = Math.hypot(x - lx, y - ly);
        if (d > lr + 1.6) continue;
        const i = y * S + x;
        if (d > lr) { buf[i] = outD; continue; }
        const nx = (x - lx) / lr, ny = (y - ly) / lr;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        let v = (endGlow ? 0.54 : 0.28) + nz * 0.44 - nx * 0.24 - ny * 0.34;
        if (Math.hypot(nx + 0.32, ny + 0.34) < 0.28) v = 1.0;
        buf[i] = sample(rBlue, clamp(v, 0.08, 1), x, y, 0.36);
        // White person silhouette clipped inside badge
        const inHd = Math.hypot(x - lx, y - (ly - 9)) <= 8.4;
        const inSh = d <= lr - 3.6 && Math.hypot((x - lx) / 15.2, (y - (ly + 19)) / 14.5) <= 1.0;
        if (inHd || inSh) buf[i] = y > ly + 12 ? rBlue[8] : white;
      }
    }

    // Right emerald shield badge with golden key emblem
    const rx = 123, ry = 82, rw = 27, rh = 31.5;
    for (let y = Math.floor(ry - rh - 1); y <= Math.ceil(ry + rh + 1); y++) {
      tmpM.fill(0, y * S + Math.floor(rx - rw - 2), y * S + Math.ceil(rx + rw + 3));
    }
    for (let y = Math.floor(ry - rh); y <= Math.ceil(ry + rh); y++) {
      for (let x = Math.floor(rx - rw); x <= Math.ceil(rx + rw); x++) {
        if (!inShield(x, y, rx, ry, rw, rh)) continue;
        const i = y * S + x;
        tmpM[i] = 1;
        const rim = !inShield(x, y, rx, ry, rw - 4, rh - 4);
        const ty = (y - (ry - rh)) / (rh * 2);
        let v = (endGlow ? 0.86 : 0.72) - ty * 0.46 - (x - rx) * 0.008;
        if (rim) v = ty < 0.48 ? 0.88 : 0.14;
        buf[i] = sample(rGreen, clamp(v, 0.08, 1), x, y, 0.38);
      }
    }
    for (let y = Math.floor(ry - rh); y <= Math.ceil(ry + rh); y++) {
      const r = y * S;
      for (let x = Math.floor(rx - rw); x <= Math.ceil(rx + rw); x++) {
        const i = r + x;
        if (!tmpM[i]) continue;
        if (!tmpM[i - 1]) buf[i - 1] = outD;
        if (!tmpM[i + 1]) buf[i + 1] = outD;
        if (!tmpM[i - S]) buf[i - S] = outD;
        if (!tmpM[i + S]) buf[i + S] = outD;
      }
    }
    // Golden key emblem inside shield
    for (let y = ry - 15; y <= ry + 18; y++) {
      for (let x = rx - 10; x <= rx + 12; x++) {
        const dBow = Math.hypot(x - rx, y - (ry - 7));
        const inShaft = x >= rx - 2.6 && x <= rx + 2.6 && y >= ry && y <= ry + 16;
        const inT1 = x >= rx + 2 && x <= rx + 9 && y >= ry + 6 && y <= ry + 10;
        const inT2 = x >= rx + 2 && x <= rx + 7 && y >= ry + 12 && y <= ry + 15.5;
        if (dBow <= 8.2 || inShaft || inT1 || inT2) {
          if (dBow < 3.0) continue;
          buf[y * S + x] = sample(rGold, clamp(0.86 - (y - (ry - 14)) / 32 * 0.56, 0.1, 1), x, y, 0.3);
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return oauth_connect_hi;
},
function(){
const privacy_incognito_hi = (() => {
  // シークレット閲覧 12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  const BAYER = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const pack = (r, g, b) => (0xff000000 | (clamp(b | 0, 0, 255) << 16) | (clamp(g | 0, 0, 255) << 8) | clamp(r | 0, 0, 255)) >>> 0;
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1);
      const j = Math.min(stops.length - 2, f | 0), t = f - j;
      const a = stops[j], b = stops[j + 1];
      out[i] = pack(Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t));
    }
    return out;
  }
  function sample(ramp, v, x, y, dith = 0.4) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dith;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }
  function sdRRect(px, py, cx, cy, hw, hh, r) {
    const qx = Math.abs(px - cx) - hw + r, qy = Math.abs(py - cy) - hh + r;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  function ptInPoly(x, y, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  const rHat = makeRamp([[16,16,28],[28,30,44],[48,54,74],[86,96,126],[138,148,178],[194,208,232]], 10);
  const rWhite = makeRamp([[156,170,198],[208,218,238],[242,248,255],[255,255,255]], 7);
  const rLens = makeRamp([[28,42,68],[46,66,98],[88,128,174],[176,214,244],[255,255,255]], 9);
  const outD = pack(14, 14, 24), outL = pack(66, 74, 102), white = pack(255, 255, 255);

  const staticBase = new Uint32Array(S * S);
  // Crisp white horizontal divider bar
  for (let y = 76; y <= 92; y++) {
    for (let x = 18; x <= 146; x++) {
      const d = sdRRect(x, y, 82, 84, 62, 6.8, 5);
      if (d > 1.5) continue;
      if (d > 0) { staticBase[y * S + x] = outD; continue; }
      staticBase[y * S + x] = sample(rWhite, 0.90 - (y - 77) / 14 * 0.56, x, y, 0.35);
    }
  }
  // Glasses bridge bar
  for (let y = 109; y <= 119; y++) {
    for (let x = 68; x <= 96; x++) {
      staticBase[y * S + x] = (y === 109 || y === 119) ? outD : sample(rHat, 0.55 - (y - 110) * 0.04, x, y, 0.3);
    }
  }

  const tmpM = new Uint8Array(S * S);
  const hatPts = [[45, 68], [52, 27], [71, 24], [82, 30], [93, 24], [112, 27], [119, 68]];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    buf.set(staticBase);

    const dip = u < 0.35 ? ease(u / 0.35) * 6.5 : u < 0.65 ? 6.5 : (1 - ease((u - 0.65) / 0.35)) * 6.5;
    const hy = Math.round(dip);
    const glintX = (u >= 0.22 && u < 0.72) ? 32 + ((u - 0.22) / 0.50) * 112 : -99;

    // Pair of round dark spectacles lenses with diagonal sweeping reflection
    for (const lx of [51, 113]) {
      const ly = 115, rOut = 23.6, rIn = 17.5;
      for (let y = Math.floor(ly - rOut - 2); y <= Math.ceil(ly + rOut + 2); y++) {
        for (let x = Math.floor(lx - rOut - 2); x <= Math.ceil(lx + rOut + 2); x++) {
          const d = Math.hypot(x - lx, y - ly);
          if (d > rOut + 1.5) continue;
          const i = y * S + x;
          if (d > rOut) { buf[i] = outD; continue; }
          if (d >= rIn) {
            const nx = (x - lx) / rOut, ny = (y - ly) / rOut;
            buf[i] = sample(rHat, clamp(0.46 - ny * 0.26 - nx * 0.16, 0.08, 1), x, y, 0.35);
          } else {
            const nx = (x - lx) / rIn, ny = (y - ly) / rIn;
            let v = 0.24 - ny * 0.18 - nx * 0.14;
            if (Math.hypot(nx + 0.36, ny + 0.36) < 0.38) v += 0.26;
            // Diagonal sweeping white sheen across lens
            if (glintX > 0) {
              const gp = (x + (y - 102) * 0.65) - glintX;
              if (gp >= 0 && gp < 9.5) { buf[i] = white; continue; }
              if (gp >= 9.5 && gp < 14) { buf[i] = rLens[6]; continue; }
            }
            buf[i] = sample(rLens, clamp(v, 0.05, 0.72), x, y, 0.35);
          }
        }
      }
    }

    // Stylish black fedora hat dipping slightly down
    const yMin = 20 + hy, yMax = 84 + hy;
    for (let y = yMin - 1; y <= yMax + 1; y++) tmpM.fill(0, y * S + 20, y * S + 144);
    for (let y = yMin; y <= yMax; y++) {
      for (let x = 22; x <= 142; x++) {
        const inBrim = Math.hypot((x - 82) / 57.5, (y - (68 + hy)) / 11.2) <= 1.0;
        const inCrown = ptInPoly(x, y - hy, hatPts);
        if (!inBrim && !inCrown) continue;
        const i = y * S + x;
        tmpM[i] = 1;
        if (inCrown && y - hy >= 56 && y - hy <= 64) {
          // Satin silver-gray hat ribbon band
          buf[i] = sample(rWhite, clamp(0.84 - (x - 45) / 80 * 0.56 - (y - hy - 56) * 0.04, 0.1, 1), x, y, 0.35);
        } else if (inCrown) {
          const tx = (x - 48) / 68;
          let v = 0.44 - Math.abs(tx - 0.30) * 0.42 - (y - hy - 26) * 0.004;
          if (Math.abs(x - 82) < 9 && y - hy < 37) v -= 0.14;
          if (x < 57 && y - hy < 50) v += 0.16;
          buf[i] = sample(rHat, clamp(v, 0.06, 1), x, y, 0.38);
        } else {
          const ny = (y - (68 + hy)) / 11.2;
          let v = 0.28 - ny * 0.26 - (x - 82) * 0.003;
          if (ny < -0.55) v += 0.18;
          buf[i] = sample(rHat, clamp(v, 0.04, 1), x, y, 0.36);
        }
      }
    }
    for (let y = yMin; y <= yMax; y++) {
      const r = y * S;
      for (let x = 22; x <= 142; x++) {
        const i = r + x;
        if (!tmpM[i]) continue;
        const ol = y > 68 + hy ? outD : outL;
        if (!tmpM[i - 1]) buf[i - 1] = ol;
        if (!tmpM[i + 1]) buf[i + 1] = ol;
        if (!tmpM[i - S]) buf[i - S] = outL;
        if (!tmpM[i + S]) buf[i + S] = outD;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return privacy_incognito_hi;
},
function(){
const cookie_consent_hi = (() => {
  // クッキー設定 12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  const BAYER = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const pack = (r, g, b) => (0xff000000 | (clamp(b | 0, 0, 255) << 16) | (clamp(g | 0, 0, 255) << 8) | clamp(r | 0, 0, 255)) >>> 0;
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1);
      const j = Math.min(stops.length - 2, f | 0), t = f - j;
      const a = stops[j], b = stops[j + 1];
      out[i] = pack(Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t));
    }
    return out;
  }
  function sample(ramp, v, x, y, dith = 0.42) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dith;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function sdSeg(px, py, ax, ay, bx, by) {
    const pax = px - ax, pay = py - ay, bax = bx - ax, bay = by - ay;
    const h = clamp((pax * bax + pay * bay) / (bax * bax + bay * bay || 1), 0, 1);
    return Math.hypot(pax - bax * h, pay - bay * h);
  }
  function inShield(px, py, cx, cy, hw, hh) {
    const ax = Math.abs(px - cx) / hw, ny = (py - cy) / hh;
    if (ny < -1 || ny > 1 || ax > 1) return false;
    let w;
    if (ny < -0.72) w = 0.85 * ((ny + 1) / 0.28);
    else if (ny < -0.15) w = 0.85 + 0.15 * ((ny + 0.72) / 0.57);
    else if (ny < 0.45) w = 1.0 - 0.22 * ((ny + 0.15) / 0.60);
    else w = 0.78 * (1.0 - (ny - 0.45) / 0.55);
    return ax <= w;
  }

  const rDough = makeRamp([[96,48,20],[146,82,36],[188,120,56],[224,162,88],[248,206,138],[255,234,188]], 11);
  const rChoc = makeRamp([[36,18,12],[62,34,20],[96,56,34],[144,92,60]], 7);
  const rGreen = makeRamp([[12,78,48],[22,126,78],[42,196,112],[126,246,174],[228,255,238],[255,255,255]], 10);
  const outD = pack(46, 22, 18), outGrnD = pack(14, 52, 36), white = pack(255, 255, 255);

  const chips = [[-23, -15, 7.6], [-2, -28, 6.4], [-26, 15, 7.0], [-2, 5, 7.8], [15, 26, 6.4], [-13, 33, 6.0], [20, -2, 6.6]];
  const tmpM = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    buf.fill(0);

    const tilt = Math.sin(u * Math.PI * 2) * 0.08;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const pop = (u >= 0.36 && u < 0.60) ? Math.sin(((u - 0.36) / 0.24) * Math.PI) : 0;
    const flash = u >= 0.42 && u < 0.54;

    // Warm chocolate-chip cookie with bite out of upper right
    const cx = 74, cy = 80, baseR = 50;
    tmpM.fill(0);
    for (let y = 24; y <= 136; y++) {
      for (let x = 18; x <= 132; x++) {
        const dx = x - cx, dy = y - cy;
        const ang = Math.atan2(dy, dx) + tilt;
        const d = Math.hypot(dx, dy);
        const edgeR = baseR + Math.sin(ang * 7) * 2.2 + Math.cos(ang * 5) * 1.1;
        if (d > edgeR) continue;
        // Bite cutout scoops on upper right
        if (Math.hypot(x - 115, y - 41) < 22) continue;
        if (Math.hypot(x - 100, y - 31) < 13.5) continue;
        if (Math.hypot(x - 125, y - 56) < 11.5) continue;
        const i = y * S + x;
        tmpM[i] = 1;
        const grain = (hash2(x >> 1, y >> 1) - 0.5) * 0.14;
        let v = 0.66 - (dx + dy) / 110 + grain;
        if (d > edgeR - 6.5) v -= 0.26;
        if (d < edgeR - 8 && dx < -12 && dy < -14) v += 0.18;
        buf[i] = sample(rDough, clamp(v, 0.06, 1), x, y, 0.45);
      }
    }
    for (let y = 24; y <= 136; y++) {
      const r = y * S;
      for (let x = 18; x <= 132; x++) {
        const i = r + x;
        if (!tmpM[i]) continue;
        if (!tmpM[i - 1]) buf[i - 1] = outD;
        if (!tmpM[i + 1]) buf[i + 1] = outD;
        if (!tmpM[i - S]) buf[i - S] = outD;
        if (!tmpM[i + S]) buf[i + S] = outD;
      }
    }
    // Floating crumbs near bite
    for (const [fx, fy, fr] of [[126, 33, 3.6], [116, 23, 2.8]]) {
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= fr) buf[(fy + dy) * S + (fx + dx)] = d < fr - 1 ? rDough[7] : outD;
        }
      }
    }
    // Glossy beveled chocolate chunks
    for (const [ox, oy, cr] of chips) {
      const rx = cx + ox * ct - oy * st;
      const ry = cy + ox * st + oy * ct;
      for (let y = Math.floor(ry - cr - 2); y <= Math.ceil(ry + cr + 2); y++) {
        for (let x = Math.floor(rx - cr - 2); x <= Math.ceil(rx + cr + 2); x++) {
          const d = Math.hypot(x - rx, (y - ry) * 1.15);
          if (d > cr) continue;
          const nx = (x - rx) / cr, ny = (y - ry) / cr;
          const v = 0.44 - nx * 0.28 - ny * 0.42 + (Math.hypot(nx + 0.3, ny + 0.3) < 0.34 ? 0.36 : 0);
          buf[y * S + x] = sample(rChoc, clamp(v, 0.04, 1), x, y, 0.35);
        }
      }
    }

    // Lower-right emerald checkmark shield bouncing & flashing white
    const shCx = 118, shCy = Math.round(112 - pop * 8);
    const shW = 26.5 + pop * 3.0, shH = 29.5 + pop * 3.0;
    const x0 = Math.floor(shCx - shW - 2), x1 = Math.ceil(shCx + shW + 2);
    const y0 = Math.floor(shCy - shH - 2), y1 = Math.ceil(shCy + shH + 2);
    for (let y = y0 - 1; y <= y1 + 1; y++) tmpM.fill(0, y * S + x0 - 1, y * S + x1 + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inShield(x, y, shCx, shCy, shW, shH)) continue;
        const i = y * S + x;
        tmpM[i] = 1;
        if (flash) buf[i] = Math.hypot(x - shCx, y - shCy) < 22 ? white : rGreen[7];
        else {
          const rim = !inShield(x, y, shCx, shCy, shW - 4, shH - 4);
          const ty = (y - (shCy - shH)) / (shH * 2);
          let v = 0.72 - ty * 0.46 - (x - shCx) * 0.008;
          if (rim) v = ty < 0.48 ? 0.88 : 0.14;
          buf[i] = sample(rGreen, clamp(v, 0.08, 1), x, y, 0.38);
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (!tmpM[i]) continue;
        if (!tmpM[i - 1]) buf[i - 1] = outGrnD;
        if (!tmpM[i + 1]) buf[i + 1] = outGrnD;
        if (!tmpM[i - S]) buf[i - S] = outGrnD;
        if (!tmpM[i + S]) buf[i + S] = outGrnD;
      }
    }
    const ck = flash ? rGreen[4] : white;
    for (let y = shCy - 14; y <= shCy + 16; y++) {
      for (let x = shCx - 16; x <= shCx + 18; x++) {
        const d1 = sdSeg(x, y, shCx - 11, shCy, shCx - 2, shCy + 10);
        const d2 = sdSeg(x, y, shCx - 2, shCy + 10, shCx + 13, shCy - 10);
        if (d1 <= 3.7 || d2 <= 3.7) buf[y * S + x] = ck;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cookie_consent_hi;
},
function(){
const seat_license_hi = (() => {
  // ユーザー席数管理 12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  const BAYER = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const pack = (r, g, b) => (0xff000000 | (clamp(b | 0, 0, 255) << 16) | (clamp(g | 0, 0, 255) << 8) | clamp(r | 0, 0, 255)) >>> 0;
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1);
      const j = Math.min(stops.length - 2, f | 0), t = f - j;
      const a = stops[j], b = stops[j + 1];
      out[i] = pack(Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t));
    }
    return out;
  }
  function sample(ramp, v, x, y, dith = 0.4) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dith;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }
  function sdRRect(px, py, cx, cy, hw, hh, r) {
    const qx = Math.abs(px - cx) - hw + r, qy = Math.abs(py - cy) - hh + r;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  const rBlue = makeRamp([[14,48,134],[24,86,192],[48,142,244],[118,204,255],[214,244,255],[255,255,255]], 10);
  const rCyan = makeRamp([[18,96,154],[32,152,208],[68,204,248],[164,238,255],[255,255,255]], 9);
  const outD = pack(20, 22, 42), outL = pack(38, 86, 152), white = pack(255, 255, 255);
  const tmpM = new Uint8Array(S * S);

  function drawPerson(cx, cy, ramp, sc, bright) {
    const x0 = Math.floor(cx - 22 * sc - 2), x1 = Math.ceil(cx + 22 * sc + 2);
    const y0 = Math.floor(cy - 32 * sc - 2), y1 = Math.ceil(cy + 40 * sc + 2);
    for (let y = y0 - 1; y <= y1 + 1; y++) tmpM.fill(0, y * S + x0 - 1, y * S + x1 + 2);
    const hr = 14.0 * sc, hy = cy - 13 * sc;
    const srx = 19.6 * sc, sry = 29 * sc, sy = cy + 39 * sc;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dH = Math.hypot(x - cx, y - hy);
        const inH = dH <= hr;
        const inB = y >= cy + 6 * sc && y <= sy && Math.hypot((x - cx) / srx, (y - sy) / sry) <= 1.0;
        if (!inH && !inB) continue;
        tmpM[y * S + x] = 1;
        if (inH) {
          const nx = (x - cx) / hr, ny = (y - hy) / hr;
          const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
          let v = bright + 0.24 + nz * 0.46 - nx * 0.24 - ny * 0.34;
          if (Math.hypot(nx + 0.32, ny + 0.34) < 0.28) v = 1.0;
          buf[y * S + x] = sample(ramp, clamp(v, 0.08, 1), x, y, 0.35);
        } else {
          const nx = (x - cx) / srx, ny = (y - sy) / sry;
          let v = bright + 0.62 - nx * 0.28 - ny * 0.14;
          if (ny < -0.68 && nx < -0.1) v += 0.18;
          buf[y * S + x] = sample(ramp, clamp(v, 0.08, 1), x, y, 0.38);
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (!tmpM[i]) continue;
        if (!tmpM[i - 1]) buf[i - 1] = outD;
        if (!tmpM[i + 1]) buf[i + 1] = outD;
        if (!tmpM[i - S]) buf[i - S] = outD;
        if (!tmpM[i + S]) buf[i + S] = outD;
      }
    }
  }

  // Precompute 2 solid left blue users
  const baseBuf = new Uint32Array(S * S);
  buf.fill(0);
  drawPerson(38, 82, rBlue, 1.0, 0);
  drawPerson(82, 82, rBlue, 1.0, 0);
  baseBuf.set(buf);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    buf.set(baseBuf);

    let appear = 0;
    if (u >= 0.16 && u < 0.42) appear = ease((u - 0.16) / 0.26);
    else if (u >= 0.42 && u < 0.70) appear = 1.0;
    else if (u >= 0.70 && u < 0.92) appear = 1.0 - ease((u - 0.70) / 0.22);
    const lit = u >= 0.42 && u < 0.62;

    // Dashed cyan empty seat slot on right
    const x0 = 104, y0 = 40, w = 44, h = 84, cx = 126, cy = 82;
    for (let y = y0 - 2; y <= y0 + h + 2; y++) {
      for (let x = x0 - 2; x <= x0 + w + 2; x++) {
        const dO = sdRRect(x, y, cx, cy, 22, 42, 12);
        const dI = sdRRect(x, y, cx, cy, 16.5, 36.5, 8);
        if (dO > 1.3 || dI < -1.3) continue;
        let k;
        if (y < y0 + 10) k = x - x0;
        else if (x > x0 + w - 10) k = w + (y - y0);
        else if (y > y0 + h - 10) k = w + h + (x0 + w - x);
        else k = w * 2 + h + (y0 + h - y);
        if ((k % 18) >= 10) continue;
        if (dO > 0 || dI < 0) buf[y * S + x] = y > 96 ? outD : outL;
        else buf[y * S + x] = lit ? white : rCyan[3];
      }
    }

    if (appear > 0.14) {
      drawPerson(126, 82, rCyan, 0.45 + 0.42 * appear, lit ? 0.35 : 0.05);
    }
    if (lit) {
      for (const [sx, sy] of [[126, 32], [148, 44], [104, 32]]) {
        buf[sy * S + sx] = white;
        buf[(sy - 1) * S + sx] = rCyan[4]; buf[(sy + 1) * S + sx] = rCyan[4];
        buf[sy * S + sx - 1] = rCyan[4]; buf[sy * S + sx + 1] = rCyan[4];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return seat_license_hi;
},
function(){
const usage_quota_hi = (() => {
  // 利用上限ゲージ 12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  const BAYER = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const pack = (r, g, b) => (0xff000000 | (clamp(b | 0, 0, 255) << 16) | (clamp(g | 0, 0, 255) << 8) | clamp(r | 0, 0, 255)) >>> 0;
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1);
      const j = Math.min(stops.length - 2, f | 0), t = f - j;
      const a = stops[j], b = stops[j + 1];
      out[i] = pack(Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t));
    }
    return out;
  }
  function sample(ramp, v, x, y, dith = 0.4) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dith;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }
  function sdRRect(px, py, cx, cy, hw, hh, r) {
    const qx = Math.abs(px - cx) - hw + r, qy = Math.abs(py - cy) - hh + r;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  function sdTri(px, py, ax, ay, bx, by, cx, cy) {
    const e0x = bx - ax, e0y = by - ay, e1x = cx - bx, e1y = cy - by, e2x = ax - cx, e2y = ay - cy;
    const v0x = px - ax, v0y = py - ay, v1x = px - bx, v1y = py - by, v2x = px - cx, v2y = py - cy;
    const c0 = clamp((v0x * e0x + v0y * e0y) / (e0x * e0x + e0y * e0y), 0, 1);
    const c1 = clamp((v1x * e1x + v1y * e1y) / (e1x * e1x + e1y * e1y), 0, 1);
    const c2 = clamp((v2x * e2x + v2y * e2y) / (e2x * e2x + e2y * e2y), 0, 1);
    const d0 = Math.hypot(v0x - e0x * c0, v0y - e0y * c0);
    const d1 = Math.hypot(v1x - e1x * c1, v1y - e1y * c1);
    const d2 = Math.hypot(v2x - e2x * c2, v2y - e2y * c2);
    const s = Math.sign(e0x * e2y - e0y * e2x);
    const inside = s * (v0x * e0y - v0y * e0x) >= 0 && s * (v1x * e1y - v1y * e1x) >= 0 && s * (v2x * e2y - v2y * e2x) >= 0;
    return inside ? -Math.min(d0, d1, d2) : Math.min(d0, d1, d2);
  }

  const rGreen = makeRamp([[16,96,58],[32,164,96],[64,218,128],[156,250,192]], 8);
  const rYellow = makeRamp([[156,102,14],[224,166,24],[255,214,48],[255,246,158]], 8);
  const rOrange = makeRamp([[136,44,12],[196,82,22],[246,124,36],[255,196,102],[255,248,216]], 9);
  const rNavy = makeRamp([[16,22,42],[28,40,76],[56,76,126],[104,128,178]], 8);
  const outD = pack(20, 18, 38), white = pack(255, 255, 255);

  const cx = 82, cy = 113, rOut = 63, rIn = 34;

  function bakeGauge(orangeFlash) {
    const out = new Uint32Array(S * S);
    const m = new Uint8Array(S * S);
    for (let y = 44; y <= 122; y++) {
      for (let x = 16; x <= 148; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (y > cy || d < rIn || d > rOut) continue;
        const ang = Math.atan2(y - cy, x - cx) + Math.PI; // 0..PI left -> right
        let ramp = null, boost = 0;
        if (ang >= 0.04 && ang <= 0.98) ramp = rGreen;
        else if (ang >= 1.07 && ang <= 2.07) ramp = rYellow;
        else if (ang >= 2.16 && ang <= 3.10) { ramp = rOrange; boost = orangeFlash ? 0.30 : 0; }
        if (!ramp) continue;
        m[y * S + x] = 1;
        const t = (d - rIn) / (rOut - rIn);
        let v = 0.62 + boost + (t > 0.72 ? 0.24 : t < 0.22 ? -0.22 : 0.04);
        out[y * S + x] = sample(ramp, clamp(v, 0.08, 1), x, y, 0.38);
      }
    }
    // Base slate bar beneath arch
    for (let y = 109; y <= 126; y++) {
      for (let x = 18; x <= 146; x++) {
        if (sdRRect(x, y, 82, 117.5, 64, 8, 5) <= 0) {
          m[y * S + x] = 1;
          out[y * S + x] = sample(rNavy, 0.78 - (y - 109) / 17 * 0.56, x, y, 0.35);
        }
      }
    }
    for (let y = 43; y <= 127; y++) {
      const r = y * S;
      for (let x = 15; x <= 149; x++) {
        const i = r + x;
        if (!m[i]) continue;
        if (!m[i - 1]) out[i - 1] = outD;
        if (!m[i + 1]) out[i + 1] = outD;
        if (!m[i - S]) out[i - S] = outD;
        if (!m[i + S]) out[i + S] = outD;
      }
    }
    return out;
  }
  const normalBuf = bakeGauge(false);
  const flashBuf = bakeGauge(true);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    let k = 0, orangeFlash = false;
    if (u < 0.45) k = ease(u / 0.45);
    else if (u < 0.68) { k = 1; orangeFlash = true; }
    else if (u < 0.94) k = 1 - ease((u - 0.68) / 0.26);

    buf.set(orangeFlash ? flashBuf : normalBuf);

    // Tapered dark navy pointer needle + metallic pivot cap
    const nAng = -Math.PI + 0.16 + k * (Math.PI - 0.32);
    const tipX = cx + Math.cos(nAng) * 51, tipY = cy + Math.sin(nAng) * 51;
    const perpX = -Math.sin(nAng) * 7.8, perpY = Math.cos(nAng) * 7.8;
    const minX = Math.max(16, Math.floor(Math.min(cx - 14, tipX) - 2));
    const maxX = Math.min(148, Math.ceil(Math.max(cx + 14, tipX) + 2));
    const minY = Math.max(44, Math.floor(Math.min(cy - 14, tipY) - 2));
    const maxY = Math.min(126, Math.ceil(cy + 14));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const d = sdTri(x, y, cx + perpX, cy + perpY, cx - perpX, cy - perpY, tipX, tipY);
        if (d > 1.4) continue;
        if (d > 0) { buf[y * S + x] = outD; continue; }
        buf[y * S + x] = sample(rNavy, d > -2.2 ? 0.85 : 0.28, x, y, 0.3);
      }
    }
    const pr = 13.5;
    for (let y = Math.floor(cy - pr - 2); y <= Math.ceil(cy + pr + 2); y++) {
      for (let x = Math.floor(cx - pr - 2); x <= Math.ceil(cx + pr + 2); x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d > pr + 1.5) continue;
        if (d > pr) { buf[y * S + x] = outD; continue; }
        const nx = (x - cx) / pr, ny = (y - cy) / pr;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        let v = 0.22 + nz * 0.44 - nx * 0.26 - ny * 0.34;
        if (Math.hypot(nx + 0.32, ny + 0.34) < 0.26) v = 1.0;
        buf[y * S + x] = sample(rNavy, clamp(v, 0.04, 1), x, y, 0.3);
      }
    }
    if (orangeFlash) {
      for (const [sx, sy] of [[142, 74], [134, 62]]) {
        buf[sy * S + sx] = white;
        buf[(sy - 1) * S + sx] = rOrange[7]; buf[(sy + 1) * S + sx] = rOrange[7];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return usage_quota_hi;
},
function(){
const checkout_pay_hi = (() => {
  // ワンクリック決済 12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  const BAYER = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const pack = (r, g, b) => (0xff000000 | (clamp(b | 0, 0, 255) << 16) | (clamp(g | 0, 0, 255) << 8) | clamp(r | 0, 0, 255)) >>> 0;
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1);
      const j = Math.min(stops.length - 2, f | 0), t = f - j;
      const a = stops[j], b = stops[j + 1];
      out[i] = pack(Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t));
    }
    return out;
  }
  function sample(ramp, v, x, y, dith = 0.4) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dith;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }
  function sdRRect(px, py, cx, cy, hw, hh, r) {
    const qx = Math.abs(px - cx) - hw + r, qy = Math.abs(py - cy) - hh + r;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  function sdSeg(px, py, ax, ay, bx, by) {
    const pax = px - ax, pay = py - ay, bax = bx - ax, bay = by - ay;
    const h = clamp((pax * bax + pay * bay) / (bax * bax + bay * bay || 1), 0, 1);
    return Math.hypot(pax - bax * h, pay - bay * h);
  }
  function ptInPoly(x, y, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  const rNavy = makeRamp([[14,20,44],[24,36,74],[42,60,116],[72,98,158],[118,148,204]], 10);
  const rGold = makeRamp([[134,76,12],[204,132,20],[255,204,42],[255,244,138],[255,255,240]], 9);
  const rGreen = makeRamp([[12,78,48],[22,126,78],[42,196,112],[126,246,174],[228,255,238],[255,255,255]], 10);
  const outD = pack(18, 16, 36), outL = pack(66, 86, 138), white = pack(255, 255, 255);
  const stripeCol = pack(14, 20, 44);

  const cardBuf = new Uint32Array(S * S);
  const x0 = 18, y0 = 54, cw = 110, ch = 72, cx = x0 + cw * 0.5, cy = y0 + ch * 0.5;
  for (let y = y0 - 2; y <= y0 + ch + 2; y++) {
    for (let x = x0 - 2; x <= x0 + cw + 2; x++) {
      const d = sdRRect(x, y, cx, cy, cw * 0.5, ch * 0.5, 13);
      if (d > 1.6) continue;
      const i = y * S + x;
      if (d > 0) { cardBuf[i] = y > cy + 16 ? outD : outL; continue; }
      if (y >= y0 + 16 && y <= y0 + 31) {
        cardBuf[i] = stripeCol;
        continue;
      }
      let v = 0.66 - (y - y0) / ch * 0.42 - (x - x0) / cw * 0.14;
      if (y < y0 + 4) v += 0.22;
      if (y > y0 + ch - 6) v = 0.14;
      cardBuf[i] = sample(rNavy, clamp(v, 0.04, 1), x, y, 0.4);
    }
  }
  // Gold EMV chip with contacts
  for (let y = 96; y <= 114; y++) {
    for (let x = 33; x <= 57; x++) {
      if (sdRRect(x, y, 45, 105, 12, 9, 3) <= 0) {
        let v = 0.78 - (y - 96) / 18 * 0.46;
        if (Math.abs(x - 45) < 1 || Math.abs(y - 105) < 1) v = 0.2;
        cardBuf[y * S + x] = sample(rGold, v, x, y, 0.3);
      }
    }
  }
  // Subtle number dash bars (NO numbers!)
  for (const [bx, bw] of [[66, 15], [86, 15], [106, 10]]) {
    for (let y = 105; y <= 109; y++) {
      for (let x = bx; x < bx + bw; x++) cardBuf[y * S + x] = rNavy[8];
    }
  }
  for (let x = 28; x <= 70; x++) cardBuf[(y0 + 3) * S + x] = white;
  const tmpM = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    buf.fill(0);

    const pop = (u >= 0.28 && u < 0.52) ? Math.sin(((u - 0.28) / 0.24) * Math.PI) : 0;
    const flash = u >= 0.34 && u < 0.48;
    const cyOff = -Math.round(pop * 6.5);

    for (let y = 50; y <= 130; y++) {
      const ty = y + cyOff;
      if (ty >= 2 && ty < S - 2) buf.set(cardBuf.subarray(y * S, y * S + S), ty * S);
    }

    // Upper-right emerald circular check badge
    const bx = 117, by = 52 + Math.round(cyOff * 0.6), br = 24.5;
    for (let y = Math.floor(by - br - 2); y <= Math.ceil(by + br + 2); y++) {
      for (let x = Math.floor(bx - br - 2); x <= Math.ceil(bx + br + 2); x++) {
        const d = Math.hypot(x - bx, y - by);
        if (d > br + 1.5) continue;
        if (d > br) { buf[y * S + x] = outD; continue; }
        const nx = (x - bx) / br, ny = (y - by) / br;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        let v = (flash ? 0.60 : 0.26) + nz * 0.46 - nx * 0.24 - ny * 0.34;
        if (Math.hypot(nx + 0.32, ny + 0.34) < 0.28) v = 1.0;
        buf[y * S + x] = sample(rGreen, clamp(v, 0.08, 1), x, y, 0.36);
      }
    }
    for (let y = by - 14; y <= by + 12; y++) {
      for (let x = bx - 14; x <= bx + 16; x++) {
        const d1 = sdSeg(x, y, bx - 10, by, bx - 2.5, by + 8);
        const d2 = sdSeg(x, y, bx - 2.5, by + 8, bx + 12.5, by - 10);
        if (d1 <= 3.6 || d2 <= 3.6) buf[y * S + x] = white;
      }
    }

    // Small yellow lightning bolt beside badge
    const lx = 135, ly = 83;
    const bolt = [[lx, ly - 16], [lx - 15, ly + 5], [lx - 2, ly + 5], [lx - 8, ly + 23], [lx + 13, ly], [lx, ly]];
    tmpM.fill(0);
    for (let y = ly - 18; y <= ly + 25; y++) {
      for (let x = lx - 17; x <= lx + 15; x++) {
        if (!ptInPoly(x, y, bolt)) continue;
        tmpM[y * S + x] = 1;
        buf[y * S + x] = flash ? white : sample(rGold, clamp(0.88 - (y - (ly - 16)) / 38 * 0.44, 0.14, 1), x, y, 0.32);
      }
    }
    for (let y = ly - 18; y <= ly + 25; y++) {
      const r = y * S;
      for (let x = lx - 17; x <= lx + 15; x++) {
        const i = r + x;
        if (!tmpM[i]) continue;
        if (!tmpM[i - 1]) buf[i - 1] = outD;
        if (!tmpM[i + 1]) buf[i + 1] = outD;
        if (!tmpM[i - S]) buf[i - S] = outD;
        if (!tmpM[i + S]) buf[i + S] = outD;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return checkout_pay_hi;
},
function(){
const refund_return_hi = (() => {
  // 返金・キャンセル 12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  const BAYER = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const pack = (r, g, b) => (0xff000000 | (clamp(b | 0, 0, 255) << 16) | (clamp(g | 0, 0, 255) << 8) | clamp(r | 0, 0, 255)) >>> 0;
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1);
      const j = Math.min(stops.length - 2, f | 0), t = f - j;
      const a = stops[j], b = stops[j + 1];
      out[i] = pack(Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t));
    }
    return out;
  }
  function sample(ramp, v, x, y, dith = 0.4) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dith;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }
  function sdTri(px, py, ax, ay, bx, by, cx, cy) {
    const e0x = bx - ax, e0y = by - ay, e1x = cx - bx, e1y = cy - by, e2x = ax - cx, e2y = ay - cy;
    const v0x = px - ax, v0y = py - ay, v1x = px - bx, v1y = py - by, v2x = px - cx, v2y = py - cy;
    const c0 = clamp((v0x * e0x + v0y * e0y) / (e0x * e0x + e0y * e0y), 0, 1);
    const c1 = clamp((v1x * e1x + v1y * e1y) / (e1x * e1x + e1y * e1y), 0, 1);
    const c2 = clamp((v2x * e2x + v2y * e2y) / (e2x * e2x + e2y * e2y), 0, 1);
    const d0 = Math.hypot(v0x - e0x * c0, v0y - e0y * c0);
    const d1 = Math.hypot(v1x - e1x * c1, v1y - e1y * c1);
    const d2 = Math.hypot(v2x - e2x * c2, v2y - e2y * c2);
    const s = Math.sign(e0x * e2y - e0y * e2x);
    const inside = s * (v0x * e0y - v0y * e0x) >= 0 && s * (v1x * e1y - v1y * e1x) >= 0 && s * (v2x * e2y - v2y * e2x) >= 0;
    return inside ? -Math.min(d0, d1, d2) : Math.min(d0, d1, d2);
  }

  const rBlue = makeRamp([[14,48,134],[24,88,194],[46,140,242],[118,204,255],[216,246,255],[255,255,255]], 10);
  const rGold = makeRamp([[118,62,12],[186,108,16],[248,188,36],[255,228,104],[255,250,208],[255,255,255]], 10);
  const outD = pack(20, 20, 42), outGoldD = pack(78, 38, 12), white = pack(255, 255, 255);

  const cx = 82, cy = 82, rIn = 41, rOut = 55;
  const tmpM = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    buf.fill(0);
    tmpM.fill(0);

    const rot = -u * Math.PI * 2;
    const a0 = rot + 0.55;
    const tipX = cx + Math.cos(a0 - 0.28) * 48, tipY = cy + Math.sin(a0 - 0.28) * 48;
    const inX = cx + Math.cos(a0 + 0.12) * 33, inY = cy + Math.sin(a0 + 0.12) * 33;
    const outX = cx + Math.cos(a0 + 0.12) * 63, outY = cy + Math.sin(a0 + 0.12) * 63;
    const triMinX = Math.min(tipX, inX, outX) - 1, triMaxX = Math.max(tipX, inX, outX) + 1;
    const triMinY = Math.min(tipY, inY, outY) - 1, triMaxY = Math.max(tipY, inY, outY) + 1;

    for (let y = 14; y <= 150; y++) {
      const dy = y - cy, dy2 = dy * dy;
      for (let x = 14; x <= 150; x++) {
        const dx = x - cx, d2 = dx * dx + dy2;
        if (d2 > 4225 || d2 < 961) continue;
        const d = Math.sqrt(d2);
        let hit = false;
        if (d >= rIn && d <= rOut) {
          let a = Math.atan2(dy, dx) - a0;
          if (a < 0) a += 6.2831853;
          if (a < 0) a += 6.2831853;
          if (a <= 4.95) hit = true;
        }
        if (!hit && x >= triMinX && x <= triMaxX && y >= triMinY && y <= triMaxY) {
          if (sdTri(x, y, tipX, tipY, inX, inY, outX, outY) <= 0) hit = true;
        }
        if (!hit) continue;
        const i = y * S + x;
        tmpM[i] = 1;
        let v = 0.72 - (dy / 56) * 0.28;
        if (d > rOut - 3.5) v += 0.22;
        if (d < rIn + 3.0) v -= 0.22;
        buf[i] = sample(rBlue, clamp(v, 0.08, 1), x, y, 0.36);
      }
    }
    for (let y = 14; y <= 150; y++) {
      const r = y * S;
      for (let x = 14; x <= 150; x++) {
        const i = r + x;
        if (!tmpM[i]) continue;
        if (!tmpM[i - 1]) buf[i - 1] = outD;
        if (!tmpM[i + 1]) buf[i + 1] = outD;
        if (!tmpM[i - S]) buf[i - S] = outD;
        if (!tmpM[i + S]) buf[i + S] = outD;
      }
    }

    // Central flipping 3D golden coin (NO text/numbers!)
    const flip = Math.cos(u * Math.PI * 2);
    const rx = Math.max(5.2, Math.abs(flip) * 25.5);
    const ry = 25.5;
    const edgeOff = flip >= 0 ? 4.2 : -4.2;
    for (let y = 52; y <= 112; y++) {
      for (let x = 50; x <= 114; x++) {
        const dFront = Math.hypot((x - cx) / rx, (y - cy) / ry);
        const dBack = Math.hypot((x - (cx + edgeOff)) / rx, (y - cy) / ry);
        if (dFront > 1.06 && dBack > 1.06) continue;
        const i = y * S + x;
        if (dFront > 1.0 && dBack > 1.0) { buf[i] = outGoldD; continue; }
        if (dFront > 1.0) { buf[i] = rGold[1]; continue; }
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        let v = (flip >= 0 ? 0.68 : 0.78) - ny * 0.28 - nx * 0.16;
        if (rx > 9) {
          if (dFront > 0.74 && dFront < 0.88) v -= 0.28;
          // Stamped diamond motif on coin face
          if (Math.abs(nx) / 0.42 + Math.abs(ny) / 0.42 <= 1.0) v += 0.22;
          if (Math.hypot(nx + 0.30, ny + 0.32) < 0.26) v = 1.0;
        } else {
          v = 0.94;
        }
        buf[i] = sample(rGold, clamp(v, 0.08, 1), x, y, 0.38);
      }
    }
    if (rx < 7) buf[cy * S + cx] = white;

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return refund_return_hi;
},
function(){
const verified_check_hi = (() => {
  // 公式認証バッジ 12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  const BAYER = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const pack = (r, g, b) => (0xff000000 | (clamp(b | 0, 0, 255) << 16) | (clamp(g | 0, 0, 255) << 8) | clamp(r | 0, 0, 255)) >>> 0;
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1);
      const j = Math.min(stops.length - 2, f | 0), t = f - j;
      const a = stops[j], b = stops[j + 1];
      out[i] = pack(Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t));
    }
    return out;
  }
  function sample(ramp, v, x, y, dith = 0.4) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dith;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }
  function sdSeg(px, py, ax, ay, bx, by) {
    const pax = px - ax, pay = py - ay, bax = bx - ax, bay = by - ay;
    const h = clamp((pax * bax + pay * bay) / (bax * bax + bay * bay || 1), 0, 1);
    return Math.hypot(pax - bax * h, pay - bay * h);
  }

  const rSky = makeRamp([[14,68,144],[24,114,202],[54,174,248],[132,218,255],[204,244,255],[255,255,255]], 10);
  const outD = pack(20, 24, 46), outL = pack(44, 108, 178), white = pack(255, 255, 255);
  const cx = 82, cy = 80;
  const tmpM = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    buf.fill(0);
    tmpM.fill(0);

    const rot = Math.sin(u * Math.PI * 2) * 0.12;
    const glintPos = (u >= 0.22 && u < 0.70) ? 56 + ((u - 0.22) / 0.48) * 165 : -99;

    // 12-petal scalloped rosette seal with 3D bottom lip
    for (let y = 16; y <= 148; y++) {
      for (let x = 18; x <= 146; x++) {
        const dx = x - cx, dyT = y - cy, dyB = y - (cy + 6.5);
        const dT = Math.hypot(dx, dyT);
        const dB = Math.hypot(dx, dyB);
        if (dT > 63 && dB > 63) continue;
        const rrT = 49.5 + Math.abs(Math.cos((Math.atan2(dyT, dx) + rot) * 6)) * 11.2;
        const rrB = 49.5 + Math.abs(Math.cos((Math.atan2(dyB, dx) + rot) * 6)) * 11.2;
        const inTop = dT <= rrT;
        const inBot = !inTop && dB <= rrB;
        if (!inTop && !inBot) continue;
        const i = y * S + x;
        tmpM[i] = 1;
        if (inBot) { buf[i] = rSky[1]; continue; }
        let v = 0.62 - (dyT / 56) * 0.28 - (dx / 56) * 0.14;
        if (dT > rrT - 6.0) v += dyT < 0 ? 0.22 : -0.18;
        if (dT > 36 && dT < 40) v -= 0.22;
        if (dT > 33 && dT <= 36 && dyT < 0) v += 0.18;
        if (glintPos > 0) {
          const gp = (x + y * 0.65) - glintPos;
          if (gp >= 0 && gp < 13) { buf[i] = white; continue; }
          if (gp >= 13 && gp < 19) { buf[i] = rSky[8]; continue; }
        }
        buf[i] = sample(rSky, clamp(v, 0.08, 1), x, y, 0.38);
      }
    }
    for (let y = 16; y <= 148; y++) {
      const r = y * S;
      for (let x = 18; x <= 146; x++) {
        const i = r + x;
        if (!tmpM[i]) continue;
        const ol = y > 96 ? outD : outL;
        if (!tmpM[i - 1]) buf[i - 1] = ol;
        if (!tmpM[i + 1]) buf[i + 1] = ol;
        if (!tmpM[i - S]) buf[i - S] = ol;
        if (!tmpM[i + S]) buf[i + S] = outD;
      }
    }
    // Bold pure white checkmark in center with crisp shadow
    for (let y = 50; y <= 112; y++) {
      for (let x = 50; x <= 116; x++) {
        const d1 = sdSeg(x, y, 59, 80, 74, 96);
        const d2 = sdSeg(x, y, 74, 96, 105, 59);
        const ds1 = sdSeg(x, y - 5.5, 59, 80, 74, 96);
        const ds2 = sdSeg(x, y - 5.5, 74, 96, 105, 59);
        if (d1 <= 7.2 || d2 <= 7.2) buf[y * S + x] = white;
        else if (ds1 <= 7.2 || ds2 <= 7.2) buf[y * S + x] = rSky[1];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return verified_check_hi;
},
function(){
const bento_layout_hi = (() => {
  // ベントーグリッド 12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  const BAYER = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const pack = (r, g, b) => (0xff000000 | (clamp(b | 0, 0, 255) << 16) | (clamp(g | 0, 0, 255) << 8) | clamp(r | 0, 0, 255)) >>> 0;
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1);
      const j = Math.min(stops.length - 2, f | 0), t = f - j;
      const a = stops[j], b = stops[j + 1];
      out[i] = pack(Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t));
    }
    return out;
  }
  function sample(ramp, v, x, y, dith = 0.4) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dith;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }
  function sdRRect(px, py, cx, cy, hw, hh, r) {
    const qx = Math.abs(px - cx) - hw + r, qy = Math.abs(py - cy) - hh + r;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  const rBlue = makeRamp([[14,48,134],[24,84,186],[46,136,240],[108,196,255],[192,238,255],[255,255,255]], 10);
  const outD = pack(20, 20, 42), outL = pack(54, 108, 178), white = pack(255, 255, 255);

  function drawTile(x0, y0, w, h, idx, lit) {
    const cx = x0 + w * 0.5, cy = y0 + h * 0.5;
    for (let y = y0 - 2; y <= y0 + h + 2; y++) {
      for (let x = x0 - 2; x <= x0 + w + 2; x++) {
        const d = sdRRect(x, y, cx, cy, w * 0.5, h * 0.5, 11);
        if (d > 1.6) continue;
        if (d > 0) { buf[y * S + x] = y > cy + h * 0.25 ? outD : outL; continue; }
        const ty = (y - y0) / h;
        let v = (lit ? 0.80 : 0.58) - ty * 0.42;
        if (y < y0 + 5) v += 0.22;
        if (y > y0 + h - 6) v -= 0.20;
        buf[y * S + x] = sample(rBlue, clamp(v, 0.06, 1), x, y, 0.38);
      }
    }
    for (let x = x0 + 10; x < x0 + w - 12; x++) buf[(y0 + 3) * S + x] = lit ? white : rBlue[8];
    // Subtle inner layout detail pill bars or dot
    if (idx === 0 || idx === 1) {
      const b1w = idx === 0 ? w - 24 : w - 34;
      const b2w = idx === 0 ? w - 30 : w - 24;
      const by1 = idx === 0 ? y0 + 26 : y0 + 18;
      const by2 = by1 + 17;
      for (const [by, bw, bc] of [[by1, b1w, lit ? white : rBlue[7]], [by2, b2w, lit ? rBlue[8] : rBlue[2]]]) {
        for (let y = by; y < by + 8; y++) {
          for (let x = x0 + 12; x < x0 + 12 + bw; x++) {
            if (sdRRect(x, y, x0 + 12 + bw * 0.5, by + 4, bw * 0.5, 4, 3) <= 0) buf[y * S + x] = bc;
          }
        }
      }
    } else {
      for (let dy = -7; dy <= 7; dy++) {
        for (let dx = -7; dx <= 7; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= 6.2) buf[(Math.round(cy) + dy) * S + (Math.round(cx) + dx)] = (lit || d < 2.6) ? white : rBlue[7];
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    buf.fill(0);
    const step = Math.floor(u * 4);
    drawTile(20, 22, 49, 120, 0, step === 0);
    drawTile(79, 22, 65, 55, 1, step === 1);
    drawTile(79, 87, 28, 55, 2, step === 2);
    drawTile(116, 87, 28, 55, 3, step === 3);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bento_layout_hi;
},
function(){
const dropzone_upload_hi = (() => {
  // ドラッグ＆ドロップ領域 12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  const BAYER = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const pack = (r, g, b) => (0xff000000 | (clamp(b | 0, 0, 255) << 16) | (clamp(g | 0, 0, 255) << 8) | clamp(r | 0, 0, 255)) >>> 0;
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1);
      const j = Math.min(stops.length - 2, f | 0), t = f - j;
      const a = stops[j], b = stops[j + 1];
      out[i] = pack(Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t));
    }
    return out;
  }
  function sample(ramp, v, x, y, dith = 0.4) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dith;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }
  function sdRRect(px, py, cx, cy, hw, hh, r) {
    const qx = Math.abs(px - cx) - hw + r, qy = Math.abs(py - cy) - hh + r;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  const rCyan = makeRamp([[18,96,154],[32,152,208],[68,200,248],[158,236,255],[255,255,255]], 9);
  const rFill = makeRamp([[184,228,252],[214,242,255],[238,250,255]], 5);
  const rPaper = makeRamp([[124,142,178],[172,188,218],[214,226,244],[240,246,255],[255,255,255]], 9);
  const rInk = makeRamp([[94,112,148],[132,148,182]], 4);
  const outD = pack(22, 22, 46), outL = pack(34, 86, 144), white = pack(255, 255, 255);
  const tmpM = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    buf.fill(0);

    let fy = 22, landed = false;
    if (u < 0.36) fy = 22 + ease(u / 0.36) * 42;
    else if (u < 0.68) { fy = 64; landed = true; }
    else if (u < 0.92) fy = 64 - ease((u - 0.68) / 0.24) * 42;

    const fx0 = 26, fy0 = 42, fw = 112, fh = 96, fcx = 82, fcy = 90;
    // Soft solid pastel tint floor inside dropzone when file lands
    if (landed) {
      for (let y = fy0 + 8; y <= fy0 + fh - 8; y++) {
        for (let x = fx0 + 8; x <= fx0 + fw - 8; x++) {
          if (sdRRect(x, y, fcx, fcy, 46, 38, 10) <= 0) {
            buf[y * S + x] = sample(rFill, 0.78 - (y - fy0) / fh * 0.48, x, y, 0.35);
          }
        }
      }
    }

    // Thick dashed cyan dropzone frame
    const dashOff = Math.floor(t * 0.75);
    for (let y = fy0 - 2; y <= fy0 + fh + 2; y++) {
      for (let x = fx0 - 2; x <= fx0 + fw + 2; x++) {
        const dO = sdRRect(x, y, fcx, fcy, 56, 48, 17);
        const dI = sdRRect(x, y, fcx, fcy, 46, 38, 10);
        if (dO > 1.4 || dI < -1.4) continue;
        let k;
        if (y < fy0 + 14) k = x - fx0;
        else if (x > fx0 + fw - 14) k = fw + (y - fy0);
        else if (y > fy0 + fh - 14) k = fw + fh + (fx0 + fw - x);
        else k = fw * 2 + fh + (fy0 + fh - y);
        if (((k + dashOff) % 28 + 28) % 28 >= 16) continue;
        if (dO > 0 || dI < 0) buf[y * S + x] = y > 106 ? outD : outL;
        else buf[y * S + x] = sample(rCyan, (landed ? 0.84 : 0.62) - (y - fy0) / fh * 0.32, x, y, 0.35);
      }
    }

    // Falling white dog-eared file sheet
    const sy = Math.round(fy), sh = 60, sw = 52, sx0 = 56, sx1 = sx0 + sw;
    tmpM.fill(0);
    for (let y = sy; y <= sy + sh; y++) {
      for (let x = sx0; x <= sx1; x++) {
        if (sdRRect(x, y, 82, sy + sh * 0.5, 26, sh * 0.5, 7) > 0) continue;
        if ((x - (sx1 - 13)) + ((sy + 13) - y) > 13) continue;
        tmpM[y * S + x] = 1;
        buf[y * S + x] = sample(rPaper, 0.90 - (y - sy) / sh * 0.24 - (x - sx0) / 140, x, y, 0.36);
      }
    }
    // Folded dog-ear corner flap
    const cfx = sx1 - 13, cfy = sy;
    for (let y = cfy; y <= cfy + 13; y++) {
      for (let x = cfx; x <= cfx + 13; x++) {
        const lx = x - cfx, ly = y - cfy;
        if (lx <= ly) buf[y * S + x] = (lx === 0 || ly === 13) ? outL : sample(rPaper, 0.56 - ly * 0.02, x, y, 0.3);
      }
    }
    // Content ink bars
    for (const [oy, bw] of [[20, 26], [33, 31], [46, 21]]) {
      for (let y = sy + oy; y < sy + oy + 5; y++) {
        for (let x = sx0 + 10; x < sx0 + 10 + bw; x++) buf[y * S + x] = rInk[y < sy + oy + 2 ? 0 : 1];
      }
    }
    for (let y = sy; y <= sy + sh; y++) {
      const r = y * S;
      for (let x = sx0; x <= sx1; x++) {
        const i = r + x;
        if (!tmpM[i]) continue;
        if (!tmpM[i - 1]) buf[i - 1] = outD;
        if (!tmpM[i + 1]) buf[i + 1] = outD;
        if (!tmpM[i - S]) buf[i - S] = outL;
        if (!tmpM[i + S]) buf[i + S] = outD;
      }
    }
    if (landed) {
      for (const [gx, gy] of [[44, 60], [120, 60]]) {
        buf[gy * S + gx] = white;
        buf[(gy - 1) * S + gx] = rCyan[4]; buf[(gy + 1) * S + gx] = rCyan[4];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dropzone_upload_hi;
}
]);
