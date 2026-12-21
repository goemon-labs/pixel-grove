window.pixelBatch("2151-iso",[
function(){
const shisoleaf_iso = (() => {
  // シソ　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#26192c", D: "#11311e", V: "#174327", M: "#1a5c2f",
    N: "#217b3a", U: "#51b231", L: "#9ed94b", Y: "#d4f886"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function put(c, x, y, z) {
    const xi = x | 0, yi = y | 0;
    if (xi < 3 || xi >= size - 3 || yi < 3 || yi >= size - 3) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;

    const bx = 18, by = 60;
    const ux = 0.74, uy = -0.47;
    const vx = 0.44, vy = 0.68;

    // Arched petiole stem at lower-left
    for (let s = -11; s <= 2; s += 0.5) {
      const sx = bx + ux * s;
      const sy = by + uy * s - Math.sin((s + 11) / 13 * 1.4) * 1.5;
      put("M", Math.round(sx), Math.round(sy - 1), -2 + s * 0.05);
      put("N", Math.round(sx), Math.round(sy), -2 + s * 0.05);
      put("V", Math.round(sx), Math.round(sy + 1), -2.1 + s * 0.05);
    }

    // Fuller serrated leaf (~77% occ) with clean continuous surface & zero noise specks
    const len = 59;
    for (let iu = 0; iu <= 150; iu++) {
      const u = iu / 150;
      const baseShape = Math.pow(Math.sin(Math.pow(u, 0.72) * Math.PI), 0.78);
      const tipSharpen = u > 0.76 ? (1 - (u - 0.76) * 1.15) : 1;
      const maxW = Math.max(0.4, 26.5 * baseShape * Math.max(0.08, tipSharpen));
      const saw = Math.max(0, Math.sin(u * 8.5 * Math.PI * 2)) * (u > 0.08 && u < 0.94 ? 3.5 : 0.4);
      const wSpan = maxW + saw;
      const tipLift = Math.pow(u, 1.35) * (3.6 * Math.sin(phase) + 1.2);
      const stepsV = Math.ceil(wSpan * 2.8);
      for (let iv = -stepsV; iv <= stepsV; iv++) {
        const w = (iv / stepsV) * wSpan;
        const wn = w / Math.max(1, wSpan);
        const absW = Math.abs(wn);
        const edgeRipple = absW > 0.55 ? (absW - 0.55) * 3.8 * Math.sin(u * 9.5 - phase * 2) : 0;
        const zElev = 4.2 * Math.sin(u * Math.PI * 0.85) - absW * absW * 3.2 + tipLift + edgeRipple;

        const sx = bx + ux * (u * len) + vx * w;
        const sy = by + uy * (u * len) + vy * w - zElev;
        const depth = u * 10 + w * 0.3 + zElev * 0.05;

        const midrib = Math.abs(w) < (1.25 - u * 0.65);
        const veinWave = (u - Math.abs(w) * 0.020) * 6.5 - Math.abs(w) * 0.13;
        const veinFrac = veinWave - Math.floor(veinWave);
        const sideVein = Math.abs(w) > 2.0 && absW < 0.88 && u > 0.08 && u < 0.88 && (veinFrac < 0.12 || veinFrac > 0.92);

        const sun = -wn * 0.58 + (1 - u) * 0.15 + Math.cos(u * 9.5 - phase * 2) * (absW * 0.22);
        let c = midrib ? (u < 0.68 ? "Y" : "L") : sideVein ? (wn < 0.25 ? "L" : "U") : sun > 0.35 ? "L" : sun > 0.02 ? "U" : sun > -0.36 ? "N" : "V";
        if (absW > 0.84 && saw > 1.8 && wn < 0.2) c = "L";
        if (absW > 0.90 && wn > 0.25) c = "V";
        put(c, Math.round(sx), Math.round(sy), depth);

        if (wn > 0.88 || (u > 0.88 && wn > 0.2)) {
          put("D", Math.round(sx), Math.round(sy + 2), depth - 0.8);
          put("V", Math.round(sx), Math.round(sy + 1), depth - 0.5);
        }
      }
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return shisoleaf_iso;
},
function(){
const chives_iso = (() => {
  // ニラ　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#26192c", V: "#124135", N: "#167341", U: "#43b746",
    L: "#b1ed58", Y: "#d9f98b", F: "#fff2cf", I: "#ffda94",
    W: "#fffef6", J: "#a64e29", D: "#6b3826"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function put(c, x, y, z) {
    const xi = x | 0, yi = y | 0;
    if (xi < 3 || xi >= size - 3 || yi < 3 || yi >= size - 3) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  // Blades arranged in 3D depth around a tight pale clustered base (no ribbon/bag)
  const blades = [
    // Back blades (deeper green)
    { ox: -3, oy: -2, h: 48, arch: 28, bend: -5, w: 2.3, delay: 0.0, shade: -1, z: 1 },
    { ox: 1, oy: -3, h: 52, arch: 34, bend: 1, w: 2.5, delay: 0.7, shade: -1, z: 2 },
    // Middle blades
    { ox: -5, oy: 0, h: 44, arch: 20, bend: -8, w: 2.4, delay: 1.4, shade: 0, z: 4 },
    { ox: -1, oy: 0, h: 50, arch: 36, bend: 3, w: 2.6, delay: 2.1, shade: 0, z: 5 },
    { ox: 4, oy: -1, h: 45, arch: 39, bend: 10, w: 2.4, delay: 2.8, shade: 0, z: 6 },
    // Front blades (brightest crisp highlights)
    { ox: -3, oy: 2, h: 40, arch: 24, bend: -3, w: 2.5, delay: 3.5, shade: 1, z: 8 },
    { ox: 2, oy: 2, h: 42, arch: 36, bend: 14, w: 2.5, delay: 4.2, shade: 1, z: 9 }
  ];

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;

    const baseX = 25, baseY = 67;

    // 3D oval cut root end cap sitting flat on the ground plane
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d2 = (dx / 6.2) ** 2 + (dy / 2.8) ** 2;
        if (d2 > 1.0) continue;
        const c = dy > 1 ? "J" : dx < -2 ? "W" : dx > 3 ? "I" : "F";
        put(c, Math.round(baseX + dx), Math.round(baseY + dy + 2), 6 + dy * 0.1);
      }
    }

    // Draw each flat arching blade with crisp internal edge separation
    for (let b = 0; b < blades.length; b++) {
      const bl = blades[b];
      const flex = Math.sin(phase - bl.delay) * (2.6 + (b % 3) * 0.7);
      const sx0 = baseX + bl.ox;
      const sy0 = baseY + bl.oy;
      const steps = 68;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        // Rise straight-up out of sheath then bow gracefully rightward
        const archU = Math.pow(u, 1.85);
        const cx = sx0 + archU * bl.arch + Math.pow(u, 1.1) * bl.bend * 0.5 + flex * archU;
        const cy = sy0 - u * bl.h * (1 - 0.19 * archU) + archU * archU * 11 + flex * 0.45 * archU;
        const halfW = bl.w * (u < 0.25 ? 0.92 : (1 - Math.pow((u - 0.25) / 0.75, 2.2) * 0.72));
        const wi = Math.ceil(halfW + 0.6);

        // Normal across blade width tilted slightly for iso flat-strap look
        const nx = 0.85, ny = 0.52 * (1 - archU * 0.6);
        for (let k = -wi; k <= wi; k++) {
          const px = Math.round(cx + nx * k);
          const py = Math.round(cy + ny * k);
          const edge = Math.abs(k) >= wi - 0.4;
          let c;
          if (u < 0.04) {
            c = k > 0 ? "J" : "I";
          } else if (u < 0.17) {
            const pale = u < 0.11;
            if (edge && k > 0) c = "I";
            else if (k < 0) c = pale ? "W" : "F";
            else c = pale ? "F" : "I";
          } else if (u < 0.26) {
            c = k < 0 ? "L" : "U";
          } else {
            if (edge && bl.shade < 1 && k > 0) c = "V";
            else if (edge && k > 0) c = "N";
            else if (k === 0) c = bl.shade > 0 ? "L" : "U";
            else if (k < 0) c = bl.shade >= 0 ? "L" : "U";
            else c = bl.shade < 0 ? "V" : "N";
            if (u > 0.78 && k <= 0 && bl.shade >= 0) c = "Y";
          }
          const zb = bl.z + (k === 0 ? 0.2 : 0) + u * 0.08;
          put(c, px, py, zb);
        }
        // Dark separator edge along right-bottom flank for clean blade separation
        if (u > 0.14) {
          put("V", Math.round(cx + nx * (wi + 0.5)), Math.round(cy + ny * (wi + 0.5)), bl.z - 0.15);
          if (bl.z >= 4) {
            put("K", Math.round(cx + nx * (wi + 0.8)), Math.round(cy + ny * (wi + 0.8) + 0.8), bl.z - 0.35);
          }
        }
      }
    }

    // 1px dark chromatic outline
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return chives_iso;
},
function(){
const radishsprouts_iso = (() => {
  // かいわれ大根　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#26192c", R: "#5e3628", H: "#8c573c", y: "#9e8170",
    I: "#e6c89c", F: "#fff2cf", W: "#fffef6",
    V: "#124135", N: "#167341", U: "#43b746", L: "#b1ed58", Y: "#d9fb8e"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function put(c, x, y, z) {
    const xi = x | 0, yi = y | 0;
    if (xi < 3 || xi >= size - 3 || yi < 3 || yi >= size - 3) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  // Heart-shaped cotyledon pair viewed slightly from above in quarter-view
  function drawCotyledonPair(cx, cy, ang, tilt, shade, zBase) {
    const cA = Math.cos(ang), sA = Math.sin(ang);
    for (const side of [-1, 1]) {
      const lxOff = side * 4.8;
      const lyOff = side * Math.sin(tilt) * 0.7;
      for (let dy = -6; dy <= 6; dy++) {
        for (let dx = -7; dx <= 7; dx++) {
          const rx = dx * cA + dy * sA;
          const ry = -dx * sA + dy * cA;
          // Flattened oval-heart leaf lobe notched slightly at outer tip
          const u = (rx - lxOff) / 4.8;
          const v = (ry - lyOff) / 3.4;
          const notch = (side * u > 0.35) ? Math.max(0, 0.38 - Math.abs(v) * 1.1) : 0;
          if (u * u + v * v > 1.0 - notch) continue;
          const px = Math.round(cx + dx);
          const py = Math.round(cy + dy);
          let c;
          if (v > 0.55) c = shade < 0 ? "V" : "N";
          else if (u * 0.3 + v * 0.7 < -0.35 && shade >= 0) c = "Y";
          else if (u * 0.3 + v * 0.7 < -0.05) c = "L";
          else if (v > 0.15) c = shade < 0 ? "V" : "N";
          else c = "U";
          put(c, px, py, zBase + 1.5 - v * 0.25);
          // Thin underside thickness
          if (v > 0.65) put("V", px, py + 1, zBase + 1.1);
        }
      }
      // Subtle 1px dark separator on leaf rim against neighbors
      for (let a = 0; a < Math.PI * 2; a += 0.28) {
        const u = Math.cos(a), v = Math.sin(a);
        const notch = (side * u > 0.35) ? Math.max(0, 0.38 - Math.abs(v) * 1.1) : 0;
        const r = Math.sqrt(Math.max(0.1, 1.0 - notch)) * 1.18;
        const rx = lxOff + u * 4.8 * r;
        const ry = lyOff + v * 3.4 * r;
        const wx = Math.round(cx + rx * cA - ry * sA);
        const wy = Math.round(cy + rx * sA + ry * cA);
        const i = wy * size + wx;
        if (wy >= 3 && wy < size - 3 && wx >= 3 && wx < size - 3 && ink[i] && zBase + 1.0 > zbuf[i]) {
          put("K", wx, wy, zBase + 1.0);
        }
      }
    }
  }

  // 9 sprouts rooted in an elliptical 3D clump
  const sprouts = [
    // Back row
    { rx: -8, ry: -3, tx: -17, ty: -38, z: 1, d: 0.0, s: -1 },
    { rx: 0, ry: -4, tx: -4, ty: -42, z: 2, d: 0.7, s: -1 },
    { rx: 8, ry: -3, tx: 10, ty: -39, z: 2, d: 1.4, s: -1 },
    // Mid row
    { rx: -10, ry: 0, tx: -20, ty: -31, z: 4, d: 2.1, s: 0 },
    { rx: -3, ry: 0, tx: -8, ty: -35, z: 5, d: 2.8, s: 0 },
    { rx: 4, ry: 0, tx: 6, ty: -34, z: 5, d: 3.5, s: 0 },
    { rx: 10, ry: 1, tx: 20, ty: -29, z: 4, d: 4.2, s: 0 },
    // Front row
    { rx: -5, ry: 3, tx: -12, ty: -26, z: 8, d: 4.9, s: 1 },
    { rx: 4, ry: 3, tx: 8, ty: -25, z: 8, d: 5.5, s: 1 }
  ];

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const bx = 41, by = 59;

    // 1. Compact gathered white root bundle resting in quarter-view
    for (let dy = -2; dy <= 11; dy++) {
      const v = dy / 11;
      const rx = 13.5 * (1 - v * 0.22);
      const ry = 5.5 * (1 - v * 0.25);
      for (let dx = -15; dx <= 15; dx++) {
        const d2 = (dx / rx) ** 2 + (dy / 12) ** 2 * 0.45;
        if (Math.abs(dx) > rx) continue;
        const tendril = Math.sin(dx * 1.45) * 2.2;
        if (dy > 7 + tendril) continue;
        const u = dx / rx;
        const stripe = ((dx + 30) % 3 === 0);
        let c = "I";
        if (dy > 6 + tendril * 0.5) c = "R";
        else if (u > 0.45) c = stripe ? "H" : "y";
        else if (u < -0.3) c = stripe ? "W" : "F";
        else c = stripe ? "F" : "I";
        put(c, Math.round(bx + dx), Math.round(by + dy), 6 + v * 0.4 - Math.abs(u) * 0.2);
      }
      void ry;
    }

    // 2. White crisp stems + waving heart-shaped double leaves
    for (let i = 0; i < sprouts.length; i++) {
      const sp = sprouts[i];
      const wave = Math.sin(phase - sp.d);
      const sx0 = bx + sp.rx;
      const sy0 = by + sp.ry;
      const sx1 = bx + sp.tx + wave * 2.8;
      const sy1 = by + sp.ty + Math.abs(wave) * 0.7;
      const midX = (sx0 + sx1) * 0.5 + wave * 1.1;
      const midY = (sy0 + sy1) * 0.5;

      const steps = 38;
      for (let k = 0; k <= steps; k++) {
        const u = k / steps;
        const mu = 1 - u;
        const px = mu * mu * sx0 + 2 * mu * u * midX + u * u * sx1;
        const py = mu * mu * sy0 + 2 * mu * u * midY + u * u * sy1;
        put("W", Math.round(px - 1), Math.round(py), sp.z);
        put("F", Math.round(px), Math.round(py), sp.z + 0.05);
        put("y", Math.round(px + 1), Math.round(py), sp.z - 0.05);
      }

      drawCotyledonPair(sx1, sy1, wave * 0.28 + (sp.tx * 0.008), wave * 0.8, sp.s, sp.z + 0.2);
    }

    // 1px dark chromatic outline
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return radishsprouts_iso;
},
function(){
const staranise_iso = (() => {
  // 八角　12fps・40コマ
  const size = 82;
  const N = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#321528", d: "#3d1218", j: "#5e2223", H: "#8e3920",
    J: "#b2501e", O: "#d9711a", T: "#f59330", I: "#ffcf78",
    W: "#fffefa"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function put(c, x, y, z) {
    const xi = x | 0, yi = y | 0;
    if (xi < 3 || xi >= size - 3 || yi < 3 || yi >= size - 3) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const activeSeed = Math.floor(t / 5) % 8;
    const glintPeak = (t % 5) === 2;

    const cx = 41, cy = 41, aspect = 0.72;

    // Central woody core
    for (let z = 0; z <= 8; z++) {
      for (let dy = -7; dy <= 7; dy++) {
        for (let dx = -7; dx <= 7; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > 6.8) continue;
          const sx = cx + dx, sy = cy + dy * aspect - z * 0.7 + 4;
          put(z < 4 ? "j" : d < 2.8 ? "d" : dx + dy < 0 ? "O" : "H", Math.round(sx), Math.round(sy), dy * 0.3 + z * 0.5);
        }
      }
    }

    // 8 boat-shaped cupped woody pods with stark cavity & plump glossy seeds
    for (let p = 0; p < 8; p++) {
      const ang = p * (Math.PI / 4) - Math.PI / 2 + 0.14;
      const ux = Math.cos(ang), uy = Math.sin(ang);
      const nx = -uy, ny = ux;
      const podLen = 30.5;

      for (let s = 4; s <= podLen; s += 0.65) {
        const u = s / podLen;
        const width = 7.6 * Math.sin(Math.pow(u, 0.75) * Math.PI * 0.96 + 0.12);
        const hWall = 9.0 * (1 - u * 0.22) * (u > 0.85 ? (1 - (u - 0.85) * 3) : 1);
        const stepsW = Math.ceil(width * 1.4);
        for (let w = -stepsW; w <= stepsW; w++) {
          const lw = (w / stepsW) * width;
          const wn = Math.abs(lw / Math.max(0.5, width));
          const px3 = ux * s + nx * lw, py3 = uy * s + ny * lw;
          const isRim = wn > 0.62 || u > 0.84;
          const depth = py3 * 0.55;
          const hEnd = isRim ? hWall : 2.8;
          for (let h = 0; h <= hEnd; h += 1.0) {
            const sx = Math.round(cx + px3), sy = Math.round(cy + py3 * aspect - h * 0.74 + 4);
            let c;
            if (h < hEnd - 0.9) c = (px3 > 3 && h < 5) ? "d" : (py3 > 0 || h < 3 ? "j" : "H");
            else if (isRim) {
              const sun = -px3 * 0.025 - py3 * 0.025;
              c = sun > 0.16 ? "I" : sun > -0.10 ? "T" : sun > -0.45 ? "O" : "J";
            } else c = "d";
            put(c, sx, sy, depth + h * 0.55);
          }
        }
      }

      // Glossy oval reddish-brown seed sitting high inside dark cupped hollow
      const scx = ux * 15.6, scy = uy * 15.6;
      const isLit = (p === activeSeed);
      for (let dz = -4; dz <= 4; dz += 0.6) {
        for (let dr = -5; dr <= 5; dr += 0.6) {
          const lr = (dr / 4.6) ** 2 + (dz / 3.3) ** 2;
          if (lr > 1.0) continue;
          const lpx = scx + ux * dr + nx * dz, lpy = scy + uy * dr + ny * dz;
          const domeH = 4.6 + Math.sqrt(Math.max(0, 1 - lr)) * 4.4;
          const sx = Math.round(cx + lpx), sy = Math.round(cy + lpy * aspect - domeH * 0.74 + 4);
          let c = lr > 0.72 ? "d" : (dr * 0.35 + dz * 0.45 < -0.9 ? "T" : "O");
          if (isLit) {
            if (lr < 0.36 && dr < 1.2 && dz < 1.2) c = glintPeak ? "W" : "I";
            else if (lr < 0.68) c = "T";
          } else if (lr < 0.22 && dr < 0.5) c = "I";
          put(c, sx, sy, lpy * 0.55 + domeH * 0.62 + 1.0);
        }
      }
    }
    put("d", cx, cy + 1, 10);

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return staranise_iso;
},
function(){
const hazelnut_iso = (() => {
  // ヘーゼルナッツ　12fps・44コマ
  const size = 80;
  const N = 44;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#321528", d: "#5e2418", H: "#8e3920", J: "#b2501e",
    O: "#d9711a", T: "#f59330", Y: "#ffe579", I: "#ffcf78",
    F: "#fff2c8", G: "#d9b07a"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ink.fill("");
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const roll = pulse(t, 2, 15, 17, 30) - 0.32 * pulse(t, 29, 33, 34, 41);

    const cx = 40 + roll * 3.5;
    const cy = 42 - Math.abs(roll) * 1.1;
    const tilt = 0.24 + roll * 0.28;
    const cT = Math.cos(tilt), sT = Math.sin(tilt);
    const hilumSpin = roll * 0.32;

    const rx = 26, ry = 27.5;
    // Raycast-style smooth 3D nut shell centered in quarter-view
    for (let py = 6; py < size - 6; py++) {
      for (let px = 6; px < size - 6; px++) {
        const dx = px - cx;
        const dy = py - cy;
        // Rotate into nut local axis (v = -1 apex tip, +1 broad hilum base)
        const lx = (dx * cT + dy * sT) / rx;
        const ly = (-dx * sT + dy * cT) / ry;

        // Slightly pointed conical top, plump round base
        const taper = ly < 0 ? 1 - Math.pow(-ly, 1.45) * 0.42 : 1 - ly * ly * 0.04;
        const nx = lx / Math.max(0.18, taper);
        const r2 = nx * nx + ly * ly;
        if (r2 > 1.0) continue;

        const nz = Math.sqrt(Math.max(0, 1 - r2));
        // Pointed tiny nub tip at top (-y)
        const isTip = ly < -0.84;
        // Sphere normal in view space
        const vx = nx * cT - ly * sT;
        const vy = nx * sT + ly * cT;
        // Rotate around nut vertical axis slightly for rolling hilum animation
        const az = Math.atan2(nx, nz) - hilumSpin;
        const lat = Math.asin(Math.max(-1, Math.min(1, ly)));

        // Broad rough pale circular hilum wrapping front-lower base
        const hilumLat = 0.62;
        const dH = Math.hypot((az * 0.72), (lat - hilumLat) * 1.12);
        const inHilum = dH < 0.56;

        // 3D quarter-view lighting from upper-left-front
        const lit = -vx * 0.52 - vy * 0.52 + nz * 0.62;
        let c;
        if (inHilum) {
          const speck = Math.sin(px * 1.9 + py * 1.3) * Math.cos(py * 2.1 - px * 0.9);
          const edge = dH > 0.47;
          if (edge) c = "O";
          else if (lit > 0.55) c = speck > 0.2 ? "F" : "I";
          else if (lit > 0.12) c = speck > 0.35 ? "F" : speck < -0.4 ? "G" : "I";
          else c = speck > 0.2 ? "G" : "T";
        } else if (isTip) {
          c = lit > 0.25 ? "J" : "H";
        } else {
          // Subtle lengthwise wood-shell ribs running apex -> base
          const rib = Math.sin(az * 16.0);
          const shade = lit + rib * 0.08;
          if (shade > 0.78) c = "Y";
          else if (shade > 0.56) c = "T";
          else if (shade > 0.26) c = "O";
          else if (shade > -0.04) c = "J";
          else if (shade > -0.34) c = "H";
          else c = "d";
        }
        ink[py * size + px] = c;
      }
    }

    // 1px dark chromatic outline
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return hazelnut_iso;
},
function(){
const guava_iso = (() => {
  // グアバ　12fps・42コマ
  const size = 80;
  const N = 42;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#321528", V: "#124135", N: "#43822f", U: "#8db925", L: "#cced74",
    H: "#8e3920", T: "#f59330", I: "#ffcf78", F: "#fff2c8",
    r: "#d73c63", R: "#f75d6f", o: "#ec5632", p: "#f992a0", P: "#ffa687",
    u: "#ffced5", W: "#fffefa"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function put(c, x, y, z) {
    const xi = x | 0, yi = y | 0;
    if (xi < 3 || xi >= size - 3 || yi < 3 || yi >= size - 3) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Deterministic seed positions inside pink core
  const seeds = [];
  for (let i = 0; i < 18; i++) {
    const a = i * 2.39996;
    const r = Math.sqrt((i + 0.6) / 18) * 0.86;
    seeds.push([Math.cos(a) * r, Math.sin(a) * r]);
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const gloss = pulse(t, 4, 19, 21, 36);

    const cx = 40, cy = 36;
    const rx = 28.5, ry = 19.5; // tilted elliptical cut face in iso view

    // 1. Thick rounded green outer rind hemisphere underneath the cut face
    for (let y = cy; y <= 67; y++) {
      const v = (y - cy) / 31;
      for (let x = cx - 30; x <= cx + 30; x++) {
        const u = (x - cx) / rx;
        const bodyH = Math.sqrt(Math.max(0, 1 - u * u)) * 28.0;
        const bottomEdge = cy + 6 + bodyH * 0.84;
        if (y > bottomEdge || Math.abs(u) > 1.0) continue;
        // Slight bump for blossom end on lower-left/front
        const lit = -u * 0.55 - v * 0.45 + 0.35;
        let c = lit > 0.35 ? "U" : lit > -0.1 ? "N" : "V";
        if (lit > 0.65) c = "L";
        if (y > bottomEdge - 2.2) c = "V";
        put(c, x, y, -2 + y * 0.05);
      }
    }

    // Tiny woody blossom calyx tuft at lower-right/front skin curve
    for (let k = 0; k < 3; k++) {
      const bx = 46 + (k - 1) * 3, by = 60 - Math.abs(k - 1);
      put("H", bx, by, 5);
      put("T", bx, by - 1, 5.1);
      put("H", bx + 1, by + 1, 4.9);
      put("H", bx - 1, by + 1, 4.9);
    }

    // 2. Flat tilted quarter-view cut face: green skin edge -> cream ring -> deep coral pink core
    for (let y = cy - Math.ceil(ry) - 2; y <= cy + Math.ceil(ry) + 2; y++) {
      for (let x = cx - Math.ceil(rx) - 2; x <= cx + Math.ceil(rx) + 2; x++) {
        const nx = (x - cx) / rx;
        const ny = (y - cy) / ry;
        const d2 = nx * nx + ny * ny;
        if (d2 > 1.0) continue;
        const d = Math.sqrt(d2);
        let c;
        if (d > 0.91) {
          c = ny < -0.1 || nx < -0.2 ? "L" : nx > 0.45 ? "N" : "U";
        } else if (d > 0.78) {
          c = nx > 0.45 && ny > 0.15 ? "I" : "F";
        } else if (d > 0.56) {
          c = d > 0.70 ? "u" : (ny > 0.45 || nx > 0.45 ? "R" : "p");
        } else {
          // Deep juicy pink seed cavity core
          c = (nx + ny > 0.25) ? "r" : (nx + ny < -0.25 ? "P" : "R");
        }
        put(c, x, y, 8 + ny * 0.3);
      }
    }

    // 3. Plump yellow-white granular seeds clustered inside pink pulp
    for (let i = 0; i < seeds.length; i++) {
      const [su, sv] = seeds[i];
      const sx = Math.round(cx + su * rx * 0.49);
      const sy = Math.round(cy + sv * ry * 0.49);
      put("F", sx, sy, 9.2);
      put("I", sx + 1, sy, 9.1);
      put("o", sx, sy + 1, 9.0);
    }

    // 4. Expanding wet glossy highlight across pink center
    const gx = Math.round(gloss * 5.2);
    if (gx > 0) {
      for (let i = 0; i < gx; i++) {
        put("u", cx - 5 - i, cy - 1 - Math.floor(i * 0.45), 9.6);
        put("u", cx + 2 + i, cy + 3 + Math.floor(i * 0.45), 9.6);
      }
      put("W", cx - 5 - Math.floor(gx * 0.5), cy - 1 - Math.floor(gx * 0.2), 9.8);
      put("W", cx + 2 + Math.floor(gx * 0.4), cy + 2 + Math.floor(gx * 0.2), 9.8);
    } else {
      put("W", cx - 6, cy - 2, 9.5);
      put("W", cx - 5, cy - 2, 9.5);
    }

    // 1px dark chromatic outline
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return guava_iso;
},
function(){
const datefruit_iso = (() => {
  // デーツ　12fps・44コマ
  const size = 80;
  const N = 44;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#321528", D: "#532637", j: "#47202a", H: "#7b2f26",
    J: "#9f411d", O: "#d36723", T: "#f59330", I: "#ffcf78",
    F: "#fff2c8"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);

  return function(frame = 0) {
    ink.fill("");
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const sheenU = t < 30 ? (t / 29) * 1.4 - 0.7 : -2.0;

    // Larger plump glossy amber date angled diagonally in 2:1 quarter-view (~78% occ)
    const cx = 40, cy = 41;
    const ang = -0.66;
    const cA = Math.cos(ang), sA = Math.sin(ang);
    const halfL = 33.5, maxR = 19.5;

    for (let py = 4; py < size - 4; py++) {
      for (let px = 4; px < size - 4; px++) {
        const dx = px - cx, dy = py - cy;
        const lx = dx * cA + dy * sA;
        const ly = -dx * sA + dy * cA;
        const u = lx / halfL;
        if (Math.abs(u) > 1.0) continue;
        const rLocal = maxR * Math.pow(Math.max(0.01, 1 - Math.pow(Math.abs(u), 2.35)), 0.48);
        const v = ly / rLocal;
        if (Math.abs(v) > 1.0) continue;

        const nz = Math.sqrt(Math.max(0, 1 - v * v));
        const az = Math.atan2(v, nz);
        // Deep natural lengthwise amber date wrinkles ("深い縦じわ")
        const w1 = Math.sin(az * 6.5 + Math.sin(u * 4.0) * 0.7);
        const w2 = Math.cos(az * 12.0 - u * 2.5) * 0.3;
        const wrinkle = w1 + w2;
        const lit = -(v + wrinkle * 0.16) * 0.56 + nz * 0.66 - u * 0.14;

        let c;
        if (u > 0.81 && Math.abs(v) < 0.44) {
          c = u > 0.90 ? "j" : (v < -0.05 ? "I" : "T");
        } else if (wrinkle < -0.78) {
          c = lit > 0.15 ? "H" : "D";
        } else if (lit > 0.76) {
          c = "I";
        } else if (lit > 0.48) {
          c = wrinkle < -0.35 ? "O" : "T";
        } else if (lit > 0.20) {
          c = wrinkle < -0.40 ? "J" : "O";
        } else if (lit > -0.10) {
          c = wrinkle < -0.45 ? "H" : "J";
        } else if (lit > -0.40) {
          c = wrinkle < -0.45 ? "D" : "H";
        } else {
          c = "D";
        }

        if (Math.abs(u - sheenU) < 0.14 && Math.abs(v + 0.25 - Math.sin(u * 3) * 0.08) < 0.20 && wrinkle > -0.25) {
          c = (Math.abs(u - sheenU) < 0.065 && Math.abs(v + 0.25) < 0.11) ? "F" : "I";
        }
        ink[py * size + px] = c;
      }
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return datefruit_iso;
},
function(){
const ginkgonut_iso = (() => {
  // ぎんなん　12fps・44コマ
  const size = 80;
  const N = 44;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#321528", j: "#6b3828", H: "#9c6842", J: "#bd8547",
    T: "#ebb875", I: "#ffe0a0", F: "#fff2c8", W: "#fffefa",
    V: "#16462b", N: "#298541", U: "#96b52e", L: "#d3e547", Y: "#f4ff9c"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function put(c, x, y, z) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || xi >= size - 3 || yi < 3 || yi >= size - 3) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const split = pulse(t, 4, 16, 22, 38);

    const cx = 40, cy = 41, ang = -0.34;
    const cA = Math.cos(ang), sA = Math.sin(ang);

    // 1. Larger juicy glossy yellow-green ginkgo kernel visible inside crack
    for (let y = -19; y <= 19; y += 0.5) {
      for (let x = -23; x <= 23; x += 0.5) {
        const lx = x / 19.5, ly = y / 16.5;
        const r2 = lx * lx + ly * ly;
        if (r2 > 1.0) continue;
        const nz = Math.sqrt(Math.max(0, 1 - r2));
        const lit = -lx * 0.45 - ly * 0.55 + nz * 0.65;
        let c = lit > 0.72 ? "Y" : lit > 0.34 ? "L" : lit > -0.04 ? "U" : lit > -0.35 ? "N" : "V";
        if (lx > -0.45 && lx < -0.05 && ly > -0.52 && ly < -0.10) c = "W";
        put(c, cx + x * cA - y * sA, cy + x * sA + y * cA, 2.0 + nz * 2.0);
      }
    }

    // 2. Smooth dense inverse-mapped milky-ivory shell halves with raised ridges & zero rim speckles
    const gap = 3.8 + split * 4.8;
    for (const side of [-1, 1]) {
      const hingeOff = side * gap;
      const shellTilt = ang + side * (0.05 + split * 0.19);
      const cS = Math.cos(shellTilt), sS = Math.sin(shellTilt);
      for (let py = 6; py < size - 6; py++) {
        for (let px = 6; px < size - 6; px++) {
          const dx = px - cx, dy = py - cy;
          const lx = dx * cS + dy * sS;
          const ly = -dx * sS + dy * cS - hingeOff;
          if (side * ly < 0) continue;
          const u = lx / 28.5;
          if (Math.abs(u) > 1.0) continue;
          const baseR = 20.5 * Math.pow(Math.max(0.01, 1 - u * u), 0.56);
          const v = Math.abs(ly) / Math.max(0.5, baseR);
          if (v > 1.0) continue;

          const nz = Math.sqrt(Math.max(0, 1 - u * u * 0.6 - v * v * 0.7));
          const isCrack = Math.abs(ly) < 2.1;
          const onRidge = Math.abs(v - 0.52) < 0.14 && Math.abs(u) < 0.90;
          let c;
          if (isCrack) c = Math.abs(ly) < 0.95 ? "j" : (side < 0 ? "H" : "J");
          else if (onRidge) c = side < 0 ? "W" : "T";
          else if (side < 0) c = (-u * 0.3 + nz * 0.6) > 0.44 ? "W" : "F";
          else c = (-u * 0.3 - v * 0.5 + nz * 0.55) > 0.25 ? "I" : v > 0.74 ? "J" : "T";
          put(c, px, py, 3.6 + nz * 1.8 - (isCrack ? 0.3 : 0));
        }
      }
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return ginkgonut_iso;
},
function(){
const misopaste_iso = (() => {
  // みそ　12fps・44コマ
  const size = 80;
  const N = 44;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#281524", D: "#4c2935", s: "#5a6486", S: "#818db3", A: "#b0bad8",
    w: "#5d2e1e", W: "#7e3823", J: "#9e411e", O: "#c75f1e",
    T: "#ec942d", I: "#ffd588", F: "#ffefc0", d: "#471f18"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);

  function put(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 3 && xi < size - 3 && yi >= 3 && yi < size - 3) ink[yi * size + xi] = c;
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ink.fill("");
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const gleam = pulse(t, 2, 16, 20, 38);

    const cx = 40, rimY = 34, botY = 58;
    const rx = 28.5, botRx = 25.5, aspect = 0.44;

    // 1. Low round cedar wooden miso tub exterior
    for (let y = rimY; y <= botY + 12; y++) {
      const q = Math.max(0, Math.min(1, (y - rimY) / (botY - rimY)));
      const r = rx + (botRx - rx) * q, ry = r * aspect;
      for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
        const u = (x - cx) / r;
        const botCurve = botY + Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        const topCurve = rimY + Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        if (y > botCurve || y < topCurve - 0.5) continue;
        const relY = y - topCurve;
        const inBand = (relY > 9 && relY < 13.5) || (relY > 19.5 && relY < 22.5);
        const isSeam = Math.abs(Math.sin(Math.asin(Math.max(-1, Math.min(1, u))) * 7.5)) > 0.96;
        let c = inBand ? (relY > 12.2 && relY < 13.5 ? "D" : u < -0.35 ? "A" : u > 0.45 ? "s" : "S") :
                isSeam ? "D" : u < -0.5 ? "O" : u < -0.05 ? "J" : u < 0.48 ? "W" : "w";
        if (y > botCurve - 1.5) c = "D";
        put(c, x, y);
      }
    }

    // 2. Thick wooden rim ring
    for (let a = 0; a < Math.PI * 2; a += 0.025) {
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let dr = -2.2; dr <= 1.2; dr += 0.8) {
        put(sa < -0.2 ? "J" : ca < -0.25 ? "T" : ca > 0.45 ? "W" : "O", cx + ca * (rx + dr), rimY + sa * (rx + dr) * aspect);
      }
    }

    // 3. Mounded red-brown miso dome with organic curved spatula scoop groove & warm amber sheen
    const mRx = rx - 2.6, mRy = mRx * aspect;
    const gleamU = -0.45 + gleam * 0.90;
    for (let y = rimY - 19; y <= Math.ceil(rimY + mRy); y++) {
      for (let x = Math.ceil(cx - mRx); x <= Math.floor(cx + mRx); x++) {
        const nx = (x - cx) / mRx;
        const domeTop = rimY - 16.5 * Math.sqrt(Math.max(0, 1 - nx * nx * 0.96));
        const frontRim = rimY + Math.sqrt(Math.max(0, 1 - nx * nx)) * mRy;
        if (y > frontRim || y < domeTop) continue;
        const v = (y - domeTop) / Math.max(1, frontRim - domeTop);

        // Smooth curved crescent scoop trough across center top (not a blocky rectangle!)
        const scoopDist = Math.hypot((nx * 0.82), ((v - 0.50 + nx * nx * 0.25) * 1.9));
        const bean = Math.sin(x * 1.45 + Math.cos(y * 1.2)) * Math.cos(y * 1.65 - x * 0.5);
        let c;
        if (scoopDist < 0.46) {
          c = scoopDist < 0.24 ? "d" : "w";
          const gx = Math.abs(nx - gleamU);
          if (gx < 0.26 && scoopDist < 0.36) c = gx < 0.10 ? "I" : "T";
          if (gleam > 0.45 && gx < 0.08 && Math.abs(v - 0.47) < 0.06) c = "F";
        } else if (nx > 0.48 || v > 0.85) {
          c = bean > 0.48 ? "J" : "w";
        } else if (nx < -0.25 && v < 0.52) {
          c = bean > 0.45 ? "T" : "O";
        } else {
          c = bean > 0.58 ? "O" : bean < -0.5 ? "W" : "J";
        }
        if (scoopDist >= 0.46 && scoopDist < 0.54 && v < 0.52) c = "O";
        if (scoopDist >= 0.54 && bean > 0.85 && nx < 0.5) c = "T";
        put(c, x, y);
      }
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return misopaste_iso;
},
function(){
const pickledradish_iso = (() => {
  // たくあん　12fps・36コマ
  const size = 80;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#321528", d: "#8c3d15", J: "#b2501e", O: "#ed9908",
    T: "#f59330", G: "#ffcc19", Y: "#ffe647", I: "#fff589",
    F: "#fff2c8"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function put(c, x, y, z) {
    const xi = x | 0, yi = y | 0;
    if (xi < 3 || xi >= size - 3 || yi < 3 || yi >= size - 3) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const spring = pulse(t, 4, 13, 15, 21) - 0.55 * pulse(t, 21, 24, 25, 32);

    // Thick half-moon takuan slice lying angled in 2:1 quarter-view
    const cx = 41, cy = 36;
    const rx = 28.5, ry = 17.5;
    const thick = 14;
    const ang = -0.22;
    const cA = Math.cos(ang), sA = Math.sin(ang);

    for (let u = -1.0; u <= 1.0; u += 0.017) {
      const arcMaxV = Math.sqrt(Math.max(0, 1 - u * u));
      const flexY = (1 - u * u) * spring * 2.2;
      // Scalloped fine wrinkles along outer curved rind
      const rindWave = Math.sin(u * 26.0) * 0.032;
      const outerV = arcMaxV + rindWave;

      // Extruded thick front curved rind wall
      for (let h = thick; h >= 0; h -= 0.7) {
        const lx = u * rx;
        const ly = outerV * ry;
        const wx = cx + lx * cA - ly * sA;
        const wy = cy + lx * sA + ly * cA + h - flexY;
        const wrinkleShade = Math.sin(u * 26.0);
        let c;
        if (h > thick - 2.2) c = u > 0.2 ? "d" : "J";
        else if (u > 0.42) c = wrinkleShade > 0.35 ? "O" : "J";
        else if (wrinkleShade > 0.4) c = "G";
        else if (wrinkleShade < -0.45) c = "O";
        else c = "T";
        put(c, Math.round(wx), Math.round(wy), ly * 0.6 + (thick - h) * 0.05);
      }

      // Top bright translucent fibrous cut face (flat half-moon)
      for (let v = 0; v <= outerV; v += 0.032) {
        const lx = u * rx;
        const ly = v * ry;
        const wx = cx + lx * cA - ly * sA;
        const wy = cy + lx * sA + ly * cA - flexY;
        const rad = Math.hypot(u, v);
        const spokeAng = Math.atan2(v, u);
        const fiber = Math.sin(spokeAng * 22.0);
        let c;
        if (v > outerV - 0.09) {
          c = u > 0.4 ? "O" : "G";
        } else if (rad < 0.38 && u < 0.2) {
          c = "F";
        } else if (fiber > 0.55 && rad > 0.24 && rad < 0.90) {
          c = u < 0.25 ? "I" : "Y";
        } else if (fiber < -0.65 && rad > 0.3) {
          c = "G";
        } else if (u < -0.25 && v < 0.55) {
          c = "I";
        } else {
          c = "Y";
        }
        put(c, Math.round(wx), Math.round(wy), ly * 0.6 + 2.0);
      }

      // Straight back cut vertical edge (subtle side lip)
      const lx0 = u * rx;
      const wx0 = cx + lx0 * cA;
      const wy0 = cy + lx0 * sA - flexY;
      put("F", Math.round(wx0), Math.round(wy0), 2.5);
    }

    // 1px dark chromatic outline
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pickledradish_iso;
}
]);
