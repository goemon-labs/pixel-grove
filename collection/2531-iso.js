window.pixelBatch("2531-iso",[
function(){
const magicgun_iso = (() => {
  // 魔導銃　12fps・48コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "d", "g", "m", "s", "J", "O", "T", "G", "Y", "F", "n", "u", "t", "c", "e", "i", "C", "W"];
  const colors = {
    K: "#201729", d: "#2c2938", g: "#413e52", m: "#5f5d74", s: "#86869e",
    J: "#ad531d", O: "#d97a12", T: "#f79f2a", G: "#ffc523", Y: "#ffed76", F: "#fffbd0",
    n: "#5c3322", u: "#844b2b", t: "#b06e3c",
    c: "#4498eb", e: "#7fd4ff", i: "#ccf3ff", C: "#daeefe", W: "#fffefb"
  };
  const idx = {};
  const pal32 = new Uint32Array(keys.length);
  for (let i = 1; i < keys.length; i++) {
    idx[keys[i]] = i;
    const n = parseInt(colors[keys[i]].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = idx.K;
  const N = size * size;
  const ink = new Uint8Array(N);
  const zbuf = new Float32Array(N);
  const L = [-0.48, -0.58, 0.66];
  const cx = 42, cy = 40;
  const cosY = Math.cos(0.42), sinY = Math.sin(0.42);
  const cosP = Math.cos(0.28), sinP = Math.sin(0.28);

  function put(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const p = yi * size + xi;
    if (z >= zbuf[p]) { zbuf[p] = z; ink[p] = c; }
  }
  function plot3(px, py, pz, c) {
    const rx = px * cosY + pz * sinY, rz = -px * sinY + pz * cosY;
    const ry = py * cosP - rz * sinP, rz2 = py * sinP + rz * cosP;
    put(Math.round(cx + rx), Math.round(cy + ry), rz2, c);
  }
  function rotL(nx, ny, nz) {
    const rx = nx * cosY + nz * sinY, rz = -nx * sinY + nz * cosY;
    const ry = ny * cosP - rz * sinP, rz2 = ny * sinP + rz * cosP;
    return rx * L[0] + ry * L[1] + rz2 * L[2];
  }
  function goldShade(l) {
    if (l > 0.68) return idx.F;
    if (l > 0.42) return idx.Y;
    if (l > 0.14) return idx.G;
    if (l > -0.14) return idx.T;
    if (l > -0.38) return idx.O;
    return idx.J;
  }
  function ironShade(l) {
    if (l > 0.56) return idx.s;
    if (l > 0.22) return idx.m;
    if (l > -0.16) return idx.g;
    return idx.d;
  }
  function box(x0, x1, y0, y1, z0, z1, fn) {
    const nx = Math.max(2, Math.ceil((x1 - x0) * 1.3));
    const ny = Math.max(2, Math.ceil((y1 - y0) * 1.3));
    const nz = Math.max(2, Math.ceil((z1 - z0) * 1.3));
    for (let ix = 0; ix <= nx; ix++) {
      const x = x0 + (x1 - x0) * (ix / nx);
      for (let iy = 0; iy <= ny; iy++) {
        const y = y0 + (y1 - y0) * (iy / ny);
        plot3(x, y, z1, fn(x, y, z1, rotL(0, 0, 1), 1));
        plot3(x, y, z0, fn(x, y, z0, rotL(0, 0, -1), -1));
      }
      for (let iz = 0; iz <= nz; iz++) {
        const z = z0 + (z1 - z0) * (iz / nz);
        plot3(x, y0, z, fn(x, y0, z, rotL(0, -1, 0), 2));
        plot3(x, y1, z, fn(x, y1, z, rotL(0, 1, 0), -2));
      }
    }
    for (let iy = 0; iy <= ny; iy++) {
      const y = y0 + (y1 - y0) * (iy / ny);
      for (let iz = 0; iz <= nz; iz++) {
        const z = z0 + (z1 - z0) * (iz / nz);
        plot3(x1, y, z, fn(x1, y, z, rotL(1, 0, 0), 3));
        plot3(x0, y, z, fn(x0, y, z, rotL(-1, 0, 0), -3));
      }
    }
  }
  function shine(px, py, rad, c) {
    for (let i = -rad; i <= rad; i++) { put(px + i, py, 90, c); put(px, py + i, 90, c); }
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const gp = 0.5 + 0.5 * Math.sin(t * 2 * Math.PI / 48);
    const sheenX = (t >= 10 && t <= 30) ? -10 + ((t - 10) / 20) * 42 : -99;

    // 1. Ornate curved dark wood pistol grip with brass butt cap
    for (let i = 0; i <= 34; i++) {
      const s = i / 34;
      const gx = -18 - s * 10.0, gy = 4.0 + s * 22.0;
      const isCap = s > 0.80;
      for (let dx = -4.6; dx <= 4.6; dx += 0.9) {
        for (let dz = -4.0; dz <= 4.0; dz += 0.9) {
          if (Math.abs(dx) < 3.6 && Math.abs(dz) < 3.0) continue;
          const l = rotL(dx / 4.6, 0, dz / 4.0);
          plot3(gx + dx, gy, dz, isCap ? goldShade(l) : (l > 0.35 ? idx.t : l > -0.1 ? idx.u : idx.n));
        }
      }
    }

    // 2. Main chunky black-iron frame with brass top shroud & decorative side engravings
    box(-21, 24, -10.5, 4.5, -5.6, 5.6, (x, y, z, l, face) => {
      if (face === 3) {
        return Math.hypot(y + 3, z) < 2.6 ? idx.K : goldShade(l);
      }
      if (Math.abs(x - sheenX) < 2.8 && face === 2) return idx.W;
      if (y < -6.8) return goldShade(l + 0.12);
      if (x > 16.5) return goldShade(l);
      if (Math.abs(x + 2.5) < 1.8 || Math.abs(x - 8.5) < 1.6) return goldShade(l);
      // Glowing blue magic crystal cartridge casing embedded on side (+z)
      if (face === 1 && x > -11 && x < 2 && y > -6.5 && y < 1.5) {
        if (Math.abs(x + 4.5) < 4.5 && Math.abs(y + 2.5) < 2.6) {
          if (gp > 0.72 && Math.abs(x + 4.5) < 2.0) return idx.W;
          return gp > 0.4 ? idx.i : idx.e;
        }
        return idx.c;
      }
      return ironShade(l);
    });

    // Raised ornate brass top rib & hammer spur
    box(-22, 26, -13.0, -10.2, -3.2, 3.2, (x, y, z, l) => (Math.abs(x - sheenX) < 2.6 ? idx.W : goldShade(l + 0.12)));
    for (let i = 0; i <= 14; i++) {
      const s = i / 14;
      box(-22 - s * 5, -19.5 - s * 5, -12 - s * 5.5, -9 - s * 5.5, -1.6, 1.6, (x, y, z, l) => goldShade(l));
    }

    // Gold trigger guard loop underneath receiver
    for (let a = 0; a <= Math.PI; a += 0.08) {
      plot3(-6 + Math.cos(a) * 8.5, 4.5 + Math.sin(a) * 8.5, 0, idx.G);
      plot3(-6 + Math.cos(a) * 7.5, 4.5 + Math.sin(a) * 7.5, 0, idx.O);
    }
    for (let s = 0; s <= 5; s += 0.8) plot3(-8 - s * 0.3, 4.5 + s, 0, idx.Y);

    if (gp > 0.72) {
      const rx = -4.5 * cosY + 5.8 * sinY, rz = 4.5 * sinY + 5.8 * cosY;
      const ry = -2.5 * cosP - rz * sinP;
      shine(Math.round(cx + rx), Math.round(cy + ry), 2, idx.i);
    }

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const p = row + x;
        let c = ink[p];
        if (!c && ((x > 0 && ink[p - 1]) || (x < size - 1 && ink[p + 1]) || (y > 0 && ink[p - size]) || (y < size - 1 && ink[p + size]))) c = K;
        if (c) data[p] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return magicgun_iso;
},
function(){
const beamblade_iso = (() => {
  // ビームブレード　12fps・36コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "d", "g", "m", "B", "S", "A", "C", "b", "c", "e", "i", "W"];
  const colors = {
    K: "#201729", d: "#2c2938", g: "#413e52", m: "#5f5d74",
    B: "#505478", S: "#788eb7", A: "#abc4e5", C: "#daeefe",
    b: "#2c62bd", c: "#4498eb", e: "#7fd4ff", i: "#ccf3ff", W: "#fffefb"
  };
  const idx = {};
  const pal32 = new Uint32Array(keys.length);
  for (let i = 1; i < keys.length; i++) {
    idx[keys[i]] = i;
    const n = parseInt(colors[keys[i]].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = idx.K;
  const N = size * size;
  const ink = new Uint8Array(N);
  const zbuf = new Float32Array(N);
  const isBeam = new Uint8Array(N);
  const L = [-0.48, -0.58, 0.66];

  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function basis(rawU, rawV) {
    const U = norm(rawU);
    const d = rawV[0] * U[0] + rawV[1] * U[1] + rawV[2] * U[2];
    const V = norm([rawV[0] - d * U[0], rawV[1] - d * U[1], rawV[2] - d * U[2]]);
    let W = norm(cross(V, U));
    if (W[2] < 0) W = [-W[0], -W[1], -W[2]];
    return [U, V, W];
  }
  const [U, V, W] = basis([0.70, -0.70, 0.14], [-0.63, -0.60, -0.34]);
  const ox = 24, oy = 59;

  function put(x, y, z, c, beamFlag) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const p = yi * size + xi;
    if (z >= zbuf[p]) { zbuf[p] = z; ink[p] = c; isBeam[p] = beamFlag ? 1 : 0; }
  }
  function dotN(nu, nv, nw) {
    const nx = nu * U[0] + nv * V[0] + nw * W[0];
    const ny = nu * U[1] + nv * V[1] + nw * W[1];
    const nz = nu * U[2] + nv * V[2] + nw * W[2];
    const l = Math.hypot(nx, ny, nz) || 1;
    return (nx * L[0] + ny * L[1] + nz * L[2]) / l;
  }
  function plot3(u, v, w, c, beamFlag) {
    put(Math.round(ox + u * U[0] + v * V[0] + w * W[0]), Math.round(oy + u * U[1] + v * V[1] + w * W[1]), u * U[2] + v * V[2] + w * W[2], c, beamFlag);
  }
  function shine(cx, cy, rad, c) {
    for (let i = -rad; i <= rad; i++) { put(cx + i, cy, 90, c, true); put(cx, cy + i, 90, c, true); }
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); isBeam.fill(0); data.fill(0);
    const t = ((frame % 36) + 36) % 36;
    const flicker = (t % 3 === 0) ? 0.55 : 0;
    const pulseE = Math.sin(t * 2 * Math.PI / 18);

    // 1. Sleek cylindrical black-and-silver sci-fi grip hilt (u = -20..12)
    for (let i = 0; i <= 64; i++) {
      const s = i / 64;
      const u = -20 + s * 32;
      const isPom = s < 0.14, isEmit = s > 0.78;
      const isRib = (s > 0.18 && s < 0.62 && Math.sin(s * 68) > 0.35);
      const isBtn = s > 0.65 && s < 0.74;
      const r = isEmit ? 4.9 + (s - 0.78) * 6.0 : isPom ? 4.2 : isRib ? 3.85 : 3.45;
      for (let j = 0; j < 28; j++) {
        const a = (j / 28) * Math.PI * 2;
        const c0 = Math.cos(a), s0 = Math.sin(a);
        const l = dotN(0, c0, s0);
        let col;
        if (isBtn && s0 > 0.7 && Math.abs(c0) < 0.35) col = idx.e;
        else if (isEmit || isPom || !isRib && s > 0.62) {
          col = l > 0.68 ? idx.W : l > 0.36 ? idx.C : l > 0.04 ? idx.A : l > -0.28 ? idx.S : idx.B;
        } else {
          col = isRib ? idx.d : l > 0.3 ? idx.m : idx.g;
        }
        plot3(u, c0 * r, s0 * r, col, false);
      }
    }
    // Glowing cyan emitter lens mouth
    for (let j = 0; j < 24; j++) {
      const a = (j / 24) * Math.PI * 2;
      plot3(12.2, Math.cos(a) * 3.8, Math.sin(a) * 3.8, idx.i, true);
    }

    // 2. Vibrant glowing cyan energy blade layered with blazing white core in front!
    const len = 54.0;
    for (let i = 0; i <= 116; i++) {
      const s = i / 116;
      const u = 12.0 + s * len;
      const wave = Math.sin(s * 18 + t * 0.9) * 0.45 + flicker;
      const tip = s > 0.90 ? Math.sqrt(Math.max(0.08, 1 - ((s - 0.90) / 0.10) ** 2)) : 1;
      const outerR = (5.0 + wave * 0.6) * tip;
      const vSteps = Math.max(4, Math.ceil(outerR * 3));
      for (let iv = -vSteps; iv <= vSteps; iv++) {
        const vn = iv / vSteps;
        const av = Math.abs(vn);
        const col = av < 0.28 ? idx.W : av < 0.56 ? idx.i : av < 0.80 ? (Math.sin(s * 14 + t * 0.8 + vn) > 0.3 && pulseE > 0 ? idx.i : idx.e) : idx.c;
        // Layered Z offset guarantees blazing white core always renders cleanly in front of cyan aura!
        plot3(u, vn * outerR, (1 - av) * 5.0, col, true);
      }
    }

    if (t % 6 < 3) {
      shine(Math.round(ox + 65 * U[0]), Math.round(oy + 65 * U[1]), t % 6 === 1 ? 2 : 1, idx.W);
    }

    // Outline: dark K around solid metal hilt, vivid blue b around glowing energy beam!
    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const p = row + x;
        let c = ink[p];
        if (!c) {
          const n1 = x > 0 && ink[p - 1], n2 = x < size - 1 && ink[p + 1];
          const n3 = y > 0 && ink[p - size], n4 = y < size - 1 && ink[p + size];
          if (n1 || n2 || n3 || n4) {
            const nearBeam = (n1 && isBeam[p - 1]) || (n2 && isBeam[p + 1]) || (n3 && isBeam[p - size]) || (n4 && isBeam[p + size]);
            const nearHilt = (n1 && !isBeam[p - 1]) || (n2 && !isBeam[p + 1]) || (n3 && !isBeam[p - size]) || (n4 && !isBeam[p + size]);
            c = nearHilt ? K : (nearBeam ? idx.b : K);
          }
        }
        if (c) data[p] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return beamblade_iso;
},
function(){
const plasmarifle_iso = (() => {
  // プラズマライフル　12fps・48コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "d", "g", "m", "s", "B", "S", "A", "C", "W", "o", "T", "Y", "F"];
  const colors = {
    K: "#201729", d: "#2c2938", g: "#413e52", m: "#5f5d74", s: "#86869e",
    B: "#505478", S: "#788eb7", A: "#abc4e5", C: "#daeefe", W: "#fffefb",
    o: "#ff641f", T: "#f79f2a", Y: "#ffed76", F: "#fffbd0"
  };
  const idx = {};
  const pal32 = new Uint32Array(keys.length);
  for (let i = 1; i < keys.length; i++) {
    idx[keys[i]] = i;
    const n = parseInt(colors[keys[i]].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = idx.K;
  const N = size * size;
  const ink = new Uint8Array(N);
  const zbuf = new Float32Array(N);
  const L = [-0.48, -0.58, 0.66];
  const cosY = Math.cos(0.42), sinY = Math.sin(0.42);
  const cosP = Math.cos(0.28), sinP = Math.sin(0.28);

  function put(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const p = yi * size + xi;
    if (z >= zbuf[p]) { zbuf[p] = z; ink[p] = c; }
  }
  function rotL(nx, ny, nz) {
    const rx = nx * cosY + nz * sinY, rz = -nx * sinY + nz * cosY;
    const ry = ny * cosP - rz * sinP, rz2 = ny * sinP + rz * cosP;
    return rx * L[0] + ry * L[1] + rz2 * L[2];
  }
  function whiteShade(l) {
    if (l > 0.72) return idx.W;
    if (l > 0.36) return idx.C;
    if (l > 0.02) return idx.A;
    if (l > -0.28) return idx.S;
    return idx.B;
  }
  function darkShade(l) {
    if (l > 0.50) return idx.s;
    if (l > 0.16) return idx.m;
    if (l > -0.18) return idx.g;
    return idx.d;
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const bob = Math.round(Math.sin(t * Math.PI / 24) * 1.2);
    const cx = 42, cy = 40 + bob;

    function plot3(px, py, pz, c) {
      const rx = px * cosY + pz * sinY, rz = -px * sinY + pz * cosY;
      const ry = py * cosP - rz * sinP, rz2 = py * sinP + rz * cosP;
      put(Math.round(cx + rx), Math.round(cy + ry), rz2, c);
    }
    function box(x0, x1, y0, y1, z0, z1, fn) {
      const nx = Math.max(2, Math.ceil((x1 - x0) * 1.25));
      const ny = Math.max(2, Math.ceil((y1 - y0) * 1.25));
      const nz = Math.max(2, Math.ceil((z1 - z0) * 1.25));
      for (let ix = 0; ix <= nx; ix++) {
        const x = x0 + (x1 - x0) * (ix / nx);
        for (let iy = 0; iy <= ny; iy++) {
          const y = y0 + (y1 - y0) * (iy / ny);
          plot3(x, y, z1, fn(x, y, z1, rotL(0, 0, 1), 1));
          plot3(x, y, z0, fn(x, y, z0, rotL(0, 0, -1), -1));
        }
        for (let iz = 0; iz <= nz; iz++) {
          const z = z0 + (z1 - z0) * (iz / nz);
          plot3(x, y0, z, fn(x, y0, z, rotL(0, -1, 0), 2));
          plot3(x, y1, z, fn(x, y1, z, rotL(0, 1, 0), -2));
        }
      }
      for (let iy = 0; iy <= ny; iy++) {
        const y = y0 + (y1 - y0) * (iy / ny);
        for (let iz = 0; iz <= nz; iz++) {
          const z = z0 + (z1 - z0) * (iz / nz);
          plot3(x1, y, z, fn(x1, y, z, rotL(1, 0, 0), 3));
          plot3(x0, y, z, fn(x0, y, z, rotL(-1, 0, 0), -3));
        }
      }
    }

    // 1. Dark-grey bulky rear stock
    box(-34, -15, -4, 9.5, -4.6, 4.6, (x, y, z, l) => darkShade(l));
    // Lower dark grip handle
    for (let i = 0; i <= 20; i++) {
      const s = i / 20;
      box(-14 - s * 4.5, -8.5 - s * 4.5, 9 + s * 11, 12 + s * 11, -3.2, 3.2, (x, y, z, l) => darkShade(l));
    }

    // 2. Futuristic glossy white upper shroud & receiver body
    box(-18, 22, -10.5, 4.5, -5.6, 5.6, (x, y, z, l, face) => {
      // 4 glowing orange plasma energy coils pulsing rear-to-muzzle!
      if (face === 1 && x >= -2 && x <= 17 && y >= -5.5 && y <= 1.5) {
        const coilIdx = Math.floor((x + 2) / 5);
        const lx = ((x + 2) % 5);
        if (coilIdx >= 0 && coilIdx < 4 && lx >= 0.8 && lx <= 3.6) {
          const phase = ((t / 48) * 4 - coilIdx + 4) % 4;
          const bright = phase < 1.1;
          return bright ? (Math.abs(y + 2) < 1.6 ? idx.W : idx.F) : (Math.abs(y + 2) < 1.4 ? idx.Y : idx.o);
        }
        return idx.d;
      }
      return whiteShade(l);
    });
    // Raised top carrying optic rail
    box(-12, 10, -14.5, -10.2, -3.6, 3.6, (x, y, z, l, face) => (face === 2 ? idx.C : darkShade(l)));
    // Dark lower chassis under shroud
    box(-15, 22, 4.5, 9.8, -4.8, 4.8, (x, y, z, l) => darkShade(l));
    // Trigger guard loop
    for (let x = -7; x <= 4; x += 0.9) plot3(x, 14.5, 0, idx.g);
    plot3(4, 12, 0, idx.g); plot3(4, 10, 0, idx.g);

    // 3. Heavy vented sci-fi muzzle barrel extending right
    box(22, 34, -8.2, 2.5, -3.8, 3.8, (x, y, z, l, face) => {
      if (face === 3) return Math.hypot(y + 2.8, z) < 2.2 ? idx.K : idx.m;
      return ((x | 0) % 4 === 0) ? idx.d : darkShade(l + 0.08);
    });

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const p = row + x;
        let c = ink[p];
        if (!c && ((x > 0 && ink[p - 1]) || (x < size - 1 && ink[p + 1]) || (y > 0 && ink[p - size]) || (y < size - 1 && ink[p + size]))) c = K;
        if (c) data[p] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return plasmarifle_iso;
},
function(){
const laserpistol_iso = (() => {
  // レーザーピストル　12fps・40コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "d", "g", "m", "B", "S", "A", "C", "W", "M", "E", "R", "P"];
  const colors = {
    K: "#201729", d: "#2c2938", g: "#413e52", m: "#5f5d74",
    B: "#505478", S: "#788eb7", A: "#abc4e5", C: "#daeefe", W: "#fffefb",
    M: "#7a1536", E: "#bd1734", R: "#f33743", P: "#ff7f7d"
  };
  const idx = {};
  const pal32 = new Uint32Array(keys.length);
  for (let i = 1; i < keys.length; i++) {
    idx[keys[i]] = i;
    const n = parseInt(colors[keys[i]].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = idx.K;
  const N = size * size;
  const ink = new Uint8Array(N);
  const zbuf = new Float32Array(N);
  const L = [-0.48, -0.58, 0.66];
  const cx = 42, cy = 40;
  const cosY = Math.cos(0.42), sinY = Math.sin(0.42);
  const cosP = Math.cos(0.28), sinP = Math.sin(0.28);

  function put(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const p = yi * size + xi;
    if (z >= zbuf[p]) { zbuf[p] = z; ink[p] = c; }
  }
  function plot3(px, py, pz, c) {
    const rx = px * cosY + pz * sinY, rz = -px * sinY + pz * cosY;
    const ry = py * cosP - rz * sinP, rz2 = py * sinP + rz * cosP;
    put(Math.round(cx + rx), Math.round(cy + ry), rz2, c);
  }
  function rotL(nx, ny, nz) {
    const rx = nx * cosY + nz * sinY, rz = -nx * sinY + nz * cosY;
    const ry = ny * cosP - rz * sinP, rz2 = ny * sinP + rz * cosP;
    return rx * L[0] + ry * L[1] + rz2 * L[2];
  }
  function silverShade(l) {
    if (l > 0.72) return idx.W;
    if (l > 0.36) return idx.C;
    if (l > 0.02) return idx.A;
    if (l > -0.28) return idx.S;
    return idx.B;
  }
  function shine(px, py, rad, c) {
    for (let i = -rad; i <= rad; i++) { put(px + i, py, 90, c); put(px, py + i, 90, c); }
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % 40) + 40) % 40;
    const gp = 0.5 + 0.5 * Math.sin(t * 2 * Math.PI / 20);
    const redCol = gp > 0.72 ? idx.W : gp > 0.4 ? idx.P : idx.R;
    const sheenX = (t >= 4 && t <= 26) ? -22 + ((t - 4) / 22) * 48 : -99;

    // 1. Sleek rounded black pistol grip hanging down
    for (let i = 0; i <= 38; i++) {
      const s = i / 38;
      const gx = -18 - s * 10.0, gy = 6.2 + s * 23.5;
      for (let j = 0; j < 44; j++) {
        const a = (j / 44) * Math.PI * 2;
        const c0 = Math.cos(a), s0 = Math.sin(a);
        const l = rotL(c0, 0, s0);
        plot3(gx + c0 * 5.6, gy, s0 * 4.8, l > 0.35 ? idx.m : l > -0.1 ? idx.g : idx.d);
      }
    }

    // 2. Streamlined rounded white-silver sci-fi barrel shroud!
    for (let i = 0; i <= 124; i++) {
      const s = i / 124;
      const x = -29 + s * 59;
      const taper = s < 0.14 ? 0.65 + (s / 0.14) * 0.35 : s > 0.90 ? 1 - (s - 0.90) * 1.4 : 1;
      const rY = 12.2 * taper, rZ = 8.4 * taper;
      for (let j = 0; j < 72; j++) {
        const a = (j / 72) * Math.PI * 2;
        const c0 = Math.cos(a), s0 = Math.sin(a);
        const py = -3.5 + c0 * rY, pz = s0 * rZ;
        const isSlit = s0 > 0.66 && Math.abs(c0) < 0.22 && x > -11 && x < 18;
        const isBackRed = s0 > 0.45 && c0 < -0.22 && c0 > -0.58 && x > -23 && x < -15;
        let col;
        if (isSlit) {
          col = (gp > 0.85 && Math.abs(x - 3.5) < 7) ? idx.W : redCol;
        } else if (isBackRed) {
          col = idx.R;
        } else if (Math.abs(x - sheenX) < 3.6 && c0 < 0.2) {
          col = idx.W;
        } else {
          col = silverShade(rotL(s < 0.12 ? -0.4 : 0, c0, s0));
        }
        plot3(x, py, pz, col);
      }
    }

    // Red glowing cylindrical muzzle emitter tip!
    for (let dy = -4.8; dy <= 4.8; dy += 0.75) {
      for (let dz = -4.6; dz <= 4.6; dz += 0.75) {
        if ((dy / 4.8) ** 2 + (dz / 4.6) ** 2 <= 1) {
          plot3(30.5, -3.5 + dy, dz, Math.hypot(dy, dz) < 2.4 ? redCol : idx.E);
        }
      }
    }

    // Trigger loop
    for (let x = -8; x <= 5; x += 0.9) plot3(x, 14.0, 0, idx.B);
    plot3(5, 11.0, 0, idx.B);

    if (gp > 0.78) {
      const rx = 31.5 * cosY, rz = -31.5 * sinY;
      const ry = -3.5 * cosP - rz * sinP;
      shine(Math.round(cx + rx), Math.round(cy + ry), 2, idx.P);
    }

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const p = row + x;
        let c = ink[p];
        if (!c && ((x > 0 && ink[p - 1]) || (x < size - 1 && ink[p + 1]) || (y > 0 && ink[p - size]) || (y < size - 1 && ink[p + size]))) c = K;
        if (c) data[p] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return laserpistol_iso;
},
function(){
const railgun_iso = (() => {
  // レールガン　12fps・52コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "d", "g", "m", "s", "B", "S", "A", "z", "b", "c", "e", "i", "W"];
  const colors = {
    K: "#201729", d: "#2c2938", g: "#413e52", m: "#5f5d74", s: "#86869e",
    B: "#505478", S: "#788eb7", A: "#abc4e5",
    z: "#182147", b: "#2c62bd", c: "#4498eb", e: "#7fd4ff", i: "#ccf3ff", W: "#fffefb"
  };
  const idx = {};
  const pal32 = new Uint32Array(keys.length);
  for (let i = 1; i < keys.length; i++) {
    idx[keys[i]] = i;
    const n = parseInt(colors[keys[i]].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = idx.K;
  const N = size * size;
  const ink = new Uint8Array(N);
  const zbuf = new Float32Array(N);
  const L = [-0.48, -0.58, 0.66];
  const cx = 41, cy = 41;
  const cosY = Math.cos(0.38), sinY = Math.sin(0.38);
  const cosP = Math.cos(0.28), sinP = Math.sin(0.28);

  function put(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const p = yi * size + xi;
    if (z >= zbuf[p]) { zbuf[p] = z; ink[p] = c; }
  }
  function plot3(px, py, pz, c) {
    const rx = px * cosY + pz * sinY, rz = -px * sinY + pz * cosY;
    const ry = py * cosP - rz * sinP, rz2 = py * sinP + rz * cosP;
    put(Math.round(cx + rx), Math.round(cy + ry), rz2, c);
  }
  function rotL(nx, ny, nz) {
    const rx = nx * cosY + nz * sinY, rz = -nx * sinY + nz * cosY;
    const ry = ny * cosP - rz * sinP, rz2 = ny * sinP + rz * cosP;
    return rx * L[0] + ry * L[1] + rz2 * L[2];
  }
  function darkShade(l) {
    if (l > 0.50) return idx.s;
    if (l > 0.16) return idx.m;
    if (l > -0.18) return idx.g;
    return idx.d;
  }
  function shine(px, py, rad, c) {
    for (let i = -rad; i <= rad; i++) { put(px + i, py, 90, c); put(px, py + i, 90, c); }
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % 52) + 52) % 52;
    const lit = t === 0 ? 3 : Math.min(5, Math.floor(t / 7));

    function box(x0, x1, y0, y1, z0, z1, fn) {
      const nx = Math.max(2, Math.ceil((x1 - x0) * 1.2));
      const ny = Math.max(2, Math.ceil((y1 - y0) * 1.2));
      const nz = Math.max(2, Math.ceil((z1 - z0) * 1.2));
      for (let ix = 0; ix <= nx; ix++) {
        const x = x0 + (x1 - x0) * (ix / nx);
        for (let iy = 0; iy <= ny; iy++) {
          const y = y0 + (y1 - y0) * (iy / ny);
          plot3(x, y, z1, fn(x, y, z1, rotL(0, 0, 1), 1));
          plot3(x, y, z0, fn(x, y, z0, rotL(0, 0, -1), -1));
        }
        for (let iz = 0; iz <= nz; iz++) {
          const z = z0 + (z1 - z0) * (iz / nz);
          plot3(x, y0, z, fn(x, y0, z, rotL(0, -1, 0), 2));
          plot3(x, y1, z, fn(x, y1, z, rotL(0, 1, 0), -2));
        }
      }
      for (let iy = 0; iy <= ny; iy++) {
        const y = y0 + (y1 - y0) * (iy / ny);
        for (let iz = 0; iz <= nz; iz++) {
          const z = z0 + (z1 - z0) * (iz / nz);
          plot3(x1, y, z, fn(x1, y, z, rotL(1, 0, 0), 3));
          plot3(x0, y, z, fn(x0, y, z, rotL(-1, 0, 0), -3));
        }
      }
    }

    // 1. Rear silver top scope box + dark receiver housing
    box(-26, -9, -15.5, -9.2, -3.4, 3.4, (x, y, z, l) => (l > 0.35 ? idx.A : l > 0 ? idx.S : idx.B));
    // Pistol grip
    for (let i = 0; i <= 20; i++) {
      const s = i / 20;
      box(-22 - s * 4.5, -16.5 - s * 4.5, 5.5 + s * 11, 8.5 + s * 11, -3.2, 3.2, (x, y, z, l) => darkShade(l));
    }

    // Main chunky dark-grey receiver with 5 sequential blue charge meter bars!
    box(-35, -3, -9.2, 6.2, -5.0, 5.0, (x, y, z, l, face) => {
      if (face === 1 && x >= -30 && x <= -8 && y >= -2.5 && y <= 3.0) {
        const barIdx = Math.floor((x + 30) / 4.6);
        const lx = ((x + 30) % 4.6);
        if (barIdx >= 0 && barIdx < 5 && lx >= 0.8 && lx <= 3.4) {
          if (barIdx < lit) {
            return barIdx === lit - 1 ? (Math.abs(y) < 1.2 ? idx.W : idx.i) : idx.e;
          }
          return idx.z;
        }
      }
      return darkShade(l);
    });

    // 2. Iconic twin long parallel electromagnetic rails extending right!
    for (const ry0 of [-8.8, 0.2]) {
      box(-3, 35, ry0, ry0 + 5.2, -3.8, 3.8, (x, y, z, l, face) => {
        // Segmented glowing coil vents along rails
        const seg = (((x + 3) % 7.5) + 7.5) % 7.5;
        if (face === 1 && seg > 2.2 && seg < 4.6 && ((ry0 < 0 && y > -5.5) || (ry0 > 0 && y < 2.2))) {
          return lit >= 4 ? idx.e : idx.b;
        }
        return seg < 1.0 ? idx.S : darkShade(l + (ry0 < 0 ? 0.08 : -0.04));
      });
    }

    // Small glowing blue spark zipping forward between parallel rails once charged!
    if (t >= 34 && t <= 50) {
      const sx = -2 + ((t - 34) / 16) * 35;
      plot3(sx, -1.8, 0, idx.W);
      plot3(sx - 1.5, -2.5, 0, idx.e);
      plot3(sx - 2.5, -1.0, 0, idx.e);
      plot3(sx + 1.5, -1.8, 0, idx.i);
      if (t % 2 === 0) {
        const rx = sx * cosY, rz = -sx * sinY;
        const ry = -1.8 * cosP - rz * sinP;
        shine(Math.round(cx + rx), Math.round(cy + ry), 1, idx.i);
      }
    }

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const p = row + x;
        let c = ink[p];
        if (!c && ((x > 0 && ink[p - 1]) || (x < size - 1 && ink[p + 1]) || (y > 0 && ink[p - size]) || (y < size - 1 && ink[p + size]))) c = K;
        if (c) data[p] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return railgun_iso;
},
function(){
const stunbaton_iso = (() => {
  // スタンバトン　12fps・36コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "d", "g", "m", "s", "S", "A", "C", "c", "e", "i", "W"];
  const colors = {
    K: "#201729", d: "#2c2938", g: "#413e52", m: "#5f5d74", s: "#86869e",
    S: "#788eb7", A: "#abc4e5", C: "#daeefe",
    c: "#4498eb", e: "#7fd4ff", i: "#ccf3ff", W: "#fffefb"
  };
  const idx = {};
  const pal32 = new Uint32Array(keys.length);
  for (let i = 1; i < keys.length; i++) {
    idx[keys[i]] = i;
    const n = parseInt(colors[keys[i]].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = idx.K;
  const N = size * size;
  const ink = new Uint8Array(N);
  const zbuf = new Float32Array(N);
  const L = [-0.48, -0.58, 0.66];

  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function basis(rawU, rawV) {
    const U = norm(rawU);
    const d = rawV[0] * U[0] + rawV[1] * U[1] + rawV[2] * U[2];
    const V = norm([rawV[0] - d * U[0], rawV[1] - d * U[1], rawV[2] - d * U[2]]);
    let W = norm(cross(V, U));
    if (W[2] < 0) W = [-W[0], -W[1], -W[2]];
    return [U, V, W];
  }
  const [U, V, W] = basis([0.70, -0.70, 0.14], [-0.63, -0.60, -0.34]);
  const ox = 24, oy = 59;

  function put(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const p = yi * size + xi;
    if (z >= zbuf[p]) { zbuf[p] = z; ink[p] = c; }
  }
  function dotN(nu, nv, nw) {
    const nx = nu * U[0] + nv * V[0] + nw * W[0];
    const ny = nu * U[1] + nv * V[1] + nw * W[1];
    const nz = nu * U[2] + nv * V[2] + nw * W[2];
    const l = Math.hypot(nx, ny, nz) || 1;
    return (nx * L[0] + ny * L[1] + nz * L[2]) / l;
  }
  function plot3(u, v, w, c) {
    put(Math.round(ox + u * U[0] + v * V[0] + w * W[0]), Math.round(oy + u * U[1] + v * V[1] + w * W[1]), u * U[2] + v * V[2] + w * W[2], c);
  }
  function steelShade(l) {
    if (l > 0.72) return idx.W;
    if (l > 0.42) return idx.C;
    if (l > 0.12) return idx.A;
    return idx.S;
  }
  function shine(cx, cy, rad, c) {
    for (let i = -rad; i <= rad; i++) { put(cx + i, cy, 90, c); put(cx, cy + i, 90, c); }
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % 36) + 36) % 36;

    // 1. Insulated black rubber grip + steel pommel + chunky silver shaft (u = -20..44)
    for (let i = 0; i <= 112; i++) {
      const s = i / 112;
      const u = -20 + s * 64;
      const isPom = s < 0.08, isGrip = s >= 0.08 && s < 0.44;
      const isGuard = s >= 0.44 && s < 0.50;
      const isHead = s > 0.86;
      const rib = isGrip ? Math.sin(s * Math.PI * 30) : 0;
      const r = isGuard ? 5.8 : isHead ? 5.2 : isGrip ? 3.5 + (rib > 0.5 ? 0.3 : 0) : 3.4;
      for (let j = 0; j < 28; j++) {
        const a = (j / 28) * Math.PI * 2;
        const c0 = Math.cos(a), s0 = Math.sin(a);
        const l = dotN(0, c0, s0);
        let col;
        if (isPom || isGuard) col = steelShade(l);
        else if (isGrip) col = rib < -0.68 ? idx.d : l > 0.3 ? idx.m : idx.g;
        else if (s > 0.62 && s < 0.68 && s0 > 0.65 && Math.abs(c0) < 0.38) col = t % 12 < 6 ? idx.i : idx.c;
        else if (isHead) col = l > 0.35 ? idx.s : l > -0.1 ? idx.m : idx.g;
        else col = steelShade(l);
        plot3(u, c0 * r, s0 * r, col);
      }
    }

    // 2. Twin metallic shock prongs jutting outward from emitter head!
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 38; i++) {
        const s = i / 38;
        const u = 43.5 + s * 18.5;
        const v = side * (3.6 + s * 4.8);
        const r = 2.0 * (1 - s * 0.25);
        for (let j = 0; j < 18; j++) {
          const a = (j / 18) * Math.PI * 2;
          const c0 = Math.cos(a), s0 = Math.sin(a);
          plot3(u, v + c0 * r, s0 * r, s > 0.78 ? idx.W : steelShade(dotN(0.2, c0, s0)));
        }
      }
    }

    // 3. Crackling blue-white electric spark arcing between twin prongs!
    const step = t % 6;
    const pts = step < 2
      ? [[-6, 0], [-2.5, 2.2], [1.8, -1.8], [6, 0]]
      : step < 4
        ? [[-6, -0.5], [-1.5, -2.0], [2.2, 2.0], [6, 0.5]]
        : [[-6, 0.5], [-2.2, 1.5], [1.2, -2.2], [6, -0.5]];
    for (let i = 0; i < pts.length - 1; i++) {
      const [v0, w0] = pts[i], [v1, w1] = pts[i + 1];
      for (let k = 0; k <= 12; k++) {
        const f = k / 12;
        const pv = v0 + (v1 - v0) * f, pw = w0 + (w1 - w0) * f;
        plot3(60.0 + (step % 2 ? 0.5 : -0.5), pv, pw, k % 2 === 0 ? idx.W : idx.i);
        plot3(60.0, pv + (step % 2 ? 1 : -1), pw, idx.e);
      }
    }
    if (step === 1 || step === 4 || t === 0) {
      shine(Math.round(ox + 60 * U[0]), Math.round(oy + 60 * U[1]), 2, idx.i);
    }

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const p = row + x;
        let c = ink[p];
        if (!c && ((x > 0 && ink[p - 1]) || (x < size - 1 && ink[p + 1]) || (y > 0 && ink[p - size]) || (y < size - 1 && ink[p + size]))) c = K;
        if (c) data[p] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return stunbaton_iso;
},
function(){
const energyshield_iso = (() => {
  // エネルギーシールド　12fps・48コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "S", "A", "C", "b", "c", "e", "i", "W"];
  const colors = {
    K: "#201729", S: "#788eb7", A: "#abc4e5", C: "#daeefe",
    b: "#2c62bd", c: "#4498eb", e: "#7fd4ff", i: "#ccf3ff", W: "#fffefb"
  };
  const idx = {};
  const pal32 = new Uint32Array(keys.length);
  for (let i = 1; i < keys.length; i++) {
    idx[keys[i]] = i;
    const n = parseInt(colors[keys[i]].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = idx.K;
  const N = size * size;
  const ink = new Uint8Array(N);
  const zbuf = new Float32Array(N);
  const isEnergy = new Uint8Array(N);
  const cx = 41, cy = 42;
  const cosY = Math.cos(0.42), sinY = Math.sin(0.42);
  const cosP = Math.cos(0.18), sinP = Math.sin(0.18);

  function put(x, y, z, c, en) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const p = yi * size + xi;
    if (z >= zbuf[p]) { zbuf[p] = z; ink[p] = c; isEnergy[p] = en ? 1 : 0; }
  }
  function plot3(px, py, pz, c, en) {
    const rx = px * cosY + pz * sinY, rz = -px * sinY + pz * cosY;
    const ry = py * cosP - rz * sinP, rz2 = py * sinP + rz * cosP;
    put(Math.round(cx + rx), Math.round(cy + ry), rz2, c, en);
  }
  function shine(px, py, rad, c) {
    for (let i = -rad; i <= rad; i++) { put(px + i, py, 90, c, true); put(px, py + i, 90, c, true); }
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); isEnergy.fill(0); data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const waveY = 30 - (t / 48) * 62;
    const pulseRim = 0.5 + 0.5 * Math.sin(t * 2 * Math.PI / 24);

    // 1. Curved floating hexagonal energy lattice barrier shield!
    for (let py = -31; py <= 31; py += 0.8) {
      // Tapered shield silhouette: flat broad top tapering down to rounded kite point
      const halfW = py < -6 ? 26.0 - Math.max(0, (-py - 24) * 0.45) : 26.0 * (1 - Math.pow((py + 6) / 37, 1.55));
      if (halfW < 2.0) continue;
      for (let px = -halfW; px <= halfW; px += 0.8) {
        // Gentle curved barrel bow in Z toward viewer
        const pz = Math.cos((px / 28) * Math.PI * 0.5) * 8.5;
        const onOuter = Math.abs(Math.abs(px) - halfW) < 2.0 || py < -28.8 || py > 29.0;
        // True hexagonal honeycomb lattice grid test!
        const hx = Math.abs((((px + 60) % 12) + 12) % 12 - 6);
        const hy = Math.abs((((py + 60 + (Math.floor((px + 60) / 12) & 1) * 5.2) % 10.4) + 10.4) % 10.4 - 5.2);
        const hexDist = Math.max(hx, hx * 0.5 + hy * 0.86);
        const onHex = hexDist > 4.25;
        if (!onOuter && !onHex) continue;

        const dWave = Math.abs(py - waveY);
        let col;
        if (dWave < 2.4) col = idx.W;
        else if (dWave < 5.2) col = idx.i;
        else if (onOuter) col = pulseRim > 0.55 || py < -14 ? idx.i : idx.e;
        else col = py < -4 ? idx.e : idx.c;
        plot3(px, py, pz, col, true);
      }
    }

    // 2. Compact silver emitter generator core mounted at center!
    for (let px = -10; px <= 10; px += 0.8) {
      for (let py = -4.2; py <= 4.2; py += 0.8) {
        for (let pz = 5.0; pz <= 11.2; pz += 0.85) {
          if (Math.abs(px) < 9.2 && Math.abs(py) < 3.4 && pz < 10.4) continue;
          const isLens = Math.abs(px) < 3.0 && Math.abs(py) < 2.0 && pz > 9.8;
          const col = isLens ? idx.W : py < -2.6 ? idx.C : py > 2.6 ? idx.S : idx.A;
          plot3(px, py, pz, col, false);
        }
      }
    }
    if (t % 12 < 6) {
      const rx = 11.2 * sinY, rz = 11.2 * cosY;
      shine(Math.round(cx + rx), Math.round(cy - rz * sinP), t % 6 === 2 ? 2 : 1, idx.W);
    }

    // Outline: dark K around silver generator, crisp blue b around energy lattice!
    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const p = row + x;
        let c = ink[p];
        if (!c) {
          const n1 = x > 0 && ink[p - 1], n2 = x < size - 1 && ink[p + 1];
          const n3 = y > 0 && ink[p - size], n4 = y < size - 1 && ink[p + size];
          if (n1 || n2 || n3 || n4) {
            const nearGen = (n1 && !isEnergy[p - 1]) || (n2 && !isEnergy[p + 1]) || (n3 && !isEnergy[p - size]) || (n4 && !isEnergy[p + size]);
            c = nearGen ? K : idx.b;
          }
        }
        if (c) data[p] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return energyshield_iso;
},
function(){
const flamethrower_iso = (() => {
  // 火炎放射器　12fps・36コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "d", "g", "m", "s", "A", "S", "M", "E", "R", "P", "r", "O", "G", "Y", "b", "c", "e", "i", "W"];
  const colors = {
    K: "#201729", d: "#2c2938", g: "#413e52", m: "#5f5d74", s: "#86869e", A: "#abc4e5", S: "#788eb7",
    M: "#7a1536", E: "#bd1734", R: "#f33743", P: "#ff7f7d", r: "#ffd0c4",
    O: "#d97a12", G: "#ffc523", Y: "#ffed76",
    b: "#2c62bd", c: "#4498eb", e: "#7fd4ff", i: "#ccf3ff", W: "#fffefb"
  };
  const idx = {};
  const pal32 = new Uint32Array(keys.length);
  for (let i = 1; i < keys.length; i++) {
    idx[keys[i]] = i;
    const n = parseInt(colors[keys[i]].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = idx.K;
  const N = size * size;
  const ink = new Uint8Array(N);
  const zbuf = new Float32Array(N);
  const L = [-0.48, -0.58, 0.66];
  const cosY = Math.cos(0.40), sinY = Math.sin(0.40);
  const cosP = Math.cos(0.28), sinP = Math.sin(0.28);

  function put(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const p = yi * size + xi;
    if (z >= zbuf[p]) { zbuf[p] = z; ink[p] = c; }
  }
  function rotL(nx, ny, nz) {
    const rx = nx * cosY + nz * sinY, rz = -nx * sinY + nz * cosY;
    const ry = ny * cosP - rz * sinP, rz2 = ny * sinP + rz * cosP;
    return rx * L[0] + ry * L[1] + rz2 * L[2];
  }
  function darkShade(l) {
    if (l > 0.50) return idx.s;
    if (l > 0.16) return idx.m;
    if (l > -0.18) return idx.g;
    return idx.d;
  }
  function redShade(l) {
    if (l > 0.72) return idx.r;
    if (l > 0.44) return idx.P;
    if (l > 0.12) return idx.R;
    if (l > -0.22) return idx.E;
    return idx.M;
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % 36) + 36) % 36;
    const vib = (t % 4 === 0) ? 1 : 0;
    const cx = 40, cy = 40 + vib;

    function plot3(px, py, pz, c) {
      const rx = px * cosY + pz * sinY, rz = -px * sinY + pz * cosY;
      const ry = py * cosP - rz * sinP, rz2 = py * sinP + rz * cosP;
      put(Math.round(cx + rx), Math.round(cy + ry), rz2, c);
    }
    function box(x0, x1, y0, y1, z0, z1, fn) {
      const nx = Math.max(2, Math.ceil((x1 - x0) * 1.2));
      const ny = Math.max(2, Math.ceil((y1 - y0) * 1.2));
      const nz = Math.max(2, Math.ceil((z1 - z0) * 1.2));
      for (let ix = 0; ix <= nx; ix++) {
        const x = x0 + (x1 - x0) * (ix / nx);
        for (let iy = 0; iy <= ny; iy++) {
          const y = y0 + (y1 - y0) * (iy / ny);
          plot3(x, y, z1, fn(x, y, z1, rotL(0, 0, 1), 1));
          plot3(x, y, z0, fn(x, y, z0, rotL(0, 0, -1), -1));
        }
        for (let iz = 0; iz <= nz; iz++) {
          const z = z0 + (z1 - z0) * (iz / nz);
          plot3(x, y0, z, fn(x, y0, z, rotL(0, -1, 0), 2));
          plot3(x, y1, z, fn(x, y1, z, rotL(0, 1, 0), -2));
        }
      }
      for (let iy = 0; iy <= ny; iy++) {
        const y = y0 + (y1 - y0) * (iy / ny);
        for (let iz = 0; iz <= nz; iz++) {
          const z = z0 + (z1 - z0) * (iz / nz);
          plot3(x1, y, z, fn(x1, y, z, rotL(1, 0, 0), 3));
          plot3(x0, y, z, fn(x0, y, z, rotL(-1, 0, 0), -3));
        }
      }
    }

    // 1. Rear carrying handle arch & main black-iron receiver body with yellow warning band!
    box(-26, 20, -9.5, 1.5, -5.0, 5.0, (x, y, z, l) => {
      if (x > -2 && x < 4) return l > 0.3 ? idx.Y : l > -0.1 ? idx.G : idx.O;
      return darkShade(l);
    });
    // Top carry handle rail
    box(-20, 4, -14.8, -11.8, -2.2, 2.2, (x, y, z, l) => darkShade(l + 0.1));
    box(-20, -16, -12, -9.2, -2.2, 2.2, (x, y, z, l) => darkShade(l));
    box(0, 4, -12, -9.2, -2.2, 2.2, (x, y, z, l) => darkShade(l));

    // Rear grip
    for (let i = 0; i <= 20; i++) {
      const s = i / 20;
      box(-25 - s * 4, -19.5 - s * 4, 1.5 + s * 13, 4.5 + s * 13, -3.2, 3.2, (x, y, z, l) => darkShade(l));
    }

    // 2. Chunky crimson pressurized fuel tank cylinder underneath!
    for (let i = 0; i <= 68; i++) {
      const s = i / 68;
      const x = -18 + s * 28;
      const end = s < 0.14 ? Math.sqrt(Math.max(0.05, s / 0.14)) : s > 0.86 ? Math.sqrt(Math.max(0.05, (1 - s) / 0.14)) : 1;
      const r = 8.4 * end;
      const isStrap = (s > 0.25 && s < 0.36) || (s > 0.64 && s < 0.75);
      for (let j = 0; j < 60; j++) {
        const a = (j / 60) * Math.PI * 2;
        const c0 = Math.cos(a), s0 = Math.sin(a);
        const l = rotL(0, c0, s0);
        plot3(x, 10.5 + c0 * r, s0 * r, isStrap ? (l > 0.3 ? idx.A : idx.S) : redShade(l));
      }
    }
    // Hose pipe connecting tank front to nozzle
    for (let i = 0; i <= 24; i++) {
      const s = i / 24;
      plot3(10 + s * 10, 10 - Math.sin(s * Math.PI * 0.5) * 9.5, 0, idx.g);
      plot3(10 + s * 10, 10.8 - Math.sin(s * Math.PI * 0.5) * 9.5, 0, idx.d);
    }

    // 3. Long silver/iron flamethrower muzzle nozzle
    for (let i = 0; i <= 24; i++) {
      const s = i / 24;
      const x = 20 + s * 12;
      const r = 3.8 + (s > 0.6 ? 0.6 : 0);
      for (let j = 0; j < 24; j++) {
        const a = (j / 24) * Math.PI * 2;
        const l = rotL(0, Math.cos(a), Math.sin(a));
        plot3(x, -4.0 + Math.cos(a) * r, Math.sin(a) * r, l > 0.35 ? idx.A : l > -0.1 ? idx.S : idx.g);
      }
    }

    // 4. Tiny swaying blue pilot flame at nozzle tip! (NO jet)
    const sway = Math.sin(t * 2 * Math.PI / 18) * 1.4;
    for (let i = 0; i <= 14; i++) {
      const s = i / 14;
      const fx = 32.5 + s * 7.5;
      const fy = -4.2 - s * 2.8 + sway * s * s;
      const r = 2.6 * Math.sin((1 - s * 0.72) * Math.PI * 0.65);
      for (let dy = -r; dy <= r; dy += 0.7) {
        for (let dz = -r * 0.8; dz <= r * 0.8; dz += 0.8) {
          if (dy * dy + dz * dz > r * r) continue;
          const col = s > 0.55 ? idx.W : dy < -0.5 ? idx.i : s > 0.25 ? idx.e : idx.c;
          plot3(fx, fy + dy, dz, col);
        }
      }
    }

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const p = row + x;
        let c = ink[p];
        if (!c && ((x > 0 && ink[p - 1]) || (x < size - 1 && ink[p + 1]) || (y > 0 && ink[p - size]) || (y < size - 1 && ink[p + size]))) c = K;
        if (c) data[p] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return flamethrower_iso;
},
function(){
const rocketlauncher_iso = (() => {
  // ロケットランチャー　12fps・44コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "Q", "X", "Z", "d", "g", "m", "s", "S", "A", "C", "W", "E", "R", "P", "O", "G", "Y"];
  const colors = {
    K: "#201729", Q: "#233326", X: "#3b5737", Z: "#5b8248",
    d: "#2c2938", g: "#413e52", m: "#5f5d74", s: "#86869e",
    S: "#788eb7", A: "#abc4e5", C: "#daeefe", W: "#fffefb",
    E: "#bd1734", R: "#f33743", P: "#ff7f7d",
    O: "#d97a12", G: "#ffc523", Y: "#ffed76"
  };
  const idx = {};
  const pal32 = new Uint32Array(keys.length);
  for (let i = 1; i < keys.length; i++) {
    idx[keys[i]] = i;
    const n = parseInt(colors[keys[i]].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = idx.K;
  const N = size * size;
  const ink = new Uint8Array(N);
  const zbuf = new Float32Array(N);
  const L = [-0.48, -0.58, 0.66];
  const cosY = Math.cos(0.42), sinY = Math.sin(0.42);
  const cosP = Math.cos(0.28), sinP = Math.sin(0.28);

  function put(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const p = yi * size + xi;
    if (z >= zbuf[p]) { zbuf[p] = z; ink[p] = c; }
  }
  function rotL(nx, ny, nz) {
    const rx = nx * cosY + nz * sinY, rz = -nx * sinY + nz * cosY;
    const ry = ny * cosP - rz * sinP, rz2 = ny * sinP + rz * cosP;
    return rx * L[0] + ry * L[1] + rz2 * L[2];
  }
  function oliveShade(l) {
    if (l > 0.28) return idx.Z;
    if (l > -0.18) return idx.X;
    return idx.Q;
  }
  function darkShade(l) {
    if (l > 0.50) return idx.s;
    if (l > 0.16) return idx.m;
    if (l > -0.18) return idx.g;
    return idx.d;
  }
  function shine(px, py, rad, c) {
    for (let i = -rad; i <= rad; i++) { put(px + i, py, 90, c); put(px, py + i, 90, c); }
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % 44) + 44) % 44;
    const bob = Math.round(Math.sin(t * Math.PI / 22) * 1.2);
    const on = (t % 22) < 11;
    const cx = 41, cy = 42 + bob;

    function plot3(px, py, pz, c) {
      const rx = px * cosY + pz * sinY, rz = -px * sinY + pz * cosY;
      const ry = py * cosP - rz * sinP, rz2 = py * sinP + rz * cosP;
      put(Math.round(cx + rx), Math.round(cy + ry), rz2, c);
    }

    // 1. Thick olive-green cylindrical bazooka launcher tube with yellow hazard ring & iron bands!
    for (let i = 0; i <= 140; i++) {
      const s = i / 140;
      const x = -33 + s * 58;
      const isRearFlare = s < 0.10, isMuzzle = s > 0.90;
      const isBand = (s > 0.24 && s < 0.29) || (s > 0.56 && s < 0.61);
      const isHazard = s > 0.72 && s < 0.82;
      const r = isRearFlare ? 10.6 : isMuzzle ? 10.0 : isBand ? 9.4 : 8.5;
      for (let j = 0; j < 64; j++) {
        const a = (j / 64) * Math.PI * 2;
        const c0 = Math.cos(a), s0 = Math.sin(a);
        const l = rotL(0, c0, s0);
        let col;
        if (isMuzzle || isBand) col = darkShade(l);
        else if (isHazard) col = l > 0.35 ? idx.Y : l > -0.1 ? idx.G : idx.O;
        else col = oliveShade(l);
        plot3(x, c0 * r, s0 * r, col);
      }
    }
    // Dark recessed rear blast vent cavity
    for (let dy = -6.5; dy <= 6.5; dy += 1.0) {
      for (let dz = -6.5; dz <= 6.5; dz += 1.0) {
        if (dy * dy + dz * dz <= 42) plot3(-33.2, dy, dz, idx.K);
      }
    }

    // 2. Gleaming silver conical rocket warhead tip peeking out muzzle (+x)
    for (let i = 0; i <= 26; i++) {
      const s = i / 26;
      const x = 25 + s * 13;
      const r = Math.max(0.5, 6.2 * (1 - s * 0.92));
      for (let j = 0; j < 28; j++) {
        const a = (j / 28) * Math.PI * 2;
        const c0 = Math.cos(a), s0 = Math.sin(a);
        const l = rotL(0.4, c0 * 0.9, s0 * 0.9);
        plot3(x, c0 * r, s0 * r, s > 0.85 || l > 0.65 ? idx.W : l > 0.3 ? idx.C : l > -0.05 ? idx.A : idx.S);
      }
    }

    // 3. Top red optical sight scope housing & blinking lens!
    for (let x = -16; x <= -2; x += 0.9) {
      for (let y = -17.5; y <= -8.5; y += 0.9) {
        for (let z = -4.2; z <= 4.2; z += 0.9) {
          if (x > -15 && x < -3 && y > -16.6 && y < -9.4 && Math.abs(z) < 3.4) continue;
          const isLens = (x > -3.2 && y > -16.0 && y < -10.0 && Math.abs(z) < 3.0) || (z > 3.2 && x > -9 && x < -3.5 && y > -15.5 && y < -10.5);
          const col = isLens ? (on ? (y < -13 ? idx.W : idx.P) : idx.E) : darkShade(rotL(0, y < -16 ? -1 : 0, z > 0 ? 1 : -1));
          plot3(x, y, z, col);
        }
      }
    }

    // 4. Lower shoulder rest & twin pistol grips
    for (const gx0 of [-16, 4]) {
      for (let i = 0; i <= 16; i++) {
        const s = i / 16;
        for (let dx = -2.8; dx <= 2.8; dx += 0.9) {
          for (let dz = -2.6; dz <= 2.6; dz += 0.9) {
            plot3(gx0 + dx - s * 1.5, 8.5 + s * 11.5, dz, darkShade(rotL(dx / 3, 0, dz / 3)));
          }
        }
      }
    }

    if (t >= 14 && t <= 22) {
      const rx = 37.5 * cosY, rz = -37.5 * sinY;
      shine(Math.round(cx + rx), Math.round(cy - rz * sinP), 1, idx.W);
    }

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const p = row + x;
        let c = ink[p];
        if (!c && ((x > 0 && ink[p - 1]) || (x < size - 1 && ink[p + 1]) || (y > 0 && ink[p - size]) || (y < size - 1 && ink[p + size]))) c = K;
        if (c) data[p] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return rocketlauncher_iso;
},
function(){
const throwingknife_iso = (() => {
  // 投げナイフ　12fps・40コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "D", "B", "S", "A", "C", "W", "M", "E", "R", "P"];
  const colors = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7", A: "#abc4e5", C: "#daeefe", W: "#fffefb",
    M: "#7a1536", E: "#bd1734", R: "#f33743", P: "#ff7f7d"
  };
  const idx = {};
  const pal32 = new Uint32Array(keys.length);
  for (let i = 1; i < keys.length; i++) {
    idx[keys[i]] = i;
    const n = parseInt(colors[keys[i]].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = idx.K;
  const N = size * size;
  const ink = new Uint8Array(N);
  const zbuf = new Float32Array(N);
  const L = [-0.48, -0.58, 0.66];
  const cx = 42, cy = 41;

  function put(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const p = yi * size + xi;
    if (z >= zbuf[p]) { zbuf[p] = z; ink[p] = c; }
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }
  function steelShade(l, glint) {
    if (glint) return idx.W;
    if (l > 0.72) return idx.W;
    if (l > 0.44) return idx.C;
    if (l > 0.14) return idx.A;
    if (l > -0.14) return idx.S;
    if (l > -0.38) return idx.B;
    return idx.D;
  }
  function redShade(l) {
    if (l > 0.45) return idx.P;
    if (l > 0.12) return idx.R;
    if (l > -0.22) return idx.E;
    return idx.M;
  }
  function shine(px, py, rad, c) {
    for (let i = -rad; i <= rad; i++) { put(px + i, py, 90, c); put(px, py + i, 90, c); }
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % 40) + 40) % 40;
    const ang = 0.09 * Math.sin(t * Math.PI / 10) * pulse(t, 2, 8, 22, 30);
    // Horizontal right-pointing throwing knife tilted cleanly in isometric perspective!
    const cosZ = Math.cos(ang), sinZ = Math.sin(ang);
    const cosX = Math.cos(0.62), sinX = Math.sin(0.62);
    const cosY = Math.cos(0.22), sinY = Math.sin(0.22);

    function plot3(px, py, pz, c) {
      const zx = px * cosZ - py * sinZ, zy = px * sinZ + py * cosZ;
      const rx = zx * cosY + pz * sinY, rz = -zx * sinY + pz * cosY;
      const ry = zy * cosX - rz * sinX, rz2 = zy * sinX + rz * cosX;
      put(Math.round(cx + rx), Math.round(cy + ry), rz2, c);
    }

    // 1. Round silver pommel ring at left tail (-31..-21)
    const rR = 5.4, rT = 1.9;
    for (let j = 0; j < 44; j++) {
      const u = (j / 44) * Math.PI * 2;
      const cu = Math.cos(u), su = Math.sin(u);
      for (let k = 0; k < 14; k++) {
        const v = (k / 14) * Math.PI * 2;
        const cv = Math.cos(v), sv = Math.sin(v);
        const rr = rR + cv * rT;
        plot3(-27.5 + cu * rr, su * rr, sv * rT, steelShade(cv * -0.3 + sv * 0.7 - su * 0.25, false));
      }
    }

    // 2. Crimson cord-wrapped flat handle tang (-22..-5)
    for (let x = -22; x <= -5; x += 0.7) {
      const rib = Math.sin(x * 1.4);
      const hy = 4.2, hz = 2.6 + (rib > 0.5 ? 0.35 : 0);
      for (let iy = -4; iy <= 4; iy++) {
        const yn = iy / 4;
        for (let s of [-1, 1]) {
          plot3(x, yn * hy, hz * s, rib < -0.68 ? idx.M : redShade(s * 0.4 - yn * 0.35));
        }
      }
      plot3(x, -hy, 0, idx.P); plot3(x, hy, 0, idx.M);
    }

    // 3. Symmetrical sleek leaf-shaped double-edged 3D silver blade (-5..34)
    const sheenX = (t >= 10 && t <= 26) ? -2 + ((t - 10) / 16) * 34 : (t === 0 ? 18 : -99);
    for (let i = 0; i <= 92; i++) {
      const s = i / 92;
      const x = -5 + s * 39;
      const hw = s < 0.16 ? 7.6 + s * 8.0 : (7.6 + 0.16 * 8.0) * Math.pow(1 - (s - 0.16) / 0.84, 0.88);
      const thick = 3.2 * (1 - s * 0.75);
      const glint = Math.abs(x - sheenX) < 3.4;
      const yN = Math.max(2, Math.ceil(hw * 2.4));
      for (let iy = -yN; iy <= yN; iy++) {
        const yn = iy / yN;
        const ay = Math.abs(yn);
        const pz = thick * (1 - ay * 0.88);
        const col = ay > 0.80 ? (glint ? idx.W : idx.C) : ay < 0.11 ? idx.W : steelShade((yn < 0 ? 0.58 : -0.18), glint);
        plot3(x, yn * hw, pz, col);
        plot3(x, yn * hw, -pz, idx.D);
      }
      plot3(x, -hw, 0, idx.W);
      plot3(x, hw, 0, idx.B);
    }

    if (t >= 10 && t <= 26) {
      const kx = Math.round(cx + (-2 + ((t - 10) / 16) * 34) * cosY);
      const ky = Math.round(cy - 2);
      if (kx > cx + 24) shine(kx, ky, 2, idx.W);
      else { put(kx, ky, 90, idx.W); put(kx + 1, ky + 1, 90, idx.C); }
    }

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const p = row + x;
        let c = ink[p];
        if (!c && ((x > 0 && ink[p - 1]) || (x < size - 1 && ink[p + 1]) || (y > 0 && ink[p - size]) || (y < size - 1 && ink[p + size]))) c = K;
        if (c) data[p] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return throwingknife_iso;
}
]);
