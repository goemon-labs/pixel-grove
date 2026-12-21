window.pixelBatch("2151-mono",[
function(){
const shisoleaf_mono = (() => {
  // シソ　12fps・48コマ
  const size = 160;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const len2 = dx * dx + dy * dy;
    if (len2 < 1e-6) return Math.hypot(px - ax, py - ay);
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / len2, 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }

  // Leaf rotated axis: base bottom-left (-48, 42) to tip upper-right (52, -46)
  // Coordinates centered around (80, 80)
  const bx = 30, by = 122; // petiole stem start
  const ax = 43, ay = 109; // leaf base junction
  const tx = 136, ty = 22; // leaf tip
  const ux = (tx - ax) / Math.hypot(tx - ax, ty - ay);
  const uy = (ty - ay) / Math.hypot(tx - ax, ty - ay);
  const vx = -uy, vy = ux; // perpendicular toward upper-left
  const leafLen = Math.hypot(tx - ax, ty - ay);

  // Leaf half-width profile with strong shiso sawtooth serrations tapering cleanly to a sharp tip
  function halfWidth(u, side) {
    if (u <= 0 || u >= 1) return 0;
    const env = Math.sin(Math.PI * Math.pow(u, 0.72)) * (1.0 - 0.14 * u) * (u > 0.80 ? Math.pow((1 - u) / 0.20, 0.65) : 1);
    const baseW = 54 * env;
    // 7 distinct sharp sawtooth teeth along each edge pointing slightly toward tip
    const teethFreq = 6.5;
    const ph = u * teethFreq + (side < 0 ? 0.18 : 0.0);
    const f = ph - Math.floor(ph);
    const tooth = u < 0.08 || u > 0.90 ? 0 : (f < 0.72 ? f / 0.72 : (1 - f) / 0.28);
    const amp = 10.5 * Math.sin(Math.PI * clamp(u, 0, 1)) * (u > 0.82 ? (1 - u) / 0.18 : 1);
    return baseW + amp * (tooth - 0.4);
  }

  // Build static leaf pixel buffer (0 transparent, 1 white, 2 black)
  const base = new Uint8Array(size * size);
  const colMin = new Int16Array(size).fill(size);
  const colMax = new Int16Array(size).fill(-1);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      // Petiole stem at bottom-left
      const dStem = distSeg(x, y, bx, by, ax + ux * 4, ay + uy * 4);
      if (dStem < 4.4) {
        const idx = y * size + x;
        if (dStem > 2.2) base[idx] = 2;
        else base[idx] = (x + y) % 4 === 0 && dStem > 1.0 ? 2 : 1;
        if (y < colMin[x]) colMin[x] = y;
        if (y > colMax[x]) colMax[x] = y;
        continue;
      }

      const dx = x - ax, dy = y - ay;
      const s = dx * ux + dy * uy;
      const u = s / leafLen;
      const w = dx * vx + dy * vy;
      const side = w >= 0 ? 1 : -1;
      const limit = halfWidth(u, side);
      // Slight gentle curve on the leaf axis
      const curve = Math.sin(u * Math.PI) * 3.2;
      const wCurved = w - curve;
      const sLim = halfWidth(u, wCurved >= 0 ? 1 : -1);
      const distEdge = sLim - Math.abs(wCurved);

      if (u < -0.01 || u > 1.015 || distEdge < -0.4) continue;
      // Approximate normal distance by scaling with slope slightly
      const eps = 0.015;
      const slope = (halfWidth(clamp(u + eps, 0.001, 0.999), wCurved >= 0 ? 1 : -1) - sLim) / (eps * leafLen);
      const dIn = distEdge / Math.hypot(1, slope * 0.7);
      const tipDist = Math.hypot(x - tx, y - ty);
      const effIn = Math.min(dIn, u > 0.95 ? (1.012 - u) * leafLen : dIn);

      if (effIn < 0) continue;
      const idx = y * size + x;
      if (y < colMin[x]) colMin[x] = y;
      if (y > colMax[x]) colMax[x] = y;

      // Hand-engraved black outline (thicker on bottom-right shadow side)
      const rim = side < 0 ? 3.1 : 2.5;
      if (effIn < rim || tipDist < 2.5) {
        base[idx] = 2;
        continue;
      }

      // Main curved central midrib
      const dMid = Math.abs(wCurved);
      const midW = 3.6 * (1 - u * 0.75) + 0.9;

      // Radiating curved lateral veins fanning from base
      let minVeinDist = 99;
      let veinStrength = 0;
      const veinStarts = [0.06, 0.19, 0.33, 0.48, 0.63, 0.77];
      for (let k = 0; k < veinStarts.length; k++) {
        const u0 = veinStarts[k];
        if (u < u0 - 0.02) continue;
        const du = u - u0;
        for (const sgn of [-1, 1]) {
          // Fan outward smoothly toward serration tips
          const targetW = sgn * (Math.pow(du * 1.9, 0.78) * (46 - k * 5.2) + du * 14);
          const vDist = Math.abs(wCurved - targetW);
          if (vDist < minVeinDist && Math.abs(wCurved) < sLim - 2.5) {
            minVeinDist = vDist;
            veinStrength = clamp(1 - du * 1.25, 0.25, 1);
          }
        }
      }

      // Bright crisp midrib and lateral veins (white ink carved out of dark leaf)
      if (dMid < midW) {
        if (dMid < 0.75 && u > 0.1 && u < 0.78 && (Math.round(s) % 3 !== 0)) base[idx] = 2;
        else base[idx] = 1;
        continue;
      }
      if (dMid < midW + 1.4) {
        // Dark ink furrow framing the white midrib
        base[idx] = 2;
        continue;
      }

      const latW = 2.0 * veinStrength + 0.55;
      if (minVeinDist < latW && u > 0.05) {
        base[idx] = 1;
        continue;
      }
      if (minVeinDist < latW + 1.15 && u > 0.06) {
        base[idx] = bayer[y & 3][x & 3] < 13 ? 2 : 1;
        continue;
      }

      // Shiso surface shading: bright lit upper-left half, richer shaded lower-right half
      // Plus puffed quilted texture between lateral veins
      const waveVal = Math.sin(u * 6.5 * Math.PI * 2 + side * 0.4);
      let density = side > 0 ? 5.0 : 8.2;
      density += (1 - u) * 0.9;
      if (side > 0) {
        // Upper-left lobe catches sunlight
        density -= 1.8 * Math.sin(clamp((Math.abs(wCurved) / (sLim + 1)), 0, 1) * Math.PI);
      } else {
        // Lower-right shade side with subtle engraved cross-hatching
        density += 1.6 * (Math.abs(wCurved) / (sLim + 1));
        if ((x + y) % 5 === 0 && dIn > 4 && minVeinDist > 3.5) density += 2.6;
      }
      // Subtle puffed lobe lighting between veins
      density += waveVal * 1.1;
      // Crisp bright bevel inside upper-left serration teeth
      if (side > 0 && effIn < 6.5 && effIn >= rim) density -= 4.2;
      // Darker recess right along lower-right inner edge
      if (side < 0 && effIn < 7.0) density += 2.5;
      // Crisp delicate highlight flecks along upper mid-lobes
      if (hash2(x >> 1, y >> 1) > 0.86 && side > 0) density -= 2.2;

      base[idx] = bayer[y & 3][x & 3] < clamp(density, 0.8, 13.8) ? 2 : 1;
    }
  }

  return function(frame = 0) {
    const t = frame % 48;
    const phase = t * Math.PI / 24;
    data.fill(0);
    // Precompute vertical wave shift per column matching shisoleaf_16bit motion
    for (let x = 0; x < size; x++) {
      const y0 = colMin[x];
      if (y0 >= size) continue;
      const y1 = colMax[x];
      const lift = clamp((x - 24) / 112, 0, 1);
      const offset = 5.4 * Math.sin(phase) + 3.2 * Math.sin((x - 80) * 0.095 - phase * 2);
      const dy = -Math.round(lift * offset);
      for (let y = y0; y <= y1; y++) {
        const v = base[y * size + x];
        if (!v) continue;
        const ty = y + dy;
        if (ty >= 0 && ty < size) data[ty * size + x] = v === 2 ? BLACK : WHITE;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return shisoleaf_mono;
},
function(){
const chives_mono = (() => {
  // ニラ　12fps・48コマ
  const size = 160;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function quad(p0, p1, p2, t) {
    const u = 1 - t;
    return [
      u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0],
      u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]
    ];
  }
  function makeLayer() {
    return { buf: new Uint8Array(size * size), rMin: new Int16Array(size).fill(size), rMax: new Int16Array(size).fill(-1) };
  }
  function stamp(layer, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 0 || xi >= size || yi < 0 || yi >= size) return;
    layer.buf[yi * size + xi] = v;
    if (xi < layer.rMin[yi]) layer.rMin[yi] = xi;
    if (xi > layer.rMax[yi]) layer.rMax[yi] = xi;
  }

  // Paint a flat chive ribbon blade along a quadratic curve with engraving lines
  function addRibbon(layer, p0, p1, p2, w0, w1, tone, hasRoot, foldTip) {
    const samples = 240;
    const pts = [];
    for (let i = 0; i <= samples; i++) {
      const t = i / samples;
      pts.push(quad(p0, p1, p2, t));
    }
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i <= samples; i++) {
        const t = i / samples;
        const p = pts[i];
        const pn = pts[Math.min(samples, i + 1)];
        const pp = pts[Math.max(0, i - 1)];
        let tx = pn[0] - pp[0], ty = pn[1] - pp[1];
        const tl = Math.hypot(tx, ty) || 1;
        tx /= tl; ty /= tl;
        const nx = -ty, ny = tx;
        const taper = t > 0.85 ? 1 - Math.pow((t - 0.85) / 0.15, 1.5) * 0.82 : 1;
        const hw = (w0 + (w1 - w0) * t) * 0.5 * taper;
        const rim = pass === 0 ? hw + 2.4 : hw;
        const steps = Math.ceil(rim * 2.2) + 1;
        for (let k = -steps; k <= steps; k++) {
          const d = (k / steps) * rim;
          const px = p[0] + nx * d;
          const py = p[1] + ny * d;
          const xi = Math.round(px), yi = Math.round(py);
          if (xi < 0 || xi >= size || yi < 0 || yi >= size) continue;
          if (pass === 0) {
            if (layer.buf[yi * size + xi] === 0) stamp(layer, xi, yi, 2);
          } else {
            const u = d / Math.max(hw, 0.5); // -1..1 across ribbon width
            if (hasRoot && t < 0.24) {
              // Pale fibrous white base sheath with fine vertical lines
              const fiber = Math.abs(Math.sin(u * Math.PI * 2.2)) < 0.18 && t > 0.04;
              const rootShade = (u > 0.45 && bayer[yi & 3][xi & 3] < 7) || (t < 0.06 && bayer[yi & 3][xi & 3] < 10);
              stamp(layer, xi, yi, fiber || rootShade ? 2 : 1);
            } else {
              let dens = tone;
              // Crisp white specular edge on lit left/upper side, engraved shadow on right/lower
              if (u < -0.58) dens -= 3.8;
              else if (u > 0.48) dens += 2.8;
              // Central longitudinal crease/mid-ridge typical of flat chive blades
              if (Math.abs(u - 0.04) < 0.14) dens += (foldTip ? -2.2 : 3.2);
              else if (Math.abs(u + 0.28) < 0.12) dens -= 1.8;
              // Darker toward base overlap
              if (!hasRoot && t < 0.28) dens += (0.28 - t) * 12;
              if (foldTip && t > 0.72) dens -= 1.5;
              // Fine longitudinal engraving strokes
              if (Math.abs(u - 0.55) < 0.09 && (yi + xi) % 3 !== 0) dens += 4;
              const v = bayer[yi & 3][xi & 3] < clamp(dens, 0.2, 14.5) ? 2 : 1;
              stamp(layer, xi, yi, v);
            }
          }
        }
      }
    }
  }

  const rear = makeLayer();
  // Tall rear left blade + gracefully arched slender upper right blade
  addRibbon(rear, [56, 134], [38, 72], [41, 18], 13, 5, 10.8, false, false);
  addRibbon(rear, [62, 130], [72, 46], [136, 22], 14, 4, 9.6, false, true);

  const middle = makeLayer();
  // Sleek center-left leaf + graceful bending middle-right leaf
  addRibbon(middle, [52, 136], [48, 78], [62, 15], 12, 4, 7.8, false, false);
  addRibbon(middle, [60, 132], [86, 74], [140, 52], 14, 5, 5.4, false, true);

  const front = makeLayer();
  // Narrow clean pale root sheath base joining front leaves
  addRibbon(front, [47, 140], [50, 114], [56, 92], 22, 17, 1.2, true, false);
  // Crisp bright slender front blades arching right
  addRibbon(front, [55, 109], [60, 74], [78, 44], 11, 4, 6.2, false, false);
  addRibbon(front, [59, 116], [96, 84], [138, 88], 13, 5, 4.4, false, true);
  // Pale collar highlight stem on lower left
  addRibbon(front, [40, 136], [41, 116], [35, 96], 8, 5, 1.8, true, false);

  function blitBend(layer, shiftFn) {
    for (let y = 0; y < size; y++) {
      const x0 = layer.rMin[y];
      if (x0 >= size) continue;
      const x1 = layer.rMax[y];
      const dx = Math.round(shiftFn(y));
      for (let x = x0; x <= x1; x++) {
        const v = layer.buf[y * size + x];
        if (!v) continue;
        const tx = x + dx;
        if (tx >= 0 && tx < size) data[y * size + tx] = v === 2 ? BLACK : WHITE;
      }
    }
  }

  return function(frame = 0) {
    const t = frame % 48;
    const a = t * Math.PI / 24;
    data.fill(0);
    blitBend(rear, (y) => Math.max(0, 118 - y) * 0.065 * Math.sin(a));
    blitBend(middle, (y) => Math.max(0, 118 - y) * 0.075 * Math.sin(a - 1.3));
    blitBend(front, (y) => Math.max(0, 115 - y) * 0.095 * Math.sin(a - 2.5));
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return chives_mono;
},
function(){
const radishsprouts_mono = (() => {
  // かいわれ大根　12fps・48コマ
  const size = 160;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  // Static root bundle at bottom center
  const roots = new Uint8Array(size * size);
  function paintRoots() {
    const cx = 80, topY = 104, botY = 141;
    for (let y = topY; y <= botY; y++) {
      const v = (y - topY) / (botY - topY);
      const halfW = v < 0.5 ? 25 + v * 2 : 26 * (1 - Math.pow((v - 0.5) / 0.5, 1.4) * 0.72);
      for (let x = 44; x <= 116; x++) {
        const dx = x - cx;
        // Wavy dangling fibrous tendrils along bottom
        const tendril = Math.sin(x * 0.62) * 3.5 + Math.cos(x * 1.15) * 2.5;
        const localBot = botY - 8 + tendril * v;
        if (y > localBot && v > 0.55) continue;
        const edge = halfW - Math.abs(dx) + Math.sin(y * 0.4) * 0.8;
        if (edge < 0) continue;
        const idx = y * size + x;
        if (edge < 2.3 || (y - topY) < 2.2 || (y > localBot - 2.3 && v > 0.58)) {
          roots[idx] = 2;
        } else {
          // Pale crisp fibrous bundle with engraved vertical separation lines
          const strand = Math.abs(Math.sin((dx + 2) * 0.48 + Math.sin(y * 0.08) * 0.5)) < 0.14;
          const dens = v > 0.62 ? (v - 0.62) * 14 : (dx > 8 ? 3.2 : 0.9);
          roots[idx] = (strand && v > 0.15) || bayer[y & 3][x & 3] < dens ? 2 : 1;
        }
      }
    }
    // Crisp dangling little root hairs below the tuft
    const tips = [62, 70, 77, 84, 92, 99];
    for (const tx of tips) {
      const len = 5 + (tx % 5);
      for (let k = 0; k < len; k++) {
        const rx = tx + Math.round(Math.sin(k * 0.6 + tx) * 1.2);
        const ry = 132 + k;
        if (ry < 146) {
          roots[ry * size + rx] = 2;
          if (rx + 1 < size && k < len - 2) roots[ry * size + rx + 1] = 2;
        }
      }
    }
  }
  paintRoots();

  // Precompute a heart-shaped double cotyledon leaf pair sprite (local coords)
  function buildLeafSprite(shade) {
    const w = 52, h = 34;
    const buf = new Uint8Array(w * h);
    const cx = w / 2, cy = h * 0.62;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let minD = 99, hitSide = 0, localU = 0, localV = 0;
        for (const sgn of [-1, 1]) {
          // Two distinctly separated heart-shaped cotyledon leaves fanning left/right!
          const lx = (x - (cx + sgn * 12.2));
          const ly = (y - (cy - 3.0));
          const rx = lx * 0.88 + sgn * ly * 0.48;
          const ry = -sgn * lx * 0.48 + ly * 0.88;
          const notch = Math.exp(-Math.pow(rx / 3.8, 2)) * (ry < 0 ? 4.4 : 0);
          const nx = rx / 9.8;
          const ny = (ry + notch) / 8.0;
          const d = Math.hypot(nx, ny);
          if (d < minD) {
            minD = d;
            hitSide = sgn;
            localU = nx;
            localV = ny;
          }
        }
        if (minD > 1.05) continue;
        const idx = y * w + x;
        if (minD > 0.78) {
          buf[idx] = 2;
        } else {
          let dens = shade + localV * 3.8 + (hitSide > 0 ? 1.8 : -0.6);
          if (localV < -0.2 && Math.abs(localU + 0.15) < 0.45) dens -= 4.5;
          if (Math.abs(localU) < 0.12 && localV > -0.15 && localV < 0.55) dens += 4.5;
          if (hash2(x >> 1, y >> 1) > 0.85) dens -= 1.5;
          buf[idx] = bayer[y & 3][x & 3] < clamp(dens, 0.3, 13.8) ? 2 : 1;
        }
      }
    }
    return { w, h, buf };
  }

  const leafDark = buildLeafSprite(7.2);
  const leafLight = buildLeafSprite(4.2);

  // 7 sprouts matching radishsprouts_16bit layout (bottom rooted near y=109)
  const sprouts = [
    { x0: 63, y0: 109, x1: 42, y1: 43, w: 8.5, spr: leafDark },
    { x0: 71, y0: 109, x1: 63, y1: 27, w: 9.0, spr: leafDark },
    { x0: 87, y0: 109, x1: 102, y1: 31, w: 9.0, spr: leafLight },
    { x0: 96, y0: 109, x1: 118, y1: 52, w: 8.5, spr: leafDark },
    { x0: 73, y0: 109, x1: 62, y1: 54, w: 8.0, spr: leafLight },
    { x0: 81, y0: 109, x1: 81, y1: 45, w: 8.6, spr: leafLight },
    { x0: 82, y0: 109, x1: 76, y1: 67, w: 8.0, spr: leafDark }
  ];

  function drawStem(x0, y0, x1, y1, w) {
    const hw = w * 0.5;
    const minY = Math.floor(Math.min(y0, y1));
    const maxY = Math.ceil(Math.max(y0, y1));
    for (let y = minY; y <= maxY; y++) {
      if (y < 0 || y >= size) continue;
      const t = (y - y0) / (y1 - y0 || 1);
      const cx = x0 + (x1 - x0) * t;
      const xi0 = Math.floor(cx - hw - 1);
      const xi1 = Math.ceil(cx + hw + 1);
      for (let x = xi0; x <= xi1; x++) {
        if (x < 0 || x >= size) continue;
        const d = x - cx;
        const ad = Math.abs(d);
        if (ad > hw) continue;
        if (ad > hw - 2.0) {
          data[y * size + x] = BLACK;
        } else {
          // Crisp white radish stem with narrow right-side shadow hatch
          const shadow = d > hw * 0.25 && ((x + y) % 2 === 0 || d > hw * 0.45);
          data[y * size + x] = shadow ? BLACK : WHITE;
        }
      }
    }
  }

  function blitRotated(spr, cx, cy, angle) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const hw = spr.w / 2, hh = spr.h / 2;
    const rx = Math.ceil(Math.abs(hw * c) + Math.abs(hh * s)) + 1;
    const ry = Math.ceil(Math.abs(hw * s) + Math.abs(hh * c)) + 1;
    const cxi = Math.round(cx), cyi = Math.round(cy);
    for (let dy = -ry; dy <= ry; dy++) {
      const py = cyi + dy;
      if (py < 0 || py >= size) continue;
      for (let dx = -rx; dx <= rx; dx++) {
        const px = cxi + dx;
        if (px < 0 || px >= size) continue;
        const sx = Math.round(c * dx + s * dy + hw);
        const sy = Math.round(-s * dx + c * dy + hh);
        if (sx < 0 || sx >= spr.w || sy < 0 || sy >= spr.h) continue;
        const v = spr.buf[sy * spr.w + sx];
        if (v) data[py * size + px] = v === 2 ? BLACK : WHITE;
      }
    }
  }

  return function(frame = 0) {
    const t = frame % 48;
    for (let i = 0; i < roots.length; i++) {
      const v = roots[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    for (let i = 0; i < sprouts.length; i++) {
      const sp = sprouts[i];
      const wave = Math.sin(t * Math.PI / 24 - 0.78 * i);
      const swayX = Math.round(wave * 4.5);
      drawStem(sp.x0, sp.y0, sp.x1 + swayX, sp.y1, sp.w);
      blitRotated(sp.spr, sp.x1 + swayX, sp.y1 - 4, wave * 0.22);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return radishsprouts_mono;
},
function(){
const staranise_mono = (() => {
  // 八角　12fps・40コマ
  const size = 160;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const cx = 80, cy = 80;
  const base = new Uint8Array(size * size);

  // 8 woody boat-shaped carpels radiating clockwise starting slightly tilted like 16bit
  const podAngles = [];
  const podLens = [62, 60, 61, 63, 60, 62, 59, 61];
  for (let k = 0; k < 8; k++) {
    podAngles.push(-Math.PI / 2 + k * Math.PI / 4 + 0.08);
  }

  // Evaluate boat-pod signed inward distance for a point relative to center
  function evalPod(px, py, ang, len) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const u = (px - cx) * ca + (py - cy) * sa; // along pod 0..len
    const v = -(px - cx) * sa + (py - cy) * ca; // across pod
    if (u < -8 || u > len + 2) return { d: -10, u, v };
    const t = clamp(u / len, 0, 1);
    // Swells warmly around the seed cavity (t=0.45) then tapers to sharp wooden beak
    const hw = 18.5 * Math.sin(Math.pow(t, 0.72) * Math.PI * 0.94) + (t < 0.25 ? 8.5 * (1 - t / 0.25) : 0);
    const d = hw - Math.abs(v);
    return { d: Math.min(d, (len - u) * 0.95), u, v, hw, t };
  }

  // Build static woodcut base
  const seedPos = [];
  for (let k = 0; k < 8; k++) {
    const a = podAngles[k];
    seedPos.push([cx + Math.cos(a) * 29.5, cy + Math.sin(a) * 29.5, a]);
  }

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let bestD = -10, bestK = -1, best = null;
      // Central hub disk tying all 8 pods together
      const rCenter = Math.hypot(x - cx, y - cy);
      const hubD = 19 - rCenter;
      if (hubD > bestD) bestD = hubD;

      for (let k = 0; k < 8; k++) {
        const res = evalPod(x, y, podAngles[k], podLens[k]);
        if (res.d > bestD) {
          bestD = res.d;
          bestK = k;
          best = res;
        }
      }
      if (bestD < 0) continue;
      const idx = y * size + x;
      // Crisp 3px ink outer silhouette
      if (bestD < 2.9) {
        base[idx] = 2;
        continue;
      }

      if (bestK === -1 || rCenter < 11.5) {
        // Central woody core knot with concentric carved groove
        const ring = Math.abs(rCenter - 7.5) < 1.3;
        const dens = rCenter < 5 ? 11.5 : 8.2 + (y - cy) * 0.22;
        base[idx] = ring || bayer[y & 3][x & 3] < clamp(dens, 2, 14) ? 2 : 1;
        continue;
      }

      const { u, v, hw, t } = best;
      // Split seed cavity ellipse inside pod
      const su = (u - 29.5) / 14.5;
      const sv = v / 7.8;
      const sd = Math.hypot(su, sv);

      if (sd < 1.18) {
        // Deep dark recessed walls of boat pod
        if (sd > 0.94) {
          base[idx] = 2;
          continue;
        }
        // Smooth plump ovoid seed sitting inside cavity
        const nx = (x - seedPos[bestK][0]) / 10;
        const ny = (y - seedPos[bestK][1]) / 8;
        const seedLit = nx * -0.55 + ny * -0.65;
        let dens = 7.4 - seedLit * 6.5;
        // Tiny dark furrow ring between seed & cavity wall
        if (sd > 0.80) dens += 5.5;
        // Sharp specular highlight crescent on seed upper-left
        if (nx < -0.1 && ny < -0.15 && sd < 0.56) dens -= 5.5;
        base[idx] = bayer[y & 3][x & 3] < clamp(dens, 0.5, 14.5) ? 2 : 1;
        continue;
      }

      // Woody outer carpel lip framing the seed cavity
      // Strong bright upper-left edge bevel, carved cross-hatch on shadow side
      const litSide = -(Math.cos(podAngles[bestK] + Math.PI / 2) * (v >= 0 ? 1 : -1) * 0.55 + Math.sin(podAngles[bestK] + Math.PI / 2) * (v >= 0 ? 1 : -1) * 0.7);
      let dens = 6.2 - litSide * 2.8 + (t > 0.72 ? 2.5 : 0);
      if (bestD < 5.6 && litSide > 0) dens -= 4.5; // crisp lit wood lip
      else if (bestD < 5.8 && litSide <= 0) dens += 3.2; // shadow wood lip
      // Radial woodcut fiber lines flanking pod edge
      if (Math.abs((Math.abs(v) - hw * 0.62)) < 1.1 && t > 0.18 && t < 0.82) dens += 4.2;
      if (sd >= 1.18 && sd < 1.38) dens -= 3.2; // bright rim of split boat lip
      if (u < 14 && Math.abs(v) < 2.2) dens += 4.0; // crevice between neighboring pods
      base[idx] = bayer[y & 3][x & 3] < clamp(dens, 0.5, 14.2) ? 2 : 1;
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  function drawGloss(gx, gy, peak) {
    const r = peak ? 6 : 4;
    // Black halo + sharp white glossy sparkle dot echoing staranise_16bit
    for (let j = -r - 1; j <= r + 1; j++) {
      for (let i = -r - 1; i <= r + 1; i++) {
        const d = Math.hypot(i, j);
        if (d <= r + 0.9 && d > r - 0.6) plot(gx + i, gy + j, BLACK);
        else if (d <= r - 0.6) plot(gx + i, gy + j, WHITE);
      }
    }
    if (peak) {
      for (let i = -r - 3; i <= r + 3; i++) {
        plot(gx + i, gy, WHITE);
        plot(gx, gy + i, WHITE);
      }
    }
  }

  return function(frame = 0) {
    const t = frame % 40;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    const idx = Math.floor(t / 5) % 8;
    const [sx, sy] = seedPos[idx];
    drawGloss(sx - 2, sy - 2, t % 5 === 2);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return staranise_mono;
},
function(){
const hazelnut_mono = (() => {
  // ヘーゼルナッツ　12fps・44コマ
  const size = 160;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  // Build static upright hazelnut sprite centered at (sw/2, sh/2)
  const sw = 128, sh = 140;
  const spr = new Uint8Array(sw * sh);
  const ox = sw / 2, oy = sh / 2 + 4;

  for (let y = 0; y < sh; y++) {
    for (let x = 0; x < sw; x++) {
      // Slightly tilted plump hazelnut profile tapering to a neat sharp tip at top
      const dx = x - ox;
      const dy = y - oy;
      // Rotate local shape slightly to echo hazelnut_16bit poise
      const rx = dx * 0.99 + dy * 0.08;
      const ry = -dx * 0.08 + dy * 0.99;

      // Plump lower belly, gently pinched upper shoulder + small pointed tip
      const vNorm = ry / 54;
      if (vNorm < -1.08 || vNorm > 1.0) continue;
      let halfW = 54 * Math.sqrt(Math.max(0, 1 - vNorm * vNorm));
      if (vNorm < -0.15) {
        const up = (-0.15 - vNorm) / 0.85;
        halfW *= 1 - 0.16 * up * up;
      }
      // Pointy woody apex nib
      const nib = vNorm < -0.82 ? Math.max(0, (1 - Math.abs(rx) / 10) * (-vNorm - 0.82) * 32) : 0;
      const dSide = halfW - Math.abs(rx);
      const dTop = ry + 54 - nib;
      const dBot = 54 - ry;
      const d = Math.min(dSide, dTop * 0.85, dBot * 0.95);
      // Slight soft woody contour wobble
      if (d < 0) continue;
      const idx = y * sw + x;
      if (d < 3.0) {
        spr[idx] = 2;
        continue;
      }

      // Pale rough circular hilum patch tilted on bottom-left/front face
      const hx = (rx + 4) / 42;
      const hy = (ry - 24) / 22;
      const hR = Math.hypot(hx, hy) + (hash2(x >> 2, y >> 2) - 0.5) * 0.08;
      const inHilum = hR < 1.0 && ry > 3;

      if (inHilum) {
        // Textured rough pale base cap with organic dot clusters
        const edgeBand = hR > 0.87;
        const rimShadow = ry > 29 && hR > 0.72;
        const stipple = hash2(x >> 1, y >> 1) > 0.84 && (x + y) % 2 === 0;
        let dens = 1.6 + Math.max(0, hx) * 2.2 + Math.max(0, hy) * 2.8;
        if (edgeBand) dens = 10.5;
        if (rimShadow) dens += 4.2;
        if (stipple && hR < 0.82) dens += 5.2;
        // Wavy slight dividing ring at bottom of hilum
        if (Math.abs(hx + 0.1) < 0.08 && Math.abs(hy - 0.05) < 0.18) dens += 3.0;
        spr[idx] = bayer[y & 3][x & 3] < clamp(dens, 0.3, 14.2) ? 2 : 1;
        continue;
      }

      // Glossy brown shell: rich vertical engraved woodgrain ridges + top-left shine
      const lon = Math.asin(clamp(rx / Math.max(halfW, 1), -1, 1));
      const grain = Math.sin(lon * 13 + vNorm * 0.8) * 1.4;
      const shadeL = (rx / 50) * 0.75 + (ry / 54) * 0.35;
      let dens = 5.4 + shadeL * 5.2 + grain;
      // Sharp crisp curved white highlight streak upper-left
      const hlD = Math.hypot((rx + 18) / 14, (ry + 18) / 22);
      if (hlD < 0.88 && ry < 4 && rx < -4) dens -= 6.8;
      // Secondary softer crisp reflection band along upper-center
      if (Math.abs(lon + 0.48) < 0.08 && ry > -36 && ry < 0) dens = 0.0;
      // Engraved meridian groove strokes on shaded right side
      if (rx > 12 && Math.abs(Math.sin(lon * 14)) > 0.90) dens += 4.0;
      // Rim shadow near bottom-right & woody apex
      if (vNorm < -0.78 || (rx > 28 && d < 9)) dens += 3.4;
      // Subtle reflected light edge on lower-right outline
      if (rx > 34 && d >= 3.2 && d < 5.5 && ry > -15 && ry < 15) dens -= 3.2;

      spr[idx] = bayer[y & 3][x & 3] < clamp(dens, 0.2, 14.6) ? 2 : 1;
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = frame % 44;
    const roll = pulse(t, 2, 15, 17, 30) - 0.32 * pulse(t, 29, 33, 34, 41);
    const angle = 0.31 * roll;
    const shiftX = Math.round(7.0 * roll);
    const shiftY = -Math.round(2.4 * roll);
    const c = Math.cos(angle), s = Math.sin(angle);
    const cx = 80 + shiftX, cy = 80 + shiftY;
    const hx = sw / 2, hy = sh / 2;

    data.fill(0);
    const rx = Math.ceil(Math.abs(hx * c) + Math.abs(hy * s)) + 1;
    const ry = Math.ceil(Math.abs(hx * s) + Math.abs(hy * c)) + 1;
    for (let dy = -ry; dy <= ry; dy++) {
      const py = cy + dy;
      if (py < 0 || py >= size) continue;
      for (let dx = -rx; dx <= rx; dx++) {
        const px = cx + dx;
        if (px < 0 || px >= size) continue;
        const sx = Math.round(c * dx + s * dy + hx);
        const sy = Math.round(-s * dx + c * dy + hy);
        if (sx < 0 || sx >= sw || sy < 0 || sy >= sh) continue;
        const v = spr[sy * sw + sx];
        if (v) data[py * size + px] = v === 2 ? BLACK : WHITE;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return hazelnut_mono;
},
function(){
const guava_mono = (() => {
  // グアバ　12fps・42コマ
  const size = 160;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const cx = 80, cy = 83;
  const base = new Uint8Array(size * size);

  // Small guava seeds arranged organically in two radial rings inside cut pink flesh
  const seeds = [];
  for (let i = 0; i < 11; i++) {
    const a = i * (Math.PI * 2 / 11) + 0.18;
    const rad = 19 + (i % 2) * 3.5;
    seeds.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad, a]);
  }
  for (let i = 0; i < 7; i++) {
    const a = i * (Math.PI * 2 / 7) + 0.55;
    const rad = 9.5 + (i % 2) * 1.6;
    seeds.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad, a]);
  }

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      // Top dried blossom calyx crown
      const cdx = x - (cx - 1), cdy = y - 22;
      const inCalyx = Math.abs(cdx) < 16 && cdy > -8 && cdy < 11 &&
        (Math.hypot((cdx + 8) / 7, cdy / 7.5) < 1.0 || Math.hypot((cdx - 7) / 8, (cdy + 1) / 8) < 1.0 || Math.hypot(cdx / 10, (cdy - 4) / 7) < 1.0);

      // Slightly pear-plump oval fruit body
      const dx = x - cx, dy = y - cy;
      const bulge = 1 + 0.06 * Math.sin(clamp(dy / 56, -1, 1) * Math.PI * 0.5);
      const r = Math.hypot(dx / (58 * bulge), dy / 56);

      const idx = y * size + x;
      if (inCalyx && r > 0.86) {
        const edge = (Math.hypot((cdx + 8) / 7, cdy / 7.5) > 0.72 && Math.hypot((cdx - 7) / 8, (cdy + 1) / 8) > 0.72);
        base[idx] = edge || bayer[y & 3][x & 3] < 10.8 ? 2 : 1;
        continue;
      }
      if (r > 1.0) continue;

      // Outer 3px crisp ink outline
      if (r > 0.945) {
        base[idx] = 2;
        continue;
      }
      // Green outer rind band with rich stippled shadow gradient
      if (r > 0.83) {
        let dens = 6.2 + (dx / 56) * 3.8 + (dy / 56) * 2.8;
        if (dx < -18 && dy < 8) dens -= 3.6;
        if (r > 0.83 && r < 0.86) dens += 2.2; // crisp rind seam
        base[idx] = bayer[y & 3][x & 3] < clamp(dens, 1.0, 14.0) ? 2 : 1;
        continue;
      }
      // Crisp bright white-cream inner pith ring framing the pink flesh!
      if (r > 0.73) {
        const edge = r < 0.748;
        base[idx] = edge ? (bayer[y & 3][x & 3] < 6 ? 2 : 1) : (dx > 22 && dy > 18 && bayer[y & 3][x & 3] < 2.6 ? 2 : 1);
        continue;
      }

      // Check seeds inside pink flesh
      let seedHit = false;
      for (const [sx, sy, sa] of seeds) {
        const ux = (x - sx) * Math.cos(sa) + (y - sy) * Math.sin(sa);
        const uy = -(x - sx) * Math.sin(sa) + (y - sy) * Math.cos(sa);
        const sd = Math.hypot(ux / 4.2, uy / 2.7);
        if (sd < 1.35) {
          seedHit = true;
          base[idx] = sd > 0.85 ? 2 : 1; // crisp ink-outlined bright seed
          break;
        }
      }
      if (seedHit) continue;

      // Pink juicy cut flesh rendered darker so bright white pith ring & pale seeds pop vividly!
      let dens = 6.6 + (dx / 42) * 2.8 + (dy / 42) * 2.2;
      if (r < 0.48) dens += 1.6;
      const ang = Math.atan2(dy, dx);
      if (Math.abs(Math.sin(ang * 5)) < 0.06 && r > 0.25 && r < 0.68) dens += 2.2;
      if (Math.hypot(dx + 16, dy + 14) < 10.5) dens -= 5.2;
      base[idx] = bayer[y & 3][x & 3] < clamp(dens, 0.2, 13.8) ? 2 : 1;
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }
  function bar(x, y, w, h, col) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) plot(x + i, y + j, col);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = frame % 42;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    const gloss = pulse(t, 4, 19, 21, 36);
    if (gloss > 0.05) {
      const s = Math.round(12 * gloss);
      // Expanding wet gloss sheen & crisp white sparkle dots across cut flesh
      bar(cx - 12 - s, cy + 2 - s, Math.max(3, s), 3, WHITE);
      bar(cx + s, cy + 12 + s, Math.max(3, s), 3, WHITE);
      if (s > 4) {
        bar(cx - 14 - s, cy + 1 - s, 4, 4, WHITE);
        plot(cx + s + 1, cy + 11 + s, WHITE);
        plot(cx - 13 - s, cy - s, BLACK);
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return guava_mono;
},
function(){
const datefruit_mono = (() => {
  // デーツ　12fps・44コマ
  const size = 160;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const cx = 80, cy = 82;
  const base = new Uint8Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      // Slightly tilted vertical plump date fruit (tilts upper-right to lower-left like 16bit)
      const dx0 = x - cx, dy0 = y - cy;
      const rx = dx0 * 0.96 - dy0 * 0.28;
      const ry = dx0 * 0.28 + dy0 * 0.96;

      // Crumpled small calyx cap at top pole
      const cdx = rx, cdy = ry + 60;
      const inCalyx = Math.abs(cdx) < 18 && cdy > -8 && cdy < 10 &&
        (Math.hypot((cdx + 8) / 8, cdy / 6.5) < 1 || Math.hypot((cdx - 8) / 8, (cdy + 1) / 6.5) < 1 || Math.hypot(cdx / 10, (cdy - 2) / 6) < 1);

      // Elongated rounded capsule silhouette with gentle organic wrinkle lumps
      const vNorm = ry / 61;
      const wobble = Math.sin(vNorm * 7.5 + rx * 0.08) * 1.8;
      const r = Math.hypot(rx / (39 + wobble * 0.5), vNorm);
      const idx = y * size + x;

      if (inCalyx && ry < -51) {
        const edge = Math.hypot((cdx + 8) / 8, cdy / 6.5) > 0.72 && Math.hypot((cdx - 8) / 8, (cdy + 1) / 6.5) > 0.72;
        base[idx] = edge ? 2 : (cdx < 0 ? 1 : (bayer[y & 3][x & 3] < 8 ? 2 : 1));
        continue;
      }
      if (r > 1.0) continue;

      // Hand-carved 3px black contour
      if (r > 0.922) {
        base[idx] = 2;
        continue;
      }

      // Deep sculpted longitudinal date wrinkles following the curved meridian
      const u = rx / Math.max(24, 39 * Math.sqrt(Math.max(0.08, 1 - vNorm * vNorm)));
      const crease1 = Math.abs(u + 0.34 - Math.sin(vNorm * 3.1) * 0.08);
      const crease2 = Math.abs(u - 0.06 + Math.cos(vNorm * 2.8) * 0.07);
      const crease3 = Math.abs(u - 0.48 - Math.sin(vNorm * 2.4 + 0.6) * 0.06);

      // Dramatic dark woodcut body with crisp bright specular ridges flanking each fold
      let dens = 8.4 + u * 3.2 + vNorm * 2.1;
      if (crease1 < 0.08 || crease2 < 0.075 || crease3 < 0.07) {
        dens = 15.2; // deep carved ink fold
      } else if (crease1 < 0.21 && u < -0.34) {
        dens -= 6.5; // lit honey ridge
      } else if (crease2 < 0.19 && u < 0.06) {
        dens -= 5.8; // center glossy ridge
      } else if (crease3 < 0.16 && u < 0.48) {
        dens -= 3.6;
      }
      // Upper-left overall honey light catch
      if (u < -0.25 && vNorm < 0.15 && vNorm > -0.78) dens -= 3.0;
      // Extra crisp glossy white pill on mid-left skin fold
      if (Math.hypot((u + 0.56) * 2.2, (vNorm + 0.12) * 1.4) < 0.46) dens = 0.0;
      // Dark rounded base shadow
      if (vNorm > 0.65) dens += 3.2;

      base[idx] = bayer[y & 3][x & 3] < clamp(dens, 0.2, 15.0) ? 2 : 1;
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }

  return function(frame = 0) {
    const t = frame % 44;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    // Slow glistening honey highlight gliding down the central curved fold
    if (t < 27) {
      const y = cy + (t - 13) * 2.5;
      const x = cx + (t < 10 ? 7 - Math.round((t - 10) * 0.6) : 5 - Math.round((t - 10) * 1.1));
      for (let k = -3; k <= 4; k++) {
        plot(x + Math.round(-k * 0.3), y + k * 1.4, WHITE);
        plot(x + 1 + Math.round(-k * 0.3), y + k * 1.4, WHITE);
      }
      plot(x - 1, y, BLACK);
      plot(x + 2, y, WHITE);
      if (t > 6 && t < 19) {
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 2; i++) plot(x + i, y + j, WHITE);
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return datefruit_mono;
},
function(){
const ginkgonut_mono = (() => {
  // ぎんなん　12fps・44コマ
  const size = 160;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  // Build static glossy inner nut kernel (centered at 80, 84)
  const nut = new Uint8Array(size * size);
  const cx = 80, cy = 83;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = x - cx, dy = y - cy;
      // Slightly egg-shaped plump nut kernel
      const vN = dy / 56;
      const taper = 1 - 0.12 * Math.max(0, -vN);
      const r = Math.hypot(dx / (42 * taper), vN);
      if (r > 1.0) continue;
      const idx = y * size + x;
      if (r > 0.93) {
        nut[idx] = 2;
        continue;
      }
      // Glossy darker inner kernel contrasts cleanly with pale ivory shell halves!
      const hl = Math.hypot((dx + 10) / 14, (dy + 19) / 16);
      let dens = 8.4 + (dx / 42) * 3.6 + (dy / 54) * 3.2;
      if (hl < 0.72) dens = 0.0;
      else if (hl < 0.95) dens -= 5.2;
      if (Math.hypot(dx + 15, dy + 1) < 3.8) dens = 0.0;
      nut[idx] = bayer[y & 3][x & 3] < clamp(dens, 0.0, 14.5) ? 2 : 1;
    }
  }

  // Build left and right cracked ivory shell halves in sprite coords (pivot at cx, 134)
  const shellW = 128, shellH = 148;
  const px0 = 64, py0 = 132; // hinge inside shell sprite
  const leftShell = new Uint8Array(shellW * shellH);
  const rightShell = new Uint8Array(shellW * shellH);

  function zig(y) {
    // Organic jagged crack curve running down the front of the shell
    return Math.sin(y * 0.17) * 5.5 + Math.cos(y * 0.31) * 3.5;
  }

  for (let y = 0; y < shellH; y++) {
    for (let x = 0; x < shellW; x++) {
      const dx = x - px0;
      const dy = y - (py0 - 52);
      const vN = dy / 62;
      if (vN < -1.03 || vN > 0.98) continue;
      // Two-ridged almond-like ginkgo outer shell silhouette (pointed slightly at top & bottom)
      const pinch = 1 - Math.pow(Math.abs(vN), 1.65) * 0.45;
      const ridge = Math.abs(vN) < 0.85 ? 2.5 : 0;
      const hw = (47 + ridge) * Math.sqrt(Math.max(0, 1 - vN * vN)) * (0.94 + 0.08 * pinch);
      const dOut = hw - Math.abs(dx);
      if (dOut < 0) continue;

      // Cracked front opening widens slightly near top exposing the green kernel
      const openHalf = Math.max(0, 14 * (0.55 - vN) * (vN < 0.55 ? 1 : 0)) + 2;
      const crackX = zig(y);
      const idx = y * shellW + x;

      if (dx < crackX - openHalf * 0.85) {
        const dCrack = (crackX - openHalf * 0.85) - dx;
        if (dOut < 2.9 || dCrack < 2.8) {
          leftShell[idx] = 2;
        } else {
          // Luminous pale cream shell with subtle side ridge hatch
          let dens = 0.8 + Math.max(0, vN) * 2.8;
          if (Math.abs(dOut - 9) < 1.2) dens += 4.0; // characteristic vertical keel ridge line
          if (dOut < 9) dens += 2.2;
          leftShell[idx] = bayer[y & 3][x & 3] < clamp(dens, 0.2, 13.0) ? 2 : 1;
        }
      } else if (dx > crackX + openHalf * 0.65) {
        const dCrack = dx - (crackX + openHalf * 0.65);
        if (dOut < 2.9 || dCrack < 2.8) {
          rightShell[idx] = 2;
        } else {
          let dens = 2.2 + (dx / 45) * 3.8 + Math.max(0, vN) * 3.4;
          if (Math.abs(dOut - 9) < 1.2) dens += 4.0; // right keel ridge
          // Crisp shiny white spot on right shell curve matching 16bit
          if (Math.hypot(dx - 17, dy + 3) < 8.5) dens -= 5.2;
          rightShell[idx] = bayer[y & 3][x & 3] < clamp(dens, 0.2, 13.5) ? 2 : 1;
        }
      }
    }
  }

  function blitPivot(spr, angle) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const dstPx = cx, dstPy = 132;
    const minX = 12, maxX = size - 12, minY = 6, maxY = size - 8;
    for (let py = minY; py <= maxY; py++) {
      const dy = py - dstPy;
      for (let px = minX; px <= maxX; px++) {
        const dx = px - dstPx;
        const sx = Math.round(c * dx + s * dy + px0);
        const sy = Math.round(-s * dx + c * dy + py0);
        if (sx < 0 || sx >= shellW || sy < 0 || sy >= shellH) continue;
        const v = spr[sy * shellW + sx];
        if (v) data[py * size + px] = v === 2 ? BLACK : WHITE;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = frame % 44;
    for (let i = 0; i < nut.length; i++) {
      const v = nut[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    const split = pulse(t, 3, 16, 21, 38);
    blitPivot(leftShell, -0.145 * split);
    blitPivot(rightShell, 0.16 * split);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return ginkgonut_mono;
},
function(){
const misopaste_mono = (() => {
  // みそ　12fps・44コマ
  const size = 160;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const cx = 80;
  const base = new Uint8Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = x - cx;
      const idx = y * size + x;

      // Upper mounded miso paste dome emerging out of low round wooden tub
      const moundR = Math.hypot(dx / 55, (y - 68) / 43);
      // Lower wooden tub walls (slightly narrower toward base)
      const inTubY = y >= 65 && y <= 141;
      const tubV = clamp((y - 65) / 76, 0, 1);
      const tubHW = 60 - tubV * 6;
      const botCurve = Math.sqrt(Math.max(0, 1 - Math.pow(dx / Math.max(tubHW, 1), 2))) * 16;
      const botY = 126 + botCurve;
      const rimArcY = 66 + Math.sqrt(Math.max(0, 1 - Math.pow(dx / 60, 2))) * 17;
      const backRimY = 66 - Math.sqrt(Math.max(0, 1 - Math.pow(dx / 60, 2))) * 11;

      const inTubBody = inTubY && Math.abs(dx) <= tubHW && y <= botY && y >= rimArcY - 2;
      const inBackRim = Math.abs(dx) <= 60 && y >= backRimY && y <= rimArcY;
      const inMiso = moundR < 1.0 && y < rimArcY + 2 && (y > backRimY - 12);

      if (!inTubBody && !inMiso && !inBackRim) continue;

      if (inTubBody) {
        const dSide = tubHW - Math.abs(dx);
        const dBot = botY - y;
        const dRim = y - (rimArcY - 2);
        // Outer ink border + rim lip
        if (dSide < 3.0 || dBot < 3.0 || dRim < 2.2) {
          base[idx] = 2;
          continue;
        }
        // Horizontal wooden/slate hoop band wrapping tub mid-lower
        const hoopTop = 94 + Math.sqrt(Math.max(0, 1 - Math.pow(dx / 57, 2))) * 13;
        const hoopBot = hoopTop + 12.5;
        if (y >= hoopTop && y <= hoopBot) {
          if (y - hoopTop < 2.0 || hoopBot - y < 2.0) base[idx] = 2;
          else {
            const dens = 9.2 + (dx / 58) * 3.0;
            base[idx] = bayer[y & 3][x & 3] < clamp(dens, 4, 14) ? 2 : 1;
          }
          continue;
        }
        // Vertical wooden staves with crisp dark seams and cylindrical shading
        const stavePos = (dx + 64) / 14;
        const staveEdge = Math.abs(stavePos - Math.round(stavePos)) < 0.095;
        if (staveEdge) {
          base[idx] = 2;
          continue;
        }
        let dens = 4.6 + (dx / 58) * 4.4 + (y > hoopBot ? 2.2 : 0);
        if (dx < -16 && dSide > 8) dens -= 2.4;
        base[idx] = bayer[y & 3][x & 3] < clamp(dens, 0.4, 13.8) ? 2 : 1;
        continue;
      }

      if (inMiso) {
        // Thick ink outline around mounded paste top so dome pops crisply
        if (moundR > 0.922 || (y - (rimArcY - 4) > 0 && Math.abs(dx) > 54)) {
          base[idx] = 2;
          continue;
        }
        // Curved wooden rim highlight tucked around lower sides of mound
        if (y > rimArcY - 7 && Math.abs(dx) > 42) {
          base[idx] = 1;
          continue;
        }
        // Rich coarse soybean miso texture with carved lumpy highlights
        const lump = hash2(Math.floor(x / 4), Math.floor(y / 4));
        let dens = 7.4 + (dx / 52) * 3.2 + (y - 60) * 0.05;
        // Characteristic curved spatula scoop hollow running horizontally across front
        const scoopY = 58 + Math.sin(dx * 0.045) * 4.5 + (dx * dx) * 0.003;
        const dScoop = Math.abs(y - scoopY);
        if (dScoop < 6.0 && Math.abs(dx) < 30) {
          dens = y < scoopY ? 12.2 : 3.2; // crisp dark underside shadow, pale scoop lip
        }
        // Coarse pale fermented soybean granules dotted into mound
        if (lump > 0.80 && dScoop > 4) dens -= 4.8;
        else if (lump < 0.14) dens += 3.0;
        base[idx] = bayer[y & 3][x & 3] < clamp(dens, 0.5, 14.5) ? 2 : 1;
        continue;
      }

      // Exposed wood rim thickness flanking mound sides
      const dRimTop = y - backRimY;
      base[idx] = (dRimTop < 2.6 || Math.abs(dx) > 57) ? 2 : (dx < 0 ? 1 : (bayer[y & 3][x & 3] < 6 ? 2 : 1));
    }
  }

  function plot(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < size && yi >= 0 && yi < size) data[yi * size + xi] = col;
  }
  function bar(x, y, w, h, col) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) plot(x + i, y + j, col);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = frame % 44;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    const tinge = pulse(t, 1, 16, 19, 38);
    if (tinge > 0.05) {
      const gx = Math.round(62 + 34 * tinge);
      const gy = 60 + Math.round(Math.sin((gx - cx) * 0.045) * 4);
      bar(gx - 4, gy - 1, 9, 3, WHITE);
      bar(gx - 2, gy - 2, 5, 2, WHITE);
      bar(gx - 3, gy + 2, 6, 1, BLACK);
      if (tinge > 0.4) bar(cx - (gx - cx) - 2, gy + 6, 5, 2, WHITE);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return misopaste_mono;
},
function(){
const pickledradish_mono = (() => {
  // たくあん　12fps・36コマ
  const size = 160;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  // Half-moon thick takuan slice centered horizontally (flat top y=49, round belly y=122)
  const cx = 80, topY = 50;
  const base = new Uint8Array(size * size);
  const colMin = new Int16Array(size).fill(size);
  const colMax = new Int16Array(size).fill(-1);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = x - cx;
      const dy = y - topY;
      if (dy < -1) continue;
      // Front cut face radius 66 wide x 54 tall + thick bottom curved rind perspective lip (+21 tall)
      const rCut = Math.hypot(dx / 65, dy / 52);
      const rOuter = Math.hypot(dx / 67, dy / 73);
      if (rOuter > 1.0) continue;

      const idx = y * size + x;
      if (y < colMin[x]) colMin[x] = y;
      if (y > colMax[x]) colMax[x] = y;

      // Crisp black outline along straight top edge & curved lower rind
      if (dy < 3.0 || rOuter > 0.955) {
        base[idx] = 2;
        continue;
      }

      if (rCut <= 1.0) {
        // Thick bright cut face: pure sunlit yellow translates to airy snowy white / light Bayer
        const ang = Math.atan2(dy, dx);
        const rad = rCut;
        // Fine radial radish fibers fanning out from top-center core
        const fiber = Math.abs(Math.sin(ang * 13 + Math.sin(rad * 6) * 0.25)) < 0.08 && rad > 0.25 && rad < 0.92;
        // Soft glossy pale bar right along top edge
        if (dy < 8.5 && Math.abs(dx) < 56) {
          base[idx] = (Math.abs(dx) > 48 && bayer[y & 3][x & 3] < 3) ? 2 : 1;
          continue;
        }
        let dens = 0.6 + rad * 2.2 + (dx / 68) * 1.4;
        if (fiber) dens += 3.2;
        // Delicate translucent light pool upper-left
        if (Math.hypot(dx + 22, dy - 16) < 16) dens -= 1.8;
        // Subtle crisp ridge line separating cut face from curved yellow rind
        if (rCut > 0.94 && dy > 10) dens += 4.2;
        base[idx] = bayer[y & 3][x & 3] < clamp(dens, 0.0, 12.0) ? 2 : 1;
      } else {
        // Thick curved outer rind underside showing vertical wrinkle creases
        const u = (rCut - 1.0) / Math.max(0.05, rOuter - rCut + 0.01);
        const ang = Math.atan2(dy, dx);
        const wrinkle = Math.sin(ang * 18) > 0.68;
        let dens = 5.4 + (dy / 72) * 3.8 + (dx / 68) * 2.2;
        if (wrinkle) dens += 3.4;
        // Bright slight rim edge bounce along lower-left curve
        if (dx < -10 && rOuter > 0.86 && rOuter < 0.94) dens -= 3.2;
        base[idx] = bayer[y & 3][x & 3] < clamp(dens, 1.0, 14.5) ? 2 : 1;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = frame % 36;
    const spring = pulse(t, 4, 13, 15, 21) - 0.55 * pulse(t, 21, 24, 25, 32);
    data.fill(0);
    for (let x = 0; x < size; x++) {
      const y0 = colMin[x];
      if (y0 >= size) continue;
      const y1 = colMax[x];
      const u = (x - cx) / 28;
      const dy = Math.round((1 - u * u) * 3.6 * spring);
      for (let y = y0; y <= y1; y++) {
        const v = base[y * size + x];
        if (!v) continue;
        const ty = y + dy;
        if (ty >= 0 && ty < size) data[ty * size + x] = v === 2 ? BLACK : WHITE;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pickledradish_mono;
}
]);
