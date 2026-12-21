window.pixelBatch("2091-hi",[
function(){
const recycle_hi = (() => {
  // リサイクル　12fps・48コマ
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
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpColor(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const idx = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpColor(src[idx], src[idx + 1], f - idx);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const P = {
    outD: hex("#0c241c"), outM: hex("#10472b"), outL: hex("#1e7840"),
    white: hex("#f2ffe0")
  };
  const greenR = makeRamp(["#0b4226", "#116e38", "#1ca347", "#36cf57", "#7bf075", "#c8ffab", "#f2ffe0"], 16);

  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  function wavePulse(t, center, width) {
    let d = Math.abs(t - center);
    d = Math.min(d, 48 - d);
    return d >= width ? 0 : 0.5 * (1 + Math.cos((d / width) * Math.PI));
  }

  function pointInPoly(px, py, pts) {
    let pos = false, neg = false;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      const cross = (b[0] - a[0]) * (py - a[1]) - (b[1] - a[1]) * (px - a[0]);
      if (cross > 0) pos = true;
      else if (cross < 0) neg = true;
      if (pos && neg) return false;
    }
    return true;
  }
  function rotPt(x, y, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    return [x * c - y * s, x * s + y * c];
  }

  const workCol = new Uint32Array(size * size);
  const workOcc = new Uint8Array(size * size);
  const bMask = new Uint8Array(size * size);
  const fMask = new Uint8Array(size * size);

  function drawFoldedArrow(cx, cy, ang, ext, glow) {
    // Scaled cleanly up for crisp 160px presence (~78% occ!)
    const sc = 2.48;
    const backLocal = [
      [-1.1 * sc, -26.4 * sc],
      [-12.8 * sc, -6.2 * sc],
      [-2.4 * sc, -0.2 * sc],
      [4.9 * sc, -14.2 * sc]
    ];
    const backPoly = backLocal.map(([x, y]) => {
      const [rx, ry] = rotPt(x, y, ang);
      return [cx + rx, cy + ry];
    });

    const uX = 0.5, uY = 0.866;
    const nX = 0.866, nY = -0.5;
    const oX = 0.0, oY = -21.4 * sc;
    function toEdge(a, b) {
      const [rx, ry] = rotPt(oX + a * uX + b * nX, oY + a * uY + b * nY, ang);
      return [cx + rx, cy + ry];
    }

    const shaftEnd = (11.6 + ext) * sc;
    const tipEnd = shaftEnd + 9.8 * sc;
    const halfShaft = 5.4 * sc;
    const halfHead = 9.7 * sc;

    const shaftPoly = [
      toEdge(-5.6 * sc, -halfShaft + 1.4 * sc),
      toEdge(-4.2 * sc, halfShaft + 0.1 * sc),
      toEdge(shaftEnd, halfShaft),
      toEdge(shaftEnd, -halfShaft)
    ];
    const headPoly = [
      toEdge(shaftEnd - 0.8 * sc, -halfHead),
      toEdge(shaftEnd - 0.8 * sc, halfHead),
      toEdge(tipEnd, 0)
    ];

    bMask.fill(0);
    fMask.fill(0);

    // 1) Back folded under-ribbon (deep emerald shadow bevel)
    for (let y = 10; y < size - 10; y++) {
      for (let x = 10; x < size - 10; x++) {
        if (pointInPoly(x, y, backPoly)) bMask[y * size + x] = 1;
      }
    }
    for (let y = 10; y < size - 10; y++) {
      const row = y * size;
      for (let x = 10; x < size - 10; x++) {
        const i = row + x;
        if (!bMask[i]) continue;
        const lit = -((x - cx) * 0.45 + (y - cy) * 0.72) / 60;
        let v = 0.18 + clamp(lit, -0.1, 0.25);
        workCol[i] = sampleRamp(greenR, v, x, y, 0.05);
        workOcc[i] = 1;
      }
    }

    // 2) Front sweeping arrow shaft + broad flat-backed arrowhead
    for (let y = 10; y < size - 10; y++) {
      for (let x = 10; x < size - 10; x++) {
        if (pointInPoly(x, y, shaftPoly) || pointInPoly(x, y, headPoly)) {
          fMask[y * size + x] = 1;
        }
      }
    }

    // Dark crisp fold crease separating front shaft over back fold
    for (let y = 10; y < size - 10; y++) {
      const row = y * size;
      for (let x = 10; x < size - 10; x++) {
        const i = row + x;
        if (fMask[i] || !bMask[i]) continue;
        if (fMask[i - 1] || fMask[i + 1] || fMask[i - size] || fMask[i + size]) {
          workCol[i] = P.outD;
        }
      }
    }

    const [duX, duY] = rotPt(uX, uY, ang);
    const [dnX, dnY] = rotPt(nX, nY, ang);
    const [roX, roY] = rotPt(oX, oY, ang);
    const nLit = -(dnX * 0.65 + dnY * 0.76);

    for (let y = 10; y < size - 10; y++) {
      const row = y * size;
      for (let x = 10; x < size - 10; x++) {
        const i = row + x;
        if (!fMask[i]) continue;
        const rx = x - (cx + roX), ry = y - (cy + roY);
        const along = rx * duX + ry * duY;
        const perp = rx * dnX + ry * dnY;
        const isEdge = !fMask[i - 1] || !fMask[i + 1] || !fMask[i - size] || !fMask[i + size]
          || !fMask[i - 2] || !fMask[i + 2] || !fMask[i - size * 2] || !fMask[i + size * 2];

        const sideFactor = (perp / (along >= shaftEnd ? halfHead : halfShaft)) * (nLit >= 0 ? 1 : -1);
        let v = 0.50 + sideFactor * 0.24;
        if (isEdge) v += sideFactor > 0 ? 0.20 : -0.18;
        if (along < 4 && perp > 3 && y < cy + 8) v += 0.16;

        // Clockwise traveling bright lime-white highlight pulse
        if (glow > 0.10) {
          const wave = -2 + (1 - glow) * (tipEnd + 4);
          if (along >= shaftEnd - 2 && glow > 0.25) v += 0.30 * glow;
          else if (Math.abs(along - wave) < 11) v += 0.34 * (1 - Math.abs(along - wave) / 11);
        }

        workCol[i] = v > 0.94 ? P.white : sampleRamp(greenR, v, x, y, 0.05);
        workOcc[i] = 2;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    workCol.fill(0);
    workOcc.fill(0);

    const p0 = wavePulse(t, 8, 9);
    const p1 = wavePulse(t, 24, 9);
    const p2 = wavePulse(t, 40, 9);

    const cx = 80, cy = 86;
    drawFoldedArrow(cx, cy, 0, p0 * 3.8, p0);
    drawFoldedArrow(cx, cy, (Math.PI * 2) / 3, p1 * 3.8, p1);
    drawFoldedArrow(cx, cy, (Math.PI * 4) / 3, p2 * 3.8, p2);

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (workOcc[i]) { data[i] = workCol[i]; continue; }
        if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - size] || workOcc[i + size]) {
          data[i] = y > 96 ? P.outD : y < 50 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return recycle_hi;
},
function(){
const infinity_hi = (() => {
  // 無限大　12fps・48コマ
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
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpColor(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const idx = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpColor(src[idx], src[idx + 1], f - idx);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const P = {
    outD: hex("#15112e"), outM: hex("#262059"), outL: hex("#4d42a3"),
    white: hex("#ffffff")
  };
  const violetR = makeRamp(["#201759", "#34288a", "#5241c2", "#7462eb", "#9c94ff", "#d4d1ff", "#ffffff"], 16);

  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  // Smooth figure-8 Lissajous ribbon spanning x=16..144 (129px ~80.6% occ!)
  const SAMPLES = 384;
  const ptsX = new Float32Array(SAMPLES);
  const ptsY = new Float32Array(SAMPLES);
  const overFlag = new Uint8Array(SAMPLES);
  const cx = 80, cy = 80;
  const rx = 51.5, ry = 29.0;
  for (let i = 0; i < SAMPLES; i++) {
    const u = (i / SAMPLES) * Math.PI * 2;
    ptsX[i] = cx + rx * Math.sin(u);
    ptsY[i] = cy + ry * Math.sin(2 * u);
    overFlag[i] = Math.cos(u) >= 0 ? 1 : 0;
  }

  // Pre-render static glossy sculpted ribbon + over/under crossing shadow!
  const baseCol = new Uint32Array(size * size);
  const baseOcc = new Uint8Array(size * size);
  const overMask = new Uint8Array(size * size);
  const ribbonR = 11.4;

  function stampPass(targetOver, shadowOnly) {
    const r = shadowOnly ? ribbonR + 2.2 : ribbonR;
    const r2 = r * r;
    for (let i = 0; i < SAMPLES; i++) {
      if (overFlag[i] !== targetOver) continue;
      const px = ptsX[i], py = ptsY[i];
      const distC = Math.hypot(px - cx, py - cy);
      if (shadowOnly && distC > 24) continue;
      const x0 = Math.max(2, Math.floor(px - r));
      const x1 = Math.min(size - 3, Math.ceil(px + r));
      const y0 = Math.max(2, Math.floor(py - r));
      const y1 = Math.min(size - 3, Math.ceil(py + r));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const dx = x - px, dy = y - py;
          const d2 = dx * dx + dy * dy;
          if (d2 > r2) continue;
          const di = y * size + x;
          if (shadowOnly) {
            if (baseOcc[di]) baseCol[di] = P.outD;
            overMask[di] = 1;
            continue;
          }
          if (targetOver === 1 && distC < 24) overMask[di] = 1;
          const nz = Math.sqrt(Math.max(0, 1 - d2 / r2));
          const lit = clamp((-dx / r) * 0.36 + (-dy / r) * 0.56 + nz * 0.72, 0, 1);
          const spec = Math.pow(clamp((-dx / r) * 0.25 + (-dy / r) * 0.45 + nz * 0.85, 0, 1), 10);
          let v = 0.16 + lit * 0.56 + spec * 0.26;
          // Deep recessed shadow on under-strand crossing behind center!
          if (targetOver === 0 && distC < 24) v *= 0.45 + 0.55 * (distC / 24);
          baseCol[di] = sampleRamp(violetR, v, x, y, 0.05);
          baseOcc[di] = 1;
        }
      }
    }
  }
  stampPass(0, false);
  stampPass(1, true);
  stampPass(1, false);

  // Pre-compute selective outline around static infinity loop
  const preCol = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    const row = y * size;
    for (let x = 1; x < size - 1; x++) {
      const i = row + x;
      if (baseOcc[i]) { preCol[i] = baseCol[i]; continue; }
      if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - size] || baseOcc[i + size]) {
        preCol[i] = y > 92 ? P.outD : y < 62 ? P.outL : P.outM;
      }
    }
  }

  return function(frame = 0) {
    data.set(preCol);
    const t = ((frame % 48) + 48) % 48;
    const headIdx = Math.floor(((t / 48) * SAMPLES + 68) % SAMPLES);
    const tailLen = 68;

    // Traveling glowing white comet with soft lavender trail gliding continuously across BOTH loops!
    for (let lag = tailLen; lag >= 0; lag--) {
      const idx = (headIdx - lag + SAMPLES) % SAMPLES;
      const px = ptsX[idx], py = ptsY[idx];
      const isUnder = overFlag[idx] === 0;
      const frac = 1 - lag / tailLen; // 0 tail -> 1 head
      const r = 4.5 + frac * 4.5;
      const r2 = r * r;
      const x0 = Math.max(2, Math.floor(px - r));
      const x1 = Math.min(size - 3, Math.ceil(px + r));
      const y0 = Math.max(2, Math.floor(py - r));
      const y1 = Math.min(size - 3, Math.ceil(py + r));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const dx = x - px, dy = y - py;
          const d2 = dx * dx + dy * dy;
          if (d2 > r2) continue;
          const di = y * size + x;
          if (!baseOcc[di]) continue;
          if (isUnder && overMask[di]) continue;
          const core = (1 - Math.sqrt(d2) / r) * frac;
          if (core > 0.34) data[di] = P.white;
          else if (core > 0.12) data[di] = lerpColor(data[di], P.white, clamp(core * 2.2, 0, 0.85));
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return infinity_hi;
},
function(){
const percent_hi = (() => {
  // パーセント　12fps・48コマ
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
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpColor(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const idx = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpColor(src[idx], src[idx + 1], f - idx);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const P = {
    outD: hex("#2b121c"), outM: hex("#632118"), outL: hex("#a3471b"),
    white: hex("#fff9d6")
  };
  const orangeR = makeRamp(["#6e1c14", "#a83316", "#db5d1a", "#f78e28", "#ffbf47", "#ffe485", "#fff9d6"], 16);

  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  function wavePulse(t, center, width) {
    let d = Math.abs(t - center);
    d = Math.min(d, 48 - d);
    return d >= width ? 0 : 0.5 * (1 + Math.cos((d / width) * Math.PI));
  }

  const workCol = new Uint32Array(size * size);
  const workOcc = new Uint8Array(size * size);

  function drawRing(cx, cy, rOut, rIn, p) {
    const x0 = Math.max(2, Math.floor(cx - rOut - 1));
    const x1 = Math.min(size - 3, Math.ceil(cx + rOut + 1));
    const y0 = Math.max(2, Math.floor(cy - rOut - 1));
    const y1 = Math.min(size - 3, Math.ceil(cy + rOut + 1));
    const rMid = (rOut + rIn) * 0.5;
    const halfT = (rOut - rIn) * 0.5;

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > rOut || d < rIn) continue;
        // 3D torus bevel normal
        const tn = clamp((d - rMid) / halfT, -1, 1);
        const nz = Math.sqrt(Math.max(0, 1 - tn * tn));
        const ang = Math.atan2(dy, dx);
        const rx = Math.cos(ang) * tn, ry = Math.sin(ang) * tn;
        const diff = clamp(-rx * 0.55 - ry * 0.62 + nz * 0.60 - (dx / rOut) * 0.25 - (dy / rOut) * 0.28, 0, 1);
        const spec = Math.pow(clamp(-rx * 0.42 - ry * 0.52 + nz * 0.74 - (dx / rOut) * 0.16 - (dy / rOut) * 0.18, 0, 1), 12);
        let v = 0.18 + diff * 0.62 + spec * 0.34 + p * 0.24;
        const i = y * size + x;
        workCol[i] = v > 0.94 ? P.white : sampleRamp(orangeR, v, x, y, 0.05);
        workOcc[i] = 2;
      }
    }
  }

  function drawSlash(sheenPos) {
    const ax = 30, ay = 130;
    const bx = 130, by = 30;
    const vx = bx - ax, vy = by - ay;
    const vLen2 = vx * vx + vy * vy;
    const rad = 11.4;
    for (let y = 16; y < 144; y++) {
      for (let x = 16; x < 144; x++) {
        const proj = clamp(((x - ax) * vx + (y - ay) * vy) / vLen2, 0, 1);
        const cx = ax + proj * vx, cy = ay + proj * vy;
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > rad) continue;
        const nz = Math.sqrt(Math.max(0, 1 - (d / rad) ** 2));
        const lit = clamp((-dx / rad) * 0.48 + (-dy / rad) * 0.55 + nz * 0.68, 0, 1);
        let v = 0.18 + lit * 0.64;
        const sDist = Math.abs(proj - sheenPos);
        if (sDist < 0.08) v += 0.36 * (1 - sDist / 0.08);
        else if (sDist < 0.16) v += 0.14;
        const i = y * size + x;
        workCol[i] = v > 0.94 ? P.white : sampleRamp(orangeR, v, x, y, 0.05);
        workOcc[i] = 1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const sheenPos = -0.20 + ((t + 4) % 48) / 35;
    const pTop = wavePulse(t, 16, 10);
    const pBot = wavePulse(t, 34, 10);

    workCol.fill(0);
    workOcc.fill(0);

    drawSlash(sheenPos);
    drawRing(46, 46, 25.5 + pTop * 3.0, 9.8 + pTop * 0.6, pTop);
    drawRing(114, 114, 25.5 + pBot * 3.0, 9.8 + pBot * 0.6, pBot);

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (workOcc[i]) { data[i] = workCol[i]; continue; }
        if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - size] || workOcc[i + size]) {
          data[i] = y > 96 ? P.outD : y < 56 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return percent_hi;
},
function(){
const dislike_hi = (() => {
  // 低評価　12fps・48コマ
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
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpColor(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const idx = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpColor(src[idx], src[idx + 1], f - idx);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const P = {
    outD: hex("#1d1221"), outM: hex("#4d252b"), outL: hex("#7d4034"),
    white: hex("#fff8ed"), nail: hex("#fff0d9")
  };
  const blueR = makeRamp(["#11275e", "#194da3", "#2b85e0", "#69c4ff", "#c7eeff"], 14);
  const skinR = makeRamp(["#753228", "#ab5238", "#d97c4c", "#f5a973", "#ffd4a8", "#ffead1"], 16);
  const btnR = makeRamp(["#5c6985", "#9aa8c4", "#dbe6f5", "#ffffff"], 8);

  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  function rrectDist(px, py, cx, cy, hw, hh, r) {
    const dx = Math.abs(px - cx) - (hw - r);
    const dy = Math.abs(py - cy) - (hh - r);
    return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function drawPill(bufCol, bufOcc, cx, cy, hw, hh, r, ramp, layer, isThumb) {
    const x0 = Math.max(2, Math.floor(cx - hw - 1));
    const x1 = Math.min(size - 3, Math.ceil(cx + hw + 1));
    const y0 = Math.max(2, Math.floor(cy - hh - 1));
    const y1 = Math.min(size - 3, Math.ceil(cy + hh + 1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = rrectDist(x, y, cx, cy, hw, hh, r);
        if (d > 0) continue;
        const i = y * size + x;
        const nx = (x - cx) / hw, ny = (y - cy) / hh;
        const nz = Math.sqrt(Math.max(0, 1 - Math.min(0.95, nx * nx * 0.55 + ny * ny * 0.55)));
        let v = 0.22 + nz * 0.58 - nx * 0.18 - ny * 0.24;
        if (d > -3.0 && nx + ny < 0) v += 0.16;
        if (isThumb && x < cx - 3 && y > cy + 4 && y < cy + 16 && Math.hypot(nx + 0.55, (y - (cy + 10)) / 6) < 0.8) {
          bufCol[i] = P.nail;
        } else {
          bufCol[i] = v > 0.94 ? P.white : sampleRamp(ramp, v, x, y, 0.05);
        }
        bufOcc[i] = layer;
      }
    }
  }

  const workCol = new Uint32Array(size * size);
  const workOcc = new Uint8Array(size * size);

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const lift = pulse(t, 2, 7, 9, 13);
    const thrust = pulse(t, 12, 19, 24, 38);
    const handDy = Math.round(-3.5 * lift + 7.0 * thrust);
    const cuffDy = Math.round(-2.0 * lift + 3.2 * thrust);
    const thumbDy = Math.round(-3.5 * lift + 14.5 * thrust);

    workCol.fill(0);
    workOcc.fill(0);

    // 1) Sculpted downward-pointing thumb extending cleanly beneath palm!
    const tx = 70 + Math.round(thrust * 1.5);
    const ty = 102 + thumbDy;
    drawPill(workCol, workOcc, tx, ty, 13.5, 24.5, 12.5, skinR, 1, true);

    // 2) Main back-of-hand rounded palm mass
    drawPill(workCol, workOcc, 82, 57 + handDy, 31.5, 31.5, 15.0, skinR, 2, false);

    // 3) Four sculpted horizontal curled fingers wrapping right side of fist (overlapping cleanly!)
    const fSpecs = [
      [113, 35 + handDy, 23.0, 9.8],
      [117, 52 + handDy, 24.5, 9.8],
      [113, 69 + handDy, 22.5, 9.6],
      [105, 85 + handDy, 18.5, 9.0]
    ];
    for (let k = 0; k < 4; k++) {
      const [fx, fy, fw, fh] = fSpecs[k];
      drawPill(workCol, workOcc, fx, fy, fw, fh, fh - 0.5, skinR, 3 + k, false);
    }

    // 4) Tailored royal-blue shirt cuff on left wrist + shiny silver button!
    const cCx = 36, cCy = 60 + cuffDy;
    drawPill(workCol, workOcc, cCx, cCy, 17.5, 33.0, 7.5, blueR, 7, false);
    // Silver circular button near bottom edge of cuff
    for (let y = cCy + 10; y <= cCy + 24; y++) {
      for (let x = cCx - 7; x <= cCx + 7; x++) {
        const d = Math.hypot(x - cCx, y - (cCy + 17));
        if (d <= 6.2) {
          const i = y * size + x;
          const nz = Math.sqrt(Math.max(0, 1 - (d / 6.2) ** 2));
          workCol[i] = sampleRamp(btnR, 0.25 + nz * 0.65 - (x - cCx) * 0.04, x, y, 0.04);
          workOcc[i] = 8;
        }
      }
    }

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        const o = workOcc[i];
        if (o) {
          // Crisp warm shadow seams separating curled fingers, thumb base, and blue cuff
          if ((o >= 3 && o <= 6 && workOcc[i - size] > 0 && workOcc[i - size] !== o && workOcc[i - size] < 7)
            || (o === 7 && workOcc[i + 1] > 0 && workOcc[i + 1] < 7)
            || (o === 2 && workOcc[i + size] === 1)) {
            data[i] = P.outM;
          } else {
            data[i] = workCol[i];
          }
          continue;
        }
        if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - size] || workOcc[i + size]) {
          data[i] = y > 96 ? P.outD : y < 44 ? P.outL : P.outM;
        }
      }
    }

    // Brief crisp top knuckle gloss sweeping rightward on return
    if (t >= 26 && t <= 36) {
      const gx = 62 + (t - 26) * 5;
      const gy = 30 + handDy;
      for (let dx = -2; dx <= 2; dx++) {
        if (workOcc[gy * size + gx + dx]) data[gy * size + gx + dx] = P.white;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return dislike_hi;
},
function(){
const terminal_hi = (() => {
  // コマンド画面　12fps・48コマ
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
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpColor(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const idx = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpColor(src[idx], src[idx + 1], f - idx);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const P = {
    outD: hex("#0e0f1e"), outM: hex("#222a4f"), outL: hex("#45578a"),
    white: hex("#ffffff"), screenTop: hex("#0a0e1c"), screenMid: hex("#11172d"), screenBot: hex("#192242")
  };
  const caseR = makeRamp(["#161b33", "#242c4f", "#3a4878", "#5f74ad", "#8ca4d9"], 12);
  const headR = makeRamp(["#143d94", "#1f68db", "#47a6ff", "#9ce0ff", "#e8f8ff"], 12);
  const greenR = makeRamp(["#0f4d2b", "#1ba84c", "#5cf076", "#ccffc9"], 10);
  const curR = makeRamp(["#7a91bd", "#cce0ff", "#ffffff"], 6);

  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  function rrectDist(px, py, cx, cy, hw, hh, r) {
    const dx = Math.abs(px - cx) - (hw - r);
    const dy = Math.abs(py - cy) - (hh - r);
    return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
  }

  function segDist(px, py, x1, y1, x2, y2) {
    const vx = x2 - x1, vy = y2 - y1;
    const u = clamp(((px - x1) * vx + (py - y1) * vy) / (vx * vx + vy * vy || 1), 0, 1);
    return Math.hypot(px - (x1 + u * vx), py - (y1 + u * vy));
  }

  // Static casing frame spanning x=18..142 (125px ~78.1% occ!), y=28..132 (105px)
  const baseCol = new Uint32Array(size * size);
  const baseOcc = new Uint8Array(size * size);
  for (let y = 28; y <= 132; y++) {
    for (let x = 18; x <= 142; x++) {
      const d = rrectDist(x, y, 80, 80, 62, 52, 14);
      if (d > 0) continue;
      const i = y * size + x;
      baseOcc[i] = 1;
      let v = 0.42 - ((y - 28) / 104) * 0.28;
      if (d > -3.5) v = (y < 76 || x < 42) ? 0.85 : 0.14;
      else if (y > 120) v = 0.12; // thick bottom 3D plastic bezel lip
      else if (y === 119) v = 0.72;
      baseCol[i] = sampleRamp(caseR, v, x, y, 0.05);
    }
  }

  // Deep recessed inner screen glass cavity (x=25..135, y=35..117)
  for (let y = 51; y <= 117; y++) {
    const sy = (y - 51) / 66;
    for (let x = 25; x <= 135; x++) {
      if (rrectDist(x, y, 80, 76, 55, 41, 7) > 0) continue;
      const i = y * size + x;
      // Subtle scanline / CRT glass vertical gradient glow
      let col = sy < 0.08 ? P.screenTop : sy > 0.84 ? P.screenBot : P.screenMid;
      if ((y & 3) === 0 && sy > 0.10) col = lerpColor(col, P.screenTop, 0.25);
      // Soft curved glass diagonal reflection haze across corner
      const gl = (x - 25) + (y - 51) * 1.1;
      if (gl > 18 && gl < 46) col = lerpColor(col, caseR[8], 0.10);
      baseCol[i] = col;
    }
  }

  // Pre-compute outer selective outline
  const preCol = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    const row = y * size;
    for (let x = 1; x < size - 1; x++) {
      const i = row + x;
      if (baseOcc[i]) { preCol[i] = baseCol[i]; continue; }
      if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - size] || baseOcc[i + size]) {
        preCol[i] = y > 106 ? P.outD : y < 44 ? P.outL : P.outM;
      }
    }
  }

  return function(frame = 0) {
    data.set(preCol);
    const t = ((frame % 48) + 48) % 48;
    const sheenCenter = 10 + (t / 48) * 145;

    // 1) Top glossy blue header bar (y=35..49) with moving diagonal highlight sweep!
    for (let y = 35; y <= 49; y++) {
      for (let x = 25; x <= 135; x++) {
        if (rrectDist(x, y, 80, 76, 55, 41, 7) > 0) continue;
        let hv = 0.50 - ((y - 35) / 14) * 0.28;
        if (y < 38) hv += 0.20;
        const ds = Math.abs((x + (y - 35) * 0.8) - sheenCenter);
        if (ds < 6.0) hv = 0.98;
        else if (ds < 12.0) hv += 0.28;
        data[y * size + x] = hv > 0.94 ? P.white : sampleRamp(headR, hv, x, y, 0.05);
      }
    }
    for (let x = 25; x <= 135; x++) {
      data[50 * size + x] = P.outD;
    }

    // Blink & step timing identical to terminal_16bit!
    let cursorOn = true;
    let charStep = 0;
    if (t >= 11 && t <= 15) cursorOn = false;
    else if (t >= 16 && t <= 27) charStep = 1;
    else if (t >= 28 && t <= 32) { cursorOn = false; charStep = 1; }

    // 2) Luminous emerald-green beveled prompt chevron `>`
    const glow = (charStep === 1 && cursorOn);
    for (let y = 64; y <= 104; y++) {
      for (let x = 35; x <= 68; x++) {
        const d1 = segDist(x, y, 42, 70, 58, 84);
        const d2 = segDist(x, y, 58, 84, 42, 98);
        const d = Math.min(d1, d2);
        if (d > 5.0) continue;
        let gv = 0.34 + (1 - d / 5.0) * 0.50 + (y < 84 ? 0.16 : -0.14);
        if (glow) gv += 0.18;
        data[y * size + x] = d > 3.8 ? greenR[0] : sampleRamp(greenR, gv, x, y, 0.04);
      }
    }

    // 3) Crisp blinking white underscore cursor stepping forward one character slot!
    if (cursorOn) {
      const ux0 = 68 + charStep * 24;
      const uy0 = 93;
      for (let y = uy0; y <= uy0 + 9; y++) {
        for (let x = ux0; x <= ux0 + 23; x++) {
          if (y > uy0 + 7) data[y * size + x] = P.outD;
          else if (y > uy0 + 5) data[y * size + x] = curR[0];
          else if (y === uy0 + 5) data[y * size + x] = curR[3];
          else data[y * size + x] = P.white;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return terminal_hi;
},
function(){
const playlist_hi = (() => {
  // 再生リスト　12fps・48コマ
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
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpColor(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const idx = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpColor(src[idx], src[idx + 1], f - idx);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const P = {
    outD: hex("#12152a"), outM: hex("#1b3461"), outL: hex("#3278a8"),
    white: hex("#ffffff"), gWhite: hex("#e8ffd6")
  };
  const blueR = makeRamp(["#112d6e", "#1958b8", "#3699f2", "#87d6ff", "#dcf5ff", "#ffffff"], 14);
  const greenR = makeRamp(["#0c4a2b", "#15853d", "#28c252", "#75f075", "#ccffbd"], 14);

  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  function wavePulse(t, center, width) {
    let d = Math.abs(t - center);
    d = Math.min(d, 48 - d);
    return d >= width ? 0 : 0.5 * (1 + Math.cos((d / width) * Math.PI));
  }

  function rrectDist(px, py, cx, cy, hw, hh, r) {
    const dx = Math.abs(px - cx) - (hw - r);
    const dy = Math.abs(py - cy) - (hh - r);
    return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
  }

  function segDist(px, py, x1, y1, x2, y2) {
    const vx = x2 - x1, vy = y2 - y1;
    const u = clamp(((px - x1) * vx + (py - y1) * vy) / (vx * vx + vy * vy || 1), 0, 1);
    return Math.hypot(px - (x1 + u * vx), py - (y1 + u * vy));
  }

  function insideTri(px, py, ax, ay, bx, by, cx, cy) {
    const d1 = (px - bx) * (ay - by) - (ax - bx) * (py - by);
    const d2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy);
    const d3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay);
    return !(((d1 < 0) || (d2 < 0) || (d3 < 0)) && ((d1 > 0) || (d2 > 0) || (d3 > 0)));
  }

  const workCol = new Uint32Array(size * size);
  const workOcc = new Uint8Array(size * size);

  function drawBar(x0, y0, w, h, active) {
    const shift = Math.round(active * 3.5);
    const hw = w * 0.5, hh = h * 0.5;
    const cx = x0 + hw + shift, cy = y0 + hh;
    for (let y = Math.floor(cy - hh); y <= Math.ceil(cy + hh); y++) {
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const d = rrectDist(x, y, cx, cy, hw, hh, hh - 0.5);
        if (d > 0) continue;
        const yn = (y - y0) / h;
        let v = 0.44 + (1 - yn) * 0.40 + active * 0.22;
        if (yn < 0.22 && x < x0 + w * 0.7) v += 0.22;
        if (yn > 0.80) v -= 0.24;
        const i = y * size + x;
        workCol[i] = v > 0.94 ? P.white : sampleRamp(blueR, v, x, y, 0.05);
        workOcc[i] = 1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const a0 = wavePulse(t, 6, 7);
    const a1 = wavePulse(t, 16, 7);
    const a2 = wavePulse(t, 26, 7);
    const pop = wavePulse(t, 36, 7.0) - 0.22 * wavePulse(t, 43, 3.5);
    const triDx = Math.round(pop * 7.5);
    const triGlow = Math.max(0, pop);

    workCol.fill(0);
    workOcc.fill(0);

    // Three rounded horizontal sky-blue bars (longest top, medium middle, shortest bottom)
    drawBar(18, 28, 112, 21, a0);
    drawBar(18, 63, 94, 21, a1);
    drawBar(18, 98, 56, 21, a2);

    // Overlapping rounded glossy emerald-green foreground play triangle!
    const ax = 92 + triDx, ay = 71;
    const bx = 92 + triDx, by = 128;
    const cx = 133 + triDx, cy = 99.5;

    for (let y = 62; y <= 137; y++) {
      for (let x = 82; x <= 146; x++) {
        const dMin = Math.min(
          segDist(x, y, ax, ay, bx, by),
          segDist(x, y, bx, by, cx, cy),
          segDist(x, y, cx, cy, ax, ay)
        );
        if (!insideTri(x, y, ax, ay, bx, by, cx, cy) && dMin > 5.4) continue;
        const i = y * size + x;
        const dTop = segDist(x, y, ax, ay, cx, cy);
        const dBot = segDist(x, y, bx, by, cx, cy);
        let gv = 0.48 + triGlow * 0.24 - ((y - 75) / 60) * 0.22;
        if (dTop < 7.0 || x < ax - 1.5) gv += 0.28;
        if (dBot < 6.0 && y > 106) gv -= 0.26;
        if (y < 78 && x < ax + 10) gv = 0.96;
        workCol[i] = gv > 0.93 ? P.gWhite : sampleRamp(greenR, gv, x, y, 0.05);
        workOcc[i] = 2;
      }
    }

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        const o = workOcc[i];
        if (o) {
          // Crisp dark seam separating foreground play triangle from overlapping blue bars!
          if (o === 2 && (workOcc[i - 1] === 1 || workOcc[i - size] === 1 || workOcc[i + size] === 1 || workOcc[i + 1] === 1)) {
            data[i] = P.outD;
          } else {
            data[i] = workCol[i];
          }
          continue;
        }
        if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - size] || workOcc[i + size]) {
          data[i] = y > 96 ? P.outD : y < 56 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return playlist_hi;
},
function(){
const bezier_hi = (() => {
  // ベジェ曲線　12fps・48コマ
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
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpColor(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const idx = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpColor(src[idx], src[idx + 1], f - idx);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const P = {
    outD: hex("#17142b"), outM: hex("#323a61"), outL: hex("#6a7aa3"),
    white: hex("#ffffff"), orangeSpec: hex("#fff6cc")
  };
  const helperR = makeRamp(["#586382", "#9aa9c9", "#dbe6f5", "#ffffff"], 8);
  const blueR = makeRamp(["#12317d", "#1b65d4", "#47aeff", "#b5ebff", "#ffffff"], 12);
  const nodeR = makeRamp(["#6e84ab", "#b8cce6", "#edf4fc", "#ffffff"], 10);
  const orangeR = makeRamp(["#7d2210", "#c44516", "#f78322", "#ffbf4d", "#fff6cc"], 14);

  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  function segDist(px, py, x1, y1, x2, y2) {
    const vx = x2 - x1, vy = y2 - y1;
    const u = clamp(((px - x1) * vx + (py - y1) * vy) / (vx * vx + vy * vy || 1), 0, 1);
    return Math.hypot(px - (x1 + u * vx), py - (y1 + u * vy));
  }

  const workCol = new Uint32Array(size * size);
  const workOcc = new Uint8Array(size * size);

  function drawHelperLine(x0, y0, x1, y1) {
    const steps = Math.max(4, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const cx = x0 + (x1 - x0) * u;
      const cy = y0 + (y1 - y0) * u;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > 2.6) continue;
          const px = Math.round(cx + dx), py = Math.round(cy + dy);
          if (px < 2 || px >= size - 2 || py < 2 || py >= size - 2) continue;
          workCol[py * size + px] = sampleRamp(helperR, 0.35 + (1 - d / 2.6) * 0.5 + (dy < 0 ? 0.14 : -0.10), px, py, 0.04);
          workOcc[py * size + px] = 1;
        }
      }
    }
  }

  function drawSquareNode(cx, cy, half) {
    for (let y = cy - half; y <= cy + half; y++) {
      for (let x = cx - half; x <= cx + half; x++) {
        const dx = x - cx, dy = y - cy;
        const i = y * size + x;
        workOcc[i] = 3;
        if (Math.abs(dx) <= 4.5 && Math.abs(dy) <= 4.5) {
          workCol[i] = sampleRamp(blueR, (dx < 0 && dy < 0) ? 0.85 : 0.42, x, y, 0.04);
        } else {
          let v = 0.65 - (dx / half) * 0.24 - (dy / half) * 0.28;
          if (y === cy - half || x === cx - half) v = 0.96;
          else if (y === cy + half || x === cx + half) v = 0.22;
          workCol[i] = v > 0.93 ? P.white : sampleRamp(nodeR, v, x, y, 0.04);
        }
      }
    }
  }

  function drawOrangeHandle(cx, cy, rad) {
    const r2 = rad * rad;
    for (let y = Math.floor(cy - rad - 1); y <= Math.ceil(cy + rad + 1); y++) {
      for (let x = Math.floor(cx - rad - 1); x <= Math.ceil(cx + rad + 1); x++) {
        const dx = x - cx, dy = y - cy;
        const d2 = dx * dx + dy * dy;
        if (d2 > r2) continue;
        const nz = Math.sqrt(Math.max(0, 1 - d2 / r2));
        const diff = clamp((-dx / rad) * 0.45 + (-dy / rad) * 0.52 + nz * 0.72, 0, 1);
        const spec = Math.pow(clamp((-dx / rad) * 0.35 + (-dy / rad) * 0.48 + nz * 0.80, 0, 1), 14);
        const i = y * size + x;
        workCol[i] = spec > 0.62 ? P.orangeSpec : sampleRamp(orangeR, 0.16 + diff * 0.72 + spec * 0.30, x, y, 0.05);
        workOcc[i] = 4;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const sweep = 0.5 - 0.5 * Math.cos(ph);
    const ctrlX = Math.round(42 + 76 * sweep);
    const ctrlY = Math.round(33 + 4.5 * Math.sin(ph));

    const p0x = 30, p0y = 119;
    const p2x = 130, p2y = 119;

    workCol.fill(0);
    workOcc.fill(0);

    // 1) Twin slim metallic silver guide lines
    drawHelperLine(p0x, p0y, ctrlX, ctrlY);
    drawHelperLine(ctrlX, ctrlY, p2x, p2y);

    // 2) Chunky glowing quadratic Bezier blue arc tracking orange control point!
    const rad = 7.4;
    const STEPS = 200;
    for (let s = 0; s <= STEPS; s++) {
      const u = s / STEPS, iu = 1 - u;
      const bx = iu * iu * p0x + 2 * iu * u * ctrlX + u * u * p2x;
      const by = iu * iu * p0y + 2 * iu * u * ctrlY + u * u * p2y;
      for (let dy = -Math.ceil(rad); dy <= Math.ceil(rad); dy++) {
        const py = Math.round(by + dy);
        if (py < 2 || py >= size - 2) continue;
        for (let dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx++) {
          const d = Math.hypot(dx, dy);
          if (d > rad) continue;
          const px = Math.round(bx + dx);
          if (px < 2 || px >= size - 2) continue;
          const nz = Math.sqrt(Math.max(0, 1 - (d / rad) ** 2));
          const v = 0.22 + nz * 0.52 - (dy / rad) * 0.30 - (dx / rad) * 0.16;
          workCol[py * size + px] = sampleRamp(blueR, v, px, py, 0.05);
          workOcc[py * size + px] = 2;
        }
      }
    }

    // 3) Beveled square white endpoint handles
    drawSquareNode(p0x, p0y, 11);
    drawSquareNode(p2x, p2y, 11);

    // 4) Round glossy orange control point knob
    drawOrangeHandle(ctrlX, ctrlY, 13.5);

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        const o = workOcc[i];
        if (o) {
          if (o === 3 && workOcc[i + 1] === 2) data[i] = P.outM;
          else data[i] = workCol[i];
          continue;
        }
        if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - size] || workOcc[i + size]) {
          data[i] = y > 106 ? P.outD : y < 48 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return bezier_hi;
},
function(){
const opacity_hi = (() => {
  // 不透明度　12fps・48コマ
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
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpColor(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const idx = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpColor(src[idx], src[idx + 1], f - idx);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const P = {
    outD: hex("#1d2338"), outM: hex("#404c6e"),
    tileA: hex("#cfd9eb"), tileB: hex("#f2f5fa"),
    bevHi: hex("#ffffff"), bevLo: hex("#9caac7"),
    dropOut: hex("#121c42"), white: hex("#f0fbff")
  };
  const dropR = makeRamp(["#1144ad", "#1c7ee6", "#57beff", "#ade8ff", "#f0fbff"], 14);

  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  function rrectDist(px, py, cx, cy, hw, hh, r) {
    const dx = Math.abs(px - cx) - (hw - r);
    const dy = Math.abs(py - cy) - (hh - r);
    return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
  }

  // Smooth classic plump water droplet SDF (cx=80, tip=32, belly center=96, r=31)
  function dropDist(px, py) {
    const cx = 80;
    const dx = Math.abs(px - cx);
    const by = 96, br = 30.5;
    if (py >= 89) return Math.hypot(dx, py - by) - br;
    const tipY = 33;
    if (py < tipY) return Math.hypot(dx, py - tipY);
    const u = (py - tipY) / (91 - tipY);
    return dx - br * Math.sin(u * Math.PI * 0.5);
  }

  // Precompute rounded square checkerboard tile backdrop & droplet mask/colors!
  const bgCol = new Uint32Array(size * size);
  const bgOcc = new Uint8Array(size * size);
  const dropCol = new Uint32Array(size * size);
  const dropKind = new Uint8Array(size * size); // 0=none, 1=outline, 2=body, 3=spec

  for (let y = 16; y <= 144; y++) {
    for (let x = 16; x <= 144; x++) {
      const dOuter = rrectDist(x, y, 80, 80, 62.5, 62.5, 19);
      if (dOuter > 0) continue;
      const i = y * size + x;
      bgOcc[i] = 1;
      const dBevel = rrectDist(x, y, 80, 80, 58.5, 58.5, 16);
      const dInner = rrectDist(x, y, 80, 80, 55.5, 55.5, 13);
      if (dBevel > 0) {
        bgCol[i] = (y > 96 || x > 96) ? P.outD : P.outM;
      } else if (dInner > 0) {
        bgCol[i] = (x + y < 160) ? P.bevHi : P.bevLo;
      } else {
        // Crisp 16x16 subtle transparency checkerboard grid
        const tx = Math.floor((x - 24) / 16);
        const ty = Math.floor((y - 24) / 16);
        bgCol[i] = ((tx + ty) & 1) === 0 ? P.tileA : P.tileB;
      }

      const dd = dropDist(x, y);
      if (dd <= 0) {
        const dx = x - 80, dy = y - 96;
        const lit = -(dx * 0.56 + dy * 0.68) / 31.0;
        let dv = 0.52 + lit * 0.42;
        if (dd > -5.5 && dy > 6) dv -= 0.24;
        // Curved glossy upper-left flank specular arc!
        if (x < 74 && y >= 58 && y <= 98 && dd > -13 && dd < -4.2) {
          dv = (y >= 70 && y <= 88 && x <= 68) ? 0.98 : 0.86;
        }
        // Subtle reflected inner rim bottom-right
        if (dx > 8 && dy > 14 && dd > -6.5 && dd < -2.6) dv = 0.78;
        // Small upper tip sparkle
        if (y >= 46 && y <= 55 && x >= 74 && x <= 79) dv = 0.98;
        dropCol[i] = dv > 0.94 ? P.white : sampleRamp(dropR, dv, x, y, 0.05);
        dropKind[i] = dv > 0.94 ? 3 : 2;
      }
    }
  }
  // 2px crisp dark blue contour around droplet
  for (let y = 26; y <= 136; y++) {
    for (let x = 40; x <= 120; x++) {
      const i = y * size + x;
      if (dropKind[i]) continue;
      if (dropKind[i - 1] >= 2 || dropKind[i + 1] >= 2 || dropKind[i - size] >= 2 || dropKind[i + size] >= 2
        || dropKind[i - 2] >= 2 || dropKind[i + 2] >= 2) {
        dropKind[i] = 1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    // Droplet blends smoothly opaque (1.0) -> transparent (0.20) -> opaque via pure opaque RGB mix!
    const rawOp = 0.60 + 0.40 * Math.cos((t / 48) * Math.PI * 2);
    const op = clamp(rawOp, 0.20, 1.0);

    data.fill(0);
    for (let y = 16; y <= 144; y++) {
      const row = y * size;
      for (let x = 16; x <= 144; x++) {
        const i = row + x;
        if (!bgOcc[i]) continue;
        let col = bgCol[i];
        const dk = dropKind[i];
        if (dk === 1) col = lerpColor(col, P.dropOut, 0.36 + 0.64 * op);
        else if (dk === 2) col = lerpColor(col, dropCol[i], op);
        else if (dk === 3) col = lerpColor(col, dropCol[i], Math.min(1, op * 0.70 + 0.30));
        data[i] = col;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return opacity_hi;
},
function(){
const boldtext_hi = (() => {
  // 太字　12fps・48コマ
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
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpColor(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const idx = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpColor(src[idx], src[idx + 1], f - idx);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const P = {
    outD: hex("#0d1024"), outM: hex("#1a2654"), outL: hex("#324f9e"),
    extrude: hex("#141f47"), white: hex("#eefcff")
  };
  const navyR = makeRamp(["#172557", "#233c85", "#3660ba", "#5d99ed", "#9cd9ff", "#e8fbff"], 16);

  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  function inRoundBowl(x, y, xL, cx, cy, rx, ry) {
    if (x < xL) return false;
    if (x <= cx) return Math.abs(y - cy) <= ry;
    const dx = (x - cx) / rx;
    const dy = (y - cy) / ry;
    return dx * dx + dy * dy <= 1.0;
  }

  function sampleB(x, y, grow) {
    const stemL = 38.0 - grow * 1.6;
    const topY = 23.0 - grow * 1.0;
    const botY = 131.0 + grow * 1.0;
    const midY = 74.5;

    const uORX = 31.0 + grow * 2.6, uORY = 27.0 + grow * 1.2;
    const uCX = 79.0 + grow * 0.9, uCY = topY + uORY;
    const lORX = 36.0 + grow * 2.9, lORY = 30.0 + grow * 1.2;
    const lCX = 82.0 + grow * 0.9, lCY = botY - lORY;

    const inStem = x >= stemL && x <= 62.5 + grow * 1.6 && y >= topY && y <= botY;
    const inTop = inRoundBowl(x, y, stemL, uCX, uCY, uORX, uORY);
    const inBot = inRoundBowl(x, y, stemL, lCX, lCY, lORX, lORY);
    const inCross = x >= stemL && x <= 82.0 + grow * 1.2 && y >= midY - 8.5 - grow * 0.6 && y <= midY + 8.5 + grow * 0.6;
    if (!inStem && !inTop && !inBot && !inCross) return false;

    const holeL = 62.0 + grow * 1.6;
    const uHoleRX = Math.max(10.5, 17.5 - grow * 1.0);
    const uHoleRY = Math.max(8.5, 12.2 - grow * 0.8);
    const lHoleRX = Math.max(13.0, 20.5 - grow * 1.1);
    const lHoleRY = Math.max(10.0, 14.8 - grow * 0.9);
    const inUpperHole = inRoundBowl(x, y, holeL, uCX - 1.5, uCY + 0.5, uHoleRX, uHoleRY);
    const inLowerHole = inRoundBowl(x, y, holeL, lCX - 1.0, lCY - 0.5, lHoleRX, lHoleRY);
    return !inUpperHole && !inLowerHole;
  }

  function wavePulse(t, center, width) {
    let d = Math.abs(t - center);
    d = Math.min(d, 48 - d);
    return d >= width ? 0 : 0.5 * (1 + Math.cos((d / width) * Math.PI));
  }

  const face = new Uint8Array(size * size);
  const workCol = new Uint32Array(size * size);
  const workOcc = new Uint8Array(size * size);

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const bold = wavePulse(t, 20, 15);
    const grow = bold * 4.8;
    const sheenPos = -10 + ((t + 4) % 48) * 4.8;

    face.fill(0);
    workCol.fill(0);
    workOcc.fill(0);

    for (let y = 12; y < size - 12; y++) {
      for (let x = 22; x < size - 14; x++) {
        if (sampleB(x, y, grow)) face[y * size + x] = 1;
      }
    }

    // 3D deep navy side extrusion shifted down-right (+7, +7)
    for (let y = 12; y < size - 16; y++) {
      for (let x = 22; x < size - 18; x++) {
        if (!face[y * size + x]) continue;
        for (let k = 1; k <= 7; k++) {
          const di = (y + k) * size + (x + k);
          workCol[di] = k > 5 ? P.outD : P.extrude;
          workOcc[di] = 1;
        }
      }
    }

    // Sculpted glossy front face + sky-blue diagonal sweep!
    for (let y = 12; y < size - 12; y++) {
      const row = y * size;
      for (let x = 22; x < size - 14; x++) {
        const i = row + x;
        if (!face[i]) continue;
        const isEdgeTL = !face[i - size] || !face[i - 1] || !face[i - size * 2] || !face[i - 2];
        const isEdgeBR = !face[i + size] || !face[i + 1];
        let v = 0.34 - ((y - 22) / 110) * 0.16 + bold * 0.30;
        if (isEdgeTL) v += 0.24;
        else if (isEdgeBR) v -= 0.18;
        const dSheen = Math.abs((x * 0.78 + y * 0.62) - sheenPos);
        if (dSheen < 7.5) v = 0.98;
        else if (dSheen < 17) v += 0.24;
        workCol[i] = v > 0.94 ? P.white : sampleRamp(navyR, v, x, y, 0.05);
        workOcc[i] = 2;
      }
    }

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (workOcc[i]) { data[i] = workCol[i]; continue; }
        if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - size] || workOcc[i + size]) {
          data[i] = y > 96 ? P.outD : y < 44 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return boldtext_hi;
},
function(){
const yensign_hi = (() => {
  // 円記号　12fps・48コマ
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
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpColor(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const idx = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpColor(src[idx], src[idx + 1], f - idx);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const P = {
    outD: hex("#281612"), outM: hex("#6e3812"), outL: hex("#a86516"),
    white: hex("#fffce0")
  };
  const goldR = makeRamp(["#5c2b0e", "#944e12", "#cc8218", "#f2b829", "#ffe05c", "#fff5a8", "#fffce0"], 16);

  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  function inBar(px, py, cx, cy, halfW, halfH) {
    return Math.abs(px - cx) <= halfW && Math.abs(py - cy) <= halfH;
  }
  function inDiagArm(px, py, ax, ay, bx, by, halfThick) {
    if (py < ay || py > by + 4) return false;
    const u = (py - ay) / (by - ay);
    return Math.abs(px - (ax + (bx - ax) * u)) <= halfThick;
  }
  function wavePulse(t, center, width) {
    let d = Math.abs(t - center);
    d = Math.min(d, 48 - d);
    return d >= width ? 0 : 0.5 * (1 + Math.cos((d / width) * Math.PI));
  }

  const face = new Uint8Array(size * size);
  const workCol = new Uint32Array(size * size);
  const workOcc = new Uint8Array(size * size);

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const s1 = wavePulse(t, 12, 10);
    const s2 = wavePulse(t, 24, 10);
    const dx1 = Math.round(-8.0 * s1);
    const dx2 = Math.round(8.0 * s2);
    const sheenY = 10 + ((t + 2) % 48) * 3.4;

    face.fill(0);
    workCol.fill(0);
    workOcc.fill(0);

    // Classic Y-fork + vertical stem + twin parallel sliding horizontal bars (spanning y=20..136, x=32..128)
    for (let y = 18; y <= 140; y++) {
      for (let x = 22; x <= 138; x++) {
        const inLeft = inDiagArm(x, y, 44, 21, 77, 74, 11.5);
        const inRight = inDiagArm(x, y, 110, 21, 77, 74, 11.5);
        const inStem = x >= 66 && x <= 88 && y >= 65 && y <= 133;
        const inTop = inBar(x, y, 77 + dx1, 84, 34, 6.2);
        const inBot = inBar(x, y, 77 + dx2, 108, 34, 6.2);
        if (inLeft || inRight || inStem || inTop || inBot) face[y * size + x] = 1;
      }
    }

    // Thick 3D metallic bronze-gold extrusion shifted down-right (+7, +7)
    for (let y = 18; y <= 136; y++) {
      for (let x = 22; x <= 134; x++) {
        if (!face[y * size + x]) continue;
        for (let k = 1; k <= 7; k++) {
          const di = (y + k) * size + (x + k);
          workCol[di] = k > 5 ? goldR[0] : goldR[2];
          workOcc[di] = 1;
        }
      }
    }

    // Front rich golden face with crisp chamfer bevels & traveling downward sheen!
    for (let y = 18; y <= 140; y++) {
      const row = y * size;
      for (let x = 22; x <= 138; x++) {
        const i = row + x;
        if (!face[i]) continue;
        const isEdgeTL = !face[i - size] || !face[i - 1] || !face[i - size * 2] || !face[i - 2];
        const isEdgeBR = !face[i + size] || !face[i + 1];
        let v = 0.54 - ((y - 21) / 112) * 0.22 - ((x - 77) / 60) * 0.08;
        if (isEdgeTL) v += 0.22;
        else if (isEdgeBR) v -= 0.20;
        const dSheen = Math.abs((y + (x - 77) * 0.22) - sheenY);
        if (dSheen < 5.5) v = 0.98;
        else if (dSheen < 12.0) v += 0.24;
        workCol[i] = v > 0.94 ? P.white : sampleRamp(goldR, v, x, y, 0.05);
        workOcc[i] = 2;
      }
    }

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (workOcc[i]) { data[i] = workCol[i]; continue; }
        if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - size] || workOcc[i + size]) {
          data[i] = y > 96 ? P.outD : y < 44 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return yensign_hi;
}
]);
