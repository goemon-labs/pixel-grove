window.pixelBatch("2911-iso",[
function(){
const waterskis_iso = (() => {
  // 水上スキー　12fps・48コマ（アイソメトリック）
  const pal = {
    K: "#16162a", b: "#1256ae", B: "#2898f0", c: "#7ed6ff",
    y: "#c28610", Y: "#f8cc30", g: "#fff298", W: "#ffffff",
    D: "#2c3042", M: "#606c84", r: "#d6c6a8", s: "#928062"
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
  const S = 0.86, CX = 40, CY = 52;
  function clear() { col.fill(0); pid.fill(0); noInk.fill(0); outC.fill(0); zbf.fill(-1e9); data.fill(0); }
  function put3(x, y, z, c, part, nk = 0) {
    const px = Math.round(CX + (x - y) * S), py = Math.round(CY + (x + y) * 0.5 * S - z * S);
    if (px < 1 || px >= N - 1 || py < 1 || py >= N - 1) return;
    const i = py * N + px;
    if (z <= zbf[i]) return;
    zbf[i] = z; col[i] = pMap[c]; pid[i] = part; noInk[i] = nk; outC[i] = INK;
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
  function flush(gap = 3.0) {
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
    const b1 = Math.sin(ph) * 2.8;
    const b2 = Math.sin(ph + Math.PI) * 2.8;
    const sway = Math.sin(ph * 2) * 1.8;

    const drawSki = (oy, bz, mainC, darkC, hiC, part) => {
      for (let iu = 0; iu <= 78; iu++) {
        const u = iu / 78;
        const x = -22 + u * 47;
        const hw = u > 0.78 ? 4.2 * Math.max(0.22, 1 - (u - 0.78) / 0.28) : 4.2;
        const curl = u > 0.70 ? Math.pow((u - 0.70) / 0.30, 2) * 10.5 : 0;
        const z = bz + curl;
        for (let iv = -6; iv <= 6; iv++) {
          const y = oy + (iv / 6) * hw;
          let tc = mainC;
          if (Math.abs(iv) <= 1 && u < 0.88) tc = "W";
          else if (iv < -3 || u > 0.75) tc = hiC;
          else if (iv > 4) tc = darkC;
          put3(x, y, z + 1.2, tc, part);
          if (Math.abs(iv) === 6 || iu === 0 || iu === 78) {
            put3(x, y, z + 0.3, darkC, part);
            put3(x, y, z - 0.6, darkC, part);
          }
        }
      }
      // Black rubber foot binding on ski deck
      for (let bx = -10; bx <= 3; bx += 0.7) {
        for (let by = oy - 2.9; by <= oy + 2.9; by += 0.7) {
          const arch = 4.6 - Math.abs(bx + 3.5) * 0.25;
          for (let h = 1.2; h <= arch; h += 0.7) {
            if (Math.abs(by - oy) > 2.2 || bx < -8 || bx > 1 || h > arch - 0.8) {
              put3(bx, by, bz + h, h > arch - 1.2 ? "M" : "D", part + 2);
            }
          }
        }
      }
    };

    // Far yellow ski (-Y) & near blue ski (+Y)
    drawSki(-10.5, b1, "Y", "y", "g", 10);
    drawSki(10.5, b2, "B", "b", "c", 14);

    // Taut cream tow rope rising forward-right to T-bar handle
    const rx0 = -1, ry0 = 0, rz0 = 10 + (b1 + b2) * 0.25;
    const hx = 21, hy = sway * 0.5, hz = 32 + sway;
    const steps = 44;
    for (let k = 0; k <= steps; k++) {
      const u = k / steps;
      const rx = rx0 + (hx - rx0) * u;
      const ry = ry0 + (hy - ry0) * u;
      const rz = rz0 + (hz - rz0) * u - Math.sin(u * Math.PI) * 1.6;
      const rc = (k % 3 === 0) ? "s" : "r";
      put3(rx, ry, rz, rc, 20);
      put3(rx, ry, rz + 0.7, rc, 20);
    }
    // Bridle V-lines to T-handle
    const tx = hx + 6, ty = hy, tz = hz + 3;
    seg([hx, hy, hz], [tx, ty - 5.5, tz], 0.65, "r", 22);
    seg([hx, hy, hz], [tx, ty + 5.5, tz], 0.65, "s", 22);
    // T-bar tow handle grip
    seg([tx, ty - 6.8, tz], [tx, ty + 6.8, tz], 1.5, (u, dy, dz) => dz > 0 ? "M" : "D", 25);

    flush(3.0);
    return canvas;
  };
})();
return waterskis_iso;
},
function(){
const hydrofoil_iso = (() => {
  // 水中翼船　12fps・48コマ（アイソメトリック）
  const pal = {
    K: "#141a30", D: "#2e3e62", M: "#627ca8", S: "#b6ceec", A: "#eaf2fc",
    W: "#ffffff", b: "#1458b2", B: "#2898f0", c: "#76d6ff", e: "#c2f4ff"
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
  const S = 0.96, CX = 41, CY = 44;
  function clear() { col.fill(0); pid.fill(0); noInk.fill(0); outC.fill(0); zbf.fill(-1e9); data.fill(0); }
  function put3(x, y, z, c, part, nk = 0, oc = 0) {
    const px = Math.round(CX + (x - y) * S), py = Math.round(CY + (x + y) * 0.5 * S - z * S);
    if (px < 1 || px >= N - 1 || py < 1 || py >= N - 1) return;
    const i = py * N + px;
    if (z <= zbf[i]) return;
    zbf[i] = z; col[i] = pMap[c]; pid[i] = part; noInk[i] = nk; outC[i] = oc || INK;
  }
  function seg(a, b, r, c, part) {
    const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 2.0));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u, z = a[2] + (b[2] - a[2]) * u;
      for (let dz = -r; dz <= r; dz += 0.65) for (let dy = -r; dy <= r; dy += 0.65) {
        if (dy * dy + dz * dz <= r * r + 0.1) put3(x, y + dy, z + dz, typeof c === "function" ? c(dy, dz) : c, part);
      }
    }
  }
  function slab(x0, x1, y0, y1, z0, z1, fn, part) {
    for (let x = x0; x <= x1; x += 0.65) for (let y = y0; y <= y1; y += 0.65) {
      put3(x, y, z1, fn("t", x, y, z1), part);
      if (x > x1 - 0.8) for (let z = z0; z <= z1; z += 0.65) put3(x, y, z, fn("r", x, y, z), part);
      if (y > y1 - 0.8) for (let z = z0; z <= z1; z += 0.65) put3(x, y, z, fn("l", x, y, z), part);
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
    const lift = Math.sin(ph) * 3.8;
    const z = lift + 2.0;

    // White flying water spray particles trailing behind (-X)
    for (let k = 0; k < 5; k++) {
      const u = ((t + k * 9.6) % P) / P;
      const sx = -15 - u * 18;
      const sy = (k % 2 === 0 ? 5 : -5) + (k - 2) * 1.4;
      const sz = -13 + Math.sin(u * Math.PI) * (5 + (k % 2) * 3.5);
      const sr = 2.6 - u * 1.4;
      if (sr > 0.8) {
        for (let dx = -sr; dx <= sr; dx += 0.7) for (let dz = -sr; dz <= sr; dz += 0.7) {
          if (dx * dx + dz * dz <= sr * sr) put3(sx + dx, sy, sz + dz, dz > 0 ? "W" : "e", 2, 1, pMap.c);
        }
      }
    }

    // Rear & front submerged hydrofoil wings and struts
    const foilZ = -14.5 + z * 0.4;
    seg([-11, -4, -3 + z], [-13, -4, foilZ], 1.1, (dy) => dy < 0 ? "M" : "D", 5);
    seg([-11, 4, -3 + z], [-13, 4, foilZ], 1.1, (dy) => dy < 0 ? "S" : "D", 5);
    slab(-17, -10, -10.5, 10.5, foilZ - 1.2, foilZ + 0.6, (f) => f === "t" ? "B" : "b", 6);

    seg([10, -5, -3 + z], [8, -6.5, foilZ], 1.2, (dy) => dy < 0 ? "M" : "D", 8);
    seg([10, 5, -3 + z], [8, 6.5, foilZ], 1.2, (dy) => dy < 0 ? "S" : "D", 8);
    slab(4, 12, -13.0, 13.0, foilZ - 1.2, foilZ + 0.8, (f) => f === "t" ? "c" : "b", 9);

    // Sleek white-and-blue streamlined hydrofoil hull facing +X
    for (let iu = 0; iu <= 68; iu++) {
      const u = iu / 68;
      const x = -23 + u * 50;
      const hw = u > 0.56 ? 8.8 * Math.max(0.06, 1 - Math.pow((u - 0.56) / 0.44, 1.45)) : 8.8;
      const topZ = 3.2 + z + (u > 0.72 ? (u - 0.72) * 3.0 : 0);
      const botZ = -3.6 + z + (u > 0.68 ? (u - 0.68) * 4.5 : 0);
      for (let iv = -12; iv <= 12; iv++) {
        const v = iv / 12, y = v * hw;
        put3(x, y, topZ, Math.abs(v) > 0.8 ? "W" : "A", 12);
        if (Math.abs(iv) === 12 || iu === 0 || iu === 68) {
          for (let h = botZ; h <= topZ; h += 0.65) {
            const rel = (h - botZ) / Math.max(1, topZ - botZ);
            const hc = rel > 0.82 ? "W" : (rel > 0.35 && rel < 0.52) ? "B" : (rel > 0.22 && rel <= 0.35) ? "b" : rel < 0.2 ? "S" : "A";
            put3(x, y, h, hc, 13);
          }
        }
      }
    }

    // Streamlined cabin & blue tinted panoramic glass
    for (let ix = -15; ix <= 14; ix += 0.65) {
      const frontSlope = ix > 6 ? (ix - 6) / 8 : 0;
      const zTop = 10.6 + z - frontSlope * 6.6;
      const hw = 6.2 - frontSlope * 1.4;
      for (let iy = -hw; iy <= hw; iy += 0.65) {
        put3(ix, iy, zTop, frontSlope > 0.25 ? "c" : "W", 16);
        if (Math.abs(iy) > hw - 0.9 || Math.abs(ix + 15) < 0.8) {
          for (let h = 3.2 + z; h <= zTop; h += 0.65) {
            const isGlass = h > 4.6 + z && h < zTop - 1.0 && ix > -12 && ix < 11;
            const mullion = Math.abs(ix + 4) < 0.65 || Math.abs(ix - 3) < 0.65;
            put3(ix, iy, h, isGlass ? (mullion ? "D" : h > 7.2 + z ? "c" : "b") : (h > zTop - 1.2 ? "W" : "A"), 17);
          }
        }
      }
    }
    // Roof radar fin
    slab(-4, 1, -1.6, 1.6, 10.6 + z, 14.2 + z, (f) => f === "t" ? "B" : "D", 20);

    flush(3.0);
    return canvas;
  };
})();
return hydrofoil_iso;
},
function(){
const maglevtrain_iso = (() => {
  // 未来リニア　12fps・48コマ（アイソメトリック）
  const pal = {
    K: "#14162a", D: "#222e4e", M: "#6278a0", S: "#b0c6e4", A: "#e4eef8",
    W: "#ffffff", b: "#1258b2", B: "#229af4", c: "#7ee4ff", e: "#d6faff"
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
  const S = 0.90, CX = 41, CY = 44;
  function clear() { col.fill(0); pid.fill(0); noInk.fill(0); outC.fill(0); zbf.fill(-1e9); data.fill(0); }
  function put3(x, y, z, c, part, nk = 0, oc = 0) {
    const px = Math.round(CX + (x - y) * S), py = Math.round(CY + (x + y) * 0.5 * S - z * S);
    if (px < 1 || px >= N - 1 || py < 1 || py >= N - 1) return;
    const i = py * N + px;
    if (z <= zbf[i]) return;
    zbf[i] = z; col[i] = pMap[c]; pid[i] = part; noInk[i] = nk; outC[i] = oc || INK;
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
    const floatZ = Math.sin(ph) * 2.4;
    const p1 = 30 - (t * 2.5) % 60;
    const p2 = 30 - ((t + 24) * 2.5) % 60;

    // Subtle floating blue levitation glow ticks underneath car (no track)
    for (let x = -25; x <= 25; x += 4) {
      const dm = Math.min(Math.abs(x - p1), Math.abs(x - p2));
      const c = dm < 4.5 ? "e" : dm < 10 ? "c" : (Math.abs(x) % 8 === 0 ? "B" : null);
      if (c) {
        put3(x, 6.2, -9.5, c, 1, 1, 255);
        put3(x + 1, 6.2, -9.5, c, 1, 1, 255);
        put3(x, -6.2, -9.5, c, 1, 1, 255);
      }
    }

    // Extremely long sleek white streamlined maglev lead car along +X
    const z0 = -5.5 + floatZ;
    for (let iu = 0; iu <= 104; iu++) {
      const u = iu / 104; // 0 rear (-X) -> 1 sharp nose (+X)
      const x = -30 + u * 62;
      const noseT = u > 0.36 ? (u - 0.36) / 0.64 : 0;
      const topH = 14.5 * Math.pow(Math.max(0.08, 1 - Math.pow(noseT, 1.38)), 0.85);
      const hw = 7.4 * Math.pow(Math.max(0.18, 1 - Math.pow(noseT, 2.2)), 0.52);
      const dm = Math.min(Math.abs(x - p1), Math.abs(x - p2));
      const ribC = dm < 3.5 ? "e" : dm < 8.5 ? "c" : "B";
      const ribDark = dm < 3.5 ? "c" : dm < 8.5 ? "B" : "b";

      for (let iv = -12; iv <= 12; iv++) {
        const v = iv / 12, y = v * hw;
        const arch = Math.sqrt(Math.max(0, 1 - v * v * 0.45)) * topH;
        let tc = "W";
        if (v > 0.35) tc = "A";
        if (u > 0.44 && u < 0.72 && Math.abs(v) < 0.68 && arch > 6.5) tc = v < 0 ? "c" : "D";
        if (u > 0.90 && Math.abs(v) < 0.35) tc = "W";
        put3(x, y, z0 + arch, tc, 10);

        // Side & rear walls
        if (Math.abs(iv) === 12 || iu === 0 || iu === 104) {
          for (let h = 0; h <= arch; h += 0.65) {
            let wc = "A";
            if (h < 2.2) wc = "M";
            else if (h >= 2.2 && h < 4.5) wc = h > 3.2 ? ribC : ribDark;
            else if (h > 7.8 && h < 9.1 && u < 0.56) wc = "B";
            else if (h > 9.4 && h < 12.2 && u > 0.05 && u < 0.40) {
              const win = Math.abs(x + 21) < 3.0 || Math.abs(x + 13) < 3.0 || Math.abs(x + 5) < 3.0;
              wc = win ? (h > 11.2 ? "c" : "D") : "A";
            } else if (h > 4.5 && h < 7.8) wc = "S";
            if (u > 0.91 && h > 2.2 && h < 3.8) wc = "W";
            if (iu === 0) wc = h > 4 ? "S" : "M";
            put3(x, y, z0 + h, wc, 10);
          }
        }
      }
    }

    flush(3.0);
    return canvas;
  };
})();
return maglevtrain_iso;
},
function(){
const armoredcar_iso = (() => {
  // 装甲車　12fps・48コマ（アイソメトリック）
  const pal = {
    K: "#141618", d: "#202e24", G: "#364e34", g: "#54724a", L: "#7e9e6c",
    W: "#bacea8", T: "#22262e", t: "#424854", M: "#76808c", S: "#b0bcc8",
    c: "#62c6e8"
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
  const S = 0.88, CX = 41, CY = 49;
  const LX = -0.42, LY = 0.36, LZ = 0.83;
  function shade(ramp, nd) {
    const v = (nd + 0.56) / 1.42;
    return ramp[v <= 0 ? 0 : v >= 1 ? ramp.length - 1 : Math.floor(v * ramp.length)];
  }
  function clear() { col.fill(0); pid.fill(0); noInk.fill(0); outC.fill(0); zbf.fill(-1e9); data.fill(0); }
  function put(x, y, t, c, part, nk = 0) {
    if (x < 1 || x >= N - 1 || y < 1 || y >= N - 1) return;
    const i = y * N + x; if (t <= zbf[i]) return;
    const ci = typeof c === "number" ? c : pMap[c]; if (!ci) return;
    zbf[i] = t; col[i] = ci; pid[i] = part; noInk[i] = nk; outC[i] = INK;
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
      if (c !== null) put(px, py, t1, c, part, 0);
    }
  }
  function cyl(mx, my, z0, z1, r0, r1, ramp, part) {
    const h = z1 - z0, rm = Math.max(r0, r1), bb = projBounds(mx - rm, my - rm, z0, mx + rm, my + rm, z1), k = (r1 - r0) / h;
    for (let py = bb[2]; py <= bb[3]; py++) for (let px = bb[0]; px <= bb[1]; px++) {
      const [sx, sy] = ray(px, py), ox = sx - mx, oy = sy - my;
      const tc = z1, cx1 = ox + tc, cy1 = oy + tc;
      if (cx1 * cx1 + cy1 * cy1 <= r1 * r1 && tc > zbf[py * N + px]) put(px, py, tc, shade(ramp, LZ), part, 0);
      const rb = r0 - k * z0, A = 2 - k * k, B = ox + oy - rb * k, C = ox * ox + oy * oy - rb * rb, disc = B * B - A * C;
      if (disc >= 0 && Math.abs(A) > 1e-6) {
        const t = (-B + Math.sqrt(disc)) / A;
        if (t >= z0 && t <= z1 && t > zbf[py * N + px]) {
          const lx = ox + t, ly = oy + t, lz = t - z0, rad = r0 + k * lz;
          let nx = lx, ny = ly, nz = -k * rad; const nl = Math.hypot(nx, ny, nz) || 1;
          put(px, py, t, shade(ramp, (nx * LX + ny * LY + nz * LZ) / nl), part, 0);
        }
      }
    }
  }
  function tri(p0, p1, p2, ramp, part, opt) {
    const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
    const vx = p2[0] - p0[0], vy = p2[1] - p0[1], vz = p2[2] - p0[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
    let dv = nx + ny + nz; if (Math.abs(dv) < 1e-5) return;
    if (dv < 0) { if (!(opt && opt.twoSided)) return; nx = -nx; ny = -ny; nz = -nz; dv = -dv; }
    const nd = nx * LX + ny * LY + nz * LZ, fn = opt && opt.fn;
    const s0x = CX + (p0[0] - p0[1]) * S, s0y = CY + (p0[0] + p0[1]) * 0.5 * S - p0[2] * S;
    const s1x = CX + (p1[0] - p1[1]) * S, s1y = CY + (p1[0] + p1[1]) * 0.5 * S - p1[2] * S;
    const s2x = CX + (p2[0] - p2[1]) * S, s2y = CY + (p2[0] + p2[1]) * 0.5 * S - p2[2] * S;
    const mnX = Math.max(1, Math.floor(Math.min(s0x, s1x, s2x))), mxX = Math.min(N - 2, Math.ceil(Math.max(s0x, s1x, s2x)));
    const mnY = Math.max(1, Math.floor(Math.min(s0y, s1y, s2y))), mxY = Math.min(N - 2, Math.ceil(Math.max(s0y, s1y, s2y)));
    const area = (s1x - s0x) * (s2y - s0y) - (s2x - s0x) * (s1y - s0y); if (Math.abs(area) < 0.01) return;
    const invA = 1 / area, fz = nx * p0[0] + ny * p0[1] + nz * p0[2], invD = 1 / dv;
    for (let py = mnY; py <= mxY; py++) for (let px = mnX; px <= mxX; px++) {
      const w1 = ((s1x - px) * (s2y - py) - (s2x - px) * (s1y - py)) * invA;
      const w2 = ((s2x - px) * (s0y - py) - (s0x - px) * (s2y - py)) * invA;
      const w3 = 1 - w1 - w2;
      if (w1 < -0.02 || w2 < -0.02 || w3 < -0.02) continue;
      const [rx, ry] = ray(px, py), t = (fz - nx * rx - ny * ry) * invD;
      if (t <= zbf[py * N + px]) continue;
      const c = fn ? fn(rx + t, ry + t, t, nd) : shade(ramp, nd);
      if (c !== null) put(px, py, t, c, part, 0);
    }
  }
  function quad(p0, p1, p2, p3, ramp, part, opt) { tri(p0, p1, p2, ramp, part, opt); tri(p0, p2, p3, ramp, part, opt); }
  function put3(x, y, z, c, part) {
    put(Math.round(CX + (x - y) * S), Math.round(CY + (x + y) * 0.5 * S - z * S), z + 0.25, c, part, 0);
  }
  function drawWheel(wx, wy, wz, spin, part) {
    const rad = 6.2, hw = 2.5;
    for (let dy = -hw; dy <= hw; dy += 0.9) {
      for (let a = 0; a < 40; a++) {
        const ang = (a / 40) * Math.PI * 2;
        const lug = Math.sin((ang - spin) * 6) > 0.25;
        put3(wx + Math.cos(ang) * rad, wy + dy, wz + Math.sin(ang) * rad, lug ? "t" : "T", part);
      }
    }
    const fy = wy > 0 ? wy + hw : wy - hw;
    for (let dz = -rad + 0.5; dz <= rad - 0.5; dz += 0.8) for (let dx = -rad + 0.5; dx <= rad - 0.5; dx += 0.8) {
      const d = Math.hypot(dx, dz); if (d > rad - 0.5) continue;
      const ang = Math.atan2(dz, dx) - spin;
      const c = d > rad * 0.58 ? "T" : d < 1.5 ? "d" : Math.cos(ang * 4) > 0.2 ? "S" : "M";
      put3(wx + dx, fy, wz + dz, c, part);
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
    const rumble = (t % 12 < 6) ? 0 : 1.0;
    const spin = ph * 4;
    const grnR = ["d", "G", "g", "L"];

    // 6 chunky rotating black tires (3 far, 3 near)
    const wheelXs = [-16.5, 0, 16.5];
    for (let idx = 0; idx < wheelXs.length; idx++) {
      const wx = wheelXs[idx];
      drawWheel(wx, -11.5, -2.5, spin, 2 + idx);
      drawWheel(wx, 11.5, -2.5, spin, 6 + idx);
    }

    // Thick olive-green armored main hull
    const z = rumble;
    box(-4.0, 0, 8.2 + z, 18.0, 10.6, 7.6, grnR, 15, {
      fn: (lx, ly, lz, nx, ny, nz, nd, hf) => {
        if (hf === 2) {
          if (Math.abs(lx + 4.5) < 0.5 || Math.abs(lx - 7.5) < 0.5) return "d";
          if (lx > -2 && lx < 3 && lz > 1.5 && lz < 3.4) return "d";
          return lz > 5.8 ? "L" : lz < -4.5 ? "d" : "g";
        }
        if (hf === 3) return "L";
        return shade(grnR, nd);
      }
    });

    // Sloped thick armored front glacis facing +X with blue vision slits & headlights
    quad([14.0, -10.6, 15.8 + z], [14.0, 10.6, 15.8 + z], [25.5, 10.2, 6.2 + z], [25.5, -10.2, 6.2 + z], grnR, 18, {
      twoSided: true,
      fn: (wx, wy, wz, nd) => {
        if (wz - z > 10.2 && wz - z < 13.0 && Math.abs(wy) > 1.5 && Math.abs(wy) < 6.8) return "c";
        return shade(grnR, nd + 0.14);
      }
    });
    box(19.6, 0, 3.4 + z, 6.0, 10.2, 2.8, grnR, 19, {
      fn: (lx, ly, lz, nx, ny, nz, nd, hf) => {
        if (hf === 1 && Math.abs(ly) > 5.2 && Math.abs(ly) < 8.4 && Math.abs(lz) < 1.3) return "W";
        return shade(grnR, nd);
      }
    });
    quad([14.0, 10.6, 15.8 + z], [14.0, 10.6, 0.6 + z], [25.5, 10.2, 0.6 + z], [25.5, 10.2, 6.2 + z], grnR, 20, { twoSided: true });
    quad([14.0, -10.6, 0.6 + z], [14.0, -10.6, 15.8 + z], [25.5, -10.2, 6.2 + z], [25.5, -10.2, 0.6 + z], grnR, 21, { twoSided: true });

    // Roof hatch cupola & antenna
    cyl(-3.5, 0, 15.6 + z, 21.8 + z, 6.8, 6.0, grnR, 25);
    cyl(-3.5, 0, 21.8 + z, 24.4 + z, 4.2, 3.8, ["G", "L", "W"], 26);
    for (let h = 15.6; h <= 29.0; h += 0.65) put3(-18.5, -6.5, h + z, "G", 28);

    flush(3.0);
    return canvas;
  };
})();
return armoredcar_iso;
},
function(){
const royalcarriage_iso = (() => {
  // 馬車　12fps・48コマ（アイソメトリック）
  const pal = {
    K: "#181222", n: "#162e72", B: "#2656b2", b: "#5898e8", g: "#b07a16",
    G: "#eebc30", Y: "#ffee8a", H: "#62381e", J: "#9a602e", W: "#fff6d6",
    c: "#76c6f2"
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
  const S = 0.92, CX = 41, CY = 49;
  const LX = -0.42, LY = 0.36, LZ = 0.83;
  function shade(ramp, nd) {
    const v = (nd + 0.56) / 1.42;
    return ramp[v <= 0 ? 0 : v >= 1 ? ramp.length - 1 : Math.floor(v * ramp.length)];
  }
  function clear() { col.fill(0); pid.fill(0); noInk.fill(0); outC.fill(0); zbf.fill(-1e9); data.fill(0); }
  function put(x, y, t, c, part, nk = 0) {
    if (x < 1 || x >= N - 1 || y < 1 || y >= N - 1) return;
    const i = y * N + x; if (t <= zbf[i]) return;
    const ci = typeof c === "number" ? c : pMap[c]; if (!ci) return;
    zbf[i] = t; col[i] = ci; pid[i] = part; noInk[i] = nk; outC[i] = INK;
  }
  function put3(x, y, z, c, part) {
    put(Math.round(CX + (x - y) * S), Math.round(CY + (x + y) * 0.5 * S - z * S), z + 0.15, c, part, 0);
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
    const fn = opt && opt.fn;
    const bb = projBounds(mx - rx, my - ry, mz - rz, mx + rx, my + ry, mz + rz);
    const ix = 1 / (rx * rx), iy = 1 / (ry * ry), iz = 1 / (rz * rz), A = ix + iy + iz;
    for (let py = bb[2]; py <= bb[3]; py++) for (let px = bb[0]; px <= bb[1]; px++) {
      const [sx, sy] = ray(px, py), ox = sx - mx, oy = sy - my, oz = -mz;
      const B = ox * ix + oy * iy + oz * iz, C = ox * ox * ix + oy * oy * iy + oz * oz * iz - 1, d = B * B - A * C;
      if (d < 0) continue;
      const t = (-B + Math.sqrt(d)) / A; if (t <= zbf[py * N + px]) continue;
      const lx = ox + t, ly = oy + t, lz = oz + t;
      let nx = lx * ix, ny = ly * iy, nz = lz * iz;
      const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
      const c = fn ? fn(lx, ly, lz, nx, ny, nz, nx * LX + ny * LY + nz * LZ) : shade(ramp, nx * LX + ny * LY + nz * LZ);
      if (c !== null) put(px, py, t, c, part, 0);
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
  function drawWheel(wx, wy, wz, rad, spin, part) {
    for (let dy = -1.2; dy <= 1.2; dy += 0.8) {
      for (let a = 0; a < 56; a++) {
        const ang = (a / 56) * Math.PI * 2;
        put3(wx + Math.cos(ang) * rad, wy + dy, wz + Math.sin(ang) * rad, Math.sin(ang) > 0 ? "J" : "H", part);
      }
    }
    for (let s = 0; s < 8; s++) {
      const ang = spin + (s / 8) * Math.PI * 2;
      for (let k = 0; k <= Math.ceil(rad * 1.4); k++) {
        const rr = (k / Math.ceil(rad * 1.4)) * (rad - 0.6);
        put3(wx + Math.cos(ang) * rr, wy, wz + Math.sin(ang) * rr, "J", part);
      }
    }
    for (let dz = -2; dz <= 2; dz += 0.7) for (let dx = -2; dx <= 2; dx += 0.7) {
      if (dx * dx + dz * dz <= 3.8) put3(wx + dx, wy + (wy > 0 ? 1.2 : -1.2), wz + dz, "G", part);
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
    const sway = Math.sin(ph) * 2.4;
    const spin = ph * 2;

    // 4 big spoked wooden wheels (larger rear -X, smaller front +X)
    drawWheel(-14, -12.5, -2.5, 9.8, spin, 2);
    drawWheel(16, -12.5, -4.5, 7.8, spin, 3);
    drawWheel(-14, 12.5, -2.5, 9.8, spin, 4);
    drawWheel(16, 12.5, -4.5, 7.8, spin, 5);

    // Axles & curved gold/wood chassis frame + front coachman seat perch
    seg([-14, -12.5, -2.5], [-14, 12.5, -2.5], 1.2, "H", 8);
    seg([16, -12.5, -4.5], [16, 12.5, -4.5], 1.2, "H", 8);
    seg([-15, -7, -2.0], [16, -7, -2.0], 1.4, "g", 9);
    seg([-15, 7, -2.0], [16, 7, -2.0], 1.4, "G", 9);
    seg([16, -7, -2.0], [22, -7, 8.0], 1.3, "g", 10);
    seg([16, 7, -2.0], [22, 7, 8.0], 1.3, "G", 10);
    for (let dy = -7; dy <= 7; dy += 0.8) seg([20, dy, 8.5], [26, dy, 8.5], 1.4, "H", 11);
    // Front harness shaft poles (no horse!)
    seg([20, -4.5, -2.0], [31, -4.5, -2.0], 0.85, "J", 12);
    seg([20, 4.5, -2.0], [31, 4.5, -2.0], 0.85, "J", 12);

    // Suspended royal blue rounded cabin swaying gently fore-aft
    const cx = sway, cz = 12.5;
    ell(cx, 0, cz, 14.5, 11.2, 12.2, ["n", "B", "b"], 20, {
      fn: (lx, ly, lz, nx, ny, nz, nd) => {
        // Side glass pane on near (+Y) & far (-Y)
        if (Math.abs(ny) > 0.72 && Math.hypot(lx, lz - 2.2) < 5.2) {
          if (Math.hypot(lx, lz - 2.2) > 4.2) return "G";
          return (lx < 0.8 && lz > 2.2) ? "W" : "c";
        }
        // Ornate gold beltline & vertical trim
        if (Math.abs(lz + 1.5) < 1.2 || (Math.abs(lx) < 1.1 && lz < -1.5)) return nd > 0.1 ? "Y" : "G";
        if (nz > 0.75) return "b";
        if (nz < -0.45) return "n";
        return shade(["n", "B", "b"], nd + 0.08);
      }
    });
    // Gold crown finial atop roof
    for (let a = 0; a < 16; a++) {
      const ang = (a / 16) * Math.PI * 2;
      const pk = (a % 4 === 0) ? 2.6 : 0.8;
      for (let h = 0; h <= pk + 2.0; h += 0.65) {
        put3(cx + Math.cos(ang) * 3.8, Math.sin(ang) * 3.8, cz + 11.8 + h, h > 2.5 ? "Y" : "G", 24);
      }
    }
    // Small hanging brass lantern at front-right corner
    ell(cx + 12.5, 7.5, cz + 1.5, 2.2, 2.2, 2.8, ["G", "Y", "W"], 26);

    flush(3.2);
    return canvas;
  };
})();
return royalcarriage_iso;
},
function(){
const flyingcarpet_iso = (() => {
  // 空飛ぶじゅうたん　12fps・48コマ（アイソメトリック）
  const pal = {
    K: "#200e18", m: "#62142a", M: "#9a1e36", R: "#ce3448", g: "#ba7e16",
    G: "#f4c634", Y: "#fff08e", b: "#264886", W: "#eedcb8"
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
  const S = 0.75, CX = 41, CY = 41;
  function clear() { col.fill(0); pid.fill(0); noInk.fill(0); zbf.fill(-1e9); data.fill(0); }
  function put3(x, y, z, c, part) {
    const px = Math.round(CX + (x - y) * S), py = Math.round(CY + (x + y) * 0.5 * S - z * S);
    if (px < 1 || px >= N - 1 || py < 1 || py >= N - 1) return;
    const i = py * N + px;
    if (z <= zbf[i]) return;
    zbf[i] = z; col[i] = pMap[c]; pid[i] = part;
  }
  function flush(gap = 4.0) {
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
    const waveZ = (u) => Math.sin(u * Math.PI * 2.2 - ph * 2) * 5.2;
    const slope = (u) => Math.cos(u * Math.PI * 2.2 - ph * 2);

    // Thick woven flying carpet surface rippling front (+X) to back (-X)
    const SU = 76, SV = 50;
    for (let iu = 0; iu <= SU; iu++) {
      const u = iu / SU;
      const x = -23 + u * 46;
      const wz = waveZ(u);
      const lit = slope(u) > 0.05;
      for (let iv = 0; iv <= SV; iv++) {
        const v = iv / SV;
        const y = -16 + v * 32;
        const edge = u < 0.08 || u > 0.92 || v < 0.11 || v > 0.89;
        const inner = !edge && (u < 0.13 || u > 0.87 || v < 0.18 || v > 0.82);
        const du = Math.abs(u - 0.5) * 2, dv = Math.abs(v - 0.5) * 2;
        const dia = du + dv;
        let c = lit ? "R" : "M";
        if (edge) c = ((Math.floor(u * 16) + Math.floor(v * 12)) & 1) ? "G" : "g";
        else if (inner) c = "W";
        else if (dia < 0.24) c = "Y";
        else if (dia < 0.40) c = "b";
        else if (dia < 0.52) c = "G";
        else if (dia < 0.60) c = "m";
        put3(x, y, wz + 1.2, c, 10);
        if (iu === 0 || iu === SU || iv === 0 || iv === SV) {
          put3(x, y, wz + 0.1, "G", 10);
          put3(x, y, wz - 0.9, "m", 10);
        }
      }
    }

    // 4 golden corner tassels trailing with phase lag
    const corners = [[0, -23, -16, 1.4], [1, 23, -16, 0.5], [0, -23, 16, 1.6], [1, 23, 16, 0.7]];
    for (let k = 0; k < 4; k++) {
      const [u, cx0, cy0, delay] = corners[k];
      const z0 = waveZ(u);
      const swayX = -2.2 + Math.sin(ph * 2 - delay) * 3.0;
      const swayY = Math.cos(ph * 2 - delay) * 1.4;
      for (let s = 0; s <= 12; s++) {
        const f = s / 12;
        const tx = cx0 + swayX * f;
        const ty = cy0 + swayY * f;
        const tz = z0 - f * 6.8;
        const rad = 1.0 + f * 0.9;
        for (let dy = -rad; dy <= rad; dy += 0.7) for (let dx = -rad; dx <= rad; dx += 0.7) {
          if (dx * dx + dy * dy <= rad * rad) put3(tx + dx, ty + dy, tz, dx < 0 ? "Y" : f > 0.65 ? "G" : "g", 20 + k);
        }
      }
    }

    flush(4.0);
    return canvas;
  };
})();
return flyingcarpet_iso;
},
function(){
const magicbroom_iso = (() => {
  // 魔法のほうき　12fps・48コマ（アイソメトリック）
  const pal = {
    K: "#201216", h: "#442416", H: "#764224", J: "#a86c3e", b: "#9a6c22",
    B: "#d4a23e", G: "#f8d46a", r: "#921828", R: "#e03038", P: "#ff8676",
    Y: "#ffe85c", W: "#ffffda"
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
  const S = 0.94, CX = 43, CY = 44;
  function clear() { col.fill(0); pid.fill(0); noInk.fill(0); outC.fill(0); zbf.fill(-1e9); data.fill(0); }
  function put3(x, y, z, c, part, nk = 0, oc = 0) {
    const px = Math.round(CX + (x - y) * S), py = Math.round(CY + (x + y) * 0.5 * S - z * S);
    if (px < 1 || px >= N - 1 || py < 1 || py >= N - 1) return;
    const i = py * N + px;
    if (z <= zbf[i]) return;
    zbf[i] = z; col[i] = pMap[c]; pid[i] = part; noInk[i] = nk; outC[i] = oc || INK;
  }
  function star(x, y, z, rad) {
    const px = Math.round(CX + (x - y) * S), py = Math.round(CY + (x + y) * 0.5 * S - z * S);
    const draw = (ox, oy, c) => {
      const ix = px + ox, iy = py + oy;
      if (ix < 2 || ix >= N - 2 || iy < 2 || iy >= N - 2) return;
      const i = iy * N + ix;
      zbf[i] = 999; col[i] = pMap[c]; noInk[i] = 1; outC[i] = 255;
    };
    draw(0, 0, "W");
    if (rad >= 1) { draw(-1, 0, "Y"); draw(1, 0, "Y"); draw(0, -1, "Y"); draw(0, 1, "Y"); }
    if (rad >= 2) { draw(-2, 0, "Y"); draw(2, 0, "Y"); draw(0, -2, "Y"); draw(0, 2, "Y"); }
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
    const bob = Math.sin(ph) * 3.2;
    const sweep = Math.sin(ph * 2) * 1.4;
    const tail = Math.sin(ph * 2 - 0.6) * 2.0;

    // Two tiny golden star sparkles spilling off the left bristles
    for (let k = 0; k < 2; k++) {
      const u = ((t + k * 24) % P) / P;
      if (u > 0.85) continue;
      const sx = -24 - u * 6 + k * 3;
      const sy = k * 5 - 2;
      const sz = -6 - u * 13 + bob;
      star(sx, sy, sz, u < 0.35 ? 2 : u < 0.65 ? 1 : 0);
    }

    // Thick bound golden straw bristle cone on left/rear (-X)
    for (let iu = 0; iu <= 46; iu++) {
      const u = iu / 46; // 0 neck (-8) -> 1 splayed tips (-28)
      const x = -8 - u * 20;
      const rad = 2.8 + Math.pow(u, 0.8) * 6.2;
      const dz = -u * 3.8 + sweep * u * u + bob;
      for (let a = 0; a < 36; a++) {
        const ang = (a / 36) * Math.PI * 2;
        const c = Math.cos(ang), s = Math.sin(ang);
        const rib = (Math.floor(a / 3) & 1) === 0;
        const colC = s > 0.45 ? (rib ? "G" : "B") : s < -0.45 ? "b" : (rib ? "B" : "b");
        put3(x, c * rad, dz + s * rad * 0.9, colC, 10);
      }
      if (iu === 46) {
        for (let rr = 0; rr <= rad; rr += 0.8) for (let a = 0; a < 24; a++) {
          const ang = (a / 24) * Math.PI * 2;
          put3(x, Math.cos(ang) * rr, dz + Math.sin(ang) * rr * 0.9, "b", 10);
        }
      }
    }

    // Long diagonal dark-brown wooden handle rising forward-right (+X, +Z)
    for (let iu = 0; iu <= 80; iu++) {
      const u = iu / 80;
      const x = -9 + u * 38;
      const y = 0;
      const z = bob + u * 21.0;
      const rad = u > 0.93 ? 2.6 : 1.9;
      for (let a = 0; a < 20; a++) {
        const ang = (a / 20) * Math.PI * 2;
        const s = Math.sin(ang), c = Math.cos(ang);
        put3(x, y + c * rad, z + s * rad, s > 0.35 ? "J" : s < -0.45 ? "h" : "H", 20);
      }
    }

    // Red ribbon bow & fluttering tails tied around bristle neck
    for (let dx = -2; dx <= 2; dx += 0.6) {
      for (let a = 0; a < 24; a++) {
        const ang = (a / 24) * Math.PI * 2;
        const s = Math.sin(ang), c = Math.cos(ang);
        put3(-8.5 + dx, c * 3.4, bob + s * 3.4, s > 0.4 ? "P" : s < -0.4 ? "r" : "R", 25);
      }
    }
    // Bow loops
    for (const sgn of [-1, 1]) {
      for (let j = 0; j <= 10; j++) {
        const u = j / 10;
        const r = Math.sin(u * Math.PI) * 2.2 + 0.5;
        for (let dr = -r; dr <= r; dr += 0.7) put3(-8.5 + sgn * u * 5.2, dr * 0.4, bob + 3.2 + u * 2.5 + dr * 0.7, sgn > 0 ? "P" : "R", 26);
      }
      // Fluttering tails hanging below
      for (let j = 0; j <= 14; j++) {
        const u = j / 14;
        const tx = -8.5 + sgn * u * 3.5 + tail * u;
        const ty = sgn * 1.4;
        const tz = bob - 2.6 - u * 8.5;
        put3(tx, ty, tz, sgn > 0 ? "R" : "r", 27);
        put3(tx + 0.7, ty, tz, "R", 27);
      }
    }

    flush(3.0);
    return canvas;
  };
})();
return magicbroom_iso;
},
function(){
const escapepod_iso = (() => {
  // 脱出ポッド　12fps・48コマ（アイソメトリック）
  const pal = {
    K: "#1a1422", D: "#343e58", M: "#7686a8", S: "#bacae4", A: "#eaf0fa",
    W: "#ffffff", h: "#a43a16", O: "#ec6c20", o: "#ffa838", Y: "#ffea76",
    b: "#1860ae", c: "#58cafc"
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
  const S = 0.98, CX = 43, CY = 42;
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
    const fn = opt && opt.fn, nk = opt && opt.noInk ? 1 : 0;
    const bb = projBounds(mx - rx, my - ry, mz - rz, mx + rx, my + ry, mz + rz);
    const ix = 1 / (rx * rx), iy = 1 / (ry * ry), iz = 1 / (rz * rz), A = ix + iy + iz;
    for (let py = bb[2]; py <= bb[3]; py++) for (let px = bb[0]; px <= bb[1]; px++) {
      const [sx, sy] = ray(px, py), ox = sx - mx, oy = sy - my, oz = -mz;
      const B = ox * ix + oy * iy + oz * iz, C = ox * ox * ix + oy * oy * iy + oz * oz * iz - 1, d = B * B - A * C;
      if (d < 0) continue;
      const t = (-B + Math.sqrt(d)) / A; if (t <= zbf[py * N + px]) continue;
      const lx = ox + t, ly = oy + t, lz = oz + t;
      let nx = lx * ix, ny = ly * iy, nz = lz * iz;
      const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
      const c = fn ? fn(lx, ly, lz, nx, ny, nz, nx * LX + ny * LY + nz * LZ) : shade(ramp, nx * LX + ny * LY + nz * LZ);
      if (c !== null) put(px, py, t, c, part, nk, 0);
    }
  }
  function cap(x0, y0, z0, x1, y1, z1, r0, r1, ramp, part, opt) {
    const ux = x1 - x0, uy = y1 - y0, uz = z1 - z0, len = Math.hypot(ux, uy, uz) || 1e-5, rm = Math.max(r0, r1);
    const bb = projBounds(Math.min(x0, x1) - rm, Math.min(y0, y1) - rm, Math.min(z0, z1) - rm,
                          Math.max(x0, x1) + rm, Math.max(y0, y1) + rm, Math.max(z0, z1) + rm);
    const fn = opt && opt.fn, nk = opt && opt.noInk ? 1 : 0, oc = opt && opt.out ? pMap[opt.out] : 0;
    const ax = ux / len, ay = uy / len, az = uz / len;
    const rX = Math.abs(az) < 0.9 ? 0 : 1, rZ = Math.abs(az) < 0.9 ? 1 : 0;
    let bx = ay * rZ, by = az * rX - ax * rZ, bz = -ay * rX;
    const bl = Math.hypot(bx, by, bz) || 1; bx /= bl; by /= bl; bz /= bl;
    const cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx;
    const db = bx + by + bz, dc = cx + cy + cz, da = ax + ay + az, k = (r1 - r0) / len, A = db * db + dc * dc - k * k * da * da;
    for (let py = bb[2]; py <= bb[3]; py++) for (let px = bb[0]; px <= bb[1]; px++) {
      const [rx, ry] = ray(px, py);
      for (let s = 0; s < 2; s++) {
        const sr = s ? r1 : r0; if (sr < 0.05) continue;
        const ox = rx - (s ? x1 : x0), oy = ry - (s ? y1 : y0), oz = -(s ? z1 : z0);
        const B = ox + oy + oz, C = ox * ox + oy * oy + oz * oz - sr * sr, disc = B * B - 3 * C;
        if (disc < 0) continue;
        const t = (-B + Math.sqrt(disc)) / 3; if (t <= zbf[py * N + px]) continue;
        const lx = ox + t, ly = oy + t, lz = oz + t, nx = lx / sr, ny = ly / sr, nz = lz / sr;
        const c = fn ? fn(s ? len : 0, nx, ny, nz, nx * LX + ny * LY + nz * LZ, px, py) : shade(ramp, nx * LX + ny * LY + nz * LZ);
        if (c !== null) put(px, py, t, c, part, nk, oc);
      }
      const ox0 = rx - x0, oy0 = ry - y0, oz0 = -z0;
      const ob = ox0 * bx + oy0 * by + oz0 * bz, oc0 = ox0 * cx + oy0 * cy + oz0 * cz, oa = ox0 * ax + oy0 * ay + oz0 * az;
      const rb = r0 + k * oa, B = ob * db + oc0 * dc - rb * k * da, C = ob * ob + oc0 * oc0 - rb * rb, disc = B * B - A * C;
      if (disc >= 0 && Math.abs(A) > 1e-6) {
        const t = (-B + Math.sqrt(disc)) / A;
        if (t > zbf[py * N + px]) {
          const h = oa + da * t;
          if (h >= 0 && h <= len) {
            const wb = ob + db * t, wc = oc0 + dc * t, rad = r0 + k * h;
            let lnx = wb, lny = wc, lnz = -k * rad;
            const nl = Math.hypot(lnx, lny, lnz) || 1; lnx /= nl; lny /= nl; lnz /= nl;
            const nx = lnx * bx + lny * cx + lnz * ax, ny = lnx * by + lny * cy + lnz * ay, nz = lnx * bz + lny * cz + lnz * az;
            const c = fn ? fn(h, nx, ny, nz, nx * LX + ny * LY + nz * LZ, px, py) : shade(ramp, nx * LX + ny * LY + nz * LZ);
            if (c !== null) put(px, py, t, c, part, nk, oc);
          }
        }
      }
    }
  }
  function tri(p0, p1, p2, ramp, part, opt) {
    const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
    const vx = p2[0] - p0[0], vy = p2[1] - p0[1], vz = p2[2] - p0[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
    let dv = nx + ny + nz; if (Math.abs(dv) < 1e-5) return;
    if (dv < 0) { if (!(opt && opt.twoSided)) return; nx = -nx; ny = -ny; nz = -nz; dv = -dv; }
    const nd = nx * LX + ny * LY + nz * LZ;
    const s0x = CX + (p0[0] - p0[1]) * S, s0y = CY + (p0[0] + p0[1]) * 0.5 * S - p0[2] * S;
    const s1x = CX + (p1[0] - p1[1]) * S, s1y = CY + (p1[0] + p1[1]) * 0.5 * S - p1[2] * S;
    const s2x = CX + (p2[0] - p2[1]) * S, s2y = CY + (p2[0] + p2[1]) * 0.5 * S - p2[2] * S;
    const mnX = Math.max(1, Math.floor(Math.min(s0x, s1x, s2x))), mxX = Math.min(N - 2, Math.ceil(Math.max(s0x, s1x, s2x)));
    const mnY = Math.max(1, Math.floor(Math.min(s0y, s1y, s2y))), mxY = Math.min(N - 2, Math.ceil(Math.max(s0y, s1y, s2y)));
    const area = (s1x - s0x) * (s2y - s0y) - (s2x - s0x) * (s1y - s0y); if (Math.abs(area) < 0.01) return;
    const invA = 1 / area, fz = nx * p0[0] + ny * p0[1] + nz * p0[2], invD = 1 / dv;
    for (let py = mnY; py <= mxY; py++) for (let px = mnX; px <= mxX; px++) {
      const w1 = ((s1x - px) * (s2y - py) - (s2x - px) * (s1y - py)) * invA;
      const w2 = ((s2x - px) * (s0y - py) - (s0x - px) * (s2y - py)) * invA;
      const w3 = 1 - w1 - w2;
      if (w1 < -0.02 || w2 < -0.02 || w3 < -0.02) continue;
      const [rx, ry] = ray(px, py), t = (fz - nx * rx - ny * ry) * invD;
      if (t <= zbf[py * N + px]) continue;
      put(px, py, t, shade(ramp, nd), part, 0, 0);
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
    const bob = Math.sin(ph) * 2.8;
    const breath = 0.5 + 0.5 * Math.sin(ph * 4);
    const fLen = 8 + breath * 6.5;
    const z = bob;
    const whtR = ["M", "S", "A", "W"];
    const orgR = ["h", "O", "o"];

    // Twin short breathing orange retro-thruster flames (-X)
    for (const oy of [-5.2, 5.2]) {
      cap(-19.0, oy, z, -19.0 - fLen, oy, z, 3.2, 0.5, orgR, 4, {
        noInk: 1, out: "h",
        fn: (h, nx, ny, nz, nd, px, py) => {
          const u = h / fLen;
          if (u < 0.25) return "W";
          if (u < 0.55) return "Y";
          return ((px + py + t) & 1) ? "o" : "O";
        }
      });
      cap(-13.5, oy, z, -19.2, oy, z, 3.4, 3.8, ["D", "M"], 8);
    }

    // Rear orange heat shield cap
    ell(-13.0, 0, z, 5.5, 13.5, 13.5, orgR, 10);

    // Main rounded white-and-orange capsule body pointing +X
    ell(1.5, 0, z, 18.0, 14.0, 13.5, whtR, 15, {
      fn: (lx, ly, lz, nx, ny, nz, nd) => {
        if (lx > -7.5 && lx < -2.2) return shade(orgR, nd + 0.1);
        if (lx > 12.2) return shade(orgR, nd + 0.1);
        if (Math.abs(lx - 4.0) < 0.5) return "S";
        return shade(whtR, nd + 0.12);
      }
    });

    // Small round cyan porthole dome pane on side (+Y)
    ell(5.5, 11.2, 2.0 + z, 5.2, 3.6, 5.2, ["b", "c", "e", "W"], 20, {
      fn: (lx, ly, lz, nx, ny, nz) => {
        if (lx * lx + lz * lz > 18.0) return "M";
        if (nz > 0.45 && lx < 0.5) return "W";
        if (nz > 0.1) return "c";
        return "b";
      }
    });

    // Dorsal & lateral orange stabilizer nub fins
    tri([-6, 0, 12.0 + z], [-13, 0, 11.5 + z], [-10, 0, 17.5 + z], orgR, 22, { twoSided: true });
    tri([-6, 12.0, z], [-13, 11.5, z], [-10, 17.5, z], orgR, 23, { twoSided: true });
    tri([-6, -12.0, z], [-13, -11.5, z], [-10, -17.5, z], orgR, 24, { twoSided: true });

    flush(3.0);
    return canvas;
  };
})();
return escapepod_iso;
},
function(){
const hovercar_iso = (() => {
  // 空飛ぶ車　12fps・48コマ（アイソメトリック）
  const pal = {
    K: "#16162a", D: "#344262", M: "#7486a8", S: "#b6c6e0", A: "#e8f0fa",
    W: "#ffffff", b: "#1460b2", B: "#28a8f4", c: "#8eecff", Y: "#ffea80"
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
  const S = 0.96, CX = 41, CY = 44;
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
    const fn = opt && opt.fn, nk = opt && opt.noInk ? 1 : 0;
    const bb = projBounds(mx - rx, my - ry, mz - rz, mx + rx, my + ry, mz + rz);
    const ix = 1 / (rx * rx), iy = 1 / (ry * ry), iz = 1 / (rz * rz), A = ix + iy + iz;
    for (let py = bb[2]; py <= bb[3]; py++) for (let px = bb[0]; px <= bb[1]; px++) {
      const [sx, sy] = ray(px, py), ox = sx - mx, oy = sy - my, oz = -mz;
      const B = ox * ix + oy * iy + oz * iz, C = ox * ox * ix + oy * oy * iy + oz * oz * iz - 1, d = B * B - A * C;
      if (d < 0) continue;
      const t = (-B + Math.sqrt(d)) / A; if (t <= zbf[py * N + px]) continue;
      const lx = ox + t, ly = oy + t, lz = oz + t;
      let nx = lx * ix, ny = ly * iy, nz = lz * iz;
      const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
      const c = fn ? fn(lx, ly, lz, nx, ny, nz, nx * LX + ny * LY + nz * LZ) : shade(ramp, nx * LX + ny * LY + nz * LZ);
      if (c !== null) put(px, py, t, c, part, nk, 0);
    }
  }
  function cyl(mx, my, z0, z1, r0, r1, ramp, part, opt) {
    const h = z1 - z0; if (h <= 0.001) return;
    const rm = Math.max(r0, r1), fn = opt && opt.fn, nk = opt && opt.noInk ? 1 : 0, oc = opt && opt.out ? pMap[opt.out] : 0;
    const bb = projBounds(mx - rm, my - rm, z0, mx + rm, my + rm, z1), k = (r1 - r0) / h;
    for (let py = bb[2]; py <= bb[3]; py++) for (let px = bb[0]; px <= bb[1]; px++) {
      const [sx, sy] = ray(px, py), ox = sx - mx, oy = sy - my;
      const tc = z1, cx1 = ox + tc, cy1 = oy + tc;
      if (cx1 * cx1 + cy1 * cy1 <= r1 * r1 && tc > zbf[py * N + px]) {
        const c = fn ? fn(cx1, cy1, h, 0, 0, 1, LZ) : shade(ramp, LZ);
        if (c !== null) put(px, py, tc, c, part, nk, oc);
      }
      const rb = r0 - k * z0, A = 2 - k * k, B = ox + oy - rb * k, C = ox * ox + oy * oy - rb * rb, disc = B * B - A * C;
      if (disc >= 0 && Math.abs(A) > 1e-6) {
        const t = (-B + Math.sqrt(disc)) / A;
        if (t >= z0 && t <= z1 && t > zbf[py * N + px]) {
          const lx = ox + t, ly = oy + t, lz = t - z0, rad = r0 + k * lz;
          let nx = lx, ny = ly, nz = -k * rad; const nl = Math.hypot(nx, ny, nz) || 1;
          const c = fn ? fn(lx, ly, lz, nx / nl, ny / nl, nz / nl, (nx * LX + ny * LY + nz * LZ) / nl) : shade(ramp, (nx * LX + ny * LY + nz * LZ) / nl);
          if (c !== null) put(px, py, t, c, part, nk, oc);
        }
      }
    }
  }
  function put3(x, y, z, c, part, nk = 1, oc = 0) {
    put(Math.round(CX + (x - y) * S), Math.round(CY + (x + y) * 0.5 * S - z * S), z, c, part, nk, oc);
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
    const bob = Math.sin(ph) * 2.8;
    const seq = Math.floor(t / 12);
    const hlOn = 0.5 + 0.5 * Math.sin(ph * 4);
    const z = bob + 2.0;

    // 4 blue glowing hover ring pods underneath (sequential pulse)
    const pods = [[-13, -10.5, 0], [-13, 10.5, 1], [13, -10.5, 2], [13, 10.5, 3]];
    for (const [px, py, idx] of pods) {
      const hot = seq === idx;
      if (hot) {
        for (let a = 0; a < 44; a++) {
          if ((a + t) & 1) continue;
          const ang = (a / 44) * Math.PI * 2;
          put3(px + Math.cos(ang) * 6.8, py + Math.sin(ang) * 6.8, z - 11.2, "c", 1, 1, 255);
        }
      }
      cyl(px, py, z - 7.5, z - 5.2, 6.2, 5.8, ["b", "B", "c"], 4 + idx, {
        noInk: 1, out: "b", fn: (lx, ly, lz) => lz < 1.0 ? (hot ? "W" : "c") : (hot ? "c" : "B")
      });
      cyl(px, py, z - 5.2, z - 2.0, 7.2, 6.8, ["D", "M"], 8 + idx);
    }

    // Warm yellow front headlights glow tufts
    for (const sy of [-6.8, 6.8]) {
      ell(21.5, sy, 2.0 + z, 2.2, 2.2, 2.0, ["Y", "W"], 14, { noInk: 1 });
      if (hlOn > 0.35) {
        for (let dx = 2; dx <= 6; dx += 1.5) for (let dy = -1.5; dy <= 1.5; dy += 1.5) {
          if (((Math.round(dx) + Math.round(dy)) & 1) === 0) put3(22 + dx, sy + dy, 2.0 + z, hlOn > 0.6 ? "W" : "Y", 15, 1, 255);
        }
      }
    }

    // Rounded silver & cyan retro-future car body facing +X
    ell(0, 0, 2.2 + z, 22.8, 12.6, 6.8, ["M", "S", "A", "W"], 20, {
      fn: (lx, ly, lz, nx, ny, nz, nd) => {
        if (lz > -1.0 && lz < 1.2 && Math.abs(lx) < 20.5) return lz > 0.1 ? "c" : "B";
        if (nz > 0.72) return "W";
        if (nz < -0.4) return "M";
        return shade(["M", "S", "A", "W"], nd + 0.1);
      }
    });

    // Glossy cyan dome canopy glass
    ell(-1.0, 0, 7.5 + z, 13.0, 9.2, 7.2, ["b", "B", "c", "W"], 25, {
      fn: (lx, ly, lz, nx, ny, nz) => {
        if (nz > 0.62 && lx < 3.0 && ly > -3.0) return "W";
        if (nz > 0.28) return "c";
        if (nz < -0.1) return "b";
        return "B";
      }
    });

    flush(3.0);
    return canvas;
  };
})();
return hovercar_iso;
},
function(){
const walkermech_iso = (() => {
  // 多脚歩行メカ　12fps・48コマ（アイソメトリック）
  const pal = {
    K: "#18141e", D: "#303648", M: "#5e6880", S: "#9aa8c2", y: "#c28010",
    Y: "#f2be26", g: "#ffea6c", W: "#fffce0", b: "#1860a8", c: "#4cc4fa"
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
  const S = 0.68, CX = 41, CY = 43;
  const LX = -0.42, LY = 0.36, LZ = 0.83;
  function shade(ramp, nd) {
    const v = (nd + 0.56) / 1.42;
    return ramp[v <= 0 ? 0 : v >= 1 ? ramp.length - 1 : Math.floor(v * ramp.length)];
  }
  function clear() { col.fill(0); pid.fill(0); noInk.fill(0); outC.fill(0); zbf.fill(-1e9); data.fill(0); }
  function put(x, y, t, c, part, nk = 0) {
    if (x < 1 || x >= N - 1 || y < 1 || y >= N - 1) return;
    const i = y * N + x; if (t <= zbf[i]) return;
    const ci = typeof c === "number" ? c : pMap[c]; if (!ci) return;
    zbf[i] = t; col[i] = ci; pid[i] = part; noInk[i] = nk; outC[i] = INK;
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
    const fn = opt && opt.fn, nk = opt && opt.noInk ? 1 : 0;
    const bb = projBounds(mx - rx, my - ry, mz - rz, mx + rx, my + ry, mz + rz);
    const ix = 1 / (rx * rx), iy = 1 / (ry * ry), iz = 1 / (rz * rz), A = ix + iy + iz;
    for (let py = bb[2]; py <= bb[3]; py++) for (let px = bb[0]; px <= bb[1]; px++) {
      const [sx, sy] = ray(px, py), ox = sx - mx, oy = sy - my, oz = -mz;
      const B = ox * ix + oy * iy + oz * iz, C = ox * ox * ix + oy * oy * iy + oz * oz * iz - 1, d = B * B - A * C;
      if (d < 0) continue;
      const t = (-B + Math.sqrt(d)) / A; if (t <= zbf[py * N + px]) continue;
      const lx = ox + t, ly = oy + t, lz = oz + t;
      let nx = lx * ix, ny = ly * iy, nz = lz * iz;
      const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
      const c = fn ? fn(lx, ly, lz, nx, ny, nz, nx * LX + ny * LY + nz * LZ, px, py) : shade(ramp, nx * LX + ny * LY + nz * LZ);
      if (c !== null) put(px, py, t, c, part, nk);
    }
  }
  function cyl(mx, my, z0, z1, r0, r1, ramp, part) {
    const h = z1 - z0, rm = Math.max(r0, r1), bb = projBounds(mx - rm, my - rm, z0, mx + rm, my + rm, z1), k = (r1 - r0) / h;
    for (let py = bb[2]; py <= bb[3]; py++) for (let px = bb[0]; px <= bb[1]; px++) {
      const [sx, sy] = ray(px, py), ox = sx - mx, oy = sy - my;
      const tc = z1, cx1 = ox + tc, cy1 = oy + tc;
      if (cx1 * cx1 + cy1 * cy1 <= r1 * r1 && tc > zbf[py * N + px]) put(px, py, tc, shade(ramp, LZ), part, 0);
      const rb = r0 - k * z0, A = 2 - k * k, B = ox + oy - rb * k, C = ox * ox + oy * oy - rb * rb, disc = B * B - A * C;
      if (disc >= 0 && Math.abs(A) > 1e-6) {
        const t = (-B + Math.sqrt(disc)) / A;
        if (t >= z0 && t <= z1 && t > zbf[py * N + px]) {
          const lx = ox + t, ly = oy + t, lz = t - z0, rad = r0 + k * lz;
          let nx = lx, ny = ly, nz = -k * rad; const nl = Math.hypot(nx, ny, nz) || 1;
          put(px, py, t, shade(ramp, (nx * LX + ny * LY + nz * LZ) / nl), part, 0);
        }
      }
    }
  }
  function cap(x0, y0, z0, x1, y1, z1, r0, r1, ramp, part, opt) {
    const ux = x1 - x0, uy = y1 - y0, uz = z1 - z0, len = Math.hypot(ux, uy, uz) || 1e-5, rm = Math.max(r0, r1);
    const bb = projBounds(Math.min(x0, x1) - rm, Math.min(y0, y1) - rm, Math.min(z0, z1) - rm,
                          Math.max(x0, x1) + rm, Math.max(y0, y1) + rm, Math.max(z0, z1) + rm);
    const nk = opt && opt.noInk ? 1 : 0;
    const ax = ux / len, ay = uy / len, az = uz / len;
    const rX = Math.abs(az) < 0.9 ? 0 : 1, rZ = Math.abs(az) < 0.9 ? 1 : 0;
    let bx = ay * rZ, by = az * rX - ax * rZ, bz = -ay * rX;
    const bl = Math.hypot(bx, by, bz) || 1; bx /= bl; by /= bl; bz /= bl;
    const cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx;
    const db = bx + by + bz, dc = cx + cy + cz, da = ax + ay + az, k = (r1 - r0) / len, A = db * db + dc * dc - k * k * da * da;
    for (let py = bb[2]; py <= bb[3]; py++) for (let px = bb[0]; px <= bb[1]; px++) {
      const [rx, ry] = ray(px, py);
      for (let s = 0; s < 2; s++) {
        const sr = s ? r1 : r0; if (sr < 0.05) continue;
        const ox = rx - (s ? x1 : x0), oy = ry - (s ? y1 : y0), oz = -(s ? z1 : z0);
        const B = ox + oy + oz, C = ox * ox + oy * oy + oz * oz - sr * sr, disc = B * B - 3 * C;
        if (disc < 0) continue;
        const t = (-B + Math.sqrt(disc)) / 3; if (t <= zbf[py * N + px]) continue;
        const lx = ox + t, ly = oy + t, lz = oz + t;
        put(px, py, t, shade(ramp, (lx * LX + ly * LY + lz * LZ) / sr), part, nk);
      }
      const ox0 = rx - x0, oy0 = ry - y0, oz0 = -z0;
      const ob = ox0 * bx + oy0 * by + oz0 * bz, oc0 = ox0 * cx + oy0 * cy + oz0 * cz, oa = ox0 * ax + oy0 * ay + oz0 * az;
      const rb = r0 + k * oa, B = ob * db + oc0 * dc - rb * k * da, C = ob * ob + oc0 * oc0 - rb * rb, disc = B * B - A * C;
      if (disc >= 0 && Math.abs(A) > 1e-6) {
        const t = (-B + Math.sqrt(disc)) / A;
        if (t > zbf[py * N + px]) {
          const h = oa + da * t;
          if (h >= 0 && h <= len) {
            const wb = ob + db * t, wc = oc0 + dc * t, rad = r0 + k * h;
            let lnx = wb, lny = wc, lnz = -k * rad; const nl = Math.hypot(lnx, lny, lnz) || 1;
            const nx = (lnx * bx + lny * cx + lnz * ax) / nl, ny = (lnx * by + lny * cy + lnz * ay) / nl, nz = (lnx * bz + lny * cz + lnz * az) / nl;
            put(px, py, t, shade(ramp, nx * LX + ny * LY + nz * LZ), part, nk);
          }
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
    const bob = Math.sin(ph * 2) * 2.0;
    const z = 8.0 + bob;

    // 4 articulated spider legs stepping diagonally in alternating pairs
    const legs = [
      [1, 1, 0, 4], [1, -1, Math.PI, 8], [-1, 1, Math.PI, 12], [-1, -1, 0, 16]
    ];
    for (const [sx, sy, off, id] of legs) {
      const step = Math.sin(ph + off) * 3.8;
      const lift = Math.max(0, Math.cos(ph + off)) * 5.2;
      const hx = sx * 9.5, hy = sy * 9.5, hz = z - 4.0;
      const kx = sx * 17.5 + step * 0.4, ky = sy * 17.5, kz = z + 2.5 + lift * 0.4;
      const fx = sx * 21.0 + step, fy = sy * 21.0, fz = -14.5 + lift;
      cap(hx, hy, hz, kx, ky, kz, 2.2, 2.0, ["D", "M", "S"], id);
      cap(kx, ky, kz, fx, fy, fz, 2.0, 1.8, ["D", "M", "S"], id + 1);
      ell(kx, ky, kz, 3.0, 3.0, 3.0, ["y", "Y", "g"], id + 2);
      cyl(fx, fy, fz - 1.5, fz + 0.8, 3.2, 2.4, ["D", "M"], id + 3);
    }

    // Lower mechanical turret hub ring
    cyl(0, 0, z - 8.2, z - 3.5, 11.8, 12.6, ["D", "M", "S"], 22);

    // Rounded yellow cockpit pod facing +X with hazard stripe & blue dome visor
    ell(0, 0, z + 3.8, 13.5, 13.5, 11.5, ["y", "Y", "g", "W"], 25, {
      fn: (lx, ly, lz, nx, ny, nz, nd, px, py) => {
        if (lz > -6.5 && lz < -3.2) return ((px + py) % 6 < 3) ? "D" : "Y";
        return shade(["y", "Y", "g", "W"], nd + 0.08);
      }
    });
    // Right-facing round blue glass cockpit visor
    ell(10.0, 0, z + 4.8, 5.2, 6.2, 6.0, ["b", "c", "W"], 28, {
      fn: (lx, ly, lz, nx, ny, nz) => {
        if (nz > 0.45 && ny > -0.2) return "W";
        if (nz > 0.1) return "c";
        return "b";
      }
    });

    // Rear antenna with blinking yellow beacon
    cap(-6.5, -5.0, z + 11.8, -8.5, -5.0, z + 21.0, 0.9, 0.7, ["M", "S"], 30);
    ell(-8.5, -5.0, z + 21.5, 1.8, 1.8, 1.8, [t % 12 < 6 ? "g" : "Y"], 31, { noInk: 1 });

    flush(3.2);
    return canvas;
  };
})();
return walkermech_iso;
}
]);
