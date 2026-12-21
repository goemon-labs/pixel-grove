window.pixelBatch("2521-iso",[
function(){
const steelchakram_iso = (() => {
  // 鋼のチャクラム　12fps・48コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "D", "B", "S", "A", "C", "W", "z", "b", "c", "e"];
  const colors = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7", A: "#abc4e5", C: "#daeefe", W: "#fffefb",
    z: "#182147", b: "#2c62bd", c: "#4498eb", e: "#7fd4ff"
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

  function put(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const p = yi * size + xi;
    if (z >= zbuf[p]) { zbuf[p] = z; ink[p] = c; }
  }
  function steelShade(l) {
    if (l > 0.72) return idx.W;
    if (l > 0.44) return idx.C;
    if (l > 0.14) return idx.A;
    if (l > -0.14) return idx.S;
    if (l > -0.40) return idx.B;
    return idx.D;
  }
  function shine(px, py, rad, c) {
    for (let i = -rad; i <= rad; i++) { put(px + i, py, 90, c); put(px, py + i, 90, c); }
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const spin = 0.16 * Math.sin((t / 48) * Math.PI * 2);
    // Isometric tilted standing orientation (yaw around Y, pitch around X)
    const cosY = Math.cos(0.45), sinY = Math.sin(0.45);
    const cosP = Math.cos(0.55), sinP = Math.sin(0.55);
    const gleamA = (t / 48) * Math.PI * 2 - 1.2;

    const rInner = 19.5, rMid = 26.5, rOuter = 33.5;
    for (let ia = 0; ia < 180; ia++) {
      const a0 = (ia / 180) * Math.PI * 2;
      const a = a0 + spin;
      const ca = Math.cos(a), sa = Math.sin(a);
      const isGrip = a0 > Math.PI * 0.42 && a0 < Math.PI * 1.02;
      const dG = Math.abs(Math.atan2(Math.sin(a0 - gleamA), Math.cos(a0 - gleamA)));
      const glint = dG < 0.24;

      for (let ir = 0; ir <= 24; ir++) {
        const s = ir / 24;
        const r = rInner + s * (rOuter - rInner);
        // Beveled blade cross-section: thick inner rim tapering razor-thin at outer edge
        const thick = isGrip && s < 0.65
          ? 3.8 + (Math.sin(a0 * 28) > 0.4 ? 0.55 : 0)
          : s < 0.5 ? 2.6 + s * 1.4 : Math.max(0.2, 3.3 * (1 - (s - 0.5) / 0.5));
        const px = ca * r, py = sa * r;
        const rx = px * cosY, rz0 = -px * sinY;
        const ryBase = py * cosP - rz0 * sinP, rzBase = py * sinP + rz0 * cosP;

        for (const side of [-1, 1]) {
          const pz = thick * side;
          const x = cx + rx + pz * sinY;
          const z0 = rz0 + pz * cosY;
          const y = cy + py * cosP - z0 * sinP;
          const z = py * sinP + z0 * cosP;

          // Surface normal approximation
          const nx0 = s > 0.5 ? ca * 0.45 : -ca * 0.25;
          const ny0 = s > 0.5 ? sa * 0.45 : -sa * 0.25;
          const nz0 = side * 0.88;
          const rnx = nx0 * cosY + nz0 * sinY;
          const rnz = -nx0 * sinY + nz0 * cosY;
          const rny = ny0 * cosP - rnz * sinP;
          const rnz2 = ny0 * sinP + rnz * cosP;
          const l = rnx * L[0] + rny * L[1] + rnz2 * L[2];

          let col;
          if (isGrip && s < 0.62) {
            const band = Math.sin(a0 * 28);
            col = band < -0.62 ? idx.z : l > 0.45 ? idx.e : l > 0.12 ? idx.c : idx.b;
          } else if (s > 0.84) {
            col = glint ? idx.W : (side > 0 ? idx.C : idx.A);
          } else if (s < 0.12) {
            col = idx.D;
          } else {
            col = glint && s > 0.55 ? idx.W : steelShade(l + (s > 0.52 ? 0.1 : -0.1));
          }
          put(Math.round(x), Math.round(y), z, col);
        }
        // Thick inner ring wall closing inner cutout
        if (ir === 0) {
          for (let iz = -3; iz <= 3; iz++) {
            const pz = iz * 0.85;
            const x = cx + rx + pz * sinY;
            const z0 = rz0 + pz * cosY;
            const y = cy + py * cosP - z0 * sinP;
            const z = py * sinP + z0 * cosP;
            const rnx = -ca * cosY, rnz = ca * sinY;
            const rny = -sa * cosP - rnz * sinP;
            const rnz2 = -sa * sinP + rnz * cosP;
            put(Math.round(x), Math.round(y), z, isGrip ? idx.b : steelShade(rnx * L[0] + rny * L[1] + rnz2 * L[2] - 0.1));
          }
        }
      }
      // Subtle ray on bright outer edge
      if (dG < 0.04 && (t % 3 !== 2)) {
        const px = Math.cos(gleamA + spin) * rOuter;
        const py = Math.sin(gleamA + spin) * rOuter;
        const rx = px * cosY, rz0 = -px * sinY;
        const ry = py * cosP - rz0 * sinP;
        shine(Math.round(cx + rx), Math.round(cy + ry), t % 8 < 3 ? 2 : 1, idx.W);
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
return steelchakram_iso;
},
function(){
const woodboomerang_iso = (() => {
  // 木のブーメラン　12fps・48コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "n", "u", "t", "f", "O", "T", "Y", "F", "A", "C", "W"];
  const colors = {
    K: "#201729", n: "#5c3322", u: "#844b2b", t: "#b06e3c", f: "#d6995b",
    O: "#d97a12", T: "#f79f2a", Y: "#ffed76", F: "#fffbd0",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb"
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
  function shine(px, py, rad, c) {
    for (let i = -rad; i <= rad; i++) { put(px + i, py, 90, c); put(px, py + i, 90, c); }
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const tilt = 0.08 * Math.sin((t / 48) * Math.PI * 2);
    const sheenS = (t >= 8 && t <= 34) ? (t - 8) / 26 : (t === 0 ? 0.5 : -1);
    const cosY = Math.cos(0.32), sinY = Math.sin(0.32);
    const cosP = Math.cos(0.62 + tilt * 0.4), sinP = Math.sin(0.62 + tilt * 0.4);
    const cosZ = Math.cos(tilt), sinZ = Math.sin(tilt);

    function plot3(px, py, pz, c) {
      const zx = px * cosZ - py * sinZ, zy = px * sinZ + py * cosZ;
      const rx = zx * cosY + pz * sinY, rz = -zx * sinY + pz * cosY;
      const ry = zy * cosP - rz * sinP, rz2 = zy * sinP + rz * cosP;
      put(Math.round(cx + rx), Math.round(cy + ry), rz2, c);
    }

    // Swept right-pointing V-shaped curved boomerang lying in isometric tilt!
    const steps = 150;
    for (let i = 0; i <= steps; i++) {
      const s = i / steps; // 0 = upper tip, 0.5 = elbow pointing right, 1 = lower tip
      const u = (s - 0.5) * 2; // -1..1
      const au = Math.abs(u);
      // Spine curve bowing strongly to the right (+x) at u = 0
      const spX = 18.0 - Math.pow(au, 1.35) * 42.0;
      const spY = u * 35.0;
      // Tangent perpendicular vector for airfoil width
      const tx = -1.35 * Math.sign(u || 1) * Math.pow(au, 0.35) * 42.0;
      const ty = 35.0;
      const tl = Math.hypot(tx, ty) || 1;
      const nx = -ty / tl, ny = tx / tl;

      const endRound = Math.sqrt(Math.max(0.02, 1 - Math.pow(au, 6.0)));
      const halfW = (6.8 - au * 0.9) * endRound;
      const thickMax = 2.8 * endRound;

      // Painted tribal bands along boomerang arms
      const bDist = Math.abs(au - 0.36);
      const bDist2 = Math.abs(au - 0.72);
      const isWhite = bDist < 0.065 || (au > 0.62 && au < 0.68);
      const isOrange = (bDist >= 0.065 && bDist < 0.145) || bDist2 < 0.055;
      const isCenter = au < 0.10;
      const glint = sheenS >= 0 && Math.abs(s - sheenS) < 0.04;

      const wN = Math.max(2, Math.ceil(halfW * 2.2));
      for (let iw = -wN; iw <= wN; iw++) {
        const wn = iw / wN; // -1..1 across chord
        const px = spX + nx * wn * halfW;
        const py = spY + ny * wn * halfW;
        // True domed airfoil cross-section!
        const dome = Math.sqrt(Math.max(0, 1 - wn * wn));
        const topZ = thickMax * dome;
        const botZ = -thickMax * 0.72;
        const lTop = 0.65 - wn * 0.32 - u * 0.18;

        let col;
        if (glint && wn < -0.2) col = idx.F;
        else if (isWhite) col = lTop > 0.68 ? idx.W : lTop > 0.38 ? idx.C : idx.A;
        else if (isOrange) col = lTop > 0.66 ? idx.Y : lTop > 0.36 ? idx.T : idx.O;
        else if (isCenter) col = lTop > 0.55 ? idx.Y : idx.O;
        else {
          const grain = Math.sin(wn * 5.0 + s * 6.0) > 0.75 ? -0.18 : 0;
          const lg = lTop + grain;
          col = lg > 0.70 ? idx.f : lg > 0.42 ? idx.t : lg > 0.12 ? idx.u : idx.n;
        }
        plot3(px, py, topZ, col);
        // Dark chunky wooden underside wall
        plot3(px, py, botZ, wn < 0 ? idx.u : idx.n);
      }
      // Solid rounded side bevel walls on outer & inner edges so thickness pops!
      for (let iz = -thickMax * 0.72; iz <= 0.3; iz += 0.65) {
        plot3(spX - nx * halfW, spY - ny * halfW, iz, idx.u);
        plot3(spX + nx * halfW, spY + ny * halfW, iz, idx.n);
      }
    }

    if (t >= 8 && t <= 34) {
      const k = (t - 8) / 26;
      const u = (k - 0.5) * 2;
      const sx0 = 18.0 - Math.pow(Math.abs(u), 1.35) * 42.0;
      const sy0 = u * 35.0;
      const zx = sx0 * cosZ - sy0 * sinZ, zy = sx0 * sinZ + sy0 * cosZ;
      const rx = zx * cosY + 2.8 * sinY, rz = -zx * sinY + 2.8 * cosY;
      const ry = zy * cosP - rz * sinP;
      if (k > 0.4 && k < 0.6) shine(Math.round(cx + rx), Math.round(cy + ry), 1, idx.W);
      else put(Math.round(cx + rx), Math.round(cy + ry), 90, idx.F);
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
return woodboomerang_iso;
},
function(){
const ironflail_iso = (() => {
  // 鉄のフレイル　12fps・48コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "D", "B", "S", "A", "C", "W", "w", "n", "u", "t", "f", "J", "O", "T", "G", "Y", "F"];
  const colors = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7", A: "#abc4e5", C: "#daeefe", W: "#fffefb",
    w: "#3a2224", n: "#5c3322", u: "#844b2b", t: "#b06e3c", f: "#d6995b",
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
  function put(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const p = yi * size + xi;
    if (z >= zbuf[p]) { zbuf[p] = z; ink[p] = c; }
  }
  function steelShade(l) {
    if (l > 0.72) return idx.W;
    if (l > 0.44) return idx.C;
    if (l > 0.16) return idx.A;
    if (l > -0.12) return idx.S;
    if (l > -0.38) return idx.B;
    return idx.D;
  }
  function goldShade(l) {
    if (l > 0.68) return idx.F;
    if (l > 0.42) return idx.Y;
    if (l > 0.12) return idx.G;
    if (l > -0.18) return idx.T;
    if (l > -0.40) return idx.O;
    return idx.J;
  }
  function shine(cx, cy, rad, c) {
    for (let i = -rad; i <= rad; i++) { put(cx + i, cy, 90, c); put(cx, cy + i, 90, c); }
  }

  const spikeDirs = [
    norm([-0.96, -0.12, 0.25]), norm([-0.42, -0.88, 0.22]), norm([0.42, -0.84, 0.34]),
    norm([0.94, -0.25, 0.22]), norm([0.85, 0.45, 0.26]), norm([0.15, 0.25, 0.95]),
    norm([-0.48, 0.52, 0.70]), norm([0.12, 0.88, 0.45])
  ];

  function drawLink(lx, ly, lz, flip) {
    const rA = 3.2, rB = 1.9, rT = 1.1;
    for (let j = 0; j < 26; j++) {
      const u = (j / 26) * Math.PI * 2;
      const cu = Math.cos(u), su = Math.sin(u);
      const px = flip ? cu * rB : cu * rA;
      const py = flip ? su * rA : su * rB;
      for (let k = 0; k < 10; k++) {
        const v = (k / 10) * Math.PI * 2;
        const cv = Math.cos(v), sv = Math.sin(v);
        const x = lx + px + cv * rT * (flip ? 0.5 : 0.9);
        const y = ly + py + cv * rT * (flip ? 0.9 : 0.5);
        const z = lz + sv * rT;
        put(Math.round(x), Math.round(y), z, steelShade(cv * -0.4 + sv * 0.7));
      }
    }
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const lift = Math.sin(t * Math.PI / 24);
    const hAng = -0.08 * lift;
    const pivX = 16, pivY = 67;
    const dir = [Math.cos(-0.88 + hAng), Math.sin(-0.88 + hAng)];
    const perp = [-dir[1], dir[0]];

    // 1. Gold pommel knob
    for (let dz = -5.4; dz <= 5.4; dz += 0.6) {
      for (let dy = -5.4; dy <= 5.4; dy += 0.6) {
        for (let dx = -5.4; dx <= 5.4; dx += 0.6) {
          const d = Math.hypot(dx, dy, dz);
          if (d > 5.3 || d < 4.0) continue;
          const l = (dx * L[0] + dy * L[1] + dz * L[2]) / d;
          put(Math.round(pivX + dx), Math.round(pivY + dy), dz, goldShade(l));
        }
      }
    }

    // 2. Wooden shaft with grip wrap & iron cap ring
    const shaftLen = 58;
    for (let i = 0; i <= 104; i++) {
      const s = i / 104;
      const dist = s * shaftLen;
      const isGrip = s > 0.08 && s < 0.36;
      const isCap = s > 0.86;
      const rib = isGrip ? Math.sin(s * Math.PI * 26) : 0;
      const r = isCap ? 3.8 : 2.95 + (rib > 0.5 ? 0.25 : 0);
      for (let j = 0; j < 22; j++) {
        const a = (j / 22) * Math.PI * 2;
        const c0 = Math.cos(a), s0 = Math.sin(a);
        const nx = perp[0] * c0, ny = perp[1] * c0, nz = s0;
        const l = nx * L[0] + ny * L[1] + nz * L[2];
        const col = isCap ? steelShade(l) : isGrip ? (rib < -0.7 ? idx.w : l > 0.3 ? idx.u : idx.n) : (l > 0.45 ? idx.f : l > 0.1 ? idx.t : l > -0.25 ? idx.u : idx.n);
        put(Math.round(pivX + dir[0] * dist + nx * r), Math.round(pivY + dir[1] * dist + ny * r), nz * r, col);
      }
    }

    const tipX = pivX + dir[0] * shaftLen;
    const tipY = pivY + dir[1] * shaftLen;

    // 3. Pendulum-lagging iron chain & heavy spiked steel ball!
    const swing = 0.24 * Math.sin((t - 8) * Math.PI / 24);
    const chainLen = 28;
    const bx = tipX + 6 + Math.sin(swing) * chainLen;
    const by = tipY + 4 + Math.cos(swing) * chainLen;
    for (let i = 1; i <= 4; i++) {
      const u = i / 5;
      drawLink(tipX + (bx - tipX) * u, tipY + (by - 10 - tipY) * u, 2, i % 2 === 1);
    }

    // Spiked 3D steel flail sphere
    const ballR = 11.2;
    for (let dz = -ballR; dz <= ballR; dz += 0.65) {
      for (let dy = -ballR; dy <= ballR; dy += 0.65) {
        for (let dx = -ballR; dx <= ballR; dx += 0.65) {
          const d2 = dx * dx + dy * dy + dz * dz;
          if (d2 > ballR * ballR || d2 < (ballR - 1.6) * (ballR - 1.6)) continue;
          const d = Math.sqrt(d2);
          put(Math.round(bx + dx), Math.round(by + dy), dz, steelShade((dx * L[0] + dy * L[1] + dz * L[2]) / d));
        }
      }
    }
    // Conical spikes radiating from sphere
    for (const sd of spikeDirs) {
      const tmp = Math.abs(sd[1]) < 0.8 ? [0, 1, 0] : [1, 0, 0];
      const u = norm([sd[1] * tmp[2] - sd[2] * tmp[1], sd[2] * tmp[0] - sd[0] * tmp[2], sd[0] * tmp[1] - sd[1] * tmp[0]]);
      const v = [sd[1] * u[2] - sd[2] * u[1], sd[2] * u[0] - sd[0] * u[2], sd[0] * u[1] - sd[1] * u[0]];
      for (let i = 0; i <= 14; i++) {
        const s = i / 14;
        const r = 3.1 * (1 - s);
        const ringN = Math.max(4, Math.ceil(r * 8));
        for (let j = 0; j < ringN; j++) {
          const a = (j / ringN) * Math.PI * 2;
          const c0 = Math.cos(a), s0 = Math.sin(a);
          const lx = sd[0] * (ballR - 0.5 + s * 6.8) + (u[0] * c0 + v[0] * s0) * r;
          const ly = sd[1] * (ballR - 0.5 + s * 6.8) + (u[1] * c0 + v[1] * s0) * r;
          const lz = sd[2] * (ballR - 0.5 + s * 6.8) + (u[2] * c0 + v[2] * s0) * r;
          const l = (u[0] * c0 + v[0] * s0) * L[0] + (u[1] * c0 + v[1] * s0) * L[1] + (u[2] * c0 + v[2] * s0) * L[2];
          put(Math.round(bx + lx), Math.round(by + ly), lz, s > 0.85 ? idx.W : steelShade(l));
        }
      }
    }

    if (t >= 18 && t <= 26) shine(Math.round(bx - 4), Math.round(by - 4), 2, idx.W);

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
return ironflail_iso;
},
function(){
const foilrapier_iso = (() => {
  // 細身のレイピア　12fps・44コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "D", "B", "S", "A", "C", "W", "z", "b", "c"];
  const colors = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7", A: "#abc4e5", C: "#daeefe", W: "#fffefb",
    z: "#182147", b: "#2c62bd", c: "#4498eb"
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
  function silverShade(l) {
    if (l > 0.72) return idx.W;
    if (l > 0.42) return idx.C;
    if (l > 0.12) return idx.A;
    if (l > -0.18) return idx.S;
    if (l > -0.42) return idx.B;
    return idx.D;
  }
  function shine(cx, cy, rad, c) {
    for (let i = -rad; i <= rad; i++) { put(cx + i, cy, 90, c); put(cx, cy + i, 90, c); }
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % 44) + 44) % 44;
    const d = 2.6 * pulse(t, 6, 12, 16, 28);
    const ox = 22 + d * U[0], oy = 60 + d * U[1];

    function plot3(u, v, w, c) {
      put(Math.round(ox + u * U[0] + v * V[0] + w * W[0]), Math.round(oy + u * U[1] + v * V[1] + w * W[1]), u * U[2] + v * V[2] + w * W[2], c);
    }

    // 1. Round silver pommel
    for (let dz = -5; dz <= 5; dz += 0.55) {
      for (let dy = -5; dy <= 5; dy += 0.55) {
        for (let dx = -5; dx <= 5; dx += 0.55) {
          const dist = Math.hypot(dx, dy, dz);
          if (dist > 4.9 || dist < 3.6) continue;
          put(Math.round(ox - 12 * U[0] + dx), Math.round(oy - 12 * U[1] + dy), -12 * U[2] + dz, silverShade((dx * L[0] + dy * L[1] + dz * L[2]) / dist));
        }
      }
    }

    // 2. Navy cloth-wrapped slender grip + silver knuckle bow
    for (let i = 0; i <= 32; i++) {
      const s = i / 32;
      const u = -8 + s * 17;
      const rib = Math.sin(s * Math.PI * 10);
      const r = 2.4 + (rib > 0.5 ? 0.25 : 0);
      for (let j = 0; j < 22; j++) {
        const a = (j / 22) * Math.PI * 2;
        const c0 = Math.cos(a), s0 = Math.sin(a);
        const l = dotN(0, c0, s0);
        plot3(u, c0 * r, s0 * r, rib < -0.7 ? idx.z : l > 0.25 ? idx.c : l > -0.15 ? idx.b : idx.z);
      }
    }
    for (let i = 0; i <= 36; i++) {
      const s = i / 36;
      const u = -10 + s * 19;
      const vBow = -3.0 - Math.sin(s * Math.PI) * 7.8;
      for (let j = 0; j < 14; j++) {
        const a = (j / 14) * Math.PI * 2;
        plot3(u, vBow + Math.cos(a) * 1.4, Math.sin(a) * 1.4, silverShade(dotN(0, Math.cos(a), Math.sin(a)) + 0.1));
      }
    }

    // 3. Ornate pierced 3D silver cup-hilt bowl (hemisphere facing back toward grip!)
    for (let i = 0; i <= 24; i++) {
      const phi = (i / 24) * (Math.PI * 0.48); // 0 = rim edge near u=4, pi/2 = apex near u=13
      const u = 4.0 + Math.sin(phi) * 9.0;
      const r = Math.cos(phi) * 10.6;
      const isRim = i <= 2;
      const ringN = Math.max(12, Math.ceil(r * 6.5));
      for (let j = 0; j < ringN; j++) {
        const a = (j / ringN) * Math.PI * 2;
        const c0 = Math.cos(a), s0 = Math.sin(a);
        // Decorative pierced filigree holes around mid-bowl
        if (i >= 7 && i <= 15 && (j % Math.max(4, Math.round(ringN / 6))) === 0) continue;
        const l = dotN(Math.sin(phi), c0 * Math.cos(phi), s0 * Math.cos(phi));
        plot3(u, c0 * r, s0 * r, isRim ? idx.W : silverShade(l));
      }
    }

    // Tiny slender silver quillons poking across cup rim
    for (const side of [-1, 1]) {
      for (let s = 0; s <= 12; s += 0.7) {
        for (let j = 0; j < 10; j++) {
          const a = (j / 10) * Math.PI * 2;
          plot3(10.8 + Math.cos(a) * 1.0, side * (6 + s * 0.55), Math.sin(a) * 1.0, silverShade(dotN(0, side * 0.2, Math.sin(a))));
        }
      }
    }

    // 4. Ultra-slender needle-sharp steel blade (u = 12..70)
    for (let i = 0; i <= 118; i++) {
      const s = i / 118;
      const u = 12 + s * 58;
      const hw = Math.max(0.55, 2.5 * (1 - s * 0.82));
      const thick = Math.max(0.45, 1.8 * (1 - s * 0.76));
      for (let iv = -3; iv <= 3; iv++) {
        const vn = iv / 3;
        plot3(u, vn * hw, thick * (1 - Math.abs(vn) * 0.8), vn > 0.3 || s > 0.82 ? idx.W : vn > -0.3 ? idx.C : idx.S);
        plot3(u, vn * hw, -thick * (1 - Math.abs(vn) * 0.8), idx.B);
      }
    }

    if (t >= 10 && t <= 22) {
      const r = Math.max(0, 3 - Math.abs(t - 16));
      shine(Math.round(ox + 69 * U[0]), Math.round(oy + 69 * U[1]), r, idx.W);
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
return foilrapier_iso;
},
function(){
const handcrossbow_iso = (() => {
  // 片手クロスボウ　12fps・48コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "n", "u", "t", "f", "B", "S", "A", "C", "W", "O", "G", "E", "P"];
  const colors = {
    K: "#201729", n: "#5c3322", u: "#844b2b", t: "#b06e3c", f: "#d6995b",
    B: "#505478", S: "#788eb7", A: "#abc4e5", C: "#daeefe", W: "#fffefb",
    O: "#d97a12", G: "#ffc523", E: "#bd1734", P: "#ff7f7d"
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
  // Quarter-view aiming slightly right-up with horizontal steel prod bow visible in depth
  const cosY = Math.cos(0.40), sinY = Math.sin(0.40);
  const cosP = Math.cos(0.44), sinP = Math.sin(0.44);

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
  function woodShade(l) {
    if (l > 0.50) return idx.f;
    if (l > 0.14) return idx.t;
    if (l > -0.22) return idx.u;
    return idx.n;
  }
  function steelShade(l) {
    if (l > 0.68) return idx.W;
    if (l > 0.36) return idx.C;
    if (l > 0.06) return idx.A;
    if (l > -0.24) return idx.S;
    return idx.B;
  }
  function shine(px, py, rad, c) {
    for (let i = -rad; i <= rad; i++) { put(px + i, py, 90, c); put(px, py + i, 90, c); }
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const pull = 4.2 * pulse(t, 4, 18, 26, 40);

    // 1. Dark wood compact stock body (horizontal groove track along top!)
    for (let x = -28; x <= 23; x += 0.85) {
      for (let y = -6.2; y <= 6.8; y += 0.85) {
        for (let z = -4.5; z <= 4.5; z += 0.85) {
          if (x > -27 && x < 22 && y > -5.3 && y < 5.9 && Math.abs(z) < 3.6) continue;
          const isRail = y < -3.2;
          const col = isRail ? steelShade(rotL(0, -1, 0)) : woodShade(rotL(x === 23 ? 1 : 0, y < -5 ? -1 : y > 5 ? 1 : 0, z > 0 ? 1 : -1));
          plot3(x, y, z, col);
        }
      }
    }
    // Angled pistol grip handle hanging down from rear
    for (let i = 0; i <= 32; i++) {
      const s = i / 32;
      const gx = -22 - s * 9.0, gy = 6.2 + s * 22.0;
      for (let dx = -4.2; dx <= 4.2; dx += 0.85) {
        for (let dz = -3.4; dz <= 3.4; dz += 0.85) {
          if (Math.abs(dx) < 3.3 && Math.abs(dz) < 2.5) continue;
          plot3(gx + dx, gy, dz, woodShade(rotL(dx / 4.2, 0, dz / 3.4)));
        }
      }
    }
    // Gold trigger & catch nut underneath stock
    for (let s = 0; s <= 9; s += 0.8) plot3(-7.5 - s * 0.35, 6.8 + s, 0, s < 5 ? idx.G : idx.O);
    plot3(-12.5, -5.5, 0, idx.G);

    // 2. Curved horizontal steel bow prod limbs sweeping across z-axis!
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 54; i++) {
        const s = i / 54;
        const z = side * (3.6 + s * 35.5);
        const x = 19.5 - Math.pow(s, 1.55) * 22.5 - (pull * 0.3) * s;
        const isTip = s > 0.90;
        const hy = 3.0 - s * 1.1;
        const hx = 2.4 - s * 0.7;
        for (let dy = -hy; dy <= hy; dy += 0.8) {
          for (let dx = -hx; dx <= hx; dx += 0.8) {
            plot3(x + dx, -2.2 + dy, z, isTip ? (dy < 0 ? idx.G : idx.O) : steelShade(rotL(dx / hx, dy / hy, side * 0.2)));
          }
        }
      }
    }
    // Taut bowstring from both limb tips back to string latch
    const tipZ = 38.5;
    const tipX = 19.5 - 22.5 - pull * 0.3;
    const latchX = -8.5 - pull;
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 48; i++) {
        const s = i / 48;
        plot3(latchX + (tipX - latchX) * s, -4.4, side * tipZ * s, idx.C);
      }
    }

    // 3. Loaded wooden crossbow bolt with crimson fletching & gleaming broadhead tip
    const boltShift = -pull;
    for (let x = -14; x <= 32; x += 0.75) {
      const bx = x + boltShift;
      if (x < -5) {
        plot3(bx, -7.8, 0, idx.P); plot3(bx, -5.8, 0, idx.E);
        plot3(bx, -6.6, -2.2, idx.E); plot3(bx, -6.6, 2.2, idx.E);
      } else if (x > 21) {
        const s = (x - 21) / 11;
        const hw = 5.2 * (1 - s);
        for (let dz = -hw; dz <= hw; dz += 0.7) {
          plot3(bx, -6.2, dz, dz < 0 || s > 0.7 ? idx.W : idx.C);
          plot3(bx, -7.0, dz * 0.5, idx.A);
        }
      } else {
        plot3(bx, -6.4, 0, idx.t); plot3(bx, -5.8, 0, idx.u);
      }
    }

    if (t >= 18 && t <= 28) {
      const px = (30 + boltShift) * cosY;
      const pz = -(30 + boltShift) * sinY;
      const py = -6.4 * cosP - pz * sinP;
      shine(Math.round(cx + px), Math.round(cy + py), Math.max(0, 2 - Math.abs(t - 23)), idx.W);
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
return handcrossbow_iso;
},
function(){
const compositebow_iso = (() => {
  // 合成弓　12fps・48コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "d", "g", "s", "B", "S", "W", "O", "G", "Y", "F", "M", "E", "R", "P"];
  const colors = {
    K: "#201729", d: "#2c2938", g: "#413e52", s: "#86869e", B: "#505478", S: "#788eb7", W: "#fffefb",
    O: "#d97a12", G: "#ffc523", Y: "#ffed76", F: "#fffbd0",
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
  const cosY = Math.cos(0.45), sinY = Math.sin(0.45);
  const cosP = Math.cos(0.28), sinP = Math.sin(0.28);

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
  function goldShade(l) {
    if (l > 0.68) return idx.F;
    if (l > 0.42) return idx.Y;
    if (l > 0.10) return idx.G;
    return idx.O;
  }
  function darkShade(l) {
    if (l > 0.45) return idx.s;
    if (l > 0.05) return idx.g;
    return idx.d;
  }
  function redShade(l) {
    if (l > 0.48) return idx.P;
    if (l > 0.12) return idx.R;
    if (l > -0.22) return idx.E;
    return idx.M;
  }
  function shine(px, py, rad, c) {
    for (let i = -rad; i <= rad; i++) { put(px + i, py, 90, c); put(px, py + i, 90, c); }
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const pull = 7.5 * pulse(t, 4, 18, 26, 42);

    // 1. Taut white bowstring drawn slightly back in 3D!
    const topTipX = -15.5, topTipY = -32.0;
    const botTipX = -15.5, botTipY = 32.0;
    const midX = -15.5 - pull;
    for (let i = 0; i <= 110; i++) {
      const s = i / 110;
      const py = topTipY + s * (botTipY - topTipY);
      const frac = Math.abs(s - 0.5) * 2;
      const px = midX + frac * (topTipX - midX);
      plot3(px, py, 0, idx.W);
      plot3(px - 0.8, py, -0.5, idx.S);
    }

    // 2. Double-recurved black & gold composite bow body!
    for (let i = 0; i <= 160; i++) {
      const s = i / 160;
      const u = (s - 0.5) * 2; // -1 (top) .. 1 (bottom)
      const au = Math.abs(u);
      // Iconic recurve profile: bows forward (+x), dips back at limb recurve, flares forward at tip!
      const px = au < 0.16
        ? 11.5 - au * 8.0
        : au < 0.72
          ? 10.2 - Math.pow((au - 0.16) / 0.56, 1.35) * 29.0
          : -18.8 + Math.sin(((au - 0.72) / 0.28) * Math.PI * 0.75) * 5.2;
      const py = u * 33.0;
      const isGrip = au < 0.16;
      const isGoldTrim = (au >= 0.16 && au < 0.24) || (au > 0.44 && au < 0.54) || au > 0.82;
      const rx = isGrip ? 3.5 : 2.9 - au * 0.7;
      const rz = isGrip ? 2.9 : 2.4 - au * 0.6;
      for (let j = 0; j < 20; j++) {
        const a = (j / 20) * Math.PI * 2;
        const c0 = Math.cos(a), s0 = Math.sin(a);
        const l = rotL(c0, 0, s0);
        let col;
        if (isGrip) {
          const rib = Math.sin(u * 40);
          col = rib < -0.65 ? idx.M : redShade(l);
        } else if (isGoldTrim) col = goldShade(l);
        else col = darkShade(l);
        plot3(px + c0 * rx, py, s0 * rz, col);
      }
    }

    if (t >= 10 && t <= 26) {
      const rx = topTipX * cosY, rz = -topTipX * sinY;
      const ry = topTipY * cosP - rz * sinP;
      shine(Math.round(cx + rx), Math.round(cy + ry), Math.max(0, 2 - Math.abs(t - 18)), idx.F);
    }
    if (t >= 20 && t <= 36) {
      const rx = botTipX * cosY, rz = -botTipX * sinY;
      const ry = botTipY * cosP - rz * sinP;
      shine(Math.round(cx + rx), Math.round(cy + ry), Math.max(0, 2 - Math.abs(t - 28)), idx.F);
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
return compositebow_iso;
},
function(){
const magestaff_iso = (() => {
  // 魔導士の杖　12fps・48コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "n", "u", "t", "f", "J", "O", "T", "G", "Y", "F", "a", "b", "c", "e", "i", "W"];
  const colors = {
    K: "#201729", n: "#5c3322", u: "#844b2b", t: "#b06e3c", f: "#d6995b",
    J: "#ad531d", O: "#d97a12", T: "#f79f2a", G: "#ffc523", Y: "#ffed76", F: "#fffbd0",
    a: "#233b7a", b: "#2c62bd", c: "#4498eb", e: "#7fd4ff", i: "#ccf3ff", W: "#fffefb"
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
  const ox = 20, oy = 63;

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
    if (l > 0.68) return idx.F;
    if (l > 0.42) return idx.Y;
    if (l > 0.14) return idx.G;
    if (l > -0.14) return idx.T;
    if (l > -0.38) return idx.O;
    return idx.J;
  }
  function woodShade(l) {
    if (l > 0.46) return idx.f;
    if (l > 0.12) return idx.t;
    if (l > -0.22) return idx.u;
    return idx.n;
  }
  function shine(cx, cy, rad, c) {
    for (let i = -rad; i <= rad; i++) { put(cx + i, cy, 90, c); put(cx, cy + i, 90, c); }
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const gp = t === 0 ? 0.6 : pulse(t, 4, 16, 22, 36);

    // 1. Long gnarled wooden staff shaft with gold ferrule butt & top socket collar
    for (let i = 0; i <= 112; i++) {
      const s = i / 112;
      const u = -8 + s * 58;
      const isButt = s < 0.09, isCollar = s > 0.88;
      const r = isButt ? 3.8 : isCollar ? 4.4 : 2.95 + Math.sin(s * 14) * 0.18;
      for (let j = 0; j < 24; j++) {
        const a = (j / 24) * Math.PI * 2;
        const c0 = Math.cos(a), s0 = Math.sin(a);
        const l = dotN(0, c0, s0);
        plot3(u, c0 * r, s0 * r, isButt || isCollar ? goldShade(l) : woodShade(l));
      }
    }

    // 2. Three curved golden 3D prongs cradling the floating blue crystal!
    const gemU = 61.5;
    for (let k = 0; k < 3; k++) {
      const phi = (k / 3) * Math.PI * 2 + 0.55;
      const cv = Math.cos(phi), cw = Math.sin(phi);
      for (let i = 0; i <= 42; i++) {
        const s = i / 42;
        const u = 48.0 + s * 17.0;
        const spread = 3.2 + Math.sin(s * Math.PI * 0.68) * 10.6 - Math.pow(s, 3.0) * 3.8;
        const r = 2.0 * (1 - s * 0.45);
        for (let j = 0; j < 14; j++) {
          const a = (j / 14) * Math.PI * 2;
          const c0 = Math.cos(a), s0 = Math.sin(a);
          plot3(u, cv * spread + c0 * r, cw * spread + s0 * r, goldShade(dotN(0.2, cv * 0.4 + c0 * 0.6, cw * 0.4 + s0 * 0.6)));
        }
      }
    }

    // 3. Large faceted glowing blue octahedron magic crystal hovering inside golden claws!
    const cR = 9.2;
    for (let du = -12; du <= 12; du += 0.65) {
      for (let dv = -9.5; dv <= 9.5; dv += 0.65) {
        for (let dw = -9.5; dw <= 9.5; dw += 0.65) {
          const d = Math.abs(du) / 11.2 + Math.abs(dv) / 8.8 + Math.abs(dw) / 8.8;
          if (d > 1.0 || d < 0.84) continue;
          const su = du >= 0 ? 1 : -1, sv = dv >= 0 ? 1 : -1, sw = dw >= 0 ? 1 : -1;
          const l = dotN(su * 0.55, sv * 0.58, sw * 0.60);
          let col;
          if (gp > 0.72 && l > 0.48) col = idx.W;
          else if (l > 0.44) col = idx.i;
          else if (l > 0.18) col = idx.e;
          else if (l > -0.12) col = idx.c;
          else if (l > -0.36) col = idx.b;
          else col = idx.a;
          plot3(gemU + du, dv, dw, col);
        }
      }
    }

    if (gp > 0.65) {
      shine(Math.round(ox + (gemU + 2) * U[0] + 4 * V[0]), Math.round(oy + (gemU + 2) * U[1] + 4 * V[1]), 2, idx.i);
    }
    // Single floating light mote drifting upward near crystal (matching 16bit t=12..36)
    if (t >= 12 && t <= 36) {
      const k = (t - 12) / 24;
      const mu = 61 + k * 9;
      const mv = 11 + Math.sin(k * 4) * 2.5;
      const mx = Math.round(ox + mu * U[0] + mv * V[0]);
      const my = Math.round(oy + mu * U[1] + mv * V[1]);
      if (k < 0.78) put(mx, my, 90, k > 0.4 ? idx.i : idx.e);
      if (k > 0.25 && k < 0.55) shine(mx, my, 1, idx.W);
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
return magestaff_iso;
},
function(){
const magicwand_iso = (() => {
  // 魔法のワンド　12fps・44コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "d", "g", "m", "J", "O", "T", "G", "Y", "F", "k", "y", "W"];
  const colors = {
    K: "#201729", d: "#2c2938", g: "#413e52", m: "#5f5d74",
    J: "#ad531d", O: "#d97a12", T: "#f79f2a", G: "#ffc523", Y: "#ffed76", F: "#fffbd0",
    k: "#ff52a8", y: "#ffa6d4", W: "#fffefb"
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
  function goldShade(l) {
    if (l > 0.68) return idx.F;
    if (l > 0.42) return idx.Y;
    if (l > 0.12) return idx.G;
    if (l > -0.18) return idx.T;
    if (l > -0.40) return idx.O;
    return idx.J;
  }
  function shine(cx, cy, rad, c) {
    for (let i = -rad; i <= rad; i++) { put(cx + i, cy, 90, c); put(cx, cy + i, 90, c); }
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % 44) + 44) % 44;
    const ang = 0.06 * Math.sin((t / 44) * Math.PI * 2);
    const [bU, bV] = basis([0.70, -0.70, 0.14], [-0.63, -0.60, -0.34]);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const U = [bU[0] * ca - bU[1] * sa, bU[0] * sa + bU[1] * ca, bU[2]];
    const V = [bV[0] * ca - bV[1] * sa, bV[0] * sa + bV[1] * ca, bV[2]];
    let W = norm(cross(V, U));
    if (W[2] < 0) W = [-W[0], -W[1], -W[2]];
    const pivX = 22, pivY = 60;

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

    // 1. Slender ebony wand shaft with gold base cap & ferrule ring
    for (let i = 0; i <= 96; i++) {
      const s = i / 96;
      const u = -10 + s * 54;
      const isCap = s < 0.10 || s > 0.90;
      const r = isCap ? 3.5 : 2.6 - s * 0.35;
      for (let j = 0; j < 20; j++) {
        const a = (j / 20) * Math.PI * 2;
        const c0 = Math.cos(a), s0 = Math.sin(a);
        const l = dotN(0, c0, s0);
        plot3(u, c0 * r, s0 * r, isCap ? goldShade(l) : l > 0.35 ? idx.m : l > -0.15 ? idx.g : idx.d);
      }
    }

    // 2. Thick faceted 3D golden five-pointed star emblem at tip (u = 52)
    const starU = 52.5, outerR = 14.5, innerR = 6.2;
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const r = i % 2 === 0 ? outerR : innerR;
      pts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    // Draw chunky raised pyramidal star facets (front + back)
    const pGlow = 0.5 + 0.5 * Math.cos(t * 2 * Math.PI / 44);
    for (let i = 0; i < 10; i++) {
      const [au, av] = pts[i];
      const [bu, bv] = pts[(i + 1) % 10];
      const l = dotN((au + bu) * 0.04, (av + bv) * 0.04, 0.85);
      for (let r = 0; r <= 1.0; r += 0.045) {
        for (let k = 0; k <= 1.0; k += 0.06) {
          const pu = starU + (au + (bu - au) * k) * r;
          const pv = (av + (bv - av) * k) * r;
          const pw = 4.6 * (1 - r * 0.72);
          const col = r < 0.22 && pGlow > 0.55 ? idx.W : goldShade(l + (i < 5 ? 0.12 : -0.18));
          plot3(pu, pv, pw, col);
          plot3(pu, pv, -pw, idx.J);
        }
      }
    }

    // Pale pink opaque magic sparkle aura around star tip (visible at f0!)
    const colP = pGlow > 0.65 ? idx.y : idx.k;
    shine(Math.round(pivX + 41 * U[0] + 15 * V[0]), Math.round(pivY + 41 * U[1] + 15 * V[1]), pGlow > 0.6 ? 2 : 1, colP);
    shine(Math.round(pivX + 66 * U[0] + 6 * V[0]), Math.round(pivY + 66 * U[1] + 6 * V[1]), 1, pGlow > 0.4 ? idx.y : idx.k);
    shine(Math.round(pivX + 55 * U[0] - 15 * V[0]), Math.round(pivY + 55 * U[1] - 15 * V[1]), 1, colP);
    if (pGlow > 0.5) {
      shine(Math.round(pivX + starU * U[0]), Math.round(pivY + starU * U[1]), pGlow > 0.8 ? 2 : 1, idx.W);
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
return magicwand_iso;
},
function(){
const grimoire_iso = (() => {
  // 魔法書　12fps・48コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "M", "E", "R", "J", "O", "G", "Y", "F", "W"];
  const colors = {
    K: "#201729", M: "#7a1536", E: "#bd1734", R: "#f33743",
    J: "#ad531d", O: "#d97a12", G: "#ffc523", Y: "#ffed76", F: "#fffbd0", W: "#fffefb"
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

  function put(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const p = yi * size + xi;
    if (z >= zbuf[p]) { zbuf[p] = z; ink[p] = c; }
  }
  function shine(cx, cy, rad, c) {
    for (let i = -rad; i <= rad; i++) { put(cx + i, cy, 90, c); put(cx, cy + i, 90, c); }
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const bob = Math.round(Math.sin((t / 48) * Math.PI * 2) * 2.0);
    const gp = 0.5 + 0.5 * Math.sin(t * 2 * Math.PI / 48);
    // True 2:1 isometric projection of a thick heavy floating grimoire tome!
    const ox = 41, oy = 42 + bob;
    function iso(u, v, w) {
      // u: left-to-right across cover (-21..21), v: bottom-to-top (-24..24), w: thickness up (-8..8)
      return [Math.round(ox + (u - v) * 0.72), Math.round(oy + (u + v) * 0.36 - w), (u + v) * 0.5 + w * 0.2];
    }

    const hw = 21.5, hh = 25.0, ht = 8.0;
    // 1. Top crimson leather cover (w = ht) with gold magic circle & corner brackets!
    for (let u = -hw; u <= hw; u += 0.7) {
      for (let v = -hh; v <= hh; v += 0.7) {
        const edge = Math.abs(u) > hw - 2.2 || Math.abs(v) > hh - 2.2;
        const corner = Math.abs(u) > hw - 7.5 && Math.abs(v) > hh - 7.5;
        const r = Math.hypot(u, v);
        const onOuter = Math.abs(r - 13.5) < 1.3;
        const onInner = Math.abs(r - 6.0) < 1.0;
        const ang = Math.atan2(v, u);
        // Star/triangle glyph inside circle
        const tri = r < 13.5 && r > 5.0 && (
          Math.abs(Math.cos(ang * 1.5)) < 0.14 ||
          Math.abs(Math.sin(ang * 3.0)) > 0.96
        );
        const isGold = corner || onOuter || onInner || tri;
        let col;
        if (edge) col = corner ? (u < 0 ? idx.Y : idx.G) : (u < 0 ? idx.R : idx.E);
        else if (isGold) {
          col = (onOuter || onInner || tri) && gp > 0.75 ? idx.W : (onOuter || onInner || tri) && gp > 0.45 ? idx.F : u < 0 ? idx.Y : idx.G;
        } else {
          col = (u + v < -12) ? idx.R : (u + v < 14) ? idx.E : idx.M;
        }
        const [sx, sy, sz] = iso(u, v, ht);
        put(sx, sy, sz, col);
      }
    }

    // 2. Rounded thick leather spine on upper-left edge (u = -hw)
    for (let v = -hh; v <= hh; v += 0.75) {
      const band = Math.abs(v) < 2.2 || Math.abs(Math.abs(v) - 14) < 2.0;
      for (let w = -ht; w <= ht; w += 0.7) {
        const bulge = Math.sqrt(Math.max(0, 1 - (w / ht) ** 2)) * 2.5;
        const [sx, sy, sz] = iso(-hw - bulge, v, w);
        put(sx, sy, sz, band ? (w > 2 ? idx.Y : idx.G) : (w > 2 ? idx.R : w > -3 ? idx.E : idx.M));
      }
    }

    // 3. Thick parchment page block recessed on front-right edge (u = +hw - 1.5) & lower-left edge (v = +hh - 1.5)
    for (let v = -hh + 1.5; v <= hh - 1.5; v += 0.75) {
      for (let w = -ht + 1.6; w <= ht - 1.6; w += 0.7) {
        const line = ((w + ht) | 0) % 2 === 0;
        const [sx, sy, sz] = iso(hw - 1.2, v, w);
        put(sx, sy, sz, line ? idx.F : idx.Y);
      }
    }
    for (let u = -hw; u <= hw - 1.2; u += 0.75) {
      for (let w = -ht + 1.6; w <= ht - 1.6; w += 0.7) {
        const line = ((w + ht) | 0) % 2 === 0;
        const [sx, sy, sz] = iso(u, hh - 1.2, w);
        put(sx, sy, sz, line ? idx.Y : idx.G);
      }
    }
    // Lower bottom cover overhang rim (w = -ht)
    for (let u = -hw; u <= hw; u += 0.75) {
      const [sx, sy, sz] = iso(u, hh, -ht + 0.6); put(sx, sy, sz, idx.M);
      const [s2, sy2, sz2] = iso(u, hh, -ht - 0.6); put(s2, sy2, sz2, idx.M);
    }
    for (let v = -hh; v <= hh; v += 0.75) {
      const [sx, sy, sz] = iso(hw, v, -ht + 0.6); put(sx, sy, sz, idx.M);
      const [s2, sy2, sz2] = iso(hw, v, -ht - 0.6); put(s2, sy2, sz2, idx.M);
    }

    // 4. Chunky gold metal clasp strap wrapping front edge!
    for (let v = -4.2; v <= 4.2; v += 0.7) {
      for (let w = -ht; w <= ht + 0.8; w += 0.7) {
        const [sx, sy, sz] = iso(hw + 0.4, v, w);
        put(sx, sy, sz, w > 3 ? idx.F : w > -2 ? idx.G : idx.O);
      }
      for (let u = hw - 5.5; u <= hw + 0.4; u += 0.7) {
        const [sx, sy, sz] = iso(u, v, ht + 0.7);
        put(sx, sy, sz, Math.abs(v) > 3.2 || u < hw - 4.8 ? idx.O : idx.Y);
      }
    }

    // Pulsing sparkle at center of magic circle
    if (gp > 0.35) {
      const [gx, gy] = iso(0, 0, ht + 1);
      shine(gx, gy, gp > 0.78 ? 3 : 2, gp > 0.8 ? idx.W : idx.F);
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
return grimoire_iso;
},
function(){
const magicorb_iso = (() => {
  // 魔導オーブ　12fps・48コマ（アイソメトリック）
  const size = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const keys = ["", "K", "p", "v", "h", "l", "x", "J", "O", "T", "G", "Y", "F", "W"];
  const colors = {
    K: "#201729", p: "#32194f", v: "#5a2896", h: "#8b43d6", l: "#c47dff", x: "#f0d4ff",
    J: "#ad531d", O: "#d97a12", T: "#f79f2a", G: "#ffc523", Y: "#ffed76", F: "#fffbd0", W: "#fffefb"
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

  function put(x, y, z, c) {
    const xi = x | 0, yi = y | 0;
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const p = yi * size + xi;
    if (z >= zbuf[p]) { zbuf[p] = z; ink[p] = c; }
  }
  function goldShade(l) {
    if (l > 0.68) return idx.F;
    if (l > 0.42) return idx.Y;
    if (l > 0.14) return idx.G;
    if (l > -0.14) return idx.T;
    if (l > -0.38) return idx.O;
    return idx.J;
  }
  function shine(px, py, rad, c) {
    for (let i = -rad; i <= rad; i++) { put(px + i, py, 90, c); put(px, py + i, 90, c); }
  }

  function drawRing(tiltX, tiltZ, R, rTube, spin, studs) {
    const cX = Math.cos(tiltX), sX = Math.sin(tiltX);
    const cZ = Math.cos(tiltZ), sZ = Math.sin(tiltZ);
    for (let i = 0; i < 120; i++) {
      const a = (i / 120) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let j = 0; j < 14; j++) {
        const b = (j / 14) * Math.PI * 2;
        const cb = Math.cos(b), sb = Math.sin(b);
        const rr = R + cb * rTube;
        let x = ca * rr, y = sb * rTube, z = sa * rr;
        let nx = ca * cb, ny = sb, nz = sa * cb;
        // Tilt around X then Z
        let y1 = y * cX - z * sX, z1 = y * sX + z * cX;
        let ny1 = ny * cX - nz * sX, nz1 = ny * sX + nz * cX;
        let x2 = x * cZ - y1 * sZ, y2 = x * sZ + y1 * cZ;
        let nx2 = nx * cZ - ny1 * sZ, ny2 = nx * sZ + ny1 * cZ;
        const l = nx2 * L[0] + ny2 * L[1] + nz1 * L[2];
        put(Math.round(cx + x2), Math.round(cy + y2), z1, goldShade(l));
      }
    }
    if (studs) {
      for (let k = 0; k < 4; k++) {
        const a = k * Math.PI * 0.5 + spin * 0.1;
        const x = Math.cos(a) * (R + 2.4), y = 0, z = Math.sin(a) * (R + 2.4);
        const y1 = y * cX - z * sX, z1 = y * sX + z * cX;
        const x2 = x * cZ - y1 * sZ, y2 = x * sZ + y1 * cZ;
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (dx * dx + dy * dy <= 4.2) put(Math.round(cx + x2 + dx), Math.round(cy + y2 + dy), z1 + 1.5, dx + dy < 0 ? idx.F : idx.G);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    ink.fill(0); zbuf.fill(-1e9); data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const bob = Math.sin(t * Math.PI / 24) * 1.8;
    const baseA = t * 2 * Math.PI / 48;

    // 1. Two tilted interlocking 3D golden filigree armillary rings
    drawRing(0.45, -0.35, 29.0, 2.5, baseA, true);
    drawRing(1.05, 0.85, 24.5, 2.0, -baseA, false);

    // 2. Central glowing purple 3D crystal orb floating inside rings
    const orbR = 16.5;
    for (let dy = -orbR; dy <= orbR; dy += 0.65) {
      for (let dx = -orbR; dx <= orbR; dx += 0.65) {
        const d2 = dx * dx + dy * dy;
        if (d2 > orbR * orbR) continue;
        const dz = Math.sqrt(orbR * orbR - d2);
        const r = Math.sqrt(d2);
        const ang = Math.atan2(dy, dx);
        // Swirling pale luminous vortex inside sphere
        const sw = Math.sin(ang * 2 + r * 0.42 - baseA);
        const spec = Math.hypot(dx + 5.8, dy + 5.8) < 4.4;
        const spec2 = Math.hypot(dx + 6.5, dy + 6.5) < 2.2;
        const l = (dx * L[0] + dy * L[1] + dz * L[2]) / orbR;
        let col;
        if (spec2) col = idx.W;
        else if (spec) col = idx.x;
        else if (sw > 0.68 && r < 12.5) col = r < 5.5 ? idx.W : idx.x;
        else if (sw > 0.28 && r < 13.5) col = idx.l;
        else if (l > 0.35) col = idx.h;
        else if (l > -0.15) col = idx.v;
        else col = idx.p;
        put(Math.round(cx + dx), Math.round(cy + bob + dy), dz, col);
      }
    }

    if (t >= 18 && t <= 28) shine(Math.round(cx - 6), Math.round(cy + bob - 6), 2, idx.W);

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
return magicorb_iso;
}
]);
