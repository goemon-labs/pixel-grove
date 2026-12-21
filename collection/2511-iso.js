window.pixelBatch("2511-iso",[
function(){
const mace_iso = (() => {
  // メイス　12fps・44コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "D", "B", "S", "A", "C", "W", "G", "O", "Y", "w", "n", "u", "t"];
  const colors = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7", A: "#abc4e5", C: "#daeefe", W: "#fffefb",
    G: "#ffc523", O: "#d97a12", Y: "#ffed76",
    w: "#3a2224", n: "#5c3322", u: "#844b2b", t: "#b06e3c"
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
  function put(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const p = yi * size + xi;
    if (z >= zbuf[p]) { zbuf[p] = z; ink[p] = c; }
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }
  function steelShade(l) {
    if (l > 0.78) return idx.W;
    if (l > 0.54) return idx.C;
    if (l > 0.28) return idx.A;
    if (l > 0.00) return idx.S;
    if (l > -0.30) return idx.B;
    return idx.D;
  }
  function goldShade(l) {
    if (l > 0.65) return idx.Y;
    if (l > 0.25) return idx.G;
    return idx.O;
  }
  function shine(cx, cy, rad, c) {
    for (let i = -rad; i <= rad; i++) { put(cx + i, cy, 90, c); put(cx, cy + i, 90, c); }
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % 44) + 44) % 44;
    const ang = -0.08 * pulse(t, 4, 16, 20, 32);
    const [bU, bV] = basis([0.70, -0.70, 0.14], [-0.63, -0.60, -0.34]);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const U = [bU[0] * ca - bU[1] * sa, bU[0] * sa + bU[1] * ca, bU[2]];
    const V = [bV[0] * ca - bV[1] * sa, bV[0] * sa + bV[1] * ca, bV[2]];
    let W = norm(cross(V, U));
    if (W[2] < 0) W = [-W[0], -W[1], -W[2]];
    const pivX = 19, pivY = 64;

    function dotN(nu, nv, nw) {
      const nx = nu * U[0] + nv * V[0] + nw * W[0];
      const ny = nu * U[1] + nv * V[1] + nw * W[1];
      const nz = nu * U[2] + nv * V[2] + nw * W[2];
      const l = Math.hypot(nx, ny, nz) || 1;
      return (nx * L[0] + ny * L[1] + nz * L[2]) / l;
    }
    function plot3(u, v, w, c) {
      put(Math.round(pivX + u * U[0] + v * V[0] + w * W[0]), Math.round(pivY + u * U[1] + v * V[1] + w * W[1]), u * U[2] + v * V[2] + w * W[2], c);
    }

    // 1. Heavy steel knob pommel
    for (let dz = -5.5; dz <= 5.5; dz += 0.6) {
      for (let dy = -5.5; dy <= 5.5; dy += 0.6) {
        for (let dx = -5.5; dx <= 5.5; dx += 0.6) {
          const d = Math.hypot(dx, dy, dz);
          if (d > 5.4 || d < 4.0) continue;
          const l = (dx * L[0] + dy * L[1] + dz * L[2]) / d;
          put(Math.round(pivX - 4 * U[0] + dx), Math.round(pivY - 4 * U[1] + dy), -4 * U[2] + dz, steelShade(l));
        }
      }
    }

    // 2. Leather-wrapped grip, gold collar ring, steel shaft
    for (let i = 0; i <= 96; i++) {
      const s = i / 96;
      const u = 0 + s * 56;
      const isGrip = s < 0.34, isCollar = s >= 0.34 && s < 0.42;
      const rib = isGrip ? Math.sin(s * Math.PI * 26) : 0;
      const r = isCollar ? 4.3 : isGrip ? 3.2 + (rib > 0.5 ? 0.25 : 0) : 2.85 + (s > 0.78 ? 1.4 : 0);
      for (let j = 0; j < 26; j++) {
        const a = (j / 26) * Math.PI * 2;
        const c0 = Math.cos(a), s0 = Math.sin(a);
        const l = dotN(0, c0, s0);
        let col;
        if (isCollar) col = goldShade(l);
        else if (isGrip) col = rib < -0.68 ? idx.w : l > 0.4 ? idx.t : l > 0.05 ? idx.u : l > -0.25 ? idx.n : idx.w;
        else col = steelShade(l);
        plot3(u, c0 * r, s0 * r, col);
      }
    }

    // 3. Central steel mace core & top conical finial spike
    for (let i = 0; i <= 48; i++) {
      const s = i / 48;
      const u = 45 + s * 28;
      const isTip = s > 0.68;
      const r = isTip ? 4.8 * (1 - (s - 0.68) / 0.32) : 5.4 + Math.sin(s / 0.68 * Math.PI) * 1.4;
      for (let j = 0; j < 28; j++) {
        const a = (j / 28) * Math.PI * 2;
        const c0 = Math.cos(a), s0 = Math.sin(a);
        plot3(u, c0 * r, s0 * r, isTip && s > 0.9 ? idx.W : steelShade(dotN(isTip ? 0.5 : 0, c0, s0)));
      }
    }

    // 4. Six sharp 3D radial weapon flanges around head!
    for (let k = 0; k < 6; k++) {
      const phi = (k / 6) * Math.PI * 2 + 0.35;
      const cv = Math.cos(phi), cw = Math.sin(phi);
      const pv = -cw, pw = cv;
      const glint = (t >= 10 && t <= 16 && k === 2) || (t >= 16 && t <= 22 && k === 1) || (t >= 22 && t <= 28 && k === 5);
      for (let iu = 0; iu <= 40; iu++) {
        const su = iu / 40;
        const u = 46 + su * 19;
        // Classic Gothic flanged profile peaking sharply at su = 0.58
        const fExt = su < 0.58 ? 5.2 + Math.pow(su / 0.58, 0.7) * 11.4 : 16.6 * Math.pow(1 - (su - 0.58) / 0.42, 0.85) + 3.2;
        const rN = Math.max(3, Math.ceil((fExt - 4.8) * 2.0));
        for (let ir = 0; ir <= rN; ir++) {
          const fr = ir / rN;
          const rad = 4.8 + fr * (fExt - 4.8);
          const halfT = 1.6 * (1 - fr * 0.75);
          for (const side of [-1, 1]) {
            const v = cv * rad + pv * halfT * side;
            const w = cw * rad + pw * halfT * side;
            const l = dotN(0.08, cv * 0.35 + pv * 0.88 * side, cw * 0.35 + pw * 0.88 * side);
            const col = fr > 0.82 ? (glint ? idx.W : idx.C) : fr < 0.14 ? idx.D : steelShade(l);
            plot3(u, v, w, col);
          }
          if (fr > 0.94) plot3(u, cv * rad, cw * rad, idx.W);
        }
      }
    }

    if (t >= 10 && t <= 16) shine(Math.round(pivX + 56 * U[0] + 15 * V[0]), Math.round(pivY + 56 * U[1] + 15 * V[1]), 2, idx.W);
    if (t >= 16 && t <= 22) shine(Math.round(pivX + 73 * U[0]), Math.round(pivY + 73 * U[1]), 2, idx.W);
    if (t >= 22 && t <= 28) shine(Math.round(pivX + 56 * U[0] - 14 * V[0]), Math.round(pivY + 56 * U[1] - 14 * V[1]), 2, idx.W);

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
return mace_iso;
},
function(){
const warhammer_iso = (() => {
  // ウォーハンマー　12fps・48コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "D", "B", "S", "A", "C", "W", "n", "u", "t", "f"];
  const colors = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7", A: "#abc4e5", C: "#daeefe", W: "#fffefb",
    n: "#5c3322", u: "#844b2b", t: "#b06e3c", f: "#d6995b"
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
  function put(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const p = yi * size + xi;
    if (z >= zbuf[p]) { zbuf[p] = z; ink[p] = c; }
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }
  function steelShade(l) {
    if (l > 0.78) return idx.W;
    if (l > 0.52) return idx.C;
    if (l > 0.24) return idx.A;
    if (l > -0.04) return idx.S;
    if (l > -0.32) return idx.B;
    return idx.D;
  }
  function woodShade(l) {
    if (l > 0.48) return idx.f;
    if (l > 0.14) return idx.t;
    if (l > -0.22) return idx.u;
    return idx.n;
  }
  function shine(cx, cy, rad, c) {
    for (let i = -rad; i <= rad; i++) { put(cx + i, cy, 90, c); put(cx, cy + i, 90, c); }
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const ang = 0.085 * pulse(t, 6, 18, 22, 34);
    const [bU, bV] = basis([0.70, -0.70, 0.14], [-0.63, -0.60, -0.34]);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const U = [bU[0] * ca - bU[1] * sa, bU[0] * sa + bU[1] * ca, bU[2]];
    const V = [bV[0] * ca - bV[1] * sa, bV[0] * sa + bV[1] * ca, bV[2]];
    let W = norm(cross(V, U));
    if (W[2] < 0) W = [-W[0], -W[1], -W[2]];
    const pivX = 18, pivY = 66;

    function dotN(nu, nv, nw) {
      const nx = nu * U[0] + nv * V[0] + nw * W[0];
      const ny = nu * U[1] + nv * V[1] + nw * W[1];
      const nz = nu * U[2] + nv * V[2] + nw * W[2];
      const l = Math.hypot(nx, ny, nz) || 1;
      return (nx * L[0] + ny * L[1] + nz * L[2]) / l;
    }
    function plot3(u, v, w, c) {
      put(Math.round(pivX + u * U[0] + v * V[0] + w * W[0]), Math.round(pivY + u * U[1] + v * V[1] + w * W[1]), u * U[2] + v * V[2] + w * W[2], c);
    }

    // 1. Long wood shaft wrapped with iron reinforcement bands + steel butt + top spike
    for (let i = 0; i <= 116; i++) {
      const s = i / 116;
      const u = -6 + s * 74;
      const isButt = s < 0.10, isBand = (Math.floor(s * 14) % 3 === 1 && s > 0.12 && s < 0.65);
      const isTop = s > 0.80;
      const r = isButt ? 4.2 : isTop ? 3.8 * (1 - (s - 0.80) / 0.22) : isBand ? 3.65 : 3.25;
      for (let j = 0; j < 26; j++) {
        const a = (j / 26) * Math.PI * 2;
        const c0 = Math.cos(a), s0 = Math.sin(a);
        const l = dotN(0, c0, s0);
        plot3(u, c0 * r, s0 * r, isButt || isBand || isTop ? steelShade(l) : woodShade(l));
      }
    }

    // 2. Heavy iron socket collar block wrapping shaft
    for (let iu = 0; iu <= 24; iu++) {
      const u = 42 + (iu / 24) * 14;
      for (let iv = -6; iv <= 6; iv += 0.9) {
        for (let iw = -5.4; iw <= 5.4; iw += 0.9) {
          if (iu > 0 && iu < 24 && Math.abs(iv) < 5.5 && Math.abs(iw) < 5.0) continue;
          const nu = iu === 0 ? -1 : iu === 24 ? 1 : 0;
          const nv = iv <= -5.5 ? -1 : iv >= 5.5 ? 1 : 0;
          const nw = iw > 0 ? 1 : -1;
          plot3(u, iv, iw, steelShade(dotN(nu, nv, nw) - 0.1));
        }
      }
    }

    // 3. Chunky rectangular prism hammer head extending lower-right (-v)
    for (let iv = 0; iv <= 28; iv++) {
      const sv = iv / 28;
      const v = -5.5 - sv * 17.5;
      const flare = sv > 0.72 ? (sv - 0.72) * 5.2 : 0;
      const hu = 7.4 + flare, hw = 6.2 + flare * 0.85;
      const isBand = sv > 0.68 && sv < 0.76;
      for (let iu = -hu; iu <= hu; iu += 0.75) {
        for (let iw = -hw; iw <= hw; iw += 0.75) {
          const onFace = iv === 0 || iv === 28 || Math.abs(iu) > hu - 0.75 || Math.abs(iw) > hw - 0.75;
          if (!onFace) continue;
          let nu = 0, nv = 0, nw = 0;
          if (iv === 28) nv = -1;
          else if (Math.abs(iu) > hu - 0.75) nu = iu > 0 ? 1 : -1;
          if (Math.abs(iw) > hw - 0.75) nw = iw > 0 ? 1 : -1;
          const isEdge = (Math.abs(iu) > hu - 1.3 && Math.abs(iw) > hw - 1.3) || (iv === 28 && (Math.abs(iu) > hu - 1.3 || Math.abs(iw) > hw - 1.3));
          const col = isBand ? idx.D : isEdge ? idx.C : steelShade(dotN(nu, nv, nw));
          plot3(49 + iu, v, iw, col);
        }
      }
    }
    // Solid flat striking face cap (no hollow seam)
    for (let iu = -8.4; iu <= 8.4; iu += 0.7) {
      for (let iw = -7.0; iw <= 7.0; iw += 0.7) {
        const edge = Math.abs(iu) > 7.2 || Math.abs(iw) > 5.8;
        plot3(49 + iu, -23.4, iw, edge ? idx.C : steelShade(dotN(iu * 0.04, -0.85, iw * 0.04)));
      }
    }

    // 4. Sharp curved armor-piercing rear pick beak (+v)
    for (let i = 0; i <= 42; i++) {
      const s = i / 42;
      const u = 49 - s * s * 6.5;
      const v = 5.5 + s * 17.5;
      const hu = 4.6 * (1 - s * 0.88), hw = 4.0 * (1 - s * 0.88);
      for (let iu = -hu; iu <= hu; iu += 0.7) {
        for (let iw = -hw; iw <= hw; iw += 0.7) {
          if (Math.abs(iu) < hu - 0.7 && Math.abs(iw) < hw - 0.7) continue;
          const col = s > 0.88 ? idx.W : steelShade(dotN(iu / (hu + 0.1) * 0.5, 0.35, iw / (hw + 0.1) * 0.85));
          plot3(u + iu, v, iw, col);
        }
      }
    }

    if (t >= 16 && t <= 26) {
      const r = Math.round(2.5 * pulse(t, 16, 20, 22, 26));
      if (r > 0) shine(Math.round(pivX + 57 * U[0] - 22 * V[0] + 6 * W[0]), Math.round(pivY + 57 * U[1] - 22 * V[1] + 6 * W[1]), r, idx.W);
    }
    if (t >= 26 && t <= 34) {
      shine(Math.round(pivX + 43 * U[0] + 22 * V[0]), Math.round(pivY + 43 * U[1] + 22 * V[1]), 2, idx.W);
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
return warhammer_iso;
},
function(){
const ironscythe_iso = (() => {
  // 死神の大鎌　12fps・48コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "d", "g", "m", "s", "S", "A", "C", "W", "M", "E", "R", "P"];
  const colors = {
    K: "#201729", d: "#2c2938", g: "#413e52", m: "#5f5d74", s: "#86869e",
    S: "#788eb7", A: "#abc4e5", C: "#daeefe", W: "#fffefb",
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

  function put(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const p = yi * size + xi;
    if (z >= zbuf[p]) { zbuf[p] = z; ink[p] = c; }
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }
  function ironShade(l) {
    if (l > 0.50) return idx.s;
    if (l > 0.14) return idx.m;
    if (l > -0.22) return idx.g;
    return idx.d;
  }
  function redShade(l) {
    if (l > 0.48) return idx.P;
    if (l > 0.10) return idx.R;
    if (l > -0.24) return idx.E;
    return idx.M;
  }
  function shine(cx, cy, rad, c) {
    for (let i = -rad; i <= rad; i++) { put(cx + i, cy, 90, c); put(cx, cy + i, 90, c); }
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const ang = -0.065 * pulse(t, 4, 18, 22, 38);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pivX = 28, pivY = 67;

    // Rotate around pivot in screen XY while preserving genuine 3D Z depth
    function plot3(lx, ly, lz, c) {
      const rx = lx * ca - ly * sa;
      const ry = lx * sa + ly * ca;
      put(Math.round(pivX + rx), Math.round(pivY + ry), lz, c);
    }

    // 1. Long diagonal black-iron pole from bottom-left (0,0) up-right to (31,-46)
    const sx1 = 31.0, sy1 = -46.0;
    const plen = Math.hypot(sx1, sy1);
    const dx = sx1 / plen, dy = sy1 / plen;
    const nx = -dy, ny = dx; // perpendicular pointing up-left
    for (let i = 0; i <= 112; i++) {
      const s = i / 112;
      const bx = dx * s * plen, by = dy * s * plen;
      const isButt = s < 0.09, isWrap = s > 0.72 && s < 0.89;
      const r = isButt ? 3.8 : isWrap ? 3.5 + (Math.sin(s * 95) > 0.35 ? 0.35 : 0) : 2.8;
      for (let j = 0; j < 26; j++) {
        const a = (j / 26) * Math.PI * 2;
        const c0 = Math.cos(a), s0 = Math.sin(a);
        const l = (nx * c0) * L[0] + (ny * c0) * L[1] + s0 * L[2];
        const col = isButt ? (l > 0.36 ? idx.A : ironShade(l)) : isWrap ? redShade(l) : ironShade(l);
        plot3(bx + nx * c0 * r, by + ny * c0 * r, s0 * r, col);
      }
    }

    // Fluttering crimson ribbon tails hanging from red socket cloth wrap
    const wave = Math.sin((t / 48) * Math.PI * 4) * 2.2;
    for (let k = 0; k < 2; k++) {
      for (let i = 0; i <= 24; i++) {
        const s = i / 24;
        const rx0 = 26 + s * (k === 0 ? 13 : 8);
        const ry0 = -36 + s * (k === 0 ? 9 : 15) + Math.sin(s * 4 + t * 0.14) * (1.2 + s * 1.4) + wave * s * 0.4;
        const hw = 1.6 * (1 - s * 0.5);
        for (let d = -hw; d <= hw; d += 0.65) {
          plot3(rx0, ry0 + d, k === 0 ? 3.0 : -1.5, redShade(0.3 - s * 0.35 - d * 0.12));
        }
      }
    }

    // 2. Iconic sweeping grim-reaper crescent blade arching UP from socket, LEFT across top, and DOWN to sharp tip!
    const sheenK = (t >= 10 && t <= 32) ? (t - 10) / 22 : (t === 0 ? 0.55 : -1);
    // Outer spine quadratic-like circular arc from (34,-45) over top (16,-56) sweeping down to left tip (-18,-19)
    const steps = 140;
    for (let i = 0; i <= steps; i++) {
      const s = i / steps; // 0 = socket right, 1 = sharp tip bottom-left
      // Smooth Bezier outer spine curve: P0=(34,-45), P1=(14,-66), P2=(-18,-22)
      const q = 1 - s;
      const ox = q * q * 34 + 2 * q * s * 10 + s * s * -19;
      const oy = q * q * -44 + 2 * q * s * -67 + s * s * -18;
      // Tangent -> inward normal pointing downward/rightward toward inner cutting edge
      const tx = 2 * q * (10 - 34) + 2 * s * (-19 - 10);
      const ty = 2 * q * (-67 + 44) + 2 * s * (-18 + 67);
      const tl = Math.hypot(tx, ty) || 1;
      const ix = -ty / tl, iy = tx / tl;

      const width = s < 0.08 ? 10.5 : (10.5 + Math.sin(Math.pow(s, 0.7) * Math.PI) * 3.8) * Math.pow(1 - Math.max(0, (s - 0.18) / 0.82), 0.75);
      const thick = 2.6 * (1 - s * 0.65);
      const wN = Math.max(2, Math.ceil(width * 2.2));
      for (let iw = 0; iw <= wN; iw++) {
        const f = iw / wN; // 0 = dark outer spine, 1 = razor silver inner edge
        const px = ox + ix * f * width;
        const py = oy + iy * f * width;
        const z = thick * (f < 0.30 ? 1.0 : Math.max(0.1, (1 - f) * 1.4));
        const glint = sheenK >= 0 && f > 0.62 && Math.abs(s - sheenK) < 0.08;
        let col;
        if (f > 0.82) col = glint ? idx.W : idx.C;
        else if (f > 0.64) col = glint ? idx.W : idx.A;
        else if (f > 0.44) col = idx.S;
        else if (f > 0.24) col = idx.m;
        else col = idx.d;
        plot3(px, py, z + 2.0, col);
        plot3(px, py, -z + 2.0, idx.d);
      }
      // Subtle 3D thickness ridge along upper outer spine
      for (let ez = -thick; ez <= thick; ez += 0.75) {
        plot3(ox, oy, ez + 2.0, ez > 0 ? idx.s : idx.g);
      }
    }

    if (t >= 10 && t <= 32) {
      const k = (t - 10) / 22;
      const q = 1 - k;
      const ox = q * q * 34 + 2 * q * k * 10 + k * k * -19;
      const oy = q * q * -44 + 2 * q * k * -67 + k * k * -18;
      const tx = 2 * q * (10 - 34) + 2 * k * (-19 - 10);
      const ty = 2 * q * (-67 + 44) + 2 * k * (-18 + 67);
      const tl = Math.hypot(tx, ty) || 1;
      const wid = (10.5 + Math.sin(Math.pow(k, 0.7) * Math.PI) * 3.8) * Math.pow(1 - Math.max(0, (k - 0.18) / 0.82), 0.75);
      const gx = ox + (-ty / tl) * wid * 0.9;
      const gy = oy + (tx / tl) * wid * 0.9;
      const rx = pivX + Math.round(gx * ca - gy * sa);
      const ry = pivY + Math.round(gx * sa + gy * ca);
      if (k > 0.8) shine(rx, ry, 2, idx.W);
      else { put(rx, ry, 90, idx.W); put(rx - 1, ry + 1, 90, idx.C); }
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
return ironscythe_iso;
},
function(){
const lance_iso = (() => {
  // 騎士槍　12fps・44コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "D", "B", "S", "A", "C", "W", "z", "a", "b", "c", "e", "i", "O", "T", "G", "Y", "F", "n", "u", "t"];
  const colors = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7", A: "#abc4e5", C: "#daeefe", W: "#fffefb",
    z: "#182147", a: "#233b7a", b: "#2c62bd", c: "#4498eb", e: "#7fd4ff", i: "#ccf3ff",
    O: "#d97a12", T: "#f79f2a", G: "#ffc523", Y: "#ffed76", F: "#fffbd0",
    n: "#5c3322", u: "#844b2b", t: "#b06e3c"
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

  function put(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const p = yi * size + xi;
    if (z >= zbuf[p]) { zbuf[p] = z; ink[p] = c; }
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }
  function dotN(nu, nv, nw) {
    const nx = nu * U[0] + nv * V[0] + nw * W[0];
    const ny = nu * U[1] + nv * V[1] + nw * W[1];
    const nz = nu * U[2] + nv * V[2] + nw * W[2];
    const l = Math.hypot(nx, ny, nz) || 1;
    return (nx * L[0] + ny * L[1] + nz * L[2]) / l;
  }
  function steelShade(l) {
    if (l > 0.78) return idx.W;
    if (l > 0.52) return idx.C;
    if (l > 0.24) return idx.A;
    if (l > -0.04) return idx.S;
    if (l > -0.32) return idx.B;
    return idx.D;
  }
  function goldShade(l) {
    if (l > 0.7) return idx.F;
    if (l > 0.44) return idx.Y;
    if (l > 0.12) return idx.G;
    if (l > -0.2) return idx.T;
    return idx.O;
  }
  function blueShade(l) {
    if (l > 0.65) return idx.i;
    if (l > 0.36) return idx.e;
    if (l > 0.08) return idx.c;
    if (l > -0.22) return idx.b;
    if (l > -0.46) return idx.a;
    return idx.z;
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % 44) + 44) % 44;
    const thrust = 2.6 * pulse(t, 6, 15, 19, 30);
    const ox = 20 + thrust * U[0], oy = 62 + thrust * U[1];
    const sheenU = (t >= 10 && t <= 32) ? 10 + ((t - 10) / 22) * 56 : (t === 0 ? 34 : -99);

    function plot3(u, v, w, c) {
      put(Math.round(ox + u * U[0] + v * V[0] + w * W[0]), Math.round(oy + u * U[1] + v * V[1] + w * W[1]), u * U[2] + v * V[2] + w * W[2], c);
    }

    // 1. Gold pommel + short wooden butt grip (u = -16..-1)
    for (let i = 0; i <= 32; i++) {
      const s = i / 32;
      const u = -16 + s * 15;
      const isPom = s < 0.28;
      const r = isPom ? 3.8 + Math.sin(s / 0.28 * Math.PI) * 1.4 : 2.9;
      for (let j = 0; j < 24; j++) {
        const a = (j / 24) * Math.PI * 2;
        const c0 = Math.cos(a), s0 = Math.sin(a);
        const l = dotN(0, c0, s0);
        plot3(u, c0 * r, s0 * r, isPom ? goldShade(l) : (l > 0.3 ? idx.t : l > -0.1 ? idx.u : idx.n));
      }
    }

    // 2. Large rounded silver vamplate hand-guard cone + gold trim rim (u = -1..9)
    for (let i = 0; i <= 26; i++) {
      const s = i / 26;
      const u = -1 + s * 10.5;
      const r = 10.8 - s * 4.4;
      const isRim = s < 0.14;
      for (let j = 0; j < 44; j++) {
        const a = (j / 44) * Math.PI * 2;
        const c0 = Math.cos(a), s0 = Math.sin(a);
        const l = dotN(0.45, c0 * 0.88, s0 * 0.88);
        plot3(u, c0 * r, s0 * r, isRim ? goldShade(l) : steelShade(l));
      }
    }
    // Back flat rim of vamplate for crisp 3D depth
    for (let r = 3.2; r <= 10.2; r += 0.9) {
      for (let j = 0; j < 40; j++) {
        const a = (j / 40) * Math.PI * 2;
        plot3(-1.0, Math.cos(a) * r, Math.sin(a) * r, idx.D);
      }
    }

    // 3. Long tapered conical lance barrel with white & blue spiral barber stripes (u = 9..69)
    for (let i = 0; i <= 128; i++) {
      const s = i / 128;
      const u = 9 + s * 60;
      const r = Math.max(0.55, 6.6 * (1 - s * 0.92));
      const glint = Math.abs(u - sheenU) < 3.6;
      const ringN = Math.max(8, Math.ceil(r * 6));
      for (let j = 0; j < ringN; j++) {
        const a = (j / ringN) * Math.PI * 2;
        const c0 = Math.cos(a), s0 = Math.sin(a);
        const l = dotN(0.12, c0 * 0.98, s0 * 0.98);
        const stripe = ((s * 5.2 + a / (Math.PI * 2)) % 1 + 1) % 1;
        let col;
        if (s > 0.85) col = steelShade(l + (glint ? 0.25 : 0));
        else if (stripe < 0.46) col = glint ? idx.W : blueShade(l);
        else col = glint ? idx.W : steelShade(l + 0.14);
        plot3(u, c0 * r, s0 * r, col);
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
return lance_iso;
},
function(){
const ironclaws_iso = (() => {
  // 鉄の鉤爪　12fps・44コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "d", "g", "m", "s", "B", "A", "C", "W", "G", "F"];
  const colors = {
    K: "#201729", d: "#2c2938", g: "#413e52", m: "#5f5d74", s: "#86869e",
    B: "#505478", A: "#abc4e5", C: "#daeefe", W: "#fffefb",
    G: "#ffc523", F: "#fffbd0"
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
  const cx = 36, cy = 43;
  // Quarter-view projection pointing claws to the right-slightly-down
  const cosY = Math.cos(0.32), sinY = Math.sin(0.32);
  const cosP = Math.cos(0.34), sinP = Math.sin(0.34);

  function put(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const p = yi * size + xi;
    if (z >= zbuf[p]) { zbuf[p] = z; ink[p] = c; }
  }
  function plot3(px, py, pz, c) {
    const rx = px * cosY + pz * sinY;
    const rz = -px * sinY + pz * cosY;
    const ry = py * cosP - rz * sinP;
    const rz2 = py * sinP + rz * cosP;
    put(Math.round(cx + rx), Math.round(cy + ry), rz2, c);
  }
  function rotL(nx, ny, nz) {
    const rx = nx * cosY + nz * sinY;
    const rz = -nx * sinY + nz * cosY;
    const ry = ny * cosP - rz * sinP;
    const rz2 = ny * sinP + rz * cosP;
    return rx * L[0] + ry * L[1] + rz2 * L[2];
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }
  function steelShade(l) {
    if (l > 0.72) return idx.W;
    if (l > 0.44) return idx.C;
    if (l > 0.14) return idx.A;
    if (l > -0.18) return idx.s;
    return idx.B;
  }
  function leatherShade(l) {
    if (l > 0.45) return idx.m;
    if (l > 0.05) return idx.g;
    return idx.d;
  }
  function shine(px, py, rad, c) {
    for (let i = -rad; i <= rad; i++) { put(px + i, py, 90, c); put(px, py + i, 90, c); }
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % 44) + 44) % 44;
    const spread = 2.6 * pulse(t, 6, 16, 22, 34);

    // 1. Thick curved black-leather cuff & armored back-of-hand gauntlet
    for (let ix = 0; ix <= 60; ix++) {
      const s = ix / 60;
      const x = -28 + s * 25;
      const isBand = (s > 0.25 && s < 0.34) || (s > 0.65 && s < 0.74);
      const isSteelPlate = s > 0.74;
      const rY = 17.5 - (1 - s) * 2.2;
      const rZ = 10.5 - (1 - s) * 1.6;
      for (let j = 0; j < 72; j++) {
        const a = (j / 42) * Math.PI * 2;
        const c0 = Math.cos(a), s0 = Math.sin(a);
        const l = rotL(0, c0, s0);
        let col;
        if (isSteelPlate) col = steelShade(l);
        else if (isBand) col = idx.d;
        else col = leatherShade(l);
        plot3(x, c0 * rY, s0 * rZ, col);
      }
    }
    // Dark hollow wrist opening on left side (-28)
    for (let dy = -13; dy <= 13; dy += 1.0) {
      for (let dz = -7.5; dz <= 7.5; dz += 1.0) {
        if ((dy / 13) ** 2 + (dz / 7.5) ** 2 <= 1) plot3(-28.0, dy, dz, idx.K);
      }
    }
    // 3 gold buckle studs across leather strap
    for (const ry of [-10, 0, 10]) {
      plot3(-15.5, ry, 10.2, idx.G);
      plot3(-15.5, ry - 0.8, 10.4, idx.F);
    }

    // 2. Three gleaming curved silver claw blades fanning right!
    const zOffsets = [-7.8, 0, 7.8];
    const yOffsets = [-11.5 - spread, 0, 11.5 + spread];
    const tilts = [-0.12 - spread * 0.025, 0, 0.12 + spread * 0.025];
    for (let k = 0; k < 3; k++) {
      const y0 = yOffsets[k];
      const z0 = zOffsets[k] * 0.35;
      const glint = (t >= 12 + k * 6 && t <= 20 + k * 6);
      const len = k === 1 ? 43 : 39;
      // Steel knuckle mount bracket
      for (let bx = -5; bx <= 1; bx += 0.8) {
        for (let by = -4.2; by <= 4.2; by += 0.8) {
          for (let bz = -3.4; bz <= 3.4; bz += 0.9) {
            if (Math.abs(by) < 3.4 && Math.abs(bz) < 2.6) continue;
            plot3(bx, y0 + by, z0 + bz, steelShade(rotL(0, by / 4, bz / 3)));
          }
        }
      }
      // Curved claw blade tapering to vicious downward hook tip
      for (let i = 0; i <= 76; i++) {
        const s = i / 76;
        const x = 0 + s * len;
        const yCurve = y0 + s * s * 8.5 + tilts[k] * x;
        const zCurve = z0 - s * 1.5;
        const hy = 4.2 * (1 - s * 0.92);
        const hz = 2.0 * (1 - s * 0.72);
        const yN = Math.max(2, Math.ceil(hy * 2.2));
        for (let iy = -yN; iy <= yN; iy++) {
          const yn = iy / yN;
          const thick = hz * (1 - Math.abs(yn) * 0.85);
          const col = yn < -0.52 || s > 0.82 ? (glint ? idx.W : idx.C) : yn < 0.05 ? idx.A : yn < 0.55 ? idx.s : idx.B;
          plot3(x, yCurve + yn * hy, zCurve + thick, col);
          plot3(x, yCurve + yn * hy, zCurve - thick, idx.B);
        }
      }
      if (glint) {
        const rx = (len - 2) * cosY + (z0 - 1.5) * sinY;
        const rz = -(len - 2) * sinY + (z0 - 1.5) * cosY;
        const ry = (y0 + 8.0 + tilts[k] * len) * cosP - rz * sinP;
        shine(Math.round(cx + rx), Math.round(cy + ry), 2, idx.W);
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
return ironclaws_iso;
},
function(){
const steelknuckles_iso = (() => {
  // 鋼の拳甲　12fps・44コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "D", "B", "S", "A", "C", "W", "d", "g", "m", "J", "G"];
  const colors = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7", A: "#abc4e5", C: "#daeefe", W: "#fffefb",
    d: "#2c2938", g: "#413e52", m: "#5f5d74",
    J: "#ad531d", G: "#ffc523"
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
  const cosY = Math.cos(0.32), sinY = Math.sin(0.32);
  const cosP = Math.cos(0.24), sinP = Math.sin(0.24);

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
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }
  function steelShade(l) {
    if (l > 0.72) return idx.W;
    if (l > 0.44) return idx.C;
    if (l > 0.14) return idx.A;
    if (l > -0.16) return idx.S;
    if (l > -0.42) return idx.B;
    return idx.D;
  }
  function shine(px, py, rad, c) {
    for (let i = -rad; i <= rad; i++) { put(px + i, py, 90, c); put(px, py + i, 90, c); }
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % 44) + 44) % 44;
    const punch = 3.0 * pulse(t, 6, 12, 16, 28);
    const cx = 41 + Math.round(punch), cy = 42;

    function plot3(px, py, pz, c) {
      const rx = px * cosY + pz * sinY, rz = -px * sinY + pz * cosY;
      const ry = py * cosP - rz * sinP, rz2 = py * sinP + rz * cosP;
      put(Math.round(cx + rx), Math.round(cy + ry), rz2, c);
    }

    // 1. Rear black leather cuff strap & gold buckle loop on left side
    for (let i = 0; i <= 48; i++) {
      const a = Math.PI * 0.48 + (i / 48) * Math.PI * 1.04;
      const ca0 = Math.cos(a), sa0 = Math.sin(a);
      for (let y = -18; y <= 18; y += 0.9) {
        const isBuckle = Math.abs(y) < 5.2 && ca0 < -0.88;
        const isBorder = Math.abs(y) > 15.2;
        const x = -4.0 + ca0 * 22.0;
        const z = sa0 * 14.0;
        const col = isBuckle ? (y < 0 ? idx.G : idx.J) : isBorder ? idx.d : (sa0 > 0 ? idx.m : idx.g);
        plot3(x, y, z, col);
      }
    }
    // Dark hollow wrist interior cavity
    for (let y = -16; y <= 16; y += 1.4) {
      for (let z = -11; z <= 11; z += 1.4) {
        if ((z / 11) ** 2 <= 1) plot3(-6, y, z, idx.K);
      }
    }

    // 2. Massive solid thick segmented steel knuckle plate curving tightly across front (+x, +z)!
    for (let y = -23.5; y <= 23.5; y += 0.75) {
      const seg = Math.floor((y + 23.5) / 11.75);
      const sy = ((y + 23.5) % 11.75) / 11.75;
      const isSeam = sy < 0.11 || sy > 0.90;
      const isRim = y < -21.0 || y > 21.0;
      for (let i = 0; i <= 62; i++) {
        const a = -Math.PI * 0.56 + (i / 62) * Math.PI * 1.12;
        const ca0 = Math.cos(a), sa0 = Math.sin(a);
        const x = -1.0 + ca0 * 26.5;
        const z = sa0 * 17.5;
        const l = rotL(ca0 * 0.85, (y / 24) * 0.25, sa0 * 0.85);
        const isRidge = Math.abs(a) < 0.10;
        let col;
        if (isSeam || y > 21.0) col = idx.D;
        else if (isRim && y < -20) col = idx.C;
        else if (isRidge) col = idx.B;
        else col = steelShade(l + (seg === 0 ? 0.1 : -seg * 0.04));
        plot3(x, y, z, col);
      }
    }
    // Thick upper steel rim cap & back band connecting cleanly to leather strap!
    for (let i = 0; i <= 54; i++) {
      const a = -Math.PI * 0.56 + (i / 54) * Math.PI * 1.12;
      const ca0 = Math.cos(a), sa0 = Math.sin(a);
      for (let r = 0.78; r <= 1.0; r += 0.05) {
        plot3(-1.0 + ca0 * 26.5 * r, -23.5, sa0 * 17.5 * r, r > 0.93 ? idx.C : idx.A);
      }
    }

    // 3. Four protruding spherical iron rivets facing right-front!
    const ryList = [-17.5, -5.8, 5.8, 17.5];
    for (let k = 0; k < 4; k++) {
      const ry = ryList[k];
      const rx0 = 24.0, rz0 = 4.5;
      const s = 10 + k * 6;
      const isGlint = t >= s && t <= s + 7;
      for (let dz = -4.6; dz <= 4.6; dz += 0.65) {
        for (let dy = -4.6; dy <= 4.6; dy += 0.65) {
          for (let dx = -3.8; dx <= 4.8; dx += 0.65) {
            const d = Math.hypot(dx, dy, dz);
            if (d > 4.5 || d < 3.0) continue;
            const l = rotL(dx / d, dy / d, dz / d);
            plot3(rx0 + dx, ry + dy, rz0 + dz, isGlint && l > 0.25 ? idx.W : steelShade(l + 0.14));
          }
        }
      }
      if (isGlint) {
        const px = (rx0 + 4.4) * cosY + rz0 * sinY, pz = -(rx0 + 4.4) * sinY + rz0 * cosY;
        shine(Math.round(cx + px), Math.round(cy + ry * cosP - pz * sinP), t === s + 3 ? 2 : 1, idx.W);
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
return steelknuckles_iso;
},
function(){
const silverdagger_iso = (() => {
  // 銀の短剣　12fps・40コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "B", "S", "A", "C", "W", "H", "J", "O", "T", "G", "Y", "F", "d", "g", "m", "N", "U", "L", "q"];
  const colors = {
    K: "#201729", B: "#505478", S: "#788eb7", A: "#abc4e5", C: "#daeefe", W: "#fffefb",
    H: "#883b20", J: "#ad531d", O: "#d97a12", T: "#f79f2a", G: "#ffc523", Y: "#ffed76", F: "#fffbd0",
    d: "#2c2938", g: "#413e52", m: "#5f5d74",
    N: "#1a683f", U: "#28a653", L: "#7fe677", q: "#d3ffd1"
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
  function put(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const p = yi * size + xi;
    if (z >= zbuf[p]) { zbuf[p] = z; ink[p] = c; }
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }
  function silverShade(l) {
    if (l > 0.72) return idx.W;
    if (l > 0.44) return idx.C;
    if (l > 0.14) return idx.A;
    if (l > -0.18) return idx.S;
    return idx.B;
  }
  function goldShade(l) {
    if (l > 0.68) return idx.F;
    if (l > 0.42) return idx.Y;
    if (l > 0.14) return idx.G;
    if (l > -0.14) return idx.T;
    if (l > -0.38) return idx.O;
    return idx.J;
  }
  function shine(cx, cy, rad, c) {
    for (let i = -rad; i <= rad; i++) { put(cx + i, cy, 90, c); put(cx, cy + i, 90, c); }
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % 40) + 40) % 40;
    const ang = 0.065 * Math.sin(t * Math.PI / 10) * pulse(t, 0, 8, 22, 30);
    const [bU, bV] = basis([0.70, -0.70, 0.14], [-0.63, -0.60, -0.34]);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const U = [bU[0] * ca - bU[1] * sa, bU[0] * sa + bU[1] * ca, bU[2]];
    const V = [bV[0] * ca - bV[1] * sa, bV[0] * sa + bV[1] * ca, bV[2]];
    let W = norm(cross(V, U));
    if (W[2] < 0) W = [-W[0], -W[1], -W[2]];
    const pivX = 27, pivY = 56;

    function dotN(nu, nv, nw) {
      const nx = nu * U[0] + nv * V[0] + nw * W[0];
      const ny = nu * U[1] + nv * V[1] + nw * W[1];
      const nz = nu * U[2] + nv * V[2] + nw * W[2];
      const l = Math.hypot(nx, ny, nz) || 1;
      return (nx * L[0] + ny * L[1] + nz * L[2]) / l;
    }
    function plot3(u, v, w, c) {
      put(Math.round(pivX + u * U[0] + v * V[0] + w * W[0]), Math.round(pivY + u * U[1] + v * V[1] + w * W[1]), u * U[2] + v * V[2] + w * W[2], c);
    }

    // 1. Ornate gold pommel orb
    for (let dz = -5.8; dz <= 5.8; dz += 0.55) {
      for (let dy = -5.8; dy <= 5.8; dy += 0.55) {
        for (let dx = -5.8; dx <= 5.8; dx += 0.55) {
          const d = Math.hypot(dx, dy, dz);
          if (d > 5.7 || d < 4.3) continue;
          const l = (dx * L[0] + dy * L[1] + dz * L[2]) / d;
          put(Math.round(pivX - 18 * U[0] + dx), Math.round(pivY - 18 * U[1] + dy), -18 * U[2] + dz, goldShade(l));
        }
      }
    }

    // 2. Black leather wrapped dagger hilt
    for (let i = 0; i <= 38; i++) {
      const s = i / 38;
      const u = -13.5 + s * 20;
      const rib = Math.sin(s * Math.PI * 8);
      const rV = 3.2 + (rib > 0.5 ? 0.3 : 0), rW = 2.8 + (rib > 0.5 ? 0.25 : 0);
      for (let j = 0; j < 26; j++) {
        const a = (j / 26) * Math.PI * 2;
        const c0 = Math.cos(a), s0 = Math.sin(a);
        const l = dotN(0, c0, s0);
        plot3(u, c0 * rV, s0 * rW, rib < -0.7 ? idx.K : l > 0.35 ? idx.m : l > -0.1 ? idx.g : idx.d);
      }
    }

    // 3. Delicate curved gold crossguard with vibrant green emerald diamond gem
    for (let iu = 0; iu <= 10; iu++) {
      const u = 6.0 + (iu / 10) * 4.5;
      for (let iv = 0; iv <= 34; iv++) {
        const sv = iv / 34;
        const v = -14.5 + sv * 29.0;
        const uc = u + Math.abs(sv - 0.5) * 3.8;
        const thick = 3.0;
        for (let iw = -4; iw <= 4; iw++) {
          if (iu > 0 && iu < 10 && iv > 0 && iv < 34 && Math.abs(iw) < 4) continue;
          plot3(uc, v, (iw / 4) * thick, goldShade(dotN(iu === 10 ? 0.8 : iu === 0 ? -0.8 : 0, 0, iw > 0 ? 0.9 : -0.9)));
        }
      }
    }
    const gp = (t === 0 || (t >= 20 && t <= 32)) ? 1 : 0;
    for (let iu = 0; iu <= 14; iu++) {
      const su = (iu / 14) * 2 - 1;
      for (let iv = 0; iv <= 14; iv++) {
        const sv = (iv / 14) * 2 - 1;
        if (Math.abs(su) + Math.abs(sv) > 1.25) continue;
        const isGem = Math.abs(su) + Math.abs(sv) < 0.78;
        const w = isGem ? 4.9 - (Math.abs(su) + Math.abs(sv)) * 1.4 : 3.9;
        let c;
        if (isGem) {
          c = gp && Math.abs(su) + Math.abs(sv) < 0.28 ? idx.q : su + sv < -0.1 ? idx.L : su + sv < 0.35 ? idx.U : idx.N;
        } else c = goldShade(dotN(su * 0.3, sv * 0.3, 0.9));
        plot3(8.5 + su * 4.5, sv * 4.5, w, c);
        plot3(8.5 + su * 4.5, sv * 4.5, -w + 0.6, idx.O);
      }
    }

    // 4. Sleek tapered double-edged white-silver blade (u = 10..56)
    for (let iu = 0; iu <= 96; iu++) {
      const s = iu / 96;
      const u = 10 + s * 46;
      const hw = 6.8 * Math.pow(1 - s, 0.82);
      const thick = 2.6 * (1 - s * 0.72);
      const vnMax = Math.max(2, Math.ceil(hw * 2.8));
      for (let iv = -vnMax; iv <= vnMax; iv++) {
        const vn = iv / vnMax;
        const v = vn * hw;
        const av = Math.abs(vn);
        const wS = thick * (1 - av * 0.88);
        const lF = dotN(0.08, vn > 0 ? 0.54 : -0.54, 0.82);
        const cF = av > 0.80 ? (vn > 0 ? idx.W : idx.C) : av < 0.12 ? idx.W : silverShade(lF + (vn > 0 ? 0.18 : -0.22));
        plot3(u, v, wS, cF);
        plot3(u, v, -wS, idx.B);
      }
    }

    if (t >= 12 && t <= 22) {
      const r = Math.max(0, 3 - Math.abs(t - 17));
      shine(Math.round(pivX + 55 * U[0]), Math.round(pivY + 55 * U[1]), r, idx.W);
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
return silverdagger_iso;
},
function(){
const sabre_iso = (() => {
  // サーベル　12fps・48コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "B", "S", "A", "C", "W", "d", "g", "m", "J", "O", "T", "G", "Y", "F"];
  const colors = {
    K: "#201729", B: "#505478", S: "#788eb7", A: "#abc4e5", C: "#daeefe", W: "#fffefb",
    d: "#2c2938", g: "#413e52", m: "#5f5d74",
    J: "#ad531d", O: "#d97a12", T: "#f79f2a", G: "#ffc523", Y: "#ffed76", F: "#fffbd0"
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
    if (l > 0.74) return idx.W;
    if (l > 0.48) return idx.C;
    if (l > 0.20) return idx.A;
    if (l > -0.10) return idx.S;
    return idx.B;
  }
  function goldShade(l) {
    if (l > 0.70) return idx.F;
    if (l > 0.44) return idx.Y;
    if (l > 0.14) return idx.G;
    if (l > -0.16) return idx.T;
    if (l > -0.40) return idx.O;
    return idx.J;
  }
  function shine(cx, cy, rad, c) {
    for (let i = -rad; i <= rad; i++) { put(cx + i, cy, 90, c); put(cx, cy + i, 90, c); }
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const ang = -0.06 * pulse(t, 6, 18, 24, 38);
    const [bU, bV] = basis([0.72, -0.68, 0.14], [-0.63, -0.60, -0.34]);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const U = [bU[0] * ca - bU[1] * sa, bU[0] * sa + bU[1] * ca, bU[2]];
    const V = [bV[0] * ca - bV[1] * sa, bV[0] * sa + bV[1] * ca, bV[2]];
    let W = norm(cross(V, U));
    if (W[2] < 0) W = [-W[0], -W[1], -W[2]];
    const pivX = 24, pivY = 60;

    function dotN(nu, nv, nw) {
      const nx = nu * U[0] + nv * V[0] + nw * W[0];
      const ny = nu * U[1] + nv * V[1] + nw * W[1];
      const nz = nu * U[2] + nv * V[2] + nw * W[2];
      const l = Math.hypot(nx, ny, nz) || 1;
      return (nx * L[0] + ny * L[1] + nz * L[2]) / l;
    }
    function plot3(u, v, w, c) {
      put(Math.round(pivX + u * U[0] + v * V[0] + w * W[0]), Math.round(pivY + u * U[1] + v * V[1] + w * W[1]), u * U[2] + v * V[2] + w * W[2], c);
    }

    // 1. Gold pommel cap & black ribbed cavalry grip (u = -12..7)
    for (let i = 0; i <= 36; i++) {
      const s = i / 36;
      const u = -12 + s * 19;
      const isPom = s < 0.22;
      const rib = Math.sin(s * Math.PI * 12);
      const rV = isPom ? 3.5 : 2.9 + (rib > 0.5 ? 0.25 : 0);
      const rW = isPom ? 3.0 : 2.4 + (rib > 0.5 ? 0.2 : 0);
      for (let j = 0; j < 26; j++) {
        const a = (j / 26) * Math.PI * 2;
        const c0 = Math.cos(a), s0 = Math.sin(a);
        const l = dotN(0, c0, s0);
        plot3(u, c0 * rV, s0 * rW, isPom ? goldShade(l) : (rib < -0.68 ? idx.d : l > 0.35 ? idx.m : idx.g));
      }
    }

    // 2. Iconic golden 3D basket-cage guard wrapping around grip!
    // Base disc plate at u = 7..10
    for (let r = 2.6; r <= 9.2; r += 0.8) {
      for (let j = 0; j < 36; j++) {
        const a = (j / 36) * Math.PI * 2;
        const c0 = Math.cos(a), s0 = Math.sin(a);
        plot3(8.5, c0 * r, s0 * r * 0.85, goldShade(dotN(0.6, c0 * 0.5, s0 * 0.5)));
      }
    }
    // 3 curved sweeping basket cage bars arching from pommel (-10) to plate (8.5)
    for (const wTilt of [-4.6, 0, 4.6]) {
      for (let i = 0; i <= 42; i++) {
        const s = i / 42;
        const u = -10.5 + s * 19.5;
        const arc = Math.sin(s * Math.PI);
        const vBar = -3.8 - arc * (wTilt === 0 ? 9.5 : 7.6);
        const wBar = wTilt * (0.4 + arc * 0.85);
        for (let j = 0; j < 14; j++) {
          const a = (j / 14) * Math.PI * 2;
          plot3(u, vBar + Math.cos(a) * 1.45, wBar + Math.sin(a) * 1.45, goldShade(dotN(0, Math.cos(a), Math.sin(a)) + 0.1));
        }
      }
    }

    // 3. Long graceful gently curved slender cavalry blade (u = 9..64)
    const sheenK = (t >= 12 && t <= 32) ? (t - 12) / 20 : (t === 0 ? 0.55 : -1);
    for (let i = 0; i <= 116; i++) {
      const s = i / 116;
      const u = 9 + s * 55;
      const vSpine = s * s * 9.5;
      const hw = s < 0.82 ? 4.8 - s * 0.9 : (4.8 - 0.82 * 0.9) * (1 - (s - 0.82) / 0.18);
      const thick = 2.0 * (1 - s * 0.58);
      const glint = sheenK >= 0 && Math.abs(s - sheenK) < 0.05;
      const vnMax = Math.max(2, Math.ceil(hw * 2.8));
      for (let iv = 0; iv <= vnMax; iv++) {
        const f = iv / vnMax; // 0 = dark spine, 1 = bright razor edge
        const v = vSpine - f * hw;
        const wS = thick * (f < 0.3 ? 1.0 : Math.max(0.08, (1 - f) * 1.35));
        const col = f > 0.78 ? (glint ? idx.W : idx.C) : f < 0.18 ? idx.B : steelShade(dotN(0.06, f < 0.5 ? 0.35 : -0.35, 0.85), glint);
        plot3(u, v, wS, col);
        plot3(u, v, -wS, idx.B);
      }
      plot3(u, vSpine, 0, idx.S);
    }

    if (t >= 12 && t <= 32) {
      const k = (t - 12) / 20;
      const uG = 12 + k * 51;
      const vG = k * k * 9.5 - 3.6;
      const sx = Math.round(pivX + uG * U[0] + vG * V[0]);
      const sy = Math.round(pivY + uG * U[1] + vG * V[1]);
      if (k > 0.8) shine(sx, sy, 2, idx.W);
      else put(sx, sy, 90, idx.W);
    }
    if (t >= 26 && t <= 34) {
      shine(Math.round(pivX - 1 * U[0] - 12 * V[0]), Math.round(pivY - 1 * U[1] - 12 * V[1]), 1, idx.F);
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
return sabre_iso;
},
function(){
const flamberge_iso = (() => {
  // フランベルジュ　12fps・48コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "D", "B", "S", "A", "C", "W", "H", "J", "O", "T", "G", "Y", "F", "M", "E", "R", "P"];
  const colors = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7", A: "#abc4e5", C: "#daeefe", W: "#fffefb",
    H: "#883b20", J: "#ad531d", O: "#d97a12", T: "#f79f2a", G: "#ffc523", Y: "#ffed76", F: "#fffbd0",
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
  function put(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const p = yi * size + xi;
    if (z >= zbuf[p]) { zbuf[p] = z; ink[p] = c; }
  }
  function steelShade(l) {
    if (l > 0.76) return idx.W;
    if (l > 0.50) return idx.C;
    if (l > 0.22) return idx.A;
    if (l > -0.06) return idx.S;
    if (l > -0.34) return idx.B;
    return idx.D;
  }
  function goldShade(l) {
    if (l > 0.70) return idx.F;
    if (l > 0.44) return idx.Y;
    if (l > 0.14) return idx.G;
    if (l > -0.16) return idx.T;
    if (l > -0.40) return idx.O;
    return idx.J;
  }
  function redShade(l) {
    if (l > 0.45) return idx.P;
    if (l > 0.10) return idx.R;
    if (l > -0.22) return idx.E;
    return idx.M;
  }
  function shine(cx, cy, rad, c) {
    for (let i = -rad; i <= rad; i++) { put(cx + i, cy, 90, c); put(cx, cy + i, 90, c); }
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const ang = 0.05 * Math.sin((t / 48) * Math.PI * 2);
    const [bU, bV] = basis([0.70, -0.70, 0.14], [-0.63, -0.60, -0.34]);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const U = [bU[0] * ca - bU[1] * sa, bU[0] * sa + bU[1] * ca, bU[2]];
    const V = [bV[0] * ca - bV[1] * sa, bV[0] * sa + bV[1] * ca, bV[2]];
    let W = norm(cross(V, U));
    if (W[2] < 0) W = [-W[0], -W[1], -W[2]];
    const pivX = 24, pivY = 59;

    function dotN(nu, nv, nw) {
      const nx = nu * U[0] + nv * V[0] + nw * W[0];
      const ny = nu * U[1] + nv * V[1] + nw * W[1];
      const nz = nu * U[2] + nv * V[2] + nw * W[2];
      const l = Math.hypot(nx, ny, nz) || 1;
      return (nx * L[0] + ny * L[1] + nz * L[2]) / l;
    }
    function plot3(u, v, w, c) {
      put(Math.round(pivX + u * U[0] + v * V[0] + w * W[0]), Math.round(pivY + u * U[1] + v * V[1] + w * W[1]), u * U[2] + v * V[2] + w * W[2], c);
    }

    // 1. Gold pommel sphere
    for (let dz = -5.6; dz <= 5.6; dz += 0.55) {
      for (let dy = -5.6; dy <= 5.6; dy += 0.55) {
        for (let dx = -5.6; dx <= 5.6; dx += 0.55) {
          const d = Math.hypot(dx, dy, dz);
          if (d > 5.5 || d < 4.1) continue;
          const l = (dx * L[0] + dy * L[1] + dz * L[2]) / d;
          put(Math.round(pivX - 12 * U[0] + dx), Math.round(pivY - 12 * U[1] + dy), -12 * U[2] + dz, goldShade(l));
        }
      }
    }

    // 2. Crimson cloth-wrapped grip
    for (let i = 0; i <= 34; i++) {
      const s = i / 34;
      const u = -8 + s * 19;
      const rib = Math.sin(s * Math.PI * 10);
      const rV = 2.95 + (rib > 0.5 ? 0.25 : 0), rW = 2.55 + (rib > 0.5 ? 0.2 : 0);
      for (let j = 0; j < 26; j++) {
        const a = (j / 26) * Math.PI * 2;
        const c0 = Math.cos(a), s0 = Math.sin(a);
        plot3(u, c0 * rV, s0 * rW, rib < -0.7 ? idx.M : redShade(dotN(0, c0, s0)));
      }
    }

    // 3. Swept ornate gold crossguard
    for (let iu = 0; iu <= 10; iu++) {
      const u = 10.2 + (iu / 10) * 4.8;
      for (let iv = 0; iv <= 42; iv++) {
        const sv = iv / 42;
        const v = -16.5 + sv * 33.0;
        const uc = u + Math.abs(sv - 0.5) * 4.2;
        const thick = 3.2;
        for (let iw = -4; iw <= 4; iw++) {
          if (iu > 0 && iu < 10 && iv > 0 && iv < 42 && Math.abs(iw) < 4) continue;
          plot3(uc, v, (iw / 4) * thick, goldShade(dotN(iu === 10 ? 0.8 : iu === 0 ? -0.8 : 0, 0, iw > 0 ? 0.9 : -0.9)));
        }
      }
    }

    // 4. Undulating flame-wave double-edged blade!
    for (let iu = 0; iu <= 116; iu++) {
      const s = iu / 116;
      const u = 14.5 + s * 52.0;
      const waveOff = s < 0.86 ? Math.sin(s * Math.PI * 7.5) * 2.6 : Math.sin(0.86 * Math.PI * 7.5) * 2.6 * (1 - (s - 0.86) / 0.14);
      const waveDer = Math.cos(s * Math.PI * 7.5) * 0.42;
      const hw = s < 0.82 ? 5.6 - s * 0.65 + Math.abs(Math.sin(s * Math.PI * 7.5)) * 1.1 : (5.6 - 0.82 * 0.65) * (1 - (s - 0.82) / 0.18);
      const thick = s < 0.82 ? 2.5 - s * 0.45 : (2.5 - 0.82 * 0.45) * (1 - (s - 0.82) / 0.18);
      const vnMax = Math.max(2, Math.ceil(hw * 2.8));
      for (let iv = -vnMax; iv <= vnMax; iv++) {
        const vn = iv / vnMax;
        const v = waveOff + vn * hw;
        const av = Math.abs(vn);
        const wS = thick * (1 - av * 0.88);
        const lF = dotN(waveDer * 0.5, vn > 0 ? 0.52 : -0.52, 0.82);
        const cF = av > 0.80 ? (vn > 0 ? idx.W : idx.C) : av < 0.13 ? idx.C : av < 0.21 ? idx.B : steelShade(lF + (vn > 0 ? 0.14 : -0.18));
        plot3(u, v, wS, cF);
        plot3(u, v, -wS, idx.D);
      }
      plot3(u, waveOff + hw, 0, idx.W);
      plot3(u, waveOff - hw, 0, idx.B);
    }

    if (t >= 6 && t <= 36) {
      const k = (t - 6) / 30;
      const uG = 16 + k * 48;
      const vG = Math.sin(k * Math.PI * 7.5) * 2.6 + 3.2;
      shine(Math.round(pivX + uG * U[0] + vG * V[0]), Math.round(pivY + uG * U[1] + vG * V[1]), t % 4 < 2 ? 2 : 1, idx.W);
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
return flamberge_iso;
},
function(){
const runeblade_iso = (() => {
  // ルーンブレード　12fps・48コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "D", "B", "S", "A", "C", "W", "z", "a", "b", "c", "e", "i"];
  const colors = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7", A: "#abc4e5", C: "#daeefe", W: "#fffefb",
    z: "#182147", a: "#233b7a", b: "#2c62bd", c: "#4498eb", e: "#7fd4ff", i: "#ccf3ff"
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
  function steelShade(l, glint) {
    if (glint) return idx.W;
    if (l > 0.78) return idx.W;
    if (l > 0.52) return idx.C;
    if (l > 0.24) return idx.A;
    if (l > -0.04) return idx.S;
    if (l > -0.32) return idx.B;
    return idx.D;
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const sheenU = (t >= 20 && t <= 36) ? 18 + ((t - 20) / 16) * 46 : -99;

    // 1. Heavy steel hexagonal pommel
    for (let dz = -5.6; dz <= 5.6; dz += 0.55) {
      for (let dy = -5.6; dy <= 5.6; dy += 0.55) {
        for (let dx = -5.6; dx <= 5.6; dx += 0.55) {
          const d = Math.hypot(dx, dy, dz);
          if (d > 5.5 || d < 4.1) continue;
          const l = (dx * L[0] + dy * L[1] + dz * L[2]) / d;
          put(Math.round(ox - 11.5 * U[0] + dx), Math.round(oy - 11.5 * U[1] + dy), -11.5 * U[2] + dz, steelShade(l, false));
        }
      }
    }

    // 2. Navy blue leather-wrapped grip
    for (let i = 0; i <= 34; i++) {
      const s = i / 34;
      const u = -7.5 + s * 18.5;
      const rib = Math.sin(s * Math.PI * 10);
      const rV = 2.9 + (rib > 0.5 ? 0.25 : 0), rW = 2.5 + (rib > 0.5 ? 0.2 : 0);
      for (let j = 0; j < 26; j++) {
        const a = (j / 26) * Math.PI * 2;
        const c0 = Math.cos(a), s0 = Math.sin(a);
        const l = dotN(0, c0, s0);
        plot3(u, c0 * rV, s0 * rW, rib < -0.7 ? idx.z : l > 0.35 ? idx.c : l > -0.1 ? idx.b : idx.a);
      }
    }

    // 3. Sharp swept silver-steel crossguard with central glowing rune diamond
    for (let iu = 0; iu <= 10; iu++) {
      const u = 10.5 + (iu / 10) * 4.8;
      for (let iv = 0; iv <= 42; iv++) {
        const sv = iv / 42;
        const v = -16.5 + sv * 33.0;
        const uc = u + Math.abs(sv - 0.5) * 4.0;
        const thick = 3.0;
        for (let iw = -4; iw <= 4; iw++) {
          if (iu > 0 && iu < 10 && iv > 0 && iv < 42 && Math.abs(iw) < 4) continue;
          plot3(uc, v, (iw / 4) * thick, steelShade(dotN(iu === 10 ? 0.8 : iu === 0 ? -0.8 : 0, 0, iw > 0 ? 0.9 : -0.9), false));
        }
      }
    }
    plot3(12.8, 0, 3.8, idx.i); plot3(12.8, 0.8, 3.6, idx.e); plot3(12.8, -0.8, 3.6, idx.e);

    // 4. Slender steel blade with dark recessed rune channel & 6 pulsing cyan runes!
    for (let iu = 0; iu <= 108; iu++) {
      const s = iu / 108;
      const u = 15 + s * 51.5;
      const hw = s < 0.80 ? 5.8 - s * 0.9 : (5.8 - 0.80 * 0.9) * (1 - (s - 0.80) / 0.20);
      const thick = s < 0.80 ? 2.6 - s * 0.45 : (2.6 - 0.80 * 0.45) * (1 - (s - 0.80) / 0.20);
      const glint = Math.abs(u - sheenU) < 3.0;
      const vnMax = Math.max(2, Math.ceil(hw * 2.8));
      for (let iv = -vnMax; iv <= vnMax; iv++) {
        const vn = iv / vnMax;
        const v = vn * hw;
        const av = Math.abs(vn);
        let wS = thick * (1 - av * 0.88);
        const inChannel = s > 0.04 && s < 0.78 && av < 0.28;
        if (inChannel) wS -= 0.7;
        let runeCol = 0;
        if (inChannel) {
          const rf = ((s - 0.04) / 0.74) * 6;
          const ri = Math.floor(rf);
          const local = rf - ri;
          if (local > 0.20 && local < 0.80 && av < 0.22) {
            const wave = Math.sin((t * 2 * Math.PI / 48) - ri * 0.85 + 1.4);
            runeCol = wave > 0.42 ? idx.W : wave > 0.0 ? idx.i : wave > -0.42 ? idx.e : idx.c;
          }
        }
        const lF = dotN(0.06, vn > 0 ? 0.50 : -0.50, 0.85);
        let cF;
        if (runeCol) cF = runeCol;
        else if (inChannel) cF = idx.a;
        else if (av > 0.82) cF = vn > 0 ? idx.W : idx.C;
        else cF = steelShade(lF + (vn > 0 ? 0.14 : -0.18), glint);
        plot3(u, v, wS, cF);
        plot3(u, v, -wS, idx.D);
      }
      plot3(u, hw, 0, idx.W);
      plot3(u, -hw, 0, idx.B);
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
return runeblade_iso;
}
]);
