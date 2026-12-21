window.pixelBatch("2941-iso",[
function(){
const microscopeslide_iso = (() => {
  // プレパラート　12fps・48コマ（アイソメトリック）
  const pal = {
    K: "#161a30", S: "#88a6ce", A: "#c2dcf4", a: "#e8f4ff", W: "#ffffff",
    c: "#6a92c6", n: "#183e94", B: "#2a72da", b: "#62b2f8", e: "#b0e2ff"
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
  const S = 0.80, CX = 41, CY = 42;
  function clear() { col.fill(0); pid.fill(0); noInk.fill(0); zbf.fill(-1e9); data.fill(0); }
  function put3(x, y, z, c, part) {
    const px = Math.round(CX + (x - y) * S), py = Math.round(CY + (x + y) * 0.5 * S - z * S);
    if (px < 1 || px >= N - 1 || py < 1 || py >= N - 1) return;
    const i = py * N + px; if (z <= zbf[i]) return;
    zbf[i] = z; col[i] = pMap[c]; pid[i] = part;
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
  function box(mx, my, mz, hx, hy, hz, part, fn) {
    const bb = projBounds(mx - hx, my - hy, mz - hz, mx + hx, my + hy, mz + hz);
    for (let py = bb[2]; py <= bb[3]; py++) for (let px = bb[0]; px <= bb[1]; px++) {
      const [rx, ry] = ray(px, py), ox = rx - mx, oy = ry - my, oz = -mz;
      let t0 = -1e9, t1 = 1e9, hf = 0;
      let a = -hx - ox, b = hx - ox;
      if (a > t0) t0 = a; if (b < t1) { t1 = b; hf = 1; }
      a = -hy - oy; b = hy - oy;
      if (a > t0) t0 = a; if (b < t1) { t1 = b; hf = 2; }
      a = -hz - oz; b = hz - oz;
      if (a > t0) t0 = a; if (b < t1) { t1 = b; hf = 3; }
      if (t0 > t1 || t1 <= zbf[py * N + px]) continue;
      const c = fn(ox + t1, oy + t1, oz + t1, hf);
      if (c !== null) {
        const i = py * N + px;
        zbf[i] = t1; col[i] = pMap[c]; pid[i] = part;
      }
    }
  }

  return function(frame = 0) {
    clear();
    const t = ((frame % P) + P) % P;
    const ph = t * Math.PI * 2 / P;
    const sheenPos = -40 + (t / P) * 80;
    const wx = Math.sin(ph) * 1.4;
    const wy = Math.cos(ph * 2) * 1.0;

    // 3D beveled rectangular clear glass microscope slide (no text!)
    box(0, 0, -2.0, 29.0, 12.2, 2.2, 10, (lx, ly, lz, hf) => {
      const diag = (lx - sheenPos) + ly * 0.7;
      if (hf === 3) {
        if (Math.abs(diag) < 2.6 || Math.abs(diag - 5.5) < 1.1) return "W";
        if (lx < -19.5) return Math.abs(lx + 19.5) < 0.7 ? "S" : "a";
        // Blue stained biological cell specimen centered under coverslip!
        const cx = (lx - 4.0 - wx) / 6.8, cy = (ly - wy) / 5.4, d2 = cx * cx + cy * cy;
        if (d2 <= 1.0) {
          if (Math.hypot(cx + 0.25, cy + 0.15) < 0.34) return "n";
          if (Math.hypot(cx - 0.35, cy - 0.2) < 0.20) return "n";
          return d2 > 0.72 ? "e" : d2 > 0.45 ? "b" : "B";
        }
        // Coverslip rim square highlight
        const onSlip = Math.abs(lx - 4.0) <= 10.5 && Math.abs(ly) <= 9.2;
        const rimSlip = onSlip && (Math.abs(Math.abs(lx - 4.0) - 10.5) < 0.8 || Math.abs(Math.abs(ly) - 9.2) < 0.8);
        if (rimSlip) return (lx < 4.0 || ly < 0) ? "W" : "c";
        if (Math.abs(ly) > 11.2 || Math.abs(lx) > 28.0) return "S";
        return onSlip ? "a" : "A";
      }
      if (hf === 2) return lz > 0 ? "c" : "S";
      return "S";
    });

    // Tiny raised glass coverslip thickness border floating slightly on top
    for (let x = -6.5; x <= 14.5; x += 0.8) {
      put3(x, 9.2, 0.9, "c", 14);
      put3(x, -9.2, 0.9, "W", 14);
    }
    for (let y = -9.2; y <= 9.2; y += 0.8) {
      put3(14.5, y, 0.9, "c", 14);
      put3(-6.5, y, 0.9, "W", 14);
    }

    for (let y = 0; y < N; y++) {
      const row = y * N;
      for (let x = 0; x < N; x++) {
        const i = row + x, c = col[i];
        if (!c) {
          if ((x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) || (y > 0 && col[i - N]) || (y < N - 1 && col[i + N])) data[i] = pal32[INK];
        } else data[i] = pal32[c];
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return microscopeslide_iso;
},
function(){
const barmagnet_iso = (() => {
  // 棒磁石　12fps・48コマ（アイソメトリック）
  const pal = {
    K: "#161224", r: "#881622", R: "#d62a30", P: "#fc726c", b: "#123e98",
    B: "#2472e0", s: "#68bafc", c: "#229ae4", e: "#92e8ff", W: "#ffffff"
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
  const S = 0.85, CX = 41, CY = 41;
  function clear() { col.fill(0); pid.fill(0); noInk.fill(0); outC.fill(0); zbf.fill(-1e9); data.fill(0); }
  function put3(x, y, z, c, oc = 0, nk = 0) {
    const px = Math.round(CX + (x - y) * S), py = Math.round(CY + (x + y) * 0.5 * S - z * S);
    if (px < 1 || px >= N - 1 || py < 1 || py >= N - 1) return;
    const i = py * N + px;
    const d = x + y + z;
    if (d <= zbf[i]) return;
    zbf[i] = d; col[i] = pMap[c]; outC[i] = oc || INK; noInk[i] = nk;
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
  function box(mx, my, mz, hx, hy, hz, fn) {
    const bb = projBounds(mx - hx, my - hy, mz - hz, mx + hx, my + hy, mz + hz);
    for (let py = bb[2]; py <= bb[3]; py++) for (let px = bb[0]; px <= bb[1]; px++) {
      const [rx, ry] = ray(px, py), ox = rx - mx, oy = ry - my, oz = -mz;
      let t0 = -1e9, t1 = 1e9, hf = 0;
      let a = -hx - ox, b = hx - ox;
      if (a > t0) t0 = a; if (b < t1) { t1 = b; hf = 1; }
      a = -hy - oy; b = hy - oy;
      if (a > t0) t0 = a; if (b < t1) { t1 = b; hf = 2; }
      a = -hz - oz; b = hz - oz;
      if (a > t0) t0 = a; if (b < t1) { t1 = b; hf = 3; }
      if (t0 > t1) continue;
      const wx = rx + t1, wy = ry + t1, wz = t1;
      const dep = wx + wy + wz;
      const i = py * N + px;
      if (dep <= zbf[i]) continue;
      const c = fn(ox + t1, oy + t1, oz + t1, hf);
      if (c !== null) { zbf[i] = dep; col[i] = pMap[c]; outC[i] = INK; }
    }
  }

  return function(frame = 0) {
    clear();
    const t = ((frame % P) + P) % P;
    const flow = t / P;

    // 4 animated 3D dotted cyan magnetic field loops arcing RED (-X) -> BLUE (+X)
    const loops = [
      { ry: 22, rz: 0, dir: 1, dots: 14 },
      { ry: 22, rz: 0, dir: -1, dots: 14 },
      { ry: 0, rz: 21, dir: 1, dots: 14 },
      { ry: 0, rz: 21, dir: -1, dots: 14 }
    ];
    for (const lp of loops) {
      for (let k = 0; k < lp.dots; k++) {
        const u = ((k / lp.dots) + flow) % 1;
        const ang = Math.PI * (1 - u);
        const fx = Math.cos(ang) * 24.5;
        const fy = lp.dir * Math.sin(ang) * lp.ry + (lp.ry > 0 ? lp.dir * 5.5 : 0);
        const fz = lp.dir * Math.sin(ang) * lp.rz + (lp.rz > 0 ? lp.dir * 4.5 : 0);
        const nearMid = Math.abs(u - 0.5) < 0.16;
        const colC = nearMid ? "W" : (k % 2 === 0 ? "e" : "c");
        put3(fx, fy, fz, colC, 255, 1);
        put3(fx + (u < 0.5 ? -0.9 : 0.9), fy, fz, "c", 255, 1);
      }
    }

    // Classic chunky 3D rectangular bar magnet (LEFT red, RIGHT blue, NO text!)
    box(0, 0, 0, 19.5, 7.2, 6.2, (lx, ly, lz, hf) => {
      if (Math.abs(lx) < 0.7) return "K";
      const left = lx < 0;
      if (hf === 3) return left ? "P" : "s";
      if (hf === 2) return lz < -2.2 ? (left ? "r" : "b") : (left ? "R" : "B");
      if (hf === 1) return "b";
      return left ? "R" : "B";
    });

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
        } else data[i] = pal32[c];
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return barmagnet_iso;
},
function(){
const newtoncradle_iso = (() => {
  // ニュートンのゆりかご　12fps・48コマ（アイソメトリック）
  const pal = {
    K: "#161626", D: "#2a2e42", M: "#62708e", S: "#a4b6d4", A: "#d8e4f6",
    W: "#ffffff", c: "#7aceff"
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
  const S = 0.96, CX = 41, CY = 46;
  const LX = -0.42, LY = 0.36, LZ = 0.83;
  function clear() { col.fill(0); pid.fill(0); noInk.fill(0); zbf.fill(-1e9); data.fill(0); }
  function put3(x, y, z, c, part, nk = 0) {
    const px = Math.round(CX + (x - y) * S), py = Math.round(CY + (x + y) * 0.5 * S - z * S);
    if (px < 1 || px >= N - 1 || py < 1 || py >= N - 1) return;
    const i = py * N + px; if (z <= zbf[i]) return;
    zbf[i] = z; col[i] = pMap[c]; pid[i] = part; noInk[i] = nk;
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
  function box(mx, my, mz, hx, hy, hz, part) {
    const bb = projBounds(mx - hx, my - hy, mz - hz, mx + hx, my + hy, mz + hz);
    for (let py = bb[2]; py <= bb[3]; py++) for (let px = bb[0]; px <= bb[1]; px++) {
      const [rx, ry] = ray(px, py), ox = rx - mx, oy = ry - my, oz = -mz;
      let t0 = -1e9, t1 = 1e9, hf = 0;
      let a = -hx - ox, b = hx - ox;
      if (a > t0) t0 = a; if (b < t1) { t1 = b; hf = 1; }
      a = -hy - oy; b = hy - oy;
      if (a > t0) t0 = a; if (b < t1) { t1 = b; hf = 2; }
      a = -hz - oz; b = hz - oz;
      if (a > t0) t0 = a; if (b < t1) { t1 = b; hf = 3; }
      if (t0 > t1 || t1 <= zbf[py * N + px]) continue;
      const i = py * N + px;
      zbf[i] = t1; col[i] = pMap[hf === 3 ? "M" : hf === 2 ? "D" : "K"]; pid[i] = part;
    }
  }
  function sphere(mx, my, mz, rad, part) {
    const bb = projBounds(mx - rad, my - rad, mz - rad, mx + rad, my + rad, mz + rad);
    const inv = 1 / (rad * rad), A = inv * 3;
    for (let py = bb[2]; py <= bb[3]; py++) for (let px = bb[0]; px <= bb[1]; px++) {
      const [sx, sy] = ray(px, py), ox = sx - mx, oy = sy - my, oz = -mz;
      const B = (ox + oy + oz) * inv, C = (ox * ox + oy * oy + oz * oz) * inv - 1, d = B * B - A * C;
      if (d < 0) continue;
      const t = (-B + Math.sqrt(d)) / A;
      if (t <= zbf[py * N + px]) continue;
      const nx = (ox + t) / rad, ny = (oy + t) / rad, nz = (oz + t) / rad;
      const nd = nx * LX + ny * LY + nz * LZ;
      const i = py * N + px;
      zbf[i] = t; col[i] = pMap[nd > 0.65 ? "W" : nd > 0.25 ? "A" : nd > -0.15 ? "S" : "M"]; pid[i] = part;
    }
  }
  function seg(a, b, r, c, part, nk = 0) {
    const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 2.0));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u, z = a[2] + (b[2] - a[2]) * u;
      if (r <= 0.5) put3(x, y, z, c, part, nk);
      else for (let dy = -r; dy <= r; dy += 0.7) for (let dz = -r; dz <= r; dz += 0.7) {
        if (dy * dy + dz * dz <= r * r + 0.1) put3(x, y + dy, z + dz, typeof c === "function" ? c(dz) : c, part, nk);
      }
    }
  }

  return function(frame = 0) {
    clear();
    const t = ((frame % P) + P) % P;
    const ph = t * Math.PI * 2 / P + 1.0;
    const s = Math.sin(ph);
    const lAng = s < 0 ? s * 0.52 : 0;
    const rAng = s > 0 ? s * 0.52 : 0;
    const topZ = 24.0, len = 25.5, bR = 3.5;

    // Dark base tray
    box(0, 0, -14.5, 23.0, 12.2, 2.2, 4);

    // Back silver frame rail & twin upright pillars (-Y)
    seg([-20, -9.8, -12.5], [-19, -9.8, topZ], 1.4, (dz) => dz > 0 ? "A" : "S", 6);
    seg([20, -9.8, -12.5], [19, -9.8, topZ], 1.4, (dz) => dz > 0 ? "A" : "M", 7);
    seg([-19, -9.8, topZ], [19, -9.8, topZ], 1.5, (dz) => dz > 0 ? "W" : "S", 8);

    // 5 steel spheres suspended on V-cords swinging left/right alternately
    const restX = [-14.0, -7.0, 0.0, 7.0, 14.0];
    const angs = [lAng, 0, 0, 0, rAng];
    for (let k = 0; k < 5; k++) {
      const ax = restX[k], ang = angs[k];
      const bx = ax + Math.sin(ang) * len;
      const bz = topZ - Math.cos(ang) * len;
      seg([ax, -9.8, topZ], [bx, 0, bz], 0.4, "D", 10, 1);
      seg([ax, 9.8, topZ], [bx, 0, bz], 0.4, "M", 10, 1);
      sphere(bx, 0, bz, bR, 12 + k);
    }

    // Impact spark glint
    if (Math.abs(s) < 0.14) {
      const ix = s <= 0 ? -10.5 : 10.5;
      put3(ix, 3.0, topZ - len, "c", 20, 1);
      put3(ix, 3.0, topZ - len + 2.0, "W", 20, 1);
      put3(ix, 3.0, topZ - len - 2.0, "W", 20, 1);
    }

    // Front silver frame rail & twin upright pillars (+Y)
    seg([-20, 9.8, -12.5], [-19, 9.8, topZ], 1.4, (dz) => dz > 0 ? "W" : "S", 24);
    seg([20, 9.8, -12.5], [19, 9.8, topZ], 1.4, (dz) => dz > 0 ? "A" : "S", 25);
    seg([-19, 9.8, topZ], [19, 9.8, topZ], 1.5, (dz) => dz > 0 ? "W" : "S", 26);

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
            if ((x > 0 && col[i - 1] && pid[i - 1] && pid[i - 1] !== pid[i] && !noInk[i - 1] && zbf[i - 1] - z0 > 3.2) ||
                (x < N - 1 && col[i + 1] && pid[i + 1] && pid[i + 1] !== pid[i] && !noInk[i + 1] && zbf[i + 1] - z0 > 3.2) ||
                (y > 0 && col[i - N] && pid[i - N] && pid[i - N] !== pid[i] && !noInk[i - N] && zbf[i - N] - z0 > 3.2) ||
                (y < N - 1 && col[i + N] && pid[i + N] && pid[i + N] !== pid[i] && !noInk[i + N] && zbf[i + N] - z0 > 3.2)) dc = INK;
          }
          data[i] = pal32[dc];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return newtoncradle_iso;
},
function(){
const electroscope_iso = (() => {
  // 箔検電器　12fps・48コマ（アイソメトリック）
  const pal = {
    K: "#16162a", D: "#303446", M: "#7a8aa8", S: "#c2d2ea", A: "#e8f4ff",
    W: "#ffffff", g: "#ba8616", G: "#f8cc34", Y: "#fff498",
    c: "#2aa8f6", e: "#b0f2ff"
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
  const S = 0.96, CX = 41, CY = 46;
  const LX = -0.42, LY = 0.36, LZ = 0.83;
  function clear() { col.fill(0); pid.fill(0); noInk.fill(0); zbf.fill(-1e9); data.fill(0); }
  function put(x, y, t, c, part, nk = 0) {
    if (x < 1 || x >= N - 1 || y < 1 || y >= N - 1) return;
    const i = y * N + x; if (t <= zbf[i]) return;
    const ci = typeof c === "number" ? c : pMap[c]; if (!ci) return;
    zbf[i] = t; col[i] = ci; pid[i] = part; noInk[i] = nk;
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
  function cyl(mx, my, z0, z1, r0, r1, part, fn) {
    const h = z1 - z0, rm = Math.max(r0, r1), bb = projBounds(mx - rm, my - rm, z0, mx + rm, my + rm, z1), k = (r1 - r0) / h;
    for (let py = bb[2]; py <= bb[3]; py++) for (let px = bb[0]; px <= bb[1]; px++) {
      const [sx, sy] = ray(px, py), ox = sx - mx, oy = sy - my;
      const tc = z1, cx1 = ox + tc, cy1 = oy + tc;
      if (cx1 * cx1 + cy1 * cy1 <= r1 * r1 && tc > zbf[py * N + px]) put(px, py, tc, fn(cx1, cy1, h, LZ, true), part);
      const rb = r0 - k * z0, A = 2 - k * k, B = ox + oy - rb * k, C = ox * ox + oy * oy - rb * rb, disc = B * B - A * C;
      if (disc >= 0 && Math.abs(A) > 1e-6) {
        const t = (-B + Math.sqrt(disc)) / A;
        if (t >= z0 && t <= z1 && t > zbf[py * N + px]) {
          const lx = ox + t, ly = oy + t, lz = t - z0, rad = r0 + k * lz;
          let nx = lx, ny = ly, nz = -k * rad; const nl = Math.hypot(nx, ny, nz) || 1;
          put(px, py, t, fn(lx, ly, lz, (nx * LX + ny * LY + nz * LZ) / nl, false), part);
        }
      }
    }
  }

  return function(frame = 0) {
    clear();
    const t = ((frame % P) + P) % P;
    const ph = t * Math.PI * 2 / P + Math.PI * 0.45;
    const charge = Math.max(0, Math.sin(ph));
    const spread = 0.09 + charge * 0.58;

    // Dark base ring under round flask
    cyl(0, 0, -22, -16, 13.5, 12.8, 5, (lx, ly, lz, nd, top) => top ? "M" : nd > 0.25 ? "M" : "D");

    // Clear round glass jar sphere centered on screen (41, 45), R = 21
    const cx = 41, cy = 45, R = 20.5;
    for (let j = Math.floor(cy - R); j <= Math.ceil(cy + R); j++) {
      const ny = (j - cy) / R;
      for (let i = Math.floor(cx - R); i <= Math.ceil(cx + R); i++) {
        const nx = (i - cx) / R, nd = nx * nx + ny * ny;
        if (nd > 1.0) continue;
        put(i, j, 40, nd > 0.86 ? ((nx + ny < 0) ? "W" : "S") : "A", 10);
      }
    }

    // Neck & dark rubber stopper
    cyl(0, 0, 14, 24, 7.2, 7.2, 12, (lx, ly, lz, nd) => nd > 0.5 ? "W" : nd < -0.2 ? "S" : "A");
    cyl(0, 0, 21, 27, 6.2, 5.8, 13, (lx, ly, lz, nd, top) => top ? "M" : nd > 0.2 ? "M" : "D");

    // Internal conductor metal rod descending inside glass jar
    for (let j = 16; j <= 43; j++) {
      put(cx - 1, j, 60, "W", 15, 1);
      put(cx, j, 60, "S", 15, 1);
      put(cx + 1, j, 60, "M", 15, 1);
    }

    // Two gleaming golden foil leaves opening into inverted-V!
    const len = 14.5;
    for (const sgn of [-1, 1]) {
      for (let s = 0; s <= 18; s++) {
        const u = s / 18;
        const fx = cx + sgn * (1.2 + Math.sin(spread) * len * u);
        const fy = 43 + Math.cos(spread) * len * u;
        for (let dx = -1.6; dx <= 1.6; dx += 0.7) {
          const ix = Math.round(fx + dx), iy = Math.round(fy);
          put(ix, iy, 65, u < 0.3 ? "Y" : dx > 0.5 ? "g" : "G", 18, 1);
        }
      }
    }

    // Glossy glass reflection arc on upper-left shoulder
    for (let k = 0; k <= 10; k++) {
      const a = 3.5 + k * 0.09;
      put(Math.round(cx + Math.cos(a) * 15.8), Math.round(cy + Math.sin(a) * 15.2), 75, "W", 20, 1);
    }

    // Flat top silver collector metal disc
    cyl(0, 0, 27, 30.5, 14.5, 14.5, 22, (lx, ly, lz, nd, top) => {
      if (top) {
        const d = Math.hypot(lx, ly);
        return d < 5.0 ? "W" : d < 10.5 ? "S" : "A";
      }
      return nd > 0.25 ? "S" : "M";
    });

    // Tiny glowing cyan-blue spark when charged!
    if (charge > 0.2) {
      const sx = cx + 9, sy = 14;
      const r = charge > 0.7 ? 3 : 2;
      put(sx, sy, 90, "W", 25, 1);
      for (let d = 1; d <= r; d++) {
        put(sx - d, sy, 90, "e", 25, 1); put(sx + d, sy, 90, "e", 25, 1);
        put(sx, sy - d, 90, "e", 25, 1); put(sx, sy + d, 90, "c", 25, 1);
      }
    }

    for (let y = 0; y < N; y++) {
      const row = y * N;
      for (let x = 0; x < N; x++) {
        const i = row + x, c = col[i];
        if (!c) {
          if ((x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) || (y > 0 && col[i - N]) || (y < N - 1 && col[i + N])) data[i] = pal32[INK];
        } else data[i] = pal32[c];
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electroscope_iso;
},
function(){
const geigercounter_iso = (() => {
  // 放射線測定器　12fps・48コマ（アイソメトリック）
  const pal = {
    K: "#1a1420", y: "#b07a10", Y: "#eeba24", g: "#ffe45c", W: "#fffcf4",
    S: "#c2cee0", D: "#262a38", M: "#58607a", R: "#d62630", P: "#ff766c"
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
  const S = 0.94, CX = 41, CY = 46;
  const LX = -0.42, LY = 0.36, LZ = 0.83;
  function clear() { col.fill(0); pid.fill(0); noInk.fill(0); zbf.fill(-1e9); data.fill(0); }
  function put3(x, y, z, c, part, nk = 0) {
    const px = Math.round(CX + (x - y) * S), py = Math.round(CY + (x + y) * 0.5 * S - z * S);
    if (px < 1 || px >= N - 1 || py < 1 || py >= N - 1) return;
    const i = py * N + px; if (z <= zbf[i]) return;
    zbf[i] = z; col[i] = pMap[c]; pid[i] = part; noInk[i] = nk;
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
  function box(mx, my, mz, hx, hy, hz, part, fn) {
    const bb = projBounds(mx - hx, my - hy, mz - hz, mx + hx, my + hy, mz + hz);
    for (let py = bb[2]; py <= bb[3]; py++) for (let px = bb[0]; px <= bb[1]; px++) {
      const [rx, ry] = ray(px, py), ox = rx - mx, oy = ry - my, oz = -mz;
      let t0 = -1e9, t1 = 1e9, hf = 0;
      let a = -hx - ox, b = hx - ox;
      if (a > t0) t0 = a; if (b < t1) { t1 = b; hf = 1; }
      a = -hy - oy; b = hy - oy;
      if (a > t0) t0 = a; if (b < t1) { t1 = b; hf = 2; }
      a = -hz - oz; b = hz - oz;
      if (a > t0) t0 = a; if (b < t1) { t1 = b; hf = 3; }
      if (t0 > t1 || t1 <= zbf[py * N + px]) continue;
      const c = fn(ox + t1, oy + t1, oz + t1, hf);
      if (c !== null) {
        const i = py * N + px;
        zbf[i] = t1; col[i] = pMap[c]; pid[i] = part;
      }
    }
  }
  function cyl(mx, my, z0, z1, r0, r1, part, fn) {
    const h = z1 - z0, rm = Math.max(r0, r1), bb = projBounds(mx - rm, my - rm, z0, mx + rm, my + rm, z1), k = (r1 - r0) / h;
    for (let py = bb[2]; py <= bb[3]; py++) for (let px = bb[0]; px <= bb[1]; px++) {
      const [sx, sy] = ray(px, py), ox = sx - mx, oy = sy - my;
      const tc = z1, cx1 = ox + tc, cy1 = oy + tc;
      if (cx1 * cx1 + cy1 * cy1 <= r1 * r1 && tc > zbf[py * N + px]) {
        const i = py * N + px; zbf[i] = tc; col[i] = pMap[fn(cx1, cy1, h, LZ, true)]; pid[i] = part;
      }
      const rb = r0 - k * z0, A = 2 - k * k, B = ox + oy - rb * k, C = ox * ox + oy * oy - rb * rb, disc = B * B - A * C;
      if (disc >= 0 && Math.abs(A) > 1e-6) {
        const t = (-B + Math.sqrt(disc)) / A;
        if (t >= z0 && t <= z1 && t > zbf[py * N + px]) {
          const lx = ox + t, ly = oy + t, lz = t - z0, rad = r0 + k * lz;
          let nx = lx, ny = ly, nz = -k * rad; const nl = Math.hypot(nx, ny, nz) || 1;
          const i = py * N + px; zbf[i] = t; col[i] = pMap[fn(lx, ly, lz, (nx * LX + ny * LY + nz * LZ) / nl, false)]; pid[i] = part;
        }
      }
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

  return function(frame = 0) {
    clear();
    const t = ((frame % P) + P) % P;
    const ph = t * Math.PI * 2 / P;
    const twitch = Math.sin(ph * 5) * 0.45 + Math.sin(ph * 11) * 0.25 + 0.1;
    const blink = (t % 6 < 3);

    // Curved black cable connecting yellow meter box to standing cylindrical wand probe
    for (let k = 0; k <= 34; k++) {
      const u = k / 34;
      const cx0 = 8 + u * 16;
      const cy0 = 4 - u * 10 + Math.sin(u * Math.PI) * 8;
      const cz0 = -10 + Math.sin(u * Math.PI) * -5;
      put3(cx0, cy0, cz0, "D", 4, 1);
      put3(cx0, cy0, cz0 + 0.9, "D", 4, 1);
    }

    // Black cylindrical wand probe detector standing on right (+X, -Y)
    cyl(22, -7, -12, 24, 4.0, 4.0, 8, (lx, ly, lz, nd, top) => {
      if (top) return "M";
      if ((lz > 24 && lz < 27) || (lz > 16 && lz < 19)) return nd > 0.2 ? "S" : "M";
      return nd > 0.35 ? "M" : "D";
    });

    // Top handle grip arc over yellow box
    seg([-13, 0, 12], [-13, 0, 21], 1.6, "D", 10);
    seg([5, 0, 12], [5, 0, 21], 1.6, "D", 10);
    seg([-13, 0, 21], [5, 0, 21], 1.8, "M", 11);

    // Chunky yellow Geiger counter housing box (NO numbers!)
    box(-4.5, 0, -2.5, 13.5, 9.8, 15.0, 15, (lx, ly, lz, hf) => {
      if (hf === 3) return "g";
      if (hf === 1) return "y";
      if (hf === 2) {
        // White analog fan-shaped meter screen on near face (+Y)
        if (lz > 0.5 && lz < 12.2 && Math.abs(lx) < 10.6) {
          if (Math.abs(lx) > 9.4 || lz > 11.2 || lz < 1.4) return "S";
          // Tick marks & twitching red needle!
          const nx = lx, nz = lz - 2.2;
          const dist = Math.hypot(nx, nz), ang = Math.atan2(nx, nz);
          const nAng = twitch * 0.85;
          if (dist < 8.6 && dist > 1.2 && Math.abs(ang - nAng) < 0.11) return "R";
          if (dist < 1.8) return "D";
          if (dist > 7.2 && dist < 8.9 && Math.abs(ang) < 0.92 && Math.abs(Math.sin(ang * 5)) < 0.15) {
            return ang > 0.3 ? "R" : "D";
          }
          return "W";
        }
        // Blinking red warning LED + dial knob + speaker grille slots below meter
        if (Math.hypot(lx + 6.8, lz + 6.5) < 2.2) return blink ? "P" : "R";
        if (Math.hypot(lx - 6.8, lz + 6.5) < 3.0) return lz > -6.5 ? "M" : "D";
        if (lz < -3.0 && lz > -10.5 && Math.abs(lx) < 3.0 && Math.abs(Math.round(lx) % 2) === 0) return "y";
        return lz < -12.5 ? "y" : "Y";
      }
      return "Y";
    });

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
            if ((x > 0 && col[i - 1] && pid[i - 1] && pid[i - 1] !== pid[i] && !noInk[i - 1] && zbf[i - 1] - z0 > 3.2) ||
                (x < N - 1 && col[i + 1] && pid[i + 1] && pid[i + 1] !== pid[i] && !noInk[i + 1] && zbf[i + 1] - z0 > 3.2) ||
                (y > 0 && col[i - N] && pid[i - N] && pid[i - N] !== pid[i] && !noInk[i - N] && zbf[i - N] - z0 > 3.2) ||
                (y < N - 1 && col[i + N] && pid[i + N] && pid[i + N] !== pid[i] && !noInk[i + N] && zbf[i + N] - z0 > 3.2)) dc = INK;
          }
          data[i] = pal32[dc];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return geigercounter_iso;
},
function(){
const centrifuge_iso = (() => {
  // 遠心分離機　12fps・48コマ（アイソメトリック）
  const pal = {
    K: "#161a2e", S: "#9aaece", A: "#d6e4f6", W: "#fcfdff", b: "#1860a8",
    B: "#30a4e8", c: "#7ed6fc", D: "#303e58", G: "#30d872", g: "#baffce"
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
  const S = 0.94, CX = 41, CY = 46;
  const LX = -0.42, LY = 0.36, LZ = 0.83;
  function clear() { col.fill(0); pid.fill(0); noInk.fill(0); zbf.fill(-1e9); data.fill(0); }
  function put(x, y, t, c, part, nk = 0) {
    if (x < 1 || x >= N - 1 || y < 1 || y >= N - 1) return;
    const i = y * N + x; if (t <= zbf[i]) return;
    const ci = typeof c === "number" ? c : pMap[c]; if (!ci) return;
    zbf[i] = t; col[i] = ci; pid[i] = part; noInk[i] = nk;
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
  function cyl(mx, my, z0, z1, r0, r1, part, fn) {
    const h = z1 - z0, rm = Math.max(r0, r1), bb = projBounds(mx - rm, my - rm, z0, mx + rm, my + rm, z1), k = (r1 - r0) / h;
    for (let py = bb[2]; py <= bb[3]; py++) for (let px = bb[0]; px <= bb[1]; px++) {
      const [sx, sy] = ray(px, py), ox = sx - mx, oy = sy - my;
      const tc = z1, cx1 = ox + tc, cy1 = oy + tc;
      if (cx1 * cx1 + cy1 * cy1 <= r1 * r1 && tc > zbf[py * N + px]) {
        const c = fn(cx1, cy1, h, LZ, true); if (c !== null) put(px, py, tc, c, part);
      }
      const rb = r0 - k * z0, A = 2 - k * k, B = ox + oy - rb * k, C = ox * ox + oy * oy - rb * rb, disc = B * B - A * C;
      if (disc >= 0 && Math.abs(A) > 1e-6) {
        const t = (-B + Math.sqrt(disc)) / A;
        if (t >= z0 && t <= z1 && t > zbf[py * N + px]) {
          const lx = ox + t, ly = oy + t, lz = t - z0, rad = r0 + k * lz;
          let nx = lx, ny = ly, nz = -k * rad; const nl = Math.hypot(nx, ny, nz) || 1;
          const c = fn(lx, ly, lz, (nx * LX + ny * LY + nz * LZ) / nl, false);
          if (c !== null) put(px, py, t, c, part);
        }
      }
    }
  }
  function put3(x, y, z, c, part, nk = 1) {
    put(Math.round(CX + (x - y) * S), Math.round(CY + (x + y) * 0.5 * S - z * S), z + 0.6, c, part, nk);
  }

  return function(frame = 0) {
    clear();
    const t = ((frame % P) + P) % P;
    const ph = t * Math.PI * 2 / P;
    const spin = ph * 6;
    const ledOn = (t % 8 < 4);

    // Low rounded cylindrical white & cyan benchtop centrifuge housing
    cyl(0, 0, -13, 12, 24.5, 22.8, 10, (lx, ly, lz, nd, top) => {
      if (top) {
        const d = Math.hypot(lx, ly);
        if (d < 17.5) return d > 16.0 ? "D" : "b";
        return nd > 0.3 && lx < 0 ? "W" : "A";
      }
      // Front control panel on (+X, +Y) facing side with blinking green LED (no text!)
      if (lx > 10 && ly > 10 && lz > 3.5 && lz < 13.0) {
        if (lx > 11.5 && ly > 11.5 && lz > 5.0 && lz < 11.5) {
          const rel = lx - ly;
          if (Math.abs(rel - 3.5) < 1.8 && Math.abs(lz - 8.2) < 1.8) return ledOn ? "g" : "G";
          if (Math.abs(rel + 1.0) < 1.5 && Math.abs(lz - 8.2) < 1.5) return "B";
          if (Math.abs(rel + 5.0) < 1.5 && Math.abs(lz - 8.2) < 1.5) return "S";
          return "D";
        }
      }
      if (lz < 3.0) return "b";
      if (lz < 8.8) return "B";
      if (nd > 0.48) return "W";
      if (nd < -0.15) return "S";
      return "A";
    });

    // Recessed spinning blue rotor disc & 6 angled micro-tubes clearly visible through top lid!
    cyl(0, 0, 12, 13.8, 15.2, 15.0, 14, (lx, ly, lz, nd, top) => {
      if (!top) return "b";
      const d = Math.hypot(lx, ly);
      if (d < 2.6) return "W";
      const ang = Math.atan2(ly, lx) - spin;
      return Math.cos(ang * 3) > 0.25 ? "c" : "B";
    });
    for (let k = 0; k < 6; k++) {
      const ang = k * Math.PI / 3 + spin;
      const tx = Math.cos(ang) * 10.6, ty = Math.sin(ang) * 10.6;
      for (let dz = -1.2; dz <= 1.2; dz += 0.7) for (let dx = -2.2; dx <= 2.2; dx += 0.7) {
        put3(tx + Math.cos(ang) * dx, ty + Math.sin(ang) * dx, 14.5 + dz * 0.5, dx > 0 ? "W" : "c", 16, 1);
      }
    }

    // Clear glossy domed lid rim & diagonal reflection highlight arcs
    for (let a = 0; a < 80; a++) {
      const ang = (a / 80) * Math.PI * 2;
      put3(Math.cos(ang) * 19.2, Math.sin(ang) * 19.2, 16.5, Math.cos(ang) < 0 ? "W" : "c", 20, 1);
    }
    for (let a = 0; a < 22; a++) {
      const ang = 2.4 + a * 0.08;
      if ((a & 1) === 0) put3(Math.cos(ang) * 12.5, Math.sin(ang) * 12.5, 17.5, "W", 21, 1);
    }

    for (let y = 0; y < N; y++) {
      const row = y * N;
      for (let x = 0; x < N; x++) {
        const i = row + x, c = col[i];
        if (!c) {
          if ((x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) || (y > 0 && col[i - N]) || (y < N - 1 && col[i + N])) data[i] = pal32[INK];
        } else data[i] = pal32[c];
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return centrifuge_iso;
},
function(){
const benzenemodel_iso = (() => {
  // 分子構造模型　12fps・48コマ（アイソメトリック）
  const pal = {
    K: "#12121c", d: "#20222e", D: "#3e4456", M: "#7a869e", S: "#bccaec",
    A: "#e8f0fa", W: "#ffffff"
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
  const S = 0.80, CX = 41, CY = 41;
  const LX = -0.42, LY = 0.36, LZ = 0.83;
  function clear() { col.fill(0); pid.fill(0); noInk.fill(0); zbf.fill(-1e9); data.fill(0); }
  function put3(x, y, z, c, part) {
    const px = Math.round(CX + (x - y) * S), py = Math.round(CY + (x + y) * 0.5 * S - z * S);
    if (px < 1 || px >= N - 1 || py < 1 || py >= N - 1) return;
    const i = py * N + px;
    const d = x + y + z;
    if (d <= zbf[i]) return;
    zbf[i] = d; col[i] = pMap[c]; pid[i] = part;
  }
  function sphere(mx, my, mz, rad, isC, part, yaw) {
    const sx = CX + (mx - my) * S, sy = CY + (mx + my) * 0.5 * S - mz * S;
    const pr = rad * S * 1.15;
    const x0 = Math.max(1, Math.floor(sx - pr - 1)), x1 = Math.min(N - 2, Math.ceil(sx + pr + 1));
    const y0 = Math.max(1, Math.floor(sy - pr - 1)), y1 = Math.min(N - 2, Math.ceil(sy + pr + 1));
    const cDep = mx + my + mz;
    const shift = yaw * 0.25;
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const dx = (i - sx) / pr, dy = (j - sy) / pr, r2 = dx * dx + dy * dy;
      if (r2 > 1.0) continue;
      const dz = Math.sqrt(1 - r2);
      const dep = cDep + dz * rad;
      const idx = j * N + i;
      if (dep <= zbf[idx]) continue;
      const lit = Math.hypot(dx + 0.34 - shift, dy + 0.35);
      let c;
      if (isC) c = lit < 0.28 ? "W" : lit < 0.58 ? "M" : (dy > 0.35 || dx > 0.45) ? "d" : "D";
      else c = lit < 0.36 ? "W" : (dy > 0.35 || dx > 0.4) ? "S" : "A";
      zbf[idx] = dep; col[idx] = pMap[c]; pid[idx] = part;
    }
  }
  function seg(a, b, r, part) {
    const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 2.0));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u, z = a[2] + (b[2] - a[2]) * u;
      for (let dz = -r; dz <= r; dz += 0.7) for (let dy = -r; dy <= r; dy += 0.7) {
        if (dy * dy + dz * dz <= r * r + 0.1) put3(x, y + dy, z + dz, dz > 0 ? "S" : "M", part);
      }
    }
  }

  return function(frame = 0) {
    clear();
    const t = ((frame % P) + P) % P;
    const ph = t * Math.PI * 2 / P;
    const yaw = Math.sin(ph) * 0.65;
    const cyaw = Math.cos(yaw), syaw = Math.sin(yaw);
    const tilt = -0.22;
    const ct = Math.cos(tilt), st = Math.sin(tilt);

    // 3D rotation around vertical Z axis, slightly tilted toward viewer!
    const tf = (x, y, z) => {
      const rx = x * cyaw - y * syaw;
      const ry = x * syaw + y * cyaw;
      return [rx, ry * ct - z * st, ry * st + z * ct];
    };

    const carbons = [], hydrogens = [];
    for (let k = 0; k < 6; k++) {
      const a = k * Math.PI / 3 + Math.PI / 6;
      carbons.push(tf(Math.cos(a) * 14.5, Math.sin(a) * 14.5, 0));
      hydrogens.push(tf(Math.cos(a) * 26.8, Math.sin(a) * 26.8, 0));
    }

    for (let k = 0; k < 6; k++) {
      const a = carbons[k], b = carbons[(k + 1) % 6], h = hydrogens[k];
      seg(a, b, 1.4, 5 + k);
      seg(a, h, 1.1, 12 + k);
      sphere(a[0], a[1], a[2], 5.6, true, 20 + k, yaw);
      sphere(h[0], h[1], h[2], 3.8, false, 30 + k, yaw);
    }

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
            if ((x > 0 && col[i - 1] && pid[i - 1] && pid[i - 1] !== pid[i] && zbf[i - 1] - z0 > 4.0) ||
                (x < N - 1 && col[i + 1] && pid[i + 1] && pid[i + 1] !== pid[i] && zbf[i + 1] - z0 > 4.0) ||
                (y > 0 && col[i - N] && pid[i - N] && pid[i - N] !== pid[i] && zbf[i - N] - z0 > 4.0) ||
                (y < N - 1 && col[i + N] && pid[i + N] && pid[i + N] !== pid[i] && zbf[i + N] - z0 > 4.0)) dc = INK;
          }
          data[i] = pal32[dc];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return benzenemodel_iso;
},
function(){
const plantcell_iso = (() => {
  // 植物細胞　12fps・48コマ（アイソメトリック）
  const pal = {
    K: "#122018", d: "#20562e", G: "#368a42", g: "#68bc5c", m: "#b0e498",
    M: "#e0f6ce", c: "#2488c6", C: "#76d4f6", W: "#cef6ff",
    n: "#183a94", B: "#3872e2", b: "#88bafc"
  };
  const N = 82, P = 48, NN = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const col = new Uint8Array(NN);
  const pKeys = Object.keys(pal), pMap = {}, pal32 = new Uint32Array(pKeys.length + 1);
  for (let i = 0; i < pKeys.length; i++) {
    const k = pKeys[i]; pMap[k] = i + 1;
    const n = parseInt(pal[k].slice(1), 16);
    pal32[i + 1] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const INK = pMap.K;

  function inHex(dx, dy, rad) {
    const ax = Math.abs(dx) / rad, ay = Math.abs(dy) / (rad * 0.64);
    return ay <= 0.866 && (ax * 0.866 + ay * 0.5) <= 0.866;
  }

  return function(frame = 0) {
    col.fill(0);
    data.fill(0);
    const t = ((frame % P) + P) % P;
    const ph = t * Math.PI * 2 / P;
    const cx = 41, cy = 37, rx = 33.5, thick = 11;

    // 3D extruded dark-green hexagonal cell wall thickness underneath
    for (let h = thick; h >= 1; h--) {
      for (let j = Math.floor(cy - 24) + h; j <= Math.ceil(cy + 24) + h; j++) {
        for (let i = Math.floor(cx - rx); i <= Math.ceil(cx + rx); i++) {
          const dx = i - cx, dy = j - (cy + h);
          if (!inHex(dx, dy, rx)) continue;
          if (dy < 0) continue;
          col[j * N + i] = pMap[dx < -4 ? "G" : dx > 12 ? "d" : "G"];
        }
      }
    }

    // Top cutaway face: thick green hexagonal cell wall + pale mint cytoplasm floor
    for (let j = Math.floor(cy - 24); j <= Math.ceil(cy + 24); j++) {
      for (let i = Math.floor(cx - rx); i <= Math.ceil(cx + rx); i++) {
        const dx = i - cx, dy = j - cy;
        if (!inHex(dx, dy, rx)) continue;
        if (!inHex(dx, dy, rx - 6.0)) {
          col[j * N + i] = pMap[dy < -6 ? "g" : dy > 10 ? "d" : "G"];
        } else {
          col[j * N + i] = pMap[(dx + dy < -4) ? "M" : "m"];
        }
      }
    }

    // Large smooth cyan central vacuole cushion
    const vx = cx + 6, vy = cy + 2;
    for (let j = vy - 10; j <= vy + 10; j++) for (let i = vx - 13; i <= vx + 13; i++) {
      const nx = (i - vx) / 12.2, ny = (j - vy) / 8.8, nd = nx * nx + ny * ny;
      if (nd > 1) continue;
      col[j * N + i] = pMap[nd > 0.78 ? "c" : (nx < -0.2 && ny < -0.2) ? "W" : "C"];
    }

    // Blue round nucleus with darker nucleolus
    const nx0 = cx - 12, ny0 = cy - 2;
    for (let j = ny0 - 8; j <= ny0 + 8; j++) for (let i = nx0 - 8; i <= nx0 + 8; i++) {
      const nx = (i - nx0) / 7.2, ny = (j - ny0) / 6.0, nd = nx * nx + ny * ny;
      if (nd > 1) continue;
      let c = "B";
      if (nd > 0.8) c = "n";
      else if (Math.hypot(nx + 0.25, ny + 0.25) < 0.36) c = "b";
      else if (Math.hypot(nx - 0.12, ny - 0.12) < 0.38) c = "n";
      col[j * N + i] = pMap[c];
    }

    // 5 crisp oval green chloroplasts circulating smoothly clockwise around inner wall!
    for (let k = 0; k < 5; k++) {
      const ang = k * Math.PI * 2 / 5 + ph;
      const ox = Math.round(cx + Math.cos(ang) * 20.5);
      const oy = Math.round(cy + Math.sin(ang) * 12.8);
      for (let dy = -3; dy <= 3; dy++) for (let dx = -4; dx <= 4; dx++) {
        const d = (dx * dx) / 16 + (dy * dy) / 9;
        if (d > 1) continue;
        col[(oy + dy) * N + (ox + dx)] = pMap[d > 0.65 ? "d" : Math.abs(dy) < 0.7 ? "d" : dy < 0 ? "g" : "G"];
      }
    }

    for (let y = 0; y < N; y++) {
      const row = y * N;
      for (let x = 0; x < N; x++) {
        const i = row + x, c = col[i];
        if (!c) {
          if ((x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) || (y > 0 && col[i - N]) || (y < N - 1 && col[i + N])) data[i] = pal32[INK];
        } else data[i] = pal32[c];
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return plantcell_iso;
},
function(){
const whitecell_iso = (() => {
  // 白血球　12fps・48コマ（アイソメトリック）
  const pal = {
    K: "#2a1a44", s: "#baaeda", A: "#e0d8f4", a: "#f4eeff",
    W: "#ffffff", p: "#441a76", P: "#7630b6", L: "#b062ea"
  };
  const N = 82, P = 48, NN = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const col = new Uint8Array(NN);
  const pKeys = Object.keys(pal), pMap = {}, pal32 = new Uint32Array(pKeys.length + 1);
  for (let i = 0; i < pKeys.length; i++) {
    const k = pKeys[i]; pMap[k] = i + 1;
    const n = parseInt(pal[k].slice(1), 16);
    pal32[i + 1] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const INK = pMap.K;

  return function(frame = 0) {
    col.fill(0);
    data.fill(0);
    const t = ((frame % P) + P) % P;
    const ph = t * Math.PI * 2 / P;
    const cx = 38, cy = 41;
    const pod = Math.max(0, Math.sin(ph)) * 12.5;

    // 3D plump translucent-look lavender white blood cell cushion (computed once per pixel!)
    for (let j = 4; j < N - 9; j++) {
      const dy = (j - cy) / 0.88;
      for (let i = 4; i < N - 4; i++) {
        const dx = i - cx;
        const r = Math.hypot(dx, dy);
        if (r > 39) continue;
        const ang = Math.atan2(dy, dx);
        const wobble = Math.sin(ang * 5 + ph * 2) * 1.6 + Math.cos(ang * 3 - ph) * 1.2;
        const ca = Math.cos(ang);
        const podBulge = ca > 0 ? ca * ca * ca * ca * pod : 0;
        const target = 24.5 + wobble + podBulge;
        if (r > target) continue;
        const u = r / Math.max(1, target);
        let c = "a";
        if (u > 0.82) c = "s";
        else if (Math.hypot(dx + 8, dy + 9) < 8.5) c = "W";
        else if (dx + dy > 10) c = "A";
        const idx = j * N + i;
        col[idx] = pMap[c];
        // Extrude subtle 3D bottom membrane skirt only near bottom rim
        if (dy > 0 && u > 0.76) {
          for (let h = 1; h <= 5; h++) {
            const si = (j + h) * N + i;
            if (!col[si]) col[si] = pMap.s;
          }
        }
      }
    }

    // Rich deep purple multi-lobed nucleus visible inside plump lavender cell!
    const nxOff = pod * 0.28;
    const drawLobe = (lx, ly, rx, ry) => {
      const mx = cx + lx + nxOff, my = cy + ly;
      for (let j = Math.floor(my - ry); j <= Math.ceil(my + ry); j++) {
        for (let i = Math.floor(mx - rx); i <= Math.ceil(mx + rx); i++) {
          const nx = (i - mx) / rx, ny = (j - my) / ry;
          if (nx * nx + ny * ny > 1) continue;
          col[j * N + i] = pMap[Math.hypot(nx + 0.3, ny + 0.3) < 0.42 ? "L" : (ny > 0.35 || nx > 0.4) ? "p" : "P"];
        }
      }
    };
    const bridge = (x0, y0, x1, y1) => {
      for (let k = 0; k <= 16; k++) {
        const u = k / 16, bx = Math.round(cx + nxOff + x0 + (x1 - x0) * u), by = Math.round(cy + y0 + (y1 - y0) * u);
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 5) col[(by + dy) * N + (bx + dx)] = pMap.p;
        }
      }
    };
    bridge(-9, -6, 7, -4);
    bridge(-9, -6, -1, 7);
    drawLobe(-9, -6, 7.2, 5.8);
    drawLobe(7, -4, 6.4, 5.2);
    drawLobe(-1, 7, 7.2, 5.5);

    // Tiny glossy upper-left highlight
    for (let dy = -2; dy <= 2; dy++) for (let dx = -3; dx <= 3; dx++) {
      if ((dx * dx) / 9 + (dy * dy) / 4 <= 1) col[(cy - 13 + dy) * N + (cx - 10 + dx)] = pMap.W;
    }

    for (let y = 0; y < N; y++) {
      const row = y * N;
      for (let x = 0; x < N; x++) {
        const i = row + x, c = col[i];
        if (!c) {
          if ((x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) || (y > 0 && col[i - N]) || (y < N - 1 && col[i + N])) data[i] = pal32[INK];
        } else data[i] = pal32[c];
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return whitecell_iso;
},
function(){
const neuron_iso = (() => {
  // 神経細胞　12fps・48コマ（アイソメトリック）
  const pal = {
    K: "#12162e", n: "#163686", B: "#2666d0", b: "#5ea8f8", s: "#2aa4d4",
    c: "#76def8", e: "#cef8ff", Y: "#faca30", W: "#fffcce"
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
  const S = 0.90, CX = 41, CY = 41;
  function clear() { col.fill(0); pid.fill(0); noInk.fill(0); outC.fill(0); zbf.fill(-1e9); data.fill(0); }
  function put3(x, y, z, c, part, nk = 0, oc = 0) {
    const px = Math.round(CX + (x - y) * S), py = Math.round(CY + (x + y) * 0.5 * S - z * S);
    if (px < 1 || px >= N - 1 || py < 1 || py >= N - 1) return;
    const i = py * N + px;
    const d = x + y + z;
    if (d <= zbf[i]) return;
    zbf[i] = d; col[i] = pMap[c]; pid[i] = part; noInk[i] = nk; outC[i] = oc || INK;
  }
  function sphere(mx, my, mz, rad, fn, part, nk = 0) {
    const sx = CX + (mx - my) * S, sy = CY + (mx + my) * 0.5 * S - mz * S;
    const pr = rad * S * 1.15;
    const x0 = Math.max(1, Math.floor(sx - pr - 1)), x1 = Math.min(N - 2, Math.ceil(sx + pr + 1));
    const y0 = Math.max(1, Math.floor(sy - pr - 1)), y1 = Math.min(N - 2, Math.ceil(sy + pr + 1));
    const cDep = mx + my + mz;
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const dx = (i - sx) / pr, dy = (j - sy) / pr, r2 = dx * dx + dy * dy;
      if (r2 > 1) continue;
      const dz = Math.sqrt(1 - r2), dep = cDep + dz * rad, idx = j * N + i;
      if (dep <= zbf[idx]) continue;
      zbf[idx] = dep; col[idx] = pMap[fn(dx, dy, r2)]; pid[idx] = part; noInk[idx] = nk; outC[idx] = nk ? 255 : INK;
    }
  }
  function seg(a, b, r, fn, part) {
    const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 2.0));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u, z = a[2] + (b[2] - a[2]) * u;
      for (let dz = -r; dz <= r; dz += 0.7) for (let dy = -r; dy <= r; dy += 0.7) {
        if (dy * dy + dz * dz <= r * r + 0.1) put3(x, y + dy, z + dz, fn(u, dy, dz), part);
      }
    }
  }

  return function(frame = 0) {
    clear();
    const t = ((frame % P) + P) % P;
    const pulseX = -19 + (t / P) * 48; // Travels from left soma (-X) to right axon terminal (+X)!

    // Long horizontal axon stem & branching terminal twigs on right (+X)
    seg([-10, 0, 0], [22, 0, 0], 1.5, (u, dy, dz) => dz > 0 ? "b" : "B", 6);
    const tips = [[28, -7, 6], [29, 0, -2], [28, 7, -6]];
    for (let k = 0; k < 3; k++) {
      seg([21, 0, 0], tips[k], 1.1, () => "B", 7);
      sphere(tips[k][0], tips[k][1], tips[k][2], 2.0, () => "b", 8);
    }

    // 3 plump sky-cyan myelin sheath segments wrapping the axon
    const sheaths = [-3.0, 6.5, 16.0];
    for (let k = 0; k < 3; k++) {
      const mx = sheaths[k];
      const lit = Math.abs(mx - pulseX) < 5.5;
      seg([mx - 3.2, 0, 0], [mx + 3.2, 0, 0], 3.8, (u, dy, dz) => {
        if (lit && Math.abs(dz) < 2.2) return "W";
        if (lit) return "Y";
        return dz > 1.5 ? "e" : dz < -1.8 ? "s" : "c";
      }, 12 + k);
    }

    // Star-shaped vivid blue soma cell body + radiating dendrites fanning on left (-X)
    const sx = -18, sy = 0, sz = 0;
    const dend = [
      [-10, -10, 8], [-12, 0, 2], [-10, 10, -6], [-4, -12, 10], [-4, 12, -10], [4, -9, 9], [4, 9, -9]
    ];
    for (let k = 0; k < dend.length; k++) {
      const [dx, dy, dz] = dend[k];
      seg([sx, sy, sz], [sx + dx * 0.72, dy * 0.72, dz * 0.72], 2.0, (u, oy, oz) => oz > 0 ? "b" : "B", 18);
      seg([sx + dx * 0.7, dy * 0.7, dz * 0.7], [sx + dx, dy, dz], 1.0, () => "b", 19);
    }
    sphere(sx, sy, sz, 8.8, (dx, dy) => Math.hypot(dx + 0.3, dy + 0.3) < 0.35 ? "b" : (dy > 0.4 || dx > 0.45) ? "n" : "B", 22);
    // Glowing inner nucleus inside soma
    const birth = pulseX < -9.5;
    sphere(sx, sy + 2.5, sz + 3.0, 3.8, (dx, dy, r2) => birth ? (r2 < 0.35 ? "W" : "Y") : (Math.hypot(dx + 0.25, dy + 0.25) < 0.45 ? "e" : "c"), 24, 1);

    // Traveling yellow-white electric signal pulse zipping left -> right along axon!
    if (pulseX <= 28) {
      sphere(pulseX, 4.5, 1.5, 3.6, (dx, dy, r2) => r2 < 0.35 ? "W" : "Y", 30, 1);
      if (pulseX > -12) put3(pulseX - 5.5, 4.5, 1.5, "Y", 31, 1, 255);
      if (pulseX > -9) put3(pulseX - 8.5, 4.5, 1.5, "Y", 31, 1, 255);
    }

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
        } else data[i] = pal32[c];
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return neuron_iso;
}
]);
