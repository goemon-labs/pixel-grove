window.pixelBatch("2611-iso",[
function(){
const cathedral_spire_iso = (() => {
  // 大聖堂　12fps・48コマ（アイソメトリック）
  const pal = {"K":"#1a1a2e","D":"#26293a","n":"#1d284c","N":"#3a4159","s":"#545f7d","S":"#7785a6","A":"#a7b6d4","a":"#6a738d","b":"#929db8","c":"#bcc6dc","d":"#dfe6f2","W":"#f7faff","w":"#ffffff","u":"#1d4d75","B":"#3a62ab","C":"#b8f0ff","I":"#dcf7ff","h":"#5c2f2a","H":"#bd8c59","J":"#e3bc84","g":"#de982b","Y":"#ffc844","y":"#fff099","F":"#fff7ba"};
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
  let S = 0.76, CX = 42, CY = 57;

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
  const rfR = ["n","N","s","S","A"];
  function spire(sx, sy, part) {
    box(sx - 5.2, sy - 5.2, 0, sx + 5.2, sy + 5.2, 34.0, mbR, part, (x, y, z, f) => {
      if (f === 5) return "W";
      const dk = f === 1;
      const u = dk ? (y - sy) : (x - sx);
      if (z > 20.5 && z < 30.0 && Math.abs(u) < 2.2) return "D";
      if (z > 10.0 && z < 16.5 && Math.abs(u) < 1.3) return "B";
      if (Math.abs(z - 19.5) < 0.8 || Math.abs(z - 33.2) < 0.8) return dk ? "b" : "W";
      return dk ? "b" : ((Math.floor(z / 3.5) & 1) ? "d" : "c");
    });
    quad([sx - 5.9, sy + 5.9, 34.0], [sx + 5.9, sy + 5.9, 34.0], [sx, sy, 56.5], [sx, sy, 56.5], rfR, part + 1, { two: true });
    quad([sx + 5.9, sy + 5.9, 34.0], [sx + 5.9, sy - 5.9, 34.0], [sx, sy, 56.5], [sx, sy, 56.5], rfR, part + 2, { two: true });
    quad([sx - 5.9, sy - 5.9, 34.0], [sx + 5.9, sy - 5.9, 34.0], [sx, sy, 56.5], [sx, sy, 56.5], rfR, part + 3, { two: true });
    quad([sx - 5.9, sy + 5.9, 34.0], [sx - 5.9, sy - 5.9, 34.0], [sx, sy, 56.5], [sx, sy, 56.5], rfR, part + 4, { two: true });
    line3(sx, sy, 56.2, sx, sy, 62.5, "Y", 0, part + 5, 1, 0.35);
    line3(sx - 2.0, sy, 60.0, sx + 2.0, sy, 60.0, "y", 0, part + 5, 1, 0.35);
  }
  clearBuf();

  box(-21, -18, -2, 21, 16, 3.0, mbR, 1, (x, y, z, f) => f === 5 ? "W" : f === 1 ? "b" : "c");
  box(-15, -16, 3.0, 15, 10, 26.5, mbR, 4, (x, y, z, f) => {
    if (f === 5) return "d";
    const dk = f === 1;
    if (f === 1 && ((Math.abs(y + 8) < 2.2) || (Math.abs(y - 2) < 2.2)) && z > 8 && z < 19) return "B";
    if (f === 3 && Math.abs(x) < 4.5 && z < 14.5) {
      if (Math.abs(x) > 3.5 || z > 13.5) return "d";
      return "h";
    }
    return dk ? "b" : "d";
  });
  quad([-15.8, 10.5, 26.2], [-15.8, -16.5, 26.2], [0, -16.5, 36.5], [0, 10.5, 36.5], rfR, 6, { two: true });
  quad([0, 10.5, 36.5], [0, -16.5, 36.5], [15.8, -16.5, 26.2], [15.8, 10.5, 26.2], rfR, 7, { two: true });
  box(-8.5, 6.0, 3.0, 8.5, 12.2, 29.0, mbR, 10, (x, y, z, f) => {
    if (f === 5) return "W";
    if (f === 3) {
      const inDoor = (Math.abs(x) < 3.8 && z < 11.0) || (Math.hypot(x, z - 11.0) < 3.8 && z >= 11.0);
      if (inDoor) return Math.abs(x) < 0.45 ? "h" : "H";
      const dRim = (Math.abs(x) < 5.0 && z < 11.0) || (Math.hypot(x, z - 11.0) < 5.0 && z >= 11.0);
      if (dRim) return "W";
      if (Math.hypot(x, z - 21.8) < 5.4) return "g";
      return "d";
    }
    return "c";
  });
  tri([-8.5, 12.0, 29.0], [8.5, 12.0, 29.0], [0, 12.0, 37.5], mbR, 11, { two: true, fn: () => "W" });
  spire(-13.8, 9.2, 20);
  spire( 13.8, 9.2, 30);
  saveStatic();

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    loadStatic();

    const ph = (t / 48) * Math.PI * 2;
    const step = ((t / 6) | 0) % 4;
    const rp = pxProj(0, 12.4, 21.8);
    const rx = Math.round(rp[0]), ry = Math.round(rp[1]);
    puff2(rx, ry, 4.7, 4.9, "B", "u", 310, 40, 1);
    const cols = ["C", "y", "I", "Y"];
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      const dx = Math.round(Math.cos(a) * 2.3), dy = Math.round(Math.sin(a) * 2.3);
      put(rx + dx, ry + dy, 311, i === step ? "w" : cols[i], 41, 1);
    }
    put(rx, ry, 312, step % 2 === 0 ? "F" : "Y", 41, 1);
    const sw = Math.sin(ph * 2) * 1.1;
    for (const [bx, by] of [[-13.8, 9.2], [13.8, 9.2]]) {
      const bp = pxProj(bx + sw * 0.5, by + 5.2, 24.5);
      puff2(bp[0], bp[1], 1.5, 1.8, "Y", "g", 360, 50, 1);
    }
    flush(3.4, true, INK);
    return canvas;
  };
})();
return cathedral_spire_iso;
},
function(){
const colosseum_arena_iso = (() => {
  // 円形闘技場　12fps・48コマ（アイソメトリック）
  const pal = {"K":"#261522","D":"#2e1d1c","i":"#4a2e25","h":"#5c2f2a","a":"#976444","b":"#bf8a5c","c":"#d4a66a","d":"#e0b37e","e":"#edd08e","f":"#f5d7a8","W":"#fcf0c0","r":"#8d1930","R":"#c92a38","P":"#f25750","p":"#ff9c8a","y":"#fff099"};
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
  let S = 0.77, CX = 41, CY = 50;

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
  clearBuf();

  cyl(0, 0, -2, 3.0, 21.0, 21.0, ["c","d","e"], 1, { fn: (x, y, z, nx, ny, nz, nd, f) => {
    if (f === 5) return Math.hypot(x, y) < 12.5 ? "e" : "d";
    return "a";
  }});
  cyl(0, 0, 3.0, 9.5, 22.8, 22.8, stR, 4, { open: true, hol: 16.0, fn: (x, y, z, nx, ny, nz, nd, f) => {
    if (f === 2) return (Math.floor(z / 2.2) & 1) ? "a" : "c";
    const row = Math.floor(z / 3.2);
    const a = Math.atan2(y, x);
    if (((a * 10 + 40) % 1.0) > 0.30 && ((a * 10 + 40) % 1.0) < 0.74 && (z % 3.2) > 0.5 && (z % 3.2) < 2.6) return "D";
    return sh(stR, nd + (row * 0.05), 0, 0);
  }});
  cyl(0, 0, 9.5, 21.5, 24.5, 24.5, stR, 6, { open: true, hol: 20.5, fn: (x, y, z, nx, ny, nz, nd, f) => {
    if (f === 2) return "b";
    if (z > 10.6) return sh(stR, nd + 0.14, 0, 0);
    const a = Math.atan2(y, x);
    const archPhase = (a * 10 + 40) % 1.0;
    const tierZ = z % 5.6;
    if (archPhase > 0.25 && archPhase < 0.76 && tierZ > 1.0 && tierZ < 4.5) return "D";
    return sh(stR, nd, 0, 0);
  }});
  cyl(0, 0, 21.2, 23.0, 25.0, 25.0, stR, 8, { hol: 20.5, fn: (x, y, z, nx, ny, nz, nd, f) => f === 5 ? "W" : sh(stR, nd + 0.1, 0, 0) });
  cyl(0, 0, 23.0, 28.5, 24.5, 24.5, stR, 9, { open: true, hol: 21.5, fn: (x, y, z, nx, ny, nz, nd, f) => {
    const a = Math.atan2(y, x);
    if (a > 0.4 && a < 2.3) return null;
    if (f === 2) return "a";
    const archP = (a * 10 + 40) % 1.0;
    if (archP > 0.28 && archP < 0.74 && z < 4.0) return "D";
    return sh(stR, nd + 0.08, 0, 0);
  }});
  saveStatic();

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    loadStatic();

    const ph = (t / 48) * Math.PI * 2;
    const flags = [[-22.5, 0, 28.5], [-10, -21, 28.5], [14, -18, 28.5], [-18, 15, 23.0]];
    flags.forEach(([fx, fy, fz], i) => {
      line3(fx, fy, fz, fx, fy, fz + 8.5, "h", 0, 60, 1, 0.35);
      for (let u = 0; u <= 6.8; u += 0.55) {
        const f = u / 6.8;
        const w = Math.sin(ph * 2 + i * 0.9 - f * 4.2) * (0.35 + f * 1.1);
        const h = (1 - f * 0.65) * 2.1;
        for (let dz = -h; dz <= h; dz += 0.6) {
          dot3(fx + u * 0.85, fy - u * 0.85 + w * 0.35, fz + 6.8 + dz + w * 0.4,
            dz > h * 0.3 ? "p" : (dz < -h * 0.3 ? "r" : "R"), 0, 62, 0, 0.45);
        }
      }
    });
    for (let i = 0; i < 3; i++) {
      const u = ((t / 48) + i * 0.33) % 1;
      const dp = pxProj(-7 + u * 16, (i - 1) * 5.0 + Math.sin(u * Math.PI * 2) * 2, 4.2 + u * 3.0);
      puff2(dp[0], dp[1], 2.0 + u * 1.4, 1.1 + u * 0.7, u < 0.5 ? "W" : "f", null, 20, 70, 1);
    }
    flush(3.4, true, INK);
    return canvas;
  };
})();
return colosseum_arena_iso;
},
function(){
const bell_tower_iso = (() => {
  // 鐘楼　12fps・48コマ（アイソメトリック）
  const pal = {"K":"#261522","h":"#5c2f2a","a":"#634031","b":"#7a6159","c":"#8f6241","d":"#ab8b76","e":"#bd8c59","f":"#d6b694","g":"#e3bc84","q":"#f0d8b2","W":"#fff4d6","r":"#5e192d","R":"#8e1f36","E":"#c22d3e","P":"#e8514d","p":"#ff8c78","Y":"#ffc844","y":"#fff099","F":"#fff7ba"};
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
  let S = 0.73, CX = 42, CY = 61;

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


  const stR = ["d","f","q","W"];
  const rfR = ["r","R","E","P","p"];
  clearBuf();

  box(-14, -14, -2, 14, 14, 3.5, stR, 1, (x, y, z, f) => f === 5 ? "W" : f === 1 ? "d" : "f");
  box(-10.5, -10.5, 3.5, 10.5, 10.5, 35.5, stR, 4, (x, y, z, f) => {
    if (f === 5) return "q";
    const dk = f === 1;
    const u = dk ? y : x;
    if (Math.abs(z - 19.5) < 0.9 || Math.abs(z - 34.5) < 0.9) return dk ? "d" : "W";
    if (f === 3 && Math.abs(x) < 3.6 && z < 13.0) {
      if (Math.abs(x) > 2.6 || z > 12.0) return "W";
      return "h";
    }
    if (Math.abs(u) < 2.2 && z > 22.0 && z < 30.5) return dk ? "b" : "a";
    const r = Math.floor(z / 3.2);
    if ((z % 3.2) < 0.48 || ((u + 20 + (r & 1) * 2.2) % 4.5) < 0.48) return dk ? "b" : "d";
    return dk ? "f" : ((r + Math.floor(u / 4.5)) & 1 ? "W" : "q");
  });
  box(-12.2, -12.2, 34.5, 12.2, 12.2, 37.0, stR, 6, (x, y, z, f) => f === 5 ? "W" : f === 1 ? "d" : "q");
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
    box(sx * 8.2 - 1.4, sy * 8.2 - 1.4, 37.0, sx * 8.2 + 1.4, sy * 8.2 + 1.4, 51.0, stR, 10, (x, y, z, f) => f === 5 ? "W" : f === 1 ? "d" : "W");
  }
  box(-12.0, -12.0, 50.0, 12.0, 12.0, 52.5, stR, 12, (x, y, z, f) => f === 5 ? "W" : f === 1 ? "d" : "q");
  quad([-14.0, 14.0, 52.0], [14.0, 14.0, 52.0], [0, 0, 68.0], [0, 0, 68.0], rfR, 20, { two: true, fn: (x, y, z) => (Math.floor(z / 2.6) & 1) ? "P" : "E" });
  quad([14.0, 14.0, 52.0], [14.0, -14.0, 52.0], [0, 0, 68.0], [0, 0, 68.0], rfR, 21, { two: true, fn: (x, y, z) => (Math.floor(z / 2.6) & 1) ? "E" : "R" });
  quad([-14.0, -14.0, 52.0], [14.0, -14.0, 52.0], [0, 0, 68.0], [0, 0, 68.0], rfR, 22, { two: true });
  quad([-14.0, 14.0, 52.0], [-14.0, -14.0, 52.0], [0, 0, 68.0], [0, 0, 68.0], rfR, 23, { two: true });
  line3(0, 0, 67.5, 0, 0, 73.5, "Y", 0, 25, 1, 0.35);
  dot3(0, 0, 71.0, "y", 1, 25, 1, 0.35);
  saveStatic();

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    loadStatic();

    const ph = (t / 48) * Math.PI * 2;
    const sw = Math.sin(ph * 2);
    const bx = sw * 4.2, by = -sw * 1.4, bz = 42.5 + Math.abs(sw) * 1.2;
    line3(0, 0, 50.0, bx, by, bz + 2.8, "h", 0, 30, 1, 0.4);
    const bp = pxProj(bx, by, bz);
    puff2(bp[0], bp[1] - 1, 3.2, 3.2, "g", "c", 310, 31, 1);
    puff2(bp[0], bp[1] + 1.5, 4.2, 1.9, "e", "a", 311, 32, 1);
    put(Math.round(bp[0] - 1), Math.round(bp[1] - 1), 312, "y", 31, 1);
    put(Math.round(bp[0]), Math.round(bp[1] + 3), 312, "Y", 32, 1);
    const ringU = ((t % 24) / 24);
    if (ringU > 0.12 && ringU < 0.85) {
      const rr = 4.5 + ringU * 14.0;
      ring2(bp[0], bp[1] + 1, rr, rr * 0.72, ringU < 0.45 ? "F" : "y", 420, 40, 2, 0.24);
    }
    flush(3.4, true, INK);
    return canvas;
  };
})();
return bell_tower_iso;
},
function(){
const royal_palace_iso = (() => {
  // 王宮　12fps・48コマ（アイソメトリック）
  const pal = {"K":"#1a1a2e","n":"#1d284c","N":"#21458c","B":"#306bc4","L":"#55a0eb","A":"#9cd4ff","C":"#b8f0ff","a":"#6a738d","b":"#929db8","c":"#bcc6dc","d":"#dfe6f2","W":"#f7faff","w":"#ffffff","g":"#6e3b1f","G":"#ab6424","O":"#de982b","Y":"#ffc844","y":"#fff099","F":"#fff7ba","r":"#8d1930","R":"#c92a38","P":"#f25750"};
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
  let S = 0.78, CX = 42, CY = 57;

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
  const gdR = ["G","O","Y","y","F"];
  const blR = ["n","N","B","L","A"];
  clearBuf();

  box(-24, -14, -2, 24, 14, 3.0, mbR, 1, (x, y, z, f) => {
    if (f === 5) return (Math.abs(x) < 4.2 && y > 6) ? "R" : "W";
    return f === 1 ? "b" : "d";
  });
  box(-6.0, 14.0, -2, 6.0, 18.0, 1.5, mbR, 2, (x, y, z, f) => f === 5 && Math.abs(x) < 3.6 ? "R" : "d");
  box(-22, -10, 3.0, 22, 10, 19.5, mbR, 5, (x, y, z, f) => {
    if (f === 5) return "d";
    const dk = f === 1;
    if (f === 3 && Math.abs(x) > 10.5 && Math.abs(x) < 19.0 && z > 6.5 && z < 15.5) {
      if (Math.abs(Math.abs(x) - 14.8) < 2.2) return "B";
    }
    if (f === 1 && Math.abs(y) < 3.5 && z > 7 && z < 15) return "N";
    if (z > 17.8) return dk ? "b" : "W";
    return dk ? "c" : "W";
  });
  for (const sx of [-1, 1]) {
    const x0 = sx < 0 ? -23.0 : 9.0, x1 = sx < 0 ? -9.0 : 23.0;
    quad([x0, 11.0, 19.5], [x1, 11.0, 19.5], [x1 - 2.2, 8.2, 25.0], [x0 + 2.2, 8.2, 25.0], blR, 8, { two: true });
    quad([x1, 11.0, 19.5], [x1, -11.0, 19.5], [x1 - 2.2, -8.2, 25.0], [x1 - 2.2, 8.2, 25.0], blR, 9, { two: true });
    box(x0 + 2.2, -8.2, 24.5, x1 - 2.2, 8.2, 25.6, gdR, 10, (x, y, z, f) => f === 5 ? "d" : "Y");
    line3((x0 + x1) / 2, 0, 25.5, (x0 + x1) / 2, 0, 31.5, "Y", 0, 11, 1, 0.35);
  }
  box(-11.0, -11.0, 3.0, 11.0, 12.0, 28.0, mbR, 15, (x, y, z, f) => {
    if (f === 5) return "W";
    if (f === 3) {
      const inGate = (Math.abs(x) < 4.5 && z < 11.0) || (Math.hypot(x, z - 11.0) < 4.5 && z >= 11.0);
      if (inGate) return "n";
      const gRim = (Math.abs(x) < 5.6 && z < 11.0) || (Math.hypot(x, z - 11.0) < 5.6 && z >= 11.0);
      if (gRim) return "Y";
      if (Math.abs(x) > 7.5 || Math.abs(x) < 1.2) {
        if (z > 16.5 && z < 24.5 && Math.abs(x) < 1.6) return "C";
      }
      if (z > 17.5 && z < 24.0 && Math.abs(x) > 3.5 && Math.abs(x) < 7.2) return "B";
      if (z > 26.2 || Math.abs(z - 15.6) < 0.8) return "Y";
      return "W";
    }
    return f === 1 ? "c" : "d";
  });
  cyl(0, 0, 28.0, 35.5, 9.6, 9.6, mbR, 20, { fn: (x, y, z, nx, ny, nz, nd, f) => {
    if (f === 5) return "Y";
    const a = Math.atan2(y, x);
    if (z > 1.2 && z < 5.8 && ((a * 6 + 30) % 1.0) > 0.45 && ((a * 6 + 30) % 1.0) < 0.82) return "N";
    return sh(mbR, nd + 0.08, 0, 0);
  }});
  cyl(0, 0, 35.2, 37.0, 10.6, 10.4, gdR, 21, { nk: 1 });
  cyl(0, 0, 49.0, 53.0, 1.8, 0.7, gdR, 25, { nk: 1 });
  saveStatic();

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    loadStatic();

    const ph = (t / 48) * Math.PI * 2;
    const gleam = -10.5 + (t / 48) * 24.0;
    ell(0, 0, 36.8, 10.2, 10.2, 13.5, gdR, 22, { minZ: 36.8, fn: (x, y, z, nx, ny, nz, nd) => {
      const a = Math.atan2(y, x);
      if (Math.abs((a * 5 + 30) % 1.0) < 0.08) return "O";
      const band = (x - y * 0.6 + z * 0.4);
      if (Math.abs(band - gleam) < 2.6) return "w";
      if (Math.abs(band - gleam) < 4.2) return "F";
      return sh(gdR, nd + 0.1, 0, 0);
    }});
    line3(0, 0, 52.8, 0, 0, 62.5, "Y", 0, 60, 1, 0.35);
    for (let u = 0; u <= 8.5; u += 0.55) {
      const f = u / 8.5;
      const w = Math.sin(ph * 2 - f * 4.5) * (0.35 + f * 1.2);
      const h = (1 - f * 0.6) * 2.5;
      for (let dz = -h; dz <= h; dz += 0.6) {
        dot3(u * 0.85, -u * 0.85 + w * 0.35, 60.0 + dz + w * 0.4,
          dz > h * 0.3 ? "A" : (dz < -h * 0.3 ? "n" : "B"), 0, 62, 0, 0.45);
      }
    }
    flush(3.4, true, INK);
    return canvas;
  };
})();
return royal_palace_iso;
},
function(){
const witch_cottage_iso = (() => {
  // 魔女の隠れ家　12fps・48コマ（アイソメトリック）
  const pal = {"K":"#241428","D":"#2f2b3d","a":"#444056","b":"#5c5870","c":"#797791","d":"#9a9ab3","n":"#181d36","N":"#253159","B":"#384c80","L":"#5470a8","A":"#84a2d4","h":"#3b1f23","H":"#5c2f2a","J":"#824632","T":"#a86240","U":"#cf895a","g":"#184237","G":"#29755a","m":"#49b880","M":"#8cf0ac","C":"#ddffdf","p":"#643d87","P":"#9362ba","v":"#c496e3","V":"#ebd4fa","moss":"#3c6138","mossL":"#618f47"};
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
  let S = 0.77, CX = 41, CY = 55;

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
  const wdR = ["h","H","J","T","U"];
  const rfR = ["n","N","B","L","A"];
  clearBuf();

  box(-17, -14, -2, 17, 14, 4.2, stR, 1, (x, y, z, f) => {
    if (f === 5) return "c";
    if (((Math.floor(x * 0.5) + Math.floor(y * 0.5)) % 4) === 0) return f === 1 ? "moss" : "mossL";
    return f === 1 ? "a" : "c";
  });
  box(-14.5, -11.5, 4.2, 14.5, 11.5, 24.0, wdR, 4, (x, y, z, f) => {
    if (f === 5) return "H";
    if (f === 3) {
      if (Math.abs(x + 6.0) < 4.0 && z < 17.2) {
        if (Math.hypot(x + 6.0, z - 12.8) > 4.0 && z >= 12.8) return "J";
        if (Math.hypot(x + 6.0, z - 12.8) > 3.0 && z >= 12.8) return "h";
        return ((Math.floor(x * 1.4) & 1) ? "H" : "J");
      }
      if (Math.hypot(x - 6.8, z - 14.2) < 4.8) return "h";
    }
    const row = Math.floor(z / 2.8);
    if ((z % 2.8) < 0.48) return "h";
    return f === 1 ? "H" : ((row & 1) ? "J" : "T");
  });
  for (let i = 0; i <= 25; i++) {
    const u = i / 25;
    const z0 = 22.8 + u * 33.5;
    const bendX = Math.pow(u, 2.2) * 11.5;
    const bendY = -Math.pow(u, 2.2) * 5.0;
    const r0 = (1 - u) * 18.8 + 0.5;
    const r1 = Math.max(0.4, (1 - (i + 1) / 25) * 18.8 + 0.5);
    cyl(bendX, bendY, z0, z0 + 1.8, r0, r1, rfR, 10 + (i % 2), { fn: (x, y, z, nx, ny, nz, nd) => {
      if (i === 2) return "P";
      return sh(rfR, nd + (u < 0.08 ? 0.15 : 0), 0, 0);
    }});
  }
  box(-16.0, -9.5, 22.0, -9.5, -3.5, 40.5, stR, 25, (x, y, z, f) => {
    if (f === 5) return "D";
    if (z < 28 && (Math.floor(x + z) % 3 === 0)) return "mossL";
    return f === 1 ? "a" : "c";
  });
  box(-16.8, -10.3, 39.8, -8.7, -2.7, 42.2, stR, 26, (x, y, z, f) => f === 5 ? "D" : "d");
  saveStatic();

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    loadStatic();

    const ph = (t / 48) * Math.PI * 2;
    const flick = 0.5 + 0.5 * Math.sin(ph * 3);
    const wp = pxProj(6.8, 11.8, 14.2);
    puff2(wp[0], wp[1], 3.5, 3.7, flick > 0.5 ? "M" : "m", "G", 320, 40, 1);
    put(Math.round(wp[0] - 1), Math.round(wp[1] - 1), 321, flick > 0.4 ? "C" : "M", 40, 1);
    put(Math.round(wp[0] + 1), Math.round(wp[1] + 1), 321, "g", 40, 1);
    const ch = pxProj(-12.7, -6.5, 43.0);
    for (let i = 0; i < 4; i++) {
      const u = ((t / 48) + i * 0.25) % 1;
      const sx = ch[0] - u * 4.5 + Math.sin(u * Math.PI * 2 + i) * 1.4;
      const sy = ch[1] - u * 15.0;
      puff2(sx, sy, 2.2 + u * 2.0, 1.6 + u * 1.4, u < 0.45 ? "V" : "v", "P", 850, 70, 1);
    }
    flush(3.4, true, INK);
    return canvas;
  };
})();
return witch_cottage_iso;
},
function(){
const bandit_camp_iso = (() => {
  // 山賊の砦　12fps・48コマ（アイソメトリック）
  const pal = {"K":"#261522","D":"#3b1f23","h":"#5c2f2a","H":"#824632","J":"#a86240","T":"#cf895a","U":"#cc7a44","s":"#6e6073","S":"#988b9b","c":"#c6b8b8","t":"#b88644","d":"#e6b46e","e":"#f5da8c","W":"#fbf0dc","r":"#8d1930","R":"#c92a38","P":"#f25750","p":"#ff9c8a","f":"#b8252b","O":"#eb5e28","Y":"#ffa834","y":"#fff49c"};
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
  let S = 0.81, CX = 41, CY = 53;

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


  const wdR = ["D","h","H","J","T"];
  function logStake(lx, ly, h, part) {
    cyl(lx, ly, -1, h, 1.75, 1.5, wdR, part);
    cyl(lx, ly, h, h + 3.0, 1.5, 0.2, ["H","J","T","e"], part + 1, { nk: 1 });
  }
  clearBuf();

  box(-20, -16, -2, 20, 16, 1.5, ["h","H","t"], 1, (x, y, z, f) => f === 5 ? (Math.hypot(x + 2, y - 6) < 7 ? "h" : "t") : "h");
  for (const [lx, ly] of [[-13.5, -10.5], [-3.5, -10.5], [-13.5, -0.5], [-3.5, -0.5]]) {
    cyl(lx, ly, 1.5, 31.0, 1.4, 1.3, wdR, 4);
  }
  box(-14.8, -11.8, 22.0, -2.2, 0.8, 24.5, wdR, 6, (x, y, z, f) => f === 5 ? "T" : "H");
  box(-14.8, -11.8, 24.5, -2.2, 0.8, 30.0, wdR, 7, (x, y, z, f) => {
    if (f === 5) return null;
    if (Math.abs(x + 8.5) < 4.5 && z < 28.5 && f === 3) return null;
    return f === 1 ? "h" : "J";
  });
  quad([-16.8, 2.8, 36.5], [-0.2, 2.8, 36.5], [-0.2, -5.5, 44.5], [-16.8, -5.5, 44.5], ["t","d","e"], 9, { two: true });
  quad([-16.8, -5.5, 44.5], [-0.2, -5.5, 44.5], [-0.2, -13.8, 36.5], [-16.8, -13.8, 36.5], ["t","d","e"], 10, { two: true });
  for (const [lx, ly] of [[-13.5, -10.5], [-3.5, -10.5], [-13.5, -0.5], [-3.5, -0.5]]) {
    cyl(lx, ly, 30.0, 37.5, 1.2, 1.2, wdR, 8);
  }
  quad([2.0, 5.0, 1.5], [16.0, 5.0, 1.5], [16.0, -3.0, 16.5], [2.0, -3.0, 16.5], ["c","d","e","W"], 14, { two: true });
  quad([2.0, -3.0, 16.5], [16.0, -3.0, 16.5], [16.0, -11.0, 1.5], [2.0, -11.0, 1.5], ["s","c","d"], 15, { two: true });
  tri([2.0, -11.0, 1.5], [2.0, 5.0, 1.5], [2.0, -3.0, 16.5], ["D","h"], 13, { two: true });
  for (let x = -18.5; x <= -5.5; x += 3.2) logStake(x, 14.0, 12.0, 20);
  for (let x = 8.5; x <= 18.5; x += 3.2) logStake(x, 14.0, 12.0, 22);
  for (let y = -13.0; y <= 14.0; y += 3.4) logStake(18.5, y, 12.5, 24);
  for (let y = -13.0; y <= 14.0; y += 3.4) logStake(-18.5, y, 12.5, 26);
  cyl(-1.0, 9.5, 1.5, 3.0, 4.0, 3.8, ["s","S","c"], 30);
  line3(-3.8, 8.2, 2.2, 1.8, 10.8, 4.2, "D", 0, 31, 1, 0.3);
  line3(-3.8, 10.8, 2.2, 1.8, 8.2, 4.2, "H", 0, 31, 1, 0.3);
  saveStatic();

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    loadStatic();

    const ph = (t / 48) * Math.PI * 2;
    const fl = Math.sin(ph * 6);
    const fp = pxProj(-1.0, 9.5, 5.5);
    puff2(fp[0], fp[1], 3.0, 3.2 + fl * 0.6, "O", "f", 350, 40, 1);
    puff2(fp[0], fp[1] + 0.8, 1.8, 2.0, "Y", null, 351, 41, 1);
    put(Math.round(fp[0]), Math.round(fp[1] + 1), 352, "y", 41, 1);
    for (let i = 0; i < 3; i++) {
      const u = ((t / 48) * 2 + i * 0.33) % 1;
      put(Math.round(fp[0] + (i - 1) * 2.5 + u * 3.0), Math.round(fp[1] - 2 - u * 11.0), 355, u < 0.5 ? "y" : "O", 42, 1);
    }
    line3(9.0, 1.0, 1.5, 9.0, 1.0, 46.5, "h", 0, 60, 1, 0.35);
    for (let u = 0; u <= 10.5; u += 0.55) {
      const f = u / 10.5;
      const w = Math.sin(ph * 2 - f * 4.5) * (0.4 + f * 1.4);
      const h = (1 - f * 0.65) * 3.4;
      for (let dz = -h; dz <= h; dz += 0.6) {
        dot3(9.0 + u * 0.85, 1.0 - u * 0.85 + w * 0.4, 42.5 + dz + w * 0.45,
          dz > h * 0.3 ? "p" : (dz < -h * 0.3 ? "r" : (w > 0.3 ? "P" : "R")), 0, 62, 0, 0.5);
      }
    }
    flush(3.4, true, INK);
    return canvas;
  };
})();
return bandit_camp_iso;
},
function(){
const stable_barn_iso = (() => {
  // 馬小屋　12fps・48コマ（アイソメトリック）
  const pal = {"K":"#261522","V":"#191017","D":"#3b1f23","h":"#4d2424","H":"#5c2f2a","a":"#753828","b":"#824632","c":"#a35432","d":"#a86240","e":"#cc7a44","f":"#cf895a","T":"#eba869","g":"#b88644","G":"#deb45e","W":"#f5da8c","s":"#4a3f4a","S":"#928284","A":"#b9a8a4","q":"#ddd0c6","i":"#3a4159","m":"#586480","Y":"#ffc844","y":"#fff7ba"};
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
  let S = 0.83, CX = 40, CY = 52;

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


  const wdR = ["H","b","d","f","T"];
  const rfR = ["h","a","c","e","T"];
  clearBuf();

  box(-20, -15, -2, 20, 17, 2.8, ["s","S","A","q"], 1, (x, y, z, f) => f === 5 ? "A" : f === 1 ? "s" : "S");
  box(-17.5, -12.5, 2.8, 17.5, 12.5, 23.0, wdR, 4, (x, y, z, f) => {
    if (f === 5) return "b";
    const dk = f === 1;
    const u = dk ? y : x;
    if (f === 3 && Math.abs(x) < 6.0 && z < 17.0) {
      if (Math.abs(x) > 4.9 || z > 15.8) return "H";
      if (z > 9.5) return "V";
      if (Math.abs(Math.abs(x) - (z - 3.0) * 0.8) < 0.7 || Math.abs(z - 9.2) < 0.55) return "e";
      return "c";
    }
    if (f === 3 && x > 8.5 && x < 14.5 && z > 9.5 && z < 14.5) {
      if (x < 9.4 || x > 13.6 || z < 10.3 || z > 13.7) return "H";
      return "V";
    }
    if (z < 6.2 && Math.abs(x) > 9 && f === 3) return (Math.floor(x + z) & 1) ? "G" : "W";
    if (((u + 20) % 3.2) < 0.42) return dk ? "D" : "H";
    return dk ? "b" : ((Math.floor((u + 20) / 3.2) & 1) ? "d" : "f");
  });
  tri([17.5, -12.5, 23.0], [17.5, 12.5, 23.0], [17.5, 0, 39.5], wdR, 6, { two: true, fn: (x, y, z) => (Math.abs(y) < 4.0 && z > 25 && z < 32.5 ? "G" : "b") });
  tri([-17.5, 12.5, 23.0], [-17.5, -12.5, 23.0], [-17.5, 0, 39.5], wdR, 6, { two: true });
  function shingle(x, y, z, nx, ny, nz, nd) {
    const r = Math.floor((z + 5) / 2.8);
    if (((z + 5) % 2.8) < 0.5) return "h";
    if (((x + 30 + (r & 1) * 1.9) % 3.8) < 0.45) return "a";
    return sh(rfR, nd + 0.08, 0, 0);
  }
  quad([-20.5, 16.0, 20.5], [20.5, 16.0, 20.5], [20.5, 0, 40.5], [-20.5, 0, 40.5], rfR, 20, { two: true, fn: shingle });
  quad([-20.5, 0, 40.5], [20.5, 0, 40.5], [20.5, -16.0, 20.5], [-20.5, -16.0, 20.5], rfR, 21, { two: true, fn: shingle });
  line3(-21.0, 0, 40.8, 21.0, 0, 40.8, "T", 1, 22, 0, 0.3);
  box(9.5, 13.0, 2.8, 16.5, 16.8, 7.2, ["g","G","W"], 28, (x, y, z, f) => (Math.abs(x - 11.5) < 0.4 || Math.abs(x - 14.5) < 0.4) ? "H" : (f === 5 ? "W" : "G"));
  saveStatic();

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    loadStatic();

    const ph = (t / 48) * Math.PI * 2;
    const open = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(ph));
    for (let dx = 0; dx <= 4.6; dx += 0.65) {
      for (let z = 9.8; z <= 15.6; z += 0.65) {
        const px = -4.6 + dx * Math.cos(open * 1.1);
        const py = 12.7 + dx * Math.sin(open * 1.1);
        dot3(px, py, z, z > 14.8 || z < 10.5 ? "H" : "e", 0, 35, 1, 0.35);
      }
    }
    const sw = Math.sin(ph * 2) * 1.1;
    const lp = pxProj(6.5 + sw * 0.4, 15.8, 18.0);
    line3(6.5, 12.6, 20.4, 6.5, 15.8, 20.4, "i", 0, 40, 1, 0.3);
    puff2(lp[0], lp[1], 1.6, 2.0, "Y", "c", 310, 42, 1);
    put(Math.round(lp[0]), Math.round(lp[1]), 311, "y", 42, 1);
    flush(3.4, true, INK);
    return canvas;
  };
})();
return stable_barn_iso;
},
function(){
const stone_crypt_iso = (() => {
  // 地下墓所の入口　12fps・48コマ（アイソメトリック）
  const pal = {"K":"#1a1a2e","V":"#0e0f1c","D":"#2f2b3d","a":"#433e54","b":"#5c5870","c":"#7b7892","d":"#9ea0b6","e":"#c5cad9","i":"#586480","I":"#8190ab","g":"#3c6138","G":"#618f47","m":"#92bf61","O":"#c45424","P":"#f28c28","Y":"#ffca4d","y":"#fff7ba","B":"#3d8cf0","A":"#78ccff","C":"#dcf7ff"};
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
  let S = 0.83, CX = 40, CY = 54;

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


  const stR = ["D","a","b","c","d","e"];
  clearBuf();

  box(-19, -15, -2, 19, 18, 2.6, stR, 1, (x, y, z, f) => {
    if (f === 5) return ((x < -10 && y > 6) || (x > 10 && y < -4)) ? "G" : "c";
    return f === 1 ? "a" : "b";
  });
  box(-15.5, -12.0, 2.6, 15.5, 11.5, 22.0, stR, 4, (x, y, z, f) => {
    if (f === 5) return "c";
    const dk = f === 1;
    const u = dk ? y : x;
    if (f === 3) {
      if (Math.abs(x) < 6.8 && z < 17.5) return "V";
      if (Math.abs(x) < 8.5 && z < 19.0) return "e";
      if (z < 6.5 && Math.abs(x) > 9.5 && ((Math.floor(x + z) % 3) === 0)) return "G";
    }
    const r = Math.floor((z + 5) / 3.0);
    if (((z + 5) % 3.0) < 0.5 || ((u + 30 + (r & 1) * 2.5) % 5.0) < 0.5) return dk ? "D" : "a";
    return dk ? "b" : "c";
  });
  tri([15.5, -12.0, 22.0], [15.5, 11.5, 22.0], [15.5, -0.2, 37.5], stR, 6, { two: true, fn: () => "b" });
  tri([-15.5, 11.5, 22.0], [-15.5, -12.0, 22.0], [-15.5, -0.2, 37.5], stR, 6, { two: true });
  function roofStone(x, y, z, nx, ny, nz, nd) {
    const r = Math.floor(z / 3.0);
    const patch = Math.hypot(x + 10, z - 24) < 5.5 || Math.hypot(x - 11, z - 27) < 4.5 || Math.hypot(x + 2, z - 36) < 3.6;
    if (patch) return (Math.floor(x * 1.1 + z * 0.9) & 1) ? "G" : (nd > 0.2 ? "m" : "g");
    if ((z % 3.0) < 0.45) return "D";
    if (((x + 30 + (r & 1) * 2.5) % 5.0) < 0.45) return "a";
    return sh(stR, nd + 0.04, 0, 0);
  }
  quad([-18.5, 14.5, 20.5], [18.5, 14.5, 20.5], [18.5, -0.2, 38.5], [-18.5, -0.2, 38.5], stR, 20, { two: true, fn: roofStone });
  quad([-18.5, -0.2, 38.5], [18.5, -0.2, 38.5], [18.5, -14.8, 20.5], [-18.5, -14.8, 20.5], stR, 21, { two: true, fn: roofStone });
  line3(-19.0, -0.2, 38.8, 19.0, -0.2, 38.8, "e", 1, 22, 0, 0.35);
  for (let x = -6.0; x <= 6.0; x += 2.0) line3(x, 12.0, 3.0, x, 12.0, 17.0, "I", 0, 25, 1, 0.3);
  line3(-6.4, 12.0, 7.5, 6.4, 12.0, 7.5, "i", 0, 25, 1, 0.3);
  line3(-6.4, 12.0, 13.5, 6.4, 12.0, 13.5, "i", 0, 25, 1, 0.3);
  for (const px of [-11.8, 11.8]) {
    box(px - 2.0, 12.2, 2.6, px + 2.0, 16.0, 11.0, stR, 30, (x, y, z, f) => f === 5 ? "e" : f === 1 ? "b" : "d");
  }
  saveStatic();

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    loadStatic();

    const ph = (t / 48) * Math.PI * 2;
    for (let i = 0; i < 4; i++) {
      const u = ((t / 48) + i * 0.25) % 1;
      const mp = pxProj((i - 1.5) * 3.0 + Math.sin(u * Math.PI * 2 + i) * 1.2, 12.2 + u * 6.5, 4.0 + (1 - u) * 3.0);
      puff2(mp[0], mp[1], 2.2 + u * 1.6, 1.2 + u * 0.7, u < 0.45 ? "C" : "A", "B", 240, 40, 1);
    }
    for (const [px, off] of [[-11.8, 0], [11.8, 2.0]]) {
      const fl = Math.sin(ph * 6 + off);
      const fp = pxProj(px, 14.1, 13.0);
      puff2(fp[0], fp[1], 1.6, 2.2 + fl * 0.4, "P", "O", 340, 50, 1);
      put(Math.round(fp[0]), Math.round(fp[1]), 341, "Y", 51, 1);
      put(Math.round(fp[0]), Math.round(fp[1] + 1), 341, "y", 51, 1);
    }
    flush(3.4, true, INK);
    return canvas;
  };
})();
return stone_crypt_iso;
},
function(){
const five_story_pagoda_iso = (() => {
  // 五重塔　12fps・48コマ（アイソメトリック）
  const pal = {"K":"#261522","a":"#433e54","b":"#5c5872","c":"#7b7892","d":"#9ea0b6","e":"#c5cad9","W":"#dfe6f2","n":"#212333","N":"#333a52","s":"#4c5775","S":"#6e7c9c","A":"#a1b0cc","v":"#4f1622","V":"#8a1e2a","R":"#c9332e","P":"#ed5b3e","O":"#de982b","Y":"#ffc844","y":"#fff099","F":"#fff7ba","w":"#ffffff"};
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
  let S = 0.72, CX = 42, CY = 61;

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
  function pagodaRoof(zBase, hw, part) {
    for (let s = 0; s <= 1.0; s += 0.16) {
      const r = hw * (1 - s * 0.42);
      const z = zBase + s * 3.4;
      box(-r, -r, z, r, r, z + 0.85, rfR, part, (x, y, z0, f) => {
        if (f === 5) return s > 0.7 ? "A" : "S";
        const dk = f === 1;
        const corner = Math.abs(x) > r - 2.0 && Math.abs(y) > r - 2.0;
        if (corner && s < 0.25) return "A";
        return dk ? "N" : "s";
      });
    }
  }
  clearBuf();

  box(-17, -17, -2, 17, 17, 3.8, ["a","b","c","d","e"], 1, (x, y, z, f) => f === 5 ? "W" : f === 1 ? "b" : "d");
  const tiers = [
    [3.8, 12.6, 18.2],
    [14.6, 11.0, 16.0],
    [25.2, 9.4, 13.8],
    [35.4, 7.9, 11.8],
    [45.0, 6.4, 10.0]
  ];
  tiers.forEach(([z0, w, rw], idx) => {
    box(-w, -w, z0, w, w, z0 + 8.0, ["v","V","R","P"], 4 + idx * 3, (x, y, z, f) => {
      if (f === 5) return "v";
      const dk = f === 1;
      const u = dk ? y : x;
      if (Math.abs(u) > w - 1.5 || z < z0 + 1.0 || z > z0 + 6.8) return dk ? "V" : "P";
      if (Math.abs(u) < 2.2 && z > z0 + 1.6 && z < z0 + 5.8) return "W";
      return dk ? "R" : "P";
    });
    pagodaRoof(z0 + 7.2, rw, 5 + idx * 3);
  });
  cyl(0, 0, 55.2, 72.0, 1.3, 0.5, ["O","Y","y"], 30, { nk: 1 });
  for (const rz of [59.0, 62.5, 66.0]) {
    cyl(0, 0, rz, rz + 1.1, 2.5, 2.5, ["O","Y","F"], 31, { nk: 1 });
  }
  saveStatic();

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    loadStatic();

    const ph = (t / 48) * Math.PI * 2;
    const sw = Math.sin(ph * 2) * 0.9;
    const bells = [
      [-18.2, 18.2, 10.6], [18.2, 18.2, 10.6], [18.2, -18.2, 10.6],
      [-16.0, 16.0, 21.4], [16.0, 16.0, 21.4], [16.0, -16.0, 21.4],
      [-13.8, 13.8, 32.0], [13.8, 13.8, 32.0]
    ];
    bells.forEach(([bx, by, bz], i) => {
      const bp = pxProj(bx + sw * 0.6, by, bz - 1.0);
      put(Math.round(bp[0]), Math.round(bp[1]), 420, i & 1 ? "Y" : "y", 40, 1);
      put(Math.round(bp[0]), Math.round(bp[1] - 1), 420, "O", 40, 1);
    });
    const spZ = 57.5 + ((t % 32) / 32) * 14.0;
    const sp = pxProj(0, 0, spZ);
    star2(sp[0], sp[1], (t & 2) ? "w" : "F", 1, 900);
    flush(3.2, true, INK);
    return canvas;
  };
})();
return five_story_pagoda_iso;
},
function(){
const onsen_ryokan_iso = (() => {
  // 温泉旅館　12fps・48コマ（アイソメトリック）
  const pal = {"K":"#261522","D":"#1f1419","h":"#3b1f23","H":"#5c2f2a","J":"#824632","T":"#a86240","U":"#cc7a44","L":"#eba869","n":"#212333","N":"#333a52","s":"#4c5775","S":"#6e7c9c","A":"#a1b0cc","b":"#384c80","B":"#84a2d4","p":"#988b9b","q":"#c6b8b8","Q":"#e6d6c3","W":"#fbf0dc","g":"#433e54","G":"#7b7892","e":"#c5cad9","st":"#d4dce8","ST":"#f2f6fc","Y":"#ffca4d","y":"#fff7ba"};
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
  let S = 0.82, CX = 42, CY = 54;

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
  clearBuf();

  box(-22, -15, -2, 21, 16, 2.8, ["g","G","e"], 1, (x, y, z, f) => f === 5 ? "e" : "G");
  box(-21, -4, 2.8, -11, 13, 8.2, ["g","G","e"], 2, (x, y, z, f) => {
    if (f === 5) return (x > -19 && x < -13 && y > -2 && y < 11) ? "B" : "e";
    return f === 1 ? "g" : "G";
  });
  box(-12, -13, 2.8, 19, 13, 18.0, ["h","H","J","T"], 5, (x, y, z, f) => {
    if (f === 5) return "H";
    if (f === 3) {
      if (x > -2 && x < 7 && z < 14.5) return ((Math.floor(x * 1.5) & 1) ? "h" : "J");
      if (x > 9 && x < 16 && z > 6.5 && z < 13.5) return (Math.floor(x * 1.5) & 1) ? "h" : "Q";
      if (x > -10 && x < -4 && z > 6.5 && z < 13.5) return (Math.floor(x * 1.5) & 1) ? "h" : "Q";
      return "J";
    }
    return f === 1 ? ((Math.floor(y * 1.2) & 1) ? "h" : "H") : "J";
  });
  quad([-14.5, 16.5, 16.2], [21.5, 16.5, 16.2], [21.5, 12.2, 19.8], [-14.5, 12.2, 19.8], rfR, 8, { two: true });
  quad([21.5, 16.5, 16.2], [21.5, -14.5, 16.2], [18.5, -14.5, 19.8], [18.5, 12.2, 19.8], rfR, 9, { two: true });
  box(-11, -12, 18.0, 18, 12, 30.2, ["h","H","Q","W"], 12, (x, y, z, f) => {
    if (f === 5) return "H";
    if (f === 3) {
      if (Math.abs(x - 3.5) > 12.5 || z < 19.2 || z > 28.5) return "h";
      if (Math.abs(x + 7.5) < 0.7 || Math.abs(x + 0.2) < 0.7 || Math.abs(x - 7.2) < 0.7 || Math.abs(x - 14.5) < 0.7) return "h";
      if (Math.abs(z - 23.8) < 0.45) return "h";
      return "Y";
    }
    if (Math.abs(y) < 7.0 && z > 20.5 && z < 27.5) return "Q";
    return "H";
  });
  quad([-15.0, 15.8, 28.0], [22.0, 15.8, 28.0], [16.0, 0, 41.0], [-9.0, 0, 41.0], rfR, 20, { two: true, fn: (x, y, z) => (Math.floor(x * 0.6) & 1) ? "A" : "S" });
  quad([-15.0, -15.8, 28.0], [22.0, -15.8, 28.0], [16.0, 0, 41.0], [-9.0, 0, 41.0], rfR, 21, { two: true });
  tri([22.0, 15.8, 28.0], [22.0, -15.8, 28.0], [16.0, 0, 41.0], rfR, 22, { two: true });
  tri([-15.0, -15.8, 28.0], [-15.0, 15.8, 28.0], [-9.0, 0, 41.0], rfR, 23, { two: true });
  line3(-9.5, 0, 41.4, 16.5, 0, 41.4, "A", 1, 24, 0, 0.35);
  saveStatic();

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    loadStatic();

    const ph = (t / 48) * Math.PI * 2;
    const warm = Math.sin(ph * 3) > 0;
    for (const wx of [-4.0, 3.5, 11.0]) {
      const wp = pxProj(wx, 12.3, 23.8);
      puff2(wp[0], wp[1], 1.7, 2.1, warm ? "y" : "Y", "L", 300, 35, 1);
    }
    const sw = Math.sin(ph * 2) * 0.8;
    for (let i = 0; i < 3; i++) {
      for (let z = 9.5; z <= 14.8; z += 0.7) {
        dot3(-1.2 + i * 3.0, 13.8 + (z < 11.5 ? sw * 0.6 : 0), z, z > 13.8 ? "B" : "b", 0, 40, 1, 0.35);
      }
    }
    const bp = pxProj(-16.0, 4.5, 8.8);
    for (let i = 0; i < 4; i++) {
      const u = ((t / 48) + i * 0.25) % 1;
      const sx = bp[0] - u * 4.0 + Math.sin(u * Math.PI * 2 + i) * 1.5;
      const sy = bp[1] - u * 15.5;
      puff2(sx, sy, 2.6 + u * 2.2, 1.9 + u * 1.5, u < 0.5 ? "ST" : "st", "e", 820, 70, 1);
    }
    flush(3.4, true, INK);
    return canvas;
  };
})();
return onsen_ryokan_iso;
}
]);
