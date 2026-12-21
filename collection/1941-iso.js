window.pixelBatch("1941-iso",[
function(){
const scrubbrush_iso = (() => {
  // たわし　12fps・36コマ
  const canvas = document.createElement("canvas");
  const size = 82;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const pal = {
    K: "#281524", B: "#575677", A: "#acbfdf",
    j: "#541f25", H: "#7e3823", J: "#ab4e27",
    O: "#cd702f", T: "#ec9345", G: "#ffbf55", I: "#ffd588"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(pal)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function put(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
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
    const t = frame % 36;
    const rub = Math.sin((t / 36) * Math.PI * 4) * pulse(t, 0, 4, 26, 36);
    const shiftX = rub * 3.8;
    const shiftY = -rub * 1.6;
    const cx = 39 + shiftX, cy = 42 + shiftY;
    const ang = -0.52; // oval brush angled lower-left -> upper-right (2:1 iso!)
    const ca = Math.cos(ang), sa = Math.sin(ang);

    // 1. Small silver wire hanging loop protruding at upper-right end!
    const loopX = cx + ca * 27.5, loopY = cy + sa * 27.5;
    for (let a = -Math.PI * 0.65; a <= Math.PI * 0.65; a += 0.12) {
      const lx = Math.cos(a) * 6.5;
      const ly = Math.sin(a) * 5.2;
      const px = loopX + lx * ca - ly * sa;
      const py = loopY + lx * sa + ly * ca;
      put(px, py, 2, a < 0 ? "A" : "B");
      put(px + 1, py, 2, a < 0 ? "A" : "B");
    }

    // 2. Plump oval stiff brown-fiber turtle brush mound with bristle tufts bending opposite scrub motion!
    const rx = 26.0, ry = 17.5;
    for (let ly = -Math.ceil(ry + 3); ly <= Math.ceil(ry + 3); ly++) {
      for (let lx = -Math.ceil(rx + 3); lx <= Math.ceil(rx + 3); lx++) {
        // Stiff spiky radial bristle rim texture
        const a = Math.atan2(ly / ry, lx / rx);
        const tuftNoise = Math.sin(a * 28) * 0.08 + Math.cos(a * 17) * 0.04;
        const rNorm = Math.hypot(lx / rx, ly / ry);
        const maxR = 1.0 + tuftNoise;
        if (rNorm > maxR) continue;

        const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, rNorm * rNorm)));
        // Outer bristle tips flex opposite rub direction!
        const bristleFlex = rNorm > 0.55 ? (rNorm - 0.55) * 6.5 * (-rub) : 0;
        const wx = cx + lx * ca - ly * sa + bristleFlex;
        const wy = cy + lx * sa + ly * ca + 1.8 * (1 - nz) - bristleFlex * 0.35;

        // Radial palm-fiber bristle lines radiating outward from central pinched spine
        const fiber = Math.sin(a * 24 + rNorm * 6.0);
        const seamDist = Math.abs(ly); // central recessed wire binding cleft running lengthwise!
        let c = "O";
        if (seamDist < 1.8 && Math.abs(lx) < rx * 0.78) {
          c = seamDist < 0.8 ? "j" : "H";
        } else {
          const lit = -0.35 * (lx / rx) - 0.58 * (ly / ry) + 0.65 * nz;
          if (rNorm > 0.86) c = fiber > 0.3 ? (lit > 0.2 ? "T" : "J") : "j";
          else if (lit > 0.68) c = fiber > 0.1 ? "I" : "G";
          else if (lit > 0.36) c = fiber > 0.2 ? "G" : "T";
          else if (lit > -0.05) c = fiber > 0.25 ? "T" : "O";
          else if (lit > -0.42) c = fiber > 0.2 ? "O" : "J";
          else c = "H";
        }
        // Dark twisted wire band hints crossing through center cleft
        if (seamDist < 2.2 && Math.abs(lx) < 12 && Math.abs(lx % 6) < 0.8) c = "B";

        // Slight extruded thick underside shadow skirt
        put(wx + 2.0, wy + 2.5, -1, "j");
        put(wx, wy, 4 + nz * 10, c);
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
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return scrubbrush_iso;
},
function(){
const rubberglove_iso = (() => {
  // ゴム手袋　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 82;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const pal = {
    K: "#281524", W: "#fffefa", H: "#7e3823",
    J: "#c35317", O: "#f88a17", G: "#ffca26", Y: "#ffec72"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(pal)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function put(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function capsule(x0, y0, x1, y1, r, zBase) {
    const len = Math.max(1, Math.hypot(x1 - x0, y1 - y0));
    const ux = (x1 - x0) / len, uy = (y1 - y0) / len;
    const minX = Math.floor(Math.min(x0, x1) - r - 1), maxX = Math.ceil(Math.max(x0, x1) + r + 1);
    const minY = Math.floor(Math.min(y0, y1) - r - 1), maxY = Math.ceil(Math.max(y0, y1) + r + 1);
    for (let y = Math.max(2, minY); y <= Math.min(size - 3, maxY); y++) {
      for (let x = Math.max(2, minX); x <= Math.min(size - 3, maxX); x++) {
        const px = x - x0, py = y - y0;
        const proj = Math.max(0, Math.min(len, px * ux + py * uy));
        const cx = x0 + ux * proj, cy = y0 + uy * proj;
        const d = Math.hypot(x - cx, y - cy);
        if (d > r) continue;
        const nz = Math.sqrt(Math.max(0, 1 - (d / r) * (d / r)));
        const lit = -0.45 * (x - cx) / r - 0.55 * (y - cy) / r + 0.68 * nz;
        let c = "G";
        if (lit > 0.78 && d < r * 0.65) c = "Y";
        else if (lit > 0.42) c = "G";
        else if (lit > -0.05) c = "O";
        else if (lit > -0.38) c = "J";
        else c = "H";
        put(x + 1.5, y + 1.2, zBase - 1, "H");
        put(x, y, zBase + nz * r * 0.7, c);
      }
    }
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 48;

    // 1. Wide flared folded cuff skirt at bottom (2:1 isometric rolled oval opening!)
    const cuffY = 63, cx = 37;
    for (let y = 50; y <= 70; y++) {
      const q = (y - 50) / 20; // 0 wrist -> 1 bottom flared rolled rim
      const rx = 14.5 + q * 5.2;
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const u = (x - cx) / rx;
        const botArc = cuffY + Math.sqrt(Math.max(0, 1 - u * u)) * 6.5;
        if (y > botArc + 1.5) continue;
        const isCuffFold = y > botArc - 5.5;
        let c = "G";
        if (isCuffFold) {
          c = u < -0.4 ? "Y" : u < 0.25 ? "G" : u < 0.7 ? "O" : "J";
          if (y > botArc - 1.5) c = "H";
        } else {
          // Subtle fold crease above rolled cuff
          c = y > botArc - 7.5 ? "J" : (u < -0.35 ? "Y" : u < 0.2 ? "G" : "O");
        }
        put(x, y, 4 + (1 - u * u) * 3, c);
      }
    }

    // 2. Plump sculpted yellow rubber palm body
    capsule(cx - 2, 47, cx + 1, 35, 13.8, 3);
    // Crisp wet rubber sheen across left-front palm
    for (let dy = -6; dy <= 5; dy++) {
      put(cx - 8 + dy * 0.15, 42 + dy, 16, dy < 2 ? "W" : "Y");
      put(cx - 7 + dy * 0.15, 42 + dy, 16, "Y");
    }

    // 3. Four upright fingers curling down sequentially left (pinky) -> right (index)!
    const fSpecs = [
      [cx - 12.0, 34, -0.10, 18.0, 3.8],
      [cx - 5.0,  31, -0.02, 24.5, 4.1],
      [cx + 2.5,  30,  0.04, 26.5, 4.2],
      [cx + 9.5,  32,  0.10, 22.5, 3.9]
    ];
    fSpecs.forEach(([fx, fy, tilt, len, r], i) => {
      const curl = pulse(t, 2 + i * 3, 10 + i * 3, 20 + i * 3, 30 + i * 3);
      const effLen = len * (1 - 0.38 * curl);
      const tx = fx + Math.sin(tilt) * effLen;
      const ty = fy - Math.cos(tilt) * effLen;
      // Dark shadow crease between adjacent fingers
      capsule(fx + 1.0, fy + 1.0, tx + 1.0, ty + 1.0, r + 0.4, 1.5);
      capsule(fx, fy, tx, ty, r, 5.5 + i * 0.2);
      // Shiny droplet-like highlight near fingertip!
      put(tx - 1, ty + 2, 14, "W");
    });

    // 4. Right-opening chunky thumb drawing inward gently
    const tCurl = pulse(t, 10, 21, 25, 41);
    const tAng = 0.85 - 0.30 * tCurl;
    capsule(cx + 10.5, 44, cx + 10.5 + Math.sin(tAng) * 19.5, 44 - Math.cos(tAng) * 19.5, 4.5, 7.0);

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rubberglove_iso;
},
function(){
const featherduster_iso = (() => {
  // はたき　12fps・40コマ
  const canvas = document.createElement("canvas");
  const size = 82;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const pal = {
    K: "#241628", D: "#403048", S: "#818db3", A: "#acbfdf", W: "#fffefa",
    J: "#af5126", O: "#e67926", I: "#ffe1a0", F: "#fff4d0",
    b: "#4132a0", c: "#5d72eb", d: "#8fcaff",
    f: "#502260", g: "#5a35ad", h: "#9e61f0", i: "#edbeff"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(pal)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function put(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  // Feather plume cluster specs relative to collar ferrule (angle offset, length, width, palette ramp)
  const plumes = [
    [-0.98, 25, 6.8, ["f", "g", "h", "i"]],
    [-0.64, 30, 7.6, ["b", "c", "d", "W"]],
    [-0.30, 34, 8.2, ["f", "g", "h", "i"]],
    [ 0.04, 36, 8.4, ["b", "c", "d", "W"]],
    [ 0.36, 33, 7.8, ["f", "g", "h", "i"]],
    [ 0.68, 28, 7.2, ["b", "c", "d", "W"]],
    [ 1.00, 24, 6.6, ["f", "g", "h", "i"]],
    [-0.45, 24, 6.8, ["f", "h", "i", "W"]],
    [ 0.18, 25, 7.2, ["b", "c", "d", "W"]]
  ];

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 40;
    const sweep = Math.sin((t / 40) * Math.PI * 2);
    const trail = Math.sin(((t - 5) / 40) * Math.PI * 2);

    // Pivot handle bottom at lower-left pointing up-right!
    const hx0 = 14, hy0 = 68;
    const baseAng = -0.78 + sweep * 0.12;
    const ux = Math.cos(baseAng), uy = Math.sin(baseAng);
    const nx = -uy, ny = ux;

    // 1. Sleek wooden handle rising from lower-left (s = 0..32)
    for (let s = 0; s <= 32; s += 0.6) {
      const r = s < 4 ? 3.2 : 2.6 + (s / 32) * 0.8;
      for (let d = -r; d <= r; d += 0.6) {
        const px = hx0 + ux * s + nx * d;
        const py = hy0 + uy * s + ny * d;
        const rel = d / r;
        let c = rel < -0.3 ? "F" : rel < 0.25 ? "I" : rel < 0.65 ? "O" : "J";
        if (s < 3 && Math.hypot(s - 1.5, d) < 1.2) c = "K"; // hanging hole!
        put(px, py, 2 + (r - Math.abs(d)) * 0.2, c);
      }
    }

    // 2. Metallic silver binding ferrule collar at (s = 30..36)
    const cx = hx0 + ux * 33, cy = hy0 + uy * 33;
    for (let s = 29; s <= 36; s += 0.6) {
      const r = 4.6;
      for (let d = -r; d <= r; d += 0.6) {
        const px = hx0 + ux * s + nx * d;
        const py = hy0 + uy * s + ny * d;
        const rel = d / r;
        const c = rel < -0.45 ? "W" : rel < 0.1 ? "A" : rel < 0.55 ? "S" : "D";
        put(px, py, 8 + (r - Math.abs(d)) * 0.2, c);
      }
    }

    // 3. Lush fanned bundle of flexible blue-violet feathers flexing smoothly with lag!
    for (let pi = 0; pi < plumes.length; pi++) {
      const [aOff, len, wMax, ramp] = plumes[pi];
      const zLayer = pi >= 7 ? 12 : (pi % 2 === 0 ? 5 : 4);
      const pAng = baseAng + aOff * 0.82;
      const px = Math.cos(pAng), py = Math.sin(pAng);
      const qx = -py, qy = px;

      for (let s = 2; s <= len; s += 0.65) {
        const q = s / len;
        // Feather silhouette swells plumply near tip then rounds softly!
        const w = wMax * Math.sin(Math.pow(q, 0.72) * Math.PI);
        // Trailing lag flex strongest at soft feather tips!
        const bend = trail * 5.8 * q * q;
        const fx = cx + px * s + qx * bend;
        const fy = cy + py * s + qy * bend;
        for (let d = -w; d <= w; d += 0.65) {
          const notch = q > 0.45 && Math.abs(d) > w - 1.2 && Math.floor(s) % 3 === 0;
          if (notch) continue;
          const rel = d / Math.max(0.8, w);
          let c = ramp[1];
          if (Math.abs(d) < 0.9 && q > 0.2 && q < 0.82) c = ramp[2];
          else if (rel < -0.35 && q > 0.4) c = ramp[3];
          else if (rel < 0.15) c = ramp[2];
          else if (rel > 0.62) c = ramp[0];
          put(fx + qx * d, fy + qy * d, zLayer + q * 0.5 + (w - Math.abs(d)) * 0.15, c);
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
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return featherduster_iso;
},
function(){
const laundrynet_iso = (() => {
  // 洗濯ネット　12fps・50コマ
  const canvas = document.createElement("canvas");
  const size = 82;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const pal = {
    K: "#1b1933", D: "#302d4f", B: "#485184", A: "#abc7ea",
    C: "#daefff", W: "#ffffff", m: "#991647", r: "#da3973",
    p: "#ff84a9", u: "#ffced5"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(pal)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function put(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Soft pillowy rectangular mesh pouch angled in 2:1 isometric view!
  const HU = 24.5, HV = 17.5;
  const cx = 41, cy = 43;
  function proj(u, v, z) {
    return [cx + u * 0.90 + v * 0.65, cy + u * 0.25 - v * 0.45 - z, -v + u * 0.1 + z * 0.05];
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 50;
    const open = pulse(t, 4, 18, 22, 42);

    // 1. Puffy rounded rectangular white & sky-blue mesh bag body!
    for (let v = -HV; v <= HV; v += 0.6) {
      for (let u = -HU; u <= HU; u += 0.6) {
        // Soft rounded pillow corners
        const cu = Math.max(0, Math.abs(u) - (HU - 5.2));
        const cv = Math.max(0, Math.abs(v) - (HV - 4.8));
        if (cu * cu + cv * cv > 27.0) continue;

        // Pillowy height dome peaking in middle, tapering smoothly to seams!
        const du = 1 - (u / HU) ** 2;
        const dv = 1 - (v / HV) ** 2;
        const flex = Math.sin((u + v) * 0.18) * open * 1.1;
        const puff = Math.sqrt(Math.max(0.05, du * dv)) * 7.8 + flex;
        const isSeam = Math.abs(u) > HU - 2.2 || Math.abs(v) > HV - 2.2;

        // Crisp sky-blue diagonal woven mesh diamond lattice!
        const mu = Math.round((u + 30) * 0.55);
        const mv = Math.round((v + 30) * 0.55);
        const isHole = ((mu + mv) & 1) === 1 && !isSeam && v < HV - 3.5;

        let c = "W";
        if (isSeam) c = (u + v > 0) ? "A" : "C";
        else if (isHole) c = (u + v > 6) ? "A" : "C";
        else c = (u < -8 && v > -4) ? "W" : (u > 12 ? "C" : "W");

        const [sx, sy, sz] = proj(u, v, puff);
        // Bottom fabric rim thickness!
        if (u > HU - 2.0 || v < -HV + 2.0) {
          for (let z = 0; z < puff; z += 0.9) {
            const [ex, ey, ez] = proj(u, v, z);
            put(ex, ey, ez - 0.3, z < 2 ? "B" : "A");
          }
        }
        put(sx, sy, sz + 0.5, c);
      }
    }

    // 2. Bright pink top edge zipper track running along +v seam (with slight open slit!)
    const zipPullU = 17.5 - open * 28.0;
    for (let u = -HU + 3.5; u <= HU - 3.5; u += 0.55) {
      const gap = (u > zipPullU && u < HU - 5) ? open * 2.1 * Math.sin(Math.PI * (u - zipPullU) / Math.max(1, HU - 5 - zipPullU)) : 0;
      const zBase = 2.0 + Math.sqrt(Math.max(0.05, 1 - (u / HU) ** 2)) * 3.5;
      for (let dv = -2.4 - gap; dv <= 2.4 + gap; dv += 0.55) {
        let c = "r";
        if (Math.abs(dv) < gap) c = "D"; // dark inside slit when unzipped!
        else if (Math.abs(dv) < 0.7 && gap < 0.3) c = (Math.floor(u * 1.4) % 2 === 0 ? "u" : "m"); // zipper teeth!
        else if (dv > 1.2) c = "p";
        else if (dv < -1.2) c = "m";
        const [sx, sy, sz] = proj(u, HV - 1.5 + dv * 0.85, zBase);
        put(sx, sy, sz + 3.0, c);
      }
    }

    // 3. Silver metallic zipper pull tab sliding left -> right
    const [tx, ty, tz] = proj(zipPullU, HV - 1.2, 5.2);
    for (let dy = -2; dy <= 5; dy++) for (let dx = -2; dx <= 3; dx++) {
      const hole = dx >= 0 && dx <= 1 && dy >= 2 && dy <= 3;
      if (hole) continue;
      put(tx + dx, ty + dy, tz + 6.0, dy < 0 ? "W" : dy > 3 ? "D" : "A");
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
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return laundrynet_iso;
},
function(){
const lintroller_iso = (() => {
  // 粘着クリーナー　12fps・44コマ
  const canvas = document.createElement("canvas");
  const size = 82;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const pal = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff",
    M: "#7a1536", E: "#bd1734", R: "#f33743", P: "#ff7f7d"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(pal)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);
  const zbuf = new Float32Array(size * size);

  function put(x, y, z, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  function tube(x0, y0, z0, x1, y1, z1, r, cHi, cMid, cLo) {
    const len = Math.max(1, Math.hypot(x1 - x0, y1 - y0, z1 - z0));
    const steps = Math.ceil(len * 1.4);
    for (let i = 0; i <= steps; i++) {
      const q = i / steps;
      const sx = x0 + (x1 - x0) * q;
      const sy = y0 + (y1 - y0) * q;
      const sz = z0 + (z1 - z0) * q;
      const ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy++) for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy > r * r) continue;
        put(sx + dx, sy + dy, sz + (r - Math.hypot(dx, dy)) * 0.25, dx + dy < -r * 0.35 ? cHi : dx + dy > r * 0.45 ? cLo : cMid);
      }
    }
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 44;
    const roll = Math.sin((t / 44) * Math.PI * 2);
    const shiftX = roll * 3.8;
    const shiftY = -roll * 1.6;
    const spin = roll * 2.2;

    // 1. White sticky roller cylinder angled horizontally in 2:1 iso view!
    // Axis runs from lower-left-front end to upper-right-back end (or left->right slightly tilted)
    const dir = [0.91, 0.30, -0.2];
    const dl = Math.hypot(dir[0], dir[1], dir[2]);
    const ax = dir.map(v => v / dl);
    const u0 = [ax[1], -ax[0], 0];
    const ul = Math.hypot(u0[0], u0[1], u0[2]);
    const e1 = u0.map(v => v / ul);
    const e2 = [
      ax[1] * e1[2] - ax[2] * e1[1],
      ax[2] * e1[0] - ax[0] * e1[2],
      ax[0] * e1[1] - ax[1] * e1[0]
    ];

    const rcx = 43 + shiftX, rcy = 53 + shiftY;
    const halfL = 19.5, rad = 12.2;
    for (let s = -halfL; s <= halfL; s += 0.6) {
      for (let a = 0; a < Math.PI * 2; a += 0.08) {
        const ca = Math.cos(a), sa = Math.sin(a);
        const rx = e1[0] * ca + e2[0] * sa;
        const ry = e1[1] * ca + e2[1] * sa;
        const rz = e1[2] * ca + e2[2] * sa;
        if (rz < -0.25) continue;

        const lit = -0.35 * rx - 0.68 * ry + 0.62 * rz;
        let c = "C";
        if (lit > 0.72) c = "W";
        else if (lit > 0.28) c = "C";
        else if (lit > -0.15) c = "A";
        else c = "S";

        // Rotating perforated sheet tear-line wrapping cleanly around sticky paper!
        const perfPhase = ((a - spin) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
        if (Math.abs(perfPhase - 1.2) < 0.09 && Math.floor(s + 20) % 3 !== 0) {
          c = "S";
        }
        put(rcx + ax[0] * s + rx * rad, rcy + ax[1] * s + ry * rad, 4 + ax[2] * s + rz * rad, c);
      }
    }

    // 2. Visible right open end cap showing hollow cylindrical cardboard core!
    const ex = rcx + ax[0] * halfL, ey = rcy + ax[1] * halfL, ez = 4 + ax[2] * halfL;
    for (let u = -rad; u <= rad; u += 0.55) {
      for (let v = -rad; v <= rad; v += 0.55) {
        const d = Math.hypot(u, v);
        if (d > rad) continue;
        let c = "C";
        if (d < 4.5) c = "D"; // dark hollow tube inside!
        else if (d < 6.4) c = u + v < 0 ? "S" : "B"; // cardboard core edge
        else c = u + v < -2 ? "W" : u + v > 4 ? "A" : "C";
        put(ex + e1[0] * u + e2[0] * v, ey + e1[1] * u + e2[1] * v, ez + e1[2] * u + e2[2] * v + 1.0, c);
      }
    }

    // 3. Bent metallic silver axle wire arm linking LEFT end cap -> upper-left red grip!
    const lx = rcx - ax[0] * halfL, ly = rcy - ax[1] * halfL;
    // Short stub entering roller left side
    tube(lx - 6.5, ly - 2.0, 4, lx + 1.0, ly + 0.5, 4, 2.3, "W", "A", "B");
    // Bent upward arm toward grip neck
    tube(lx - 6.5, ly - 2.0, 4, lx - 6.5, ly - 17.5, 6, 2.3, "W", "A", "B");
    tube(lx - 6.5, ly - 17.5, 6, 36 + shiftX, 31 + shiftY, 7, 2.3, "W", "A", "B");

    // 4. Chunky red ergonomic grip handle extending upper-left!
    tube(36 + shiftX, 31 + shiftY, 8, 16 + shiftX, 16 + shiftY, 10, 5.4, "P", "R", "M");
    for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
      if (Math.hypot(dx, dy) > 4.6) continue;
      const hole = Math.hypot(dx, dy) < 1.6;
      put(16 + shiftX + dx, 16 + shiftY + dy, 12, hole ? "K" : (dx + dy < -1 ? "P" : "E"));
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
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lintroller_iso;
},
function(){
const toiletbrush_iso = (() => {
  // トイレブラシ　12fps・42コマ
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const K=1,B=2,S=3,A=4,C=5,W=6,a=7,b=8,c=9,d=10,n=11;
  const hex = ["","#1b1933","#485184","#778fbf","#abc7ea","#daefff","#ffffff","#15295e","#1552af","#148cef","#4dcfff","#a6f2ff"];
  const abgr = new Uint32Array(hex.length);
  for (let i = 1; i < hex.length; i++) {
    const h = parseInt(hex[i].slice(1), 16);
    abgr[i] = (0xff000000 | (h >> 16) | (h & 0xff00) | ((h & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);

  function pset(x, y, z, col) {
    const xi = (x + 0.5) | 0, yi = (y + 0.5) | 0;
    if (xi < 1 || xi >= size - 1 || yi < 1 || yi >= size - 1) return;
    const p = yi * size + xi;
    if (z >= zbuf[p]) { zbuf[p] = z; ink[p] = col; }
  }

  function pulse(t, t0, t1, t2, t3) {
    return Math.max(0, Math.min(1, (t - t0) / (t1 - t0), (t3 - t) / (t3 - t2)));
  }

  return function(frame = 0) {
    ink.fill(0);
    zbuf.fill(-1e9);
    const t = frame % 42;
    const press = pulse(t, 4, 14, 19, 34);
    const twist = Math.sin(t * Math.PI / 7) * press;
    const cx = 39 + press * 1.4, cy = 41 + press * 1.8;

    const dx = -0.68 - Math.sin(0.09 * twist) * 0.14;
    const dy = 0.22 + Math.cos(0.09 * twist) * 0.05;
    const dz = 0.72 - press * 0.04;
    const dl = Math.hypot(dx, dy, dz);
    const ax = dx / dl, ay = dy / dl, az = dz / dl;
    const u1l = Math.hypot(-ay, ax) || 1;
    const bx = -ay / u1l, by = ax / u1l;
    const vx = -az * by, vy = az * bx, vz = ax * by - ay * bx;

    // 1. Sky-blue slender handle with hook hole paddle
    for (let s = 1; s <= 31; s += 0.65) {
      let r = 2.9;
      if (s < 6.5) r = 3.3 + (6.5 - s) * 0.34;
      if (s > 24.5) r = 3.1 + Math.sin(((s - 24.5) / 6.5) * Math.PI) * 1.5;
      const nA = 16;
      const flat = s > 24 ? 0.65 : 1;
      for (let i = 0; i < nA; i++) {
        const th = (i / nA) * 6.283185;
        const ct = Math.cos(th), st = Math.sin(th);
        if (s > 26.2 && s < 29.6 && Math.hypot(r * ct, (s - 27.9) * 0.9) < 1.35) continue;
        const nx = bx * ct + vx * st, ny = by * ct + vy * st, nz = vz * st;
        const lit = -0.35 * nx + 0.55 * ny + 0.78 * nz;
        const rx = r * ct, ry = r * flat * st;
        const px = ax * s + bx * rx + vx * ry;
        const py = ay * s + by * rx + vy * ry;
        const pz = az * s + vz * ry;
        let col;
        if (s < 5.5 && s > 4.2 && lit > 0.2) col = n;
        else if (s > 29.8 || s < 1.8) col = a;
        else if (lit > 0.62) col = n;
        else if (lit > 0.30) col = d;
        else if (lit > -0.02) col = c;
        else if (lit > -0.36) col = b;
        else col = a;
        pset(cx + px - py, cy + (px + py) * 0.5 - pz, px + py + pz, col);
      }
    }

    // 2. Round handle end cap
    {
      const px = ax * 30.8, py = ay * 30.8, pz = az * 30.8;
      const sx0 = cx + px - py, sy0 = cy + (px + py) * 0.5 - pz, d0 = px + py + pz;
      for (let j = -2; j <= 2; j++) {
        for (let i = -2; i <= 2; i++) {
          const d2 = i * i + j * j;
          if (d2 > 5) continue;
          const lit = -0.35 * i - 0.55 * j;
          pset(sx0 + i, sy0 + j, d0 + 1.5 - d2 * 0.2, lit > 0.4 ? d : lit > -0.3 ? c : b);
        }
      }
    }

    // 3. Fluffy white tufted rounded-long bristle head (solid core + radiating tufts)
    const flare = 1 + 0.14 * press;
    const squash = 1 - 0.11 * press;
    const spin = twist * 1.4;
    for (let u = 0; u <= 1; u += 0.19) {
      const s = -u * 18.5 * squash;
      const rr = (u < 0.72 ? 8.2 + Math.sin(u * Math.PI) * 2.8 : 9.8 * Math.sqrt(Math.max(0.1, 1 - Math.pow((u - 0.72) / 0.30, 2)))) * flare;
      const cx0 = ax * s, cy0 = ay * s, cz0 = az * s;
      const sx0 = cx + cx0 - cy0, sy0 = cy + (cx0 + cy0) * 0.5 - cz0, d0 = cx0 + cy0 + cz0;
      const ri = Math.ceil(rr);
      const r2 = rr * rr;
      for (let j = -ri; j <= ri; j++) {
        for (let i = -ri; i <= ri; i++) {
          const d2 = i * i + j * j;
          if (d2 > r2) continue;
          const nz = Math.sqrt(Math.max(0, r2 - d2)) / rr;
          const nx = i / rr, ny = j / rr;
          const lit = -0.35 * nx - 0.55 * ny + 0.76 * nz;
          const stripe = Math.sin((nx * 4 + ny * 3 + u * 8 + spin) * 2.2);
          let col;
          if (stripe < -0.58) col = lit > 0.1 ? A : S;
          else if (lit > 0.56) col = W;
          else if (lit > 0.20) col = C;
          else if (lit > -0.18) col = A;
          else if (lit > -0.50) col = S;
          else col = B;
          pset(sx0 + i, sy0 + j, d0 + nz * rr * 0.6, col);
        }
      }
    }

    const rings = 9;
    for (let ri = 0; ri < rings; ri++) {
      const u = ri / (rings - 1);
      const s = 1.5 - u * 21.0 * squash;
      const baseR = (u < 0.72 ? 8.8 + Math.sin(u * Math.PI * 1.15) * 4.4 : 11.4 * Math.sqrt(Math.max(0.08, 1 - Math.pow((u - 0.72) / 0.30, 2)))) * flare;
      const tufts = u > 0.85 ? 8 : 12;
      const phaseOff = ri * 0.52 + spin;
      for (let ti = 0; ti < tufts; ti++) {
        const th = (ti / tufts) * 6.283185 + phaseOff;
        const ct = Math.cos(th), st = Math.sin(th);
        const nx = bx * ct + vx * st, ny = by * ct + vy * st, nz = vz * st;
        const len = baseR * (0.91 + 0.14 * ((ri + ti) & 1));
        for (let q = 0.55; q <= 1.0; q += 0.16) {
          const rr = len * q;
          const sOff = s - (u > 0.5 ? (u - 0.5) * 6.0 * q : 0);
          const px = ax * sOff + rr * nx;
          const py = ay * sOff + rr * ny;
          const pz = az * sOff + rr * nz;
          const sx = cx + px - py, sy = cy + (px + py) * 0.5 - pz, dep = px + py + pz;
          const lit = -0.32 * nx + 0.45 * ny + 0.84 * nz + (q - 0.5) * 0.55;
          const col = lit > 0.62 ? W : lit > 0.25 ? C : lit > -0.15 ? A : lit > -0.45 ? S : B;
          pset(sx, sy, dep, col);
          pset(sx + 0.6, sy, dep - 0.05, q > 0.85 && lit > 0.35 ? W : col);
        }
      }
    }

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const p = row + x;
        let col = ink[p];
        if (!col && ((x > 0 && ink[p - 1]) || (x < size - 1 && ink[p + 1]) ||
                     (y > 0 && ink[p - size]) || (y < size - 1 && ink[p + size]))) col = K;
        out[p] = col ? abgr[col] : 0;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toiletbrush_iso;
},
function(){
const doorchain_iso = (() => {
  // ドアチェーン　12fps・48コマ
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const K=1,D=2,B=3,S=4,A=5,C=6,W=7;
  const hex = ["","#201729","#35314e","#505478","#788eb7","#abc4e5","#daeefe","#fffefb"];
  const abgr = new Uint32Array(hex.length);
  for (let i = 1; i < hex.length; i++) {
    const h = parseInt(hex[i].slice(1), 16);
    abgr[i] = (0xff000000 | (h >> 16) | (h & 0xff00) | ((h & 255) << 16)) >>> 0;
  }
  const baseInk = new Uint8Array(size * size);
  const baseZ = new Float32Array(size * size);
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);
  const cx = 42, cy = 38;
  baseZ.fill(-1e9);

  function psetTo(ti, tz, x, y, z, col) {
    const xi = (x + 0.5) | 0, yi = (y + 0.5) | 0;
    if (xi < 1 || xi >= size - 1 || yi < 1 || yi >= size - 1) return;
    const p = yi * size + xi;
    if (z >= tz[p]) { tz[p] = z; ti[p] = col; }
  }
  function bpt(x, y, z, col) {
    psetTo(baseInk, baseZ, cx + x * 0.94 - y * 0.85, cy + x * 0.34 + y * 0.55 - z, y * 1.4 + x * 0.3 + z * 0.15, col);
  }
  function box(x0, x1, y0, y1, z0, z1, topC, leftC, rightC, edgeC) {
    for (let x = x0; x <= x1; x += 0.65)
      for (let y = y0; y <= y1; y += 0.65)
        bpt(x, y, z1, (edgeC && (x < x0 + 0.8 || x > x1 - 0.8 || y < y0 + 0.8 || y > y1 - 0.8)) ? edgeC : topC(x, y));
    for (let x = x0; x <= x1; x += 0.65)
      for (let z = z0; z <= z1; z += 0.65)
        bpt(x, y1, z, (edgeC && (x < x0 + 0.8 || x > x1 - 0.8 || z < z0 + 0.8 || z > z1 - 0.8)) ? edgeC : leftC(x, z));
    for (let y = y0; y <= y1; y += 0.65)
      for (let z = z0; z <= z1; z += 0.65) {
        bpt(x1, y, z, rightC(y, z));
        bpt(x0, y, z, rightC(y, z));
      }
  }
  function rivetTo(ti, tz, x, y, z, r) {
    const sx0 = cx + x * 0.94 - y * 0.85, sy0 = cy + x * 0.34 + y * 0.55 - z, d0 = y * 1.4 + x * 0.3 + z * 0.15;
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++)
      for (let dx = -ri; dx <= ri; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > r * r + 0.2) continue;
        const col = d2 < 1.2 && dx <= 0 && dy <= 0 ? W : dx + dy < 0 ? C : dx + dy > 1.2 ? D : S;
        psetTo(ti, tz, sx0 + dx, sy0 + dy, d0 + 1.2 - d2 * 0.2, col);
      }
  }

  // Pre-render static left plate + right slotted keeper bar into base layer
  box(-31, -15, -2, 3.2, -4, 21, x => x < -22 ? W : C, (x, z) => z > 18 ? W : z < -1 ? B : (Math.abs(x + 23) < 5 && z > 4 && z < 13) ? S : (z > 11 ? C : A), () => B, D);
  box(-28, -18, 3.2, 5.2, 1, 16, () => W, (x, z) => z > 12 ? C : z < 4 ? S : A, () => D, S);
  rivetTo(baseInk, baseZ, -23, 3.6, 18.2, 1.8);
  rivetTo(baseInk, baseZ, -23, 3.6, -1.2, 1.8);
  rivetTo(baseInk, baseZ, -23, 5.4, 8.8, 3.0);

  box(-9, 34, -2, 3.4, 12, 18, x => x < 10 ? W : C, (x, z) => z > 15.5 ? W : x < 8 ? C : A, () => B, D);
  box(-9, 34, -2, 3.4, 0, 6.2, () => A, (x, z) => z < 2 ? B : x < 4 ? A : S, () => B, D);
  box(-9, -3.5, -2, 3.4, 5.8, 12.4, () => C, () => A, () => D, D);
  box(25, 34, -2, 3.4, 5.8, 12.4, () => C, (x, z) => x > 28 && z > 8 ? A : S, () => B, D);
  // Solid dark slot backing
  for (let x = -4.2; x <= 25.8; x += 0.65)
    for (let z = 5.4; z <= 12.6; z += 0.65) bpt(x, 0.2, z, K);
  rivetTo(baseInk, baseZ, 29.5, 3.7, 13.8, 1.8);
  rivetTo(baseInk, baseZ, 29.5, 3.7, 4.4, 1.8);

  function link3D(px, py, pz, tangX, tangZ, vertical) {
    const tl = Math.hypot(tangX, tangZ) || 1;
    const ux = tangX / tl, uz = tangZ / tl;
    const nx = -uz, nz = ux;
    const majA = 4.6, majB = vertical ? 3.1 : 1.7;
    for (let a = 0; a < 6.283185; a += 0.28) {
      const ca = Math.cos(a), sa = Math.sin(a);
      const cx0 = px + majA * ca * ux + (vertical ? majB * sa * nx : 0);
      const cy0 = py + (vertical ? 0 : majB * sa);
      const cz0 = pz + majA * ca * uz + (vertical ? majB * sa * nz : 0);
      const sx0 = cx + cx0 * 0.94 - cy0 * 0.85, sy0 = cy + cx0 * 0.34 + cy0 * 0.55 - cz0;
      const d0 = cy0 * 1.4 + cx0 * 0.3 + cz0 * 0.15;
      for (let j = -1; j <= 1; j++)
        for (let i = -1; i <= 1; i++) {
          if (i * i + j * j > 2) continue;
          const lit = -i * 0.4 - j * 0.6 + (vertical ? sa * 0.35 : (vertical ? 0 : sa * 0.4));
          const col = lit > 0.72 ? W : lit > 0.30 ? C : lit > -0.1 ? A : lit > -0.45 ? S : B;
          psetTo(ink, zbuf, sx0 + i, sy0 + j, d0 + 1.5 - (i * i + j * j) * 0.25, col);
        }
    }
  }

  function pulse(t, t0, t1, t2, t3) {
    return Math.max(0, Math.min(1, (t - t0) / (t1 - t0), (t3 - t) / (t3 - t2)));
  }

  return function(frame = 0) {
    ink.set(baseInk);
    zbuf.set(baseZ);
    const t = frame % 48;
    const slide = pulse(t, 3, 18, 26, 43);
    const pinStartX = -23, pinEndX = slide * 21.5;

    for (let y = 1.0; y <= 6.2; y += 1.0)
      rivetTo(ink, zbuf, pinEndX, y, 9.0, y > 4.8 ? 3.2 : 2.3);

    const droop = 24 - 8 * slide;
    for (let i = 0; i < 8; i++) {
      const u = (i + 0.5) / 8;
      const x = pinStartX + (pinEndX - pinStartX) * u;
      const z = 8.4 - droop * Math.sin(Math.PI * u);
      const y = 6.2 + Math.sin(Math.PI * u) * 2.2;
      link3D(x, y, z, pinEndX - pinStartX, -droop * Math.PI * Math.cos(Math.PI * u), i % 2 === 0);
    }

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const p = row + x;
        let col = ink[p];
        if (!col && ((x > 0 && ink[p - 1]) || (x < size - 1 && ink[p + 1]) ||
                     (y > 0 && ink[p - size]) || (y < size - 1 && ink[p + size]))) col = K;
        out[p] = col ? abgr[col] : 0;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return doorchain_iso;
},
function(){
const coolerbox_iso = (() => {
  // クーラーボックス　12fps・50コマ
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const K=1,D=2,B=3,S=4,A=5,C=6,W=7,a=8,b=9,c=10,d=11,n=12;
  const hex = ["","#1b1933","#302d4f","#485184","#778fbf","#abc7ea","#daefff","#ffffff","#15295e","#1552af","#148cef","#4dcfff","#a6f2ff"];
  const abgr = new Uint32Array(hex.length);
  for (let i = 1; i < hex.length; i++) {
    const h = parseInt(hex[i].slice(1), 16);
    abgr[i] = (0xff000000 | (h >> 16) | (h & 0xff00) | ((h & 255) << 16)) >>> 0;
  }
  const baseInk = new Uint8Array(size * size);
  const baseZ = new Float32Array(size * size);
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);
  const cx = 40, cy = 50;
  baseZ.fill(-1e9);

  function psetTo(ti, tz, x, y, z, col) {
    const xi = (x + 0.5) | 0, yi = (y + 0.5) | 0;
    if (xi < 1 || xi >= size - 1 || yi < 1 || yi >= size - 1) return;
    const p = yi * size + xi;
    if (z >= tz[p]) { tz[p] = z; ti[p] = col; }
  }
  function bpt(x, y, z, col) { psetTo(baseInk, baseZ, cx + x - y, cy + (x + y) * 0.5 - z, x + y + z, col); }
  function rbox(x0, x1, y0, y1, z0, z1, r, fnT, fnL, fnR) {
    for (let x = x0; x <= x1; x += 0.65)
      for (let y = y0; y <= y1; y += 0.65) {
        const dx = Math.max(0, x0 + r - x, x - (x1 - r)), dy = Math.max(0, y0 + r - y, y - (y1 - r));
        if (dx * dx + dy * dy <= r * r) bpt(x, y, z1, fnT(x, y));
      }
    for (let x = x0; x <= x1; x += 0.65)
      for (let z = z0; z <= z1; z += 0.65) {
        if ((x < x0 + r && z < z0 + 1.5 && Math.hypot(x - x0 - r, z - z0 - 1.5) > r) ||
            (x > x1 - r && z < z0 + 1.5 && Math.hypot(x - x1 + r, z - z0 - 1.5) > r)) continue;
        bpt(x, y1, z, fnL(x, z));
      }
    for (let y = y0; y <= y1; y += 0.65)
      for (let z = z0; z <= z1; z += 0.65) {
        if ((y < y0 + r && z < z0 + 1.5 && Math.hypot(y - y0 - r, z - z0 - 1.5) > r) ||
            (y > y1 - r && z < z0 + 1.5 && Math.hypot(y - y1 + r, z - z0 - 1.5) > r)) continue;
        bpt(x1, y, z, fnR(y, z));
      }
    for (let z = z0; z <= z1; z += 0.65) {
      for (let ag = 0; ag <= 1.57; ag += 0.22)
        bpt(x1 - r + Math.cos(ag) * r, y1 - r + Math.sin(ag) * r, z, ag < 0.7 ? fnR(y1, z) : fnL(x1, z));
      for (let ag = 1.57; ag <= 3.14; ag += 0.25)
        bpt(x0 + r + Math.cos(ag) * r, y1 - r + Math.sin(ag) * r, z, fnL(x0, z));
      for (let ag = -1.57; ag <= 0; ag += 0.25)
        bpt(x1 - r + Math.cos(ag) * r, y0 + r + Math.sin(ag) * r, z, fnR(y0, z));
    }
  }

  // Pre-render static cooler body & thick white beveled lid
  rbox(-17.5, 17.5, -12.5, 12.5, -2, 16, 2.4, () => a,
    (x, z) => z < 1 || z > 14.5 ? a : (x > -12.5 && x < -7 && z > 4 && z < 13) ? (z > 10 ? n : d) : x > 11 ? b : c,
    (y, z) => z < 1 || z > 14.5 ? a : (y > 4 && z > 4 && z < 12) ? c : b
  );
  rbox(-19, 19, -14, 14, 16, 23.8, 2.8,
    (x, y) => (x < -17.2 || x > 17.2 || y < -12.2 || y > 12.2) ? C : (x > 11 && y < -4) ? A : (x + y < -2) ? W : C,
    (x, z) => z > 22 ? W : z < 17.5 ? S : x < -4 ? C : A,
    (y, z) => z > 22 ? A : z < 17.5 ? B : S
  );
  rbox(-13.5, 13.5, -8.5, 8.5, 23.8, 25.0, 2.0, (x, y) => (x < -2 && y < 3) ? W : C, () => A, () => S);
  // Side pivot lugs
  for (const side of [-1, 1]) {
    rbox(side * 19.8 - 1.3, side * 19.8 + 1.3, -2.5, 2.5, 13, 18, 0.9, () => C, () => side > 0 ? S : A, () => B);
  }

  function ball(x, y, z, rad, isGrip) {
    const sx0 = cx + x - y, sy0 = cy + (x + y) * 0.5 - z, d0 = x + y + z;
    const ri = Math.ceil(rad);
    const r2 = rad * rad + 0.35;
    for (let dy = -ri; dy <= ri; dy++)
      for (let dx = -ri; dx <= ri; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > r2) continue;
        const lit = -dx * 0.45 - dy * 0.65;
        const col = lit > 0.55 ? W : lit > 0.1 ? C : lit > -0.3 ? A : isGrip ? S : B;
        psetTo(ink, zbuf, sx0 + dx, sy0 + dy, d0 + 2.2 - d2 * 0.2, col);
      }
  }

  function pulse(t, t0, t1, t2, t3) {
    return Math.max(0, Math.min(1, (t - t0) / (t1 - t0), (t3 - t) / (t3 - t2)));
  }

  return function(frame = 0) {
    ink.set(baseInk);
    zbuf.set(baseZ);
    const t = frame % 50;
    const swing = pulse(t, 4, 16, 26, 44);
    const hAngle = -0.10 + swing * 1.48;
    const latchHop = Math.round(2.5 * pulse(t, 18, 22, 24, 29));

    // Hopping front latch clasp
    for (let x = -3.2; x <= 3.2; x += 0.65) {
      for (let z = 12.2 + latchHop; z <= 19.2 + latchHop; z += 0.65) {
        const col = z > 17.6 + latchHop ? W : z < 13.6 + latchHop ? B : x < 0 ? C : A;
        psetTo(ink, zbuf, cx + x - 15.6, cy + (x + 15.6) * 0.5 - z, x + 15.6 + z + 0.5, col);
      }
      for (let y = 14.0; y <= 15.6; y += 0.65)
        psetTo(ink, zbuf, cx + x - y, cy + (x + y) * 0.5 - (19.2 + latchHop), x + y + 19.2 + latchHop + 0.5, W);
    }

    // Smooth thick curved bail handle arching clearly above/across lid!
    const sa = Math.sin(hAngle), ca = Math.cos(hAngle);
    for (let u = -1; u <= 1; u += 0.022) {
      const hx = u * 20.6;
      const arch = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 3.0)), 0.44);
      const R = 21.8 * arch;
      const hy = sa * R;
      const hz = 16.0 + ca * R;
      ball(hx, hy, hz, Math.abs(u) < 0.38 ? 2.7 : 2.1, Math.abs(u) < 0.38);
    }

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const p = row + x;
        let col = ink[p];
        if (!col && ((x > 0 && ink[p - 1]) || (x < size - 1 && ink[p + 1]) ||
                     (y > 0 && ink[p - size]) || (y < size - 1 && ink[p + size]))) col = K;
        out[p] = col ? abgr[col] : 0;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return coolerbox_iso;
},
function(){
const messkit_iso = (() => {
  // 飯ごう　12fps・54コマ
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const K=1,D=2,S=3,A=4,C=5,W=6,Y=7,V=8,N=9,U=10,L=11;
  const hex = ["","#241628","#403048","#818db3","#acbfdf","#deeeff","#fffefa","#f0eea5","#293026","#53662c","#8b9c41","#bfcd65"];
  const abgr = new Uint32Array(hex.length);
  for (let i = 1; i < hex.length; i++) {
    const h = parseInt(hex[i].slice(1), 16);
    abgr[i] = (0xff000000 | (h >> 16) | (h & 0xff00) | ((h & 255) << 16)) >>> 0;
  }
  const baseInk = new Uint8Array(size * size);
  const baseZ = new Float32Array(size * size);
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);
  const cx = 40, cy = 54;
  baseZ.fill(-1e9);

  function psetTo(ti, tz, x, y, z, col) {
    const xi = (x + 0.5) | 0, yi = (y + 0.5) | 0;
    if (xi < 1 || xi >= size - 1 || yi < 1 || yi >= size - 1) return;
    const p = yi * size + xi;
    if (z >= tz[p]) { tz[p] = z; ti[p] = col; }
  }

  function kidney(th, sc) {
    const bx = Math.cos(th) * 19 * sc;
    const s = Math.sin(th);
    const pinch = 1 - 0.36 * s * s * s * s * (s > 0 ? 1.25 : 0.45);
    const by = (s * 10.6 - 2.8 * Math.cos(2 * th)) * sc * pinch;
    return [bx, by];
  }
  // Precompute contour table (128 samples)
  const NS = 128;
  const kx = new Float32Array(NS), ky = new Float32Array(NS), kl = new Float32Array(NS);
  for (let i = 0; i < NS; i++) {
    const th = (i / NS) * 6.283185;
    const [x, y] = kidney(th, 1);
    const [x2, y2] = kidney(th + 0.05, 1);
    const nx = y2 - y, ny = -(x2 - x);
    const l = Math.hypot(nx, ny) || 1;
    kx[i] = x; ky[i] = y; kl[i] = -0.45 * (nx / l) + 0.72 * (ny / l) + 0.25;
  }

  function drawTin(ti, tz, z0, z1, sc, isLid, fillTop, darkRim) {
    for (let z = z0; z <= z1; z += 0.75) {
      const seam = z < z0 + 1.05;
      for (let i = 0; i < NS; i++) {
        const x = kx[i] * sc, y = ky[i] * sc;
        const lit = kl[i];
        let col;
        if (darkRim || seam) col = V;
        else if (isLid && z > z1 - 1.2 && lit > 0.25) col = L;
        else if (lit > 0.70) col = Y;
        else if (lit > 0.42) col = L;
        else if (lit > 0.12) col = U;
        else if (lit > -0.22) col = N;
        else col = V;
        psetTo(ti, tz, cx + x - y, cy + (x + y) * 0.5 - z, x + y + z, col);
      }
    }
    if (fillTop) {
      for (let r = 0; r <= 1.0; r += 0.075)
        for (let i = 0; i < NS; i += 2) {
          const x = kx[i] * sc * r, y = ky[i] * sc * r;
          let col = darkRim ? V : (r > 0.90 ? (x + y < 0 ? Y : L) : (r < 0.72 && r > 0.60 ? N : (x < -3 && y > -4 ? L : x > 8 ? N : U)));
          if (!darkRim && x < -7 && r < 0.65 && y > -2 && y < 4) col = Y;
          psetTo(ti, tz, cx + x - y, cy + (x + y) * 0.5 - z1, x + y + z1, col);
        }
    }
  }

  // Pre-render static lower tin body
  drawTin(baseInk, baseZ, -2, 0.5, 0.95, false, false, true);
  drawTin(baseInk, baseZ, 0.5, 22, 1.0, false, false, false);
  // Dark interior mouth revealed when lid lifts
  drawTin(baseInk, baseZ, 21.8, 22.0, 0.93, false, true, true);
  // Side silver bail lugs
  for (const side of [-1, 1]) {
    const sx0 = cx + side * 19.6 + 1.2, sy0 = cy + (side * 19.6 - 1.2) * 0.5, d0 = side * 19.6 - 1.2;
    for (let z = 15; z <= 22; z += 0.9)
      for (let dy = -2; dy <= 2; dy++)
        for (let dx = -2; dx <= 2; dx++)
          if (dx * dx + dy * dy <= 4.4)
            psetTo(baseInk, baseZ, sx0 + dx, sy0 - z + dy, d0 + z + 1.3, dx + dy < -1 ? W : dx + dy < 1 ? C : A);
  }

  function pulse(t, t0, t1, t2, t3) {
    return Math.max(0, Math.min(1, (t - t0) / (t1 - t0), (t3 - t) / (t3 - t2)));
  }

  return function(frame = 0) {
    ink.set(baseInk);
    zbuf.set(baseZ);
    const t = frame % 54;
    const sway = Math.sin(t * Math.PI / 27) * 0.26;
    const lidRise = 4.5 * pulse(t, 8, 18, 22, 34);

    // Floating protruding rimmed lid
    drawTin(ink, zbuf, 21.5 + lidRise, 28.0 + lidRise, 1.09, true, true, false);

    // Thin curved silver wire bail swaying smoothly
    const sa = Math.sin(sway), ca = Math.cos(sway);
    for (let u = -1; u <= 1; u += 0.025) {
      const bx = u * 20.6;
      const R = 22.0 * Math.sqrt(Math.max(0, 1 - u * u));
      const by = -1.2 + sa * R;
      const bz = 19.2 + ca * R;
      const sx0 = cx + bx - by, sy0 = cy + (bx + by) * 0.5 - bz, d0 = bx + by + bz + 1.5;
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++)
          if (dx * dx + dy * dy <= 2.2)
            psetTo(ink, zbuf, sx0 + dx, sy0 + dy, d0 - (dx * dx + dy * dy) * 0.2, dx + dy < 0 ? W : dx === 0 && dy === 0 ? C : A);
    }

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const p = row + x;
        let col = ink[p];
        if (!col && ((x > 0 && ink[p - 1]) || (x < size - 1 && ink[p + 1]) ||
                     (y > 0 && ink[p - size]) || (y < size - 1 && ink[p + size]))) col = K;
        out[p] = col ? abgr[col] : 0;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return messkit_iso;
},
function(){
const tarpshelter_iso = (() => {
  // タープ　12fps・40コマ
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const K=1,D=2,B=3,A=4,M=5,E=6,R=7,H=8,J=9,O=10,T=11,G=12,Y=13,I=14;
  const hex = ["","#281524","#4c2935","#575677","#acbfdf","#7a1536","#bd1734","#f33743","#7e3823","#9e3921","#ee5b16","#ff8624","#ffac32","#fff393","#ffd588"];
  const abgr = new Uint32Array(hex.length);
  for (let i = 1; i < hex.length; i++) {
    const h = parseInt(hex[i].slice(1), 16);
    abgr[i] = (0xff000000 | (h >> 16) | (h & 0xff00) | ((h & 255) << 16)) >>> 0;
  }
  const baseInk = new Uint8Array(size * size);
  const baseZ = new Float32Array(size * size);
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);
  const cx = 41, cy = 50;
  baseZ.fill(-1e9);

  function psetTo(ti, tz, x, y, z, col) {
    const xi = (x + 0.5) | 0, yi = (y + 0.5) | 0;
    if (xi < 1 || xi >= size - 1 || yi < 1 || yi >= size - 1) return;
    const p = yi * size + xi;
    if (z >= tz[p]) { tz[p] = z; ti[p] = col; }
  }
  function bseg(x0, y0, z0, x1, y1, z1, r, fn) {
    const len = Math.max(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 1.8, 1);
    for (let i = 0; i <= len; i++) {
      const q = i / len;
      const x = x0 + (x1 - x0) * q, y = y0 + (y1 - y0) * q, z = z0 + (z1 - z0) * q;
      const sx = cx + x - y, sy = cy + (x + y) * 0.5 - z, d = x + y + z;
      if (r < 0.8) psetTo(baseInk, baseZ, sx, sy, d, fn(q, 0));
      else {
        for (let dy = -1; dy <= 1; dy++)
          for (let dx = -1; dx <= 1; dx++)
            if (dx * dx + dy * dy <= r * r + 0.15) psetTo(baseInk, baseZ, sx + dx, sy + dy, d + 0.2, fn(q, dx));
      }
    }
  }
  function stake(x, y) {
    bseg(x, y, 0, x, y, 3.8, 1.0, (_, dx) => dx < 0 ? A : B);
    psetTo(baseInk, baseZ, cx + x - y, cy + (x + y) * 0.5 - 4.0, x + y + 4.5, R);
  }

  // Scaled compact so poles + guy ropes sit comfortably at ~82% with crisp margin
  const ridgeH = 24;
  for (const px of [-12, 12]) {
    bseg(px, 0, 0, px, 0, ridgeH + 0.8, 1.3, (q, dx) => q > 0.94 ? A : (dx < 0 ? A : B));
    bseg(px, 0, 0, px, 0, 1.2, 1.5, () => D);
  }
  for (const [tx, ty, tz, sx, sy] of [
    [-11.5, -11.5, 12.0, -14.8, -14.8],
    [11.5, -11.5, 12.0, 14.8, -14.8],
    [-11.5, 11.5, 12.0, -14.8, 14.8],
    [11.5, 11.5, 12.0, 14.8, 14.8]
  ]) { bseg(tx, ty, tz, sx, sy, 2.0, 0.55, () => H); stake(sx, sy); }
  bseg(-12, 0, ridgeH, -17.5, -1.5, 2.2, 0.6, () => J); stake(-17.5, -1.5);
  bseg(12, 0, ridgeH, 17.5, 1.5, 2.2, 0.6, () => J); stake(17.5, 1.5);

  return function(frame = 0) {
    ink.set(baseInk);
    zbuf.set(baseZ);
    const t = frame % 40;
    const breeze = Math.sin(t * Math.PI / 20);
    const lift = 3.4 * breeze;

    for (let u = -1; u <= 1; u += 0.044) {
      const u2 = u * u;
      for (let v = -1; v <= 1; v += 0.044) {
        const av = Math.abs(v);
        const edgeShrink = 1 - 0.14 * (1 - u2) * av;
        const x = u * 12.4 * (1 - 0.08 * v * v);
        const y = v * 12.0 * edgeShrink;
        const ridgeZ = ridgeH - 2.2 * (1 - u2) + lift * (1 - u2) * 0.65;
        const wingDrop = Math.pow(av, 1.15) * 11.2 - lift * (1 - v * v) * (1 - u2) * 0.9;
        const z = ridgeZ - wingDrop;
        const sx = cx + x - y, sy = cy + (x + y) * 0.5 - z, d = x + y + z;
        const onB = Math.abs(u) > 0.92 || av > 0.92;
        let col;
        if (Math.abs(u) > 0.84 && av > 0.81) col = M;
        else if (onB) col = v > 0 ? E : J;
        else if (av < 0.05) col = I;
        else if (av > 0.84) col = R;
        else if (v < 0) {
          const w = -u * 0.4 - v * 0.5 + breeze * 0.18;
          col = w > 0.55 ? Y : w > 0.25 ? G : w > -0.1 ? T : O;
        } else {
          const lit = -u * 0.45 + (1 - v) * 0.45 + lift * 0.08;
          col = lit > 0.72 ? Y : lit > 0.48 ? G : lit > 0.18 ? T : lit > -0.15 ? O : J;
        }
        psetTo(ink, zbuf, sx, sy, d + 0.08, col);
        psetTo(ink, zbuf, sx + 0.7, sy, d - 0.08, col);
        psetTo(ink, zbuf, sx, sy + 0.9, d - 0.12, v < 0 ? J : E);
      }
    }
    for (const px of [-12, 12])
      psetTo(ink, zbuf, cx + px, cy + px * 0.5 - (ridgeH + 0.9), px + ridgeH + 1.8, A);

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const p = row + x;
        let col = ink[p];
        if (!col && ((x > 0 && ink[p - 1]) || (x < size - 1 && ink[p + 1]) ||
                     (y > 0 && ink[p - size]) || (y < size - 1 && ink[p + size]))) col = K;
        out[p] = col ? abgr[col] : 0;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tarpshelter_iso;
}
]);
