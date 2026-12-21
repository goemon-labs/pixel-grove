window.pixelBatch("2621-iso",[
function(){
const tea_house_iso = (() => {
  // 茶室　12fps・48コマ（アイソメトリック）
  const pal = {"K":"#261522","h":"#3b1f23","H":"#4d2424","a":"#5c2f2a","b":"#753828","c":"#824632","d":"#a35432","e":"#a86240","f":"#cc7a44","T":"#cf895a","U":"#eba869","bm":"#b88644","bmL":"#c4864b","p":"#988b9b","q":"#c6b8b8","Q":"#e6d6c3","W":"#fbf0dc","s":"#4a3f4a","S":"#6d5e64","A":"#928284","st":"#b9a8a4","ST":"#ddd0c6","g":"#3c6138","G":"#618f47","Y":"#ffca4d","y":"#fff7ba","O":"#f28c28","w":"#63c0eb","C":"#c4f0ff","wt":"#ffffff"};
  const N = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const NN = N * N;
  const col = new Uint8Array(NN), pid = new Uint8Array(NN), noInk = new Uint8Array(NN);
  const zbf = new Float32Array(NN);
  const sCol = new Uint8Array(NN), sPid = new Uint8Array(NN), sNoInk = new Uint8Array(NN);
  const sZbf = new Float32Array(NN);
  const pKeys = Object.keys(pal);
  const P = {};
  const pal32 = new Uint32Array(pKeys.length + 1);
  for (let i = 0; i < pKeys.length; i++) {
    const k = pKeys[i];
    P[k] = i + 1;
    const h = parseInt(pal[k].slice(1), 16);
    pal32[i + 1] = (0xff000000 | (h >>> 16) | (h & 0xff00) | ((h & 255) << 16)) >>> 0;
  }
  const INK = P.K || 1;
  const LX = -0.44, LY = 0.34, LZ = 0.83;
  let S = 0.88, CX = 40, CY = 52;

  function bay(x, y) { return ((x & 1) * 2 + (y & 1) * 3) & 3; }
  function sh(r, nd, x, y, dt = 0) {
    const l = r.length;
    if (l === 1) return r[0];
    let v = (nd + 0.52) / 1.38;
    if (dt) v += (bay(x, y) - 1.5) * dt;
    return r[v <= 0 ? 0 : v >= 1 ? l - 1 : (v * l) | 0];
  }
  function clearBuf() {
    col.fill(0); pid.fill(0); noInk.fill(0); zbf.fill(-1e9);
  }
  function saveStatic() {
    sCol.set(col); sPid.set(pid); sNoInk.set(noInk); sZbf.set(zbf);
  }
  function loadStatic(dx = 0, dy = 0) {
    if (!dx && !dy) {
      col.set(sCol); pid.set(sPid); noInk.set(sNoInk); zbf.set(sZbf);
      return;
    }
    col.fill(0); pid.fill(0); noInk.fill(0); zbf.fill(-1e9);
    const ix = dx | 0, iy = dy | 0;
    for (let y = 1; y < N - 1; y++) {
      const ty = y + iy;
      if (ty < 1 || ty >= N - 1) continue;
      const sr = y * N, dr = ty * N;
      for (let x = 1; x < N - 1; x++) {
        const c = sCol[sr + x];
        if (!c) continue;
        const tx = x + ix;
        if (tx < 1 || tx >= N - 1) continue;
        const di = dr + tx, si = sr + x;
        col[di] = c; pid[di] = sPid[si]; noInk[di] = sNoInk[si]; zbf[di] = sZbf[si];
      }
    }
  }
  function put(x, y, t, c, part = 1, nk = 0) {
    if (x < 2 || x >= N - 2 || y < 2 || y >= N - 2) return;
    const i = y * N + x;
    if (t < zbf[i]) return;
    const ci = typeof c === "number" ? c : P[c];
    if (!ci) return;
    zbf[i] = t; col[i] = ci; pid[i] = part; noInk[i] = nk;
  }
  function pxProj(x, y, z) {
    return [CX + (x - y) * S, CY + (x + y) * 0.5 * S - z * S];
  }
  function ray(px, py) {
    const u = (px - CX) / S, v = (py - CY) / S;
    return [v + 0.5 * u, v - 0.5 * u];
  }
  function bbOf(x0, y0, z0, x1, y1, z1, pad = 1) {
    let mnX = 1e9, mxX = -1e9, mnY = 1e9, mxY = -1e9;
    for (let a = 0; a < 2; a++) {
      const x = a ? x1 : x0;
      for (let b = 0; b < 2; b++) {
        const y = b ? y1 : y0;
        const sx = CX + (x - y) * S;
        if (sx < mnX) mnX = sx;
        if (sx > mxX) mxX = sx;
        const baseY = CY + (x + y) * 0.5 * S;
        const sy0 = baseY - z0 * S, sy1 = baseY - z1 * S;
        if (sy0 < mnY) mnY = sy0;
        if (sy1 < mnY) mnY = sy1;
        if (sy0 > mxY) mxY = sy0;
        if (sy1 > mxY) mxY = sy1;
      }
    }
    return [
      Math.max(2, Math.floor(mnX - pad)),
      Math.min(N - 3, Math.ceil(mxX + pad)),
      Math.max(2, Math.floor(mnY - pad)),
      Math.min(N - 3, Math.ceil(mxY + pad))
    ];
  }
  // Exact ray-cast axis-aligned box from (x0,y0,z0) to (x1,y1,z1).
  // fn(x, y, z, face, nd, px, py): face 5=top(+Z), 3=left(+Y), 1=right(+X).
  function box(x0, y0, z0, x1, y1, z1, ramp, part = 1, fn = null, nk = 0, bevel = 0) {
    const bb = bbOf(x0, y0, z0, x1, y1, z1, 1);
    const tZ = z1;
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [rx, ry] = ray(px, py);
        // Check 3 visible faces: top(z=z1), left(y=y1), right(x=x1)
        let bestT = zbf[py * N + px], hit = 0, hx = 0, hy = 0, hz = 0;
        const txTop = rx + tZ, tyTop = ry + tZ;
        if (tZ >= bestT && txTop >= x0 && txTop <= x1 && tyTop >= y0 && tyTop <= y1) {
          bestT = tZ; hit = 5; hx = txTop; hy = tyTop; hz = z1;
        }
        const tL = y1 - ry;
        if (tL >= bestT && tL >= z0 && tL <= z1) {
          const lx = rx + tL;
          if (lx >= x0 && lx <= x1) { bestT = tL; hit = 3; hx = lx; hy = y1; hz = tL; }
        }
        const tR = x1 - rx;
        if (tR >= bestT && tR >= z0 && tR <= z1) {
          const ly = ry + tR;
          if (ly >= y0 && ly <= y1) { bestT = tR; hit = 1; hx = x1; hy = ly; hz = tR; }
        }
        if (!hit) continue;
        const nd = hit === 5 ? LZ : hit === 3 ? LY : LX;
        let c = fn ? fn(hx, hy, hz, hit, nd, px, py) : undefined;
        if (c === null) continue;
        if (c === undefined) c = sh(ramp, nd, px, py);
        if (bevel && hit === 5 && (hx > x1 - 0.9 || hy > y1 - 0.9)) c = bevel;
        put(px, py, bestT, c, part, nk);
      }
    }
  }
  // Vertical cylinder / cone / frustum centered at (mx, my), z0..z1, radii r0..r1.
  function cyl(mx, my, z0, z1, r0, r1, ramp, part = 1, opt = null) {
    const h = z1 - z0;
    if (h <= 0.01) return;
    const rm = Math.max(r0, r1);
    const bb = bbOf(mx - rm, my - rm, z0, mx + rm, my + rm, z1, 1);
    const fn = opt && opt.fn;
    const nk = opt && opt.nk || 0;
    const open = opt && opt.open;
    const hol = opt && opt.hol || 0;
    const dt = opt && opt.dt || 0;
    const k = (r1 - r0) / h;
    const rb = r0 - k * z0;
    const A = 2 - k * k;
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [sx, sy] = ray(px, py);
        const ox = sx - mx, oy = sy - my;
        if (!open && r1 > 0.01 && z1 >= zbf[py * N + px]) {
          const cx1 = ox + z1, cy1 = oy + z1;
          const d2 = cx1 * cx1 + cy1 * cy1;
          if (d2 <= r1 * r1 && d2 >= hol * hol) {
            let c = fn ? fn(cx1, cy1, h, 0, 0, 1, LZ, 5, px, py) : undefined;
            if (c !== null) {
              if (c === undefined) c = sh(ramp, LZ, px, py, dt);
              put(px, py, z1, c, part, nk);
            }
          }
        }
        const B = ox + oy - rb * k;
        const C = ox * ox + oy * oy - rb * rb;
        const disc = B * B - A * C;
        if (disc >= 0 && Math.abs(A) > 1e-6) {
          const sq = Math.sqrt(disc);
          const ta = (-B + sq) / A, tb = (-B - sq) / A;
          const hi = ta > tb ? ta : tb, lo = ta > tb ? tb : ta;
          const lim = (open || hol) ? 2 : 1;
          for (let j = 0; j < lim; j++) {
            const t = j ? lo : hi;
            if (t < z0 || t > z1 || t < zbf[py * N + px]) continue;
            const lx = ox + t, ly = oy + t, lz = t - z0;
            const rad = r0 + k * lz;
            if (rad < 0) continue;
            let nx = lx, ny = ly, nz = -k * rad;
            const nl = Math.hypot(nx, ny, nz) || 1;
            nx /= nl; ny /= nl; nz /= nl;
            if (j) { nx = -nx; ny = -ny; nz = -nz; }
            const nd = nx * LX + ny * LY + nz * LZ;
            let c = fn ? fn(lx, ly, lz, nx, ny, nz, nd, j ? 2 : 1, px, py) : undefined;
            if (c === null) continue;
            if (c === undefined) c = sh(ramp, nd, px, py, dt);
            put(px, py, t, c, part, nk);
          }
        }
      }
    }
  }
  // Ellipsoid (domes, smoke puffs, arches, foliage)
  function ell(mx, my, mz, rx, ry, rz, ramp, part = 1, opt = null) {
    const bb = bbOf(mx - rx, my - ry, mz - rz, mx + rx, my + ry, mz + rz, 1);
    const fn = opt && opt.fn;
    const nk = opt && opt.nk || 0;
    const dt = opt && opt.dt || 0;
    const minZ = opt && opt.minZ !== undefined ? opt.minZ : -1e9;
    const ix = 1 / (rx * rx), iy = 1 / (ry * ry), iz = 1 / (rz * rz);
    const A = ix + iy + iz;
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [sx, sy] = ray(px, py);
        const ox = sx - mx, oy = sy - my, oz = -mz;
        const B = ox * ix + oy * iy + oz * iz;
        const C = ox * ox * ix + oy * oy * iy + oz * oz * iz - 1;
        const disc = B * B - A * C;
        if (disc < 0) continue;
        const t = (-B + Math.sqrt(disc)) / A;
        if (t < minZ || t < zbf[py * N + px]) continue;
        const lx = ox + t, ly = oy + t, lz = oz + t;
        let nx = lx * ix, ny = ly * iy, nz = lz * iz;
        const nl = Math.hypot(nx, ny, nz) || 1;
        nx /= nl; ny /= nl; nz /= nl;
        const nd = nx * LX + ny * LY + nz * LZ;
        let c = fn ? fn(lx, ly, lz, nx, ny, nz, nd, px, py) : undefined;
        if (c === null) continue;
        if (c === undefined) c = sh(ramp, nd, px, py, dt);
        put(px, py, t, c, part, nk);
      }
    }
  }
  // 3D triangle for sloped roofs, gables, awnings, flags, glass slopes
  function tri(p0, p1, p2, ramp, part = 1, opt = null) {
    const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
    const vx = p2[0] - p0[0], vy = p2[1] - p0[1], vz = p2[2] - p0[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const nl = Math.hypot(nx, ny, nz) || 1;
    nx /= nl; ny /= nl; nz /= nl;
    let dv = nx + ny + nz;
    if (Math.abs(dv) < 1e-5) return;
    if (dv < 0) {
      if (!(opt && opt.two)) return;
      nx = -nx; ny = -ny; nz = -nz; dv = -dv;
    }
    const nd = nx * LX + ny * LY + nz * LZ;
    const fn = opt && opt.fn;
    const nk = opt && opt.nk || 0;
    const dt = opt && opt.dt || 0;
    const s0x = CX + (p0[0] - p0[1]) * S, s0y = CY + (p0[0] + p0[1]) * 0.5 * S - p0[2] * S;
    const s1x = CX + (p1[0] - p1[1]) * S, s1y = CY + (p1[0] + p1[1]) * 0.5 * S - p1[2] * S;
    const s2x = CX + (p2[0] - p2[1]) * S, s2y = CY + (p2[0] + p2[1]) * 0.5 * S - p2[2] * S;
    const mnX = Math.max(2, Math.floor(Math.min(s0x, s1x, s2x)));
    const mxX = Math.min(N - 3, Math.ceil(Math.max(s0x, s1x, s2x)));
    const mnY = Math.max(2, Math.floor(Math.min(s0y, s1y, s2y)));
    const mxY = Math.min(N - 3, Math.ceil(Math.max(s0y, s1y, s2y)));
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
        if (t < zbf[py * N + px]) continue;
        let c = fn ? fn(rx + t, ry + t, t, nx, ny, nz, nd, px, py) : undefined;
        if (c === null) continue;
        if (c === undefined) c = sh(ramp, nd, px, py, dt);
        put(px, py, t, c, part, nk);
      }
    }
  }
  function quad(p0, p1, p2, p3, ramp, part = 1, opt = null) {
    tri(p0, p1, p2, ramp, part, opt);
    tri(p0, p2, p3, ramp, part, opt);
  }
  function dot3(x, y, z, c, r = 0, part = 90, nk = 1, zb = 0.25) {
    const sx = Math.round(CX + (x - y) * S);
    const sy = Math.round(CY + (x + y) * 0.5 * S - z * S);
    const t = z + zb;
    if (r <= 0) put(sx, sy, t, c, part, nk);
    else {
      const r2 = r * r + 0.25;
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy <= r2) put(sx + dx, sy + dy, t, c, part, nk);
      }
    }
  }
  // Thin 3D line/pole/rope/beam
  function line3(x0, y0, z0, x1, y1, z1, c, r = 0, part = 80, nk = 1, zb = 0.15) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * S * 1.4));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      dot3(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, z0 + (z1 - z0) * u, c, r, part, nk, zb);
    }
  }
  // Screen-space flat opaque dot/puff/ring (drawn at forced t depth)
  function puff2(sx, sy, rx, ry, cFill, cRim, tForce = 500, part = 95, nk = 1) {
    const cx0 = Math.round(sx), cy0 = Math.round(sy);
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const d = (dx * dx) / (rx * rx + 0.01) + (dy * dy) / (ry * ry + 0.01);
        if (d > 1.0) continue;
        const c = (cRim && (dx > 0 || dy > 0) && d > 0.45) ? cRim : cFill;
        put(cx0 + dx, cy0 + dy, tForce, c, part, nk);
      }
    }
  }
  function ring2(sx, sy, rx, ry, c, tForce = 500, part = 95, nk = 1, thick = 0.38) {
    const cx0 = Math.round(sx), cy0 = Math.round(sy);
    for (let dy = -Math.ceil(ry) - 1; dy <= Math.ceil(ry) + 1; dy++) {
      for (let dx = -Math.ceil(rx) - 1; dx <= Math.ceil(rx) + 1; dx++) {
        const d = Math.sqrt((dx * dx) / (rx * rx + 0.01) + (dy * dy) / (ry * ry + 0.01));
        if (d >= 1.0 - thick && d <= 1.05) put(cx0 + dx, cy0 + dy, tForce, c, part, nk);
      }
    }
  }
  // 2D crisp spark/diamond
  function star2(sx, sy, c, arm = 1, tForce = 999) {
    const x = Math.round(sx), y = Math.round(sy);
    put(x, y, tForce, c, 99, 1);
    for (let i = 1; i <= arm; i++) {
      put(x - i, y, tForce, c, 99, 1); put(x + i, y, tForce, c, 99, 1);
      put(x, y - i, tForce, c, 99, 1); put(x, y + i, tForce, c, 99, 1);
    }
  }
  // Flush with crisp 1px outer silhouette + optional internal depth-jump crease
  function flush(creaseGap = 3.6, useCrease = true, creaseCol = INK) {
    data.fill(0);
    for (let y = 0; y < N; y++) {
      const row = y * N;
      for (let x = 0; x < N; x++) {
        const i = row + x;
        const c = col[i];
        if (!c) {
          if ((x > 0 && col[i - 1] && noInk[i - 1] !== 2) ||
              (x < N - 1 && col[i + 1] && noInk[i + 1] !== 2) ||
              (y > 0 && col[i - N] && noInk[i - N] !== 2) ||
              (y < N - 1 && col[i + N] && noInk[i + N] !== 2)) {
            data[i] = pal32[INK];
          }
        } else {
          let dc = c;
          if (useCrease && !noInk[i] && pid[i] > 0) {
            const z0 = zbf[i], p0 = pid[i];
            if (x < N - 1 && col[i + 1] && pid[i + 1] !== p0 && !noInk[i + 1] && zbf[i + 1] - z0 > creaseGap) dc = creaseCol;
            else if (x > 0 && col[i - 1] && pid[i - 1] !== p0 && !noInk[i - 1] && zbf[i - 1] - z0 > creaseGap) dc = creaseCol;
            else if (y < N - 1 && col[i + N] && pid[i + N] !== p0 && !noInk[i + N] && zbf[i + N] - z0 > creaseGap) dc = creaseCol;
            else if (y > 0 && col[i - N] && pid[i - N] !== p0 && !noInk[i - N] && zbf[i - N] - z0 > creaseGap) dc = creaseCol;
          }
          data[i] = pal32[dc];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function drawFlag(px, py, z, dir, h, len, phase, cHi, cMid, cDk, poleC = "K", part = 70) {
    line3(px, py, z, px, py, z + h + 1, poleC, 0, part, 1, 0.2);
    for (let u = 0; u <= len; u += 0.65) {
      const f = u / len;
      const wave = Math.sin(phase - f * 4.2) * (0.4 + f * 1.4);
      const drop = f * 1.2 + wave * 0.4;
      const half = Math.max(0.6, (1 - f * 0.65) * 2.4);
      for (let dz = -half; dz <= half; dz += 0.7) {
        const fx = px + dir * u * 0.86;
        const fy = py - dir * u * 0.5 + wave * 0.55;
        const fz = z + h - 1.2 - drop + dz;
        const c = dz > half * 0.35 ? cHi : (dz < -half * 0.4 || wave < -0.5 ? cDk : cMid);
        dot3(fx, fy, fz, c, 0, part + 1, 0, 0.4);
      }
    }
  }


  const wdR = ["a","c","e","T","U"];
  const rfR = ["h","b","d","f","U"];
  clearBuf();

  box(-19, -14, -2, 19, 15, 2.5, ["s","S","A","st"], 1, (x, y, z, f) => {
    if (f === 5) return ((x < -11 && y > 6) || (x > 12 && y < -4)) ? "G" : "st";
    return f === 1 ? "s" : "A";
  });
  box(-15.5, -11.5, 2.5, 15.5, 11.5, 18.0, ["p","q","Q","W"], 4, (x, y, z, f) => {
    if (f === 5) return "Q";
    const dk = f === 1;
    if (z < 4.0 || z > 16.5 || Math.abs(dk ? y : x) > (dk ? 10.2 : 14.0)) return dk ? "h" : "a";
    if (f === 3) {
      if (x > -11.5 && x < -4.5 && z < 11.2) {
        if (x < -10.5 || x > -5.5 || z > 10.2) return "h";
        return ((Math.floor(x * 1.6) & 1) ? "b" : "c");
      }
      if (Math.hypot(x - 6.0, z - 10.8) < 5.0) return "a";
      if (Math.abs(x - 0.5) < 0.7) return "a";
      return "Q";
    }
    return "q";
  });
  tri([15.5, -11.5, 18.0], [15.5, 11.5, 18.0], [15.5, 0, 29.5], ["q","Q"], 6, { two: true, fn: () => "q" });
  tri([-15.5, 11.5, 18.0], [-15.5, -11.5, 18.0], [-15.5, 0, 29.5], ["q","Q"], 6, { two: true });
  function shingle(x, y, z, nx, ny, nz, nd) {
    const r = Math.floor((z + 5) / 2.6);
    if (((z + 5) % 2.6) < 0.48) return "h";
    if (((x + 30 + (r & 1) * 2.0) % 4.0) < 0.45) return "b";
    return sh(rfR, nd + 0.08, 0, 0);
  }
  quad([-19.5, 15.5, 16.0], [19.5, 15.5, 16.0], [19.5, 0, 30.8], [-19.5, 0, 30.8], rfR, 20, { two: true, fn: shingle });
  quad([-19.5, 0, 30.8], [19.5, 0, 30.8], [19.5, -15.5, 16.0], [-19.5, -15.5, 16.0], rfR, 21, { two: true, fn: shingle });
  line3(-20.0, 0, 31.1, 20.0, 0, 31.1, "U", 1, 22, 0, 0.3);
  ell(-8.0, 14.0, 2.6, 3.6, 1.8, 0.8, ["s","A","ST"], 24);
  saveStatic();

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    loadStatic();

    const ph = (t / 48) * Math.PI * 2;
    const warm = 0.5 + 0.5 * Math.sin(ph * 2);
    const wp = pxProj(6.0, 11.8, 10.8);
    const wx = Math.round(wp[0]), wy = Math.round(wp[1]);
    puff2(wx, wy, 3.8, 3.8, warm > 0.45 ? "y" : "Y", "O", 300, 35, 1);
    for (let dx = -2; dx <= 2; dx += 2) {
      for (let dy = -3; dy <= 3; dy++) {
        if (dx * dx + dy * dy <= 12) put(wx + dx, wy + dy, 301, "bm", 36, 1);
      }
    }
    put(wx - 3, wy, 301, "bm", 36, 1); put(wx + 3, wy, 301, "bm", 36, 1);
    const u = ((t % 36) / 36);
    const ep = pxProj(-16.5, 15.5, 15.8 - u * 13.5);
    if (u < 0.85) {
      put(Math.round(ep[0]), Math.round(ep[1]), 420, "wt", 40, 1);
      put(Math.round(ep[0]), Math.round(ep[1] + 1), 420, "C", 40, 1);
      put(Math.round(ep[0]), Math.round(ep[1] - 1), 420, "w", 40, 1);
    } else {
      const rp = pxProj(-16.5, 15.5, 2.5);
      ring2(rp[0], rp[1], 1.5 + (u - 0.85) * 14, 0.8 + (u - 0.85) * 7, "C", 420, 41, 1, 0.4);
    }
    flush(3.4, true, INK);
    return canvas;
  };
})();
return tea_house_iso;
},
function(){
const castle_gatehouse_iso = (() => {
  // 城の大手門　12fps・48コマ（アイソメトリック）
  const pal = {"K":"#1a1a2e","V":"#14111d","D":"#2f2b3d","a":"#444056","b":"#5c5872","c":"#7b7892","d":"#9ea0b6","n":"#212333","N":"#333a52","s":"#4c5775","S":"#6e7c9c","A":"#a1b0cc","q":"#929db8","Q":"#bcc6dc","e":"#dfe6f2","W":"#f7faff","h":"#3b1f23","H":"#5c2f2a","J":"#824632","T":"#a86240","U":"#cf895a","Y":"#ffc844","y":"#fff099","L":"#f5f0dc","w":"#ffffff"};
  const N = 84;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const NN = N * N;
  const col = new Uint8Array(NN), pid = new Uint8Array(NN), noInk = new Uint8Array(NN);
  const zbf = new Float32Array(NN);
  const sCol = new Uint8Array(NN), sPid = new Uint8Array(NN), sNoInk = new Uint8Array(NN);
  const sZbf = new Float32Array(NN);
  const pKeys = Object.keys(pal);
  const P = {};
  const pal32 = new Uint32Array(pKeys.length + 1);
  for (let i = 0; i < pKeys.length; i++) {
    const k = pKeys[i];
    P[k] = i + 1;
    const h = parseInt(pal[k].slice(1), 16);
    pal32[i + 1] = (0xff000000 | (h >>> 16) | (h & 0xff00) | ((h & 255) << 16)) >>> 0;
  }
  const INK = P.K || 1;
  const LX = -0.44, LY = 0.34, LZ = 0.83;
  let S = 0.81, CX = 42, CY = 54;

  function bay(x, y) { return ((x & 1) * 2 + (y & 1) * 3) & 3; }
  function sh(r, nd, x, y, dt = 0) {
    const l = r.length;
    if (l === 1) return r[0];
    let v = (nd + 0.52) / 1.38;
    if (dt) v += (bay(x, y) - 1.5) * dt;
    return r[v <= 0 ? 0 : v >= 1 ? l - 1 : (v * l) | 0];
  }
  function clearBuf() {
    col.fill(0); pid.fill(0); noInk.fill(0); zbf.fill(-1e9);
  }
  function saveStatic() {
    sCol.set(col); sPid.set(pid); sNoInk.set(noInk); sZbf.set(zbf);
  }
  function loadStatic(dx = 0, dy = 0) {
    if (!dx && !dy) {
      col.set(sCol); pid.set(sPid); noInk.set(sNoInk); zbf.set(sZbf);
      return;
    }
    col.fill(0); pid.fill(0); noInk.fill(0); zbf.fill(-1e9);
    const ix = dx | 0, iy = dy | 0;
    for (let y = 1; y < N - 1; y++) {
      const ty = y + iy;
      if (ty < 1 || ty >= N - 1) continue;
      const sr = y * N, dr = ty * N;
      for (let x = 1; x < N - 1; x++) {
        const c = sCol[sr + x];
        if (!c) continue;
        const tx = x + ix;
        if (tx < 1 || tx >= N - 1) continue;
        const di = dr + tx, si = sr + x;
        col[di] = c; pid[di] = sPid[si]; noInk[di] = sNoInk[si]; zbf[di] = sZbf[si];
      }
    }
  }
  function put(x, y, t, c, part = 1, nk = 0) {
    if (x < 2 || x >= N - 2 || y < 2 || y >= N - 2) return;
    const i = y * N + x;
    if (t < zbf[i]) return;
    const ci = typeof c === "number" ? c : P[c];
    if (!ci) return;
    zbf[i] = t; col[i] = ci; pid[i] = part; noInk[i] = nk;
  }
  function pxProj(x, y, z) {
    return [CX + (x - y) * S, CY + (x + y) * 0.5 * S - z * S];
  }
  function ray(px, py) {
    const u = (px - CX) / S, v = (py - CY) / S;
    return [v + 0.5 * u, v - 0.5 * u];
  }
  function bbOf(x0, y0, z0, x1, y1, z1, pad = 1) {
    let mnX = 1e9, mxX = -1e9, mnY = 1e9, mxY = -1e9;
    for (let a = 0; a < 2; a++) {
      const x = a ? x1 : x0;
      for (let b = 0; b < 2; b++) {
        const y = b ? y1 : y0;
        const sx = CX + (x - y) * S;
        if (sx < mnX) mnX = sx;
        if (sx > mxX) mxX = sx;
        const baseY = CY + (x + y) * 0.5 * S;
        const sy0 = baseY - z0 * S, sy1 = baseY - z1 * S;
        if (sy0 < mnY) mnY = sy0;
        if (sy1 < mnY) mnY = sy1;
        if (sy0 > mxY) mxY = sy0;
        if (sy1 > mxY) mxY = sy1;
      }
    }
    return [
      Math.max(2, Math.floor(mnX - pad)),
      Math.min(N - 3, Math.ceil(mxX + pad)),
      Math.max(2, Math.floor(mnY - pad)),
      Math.min(N - 3, Math.ceil(mxY + pad))
    ];
  }
  // Exact ray-cast axis-aligned box from (x0,y0,z0) to (x1,y1,z1).
  // fn(x, y, z, face, nd, px, py): face 5=top(+Z), 3=left(+Y), 1=right(+X).
  function box(x0, y0, z0, x1, y1, z1, ramp, part = 1, fn = null, nk = 0, bevel = 0) {
    const bb = bbOf(x0, y0, z0, x1, y1, z1, 1);
    const tZ = z1;
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [rx, ry] = ray(px, py);
        // Check 3 visible faces: top(z=z1), left(y=y1), right(x=x1)
        let bestT = zbf[py * N + px], hit = 0, hx = 0, hy = 0, hz = 0;
        const txTop = rx + tZ, tyTop = ry + tZ;
        if (tZ >= bestT && txTop >= x0 && txTop <= x1 && tyTop >= y0 && tyTop <= y1) {
          bestT = tZ; hit = 5; hx = txTop; hy = tyTop; hz = z1;
        }
        const tL = y1 - ry;
        if (tL >= bestT && tL >= z0 && tL <= z1) {
          const lx = rx + tL;
          if (lx >= x0 && lx <= x1) { bestT = tL; hit = 3; hx = lx; hy = y1; hz = tL; }
        }
        const tR = x1 - rx;
        if (tR >= bestT && tR >= z0 && tR <= z1) {
          const ly = ry + tR;
          if (ly >= y0 && ly <= y1) { bestT = tR; hit = 1; hx = x1; hy = ly; hz = tR; }
        }
        if (!hit) continue;
        const nd = hit === 5 ? LZ : hit === 3 ? LY : LX;
        let c = fn ? fn(hx, hy, hz, hit, nd, px, py) : undefined;
        if (c === null) continue;
        if (c === undefined) c = sh(ramp, nd, px, py);
        if (bevel && hit === 5 && (hx > x1 - 0.9 || hy > y1 - 0.9)) c = bevel;
        put(px, py, bestT, c, part, nk);
      }
    }
  }
  // Vertical cylinder / cone / frustum centered at (mx, my), z0..z1, radii r0..r1.
  function cyl(mx, my, z0, z1, r0, r1, ramp, part = 1, opt = null) {
    const h = z1 - z0;
    if (h <= 0.01) return;
    const rm = Math.max(r0, r1);
    const bb = bbOf(mx - rm, my - rm, z0, mx + rm, my + rm, z1, 1);
    const fn = opt && opt.fn;
    const nk = opt && opt.nk || 0;
    const open = opt && opt.open;
    const hol = opt && opt.hol || 0;
    const dt = opt && opt.dt || 0;
    const k = (r1 - r0) / h;
    const rb = r0 - k * z0;
    const A = 2 - k * k;
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [sx, sy] = ray(px, py);
        const ox = sx - mx, oy = sy - my;
        if (!open && r1 > 0.01 && z1 >= zbf[py * N + px]) {
          const cx1 = ox + z1, cy1 = oy + z1;
          const d2 = cx1 * cx1 + cy1 * cy1;
          if (d2 <= r1 * r1 && d2 >= hol * hol) {
            let c = fn ? fn(cx1, cy1, h, 0, 0, 1, LZ, 5, px, py) : undefined;
            if (c !== null) {
              if (c === undefined) c = sh(ramp, LZ, px, py, dt);
              put(px, py, z1, c, part, nk);
            }
          }
        }
        const B = ox + oy - rb * k;
        const C = ox * ox + oy * oy - rb * rb;
        const disc = B * B - A * C;
        if (disc >= 0 && Math.abs(A) > 1e-6) {
          const sq = Math.sqrt(disc);
          const ta = (-B + sq) / A, tb = (-B - sq) / A;
          const hi = ta > tb ? ta : tb, lo = ta > tb ? tb : ta;
          const lim = (open || hol) ? 2 : 1;
          for (let j = 0; j < lim; j++) {
            const t = j ? lo : hi;
            if (t < z0 || t > z1 || t < zbf[py * N + px]) continue;
            const lx = ox + t, ly = oy + t, lz = t - z0;
            const rad = r0 + k * lz;
            if (rad < 0) continue;
            let nx = lx, ny = ly, nz = -k * rad;
            const nl = Math.hypot(nx, ny, nz) || 1;
            nx /= nl; ny /= nl; nz /= nl;
            if (j) { nx = -nx; ny = -ny; nz = -nz; }
            const nd = nx * LX + ny * LY + nz * LZ;
            let c = fn ? fn(lx, ly, lz, nx, ny, nz, nd, j ? 2 : 1, px, py) : undefined;
            if (c === null) continue;
            if (c === undefined) c = sh(ramp, nd, px, py, dt);
            put(px, py, t, c, part, nk);
          }
        }
      }
    }
  }
  // Ellipsoid (domes, smoke puffs, arches, foliage)
  function ell(mx, my, mz, rx, ry, rz, ramp, part = 1, opt = null) {
    const bb = bbOf(mx - rx, my - ry, mz - rz, mx + rx, my + ry, mz + rz, 1);
    const fn = opt && opt.fn;
    const nk = opt && opt.nk || 0;
    const dt = opt && opt.dt || 0;
    const minZ = opt && opt.minZ !== undefined ? opt.minZ : -1e9;
    const ix = 1 / (rx * rx), iy = 1 / (ry * ry), iz = 1 / (rz * rz);
    const A = ix + iy + iz;
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [sx, sy] = ray(px, py);
        const ox = sx - mx, oy = sy - my, oz = -mz;
        const B = ox * ix + oy * iy + oz * iz;
        const C = ox * ox * ix + oy * oy * iy + oz * oz * iz - 1;
        const disc = B * B - A * C;
        if (disc < 0) continue;
        const t = (-B + Math.sqrt(disc)) / A;
        if (t < minZ || t < zbf[py * N + px]) continue;
        const lx = ox + t, ly = oy + t, lz = oz + t;
        let nx = lx * ix, ny = ly * iy, nz = lz * iz;
        const nl = Math.hypot(nx, ny, nz) || 1;
        nx /= nl; ny /= nl; nz /= nl;
        const nd = nx * LX + ny * LY + nz * LZ;
        let c = fn ? fn(lx, ly, lz, nx, ny, nz, nd, px, py) : undefined;
        if (c === null) continue;
        if (c === undefined) c = sh(ramp, nd, px, py, dt);
        put(px, py, t, c, part, nk);
      }
    }
  }
  // 3D triangle for sloped roofs, gables, awnings, flags, glass slopes
  function tri(p0, p1, p2, ramp, part = 1, opt = null) {
    const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
    const vx = p2[0] - p0[0], vy = p2[1] - p0[1], vz = p2[2] - p0[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const nl = Math.hypot(nx, ny, nz) || 1;
    nx /= nl; ny /= nl; nz /= nl;
    let dv = nx + ny + nz;
    if (Math.abs(dv) < 1e-5) return;
    if (dv < 0) {
      if (!(opt && opt.two)) return;
      nx = -nx; ny = -ny; nz = -nz; dv = -dv;
    }
    const nd = nx * LX + ny * LY + nz * LZ;
    const fn = opt && opt.fn;
    const nk = opt && opt.nk || 0;
    const dt = opt && opt.dt || 0;
    const s0x = CX + (p0[0] - p0[1]) * S, s0y = CY + (p0[0] + p0[1]) * 0.5 * S - p0[2] * S;
    const s1x = CX + (p1[0] - p1[1]) * S, s1y = CY + (p1[0] + p1[1]) * 0.5 * S - p1[2] * S;
    const s2x = CX + (p2[0] - p2[1]) * S, s2y = CY + (p2[0] + p2[1]) * 0.5 * S - p2[2] * S;
    const mnX = Math.max(2, Math.floor(Math.min(s0x, s1x, s2x)));
    const mxX = Math.min(N - 3, Math.ceil(Math.max(s0x, s1x, s2x)));
    const mnY = Math.max(2, Math.floor(Math.min(s0y, s1y, s2y)));
    const mxY = Math.min(N - 3, Math.ceil(Math.max(s0y, s1y, s2y)));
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
        if (t < zbf[py * N + px]) continue;
        let c = fn ? fn(rx + t, ry + t, t, nx, ny, nz, nd, px, py) : undefined;
        if (c === null) continue;
        if (c === undefined) c = sh(ramp, nd, px, py, dt);
        put(px, py, t, c, part, nk);
      }
    }
  }
  function quad(p0, p1, p2, p3, ramp, part = 1, opt = null) {
    tri(p0, p1, p2, ramp, part, opt);
    tri(p0, p2, p3, ramp, part, opt);
  }
  function dot3(x, y, z, c, r = 0, part = 90, nk = 1, zb = 0.25) {
    const sx = Math.round(CX + (x - y) * S);
    const sy = Math.round(CY + (x + y) * 0.5 * S - z * S);
    const t = z + zb;
    if (r <= 0) put(sx, sy, t, c, part, nk);
    else {
      const r2 = r * r + 0.25;
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy <= r2) put(sx + dx, sy + dy, t, c, part, nk);
      }
    }
  }
  // Thin 3D line/pole/rope/beam
  function line3(x0, y0, z0, x1, y1, z1, c, r = 0, part = 80, nk = 1, zb = 0.15) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * S * 1.4));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      dot3(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, z0 + (z1 - z0) * u, c, r, part, nk, zb);
    }
  }
  // Screen-space flat opaque dot/puff/ring (drawn at forced t depth)
  function puff2(sx, sy, rx, ry, cFill, cRim, tForce = 500, part = 95, nk = 1) {
    const cx0 = Math.round(sx), cy0 = Math.round(sy);
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const d = (dx * dx) / (rx * rx + 0.01) + (dy * dy) / (ry * ry + 0.01);
        if (d > 1.0) continue;
        const c = (cRim && (dx > 0 || dy > 0) && d > 0.45) ? cRim : cFill;
        put(cx0 + dx, cy0 + dy, tForce, c, part, nk);
      }
    }
  }
  function ring2(sx, sy, rx, ry, c, tForce = 500, part = 95, nk = 1, thick = 0.38) {
    const cx0 = Math.round(sx), cy0 = Math.round(sy);
    for (let dy = -Math.ceil(ry) - 1; dy <= Math.ceil(ry) + 1; dy++) {
      for (let dx = -Math.ceil(rx) - 1; dx <= Math.ceil(rx) + 1; dx++) {
        const d = Math.sqrt((dx * dx) / (rx * rx + 0.01) + (dy * dy) / (ry * ry + 0.01));
        if (d >= 1.0 - thick && d <= 1.05) put(cx0 + dx, cy0 + dy, tForce, c, part, nk);
      }
    }
  }
  // 2D crisp spark/diamond
  function star2(sx, sy, c, arm = 1, tForce = 999) {
    const x = Math.round(sx), y = Math.round(sy);
    put(x, y, tForce, c, 99, 1);
    for (let i = 1; i <= arm; i++) {
      put(x - i, y, tForce, c, 99, 1); put(x + i, y, tForce, c, 99, 1);
      put(x, y - i, tForce, c, 99, 1); put(x, y + i, tForce, c, 99, 1);
    }
  }
  // Flush with crisp 1px outer silhouette + optional internal depth-jump crease
  function flush(creaseGap = 3.6, useCrease = true, creaseCol = INK) {
    data.fill(0);
    for (let y = 0; y < N; y++) {
      const row = y * N;
      for (let x = 0; x < N; x++) {
        const i = row + x;
        const c = col[i];
        if (!c) {
          if ((x > 0 && col[i - 1] && noInk[i - 1] !== 2) ||
              (x < N - 1 && col[i + 1] && noInk[i + 1] !== 2) ||
              (y > 0 && col[i - N] && noInk[i - N] !== 2) ||
              (y < N - 1 && col[i + N] && noInk[i + N] !== 2)) {
            data[i] = pal32[INK];
          }
        } else {
          let dc = c;
          if (useCrease && !noInk[i] && pid[i] > 0) {
            const z0 = zbf[i], p0 = pid[i];
            if (x < N - 1 && col[i + 1] && pid[i + 1] !== p0 && !noInk[i + 1] && zbf[i + 1] - z0 > creaseGap) dc = creaseCol;
            else if (x > 0 && col[i - 1] && pid[i - 1] !== p0 && !noInk[i - 1] && zbf[i - 1] - z0 > creaseGap) dc = creaseCol;
            else if (y < N - 1 && col[i + N] && pid[i + N] !== p0 && !noInk[i + N] && zbf[i + N] - z0 > creaseGap) dc = creaseCol;
            else if (y > 0 && col[i - N] && pid[i - N] !== p0 && !noInk[i - N] && zbf[i - N] - z0 > creaseGap) dc = creaseCol;
          }
          data[i] = pal32[dc];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function drawFlag(px, py, z, dir, h, len, phase, cHi, cMid, cDk, poleC = "K", part = 70) {
    line3(px, py, z, px, py, z + h + 1, poleC, 0, part, 1, 0.2);
    for (let u = 0; u <= len; u += 0.65) {
      const f = u / len;
      const wave = Math.sin(phase - f * 4.2) * (0.4 + f * 1.4);
      const drop = f * 1.2 + wave * 0.4;
      const half = Math.max(0.6, (1 - f * 0.65) * 2.4);
      for (let dz = -half; dz <= half; dz += 0.7) {
        const fx = px + dir * u * 0.86;
        const fy = py - dir * u * 0.5 + wave * 0.55;
        const fz = z + h - 1.2 - drop + dz;
        const c = dz > half * 0.35 ? cHi : (dz < -half * 0.4 || wave < -0.5 ? cDk : cMid);
        dot3(fx, fy, fz, c, 0, part + 1, 0, 0.4);
      }
    }
  }


  const stR = ["D","a","b","c","d"];
  const rfR = ["n","N","s","S","A"];
  function ishigaki(u, z, dk) {
    const r = Math.floor((z + 10) / 3.2);
    if (((z + 10) % 3.2) < 0.5 || ((u + 30 + (r & 1) * 2.5) % 5.0) < 0.5) return dk ? "D" : "a";
    return dk ? "a" : ((r + Math.floor(u / 5)) & 1 ? "d" : "c");
  }
  clearBuf();

  box(-23, -12, -2, -7.5, 12, 16.5, stR, 2, (x, y, z, f) => f === 5 ? "d" : ishigaki(f === 1 ? y : x, z, f === 1));
  box(7.5, -12, -2, 23, 12, 16.5, stR, 3, (x, y, z, f) => f === 5 ? "d" : ishigaki(f === 1 ? y : x, z, f === 1));
  box(-7.5, -12, -2, 7.5, 12, 16.5, ["V","h","H"], 4, (x, y, z, f) => {
    if (f === 5) return "d";
    if (f === 3) return (z > 14.5 || Math.abs(x) > 6.5) ? "h" : "V";
    return "D";
  });
  box(-22, -10.5, 16.5, 22, 10.5, 30.0, ["q","Q","e","W"], 8, (x, y, z, f) => {
    if (f === 5) return "e";
    const dk = f === 1;
    if (z < 18.2 || z > 28.4) return dk ? "a" : "Q";
    if (f === 3 && z > 20.8 && z < 26.2) {
      for (const wx of [-14.0, 0, 14.0]) {
        if (Math.abs(x - wx) < 3.6) return ((Math.floor(x * 1.5) & 1) ? "a" : "D");
      }
    }
    if (f === 1 && Math.abs(y) < 3.2 && z > 21.0 && z < 26.0) return "a";
    return dk ? "Q" : "W";
  });
  quad([-25.8, 14.5, 27.8], [25.8, 14.5, 27.8], [18.5, 0, 41.5], [-18.5, 0, 41.5], rfR, 20, { two: true, fn: (x, y, z) => (Math.floor(x * 0.55) & 1) ? "A" : "S" });
  quad([-25.8, -14.5, 27.8], [25.8, -14.5, 27.8], [18.5, 0, 41.5], [-18.5, 0, 41.5], rfR, 21, { two: true });
  tri([25.8, 14.5, 27.8], [25.8, -14.5, 27.8], [18.5, 0, 41.5], rfR, 22, { two: true });
  tri([-25.8, -14.5, 27.8], [-25.8, 14.5, 27.8], [-18.5, 0, 41.5], rfR, 23, { two: true });
  line3(-19.0, 0, 41.8, 19.0, 0, 41.8, "A", 1, 24, 0, 0.35);
  for (const ex of [-18.5, 18.5]) {
    box(ex - 1.5, -1.6, 41.8, ex + 1.5, 1.6, 46.2, ["Y","y"], 26, () => "Y");
  }
  saveStatic();

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    loadStatic();

    const ph = (t / 48) * Math.PI * 2;
    const open = 0.05 + 0.95 * Math.pow(Math.max(0, Math.sin(ph)), 1.5);
    const gap = open * 2.5;
    for (let x = -6.2; x <= -0.3 - gap; x += 0.65) {
      for (let z = 0; z <= 14.0; z += 0.8) {
        dot3(x, 12.2, z, (z > 12.5 || z < 2.0 || Math.abs(x + 3.2) < 0.4) ? "h" : "J", 0, 35, 1, 0.5);
      }
    }
    for (let x = 0.3 + gap; x <= 6.2; x += 0.65) {
      for (let z = 0; z <= 14.0; z += 0.8) {
        dot3(x, 12.2, z, (z > 12.5 || z < 2.0 || Math.abs(x - 3.2) < 0.4) ? "h" : "J", 0, 35, 1, 0.5);
      }
    }
    const sw = Math.sin(ph * 2) * 1.1;
    for (const lx of [-9.5, 9.5]) {
      const lp = pxProj(lx + sw * 0.4, 13.8, 14.2);
      line3(lx, 12.2, 16.5, lx, 13.8, 16.5, "h", 0, 40, 1, 0.5);
      puff2(lp[0], lp[1], 1.7, 2.2, "L", "q", 350, 42, 1);
      put(Math.round(lp[0]), Math.round(lp[1] - 2), 351, "h", 42, 1);
      put(Math.round(lp[0]), Math.round(lp[1] + 2), 351, "h", 42, 1);
    }
    flush(3.4, true, INK);
    return canvas;
  };
})();
return castle_gatehouse_iso;
},
function(){
const machiya_townhouse_iso = (() => {
  // 京町家　12fps・48コマ（アイソメトリック）
  const pal = {"K":"#261522","D":"#1f1215","w":"#1f1c2b","a":"#302c40","b":"#48435e","c":"#655f7d","d":"#8d87a6","n":"#212333","N":"#333a52","s":"#4c5775","S":"#6e7c9c","A":"#a1b0cc","h":"#3b1f23","H":"#5c2f2a","J":"#a35432","T":"#cc7a44","q":"#988b9b","Q":"#c6b8b8","e":"#e6d6c3","W":"#fbf0dc","g":"#433e54","G":"#7b7892","m":"#c5cad9","O":"#f28c28","Y":"#ffca4d"};
  const N = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const NN = N * N;
  const col = new Uint8Array(NN), pid = new Uint8Array(NN), noInk = new Uint8Array(NN);
  const zbf = new Float32Array(NN);
  const sCol = new Uint8Array(NN), sPid = new Uint8Array(NN), sNoInk = new Uint8Array(NN);
  const sZbf = new Float32Array(NN);
  const pKeys = Object.keys(pal);
  const P = {};
  const pal32 = new Uint32Array(pKeys.length + 1);
  for (let i = 0; i < pKeys.length; i++) {
    const k = pKeys[i];
    P[k] = i + 1;
    const h = parseInt(pal[k].slice(1), 16);
    pal32[i + 1] = (0xff000000 | (h >>> 16) | (h & 0xff00) | ((h & 255) << 16)) >>> 0;
  }
  const INK = P.K || 1;
  const LX = -0.44, LY = 0.34, LZ = 0.83;
  let S = 0.85, CX = 41, CY = 54;

  function bay(x, y) { return ((x & 1) * 2 + (y & 1) * 3) & 3; }
  function sh(r, nd, x, y, dt = 0) {
    const l = r.length;
    if (l === 1) return r[0];
    let v = (nd + 0.52) / 1.38;
    if (dt) v += (bay(x, y) - 1.5) * dt;
    return r[v <= 0 ? 0 : v >= 1 ? l - 1 : (v * l) | 0];
  }
  function clearBuf() {
    col.fill(0); pid.fill(0); noInk.fill(0); zbf.fill(-1e9);
  }
  function saveStatic() {
    sCol.set(col); sPid.set(pid); sNoInk.set(noInk); sZbf.set(zbf);
  }
  function loadStatic(dx = 0, dy = 0) {
    if (!dx && !dy) {
      col.set(sCol); pid.set(sPid); noInk.set(sNoInk); zbf.set(sZbf);
      return;
    }
    col.fill(0); pid.fill(0); noInk.fill(0); zbf.fill(-1e9);
    const ix = dx | 0, iy = dy | 0;
    for (let y = 1; y < N - 1; y++) {
      const ty = y + iy;
      if (ty < 1 || ty >= N - 1) continue;
      const sr = y * N, dr = ty * N;
      for (let x = 1; x < N - 1; x++) {
        const c = sCol[sr + x];
        if (!c) continue;
        const tx = x + ix;
        if (tx < 1 || tx >= N - 1) continue;
        const di = dr + tx, si = sr + x;
        col[di] = c; pid[di] = sPid[si]; noInk[di] = sNoInk[si]; zbf[di] = sZbf[si];
      }
    }
  }
  function put(x, y, t, c, part = 1, nk = 0) {
    if (x < 2 || x >= N - 2 || y < 2 || y >= N - 2) return;
    const i = y * N + x;
    if (t < zbf[i]) return;
    const ci = typeof c === "number" ? c : P[c];
    if (!ci) return;
    zbf[i] = t; col[i] = ci; pid[i] = part; noInk[i] = nk;
  }
  function pxProj(x, y, z) {
    return [CX + (x - y) * S, CY + (x + y) * 0.5 * S - z * S];
  }
  function ray(px, py) {
    const u = (px - CX) / S, v = (py - CY) / S;
    return [v + 0.5 * u, v - 0.5 * u];
  }
  function bbOf(x0, y0, z0, x1, y1, z1, pad = 1) {
    let mnX = 1e9, mxX = -1e9, mnY = 1e9, mxY = -1e9;
    for (let a = 0; a < 2; a++) {
      const x = a ? x1 : x0;
      for (let b = 0; b < 2; b++) {
        const y = b ? y1 : y0;
        const sx = CX + (x - y) * S;
        if (sx < mnX) mnX = sx;
        if (sx > mxX) mxX = sx;
        const baseY = CY + (x + y) * 0.5 * S;
        const sy0 = baseY - z0 * S, sy1 = baseY - z1 * S;
        if (sy0 < mnY) mnY = sy0;
        if (sy1 < mnY) mnY = sy1;
        if (sy0 > mxY) mxY = sy0;
        if (sy1 > mxY) mxY = sy1;
      }
    }
    return [
      Math.max(2, Math.floor(mnX - pad)),
      Math.min(N - 3, Math.ceil(mxX + pad)),
      Math.max(2, Math.floor(mnY - pad)),
      Math.min(N - 3, Math.ceil(mxY + pad))
    ];
  }
  // Exact ray-cast axis-aligned box from (x0,y0,z0) to (x1,y1,z1).
  // fn(x, y, z, face, nd, px, py): face 5=top(+Z), 3=left(+Y), 1=right(+X).
  function box(x0, y0, z0, x1, y1, z1, ramp, part = 1, fn = null, nk = 0, bevel = 0) {
    const bb = bbOf(x0, y0, z0, x1, y1, z1, 1);
    const tZ = z1;
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [rx, ry] = ray(px, py);
        // Check 3 visible faces: top(z=z1), left(y=y1), right(x=x1)
        let bestT = zbf[py * N + px], hit = 0, hx = 0, hy = 0, hz = 0;
        const txTop = rx + tZ, tyTop = ry + tZ;
        if (tZ >= bestT && txTop >= x0 && txTop <= x1 && tyTop >= y0 && tyTop <= y1) {
          bestT = tZ; hit = 5; hx = txTop; hy = tyTop; hz = z1;
        }
        const tL = y1 - ry;
        if (tL >= bestT && tL >= z0 && tL <= z1) {
          const lx = rx + tL;
          if (lx >= x0 && lx <= x1) { bestT = tL; hit = 3; hx = lx; hy = y1; hz = tL; }
        }
        const tR = x1 - rx;
        if (tR >= bestT && tR >= z0 && tR <= z1) {
          const ly = ry + tR;
          if (ly >= y0 && ly <= y1) { bestT = tR; hit = 1; hx = x1; hy = ly; hz = tR; }
        }
        if (!hit) continue;
        const nd = hit === 5 ? LZ : hit === 3 ? LY : LX;
        let c = fn ? fn(hx, hy, hz, hit, nd, px, py) : undefined;
        if (c === null) continue;
        if (c === undefined) c = sh(ramp, nd, px, py);
        if (bevel && hit === 5 && (hx > x1 - 0.9 || hy > y1 - 0.9)) c = bevel;
        put(px, py, bestT, c, part, nk);
      }
    }
  }
  // Vertical cylinder / cone / frustum centered at (mx, my), z0..z1, radii r0..r1.
  function cyl(mx, my, z0, z1, r0, r1, ramp, part = 1, opt = null) {
    const h = z1 - z0;
    if (h <= 0.01) return;
    const rm = Math.max(r0, r1);
    const bb = bbOf(mx - rm, my - rm, z0, mx + rm, my + rm, z1, 1);
    const fn = opt && opt.fn;
    const nk = opt && opt.nk || 0;
    const open = opt && opt.open;
    const hol = opt && opt.hol || 0;
    const dt = opt && opt.dt || 0;
    const k = (r1 - r0) / h;
    const rb = r0 - k * z0;
    const A = 2 - k * k;
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [sx, sy] = ray(px, py);
        const ox = sx - mx, oy = sy - my;
        if (!open && r1 > 0.01 && z1 >= zbf[py * N + px]) {
          const cx1 = ox + z1, cy1 = oy + z1;
          const d2 = cx1 * cx1 + cy1 * cy1;
          if (d2 <= r1 * r1 && d2 >= hol * hol) {
            let c = fn ? fn(cx1, cy1, h, 0, 0, 1, LZ, 5, px, py) : undefined;
            if (c !== null) {
              if (c === undefined) c = sh(ramp, LZ, px, py, dt);
              put(px, py, z1, c, part, nk);
            }
          }
        }
        const B = ox + oy - rb * k;
        const C = ox * ox + oy * oy - rb * rb;
        const disc = B * B - A * C;
        if (disc >= 0 && Math.abs(A) > 1e-6) {
          const sq = Math.sqrt(disc);
          const ta = (-B + sq) / A, tb = (-B - sq) / A;
          const hi = ta > tb ? ta : tb, lo = ta > tb ? tb : ta;
          const lim = (open || hol) ? 2 : 1;
          for (let j = 0; j < lim; j++) {
            const t = j ? lo : hi;
            if (t < z0 || t > z1 || t < zbf[py * N + px]) continue;
            const lx = ox + t, ly = oy + t, lz = t - z0;
            const rad = r0 + k * lz;
            if (rad < 0) continue;
            let nx = lx, ny = ly, nz = -k * rad;
            const nl = Math.hypot(nx, ny, nz) || 1;
            nx /= nl; ny /= nl; nz /= nl;
            if (j) { nx = -nx; ny = -ny; nz = -nz; }
            const nd = nx * LX + ny * LY + nz * LZ;
            let c = fn ? fn(lx, ly, lz, nx, ny, nz, nd, j ? 2 : 1, px, py) : undefined;
            if (c === null) continue;
            if (c === undefined) c = sh(ramp, nd, px, py, dt);
            put(px, py, t, c, part, nk);
          }
        }
      }
    }
  }
  // Ellipsoid (domes, smoke puffs, arches, foliage)
  function ell(mx, my, mz, rx, ry, rz, ramp, part = 1, opt = null) {
    const bb = bbOf(mx - rx, my - ry, mz - rz, mx + rx, my + ry, mz + rz, 1);
    const fn = opt && opt.fn;
    const nk = opt && opt.nk || 0;
    const dt = opt && opt.dt || 0;
    const minZ = opt && opt.minZ !== undefined ? opt.minZ : -1e9;
    const ix = 1 / (rx * rx), iy = 1 / (ry * ry), iz = 1 / (rz * rz);
    const A = ix + iy + iz;
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [sx, sy] = ray(px, py);
        const ox = sx - mx, oy = sy - my, oz = -mz;
        const B = ox * ix + oy * iy + oz * iz;
        const C = ox * ox * ix + oy * oy * iy + oz * oz * iz - 1;
        const disc = B * B - A * C;
        if (disc < 0) continue;
        const t = (-B + Math.sqrt(disc)) / A;
        if (t < minZ || t < zbf[py * N + px]) continue;
        const lx = ox + t, ly = oy + t, lz = oz + t;
        let nx = lx * ix, ny = ly * iy, nz = lz * iz;
        const nl = Math.hypot(nx, ny, nz) || 1;
        nx /= nl; ny /= nl; nz /= nl;
        const nd = nx * LX + ny * LY + nz * LZ;
        let c = fn ? fn(lx, ly, lz, nx, ny, nz, nd, px, py) : undefined;
        if (c === null) continue;
        if (c === undefined) c = sh(ramp, nd, px, py, dt);
        put(px, py, t, c, part, nk);
      }
    }
  }
  // 3D triangle for sloped roofs, gables, awnings, flags, glass slopes
  function tri(p0, p1, p2, ramp, part = 1, opt = null) {
    const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
    const vx = p2[0] - p0[0], vy = p2[1] - p0[1], vz = p2[2] - p0[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const nl = Math.hypot(nx, ny, nz) || 1;
    nx /= nl; ny /= nl; nz /= nl;
    let dv = nx + ny + nz;
    if (Math.abs(dv) < 1e-5) return;
    if (dv < 0) {
      if (!(opt && opt.two)) return;
      nx = -nx; ny = -ny; nz = -nz; dv = -dv;
    }
    const nd = nx * LX + ny * LY + nz * LZ;
    const fn = opt && opt.fn;
    const nk = opt && opt.nk || 0;
    const dt = opt && opt.dt || 0;
    const s0x = CX + (p0[0] - p0[1]) * S, s0y = CY + (p0[0] + p0[1]) * 0.5 * S - p0[2] * S;
    const s1x = CX + (p1[0] - p1[1]) * S, s1y = CY + (p1[0] + p1[1]) * 0.5 * S - p1[2] * S;
    const s2x = CX + (p2[0] - p2[1]) * S, s2y = CY + (p2[0] + p2[1]) * 0.5 * S - p2[2] * S;
    const mnX = Math.max(2, Math.floor(Math.min(s0x, s1x, s2x)));
    const mxX = Math.min(N - 3, Math.ceil(Math.max(s0x, s1x, s2x)));
    const mnY = Math.max(2, Math.floor(Math.min(s0y, s1y, s2y)));
    const mxY = Math.min(N - 3, Math.ceil(Math.max(s0y, s1y, s2y)));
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
        if (t < zbf[py * N + px]) continue;
        let c = fn ? fn(rx + t, ry + t, t, nx, ny, nz, nd, px, py) : undefined;
        if (c === null) continue;
        if (c === undefined) c = sh(ramp, nd, px, py, dt);
        put(px, py, t, c, part, nk);
      }
    }
  }
  function quad(p0, p1, p2, p3, ramp, part = 1, opt = null) {
    tri(p0, p1, p2, ramp, part, opt);
    tri(p0, p2, p3, ramp, part, opt);
  }
  function dot3(x, y, z, c, r = 0, part = 90, nk = 1, zb = 0.25) {
    const sx = Math.round(CX + (x - y) * S);
    const sy = Math.round(CY + (x + y) * 0.5 * S - z * S);
    const t = z + zb;
    if (r <= 0) put(sx, sy, t, c, part, nk);
    else {
      const r2 = r * r + 0.25;
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy <= r2) put(sx + dx, sy + dy, t, c, part, nk);
      }
    }
  }
  // Thin 3D line/pole/rope/beam
  function line3(x0, y0, z0, x1, y1, z1, c, r = 0, part = 80, nk = 1, zb = 0.15) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * S * 1.4));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      dot3(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, z0 + (z1 - z0) * u, c, r, part, nk, zb);
    }
  }
  // Screen-space flat opaque dot/puff/ring (drawn at forced t depth)
  function puff2(sx, sy, rx, ry, cFill, cRim, tForce = 500, part = 95, nk = 1) {
    const cx0 = Math.round(sx), cy0 = Math.round(sy);
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const d = (dx * dx) / (rx * rx + 0.01) + (dy * dy) / (ry * ry + 0.01);
        if (d > 1.0) continue;
        const c = (cRim && (dx > 0 || dy > 0) && d > 0.45) ? cRim : cFill;
        put(cx0 + dx, cy0 + dy, tForce, c, part, nk);
      }
    }
  }
  function ring2(sx, sy, rx, ry, c, tForce = 500, part = 95, nk = 1, thick = 0.38) {
    const cx0 = Math.round(sx), cy0 = Math.round(sy);
    for (let dy = -Math.ceil(ry) - 1; dy <= Math.ceil(ry) + 1; dy++) {
      for (let dx = -Math.ceil(rx) - 1; dx <= Math.ceil(rx) + 1; dx++) {
        const d = Math.sqrt((dx * dx) / (rx * rx + 0.01) + (dy * dy) / (ry * ry + 0.01));
        if (d >= 1.0 - thick && d <= 1.05) put(cx0 + dx, cy0 + dy, tForce, c, part, nk);
      }
    }
  }
  // 2D crisp spark/diamond
  function star2(sx, sy, c, arm = 1, tForce = 999) {
    const x = Math.round(sx), y = Math.round(sy);
    put(x, y, tForce, c, 99, 1);
    for (let i = 1; i <= arm; i++) {
      put(x - i, y, tForce, c, 99, 1); put(x + i, y, tForce, c, 99, 1);
      put(x, y - i, tForce, c, 99, 1); put(x, y + i, tForce, c, 99, 1);
    }
  }
  // Flush with crisp 1px outer silhouette + optional internal depth-jump crease
  function flush(creaseGap = 3.6, useCrease = true, creaseCol = INK) {
    data.fill(0);
    for (let y = 0; y < N; y++) {
      const row = y * N;
      for (let x = 0; x < N; x++) {
        const i = row + x;
        const c = col[i];
        if (!c) {
          if ((x > 0 && col[i - 1] && noInk[i - 1] !== 2) ||
              (x < N - 1 && col[i + 1] && noInk[i + 1] !== 2) ||
              (y > 0 && col[i - N] && noInk[i - N] !== 2) ||
              (y < N - 1 && col[i + N] && noInk[i + N] !== 2)) {
            data[i] = pal32[INK];
          }
        } else {
          let dc = c;
          if (useCrease && !noInk[i] && pid[i] > 0) {
            const z0 = zbf[i], p0 = pid[i];
            if (x < N - 1 && col[i + 1] && pid[i + 1] !== p0 && !noInk[i + 1] && zbf[i + 1] - z0 > creaseGap) dc = creaseCol;
            else if (x > 0 && col[i - 1] && pid[i - 1] !== p0 && !noInk[i - 1] && zbf[i - 1] - z0 > creaseGap) dc = creaseCol;
            else if (y < N - 1 && col[i + N] && pid[i + N] !== p0 && !noInk[i + N] && zbf[i + N] - z0 > creaseGap) dc = creaseCol;
            else if (y > 0 && col[i - N] && pid[i - N] !== p0 && !noInk[i - N] && zbf[i - N] - z0 > creaseGap) dc = creaseCol;
          }
          data[i] = pal32[dc];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function drawFlag(px, py, z, dir, h, len, phase, cHi, cMid, cDk, poleC = "K", part = 70) {
    line3(px, py, z, px, py, z + h + 1, poleC, 0, part, 1, 0.2);
    for (let u = 0; u <= len; u += 0.65) {
      const f = u / len;
      const wave = Math.sin(phase - f * 4.2) * (0.4 + f * 1.4);
      const drop = f * 1.2 + wave * 0.4;
      const half = Math.max(0.6, (1 - f * 0.65) * 2.4);
      for (let dz = -half; dz <= half; dz += 0.7) {
        const fx = px + dir * u * 0.86;
        const fy = py - dir * u * 0.5 + wave * 0.55;
        const fz = z + h - 1.2 - drop + dz;
        const c = dz > half * 0.35 ? cHi : (dz < -half * 0.4 || wave < -0.5 ? cDk : cMid);
        dot3(fx, fy, fz, c, 0, part + 1, 0, 0.4);
      }
    }
  }


  const rfR = ["n","N","s","S","A"];
  const wdR = ["w","a","b","c"];
  clearBuf();

  box(-16, -18, -2, 16, 18, 2.4, ["g","G","m"], 1, (x, y, z, f) => f === 5 ? "m" : f === 1 ? "g" : "G");
  box(-13.5, -15.5, 2.4, 13.5, 14.5, 30.5, wdR, 4, (x, y, z, f) => {
    if (f === 5) return "a";
    const dk = f === 1;
    if (z > 20.0 && z < 26.8 && f === 3 && Math.abs(x) < 10.5) {
      if (Math.abs(x) < 0.8) return "w";
      return ((Math.floor(x * 1.4) & 1) === 0) ? "w" : "W";
    }
    if (z < 15.5 && f === 3 && x > -11.5 && x < 2.0) {
      return ((Math.floor(x * 1.6) & 1) === 0) ? "D" : "O";
    }
    if (z < 15.5 && f === 3 && x >= 3.0 && x < 11.2) return "D";
    if (z > 16.5 && z < 19.2) return "a";
    return dk ? "a" : "c";
  });
  quad([-15.0, 17.5, 16.0], [15.0, 17.5, 16.0], [15.0, 14.2, 19.0], [-15.0, 14.2, 19.0], rfR, 8, { two: true });
  tri([13.5, -15.5, 30.5], [13.5, 14.5, 30.5], [13.5, -0.5, 42.5], wdR, 10, { two: true, fn: () => "a" });
  tri([-13.5, 14.5, 30.5], [-13.5, -15.5, 30.5], [-13.5, -0.5, 42.5], wdR, 10, { two: true });
  quad([-16.2, 17.5, 28.5], [16.2, 17.5, 28.5], [16.2, -0.5, 43.2], [-16.2, -0.5, 43.2], rfR, 20, { two: true, fn: (x, y, z) => (Math.floor(x * 0.6) & 1) ? "A" : "S" });
  quad([-16.2, -0.5, 43.2], [16.2, -0.5, 43.2], [16.2, -18.0, 28.5], [-16.2, -18.0, 28.5], rfR, 21, { two: true });
  line3(-16.6, -0.5, 43.5, 16.6, -0.5, 43.5, "A", 1, 22, 0, 0.35);
  saveStatic();

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    loadStatic();

    const ph = (t / 48) * Math.PI * 2;
    const warm = 0.5 + 0.5 * Math.sin(ph * 2);
    for (let x = -10.5; x <= 1.2; x += 1.6) {
      const lp = pxProj(x, 14.7, 9.0);
      puff2(lp[0], lp[1], 0.5, 1.5, warm > 0.45 ? "Y" : "O", null, 300, 30, 1);
    }
    const sw = Math.sin(ph * 2) * 1.1;
    for (let i = 0; i < 3; i++) {
      const p = pxProj(3.8 + i * 2.5, 15.8 + sw * 0.4, 11.2);
      puff2(p[0], p[1], 1.1, 2.3, i & 1 ? "T" : "J", "H", 350, 35, 1);
    }
    flush(3.4, true, INK);
    return canvas;
  };
})();
return machiya_townhouse_iso;
},
function(){
const ramen_shop_iso = (() => {
  // ラーメン屋　12fps・48コマ（アイソメトリック）
  const pal = {"K":"#261522","D":"#2f2b3d","h":"#4d2424","H":"#5c2f2a","J":"#753828","T":"#a35432","U":"#cc7a44","L":"#eba869","n":"#212333","N":"#333a52","s":"#4c5775","S":"#6e7c9c","A":"#a1b0cc","i":"#3a4159","I":"#586480","m":"#91a1bd","M":"#edf4ff","r":"#8d1930","R":"#c92a38","P":"#f25750","p":"#ff9c8a","Y":"#ffca4d","y":"#fff49c","W":"#f2f6fc","w":"#d4dce8","g":"#adb7cc"};
  const N = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const NN = N * N;
  const col = new Uint8Array(NN), pid = new Uint8Array(NN), noInk = new Uint8Array(NN);
  const zbf = new Float32Array(NN);
  const sCol = new Uint8Array(NN), sPid = new Uint8Array(NN), sNoInk = new Uint8Array(NN);
  const sZbf = new Float32Array(NN);
  const pKeys = Object.keys(pal);
  const P = {};
  const pal32 = new Uint32Array(pKeys.length + 1);
  for (let i = 0; i < pKeys.length; i++) {
    const k = pKeys[i];
    P[k] = i + 1;
    const h = parseInt(pal[k].slice(1), 16);
    pal32[i + 1] = (0xff000000 | (h >>> 16) | (h & 0xff00) | ((h & 255) << 16)) >>> 0;
  }
  const INK = P.K || 1;
  const LX = -0.44, LY = 0.34, LZ = 0.83;
  let S = 0.87, CX = 39, CY = 54;

  function bay(x, y) { return ((x & 1) * 2 + (y & 1) * 3) & 3; }
  function sh(r, nd, x, y, dt = 0) {
    const l = r.length;
    if (l === 1) return r[0];
    let v = (nd + 0.52) / 1.38;
    if (dt) v += (bay(x, y) - 1.5) * dt;
    return r[v <= 0 ? 0 : v >= 1 ? l - 1 : (v * l) | 0];
  }
  function clearBuf() {
    col.fill(0); pid.fill(0); noInk.fill(0); zbf.fill(-1e9);
  }
  function saveStatic() {
    sCol.set(col); sPid.set(pid); sNoInk.set(noInk); sZbf.set(zbf);
  }
  function loadStatic(dx = 0, dy = 0) {
    if (!dx && !dy) {
      col.set(sCol); pid.set(sPid); noInk.set(sNoInk); zbf.set(sZbf);
      return;
    }
    col.fill(0); pid.fill(0); noInk.fill(0); zbf.fill(-1e9);
    const ix = dx | 0, iy = dy | 0;
    for (let y = 1; y < N - 1; y++) {
      const ty = y + iy;
      if (ty < 1 || ty >= N - 1) continue;
      const sr = y * N, dr = ty * N;
      for (let x = 1; x < N - 1; x++) {
        const c = sCol[sr + x];
        if (!c) continue;
        const tx = x + ix;
        if (tx < 1 || tx >= N - 1) continue;
        const di = dr + tx, si = sr + x;
        col[di] = c; pid[di] = sPid[si]; noInk[di] = sNoInk[si]; zbf[di] = sZbf[si];
      }
    }
  }
  function put(x, y, t, c, part = 1, nk = 0) {
    if (x < 2 || x >= N - 2 || y < 2 || y >= N - 2) return;
    const i = y * N + x;
    if (t < zbf[i]) return;
    const ci = typeof c === "number" ? c : P[c];
    if (!ci) return;
    zbf[i] = t; col[i] = ci; pid[i] = part; noInk[i] = nk;
  }
  function pxProj(x, y, z) {
    return [CX + (x - y) * S, CY + (x + y) * 0.5 * S - z * S];
  }
  function ray(px, py) {
    const u = (px - CX) / S, v = (py - CY) / S;
    return [v + 0.5 * u, v - 0.5 * u];
  }
  function bbOf(x0, y0, z0, x1, y1, z1, pad = 1) {
    let mnX = 1e9, mxX = -1e9, mnY = 1e9, mxY = -1e9;
    for (let a = 0; a < 2; a++) {
      const x = a ? x1 : x0;
      for (let b = 0; b < 2; b++) {
        const y = b ? y1 : y0;
        const sx = CX + (x - y) * S;
        if (sx < mnX) mnX = sx;
        if (sx > mxX) mxX = sx;
        const baseY = CY + (x + y) * 0.5 * S;
        const sy0 = baseY - z0 * S, sy1 = baseY - z1 * S;
        if (sy0 < mnY) mnY = sy0;
        if (sy1 < mnY) mnY = sy1;
        if (sy0 > mxY) mxY = sy0;
        if (sy1 > mxY) mxY = sy1;
      }
    }
    return [
      Math.max(2, Math.floor(mnX - pad)),
      Math.min(N - 3, Math.ceil(mxX + pad)),
      Math.max(2, Math.floor(mnY - pad)),
      Math.min(N - 3, Math.ceil(mxY + pad))
    ];
  }
  // Exact ray-cast axis-aligned box from (x0,y0,z0) to (x1,y1,z1).
  // fn(x, y, z, face, nd, px, py): face 5=top(+Z), 3=left(+Y), 1=right(+X).
  function box(x0, y0, z0, x1, y1, z1, ramp, part = 1, fn = null, nk = 0, bevel = 0) {
    const bb = bbOf(x0, y0, z0, x1, y1, z1, 1);
    const tZ = z1;
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [rx, ry] = ray(px, py);
        // Check 3 visible faces: top(z=z1), left(y=y1), right(x=x1)
        let bestT = zbf[py * N + px], hit = 0, hx = 0, hy = 0, hz = 0;
        const txTop = rx + tZ, tyTop = ry + tZ;
        if (tZ >= bestT && txTop >= x0 && txTop <= x1 && tyTop >= y0 && tyTop <= y1) {
          bestT = tZ; hit = 5; hx = txTop; hy = tyTop; hz = z1;
        }
        const tL = y1 - ry;
        if (tL >= bestT && tL >= z0 && tL <= z1) {
          const lx = rx + tL;
          if (lx >= x0 && lx <= x1) { bestT = tL; hit = 3; hx = lx; hy = y1; hz = tL; }
        }
        const tR = x1 - rx;
        if (tR >= bestT && tR >= z0 && tR <= z1) {
          const ly = ry + tR;
          if (ly >= y0 && ly <= y1) { bestT = tR; hit = 1; hx = x1; hy = ly; hz = tR; }
        }
        if (!hit) continue;
        const nd = hit === 5 ? LZ : hit === 3 ? LY : LX;
        let c = fn ? fn(hx, hy, hz, hit, nd, px, py) : undefined;
        if (c === null) continue;
        if (c === undefined) c = sh(ramp, nd, px, py);
        if (bevel && hit === 5 && (hx > x1 - 0.9 || hy > y1 - 0.9)) c = bevel;
        put(px, py, bestT, c, part, nk);
      }
    }
  }
  // Vertical cylinder / cone / frustum centered at (mx, my), z0..z1, radii r0..r1.
  function cyl(mx, my, z0, z1, r0, r1, ramp, part = 1, opt = null) {
    const h = z1 - z0;
    if (h <= 0.01) return;
    const rm = Math.max(r0, r1);
    const bb = bbOf(mx - rm, my - rm, z0, mx + rm, my + rm, z1, 1);
    const fn = opt && opt.fn;
    const nk = opt && opt.nk || 0;
    const open = opt && opt.open;
    const hol = opt && opt.hol || 0;
    const dt = opt && opt.dt || 0;
    const k = (r1 - r0) / h;
    const rb = r0 - k * z0;
    const A = 2 - k * k;
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [sx, sy] = ray(px, py);
        const ox = sx - mx, oy = sy - my;
        if (!open && r1 > 0.01 && z1 >= zbf[py * N + px]) {
          const cx1 = ox + z1, cy1 = oy + z1;
          const d2 = cx1 * cx1 + cy1 * cy1;
          if (d2 <= r1 * r1 && d2 >= hol * hol) {
            let c = fn ? fn(cx1, cy1, h, 0, 0, 1, LZ, 5, px, py) : undefined;
            if (c !== null) {
              if (c === undefined) c = sh(ramp, LZ, px, py, dt);
              put(px, py, z1, c, part, nk);
            }
          }
        }
        const B = ox + oy - rb * k;
        const C = ox * ox + oy * oy - rb * rb;
        const disc = B * B - A * C;
        if (disc >= 0 && Math.abs(A) > 1e-6) {
          const sq = Math.sqrt(disc);
          const ta = (-B + sq) / A, tb = (-B - sq) / A;
          const hi = ta > tb ? ta : tb, lo = ta > tb ? tb : ta;
          const lim = (open || hol) ? 2 : 1;
          for (let j = 0; j < lim; j++) {
            const t = j ? lo : hi;
            if (t < z0 || t > z1 || t < zbf[py * N + px]) continue;
            const lx = ox + t, ly = oy + t, lz = t - z0;
            const rad = r0 + k * lz;
            if (rad < 0) continue;
            let nx = lx, ny = ly, nz = -k * rad;
            const nl = Math.hypot(nx, ny, nz) || 1;
            nx /= nl; ny /= nl; nz /= nl;
            if (j) { nx = -nx; ny = -ny; nz = -nz; }
            const nd = nx * LX + ny * LY + nz * LZ;
            let c = fn ? fn(lx, ly, lz, nx, ny, nz, nd, j ? 2 : 1, px, py) : undefined;
            if (c === null) continue;
            if (c === undefined) c = sh(ramp, nd, px, py, dt);
            put(px, py, t, c, part, nk);
          }
        }
      }
    }
  }
  // Ellipsoid (domes, smoke puffs, arches, foliage)
  function ell(mx, my, mz, rx, ry, rz, ramp, part = 1, opt = null) {
    const bb = bbOf(mx - rx, my - ry, mz - rz, mx + rx, my + ry, mz + rz, 1);
    const fn = opt && opt.fn;
    const nk = opt && opt.nk || 0;
    const dt = opt && opt.dt || 0;
    const minZ = opt && opt.minZ !== undefined ? opt.minZ : -1e9;
    const ix = 1 / (rx * rx), iy = 1 / (ry * ry), iz = 1 / (rz * rz);
    const A = ix + iy + iz;
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [sx, sy] = ray(px, py);
        const ox = sx - mx, oy = sy - my, oz = -mz;
        const B = ox * ix + oy * iy + oz * iz;
        const C = ox * ox * ix + oy * oy * iy + oz * oz * iz - 1;
        const disc = B * B - A * C;
        if (disc < 0) continue;
        const t = (-B + Math.sqrt(disc)) / A;
        if (t < minZ || t < zbf[py * N + px]) continue;
        const lx = ox + t, ly = oy + t, lz = oz + t;
        let nx = lx * ix, ny = ly * iy, nz = lz * iz;
        const nl = Math.hypot(nx, ny, nz) || 1;
        nx /= nl; ny /= nl; nz /= nl;
        const nd = nx * LX + ny * LY + nz * LZ;
        let c = fn ? fn(lx, ly, lz, nx, ny, nz, nd, px, py) : undefined;
        if (c === null) continue;
        if (c === undefined) c = sh(ramp, nd, px, py, dt);
        put(px, py, t, c, part, nk);
      }
    }
  }
  // 3D triangle for sloped roofs, gables, awnings, flags, glass slopes
  function tri(p0, p1, p2, ramp, part = 1, opt = null) {
    const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
    const vx = p2[0] - p0[0], vy = p2[1] - p0[1], vz = p2[2] - p0[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const nl = Math.hypot(nx, ny, nz) || 1;
    nx /= nl; ny /= nl; nz /= nl;
    let dv = nx + ny + nz;
    if (Math.abs(dv) < 1e-5) return;
    if (dv < 0) {
      if (!(opt && opt.two)) return;
      nx = -nx; ny = -ny; nz = -nz; dv = -dv;
    }
    const nd = nx * LX + ny * LY + nz * LZ;
    const fn = opt && opt.fn;
    const nk = opt && opt.nk || 0;
    const dt = opt && opt.dt || 0;
    const s0x = CX + (p0[0] - p0[1]) * S, s0y = CY + (p0[0] + p0[1]) * 0.5 * S - p0[2] * S;
    const s1x = CX + (p1[0] - p1[1]) * S, s1y = CY + (p1[0] + p1[1]) * 0.5 * S - p1[2] * S;
    const s2x = CX + (p2[0] - p2[1]) * S, s2y = CY + (p2[0] + p2[1]) * 0.5 * S - p2[2] * S;
    const mnX = Math.max(2, Math.floor(Math.min(s0x, s1x, s2x)));
    const mxX = Math.min(N - 3, Math.ceil(Math.max(s0x, s1x, s2x)));
    const mnY = Math.max(2, Math.floor(Math.min(s0y, s1y, s2y)));
    const mxY = Math.min(N - 3, Math.ceil(Math.max(s0y, s1y, s2y)));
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
        if (t < zbf[py * N + px]) continue;
        let c = fn ? fn(rx + t, ry + t, t, nx, ny, nz, nd, px, py) : undefined;
        if (c === null) continue;
        if (c === undefined) c = sh(ramp, nd, px, py, dt);
        put(px, py, t, c, part, nk);
      }
    }
  }
  function quad(p0, p1, p2, p3, ramp, part = 1, opt = null) {
    tri(p0, p1, p2, ramp, part, opt);
    tri(p0, p2, p3, ramp, part, opt);
  }
  function dot3(x, y, z, c, r = 0, part = 90, nk = 1, zb = 0.25) {
    const sx = Math.round(CX + (x - y) * S);
    const sy = Math.round(CY + (x + y) * 0.5 * S - z * S);
    const t = z + zb;
    if (r <= 0) put(sx, sy, t, c, part, nk);
    else {
      const r2 = r * r + 0.25;
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy <= r2) put(sx + dx, sy + dy, t, c, part, nk);
      }
    }
  }
  // Thin 3D line/pole/rope/beam
  function line3(x0, y0, z0, x1, y1, z1, c, r = 0, part = 80, nk = 1, zb = 0.15) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * S * 1.4));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      dot3(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, z0 + (z1 - z0) * u, c, r, part, nk, zb);
    }
  }
  // Screen-space flat opaque dot/puff/ring (drawn at forced t depth)
  function puff2(sx, sy, rx, ry, cFill, cRim, tForce = 500, part = 95, nk = 1) {
    const cx0 = Math.round(sx), cy0 = Math.round(sy);
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const d = (dx * dx) / (rx * rx + 0.01) + (dy * dy) / (ry * ry + 0.01);
        if (d > 1.0) continue;
        const c = (cRim && (dx > 0 || dy > 0) && d > 0.45) ? cRim : cFill;
        put(cx0 + dx, cy0 + dy, tForce, c, part, nk);
      }
    }
  }
  function ring2(sx, sy, rx, ry, c, tForce = 500, part = 95, nk = 1, thick = 0.38) {
    const cx0 = Math.round(sx), cy0 = Math.round(sy);
    for (let dy = -Math.ceil(ry) - 1; dy <= Math.ceil(ry) + 1; dy++) {
      for (let dx = -Math.ceil(rx) - 1; dx <= Math.ceil(rx) + 1; dx++) {
        const d = Math.sqrt((dx * dx) / (rx * rx + 0.01) + (dy * dy) / (ry * ry + 0.01));
        if (d >= 1.0 - thick && d <= 1.05) put(cx0 + dx, cy0 + dy, tForce, c, part, nk);
      }
    }
  }
  // 2D crisp spark/diamond
  function star2(sx, sy, c, arm = 1, tForce = 999) {
    const x = Math.round(sx), y = Math.round(sy);
    put(x, y, tForce, c, 99, 1);
    for (let i = 1; i <= arm; i++) {
      put(x - i, y, tForce, c, 99, 1); put(x + i, y, tForce, c, 99, 1);
      put(x, y - i, tForce, c, 99, 1); put(x, y + i, tForce, c, 99, 1);
    }
  }
  // Flush with crisp 1px outer silhouette + optional internal depth-jump crease
  function flush(creaseGap = 3.6, useCrease = true, creaseCol = INK) {
    data.fill(0);
    for (let y = 0; y < N; y++) {
      const row = y * N;
      for (let x = 0; x < N; x++) {
        const i = row + x;
        const c = col[i];
        if (!c) {
          if ((x > 0 && col[i - 1] && noInk[i - 1] !== 2) ||
              (x < N - 1 && col[i + 1] && noInk[i + 1] !== 2) ||
              (y > 0 && col[i - N] && noInk[i - N] !== 2) ||
              (y < N - 1 && col[i + N] && noInk[i + N] !== 2)) {
            data[i] = pal32[INK];
          }
        } else {
          let dc = c;
          if (useCrease && !noInk[i] && pid[i] > 0) {
            const z0 = zbf[i], p0 = pid[i];
            if (x < N - 1 && col[i + 1] && pid[i + 1] !== p0 && !noInk[i + 1] && zbf[i + 1] - z0 > creaseGap) dc = creaseCol;
            else if (x > 0 && col[i - 1] && pid[i - 1] !== p0 && !noInk[i - 1] && zbf[i - 1] - z0 > creaseGap) dc = creaseCol;
            else if (y < N - 1 && col[i + N] && pid[i + N] !== p0 && !noInk[i + N] && zbf[i + N] - z0 > creaseGap) dc = creaseCol;
            else if (y > 0 && col[i - N] && pid[i - N] !== p0 && !noInk[i - N] && zbf[i - N] - z0 > creaseGap) dc = creaseCol;
          }
          data[i] = pal32[dc];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function drawFlag(px, py, z, dir, h, len, phase, cHi, cMid, cDk, poleC = "K", part = 70) {
    line3(px, py, z, px, py, z + h + 1, poleC, 0, part, 1, 0.2);
    for (let u = 0; u <= len; u += 0.65) {
      const f = u / len;
      const wave = Math.sin(phase - f * 4.2) * (0.4 + f * 1.4);
      const drop = f * 1.2 + wave * 0.4;
      const half = Math.max(0.6, (1 - f * 0.65) * 2.4);
      for (let dz = -half; dz <= half; dz += 0.7) {
        const fx = px + dir * u * 0.86;
        const fy = py - dir * u * 0.5 + wave * 0.55;
        const fz = z + h - 1.2 - drop + dz;
        const c = dz > half * 0.35 ? cHi : (dz < -half * 0.4 || wave < -0.5 ? cDk : cMid);
        dot3(fx, fy, fz, c, 0, part + 1, 0, 0.4);
      }
    }
  }


  const rfR = ["n","N","s","S","A"];
  const wdR = ["H","J","T","U","L"];
  clearBuf();

  box(-19, -14, -2, 20, 16, 2.4, ["D","I","m"], 1, (x, y, z, f) => f === 5 ? "m" : f === 1 ? "D" : "I");
  box(-16.5, -11.5, 2.4, 15.5, 11.5, 21.0, wdR, 4, (x, y, z, f) => {
    if (f === 5) return "J";
    if (f === 3) {
      if (x > -11.0 && x < 7.0 && z < 15.8) return ((Math.floor(x * 1.4) & 1) ? "H" : "T");
      if (Math.abs(x + 11.5) < 0.8 || Math.abs(x - 7.5) < 0.8) return "H";
      return "U";
    }
    return f === 1 ? ((Math.floor(y * 1.2) & 1) ? "H" : "J") : "U";
  });
  quad([-18.8, 13.6, 19.6], [18.0, 13.6, 19.6], [18.0, -13.0, 28.5], [-18.8, -13.0, 28.5], rfR, 20, { two: true, fn: (x, y, z) => (Math.floor(x * 0.55) & 1) ? "A" : "S" });
  quad([-18.8, -13.0, 28.5], [18.0, -13.0, 28.5], [18.0, -11.5, 21.0], [-18.8, -11.5, 21.0], wdR, 18, { two: true });
  box(15.5, -3.5, 9.5, 19.8, 3.5, 16.5, ["i","I","m","M"], 25, (x, y, z, f) => f === 5 ? "M" : f === 1 ? "i" : "I");
  saveStatic();

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    loadStatic();

    const ph = (t / 48) * Math.PI * 2;
    const breeze = Math.max(0, Math.sin(ph * 2));
    // Red split noren clearly mounted in front of shop door at y=12.4
    for (let i = 0; i < 4; i++) {
      const np = pxProj(-9.0 + i * 4.2, 12.6 + breeze * 1.2, 12.8 + breeze * 0.4);
      puff2(np[0], np[1], 1.7, 2.8, i & 1 ? "P" : "R", "r", 340, 35, 1);
      put(Math.round(np[0]), Math.round(np[1] - 2), 341, "p", 35, 1);
    }
    const sw = Math.sin(ph * 2) * 0.7;
    const lp = pxProj(11.4 + sw * 0.4, 13.6, 13.4);
    puff2(lp[0], lp[1], 1.9, 2.4, "P", "r", 360, 40, 1);
    put(Math.round(lp[0]), Math.round(lp[1] - 1), 361, "y", 40, 1);
    put(Math.round(lp[0]), Math.round(lp[1] - 2), 361, "h", 40, 1);
    put(Math.round(lp[0]), Math.round(lp[1] + 2), 361, "h", 40, 1);
    const vp = pxProj(20.0, 0.0, 14.5);
    for (let i = 0; i < 4; i++) {
      const u = ((t / 48) + i * 0.25) % 1;
      const sx = vp[0] + u * 6.0;
      const sy = vp[1] - u * 15.0 + Math.sin(u * Math.PI * 2 + i) * 1.0;
      puff2(sx, sy, 2.2 + u * 2.0, 1.6 + u * 1.4, u < 0.5 ? "W" : "w", "g", 850, 70, 1);
    }
    flush(3.4, true, INK);
    return canvas;
  };
})();
return ramen_shop_iso;
},
function(){
const sushi_shop_iso = (() => {
  // 寿司屋　12fps・48コマ（アイソメトリック）
  const pal = {"K":"#261522","D":"#2b1e1b","h":"#5c2f2a","H":"#693b2a","a":"#965c36","b":"#c4864b","c":"#e6b46e","d":"#fae09e","n":"#212333","N":"#333a52","s":"#4c5775","S":"#6e7c9c","A":"#a1b0cc","bl":"#253159","BL":"#384c80","blL":"#84a2d4","g":"#433e54","G":"#7b7892","m":"#c5cad9","W":"#ffffff","w":"#f2ebd4","Y":"#ffca4d","O":"#f28c28"};
  const N = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const NN = N * N;
  const col = new Uint8Array(NN), pid = new Uint8Array(NN), noInk = new Uint8Array(NN);
  const zbf = new Float32Array(NN);
  const sCol = new Uint8Array(NN), sPid = new Uint8Array(NN), sNoInk = new Uint8Array(NN);
  const sZbf = new Float32Array(NN);
  const pKeys = Object.keys(pal);
  const P = {};
  const pal32 = new Uint32Array(pKeys.length + 1);
  for (let i = 0; i < pKeys.length; i++) {
    const k = pKeys[i];
    P[k] = i + 1;
    const h = parseInt(pal[k].slice(1), 16);
    pal32[i + 1] = (0xff000000 | (h >>> 16) | (h & 0xff00) | ((h & 255) << 16)) >>> 0;
  }
  const INK = P.K || 1;
  const LX = -0.44, LY = 0.34, LZ = 0.83;
  let S = 0.87, CX = 40, CY = 54;

  function bay(x, y) { return ((x & 1) * 2 + (y & 1) * 3) & 3; }
  function sh(r, nd, x, y, dt = 0) {
    const l = r.length;
    if (l === 1) return r[0];
    let v = (nd + 0.52) / 1.38;
    if (dt) v += (bay(x, y) - 1.5) * dt;
    return r[v <= 0 ? 0 : v >= 1 ? l - 1 : (v * l) | 0];
  }
  function clearBuf() {
    col.fill(0); pid.fill(0); noInk.fill(0); zbf.fill(-1e9);
  }
  function saveStatic() {
    sCol.set(col); sPid.set(pid); sNoInk.set(noInk); sZbf.set(zbf);
  }
  function loadStatic(dx = 0, dy = 0) {
    if (!dx && !dy) {
      col.set(sCol); pid.set(sPid); noInk.set(sNoInk); zbf.set(sZbf);
      return;
    }
    col.fill(0); pid.fill(0); noInk.fill(0); zbf.fill(-1e9);
    const ix = dx | 0, iy = dy | 0;
    for (let y = 1; y < N - 1; y++) {
      const ty = y + iy;
      if (ty < 1 || ty >= N - 1) continue;
      const sr = y * N, dr = ty * N;
      for (let x = 1; x < N - 1; x++) {
        const c = sCol[sr + x];
        if (!c) continue;
        const tx = x + ix;
        if (tx < 1 || tx >= N - 1) continue;
        const di = dr + tx, si = sr + x;
        col[di] = c; pid[di] = sPid[si]; noInk[di] = sNoInk[si]; zbf[di] = sZbf[si];
      }
    }
  }
  function put(x, y, t, c, part = 1, nk = 0) {
    if (x < 2 || x >= N - 2 || y < 2 || y >= N - 2) return;
    const i = y * N + x;
    if (t < zbf[i]) return;
    const ci = typeof c === "number" ? c : P[c];
    if (!ci) return;
    zbf[i] = t; col[i] = ci; pid[i] = part; noInk[i] = nk;
  }
  function pxProj(x, y, z) {
    return [CX + (x - y) * S, CY + (x + y) * 0.5 * S - z * S];
  }
  function ray(px, py) {
    const u = (px - CX) / S, v = (py - CY) / S;
    return [v + 0.5 * u, v - 0.5 * u];
  }
  function bbOf(x0, y0, z0, x1, y1, z1, pad = 1) {
    let mnX = 1e9, mxX = -1e9, mnY = 1e9, mxY = -1e9;
    for (let a = 0; a < 2; a++) {
      const x = a ? x1 : x0;
      for (let b = 0; b < 2; b++) {
        const y = b ? y1 : y0;
        const sx = CX + (x - y) * S;
        if (sx < mnX) mnX = sx;
        if (sx > mxX) mxX = sx;
        const baseY = CY + (x + y) * 0.5 * S;
        const sy0 = baseY - z0 * S, sy1 = baseY - z1 * S;
        if (sy0 < mnY) mnY = sy0;
        if (sy1 < mnY) mnY = sy1;
        if (sy0 > mxY) mxY = sy0;
        if (sy1 > mxY) mxY = sy1;
      }
    }
    return [
      Math.max(2, Math.floor(mnX - pad)),
      Math.min(N - 3, Math.ceil(mxX + pad)),
      Math.max(2, Math.floor(mnY - pad)),
      Math.min(N - 3, Math.ceil(mxY + pad))
    ];
  }
  // Exact ray-cast axis-aligned box from (x0,y0,z0) to (x1,y1,z1).
  // fn(x, y, z, face, nd, px, py): face 5=top(+Z), 3=left(+Y), 1=right(+X).
  function box(x0, y0, z0, x1, y1, z1, ramp, part = 1, fn = null, nk = 0, bevel = 0) {
    const bb = bbOf(x0, y0, z0, x1, y1, z1, 1);
    const tZ = z1;
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [rx, ry] = ray(px, py);
        // Check 3 visible faces: top(z=z1), left(y=y1), right(x=x1)
        let bestT = zbf[py * N + px], hit = 0, hx = 0, hy = 0, hz = 0;
        const txTop = rx + tZ, tyTop = ry + tZ;
        if (tZ >= bestT && txTop >= x0 && txTop <= x1 && tyTop >= y0 && tyTop <= y1) {
          bestT = tZ; hit = 5; hx = txTop; hy = tyTop; hz = z1;
        }
        const tL = y1 - ry;
        if (tL >= bestT && tL >= z0 && tL <= z1) {
          const lx = rx + tL;
          if (lx >= x0 && lx <= x1) { bestT = tL; hit = 3; hx = lx; hy = y1; hz = tL; }
        }
        const tR = x1 - rx;
        if (tR >= bestT && tR >= z0 && tR <= z1) {
          const ly = ry + tR;
          if (ly >= y0 && ly <= y1) { bestT = tR; hit = 1; hx = x1; hy = ly; hz = tR; }
        }
        if (!hit) continue;
        const nd = hit === 5 ? LZ : hit === 3 ? LY : LX;
        let c = fn ? fn(hx, hy, hz, hit, nd, px, py) : undefined;
        if (c === null) continue;
        if (c === undefined) c = sh(ramp, nd, px, py);
        if (bevel && hit === 5 && (hx > x1 - 0.9 || hy > y1 - 0.9)) c = bevel;
        put(px, py, bestT, c, part, nk);
      }
    }
  }
  // Vertical cylinder / cone / frustum centered at (mx, my), z0..z1, radii r0..r1.
  function cyl(mx, my, z0, z1, r0, r1, ramp, part = 1, opt = null) {
    const h = z1 - z0;
    if (h <= 0.01) return;
    const rm = Math.max(r0, r1);
    const bb = bbOf(mx - rm, my - rm, z0, mx + rm, my + rm, z1, 1);
    const fn = opt && opt.fn;
    const nk = opt && opt.nk || 0;
    const open = opt && opt.open;
    const hol = opt && opt.hol || 0;
    const dt = opt && opt.dt || 0;
    const k = (r1 - r0) / h;
    const rb = r0 - k * z0;
    const A = 2 - k * k;
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [sx, sy] = ray(px, py);
        const ox = sx - mx, oy = sy - my;
        if (!open && r1 > 0.01 && z1 >= zbf[py * N + px]) {
          const cx1 = ox + z1, cy1 = oy + z1;
          const d2 = cx1 * cx1 + cy1 * cy1;
          if (d2 <= r1 * r1 && d2 >= hol * hol) {
            let c = fn ? fn(cx1, cy1, h, 0, 0, 1, LZ, 5, px, py) : undefined;
            if (c !== null) {
              if (c === undefined) c = sh(ramp, LZ, px, py, dt);
              put(px, py, z1, c, part, nk);
            }
          }
        }
        const B = ox + oy - rb * k;
        const C = ox * ox + oy * oy - rb * rb;
        const disc = B * B - A * C;
        if (disc >= 0 && Math.abs(A) > 1e-6) {
          const sq = Math.sqrt(disc);
          const ta = (-B + sq) / A, tb = (-B - sq) / A;
          const hi = ta > tb ? ta : tb, lo = ta > tb ? tb : ta;
          const lim = (open || hol) ? 2 : 1;
          for (let j = 0; j < lim; j++) {
            const t = j ? lo : hi;
            if (t < z0 || t > z1 || t < zbf[py * N + px]) continue;
            const lx = ox + t, ly = oy + t, lz = t - z0;
            const rad = r0 + k * lz;
            if (rad < 0) continue;
            let nx = lx, ny = ly, nz = -k * rad;
            const nl = Math.hypot(nx, ny, nz) || 1;
            nx /= nl; ny /= nl; nz /= nl;
            if (j) { nx = -nx; ny = -ny; nz = -nz; }
            const nd = nx * LX + ny * LY + nz * LZ;
            let c = fn ? fn(lx, ly, lz, nx, ny, nz, nd, j ? 2 : 1, px, py) : undefined;
            if (c === null) continue;
            if (c === undefined) c = sh(ramp, nd, px, py, dt);
            put(px, py, t, c, part, nk);
          }
        }
      }
    }
  }
  // Ellipsoid (domes, smoke puffs, arches, foliage)
  function ell(mx, my, mz, rx, ry, rz, ramp, part = 1, opt = null) {
    const bb = bbOf(mx - rx, my - ry, mz - rz, mx + rx, my + ry, mz + rz, 1);
    const fn = opt && opt.fn;
    const nk = opt && opt.nk || 0;
    const dt = opt && opt.dt || 0;
    const minZ = opt && opt.minZ !== undefined ? opt.minZ : -1e9;
    const ix = 1 / (rx * rx), iy = 1 / (ry * ry), iz = 1 / (rz * rz);
    const A = ix + iy + iz;
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [sx, sy] = ray(px, py);
        const ox = sx - mx, oy = sy - my, oz = -mz;
        const B = ox * ix + oy * iy + oz * iz;
        const C = ox * ox * ix + oy * oy * iy + oz * oz * iz - 1;
        const disc = B * B - A * C;
        if (disc < 0) continue;
        const t = (-B + Math.sqrt(disc)) / A;
        if (t < minZ || t < zbf[py * N + px]) continue;
        const lx = ox + t, ly = oy + t, lz = oz + t;
        let nx = lx * ix, ny = ly * iy, nz = lz * iz;
        const nl = Math.hypot(nx, ny, nz) || 1;
        nx /= nl; ny /= nl; nz /= nl;
        const nd = nx * LX + ny * LY + nz * LZ;
        let c = fn ? fn(lx, ly, lz, nx, ny, nz, nd, px, py) : undefined;
        if (c === null) continue;
        if (c === undefined) c = sh(ramp, nd, px, py, dt);
        put(px, py, t, c, part, nk);
      }
    }
  }
  // 3D triangle for sloped roofs, gables, awnings, flags, glass slopes
  function tri(p0, p1, p2, ramp, part = 1, opt = null) {
    const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
    const vx = p2[0] - p0[0], vy = p2[1] - p0[1], vz = p2[2] - p0[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const nl = Math.hypot(nx, ny, nz) || 1;
    nx /= nl; ny /= nl; nz /= nl;
    let dv = nx + ny + nz;
    if (Math.abs(dv) < 1e-5) return;
    if (dv < 0) {
      if (!(opt && opt.two)) return;
      nx = -nx; ny = -ny; nz = -nz; dv = -dv;
    }
    const nd = nx * LX + ny * LY + nz * LZ;
    const fn = opt && opt.fn;
    const nk = opt && opt.nk || 0;
    const dt = opt && opt.dt || 0;
    const s0x = CX + (p0[0] - p0[1]) * S, s0y = CY + (p0[0] + p0[1]) * 0.5 * S - p0[2] * S;
    const s1x = CX + (p1[0] - p1[1]) * S, s1y = CY + (p1[0] + p1[1]) * 0.5 * S - p1[2] * S;
    const s2x = CX + (p2[0] - p2[1]) * S, s2y = CY + (p2[0] + p2[1]) * 0.5 * S - p2[2] * S;
    const mnX = Math.max(2, Math.floor(Math.min(s0x, s1x, s2x)));
    const mxX = Math.min(N - 3, Math.ceil(Math.max(s0x, s1x, s2x)));
    const mnY = Math.max(2, Math.floor(Math.min(s0y, s1y, s2y)));
    const mxY = Math.min(N - 3, Math.ceil(Math.max(s0y, s1y, s2y)));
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
        if (t < zbf[py * N + px]) continue;
        let c = fn ? fn(rx + t, ry + t, t, nx, ny, nz, nd, px, py) : undefined;
        if (c === null) continue;
        if (c === undefined) c = sh(ramp, nd, px, py, dt);
        put(px, py, t, c, part, nk);
      }
    }
  }
  function quad(p0, p1, p2, p3, ramp, part = 1, opt = null) {
    tri(p0, p1, p2, ramp, part, opt);
    tri(p0, p2, p3, ramp, part, opt);
  }
  function dot3(x, y, z, c, r = 0, part = 90, nk = 1, zb = 0.25) {
    const sx = Math.round(CX + (x - y) * S);
    const sy = Math.round(CY + (x + y) * 0.5 * S - z * S);
    const t = z + zb;
    if (r <= 0) put(sx, sy, t, c, part, nk);
    else {
      const r2 = r * r + 0.25;
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy <= r2) put(sx + dx, sy + dy, t, c, part, nk);
      }
    }
  }
  // Thin 3D line/pole/rope/beam
  function line3(x0, y0, z0, x1, y1, z1, c, r = 0, part = 80, nk = 1, zb = 0.15) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * S * 1.4));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      dot3(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, z0 + (z1 - z0) * u, c, r, part, nk, zb);
    }
  }
  // Screen-space flat opaque dot/puff/ring (drawn at forced t depth)
  function puff2(sx, sy, rx, ry, cFill, cRim, tForce = 500, part = 95, nk = 1) {
    const cx0 = Math.round(sx), cy0 = Math.round(sy);
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const d = (dx * dx) / (rx * rx + 0.01) + (dy * dy) / (ry * ry + 0.01);
        if (d > 1.0) continue;
        const c = (cRim && (dx > 0 || dy > 0) && d > 0.45) ? cRim : cFill;
        put(cx0 + dx, cy0 + dy, tForce, c, part, nk);
      }
    }
  }
  function ring2(sx, sy, rx, ry, c, tForce = 500, part = 95, nk = 1, thick = 0.38) {
    const cx0 = Math.round(sx), cy0 = Math.round(sy);
    for (let dy = -Math.ceil(ry) - 1; dy <= Math.ceil(ry) + 1; dy++) {
      for (let dx = -Math.ceil(rx) - 1; dx <= Math.ceil(rx) + 1; dx++) {
        const d = Math.sqrt((dx * dx) / (rx * rx + 0.01) + (dy * dy) / (ry * ry + 0.01));
        if (d >= 1.0 - thick && d <= 1.05) put(cx0 + dx, cy0 + dy, tForce, c, part, nk);
      }
    }
  }
  // 2D crisp spark/diamond
  function star2(sx, sy, c, arm = 1, tForce = 999) {
    const x = Math.round(sx), y = Math.round(sy);
    put(x, y, tForce, c, 99, 1);
    for (let i = 1; i <= arm; i++) {
      put(x - i, y, tForce, c, 99, 1); put(x + i, y, tForce, c, 99, 1);
      put(x, y - i, tForce, c, 99, 1); put(x, y + i, tForce, c, 99, 1);
    }
  }
  // Flush with crisp 1px outer silhouette + optional internal depth-jump crease
  function flush(creaseGap = 3.6, useCrease = true, creaseCol = INK) {
    data.fill(0);
    for (let y = 0; y < N; y++) {
      const row = y * N;
      for (let x = 0; x < N; x++) {
        const i = row + x;
        const c = col[i];
        if (!c) {
          if ((x > 0 && col[i - 1] && noInk[i - 1] !== 2) ||
              (x < N - 1 && col[i + 1] && noInk[i + 1] !== 2) ||
              (y > 0 && col[i - N] && noInk[i - N] !== 2) ||
              (y < N - 1 && col[i + N] && noInk[i + N] !== 2)) {
            data[i] = pal32[INK];
          }
        } else {
          let dc = c;
          if (useCrease && !noInk[i] && pid[i] > 0) {
            const z0 = zbf[i], p0 = pid[i];
            if (x < N - 1 && col[i + 1] && pid[i + 1] !== p0 && !noInk[i + 1] && zbf[i + 1] - z0 > creaseGap) dc = creaseCol;
            else if (x > 0 && col[i - 1] && pid[i - 1] !== p0 && !noInk[i - 1] && zbf[i - 1] - z0 > creaseGap) dc = creaseCol;
            else if (y < N - 1 && col[i + N] && pid[i + N] !== p0 && !noInk[i + N] && zbf[i + N] - z0 > creaseGap) dc = creaseCol;
            else if (y > 0 && col[i - N] && pid[i - N] !== p0 && !noInk[i - N] && zbf[i - N] - z0 > creaseGap) dc = creaseCol;
          }
          data[i] = pal32[dc];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function drawFlag(px, py, z, dir, h, len, phase, cHi, cMid, cDk, poleC = "K", part = 70) {
    line3(px, py, z, px, py, z + h + 1, poleC, 0, part, 1, 0.2);
    for (let u = 0; u <= len; u += 0.65) {
      const f = u / len;
      const wave = Math.sin(phase - f * 4.2) * (0.4 + f * 1.4);
      const drop = f * 1.2 + wave * 0.4;
      const half = Math.max(0.6, (1 - f * 0.65) * 2.4);
      for (let dz = -half; dz <= half; dz += 0.7) {
        const fx = px + dir * u * 0.86;
        const fy = py - dir * u * 0.5 + wave * 0.55;
        const fz = z + h - 1.2 - drop + dz;
        const c = dz > half * 0.35 ? cHi : (dz < -half * 0.4 || wave < -0.5 ? cDk : cMid);
        dot3(fx, fy, fz, c, 0, part + 1, 0, 0.4);
      }
    }
  }


  const rfR = ["n","N","s","S","A"];
  const wdR = ["a","b","c","d"];
  clearBuf();

  box(-19, -13, -2, 19, 15, 2.4, ["g","G","m"], 1, (x, y, z, f) => f === 5 ? "m" : f === 1 ? "g" : "G");
  box(-16.5, -11.0, 2.4, 16.5, 11.0, 20.5, wdR, 4, (x, y, z, f) => {
    if (f === 5) return "b";
    if (f === 3) {
      if (x > -8.0 && x < 5.0 && z < 15.5) return ((Math.floor(x * 1.6) & 1) ? "H" : "Y");
      if (x > 7.5 && x < 14.0 && z > 7.0 && z < 14.2) return ((Math.floor(x * 1.6) & 1) ? "a" : "O");
      return (Math.floor(x * 1.2) & 1) ? "b" : "c";
    }
    return f === 1 ? "a" : "b";
  });
  quad([-19.2, 13.4, 19.6], [19.2, 13.4, 19.6], [19.2, -13.0, 28.0], [-19.2, -13.0, 28.0], rfR, 20, { two: true, fn: (x, y, z) => (Math.floor(x * 0.55) & 1) ? "A" : "S" });
  quad([-19.2, -13.0, 28.0], [19.2, -13.0, 28.0], [19.2, -11.0, 20.5], [-19.2, -11.0, 20.5], wdR, 18, { two: true });
  saveStatic();

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    loadStatic();

    const ph = (t / 48) * Math.PI * 2;
    const sw = Math.sin(ph * 2) * 0.9;
    // Vivid indigo-navy split noren curtain drawn cleanly at foreground depth!
    for (let i = 0; i < 3; i++) {
      const np = pxProj(-6.2 + i * 4.2, 12.2 + sw * 0.4, 13.2);
      puff2(np[0], np[1], 1.7, 3.0, "BL", "bl", 340, 35, 1);
      put(Math.round(np[0]), Math.round(np[1] - 2), 341, "blL", 35, 1);
      put(Math.round(np[0]), Math.round(np[1] - 1), 341, "W", 35, 1);
    }
    const glow = Math.sin(ph * 2) > 0;
    const gp = pxProj(10.6, 11.4, 10.6);
    puff2(gp[0], gp[1], 1.0, 1.5, glow ? "d" : "Y", null, 300, 30, 1);
    const lp = pxProj(11.4 + sw * 0.3, 13.6, 13.8);
    puff2(lp[0], lp[1], 2.0, 2.1, "W", "w", 360, 40, 1);
    put(Math.round(lp[0]), Math.round(lp[1] - 2), 361, "h", 40, 1);
    put(Math.round(lp[0]), Math.round(lp[1] + 2), 361, "h", 40, 1);
    flush(3.4, true, INK);
    return canvas;
  };
})();
return sushi_shop_iso;
},
function(){
const izakaya_pub_iso = (() => {
  // 居酒屋　12fps・48コマ（アイソメトリック）
  const pal = {"K":"#261522","D":"#211417","w":"#1f1c2b","a":"#302c40","b":"#48435e","c":"#655f7d","d":"#8d87a6","n":"#212333","N":"#333a52","s":"#4c5775","S":"#6e7c9c","A":"#a1b0cc","h":"#3b1f23","H":"#5c2f2a","J":"#a35432","r":"#c92a38","R":"#f25750","O":"#f28c28","o":"#ffa834","Y":"#ffca4d","y":"#fff7ba","rp":"#b88644","rpL":"#deb45e"};
  const N = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const NN = N * N;
  const col = new Uint8Array(NN), pid = new Uint8Array(NN), noInk = new Uint8Array(NN);
  const zbf = new Float32Array(NN);
  const sCol = new Uint8Array(NN), sPid = new Uint8Array(NN), sNoInk = new Uint8Array(NN);
  const sZbf = new Float32Array(NN);
  const pKeys = Object.keys(pal);
  const P = {};
  const pal32 = new Uint32Array(pKeys.length + 1);
  for (let i = 0; i < pKeys.length; i++) {
    const k = pKeys[i];
    P[k] = i + 1;
    const h = parseInt(pal[k].slice(1), 16);
    pal32[i + 1] = (0xff000000 | (h >>> 16) | (h & 0xff00) | ((h & 255) << 16)) >>> 0;
  }
  const INK = P.K || 1;
  const LX = -0.44, LY = 0.34, LZ = 0.83;
  let S = 0.87, CX = 40, CY = 54;

  function bay(x, y) { return ((x & 1) * 2 + (y & 1) * 3) & 3; }
  function sh(r, nd, x, y, dt = 0) {
    const l = r.length;
    if (l === 1) return r[0];
    let v = (nd + 0.52) / 1.38;
    if (dt) v += (bay(x, y) - 1.5) * dt;
    return r[v <= 0 ? 0 : v >= 1 ? l - 1 : (v * l) | 0];
  }
  function clearBuf() {
    col.fill(0); pid.fill(0); noInk.fill(0); zbf.fill(-1e9);
  }
  function saveStatic() {
    sCol.set(col); sPid.set(pid); sNoInk.set(noInk); sZbf.set(zbf);
  }
  function loadStatic(dx = 0, dy = 0) {
    if (!dx && !dy) {
      col.set(sCol); pid.set(sPid); noInk.set(sNoInk); zbf.set(sZbf);
      return;
    }
    col.fill(0); pid.fill(0); noInk.fill(0); zbf.fill(-1e9);
    const ix = dx | 0, iy = dy | 0;
    for (let y = 1; y < N - 1; y++) {
      const ty = y + iy;
      if (ty < 1 || ty >= N - 1) continue;
      const sr = y * N, dr = ty * N;
      for (let x = 1; x < N - 1; x++) {
        const c = sCol[sr + x];
        if (!c) continue;
        const tx = x + ix;
        if (tx < 1 || tx >= N - 1) continue;
        const di = dr + tx, si = sr + x;
        col[di] = c; pid[di] = sPid[si]; noInk[di] = sNoInk[si]; zbf[di] = sZbf[si];
      }
    }
  }
  function put(x, y, t, c, part = 1, nk = 0) {
    if (x < 2 || x >= N - 2 || y < 2 || y >= N - 2) return;
    const i = y * N + x;
    if (t < zbf[i]) return;
    const ci = typeof c === "number" ? c : P[c];
    if (!ci) return;
    zbf[i] = t; col[i] = ci; pid[i] = part; noInk[i] = nk;
  }
  function pxProj(x, y, z) {
    return [CX + (x - y) * S, CY + (x + y) * 0.5 * S - z * S];
  }
  function ray(px, py) {
    const u = (px - CX) / S, v = (py - CY) / S;
    return [v + 0.5 * u, v - 0.5 * u];
  }
  function bbOf(x0, y0, z0, x1, y1, z1, pad = 1) {
    let mnX = 1e9, mxX = -1e9, mnY = 1e9, mxY = -1e9;
    for (let a = 0; a < 2; a++) {
      const x = a ? x1 : x0;
      for (let b = 0; b < 2; b++) {
        const y = b ? y1 : y0;
        const sx = CX + (x - y) * S;
        if (sx < mnX) mnX = sx;
        if (sx > mxX) mxX = sx;
        const baseY = CY + (x + y) * 0.5 * S;
        const sy0 = baseY - z0 * S, sy1 = baseY - z1 * S;
        if (sy0 < mnY) mnY = sy0;
        if (sy1 < mnY) mnY = sy1;
        if (sy0 > mxY) mxY = sy0;
        if (sy1 > mxY) mxY = sy1;
      }
    }
    return [
      Math.max(2, Math.floor(mnX - pad)),
      Math.min(N - 3, Math.ceil(mxX + pad)),
      Math.max(2, Math.floor(mnY - pad)),
      Math.min(N - 3, Math.ceil(mxY + pad))
    ];
  }
  // Exact ray-cast axis-aligned box from (x0,y0,z0) to (x1,y1,z1).
  // fn(x, y, z, face, nd, px, py): face 5=top(+Z), 3=left(+Y), 1=right(+X).
  function box(x0, y0, z0, x1, y1, z1, ramp, part = 1, fn = null, nk = 0, bevel = 0) {
    const bb = bbOf(x0, y0, z0, x1, y1, z1, 1);
    const tZ = z1;
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [rx, ry] = ray(px, py);
        // Check 3 visible faces: top(z=z1), left(y=y1), right(x=x1)
        let bestT = zbf[py * N + px], hit = 0, hx = 0, hy = 0, hz = 0;
        const txTop = rx + tZ, tyTop = ry + tZ;
        if (tZ >= bestT && txTop >= x0 && txTop <= x1 && tyTop >= y0 && tyTop <= y1) {
          bestT = tZ; hit = 5; hx = txTop; hy = tyTop; hz = z1;
        }
        const tL = y1 - ry;
        if (tL >= bestT && tL >= z0 && tL <= z1) {
          const lx = rx + tL;
          if (lx >= x0 && lx <= x1) { bestT = tL; hit = 3; hx = lx; hy = y1; hz = tL; }
        }
        const tR = x1 - rx;
        if (tR >= bestT && tR >= z0 && tR <= z1) {
          const ly = ry + tR;
          if (ly >= y0 && ly <= y1) { bestT = tR; hit = 1; hx = x1; hy = ly; hz = tR; }
        }
        if (!hit) continue;
        const nd = hit === 5 ? LZ : hit === 3 ? LY : LX;
        let c = fn ? fn(hx, hy, hz, hit, nd, px, py) : undefined;
        if (c === null) continue;
        if (c === undefined) c = sh(ramp, nd, px, py);
        if (bevel && hit === 5 && (hx > x1 - 0.9 || hy > y1 - 0.9)) c = bevel;
        put(px, py, bestT, c, part, nk);
      }
    }
  }
  // Vertical cylinder / cone / frustum centered at (mx, my), z0..z1, radii r0..r1.
  function cyl(mx, my, z0, z1, r0, r1, ramp, part = 1, opt = null) {
    const h = z1 - z0;
    if (h <= 0.01) return;
    const rm = Math.max(r0, r1);
    const bb = bbOf(mx - rm, my - rm, z0, mx + rm, my + rm, z1, 1);
    const fn = opt && opt.fn;
    const nk = opt && opt.nk || 0;
    const open = opt && opt.open;
    const hol = opt && opt.hol || 0;
    const dt = opt && opt.dt || 0;
    const k = (r1 - r0) / h;
    const rb = r0 - k * z0;
    const A = 2 - k * k;
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [sx, sy] = ray(px, py);
        const ox = sx - mx, oy = sy - my;
        if (!open && r1 > 0.01 && z1 >= zbf[py * N + px]) {
          const cx1 = ox + z1, cy1 = oy + z1;
          const d2 = cx1 * cx1 + cy1 * cy1;
          if (d2 <= r1 * r1 && d2 >= hol * hol) {
            let c = fn ? fn(cx1, cy1, h, 0, 0, 1, LZ, 5, px, py) : undefined;
            if (c !== null) {
              if (c === undefined) c = sh(ramp, LZ, px, py, dt);
              put(px, py, z1, c, part, nk);
            }
          }
        }
        const B = ox + oy - rb * k;
        const C = ox * ox + oy * oy - rb * rb;
        const disc = B * B - A * C;
        if (disc >= 0 && Math.abs(A) > 1e-6) {
          const sq = Math.sqrt(disc);
          const ta = (-B + sq) / A, tb = (-B - sq) / A;
          const hi = ta > tb ? ta : tb, lo = ta > tb ? tb : ta;
          const lim = (open || hol) ? 2 : 1;
          for (let j = 0; j < lim; j++) {
            const t = j ? lo : hi;
            if (t < z0 || t > z1 || t < zbf[py * N + px]) continue;
            const lx = ox + t, ly = oy + t, lz = t - z0;
            const rad = r0 + k * lz;
            if (rad < 0) continue;
            let nx = lx, ny = ly, nz = -k * rad;
            const nl = Math.hypot(nx, ny, nz) || 1;
            nx /= nl; ny /= nl; nz /= nl;
            if (j) { nx = -nx; ny = -ny; nz = -nz; }
            const nd = nx * LX + ny * LY + nz * LZ;
            let c = fn ? fn(lx, ly, lz, nx, ny, nz, nd, j ? 2 : 1, px, py) : undefined;
            if (c === null) continue;
            if (c === undefined) c = sh(ramp, nd, px, py, dt);
            put(px, py, t, c, part, nk);
          }
        }
      }
    }
  }
  // Ellipsoid (domes, smoke puffs, arches, foliage)
  function ell(mx, my, mz, rx, ry, rz, ramp, part = 1, opt = null) {
    const bb = bbOf(mx - rx, my - ry, mz - rz, mx + rx, my + ry, mz + rz, 1);
    const fn = opt && opt.fn;
    const nk = opt && opt.nk || 0;
    const dt = opt && opt.dt || 0;
    const minZ = opt && opt.minZ !== undefined ? opt.minZ : -1e9;
    const ix = 1 / (rx * rx), iy = 1 / (ry * ry), iz = 1 / (rz * rz);
    const A = ix + iy + iz;
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [sx, sy] = ray(px, py);
        const ox = sx - mx, oy = sy - my, oz = -mz;
        const B = ox * ix + oy * iy + oz * iz;
        const C = ox * ox * ix + oy * oy * iy + oz * oz * iz - 1;
        const disc = B * B - A * C;
        if (disc < 0) continue;
        const t = (-B + Math.sqrt(disc)) / A;
        if (t < minZ || t < zbf[py * N + px]) continue;
        const lx = ox + t, ly = oy + t, lz = oz + t;
        let nx = lx * ix, ny = ly * iy, nz = lz * iz;
        const nl = Math.hypot(nx, ny, nz) || 1;
        nx /= nl; ny /= nl; nz /= nl;
        const nd = nx * LX + ny * LY + nz * LZ;
        let c = fn ? fn(lx, ly, lz, nx, ny, nz, nd, px, py) : undefined;
        if (c === null) continue;
        if (c === undefined) c = sh(ramp, nd, px, py, dt);
        put(px, py, t, c, part, nk);
      }
    }
  }
  // 3D triangle for sloped roofs, gables, awnings, flags, glass slopes
  function tri(p0, p1, p2, ramp, part = 1, opt = null) {
    const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
    const vx = p2[0] - p0[0], vy = p2[1] - p0[1], vz = p2[2] - p0[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const nl = Math.hypot(nx, ny, nz) || 1;
    nx /= nl; ny /= nl; nz /= nl;
    let dv = nx + ny + nz;
    if (Math.abs(dv) < 1e-5) return;
    if (dv < 0) {
      if (!(opt && opt.two)) return;
      nx = -nx; ny = -ny; nz = -nz; dv = -dv;
    }
    const nd = nx * LX + ny * LY + nz * LZ;
    const fn = opt && opt.fn;
    const nk = opt && opt.nk || 0;
    const dt = opt && opt.dt || 0;
    const s0x = CX + (p0[0] - p0[1]) * S, s0y = CY + (p0[0] + p0[1]) * 0.5 * S - p0[2] * S;
    const s1x = CX + (p1[0] - p1[1]) * S, s1y = CY + (p1[0] + p1[1]) * 0.5 * S - p1[2] * S;
    const s2x = CX + (p2[0] - p2[1]) * S, s2y = CY + (p2[0] + p2[1]) * 0.5 * S - p2[2] * S;
    const mnX = Math.max(2, Math.floor(Math.min(s0x, s1x, s2x)));
    const mxX = Math.min(N - 3, Math.ceil(Math.max(s0x, s1x, s2x)));
    const mnY = Math.max(2, Math.floor(Math.min(s0y, s1y, s2y)));
    const mxY = Math.min(N - 3, Math.ceil(Math.max(s0y, s1y, s2y)));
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
        if (t < zbf[py * N + px]) continue;
        let c = fn ? fn(rx + t, ry + t, t, nx, ny, nz, nd, px, py) : undefined;
        if (c === null) continue;
        if (c === undefined) c = sh(ramp, nd, px, py, dt);
        put(px, py, t, c, part, nk);
      }
    }
  }
  function quad(p0, p1, p2, p3, ramp, part = 1, opt = null) {
    tri(p0, p1, p2, ramp, part, opt);
    tri(p0, p2, p3, ramp, part, opt);
  }
  function dot3(x, y, z, c, r = 0, part = 90, nk = 1, zb = 0.25) {
    const sx = Math.round(CX + (x - y) * S);
    const sy = Math.round(CY + (x + y) * 0.5 * S - z * S);
    const t = z + zb;
    if (r <= 0) put(sx, sy, t, c, part, nk);
    else {
      const r2 = r * r + 0.25;
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy <= r2) put(sx + dx, sy + dy, t, c, part, nk);
      }
    }
  }
  // Thin 3D line/pole/rope/beam
  function line3(x0, y0, z0, x1, y1, z1, c, r = 0, part = 80, nk = 1, zb = 0.15) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * S * 1.4));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      dot3(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, z0 + (z1 - z0) * u, c, r, part, nk, zb);
    }
  }
  // Screen-space flat opaque dot/puff/ring (drawn at forced t depth)
  function puff2(sx, sy, rx, ry, cFill, cRim, tForce = 500, part = 95, nk = 1) {
    const cx0 = Math.round(sx), cy0 = Math.round(sy);
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const d = (dx * dx) / (rx * rx + 0.01) + (dy * dy) / (ry * ry + 0.01);
        if (d > 1.0) continue;
        const c = (cRim && (dx > 0 || dy > 0) && d > 0.45) ? cRim : cFill;
        put(cx0 + dx, cy0 + dy, tForce, c, part, nk);
      }
    }
  }
  function ring2(sx, sy, rx, ry, c, tForce = 500, part = 95, nk = 1, thick = 0.38) {
    const cx0 = Math.round(sx), cy0 = Math.round(sy);
    for (let dy = -Math.ceil(ry) - 1; dy <= Math.ceil(ry) + 1; dy++) {
      for (let dx = -Math.ceil(rx) - 1; dx <= Math.ceil(rx) + 1; dx++) {
        const d = Math.sqrt((dx * dx) / (rx * rx + 0.01) + (dy * dy) / (ry * ry + 0.01));
        if (d >= 1.0 - thick && d <= 1.05) put(cx0 + dx, cy0 + dy, tForce, c, part, nk);
      }
    }
  }
  // 2D crisp spark/diamond
  function star2(sx, sy, c, arm = 1, tForce = 999) {
    const x = Math.round(sx), y = Math.round(sy);
    put(x, y, tForce, c, 99, 1);
    for (let i = 1; i <= arm; i++) {
      put(x - i, y, tForce, c, 99, 1); put(x + i, y, tForce, c, 99, 1);
      put(x, y - i, tForce, c, 99, 1); put(x, y + i, tForce, c, 99, 1);
    }
  }
  // Flush with crisp 1px outer silhouette + optional internal depth-jump crease
  function flush(creaseGap = 3.6, useCrease = true, creaseCol = INK) {
    data.fill(0);
    for (let y = 0; y < N; y++) {
      const row = y * N;
      for (let x = 0; x < N; x++) {
        const i = row + x;
        const c = col[i];
        if (!c) {
          if ((x > 0 && col[i - 1] && noInk[i - 1] !== 2) ||
              (x < N - 1 && col[i + 1] && noInk[i + 1] !== 2) ||
              (y > 0 && col[i - N] && noInk[i - N] !== 2) ||
              (y < N - 1 && col[i + N] && noInk[i + N] !== 2)) {
            data[i] = pal32[INK];
          }
        } else {
          let dc = c;
          if (useCrease && !noInk[i] && pid[i] > 0) {
            const z0 = zbf[i], p0 = pid[i];
            if (x < N - 1 && col[i + 1] && pid[i + 1] !== p0 && !noInk[i + 1] && zbf[i + 1] - z0 > creaseGap) dc = creaseCol;
            else if (x > 0 && col[i - 1] && pid[i - 1] !== p0 && !noInk[i - 1] && zbf[i - 1] - z0 > creaseGap) dc = creaseCol;
            else if (y < N - 1 && col[i + N] && pid[i + N] !== p0 && !noInk[i + N] && zbf[i + N] - z0 > creaseGap) dc = creaseCol;
            else if (y > 0 && col[i - N] && pid[i - N] !== p0 && !noInk[i - N] && zbf[i - N] - z0 > creaseGap) dc = creaseCol;
          }
          data[i] = pal32[dc];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function drawFlag(px, py, z, dir, h, len, phase, cHi, cMid, cDk, poleC = "K", part = 70) {
    line3(px, py, z, px, py, z + h + 1, poleC, 0, part, 1, 0.2);
    for (let u = 0; u <= len; u += 0.65) {
      const f = u / len;
      const wave = Math.sin(phase - f * 4.2) * (0.4 + f * 1.4);
      const drop = f * 1.2 + wave * 0.4;
      const half = Math.max(0.6, (1 - f * 0.65) * 2.4);
      for (let dz = -half; dz <= half; dz += 0.7) {
        const fx = px + dir * u * 0.86;
        const fy = py - dir * u * 0.5 + wave * 0.55;
        const fz = z + h - 1.2 - drop + dz;
        const c = dz > half * 0.35 ? cHi : (dz < -half * 0.4 || wave < -0.5 ? cDk : cMid);
        dot3(fx, fy, fz, c, 0, part + 1, 0, 0.4);
      }
    }
  }


  const rfR = ["n","N","s","S","A"];
  const wdR = ["w","a","b","c"];
  clearBuf();

  box(-19, -13, -2, 19, 15, 2.4, ["D","a","c"], 1, (x, y, z, f) => f === 5 ? "c" : f === 1 ? "w" : "a");
  box(-16.5, -11.0, 2.4, 16.5, 11.0, 20.5, wdR, 4, (x, y, z, f) => {
    if (f === 5) return "a";
    if (f === 3) {
      if (Math.abs(x) < 5.5 && z < 15.2) return "D";
      return ((Math.floor(x * 1.5) & 1) === 0) ? "w" : "a";
    }
    return f === 1 ? ((Math.floor(y * 1.5) & 1) ? "D" : "w") : "a";
  });
  quad([-19.2, 13.4, 19.6], [19.2, 13.4, 19.6], [19.2, -13.0, 28.0], [-19.2, -13.0, 28.0], rfR, 20, { two: true, fn: (x, y, z) => (Math.floor(x * 0.55) & 1) ? "A" : "S" });
  quad([-19.2, -13.0, 28.0], [19.2, -13.0, 28.0], [19.2, -11.0, 20.5], [-19.2, -11.0, 20.5], wdR, 18, { two: true });
  saveStatic();

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    loadStatic();

    const ph = (t / 48) * Math.PI * 2;
    const sw = Math.sin(ph * 2) * 0.7;
    for (let x = -4.2; x <= 4.2; x += 2.1) {
      const rp = pxProj(x + sw * 0.3, 11.8, 10.6);
      puff2(rp[0], rp[1], 0.6, 2.8, "rpL", "rp", 310, 32, 1);
    }
    const lxs = [-11.5, 0.0, 11.5];
    const active = ((t / 12) | 0) % 3;
    lxs.forEach((lx, i) => {
      const lp = pxProj(lx + sw * 0.3, 13.6, 13.8);
      const hot = i === active;
      puff2(lp[0], lp[1], 2.0, 2.6, hot ? "o" : "R", "r", 360, 40, 1);
      put(Math.round(lp[0]), Math.round(lp[1] - 1), 361, hot ? "y" : "Y", 40, 1);
      put(Math.round(lp[0]), Math.round(lp[1] - 2), 361, "h", 40, 1);
      put(Math.round(lp[0]), Math.round(lp[1] + 2), 361, "h", 40, 1);
    });
    flush(3.4, true, INK);
    return canvas;
  };
})();
return izakaya_pub_iso;
},
function(){
const kura_storehouse_iso = (() => {
  // 土蔵　12fps・48コマ（アイソメトリック）
  const pal = {"K":"#1a1a2e","D":"#18141f","w":"#1f1c2b","a":"#302c40","b":"#48435e","n":"#212333","N":"#333a52","s":"#4c5775","S":"#6e7c9c","A":"#a1b0cc","g":"#444056","G":"#797791","m":"#929db8","M":"#bcc6dc","e":"#dfe6f2","W":"#f7faff","wt":"#ffffff","Y":"#ffca4d","y":"#fff099"};
  const N = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const NN = N * N;
  const col = new Uint8Array(NN), pid = new Uint8Array(NN), noInk = new Uint8Array(NN);
  const zbf = new Float32Array(NN);
  const sCol = new Uint8Array(NN), sPid = new Uint8Array(NN), sNoInk = new Uint8Array(NN);
  const sZbf = new Float32Array(NN);
  const pKeys = Object.keys(pal);
  const P = {};
  const pal32 = new Uint32Array(pKeys.length + 1);
  for (let i = 0; i < pKeys.length; i++) {
    const k = pKeys[i];
    P[k] = i + 1;
    const h = parseInt(pal[k].slice(1), 16);
    pal32[i + 1] = (0xff000000 | (h >>> 16) | (h & 0xff00) | ((h & 255) << 16)) >>> 0;
  }
  const INK = P.K || 1;
  const LX = -0.44, LY = 0.34, LZ = 0.83;
  let S = 0.85, CX = 40, CY = 54;

  function bay(x, y) { return ((x & 1) * 2 + (y & 1) * 3) & 3; }
  function sh(r, nd, x, y, dt = 0) {
    const l = r.length;
    if (l === 1) return r[0];
    let v = (nd + 0.52) / 1.38;
    if (dt) v += (bay(x, y) - 1.5) * dt;
    return r[v <= 0 ? 0 : v >= 1 ? l - 1 : (v * l) | 0];
  }
  function clearBuf() {
    col.fill(0); pid.fill(0); noInk.fill(0); zbf.fill(-1e9);
  }
  function saveStatic() {
    sCol.set(col); sPid.set(pid); sNoInk.set(noInk); sZbf.set(zbf);
  }
  function loadStatic(dx = 0, dy = 0) {
    if (!dx && !dy) {
      col.set(sCol); pid.set(sPid); noInk.set(sNoInk); zbf.set(sZbf);
      return;
    }
    col.fill(0); pid.fill(0); noInk.fill(0); zbf.fill(-1e9);
    const ix = dx | 0, iy = dy | 0;
    for (let y = 1; y < N - 1; y++) {
      const ty = y + iy;
      if (ty < 1 || ty >= N - 1) continue;
      const sr = y * N, dr = ty * N;
      for (let x = 1; x < N - 1; x++) {
        const c = sCol[sr + x];
        if (!c) continue;
        const tx = x + ix;
        if (tx < 1 || tx >= N - 1) continue;
        const di = dr + tx, si = sr + x;
        col[di] = c; pid[di] = sPid[si]; noInk[di] = sNoInk[si]; zbf[di] = sZbf[si];
      }
    }
  }
  function put(x, y, t, c, part = 1, nk = 0) {
    if (x < 2 || x >= N - 2 || y < 2 || y >= N - 2) return;
    const i = y * N + x;
    if (t < zbf[i]) return;
    const ci = typeof c === "number" ? c : P[c];
    if (!ci) return;
    zbf[i] = t; col[i] = ci; pid[i] = part; noInk[i] = nk;
  }
  function pxProj(x, y, z) {
    return [CX + (x - y) * S, CY + (x + y) * 0.5 * S - z * S];
  }
  function ray(px, py) {
    const u = (px - CX) / S, v = (py - CY) / S;
    return [v + 0.5 * u, v - 0.5 * u];
  }
  function bbOf(x0, y0, z0, x1, y1, z1, pad = 1) {
    let mnX = 1e9, mxX = -1e9, mnY = 1e9, mxY = -1e9;
    for (let a = 0; a < 2; a++) {
      const x = a ? x1 : x0;
      for (let b = 0; b < 2; b++) {
        const y = b ? y1 : y0;
        const sx = CX + (x - y) * S;
        if (sx < mnX) mnX = sx;
        if (sx > mxX) mxX = sx;
        const baseY = CY + (x + y) * 0.5 * S;
        const sy0 = baseY - z0 * S, sy1 = baseY - z1 * S;
        if (sy0 < mnY) mnY = sy0;
        if (sy1 < mnY) mnY = sy1;
        if (sy0 > mxY) mxY = sy0;
        if (sy1 > mxY) mxY = sy1;
      }
    }
    return [
      Math.max(2, Math.floor(mnX - pad)),
      Math.min(N - 3, Math.ceil(mxX + pad)),
      Math.max(2, Math.floor(mnY - pad)),
      Math.min(N - 3, Math.ceil(mxY + pad))
    ];
  }
  // Exact ray-cast axis-aligned box from (x0,y0,z0) to (x1,y1,z1).
  // fn(x, y, z, face, nd, px, py): face 5=top(+Z), 3=left(+Y), 1=right(+X).
  function box(x0, y0, z0, x1, y1, z1, ramp, part = 1, fn = null, nk = 0, bevel = 0) {
    const bb = bbOf(x0, y0, z0, x1, y1, z1, 1);
    const tZ = z1;
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [rx, ry] = ray(px, py);
        // Check 3 visible faces: top(z=z1), left(y=y1), right(x=x1)
        let bestT = zbf[py * N + px], hit = 0, hx = 0, hy = 0, hz = 0;
        const txTop = rx + tZ, tyTop = ry + tZ;
        if (tZ >= bestT && txTop >= x0 && txTop <= x1 && tyTop >= y0 && tyTop <= y1) {
          bestT = tZ; hit = 5; hx = txTop; hy = tyTop; hz = z1;
        }
        const tL = y1 - ry;
        if (tL >= bestT && tL >= z0 && tL <= z1) {
          const lx = rx + tL;
          if (lx >= x0 && lx <= x1) { bestT = tL; hit = 3; hx = lx; hy = y1; hz = tL; }
        }
        const tR = x1 - rx;
        if (tR >= bestT && tR >= z0 && tR <= z1) {
          const ly = ry + tR;
          if (ly >= y0 && ly <= y1) { bestT = tR; hit = 1; hx = x1; hy = ly; hz = tR; }
        }
        if (!hit) continue;
        const nd = hit === 5 ? LZ : hit === 3 ? LY : LX;
        let c = fn ? fn(hx, hy, hz, hit, nd, px, py) : undefined;
        if (c === null) continue;
        if (c === undefined) c = sh(ramp, nd, px, py);
        if (bevel && hit === 5 && (hx > x1 - 0.9 || hy > y1 - 0.9)) c = bevel;
        put(px, py, bestT, c, part, nk);
      }
    }
  }
  // Vertical cylinder / cone / frustum centered at (mx, my), z0..z1, radii r0..r1.
  function cyl(mx, my, z0, z1, r0, r1, ramp, part = 1, opt = null) {
    const h = z1 - z0;
    if (h <= 0.01) return;
    const rm = Math.max(r0, r1);
    const bb = bbOf(mx - rm, my - rm, z0, mx + rm, my + rm, z1, 1);
    const fn = opt && opt.fn;
    const nk = opt && opt.nk || 0;
    const open = opt && opt.open;
    const hol = opt && opt.hol || 0;
    const dt = opt && opt.dt || 0;
    const k = (r1 - r0) / h;
    const rb = r0 - k * z0;
    const A = 2 - k * k;
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [sx, sy] = ray(px, py);
        const ox = sx - mx, oy = sy - my;
        if (!open && r1 > 0.01 && z1 >= zbf[py * N + px]) {
          const cx1 = ox + z1, cy1 = oy + z1;
          const d2 = cx1 * cx1 + cy1 * cy1;
          if (d2 <= r1 * r1 && d2 >= hol * hol) {
            let c = fn ? fn(cx1, cy1, h, 0, 0, 1, LZ, 5, px, py) : undefined;
            if (c !== null) {
              if (c === undefined) c = sh(ramp, LZ, px, py, dt);
              put(px, py, z1, c, part, nk);
            }
          }
        }
        const B = ox + oy - rb * k;
        const C = ox * ox + oy * oy - rb * rb;
        const disc = B * B - A * C;
        if (disc >= 0 && Math.abs(A) > 1e-6) {
          const sq = Math.sqrt(disc);
          const ta = (-B + sq) / A, tb = (-B - sq) / A;
          const hi = ta > tb ? ta : tb, lo = ta > tb ? tb : ta;
          const lim = (open || hol) ? 2 : 1;
          for (let j = 0; j < lim; j++) {
            const t = j ? lo : hi;
            if (t < z0 || t > z1 || t < zbf[py * N + px]) continue;
            const lx = ox + t, ly = oy + t, lz = t - z0;
            const rad = r0 + k * lz;
            if (rad < 0) continue;
            let nx = lx, ny = ly, nz = -k * rad;
            const nl = Math.hypot(nx, ny, nz) || 1;
            nx /= nl; ny /= nl; nz /= nl;
            if (j) { nx = -nx; ny = -ny; nz = -nz; }
            const nd = nx * LX + ny * LY + nz * LZ;
            let c = fn ? fn(lx, ly, lz, nx, ny, nz, nd, j ? 2 : 1, px, py) : undefined;
            if (c === null) continue;
            if (c === undefined) c = sh(ramp, nd, px, py, dt);
            put(px, py, t, c, part, nk);
          }
        }
      }
    }
  }
  // Ellipsoid (domes, smoke puffs, arches, foliage)
  function ell(mx, my, mz, rx, ry, rz, ramp, part = 1, opt = null) {
    const bb = bbOf(mx - rx, my - ry, mz - rz, mx + rx, my + ry, mz + rz, 1);
    const fn = opt && opt.fn;
    const nk = opt && opt.nk || 0;
    const dt = opt && opt.dt || 0;
    const minZ = opt && opt.minZ !== undefined ? opt.minZ : -1e9;
    const ix = 1 / (rx * rx), iy = 1 / (ry * ry), iz = 1 / (rz * rz);
    const A = ix + iy + iz;
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [sx, sy] = ray(px, py);
        const ox = sx - mx, oy = sy - my, oz = -mz;
        const B = ox * ix + oy * iy + oz * iz;
        const C = ox * ox * ix + oy * oy * iy + oz * oz * iz - 1;
        const disc = B * B - A * C;
        if (disc < 0) continue;
        const t = (-B + Math.sqrt(disc)) / A;
        if (t < minZ || t < zbf[py * N + px]) continue;
        const lx = ox + t, ly = oy + t, lz = oz + t;
        let nx = lx * ix, ny = ly * iy, nz = lz * iz;
        const nl = Math.hypot(nx, ny, nz) || 1;
        nx /= nl; ny /= nl; nz /= nl;
        const nd = nx * LX + ny * LY + nz * LZ;
        let c = fn ? fn(lx, ly, lz, nx, ny, nz, nd, px, py) : undefined;
        if (c === null) continue;
        if (c === undefined) c = sh(ramp, nd, px, py, dt);
        put(px, py, t, c, part, nk);
      }
    }
  }
  // 3D triangle for sloped roofs, gables, awnings, flags, glass slopes
  function tri(p0, p1, p2, ramp, part = 1, opt = null) {
    const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
    const vx = p2[0] - p0[0], vy = p2[1] - p0[1], vz = p2[2] - p0[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const nl = Math.hypot(nx, ny, nz) || 1;
    nx /= nl; ny /= nl; nz /= nl;
    let dv = nx + ny + nz;
    if (Math.abs(dv) < 1e-5) return;
    if (dv < 0) {
      if (!(opt && opt.two)) return;
      nx = -nx; ny = -ny; nz = -nz; dv = -dv;
    }
    const nd = nx * LX + ny * LY + nz * LZ;
    const fn = opt && opt.fn;
    const nk = opt && opt.nk || 0;
    const dt = opt && opt.dt || 0;
    const s0x = CX + (p0[0] - p0[1]) * S, s0y = CY + (p0[0] + p0[1]) * 0.5 * S - p0[2] * S;
    const s1x = CX + (p1[0] - p1[1]) * S, s1y = CY + (p1[0] + p1[1]) * 0.5 * S - p1[2] * S;
    const s2x = CX + (p2[0] - p2[1]) * S, s2y = CY + (p2[0] + p2[1]) * 0.5 * S - p2[2] * S;
    const mnX = Math.max(2, Math.floor(Math.min(s0x, s1x, s2x)));
    const mxX = Math.min(N - 3, Math.ceil(Math.max(s0x, s1x, s2x)));
    const mnY = Math.max(2, Math.floor(Math.min(s0y, s1y, s2y)));
    const mxY = Math.min(N - 3, Math.ceil(Math.max(s0y, s1y, s2y)));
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
        if (t < zbf[py * N + px]) continue;
        let c = fn ? fn(rx + t, ry + t, t, nx, ny, nz, nd, px, py) : undefined;
        if (c === null) continue;
        if (c === undefined) c = sh(ramp, nd, px, py, dt);
        put(px, py, t, c, part, nk);
      }
    }
  }
  function quad(p0, p1, p2, p3, ramp, part = 1, opt = null) {
    tri(p0, p1, p2, ramp, part, opt);
    tri(p0, p2, p3, ramp, part, opt);
  }
  function dot3(x, y, z, c, r = 0, part = 90, nk = 1, zb = 0.25) {
    const sx = Math.round(CX + (x - y) * S);
    const sy = Math.round(CY + (x + y) * 0.5 * S - z * S);
    const t = z + zb;
    if (r <= 0) put(sx, sy, t, c, part, nk);
    else {
      const r2 = r * r + 0.25;
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy <= r2) put(sx + dx, sy + dy, t, c, part, nk);
      }
    }
  }
  // Thin 3D line/pole/rope/beam
  function line3(x0, y0, z0, x1, y1, z1, c, r = 0, part = 80, nk = 1, zb = 0.15) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * S * 1.4));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      dot3(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, z0 + (z1 - z0) * u, c, r, part, nk, zb);
    }
  }
  // Screen-space flat opaque dot/puff/ring (drawn at forced t depth)
  function puff2(sx, sy, rx, ry, cFill, cRim, tForce = 500, part = 95, nk = 1) {
    const cx0 = Math.round(sx), cy0 = Math.round(sy);
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const d = (dx * dx) / (rx * rx + 0.01) + (dy * dy) / (ry * ry + 0.01);
        if (d > 1.0) continue;
        const c = (cRim && (dx > 0 || dy > 0) && d > 0.45) ? cRim : cFill;
        put(cx0 + dx, cy0 + dy, tForce, c, part, nk);
      }
    }
  }
  function ring2(sx, sy, rx, ry, c, tForce = 500, part = 95, nk = 1, thick = 0.38) {
    const cx0 = Math.round(sx), cy0 = Math.round(sy);
    for (let dy = -Math.ceil(ry) - 1; dy <= Math.ceil(ry) + 1; dy++) {
      for (let dx = -Math.ceil(rx) - 1; dx <= Math.ceil(rx) + 1; dx++) {
        const d = Math.sqrt((dx * dx) / (rx * rx + 0.01) + (dy * dy) / (ry * ry + 0.01));
        if (d >= 1.0 - thick && d <= 1.05) put(cx0 + dx, cy0 + dy, tForce, c, part, nk);
      }
    }
  }
  // 2D crisp spark/diamond
  function star2(sx, sy, c, arm = 1, tForce = 999) {
    const x = Math.round(sx), y = Math.round(sy);
    put(x, y, tForce, c, 99, 1);
    for (let i = 1; i <= arm; i++) {
      put(x - i, y, tForce, c, 99, 1); put(x + i, y, tForce, c, 99, 1);
      put(x, y - i, tForce, c, 99, 1); put(x, y + i, tForce, c, 99, 1);
    }
  }
  // Flush with crisp 1px outer silhouette + optional internal depth-jump crease
  function flush(creaseGap = 3.6, useCrease = true, creaseCol = INK) {
    data.fill(0);
    for (let y = 0; y < N; y++) {
      const row = y * N;
      for (let x = 0; x < N; x++) {
        const i = row + x;
        const c = col[i];
        if (!c) {
          if ((x > 0 && col[i - 1] && noInk[i - 1] !== 2) ||
              (x < N - 1 && col[i + 1] && noInk[i + 1] !== 2) ||
              (y > 0 && col[i - N] && noInk[i - N] !== 2) ||
              (y < N - 1 && col[i + N] && noInk[i + N] !== 2)) {
            data[i] = pal32[INK];
          }
        } else {
          let dc = c;
          if (useCrease && !noInk[i] && pid[i] > 0) {
            const z0 = zbf[i], p0 = pid[i];
            if (x < N - 1 && col[i + 1] && pid[i + 1] !== p0 && !noInk[i + 1] && zbf[i + 1] - z0 > creaseGap) dc = creaseCol;
            else if (x > 0 && col[i - 1] && pid[i - 1] !== p0 && !noInk[i - 1] && zbf[i - 1] - z0 > creaseGap) dc = creaseCol;
            else if (y < N - 1 && col[i + N] && pid[i + N] !== p0 && !noInk[i + N] && zbf[i + N] - z0 > creaseGap) dc = creaseCol;
            else if (y > 0 && col[i - N] && pid[i - N] !== p0 && !noInk[i - N] && zbf[i - N] - z0 > creaseGap) dc = creaseCol;
          }
          data[i] = pal32[dc];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function drawFlag(px, py, z, dir, h, len, phase, cHi, cMid, cDk, poleC = "K", part = 70) {
    line3(px, py, z, px, py, z + h + 1, poleC, 0, part, 1, 0.2);
    for (let u = 0; u <= len; u += 0.65) {
      const f = u / len;
      const wave = Math.sin(phase - f * 4.2) * (0.4 + f * 1.4);
      const drop = f * 1.2 + wave * 0.4;
      const half = Math.max(0.6, (1 - f * 0.65) * 2.4);
      for (let dz = -half; dz <= half; dz += 0.7) {
        const fx = px + dir * u * 0.86;
        const fy = py - dir * u * 0.5 + wave * 0.55;
        const fz = z + h - 1.2 - drop + dz;
        const c = dz > half * 0.35 ? cHi : (dz < -half * 0.4 || wave < -0.5 ? cDk : cMid);
        dot3(fx, fy, fz, c, 0, part + 1, 0, 0.4);
      }
    }
  }


  const rfR = ["n","N","s","S","A"];
  function namako(u, z, dk) {
    const diagA = Math.abs(((u + z + 40) % 4.6) - 2.3);
    const diagB = Math.abs(((u - z + 40) % 4.6) - 2.3);
    if (diagA < 0.65 || diagB < 0.65) return dk ? "M" : "W";
    return dk ? "D" : "w";
  }
  clearBuf();

  box(-18, -14, -2, 18, 14, 3.0, ["g","G","m"], 1, (x, y, z, f) => f === 5 ? "e" : f === 1 ? "g" : "G");
  box(-15.5, -11.5, 3.0, 15.5, 11.5, 25.0, ["M","e","W"], 4, (x, y, z, f) => {
    if (f === 5) return "e";
    const dk = f === 1;
    const u = dk ? y : x;
    if (f === 3 && Math.abs(x) < 5.2 && z < 16.2) {
      if (Math.abs(x) > 4.2 || z > 15.2) return "w";
      if (Math.abs(x) < 0.45) return "Y";
      return "a";
    }
    if (f === 3 && Math.abs(x - 8.5) < 3.0 && z > 17.5 && z < 22.8) return "D";
    if (z < 11.5) return namako(u, z, dk);
    return dk ? "M" : "W";
  });
  tri([15.5, -11.5, 25.0], [15.5, 11.5, 25.0], [15.5, 0, 39.5], ["M","e"], 6, { two: true, fn: () => "M" });
  tri([-15.5, 11.5, 25.0], [-15.5, -11.5, 25.0], [-15.5, 0, 39.5], ["M","e"], 6, { two: true });
  quad([-19.0, 15.0, 23.0], [19.0, 15.0, 23.0], [19.0, 0, 40.2], [-19.0, 0, 40.2], rfR, 20, { two: true, fn: (x, y, z) => (Math.floor(x * 0.55) & 1) ? "A" : "S" });
  quad([-19.0, 0, 40.2], [19.0, 0, 40.2], [19.0, -15.0, 23.0], [-19.0, -15.0, 23.0], rfR, 21, { two: true });
  saveStatic();

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    loadStatic();

    const ph = (t / 48) * Math.PI * 2;
    const open = 0.2 + 0.8 * (0.5 + 0.5 * Math.sin(ph));
    for (let dx = 0; dx <= 2.6; dx += 0.6) {
      for (let z = 17.8; z <= 22.5; z += 0.7) {
        dot3(5.8 + dx * Math.cos(open * 1.1), 11.7 + dx * Math.sin(open * 1.1), z, z > 21.8 ? "b" : "w", 0, 35, 1, 0.5);
      }
    }
    const gx = -19.0 + (t / 48) * 38.0;
    line3(-19.5, 0, 40.5, 19.5, 0, 40.5, "A", 1, 22, 0, 0.35);
    const gp = pxProj(gx, 0, 40.8);
    star2(gp[0], gp[1], "wt", (t & 2) ? 2 : 1, 420);
    flush(3.4, true, INK);
    return canvas;
  };
})();
return kura_storehouse_iso;
},
function(){
const water_shrine_iso = (() => {
  // 水上の社　12fps・48コマ（アイソメトリック）
  const pal = {"K":"#261522","w1":"#16385e","w2":"#1e5b8f","w3":"#2d8ac4","w4":"#63c0eb","C":"#c4f0ff","wt":"#ffffff","n":"#212333","N":"#333a52","s":"#4c5775","S":"#6e7c9c","A":"#a1b0cc","v":"#4f1622","R":"#c9332e","P":"#ed5b3e","m":"#929db8","M":"#bcc6dc","e":"#dfe6f2","W":"#f7faff","Y":"#ffc844","y":"#fff099","g":"#deb45e"};
  const N = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const NN = N * N;
  const col = new Uint8Array(NN), pid = new Uint8Array(NN), noInk = new Uint8Array(NN);
  const zbf = new Float32Array(NN);
  const sCol = new Uint8Array(NN), sPid = new Uint8Array(NN), sNoInk = new Uint8Array(NN);
  const sZbf = new Float32Array(NN);
  const pKeys = Object.keys(pal);
  const P = {};
  const pal32 = new Uint32Array(pKeys.length + 1);
  for (let i = 0; i < pKeys.length; i++) {
    const k = pKeys[i];
    P[k] = i + 1;
    const h = parseInt(pal[k].slice(1), 16);
    pal32[i + 1] = (0xff000000 | (h >>> 16) | (h & 0xff00) | ((h & 255) << 16)) >>> 0;
  }
  const INK = P.K || 1;
  const LX = -0.44, LY = 0.34, LZ = 0.83;
  let S = 0.9, CX = 41, CY = 53;

  function bay(x, y) { return ((x & 1) * 2 + (y & 1) * 3) & 3; }
  function sh(r, nd, x, y, dt = 0) {
    const l = r.length;
    if (l === 1) return r[0];
    let v = (nd + 0.52) / 1.38;
    if (dt) v += (bay(x, y) - 1.5) * dt;
    return r[v <= 0 ? 0 : v >= 1 ? l - 1 : (v * l) | 0];
  }
  function clearBuf() {
    col.fill(0); pid.fill(0); noInk.fill(0); zbf.fill(-1e9);
  }
  function saveStatic() {
    sCol.set(col); sPid.set(pid); sNoInk.set(noInk); sZbf.set(zbf);
  }
  function loadStatic(dx = 0, dy = 0) {
    if (!dx && !dy) {
      col.set(sCol); pid.set(sPid); noInk.set(sNoInk); zbf.set(sZbf);
      return;
    }
    col.fill(0); pid.fill(0); noInk.fill(0); zbf.fill(-1e9);
    const ix = dx | 0, iy = dy | 0;
    for (let y = 1; y < N - 1; y++) {
      const ty = y + iy;
      if (ty < 1 || ty >= N - 1) continue;
      const sr = y * N, dr = ty * N;
      for (let x = 1; x < N - 1; x++) {
        const c = sCol[sr + x];
        if (!c) continue;
        const tx = x + ix;
        if (tx < 1 || tx >= N - 1) continue;
        const di = dr + tx, si = sr + x;
        col[di] = c; pid[di] = sPid[si]; noInk[di] = sNoInk[si]; zbf[di] = sZbf[si];
      }
    }
  }
  function put(x, y, t, c, part = 1, nk = 0) {
    if (x < 2 || x >= N - 2 || y < 2 || y >= N - 2) return;
    const i = y * N + x;
    if (t < zbf[i]) return;
    const ci = typeof c === "number" ? c : P[c];
    if (!ci) return;
    zbf[i] = t; col[i] = ci; pid[i] = part; noInk[i] = nk;
  }
  function pxProj(x, y, z) {
    return [CX + (x - y) * S, CY + (x + y) * 0.5 * S - z * S];
  }
  function ray(px, py) {
    const u = (px - CX) / S, v = (py - CY) / S;
    return [v + 0.5 * u, v - 0.5 * u];
  }
  function bbOf(x0, y0, z0, x1, y1, z1, pad = 1) {
    let mnX = 1e9, mxX = -1e9, mnY = 1e9, mxY = -1e9;
    for (let a = 0; a < 2; a++) {
      const x = a ? x1 : x0;
      for (let b = 0; b < 2; b++) {
        const y = b ? y1 : y0;
        const sx = CX + (x - y) * S;
        if (sx < mnX) mnX = sx;
        if (sx > mxX) mxX = sx;
        const baseY = CY + (x + y) * 0.5 * S;
        const sy0 = baseY - z0 * S, sy1 = baseY - z1 * S;
        if (sy0 < mnY) mnY = sy0;
        if (sy1 < mnY) mnY = sy1;
        if (sy0 > mxY) mxY = sy0;
        if (sy1 > mxY) mxY = sy1;
      }
    }
    return [
      Math.max(2, Math.floor(mnX - pad)),
      Math.min(N - 3, Math.ceil(mxX + pad)),
      Math.max(2, Math.floor(mnY - pad)),
      Math.min(N - 3, Math.ceil(mxY + pad))
    ];
  }
  // Exact ray-cast axis-aligned box from (x0,y0,z0) to (x1,y1,z1).
  // fn(x, y, z, face, nd, px, py): face 5=top(+Z), 3=left(+Y), 1=right(+X).
  function box(x0, y0, z0, x1, y1, z1, ramp, part = 1, fn = null, nk = 0, bevel = 0) {
    const bb = bbOf(x0, y0, z0, x1, y1, z1, 1);
    const tZ = z1;
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [rx, ry] = ray(px, py);
        // Check 3 visible faces: top(z=z1), left(y=y1), right(x=x1)
        let bestT = zbf[py * N + px], hit = 0, hx = 0, hy = 0, hz = 0;
        const txTop = rx + tZ, tyTop = ry + tZ;
        if (tZ >= bestT && txTop >= x0 && txTop <= x1 && tyTop >= y0 && tyTop <= y1) {
          bestT = tZ; hit = 5; hx = txTop; hy = tyTop; hz = z1;
        }
        const tL = y1 - ry;
        if (tL >= bestT && tL >= z0 && tL <= z1) {
          const lx = rx + tL;
          if (lx >= x0 && lx <= x1) { bestT = tL; hit = 3; hx = lx; hy = y1; hz = tL; }
        }
        const tR = x1 - rx;
        if (tR >= bestT && tR >= z0 && tR <= z1) {
          const ly = ry + tR;
          if (ly >= y0 && ly <= y1) { bestT = tR; hit = 1; hx = x1; hy = ly; hz = tR; }
        }
        if (!hit) continue;
        const nd = hit === 5 ? LZ : hit === 3 ? LY : LX;
        let c = fn ? fn(hx, hy, hz, hit, nd, px, py) : undefined;
        if (c === null) continue;
        if (c === undefined) c = sh(ramp, nd, px, py);
        if (bevel && hit === 5 && (hx > x1 - 0.9 || hy > y1 - 0.9)) c = bevel;
        put(px, py, bestT, c, part, nk);
      }
    }
  }
  // Vertical cylinder / cone / frustum centered at (mx, my), z0..z1, radii r0..r1.
  function cyl(mx, my, z0, z1, r0, r1, ramp, part = 1, opt = null) {
    const h = z1 - z0;
    if (h <= 0.01) return;
    const rm = Math.max(r0, r1);
    const bb = bbOf(mx - rm, my - rm, z0, mx + rm, my + rm, z1, 1);
    const fn = opt && opt.fn;
    const nk = opt && opt.nk || 0;
    const open = opt && opt.open;
    const hol = opt && opt.hol || 0;
    const dt = opt && opt.dt || 0;
    const k = (r1 - r0) / h;
    const rb = r0 - k * z0;
    const A = 2 - k * k;
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [sx, sy] = ray(px, py);
        const ox = sx - mx, oy = sy - my;
        if (!open && r1 > 0.01 && z1 >= zbf[py * N + px]) {
          const cx1 = ox + z1, cy1 = oy + z1;
          const d2 = cx1 * cx1 + cy1 * cy1;
          if (d2 <= r1 * r1 && d2 >= hol * hol) {
            let c = fn ? fn(cx1, cy1, h, 0, 0, 1, LZ, 5, px, py) : undefined;
            if (c !== null) {
              if (c === undefined) c = sh(ramp, LZ, px, py, dt);
              put(px, py, z1, c, part, nk);
            }
          }
        }
        const B = ox + oy - rb * k;
        const C = ox * ox + oy * oy - rb * rb;
        const disc = B * B - A * C;
        if (disc >= 0 && Math.abs(A) > 1e-6) {
          const sq = Math.sqrt(disc);
          const ta = (-B + sq) / A, tb = (-B - sq) / A;
          const hi = ta > tb ? ta : tb, lo = ta > tb ? tb : ta;
          const lim = (open || hol) ? 2 : 1;
          for (let j = 0; j < lim; j++) {
            const t = j ? lo : hi;
            if (t < z0 || t > z1 || t < zbf[py * N + px]) continue;
            const lx = ox + t, ly = oy + t, lz = t - z0;
            const rad = r0 + k * lz;
            if (rad < 0) continue;
            let nx = lx, ny = ly, nz = -k * rad;
            const nl = Math.hypot(nx, ny, nz) || 1;
            nx /= nl; ny /= nl; nz /= nl;
            if (j) { nx = -nx; ny = -ny; nz = -nz; }
            const nd = nx * LX + ny * LY + nz * LZ;
            let c = fn ? fn(lx, ly, lz, nx, ny, nz, nd, j ? 2 : 1, px, py) : undefined;
            if (c === null) continue;
            if (c === undefined) c = sh(ramp, nd, px, py, dt);
            put(px, py, t, c, part, nk);
          }
        }
      }
    }
  }
  // Ellipsoid (domes, smoke puffs, arches, foliage)
  function ell(mx, my, mz, rx, ry, rz, ramp, part = 1, opt = null) {
    const bb = bbOf(mx - rx, my - ry, mz - rz, mx + rx, my + ry, mz + rz, 1);
    const fn = opt && opt.fn;
    const nk = opt && opt.nk || 0;
    const dt = opt && opt.dt || 0;
    const minZ = opt && opt.minZ !== undefined ? opt.minZ : -1e9;
    const ix = 1 / (rx * rx), iy = 1 / (ry * ry), iz = 1 / (rz * rz);
    const A = ix + iy + iz;
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [sx, sy] = ray(px, py);
        const ox = sx - mx, oy = sy - my, oz = -mz;
        const B = ox * ix + oy * iy + oz * iz;
        const C = ox * ox * ix + oy * oy * iy + oz * oz * iz - 1;
        const disc = B * B - A * C;
        if (disc < 0) continue;
        const t = (-B + Math.sqrt(disc)) / A;
        if (t < minZ || t < zbf[py * N + px]) continue;
        const lx = ox + t, ly = oy + t, lz = oz + t;
        let nx = lx * ix, ny = ly * iy, nz = lz * iz;
        const nl = Math.hypot(nx, ny, nz) || 1;
        nx /= nl; ny /= nl; nz /= nl;
        const nd = nx * LX + ny * LY + nz * LZ;
        let c = fn ? fn(lx, ly, lz, nx, ny, nz, nd, px, py) : undefined;
        if (c === null) continue;
        if (c === undefined) c = sh(ramp, nd, px, py, dt);
        put(px, py, t, c, part, nk);
      }
    }
  }
  // 3D triangle for sloped roofs, gables, awnings, flags, glass slopes
  function tri(p0, p1, p2, ramp, part = 1, opt = null) {
    const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
    const vx = p2[0] - p0[0], vy = p2[1] - p0[1], vz = p2[2] - p0[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const nl = Math.hypot(nx, ny, nz) || 1;
    nx /= nl; ny /= nl; nz /= nl;
    let dv = nx + ny + nz;
    if (Math.abs(dv) < 1e-5) return;
    if (dv < 0) {
      if (!(opt && opt.two)) return;
      nx = -nx; ny = -ny; nz = -nz; dv = -dv;
    }
    const nd = nx * LX + ny * LY + nz * LZ;
    const fn = opt && opt.fn;
    const nk = opt && opt.nk || 0;
    const dt = opt && opt.dt || 0;
    const s0x = CX + (p0[0] - p0[1]) * S, s0y = CY + (p0[0] + p0[1]) * 0.5 * S - p0[2] * S;
    const s1x = CX + (p1[0] - p1[1]) * S, s1y = CY + (p1[0] + p1[1]) * 0.5 * S - p1[2] * S;
    const s2x = CX + (p2[0] - p2[1]) * S, s2y = CY + (p2[0] + p2[1]) * 0.5 * S - p2[2] * S;
    const mnX = Math.max(2, Math.floor(Math.min(s0x, s1x, s2x)));
    const mxX = Math.min(N - 3, Math.ceil(Math.max(s0x, s1x, s2x)));
    const mnY = Math.max(2, Math.floor(Math.min(s0y, s1y, s2y)));
    const mxY = Math.min(N - 3, Math.ceil(Math.max(s0y, s1y, s2y)));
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
        if (t < zbf[py * N + px]) continue;
        let c = fn ? fn(rx + t, ry + t, t, nx, ny, nz, nd, px, py) : undefined;
        if (c === null) continue;
        if (c === undefined) c = sh(ramp, nd, px, py, dt);
        put(px, py, t, c, part, nk);
      }
    }
  }
  function quad(p0, p1, p2, p3, ramp, part = 1, opt = null) {
    tri(p0, p1, p2, ramp, part, opt);
    tri(p0, p2, p3, ramp, part, opt);
  }
  function dot3(x, y, z, c, r = 0, part = 90, nk = 1, zb = 0.25) {
    const sx = Math.round(CX + (x - y) * S);
    const sy = Math.round(CY + (x + y) * 0.5 * S - z * S);
    const t = z + zb;
    if (r <= 0) put(sx, sy, t, c, part, nk);
    else {
      const r2 = r * r + 0.25;
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy <= r2) put(sx + dx, sy + dy, t, c, part, nk);
      }
    }
  }
  // Thin 3D line/pole/rope/beam
  function line3(x0, y0, z0, x1, y1, z1, c, r = 0, part = 80, nk = 1, zb = 0.15) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * S * 1.4));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      dot3(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, z0 + (z1 - z0) * u, c, r, part, nk, zb);
    }
  }
  // Screen-space flat opaque dot/puff/ring (drawn at forced t depth)
  function puff2(sx, sy, rx, ry, cFill, cRim, tForce = 500, part = 95, nk = 1) {
    const cx0 = Math.round(sx), cy0 = Math.round(sy);
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const d = (dx * dx) / (rx * rx + 0.01) + (dy * dy) / (ry * ry + 0.01);
        if (d > 1.0) continue;
        const c = (cRim && (dx > 0 || dy > 0) && d > 0.45) ? cRim : cFill;
        put(cx0 + dx, cy0 + dy, tForce, c, part, nk);
      }
    }
  }
  function ring2(sx, sy, rx, ry, c, tForce = 500, part = 95, nk = 1, thick = 0.38) {
    const cx0 = Math.round(sx), cy0 = Math.round(sy);
    for (let dy = -Math.ceil(ry) - 1; dy <= Math.ceil(ry) + 1; dy++) {
      for (let dx = -Math.ceil(rx) - 1; dx <= Math.ceil(rx) + 1; dx++) {
        const d = Math.sqrt((dx * dx) / (rx * rx + 0.01) + (dy * dy) / (ry * ry + 0.01));
        if (d >= 1.0 - thick && d <= 1.05) put(cx0 + dx, cy0 + dy, tForce, c, part, nk);
      }
    }
  }
  // 2D crisp spark/diamond
  function star2(sx, sy, c, arm = 1, tForce = 999) {
    const x = Math.round(sx), y = Math.round(sy);
    put(x, y, tForce, c, 99, 1);
    for (let i = 1; i <= arm; i++) {
      put(x - i, y, tForce, c, 99, 1); put(x + i, y, tForce, c, 99, 1);
      put(x, y - i, tForce, c, 99, 1); put(x, y + i, tForce, c, 99, 1);
    }
  }
  // Flush with crisp 1px outer silhouette + optional internal depth-jump crease
  function flush(creaseGap = 3.6, useCrease = true, creaseCol = INK) {
    data.fill(0);
    for (let y = 0; y < N; y++) {
      const row = y * N;
      for (let x = 0; x < N; x++) {
        const i = row + x;
        const c = col[i];
        if (!c) {
          if ((x > 0 && col[i - 1] && noInk[i - 1] !== 2) ||
              (x < N - 1 && col[i + 1] && noInk[i + 1] !== 2) ||
              (y > 0 && col[i - N] && noInk[i - N] !== 2) ||
              (y < N - 1 && col[i + N] && noInk[i + N] !== 2)) {
            data[i] = pal32[INK];
          }
        } else {
          let dc = c;
          if (useCrease && !noInk[i] && pid[i] > 0) {
            const z0 = zbf[i], p0 = pid[i];
            if (x < N - 1 && col[i + 1] && pid[i + 1] !== p0 && !noInk[i + 1] && zbf[i + 1] - z0 > creaseGap) dc = creaseCol;
            else if (x > 0 && col[i - 1] && pid[i - 1] !== p0 && !noInk[i - 1] && zbf[i - 1] - z0 > creaseGap) dc = creaseCol;
            else if (y < N - 1 && col[i + N] && pid[i + N] !== p0 && !noInk[i + N] && zbf[i + N] - z0 > creaseGap) dc = creaseCol;
            else if (y > 0 && col[i - N] && pid[i - N] !== p0 && !noInk[i - N] && zbf[i - N] - z0 > creaseGap) dc = creaseCol;
          }
          data[i] = pal32[dc];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function drawFlag(px, py, z, dir, h, len, phase, cHi, cMid, cDk, poleC = "K", part = 70) {
    line3(px, py, z, px, py, z + h + 1, poleC, 0, part, 1, 0.2);
    for (let u = 0; u <= len; u += 0.65) {
      const f = u / len;
      const wave = Math.sin(phase - f * 4.2) * (0.4 + f * 1.4);
      const drop = f * 1.2 + wave * 0.4;
      const half = Math.max(0.6, (1 - f * 0.65) * 2.4);
      for (let dz = -half; dz <= half; dz += 0.7) {
        const fx = px + dir * u * 0.86;
        const fy = py - dir * u * 0.5 + wave * 0.55;
        const fz = z + h - 1.2 - drop + dz;
        const c = dz > half * 0.35 ? cHi : (dz < -half * 0.4 || wave < -0.5 ? cDk : cMid);
        dot3(fx, fy, fz, c, 0, part + 1, 0, 0.4);
      }
    }
  }


  const rfR = ["n","N","s","S","A"];
  const rdR = ["v","R","P"];
  clearBuf();

  cyl(0, 0, -2, 1.5, 25.0, 25.0, ["w1","w2","w3","w4"], 1, { fn: (x, y, z, nx, ny, nz, nd, f) => f === 5 ? (Math.hypot(x, y) < 15 ? "w3" : "w2") : "w1" });
  for (const [sx, sy] of [[-12, -9], [12, -9], [-12, 8], [12, 8], [-4, 15], [4, 15]]) {
    cyl(sx, sy, 1.5, 13.0, 1.5, 1.4, rdR, 4);
  }
  box(-14, -11, 12.2, 14, 10, 14.2, rdR, 6, (x, y, z, f) => f === 5 ? "P" : "R");
  box(-5.2, 10, 12.2, 5.2, 18.5, 14.0, rdR, 7, (x, y, z, f) => f === 5 ? "P" : "R");
  for (const bx of [-5.2, 5.2]) {
    line3(bx, 10, 17.5, bx, 18.5, 17.5, "P", 0, 8, 1, 0.3);
    dot3(bx, 18.5, 18.2, "Y", 0, 8, 1, 0.35);
  }
  box(-11, -8, 14.2, 11, 7, 25.5, ["M","e","W"], 10, (x, y, z, f) => {
    if (f === 5) return "e";
    const dk = f === 1;
    if (Math.abs(dk ? y : x) > (dk ? 6.4 : 9.4) || z > 24.0 || z < 15.6) return dk ? "R" : "P";
    if (f === 3 && Math.abs(x) < 3.6 && z < 23.0) return "v";
    return dk ? "M" : "W";
  });
  quad([-15.5, 11.2, 24.0], [15.5, 11.2, 24.0], [10.0, 0, 36.8], [-10.0, 0, 36.8], rfR, 20, { two: true, fn: (x, y, z) => (Math.floor(x * 0.6) & 1) ? "A" : "S" });
  quad([-15.5, -11.2, 24.0], [15.5, -11.2, 24.0], [10.0, 0, 36.8], [-10.0, 0, 36.8], rfR, 21, { two: true });
  tri([15.5, 11.2, 24.0], [15.5, -11.2, 24.0], [10.0, 0, 36.8], rfR, 22, { two: true });
  tri([-15.5, -11.2, 24.0], [-15.5, 11.2, 24.0], [-10.0, 0, 36.8], rfR, 23, { two: true });
  line3(-10.5, 0, 37.2, 10.5, 0, 37.2, "Y", 1, 24, 0, 0.35);
  saveStatic();

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    loadStatic();

    const ph = (t / 48) * Math.PI * 2;
    for (const [rx, ry, off] of [[-4, 15, 0], [4, 15, 0.3], [12, 8, 0.5]]) {
      const u = ((t / 48) + off) % 1;
      const wp = pxProj(rx, ry, 1.8);
      ring2(wp[0], wp[1], 2.2 + u * 4.5, 1.1 + u * 2.2, u < 0.5 ? "wt" : "C", 25, 30, 1, 0.32);
    }
    const sw = Math.sin(ph * 2) * 0.9;
    for (const sx of [-4.0, 0, 4.0]) {
      const sp = pxProj(sx + sw * 0.4, 8.2, 22.8);
      put(Math.round(sp[0]), Math.round(sp[1]), 340, "wt", 40, 1);
      put(Math.round(sp[0] + (sw > 0 ? 1 : -1)), Math.round(sp[1] + 1), 340, "e", 40, 1);
      put(Math.round(sp[0]), Math.round(sp[1] + 2), 340, "wt", 40, 1);
    }
    flush(3.4, true, INK);
    return canvas;
  };
})();
return water_shrine_iso;
},
function(){
const art_museum_iso = (() => {
  // 美術館　12fps・48コマ（アイソメトリック）
  const pal = {"K":"#1a1a2e","a":"#6a738d","b":"#929db8","c":"#bcc6dc","d":"#dfe6f2","W":"#f7faff","wt":"#ffffff","g0":"#132c47","g1":"#1d4d75","g2":"#2a7bb0","g3":"#54b7e8","C":"#b8f0ff","s":"#c2cfe3","S":"#edf4ff","Y":"#fff7ba"};
  const N = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const NN = N * N;
  const col = new Uint8Array(NN), pid = new Uint8Array(NN), noInk = new Uint8Array(NN);
  const zbf = new Float32Array(NN);
  const sCol = new Uint8Array(NN), sPid = new Uint8Array(NN), sNoInk = new Uint8Array(NN);
  const sZbf = new Float32Array(NN);
  const pKeys = Object.keys(pal);
  const P = {};
  const pal32 = new Uint32Array(pKeys.length + 1);
  for (let i = 0; i < pKeys.length; i++) {
    const k = pKeys[i];
    P[k] = i + 1;
    const h = parseInt(pal[k].slice(1), 16);
    pal32[i + 1] = (0xff000000 | (h >>> 16) | (h & 0xff00) | ((h & 255) << 16)) >>> 0;
  }
  const INK = P.K || 1;
  const LX = -0.44, LY = 0.34, LZ = 0.83;
  let S = 0.84, CX = 41, CY = 52;

  function bay(x, y) { return ((x & 1) * 2 + (y & 1) * 3) & 3; }
  function sh(r, nd, x, y, dt = 0) {
    const l = r.length;
    if (l === 1) return r[0];
    let v = (nd + 0.52) / 1.38;
    if (dt) v += (bay(x, y) - 1.5) * dt;
    return r[v <= 0 ? 0 : v >= 1 ? l - 1 : (v * l) | 0];
  }
  function clearBuf() {
    col.fill(0); pid.fill(0); noInk.fill(0); zbf.fill(-1e9);
  }
  function saveStatic() {
    sCol.set(col); sPid.set(pid); sNoInk.set(noInk); sZbf.set(zbf);
  }
  function loadStatic(dx = 0, dy = 0) {
    if (!dx && !dy) {
      col.set(sCol); pid.set(sPid); noInk.set(sNoInk); zbf.set(sZbf);
      return;
    }
    col.fill(0); pid.fill(0); noInk.fill(0); zbf.fill(-1e9);
    const ix = dx | 0, iy = dy | 0;
    for (let y = 1; y < N - 1; y++) {
      const ty = y + iy;
      if (ty < 1 || ty >= N - 1) continue;
      const sr = y * N, dr = ty * N;
      for (let x = 1; x < N - 1; x++) {
        const c = sCol[sr + x];
        if (!c) continue;
        const tx = x + ix;
        if (tx < 1 || tx >= N - 1) continue;
        const di = dr + tx, si = sr + x;
        col[di] = c; pid[di] = sPid[si]; noInk[di] = sNoInk[si]; zbf[di] = sZbf[si];
      }
    }
  }
  function put(x, y, t, c, part = 1, nk = 0) {
    if (x < 2 || x >= N - 2 || y < 2 || y >= N - 2) return;
    const i = y * N + x;
    if (t < zbf[i]) return;
    const ci = typeof c === "number" ? c : P[c];
    if (!ci) return;
    zbf[i] = t; col[i] = ci; pid[i] = part; noInk[i] = nk;
  }
  function pxProj(x, y, z) {
    return [CX + (x - y) * S, CY + (x + y) * 0.5 * S - z * S];
  }
  function ray(px, py) {
    const u = (px - CX) / S, v = (py - CY) / S;
    return [v + 0.5 * u, v - 0.5 * u];
  }
  function bbOf(x0, y0, z0, x1, y1, z1, pad = 1) {
    let mnX = 1e9, mxX = -1e9, mnY = 1e9, mxY = -1e9;
    for (let a = 0; a < 2; a++) {
      const x = a ? x1 : x0;
      for (let b = 0; b < 2; b++) {
        const y = b ? y1 : y0;
        const sx = CX + (x - y) * S;
        if (sx < mnX) mnX = sx;
        if (sx > mxX) mxX = sx;
        const baseY = CY + (x + y) * 0.5 * S;
        const sy0 = baseY - z0 * S, sy1 = baseY - z1 * S;
        if (sy0 < mnY) mnY = sy0;
        if (sy1 < mnY) mnY = sy1;
        if (sy0 > mxY) mxY = sy0;
        if (sy1 > mxY) mxY = sy1;
      }
    }
    return [
      Math.max(2, Math.floor(mnX - pad)),
      Math.min(N - 3, Math.ceil(mxX + pad)),
      Math.max(2, Math.floor(mnY - pad)),
      Math.min(N - 3, Math.ceil(mxY + pad))
    ];
  }
  // Exact ray-cast axis-aligned box from (x0,y0,z0) to (x1,y1,z1).
  // fn(x, y, z, face, nd, px, py): face 5=top(+Z), 3=left(+Y), 1=right(+X).
  function box(x0, y0, z0, x1, y1, z1, ramp, part = 1, fn = null, nk = 0, bevel = 0) {
    const bb = bbOf(x0, y0, z0, x1, y1, z1, 1);
    const tZ = z1;
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [rx, ry] = ray(px, py);
        // Check 3 visible faces: top(z=z1), left(y=y1), right(x=x1)
        let bestT = zbf[py * N + px], hit = 0, hx = 0, hy = 0, hz = 0;
        const txTop = rx + tZ, tyTop = ry + tZ;
        if (tZ >= bestT && txTop >= x0 && txTop <= x1 && tyTop >= y0 && tyTop <= y1) {
          bestT = tZ; hit = 5; hx = txTop; hy = tyTop; hz = z1;
        }
        const tL = y1 - ry;
        if (tL >= bestT && tL >= z0 && tL <= z1) {
          const lx = rx + tL;
          if (lx >= x0 && lx <= x1) { bestT = tL; hit = 3; hx = lx; hy = y1; hz = tL; }
        }
        const tR = x1 - rx;
        if (tR >= bestT && tR >= z0 && tR <= z1) {
          const ly = ry + tR;
          if (ly >= y0 && ly <= y1) { bestT = tR; hit = 1; hx = x1; hy = ly; hz = tR; }
        }
        if (!hit) continue;
        const nd = hit === 5 ? LZ : hit === 3 ? LY : LX;
        let c = fn ? fn(hx, hy, hz, hit, nd, px, py) : undefined;
        if (c === null) continue;
        if (c === undefined) c = sh(ramp, nd, px, py);
        if (bevel && hit === 5 && (hx > x1 - 0.9 || hy > y1 - 0.9)) c = bevel;
        put(px, py, bestT, c, part, nk);
      }
    }
  }
  // Vertical cylinder / cone / frustum centered at (mx, my), z0..z1, radii r0..r1.
  function cyl(mx, my, z0, z1, r0, r1, ramp, part = 1, opt = null) {
    const h = z1 - z0;
    if (h <= 0.01) return;
    const rm = Math.max(r0, r1);
    const bb = bbOf(mx - rm, my - rm, z0, mx + rm, my + rm, z1, 1);
    const fn = opt && opt.fn;
    const nk = opt && opt.nk || 0;
    const open = opt && opt.open;
    const hol = opt && opt.hol || 0;
    const dt = opt && opt.dt || 0;
    const k = (r1 - r0) / h;
    const rb = r0 - k * z0;
    const A = 2 - k * k;
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [sx, sy] = ray(px, py);
        const ox = sx - mx, oy = sy - my;
        if (!open && r1 > 0.01 && z1 >= zbf[py * N + px]) {
          const cx1 = ox + z1, cy1 = oy + z1;
          const d2 = cx1 * cx1 + cy1 * cy1;
          if (d2 <= r1 * r1 && d2 >= hol * hol) {
            let c = fn ? fn(cx1, cy1, h, 0, 0, 1, LZ, 5, px, py) : undefined;
            if (c !== null) {
              if (c === undefined) c = sh(ramp, LZ, px, py, dt);
              put(px, py, z1, c, part, nk);
            }
          }
        }
        const B = ox + oy - rb * k;
        const C = ox * ox + oy * oy - rb * rb;
        const disc = B * B - A * C;
        if (disc >= 0 && Math.abs(A) > 1e-6) {
          const sq = Math.sqrt(disc);
          const ta = (-B + sq) / A, tb = (-B - sq) / A;
          const hi = ta > tb ? ta : tb, lo = ta > tb ? tb : ta;
          const lim = (open || hol) ? 2 : 1;
          for (let j = 0; j < lim; j++) {
            const t = j ? lo : hi;
            if (t < z0 || t > z1 || t < zbf[py * N + px]) continue;
            const lx = ox + t, ly = oy + t, lz = t - z0;
            const rad = r0 + k * lz;
            if (rad < 0) continue;
            let nx = lx, ny = ly, nz = -k * rad;
            const nl = Math.hypot(nx, ny, nz) || 1;
            nx /= nl; ny /= nl; nz /= nl;
            if (j) { nx = -nx; ny = -ny; nz = -nz; }
            const nd = nx * LX + ny * LY + nz * LZ;
            let c = fn ? fn(lx, ly, lz, nx, ny, nz, nd, j ? 2 : 1, px, py) : undefined;
            if (c === null) continue;
            if (c === undefined) c = sh(ramp, nd, px, py, dt);
            put(px, py, t, c, part, nk);
          }
        }
      }
    }
  }
  // Ellipsoid (domes, smoke puffs, arches, foliage)
  function ell(mx, my, mz, rx, ry, rz, ramp, part = 1, opt = null) {
    const bb = bbOf(mx - rx, my - ry, mz - rz, mx + rx, my + ry, mz + rz, 1);
    const fn = opt && opt.fn;
    const nk = opt && opt.nk || 0;
    const dt = opt && opt.dt || 0;
    const minZ = opt && opt.minZ !== undefined ? opt.minZ : -1e9;
    const ix = 1 / (rx * rx), iy = 1 / (ry * ry), iz = 1 / (rz * rz);
    const A = ix + iy + iz;
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [sx, sy] = ray(px, py);
        const ox = sx - mx, oy = sy - my, oz = -mz;
        const B = ox * ix + oy * iy + oz * iz;
        const C = ox * ox * ix + oy * oy * iy + oz * oz * iz - 1;
        const disc = B * B - A * C;
        if (disc < 0) continue;
        const t = (-B + Math.sqrt(disc)) / A;
        if (t < minZ || t < zbf[py * N + px]) continue;
        const lx = ox + t, ly = oy + t, lz = oz + t;
        let nx = lx * ix, ny = ly * iy, nz = lz * iz;
        const nl = Math.hypot(nx, ny, nz) || 1;
        nx /= nl; ny /= nl; nz /= nl;
        const nd = nx * LX + ny * LY + nz * LZ;
        let c = fn ? fn(lx, ly, lz, nx, ny, nz, nd, px, py) : undefined;
        if (c === null) continue;
        if (c === undefined) c = sh(ramp, nd, px, py, dt);
        put(px, py, t, c, part, nk);
      }
    }
  }
  // 3D triangle for sloped roofs, gables, awnings, flags, glass slopes
  function tri(p0, p1, p2, ramp, part = 1, opt = null) {
    const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
    const vx = p2[0] - p0[0], vy = p2[1] - p0[1], vz = p2[2] - p0[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const nl = Math.hypot(nx, ny, nz) || 1;
    nx /= nl; ny /= nl; nz /= nl;
    let dv = nx + ny + nz;
    if (Math.abs(dv) < 1e-5) return;
    if (dv < 0) {
      if (!(opt && opt.two)) return;
      nx = -nx; ny = -ny; nz = -nz; dv = -dv;
    }
    const nd = nx * LX + ny * LY + nz * LZ;
    const fn = opt && opt.fn;
    const nk = opt && opt.nk || 0;
    const dt = opt && opt.dt || 0;
    const s0x = CX + (p0[0] - p0[1]) * S, s0y = CY + (p0[0] + p0[1]) * 0.5 * S - p0[2] * S;
    const s1x = CX + (p1[0] - p1[1]) * S, s1y = CY + (p1[0] + p1[1]) * 0.5 * S - p1[2] * S;
    const s2x = CX + (p2[0] - p2[1]) * S, s2y = CY + (p2[0] + p2[1]) * 0.5 * S - p2[2] * S;
    const mnX = Math.max(2, Math.floor(Math.min(s0x, s1x, s2x)));
    const mxX = Math.min(N - 3, Math.ceil(Math.max(s0x, s1x, s2x)));
    const mnY = Math.max(2, Math.floor(Math.min(s0y, s1y, s2y)));
    const mxY = Math.min(N - 3, Math.ceil(Math.max(s0y, s1y, s2y)));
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
        if (t < zbf[py * N + px]) continue;
        let c = fn ? fn(rx + t, ry + t, t, nx, ny, nz, nd, px, py) : undefined;
        if (c === null) continue;
        if (c === undefined) c = sh(ramp, nd, px, py, dt);
        put(px, py, t, c, part, nk);
      }
    }
  }
  function quad(p0, p1, p2, p3, ramp, part = 1, opt = null) {
    tri(p0, p1, p2, ramp, part, opt);
    tri(p0, p2, p3, ramp, part, opt);
  }
  function dot3(x, y, z, c, r = 0, part = 90, nk = 1, zb = 0.25) {
    const sx = Math.round(CX + (x - y) * S);
    const sy = Math.round(CY + (x + y) * 0.5 * S - z * S);
    const t = z + zb;
    if (r <= 0) put(sx, sy, t, c, part, nk);
    else {
      const r2 = r * r + 0.25;
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy <= r2) put(sx + dx, sy + dy, t, c, part, nk);
      }
    }
  }
  // Thin 3D line/pole/rope/beam
  function line3(x0, y0, z0, x1, y1, z1, c, r = 0, part = 80, nk = 1, zb = 0.15) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * S * 1.4));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      dot3(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, z0 + (z1 - z0) * u, c, r, part, nk, zb);
    }
  }
  // Screen-space flat opaque dot/puff/ring (drawn at forced t depth)
  function puff2(sx, sy, rx, ry, cFill, cRim, tForce = 500, part = 95, nk = 1) {
    const cx0 = Math.round(sx), cy0 = Math.round(sy);
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const d = (dx * dx) / (rx * rx + 0.01) + (dy * dy) / (ry * ry + 0.01);
        if (d > 1.0) continue;
        const c = (cRim && (dx > 0 || dy > 0) && d > 0.45) ? cRim : cFill;
        put(cx0 + dx, cy0 + dy, tForce, c, part, nk);
      }
    }
  }
  function ring2(sx, sy, rx, ry, c, tForce = 500, part = 95, nk = 1, thick = 0.38) {
    const cx0 = Math.round(sx), cy0 = Math.round(sy);
    for (let dy = -Math.ceil(ry) - 1; dy <= Math.ceil(ry) + 1; dy++) {
      for (let dx = -Math.ceil(rx) - 1; dx <= Math.ceil(rx) + 1; dx++) {
        const d = Math.sqrt((dx * dx) / (rx * rx + 0.01) + (dy * dy) / (ry * ry + 0.01));
        if (d >= 1.0 - thick && d <= 1.05) put(cx0 + dx, cy0 + dy, tForce, c, part, nk);
      }
    }
  }
  // 2D crisp spark/diamond
  function star2(sx, sy, c, arm = 1, tForce = 999) {
    const x = Math.round(sx), y = Math.round(sy);
    put(x, y, tForce, c, 99, 1);
    for (let i = 1; i <= arm; i++) {
      put(x - i, y, tForce, c, 99, 1); put(x + i, y, tForce, c, 99, 1);
      put(x, y - i, tForce, c, 99, 1); put(x, y + i, tForce, c, 99, 1);
    }
  }
  // Flush with crisp 1px outer silhouette + optional internal depth-jump crease
  function flush(creaseGap = 3.6, useCrease = true, creaseCol = INK) {
    data.fill(0);
    for (let y = 0; y < N; y++) {
      const row = y * N;
      for (let x = 0; x < N; x++) {
        const i = row + x;
        const c = col[i];
        if (!c) {
          if ((x > 0 && col[i - 1] && noInk[i - 1] !== 2) ||
              (x < N - 1 && col[i + 1] && noInk[i + 1] !== 2) ||
              (y > 0 && col[i - N] && noInk[i - N] !== 2) ||
              (y < N - 1 && col[i + N] && noInk[i + N] !== 2)) {
            data[i] = pal32[INK];
          }
        } else {
          let dc = c;
          if (useCrease && !noInk[i] && pid[i] > 0) {
            const z0 = zbf[i], p0 = pid[i];
            if (x < N - 1 && col[i + 1] && pid[i + 1] !== p0 && !noInk[i + 1] && zbf[i + 1] - z0 > creaseGap) dc = creaseCol;
            else if (x > 0 && col[i - 1] && pid[i - 1] !== p0 && !noInk[i - 1] && zbf[i - 1] - z0 > creaseGap) dc = creaseCol;
            else if (y < N - 1 && col[i + N] && pid[i + N] !== p0 && !noInk[i + N] && zbf[i + N] - z0 > creaseGap) dc = creaseCol;
            else if (y > 0 && col[i - N] && pid[i - N] !== p0 && !noInk[i - N] && zbf[i - N] - z0 > creaseGap) dc = creaseCol;
          }
          data[i] = pal32[dc];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function drawFlag(px, py, z, dir, h, len, phase, cHi, cMid, cDk, poleC = "K", part = 70) {
    line3(px, py, z, px, py, z + h + 1, poleC, 0, part, 1, 0.2);
    for (let u = 0; u <= len; u += 0.65) {
      const f = u / len;
      const wave = Math.sin(phase - f * 4.2) * (0.4 + f * 1.4);
      const drop = f * 1.2 + wave * 0.4;
      const half = Math.max(0.6, (1 - f * 0.65) * 2.4);
      for (let dz = -half; dz <= half; dz += 0.7) {
        const fx = px + dir * u * 0.86;
        const fy = py - dir * u * 0.5 + wave * 0.55;
        const fz = z + h - 1.2 - drop + dz;
        const c = dz > half * 0.35 ? cHi : (dz < -half * 0.4 || wave < -0.5 ? cDk : cMid);
        dot3(fx, fy, fz, c, 0, part + 1, 0, 0.4);
      }
    }
  }


  const mbR = ["a","b","c","d","W"];
  clearBuf();

  box(-22, -16, -2, 22, 17, 2.2, mbR, 1, (x, y, z, f) => f === 5 ? "W" : f === 1 ? "b" : "d");
  box(-20, -13, 2.2, 20, 11, 27.0, mbR, 4, (x, y, z, f) => {
    if (f === 5) return (Math.abs(x) < 16 && Math.abs(y) < 9) ? "d" : "W";
    const dk = f === 1;
    const u = dk ? y : x;
    if (f === 3 && Math.abs(x) > 10.5 && Math.abs(x) < 17.5 && z > 12.0 && z < 20.5) return "d";
    if (((u + 30) % 7.5) < 0.4 || ((z + 10) % 8.0) < 0.4) return dk ? "a" : "b";
    return dk ? "c" : "W";
  });
  box(-21.2, -14.2, 25.4, 21.2, 12.2, 28.5, mbR, 6, (x, y, z, f) => f === 5 ? "wt" : f === 1 ? "c" : "W");
  saveStatic();

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    loadStatic();

    const ph = (t / 48) * Math.PI * 2;
    const lit = Math.sin(ph) > -0.2;
    const shine = -12 + (t / 48) * 30;
    quad([-10.5, 16.5, 2.2], [10.5, 16.5, 2.2], [10.5, 11.2, 25.4], [-10.5, 11.2, 25.4], ["g0","g1","g2","g3"], 15, { two: true, fn: (x, y, z) => {
      if (Math.abs(x) < 0.6 || Math.abs(x - 5.2) < 0.55 || Math.abs(x + 5.2) < 0.55 || Math.abs(z - 13.5) < 0.55) return "a";
      if (Math.abs((x + z * 0.7) - shine) < 2.2) return "wt";
      if (Math.abs((x + z * 0.7) - shine) < 3.8) return "C";
      if (lit && z > 6.5 && z < 21.0 && Math.abs(x) > 1.2 && Math.abs(x) < 9.5) return z > 15.0 ? "S" : "g3";
      return z > 14.0 ? "g2" : "g1";
    }});
    tri([10.5, 16.5, 2.2], [10.5, 11.2, 2.2], [10.5, 11.2, 25.4], ["g0","g1","g2"], 16, { two: true });
    tri([-10.5, 11.2, 2.2], [-10.5, 16.5, 2.2], [-10.5, 11.2, 25.4], ["g0","g1","g2"], 16, { two: true });
    flush(3.4, true, INK);
    return canvas;
  };
})();
return art_museum_iso;
},
function(){
const aquarium_building_iso = (() => {
  // 水族館　12fps・48コマ（アイソメトリック）
  const pal = {"K":"#1a1a2e","V":"#0d192b","w0":"#16385e","w1":"#1e5b8f","w2":"#2d8ac4","w3":"#63c0eb","C":"#c4f0ff","wt":"#ffffff","n":"#294077","B":"#3a62ab","L":"#578cd6","A":"#8ec2f5","a":"#929db8","b":"#bcc6dc","c":"#dfe6f2","W":"#f7faff","s":"#3a4159"};
  const N = 82;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const NN = N * N;
  const col = new Uint8Array(NN), pid = new Uint8Array(NN), noInk = new Uint8Array(NN);
  const zbf = new Float32Array(NN);
  const sCol = new Uint8Array(NN), sPid = new Uint8Array(NN), sNoInk = new Uint8Array(NN);
  const sZbf = new Float32Array(NN);
  const pKeys = Object.keys(pal);
  const P = {};
  const pal32 = new Uint32Array(pKeys.length + 1);
  for (let i = 0; i < pKeys.length; i++) {
    const k = pKeys[i];
    P[k] = i + 1;
    const h = parseInt(pal[k].slice(1), 16);
    pal32[i + 1] = (0xff000000 | (h >>> 16) | (h & 0xff00) | ((h & 255) << 16)) >>> 0;
  }
  const INK = P.K || 1;
  const LX = -0.44, LY = 0.34, LZ = 0.83;
  let S = 0.84, CX = 41, CY = 52;

  function bay(x, y) { return ((x & 1) * 2 + (y & 1) * 3) & 3; }
  function sh(r, nd, x, y, dt = 0) {
    const l = r.length;
    if (l === 1) return r[0];
    let v = (nd + 0.52) / 1.38;
    if (dt) v += (bay(x, y) - 1.5) * dt;
    return r[v <= 0 ? 0 : v >= 1 ? l - 1 : (v * l) | 0];
  }
  function clearBuf() {
    col.fill(0); pid.fill(0); noInk.fill(0); zbf.fill(-1e9);
  }
  function saveStatic() {
    sCol.set(col); sPid.set(pid); sNoInk.set(noInk); sZbf.set(zbf);
  }
  function loadStatic(dx = 0, dy = 0) {
    if (!dx && !dy) {
      col.set(sCol); pid.set(sPid); noInk.set(sNoInk); zbf.set(sZbf);
      return;
    }
    col.fill(0); pid.fill(0); noInk.fill(0); zbf.fill(-1e9);
    const ix = dx | 0, iy = dy | 0;
    for (let y = 1; y < N - 1; y++) {
      const ty = y + iy;
      if (ty < 1 || ty >= N - 1) continue;
      const sr = y * N, dr = ty * N;
      for (let x = 1; x < N - 1; x++) {
        const c = sCol[sr + x];
        if (!c) continue;
        const tx = x + ix;
        if (tx < 1 || tx >= N - 1) continue;
        const di = dr + tx, si = sr + x;
        col[di] = c; pid[di] = sPid[si]; noInk[di] = sNoInk[si]; zbf[di] = sZbf[si];
      }
    }
  }
  function put(x, y, t, c, part = 1, nk = 0) {
    if (x < 2 || x >= N - 2 || y < 2 || y >= N - 2) return;
    const i = y * N + x;
    if (t < zbf[i]) return;
    const ci = typeof c === "number" ? c : P[c];
    if (!ci) return;
    zbf[i] = t; col[i] = ci; pid[i] = part; noInk[i] = nk;
  }
  function pxProj(x, y, z) {
    return [CX + (x - y) * S, CY + (x + y) * 0.5 * S - z * S];
  }
  function ray(px, py) {
    const u = (px - CX) / S, v = (py - CY) / S;
    return [v + 0.5 * u, v - 0.5 * u];
  }
  function bbOf(x0, y0, z0, x1, y1, z1, pad = 1) {
    let mnX = 1e9, mxX = -1e9, mnY = 1e9, mxY = -1e9;
    for (let a = 0; a < 2; a++) {
      const x = a ? x1 : x0;
      for (let b = 0; b < 2; b++) {
        const y = b ? y1 : y0;
        const sx = CX + (x - y) * S;
        if (sx < mnX) mnX = sx;
        if (sx > mxX) mxX = sx;
        const baseY = CY + (x + y) * 0.5 * S;
        const sy0 = baseY - z0 * S, sy1 = baseY - z1 * S;
        if (sy0 < mnY) mnY = sy0;
        if (sy1 < mnY) mnY = sy1;
        if (sy0 > mxY) mxY = sy0;
        if (sy1 > mxY) mxY = sy1;
      }
    }
    return [
      Math.max(2, Math.floor(mnX - pad)),
      Math.min(N - 3, Math.ceil(mxX + pad)),
      Math.max(2, Math.floor(mnY - pad)),
      Math.min(N - 3, Math.ceil(mxY + pad))
    ];
  }
  // Exact ray-cast axis-aligned box from (x0,y0,z0) to (x1,y1,z1).
  // fn(x, y, z, face, nd, px, py): face 5=top(+Z), 3=left(+Y), 1=right(+X).
  function box(x0, y0, z0, x1, y1, z1, ramp, part = 1, fn = null, nk = 0, bevel = 0) {
    const bb = bbOf(x0, y0, z0, x1, y1, z1, 1);
    const tZ = z1;
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [rx, ry] = ray(px, py);
        // Check 3 visible faces: top(z=z1), left(y=y1), right(x=x1)
        let bestT = zbf[py * N + px], hit = 0, hx = 0, hy = 0, hz = 0;
        const txTop = rx + tZ, tyTop = ry + tZ;
        if (tZ >= bestT && txTop >= x0 && txTop <= x1 && tyTop >= y0 && tyTop <= y1) {
          bestT = tZ; hit = 5; hx = txTop; hy = tyTop; hz = z1;
        }
        const tL = y1 - ry;
        if (tL >= bestT && tL >= z0 && tL <= z1) {
          const lx = rx + tL;
          if (lx >= x0 && lx <= x1) { bestT = tL; hit = 3; hx = lx; hy = y1; hz = tL; }
        }
        const tR = x1 - rx;
        if (tR >= bestT && tR >= z0 && tR <= z1) {
          const ly = ry + tR;
          if (ly >= y0 && ly <= y1) { bestT = tR; hit = 1; hx = x1; hy = ly; hz = tR; }
        }
        if (!hit) continue;
        const nd = hit === 5 ? LZ : hit === 3 ? LY : LX;
        let c = fn ? fn(hx, hy, hz, hit, nd, px, py) : undefined;
        if (c === null) continue;
        if (c === undefined) c = sh(ramp, nd, px, py);
        if (bevel && hit === 5 && (hx > x1 - 0.9 || hy > y1 - 0.9)) c = bevel;
        put(px, py, bestT, c, part, nk);
      }
    }
  }
  // Vertical cylinder / cone / frustum centered at (mx, my), z0..z1, radii r0..r1.
  function cyl(mx, my, z0, z1, r0, r1, ramp, part = 1, opt = null) {
    const h = z1 - z0;
    if (h <= 0.01) return;
    const rm = Math.max(r0, r1);
    const bb = bbOf(mx - rm, my - rm, z0, mx + rm, my + rm, z1, 1);
    const fn = opt && opt.fn;
    const nk = opt && opt.nk || 0;
    const open = opt && opt.open;
    const hol = opt && opt.hol || 0;
    const dt = opt && opt.dt || 0;
    const k = (r1 - r0) / h;
    const rb = r0 - k * z0;
    const A = 2 - k * k;
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [sx, sy] = ray(px, py);
        const ox = sx - mx, oy = sy - my;
        if (!open && r1 > 0.01 && z1 >= zbf[py * N + px]) {
          const cx1 = ox + z1, cy1 = oy + z1;
          const d2 = cx1 * cx1 + cy1 * cy1;
          if (d2 <= r1 * r1 && d2 >= hol * hol) {
            let c = fn ? fn(cx1, cy1, h, 0, 0, 1, LZ, 5, px, py) : undefined;
            if (c !== null) {
              if (c === undefined) c = sh(ramp, LZ, px, py, dt);
              put(px, py, z1, c, part, nk);
            }
          }
        }
        const B = ox + oy - rb * k;
        const C = ox * ox + oy * oy - rb * rb;
        const disc = B * B - A * C;
        if (disc >= 0 && Math.abs(A) > 1e-6) {
          const sq = Math.sqrt(disc);
          const ta = (-B + sq) / A, tb = (-B - sq) / A;
          const hi = ta > tb ? ta : tb, lo = ta > tb ? tb : ta;
          const lim = (open || hol) ? 2 : 1;
          for (let j = 0; j < lim; j++) {
            const t = j ? lo : hi;
            if (t < z0 || t > z1 || t < zbf[py * N + px]) continue;
            const lx = ox + t, ly = oy + t, lz = t - z0;
            const rad = r0 + k * lz;
            if (rad < 0) continue;
            let nx = lx, ny = ly, nz = -k * rad;
            const nl = Math.hypot(nx, ny, nz) || 1;
            nx /= nl; ny /= nl; nz /= nl;
            if (j) { nx = -nx; ny = -ny; nz = -nz; }
            const nd = nx * LX + ny * LY + nz * LZ;
            let c = fn ? fn(lx, ly, lz, nx, ny, nz, nd, j ? 2 : 1, px, py) : undefined;
            if (c === null) continue;
            if (c === undefined) c = sh(ramp, nd, px, py, dt);
            put(px, py, t, c, part, nk);
          }
        }
      }
    }
  }
  // Ellipsoid (domes, smoke puffs, arches, foliage)
  function ell(mx, my, mz, rx, ry, rz, ramp, part = 1, opt = null) {
    const bb = bbOf(mx - rx, my - ry, mz - rz, mx + rx, my + ry, mz + rz, 1);
    const fn = opt && opt.fn;
    const nk = opt && opt.nk || 0;
    const dt = opt && opt.dt || 0;
    const minZ = opt && opt.minZ !== undefined ? opt.minZ : -1e9;
    const ix = 1 / (rx * rx), iy = 1 / (ry * ry), iz = 1 / (rz * rz);
    const A = ix + iy + iz;
    for (let py = bb[2]; py <= bb[3]; py++) {
      for (let px = bb[0]; px <= bb[1]; px++) {
        const [sx, sy] = ray(px, py);
        const ox = sx - mx, oy = sy - my, oz = -mz;
        const B = ox * ix + oy * iy + oz * iz;
        const C = ox * ox * ix + oy * oy * iy + oz * oz * iz - 1;
        const disc = B * B - A * C;
        if (disc < 0) continue;
        const t = (-B + Math.sqrt(disc)) / A;
        if (t < minZ || t < zbf[py * N + px]) continue;
        const lx = ox + t, ly = oy + t, lz = oz + t;
        let nx = lx * ix, ny = ly * iy, nz = lz * iz;
        const nl = Math.hypot(nx, ny, nz) || 1;
        nx /= nl; ny /= nl; nz /= nl;
        const nd = nx * LX + ny * LY + nz * LZ;
        let c = fn ? fn(lx, ly, lz, nx, ny, nz, nd, px, py) : undefined;
        if (c === null) continue;
        if (c === undefined) c = sh(ramp, nd, px, py, dt);
        put(px, py, t, c, part, nk);
      }
    }
  }
  // 3D triangle for sloped roofs, gables, awnings, flags, glass slopes
  function tri(p0, p1, p2, ramp, part = 1, opt = null) {
    const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
    const vx = p2[0] - p0[0], vy = p2[1] - p0[1], vz = p2[2] - p0[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const nl = Math.hypot(nx, ny, nz) || 1;
    nx /= nl; ny /= nl; nz /= nl;
    let dv = nx + ny + nz;
    if (Math.abs(dv) < 1e-5) return;
    if (dv < 0) {
      if (!(opt && opt.two)) return;
      nx = -nx; ny = -ny; nz = -nz; dv = -dv;
    }
    const nd = nx * LX + ny * LY + nz * LZ;
    const fn = opt && opt.fn;
    const nk = opt && opt.nk || 0;
    const dt = opt && opt.dt || 0;
    const s0x = CX + (p0[0] - p0[1]) * S, s0y = CY + (p0[0] + p0[1]) * 0.5 * S - p0[2] * S;
    const s1x = CX + (p1[0] - p1[1]) * S, s1y = CY + (p1[0] + p1[1]) * 0.5 * S - p1[2] * S;
    const s2x = CX + (p2[0] - p2[1]) * S, s2y = CY + (p2[0] + p2[1]) * 0.5 * S - p2[2] * S;
    const mnX = Math.max(2, Math.floor(Math.min(s0x, s1x, s2x)));
    const mxX = Math.min(N - 3, Math.ceil(Math.max(s0x, s1x, s2x)));
    const mnY = Math.max(2, Math.floor(Math.min(s0y, s1y, s2y)));
    const mxY = Math.min(N - 3, Math.ceil(Math.max(s0y, s1y, s2y)));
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
        if (t < zbf[py * N + px]) continue;
        let c = fn ? fn(rx + t, ry + t, t, nx, ny, nz, nd, px, py) : undefined;
        if (c === null) continue;
        if (c === undefined) c = sh(ramp, nd, px, py, dt);
        put(px, py, t, c, part, nk);
      }
    }
  }
  function quad(p0, p1, p2, p3, ramp, part = 1, opt = null) {
    tri(p0, p1, p2, ramp, part, opt);
    tri(p0, p2, p3, ramp, part, opt);
  }
  function dot3(x, y, z, c, r = 0, part = 90, nk = 1, zb = 0.25) {
    const sx = Math.round(CX + (x - y) * S);
    const sy = Math.round(CY + (x + y) * 0.5 * S - z * S);
    const t = z + zb;
    if (r <= 0) put(sx, sy, t, c, part, nk);
    else {
      const r2 = r * r + 0.25;
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy <= r2) put(sx + dx, sy + dy, t, c, part, nk);
      }
    }
  }
  // Thin 3D line/pole/rope/beam
  function line3(x0, y0, z0, x1, y1, z1, c, r = 0, part = 80, nk = 1, zb = 0.15) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * S * 1.4));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      dot3(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, z0 + (z1 - z0) * u, c, r, part, nk, zb);
    }
  }
  // Screen-space flat opaque dot/puff/ring (drawn at forced t depth)
  function puff2(sx, sy, rx, ry, cFill, cRim, tForce = 500, part = 95, nk = 1) {
    const cx0 = Math.round(sx), cy0 = Math.round(sy);
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const d = (dx * dx) / (rx * rx + 0.01) + (dy * dy) / (ry * ry + 0.01);
        if (d > 1.0) continue;
        const c = (cRim && (dx > 0 || dy > 0) && d > 0.45) ? cRim : cFill;
        put(cx0 + dx, cy0 + dy, tForce, c, part, nk);
      }
    }
  }
  function ring2(sx, sy, rx, ry, c, tForce = 500, part = 95, nk = 1, thick = 0.38) {
    const cx0 = Math.round(sx), cy0 = Math.round(sy);
    for (let dy = -Math.ceil(ry) - 1; dy <= Math.ceil(ry) + 1; dy++) {
      for (let dx = -Math.ceil(rx) - 1; dx <= Math.ceil(rx) + 1; dx++) {
        const d = Math.sqrt((dx * dx) / (rx * rx + 0.01) + (dy * dy) / (ry * ry + 0.01));
        if (d >= 1.0 - thick && d <= 1.05) put(cx0 + dx, cy0 + dy, tForce, c, part, nk);
      }
    }
  }
  // 2D crisp spark/diamond
  function star2(sx, sy, c, arm = 1, tForce = 999) {
    const x = Math.round(sx), y = Math.round(sy);
    put(x, y, tForce, c, 99, 1);
    for (let i = 1; i <= arm; i++) {
      put(x - i, y, tForce, c, 99, 1); put(x + i, y, tForce, c, 99, 1);
      put(x, y - i, tForce, c, 99, 1); put(x, y + i, tForce, c, 99, 1);
    }
  }
  // Flush with crisp 1px outer silhouette + optional internal depth-jump crease
  function flush(creaseGap = 3.6, useCrease = true, creaseCol = INK) {
    data.fill(0);
    for (let y = 0; y < N; y++) {
      const row = y * N;
      for (let x = 0; x < N; x++) {
        const i = row + x;
        const c = col[i];
        if (!c) {
          if ((x > 0 && col[i - 1] && noInk[i - 1] !== 2) ||
              (x < N - 1 && col[i + 1] && noInk[i + 1] !== 2) ||
              (y > 0 && col[i - N] && noInk[i - N] !== 2) ||
              (y < N - 1 && col[i + N] && noInk[i + N] !== 2)) {
            data[i] = pal32[INK];
          }
        } else {
          let dc = c;
          if (useCrease && !noInk[i] && pid[i] > 0) {
            const z0 = zbf[i], p0 = pid[i];
            if (x < N - 1 && col[i + 1] && pid[i + 1] !== p0 && !noInk[i + 1] && zbf[i + 1] - z0 > creaseGap) dc = creaseCol;
            else if (x > 0 && col[i - 1] && pid[i - 1] !== p0 && !noInk[i - 1] && zbf[i - 1] - z0 > creaseGap) dc = creaseCol;
            else if (y < N - 1 && col[i + N] && pid[i + N] !== p0 && !noInk[i + N] && zbf[i + N] - z0 > creaseGap) dc = creaseCol;
            else if (y > 0 && col[i - N] && pid[i - N] !== p0 && !noInk[i - N] && zbf[i - N] - z0 > creaseGap) dc = creaseCol;
          }
          data[i] = pal32[dc];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function drawFlag(px, py, z, dir, h, len, phase, cHi, cMid, cDk, poleC = "K", part = 70) {
    line3(px, py, z, px, py, z + h + 1, poleC, 0, part, 1, 0.2);
    for (let u = 0; u <= len; u += 0.65) {
      const f = u / len;
      const wave = Math.sin(phase - f * 4.2) * (0.4 + f * 1.4);
      const drop = f * 1.2 + wave * 0.4;
      const half = Math.max(0.6, (1 - f * 0.65) * 2.4);
      for (let dz = -half; dz <= half; dz += 0.7) {
        const fx = px + dir * u * 0.86;
        const fy = py - dir * u * 0.5 + wave * 0.55;
        const fz = z + h - 1.2 - drop + dz;
        const c = dz > half * 0.35 ? cHi : (dz < -half * 0.4 || wave < -0.5 ? cDk : cMid);
        dot3(fx, fy, fz, c, 0, part + 1, 0, 0.4);
      }
    }
  }


  const blR = ["n","B","L","A"];
  const wlR = ["a","b","c","W"];
  clearBuf();

  box(-22, -16, -2, 22, 16, 2.4, wlR, 1, (x, y, z, f) => f === 5 ? "W" : f === 1 ? "a" : "c");
  box(-19.5, -13.0, 2.4, 19.5, 12.0, 24.5, wlR, 4, (x, y, z, f) => {
    if (f === 5) return "b";
    if (f === 3 && Math.hypot(x, z - 13.5) < 9.2) return "s";
    if (f === 1 && Math.abs(y) < 5.0 && z > 8.0 && z < 16.0) return "w1";
    return f === 1 ? "b" : "W";
  });
  for (let x = -21.2; x <= 21.2; x += 0.42) {
    for (let y = -14.2; y <= 13.2; y += 0.42) {
      const wave = 27.5 + Math.sin(x * 0.16 + 0.6) * 4.5 + Math.cos(y * 0.16) * 2.5;
      const c = wave > 31.5 ? "C" : (wave > 28.5 ? "A" : (wave > 25.5 ? "L" : "B"));
      dot3(x, y, wave, c, 0, 20, 0, 0.25);
      if (y > 12.6 || x > 20.6) {
        for (let dz = 0.55; dz <= 2.8; dz += 0.55) dot3(x, y, wave - dz, dz > 1.4 ? "n" : "B", 0, 21, 0, 0.25);
      }
    }
  }
  saveStatic();

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    loadStatic();

    const ph = (t / 48) * Math.PI * 2;
    const wp = pxProj(0, 12.4, 13.5);
    const wx = Math.round(wp[0]), wy = Math.round(wp[1]);
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > 54) continue;
        if (d2 > 44) { put(wx + dx, wy + dy, 300, "b", 30, 1); continue; }
        const caustic = Math.sin(dx * 0.6 + ph * 2) * Math.cos(dy * 0.6 - ph);
        put(wx + dx, wy + dy, 300, caustic > 0.45 ? "C" : (dy < -2 ? "w3" : (dy < 3 ? "w2" : "w1")), 31, 1);
      }
    }
    const fx1 = Math.round(6 - ((t / 48) * 16 % 14));
    const fy1 = -1 + Math.round(Math.sin(ph * 2) * 1.2);
    if (fx1 * fx1 + fy1 * fy1 < 36) {
      put(wx + fx1, wy + fy1, 310, "V", 32, 1);
      put(wx + fx1 + 1, wy + fy1, 310, "V", 32, 1);
      put(wx + fx1 + 2, wy + fy1 - 1, 310, "w0", 32, 1);
    }
    const fx2 = Math.round(6 - (((t + 24) / 48) * 16 % 14));
    const fy2 = 3;
    if (fx2 * fx2 + fy2 * fy2 < 34) {
      put(wx + fx2, wy + fy2, 310, "w0", 32, 1);
      put(wx + fx2 + 1, wy + fy2, 310, "V", 32, 1);
    }
    put(wx - 4, wy - 4, 320, "wt", 33, 1); put(wx - 3, wy - 5, 320, "wt", 33, 1);
    flush(3.4, true, INK);
    return canvas;
  };
})();
return aquarium_building_iso;
}
]);
