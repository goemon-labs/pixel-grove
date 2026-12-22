window.pixelBatch("3901-hi",[
function(){
const ai_image_gen_hi = (() => {
  // AI画像生成 12fps・48コマ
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
  function sample(ramp, v, x, y, dith = 0.45) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dith;
    const idx = clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1);
    return ramp[idx];
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function sdRRect(px, py, cx, cy, hw, hh, r) {
    const qx = Math.abs(px - cx) - hw + r;
    const qy = Math.abs(py - cy) - hh + r;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  function star4Dist(px, py, cx, cy, r) {
    const ax = Math.abs(px - cx) / r, ay = Math.abs(py - cy) / r;
    if (ax > 1.05 || ay > 1.05) return 5;
    return (Math.pow(ax, 0.56) + Math.pow(ay, 0.56) - 1.0) * r * 0.65;
  }
  function darkenCol(c, f) {
    const r = ((c & 255) * f * 0.90) | 0;
    const g = (((c >>> 8) & 255) * f * 0.92) | 0;
    const b = (((c >>> 16) & 255) * f * 1.04) | 0;
    return pack(r, g, b);
  }

  // Chromatic ramps (10-12 discrete tones each)
  const rFrame = makeRamp([[98,116,154],[136,154,190],[176,192,222],[210,222,242],[232,240,252],[247,250,255],[255,255,255]], 10);
  const rSky = makeRamp([[34,126,226],[54,152,242],[86,184,252],[134,212,255],[182,232,255],[220,245,255]], 10);
  const rMtnNear = makeRamp([[14,48,128],[22,72,166],[36,104,206],[62,138,232],[104,174,246],[164,212,255],[224,242,255],[255,255,255]], 11);
  const rMtnFar = makeRamp([[16,58,144],[28,88,186],[52,126,220],[92,164,242],[152,206,252],[216,238,255]], 9);
  const rSun = makeRamp([[214,116,18],[242,158,28],[255,198,54],[255,228,108],[255,248,184],[255,255,238]], 9);
  const rGray = makeRamp([[52,66,98],[76,92,128],[108,124,160],[146,162,194],[184,198,224],[216,226,242]], 9);
  const rGold = makeRamp([[118,52,12],[174,88,16],[222,134,24],[248,178,38],[255,212,72],[255,238,142],[255,252,216],[255,255,250]], 11);
  const outFrameD = pack(26, 26, 52), outFrameM = pack(48, 54, 92), outFrameL = pack(78, 92, 138);
  const outGoldD = pack(66, 28, 12), outGoldM = pack(112, 52, 14), outGoldL = pack(158, 86, 24);
  const white = pack(255, 255, 255), recessCol = pack(46, 62, 102);

  // Frame layout centered with generous room for star upper-right
  const fx = 76, fy = 88, hw = 61, hh = 53, fr = 15;
  const vx0 = fx - hw + 11, vx1 = fx + hw - 11;
  const vy0 = fy - hh + 11, vy1 = fy + hh - 13;
  const vcx = (vx0 + vx1) * 0.5, vcy = (vy0 + vy1) * 0.5;
  const vhw = (vx1 - vx0) * 0.5, vhh = (vy1 - vy0) * 0.5;

  // Precompute frame shell + inner recess + landscape (lit & sketch buffers)
  const frameBase = new Uint32Array(S * S);
  const frameMask = new Uint8Array(S * S);
  const landLit = new Uint32Array(S * S);
  const landSketch = new Uint32Array(S * S);
  const viewMask = new Uint8Array(S * S);

  for (let y = 10; y < S - 8; y++) {
    for (let x = 8; x < S - 10; x++) {
      const i = y * S + x;
      const d = sdRRect(x, y, fx, fy, hw, hh, fr);
      if (d > 0) continue;
      frameMask[i] = 1;
      const dx = sdRRect(x + 1, y, fx, fy, hw, hh, fr) - d;
      const dy = sdRRect(x, y + 1, fx, fy, hw, hh, fr) - d;
      const edge = -d;
      const thickBot = (y > fy + hh - 8);
      // 3D beveled ceramic-white frame
      let v = 0.72;
      if (thickBot) {
        v = 0.14 + (fy + hh - y) * 0.032;
        if (x > fx + 20) v -= 0.08;
      } else if (edge < 5.2) {
        const len = Math.hypot(dx, dy) || 1;
        const nx = dx / len, ny = dy / len;
        const bevel = clamp(1 - edge / 5.2, 0, 1);
        v = 0.72 + (-nx * 0.25 - ny * 0.42) * bevel * 0.72;
      } else {
        v = 0.74 - (x - fx) * 0.0018 - (y - fy) * 0.0032;
        // Subtle chamfer grain
        v += (hash2(x, y) - 0.5) * 0.035;
      }
      // Glossy top lip highlight
      if (y <= fy - hh + 4 && x > fx - hw + 14 && x < fx + hw - 16) v = 0.98;
      // Thin shadow groove around inner viewport
      const vd = sdRRect(x, y, vcx, vcy, vhw + 2.8, vhh + 2.8, 10);
      if (vd <= 0) {
        const iv = sdRRect(x, y, vcx, vcy, vhw, vhh, 8);
        if (iv > 0) {
          // Inner frame bevel wall: upper wall shadowed, lower wall catches top light
          const nyd = sdRRect(x, y + 1, vcx, vcy, vhw, vhh, 8) - iv;
          const nxd = sdRRect(x + 1, y, vcx, vcy, vhw, vhh, 8) - iv;
          let bv = nyd < -0.25 ? 0.18 : nyd > 0.25 ? 0.85 : nxd > 0.25 ? 0.62 : 0.26;
          frameBase[i] = iv < 1.2 && nyd < 0 ? recessCol : sample(rFrame, bv, x, y, 0.35);
          continue;
        }
        viewMask[i] = 1;
        // Compute landscape lit & sketch pixels
        const lx = (x - vx0) / (vx1 - vx0);
        const ly = (y - vy0) / (vy1 - vy0);
        const farPeak = 0.69 - Math.max(0, 0.42 - Math.abs(lx - 0.73) * 1.12);
        const farPeak2 = 0.76 - Math.max(0, 0.24 - Math.abs(lx - 0.14) * 1.05);
        const farH = Math.min(farPeak, farPeak2);
        const nearH = 0.82 - Math.max(0, 0.56 - Math.abs(lx - 0.38) * 1.04) - Math.sin(lx * 17) * 0.008;
        const sunD = Math.hypot((x - (vx0 + (vx1 - vx0) * 0.77)), (y - (vy0 + (vy1 - vy0) * 0.25)));
        const n = hash2(x, y);
        const cloud = Math.sin(lx * 8.5 + 1.2) * 0.04 + Math.sin(lx * 19.0) * 0.015;
        const cloudBand = Math.abs(ly - (0.36 + cloud));

        // Lit version
        let lc;
        if (ly >= nearH) {
          const ridge = lx <= 0.38;
          const depth = clamp((ly - nearH) / 0.45, 0, 1);
          const snowLine = 0.17 + Math.sin(lx * 38) * 0.025 + Math.cos(lx * 21) * 0.018;
          if (ly - nearH < snowLine && Math.abs(lx - 0.38) < 0.24) {
            lc = sample(rMtnNear, ridge ? 0.94 - (ly - nearH) * 0.6 : 0.66 - depth * 0.4, x, y, 0.45);
          } else {
            let mv = ridge ? (0.62 - depth * 0.26 + (n - 0.5) * 0.06) : (0.30 - depth * 0.22 + (n - 0.5) * 0.06);
            if (Math.abs(lx - 0.38) < 0.025) mv += ridge ? 0.08 : -0.06;
            if (ly - nearH < 0.025 && ridge) mv += 0.16;
            lc = sample(rMtnNear, clamp(mv, 0, 1), x, y, 0.55);
          }
          // Soft bottom mist inside viewport
          if (ly > 0.91) lc = sample(rMtnNear, 0.08 + (1 - ly) * 2.2, x, y, 0.3);
        } else if (ly >= farH) {
          const isRightPeak = farPeak <= farPeak2;
          const peakX = isRightPeak ? 0.73 : 0.14;
          const ridge = lx <= peakX;
          const depth = clamp((ly - farH) / 0.32, 0, 1);
          let mv = ridge ? 0.56 - depth * 0.18 : 0.28 - depth * 0.16;
          if (isRightPeak && ly - farH < 0.095) mv = ridge ? 0.90 : 0.62;
          if (isRightPeak && sunD < 26) mv += 0.12 * (1 - sunD / 26);
          lc = sample(rMtnFar, clamp(mv + (n - 0.5) * 0.04, 0, 1), x, y, 0.5);
        } else if (sunD <= 11.5) {
          const sv = clamp(1.05 - sunD / 13.5, 0.2, 1.0);
          lc = sample(rSun, sv, x, y, 0.4);
        } else {
          let sv = clamp(0.14 + ly * 0.92, 0, 1);
          if (sunD <= 19.5) {
            const halo = 1 - (sunD - 11.5) / 8;
            if ((BAYER[((y & 3) << 2) | (x & 3)] / 16) < halo * 0.65) {
              lc = sample(rSun, 0.34 + halo * 0.28, x, y, 0.3);
            } else {
              lc = sample(rSky, sv, x, y, 0.55);
            }
          } else {
            if (cloudBand < 0.042 && lx < 0.58 && ly > 0.25 && ly < 0.44) sv += 0.26;
            lc = sample(rSky, clamp(sv, 0, 1), x, y, 0.55);
          }
        }
        // Subtle diagonal glass gleam across upper-left corner of picture
        const diag = (x - vx0) + (y - vy0) * 1.15;
        if ((diag > 12 && diag < 19) || (diag > 24 && diag < 26.5)) {
          if (y < vy0 + 28 && x < vx0 + 36) lc = sample(rFrame, 0.95, x, y, 0.2);
        }
        // Subtle AO darkening at top & left inside viewport
        if (y < vy0 + 3.5) lc = darkenCol(lc, 0.80);
        else if (x < vx0 + 2.5) lc = darkenCol(lc, 0.86);
        landLit[i] = lc;

        // Sketch/unrendered blueprint version
        let gc;
        if (ly >= nearH) {
          gc = sample(rGray, lx <= 0.38 ? 0.48 - (ly - nearH) * 0.3 : 0.24 - (ly - nearH) * 0.2, x, y, 0.5);
          if (Math.abs(ly - nearH) < 0.022) gc = sample(rGray, 0.14, x, y, 0.2);
        } else if (ly >= farH) {
          gc = sample(rGray, 0.36, x, y, 0.45);
          if (Math.abs(ly - farH) < 0.018) gc = sample(rGray, 0.18, x, y, 0.2);
        } else if (sunD <= 11.2) {
          gc = sample(rGray, sunD > 9.4 ? 0.52 : 0.72, x, y, 0.3);
        } else {
          const grid = ((x % 8) === 0 || (y % 8) === 0) ? 0.68 : 0.86;
          gc = sample(rGray, grid + (n - 0.5) * 0.04, x, y, 0.35);
        }
        landSketch[i] = gc;
        frameBase[i] = lc;
      } else {
        frameBase[i] = sample(rFrame, clamp(v, 0, 1), x, y, 0.5);
      }
    }
  }
  // Bake frame outline
  const frameOut = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (frameMask[i]) { frameOut[i] = frameBase[i]; continue; }
      if (frameMask[i - 1] || frameMask[i + 1] || frameMask[i - S] || frameMask[i + S]) {
        frameOut[i] = (y > fy + hh - 6 || x > fx + hw - 6) ? outFrameD : (y < fy - hh + 6) ? outFrameL : outFrameM;
      }
    }
  }
  for (let y = 2; y < S - 2; y++) {
    for (let x = 2; x < S - 2; x++) {
      const i = y * S + x;
      if (!frameOut[i] && y > fy + 26 && frameMask[i - S] && !frameMask[i + S]) frameOut[i] = outFrameD;
    }
  }

  function drawStar(cx, cy, r, _w, sparklePhase) {
    const pad = Math.ceil(r + 5);
    const x0 = Math.max(4, Math.floor(cx - pad)), x1 = Math.min(S - 5, Math.ceil(cx + pad));
    const y0 = Math.max(4, Math.floor(cy - pad)), y1 = Math.min(S - 5, Math.ceil(cy + pad));
    const sBuf = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = star4Dist(x, y, cx, cy, r);
        const i = y * S + x;
        if (d > 0 && d < 5.0) {
          const sx = x + 3, sy = y + 4;
          if (sx < S - 2 && sy < S - 2 && frameMask[sy * S + sx]) {
            const si = sy * S + sx;
            buf[si] = darkenCol(buf[si], 0.72);
          }
        }
        if (d <= 0) {
          const ax = (x - cx) / r, ay = (y - cy) / r;
          const dist = Math.hypot(ax, ay);
          let v = 0.96 - dist * 0.52 - (ax * 0.14 + ay * 0.22);
          if (Math.abs(ax) < 0.08 || Math.abs(ay) < 0.08) v += 0.16;
          if (dist < 0.26) v = 1.0;
          if (ax > 0.05 && ay > 0.05) v -= 0.16;
          buf[i] = sample(rGold, clamp(v, 0.08, 1), x, y, 0.35);
          sBuf.push(i);
        }
      }
    }
    for (let k = 0; k < sBuf.length; k++) {
      const i = sBuf[k];
      const x = i % S, y = (i / S) | 0;
      const nb = [i - 1, i + 1, i - S, i + S];
      for (let m = 0; m < 4; m++) {
        const ni = nb[m];
        if (ni >= 0 && ni < S * S && star4Dist(ni % S, (ni / S) | 0, cx, cy, r) > 0) {
          buf[ni] = (y > cy + 2 || x > cx + 2) ? outGoldD : (y < cy - 3 ? outGoldL : outGoldM);
        }
      }
    }
    // Tiny diamond companion glints
    const pts = sparklePhase
      ? [[cx - r * 0.95, cy - r * 0.42, 3.2], [cx + r * 0.72, cy + r * 0.58, 2.5]]
      : [[cx - r * 0.85, cy + r * 0.52, 2.8], [cx + r * 0.82, cy - r * 0.48, 2.6]];
    for (const [px, py, pr] of pts) {
      const ix = Math.round(px), iy = Math.round(py), ir = Math.round(pr);
      if (ix - ir < 3 || ix + ir >= S - 3 || iy - ir < 3 || iy + ir >= S - 3) continue;
      for (let k = -ir; k <= ir; k++) {
        buf[iy * S + ix + k] = Math.abs(k) <= 1 ? white : rGold[6];
        buf[(iy + k) * S + ix] = Math.abs(k) <= 1 ? white : rGold[6];
      }
      buf[iy * S + ix] = white;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    buf.set(frameOut);

    let reveal = 1.0, sx = 127, sy = 36, sr = 18;
    if (u < 0.25) {
      reveal = 1.0; sx = 127; sy = 36;
      sr = 17 + (Math.floor(t / 3) % 2) * 2.5;
    } else if (u < 0.45) {
      const k = (u - 0.25) / 0.20;
      reveal = 1.0 - ease(k);
      sx = 127; sy = 36 + Math.sin(k * Math.PI) * 5;
      sr = 16;
    } else if (u < 0.78) {
      const k = ease((u - 0.45) / 0.33);
      reveal = k;
      sx = 129 - k * 63; sy = 34 + k * 48;
      sr = 17 + Math.sin(k * Math.PI) * 7;
    } else {
      const k = (u - 0.78) / 0.22;
      reveal = 1.0;
      sx = 66 + k * 61; sy = 82 - k * 46;
      sr = 17 + (Math.floor(t / 3) % 2) * 2;
    }

    // Apply reveal sweep inside viewport
    if (reveal < 0.999) {
      const revX = Math.round(vx0 + reveal * (vx1 - vx0));
      for (let y = vy0; y <= vy1; y++) {
        const row = y * S;
        for (let x = revX + 1; x <= vx1; x++) {
          const i = row + x;
          if (viewMask[i]) buf[i] = landSketch[i];
        }
        if (reveal > 0.02 && reveal < 0.98) {
          for (let dx = -3; dx <= 2; dx++) {
            const xx = revX + dx;
            if (xx < vx0 || xx > vx1) continue;
            const i = row + xx;
            if (!viewMask[i]) continue;
            if (dx >= -1 && dx <= 0) buf[i] = white;
            else if (dx === -2 || dx === 1) buf[i] = ((xOr(xx, y)) & 1) ? rGold[7] : rSky[9];
            else buf[i] = sample(rSky, 0.88, xx, y, 0.3);
          }
        }
      }
    }
    function xOr(a, b) { return a + b; }

    drawStar(sx, sy, sr, sr * 0.36, (Math.floor(t / 3) % 2) === 1);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ai_image_gen_hi;
},
function(){
const ai_code_assist_hi = (() => {
  // AIコード補完 12fps・48コマ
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
  function sdRRect(px, py, cx, cy, hw, hh, r) {
    const qx = Math.abs(px - cx) - hw + r, qy = Math.abs(py - cy) - hh + r;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  function star4Dist(px, py, cx, cy, r) {
    const ax = Math.abs(px - cx) / r, ay = Math.abs(py - cy) / r;
    if (ax > 1.05 || ay > 1.05) return 5;
    return (Math.pow(ax, 0.56) + Math.pow(ay, 0.56) - 1.0) * r * 0.65;
  }
  function darkenCol(c, f) {
    return pack(((c & 255) * f * 0.90) | 0, (((c >>> 8) & 255) * f * 0.92) | 0, (((c >>> 16) & 255) * f * 1.04) | 0);
  }

  const rNavy = makeRamp([[16,22,48],[24,34,68],[34,48,92],[50,70,124],[74,100,160],[112,140,196]], 10);
  const rHdr = makeRamp([[28,40,78],[44,62,110],[66,90,146],[96,124,180],[136,166,216]], 8);
  const rBlue = makeRamp([[18,62,148],[28,96,200],[48,138,240],[92,184,255],[162,222,255],[224,248,255]], 10);
  const rCyan = makeRamp([[54,144,194],[96,192,232],[148,224,250],[198,244,255],[242,253,255],[255,255,255]], 9);
  const rGold = makeRamp([[124,54,12],[184,96,18],[232,148,28],[255,194,48],[255,226,104],[255,248,194],[255,255,250]], 10);
  const rRed = makeRamp([[132,34,48],[204,64,80],[246,112,126],[255,192,198]], 6);
  const rAmb = makeRamp([[142,88,16],[222,158,32],[255,212,68],[255,244,174]], 6);
  const rGrn = makeRamp([[20,104,68],[42,168,112],[96,226,164],[198,252,224]], 6);
  const outNavyD = pack(14, 14, 30), outNavyM = pack(24, 28, 56), outNavyL = pack(48, 60, 102);
  const outGoldD = pack(74, 32, 12), outGoldL = pack(162, 88, 22);
  const white = pack(255, 255, 255);

  const px = 76, py = 90, hw = 58, hh = 49, rr = 14;
  const baseOut = new Uint32Array(S * S);
  const baseMask = new Uint8Array(S * S);

  function paintBar(bufDst, x0, y0, w, h, r, ramp, vShift) {
    const cx = x0 + w * 0.5, cy = y0 + h * 0.5;
    for (let y = y0; y <= y0 + h; y++) {
      for (let x = x0; x <= x0 + w; x++) {
        const d = sdRRect(x, y, cx, cy, w * 0.5, h * 0.5, r);
        if (d > 0) continue;
        const tY = (y - y0) / h;
        let v = 0.88 - tY * 0.62 + vShift;
        if (d > -1.8 && tY < 0.45) v += 0.22;
        if (d > -1.8 && tY > 0.65) v -= 0.18;
        bufDst[y * S + x] = sample(ramp, clamp(v, 0, 1), x, y, 0.42);
      }
    }
  }
  function paintDot(cx, cy, r, ramp) {
    const x0 = Math.floor(cx - r), x1 = Math.ceil(cx + r);
    const y0 = Math.floor(cy - r), y1 = Math.ceil(cy + r);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / r, dy = (y - cy) / r;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1) continue;
        const nz = Math.sqrt(1 - d2);
        const l = clamp(0.32 + nz * 0.42 - dx * 0.26 - dy * 0.34, 0, 1);
        const spec = Math.hypot(dx + 0.34, dy + 0.36) < 0.28 ? 0.98 : l;
        buf[y * S + x] = sample(ramp, spec, x, y, 0.35);
      }
    }
  }

  for (let y = 26; y < S - 10; y++) {
    for (let x = 8; x < S - 10; x++) {
      const i = y * S + x;
      const d = sdRRect(x, y, px, py, hw, hh, rr);
      if (d > 0) continue;
      baseMask[i] = 1;
      const n = (hash2(x, y) - 0.5) * 0.03;
      const hy0 = py - hh, hdrBot = hy0 + 22;
      if (y <= hdrBot) {
        let v = 0.62 - (y - hy0) / 22 * 0.30 + n;
        if (y <= hy0 + 2) v = 0.92;
        if (y >= hdrBot - 1) v = 0.06;
        baseOut[i] = sample(rHdr, clamp(v, 0, 1), x, y, 0.45);
      } else {
        const thickBot = y > py + hh - 6;
        let v = thickBot ? 0.12 + (py + hh - y) * 0.035 : 0.42 - (y - hdrBot) / 80 * 0.24 + (px - x) * 0.0012 + n;
        if (d > -4 && !thickBot) {
          const dx = sdRRect(x + 1, y, px, py, hw, hh, rr) - d;
          const dy = sdRRect(x, y + 1, px, py, hw, hh, rr) - d;
          v += (-dx * 0.18 - dy * 0.22);
        }
        baseOut[i] = sample(rNavy, clamp(v, 0, 1), x, y, 0.5);
      }
    }
  }
  // Bake chrome header dots & subtle gutter markers + 2 solid blue bars
  const prevBuf = buf.slice();
  buf.set(baseOut);
  paintDot(px - hw + 17, py - hh + 11, 3.6, rRed);
  paintDot(px - hw + 29, py - hh + 11, 3.6, rAmb);
  paintDot(px - hw + 41, py - hh + 11, 3.6, rGrn);
  // Subtle line gutter marks
  for (const gy of [77, 96, 115]) {
    paintBar(buf, 31, gy, 8, 9, 2, rHdr, -0.18);
  }
  // Bar 1 & Bar 2 (solid beveled blue)
  paintBar(buf, 46, 74, 67, 13, 5, rBlue, 0.04);
  paintBar(buf, 46, 93, 51, 13, 5, rBlue, 0.04);
  // Inner crisp shadow lines underneath bars
  for (const [bx, by, bw] of [[46, 87, 67], [46, 106, 51]]) {
    for (let x = bx + 2; x < bx + bw - 2; x++) {
      buf[(by + 1) * S + x] = darkenCol(buf[(by + 1) * S + x], 0.65);
    }
  }
  baseOut.set(buf);
  buf.set(prevBuf);

  // Chromatic panel outline
  const panelOut = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (baseMask[i]) { panelOut[i] = baseOut[i]; continue; }
      if (baseMask[i - 1] || baseMask[i + 1] || baseMask[i - S] || baseMask[i + S]) {
        panelOut[i] = (y > py + hh - 8 || x > px + hw - 8) ? outNavyD : (y < py - hh + 6) ? outNavyL : outNavyM;
      }
    }
  }
  for (let y = 2; y < S - 2; y++) {
    for (let x = 2; x < S - 2; x++) {
      const i = y * S + x;
      if (!panelOut[i] && y > py + 28 && baseMask[i - S] && !baseMask[i + S]) panelOut[i] = outNavyD;
    }
  }

  function drawStar(cx, cy, r, big) {
    const w = r * (big ? 0.36 : 0.31);
    const pad = Math.ceil(r + 6);
    const x0 = Math.max(4, Math.floor(cx - pad)), x1 = Math.min(S - 5, Math.ceil(cx + pad));
    const y0 = Math.max(4, Math.floor(cy - pad)), y1 = Math.min(S - 5, Math.ceil(cy + pad));
    const marked = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = star4Dist(x, y, cx, cy, r);
        const i = y * S + x;
        if (d > 0 && d < 6) {
          const si = (y + 4) * S + (x + 2);
          if (y + 4 < S - 2 && x + 2 < S - 2 && baseMask[si]) buf[si] = darkenCol(buf[si], 0.62);
        }
        if (d <= 0) {
          const ax = (x - cx) / r, ay = (y - cy) / r;
          const dist = Math.hypot(ax, ay);
          let v = 0.98 - dist * 0.56 - (ax * 0.14 + ay * 0.22);
          if (Math.abs(ax) < 0.10 || Math.abs(ay) < 0.10) v += 0.18;
          if (dist < 0.28) v = 1.0;
          buf[i] = sample(rGold, clamp(v, 0.1, 1), x, y, 0.35);
          marked.push(i);
        }
      }
    }
    for (let k = 0; k < marked.length; k++) {
      const i = marked[k];
      const x = i % S, y = (i / S) | 0;
      const nb = [i - 1, i + 1, i - S, i + S];
      for (let m = 0; m < 4; m++) {
        const ni = nb[m];
        if (star4Dist(ni % S, (ni / S) | 0, cx, cy, r) > 0) {
          buf[ni] = (y > cy + 2 || x > cx + 2) ? outGoldD : outGoldL;
        }
      }
    }
    // Companion sparkles
    const sp = big ? [[-22, 18, 5], [14, 21, 3]] : [[-20, 16, 3]];
    for (const [ox, oy, sr] of sp) {
      const sx = Math.round(cx + ox), sy = Math.round(cy + oy);
      if (sx - sr < 4 || sx + sr >= S - 4 || sy - sr < 4 || sy + sr >= S - 4) continue;
      for (let k = -sr; k <= sr; k++) {
        buf[sy * S + sx + k] = Math.abs(k) <= 1 ? white : rGold[5];
        buf[(sy + k) * S + sx] = Math.abs(k) <= 1 ? white : rGold[5];
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    buf.set(panelOut);

    const confirmed = u >= 0.30 && u < 0.72;
    const flash = u >= 0.28 && u < 0.38;
    const starBig = (u >= 0.22 && u < 0.40) || (u >= 0.68 && u < 0.78);
    const sr = starBig ? 23 : 18;
    const sy = 42 + (t % 12 < 6 ? 0 : 2);

    // Predicted 3rd cyan bar
    const bx = 46, by = 112, bw = 72, bh = 13;
    if (confirmed) {
      paintBar(buf, bx, by, bw, bh, 5, rCyan, flash ? 0.48 : 0.08);
      // Specular sweep band
      for (let x = bx + 5; x < bx + 38; x++) {
        buf[(by + 2) * S + x] = white;
        buf[(by + 3) * S + x] = rCyan[7];
      }
      if (flash) {
        for (const [gx, gy] of [[bx + bw + 3, by - 3], [bx + bw + 5, by + 6], [bx - 4, by + 3]]) {
          buf[gy * S + gx] = white;
          buf[(gy - 1) * S + gx] = rCyan[7];
          buf[(gy + 1) * S + gx] = rCyan[7];
          buf[gy * S + gx - 1] = rCyan[7];
          buf[gy * S + gx + 1] = rCyan[7];
        }
      }
    } else {
      // Stippled / dashed translucent-look cyan ghost bar
      const cx = bx + bw * 0.5, cy = by + bh * 0.5;
      for (let y = by; y <= by + bh; y++) {
        for (let x = bx; x <= bx + bw; x++) {
          const d = sdRRect(x, y, cx, cy, bw * 0.5, bh * 0.5, 5);
          if (d > 0) continue;
          const border = d > -2.1;
          const dashOn = (((x - bx) >> 3) & 1) === 0;
          const checker = ((x + y) & 1) === 0;
          if ((border && dashOn) || (!border && checker)) {
            buf[y * S + x] = sample(rCyan, border ? 0.65 : 0.35, x, y, 0.25);
          }
        }
      }
      // Pulsing vertical white caret at tip
      if ((t % 6) < 3) {
        paintBar(buf, bx + bw + 4, by - 3, 4, bh + 6, 1, rCyan, 0.55);
      }
    }

    drawStar(126, sy, sr, starBig);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ai_code_assist_hi;
},
function(){
const ai_summarize_hi = (() => {
  // AI要約 12fps・48コマ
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
  function sdRRect(px, py, cx, cy, hw, hh, r) {
    const qx = Math.abs(px - cx) - hw + r, qy = Math.abs(py - cy) - hh + r;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  function sdSeg(px, py, ax, ay, bx, by) {
    const pax = px - ax, pay = py - ay, bax = bx - ax, bay = by - ay;
    const h = clamp((pax * bax + pay * bay) / (bax * bax + bay * bay || 1), 0, 1);
    return Math.hypot(pax - bax * h, pay - bay * h);
  }
  function star4Dist(px, py, cx, cy, r) {
    const ax = Math.abs(px - cx) / r, ay = Math.abs(py - cy) / r;
    if (ax > 1.05 || ay > 1.05) return 5;
    return (Math.pow(ax, 0.56) + Math.pow(ay, 0.56) - 1.0) * r * 0.65;
  }

  const rGray = makeRamp([[68,80,108],[102,116,146],[144,158,188],[188,202,226],[226,236,248],[250,253,255]], 10);
  const rBlue = makeRamp([[16,58,142],[24,90,192],[46,138,240],[98,188,255],[168,224,255],[232,250,255],[255,255,255]], 11);
  const rCyan = makeRamp([[28,118,224],[72,172,248],[134,218,255],[212,246,255],[255,255,255]], 8);
  const rGold = makeRamp([[232,164,34],[255,216,96],[255,248,206]], 4);
  const outD = pack(22, 22, 46), outM = pack(40, 50, 88), outL = pack(68, 86, 134);
  const outBlueD = pack(18, 42, 98), outBlueL = pack(46, 108, 198);
  const white = pack(255, 255, 255);

  function drawPill(x0, y0, w, h, r, ramp, shift, olD, olL) {
    const cx = x0 + w * 0.5, cy = y0 + h * 0.5;
    const marked = [];
    for (let y = y0; y <= y0 + h; y++) {
      for (let x = x0; x <= x0 + w; x++) {
        const d = sdRRect(x, y, cx, cy, w * 0.5, h * 0.5, r);
        if (d > 0) continue;
        const ty = (y - y0) / h;
        let v = 0.80 - ty * 0.62 + shift;
        if (d > -2.4 && ty < 0.42) v += 0.24;
        if (y >= y0 + h - 3) v -= 0.22;
        buf[y * S + x] = sample(ramp, clamp(v, 0, 1), x, y, 0.45);
        marked.push(y * S + x);
      }
    }
    for (let k = 0; k < marked.length; k++) {
      const i = marked[k];
      const y = (i / S) | 0;
      const nb = [i - 1, i + 1, i - S, i + S];
      for (let m = 0; m < 4; m++) {
        const ni = nb[m], nx = ni % S, ny = (ni / S) | 0;
        if (sdRRect(nx, ny, cx, cy, w * 0.5, h * 0.5, r) > 0) {
          buf[ni] = y > cy + 2 ? olD : (y < cy - 2 ? olL : outM);
        }
      }
    }
    // Crisp specular streak
    for (let x = x0 + 4; x < x0 + Math.min(w - 5, 26); x++) {
      buf[(y0 + 2) * S + x] = ramp[ramp.length - 1];
    }
  }
  function drawSphere(cx, cy, r, ramp, shift, olD) {
    const x0 = Math.floor(cx - r - 2), x1 = Math.ceil(cx + r + 2);
    const y0 = Math.floor(cy - r - 2), y1 = Math.ceil(cy + r + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d > r + 1.4) continue;
        if (d > r) { buf[y * S + x] = olD; continue; }
        const dx = (x - cx) / r, dy = (y - cy) / r;
        const nz = Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy));
        let v = 0.25 + nz * 0.45 - dx * 0.28 - dy * 0.34 + shift;
        if (Math.hypot(dx + 0.35, dy + 0.36) < 0.26) v = 1.0;
        buf[y * S + x] = sample(ramp, clamp(v, 0, 1), x, y, 0.38);
      }
    }
  }
  function drawPipe(ax, ay, bx, by, w, lit) {
    const x0 = Math.max(4, Math.floor(Math.min(ax, bx) - w - 2));
    const x1 = Math.min(S - 5, Math.ceil(Math.max(ax, bx) + w + 2));
    const y0 = Math.max(4, Math.floor(Math.min(ay, by) - w - 2));
    const y1 = Math.min(S - 5, Math.ceil(Math.max(ay, by) + w + 2));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = sdSeg(x, y, ax, ay, bx, by);
        if (d > w + 1.2) continue;
        if (d > w) {
          if (!buf[y * S + x]) buf[y * S + x] = outD;
          continue;
        }
        buf[y * S + x] = sample(rCyan, lit ? clamp(0.95 - d / w * 0.45, 0, 1) : clamp(0.56 - d / w * 0.38, 0, 1), x, y, 0.3);
      }
    }
  }

  // Static left 4 gray bars precomputed
  const leftBars = [[18, 34, 44], [18, 60, 41], [18, 86, 44], [18, 112, 37]];
  const starX = 80, starY = 82;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    buf.fill(0);

    const starGlow = u >= 0.14 && u < 0.44;
    const bar1Lit = u >= 0.34 && u < 0.68;
    const bar2Lit = u >= 0.50 && u < 0.84;

    // Converging conduit lines
    for (const [, by, bw] of leftBars) {
      drawPipe(18 + bw - 2, by + 8, starX - 2, starY, 1.8, starGlow);
    }
    drawPipe(starX + 4, starY, 102, 61, 2.0, bar1Lit);
    drawPipe(starX + 4, starY, 102, 103, 2.0, bar2Lit);

    // Traveling light particles from left bars into star
    if (u < 0.30) {
      const p = u / 0.30;
      for (const [, by, bw] of leftBars) {
        const px = 18 + bw + (starX - (18 + bw)) * p;
        const py = (by + 8) + (starY - (by + 8)) * p;
        drawSphere(px, py, 3.2, rCyan, 0.25, outBlueL);
      }
    }

    // Left 4 beveled gray document bars
    for (const [bx, by, bw] of leftBars) {
      drawPill(bx, by, bw, 16, 4, rGray, 0.0, outD, outL);
    }

    // Right 2 vivid blue summary bullet bars
    const s1 = bar1Lit ? 0.24 : 0.0;
    const s2 = bar2Lit ? 0.24 : 0.0;
    drawSphere(103, 61, 7.6, rBlue, s1, outBlueD);
    drawPill(115, 53, 31, 16, 4, rBlue, s1, outBlueD, outBlueL);
    drawSphere(103, 103, 7.6, rBlue, s2, outBlueD);
    drawPill(115, 95, 31, 16, 4, rBlue, s2, outBlueD, outBlueL);

    // Spark accents on lit right bullets
    if (bar1Lit) {
      for (const [sx, sy] of [[146, 48], [150, 61]]) {
        buf[sy * S + sx] = white;
        buf[(sy - 1) * S + sx] = rCyan[6]; buf[(sy + 1) * S + sx] = rCyan[6];
        buf[sy * S + sx - 1] = rCyan[6]; buf[sy * S + sx + 1] = rCyan[6];
      }
    }
    if (bar2Lit) {
      for (const [sx, sy] of [[146, 90], [150, 103]]) {
        buf[sy * S + sx] = white;
        buf[(sy - 1) * S + sx] = rCyan[6]; buf[(sy + 1) * S + sx] = rCyan[6];
        buf[sy * S + sx - 1] = rCyan[6]; buf[sy * S + sx + 1] = rCyan[6];
      }
    }

    // Center glowing blue 4-point star
    const sr = starGlow ? 27 : 22;
    const pad = Math.ceil(sr + 3);
    const marked = [];
    for (let y = starY - pad; y <= starY + pad; y++) {
      for (let x = starX - pad; x <= starX + pad; x++) {
        const d = star4Dist(x, y, starX, starY, sr);
        if (d > 0) continue;
        const ax = (x - starX) / sr, ay = (y - starY) / sr;
        const dist = Math.hypot(ax, ay);
        let v = (starGlow ? 1.0 : 0.86) - dist * 0.52 - (ax * 0.14 + ay * 0.18);
        if (Math.abs(ax) < 0.08 || Math.abs(ay) < 0.08) v += 0.22;
        if (dist < 0.26) v = 1.0;
        buf[y * S + x] = sample(rBlue, clamp(v, 0.1, 1), x, y, 0.35);
        marked.push(y * S + x);
      }
    }
    for (let k = 0; k < marked.length; k++) {
      const i = marked[k];
      const x = i % S, y = (i / S) | 0;
      const nb = [i - 1, i + 1, i - S, i + S];
      for (let m = 0; m < 4; m++) {
        const ni = nb[m];
        if (star4Dist(ni % S, (ni / S) | 0, starX, starY, sr) > 0) {
          buf[ni] = (y > starY + 2 || x > starX + 2) ? outBlueD : outBlueL;
        }
      }
    }
    if (starGlow) {
      for (const [gx, gy] of [[starX - 18, starY - 18], [starX + 18, starY - 18], [starX - 18, starY + 18]]) {
        buf[gy * S + gx] = white;
        buf[(gy - 1) * S + gx] = rCyan[6]; buf[(gy + 1) * S + gx] = rCyan[6];
        buf[gy * S + gx - 1] = rCyan[6]; buf[gy * S + gx + 1] = rCyan[6];
      }
      const gx = starX + 19, gy = starY + 19;
      for (let k = -3; k <= 3; k++) {
        buf[gy * S + gx + k] = Math.abs(k) <= 1 ? white : rGold[1];
        buf[(gy + k) * S + gx] = Math.abs(k) <= 1 ? white : rGold[1];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ai_summarize_hi;
},
function(){
const ai_translate_hi = (() => {
  // AI翻訳切替 12fps・48コマ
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
  function darkenCol(c, f) {
    return pack(((c & 255) * f * 0.90) | 0, (((c >>> 8) & 255) * f * 0.92) | 0, (((c >>> 16) & 255) * f * 1.04) | 0);
  }

  const rBlue = makeRamp([[16,52,136],[24,84,190],[46,134,242],[96,184,255],[162,222,255],[226,246,255]], 10);
  const rOrange = makeRamp([[136,44,12],[184,74,18],[236,118,30],[255,168,68],[255,212,134],[255,242,208]], 10);
  const rGold = makeRamp([[134,62,14],[198,116,20],[248,186,42],[255,228,108],[255,250,204],[255,255,252]], 9);
  const outBlueD = pack(20, 26, 62), outBlueL = pack(42, 92, 178);
  const outOrgD = pack(66, 26, 16), outOrgL = pack(162, 74, 24);
  const outGoldD = pack(86, 38, 12), outGoldL = pack(172, 102, 24);
  const white = pack(255, 255, 255);

  const tmpMask = new Uint8Array(S * S);
  function drawBubble(cx, cy, ramp, olD, olL, tailLeft) {
    const hw = 28, hh = 21, rr = 12;
    const tx = tailLeft ? cx - 15 : cx + 15;
    const dir = tailLeft ? -1 : 1;
    const x0 = Math.max(4, Math.floor(cx - hw - 10)), x1 = Math.min(S - 5, Math.ceil(cx + hw + 10));
    const y0 = Math.max(4, Math.floor(cy - hh - 4)), y1 = Math.min(S - 5, Math.ceil(cy + hh + 12));
    for (let y = y0 - 1; y <= y1 + 1; y++) tmpMask.fill(0, y * S + x0 - 1, y * S + x1 + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const db = sdRRect(x, y, cx, cy, hw, hh, rr);
        const dt = y > cy + 8 ? sdTri(x, y, tx, cy + 12, tx + dir * 11, cy + 28, tx - dir * 11, cy + 16) : 99;
        const d = db < dt ? db : dt;
        if (d > 0) continue;
        const i = y * S + x;
        tmpMask[i] = 1;
        const ty = (y - (cy - hh)) / (hh * 2 + 6);
        let v = 0.78 - ty * 0.56;
        if (d > -5.0) v += (y < cy ? 0.14 : -0.18) * (1 + d / 5.0);
        if (y > cy + hh - 6) v -= 0.18;
        buf[i] = sample(ramp, clamp(v, 0, 1), x, y, 0.42);
      }
    }
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (!tmpMask[i]) continue;
        const ol = (y > cy + 8 || x > cx + 10) ? olD : (y < cy - 8 ? olL : olD);
        if (!tmpMask[i - 1]) buf[i - 1] = ol;
        if (!tmpMask[i + 1]) buf[i + 1] = ol;
        if (!tmpMask[i - S]) buf[i - S] = ol;
        if (!tmpMask[i + S]) buf[i + S] = ol;
      }
    }
    const gy = Math.round(cy - hh + 3);
    for (let x = Math.round(cx - 17); x <= Math.round(cx - 3); x++) {
      buf[gy * S + x] = white;
      buf[(gy + 1) * S + x] = ramp[ramp.length - 1];
    }
    for (const [bx, by, bw] of [[cx - 15, cy - 8, 30], [cx - 15, cy + 2, 20]]) {
      const ix0 = Math.round(bx), iy0 = Math.round(by), ix1 = Math.round(bx + bw);
      for (let y = iy0; y < iy0 + 6; y++) {
        for (let x = ix0; x < ix1; x++) {
          if ((y === iy0 || y === iy0 + 5) && (x === ix0 || x === ix1 - 1)) continue;
          buf[y * S + x] = y < iy0 + 3 ? white : ramp[ramp.length - 1];
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    buf.fill(0);

    let ang = 0;
    if (u < 0.35) ang = ease(u / 0.35) * Math.PI;
    else if (u < 0.50) ang = Math.PI;
    else if (u < 0.85) ang = Math.PI + ease((u - 0.50) / 0.35) * Math.PI;

    const a1 = -Math.PI * 0.75 + ang;
    const a2 = Math.PI * 0.25 + ang;
    const cx1 = 82 + Math.cos(a1) * 37, cy1 = 80 + Math.sin(a1) * 34;
    const cx2 = 82 + Math.cos(a2) * 37, cy2 = 80 + Math.sin(a2) * 34;

    // Motion arc trails when swapping
    if ((u > 0.04 && u < 0.33) || (u > 0.52 && u < 0.82)) {
      for (let k = 0; k < 14; k++) {
        const s = k / 14;
        const p1 = a1 - 0.75 + s * 0.58;
        const p2 = a2 - 0.75 + s * 0.58;
        const x1 = Math.round(82 + Math.cos(p1) * 41), y1 = Math.round(80 + Math.sin(p1) * 38);
        const x2 = Math.round(82 + Math.cos(p2) * 41), y2 = Math.round(80 + Math.sin(p2) * 38);
        const r = s > 0.55 ? 2 : 1;
        for (let dy = -r; dy <= r; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            buf[(y1 + dy) * S + (x1 + dx)] = s > 0.5 ? rBlue[8] : rBlue[5];
            buf[(y2 + dy) * S + (x2 + dx)] = s > 0.5 ? rOrange[8] : rOrange[5];
          }
        }
      }
    }

    // Y-ordered bubbles
    if (cy1 <= cy2) {
      drawBubble(cx1, cy1, rBlue, outBlueD, outBlueL, true);
      drawBubble(cx2, cy2, rOrange, outOrgD, outOrgL, false);
    } else {
      drawBubble(cx2, cy2, rOrange, outOrgD, outOrgL, false);
      drawBubble(cx1, cy1, rBlue, outBlueD, outBlueL, true);
    }

    // Central golden 4-point star
    const pulse = (Math.floor(t / 4) % 2) === 1 || (u > 0.34 && u < 0.50);
    const sr = pulse ? 19 : 14.5;
    const scx = 82, scy = 80;
    for (let y = scy - 22; y <= scy + 22; y++) tmpMask.fill(0, y * S + scx - 22, y * S + scx + 23);
    for (let y = scy - 21; y <= scy + 21; y++) {
      for (let x = scx - 21; x <= scx + 21; x++) {
        const d = star4Dist(x, y, scx, scy, sr);
        if (d > 0 && d < 4.5) {
          const si = (y + 3) * S + (x + 2);
          if (buf[si]) buf[si] = darkenCol(buf[si], 0.65);
        }
        if (d <= 0) {
          const ax = (x - scx) / sr, ay = (y - scy) / sr;
          let v = 0.96 - Math.hypot(ax, ay) * 0.52 - (ax * 0.14 + ay * 0.18);
          if (Math.abs(ax) < 0.09 || Math.abs(ay) < 0.09) v += 0.2;
          buf[y * S + x] = sample(rGold, clamp(v, 0.1, 1), x, y, 0.35);
          tmpMask[y * S + x] = 1;
        }
      }
    }
    for (let y = scy - 21; y <= scy + 21; y++) {
      const r = y * S;
      for (let x = scx - 21; x <= scx + 21; x++) {
        const i = r + x;
        if (!tmpMask[i]) continue;
        const ol = (y > scy + 2 || x > scx + 2) ? outGoldD : outGoldL;
        if (!tmpMask[i - 1]) buf[i - 1] = ol;
        if (!tmpMask[i + 1]) buf[i + 1] = ol;
        if (!tmpMask[i - S]) buf[i - S] = ol;
        if (!tmpMask[i + S]) buf[i + S] = ol;
      }
    }
    if (pulse) {
      for (const [gx, gy] of [[scx - 14, scy - 13], [scx + 14, scy + 13]]) {
        buf[gy * S + gx] = white;
        buf[(gy - 1) * S + gx] = rGold[6]; buf[(gy + 1) * S + gx] = rGold[6];
        buf[gy * S + gx - 1] = rGold[6]; buf[gy * S + gx + 1] = rGold[6];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ai_translate_hi;
},
function(){
const vector_search_hi = (() => {
  // ベクトル検索 12fps・48コマ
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
    const r = (c & 255) * (1 - a) + r2 * a;
    const g = ((c >>> 8) & 255) * (1 - a) + g2 * a;
    const b = ((c >>> 16) & 255) * (1 - a) + b2 * a;
    return pack(r | 0, g | 0, b | 0);
  }

  const rPanel = makeRamp([[136,158,198],[174,194,228],[208,222,246],[232,240,254],[248,252,255],[255,255,255]], 9);
  const rBlue = makeRamp([[14,54,136],[24,90,192],[48,144,244],[112,202,255],[188,238,255],[255,255,255]], 10);
  const rGold = makeRamp([[96,58,14],[152,102,28],[204,152,48],[242,200,88],[255,236,154],[255,252,226]], 10);
  const rWood = makeRamp([[64,34,18],[108,62,30],[162,102,48],[214,154,88],[242,200,138]], 9);
  const rLens = makeRamp([[66,144,214],[108,188,244],[168,224,255],[218,246,255],[255,255,255]], 9);
  const outPanelD = pack(34, 42, 76), outPanelL = pack(98, 122, 168);
  const outGoldD = pack(58, 30, 14), outGoldL = pack(134, 86, 26);
  const gridDot = pack(172, 192, 226), white = pack(255, 255, 255);

  const pcx = 73, pcy = 72, phw = 54, phh = 52, pr = 17;
  const linked = [[46, 56], [85, 46], [71, 88]];
  const free = [[42, 102], [108, 41], [108, 86]];

  // Precompute panel background
  const panelOut = new Uint32Array(S * S);
  const panelMask = new Uint8Array(S * S);
  for (let y = 14; y < 130; y++) {
    for (let x = 14; x < 134; x++) {
      const i = y * S + x;
      const d = sdRRect(x, y, pcx, pcy, phw, phh, pr);
      if (d > 0) continue;
      panelMask[i] = 1;
      const edge = -d;
      let v = 0.78 - (y - (pcy - phh)) * 0.0028 - (x - (pcx - phw)) * 0.0012;
      if (y > pcy + phh - 6) v = 0.14 + (pcy + phh - y) * 0.04;
      else if (edge < 5) {
        const dx = sdRRect(x + 1, y, pcx, pcy, phw, phh, pr) - d;
        const dy = sdRRect(x, y + 1, pcx, pcy, phw, phh, pr) - d;
        v += (-dx * 0.24 - dy * 0.34) * (1 - edge / 5);
      }
      panelOut[i] = sample(rPanel, clamp(v, 0, 1), x, y, 0.45);
    }
  }
  // Subtle coordinate grid + dashed guide crosshairs
  for (let y = 30; y <= 114; y += 14) {
    for (let x = 28; x <= 118; x += 14) {
      if (panelMask[y * S + x]) {
        panelOut[y * S + x] = gridDot;
        panelOut[y * S + x + 1] = gridDot;
        panelOut[(y + 1) * S + x] = gridDot;
      }
    }
  }
  const panelFramed = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (panelMask[i]) { panelFramed[i] = panelOut[i]; continue; }
      if (panelMask[i - 1] || panelMask[i + 1] || panelMask[i - S] || panelMask[i + S]) {
        panelFramed[i] = (y > pcy + phh - 8 || x > pcx + phw - 8) ? outPanelD : outPanelL;
      }
    }
  }

  function drawLine(ax, ay, bx, by, w, col) {
    const x0 = Math.floor(Math.min(ax, bx) - w - 1), x1 = Math.ceil(Math.max(ax, bx) + w + 1);
    const y0 = Math.floor(Math.min(ay, by) - w - 1), y1 = Math.ceil(Math.max(ay, by) + w + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (sdSeg(x, y, ax, ay, bx, by) <= w) buf[y * S + x] = col;
      }
    }
  }
  function drawNode(cx, cy, r, lit) {
    const x0 = Math.floor(cx - r - 2), x1 = Math.ceil(cx + r + 2);
    const y0 = Math.floor(cy - r - 2), y1 = Math.ceil(cy + r + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d > r + 1.3) continue;
        if (d > r) { buf[y * S + x] = lit ? rBlue[5] : outPanelD; continue; }
        const dx = (x - cx) / r, dy = (y - cy) / r;
        const nz = Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy));
        let v = (lit ? 0.56 : 0.24) + nz * 0.44 - dx * 0.25 - dy * 0.34;
        if (Math.hypot(dx + 0.32, dy + 0.34) < 0.30) v = 1.0;
        buf[y * S + x] = sample(rBlue, clamp(v, 0, 1), x, y, 0.38);
      }
    }
    if (lit) {
      const ix = Math.round(cx), iy = Math.round(cy), sr = Math.round(r + 4.5);
      for (const [ox, oy] of [[-sr, 0], [sr, 0], [0, -sr], [0, sr]]) {
        buf[(iy + oy) * S + (ix + ox)] = white;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    buf.set(panelFramed);

    const flashOn = u >= 0.36 && u < 0.72;
    const gx = 95 + Math.sin(u * Math.PI * 2) * 7.5;
    const gy = 92 + Math.cos(u * Math.PI * 2) * 5.0;

    // Cyan triangle links between 3 closest vector nodes
    const lc = flashOn ? white : rBlue[5];
    const lw = flashOn ? 2.1 : 1.3;
    drawLine(linked[0][0], linked[0][1], linked[1][0], linked[1][1], lw, lc);
    drawLine(linked[1][0], linked[1][1], linked[2][0], linked[2][1], lw, lc);
    drawLine(linked[2][0], linked[2][1], linked[0][0], linked[0][1], lw, lc);
    if (flashOn) {
      drawLine(linked[0][0], linked[0][1], linked[1][0], linked[1][1], 0.9, rBlue[8]);
    }

    for (const [fx, fy] of free) drawNode(fx, fy, 7.6, false);
    for (const [lx, ly] of linked) drawNode(lx, ly, flashOn ? 10.2 : 9.0, flashOn);

    // Magnifying glass handle (walnut wood + brass ferrule)
    const hx0 = gx + 17, hy0 = gy + 17, hx1 = gx + 41, hy1 = gy + 41;
    const hMinX = Math.max(4, Math.floor(hx0 - 11)), hMaxX = Math.min(S - 5, Math.ceil(hx1 + 11));
    const hMinY = Math.max(4, Math.floor(hy0 - 11)), hMaxY = Math.min(S - 5, Math.ceil(hy1 + 11));
    for (let y = hMinY; y <= hMaxY; y++) {
      for (let x = hMinX; x <= hMaxX; x++) {
        const d = sdSeg(x, y, hx0, hy0, hx1, hy1);
        const i = y * S + x;
        if (d > 8.2 && d < 12.0 && panelMask[i]) {
          // Cast shadow on panel
          buf[i] = blendCol(buf[i], 30, 42, 74, 0.25);
        }
        if (d > 8.2) continue;
        if (d > 6.8) { buf[i] = outGoldD; continue; }
        const p = ((x - hx0) + (y - hy0)) / ((hx1 - hx0) + (hy1 - hy0));
        // Perpendicular across handle cylinder
        const perp = ((x - hx0) - (y - hy0)) / 9.5;
        let v = 0.56 - perp * 0.44 - Math.abs(perp) * 0.16;
        if (p < 0.22 || p > 0.88) {
          buf[i] = sample(rGold, clamp(v + 0.12, 0, 1), x, y, 0.38);
        } else {
          // Subtle wood grain
          v += Math.sin(p * 18 + perp * 4) * 0.06;
          buf[i] = sample(rWood, clamp(v, 0, 1), x, y, 0.42);
        }
      }
    }

    // Cast circular shadow under brass bezel
    const rOut = 26.5, rIn = 18.8;
    const x0 = Math.max(4, Math.floor(gx - rOut - 3)), x1 = Math.min(S - 5, Math.ceil(gx + rOut + 6));
    const y0 = Math.max(4, Math.floor(gy - rOut - 3)), y1 = Math.min(S - 5, Math.ceil(gy + rOut + 6));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const ds = Math.hypot(x - (gx + 4), y - (gy + 5));
        if (ds <= rOut && panelMask[y * S + x]) {
          buf[y * S + x] = blendCol(buf[y * S + x], 24, 38, 72, 0.28);
        }
      }
    }
    // Lens glass + metallic brass bezel
    for (let y = Math.floor(gy - rOut - 2); y <= Math.ceil(gy + rOut + 2); y++) {
      for (let x = Math.floor(gx - rOut - 2); x <= Math.ceil(gx + rOut + 2); x++) {
        const d = Math.hypot(x - gx, y - gy);
        if (d > rOut + 1.5) continue;
        const i = y * S + x;
        if (d > rOut) {
          buf[i] = (y > gy + 6 || x > gx + 6) ? outGoldD : outGoldL;
          continue;
        }
        if (d >= rIn) {
          // Metallic gold rim with S-curve bevel
          const t = (d - rIn) / (rOut - rIn);
          const ang = Math.atan2(y - gy, x - gx);
          const spec = Math.pow(Math.max(0, Math.cos(ang + 2.3)), 3) * 0.52 + Math.pow(Math.max(0, Math.cos(ang - 0.85)), 4) * 0.36;
          let v = 0.42 + Math.sin(t * Math.PI) * 0.36 + spec - Math.sin(ang + 0.7) * 0.16;
          if (t < 0.16) v -= 0.24;
          buf[i] = sample(rGold, clamp(v, 0.05, 1), x, y, 0.42);
        } else {
          // Sky-tinted optical glass preserving underlying content softly!
          const nx = (x - gx) / rIn, ny = (y - gy) / rIn;
          const under = buf[i];
          const base = under ? blendCol(under, 146, 212, 255, 0.52) : sample(rLens, clamp(0.55 - ny * 0.3 - nx * 0.2, 0, 1), x, y, 0.35);
          buf[i] = base;
          // Crisp curved glass sheen upper left
          const g1 = Math.hypot(nx + 0.22, ny + 0.20);
          if (g1 > 0.44 && g1 < 0.66 && nx < 0.05 && ny < 0.08 && nx + ny < -0.25) {
            buf[i] = white;
          } else if (d > rIn - 2.4 && nx + ny < 0.2) {
            buf[i] = rLens[8];
          } else if (d > rIn - 3.2 && nx + ny > 0.9) {
            buf[i] = rLens[7];
          } else if (Math.hypot(nx - 0.38, ny - 0.36) < 0.14) {
            buf[i] = rLens[7];
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return vector_search_hi;
},
function(){
const rag_knowledge_hi = (() => {
  // ナレッジ参照 12fps・48コマ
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
  function sdRRect(px, py, cx, cy, hw, hh, r) {
    const qx = Math.abs(px - cx) - hw + r, qy = Math.abs(py - cy) - hh + r;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  const rPaper = makeRamp([[124,142,176],[168,184,214],[206,218,238],[232,240,252],[248,252,255],[255,255,255]], 9);
  const rInk = makeRamp([[94,112,146],[130,148,182],[168,184,212]], 5);
  const rDB = makeRamp([[14,44,116],[22,68,162],[36,104,208],[66,148,242],[122,202,255],[188,238,255],[238,251,255]], 11);
  const rGlow = makeRamp([[36,144,242],[104,204,255],[192,240,255],[255,255,255]], 7);
  const rLed = makeRamp([[218,158,28],[255,214,72],[255,248,194]], 4);
  const outD = pack(24, 24, 52), outM = pack(44, 56, 98), outL = pack(74, 96, 148);
  const outBlueD = pack(16, 26, 68), outBlueL = pack(46, 108, 198);
  const white = pack(255, 255, 255);

  const staticOut = new Uint32Array(S * S);

  function paintSheet(cx, cy, hw, hh, fold) {
    const x0 = Math.floor(cx - hw - 2), x1 = Math.ceil(cx + hw + 2);
    const y0 = Math.floor(cy - hh - 2), y1 = Math.ceil(cy + hh + 2);
    const inside = (x, y) => {
      if (sdRRect(x, y, cx, cy, hw, hh, 8) > 0) return false;
      if (fold && (x - (cx + hw - 14)) + ((cy - hh + 14) - y) > 14) return false;
      return true;
    };
    const marked = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inside(x, y)) continue;
        const i = y * S + x;
        let v = 0.84 - (y - (cy - hh)) / (hh * 2) * 0.24 - (x - (cx - hw)) / (hw * 2) * 0.14;
        if (y > cy + hh - 5) v = 0.22;
        if (fold && x > cx + hw - 15 && y < cy - hh + 15) {
          v = 0.42 + (x - (cx + hw - 14)) * 0.025;
        }
        staticOut[i] = sample(rPaper, clamp(v, 0, 1), x, y, 0.4);
        marked.push(i);
      }
    }
    for (let k = 0; k < marked.length; k++) {
      const i = marked[k], x = i % S, y = (i / S) | 0;
      const nb = [i - 1, i + 1, i - S, i + S];
      for (let m = 0; m < 4; m++) {
        const ni = nb[m];
        if (!inside(ni % S, (ni / S) | 0)) {
          staticOut[ni] = (y > cy + hh - 10 || x > cx + hw - 10) ? outD : outL;
        }
      }
    }
    // Draw crisp dog-ear folded corner flap tucked inside corner
    if (fold) {
      const fx = Math.round(cx + hw - 14), fy = Math.round(cy - hh);
      for (let y = fy; y <= fy + 14; y++) {
        for (let x = fx; x <= fx + 14; x++) {
          const lx = x - fx, ly = y - fy;
          if (lx <= ly) {
            if (lx === 0 || ly === 14) staticOut[y * S + x] = outM;
            else staticOut[y * S + x] = sample(rPaper, 0.56 - ly * 0.022 + lx * 0.01, x, y, 0.35);
          }
        }
      }
    }
    // Top specular line
    for (let x = Math.round(cx - hw + 6); x < Math.round(cx + hw - (fold ? 14 : 6)); x++) {
      staticOut[Math.round(cy - hh + 2) * S + x] = white;
    }
  }
  function paintBar(x0, y0, w, h) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) {
        if (sdRRect(x, y, x0 + w * 0.5, y0 + h * 0.5, w * 0.5, h * 0.5, 2) <= 0) {
          staticOut[y * S + x] = sample(rInk, y < y0 + h * 0.5 ? 0.25 : 0.65, x, y, 0.2);
        }
      }
    }
  }

  // Paint 2 stacked documents on left
  paintSheet(42, 82, 24, 32, false);
  paintBar(28, 63, 28, 5);
  paintBar(28, 75, 22, 5);
  // Subtle cast shadow onto back sheet
  for (let y = 66; y < 114; y++) {
    for (let x = 28; x < 68; x++) {
      const i = y * S + x;
      if (staticOut[i] && sdRRect(x - 3, y - 3, 52, 98, 25, 34, 8) <= 0) {
        const c = staticOut[i];
        staticOut[i] = pack(((c & 255) * 0.72) | 0, (((c >>> 8) & 255) * 0.74) | 0, (((c >>> 16) & 255) * 0.86) | 0);
      }
    }
  }
  paintSheet(52, 98, 25, 34, true);
  paintBar(37, 83, 23, 5);
  paintBar(37, 96, 30, 5);
  paintBar(37, 109, 25, 5);

  // Paint 3-tier cylindrical blue database on right
  const dbx = 118, rx = 27.5, ry = 10.8;
  const dbMask = new Uint8Array(S * S);
  const dbRaw = new Uint32Array(S * S);
  for (const baseY of [114, 90, 66]) {
    const h = 18;
    for (let y = baseY - Math.ceil(ry) - 1; y <= baseY + h + Math.ceil(ry) + 1; y++) {
      for (let x = Math.floor(dbx - rx - 1); x <= Math.ceil(dbx + rx + 1); x++) {
        const dx = (x - dbx) / rx;
        if (Math.abs(dx) > 1.0) continue;
        const arc = Math.sqrt(Math.max(0, 1 - dx * dx)) * ry;
        const yBot = baseY + h + arc;
        const yTop = baseY - arc;
        if (y < yTop || y > yBot) continue;
        const i = y * S + x;
        if (y >= baseY + Math.sqrt(Math.max(0, 1 - dx * dx)) * ry * 0.96 - 1 && baseY !== 66 || y >= baseY) {
          // Side wall cylinder lighting with specular band left-center
          const angle = Math.asin(clamp(dx, -1, 1));
          const spec = Math.exp(-Math.pow((dx + 0.40) / 0.24, 2)) * 0.36;
          let v = 0.46 - Math.sin(angle) * 0.32 + spec;
          if (y >= baseY + h - 3 + arc * 0.92 && y <= yBot) v -= 0.14;
          // Recessed horizontal groove between tiers
          if (y >= baseY + h - 1 + arc * 0.86) v = 0.06;
          if (y === Math.round(baseY + arc)) v = 0.08;
          dbRaw[i] = sample(rDB, clamp(v, 0.04, 1), x, y, 0.45);
          dbMask[i] = 1;
        }
      }
    }
    // Bright top rim glint along each cylinder tier
    for (let x = Math.floor(dbx - rx + 2); x <= Math.ceil(dbx + rx - 2); x++) {
      const dx = (x - dbx) / rx;
      const sy = Math.round(baseY + Math.sqrt(Math.max(0, 1 - dx * dx)) * ry) + 1;
      if (sy < S - 2 && dx < 0.25) dbRaw[sy * S + x] = sample(rDB, 0.78 - Math.abs(dx + 0.35) * 0.4, x, sy, 0.25);
    }
  }
  // Top glowing elliptical cap at y=66
  for (let y = Math.floor(66 - ry - 1); y <= Math.ceil(66 + ry + 1); y++) {
    for (let x = Math.floor(dbx - rx - 1); x <= Math.ceil(dbx + rx + 1); x++) {
      const dx = (x - dbx) / rx, dy = (y - 66) / ry;
      if (dx * dx + dy * dy > 1.0) continue;
      let v = 0.72 - dx * 0.22 - dy * 0.20;
      if (dx * dx + dy * dy > 0.78) v += 0.16;
      if (Math.hypot(dx + 0.26, dy + 0.22) < 0.42) v = 0.94;
      dbRaw[y * S + x] = sample(rDB, clamp(v, 0, 1), x, y, 0.4);
      dbMask[y * S + x] = 1;
    }
  }
  // Subtle status LEDs on left-front wall of DB
  for (const ly of [85, 109, 132]) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx + dy * dy <= 5.2) {
          dbRaw[(ly + dy) * S + (dbx - 16 + dx)] = dy < 0 && dx < 0 ? white : rGlow[dx > 1 ? 2 : 5];
        }
      }
    }
  }
  // Copy DB with chromatic outline into staticOut
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (dbMask[i]) { staticOut[i] = dbRaw[i]; continue; }
      if (dbMask[i - 1] || dbMask[i + 1] || dbMask[i - S] || dbMask[i + S]) {
        staticOut[i] = (y > 95 || x > dbx + 12) ? outBlueD : outBlueL;
      }
    }
  }

  const archX = s => 43 + s * 74;
  const archY = s => 48 - Math.sin(s * Math.PI) * 26 + s * 8;

  // Bake arched dotted path into staticOut behind orbs
  for (let k = 0; k <= 12; k++) {
    const s = k / 12;
    const ax = Math.round(archX(s)), ay = Math.round(archY(s));
    const rad = k % 2 === 0 ? 3.2 : 2.3;
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= rad && !staticOut[(ay + dy) * S + (ax + dx)]) {
          staticOut[(ay + dy) * S + (ax + dx)] = d < 1.2 ? rGlow[6] : rGlow[3];
        } else if (d <= rad + 1.0 && !staticOut[(ay + dy) * S + (ax + dx)]) {
          staticOut[(ay + dy) * S + (ax + dx)] = outM;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    buf.set(staticOut);

    // 2 traveling luminous light orbs along arch
    for (let k = 0; k < 2; k++) {
      const p = (u + k * 0.5) % 1;
      const ox = archX(p), oy = archY(p);
      const r = 6.2;
      for (let y = Math.floor(oy - r - 2); y <= Math.ceil(oy + r + 2); y++) {
        for (let x = Math.floor(ox - r - 2); x <= Math.ceil(ox + r + 2); x++) {
          const d = Math.hypot(x - ox, y - oy);
          if (d > r + 1.3) continue;
          if (d > r) { buf[y * S + x] = outBlueL; continue; }
          buf[y * S + x] = sample(rGlow, clamp(1.0 - d / r * 0.72, 0, 1), x, y, 0.35);
        }
      }
      if (p > 0.86) {
        for (const [sx, sy] of [[118, 52], [126, 56], [110, 56]]) {
          buf[sy * S + sx] = white;
          buf[(sy - 1) * S + sx] = rLed[1]; buf[(sy + 1) * S + sx] = rLed[1];
          buf[sy * S + sx - 1] = rLed[1]; buf[sy * S + sx + 1] = rLed[1];
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rag_knowledge_hi;
},
function(){
const agent_swarm_hi = (() => {
  // マルチエージェント 12fps・48コマ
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
  function sdHex(px, py, cx, cy, r) {
    // Pointy-top hexagon matching 16bit (-PI/6 rotation)
    let ax = Math.abs(px - cx), ay = Math.abs(py - cy);
    const k = -0.8660254 * ax + 0.5 * ay;
    const dot = 2.0 * Math.min(k, 0.0);
    ax -= dot * (-0.8660254);
    ay -= dot * 0.5;
    ax -= clamp(ax, -0.57735 * r, 0.57735 * r);
    ay -= r * 0.8660254;
    return Math.hypot(ax, ay) * Math.sign(ay);
  }

  const rBlue = makeRamp([[14,48,128],[22,82,184],[42,130,238],[94,186,255],[168,228,255],[234,250,255],[255,255,255]], 11);
  const rTeal = makeRamp([[14,88,124],[24,132,176],[52,188,228],[122,226,250],[198,246,255],[255,255,255]], 10);
  const rVisor = makeRamp([[14,20,42],[24,34,68],[42,58,104]], 5);
  const rMint = makeRamp([[40,192,154],[88,248,200],[208,255,240],[255,255,255]], 6);
  const rGold = makeRamp([[176,112,24],[255,212,78],[255,250,206]], 4);
  const outD = pack(18, 18, 42), outL = pack(46, 98, 178), outTealD = pack(16, 48, 76);
  const white = pack(255, 255, 255);

  const hcx = 82, hcy = 88;
  const bots = [[82, 41], [41, 113], [123, 113]];

  const baseOut = new Uint32Array(S * S);

  function paintLine(ax, ay, bx, by, w, lit) {
    const x0 = Math.floor(Math.min(ax, bx) - w - 2), x1 = Math.ceil(Math.max(ax, bx) + w + 2);
    const y0 = Math.floor(Math.min(ay, by) - w - 2), y1 = Math.ceil(Math.max(ay, by) + w + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = sdSeg(x, y, ax, ay, bx, by);
        if (d > w + 1.5) continue;
        if (d > w) { if (!buf[y * S + x]) buf[y * S + x] = outD; continue; }
        buf[y * S + x] = sample(rBlue, lit ? clamp(0.95 - d / w * 0.4, 0, 1) : clamp(0.38 - d / w * 0.25, 0, 1), x, y, 0.35);
      }
    }
  }
  function paintSphere(cx, cy, r, ramp, ol) {
    for (let y = Math.floor(cy - r - 1); y <= Math.ceil(cy + r + 1); y++) {
      for (let x = Math.floor(cx - r - 1); x <= Math.ceil(cx + r + 1); x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d > r + 1.2) continue;
        if (d > r) { buf[y * S + x] = ol; continue; }
        const dx = (x - cx) / r, dy = (y - cy) / r;
        const nz = Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy));
        let v = 0.24 + nz * 0.46 - dx * 0.28 - dy * 0.36;
        if (Math.hypot(dx + 0.32, dy + 0.34) < 0.26) v = 1.0;
        buf[y * S + x] = sample(ramp, clamp(v, 0, 1), x, y, 0.35);
      }
    }
  }
  function paintHexHub(eyeFlash, u) {
    const r = 27;
    const marked = [];
    for (let y = hcy - 32; y <= hcy + 32; y++) {
      for (let x = hcx - 32; x <= hcx + 32; x++) {
        const d = sdHex(x, y, hcx, hcy, r);
        if (d > 0) continue;
        const edge = -d;
        // Faceted metallic bevel hexagon
        const ang = Math.atan2(y - hcy, x - hcx);
        let v = 0.50 - Math.sin(ang + 1.1) * 0.22;
        if (edge < 5.5) {
          const dx = sdHex(x + 1, y, hcx, hcy, r) - d;
          const dy = sdHex(x, y + 1, hcx, hcy, r) - d;
          v = 0.54 + (-dx * 0.36 - dy * 0.44);
        } else if (edge < 7.2) {
          v = 0.16;
        }
        buf[y * S + x] = sample(rBlue, clamp(v, 0.05, 1), x, y, 0.4);
        marked.push(y * S + x);
      }
    }
    for (let k = 0; k < marked.length; k++) {
      const i = marked[k], x = i % S, y = (i / S) | 0;
      const nb = [i - 1, i + 1, i - S, i + S];
      for (let m = 0; m < 4; m++) {
        const ni = nb[m];
        if (sdHex(ni % S, (ni / S) | 0, hcx, hcy, r) > 0) {
          buf[ni] = (y > hcy + 6 || x > hcx + 6) ? outD : outL;
        }
      }
    }
    // Glowing inner core sphere
    paintSphere(hcx, hcy, 11.4, eyeFlash ? rTeal : rBlue, outD);
    if (u < 0.25 || eyeFlash) {
      paintSphere(hcx, hcy, 6.2, rMint, rBlue[6]);
    }
  }
  function paintBot(bx, by, eyeFlash) {
    // Antenna stem + orb
    paintLine(bx, by - 22, bx, by - 12, 1.5, eyeFlash);
    paintSphere(bx, by - 22, 4.0, eyeFlash ? rMint : rGold, outD);
    // Ear knobs
    for (const ex of [bx - 21, bx + 21]) {
      for (let y = by - 5; y <= by + 5; y++) {
        for (let x = ex - 3; x <= ex + 3; x++) {
          const d = sdRRect(x, y, ex, by, 3.2, 5.2, 2.2);
          if (d <= 0) buf[y * S + x] = sample(rTeal, y < by ? 0.56 : 0.22, x, y, 0.35);
          else if (d <= 1.3) buf[y * S + x] = outTealD;
        }
      }
    }
    // Rounded bot head
    const hw = 18.5, hh = 13.5, rr = 7.5;
    const marked = [];
    for (let y = Math.floor(by - hh - 1); y <= Math.ceil(by + hh + 1); y++) {
      for (let x = Math.floor(bx - hw - 1); x <= Math.ceil(bx + hw + 1); x++) {
        const d = sdRRect(x, y, bx, by, hw, hh, rr);
        if (d > 0) continue;
        const ty = (y - (by - hh)) / (hh * 2);
        let v = 0.78 - ty * 0.54;
        if (-d < 4) {
          const dx = sdRRect(x + 1, y, bx, by, hw, hh, rr) - d;
          const dy = sdRRect(x, y + 1, bx, by, hw, hh, rr) - d;
          v += (-dx * 0.26 - dy * 0.34) * (1 + d / 4);
        }
        buf[y * S + x] = sample(rTeal, clamp(v, 0.08, 1), x, y, 0.4);
        marked.push(y * S + x);
      }
    }
    for (let k = 0; k < marked.length; k++) {
      const i = marked[k], x = i % S, y = (i / S) | 0;
      const nb = [i - 1, i + 1, i - S, i + S];
      for (let m = 0; m < 4; m++) {
        const ni = nb[m];
        if (sdRRect(ni % S, (ni / S) | 0, bx, by, hw, hh, rr) > 0) {
          buf[ni] = (y > by + 3 || x > bx + 5) ? outTealD : outL;
        }
      }
    }
    // Dark glass visor
    for (let y = by - 5; y <= by + 8; y++) {
      for (let x = bx - 13; x <= bx + 13; x++) {
        const d = sdRRect(x, y, bx, by + 1.5, 13, 6.2, 3.2);
        if (d <= 0) buf[y * S + x] = sample(rVisor, y < by ? 0.85 : 0.2, x, y, 0.25);
      }
    }
    // Glowing eyes
    for (const ex of [bx - 6.0, bx + 6.0]) {
      for (let y = by - 3; y <= by + 5; y++) {
        for (let x = Math.floor(ex - 4); x <= Math.ceil(ex + 4); x++) {
          const d = sdRRect(x, y, ex, by + 1.5, 2.8, 3.4, 1.8);
          if (d <= 0) buf[y * S + x] = eyeFlash ? (y < by + 1 ? white : rMint[3]) : sample(rMint, y < by + 1 ? 0.65 : 0.25, x, y, 0.2);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    buf.fill(0);

    const sigT = u < 0.45 ? u / 0.45 : -1;
    const eyeFlash = u >= 0.42 && u < 0.78;

    for (const [bx, by] of bots) {
      paintLine(hcx, hcy, bx, by, 2.8, eyeFlash);
      if (sigT >= 0) {
        const px = hcx + (bx - hcx) * sigT;
        const py = hcy + (by - hcy) * sigT;
        paintSphere(px, py, 5.2, rMint, rBlue[6]);
      }
    }
    paintHexHub(eyeFlash, u);
    for (const [bx, by] of bots) paintBot(bx, by, eyeFlash);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return agent_swarm_hi;
},
function(){
const mcp_socket_hi = (() => {
  // MCPプラグ連携 12fps・48コマ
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
  function sdHexFlat(px, py, cx, cy, r) {
    let ax = Math.abs(px - cx), ay = Math.abs(py - cy);
    const k = -0.8660254 * ay + 0.5 * ax;
    const dot = 2.0 * Math.min(k, 0.0);
    ay -= dot * (-0.8660254);
    ax -= dot * 0.5;
    ay -= clamp(ay, -0.57735 * r, 0.57735 * r);
    ax -= r * 0.8660254;
    return Math.hypot(ax, ay) * Math.sign(ax);
  }

  const rNavy = makeRamp([[16,22,48],[26,38,76],[42,60,112],[68,94,154],[110,138,194],[164,188,228]], 10);
  const rBlue = makeRamp([[16,52,136],[26,88,192],[48,140,242],[104,192,255],[178,228,255],[242,251,255]], 10);
  const rSteel = makeRamp([[74,86,112],[124,138,166],[174,188,212],[218,228,246],[255,255,255]], 9);
  const rGreen = makeRamp([[16,74,48],[28,128,82],[44,204,118],[118,244,174],[204,255,226],[255,255,255]], 9);
  const outD = pack(16, 16, 36), outL = pack(54, 72, 122), outBlueD = pack(18, 30, 74);
  const slotHole = pack(10, 12, 26), white = pack(255, 255, 255);

  const scx = 54, scy = 82;

  // Precompute left navy hex socket shell
  const sockOut = new Uint32Array(S * S);
  const sockMask = new Uint8Array(S * S);
  const rOuter = 38.5;
  for (let y = 36; y < 128; y++) {
    for (let x = 10; x < 100; x++) {
      const d = sdHexFlat(x, y, scx, scy, rOuter);
      if (d > 0) continue;
      const i = y * S + x;
      sockMask[i] = 1;
      const edge = -d;
      const inner = sdHexFlat(x, y, scx, scy, 21);
      let v = 0.56 - (y - scy) * 0.006 - (x - scx) * 0.003;
      if (edge < 6.5) {
        const dx = sdHexFlat(x + 1, y, scx, scy, rOuter) - d;
        const dy = sdHexFlat(x, y + 1, scx, scy, rOuter) - d;
        v = 0.54 + (-dx * 0.34 - dy * 0.44);
      } else if (inner <= 0) {
        // Recessed cavity
        v = 0.14 + (inner > -4 ? 0.10 : 0);
      } else if (inner < 3.2) {
        v = 0.10;
      }
      sockOut[i] = sample(rNavy, clamp(v, 0.02, 1), x, y, 0.42);
    }
  }
  // Two dark prong holes on right face of socket
  for (const hy of [71, 93]) {
    for (let y = hy - 4; y <= hy + 4; y++) {
      for (let x = 66; x <= 74; x++) {
        sockOut[y * S + x] = slotHole;
      }
    }
  }
  // Frame socket outline
  const sockFramed = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (sockMask[i]) { sockFramed[i] = sockOut[i]; continue; }
      if (sockMask[i - 1] || sockMask[i + 1] || sockMask[i - S] || sockMask[i + S]) {
        sockFramed[i] = (y > scy + 10 || x > scx + 10) ? outD : outL;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    buf.set(sockFramed);

    let plugX = 105, lampOn = false, clickFlash = false;
    if (u < 0.25) plugX = 105 - ease(u / 0.25) * 23;
    else if (u < 0.65) { plugX = 82; lampOn = true; clickFlash = u < 0.34; }
    else if (u < 0.88) plugX = 82 + ease((u - 0.65) / 0.23) * 23;

    // Status LED lamp in center of socket
    const lr = lampOn ? 11.5 : 9.5;
    for (let y = Math.floor(scy - lr - 3); y <= Math.ceil(scy + lr + 3); y++) {
      for (let x = Math.floor(scx - lr - 3); x <= Math.ceil(scx + lr + 3); x++) {
        const d = Math.hypot(x - scx, y - scy);
        if (lampOn && d > lr && d < lr + 2.8) {
          if (((x + y) & 1) === 0) buf[y * S + x] = rGreen[5];
          continue;
        }
        if (d > lr) continue;
        const dx = (x - scx) / lr, dy = (y - scy) / lr;
        const nz = Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy));
        let v = (lampOn ? 0.56 : 0.16) + nz * 0.44 - dx * 0.24 - dy * 0.32;
        if (Math.hypot(dx + 0.30, dy + 0.32) < 0.28) v = 1.0;
        buf[y * S + x] = sample(rGreen, clamp(v, 0.04, 1), x, y, 0.35);
      }
    }

    // Metallic brushed steel prongs extending left
    const px = Math.round(plugX);
    for (const py of [71, 93]) {
      for (let y = py - 5; y <= py + 5; y++) {
        for (let x = px - 22; x < px; x++) {
          const i = y * S + x;
          if (y === py - 5 || y === py + 5 || x === px - 22) { buf[i] = outD; continue; }
          const ty = (y - (py - 4)) / 8;
          const v = 0.88 - Math.abs(ty - 0.3) * 0.72;
          buf[i] = sample(rSteel, clamp(v, 0.08, 1), x, y, 0.3);
        }
      }
    }

    // Cord stub extending right (stay well inside margin!)
    const cordX = px + 34;
    for (let y = 74; y <= 90; y++) {
      for (let x = px + 26; x <= Math.min(155, cordX + 6); x++) {
        const d = sdRRect(x, y, px + 33, 82, 8.5, 7.2, 4.5);
        if (d > 1.3) continue;
        if (d > 0) { buf[y * S + x] = outBlueD; continue; }
        const ty = (y - 75) / 14;
        buf[y * S + x] = sample(rBlue, clamp(0.62 - ty * 0.42, 0.06, 1), x, y, 0.35);
      }
    }

    // Blue plug body housing with grip ribs
    const bcx = px + 14, bcy = 82, bhw = 14.5, bhh = 26, br = 9;
    const marked = [];
    for (let y = Math.floor(bcy - bhh); y <= Math.ceil(bcy + bhh); y++) {
      for (let x = Math.floor(bcx - bhw); x <= Math.ceil(bcx + bhw); x++) {
        const d = sdRRect(x, y, bcx, bcy, bhw, bhh, br);
        if (d > 0) continue;
        const ty = (y - (bcy - bhh)) / (bhh * 2);
        let v = 0.78 - ty * 0.52;
        if (-d < 4.5) {
          const dx = sdRRect(x + 1, y, bcx, bcy, bhw, bhh, br) - d;
          const dy = sdRRect(x, y + 1, bcx, bcy, bhw, bhh, br) - d;
          v += (-dx * 0.24 - dy * 0.34) * (1 + d / 4.5);
        }
        // Tactile grip ribs
        if (Math.abs(y - bcy) < 15 && (x === px + 11 || x === px + 12 || x === px + 17 || x === px + 18)) {
          v -= 0.32;
        }
        if (Math.abs(y - bcy) < 15 && (x === px + 13 || x === px + 19)) v += 0.16;
        buf[y * S + x] = sample(rBlue, clamp(v, 0.06, 1), x, y, 0.4);
        marked.push(y * S + x);
      }
    }
    for (let k = 0; k < marked.length; k++) {
      const i = marked[k], x = i % S, y = (i / S) | 0;
      const nb = [i - 1, i + 1, i - S, i + S];
      for (let m = 0; m < 4; m++) {
        const ni = nb[m];
        if (sdRRect(ni % S, (ni / S) | 0, bcx, bcy, bhw, bhh, br) > 0) {
          buf[ni] = (y > bcy + 10 || x > bcx + 6) ? outBlueD : outL;
        }
      }
    }
    // Crisp top gloss streak
    for (let x = px + 6; x <= px + 22; x++) buf[59 * S + x] = white;

    // Click sparks
    if (clickFlash) {
      for (const [sx, sy] of [[80, 50], [82, 44], [80, 114], [82, 120]]) {
        buf[sy * S + sx] = white;
        buf[(sy - 1) * S + sx] = rGreen[6]; buf[(sy + 1) * S + sx] = rGreen[6];
        buf[sy * S + sx - 1] = rGreen[6]; buf[sy * S + sx + 1] = rGreen[6];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mcp_socket_hi;
},
function(){
const stream_reply_hi = (() => {
  // ストリーミング応答 12fps・48コマ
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

  const rNavy = makeRamp([[14,20,44],[24,36,72],[38,56,104],[60,86,144],[98,128,186],[152,182,226]], 10);
  const rBlue = makeRamp([[20,76,162],[36,122,216],[62,172,248],[122,218,255],[196,246,255],[255,255,255]], 10);
  const rDimBar = makeRamp([[26,64,126],[40,104,174],[68,144,214]], 6);
  const outD = pack(14, 14, 30), outL = pack(54, 72, 122);
  const white = pack(255, 255, 255);

  const bcx = 82, bcy = 76, bhw = 65, bhh = 43, br = 24;
  function bubbleD(x, y) {
    return Math.min(sdRRect(x, y, bcx, bcy, bhw, bhh, br), sdTri(x, y, 42, 110, 29, 138, 66, 114));
  }

  // Precompute bubble shell + dim upper completed bar
  const baseOut = new Uint32Array(S * S);
  const mask = new Uint8Array(S * S);
  for (let y = 26; y < 146; y++) {
    for (let x = 10; x < 154; x++) {
      const d = bubbleD(x, y);
      if (d > 0) continue;
      const i = y * S + x;
      mask[i] = 1;
      const edge = -d;
      let v = 0.66 - (y - (bcy - bhh)) / 100 * 0.44;
      if (edge < 7) {
        const dx = bubbleD(x + 1, y) - d, dy = bubbleD(x, y + 1) - d;
        v += (-dx * 0.24 - dy * 0.36) * (1 - edge / 7);
      }
      if (y > bcy + bhh - 7) v -= 0.16;
      baseOut[i] = sample(rNavy, clamp(v, 0.04, 1), x, y, 0.48);
    }
  }
  // Completed upper bar inside bubble
  for (let y = 55; y <= 67; y++) {
    for (let x = 38; x <= 114; x++) {
      if (sdRRect(x, y, 76, 61, 38, 6, 5) <= 0) {
        baseOut[y * S + x] = sample(rDimBar, 0.78 - (y - 55) / 12 * 0.56, x, y, 0.35);
      }
    }
  }
  // Gloss curve on bubble top-left
  for (let x = 39; x <= 114; x++) {
    baseOut[36 * S + x] = rNavy[8];
    if (x < 68) baseOut[37 * S + x] = rNavy[9];
  }
  for (let k = 0; k < 12; k++) {
    baseOut[(45 - (k >> 1)) * S + (26 + k)] = white;
  }
  // Chromatic outline
  const framed = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (mask[i]) { framed[i] = baseOut[i]; continue; }
      if (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S]) {
        framed[i] = (y > bcy + 20 || x > bcx + 30) ? outD : outL;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    buf.set(framed);

    // Phase-shifted so frame 0 reads clearly mid-stream
    const up = (u + 0.42) % 1;
    let prog = 0;
    if (up < 0.72) prog = up / 0.72;
    else if (up < 0.88) prog = 1.0;

    const bx = 38, by = 78, bh = 15, maxW = 74;
    const bw = Math.max(8, Math.round(maxW * prog));
    if (prog > 0.02) {
      for (let y = by; y <= by + bh; y++) {
        for (let x = bx; x <= bx + bw; x++) {
          const d = sdRRect(x, y, bx + bw * 0.5, by + bh * 0.5, bw * 0.5, bh * 0.5, 6);
          if (d <= 0) {
            const ty = (y - by) / bh;
            let v = 0.88 - ty * 0.62;
            if (x > bx + bw - 8) v += 0.14;
            buf[y * S + x] = sample(rBlue, clamp(v, 0, 1), x, y, 0.4);
          }
        }
      }
      // Glossy top lip on streaming bar
      for (let x = bx + 4; x < bx + bw - 3; x++) buf[(by + 2) * S + x] = white;
    }

    // Fast blinking vertical white cursor at tip
    const cx = Math.min(126, bx + bw + 5);
    if ((t % 4) < 3) {
      for (let y = by - 5; y <= by + bh + 5; y++) {
        for (let x = cx; x <= cx + 7; x++) {
          const d = sdRRect(x, y, cx + 3.5, by + bh * 0.5, 3.5, bh * 0.5 + 5, 3);
          if (d <= 0) buf[y * S + x] = (x <= cx + 5 && y < by + bh + 2) ? white : rBlue[7];
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stream_reply_hi;
},
function(){
const prompt_template_hi = (() => {
  // プロンプト雛形 12fps・48コマ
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
  function sdRRect(px, py, cx, cy, hw, hh, r) {
    const qx = Math.abs(px - cx) - hw + r, qy = Math.abs(py - cy) - hh + r;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  const rSheet = makeRamp([[136,154,192],[178,194,224],[214,224,244],[238,244,254],[252,254,255],[255,255,255]], 9);
  const rInk = makeRamp([[96,114,148],[132,148,182],[174,190,218],[204,218,238]], 6);
  const rBlue = makeRamp([[16,58,142],[24,92,196],[48,144,244],[106,196,255],[176,228,255],[242,251,255]], 10);
  const rOrange = makeRamp([[136,48,14],[186,78,18],[242,126,34],[255,176,76],[255,218,144],[255,248,224]], 10);
  const outD = pack(26, 26, 54), outL = pack(86, 108, 156);
  const white = pack(255, 255, 255);

  const scx = 82, scy = 82, shw = 56, shh = 64, sr = 16;
  const sheetOut = new Uint32Array(S * S);
  const mask = new Uint8Array(S * S);
  for (let y = 12; y < 152; y++) {
    for (let x = 20; x < 144; x++) {
      const d = sdRRect(x, y, scx, scy, shw, shh, sr);
      if (d > 0) continue;
      const i = y * S + x;
      mask[i] = 1;
      let v = 0.86 - (y - (scy - shh)) / 128 * 0.26;
      if (y > scy + shh - 7) v = 0.16 + (scy + shh - y) * 0.03;
      else if (-d < 5) {
        const dx = sdRRect(x + 1, y, scx, scy, shw, shh, sr) - d;
        const dy = sdRRect(x, y + 1, scx, scy, shw, shh, sr) - d;
        v += (-dx * 0.24 - dy * 0.34) * (1 + d / 5);
      }
      sheetOut[i] = sample(rSheet, clamp(v, 0, 1), x, y, 0.42);
    }
  }
  // Header bars + subtle divider
  function drawGrayBar(x0, y0, w, h, s) {
    for (let y = y0; y <= y0 + h; y++) {
      for (let x = x0; x <= x0 + w; x++) {
        if (sdRRect(x, y, x0 + w * 0.5, y0 + h * 0.5, w * 0.5, h * 0.5, 3) <= 0) {
          sheetOut[y * S + x] = sample(rInk, s + (y < y0 + h * 0.4 ? -0.15 : 0.15), x, y, 0.25);
        }
      }
    }
  }
  drawGrayBar(42, 34, 48, 8, 0.25);
  drawGrayBar(98, 34, 24, 8, 0.72);
  drawGrayBar(42, 87, 64, 5, 0.36);

  const framed = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (mask[i]) { framed[i] = sheetOut[i]; continue; }
      if (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S]) {
        framed[i] = (y > scy + shh - 10 || x > scx + shw - 8) ? outD : outL;
      }
    }
  }

  function paintSlot(yc, ramp, lineW) {
    const hw = 43, hh = 15, rr = 8;
    const y0 = Math.floor(yc - hh - 2), y1 = Math.ceil(yc + hh + 4);
    const x0 = Math.floor(scx - hw - 1), x1 = Math.ceil(scx + hw + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const ds = sdRRect(x, y - 3, scx, yc, hw, hh, rr);
        if (ds <= 0 && sdRRect(x, y, scx, yc, hw, hh, rr) > 0 && mask[y * S + x]) {
          buf[y * S + x] = rSheet[2];
        }
        const d = sdRRect(x, y, scx, yc, hw, hh, rr);
        if (d > 0) continue;
        const ty = (y - (yc - hh)) / (hh * 2);
        let v = 0.80 - ty * 0.56;
        if (d > -2.4) v = ty < 0.45 ? v + 0.14 : v - 0.18;
        if (y > yc + hh - 4) v -= 0.16;
        buf[y * S + x] = sample(ramp, clamp(v, 0, 1), x, y, 0.38);
      }
    }
    // Gloss top streak
    for (let x = scx - hw + 8; x <= scx + hw - 12; x++) {
      buf[Math.round(yc - hh + 3) * S + x] = white;
    }
    // Symbolic white inner lines
    for (let y = Math.round(yc - 5); y <= Math.round(yc); y++) {
      for (let x = scx - 29; x <= scx - 29 + lineW; x++) buf[y * S + x] = white;
    }
    for (let y = Math.round(yc + 3); y <= Math.round(yc + 6); y++) {
      for (let x = scx - 29; x <= scx - 29 + lineW - 14; x++) buf[y * S + x] = ramp[ramp.length - 1];
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    buf.set(framed);

    const swapped = u >= 0.25 && u < 0.72;
    let b1 = 0, b2 = 0;
    if (u >= 0.16 && u < 0.34) {
      const k = Math.sin(((u - 0.16) / 0.18) * Math.PI);
      b1 = -k * 6.5; b2 = k * 6.5;
    } else if (u >= 0.64 && u < 0.82) {
      const k = Math.sin(((u - 0.64) / 0.18) * Math.PI);
      b1 = -k * 6.5; b2 = k * 6.5;
    }

    paintSlot(66 + b1, swapped ? rOrange : rBlue, 42);
    paintSlot(115 + b2, swapped ? rBlue : rOrange, 48);

    if ((u >= 0.22 && u < 0.31) || (u >= 0.70 && u < 0.79)) {
      for (const [sx, sy, col] of [[129, 52, white], [134, 57, rOrange[4]], [33, 118, white], [28, 113, rBlue[4]]]) {
        buf[sy * S + sx] = col;
        buf[(sy - 1) * S + sx] = col; buf[(sy + 1) * S + sx] = col;
        buf[sy * S + sx - 1] = col; buf[sy * S + sx + 1] = col;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return prompt_template_hi;
}
]);
