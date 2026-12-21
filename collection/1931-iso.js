window.pixelBatch("1931-iso",[
function(){
const liver_iso = (() => {
  // 肝臓　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 82;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const pal = {
    K: "#241628", W: "#ffccb4", M: "#57172f", E: "#892134",
    R: "#bf3e43", P: "#ef7761", T: "#db9c66", Y: "#fff18b", I: "#ffdaa8",
    V: "#124135", N: "#167341", U: "#43b746", L: "#b1ed58"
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

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 54;
    const breath = (1 - Math.cos((t / 54) * Math.PI * 2)) * 0.5;
    const bobY = breath * 2.8;
    const flex = 1 + 0.04 * breath;

    // 1. Small green pear-shaped gallbladder tucked underneath the right lobe!
    const gx = 37 - breath * 1.0, gy = 55 + bobY * 1.15;
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        const w = 5.6 + (dy / 9) * 1.6;
        const nx = dx / w, ny = dy / 8.2;
        const rr = nx * nx + ny * ny;
        if (rr > 1) continue;
        const nz = Math.sqrt(Math.max(0, 1 - rr));
        const lit = -0.4 * nx - 0.5 * ny + 0.7 * nz;
        let c = lit > 0.68 ? "L" : lit > 0.25 ? "U" : lit > -0.2 ? "N" : "V";
        if (Math.hypot(nx + 0.3, ny + 0.32) < 0.24) c = "Y";
        put(gx + dx, gy + dy, 4 + nz * 5, c);
      }
    }

    // 2. Sculpted 3D rounded reddish-brown liver (wide right lobe left side, tapered thin left lobe right side!)
    const ex = 4.2, ey = 2.8;
    for (let y = 16; y <= 63; y++) {
      for (let x = 10; x <= 71; x++) {
        const ux = (x - 41) / 30.0; // -1 left (big lobe) -> +1 right (thin lobe)
        const uy = (y - (37 + bobY)) / (20.5 * flex);
        // Classic triangular-rounded liver silhouette: fat rounded left side, diagonal sweeping lower edge to upper-right!
        if (ux < -1 || ux > 1) continue;
        const topEdge = -0.78 + Math.pow(ux + 0.1, 2) * 0.30 + (ux > 0.55 ? (ux - 0.55) * 0.55 : 0);
        const botEdge = ux < 0.0
          ? 0.96 - Math.pow((ux + 0.52) * 0.9, 2) * 0.55
          : 0.90 - Math.pow(ux, 1.05) * 1.18;
        if (uy < topEdge || uy > botEdge) continue;

        const vSpan = Math.max(0.18, botEdge - topEdge);
        const vNorm = (uy - topEdge) / vSpan * 2 - 1;
        const nx = ux * 0.75;
        const ny = vNorm * 0.85;
        const edgeDist = Math.min(1 - Math.abs(vNorm), (ux + 1) * 2.5, (1 - ux) * 2.5);
        const nz = Math.sqrt(Math.max(0.05, Math.min(1, edgeDist * 1.15)));
        const lit = -0.42 * nx - 0.54 * ny + 0.68 * nz;

        let c = "R";
        if (lit > 0.68) c = "P";
        else if (lit > 0.25) c = "R";
        else if (lit > -0.18) c = "E";
        else c = "M";

        // Glossy soft highlight patch on chunky upper-left lobe
        if (Math.hypot(ux + 0.44, uy + 0.30) < 0.22) c = "W";
        else if (Math.hypot(ux + 0.40, uy + 0.28) < 0.36) c = "P";

        // Crisp pale falciform ligament dividing the wide right lobe & thinner left lobe
        const ligX = 0.14 + uy * 0.08;
        if (Math.abs(ux - ligX) < 0.075 && uy > topEdge + 0.04 && uy < botEdge - 0.12) {
          c = Math.abs(ux - ligX) < 0.03 ? "I" : "T";
        }

        // Back isometric 3D rim thickness!
        put(x + ex, y + ey, -1, "M");
        put(x + ex * 0.5, y + ey * 0.5, 1, "E");
        put(x, y, 8 + nz * 8, c);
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
return liver_iso;
},
function(){
const kidneys_iso = (() => {
  // 腎臓　12fps・40コマ
  const canvas = document.createElement("canvas");
  const size = 82;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const pal = {
    K: "#241628", W: "#fffefa", M: "#75132b", E: "#a61c35",
    R: "#df353e", P: "#ff8470", T: "#f6a454", I: "#ffe1a0",
    c: "#198be8", d: "#55cdff"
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

  function tube(x0, y0, x1, y1, r, zBase, cHi, cMid, cLo) {
    const len = Math.max(1, Math.hypot(x1 - x0, y1 - y0));
    const steps = Math.ceil(len * 1.4);
    for (let i = 0; i <= steps; i++) {
      const q = i / steps;
      const sx = x0 + (x1 - x0) * q, sy = y0 + (y1 - y0) * q;
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const c = dx + dy < -r * 0.35 ? cHi : dx + dy > r * 0.45 ? cLo : cMid;
        put(sx + dx, sy + dy, zBase + (r - d) * 0.25, c);
      }
    }
  }

  function drawBean(cx, cy, side, scale, beat) {
    const rx = 13.5 * scale, ry = 22.0 * scale;
    const ex = 3.0, ey = 2.0;
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx + 4); dx <= Math.ceil(rx + 4); dx++) {
        const ny = dy / ry;
        // Kidney bean concave hilum indent facing inward toward center vessels!
        const indent = side * (-5.2 * Math.exp(-ny * ny * 5.2));
        const shiftX = dx - indent;
        const nx = shiftX / rx;
        const rr = nx * nx + ny * ny;
        if (rr > 1) continue;
        const nz = Math.sqrt(Math.max(0, 1 - rr));
        const lit = -0.42 * nx - 0.50 * ny + 0.72 * nz;
        let c = lit > 0.65 ? "P" : lit > 0.22 ? "R" : lit > -0.22 ? "E" : "M";
        if (Math.hypot(nx + 0.28, ny + 0.42) < 0.24) c = "W";
        else if (beat > 0.5 && Math.hypot(nx + 0.28, ny + 0.42) < 0.36) c = "P";

        put(cx + dx + ex, cy + dy + ey, 1, "M");
        put(cx + dx, cy + dy, 6 + nz * 9, c);
      }
    }
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 40;
    const beat = pulse(t, 5, 12, 14, 20) + 0.65 * pulse(t, 19, 23, 25, 31);
    const sc = 1 + 0.065 * beat;
    const vr = 2.4 + 0.55 * beat;

    // 1. Central paired red artery (upper) and blue vein (middle) vessels!
    tube(38.5, 14, 38.5, 36, vr, 1, "P", "R", "M");
    tube(43.5, 14, 43.5, 39, vr, 2, "d", "c", "K");
    // Branches feeding into left & right kidney hilum indents
    tube(38.5, 29, 27, 33, vr * 0.85, 2.5, "P", "R", "M");
    tube(38.5, 29, 55, 32, vr * 0.85, 2.5, "P", "R", "M");
    tube(43.5, 35, 27, 39, vr * 0.85, 3.5, "d", "c", "K");
    tube(43.5, 35, 55, 38, vr * 0.85, 3.5, "d", "c", "K");

    // 2. Twin pale-yellow descending ureters curving gently downward
    tube(28, 43, 33.5, 69, 2.2, 2.8, "W", "I", "T");
    tube(54, 42, 48.5, 68, 2.2, 2.8, "W", "I", "T");

    // 3. Pair of plump symmetrical bean-shaped red kidneys pulsing gently!
    drawBean(21.5, 36.5, -1, sc, beat);
    drawBean(60.5, 35.5, 1, sc, beat);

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
return kidneys_iso;
},
function(){
const nose_iso = (() => {
  // 鼻　12fps・42コマ
  const canvas = document.createElement("canvas");
  const size = 82;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const pal = {
    K: "#412034", W: "#fff3dc", P: "#ff977c",
    H: "#963938", J: "#ca614b", T: "#e98a68", I: "#ffbd8a", F: "#ffdda8"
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

  function ball(cx, cy, cz, rx, ry, rz, shadeFn) {
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const nx = dx / rx, ny = dy / ry;
        const rr = nx * nx + ny * ny;
        if (rr > 1) continue;
        const nz = Math.sqrt(Math.max(0, 1 - rr));
        put(cx + dx, cy + dy, cz + nz * rz, shadeFn(nx, ny, nz));
      }
    }
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 42;
    const inhale = pulse(t, 3, 11, 14, 19) + pulse(t, 20, 25, 27, 34);

    // 1. Shorter, plumper cute nose bridge sloping down-right (matching 16bit silhouette!)
    for (let s = 0; s <= 32; s += 0.65) {
      const q = s / 32;
      const bx = 29 + q * 16.5;
      const by = 18 + q * 29.0;
      const rx = 10.5 + q * 8.2;
      const ry = 9.0 + q * 4.5;
      ball(bx, by, 2 + q * 4, rx, ry, 8, (nx, ny, nz) => {
        const lit = -0.25 * nx - 0.55 * ny + 0.72 * nz;
        if (nx > 0.3 && ny < 0.2 && q < 0.78) return "F";
        if (lit > 0.65) return "F";
        if (lit > 0.32) return "I";
        if (lit > -0.02) return "T";
        if (lit > -0.35) return "J";
        return "H";
      });
    }

    // 2. Plump rounded nose tip facing right with soft blush!
    ball(47.5, 47.0, 9, 17.2, 14.5, 13, (nx, ny, nz) => {
      if (Math.hypot(nx - 0.14, ny + 0.24) < 0.20) return "W";
      if (Math.hypot(nx - 0.12, ny + 0.22) < 0.36) return "F";
      if (ny > 0.30 && nx > -0.15) return "P";
      const lit = -0.28 * nx - 0.52 * ny + 0.74 * nz;
      if (lit > 0.54) return "I";
      if (lit > 0.18) return "P";
      if (lit > -0.22) return "T";
      return "J";
    });

    // 3. Cute soft rounded nostril wing (小鼻) flaring twice as if inhaling!
    const flare = 1 + 0.16 * inhale;
    ball(31.5 - inhale * 1.4, 52.5 - inhale * 0.8, 12, 14.2 * flare, 11.2 * flare, 11, (nx, ny, nz) => {
      if (Math.hypot(nx + 0.15, ny + 0.28) < 0.24) return "F";
      if (ny > 0.48) return "H";
      const lit = -0.38 * nx - 0.48 * ny + 0.75 * nz;
      if (lit > 0.56) return "I";
      if (lit > 0.20) return "T";
      if (lit > -0.22) return "J";
      return "H";
    });

    // 4. Shaded dark oval nostril cavity underneath side wing
    const nRx = 6.2 + inhale * 1.5, nRy = 3.2 + inhale * 0.9;
    for (let dy = -5; dy <= 5; dy++) for (let dx = -8; dx <= 8; dx++) {
      const rr = (dx / nRx) ** 2 + (dy / nRy) ** 2;
      if (rr > 1) continue;
      put(36.0 + dx, 59.5 + dy, 25, rr > 0.65 ? "H" : "K");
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
return nose_iso;
},
function(){
const lips_iso = (() => {
  // 唇　12fps・46コマ
  const canvas = document.createElement("canvas");
  const size = 82;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const pal = {
    K: "#41182f", S: "#818db3", A: "#acbfdf", C: "#deeeff", W: "#fffefa",
    M: "#931236", E: "#c91d46", R: "#f74a66", P: "#ff94a3"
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
    const t = frame % 46;
    const purse = pulse(t, 0, 7, 9, 15);
    const speak = pulse(t, 12, 20, 23, 34);
    const halfW = 30.5 * (1 - 0.22 * purse - 0.05 * speak);
    const cx = 41, cy = 41;
    const gap = 8.0 * speak;

    // 1. Dark interior mouth cavity + crisp white upper front teeth visible when speaking!
    if (gap > 0.8) {
      for (let x = Math.ceil(cx - halfW * 0.86); x <= Math.floor(cx + halfW * 0.86); x++) {
        const u = (x - cx) / (halfW * 0.86);
        const h = gap * (1 - u * u);
        for (let y = Math.floor(cy - h); y <= Math.ceil(cy + h); y++) {
          let c = "K";
          if (y < cy + 0.8 && Math.abs(u) < 0.72) {
            // Crisp upper front teeth row with subtle tooth gaps!
            const toothSep = Math.abs((x - cx) % 6) < 0.9 && Math.abs(u) > 0.1;
            c = toothSep ? "A" : (y < cy - 1.5 ? "C" : "W");
          } else if (y > cy + h * 0.45) {
            c = "M";
          }
          put(x, y, 0.5, c);
        }
      }
    }

    // 2. Sculpted glossy double-peak Cupid's-bow upper lip!
    for (let x = Math.ceil(cx - halfW); x <= Math.floor(cx + halfW); x++) {
      const u = (x - cx) / halfW;
      const au = Math.abs(u);
      // Iconic double-arch Cupid's bow profile
      const topArch = cy - gap * (1 - u * u) - (1 - au * au) * (10.0 + 6.5 * Math.sin(au * Math.PI) * (au < 0.75 ? 1 : 0.3));
      const botLine = cy - gap * (1 - u * u) + 1.8 * (1 - u * u) * (au < 0.35 ? 1.25 : 0.6);
      const thick = Math.max(1.5, botLine - topArch);
      for (let y = Math.floor(topArch); y <= Math.ceil(botLine); y++) {
        const v = (y - topArch) / thick; // 0 top ridge -> 1 inner mouth seam
        const nz = Math.sin(v * Math.PI) * Math.sqrt(Math.max(0.05, 1 - u * u));
        let c = "R";
        if (v < 0.25 && au < 0.55) c = "P";
        else if (v > 0.78) c = "M";
        else if (nz > 0.62) c = "R";
        else c = "E";
        // Crisp glossy highlight on left Cupid's bow peak
        if (u > -0.45 && u < -0.15 && v > 0.12 && v < 0.42) c = "W";
        put(x, y + 1.5, 4 + nz * 6, c);
      }
    }

    // 3. Plump rounded glossy lower lip!
    for (let x = Math.ceil(cx - halfW); x <= Math.floor(cx + halfW); x++) {
      const u = (x - cx) / halfW;
      const topLine = cy + gap * (1 - u * u) + 0.5;
      const botArch = cy + gap * (1 - u * u) + 16.5 * Math.pow(Math.max(0, 1 - u * u), 0.75);
      const thick = Math.max(1.5, botArch - topLine);
      for (let y = Math.floor(topLine); y <= Math.ceil(botArch); y++) {
        const v = (y - topLine) / thick; // 0 mouth seam -> 1 bottom chin contour
        const nz = Math.sin(v * Math.PI) * Math.sqrt(Math.max(0.05, 1 - u * u));
        let c = "R";
        if (v < 0.18 || v > 0.85) c = "M";
        else if (v > 0.68 || Math.abs(u) > 0.78) c = "E";
        else if (v > 0.30 && v < 0.62 && Math.abs(u) < 0.48) c = "P";
        // Glossy specular shine on plump center-left lower lip!
        if (Math.hypot(u + 0.16, (v - 0.42) * 0.9) < 0.16) c = "W";
        put(x, y + 1.5, 4.5 + nz * 7, c);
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
return lips_iso;
},
function(){
const redcell_iso = (() => {
  // 赤血球　12fps・42コマ
  const canvas = document.createElement("canvas");
  const size = 82;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const pal = {
    K: "#241628", W: "#ffe3bf", M: "#86132b", E: "#cc192e",
    R: "#ff3f37", P: "#ff8576", s: "#ff9462"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(pal)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);

  const cx = 41, cy = 41;
  const rxBase = 30.0;

  return function(frame = 0) {
    ink.fill("");
    data.fill(0);
    const t = frame % 42;
    const ang = (t / 42) * Math.PI * 2;
    const rock = Math.sin(ang);
    const rx = rxBase + Math.cos(ang * 2) * 1.1;
    const asp = 0.56 - 0.14 * rock;
    const ry = rx * asp;
    const thick = 11.5 + rock * 2.5;

    // 1. Plump lower rounded rim underside curve
    for (let y = Math.floor(cy); y <= Math.ceil(cy + ry + thick + 1); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const u = (x - cx) / rx;
        if (Math.abs(u) > 1) continue;
        const rimMid = cy + Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        const rimBot = rimMid + thick * Math.sqrt(Math.max(0.15, 1 - u * u * 0.25));
        if (y < rimMid || y > rimBot) continue;
        const v = (y - rimMid) / Math.max(1, rimBot - rimMid);
        let c = "E";
        if (v > 0.65 || u > 0.55) c = "M";
        else if (u < -0.45 && v < 0.4) c = "R";
        else if (u < -0.15 && v > 0.25 && v < 0.65) c = "s";
        ink[y * size + x] = c;
      }
    }

    // 2. Smooth biconcave red blood cell top surface (swollen torus rim + deep soft central dimple!)
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        // Soft organic membrane wobble
        const wobble = 1 + 0.03 * Math.sin(Math.atan2(ny, nx) * 3 + ang * 2);
        const r = Math.hypot(nx, ny) / wobble;
        if (r > 1) continue;

        // Height profile h(r): dips sharply inside r < 0.58, swells fat around r = 0.72!
        const dr = r - 0.70;
        const gradR = -dr * 3.8; // slopes UP toward outer rim & UP from center
        const nxS = r > 0.01 ? (nx / r) * gradR * -0.55 : 0;
        const nyS = r > 0.01 ? (ny / r) * gradR * -0.55 : 0;
        const lit = -0.48 * nxS - 0.58 * nyS + 0.65;

        let c = "R";
        if (r < 0.50) {
          // Central recessed biconcave dimple (darker upper-left wall, brighter lower-right floor!)
          const dLit = nx * 0.45 + ny * 0.55;
          if (dLit < -0.12) c = "M";
          else if (dLit < 0.22) c = "E";
          else c = "R";
          if (r < 0.25 && dLit < 0.05) c = "M";
        } else if (lit > 0.92 && nx < -0.1 && ny < 0.1) {
          c = "P";
        } else if (lit > 0.70) c = "R";
        else if (lit > 0.42) c = "E";
        else c = "M";

        // Crisp glossy wet highlight crescent along upper-left swollen donut ridge
        if (r > 0.58 && r < 0.84 && nx < -0.22 && ny < 0.18 && Math.hypot(nx + 0.56, ny + 0.34) < 0.26) {
          c = Math.hypot(nx + 0.56, ny + 0.34) < 0.14 ? "W" : "P";
        }
        // Subtle warm bounce sheen on lower-right ridge
        if (r > 0.62 && r < 0.84 && nx > 0.25 && ny > 0.22) {
          c = "P";
        }
        ink[y * size + x] = c;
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
return redcell_iso;
},
function(){
const virus_iso = (() => {
  // ウイルス　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 82;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const pal = {
    K: "#241628", W: "#fffefa", M: "#7a1536",
    f: "#45215f", g: "#7934a6", h: "#9e4ac8", i: "#cb81fd",
    m: "#8e1250", r: "#db286a", p: "#ff7798", u: "#ffe7cc"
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

  // 12 evenly distributed 3D spike directions (icosahedral-ish!)
  const spikeDirs = [
    [0, -1, 0.25], [0.85, -0.52, 0.15], [0.96, 0.18, -0.2], [0.58, 0.80, -0.1],
    [-0.08, 0.96, 0.25], [-0.72, 0.65, 0.2], [-0.95, 0.05, 0.3], [-0.68, -0.68, 0.18],
    [0.36, -0.40, 0.84], [-0.40, 0.30, 0.86], [0.42, 0.35, -0.82], [-0.36, -0.42, -0.82]
  ].map(d => {
    const l = Math.hypot(d[0], d[1], d[2]);
    return d.map(v => v / l);
  });

  const cx = 41, cy = 41, R = 17.5;

  function drawSpike(dir, swayX, swayY) {
    const dx = dir[0] + swayX, dy = dir[1] + swayY, dz = dir[2];
    const dl = Math.hypot(dx, dy, dz);
    const ux = dx / dl, uy = dy / dl, uz = dz / dl;
    // Club-shaped stalk rising from surface R -> R+14.5 with flared glowing pink head!
    for (let s = R - 1.5; s <= R + 13.5; s += 0.9) {
      const q = (s - (R - 1.5)) / 15.0;
      const sx = cx + ux * s, sy = cy + uy * s, sz = uz * s;
      const rad = q < 0.55 ? 2.1 : 2.1 + Math.sin(((q - 0.55) / 0.45) * Math.PI * 0.8) * 3.1;
      const ri = Math.ceil(rad);
      for (let oy = -ri; oy <= ri; oy++) for (let ox = -ri; ox <= ri; ox++) {
        const d = Math.hypot(ox, oy);
        if (d > rad) continue;
        const lit = -0.45 * ox / rad - 0.55 * oy / rad + 0.5;
        let c;
        if (q < 0.52) c = lit > 0.35 ? "r" : lit > -0.1 ? "m" : "M";
        else {
          if (Math.hypot(ox + rad * 0.25, oy + rad * 0.25) < rad * 0.35) c = q > 0.72 ? "u" : "W";
          else if (lit > 0.45) c = "p";
          else if (lit > -0.05) c = "r";
          else c = "m";
        }
        put(sx + ox, sy + oy, sz + (rad - d) * 0.35, c);
      }
    }
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 48;
    const phase = (t / 48) * Math.PI * 2;

    // 1. Purple spherical viral capsid shell
    for (let dy = -Math.ceil(R); dy <= Math.ceil(R); dy++) {
      for (let dx = -Math.ceil(R); dx <= Math.ceil(R); dx++) {
        const nx = dx / R, ny = dy / R;
        const rr = nx * nx + ny * ny;
        if (rr > 1) continue;
        const nz = Math.sqrt(Math.max(0, 1 - rr));
        const lit = -0.45 * nx - 0.55 * ny + 0.7 * nz;
        // Subtle shifting cellular grain texture across purple shell
        const tex = Math.sin((nx * 5 + Math.sin(phase) * 0.8)) * Math.cos(ny * 5);
        let c = "h";
        if (lit > 0.70) c = "i";
        else if (lit > 0.25) c = tex > 0.3 ? "i" : "h";
        else if (lit > -0.2) c = tex < -0.35 ? "f" : "g";
        else c = "f";
        if (Math.hypot(nx + 0.34, ny + 0.38) < 0.22) c = "W";
        put(cx + dx, cy + dy, nz * R, c);
      }
    }

    // 2. Small drifting lighter surface nodules
    for (const [bx, by] of [[-7, 4], [1, -6], [7, 2], [0, 8]]) {
      const nx = cx + bx + Math.sin(phase) * 1.8;
      const ny = cy + by + Math.cos(phase + bx) * 1.2;
      const dz = Math.sqrt(Math.max(0, R * R - (nx - cx) ** 2 - (ny - cy) ** 2));
      for (let oy = -2; oy <= 2; oy++) for (let ox = -2; ox <= 2; ox++) {
        if (Math.hypot(ox, oy) > 2.4) continue;
        put(nx + ox, ny + oy, dz + 1.2, ox + oy < -0.5 ? "u" : ox + oy > 1 ? "m" : "p");
      }
    }

    // 3. Radiating flared magenta-pink spikes gently waving in sequence!
    for (let i = 0; i < spikeDirs.length; i++) {
      const sway = 0.16 * Math.sin(phase * 2 - i * 0.65);
      drawSpike(spikeDirs[i], -spikeDirs[i][1] * sway, spikeDirs[i][0] * sway);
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
return virus_iso;
},
function(){
const bloodpressure_iso = (() => {
  // 血圧計　12fps・44コマ
  const canvas = document.createElement("canvas");
  const size = 82;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const pal = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff",
    Q: "#104a64", Z: "#008c9a", z: "#9effe4",
    a: "#15295e", b: "#1552af", c: "#148cef", d: "#4dcfff", n: "#a6f2ff"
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

  const wavePat = [0, 0, 1, -2, 4, 1, 0, 0, 0, 0, 1, -1, 3, 0, 0, 0];

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 44;
    const pump = pulse(t, 3, 17, 24, 41);

    // 1. Short curved gray air tube connecting monitor bottom -> right arm cuff!
    for (let i = 0; i <= 40; i++) {
      const q = i / 40;
      const tx = 28 + q * 31;
      const ty = 55 + Math.sin(q * Math.PI) * 14.5 - q * 5;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy > 4.6) continue;
        put(tx + dx, ty + dy, -1 + (dy < 0 ? 0.5 : 0), dy < -0.6 ? "A" : dy > 1.0 ? "D" : "S");
      }
    }

    // 2. Dark-navy coiled arm cuff cylinder on the right (inflates subtly!)
    const cuffCx = 60.5, cuffCy = 39.5;
    const cRx = 11.5 * (1 + 0.14 * pump), cRy = 18.0 * (1 + 0.08 * pump);
    const cuffLen = 11.0;
    for (let u = 0; u <= cuffLen; u += 0.9) {
      const isFront = u < 1.0;
      for (let a = 0; a < Math.PI * 2; a += 0.08) {
        const px = cuffCx + u * 0.6 + Math.cos(a) * cRx * 0.85;
        const py = cuffCy - u * 0.4 + Math.sin(a) * cRy;
        const ca = Math.cos(a), sa = Math.sin(a);
        const lit = -0.45 * ca - 0.55 * sa;
        if (isFront) {
          // Outer cuff rim lip
          const c = lit > 0.3 ? "S" : lit > -0.2 ? "B" : "D";
          put(px, py, 2 - u * 0.2 + ca * 2, c);
        } else {
          // Curved matte dark-navy wrap body
          let c = lit > 0.4 ? "S" : lit > 0.0 ? "B" : "D";
          if (Math.abs(u - 5.5) < 0.9 && sa > -0.2 && sa < 0.4) c = "a"; // strap seam
          put(px, py, 1.5 - u * 0.2 + ca * 2, c);
        }
      }
    }
    // Dark hollow inside cuff cylinder opening
    for (let dy = -Math.ceil(cRy * 0.72); dy <= Math.ceil(cRy * 0.72); dy++) {
      for (let dx = -Math.ceil(cRx * 0.56); dx <= Math.ceil(cRx * 0.56); dx++) {
        if ((dx / (cRx * 0.56)) ** 2 + (dy / (cRy * 0.72)) ** 2 <= 1) {
          put(cuffCx + dx, cuffCy + dy, 3.0, dx > 0 ? "D" : "K");
        }
      }
    }

    // 3. White angled isometric digital blood-pressure monitor box on left!
    const mCx = 26.0, mCy = 42.5;
    function mProj(u, d, z) {
      // Slightly tilted forward-up like a desk cuff monitor
      return [mCx + u * 0.94 + d * 0.68, mCy + u * 0.22 - z + d * 0.34, 10 - d + u * 0.1 + z * 0.1];
    }
    const HU = 15.5, HZ = 17.5, MD = 10.5;
    for (let d = MD; d >= 0; d -= 0.95) {
      const isFront = d < 0.9;
      for (let z = -HZ; z <= HZ; z += 0.7) {
        for (let u = -HU; u <= HU; u += 0.7) {
          if (!isFront && d < MD - 0.9 && Math.abs(u) < HU - 1 && Math.abs(z) < HZ - 1) continue;
          const cu = Math.max(0, Math.abs(u) - (HU - 2.6));
          const cz = Math.max(0, Math.abs(z) - (HZ - 2.6));
          if (cu * cu + cz * cz > 6.8) continue;

          let c = "C";
          if (!isFront) {
            c = z > HZ - 1.5 ? "W" : u > HU - 1.5 ? "S" : "A";
          } else {
            // Top glossy bevel + front casing
            if (z > HZ - 1.6) c = "W";
            else if (z < -HZ + 1.8) c = "S";
            else if (Math.abs(u) > HU - 1.6) c = u < 0 ? "W" : "A";
            // Recessed glowing blue/teal LCD screen (NO numbers!)
            else if (Math.abs(u) < 11.2 && z > 0.5 && z < 12.2) {
              if (Math.abs(u) > 9.8 || z > 10.8 || z < 1.9) c = "B";
              else c = z > 7.5 ? "Q" : "Z";
            }
            // Big round blue start/stop button below screen
            else if (Math.hypot(u, z + 8.5) < 4.8) {
              const bd = Math.hypot(u, z + 8.5);
              if (bd > 3.9) c = "a";
              else if (pump > 0.7 && bd < 2.2) c = "n";
              else c = u + (z + 8.5) > 0 ? "d" : "c";
            } else {
              c = u < -2 ? "W" : "C";
            }
          }
          const [sx, sy, sz] = mProj(u, d, z);
          put(sx, sy, sz, c);
        }
      }
    }

    // 4. Scrolling glowing cyan-white pulse wave across the LCD screen!
    for (let i = 0; i < 16; i++) {
      const idx = (i + Math.floor(t * 0.7)) % wavePat.length;
      const wz = 6.2 + wavePat[idx] * (0.65 + 0.55 * pump);
      const u = -8.5 + (i / 15) * 17.0;
      const [sx, sy, sz] = mProj(u, -0.2, wz);
      put(sx, sy, sz + 3, "z");
      put(sx, sy + 1, sz + 2.8, "n");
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
return bloodpressure_iso;
},
function(){
const xray_iso = (() => {
  // レントゲン写真　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 82;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const pal = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#497ba9",
    A: "#7baed4", C: "#b4e0fe", W: "#ffffff", Q: "#21486e", a: "#152447"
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

  // Tall upright dark-navy X-ray film sheet tilted slightly in 2:1 isometric view!
  const HU = 19.5, HZ = 28.0, depth = 3.6;
  const cx = 39.5, cy = 41.5;
  function proj(u, d, z) {
    return [cx + u * 0.94 + d * 0.85, cy + u * 0.22 - z + d * 0.42, -d + u * 0.04];
  }

  return function(frame = 0) {
    ink.fill("");
    zbuf.fill(-999);
    data.fill(0);
    const t = frame % 48;
    const scanZ = -24 + (t / 48) * 52;

    // 1. Film thin metallic edge thickness + dark translucent navy sheet
    for (let d = depth; d >= 0; d -= 0.9) {
      const isFront = d < 0.8;
      for (let z = -HZ; z <= HZ; z += 0.65) {
        for (let u = -HU; u <= HU; u += 0.65) {
          if (!isFront && d < depth - 0.8 && Math.abs(u) < HU - 1 && Math.abs(z) < HZ - 1) continue;
          let c = "a";
          if (!isFront) {
            c = z > HZ - 1.5 ? "S" : "B";
          } else {
            const isBorder = Math.abs(u) > HU - 2.0 || Math.abs(z) > HZ - 2.0;
            if (isBorder) {
              c = z > HZ - 2.0 && u < 10 ? "A" : "B";
            } else {
              // Subtle dark lung silhouette cavities flanking spine
              const lungL = Math.hypot((u + 7.5) / 6.2, (z - 3) / 13.0);
              const lungR = Math.hypot((u - 7.5) / 6.2, (z - 3) / 13.0);
              c = (lungL < 1 || lungR < 1) ? "Q" : "a";
              // Scanning soft cyan light band sweeping from bottom to top
              const sd = Math.abs(z - scanZ);
              if (sd < 2.2) c = (lungL < 1 || lungR < 1) ? "S" : "Q";
            }
          }
          const [sx, sy, sz] = proj(u, d, z);
          put(sx, sy, sz, c);
        }
      }
    }

    // 2. Crisp chest radiograph skeleton rendered cleanly on front face (spine, clavicles, rib arcs!)
    function boneDot(u, z, rad, baseCol = "A") {
      const sd = Math.abs(z - scanZ);
      const c = sd < 2.6 ? "W" : sd < 6.5 ? "C" : baseCol;
      for (let dz = -rad; dz <= rad; dz += 0.6) {
        for (let du = -rad; du <= rad; du += 0.6) {
          if (Math.hypot(du, dz) > rad) continue;
          const [sx, sy, sz] = proj(u + du, -0.2, z + dz);
          put(sx, sy, sz + 2.0, c);
        }
      }
    }

    // Segmented central spine column
    for (let z = -22; z <= 21; z += 4.2) {
      boneDot(0, z, 2.2, "C");
      boneDot(0, z + 1.8, 1.3, "S");
    }
    // Arched collarbones (clavicles) sweeping up-left and up-right
    for (const side of [-1, 1]) {
      for (let q = 0; q <= 1; q += 0.08) {
        const u = side * (2.5 + q * 11.5);
        const z = 14.5 + Math.sin(q * Math.PI) * 2.2;
        boneDot(u, z, 1.25, "A");
      }
    }
    // 5 pairs of gracefully curved symmetric ribs wrapping outward from spine!
    for (let r = 0; r < 5; r++) {
      const z0 = 10.5 - r * 5.0;
      const wMax = 11.5 + (r < 3 ? r * 1.4 : (4 - r) * 0.6);
      for (const side of [-1, 1]) {
        for (let q = 0; q <= 1; q += 0.06) {
          const u = side * (2.0 + Math.sin(q * Math.PI * 0.65) * wMax);
          const z = z0 - q * 3.4 + Math.sin(q * Math.PI) * 1.1;
          boneDot(u, z, 1.15, q < 0.7 ? "A" : "S");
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
return xray_iso;
},
function(){
const petridish_iso = (() => {
  // シャーレ　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 82;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const pal = {
    K: "#201729", B: "#505478", S: "#788eb7", A: "#abc4e5",
    C: "#daeefe", W: "#fffefb",
    J: "#ad531d", O: "#d97a12", T: "#f79f2a", G: "#ffc523",
    Y: "#ffed76", I: "#ffe1ab", F: "#fffbd0"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(pal)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  const cx = 41, cy = 39;
  const rx = 30.0, asp = 0.48, ry = rx * asp;
  const wallH = 11.5;

  // Bacterial colony specs on agar surface (normalized offset u, v inside dish)
  const colonies = [
    [-0.20, -0.10, 0, 5.2],
    [0.34, -0.22, 7, 4.4],
    [0.24, 0.28, 14, 4.8],
    [-0.44, 0.22, 20, 3.8],
    [-0.02, -0.42, 25, 3.3],
    [0.52, 0.05, 11, 3.1]
  ];

  return function(frame = 0) {
    ink.fill("");
    data.fill(0);
    const t = frame % 54;

    // 1. Shallow clear glass outer side wall (showing warm amber agar inside!)
    for (let y = Math.floor(cy); y <= Math.ceil(cy + ry + wallH + 1); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const u = (x - cx) / rx;
        if (Math.abs(u) > 1) continue;
        const rimTop = cy + Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        const rimBot = rimTop + wallH;
        if (y < rimTop || y > rimBot) continue;
        const depth = (y - rimTop) / wallH;
        let c = "A";
        if (Math.abs(u) > 0.89) c = u < 0 ? "C" : "B";
        else if (depth > 0.78) c = u < 0.2 ? "C" : "S";
        else if (depth > 0.30) c = u < -0.35 ? "T" : u < 0.35 ? "O" : "J";
        else c = u < -0.25 ? "W" : "C";
        ink[y * size + x] = c;
      }
    }

    // 2. Back interior thin blue-glass wall rim
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        const rr = nx * nx + ny * ny;
        if (rr > 1) continue;
        let c = "A";
        if (rr > 0.86) c = nx + ny < 0 ? "C" : "S";
        else c = ny < -0.35 ? "A" : "C";
        ink[y * size + x] = c;
      }
    }

    // 3. Pale amber agar gel surface sitting slightly below glass rim
    const agarY = cy + 3.2, agarRx = rx - 2.2, agarRy = agarRx * asp;
    for (let y = Math.floor(agarY - agarRy - 1); y <= Math.ceil(agarY + agarRy + 1); y++) {
      for (let x = Math.ceil(cx - agarRx); x <= Math.floor(cx + agarRx); x++) {
        const nx = (x - cx) / agarRx, ny = (y - agarY) / agarRy;
        const rr = nx * nx + ny * ny;
        if (rr > 1) continue;
        let c = "I";
        if (rr > 0.86) c = ny < 0 ? "G" : "T";
        else if (Math.hypot(nx + 0.25, ny + 0.18) < 0.42) c = "F";
        else if (nx + ny > 0.48) c = "G";
        ink[y * size + x] = c;
      }
    }

    // 4. Expanding & fading creamy-white bacterial colonies on agar surface
    for (const [cu, cv, delay, maxR] of colonies) {
      const grow = pulse(t, delay, delay + 14, 38, 53);
      const rad = 1.0 + maxR * (0.2 + 0.8 * grow);
      const px0 = cx + cu * agarRx, py0 = agarY + cv * agarRy;
      for (let dy = -Math.ceil(rad * asp); dy <= Math.ceil(rad * asp); dy++) {
        for (let dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx++) {
          const d = Math.hypot(dx / rad, dy / (rad * asp + 0.3));
          if (d > 1) continue;
          const xx = Math.round(px0 + dx), yy = Math.round(py0 + dy);
          if (Math.hypot((xx - cx) / agarRx, (yy - agarY) / agarRy) > 0.94) continue;
          const c = d > 0.8 ? "O" : d > 0.56 ? "Y" : d < 0.28 && grow > 0.25 ? "W" : "F";
          ink[yy * size + xx] = c;
        }
      }
    }

    // 5. Crisp translucent front glass rim arc + specular vertical glints
    for (let a = 0; a <= Math.PI * 2; a += 0.025) {
      const x = Math.round(cx + Math.cos(a) * (rx - 0.5));
      const y = Math.round(cy + Math.sin(a) * (ry - 0.2));
      const front = Math.sin(a) >= 0;
      if (front) {
        ink[y * size + x] = Math.cos(a) < 0.2 ? "W" : "C";
        ink[(y + 1) * size + x] = "A";
      } else {
        ink[y * size + x] = "C";
      }
    }
    // Diagonal front glass wall shine streaks
    for (let k = 0; k < 6; k++) {
      ink[Math.round(cy + ry * 0.8 + k * 0.9) * size + Math.round(cx - 18 + k * 0.7)] = "W";
      ink[Math.round(cy + ry * 0.9 + k * 0.7) * size + Math.round(cx - 14 + k * 0.5)] = "C";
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
return petridish_iso;
},
function(){
const spiritlamp_iso = (() => {
  // アルコールランプ　12fps・36コマ
  const canvas = document.createElement("canvas");
  const size = 82;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const pal = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff",
    J: "#af5126", T: "#f6a454", I: "#ffe1a0", F: "#fff4d0",
    Q: "#104a64", b: "#1552af", c: "#148cef", d: "#4dcfff", n: "#a6f2ff"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(pal)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);

  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) ink[yi * size + xi] = c;
  }
  function oval(c, cx, cy, rx, ry) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry;
      const sp = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - sp); x <= Math.floor(cx + sp); x++) dot(c, x, y);
    }
  }

  const cx = 41, botY = 66, topY = 39, maxR = 23.0, asp = 0.44;
  function lampR(y) {
    const q = Math.max(0, Math.min(1, (y - topY) / (botY - topY)));
    // Cute broad faceted alcohol lamp glass dome silhouette
    if (q < 0.28) return 9.5 + (q / 0.28) * 13.5;
    if (q < 0.72) return maxR;
    return maxR - ((q - 0.72) / 0.28) * 5.0;
  }

  return function(frame = 0) {
    ink.fill("");
    data.fill(0);
    const t = frame % 36;
    const sway = Math.sin((t / 36) * Math.PI * 4) * 2.4;
    const heat = Math.sin((t / 36) * Math.PI * 6);

    // 1. Thick isometric clear glass base ring
    for (let y = botY + 3; y >= botY - 2; y--) {
      oval(y >= botY + 2 ? "B" : y >= botY ? "S" : "A", cx, y, 18.2, 18.2 * asp);
    }

    // 2. Rounded clear glass reservoir filled with pale sky-blue alcohol!
    const liqY = 47.0;
    for (let y = topY; y <= botY + 1; y++) {
      const r = lampR(y);
      const ry = r * asp;
      for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
        const u = (x - cx) / r;
        const botArc = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (18.0 * asp) - 1.0;
        if (y > botArc + 1.5) continue;
        if (Math.abs(u) > 0.87) {
          dot(u < 0 ? "C" : "S", x, y);
        } else if (y < liqY) {
          // Empty upper clear glass dome
          dot(u < -0.3 ? "C" : u > 0.5 ? "S" : "A", x, y);
        } else {
          // Pale sky-blue alcohol liquid volume
          const d = (y - liqY) / Math.max(1, botArc - liqY);
          if (d > 0.84) dot("b", x, y);
          else if (u < -0.32) dot(d < 0.45 ? "n" : "d", x, y);
          else if (u < 0.35) dot(d < 0.55 ? "d" : "c", x, y);
          else dot(d < 0.5 ? "c" : "b", x, y);
        }
      }
    }

    // 3. Alcohol liquid elliptical meniscus surface
    const liqR = lampR(liqY) - 2.6;
    oval("n", cx, liqY, liqR, liqR * asp);
    oval("d", cx + 2, liqY + 0.6, liqR * 0.65, liqR * asp * 0.65);

    // Glossy glass shoulder & wall reflections responding to the flame!
    const sShift = Math.round(sway * 0.35);
    for (let k = 0; k < 14; k++) {
      const y = 43 + k;
      const r = lampR(y);
      dot("W", cx - r * 0.64 + (k < 4 ? sShift : 0), y);
      if (k < 10) dot("W", cx - r * 0.64 + 1 + (k < 4 ? sShift : 0), y);
      if (k > 2 && k < 11) dot("C", cx + r * 0.68, y);
    }

    // 4. Gold/brass collar neck holder + white cotton wick
    const colY = 36.5;
    for (let y = colY + 2; y >= colY - 3; y--) {
      for (let x = cx - 9; x <= cx + 9; x++) {
        const u = (x - cx) / 9;
        const dy = (y - colY);
        if (u * u + (dy / 4.2) ** 2 > 1.4) continue;
        dot(u < -0.3 ? "F" : u < 0.25 ? "I" : u < 0.65 ? "T" : "J", x, y);
      }
    }
    oval("F", cx, colY - 3, 7.6, 3.2);
    oval("T", cx, colY - 3, 5.2, 2.2);
    // White cloth wick
    for (let y = 29; y <= 34; y++) {
      dot("C", cx - 1, y);
      dot("W", cx, y);
      dot("D", cx + 1, y);
    }

    // 5. Dancing slender blue flame with bright glowing inner core!
    const fBaseY = 30.5;
    const fHeight = 20.5 + heat * 1.6;
    for (let h = 0; h <= fHeight; h++) {
      const q = h / fHeight; // 0 base -> 1 flickering tip
      const hw = q < 0.35
        ? 4.2 + (q / 0.35) * 2.6
        : 6.8 * Math.pow(1 - (q - 0.35) / 0.65, 1.15);
      const fx = cx + sway * q * q;
      const fy = fBaseY - h;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const ad = Math.abs(dx) / Math.max(0.5, hw);
        let c = "c";
        if (q < 0.56 && ad < 0.42) c = q < 0.35 ? "W" : "n";
        else if (ad < 0.65) c = "d";
        else if (ad < 0.85) c = "c";
        else c = "Q";
        dot(c, fx + dx, fy);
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
return spiritlamp_iso;
}
]);
