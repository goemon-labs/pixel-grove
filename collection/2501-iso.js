window.pixelBatch("2501-iso",[
function(){
const greatsword_iso = (() => {
  // 大剣　12fps・48コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "D", "B", "S", "A", "C", "W", "H", "J", "O", "T", "G", "Y", "F", "w", "n", "u", "t"];
  const colors = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7", A: "#abc4e5", C: "#daeefe", W: "#fffefb",
    H: "#883b20", J: "#ad531d", O: "#d97a12", T: "#f79f2a", G: "#ffc523", Y: "#ffed76", F: "#fffbd0",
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
  const L = [-0.46, -0.58, 0.67];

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
  function dotN(nu, nv, nw) {
    const nx = nu * U[0] + nv * V[0] + nw * W[0];
    const ny = nu * U[1] + nv * V[1] + nw * W[1];
    const nz = nu * U[2] + nv * V[2] + nw * W[2];
    const l = Math.hypot(nx, ny, nz) || 1;
    return (nx * L[0] + ny * L[1] + nz * L[2]) / l;
  }
  function steelShade(l, glint) {
    if (glint === 2) return idx.W;
    if (glint === 1) return l > -0.15 ? idx.C : idx.A;
    if (l > 0.68) return idx.W;
    if (l > 0.44) return idx.C;
    if (l > 0.18) return idx.A;
    if (l > -0.08) return idx.S;
    if (l > -0.35) return idx.B;
    return idx.D;
  }
  function goldShade(l) {
    if (l > 0.68) return idx.F;
    if (l > 0.44) return idx.Y;
    if (l > 0.18) return idx.G;
    if (l > -0.06) return idx.T;
    if (l > -0.32) return idx.O;
    if (l > -0.54) return idx.J;
    return idx.H;
  }
  function sparkle(cx, cy, rad, c) {
    for (let i = -rad; i <= rad; i++) { put(cx + i, cy, 90, c); put(cx, cy + i, 90, c); }
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const dy = Math.round(Math.sin((t / 48) * Math.PI * 2) * 1.4);
    const ox = 36, oy = 46 + dy;
    const sheenPos = (t >= 2 && t <= 36) ? -6 + ((t - 2) / 34) * 56 : (t === 0 ? 18 : -99);

    function plot3(u, v, w, c) {
      put(Math.round(ox + u * U[0] + v * V[0] + w * W[0]), Math.round(oy + u * U[1] + v * V[1] + w * W[1]), u * U[2] + v * V[2] + w * W[2], c);
    }
    function box(u0, u1, v0, v1, w0, w1, fn) {
      const du = Math.max(2, Math.ceil((u1 - u0) * 1.6));
      const dv = Math.max(2, Math.ceil((v1 - v0) * 1.6));
      const dw = Math.max(2, Math.ceil((w1 - w0) * 1.6));
      for (let iu = 0; iu <= du; iu++) {
        const u = u0 + (u1 - u0) * (iu / du);
        for (let iv = 0; iv <= dv; iv++) {
          const v = v0 + (v1 - v0) * (iv / dv);
          const edge = iu === 0 || iu === du || iv === 0 || iv === dv;
          plot3(u, v, w1, fn(dotN(0, 0, 1), edge, 1));
          plot3(u, v, w0, fn(dotN(0, 0, -1), edge, -1));
        }
      }
      for (let iu = 0; iu <= du; iu++) {
        const u = u0 + (u1 - u0) * (iu / du);
        for (let iw = 0; iw <= dw; iw++) {
          const w = w0 + (w1 - w0) * (iw / dw);
          plot3(u, v1, w, fn(dotN(0, 1, 0), false, 0));
          plot3(u, v0, w, fn(dotN(0, -1, 0), false, 0));
        }
      }
      for (let iv = 0; iv <= dv; iv++) {
        const v = v0 + (v1 - v0) * (iv / dv);
        for (let iw = 0; iw <= dw; iw++) {
          const w = w0 + (w1 - w0) * (iw / dw);
          plot3(u1, v, w, fn(dotN(1, 0, 0), false, 0));
          plot3(u0, v, w, fn(dotN(-1, 0, 0), false, 0));
        }
      }
    }

    // 1. Gold faceted pommel
    for (let iu = 0; iu <= 18; iu++) {
      const s = iu / 18;
      const u = -40 + s * 10.5;
      const rad = 2.6 + Math.sin(s * Math.PI) * 3.9;
      for (let j = 0; j < 32; j++) {
        const a = (j / 32) * Math.PI * 2;
        const l = dotN((s - 0.5) * 1.1, Math.cos(a), Math.sin(a));
        plot3(u, Math.cos(a) * rad, Math.sin(a) * rad, goldShade(l));
      }
    }
    plot3(-40.5, 0, 0, idx.Y);

    // 2. Two-handed leather-wrapped grip
    for (let i = 0; i <= 34; i++) {
      const s = i / 34;
      const u = -29.5 + s * 18.5;
      const rib = Math.sin(s * Math.PI * 10);
      const rV = 2.6 + (rib > 0.5 ? 0.35 : 0), rW = 2.3 + (rib > 0.5 ? 0.25 : 0);
      for (let j = 0; j < 26; j++) {
        const a = (j / 26) * Math.PI * 2;
        const c0 = Math.cos(a), s0 = Math.sin(a);
        const l = dotN(0, c0, s0);
        const col = (s < 0.08 || s > 0.92) ? goldShade(l) : (rib < -0.65 ? idx.w : l > 0.42 ? idx.t : l > 0.10 ? idx.u : l > -0.25 ? idx.n : idx.w);
        plot3(u, c0 * rV, s0 * rW, col);
      }
    }

    // 3. Chunky gold crossguard with flared quillons & central shield crest
    box(-11.4, -6.2, -13.5, 13.5, -3.2, 3.2, (l, edge) => goldShade(edge ? l - 0.1 : l));
    for (const side of [-1, 1]) {
      box(-12.2, -5.2, side * 13.0, side * 16.8, -3.6, 3.6, (l) => goldShade(l + (side > 0 ? 0.12 : -0.08)));
      box(-7.5, -4.2, side * 14.5, side * 17.6, -2.5, 2.5, (l) => goldShade(l + 0.1));
    }
    box(-12.2, -4.8, -4.2, 4.2, -4.1, 4.1, (l, edge) => goldShade(edge ? l - 0.15 : l + 0.1));

    // 4. Broad 3D diamond blade with crisp dark central fuller groove
    const u0 = -5.8, u1 = 44.0, steps = 104;
    for (let iu = 0; iu <= steps; iu++) {
      const s = iu / steps;
      const u = u0 + (u1 - u0) * s;
      const hw = s < 0.78 ? 7.2 - s * 1.15 : (7.2 - 0.78 * 1.15) * (1 - (s - 0.78) / 0.22);
      const thick = s < 0.78 ? 2.7 - s * 0.45 : (2.7 - 0.78 * 0.45) * (1 - (s - 0.78) / 0.22);
      const inFuller = s > 0.05 && s < 0.64;
      const dSh = u - sheenPos;
      const glint = (dSh >= 0 && dSh < 3.6) ? 2 : (dSh >= 3.6 && dSh < 7.0 ? 1 : 0);
      const vnMax = Math.max(2, Math.ceil(hw * 2.8));
      for (let iv = -vnMax; iv <= vnMax; iv++) {
        const vn = iv / vnMax;
        const v = vn * hw;
        const av = Math.abs(vn);
        let wS = thick * (1 - av * 0.86);
        let groove = false;
        if (inFuller && av < 0.25) { wS -= 1.05 * (1 - av / 0.25); groove = av < 0.19; }
        const slope = groove ? (vn > 0 ? -0.55 : 0.55) : (vn > 0 ? 0.48 : -0.48);
        const lF = dotN(0.05, slope, 0.86);
        let cF;
        if (av > 0.84) cF = vn > 0 ? idx.W : (glint ? idx.W : idx.C);
        else if (s < 0.03) cF = idx.D;
        else if (groove) cF = glint === 2 ? idx.A : (vn > 0 ? idx.D : idx.B);
        else if (inFuller && Math.abs(av - 0.23) < 0.04) cF = idx.B;
        else cF = steelShade(lF + (vn > 0 ? 0.22 : -0.22), glint);
        plot3(u, v, wS, cF);
        plot3(u, v, -wS, idx.D);
      }
      for (let ew = -thick * 0.28; ew <= thick * 0.28; ew += 0.6) {
        plot3(u, hw, ew, idx.W);
        plot3(u, -hw, ew, idx.B);
      }
    }

    if (t >= 26 && t <= 34) {
      const r = Math.max(0, 3 - Math.abs(t - 30));
      sparkle(Math.round(ox + 42.5 * U[0]), Math.round(oy + 42.5 * U[1]), r, idx.W);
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
return greatsword_iso;
},
function(){
const scimitar_iso = (() => {
  // シミター　12fps・48コマ（アイソメトリック）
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
  const L = [-0.46, -0.58, 0.67];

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
    if (l > 0.86) return idx.W;
    if (l > 0.68) return idx.C;
    if (l > 0.44) return idx.A;
    if (l > 0.16) return idx.S;
    if (l > -0.14) return idx.B;
    return idx.D;
  }
  function goldShade(l) {
    if (l > 0.66) return idx.F;
    if (l > 0.42) return idx.Y;
    if (l > 0.18) return idx.G;
    if (l > -0.06) return idx.T;
    if (l > -0.32) return idx.O;
    if (l > -0.54) return idx.J;
    return idx.H;
  }
  function redShade(l) {
    if (l > 0.42) return idx.P;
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
    const swing = -0.08 * pulse(t, 4, 18, 24, 38);
    const [bU, bV] = basis([0.74, -0.66, 0.12], [-0.62, -0.62, -0.35]);
    const ca = Math.cos(swing), sa = Math.sin(swing);
    const U = [bU[0] * ca - bU[1] * sa, bU[0] * sa + bU[1] * ca, bU[2]];
    const V = [bV[0] * ca - bV[1] * sa, bV[0] * sa + bV[1] * ca, bV[2]];
    let W = norm(cross(V, U));
    if (W[2] < 0) W = [-W[0], -W[1], -W[2]];
    const pivX = 24, pivY = 58;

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

    // 1. Round gold pommel
    for (let dz = -6; dz <= 6; dz += 0.6) {
      for (let dy = -6; dy <= 6; dy += 0.6) {
        for (let dx = -6; dx <= 6; dx += 0.6) {
          const d = Math.hypot(dx, dy, dz);
          if (d > 5.8 || d < 4.4) continue;
          const l = (dx * L[0] + dy * L[1] + dz * L[2]) / d;
          put(Math.round(pivX - 11.5 * U[0] + dx), Math.round(pivY - 11.5 * U[1] + dy), -11.5 * U[2] + dz, goldShade(l));
        }
      }
    }

    // 2. Red-wrapped slightly curved grip
    for (let i = 0; i <= 30; i++) {
      const s = i / 30;
      const u = -7.5 + s * 15;
      const vOff = -Math.sin(s * Math.PI) * 1.1;
      const rib = Math.sin(s * Math.PI * 9);
      const rV = 3.2 + (rib > 0.5 ? 0.3 : 0), rW = 2.7 + (rib > 0.5 ? 0.25 : 0);
      for (let j = 0; j < 26; j++) {
        const a = (j / 26) * Math.PI * 2;
        const c0 = Math.cos(a), s0 = Math.sin(a);
        const col = rib < -0.7 ? idx.M : redShade(dotN(0, c0, s0));
        plot3(u, vOff + c0 * rV, s0 * rW, col);
      }
    }

    // 3. Ornate gold knuckle bow
    for (let i = 0; i <= 44; i++) {
      const s = i / 44;
      const u = -10.5 + s * 20;
      const vBow = -4.2 - Math.sin(s * Math.PI) * 8.2;
      const wBow = Math.sin(s * Math.PI) * 1.4;
      for (let j = 0; j < 18; j++) {
        const a = (j / 18) * Math.PI * 2;
        const c0 = Math.cos(a), s0 = Math.sin(a);
        plot3(u, vBow + c0 * 2.1, wBow + s0 * 2.0, goldShade(dotN(0, c0, s0) + 0.08));
      }
    }

    // 4. Swept chunky gold crossguard
    for (let iu = 0; iu <= 10; iu++) {
      const ub = 6.2 + (iu / 10) * 4.4;
      for (let iv = 0; iv <= 32; iv++) {
        const sv = iv / 32;
        const v = -11.5 + sv * 22;
        const uc = ub + (sv - 0.5) * 3.0;
        const thick = 2.8 + (Math.abs(sv - 0.5) < 0.2 ? 0.9 : 0);
        for (let iw = -4; iw <= 4; iw++) {
          if (iu > 0 && iu < 10 && iv > 0 && iv < 32 && Math.abs(iw) < 4) continue;
          const nu = iu === 0 ? -1 : iu === 10 ? 1 : 0;
          const nw = iw === -4 ? -1 : iw === 4 ? 1 : 0;
          plot3(uc, v, (iw / 4) * thick, goldShade(dotN(nu, 0, nw)));
        }
      }
    }

    // 5. Dramatic long curved crescent scimitar blade sweeping toward upper-right
    const sheenK = (t >= 8 && t <= 34) ? (t - 8) / 26 : (t === 0 ? 0.55 : -1);
    const steps = 112;
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      // Curve smoothly upward toward +v at the tip like a true Persian scimitar
      const u = 9.0 + s * 41.5 + Math.pow(s, 2.2) * 3.5;
      const vSpine = -s * 4.5 + Math.pow(s, 1.85) * 19.5;
      const width = s < 0.98
        ? (6.0 + Math.sin(Math.pow(s, 0.78) * Math.PI) * 9.8) * Math.pow(1 - Math.max(0, (s - 0.68) / 0.32), 0.85)
        : 0.4;
      const thick = 2.5 * (1 - s * 0.62);
      const vnMax = Math.max(2, Math.ceil(width * 2.5));
      for (let iv = 0; iv <= vnMax; iv++) {
        const f = iv / vnMax; // 0 = thick upper spine (+v), 1 = razor belly edge (-v)
        const v = vSpine - f * width;
        const wS = thick * (f < 0.28 ? 1.0 - f * 0.18 : Math.max(0.08, 0.95 * (1 - (f - 0.28) / 0.72)));
        const glint = sheenK >= 0 && Math.abs(s - sheenK) < 0.06 && f > 0.48;
        let cF;
        if (f > 0.85) cF = idx.W;
        else if (f > 0.70) cF = glint ? idx.W : idx.C;
        else if (f < 0.14) cF = idx.D;
        else if (f < 0.30) cF = idx.B;
        else if (f < 0.48) cF = idx.S;
        else cF = steelShade(dotN(0.08, -0.25, 0.85), glint);
        plot3(u, v, wS, cF);
        plot3(u, v, -wS, f > 0.84 ? idx.C : idx.D);
      }
      for (let ew = -thick; ew <= thick; ew += 0.65) {
        plot3(u, vSpine, ew, dotN(0, 1, 0) > 0.05 ? idx.A : idx.S);
      }
    }

    if (t >= 10 && t <= 32) {
      const k = (t - 10) / 22;
      const uG = 9.0 + k * 41.5 + Math.pow(k, 2.2) * 3.5;
      const vSp = -k * 4.5 + Math.pow(k, 1.85) * 19.5;
      const wid = (6.0 + Math.sin(Math.pow(k, 0.78) * Math.PI) * 9.8) * Math.pow(1 - Math.max(0, (k - 0.68) / 0.32), 0.85);
      const sx = Math.round(pivX + uG * U[0] + (vSp - wid * 0.92) * V[0]);
      const sy = Math.round(pivY + uG * U[1] + (vSp - wid * 0.92) * V[1]);
      if (t % 2 === 0 || k > 0.7) shine(sx, sy, k > 0.8 ? 3 : 1, idx.W);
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
return scimitar_iso;
},
function(){
const claymore_iso = (() => {
  // クレイモア　12fps・48コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "D", "B", "S", "A", "C", "W", "d", "g", "m", "s", "w", "n", "u"];
  const colors = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7", A: "#abc4e5", C: "#daeefe", W: "#fffefb",
    d: "#2c2938", g: "#413e52", m: "#5f5d74", s: "#86869e",
    w: "#3a2224", n: "#5c3322", u: "#844b2b"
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
  const L = [-0.46, -0.58, 0.67];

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
  function ironShade(l) {
    if (l > 0.56) return idx.s;
    if (l > 0.22) return idx.m;
    if (l > -0.15) return idx.g;
    return idx.d;
  }
  function steelShade(l, glint) {
    if (glint) return idx.W;
    if (l > 0.64) return idx.W;
    if (l > 0.38) return idx.C;
    if (l > 0.12) return idx.A;
    if (l > -0.12) return idx.S;
    if (l > -0.36) return idx.B;
    return idx.D;
  }
  function shine(cx, cy, rad, c) {
    for (let i = -rad; i <= rad; i++) { put(cx + i, cy, 90, c); put(cx, cy + i, 90, c); }
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const ang = 0.06 * Math.sin((t / 48) * Math.PI * 2);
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

    // 1. Dark iron wheel pommel
    for (let dz = -5.4; dz <= 5.4; dz += 0.55) {
      for (let dy = -5.4; dy <= 5.4; dy += 0.55) {
        for (let dx = -5.4; dx <= 5.4; dx += 0.55) {
          const d = Math.hypot(dx, dy, dz);
          if (d > 5.3 || d < 4.0) continue;
          const l = (dx * L[0] + dy * L[1] + dz * L[2]) / d;
          put(Math.round(pivX - 13 * U[0] + dx), Math.round(pivY - 13 * U[1] + dy), -13 * U[2] + dz, l > 0.62 ? idx.A : ironShade(l));
        }
      }
    }

    // 2. Long dark brown leather grip
    for (let i = 0; i <= 40; i++) {
      const s = i / 40;
      const u = -9 + s * 22;
      const rib = Math.sin(s * Math.PI * 11);
      const rV = 2.75 + (rib > 0.5 ? 0.25 : 0), rW = 2.35 + (rib > 0.5 ? 0.2 : 0);
      for (let j = 0; j < 26; j++) {
        const a = (j / 26) * Math.PI * 2;
        const c0 = Math.cos(a), s0 = Math.sin(a);
        const l = dotN(0, c0, s0);
        plot3(u, c0 * rV, s0 * rW, rib < -0.7 ? idx.w : l > 0.35 ? idx.u : l > -0.1 ? idx.n : idx.w);
      }
    }

    // 3. Signature V-shaped angled iron claymore guard with quatrefoils
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 38; i++) {
        const s = i / 38;
        const u = 12.2 + s * 12.5;
        const v = side * (2.2 + s * 18.2);
        const r = 2.3 - s * 0.2;
        for (let j = 0; j < 22; j++) {
          const a = (j / 22) * Math.PI * 2;
          const c0 = Math.cos(a), s0 = Math.sin(a);
          plot3(u + c0 * r * 0.7, v, s0 * r, ironShade(dotN(-0.25 * side, c0, s0) + 0.08));
        }
      }
      const tipU = 25.0, tipV = side * 20.6;
      for (const [ou, ov] of [[2.5, 0], [-2.3, 0], [0, 2.5], [0, -2.5]]) {
        for (let j = 0; j < 22; j++) {
          const a = (j / 22) * Math.PI * 2;
          const c0 = Math.cos(a), s0 = Math.sin(a);
          for (let iw = -1.7; iw <= 1.7; iw += 0.85) {
            const l = dotN(c0 * 0.4, s0 * 0.4, iw / 1.7);
            plot3(tipU + ou + c0 * 1.75, tipV + ov + s0 * 1.75, iw, l > 0.58 ? idx.C : ironShade(l + 0.1));
          }
        }
      }
      plot3(tipU, tipV, 0.8, idx.K);
    }
    // Central iron collar langet
    for (let iu = 0; iu <= 14; iu++) {
      const s = iu / 14;
      const u = 10.2 + s * 10.5;
      const hw = 3.8 * (1 - s * 0.65);
      for (let iv = -hw; iv <= hw; iv += 0.65) {
        plot3(u, iv, 2.8 - s * 0.4, ironShade(dotN(0.1, iv > 0 ? 0.35 : -0.35, 0.88) + 0.1));
        plot3(u, iv, -2.8 + s * 0.4, idx.d);
      }
    }

    // 4. Long slender double-edged diamond blade (u = 13..66)
    const sheenU = (t >= 8 && t <= 34) ? 16 + ((t - 8) / 26) * 48 : (t === 0 ? 38 : -99);
    const steps = 108;
    for (let iu = 0; iu <= steps; iu++) {
      const s = iu / steps;
      const u = 13 + s * 53;
      const hw = s < 0.82 ? 5.2 - s * 1.15 : (5.2 - 0.82 * 1.15) * (1 - (s - 0.82) / 0.18);
      const thick = s < 0.82 ? 2.4 - s * 0.5 : (2.4 - 0.82 * 0.5) * (1 - (s - 0.82) / 0.18);
      const glint = Math.abs(u - sheenU) < 3.4;
      const vnMax = Math.max(2, Math.ceil(hw * 2.8));
      for (let iv = -vnMax; iv <= vnMax; iv++) {
        const vn = iv / vnMax;
        const v = vn * hw;
        const av = Math.abs(vn);
        const wS = thick * (1 - av * 0.88);
        const lF = dotN(0.05, vn > 0 ? 0.52 : -0.52, 0.84);
        let cF;
        if (av > 0.80) cF = vn > 0 ? idx.W : idx.C;
        else if (av < 0.12 && !glint) cF = idx.W;
        else if (av > 0.12 && av < 0.20 && !glint) cF = idx.B;
        else cF = steelShade(lF + (vn > 0 ? 0.22 : -0.22), glint);
        plot3(u, v, wS, cF);
        plot3(u, v, -wS, idx.D);
      }
      plot3(u, hw, 0, idx.W);
      plot3(u, -hw, 0, idx.B);
    }

    if (t >= 8 && t <= 34) {
      const k = (t - 8) / 26;
      const uG = 16 + k * 48;
      const sx = Math.round(pivX + uG * U[0] + 2.6 * V[0]);
      const sy = Math.round(pivY + uG * U[1] + 2.6 * V[1]);
      shine(sx, sy, k > 0.82 ? 2 : 1, idx.W);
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
return claymore_iso;
},
function(){
const broadsword_iso = (() => {
  // ブロードソード　12fps・44コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "D", "B", "S", "A", "C", "W", "H", "J", "O", "T", "G", "Y", "F", "z", "a", "b", "c", "e"];
  const colors = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7", A: "#abc4e5", C: "#daeefe", W: "#fffefb",
    H: "#883b20", J: "#ad531d", O: "#d97a12", T: "#f79f2a", G: "#ffc523", Y: "#ffed76", F: "#fffbd0",
    z: "#182147", a: "#233b7a", b: "#2c62bd", c: "#4498eb", e: "#7fd4ff"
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
  const L = [-0.46, -0.58, 0.67];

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
  function steelShade(l, glint) {
    if (glint === 2) return idx.W;
    if (glint === 1) return idx.C;
    if (l > 0.64) return idx.W;
    if (l > 0.38) return idx.C;
    if (l > 0.12) return idx.A;
    if (l > -0.12) return idx.S;
    if (l > -0.36) return idx.B;
    return idx.D;
  }
  function brassShade(l) {
    if (l > 0.66) return idx.F;
    if (l > 0.42) return idx.Y;
    if (l > 0.18) return idx.G;
    if (l > -0.06) return idx.T;
    if (l > -0.32) return idx.O;
    if (l > -0.54) return idx.J;
    return idx.H;
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % 44) + 44) % 44;
    const ang = 0.05 * Math.sin((t / 44) * Math.PI * 2);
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

    // 1. Round brass pommel sphere
    for (let dz = -6; dz <= 6; dz += 0.55) {
      for (let dy = -6; dy <= 6; dy += 0.55) {
        for (let dx = -6; dx <= 6; dx += 0.55) {
          const d = Math.hypot(dx, dy, dz);
          if (d > 5.8 || d < 4.4) continue;
          const l = (dx * L[0] + dy * L[1] + dz * L[2]) / d;
          put(Math.round(pivX - 11.5 * U[0] + dx), Math.round(pivY - 11.5 * U[1] + dy), -11.5 * U[2] + dz, brassShade(l));
        }
      }
    }

    // 2. Blue cloth-wrapped handle
    for (let i = 0; i <= 34; i++) {
      const s = i / 34;
      const u = -7.5 + s * 18.5;
      const rib = Math.sin(s * Math.PI * 9);
      const rV = 3.1 + (rib > 0.5 ? 0.25 : 0), rW = 2.7 + (rib > 0.5 ? 0.2 : 0);
      for (let j = 0; j < 28; j++) {
        const a = (j / 28) * Math.PI * 2;
        const c0 = Math.cos(a), s0 = Math.sin(a);
        const l = dotN(0, c0, s0);
        const col = rib < -0.72 ? idx.z : l > 0.45 ? idx.e : l > 0.14 ? idx.c : l > -0.2 ? idx.b : idx.a;
        plot3(u, c0 * rV, s0 * rW, col);
      }
    }

    // 3. Straight chunky brass crossguard
    for (let iu = 0; iu <= 12; iu++) {
      const u = 10.5 + (iu / 12) * 5.2;
      for (let iv = 0; iv <= 44; iv++) {
        const v = -16.5 + (iv / 44) * 33.0;
        const flare = Math.abs(v) > 13.0 ? 0.9 : 0;
        const hw = 3.3 + flare + (Math.abs(v) < 4.0 ? 0.8 : 0);
        for (let iw = -4; iw <= 4; iw++) {
          if (iu > 0 && iu < 12 && iv > 0 && iv < 44 && Math.abs(iw) < 4) continue;
          const nu = iu === 0 ? -1 : iu === 12 ? 1 : 0;
          const nv = iv === 0 ? -1 : iv === 44 ? 1 : 0;
          const nw = iw === -4 ? -1 : iw === 4 ? 1 : 0;
          plot3(u, v, (iw / 4) * hw, brassShade(dotN(nu, nv, nw)));
        }
      }
    }

    // 4. Broad straight steel blade with crisp 2-tone bevels (u = 15.5..66.5)
    const sheenU = (t >= 6 && t <= 28) ? 18 + ((t - 6) / 22) * 48 : (t === 0 ? 38 : -99);
    const steps = 104;
    for (let iu = 0; iu <= steps; iu++) {
      const s = iu / steps;
      const u = 15.5 + s * 51.0;
      const hw = s < 0.78 ? 6.8 - s * 0.75 : (6.8 - 0.78 * 0.75) * (1 - (s - 0.78) / 0.22);
      const thick = s < 0.78 ? 2.7 - s * 0.45 : (2.7 - 0.78 * 0.45) * (1 - (s - 0.78) / 0.22);
      const vnMax = Math.max(2, Math.ceil(hw * 2.8));
      for (let iv = -vnMax; iv <= vnMax; iv++) {
        const vn = iv / vnMax;
        const v = vn * hw;
        const av = Math.abs(vn);
        const wS = thick * (1 - av * 0.85);
        const dSh = u + v * 0.65 - sheenU;
        const glint = (dSh >= 0 && dSh < 3.2) ? 2 : (dSh >= 3.2 && dSh < 6.2 ? 1 : 0);
        const lF = dotN(0.05, vn > 0 ? 0.50 : -0.50, 0.85);
        let cF;
        if (av > 0.84) cF = vn > 0 ? idx.W : idx.C;
        else if (s < 0.03) cF = idx.D;
        else if (av < 0.11 && !glint) cF = idx.W;
        else if (av > 0.11 && av < 0.18 && !glint) cF = idx.B;
        else cF = steelShade(lF + (vn > 0 ? 0.22 : -0.22), glint);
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
return broadsword_iso;
},
function(){
const holysword_iso = (() => {
  // 聖剣　12fps・48コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "B", "S", "A", "C", "W", "H", "J", "O", "T", "G", "Y", "F", "z", "a", "b", "c", "e", "i"];
  const colors = {
    K: "#201729", B: "#505478", S: "#788eb7", A: "#abc4e5", C: "#daeefe", W: "#fffefb",
    H: "#883b20", J: "#ad531d", O: "#d97a12", T: "#f79f2a", G: "#ffc523", Y: "#ffed76", F: "#fffbd0",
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
  const L = [-0.46, -0.58, 0.67];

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
  const ox = 25, oy = 59;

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
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }
  function goldShade(l) {
    if (l > 0.84) return idx.F;
    if (l > 0.60) return idx.Y;
    if (l > 0.30) return idx.G;
    if (l > 0.02) return idx.T;
    if (l > -0.26) return idx.O;
    if (l > -0.52) return idx.J;
    return idx.H;
  }
  function silverShade(l, glint) {
    if (glint === 2) return idx.W;
    if (glint === 1) return idx.F;
    if (l > 0.84) return idx.W;
    if (l > 0.64) return idx.C;
    if (l > 0.38) return idx.A;
    if (l > 0.10) return idx.S;
    return idx.B;
  }
  function shine(cx, cy, rad, c) {
    for (let i = -rad; i <= rad; i++) { put(cx + i, cy, 90, c); put(cx, cy + i, 90, c); }
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const gp = t === 0 ? 0.50 : pulse(t, 2, 12, 16, 28);
    const sheenU = (t >= 10 && t <= 34) ? 14 + ((t - 10) / 24) * 52 : (t === 0 ? 38 : -99);

    // 1. Gold chalice pommel
    for (let i = 0; i <= 18; i++) {
      const s = i / 18;
      const u = -18 + s * 11;
      const r = 2.8 + Math.sin(s * Math.PI) * 3.5;
      for (let j = 0; j < 28; j++) {
        const a = (j / 28) * Math.PI * 2;
        plot3(u, Math.cos(a) * r, Math.sin(a) * r, goldShade(dotN((s - 0.5) * 0.8, Math.cos(a), Math.sin(a)) + 0.08));
      }
    }
    plot3(-12.5, 0, 5.8, gp > 0.55 ? idx.i : idx.c);

    // 2. White-silver cloth wrapped grip
    for (let i = 0; i <= 32; i++) {
      const s = i / 32;
      const u = -7 + s * 18;
      const rib = Math.sin(s * Math.PI * 9);
      const rV = 2.85 + (rib > 0.5 ? 0.25 : 0), rW = 2.45 + (rib > 0.5 ? 0.2 : 0);
      for (let j = 0; j < 24; j++) {
        const a = (j / 24) * Math.PI * 2;
        const c0 = Math.cos(a), s0 = Math.sin(a);
        const l = dotN(0, c0, s0);
        plot3(u, c0 * rV, s0 * rW, rib < -0.7 ? idx.S : l > 0.35 ? idx.W : l > 0.0 ? idx.C : l > -0.3 ? idx.A : idx.S);
      }
    }

    // 3. Swept golden winged crossguard (thick 3-feather wings!)
    for (const side of [-1, 1]) {
      for (let f = 0; f < 3; f++) {
        const fLen = 21.5 - f * 4.5;
        const fBaseU = 9.0 - f * 0.5;
        const fSweepU = 13.5 - f * 3.8;
        for (let i = 0; i <= 38; i++) {
          const s = i / 38;
          const u = fBaseU + s * fSweepU;
          const v = side * (3.0 + s * fLen);
          const halfU = (2.6 - s * 1.2) * (1 - f * 0.1);
          const halfW = 3.0 - s * 1.1 - f * 0.3;
          for (let du = -halfU; du <= halfU; du += 0.7) {
            for (let dw = -halfW; dw <= halfW; dw += 0.7) {
              if (Math.abs(du) < halfU - 0.65 && Math.abs(dw) < halfW - 0.65) continue;
              const l = dotN(du > 0 ? 0.5 : -0.5, side * 0.25, dw > 0 ? 0.85 : -0.85);
              plot3(u + du, v, dw, goldShade(l + (s > 0.7 ? 0.18 : 0)));
            }
          }
        }
      }
    }

    // Central raised gold bezel housing vivid blue diamond gem
    for (let iu = 0; iu <= 18; iu++) {
      const su = (iu / 18) * 2 - 1;
      for (let iv = 0; iv <= 18; iv++) {
        const sv = (iv / 18) * 2 - 1;
        if (Math.abs(su) + Math.abs(sv) > 1.25) continue;
        const isGem = Math.abs(su) + Math.abs(sv) < 0.78;
        const w = isGem ? 5.4 - (Math.abs(su) + Math.abs(sv)) * 1.6 : 4.2;
        let c;
        if (isGem) {
          if (gp > 0.68 && Math.abs(su) + Math.abs(sv) < 0.32) c = idx.W;
          else if (su + sv < -0.15) c = idx.i;
          else if (su + sv < 0.18) c = idx.e;
          else if (su + sv < 0.45) c = idx.c;
          else c = idx.b;
        } else {
          c = goldShade(dotN(su * 0.3, sv * 0.3, 0.9) + 0.1);
        }
        plot3(12.2 + su * 5.2, sv * 5.2, w, c);
        plot3(12.2 + su * 5.2, sv * 5.2, -w + 0.6, idx.O);
      }
    }

    // 4. Gleaming radiant white-silver blade with gold mid-ridge base (u = 15..66)
    const steps = 104;
    for (let iu = 0; iu <= steps; iu++) {
      const s = iu / steps;
      const u = 15 + s * 51;
      const hw = s < 0.80 ? 6.6 - s * 1.05 : (6.6 - 0.80 * 1.05) * (1 - (s - 0.80) / 0.20);
      const thick = s < 0.80 ? 2.7 - s * 0.45 : (2.7 - 0.80 * 0.45) * (1 - (s - 0.80) / 0.20);
      const dSh = u - sheenU;
      const glint = (dSh >= 0 && dSh < 3.6) ? 2 : (dSh >= 3.6 && dSh < 7.0 ? 1 : 0);
      const vnMax = Math.max(2, Math.ceil(hw * 2.8));
      for (let iv = -vnMax; iv <= vnMax; iv++) {
        const vn = iv / vnMax;
        const v = vn * hw;
        const av = Math.abs(vn);
        const wS = thick * (1 - av * 0.88);
        const lF = dotN(0.05, vn > 0 ? 0.50 : -0.50, 0.85);
        let cF;
        if (s < 0.24 && av < 0.28 * (1 - s / 0.25)) cF = glint === 2 ? idx.W : goldShade(lF + 0.22);
        else if (av > 0.82) cF = idx.W;
        else if (av < 0.11 && !glint) cF = idx.W;
        else if (av > 0.11 && av < 0.17 && !glint) cF = idx.S;
        else cF = silverShade(lF + (vn > 0 ? 0.20 : -0.18), glint);
        plot3(u, v, wS, cF);
        plot3(u, v, -wS, idx.B);
      }
      plot3(u, hw, 0, idx.W);
      plot3(u, -hw, 0, idx.S);
    }

    if (gp > 0.65) {
      const gx = Math.round(ox + 12.2 * U[0] + 5.2 * W[0]);
      const gy = Math.round(oy + 12.2 * U[1] + 5.2 * W[1]);
      shine(gx, gy, gp > 0.82 ? 3 : 2, idx.i);
    }
    if (t >= 28 && t <= 40) {
      const r = Math.round(4 * pulse(t, 28, 33, 35, 40));
      if (r > 0) shine(Math.round(ox + 64.5 * U[0]), Math.round(oy + 64.5 * U[1]), r, idx.W);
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
return holysword_iso;
},
function(){
const darkblade_iso = (() => {
  // 魔剣　12fps・48コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "d", "g", "m", "s", "p", "v", "h", "l", "x", "E", "R", "P", "W"];
  const colors = {
    K: "#201729", d: "#2c2938", g: "#413e52", m: "#5f5d74", s: "#86869e",
    p: "#32194f", v: "#5a2896", h: "#8b43d6", l: "#c47dff", x: "#f0d4ff",
    E: "#bd1734", R: "#f33743", P: "#ff7f7d", W: "#fffefb"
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
  const L = [-0.46, -0.58, 0.67];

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
  function dotN(nu, nv, nw) {
    const nx = nu * U[0] + nv * V[0] + nw * W[0];
    const ny = nu * U[1] + nv * V[1] + nw * W[1];
    const nz = nu * U[2] + nv * V[2] + nw * W[2];
    const l = Math.hypot(nx, ny, nz) || 1;
    return (nx * L[0] + ny * L[1] + nz * L[2]) / l;
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }
  function obsidianShade(l) {
    if (l > 0.60) return idx.s;
    if (l > 0.30) return idx.m;
    if (l > 0.02) return idx.g;
    if (l > -0.26) return idx.d;
    return idx.p;
  }
  function shine(cx, cy, rad, c) {
    for (let i = -rad; i <= rad; i++) { put(cx + i, cy, 90, c); put(cx, cy + i, 90, c); }
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const tremble = (t >= 18 && t <= 26 && t % 2 === 0) ? 1 : (t >= 34 && t <= 38 && t % 2 === 1 ? -1 : 0);
    const ox = 25 + tremble, oy = 59;

    function plot3(u, v, w, c) {
      put(Math.round(ox + u * U[0] + v * V[0] + w * W[0]), Math.round(oy + u * U[1] + v * V[1] + w * W[1]), u * U[2] + v * V[2] + w * W[2], c);
    }

    // 1. Dark obsidian faceted pommel with inset crimson ruby stud
    for (let dz = -5.8; dz <= 5.8; dz += 0.6) {
      for (let dy = -5.8; dy <= 5.8; dy += 0.6) {
        for (let dx = -5.8; dx <= 5.8; dx += 0.6) {
          const d = Math.hypot(dx, dy, dz);
          if (d > 5.7 || d < 4.3) continue;
          const isRuby = dz > 3.2 && Math.hypot(dx, dy) < 2.2;
          const l = (dx * L[0] + dy * L[1] + dz * L[2]) / d;
          put(Math.round(ox - 12.5 * U[0] + dx), Math.round(oy - 12.5 * U[1] + dy), -12.5 * U[2] + dz, isRuby ? (dx + dy < 0 ? idx.P : idx.R) : obsidianShade(l));
        }
      }
    }

    // 2. Dark obsidian/violet leather grip
    for (let i = 0; i <= 32; i++) {
      const s = i / 32;
      const u = -8.5 + s * 18.5;
      const rib = Math.sin(s * Math.PI * 8);
      const rV = 2.9 + (rib > 0.5 ? 0.3 : 0), rW = 2.5 + (rib > 0.5 ? 0.25 : 0);
      for (let j = 0; j < 26; j++) {
        const a = (j / 26) * Math.PI * 2;
        const c0 = Math.cos(a), s0 = Math.sin(a);
        const l = dotN(0, c0, s0);
        plot3(u, c0 * rV, s0 * rW, rib < -0.68 ? idx.p : l > 0.32 ? idx.m : l > -0.1 ? idx.g : idx.d);
      }
    }

    // 3. Spiked bat-wing dark iron guard with glowing red eye gem
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 34; i++) {
        const s = i / 34;
        const u = 10.5 + s * 5.0 + (s > 0.6 ? (s - 0.6) * 4.5 : 0);
        const v = side * (2.6 + s * 17.5);
        const hwU = 3.0 * (1 - s * 0.52), hwW = 3.1 * (1 - s * 0.42);
        for (let du = -hwU; du <= hwU; du += 0.7) {
          for (let dw = -hwW; dw <= hwW; dw += 0.7) {
            if (Math.abs(du) < hwU - 0.65 && Math.abs(dw) < hwW - 0.65) continue;
            plot3(u + du, v, dw, obsidianShade(dotN(du > 0 ? 0.4 : -0.4, side * 0.25, dw > 0 ? 0.85 : -0.85) + 0.08));
          }
        }
      }
    }
    const gp = t === 0 ? 0.55 : pulse(t, 6, 12, 14, 22) + pulse(t, 30, 34, 36, 42);
    for (let iu = 0; iu <= 16; iu++) {
      const su = (iu / 16) * 2 - 1;
      for (let iv = 0; iv <= 16; iv++) {
        const sv = (iv / 16) * 2 - 1;
        if (Math.abs(su) + Math.abs(sv) > 1.25) continue;
        const isGem = Math.abs(su) + Math.abs(sv) < 0.78;
        const w = isGem ? 5.2 - (Math.abs(su) + Math.abs(sv)) * 1.6 : 4.2;
        let c;
        if (isGem) {
          if (gp > 0.68 && Math.abs(su) + Math.abs(sv) < 0.30) c = idx.W;
          else if (su + sv < -0.1) c = idx.P;
          else if (su + sv < 0.35) c = idx.R;
          else c = idx.E;
        } else c = obsidianShade(dotN(su * 0.3, sv * 0.3, 0.9) + 0.12);
        plot3(11.6 + su * 4.8, sv * 4.8, w, c);
        plot3(11.6 + su * 4.8, sv * 4.8, -w + 0.5, idx.d);
      }
    }

    // 4. Jagged sawtooth obsidian blade with pulsing purple rune markings
    const steps = 112;
    for (let iu = 0; iu <= steps; iu++) {
      const s = iu / steps;
      const u = 13.5 + s * 52.5;
      const baseHW = s < 0.76 ? 7.6 - s * 1.0 : (7.6 - 0.76 * 1.0) * (1 - (s - 0.76) / 0.24);
      let tooth = 0;
      if (s > 0.10 && s < 0.76) {
        const ph = ((s - 0.10) / 0.66) * 3;
        const fr = ph - Math.floor(ph);
        tooth = fr < 0.5 ? fr * 4.6 : (1 - fr) * -1.4;
      }
      const hw = Math.max(1.2, baseHW + tooth);
      const thick = s < 0.76 ? 2.8 - s * 0.45 : (2.8 - 0.76 * 0.45) * (1 - (s - 0.76) / 0.24);
      const vnMax = Math.max(2, Math.ceil(hw * 2.6));
      for (let iv = -vnMax; iv <= vnMax; iv++) {
        const vn = iv / vnMax;
        const v = vn * hw;
        const av = Math.abs(vn);
        const wS = thick * (1 - av * 0.85);
        const lF = dotN(0.06, vn > 0 ? 0.50 : -0.50, 0.85);
        let runeCol = 0;
        if (av < 0.28 && s > 0.09 && s < 0.84) {
          const rf = ((s - 0.09) / 0.75) * 6;
          const ri = Math.floor(rf);
          const local = rf - ri;
          if (local > 0.22 && local < 0.78) {
            const wave = Math.sin((t * 2 * Math.PI / 48) - ri * 0.9);
            runeCol = wave > 0.5 ? idx.x : wave > 0.02 ? idx.l : wave > -0.45 ? idx.h : idx.v;
          }
        }
        let cF;
        if (runeCol) cF = runeCol;
        else if (av > 0.82) cF = tooth > 0.8 || s > 0.72 ? idx.x : idx.l;
        else if (av > 0.66) cF = vn > 0 ? idx.s : idx.h;
        else cF = obsidianShade(lF + (vn > 0 ? 0.24 : -0.22));
        plot3(u, v, wS, cF);
        plot3(u, v, -wS, idx.p);
      }
      plot3(u, hw, 0, idx.l);
      plot3(u, -hw, 0, idx.p);
    }

    if (gp > 0.7) {
      shine(Math.round(ox + 11.6 * U[0] + 5.2 * W[0]), Math.round(oy + 11.6 * U[1] + 5.2 * W[1]), 2, idx.P);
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
return darkblade_iso;
},
function(){
const odachi_iso = (() => {
  // 大太刀　12fps・48コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "D", "B", "S", "A", "C", "W", "d", "m", "J", "O", "T", "G", "Y", "F"];
  const colors = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7", A: "#abc4e5", C: "#daeefe", W: "#fffefb",
    d: "#2c2938", m: "#5f5d74",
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
  const L = [-0.46, -0.58, 0.67];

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
  const [U, V, W] = basis([0.71, -0.69, 0.14], [-0.63, -0.59, -0.34]);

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
  function goldShade(l) {
    if (l > 0.64) return idx.F;
    if (l > 0.40) return idx.Y;
    if (l > 0.16) return idx.G;
    if (l > -0.08) return idx.T;
    if (l > -0.32) return idx.O;
    return idx.J;
  }
  function steelShade(l) {
    if (l > 0.62) return idx.W;
    if (l > 0.36) return idx.C;
    if (l > 0.10) return idx.A;
    if (l > -0.14) return idx.S;
    if (l > -0.38) return idx.B;
    return idx.D;
  }
  function shine(cx, cy, rad, c) {
    for (let i = -rad; i <= rad; i++) { put(cx + i, cy, 90, c); put(cx, cy + i, 90, c); }
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const dy = Math.round(Math.sin((t / 48) * Math.PI * 2) * 1.4);
    const ox = 27, oy = 57 + dy;

    function plot3(u, v, w, c) {
      put(Math.round(ox + u * U[0] + v * V[0] + w * W[0]), Math.round(oy + u * U[1] + v * V[1] + w * W[1]), u * U[2] + v * V[2] + w * W[2], c);
    }

    // 1. Gold kashira pommel & long tsuka with crisp black diamond wrap
    for (let i = 0; i <= 48; i++) {
      const s = i / 48;
      const u = -21 + s * 23.5;
      const vCurve = Math.sin(s * Math.PI * 0.5) * -1.4;
      const isCap = s < 0.14 || s > 0.89;
      const rV = isCap ? 2.8 : 2.7, rW = isCap ? 2.35 : 2.2;
      for (let j = 0; j < 26; j++) {
        const a = (j / 26) * Math.PI * 2;
        const c0 = Math.cos(a), s0 = Math.sin(a);
        const l = dotN(0, c0, s0);
        let col;
        if (isCap) col = goldShade(l);
        else {
          const b1 = Math.abs((((u + 21) * 0.42 + s0 * 1.4) % 1 + 1) % 1 - 0.5) < 0.2;
          const b2 = Math.abs((((u + 21) * 0.42 - s0 * 1.4) % 1 + 1) % 1 - 0.5) < 0.2;
          col = (b1 || b2) ? (l > 0.35 ? idx.m : idx.d) : (l > 0.35 ? idx.W : idx.F);
        }
        plot3(u, vCurve + c0 * rV, s0 * rW, col);
      }
    }

    // 2. Round 3D gold disc tsuba guard tilted cleanly on blade axis
    for (let iu = 0; iu <= 6; iu++) {
      const u = 2.5 + (iu / 6) * 2.8;
      const edgeU = iu === 0 || iu === 6;
      for (let j = 0; j < 36; j++) {
        const a = (j / 36) * Math.PI * 2;
        const c0 = Math.cos(a), s0 = Math.sin(a);
        for (let r = 2.4; r <= 8.2; r += 0.75) {
          if (!edgeU && r < 7.2) continue;
          const l = dotN(iu === 6 ? 0.8 : iu === 0 ? -0.8 : 0, c0 * 0.7, s0 * 0.7);
          plot3(u, c0 * r, s0 * r * 0.92, r > 7.2 ? goldShade(l + 0.16) : goldShade(l - 0.08));
        }
      }
    }

    // 3. Long gracefully curved single-edged odachi blade
    const sheenK = (t >= 6 && t <= 34) ? (t - 6) / 28 : (t === 0 ? 0.58 : -1);
    const steps = 122;
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      const u = 5.2 + s * 57.5;
      const vSpine = s * s * 7.2 + s * 1.4;
      const hw = s < 0.84 ? 5.2 - s * 1.05 : (5.2 - 0.84 * 1.05) * (1 - (s - 0.84) / 0.16);
      const thick = s < 0.84 ? 2.2 - s * 0.4 : (2.2 - 0.84 * 0.4) * (1 - (s - 0.84) / 0.16);
      const glint = sheenK >= 0 && Math.abs(s - sheenK) < 0.05;
      const vnMax = Math.max(2, Math.ceil(hw * 2.8));
      for (let iv = 0; iv <= vnMax; iv++) {
        const f = iv / vnMax; // 0 = thick upper spine, 1 = razor edge facing down-right
        const v = vSpine - f * hw;
        const wS = thick * (f < 0.34 ? 1.0 - f * 0.18 : Math.max(0.08, 0.94 * (1 - (f - 0.34) / 0.66)));
        const hamon = 0.62 + Math.sin(s * Math.PI * 10) * 0.05;
        let cF;
        if (s < 0.06 && f < 0.85) cF = goldShade(dotN(0.1, f < 0.4 ? 0.4 : -0.4, 0.85));
        else if (f > 0.80) cF = idx.W;
        else if (f > hamon) cF = glint ? idx.W : idx.C;
        else if (Math.abs(f - hamon) < 0.06) cF = idx.W;
        else if (f < 0.20) cF = idx.D;
        else if (f < 0.42) cF = idx.B;
        else cF = glint ? idx.C : idx.S;
        plot3(u, v, wS, cF);
        plot3(u, v, -wS, idx.D);
      }
      for (let ew = -thick; ew <= thick; ew += 0.65) {
        plot3(u, vSpine, ew, dotN(0, 1, 0) > 0.05 ? idx.A : idx.S);
      }
    }

    if (t >= 6 && t <= 34) {
      const k = (t - 6) / 28;
      const uG = 8 + k * 53;
      const vG = k * k * 7.2 + k * 1.4 - 3.3;
      const sx = Math.round(ox + uG * U[0] + vG * V[0]);
      const sy = Math.round(oy + uG * U[1] + vG * V[1]);
      put(sx, sy, 90, idx.W); put(sx + 1, sy - 1, 90, idx.W); put(sx - 1, sy + 1, 90, idx.C);
      if (k > 0.84) shine(sx, sy, 3, idx.W);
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
return odachi_iso;
},
function(){
const halberd_iso = (() => {
  // ハルバード　12fps・48コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "D", "B", "S", "A", "C", "W", "n", "u", "t", "f", "G", "Y"];
  const colors = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7", A: "#abc4e5", C: "#daeefe", W: "#fffefb",
    n: "#5c3322", u: "#844b2b", t: "#b06e3c", f: "#d6995b",
    G: "#ffc523", Y: "#ffed76"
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
  const L = [-0.46, -0.58, 0.67];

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
    if (l > 0.86) return idx.W;
    if (l > 0.68) return idx.C;
    if (l > 0.44) return idx.A;
    if (l > 0.16) return idx.S;
    if (l > -0.14) return idx.B;
    return idx.D;
  }
  function woodShade(l) {
    if (l > 0.42) return idx.f;
    if (l > 0.10) return idx.t;
    if (l > -0.24) return idx.u;
    return idx.n;
  }
  function shine(cx, cy, rad, c) {
    for (let i = -rad; i <= rad; i++) { put(cx + i, cy, 90, c); put(cx, cy + i, 90, c); }
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const ang = -0.065 * pulse(t, 4, 18, 24, 38);
    const [bU, bV] = basis([0.70, -0.70, 0.14], [-0.63, -0.60, -0.34]);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const U = [bU[0] * ca - bU[1] * sa, bU[0] * sa + bU[1] * ca, bU[2]];
    const V = [bV[0] * ca - bV[1] * sa, bV[0] * sa + bV[1] * ca, bV[2]];
    let W = norm(cross(V, U));
    if (W[2] < 0) W = [-W[0], -W[1], -W[2]];
    const pivX = 16, pivY = 67;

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

    // 1. Long sturdy wooden pole shaft with steel butt & socket
    for (let i = 0; i <= 104; i++) {
      const s = i / 104;
      const u = -6 + s * 60;
      const isButt = s < 0.09, isSocket = s > 0.72;
      const r = isButt ? 3.8 : isSocket ? 3.5 : 2.85;
      for (let j = 0; j < 24; j++) {
        const a = (j / 24) * Math.PI * 2;
        const c0 = Math.cos(a), s0 = Math.sin(a);
        const l = dotN(0, c0, s0);
        const grain = (!isButt && !isSocket && Math.sin(s * 34 + a * 2) > 0.75) ? -0.25 : 0;
        plot3(u, c0 * r, s0 * r, isButt || isSocket ? steelShade(l) : woodShade(l + grain));
      }
    }
    plot3(47, 0.4, 3.8, idx.Y); plot3(47, -0.4, 3.8, idx.G);

    // 2. Top diamond spearhead spike
    for (let i = 0; i <= 50; i++) {
      const s = i / 50;
      const u = 53 + s * 26;
      const hw = (1 - s) * 4.2, thick = (1 - s) * 2.4 + 0.35;
      for (let iv = -8; iv <= 8; iv++) {
        const vn = iv / 8;
        const v = vn * hw, wS = thick * (1 - Math.abs(vn) * 0.85);
        const lF = dotN(0.08, vn > 0 ? 0.50 : -0.50, 0.84);
        plot3(u, v, wS, Math.abs(vn) > 0.78 || s > 0.82 ? idx.W : steelShade(lF + (vn > 0 ? 0.2 : -0.2)));
        plot3(u, v, -wS, idx.B);
      }
    }

    // 3. Large bright crescent 3D axe blade (+v upper-left)
    for (let iu = 0; iu <= 62; iu++) {
      const su = iu / 62;
      const u = 31.0 + su * 26.0;
      const flare = Math.sin(su * Math.PI);
      const maxV = 3.2 + flare * 19.5;
      const minV = 2.6;
      const vN = Math.max(4, Math.ceil((maxV - minV) * 2.0));
      for (let iv = 0; iv <= vN; iv++) {
        const fv = iv / vN;
        const v = minV + fv * (maxV - minV);
        const thick = 2.6 * (fv < 0.72 ? 1 - fv * 0.45 : Math.max(0.08, (1 - fv) * 2.2));
        const glint = (t >= 12 && t <= 23 && fv > 0.78) || (t === 0 && fv > 0.84);
        const lF = dotN(0.08, fv > 0.6 ? 0.45 : 0.15, 0.85);
        const cF = fv > 0.86 ? idx.W : fv > 0.72 ? (glint ? idx.W : idx.C) : fv < 0.22 ? idx.D : fv < 0.42 ? idx.B : fv < 0.60 ? idx.S : idx.A;
        plot3(u, v, thick, cF);
        plot3(u, v, -thick, idx.D);
      }
      plot3(u, maxV, 0, idx.W);
    }

    // 4. Curved armor-piercing rear beak hook (-v lower-right)
    for (let i = 0; i <= 40; i++) {
      const s = i / 40;
      const u = 47.0 - s * s * 7.5;
      const v = -2.8 - s * 15.0;
      const hw = 2.7 * (1 - s * 0.82), thick = 2.1 * (1 - s * 0.6);
      for (let iu = -4; iu <= 4; iu++) {
        const un = iu / 4;
        plot3(u + un * hw, v, thick * (1 - Math.abs(un) * 0.5), steelShade(dotN(un * 0.4, -0.35, 0.85) + 0.06));
        plot3(u + un * hw, v, -thick * (1 - Math.abs(un) * 0.5), idx.D);
      }
    }

    if (t >= 12 && t <= 23) {
      const r = Math.round(2.5 * pulse(t, 12, 16, 18, 23));
      if (r > 0) shine(Math.round(pivX + 44 * U[0] + 22 * V[0]), Math.round(pivY + 44 * U[1] + 22 * V[1]), r, idx.W);
    }
    if (t >= 26 && t <= 36) {
      const r = Math.round(2.5 * pulse(t, 26, 30, 32, 36));
      if (r > 0) shine(Math.round(pivX + 78 * U[0]), Math.round(pivY + 78 * U[1]), r, idx.W);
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
return halberd_iso;
},
function(){
const battleaxe_iso = (() => {
  // 戦斧　12fps・44コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "D", "B", "S", "A", "C", "W", "w", "n", "u", "t", "f", "G", "Y"];
  const colors = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7", A: "#abc4e5", C: "#daeefe", W: "#fffefb",
    w: "#3a2224", n: "#5c3322", u: "#844b2b", t: "#b06e3c", f: "#d6995b",
    G: "#ffc523", Y: "#ffed76"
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
  const L = [-0.46, -0.58, 0.67];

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
    if (l > 0.86) return idx.W;
    if (l > 0.68) return idx.C;
    if (l > 0.44) return idx.A;
    if (l > 0.16) return idx.S;
    if (l > -0.14) return idx.B;
    return idx.D;
  }
  function woodShade(l) {
    if (l > 0.42) return idx.f;
    if (l > 0.10) return idx.t;
    if (l > -0.24) return idx.u;
    return idx.n;
  }
  function shine(cx, cy, rad, c) {
    for (let i = -rad; i <= rad; i++) { put(cx + i, cy, 90, c); put(cx, cy + i, 90, c); }
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % 44) + 44) % 44;
    const ang = -0.09 * pulse(t, 4, 16, 22, 34);
    const [bU, bV] = basis([0.70, -0.70, 0.14], [-0.63, -0.60, -0.34]);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const U = [bU[0] * ca - bU[1] * sa, bU[0] * sa + bU[1] * ca, bU[2]];
    const V = [bV[0] * ca - bV[1] * sa, bV[0] * sa + bV[1] * ca, bV[2]];
    let W = norm(cross(V, U));
    if (W[2] < 0) W = [-W[0], -W[1], -W[2]];
    const pivX = 20, pivY = 65;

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

    // 1. Thick wooden shaft with leather grip wrap & steel butt
    for (let i = 0; i <= 96; i++) {
      const s = i / 96;
      const u = -6 + s * 64;
      const isButt = s < 0.11, isGrip = s >= 0.11 && s < 0.48;
      const rib = isGrip ? Math.sin(s * Math.PI * 18) : 0;
      const r = isButt ? 4.4 : 3.55 + (rib > 0.5 ? 0.35 : 0);
      for (let j = 0; j < 28; j++) {
        const a = (j / 28) * Math.PI * 2;
        const c0 = Math.cos(a), s0 = Math.sin(a);
        const l = dotN(0, c0, s0);
        const col = isButt ? steelShade(l) : isGrip ? (rib < -0.68 ? idx.w : l > 0.35 ? idx.u : idx.n) : woodShade(l);
        plot3(u, c0 * r, s0 * r, col);
      }
    }

    // 2. Heavy iron axe socket block
    for (let iu = 0; iu <= 26; iu++) {
      const u = 39 + (iu / 26) * 14.5;
      for (let iv = 0; iv <= 22; iv++) {
        const v = -5.6 + (iv / 22) * 11.4;
        const thick = 5.0;
        for (let iw = -4; iw <= 4; iw++) {
          if (iu > 0 && iu < 26 && iv > 0 && iv < 22 && Math.abs(iw) < 4) continue;
          const nu = iu === 0 ? -1 : iu === 26 ? 1 : 0;
          const nv = iv === 0 ? -1 : iv === 22 ? 1 : 0;
          const nw = iw === -4 ? -1 : iw === 4 ? 1 : 0;
          plot3(u, v, (iw / 4) * thick, steelShade(dotN(nu, nv, nw) - 0.06));
        }
      }
    }
    plot3(43, 0, 5.4, idx.Y); plot3(49, 0, 5.4, idx.G);
    // Rear iron poll lug (+v)
    for (let iu = 42; iu <= 50; iu++) {
      for (let iv = 5.6; iv <= 12.2; iv += 0.8) {
        for (let iw = -3.8; iw <= 3.8; iw += 0.8) {
          plot3(iu, iv, iw, steelShade(dotN(0, iv > 11 ? 0.9 : 0.2, iw > 0 ? 0.8 : -0.8)));
        }
      }
    }

    // 3. Large bright thick crescent single axe blade (-v)
    const sheenK = (t >= 10 && t <= 28) ? (t - 10) / 18 : (t === 0 ? 0.5 : -1);
    for (let iu = 0; iu <= 72; iu++) {
      const su = iu / 72;
      const u = 27.5 + su * 36.0;
      const flare = Math.sin(su * Math.PI);
      const minV = -(5.4 + flare * 24.0);
      const maxV = -4.6;
      const vN = Math.max(4, Math.ceil((maxV - minV) * 1.9));
      for (let iv = 0; iv <= vN; iv++) {
        const fv = iv / vN;
        const v = minV + fv * (maxV - minV);
        const thick = 3.6 * (fv > 0.26 ? 0.65 + (fv - 0.26) * 0.5 : Math.max(0.1, fv * 2.5));
        const glint = sheenK >= 0 && fv < 0.22 && Math.abs(su - sheenK) < 0.09;
        const lF = dotN(0.06, fv < 0.28 ? -0.35 : 0.05, 0.88);
        const cF = fv < 0.14 ? idx.W : fv < 0.28 ? (glint ? idx.W : idx.C) : fv > 0.78 ? idx.D : fv > 0.56 ? idx.B : fv > 0.40 ? idx.S : idx.A;
        plot3(u, v, thick, cF);
        plot3(u, v, -thick, idx.D);
      }
      for (let ew = -3.4; ew <= 3.4; ew += 0.65) {
        plot3(u, minV, ew, idx.W);
      }
    }

    if (t >= 10 && t <= 28) {
      const k = (t - 10) / 18;
      const uG = 31 + k * 29;
      const vG = -(5.4 + Math.sin(k * Math.PI) * 24.0);
      const sx = Math.round(pivX + uG * U[0] + vG * V[0]);
      const sy = Math.round(pivY + uG * U[1] + vG * V[1]);
      if (k > 0.32 && k < 0.68) shine(sx, sy, 2, idx.W);
      else put(sx, sy, 90, idx.W);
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
return battleaxe_iso;
},
function(){
const greataxe_iso = (() => {
  // 両手大斧　12fps・48コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "D", "B", "S", "A", "C", "W", "d", "g", "m", "s", "J", "O", "T", "G", "Y", "F"];
  const colors = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7", A: "#abc4e5", C: "#daeefe", W: "#fffefb",
    d: "#2c2938", g: "#413e52", m: "#5f5d74", s: "#86869e",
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
  const L = [-0.46, -0.58, 0.67];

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
  function dotN(nu, nv, nw) {
    const nx = nu * U[0] + nv * V[0] + nw * W[0];
    const ny = nu * U[1] + nv * V[1] + nw * W[1];
    const nz = nu * U[2] + nv * V[2] + nw * W[2];
    const l = Math.hypot(nx, ny, nz) || 1;
    return (nx * L[0] + ny * L[1] + nz * L[2]) / l;
  }
  function steelShade(l, glint) {
    if (glint === 2) return idx.W;
    if (glint === 1) return idx.C;
    if (l > 0.86) return idx.W;
    if (l > 0.68) return idx.C;
    if (l > 0.44) return idx.A;
    if (l > 0.16) return idx.S;
    if (l > -0.14) return idx.B;
    return idx.D;
  }
  function ironShade(l) {
    if (l > 0.48) return idx.s;
    if (l > 0.16) return idx.m;
    if (l > -0.18) return idx.g;
    return idx.d;
  }
  function goldShade(l) {
    if (l > 0.64) return idx.F;
    if (l > 0.34) return idx.Y;
    if (l > 0.04) return idx.G;
    if (l > -0.26) return idx.T;
    return idx.O;
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const dy = Math.round(Math.sin((t / 48) * Math.PI * 2) * 1.4);
    const ox = 18, oy = 64 + dy;

    function plot3(u, v, w, c) {
      put(Math.round(ox + u * U[0] + v * V[0] + w * W[0]), Math.round(oy + u * U[1] + v * V[1] + w * W[1]), u * U[2] + v * V[2] + w * W[2], c);
    }

    // 1. Long dark iron handle shaft with gold pommel & top steel spike
    for (let i = 0; i <= 122; i++) {
      const s = i / 122;
      const u = -6 + s * 77;
      const isPom = s < 0.09, isSpike = s > 0.87;
      const r = isPom ? 4.6 : isSpike ? 3.5 * (1 - (s - 0.87) / 0.13) : 3.2;
      for (let j = 0; j < 26; j++) {
        const a = (j / 26) * Math.PI * 2;
        const c0 = Math.cos(a), s0 = Math.sin(a);
        const l = dotN(0, c0, s0);
        plot3(u, c0 * r, s0 * r, isPom ? goldShade(l) : isSpike ? steelShade(l, 0) : ironShade(l));
      }
    }

    // 2. Massive iron central collar hub with gold rivets
    for (let iu = 0; iu <= 26; iu++) {
      const u = 35 + (iu / 26) * 18;
      for (let iv = -6.5; iv <= 6.5; iv += 0.9) {
        for (let iw = -5.0; iw <= 5.0; iw += 0.9) {
          if (iu > 0 && iu < 26 && Math.abs(iv) < 6.0 && Math.abs(iw) < 4.5) continue;
          const l = dotN(iu === 0 ? -1 : iu === 26 ? 1 : 0, iv < -6 ? -1 : iv > 6 ? 1 : 0, iw > 0 ? 1 : -1);
          plot3(u, iv, iw, ironShade(l + 0.06));
        }
      }
    }
    for (const [ru, rv] of [[38.5, -3.2], [38.5, 3.2], [49.5, -3.2], [49.5, 3.2]]) {
      plot3(ru, rv, 5.5, idx.G); plot3(ru - 0.5, rv + 0.5, 5.6, idx.Y);
    }
    for (let dy0 = -2.4; dy0 <= 2.4; dy0 += 0.7) {
      for (let dx0 = -2.4; dx0 <= 2.4; dx0 += 0.7) {
        if (dx0 * dx0 + dy0 * dy0 <= 5.6) plot3(44 + dx0, dy0, 5.7, idx.F);
      }
    }

    // 3. Symmetrical huge double crescent steel blades gleaming brightly
    const sheenL = (t >= 2 && t <= 24) ? 26 + ((t - 2) / 22) * 38 : (t === 0 ? 46 : -99);
    const sheenR = (t >= 24 && t <= 46) ? 26 + ((t - 24) / 22) * 38 : -99;
    for (const side of [1, -1]) {
      const shPos = side === 1 ? sheenL : sheenR;
      for (let iu = 0; iu <= 68; iu++) {
        const su = iu / 68;
        const u = 28.0 + su * 32.0;
        const flare = Math.sin(su * Math.PI);
        const maxDist = 6.5 + flare * 23.0;
        const dSteps = Math.max(4, Math.ceil((maxDist - 5.5) * 1.9));
        for (let id = 0; id <= dSteps; id++) {
          const fd = id / dSteps;
          const v = side * (5.5 + fd * (maxDist - 5.5));
          const thick = 3.1 * (fd < 0.72 ? 1 - fd * 0.45 : Math.max(0.08, (1 - fd) * 2.4));
          const dSh = u + fd * 4 - shPos;
          const glint = (dSh >= 0 && dSh < 3.0) ? 2 : (dSh >= 3.0 && dSh < 6.0 ? 1 : 0);
          const lF = dotN(0.05, side * (fd > 0.65 ? 0.42 : 0.14), 0.88);
          const cF = fd > 0.86 ? idx.W : fd > 0.72 ? (glint ? idx.W : idx.C) : fd < 0.18 ? idx.D : glint ? idx.C : (side > 0 ? (fd < 0.45 ? idx.S : idx.A) : (fd < 0.45 ? idx.B : idx.S));
          plot3(u, v, thick, cF);
          plot3(u, v, -thick, idx.D);
        }
        plot3(u, side * maxDist, 0, idx.W);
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
return greataxe_iso;
}
]);
