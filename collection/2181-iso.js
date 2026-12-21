window.pixelBatch("2181-iso",[
function(){
const lotusleaf_iso = (() => {
  // ハスの葉　12fps・48コマ
  const size = 82;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#0f2420", u: "#12422e", v: "#166238", s: "#228a44",
    M: "#36b24c", L: "#5ed458", H: "#94ee72", W: "#c6fa98",
    n: "#4c6e32", N: "#749844"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const mask = new Uint8Array(size * size);
  const ink = new Array(size * size);

  return function(frame = 0) {
    mask.fill(0);
    ink.fill("");
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    const cx = 41, cy = 38.5;
    const rxBase = 32.0, ryBase = 19.5; // crisp 2:1 iso aspect tilt
    const veins = 11;

    // 1. Wavy scalloped lotus leaf top mask with subtle outward traveling flex
    for (let y = 6; y <= size - 8; y++) {
      const row = y * size;
      for (let x = 6; x <= size - 7; x++) {
        const dx = (x - cx) / rxBase;
        const dy = (y - cy) / ryBase;
        const r = Math.hypot(dx, dy);
        const ang = Math.atan2(dy, dx);
        const scallop = 0.068 * Math.sin(ang * 9 + 0.4) + 0.032 * Math.cos(ang * 13 - 0.8) + 0.022 * Math.sin(phase - ang * 3.0);
        const maxR = 0.94 + scallop + 0.02 * Math.sin(phase - 3.6) * Math.sin(ang * 5);
        if (r <= maxR) {
          const flex = Math.round(1.3 * Math.sin(phase - r * 4.2) * r);
          const ty = y + flex;
          if (ty >= 5 && ty < size - 6) mask[ty * size + x] = 1;
        }
      }
      void row;
    }

    // 2. Thick curled underside edge lip along front-lower rim for 3D iso volume
    for (let y = 5; y < size - 6; y++) {
      for (let x = 5; x < size - 6; x++) {
        if (!mask[y * size + x] || y <= cy + 2) continue;
        const ang = Math.atan2((y - cy) / ryBase, (x - cx) / rxBase);
        for (let k = 1; k <= 5; k++) {
          const ty = y + k;
          if (ty < size - 4 && !mask[ty * size + x]) {
            ink[ty * size + x] = k <= 2 && Math.sin(ang * 9 + 0.4) > 0.3 ? "s" : k <= 3 ? "v" : "u";
          }
        }
      }
    }

    // 3. Shade top surface with radiating pleated veins & outward ripple
    for (let y = 5; y < size - 5; y++) {
      for (let x = 5; x < size - 5; x++) {
        const i = y * size + x;
        if (!mask[i]) continue;
        const nx = (x - cx) / rxBase;
        const ny = (y - (cy - 1.5)) / ryBase;
        const r = Math.hypot(nx, ny);
        const ang = Math.atan2(ny, nx);

        const wave = Math.sin(phase - r * 5.6);
        const wSlope = Math.cos(phase - r * 5.6);
        const vCoord = ((ang + Math.PI) / TAU) * veins + 0.14 * Math.sin(r * 3.2) + 0.25;
        const vFrac = vCoord - Math.floor(vCoord);
        const vDist = Math.abs(vFrac - 0.5) * 2;
        const vSub = ((ang + Math.PI) / TAU) * (veins * 2) + 0.14 * Math.sin(r * 3.2) + 0.25;
        const subVein = r > 0.52 && Math.abs((vSub - Math.floor(vSub)) - 0.5) * 2 > 0.87 - r * 0.04;

        const sun = -(nx * 0.55 + ny * 0.65);
        const pleat = Math.sin((vFrac - 0.5) * TAU);
        let shade = 0.25 + sun * 0.55 + wSlope * 0.42 * (0.35 + 0.65 * r) + pleat * 0.22;
        if (r < 0.28) shade -= (0.28 - r) * 1.4;
        const isEdge = !mask[i - 1] || !mask[i + 1] || !mask[i - size] || !mask[i + size];
        if (isEdge) shade += ny < 0.15 ? 0.55 : ny > 0.55 ? -0.35 : 0;

        let c = shade < -0.35 ? "v" : shade < 0.05 ? "s" : shade < 0.48 ? "M" : shade < 0.82 ? "L" : "H";
        if (wave > 0.72 && r > 0.22 && r < 0.88 && sun > -0.25) c = "W";
        const mainW = 0.91 - (1 - r) * 0.05;
        if (r > 0.11 && r < 0.91 && vDist > mainW) {
          c = (wave > 0.65 && sun > -0.1) ? "W" : (wave > 0.2 || sun > 0) ? "H" : "L";
        } else if (r > 0.14 && r < 0.84 && vDist > mainW - 0.12) {
          c = c === "W" ? "H" : c === "H" ? "L" : c === "L" ? "M" : c === "M" ? "s" : "v";
        } else if (subVein && r < 0.88) {
          c = (c === "v" || c === "s" || c === "M") ? "L" : c;
        }
        if (r < 0.068) c = "n";
        else if (r < 0.13) c = (ny < 0 && nx < 0.08) ? "N" : r < 0.095 && ny > 0.01 ? "n" : "s";
        if (isEdge && !mask[i - size] && ny < 0.35) c = sun > 0.25 ? "W" : "H";
        ink[i] = c;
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
return lotusleaf_iso;
},
function(){
const eucalyptus_iso = (() => {
  // ユーカリ　12fps・48コマ
  const size = 82;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#1a1a24",
    s: "#522222", S: "#8a3830", r: "#ba5644",
    f: "#2c564e", F: "#488072", M: "#72ae98", L: "#a8dac6", W: "#d6f4e8",
    b: "#446274", B: "#6c92a6", U: "#9cc0d0", H: "#c6e2ee"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function toIso(x, y, z) {
    return [41 + x * 0.94 - y * 0.42, 46 + x * 0.14 + y * 0.36 - z * 0.94];
  }
  function put(c, x, y, z, depth) {
    const [sx, sy] = toIso(x, y, z);
    const xi = Math.round(sx), yi = Math.round(sy);
    if (xi < 3 || xi >= size - 3 || yi < 3 || yi >= size - 3) return;
    const i = yi * size + xi;
    if (depth >= zbuf[i]) { zbuf[i] = depth; ink[i] = c; }
  }

  function stemPt(u, phase) {
    const sway = Math.sin(phase - u * 1.4) * (1.2 + u * u * 3.6);
    return [
      -26 + u * 50 + Math.sin(u * 2.2) * 1.6 + sway * 0.55,
      sway * 0.4,
      -22 + u * 48 + Math.sin(u * 1.8) * 1.2
    ];
  }

  // Round frosted coin leaves angled facing camera-upward (orthogonal to stem) so all pairs read clearly!
  function drawLeaf(ox, oy, oz, angOut, rx, ry, flipCos, depthBase) {
    const isBack = flipCos < 0;
    const wScale = Math.max(0.36, Math.abs(flipCos));
    const cA = Math.cos(angOut), sA = Math.sin(angOut);
    const offDist = ry * 1.05;
    const lcx = ox + cA * offDist;
    const lcz = oz + sA * offDist;

    const steps = 16;
    for (let iu = -steps; iu <= steps; iu++) {
      const u = iu / steps;
      for (let iv = -steps; iv <= steps; iv++) {
        const v = iv / steps;
        const baseNotch = v < -0.55 ? 0.14 * (1 - Math.min(1, Math.abs(u) * 2.2)) : 0;
        if (u * u + v * v > 1.0 - baseNotch) continue;
        // Leaf plane stands mainly in (x, z) perpendicular to viewer with subtle 3D twist
        const lu = u * rx * wScale;
        const lv = v * ry;
        const wx = lcx + lv * cA - lu * sA;
        const wz = lcz + lv * sA + lu * cA;
        const wy = oy + u * 2.6 * (isBack ? -1 : 1) + (1 - Math.abs(flipCos)) * 1.5;

        const isEdge = u * u + v * v > 0.78;
        const onMid = Math.abs(u) < 0.14 && Math.abs(v) < 0.85;
        let c;
        if (!isBack) {
          c = onMid ? "W" : isEdge ? (v > 0 ? "L" : "f") : (u < -0.22 && v > -0.2 ? "W" : v > 0.18 ? "L" : u > 0.4 ? "F" : "M");
        } else {
          c = onMid ? "H" : isEdge ? (v > 0 ? "U" : "b") : (u < -0.2 ? "H" : v > 0.1 ? "U" : "B");
        }
        put(c, wx, wy, wz, depthBase + (isEdge ? -0.1 : 0.2) + wy * 0.2);
      }
    }
    // Crisp dark separator around each round coin leaf
    for (let a = 0; a < TAU; a += 0.22) {
      const u = Math.cos(a), v = Math.sin(a);
      const baseNotch = v < -0.55 ? 0.14 * (1 - Math.min(1, Math.abs(u) * 2.2)) : 0;
      const sc = Math.sqrt(Math.max(0.1, 1 - baseNotch)) * 1.12;
      const lu = u * rx * wScale * sc;
      const lv = v * ry * sc;
      put("K", lcx + lv * cA - lu * sA, oy - 0.5, lcz + lv * sA + lu * cA, depthBase - 0.2);
    }
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;

    // 1. Opposite pairs of round silver-green coin leaves along stem
    const pairs = [
      { u: 0.20, rx: 8.0, ry: 8.6 },
      { u: 0.42, rx: 7.7, ry: 8.2 },
      { u: 0.64, rx: 6.9, ry: 7.4 },
      { u: 0.85, rx: 5.9, ry: 6.4 }
    ];
    for (let p = 0; p < pairs.length; p++) {
      const pr = pairs[p];
      const [sx, sy, sz] = stemPt(pr.u, phase);
      const fL = Math.max(-1, Math.min(1, (0.35 - pr.u * 0.15) + Math.cos(phase - p * 1.15 - 0.35) * (0.58 + pr.u * 0.36)));
      const fR = Math.max(-1, Math.min(1, (0.35 - pr.u * 0.15) + Math.cos(phase - p * 1.15 - 1.25) * (0.58 + pr.u * 0.36)));
      drawLeaf(sx, sy - 0.5, sz, Math.PI * 0.78, pr.rx, pr.ry, fL, 2 + p * 0.4);
      drawLeaf(sx, sy + 0.5, sz, -Math.PI * 0.22, pr.rx, pr.ry, fR, 2.5 + p * 0.4);
    }
    const [tx, ty, tz] = stemPt(0.99, phase);
    const tFlip = Math.cos(phase - 4.2);
    drawLeaf(tx, ty - 0.5, tz, Math.PI * 0.5, 4.4, 4.8, -0.15 + tFlip * 0.9, 5);
    drawLeaf(tx, ty + 0.5, tz, 0.05, 4.4, 4.8, 0.25 + tFlip * 0.85, 5.2);

    // 2. Reddish-brown woody stem drawn prominently across center nodes
    for (let i = 0; i <= 54; i++) {
      const u = i / 54;
      const [sx, sy, sz] = stemPt(u, phase);
      put("r", sx - 1.0, sy + 1.0, sz + 0.5, 10 + u);
      put("S", sx, sy + 1.0, sz, 10.2 + u);
      put("s", sx + 1.0, sy + 1.0, sz - 0.5, 10 + u);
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
return eucalyptus_iso;
},
function(){
const chameleonplant_iso = (() => {
  // ドクダミ　12fps・48コマ
  const size = 82;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#181822",
    r: "#5e202e", R: "#983642", P: "#ce565c",
    g: "#0e3428", G: "#185838", M: "#2c8648", L: "#5cb260",
    w: "#9aacc6", A: "#ccdaec", C: "#eef4fc", W: "#ffffff",
    y: "#a46616", Y: "#e0a81e", O: "#ffdc38", S: "#fff89e"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function toIso(x, y, z) {
    return [41 + x * 0.92 - y * 0.44, 58 + x * 0.16 + y * 0.42 - z * 0.92];
  }
  function put(c, x, y, z, depth) {
    const [sx, sy] = toIso(x, y, z);
    const xi = Math.round(sx), yi = Math.round(sy);
    if (xi < 3 || xi >= size - 3 || yi < 3 || yi >= size - 3) return;
    const i = yi * size + xi;
    if (depth >= zbuf[i]) { zbuf[i] = depth; ink[i] = c; }
  }

  function drawHeartLeaf(ox, oy, oz, yaw, scale, flex) {
    const cY = Math.cos(yaw), sY = Math.sin(yaw);
    for (let u = -1.1; u <= 1.1; u += 0.05) {
      for (let v = -1.1; v <= 1.1; v += 0.05) {
        const hx = u * 1.05;
        const hy = v * 1.05 + 0.12;
        const a = hx * hx + hy * hy - 0.88;
        const val = a * a * a - hx * hx * hy * hy * hy * 1.15;
        if (val > 0) continue;
        const lx = u * 13.5 * scale;
        const ly = -v * 13.5 * scale;
        const lz = -Math.max(0, 0.4 - v) * 2.2 + flex * (0.5 - v * 0.5);
        const wx = ox + lx * cY - ly * sY;
        const wy = oy + lx * sY + ly * cY;
        const edge = val > -0.06;
        const mainV = Math.abs(u) < 0.08 && v > -0.68 && v < 0.55;
        const sideV = Math.abs(Math.abs(u) - (0.36 + 0.16 * Math.sin(-v * 2.2))) < 0.075 && v > -0.5 && v < 0.3;
        let c = edge ? (v < -0.2 ? "r" : "R") : (mainV || sideV) ? "L" : (u < -0.15 && v > 0 ? "M" : v < -0.45 ? "g" : "G");
        put(c, wx, wy, oz + lz, wy * 1.1 + wx * 0.2 + oz * 0.15);
      }
    }
  }

  function drawBract(ox, oy, oz, ang, open) {
    const cA = Math.cos(ang), sA = Math.sin(ang);
    const dist = 6.5 + open * 2.4;
    const len = 12.0 + open * 1.3, wid = 10.2 + open * 0.9;
    for (let u = -1.0; u <= 1.0; u += 0.055) {
      for (let v = -1.0; v <= 1.0; v += 0.055) {
        const wMod = 1 - 0.18 * Math.max(0, -u);
        if (u * u + (v / wMod) * (v / wMod) > 1.0) continue;
        const rad = dist + u * len;
        const across = v * wid;
        const wx = ox + cA * rad - sA * across;
        const wy = oy + sA * rad + cA * across;
        const cup = (u + 1.0) * 1.8 - open * 1.5 - v * v * 1.2;
        const wz = oz + cup;
        const isEdge = u * u + (v / wMod) * (v / wMod) > 0.78;
        let c = u < -0.45 ? "A" : u < -0.15 ? "C" : "W";
        if (isEdge) c = u < 0 ? "w" : "A";
        else if (Math.abs(v) < 0.08 && u > -0.55 && u < 0.65) c = u < 0 ? "A" : "C";
        put(c, wx, wy, wz, wy * 1.1 + wx * 0.2 + wz * 0.5 + 8);
      }
    }
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    const open = 0.5 - 0.5 * Math.cos(phase);
    const leafFlex = Math.sin(phase - 0.6) * 2.2;
    const bob = Math.sin(phase) * 1.0;

    // 1. Reddish woody stem rising cleanly in 3D iso
    for (let i = 0; i <= 36; i++) {
      const u = i / 36;
      const sx = Math.sin(u * 2.2) * 2.0 - u * 1.2;
      const sz = u * 35 + bob * u;
      put("P", sx - 1.1, 0, sz, 2 + u);
      put("R", sx, 0, sz, 2.2 + u);
      put("r", sx + 1.1, 0, sz, 2 + u);
    }

    // 2. Two deep-green heart-shaped leaves with burgundy margins flanking stem
    drawHeartLeaf(-13, 4, 14, -0.55, 1.15, leafFlex);
    drawHeartLeaf(12, -3, 12, 0.65, 1.02, -leafFlex * 0.8);

    // 3. Four rounded pure creamy-white bracts tilted in an isometric cross cup
    const fz = 36 + bob;
    drawBract(0, 0, fz, -Math.PI / 2, open);
    drawBract(0, 0, fz, Math.PI, open);
    drawBract(0, 0, fz, 0, open);
    drawBract(0, 0, fz, Math.PI / 2, open * 0.9);

    // 4. Upright golden-yellow conical flower spike (spadix) rising prominently
    const sH = 12.5 + open * 1.8;
    for (let z = 0; z <= sH; z += 0.65) {
      const u = z / sH;
      const r = 1.6 + Math.sin(u * Math.PI * 0.88) * 2.8;
      for (let a = 0; a < TAU; a += 0.25) {
        const px = Math.cos(a) * r, py = Math.sin(a) * r;
        const bump = ((Math.round(z) + Math.round(px)) & 1) === 0;
        let c = Math.sin(a) < -0.35 ? "y" : px < 0 && u > 0.45 ? "S" : px <= 0 ? (bump ? "S" : "O") : (bump ? "O" : "Y");
        put(c, px, py, fz + 1 + z, py * 1.2 + px * 0.2 + (fz + z) * 0.5 + 16);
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
return chameleonplant_iso;
},
function(){
const foxtailgrass_iso = (() => {
  // エノコログサ　12fps・48コマ
  const size = 82;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#10241a", d: "#164c28", M: "#288034", L: "#4cb23e",
    F: "#7ad44e", B: "#a8ec62", T: "#d6fa94", W: "#f4ffce"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function toIso(x, y, z) {
    return [41 + x * 1.06 - y * 0.48, 67 + x * 0.18 + y * 0.44 - z * 1.06];
  }
  function put(c, x, y, z, depth) {
    const [sx, sy] = toIso(x, y, z);
    const xi = Math.round(sx), yi = Math.round(sy);
    if (xi < 3 || xi >= size - 3 || yi < 3 || yi >= size - 3) return;
    const i = yi * size + xi;
    if (depth >= zbuf[i]) { zbuf[i] = depth; ink[i] = c; }
  }
  function quad(p0, p1, p2, u) {
    const v = 1 - u;
    return [
      v * v * p0[0] + 2 * v * u * p1[0] + u * u * p2[0],
      v * v * p0[1] + 2 * v * u * p1[1] + u * u * p2[1],
      v * v * p0[2] + 2 * v * u * p1[2] + u * u * p2[2]
    ];
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    const swayTip = Math.sin(phase) * 4.8;
    const swayMid = Math.sin(phase - 0.55) * 1.8;
    const hairLag = Math.sin(phase - 1.15);

    const p0 = [-20, 0, -2];
    const p1 = [-22 + swayMid * 0.5, 0, 26];
    const p2 = [-10 + swayMid, swayMid * 0.4, 46];

    // 1. Two long narrow arching grass blades off lower stem (with 3D yaw!)
    const lBase = quad(p0, p1, p2, 0.25);
    const lSw = Math.sin(phase - 0.7) * 2.2;
    for (let i = 0; i <= 38; i++) {
      const u = i / 38;
      const [bx, by, bz] = quad(lBase, [lBase[0] + 12, 8, lBase[2] + 14], [lBase[0] + 30 + lSw, 10, lBase[2] - 2 - lSw * 0.6], u);
      put("d", bx, by, bz - 1, by + bz * 0.05);
      put("M", bx, by, bz, by + bz * 0.05 + 0.1);
      if (u < 0.72) put("L", bx, by, bz + 1, by + bz * 0.05 + 0.2);
    }
    const rBase = quad(p0, p1, p2, 0.45);
    const rSw = Math.sin(phase - 0.9) * 2.4;
    for (let i = 0; i <= 30; i++) {
      const u = i / 30;
      const [bx, by, bz] = quad(rBase, [rBase[0] - 8, -9, rBase[2] + 12], [rBase[0] - 12 + rSw * 0.5, -10, rBase[2] + 24 - rSw * 0.3], u);
      put("d", bx + 0.8, by, bz, by + bz * 0.05);
      put("M", bx, by, bz, by + bz * 0.05 + 0.1);
      if (u < 0.55) put("L", bx - 0.8, by, bz, by + bz * 0.05 + 0.2);
    }

    // 2. Slender curved stem rising into drooping neck
    for (let i = 0; i <= 52; i++) {
      const u = i / 52;
      const [sx, sy, sz] = quad(p0, p1, p2, u);
      put("d", sx + 1, sy, sz, sy + 1);
      put("M", sx, sy, sz, sy + 1.1);
      if (u < 0.75) put("L", sx - 1, sy, sz, sy + 1.2);
    }

    // 3. Fuzzy cylindrical 3D foxtail bristle brush curving rightward
    const h0 = p2;
    const h1 = [5 + swayTip * 0.55, swayTip * 0.35, 52 - swayTip * 0.3];
    const h2 = [21 + swayTip, swayTip * 0.65, 36 - swayTip * 0.8];

    // Outer lagging soft bristles radiating around 3D axis
    for (let i = 0; i <= 18; i++) {
      const u = i / 18;
      const [cx, cy, cz] = quad(h0, h1, h2, u);
      const taper = Math.pow(Math.sin(u * Math.PI * 0.94 + 0.12), 0.55);
      const bLen = (6.8 + ((i * 7) % 3) * 1.1) * taper;
      const lag = Math.sin(phase - 1.0 - u * 1.2) * (1.2 + u * 1.6);
      for (let b = 0; b < 6; b++) {
        const a = (b / 6) * TAU + i * 0.5;
        const dy = Math.cos(a) * bLen;
        const dz = Math.sin(a) * bLen;
        for (let s = 0.45; s <= 1.0; s += 0.14) {
          const px = cx + lag * s * 0.6 + u * s * 1.8;
          const py = cy + dy * s;
          const pz = cz + dz * s + hairLag * u * s * 0.7;
          const c = s > 0.85 && dz > 0 ? "W" : dz > 0 ? "T" : dz < -1.5 ? "F" : "B";
          put(c, px, py, pz, py * 0.8 + pz * 0.1 + 1.5);
        }
      }
    }

    // Plump textured cylindrical inner core
    for (let i = 0; i <= 34; i++) {
      const u = i / 34;
      const [cx, cy, cz] = quad(h0, h1, h2, u);
      const taper = Math.pow(Math.sin(u * Math.PI * 0.94 + 0.12), 0.55);
      const rad = 1.8 + 4.4 * taper;
      for (let a = 0; a < TAU; a += 0.35) {
        const py = cy + Math.cos(a) * rad;
        const pz = cz + Math.sin(a) * rad;
        const grain = (((Math.round(cx) * 3 + Math.round(pz) * 5) ^ (i * 7)) & 3);
        const sa = Math.sin(a);
        let c = sa > 0.45 ? (grain < 2 ? "T" : "B") : sa > 0 ? (grain === 0 ? "B" : "F") : sa > -0.45 ? (grain === 0 ? "F" : "L") : (grain < 2 ? "M" : "L");
        if (sa > 0.7 && Math.sin(phase - u * 4.0) > 0.35) c = "W";
        put(c, cx, py, pz, py * 0.8 + pz * 0.15 + 3.0);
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
return foxtailgrass_iso;
},
function(){
const mapleseed_iso = (() => {
  // カエデの種　12fps・48コマ
  const size = 82;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#2c161c",
    s: "#622a22", S: "#9c4c36", T: "#ce7a52", H: "#f4ba86",
    v: "#983642", w: "#c6565e", M: "#e88284", L: "#fab2ae", W: "#ffded6"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function toIso(x, y, z) {
    return [41 + x * 0.92 - y * 0.44, 54 + x * 0.14 + y * 0.42 - z * 0.92];
  }
  function put(c, x, y, z, depth) {
    const [sx, sy] = toIso(x, y, z);
    const xi = Math.round(sx), yi = Math.round(sy);
    if (xi < 3 || xi >= size - 3 || yi < 3 || yi >= size - 3) return;
    const i = yi * size + xi;
    if (depth >= zbuf[i]) { zbuf[i] = depth; ink[i] = c; }
  }

  function drawWing(bx, by, bz, side, yaw, bright, tilt) {
    const cY = Math.cos(yaw), sY = Math.sin(yaw);
    const cT = Math.cos(tilt), sT = Math.sin(tilt);
    const maxL = 33.0;
    for (let u = 0; u <= maxL; u += 0.65) {
      const f = u / maxL;
      const topE = -2.4 - Math.sin(f * Math.PI * 0.92) * 3.0;
      const botE = 2.0 + Math.pow(Math.sin(f * Math.PI), 0.7) * 9.8 * (0.4 + 0.6 * f);
      for (let v = topE; v <= botE; v += 0.65) {
        const er = (v - topE) / Math.max(0.5, botE - topE);
        const vein = (Math.abs(er - 0.34 - Math.sin(f * 2.2) * 0.04) < 0.055 && f > 0.14 && f < 0.88) ||
                     (Math.abs(er - 0.58 - Math.sin(f * 2.5) * 0.06) < 0.05 && f > 0.24 && f < 0.84) ||
                     (Math.abs(er - 0.80) < 0.05 && f > 0.35 && f < 0.78);
        let c = "M";
        if (er < 0.18 || vein) c = bright > 0 ? "w" : "v";
        else if (bright > 0.2) c = er > 0.65 ? "W" : "L";
        else if (bright < -0.2) c = er > 0.72 ? "M" : "w";
        else c = er > 0.54 ? "L" : "M";
        if (er < 0.09 && bright > 0.05 && f > 0.15 && f < 0.85) c = "M";

        // Spread wing outward & upward in V-angle, rotated around Z by yaw!
        const lx = side * (u * 0.72 + v * 0.42);
        const lz = u * 0.76 - v * 0.52;
        const rx = lx * cT - lz * sT;
        const rz = lx * sT + lz * cT;
        const wx = bx + rx * cY;
        const wy = by + rx * sY;
        put(c, wx, wy, bz + rz, wy * 1.2 + wx * 0.2 + rz * 0.15 + (bright > 0 ? 5 : 0));
      }
    }
  }

  function drawSeed(cx, cy, cz, r, bias) {
    const ri = Math.ceil(r);
    for (let dz = -ri; dz <= ri; dz++) {
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dy, dz / 1.1);
          if (d > r || d < r - 1.35) continue;
          const sun = (-dx * 0.4 + dy * 0.35 + dz * 0.72) / r;
          const c = sun > 0.52 ? "H" : sun > 0.15 ? "T" : sun < -0.35 ? "s" : "S";
          put(c, cx + dx, cy + dy, cz + dz, (cy + dy) * 1.2 + (cx + dx) * 0.2 + dz * 0.15 + bias + 6);
        }
      }
    }
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    const turn = Math.sin(phase);
    const yawL = turn * 0.55 - 0.18;
    const yawR = turn * 0.55 + 0.18;
    const tilt = Math.sin(phase) * 0.14;
    const bobX = Math.sin(phase) * 2.4;
    const bobZ = Math.sin(phase * 2) * 1.8;

    const lX = -6.0 + bobX, lY = turn * 3.5, lZ = 2 + bobZ;
    const rX = 6.0 + bobX, rY = -turn * 3.5, rZ = 2 + bobZ;
    const leftFront = turn >= 0;

    if (leftFront) {
      drawWing(rX, rY, rZ, 1, yawR, -0.35 - 0.35 * turn, tilt);
      drawSeed(rX, rY, rZ, 6.0, -1);
      drawWing(lX, lY, lZ, -1, yawL, 0.42 + 0.35 * turn, tilt);
      drawSeed(lX, lY, lZ, 6.6, 2);
    } else {
      drawWing(lX, lY, lZ, -1, yawL, -0.35 + 0.35 * turn, tilt);
      drawSeed(lX, lY, lZ, 6.0, -1);
      drawWing(rX, rY, rZ, 1, yawR, 0.42 - 0.35 * turn, tilt);
      drawSeed(rX, rY, rZ, 6.6, 2);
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
return mapleseed_iso;
},
function(){
const stunstatus_iso = (() => {
  // 気絶状態　12fps・48コマ
  const size = 80;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#16122a",
    b: "#123076", B: "#205cc6", M: "#4ca2f8", L: "#9ce0ff",
    d: "#88460e", D: "#c67814", Y: "#f4b822", H: "#ffe248", C: "#fffab2", W: "#fffff4"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function put(c, x, y, depth) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || xi >= size - 3 || yi < 3 || yi >= size - 3) return;
    const i = yi * size + xi;
    if (depth >= zbuf[i]) { zbuf[i] = depth; ink[i] = c; }
  }

  function orbitPt(ang, cx, cy, rx, ry, tilt) {
    const lx = Math.cos(ang) * rx, ly = Math.sin(ang) * ry;
    const cT = Math.cos(tilt), sT = Math.sin(tilt);
    return [cx + lx * cT - ly * sT, cy + lx * sT + ly * cT, Math.sin(ang)];
  }

  function drawStar3D(cx, cy, outerR, rot, zDepth, pulse) {
    const innerR = outerR * 0.48;
    const pts = [];
    for (let k = 0; k < 10; k++) {
      const a = rot - Math.PI / 2 + (k * Math.PI) / 5;
      const r = (k % 2 === 0) ? outerR : innerR;
      pts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    const rad = Math.ceil(outerR + 2);
    const w = rad * 2 + 1;
    const mask = new Uint8Array(w * w);
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        let inside = false;
        for (let i = 0, j = 9; i < 10; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > dy) !== (yj > dy)) && (dx < ((xj - xi) * (dy - yi)) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) mask[(dy + rad) * w + (dx + rad)] = 1;
      }
    }
    const baseZ = zDepth * 30 + 10;
    // Extruded 3D thickness down-right (+3px!)
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        if (!mask[(dy + rad) * w + (dx + rad)]) continue;
        for (let k = 1; k <= 3; k++) {
          put(k >= 2 ? "d" : "D", cx + dx + k * 0.6, cy + dy + k, baseZ - 0.5 - k * 0.1);
        }
      }
    }
    // Crisp dark separator behind star over ring
    for (let dy = -rad + 1; dy < rad; dy++) {
      for (let dx = -rad + 1; dx < rad; dx++) {
        const mi = (dy + rad) * w + (dx + rad);
        if (mask[mi]) continue;
        if (mask[mi - 1] || mask[mi + 1] || mask[mi - w] || mask[mi + w]) {
          put("K", cx + dx, cy + dy, baseZ - 0.1);
        }
      }
    }
    // Faceted 3D bright top star face
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const mi = (dy + rad) * w + (dx + rad);
        if (!mask[mi]) continue;
        const relA = ((Math.atan2(dy, dx) - rot + Math.PI / 2) % TAU + TAU) % TAU;
        const wedge = Math.floor((relA / TAU) * 10);
        const sun = -(dx * 0.45 + dy * 0.72) / Math.max(1, outerR) + (wedge % 2 === 0 ? 0.25 : -0.22);
        let c;
        if (zDepth < -0.25) c = sun > 0.35 ? "H" : sun > -0.1 ? "Y" : "D";
        else c = sun > 0.45 ? "C" : sun > 0.08 ? "H" : sun > -0.32 ? "Y" : "D";
        if (zDepth > 0.35 && pulse > 0.4 && Math.hypot(dx, dy) < outerR * 0.30) c = "W";
        put(c, cx + dx, cy + dy, baseZ + 0.5);
      }
    }
    if (zDepth > 0.5 && pulse > 0.55) {
      const gx = Math.round(cx - outerR * 0.25), gy = Math.round(cy - outerR * 0.8);
      put("W", gx, gy, baseZ + 2);
      if (pulse > 0.78) {
        put("C", gx - 1, gy, baseZ + 2); put("C", gx + 1, gy, baseZ + 2);
        put("C", gx, gy - 1, baseZ + 2); put("C", gx, gy + 1, baseZ + 2);
      }
    }
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    const cx = 40, cy = 40, rx = 24.0, ry = 10.2, tilt = -0.24;

    // 1. Thick extruded 3D blue elliptical orbit ring
    for (let i = 0; i < 180; i++) {
      const ang = (i / 180) * TAU;
      const [px, py, z] = orbitPt(ang, cx, cy, rx, ry, tilt);
      const thick = z >= 0 ? 2.5 : 1.7;
      const rI = Math.ceil(thick);
      const baseZ = z * 30;
      for (let dy = -rI; dy <= rI; dy++) {
        for (let dx = -rI; dx <= rI; dx++) {
          if (Math.hypot(dx, dy) > thick) continue;
          const c = z >= 0 ? (dy < -0.5 ? "L" : dy <= 0.6 ? "M" : "B") : (dy < -0.4 ? "B" : "b");
          put(c, px + dx, py + dy, baseZ + 0.2);
          if (z >= 0 && dy >= 0) put("b", px + dx, py + dy + 2, baseZ - 0.5);
        }
      }
    }

    // 2. Three 3D yellow five-pointed stars orbiting smoothly
    for (let i = 0; i < 3; i++) {
      const ang = phase + (i * TAU) / 3 + 0.55;
      const [sx, sy, z] = orbitPt(ang, cx, cy, rx, ry, tilt);
      const outerR = 6.2 + (z + 1) * 2.2;
      const spin = Math.sin(phase * 2 + i * 2.1) * 0.16;
      const pulse = 0.5 + 0.5 * Math.max(0, z);
      drawStar3D(sx, sy, outerR, spin, z, pulse);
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
return stunstatus_iso;
},
function(){
const silencestatus_iso = (() => {
  // 沈黙状態　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#18142a",
    b: "#8a9cba", B: "#c2d0e6", C: "#eaf0fa", W: "#ffffff",
    d: "#2a3252", D: "#4c5884", G: "#8494c0",
    r: "#761424", R: "#c02230", M: "#f23e44", L: "#ff8a80", S: "#ffe0d6"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function toIso(lx, ly, lz) {
    return [43 + lx * 0.94 - lz * 0.78, 39 + ly * 0.94 + lx * 0.16 - lz * 0.44];
  }
  function put(c, x, y, depth) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || xi >= size - 3 || yi < 3 || yi >= size - 3) return;
    const i = yi * size + xi;
    if (depth >= zbuf[i]) { zbuf[i] = depth; ink[i] = c; }
  }
  function inRR(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r;
  }
  function inTri(px, py, ax, ay, bx, by, cx, cy) {
    const d1 = (px - bx) * (ay - by) - (ax - bx) * (py - by);
    const d2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy);
    const d3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay);
    return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
  }
  function smoothStep(x) { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = ((frame % N) + N) % N;

    let slashFrac = 1.0, dotScale = [0.60, 0.60, 0.60], flashPos = -10;
    if (t >= 7 && t < 18) {
      const u = smoothStep((t - 7) / 11);
      slashFrac = 1 - 0.72 * u;
      dotScale = [0.60 + 0.40 * u, 0.60 + 0.40 * u, 0.60 + 0.40 * u];
    } else if (t >= 18 && t < 25) {
      slashFrac = 0.28;
      dotScale = [1 + 0.14 * Math.sin(((t - 18) / 7) * Math.PI), 1 + 0.1 * Math.sin(((t - 19) / 7) * Math.PI), 1];
    } else if (t >= 25 && t < 39) {
      const u = smoothStep((t - 25) / 14);
      slashFrac = 0.28 + 0.72 * u;
      dotScale = [1 - 0.40 * smoothStep((t - 25) / 8), 1 - 0.40 * smoothStep((t - 28) / 8), 1 - 0.40 * smoothStep((t - 31) / 8)];
      flashPos = u;
    } else if (t >= 39) {
      flashPos = 0.5 + (t - 39) * 0.08;
    }

    const inBubble = (lx, ly) => inRR(lx, ly, -24, -18, 24, 14, 9) || inTri(lx, ly, -15, 12, -5, 12, -18, 24);

    // 1. Extruded 3D white speech bubble slab in quarter-view iso
    for (let s = 0; s <= 5; s++) {
      const lz = -7.5 + s * 1.5;
      const isFront = s === 5;
      for (let ly = -19; ly <= 25; ly += 0.90) {
        for (let lx = -25; lx <= 25; lx += 0.90) {
          if (!inBubble(lx, ly)) continue;
          const isEdge = !inBubble(lx - 1.3, ly) || !inBubble(lx + 1.3, ly) || !inBubble(lx, ly - 1.3) || !inBubble(lx, ly + 1.3);
          if (!isFront && !isEdge) continue;
          const [sx, sy] = toIso(lx, ly, lz);
          let c;
          if (!isFront) c = ly < -10 ? "C" : (lx > 10 || ly > 10) ? "b" : "B";
          else c = (lx > 18 && ly > 4) ? "C" : "W";
          put(c, sx, sy, lz * 2.0 + lx * 0.1 - ly * 0.05);
        }
      }
    }

    // 2. Three raised dark-navy ellipsis dots on front bubble face
    const dxs = [-14, 0, 14];
    for (let k = 0; k < 3; k++) {
      const r = 4.6 * dotScale[k];
      for (let dy = -5; dy <= 5; dy += 0.75) {
        for (let dx = -5; dx <= 5; dx += 0.75) {
          if (Math.hypot(dx, dy) > r) continue;
          const [sx, sy] = toIso(dxs[k] + dx, -2 + dy, 0.8);
          const c = (dx < -r * 0.2 && dy < -r * 0.2) ? "G" : (dy > r * 0.35 || dx > r * 0.45) ? "d" : "D";
          put(c, sx, sy, 4.0);
        }
      }
    }

    // 3. Bold floating 3D red diagonal slash bar sealing speech (in front at z=+2..+6!)
    const sx0 = -21, sy0 = -21, sx1 = 21, sy1 = 21;
    const ex = sx0 + (sx1 - sx0) * slashFrac, ey = sy0 + (sy1 - sy0) * slashFrac;
    const vx = ex - sx0, vy = ey - sy0, v2 = Math.max(0.01, vx * vx + vy * vy);
    for (let s = 0; s <= 4; s++) {
      const lz = 2.0 + s * 1.05;
      const isFront = s === 4;
      for (let ly = -25; ly <= 25; ly += 0.90) {
        for (let lx = -25; lx <= 25; lx += 0.90) {
          const u = Math.max(0, Math.min(1, ((lx - sx0) * vx + (ly - sy0) * vy) / v2));
          const px = sx0 + u * vx, py = sy0 + u * vy;
          const d = Math.hypot(lx - px, ly - py);
          if (d > 3.7) continue;
          const [sx, sy] = toIso(lx, ly, lz);
          const pOff = (lx - px) * 0.707 - (ly - py) * 0.707;
          let c;
          if (!isFront) c = pOff > 0.5 ? "R" : "r";
          else {
            c = pOff > 1.6 ? "L" : pOff < -1.7 ? "r" : pOff < -0.5 ? "R" : "M";
            if (flashPos >= 0 && Math.abs(u - flashPos) < 0.16 && pOff >= -0.6) c = pOff > 0.6 ? "S" : "L";
            else if (u < 0.08 && pOff > 0.4) c = "S";
          }
          put(c, sx, sy, 10 + lz * 2);
          if (isFront && d > 3.0) put("K", sx, sy, 9.5);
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
return silencestatus_iso;
},
function(){
const confusionstatus_iso = (() => {
  // 混乱状態　12fps・48コマ
  const size = 80;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#160c26", d: "#361860", D: "#5c2aa0", M: "#8844d6",
    L: "#b072f2", B: "#7ea2ff", C: "#c2daff", W: "#f4f8ff"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function toIso(lx, ly, lz) {
    return [42 + lx * 0.96 - lz * 0.78, 40 + ly * 0.92 + lx * 0.14 - lz * 0.42];
  }
  function put(c, x, y, depth) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || xi >= size - 3 || yi < 3 || yi >= size - 3) return;
    const i = yi * size + xi;
    if (depth >= zbuf[i]) { zbuf[i] = depth; ink[i] = c; }
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    const rockAng = Math.sin(phase) * 0.48;
    const breathe = 1.0 + Math.sin(phase * 2) * 0.04;
    const sheenU = ((t / N) * 1.35) % 1.0;

    const maxR = 25.5 * breathe;
    const turns = 2.45;
    const samples = 240;

    // Thick extruded 3D purple spiral ribbon coiled on an angled quarter-view plane
    for (let i = 0; i <= samples; i++) {
      const u = i / samples;
      const r = maxR * (1 - u) + 2.5 * u;
      const ang = -0.35 + rockAng + u * turns * TAU;
      const lx0 = Math.cos(ang) * r;
      const ly0 = Math.sin(ang) * r;
      const tubeR = 3.8 * (1 - 0.34 * Math.pow(u, 2.2));
      const rI = Math.ceil(tubeR);

      let dS = Math.abs(u - sheenU);
      dS = Math.min(dS, 1 - dS);

      for (let dz = -5.5; dz <= 1.2; dz += 1.65) {
        const isFront = dz > -0.4;
        for (let dy = -rI; dy <= rI; dy++) {
          for (let dx = -rI; dx <= rI; dx++) {
            const d = Math.hypot(dx, dy);
            if (d > tubeR) continue;
            const nLit = -(dx * 0.45 + dy * 0.72) / Math.max(1, tubeR);
            const [sx, sy] = toIso(lx0 + dx, ly0 + dy, dz + (isFront ? (1 - d / tubeR) * 1.4 : 0));
            let c;
            if (!isFront) c = nLit > 0 ? "D" : "d";
            else {
              c = nLit > 0.45 ? "L" : nLit < -0.45 ? "d" : nLit < -0.1 ? "D" : "M";
              if (dS < 0.14 && nLit > -0.25) c = (dS < 0.055 && nLit > 0.18) ? "W" : (dS < 0.10 && nLit > 0) ? "C" : "B";
              else if (u > 0.88 && nLit > 0.15) c = "B";
            }
            put(c, sx, sy, dz * 1.8 + u * 2.0 + (isFront ? (1 - d / tubeR) * 0.6 : 0));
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
return confusionstatus_iso;
},
function(){
const flee_iso = (() => {
  // 逃走　12fps・24コマ
  const size = 80;
  const N = 24;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#121c38", d: "#92aed6", D: "#c2d8f2", M: "#e8f2fc", W: "#ffffff",
    c: "#1a6cba", C: "#44c0fc", G: "#b6f2ff"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function toIso(x, y, z) {
    return [43 + x * 0.92 - y * 0.42, 48 + x * 0.14 + y * 0.36 - z * 0.92];
  }
  function put(c, x, y, z, depth) {
    const [sx, sy] = toIso(x, y, z);
    const xi = Math.round(sx), yi = Math.round(sy);
    if (xi < 3 || xi >= size - 3 || yi < 3 || yi >= size - 3) return;
    const i = yi * size + xi;
    if (depth >= zbuf[i]) { zbuf[i] = depth; ink[i] = c; }
  }
  function cap3d(x0, y0, z0, x1, y1, z1, r0, r1, isBack, dBias = 0) {
    const len = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const steps = Math.max(6, Math.ceil(len * 1.1));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const cx = x0 + (x1 - x0) * u, cy = y0 + (y1 - y0) * u, cz = z0 + (z1 - z0) * u;
      const r = r0 + (r1 - r0) * u, ri = Math.ceil(r);
      for (let dz = -ri; dz <= ri; dz++) {
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            const d2 = dx * dx + dy * dy + dz * dz;
            if (d2 > r * r || (r > 1.5 && d2 < (r - 1.3) * (r - 1.3))) continue;
            const c = isBack ? (dz < -0.3 ? "d" : "D") : (dz > 0.35 * r ? "W" : dz < -0.35 * r ? "D" : "M");
            put(c, cx + dx, cy + dy, cz + dz, (cy + dy) * 1.2 + (cx + dx) * 0.2 + (cz + dz) * 0.1 + dBias);
          }
        }
      }
      if (!isBack && dBias >= 4) {
        put("K", cx - r * 0.85, cy, cz - r * 0.45, cy * 1.2 + cx * 0.2 + dBias - 0.15);
        put("K", cx + r * 0.85, cy, cz - r * 0.45, cy * 1.2 + cx * 0.2 + dBias - 0.15);
      }
    }
  }
  function solveLimb(hx, hy, hz, ang, isLeg, isBack) {
    const s = Math.sin(ang), c = Math.cos(ang);
    if (isLeg) {
      const kx = hx + s * 11.5 + 2.5, kz = hz - 10.0 + Math.max(0, s) * 2.5;
      const fx = kx + (s > 0 ? 3.0 + s * 3.5 : -10 + c * 1.5);
      const fz = kz - 11.0 + (s > 0 ? Math.max(0, s * 2.0) : -s * 9.0);
      cap3d(hx, hy, hz, kx, hy, kz, 3.8, 3.0, isBack, isBack ? -2 : 4);
      cap3d(kx, hy, kz, fx, hy, fz, 2.9, 2.2, isBack, isBack ? -2 : 4);
      cap3d(fx, hy, fz, fx + 3.5, hy, fz, 2.2, 1.5, isBack, isBack ? -2 : 4);
    } else {
      const ex = hx + s * 8.5 - 1.5, ez = hz - 8.0 + Math.abs(s) * 2.2;
      const hx2 = ex + 7.0 + s * 2.5, hz2 = ez + (s > 0 ? 4.8 : -2.2);
      cap3d(hx, hy, hz, ex, hy, ez, 2.8, 2.4, isBack, isBack ? -2 : 5);
      cap3d(ex, hy, ez, hx2, hy, hz2, 2.3, 1.9, isBack, isBack ? -2 : 5);
    }
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU + 1.15;

    // 1. Four beveled 3D cyan speed streaks trailing left
    const lines = [
      [4, 24, 9, 1.4], [12, 15, 10, 1.6], [1, 6, 9, 1.4], [8, -2, 8, 1.2]
    ];
    for (let k = 0; k < 4; k++) {
      const [off, lz, lenBase, th] = lines[k];
      const u = ((t + off) % 12) / 12;
      const xr = -14 - u * 4.5;
      const len = lenBase + Math.sin(u * Math.PI) * 3.5;
      cap3d(xr - len, 0, lz, xr, 0, lz, 0.7, th, false, 0);
      for (let x = xr - len; x <= xr; x += 0.8) {
        const f = (x - (xr - len)) / len;
        put(f > 0.7 && u < 0.45 ? "G" : "C", x, 0, lz + 0.5, 4);
        put("c", x, 0, lz - 0.8, 3.8);
      }
    }

    // 2. Forward-leaning sprinting 3D white humanoid silhouette
    const bob = Math.abs(Math.sin(phase)) * 2.6;
    const hipX = 2.0, hipZ = 5.0 + bob;
    const shX = hipX + 7.5, shZ = hipZ + 14.0;

    // Back arm & back leg
    solveLimb(shX, -4.5, shZ, phase + Math.PI, false, true);
    solveLimb(hipX, -3.5, hipZ, phase + Math.PI, true, true);
    // Torso & head
    cap3d(hipX, 0, hipZ, shX, 0, shZ, 4.6, 5.6, false, 1);
    cap3d(shX + 3.5, 0, shZ + 8.0, shX + 3.5, 0, shZ + 8.0, 5.6, 5.6, false, 2);
    // Front leg & front arm
    solveLimb(hipX, 3.8, hipZ, phase, true, false);
    solveLimb(shX, 4.8, shZ, phase, false, false);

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
return flee_iso;
},
function(){
const extralife_iso = (() => {
  // 残機追加　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#201416",
    g: "#743e10", G: "#b26a16", O: "#e8a822", Y: "#ffda4c", S: "#fff8b8",
    b: "#123e76", B: "#1c66ae", L: "#3692da",
    w: "#9cb6d6", C: "#e0ecf8", W: "#ffffff",
    p: "#0c4a2a", P: "#16863e", M: "#2ec656", H: "#80f284", Q: "#e2ffda"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function put(c, x, y, depth) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || xi >= size - 3 || yi < 3 || yi >= size - 3) return;
    const i = yi * size + xi;
    if (depth >= zbuf[i]) { zbuf[i] = depth; ink[i] = c; }
  }
  function smoothStep(x) { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = ((frame % N) + N) % N;

    // 1. Coin rotates once around vertical Y axis (t=8..28) while holding a crisp quarter-view baseline!
    let spinAng = -0.36; // slight isometric resting angle showing thick gold rim!
    let sheenX = -40;
    if (t >= 8 && t < 28) spinAng = -0.36 + smoothStep((t - 8) / 20) * Math.PI * 2;
    else if (t < 8) sheenX = -20 + t * 6.0;

    const cA = Math.cos(spinAng), sA = Math.sin(spinAng);
    const isFront = cA >= 0;
    const wScale = Math.max(0.10, Math.abs(cA));
    const cx = 37, cy = 38, R = 25.0;
    const rx = R * wScale, ry = R;
    const edgeThick = 6.5 * sA + (isFront ? -2.2 : 2.2);

    // Metallic gold coin rim edge extrusion
    for (let s = 6; s >= 1; s--) {
      const ox = (edgeThick * s) / 6;
      const oy = s * 0.35;
      for (let dy = -26; dy <= 26; dy++) {
        for (let dx = -26; dx <= 26; dx++) {
          if (Math.hypot(dx / rx, dy / ry) > 1.0) continue;
          const c = dy > 10 ? "g" : dy < -10 ? "Y" : (Math.abs(sA) > 0.5 && dy < 0 ? "O" : "G");
          put(c, cx + dx + ox, cy + dy + oy, -s * 0.2);
        }
      }
    }

    // Coin main face
    for (let dy = -26; dy <= 26; dy++) {
      for (let dx = -26; dx <= 26; dx++) {
        const nx = dx / rx, ny = dy / ry;
        const d = Math.hypot(nx, ny);
        if (d > 1.0) continue;
        const sun = -(nx * 0.55 + ny * 0.72);
        const glint = Math.abs(dx + dy * 0.6 - sheenX) < 3.2;
        let c = "O";
        if (d > 0.76) {
          c = sun > 0.35 ? "Y" : sun < -0.35 ? "g" : sun < 0 ? "G" : "O";
          if ((d > 0.89 && d < 0.96 && sun > 0.1) || (glint && sun > -0.2)) c = "S";
        } else if (d > 0.69) {
          c = sun > 0.25 ? "g" : "Y";
        } else if (isFront) {
          c = sun > 0.25 ? "L" : ny < -0.32 ? "b" : "B";
          if (glint && c !== "b") c = "L";
          const lx = nx / 0.68, ly = ny / 0.68;
          const inHead = Math.hypot(lx, ly + 0.28) <= 0.34;
          const inSh = ly >= 0.08 && ly <= 0.88 && Math.hypot(lx / 0.68, (ly - 0.86) / 0.74) <= 1.0;
          if (inHead || inSh) c = (lx > 0.18 || ly > 0.72) ? "w" : sun > 0.08 ? "W" : "C";
        } else {
          c = sun > 0.25 ? "Y" : sun < -0.25 ? "G" : "O";
          if ((Math.abs(nx) < 0.16 && Math.abs(ny) < 0.42) || (Math.abs(ny) < 0.14 && Math.abs(nx) < 0.36)) c = "Y";
        }
        put(c, cx + dx, cy + dy, 2.0);
      }
    }

    // 2. Chunky extruded 3D emerald-green `+` badge at lower-right (bounces after coin spin!)
    let plusY = 55, pSx = 1, pSy = 1, pFlash = 0;
    if (t >= 28 && t < 43) {
      const u = (t - 28) / 15;
      plusY = 55 - Math.sin(u * Math.PI) * 5.8;
      pSx = 1 + 0.10 * Math.sin(u * Math.PI * 2);
      pSy = 1 - 0.10 * Math.sin(u * Math.PI * 2);
      pFlash = Math.sin(u * Math.PI);
    }
    const px0 = 56, halfA = 10.5, halfT = 3.8;
    for (let k = 4; k >= 0; k--) {
      const isFrontP = k === 0;
      for (let dy = -13; dy <= 13; dy++) {
        for (let dx = -13; dx <= 13; dx++) {
          const lx = dx / pSx, ly = dy / pSy;
          if (!((Math.abs(lx) <= halfA && Math.abs(ly) <= halfT) || (Math.abs(ly) <= halfA && Math.abs(lx) <= halfT))) continue;
          const ox = px0 + dx - k * 0.65, oy = plusY + dy + k * 0.9;
          let c;
          if (!isFrontP) c = k >= 2 ? "p" : "P";
          else {
            const isTop = ly < -halfT + 1.2 || (Math.abs(lx) <= halfT && ly < -halfA + 1.2);
            const isLeft = lx < -halfT + 1.2 || (Math.abs(ly) <= halfT && lx < -halfA + 1.2);
            c = isTop || isLeft ? "H" : ly > halfA - 1.5 ? "P" : "M";
            if (pFlash > 0.35) c = (isTop || isLeft || pFlash > 0.72) ? "Q" : "H";
          }
          put(c, ox, oy, 10 - k * 0.4);
          if (k === 4) put("K", ox, oy + 1, 7);
        }
      }
    }
    // Crisp dark separator around front green +
    for (let dy = -13; dy <= 13; dy++) {
      for (let dx = -13; dx <= 13; dx++) {
        const lx = dx / pSx, ly = dy / pSy;
        const hit = (Math.abs(lx) <= halfA && Math.abs(ly) <= halfT) || (Math.abs(ly) <= halfA && Math.abs(lx) <= halfT);
        if (hit) continue;
        const near = (Math.abs((dx - 1) / pSx) <= halfA && Math.abs(ly) <= halfT) ||
                     (Math.abs((dx + 1) / pSx) <= halfA && Math.abs(ly) <= halfT) ||
                     (Math.abs(lx) <= halfA && Math.abs((dy - 1) / pSy) <= halfT) ||
                     (Math.abs(lx) <= halfA && Math.abs((dy + 1) / pSy) <= halfT) ||
                     (Math.abs(ly) <= halfA && Math.abs((dx - 1) / pSx) <= halfT) ||
                     (Math.abs(ly) <= halfA && Math.abs((dx + 1) / pSx) <= halfT);
        if (near) put("K", px0 + dx, plusY + dy, 9.8);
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
return extralife_iso;
}
]);
