window.pixelBatch("2631-iso",[
function(){
const flower_shop_iso = (() => {
  // 花屋　12fps・48コマ（アイソメトリック）
  const pal = {"K":"#162426","g0":"#1d4234","g1":"#2c6b4d","g2":"#459c6c","g3":"#74cc8c","g4":"#b4ebc0","p":"#968696","q":"#c8b8b6","Q":"#e9d8c4","W":"#fff2df","wt":"#ffffff","h":"#753828","H":"#a35432","a":"#123845","b":"#2e95a1","c":"#65d1d4","C":"#ccfaff","r":"#f25750","R":"#ff9c8a","Y":"#ffd147","pk":"#f799b4","PK":"#ffd4e1","lf":"#3a874d"};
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
  let S = 0.85, CX = 40, CY = 52;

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


  const wlR = ["p","q","Q","W"];
  clearBuf();

  box(-20, -14, -2, 20, 17, 2.2, ["p","q","Q"], 1, (x, y, z, f) => f === 5 ? "Q" : f === 1 ? "p" : "q");
  box(-17, -11, 2.2, 17, 11, 22.0, wlR, 4, (x, y, z, f) => {
    if (f === 5) return "Q";
    if (f === 3) {
      if (x > -13.5 && x < 4.5 && z > 6.0 && z < 16.5) {
        if (Math.abs(x + 4.5) < 0.45) return "H";
        return (x + z) < 10 ? "C" : "c";
      }
      if (x > 7.5 && x < 14.0 && z < 16.0) return (x < 8.4 || x > 13.1 || z > 15.0) ? "h" : "H";
      if (z > 20.0) return "W";
      return "Q";
    }
    return f === 1 ? "q" : "W";
  });
  // Flat shop parapet roof
  box(-18.5, -12.5, 21.8, 18.5, 12.5, 24.8, ["g1","g2","g3","g4"], 8, (x, y, z, f) => f === 5 ? "g4" : f === 1 ? "g1" : "g3");
  box(-16.0, -10.0, 24.0, 16.0, 10.0, 25.5, wlR, 9, (x, y, z, f) => f === 5 ? "q" : "Q");
  // Wooden outdoor flower shelf in front of wide glass pane
  box(-14.0, 11.4, 2.2, 3.8, 15.2, 6.2, ["h","H"], 15, (x, y, z, f) => f === 5 ? "H" : "h");
  for (const [fx, fc] of [[-11.8, "r"], [-8.2, "Y"], [-4.6, "pk"], [-1.0, "r"], [2.0, "Y"]]) {
    cyl(fx, 13.4, 6.2, 8.6, 1.4, 1.6, ["h","H"], 16);
    dot3(fx, 13.4, 9.2, "lf", 1, 17, 1, 0.35);
    dot3(fx, 13.4, 10.2, fc, 1, 18, 1, 0.4);
  }
  saveStatic();

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    loadStatic();

    const ph = (t / 48) * Math.PI * 2;
    const flap = Math.sin(ph * 2) * 0.65;
    // Pale green & cream striped sloped awning flapping lightly at hem
    quad([-18.0, 11.2, 21.0], [18.0, 11.2, 21.0], [18.0, 16.8, 16.5 + flap], [-18.0, 16.8, 16.5 + flap], ["g1","g2","g3"], 25, { two: true, fn: (x, y, z) => ((Math.floor((x + 20) / 4.2) & 1) === 0) ? (y > 15.0 ? "g2" : "g3") : (y > 15.0 ? "q" : "wt") });
    // Tiny pink petal floating gently off flower shelf!
    const u = (t / 48);
    const pp = pxProj(-6.0 + Math.sin(u * Math.PI * 2) * 4.5, 16.0, 11.0 - u * 7.5);
    puff2(pp[0], pp[1], 1.1, 0.9, "PK", "pk", 420, 40, 1);
    flush(3.4, true, INK);
    return canvas;
  };
})();
return flower_shop_iso;
},
function(){
const cafe_bistro_iso = (() => {
  // 街角のカフェ　12fps・48コマ（アイソメトリック）
  const pal = {"K":"#261522","h":"#3b1f23","H":"#5c2f2a","J":"#824632","T":"#a86240","U":"#cf895a","p":"#968696","q":"#c8b8b6","Q":"#e9d8c4","W":"#fff2df","c":"#fbf0dc","s":"#3a4159","S":"#928284","m":"#bcc6dc","M":"#dfe6f2","w":"#f7faff","wt":"#ffffff","Y":"#ffca4d","y":"#fff099","F":"#fff7ba"};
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
  let S = 0.8, CX = 41, CY = 54;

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


  const wlR = ["p","q","Q","W"];
  clearBuf();

  box(-20, -14, -2, 20, 18, 2.4, ["S","m","M"], 1, (x, y, z, f) => f === 5 ? "M" : f === 1 ? "S" : "m");
  box(-17, -11, 2.4, 17, 11, 23.0, wlR, 4, (x, y, z, f) => {
    if (f === 5) return "Q";
    if (f === 3) {
      if (x > -13.5 && x < 2.5 && z > 6.5 && z < 16.0) {
        if (Math.abs(x + 5.5) < 0.45) return "h";
        return "Y";
      }
      if (x > 6.0 && x < 13.5 && z < 15.8) return (x < 6.9 || x > 12.6 || z > 14.8) ? "h" : "J";
      return "W";
    }
    if (f === 1 && Math.abs(y) < 4.5 && z > 7.5 && z < 15.0) return "J";
    return f === 1 ? "q" : "W";
  });
  box(-18.8, -12.8, 22.8, 18.8, 12.8, 26.2, ["h","H","J"], 8, (x, y, z, f) => f === 5 ? "M" : f === 1 ? "h" : "H");
  // Cream & brown striped bistro awning
  quad([-17.8, 11.2, 21.4], [17.8, 11.2, 21.4], [17.8, 15.6, 17.8], [-17.8, 15.6, 17.8], wlR, 14, { two: true, fn: (x, y, z) => ((Math.floor((x + 20) / 4.2) & 1) === 0) ? "c" : "T" });
  // Sidewalk round bistro table with tiny white cup
  cyl(-10.5, 16.0, 2.4, 6.2, 0.7, 0.7, ["s","S"], 18);
  cyl(-10.5, 16.0, 6.2, 7.2, 3.2, 3.2, wlR, 19, { fn: (x, y, z, nx, ny, nz, nd, f) => f === 5 ? "wt" : "m" });
  // Iconic large white coffee cup sign on rooftop!
  cyl(0, 0, 26.2, 37.5, 6.5, 7.5, ["m","M","w"], 25, { fn: (x, y, z, nx, ny, nz, nd, f) => f === 5 ? "H" : sh(["m","M","w"], nd, 0, 0) });
  box(7.0, -1.2, 29.0, 10.6, 1.2, 35.0, ["m","M","w"], 26, (x, y, z, f) => (Math.abs(x - 8.2) < 1.2 && z > 30.2 && z < 33.8) ? null : "w");
  saveStatic();

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    loadStatic();

    const ph = (t / 48) * Math.PI * 2;
    const warm = Math.sin(ph * 3) > 0;
    for (const wx of [-9.5, -1.5]) {
      const wp = pxProj(wx, 11.4, 11.5);
      puff2(wp[0], wp[1], 1.7, 2.2, warm ? "F" : "y", "Y", 300, 35, 1);
    }
    // Curling white steam rising from giant rooftop coffee cup!
    const cp = pxProj(0, 0, 39.2);
    for (let i = 0; i < 3; i++) {
      const u = ((t / 48) + i / 3) % 1;
      const sx = cp[0] + Math.sin(u * Math.PI * 2 + i) * 2.2;
      const sy = cp[1] - u * 13.5;
      puff2(sx, sy, 2.0 + u * 1.8, 1.4 + u * 1.2, u < 0.5 ? "wt" : "M", "m", 850, 70, 1);
    }
    flush(3.4, true, INK);
    return canvas;
  };
})();
return cafe_bistro_iso;
},
function(){
const used_bookstore_iso = (() => {
  // 古書店　12fps・48コマ（アイソメトリック）
  const pal = {"K":"#162426","g0":"#183736","g1":"#1f594f","g2":"#2d826c","g3":"#4fb08a","g4":"#8cd9b2","h":"#3b1f23","H":"#5c2f2a","J":"#824632","T":"#a86240","U":"#cc7a44","r":"#c92a38","R":"#f25750","b":"#3a62ab","B":"#578cd6","v":"#995dc4","Y":"#ffca4d","y":"#fff7ba","O":"#f28c28","gd":"#de982b","s":"#3a4159","Q":"#e6d6c3"};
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
  let S = 0.85, CX = 40, CY = 52;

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


  const grR = ["g0","g1","g2","g3","g4"];
  clearBuf();

  box(-19, -13, -2, 19, 16, 2.2, ["s","H","T"], 1, (x, y, z, f) => f === 5 ? "T" : "H");
  box(-16.5, -10.5, 2.2, 16.5, 10.5, 22.0, grR, 4, (x, y, z, f) => {
    if (f === 5) return "g1";
    if (f === 3) {
      if (x > -13.5 && x < -4.5 && z < 16.5) {
        if (x < -12.6 || x > -5.4 || z > 15.6) return "g0";
        if (z > 9.0 && z < 14.5) return "O";
        return "g2";
      }
      if (x > -2.5 && x < 14.0 && z > 6.5 && z < 16.5) return "g0";
      return "g2";
    }
    return f === 1 ? "g1" : "g2";
  });
  quad([-19.2, 14.0, 20.5], [19.2, 14.0, 20.5], [19.2, -12.8, 28.8], [-19.2, -12.8, 28.8], ["h","H","J","T","U"], 15, { two: true, fn: (x, y, z) => (Math.floor(z / 2.2) & 1) ? "T" : "J" });
  quad([-19.2, -12.8, 28.8], [19.2, -12.8, 28.8], [19.2, -10.5, 22.0], [-19.2, -10.5, 22.0], grR, 14, { two: true });
  // Colorful outdoor book shelf filled with tiny book spines!
  box(-1.5, 11.0, 2.2, 14.5, 14.2, 8.2, ["h","H","J"], 20, (x, y, z, f) => {
    if (f === 5) return "T";
    if (f === 3 && z > 3.2 && z < 7.6) {
      const idx = Math.floor((x + 20) / 1.6) % 5;
      return ["r","b","Y","g4","v"][idx];
    }
    return "H";
  });
  saveStatic();

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    loadStatic();

    const ph = (t / 48) * Math.PI * 2;
    const warm = Math.sin(ph * 3) > 0;
    // Warm glowing yellow interior reading lamp shining through panes
    const lp = pxProj(5.5, 10.8, 12.2);
    puff2(lp[0], lp[1], 4.8, 2.8, warm ? "y" : "Y", "O", 290, 30, 1);
    const dp = pxProj(-9.0, 10.8, 11.8);
    puff2(dp[0], dp[1], 2.2, 2.0, warm ? "Y" : "O", null, 290, 31, 1);
    // Tiny hanging door sign tag gently swaying on left front
    const sw = Math.sin(ph * 2) * 1.1;
    const sp = pxProj(-14.5 + sw * 0.4, 14.5, 15.8);
    puff2(sp[0], sp[1], 1.4, 1.8, "Q", "gd", 350, 40, 1);
    flush(3.4, true, INK);
    return canvas;
  };
})();
return used_bookstore_iso;
},
function(){
const convenience_store_iso = (() => {
  // コンビニエンスストア　12fps・48コマ（アイソメトリック）
  const pal = {"K":"#1a1a2e","g0":"#2c6b4d","g1":"#459c6c","g2":"#74cc8c","O":"#f28c28","Y":"#ffca4d","a":"#929db8","b":"#bcc6dc","c":"#dfe6f2","W":"#f7faff","wt":"#ffffff","s":"#123845","S":"#1c3b4a","d":"#2e95a1","D":"#65d1d4","C":"#ccfaff","cy":"#b8f0ff"};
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
  let S = 0.8, CX = 41, CY = 52;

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


  const wlR = ["a","b","c","W"];
  clearBuf();

  box(-22, -14, -2, 22, 16, 2.0, wlR, 1, (x, y, z, f) => f === 5 ? "W" : f === 1 ? "a" : "c");
  box(-20, -11, 2.0, 20, 11, 21.0, wlR, 4, (x, y, z, f) => {
    if (f === 5) return "b";
    if (f === 3) {
      if (z < 14.5 && Math.abs(x) < 17.5) {
        if (Math.abs(x) < 5.5) return "S"; // auto sliding door cavity
        if (Math.abs(Math.abs(x) - 11.5) < 0.45) return "a";
        return z > 8.5 ? "C" : "D";
      }
      return "W";
    }
    if (f === 1 && Math.abs(y) < 7.0 && z > 4.0 && z < 14.0) return "d";
    return f === 1 ? "b" : "W";
  });
  // Iconic horizontal green-and-orange fascia band canopy!
  box(-21.2, -12.2, 15.0, 21.2, 13.0, 21.8, wlR, 8, (x, y, z, f) => {
    if (f === 5) return "W";
    if (z > 19.6) return "g1";
    if (z > 17.8) return "wt";
    if (z > 16.0) return "O";
    return "g0";
  });
  saveStatic();

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    loadStatic();

    const ph = (t / 48) * Math.PI * 2;
    const open = 0.05 + 0.95 * Math.pow(Math.max(0, Math.sin(ph)), 1.4);
    const gap = open * 2.8;
    // Smoothly parting automatic glass doors revealing bright white store glow!
    for (let x = -5.2; x <= 5.2; x += 0.65) {
      for (let z = 2.4; z <= 14.0; z += 0.8) {
        if (Math.abs(x) < gap) {
          dot3(x, 11.2, z, z > 9.0 ? "wt" : "cy", 0, 29, 1, 0.25);
        } else {
          dot3(x, 11.4, z, Math.abs(Math.abs(x) - gap) < 0.65 ? "a" : "D", 0, 30, 1, 0.4);
        }
      }
    }
    // Crisp interior ceiling fluorescent sparkle pulse
    const sp = pxProj(-11.0 + ((t * 0.6) % 22.0), 11.4, 12.2);
    put(Math.round(sp[0]), Math.round(sp[1]), 340, "wt", 40, 1);
    flush(3.4, true, INK);
    return canvas;
  };
})();
return convenience_store_iso;
},
function(){
const train_station_building_iso = (() => {
  // 木造駅舎　12fps・48コマ（アイソメトリック）
  const pal = {"K":"#261522","h":"#5c2f2a","s":"#6e6073","S":"#988b9b","q":"#c6b8b8","Q":"#e6d6c3","W":"#fbf0dc","wt":"#fffdf5","r":"#5e192d","R":"#8e1f36","E":"#c22d3e","P":"#e8514d","p":"#ff8c78","g":"#132c47","G":"#2a7bb0","B":"#54b7e8","C":"#b8f0ff","Y":"#ffca4d","y":"#fff7ba","O":"#f28c28","d":"#1a1a2e"};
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
  let S = 0.84, CX = 41, CY = 53;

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


  const rfR = ["r","R","E","P","p"];
  const wlR = ["q","Q","W"];
  clearBuf();

  box(-22, -13, -2, 22, 16, 2.6, ["s","S","q"], 1, (x, y, z, f) => f === 5 ? "q" : "S");
  // Retro cream clapboard station building
  box(-20, -10.5, 2.6, 20, 10.5, 19.5, wlR, 4, (x, y, z, f) => {
    if (f === 5) return "Q";
    if (f === 3) {
      if (Math.abs(x) < 5.0 && z < 14.5) return "h"; // arched ticket gate opening
      if (Math.abs(x) > 8.5 && Math.abs(x) < 16.5 && z > 7.0 && z < 14.5) {
        if (Math.abs(Math.abs(x) - 12.5) < 0.45 || Math.abs(z - 10.8) < 0.45) return "h";
        return "B";
      }
      if ((Math.floor(z * 1.1) & 1) === 0) return "Q";
      return "W";
    }
    return f === 1 ? "q" : "W";
  });
  tri([20, -10.5, 19.5], [20, 10.5, 19.5], [20, 0, 32.5], wlR, 6, { two: true, fn: () => "q" });
  tri([-20, 10.5, 19.5], [-20, -10.5, 19.5], [-20, 0, 32.5], wlR, 6, { two: true });
  // Bright red gabled roof
  function rfTile(x, y, z, nx, ny, nz, nd) {
    return (Math.floor(z / 2.6) & 1) ? (nd > 0.25 ? "P" : "E") : (nd > 0.25 ? "E" : "R");
  }
  quad([-22.5, 13.5, 17.5], [22.5, 13.5, 17.5], [22.5, 0, 33.8], [-22.5, 0, 33.8], rfR, 20, { two: true, fn: rfTile });
  quad([-22.5, 0, 33.8], [22.5, 0, 33.8], [22.5, -13.5, 17.5], [-22.5, -13.5, 17.5], rfR, 21, { two: true, fn: rfTile });
  line3(-23.0, 0, 34.1, 23.0, 0, 34.1, "p", 1, 22, 0, 0.35);
  // Central entrance clock gable pediment protruding forward!
  tri([-7.8, 12.2, 19.5], [7.8, 12.2, 19.5], [0, 12.2, 30.5], wlR, 24, { two: true, fn: () => "W" });
  quad([-8.8, 13.4, 18.8], [0, 13.4, 31.2], [0, 6.0, 31.2], [-8.8, 6.0, 18.8], rfR, 25, { two: true, fn: rfTile });
  quad([0, 13.4, 31.2], [8.8, 13.4, 18.8], [8.8, 6.0, 18.8], [0, 6.0, 31.2], rfR, 26, { two: true, fn: rfTile });
  saveStatic();

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    loadStatic();

    const ph = (t / 48) * Math.PI * 2;
    // Round white station clock with rotating minute hand!
    const cp = pxProj(0, 13.0, 24.8);
    const cx0 = Math.round(cp[0]), cy0 = Math.round(cp[1]);
    puff2(cx0, cy0, 3.2, 3.3, "wt", "r", 340, 35, 1);
    put(cx0, cy0, 342, "d", 36, 1);
    const hx = Math.round(Math.cos(ph - 1.5) * 2.2), hy = Math.round(Math.sin(ph - 1.5) * 2.2);
    put(cx0 + hx, cy0 + hy, 342, "d", 36, 1);
    put(cx0 + Math.round(hx * 0.5), cy0 + Math.round(hy * 0.5), 342, "d", 36, 1);
    put(cx0 + 1, cy0 + 1, 342, "d", 36, 1);
    // Warm glowing round ticket-gate lamp!
    const lp = pxProj(0, 11.4, 13.8);
    puff2(lp[0], lp[1], 1.5, 1.5, Math.sin(ph * 2) > 0 ? "y" : "Y", "O", 320, 40, 1);
    flush(3.4, true, INK);
    return canvas;
  };
})();
return train_station_building_iso;
},
function(){
const airport_terminal_iso = (() => {
  // 空港ターミナル　12fps・48コマ（アイソメトリック）
  const pal = {"K":"#1a1a2e","s":"#667491","S":"#91a1bd","m":"#c2cfe3","M":"#dfe6f2","wt":"#ffffff","g0":"#132c47","g1":"#2a7bb0","g2":"#3a62ab","g3":"#54b7e8","C":"#b8f0ff","Y":"#ffca4d","y":"#fff7ba"};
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
  let S = 0.87, CX = 39, CY = 53;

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


  const mtR = ["s","S","m","M","wt"];
  clearBuf();

  // Broad tarmac apron slab
  box(-22, -13, -2, 24, 14, 1.8, mtR, 1, (x, y, z, f) => f === 5 ? "M" : f === 1 ? "s" : "S");
  // Panoramic glass-walled terminal concourse
  box(-19, -10, 1.8, 12, 10, 17.5, ["g0","g1","g3","C"], 4, (x, y, z, f) => {
    if (f === 5) return "S";
    if (((x + 30) % 5.0) < 0.55 || Math.abs(z - 9.5) < 0.55) return "s";
    return f === 1 ? "g2" : (z > 12 ? "g3" : "g1");
  });
  // Elevated passenger boarding jet-bridge extending rightward!
  box(12, -3.5, 9.0, 25.0, 3.5, 14.5, mtR, 6, (x, y, z, f) => f === 5 ? "wt" : (Math.abs(y) < 1.2 && z > 11.2 && z < 13.4 ? "g3" : "m"));
  box(22.0, -2.5, 1.8, 24.5, 2.5, 9.0, mtR, 7, () => "S");
  // Dramatic sweeping curved silver vaulted terminal roof!
  for (let x = -21.0; x <= 14.0; x += 0.55) {
    for (let y = -12.0; y <= 12.0; y += 0.55) {
      const u = (x + 3.5) / 17.5;
      const arch = 17.2 + Math.sqrt(Math.max(0, 1 - u * u)) * 12.5;
      const c = arch > 27.5 ? "wt" : (arch > 23.5 ? "M" : "m");
      dot3(x, y, arch, c, 0, 20, 0, 0.25);
      if (y > 11.4 || x > 13.3) dot3(x, y, arch - 1.2, "s", 0, 21, 0, 0.25);
    }
  }
  saveStatic();

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    loadStatic();

    const ph = (t / 48) * Math.PI * 2;
    const active = ((t / 6) | 0) % 6;
    // Running beacon lights chasing left-to-right across curved roof edge!
    for (let i = 0; i < 6; i++) {
      const lx = -17.0 + i * 5.6;
      const u = (lx + 3.5) / 17.5;
      const lz = 17.6 + Math.sqrt(Math.max(0, 1 - u * u)) * 12.5;
      const lp = pxProj(lx, 12.0, lz);
      puff2(lp[0], lp[1], 1.1, 1.1, i === active ? "y" : "Y", null, 340, 35, 1);
    }
    // Sweeping white glass glint moving across terminal front
    const gx = -16.0 + (t / 48) * 26.0;
    for (let z = 3.0; z <= 16.0; z += 1.4) {
      const sp = pxProj(gx + z * 0.25, 10.4, z);
      put(Math.round(sp[0]), Math.round(sp[1]), 310, "wt", 40, 1);
    }
    flush(3.4, true, INK);
    return canvas;
  };
})();
return airport_terminal_iso;
},
function(){
const power_plant_iso = (() => {
  // 火力発電所　12fps・48コマ（アイソメトリック）
  const pal = {"K":"#1a1a2e","D":"#232638","s":"#3a4159","S":"#586480","a":"#7b7892","b":"#9ea0b6","c":"#c5cad9","d":"#dfe6f2","W":"#f7faff","wt":"#ffffff","r":"#541428","R":"#c92a38","p":"#ff9c8a","B":"#1fc2db","C":"#6ef5ff","cy":"#dcffff"};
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
  let S = 0.76, CX = 42, CY = 56;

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


  const grR = ["s","S","a","b","c"];
  clearBuf();

  box(-22, -15, -2, 22, 15, 2.2, grR, 1, (x, y, z, f) => f === 5 ? "b" : f === 1 ? "s" : "a");
  // Big industrial turbine hall
  box(-18, -11, 2.2, 14, 11, 22.0, grR, 4, (x, y, z, f) => {
    if (f === 5) return "b";
    if (f === 3 && z > 8.5 && z < 16.5 && Math.abs(x) < 13 && (Math.abs(x) % 5) < 3.0) return "D";
    return f === 1 ? "S" : "b";
  });
  // Electrical transformer steel yard block on front-left side
  box(-20.5, 11.2, 2.2, -9.5, 15.0, 14.5, grR, 8, (x, y, z, f) => f === 5 ? "a" : "s");
  // Two tall red-and-white striped smokestacks!
  for (const [sx, sy] of [[2.0, -7.0], [13.0, -7.0]]) {
    cyl(sx, sy, 22.0, 50.0, 3.8, 2.7, ["c","W"], 12, { fn: (x, y, z, nx, ny, nz, nd, f) => {
      if (f === 5) return "D";
      const band = Math.floor(z / 5.5) & 1;
      return band ? (nd > 0.2 ? "W" : "c") : (nd > 0.2 ? "p" : "R");
    }});
  }
  saveStatic();

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    loadStatic();

    const ph = (t / 48) * Math.PI * 2;
    const pulse = Math.sin(ph * 4) > 0;
    // Glowing cyan electrical transformer arcs!
    const ep = pxProj(-15.0, 13.5, 11.0);
    puff2(ep[0], ep[1], 2.2, 2.0, pulse ? "cy" : "C", "B", 340, 30, 1);
    star2(ep[0] + (pulse ? 2 : -2), ep[1] - 2, "wt", pulse ? 1 : 0, 345);
    // Rising white steam clouds billowing from BOTH tall smokestacks!
    for (const [sx, sy, off] of [[2.0, -7.0, 0], [13.0, -7.0, 0.35]]) {
      const sp = pxProj(sx, sy, 51.0);
      for (let i = 0; i < 3; i++) {
        const u = ((t / 48) + i / 3 + off) % 1;
        puff2(sp[0] + u * 5.0 + Math.sin(u * Math.PI * 2) * 1.2, sp[1] - u * 13.0, 2.3 + u * 2.0, 1.7 + u * 1.4, u < 0.5 ? "wt" : "d", "b", 850, 70, 1);
      }
    }
    flush(3.4, true, INK);
    return canvas;
  };
})();
return power_plant_iso;
},
function(){
const solar_power_station_iso = (() => {
  // 太陽光発電所　12fps・48コマ（アイソメトリック）
  const pal = {"K":"#1a1a2e","s":"#3a4159","S":"#667491","m":"#91a1bd","M":"#c2cfe3","e":"#dfe6f2","W":"#f7faff","wt":"#ffffff","n":"#253159","B":"#3a62ab","L":"#5470a8","A":"#8ec2f5","C":"#dcf7ff","g":"#23593d","G":"#8cf0ac","gl":"#ddffdf"};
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
  let S = 0.81, CX = 41, CY = 52;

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


  const pnR = ["n","B","L","A"];
  clearBuf();

  box(-22, -16, -2, 22, 16, 1.8, ["S","m","M"], 1, (x, y, z, f) => f === 5 ? "M" : f === 1 ? "S" : "m");
  // Small crisp white control shed on right corner
  box(9.0, -9.0, 1.8, 19.5, 5.5, 16.0, ["m","e","W"], 5, (x, y, z, f) => {
    if (f === 5) return "wt";
    if (f === 3 && x > 12 && x < 17 && z < 11.2) return "S";
    return f === 1 ? "e" : "W";
  });
  // Support struts for 3 rows of tilted solar panel arrays
  for (const py of [-10.0, 0.0, 10.0]) {
    cyl(-14.0, py, 1.8, 6.2, 0.9, 0.9, ["s","S"], 10);
    cyl(-2.0, py, 1.8, 6.2, 0.9, 0.9, ["s","S"], 10);
  }
  saveStatic();

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    loadStatic();

    const ph = (t / 48) * Math.PI * 2;
    const gleam = -22 + (t / 48) * 34;
    // Three neat rows of deep-navy tilted solar panels catching diagonal sunlight band!
    for (const py of [-10.0, 0.0, 10.0]) {
      quad([-19.0, py + 3.8, 5.8], [3.5, py + 3.8, 5.8], [3.5, py - 3.6, 11.4], [-19.0, py - 3.6, 11.4], pnR, 20, { two: true, fn: (x, y, z) => {
        if (Math.abs((x + 20) % 4.5) < 0.4 || Math.abs(y - py) < 0.35) return "M";
        const band = x + y * 0.4;
        if (Math.abs(band - gleam) < 2.2) return "wt";
        if (Math.abs(band - gleam) < 4.0) return "C";
        return ((Math.floor((x + 20) / 4.5) & 1) ? "B" : "L");
      }});
    }
    // Blinking green status indicator LED on white control shed!
    const lp = pxProj(14.2, 6.0, 13.5);
    puff2(lp[0], lp[1], 1.4, 1.4, Math.sin(ph * 4) > 0 ? "gl" : "G", "g", 340, 35, 1);
    flush(3.4, true, INK);
    return canvas;
  };
})();
return solar_power_station_iso;
},
function(){
const zoo_entrance_iso = (() => {
  // 動物園の正門　12fps・48コマ（アイソメトリック）
  const pal = {"K":"#162426","s":"#586480","S":"#8190ab","m":"#c2cfe3","M":"#edf4ff","g0":"#1f594f","g1":"#2c6b4d","g2":"#459c6c","g3":"#74cc8c","g4":"#b4ebc0","a":"#6c4333","b":"#976444","c":"#bf8a5c","d":"#e0b37e","e":"#f5d7a8","r":"#c92a38","R":"#f25750","p":"#ff9c8a","Y":"#ffd147","y":"#fff29c","B":"#2a7bb0"};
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
  let S = 0.94, CX = 41, CY = 55;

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


  const brR = ["a","b","c","d","e"];
  const grR = ["g0","g1","g2","g3","g4"];
  clearBuf();

  box(-22, -10, -2, 22, 12, 2.0, ["s","S","m"], 1, (x, y, z, f) => f === 5 ? "m" : "s");
  // Flanking warm brick-and-stone gate piers
  for (const px of [-15.5, 15.5]) {
    box(px - 4.0, -4.0, 2.0, px + 4.0, 4.0, 22.0, brR, 4, (x, y, z, f) => {
      if (f === 5) return "e";
      const r = Math.floor(z / 3.0);
      if ((z % 3.0) < 0.45) return "a";
      return f === 1 ? "b" : ((r & 1) ? "d" : "c");
    });
  }
  // Small blue ticket booth beside left pier
  box(-10.5, -3.5, 2.0, -4.8, 3.5, 11.5, ["s","B","m","M"], 8, (x, y, z, f) => f === 5 ? "M" : (f === 3 && z > 6.5 && z < 10.2 ? "M" : "B"));
  // Dramatic curved green overhead zoo archway roof!
  for (let x = -19.5; x <= 19.5; x += 0.55) {
    const u = x / 19.5;
    const zArch = 21.0 + Math.sqrt(Math.max(0, 1 - u * u)) * 12.5;
    for (let y = -5.5; y <= 5.5; y += 0.7) {
      const c = Math.abs(x) < 4.5 && y > 3.5 ? "Y" : (y > 2 ? "g3" : (zArch > 30 ? "g4" : "g2"));
      dot3(x, y, zArch, c, 0, 18, 0, 0.25);
      dot3(x, y, zArch - 1.5, "g1", 0, 18, 0, 0.25);
    }
  }
  // Gold crest circle badge on arch front center
  ell(0, 5.5, 33.2, 3.6, 1.4, 3.6, ["Y","y"], 22);
  saveStatic();

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    loadStatic();

    const ph = (t / 48) * Math.PI * 2;
    // Rotating silver turnstile gate bar in entry center!
    for (let i = 0; i < 3; i++) {
      const a = ph + (i * Math.PI * 2) / 3;
      line3(3.0, 0, 5.5, 3.0 + Math.cos(a) * 4.5, Math.sin(a) * 4.5, 5.5, "M", 0, 30, 1, 0.35);
    }
    cyl(3.0, 0, 2.0, 7.0, 1.0, 1.0, ["s","S","m"], 28);
    // Red & yellow pennant flags flapping atop left & right piers!
    drawFlag(-15.5, 0, 22.0, 1, 10.0, 7.5, ph * 2, "p", "R", "r", "s", 60);
    drawFlag(15.5, 0, 22.0, 1, 10.0, 7.5, ph * 2 + 1.2, "y", "Y", "c", "s", 64);
    flush(3.4, true, INK);
    return canvas;
  };
})();
return zoo_entrance_iso;
},
function(){
const concert_hall_iso = (() => {
  // コンサートホール　12fps・48コマ（アイソメトリック）
  const pal = {"K":"#1a1a2e","a":"#6a738d","b":"#929db8","c":"#bcc6dc","d":"#dfe6f2","W":"#f7faff","wt":"#ffffff","g0":"#132c47","g1":"#2a7bb0","g2":"#54b7e8","C":"#b8f0ff","O":"#de982b","Y":"#ffca4d","y":"#fff7ba"};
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
  let S = 0.83, CX = 42, CY = 54;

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


  const wlR = ["a","b","c","d","W"];
  clearBuf();

  // Wide white plaza podium
  box(-22, -16, -2, 22, 16, 2.4, wlR, 1, (x, y, z, f) => f === 5 ? "W" : f === 1 ? "b" : "d");
  // Broad curved glass lobby drum
  cyl(0, 0, 2.4, 15.8, 18.0, 18.0, ["g0","g1","g2","C"], 4, { fn: (x, y, z, nx, ny, nz, nd, f) => {
    if (f === 5) return "d";
    const a = Math.atan2(y, x);
    if (Math.abs(((a * 9 + 40) % 1.0)) < 0.14) return "a";
    return nd > 0.2 ? "g2" : "g1";
  }});
  // Crisp overlapping fan-shaped white architectural shell vaults!
  const shells = [
    { cx: 1.5, cy: 6.2, z0: 15.0, w: 19.2, h: 12.2, d: 7.0, tilt: 0.30, p: 11 },
    { cx: -0.5, cy: 0.2, z0: 15.0, w: 17.2, h: 18.8, d: 7.5, tilt: 0.42, p: 12 },
    { cx: -2.0, cy: -6.0, z0: 15.0, w: 14.5, h: 24.5, d: 7.2, tilt: 0.50, p: 13 }
  ];
  for (const shl of shells) {
    for (let u = -1; u <= 1; u += 0.018) {
      const arch = Math.sqrt(Math.max(0, 1 - u * u));
      const rx = shl.cx + u * shl.w;
      for (let v = 0; v <= 1; v += 0.042) {
        const taper = 1 - v * 0.56;
        const ry = shl.cy - v * shl.d;
        const rz = shl.z0 + arch * shl.h * (1 - v * 0.26) + v * shl.tilt * 6.5;
        const rib = (Math.abs((u * 4 + 10) % 1) < 0.06);
        const rim = v < 0.08 || v > 0.92;
        const c = rim ? (v < 0.08 ? "c" : "wt") : (rib ? "c" : (u < -0.1 ? "wt" : (u < 0.45 ? "W" : "d")));
        dot3(rx * taper + shl.cx * (1 - taper), ry, rz, c, 0, shl.p, 1, 0.25);
        if (v < 0.07 && u > -0.96 && u < 0.96) {
          dot3(rx * taper + shl.cx * (1 - taper), ry + 0.4, rz - 1.3, "a", 0, shl.p, 1, 0.25);
        }
      }
    }
  }
  saveStatic();

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    loadStatic();

    const ph = (t / 48) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 3);
    // Warm golden chandelier glow pulsing behind curved glass lobby!
    for (const [gx, gy] of [[-7.0, 16.6], [0, 18.0], [7.0, 16.6], [13.5, 12.0]]) {
      const gp = pxProj(gx, gy, 9.0);
      puff2(gp[0], gp[1], 1.6, 2.2, pulse > 0.5 ? "y" : "Y", "O", 300, 30, 1);
    }
    // Roof-edge sequential accent lights illuminating one by one!
    const act = ((t / 6) | 0) % 7;
    for (let i = 0; i < 7; i++) {
      const a = 0.25 + (i / 6) * 2.6;
      const lp = pxProj(Math.cos(a) * 19.2, Math.sin(a) * 15.2, 16.5);
      puff2(lp[0], lp[1], 1.0, 1.0, i === act ? "wt" : "Y", null, 350, 40, 1);
    }
    flush(3.4, true, INK);
    return canvas;
  };
})();
return concert_hall_iso;
}
]);
