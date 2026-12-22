window.pixelBatch("3911-hi",[
function(){
const hallucination_check_hi = (() => {
  // 事実確認チェック 12fps・48コマ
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
  function sample(ramp, v, x, y, dith = 0.42) {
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
  function blendCol(c, r2, g2, b2, a) {
    return pack(((c & 255) * (1 - a) + r2 * a) | 0, (((c >>> 8) & 255) * (1 - a) + g2 * a) | 0, (((c >>> 16) & 255) * (1 - a) + b2 * a) | 0);
  }
  function inShield(px, py, cx, cy, hw, hh) {
    const ax = Math.abs(px - cx) / hw;
    const ny = (py - cy) / hh;
    if (ny < -1 || ny > 1 || ax > 1) return false;
    let w;
    if (ny < -0.72) w = 0.85 * ((ny + 1) / 0.28);
    else if (ny < -0.15) w = 0.85 + 0.15 * ((ny + 0.72) / 0.57);
    else if (ny < 0.45) w = 1.0 - 0.22 * ((ny + 0.15) / 0.60);
    else w = 0.78 * (1.0 - (ny - 0.45) / 0.55);
    return ax <= w;
  }

  const rPaper = makeRamp([[124,142,178],[172,188,218],[210,222,242],[234,242,254],[250,253,255],[255,255,255]], 9);
  const rInk = makeRamp([[94,112,148],[132,148,184],[170,186,214]], 5);
  const rCyan = makeRamp([[18,86,144],[30,130,192],[68,186,242],[146,224,255],[214,246,255],[255,255,255]], 10);
  const rWood = makeRamp([[64,34,18],[112,66,32],[168,108,52],[220,162,98]], 8);
  const rGreen = makeRamp([[12,78,48],[22,126,78],[40,196,114],[116,242,168],[208,255,228],[255,255,255]], 10);
  const outD = pack(24, 24, 52), outM = pack(48, 60, 104), outL = pack(84, 108, 158);
  const outGrnD = pack(14, 54, 38), white = pack(255, 255, 255);

  const scx = 72, scy = 77, shw = 45, shh = 57, sr = 11;
  const sheetOut = new Uint32Array(S * S);
  const sheetMask = new Uint8Array(S * S);
  const insideSheet = (x, y) => {
    if (sdRRect(x, y, scx, scy, shw, shh, sr) > 0) return false;
    if ((x - (scx + shw - 17)) + ((scy - shh + 17) - y) > 17) return false;
    return true;
  };
  for (let y = 16; y < 140; y++) {
    for (let x = 22; x < 124; x++) {
      if (!insideSheet(x, y)) continue;
      const i = y * S + x;
      sheetMask[i] = 1;
      let v = 0.88 - (y - (scy - shh)) / 114 * 0.24 - (x - (scx - shw)) / 90 * 0.10;
      if (y > scy + shh - 6) v = 0.22;
      sheetOut[i] = sample(rPaper, clamp(v, 0, 1), x, y, 0.4);
    }
  }
  // Folded corner flap tucked cleanly inside upper-right
  const fx = scx + shw - 17, fy = scy - shh;
  for (let y = fy; y <= fy + 17; y++) {
    for (let x = fx; x <= fx + 17; x++) {
      const lx = x - fx, ly = y - fy;
      if (lx <= ly) {
        sheetOut[y * S + x] = (lx === 0 || ly === 17) ? outM : sample(rPaper, 0.54 - ly * 0.018 + lx * 0.01, x, y, 0.35);
      }
    }
  }
  // Document text bars
  for (const [by, bw] of [[42, 42], [58, 60], [74, 54], [90, 46], [106, 36]]) {
    for (let y = by; y < by + 6; y++) {
      for (let x = 41; x < 41 + bw; x++) {
        if (sdRRect(x, y, 41 + bw * 0.5, by + 3, bw * 0.5, 3, 2) <= 0) {
          sheetOut[y * S + x] = sample(rInk, y < by + 3 ? 0.22 : 0.65, x, y, 0.25);
        }
      }
    }
  }
  const sheetFramed = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (sheetMask[i]) { sheetFramed[i] = sheetOut[i]; continue; }
      if (sheetMask[i - 1] || sheetMask[i + 1] || sheetMask[i - S] || sheetMask[i + S]) {
        sheetFramed[i] = (y > scy + shh - 12 || x > scx + shw - 10) ? outD : outL;
      }
    }
  }

  const shMask = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    buf.set(sheetFramed);

    let scanX = 69, shieldFlash = false;
    if (u < 0.45) scanX = 56 + ease(u / 0.45) * 36;
    else if (u < 0.72) { scanX = 92; shieldFlash = u < 0.60; }
    else scanX = 92 - ease((u - 0.72) / 0.28) * 36;
    const scanY = 64;

    // Cyan magnifying glass handle pointing down-left away from shield
    const hx0 = scanX - 15, hy0 = scanY + 15, hx1 = scanX - 33, hy1 = scanY + 33;
    for (let y = Math.floor(hy0 - 8); y <= Math.ceil(hy1 + 9); y++) {
      for (let x = Math.floor(hx1 - 9); x <= Math.ceil(hx0 + 8); x++) {
        const d = sdSeg(x, y, hx0, hy0, hx1, hy1);
        if (d > 6.8) continue;
        const i = y * S + x;
        if (d > 5.5) { buf[i] = outD; continue; }
        const p = ((hx0 - x) + (y - hy0)) / 36;
        const perp = ((x - hx0) + (y - hy0)) / 8;
        buf[i] = p < 0.22 ? sample(rCyan, clamp(0.6 - perp * 0.3, 0, 1), x, y, 0.35) : sample(rWood, clamp(0.55 - perp * 0.4, 0, 1), x, y, 0.4);
      }
    }
    // Cast shadow + cyan bezel + translucent-look glass lens
    const rOut = 24.5, rIn = 17.5;
    for (let y = Math.floor(scanY - rOut - 2); y <= Math.ceil(scanY + rOut + 6); y++) {
      for (let x = Math.floor(scanX - rOut - 2); x <= Math.ceil(scanX + rOut + 6); x++) {
        const i = y * S + x;
        if (Math.hypot(x - (scanX + 4), y - (scanY + 5)) <= rOut && sheetMask[i]) {
          buf[i] = blendCol(buf[i], 28, 44, 78, 0.24);
        }
      }
    }
    for (let y = Math.floor(scanY - rOut - 2); y <= Math.ceil(scanY + rOut + 2); y++) {
      for (let x = Math.floor(scanX - rOut - 2); x <= Math.ceil(scanX + rOut + 2); x++) {
        const d = Math.hypot(x - scanX, y - scanY);
        if (d > rOut + 1.4) continue;
        const i = y * S + x;
        if (d > rOut) { buf[i] = (y > scanY + 6 || x > scanX + 6) ? outD : outL; continue; }
        if (d >= rIn) {
          const ang = Math.atan2(y - scanY, x - scanX);
          const tt = (d - rIn) / (rOut - rIn);
          const v = 0.45 + Math.sin(tt * Math.PI) * 0.35 - Math.sin(ang + 0.7) * 0.2 + Math.pow(Math.max(0, Math.cos(ang + 2.3)), 3) * 0.35;
          buf[i] = sample(rCyan, clamp(v, 0.08, 1), x, y, 0.4);
        } else {
          const nx = (x - scanX) / rIn, ny = (y - scanY) / rIn;
          const base = buf[i] ? blendCol(buf[i], 164, 232, 255, 0.56) : rCyan[6];
          buf[i] = base;
          // Magnified crisp blue bar inside lens
          if (Math.abs(y - scanY) <= 2.6 && Math.abs(x - scanX) <= 10.5) buf[i] = rCyan[1];
          // Glass crescent reflection
          const g = Math.hypot(nx + 0.22, ny + 0.20);
          if (g > 0.44 && g < 0.64 && nx < 0.05 && ny < 0.08 && nx + ny < -0.25) buf[i] = white;
          else if (d > rIn - 2.2 && nx + ny < 0.2) buf[i] = rCyan[8];
        }
      }
    }

    // Lower-right emerald shield with bold white checkmark
    const shCx = 116, shCy = shieldFlash ? 105 : 110, shW = 27.5, shH = 30.0;
    const x0 = Math.floor(shCx - shW - 2), x1 = Math.ceil(shCx + shW + 2);
    const y0 = Math.floor(shCy - shH - 2), y1 = Math.ceil(shCy + shH + 2);
    for (let y = y0 - 1; y <= y1 + 1; y++) shMask.fill(0, y * S + x0 - 1, y * S + x1 + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inShield(x, y, shCx, shCy, shW, shH)) continue;
        const i = y * S + x;
        shMask[i] = 1;
        if (shieldFlash) {
          buf[i] = Math.hypot(x - shCx, y - shCy) < 22 ? white : rGreen[7];
        } else {
          const isRim = !inShield(x, y, shCx, shCy, shW - 4.2, shH - 4.2);
          const ty = (y - (shCy - shH)) / (shH * 2);
          let v = 0.72 - ty * 0.46 - (x - shCx) * 0.008;
          if (isRim) v = ty < 0.48 ? 0.86 : 0.14;
          buf[i] = sample(rGreen, clamp(v, 0.06, 1), x, y, 0.4);
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (!shMask[i]) continue;
        const ol = y > shCy + 6 ? outGrnD : outD;
        if (!shMask[i - 1]) buf[i - 1] = ol;
        if (!shMask[i + 1]) buf[i + 1] = ol;
        if (!shMask[i - S]) buf[i - S] = ol;
        if (!shMask[i + S]) buf[i + S] = ol;
      }
    }
    // Checkmark inside shield (emerald during white flash for crisp readability!)
    const ckCol = shieldFlash ? rGreen[4] : white;
    const ckSh = shieldFlash ? rGreen[7] : rGreen[1];
    for (let y = shCy - 14; y <= shCy + 16; y++) {
      for (let x = shCx - 16; x <= shCx + 18; x++) {
        const d1 = sdSeg(x, y, shCx - 11, shCy, shCx - 2, shCy + 10);
        const d2 = sdSeg(x, y, shCx - 2, shCy + 10, shCx + 13, shCy - 10);
        const d = d1 < d2 ? d1 : d2;
        if (d <= 3.7) buf[y * S + x] = ckCol;
        else if (sdSeg(x, y - 2, shCx - 11, shCy, shCx - 2, shCy + 10) <= 3.7 || sdSeg(x, y - 2, shCx - 2, shCy + 10, shCx + 13, shCy - 10) <= 3.7) {
          buf[y * S + x] = ckSh;
        }
      }
    }
    if (shieldFlash) {
      for (const [sx, sy] of [[shCx + 24, shCy - 24], [shCx - 24, shCy - 24], [shCx + 27, shCy - 2]]) {
        buf[sy * S + sx] = white;
        buf[(sy - 1) * S + sx] = rGreen[7]; buf[(sy + 1) * S + sx] = rGreen[7];
        buf[sy * S + sx - 1] = rGreen[7]; buf[sy * S + sx + 1] = rGreen[7];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hallucination_check_hi;
},
function(){
const model_switcher_hi = (() => {
  // AIモデル切替 12fps・48コマ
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
  function sdHex(px, py, cx, cy, r) {
    let ax = Math.abs(px - cx), ay = Math.abs(py - cy);
    const k = -0.8660254 * ax + 0.5 * ay;
    const dot = 2.0 * Math.min(k, 0.0);
    ax -= dot * (-0.8660254); ay -= dot * 0.5;
    ax -= clamp(ax, -0.57735 * r, 0.57735 * r);
    ay -= r * 0.8660254;
    return Math.hypot(ax, ay) * Math.sign(ay);
  }

  const rRail = makeRamp([[16,22,46],[28,38,72],[44,58,100],[70,88,136],[106,126,176]], 8);
  const rBlue = makeRamp([[14,48,134],[26,90,196],[52,146,244],[126,208,255],[214,244,255],[255,255,255]], 10);
  const rPurp = makeRamp([[64,26,124],[106,50,186],[158,86,238],[210,160,255],[244,228,255],[255,255,255]], 10);
  const rOrg = makeRamp([[136,44,12],[192,82,22],[246,134,38],[255,194,98],[255,238,196],[255,255,255]], 10);
  const rWhite = makeRamp([[138,158,194],[196,214,238],[236,244,255],[255,255,255]], 6);
  const outD = pack(16, 16, 36), outL = pack(66, 86, 134);
  const white = pack(255, 255, 255);

  const railOut = new Uint32Array(S * S);
  const railMask = new Uint8Array(S * S);
  for (let y = 46; y < 118; y++) {
    for (let x = 14; x < 150; x++) {
      const d = sdRRect(x, y, 82, 82, 65, 31, 24);
      if (d > 0) continue;
      const i = y * S + x;
      railMask[i] = 1;
      let v = 0.24 + (y - 51) / 62 * 0.42;
      if (d > -4.5) v = y < 82 ? 0.72 : 0.14;
      railOut[i] = sample(rRail, clamp(v, 0.04, 1), x, y, 0.38);
    }
  }
  const railFramed = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (railMask[i]) { railFramed[i] = railOut[i]; continue; }
      if (railMask[i - 1] || railMask[i + 1] || railMask[i - S] || railMask[i + S]) {
        railFramed[i] = y > 90 ? outD : outL;
      }
    }
  }

  const tmpMask = new Uint8Array(S * S);
  function drawChip(cx, cy, scale, ramp, isLit) {
    const r = 19.5 * scale;
    const x0 = Math.floor(cx - r - 2), x1 = Math.ceil(cx + r + 2);
    const y0 = Math.floor(cy - r - 2), y1 = Math.ceil(cy + r + 2);
    for (let y = y0 - 1; y <= y1 + 1; y++) tmpMask.fill(0, y * S + x0 - 1, y * S + x1 + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = sdHex(x, y, cx, cy, r);
        if (d > 0) continue;
        const i = y * S + x;
        tmpMask[i] = 1;
        const ang = Math.atan2(y - cy, x - cx);
        let v = (isLit ? 0.74 : 0.50) - Math.sin(ang + 1.1) * 0.24;
        if (d > -4.2) v += y < cy ? 0.24 : -0.22;
        const cd = Math.hypot(x - cx, y - cy);
        if (cd < 5.5 * scale) v = cd < 2.2 * scale ? 0.98 : 0.14;
        buf[i] = sample(ramp, clamp(v, 0.04, 1), x, y, 0.38);
      }
    }
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        if (!tmpMask[i]) continue;
        if (!tmpMask[i - 1]) buf[i - 1] = outD;
        if (!tmpMask[i + 1]) buf[i + 1] = outD;
        if (!tmpMask[i - S]) buf[i - S] = outD;
        if (!tmpMask[i + S]) buf[i + S] = outD;
      }
    }
  }

  const slotX = [41, 82, 123];
  const ramps = [rBlue, rPurp, rOrg];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    buf.set(railFramed);

    let shift = 0;
    if (u >= 0.16 && u < 0.44) shift = ease((u - 0.16) / 0.28);
    else if (u >= 0.44 && u < 0.66) shift = 1;
    else if (u >= 0.66 && u < 0.94) shift = 1 + ease((u - 0.66) / 0.28);
    else if (u >= 0.94) shift = 2;
    const glowing = (u >= 0.44 && u < 0.64) || u < 0.12;

    const list = [];
    for (let i = 0; i < 3; i++) {
      const pos = (i + shift) % 3;
      let cx, sc;
      if (pos <= 1) { cx = slotX[0] + pos * (slotX[1] - slotX[0]); sc = 0.86 + pos * 0.22; }
      else if (pos <= 2) { cx = slotX[1] + (pos - 1) * (slotX[2] - slotX[1]); sc = 1.08 - (pos - 1) * 0.22; }
      else { cx = slotX[2] - (pos - 2) * (slotX[2] - slotX[0]); sc = 0.72; }
      list.push({ cx, sc, ramp: ramps[i], center: Math.abs(cx - 82) < 10 });
    }
    list.sort((a, b) => a.sc - b.sc);
    for (const c of list) drawChip(c.cx, 82, c.sc, c.ramp, c.center && glowing);

    // Center white rounded selection frame
    const fhw = 28.5, fhh = 41.5, fr = 14, tOut = 6.5;
    for (let y = 38; y <= 126; y++) {
      for (let x = 51; x <= 113; x++) {
        const dO = sdRRect(x, y, 82, 82, fhw, fhh, fr);
        const dI = sdRRect(x, y, 82, 82, fhw - tOut, fhh - tOut, fr - 4);
        if (dO > 1.3 || dI < -1.3) continue;
        const i = y * S + x;
        if (dO > 0 || dI < 0) { buf[i] = outD; continue; }
        const v = glowing ? 0.96 - (y - 40) / 84 * 0.25 : 0.80 - (y - 40) / 84 * 0.35;
        buf[i] = sample(rWhite, clamp(v, 0.2, 1), x, y, 0.3);
      }
    }
    // Bottom selection indicator pips
    for (const [px, pr, lit] of [[69, 3.8, false], [82, 5.2, glowing], [95, 3.8, false]]) {
      for (let y = 126; y <= 138; y++) {
        for (let x = Math.floor(px - pr - 2); x <= Math.ceil(px + pr + 2); x++) {
          const d = Math.hypot(x - px, y - 132);
          if (d > pr + 1.2) continue;
          if (d > pr) { buf[y * S + x] = outD; continue; }
          buf[y * S + x] = lit ? white : sample(rBlue, 0.55 - (y - 128) * 0.06, x, y, 0.2);
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return model_switcher_hi;
},
function(){
const deep_thinking_hi = (() => {
  // 思考プロセス 12fps・48コマ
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

  const rCloud = makeRamp([[98,154,200],[146,196,232],[192,226,248],[226,244,255],[246,252,255],[255,255,255]], 10);
  const rGear = makeRamp([[14,48,132],[24,84,188],[48,140,242],[112,198,255],[188,236,255],[255,255,255]], 10);
  const rDot = makeRamp([[20,76,170],[54,152,238],[132,216,255],[226,250,255],[255,255,255]], 8);
  const outD = pack(24, 34, 68), outL = pack(78, 124, 178), outGearD = pack(16, 36, 92);
  const white = pack(255, 255, 255);

  const puffs = [
    [52, 72, 28], [82, 51, 32], [113, 70, 28],
    [110, 92, 24], [80, 95, 27], [52, 90, 24]
  ];
  function cloudD(x, y) {
    let m = 999;
    for (let k = 0; k < puffs.length; k++) {
      const [px, py, r] = puffs[k];
      const d = Math.hypot((x - px), (y - py) * 1.07) - r;
      if (d < m) m = d;
    }
    return m;
  }

  // Precompute cloud + trailing thought spheres
  const baseOut = new Uint32Array(S * S);
  const mask = new Uint8Array(S * S);
  for (let y = 14; y < 128; y++) {
    for (let x = 16; x < 148; x++) {
      const d = cloudD(x, y);
      if (d > 0) continue;
      const i = y * S + x;
      mask[i] = 1;
      const edge = -d;
      let v = 0.90 - (y - 24) / 96 * 0.56 - (x - 45) / 140 * 0.16;
      // Soft pillow puff highlights
      if (Math.hypot(x - 76, y - 40) < 22) v += 0.12;
      if (Math.hypot(x - 46, y - 62) < 16) v += 0.10;
      if (edge < 7) v -= (1 - edge / 7) * (y > 76 ? 0.34 : 0.08);
      baseOut[i] = sample(rCloud, clamp(v, 0.05, 1), x, y, 0.45);
    }
  }
  const framed = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (mask[i]) { framed[i] = baseOut[i]; continue; }
      if (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S]) {
        framed[i] = y > 78 ? outD : outL;
      }
    }
  }
  // Trailing thought bubbles bottom-left
  for (const [bx, by, br] of [[41, 131, 8.2], [59, 115, 11.4]]) {
    for (let y = Math.floor(by - br - 2); y <= Math.ceil(by + br + 2); y++) {
      for (let x = Math.floor(bx - br - 2); x <= Math.ceil(bx + br + 2); x++) {
        const d = Math.hypot(x - bx, y - by);
        if (d > br + 1.4) continue;
        if (d > br) { framed[y * S + x] = y > by + 2 ? outD : outL; continue; }
        const dx = (x - bx) / br, dy = (y - by) / br;
        const nz = Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy));
        let v = 0.28 + nz * 0.44 - dx * 0.24 - dy * 0.34;
        if (Math.hypot(dx + 0.32, dy + 0.34) < 0.28) v = 1.0;
        framed[y * S + x] = sample(rCloud, clamp(v, 0.06, 1), x, y, 0.38);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    buf.set(framed);

    const rot = u * Math.PI * 2;
    const activeDot = Math.floor(u * 3) % 3;

    // Continuously rotating 8-tooth blue gear inside left-upper cloud
    const gcx = 69, gcy = 67;
    const teeth = 8;
    for (let y = gcy - 24; y <= gcy + 24; y++) {
      for (let x = gcx - 24; x <= gcx + 24; x++) {
        const dx = x - gcx, dy = y - gcy;
        const d = Math.hypot(dx, dy);
        if (d > 22.5) continue;
        const ang = Math.atan2(dy, dx) - rot;
        const tooth = Math.cos(ang * teeth);
        const rGearEdge = 15.2 + clamp(tooth * 3.8, -0.8, 4.4);
        const i = y * S + x;
        if (d > rGearEdge + 1.4) continue;
        if (d > rGearEdge) { buf[i] = outGearD; continue; }
        // Inner circular hole revealing cloud
        if (d < 5.2) continue;
        if (d < 6.7) { buf[i] = outGearD; continue; }
        let v = 0.56 - (dy / 18) * 0.32 - (dx / 18) * 0.20;
        if (d > 12.6 && d < 14.5) v += 0.14;
        if (d > rGearEdge - 1.6 && dy > 0) v -= 0.24;
        buf[i] = sample(rGear, clamp(v, 0.06, 1), x, y, 0.38);
      }
    }

    // 3 aligned glowing dots on right side of cloud
    const dotPos = [[97, 77], [113, 77], [129, 77]];
    for (let k = 0; k < 3; k++) {
      const [dx0, dy0] = dotPos[k];
      const lit = k === activeDot;
      const r = lit ? 6.6 : 5.2;
      const cy = lit ? dy0 - 3 : dy0;
      for (let y = Math.floor(cy - r - 2); y <= Math.ceil(cy + r + 2); y++) {
        for (let x = Math.floor(dx0 - r - 2); x <= Math.ceil(dx0 + r + 2); x++) {
          const d = Math.hypot(x - dx0, y - cy);
          if (d > r + 1.3) continue;
          if (d > r) { buf[y * S + x] = lit ? rDot[4] : outGearD; continue; }
          const nx = (x - dx0) / r, ny = (y - cy) / r;
          const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
          let v = (lit ? 0.56 : 0.24) + nz * 0.44 - nx * 0.24 - ny * 0.32;
          if (Math.hypot(nx + 0.3, ny + 0.32) < 0.3) v = 1.0;
          buf[y * S + x] = sample(rDot, clamp(v, 0.06, 1), x, y, 0.35);
        }
      }
      if (lit) {
        buf[(Math.round(cy - r - 3)) * S + dx0] = white;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deep_thinking_hi;
},
function(){
const eval_benchmark_hi = (() => {
  // 精度ベンチマーク 12fps・48コマ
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
  function sdSeg(px, py, ax, ay, bx, by) {
    const pax = px - ax, pay = py - ay, bax = bx - ax, bay = by - ay;
    const h = clamp((pax * bax + pay * bay) / (bax * bax + bay * bay || 1), 0, 1);
    return Math.hypot(pax - bax * h, pay - bay * h);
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
  function star4Dist(px, py, cx, cy, r) {
    const ax = Math.abs(px - cx) / r, ay = Math.abs(py - cy) / r;
    if (ax > 1.05 || ay > 1.05) return 5;
    return (Math.pow(ax, 0.56) + Math.pow(ay, 0.56) - 1.0) * r * 0.65;
  }

  const rSlate = makeRamp([[20,26,52],[38,48,84],[64,80,122],[104,122,166],[154,174,212]], 8);
  const rBlue = makeRamp([[16,52,138],[26,90,194],[48,142,244],[108,196,255],[184,232,255],[255,255,255]], 10);
  const rGold = makeRamp([[134,62,12],[196,112,20],[248,184,38],[255,226,104],[255,250,206],[255,255,255]], 9);
  const outD = pack(18, 18, 40), outL = pack(56, 86, 152), outGoldD = pack(86, 38, 12);
  const white = pack(255, 255, 255);

  // Static L-shaped axis frame
  const axisOut = new Uint32Array(S * S);
  const axisMask = new Uint8Array(S * S);
  function stampAxisBar(x0, y0, w, h, r) {
    for (let y = y0; y <= y0 + h; y++) {
      for (let x = x0; x <= x0 + w; x++) {
        if (sdRRect(x, y, x0 + w * 0.5, y0 + h * 0.5, w * 0.5, h * 0.5, r) <= 0) {
          axisMask[y * S + x] = 1;
          axisOut[y * S + x] = sample(rSlate, 0.72 - (y - y0) / (h + 1) * 0.48, x, y, 0.35);
        }
      }
    }
  }
  stampAxisBar(22, 126, 120, 12, 5);
  stampAxisBar(25, 52, 6, 78, 2);
  for (const ty of [58, 81, 104]) stampAxisBar(22, ty, 12, 5, 1.5);
  const axisFramed = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (axisMask[i]) { axisFramed[i] = axisOut[i]; continue; }
      if (axisMask[i - 1] || axisMask[i + 1] || axisMask[i - S] || axisMask[i + S]) axisFramed[i] = outD;
    }
  }

  const tmpMask = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    buf.set(axisFramed);

    const up = (u + 0.56) % 1;
    const g1 = up < 0.20 ? ease(up / 0.20) : up > 0.88 ? 1 - (up - 0.88) / 0.12 : 1;
    const g2 = up < 0.14 ? 0.2 : up < 0.34 ? 0.2 + 0.8 * ease((up - 0.14) / 0.20) : up > 0.88 ? 1 - (up - 0.88) / 0.12 : 1;
    const g3 = up < 0.28 ? 0.2 : up < 0.50 ? 0.2 + 0.8 * ease((up - 0.28) / 0.22) : up > 0.88 ? 1 - (up - 0.88) / 0.12 : 1;
    const starPop = up >= 0.48 && up < 0.82;

    // 3 ascending blue beveled bars
    const base = 126;
    const bars = [
      [39, Math.max(15, Math.round(36 * g1)), 25],
      [75, Math.max(20, Math.round(62 * g2)), 25],
      [111, Math.max(25, Math.round(82 * g3)), 25]
    ];
    for (const [bx, bh, bw] of bars) {
      const by = base - bh;
      for (let y = by - 1; y <= base + 1; y++) {
        for (let x = bx - 1; x <= bx + bw + 1; x++) {
          const d = sdRRect(x, y, bx + bw * 0.5, by + bh * 0.5, bw * 0.5, bh * 0.5, 4);
          if (d > 1.3) continue;
          if (d > 0) { buf[y * S + x] = y > base - 2 ? outD : outL; continue; }
          const tx = (x - bx) / bw, ty = (y - by) / bh;
          let v = 0.72 - tx * 0.38 - ty * 0.22;
          if (tx < 0.26 && tx > 0.08) v += 0.20;
          if (y < by + 3) v = 0.94;
          if (x > bx + bw - 4) v -= 0.18;
          buf[y * S + x] = sample(rBlue, clamp(v, 0.06, 1), x, y, 0.38);
        }
      }
    }

    // Rising diagonal blue trend needle arrow above bars
    for (let y = 32; y <= 88; y++) {
      for (let x = 35; x <= 104; x++) {
        const ds = sdSeg(x, y, 41, 79, 86, 46);
        const dt = sdTri(x, y, 96, 39, 77, 42, 89, 57);
        const d = ds - 3.6 < dt ? ds - 3.6 : dt;
        if (d > 1.4) continue;
        if (d > 0) { buf[y * S + x] = outD; continue; }
        buf[y * S + x] = sample(rBlue, clamp(0.84 - (y - 39) / 42 * 0.44, 0.1, 1), x, y, 0.3);
      }
    }

    // Golden star above tallest right bar
    const scx = 123, scy = 31;
    const sr = starPop ? 18 + (t % 4 < 2 ? 2.5 : 0) : 13.5;
    const x0 = Math.floor(scx - sr - 2), x1 = Math.ceil(scx + sr + 2);
    const y0 = Math.floor(scy - sr - 2), y1 = Math.ceil(scy + sr + 2);
    for (let y = y0 - 1; y <= y1 + 1; y++) tmpMask.fill(0, y * S + x0 - 1, y * S + x1 + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (star4Dist(x, y, scx, scy, sr) > 0) continue;
        tmpMask[y * S + x] = 1;
        const ax = (x - scx) / sr, ay = (y - scy) / sr;
        let v = 0.96 - Math.hypot(ax, ay) * 0.52 - (ax * 0.14 + ay * 0.18);
        if (Math.abs(ax) < 0.09 || Math.abs(ay) < 0.09) v += 0.2;
        buf[y * S + x] = sample(rGold, clamp(v, 0.1, 1), x, y, 0.35);
      }
    }
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (!tmpMask[i]) continue;
        if (!tmpMask[i - 1]) buf[i - 1] = outGoldD;
        if (!tmpMask[i + 1]) buf[i + 1] = outGoldD;
        if (!tmpMask[i - S]) buf[i - S] = outGoldD;
        if (!tmpMask[i + S]) buf[i + S] = outGoldD;
      }
    }
    if (starPop) {
      for (const [gx, gy] of [[104, 18], [142, 44]]) {
        buf[gy * S + gx] = white;
        buf[(gy - 1) * S + gx] = rGold[6]; buf[(gy + 1) * S + gx] = rGold[6];
        buf[gy * S + gx - 1] = rGold[6]; buf[gy * S + gx + 1] = rGold[6];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return eval_benchmark_hi;
},
function(){
const git_cherrypick_hi = (() => {
  // 変更ピックアップ 12fps・48コマ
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
  function sdSeg(px, py, ax, ay, bx, by) {
    const pax = px - ax, pay = py - ay, bax = bx - ax, bay = by - ay;
    const h = clamp((pax * bax + pay * bay) / (bax * bax + bay * bay || 1), 0, 1);
    return Math.hypot(pax - bax * h, pay - bay * h);
  }

  const rGray = makeRamp([[68,80,108],[108,124,154],[158,174,204],[214,226,244],[250,253,255]], 9);
  const rBlue = makeRamp([[14,48,134],[26,88,194],[50,144,244],[118,204,255],[206,242,255],[255,255,255]], 10);
  const rRedOrg = makeRamp([[116,24,16],[176,46,24],[244,96,38],[255,168,84],[255,222,164],[255,255,255]], 10);
  const outD = pack(22, 20, 42), outRedD = pack(86, 22, 16);
  const white = pack(255, 255, 255), cavity = pack(24, 28, 56);

  const staticOut = new Uint32Array(S * S);

  function paintTube(ax, ay, bx, by, r, ramp) {
    const x0 = Math.floor(Math.min(ax, bx) - r - 2), x1 = Math.ceil(Math.max(ax, bx) + r + 2);
    const y0 = Math.floor(Math.min(ay, by) - r - 2), y1 = Math.ceil(Math.max(ay, by) + r + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = sdSeg(x, y, ax, ay, bx, by);
        if (d > r + 1.4) continue;
        if (d > r) { if (!staticOut[y * S + x]) staticOut[y * S + x] = outD; continue; }
        staticOut[y * S + x] = sample(ramp, clamp(0.84 - d / r * 0.56, 0.06, 1), x, y, 0.35);
      }
    }
  }
  function paintSphere(dst, cx, cy, r, ramp, ol) {
    for (let y = Math.floor(cy - r - 2); y <= Math.ceil(cy + r + 2); y++) {
      for (let x = Math.floor(cx - r - 2); x <= Math.ceil(cx + r + 2); x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d > r + 1.5) continue;
        if (d > r) { dst[y * S + x] = ol; continue; }
        const dx = (x - cx) / r, dy = (y - cy) / r;
        const nz = Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy));
        let v = 0.24 + nz * 0.48 - dx * 0.28 - dy * 0.34;
        if (Math.hypot(dx + 0.32, dy + 0.34) < 0.28) v = 1.0;
        dst[y * S + x] = sample(ramp, clamp(v, 0.04, 1), x, y, 0.36);
      }
    }
  }
  function paintSocket(cx, cy, rOut, rIn, ramp) {
    paintSphere(staticOut, cx, cy, rOut, ramp, outD);
    for (let y = Math.floor(cy - rIn - 1); y <= Math.ceil(cy + rIn + 1); y++) {
      for (let x = Math.floor(cx - rIn - 1); x <= Math.ceil(cx + rIn + 1); x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= rIn) staticOut[y * S + x] = d > rIn - 1.5 ? outD : cavity;
      }
    }
  }

  // Left gray branch rails + diagonal connectors
  paintTube(46, 122, 114, 134, 4.0, rGray);
  paintTube(46, 46, 114, 30, 4.0, rGray);
  paintTube(46, 42, 46, 126, 5.2, rGray);
  paintSphere(staticOut, 46, 44, 11.4, rGray, outD);
  paintSphere(staticOut, 46, 124, 11.4, rGray, outD);
  paintSocket(46, 84, 10.6, 5.8, rGray);

  // Right vivid blue main line
  paintTube(116, 26, 116, 138, 6.0, rBlue);
  paintSphere(staticOut, 116, 30, 13.4, rBlue, outD);
  paintSphere(staticOut, 116, 134, 13.4, rBlue, outD);
  paintSocket(116, 84, 14.4, 8.2, rBlue);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    buf.set(staticOut);

    let px = 46, py = 84, flash = false;
    if (u < 0.22) { px = 46; py = 84; }
    else if (u < 0.50) {
      const k = ease((u - 0.22) / 0.28);
      px = 46 + k * 70;
      py = 84 - Math.sin(k * Math.PI) * 36;
    } else if (u < 0.72) {
      px = 116; py = 84; flash = u < 0.59;
    } else {
      const k = ease((u - 0.72) / 0.28);
      px = 116 - k * 70;
      py = 84 - Math.sin(k * Math.PI) * 26;
    }

    // Arc leap trail dots
    if (u >= 0.22 && u < 0.50) {
      for (let i = 1; i <= 5; i++) {
        const k = i / 6;
        const tx = Math.round(46 + k * 70), ty = Math.round(84 - Math.sin(k * Math.PI) * 36);
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (dx * dx + dy * dy <= 4.5) buf[(ty + dy) * S + (tx + dx)] = rRedOrg[6];
          }
        }
      }
    }

    const r = flash ? 18.2 : 15.6;
    paintSphere(buf, px, py, r, flash ? rRedOrg : rRedOrg, outRedD);
    if (flash) {
      const ix = Math.round(px), iy = Math.round(py);
      for (let y = iy - 12; y <= iy + 12; y++) {
        for (let x = ix - 12; x <= ix + 12; x++) {
          const d = Math.hypot(x - px, y - py);
          if (d > 14.5 && d < 18.0) buf[y * S + x] = white;
        }
      }
      for (const [gx, gy] of [[ix - 21, iy - 14], [ix + 21, iy - 14], [ix, iy - 23], [ix, iy + 23]]) {
        buf[gy * S + gx] = white;
        buf[(gy - 1) * S + gx] = rRedOrg[7]; buf[(gy + 1) * S + gx] = rRedOrg[7];
        buf[gy * S + gx - 1] = rRedOrg[7]; buf[gy * S + gx + 1] = rRedOrg[7];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return git_cherrypick_hi;
},
function(){
const git_stash_hi = (() => {
  // 作業一時退避 12fps・48コマ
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
  function fillQuad(pts, ramp, vFn, mask) {
    let minY = S, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    const y0 = Math.max(4, Math.floor(minY)), y1 = Math.min(S - 5, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k < xs.length; k += 2) {
        const xa = Math.max(4, Math.ceil(xs[k])), xb = Math.min(S - 5, Math.floor(xs[k + 1]));
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          buf[i] = sample(ramp, clamp(vFn(x, y), 0, 1), x, y, 0.4);
          if (mask) mask[i] = 1;
        }
      }
    }
  }
  function outlineMask(m, x0, y0, x1, y1, olD, olL) {
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (!m[i]) continue;
        const ol = y > 96 ? olD : olL;
        if (!m[i - 1]) buf[i - 1] = ol;
        if (!m[i + 1]) buf[i + 1] = ol;
        if (!m[i - S]) buf[i - S] = ol;
        if (!m[i + S]) buf[i + S] = ol;
      }
    }
  }

  const rNavy = makeRamp([[14,18,38],[22,32,66],[36,54,104],[58,84,142],[96,126,184],[148,178,224]], 10);
  const rPaper = makeRamp([[124,142,176],[172,188,218],[214,226,244],[240,246,255],[255,255,255]], 8);
  const rInk = makeRamp([[94,112,148],[132,148,182]], 4);
  const rCyan = makeRamp([[36,128,204],[88,196,252],[194,240,255]], 5);
  const outD = pack(14, 14, 30), outL = pack(56, 76, 128), white = pack(255, 255, 255);
  const tmpM = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    buf.fill(0);

    let sheetY = 26, lidOpen = 1.0, showSheet = true;
    if (u < 0.22) { sheetY = 26; lidOpen = 1.0; }
    else if (u < 0.44) { sheetY = 26 + ease((u - 0.22) / 0.22) * 58; lidOpen = 1.0; }
    else if (u < 0.58) { showSheet = false; lidOpen = 1.0 - ease((u - 0.44) / 0.14); }
    else if (u < 0.72) { showSheet = false; lidOpen = 0.0; }
    else if (u < 0.84) { showSheet = false; lidOpen = ease((u - 0.72) / 0.12); }
    else { sheetY = 84 - ease((u - 0.84) / 0.16) * 58; lidOpen = 1.0; }

    // Back wall of drawer + dark interior recess + angled flaps
    tmpM.fill(0);
    fillQuad([[38, 74], [126, 74], [136, 90], [28, 90]], rNavy, (_x, y) => 0.18 + (y - 74) * 0.015, tmpM);
    fillQuad([[44, 77], [120, 77], [128, 90], [36, 90]], rNavy, () => 0.02, tmpM);
    if (lidOpen > 0.1) {
      const lh = lidOpen * 23;
      fillQuad([[28, 90], [38, 74], [25, 74 - lh], [15, 90 - lh]], rNavy, (x, y) => 0.88 - (y - (74 - lh)) * 0.008 + (x - 15) * 0.004, tmpM);
      fillQuad([[136, 90], [126, 74], [139, 74 - lh], [149, 90 - lh]], rNavy, (x, y) => 0.78 - (y - (74 - lh)) * 0.008, tmpM);
    }
    outlineMask(tmpM, 13, 46, 151, 93, outD, outL);

    // Floating white document sheet gliding into mouth
    if (showSheet) {
      const sy = Math.round(sheetY);
      const h = Math.max(0, Math.min(58, 90 - sy));
      if (h > 4) {
        tmpM.fill(0);
        for (let y = sy; y < sy + h; y++) {
          for (let x = 56; x <= 108; x++) {
            if (sdRRect(x, y, 82, sy + h * 0.5, 26, h * 0.5, 5) <= 0) {
              tmpM[y * S + x] = 1;
              buf[y * S + x] = sample(rPaper, 0.88 - (y - sy) / 60 * 0.24 - (x - 56) / 140, x, y, 0.35);
            }
          }
        }
        for (const [oy, bw] of [[13, 32], [26, 24], [39, 28]]) {
          if (h > oy + 5) {
            for (let y = sy + oy; y < sy + oy + 5; y++) {
              for (let x = 66; x < 66 + bw; x++) buf[y * S + x] = rInk[y < sy + oy + 2 ? 0 : 1];
            }
          }
        }
        outlineMask(tmpM, 54, Math.max(4, sy - 1), 110, Math.min(91, sy + h + 1), outD, outL);
      }
    }

    // Front navy drawer box body
    tmpM.fill(0);
    for (let y = 90; y <= 141; y++) {
      for (let x = 28; x <= 136; x++) {
        const d = sdRRect(x, y, 82, 115.5, 54, 25.5, 9);
        if (d > 0) continue;
        tmpM[y * S + x] = 1;
        let v = 0.62 - (y - 90) / 51 * 0.44 - (x - 28) / 220;
        if (y < 94) v = 0.86;
        if (y > 134) v -= 0.14;
        buf[y * S + x] = sample(rNavy, clamp(v, 0.04, 1), x, y, 0.42);
      }
    }
    // Recessed metallic handle notch with cyan accent bar
    for (let y = 107; y <= 122; y++) {
      for (let x = 64; x <= 100; x++) {
        const d = sdRRect(x, y, 82, 114.5, 18, 7.5, 5);
        if (d <= 0) buf[y * S + x] = rNavy[0];
      }
    }
    for (let y = 111; y <= 116; y++) {
      for (let x = 69; x <= 95; x++) buf[y * S + x] = y < 113 ? rCyan[4] : rCyan[1];
    }
    // Closed flat top lid when shut
    if (lidOpen < 0.2) {
      fillQuad([[28, 90], [41, 72], [123, 72], [136, 90]], rNavy, (_x, y) => 0.78 - (y - 72) / 18 * 0.24, tmpM);
      for (let x = 43; x <= 121; x++) buf[74 * S + x] = rNavy[8];
    }
    outlineMask(tmpM, 26, 70, 138, 143, outD, outL);

    if (lidOpen < 0.2 && u >= 0.58 && u < 0.66) {
      for (const [gx, gy] of [[82, 66], [89, 71], [75, 71]]) {
        buf[gy * S + gx] = white;
        buf[(gy - 1) * S + gx] = rCyan[4]; buf[(gy + 1) * S + gx] = rCyan[4];
        buf[gy * S + gx - 1] = rCyan[4]; buf[gy * S + gx + 1] = rCyan[4];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return git_stash_hi;
},
function(){
const git_tag_release_hi = (() => {
  // リリースタグ 12fps・48コマ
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
  function ptInPoly(x, y, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  const rBlue = makeRamp([[14,48,134],[26,88,194],[50,144,244],[118,204,255],[206,242,255],[255,255,255]], 10);
  const rOrg = makeRamp([[122,38,10],[178,66,18],[244,118,32],[255,176,72],[255,224,144],[255,250,224]], 10);
  const rCord = makeRamp([[116,96,74],[176,154,126],[228,210,184]], 5);
  const outD = pack(24, 20, 42), outOrgD = pack(78, 28, 12), outOrgL = pack(172, 76, 26);
  const white = pack(255, 255, 255);

  const staticOut = new Uint32Array(S * S);
  // Vertical blue commit rail + glowing spherical node on lower-left
  for (let y = 44; y <= 136; y++) {
    for (let x = 32; x <= 48; x++) {
      const d = sdSeg(x, y, 40, 49, 40, 130);
      if (d > 6.6) continue;
      if (d > 5.2) { staticOut[y * S + x] = outD; continue; }
      staticOut[y * S + x] = sample(rBlue, clamp(0.84 - d / 5.2 * 0.56, 0.06, 1), x, y, 0.35);
    }
  }
  const ncx = 40, ncy = 102, nr = 19.5;
  for (let y = Math.floor(ncy - nr - 2); y <= Math.ceil(ncy + nr + 2); y++) {
    for (let x = Math.floor(ncx - nr - 2); x <= Math.ceil(ncx + nr + 2); x++) {
      const d = Math.hypot(x - ncx, y - ncy);
      if (d > nr + 1.5) continue;
      if (d > nr) { staticOut[y * S + x] = outD; continue; }
      const dx = (x - ncx) / nr, dy = (y - ncy) / nr;
      const nz = Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy));
      let v = 0.24 + nz * 0.46 - dx * 0.28 - dy * 0.34;
      if (d < 7.2) v = 0.96 - d * 0.03;
      if (Math.hypot(dx + 0.32, dy + 0.34) < 0.24) v = 1.0;
      staticOut[y * S + x] = sample(rBlue, clamp(v, 0.05, 1), x, y, 0.35);
    }
  }

  const tmpM = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    buf.set(staticOut);

    const sway = Math.sin(u * Math.PI * 2) * 0.08;
    const glintPos = (u >= 0.28 && u < 0.66) ? 68 + ((u - 0.28) / 0.38) * 145 : -99;

    const pivX = 64, pivY = 85;
    const a = -0.64 + sway, ca = Math.cos(a), sa = Math.sin(a);
    const rot = (lx, ly) => [pivX + lx * ca - ly * sa, pivY + lx * sa + ly * ca];

    const tagPts = [rot(0, 0), rot(21, -24.5), rot(78, -24.5), rot(78, 24.5), rot(21, 24.5)];
    const tagShPts = tagPts.map(([x, y]) => [x + 3, y + 5]);
    const hole = rot(26, 0);
    const sA = rot(41, -11), sB = rot(68, -11);
    const sC = rot(41, 5), sD = rot(60, 5);

    // String tie from node edge to punched tag hole
    for (let y = 66; y <= 98; y++) {
      for (let x = 52; x <= 82; x++) {
        const d = sdSeg(x, y, 56, 90, hole[0], hole[1]);
        if (d > 3.6) continue;
        if (d > 2.4) { buf[y * S + x] = outD; continue; }
        buf[y * S + x] = sample(rCord, 0.85 - d / 2.4 * 0.55, x, y, 0.3);
      }
    }

    // Diagonal orange luggage tag with 3D side lip
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (const p of tagShPts) {
      if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1];
    }
    const x0 = Math.max(4, Math.floor(minX - 2)), x1 = Math.min(S - 5, Math.ceil(maxX + 2));
    const y0 = Math.max(4, Math.floor(minY - 2)), y1 = Math.min(S - 5, Math.ceil(maxY + 2));
    for (let y = y0 - 1; y <= y1 + 1; y++) tmpM.fill(0, y * S + x0 - 1, y * S + x1 + 2);

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const inFront = ptInPoly(x, y, tagPts);
        const inSh = !inFront && ptInPoly(x, y, tagShPts);
        if (!inFront && !inSh) continue;
        const dh = Math.hypot(x - hole[0], y - hole[1]);
        if (dh < 4.5) continue;
        const i = y * S + x;
        tmpM[i] = 1;
        if (inSh) { buf[i] = rOrg[1]; continue; }
        // Project into tag local coordinates for clean bevel & sheen
        const lx = (x - pivX) * ca + (y - pivY) * sa;
        const ly = -(x - pivX) * sa + (y - pivY) * ca;
        let v = 0.72 - (ly + 24.5) / 49 * 0.42 - (lx / 78) * 0.14;
        if (ly < -20.5) v += 0.22;
        if (ly > 20.5) v -= 0.18;
        if (sdSeg(x, y, sA[0], sA[1], sB[0], sB[1]) <= 2.3) v = 0.20;
        else if (sdSeg(x, y, sC[0], sC[1], sD[0], sD[1]) <= 2.0) v = 0.88;
        if (dh < 7.2) v = 0.18;
        // Diagonal white sheen sweep
        if (glintPos > 0) {
          const gp = (x + y * 0.65) - glintPos;
          if (gp >= 0 && gp < 11) { buf[i] = white; continue; }
          if (gp >= 11 && gp < 16) { buf[i] = rOrg[8]; continue; }
        }
        buf[i] = sample(rOrg, clamp(v, 0.06, 1), x, y, 0.38);
      }
    }
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (!tmpM[i]) continue;
        const ol = y > 78 ? outOrgD : outOrgL;
        if (!tmpM[i - 1]) buf[i - 1] = ol;
        if (!tmpM[i + 1]) buf[i + 1] = ol;
        if (!tmpM[i - S]) buf[i - S] = ol;
        if (!tmpM[i + S]) buf[i + S] = ol;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return git_tag_release_hi;
},
function(){
const ci_green_pass_hi = (() => {
  // テスト合格バッジ 12fps・48コマ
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

  const rGreen = makeRamp([[10,72,46],[18,124,78],[32,188,112],[86,232,152],[172,255,206],[255,255,255]], 11);
  const outD = pack(14, 34, 32), outL = pack(32, 108, 72);
  const white = pack(255, 255, 255);

  const cx = 82, cy = 80, rad = 55;
  const baseOut = new Uint32Array(S * S);
  for (let y = 18; y < 148; y++) {
    for (let x = 20; x < 144; x++) {
      const i = y * S + x;
      const dTop = Math.hypot((x - cx), (y - cy) * 1.04) - rad;
      const dBot = Math.hypot((x - cx), (y - (cy + 7.5)) * 1.04) - rad;
      if (dTop > 1.8 && dBot > 1.8) continue;
      if (dTop > 0 && dBot > 0) { baseOut[i] = y > 96 ? outD : outL; continue; }
      if (dTop > 0) {
        // Thick 3D side bevel cylinder base
        baseOut[i] = sample(rGreen, clamp(0.18 - (x - cx) * 0.002, 0.04, 0.35), x, y, 0.35);
      } else {
        const nx = (x - cx) / rad, ny = (y - cy) / rad;
        const r2 = nx * nx + ny * ny;
        let v = 0.62 - ny * 0.30 - nx * 0.18;
        if (r2 > 0.72 && r2 < 0.90 && ny < -0.1) v += 0.22;
        // Curved glossy dome sheen upper-left
        if (Math.hypot(nx + 0.30, ny + 0.36) < 0.34 && r2 < 0.88) v += 0.22;
        if (r2 > 0.88) v -= ny > 0.2 ? 0.22 : 0.06;
        baseOut[i] = sample(rGreen, clamp(v, 0.08, 1), x, y, 0.42);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    buf.set(baseOut);

    const ringAng = -Math.PI * 0.5 + u * Math.PI * 2;
    const pop = (u >= 0.62 && u < 0.82) ? Math.sin(((u - 0.62) / 0.2) * Math.PI) : 0;
    const dy = -pop * 5;

    // Sweeping bright ring around outer border
    for (let y = 18; y <= 144; y++) {
      for (let x = 20; x <= 144; x++) {
        const d = Math.hypot((x - cx), (y - (cy + 1.5)) * 1.03);
        if (d < rad - 1.5 || d > rad + 4.8) continue;
        let a = Math.atan2(y - (cy + 1.5), x - cx) - ringAng;
        while (a < 0) a += Math.PI * 2;
        while (a >= Math.PI * 2) a -= Math.PI * 2;
        if (a <= 1.55) {
          buf[y * S + x] = (a > 0.55 && a < 1.32 && d > rad) ? white : rGreen[8];
        }
      }
    }

    // Thick bold white checkmark in center with emerald drop shadow
    const s = 1 + pop * 0.14;
    const x1 = cx - 26 * s, y1 = cy + 2 * s + dy;
    const x2 = cx - 6.5 * s, y2 = cy + 22 * s + dy;
    const x3 = cx + 28 * s, y3 = cy - 19 * s + dy;
    for (let y = 42; y <= 122; y++) {
      for (let x = 44; x <= 124; x++) {
        const d1 = sdSeg(x, y, x1, y1, x2, y2);
        const d2 = sdSeg(x, y, x2, y2, x3, y3);
        const d = d1 < d2 ? d1 : d2;
        const ds1 = sdSeg(x, y - 5.5, x1, y1, x2, y2);
        const ds2 = sdSeg(x, y - 5.5, x2, y2, x3, y3);
        if (d <= 7.8) {
          buf[y * S + x] = d > 6.4 && y > cy + 6 ? rGreen[7] : white;
        } else if (ds1 <= 7.8 || ds2 <= 7.8) {
          buf[y * S + x] = rGreen[1];
        }
      }
    }

    if (pop > 0.35) {
      for (const [sx, sy] of [[128, 34], [34, 122]]) {
        buf[sy * S + sx] = white;
        for (let k = -4; k <= 4; k++) {
          buf[sy * S + sx + k] = Math.abs(k) <= 1 ? white : rGreen[8];
          buf[(sy + k) * S + sx] = Math.abs(k) <= 1 ? white : rGreen[8];
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ci_green_pass_hi;
},
function(){
const ci_red_fail_hi = (() => {
  // テスト失敗警告 12fps・48コマ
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

  const rRed = makeRamp([[96,14,28],[152,24,40],[226,46,62],[255,108,116],[255,188,188],[255,255,255]], 11);
  const outD = pack(38, 16, 26), outL = pack(148, 38, 56);
  const white = pack(255, 255, 255);

  const rad = 55;
  // Precompute normal and flash badge centered at (82, 80)
  function bakeBadge(flash) {
    const out = new Uint32Array(S * S);
    const cx = 82, cy = 80;
    for (let y = 16; y < 148; y++) {
      for (let x = 18; x < 146; x++) {
        const i = y * S + x;
        const dTop = Math.hypot(x - cx, (y - cy) * 1.04) - rad;
        const dBot = Math.hypot(x - cx, (y - (cy + 7.5)) * 1.04) - rad;
        const dRim = Math.hypot(x - cx, (y - cy) * 1.02) - (rad + 4.5);
        if (flash && dRim <= 0 && dTop > 0 && dBot > 0) {
          out[i] = rRed[8];
          continue;
        }
        if (dTop > 1.8 && dBot > 1.8) continue;
        if (dTop > 0 && dBot > 0) { out[i] = y > 96 ? outD : outL; continue; }
        if (dTop > 0) {
          out[i] = sample(rRed, clamp(0.16 - (x - cx) * 0.002, 0.04, 0.34), x, y, 0.35);
        } else {
          const nx = (x - cx) / rad, ny = (y - cy) / rad;
          const r2 = nx * nx + ny * ny;
          let v = (flash ? 0.72 : 0.60) - ny * 0.30 - nx * 0.16;
          if (flash && r2 > 0.66) v = 0.86;
          if (r2 > 0.72 && r2 < 0.90 && ny < -0.1) v += 0.20;
          if (Math.hypot(nx + 0.30, ny + 0.36) < 0.34 && r2 < 0.88) v += 0.22;
          if (r2 > 0.88 && !flash) v -= ny > 0.2 ? 0.22 : 0.06;
          out[i] = sample(rRed, clamp(v, 0.06, 1), x, y, 0.4);
        }
      }
    }
    // Bold crisp white X mark with crimson drop shadow
    for (let y = 46; y <= 116; y++) {
      for (let x = 48; x <= 116; x++) {
        const d1 = sdSeg(x, y, cx - 23, cy - 23, cx + 23, cy + 23);
        const d2 = sdSeg(x, y, cx + 23, cy - 23, cx - 23, cy + 23);
        const d = d1 < d2 ? d1 : d2;
        const ds1 = sdSeg(x, y - 5.5, cx - 23, cy - 23, cx + 23, cy + 23);
        const ds2 = sdSeg(x, y - 5.5, cx + 23, cy - 23, cx - 23, cy + 23);
        if (d <= 7.8) out[y * S + x] = white;
        else if (ds1 <= 7.8 || ds2 <= 7.8) out[y * S + x] = rRed[1];
      }
    }
    return out;
  }
  const normalBuf = bakeBadge(false);
  const flashBuf = bakeBadge(true);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    let sx = 0, flash = false;
    if (u >= 0.18 && u < 0.42) {
      const k = Math.floor((u - 0.18) * 48);
      sx = (k % 2 === 0 ? 5 : -5);
      flash = u >= 0.22 && u < 0.36;
    }
    const src = flash ? flashBuf : normalBuf;
    buf.fill(0);
    for (let y = 16; y < 148; y++) {
      const row = y * S;
      for (let x = 18; x < 146; x++) {
        const tx = x + sx;
        if (tx >= 2 && tx < S - 2) buf[row + tx] = src[row + x];
      }
    }
    if (flash) {
      for (let k = 0; k < 10; k++) {
        buf[(58 + k) * S + (14 + k)] = rRed[7];
        buf[(58 + k) * S + (150 - k)] = rRed[7];
      }
      for (const [px, py] of [[15, 82], [149, 82]]) {
        buf[py * S + px] = white;
        buf[(py - 1) * S + px] = rRed[8]; buf[(py + 1) * S + px] = rRed[8];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ci_red_fail_hi;
},
function(){
const hot_reload_hi = (() => {
  // ホットリロード 12fps・48コマ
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
  function ptInPoly(x, y, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  const rRed = makeRamp([[104,18,18],[158,32,26],[234,64,36],[255,126,48],[255,198,96],[255,242,188]], 10);
  const rOrg = makeRamp([[136,44,12],[196,86,22],[252,146,38],[255,204,88],[255,244,190]], 9);
  const rGold = makeRamp([[134,68,12],[204,126,20],[255,208,38],[255,244,128],[255,255,240]], 9);
  const outD = pack(34, 18, 28), white = pack(255, 255, 255);

  const cx = 82, cy = 82, rIn = 40, rOut = 56;
  const boltPts = [[87, 43], [56, 87], [77, 87], [69, 121], [108, 72], [85, 72]];
  const boltMask = new Uint8Array(S * S);
  const boltBuf = new Uint32Array(S * S);
  const boltFlash = new Uint32Array(S * S);
  for (let y = 40; y <= 125; y++) {
    for (let x = 52; x <= 112; x++) {
      if (!ptInPoly(x, y, boltPts)) continue;
      const i = y * S + x;
      boltMask[i] = 1;
      let v = 0.88 - (y - 43) / 78 * 0.42 - (x - 56) / 60 * 0.14;
      if (x < 78 && y < 86) v += 0.14;
      boltBuf[i] = sample(rGold, clamp(v, 0.12, 1), x, y, 0.35);
      boltFlash[i] = Math.hypot(x - 82, y - 82) < 26 ? white : rGold[7];
    }
  }
  const tmpM = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    buf.fill(0);
    tmpM.fill(0);

    const rot = u * Math.PI * 2;
    const flash = u >= 0.44 && u < 0.60;

    // Two rotating curved circular arrows
    for (let k = 0; k < 2; k++) {
      const a0 = rot + k * Math.PI + 0.16;
      const a1 = a0 + 2.15;
      const ramp = k === 0 ? rRed : rOrg;
      const tipX = cx + Math.cos(a1 + 0.28) * 48, tipY = cy + Math.sin(a1 + 0.28) * 48;
      const inX = cx + Math.cos(a1 - 0.08) * 31, inY = cy + Math.sin(a1 - 0.08) * 31;
      const outX = cx + Math.cos(a1 - 0.08) * 64, outY = cy + Math.sin(a1 - 0.08) * 64;
      const triMinX = Math.min(tipX, inX, outX) - 1, triMaxX = Math.max(tipX, inX, outX) + 1;
      const triMinY = Math.min(tipY, inY, outY) - 1, triMaxY = Math.max(tipY, inY, outY) + 1;

      for (let y = 14; y <= 150; y++) {
        const dy = y - cy;
        const dy2 = dy * dy;
        for (let x = 14; x <= 150; x++) {
          const dx = x - cx;
          const d2 = dx * dx + dy2;
          if (d2 > 4356 || d2 < 841) continue;
          const d = Math.sqrt(d2);
          let hit = false;
          if (d >= rIn && d <= rOut) {
            let a = Math.atan2(dy, dx) - a0;
            if (a < 0) a += 6.2831853;
            if (a < 0) a += 6.2831853;
            if (a <= 2.15) hit = true;
          }
          if (!hit && x >= triMinX && x <= triMaxX && y >= triMinY && y <= triMaxY) {
            if (sdTri(x, y, tipX, tipY, inX, inY, outX, outY) <= 0) hit = true;
          }
          if (!hit) continue;
          const i = y * S + x;
          tmpM[i] = 1;
          let v = 0.72 - (dy / 56) * 0.24;
          if (d > rOut - 4.5) v += 0.22;
          if (d < rIn + 3.5) v -= 0.24;
          buf[i] = sample(ramp, clamp(v, 0.08, 1), x, y, 0.38);
        }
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

    // Center sharp yellow lightning bolt
    const bSrc = flash ? boltFlash : boltBuf;
    for (let y = 40; y <= 125; y++) {
      const r = y * S;
      for (let x = 52; x <= 112; x++) {
        const i = r + x;
        if (!boltMask[i]) continue;
        buf[i] = bSrc[i];
        if (!boltMask[i - 1]) buf[i - 1] = outD;
        if (!boltMask[i + 1]) buf[i + 1] = outD;
        if (!boltMask[i - S]) buf[i - S] = outD;
        if (!boltMask[i + S]) buf[i + S] = outD;
      }
    }
    if (flash) {
      for (let k = -10; k <= 10; k++) {
        buf[82 * S + 82 + k] = Math.abs(k) <= 2 ? white : rGold[7];
        buf[(82 + k) * S + 82] = Math.abs(k) <= 2 ? white : rGold[7];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hot_reload_hi;
}
]);
