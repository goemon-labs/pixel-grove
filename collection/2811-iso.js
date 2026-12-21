window.pixelBatch("2811-iso",[
function(){
const mittens_iso = (() => {
  // ミトン手袋　12fps・48コマ（アイソメトリック）
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "r0", "r1", "r2", "r3", "w0", "w1", "w2", "w3"];
  const colors = {
    K: "#28101c",
    r0: "#761224", r1: "#b01e30", r2: "#e03242", r3: "#fc6c72",
    w0: "#8a9ec6", w1: "#bccee8", w2: "#eaf2fc", w3: "#fffefc"
  };
  const idx = {};
  const pal32 = new Uint32Array(keys.length);
  for (let i = 1; i < keys.length; i++) {
    idx[keys[i]] = i;
    const n = parseInt(colors[keys[i]].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = idx.K;
  const LEN = size * size;
  const ink = new Uint8Array(LEN);
  const zbuf = new Float32Array(LEN);

  const cosY = Math.cos(-0.22), sinY = Math.sin(-0.22);
  const cosP = Math.cos(0.32), sinP = Math.sin(0.32);
  const cx = 41, cy = 43;

  function put(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const p = yi * size + xi;
    if (z >= zbuf[p]) { zbuf[p] = z; ink[p] = c; }
  }
  function proj(px, py, pz) {
    const rx = px * cosY + pz * sinY;
    const rz = -px * sinY + pz * cosY;
    const ry = py * cosP + rz * sinP;
    const rz2 = -py * sinP + rz * cosP;
    return [cx + rx, cy + ry, rz2];
  }
  function lightOf(nx, ny, nz) {
    const rx = nx * cosY + nz * sinY;
    const rz = -nx * sinY + nz * cosY;
    const ry = ny * cosP + rz * sinP;
    const rz2 = -ny * sinP + rz * cosP;
    return rx * -0.45 + ry * -0.52 + rz2 * 0.72;
  }

  function drawMitten(ox, oz, thumbDir, angle, puff) {
    const ca = Math.cos(angle), sa = Math.sin(angle);
    function plotM(lx, ly, lz, c) {
      // Pivot near wrist (ly = 16)
      const dy = ly - 16;
      const rx = lx * ca - dy * sa;
      const ry = 16 + lx * sa + dy * ca;
      const p = proj(ox + rx, ry, oz + lz);
      put(Math.round(p[0]), Math.round(p[1]), p[2], c);
    }

    // 1. Plump red knit mitten body (ellipsoid pillow)
    for (let i = 0; i <= 58; i++) {
      const th = (i / 58) * Math.PI;
      const y = -4.5 - Math.cos(th) * 16.5;
      if (y > 10.5) continue;
      const sr = Math.sin(th);
      const rx = sr * 10.4;
      const rz = sr * 6.4;
      for (let j = 0; j < 78; j++) {
        const a = (j / 78) * Math.PI * 2;
        const cA = Math.cos(a), sA = Math.sin(a);
        const lx = cA * rx, lz = sA * rz;
        const knit = ((i + j) & 1) === 0;
        const l = lightOf(cA * sr, -Math.cos(th), sA * sr);
        let c;
        if (l < -0.25) c = idx.r0;
        else if (l < 0.14) c = knit ? idx.r0 : idx.r1;
        else if (l > 0.56) c = idx.r3;
        else c = knit ? idx.r2 : idx.r1;

        // Crisp white snowflake on front face (+z)
        if (sA > 0.45 && y > -13 && y < 3 && Math.abs(lx) <= 6.2) {
          const sx = Math.round(lx), sy = Math.round(y + 5.5);
          const ax = Math.abs(sx), ay = Math.abs(sy);
          const flake =
            (ax === 0 && ay <= 4) || (ay === 0 && ax <= 4) ||
            (ax === ay && ax <= 3) || (ax === 1 && ay === 3) || (ax === 3 && ay === 1);
          if (flake) c = sx + sy > 2 ? idx.w1 : idx.w3;
        }
        plotM(lx, y, lz, c);
      }
    }

    // 2. Outward plump thumb pillow
    const rotT = thumbDir === -1 ? 0.58 : -0.58;
    const ct = Math.cos(rotT), st = Math.sin(rotT);
    for (let i = 0; i <= 34; i++) {
      const th = (i / 34) * Math.PI;
      const sr = Math.sin(th), yc = -Math.cos(th) * 8.2;
      for (let j = 0; j < 44; j++) {
        const a = (j / 44) * Math.PI * 2;
        const cA = Math.cos(a), sA = Math.sin(a);
        const tx = cA * sr * 4.8, tz = sA * sr * 4.4;
        const lx = thumbDir * 9.8 + (tx * ct - yc * st);
        const ly = 2.0 + (tx * st + yc * ct);
        const l = lightOf(cA * sr, -Math.cos(th), sA * sr);
        plotM(lx, ly, tz, l < -0.2 ? idx.r0 : (l > 0.5 ? idx.r3 : (l < 0.12 ? idx.r1 : idx.r2)));
      }
    }

    // 3. Fluffy white vertical-ribbed wrist cuff
    for (let i = 0; i <= 26; i++) {
      const s = i / 26;
      const y = 9.0 + s * 12.0;
      const bulge = Math.sin(s * Math.PI) * 1.1;
      const rx = 10.6 + puff * 0.7 + bulge;
      const rz = 7.4 + puff * 0.4 + bulge * 0.7;
      for (let j = 0; j < 82; j++) {
        const a = (j / 82) * Math.PI * 2;
        const cA = Math.cos(a), sA = Math.sin(a);
        const rib = Math.sin(a * 14);
        const l = lightOf(cA, 0.05, sA);
        let c = idx.w1;
        if (s < 0.1 || s > 0.92 || rib < -0.35 || l < -0.35) c = idx.w0;
        else if (rib > 0.3 && l > 0.1) c = s < 0.45 ? idx.w3 : idx.w2;
        else if (rib > 0.05 && l > 0) c = idx.w2;
        plotM(cA * (rx + rib * 0.45), y, sA * (rz + rib * 0.35), c);
      }
    }
    // Dark wrist cavity underside
    for (let r = 0; r <= 7.8; r += 1.0) {
      for (let j = 0; j < 32; j++) {
        const a = (j / 32) * Math.PI * 2;
        plotM(Math.cos(a) * r, 21.0, Math.sin(a) * r * 0.68, idx.w0);
      }
    }
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    drawMitten(-16.2, 2.0, -1, Math.sin(ph) * 0.12 - 0.06, Math.sin(ph) * 0.6);
    drawMitten(16.2, -2.0, 1, -Math.sin(ph + 1.0) * 0.12 + 0.06, Math.sin(ph + 1.0) * 0.6);

    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const p = row + x;
        let c = ink[p];
        if (!c && (ink[p - 1] || ink[p + 1] || ink[p - size] || ink[p + size])) c = K;
        if (c) data[p] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return mittens_iso;
},
function(){
const pajamas_iso = (() => {
  // パジャマ　12fps・48コマ（アイソメトリック）
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "s0", "s1", "s2", "s3", "w0", "w1", "b0", "b1"];
  const colors = {
    K: "#1c223a",
    s0: "#5e86b2", s1: "#88b2de", s2: "#b0d4f4", s3: "#d6ecfc",
    w0: "#c2d0e6", w1: "#fafcff", b0: "#7a88a6", b1: "#e8f0fc"
  };
  const idx = {};
  const pal32 = new Uint32Array(keys.length);
  for (let i = 1; i < keys.length; i++) {
    idx[keys[i]] = i;
    const n = parseInt(colors[keys[i]].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = idx.K;
  const LEN = size * size;
  const ink = new Uint8Array(LEN);
  const zbuf = new Float32Array(LEN);

  const cosY = Math.cos(-0.32), sinY = Math.sin(-0.32);
  const cosP = Math.cos(0.30), sinP = Math.sin(0.30);
  const cx = 41, cy = 41;

  function put(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const p = yi * size + xi;
    if (z >= zbuf[p]) { zbuf[p] = z; ink[p] = c; }
  }
  function proj(px, py, pz) {
    const rx = px * cosY + pz * sinY;
    const rz = -px * sinY + pz * cosY;
    const ry = py * cosP + rz * sinP;
    const rz2 = -py * sinP + rz * cosP;
    return [cx + rx, cy + ry, rz2];
  }
  function plot3(px, py, pz, c) {
    const p = proj(px, py, pz);
    put(Math.round(p[0]), Math.round(p[1]), p[2], c);
  }
  function lightOf(nx, ny, nz) {
    const rx = nx * cosY + nz * sinY;
    const rz = -nx * sinY + nz * cosY;
    const ry = ny * cosP + rz * sinP;
    const rz2 = -ny * sinP + rz * cosP;
    return rx * -0.48 + ry * -0.48 + rz2 * 0.73;
  }
  function stripe(a, l) {
    const isW = ((Math.round((a / (Math.PI * 2)) * 28)) & 3) === 0;
    if (isW) return l < -0.15 ? idx.w0 : idx.w1;
    if (l < -0.22) return idx.s0;
    if (l < 0.08) return idx.s1;
    if (l > 0.42) return idx.s3;
    return idx.s2;
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const swayTop = Math.sin(ph) * 1.8;
    const swayLeg = Math.sin(ph - 0.8) * 2.0;
    const pktBob = Math.sin(ph * 2) * 0.9;

    // 1. Pajama trousers (two-piece gap below shirt!)
    // Waistband
    for (let i = 0; i <= 10; i++) {
      const s = i / 10;
      const y = 4.5 + s * 4.0;
      for (let j = 0; j < 92; j++) {
        const a = (j / 92) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const l = lightOf(ca, 0.1, sa);
        plot3(ca * 13.0, y, sa * 8.6, s < 0.25 ? idx.w1 : (l < -0.2 ? idx.s0 : idx.s1));
      }
    }
    for (let r = 0; r <= 12.2; r += 1.0) {
      for (let j = 0; j < 40; j++) {
        const a = (j / 40) * Math.PI * 2;
        plot3(Math.cos(a) * r, 5.2, Math.sin(a) * r * 0.65, idx.s0);
      }
    }
    // Twin legs
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 44; i++) {
        const u = i / 44;
        const y = 8.5 + u * 21.5;
        const lx = side * (6.8 + u * 0.9) + swayLeg * u * u;
        const rx = 5.9 - u * 0.4, rz = 5.2 - u * 0.3;
        for (let j = 0; j < 46; j++) {
          const a = (j / 46) * Math.PI * 2;
          const ca = Math.cos(a), sa = Math.sin(a);
          const l = lightOf(ca, 0.05, sa);
          let c = u > 0.87 && u < 0.92 ? idx.w1 : (u >= 0.92 ? (l < -0.15 ? idx.s0 : idx.s1) : stripe(a, l));
          plot3(lx + ca * rx, y, sa * rz, c);
        }
      }
    }

    // 2. Long-sleeve pajama shirt (4px gap above pants!)
    for (let r = 0; r <= 7.2; r += 0.75) {
      for (let j = 0; j < 36; j++) {
        const a = (j / 36) * Math.PI * 2;
        plot3(Math.cos(a) * r, -27.5, Math.sin(a) * r * 0.66, idx.s0);
      }
    }
    for (let i = 0; i <= 58; i++) {
      const u = i / 58;
      const y = -28.0 + u * 28.0;
      const sh = swayTop * 0.55 * u * u;
      const rx = 13.0 + u * 1.4, rz = 8.8 + u * 0.9;
      for (let j = 0; j < 102; j++) {
        const a = (j / 102) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const l = lightOf(ca, u < 0.08 ? -0.4 : 0.05, sa);
        let c = stripe(a, l);
        if (u > 0.94) c = idx.w1;
        else if (u > 0.89) c = l < -0.15 ? idx.s0 : idx.s1;
        if (sa > 0.88 && u > 0.24) {
          if (Math.abs(ca) < 0.06) c = idx.w1;
          else if (Math.abs(ca - 0.08) < 0.05) c = idx.s0;
        }
        plot3(ca * rx + sh, y, sa * rz, c);
      }
    }
    // Sleeves with white cuff piping
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 42; i++) {
        const u = i / 42;
        const ax = side * (13.6 + u * 9.8) + swayTop * 0.8 * u * u;
        const ay = -25.0 + u * 24.5;
        const az = u * 2.0;
        const rx = 4.9 - u * 0.5, rz = 4.5 - u * 0.4;
        for (let j = 0; j < 40; j++) {
          const a = (j / 40) * Math.PI * 2;
          const ca = Math.cos(a), sa = Math.sin(a);
          const l = lightOf(ca * 0.8, -0.1, sa * 0.8);
          let c = u > 0.84 && u < 0.91 ? idx.w1 : (u >= 0.91 ? (l < -0.15 ? idx.s0 : idx.s1) : stripe(a, l));
          plot3(ax + ca * rx, ay, az + sa * rz, c);
        }
      }
    }

    // 3. Cute rounded notched pajama collar with white piping
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 18; i++) {
        const k = i / 18;
        const y = -28.0 + k * 9.0;
        const x0 = side * (2.2 + k * 0.5);
        const x1 = side * (8.4 + Math.sin(k * Math.PI * 0.8) * 1.8);
        for (let s = 0; s <= 1; s += 0.14) {
          const px = x0 + (x1 - x0) * s;
          const edge = s < 0.16 || s > 0.84 || k > 0.88;
          plot3(px, y, 8.8 - Math.abs(px) * 0.15, edge ? idx.w1 : (side === 1 ? idx.s1 : idx.s3));
        }
      }
    }

    // 4. Pearl buttons & bouncing chest pocket with white piping
    for (const by of [-17, -11, -5]) {
      const p = proj(0.2, by, 9.6);
      const bx = Math.round(p[0]), bby = Math.round(p[1]);
      put(bx, bby, p[2] + 1.5, idx.b1);
      put(bx + 1, bby, p[2] + 1.5, idx.b0);
      put(bx, bby + 1, p[2] + 1.5, idx.b0);
    }
    for (let dy = 0; dy <= 6.5; dy += 0.65) {
      for (let dx = 0; dx <= 6.5; dx += 0.65) {
        const edge = dx < 0.6 || dx > 5.9 || dy > 5.9;
        const c = dy < 0.8 ? idx.w1 : (edge ? idx.s0 : (dx % 2.6 < 0.8 ? idx.w1 : idx.s3));
        plot3(4.2 + dx, -18.5 + pktBob + dy, 9.1 - dx * 0.18, c);
      }
    }

    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const p = row + x;
        let c = ink[p];
        if (!c && (ink[p - 1] || ink[p + 1] || ink[p - size] || ink[p + size])) c = K;
        if (c) data[p] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pajamas_iso;
},
function(){
const cardigan_iso = (() => {
  // カーディガン　12fps・48コマ（アイソメトリック）
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "c0", "c1", "c2", "c3", "c4", "w0", "w1", "w2"];
  const colors = {
    K: "#30241c",
    c0: "#9a8266", c1: "#c2ac8c", c2: "#e4d2b2", c3: "#f4e8ce", c4: "#fffaec",
    w0: "#522e16", w1: "#8c5228", w2: "#c68648"
  };
  const idx = {};
  const pal32 = new Uint32Array(keys.length);
  for (let i = 1; i < keys.length; i++) {
    idx[keys[i]] = i;
    const n = parseInt(colors[keys[i]].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = idx.K;
  const LEN = size * size;
  const ink = new Uint8Array(LEN);
  const zbuf = new Float32Array(LEN);

  const cosY = Math.cos(-0.36), sinY = Math.sin(-0.36);
  const cosP = Math.cos(0.32), sinP = Math.sin(0.32);
  const cx = 41, cy = 42;

  function put(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const p = yi * size + xi;
    if (z >= zbuf[p]) { zbuf[p] = z; ink[p] = c; }
  }
  function proj(px, py, pz) {
    const rx = px * cosY + pz * sinY;
    const rz = -px * sinY + pz * cosY;
    const ry = py * cosP + rz * sinP;
    const rz2 = -py * sinP + rz * cosP;
    return [cx + rx, cy + ry, rz2];
  }
  function plot3(px, py, pz, c) {
    const p = proj(px, py, pz);
    put(Math.round(p[0]), Math.round(p[1]), p[2], c);
  }
  function lightOf(nx, ny, nz) {
    const rx = nx * cosY + nz * sinY;
    const rz = -nx * sinY + nz * cosY;
    const ry = ny * cosP + rz * sinP;
    const rz2 = -ny * sinP + rz * cosP;
    return rx * -0.48 + ry * -0.50 + rz2 * 0.72;
  }
  function creamSh(l) {
    if (l > 0.56) return idx.c4;
    if (l > 0.25) return idx.c3;
    if (l > -0.05) return idx.c2;
    if (l > -0.34) return idx.c1;
    return idx.c0;
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const breeze = Math.sin(ph) * 2.6;

    // 1. Dark back neck inner collar visible behind open V
    for (let i = 0; i <= 20; i++) {
      const y = -26 + i * 0.85;
      for (let x = -7; x <= 7; x += 0.8) {
        plot3(x, y, -7.2 + Math.abs(x) * 0.3, idx.c0);
      }
    }

    // 2. Open-front cable-knit cardigan torso (gap in front!)
    for (let i = 0; i <= 92; i++) {
      const s = i / 92;
      const y = -25.5 + s * 51.0;
      const rx = s < 0.16 ? 12.2 + (s / 0.16) * 4.4 : 16.6;
      const rz = s < 0.16 ? 8.2 + (s / 0.16) * 2.4 : 10.6;
      const gap = s < 0.36 ? 0.14 + (0.36 - s) * 0.85 : 0.14 + Math.max(0, (s - 0.65) * 0.45) + Math.abs(breeze) * 0.03 * s;
      const sh = breeze * 0.7 * Math.pow(Math.max(0, (s - 0.32) / 0.68), 1.4);
      const isHem = s > 0.88;
      for (let j = 0; j < 118; j++) {
        const a = (j / 118) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        // Open front V-gap!
        if (sa > 0.45 && Math.abs(ca) < gap) continue;
        const l = lightOf(ca, s < 0.1 ? -0.45 : 0.05, sa);
        const isPlacket = sa > 0.45 && Math.abs(Math.abs(ca) - gap) < 0.15;
        let c;
        if (isHem) {
          const rib = Math.sin(a * 28);
          c = s < 0.90 ? idx.c0 : (rib < -0.25 ? idx.c0 : (rib > 0.35 ? creamSh(l + 0.25) : creamSh(l)));
        } else if (isPlacket) {
          c = creamSh(l + 0.2);
        } else {
          const col = Math.abs(ca) - 0.50;
          const twist = Math.sin(i * 0.45 + col * 10);
          const isCable = Math.abs(col) < 0.16;
          if (isCable) c = creamSh(l + twist * 0.28);
          else c = creamSh(l + (((i + j) & 1) === 0 ? 0.06 : -0.06));
          // Patch pockets
          if (s > 0.60 && s < 0.80 && sa > 0.35 && Math.abs(Math.abs(ca) - 0.62) < 0.19) {
            if (s < 0.63) c = idx.c4;
            else if (Math.abs(Math.abs(ca) - 0.62) > 0.16 || s > 0.78) c = idx.c0;
          }
        }
        const sideShift = sa > 0.45 ? sh * (ca > 0 ? 1.1 : 0.7) : sh * 0.5;
        plot3(ca * rx + sideShift, y, sa * rz, c);
      }
    }

    // 3. Cozy knit sleeves swaying gently
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 54; i++) {
        const u = i / 54;
        const ax = side * (15.4 + u * 8.4) + breeze * Math.pow(u, 1.45) * (side === 1 ? 1.0 : 0.85);
        const ay = -19.5 + u * 38.0;
        const az = u * 2.8;
        const rx = 5.4 - u * 0.9, rz = 5.0 - u * 0.8;
        const isCuff = u > 0.86;
        for (let j = 0; j < 42; j++) {
          const a = (j / 42) * Math.PI * 2;
          const ca = Math.cos(a), sa = Math.sin(a);
          const rib = Math.sin(a * 12);
          const l = lightOf(ca * 0.8, -0.1, sa * 0.8);
          let c = isCuff ? (rib < -0.25 ? idx.c0 : creamSh(l + 0.12)) : creamSh(l + (rib > 0.35 ? 0.15 : ((i + j) & 1 ? -0.08 : 0.02)));
          plot3(ax + ca * rx, ay, az + sa * rz, c);
        }
      }
    }

    // 4. Warm round wooden buttons down viewer's left placket
    for (const s of [0.38, 0.53, 0.68, 0.82]) {
      const by = -25.5 + s * 51.0;
      const sh = breeze * 0.55 * Math.pow(Math.max(0, (s - 0.32) / 0.68), 1.4);
      const p = proj(-3.4 + sh, by, 11.2);
      const bx = Math.round(p[0]), bby = Math.round(p[1]);
      put(bx, bby, p[2] + 1.5, idx.w2);
      put(bx + 1, bby, p[2] + 1.5, idx.w1);
      put(bx, bby + 1, p[2] + 1.5, idx.w1);
      put(bx + 1, bby + 1, p[2] + 1.5, idx.w0);
    }

    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const p = row + x;
        let c = ink[p];
        if (!c && (ink[p - 1] || ink[p + 1] || ink[p - size] || ink[p + size])) c = K;
        if (c) data[p] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cardigan_iso;
},
function(){
const denimjacket_iso = (() => {
  // デニムジャケット　12fps・48コマ（アイソメトリック）
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "d0", "d1", "d2", "d3", "d4", "st", "c0", "c1", "c2", "sp"];
  const colors = {
    K: "#18182a",
    d0: "#223458", d1: "#365280", d2: "#5276a8", d3: "#769cca", d4: "#a4c2e4",
    st: "#c6923e", c0: "#7a3e1a", c1: "#d67e3a", c2: "#ffdc98", sp: "#fffcf0"
  };
  const idx = {};
  const pal32 = new Uint32Array(keys.length);
  for (let i = 1; i < keys.length; i++) {
    idx[keys[i]] = i;
    const n = parseInt(colors[keys[i]].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = idx.K;
  const LEN = size * size;
  const ink = new Uint8Array(LEN);
  const zbuf = new Float32Array(LEN);

  const cosY = Math.cos(-0.36), sinY = Math.sin(-0.36);
  const cosP = Math.cos(0.32), sinP = Math.sin(0.32);
  const cx = 41, cy = 41;

  function put(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const p = yi * size + xi;
    if (z >= zbuf[p]) { zbuf[p] = z; ink[p] = c; }
  }
  function proj(px, py, pz) {
    const rx = px * cosY + pz * sinY;
    const rz = -px * sinY + pz * cosY;
    const ry = py * cosP + rz * sinP;
    const rz2 = -py * sinP + rz * cosP;
    return [cx + rx, cy + ry, rz2];
  }
  function plot3(px, py, pz, c) {
    const p = proj(px, py, pz);
    put(Math.round(p[0]), Math.round(p[1]), p[2], c);
  }
  function lightOf(nx, ny, nz) {
    const rx = nx * cosY + nz * sinY;
    const rz = -nx * sinY + nz * cosY;
    const ry = ny * cosP + rz * sinP;
    const rz2 = -ny * sinP + rz * cosP;
    return rx * -0.48 + ry * -0.50 + rz2 * 0.72;
  }
  function denimSh(l, wash) {
    if (wash && l > 0.56) return idx.d4;
    if (l > 0.62) return idx.d4;
    if (l > 0.30) return idx.d3;
    if (l > -0.02) return idx.d2;
    if (l > -0.34) return idx.d1;
    return idx.d0;
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const cuffSway = Math.sin(ph) * 1.6;
    const collarLift = Math.sin(ph * 2) * 0.9;
    const active = ((t / N) * 12) % 12;

    // 1. Hollow neck back cavity
    for (let r = 0; r <= 7.8; r += 0.75) {
      for (let j = 0; j < 36; j++) {
        const a = (j / 36) * Math.PI * 2;
        plot3(Math.cos(a) * r, -24.0, Math.sin(a) * r * 0.68, idx.d0);
      }
    }

    // 2. Structured denim torso with vintage wash & golden-ochre V-seams
    for (let i = 0; i <= 88; i++) {
      const s = i / 88;
      const y = -23.5 + s * 46.5;
      const rx = s < 0.16 ? 13.0 + (s / 0.16) * 3.8 : (s > 0.88 ? 16.2 - (s - 0.88) * 8 : 16.8);
      const rz = s < 0.16 ? 8.8 + (s / 0.16) * 2.2 : 10.6;
      for (let j = 0; j < 114; j++) {
        const a = (j / 114) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const twill = ((i + j) & 1) === 0;
        const l = lightOf(ca, s < 0.1 ? -0.4 : 0.05, sa) + (twill ? 0.06 : -0.06);
        const wash = sa > 0.45 && s > 0.15 && s < 0.65 && Math.abs(ca) > 0.18 && Math.abs(ca) < 0.65;
        let c = denimSh(l, wash);

        // Waistband seam stitch
        if (s > 0.86 && s < 0.895) c = idx.st;
        // Classic vertical trucker V-seams
        const seamCa = 0.36 + (0.88 - s) * 0.16;
        if (sa > 0.45 && s > 0.22 && s < 0.88 && Math.abs(Math.abs(ca) - seamCa) < 0.032) c = idx.st;
        // Center front placket
        if (sa > 0.88) {
          if (Math.abs(ca + 0.12) < 0.035) c = idx.st;
          else if (Math.abs(ca - 0.12) < 0.035) c = idx.d0;
        }
        // Two buttoned flap chest pockets
        if (sa > 0.42 && s > 0.24 && s < 0.48 && Math.abs(Math.abs(ca) - 0.48) < 0.23) {
          const isBorder = Math.abs(Math.abs(ca) - 0.48) > 0.20 || s > 0.455;
          if (isBorder) c = idx.st;
          else if (s > 0.32 && s < 0.35) c = idx.d0;
          else if (s < 0.32) c = denimSh(l + 0.18, true);
        }
        plot3(ca * rx, y, sa * rz, c);
      }
    }

    // 3. Sleeves with vintage wash & buttoned cuffs
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 54; i++) {
        const u = i / 54;
        const ax = side * (15.4 + u * 8.6) + cuffSway * u * u;
        const ay = -19.0 + u * 36.5;
        const az = u * 2.8;
        const rx = 5.4 - u * 0.9, rz = 5.0 - u * 0.8;
        for (let j = 0; j < 42; j++) {
          const a = (j / 42) * Math.PI * 2;
          const ca = Math.cos(a), sa = Math.sin(a);
          const l = lightOf(ca * 0.8, -0.1, sa * 0.8) + (((i + j) & 1) === 0 ? 0.06 : -0.06);
          let c = (u > 0.84 && u < 0.88) ? idx.st : denimSh(l, u > 0.18 && u < 0.72);
          plot3(ax + ca * rx, ay, az + sa * rz, c);
        }
      }
    }

    // 4. Pointed trucker collar (tips lifting subtly!)
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 18; i++) {
        const k = i / 18;
        const y = -25.5 + k * 9.5;
        const x0 = side * (2.0 + k * 0.5);
        const x1 = side * (9.2 + k * 3.8);
        for (let s = 0; s <= 1; s += 0.12) {
          const px = x0 + (x1 - x0) * s;
          const tip = s > 0.78 && k > 0.6;
          const edge = s > 0.88 || k > 0.90;
          plot3(px, y - (tip ? collarLift : 0), 9.6 - Math.abs(px) * 0.18, edge ? idx.st : (side === -1 ? idx.d4 : idx.d2));
        }
      }
    }

    // 5. Flashing copper rivet buttons (center + 2 chest pocket flaps!)
    const btns = [
      [0, -14, 11.4], [0, -6, 11.4], [0, 2, 11.4], [0, 10, 11.4], [0, 18, 11.1],
      [-7.8, -9.5, 9.8], [7.8, -9.5, 9.8]
    ];
    for (let i = 0; i < btns.length; i++) {
      const [bx0, by0, bz0] = btns[i];
      const lit = Math.abs(active - i) < 1.1;
      const p = proj(bx0, by0, bz0);
      const bx = Math.round(p[0]), by = Math.round(p[1]);
      put(bx, by, p[2] + 1.8, lit ? idx.sp : idx.c1);
      put(bx + 1, by, p[2] + 1.8, lit ? idx.c2 : idx.c0);
      put(bx, by + 1, p[2] + 1.8, idx.c0);
      if (lit && t % 6 < 3) {
        put(bx - 1, by, p[2] + 3, idx.c2); put(bx + 1, by, p[2] + 3, idx.c2);
        put(bx, by - 1, p[2] + 3, idx.c2); put(bx, by + 1, p[2] + 3, idx.c2);
      }
    }

    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const p = row + x;
        let c = ink[p];
        if (!c && (ink[p - 1] || ink[p + 1] || ink[p - size] || ink[p + size])) c = K;
        if (c) data[p] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return denimjacket_iso;
},
function(){
const overalls_iso = (() => {
  // オーバーオール　12fps・48コマ（アイソメトリック）
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "d0", "d1", "d2", "d3", "st", "b0", "b1", "b2"];
  const colors = {
    K: "#18182c",
    d0: "#203056", d1: "#344e80", d2: "#4e72a8", d3: "#7498ca",
    st: "#ce9c3e", b0: "#a4721a", b1: "#eebc42", b2: "#fff2a8"
  };
  const idx = {};
  const pal32 = new Uint32Array(keys.length);
  for (let i = 1; i < keys.length; i++) {
    idx[keys[i]] = i;
    const n = parseInt(colors[keys[i]].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = idx.K;
  const LEN = size * size;
  const ink = new Uint8Array(LEN);
  const zbuf = new Float32Array(LEN);

  const cosY = Math.cos(-0.34), sinY = Math.sin(-0.34);
  const cosP = Math.cos(0.32), sinP = Math.sin(0.32);
  const cx = 41, cy = 42;

  function put(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const p = yi * size + xi;
    if (z >= zbuf[p]) { zbuf[p] = z; ink[p] = c; }
  }
  function proj(px, py, pz) {
    const rx = px * cosY + pz * sinY;
    const rz = -px * sinY + pz * cosY;
    const ry = py * cosP + rz * sinP;
    const rz2 = -py * sinP + rz * cosP;
    return [cx + rx, cy + ry, rz2];
  }
  function plot3(px, py, pz, c) {
    const p = proj(px, py, pz);
    put(Math.round(p[0]), Math.round(p[1]), p[2], c);
  }
  function lightOf(nx, ny, nz) {
    const rx = nx * cosY + nz * sinY;
    const rz = -nx * sinY + nz * cosY;
    const ry = ny * cosP + rz * sinP;
    const rz2 = -ny * sinP + rz * cosP;
    return rx * -0.46 + ry * -0.50 + rz2 * 0.73;
  }
  function denimSh(l) {
    if (l > 0.35) return idx.d3;
    if (l > 0.02) return idx.d2;
    if (l > -0.28) return idx.d1;
    return idx.d0;
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 2.2;
    const lit = (t % 24 >= 6 && t % 24 <= 12);

    // 1. Curved shoulder straps looping front-to-back over top
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 40; i++) {
        const a = (i / 40) * Math.PI; // 0 front -> PI back
        const sy = -14 - Math.sin(a) * 14.5;
        const sz = Math.cos(a) * 8.2;
        for (let w = -2.1; w <= 2.1; w += 0.6) {
          const edge = Math.abs(w) > 1.5;
          plot3(side * 9.0 + w, sy, sz, edge ? idx.st : (sz < 0 ? idx.d0 : (w < 0 ? idx.d3 : idx.d2)));
        }
      }
    }

    // 2. Square chest bib apron & back waist panel
    for (let i = 0; i <= 32; i++) {
      const s = i / 32;
      const y = -16.5 + s * 17.5;
      const hw = 11.2 + Math.max(0, (s - 0.65) * 8.0);
      for (let x = -hw; x <= hw; x += 0.65) {
        const edge = s < 0.07 || Math.abs(x) > hw - 0.9;
        const twill = ((i + Math.round(x)) & 1) === 0;
        let c = edge ? idx.st : denimSh(lightOf(x / hw * 0.4, 0.0, 0.9) + (twill ? 0.06 : -0.06));
        // Signature front bib pocket
        if (s > 0.24 && s < 0.78 && Math.abs(x) <= 5.4) {
          const pEdge = s < 0.30 || s > 0.72 || Math.abs(x) > 4.6 || (Math.abs(x) < 0.5 && s > 0.45 && s < 0.55);
          c = pEdge ? idx.st : (x < 0 ? idx.d3 : idx.d2);
        }
        plot3(x, y, 8.6, c);
      }
    }

    // 3. Hip waistband & hollow back/inside
    for (let i = 0; i <= 24; i++) {
      const s = i / 24;
      const y = 0.0 + s * 11.5;
      const rx = 14.5 + s * 2.2;
      const rz = 9.0 + s * 1.1;
      for (let j = 0; j < 96; j++) {
        const a = (j / 96) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const l = lightOf(ca, 0.05, sa) + (((i + j) & 1) === 0 ? 0.06 : -0.06);
        let c = denimSh(l);
        if (s < 0.12) c = idx.st;
        if (sa > 0.88 && Math.abs(ca) < 0.05) c = idx.st;
        if (sa > 0.3 && s < 0.7 && Math.abs(Math.abs(ca) - (0.94 - s * 0.45)) < 0.045) c = idx.st;
        plot3(ca * rx, y, sa * rz, c);
      }
    }

    // 4. Wide straight denim legs with folded cuffs swaying together
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 44; i++) {
        const u = i / 44;
        const y = 11.0 + u * 20.5;
        const lx = side * (8.4 + u * 0.6) + sway * Math.pow(u, 1.35);
        const rx = 7.1 - u * 0.4, rz = 6.2 - u * 0.3;
        for (let j = 0; j < 50; j++) {
          const a = (j / 50) * Math.PI * 2;
          const ca = Math.cos(a), sa = Math.sin(a);
          const l = lightOf(ca, 0.05, sa) + (((i + j) & 1) === 0 ? 0.05 : -0.05);
          let c = u > 0.84 && u < 0.89 ? idx.st : (u >= 0.89 ? (l < -0.15 ? idx.d0 : idx.d1) : denimSh(l));
          plot3(lx + ca * rx, y, sa * rz, c);
        }
      }
    }

    // 5. Brass clasp buckles & side hip buttons
    for (const side of [-1, 1]) {
      const p = proj(side * 9.0, -15.5, 9.5);
      const bx = Math.round(p[0]), by = Math.round(p[1]);
      put(bx - 1, by, p[2] + 1.8, idx.b0); put(bx, by, p[2] + 1.8, lit ? idx.b2 : idx.b1); put(bx + 1, by, p[2] + 1.8, idx.b0);
      put(bx - 1, by + 1, p[2] + 1.8, idx.b1); put(bx, by + 1, p[2] + 1.8, lit ? idx.b2 : idx.b1); put(bx + 1, by + 1, p[2] + 1.8, idx.b0);
      put(bx, by + 2, p[2] + 1.8, idx.b1);
      if (lit && side === -1 && (t % 24 >= 8 && t % 24 <= 10)) {
        put(bx - 2, by, p[2] + 3, idx.b2); put(bx + 1, by, p[2] + 3, idx.b2);
        put(bx, by - 1, p[2] + 3, idx.b2); put(bx, by + 2, p[2] + 3, idx.b2);
      }
      const hp = proj(side * 14.5, 2.2, 5.2);
      put(Math.round(hp[0]), Math.round(hp[1]), hp[2] + 1.5, idx.b1);
      put(Math.round(hp[0]), Math.round(hp[1]) + 1, hp[2] + 1.5, idx.b0);
    }

    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const p = row + x;
        let c = ink[p];
        if (!c && (ink[p - 1] || ink[p + 1] || ink[p - size] || ink[p + size])) c = K;
        if (c) data[p] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return overalls_iso;
},
function(){
const blazer_iso = (() => {
  // ブレザー　12fps・48コマ（アイソメトリック）
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "n0", "n1", "n2", "n3", "g0", "g1", "g2", "gl", "cr", "in"];
  const colors = {
    K: "#121224",
    n0: "#141c3c", n1: "#223060", n2: "#344888", n3: "#526cb2",
    g0: "#926216", g1: "#d6a22a", g2: "#fcd44e", gl: "#fffad4", cr: "#b62436", in: "#0c1226"
  };
  const idx = {};
  const pal32 = new Uint32Array(keys.length);
  for (let i = 1; i < keys.length; i++) {
    idx[keys[i]] = i;
    const n = parseInt(colors[keys[i]].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = idx.K;
  const LEN = size * size;
  const ink = new Uint8Array(LEN);
  const zbuf = new Float32Array(LEN);

  const cosY = Math.cos(-0.36), sinY = Math.sin(-0.36);
  const cosP = Math.cos(0.32), sinP = Math.sin(0.32);
  const cx = 41, cy = 41;

  function put(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const p = yi * size + xi;
    if (z >= zbuf[p]) { zbuf[p] = z; ink[p] = c; }
  }
  function proj(px, py, pz) {
    const rx = px * cosY + pz * sinY;
    const rz = -px * sinY + pz * cosY;
    const ry = py * cosP + rz * sinP;
    const rz2 = -py * sinP + rz * cosP;
    return [cx + rx, cy + ry, rz2];
  }
  function plot3(px, py, pz, c) {
    const p = proj(px, py, pz);
    put(Math.round(p[0]), Math.round(p[1]), p[2], c);
  }
  function lightOf(nx, ny, nz) {
    const rx = nx * cosY + nz * sinY;
    const rz = -nx * sinY + nz * cosY;
    const ry = ny * cosP + rz * sinP;
    const rz2 = -ny * sinP + rz * cosP;
    return rx * -0.48 + ry * -0.50 + rz2 * 0.72;
  }
  function navySh(l) {
    if (l > 0.48) return idx.n3;
    if (l > 0.14) return idx.n2;
    if (l > -0.22) return idx.n1;
    return idx.n0;
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 1.8;
    const sheenPos = ((t + 8) % 32) / 32;

    // 1. Hollow dark collar back inside V-neck
    for (let i = 0; i <= 26; i++) {
      const y = -26.5 + i * 0.65;
      for (let x = -7; x <= 7; x += 0.75) {
        plot3(x, y, -6.5 + Math.abs(x) * 0.3, idx.in);
      }
    }

    // 2. Tailored navy blazer body (cinched waist, flared hem, front V cutout)
    for (let i = 0; i <= 94; i++) {
      const s = i / 94;
      const y = -25.0 + s * 51.0;
      let rx, rz;
      if (s < 0.16) { rx = 12.6 + (s / 0.16) * 3.8; rz = 8.4 + (s / 0.16) * 2.0; }
      else if (s < 0.52) { const u = (s - 0.16) / 0.36; rx = 16.4 - Math.sin(u * Math.PI * 0.8) * 1.6; rz = 10.4 - Math.sin(u * Math.PI * 0.8) * 1.0; }
      else { const u = (s - 0.52) / 0.48; rx = 14.8 + u * 2.0; rz = 9.4 + u * 1.2; }
      const sh = sway * 0.55 * Math.pow(Math.max(0, (s - 0.48) / 0.52), 1.4);
      for (let j = 0; j < 116; j++) {
        const a = (j / 116) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        // Hollow upper V-neck cutout
        if (s < 0.34 && sa > 0.4 && Math.abs(ca) < (0.34 - s) * 1.15) continue;
        let c = navySh(lightOf(ca, s < 0.1 ? -0.45 : 0.05, sa));
        // Front center overlap & tailored hem split
        if (sa > 0.88 && s > 0.34) {
          if (s > 0.78 && Math.abs(ca) < 0.05) c = idx.K;
          else if (Math.abs(ca - 0.08) < 0.04) c = idx.n0;
        }
        // Flap hip pockets
        if (sa > 0.42 && s > 0.66 && s < 0.72 && Math.abs(Math.abs(ca) - 0.56) < 0.22) {
          c = s < 0.68 ? idx.n3 : (s > 0.705 ? idx.K : idx.n0);
        }
        plot3(ca * rx + sh, y, sa * rz, c);
      }
    }

    // 3. Tailored sleeves with tiny gold cuff buttons
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 54; i++) {
        const u = i / 54;
        const ax = side * (15.4 + u * 9.2) + sway * Math.pow(u, 1.45);
        const ay = -19.5 + u * 38.5;
        const az = u * 2.8;
        const rx = 5.4 - u * 0.85, rz = 5.0 - u * 0.75;
        for (let j = 0; j < 42; j++) {
          const a = (j / 42) * Math.PI * 2;
          const ca = Math.cos(a), sa = Math.sin(a);
          plot3(ax + ca * rx, ay, az + sa * rz, navySh(lightOf(ca * 0.8, -0.1, sa * 0.8)));
        }
      }
      const p1 = proj(side * 24.4 + sway, 14.5, 6.2);
      const p2 = proj(side * 24.4 + sway, 16.5, 6.2);
      put(Math.round(p1[0]), Math.round(p1[1]), p1[2] + 1.5, idx.g1);
      put(Math.round(p2[0]), Math.round(p2[1]), p2[2] + 1.5, idx.g1);
    }

    // 4. Sharp notched lapels framing the open V
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 30; i++) {
        const k = i / 30;
        const y = -25.5 + k * 19.0;
        const x0 = side * Math.max(0.8, (1 - k) * 6.0);
        const x1 = side * (6.2 + (k < 0.5 ? k * 7.6 : (1 - k) * 8.2));
        for (let s = 0; s <= 1; s += 0.14) {
          const px = x0 + (x1 - x0) * s;
          plot3(px, y, 10.6 - Math.abs(px) * 0.18, s < 0.15 || s > 0.88 ? idx.K : (side === -1 ? idx.n3 : idx.n2));
        }
      }
    }

    // 5. Left chest heraldic shield crest emblem (crimson & gold, no letters)
    for (let dy = -3.4; dy <= 4.2; dy += 0.55) {
      const sw = dy < 1 ? 3.2 : 3.2 - (dy - 1) * 0.78;
      for (let dx = -sw; dx <= sw; dx += 0.55) {
        const rim = Math.abs(dx) > sw - 0.7 || dy < -2.7 || dy > 3.5;
        plot3(7.4 + dx, -8.5 + dy, 9.8, rim ? idx.g2 : (((Math.round(dx) + Math.round(dy)) & 1) === 0 ? idx.cr : idx.g0));
      }
    }
    plot3(7.4, -8.5, 10.3, idx.gl);

    // 6. Two gleaming gold front buttons with diagonal white sheen sweep!
    const btns = [-2.5, 6.5];
    for (let i = 0; i < btns.length; i++) {
      const p = proj(-1.8, btns[i], 10.8);
      const bx = Math.round(p[0]), by = Math.round(p[1]);
      for (let dy = 0; dy < 4; dy++) {
        for (let dx = 0; dx < 4; dx++) {
          if ((dx === 0 || dx === 3) && (dy === 0 || dy === 3)) continue;
          const bDiag = i * 0.35 + (dx + dy) * 0.08;
          const bright = Math.abs(sheenPos - (bDiag + 0.12)) < 0.18;
          put(bx + dx, by + dy, p[2] + 2.0, bright ? idx.gl : (dx === 3 || dy === 3 ? idx.g0 : (dx <= 1 && dy <= 1 ? idx.g2 : idx.g1)));
        }
      }
    }

    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const p = row + x;
        let c = ink[p];
        if (!c && (ink[p - 1] || ink[p + 1] || ink[p - size] || ink[p + size])) c = K;
        if (c) data[p] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return blazer_iso;
},
function(){
const sailoruniform_iso = (() => {
  // セーラー服　12fps・48コマ（アイソメトリック）
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "w0", "w1", "w2", "w3", "n0", "n1", "n2", "r0", "r1", "r2"];
  const colors = {
    K: "#18162a",
    w0: "#889ec6", w1: "#bccee8", w2: "#e6f0fc", w3: "#fffefc",
    n0: "#162248", n1: "#243872", n2: "#3a569c",
    r0: "#92162a", r1: "#d62a3e", r2: "#fc626c"
  };
  const idx = {};
  const pal32 = new Uint32Array(keys.length);
  for (let i = 1; i < keys.length; i++) {
    idx[keys[i]] = i;
    const n = parseInt(colors[keys[i]].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = idx.K;
  const LEN = size * size;
  const ink = new Uint8Array(LEN);
  const zbuf = new Float32Array(LEN);

  const cosY = Math.cos(-0.34), sinY = Math.sin(-0.34);
  const cosP = Math.cos(0.32), sinP = Math.sin(0.32);
  const cx = 41, cy = 41;

  function put(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const p = yi * size + xi;
    if (z >= zbuf[p]) { zbuf[p] = z; ink[p] = c; }
  }
  function proj(px, py, pz) {
    const rx = px * cosY + pz * sinY;
    const rz = -px * sinY + pz * cosY;
    const ry = py * cosP + rz * sinP;
    const rz2 = -py * sinP + rz * cosP;
    return [cx + rx, cy + ry, rz2];
  }
  function plot3(px, py, pz, c) {
    const p = proj(px, py, pz);
    put(Math.round(p[0]), Math.round(p[1]), p[2], c);
  }
  function lightOf(nx, ny, nz) {
    const rx = nx * cosY + nz * sinY;
    const rz = -nx * sinY + nz * cosY;
    const ry = ny * cosP + rz * sinP;
    const rz2 = -ny * sinP + rz * cosP;
    return rx * -0.48 + ry * -0.50 + rz2 * 0.72;
  }
  function whiteSh(l) {
    if (l > 0.48) return idx.w3;
    if (l > 0.14) return idx.w2;
    if (l > -0.22) return idx.w1;
    return idx.w0;
  }
  function navySh(l) {
    if (l > 0.35) return idx.n2;
    if (l > -0.15) return idx.n1;
    return idx.n0;
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 2.5;
    const cornerFlap = Math.sin(ph - 0.3) * 1.6;

    // 1. White boxy sailor blouse torso
    for (let r = 0; r <= 7.5; r += 0.75) {
      for (let j = 0; j < 36; j++) {
        const a = (j / 36) * Math.PI * 2;
        plot3(Math.cos(a) * r, -24.0, Math.sin(a) * r * 0.65, idx.n0);
      }
    }
    for (let i = 0; i <= 82; i++) {
      const s = i / 82;
      const y = -24.5 + s * 46.5;
      const sh = sway * 0.3 * s * s;
      const rx = 14.8 + s * 1.8;
      const rz = 9.6 + s * 1.1;
      for (let j = 0; j < 110; j++) {
        const a = (j / 110) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        let c = whiteSh(lightOf(ca, 0.05, sa));
        if (s > 0.94) c = idx.w0;
        if (s > 0.50 && (Math.abs(ca - 0.5) < 0.035 || Math.abs(ca + 0.5) < 0.035)) c = idx.w0;
        // Side breast pocket
        if (sa > 0.42 && s > 0.54 && s < 0.70 && ca > 0.25 && ca < 0.65) {
          c = s < 0.57 ? idx.w0 : (ca < 0.28 || ca > 0.62 || s > 0.67 ? idx.w1 : c);
        }
        plot3(ca * rx + sh, y, sa * rz, c);
      }
    }

    // 2. White sleeves with navy cuffs & crisp double white stripes
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 52; i++) {
        const u = i / 52;
        const ax = side * (15.0 + u * 9.2) + sway * 0.55 * u * u;
        const ay = -19.5 + u * 35.0;
        const az = u * 2.5;
        const rx = 5.4 - u * 0.85, rz = 5.0 - u * 0.75;
        const isCuff = u > 0.80;
        const wLine = (u > 0.85 && u < 0.895) || (u > 0.925 && u < 0.97);
        for (let j = 0; j < 42; j++) {
          const a = (j / 42) * Math.PI * 2;
          const ca = Math.cos(a), sa = Math.sin(a);
          const l = lightOf(ca * 0.8, -0.1, sa * 0.8);
          const c = isCuff ? (wLine ? whiteSh(l + 0.2) : navySh(l)) : whiteSh(l);
          plot3(ax + ca * rx, ay, az + sa * rz, c);
        }
      }
    }

    // 3. Large iconic navy sailor collar with crisp double white stripes!
    for (let i = 0; i <= 42; i++) {
      const u = i / 42; // 0 top shoulder -> 1 bottom front corner point
      const y = -26.0 + u * 22.0;
      const outer = 16.0 + Math.sin(u * Math.PI * 0.7) * 4.2 - (u > 0.55 ? (u - 0.55) * 26.0 : 0);
      const lift = u > 0.5 ? cornerFlap * ((u - 0.5) * 2) : 0;
      for (let j = 0; j < 110; j++) {
        const a = (j / 110) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const adx = Math.abs(ca * outer);
        // Front V opening down to scarf knot
        if (sa > 0.25 && adx < Math.max(0, (1 - u) * 5.8)) continue;
        // Back flap stays wide & flat behind shoulders
        const backDip = sa < 0 ? 4.0 * u : 0;
        const rx = outer;
        const rz = 11.4 - (u > 0.65 && sa > 0 ? (u - 0.65) * 3.0 : 0);
        const edgeDist = 1.0 - (sa > 0.25 ? u : u * 0.85);
        const s1 = (edgeDist > 0.08 && edgeDist < 0.145) && u > 0.2;
        const s2 = (edgeDist > 0.19 && edgeDist < 0.255) && u > 0.2;
        const l = lightOf(ca, -0.35, sa);
        let c = (s1 || s2) ? (ca > 0.45 ? idx.w1 : idx.w3) : navySh(l);
        if (sa > 0.35 && u > 0.86) c = idx.w3;
        plot3(ca * rx, y + backDip - lift, sa * rz, c);
      }
    }

    // 4. Crimson-red scarf knot & two swaying pointed tails
    for (let dy = -2.4; dy <= 2.4; dy += 0.55) {
      for (let dx = -3.4; dx <= 3.4; dx += 0.55) {
        if (Math.abs(dx) * 0.8 + Math.abs(dy) <= 3.4) {
          plot3(dx, -5.0 + dy, 10.6, dy < 0 ? idx.r2 : (dy > 1 ? idx.r0 : idx.r1));
        }
      }
    }
    for (let i = 0; i <= 34; i++) {
      const u = i / 34;
      const td = sway * Math.pow(u, 1.35) * 1.15;
      const lx = -2.2 - u * 4.8 + td;
      const rx = 2.2 + u * 4.8 + td * 1.15;
      const hw = 2.2 + (1 - u) * 0.8;
      for (let w = -hw; w <= hw; w += 0.55) {
        plot3(lx + w, -2.5 + u * 18.0, 10.9 + u * 1.4, w < -0.5 ? idx.r2 : (w > 1.0 ? idx.r0 : idx.r1));
        plot3(rx + w, -2.5 + u * 18.0, 10.7 + u * 1.3, w < -0.5 ? idx.r1 : idx.r0);
      }
    }

    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const p = row + x;
        let c = ink[p];
        if (!c && (ink[p - 1] || ink[p + 1] || ink[p - size] || ink[p + size])) c = K;
        if (c) data[p] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return sailoruniform_iso;
},
function(){
const raincoat_iso = (() => {
  // レインコート　12fps・48コマ（アイソメトリック）
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "y0", "y1", "y2", "y3", "gl", "s0", "s1", "hd"];
  const colors = {
    K: "#2e1e14",
    y0: "#9c6612", y1: "#ce9416", y2: "#f4c624", y3: "#ffe45c", gl: "#ffface",
    s0: "#c2cee4", s1: "#fffefa", hd: "#764c10"
  };
  const idx = {};
  const pal32 = new Uint32Array(keys.length);
  for (let i = 1; i < keys.length; i++) {
    idx[keys[i]] = i;
    const n = parseInt(colors[keys[i]].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = idx.K;
  const LEN = size * size;
  const ink = new Uint8Array(LEN);
  const zbuf = new Float32Array(LEN);

  const cosY = Math.cos(-0.34), sinY = Math.sin(-0.34);
  const cosP = Math.cos(0.30), sinP = Math.sin(0.30);
  const cx = 41, cy = 42;

  function put(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const p = yi * size + xi;
    if (z >= zbuf[p]) { zbuf[p] = z; ink[p] = c; }
  }
  function proj(px, py, pz) {
    const rx = px * cosY + pz * sinY;
    const rz = -px * sinY + pz * cosY;
    const ry = py * cosP + rz * sinP;
    const rz2 = -py * sinP + rz * cosP;
    return [cx + rx, cy + ry, rz2];
  }
  function plot3(px, py, pz, c) {
    const p = proj(px, py, pz);
    put(Math.round(p[0]), Math.round(p[1]), p[2], c);
  }
  function lightOf(nx, ny, nz) {
    const rx = nx * cosY + nz * sinY;
    const rz = -nx * sinY + nz * cosY;
    const ry = ny * cosP + rz * sinP;
    const rz2 = -ny * sinP + rz * cosP;
    return rx * -0.46 + ry * -0.52 + rz2 * 0.72;
  }
  function yelSh(l, px, py, sheenX) {
    if (Math.abs((px + py * 0.36) - sheenX) < 3.4 && l > -0.15) return Math.abs((px + py * 0.36) - sheenX) < 1.5 ? idx.gl : idx.y3;
    if (l > 0.45) return idx.y3;
    if (l > 0.08) return idx.y2;
    if (l > -0.24) return idx.y1;
    return idx.y0;
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 2.6;
    const sheenX = -22 + (((t + 16) % N) / N) * 52;

    // 1. Plump rounded rain hood crowning top with dark inside cavity
    for (let i = 0; i <= 38; i++) {
      const th = (i / 38) * Math.PI * 0.85;
      const r = Math.sin(th) * 11.8;
      const y = -20.0 - Math.cos(th) * 12.2;
      for (let j = 0; j < 78; j++) {
        const a = (j / 78) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        // Open hood front face
        if (sa > 0.35 && y > -27.5 && Math.abs(ca * r) < 7.2) continue;
        plot3(ca * r, y, sa * r * 0.82 - 1.5, yelSh(lightOf(ca, -Math.cos(th), sa), ca * r, y, sheenX));
      }
    }
    for (let dy = -6.0; dy <= 5.5; dy += 0.75) {
      for (let dx = -7.0; dx <= 7.0; dx += 0.75) {
        if ((dx / 7.0) ** 2 + (dy / 6.0) ** 2 <= 1.0) plot3(dx, -22.0 + dy, 0.5, dy > 2 ? idx.y0 : idx.hd);
      }
    }

    // 2. Flared smooth yellow vinyl coat body swaying gently at hem
    for (let i = 0; i <= 104; i++) {
      const s = i / 104;
      const y = -18.5 + s * 48.0;
      const rx = 12.8 + Math.pow(s, 1.1) * 8.6;
      const rz = 8.4 + Math.pow(s, 1.1) * 5.2;
      const sh = sway * Math.pow(s, 1.5);
      for (let j = 0; j < 116; j++) {
        const a = (j / 116) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const px = ca * rx + sh, pz = sa * rz;
        let c = yelSh(lightOf(ca, s < 0.08 ? -0.35 : 0.05, sa), px, y, sheenX);
        if (sa > 0.88) {
          if (Math.abs(ca - 0.06) < 0.04) c = idx.y0;
          else if (ca > -0.10 && ca < 0.02) c = idx.y3;
        }
        if (s > 0.96) c = idx.y0;
        // Two big flapped front pockets
        if (sa > 0.42 && s > 0.52 && s < 0.74 && Math.abs(Math.abs(ca) - 0.52) < 0.22) {
          const border = Math.abs(Math.abs(ca) - 0.52) > 0.19 || s > 0.715;
          if (border) c = idx.y0;
          else if (s < 0.56) c = idx.y3;
          else if (s < 0.59) c = idx.y0;
        }
        plot3(px, y, pz, c);
      }
    }

    // 3. Vinyl raincoat sleeves
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 52; i++) {
        const u = i / 52;
        const ax = side * (13.8 + u * 9.8) + sway * 0.45 * u * u;
        const ay = -16.0 + u * 31.5;
        const az = u * 2.5;
        const rx = 5.2 - u * 0.7, rz = 4.8 - u * 0.6;
        for (let j = 0; j < 42; j++) {
          const a = (j / 42) * Math.PI * 2;
          const ca = Math.cos(a), sa = Math.sin(a);
          const c = u > 0.90 ? idx.y0 : yelSh(lightOf(ca * 0.8, -0.1, sa * 0.8), ax + ca * rx, ay, sheenX);
          plot3(ax + ca * rx, ay, az + sa * rz, c);
        }
      }
    }

    // 4. Glossy white snap buttons down center placket & pocket flaps
    for (const s of [0.14, 0.30, 0.46, 0.62, 0.78]) {
      const sh = sway * Math.pow(s, 1.5);
      const p = proj(sh - 0.3, -18.5 + s * 48.0, 8.8 + Math.pow(s, 1.1) * 5.2);
      const bx = Math.round(p[0]), by = Math.round(p[1]);
      put(bx, by, p[2] + 1.8, idx.s1);
      put(bx + 1, by, p[2] + 1.8, idx.s0);
      put(bx, by + 1, p[2] + 1.8, idx.s0);
    }
    for (const side of [-1, 1]) {
      const p = proj(side * 8.6 + sway * 0.42, 8.0, 10.6);
      put(Math.round(p[0]), Math.round(p[1]), p[2] + 1.8, idx.s1);
    }

    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const p = row + x;
        let c = ink[p];
        if (!c && (ink[p - 1] || ink[p + 1] || ink[p - size] || ink[p + size])) c = K;
        if (c) data[p] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return raincoat_iso;
},
function(){
const polo_iso = (() => {
  // ポロシャツ　12fps・48コマ（アイソメトリック）
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "g0", "g1", "g2", "g3", "w0", "w1"];
  const colors = {
    K: "#121c1a",
    g0: "#123428", g1: "#1e523e", g2: "#307656", g3: "#4e9e72",
    w0: "#bacee0", w1: "#fafcff"
  };
  const idx = {};
  const pal32 = new Uint32Array(keys.length);
  for (let i = 1; i < keys.length; i++) {
    idx[keys[i]] = i;
    const n = parseInt(colors[keys[i]].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = idx.K;
  const LEN = size * size;
  const ink = new Uint8Array(LEN);
  const zbuf = new Float32Array(LEN);

  const cosY = Math.cos(-0.34), sinY = Math.sin(-0.34);
  const cosP = Math.cos(0.32), sinP = Math.sin(0.32);
  const cx = 41, cy = 42;

  function put(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const p = yi * size + xi;
    if (z >= zbuf[p]) { zbuf[p] = z; ink[p] = c; }
  }
  function proj(px, py, pz) {
    const rx = px * cosY + pz * sinY;
    const rz = -px * sinY + pz * cosY;
    const ry = py * cosP + rz * sinP;
    const rz2 = -py * sinP + rz * cosP;
    return [cx + rx, cy + ry, rz2];
  }
  function plot3(px, py, pz, c) {
    const p = proj(px, py, pz);
    put(Math.round(p[0]), Math.round(p[1]), p[2], c);
  }
  function lightOf(nx, ny, nz) {
    const rx = nx * cosY + nz * sinY;
    const rz = -nx * sinY + nz * cosY;
    const ry = ny * cosP + rz * sinP;
    const rz2 = -ny * sinP + rz * cosP;
    return rx * -0.48 + ry * -0.50 + rz2 * 0.72;
  }
  function greenSh(l) {
    if (l > 0.44) return idx.g3;
    if (l > 0.12) return idx.g2;
    if (l > -0.22) return idx.g1;
    return idx.g0;
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const collarLift = Math.sin(ph) * 1.8;

    // 1. Hollow dark back neck cavity
    for (let r = 0; r <= 7.8; r += 0.75) {
      for (let j = 0; j < 36; j++) {
        const a = (j / 36) * Math.PI * 2;
        plot3(Math.cos(a) * r, -22.5, Math.sin(a) * r * 0.68, idx.g0);
      }
    }

    // 2. Deep pine green piqué polo shirt torso with left->right hem wave
    for (let i = 0; i <= 88; i++) {
      const s = i / 88;
      const yBase = -21.5 + s * 45.5;
      const rx = 16.5 - Math.sin(s * Math.PI * 0.85) * 0.8;
      const rz = 10.6 - Math.sin(s * Math.PI * 0.85) * 0.5;
      for (let j = 0; j < 116; j++) {
        const a = (j / 116) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const wave = s > 0.80 ? Math.sin(ph - ca * 3.2) * 2.2 * Math.pow((s - 0.80) / 0.20, 1.3) : 0;
        const pique = ((i + j) & 1) === 0 ? 0.06 : -0.06;
        let c = greenSh(lightOf(ca, s < 0.08 ? -0.4 : 0.05, sa) + pique);
        if (s > 0.95) c = idx.g0;
        // Side vent slits at hem
        if (s > 0.88 && Math.abs(sa) < 0.14) c = idx.g0;
        // Short center placket
        if (sa > 0.88 && s > 0.08 && s < 0.36) {
          if (Math.abs(Math.abs(ca) - 0.14) < 0.03) c = idx.g0;
          else if (Math.abs(ca) < 0.14) c = ca < 0 ? idx.g2 : idx.g1;
        }
        plot3(ca * rx, yBase - wave, sa * rz, c);
      }
    }

    // 3. Short sleeves angled outward with crisp white cuff stripes
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 38; i++) {
        const u = i / 38;
        const ax = side * (16.5 + u * 10.6);
        const ay = -16.5 + u * 18.5;
        const az = u * 1.8;
        const rx = 6.2 - u * 0.8, rz = 5.6 - u * 0.7;
        const stripe = u > 0.78 && u < 0.90;
        for (let j = 0; j < 44; j++) {
          const a = (j / 44) * Math.PI * 2;
          const ca = Math.cos(a), sa = Math.sin(a);
          const l = lightOf(ca * 0.8, -0.1, sa * 0.8);
          plot3(ax + ca * rx, ay, az + sa * rz, stripe ? (l < -0.15 ? idx.w0 : idx.w1) : greenSh(l));
        }
      }
      // Sleeve dark inner opening
      for (let r = 0; r <= 4.4; r += 0.8) {
        for (let j = 0; j < 20; j++) {
          const a = (j / 20) * Math.PI * 2;
          plot3(side * 27.1 + Math.cos(a) * r, 2.1, 1.8 + Math.sin(a) * r * 0.8, idx.g0);
        }
      }
    }

    // 4. Two white buttons on front placket
    for (const by of [-14.0, -9.2]) {
      const p = proj(0, by, 10.8);
      put(Math.round(p[0]), Math.round(p[1]), p[2] + 1.8, idx.w1);
      put(Math.round(p[0]), Math.round(p[1]) + 1, p[2] + 1.8, idx.w0);
    }

    // 5. Ribbed fold-down polo collar (lifting subtly!)
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 20; i++) {
        const k = i / 20;
        const y = -24.5 + k * 9.8;
        const x0 = side * (2.0 + k * 0.6);
        const x1 = side * (9.8 + k * 2.8);
        for (let s = 0; s <= 1; s += 0.12) {
          const px = x0 + (x1 - x0) * s;
          const lift = s > 0.72 && k > 0.5 ? collarLift : 0;
          plot3(px, y - lift, 9.8 - Math.abs(px) * 0.22, k > 0.88 ? idx.g0 : (side === -1 ? idx.g3 : idx.g1));
        }
      }
    }

    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const p = row + x;
        let c = ink[p];
        if (!c && (ink[p - 1] || ink[p + 1] || ink[p - size] || ink[p + size])) c = K;
        if (c) data[p] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return polo_iso;
},
function(){
const tanktop_iso = (() => {
  // タンクトップ　12fps・48コマ（アイソメトリック）
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "b0", "b1", "b2", "b3", "b4", "in"];
  const colors = {
    K: "#162238",
    b0: "#2e6ca8", b1: "#4c98d6", b2: "#74c0f0", b3: "#a8e0fc", b4: "#e0f6ff", in: "#225286"
  };
  const idx = {};
  const pal32 = new Uint32Array(keys.length);
  for (let i = 1; i < keys.length; i++) {
    idx[keys[i]] = i;
    const n = parseInt(colors[keys[i]].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = idx.K;
  const LEN = size * size;
  const ink = new Uint8Array(LEN);
  const zbuf = new Float32Array(LEN);

  const cosY = Math.cos(-0.34), sinY = Math.sin(-0.34);
  const cosP = Math.cos(0.32), sinP = Math.sin(0.32);
  const cx = 41, cy = 41;

  function put(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const p = yi * size + xi;
    if (z >= zbuf[p]) { zbuf[p] = z; ink[p] = c; }
  }
  function proj(px, py, pz) {
    const rx = px * cosY + pz * sinY;
    const rz = -px * sinY + pz * cosY;
    const ry = py * cosP + rz * sinP;
    const rz2 = -py * sinP + rz * cosP;
    return [cx + rx, cy + ry, rz2];
  }
  function plot3(px, py, pz, c) {
    const p = proj(px, py, pz);
    put(Math.round(p[0]), Math.round(p[1]), p[2], c);
  }
  function lightOf(nx, ny, nz) {
    const rx = nx * cosY + nz * sinY;
    const rz = -nx * sinY + nz * cosY;
    const ry = ny * cosP + rz * sinP;
    const rz2 = -ny * sinP + rz * cosP;
    return rx * -0.46 + ry * -0.50 + rz2 * 0.73;
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 2.4;
    const lightY = -26 + (t / N) * 58;

    // 1. Hollow back shoulder / neck interior
    for (let i = 0; i <= 26; i++) {
      const y = -28 + i * 0.65;
      for (let j = 0; j < 72; j++) {
        const a = (j / 72) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        if (sa > 0.25) continue;
        plot3(ca * 14.5, y, sa * 8.6, idx.in);
      }
    }

    // 2. Ribbed sky-blue tank top body & wide curved shoulder straps!
    for (let i = 0; i <= 102; i++) {
      const s = i / 102;
      const y = -28.0 + s * 55.5;
      const sh = sway * Math.pow(Math.max(0, (s - 0.45) / 0.55), 1.45);
      const rx = s < 0.28 ? 15.0 + Math.pow(s / 0.28, 2.0) * 3.8 : 18.8 - Math.sin(((s - 0.28) / 0.72) * Math.PI * 0.85) * 1.8;
      const rz = 10.6 - Math.sin(s * Math.PI * 0.8) * 0.7;
      for (let j = 0; j < 120; j++) {
        const a = (j / 120) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        // Scoop out deep front neckline & curved armholes at top!
        if (s < 0.24) {
          const neckLim = 0.54 - Math.pow(s / 0.24, 1.9) * 0.44;
          const armLim = 0.88 - Math.pow(s / 0.24, 1.4) * 0.14;
          if (sa > 0.25 && Math.abs(ca) < neckLim) continue;
          if (sa < -0.25 && Math.abs(ca) < neckLim * 0.9) continue;
          if (Math.abs(ca) > armLim) continue;
        }
        const rib = Math.sin(a * 28);
        const l = lightOf(ca, 0.04, sa);
        const isTrim = s > 0.94 || (s < 0.25 && sa > 0.25 && Math.abs(Math.abs(ca) - (0.54 - Math.pow(s / 0.24, 1.9) * 0.44)) < 0.08);
        let c = idx.b2;
        if (isTrim) c = l < -0.15 ? idx.b0 : idx.b3;
        else if (l < -0.25 || rib < -0.45) c = idx.b0;
        else if (l < 0.06 || rib < -0.05) c = idx.b1;
        else if (rib > 0.35 && l > 0.12) c = idx.b3;
        const dLight = Math.abs((y + ca * 4.0) - lightY);
        if (dLight < 6.0 && rib > 0.2 && sa > 0.15) c = dLight < 2.4 ? idx.b4 : idx.b3;
        plot3(ca * rx + sh, y, sa * rz, c);
      }
    }

    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const p = row + x;
        let c = ink[p];
        if (!c && (ink[p - 1] || ink[p + 1] || ink[p - size] || ink[p + size])) c = K;
        if (c) data[p] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return tanktop_iso;
}
]);
