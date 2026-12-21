window.pixelBatch("2641-iso",[
function(){
const spaceport_base_iso = (() => {
  // 宇宙基地　12fps・48コマ（アイソメトリック）
  const pal = {"K":"#14192b","a":"#3a4159","b":"#667491","c":"#91a1bd","d":"#c2cfe3","e":"#edf4ff","w0":"#929db8","w1":"#bcc6dc","w2":"#dfe6f2","W":"#f7faff","wt":"#ffffff","r":"#c92a38","R":"#f25750","p":"#ff9c8a","B":"#1fc2db","C":"#6ef5ff","cy":"#dcffff"};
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
  let S = 0.82, CX = 42, CY = 58;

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


  const mtR = ["a","b","c","d","e"];
  const domeR = ["w0","w1","w2","W","wt"];
  clearBuf();

  // Wide dark-steel launchpad base slab
  box(-22, -16, -2, 22, 16, 2.2, mtR, 1, (x, y, z, f) => {
    if (f === 5) return (Math.abs(x - 10) < 8 && Math.abs(y) < 8) ? "b" : "c";
    return f === 1 ? "a" : "b";
  });
  // White faceted hexagonal habitat dome on front-left
  cyl(-7.5, 2.0, 2.2, 8.2, 12.2, 11.4, domeR, 4, { fn: (x, y, z, nx, ny, nz, nd, f) => {
    if (f === 5) return "W";
    if (y > 8.0 && Math.abs(x + 2) < 3.6 && z < 4.5) return "a";
    if (Math.abs(z - 2.6) < 0.55) return "w0";
    return nd > 0.35 ? "W" : (nd > 0.05 ? "w2" : "w1");
  }});
  ell(-7.5, 2.0, 8.0, 11.6, 11.6, 10.6, domeR, 6, { minZ: 7.5, fn: (x, y, z, nx, ny, nz, nd) => {
    const seg = Math.abs(((Math.atan2(y, x) * 3 / Math.PI) + 10) % 1 - 0.5);
    if (seg < 0.06 && z < 9.5) return "w0";
    if (Math.abs(z - 4.0) < 0.48) return "w0";
    return nd > 0.55 ? "wt" : (nd > 0.25 ? "W" : (nd > -0.05 ? "w2" : "w1"));
  }});
  // Antenna mast pedestal atop dome
  cyl(-7.5, 2.0, 18.0, 22.8, 1.5, 1.2, mtR, 8);
  // Tall silver open-truss rocket launch tower on right!
  for (const [lx, ly] of [[7.5, -5.5], [15.5, -5.5], [7.5, 2.5], [15.5, 2.5]]) {
    line3(lx, ly, 2.2, lx, ly, 45.0, "d", 0, 12, 1, 0.2);
  }
  for (let z = 6.5; z <= 43.5; z += 7.5) {
    line3(7.5, -5.5, z, 15.5, -5.5, z, "c", 0, 13, 1, 0.15);
    line3(7.5, 2.5, z, 15.5, 2.5, z, "e", 0, 13, 1, 0.25);
    line3(7.5, -5.5, z, 7.5, 2.5, z, "c", 0, 13, 1, 0.15);
    line3(15.5, -5.5, z, 15.5, 2.5, z, "b", 0, 13, 1, 0.2);
    // Cross X bracing
    line3(7.5, 2.5, z - 6.0, 15.5, 2.5, z, "b", 0, 14, 1, 0.15);
    line3(15.5, 2.5, z - 6.0, 7.5, 2.5, z, "b", 0, 14, 1, 0.15);
    line3(15.5, -5.5, z - 6.0, 15.5, 2.5, z, "a", 0, 14, 1, 0.15);
  }
  // Launch tower top deck & slender spire
  box(6.5, -6.5, 44.2, 16.5, 3.5, 46.2, mtR, 16, (x, y, z, f) => f === 5 ? "e" : "b");
  line3(11.5, -1.5, 46.2, 11.5, -1.5, 51.0, "c", 0, 17, 1, 0.2);
  // Umbilical arm reaching toward center pad
  box(1.5, -2.5, 28.5, 7.8, -0.5, 30.2, mtR, 18, (x, y, z, f) => f === 5 ? "d" : "b");
  box(1.5, -2.5, 19.5, 7.8, -0.5, 21.2, mtR, 18, (x, y, z, f) => f === 5 ? "d" : "b");
  saveStatic();

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    loadStatic();

    const ph = (t / 48) * Math.PI * 2;
    // Rotating parabolic dish antenna atop the white dome
    const pan = Math.sin(ph) * 0.55;
    const dx = Math.sin(pan) * 3.8, dy = Math.cos(pan) * 2.2;
    const dp = pxProj(-7.5 + dx * 0.35, 2.0 + dy * 0.35, 24.5);
    puff2(dp[0], dp[1], 4.8 - Math.abs(pan) * 1.4, 3.6, "a", "a", 358, 29, 1);
    puff2(dp[0], dp[1] - 0.5, 4.2 - Math.abs(pan) * 1.3, 3.0, "W", "w0", 360, 30, 1);
    puff2(dp[0] + Math.sin(pan) * 1.2, dp[1] - 0.7, 1.8, 1.4, "w2", null, 362, 31, 1);
    line3(-7.5, 2.0, 24.5, -7.5 + dx * 1.2, 2.0 + dy * 1.3, 27.0, "a", 0, 32, 1, 0.55);
    dot3(-7.5 + dx * 1.2, 2.0 + dy * 1.3, 27.0, "cy", 0, 33, 1, 0.65);
    // Alternating red & cyan blinking guide beacons on launch tower!
    const redOn = Math.sin(ph * 4) > 0;
    const tp = pxProj(11.5, -1.5, 51.8);
    puff2(tp[0], tp[1], 1.5, 1.5, redOn ? "p" : "r", redOn ? "R" : null, 850, 40, 1);
    const mp1 = pxProj(7.5, 2.8, 36.5);
    const mp2 = pxProj(15.5, 2.8, 22.0);
    puff2(mp1[0], mp1[1], 1.3, 1.3, !redOn ? "cy" : "B", null, 850, 41, 1);
    puff2(mp2[0], mp2[1], 1.3, 1.3, redOn ? "cy" : "B", null, 850, 42, 1);
    flush(3.4, true, INK);
    return canvas;
  };
})();
return spaceport_base_iso;
},
function(){
const cyber_skyscraper_iso = (() => {
  // サイバー高層ビル　12fps・48コマ（アイソメトリック）
  const pal = {"K":"#14192b","d0":"#181d36","d1":"#253159","d2":"#3a4c82","d3":"#5470a8","m":"#667491","M":"#91a1bd","c0":"#127a9c","c1":"#1fc2db","c2":"#6ef5ff","cy":"#dcffff","p0":"#9e1f6e","p1":"#e63c94","p2":"#ff7cc2","pk":"#ffd9ef","r":"#c92a38","R":"#f25750","rp":"#ff9c8a"};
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
  let S = 0.78, CX = 42, CY = 59;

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


  const glR = ["d0","d1","d2","d3"];
  clearBuf();

  // Wide dark futuristic base plinth
  box(-16, -16, -2, 16, 16, 2.0, ["d0","d1","m"], 1, (x, y, z, f) => f === 5 ? "m" : "d0");
  // Tier 1: Lower broad dark-glass skyscraper block
  box(-13, -13, 2.0, 13, 13, 21.0, glR, 4, (x, y, z, f) => {
    if (f === 5) return "m";
    if (f === 3) {
      if ((Math.floor(z) % 4) === 0) return "d0";
      return ((Math.floor(x + 20) % 3) === 0) ? "d2" : "d1";
    }
    if ((Math.floor(z) % 4) === 0) return "d0";
    return "d0";
  });
  // Tier 2: Set-back mid tower
  box(-9.8, -9.8, 21.0, 9.8, 9.8, 39.0, glR, 6, (x, y, z, f) => {
    if (f === 5) return "M";
    if (f === 3) {
      if ((Math.floor(z) % 4) === 0) return "d0";
      return ((Math.floor(x + 20) % 3) === 0) ? "d3" : "d1";
    }
    return ((Math.floor(z) % 4) === 0) ? "d0" : "d1";
  });
  // Tier 3: Narrow upper cyber penthouse + dual antennas
  box(-6.4, -6.4, 39.0, 6.4, 6.4, 49.5, glR, 8, (x, y, z, f) => f === 5 ? "m" : (f === 3 ? "d2" : "d1"));
  line3(0, 0, 49.5, 0, 0, 56.5, "M", 0, 12, 1, 0.25);
  line3(-3.8, -2.0, 49.5, -3.8, -2.0, 53.5, "m", 0, 12, 1, 0.25);
  saveStatic();

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    loadStatic();

    const ph = (t / 48) * Math.PI * 2;
    const wave = (t / 48) * 50.0;
    // Flowing cyan & magenta neon vertical corner strips and rising floor bands!
    for (let z = 2.5; z <= 49.0; z += 1.0) {
      const f = ((z - wave) % 20 + 20) % 20;
      const hiC = f < 3.5 ? "cy" : (f < 8 ? "c2" : "c1");
      const hiP = f > 10 && f < 13.5 ? "pk" : (f > 7 && f < 17 ? "p2" : "p1");
      if (z <= 21.0) {
        dot3(-13.0, 13.0, z, hiC, 0, 25, 1, 0.45);
        dot3(13.0, 13.0, z, hiP, 0, 25, 1, 0.45);
        dot3(13.0, -13.0, z, hiC, 0, 25, 1, 0.45);
      } else if (z <= 39.0) {
        dot3(-9.8, 9.8, z, hiP, 0, 26, 1, 0.45);
        dot3(9.8, 9.8, z, hiC, 0, 26, 1, 0.45);
        dot3(9.8, -9.8, z, hiP, 0, 26, 1, 0.45);
      } else {
        dot3(-6.4, 6.4, z, hiC, 0, 27, 1, 0.45);
        dot3(6.4, 6.4, z, hiP, 0, 27, 1, 0.45);
      }
    }
    // Horizontal neon accent trim bands pulsing upward on each tier
    for (const [zB, rB, cMain] of [[20.5, 13.1, "c2"], [38.5, 9.9, "p2"], [49.0, 6.5, "c2"]]) {
      for (let u = -rB; u <= rB; u += 1.0) {
        dot3(u, rB, zB, cMain, 0, 28, 1, 0.45);
        dot3(rB, u, zB, cMain === "c2" ? "p1" : "c1", 0, 28, 1, 0.45);
      }
    }
    // Bright blinking red rooftop aviation beacon
    const redOn = Math.sin(ph * 4) > 0;
    const bp = pxProj(0, 0, 57.2);
    puff2(bp[0], bp[1], 1.6, 1.6, redOn ? "rp" : "r", redOn ? "R" : null, 850, 40, 1);
    flush(3.4, true, INK);
    return canvas;
  };
})();
return cyber_skyscraper_iso;
},
function(){
const orbital_elevator_base_iso = (() => {
  // 軌道エレベーター基地　12fps・48コマ（アイソメトリック）
  const pal = {"K":"#14192b","s0":"#2f2b3d","s1":"#3a4159","s2":"#586480","s3":"#667491","s4":"#7b7892","m0":"#91a1bd","m1":"#c2cfe3","m2":"#edf4ff","wt":"#ffffff","c0":"#127a9c","c1":"#1fc2db","c2":"#6ef5ff","cy":"#dcffff"};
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
  let S = 0.78, CX = 42, CY = 61;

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


  const bR = ["s1","s2","s3","m0","m1"];
  clearBuf();

  // Broad stepped grey hexagonal anchor pedestal!
  cyl(0, 0, -2, 4.0, 22.0, 20.0, bR, 1, { fn: (x, y, z, nx, ny, nz, nd, f) => {
    if (f === 5) return "m0";
    return nd > 0.2 ? "s3" : (nd > -0.1 ? "s2" : "s1");
  }});
  cyl(0, 0, 4.0, 12.5, 17.5, 10.5, bR, 4, { fn: (x, y, z, nx, ny, nz, nd, f) => {
    if (f === 5) return "m1";
    const seg = Math.abs(((Math.atan2(y, x) * 3 / Math.PI) + 10) % 1 - 0.5);
    if (seg < 0.08) return "s0";
    return nd > 0.35 ? "m0" : (nd > 0.0 ? "s3" : "s1");
  }});
  // Base collar housing around orbital tether
  cyl(0, 0, 12.5, 17.0, 8.2, 6.8, ["s2","s3","m1","m2"], 8);
  // Gleaming tall vertical silver orbital tether column reaching upward!
  cyl(0, 0, 17.0, 62.0, 4.0, 3.6, ["m0","m1","m2","wt"], 12, { fn: (x, y, z, nx, ny, nz, nd, f) => {
    if (f === 5) return "m2";
    if ((Math.floor(z) % 8) === 0) return "s2";
    return nd > 0.45 ? "wt" : (nd > 0.15 ? "m2" : (nd > -0.2 ? "m1" : "s3"));
  }});
  saveStatic();

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    loadStatic();

    const ph = (t / 48) * Math.PI * 2;
    // Pulsing cyan energy ring encircling the tether base collar!
    const ringPulse = Math.sin(ph * 2);
    const rp = pxProj(0, 0, 15.2);
    ring2(rp[0], rp[1], 8.6 + ringPulse * 0.8, 4.4 + ringPulse * 0.4, ringPulse > 0 ? "cy" : "c2", 340, 30, 1, 0.34);
    // Ascending and descending glowing blue light capsule along the tether!
    const cz = 22.0 + (0.5 + 0.5 * Math.sin(ph - Math.PI / 2)) * 31.0;
    const cp = pxProj(2.5, 2.5, cz);
    puff2(cp[0], cp[1], 4.2, 3.0, "c2", "c1", 600, 40, 1);
    puff2(cp[0] - 0.5, cp[1] - 0.5, 2.2, 1.4, "wt", "cy", 605, 41, 1);
    // Subtle shimmering cyan upward highlight ticks along tether column
    const lz = 18.0 + ((t / 48) * 42.0);
    const lp = pxProj(1.5, 3.8, lz);
    put(Math.round(lp[0]), Math.round(lp[1]), 520, "cy", 42, 1);
    flush(3.4, true, INK);
    return canvas;
  };
})();
return orbital_elevator_base_iso;
},
function(){
const fusion_reactor_iso = (() => {
  // 核融合炉施設　12fps・48コマ（アイソメトリック）
  const pal = {"K":"#14192b","s0":"#3a4159","s1":"#444056","s2":"#6a738d","s3":"#91a1bd","w0":"#929db8","w1":"#bcc6dc","w2":"#dfe6f2","W":"#f7faff","wt":"#ffffff","b0":"#294077","b1":"#2852b8","b2":"#4e9eff","b3":"#78ccff","cy":"#dcffff"};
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
  let S = 1.06, CX = 42, CY = 49;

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


  const mtR = ["s0","s1","s2","s3"];
  const wtR = ["w0","w1","w2","W","wt"];
  clearBuf();

  // Sturdy heavy containment plinth underneath torus ring
  box(-18, -12, -14, 18, 12, -8.2, mtR, 1, (x, y, z, f) => f === 5 ? "w0" : (f === 1 ? "s0" : "s2"));
  // Support cradle legs holding vertical donut reactor vessel
  box(-15, -5.8, -8.2, -8.2, 5.8, 0.5, mtR, 2, (x, y, z, f) => f === 1 ? "s0" : "s2");
  box(8.2, -5.8, -8.2, 15, 5.8, 0.5, mtR, 2, (x, y, z, f) => f === 1 ? "s0" : "s2");
  // Iconic solid white torus pressure vessel facing front-left (+Y) so core glows clearly!
  const maj = 12.2, min = 5.8;
  for (let i = 0; i < 120; i++) {
    const a = (i / 120) * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a);
    const coil = (i % 15 === 0 || i % 15 === 1);
    for (let j = 0; j < 44; j++) {
      const b = (j / 44) * Math.PI * 2;
      const cb = Math.cos(b), sb = Math.sin(b);
      const r = maj + cb * min;
      const x = r * ca;
      const y = sb * min;
      const z = r * sa + 6.0;
      const nx = cb * ca, ny = sb, nz = cb * sa;
      const nd = nx * -0.44 + ny * 0.34 + nz * 0.83;
      const c = coil ? (nd > 0.25 ? "s3" : (nd > -0.1 ? "s2" : "s1")) : (nd > 0.55 ? "wt" : (nd > 0.22 ? "W" : (nd > -0.05 ? "w2" : (nd > -0.35 ? "w1" : "w0"))));
      dot3(x, y, z, c, 0, 12, 1, 0.2);
    }
  }
  saveStatic();

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    loadStatic();

    const ph = (t / 48) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    // Pulsing bright blue-white plasma sphere suspended cleanly inside donut cavity!
    const cp = pxProj(0, 0.2, 6.0);
    const rad = 5.6 + pulse * 1.6;
    puff2(cp[0], cp[1], rad + 2.0, rad + 2.0, "b1", "b0", 12, 30, 1);
    puff2(cp[0], cp[1], rad, rad, "b3", "b2", 14, 31, 1);
    puff2(cp[0] - 0.9, cp[1] - 0.9, rad * 0.52, rad * 0.52, "wt", "cy", 16, 32, 1);
    // Sequential perimeter coolant indicator lights chasing around the white torus face!
    const act = ((t / 6) | 0) % 8;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const lx = Math.cos(a) * 12.2;
      const lz = Math.sin(a) * 12.2 + 6.0;
      const lp = pxProj(lx, 6.1, lz);
      puff2(lp[0], lp[1], 1.3, 1.3, i === act ? "cy" : "b2", "b0", 420, 40, 1);
    }
    flush(3.4, true, INK);
    return canvas;
  };
})();
return fusion_reactor_iso;
},
function(){
const bio_dome_iso = (() => {
  // バイオドーム　12fps・48コマ（アイソメトリック）
  const pal = {"K":"#162426","w0":"#929db8","w1":"#bcc6dc","w2":"#dfe6f2","W":"#f7faff","wt":"#ffffff","s":"#6a738d","t0":"#16332a","t1":"#3a874d","t2":"#66ba63","t3":"#a6e084","br":"#5c2f2a","g0":"#1c4d57","g1":"#2e95a1","g2":"#65d1d4","g3":"#ccfaff"};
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
  let S = 1.04, CX = 41, CY = 56;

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


  const wtR = ["w1","w2","W","wt"];
  clearBuf();

  // Crisp white cylindrical dome base plinth
  cyl(0, 0, -2, 3.8, 20.5, 20.0, wtR, 1, { fn: (x, y, z, nx, ny, nz, nd, f) => f === 5 ? "t1" : (nd > 0.25 ? "W" : "w1") });
  // Small white entrance airlock projecting front-left
  box(-4.2, 16.5, -2.0, 4.2, 22.8, 7.2, wtR, 5, (x, y, z, f) => f === 5 ? "wt" : (f === 3 && Math.abs(x) < 2.2 && z < 4.5 ? "g0" : (f === 1 ? "w1" : "W")));
  // Lush green trees inside the transparent dome!
  for (const [tx, ty, r, h] of [[-7.0, -3.5, 5.8, 14.5], [7.0, -1.5, 5.0, 12.8], [-1.0, 5.0, 4.6, 11.4]]) {
    cyl(tx, ty, 3.6, 3.6 + h * 0.50, 1.4, 1.0, ["br"], 7);
    ell(tx, ty, 3.6 + h * 0.64, r, r, r * 0.86, ["t0","t1","t2","t3"], 8, { dt: 0.14 });
  }
  // Subtle clean translucent teal glass rim & back dome wash (leaves green trees crystal clear!)
  const R = 19.2;
  for (let i = 0; i < 64; i++) {
    const phi = (i / 64) * Math.PI * 0.5;
    const rr = Math.cos(phi) * R, zz = 3.8 + Math.sin(phi) * R * 0.94;
    const steps = Math.max(12, Math.round(rr * 3.8));
    for (let j = 0; j < steps; j++) {
      const th = (j / steps) * Math.PI * 2;
      const x = Math.cos(th) * rr, y = Math.sin(th) * rr;
      const back = (x + y < -5.5);
      const rim = (Math.cos(phi) > 0.86 || Math.abs(phi - 1.45) < 0.08);
      if (back || rim) {
        dot3(x, y, zz, phi > 1.0 ? "g3" : (back ? "g1" : "g2"), 0, 20, 1, back ? -18.0 : 0.35);
      }
    }
  }
  // Crisp solid white polygonal geodesic frame arches & horizontal rings
  const segs = 6;
  const phis = [0.02, 0.45, 0.95, 1.42];
  for (let p = 0; p < phis.length - 1; p++) {
    const p0 = phis[p], p1 = phis[p + 1];
    const r0 = Math.cos(p0) * R, z0 = 3.8 + Math.sin(p0) * R * 0.94;
    const r1 = Math.cos(p1) * R, z1 = 3.8 + Math.sin(p1) * R * 0.94;
    for (let k = 0; k < segs; k++) {
      const a0 = (k / segs) * Math.PI * 2;
      const a1 = ((k + 1) / segs) * Math.PI * 2;
      const x00 = Math.cos(a0) * r0, y00 = Math.sin(a0) * r0;
      const x01 = Math.cos(a1) * r0, y01 = Math.sin(a1) * r0;
      const x10 = Math.cos(a0) * r1, y10 = Math.sin(a0) * r1;
      const x11 = Math.cos(a1) * r1, y11 = Math.sin(a1) * r1;
      // Front ribs drawn crisp & bright on top
      if (x00 + y00 > -10 || x10 + y10 > -10) {
        line3(x00, y00, z0, x10, y10, z1, p >= 1 ? "wt" : "W", 0, 25, 1, 0.7);
        line3(x10, y10, z1, x11, y11, z1, p >= 1 ? "wt" : "W", 0, 25, 1, 0.7);
        if (p < 2) line3(x00, y00, z0, x11, y11, z1, "w2", 0, 24, 1, 0.6);
      }
      if (p === 0 && (x00 + y00 > -8 || x01 + y01 > -8)) {
        line3(x00, y00, z0, x01, y01, z0, "w2", 0, 24, 1, 0.6);
      }
    }
  }
  saveStatic();

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    loadStatic();

    const ph = (t / 48) * Math.PI * 2;
    // Soft fine white mist puffs drifting upward inside the greenhouse dome!
    for (let i = 0; i < 3; i++) {
      const u = ((t / 48) + i / 3) % 1;
      const mp = pxProj(-4.0 + i * 4.5 + Math.sin(u * Math.PI * 2) * 2.0, 4.0, 5.5 + u * 11.5);
      puff2(mp[0], mp[1], 1.5, 1.0, u < 0.6 ? "wt" : "g3", null, 340, 35, 1);
    }
    // Sliding bright white glass glint arcing across upper dome!
    const ga = -0.9 + (t / 48) * 2.4;
    for (let k = -2; k <= 2; k++) {
      const phi = 0.75 + k * 0.14;
      const gp = pxProj(Math.cos(ga) * Math.cos(phi) * 18.8, Math.sin(ga) * Math.cos(phi) * 18.8, 3.8 + Math.sin(phi) * 17.3);
      put(Math.round(gp[0]), Math.round(gp[1]), 600, "wt", 40, 1);
    }
    flush(3.6, true, INK);
    return canvas;
  };
})();
return bio_dome_iso;
},
function(){
const desert_oasis_house_iso = (() => {
  // 日干しれんがの家　12fps・48コマ（アイソメトリック）
  const pal = {"K":"#261522","a":"#2e1d1c","b":"#5c2f2a","c":"#6c4333","d":"#976444","e":"#bf8a5c","f":"#e0b37e","g":"#f5d7a8","B":"#306bc4","C":"#55a0eb","cb":"#a3d3ff","r":"#c92a38","R":"#f25750","p":"#ff9c8a"};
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
  let S = 0.9, CX = 38, CY = 56;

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


  const sdR = ["c","d","e","f","g"];
  clearBuf();

  // Compact sandy adobe plinth
  box(-18, -12, -2, 20, 14, 2.0, sdR, 1, (x, y, z, f) => f === 5 ? "f" : (f === 1 ? "d" : "e"));
  // Main flat-roofed adobe dwelling
  box(-15, -10, 2.0, 10, 10, 23.0, sdR, 4, (x, y, z, f) => {
    if (f === 5) return "g";
    if (f === 3) {
      // Arched doorway on right half
      if (x > 1.0 && x < 7.2 && z < 13.5 && (z < 10.0 || Math.hypot(x - 4.1, z - 10.0) < 3.1)) return "a";
      // Arched upper pane on left
      if (x > -10.5 && x < -4.2 && z > 10.5 && z < 17.5 && (z < 14.5 || Math.hypot(x + 7.35, z - 14.5) < 3.15)) return "a";
      return "f";
    }
    return f === 1 ? "d" : "g";
  });
  // Stepped rooftop parapet merlons & wooden beam ends (vigas)
  for (let x = -15.0; x <= 9.5; x += 6.0) {
    box(x, 8.2, 23.0, x + 3.2, 10.2, 25.4, sdR, 8, (xx, yy, zz, f) => f === 5 ? "g" : "f");
    dot3(x + 1.5, 10.5, 20.4, "b", 1, 9, 1, 0.35);
  }
  box(-15.2, -10.2, 23.0, 10.2, -8.2, 25.2, sdR, 8, () => "e");
  // Exterior adobe staircase stepping up along right (+X) face to rooftop!
  for (let i = 0; i < 6; i++) {
    const zTop = 5.4 + i * 3.0;
    const x0 = 10.0, x1 = 16.5;
    const y0 = 7.5 - i * 3.0, y1 = 10.5 - i * 3.0;
    box(x0, y0, 2.0, x1, y1, zTop, sdR, 12, (x, y, z, f) => f === 5 ? "g" : (f === 1 ? "d" : "e"));
  }
  // Wooden roof poles supporting shade canopy
  line3(-12.5, -6.5, 23.0, -12.5, -6.5, 34.0, "b", 0, 15, 1, 0.25);
  line3(6.5, -6.5, 23.0, 6.5, -6.5, 34.0, "b", 0, 15, 1, 0.25);
  line3(-12.5, 5.5, 23.0, -12.5, 5.5, 31.0, "b", 0, 15, 1, 0.25);
  line3(6.5, 5.5, 23.0, 6.5, 5.5, 31.0, "b", 0, 15, 1, 0.25);
  saveStatic();

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    loadStatic();

    const ph = (t / 48) * Math.PI * 2;
    const sway = Math.sin(ph * 2) * 0.6;
    // Red fabric shade canopy swaying softly on rooftop poles!
    quad([-13.5, 6.2, 30.8 + sway], [7.5, 6.2, 30.8 + sway], [7.5, -7.2, 33.8], [-13.5, -7.2, 33.8], ["r","R","p"], 25, { two: true, fn: (x, y, z) => (Math.floor((x + 20) / 3.8) & 1) ? "R" : "p" });
    // Swaying bright blue cloth curtain hanging in the upper arched pane!
    const cp = pxProj(-7.35 + sway * 0.6, 10.6, 14.0);
    puff2(cp[0], cp[1], 2.1, 2.8, "C", "B", 340, 30, 1);
    put(Math.round(cp[0] - 1), Math.round(cp[1] - 1), 342, "cb", 31, 1);
    flush(3.4, true, INK);
    return canvas;
  };
})();
return desert_oasis_house_iso;
},
function(){
const nomad_yurt_iso = (() => {
  // 遊牧民のゲル　12fps・48コマ（アイソメトリック）
  const pal = {"K":"#261522","w0":"#929db8","w1":"#bcc6dc","w2":"#d4dce8","w3":"#dfe6f2","W":"#f2f6fc","wt":"#f7faff","r0":"#8d1930","r1":"#c92a38","r2":"#f25750","p":"#ff9c8a","gd":"#ffc844","gL":"#fff099","br":"#5c2f2a","sm":"#adb7cc"};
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
  let S = 0.88, CX = 40, CY = 56;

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


  const wtR = ["w0","w1","w3","W","wt"];
  clearBuf();

  // Low round earthen felt base pad
  cyl(0, 0, -2, 1.5, 20.5, 20.0, wtR, 1, { fn: (x, y, z, nx, ny, nz, nd, f) => f === 5 ? "w2" : "w0" });
  // Cylindrical white felt yurt wall wrapped in bold red geometric band!
  cyl(0, 0, 1.5, 16.5, 18.0, 18.0, wtR, 4, { fn: (x, y, z, nx, ny, nz, nd, f) => {
    if (f === 5) return "wt";
    const a = Math.atan2(y, x);
    // Bold ornate red wooden door facing front-left (+Y)
    if (y > 14.5 && Math.abs(x) < 4.8 && z < 11.2) {
      if (Math.abs(x) > 3.9 || z > 10.3) return "r0";
      if (Math.abs(x) < 0.4) return "gd";
      return (z > 4.0 && z < 7.5 && Math.abs(x) > 1.2 && Math.abs(x) < 2.8) ? "gd" : "r2";
    }
    // Red geometric lattice diamond band around upper rim
    if (z > 10.5 && z < 14.5) {
      const rep = ((a * 12 / Math.PI) + 20) % 1;
      const dz = Math.abs(z - 12.5) / 2.0;
      if (Math.abs(rep - 0.5) * 2 + dz < 0.9) return "r2";
      return "r0";
    }
    if (Math.abs(z - 10.3) < 0.45) return "gd";
    return nd > 0.35 ? "wt" : (nd > 0.05 ? "W" : (nd > -0.25 ? "w3" : "w1"));
  }});
  // White conical felt yurt roof with subtle radiating rafters
  cyl(0, 0, 16.5, 29.0, 19.2, 5.2, wtR, 8, { fn: (x, y, z, nx, ny, nz, nd, f) => {
    if (f === 5) return "br";
    const a = Math.atan2(y, x);
    if (Math.abs(((a * 8 / Math.PI) + 20) % 1) < 0.08) return "w1";
    if (z < 1.6) return "r1";
    return nd > 0.45 ? "wt" : (nd > 0.15 ? "W" : "w3");
  }});
  // Red decorative wooden skylight ring (toono) at roof peak
  cyl(0, 0, 28.5, 30.8, 5.6, 5.0, ["r0","r1","r2"], 10, { open: true, hol: 3.4 });
  saveStatic();

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    loadStatic();

    const ph = (t / 48) * Math.PI * 2;
    const sw = Math.sin(ph * 2) * 1.1;
    // Swaying red tassel cord flanking yurt entrance door!
    for (const sx of [-5.2, 5.2]) {
      const tp = pxProj(sx, 17.5, 11.2);
      puff2(tp[0] + sw * 0.7, tp[1] + 2.0, 1.1, 2.2, "r2", "r0", 360, 30, 1);
      put(Math.round(tp[0] + sw * 0.8), Math.round(tp[1] + 4.0), 362, "gd", 31, 1);
    }
    // Thin wisps of pale white smoke rising softly from central round skylight!
    const sp = pxProj(0, 0, 31.2);
    for (let i = 0; i < 3; i++) {
      const u = ((t / 48) + i / 3) % 1;
      puff2(sp[0] + Math.sin(u * Math.PI * 2 + i) * 1.8, sp[1] - u * 12.5, 1.6 + u * 1.4, 1.2 + u * 1.0, u < 0.5 ? "wt" : "w2", "sm", 850, 70, 1);
    }
    flush(3.4, true, INK);
    return canvas;
  };
})();
return nomad_yurt_iso;
},
function(){
const stilt_house_iso = (() => {
  // 高床式住居　12fps・48コマ（アイソメトリック）
  const pal = {"K":"#261522","w0":"#16385e","w1":"#1e5b8f","w2":"#2d8ac4","w3":"#63c0eb","wc":"#c4f0ff","wt":"#ffffff","b0":"#4d2424","b1":"#753828","b2":"#a35432","b3":"#c4864b","b4":"#e6b46e","t0":"#5e3c25","t1":"#8a5d32","t2":"#b88644","t3":"#deb45e","t4":"#f5da8c","r":"#c92a38","R":"#f25750","Q":"#f5ebe0"};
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
  let S = 0.9, CX = 41, CY = 57;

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


  const wdR = ["b0","b1","b2","b3","b4"];
  const thR = ["t0","t1","t2","t3","t4"];
  clearBuf();

  // Narrow oval turquoise water pool underneath stilts!
  cyl(0, 2.0, -3.5, 0.2, 22.5, 22.5, ["w0","w1","w2","w3"], 1, { fn: (x, y, z, nx, ny, nz, nd, f) => {
    if (f !== 5) return "w0";
    const d = Math.hypot(x, y);
    return d < 12 ? "w1" : (d < 17 ? "w2" : "w3");
  }});
  // Wooden support stilts rising up out of water pool
  for (const [sx, sy] of [[-12.5, -6.5], [12.5, -6.5], [-12.5, 11.5], [12.5, 11.5], [0, -6.5], [0, 11.5]]) {
    cyl(sx, sy, -0.5, 12.0, 1.5, 1.4, wdR, 4);
  }
  // Wooden veranda platform deck
  box(-15.0, -8.5, 11.5, 15.0, 13.5, 13.8, wdR, 6, (x, y, z, f) => {
    if (f === 5) return (Math.floor(x + 20) & 1) ? "b4" : "b3";
    return f === 1 ? "b0" : "b2";
  });
  // Main raised timber hut
  box(-11.5, -7.5, 13.8, 11.5, 7.5, 26.0, wdR, 8, (x, y, z, f) => {
    if (f === 5) return "b3";
    if (f === 3) {
      if (Math.abs(x) < 3.6 && z < 23.0) return "b0";
      return (Math.floor(x + 20) & 1) ? "b3" : "b2";
    }
    return f === 1 ? "b1" : "b3";
  });
  // Slanted wooden ladder descending from veranda deck down into water!
  line3(-2.4, 13.2, 12.8, -2.4, 18.8, 0.2, "b3", 0, 14, 1, 0.35);
  line3(2.4, 13.2, 12.8, 2.4, 18.8, 0.2, "b3", 0, 14, 1, 0.35);
  for (let i = 1; i <= 4; i++) {
    const u = i / 5;
    line3(-2.4, 13.2 + u * 5.6, 12.8 - u * 12.6, 2.4, 13.2 + u * 5.6, 12.8 - u * 12.6, "b4", 0, 15, 1, 0.35);
  }
  // Broad golden thatched hip roof!
  function thFn(x, y, z, nx, ny, nz, nd) {
    return (Math.floor(z / 2.2) & 1) ? (nd > 0.25 ? "t4" : "t3") : (nd > 0.25 ? "t3" : "t1");
  }
  quad([-16.8, 13.0, 24.5], [16.8, 13.0, 24.5], [8.5, 0, 38.0], [-8.5, 0, 38.0], thR, 20, { two: true, fn: thFn });
  quad([-16.8, -11.5, 24.5], [-8.5, 0, 38.0], [8.5, 0, 38.0], [16.8, -11.5, 24.5], thR, 21, { two: true, fn: thFn });
  tri([-16.8, -11.5, 24.5], [-16.8, 13.0, 24.5], [-8.5, 0, 38.0], thR, 22, { two: true, fn: thFn });
  tri([16.8, 13.0, 24.5], [16.8, -11.5, 24.5], [8.5, 0, 38.0], thR, 23, { two: true, fn: thFn });
  line3(-8.8, 0, 38.2, 8.8, 0, 38.2, "t4", 1, 24, 0, 0.3);
  saveStatic();

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    loadStatic();

    const ph = (t / 48) * Math.PI * 2;
    // Expanding white water ripples ringing around stilt legs!
    for (const [rx, ry, off] of [[-12.5, 11.5, 0], [12.5, 11.5, 0.5]]) {
      const u = ((t / 48) + off) % 1;
      const wp = pxProj(rx, ry, 0.4);
      ring2(wp[0], wp[1], 2.5 + u * 4.2, 1.3 + u * 2.1, u < 0.6 ? "wc" : "w3", 30, 30, 1, 0.32);
    }
    // Fluttering cloth hanging beneath front veranda eave
    const fl = Math.sin(ph * 2) * 1.1;
    const cp = pxProj(7.8 + fl * 0.5, 13.2, 22.8);
    puff2(cp[0], cp[1], 1.5, 2.2, "R", "r", 360, 40, 1);
    flush(3.4, true, INK);
    return canvas;
  };
})();
return stilt_house_iso;
},
function(){
const alpine_chalet_iso = (() => {
  // アルプスの山小屋　12fps・48コマ（アイソメトリック）
  const pal = {"K":"#261522","s0":"#433e54","s1":"#5c5872","s2":"#7b7892","s3":"#9ea0b6","s4":"#c5cad9","b0":"#3b1f23","b1":"#4d2424","b2":"#5c2f2a","b3":"#753828","b4":"#824632","b5":"#a35432","b6":"#cc7a44","r":"#f25750","p":"#ff9c8a","lf":"#3a874d","Y":"#ffca4d","y":"#fff7ba","O":"#f28c28","m0":"#828da6","m1":"#adb7cc","m2":"#d4dce8","wt":"#f2f6fc"};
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
  let S = 0.85, CX = 41, CY = 55;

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


  const stR = ["s0","s1","s2","s3","s4"];
  const wdR = ["b1","b3","b5","b6"];
  const rfR = ["b0","b2","b4"];
  clearBuf();

  // Grounded cobblestone mountain foundation base!
  box(-18, -13, -2, 18, 13, 8.2, stR, 1, (x, y, z, f) => {
    if (f === 5) return "s3";
    const row = Math.floor((z + 4) / 2.6);
    if (((z + 4) % 2.6) < 0.4) return "s0";
    return f === 1 ? "s1" : (((Math.floor((x + 20 + row * 1.5) / 3.8)) & 1) ? "s3" : "s2");
  });
  // Warm log timber upper chalet floor
  box(-16, -11, 8.2, 16, 11, 22.0, wdR, 4, (x, y, z, f) => {
    if (f === 5) return "b5";
    if (f === 3) {
      if (Math.abs(x) < 12 && Math.abs(x) > 3.5 && z > 12.2 && z < 17.8) return "b0";
      if (Math.abs(x) < 2.2 && z < 16.5) return "b1";
      return (Math.floor(z * 0.9) & 1) ? "b5" : "b3";
    }
    return f === 1 ? "b3" : "b5";
  });
  // Steep triangular gable walls
  tri([-16, 11, 22.0], [16, 11, 22.0], [0, 11, 36.5], wdR, 6, { two: true, fn: (x, y, z) => (Math.floor(z) & 1) ? "b5" : "b3" });
  tri([16, -11, 22.0], [-16, -11, 22.0], [0, -11, 36.5], wdR, 6, { two: true, fn: () => "b3" });
  // Timber front balcony with red flower boxes!
  box(-14.5, 11.0, 9.2, 14.5, 14.2, 12.2, wdR, 12, (x, y, z, f) => f === 5 ? "b6" : "b3");
  for (const fx of [-9.0, 9.0]) {
    box(fx - 3.5, 12.6, 12.2, fx + 3.5, 14.6, 13.8, ["b1","b3"], 14);
    dot3(fx - 1.8, 13.6, 14.4, "lf", 1, 15, 1, 0.35);
    dot3(fx + 1.8, 13.6, 14.4, "lf", 1, 15, 1, 0.35);
    dot3(fx - 1.6, 13.6, 15.2, "r", 1, 16, 1, 0.4);
    dot3(fx + 0.2, 13.6, 15.3, "p", 1, 16, 1, 0.4);
    dot3(fx + 2.0, 13.6, 15.1, "r", 1, 16, 1, 0.4);
  }
  // Steep dark timber overhanging gabled alpine roof!
  quad([-19.5, 13.5, 20.5], [0, 13.5, 37.8], [0, -13.5, 37.8], [-19.5, -13.5, 20.5], rfR, 20, { two: true, fn: (x, y, z) => (Math.floor(z / 2.2) & 1) ? "b4" : "b2" });
  quad([0, 13.5, 37.8], [19.5, 13.5, 20.5], [19.5, -13.5, 20.5], [0, -13.5, 37.8], rfR, 21, { two: true, fn: (x, y, z) => (Math.floor(z / 2.2) & 1) ? "b2" : "b0" });
  line3(0, -14.0, 38.0, 0, 14.0, 38.0, "b6", 1, 22, 0, 0.35);
  // Tall grey stone chimney rising up left roof slope
  box(-13.2, -3.5, 24.0, -8.2, 1.5, 38.5, stR, 24, (x, y, z, f) => f === 5 ? "s0" : (f === 1 ? "s1" : "s3"));
  saveStatic();

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    loadStatic();

    const ph = (t / 48) * Math.PI * 2;
    const warm = Math.sin(ph * 3) > 0;
    // Warm amber glowing lattice panes on chalet front & upper gable!
    for (const [wx, wy, wz] of [[-7.8, 11.4, 15.0], [7.8, 11.4, 15.0], [0, 11.4, 27.5]]) {
      const wp = pxProj(wx, wy, wz);
      puff2(wp[0], wp[1], 2.0, 2.2, warm ? "y" : "Y", "O", 340, 30, 1);
      put(Math.round(wp[0]), Math.round(wp[1]), 342, "b0", 31, 1);
    }
    // Cozy white smoke clouds billowing gently out of stone chimney!
    const sp = pxProj(-10.7, -1.0, 40.0);
    for (let i = 0; i < 3; i++) {
      const u = ((t / 48) + i / 3) % 1;
      puff2(sp[0] + u * 4.0 + Math.sin(u * Math.PI * 2) * 1.4, sp[1] - u * 12.0, 2.0 + u * 1.8, 1.5 + u * 1.3, u < 0.5 ? "wt" : "m2", "m1", 850, 70, 1);
    }
    flush(3.4, true, INK);
    return canvas;
  };
})();
return alpine_chalet_iso;
},
function(){
const lighthouse_outpost_iso = (() => {
  // 浮遊灯台基地　12fps・48コマ（アイソメトリック）
  const pal = {"K":"#14192b","r0":"#444056","r1":"#5c5870","r2":"#797791","s0":"#3a4159","s1":"#586480","s2":"#91a1bd","s3":"#c2cfe3","s4":"#edf4ff","w0":"#929db8","w1":"#bcc6dc","W":"#f7faff","wt":"#ffffff","d0":"#302c40","d1":"#48435e","R":"#c92a38","rp":"#ff9c8a","b0":"#78ccff","b1":"#dcffff","Y":"#ffd147","y":"#fff7ba","yy":"#fff9cc"};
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
  let S = 0.9, CX = 42, CY = 52;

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


  const rkR = ["r0","r1","r2"];
  const mtR = ["s0","s1","s2","s3","s4"];
  clearBuf();

  // Conical jagged floating rock island underside!
  cyl(0, 0, -14.0, 2.0, 1.8, 15.2, rkR, 1, { fn: (x, y, z, nx, ny, nz, nd, f) => {
    if (f === 5) return "r2";
    const crag = ((Math.floor(x * 0.7 + y * 0.6 + z * 0.8)) & 1);
    return nd > 0.25 ? (crag ? "r2" : "r1") : (crag ? "r1" : "r0");
  }});
  // Gleaming silver levitation ring encircling the rock rim!
  cyl(0, 0, 1.6, 5.4, 17.6, 17.6, mtR, 5, { hol: 14.5, fn: (x, y, z, nx, ny, nz, nd, f) => {
    if (f === 5) return "s4";
    return nd > 0.35 ? "s4" : (nd > 0.05 ? "s3" : (nd > -0.25 ? "s2" : "s0"));
  }});
  // Crisp black-and-white horizontally striped cylindrical lighthouse tower!
  cyl(0, 0, 5.4, 30.0, 7.6, 5.0, ["d0","d1","w0","w1","W"], 10, { fn: (x, y, z, nx, ny, nz, nd, f) => {
    if (f === 5) return "s2";
    const band = Math.floor((z - 5.4) / 6.2) & 1;
    if (band === 0) return nd > 0.25 ? "W" : (nd > -0.1 ? "w1" : "w0");
    return nd > 0.15 ? "d1" : "d0";
  }});
  // Lantern balcony gallery ring & bright red dome cap!
  cyl(0, 0, 30.0, 31.8, 6.8, 6.8, mtR, 14);
  cyl(0, 0, 31.8, 36.2, 4.4, 4.4, ["y","yy"], 15, { fn: (x, y, z, nx, ny, nz, nd, f) => f === 5 ? "R" : (nd > 0 ? "yy" : "y") });
  ell(0, 0, 36.0, 4.8, 4.8, 4.0, ["R","rp"], 18, { minZ: 35.8, fn: (x, y, z, nx, ny, nz, nd) => nd > 0.4 ? "rp" : "R" });
  saveStatic();

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const dy = Math.round(Math.sin((t / 48) * Math.PI * 2) * 2);
    loadStatic(0, dy);

    const ph = (t / 48) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 3);
    // Pulsing cyan anti-gravity thruster glow directly beneath floating rock!
    const tp = pxProj(0, 0, -14.8);
    const ty = tp[1] + dy;
    puff2(tp[0], ty + 2, 7.2 + pulse * 2.0, 2.2 + pulse * 0.8, "b0", null, 20, 30, 2);
    puff2(tp[0], ty + 1, 4.0 + pulse * 1.2, 1.4, "b1", null, 22, 31, 2);
    puff2(tp[0], ty, 2.0, 0.9, "wt", null, 24, 32, 2);
    // Rotating sweeping yellow lighthouse beacon cone (noInk=2 so light has NO dark outline)!
    const bp = pxProj(0, 0, 34.0);
    const bx = bp[0], by = bp[1] + dy;
    const dir = Math.cos(ph);
    const span = Math.abs(dir);
    if (span > 0.14) {
      const sgn = dir >= 0 ? 1 : -1;
      const len = 10 + span * 16;
      for (let i = 2; i <= len; i++) {
        const px = Math.round(bx + sgn * i);
        const half = Math.max(1, Math.round(i * 0.28));
        for (let oy = -half; oy <= half; oy++) {
          const py = Math.round(by + oy - i * 0.06);
          if (px < 3 || px >= N - 3 || py < 3 || py >= N - 3) continue;
          const c = (Math.abs(oy) <= half * 0.45 && i < len * 0.65) ? "yy" : (Math.abs(oy) < half ? "y" : "Y");
          put(px, py, 800, c, 50, 2);
        }
      }
    }
    puff2(bx, by, 2.2, 1.8, "wt", "yy", 820, 52, 1);
    flush(3.4, true, INK);
    return canvas;
  };
})();
return lighthouse_outpost_iso;
}
]);
