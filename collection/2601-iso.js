window.pixelBatch("2601-iso",[
function(){
const fortress_citadel_iso = (() => {
  // 石造りの城塞　12fps・48コマ（アイソメトリック）
  const pal = {"K":"#221c2c","D":"#2f2b3d","a":"#433e54","b":"#5c5872","c":"#7b7892","d":"#9a9ab3","e":"#c5cad9","W":"#dfe6f2","i":"#3a4159","j":"#586480","m":"#b5c4db","g":"#3c6138","G":"#618f47","r":"#8d1930","R":"#c92a38","P":"#f25750","p":"#ff9c8a","Y":"#ffca4d","y":"#fff099","H":"#4a3f4a","V":"#12111d"};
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
  let S = 0.7, CX = 41, CY = 50;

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


  const stR = ["a","b","c","d","e"];
  function ashlar(u, z, off, dk) {
    const row = Math.floor((z + 40) / 3.2);
    const col = Math.floor((u + 40 + (row & 1) * 2.5 + off) / 5.0);
    const mor = ((z + 40) % 3.2) < 0.52 || ((u + 40 + (row & 1) * 2.5 + off) % 5.0) < 0.52;
    if (mor) return dk ? "D" : "a";
    const h = (row * 7 + col * 13) & 7;
    if (dk) return h < 2 ? "a" : h < 6 ? "b" : "c";
    return h < 1 ? "b" : h < 5 ? "c" : h < 7 ? "d" : "e";
  }
  function tower(mx, my, zTop, part, showSlitX, showSlitY) {
    const r = 6.2;
    box(mx - r, my - r, 0, mx + r, my + r, zTop - 4.5, stR, part, (x, y, z, f) => {
      if (f === 5) return "d";
      const dk = f === 1;
      const u = dk ? y : x;
      if (z < 3.5 && (((Math.floor(u * 0.7) + Math.floor(z * 0.8)) % 5) === 0)) return dk ? "g" : "G";
      if (showSlitY && f === 3 && Math.abs(x - mx) < 0.9 && z > 11 && z < 19) return "V";
      if (showSlitX && f === 1 && Math.abs(y - my) < 0.9 && z > 11 && z < 19) return "V";
      if (z > zTop - 6.2) return dk ? "a" : "b";
      return ashlar(u, z, mx * 0.5, dk);
    });
    const ro = r + 1.4;
    box(mx - ro, my - ro, zTop - 4.5, mx + ro, my + ro, zTop, stR, part + 1, (x, y, z, f) => {
      if (f === 5) return (Math.abs(x - mx) < r - 0.8 && Math.abs(y - my) < r - 0.8) ? "b" : "e";
      const dk = f === 1;
      if (z < zTop - 3.0) return ((Math.floor((dk ? y : x) * 0.6) & 1) === 0) ? (dk ? "D" : "a") : (dk ? "b" : "c");
      return dk ? "b" : "d";
    });
    for (let sx = -1; sx <= 1; sx += 2) {
      for (let sy = -1; sy <= 1; sy += 2) {
        const bx = mx + sx * (ro - 1.7), by = my + sy * (ro - 1.7);
        box(bx - 1.6, by - 1.6, zTop, bx + 1.6, by + 1.6, zTop + 3.2, stR, part + 2, (x, y, z, f) => f === 5 ? "W" : f === 1 ? "b" : "d");
      }
    }
  }
  clearBuf();

  box(-22, -22, -2, 22, 22, 1.5, stR, 1, (x, y, z, f) => {
    if (f === 5) return (x + y > 22 && Math.abs(x - y) < 8) ? "c" : "d";
    if (((Math.floor(x * 0.6) + Math.floor(y * 0.6)) & 3) === 0) return f === 1 ? "g" : "G";
    return f === 1 ? "a" : "b";
  });
  box(-17, -17, 1.5, 17, 17, 19.5, stR, 4, (x, y, z, f) => {
    if (f === 5) return (Math.abs(x) < 12 && Math.abs(y) < 12) ? "b" : "d";
    const dk = f === 1;
    const u = dk ? y : x;
    if (z < 4.5 && ((Math.floor(u * 0.5) % 4) === 0)) return dk ? "g" : "G";
    if (z > 18.0) return dk ? "b" : "e";
    if (f === 3 && Math.abs(x) < 7.2 && z < 16.5) return "b";
    return ashlar(u, z, 1.5, dk);
  });
  for (let i = -9; i <= 9; i += 6) {
    box(i - 1.8, 14.5, 19.5, i + 1.8, 17.5, 22.8, stR, 5, (x, y, z, f) => f === 5 ? "e" : f === 1 ? "b" : "d");
    box(14.5, i - 1.8, 19.5, 17.5, i + 1.8, 22.8, stR, 5, (x, y, z, f) => f === 5 ? "e" : f === 1 ? "b" : "d");
    box(i - 1.8, -17.5, 19.5, i + 1.8, -14.5, 22.8, stR, 5, (x, y, z, f) => f === 5 ? "e" : f === 1 ? "b" : "d");
    box(-17.5, i - 1.8, 19.5, -14.5, i + 1.8, 22.8, stR, 5, (x, y, z, f) => f === 5 ? "e" : f === 1 ? "b" : "d");
  }
  box(-9, -9, 19.5, 9, 9, 28.5, stR, 6, (x, y, z, f) => {
    if (f === 5) return "d";
    const dk = f === 1;
    const u = dk ? y : x;
    if (Math.abs(u) < 1.2 && z > 21.5 && z < 26.5) return "V";
    return ashlar(u, z, 3, dk);
  });
  for (let i = -7; i <= 7; i += 7) {
    box(i - 1.6, 7.2, 28.5, i + 1.6, 9.6, 31.2, stR, 7, (x, y, z, f) => f === 5 ? "W" : f === 1 ? "b" : "d");
    box(7.2, i - 1.6, 28.5, 9.6, i + 1.6, 31.2, stR, 7, (x, y, z, f) => f === 5 ? "W" : f === 1 ? "b" : "d");
  }
  tower(-16.5, -16.5, 30.0, 10, false, false);
  tower(-16.5,  16.5, 27.5, 14, false, true);
  tower( 16.5, -16.5, 27.5, 18, true, false);
  tower( 16.5,  16.5, 26.0, 22, true, true);
  box(-8.5, 15.5, 1.5, 8.5, 20.5, 18.0, stR, 30, (x, y, z, f) => {
    if (f === 5) return "W";
    if (f === 1) return ashlar(y, z, 0, true);
    const inArch = (Math.abs(x) < 5.0 && z < 10.5) || (Math.hypot(x, z - 10.5) < 5.0 && z >= 10.5);
    if (inArch) return "V";
    const rim = (Math.abs(x) < 6.5 && z < 10.5) || (Math.hypot(x, z - 10.5) < 6.5 && z >= 10.5);
    if (rim) return "W";
    return ashlar(x, z, 2, false);
  });
  for (const gx of [-6.8, -2.3, 2.3, 6.8]) {
    box(gx - 1.3, 18.4, 18.0, gx + 1.3, 20.6, 20.6, stR, 31, (x, y, z, f) => f === 5 ? "W" : "e");
  }
  for (const tx of [-7.0, 7.0]) {
    dot3(tx, 21.0, 10.2, "H", 0, 32, 1, 0.3);
    dot3(tx, 21.0, 9.2, "D", 0, 32, 1, 0.3);
  }
  saveStatic();

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    loadStatic();

    const ph = (t / 48) * Math.PI * 2;
    const gateLift = Math.sin(ph) * 2.2 + 2.2;
    for (let x = -4.2; x <= 4.2; x += 0.7) {
      const archTop = 10.5 + Math.sqrt(Math.max(0, 22.0 - x * x));
      for (let z = 2.0 + gateLift; z <= Math.min(archTop - 0.5, 14.0); z += 0.7) {
        const isVert = Math.abs(((x + 10) % 2.1) - 1.0) < 0.45;
        const isHorz = ((z - gateLift) % 2.7) < 0.58;
        if (isVert || isHorz) {
          dot3(x, 19.9, z, isVert && (z - gateLift) < 3.2 ? "m" : (isHorz ? "j" : "i"), 0, 35, 1, 0.35);
        }
      }
    }
    const fl = (t & 3) < 2;
    for (const tx of [-7.0, 7.0]) {
      dot3(tx, 21.0, 11.4, fl ? "y" : "Y", 0, 36, 1, 0.4);
      dot3(tx, 21.0, 12.2, fl ? "Y" : "P", 0, 36, 1, 0.4);
    }
    const waveFlag = (px, py, zBase, phOff) => {
      line3(px, py, zBase, px, py, zBase + 13.0, "j", 0, 60, 1, 0.4);
      dot3(px, py, zBase + 13.6, "Y", 0, 61, 1, 0.5);
      for (let u = 0; u <= 9.5; u += 0.55) {
        const f = u / 9.5;
        const w = Math.sin(ph * 2 + phOff - f * 4.5) * (0.35 + f * 1.2);
        const h = (1 - f * 0.7) * 3.0;
        for (let dz = -h; dz <= h; dz += 0.6) {
          dot3(px + u * 0.85, py - u * 0.85 + w * 0.4, zBase + 10.2 + dz + w * 0.5,
            dz > h * 0.35 ? "p" : (dz < -h * 0.4 ? "r" : (w > 0.3 ? "P" : "R")), 0, 62, 0, 0.55);
        }
      }
    };
    waveFlag(-16.5, 16.5, 30.5, 0);
    waveFlag(16.5, -16.5, 30.5, 1.4);
    flush(3.4, true, INK);
    return canvas;
  };
})();
return fortress_citadel_iso;
},
function(){
const wizard_tower_iso = (() => {
  // 魔導師の尖塔　12fps・48コマ（アイソメトリック）
  const pal = {"K":"#1a1a2e","D":"#2f2b3d","a":"#444056","b":"#5c5872","c":"#7b7892","d":"#9ea0b6","e":"#c5cad9","W":"#ffffff","n":"#1d284c","N":"#294077","B":"#3a62ab","L":"#578cd6","A":"#8ec2f5","g":"#3c6138","G":"#618f47","H":"#5c2f2a","y":"#fff099","Y":"#ffc844","O":"#de982b","v":"#6529a8","V":"#9e47e0","P":"#d48cff","p":"#f6dcff","q":"#3d8cf0","Q":"#78ccff","C":"#dcf7ff"};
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
  let S = 0.7, CX = 42, CY = 62;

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
  const rfR = ["n","N","B","L","A"];
  clearBuf();

  cyl(0, 0, -2, 2.5, 19.5, 18.5, stR, 1, { fn: (x, y, z, nx, ny, nz, nd, f) => {
    if (f === 5) return (Math.hypot(x, y) > 16.5) ? "d" : "c";
    if (((Math.floor(Math.atan2(y, x) * 6 + 10) % 4) === 0)) return nd > 0 ? "G" : "g";
    return sh(stR, nd, Math.round(x), Math.round(y));
  }});
  cyl(0, 0, 2.5, 5.5, 15.8, 14.8, stR, 2, { fn: (x, y, z, nx, ny, nz, nd, f) => f === 5 ? "d" : sh(stR, nd, 0, 0) });
  cyl(0, 0, 5.5, 38.0, 12.2, 10.6, stR, 5, { fn: (x, y, z, nx, ny, nz, nd, f) => {
    if (f === 5) return "b";
    const ang = Math.atan2(y, x);
    const row = Math.floor(z / 3.4);
    const morZ = (z % 3.4) < 0.52;
    const morA = (Math.abs((ang * 5.2 + row * 1.3 + 20) % 1.0) < 0.14);
    if (z > 35.8) return "a";
    if (morZ || morA) return "D";
    if (z < 11.5 && ang > 0.9 && ang < 1.65) return "H";
    return sh(stR, nd + (((row + Math.floor(ang * 5)) & 1) ? 0.08 : -0.05), 0, 0);
  }});
  for (let i = 0; i <= 18; i++) {
    const a = 0.25 + (i / 18) * Math.PI * 1.15;
    const rr = 13.8 - (i / 18) * 1.6;
    const sx = Math.cos(a) * rr, sy = Math.sin(a) * rr;
    const sz = 5.5 + i * 1.45;
    box(sx - 2.3, sy - 2.3, sz - 2.2, sx + 2.3, sy + 2.3, sz, stR, 10 + (i & 1), (x, y, z, f) => {
      if (f === 5) return "e";
      if (z < sz - 1.3) return "a";
      return f === 1 ? "b" : "d";
    });
  }
  cyl(0, 0, 36.8, 41.2, 11.6, 14.5, stR, 20, { fn: (x, y, z, nx, ny, nz, nd, f) => {
    if (f === 5) return "d";
    if (z < 38.6 && ((Math.floor(Math.atan2(y, x) * 12) & 1) === 0)) return "D";
    return sh(stR, nd, 0, 0);
  }});
  cyl(0, 0, 41.2, 43.2, 16.6, 16.1, ["O","Y","y"], 22, { nk: 1 });
  cyl(0, 0, 43.0, 65.5, 16.8, 0.8, rfR, 25, { fn: (x, y, z, nx, ny, nz, nd) => {
    const ang = Math.atan2(y, x);
    const tier = Math.floor(z / 3.2);
    if ((z % 3.2) < 0.55) return "n";
    const rib = Math.abs(((ang * 6.5 + tier * 0.5 + 30) % 1.0)) < 0.14;
    if (rib && nd < 0.45) return "N";
    return sh(rfR, nd + (nd > 0.35 ? 0.14 : 0), 0, 0);
  }});
  cyl(0, 0, 64.2, 67.5, 2.2, 0.9, ["O","Y","y"], 30, { nk: 1 });
  saveStatic();

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    loadStatic();

    const ph = (t / 48) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    const wp = pxProj(8.4, 8.4, 25.0);
    puff2(wp[0], wp[1], 4.5, 4.7, "O", "K", 50, 40, 1);
    puff2(wp[0], wp[1], 3.3, 3.5, pulse > 0.4 ? "Q" : "q", "q", 51, 41, 1);
    star2(wp[0], wp[1], pulse > 0.6 ? "W" : "C", 2, 52);
    put(Math.round(wp[0] - 1), Math.round(wp[1] - 1), 53, "W", 41, 1);
    put(Math.round(wp[0] + 1), Math.round(wp[1] - 1), 53, "C", 41, 1);
    put(Math.round(wp[0] - 1), Math.round(wp[1] + 1), 53, "C", 41, 1);
    put(Math.round(wp[0] + 1), Math.round(wp[1] + 1), 53, "C", 41, 1);
    const wp2 = pxProj(10.5, -2.5, 29.0);
    puff2(wp2[0], wp2[1], 1.3, 2.3, pulse > 0.5 ? "C" : "Q", "q", 50, 42, 1);
    const cyB = 73.5 + Math.sin(ph) * 1.5;
    const cp = pxProj(0, 0, cyB);
    const sx = cp[0], sy = cp[1];
    for (let dy = -6; dy <= 6; dy++) {
      const hw = Math.round((1 - Math.abs(dy) / 6.5) * 4.0);
      for (let dx = -hw; dx <= hw; dx++) {
        const c = (dx < 0 && dy < 0) ? (pulse > 0.45 ? "W" : "p") : (dx <= 0 ? "P" : (dy > 1 ? "v" : "V"));
        put(Math.round(sx + dx), Math.round(sy + dy), 900, c, 80, 0);
      }
    }
    for (let i = 0; i < 3; i++) {
      const a = ph + (i * Math.PI * 2) / 3;
      const ox = sx + Math.cos(a) * (7.2 + pulse * 1.2);
      const oy = sy + Math.sin(a) * 2.6;
      star2(ox, oy, i === 0 && pulse > 0.5 ? "W" : (i & 1 ? "p" : "Q"), (i === ((t / 8) | 0) % 3) ? 1 : 0, 910);
    }
    flush(3.6, true, INK);
    return canvas;
  };
})();
return wizard_tower_iso;
},
function(){
const guild_hall_iso = (() => {
  // 冒険者ギルド会館　12fps・48コマ（アイソメトリック）
  const pal = {"K":"#261522","D":"#433e54","a":"#5c5872","b":"#7b7892","c":"#9ea0b6","d":"#c5cad9","w":"#828da6","x":"#adb7cc","q":"#d4dce8","W":"#f2f6fc","h":"#5c2f2a","H":"#824632","J":"#a86240","T":"#cc7a44","r":"#5e192d","R":"#8e1f36","E":"#c22d3e","P":"#e8514d","p":"#ff8c78","g":"#2a7bb0","G":"#54b7e8","C":"#b8f0ff","Y":"#ffca4d","y":"#fff7ba","O":"#f28c28","s":"#dfe6f2","S":"#f7faff","m":"#3a4159","M":"#586480"};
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
  let S = 0.77, CX = 41, CY = 54;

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
  const plR = ["w","x","q","W"];
  const rfR = ["r","R","E","P","p"];
  function timberWall(u, z, uHalf, z0, z1, dk) {
    if (z < z0 + 1.2 || z > z1 - 1.3) return dk ? "h" : "H";
    if (Math.abs(u) > uHalf - 1.4 || Math.abs(u) < 0.8) return dk ? "h" : "H";
    if (Math.abs(Math.abs(u) - (z - z0) * 0.9) < 0.8 && z < z0 + 9) return dk ? "h" : "J";
    return dk ? "x" : "W";
  }
  clearBuf();

  box(-20, -16, -2, 20, 16, 6.2, stR, 1, (x, y, z, f) => {
    if (f === 5) return "d";
    const dk = f === 1;
    const u = dk ? y : x;
    if (z > 5.0) return dk ? "b" : "d";
    const r = Math.floor((z + 10) / 2.6);
    if (((z + 10) % 2.6) < 0.5 || ((u + 30 + (r & 1) * 2.5) % 5.0) < 0.5) return dk ? "D" : "a";
    return sh(stR, (dk ? 0.05 : 0.45) + ((r + Math.floor(u / 5)) & 1) * 0.12, 0, 0);
  });
  box(-18, -14, 6.2, 18, 14, 29.0, plR, 5, (x, y, z, f) => {
    if (f === 5) return "q";
    const dk = f === 1;
    if (z > 16.5 && z < 18.6) return dk ? "h" : "H";
    if (f === 3) {
      if (Math.abs(x) < 5.0 && z < 16.0) {
        if (Math.abs(x) > 3.8 || z > 14.8) return "h";
        if (Math.abs(x) < 0.55) return "h";
        return ((Math.floor(x * 1.4) & 1) === 0) ? "J" : "H";
      }
      if (Math.abs(x) > 7.5 && Math.abs(x) < 14.2 && z > 8.8 && z < 14.6) {
        if (Math.abs(x) < 8.4 || Math.abs(x) > 13.3 || z < 9.6 || z > 13.8) return "h";
        if (Math.abs(z - 11.7) < 0.5 || Math.abs(Math.abs(x) - 10.8) < 0.5) return "h";
        return (x < 0 && z > 11.7) ? "C" : (z > 11.7 ? "y" : "Y");
      }
      if (z > 20.5 && z < 26.2) {
        for (const wx of [-11.0, 0, 11.0]) {
          if (Math.abs(x - wx) < 3.1) {
            if (Math.abs(x - wx) > 2.3 || z < 21.3 || z > 25.4) return "h";
            if (Math.abs(x - wx) < 0.45 || Math.abs(z - 23.3) < 0.45) return "h";
            return (z > 23.3) ? "y" : "Y";
          }
        }
      }
      return timberWall(x, z, 18, z > 17.5 ? 18.5 : 6.2, z > 17.5 ? 29.0 : 16.6, false);
    }
    if (z > 20.5 && z < 26.2 && Math.abs(y) < 3.8) {
      if (Math.abs(y) > 2.9 || z < 21.3 || z > 25.4) return "h";
      if (Math.abs(y) < 0.45 || Math.abs(z - 23.3) < 0.45) return "h";
      return "O";
    }
    if (z > 9.0 && z < 14.5 && Math.abs(y) > 3.5 && Math.abs(y) < 9.5) {
      if (Math.abs(y) < 4.3 || Math.abs(y) > 8.7 || z < 9.8 || z > 13.7) return "h";
      return "G";
    }
    return timberWall(y, z, 14, z > 17.5 ? 18.5 : 6.2, z > 17.5 ? 29.0 : 16.6, true);
  });
  tri([18, -14, 29], [18, 14, 29], [18, 0, 48.0], plR, 6, { two: true, fn: (x, y, z) => {
    if (Math.abs(y) < 1.1 || Math.abs(z - 29) < 1.2) return "h";
    if (Math.abs(y) < 3.2 && z > 33 && z < 39) return (Math.abs(y) > 2.3 || z < 34 || z > 38) ? "h" : "G";
    return "x";
  }});
  tri([-18, 14, 29], [-18, -14, 29], [-18, 0, 48.0], plR, 6, { two: true });
  function shingle(x, y, z, nx, ny, nz, nd) {
    const row = Math.floor((z + 10) / 3.0);
    if (((z + 10) % 3.0) < 0.58) return nd > 0.25 ? "R" : "r";
    if (((x + 30 + (row & 1) * 1.9) % 4.0) < 0.5) return nd > 0.25 ? "R" : "r";
    if (nd > 0.25) return (z > 44.5 || x < -17.5) ? "p" : ((row & 1) ? "P" : "E");
    return (row & 1) ? "E" : "R";
  }
  quad([-21.5, 17.5, 26.2], [21.5, 17.5, 26.2], [21.5, 0, 49.0], [-21.5, 0, 49.0], rfR, 20, { two: true, fn: shingle });
  quad([-21.5, 0, 49.0], [21.5, 0, 49.0], [21.5, -17.5, 26.2], [-21.5, -17.5, 26.2], rfR, 21, { two: true, fn: shingle });
  line3(-22.0, 0, 49.3, 22.0, 0, 49.3, "Y", 1, 23, 0, 0.35);
  quad([-7.2, 17.8, 17.6], [0, 17.8, 23.6], [0, 14.0, 23.6], [-7.2, 14.0, 17.6], rfR, 25, { two: true, fn: shingle });
  quad([0, 17.8, 23.6], [7.2, 17.8, 17.6], [7.2, 14.0, 17.6], [0, 14.0, 23.6], rfR, 26, { two: true, fn: shingle });
  tri([-5.5, 17.5, 17.8], [5.5, 17.5, 17.8], [0, 17.5, 22.4], plR, 24, { two: true, fn: () => "q" });
  box(-6.0, 16.0, -2, 6.0, 20.5, 3.0, stR, 2, (x, y, z, f) => f === 5 ? "S" : f === 1 ? "b" : "c");
  box(9.5, -12.5, 35.0, 15.8, -6.2, 52.5, stR, 30, (x, y, z, f) => {
    if (f === 5) return "D";
    if (z > 50.2) return f === 1 ? "b" : "d";
    return ((Math.floor(z / 2.6) & 1) === 0) ? (f === 1 ? "a" : "c") : (f === 1 ? "b" : "d");
  });
  box(8.8, -13.2, 52.0, 16.5, -5.5, 54.4, stR, 31, (x, y, z, f) => f === 5 ? "D" : f === 1 ? "b" : "d");
  saveStatic();

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    loadStatic();

    const ph = (t / 48) * Math.PI * 2;
    const sw = Math.sin(ph * 2) * 1.1;
    const sp = pxProj(sw * 0.5, 19.0, 19.2);
    put(Math.round(sp[0]), Math.round(sp[1] - 2), 205, "m", 60, 1);
    puff2(sp[0], sp[1], 2.7, 2.7, "E", "Y", 206, 61, 1);
    put(Math.round(sp[0]), Math.round(sp[1] - 1), 207, "S", 61, 1);
    put(Math.round(sp[0]), Math.round(sp[1]), 207, "Y", 61, 1);
    put(Math.round(sp[0]), Math.round(sp[1] + 1), 207, "G", 61, 1);
    const chp = pxProj(12.6, -9.4, 55.2);
    for (let i = 0; i < 3; i++) {
      const u = ((t / 48) + i / 3) % 1;
      const rx = chp[0] + u * 5.0 + Math.sin(u * Math.PI * 2 + i) * 1.0;
      const ry = chp[1] - u * 11.5;
      ring2(rx, ry, 2.0 + u * 1.8, 1.3 + u * 1.1, u < 0.5 ? "S" : "d", 850, 70, 1, 0.56);
    }
    flush(3.4, true, INK);
    return canvas;
  };
})();
return guild_hall_iso;
},
function(){
const blacksmith_shop_iso = (() => {
  // 鍛冶屋の工房　12fps・48コマ（アイソメトリック）
  const pal = {"K":"#221c2c","D":"#2f2b3d","a":"#444056","b":"#5c5870","c":"#7b7892","d":"#9ea0b6","e":"#c5cad9","W":"#f2f6fc","n":"#26293a","N":"#3a4159","s":"#545f7d","S":"#7785a6","A":"#a7b6d4","h":"#5c2f2a","H":"#824632","J":"#a86240","r":"#783238","R":"#b8252b","O":"#eb5e28","Y":"#ffa834","y":"#fff49c","B":"#1f1018","g":"#3c6138","G":"#618f47"};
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
  let S = 0.77, CX = 40, CY = 53;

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
  const slR = ["n","N","s","S","A"];
  function stone(u, z, dk) {
    const r = Math.floor((z + 10) / 2.8);
    if (((z + 10) % 2.8) < 0.5 || ((u + 30 + (r & 1) * 2.3) % 4.6) < 0.5) return dk ? "D" : "a";
    return ((r + Math.floor(u / 4.6)) & 1) ? (dk ? "b" : "d") : (dk ? "a" : "c");
  }
  clearBuf();

  box(-22, -16, -2, 22, 20, 2.2, stR, 1, (x, y, z, f) => {
    if (f === 5) return (x > 6 && y > 6) ? "b" : "c";
    return f === 1 ? "a" : "b";
  });
  box(-20, -13, 2.2, 5, 13, 20.5, stR, 4, (x, y, z, f) => {
    if (f === 5) return "b";
    const dk = f === 1;
    if (f === 3 && x > -13 && x < -4 && z < 15.5) {
      if (x < -11.8 || x > -5.2 || z > 14.2) return "h";
      return ((Math.floor(x * 1.5) & 1) === 0) ? "H" : "J";
    }
    if (f === 3 && x > -2.5 && x < 2.5 && z > 9.5 && z < 15.0) {
      if (Math.abs(x) < 0.4 || Math.abs(z - 12.2) < 0.4) return "n";
      return "O";
    }
    if (z < 4.5 && ((Math.floor((dk ? y : x) * 0.6) % 4) === 0)) return dk ? "g" : "G";
    return stone(dk ? y : x, z, dk);
  });
  function slate(x, y, z, nx, ny, nz, nd) {
    const r = Math.floor((y + 20) / 3.4);
    if (((y + 20) % 3.4) < 0.55) return "N";
    if (((x + 30 + (r & 1) * 2.1) % 4.4) < 0.45) return "s";
    return (r & 1) ? "A" : "S";
  }
  quad([-22.5, 16.0, 17.5], [7.2, 16.0, 17.5], [7.2, -15.5, 29.0], [-22.5, -15.5, 29.0], slR, 15, { two: true, fn: slate });
  quad([-22.5, -15.5, 29.0], [7.2, -15.5, 29.0], [7.2, -13.0, 20.0], [-22.5, -13.0, 20.0], stR, 14, { two: true });
  tri([-20, -13, 20.5], [-20, 13, 18.0], [-20, -13, 27.5], stR, 13, { two: true });
  box(3.0, -9.0, 2.2, 19.5, 14.5, 22.0, stR, 20, (x, y, z, f) => {
    if (f === 5) return "c";
    const dk = f === 1;
    if (f === 3) {
      const hx = x - 11.2, hz = z - 9.0;
      const inMouth = (Math.abs(hx) < 5.6 && z < 9.0 && z > 3.2) || (Math.hypot(hx, hz) < 5.6 && z >= 9.0);
      if (inMouth) return "B";
      const rim = (Math.abs(hx) < 7.0 && z < 9.0 && z > 2.4) || (Math.hypot(hx, hz) < 7.0 && z >= 9.0);
      if (rim) return (z < 11.0) ? "r" : "a";
    }
    return stone(dk ? y : x, z, dk);
  });
  box(6.0, -6.0, 22.0, 16.5, 6.0, 42.5, stR, 22, (x, y, z, f) => {
    if (f === 5) return "B";
    if (z > 39.5) return f === 1 ? "a" : "c";
    return stone(f === 1 ? y : x, z, f === 1);
  });
  box(4.8, -7.2, 41.8, 17.7, 7.2, 44.8, stR, 23, (x, y, z, f) => f === 5 ? "B" : f === 1 ? "b" : "d");
  cyl(-8.0, 17.2, 2.2, 6.2, 2.4, 2.1, ["h","H","J"], 30);
  box(-10.5, 16.0, 6.2, -5.5, 18.4, 8.6, slR, 31, (x, y, z, f) => f === 5 ? "A" : f === 1 ? "s" : "S");
  cyl(-16.5, 16.8, 2.2, 7.8, 2.5, 2.4, ["h","H","J"], 32, { fn: (x, y, z, nx, ny, nz, nd, f) => f === 5 ? "S" : (z > 6.2 || z < 3.4 ? "n" : sh(["h","H","J"], nd, 0, 0)) });
  saveStatic();

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    loadStatic();

    const ph = (t / 48) * Math.PI * 2;
    const flick = 0.5 + 0.5 * Math.sin(ph * 6);
    const fl2 = Math.sin(ph * 4 + 1.0);
    for (let x = 6.2; x <= 16.2; x += 0.9) {
      for (let z = 3.6; z <= 12.2; z += 0.9) {
        const dx = (x - 11.2) / 5.0, dz = (z - 4.0) / 8.0;
        const d = Math.abs(dx) + dz * 1.1;
        if (d > 1.15 - flick * 0.15) continue;
        const c = (dz < 0.25 && Math.abs(dx) < 0.45) ? "y" : (d < 0.55 ? "Y" : (d < 0.85 ? "O" : "R"));
        dot3(x, 14.9, z + (dz > 0.3 ? fl2 * 0.6 : 0), c, 0, 40, 1, 0.3);
      }
    }
    const hp = pxProj(11.2, 16.5, 2.5);
    puff2(hp[0], hp[1], 4.2, 1.5, flick > 0.5 ? "O" : "R", null, 30, 41, 1);
    const cp = pxProj(11.2, 0.0, 45.6);
    for (let i = 0; i < 4; i++) {
      const u = ((t / 48) + i * 0.25) % 1;
      const sx = cp[0] + u * 6.5 + Math.sin(u * Math.PI * 2 + i) * 1.3;
      const sy = cp[1] - u * 15.0;
      const r = 2.4 + u * 2.3;
      puff2(sx, sy, r, r * 0.72, u < 0.45 ? "e" : "d", "b", 880, 70, 1);
    }
    for (let i = 0; i < 3; i++) {
      const u = ((t / 48) * 2 + i * 0.33) % 1;
      const sx = cp[0] + (i - 1) * 2.4 + u * 5.0;
      const sy = cp[1] - u * 12.5 - Math.sin(u * Math.PI) * 1.8;
      put(Math.round(sx), Math.round(sy), 900, u < 0.4 ? "y" : "O", 75, 1);
    }
    flush(3.4, true, INK);
    return canvas;
  };
})();
return blacksmith_shop_iso;
},
function(){
const tavern_inn_iso = (() => {
  // 酒場兼宿屋　12fps・48コマ（アイソメトリック）
  const pal = {"K":"#261522","D":"#4a3f4a","a":"#6d5e64","b":"#928284","c":"#b9a8a4","d":"#ddd0c6","p":"#968696","q":"#c8b8b6","Q":"#e9d8c4","W":"#fff2df","h":"#4d2424","H":"#753828","J":"#a35432","T":"#cc7a44","U":"#c4864b","r":"#4d222e","R":"#783238","E":"#a64742","e":"#cc6754","L":"#eba869","O":"#f28c28","Y":"#ffca4d","y":"#fff7ba","S":"#f2f6fc","s":"#9ea0b6"};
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
  let S = 0.78, CX = 41, CY = 52;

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
  const rfR = ["r","R","E","e","L"];
  clearBuf();

  box(-19, -15, -2, 19, 15, 5.5, stR, 1, (x, y, z, f) => {
    if (f === 5) return "d";
    const dk = f === 1;
    const u = dk ? y : x;
    const r = Math.floor((z + 5) / 2.5);
    if (((z + 5) % 2.5) < 0.48 || ((u + 30 + (r & 1) * 2.2) % 4.5) < 0.48) return dk ? "D" : "a";
    return dk ? "b" : "c";
  });
  box(-16.5, -13.0, 5.5, 16.5, 13.0, 17.5, ["h","H","J","T"], 4, (x, y, z, f) => {
    if (f === 5) return "H";
    if (f === 3) {
      if (Math.abs(x) < 4.5 && z < 15.2) {
        if (Math.abs(x) > 3.5 || z > 14.2) return "h";
        return Math.abs(x + 2.0) < 0.7 && Math.abs(z - 10.0) < 0.7 ? "Y" : ((Math.floor(x * 1.4) & 1) ? "H" : "J");
      }
      if (Math.abs(x) > 6.5 && Math.abs(x) < 13.5 && z > 8.2 && z < 14.5) {
        if (Math.abs(x) < 7.4 || Math.abs(x) > 12.6 || z < 9.0 || z > 13.7) return "h";
        if (Math.abs(z - 11.4) < 0.48 || Math.abs(Math.abs(x) - 10.0) < 0.48) return "h";
        return "Y";
      }
      return (Math.abs(x) > 14.6 || Math.abs(x) < 5.5 || z > 16.0) ? "h" : "Q";
    }
    if (Math.abs(y) < 4.5 && z > 8.5 && z < 14.2) {
      if (Math.abs(y) > 3.6 || z < 9.3 || z > 13.4) return "h";
      return "O";
    }
    return (Math.abs(y) > 11.0 || z > 16.0) ? "h" : "q";
  });
  box(-18.8, -14.8, 17.5, 18.8, 14.8, 30.5, ["p","q","Q","W"], 8, (x, y, z, f) => {
    if (f === 5) return "q";
    const dk = f === 1;
    const u = dk ? y : x;
    if (z < 19.0 || z > 28.8) return dk ? "h" : "H";
    if (Math.abs(u) > (dk ? 13.0 : 16.8)) return dk ? "h" : "H";
    if (f === 3) {
      if (Math.abs(x + 9.0) < 3.4 && z > 21.0 && z < 26.8) {
        if (Math.abs(x + 9.0) > 2.6 || z < 21.8 || z > 26.0) return "h";
        if (Math.abs(x + 9.0) < 0.45 || Math.abs(z - 23.9) < 0.45) return "h";
        return "Y";
      }
      if (Math.abs(x - 9.0) < 3.4 && z > 21.0 && z < 26.8) {
        if (Math.abs(x - 9.0) > 2.6 || z < 21.8 || z > 26.0) return "h";
        if (Math.abs(x - 9.0) < 0.45 || Math.abs(z - 23.9) < 0.45) return "h";
        return "Y";
      }
      if (Math.abs(x) < 1.0) return "H";
      return "W";
    }
    if (Math.abs(y) < 3.2 && z > 21.0 && z < 26.8) {
      if (Math.abs(y) > 2.4 || z < 21.8 || z > 26.0) return "h";
      return "O";
    }
    return "q";
  });
  tri([18.8, -14.8, 30.5], [18.8, 14.8, 30.5], [18.8, 0, 48.0], ["q","Q"], 10, { two: true, fn: (x, y, z) => (Math.abs(y) < 1.0 ? "h" : (Math.abs(y) < 2.8 && z > 34 && z < 39.5 ? "O" : "q")) });
  tri([-18.8, 14.8, 30.5], [-18.8, -14.8, 30.5], [-18.8, 0, 48.0], ["q","Q"], 10, { two: true });
  function roofTile(x, y, z, nx, ny, nz, nd) {
    const row = Math.floor((z + 10) / 2.8);
    if (((z + 10) % 2.8) < 0.5) return nd > 0.25 ? "E" : "r";
    if (((x + 30 + (row & 1) * 1.8) % 3.8) < 0.45) return "R";
    return sh(rfR, nd + 0.08, 0, 0);
  }
  quad([-22, 18.2, 27.6], [22, 18.2, 27.6], [22, 0, 49.0], [-22, 0, 49.0], rfR, 20, { two: true, fn: roofTile });
  quad([-22, 0, 49.0], [22, 0, 49.0], [22, -18.2, 27.6], [-22, -18.2, 27.6], rfR, 21, { two: true, fn: roofTile });
  line3(-22.4, 0, 49.3, 22.4, 0, 49.3, "L", 1, 22, 0, 0.3);
  box(-6.8, 12.0, 29.0, 6.8, 17.5, 36.8, ["q","Q","W"], 24, (x, y, z, f) => {
    if (f === 3 && Math.abs(x) < 3.4 && z > 30.2 && z < 35.8) {
      if (Math.abs(x) > 2.6 || z < 31.0 || z > 35.0) return "h";
      if (Math.abs(x) < 0.45 || Math.abs(z - 33.0) < 0.45) return "h";
      return "y";
    }
    return f === 1 ? "h" : "W";
  });
  quad([-8.2, 18.8, 35.5], [0, 18.8, 43.2], [0, 9.0, 43.2], [-8.2, 9.0, 35.5], rfR, 25, { two: true, fn: roofTile });
  quad([0, 18.8, 43.2], [8.2, 18.8, 35.5], [8.2, 9.0, 35.5], [0, 9.0, 43.2], rfR, 26, { two: true, fn: roofTile });
  box(-5.5, 13.0, -2, 5.5, 18.0, 2.5, stR, 2, (x, y, z, f) => f === 5 ? "d" : "b");
  cyl(-12.5, 16.5, 2.2, 7.6, 2.4, 2.3, ["h","H","J"], 28, { fn: (x, y, z, nx, ny, nz, nd, f) => f === 5 ? "H" : (z < 3.5 || z > 6.2 ? "D" : sh(["h","H","J"], nd, 0, 0)) });
  box(-14.5, -11.5, 34, -8.5, -5.5, 52.0, stR, 30, (x, y, z, f) => f === 5 ? "D" : (z > 49.5 ? "c" : f === 1 ? "a" : "c"));
  saveStatic();

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    loadStatic();

    const ph = (t / 48) * Math.PI * 2;
    const flick = Math.sin(ph * 4) > 0;
    for (const [wx, wy, wz] of [[-9.0, 15.0, 23.9], [9.0, 15.0, 23.9], [0, 17.8, 33.0]]) {
      const wp = pxProj(wx, wy, wz);
      put(Math.round(wp[0] - 1), Math.round(wp[1] - 1), 220, flick ? "y" : "Y", 40, 1);
      put(Math.round(wp[0] + 1), Math.round(wp[1] + 1), 220, flick ? "Y" : "O", 40, 1);
    }
    line3(16.5, 10.5, 18.8, 22.8, 10.5, 18.8, "D", 0, 50, 1, 0.3);
    const sw = Math.sin(ph * 2) * 2.2;
    const sp = pxProj(22.2, 10.5 + sw * 0.65, 14.0);
    const hook = pxProj(22.2, 10.5, 18.6);
    puff2(hook[0], hook[1] + 1.5, 0.5, 1.0, "D", null, 320, 51, 1);
    puff2(sp[0], sp[1], 3.3, 3.3, "Y", "J", 321, 52, 1);
    puff2(sp[0], sp[1], 1.8, 1.8, "H", "J", 322, 53, 1);
    put(Math.round(sp[0]), Math.round(sp[1] - 1), 323, "y", 53, 1);
    const ch = pxProj(-11.5, -8.5, 53.0);
    for (let i = 0; i < 3; i++) {
      const u = ((t / 48) + i / 3) % 1;
      puff2(ch[0] + u * 5.0 + Math.sin(u * Math.PI * 2 + i) * 1.2, ch[1] - u * 13.0, 2.0 + u * 1.7, 1.4 + u * 1.1, "S", "s", 880, 70, 1);
    }
    flush(3.4, true, INK);
    return canvas;
  };
})();
return tavern_inn_iso;
},
function(){
const alchemy_shop_iso = (() => {
  // 魔法薬屋　12fps・48コマ（アイソメトリック）
  const pal = {"K":"#241428","D":"#2f2b3d","a":"#444056","b":"#5c5870","c":"#797791","d":"#9a9ab3","u":"#2d1b44","U":"#48286b","v":"#6d3d99","V":"#995dc4","P":"#cc92eb","p":"#968696","q":"#c8b8b6","Q":"#e9d8c4","W":"#fff2df","h":"#5c2f2a","H":"#824632","J":"#a86240","Y":"#e6b46e","g":"#4d8c70","G":"#78bd96","m":"#abe3bc","M":"#ddffdf","r":"#e3494a","R":"#ff8578","b1":"#2e95a1","B":"#65d1d4","C":"#ccfaff","l":"#8cf0ac","w":"#ffffff","y":"#fff099"};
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
  let S = 0.79, CX = 41, CY = 52;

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
  const rfR = ["u","U","v","V","P"];
  function purpTile(x, y, z, nx, ny, nz, nd) {
    const r = Math.floor((z + 10) / 3.0);
    if (((z + 10) % 3.0) < 0.55) return nd > 0.2 ? "v" : "u";
    if (((x + 30 + (r & 1) * 1.9) % 4.0) < 0.45) return "U";
    return nd > 0.25 ? ((r & 1) ? "P" : "V") : ((r & 1) ? "v" : "U");
  }
  clearBuf();

  box(-18, -14, -2, 18, 15, 5.2, stR, 1, (x, y, z, f) => {
    if (f === 5) return "d";
    const dk = f === 1;
    const r = Math.floor((z + 5) / 2.4);
    if (((z + 5) % 2.4) < 0.45 || (((dk ? y : x) + 30 + (r & 1) * 2.2) % 4.5) < 0.45) return dk ? "D" : "a";
    return dk ? "b" : "c";
  });
  box(-16, -12, 5.2, 16, 12, 23.0, ["p","q","Q","W"], 4, (x, y, z, f) => {
    if (f === 5) return "q";
    const dk = f === 1;
    if (z > 21.2 || z < 6.4 || Math.abs(dk ? y : x) > (dk ? 10.6 : 14.5)) return dk ? "h" : "H";
    if (f === 3 && x > -13.0 && x < -4.5 && z < 18.8) {
      if (x < -11.9 || x > -5.6 || z > 17.6) return "h";
      if (Math.hypot(x + 8.75, z - 14.0) < 1.8) return "B";
      return "U";
    }
    return dk ? "q" : "W";
  });
  // Prominent projecting rounded bay pane for potion display
  cyl(6.2, 13.0, 7.8, 20.4, 6.2, 6.2, ["h","H","J"], 10, { fn: (x, y, z, nx, ny, nz, nd, f) => {
    if (f === 5) return "U";
    if (z < 9.4 || z > 18.8) return "h";
    if (y > 0.0 && Math.abs(x) < 5.3) return Math.abs(x) < 0.45 ? "h" : "u";
    return "H";
  }});
  // Crisp hipped purple shingled roof built from solid triangles/quads (zero gaps!)
  quad([-20.5, 16.5, 21.2], [20.5, 16.5, 21.2], [3.5, 0, 46.8], [-3.5, 0, 46.8], rfR, 20, { two: true, fn: purpTile });
  quad([-20.5, -16.5, 21.2], [20.5, -16.5, 21.2], [3.5, 0, 46.8], [-3.5, 0, 46.8], rfR, 21, { two: true, fn: purpTile });
  tri([20.5, 16.5, 21.2], [20.5, -16.5, 21.2], [3.5, 0, 46.8], rfR, 22, { two: true, fn: purpTile });
  tri([-20.5, -16.5, 21.2], [-20.5, 16.5, 21.2], [-3.5, 0, 46.8], rfR, 23, { two: true, fn: purpTile });
  line3(-20.5, 16.5, 21.2, 20.5, 16.5, 21.2, "P", 0, 24, 1, 0.3);
  line3(-3.5, 0, 46.8, 3.5, 0, 46.8, "Y", 1, 24, 0, 0.35);
  cyl(0, 0, 46.5, 50.8, 2.0, 0.6, ["H","Y","w"], 25, { nk: 1 });
  // Crooked stone chimney
  box(9.5, -10.0, 28.0, 15.0, -4.5, 36.5, stR, 30, (x, y, z, f) => f === 1 ? "a" : "c");
  box(11.0, -9.5, 36.0, 16.5, -4.0, 44.5, stR, 31, (x, y, z, f) => f === 1 ? "b" : "d");
  box(10.2, -10.3, 43.8, 17.3, -3.2, 46.2, stR, 32, (x, y, z, f) => f === 5 ? "D" : f === 1 ? "b" : "d");
  saveStatic();

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    loadStatic();

    const step = ((t / 12) | 0) % 3;
    const vials = [
      [3.0, 18.8, 12.6, "r", "R"],
      [6.2, 19.4, 13.0, "b1", "B"],
      [9.4, 18.5, 12.6, "g", "l"]
    ];
    vials.forEach(([vx, vy, vz, cDk, cHi], i) => {
      const p = pxProj(vx, vy, vz);
      puff2(p[0], p[1], 1.5, 1.8, cHi, cDk, 320, 40, 1);
      put(Math.round(p[0]), Math.round(p[1] - 2), 321, "Y", 40, 1);
      if (i === step) star2(p[0], p[1] - 1, "w", (t % 12) < 6 ? 1 : 0, 325);
    });
    const ch = pxProj(13.8, -6.8, 47.0);
    for (let i = 0; i < 3; i++) {
      const u = ((t / 48) + i / 3) % 1;
      const rx = ch[0] + u * 6.0 + Math.sin(u * Math.PI * 2) * 1.3;
      const ry = ch[1] - u * 15.0;
      ring2(rx, ry, 2.0 + u * 2.0, 1.3 + u * 1.3, u < 0.5 ? "M" : "m", 860, 70, 1, 0.58);
    }
    flush(3.4, true, INK);
    return canvas;
  };
})();
return alchemy_shop_iso;
},
function(){
const weapon_shop_iso = (() => {
  // 武器屋　12fps・48コマ（アイソメトリック）
  const pal = {"K":"#1a1a2e","D":"#2f2b3d","a":"#433e54","b":"#5c5872","c":"#7b7892","d":"#9ea0b6","e":"#c5cad9","W":"#edf4ff","n":"#181d36","N":"#253159","B":"#384c80","L":"#5470a8","A":"#84a2d4","h":"#4d2424","H":"#753828","J":"#a35432","T":"#cc7a44","U":"#eba869","O":"#f28c28","Y":"#ffca4d","y":"#fff7ba","i":"#3a4159","s":"#586480","S":"#c2cfe3","C":"#b8f0ff"};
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
  let S = 0.79, CX = 40, CY = 50;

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
  const rfR = ["n","N","B","L","A"];
  clearBuf();

  box(-20, -15, -2, 20, 18, 3.2, stR, 1, (x, y, z, f) => f === 5 ? "d" : f === 1 ? "a" : "b");
  box(-17.5, -13, 3.2, 17.5, 13, 25.5, stR, 4, (x, y, z, f) => {
    if (f === 5) return "b";
    const dk = f === 1;
    const u = dk ? y : x;
    if (f === 3 && x > -5.5 && x < 5.5 && z < 18.5) {
      if (x < -4.2 || x > 4.2 || z > 17.2) return "h";
      return "D";
    }
    if (f === 3 && x > 8.0 && x < 14.2 && z > 10.2 && z < 16.8) {
      if (x < 9.0 || x > 13.2 || z < 11.1 || z > 15.9) return "h";
      if (Math.abs(x - 11.1) < 0.4 || Math.abs(z - 13.5) < 0.4) return "h";
      return "Y";
    }
    if (f === 1 && Math.abs(y) < 4.5 && z > 10.5 && z < 17.5) {
      if (Math.abs(y) > 3.6 || z < 11.4 || z > 16.6) return "h";
      return y < 0 ? "L" : "B";
    }
    if (z > 23.5 || Math.abs(u) > (dk ? 11.5 : 16.0)) return dk ? "h" : "H";
    const r = Math.floor((z + 5) / 3.0);
    if (((z + 5) % 3.0) < 0.5 || ((u + 30 + (r & 1) * 2.5) % 5.0) < 0.5) return dk ? "D" : "a";
    return dk ? "b" : "c";
  });
  tri([17.5, -13, 25.5], [17.5, 13, 25.5], [17.5, 0, 42.5], stR, 6, { two: true, fn: () => "b" });
  tri([-17.5, 13, 25.5], [-17.5, -13, 25.5], [-17.5, 0, 42.5], stR, 6, { two: true });
  function shingle(x, y, z, nx, ny, nz, nd) {
    const r = Math.floor((z + 5) / 2.8);
    if (((z + 5) % 2.8) < 0.5) return "n";
    if (((x + 30 + (r & 1) * 2.0) % 4.0) < 0.45) return "N";
    return sh(rfR, nd + 0.08, 0, 0);
  }
  quad([-21, 16.5, 22.8], [21, 16.5, 22.8], [21, 0, 43.5], [-21, 0, 43.5], rfR, 20, { two: true, fn: shingle });
  quad([-21, 0, 43.5], [21, 0, 43.5], [21, -16.5, 22.8], [-21, -16.5, 22.8], rfR, 21, { two: true, fn: shingle });
  line3(-21.4, 0, 43.8, 21.4, 0, 43.8, "e", 1, 22, 0, 0.35);
  cyl(-12.5, 15.5, 3.2, 9.2, 2.4, 2.2, ["h","H","J"], 28, { fn: (x, y, z, nx, ny, nz, nd, f) => f === 5 ? "D" : (z < 4.5 || z > 7.8 ? "i" : sh(["h","H","J"], nd, 0, 0)) });
  line3(-12.5, 15.5, 9.0, -12.5, 15.5, 13.8, "S", 0, 29, 1, 0.3);
  line3(-14.2, 15.5, 11.4, -10.8, 15.5, 11.4, "Y", 0, 29, 1, 0.35);
  saveStatic();

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    loadStatic();

    const ph = (t / 48) * Math.PI * 2;
    const flick = 0.5 + 0.5 * Math.sin(ph * 4);
    for (let x = -3.8; x <= 3.8; x += 0.7) {
      for (let z = 3.8; z <= 16.8; z += 0.7) {
        if (x < 0.4) {
          dot3(x, 13.4, z, z > 10 && x > -2.5 && flick > 0.35 ? "y" : (x > -2.8 ? "Y" : "O"), 0, 35, 1, 0.2);
        } else {
          dot3(x, 13.4 + (x - 0.4) * 0.55, z, z > 15.8 || z < 5.0 ? "h" : "J", 0, 36, 1, 0.35);
        }
      }
    }
    for (let s = 0; s < 4.5; s += 0.8) {
      for (let x = -3.5 - s * 0.3; x <= 0.6 + s * 0.2; x += 0.8) {
        dot3(x, 13.8 + s, 3.4, s < 2.2 && flick > 0.4 ? "y" : "Y", 0, 34, 1, 0.1);
      }
    }
    line3(17.5, 11.0, 22.8, 22.8, 11.0, 22.8, "i", 0, 50, 1, 0.3);
    const sw = Math.sin(ph * 2) * 1.4;
    const sp = pxProj(22.2, 11.0 + sw * 0.5, 15.5);
    const sx = Math.round(sp[0]), sy = Math.round(sp[1]);
    put(sx, sy - 5, 420, "Y", 51, 1); put(sx, sy - 4, 420, "J", 51, 1);
    put(sx - 2, sy - 3, 420, "s", 51, 1); put(sx - 1, sy - 3, 420, "Y", 51, 1);
    put(sx, sy - 3, 420, "Y", 51, 1); put(sx + 1, sy - 3, 420, "Y", 51, 1); put(sx + 2, sy - 3, 420, "s", 51, 1);
    for (let dy = -2; dy <= 5; dy++) {
      put(sx, sy + dy, 420, dy === 5 ? "W" : "S", 51, 1);
      if (dy < 4) put(sx - 1, sy + dy, 420, "W", 51, 1);
    }
    flush(3.4, true, INK);
    return canvas;
  };
})();
return weapon_shop_iso;
},
function(){
const armor_shop_iso = (() => {
  // 防具屋　12fps・48コマ（アイソメトリック）
  const pal = {"K":"#261522","D":"#26293a","i":"#3a4159","s":"#545f7d","S":"#7785a6","A":"#a7b6d4","e":"#c2cfe3","W":"#edf4ff","r":"#4d222e","R":"#783238","E":"#a64742","b":"#cc6754","B":"#e89376","h":"#3b1f23","H":"#5c2f2a","J":"#824632","Y":"#ffca4d","y":"#fff7ba","O":"#f28c28","w":"#ffffff"};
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
  let S = 0.79, CX = 40, CY = 50;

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


  const stR = ["D","i","s","S","A"];
  const brR = ["r","R","E","b","B"];
  clearBuf();

  box(-20, -15, -2, 20, 19, 3.2, stR, 1, (x, y, z, f) => f === 5 ? "A" : f === 1 ? "s" : "S");
  box(-17.5, -13, 3.2, 17.5, 13, 25.0, brR, 4, (x, y, z, f) => {
    if (f === 5) return "s";
    const dk = f === 1;
    const u = dk ? y : x;
    const isBand = Math.abs(u) > (dk ? 10.6 : 15.0) || Math.abs(z - 15.0) < 1.2 || z > 23.0;
    if (isBand) {
      const riv = (((Math.floor(u + 30) % 4) === 0) && Math.abs(z - 15.0) < 0.6) || (((Math.floor(z) % 4) === 0) && Math.abs(u) > (dk ? 11.2 : 15.6));
      if (riv) return "W";
      return dk ? "i" : "S";
    }
    if (f === 3 && x > -5.5 && x < 4.5 && z < 17.2) {
      if (x < -4.2 || x > 3.2 || z > 16.0) return "i";
      if (Math.abs(z - 11.0) < 0.7 || Math.abs(z - 6.0) < 0.7) return "S";
      return "J";
    }
    const row = Math.floor((z + 5) / 2.6);
    if (((z + 5) % 2.6) < 0.45 || ((u + 30 + (row & 1) * 2.2) % 4.5) < 0.45) return "r";
    return dk ? "R" : ((row + Math.floor(u / 4.5)) & 1 ? "E" : "b");
  });
  tri([17.5, -13, 25.0], [17.5, 13, 25.0], [17.5, 0, 42.0], brR, 6, { two: true, fn: () => "R" });
  tri([-17.5, 13, 25.0], [-17.5, -13, 25.0], [-17.5, 0, 42.0], brR, 6, { two: true });
  function slate(x, y, z, nx, ny, nz, nd) {
    const r = Math.floor((z + 5) / 2.8);
    if (((z + 5) % 2.8) < 0.5) return "D";
    if (((x + 30 + (r & 1) * 2.0) % 4.0) < 0.45) return "i";
    return sh(stR, nd + 0.08, 0, 0);
  }
  quad([-21, 16.5, 22.5], [21, 16.5, 22.5], [21, 0, 43.0], [-21, 0, 43.0], stR, 20, { two: true, fn: slate });
  quad([-21, 0, 43.0], [21, 0, 43.0], [21, -16.5, 22.5], [-21, -16.5, 22.5], stR, 21, { two: true, fn: slate });
  line3(-21.4, 0, 43.3, 21.4, 0, 43.3, "e", 1, 22, 0, 0.3);
  cyl(-11.8, 16.2, 3.2, 12.2, 0.9, 0.9, ["H","J"], 30);
  saveStatic();

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    loadStatic();

    const ph = (t / 48) * Math.PI * 2;
    const gPos = (t / 48) * 14 - 4;
    const ap = pxProj(-11.8, 16.2, 10.2);
    const ax = Math.round(ap[0]), ay = Math.round(ap[1]);
    puff2(ax, ay - 6, 2.3, 2.4, "A", "s", 310, 32, 1);
    put(ax, ay - 6, 311, "D", 32, 1); put(ax + 1, ay - 6, 311, "D", 32, 1);
    for (let dy = -3; dy <= 3; dy++) {
      const hw = dy < -1 ? 4 : (dy < 2 ? 3 : 2);
      for (let dx = -hw; dx <= hw; dx++) {
        const diag = dx + dy;
        const shine = Math.abs(diag - gPos) < 1.2;
        put(ax + dx, ay + dy, 310, shine ? "w" : (dx < -1 ? "e" : (dx > 1 ? "s" : "A")), 33, 1);
      }
    }
    line3(17.5, 11.0, 22.4, 22.8, 11.0, 22.4, "i", 0, 50, 1, 0.3);
    const sw = Math.sin(ph * 2) * 1.4;
    const sp = pxProj(22.2, 11.0 + sw * 0.5, 16.0);
    const sx = Math.round(sp[0]), sy = Math.round(sp[1]);
    for (let dy = -3; dy <= 4; dy++) {
      const hw = dy > 1 ? Math.max(0, 4 - dy) : 3;
      for (let dx = -hw; dx <= hw; dx++) {
        const edge = Math.abs(dx) === hw || dy === -3 || dy === 4;
        put(sx + dx, sy + dy, 420, edge ? "Y" : ((dx + dy) === 0 ? "y" : "S"), 52, 1);
      }
    }
    flush(3.4, true, INK);
    return canvas;
  };
})();
return armor_shop_iso;
},
function(){
const ancient_shrine_ruin_iso = (() => {
  // 古代神殿の遺跡　12fps・48コマ（アイソメトリック）
  const pal = {"K":"#221c2c","D":"#2f2b3d","a":"#444056","b":"#6a738d","c":"#929db8","d":"#bcc6dc","e":"#dfe6f2","W":"#f7faff","w":"#ffffff","g":"#3c6138","G":"#618f47","m":"#92bf61","B":"#2852b8","L":"#3d8cf0","A":"#78ccff","C":"#dcf7ff"};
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
  let S = 0.78, CX = 41, CY = 52;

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


  const mbR = ["b","c","d","e","W"];
  function column(cx0, cy0, h, part) {
    cyl(cx0, cy0, 6.2, 6.2 + h, 2.3, 2.0, mbR, part, { fn: (x, y, z, nx, ny, nz, nd, f) => {
      if (f === 5) return h < 20 ? "c" : "W";
      if (z < 1.8) return "e";
      const flute = Math.floor((Math.atan2(y, x) + Math.PI) * 3.5) & 1;
      return sh(mbR, nd + (flute ? 0.14 : -0.1), 0, 0);
    }});
    if (h >= 22) box(cx0 - 3.0, cy0 - 3.0, 6.2 + h - 1.5, cx0 + 3.0, cy0 + 3.0, 6.2 + h + 1.0, mbR, part + 1, (x, y, z, f) => f === 5 ? "W" : f === 1 ? "c" : "e");
  }
  clearBuf();

  box(-22, -18, -2, 22, 18, 0.8, mbR, 1, (x, y, z, f) => {
    if (f === 5) return ((x > 10 && y > 8) || (x < -12 && y < -8)) ? "G" : "d";
    return f === 1 ? "b" : "c";
  });
  box(-19.5, -15.5, 0.8, 19.5, 15.5, 3.5, mbR, 2, (x, y, z, f) => {
    if (f === 5) return ((Math.floor(x * 0.4) + Math.floor(y * 0.4)) % 5 === 0) ? "m" : "e";
    return f === 1 ? "c" : "d";
  });
  box(-17.0, -13.0, 3.5, 17.0, 13.0, 6.2, mbR, 3, (x, y, z, f) => {
    if (f === 5) return ((x < -8 && y > 5) || (x > 8 && y < -5)) ? "G" : "W";
    return f === 1 ? "c" : "e";
  });
  column(-13.5, -9.5, 25.0, 10);
  column(-4.5, -9.5, 25.0, 12);
  column( 4.5, -9.5, 25.0, 14);
  column(13.5, -9.5, 17.5, 16);
  column(-13.5, 0.0, 25.0, 18);
  column(-13.5, 9.5, 25.0, 20);
  column(-4.5, 9.5, 11.5, 22);
  column( 4.5, 9.5, 6.5, 24);
  column(13.5, 9.5, 9.5, 26);
  column(13.5, 0.0, 13.5, 28);
  // Fallen broken column drum resting near front-right steps
  ell(9.5, 13.2, 7.6, 2.8, 2.1, 2.1, mbR, 29);
  box(-16.5, -12.5, 31.2, 7.5, -6.5, 34.8, mbR, 32, (x, y, z, f) => f === 5 ? "W" : f === 1 ? "c" : "e");
  box(-16.5, -12.5, 31.2, -10.5, 12.5, 34.8, mbR, 33, (x, y, z, f) => f === 5 ? "W" : f === 1 ? "c" : "e");
  tri([-16.2, 12.5, 34.8], [-16.2, -12.5, 34.8], [-16.2, 0, 44.5], mbR, 34, { two: true, fn: () => "e" });
  tri([-10.8, -12.5, 34.8], [-10.8, 12.5, 34.8], [-10.8, 0, 44.5], mbR, 34, { two: true, fn: () => "d" });
  quad([-17.2, 13.5, 34.2], [-17.2, 0, 45.2], [2.5, 0, 45.2], [2.5, 13.5, 34.2], mbR, 35, { two: true, fn: (x, y, z) => (x > -2.5 && y > 3.5) ? null : (z > 41 ? "W" : "e") });
  quad([-17.2, -13.5, 34.2], [-17.2, 0, 45.2], [7.8, 0, 45.2], [7.8, -13.5, 34.2], mbR, 36, { two: true, fn: (x, y, z) => (x > 2.0 && y < -4.5) ? null : "d" });
  dot3(-13.5, 10.0, 35.0, "G", 1, 38, 1, 0.3);
  dot3(-14.0, -7.0, 35.0, "m", 1, 38, 1, 0.3);
  box(-5.5, -4.5, 6.2, 5.5, 4.5, 10.0, mbR, 40, (x, y, z, f) => f === 5 ? "W" : f === 1 ? "b" : "d");
  box(-3.6, -1.8, 10.0, 3.6, 1.8, 22.8, mbR, 41, (x, y, z, f) => f === 5 ? "W" : f === 1 ? "c" : "e");
  saveStatic();

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    loadStatic();

    const ph = (t / 48) * Math.PI * 2;
    const glow = 0.5 + 0.5 * Math.sin(ph);
    const ap = pxProj(0, 2.0, 17.5);
    if (glow > 0.16) {
      const cMain = glow > 0.65 ? "w" : (glow > 0.38 ? "C" : "A");
      const cRim = glow > 0.5 ? "A" : "L";
      puff2(ap[0], ap[1], 1.8 + glow * 0.4, 2.1 + glow * 0.4, cMain, cRim, 450, 50, 1);
      dot3(0, 2.1, 14.0, cRim, 0, 50, 1, 0.35);
      dot3(-1.4, 2.1, 12.2, glow > 0.45 ? "A" : "B", 0, 50, 1, 0.35);
      dot3(1.4, 2.1, 12.2, glow > 0.45 ? "A" : "B", 0, 50, 1, 0.35);
      dot3(0, 2.1, 11.2, cMain, 0, 50, 1, 0.35);
      const bp = pxProj(0, 0, 6.5);
      ring2(bp[0], bp[1], 5.5 + glow * 2.5, 2.6 + glow * 1.2, glow > 0.55 ? "C" : "A", 42, 48, 1, 0.25);
      if (glow > 0.52) star2(ap[0], ap[1] - 4.8, "C", glow > 0.8 ? 1 : 0, 480);
    }
    flush(3.4, true, INK);
    return canvas;
  };
})();
return ancient_shrine_ruin_iso;
},
function(){
const dungeon_gate_iso = (() => {
  // ダンジョンの石門　12fps・48コマ（アイソメトリック）
  const pal = {"K":"#1a1a2e","V":"#0f0e19","D":"#2f2b3d","a":"#444056","b":"#5c5870","c":"#797791","d":"#9ea0b6","e":"#c5cad9","g":"#3c6138","i":"#232638","s":"#3a4159","S":"#8190ab","r":"#b8252b","O":"#eb5e28","Y":"#ffa834","y":"#fff49c","B":"#2d8ac4","A":"#63c0eb","C":"#c4f0ff","W":"#dcf7ff"};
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
  let S = 0.79, CX = 41, CY = 53;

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


  const rkR = ["D","a","b","c","d"];
  clearBuf();

  box(-22, -16, -2, 22, 20, 2.0, rkR, 1, (x, y, z, f) => {
    if (f === 5) return (Math.abs(x) < 10 && y > 4) ? "a" : "c";
    return f === 1 ? "D" : "a";
  });
  // Angular stepped rock cliff strata behind the portal
  ell(0, -6.0, 16.5, 22.0, 15.5, 19.5, rkR, 5, { minZ: 2.0, fn: (x, y, z, nx, ny, nz, nd) => {
    const crag = Math.sin(x * 0.55) * 0.22 + Math.cos(z * 0.65 - x * 0.3) * 0.18;
    if (z < 6.0 && crag > 0.18) return "g";
    return sh(rkR, nd + crag, 0, 0);
  }});
  box(-16.5, -13.5, 2.0, -5.5, 2.5, 31.5, rkR, 6, (x, y, z, f) => f === 5 ? "d" : (f === 1 ? "a" : (z < 6 && x < -12 ? "g" : "b")));
  box(-4.0, -14.5, 18.0, 8.5, -1.0, 38.5, rkR, 7, (x, y, z, f) => f === 5 ? "e" : (f === 1 ? "a" : "c"));
  box(7.0, -12.5, 2.0, 18.5, 1.5, 28.5, rkR, 8, (x, y, z, f) => f === 5 ? "c" : (f === 1 ? "D" : "b"));
  ell(-13.5, -1.5, 10.5, 9.5, 10.0, 12.0, rkR, 9, { minZ: 2.0 });
  ell( 13.5, -2.0, 11.0, 9.5, 9.5, 12.5, rkR, 10, { minZ: 2.0 });
  box(-12.5, 4.0, 2.0, 12.5, 13.0, 24.5, rkR, 15, (x, y, z, f) => {
    if (f === 5) return "d";
    if (f === 1) return ((Math.floor(z / 3.0) & 1) ? "a" : "b");
    const inDoor = (Math.abs(x) < 7.2 && z < 13.5) || (Math.hypot(x, z - 13.5) < 7.2 && z >= 13.5);
    if (inDoor) return "V";
    const archRim = (Math.abs(x) < 9.6 && z < 13.5) || (Math.hypot(x, z - 13.5) < 9.6 && z >= 13.5);
    if (archRim) {
      if (Math.abs(x) < 1.8 && z > 19.2) return "e";
      return ((Math.floor(Math.atan2(z - 13.5, x) * 4) & 1) === 0) ? "d" : "c";
    }
    const r = Math.floor(z / 3.2);
    if ((z % 3.2) < 0.5 || ((x + 30 + (r & 1) * 2.5) % 5.0) < 0.5) return "D";
    return ((r + Math.floor(x / 5)) & 1) ? "c" : "b";
  });
  for (const tx of [-10.8, 10.8]) {
    box(tx - 1.0, 12.8, 10.5, tx + 1.0, 14.8, 15.2, ["i","s","S"], 20);
  }
  saveStatic();

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    loadStatic();

    const ph = (t / 48) * Math.PI * 2;
    for (const [tx, off] of [[-10.8, 0], [10.8, 2.2]]) {
      const f1 = Math.sin(ph * 6 + off);
      const fp = pxProj(tx, 13.8, 16.5);
      const fx = Math.round(fp[0]), fy = Math.round(fp[1]);
      puff2(fx, fy, 2.2, 2.8 + f1 * 0.5, "O", "r", 420, 30, 1);
      puff2(fx, fy + 0.6, 1.3, 1.7, "Y", null, 421, 31, 1);
      put(fx, fy + 1, 422, "y", 31, 1);
      put(fx + Math.round(f1), fy - 3, 422, f1 > 0 ? "Y" : "O", 32, 1);
    }
    for (let i = 0; i < 4; i++) {
      const u = ((t / 48) + i * 0.25) % 1;
      const mx = (i - 1.5) * 3.8 + Math.sin(u * Math.PI * 2 + i) * 1.4;
      const my = 12.5 + u * 8.5;
      const mz = 3.2 + (1 - u) * 1.6;
      const mp = pxProj(mx, my, mz);
      puff2(mp[0], mp[1], 2.5 + u * 1.8, 1.3 + u * 0.7, u < 0.4 ? "W" : (u < 0.75 ? "C" : "A"), "B", 200, 40, 1);
    }
    flush(3.4, true, INK);
    return canvas;
  };
})();
return dungeon_gate_iso;
}
]);
