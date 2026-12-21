window.pixelBatch("2071-hi",[
function(){
const mahjongtile_hi = (() => {
  // 麻雀牌　12fps・60コマ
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
    outD: hex("#1d1729"), outM: hex("#3b3a52"), outL: hex("#266e56"),
    white: hex("#fffef9"), groove: hex("#192e3d")
  };
  const ivoryR = makeRamp(["#8c6b52", "#bd9573", "#dfc09d", "#f5e3c6", "#fcf5e3", "#fffdf7"], 14);
  const jadeR = makeRamp(["#093d2d", "#0e6948", "#1f9e6b", "#48c98e", "#8ee8be"], 12);
  const redR = makeRamp(["#6e1424", "#ab1c2e", "#e32d3b", "#ff706e", "#ffb8b3"], 12);
  const tealR = makeRamp(["#103047", "#145d6e", "#1c8f8f", "#45c4b8", "#9ef0e6"], 12);

  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  function rrectDist(px, py, cx, cy, hw, hh, r) {
    const dx = Math.abs(px - cx) - (hw - r);
    const dy = Math.abs(py - cy) - (hh - r);
    return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
  }

  // Pre-render the detailed front face of the 1-pin (一筒) mahjong tile (w=84, h=110)
  const tw = 84, th = 110;
  const fCol = new Uint32Array(tw * th);
  const fOcc = new Uint8Array(tw * th);
  const tcx = 42, tcy = 55;

  for (let y = 0; y < th; y++) {
    for (let x = 0; x < tw; x++) {
      const d = rrectDist(x, y, tcx, tcy, 40.5, 53.5, 11);
      if (d > 0) continue;
      const i = y * tw + x;
      fOcc[i] = 1;
      const dx = x - tcx, dy = y - tcy;
      const r = Math.hypot(dx, dy);

      // Glossy ivory resin face gradient
      let v = 0.80 - (dx / 84) * 0.14 - (dy / 110) * 0.22;
      if (d > -3.8) v += (dx + dy < 0 ? 0.14 : -0.18);
      if (dx < -10 && dy < -18 && Math.abs(dx + dy + 28) < 12) v = 0.96;
      fCol[i] = v > 0.93 ? P.white : sampleRamp(ivoryR, v, x, y, 0.05);

      // Engraved classic 1-pin (一筒) ornate concentric flower-wheel medallion!
      if (r <= 32.5) {
        const ang = Math.atan2(dy, dx);
        if (r > 29.0) {
          // Outer dark-teal engraved circle ring
          fCol[i] = sampleRamp(tealR, 0.26 + (-dx - dy) * 0.012, x, y, 0.04);
        } else if (r > 24.5) {
          // Scalloped teal petal border
          const petal = Math.sin(ang * 12);
          fCol[i] = petal > -0.15 ? sampleRamp(tealR, 0.42 + petal * 0.25 + (-dy * 0.008), x, y, 0.04) : ivoryR[10];
        } else if (r > 20.5) {
          // Cream recessed ring groove
          fCol[i] = sampleRamp(ivoryR, 0.65 - (dy / 30) * 0.12, x, y, 0.04);
        } else if (r > 12.2) {
          // Rich crimson 8-petal floral wheel ring!
          const lobe = Math.sin(ang * 8);
          if (lobe > -0.20) {
            fCol[i] = sampleRamp(redR, 0.40 + lobe * 0.26 + (-dx - dy) * 0.010, x, y, 0.04);
          } else {
            fCol[i] = sampleRamp(tealR, 0.28, x, y, 0.04);
          }
        } else if (r > 9.4) {
          // Cream inner separation ring
          fCol[i] = sampleRamp(jadeR, 0.56 - (dy / 20) * 0.15, x, y, 0.04);
        } else if (r > 6.5) {
          fCol[i] = ivoryR[12];
        } else {
          // Glossy ruby-red central cabochon circle dot
          const u = dx / 6.5, vv = dy / 6.5;
          const nz = Math.sqrt(Math.max(0, 1 - u * u - vv * vv));
          const rv = 0.24 + clamp(-u * 0.45 - vv * 0.52 + nz * 0.72, 0, 1) * 0.72;
          fCol[i] = rv > 0.88 ? P.white : sampleRamp(redR, rv, x, y, 0.04);
        }
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function sparkle(cx, cy, r) {
    for (let i = -r; i <= r; i++) {
      const col = Math.abs(i) <= Math.ceil(r * 0.5) ? P.white : ivoryR[13];
      if (cx + i >= 0 && cx + i < size) data[cy * size + (cx + i)] = col;
      if (cy + i >= 0 && cy + i < size) data[(cy + i) * size + cx] = col;
    }
  }

  const workCol = new Uint32Array(size * size);
  const workOcc = new Uint8Array(size * size);

  return function(frame = 0) {
    const t = ((frame % 60) + 60) % 60;
    const tilt = pulse(t, 7, 23, 29, 46);
    const eTilt = tilt * tilt * (3 - 2 * tilt);
    const sy = 1.0 - 0.14 * eTilt;
    // Slight oblique 3D depth vector pointing up-right: ivory mid layer + jade green rear layer
    const pivX = 68, pivY = 132;
    const depthX = 24, depthY = -14;

    workCol.fill(0);
    workOcc.fill(0);

    // 1) Extrude green jade back layer + warm ivory middle layer
    for (let k = 12; k >= 1; k--) {
      const u = k / 12;
      const ox = pivX + depthX * u;
      const oy = pivY + depthY * u;
      const isJade = u > 0.62;
      const shade = isJade ? (0.48 - (u - 0.62) * 0.55) : (0.58 - u * 0.35);
      for (let y = 0; y < th; y++) {
        const py = Math.round(oy + (y - th + 6) * sy);
        if (py < 2 || py >= size - 2) continue;
        const row = y * tw;
        for (let x = 0; x < tw; x++) {
          if (!fOcc[row + x]) continue;
          const px = Math.round(ox - tcx + x);
          if (px < 2 || px >= size - 2) continue;
          const di = py * size + px;
          // Top edge lit brighter than right side wall
          const sideMod = y < 14 ? 0.22 : (x > tw - 16 ? -0.18 : 0);
          workCol[di] = sampleRamp(isJade ? jadeR : ivoryR, shade + sideMod, px, py, 0.05);
          workOcc[di] = isJade ? 2 : 1;
        }
      }
    }

    // 2) Crisp front face with carved 1-pin medallion
    for (let y = 0; y < th; y++) {
      const py = Math.round(pivY + (y - th + 6) * sy);
      if (py < 2 || py >= size - 2) continue;
      const row = y * tw;
      for (let x = 0; x < tw; x++) {
        const col = fCol[row + x];
        if (!col) continue;
        const px = Math.round(pivX - tcx + x);
        if (px < 2 || px >= size - 2) continue;
        const di = py * size + px;
        workCol[di] = col;
        workOcc[di] = 3;
      }
    }

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        const o = workOcc[i];
        if (o) {
          // Subtle crisp ridge line between green back and ivory layer
          if (o === 3 && workOcc[i + 1] === 1 && x > 100) data[i] = ivoryR[3];
          else data[i] = workCol[i];
          continue;
        }
        const n = workOcc[i - 1] || workOcc[i + 1] || workOcc[i - size] || workOcc[i + size];
        if (n) {
          data[i] = n === 2 && y < 74 ? P.outL : y > 108 ? P.outD : P.outM;
        }
      }
    }

    // Traveling specular glint tracing smoothly around engraved flower circle
    const sweep = t - 10;
    if (sweep > 0 && sweep < 38) {
      const thS = sweep * Math.PI / 19;
      const sx = Math.round(pivX - Math.sin(thS) * 30);
      const syP = Math.round(pivY + (-49 + Math.cos(thS) * 30) * sy);
      sparkle(sx, syP, sweep % 9 === 0 ? 5 : 3);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return mahjongtile_hi;
},
function(){
const chessboard_hi = (() => {
  // チェス盤　12fps・72コマ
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
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function sNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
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
    outD: hex("#231420"), outM: hex("#4d252b"), outL: hex("#7d473a"),
    sheen: hex("#fff7d6")
  };
  const lightSqR = makeRamp(["#ab6e41", "#cc9158", "#e8b976", "#fadb98", "#fff0be"], 12);
  const darkSqR = makeRamp(["#2f161b", "#452024", "#612c26", "#803d2e", "#9e5238"], 12);
  const frameR = makeRamp(["#381a1f", "#5e2a28", "#8a4232", "#b56341", "#db8a5a", "#f2b47c"], 14);

  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  // Trapezoidal perspective projection matching chessboard_16bit!
  // Top edge y=38 (hw=46), Bottom front edge y=106 (hw=64), Side height=16px down to y=122
  const cx = 80, yTop = 38, yBot = 104;
  const hwTop = 46, hwBot = 65;

  const baseCol = new Uint32Array(size * size);
  const baseOcc = new Uint8Array(size * size);
  const sqMask = new Uint8Array(size * size); // 0=frame, 1=lightSq, 2=darkSq

  for (let y = yTop; y <= yBot + 18; y++) {
    if (y <= yBot) {
      // Top board surface mapped perspectively into (u in [-1..1], v in [0..1])
      // Perspective-corrected vertical coordinate for crisp even 8 rows!
      const sy = (y - yTop) / (yBot - yTop);
      const hw = hwTop + (hwBot - hwTop) * sy;
      // Nonlinear depth mapping gives realistic receding square proportions
      const vPersp = (sy * 0.72) / (1.0 - sy * 0.28);
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        if (Math.abs(u) > 1.0) continue;
        const i = y * size + x;
        baseOcc[i] = 1;

        // Thick outer wooden mitered rim border (inner 8x8 playing grid in |u|<=0.89, v in [0.08..0.92])
        const iu = (u + 0.89) / 1.78;
        const iv = (vPersp - 0.08) / 0.84;
        if (iu < 0 || iu >= 1 || iv < 0 || iv >= 1) {
          const isEdgeBevel = y === yTop || y === yBot || Math.abs(u) > 0.96;
          const isInnerGroove = Math.abs(iu) < 0.015 || Math.abs(iu - 1) < 0.015 || Math.abs(iv) < 0.015 || Math.abs(iv - 1) < 0.015;
          const grain = (Math.sin((Math.abs(u) > 0.89 ? x * 0.55 : y * 0.55) + sNoise(x * 0.08, y * 0.08) * 2.2) * 0.5 + 0.5) * 0.12 - 0.06;
          let fv = 0.56 - sy * 0.12 - u * 0.10 + grain;
          if (isInnerGroove) fv = 0.18;
          else if (y === yBot || y === yBot - 1) fv = 0.78 - Math.abs(u) * 0.10;
          else if (isEdgeBevel && y < yBot - 2) fv += (u < 0 ? 0.18 : -0.10);
          baseCol[i] = sampleRamp(frameR, fv, x, y, 0.06);
          continue;
        }

        // Crisp 8x8 alternating wood parquet checkerboard!
        const colIdx = Math.min(7, Math.floor(iu * 8));
        const rowIdx = Math.min(7, Math.floor(iv * 8));
        const isLight = ((colIdx + rowIdx) & 1) === 0;
        const gSeed = colIdx * 17 + rowIdx * 29;
        const grain = (Math.sin((iu * 28 + gSeed) + sNoise(iu * 12, iv * 24 + gSeed) * 2.1) * 0.5 + 0.5) * 0.14 - 0.07;
        let sv = (isLight ? 0.62 : 0.48) - u * 0.12 - sy * 0.10 + grain;
        // Subtle bevel hairline separating inlaid wood squares
        const cu = (iu * 8) - colIdx, cv = (iv * 8) - rowIdx;
        if (cu < 0.05 || cv < 0.05) sv -= 0.10;
        sqMask[i] = isLight ? 1 : 2;
        baseCol[i] = sampleRamp(isLight ? lightSqR : darkSqR, sv, x, y, 0.05);
      }
    } else {
      // Thick beveled front side slab of wooden chessboard with corner brass/wood feet!
      const ly = y - yBot;
      const inFoot = ly > 12;
      for (let x = cx - hwBot; x <= cx + hwBot; x++) {
        if (inFoot && Math.abs(x - cx) < hwBot - 22) continue;
        const i = y * size + x;
        baseOcc[i] = 1;
        const u = (x - cx) / hwBot;
        const grain = (Math.sin(y * 0.6 + sNoise(x * 0.07, y * 0.15) * 2.4) * 0.5 + 0.5) * 0.12 - 0.06;
        let fv = 0.42 - (ly / 16) * 0.24 - u * 0.08 + grain;
        if (ly === 1 || ly === 2) fv += 0.22; // front lip bevel catching overhead light
        if (ly === 11 || ly === 12) fv -= 0.18;
        if (inFoot) fv = 0.18 + (u < -0.5 ? 0.08 : 0);
        baseCol[i] = sampleRamp(frameR, fv, x, y, 0.06);
      }
    }
  }

  // Compute outline once
  const preCol = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    const row = y * size;
    for (let x = 1; x < size - 1; x++) {
      const i = row + x;
      if (baseOcc[i]) {
        preCol[i] = baseCol[i];
        continue;
      }
      if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - size] || baseOcc[i + size]) {
        preCol[i] = y > 106 ? P.outD : y < 44 ? P.outL : P.outM;
      }
    }
  }

  return function(frame = 0) {
    data.set(preCol);
    const t = ((frame % 72) + 72) % 72;
    // Soft pane-shaped glossy diagonal light reflection gliding across the 8x8 wooden board!
    const shineX = -20 + t * 3.1;
    for (let y = yTop + 3; y < yBot - 3; y++) {
      const row = y * size;
      for (let x = 18; x < 142; x++) {
        const i = row + x;
        const sm = sqMask[i];
        if (!sm) continue;
        const d = shineX - (x + y * 0.62);
        // Double pane split reflection (like sunlight through panes!)
        if (d < 0 || d > 22 || (d > 12 && d < 16)) continue;
        const strength = (d > 5 && d < 10) ? 0.56 : 0.28;
        data[i] = lerpColor(data[i], sm === 1 ? P.sheen : frameR[12], strength);
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return chessboard_hi;
},
function(){
const puzzlecube_hi = (() => {
  // 立体パズル　12fps・72コマ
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
    outD: hex("#141021"), outM: hex("#282138"),
    seam: hex("#191426"), innerCore: hex("#2e253b"), white: hex("#ffffff")
  };
  const stickerRamps = [
    makeRamp(["#751126", "#bd1c31", "#f03842", "#ff877d"], 10), // 0 red
    makeRamp(["#112a78", "#1f4ec2", "#3a84f5", "#8cd4ff"], 10), // 1 blue
    makeRamp(["#8f4a0a", "#cf880c", "#ffcb1b", "#fff68f"], 10), // 2 yellow
    makeRamp(["#054a32", "#0a874c", "#1ec96b", "#8cf7ae"], 10), // 3 green
    makeRamp(["#6e7b99", "#a3b5d1", "#dbe6f7", "#ffffff"], 10), // 4 white
    makeRamp(["#7d2309", "#bd490e", "#ff751f", "#ffbe73"], 10)  // 5 orange
  ];

  const faceColors = [
    [1, 2, 0, 3, 0, 4, 2, 0, 1], // front (+z)
    [5, 4, 3, 4, 1, 3, 1, 3, 2], // right (+x)
    [3, 5, 2, 2, 2, 0, 4, 1, 4], // top (+y)
    [3, 5, 1, 0, 5, 0, 4, 2, 3]  // left (-x)
  ];

  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  const workCol = new Uint32Array(size * size);
  const workOcc = new Uint8Array(size * size);

  // Fast analytical vertical-column slab ray-intersection (identical math to 16bit upgraded to high-res rounded glossy tiles!)
  function renderSlab(angle, hTop, hBot, isTopLayer) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const scale = 0.50;
    const halfBox = 39.0; // cube total width ~78*sqrt(2) ≈ 110..124px diagonal!
    const cell = 26.0;    // 3 * 26 = 78
    const ox = 80, oy = 46;

    for (let u = -58; u <= 58; u++) {
      const x = ox + u;
      if (x < 2 || x >= size - 2) continue;

      let xbMin = -1e9, xbMax = 1e9;
      if (Math.abs(s) > 0.0001) {
        const a = (-halfBox - u * c) / (-s);
        const b = (halfBox - u * c) / (-s);
        xbMin = Math.min(a, b); xbMax = Math.max(a, b);
      } else if (Math.abs(u * c) > halfBox) continue;

      let zbMin = -1e9, zbMax = 1e9;
      if (Math.abs(c) > 0.0001) {
        const a = (-halfBox - u * s) / c;
        const b = (halfBox - u * s) / c;
        zbMin = Math.min(a, b); zbMax = Math.max(a, b);
      } else if (Math.abs(u * s) > halfBox) continue;

      const near = Math.min(xbMax, zbMax);
      const far = Math.max(xbMin, zbMin);
      if (far > near) continue;

      const yStart = Math.max(2, Math.ceil(oy + hTop + far * scale));
      const yEnd = Math.min(size - 3, Math.floor(oy + hBot + near * scale));
      for (let y = yStart; y <= yEnd; y++) {
        const h = (y - oy) - near * scale;
        const isTopFace = h < hTop;
        const w = isTopFace ? ((y - oy) - hTop) / scale : near;
        const lx = u * c - w * s;
        const lz = u * s + w * c;

        let sideIdx;
        let ti, tj;
        if (isTopFace) {
          sideIdx = 2;
          ti = clamp(lx + halfBox, 0, 77.99);
          tj = clamp(lz + halfBox, 0, 77.99);
        } else {
          if (xbMax < zbMax) {
            sideIdx = lx > 0 ? 1 : 3;
            ti = clamp((sideIdx === 1 ? -lz : lz) + halfBox, 0, 77.99);
          } else {
            sideIdx = 0;
            ti = clamp(lx + halfBox, 0, 77.99);
          }
          tj = clamp(h, 0, 77.99);
        }

        const di = y * size + x;
        workOcc[di] = isTopLayer ? 2 : 1;

        // If looking down at top face of LOWER slab during upper twist, shade as dark internal ABS core
        if (isTopFace && !isTopLayer) {
          workCol[di] = Math.hypot(lx, lz) < 28 ? P.innerCore : P.seam;
          continue;
        }

        const colCell = Math.floor(ti / cell);
        const rowCell = Math.floor(tj / cell);
        const tileId = faceColors[sideIdx][rowCell * 3 + colCell];
        const a = (ti - colCell * cell) / cell; // 0..1 inside sticker cell
        const b = (tj - rowCell * cell) / cell;

        // Rounded square glossy sticker bevel inside dark ABS plastic border!
        const da = Math.max(Math.abs(a - 0.5) - 0.30, 0);
        const db = Math.max(Math.abs(b - 0.5) - 0.30, 0);
        const dRound = Math.hypot(da, db);
        if (dRound > 0.12) {
          workCol[di] = P.seam;
          continue;
        }

        // Rich directional face lighting + soft glossy specular rim bevel on each square sticker!
        let baseLit = sideIdx === 2 ? 0.72 : sideIdx === 3 ? 0.58 : sideIdx === 0 ? 0.54 : 0.34;
        if (b < 0.14 || (a < 0.14 && sideIdx === 2)) baseLit += 0.18;
        if (b > 0.86 || a > 0.86) baseLit -= 0.16;
        // Diagonal plastic sheen sweep inside each glossy tile
        if (a + b < 0.65 && sideIdx !== 1) baseLit += 0.12;
        if (dRound > 0.08 && a + b > 1.0) baseLit -= 0.14;
        workCol[di] = sampleRamp(stickerRamps[tileId], baseLit, x, y, 0.05);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 72) + 72) % 72;
    const motion = pulse(t, 6, 32, 40, 66);
    const turn = (1 - Math.cos(motion * Math.PI)) * Math.PI / 4; // 0 -> 90 deg -> 0

    workCol.fill(0);
    workOcc.fill(0);

    // Lower 2 rows stay fixed at isometric angle -0.64, top row twists smoothly!
    renderSlab(-0.64, 26, 78, false);
    renderSlab(-0.64 + turn, 0, 26, true);

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (workOcc[i]) {
          data[i] = workCol[i];
          continue;
        }
        if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - size] || workOcc[i + size]) {
          data[i] = y > 96 ? P.outD : P.outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return puzzlecube_hi;
},
function(){
const bamboocopter_hi = (() => {
  // 竹とんぼ　12fps・54コマ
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
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function sNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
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
    outD: hex("#291a20"), outM: hex("#59321d"), outL: hex("#8c5527"),
    white: hex("#fffdf2")
  };
  const bambooR = makeRamp(["#4d2614", "#7d401b", "#ad6023", "#d48633", "#f0b04e", "#fcd576", "#fff0ad"], 16);

  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const workCol = new Uint32Array(size * size);
  const workOcc = new Uint8Array(size * size);

  return function(frame = 0) {
    const t = ((frame % 54) + 54) % 54;
    const a = t * Math.PI / 27;
    // Floats gently up & down over 14px vertical stroke; full height ~110 + 14 = 124px (~77.5% occ)
    const liftY = Math.round(7 - 7 * Math.cos(a));
    const spin = a * 3 + 0.35 * Math.sin(a);
    const cs = Math.cos(spin), sn = Math.sin(spin);

    const cx = 80;
    const hubY = 58 - liftY; // hub moves from 58 up to 44, bottom shaft tip moves from 142 up to 128!

    workCol.fill(0);
    workOcc.fill(0);

    // 1) Slender vertical rounded bamboo shaft descending from hub down to tip
    const shaftLen = 84;
    for (let dy = 0; dy <= shaftLen; dy++) {
      const y = hubY + dy;
      const hw = dy > shaftLen - 4 ? 5.2 * Math.sqrt(Math.max(0, 1 - Math.pow((dy - (shaftLen - 4)) / 4.2, 2))) : 4.8;
      for (let x = Math.floor(cx - hw - 1); x <= Math.ceil(cx + hw + 1); x++) {
        const u = (x - cx) / hw;
        if (Math.abs(u) > 1) continue;
        const nz = Math.sqrt(Math.max(0, 1 - u * u));
        const fib = (Math.sin(x * 1.3 + sNoise(x * 0.25, y * 0.08) * 1.8) * 0.05);
        let v = 0.26 + nz * 0.50 - u * 0.22 + fib;
        // Authentic subtle bamboo node ring joints
        if (Math.abs(dy - 26) < 1.8 || Math.abs(dy - 62) < 1.8) v -= 0.24;
        else if (Math.abs(dy - 28) < 1.4 || Math.abs(dy - 64) < 1.4) v += 0.14;
        if (dy < 8) v -= 0.20;
        const i = y * size + x;
        workCol[i] = sampleRamp(bambooR, v, x, y, 0.05);
        workOcc[i] = 1;
      }
    }

    // 2) Horizontally spinning twisted bamboo airfoil wing blade (oblique perspective 3D view!)
    // Blade total span = 128px (halfLen 64px, fits neatly inside x=16..144 -> 80% occ!)
    const halfLen = 63;
    const halfChord = 11.5;
    for (let y = hubY - 30; y <= hubY + 30; y++) {
      const dy = y - hubY;
      for (let x = 12; x <= 148; x++) {
        const dx = x - cx;
        // Inverse project oblique foreshortened plane (vertical compressed 2.7x)
        const sLocal = dx * cs + (dy * 2.7) * sn;
        const wLocal = -dx * sn + (dy * 2.7) * cs;
        if (Math.abs(sLocal) > halfLen) continue;
        const uS = sLocal / halfLen; // -1..1 tip-to-tip
        // Tapered rounded paddle tips & slight pinched center waist around shaft hole
        const tipRound = Math.abs(uS) > 0.78 ? Math.sqrt(Math.max(0, 1 - Math.pow((Math.abs(uS) - 0.78) / 0.22, 2))) : 1.0;
        const waist = 0.76 + 0.24 * Math.min(1, Math.abs(uS) / 0.35);
        const effChord = halfChord * tipRound * waist;
        if (Math.abs(wLocal) > effChord) continue;

        const i = y * size + x;
        const wn = wLocal / Math.max(0.5, effChord);
        // Pitch twist angle flips opposite across the hub (classic aerodynamic taketombo twist!)
        const twistShade = Math.sin(uS * 1.4) * wn * 0.44;
        const grain = (Math.sin(wLocal * 0.75 + sNoise(sLocal * 0.08, wLocal * 0.3) * 1.6) * 0.5 + 0.5) * 0.12 - 0.06;
        let v = 0.56 + twistShade + (sn > 0 ? 0.08 : -0.04) + grain;
        if (Math.abs(uS) < 0.15) v -= 0.12;
        if (wn < -0.65) v += 0.16;
        if (wn > 0.70) v -= 0.18;
        // Lower edge wooden thickness bevel (2px solid dark wood rim underneath)
        workCol[i] = v > 0.94 ? P.white : sampleRamp(bambooR, v, x, y, 0.06);
        workOcc[i] = 2;
        if (y + 2 < size && !workOcc[(y + 2) * size + x]) {
          workCol[(y + 2) * size + x] = bambooR[2];
          workOcc[(y + 2) * size + x] = 3;
        }
      }
    }

    // 3) Rounded wooden peg top hub protruding slightly through center of blade
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const r = Math.hypot(dx, dy * 1.15);
        if (r > 4.9) continue;
        const i = (hubY + dy) * size + (cx + dx);
        const nz = Math.sqrt(Math.max(0, 1 - (r / 4.9) ** 2));
        workCol[i] = sampleRamp(bambooR, 0.32 + nz * 0.56 - dx * 0.05 - dy * 0.06, cx + dx, hubY + dy, 0.05);
        workOcc[i] = 4;
      }
    }

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (workOcc[i]) {
          data[i] = workCol[i];
          continue;
        }
        if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - size] || workOcc[i + size]) {
          data[i] = y > hubY + 12 ? P.outD : y < hubY - 4 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return bamboocopter_hi;
},
function(){
const papercrane_hi = (() => {
  // 折り鶴　12fps・60コマ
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
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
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
    outD: hex("#2e1222"), outM: hex("#63142d"), outL: hex("#99213a")
  };
  const redR = makeRamp(["#6e112b", "#a31a34", "#d62941", "#f5484e", "#ff7f7a", "#ffbcb3"], 14);
  const backPaperR = makeRamp(["#c98e89", "#e8c0ba", "#fae3de", "#fff7f2"], 10);

  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  function pointInTri(px, py, ax, ay, bx, by, cx, cy) {
    const d1 = (px - bx) * (ay - by) - (ax - bx) * (py - by);
    const d2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy);
    const d3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay);
    return !(((d1 < 0) || (d2 < 0) || (d3 < 0)) && ((d1 > 0) || (d2 > 0) || (d3 > 0)));
  }

  function fillFacet(bufCol, bufOcc, ax, ay, bx, by, cx, cy, ramp, vTop, vBot, layerId) {
    const x0 = Math.max(2, Math.floor(Math.min(ax, bx, cx)));
    const x1 = Math.min(size - 3, Math.ceil(Math.max(ax, bx, cx)));
    const y0 = Math.max(2, Math.floor(Math.min(ay, by, cy)));
    const y1 = Math.min(size - 3, Math.ceil(Math.max(ay, by, cy)));
    const ySpan = Math.max(1, y1 - y0);
    for (let y = y0; y <= y1; y++) {
      const fy = (y - y0) / ySpan;
      for (let x = x0; x <= x1; x++) {
        if (!pointInTri(x, y, ax, ay, bx, by, cx, cy)) continue;
        const grain = (hash2(x, y) - 0.5) * 0.04;
        const v = vTop + (vBot - vTop) * fy + grain;
        const i = y * size + x;
        bufCol[i] = sampleRamp(ramp, v, x, y, 0.06);
        bufOcc[i] = layerId;
      }
    }
  }

  const workCol = new Uint32Array(size * size);
  const workOcc = new Uint8Array(size * size);

  return function(frame = 0) {
    const t = ((frame % 60) + 60) % 60;
    const a = t * Math.PI / 30;
    const flap = Math.sin(a);
    const dy = Math.round(3.8 * Math.sin(a - 0.6));

    workCol.fill(0);
    workOcc.fill(0);

    // 1) Far rear wing rising up from back shoulder
    const farTipX = 110 - flap * 3.5, farTipY = 34 + dy + flap * 14;
    fillFacet(workCol, workOcc, 64, 82 + dy, 90, 82 + dy, farTipX, farTipY, redR, 0.80, 0.44, 1);
    fillFacet(workCol, workOcc, 64, 82 + dy, 74, 86 + dy, farTipX, farTipY, redR, 0.55, 0.25, 1);

    // 2) Slender pointed left tail rising cleanly up-left
    fillFacet(workCol, workOcc, 60, 91 + dy, 74, 79 + dy, 22, 47 + dy, redR, 0.72, 0.36, 2);
    fillFacet(workCol, workOcc, 60, 91 + dy, 70, 106 + dy, 22, 47 + dy, redR, 0.42, 0.14, 2);

    // 3) Slender neck rising up-right with crisp folded downward beak on right!
    fillFacet(workCol, workOcc, 90, 82 + dy, 103, 96 + dy, 121, 44 + dy, redR, 0.66, 0.34, 2);
    fillFacet(workCol, workOcc, 90, 82 + dy, 110, 64 + dy, 121, 44 + dy, redR, 0.82, 0.48, 2);
    // Head + downward folded beak triangle
    fillFacet(workCol, workOcc, 116, 43 + dy, 123, 40 + dy, 138, 55 + dy, redR, 0.74, 0.28, 3);
    fillFacet(workCol, workOcc, 116, 43 + dy, 123, 50 + dy, 138, 55 + dy, redR, 0.45, 0.18, 3);

    // 4) Central diamond folded body chest facets
    fillFacet(workCol, workOcc, 58, 89 + dy, 80, 74 + dy, 102, 89 + dy, redR, 0.82, 0.52, 3);
    fillFacet(workCol, workOcc, 58, 89 + dy, 80, 112 + dy, 102, 89 + dy, redR, 0.56, 0.20, 3);
    fillFacet(workCol, workOcc, 80, 74 + dy, 102, 89 + dy, 80, 112 + dy, redR, 0.46, 0.14, 3);

    // 5) Prominent front triangular wing flapping down/up revealing pale cream paper underside!
    const nearTipX = 36 + flap * 5;
    const nearTipY = 122 + dy - flap * 23;
    const showBack = flap < 0.25;
    if (showBack) {
      fillFacet(workCol, workOcc, 64, 91 + dy, 94, 86 + dy, nearTipX, nearTipY, redR, 0.86, 0.50, 4);
      fillFacet(workCol, workOcc, 64, 91 + dy, 74, 99 + dy, nearTipX, nearTipY, backPaperR, 0.86, 0.48, 5);
    } else {
      fillFacet(workCol, workOcc, 64, 91 + dy, 94, 86 + dy, nearTipX, nearTipY, redR, 0.90, 0.52, 4);
      fillFacet(workCol, workOcc, 84, 87 + dy, 94, 86 + dy, nearTipX, nearTipY, backPaperR, 0.82, 0.56, 5);
    }

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        const o = workOcc[i];
        if (o) {
          // Crisp origami fold crease line separating overlapping wings/body/beak
          if (o === 4 && (workOcc[i + size] === 3 || workOcc[i - size] === 3)) data[i] = P.outM;
          else if (o === 5 && workOcc[i + 1] === 4) data[i] = redR[4];
          else data[i] = workCol[i];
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
return papercrane_hi;
},
function(){
const nestingdoll_hi = (() => {
  // マトリョーシカ　12fps・72コマ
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
    outD: hex("#26101f"), outM: hex("#571828"), outL: hex("#8a2835"),
    white: hex("#fffef9"), eye: hex("#21121e"), blush: hex("#ff8f8c"),
    mouth: hex("#cc293e"), lip: hex("#ffe085"), woodRim: hex("#e3c196"), woodShad: hex("#946238")
  };
  const redR = makeRamp(["#690e26", "#99152b", "#d12636", "#f54942", "#ff8978", "#ffc7bf"], 14);
  const goldR = makeRamp(["#7a3a14", "#b8621c", "#e69629", "#ffcf4a", "#fff29e"], 12);
  const skinR = makeRamp(["#b87354", "#e0a27b", "#f7cc9e", "#ffe8c7"], 10);
  const hairR = makeRamp(["#3b151e", "#692820", "#9c4829", "#cf723a"], 10);
  const greenR = makeRamp(["#103d29", "#1d733e", "#45b547", "#8ee06c"], 10);

  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  // Smooth pear-like matryoshka body half-width profile for local y in [0 (crown) .. 96 (base)]
  function dollHW(y) {
    const u = y / 96;
    if (u < 0 || u > 1) return -1;
    if (u < 0.28) return 26.5 * Math.sqrt(Math.max(0, 1 - Math.pow((0.28 - u) / 0.28, 2)));
    if (u < 0.44) return 26.5 + Math.sin((u - 0.28) / 0.16 * Math.PI * 0.5) * 4.5;
    if (u < 0.72) return 31.0 + Math.sin((u - 0.44) / 0.28 * Math.PI * 0.75) * 6.0;
    return 35.2 * Math.sqrt(Math.max(0, 1 - Math.pow((u - 0.72) / 0.30, 2))) + 14.0 * ((1 - u) / 0.28);
  }

  const cx = 80;
  // Pre-build tiny peeking green nesting doll head (center at x=80, y=82)
  const smCol = new Uint32Array(size * size);
  const smOcc = new Uint8Array(size * size);
  for (let y = 66; y <= 112; y++) {
    const u = (y - 66) / 46;
    const hw = 20.5 * Math.sqrt(Math.max(0, 1 - Math.pow((u - 0.52) / 0.52, 2)));
    for (let x = Math.floor(cx - hw - 1); x <= Math.ceil(cx + hw + 1); x++) {
      const dx = x - cx;
      if (Math.abs(dx) > hw) continue;
      const nx = dx / Math.max(1, hw);
      const nz = Math.sqrt(Math.max(0, 1 - nx * nx));
      const i = y * size + x;
      smOcc[i] = 1;
      // Round smiling face painted inside green hood
      const dFace = Math.hypot(dx / 13.5, (y - 84) / 11.5);
      if (dFace < 1.0) {
        if (y < 78 && Math.abs(dx) < 11) {
          smCol[i] = sampleRamp(hairR, 0.3 + nz * 0.5, x, y, 0.04);
        } else {
          let sv = 0.48 + nz * 0.44 - nx * 0.14;
          if (Math.hypot(Math.abs(dx) - 5.5, y - 85) < 2.2) smCol[i] = P.eye;
          else if (Math.hypot(Math.abs(dx) - 5.8, y - 84.3) < 0.8) smCol[i] = P.white;
          else smCol[i] = sampleRamp(skinR, sv, x, y, 0.04);
        }
      } else {
        const gv = 0.24 + nz * 0.58 - nx * 0.22;
        smCol[i] = sampleRamp(greenR, gv, x, y, 0.05);
      }
    }
  }

  // Pre-build top half (head + shawl collar y=0..61) and bottom half (wooden rim + floral belly skirt y=61..96)
  const topCol = new Uint32Array(size * size);
  const topOcc = new Uint8Array(size * size);
  const botCol = new Uint32Array(size * size);
  const botOcc = new Uint8Array(size * size);

  const baseY0 = 48; // closed doll spans y=48..144; top rises up 26px to y=22 -> total 123px (~77% occ!)
  for (let ly = 0; ly <= 96; ly++) {
    const hw = dollHW(ly);
    if (hw <= 0) continue;
    const py = baseY0 + ly;
    for (let x = Math.floor(cx - hw - 1); x <= Math.ceil(cx + hw + 1); x++) {
      const dx = x - cx;
      if (Math.abs(dx) > hw) continue;
      const nx = dx / Math.max(1, hw);
      const nz = Math.sqrt(Math.max(0, 1 - nx * nx));
      const diff = clamp(-nx * 0.48 + nz * 0.82 - (ly < 24 ? -0.25 : 0.08), 0, 1);
      const spec = Math.pow(clamp(-nx * 0.36 + nz * 0.86, 0, 1), 16);
      const i = py * size + x;

      if (ly <= 60) {
        topOcc[i] = 1;
        // Glossy wooden unpainted seam band at bottom of top half
        if (ly >= 58) {
          topCol[i] = sampleRamp(goldR, 0.36 + nz * 0.48 - nx * 0.16, x, py, 0.04);
          continue;
        }
        // Smiling painted face oval inside red babushka headscarf
        const dFace = Math.hypot(dx / 19.5, (ly - 29) / 16.5);
        if (dFace < 1.0) {
          // Warm parted chestnut hair bangs peeking inside hood
          if (ly < 21 - Math.abs(dx) * 0.12 && !(Math.abs(dx) < 5 && ly > 18)) {
            topCol[i] = sampleRamp(hairR, 0.28 + nz * 0.52 - nx * 0.14, x, py, 0.05);
            continue;
          }
          let col = sampleRamp(skinR, 0.46 + diff * 0.46, x, py, 0.05);
          // Rosy painted cheeks
          if (Math.hypot(Math.abs(dx) - 10.5, ly - 35.5) < 4.2) col = lerpColor(col, P.blush, 0.65);
          // Cute glossy round eyes + catchlight
          const dEye = Math.hypot(Math.abs(dx) - 7.8, ly - 29.0);
          if (dEye < 3.1) col = P.eye;
          if (Math.hypot(Math.abs(dx) - 8.5, ly - 28.0) < 1.1) col = P.white;
          // Little sweet crimson smile arc
          if (Math.abs(dx) < 4.2 && ly >= 37 && ly <= 39.5 && Math.abs(ly - (39.0 - (dx * dx) * 0.12)) < 1.1) col = P.mouth;
          topCol[i] = col;
        } else if (ly >= 45 && Math.abs(dx) < 18) {
          // Gold knot bow under chin!
          const dBow = Math.hypot(Math.abs(dx) - 6.5, ly - 52);
          const isKnot = Math.hypot(dx, ly - 52) < 4.2;
          if (isKnot || (dBow < 5.5 && dBow > 1.5)) {
            topCol[i] = sampleRamp(goldR, 0.34 + diff * 0.62, x, py, 0.04);
          } else {
            topCol[i] = sampleRamp(redR, 0.18 + diff * 0.68 + spec * 0.30, x, py, 0.06);
          }
        } else {
          // Glossy lacquered red headscarf with curved specular highlight!
          let rv = 0.18 + diff * 0.68 + spec * 0.32;
          if (dx < -6 && ly > 6 && ly < 22 && Math.abs(dx + 14) < 5) rv = 0.96;
          topCol[i] = rv > 0.93 ? P.white : sampleRamp(redR, rv, x, py, 0.06);
        }
      } else {
        botOcc[i] = 1;
        // Exposed inner pale wood rim edge right along horizontal seam
        if (ly <= 63) {
          botCol[i] = sampleRamp(goldR, 0.42 + nz * 0.44, x, py, 0.04);
          continue;
        }
        if (ly >= 92) {
          botCol[i] = sampleRamp(goldR, 0.24 + nz * 0.44 - nx * 0.18, x, py, 0.04);
          continue;
        }
        // Central golden-yellow painted folk flower + green leaf sprays!
        const fx = dx, fy = ly - 76;
        const fr = Math.hypot(fx, fy);
        const fang = Math.atan2(fy, fx);
        const petal = Math.sin(fang * 5) * 3.0 + 11.5;
        if (fr < 4.6) {
          botCol[i] = sampleRamp(redR, 0.36 + (1 - fr / 4.6) * 0.48, x, py, 0.04);
        } else if (fr < petal) {
          botCol[i] = sampleRamp(goldR, 0.44 + (1 - fr / petal) * 0.48 - nx * 0.14, x, py, 0.05);
        } else if (Math.hypot(Math.abs(fx) - 16, fy + 2) < 6.8 && Math.abs(fy + 2) < 4.8) {
          // Flanking painted green leaves
          botCol[i] = sampleRamp(greenR, 0.34 + diff * 0.56, x, py, 0.05);
        } else {
          // Glossy lacquered red skirt base
          let rv = 0.18 + diff * 0.68 + spec * 0.28;
          if (dx < -10 && dx > -19 && ly > 66 && ly < 84) rv += 0.18;
          botCol[i] = sampleRamp(redR, rv, x, py, 0.06);
        }
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  const workCol = new Uint32Array(size * size);
  const workOcc = new Uint8Array(size * size);

  return function(frame = 0) {
    const t = ((frame % 72) + 72) % 72;
    const open = pulse(t, 12, 30, 39, 58);
    const eOpen = open * open * (3 - 2 * open);
    const lift = Math.round(eOpen * 28);

    workCol.fill(0);
    workOcc.fill(0);

    // 1) Peeking inner small green doll nested inside lower wood rim
    if (lift > 2) {
      for (let y = 66; y <= 112; y++) {
        for (let x = 56; x <= 104; x++) {
          const i = y * size + x;
          if (smOcc[i]) {
            workCol[i] = smCol[i];
            workOcc[i] = 1;
          }
        }
      }
    }

    // 2) Raised top half of matryoshka
    for (let y = baseY0; y <= baseY0 + 60; y++) {
      const ty = y - lift;
      if (ty < 2 || ty >= size - 2) continue;
      for (let x = 40; x <= 120; x++) {
        const si = y * size + x;
        if (topOcc[si]) {
          workCol[ty * size + x] = topCol[si];
          workOcc[ty * size + x] = 2;
        }
      }
    }

    // 3) Bottom painted skirt half (with hollow dark wooden opening lip when lifted!)
    if (lift > 0) {
      for (let y = 104; y <= 112; y++) {
        for (let x = 46; x <= 114; x++) {
          const ov = Math.hypot((x - cx) / 31.0, (y - 109) / 5.5);
          if (ov <= 1.0 && !workOcc[y * size + x]) {
            workCol[y * size + x] = ov > 0.78 ? P.woodRim : P.woodShad;
            workOcc[y * size + x] = 3;
          }
        }
      }
    }
    for (let y = baseY0 + 61; y <= baseY0 + 96; y++) {
      for (let x = 36; x <= 124; x++) {
        const i = y * size + x;
        if (botOcc[i]) {
          workCol[i] = botCol[i];
          workOcc[i] = 3;
        }
      }
    }

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (workOcc[i]) {
          // Subtle thin separation line along horizontal seam when closed
          if (lift === 0 && y === baseY0 + 60) data[i] = P.outM;
          else data[i] = workCol[i];
          continue;
        }
        if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - size] || workOcc[i + size]) {
          data[i] = y > 110 ? P.outD : y < 56 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return nestingdoll_hi;
},
function(){
const ringtoss_hi = (() => {
  // 輪投げ　12fps・66コマ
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
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function sNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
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
    outD: hex("#26121b"), outM: hex("#572420"), outL: hex("#8a4626"),
    white: hex("#fffdf8")
  };
  const woodR = makeRamp(["#4d2219", "#7d3d21", "#ad5e2b", "#d9853b", "#f5b35d", "#ffdc94"], 14);
  const redR = makeRamp(["#6b0f26", "#a11732", "#de243d", "#fa515c", "#ff9994", "#ffd9d4"], 14);

  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  // Static wooden rounded stand disc (cx=80, cy=114, rx=58, ry=20) + tall turned peg pole (y=26..114)
  const cx = 80;
  const standCol = new Uint32Array(size * size);
  const standOcc = new Uint8Array(size * size);
  for (let y = 90; y <= 144; y++) {
    for (let x = 20; x <= 140; x++) {
      let topOv = Math.hypot((x - cx) / 58, (y - 110) / 19);
      let botOv = Math.hypot((x - cx) / 58, (y - 123) / 19);
      const inSide = Math.abs(x - cx) <= 58 && y >= 110 && y <= 123;
      if (topOv > 1.0 && botOv > 1.0 && !inSide) continue;
      const i = y * size + x;
      standOcc[i] = 1;
      const grain = (Math.sin(y * 0.45 + sNoise(x * 0.06, y * 0.25) * 2.2) * 0.5 + 0.5) * 0.14 - 0.07;
      if (topOv <= 1.0) {
        let v = 0.68 - ((x - cx) / 68) * 0.18 - ((y - 110) / 28) * 0.18 + grain;
        if (topOv > 0.88) v += (y < 110 ? 0.14 : -0.10);
        // Subtle circular contact shadow radiating from pole center
        const dPole = Math.hypot((x - cx) / 24, (y - 112) / 9);
        if (dPole < 1.0) v -= 0.26 * (1 - dPole);
        standCol[i] = sampleRamp(woodR, v, x, y, 0.06);
      } else {
        const u = (x - cx) / 58;
        let v = 0.34 + Math.sqrt(Math.max(0, 1 - u * u)) * 0.28 - u * 0.18 - ((y - 110) / 26) * 0.22 + grain;
        standCol[i] = sampleRamp(woodR, v, x, y, 0.06);
      }
    }
  }

  const poleCol = new Uint32Array(size * size);
  const poleOcc = new Uint8Array(size * size);
  for (let y = 26; y <= 116; y++) {
    // Turned wooden peg with slightly rounded bulbous knob finial at top (y=26..42)
    let hw = 8.4;
    if (y < 43) {
      const u = (y - 34) / 9.2;
      hw = u * u < 1 ? Math.max(5.8, 10.6 * Math.sqrt(1 - u * u)) : 8.4;
    } else if (y > 106) {
      hw = 8.4 + (y - 106) * 0.55; // flared collar meeting base disc
    }
    for (let x = Math.floor(cx - hw - 1); x <= Math.ceil(cx + hw + 1); x++) {
      const u = (x - cx) / hw;
      if (Math.abs(u) > 1.0) continue;
      const i = y * size + x;
      poleOcc[i] = 1;
      const nz = Math.sqrt(Math.max(0, 1 - u * u));
      const grain = (Math.sin(x * 1.1 + sNoise(x * 0.25, y * 0.07) * 1.8) * 0.06);
      let v = 0.28 + nz * 0.56 - u * 0.20 + grain;
      if (y === 43 || y === 44) v -= 0.22; // decorative groove below knob
      if (y > 108) v -= 0.14;
      poleCol[i] = sampleRamp(woodR, v, x, y, 0.05);
    }
  }

  // Draw 3D glossy red torus ring (back half pass behind pole, front half pass in front!)
  function drawTorusHalf(bufCol, bufOcc, rcx, rcy, tiltAng, isFront) {
    const c = Math.cos(tiltAng), s = Math.sin(tiltAng);
    const majRX = 37.5, majRY = 13.8, tubeR = 8.2;
    const steps = 110;
    for (let k = 0; k < steps; k++) {
      const th = (k / steps) * Math.PI * 2;
      const front = Math.sin(th) >= 0;
      if (front !== isFront) continue;
      const lx = Math.cos(th) * majRX;
      const ly = Math.sin(th) * majRY;
      const tx = rcx + lx * c - ly * s;
      const ty = rcy + lx * s + ly * c;
      const r2 = tubeR * tubeR;
      for (let dy = -Math.ceil(tubeR); dy <= Math.ceil(tubeR); dy++) {
        const py = Math.round(ty + dy);
        if (py < 2 || py >= size - 2) continue;
        for (let dx = -Math.ceil(tubeR); dx <= Math.ceil(tubeR); dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 > r2) continue;
          const px = Math.round(tx + dx);
          if (px < 2 || px >= size - 2) continue;
          const nz = Math.sqrt(Math.max(0, 1 - d2 / r2));
          const diff = clamp((-dx / tubeR) * 0.42 + (-dy / tubeR) * 0.54 + nz * 0.72, 0, 1);
          const spec = Math.pow(clamp((-dx / tubeR) * 0.30 + (-dy / tubeR) * 0.46 + nz * 0.84, 0, 1), 16);
          let v = 0.14 + diff * 0.68 + spec * 0.36;
          if (!isFront && Math.abs(Math.cos(th)) < 0.7) v -= 0.12;
          const i = py * size + px;
          bufCol[i] = spec > 0.70 ? P.white : sampleRamp(redR, v, px, py, 0.05);
          bufOcc[i] = isFront ? 3 : 2;
        }
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  const workCol = new Uint32Array(size * size);
  const workOcc = new Uint8Array(size * size);

  return function(frame = 0) {
    const t = ((frame % 66) + 66) % 66;
    const drop = pulse(t, 5, 29, 44, 61);
    const bounce = 7.5 * pulse(t, 29, 32, 33, 38);
    const ry = 36 + drop * drop * 66 - bounce;
    const spin = t * Math.PI / 11;
    const s = 1 - 0.88 * drop;
    const rx = cx + Math.cos(spin) * 9.5 * s;
    const tilt = 0.25 * Math.sin(spin) * s;

    workCol.fill(0);
    workOcc.fill(0);

    // 1) Base disc
    for (let i = 0; i < size * size; i++) {
      if (standOcc[i]) { workCol[i] = standCol[i]; workOcc[i] = 1; }
    }
    // 2) Back arc of tossing red ring
    drawTorusHalf(workCol, workOcc, rx, ry, tilt, false);
    // 3) Peg pole standing in front of back ring arc
    for (let i = 0; i < size * size; i++) {
      if (poleOcc[i]) { workCol[i] = poleCol[i]; workOcc[i] = 1; }
    }
    // 4) Front arc of tossing red ring wrapping around peg
    drawTorusHalf(workCol, workOcc, rx, ry, tilt, true);

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        const o = workOcc[i];
        if (o) {
          // Thin crisp rim crease where front ring overlaps wood pole
          if (o === 3 && workOcc[i + size] === 1 && y < 108) data[i] = P.outM;
          else data[i] = workCol[i];
          continue;
        }
        if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - size] || workOcc[i + size]) {
          data[i] = y > 110 ? P.outD : y < 56 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return ringtoss_hi;
},
function(){
const tuba_hi = (() => {
  // チューバ　12fps・54コマ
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
    outD: hex("#301620"), outM: hex("#6b2b10"), outL: hex("#9e5611"),
    white: hex("#fffdf2"), throat: hex("#4d1c0c")
  };
  const brassR = makeRamp(["#5e240c", "#8f3c0d", "#c4620a", "#e89210", "#ffbf1c", "#ffdf52", "#fff5a1", "#fffdf0"], 16);

  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  // Helper: draw thick glossy metallic brass tube along polyline with variable radius
  const baseCol = new Uint32Array(size * size);
  const baseOcc = new Uint8Array(size * size);

  function drawTube(pts, layer) {
    for (let p = 0; p < pts.length - 1; p++) {
      const [x0, y0, r0] = pts[p];
      const [x1, y1, r1] = pts[p + 1];
      const len = Math.hypot(x1 - x0, y1 - y0);
      const steps = Math.max(2, Math.ceil(len * 2));
      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        const cx = x0 + (x1 - x0) * u;
        const cy = y0 + (y1 - y0) * u;
        const r = r0 + (r1 - r0) * u;
        const r2 = r * r;
        for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
          const py = Math.round(cy + dy);
          if (py < 2 || py >= size - 2) continue;
          for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
            const d2 = dx * dx + dy * dy;
            if (d2 > r2) continue;
            const px = Math.round(cx + dx);
            if (px < 2 || px >= size - 2) continue;
            const nz = Math.sqrt(Math.max(0, 1 - d2 / r2));
            const lit = clamp((-dx / r) * 0.42 + (-dy / r) * 0.52 + nz * 0.72, 0, 1);
            // Rich metallic sky/horizon double reflection across brass tubing
            const spec = Math.pow(clamp((-dx / r) * 0.25 + (-dy / r) * 0.45 + nz * 0.85, 0, 1), 12);
            let v = 0.14 + lit * 0.68 + spec * 0.42;
            const i = py * size + px;
            baseCol[i] = spec > 0.72 ? P.white : sampleRamp(brassR, v, px, py, 0.05);
            baseOcc[i] = layer;
          }
        }
      }
    }
  }

  function arcPts(cx, cy, rx, ry, a0, a1, r0, r1, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const ang = a0 + (a1 - a0) * u;
      out.push([cx + Math.cos(ang) * rx, cy + Math.sin(ang) * ry, r0 + (r1 - r0) * u]);
    }
    return out;
  }

  // 1) Rear inner loop coil
  drawTube([
    ...arcPts(76, 98, 28, 30, Math.PI, Math.PI * 2, 11.5, 11.5, 18),
    ...arcPts(76, 102, 28, 24, 0, Math.PI, 11.5, 11.5, 18)
  ], 1);

  // 2) Flared bell neck rising upward-right into grand tuba bell opening!
  drawTube([
    [94, 118, 12.5], [100, 96, 15.0], [106, 72, 19.5], [112, 46, 26.0]
  ], 2);

  // 3) Grand wide upward-right brass bell opening ellipse + deep bronze inner throat!
  const bCx = 112, bCy = 44, bRx = 31.5, bRy = 19.5;
  const bellTilt = -0.18;
  const bc = Math.cos(bellTilt), bs = Math.sin(bellTilt);
  for (let y = 18; y <= 76; y++) {
    for (let x = 74; x <= 148; x++) {
      const dx = x - bCx, dy = y - bCy;
      const lx = dx * bc + dy * bs;
      const ly = -dx * bs + dy * bc;
      const r = Math.hypot(lx / bRx, ly / bRy);
      if (r > 1.0) continue;
      const i = y * size + x;
      baseOcc[i] = 3;
      if (r > 0.78) {
        // Thick rolled glossy brass rim lip
        const v = 0.62 + (-lx / bRx) * 0.25 + (-ly / bRy) * 0.20;
        baseCol[i] = v > 0.90 ? P.white : sampleRamp(brassR, v, x, y, 0.05);
      } else {
        // Deep curving warm bronze inner bell throat catching upper-left gleam!
        let v = 0.08 + r * 0.42 + (lx / bRx) * 0.28 + (ly / bRy) * 0.16;
        if (lx < -4 && ly < -2) v = 0.88 - r * 0.45;
        baseCol[i] = sampleRamp(brassR, v, x, y, 0.05);
      }
    }
  }

  // 4) Iconic big outer bottom tuba bow sweep wrapping left -> bottom -> right!
  drawTube([
    ...arcPts(70, 96, 40, 38, Math.PI * 0.92, Math.PI * 0.08, 12.0, 15.8, 30),
    [108, 86, 17.5]
  ], 4);

  // 5) Upper left leadpipe wrapping to mouthpiece
  drawTube([
    [32, 92, 10.5], [32, 66, 9.0], ...arcPts(50, 62, 18, 16, Math.PI, Math.PI * 1.5, 8.2, 6.2, 12),
    [68, 44, 5.2], [54, 38, 4.6]
  ], 5);

  // Mouthpiece cup on left upper pipe
  for (let y = 29; y <= 46; y++) {
    for (let x = 35; x <= 56; x++) {
      const dx = x - 44, dy = y - 37;
      if (Math.hypot(dx / 9.5, dy / 6.5) <= 1.0) {
        const i = y * size + x;
        baseCol[i] = sampleRamp(brassR, 0.34 + (-dx / 12) * 0.35 + (-dy / 9) * 0.38, x, y, 0.04);
        baseOcc[i] = 6;
      }
    }
  }

  // 6) Three vertical valve casings sitting cleanly across mid-body!
  const vXs = [58, 72, 86];
  for (const vx of vXs) {
    for (let y = 78; y <= 106; y++) {
      for (let x = vx - 5; x <= vx + 5; x++) {
        const u = (x - vx) / 5.0;
        const nz = Math.sqrt(Math.max(0, 1 - u * u));
        let v = 0.24 + nz * 0.56 - u * 0.24;
        if (y === 79 || y === 104) v -= 0.20;
        const i = y * size + x;
        baseCol[i] = sampleRamp(brassR, v, x, y, 0.04);
        baseOcc[i] = 7;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function sparkle(cx, cy, r) {
    for (let i = -r; i <= r; i++) {
      const col = Math.abs(i) <= Math.ceil(r * 0.5) ? P.white : brassR[13];
      if (cx + i >= 0 && cx + i < size) data[cy * size + (cx + i)] = col;
      if (cy + i >= 0 && cy + i < size) data[(cy + i) * size + cx] = col;
    }
  }

  const workCol = new Uint32Array(size * size);
  const workOcc = new Uint8Array(size * size);

  return function(frame = 0) {
    const t = ((frame % 54) + 54) % 54;
    workCol.set(baseCol);
    workOcc.set(baseOcc);

    // Three brass piston valves depressing sequentially!
    for (let k = 0; k < 3; k++) {
      const kt = (t + 54 - k * 13) % 54;
      const press = Math.round(7.5 * pulse(kt, 5, 9, 14, 18));
      const vx = vXs[k];
      const vyTop = 62 + press;
      // Slender piston stem
      for (let y = vyTop + 5; y <= 78; y++) {
        for (let x = vx - 2; x <= vx + 2; x++) {
          workCol[y * size + x] = sampleRamp(brassR, 0.44 - (x - vx) * 0.16, x, y, 0.04);
          workOcc[y * size + x] = 8;
        }
      }
      // Glossy pearl-capped finger button top
      for (let y = vyTop; y <= vyTop + 6; y++) {
        for (let x = vx - 5; x <= vx + 5; x++) {
          if (Math.hypot((x - vx) / 5.2, (y - (vyTop + 3)) / 3.2) <= 1.0) {
            workCol[y * size + x] = y < vyTop + 2 ? P.white : sampleRamp(brassR, 0.65 - (x - vx) * 0.08, x, y, 0.04);
            workOcc[y * size + x] = 8;
          }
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
          // Subtle inner bronze seam separating overlapping coils & valve block
          if ((o === 7 && workOcc[i - 1] < 7 && workOcc[i - 1] > 0) || (o === 4 && workOcc[i - size] === 1)) {
            data[i] = P.outM;
          } else {
            data[i] = workCol[i];
          }
          continue;
        }
        if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - size] || workOcc[i + size]) {
          data[i] = y > 106 ? P.outD : y < 52 ? P.outL : P.outM;
        }
      }
    }

    // Specular glint gliding along rounded brass bottom bow curve!
    if (t > 22 && t < 46) {
      const a = (t - 22) * Math.PI / 24;
      const sx = Math.round(70 - Math.cos(a) * 38);
      const sy = Math.round(118 + Math.sin(a) * 16);
      sparkle(sx, sy, t % 5 === 0 ? 5 : 3);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return tuba_hi;
},
function(){
const cello_hi = (() => {
  // チェロ　12fps・60コマ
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
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function sNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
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
    outD: hex("#22121a"), outM: hex("#4d1d1c"), outL: hex("#7d381e"),
    ebony: hex("#231c2b"), ebonyHi: hex("#4c4563"), fhole: hex("#1a0c12"),
    bridge: hex("#e3be8a"), white: hex("#fff8de"),
    strA: hex("#b8b8cf"), strB: hex("#ffe085"), strC: hex("#e8d3ab")
  };
  const amberR = makeRamp(["#4a171c", "#75241b", "#a33c19", "#cf5b1b", "#eb8126", "#faac4b", "#ffd685"], 16);
  const silverR = makeRamp(["#3e405c", "#737a99", "#aab5d4", "#e3ebff", "#ffffff"], 10);

  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  // Full vertical cello spans y=16..144 (129px ~80.6% occ): scroll -> pegbox -> neck -> figure-8 body -> endpin
  const cx = 80;
  function bodyHW(y) {
    if (y < 54 || y > 128) return -1;
    // Upper bout (54..80), cinched C-waist (80..94), generous lower bout (94..128)
    const u = (y - 54) / 74;
    if (u < 0.34) {
      return 27.5 * Math.pow(Math.sin((u / 0.34) * Math.PI * 0.5), 0.72);
    }
    if (u < 0.44) {
      const w = (u - 0.34) / 0.10;
      return 27.5 - Math.sin(w * Math.PI * 0.5) * 11.2;
    }
    if (u < 0.58) {
      const w = (u - 0.44) / 0.14;
      return 16.3 + Math.sin(w * Math.PI * 0.5) * 20.5;
    }
    const w = (u - 0.58) / 0.42;
    return 36.8 * Math.sqrt(Math.max(0, 1 - Math.pow(w, 1.85)));
  }

  const baseCol = new Uint32Array(size * size);
  const baseOcc = new Uint8Array(size * size);

  // 1) Wooden neck, pegbox, carved top scroll, & 4 side tuning pegs
  for (let y = 16; y <= 60; y++) {
    let hw = 4.6;
    if (y < 24) hw = 5.4 + Math.sin((y - 16) / 8 * Math.PI) * 1.4; // scroll curl
    else if (y < 40) hw = 5.0; // pegbox
    else hw = 4.0 + ((y - 40) / 20) * 0.8; // slender neck
    for (let x = Math.floor(cx - hw - 1); x <= Math.ceil(cx + hw + 1); x++) {
      const u = (x - cx) / hw;
      if (Math.abs(u) > 1) continue;
      const i = y * size + x;
      baseOcc[i] = 1;
      if (y >= 24 && y < 38 && Math.abs(x - cx) < 2.2) {
        baseCol[i] = P.fhole;
      } else {
        baseCol[i] = sampleRamp(amberR, 0.30 + Math.sqrt(Math.max(0, 1 - u * u)) * 0.5 - u * 0.2, x, y, 0.05);
      }
    }
  }
  // Tuning pegs (2 left, 2 right)
  for (const [py, side] of [[27, -1], [34, -1], [29, 1], [36, 1]]) {
    for (let dx = 4; dx <= 12; dx++) {
      const px = cx + side * dx;
      const h = dx > 8 ? 2.4 : 1.1;
      for (let dy = -Math.ceil(h); dy <= Math.ceil(h); dy++) {
        if (Math.abs(dy) <= h) {
          const i = (py + dy) * size + px;
          baseCol[i] = dy < 0 ? P.ebonyHi : P.ebony;
          baseOcc[i] = 1;
        }
      }
    }
  }

  // 2) Rich carved arched amber figure-8 cello soundbox body with vertical spruce wood grain & dual f-holes!
  for (let y = 54; y <= 128; y++) {
    const hw = bodyHW(y);
    if (hw <= 0) continue;
    for (let x = Math.floor(cx - hw - 1); x <= Math.ceil(cx + hw + 1); x++) {
      const u = (x - cx) / hw;
      if (Math.abs(u) > 1) continue;
      const i = y * size + x;
      baseOcc[i] = 1;
      const vNorm = (y - 91) / 37;
      const dome = Math.sqrt(Math.max(0, 1 - u * u * 0.86 - vNorm * vNorm * 0.22));
      const grain = (Math.sin(x * 0.95 + sNoise(x * 0.14, y * 0.06) * 2.0) * 0.5 + 0.5) * 0.10 - 0.05;
      let val = 0.22 + dome * 0.56 - u * 0.18 + grain;
      // Dark inlaid purfling edge contour
      if (Math.abs(u) > 0.88 && Math.abs(u) < 0.94) val = 0.10;
      else if (Math.abs(u) >= 0.94) val -= 0.16;
      // Glossy cello varnish catchlight on upper-left & lower-left bouts
      if (u > -0.68 && u < -0.24 && (y > 60 && y < 78 || y > 100 && y < 120)) val += 0.22;
      baseCol[i] = sampleRamp(amberR, val, x, y, 0.06);
    }
  }

  // Dual graceful dark f-holes flanking the central bridge (y=79..103)
  for (const side of [-1, 1]) {
    for (let s = 0; s <= 24; s++) {
      const u = s / 24;
      const fx = cx + side * (11.5 + u * 6.5 - Math.sin(u * Math.PI) * 3.0);
      const fy = 78 + u * 26;
      const rad = (s < 3 || s > 21) ? 2.1 : 1.3;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= rad * rad) {
            baseCol[Math.round(fy + dy) * size + Math.round(fx + dx)] = P.fhole;
          }
        }
      }
    }
  }

  // 3) Black ebony fingerboard & lower tailpiece + pale carved wooden bridge
  for (let y = 36; y <= 88; y++) {
    const hw = 4.2 + ((y - 36) / 52) * 2.6;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const i = y * size + x;
      baseCol[i] = x < cx - hw + 2 ? P.ebonyHi : P.ebony;
      baseOcc[i] = 1;
    }
  }
  for (let y = 104; y <= 126; y++) {
    const hw = 5.4 - ((y - 104) / 22) * 3.0;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const i = y * size + x;
      baseCol[i] = x < cx - hw + 1.8 ? P.ebonyHi : P.ebony;
      baseOcc[i] = 1;
    }
  }
  // Pale maple bridge spanning horizontally at y=94..97
  for (let y = 94; y <= 97; y++) {
    for (let x = cx - 8; x <= cx + 8; x++) {
      baseCol[y * size + x] = y === 94 ? P.white : P.bridge;
    }
  }

  // 4) Slender gleaming silver endpin rod extending below base (y=128..143)
  for (let y = 128; y <= 143; y++) {
    for (let x = cx - 2; x <= cx + 2; x++) {
      const u = (x - cx) / 2.2;
      baseCol[y * size + x] = y > 139 ? P.ebony : sampleRamp(silverR, 0.35 + (1 - Math.abs(u)) * 0.55, x, y, 0.04);
      baseOcc[y * size + x] = 1;
    }
  }

  // Pre-apply chromatic outline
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
    const t = ((frame % 60) + 60) % 60;

    // Subtle shimmering varnish highlight ripple on amber bouts as strings resonate
    for (let i = 0; i < 4; i++) {
      const xBase = cx - 3 + i * 2;
      const k = (t + 60 - 15 * i) % 60;
      const vib = k < 12 ? (1 - k / 12) * Math.sin(k * 2.5) : 0;
      const strCol = (i === 0 || i === 3) ? P.strA : i === 1 ? P.strB : P.strC;
      for (let y = 36; y <= 105; y++) {
        const u = (y - 36) / 69;
        const shift = Math.round(2.4 * vib * Math.sin(u * Math.PI));
        const px = xBase + shift;
        data[y * size + px] = strCol;
      }
      // Subtle acoustic gleam pulse beside f-hole matching active vibrating string
      if (k >= 1 && k < 9) {
        const gx = (i & 1) ? cx + 22 : cx - 23;
        const gy = 90 + k;
        for (let w = 0; w < 3; w++) {
          data[gy * size + gx + w] = amberR[14];
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cello_hi;
},
function(){
const melodica_hi = (() => {
  // 鍵盤ハーモニカ　12fps・54コマ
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
    outD: hex("#171529"), outM: hex("#1f3a61"), outL: hex("#3b7fb0"),
    well: hex("#152c4d"), white: hex("#fffef9")
  };
  const bodyR = makeRamp(["#133e6e", "#16629e", "#1b91c9", "#4ac4e8", "#9ee6f7", "#dcf8ff"], 14);
  const wKeyR = makeRamp(["#8b96b3", "#b8c7de", "#dee8f5", "#f5f8fc", "#ffffff"], 10);
  const bKeyR = makeRamp(["#181524", "#28243a", "#433e5c", "#6c698a"], 8);
  const mpR = makeRamp(["#5c627d", "#8e96b3", "#c4cfe3", "#ebf2fa", "#ffffff"], 10);

  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  function rrectDist(px, py, cx, cy, hw, hh, r) {
    const dx = Math.abs(px - cx) - (hw - r);
    const dy = Math.abs(py - cy) - (hh - r);
    return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
  }

  // Static cyan-blue body housing (x=38..146, y=46..114) + short white mouthpiece (x=14..39, y=68..88)
  const baseCol = new Uint32Array(size * size);
  const baseOcc = new Uint8Array(size * size);

  // 1) White ergonomic tapered mouthpiece at left end
  for (let y = 68; y <= 88; y++) {
    for (let x = 15; x <= 40; x++) {
      const u = (x - 15) / 25;
      const hwY = 7.2 + u * 2.6;
      if (Math.abs(y - 78) > hwY) continue;
      const ny = (y - 78) / hwY;
      let v = 0.44 + Math.sqrt(Math.max(0, 1 - ny * ny)) * 0.48 - ny * 0.24;
      if (x > 36) v -= 0.28; // dark collar seam joining body
      const i = y * size + x;
      baseCol[i] = sampleRamp(mpR, v, x, y, 0.05);
      baseOcc[i] = 1;
    }
  }

  // 2) Main sky-blue rounded plastic melodica shell
  for (let y = 46; y <= 114; y++) {
    for (let x = 38; x <= 145; x++) {
      const d = rrectDist(x, y, 91.5, 80, 53.5, 34, 11);
      if (d > 0) continue;
      const i = y * size + x;
      baseOcc[i] = 1;
      // Dark recessed keybed tray cavity
      if (x >= 46 && x <= 137 && y >= 62 && y <= 100) {
        baseCol[i] = P.well;
        continue;
      }
      let v = 0.62 - ((y - 46) / 68) * 0.34 - ((x - 38) / 107) * 0.14;
      if (y <= 52) v += 0.22; // glossy upper curved casing rim
      if (y >= 106) v -= 0.18;
      if (d > -3.0 && y < 74) v = 0.90;
      // Tiny recessed decorative vent slots along upper right edge
      if (y >= 54 && y <= 57 && x >= 112 && x <= 134 && (x % 5 === 0 || x % 5 === 1)) {
        v = 0.12;
      }
      baseCol[i] = sampleRamp(bodyR, v, x, y, 0.06);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  const workCol = new Uint32Array(size * size);
  const workOcc = new Uint8Array(size * size);

  return function(frame = 0) {
    const t = ((frame % 54) + 54) % 54;
    const step = [0, 2, 5, 4, 6, 8][Math.floor(t / 9)];
    const hit = pulse(t % 9, 0, 2, 5, 8);
    workCol.set(baseCol);
    workOcc.set(baseOcc);

    // 9 gleaming white piano keys spanning x=47..136 (10px pitch, 9px wide + 1px crisp dark divider)
    for (let k = 0; k < 9; k++) {
      const pressed = (k === step && step !== 5) ? Math.round(hit * 4) : 0;
      const kx0 = 47 + k * 10;
      const kx1 = kx0 + 8;
      const ky0 = 63 + pressed;
      const ky1 = 96 + Math.min(2, pressed);
      for (let y = ky0; y <= ky1; y++) {
        for (let x = kx0; x <= kx1; x++) {
          let v = 0.84 - ((y - ky0) / 34) * 0.18 - (pressed ? 0.18 : 0);
          if (y === ky0) v = pressed ? 0.45 : 0.98;
          else if (y > ky1 - 4) v -= 0.24; // sculpted front bevel edge of key!
          else if (x === kx1) v -= 0.14;
          workCol[y * size + x] = v > 0.95 ? P.white : sampleRamp(wKeyR, v, x, y, 0.04);
        }
      }
      // Thin dark exposed gap above depressed white key
      if (pressed > 0) {
        for (let y = 62; y < ky0; y++) {
          for (let x = kx0; x <= kx1; x++) workCol[y * size + x] = P.well;
        }
      }
    }

    // 6 glossy raised black sharp/flat keys (matching melodica_16bit pattern [0,1,3,4,5,7])
    for (const bk of [0, 1, 3, 4, 5, 7]) {
      const pressed = (step === 5 && bk === 4) ? Math.round(hit * 3) : 0;
      const bx0 = 53 + bk * 10;
      const bx1 = bx0 + 6;
      const by0 = 62 + pressed;
      const by1 = 81 + Math.min(2, pressed);
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          let v = 0.34 - (pressed ? 0.12 : 0);
          if (y === by0 + 1 && x < bx1) v = 0.82;
          else if (x === bx0) v = 0.60;
          else if (x === bx1 || y === by1) v = 0.08;
          workCol[y * size + x] = sampleRamp(bKeyR, v, x, y, 0.04);
        }
      }
    }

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
return melodica_hi;
}
]);
