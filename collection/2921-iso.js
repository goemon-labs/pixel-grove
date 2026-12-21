window.pixelBatch("2921-iso",[
function(){
const doubledecker_iso = (() => {
  // 二階建てバス　12fps・48コマ（アイソメトリック）
  const pal = {
    K: "#1c101a", r: "#861622", R: "#ce242c", O: "#f44844", P: "#ff9484",
    A: "#f6f0e0", d: "#263452", c: "#52a2e0", e: "#baeaff",
    T: "#262a36", M: "#a4b2c8", Y: "#fff08e"
  };
  const N = 82, P = 48, NN = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const col = new Uint8Array(NN), pid = new Uint8Array(NN), noInk = new Uint8Array(NN);
  const zbf = new Float32Array(NN);
  const pKeys = Object.keys(pal), pMap = {}, pal32 = new Uint32Array(pKeys.length + 1);
  for (let i = 0; i < pKeys.length; i++) {
    const k = pKeys[i]; pMap[k] = i + 1;
    const n = parseInt(pal[k].slice(1), 16);
    pal32[i + 1] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const INK = pMap.K;
  const S = 0.90, CX = 41, CY = 56;
  const LX = -0.42, LY = 0.36, LZ = 0.83;
  function shade(ramp, nd) {
    const v = (nd + 0.56) / 1.42;
    return ramp[v <= 0 ? 0 : v >= 1 ? ramp.length - 1 : Math.floor(v * ramp.length)];
  }
  function clear() { col.fill(0); pid.fill(0); noInk.fill(0); zbf.fill(-1e9); data.fill(0); }
  function put(x, y, t, c, part) {
    if (x < 1 || x >= N - 1 || y < 1 || y >= N - 1) return;
    const i = y * N + x; if (t <= zbf[i]) return;
    const ci = typeof c === "number" ? c : pMap[c]; if (!ci) return;
    zbf[i] = t; col[i] = ci; pid[i] = part;
  }
  function put3(x, y, z, c, part) {
    put(Math.round(CX + (x - y) * S), Math.round(CY + (x + y) * 0.5 * S - z * S), z + 0.35, c, part);
  }
  function projBounds(x0, y0, z0, x1, y1, z1, pad = 2) {
    let mnX = 1e9, mxX = -1e9, mnY = 1e9, mxY = -1e9;
    const xs = [x0, x1], ys = [y0, y1], zs = [z0, z1];
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++) {
      const sx = CX + (xs[a] - ys[b]) * S, sy = CY + (xs[a] + ys[b]) * 0.5 * S - zs[c] * S;
      if (sx < mnX) mnX = sx; if (sx > mxX) mxX = sx; if (sy < mnY) mnY = sy; if (sy > mxY) mxY = sy;
    }
    return [Math.max(1, Math.floor(mnX - pad)), Math.min(N - 2, Math.ceil(mxX + pad)),
            Math.max(1, Math.floor(mnY - pad)), Math.min(N - 2, Math.ceil(mxY + pad))];
  }
  function ray(px, py) { const u = (px - CX) / S, v = (py - CY) / S; return [v + 0.5 * u, v - 0.5 * u]; }
  function box(mx, my, mz, hx, hy, hz, ramp, part, opt) {
    const fn = opt && opt.fn;
    const bb = projBounds(mx - hx, my - hy, mz - hz, mx + hx, my + hy, mz + hz);
    for (let py = bb[2]; py <= bb[3]; py++) for (let px = bb[0]; px <= bb[1]; px++) {
      const [rx, ry] = ray(px, py), ox = rx - mx, oy = ry - my, oz = -mz;
      let t0 = -1e9, t1 = 1e9, nx = 0, ny = 0, nz = 0, hf = 0;
      let a = -hx - ox, b = hx - ox;
      if (a > t0) t0 = a; if (b < t1) { t1 = b; nx = 1; ny = 0; nz = 0; hf = 1; }
      a = -hy - oy; b = hy - oy;
      if (a > t0) t0 = a; if (b < t1) { t1 = b; nx = 0; ny = 1; nz = 0; hf = 2; }
      a = -hz - oz; b = hz - oz;
      if (a > t0) t0 = a; if (b < t1) { t1 = b; nx = 0; ny = 0; nz = 1; hf = 3; }
      if (t0 > t1 || t1 <= zbf[py * N + px]) continue;
      const c = fn ? fn(ox + t1, oy + t1, oz + t1, nx, ny, nz, nx * LX + ny * LY + nz * LZ, hf) : shade(ramp, nx * LX + ny * LY + nz * LZ);
      if (c !== null) put(px, py, t1, c, part);
    }
  }
  function drawWheel(wx, wy, wz, spin, part) {
    const rad = 5.4, hw = 2.0;
    for (let dy = -hw; dy <= hw; dy += 1.0) {
      for (let a = 0; a < 36; a++) {
        const ang = (a / 36) * Math.PI * 2;
        put3(wx + Math.cos(ang) * rad, wy + dy, wz + Math.sin(ang) * rad, Math.sin((ang - spin) * 6) > 0.3 ? "M" : "T", part);
      }
    }
    const fy = wy > 0 ? wy + hw : wy - hw;
    for (let dz = -rad + 0.5; dz <= rad - 0.5; dz += 0.9) for (let dx = -rad + 0.5; dx <= rad - 0.5; dx += 0.9) {
      const d = Math.hypot(dx, dz); if (d > rad - 0.5) continue;
      const ang = Math.atan2(dz, dx) - spin;
      put3(wx + dx, fy, wz + dz, d > rad * 0.56 ? "T" : Math.cos(ang * 4) > 0.2 ? "A" : "M", part);
    }
  }
  function flush(gap = 3.2) {
    for (let y = 0; y < N; y++) {
      const row = y * N;
      for (let x = 0; x < N; x++) {
        const i = row + x, c = col[i];
        if (!c) {
          if ((x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) || (y > 0 && col[i - N]) || (y < N - 1 && col[i + N])) data[i] = pal32[INK];
        } else {
          let dc = c;
          if (pid[i] > 0) {
            const z0 = zbf[i];
            if ((x > 0 && col[i - 1] && pid[i - 1] && pid[i - 1] !== pid[i] && zbf[i - 1] - z0 > gap) ||
                (x < N - 1 && col[i + 1] && pid[i + 1] && pid[i + 1] !== pid[i] && zbf[i + 1] - z0 > gap) ||
                (y > 0 && col[i - N] && pid[i - N] && pid[i - N] !== pid[i] && zbf[i - N] - z0 > gap) ||
                (y < N - 1 && col[i + N] && pid[i + N] && pid[i + N] !== pid[i] && zbf[i + N] - z0 > gap)) dc = INK;
          }
          data[i] = pal32[dc];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    clear();
    const t = ((frame % P) + P) % P;
    const ph = t * Math.PI * 2 / P;
    const bounce = Math.sin(ph * 4) * 1.1;
    const spin = ph * 4;
    const redR = ["r", "R", "O", "P"];

    // 4 rotating spoked black tires (2 far, 2 near)
    for (let i = 0; i < 2; i++) {
      const wx = i === 0 ? -12.5 : 13.5;
      drawWheel(wx, -9.8, 0.2, spin, 2 + i);
      drawWheel(wx, 9.8, 0.2, spin, 4 + i);
    }

    // Tall bright red double-decker bus body facing +X (no text!)
    const bz = 18.5 + bounce;
    box(0, 0, bz, 22.0, 9.6, 15.8, redR, 12, {
      fn: (lx, ly, lz, nx, ny, nz, nd, hf) => {
        if (hf === 3) {
          if (Math.abs(ly) > 7.8 || Math.abs(lx) > 20.0) return "O";
          return "P";
        }
        if (hf === 2) {
          // Cream dividing belt between decks
          if (lz > -0.8 && lz < 1.2) return "A";
          // Upper deck row of 5 blue glass panes
          if (lz > 3.8 && lz < 11.4) {
            const p = ((lx + 21.0) % 8.4);
            if (lx > -19.5 && lx < 20.0 && p > 1.2 && p < 7.2) {
              if (lz > 9.4 && p < 3.4) return "e";
              return lz < 5.6 ? "d" : "c";
            }
          }
          // Lower deck open rear entrance bay on left (-X) with silver grab pole
          if (lx > -20.5 && lx < -13.0 && lz > -15.0 && lz < -2.4) {
            return Math.abs(lx + 16.5) < 0.7 ? "M" : "d";
          }
          // Lower deck passenger glass panes
          if (lz > -10.5 && lz < -3.4 && lx > -11.0 && lx < 20.0) {
            const p = ((lx + 12.0) % 8.0);
            if (p > 1.1 && p < 6.8) {
              if (lz > -5.2 && p < 3.2) return "e";
              return lz < -8.6 ? "d" : "c";
            }
          }
          return lz < -13.0 ? "r" : "R";
        }
        if (hf === 1) {
          if (lz > -0.8 && lz < 1.2) return "A";
          // Upper front glass
          if (lz > 3.8 && lz < 11.2 && Math.abs(ly) < 7.2) return ly < -2 ? "e" : lz < 5.8 ? "d" : "c";
          // Lower cab glass
          if (lz > -10.2 && lz < -3.4 && Math.abs(ly) < 7.2) return ly < -2 ? "e" : lz < -8.2 ? "d" : "c";
          // Radiator grille, chrome bumper & twin yellow headlights
          if (lz < -11.5 && lz > -14.8 && Math.abs(ly) < 3.2) return "M";
          if (lz < -11.8 && lz > -14.2 && Math.abs(ly) > 4.6 && Math.abs(ly) < 7.6) return "Y";
          if (lz < -14.6) return "M";
          return "r";
        }
        return shade(redR, nd);
      }
    });

    // Slight rounded roof cap
    box(0, 0, bz + 16.4, 21.0, 8.6, 1.0, ["O", "P"], 15);

    flush(3.2);
    return canvas;
  };
})();
return doubledecker_iso;
},
function(){
const limousine_iso = (() => {
  // リムジン　12fps・48コマ（アイソメトリック）
  const pal = {
    K: "#10101a", d: "#1c1e2c", D: "#2e3448", B: "#4e5872", M: "#7e8caa",
    S: "#c0cee8", W: "#f4f8ff", T: "#20222e", Y: "#fff098", R: "#dc3a3e"
  };
  const N = 82, P = 48, NN = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const col = new Uint8Array(NN), pid = new Uint8Array(NN), noInk = new Uint8Array(NN);
  const zbf = new Float32Array(NN);
  const pKeys = Object.keys(pal), pMap = {}, pal32 = new Uint32Array(pKeys.length + 1);
  for (let i = 0; i < pKeys.length; i++) {
    const k = pKeys[i]; pMap[k] = i + 1;
    const n = parseInt(pal[k].slice(1), 16);
    pal32[i + 1] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const INK = pMap.K;
  const S = 0.88, CX = 41, CY = 46;
  const LX = -0.42, LY = 0.36, LZ = 0.83;
  function shade(ramp, nd) {
    const v = (nd + 0.56) / 1.42;
    return ramp[v <= 0 ? 0 : v >= 1 ? ramp.length - 1 : Math.floor(v * ramp.length)];
  }
  function clear() { col.fill(0); pid.fill(0); noInk.fill(0); zbf.fill(-1e9); data.fill(0); }
  function put(x, y, t, c, part) {
    if (x < 1 || x >= N - 1 || y < 1 || y >= N - 1) return;
    const i = y * N + x; if (t <= zbf[i]) return;
    const ci = typeof c === "number" ? c : pMap[c]; if (!ci) return;
    zbf[i] = t; col[i] = ci; pid[i] = part;
  }
  function put3(x, y, z, c, part) {
    put(Math.round(CX + (x - y) * S), Math.round(CY + (x + y) * 0.5 * S - z * S), z + 0.35, c, part);
  }
  function projBounds(x0, y0, z0, x1, y1, z1, pad = 2) {
    let mnX = 1e9, mxX = -1e9, mnY = 1e9, mxY = -1e9;
    const xs = [x0, x1], ys = [y0, y1], zs = [z0, z1];
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++) {
      const sx = CX + (xs[a] - ys[b]) * S, sy = CY + (xs[a] + ys[b]) * 0.5 * S - zs[c] * S;
      if (sx < mnX) mnX = sx; if (sx > mxX) mxX = sx; if (sy < mnY) mnY = sy; if (sy > mxY) mxY = sy;
    }
    return [Math.max(1, Math.floor(mnX - pad)), Math.min(N - 2, Math.ceil(mxX + pad)),
            Math.max(1, Math.floor(mnY - pad)), Math.min(N - 2, Math.ceil(mxY + pad))];
  }
  function ray(px, py) { const u = (px - CX) / S, v = (py - CY) / S; return [v + 0.5 * u, v - 0.5 * u]; }
  function box(mx, my, mz, hx, hy, hz, ramp, part, opt) {
    const fn = opt && opt.fn;
    const bb = projBounds(mx - hx, my - hy, mz - hz, mx + hx, my + hy, mz + hz);
    for (let py = bb[2]; py <= bb[3]; py++) for (let px = bb[0]; px <= bb[1]; px++) {
      const [rx, ry] = ray(px, py), ox = rx - mx, oy = ry - my, oz = -mz;
      let t0 = -1e9, t1 = 1e9, nx = 0, ny = 0, nz = 0, hf = 0;
      let a = -hx - ox, b = hx - ox;
      if (a > t0) t0 = a; if (b < t1) { t1 = b; nx = 1; ny = 0; nz = 0; hf = 1; }
      a = -hy - oy; b = hy - oy;
      if (a > t0) t0 = a; if (b < t1) { t1 = b; nx = 0; ny = 1; nz = 0; hf = 2; }
      a = -hz - oz; b = hz - oz;
      if (a > t0) t0 = a; if (b < t1) { t1 = b; nx = 0; ny = 0; nz = 1; hf = 3; }
      if (t0 > t1 || t1 <= zbf[py * N + px]) continue;
      const c = fn ? fn(ox + t1, oy + t1, oz + t1, nx, ny, nz, nx * LX + ny * LY + nz * LZ, hf) : shade(ramp, nx * LX + ny * LY + nz * LZ);
      if (c !== null) put(px, py, t1, c, part);
    }
  }
  function drawWheel(wx, wy, wz, spin, part) {
    const rad = 5.0, hw = 1.9;
    for (let dy = -hw; dy <= hw; dy += 1.0) for (let a = 0; a < 36; a++) {
      const ang = (a / 36) * Math.PI * 2;
      put3(wx + Math.cos(ang) * rad, wy + dy, wz + Math.sin(ang) * rad, "T", part);
    }
    const fy = wy > 0 ? wy + hw : wy - hw;
    for (let dz = -rad + 0.5; dz <= rad - 0.5; dz += 0.85) for (let dx = -rad + 0.5; dx <= rad - 0.5; dx += 0.85) {
      const d = Math.hypot(dx, dz); if (d > rad - 0.5) continue;
      const ang = Math.atan2(dz, dx) - spin;
      put3(wx + dx, fy, wz + dz, d > rad * 0.58 ? "T" : d < 1.2 ? "D" : Math.cos(ang * 5) > 0.2 ? "W" : "S", part);
    }
  }
  function flush(gap = 3.2) {
    for (let y = 0; y < N; y++) {
      const row = y * N;
      for (let x = 0; x < N; x++) {
        const i = row + x, c = col[i];
        if (!c) {
          if ((x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) || (y > 0 && col[i - N]) || (y < N - 1 && col[i + N])) data[i] = pal32[INK];
        } else {
          let dc = c;
          if (pid[i] > 0) {
            const z0 = zbf[i];
            if ((x > 0 && col[i - 1] && pid[i - 1] && pid[i - 1] !== pid[i] && zbf[i - 1] - z0 > gap) ||
                (x < N - 1 && col[i + 1] && pid[i + 1] && pid[i + 1] !== pid[i] && zbf[i + 1] - z0 > gap) ||
                (y > 0 && col[i - N] && pid[i - N] && pid[i - N] !== pid[i] && zbf[i - N] - z0 > gap) ||
                (y < N - 1 && col[i + N] && pid[i + N] && pid[i + N] !== pid[i] && zbf[i + N] - z0 > gap)) dc = INK;
          }
          data[i] = pal32[dc];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    clear();
    const t = ((frame % P) + P) % P;
    const ph = t * Math.PI * 2 / P;
    const spin = ph * 4;
    const shineX = 36 - (t * 1.6) % 72;

    // Stretched silver alloy wheels far apart
    for (let i = 0; i < 2; i++) {
      const wx = i === 0 ? -21.0 : 21.0;
      drawWheel(wx, -9.2, -3.5, spin, 2 + i);
      drawWheel(wx, 9.2, -3.5, spin, 4 + i);
    }

    // Extremely long glossy jet-black lower limousine chassis facing +X
    box(0, 0, 1.8, 30.5, 9.2, 4.4, ["d", "D", "B"], 10, {
      fn: (lx, ly, lz, nx, ny, nz, nd, hf) => {
        const dist = Math.abs(lx + lz * 0.8 - shineX);
        if (hf === 3) return dist < 3.0 ? "W" : dist < 5.5 ? "S" : "D";
        if (hf === 2) {
          if (lz > -0.2 && lz < 1.1) return dist < 4 ? "W" : "S";
          if (lz <= -0.2 && lz > -1.0) return "M";
          if (lz < -3.0) return Math.abs(lx) > 26 ? "S" : "d";
          if (lx < -28.0 && lz > 0.4) return "R";
          if (dist < 2.6) return "W";
          return "D";
        }
        if (hf === 1) {
          if (lz > -0.2 && lz < 1.6 && Math.abs(ly) > 4.8 && Math.abs(ly) < 7.8) return "Y";
          if (lz < -2.6) return "S";
          if (Math.abs(ly) < 3.6 && lz > -1.4 && lz < 1.8) return "M";
          return "d";
        }
        return shade(["d", "D", "B"], nd);
      }
    });

    // Long stretched dark greenhouse passenger cabin
    box(-4.0, 0, 9.0, 20.5, 8.2, 3.4, ["d", "D", "B"], 15, {
      fn: (lx, ly, lz, nx, ny, nz, nd, hf) => {
        const dist = Math.abs(lx + lz * 0.8 - shineX);
        if (hf === 3) return dist < 3.2 ? "W" : dist < 5.5 ? "S" : "D";
        if (hf === 2) {
          if (Math.abs(lz) < 2.2) {
            if (Math.abs(lx + 10) < 0.7 || Math.abs(lx - 1) < 0.7 || Math.abs(lx - 12) < 0.7) return "d";
            return dist < 4.5 ? "S" : "B";
          }
          return dist < 3.0 ? "W" : "D";
        }
        if (hf === 1) {
          if (Math.abs(lz) < 2.2 && Math.abs(ly) < 6.8) return dist < 5.0 ? "S" : "B";
          return "d";
        }
        return "D";
      }
    });

    flush(3.2);
    return canvas;
  };
})();
return limousine_iso;
},
function(){
const sidecar_iso = (() => {
  // サイドカー付きバイク　12fps・48コマ（アイソメトリック）
  const pal = {
    K: "#141618", d: "#163626", G: "#245638", g: "#448656", L: "#8abc8a",
    H: "#764424", J: "#ac6c3e", T: "#2a2e38", M: "#8894a8", S: "#d6e2f2",
    c: "#7acef6", Y: "#ffe876"
  };
  const N = 82, P = 48, NN = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const col = new Uint8Array(NN), pid = new Uint8Array(NN), noInk = new Uint8Array(NN), outC = new Uint8Array(NN);
  const zbf = new Float32Array(NN);
  const pKeys = Object.keys(pal), pMap = {}, pal32 = new Uint32Array(pKeys.length + 1);
  for (let i = 0; i < pKeys.length; i++) {
    const k = pKeys[i]; pMap[k] = i + 1;
    const n = parseInt(pal[k].slice(1), 16);
    pal32[i + 1] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const INK = pMap.K;
  const S = 0.96, CX = 41, CY = 46;
  const LX = -0.42, LY = 0.36, LZ = 0.83;
  function shade(ramp, nd) {
    const v = (nd + 0.56) / 1.42;
    return ramp[v <= 0 ? 0 : v >= 1 ? ramp.length - 1 : Math.floor(v * ramp.length)];
  }
  function clear() { col.fill(0); pid.fill(0); noInk.fill(0); outC.fill(0); zbf.fill(-1e9); data.fill(0); }
  function put3(x, y, z, c, part, nk = 0, oc = 0) {
    const px = Math.round(CX + (x - y) * S), py = Math.round(CY + (x + y) * 0.5 * S - z * S);
    if (px < 1 || px >= N - 1 || py < 1 || py >= N - 1) return;
    const i = py * N + px; if (z <= zbf[i]) return;
    zbf[i] = z; col[i] = pMap[c]; pid[i] = part; noInk[i] = nk; outC[i] = oc || INK;
  }
  function seg(a, b, r, c, part) {
    const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 2.0));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u, z = a[2] + (b[2] - a[2]) * u;
      for (let dz = -r; dz <= r; dz += 0.7) for (let dy = -r; dy <= r; dy += 0.7) {
        if (dy * dy + dz * dz <= r * r + 0.1) put3(x, y + dy, z + dz, c, part);
      }
    }
  }
  function drawWheel(wx, wy, wz, rad, spin, part) {
    for (let dy = -1.4; dy <= 1.4; dy += 0.9) for (let a = 0; a < 44; a++) {
      const ang = (a / 44) * Math.PI * 2;
      put3(wx + Math.cos(ang) * rad, wy + dy, wz + Math.sin(ang) * rad, "T", part);
    }
    const fy = wy > 0 ? wy + 1.4 : wy - 1.4;
    for (let dz = -rad + 0.6; dz <= rad - 0.6; dz += 0.85) for (let dx = -rad + 0.6; dx <= rad - 0.6; dx += 0.85) {
      const d = Math.hypot(dx, dz); if (d > rad - 0.6) continue;
      const ang = Math.atan2(dz, dx) - spin;
      put3(wx + dx, fy, wz + dz, d > rad * 0.58 ? "T" : d < 1.3 ? "M" : Math.abs(Math.sin(ang * 4)) < 0.28 ? "S" : "T", part);
    }
  }
  function flush(gap = 3.2) {
    for (let y = 0; y < N; y++) {
      const row = y * N;
      for (let x = 0; x < N; x++) {
        const i = row + x, c = col[i];
        if (!c) {
          let bz = -1e9, bc = 0;
          if (x > 0 && col[i - 1] && zbf[i - 1] > bz) { bz = zbf[i - 1]; bc = outC[i - 1]; }
          if (x < N - 1 && col[i + 1] && zbf[i + 1] > bz) { bz = zbf[i + 1]; bc = outC[i + 1]; }
          if (y > 0 && col[i - N] && zbf[i - N] > bz) { bz = zbf[i - N]; bc = outC[i - N]; }
          if (y < N - 1 && col[i + N] && zbf[i + N] > bz) { bz = zbf[i + N]; bc = outC[i + N]; }
          if (bc && bc !== 255) data[i] = pal32[bc];
        } else {
          let dc = c;
          if (!noInk[i] && pid[i] > 0) {
            const z0 = zbf[i];
            if ((x > 0 && col[i - 1] && pid[i - 1] && pid[i - 1] !== pid[i] && !noInk[i - 1] && zbf[i - 1] - z0 > gap) ||
                (x < N - 1 && col[i + 1] && pid[i + 1] && pid[i + 1] !== pid[i] && !noInk[i + 1] && zbf[i + 1] - z0 > gap) ||
                (y > 0 && col[i - N] && pid[i - N] && pid[i - N] !== pid[i] && !noInk[i - N] && zbf[i - N] - z0 > gap) ||
                (y < N - 1 && col[i + N] && pid[i + N] && pid[i + N] !== pid[i] && !noInk[i + N] && zbf[i + N] - z0 > gap)) dc = INK;
          }
          data[i] = pal32[dc];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    clear();
    const t = ((frame % P) + P) % P;
    const ph = t * Math.PI * 2 / P;
    const bob = Math.sin(ph * 4) * 0.9;
    const spin = ph * 2;
    const glow = 0.5 + 0.5 * Math.sin(ph * 2);

    // Classic motorcycle on far side (-Y = -7)
    const my = -7.0;
    drawWheel(-17, my, -3.2, spin, 2);
    drawWheel(17, my, -3.2, spin, 3);
    seg([-17, my, -2 + bob], [11, my, 4 + bob], 1.5, "d", 6);
    // Silver exhaust & engine block
    seg([-14, my + 2.5, -2.5 + bob], [4, my + 2.5, -2.5 + bob], 1.3, "S", 7);
    for (let x = -5; x <= 4; x += 0.9) for (let y = my - 2.6; y <= my + 2.6; y += 0.9) {
      for (let z = -2; z <= 5; z += 0.9) put3(x, y, z + bob, z > 2 ? "S" : "M", 8);
    }
    // Forest-green fuel tank
    for (let x = -1; x <= 10; x += 0.8) for (let y = my - 3.6; y <= my + 3.6; y += 0.8) {
      for (let z = 6; z <= 12.2; z += 0.8) {
        const d = Math.pow((x - 4.5) / 6, 2) + Math.pow((y - my) / 3.8, 2) + Math.pow((z - 9) / 3.4, 2);
        if (d <= 1) put3(x, y, z + bob, z > 10.6 ? "L" : z > 8.6 ? "g" : "G", 10);
      }
    }
    // Brown leather rider saddle
    for (let x = -13; x <= -2; x += 0.8) for (let y = my - 3.0; y <= my + 3.0; y += 0.8) {
      for (let z = 6.5; z <= 10.2; z += 0.8) {
        if (Math.pow((x + 7.5) / 5.8, 2) + Math.pow((y - my) / 3.2, 2) + Math.pow((z - 8.2) / 2.2, 2) <= 1) {
          put3(x, y, z + bob, z > 8.8 ? "J" : "H", 11);
        }
      }
    }
    // Front fork, silver handlebar & round warm headlight
    seg([17, my, -3.2 + bob], [11.0, my, 13.5 + bob], 1.2, "S", 12);
    seg([11.0, my - 5.2, 14.5 + bob], [11.0, my + 5.2, 14.5 + bob], 1.1, "M", 13);
    for (let y = my - 2.6; y <= my + 2.6; y += 0.7) for (let z = 8.5; z <= 14.0; z += 0.7) {
      if (Math.pow(y - my, 2) + Math.pow(z - 11.2, 2) <= 7.2) put3(16.8, y, z + bob, glow > 0.4 ? "S" : "Y", 14);
    }
    if (glow > 0.35) {
      for (let dy = -2; dy <= 2; dy += 1.5) for (let dz = -2; dz <= 2; dz += 1.5) {
        if ((Math.round(dy + dz) & 1) === 0) put3(20.5, my + dy, 11.2 + dz + bob, "Y", 15, 1, 255);
      }
    }

    // Cross frame struts connecting motorcycle to sidecar
    seg([-4, my + 2, -2 + bob], [-4, 6, -2 + bob], 1.1, "M", 17);
    seg([6, my + 2, -2 + bob], [6, 6, -2 + bob], 1.1, "M", 17);

    // Near-side wheel for sidecar (+Y = 16.5)
    drawWheel(2.0, 16.5, -4.5, spin, 4);

    // Streamlined canoe-shaped forest-green sidecar tub on near side (+Y = 9.5)
    for (let iu = 0; iu <= 56; iu++) {
      const u = iu / 56;
      const x = -15 + u * 35;
      const hw = 5.4 * (u > 0.55 ? Math.max(0.15, 1 - Math.pow((u - 0.55) / 0.45, 1.5)) : 1);
      const topZ = u > 0.32 ? 3.8 + bob : 7.8 + bob;
      for (let iv = -8; iv <= 8; iv++) {
        const y = 9.5 + (iv / 8) * hw;
        if (u > 0.08 && u < 0.34 && Math.abs(iv) < 6) {
          put3(x, y, 3.0 + bob, "H", 21);
        } else {
          put3(x, y, topZ, Math.abs(iv) > 6 ? "g" : "G", 20);
        }
        if (Math.abs(iv) === 8 || iu === 0 || iu === 56) {
          for (let h = -3.8 + bob; h <= topZ; h += 0.7) {
            const c = h > topZ - 1.2 ? "g" : Math.abs(h - 1.2 - bob) < 0.5 ? "L" : h < -1.8 + bob ? "d" : "G";
            put3(x, y, h, c, 20);
          }
        }
      }
    }
    // Brown leather backrest & tiny curved cyan windscreen on sidecar
    for (let y = 5.6; y <= 13.4; y += 0.8) for (let z = 5.0; z <= 9.2; z += 0.8) put3(-11.0, y, z + bob, z > 7.8 ? "J" : "H", 22);
    for (let y = 5.8; y <= 13.2; y += 0.8) for (let s = 0; s <= 5; s++) {
      put3(1.5 - s * 0.55, y, 4.2 + s * 0.9 + bob, s > 3 ? "S" : "c", 23);
    }

    flush(3.2);
    return canvas;
  };
})();
return sidecar_iso;
},
function(){
const cruiseship_iso = (() => {
  // 豪華客船　12fps・48コマ（アイソメトリック）
  const pal = {
    K: "#14182c", n: "#163a80", B: "#2666bc", b: "#5ea8ec", S: "#b6c8e0",
    A: "#e8f0fa", W: "#ffffff", r: "#921e2a", R: "#de363a", D: "#343e56",
    Y: "#ffe476"
  };
  const N = 82, P = 48, NN = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const col = new Uint8Array(NN), pid = new Uint8Array(NN), noInk = new Uint8Array(NN), outC = new Uint8Array(NN);
  const zbf = new Float32Array(NN);
  const pKeys = Object.keys(pal), pMap = {}, pal32 = new Uint32Array(pKeys.length + 1);
  for (let i = 0; i < pKeys.length; i++) {
    const k = pKeys[i]; pMap[k] = i + 1;
    const n = parseInt(pal[k].slice(1), 16);
    pal32[i + 1] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const INK = pMap.K;
  const S = 0.88, CX = 41, CY = 52;
  const LX = -0.42, LY = 0.36, LZ = 0.83;
  function shade(ramp, nd) {
    const v = (nd + 0.56) / 1.42;
    return ramp[v <= 0 ? 0 : v >= 1 ? ramp.length - 1 : Math.floor(v * ramp.length)];
  }
  function clear() { col.fill(0); pid.fill(0); noInk.fill(0); outC.fill(0); zbf.fill(-1e9); data.fill(0); }
  function put(x, y, t, c, part, nk = 0, oc = 0) {
    if (x < 1 || x >= N - 1 || y < 1 || y >= N - 1) return;
    const i = y * N + x; if (t <= zbf[i]) return;
    const ci = typeof c === "number" ? c : pMap[c]; if (!ci) return;
    zbf[i] = t; col[i] = ci; pid[i] = part; noInk[i] = nk; outC[i] = oc || INK;
  }
  function put3(x, y, z, c, part, nk = 0, oc = 0) {
    put(Math.round(CX + (x - y) * S), Math.round(CY + (x + y) * 0.5 * S - z * S), z + 0.25, c, part, nk, oc);
  }
  function projBounds(x0, y0, z0, x1, y1, z1, pad = 2) {
    let mnX = 1e9, mxX = -1e9, mnY = 1e9, mxY = -1e9;
    const xs = [x0, x1], ys = [y0, y1], zs = [z0, z1];
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++) {
      const sx = CX + (xs[a] - ys[b]) * S, sy = CY + (xs[a] + ys[b]) * 0.5 * S - zs[c] * S;
      if (sx < mnX) mnX = sx; if (sx > mxX) mxX = sx; if (sy < mnY) mnY = sy; if (sy > mxY) mxY = sy;
    }
    return [Math.max(1, Math.floor(mnX - pad)), Math.min(N - 2, Math.ceil(mxX + pad)),
            Math.max(1, Math.floor(mnY - pad)), Math.min(N - 2, Math.ceil(mxY + pad))];
  }
  function ray(px, py) { const u = (px - CX) / S, v = (py - CY) / S; return [v + 0.5 * u, v - 0.5 * u]; }
  function ell(mx, my, mz, rx, ry, rz, ramp, part, opt) {
    const nk = opt && opt.noInk ? 1 : 0, oc = opt && opt.out ? pMap[opt.out] : 0;
    const bb = projBounds(mx - rx, my - ry, mz - rz, mx + rx, my + ry, mz + rz);
    const ix = 1 / (rx * rx), iy = 1 / (ry * ry), iz = 1 / (rz * rz), A = ix + iy + iz;
    for (let py = bb[2]; py <= bb[3]; py++) for (let px = bb[0]; px <= bb[1]; px++) {
      const [sx, sy] = ray(px, py), ox = sx - mx, oy = sy - my, oz = -mz;
      const B = ox * ix + oy * iy + oz * iz, C = ox * ox * ix + oy * oy * iy + oz * oz * iz - 1, d = B * B - A * C;
      if (d < 0) continue;
      const t = (-B + Math.sqrt(d)) / A; if (t <= zbf[py * N + px]) continue;
      const lx = ox + t, ly = oy + t, lz = oz + t;
      let nx = lx * ix, ny = ly * iy, nz = lz * iz; const nl = Math.hypot(nx, ny, nz) || 1;
      put(px, py, t, shade(ramp, (nx * LX + ny * LY + nz * LZ) / nl), part, nk, oc);
    }
  }
  function box(mx, my, mz, hx, hy, hz, ramp, part, opt) {
    const fn = opt && opt.fn;
    const bb = projBounds(mx - hx, my - hy, mz - hz, mx + hx, my + hy, mz + hz);
    for (let py = bb[2]; py <= bb[3]; py++) for (let px = bb[0]; px <= bb[1]; px++) {
      const [rx, ry] = ray(px, py), ox = rx - mx, oy = ry - my, oz = -mz;
      let t0 = -1e9, t1 = 1e9, nx = 0, ny = 0, nz = 0, hf = 0;
      let a = -hx - ox, b = hx - ox;
      if (a > t0) t0 = a; if (b < t1) { t1 = b; nx = 1; ny = 0; nz = 0; hf = 1; }
      a = -hy - oy; b = hy - oy;
      if (a > t0) t0 = a; if (b < t1) { t1 = b; nx = 0; ny = 1; nz = 0; hf = 2; }
      a = -hz - oz; b = hz - oz;
      if (a > t0) t0 = a; if (b < t1) { t1 = b; nx = 0; ny = 0; nz = 1; hf = 3; }
      if (t0 > t1 || t1 <= zbf[py * N + px]) continue;
      const c = fn ? fn(ox + t1, oy + t1, oz + t1, nx, ny, nz, nx * LX + ny * LY + nz * LZ, hf) : shade(ramp, nx * LX + ny * LY + nz * LZ);
      if (c !== null) put(px, py, t1, c, part);
    }
  }
  function cyl(mx, my, z0, z1, r0, r1, ramp, part, opt) {
    const h = z1 - z0, rm = Math.max(r0, r1), fn = opt && opt.fn;
    const bb = projBounds(mx - rm, my - rm, z0, mx + rm, my + rm, z1), k = (r1 - r0) / h;
    for (let py = bb[2]; py <= bb[3]; py++) for (let px = bb[0]; px <= bb[1]; px++) {
      const [sx, sy] = ray(px, py), ox = sx - mx, oy = sy - my;
      const tc = z1, cx1 = ox + tc, cy1 = oy + tc;
      if (cx1 * cx1 + cy1 * cy1 <= r1 * r1 && tc > zbf[py * N + px]) put(px, py, tc, fn ? fn(cx1, cy1, h, LZ) : shade(ramp, LZ), part);
      const rb = r0 - k * z0, A = 2 - k * k, B = ox + oy - rb * k, C = ox * ox + oy * oy - rb * rb, disc = B * B - A * C;
      if (disc >= 0 && Math.abs(A) > 1e-6) {
        const t = (-B + Math.sqrt(disc)) / A;
        if (t >= z0 && t <= z1 && t > zbf[py * N + px]) {
          const lx = ox + t, ly = oy + t, lz = t - z0, rad = r0 + k * lz;
          let nx = lx, ny = ly, nz = -k * rad; const nl = Math.hypot(nx, ny, nz) || 1;
          put(px, py, t, fn ? fn(lx, ly, lz, (nx * LX + ny * LY + nz * LZ) / nl) : shade(ramp, (nx * LX + ny * LY + nz * LZ) / nl), part);
        }
      }
    }
  }
  function flush(gap = 3.0) {
    for (let y = 0; y < N; y++) {
      const row = y * N;
      for (let x = 0; x < N; x++) {
        const i = row + x, c = col[i];
        if (!c) {
          let bz = -1e9, bc = 0;
          if (x > 0 && col[i - 1] && zbf[i - 1] > bz) { bz = zbf[i - 1]; bc = outC[i - 1]; }
          if (x < N - 1 && col[i + 1] && zbf[i + 1] > bz) { bz = zbf[i + 1]; bc = outC[i + 1]; }
          if (y > 0 && col[i - N] && zbf[i - N] > bz) { bz = zbf[i - N]; bc = outC[i - N]; }
          if (y < N - 1 && col[i + N] && zbf[i + N] > bz) { bz = zbf[i + N]; bc = outC[i + N]; }
          if (bc && bc !== 255) data[i] = pal32[bc];
        } else {
          let dc = c;
          if (!noInk[i] && pid[i] > 0) {
            const z0 = zbf[i];
            if ((x > 0 && col[i - 1] && pid[i - 1] && pid[i - 1] !== pid[i] && !noInk[i - 1] && zbf[i - 1] - z0 > gap) ||
                (x < N - 1 && col[i + 1] && pid[i + 1] && pid[i + 1] !== pid[i] && !noInk[i + 1] && zbf[i + 1] - z0 > gap) ||
                (y > 0 && col[i - N] && pid[i - N] && pid[i - N] !== pid[i] && !noInk[i - N] && zbf[i - N] - z0 > gap) ||
                (y < N - 1 && col[i + N] && pid[i + N] && pid[i + N] !== pid[i] && !noInk[i + N] && zbf[i + N] - z0 > gap)) dc = INK;
          }
          data[i] = pal32[dc];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    clear();
    const t = ((frame % P) + P) % P;
    const ph = t * Math.PI * 2 / P;
    const bob = Math.sin(ph) * 1.1;
    const z = bob;
    const whtR = ["S", "A", "W"];

    // Rising pale white steam puffs from big red funnel
    for (let k = 0; k < 2; k++) {
      const u = ((t + k * 24) % P) / P;
      if (u > 0.85) continue;
      const p = u / 0.85, rad = 2.6 + p * 2.8;
      ell(-7.0 - p * 9.0, 0, 29.0 + p * 9.5 + z, rad, rad, rad * 0.8, whtR, 2 + k, { noInk: 1, out: "S" });
    }

    // Royal blue lower hull curving to sharp +X bow
    for (let iu = 0; iu <= 68; iu++) {
      const u = iu / 68;
      const x = -26 + u * 56;
      const hw = u > 0.62 ? 8.8 * Math.max(0.06, 1 - Math.pow((u - 0.62) / 0.38, 1.5)) : 8.8;
      const topZ = 2.6 + z, botZ = -5.8 + z;
      for (let iv = -11; iv <= 11; iv++) {
        const y = (iv / 11) * hw;
        put3(x, y, topZ, Math.abs(iv) > 9 ? "W" : "A", 8);
        if (Math.abs(iv) === 11 || iu === 0 || iu === 68) {
          for (let h = botZ; h <= topZ; h += 0.68) {
            const rel = (h - botZ) / Math.max(1, topZ - botZ);
            let hc = rel > 0.84 ? "b" : rel < 0.25 ? "n" : "B";
            if (rel > 0.45 && rel < 0.62 && Math.round(x + 28) % 6 === 0 && u > 0.1 && u < 0.82) {
              hc = Math.sin(ph * 2 + x * 0.5) > 0 ? "Y" : "W";
            }
            put3(x, y, h, hc, 9);
          }
        }
      }
    }

    // 3 stacked multi-tier white passenger decks with twinkling warm lights
    const tiers = [
      [-1.0, 21.5, 7.6, 5.2, 2.8, 12],
      [-3.5, 16.5, 6.4, 10.6, 2.7, 14],
      [-6.0, 12.0, 5.2, 16.0, 2.6, 16]
    ];
    for (const [cx, hx, hy, mz, hz, part] of tiers) {
      box(cx, 0, mz + z, hx, hy, hz, whtR, part, {
        fn: (lx, ly, lz, nx, ny, nz, nd, hf) => {
          if (hf === 3) return "W";
          if (hf === 2 && Math.abs(lz) < 1.2 && Math.round(lx + 24) % 4 < 2) {
            const blk = Math.sin(ph * 2 + lx * 0.7 + part);
            return blk > 0.35 ? "Y" : blk > -0.25 ? "b" : "D";
          }
          if (hf === 1 && Math.abs(lz) < 1.2 && Math.abs(ly) < hy - 1.2) return "b";
          return shade(whtR, nd);
        }
      });
    }

    // Big red funnel with white stripe & dark cap
    cyl(-6.5, 0, 18.2 + z, 28.0 + z, 3.8, 3.2, ["r", "R"], 20, {
      fn: (lx, ly, lz, nd) => {
        if (lz > 7.4) return "D";
        if (lz > 4.8 && lz < 6.2) return "W";
        return shade(["r", "R"], nd);
      }
    });

    flush(3.0);
    return canvas;
  };
})();
return cruiseship_iso;
},
function(){
const icebreaker_iso = (() => {
  // 砕氷船　12fps・48コマ（アイソメトリック）
  const pal = {
    K: "#1a121c", r: "#7e1a24", R: "#ce2c30", O: "#f85c52", S: "#b0c2da",
    A: "#eaf2fa", W: "#ffffff", D: "#2a344a", c: "#58a6e4", Y: "#ffd452"
  };
  const N = 82, P = 48, NN = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const col = new Uint8Array(NN), pid = new Uint8Array(NN), noInk = new Uint8Array(NN), outC = new Uint8Array(NN);
  const zbf = new Float32Array(NN);
  const pKeys = Object.keys(pal), pMap = {}, pal32 = new Uint32Array(pKeys.length + 1);
  for (let i = 0; i < pKeys.length; i++) {
    const k = pKeys[i]; pMap[k] = i + 1;
    const n = parseInt(pal[k].slice(1), 16);
    pal32[i + 1] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const INK = pMap.K;
  const S = 0.94, CX = 41, CY = 49;
  function clear() { col.fill(0); pid.fill(0); noInk.fill(0); outC.fill(0); zbf.fill(-1e9); data.fill(0); }
  function put3(x, y, z, c, part, nk = 0, oc = 0) {
    const px = Math.round(CX + (x - y) * S), py = Math.round(CY + (x + y) * 0.5 * S - z * S);
    if (px < 1 || px >= N - 1 || py < 1 || py >= N - 1) return;
    const i = py * N + px; if (z <= zbf[i]) return;
    zbf[i] = z; col[i] = pMap[c]; pid[i] = part; noInk[i] = nk; outC[i] = oc || INK;
  }
  function flush(gap = 3.2) {
    for (let y = 0; y < N; y++) {
      const row = y * N;
      for (let x = 0; x < N; x++) {
        const i = row + x, c = col[i];
        if (!c) {
          let bz = -1e9, bc = 0;
          if (x > 0 && col[i - 1] && zbf[i - 1] > bz) { bz = zbf[i - 1]; bc = outC[i - 1]; }
          if (x < N - 1 && col[i + 1] && zbf[i + 1] > bz) { bz = zbf[i + 1]; bc = outC[i + 1]; }
          if (y > 0 && col[i - N] && zbf[i - N] > bz) { bz = zbf[i - N]; bc = outC[i - N]; }
          if (y < N - 1 && col[i + N] && zbf[i + N] > bz) { bz = zbf[i + N]; bc = outC[i + N]; }
          if (bc && bc !== 255) data[i] = pal32[bc];
        } else {
          let dc = c;
          if (!noInk[i] && pid[i] > 0) {
            const z0 = zbf[i];
            if ((x > 0 && col[i - 1] && pid[i - 1] && pid[i - 1] !== pid[i] && !noInk[i - 1] && zbf[i - 1] - z0 > gap) ||
                (x < N - 1 && col[i + 1] && pid[i + 1] && pid[i + 1] !== pid[i] && !noInk[i + 1] && zbf[i + 1] - z0 > gap) ||
                (y > 0 && col[i - N] && pid[i - N] && pid[i - N] !== pid[i] && !noInk[i - N] && zbf[i - N] - z0 > gap) ||
                (y < N - 1 && col[i + N] && pid[i + N] && pid[i + N] !== pid[i] && !noInk[i + N] && zbf[i + N] - z0 > gap)) dc = INK;
          }
          data[i] = pal32[dc];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    clear();
    const t = ((frame % P) + P) % P;
    const ph = t * Math.PI * 2 / P;
    const pitch = -0.14 * Math.sin(ph);
    const bob = Math.sin(ph) * 1.4;
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const p3 = (x, y, z, c, part, nk = 0, oc = 0) => {
      const rx = x * cp + z * sp, rz = -x * sp + z * cp + bob;
      put3(rx, y, rz, c, part, nk, oc);
    };
    const drawBox = (x0, x1, y0, y1, z0, z1, fn, part) => {
      for (let x = x0; x <= x1; x += 0.7) for (let y = y0; y <= y1; y += 0.7) {
        p3(x, y, z1, fn("t", x, y, z1), part);
        if (x > x1 - 0.8) for (let z = z0; z <= z1; z += 0.7) p3(x, y, z, fn("r", x, y, z), part);
        if (y > y1 - 0.8) for (let z = z0; z <= z1; z += 0.7) p3(x, y, z, fn("l", x, y, z), part);
      }
    };

    // Single rising white steam puff from funnel
    const u = (t % P) / P;
    if (u < 0.85) {
      const p = u / 0.85, rad = 2.5 + p * 2.4;
      for (let dx = -rad; dx <= rad; dx += 0.7) for (let dz = -rad; dz <= rad; dz += 0.7) {
        if (dx * dx + dz * dz <= rad * rad) {
          p3(-4.5 - p * 8.0 + dx, 0, 22.5 + p * 9.5 + dz, dz > 0 ? "W" : dz < -1.0 ? "S" : "A", 2, 1, pMap.S);
        }
      }
    }

    // Thick rounded heavy red icebreaking hull (+X bow)
    for (let iu = 0; iu <= 68; iu++) {
      const u0 = iu / 68;
      const x = -23 + u0 * 48;
      const hw = u0 > 0.65 ? 9.6 * Math.pow(Math.max(0.08, 1 - Math.pow((u0 - 0.65) / 0.35, 2)), 0.45) : 9.6;
      const topZ = 4.2 + (u0 > 0.72 ? (u0 - 0.72) * 5.0 : 0);
      const botZ = -6.5 + (u0 > 0.70 ? (u0 - 0.70) * 14.0 : 0);
      for (let iv = -12; iv <= 12; iv++) {
        const y = (iv / 12) * hw;
        p3(x, y, topZ, Math.abs(iv) > 10 ? "O" : "R", 10);
        if (Math.abs(iv) === 12 || iu === 0 || iu === 68) {
          for (let h = botZ; h <= topZ; h += 0.7) {
            const rel = (h - botZ) / Math.max(1, topZ - botZ);
            p3(x, y, h, rel < 0.22 ? "D" : rel < 0.44 ? "r" : rel > 0.85 ? "O" : "R", 11);
          }
        }
      }
    }

    // Rear red cargo crane
    drawBox(-19.5, -14.5, -2.5, 2.5, 4.2, 12.2, (f) => f === "t" ? "O" : "R", 14);
    for (let s = 0; s <= 14; s++) {
      const f = s / 14;
      for (let dy = -1.2; dy <= 1.2; dy += 0.7) p3(-17.0 - f * 9.5, dy, 12.0 + f * 7.5, f > 0.5 ? "O" : "R", 15);
    }

    // Blocky white superstructure bridge cabin
    drawBox(-8.5, 9.5, -7.2, 7.2, 4.2, 13.5, (f, x, y, z) => {
      if (f === "t") return "W";
      if (f === "l" && z > 7.5 && z < 10.5 && Math.round(x + 12) % 4 < 2) return "c";
      return f === "r" ? "S" : "A";
    }, 18);
    drawBox(-3.5, 7.5, -5.8, 5.8, 13.5, 20.0, (f, x, y, z) => {
      if (f === "t") return "W";
      if (z > 15.2 && z < 18.2 && (f === "r" || f === "l")) return z > 16.8 ? "c" : "D";
      return f === "r" ? "S" : "A";
    }, 20);

    // Funnel & mast with blinking yellow beacon
    drawBox(-7.5, -2.5, -2.8, 2.8, 13.5, 22.0, (f, x, y, z) => z > 19.6 ? "D" : f === "r" ? "r" : "R", 22);
    for (let h = 20.0; h <= 27.5; h += 0.7) p3(3.5, 0, h, "D", 24);
    for (let dx = -1.2; dx <= 1.2; dx += 0.7) for (let dz = -1.2; dz <= 1.2; dz += 0.7) {
      p3(3.5 + dx, 0, 28.0 + dz, t % 12 < 6 ? "Y" : "O", 25, 1, 0);
    }

    flush(3.2);
    return canvas;
  };
})();
return icebreaker_iso;
},
function(){
const venetiangondola_iso = (() => {
  // ゴンドラ舟　12fps・48コマ（アイソメトリック）
  const pal = {
    K: "#10101a", D: "#222634", B: "#444c62", M: "#8894ae", S: "#cedaec",
    W: "#ffffff", r: "#881826", R: "#d6303a", P: "#f8726e", G: "#e8ba38"
  };
  const N = 82, P = 48, NN = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const col = new Uint8Array(NN), pid = new Uint8Array(NN), noInk = new Uint8Array(NN), outC = new Uint8Array(NN);
  const zbf = new Float32Array(NN);
  const pKeys = Object.keys(pal), pMap = {}, pal32 = new Uint32Array(pKeys.length + 1);
  for (let i = 0; i < pKeys.length; i++) {
    const k = pKeys[i]; pMap[k] = i + 1;
    const n = parseInt(pal[k].slice(1), 16);
    pal32[i + 1] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const INK = pMap.K;
  const S = 0.94, CX = 41, CY = 44;
  function clear() { col.fill(0); pid.fill(0); noInk.fill(0); outC.fill(0); zbf.fill(-1e9); data.fill(0); }
  function put3(x, y, z, c, part, nk = 0, oc = 0) {
    const px = Math.round(CX + (x - y) * S), py = Math.round(CY + (x + y) * 0.5 * S - z * S);
    if (px < 1 || px >= N - 1 || py < 1 || py >= N - 1) return;
    const i = py * N + px; if (z <= zbf[i]) return;
    zbf[i] = z; col[i] = pMap[c]; pid[i] = part; noInk[i] = nk; outC[i] = oc || INK;
  }
  function flush(gap = 3.2) {
    for (let y = 0; y < N; y++) {
      const row = y * N;
      for (let x = 0; x < N; x++) {
        const i = row + x, c = col[i];
        if (!c) {
          let bz = -1e9, bc = 0;
          if (x > 0 && col[i - 1] && zbf[i - 1] > bz) { bz = zbf[i - 1]; bc = outC[i - 1]; }
          if (x < N - 1 && col[i + 1] && zbf[i + 1] > bz) { bz = zbf[i + 1]; bc = outC[i + 1]; }
          if (y > 0 && col[i - N] && zbf[i - N] > bz) { bz = zbf[i - N]; bc = outC[i - N]; }
          if (y < N - 1 && col[i + N] && zbf[i + N] > bz) { bz = zbf[i + N]; bc = outC[i + N]; }
          if (bc && bc !== 255) data[i] = pal32[bc];
        } else {
          let dc = c;
          if (!noInk[i] && pid[i] > 0) {
            const z0 = zbf[i];
            if ((x > 0 && col[i - 1] && pid[i - 1] && pid[i - 1] !== pid[i] && !noInk[i - 1] && zbf[i - 1] - z0 > gap) ||
                (x < N - 1 && col[i + 1] && pid[i + 1] && pid[i + 1] !== pid[i] && !noInk[i + 1] && zbf[i + 1] - z0 > gap) ||
                (y > 0 && col[i - N] && pid[i - N] && pid[i - N] !== pid[i] && !noInk[i - N] && zbf[i - N] - z0 > gap) ||
                (y < N - 1 && col[i + N] && pid[i + N] && pid[i + N] !== pid[i] && !noInk[i + N] && zbf[i + N] - z0 > gap)) dc = INK;
          }
          data[i] = pal32[dc];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    clear();
    const t = ((frame % P) + P) % P;
    const ph = t * Math.PI * 2 / P;
    const bob = Math.cos(ph) * 2.5;
    const tilt = Math.sin(ph) * 0.08;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const p3 = (x, y, z, c, part, nk = 0, oc = 0) => {
      put3(x * ct + z * st, y, -x * st + z * ct + bob, c, part, nk, oc);
    };

    // Long slender black lacquered gondola hull rising up at both ends
    for (let iu = 0; iu <= 88; iu++) {
      const u = iu / 88;
      const x = -28 + u * 56;
      const hw = 7.4 * Math.pow(Math.max(0.06, Math.sin(u * Math.PI)), 0.72);
      const lift = Math.pow((u - 0.5) * 2, 2) * 11.5;
      const depth = 6.2 * Math.sin(u * Math.PI) + 2.0;
      for (let iv = -10; iv <= 10; iv++) {
        const y = (iv / 10) * hw;
        const rim = Math.abs(iv) === 10 || iu === 0 || iu === 88;
        if (rim) {
          for (let h = lift - depth; h <= lift + 2.5; h += 0.65) {
            const rel = (h - (lift - depth)) / Math.max(1, depth + 2.5);
            const hc = rel > 0.8 ? "B" : (rel > 0.52 && rel < 0.64 && u > 0.22 && u < 0.78) ? "G" : "D";
            p3(x, y, h, hc, 10);
          }
        } else {
          // Dark wooden deck floor inside hull
          p3(x, y, lift - 2.2, Math.abs(y) > hw * 0.6 ? "D" : "B", 11);
        }
      }
    }

    // Plush crimson velvet passenger seat amidships with gold armrests
    for (let x = -7; x <= 6; x += 0.75) for (let y = -4.6; y <= 4.6; y += 0.75) {
      // Cushion
      p3(x, y, 2.2, x > 4 ? "r" : "R", 15);
      for (let h = -1.5; h <= 2.2; h += 0.75) p3(x, y, h, "r", 15);
      // High curved backrest at rear (-X)
      if (x < -3.0) {
        for (let h = 2.2; h <= 9.2 - Math.abs(y) * 0.25; h += 0.75) {
          p3(x, y, h, h > 8.0 ? "P" : h < 4.0 ? "r" : "R", 16);
        }
      }
      // Gold armrest rails along sides
      if (Math.abs(y) > 3.8 && x > -4.0 && x < 4.5) {
        p3(x, y, 4.8, "G", 17);
        p3(x, y, 5.5, "G", 17);
      }
    }

    // Iconic tall silver ferro ornament rising on +X bow tip
    for (let s = 0; s <= 18; s++) {
      const f = s / 18;
      const fx = 28.0 + Math.sin(f * Math.PI * 0.75) * 3.0;
      const fz = 9.5 + f * 14.5;
      const w = f > 0.74 ? 3.8 : 1.3;
      for (let dx = -w * 0.5; dx <= w * 0.7; dx += 0.65) {
        for (let dy = -0.8; dy <= 0.8; dy += 0.7) {
          p3(fx + dx, dy, fz, dx > 0.4 ? "W" : f < 0.3 ? "M" : "S", 22);
        }
      }
      if (s === 5 || s === 8 || s === 11) {
        for (let tx = 0; tx <= 3.6; tx += 0.7) p3(fx + tx, 0, fz, tx > 2.2 ? "W" : "S", 23);
      }
    }

    // Pulsing sparkle glint at ferro crest
    const glint = 0.5 + 0.5 * Math.sin(ph * 4);
    if (glint > 0.45) {
      const gx = 30.5, gy = 0, gz = 23.0;
      p3(gx, gy, gz, "W", 25, 1, 255);
      p3(gx - 2, gy, gz, "S", 25, 1, 255);
      p3(gx + 2, gy, gz, "S", 25, 1, 255);
      p3(gx, gy, gz + 2, "S", 25, 1, 255);
      p3(gx, gy, gz - 2, "S", 25, 1, 255);
      if (glint > 0.75) {
        p3(gx - 1, gy, gz, "W", 25, 1, 255);
        p3(gx + 1, gy, gz, "W", 25, 1, 255);
        p3(gx, gy, gz + 1, "W", 25, 1, 255);
        p3(gx, gy, gz - 1, "W", 25, 1, 255);
      }
    }

    flush(3.2);
    return canvas;
  };
})();
return venetiangondola_iso;
},
function(){
const funicular_iso = (() => {
  // 登山ケーブルカー　12fps・48コマ（アイソメトリック・右上がり）
  const pal = {
    K: "#14182c", b: "#124294", B: "#2276d4", c: "#62b2f4", S: "#bccee6",
    A: "#eaf2fa", W: "#ffffff", D: "#30384e", M: "#7a86a0", Y: "#ffe870"
  };
  const N = 82, P = 48, NN = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const col = new Uint8Array(NN), pid = new Uint8Array(NN), noInk = new Uint8Array(NN), outC = new Uint8Array(NN);
  const zbf = new Float32Array(NN);
  const pKeys = Object.keys(pal), pMap = {}, pal32 = new Uint32Array(pKeys.length + 1);
  for (let i = 0; i < pKeys.length; i++) {
    const k = pKeys[i]; pMap[k] = i + 1;
    const n = parseInt(pal[k].slice(1), 16);
    pal32[i + 1] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const INK = pMap.K;
  const S = 0.94, CX = 41, CY = 46;
  const LX = -0.42, LY = 0.36, LZ = 0.83;
  function shade(ramp, nd) {
    const v = (nd + 0.56) / 1.42;
    return ramp[v <= 0 ? 0 : v >= 1 ? ramp.length - 1 : Math.floor(v * ramp.length)];
  }
  function clear() { col.fill(0); pid.fill(0); noInk.fill(0); outC.fill(0); zbf.fill(-1e9); data.fill(0); }
  function put(x, y, t, c, part, nk = 0, oc = 0) {
    if (x < 1 || x >= N - 1 || y < 1 || y >= N - 1) return;
    const i = y * N + x; if (t <= zbf[i]) return;
    const ci = typeof c === "number" ? c : pMap[c]; if (!ci) return;
    zbf[i] = t; col[i] = ci; pid[i] = part; noInk[i] = nk; outC[i] = oc || INK;
  }
  function put3(x, y, z, c, part, nk = 0, oc = 0) {
    put(Math.round(CX + (x - y) * S), Math.round(CY + (x + y) * 0.5 * S - z * S), z + 0.35, c, part, nk, oc);
  }
  function projBounds(x0, y0, z0, x1, y1, z1, pad = 2) {
    let mnX = 1e9, mxX = -1e9, mnY = 1e9, mxY = -1e9;
    const xs = [x0, x1], ys = [y0, y1], zs = [z0, z1];
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++) {
      const sx = CX + (xs[a] - ys[b]) * S, sy = CY + (xs[a] + ys[b]) * 0.5 * S - zs[c] * S;
      if (sx < mnX) mnX = sx; if (sx > mxX) mxX = sx; if (sy < mnY) mnY = sy; if (sy > mxY) mxY = sy;
    }
    return [Math.max(1, Math.floor(mnX - pad)), Math.min(N - 2, Math.ceil(mxX + pad)),
            Math.max(1, Math.floor(mnY - pad)), Math.min(N - 2, Math.ceil(mxY + pad))];
  }
  function ray(px, py) { const u = (px - CX) / S, v = (py - CY) / S; return [v + 0.5 * u, v - 0.5 * u]; }
  function box(mx, my, mz, hx, hy, hz, ramp, part, opt) {
    const fn = opt && opt.fn;
    const bb = projBounds(mx - hx, my - hy, mz - hz, mx + hx, my + hy, mz + hz);
    for (let py = bb[2]; py <= bb[3]; py++) for (let px = bb[0]; px <= bb[1]; px++) {
      const [rx, ry] = ray(px, py), ox = rx - mx, oy = ry - my, oz = -mz;
      let t0 = -1e9, t1 = 1e9, nx = 0, ny = 0, nz = 0, hf = 0;
      let a = -hx - ox, b = hx - ox;
      if (a > t0) t0 = a; if (b < t1) { t1 = b; nx = 1; ny = 0; nz = 0; hf = 1; }
      a = -hy - oy; b = hy - oy;
      if (a > t0) t0 = a; if (b < t1) { t1 = b; nx = 0; ny = 1; nz = 0; hf = 2; }
      a = -hz - oz; b = hz - oz;
      if (a > t0) t0 = a; if (b < t1) { t1 = b; nx = 0; ny = 0; nz = 1; hf = 3; }
      if (t0 > t1 || t1 <= zbf[py * N + px]) continue;
      const c = fn ? fn(ox + t1, oy + t1, oz + t1, nx, ny, nz, nx * LX + ny * LY + nz * LZ, hf) : shade(ramp, nx * LX + ny * LY + nz * LZ);
      if (c !== null) put(px, py, t1, c, part);
    }
  }
  function seg(a, b, r, c, part) {
    const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 2.0));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u, z = a[2] + (b[2] - a[2]) * u;
      for (let dz = -r; dz <= r; dz += 0.7) for (let dy = -r; dy <= r; dy += 0.7) {
        if (dy * dy + dz * dz <= r * r + 0.1) put3(x, y + dy, z + dz, c, part);
      }
    }
  }
  function drawWheel(wx, wy, wz, spin, part) {
    const rad = 4.0;
    for (let dx = -1.2; dx <= 1.2; dx += 0.9) for (let a = 0; a < 36; a++) {
      const ang = (a / 36) * Math.PI * 2;
      put3(wx + dx, wy + Math.cos(ang) * rad, wz + Math.sin(ang) * rad, "M", part);
    }
    const fx = wx + 1.2;
    for (let dz = -rad + 0.5; dz <= rad - 0.5; dz += 0.8) for (let dy = -rad + 0.5; dy <= rad - 0.5; dy += 0.8) {
      const d = Math.hypot(dy, dz); if (d > rad - 0.5) continue;
      const ang = Math.atan2(dz, dy) - spin;
      put3(fx, wy + dy, wz + dz, Math.cos(ang * 4) > 0.2 ? "S" : "D", part);
    }
  }
  function flush(gap = 3.0) {
    for (let y = 0; y < N; y++) {
      const row = y * N;
      for (let x = 0; x < N; x++) {
        const i = row + x, c = col[i];
        if (!c) {
          let bz = -1e9, bc = 0;
          if (x > 0 && col[i - 1] && zbf[i - 1] > bz) { bz = zbf[i - 1]; bc = outC[i - 1]; }
          if (x < N - 1 && col[i + 1] && zbf[i + 1] > bz) { bz = zbf[i + 1]; bc = outC[i + 1]; }
          if (y > 0 && col[i - N] && zbf[i - N] > bz) { bz = zbf[i - N]; bc = outC[i - N]; }
          if (y < N - 1 && col[i + N] && zbf[i + N] > bz) { bz = zbf[i + N]; bc = outC[i + N]; }
          if (bc && bc !== 255) data[i] = pal32[bc];
        } else {
          let dc = c;
          if (!noInk[i] && pid[i] > 0) {
            const z0 = zbf[i];
            if ((x > 0 && col[i - 1] && pid[i - 1] && pid[i - 1] !== pid[i] && !noInk[i - 1] && zbf[i - 1] - z0 > gap) ||
                (x < N - 1 && col[i + 1] && pid[i + 1] && pid[i + 1] !== pid[i] && !noInk[i + 1] && zbf[i + 1] - z0 > gap) ||
                (y > 0 && col[i - N] && pid[i - N] && pid[i - N] !== pid[i] && !noInk[i - N] && zbf[i - N] - z0 > gap) ||
                (y < N - 1 && col[i + N] && pid[i + N] && pid[i + N] !== pid[i] && !noInk[i + N] && zbf[i + N] - z0 > gap)) dc = INK;
          }
          data[i] = pal32[dc];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    clear();
    const t = ((frame % P) + P) % P;
    const ph = t * Math.PI * 2 / P;
    const climb = Math.sin(ph) * 2.2;
    const spin = ph * 4;
    const lamp = 0.5 + 0.5 * Math.sin(ph * 4);
    // Rising sharply up-right along -Y, +Z!
    const oy = -climb * 0.85, oz = climb * 0.72;

    // Sloped dark steel undercarriage truss & 4 small steel wheels (no rails!)
    seg([-7.5, 16 + oy, -14 + oz], [-7.5, -16 + oy, 8 + oz], 1.8, "D", 4);
    seg([7.5, 16 + oy, -14 + oz], [7.5, -16 + oy, 8 + oz], 1.8, "D", 4);
    drawWheel(7.8, 12.0 + oy, -14.5 + oz, spin, 6);
    drawWheel(7.8, -11.0 + oy, 1.5 + oz, spin, 7);
    drawWheel(-7.8, 12.0 + oy, -14.5 + oz, spin, 8);
    drawWheel(-7.8, -11.0 + oy, 1.5 + oz, spin, 9);

    // 3 stepped blue-and-white compartments climbing lower-left -> upper-right!
    const steps = [
      [13.5, -4.5, 14],
      [0, 4.5, 15],
      [-13.5, 13.5, 16]
    ];
    for (let k = 0; k < 3; k++) {
      const [sy, sz, part] = steps[k];
      box(0, sy + oy, sz + oz, 8.2, 7.6, 8.4, ["b", "B", "A", "W"], part, {
        fn: (lx, ly, lz, nx, ny, nz, nd, hf) => {
          if (hf === 3) return "W";
          if (hf === 1) {
            if (lz > 0.2 && lz < 5.8 && Math.abs(ly) < 5.4) {
              if (Math.abs(ly) > 4.6 || lz > 5.0 || lz < 1.0) return "D";
              return (ly < -1.0 && lz > 3.2) ? "W" : lz > 2.8 ? "c" : "B";
            }
            return lz > 5.8 ? "W" : lz > -0.6 ? "A" : lz < -6.6 ? "b" : "B";
          }
          if (hf === 2) {
            return lz > 5.8 ? "W" : lz > -0.6 ? "S" : "b";
          }
          return "B";
        }
      });
    }

    // Bright front round lamp at upper-right nose (-Y end of top compartment)
    for (let dx = -2.2; dx <= 2.2; dx += 0.7) for (let dz = -2.2; dz <= 2.2; dz += 0.7) {
      if (dx * dx + dz * dz <= 4.5) put3(dx, -21.8 + oy, 11.2 + oz + dz, lamp > 0.3 ? "W" : "Y", 20, 1, 0);
    }
    if (lamp > 0.25) {
      for (let d = 2.5; d <= 5.5; d += 1.5) {
        put3(0, -21.8 - d + oy, 11.2 + oz + d * 0.4, "Y", 21, 1, 255);
      }
    }

    flush(3.0);
    return canvas;
  };
})();
return funicular_iso;
},
function(){
const snowcat_iso = (() => {
  // 雪上車　12fps・48コマ（アイソメトリック）
  const pal = {
    K: "#1a121a", h: "#983614", O: "#e0601a", o: "#fc9836", P: "#ffe09c",
    T: "#222630", t: "#444c5e", M: "#7a869c", S: "#bac8de",
    c: "#4cb2ec", Y: "#ffde44", W: "#ffffe4"
  };
  const N = 82, P = 48, NN = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const col = new Uint8Array(NN), pid = new Uint8Array(NN), noInk = new Uint8Array(NN), outC = new Uint8Array(NN);
  const zbf = new Float32Array(NN);
  const pKeys = Object.keys(pal), pMap = {}, pal32 = new Uint32Array(pKeys.length + 1);
  for (let i = 0; i < pKeys.length; i++) {
    const k = pKeys[i]; pMap[k] = i + 1;
    const n = parseInt(pal[k].slice(1), 16);
    pal32[i + 1] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const INK = pMap.K;
  const S = 0.84, CX = 41, CY = 49;
  const LX = -0.42, LY = 0.36, LZ = 0.83;
  function shade(ramp, nd) {
    const v = (nd + 0.56) / 1.42;
    return ramp[v <= 0 ? 0 : v >= 1 ? ramp.length - 1 : Math.floor(v * ramp.length)];
  }
  function clear() { col.fill(0); pid.fill(0); noInk.fill(0); outC.fill(0); zbf.fill(-1e9); data.fill(0); }
  function put(x, y, t, c, part, nk = 0, oc = 0) {
    if (x < 1 || x >= N - 1 || y < 1 || y >= N - 1) return;
    const i = y * N + x; if (t <= zbf[i]) return;
    const ci = typeof c === "number" ? c : pMap[c]; if (!ci) return;
    zbf[i] = t; col[i] = ci; pid[i] = part; noInk[i] = nk; outC[i] = oc || INK;
  }
  function put3(x, y, z, c, part, nk = 0, oc = 0) {
    put(Math.round(CX + (x - y) * S), Math.round(CY + (x + y) * 0.5 * S - z * S), z + 0.25, c, part, nk, oc);
  }
  function projBounds(x0, y0, z0, x1, y1, z1, pad = 2) {
    let mnX = 1e9, mxX = -1e9, mnY = 1e9, mxY = -1e9;
    const xs = [x0, x1], ys = [y0, y1], zs = [z0, z1];
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++) {
      const sx = CX + (xs[a] - ys[b]) * S, sy = CY + (xs[a] + ys[b]) * 0.5 * S - zs[c] * S;
      if (sx < mnX) mnX = sx; if (sx > mxX) mxX = sx; if (sy < mnY) mnY = sy; if (sy > mxY) mxY = sy;
    }
    return [Math.max(1, Math.floor(mnX - pad)), Math.min(N - 2, Math.ceil(mxX + pad)),
            Math.max(1, Math.floor(mnY - pad)), Math.min(N - 2, Math.ceil(mxY + pad))];
  }
  function ray(px, py) { const u = (px - CX) / S, v = (py - CY) / S; return [v + 0.5 * u, v - 0.5 * u]; }
  function box(mx, my, mz, hx, hy, hz, ramp, part, opt) {
    const fn = opt && opt.fn;
    const bb = projBounds(mx - hx, my - hy, mz - hz, mx + hx, my + hy, mz + hz);
    for (let py = bb[2]; py <= bb[3]; py++) for (let px = bb[0]; px <= bb[1]; px++) {
      const [rx, ry] = ray(px, py), ox = rx - mx, oy = ry - my, oz = -mz;
      let t0 = -1e9, t1 = 1e9, nx = 0, ny = 0, nz = 0, hf = 0;
      let a = -hx - ox, b = hx - ox;
      if (a > t0) t0 = a; if (b < t1) { t1 = b; nx = 1; ny = 0; nz = 0; hf = 1; }
      a = -hy - oy; b = hy - oy;
      if (a > t0) t0 = a; if (b < t1) { t1 = b; nx = 0; ny = 1; nz = 0; hf = 2; }
      a = -hz - oz; b = hz - oz;
      if (a > t0) t0 = a; if (b < t1) { t1 = b; nx = 0; ny = 0; nz = 1; hf = 3; }
      if (t0 > t1 || t1 <= zbf[py * N + px]) continue;
      const c = fn ? fn(ox + t1, oy + t1, oz + t1, nx, ny, nz, nx * LX + ny * LY + nz * LZ, hf) : shade(ramp, nx * LX + ny * LY + nz * LZ);
      if (c !== null) put(px, py, t1, c, part);
    }
  }
  function cyl(mx, my, z0, z1, r0, r1, ramp, part, opt) {
    const h = z1 - z0, rm = Math.max(r0, r1), fn = opt && opt.fn;
    const bb = projBounds(mx - rm, my - rm, z0, mx + rm, my + rm, z1), k = (r1 - r0) / h;
    for (let py = bb[2]; py <= bb[3]; py++) for (let px = bb[0]; px <= bb[1]; px++) {
      const [sx, sy] = ray(px, py), ox = sx - mx, oy = sy - my;
      const tc = z1, cx1 = ox + tc, cy1 = oy + tc;
      if (cx1 * cx1 + cy1 * cy1 <= r1 * r1 && tc > zbf[py * N + px]) put(px, py, tc, fn ? fn(cx1, cy1, h, LZ) : shade(ramp, LZ), part);
      const rb = r0 - k * z0, A = 2 - k * k, B = ox + oy - rb * k, C = ox * ox + oy * oy - rb * rb, disc = B * B - A * C;
      if (disc >= 0 && Math.abs(A) > 1e-6) {
        const t = (-B + Math.sqrt(disc)) / A;
        if (t >= z0 && t <= z1 && t > zbf[py * N + px]) {
          const lx = ox + t, ly = oy + t, lz = t - z0, rad = r0 + k * lz;
          let nx = lx, ny = ly, nz = -k * rad; const nl = Math.hypot(nx, ny, nz) || 1;
          put(px, py, t, fn ? fn(lx, ly, lz, (nx * LX + ny * LY + nz * LZ) / nl) : shade(ramp, (nx * LX + ny * LY + nz * LZ) / nl), part);
        }
      }
    }
  }
  function flush(gap = 3.2) {
    for (let y = 0; y < N; y++) {
      const row = y * N;
      for (let x = 0; x < N; x++) {
        const i = row + x, c = col[i];
        if (!c) {
          let bz = -1e9, bc = 0;
          if (x > 0 && col[i - 1] && zbf[i - 1] > bz) { bz = zbf[i - 1]; bc = outC[i - 1]; }
          if (x < N - 1 && col[i + 1] && zbf[i + 1] > bz) { bz = zbf[i + 1]; bc = outC[i + 1]; }
          if (y > 0 && col[i - N] && zbf[i - N] > bz) { bz = zbf[i - N]; bc = outC[i - N]; }
          if (y < N - 1 && col[i + N] && zbf[i + N] > bz) { bz = zbf[i + N]; bc = outC[i + N]; }
          if (bc && bc !== 255) data[i] = pal32[bc];
        } else {
          let dc = c;
          if (!noInk[i] && pid[i] > 0) {
            const z0 = zbf[i];
            if ((x > 0 && col[i - 1] && pid[i - 1] && pid[i - 1] !== pid[i] && !noInk[i - 1] && zbf[i - 1] - z0 > gap) ||
                (x < N - 1 && col[i + 1] && pid[i + 1] && pid[i + 1] !== pid[i] && !noInk[i + 1] && zbf[i + 1] - z0 > gap) ||
                (y > 0 && col[i - N] && pid[i - N] && pid[i - N] !== pid[i] && !noInk[i - N] && zbf[i - N] - z0 > gap) ||
                (y < N - 1 && col[i + N] && pid[i + N] && pid[i + N] !== pid[i] && !noInk[i + N] && zbf[i + N] - z0 > gap)) dc = INK;
          }
          data[i] = pal32[dc];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    clear();
    const t = ((frame % P) + P) % P;
    const ph = t * Math.PI * 2 / P;
    const rumble = (t % 12 < 6) ? 0 : 0.9;
    const spin = ph * 4;
    const lugOff = Math.floor(t * 0.8) % 6;
    const flash = 0.5 + 0.5 * Math.sin(ph * 4);
    const orgR = ["h", "O", "o", "P"];

    // Wide black continuous rubber tracks on both sides wrapping 4 steel bogie rollers each
    for (const sgn of [-1, 1]) {
      const ty = sgn * 11.2;
      box(0, ty, -1.5, 24.5, 4.2, 6.2, ["T", "t"], 4 + (sgn > 0 ? 1 : 0), {
        fn: (lx, ly, lz, nx, ny, nz, nd, hf) => {
          const idx = Math.floor((lx + 30 + (hf === 3 ? -lugOff : lugOff)) % 6);
          if (hf === 3 || hf === 1) return idx < 2 ? "t" : "T";
          if (hf === 2 && (Math.abs(lz) > 4.6 || Math.abs(lx) > 22.0)) return idx < 2 ? "t" : "T";
          return "T";
        }
      });
      if (sgn > 0) {
        for (const bx of [-16, -5.5, 5.5, 16]) {
          for (let dz = -3.6; dz <= 3.6; dz += 0.8) for (let dx = -3.6; dx <= 3.6; dx += 0.8) {
            const d = Math.hypot(dx, dz); if (d > 3.6) continue;
            const ang = Math.atan2(dz, dx) - spin;
            put3(bx + dx, ty + 4.4, -1.5 + dz, d < 1.3 ? "O" : Math.cos(ang * 4) > 0.2 ? "S" : "M", 8);
          }
        }
      }
    }

    // Rear slatted cargo bed + equipment crate
    const z = rumble;
    box(-11.5, 0, 9.2 + z, 11.5, 10.2, 4.5, ["h", "O", "M"], 12, {
      fn: (lx, ly, lz, nx, ny, nz, nd, hf) => {
        if (hf === 3) return "h";
        if (hf === 2) return (Math.round(lx + 15) % 5 === 0) ? "t" : lz > 2.8 ? "M" : "h";
        return "h";
      }
    });
    box(-13.5, 0, 15.8 + z, 5.8, 5.5, 2.8, ["M", "S"], 14);

    // Boxy angular orange forward cab facing +X
    box(9.5, 0, 14.2 + z, 10.5, 10.2, 9.6, orgR, 18, {
      fn: (lx, ly, lz, nx, ny, nz, nd, hf) => {
        if (hf === 3) return "P";
        if (hf === 1) {
          if (lz > 0.2 && lz < 6.4 && Math.abs(ly) < 7.8) return ly < -1.5 ? "W" : "c";
          if (Math.abs(lz + 3.2) < 0.8) return "M";
          return shade(orgR, nd);
        }
        if (hf === 2) {
          if (lz > 0.2 && lz < 6.4 && lx > -6.5 && lx < 7.0) return lx < -2 ? "S" : "c";
          if (Math.abs(lz + 3.2) < 0.8) return "M";
          return lz > 7.4 ? "o" : lz < -7.0 ? "h" : "O";
        }
        return shade(orgR, nd);
      }
    });

    // Rotating yellow roof warning beacon light
    cyl(9.5, 0, 23.8 + z, 28.2 + z, 2.8, 2.4, ["o", "Y", "W"], 24, {
      fn: (lx, ly, lz) => flash > 0.65 && lz > 1.0 ? "W" : flash > 0.35 ? "Y" : "o"
    });
    if (flash > 0.55) {
      for (const [dx, dy, dz] of [[5, 0, 0], [-5, 0, 0], [0, 5, 0], [0, -5, 0], [0, 0, 4.5]]) {
        put3(9.5 + dx, dy, 26.2 + z + dz, flash > 0.8 ? "W" : "Y", 25, 1, 255);
      }
    }

    flush(3.0);
    return canvas;
  };
})();
return snowcat_iso;
},
function(){
const paraglider_iso = (() => {
  // パラグライダー　12fps・48コマ（アイソメトリック）
  const pal = {
    K: "#181426", R: "#e8383e", O: "#f88626", Y: "#fcd438", G: "#44c662",
    c: "#30b8f0", B: "#3a62e0", V: "#984ade", W: "#ffffff", D: "#343c56",
    M: "#7682a2"
  };
  const stripes = ["R", "O", "Y", "G", "c", "B", "V"];
  const N = 82, P = 48, NN = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const col = new Uint8Array(NN), pid = new Uint8Array(NN), noInk = new Uint8Array(NN);
  const zbf = new Float32Array(NN);
  const pKeys = Object.keys(pal), pMap = {}, pal32 = new Uint32Array(pKeys.length + 1);
  for (let i = 0; i < pKeys.length; i++) {
    const k = pKeys[i]; pMap[k] = i + 1;
    const n = parseInt(pal[k].slice(1), 16);
    pal32[i + 1] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const INK = pMap.K;
  const S = 0.96, CX = 41, CY = 46;
  function clear() { col.fill(0); pid.fill(0); noInk.fill(0); zbf.fill(-1e9); data.fill(0); }
  function put3(x, y, z, c, part, nk = 0) {
    const px = Math.round(CX + (x - y) * S), py = Math.round(CY + (x + y) * 0.5 * S - z * S);
    if (px < 1 || px >= N - 1 || py < 1 || py >= N - 1) return;
    const i = py * N + px; if (z <= zbf[i]) return;
    zbf[i] = z; col[i] = pMap[c]; pid[i] = part; noInk[i] = nk;
  }
  function seg(a, b, c, part) {
    const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 1.8));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      put3(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, c, part, 1);
    }
  }
  function flush(gap = 3.5) {
    for (let y = 0; y < N; y++) {
      const row = y * N;
      for (let x = 0; x < N; x++) {
        const i = row + x, c = col[i];
        if (!c) {
          if ((x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) || (y > 0 && col[i - N]) || (y < N - 1 && col[i + N])) data[i] = pal32[INK];
        } else {
          let dc = c;
          if (!noInk[i] && pid[i] > 0) {
            const z0 = zbf[i];
            if ((x > 0 && col[i - 1] && pid[i - 1] && pid[i - 1] !== pid[i] && !noInk[i - 1] && zbf[i - 1] - z0 > gap) ||
                (x < N - 1 && col[i + 1] && pid[i + 1] && pid[i + 1] !== pid[i] && !noInk[i + 1] && zbf[i + 1] - z0 > gap) ||
                (y > 0 && col[i - N] && pid[i - N] && pid[i - N] !== pid[i] && !noInk[i - N] && zbf[i - N] - z0 > gap) ||
                (y < N - 1 && col[i + N] && pid[i + N] && pid[i + N] !== pid[i] && !noInk[i + N] && zbf[i + N] - z0 > gap)) dc = INK;
          }
          data[i] = pal32[dc];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    clear();
    const t = ((frame % P) + P) % P;
    const ph = t * Math.PI * 2 / P;
    const swell = Math.sin(ph * 2) * 2.2;
    const swing = Math.sin(ph) * 6.5;

    const seatX = swing, seatY = 0, seatZ = -19.0 + Math.abs(swing) * 0.18;

    // Suspension cords fanning from rainbow arched canopy underside down to seat pod
    for (const u of [0.10, 0.26, 0.42, 0.58, 0.74, 0.90]) {
      const ang = (u - 0.5) * 2.15;
      const wy = Math.sin(ang) * 26.5;
      const wz = 22.0 - (1 - Math.cos(ang)) * 16.0;
      seg([3.5, wy, wz], [seatX + 1, seatY, seatZ + 3.5], "D", 5);
      seg([-3.5, wy, wz], [seatX - 1, seatY, seatZ + 3.5], "D", 5);
    }

    // Thick arched rainbow half-moon wing canopy curving overhead (+X forward!)
    const SU = 68, SV = 26;
    for (let iu = 0; iu <= SU; iu++) {
      const u = iu / SU; // 0 (-Y wingtip) -> 1 (+Y wingtip)
      const ang = (u - 0.5) * 2.22;
      const idx = Math.min(6, Math.max(0, Math.floor(u * 7)));
      const seam = ((u * 7) % 1) < 0.08;
      const arcR = 28.0 + Math.cos(ang) * swell * 0.65;
      const y = Math.sin(ang) * arcR;
      const archZ = 27.5 - (1 - Math.cos(ang)) * 16.5 + swell * 0.4;
      const chord = 15.0 * (0.45 + 0.55 * Math.cos(ang * 0.95));
      for (let iv = 0; iv <= SV; iv++) {
        const v = iv / SV; // 0 rear (-X) -> 1 leading edge (+X)
        const x = (v - 0.5) * chord;
        const puff = Math.sin(v * Math.PI) * 3.8 + (seam ? -0.6 : 0);
        const topC = seam ? "D" : (v > 0.72 && iu % 3 !== 0) ? "W" : stripes[idx];
        put3(x, y, archZ + puff, topC, 12);
        if (iv === SV || iv === 0 || iu === 0 || iu === SU) {
          for (let h = -2.2; h <= puff; h += 0.7) put3(x, y, archZ + h, seam ? "D" : stripes[idx], 12);
        }
      }
    }

    // Compact dark hanging harness seat pod facing +X (no person!)
    for (let dx = -5; dx <= 5; dx += 0.7) for (let dy = -3.8; dy <= 3.8; dy += 0.7) {
      for (let dz = -2.8; dz <= 2.8; dz += 0.7) {
        if (dx * dx / 25 + dy * dy / 14 + dz * dz / 8 <= 1) {
          put3(seatX + dx, seatY + dy, seatZ + dz, dz > 1.0 ? "M" : "D", 20);
        }
      }
    }
    // Backrest strap seat frame
    for (let dy = -3.2; dy <= 3.2; dy += 0.8) for (let dz = 1.5; dz <= 6.2; dz += 0.75) {
      put3(seatX - 2.6, seatY + dy, seatZ + dz, dz > 5.0 ? "M" : "D", 21);
    }

    flush(3.5);
    return canvas;
  };
})();
return paraglider_iso;
},
function(){
const balancewheel_iso = (() => {
  // 立ち乗り二輪車　12fps・48コマ（アイソメトリック）
  const pal = {
    K: "#161626", T: "#222634", t: "#444c62", M: "#7686a2", S: "#bacae4",
    W: "#f4f8ff", G: "#30d692", c: "#44a2f0"
  };
  const N = 82, P = 48, NN = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const col = new Uint8Array(NN), pid = new Uint8Array(NN), noInk = new Uint8Array(NN);
  const zbf = new Float32Array(NN);
  const pKeys = Object.keys(pal), pMap = {}, pal32 = new Uint32Array(pKeys.length + 1);
  for (let i = 0; i < pKeys.length; i++) {
    const k = pKeys[i]; pMap[k] = i + 1;
    const n = parseInt(pal[k].slice(1), 16);
    pal32[i + 1] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const INK = pMap.K;
  const S = 0.96, CX = 41, CY = 52;
  function clear() { col.fill(0); pid.fill(0); noInk.fill(0); zbf.fill(-1e9); data.fill(0); }
  function put3(x, y, z, c, part, nk = 0) {
    const px = Math.round(CX + (x - y) * S), py = Math.round(CY + (x + y) * 0.5 * S - z * S);
    if (px < 1 || px >= N - 1 || py < 1 || py >= N - 1) return;
    const i = py * N + px; if (z <= zbf[i]) return;
    zbf[i] = z; col[i] = pMap[c]; pid[i] = part; noInk[i] = nk;
  }
  function seg(a, b, r, c, part) {
    const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 2.0));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u, z = a[2] + (b[2] - a[2]) * u;
      for (let dz = -r; dz <= r; dz += 0.65) for (let dy = -r; dy <= r; dy += 0.65) {
        if (dy * dy + dz * dz <= r * r + 0.1) put3(x, y + dy, z + dz, typeof c === "function" ? c(u, dy, dz) : c, part);
      }
    }
  }
  function drawWheel(wy, spin, part) {
    const rad = 12.2, hw = 2.6;
    for (let dy = -hw; dy <= hw; dy += 0.85) for (let a = 0; a < 56; a++) {
      const ang = (a / 56) * Math.PI * 2;
      const lug = Math.sin((ang - spin) * 8) > 0.3;
      put3(Math.cos(ang) * rad, wy + dy, 0 + Math.sin(ang) * rad, lug ? "t" : "T", part);
    }
    const fy = wy > 0 ? wy + hw : wy - hw;
    for (let dz = -rad + 0.5; dz <= rad - 0.5; dz += 0.8) for (let dx = -rad + 0.5; dx <= rad - 0.5; dx += 0.8) {
      const d = Math.hypot(dx, dz); if (d > rad - 0.5) continue;
      const rel = d / rad, ang = Math.atan2(dz, dx) - spin;
      const c = rel > 0.72 ? "T" : rel > 0.62 ? "c" : rel < 0.18 ? "M" : Math.cos(ang * 5) > 0.25 ? "W" : "S";
      put3(dx, fy, dz, c, part);
    }
  }
  function flush(gap = 3.2) {
    for (let y = 0; y < N; y++) {
      const row = y * N;
      for (let x = 0; x < N; x++) {
        const i = row + x, c = col[i];
        if (!c) {
          if ((x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) || (y > 0 && col[i - N]) || (y < N - 1 && col[i + N])) data[i] = pal32[INK];
        } else {
          let dc = c;
          if (!noInk[i] && pid[i] > 0) {
            const z0 = zbf[i];
            if ((x > 0 && col[i - 1] && pid[i - 1] && pid[i - 1] !== pid[i] && !noInk[i - 1] && zbf[i - 1] - z0 > gap) ||
                (x < N - 1 && col[i + 1] && pid[i + 1] && pid[i + 1] !== pid[i] && !noInk[i + 1] && zbf[i + 1] - z0 > gap) ||
                (y > 0 && col[i - N] && pid[i - N] && pid[i - N] !== pid[i] && !noInk[i - N] && zbf[i - N] - z0 > gap) ||
                (y < N - 1 && col[i + N] && pid[i + N] && pid[i + N] !== pid[i] && !noInk[i + N] && zbf[i + N] - z0 > gap)) dc = INK;
          }
          data[i] = pal32[dc];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    clear();
    const t = ((frame % P) + P) % P;
    const ph = t * Math.PI * 2 / P;
    const lean = 0.22 * (0.5 - 0.5 * Math.cos(ph));
    const spin = ph * 4;

    // Far & near large flanking black tires
    drawWheel(-14.5, spin, 2);
    drawWheel(14.5, spin, 4);

    // Standing platform deck between wheels
    for (let x = -9.5; x <= 9.5; x += 0.85) for (let y = -12.0; y <= 12.0; y += 0.85) {
      put3(x, y, 1.5, Math.abs(x) < 7.5 && Math.abs(y) < 10 ? "t" : "T", 8);
      if (x > 8.5 || y > 11.0 || x < -8.5) {
        for (let z = -3.0; z <= 1.5; z += 0.8) put3(x, y, z, "T", 8);
      }
    }
    // Tiny green battery LED at base of stem
    for (let dy = -1.3; dy <= 1.3; dy += 0.7) for (let dz = -1.3; dz <= 1.3; dz += 0.7) {
      put3(9.6, dy, 0.2 + dz, t % 12 < 6 ? "G" : "c", 10, 1);
    }

    // Long silver handlebar column leaning gently forward (+X) & returning upright
    const tx = Math.sin(lean) * 38.0;
    const tz = 1.5 + Math.cos(lean) * 38.0;
    seg([5.5, 0, 1.5], [5.5 + tx, 0, tz], 1.7, (u, dy, dz) => dy < -0.5 ? "W" : dy > 0.7 ? "M" : "S", 14);
    // T-handlebar grip bar across top
    seg([5.5 + tx, -12.0, tz], [5.5 + tx, 12.0, tz], 1.6, (u) => (u < 0.24 || u > 0.76) ? "T" : "S", 16);

    flush(3.2);
    return canvas;
  };
})();
return balancewheel_iso;
}
]);
