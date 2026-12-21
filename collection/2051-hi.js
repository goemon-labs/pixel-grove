window.pixelBatch("2051-hi",[
function(){
const vanity_hi = (() => {
  // ドレッサー　12fps・72コマ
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

  // Rich reddish-brown mahogany wood, cool cyan mirror glass, warm brass knobs
  const P = {
    outD: hex("#261019"), outM: hex("#451b24"), outL: hex("#6c2e2c"),
    seam: hex("#32131b"), inside: hex("#1e0c14"),
    white: hex("#fffef8")
  };
  const woodR = makeRamp(["#3e151f", "#5e2029", "#7e2d2c", "#a34031", "#c55b39", "#e07d47", "#f2a462", "#fccb8a"], 16);
  const goldR = makeRamp(["#6e3b14", "#a8611a", "#dc9024", "#f8be3a", "#ffe36e", "#fff7b8"], 12);
  const mirrorR = makeRamp(["#30588c", "#477fb8", "#6fb3de", "#a2dff5", "#cef5ff", "#eefcff", "#ffffff"], 14);

  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    const i = clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1);
    return r[i];
  }

  function woodTex(x, y, horiz) {
    const gx = horiz ? x * 0.06 : x * 0.28;
    const gy = horiz ? y * 0.34 : y * 0.05;
    const w = sNoise(gx * 0.9, gy * 0.9) * 1.4;
    const g = Math.sin((horiz ? y * 0.55 : x * 0.65) + w * 2.4) * 0.5 + 0.5;
    return g * 0.14 - 0.07 + (sNoise(x * 0.18, y * 0.18) - 0.5) * 0.06;
  }

  function rrectDist(px, py, cx, cy, hw, hh, r) {
    const dx = Math.abs(px - cx) - (hw - r);
    const dy = Math.abs(py - cy) - (hh - r);
    return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
  }

  // Static cabinet base buffer (occ=1 means opaque)
  const baseCol = new Uint32Array(size * size);
  const baseOcc = new Uint8Array(size * size);
  function putBase(x, y, col) {
    if (x < 0 || x >= size || y < 0 || y >= size) return;
    const i = y * size + x;
    baseCol[i] = col;
    baseOcc[i] = 1;
  }

  // Geometry centered around x=80; full height spans roughly y=17..143 (127px ~79.4%)
  const cx = 80;
  // 1) Mirror side pillars with turned finial balls (x=28, x=132)
  for (const side of [-1, 1]) {
    const px = cx + side * 49;
    // Lower pedestal post rising from tabletop y=86 up to y=36
    for (let y = 37; y <= 88; y++) {
      // Turned profile radius
      let hw = 6.2;
      if (y < 43) hw = 4.6 + Math.sin((y - 37) / 6 * Math.PI) * 1.8;
      else if (y >= 46 && y <= 54) hw = 6.8 + Math.sin((y - 46) / 8 * Math.PI) * 1.1; // pivot collar
      else if (y >= 74 && y <= 80) hw = 6.6 + Math.sin((y - 74) / 6 * Math.PI) * 1.5;
      else if (y > 82) hw = 7.4;
      for (let x = Math.floor(px - hw - 1); x <= Math.ceil(px + hw + 1); x++) {
        const u = (x - px) / hw;
        if (Math.abs(u) > 1) continue;
        const nz = Math.sqrt(Math.max(0, 1 - u * u));
        let v = 0.24 + nz * 0.44 - u * 0.20 + woodTex(x, y, false);
        // Highlight turned rings
        if (y === 49 || y === 50 || y === 76) v += 0.14;
        if (y === 55 || y === 81) v -= 0.14;
        if (y > 81) v -= 0.08 * ((y - 81) / 7);
        putBase(x, y, sampleRamp(woodR, v, x, y, 0.09));
      }
    }
    // Turned spherical finial top cap (center y=31, r=7.5)
    for (let y = 22; y <= 40; y++) {
      for (let x = Math.floor(px - 8); x <= Math.ceil(px + 8); x++) {
        const u = (x - px) / 7.2, vv = (y - 31) / 6.8;
        const r2 = u * u + vv * vv;
        if (r2 > 1) continue;
        const nz = Math.sqrt(1 - r2);
        const diff = clamp(-u * 0.48 - vv * 0.56 + nz * 0.67, 0, 1);
        const spec = Math.pow(clamp(-u * 0.35 - vv * 0.45 + nz * 0.82, 0, 1), 16);
        putBase(x, y, sampleRamp(woodR, 0.18 + diff * 0.62 + spec * 0.30, x, y, 0.08));
      }
    }
    // Small pivot brass pin between pillar and mirror frame
    const pbx = cx + side * 41.5;
    for (let y = 47; y <= 53; y++) {
      for (let x = Math.floor(pbx - 3); x <= Math.ceil(pbx + 3); x++) {
        const u = (x - pbx) / 2.8, vv = (y - 50) / 2.8;
        if (u * u + vv * vv <= 1) {
          putBase(x, y, sampleRamp(goldR, 0.35 - u * 0.25 - vv * 0.35, x, y, 0.06));
        }
      }
    }
  }

  // 2) Horizontal cross stretcher bar behind tabletop legs (between pillars y=59..68)
  for (let y = 59; y <= 67; y++) {
    for (let x = cx - 44; x <= cx + 44; x++) {
      const yn = (y - 63) / 4.2;
      let v = 0.28 + Math.cos(yn * 1.1) * 0.20 + woodTex(x, y, true);
      if (y === 59) v += 0.18;
      if (y === 66 || y === 67) v -= 0.15;
      // Soft shadow cast behind round mirror center
      const dM = Math.hypot(x - cx, y - 54);
      if (dM < 41) v -= 0.12 * (1 - dM / 41);
      putBase(x, y, sampleRamp(woodR, v, x, y, 0.08));
    }
  }

  // 3) Lower front legs (x=31, x=129) with sculpted turned feet (y=110..143)
  for (const side of [-1, 1]) {
    const lx = cx + side * 48;
    for (let y = 109; y <= 142; y++) {
      let hw = 6.6;
      if (y < 118) hw = 7.4 - (y - 109) * 0.12;
      else if (y >= 118 && y <= 129) hw = 6.0 - Math.sin((y - 118) / 11 * Math.PI) * 0.6;
      else if (y >= 130 && y <= 139) hw = 7.2 + Math.sin((y - 130) / 9 * Math.PI) * 1.8; // bun foot
      else hw = 8.4 - (y - 139) * 1.3;
      for (let x = Math.floor(lx - hw - 1); x <= Math.ceil(lx + hw + 1); x++) {
        const u = (x - lx) / hw;
        if (Math.abs(u) > 1) continue;
        const nz = Math.sqrt(Math.max(0, 1 - u * u));
        let v = 0.22 + nz * 0.44 - u * 0.20 + woodTex(x, y, false);
        if (y >= 130 && y <= 135) v += 0.10;
        if (y >= 138) v -= 0.22;
        if (y <= 113) v -= 0.18;
        putBase(x, y, sampleRamp(woodR, v, x, y, 0.08));
      }
    }
  }

  // 4) Lower cabinet carcass + central knee-hole recessed apron + drawer sockets
  for (let y = 90; y <= 118; y++) {
    for (let x = 23; x <= 137; x++) {
      // Slight rounded corners at bottom
      const dBox = rrectDist(x, y, cx, 104, 57, 14, 3);
      if (dBox > 0) continue;
      // Carve knee-hole arch in bottom middle (y > 113, x in 46..114)
      if (y > 112) {
        const ax = (x - cx) / 34;
        if (Math.abs(ax) < 1 && y > 113 + (1 - Math.sqrt(1 - ax * ax)) * 1.8) {
          if (y > 114) continue;
        }
      }
      // Subtle molded frame shading
      const dxEdge = Math.min(x - 23, 137 - x);
      let v = 0.30 + woodTex(x, y, true);
      if (y <= 93) v -= 0.22; // shadow under tabletop overhang
      else if (y >= 115) v -= 0.14;
      if (dxEdge < 5) v += (sideLight(x) * 0.12 - 0.06);
      // Central divider molding between left & right drawers
      if (Math.abs(x - cx) < 3.5 && y >= 94 && y <= 113) {
        const u = (x - cx) / 3.5;
        v = 0.42 + (1 - u * u) * 0.18 - u * 0.10;
      }
      putBase(x, y, sampleRamp(woodR, v, x, y, 0.08));
    }
  }
  function sideLight(x) { return x < cx ? 1 : 0.2; }

  // Recessed interior shadow pockets for both drawers (left drawer slides out to reveal it!)
  for (const dx0 of [29, 85]) {
    for (let y = 94; y <= 112; y++) {
      for (let x = dx0; x <= dx0 + 46; x++) {
        let col = P.inside;
        if (y === 94 || y === 112 || x === dx0 || x === dx0 + 46) col = P.seam;
        else if (y >= 109) col = woodR[1];
        putBase(x, y, col);
      }
    }
  }

  // 5) Thick beveled wooden tabletop slab (y=80..92, x=19..141)
  for (let y = 80; y <= 92; y++) {
    const taper = y < 84 ? (84 - y) * 1.4 : 0;
    const xL = 19 + taper, xR = 141 - taper;
    for (let x = Math.floor(xL); x <= Math.ceil(xR); x++) {
      if (y === 80 && (x < xL + 2 || x > xR - 2)) continue;
      let v;
      if (y <= 85) {
        // Sloped top surface catching soft bright specular sheen
        const yn = (y - 80) / 5;
        v = 0.62 + (1 - yn) * 0.22 - ((x - 26) / 130) * 0.16 + woodTex(x, y, true) * 0.8;
        // Soft glossy reflection from left upper light
        const gl = Math.exp(-Math.pow((x - 56) / 22, 2));
        v += gl * 0.16;
        // Slight mirror contact shadow
        const mShad = Math.exp(-Math.pow((x - cx) / 26, 2)) * (1 - yn * 0.5);
        v -= mShad * 0.12;
      } else if (y === 86) {
        v = 0.78 - ((x - 26) / 140) * 0.12; // crisp beveled front lip highlight
      } else if (y <= 90) {
        const yn = (y - 87) / 3;
        v = 0.46 - yn * 0.14 + woodTex(x, y, true);
      } else {
        v = 0.20 + woodTex(x, y, true) * 0.5;
      }
      putBase(x, y, sampleRamp(woodR, v, x, y, 0.08));
    }
  }

  // Selective outline helper applied over composite buffer each frame
  const workCol = new Uint32Array(size * size);
  const workOcc = new Uint8Array(size * size);

  function drawDrawer(x0, y0, w, h, pullAmount) {
    const x1 = x0 + w - 1;
    const y1 = y0 + h - 1;
    // Perspective depth top edge revealed when pulled forward
    const depth = Math.round(pullAmount * 6);
    if (depth > 0) {
      // Side walls of pulled drawer box
      for (let y = y0 - depth; y < y0; y++) {
        for (let x = x0 + 1; x < x1; x++) {
          let v = 0.14 + ((y - (y0 - depth)) / depth) * 0.10;
          if (x < x0 + 4 || x > x1 - 4) v = 0.48; // wooden side rails
          if (y === y0 - depth && x >= x0 + 4 && x <= x1 - 4) v = 0.30;
          workCol[y * size + x] = sampleRamp(woodR, v, x, y, 0.07);
          workOcc[y * size + x] = 2;
        }
      }
      // Subtle cast shadow on cabinet underneath pulled drawer
      for (let y = y1 + 1; y <= Math.min(126, y1 + depth + 2); y++) {
        for (let x = x0 + 1; x <= x1 - 1; x++) {
          if (baseOcc[y * size + x]) workCol[y * size + x] = lerpColor(workCol[y * size + x], P.outD, 0.45);
        }
      }
    }
    // Drawer front face with beveled chamfer panel + raised brass knob
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const idx = y * size + x;
        const dL = x - x0, dR = x1 - x, dT = y - y0, dB = y1 - y;
        const dMin = Math.min(dL, dR, dT, dB);
        let v = 0.42 + woodTex(x, y, true);
        if (dT === 0) v = 0.72 + woodTex(x, y, true) * 0.4;
        else if (dT === 1) v = 0.56;
        else if (dB === 0) v = 0.16;
        else if (dB === 1) v = 0.28;
        else if (dL === 0) v = 0.62;
        else if (dR === 0) v = 0.26;
        else if (dMin === 3) {
          // Carved inset panel bevel
          v = (dT === 3 || dL === 3) ? 0.24 : 0.60;
        } else if (dMin > 3) {
          v = 0.48 - ((y - y0) / h) * 0.12 + woodTex(x, y, true) * 0.9;
        }
        // Dark crisp border around drawer face
        workCol[idx] = dMin === 0 && (dT === 0 || dB === 0 || dL === 0 || dR === 0) && pullAmount > 0.05
          ? (dT === 0 ? P.outL : P.outD)
          : sampleRamp(woodR, v, x, y, 0.07);
        workOcc[idx] = 2;
      }
    }
    // Brass circular knob in center with soft contact shadow
    const kx = (x0 + x1) * 0.5, ky = (y0 + y1) * 0.5;
    for (let y = Math.floor(ky - 6); y <= Math.ceil(ky + 7); y++) {
      for (let x = Math.floor(kx - 6); x <= Math.ceil(kx + 6); x++) {
        const dx = x - kx, dy = y - ky;
        const dS = Math.hypot(dx - 0.8, dy - 1.6);
        if (dS <= 4.7) {
          const i = y * size + x;
          workCol[i] = lerpColor(workCol[i], P.outD, 0.58);
        }
        const d = Math.hypot(dx, dy);
        if (d <= 4.5) {
          const i = y * size + x;
          if (d > 3.7) {
            workCol[i] = dy > 0 ? P.outD : goldR[1];
          } else {
            const u = dx / 3.7, vv = dy / 3.7;
            const nz = Math.sqrt(Math.max(0, 1 - u * u - vv * vv));
            const diff = clamp(-u * 0.45 - vv * 0.55 + nz * 0.70, 0, 1);
            const spec = Math.pow(clamp(-u * 0.35 - vv * 0.48 + nz * 0.80, 0, 1), 12);
            workCol[i] = spec > 0.58 ? P.white : sampleRamp(goldR, 0.14 + diff * 0.72 + spec * 0.35, x, y, 0.05);
          }
          workOcc[i] = 2;
        }
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = ((frame % 72) + 72) % 72;
    workCol.set(baseCol);
    workOcc.set(baseOcc);

    // 1) Round mirror tilts slightly vertically & catches traveling bright cyan-white sheen
    const swing = pulse(t, 3, 23, 26, 45);
    const sy = 1 - swing * 0.15;
    const mCy = 50;
    const outerR = 39.5;
    const midR = 31.8;
    const rimT = 7.7;
    const sheenX = t >= 6 && t < 38 ? (36 + (t - 6) * 2.8) : -999;

    const yMin = Math.floor(mCy - outerR * sy - 2);
    const yMax = Math.ceil(mCy + outerR * sy + 2);
    for (let y = yMin; y <= yMax; y++) {
      const ly = (y - mCy) / sy;
      for (let x = Math.floor(cx - outerR - 1); x <= Math.ceil(cx + outerR + 1); x++) {
        const lx = x - cx;
        const r = Math.hypot(lx, ly);
        if (r > outerR) continue;
        const idx = y * size + x;
        if (r > midR) {
          // Carved rounded mahogany mirror frame with bevel highlight & slight wood grain
          const fPos = (r - midR) / rimT; // 0 inner, 1 outer
          const ang = Math.atan2(ly, lx);
          const arch = Math.sin(fPos * Math.PI);
          const dirLit = -Math.cos(ang + 0.85) * 0.30;
          let v = 0.28 + arch * 0.32 + dirLit * 0.30 + (sNoise(x * 0.16, y * 0.16) - 0.5) * 0.08;
          // Fine gold inner trim ring along mirror edge
          if (fPos < 0.14) {
            workCol[idx] = sampleRamp(goldR, 0.35 + dirLit * 0.45 + (ly < 0 ? 0.15 : -0.1), x, y, 0.06);
          } else {
            if (fPos > 0.86 && ly > 0) v -= 0.16;
            workCol[idx] = sampleRamp(woodR, v, x, y, 0.08);
          }
          workOcc[idx] = 3;
        } else {
          // Cool silver-cyan beveled mirror glass with soft diagonal reflection bands
          const u = lx / midR, vv = ly / midR;
          let val = 0.46 - u * 0.12 - vv * 0.22;
          // Permanent diagonal soft reflection stripes
          const diag = lx * 0.72 + ly * 0.69;
          if (Math.abs(diag + 9) < 6.2) val += 0.36;
          else if (Math.abs(diag - 11) < 3.6) val += 0.24;
          else if (diag > 16) val -= 0.14;
          // Inner frame shadow cast at top-left rim of glass
          if (r > midR - 2.6 && vv < 0.25) val -= 0.22 * (1 - (midR - r) / 2.6);
          // Traveling sweeping gloss flash across tilted mirror
          if (sheenX > -100) {
            const sd = Math.abs((x + ly * 0.52) - sheenX);
            if (sd < 4.0) val = 1.0;
            else if (sd < 8.5) val += 0.28;
          }
          workCol[idx] = val >= 0.94 ? P.white : sampleRamp(mirrorR, val, x, y, 0.06);
          workOcc[idx] = 3;
        }
      }
    }

    // 2) Left and right drawers (left slides smoothly forward during frames 20..64)
    const pullL = pulse(t, 20, 36, 48, 64);
    const smoothL = pullL * pullL * (3 - 2 * pullL);
    const shiftL = Math.round(smoothL * 11);
    drawDrawer(29, 94 + shiftL, 47, 19, smoothL);
    drawDrawer(85, 94, 47, 19, 0);

    // 3) Selective chromatic outline + clean 1px separator around mirror & sliding drawer
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        const o = workOcc[i];
        if (o) {
          // Thin inner seam where mirror overlaps pillar/stretcher or drawer pulls across carcass
          if (o === 3 && ((workOcc[i - 1] === 1) || (workOcc[i + 1] === 1) || (workOcc[i + size] === 1))) {
            data[i] = y > 62 ? P.outD : P.outM;
          } else {
            data[i] = workCol[i];
          }
          continue;
        }
        if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - size] || workOcc[i + size]) {
          data[i] = (y > 106 || x > 130) ? P.outD : (y < 42 ? P.outL : P.outM);
        } else if (y > 96 && workOcc[i - size] && !workOcc[i + size]) {
          data[i] = P.outD;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return vanity_hi;
},
function(){
const shoji_hi = (() => {
  // 障子　12fps・78コマ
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
    outD: hex("#2a1622"), outM: hex("#4d2922"), outL: hex("#7c472c"),
    groove: hex("#2d171c"),
    grip: hex("#3b2836"), gripHi: hex("#6e5364")
  };
  const woodR = makeRamp(["#452019", "#6b3421", "#93502b", "#bc723c", "#df9a54", "#f4c37b", "#fae0ad"], 14);
  const paperR = makeRamp(["#ccb394", "#dec8aa", "#ebdbb9", "#f6ebd0", "#fcf5e3", "#fffcf0"], 12);

  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  function woodTex(x, y, horiz) {
    const w = sNoise(horiz ? x * 0.05 : x * 0.35, horiz ? y * 0.35 : y * 0.05);
    const g = Math.sin((horiz ? y * 0.65 : x * 0.72) + w * 2.5) * 0.5 + 0.5;
    return g * 0.14 - 0.07;
  }

  // Pre-render one detailed shoji sliding panel (w=62, h=100) with kumiko lattice & washi paper
  const pw = 62, ph = 100;
  function makePanel(isFront) {
    const buf = new Uint32Array(pw * ph);
    const cols = 4, rows = 6;
    const innerL = 5, innerR = pw - 6, innerT = 5, innerB = 85; // bottom wood kick-panel koshi-ita y=86..94
    const cellW = (innerR - innerL + 1) / cols;
    const cellH = (innerB - innerT + 1) / rows;
    for (let y = 0; y < ph; y++) {
      for (let x = 0; x < pw; x++) {
        const idx = y * pw + x;
        // Thin outer wood rim line
        if (x === 0 || x === pw - 1 || y === 0 || y === ph - 1) {
          buf[idx] = (y === 0 || x === 0) && isFront ? P.outM : P.outD;
          continue;
        }
        // Frame stiles & bottom kick board
        const inFrame = x < innerL || x > innerR || y < innerT || y > innerB;
        if (inFrame) {
          const isHoriz = y < innerT || y > innerB;
          let v = (isFront ? 0.54 : 0.42) + woodTex(x + (isFront ? 0 : 37), y, isHoriz);
          if (y === 1) v += 0.18;
          if (x === 1) v += 0.14;
          if (x === pw - 2 || y === ph - 2) v -= 0.18;
          if (y >= 86 && y <= 95) {
            // Kick panel recessed slightly
            if (y === 86) v += 0.16;
            else if (y === 95) v -= 0.12;
            else v -= 0.04;
          }
          // Subtle inner bevel around paper opening
          if (x === innerL - 1 && y >= innerT && y <= innerB) v -= 0.14;
          if (y === innerT - 1 && x >= innerL && x <= innerR) v += 0.10;
          // Recessed vertical finger pull (hikite) on left outer stile of front panel
          if (isFront && x >= 1 && x <= 3 && y >= 47 && y <= 61) {
            buf[idx] = (x === 2 && y > 48 && y < 60) ? P.grip : P.gripHi;
            continue;
          }
          buf[idx] = sampleRamp(woodR, v, x, y, 0.08);
          continue;
        }

        // Inside paper area: check kumiko lattice bars (2px thick horizontal & vertical)
        const fx = (x - innerL) / cellW;
        const fy = (y - innerT) / cellH;
        const dxGrid = Math.min(fx - Math.floor(fx), Math.ceil(fx) - fx) * cellW;
        const dyGrid = Math.min(fy - Math.floor(fy), Math.ceil(fy) - fy) * cellH;
        if (dxGrid < 1.1 || dyGrid < 1.1) {
          let v = isFront ? 0.58 : 0.44;
          if (dyGrid < 0.5 && (y % 13) < 6) v += 0.10;
          if (dxGrid < 0.5 && fx < 2) v += 0.08;
          // Dark shadow edge under horizontal bar / right of vertical bar
          if ((y - innerT) % Math.round(cellH) === 1 || (x - innerL) % Math.round(cellW) === 1) v -= 0.12;
          buf[idx] = sampleRamp(woodR, v, x, y, 0.06);
          continue;
        }

        // Washi translucent paper with subtle mulberry fibers & diagonal warm daylight wash
        const fib = (sNoise(x * 0.65, y * 0.14) - 0.5) * 0.06 + (hash2(x, y) - 0.5) * 0.03;
        const diag = (x + y * 0.72) / (pw + ph * 0.72);
        let pv = (isFront ? 0.86 : 0.72) - diag * 0.34 + fib;
        // Soft faint shadow along upper-left edge of each paper pane from kumiko bar
        const cxLocal = (x - innerL) - Math.floor(fx) * cellW;
        const cyLocal = (y - innerT) - Math.floor(fy) * cellH;
        if (cyLocal < 2.6 || cxLocal < 2.4) pv -= 0.12;
        if (!isFront) pv -= 0.06;
        // Delicate diagonal sunlit pane stripe
        if (Math.abs((x + y * 0.82) - (isFront ? 78 : 74)) < 18) pv += 0.10;
        buf[idx] = sampleRamp(paperR, pv, x, y, 0.08);
      }
    }
    return buf;
  }

  const frontPanel = makePanel(true);
  const rearPanel = makePanel(false);

  // Outer rail frame spans x=15..144 (130px = 81.3%), y=22..138 (117px)
  const fx0 = 15, fx1 = 144, ty0 = 22, by0 = 123;
  const railH = 15;
  const baseCol = new Uint32Array(size * size);
  const baseOcc = new Uint8Array(size * size);

  function drawRail(yStart, isTop) {
    for (let y = yStart; y < yStart + railH; y++) {
      const ly = y - yStart;
      for (let x = fx0; x <= fx1; x++) {
        // Slightly rounded outer rail ends
        if ((ly === 0 || ly === railH - 1) && (x === fx0 || x === fx1)) continue;
        const i = y * size + x;
        baseOcc[i] = 1;
        // Recessed sliding groove band
        const inGroove = isTop ? (ly >= 10 && ly <= 13) : (ly >= 1 && ly <= 4);
        if (inGroove) {
          baseCol[i] = (ly === 10 || ly === 1) ? P.groove : woodR[1];
          continue;
        }
        let v = (isTop ? 0.50 : 0.44) + woodTex(x, y, true);
        if (ly === 0) v += 0.24;
        else if (ly === 1 || ly === 2) v += 0.14 - ((x - fx0) / 150) * 0.10;
        else if (ly === railH - 1) v -= 0.22;
        else if (ly === railH - 2) v -= 0.12;
        // Sunlit warm patch on front rail
        if (Math.abs(x - (isTop ? 56 : 96)) < 26) v += 0.08;
        baseCol[i] = sampleRamp(woodR, v, x, y, 0.08);
      }
    }
  }
  drawRail(ty0, true);
  drawRail(by0, false);

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  const workOcc = new Uint8Array(size * size);
  const workCol = new Uint32Array(size * size);

  return function(frame = 0) {
    const t = ((frame % 78) + 78) % 78;
    const open = pulse(t, 6, 31, 43, 70);
    const slide = Math.round(49 * (0.5 - 0.5 * Math.cos(open * Math.PI)));

    workOcc.set(baseOcc);
    workCol.set(baseCol);

    // 1) Rear right panel at fixed x=77, y=30
    const rx0 = 77, py0 = 30;
    for (let y = 0; y < ph; y++) {
      const dst = (py0 + y) * size + rx0;
      const src = y * pw;
      for (let x = 0; x < pw; x++) {
        workCol[dst + x] = rearPanel[src + x];
        workOcc[dst + x] = 1;
      }
    }

    // 2) Subtle cast shadow on rear panel right next to sliding front panel edge
    const lx0 = 21 + slide;
    const shEdge = lx0 + pw;
    for (let y = py0; y < py0 + ph; y++) {
      for (let dx = 0; dx < 5; dx++) {
        const sx = shEdge + dx;
        if (sx >= rx0 && sx < rx0 + pw) {
          const i = y * size + sx;
          workCol[i] = lerpColor(workCol[i], P.outD, 0.30 * (1 - dx / 5));
        }
      }
    }

    // 3) Front left panel sliding smoothly right
    for (let y = 0; y < ph; y++) {
      const dst = (py0 + y) * size + lx0;
      const src = y * pw;
      for (let x = 0; x < pw; x++) {
        workCol[dst + x] = frontPanel[src + x];
        workOcc[dst + x] = 1;
      }
    }

    // Redraw front lip of bottom rail & top lip of upper rail so panels sit cleanly INSIDE the grooves
    for (let x = fx0 + 1; x <= fx1 - 1; x++) {
      for (let y = ty0 + 12; y <= ty0 + 14; y++) {
        workCol[y * size + x] = baseCol[y * size + x];
      }
      for (let y = by0; y <= by0 + 2; y++) {
        workCol[y * size + x] = baseCol[y * size + x];
      }
    }

    // 4) Side frame vertical post shadows flanking the open space when sliding
    for (const px of [fx0 + 1, fx0 + 2, fx0 + 3, fx1 - 3, fx1 - 2, fx1 - 1]) {
      for (let y = ty0 + railH - 2; y < by0 + 2; y++) {
        const i = y * size + px;
        let v = px < 80 ? 0.56 : 0.36;
        if (px === fx0 + 2) v = 0.64;
        if (px === fx1 - 2) v = 0.28;
        workCol[i] = sampleRamp(woodR, v + woodTex(px, y, false), px, y, 0.06);
        workOcc[i] = 1;
      }
    }

    // 5) Selective outline around rails & side posts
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
          data[i] = y > 125 || x > 142 ? P.outD : y < 26 ? P.outL : P.outM;
        } else if (y > 134 && workOcc[i - size]) {
          data[i] = P.outD;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return shoji_hi;
},
function(){
const floorcushion_hi = (() => {
  // 座布団　12fps・60コマ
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
    outD: hex("#151126"), outM: hex("#262246"), outL: hex("#3d3e76")
  };
  const indigoR = makeRamp(["#1a1a42", "#26285f", "#383d82", "#4d56aa", "#6674cc", "#8498e6", "#a8bdf7", "#cddcff"], 16);
  const tasselR = makeRamp(["#7a3b14", "#b56122", "#e89238", "#ffc468", "#ffe6a8"], 10);

  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  // Oblique diamond perspective square cushion corners matching floorcushion_16bit
  // Top: (106,36), Right: (141,92), Bottom: (46,120), Left: (19,63) -> wait let's center cleanly!
  // Base 3/4 view matching ref16, sized cleanly inside 160px (~80% occ including corner tassels)
  const cx = 80, cy = 78;
  const axX = 36.5, axY = -8.0;  // u axis (right-up)
  const bxX = 13.5, bxY = 25.0;  // v axis (right-down)
  const det = axX * bxY - bxX * axY;

  const baseCol = new Uint32Array(size * size);
  const baseOcc = new Uint8Array(size * size);

  function pillowHeight(u, v) {
    // Slightly pinched pillow edge profile with cozy center tuft dimple
    const au = Math.abs(u), av = Math.abs(v);
    const edge = Math.max(0, 1 - Math.pow(au, 2.35)) * Math.max(0, 1 - Math.pow(av, 2.35));
    const puff = Math.pow(edge, 0.45);
    const dC = Math.hypot(u * 1.15, v * 1.15);
    const dimple = Math.exp(-(dC * dC) / 0.14) * 0.42;
    // 4 gentle corner creases radiating from tuft
    const diag1 = Math.exp(-Math.pow((u - v) * 4.2, 2)) * Math.exp(-dC * 2.2) * 0.08;
    const diag2 = Math.exp(-Math.pow((u + v) * 4.2, 2)) * Math.exp(-dC * 2.2) * 0.08;
    const fold = (sNoise(u * 3.8 + 1.1, v * 3.8 - 0.5) - 0.5) * 0.06;
    return puff - dimple - diag1 - diag2 + fold;
  }

  // Render cushion top & thick quilted side wall into static buffer (animated with smooth cloth sink wave)
  for (let y = 20; y < 140; y++) {
    for (let x = 10; x < 150; x++) {
      const dx = x - cx, dy = y - (cy - 4);
      // Sample side thickness skirt by testing shifted centers from bottom-most up
      let hit = false;
      let sideDepth = 0;
      let hu = 0, hv = 0;
      for (let z = 14; z >= 0; z -= 2) {
        const sy = dy - z * 0.9;
        const u = (dx * bxY - bxX * sy) / det;
        const v = (axX * sy - dx * axY) / det;
        // Slight bowed pillowy edges (slightly pinched corners)
        const bow = 0.06 * (1 - Math.min(1, u * u + v * v) * 0.5);
        if (Math.abs(u) <= 1.0 + bow && Math.abs(v) <= 1.0 + bow) {
          // Top dome displacement lifts pixels slightly
          if (z === 0) {
            hu = u; hv = v; hit = true; sideDepth = 0;
          } else if (!hit) {
            hu = u; hv = v; hit = true; sideDepth = z;
          }
        }
      }
      if (!hit) continue;

      const idx = y * size + x;
      baseOcc[idx] = 1;
      // Subtle linen/cotton basket-weave fabric grain
      const weave = (((x + y) & 1) === 0 ? 0.025 : -0.025) + ((x % 3 === 0 && y % 2 === 0) ? 0.018 : 0);

      if (sideDepth > 0) {
        // Thick quilted front/side skirt of cushion with corner welt seam
        const isFront = hv > 0;
        const uEdge = Math.abs(Math.abs(hu) - 1.0) < 0.06 || Math.abs(Math.abs(hv) - 1.0) < 0.06;
        let val = (isFront ? 0.28 : 0.18) - (sideDepth / 14) * 0.16 + weave;
        if (sideDepth <= 3) val += 0.14; // piped rim catching light
        if (uEdge && sideDepth > 4) val -= 0.06;
        // Shadow under lower-right
        if (hu > 0.2 && hv > 0.2) val -= 0.08;
        baseCol[idx] = sampleRamp(indigoR, val, x, y, 0.09);
      } else {
        // Top plush face with analytical normal from pillowHeight
        const eps = 0.04;
        const hx = (pillowHeight(hu + eps, hv) - pillowHeight(hu - eps, hv)) / (2 * eps);
        const hy = (pillowHeight(hu, hv + eps) - pillowHeight(hu, hv - eps)) / (2 * eps);
        const nLen = Math.hypot(-hx, -hy, 1.0) || 1;
        const nx = -hx / nLen, ny = -hy / nLen, nz = 1 / nLen;
        const diff = clamp(-nx * 0.42 - ny * 0.56 + nz * 0.71, 0, 1);
        const hVal = pillowHeight(hu, hv);
        let val = 0.18 + diff * 0.68 + weave;
        if (hVal < 0.35) val -= (0.35 - hVal) * 0.25;
        // Subtle traditional kasuri / woven diamond sheen near lit upper-left lobe
        if (hu < -0.1 && hv < 0.1) val += 0.07;
        // Welt cord piping right along cushion rim
        const dRim = Math.max(Math.abs(hu), Math.abs(hv));
        if (dRim > 0.94) val += (hu + hv < 0 ? 0.12 : -0.10);
        baseCol[idx] = sampleRamp(indigoR, val, x, y, 0.09);
      }
    }
  }

  // Stamp short corner fabric tassels (4 corners: little nub knots + fanned tuft threads)
  const corners = [
    [-1.08, -1.08, -0.7, -0.7],
    [ 1.08, -1.08,  0.8, -0.6],
    [ 1.08,  1.08,  0.8,  0.6],
    [-1.08,  1.08, -0.8,  0.6]
  ];
  for (const [cu, cv, dirX, dirY] of corners) {
    const px = cx + cu * axX + cv * bxX;
    const py = (cy - 3) + cu * axY + cv * bxY;
    for (let s = -1; s <= 7; s++) {
      const tx = px + dirX * s;
      const ty = py + dirY * s + s * s * 0.04;
      const rad = s < 2 ? 3.2 : 3.6 + (s - 2) * 0.35;
      for (let j = -5; j <= 5; j++) {
        for (let i = -5; i <= 5; i++) {
          if (Math.hypot(i, j) > rad) continue;
          const x = Math.round(tx + i), y = Math.round(ty + j);
          if (x < 3 || x >= size - 3 || y < 3 || y >= size - 3) continue;
          const idx = y * size + x;
          baseOcc[idx] = 1;
          const lit = clamp((-i * 0.5 - j * 0.6) / rad * 0.5 + 0.55 - s * 0.04, 0, 1);
          baseCol[idx] = sampleRamp(indigoR, 0.15 + lit * 0.55, x, y, 0.08);
        }
      }
    }
  }

  // Center golden silk cross-tuft stitch nestled inside center dimple
  const tuftX = cx, tuftY = cy - 3;
  for (let arm = 0; arm < 2; arm++) {
    const ang = arm === 0 ? 0.35 : -0.58;
    for (let s = -7; s <= 7; s++) {
      const px = tuftX + Math.cos(ang) * s;
      const py = tuftY + Math.sin(ang) * s * 0.72;
      for (let j = -2; j <= 2; j++) {
        for (let i = -2; i <= 2; i++) {
          const d = Math.hypot(i, j);
          if (d > 1.75) continue;
          const x = Math.round(px + i), y = Math.round(py + j);
          const idx = y * size + x;
          baseOcc[idx] = 1;
          const v = 0.72 - d * 0.25 - j * 0.15 - (s * 0.02);
          baseCol[idx] = sampleRamp(tasselR, v, x, y, 0.04);
        }
      }
    }
  }
  // Tiny dark knot depression right in center of cross stitch
  for (let j = -2; j <= 2; j++) {
    for (let i = -2; i <= 2; i++) {
      if (Math.hypot(i, j) < 1.6) {
        const idx = (tuftY + j) * size + (tuftX + i);
        baseCol[idx] = tasselR[1];
      }
    }
  }

  const preOcc = new Uint8Array(size * size);
  const preCol = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    const row = y * size;
    for (let x = 1; x < size - 1; x++) {
      const i = row + x;
      if (baseOcc[i]) {
        preCol[i] = baseCol[i];
        preOcc[i] = 1;
        continue;
      }
      if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - size] || baseOcc[i + size]) {
        preCol[i] = (y > 92 || x > 110) ? P.outD : y < 56 ? P.outL : P.outM;
        preOcc[i] = 1;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % 60) + 60) % 60;
    const sink = pulse(t, 6, 21, 29, 46) - 0.17 * pulse(t, 43, 48, 50, 55);
    // Center softly sinks down while four corners subtly lift up
    for (let x = 4; x < size - 4; x++) {
      const dist = (x - cx) / 56;
      const off = Math.round((Math.cos(dist * Math.PI * 0.92) * 6.4 + 0.8) * sink);
      for (let y = 16; y < size - 16; y++) {
        const sy = y - off;
        if (sy < 0 || sy >= size) continue;
        const col = preCol[sy * size + x];
        if (col) data[y * size + x] = col;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return floorcushion_hi;
},
function(){
const roundfan_hi = (() => {
  // うちわ　12fps・48コマ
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
    outD: hex("#1a1e38"), outM: hex("#284369"), outL: hex("#4579a8"),
    ribShow: hex("#7bbcd9"), ribDark: hex("#498cb5"),
    goldPin: hex("#fff2a3")
  };
  const paperR = makeRamp(["#1a659e", "#2d89c2", "#52b4e3", "#88d5f5", "#baeafa", "#e2f8ff", "#fffef8"], 14);
  const bambooR = makeRamp(["#5c281a", "#8a4222", "#b8652d", "#e3913e", "#f7bb62", "#ffe09a", "#fff3c8"], 14);

  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  // Pre-render the flat uchiwa sprite in high resolution (w=114, h=136) -> rotated/foreshortened cleanly per frame!
  const sw = 114, sh = 136;
  const srcCol = new Uint32Array(sw * sh);
  const srcOcc = new Uint8Array(sw * sh);
  const scx = 57, scy = 48; // fan head center; handle extends down to y=132

  for (let y = 2; y < sh - 2; y++) {
    for (let x = 2; x < sw - 2; x++) {
      const dx = x - scx, dy = y - scy;
      // 1) Round fan head silhouette (slightly broader classic uchiwa paddle shape)
      const ny = dy / 43;
      const nx = dx / (48 - Math.max(0, dy - 10) * 0.16);
      const inHead = nx * nx + ny * ny <= 1.0 && dy <= 41;

      // 2) Flared neck gusset bridging fan ribs down into handle (y=77..102)
      const inNeck = y >= 76 && y <= 104 && Math.abs(dx) <= (y < 93 ? 10.5 - (y - 76) * 0.28 : 5.8 - (y - 93) * 0.08);

      // 3) Straight rounded bamboo handle (y=102..133)
      const handleHW = 5.4;
      const inHandle = y >= 100 && y <= 132 && (y < 127 ? Math.abs(dx) <= handleHW : Math.hypot(dx / handleHW, (y - 127) / 5.2) <= 1.0);

      if (!inHead && !inNeck && !inHandle) continue;
      const idx = y * sw + x;
      srcOcc[idx] = 1;

      // Bamboo handle + flared throat guard
      if (inHandle || (y >= 88 && inNeck)) {
        const hw = inHandle ? handleHW : 6.0;
        const u = dx / hw;
        const nz = Math.sqrt(Math.max(0, 1 - u * u));
        let v = 0.24 + nz * 0.50 - u * 0.20 + (Math.sin(x * 1.4 + sNoise(x * 0.3, y * 0.08) * 2) * 0.05);
        // Subtle bamboo segment ring at throat & lower grip
        if (Math.abs(y - 96) < 2.2) {
          srcCol[idx] = (Math.hypot(dx, y - 96) < 3.6) ? sampleRamp(bambooR, 0.85 - Math.abs(dx) * 0.08, x, y, 0.04) : bambooR[2];
          continue;
        }
        if (y === 120 || y === 121) v -= 0.14;
        if (y > 128) v -= 0.20 * ((y - 128) / 4);
        srcCol[idx] = sampleRamp(bambooR, v, x, y, 0.07);
        continue;
      }

      // Paper fan face with curved translucent cyan-white shading & delicate radiating bamboo ribs
      const rHead = Math.hypot(nx, ny);
      const fib = (sNoise(x * 0.38, y * 0.16) - 0.5) * 0.06 + (hash2(x, y) - 0.5) * 0.025;
      let pv = 0.58 - nx * 0.22 - ny * 0.20 + fib;

      // Outer thin cyan paper rim border
      if (rHead > 0.935) pv -= 0.34;
      else if (rHead > 0.89) pv -= 0.12;

      // Glossy diagonal light sheen on upper-left paper curve
      const diag = nx * 0.72 + ny * 0.69;
      if (Math.abs(diag + 0.35) < 0.22 && rHead < 0.90) pv += 0.26;
      else if (Math.abs(diag + 0.35) < 0.38 && rHead < 0.90) pv += 0.10;

      // Faint translucent radial bamboo ribs originating from throat pivot (scx, y=94)
      const rdx = x - scx, rdy = y - 94;
      const distPivot = Math.hypot(rdx, rdy);
      const ang = Math.atan2(rdx, -rdy); // 0 = straight up
      const ribSpacing = 0.102;
      const ribPhase = Math.abs((ang / ribSpacing) - Math.round(ang / ribSpacing)) * ribSpacing * distPivot;
      if (rHead < 0.94 && Math.abs(ang) < 0.96) {
        if (ribPhase < 0.95) pv -= 0.11;
        else if (ribPhase < 1.65 && ang < 0) pv += 0.04;
      }

      // Curved semi-circular bamboo base collar (窓/骨の集まる部分) wrapping lower paper edge
      if (distPivot < 31 && y > 64) {
        let bv = 0.44 - (dx / 24) * 0.24 - ((y - 64) / 30) * 0.18;
        if (distPivot > 28) bv = 0.20;
        else if (ribPhase < 1.1) bv -= 0.16;
        else if (distPivot < 24 && Math.abs(dx) < 16) bv += 0.14;
        srcCol[idx] = sampleRamp(bambooR, bv, x, y, 0.07);
        continue;
      }

      // Also bottom V rim where head tapers into throat
      if (inNeck && y < 88) {
        let bv = 0.46 - (dx / 10) * 0.26;
        srcCol[idx] = sampleRamp(bambooR, bv, x, y, 0.07);
        continue;
      }

      srcCol[idx] = sampleRamp(paperR, pv, x, y, 0.07);
    }
  }

  // Selective outline around the flat source sprite
  const preCol = new Uint32Array(sw * sh);
  for (let y = 1; y < sh - 1; y++) {
    for (let x = 1; x < sw - 1; x++) {
      const i = y * sw + x;
      if (srcOcc[i]) {
        preCol[i] = srcCol[i];
        continue;
      }
      if (srcOcc[i - 1] || srcOcc[i + 1] || srcOcc[i - sw] || srcOcc[i + sw]) {
        preCol[i] = y > 92 ? P.outD : (x + y < 86 ? P.outL : P.outM);
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const phase = t * Math.PI / 12;
    const angle = Math.sin(phase);
    const widthScale = 0.80 + 0.20 * Math.cos(phase * 2);
    const shineShift = angle * 14;
    const centerY = 104;

    for (let sy = 0; sy < sh; sy++) {
      const dy = sy + 13; // places fan neatly y=13..147 (135px ~84.4%)
      if (dy < 1 || dy >= size - 1) continue;
      const scale = widthScale + (1 - widthScale) * clamp((sy - 72) / 28, 0, 1);
      const sway = (centerY - sy) * 0.16 * angle + Math.pow(Math.max(0, 82 - sy), 1.65) * 0.011 * Math.cos(phase);
      const halfSpan = Math.ceil(scx * scale) + 1;
      for (let i = -halfSpan; i <= halfSpan; i++) {
        const dx = Math.round(80 + i + sway);
        if (dx < 1 || dx >= size - 1) continue;
        const sx = Math.round(scx + i / scale);
        if (sx < 0 || sx >= sw) continue;
        let col = preCol[sy * sw + sx];
        if (!col) continue;
        // Subtle moving sheen sliding across the curved cyan paper as it fans
        if (sy < 72 && col !== P.outL && col !== P.outM && col !== P.outD) {
          const bDiff = Math.abs((sx - scx + sy * 0.45) - (-10 + shineShift));
          if (bDiff < 4.5 && col !== paperR[13]) col = lerpColor(col, paperR[13], 0.35);
        }
        data[dy * size + dx] = col;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return roundfan_hi;
},
function(){
const shoehorn_hi = (() => {
  // 靴べら　12fps・60コマ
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
    outD: hex("#261218"), outM: hex("#522316"), outL: hex("#853c1b"),
    spec: hex("#fff7d4")
  };
  const amberR = makeRamp(["#421810", "#6c2912", "#964015", "#bf5c1b", "#df7f27", "#f2a43b", "#fbc85f", "#ffe395", "#fff4c9"], 18);

  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  // Axis runs diagonally from bottom-left spoon tip to top-right hanging handle
  const ax = Math.cos(-0.785), ay = Math.sin(-0.785); // along length (-1 bottom-left, +1 top-right)
  const bx = -ay, by = ax; // perpendicular width

  // Width function along s in [-74..74] (length ~148px diagonal -> ~124px projected x/y = 77.5% occ)
  function halfWidth(s) {
    const u = (s + 74) / 148; // 0 = wide spoon end, 1 = handle end
    if (u < 0 || u > 1) return -1;
    if (u < 0.30) {
      const w = u / 0.30;
      return 20.5 * Math.pow(Math.sin(w * Math.PI * 0.5), 0.52);
    }
    if (u < 0.72) {
      const w = (u - 0.30) / 0.42;
      return 20.5 * (1 - w * w * 0.58) * (1 - w * 0.14) + 1.5;
    }
    const w = (u - 0.72) / 0.28;
    // Slight ergonomic flared handle head rounding smoothly at top tip
    const endRound = u > 0.88 ? Math.sqrt(Math.max(0, 1 - Math.pow((u - 0.88) / 0.12, 2))) : 1.0;
    return (8.8 + Math.sin(w * Math.PI) * 3.8) * endRound;
  }

  // Pre-build mask & height field in canonical (s, w) coordinates
  const baseOcc = new Uint8Array(size * size);
  const baseS = new Float32Array(size * size);
  const baseW = new Float32Array(size * size);
  const baseEdge = new Float32Array(size * size);
  const baseGrain = new Float32Array(size * size);
  const cx = 80, cy = 80;

  for (let y = 10; y < size - 10; y++) {
    for (let x = 10; x < size - 10; x++) {
      const dx = x - cx, dy = y - cy;
      // Add subtle side edge thickness underneath for 3D wood slab weight
      let hit = false, isRimSide = false;
      for (const zOff of [0, 2.2, 4.4]) {
        const s = (dx - zOff * 0.45) * ax + (dy - zOff) * ay;
        const w = (dx - zOff * 0.45) * bx + (dy - zOff) * by;
        const hw = halfWidth(s);
        if (hw <= 0 || Math.abs(w) > hw) continue;
        // Cut teardrop hanging hole near top-right handle end (s ~ 52, w ~ 0)
        if (Math.hypot((s - 54) / 7.8, w / 4.4) < 1.0) continue;
        hit = true;
        if (zOff === 0) {
          const i = y * size + x;
          baseOcc[i] = 1;
          baseS[i] = s;
          baseW[i] = w;
          baseEdge[i] = Math.abs(w) / hw;
          // Swirling rich amber wood grain running along the length
          const warp = sNoise(s * 0.045 + 1.3, w * 0.08 - 0.7) * 3.2;
          const rings = Math.sin(w * 0.42 + warp * 1.4 + Math.sin(s * 0.06) * 0.9) * 0.5 + 0.5;
          baseGrain[i] = rings * 0.17 - 0.085 + (sNoise(s * 0.18, w * 0.35) - 0.5) * 0.06;
          break;
        } else {
          isRimSide = true;
          const i = y * size + x;
          baseOcc[i] = 2; // shaded thickness bevel underneath
          baseS[i] = s;
          baseW[i] = w;
          baseEdge[i] = 1;
          break;
        }
      }
      void hit;
      void isRimSide;
    }
  }

  // Compute outline ring mask once
  const outMask = new Uint8Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (baseOcc[i]) continue;
      if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - size] || baseOcc[i + size]) {
        outMask[i] = (x + y > 175) ? 3 : (x + y < 140 ? 1 : 2);
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % 60) + 60) % 60;
    const a = t * Math.PI / 30;
    const roll = Math.sin(a);
    const shiftW = roll * 7.5; // moving specular sheen gliding across concave scoop
    const shiftS = roll * 14;

    for (let y = 10; y < size - 10; y++) {
      const row = y * size;
      for (let x = 10; x < size - 10; x++) {
        const i = row + x;
        const o = baseOcc[i];
        if (!o) {
          const om = outMask[i];
          if (om) data[i] = om === 3 ? P.outD : om === 1 ? P.outL : P.outM;
          continue;
        }
        if (o === 2) {
          // Dark rounded underside wood thickness bevel
          const s = baseS[i];
          data[i] = sampleRamp(amberR, 0.14 + (s > 10 ? 0.06 : 0), x, y, 0.06);
          continue;
        }
        const s = baseS[i], w = baseW[i], e = baseEdge[i];
        // Concave spoon bowl curve near s < -12, rounded convex grip near s > 18
        const uSpoon = clamp((-s + 15) / 80, 0, 1);
        const bowlDepth = uSpoon * (1 - e * e);
        const edgeRim = e > 0.80 ? (e - 0.80) / 0.20 : 0;

        // Cross-section tilt shading responds to roll
        const crossLit = (w / 18) * (uSpoon * -0.95 + (1 - uSpoon) * 0.65) + roll * 0.14;
        let v = 0.44 + crossLit * 0.28 + baseGrain[i];
        // Concave dark hollow pocket inside spoon curve
        v -= bowlDepth * 0.12;
        // Polished top-left lip catchlight & deep lower-right edge shade
        if (w < 0) v += edgeRim * 0.26;
        else v -= edgeRim * 0.24;

        // Smooth lacquered varnish highlight gliding along the spoon hollow & shaft
        const specDist = Math.hypot((w - (-3.5 + shiftW * 0.5)) / (6.5 + uSpoon * 4.5), (s - (-12 + shiftS)) / 36);
        const spec = Math.exp(-specDist * specDist * 2.2);
        v += spec * 0.42;

        // Bright sharp secondary crescent inside spoon cup
        const cupGlint = Math.exp(-Math.pow((s + 40 - roll * 6) / 16, 2) - Math.pow((w + 4.5 - roll * 3) / 4.2, 2));
        v += cupGlint * 0.36;

        // Soft warm bevel glow around hanging hole rim
        const dHole = Math.hypot((s - 54) / 8.8, w / 5.4);
        if (dHole < 1.25 && dHole > 0.90) v -= 0.18;

        data[i] = v > 0.96 ? P.spec : sampleRamp(amberR, v, x, y, 0.07);
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return shoehorn_hi;
},
function(){
const contactcase_hi = (() => {
  // コンタクトレンズケース　12fps・72コマ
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
    outD: hex("#1b1a36"), outM: hex("#3b4466"), outL: hex("#6e82ab"),
    white: hex("#ffffff")
  };
  const bodyR = makeRamp(["#69799c", "#8fa2c4", "#b8cae3", "#dbe7f5", "#f2f6fc", "#fffef9"], 14);
  const blueR = makeRamp(["#1a3e8c", "#1e66c7", "#2c98ec", "#65c9ff", "#aeeeff", "#e8fbff"], 14);
  const pinkR = makeRamp(["#7a1842", "#b2285a", "#e0497c", "#f97ea5", "#ffbad0", "#ffe6ee"], 14);
  const tealR = makeRamp(["#0a4d62", "#0f7f94", "#24b8b5", "#6ae6d8", "#cbf9f2"], 12);
  const salineR = makeRamp(["#86cde8", "#bae8f7", "#dff7ff", "#ffffff"], 10);

  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  // Layout: two side-by-side circular wells connected by smooth white plastic bridge
  const lCx = 48, rCx = 112, wCy = 86;
  const baseCol = new Uint32Array(size * size);
  const baseOcc = new Uint8Array(size * size);

  // 1) White molded plastic double-well base (pill shape combining two rounded bowls)
  function baseDist(px, py) {
    const dL = Math.hypot((px - lCx) / 36, (py - (wCy + 6)) / 31) - 1;
    const dR = Math.hypot((px - rCx) / 36, (py - (wCy + 6)) / 31) - 1;
    // Smooth bridge between cups
    const bx = clamp(px, lCx, rCx);
    const dB = Math.hypot((px - bx) / 16, (py - (wCy + 3)) / 24) - 1;
    // Smooth min union
    const k = 0.25;
    const h = clamp(0.5 + 0.5 * (Math.min(dL, dR) - dB) / k, 0, 1);
    return Math.min(dL, dR) * (1 - h) + dB * h - k * h * (1 - h);
  }

  for (let y = 40; y < 138; y++) {
    for (let x = 8; x < 152; x++) {
      // Check skirt shadow + top rounded deck
      let dTop = baseDist(x, y);
      let dBot = baseDist(x, y - 10);
      if (dTop > 0 && dBot > 0) continue;
      const i = y * size + x;
      baseOcc[i] = 1;
      if (dTop <= 0) {
        // Glossy white top casing deck
        const eps = 1.5;
        const gx = baseDist(x + eps, y) - baseDist(x - eps, y);
        const gy = baseDist(x, y + eps) - baseDist(x, y - eps);
        const gLen = Math.hypot(gx, gy) || 1;
        let v = 0.78 - (y - 60) * 0.004 - (x - 45) * 0.002;
        if (dTop > -0.14) v -= 0.14 * ((dTop + 0.14) / 0.14);
        // Subtle bevel sheen along front-left bridge
        if (gy > 0 && dTop > -0.22) v -= (gy / gLen) * 0.10;
        baseCol[i] = sampleRamp(bodyR, v, x, y, 0.06);
      } else {
        // Vertical white molded side wall with subtle cool ambient shadow
        let v = 0.34 + (1 - (x / 152)) * 0.26;
        if (y > 110) v -= 0.14;
        if (Math.abs(x - 80) < 16) v += 0.06;
        baseCol[i] = sampleRamp(bodyR, v, x, y, 0.06);
      }
    }
  }

  // Right recessed teal well interior visible beneath the pink flip cap
  function drawWellInterior(cx, cy, isOpenGlint, t) {
    const rx = 28.5, ry = 23.5;
    for (let y = Math.floor(cy - ry - 3); y <= Math.ceil(cy + ry + 3); y++) {
      for (let x = Math.floor(cx - rx - 3); x <= Math.ceil(cx + rx + 3); x++) {
        const u = (x - cx) / rx, vv = (y - cy) / ry;
        const r = Math.hypot(u, vv);
        const i = y * size + x;
        if (r > 1.0 && r <= 1.12) {
          // Raised glossy white collar rim around well
          baseCol[i] = sampleRamp(bodyR, vv < 0 ? 0.96 : 0.62, x, y, 0.04);
          baseOcc[i] = 1;
        } else if (r <= 1.0) {
          // Deep recessed aqua-teal cup + crystal clear saline meniscus & immersed lens rim
          let tv = 0.26 + vv * 0.22 + (u * 0.08);
          if (r > 0.72) tv -= 0.12 * ((r - 0.72) / 0.28);
          if (r < 0.80) {
            // Subtle curved clear contact lens floating in saline
            const lDist = Math.abs(r - 0.56);
            if (lDist < 0.05) tv += 0.36;
          }
          if (isOpenGlint && Math.hypot(u + 0.34, vv + 0.26) < 0.20) {
            baseCol[i] = P.white;
          } else {
            baseCol[i] = sampleRamp(tealR, tv + (Math.sin(t * 0.1) * 0), x, y, 0.07);
          }
          baseOcc[i] = 1;
        }
      }
    }
  }
  drawWellInterior(rCx, wCy - 1, false, 0);

  // Function to draw a glossy ridged circular cap (blue or pink) with realistic vertical foreshortening
  function drawCap(bufCol, bufOcc, cx, cy, rx, ry, sy, ramp, thick, isLidBack) {
    const ryEff = Math.max(4, ry * sy);
    const thickEff = Math.max(3, Math.round(thick * Math.max(0.35, sy)));
    // Skirt side wall
    for (let y = Math.floor(cy - ryEff); y <= Math.ceil(cy + ryEff + thickEff); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx;
        const vt = (y - cy) / ryEff;
        const vb = (y - (cy + thickEff)) / ryEff;
        const inTop = u * u + vt * vt <= 1.0;
        const inBot = u * u + vb * vb <= 1.0;
        if (!inTop && !inBot && !(Math.abs(u) <= 1 && y >= cy && y <= cy + thickEff)) continue;
        const i = y * size + x;
        if (inTop) {
          const r = Math.hypot(u, vt);
          let v;
          if (isLidBack) {
            // Smooth underside of opened pink lid reflecting glistening moisture
            v = 0.72 - r * 0.22 - u * 0.10;
            if (r > 0.76 && r < 0.90) v = 0.30; // recessed rubber gasket groove
            else if (r > 0.90) v = 0.62;
            if (Math.hypot(u + 0.32, vt + 0.24) < 0.22) v = 0.96;
          } else {
            // Glossy domed screw cap with soft concentric bevel ring & curved specular streak
            v = 0.56 - u * 0.24 - vt * 0.28 - Math.pow(r, 2.2) * 0.20;
            if (r > 0.72 && r < 0.80) v -= 0.16;
            else if (r >= 0.80 && r < 0.88) v += 0.10;
            // Curved upper-left bright gloss arc
            const arc = Math.hypot(u + 0.34, vt + 0.34);
            if (arc < 0.26 && r < 0.78) v = 0.96;
            else if (Math.abs(r - 0.54) < 0.08 && u < 0 && vt < 0) v += 0.26;
          }
          bufCol[i] = v > 0.93 ? P.white : sampleRamp(ramp, v, x, y, 0.06);
        } else {
          // Vertical knurled grip ridges wrapping cap side skirt
          const ang = Math.acos(clamp(u, -1, 1));
          const rib = Math.sin(ang * 18) * 0.08;
          let v = 0.32 - u * 0.28 + rib;
          if (y > cy + thickEff - 2) v -= 0.12;
          bufCol[i] = sampleRamp(ramp, v, x, y, 0.06);
        }
        bufOcc[i] = 2;
      }
    }
  }

  // Stamp closed blue left cap into static base buffer
  drawCap(baseCol, baseOcc, lCx, wCy - 4, 30.5, 25.0, 1.0, blueR, 11, false);

  const workCol = new Uint32Array(size * size);
  const workOcc = new Uint8Array(size * size);

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function sparkle(cx, cy, r) {
    for (let i = -r; i <= r; i++) {
      const col = Math.abs(i) <= Math.ceil(r * 0.5) ? P.white : salineR[7];
      if (cx + i >= 0 && cx + i < size) data[cy * size + (cx + i)] = col;
      if (cy + i >= 0 && cy + i < size) data[(cy + i) * size + cx] = col;
    }
  }

  return function(frame = 0) {
    const t = ((frame % 72) + 72) % 72;
    workCol.set(baseCol);
    workOcc.set(baseOcc);

    const open = pulse(t, 8, 28, 44, 66);
    const eOpen = open * open * (3 - 2 * open);

    // Draw glistening animated saline pool shimmer when lid is open
    if (eOpen > 0.15) {
      const rx = 24, ry = 19;
      for (let y = Math.floor(wCy - 1 - ry); y <= Math.ceil(wCy - 1 + ry); y++) {
        for (let x = Math.floor(rCx - rx); x <= Math.ceil(rCx + rx); x++) {
          const u = (x - rCx) / rx, vv = (y - (wCy - 1)) / ry;
          const r = Math.hypot(u, vv);
          if (r > 1) continue;
          const i = y * size + x;
          let wave = Math.sin(u * 4 + vv * 2 - t * 0.25) * 0.06;
          let tv = 0.36 + vv * 0.18 + wave;
          if (Math.abs(r - 0.62) < 0.06) tv += 0.30; // floating lens edge
          if (r > 0.85) tv -= 0.16;
          workCol[i] = sampleRamp(tealR, tv, x, y, 0.06);
        }
      }
    }

    // Pink right cap pivots back around hinge y=61: compresses shut -> flips up showing underside
    if (eOpen < 0.52) {
      const sy = Math.max(0.16, 1 - eOpen * 1.66);
      const cyCap = (wCy - 4) - eOpen * 32;
      drawCap(workCol, workOcc, rCx, cyCap, 30.5, 25.0, sy, pinkR, 11, false);
    } else {
      const sy = clamp((eOpen - 0.52) / 0.48, 0.18, 1.0);
      const cyCap = 61 - sy * 20;
      drawCap(workCol, workOcc, rCx, cyCap, 30.5, 24.0, sy * 0.96, pinkR, 6, true);
    }

    // Selective chromatic outline
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (workOcc[i]) {
          // Crisp separator seam between cap & white base
          if (workOcc[i] === 2 && (workOcc[i + size] === 1 && y > 62)) {
            data[i] = P.outM;
          } else {
            data[i] = workCol[i];
          }
          continue;
        }
        if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - size] || workOcc[i + size]) {
          data[i] = y > 116 ? P.outD : y < 58 ? P.outL : P.outM;
        }
      }
    }

    // Crisp animated liquid surface glint when lid is fully open
    if (eOpen > 0.72) {
      const sOff = Math.round(Math.sin(t * Math.PI / 12) * 5);
      sparkle(rCx - 2 + sOff, wCy - 4, 4);
      sparkle(rCx + 9 + Math.round(sOff * 0.5), wCy + 5, 2);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return contactcase_hi;
},
function(){
const lashcurler_hi = (() => {
  // ビューラー　12fps・54コマ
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
    outD: hex("#1d1629"), outM: hex("#3b3452"), outL: hex("#6c6b8c"),
    white: hex("#ffffff")
  };
  const chromeR = makeRamp(["#38314d", "#5b5878", "#8388a8", "#b2bad6", "#dce3f7", "#f5f8ff", "#ffffff"], 16);
  const rubberR = makeRamp(["#171324", "#262136", "#3a344f", "#534d6b"], 8);

  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  function segDist(px, py, x1, y1, x2, y2) {
    const vx = x2 - x1, vy = y2 - y1;
    const u = clamp(((px - x1) * vx + (py - y1) * vy) / (vx * vx + vy * vy || 1), 0, 1);
    return { d: Math.hypot(px - (x1 + u * vx), py - (y1 + u * vy)), u };
  }

  // Static upper arched frame + two side guide rods + bottom brace
  const backCol = new Uint32Array(size * size);
  const backOcc = new Uint8Array(size * size);

  const cx = 80;
  // Upper sweeping arch clamp (y=19..46, arching over x=42..118)
  for (let y = 14; y < 105; y++) {
    for (let x = 32; x < 128; x++) {
      const dx = x - cx;
      const archY = 23 + (dx * dx) / 145;
      const inUpper = Math.abs(dx) <= 38 && y >= archY && y <= archY + 12.5;
      const inLowerBar = Math.abs(dx) <= 34 && y >= 68 + (dx * dx) / 260 && y <= 76 + (dx * dx) / 260;
      const inGuideL = Math.abs(x - 48) <= 4.2 && y >= 34 && y <= 78;
      const inGuideR = Math.abs(x - 112) <= 4.2 && y >= 34 && y <= 78;
      // Inner tapered Y-strut connecting lower clamp down to pivot joint
      const inStem = Math.abs(dx) <= 13 - Math.max(0, y - 75) * 0.22 && y >= 72 && y <= 96;
      if (!inUpper && !inLowerBar && !inGuideL && !inGuideR && !inStem) continue;

      const i = y * size + x;
      backOcc[i] = 1;
      let v = 0.50;
      if (inUpper) {
        const yn = (y - archY) / 12.5;
        // Polished metallic sky-horizon-ground reflection across curved lash band
        v = yn < 0.28 ? 0.90 - yn * 0.6 : yn < 0.58 ? 0.72 - (yn - 0.28) * 1.6 : 0.22 + (yn - 0.58) * 0.35;
        v -= (dx / 45) * 0.14;
        if (Math.abs(dx + 12) < 9 && yn < 0.45) v = 0.98;
      } else if (inGuideL || inGuideR) {
        const gx = inGuideL ? (x - 48) / 4.2 : (x - 112) / 4.2;
        v = 0.48 + Math.sqrt(Math.max(0, 1 - gx * gx)) * 0.40 - gx * 0.22;
        if (y > 68) v -= 0.15;
      } else if (inLowerBar) {
        const by = (y - (68 + (dx * dx) / 260)) / 8;
        v = 0.62 - by * 0.42 - (dx / 42) * 0.12;
      } else {
        v = 0.38 - (dx / 18) * 0.22 - (y - 72) * 0.008;
      }
      backCol[i] = v > 0.95 ? P.white : sampleRamp(chromeR, v, x, y, 0.06);
    }
  }

  // Stamp thick curved silver ring-arm sprite helper (pivot at origin)
  function drawRingArm(bufCol, bufOcc, side, angle) {
    const pivX = cx, pivY = 82;
    const c = Math.cos(angle), s = Math.sin(angle);
    // In local coords for side=-1 (left) or +1 (right):
    // Arm goes from pivot (0,0) diagonally down-outward to ring center (side*30, 38)
    const rcx = side * 30, rcy = 39;
    const rOut = 24.5, rIn = 15.2;
    const sx = side * 20, sy = 25;
    // Transform bounding box
    for (let y = 70; y <= 148; y++) {
      for (let x = 12; x <= 148; x++) {
        const wx = x - pivX, wy = y - pivY;
        // Inverse rotate back into arm local coords
        const lx = wx * c + wy * s;
        const ly = -wx * s + wy * c;

        // Check finger loop torus
        const dr = Math.hypot(lx - rcx, ly - rcy);
        const inRing = dr <= rOut && dr >= rIn;
        // Check curved stem connecting pivot to ring
        const seg = segDist(lx, ly, side * 2, 0, sx, sy);
        const inStem = seg.d <= 5.6;
        if (!inRing && !inStem) continue;

        const i = y * size + x;
        let v = 0.56;
        if (inRing) {
          const rn = (dr - rIn) / (rOut - rIn); // 0 inner, 1 outer
          const ang = Math.atan2(ly - rcy, lx - rcx);
          const dome = Math.sin(rn * Math.PI);
          const dir = -Math.cos(ang + 0.85);
          v = 0.24 + dome * 0.44 + dir * 0.30;
          // Crisp shiny curved specular on upper-left arc of each metal loop
          if (Math.abs(rn - 0.55) < 0.22 && dir > 0.55) v = 0.96;
          if (rn < 0.14 || rn > 0.88) v -= 0.18;
        } else {
          // Cylindrical tubular arm shading
          const nx = (lx - (side * 2 + seg.u * (sx - side * 2))) / 5.6;
          const nz = Math.sqrt(Math.max(0, 1 - nx * nx * 0.7));
          v = 0.28 + nz * 0.52 - nx * 0.26 * (side < 0 ? 1 : 0.7);
          if (Math.abs(nx + 0.3) < 0.28) v = 0.92;
        }
        bufCol[i] = v > 0.94 ? P.white : sampleRamp(chromeR, v, x, y, 0.06);
        bufOcc[i] = 2;
      }
    }
  }

  // Sliding press bar + dark curved rubber lash cushion pad + central push stem
  function drawPress(bufCol, bufOcc, liftY) {
    const baseY = 47 - liftY;
    for (let y = Math.floor(baseY - 4); y <= Math.ceil(baseY + 42); y++) {
      for (let x = 49; x <= 111; x++) {
        const dx = x - cx;
        const padArch = baseY + (dx * dx) / 170;
        const inRubber = Math.abs(dx) <= 29 && y >= padArch && y <= padArch + 7.5;
        const inCradle = Math.abs(dx) <= 30 && y > padArch + 6.5 && y <= padArch + 12.5;
        const inRod = Math.abs(dx) <= 4.6 && y >= padArch + 11 && y <= 84;
        if (!inRubber && !inCradle && !inRod) continue;
        const i = y * size + x;
        if (inRubber) {
          const rn = (y - padArch) / 7.5;
          let v = 0.72 - rn * 0.55 - Math.abs(dx / 38) * 0.20;
          if (rn < 0.25 && Math.abs(dx + 8) < 12) v += 0.28;
          bufCol[i] = sampleRamp(rubberR, v, x, y, 0.05);
          bufOcc[i] = 3;
        } else if (inCradle) {
          const cn = (y - (padArch + 6.5)) / 6;
          const v = 0.74 - cn * 0.42 - (dx / 42) * 0.16;
          bufCol[i] = sampleRamp(chromeR, v, x, y, 0.06);
          bufOcc[i] = 3;
        } else {
          const rx = dx / 4.6;
          const v = 0.34 + Math.sqrt(Math.max(0, 1 - rx * rx)) * 0.46 - rx * 0.24;
          bufCol[i] = sampleRamp(chromeR, v, x, y, 0.06);
          bufOcc[i] = 3;
        }
      }
    }
  }

  function drawPivotBolt(bufCol, bufOcc) {
    const px = cx, py = 82;
    for (let y = py - 9; y <= py + 9; y++) {
      for (let x = px - 9; x <= px + 9; x++) {
        const dx = x - px, dy = y - py;
        const r = Math.hypot(dx, dy);
        if (r > 8.6) continue;
        const i = y * size + x;
        if (r > 7.4) {
          bufCol[i] = dy > 0 ? P.outD : P.outM;
        } else {
          const u = dx / 7.4, vv = dy / 7.4;
          const nz = Math.sqrt(Math.max(0, 1 - u * u - vv * vv));
          let v = 0.28 + clamp(-u * 0.45 - vv * 0.52 + nz * 0.72, 0, 1) * 0.65;
          // Recessed cross-head slot on metallic rivet
          if (Math.abs(dx - dy * 0.55) < 1.3 && r < 4.5) v = 0.12;
          else if (Math.abs(dx - dy * 0.55 + 1.4) < 0.8 && r < 4.5) v = 0.92;
          bufCol[i] = v > 0.93 ? P.white : sampleRamp(chromeR, v, x, y, 0.05);
        }
        bufOcc[i] = 4;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  const workCol = new Uint32Array(size * size);
  const workOcc = new Uint8Array(size * size);

  return function(frame = 0) {
    const t = ((frame % 54) + 54) % 54;
    const squeeze = pulse(t, 8, 19, 28, 41);
    const eSq = squeeze * squeeze * (3 - 2 * squeeze);

    workCol.set(backCol);
    workOcc.set(backOcc);

    drawPress(workCol, workOcc, eSq * 10.5);
    drawRingArm(workCol, workOcc, -1, -0.17 * eSq);
    drawRingArm(workCol, workOcc, 1, 0.17 * eSq);
    drawPivotBolt(workCol, workOcc);

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        const o = workOcc[i];
        if (o) {
          // Subtle inner contact seam separating rubber press bar & arms from back frame
          if ((o === 3 && workOcc[i - size] === 1 && y < 60) || (o === 2 && workOcc[i + size] === 1)) {
            data[i] = P.outM;
          } else {
            data[i] = workCol[i];
          }
          continue;
        }
        if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - size] || workOcc[i + size]) {
          data[i] = y > 106 ? P.outD : y < 38 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return lashcurler_hi;
},
function(){
const mascara_hi = (() => {
  // マスカラ　12fps・72コマ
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
    outD: hex("#150f1f"), outM: hex("#2d2042"), outL: hex("#523978"),
    white: hex("#fffef9"), bristle: hex("#1a1524"), bristleHi: hex("#4d4466")
  };
  const blackR = makeRamp(["#171321", "#242236", "#3a3854", "#5c597a", "#918fb0", "#d4d4eb"], 14);
  const purpleR = makeRamp(["#340e42", "#591d73", "#842ca6", "#b24cd4", "#db8af5", "#f5ceff"], 16);
  const goldR = makeRamp(["#7a3a12", "#bd681e", "#e89c28", "#ffd04d", "#ffea8f", "#fffbe0"], 12);
  const rodR = makeRamp(["#383a52", "#6d7494", "#aab4d4", "#e3ebff"], 8);

  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  // Tube spans y=84..144 (height 60, width 34), Cap+brush when pulled up reaches y=16 -> total span 129px (~80.6%)
  const cx = 80;
  const tubeCol = new Uint32Array(size * size);
  const tubeOcc = new Uint8Array(size * size);

  function buildTube(yTop) {
    tubeCol.fill(0);
    tubeOcc.fill(0);
    const yBot = yTop + 60;
    const neckW = 11.2, bodyW = 16.5;

    for (let y = yTop - 14; y <= yBot; y++) {
      if (y < yTop) {
        // Threaded glossy neck cylinder sticking up when cap is lifted
        const uMax = neckW;
        for (let x = Math.floor(cx - uMax - 1); x <= Math.ceil(cx + uMax + 1); x++) {
          const u = (x - cx) / uMax;
          if (Math.abs(u) > 1) continue;
          const nz = Math.sqrt(Math.max(0, 1 - u * u));
          let v = 0.22 + nz * 0.42 - u * 0.16;
          // Crisp helical screw thread ribs
          const thread = Math.sin((y - (yTop - 14)) * 1.45 + u * 0.9);
          if (thread > 0.35) v += 0.20;
          else if (thread < -0.55) v -= 0.16;
          if (y === yTop - 14) v = 0.08; // mouth opening dark edge
          tubeCol[y * size + x] = sampleRamp(blackR, v, x, y, 0.05);
          tubeOcc[y * size + x] = 1;
        }
        // Dark hollow mouth oval rim
        if (y === yTop - 14 || y === yTop - 13) {
          for (let x = cx - 7; x <= cx + 7; x++) {
            tubeCol[y * size + x] = P.outD;
          }
        }
        continue;
      }

      // Main tube body: rounded shoulder + gold collar band + glossy black cylinder + curved base
      const ly = y - yTop;
      let hw = bodyW;
      if (ly < 4) hw = bodyW - (4 - ly) * 0.8;
      else if (ly > 54) hw = bodyW * Math.sqrt(Math.max(0, 1 - Math.pow((ly - 54) / 6.8, 2)));
      for (let x = Math.floor(cx - hw - 1); x <= Math.ceil(cx + hw + 1); x++) {
        const u = (x - cx) / hw;
        if (Math.abs(u) > 1) continue;
        const i = y * size + x;
        tubeOcc[i] = 1;
        const isGoldBand = ly >= 4 && ly <= 10;
        const nz = Math.sqrt(Math.max(0, 1 - u * u));
        if (isGoldBand) {
          // Polished gold metallic ring catching studio reflection stripes
          let gv = 0.30 + nz * 0.42 - Math.abs(u + 0.36) * 0.65;
          if (Math.abs(u + 0.38) < 0.14) gv = 0.96;
          else if (Math.abs(u - 0.32) < 0.10) gv += 0.25;
          if (ly === 4) gv += 0.14;
          if (ly === 10) gv -= 0.18;
          tubeCol[i] = gv > 0.94 ? P.white : sampleRamp(goldR, gv, x, y, 0.05);
        } else {
          // Glossy lacquered black glass-like tube with sharp vertical highlight ribbon
          let bv = 0.18 + nz * 0.30 - Math.abs(u + 0.42) * 0.30;
          if (u > -0.58 && u < -0.34) bv = 0.82 - Math.abs(u + 0.46) * 1.4;
          else if (u > -0.22 && u < -0.14) bv = 0.56;
          else if (u > 0.58 && u < 0.72) bv = 0.38; // subtle rim bounce
          if (ly === 0 || ly === 1) bv += 0.12;
          if (ly > 54) bv -= 0.14 * ((ly - 54) / 6);
          tubeCol[i] = sampleRamp(blackR, bv, x, y, 0.05);
        }
      }
    }
  }

  // Draw rotating/tilting wand (purple glossy cap + gold lower band + silver stem + helical spiral bristle brush)
  function drawWand(bufCol, bufOcc, pivX, pivY, angle, dyOff) {
    const c = Math.cos(angle), s = Math.sin(angle);
    // Wand local y: -62 (top of purple cap) .. -11 (gold collar bottom) .. +33 (brush tip)
    for (let y = 8; y < size - 8; y++) {
      for (let x = 24; x < size - 24; x++) {
        const wx = x - pivX;
        const wy = y - (pivY + dyOff);
        // Inverse rotate
        const lx = wx * c + wy * s;
        const ly = -wx * s + wy * c;

        // 1) Purple cap (ly in -64..-12)
        if (ly >= -64 && ly <= -12) {
          let hw = 16.5;
          if (ly < -59) hw = 16.5 * Math.sqrt(Math.max(0, 1 - Math.pow((-59 - ly) / 5.4, 2)));
          if (Math.abs(lx) <= hw) {
            const u = lx / hw;
            const nz = Math.sqrt(Math.max(0, 1 - u * u));
            const i = y * size + x;
            if (ly >= -18) {
              // Brushed gold collar band at bottom of cap
              let gv = 0.32 + nz * 0.42 - Math.abs(u + 0.36) * 0.65;
              if (Math.abs(u + 0.38) < 0.15) gv = 0.96;
              if (ly === -12) gv -= 0.16;
              bufCol[i] = gv > 0.94 ? P.white : sampleRamp(goldR, gv, x, y, 0.05);
            } else {
              // Satin royal-purple metallic cylinder with dual specular ribbon
              let pv = 0.22 + nz * 0.42 - u * 0.16;
              if (u > -0.58 && u < -0.32) pv = 0.88 - Math.abs(u + 0.45) * 1.4;
              else if (u > 0.32 && u < 0.48) pv += 0.18;
              if (ly < -60) pv += 0.12;
              bufCol[i] = pv > 0.95 ? P.white : sampleRamp(purpleR, pv, x, y, 0.06);
            }
            bufOcc[i] = 2;
            continue;
          }
        }

        // 2) Slender metallic wand rod (ly in -12..14)
        if (ly > -12 && ly <= 16 && Math.abs(lx) <= 2.6) {
          const u = lx / 2.6;
          const i = y * size + x;
          bufCol[i] = sampleRamp(rodR, 0.34 + Math.sqrt(Math.max(0, 1 - u * u)) * 0.56 - u * 0.20, x, y, 0.04);
          bufOcc[i] = 2;
          continue;
        }

        // 3) Tapered helical spiral black bristle brush (ly in 11..39)
        if (ly >= 11 && ly <= 39) {
          const uLen = (ly - 11) / 28; // 0 top, 1 tip
          const coreHW = 2.0 * (1 - uLen * 0.35);
          const brisHW = 7.4 * Math.pow(Math.sin(clamp(uLen * 1.02 + 0.08, 0, 1) * Math.PI), 0.58);
          // Spiral ridge modulation
          const ridge = Math.sin(ly * 0.95 + lx * 0.45);
          const effHW = brisHW * (0.72 + 0.28 * (ridge * 0.5 + 0.5));
          if (Math.abs(lx) <= coreHW) {
            const i = y * size + x;
            bufCol[i] = P.bristle;
            bufOcc[i] = 2;
          } else if (Math.abs(lx) <= effHW && ridge > -0.35) {
            const i = y * size + x;
            bufCol[i] = (lx < -2 && ridge > 0.35) ? P.bristleHi : P.bristle;
            bufOcc[i] = 2;
          }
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
    const lift = pulse(t, 7, 27, 39, 58);
    const eLift = lift * lift * (3 - 2 * lift);
    const lean = pulse(t, 25, 33, 35, 42);
    const eLean = lean * lean * (3 - 2 * lean);

    // Subtle counter-motion so the whole open composition stays well centered inside 160px
    const shift = Math.round(eLift * 44);
    const tubeTop = 74 + Math.round(shift * 0.26); // 74 -> 85 (tube bottom 134 -> 145)
    buildTube(tubeTop);

    workCol.fill(0);
    workOcc.fill(0);

    // Draw wand BEHIND tube so brush emerges seamlessly out of the threaded neck opening!
    const wandBaseY = tubeTop + 13;
    drawWand(workCol, workOcc, cx, wandBaseY, eLean * 0.22, -shift + 2);

    // Stamp tube cleanly in front of brush shaft when inserted
    for (let i = 0; i < size * size; i++) {
      if (tubeOcc[i]) {
        workCol[i] = tubeCol[i];
        workOcc[i] = 1;
      }
    }

    // Selective chromatic outline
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
          data[i] = y > 110 ? P.outD : y < 58 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return mascara_hi;
},
function(){
const corkscrew_hi = (() => {
  // コルク抜き　12fps・60コマ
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
    outD: hex("#22121a"), outM: hex("#4a2420"), outL: hex("#733b24"),
    white: hex("#ffffff")
  };
  const woodR = makeRamp(["#421a16", "#6a2a1c", "#923d1f", "#bd5925", "#e27e35", "#f5a957", "#ffd28c"], 14);
  const metalR = makeRamp(["#2f2f47", "#4e5170", "#7b84a6", "#abb6d4", "#d7e2f5", "#f3f8ff", "#ffffff"], 16);

  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  // Pre-build plump rounded horizontal wood handle + steel neck ferrule collar (width 114px, height 50px)
  const hw = 122, hh = 52;
  const hCol = new Uint32Array(hw * hh);
  const hOcc = new Uint8Array(hw * hh);
  const hcx = 61, hcy = 20;

  for (let y = 0; y < hh; y++) {
    for (let x = 0; x < hw; x++) {
      const dx = x - hcx, dy = y - hcy;
      // Ergonomic bulbous rounded crossbar tapering slightly toward center waist
      const u = dx / 57;
      if (Math.abs(u) <= 1) {
        const endCap = Math.abs(u) > 0.80 ? Math.sqrt(Math.max(0, 1 - Math.pow((Math.abs(u) - 0.80) / 0.20, 2))) : 1.0;
        const barH = (12.8 + Math.pow(Math.abs(u), 1.6) * 3.8) * endCap;
        if (Math.abs(dy) <= barH) {
          const vNorm = dy / barH;
          const nz = Math.sqrt(Math.max(0, 1 - vNorm * vNorm));
          const warp = sNoise(x * 0.06, y * 0.16) * 2.2;
          const grain = (Math.sin(y * 0.45 + warp * 1.6) * 0.5 + 0.5) * 0.15 - 0.075;
          let v = 0.24 + nz * 0.48 - vNorm * 0.22 - u * 0.08 + grain;
          // Slight carved collar grooves flanking both wooden knobs
          if (Math.abs(Math.abs(dx) - 34) < 1.6) v -= 0.16;
          if (vNorm < -0.55 && Math.abs(dx) < 42) v += 0.14;
          if (Math.abs(dx) > 40 && vNorm < -0.3) v += 0.12;
          hCol[y * hw + x] = sampleRamp(woodR, v, x, y, 0.07);
          hOcc[y * hw + x] = 1;
        }
      }
      // Steel ferrule collar descending from crossbar center down to worm root (y=32..48)
      if (y >= 30 && y <= 49) {
        const rad = y < 37 ? 12.2 : 10.6 - (y - 37) * 0.12;
        if (Math.abs(dx) <= rad) {
          const rx = dx / rad;
          const nz = Math.sqrt(Math.max(0, 1 - rx * rx));
          let mv = 0.24 + nz * 0.46 - rx * 0.24;
          if (Math.abs(rx + 0.42) < 0.16) mv = 0.96;
          else if (Math.abs(rx - 0.36) < 0.12) mv += 0.18;
          if (y === 30 || y === 31 || y === 37) mv -= 0.20;
          if (y === 49) mv -= 0.24;
          hCol[y * hw + x] = mv > 0.94 ? P.white : sampleRamp(metalR, mv, x, y, 0.06);
          hOcc[y * hw + x] = 2;
        }
      }
    }
  }

  const workCol = new Uint32Array(size * size);
  const workOcc = new Uint8Array(size * size);

  function stampDisk(cx, cy, r, val, isFront) {
    const r2 = r * r;
    const x0 = Math.floor(cx - r), x1 = Math.ceil(cx + r);
    const y0 = Math.floor(cy - r), y1 = Math.ceil(cy + r);
    for (let y = y0; y <= y1; y++) {
      if (y < 1 || y >= size - 1) continue;
      for (let x = x0; x <= x1; x++) {
        if (x < 1 || x >= size - 1) continue;
        const dx = x - cx, dy = y - cy;
        const d2 = dx * dx + dy * dy;
        if (d2 > r2) continue;
        const i = y * size + x;
        const nz = Math.sqrt(Math.max(0, 1 - d2 / r2));
        const lit = isFront ? clamp(val * 0.55 + nz * 0.42 - dy / r * 0.22 - dx / r * 0.12, 0, 1) : clamp(0.18 + nz * 0.22, 0, 0.55);
        workCol[i] = lit > 0.94 ? P.white : sampleRamp(metalR, lit, x, y, 0.05);
        workOcc[i] = isFront ? 3 : 4;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 60) + 60) % 60;
    const turn = Math.sin(t * Math.PI / 30);

    workCol.fill(0);
    workOcc.fill(0);

    // 1) Draw sharp steel corkscrew helix (back coils first, then front coils)
    // Length runs y=64..143 (bottom sharp tip at ~144, top handle ~21 -> 124px = 77.5% occ)
    const steps = 210;
    const centerX = 80;
    for (const frontPass of [false, true]) {
      for (let j = 0; j <= steps; j++) {
        const u = j / steps;
        const theta = u * Math.PI * 2 * 3.85 + turn * 1.9;
        const depth = Math.cos(theta);
        if ((depth > 0) !== frontPass) continue;
        // Ramp radius out gently from stem, then taper to needle point
        const coilR = Math.min(15.0, u * 115, (1 - u) * 78);
        const sx = centerX + Math.sin(theta) * coilR;
        const sy = 64 + u * 79 + depth * 1.4;
        const thick = u < 0.80 ? 4.3 : 4.3 * (1 - (u - 0.80) / 0.23);
        const spec = Math.max(0, depth) * 0.72 + (Math.sin(theta + turn * 1.2) < 0 ? 0.28 : 0);
        stampDisk(sx, sy, Math.max(1.0, thick), spec, frontPass);
      }
    }

    // 2) Draw tilting rounded wooden T-handle & steel collar
    const oyBase = 21;
    for (let x = 0; x < hw; x++) {
      const dx = x - hcx;
      const dyTilt = Math.round(dx * 0.14 * turn);
      for (let y = 0; y < hh; y++) {
        const col = hCol[y * hw + x];
        if (!col) continue;
        const tx = centerX + dx;
        const ty = oyBase + y + dyTilt;
        if (tx < 1 || tx >= size - 1 || ty < 1 || ty >= size - 1) continue;
        const i = ty * size + tx;
        workCol[i] = col;
        workOcc[i] = hOcc[y * hw + x];
      }
    }

    // Selective chromatic outline
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        const o = workOcc[i];
        if (o) {
          // Subtle thin separation seam between front & back coils
          if (o === 3 && workOcc[i + size] === 4) data[i] = P.outD;
          else data[i] = workCol[i];
          continue;
        }
        if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - size] || workOcc[i + size]) {
          data[i] = y > 68 ? P.outD : y < 34 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return corkscrew_hi;
},
function(){
const pipingbag_hi = (() => {
  // 絞り袋　12fps・54コマ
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
    outD: hex("#261a26"), outM: hex("#52455c"), outL: hex("#857996"),
    white: hex("#fffef9")
  };
  const bagR = makeRamp(["#736685", "#9d94b3", "#c9cbe0", "#e6eaf5", "#f8f9fc", "#fffef8"], 14);
  const ribR = makeRamp(["#7a182c", "#bd2438", "#f03d4d", "#ff8482", "#ffc0bd"], 12);
  const metalR = makeRamp(["#38334d", "#636285", "#9aa0bf", "#cdd5eb", "#f2f6ff", "#ffffff"], 12);
  const creamR = makeRamp(["#a65826", "#d98c48", "#f2be77", "#ffe2a6", "#fff5cc", "#fffef5"], 12);

  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  // Diagonal axis from twisted top-left opening (36,36) down-right to nozzle tip (118,118)
  const ax = 0.7071, ay = 0.7071;
  const bx = 0.7071, by = -0.7071;

  function drawBag(bufCol, bufOcc, squeeze) {
    // Ruffled fan tail above tie (s < 0) + plump conical bag body (0 <= s <= 86)
    const ox = 46, oy = 46;
    for (let y = 14; y < 130; y++) {
      for (let x = 14; x < 130; x++) {
        const dx = x - ox, dy = y - oy;
        const s = dx * ax + dy * ay;
        const w = dx * bx + dy * by;

        if (s < -30 || s > 84) continue;
        // Pleat ripple softens slightly when squeezed
        const pleatAmp = 1.0 - squeeze * 0.45;
        let hw = 0;
        let isTail = s < 0;
        if (isTail) {
          // Fan-flared ruffled top cuff
          const u = -s / 30; // 0 tie, 1 outer cuff lip
          hw = 9.0 + Math.pow(u, 0.75) * 23.0 + Math.sin(w * 0.42) * 2.0 * u;
          if (u > 0.90 && Math.abs(w) > hw - 3) continue;
          // Scalloped curved lip
          const edgeS = -30 + Math.pow(w / 32, 2) * 14 + Math.sin(w * 0.55) * 2.2;
          if (s < edgeS) continue;
        } else {
          const u = s / 84;
          const belly = Math.sin(Math.pow(u, 0.68) * Math.PI) * (5.5 + squeeze * 3.0);
          hw = 27.0 * (1 - u * 0.76) + belly;
          // Waist pinch right near red tie bow
          if (u < 0.14) hw = Math.min(hw, 11.5 + (u / 0.14) * 16.5);
          // Slight soft pillow bend wobble during squeeze
          const wobble = squeeze * 3.8 * Math.sin(u * Math.PI);
          if (Math.abs(w - wobble) > hw) continue;
          const wEff = w - wobble;
          const wn = wEff / hw;
          const nz = Math.sqrt(Math.max(0, 1 - wn * wn));
          // Deep cloth folds radiating from twisted tie
          const fold = Math.sin(wn * 7.5 + (1 - u) * 2.2) * 0.10 * pleatAmp * (1 - u * 0.55);
          let v = 0.36 + nz * 0.52 - wn * 0.18 + fold;
          if (wn > 0.55) v += 0.10; // bright top-right cloth edge
          if (wn < -0.68) v -= 0.18;
          // Red ribbon wrapping neck waist (s in 0..8)
          if (s >= -2 && s <= 7) {
            const rn = (s + 2) / 9;
            let rv = 0.42 + nz * 0.42 + Math.sin(rn * Math.PI) * 0.22 - wn * 0.16;
            bufCol[y * size + x] = sampleRamp(ribR, rv, x, y, 0.05);
          } else {
            bufCol[y * size + x] = sampleRamp(bagR, v, x, y, 0.07);
          }
          bufOcc[y * size + x] = 1;
          continue;
        }

        if (Math.abs(w) <= hw) {
          const wn = w / hw;
          const pleat = Math.sin(wn * 11.0) * 0.16;
          const v = 0.42 + (1 - Math.abs(wn) * 0.4) * 0.36 + pleat + (wn > 0 ? 0.08 : -0.10);
          bufCol[y * size + x] = sampleRamp(bagR, v, x, y, 0.07);
          bufOcc[y * size + x] = 1;
        }
      }
    }

    // Crisp red tie bow loop peeking from the upper-left neck
    for (const side of [-1, 1]) {
      const lx = 44 + side * 7.5 - 3, ly = 44 - side * 7.5 - 3;
      for (let j = -7; j <= 7; j++) {
        for (let i = -7; i <= 7; i++) {
          const u = (i * bx + j * by) / 8.5, vv = (i * ax + j * ay) / 4.8;
          if (u * u + vv * vv <= 1.0 && u * u + vv * vv > 0.12) {
            const px = Math.round(lx + i), py = Math.round(ly + j);
            bufCol[py * size + px] = sampleRamp(ribR, 0.48 - vv * 0.32 + (side > 0 ? 0.14 : -0.05), px, py, 0.05);
            bufOcc[py * size + px] = 1;
          }
        }
      }
    }
  }

  function drawNozzle(bufCol, bufOcc) {
    // Fluted shiny silver star tip nozzle at s=82..106
    const ox = 46, oy = 46;
    for (let y = 90; y < 138; y++) {
      for (let x = 90; x < 138; x++) {
        const dx = x - ox, dy = y - oy;
        const s = dx * ax + dy * ay;
        const w = dx * bx + dy * by;
        if (s < 80 || s > 106) continue;
        const u = (s - 80) / 26;
        const hw = 10.6 * (1 - u * 0.60) + (u > 0.85 ? Math.sin(w * 2.1) * 1.1 : 0);
        if (Math.abs(w) > hw) continue;
        const wn = w / hw;
        const nz = Math.sqrt(Math.max(0, 1 - wn * wn));
        let v = 0.24 + nz * 0.56 - wn * 0.22;
        if (Math.abs(wn - 0.35) < 0.16) v = 0.96;
        // Fluted dark crease along tip edge
        if (u > 0.55 && Math.abs(Math.sin(wn * 9.5)) < 0.25) v -= 0.22;
        if (u < 0.08) v -= 0.20;
        bufCol[y * size + x] = v > 0.94 ? P.white : sampleRamp(metalR, v, x, y, 0.05);
        bufOcc[y * size + x] = 2;
      }
    }
  }

  function drawCreamSwirl(bufCol, bufOcc, amount) {
    if (amount <= 0.04) return;
    // Fluffy ridged vanilla buttercream rosette emerging right from nozzle tip (121, 121) down-right
    const sc = 0.25 + amount * 0.90;
    const tipX = 120 + amount * 6, tipY = 120 + amount * 6;
    for (let y = 108; y < 149; y++) {
      for (let x = 108; x < 149; x++) {
        const dx = (x - tipX) / sc, dy = (y - tipY) / sc;
        // Lobed star-tip meringue puff profile
        const ang = Math.atan2(dy, dx);
        const r = Math.hypot(dx, dy);
        const lobe = 1.0 + 0.16 * Math.sin(ang * 5 - amount * 1.8);
        const maxR = 19.5 * lobe;
        if (r > maxR) continue;
        const i = y * size + x;
        const u = dx / maxR, vv = dy / maxR;
        const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, r / maxR) ** 2));
        // Spiral ridges piped from star nozzle
        const flute = Math.sin(ang * 5 + r * 0.25 - amount * 2.2) * 0.14;
        let v = 0.42 + clamp(-u * 0.42 - vv * 0.50 + nz * 0.72, 0, 1) * 0.50 + flute;
        if (r > maxR * 0.85 && dx + dy > 0) v -= 0.22;
        bufCol[i] = v > 0.94 ? P.white : sampleRamp(creamR, v, x, y, 0.06);
        bufOcc[i] = 3;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  const workCol = new Uint32Array(size * size);
  const workOcc = new Uint8Array(size * size);

  return function(frame = 0) {
    const t = ((frame % 54) + 54) % 54;
    const squeeze = pulse(t, 7, 24, 28, 49);
    const eSq = squeeze * squeeze * (3 - 2 * squeeze);
    const creamSize = pulse(t, 9, 27, 32, 50);
    const eCream = creamSize * creamSize * (3 - 2 * creamSize);

    workCol.fill(0);
    workOcc.fill(0);

    drawCreamSwirl(workCol, workOcc, eCream);
    drawBag(workCol, workOcc, eSq);
    drawNozzle(workCol, workOcc);

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        const o = workOcc[i];
        if (o) {
          if (o === 2 && workOcc[i - 1] === 1) data[i] = P.outM;
          else data[i] = workCol[i];
          continue;
        }
        if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - size] || workOcc[i + size]) {
          data[i] = y > 106 || x > 110 ? P.outD : y < 56 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pipingbag_hi;
}
]);
