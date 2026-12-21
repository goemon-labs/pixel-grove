window.pixelBatch("2901-iso",[
function(){
const spacebattleship_iso = (() => {
  // 宇宙戦艦　12fps・48コマ（アイソメトリック）
  const pal = {
    K: "#161426", D: "#292f4a", B: "#445275", M: "#6b7ea3", S: "#9aaed1",
    A: "#cedef5", W: "#f7fbff", R: "#c23e3e", r: "#7a222e",
    b: "#185ca8", c: "#2ea4f0", e: "#8ce8ff", y: "#ffdc60"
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
    const k = pKeys[i];
    pMap[k] = i + 1;
    const n = parseInt(pal[k].slice(1), 16);
    pal32[i + 1] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const INK = pMap.K;
  const S = 1.0, CX = 44, CY = 42;
  const LX = -0.42, LY = 0.36, LZ = 0.83;

  function shade(ramp, nd) {
    const v = (nd + 0.58) / 1.42;
    return ramp[v <= 0 ? 0 : v >= 1 ? ramp.length - 1 : Math.floor(v * ramp.length)];
  }
  function clear() {
    col.fill(0); pid.fill(0); noInk.fill(0); outC.fill(0); zbf.fill(-1e9); data.fill(0);
  }
  function put(x, y, t, c, part, nk = 0, oc = 0) {
    if (x < 1 || x >= N - 1 || y < 1 || y >= N - 1) return;
    const i = y * N + x;
    if (t <= zbf[i]) return;
    const ci = typeof c === "number" ? c : pMap[c];
    if (!ci) return;
    zbf[i] = t; col[i] = ci; pid[i] = part; noInk[i] = nk; outC[i] = oc || INK;
  }
  function projBounds(x0, y0, z0, x1, y1, z1, pad = 2) {
    let mnX = 1e9, mxX = -1e9, mnY = 1e9, mxY = -1e9;
    const xs = [x0, x1], ys = [y0, y1], zs = [z0, z1];
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++) {
      const sx = CX + (xs[a] - ys[b]) * S;
      const sy = CY + (xs[a] + ys[b]) * 0.5 * S - zs[c] * S;
      if (sx < mnX) mnX = sx; if (sx > mxX) mxX = sx;
      if (sy < mnY) mnY = sy; if (sy > mxY) mxY = sy;
    }
    return [Math.max(1, Math.floor(mnX - pad)), Math.min(N - 2, Math.ceil(mxX + pad)),
            Math.max(1, Math.floor(mnY - pad)), Math.min(N - 2, Math.ceil(mxY + pad))];
  }
  function ray(px, py) {
    const u = (px - CX) / S, v = (py - CY) / S;
    return [v + 0.5 * u, v - 0.5 * u];
  }
  function box(mx, my, mz, hx, hy, hz, ramp, part, opt) {
    const fn = opt && opt.fn, nk = opt && opt.noInk ? 1 : 0, oc = opt && opt.out ? pMap[opt.out] : 0;
    const bb = projBounds(mx - hx, my - hy, mz - hz, mx + hx, my + hy, mz + hz);
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [rx, ry] = ray(px, py);
        const ox = rx - mx, oy = ry - my, oz = -mz;
        let t0 = -1e9, t1 = 1e9, nx = 0, ny = 0, nz = 0, hf = 0;
        let a = -hx - ox, b = hx - ox;
        if (a > t0) t0 = a; if (b < t1) { t1 = b; nx = 1; ny = 0; nz = 0; hf = 1; }
        a = -hy - oy; b = hy - oy;
        if (a > t0) t0 = a; if (b < t1) { t1 = b; nx = 0; ny = 1; nz = 0; hf = 2; }
        a = -hz - oz; b = hz - oz;
        if (a > t0) t0 = a; if (b < t1) { t1 = b; nx = 0; ny = 0; nz = 1; hf = 3; }
        if (t0 > t1 || t1 <= zbf[py * N + px]) continue;
        const lx = ox + t1, ly = oy + t1, lz = oz + t1;
        const nd = nx * LX + ny * LY + nz * LZ;
        let c = fn ? fn(lx, ly, lz, nx, ny, nz, nd, hf, px, py) : undefined;
        if (c === null) continue;
        if (c === undefined) c = shade(ramp, nd);
        put(px, py, t1, c, part, nk, oc);
      }
    }
  }
  function cap(x0, y0, z0, x1, y1, z1, r0, r1, ramp, part, opt) {
    const ux = x1 - x0, uy = y1 - y0, uz = z1 - z0;
    const len = Math.hypot(ux, uy, uz) || 1e-5;
    const rm = Math.max(r0, r1);
    const bb = projBounds(Math.min(x0, x1) - rm, Math.min(y0, y1) - rm, Math.min(z0, z1) - rm,
                          Math.max(x0, x1) + rm, Math.max(y0, y1) + rm, Math.max(z0, z1) + rm);
    const fn = opt && opt.fn, nk = opt && opt.noInk ? 1 : 0, oc = opt && opt.out ? pMap[opt.out] : 0;
    const ax = ux / len, ay = uy / len, az = uz / len;
    const rX = Math.abs(az) < 0.9 ? 0 : 1, rZ = Math.abs(az) < 0.9 ? 1 : 0;
    let bx = ay * rZ, by = az * rX - ax * rZ, bz = -ay * rX;
    const bl = Math.hypot(bx, by, bz) || 1; bx /= bl; by /= bl; bz /= bl;
    const cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx;
    const db = bx + by + bz, dc = cx + cy + cz, da = ax + ay + az;
    const k = (r1 - r0) / len, A = db * db + dc * dc - k * k * da * da;
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [rx, ry] = ray(px, py);
        for (let s = 0; s < 2; s++) {
          const sr = s ? r1 : r0; if (sr < 0.05) continue;
          const ox = rx - (s ? x1 : x0), oy = ry - (s ? y1 : y0), oz = -(s ? z1 : z0);
          const B = ox + oy + oz, C = ox * ox + oy * oy + oz * oz - sr * sr, disc = B * B - 3 * C;
          if (disc < 0) continue;
          const t = (-B + Math.sqrt(disc)) / 3;
          if (t <= zbf[py * N + px]) continue;
          const lx = ox + t, ly = oy + t, lz = oz + t, nx = lx / sr, ny = ly / sr, nz = lz / sr;
          const nd = nx * LX + ny * LY + nz * LZ;
          let c = fn ? fn(s ? len : 0, nx, ny, nz, nd, px, py) : undefined;
          if (c === null) continue;
          put(px, py, t, c === undefined ? shade(ramp, nd) : c, part, nk, oc);
        }
        const ox0 = rx - x0, oy0 = ry - y0, oz0 = -z0;
        const ob = ox0 * bx + oy0 * by + oz0 * bz, oc0 = ox0 * cx + oy0 * cy + oz0 * cz, oa = ox0 * ax + oy0 * ay + oz0 * az;
        const rb = r0 + k * oa, B = ob * db + oc0 * dc - rb * k * da, C = ob * ob + oc0 * oc0 - rb * rb;
        const disc = B * B - A * C;
        if (disc >= 0 && Math.abs(A) > 1e-6) {
          const t = (-B + Math.sqrt(disc)) / A;
          if (t > zbf[py * N + px]) {
            const h = oa + da * t;
            if (h >= 0 && h <= len) {
              const wb = ob + db * t, wc = oc0 + dc * t, rad = r0 + k * h;
              let lnx = wb, lny = wc, lnz = -k * rad;
              const nl = Math.hypot(lnx, lny, lnz) || 1; lnx /= nl; lny /= nl; lnz /= nl;
              const nx = lnx * bx + lny * cx + lnz * ax, ny = lnx * by + lny * cy + lnz * ay, nz = lnx * bz + lny * cz + lnz * az;
              const nd = nx * LX + ny * LY + nz * LZ;
              let c = fn ? fn(h, nx, ny, nz, nd, px, py) : undefined;
              if (c !== null) put(px, py, t, c === undefined ? shade(ramp, nd) : c, part, nk, oc);
            }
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
    const nk = opt && opt.noInk ? 1 : 0, fn = opt && opt.fn, oc = opt && opt.out ? pMap[opt.out] : 0;
    const s0x = CX + (p0[0] - p0[1]) * S, s0y = CY + (p0[0] + p0[1]) * 0.5 * S - p0[2] * S;
    const s1x = CX + (p1[0] - p1[1]) * S, s1y = CY + (p1[0] + p1[1]) * 0.5 * S - p1[2] * S;
    const s2x = CX + (p2[0] - p2[1]) * S, s2y = CY + (p2[0] + p2[1]) * 0.5 * S - p2[2] * S;
    const mnX = Math.max(1, Math.floor(Math.min(s0x, s1x, s2x))), mxX = Math.min(N - 2, Math.ceil(Math.max(s0x, s1x, s2x)));
    const mnY = Math.max(1, Math.floor(Math.min(s0y, s1y, s2y))), mxY = Math.min(N - 2, Math.ceil(Math.max(s0y, s1y, s2y)));
    const area = (s1x - s0x) * (s2y - s0y) - (s2x - s0x) * (s1y - s0y);
    if (Math.abs(area) < 0.01) return;
    const invA = 1 / area, fz = nx * p0[0] + ny * p0[1] + nz * p0[2], invD = 1 / dv;
    for (let py = mnY; py <= mxY; py++) {
      for (let px = mnX; px <= mxX; px++) {
        const w1 = ((s1x - px) * (s2y - py) - (s2x - px) * (s1y - py)) * invA;
        const w2 = ((s2x - px) * (s0y - py) - (s0x - px) * (s2y - py)) * invA;
        const w3 = 1 - w1 - w2;
        if (w1 < -0.02 || w2 < -0.02 || w3 < -0.02) continue;
        const [rx, ry] = ray(px, py);
        const t = (fz - nx * rx - ny * ry) * invD;
        if (t <= zbf[py * N + px]) continue;
        let c = fn ? fn(rx + t, ry + t, t, nx, ny, nz, nd, px, py) : undefined;
        if (c === null) continue;
        put(px, py, t, c === undefined ? shade(ramp, nd) : c, part, nk, oc);
      }
    }
  }
  function quad(p0, p1, p2, p3, ramp, part, opt) { tri(p0, p1, p2, ramp, part, opt); tri(p0, p2, p3, ramp, part, opt); }
  function flush(gap = 3.2) {
    for (let y = 0; y < N; y++) {
      const row = y * N;
      for (let x = 0; x < N; x++) {
        const i = row + x, c = col[i];
        if (!c) {
          let bestZ = -1e9, bc = 0;
          if (x > 0 && col[i - 1] && zbf[i - 1] > bestZ) { bestZ = zbf[i - 1]; bc = outC[i - 1]; }
          if (x < N - 1 && col[i + 1] && zbf[i + 1] > bestZ) { bestZ = zbf[i + 1]; bc = outC[i + 1]; }
          if (y > 0 && col[i - N] && zbf[i - N] > bestZ) { bestZ = zbf[i - N]; bc = outC[i - N]; }
          if (y < N - 1 && col[i + N] && zbf[i + N] > bestZ) { bestZ = zbf[i + N]; bc = outC[i + N]; }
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
    const bob = Math.sin(ph) * 2.0;
    const f1 = 0.5 + 0.5 * Math.sin(ph * 6);
    const f2 = 0.5 + 0.5 * Math.cos(ph * 8 + 1.1);
    const hullR = ["D", "B", "M", "S", "A"];
    const deckR = ["M", "S", "A", "W"];
    const flameR = ["b", "c", "e", "W"];
    const z = bob;

    // 3 glowing blue-white engine plumes aft (-X)
    const pMain = 11 + f1 * 4.5, pSub = 7.5 + f2 * 3.0;
    const plumes = [[0, 0.5, 3.8, pMain], [-6.8, 0.2, 2.3, pSub], [6.8, 0.2, 2.3, pSub]];
    for (const [oy, oz, rr, len] of plumes) {
      cap(-19.5, oy, oz + z, -19.5 - len, oy, oz + z, rr, 0.55, flameR, 5, {
        noInk: 1, out: "b",
        fn: (h, nx, ny, nz, nd, px, py) => {
          const u = h / len;
          if (u < 0.28) return f1 > 0.35 ? "W" : "e";
          if (u < 0.62) return "e";
          return ((px + py + t) & 1) ? "c" : "b";
        }
      });
    }

    // Rear heavy engine nacelles (left, center, right)
    for (const [oy, oz, rr, l] of [[0, 0.5, 4.9, 6], [-6.8, 0.2, 3.1, 5], [6.8, 0.2, 3.1, 5]]) {
      cap(-14.5, oy, oz + z, -14.5 - l, oy, oz + z, rr, rr * 1.08, ["D", "B", "M", "S"], 10, {
        fn: (h, nx, ny, nz, nd) => nx < -0.5 ? (f1 > 0.45 ? "W" : "e") : shade(["D", "B", "M", "S"], nd)
      });
    }

    // Swept dorsal & lateral stabilizer fins
    quad([-11, -7.5, 0 + z], [-17, -7.5, 0 + z], [-20, -14.5, -1.5 + z], [-14, -13.5, -1.5 + z], hullR, 12, { twoSided: true });
    quad([-11, 7.5, 0 + z], [-17, 7.5, 0 + z], [-20, 14.5, -1.5 + z], [-14, 13.5, -1.5 + z], hullR, 13, { twoSided: true });
    quad([-12, 0, 5 + z], [-18, 0, 5 + z], [-21, 0, 13.5 + z], [-16, 0, 13.5 + z], hullR, 14, { twoSided: true });

    // Ventral keel hull
    box(-1, 0, -5.8 + z, 11.5, 3.6, 2.2, ["D", "B", "M"], 15);

    // Main armored battleship hull block (aft section)
    box(-3, 0, 0 + z, 13.5, 7.6, 5.2, hullR, 20, {
      fn: (lx, ly, lz, nx, ny, nz, nd, hf, px, py) => {
        if (hf === 2) {
          if (lz > -1.8 && lz < 0.2) return (Math.round(lx) % 7 === 0) ? "D" : "R";
          if (lz <= -1.8 && lz > -3.0) return "r";
          if (lz > 1.2 && lz < 2.6 && (Math.abs(lx + 7) < 0.9 || Math.abs(lx) < 0.9 || Math.abs(lx - 7) < 0.9)) {
            return ((Math.round(lx) + (t >> 3)) & 1) ? "e" : "c";
          }
          if (Math.abs(lx + 3.5) < 0.45 || Math.abs(lx - 4.5) < 0.45) return "D";
          return lz > 3.6 ? "A" : lz < -3.6 ? "D" : "M";
        }
        if (hf === 3) {
          if (Math.abs(ly) > 5.8) return "A";
          if (Math.abs(ly) < 1.8) return "S";
          return "M";
        }
        return shade(hullR, nd);
      }
    });

    // Sharp wedge armored prow pointing down-right (+X)
    const bx = 10.5, tx = 27.5, bz = z;
    // Top prow slope
    tri([bx, -7.6, 5.2 + bz], [bx, 7.6, 5.2 + bz], [tx, 0, 1.0 + bz], deckR, 22, {
      fn: (wx, wy, wz, nx, ny, nz, nd) => Math.abs(wy) < 2.0 ? "W" : "A"
    });
    // Near flank (+Y) prow face with red stripe & glowing porthole
    quad([bx, 7.6, 5.2 + bz], [bx, 7.6, -5.2 + bz], [tx, 0, -2.0 + bz], [tx, 0, 1.0 + bz], hullR, 23, {
      fn: (wx, wy, wz, nx, ny, nz, nd) => {
        if (wz - bz > -1.8 && wz - bz < 0.0) return "R";
        if (wz - bz <= -1.8 && wz - bz > -2.8) return "r";
        if (wx > 22 && Math.abs(wz - bz - 0.1) < 0.8) return f1 > 0.45 ? "y" : "R";
        if (wx > 14 && wx < 16 && wz - bz > 1.2 && wz - bz < 2.4) return "e";
        return wz - bz > 2.2 ? "S" : "M";
      }
    });
    // Far flank (-Y) prow face
    quad([bx, -7.6, -5.2 + bz], [bx, -7.6, 5.2 + bz], [tx, 0, 1.0 + bz], [tx, 0, -2.0 + bz], hullR, 24);
    // Underside prow
    tri([bx, 7.6, -5.2 + bz], [bx, -7.6, -5.2 + bz], [tx, 0, -2.0 + bz], ["D", "B"], 25);

    // Command bridge tower & blinking beacon mast
    box(-7.5, 0, 8.8 + z, 4.8, 4.5, 4.2, hullR, 30, {
      fn: (lx, ly, lz, nx, ny, nz, nd, hf) => {
        if (hf === 1 && lz > 0.4 && lz < 2.2 && Math.abs(ly) < 3.4) return f1 > 0.5 ? "W" : "e";
        if (hf === 2 && lz > 0.4 && lz < 2.2 && lx > 0.0) return "c";
        if (hf === 3) return "A";
        return shade(hullR, nd);
      }
    });
    // Antenna mast & top nav beacon
    cap(-8.0, 0, 13.0 + z, -8.0, 0, 19.5 + z, 0.7, 0.6, ["B", "M", "S"], 32);
    cap(-8.0, 0, 20.0 + z, -8.0, 0, 20.6 + z, 1.3, 1.3, [t % 12 < 6 ? "R" : "y"], 33, { noInk: 1 });

    // Row of 3 twin-barrel deck turrets along forward spine
    for (const [tx0, ty0, tz0] of [[1.0, 0, 6.2], [7.8, 0, 6.0], [14.5, 0, 4.9]]) {
      box(tx0, ty0, tz0 + z, 2.0, 2.0, 1.3, deckR, 36);
      cap(tx0 + 1.5, ty0 - 0.8, tz0 + 0.3 + z, tx0 + 5.8, ty0 - 0.8, tz0 + 1.0 + z, 0.62, 0.5, ["B", "S", "A"], 37);
      cap(tx0 + 1.5, ty0 + 0.8, tz0 + 0.3 + z, tx0 + 5.8, ty0 + 0.8, tz0 + 1.0 + z, 0.62, 0.5, ["B", "S", "A"], 38);
    }

    flush(3.0);
    return canvas;
  };
})();
return spacebattleship_iso;
},
function(){
const starfighter_iso = (() => {
  // スターファイター　12fps・48コマ（アイソメトリック）
  const pal = {
    K: "#16162a", D: "#344266", M: "#687ea6", S: "#acc2e2", A: "#e0ecfa",
    W: "#fcfdff", b: "#144498", B: "#247ae4", c: "#4cbcfc", e: "#aaf2ff",
    d: "#26304c", y: "#ffc446"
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
  const S = 0.94, CX = 45, CY = 42;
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
  function makeRot(rx, ry, rz) {
    const cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), cz = Math.cos(rz), sz = Math.sin(rz);
    return [cz * cy, cz * sy * sx - sz * cx, cz * sy * cx + sz * sx, sz * cy, sz * sy * sx + cz * cx, sz * sy * cx - cz * sx, -sy, cy * sx, cy * cx];
  }
  function mul(m, x, y, z) {
    return [m[0] * x + m[1] * y + m[2] * z, m[3] * x + m[4] * y + m[5] * z, m[6] * x + m[7] * y + m[8] * z];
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
    const fn = opt && opt.fn, nk = opt && opt.noInk ? 1 : 0, oc = opt && opt.out ? pMap[opt.out] : 0;
    const bb = projBounds(mx - rx, my - ry, mz - rz, mx + rx, my + ry, mz + rz);
    const ix = 1 / (rx * rx), iy = 1 / (ry * ry), iz = 1 / (rz * rz), A = ix + iy + iz;
    for (let py = bb[2]; py <= bb[3]; py++) for (let px = bb[0]; px <= bb[1]; px++) {
      const [sx, sy] = ray(px, py);
      const ox = sx - mx, oy = sy - my, oz = -mz;
      const B = ox * ix + oy * iy + oz * iz, C = ox * ox * ix + oy * oy * iy + oz * oz * iz - 1;
      const d = B * B - A * C; if (d < 0) continue;
      const t = (-B + Math.sqrt(d)) / A; if (t <= zbf[py * N + px]) continue;
      const lx = ox + t, ly = oy + t, lz = oz + t;
      let nx = lx * ix, ny = ly * iy, nz = lz * iz;
      const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
      const nd = nx * LX + ny * LY + nz * LZ;
      let c = fn ? fn(lx, ly, lz, nx, ny, nz, nd, px, py) : undefined;
      if (c === null) continue;
      put(px, py, t, c === undefined ? shade(ramp, nd) : c, part, nk, oc);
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
        const nd = nx * LX + ny * LY + nz * LZ;
        let c = fn ? fn(s ? len : 0, nx, ny, nz, nd, px, py) : undefined;
        if (c === null) continue;
        put(px, py, t, c === undefined ? shade(ramp, nd) : c, part, nk, oc);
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
            const nd = nx * LX + ny * LY + nz * LZ;
            let c = fn ? fn(h, nx, ny, nz, nd, px, py) : undefined;
            if (c !== null) put(px, py, t, c === undefined ? shade(ramp, nd) : c, part, nk, oc);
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
    const nk = opt && opt.noInk ? 1 : 0, fn = opt && opt.fn, oc = opt && opt.out ? pMap[opt.out] : 0;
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
      let c = fn ? fn(rx + t, ry + t, t, nx, ny, nz, nd, px, py) : undefined;
      if (c === null) continue;
      put(px, py, t, c === undefined ? shade(ramp, nd) : c, part, nk, oc);
    }
  }
  function quad(p0, p1, p2, p3, ramp, part, opt) { tri(p0, p1, p2, ramp, part, opt); tri(p0, p2, p3, ramp, part, opt); }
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
    const roll = Math.sin(ph) * 0.24;
    const pitch = -0.18 - Math.cos(ph) * 0.05;
    const bob = Math.cos(ph) * 1.8;
    const jetLen = 11 + (0.5 + 0.5 * Math.sin(ph * 4)) * 7.5;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 6);
    const R = makeRot(roll, pitch, 0);
    const tf = (x, y, z) => { const p = mul(R, x, y, z); return [p[0], p[1], p[2] + bob]; };
    const whtR = ["M", "S", "A", "W"];
    const bluR = ["b", "B", "c"];

    // Pulsing blue-cyan-white rear exhaust plume (-X)
    const j0 = tf(-14.5, 0, 0), j1 = tf(-14.5 - jetLen, 0, 0);
    cap(j0[0], j0[1], j0[2], j1[0], j1[1], j1[2], 3.4, 0.5, ["b", "B", "c", "e", "W"], 5, {
      noInk: 1, out: "b",
      fn: (h, nx, ny, nz, nd, px, py) => {
        const u = h / jetLen;
        if (u < 0.28) return "W";
        if (u < 0.58) return "e";
        return ((px + py + t) & 1) ? "c" : "B";
      }
    });

    // Swept sharp delta wings with blue leading stripes & wingtip laser pods
    for (const sgn of [-1, 1]) {
      const a0 = tf(11, sgn * 3.8, -0.5);
      const a1 = tf(-12, sgn * 3.8, -0.5);
      const a2 = tf(-15.5, sgn * 23.0, -1.6);
      const a3 = tf(-8.5, sgn * 23.0, -1.6);
      quad(a0, a1, a2, a3, whtR, 12 + (sgn > 0 ? 1 : 0), {
        twoSided: true,
        fn: (wx, wy, wz, nx, ny, nz, nd) => shade(whtR, nd + 0.1)
      });
      // Blue leading edge trim strip
      cap(a0[0], a0[1], a0[2] + 0.2, a3[0], a3[1], a3[2] + 0.2, 1.35, 1.0, bluR, 15, { noInk: 1 });
      // Wingtip laser cannon & glowing tip
      const g0 = tf(-13.5, sgn * 22.8, -1.4), g1 = tf(0.5, sgn * 22.8, -1.4);
      cap(g0[0], g0[1], g0[2], g1[0], g1[1], g1[2], 1.1, 0.85, ["D", "M", "S"], 17);
      const gt = tf(1.2, sgn * 22.8, -1.4);
      cap(gt[0], gt[1], gt[2], gt[0] + 0.5, gt[1], gt[2], 0.9, 0.9, [pulse > 0.5 ? "y" : "c"], 18, { noInk: 1 });
    }

    // Ventral & dorsal swept stabilizer tail fins
    quad(tf(-6, 0, 3.2), tf(-14, 0, 3.2), tf(-18.5, 0, 11.5), tf(-12, 0, 11.5), bluR, 19, { twoSided: true });
    quad(tf(-7, 0, -3.2), tf(-14, 0, -3.2), tf(-16, 0, -8.5), tf(-11, 0, -8.0), ["b", "B"], 20, { twoSided: true });

    // Engine nozzle collar
    const n0 = tf(-10.5, 0, 0), n1 = tf(-14.5, 0, 0);
    cap(n0[0], n0[1], n0[2], n1[0], n1[1], n1[2], 4.2, 3.8, ["D", "M", "S"], 22, {
      fn: (h, nx, ny, nz, nd) => nx < -0.5 ? (pulse > 0.45 ? "W" : "e") : shade(["D", "M", "S"], nd)
    });

    // Sleek tapered white fuselage with cobalt blue side stripes & blue nose tip
    const f0 = tf(-11, 0, 0), f1 = tf(14, 0, 0), f2 = tf(24.5, 0, -0.3);
    cap(f0[0], f0[1], f0[2], f1[0], f1[1], f1[2], 4.6, 3.6, whtR, 25, {
      fn: (h, nx, ny, nz, nd) => {
        if (Math.abs(ny) > 0.72 && Math.abs(nz) < 0.35) return nz > 0 ? "c" : "B";
        if (nz < -0.55) return "M";
        return shade(whtR, nd + 0.12);
      }
    });
    cap(f1[0], f1[1], f1[2], f2[0], f2[1], f2[2], 3.5, 0.9, ["b", "B", "c", "W"], 26, {
      fn: (h, nx, ny, nz, nd) => h > 6.5 ? (nz > 0.1 ? "c" : "B") : shade(whtR, nd + 0.12)
    });

    // Glossy translucent cyan cockpit canopy
    const cpos = tf(2.5, 0, 3.6);
    ell(cpos[0], cpos[1], cpos[2], 6.4, 2.9, 2.9, ["d", "b", "c", "e", "W"], 30, {
      fn: (lx, ly, lz, nx, ny, nz, nd) => {
        if (nz > 0.55 && lx < 1.2 && ly > -1.0) return "W";
        if (nz > 0.25 && lx < 2.2) return "e";
        if (nz < -0.1) return "d";
        return "c";
      }
    });

    flush(2.8);
    return canvas;
  };
})();
return starfighter_iso;
},
function(){
const mechsuit_iso = (() => {
  // メカスーツ　12fps・48コマ（アイソメトリック）
  const pal = {
    K: "#141224", n: "#182244", N: "#2a3e72", B: "#4c669e", M: "#7686a6",
    S: "#a8b8d6", A: "#dce8f8", W: "#fafcff", c: "#1c9cec", e: "#88eaff",
    y: "#ffc240", R: "#d6483e"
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
  const S = 0.92, CX = 41, CY = 63;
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
  function box(mx, my, mz, hx, hy, hz, ramp, part, opt) {
    const fn = opt && opt.fn, nk = opt && opt.noInk ? 1 : 0, oc = opt && opt.out ? pMap[opt.out] : 0;
    const bb = projBounds(mx - hx, my - hy, mz - hz, mx + hx, my + hy, mz + hz);
    for (let py = bb[2]; py <= bb[3]; py++) for (let px = bb[0]; px <= bb[1]; px++) {
      const [rx, ry] = ray(px, py);
      const ox = rx - mx, oy = ry - my, oz = -mz;
      let t0 = -1e9, t1 = 1e9, nx = 0, ny = 0, nz = 0, hf = 0;
      let a = -hx - ox, b = hx - ox;
      if (a > t0) t0 = a; if (b < t1) { t1 = b; nx = 1; ny = 0; nz = 0; hf = 1; }
      a = -hy - oy; b = hy - oy;
      if (a > t0) t0 = a; if (b < t1) { t1 = b; nx = 0; ny = 1; nz = 0; hf = 2; }
      a = -hz - oz; b = hz - oz;
      if (a > t0) t0 = a; if (b < t1) { t1 = b; nx = 0; ny = 0; nz = 1; hf = 3; }
      if (t0 > t1 || t1 <= zbf[py * N + px]) continue;
      const lx = ox + t1, ly = oy + t1, lz = oz + t1, nd = nx * LX + ny * LY + nz * LZ;
      let c = fn ? fn(lx, ly, lz, nx, ny, nz, nd, hf, px, py) : undefined;
      if (c === null) continue;
      put(px, py, t1, c === undefined ? shade(ramp, nd) : c, part, nk, oc);
    }
  }
  function ell(mx, my, mz, rx, ry, rz, ramp, part, opt) {
    const fn = opt && opt.fn, nk = opt && opt.noInk ? 1 : 0, oc = opt && opt.out ? pMap[opt.out] : 0;
    const bb = projBounds(mx - rx, my - ry, mz - rz, mx + rx, my + ry, mz + rz);
    const ix = 1 / (rx * rx), iy = 1 / (ry * ry), iz = 1 / (rz * rz), A = ix + iy + iz;
    for (let py = bb[2]; py <= bb[3]; py++) for (let px = bb[0]; px <= bb[1]; px++) {
      const [sx, sy] = ray(px, py);
      const ox = sx - mx, oy = sy - my, oz = -mz;
      const B = ox * ix + oy * iy + oz * iz, C = ox * ox * ix + oy * oy * iy + oz * oz * iz - 1;
      const d = B * B - A * C; if (d < 0) continue;
      const t = (-B + Math.sqrt(d)) / A; if (t <= zbf[py * N + px]) continue;
      const lx = ox + t, ly = oy + t, lz = oz + t;
      let nx = lx * ix, ny = ly * iy, nz = lz * iz;
      const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
      const nd = nx * LX + ny * LY + nz * LZ;
      let c = fn ? fn(lx, ly, lz, nx, ny, nz, nd, px, py) : undefined;
      if (c === null) continue;
      put(px, py, t, c === undefined ? shade(ramp, nd) : c, part, nk, oc);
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
        const nd = nx * LX + ny * LY + nz * LZ;
        let c = fn ? fn(s ? len : 0, nx, ny, nz, nd, px, py) : undefined;
        if (c === null) continue;
        put(px, py, t, c === undefined ? shade(ramp, nd) : c, part, nk, oc);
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
            const nd = nx * LX + ny * LY + nz * LZ;
            let c = fn ? fn(h, nx, ny, nz, nd, px, py) : undefined;
            if (c !== null) put(px, py, t, c === undefined ? shade(ramp, nd) : c, part, nk, oc);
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
    const step = Math.sin(ph);
    const bob = Math.abs(step) * 2.2;
    const visorP = 0.5 + 0.5 * Math.sin(ph * 4);
    const jetP = 0.5 + 0.5 * Math.sin(ph * 8);
    const navyR = ["n", "N", "B"];
    const whtR = ["M", "S", "A", "W"];
    const z = bob;

    // Legs (far -Y, near +Y) stepping forward/back along +X
    const nLift = Math.max(0, step) * 4.5, fLift = Math.max(0, -step) * 4.5;
    const nX = step * 6.0, fX = -step * 6.0;
    // Near leg
    cap(0, 6.2, 16 + z, nX, 6.2, 4.5 + nLift, 4.2, 4.5, whtR, 10);
    box(nX, 6.2, 10.5 + nLift * 0.6, 3.8, 3.6, 2.5, navyR, 11);
    box(nX + 2.2, 6.2, 3.0 + nLift, 6.2, 4.2, 2.8, whtR, 12, {
      fn: (lx, ly, lz, nx, ny, nz, nd, hf) => hf === 3 ? "W" : lz < -1.0 ? "N" : shade(whtR, nd)
    });
    // Far leg
    cap(0, -6.2, 16 + z, fX, -6.2, 4.5 + fLift, 4.0, 4.3, ["n", "N", "M"], 14);
    box(fX, -6.2, 10.5 + fLift * 0.6, 3.6, 3.4, 2.4, navyR, 15);
    box(fX + 2.2, -6.2, 3.0 + fLift, 6.0, 4.0, 2.6, ["N", "M", "S"], 16);

    // Pelvis waist core
    box(0, 0, 17.5 + z, 6.5, 9.2, 3.6, navyR, 20);

    // Heavy armored white & navy chest torso
    box(0.5, 0, 28.5 + z, 8.8, 10.6, 8.2, whtR, 25, {
      fn: (lx, ly, lz, nx, ny, nz, nd, hf) => {
        if (hf === 1 && Math.abs(ly) < 4.5 && lz > 0.5 && lz < 4.8) {
          return (Math.abs(ly) < 3.0 && lz > 1.6 && lz < 3.6) ? (visorP > 0.45 ? "e" : "c") : "n";
        }
        if (hf === 1 && lz > -3.5 && lz < -1.6 && Math.abs(ly) < 2.2) return "y";
        if (hf === 2 && lz > -2.0 && lz < 3.5 && lx > -3.0) return "B";
        if (hf === 3) return "W";
        if (lz < -4.5) return "N";
        return shade(whtR, nd + 0.08);
      }
    });

    // Jetpack mounted behind (-X) with tiny glowing thruster puffs
    box(-11.5, 0, 30.0 + z, 4.2, 8.2, 7.6, navyR, 30);
    for (const sy of [-4.2, 4.2]) {
      cap(-12.5, sy, 23.2 + z, -14.0, sy, 20.0 + z, 2.2, 2.6, ["n", "M", "S"], 31);
      const puff = 3.5 + jetP * 4.5;
      cap(-14.0, sy, 19.6 + z, -15.5 - puff * 0.5, sy, 19.6 + z - puff, 2.2, 0.5, ["c", "e", "W"], 32, {
        noInk: 1, out: "c", fn: (h) => h < 2.0 ? "W" : "e"
      });
    }

    // Thick helmet head & blinking cyan visor facing +X
    ell(2.0, 0, 41.2 + z, 7.6, 7.6, 6.2, whtR, 35, {
      fn: (lx, ly, lz, nx, ny, nz, nd) => {
        if (nx > 0.48 && Math.abs(ny) < 0.72 && lz > -1.2 && lz < 2.2) {
          if (lz > 0.4 && Math.abs(ny) < 0.35) return visorP > 0.4 ? "W" : "e";
          return visorP > 0.65 ? "e" : "c";
        }
        return shade(whtR, nd + 0.12);
      }
    });
    // Head crest antenna
    cap(-1.0, 0, 46.5 + z, -5.5, 0, 52.0 + z, 1.3, 0.6, navyR, 36);

    // Shoulder pauldrons & armored gauntlet arms (near +Y has red trim!)
    for (const sgn of [-1, 1]) {
      const sy = sgn * 14.0;
      const swing = -sgn * step * 4.5;
      box(0.5, sy, 33.5 + z, 5.8, 5.2, 4.6, whtR, 40 + (sgn > 0 ? 1 : 0), {
        fn: (lx, ly, lz, nx, ny, nz, nd, hf) => {
          if (sgn > 0 && hf === 2 && lz > 0.2 && lz < 2.2 && Math.abs(lx) < 3.2) return "R";
          if (hf === 3) return "W";
          return shade(whtR, nd);
        }
      });
      cap(0.5, sy, 30.0 + z, swing + 2.5, sy, 20.5 + z, 3.2, 2.8, navyR, 42 + (sgn > 0 ? 1 : 0));
      box(swing + 4.0, sy, 18.0 + z, 4.2, 3.6, 3.4, sgn > 0 ? whtR : navyR, 44 + (sgn > 0 ? 1 : 0));
    }

    flush(3.0);
    return canvas;
  };
})();
return mechsuit_iso;
},
function(){
const hoverboard_iso = (() => {
  // ホバーボード　12fps・48コマ（アイソメトリック）
  const pal = {
    K: "#16162a", D: "#343c58", B: "#627294", M: "#9aaece", S: "#d0def0",
    W: "#f8fbff", b: "#125ca8", c: "#20a4f2", e: "#88eeff", f: "#defaff",
    R: "#ea485c"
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
  const S = 1.08, CX = 41, CY = 44;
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
  function cyl(mx, my, z0, z1, r0, r1, ramp, part, opt) {
    const h = z1 - z0; if (h <= 0.001) return;
    const rm = Math.max(r0, r1), fn = opt && opt.fn, nk = opt && opt.noInk ? 1 : 0, oc = opt && opt.out ? pMap[opt.out] : 0;
    const bb = projBounds(mx - rm, my - rm, z0, mx + rm, my + rm, z1);
    const k = (r1 - r0) / h;
    for (let py = bb[2]; py <= bb[3]; py++) for (let px = bb[0]; px <= bb[1]; px++) {
      const [sx, sy] = ray(px, py), ox = sx - mx, oy = sy - my;
      if (r1 > 0.01) {
        const tc = z1, cx1 = ox + tc, cy1 = oy + tc, d2 = cx1 * cx1 + cy1 * cy1;
        if (d2 <= r1 * r1 && tc > zbf[py * N + px]) {
          const c = fn ? fn(cx1, cy1, h, 0, 0, 1, LZ, px, py) : shade(ramp, LZ);
          if (c !== null) put(px, py, tc, c, part, nk, oc);
        }
      }
      const rb = r0 - k * z0, A = 2 - k * k, B = ox + oy - rb * k, C = ox * ox + oy * oy - rb * rb;
      const disc = B * B - A * C;
      if (disc >= 0 && Math.abs(A) > 1e-6) {
        const t = (-B + Math.sqrt(disc)) / A;
        if (t >= z0 && t <= z1 && t > zbf[py * N + px]) {
          const lx = ox + t, ly = oy + t, lz = t - z0, rad = r0 + k * lz;
          let nx = lx, ny = ly, nz = -k * rad;
          const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
          const nd = nx * LX + ny * LY + nz * LZ;
          const c = fn ? fn(lx, ly, lz, nx, ny, nz, nd, px, py) : shade(ramp, nd);
          if (c !== null) put(px, py, t, c, part, nk, oc);
        }
      }
    }
  }
  function put3(x, y, z, c, part, nk = 1, oc = 0) {
    put(Math.round(CX + (x - y) * S), Math.round(CY + (x + y) * 0.5 * S - z * S), z, c, part, nk, oc);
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
    const bob = Math.sin(ph) * 3.8;
    const p1 = 0.5 + 0.5 * Math.sin(ph * 4);
    const p2 = 0.5 + 0.5 * Math.sin(ph * 4 + 1.2);
    const pulse = 0.5 + 0.5 * Math.sin(ph * 4);
    const z = bob + 3.0;

    // Two repulsor ring pods + pulsing lower hover rings underneath board
    const pods = [[-13.5, 0, p1], [13.5, 0, p2]];
    for (const [px, py, pv] of pods) {
      // Lower detached glowing repulsor pulse ring
      const gr = 8.5 + pv * 2.2;
      const gz = z - 11.5 - pv * 4.5;
      for (let a = 0; a < 64; a++) {
        const ang = (a / 64) * Math.PI * 2;
        if ((a + t) % 2 === 0) {
          put3(px + Math.cos(ang) * gr, py + Math.sin(ang) * gr, gz, pv > 0.5 ? "e" : "c", 2, 1, 255);
        }
      }
      // Solid bright glowing hover ring disk
      cyl(px, py, z - 6.8, z - 4.4, 8.6, 8.2, ["b", "c", "e"], 5, {
        noInk: 1, out: "b",
        fn: (lx, ly, lz) => lz < 0.8 ? (pv > 0.5 ? "f" : "e") : "c"
      });
      // Outer metallic shroud
      cyl(px, py, z - 4.4, z - 1.2, 9.6, 9.2, ["D", "B", "M"], 7);
    }

    // Thick sculpted streamlined isometric hoverboard deck (along +X)
    const stepsU = 70, stepsV = 34;
    for (let iu = 0; iu <= stepsU; iu++) {
      const u = iu / stepsU; // 0 tail (-X) -> 1 nose (+X)
      const x = -28 + u * 56;
      const halfW = 11.2 * Math.pow(Math.max(0.02, Math.sin(Math.pow(u, 0.86) * Math.PI)), 0.42);
      const kick = u > 0.72 ? Math.pow((u - 0.72) / 0.28, 2) * 5.2 : (u < 0.16 ? Math.pow((0.16 - u) / 0.16, 2) * 2.4 : 0);
      const topZ = z + 2.2 + kick;
      const botZ = z - 2.0 + kick;
      for (let iv = 0; iv <= stepsV; iv++) {
        const v = iv / stepsV * 2 - 1;
        const y = v * halfW;
        // Deck top surface
        let tc = "S";
        if (Math.abs(v) > 0.82) tc = "W";
        else if (u > 0.18 && u < 0.82 && Math.abs(v) < 0.18) tc = pulse > 0.45 ? "e" : "c";
        else if (u > 0.08 && u < 0.18 && Math.abs(v) < 0.65) tc = "R";
        else if (u > 0.76) tc = "W";
        else if (v < -0.25) tc = "W";
        else if (v > 0.42) tc = "M";
        // Grip chevrons
        if (u > 0.30 && u < 0.68 && Math.abs(v) > 0.26 && Math.abs(v) < 0.56) {
          const ch = (x * 0.35 + Math.abs(y) * 0.4) % 3.2;
          if (ch < 0.7) tc = "B";
        }
        put3(x, y, topZ, tc, 10, 0);
        // Thick metallic outer rim wall
        if (iv === stepsV || iv === 0 || iu === 0 || iu === stepsU) {
          for (let h = botZ; h <= topZ; h += 0.6) {
            const c = h > topZ - 1.2 ? "S" : h < botZ + 1.1 ? "D" : (Math.round(x) % 5 === 0 ? "D" : "B");
            put3(x, y, h, c, 10, 0);
          }
        }
      }
    }

    flush(3.0);
    return canvas;
  };
})();
return hoverboard_iso;
},
function(){
const hoverbike_iso = (() => {
  // ホバーバイク　12fps・48コマ（アイソメトリック）
  const pal = {
    K: "#1c101e", r: "#7a1626", R: "#c22632", O: "#f04442", P: "#ff8a78",
    W: "#ffe8de", D: "#2e344a", B: "#606c8a", S: "#a8b8d4",
    b: "#145cae", c: "#28acf6", e: "#98f2ff"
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
  const S = 1.08, CX = 41, CY = 46;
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
  function cyl(mx, my, z0, z1, r0, r1, ramp, part, opt) {
    const h = z1 - z0; if (h <= 0.001) return;
    const rm = Math.max(r0, r1), fn = opt && opt.fn, nk = opt && opt.noInk ? 1 : 0, oc = opt && opt.out ? pMap[opt.out] : 0;
    const bb = projBounds(mx - rm, my - rm, z0, mx + rm, my + rm, z1);
    const k = (r1 - r0) / h;
    for (let py = bb[2]; py <= bb[3]; py++) for (let px = bb[0]; px <= bb[1]; px++) {
      const [sx, sy] = ray(px, py), ox = sx - mx, oy = sy - my;
      if (r1 > 0.01) {
        const tc = z1, cx1 = ox + tc, cy1 = oy + tc;
        if (cx1 * cx1 + cy1 * cy1 <= r1 * r1 && tc > zbf[py * N + px]) {
          const c = fn ? fn(cx1, cy1, h, 0, 0, 1, LZ) : shade(ramp, LZ);
          if (c !== null) put(px, py, tc, c, part, nk, oc);
        }
      }
      const rb = r0 - k * z0, A = 2 - k * k, B = ox + oy - rb * k, C = ox * ox + oy * oy - rb * rb, disc = B * B - A * C;
      if (disc >= 0 && Math.abs(A) > 1e-6) {
        const t = (-B + Math.sqrt(disc)) / A;
        if (t >= z0 && t <= z1 && t > zbf[py * N + px]) {
          const lx = ox + t, ly = oy + t, lz = t - z0, rad = r0 + k * lz;
          let nx = lx, ny = ly, nz = -k * rad;
          const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
          const c = fn ? fn(lx, ly, lz, nx, ny, nz, nx * LX + ny * LY + nz * LZ) : shade(ramp, nx * LX + ny * LY + nz * LZ);
          if (c !== null) put(px, py, t, c, part, nk, oc);
        }
      }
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
        const nd = nx * LX + ny * LY + nz * LZ;
        const c = fn ? fn(s ? len : 0, nx, ny, nz, nd) : shade(ramp, nd);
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
            const nd = nx * LX + ny * LY + nz * LZ;
            const c = fn ? fn(h, nx, ny, nz, nd) : shade(ramp, nd);
            if (c !== null) put(px, py, t, c, part, nk, oc);
          }
        }
      }
    }
  }
  function box(mx, my, mz, hx, hy, hz, ramp, part, opt) {
    const fn = opt && opt.fn, nk = opt && opt.noInk ? 1 : 0, oc = opt && opt.out ? pMap[opt.out] : 0;
    const bb = projBounds(mx - hx, my - hy, mz - hz, mx + hx, my + hy, mz + hz);
    for (let py = bb[2]; py <= bb[3]; py++) for (let px = bb[0]; px <= bb[1]; px++) {
      const [rx, ry] = ray(px, py);
      const ox = rx - mx, oy = ry - my, oz = -mz;
      let t0 = -1e9, t1 = 1e9, nx = 0, ny = 0, nz = 0, hf = 0;
      let a = -hx - ox, b = hx - ox;
      if (a > t0) t0 = a; if (b < t1) { t1 = b; nx = 1; ny = 0; nz = 0; hf = 1; }
      a = -hy - oy; b = hy - oy;
      if (a > t0) t0 = a; if (b < t1) { t1 = b; nx = 0; ny = 1; nz = 0; hf = 2; }
      a = -hz - oz; b = hz - oz;
      if (a > t0) t0 = a; if (b < t1) { t1 = b; nx = 0; ny = 0; nz = 1; hf = 3; }
      if (t0 > t1 || t1 <= zbf[py * N + px]) continue;
      const c = fn ? fn(ox + t1, oy + t1, oz + t1, nx, ny, nz, nx * LX + ny * LY + nz * LZ, hf) : shade(ramp, nx * LX + ny * LY + nz * LZ);
      if (c !== null) put(px, py, t1, c, part, nk, oc);
    }
  }
  function tri(p0, p1, p2, ramp, part, opt) {
    const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
    const vx = p2[0] - p0[0], vy = p2[1] - p0[1], vz = p2[2] - p0[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
    let dv = nx + ny + nz; if (Math.abs(dv) < 1e-5) return;
    if (dv < 0) { if (!(opt && opt.twoSided)) return; nx = -nx; ny = -ny; nz = -nz; dv = -dv; }
    const nd = nx * LX + ny * LY + nz * LZ, nk = opt && opt.noInk ? 1 : 0, fn = opt && opt.fn;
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
      const c = fn ? fn(rx + t, ry + t, t, nx, ny, nz, nd) : shade(ramp, nd);
      if (c !== null) put(px, py, t, c, part, nk, 0);
    }
  }
  function quad(p0, p1, p2, p3, ramp, part, opt) { tri(p0, p1, p2, ramp, part, opt); tri(p0, p2, p3, ramp, part, opt); }
  function put3(x, y, z, c, part, nk = 1, oc = 0) {
    put(Math.round(CX + (x - y) * S), Math.round(CY + (x + y) * 0.5 * S - z * S), z, c, part, nk, oc);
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
    const rearBob = Math.sin(ph) * 1.5;
    const frontBob = Math.sin(ph + 0.9) * 3.4;
    const p1 = 0.5 + 0.5 * Math.sin(ph * 4);
    const p2 = 0.5 + 0.5 * Math.cos(ph * 4);
    const redR = ["r", "R", "O", "P"];

    // Front & rear glowing blue hover turbine pods (no wheels!)
    for (const [px, bz, pv, id] of [[-15.5, rearBob, p1, 4], [15.5, frontBob, p2, 6]]) {
      const gz = bz - 8.5 - pv * 2.5;
      for (let a = 0; a < 56; a++) {
        if ((a + t) & 1) continue;
        const ang = (a / 56) * Math.PI * 2;
        put3(px + Math.cos(ang) * 8.2, Math.sin(ang) * 8.2, gz, pv > 0.5 ? "e" : "c", 1, 1, 255);
      }
      cyl(px, 0, bz - 4.2, bz - 1.5, 7.6, 7.4, ["b", "c", "e"], id, {
        noInk: 1, out: "b", fn: (lx, ly, lz) => lz < 1.0 ? (pv > 0.45 ? "W" : "e") : "c"
      });
      cyl(px, 0, bz - 1.5, bz + 2.5, 9.0, 8.6, ["D", "B", "S"], id + 1);
    }

    // Mechanical lower spine connecting pods
    cap(-15.5, 0, rearBob + 3.2, 15.5, 0, frontBob + 3.2, 3.8, 3.8, ["D", "B"], 10);

    // Rear cyan exhaust tuft
    cap(-21.5, 0, rearBob + 7.5, -26.5 - p1 * 3.5, 0, rearBob + 7.5, 2.2, 0.5, ["c", "e"], 12, { noInk: 1, out: "b" });

    // Streamlined red hoverbike body fairing (rear -> mid -> front cowl)
    cap(-19.5, 0, rearBob + 7.5, -4, 0, rearBob + 6.5, 4.2, 5.2, redR, 15, {
      fn: (h, nx, ny, nz, nd) => Math.abs(ny) > 0.8 && Math.abs(nz) < 0.25 ? "S" : shade(redR, nd + 0.08)
    });
    // Rear tail fin
    quad([-16, 0, rearBob + 9], [-21, 0, rearBob + 9], [-24, 0, rearBob + 15.5], [-18, 0, rearBob + 13.5], redR, 16, { twoSided: true });
    // Sleek red nose cowling curving down over front turbine
    cap(-2, 0, rearBob + 7.0, 15.5, 0, frontBob + 9.5, 5.2, 6.2, redR, 18, {
      fn: (h, nx, ny, nz, nd) => {
        if (Math.abs(ny) > 0.82 && Math.abs(nz) < 0.25) return "S";
        return shade(redR, nd + 0.12);
      }
    });
    cap(15.5, 0, frontBob + 9.5, 25.5, 0, frontBob + 5.0, 5.8, 2.4, redR, 19);
    // Bright headlight glint on nose
    cap(23.8, 0, frontBob + 6.2, 25.5, 0, frontBob + 5.4, 1.8, 1.6, ["e", "W"], 20, { noInk: 1 });

    // Dark rider saddle seat
    box(-4.5, 0, (rearBob + frontBob) * 0.5 + 11.2, 6.8, 3.8, 2.2, ["D", "B"], 24);

    // Silver handlebars & cyan tinted windscreen
    cap(10.5, -8.5, frontBob + 15.2, 10.5, 8.5, frontBob + 15.2, 1.2, 1.2, ["D", "S"], 28);
    cap(10.5, -3.5, frontBob + 13.0, 10.5, -3.5, frontBob + 15.2, 1.0, 1.0, ["D", "B"], 29);
    cap(10.5, 3.5, frontBob + 13.0, 10.5, 3.5, frontBob + 15.2, 1.0, 1.0, ["D", "B"], 30);
    quad([13.0, -4.2, frontBob + 13.5], [13.0, 4.2, frontBob + 13.5],
         [8.5, 3.8, frontBob + 20.5], [8.5, -3.8, frontBob + 20.5], ["c", "e", "W"], 32, { twoSided: true });

    flush(3.0);
    return canvas;
  };
})();
return hoverbike_iso;
},
function(){
const deepseasub_iso = (() => {
  // 深海探査艇　12fps・48コマ（アイソメトリック）
  const pal = {
    K: "#141628", D: "#425272", M: "#7a90b2", S: "#baccde", A: "#eaf2fc",
    W: "#ffffff", O: "#d68622", Y: "#fac638", y: "#fff292",
    b: "#1860a6", c: "#40b2f2", e: "#b0f0ff"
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
  const S = 0.88, CX = 37, CY = 46;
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
    const fn = opt && opt.fn, nk = opt && opt.noInk ? 1 : 0, oc = opt && opt.out === 255 ? 255 : (opt && opt.out ? pMap[opt.out] : 0);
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
      if (c !== null) put(px, py, t, c, part, nk, oc);
    }
  }
  function cyl(mx, my, z0, z1, r0, r1, ramp, part, opt) {
    const h = z1 - z0; if (h <= 0.001) return;
    const rm = Math.max(r0, r1), fn = opt && opt.fn, nk = opt && opt.noInk ? 1 : 0;
    const bb = projBounds(mx - rm, my - rm, z0, mx + rm, my + rm, z1), k = (r1 - r0) / h;
    for (let py = bb[2]; py <= bb[3]; py++) for (let px = bb[0]; px <= bb[1]; px++) {
      const [sx, sy] = ray(px, py), ox = sx - mx, oy = sy - my;
      if (r1 > 0.01) {
        const tc = z1, cx1 = ox + tc, cy1 = oy + tc;
        if (cx1 * cx1 + cy1 * cy1 <= r1 * r1 && tc > zbf[py * N + px]) {
          const c = fn ? fn(cx1, cy1, h, 0, 0, 1, LZ) : shade(ramp, LZ);
          if (c !== null) put(px, py, tc, c, part, nk, 0);
        }
      }
      const rb = r0 - k * z0, A = 2 - k * k, B = ox + oy - rb * k, C = ox * ox + oy * oy - rb * rb, disc = B * B - A * C;
      if (disc >= 0 && Math.abs(A) > 1e-6) {
        const t = (-B + Math.sqrt(disc)) / A;
        if (t >= z0 && t <= z1 && t > zbf[py * N + px]) {
          const lx = ox + t, ly = oy + t, lz = t - z0, rad = r0 + k * lz;
          let nx = lx, ny = ly, nz = -k * rad;
          const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
          const c = fn ? fn(lx, ly, lz, nx, ny, nz, nx * LX + ny * LY + nz * LZ) : shade(ramp, nx * LX + ny * LY + nz * LZ);
          if (c !== null) put(px, py, t, c, part, nk, 0);
        }
      }
    }
  }
  function cap(x0, y0, z0, x1, y1, z1, r0, r1, ramp, part, opt) {
    const ux = x1 - x0, uy = y1 - y0, uz = z1 - z0, len = Math.hypot(ux, uy, uz) || 1e-5, rm = Math.max(r0, r1);
    const bb = projBounds(Math.min(x0, x1) - rm, Math.min(y0, y1) - rm, Math.min(z0, z1) - rm,
                          Math.max(x0, x1) + rm, Math.max(y0, y1) + rm, Math.max(z0, z1) + rm);
    const fn = opt && opt.fn, nk = opt && opt.noInk ? 1 : 0, oc = opt && opt.out === 255 ? 255 : (opt && opt.out ? pMap[opt.out] : 0);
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
    const nd = nx * LX + ny * LY + nz * LZ, nk = opt && opt.noInk ? 1 : 0, fn = opt && opt.fn;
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
      const c = fn ? fn(rx + t, ry + t, t, nx, ny, nz, nd, px, py) : shade(ramp, nd);
      if (c !== null) put(px, py, t, c, part, nk, 0);
    }
  }
  function quad(p0, p1, p2, p3, ramp, part, opt) { tri(p0, p1, p2, ramp, part, opt); tri(p0, p2, p3, ramp, part, opt); }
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
    const bob = Math.sin(ph) * 1.8;
    const flicker = 0.5 + 0.5 * Math.sin(ph * 6);
    const grip = 0.5 + 0.5 * Math.sin(ph * 2);
    const whtR = ["M", "S", "A", "W"];
    const z = bob + 2.0;

    // Flickering yellow light cone ahead of searchlight (dithered opaque!)
    const reach = 12 + flicker * 3.5;
    cap(12.5, 0, 12.2 + z, 12.5 + reach, 0, 10.5 + z, 2.2, 7.2, ["Y", "y", "W"], 2, {
      noInk: 1, out: 255,
      fn: (h, nx, ny, nz, nd, px, py) => {
        const u = h / reach;
        if (u < 0.30) return flicker > 0.4 ? "W" : "y";
        if (u < 0.62) return ((px + py) & 1) ? "y" : "Y";
        return ((px + py) & 1) ? "Y" : null;
      }
    });

    // Bottom dark landing skids
    for (const sy of [-9.5, 9.5]) {
      cap(-11, sy, -12.5 + z, 11, sy, -12.5 + z, 1.5, 1.5, ["D", "M"], 5);
      cap(-6, sy, -12.5 + z, -4, sy * 0.7, -8.5 + z, 1.1, 1.1, ["D", "M"], 6);
      cap(6, sy, -12.5 + z, 4, sy * 0.7, -8.5 + z, 1.1, 1.1, ["D", "M"], 7);
    }

    // Rear tail fairing, vertical yellow rudder & spinning propeller
    cap(-7, 0, z, -22, 0, z, 9.5, 4.2, whtR, 10);
    quad([-15, 0, 5.5 + z], [-22, 0, 3.0 + z], [-20, 0, 14.0 + z], [-13, 0, 13.5 + z], ["O", "Y"], 12, { twoSided: true });
    // Spinning propeller blade bar
    const pa = ph * 8;
    const pz = Math.sin(pa) * 5.2, py0 = Math.cos(pa) * 5.2;
    cap(-23.5, -py0, z - pz, -23.5, py0, z + pz, 1.2, 1.2, ["D", "S"], 14);

    // Main glossy white pressure sphere with orange equatorial band & front cyan dome
    ell(0, 0, z, 13.5, 13.5, 12.8, whtR, 20, {
      fn: (lx, ly, lz, nx, ny, nz, nd) => {
        if (lz > -2.5 && lz < 0.0) return nd > 0.2 ? "Y" : "O";
        return shade(whtR, nd + 0.12);
      }
    });
    // Large spherical cyan observation viewport on front (+X)
    ell(9.2, 0, -0.5 + z, 5.8, 6.2, 5.8, ["b", "c", "e", "W"], 22, {
      fn: (lx, ly, lz, nx, ny, nz) => {
        if (nz > 0.55 && ny > -0.3) return "W";
        if (nz > 0.2) return "e";
        if (nz < -0.25) return "b";
        return "c";
      }
    });

    // Top yellow hatch tower & strong yellow searchlight housing
    cyl(-1.0, 0, 11.2 + z, 16.5 + z, 5.8, 5.2, ["O", "Y", "y"], 25);
    cap(5.0, 0, 12.2 + z, 12.5, 0, 12.2 + z, 2.8, 3.2, ["D", "M"], 26, {
      fn: (h, nx) => nx > 0.6 ? (flicker > 0.4 ? "W" : "y") : (nx > 0 ? "M" : "D")
    });

    // Two articulated front robotic manipulator arms with opening/closing pincer claws
    const jaw = 1.4 + grip * 2.4;
    for (const sgn of [-1, 1]) {
      const sy = sgn * 8.2;
      cap(8.0, sy, -7.2 + z, 17.5, sy * 1.12, -5.8 + z, 1.5, 1.4, ["D", "M", "S"], 30 + (sgn > 0 ? 1 : 0));
      ell(17.5, sy * 1.12, -5.8 + z, 2.0, 2.0, 2.0, ["O", "Y"], 32 + (sgn > 0 ? 1 : 0));
      cap(17.5, sy * 1.12, -5.8 + z, 23.5, sy * 1.0, -4.5 + z, 1.2, 1.1, ["M", "S"], 34 + (sgn > 0 ? 1 : 0));
      cap(23.5, sy * 1.0, -4.5 + z, 27.5, sy * 1.0, -4.5 + jaw + z, 0.85, 0.65, ["D", "S"], 36 + (sgn > 0 ? 1 : 0));
      cap(23.5, sy * 1.0, -4.5 + z, 27.5, sy * 1.0, -4.5 - jaw + z, 0.85, 0.65, ["D", "S"], 38 + (sgn > 0 ? 1 : 0));
    }

    // Rising glossy cyan bubbles near arms
    for (let k = 0; k < 2; k++) {
      const u = ((t + k * 24) % P) / P;
      const bx = 21 + k * 3.5 + Math.sin(u * Math.PI * 2) * 1.6;
      const by = k === 0 ? 9.5 : -6.5;
      const bz = -6 + u * 26;
      const br = k === 0 ? 2.4 : 1.9;
      ell(bx, by, bz, br, br, br, ["c", "e", "W"], 42 + k, {
        noInk: 1, out: "c", fn: (lx, ly, lz, nx, ny, nz) => (nz > 0.45 && ny > 0) ? "W" : "e"
      });
    }

    flush(3.0);
    return canvas;
  };
})();
return deepseasub_iso;
},
function(){
const balloonship_iso = (() => {
  // 気球船　12fps・48コマ（アイソメトリック）
  const pal = {
    K: "#221418", H: "#62341c", J: "#92542a", O: "#c27e44", C: "#bea686",
    c: "#e2d0ae", A: "#f8eed4", W: "#fffcf2", S: "#bacce0", R: "#ce483e",
    Y: "#eec244"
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
  const S = 1.02, CX = 41, CY = 46;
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
    const nk = opt && opt.noInk ? 1 : 0;
    const ax = ux / len, ay = uy / len, az = uz / len;
    const rX = Math.abs(az) < 0.9 ? 0 : 1, rZ = Math.abs(az) < 0.9 ? 1 : 0;
    let bx = ay * rZ, by = az * rX - ax * rZ, bz = -ay * rX;
    const bl = Math.hypot(bx, by, bz) || 1; bx /= bl; by /= bl; bz /= bl;
    const cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx;
    const db = bx + by + bz, dc = cx + cy + cz, da = ax + ay + az, k = (r1 - r0) / len, A = db * db + dc * dc - k * k * da * da;
    for (let py = bb[2]; py <= bb[3]; py++) for (let px = bb[0]; px <= bb[1]; px++) {
      const [rx, ry] = ray(px, py);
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
            put(px, py, t, shade(ramp, nx * LX + ny * LY + nz * LZ), part, nk, 0);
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
    const nd = nx * LX + ny * LY + nz * LZ, nk = opt && opt.noInk ? 1 : 0, fn = opt && opt.fn;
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
      if (c !== null) put(px, py, t, c, part, nk, 0);
    }
  }
  function quad(p0, p1, p2, p3, ramp, part, opt) { tri(p0, p1, p2, ramp, part, opt); tri(p0, p2, p3, ramp, part, opt); }
  function put3(x, y, z, c, part, nk = 0) {
    put(Math.round(CX + (x - y) * S), Math.round(CY + (x + y) * 0.5 * S - z * S), z, c, part, nk, 0);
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
    const bulge = 2.0 + (0.5 + 0.5 * Math.sin(ph * 2)) * 3.8;
    const fw = Math.sin(ph * 4) * 1.4;
    const z = bob;
    const woodR = ["H", "J", "O"];
    const creamR = ["C", "c", "A", "W"];

    // Suspension rigging ropes linking balloon harness to wooden hull
    for (const [bx, by, hx, hy] of [[-12, 7.5, -10, 5.5], [10, 7.5, 9, 5.5], [-12, -7.5, -10, -5.5], [10, -7.5, 9, -5.5]]) {
      cap(bx, by, 10 + z, hx, hy, -8.5 + z, 0.55, 0.55, ["H"], 5, { noInk: 1 });
    }

    // Rear tail rudder fin behind balloon
    quad([-20, 0, 18 + z], [-27, 0, 24 + z], [-27, 0, 14 + z], [-20, 0, 13 + z], ["H", "R"], 8, { twoSided: true });

    // Large cream oval gasbag balloon with leather straps & brass nose cap
    ell(0, 0, 19.5 + z, 23.0, 13.0, 12.6, creamR, 12, {
      fn: (lx, ly, lz, nx, ny, nz, nd) => {
        if (Math.abs(lz) < 1.35) return nd > 0.1 ? "O" : "H";
        if (Math.abs(lx + 11.5) < 1.3 || Math.abs(lx - 10.5) < 1.3) return nd > 0.1 ? "O" : "H";
        if (Math.abs(Math.abs(ly) - 5.2) < 0.7 || Math.abs(Math.abs(lz) - 5.6) < 0.6) return "C";
        return shade(creamR, nd + 0.1);
      }
    });
    ell(22.2, 0, 19.5 + z, 2.5, 3.2, 3.2, ["O", "Y", "W"], 13);

    // Small curved wooden ship hull suspended below
    for (let iu = 0; iu <= 56; iu++) {
      const u = iu / 56;
      const x = -16 + u * 35;
      const hw = 7.4 * Math.sin(Math.pow(u, 0.78) * Math.PI);
      const dz = u > 0.75 ? (u - 0.75) * 8 : (u < 0.18 ? (0.18 - u) * 7 : 0);
      for (let iv = -10; iv <= 10; iv++) {
        const v = iv / 10, y = v * hw;
        put3(x, y, -8.5 + dz + z, Math.abs(v) > 0.8 ? "O" : "J", 20);
        if (Math.abs(iv) === 10 || iu === 0 || iu === 56) {
          for (let h = -16.5 + dz * 0.4; h <= -8.5 + dz; h += 0.65) {
            const rel = (h + 16.5) / 8.0;
            let wc = rel > 0.75 ? "O" : rel < 0.25 ? "H" : "J";
            if (rel > 0.45 && rel < 0.62 && (Math.abs(x + 8) < 1.0 || Math.abs(x) < 1.0 || Math.abs(x - 7) < 1.0)) wc = "Y";
            put3(x, y, h + z, wc, 21);
          }
        }
      }
    }
    // Bowsprit pointing forward-right (+X)
    cap(15.5, 0, -7.2 + z, 25.0, 0, -3.5 + z, 1.0, 0.6, woodR, 22);

    // Rear mast & red flapping pennant flag
    cap(-12.5, 0, -9.0 + z, -12.5, 0, 1.0 + z, 0.75, 0.6, woodR, 24);
    tri([-12.5, 0, 0.8 + z], [-12.5, 0, -4.0 + z], [-20.5, fw, -1.6 + z], ["R"], 25, { twoSided: true });

    // Central mast & billowing white sail between balloon & hull
    cap(1.5, 0, -9.5 + z, 1.5, 0, 7.2 + z, 0.9, 0.75, woodR, 27);
    const sx0 = 1.5, sz0 = 5.5 + z, sz1 = -4.5 + z;
    for (let iv = 0; iv <= 18; iv++) {
      const v = iv / 18;
      const sailZ = sz0 + (sz1 - sz0) * v;
      const bCurve = Math.sin(v * Math.PI) * bulge;
      for (let ih = -10; ih <= 10; ih++) {
        const u = ih / 10;
        const sailY = u * 7.2;
        const sailX = sx0 + (1 - u * u * 0.45) * bCurve + 1.0;
        put3(sailX, sailY, sailZ, (u < 0.35 && v < 0.68) ? "W" : "S", 28);
      }
    }

    flush(3.0);
    return canvas;
  };
})();
return balloonship_iso;
},
function(){
const steamship_iso = (() => {
  // 蒸気船　12fps・48コマ（アイソメトリック）
  const pal = {
    K: "#141220", D: "#282c40", B: "#444c66", r: "#8a2a2e", R: "#d63c38",
    P: "#f87a68", S: "#a8b8d2", A: "#e2ecf8", W: "#ffffff",
    y: "#ffe078", c: "#4498dc"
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
  const S = 0.90, CX = 41, CY = 54;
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
  function box(mx, my, mz, hx, hy, hz, ramp, part, opt) {
    const fn = opt && opt.fn, nk = opt && opt.noInk ? 1 : 0;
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
      if (c !== null) put(px, py, t1, c, part, nk, 0);
    }
  }
  function ell(mx, my, mz, rx, ry, rz, ramp, part, opt) {
    const fn = opt && opt.fn, nk = opt && opt.noInk ? 1 : 0, oc = opt && opt.out ? pMap[opt.out] : 0;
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
      if (c !== null) put(px, py, t, c, part, nk, oc);
    }
  }
  function cyl(mx, my, z0, z1, r0, r1, ramp, part, opt) {
    const h = z1 - z0; if (h <= 0.001) return;
    const rm = Math.max(r0, r1), fn = opt && opt.fn, nk = opt && opt.noInk ? 1 : 0;
    const bb = projBounds(mx - rm, my - rm, z0, mx + rm, my + rm, z1), k = (r1 - r0) / h;
    for (let py = bb[2]; py <= bb[3]; py++) for (let px = bb[0]; px <= bb[1]; px++) {
      const [sx, sy] = ray(px, py), ox = sx - mx, oy = sy - my;
      if (r1 > 0.01) {
        const tc = z1, cx1 = ox + tc, cy1 = oy + tc;
        if (cx1 * cx1 + cy1 * cy1 <= r1 * r1 && tc > zbf[py * N + px]) {
          const c = fn ? fn(cx1, cy1, h, 0, 0, 1, LZ) : shade(ramp, LZ);
          if (c !== null) put(px, py, tc, c, part, nk, 0);
        }
      }
      const rb = r0 - k * z0, A = 2 - k * k, B = ox + oy - rb * k, C = ox * ox + oy * oy - rb * rb, disc = B * B - A * C;
      if (disc >= 0 && Math.abs(A) > 1e-6) {
        const t = (-B + Math.sqrt(disc)) / A;
        if (t >= z0 && t <= z1 && t > zbf[py * N + px]) {
          const lx = ox + t, ly = oy + t, lz = t - z0, rad = r0 + k * lz;
          let nx = lx, ny = ly, nz = -k * rad;
          const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
          const c = fn ? fn(lx, ly, lz, nx, ny, nz, nx * LX + ny * LY + nz * LZ) : shade(ramp, nx * LX + ny * LY + nz * LZ);
          if (c !== null) put(px, py, t, c, part, nk, 0);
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
            put(px, py, t, shade(ramp, nx * LX + ny * LY + nz * LZ), part, nk, 0);
          }
        }
      }
    }
  }
  function put3(x, y, z, c, part, nk = 0) {
    put(Math.round(CX + (x - y) * S), Math.round(CY + (x + y) * 0.5 * S - z * S), z, c, part, nk, 0);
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
    const bowBob = Math.sin(ph) * 1.4;
    const z = Math.sin(ph - 0.5) * 1.0;

    // Alternating round white steam puffs rising from twin red-black funnels
    for (const [fx, off] of [[-9.5, 0], [1.5, 24]]) {
      for (let k = 0; k < 2; k++) {
        const u = ((t + off + k * 24) % P) / P;
        if (u > 0.85) continue;
        const p = u / 0.85;
        const rad = 2.6 + p * 2.8;
        ell(fx - p * 7.0, Math.sin(p * Math.PI * 2) * 1.0, 23.0 + p * 11.0 + z,
            rad, rad, rad * 0.85, ["S", "A", "W"], 2 + k, { noInk: 1, out: "S" });
      }
    }

    // Black ocean liner hull with sharp right V-bow & red waterline stripe
    for (let iu = 0; iu <= 68; iu++) {
      const u = iu / 68; // 0 stern (-X) -> 1 bow (+X)
      const x = -23 + u * 49;
      const hw = u > 0.62 ? 8.2 * Math.max(0.05, 1 - Math.pow((u - 0.62) / 0.38, 1.55)) : (u < 0.14 ? 8.2 * (0.62 + u / 0.14 * 0.38) : 8.2);
      const lift = u > 0.65 ? ((u - 0.65) / 0.35) * bowBob : 0;
      const topZ = 2.0 + lift + z;
      const botZ = -7.5 + z;
      for (let iv = -10; iv <= 10; iv++) {
        const v = iv / 10, y = v * hw;
        put3(x, y, topZ, Math.abs(v) > 0.84 ? "B" : "S", 10);
        if (Math.abs(iv) === 10 || iu === 0 || iu === 68) {
          for (let h = botZ; h <= topZ; h += 0.65) {
            const rel = (h - botZ) / Math.max(1, topZ - botZ);
            let wc = rel < 0.25 ? "r" : rel < 0.42 ? "R" : rel > 0.86 ? "B" : "D";
            if (rel > 0.56 && rel < 0.72 && Math.round(x + 25) % 6 === 0 && u > 0.15 && u < 0.82) wc = "y";
            put3(x, y, h, wc, 11);
          }
        }
      }
    }

    // White lower & upper superstructure deckhouses
    const whtR = ["S", "A", "W"];
    box(-4.0, 0, 5.2 + z, 15.5, 6.2, 3.4, whtR, 15, {
      fn: (lx, ly, lz, nx, ny, nz, nd, hf) => {
        if (hf === 2 && lz > -0.5 && lz < 1.5 && Math.round(lx + 18) % 5 < 2 && Math.abs(lx) < 13) return (Math.round(lx) & 1) ? "y" : "c";
        if (hf === 3) return "W";
        return shade(whtR, nd);
      }
    });
    box(-4.5, 0, 10.6 + z, 11.5, 5.0, 2.4, whtR, 17, {
      fn: (lx, ly, lz, nx, ny, nz, nd, hf) => {
        if ((hf === 1 || hf === 2) && lz > -0.6 && lz < 1.0 && Math.round(lx + ly + 15) % 4 < 2) return "c";
        if (hf === 3) return "W";
        return shade(whtR, nd);
      }
    });

    // Twin red-and-black ocean liner funnels
    for (const fx of [-9.5, 1.5]) {
      cyl(fx, 0, 12.6 + z, 22.8 + z, 3.2, 2.9, ["r", "R", "P"], 22, {
        fn: (lx, ly, lz, nx, ny, nz, nd) => {
          if (lz > 6.8) return nd > 0.1 ? "B" : "D";
          return shade(["r", "R", "P"], nd);
        }
      });
    }

    // Bow mast & rigging line
    cap(16.0, 0, 2.0 + bowBob + z, 16.0, 0, 16.5 + bowBob + z, 0.75, 0.55, ["D", "B"], 26);
    cap(16.0, 0, 15.8 + bowBob + z, 23.0, 0, 2.2 + bowBob + z, 0.45, 0.45, ["S"], 27, { noInk: 1 });

    flush(3.0);
    return canvas;
  };
})();
return steamship_iso;
},
function(){
const yacht_iso = (() => {
  // ヨット　12fps・48コマ（アイソメトリック）
  const pal = {
    K: "#141a30", D: "#344a76", S: "#6280ae", A: "#bad2ee", a: "#e8f2fc",
    W: "#ffffff", b: "#1860bc", B: "#3098ec", c: "#74ceff", R: "#e0484c"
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
  const S = 1.0, CX = 41, CY = 56;
  function clear() { col.fill(0); pid.fill(0); noInk.fill(0); outC.fill(0); zbf.fill(-1e9); data.fill(0); }
  function put(x, y, t, c, part, nk = 0, oc = 0) {
    if (x < 1 || x >= N - 1 || y < 1 || y >= N - 1) return;
    const i = y * N + x; if (t <= zbf[i]) return;
    const ci = typeof c === "number" ? c : pMap[c]; if (!ci) return;
    zbf[i] = t; col[i] = ci; pid[i] = part; noInk[i] = nk; outC[i] = oc || INK;
  }
  function makeRotX(rx) {
    const c = Math.cos(rx), s = Math.sin(rx);
    return (x, y, z) => [x, y * c - z * s, y * s + z * c];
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
    const heel = Math.sin(ph) * 0.14;
    const bob = Math.cos(ph) * 1.4;
    const billow = 0.5 + 0.5 * Math.sin(ph * 2);
    const tf = makeRotX(heel);
    const p3 = (x, y, z, c, part, nk = 0) => {
      const q = tf(x, y, z + bob);
      put(Math.round(CX + (q[0] - q[1]) * S), Math.round(CY + (q[0] + q[1]) * 0.5 * S - q[2] * S), q[2] + 0.01, c, part, nk, 0);
    };
    const seg = (a, b, r, c, part) => {
      const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 1.8));
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u, z = a[2] + (b[2] - a[2]) * u;
        for (let dy = -r; dy <= r; dy++) for (let dz = -r; dz <= r; dz++) {
          if (dy * dy + dz * dz <= r * r + 0.1) p3(x, y + dy * 0.6, z + dz * 0.6, c, part);
        }
      }
    };

    // Slender white yacht hull with blue racing stripe
    for (let iu = 0; iu <= 68; iu++) {
      const u = iu / 68;
      const x = -22 + u * 48;
      const hw = u > 0.5 ? 7.6 * Math.max(0.05, 1 - Math.pow((u - 0.5) / 0.5, 1.5)) : (u < 0.2 ? 7.6 * (0.68 + u / 0.2 * 0.32) : 7.6);
      const topZ = 3.2 + (u > 0.65 ? (u - 0.65) * 3.5 : 0);
      const botZ = -4.5 + (u > 0.7 ? (u - 0.7) * 3.0 : 0);
      for (let iv = -10; iv <= 10; iv++) {
        const v = iv / 10, y = v * hw;
        p3(x, y, topZ, Math.abs(v) > 0.8 ? "W" : "a", 10);
        if (Math.abs(iv) === 10 || iu === 0 || iu === 68) {
          for (let h = botZ; h <= topZ; h += 0.65) {
            const rel = (h - botZ) / Math.max(1, topZ - botZ);
            const hc = rel > 0.8 ? "W" : (rel > 0.42 && rel < 0.56) ? "B" : (rel > 0.30 && rel <= 0.42) ? "b" : rel < 0.2 ? "S" : "a";
            p3(x, y, h, hc, 11);
          }
        }
      }
    }

    // Sleek small cabin coachroof with blue windows
    for (let ix = -10; ix <= 6; ix += 0.7) {
      const hw = 4.6 - Math.max(0, ix - 2) * 0.35;
      for (let iy = -hw; iy <= hw; iy += 0.7) {
        p3(ix, iy, 6.2, "W", 14);
        if (Math.abs(iy) > hw - 0.9 || Math.abs(ix - 6) < 0.8 || Math.abs(ix + 10) < 0.8) {
          for (let h = 3.2; h <= 6.2; h += 0.7) {
            const win = h > 4.0 && h < 5.4 && ((Math.abs(ix + 5) < 2.2) || (Math.abs(ix - 1) < 2.2));
            p3(ix, iy, h, win ? "c" : "a", 15);
          }
        }
      }
    }

    // Tall central mast & boom + tiny red pennant
    seg([0, 0, 3.0], [0, 0, 44.0], 1.1, "D", 20);
    seg([-19.5, 0, 8.8], [0, 0, 8.8], 0.9, "D", 21);
    const fw = Math.sin(ph * 4) * 1.4;
    for (let iu = 0; iu <= 10; iu++) {
      const u = iu / 10, span = (1 - u) * 2.2;
      for (let dz = -span; dz <= span; dz += 0.6) p3(-u * 8.0, fw * u, 42.5 + dz, "R", 22);
    }

    // Rear billowing blue-and-white striped mainsail
    const b1 = 3.8 + billow * 4.2;
    for (let iv = 0; iv <= 48; iv++) {
      const v = iv / 48; // 0 top -> 1 bottom
      const z = 41.5 - v * 32.0;
      const xEnd = -2.0 - v * 17.5;
      for (let iu = 0; iu <= 28; iu++) {
        const u = iu / 28;
        const x = -0.8 + (xEnd + 0.8) * u;
        const y = Math.sin(u * Math.PI) * Math.sin(v * Math.PI) * b1;
        let sc = u > 0.6 ? "W" : u < 0.25 ? "A" : "a";
        if (v > 0.36 && v < 0.50) sc = u > 0.6 ? "c" : "B";
        if (v > 0.66 && v < 0.78) sc = "b";
        p3(x, y, z, sc, 25);
      }
    }

    // Forward billowing white-and-blue jib sail
    const b2 = 3.0 + billow * 3.4;
    for (let iv = 0; iv <= 44; iv++) {
      const v = iv / 44;
      const z = 39.5 - v * 33.5;
      const xMax = 1.5 + v * 22.0;
      for (let iu = 0; iu <= 26; iu++) {
        const u = iu / 26;
        const x = 1.5 + (xMax - 1.5) * u;
        const y = Math.sin(u * Math.PI) * Math.sin(v * Math.PI) * b2;
        let sc = v > 0.78 ? "A" : u < 0.30 ? "B" : u > 0.72 ? "W" : "a";
        p3(x, y, z, sc, 26);
      }
    }

    flush(3.2);
    return canvas;
  };
})();
return yacht_iso;
},
function(){
const kayak_iso = (() => {
  // カヤック　12fps・48コマ（アイソメトリック）
  const pal = {
    K: "#201216", h: "#882e12", O: "#ce5616", o: "#f48622", G: "#ffc258",
    W: "#fff0c8", D: "#2a2e3e", B: "#525c76", Y: "#f8ca36", y: "#cc8a1a"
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
  const S = 0.94, CX = 41, CY = 43;
  function clear() { col.fill(0); pid.fill(0); noInk.fill(0); outC.fill(0); zbf.fill(-1e9); data.fill(0); }
  function put(x, y, t, c, part, nk = 0, oc = 0) {
    if (x < 1 || x >= N - 1 || y < 1 || y >= N - 1) return;
    const i = y * N + x; if (t <= zbf[i]) return;
    const ci = typeof c === "number" ? c : pMap[c]; if (!ci) return;
    zbf[i] = t; col[i] = ci; pid[i] = part; noInk[i] = nk; outC[i] = oc || INK;
  }
  function put3(x, y, z, c, part, nk = 0) {
    put(Math.round(CX + (x - y) * S), Math.round(CY + (x + y) * 0.5 * S - z * S), z, c, part, nk, 0);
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
    const bowLift = Math.sin(ph) * 2.8;
    const pitchZ = (u) => (u - 0.5) * bowLift * 1.4;

    // Long double-pointed bright orange isometric kayak hull
    for (let iu = 0; iu <= 92; iu++) {
      const u = iu / 92;
      const x = -31 + u * 62;
      const hw = 11.4 * Math.pow(Math.max(0.01, Math.sin(u * Math.PI)), 0.78);
      const lift = pitchZ(u) + Math.pow(Math.abs(u - 0.5) * 2, 2.2) * 3.0;
      const depth = 6.2 * Math.sin(Math.pow(u, 0.9) * Math.PI);
      for (let iv = -16; iv <= 16; iv++) {
        const v = iv / 16, y = v * hw;
        const crown = (1 - v * v) * 2.0;
        const dCockpit = (x * x) / (10.5 * 10.5) + (y * y) / (6.4 * 6.4);
        if (dCockpit < 1.0) {
          // Dark hollow cockpit interior
          if (dCockpit > 0.68) {
            put3(x, y, lift + crown + 1.2, y < 0 ? "B" : "D", 14);
            put3(x, y, lift + crown + 2.2, y < -1 ? "B" : "D", 14);
          } else {
            put3(x, y, lift - 2.2, dCockpit > 0.45 ? "h" : "K", 12);
          }
          continue;
        }
        let dc = "o";
        if (Math.abs(v) < 0.16 && u > 0.56 && u < 0.85) dc = "W";
        else if (v < -0.25) dc = "G";
        else if (v > 0.55) dc = "O";
        // Bungee cord straps on bow & stern
        if ((Math.abs(x - 16) < 0.7 || Math.abs(x - 21) < 0.7 || Math.abs(x + 17) < 0.7) && Math.abs(v) < 0.65) dc = "D";
        put3(x, y, lift + crown, dc, 10);
        if (Math.abs(iv) === 16 || iu === 0 || iu === 92) {
          for (let h = lift - depth; h <= lift + crown; h += 0.65) {
            const rel = (h - (lift - depth)) / Math.max(1, crown + depth);
            put3(x, y, h, rel < 0.35 ? "h" : rel < 0.72 ? "O" : "o", 11);
          }
        }
      }
    }

    // Double-bladed paddle rocking left-right across cockpit
    const rock = 0.55 * Math.sin(ph * 2 + 0.85);
    const py0 = 0, pz0 = 9.0 + Math.sin(ph) * 0.9;
    const len = 18.0;
    const dy = Math.cos(rock), dz = Math.sin(rock);
    const steps = 48;
    for (let i = -steps; i <= steps; i++) {
      const s = (i / steps) * len;
      const sx = -s * 0.25, sy = py0 + dy * s, sz = pz0 + dz * s;
      for (let r = -1; r <= 1; r++) {
        put3(sx + r * 0.45, sy, sz + r * 0.55, r > 0 ? "B" : "D", 20);
      }
    }
    // Wide yellow blades on both ends
    for (const sgn of [-1, 1]) {
      for (let j = 0; j <= 14; j++) {
        const u = j / 14;
        const s = sgn * (len + u * 9.5);
        const bw = 3.8 * Math.sin(Math.pow(u, 0.72) * Math.PI * 0.92 + 0.2);
        for (let k = -bw; k <= bw; k += 0.55) {
          const sx = -s * 0.25 + k * 0.85;
          const sy = py0 + dy * s + k * 0.35;
          const sz = pz0 + dz * s + k * 0.2;
          put3(sx, sy, sz, k < -1.0 ? "W" : k > 1.2 ? "y" : "Y", 22);
        }
      }
    }

    flush(3.0);
    return canvas;
  };
})();
return kayak_iso;
}
]);
