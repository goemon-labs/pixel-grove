window.pixelBatch("3501-iso",[
function(){
const sunset_ocean_bay_iso = (() => {
  // 夕焼けの入り江海 (iso) 12fps・48コマ
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(S * S);

  const B4 = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  function hex(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, f) {
    const k = Math.max(0, Math.min(1, f));
    const ar = a & 255, ag = (a >>> 8) & 255, ab = (a >>> 16) & 255;
    const br = b & 255, bg = (b >>> 8) & 255, bb = (b >>> 16) & 255;
    return (0xff000000 |
      Math.round(ar + (br - ar) * k) |
      (Math.round(ag + (bg - ag) * k) << 8) |
      (Math.round(ab + (bb - ab) * k) << 16)) >>> 0;
  }
  function h2(x, y) {
    let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function bm(x, y) { return B4[((y & 3) << 2) | (x & 3)]; }
  function dither(x, y, v, stops) {
    const m = stops.length - 1;
    const f = Math.max(0, Math.min(m, v * m));
    const i = Math.min(m - 1, f | 0);
    return (f - i) * 16 > bm(x, y) ? stops[i + 1] : stops[i];
  }
  function pset(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) col[yi * S + xi] = c;
  }
  function pget(x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    return (xi >= 0 && xi < S && yi >= 0 && yi < S) ? col[yi * S + xi] : 0;
  }
  function pline(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      pset(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err << 1;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function pell(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) pset(x, y, c);
      }
    }
  }
  function pglint(cx, cy, c, c2) {
    pset(cx, cy, c);
    if (c2) {
      pset(cx - 1, cy, c2); pset(cx + 1, cy, c2);
      pset(cx, cy - 1, c2); pset(cx, cy + 1, c2);
    }
  }
  function isoXY(cx, cy, u, v, z = 0) {
    return [cx + (v - u), cy + (u + v) * 0.5 - z];
  }
  function isoDot(cx, cy, u, v, z, c) {
    pset(cx + (v - u), cy + (u + v) * 0.5 - z, c);
  }
  function isoBox(cx, cy, u0, v0, z0, u1, v1, z1, cTop, cLeft, cRight) {
    const ux0 = Math.min(u0, u1), ux1 = Math.max(u0, u1);
    const vx0 = Math.min(v0, v1), vx1 = Math.max(v0, v1);
    const zx0 = Math.min(z0, z1), zx1 = Math.max(z0, z1);
    const [fx, fy] = [cx + (vx1 - ux1), cy + (ux1 + vx1) * 0.5];
    for (let y = Math.floor(cy + (ux0 + vx0) * 0.5 - zx1 - 1); y <= Math.ceil(fy - zx0 + 1); y++) {
      for (let x = Math.floor(cx + (vx0 - ux1) - 1); x <= Math.ceil(cx + (vx1 - ux0) + 1); x++) {
        const dx = x - cx;
        const dyt = y - (cy - zx1);
        const ut = dyt - dx * 0.5, vt = dyt + dx * 0.5;
        if (ut >= ux0 && ut <= ux1 && vt >= vx0 && vt <= vx1) {
          pset(x, y, typeof cTop === 'function' ? cTop(ut, vt, x, y) : cTop);
          continue;
        }
        const vl = dx + ux1;
        if (vl >= vx0 && vl <= vx1) {
          const zl = cy + (ux1 + vl) * 0.5 - y;
          if (zl >= zx0 && zl < zx1) {
            pset(x, y, typeof cLeft === 'function' ? cLeft(vl, zl, x, y) : cLeft);
            continue;
          }
        }
        const ur = vx1 - dx;
        if (ur >= ux0 && ur <= ux1) {
          const zr = cy + (ur + vx1) * 0.5 - y;
          if (zr >= zx0 && zr < zx1) {
            pset(x, y, typeof cRight === 'function' ? cRight(ur, zr, x, y) : cRight);
          }
        }
      }
    }
  }
  function isoTerrain(cx, cy, u0, u1, v0, v1, hFn, colFn, step = 0.5) {
    // Solid pinhole-free back-to-front column heightfield renderer in 2:1 iso
    for (let u = u0; u <= u1; u += step) {
      for (let v = v0; v <= v1; v += step) {
        const h = hFn(u, v);
        if (h <= 0.05) continue;
        const px = Math.round(cx + (v - u));
        const pyTop = Math.round(cy + (u + v) * 0.5 - h);
        const pyBot = Math.round(cy + (u + v) * 0.5);
        const hu = hFn(u + 0.8, v) - hFn(u - 0.8, v);
        const hv = hFn(u, v + 0.8) - hFn(u, v - 0.8);
        for (let py = pyTop; py <= pyBot; py++) {
          const z = pyBot - py;
          const c = colFn(u, v, z, h, hu, hv, px, py);
          if (c) pset(px, py, c);
        }
      }
    }
  }
  function isoConifer(cx, cy, u, v, h, cHi, cMid, cDark, cTrunk) {
    // Pointed conical layered pine/cedar tree in true 2:1 iso
    const [bx, by] = isoXY(cx, cy, u, v, 0);
    const ti = Math.round(bx), tj = Math.round(by);
    const trH = Math.max(2, Math.round(h * 0.24));
    for (let dy = 0; dy <= trH; dy++) {
      pset(ti, tj - dy, cTrunk);
      pset(ti + 1, tj - dy, cDark);
    }
    const startZ = trH - 1;
    const crownH = h - startZ;
    for (let dz = 0; dz <= crownH; dz++) {
      const k = dz / Math.max(1, crownH);
      const tier = (dz % 4);
      const hw = Math.max(0, Math.round((1 - k) * (h * 0.34) + (tier === 0 ? 1.1 : tier === 1 ? 0.5 : 0)));
      const y = tj - startZ - dz;
      for (let dx = -hw; dx <= hw; dx++) {
        let c = dx < -hw * 0.25 ? cHi : dx <= hw * 0.3 ? cMid : cDark;
        if (dz === crownH || (tier === 0 && dx < 0)) c = cHi;
        pset(ti + dx, y, c);
      }
    }
  }
  function inCornerSky(cx, cy, H, VH, x, y) {
    const dx = x - cx;
    if (dx < -2 * H || dx > 2 * H) return false;
    const floorY = dx <= 0 ? (cy - H - dx * 0.5) : (cy - H + dx * 0.5);
    const z = floorY - y;
    return z >= 0 && z <= VH;
  }
  function drawCorner(cx, cy, H, TH, VH, rim, opts) {
    const { wallL, wallR, rimTop, rimL, rimR, top, sideL, sideR, skyClip } = opts;
    const minX = Math.floor(cx - 2 * H - rim - 1), maxX = Math.ceil(cx + 2 * H + rim + 1);
    const minY = Math.floor(cy - H - VH - rim - 2), maxY = Math.ceil(cy + H + TH + 2);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const dx = x - cx, dy = y - cy;
        if (rim > 0) {
          if (dx >= -2 * H - rim && dx < -2 * H) {
            if (y >= cy - VH - (dx + 2 * H + rim) * 0.5 && y <= cy + TH + (dx + 2 * H + rim) * 0.5) {
              pset(x, y, y < cy - VH ? rimTop : (y < cy ? rimL : (opts.slabRimL || rimL)));
              continue;
            }
          }
          if (dx >= -2 * H - rim && dx <= 0) {
            const capBot = cy - H - dx * 0.5 - VH;
            if (y >= capBot - rim && y < capBot) { pset(x, y, rimTop); continue; }
          }
          if (dx > 0 && dx <= 2 * H + rim) {
            const capBot = cy - H + dx * 0.5 - VH;
            if (y >= capBot - rim && y < capBot) { pset(x, y, rimTop); continue; }
          }
          if (dx > 2 * H && dx <= 2 * H + rim) {
            const off = dx - 2 * H;
            const topY = cy - VH - off * 0.5;
            const botY = cy + TH - off * 0.5;
            if (y >= topY && y <= botY) {
              pset(x, y, y < topY + 2 ? rimTop : (y < cy ? rimR : (opts.slabRimR || rimR)));
              continue;
            }
          }
        }
        if (dx >= -2 * H && dx <= 0) {
          const u = -H - dx;
          const z = (cy - H - dx * 0.5) - y;
          if (z >= 0 && z <= VH) {
            if (!skyClip || skyClip(u, -H, z, x, y, 0)) {
              const c = wallL(u, z, x, y);
              if (c) pset(x, y, c);
            }
            continue;
          }
        }
        if (dx > 0 && dx <= 2 * H) {
          const v = dx - H;
          const z = (cy - H + dx * 0.5) - y;
          if (z >= 0 && z <= VH) {
            if (!skyClip || skyClip(-H, v, z, x, y, 1)) {
              const c = wallR(v, z, x, y);
              if (c) pset(x, y, c);
            }
            continue;
          }
        }
        const u = dy - dx * 0.5, v = dy + dx * 0.5;
        if (u >= -H && u <= H && v >= -H && v <= H) {
          const c = top(u, v, x, y);
          if (c) pset(x, y, c);
          continue;
        }
        if (dx >= -2 * H && dx <= 0) {
          const vv = dx + H;
          const d = y - (cy + H + dx * 0.5);
          if (vv >= -H && vv <= H && d > 0 && d <= TH) {
            const c = sideL(vv, d, x, y);
            if (c) pset(x, y, c);
            continue;
          }
        }
        if (dx > 0 && dx <= 2 * H) {
          const uu = H - dx;
          const d = y - (cy + H - dx * 0.5);
          if (uu >= -H && uu <= H && d > 0 && d <= TH) {
            const c = sideR(uu, d, x, y);
            if (c) pset(x, y, c);
            continue;
          }
        }
      }
    }
  }
  function flushOutline(outCol) {
    for (let y = 0; y < S; y++) {
      const r = y * S;
      for (let x = 0; x < S; x++) {
        const i = r + x;
        const c = col[i];
        if (c) { data[i] = c; continue; }
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) ||
            (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) {
          data[i] = outCol;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function flushRaw() {
    data.set(col);
    ctx.putImageData(img, 0, 0);
  }
  function rrectIn(u, z, u0, z0, u1, z1, r) {
    if (u < u0 || u > u1 || z < z0 || z > z1) return false;
    const dx = u < u0 + r ? u0 + r - u : u > u1 - r ? u - (u1 - r) : 0;
    const dy = z < z0 + r ? z0 + r - z : z > z1 - r ? z - (z1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.25;
  }
  function drawIsoWallFrame(cx, cy, W, HZ, D, opts) {
    const { inOuter, inOpen, outerCol, topCol, sideCol, revealTop, revealSide, paneFn, postFn } = opts;
    const minX = Math.floor(cx - W - 2), maxX = Math.ceil(cx + W + D + 2);
    const minY = Math.floor(cy - W * 0.5 - HZ - D * 0.5 - 2), maxY = Math.ceil(cy + W * 0.5 + HZ + 2);
    for (let d = D; d >= 1; d--) {
      for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
          const u = x - cx - d;
          const z = cy + u * 0.5 - d * 0.5 - y;
          if (!inOuter(u, z)) continue;
          const isSide = !inOuter(u + 1, z);
          const isTop = !inOuter(u, z + 1);
          if (isTop) pset(x, y, topCol(u, z, d));
          else if (isSide) pset(x, y, sideCol(u, z, d));
          else pset(x, y, d === D ? sideCol(u, z, d) : topCol(u, z, d));
        }
      }
    }
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const u = x - cx;
        const z = cy + u * 0.5 - y;
        if (!inOuter(u, z) || inOpen(u, z)) continue;
        pset(x, y, outerCol(u, z, x, y));
      }
    }
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const u = x - cx;
        const z = cy + u * 0.5 - y;
        if (!inOpen(u, z)) continue;
        let revealHit = 0;
        for (let d = 1; d <= D - 2; d++) {
          if (!inOpen(u - d, z)) { revealHit = revealSide(u - d, z, d); break; }
          if (!inOpen(u, z - d * 0.9)) { revealHit = revealTop(u, z, d); break; }
        }
        if (revealHit) pset(x, y, revealHit);
        else {
          const c = paneFn(u, z, x, y);
          if (c) pset(x, y, c);
        }
      }
    }
    if (postFn) postFn();
  }


  const C = [
    0,
    hex('#1e1326'), hex('#3a1b3b'), hex('#6e2647'), hex('#b83a3e'),
    hex('#e35c36'), hex('#f68d38'), hex('#ffc452'), hex('#ffe88a'),
    hex('#fff8d6'), hex('#28182e'), hex('#46243d'), hex('#6d3448'),
    hex('#4f1f3e'), hex('#8f2f45'), hex('#cf4f3d'), hex('#f58f3d'),
    hex('#ffda6e'), hex('#4a2a42')
  ];
  const CX = 40, CY = 50, H = 15, TH = 8, VH = 24;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N, ph = t * TAU / N;
    col.fill(0); data.fill(0);
    const sky = (x, y, z, shade) => {
      const v = 1 - z / VH;
      let c = dither(x, y, Math.pow(Math.max(0, Math.min(1, v)), 1.05), shade ? [C[2], C[3], C[4], C[5], C[6]] : [C[2], C[3], C[4], C[5], C[6], C[7]]);
      const w = Math.sin(x * 0.14 + z * 0.55) * Math.cos(x * 0.06 - z * 0.3 + Math.sin(ph) * 0.25);
      if (z > 14 && z < 18 && w > 0.52) c = C[5];
      if (z > 7 && z < 11 && w > 0.42) c = z < 8.5 ? C[8] : C[6];
      if (z > 2 && z < 4.5 && Math.sin(x * 0.12 + 1.2 + Math.sin(ph) * 0.2) > 0.42) c = C[8];
      const d = Math.hypot((x - CX) * 0.9, z - 3.5);
      if (d <= 5.6) c = C[9];
      else if (d <= 7.8) c = C[8];
      else if (d <= 10.6 && ((x + y) & 1) === 0) c = C[7];
      return c;
    };
    drawCorner(CX, CY, H, TH, VH, 2, {
      rimTop: C[11], rimL: C[10], rimR: C[1], slabRimL: C[14], slabRimR: C[13],
      wallL: (u, z, x, y) => sky(x, y, z, 0),
      wallR: (v, z, x, y) => sky(x, y, z, 1),
      top: (u, v, x, y) => {
        const f = Math.max(0, Math.min(1, (u + v + 2 * H) / (4 * H)));
        let c = dither(x, y, f, [C[15], C[14], C[13]]);
        const lat = v - u;
        const sway = Math.sin(f * 8 - ph * 2) * (0.6 + f * 1.1);
        const hw = 2.0 + f * 7.2;
        const band = Math.sin((u + v) * 0.72 - ph * 3 + (v - u) * 0.15);
        if (Math.abs(lat - sway) < hw * 0.36 && band > -0.25) c = f < 0.42 ? C[9] : C[8];
        else if (Math.abs(lat - sway) < hw * 0.72 && band > 0.08) c = C[17];
        else if (Math.sin((u + v) * 0.45 - ph * 2 + lat * 0.18) > 0.72) c = C[16];
        else if (f < 0.4 && h2(x, y) > 0.92 && (((x + y + (t >> 2)) & 3) === 0)) c = C[17];
        return c;
      },
      sideL: (v, d) => d < 2 ? C[16] : d < 5 ? C[14] : C[13],
      sideR: (u, d) => d < 2 ? C[14] : d < 5 ? C[13] : C[2]
    });
    // Sculpted organic dark rocky promontories jutting from far left and far right edges (wide sunset bay channel!)
    isoTerrain(CX, CY, -14.5, 13.5, -14.5, 13.5, (u, v) => {
      const hL = Math.max(0, 7.2 - Math.hypot((u - 5.5) * 0.62, (v + 14.2) * 0.92) + Math.sin(u * 0.5) * 0.5);
      const hL2 = Math.max(0, 4.8 - Math.hypot((u + 5) * 0.65, (v + 14.2) * 1.1));
      const hR = Math.max(0, 7.0 - Math.hypot((u + 14.2) * 0.92, (v - 5.5) * 0.62) + Math.cos(v * 0.5) * 0.5);
      const hR2 = Math.max(0, 4.6 - Math.hypot((u + 14.2) * 1.1, (v + 5) * 0.65));
      return Math.max(hL, hL2, hR, hR2);
    }, (u, v, z, h, hu, hv) => {
      if (z >= h - 0.9) return h > 5.0 ? C[15] : C[12];
      if (hu > 0.15) return C[18];
      if (hv > 0.15) return C[10];
      return C[11];
    }, 0.5);
    flushOutline(C[1]);
    return canvas;
  };

})();
return sunset_ocean_bay_iso;
},
function(){
const aurora_snow_ridge_iso = (() => {
  // オーロラと雪稜の窓景 (iso) 12fps・48コマ
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(S * S);

  const B4 = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  function hex(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, f) {
    const k = Math.max(0, Math.min(1, f));
    const ar = a & 255, ag = (a >>> 8) & 255, ab = (a >>> 16) & 255;
    const br = b & 255, bg = (b >>> 8) & 255, bb = (b >>> 16) & 255;
    return (0xff000000 |
      Math.round(ar + (br - ar) * k) |
      (Math.round(ag + (bg - ag) * k) << 8) |
      (Math.round(ab + (bb - ab) * k) << 16)) >>> 0;
  }
  function h2(x, y) {
    let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function bm(x, y) { return B4[((y & 3) << 2) | (x & 3)]; }
  function dither(x, y, v, stops) {
    const m = stops.length - 1;
    const f = Math.max(0, Math.min(m, v * m));
    const i = Math.min(m - 1, f | 0);
    return (f - i) * 16 > bm(x, y) ? stops[i + 1] : stops[i];
  }
  function pset(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) col[yi * S + xi] = c;
  }
  function pget(x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    return (xi >= 0 && xi < S && yi >= 0 && yi < S) ? col[yi * S + xi] : 0;
  }
  function pline(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      pset(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err << 1;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function pell(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) pset(x, y, c);
      }
    }
  }
  function pglint(cx, cy, c, c2) {
    pset(cx, cy, c);
    if (c2) {
      pset(cx - 1, cy, c2); pset(cx + 1, cy, c2);
      pset(cx, cy - 1, c2); pset(cx, cy + 1, c2);
    }
  }
  function isoXY(cx, cy, u, v, z = 0) {
    return [cx + (v - u), cy + (u + v) * 0.5 - z];
  }
  function isoDot(cx, cy, u, v, z, c) {
    pset(cx + (v - u), cy + (u + v) * 0.5 - z, c);
  }
  function isoBox(cx, cy, u0, v0, z0, u1, v1, z1, cTop, cLeft, cRight) {
    const ux0 = Math.min(u0, u1), ux1 = Math.max(u0, u1);
    const vx0 = Math.min(v0, v1), vx1 = Math.max(v0, v1);
    const zx0 = Math.min(z0, z1), zx1 = Math.max(z0, z1);
    const [fx, fy] = [cx + (vx1 - ux1), cy + (ux1 + vx1) * 0.5];
    for (let y = Math.floor(cy + (ux0 + vx0) * 0.5 - zx1 - 1); y <= Math.ceil(fy - zx0 + 1); y++) {
      for (let x = Math.floor(cx + (vx0 - ux1) - 1); x <= Math.ceil(cx + (vx1 - ux0) + 1); x++) {
        const dx = x - cx;
        const dyt = y - (cy - zx1);
        const ut = dyt - dx * 0.5, vt = dyt + dx * 0.5;
        if (ut >= ux0 && ut <= ux1 && vt >= vx0 && vt <= vx1) {
          pset(x, y, typeof cTop === 'function' ? cTop(ut, vt, x, y) : cTop);
          continue;
        }
        const vl = dx + ux1;
        if (vl >= vx0 && vl <= vx1) {
          const zl = cy + (ux1 + vl) * 0.5 - y;
          if (zl >= zx0 && zl < zx1) {
            pset(x, y, typeof cLeft === 'function' ? cLeft(vl, zl, x, y) : cLeft);
            continue;
          }
        }
        const ur = vx1 - dx;
        if (ur >= ux0 && ur <= ux1) {
          const zr = cy + (ur + vx1) * 0.5 - y;
          if (zr >= zx0 && zr < zx1) {
            pset(x, y, typeof cRight === 'function' ? cRight(ur, zr, x, y) : cRight);
          }
        }
      }
    }
  }
  function isoTerrain(cx, cy, u0, u1, v0, v1, hFn, colFn, step = 0.5) {
    // Solid pinhole-free back-to-front column heightfield renderer in 2:1 iso
    for (let u = u0; u <= u1; u += step) {
      for (let v = v0; v <= v1; v += step) {
        const h = hFn(u, v);
        if (h <= 0.05) continue;
        const px = Math.round(cx + (v - u));
        const pyTop = Math.round(cy + (u + v) * 0.5 - h);
        const pyBot = Math.round(cy + (u + v) * 0.5);
        const hu = hFn(u + 0.8, v) - hFn(u - 0.8, v);
        const hv = hFn(u, v + 0.8) - hFn(u, v - 0.8);
        for (let py = pyTop; py <= pyBot; py++) {
          const z = pyBot - py;
          const c = colFn(u, v, z, h, hu, hv, px, py);
          if (c) pset(px, py, c);
        }
      }
    }
  }
  function isoConifer(cx, cy, u, v, h, cHi, cMid, cDark, cTrunk) {
    // Pointed conical layered pine/cedar tree in true 2:1 iso
    const [bx, by] = isoXY(cx, cy, u, v, 0);
    const ti = Math.round(bx), tj = Math.round(by);
    const trH = Math.max(2, Math.round(h * 0.24));
    for (let dy = 0; dy <= trH; dy++) {
      pset(ti, tj - dy, cTrunk);
      pset(ti + 1, tj - dy, cDark);
    }
    const startZ = trH - 1;
    const crownH = h - startZ;
    for (let dz = 0; dz <= crownH; dz++) {
      const k = dz / Math.max(1, crownH);
      const tier = (dz % 4);
      const hw = Math.max(0, Math.round((1 - k) * (h * 0.34) + (tier === 0 ? 1.1 : tier === 1 ? 0.5 : 0)));
      const y = tj - startZ - dz;
      for (let dx = -hw; dx <= hw; dx++) {
        let c = dx < -hw * 0.25 ? cHi : dx <= hw * 0.3 ? cMid : cDark;
        if (dz === crownH || (tier === 0 && dx < 0)) c = cHi;
        pset(ti + dx, y, c);
      }
    }
  }
  function inCornerSky(cx, cy, H, VH, x, y) {
    const dx = x - cx;
    if (dx < -2 * H || dx > 2 * H) return false;
    const floorY = dx <= 0 ? (cy - H - dx * 0.5) : (cy - H + dx * 0.5);
    const z = floorY - y;
    return z >= 0 && z <= VH;
  }
  function drawCorner(cx, cy, H, TH, VH, rim, opts) {
    const { wallL, wallR, rimTop, rimL, rimR, top, sideL, sideR, skyClip } = opts;
    const minX = Math.floor(cx - 2 * H - rim - 1), maxX = Math.ceil(cx + 2 * H + rim + 1);
    const minY = Math.floor(cy - H - VH - rim - 2), maxY = Math.ceil(cy + H + TH + 2);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const dx = x - cx, dy = y - cy;
        if (rim > 0) {
          if (dx >= -2 * H - rim && dx < -2 * H) {
            if (y >= cy - VH - (dx + 2 * H + rim) * 0.5 && y <= cy + TH + (dx + 2 * H + rim) * 0.5) {
              pset(x, y, y < cy - VH ? rimTop : (y < cy ? rimL : (opts.slabRimL || rimL)));
              continue;
            }
          }
          if (dx >= -2 * H - rim && dx <= 0) {
            const capBot = cy - H - dx * 0.5 - VH;
            if (y >= capBot - rim && y < capBot) { pset(x, y, rimTop); continue; }
          }
          if (dx > 0 && dx <= 2 * H + rim) {
            const capBot = cy - H + dx * 0.5 - VH;
            if (y >= capBot - rim && y < capBot) { pset(x, y, rimTop); continue; }
          }
          if (dx > 2 * H && dx <= 2 * H + rim) {
            const off = dx - 2 * H;
            const topY = cy - VH - off * 0.5;
            const botY = cy + TH - off * 0.5;
            if (y >= topY && y <= botY) {
              pset(x, y, y < topY + 2 ? rimTop : (y < cy ? rimR : (opts.slabRimR || rimR)));
              continue;
            }
          }
        }
        if (dx >= -2 * H && dx <= 0) {
          const u = -H - dx;
          const z = (cy - H - dx * 0.5) - y;
          if (z >= 0 && z <= VH) {
            if (!skyClip || skyClip(u, -H, z, x, y, 0)) {
              const c = wallL(u, z, x, y);
              if (c) pset(x, y, c);
            }
            continue;
          }
        }
        if (dx > 0 && dx <= 2 * H) {
          const v = dx - H;
          const z = (cy - H + dx * 0.5) - y;
          if (z >= 0 && z <= VH) {
            if (!skyClip || skyClip(-H, v, z, x, y, 1)) {
              const c = wallR(v, z, x, y);
              if (c) pset(x, y, c);
            }
            continue;
          }
        }
        const u = dy - dx * 0.5, v = dy + dx * 0.5;
        if (u >= -H && u <= H && v >= -H && v <= H) {
          const c = top(u, v, x, y);
          if (c) pset(x, y, c);
          continue;
        }
        if (dx >= -2 * H && dx <= 0) {
          const vv = dx + H;
          const d = y - (cy + H + dx * 0.5);
          if (vv >= -H && vv <= H && d > 0 && d <= TH) {
            const c = sideL(vv, d, x, y);
            if (c) pset(x, y, c);
            continue;
          }
        }
        if (dx > 0 && dx <= 2 * H) {
          const uu = H - dx;
          const d = y - (cy + H - dx * 0.5);
          if (uu >= -H && uu <= H && d > 0 && d <= TH) {
            const c = sideR(uu, d, x, y);
            if (c) pset(x, y, c);
            continue;
          }
        }
      }
    }
  }
  function flushOutline(outCol) {
    for (let y = 0; y < S; y++) {
      const r = y * S;
      for (let x = 0; x < S; x++) {
        const i = r + x;
        const c = col[i];
        if (c) { data[i] = c; continue; }
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) ||
            (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) {
          data[i] = outCol;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function flushRaw() {
    data.set(col);
    ctx.putImageData(img, 0, 0);
  }
  function rrectIn(u, z, u0, z0, u1, z1, r) {
    if (u < u0 || u > u1 || z < z0 || z > z1) return false;
    const dx = u < u0 + r ? u0 + r - u : u > u1 - r ? u - (u1 - r) : 0;
    const dy = z < z0 + r ? z0 + r - z : z > z1 - r ? z - (z1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.25;
  }
  function drawIsoWallFrame(cx, cy, W, HZ, D, opts) {
    const { inOuter, inOpen, outerCol, topCol, sideCol, revealTop, revealSide, paneFn, postFn } = opts;
    const minX = Math.floor(cx - W - 2), maxX = Math.ceil(cx + W + D + 2);
    const minY = Math.floor(cy - W * 0.5 - HZ - D * 0.5 - 2), maxY = Math.ceil(cy + W * 0.5 + HZ + 2);
    for (let d = D; d >= 1; d--) {
      for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
          const u = x - cx - d;
          const z = cy + u * 0.5 - d * 0.5 - y;
          if (!inOuter(u, z)) continue;
          const isSide = !inOuter(u + 1, z);
          const isTop = !inOuter(u, z + 1);
          if (isTop) pset(x, y, topCol(u, z, d));
          else if (isSide) pset(x, y, sideCol(u, z, d));
          else pset(x, y, d === D ? sideCol(u, z, d) : topCol(u, z, d));
        }
      }
    }
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const u = x - cx;
        const z = cy + u * 0.5 - y;
        if (!inOuter(u, z) || inOpen(u, z)) continue;
        pset(x, y, outerCol(u, z, x, y));
      }
    }
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const u = x - cx;
        const z = cy + u * 0.5 - y;
        if (!inOpen(u, z)) continue;
        let revealHit = 0;
        for (let d = 1; d <= D - 2; d++) {
          if (!inOpen(u - d, z)) { revealHit = revealSide(u - d, z, d); break; }
          if (!inOpen(u, z - d * 0.9)) { revealHit = revealTop(u, z, d); break; }
        }
        if (revealHit) pset(x, y, revealHit);
        else {
          const c = paneFn(u, z, x, y);
          if (c) pset(x, y, c);
        }
      }
    }
    if (postFn) postFn();
  }


  const C = [
    0,
    hex('#121426'), hex('#0b1024'), hex('#121e3b'), hex('#1c3052'),
    hex('#1d6b5e'), hex('#2eb87e'), hex('#7bf2ab'), hex('#c9ffe0'),
    hex('#583482'), hex('#9d5ec4'), hex('#dce8ff'), hex('#7a91bf'),
    hex('#111629'), hex('#1e2b45'), hex('#466c80'), hex('#84c4b2'),
    hex('#d5f5eb')
  ];
  const CX = 40, CY = 50, H = 15, TH = 8, VH = 24;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N, ph = t * TAU / N;
    const glow = Math.sin(ph) * 0.5 + 0.5;
    col.fill(0); data.fill(0);
    const sky = (x, y, z, shade) => {
      let c = dither(x, y, 1 - z / VH, [C[2], C[2], C[3], C[4]]);
      const h = h2(x, y);
      if (h > 0.968 && z > 6) {
        const tw = ((t >> 2) + Math.floor(h * 100)) % 5;
        c = tw === 0 ? C[11] : tw < 3 ? C[12] : C[11];
      }
      const u = (x - (CX - 2 * H)) / (4 * H);
      const b1 = 13 + Math.round(3.6 * Math.sin(u * 5.2 - ph) + 1.6 * Math.cos(u * 2.5 + ph));
      const h1 = 8 + Math.round(2.5 * Math.sin(u * 4.2 - ph));
      const sh1 = Math.sin(x * 0.28 - ph * 1.5) * 0.5 + 0.5;
      if (z >= b1 && z < b1 + h1) {
        const dy = z - b1, k = dy / Math.max(1, h1);
        if (!(k > 0.7 && ((x + y) & 1) === 0 && sh1 < 0.7)) {
          c = dy < 1.3 ? C[7] : dy < 3.0 ? (shade ? C[5] : C[6]) : k < 0.65 ? C[9] : C[10];
          if (dy >= 1 && dy < 2.2 && sh1 > 0.72) c = C[8];
        }
      }
      const b2 = 5.5 + Math.round(3.0 * Math.sin(u * 4.4 + ph + 1.0) + 1.4 * Math.sin(u * 7.2 - ph));
      const h2v = 7 + Math.round(2 * Math.cos(u * 3.8 + ph));
      const sh2 = Math.sin(x * 0.34 + ph * 2) * 0.5 + 0.5;
      if (z >= b2 && z < b2 + h2v) {
        const dy = z - b2, k = dy / Math.max(1, h2v);
        if (!(k > 0.68 && sh2 < 0.42 && ((x + y) & 1))) {
          c = dy < 1.2 ? C[8] : dy < 2.6 ? C[7] : dy < 4.8 ? (shade ? C[5] : C[6]) : C[9];
        }
      }
      return c;
    };
    drawCorner(CX, CY, H, TH, VH, 2, {
      rimTop: C[15], rimL: C[14], rimR: C[13], slabRimL: C[14], slabRimR: C[13],
      wallL: (u, z, x, y) => sky(x, y, z, 0),
      wallR: (v, z, x, y) => sky(x, y, z, 1),
      top: (u, v, x, y) => dither(x, y, (u + v + 2 * H) / (4 * H), [C[14], C[13]]),
      sideL: (v, d) => d < 2 ? C[16] : d < 5 ? C[14] : C[13],
      sideR: (u, d) => d < 2 ? C[15] : d < 5 ? C[13] : C[2]
    });
    // Solid sharp snow mountain ridges reflecting aurora green!
    isoTerrain(CX, CY, -14, 13, -14, 13, (u, v) => {
      const p1 = Math.max(0, 14.5 - Math.max(Math.abs(u + 4.5) * 1.15, Math.abs(v + 6.5) * 1.15) * 1.1 - Math.hypot(u + 4.5, v + 6.5) * 0.35);
      const p2 = Math.max(0, 11 - Math.hypot((u + 8.5) * 1.05, (v - 4.5) * 1.15));
      const p3 = Math.max(0, 9.5 - Math.hypot((u - 5.5) * 1.1, (v + 7.5) * 1.1));
      return Math.max(p1, p2, p3);
    }, (u, v, z, h, hu, hv) => {
      const litSlope = hu > hv * 0.8;
      if (z >= h - 1.1) return h > 7.5 ? (glow > 0.38 ? C[17] : C[16]) : C[15];
      if (h > 8.5 && z > h - 3.2) return litSlope ? C[16] : C[15];
      return litSlope ? C[15] : (hv > 0.15 ? C[13] : C[14]);
    }, 0.5);
    flushOutline(C[1]);
    return canvas;
  };

})();
return aurora_snow_ridge_iso;
},
function(){
const twilight_cloud_sea_iso = (() => {
  // 群青の夕暮れ雲海 (iso) 12fps・48コマ
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(S * S);

  const B4 = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  function hex(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, f) {
    const k = Math.max(0, Math.min(1, f));
    const ar = a & 255, ag = (a >>> 8) & 255, ab = (a >>> 16) & 255;
    const br = b & 255, bg = (b >>> 8) & 255, bb = (b >>> 16) & 255;
    return (0xff000000 |
      Math.round(ar + (br - ar) * k) |
      (Math.round(ag + (bg - ag) * k) << 8) |
      (Math.round(ab + (bb - ab) * k) << 16)) >>> 0;
  }
  function h2(x, y) {
    let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function bm(x, y) { return B4[((y & 3) << 2) | (x & 3)]; }
  function dither(x, y, v, stops) {
    const m = stops.length - 1;
    const f = Math.max(0, Math.min(m, v * m));
    const i = Math.min(m - 1, f | 0);
    return (f - i) * 16 > bm(x, y) ? stops[i + 1] : stops[i];
  }
  function pset(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) col[yi * S + xi] = c;
  }
  function pget(x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    return (xi >= 0 && xi < S && yi >= 0 && yi < S) ? col[yi * S + xi] : 0;
  }
  function pline(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      pset(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err << 1;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function pell(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) pset(x, y, c);
      }
    }
  }
  function pglint(cx, cy, c, c2) {
    pset(cx, cy, c);
    if (c2) {
      pset(cx - 1, cy, c2); pset(cx + 1, cy, c2);
      pset(cx, cy - 1, c2); pset(cx, cy + 1, c2);
    }
  }
  function isoXY(cx, cy, u, v, z = 0) {
    return [cx + (v - u), cy + (u + v) * 0.5 - z];
  }
  function isoDot(cx, cy, u, v, z, c) {
    pset(cx + (v - u), cy + (u + v) * 0.5 - z, c);
  }
  function isoBox(cx, cy, u0, v0, z0, u1, v1, z1, cTop, cLeft, cRight) {
    const ux0 = Math.min(u0, u1), ux1 = Math.max(u0, u1);
    const vx0 = Math.min(v0, v1), vx1 = Math.max(v0, v1);
    const zx0 = Math.min(z0, z1), zx1 = Math.max(z0, z1);
    const [fx, fy] = [cx + (vx1 - ux1), cy + (ux1 + vx1) * 0.5];
    for (let y = Math.floor(cy + (ux0 + vx0) * 0.5 - zx1 - 1); y <= Math.ceil(fy - zx0 + 1); y++) {
      for (let x = Math.floor(cx + (vx0 - ux1) - 1); x <= Math.ceil(cx + (vx1 - ux0) + 1); x++) {
        const dx = x - cx;
        const dyt = y - (cy - zx1);
        const ut = dyt - dx * 0.5, vt = dyt + dx * 0.5;
        if (ut >= ux0 && ut <= ux1 && vt >= vx0 && vt <= vx1) {
          pset(x, y, typeof cTop === 'function' ? cTop(ut, vt, x, y) : cTop);
          continue;
        }
        const vl = dx + ux1;
        if (vl >= vx0 && vl <= vx1) {
          const zl = cy + (ux1 + vl) * 0.5 - y;
          if (zl >= zx0 && zl < zx1) {
            pset(x, y, typeof cLeft === 'function' ? cLeft(vl, zl, x, y) : cLeft);
            continue;
          }
        }
        const ur = vx1 - dx;
        if (ur >= ux0 && ur <= ux1) {
          const zr = cy + (ur + vx1) * 0.5 - y;
          if (zr >= zx0 && zr < zx1) {
            pset(x, y, typeof cRight === 'function' ? cRight(ur, zr, x, y) : cRight);
          }
        }
      }
    }
  }
  function isoTerrain(cx, cy, u0, u1, v0, v1, hFn, colFn, step = 0.5) {
    // Solid pinhole-free back-to-front column heightfield renderer in 2:1 iso
    for (let u = u0; u <= u1; u += step) {
      for (let v = v0; v <= v1; v += step) {
        const h = hFn(u, v);
        if (h <= 0.05) continue;
        const px = Math.round(cx + (v - u));
        const pyTop = Math.round(cy + (u + v) * 0.5 - h);
        const pyBot = Math.round(cy + (u + v) * 0.5);
        const hu = hFn(u + 0.8, v) - hFn(u - 0.8, v);
        const hv = hFn(u, v + 0.8) - hFn(u, v - 0.8);
        for (let py = pyTop; py <= pyBot; py++) {
          const z = pyBot - py;
          const c = colFn(u, v, z, h, hu, hv, px, py);
          if (c) pset(px, py, c);
        }
      }
    }
  }
  function isoConifer(cx, cy, u, v, h, cHi, cMid, cDark, cTrunk) {
    // Pointed conical layered pine/cedar tree in true 2:1 iso
    const [bx, by] = isoXY(cx, cy, u, v, 0);
    const ti = Math.round(bx), tj = Math.round(by);
    const trH = Math.max(2, Math.round(h * 0.24));
    for (let dy = 0; dy <= trH; dy++) {
      pset(ti, tj - dy, cTrunk);
      pset(ti + 1, tj - dy, cDark);
    }
    const startZ = trH - 1;
    const crownH = h - startZ;
    for (let dz = 0; dz <= crownH; dz++) {
      const k = dz / Math.max(1, crownH);
      const tier = (dz % 4);
      const hw = Math.max(0, Math.round((1 - k) * (h * 0.34) + (tier === 0 ? 1.1 : tier === 1 ? 0.5 : 0)));
      const y = tj - startZ - dz;
      for (let dx = -hw; dx <= hw; dx++) {
        let c = dx < -hw * 0.25 ? cHi : dx <= hw * 0.3 ? cMid : cDark;
        if (dz === crownH || (tier === 0 && dx < 0)) c = cHi;
        pset(ti + dx, y, c);
      }
    }
  }
  function inCornerSky(cx, cy, H, VH, x, y) {
    const dx = x - cx;
    if (dx < -2 * H || dx > 2 * H) return false;
    const floorY = dx <= 0 ? (cy - H - dx * 0.5) : (cy - H + dx * 0.5);
    const z = floorY - y;
    return z >= 0 && z <= VH;
  }
  function drawCorner(cx, cy, H, TH, VH, rim, opts) {
    const { wallL, wallR, rimTop, rimL, rimR, top, sideL, sideR, skyClip } = opts;
    const minX = Math.floor(cx - 2 * H - rim - 1), maxX = Math.ceil(cx + 2 * H + rim + 1);
    const minY = Math.floor(cy - H - VH - rim - 2), maxY = Math.ceil(cy + H + TH + 2);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const dx = x - cx, dy = y - cy;
        if (rim > 0) {
          if (dx >= -2 * H - rim && dx < -2 * H) {
            if (y >= cy - VH - (dx + 2 * H + rim) * 0.5 && y <= cy + TH + (dx + 2 * H + rim) * 0.5) {
              pset(x, y, y < cy - VH ? rimTop : (y < cy ? rimL : (opts.slabRimL || rimL)));
              continue;
            }
          }
          if (dx >= -2 * H - rim && dx <= 0) {
            const capBot = cy - H - dx * 0.5 - VH;
            if (y >= capBot - rim && y < capBot) { pset(x, y, rimTop); continue; }
          }
          if (dx > 0 && dx <= 2 * H + rim) {
            const capBot = cy - H + dx * 0.5 - VH;
            if (y >= capBot - rim && y < capBot) { pset(x, y, rimTop); continue; }
          }
          if (dx > 2 * H && dx <= 2 * H + rim) {
            const off = dx - 2 * H;
            const topY = cy - VH - off * 0.5;
            const botY = cy + TH - off * 0.5;
            if (y >= topY && y <= botY) {
              pset(x, y, y < topY + 2 ? rimTop : (y < cy ? rimR : (opts.slabRimR || rimR)));
              continue;
            }
          }
        }
        if (dx >= -2 * H && dx <= 0) {
          const u = -H - dx;
          const z = (cy - H - dx * 0.5) - y;
          if (z >= 0 && z <= VH) {
            if (!skyClip || skyClip(u, -H, z, x, y, 0)) {
              const c = wallL(u, z, x, y);
              if (c) pset(x, y, c);
            }
            continue;
          }
        }
        if (dx > 0 && dx <= 2 * H) {
          const v = dx - H;
          const z = (cy - H + dx * 0.5) - y;
          if (z >= 0 && z <= VH) {
            if (!skyClip || skyClip(-H, v, z, x, y, 1)) {
              const c = wallR(v, z, x, y);
              if (c) pset(x, y, c);
            }
            continue;
          }
        }
        const u = dy - dx * 0.5, v = dy + dx * 0.5;
        if (u >= -H && u <= H && v >= -H && v <= H) {
          const c = top(u, v, x, y);
          if (c) pset(x, y, c);
          continue;
        }
        if (dx >= -2 * H && dx <= 0) {
          const vv = dx + H;
          const d = y - (cy + H + dx * 0.5);
          if (vv >= -H && vv <= H && d > 0 && d <= TH) {
            const c = sideL(vv, d, x, y);
            if (c) pset(x, y, c);
            continue;
          }
        }
        if (dx > 0 && dx <= 2 * H) {
          const uu = H - dx;
          const d = y - (cy + H - dx * 0.5);
          if (uu >= -H && uu <= H && d > 0 && d <= TH) {
            const c = sideR(uu, d, x, y);
            if (c) pset(x, y, c);
            continue;
          }
        }
      }
    }
  }
  function flushOutline(outCol) {
    for (let y = 0; y < S; y++) {
      const r = y * S;
      for (let x = 0; x < S; x++) {
        const i = r + x;
        const c = col[i];
        if (c) { data[i] = c; continue; }
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) ||
            (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) {
          data[i] = outCol;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function flushRaw() {
    data.set(col);
    ctx.putImageData(img, 0, 0);
  }
  function rrectIn(u, z, u0, z0, u1, z1, r) {
    if (u < u0 || u > u1 || z < z0 || z > z1) return false;
    const dx = u < u0 + r ? u0 + r - u : u > u1 - r ? u - (u1 - r) : 0;
    const dy = z < z0 + r ? z0 + r - z : z > z1 - r ? z - (z1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.25;
  }
  function drawIsoWallFrame(cx, cy, W, HZ, D, opts) {
    const { inOuter, inOpen, outerCol, topCol, sideCol, revealTop, revealSide, paneFn, postFn } = opts;
    const minX = Math.floor(cx - W - 2), maxX = Math.ceil(cx + W + D + 2);
    const minY = Math.floor(cy - W * 0.5 - HZ - D * 0.5 - 2), maxY = Math.ceil(cy + W * 0.5 + HZ + 2);
    for (let d = D; d >= 1; d--) {
      for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
          const u = x - cx - d;
          const z = cy + u * 0.5 - d * 0.5 - y;
          if (!inOuter(u, z)) continue;
          const isSide = !inOuter(u + 1, z);
          const isTop = !inOuter(u, z + 1);
          if (isTop) pset(x, y, topCol(u, z, d));
          else if (isSide) pset(x, y, sideCol(u, z, d));
          else pset(x, y, d === D ? sideCol(u, z, d) : topCol(u, z, d));
        }
      }
    }
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const u = x - cx;
        const z = cy + u * 0.5 - y;
        if (!inOuter(u, z) || inOpen(u, z)) continue;
        pset(x, y, outerCol(u, z, x, y));
      }
    }
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const u = x - cx;
        const z = cy + u * 0.5 - y;
        if (!inOpen(u, z)) continue;
        let revealHit = 0;
        for (let d = 1; d <= D - 2; d++) {
          if (!inOpen(u - d, z)) { revealHit = revealSide(u - d, z, d); break; }
          if (!inOpen(u, z - d * 0.9)) { revealHit = revealTop(u, z, d); break; }
        }
        if (revealHit) pset(x, y, revealHit);
        else {
          const c = paneFn(u, z, x, y);
          if (c) pset(x, y, c);
        }
      }
    }
    if (postFn) postFn();
  }


  const C = [
    0,
    hex('#18162b'), hex('#182047'), hex('#28346e'), hex('#47488a'),
    hex('#845e9c'), hex('#cc8ba5'), hex('#f5c4ba'), hex('#393357'),
    hex('#584c78'), hex('#84709c'), hex('#bd95b0'), hex('#f2ced0'),
    hex('#fff6e0'), hex('#99a8db'), hex('#231f3d')
  ];
  const CX = 40, CY = 50, H = 15, TH = 8, VH = 24;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N, ph = t * TAU / N;
    const flow = (t / N) * 14;
    col.fill(0); data.fill(0);
    const sky = (x, y, z, shade) => {
      const v = 1 - z / VH;
      let c = dither(x, y, Math.pow(Math.max(0, Math.min(1, v)), 1.35), shade ? [C[2], C[3], C[4], C[5], C[6]] : [C[2], C[3], C[4], C[5], C[6], C[7]]);
      // Distant alpine ridge silhouettes nestled along back horizon walls
      const mh = Math.max(0, 6.2 - Math.abs(x - 29) * 0.68) + Math.max(0, 4.5 - Math.abs(x - 51) * 0.6);
      if (z < mh + 1.5) c = z > mh ? C[12] : (shade ? C[8] : C[15]);
      return c;
    };
    drawCorner(CX, CY, H, TH, VH, 2, {
      rimTop: C[5], rimL: C[4], rimR: C[8], slabRimL: C[9], slabRimR: C[8],
      wallL: (u, z, x, y) => sky(x, y, z, 0),
      wallR: (v, z, x, y) => sky(x, y, z, 1),
      top: (u, v, x, y) => {
        const w = Math.sin((u + v - flow) * 0.34) * 1.1 + Math.cos((v - u) * 0.28 + Math.sin(ph) * 0.3) * 0.9;
        return w > 0.9 ? C[12] : w > 0.15 ? C[11] : w > -0.5 ? C[10] : C[9];
      },
      sideL: (v, d) => d < 2.2 ? C[11] : d < 5 ? C[9] : C[8],
      sideR: (u, d) => d < 2.2 ? C[10] : d < 5 ? C[8] : C[15]
    });
    // Soft seamless billowing cloud sea swells using smooth heightfield (no stone pebbles!)
    isoTerrain(CX, CY, -14, 14, -14, 14, (u, v) => {
      const f = (u + v - flow * 0.9);
      const b1 = 2.4 + Math.sin(f * 0.36 + Math.cos(v * 0.24)) * 1.5 + Math.cos((v - u) * 0.28) * 1.1;
      const b2 = 1.6 * Math.abs(Math.sin(f * 0.22 - v * 0.15));
      return Math.max(0.5, b1 + b2 - 0.8);
    }, (u, v, z, h, hu, hv) => {
      if (z >= h - 0.9) return h > 3.6 ? C[12] : C[11];
      if (z >= h - 2.0) return hu > 0 ? C[11] : C[10];
      return hv > 0.15 ? C[8] : C[9];
    }, 0.5);
    // Twinkling first evening star on right back wall + secondary stars
    const stOn = (t % 24) < 6 || (t % 24 >= 12 && t % 24 < 15);
    pglint(56, 22, C[13], stOn ? C[14] : 0);
    pset(24, 20, (t % 16) < 8 ? C[14] : C[13]);
    pset(32, 16, C[14]);
    pset(47, 17, (t % 12) < 6 ? C[13] : C[14]);
    flushOutline(C[1]);
    return canvas;
  };

})();
return twilight_cloud_sea_iso;
},
function(){
const misty_cedar_trail_iso = (() => {
  // 朝霧の針葉樹林道 (iso) 12fps・48コマ
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(S * S);

  const B4 = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  function hex(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, f) {
    const k = Math.max(0, Math.min(1, f));
    const ar = a & 255, ag = (a >>> 8) & 255, ab = (a >>> 16) & 255;
    const br = b & 255, bg = (b >>> 8) & 255, bb = (b >>> 16) & 255;
    return (0xff000000 |
      Math.round(ar + (br - ar) * k) |
      (Math.round(ag + (bg - ag) * k) << 8) |
      (Math.round(ab + (bb - ab) * k) << 16)) >>> 0;
  }
  function h2(x, y) {
    let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function bm(x, y) { return B4[((y & 3) << 2) | (x & 3)]; }
  function dither(x, y, v, stops) {
    const m = stops.length - 1;
    const f = Math.max(0, Math.min(m, v * m));
    const i = Math.min(m - 1, f | 0);
    return (f - i) * 16 > bm(x, y) ? stops[i + 1] : stops[i];
  }
  function pset(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) col[yi * S + xi] = c;
  }
  function pget(x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    return (xi >= 0 && xi < S && yi >= 0 && yi < S) ? col[yi * S + xi] : 0;
  }
  function pline(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      pset(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err << 1;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function pell(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) pset(x, y, c);
      }
    }
  }
  function pglint(cx, cy, c, c2) {
    pset(cx, cy, c);
    if (c2) {
      pset(cx - 1, cy, c2); pset(cx + 1, cy, c2);
      pset(cx, cy - 1, c2); pset(cx, cy + 1, c2);
    }
  }
  function isoXY(cx, cy, u, v, z = 0) {
    return [cx + (v - u), cy + (u + v) * 0.5 - z];
  }
  function isoDot(cx, cy, u, v, z, c) {
    pset(cx + (v - u), cy + (u + v) * 0.5 - z, c);
  }
  function isoBox(cx, cy, u0, v0, z0, u1, v1, z1, cTop, cLeft, cRight) {
    const ux0 = Math.min(u0, u1), ux1 = Math.max(u0, u1);
    const vx0 = Math.min(v0, v1), vx1 = Math.max(v0, v1);
    const zx0 = Math.min(z0, z1), zx1 = Math.max(z0, z1);
    const [fx, fy] = [cx + (vx1 - ux1), cy + (ux1 + vx1) * 0.5];
    for (let y = Math.floor(cy + (ux0 + vx0) * 0.5 - zx1 - 1); y <= Math.ceil(fy - zx0 + 1); y++) {
      for (let x = Math.floor(cx + (vx0 - ux1) - 1); x <= Math.ceil(cx + (vx1 - ux0) + 1); x++) {
        const dx = x - cx;
        const dyt = y - (cy - zx1);
        const ut = dyt - dx * 0.5, vt = dyt + dx * 0.5;
        if (ut >= ux0 && ut <= ux1 && vt >= vx0 && vt <= vx1) {
          pset(x, y, typeof cTop === 'function' ? cTop(ut, vt, x, y) : cTop);
          continue;
        }
        const vl = dx + ux1;
        if (vl >= vx0 && vl <= vx1) {
          const zl = cy + (ux1 + vl) * 0.5 - y;
          if (zl >= zx0 && zl < zx1) {
            pset(x, y, typeof cLeft === 'function' ? cLeft(vl, zl, x, y) : cLeft);
            continue;
          }
        }
        const ur = vx1 - dx;
        if (ur >= ux0 && ur <= ux1) {
          const zr = cy + (ur + vx1) * 0.5 - y;
          if (zr >= zx0 && zr < zx1) {
            pset(x, y, typeof cRight === 'function' ? cRight(ur, zr, x, y) : cRight);
          }
        }
      }
    }
  }
  function isoTerrain(cx, cy, u0, u1, v0, v1, hFn, colFn, step = 0.5) {
    // Solid pinhole-free back-to-front column heightfield renderer in 2:1 iso
    for (let u = u0; u <= u1; u += step) {
      for (let v = v0; v <= v1; v += step) {
        const h = hFn(u, v);
        if (h <= 0.05) continue;
        const px = Math.round(cx + (v - u));
        const pyTop = Math.round(cy + (u + v) * 0.5 - h);
        const pyBot = Math.round(cy + (u + v) * 0.5);
        const hu = hFn(u + 0.8, v) - hFn(u - 0.8, v);
        const hv = hFn(u, v + 0.8) - hFn(u, v - 0.8);
        for (let py = pyTop; py <= pyBot; py++) {
          const z = pyBot - py;
          const c = colFn(u, v, z, h, hu, hv, px, py);
          if (c) pset(px, py, c);
        }
      }
    }
  }
  function isoConifer(cx, cy, u, v, h, cHi, cMid, cDark, cTrunk) {
    // Pointed conical layered pine/cedar tree in true 2:1 iso
    const [bx, by] = isoXY(cx, cy, u, v, 0);
    const ti = Math.round(bx), tj = Math.round(by);
    const trH = Math.max(2, Math.round(h * 0.24));
    for (let dy = 0; dy <= trH; dy++) {
      pset(ti, tj - dy, cTrunk);
      pset(ti + 1, tj - dy, cDark);
    }
    const startZ = trH - 1;
    const crownH = h - startZ;
    for (let dz = 0; dz <= crownH; dz++) {
      const k = dz / Math.max(1, crownH);
      const tier = (dz % 4);
      const hw = Math.max(0, Math.round((1 - k) * (h * 0.34) + (tier === 0 ? 1.1 : tier === 1 ? 0.5 : 0)));
      const y = tj - startZ - dz;
      for (let dx = -hw; dx <= hw; dx++) {
        let c = dx < -hw * 0.25 ? cHi : dx <= hw * 0.3 ? cMid : cDark;
        if (dz === crownH || (tier === 0 && dx < 0)) c = cHi;
        pset(ti + dx, y, c);
      }
    }
  }
  function inCornerSky(cx, cy, H, VH, x, y) {
    const dx = x - cx;
    if (dx < -2 * H || dx > 2 * H) return false;
    const floorY = dx <= 0 ? (cy - H - dx * 0.5) : (cy - H + dx * 0.5);
    const z = floorY - y;
    return z >= 0 && z <= VH;
  }
  function drawCorner(cx, cy, H, TH, VH, rim, opts) {
    const { wallL, wallR, rimTop, rimL, rimR, top, sideL, sideR, skyClip } = opts;
    const minX = Math.floor(cx - 2 * H - rim - 1), maxX = Math.ceil(cx + 2 * H + rim + 1);
    const minY = Math.floor(cy - H - VH - rim - 2), maxY = Math.ceil(cy + H + TH + 2);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const dx = x - cx, dy = y - cy;
        if (rim > 0) {
          if (dx >= -2 * H - rim && dx < -2 * H) {
            if (y >= cy - VH - (dx + 2 * H + rim) * 0.5 && y <= cy + TH + (dx + 2 * H + rim) * 0.5) {
              pset(x, y, y < cy - VH ? rimTop : (y < cy ? rimL : (opts.slabRimL || rimL)));
              continue;
            }
          }
          if (dx >= -2 * H - rim && dx <= 0) {
            const capBot = cy - H - dx * 0.5 - VH;
            if (y >= capBot - rim && y < capBot) { pset(x, y, rimTop); continue; }
          }
          if (dx > 0 && dx <= 2 * H + rim) {
            const capBot = cy - H + dx * 0.5 - VH;
            if (y >= capBot - rim && y < capBot) { pset(x, y, rimTop); continue; }
          }
          if (dx > 2 * H && dx <= 2 * H + rim) {
            const off = dx - 2 * H;
            const topY = cy - VH - off * 0.5;
            const botY = cy + TH - off * 0.5;
            if (y >= topY && y <= botY) {
              pset(x, y, y < topY + 2 ? rimTop : (y < cy ? rimR : (opts.slabRimR || rimR)));
              continue;
            }
          }
        }
        if (dx >= -2 * H && dx <= 0) {
          const u = -H - dx;
          const z = (cy - H - dx * 0.5) - y;
          if (z >= 0 && z <= VH) {
            if (!skyClip || skyClip(u, -H, z, x, y, 0)) {
              const c = wallL(u, z, x, y);
              if (c) pset(x, y, c);
            }
            continue;
          }
        }
        if (dx > 0 && dx <= 2 * H) {
          const v = dx - H;
          const z = (cy - H + dx * 0.5) - y;
          if (z >= 0 && z <= VH) {
            if (!skyClip || skyClip(-H, v, z, x, y, 1)) {
              const c = wallR(v, z, x, y);
              if (c) pset(x, y, c);
            }
            continue;
          }
        }
        const u = dy - dx * 0.5, v = dy + dx * 0.5;
        if (u >= -H && u <= H && v >= -H && v <= H) {
          const c = top(u, v, x, y);
          if (c) pset(x, y, c);
          continue;
        }
        if (dx >= -2 * H && dx <= 0) {
          const vv = dx + H;
          const d = y - (cy + H + dx * 0.5);
          if (vv >= -H && vv <= H && d > 0 && d <= TH) {
            const c = sideL(vv, d, x, y);
            if (c) pset(x, y, c);
            continue;
          }
        }
        if (dx > 0 && dx <= 2 * H) {
          const uu = H - dx;
          const d = y - (cy + H - dx * 0.5);
          if (uu >= -H && uu <= H && d > 0 && d <= TH) {
            const c = sideR(uu, d, x, y);
            if (c) pset(x, y, c);
            continue;
          }
        }
      }
    }
  }
  function flushOutline(outCol) {
    for (let y = 0; y < S; y++) {
      const r = y * S;
      for (let x = 0; x < S; x++) {
        const i = r + x;
        const c = col[i];
        if (c) { data[i] = c; continue; }
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) ||
            (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) {
          data[i] = outCol;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function flushRaw() {
    data.set(col);
    ctx.putImageData(img, 0, 0);
  }
  function rrectIn(u, z, u0, z0, u1, z1, r) {
    if (u < u0 || u > u1 || z < z0 || z > z1) return false;
    const dx = u < u0 + r ? u0 + r - u : u > u1 - r ? u - (u1 - r) : 0;
    const dy = z < z0 + r ? z0 + r - z : z > z1 - r ? z - (z1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.25;
  }
  function drawIsoWallFrame(cx, cy, W, HZ, D, opts) {
    const { inOuter, inOpen, outerCol, topCol, sideCol, revealTop, revealSide, paneFn, postFn } = opts;
    const minX = Math.floor(cx - W - 2), maxX = Math.ceil(cx + W + D + 2);
    const minY = Math.floor(cy - W * 0.5 - HZ - D * 0.5 - 2), maxY = Math.ceil(cy + W * 0.5 + HZ + 2);
    for (let d = D; d >= 1; d--) {
      for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
          const u = x - cx - d;
          const z = cy + u * 0.5 - d * 0.5 - y;
          if (!inOuter(u, z)) continue;
          const isSide = !inOuter(u + 1, z);
          const isTop = !inOuter(u, z + 1);
          if (isTop) pset(x, y, topCol(u, z, d));
          else if (isSide) pset(x, y, sideCol(u, z, d));
          else pset(x, y, d === D ? sideCol(u, z, d) : topCol(u, z, d));
        }
      }
    }
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const u = x - cx;
        const z = cy + u * 0.5 - y;
        if (!inOuter(u, z) || inOpen(u, z)) continue;
        pset(x, y, outerCol(u, z, x, y));
      }
    }
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const u = x - cx;
        const z = cy + u * 0.5 - y;
        if (!inOpen(u, z)) continue;
        let revealHit = 0;
        for (let d = 1; d <= D - 2; d++) {
          if (!inOpen(u - d, z)) { revealHit = revealSide(u - d, z, d); break; }
          if (!inOpen(u, z - d * 0.9)) { revealHit = revealTop(u, z, d); break; }
        }
        if (revealHit) pset(x, y, revealHit);
        else {
          const c = paneFn(u, z, x, y);
          if (c) pset(x, y, c);
        }
      }
    }
    if (postFn) postFn();
  }


  const C = [
    0,
    hex('#141f1c'), hex('#22382f'), hex('#2e5040'), hex('#467355'),
    hex('#6da16d'), hex('#1a2620'), hex('#3a312c'), hex('#614f41'),
    hex('#8f785e'), hex('#a8c4b8'), hex('#cfe3d9'), hex('#eef7f0'),
    hex('#fffce0'), hex('#3d5c4c')
  ];
  const CX = 40, CY = 50, H = 15, TH = 8, VH = 24;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N, ph = t * TAU / N;
    col.fill(0); data.fill(0);
    const sky = (x, y, z, shade) => dither(x, y, 1 - z / VH, shade ? [C[11], C[10], C[3], C[2]] : [C[12], C[11], C[10], C[3]]);
    drawCorner(CX, CY, H, TH, VH, 2, {
      rimTop: C[10], rimL: C[4], rimR: C[2], slabRimL: C[8], slabRimR: C[7],
      wallL: (u, z, x, y) => sky(x, y, z, 0),
      wallR: (v, z, x, y) => sky(x, y, z, 1),
      top: (u, v) => {
        const trailX = Math.sin((u + v) * 0.14) * 2.5;
        const d = Math.abs((v - u) - trailX);
        if (d < 4.2) return d < 1.8 ? C[9] : d < 3.2 ? C[8] : C[7];
        return ((Math.floor(u) + Math.floor(v)) & 1) === 0 ? C[14] : C[3];
      },
      sideL: (v, d) => d < 2 ? C[4] : d < 5 ? C[8] : C[7],
      sideR: (u, d) => d < 2 ? C[3] : d < 5 ? C[7] : C[6]
    });
    // Pointed conical layered cedar trees ordered back-to-front by (u + v)
    const trees = [
      [-11, -11, 21], [-11, -3, 18], [-3, -11, 19],
      [-10, 5, 17], [5, -10, 17],
      [-8, 10, 15], [10, -8, 15],
      [-1, 8, 13], [8, -1, 13]
    ];
    for (const [tu, tv, th] of trees) isoConifer(CX, CY, tu, tv, th, C[5], C[4], C[2], C[7]);
    // Soft drifting morning mist wisps (Bayer dithered, gentler opacity, nestled low in trees)
    const mx1 = Math.sin(ph) * 4;
    for (let y = 39; y <= 50; y++) {
      for (let x = CX - 26; x <= CX + 26; x++) {
        const b1 = 44 + Math.sin((x + mx1) * 0.14) * 1.5;
        const d1 = Math.abs(y - b1);
        if (d1 < 2.6 && pget(x, y)) {
          if (d1 < 1.1 && bm(x, y) > 7) pset(x, y, C[11]);
          else if (bm(x, y) > 12) pset(x, y, C[10]);
        }
      }
    }
    // Wide soft diagonal morning sunbeams clipped strictly inside diorama bounds
    const bShift = Math.sin(ph) * 2.0;
    for (let y = 16; y <= 57; y++) {
      for (let x = CX - 24; x <= CX + 24; x++) {
        if (!inCornerSky(CX, CY, H, VH, x, y) && y < 44) continue;
        const rx = x - (y - 16) * 0.44 - bShift;
        const in1 = rx > 27 && rx < 33;
        const in2 = rx > 40 && rx < 45;
        if ((in1 || in2) && pget(x, y)) {
          const core = (rx > 29 && rx < 31) || (rx > 42 && rx < 43);
          if (core && bm(x, y) > 5) pset(x, y, C[13]);
          else if (bm(x, y) > 10) pset(x, y, C[12]);
        }
      }
    }
    flushOutline(C[1]);
    return canvas;
  };

})();
return misty_cedar_trail_iso;
},
function(){
const desert_oasis_dusk_iso = (() => {
  // 夕暮れの砂漠オアシス (iso) 12fps・48コマ
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(S * S);

  const B4 = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  function hex(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, f) {
    const k = Math.max(0, Math.min(1, f));
    const ar = a & 255, ag = (a >>> 8) & 255, ab = (a >>> 16) & 255;
    const br = b & 255, bg = (b >>> 8) & 255, bb = (b >>> 16) & 255;
    return (0xff000000 |
      Math.round(ar + (br - ar) * k) |
      (Math.round(ag + (bg - ag) * k) << 8) |
      (Math.round(ab + (bb - ab) * k) << 16)) >>> 0;
  }
  function h2(x, y) {
    let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function bm(x, y) { return B4[((y & 3) << 2) | (x & 3)]; }
  function dither(x, y, v, stops) {
    const m = stops.length - 1;
    const f = Math.max(0, Math.min(m, v * m));
    const i = Math.min(m - 1, f | 0);
    return (f - i) * 16 > bm(x, y) ? stops[i + 1] : stops[i];
  }
  function pset(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) col[yi * S + xi] = c;
  }
  function pget(x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    return (xi >= 0 && xi < S && yi >= 0 && yi < S) ? col[yi * S + xi] : 0;
  }
  function pline(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      pset(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err << 1;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function pell(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) pset(x, y, c);
      }
    }
  }
  function pglint(cx, cy, c, c2) {
    pset(cx, cy, c);
    if (c2) {
      pset(cx - 1, cy, c2); pset(cx + 1, cy, c2);
      pset(cx, cy - 1, c2); pset(cx, cy + 1, c2);
    }
  }
  function isoXY(cx, cy, u, v, z = 0) {
    return [cx + (v - u), cy + (u + v) * 0.5 - z];
  }
  function isoDot(cx, cy, u, v, z, c) {
    pset(cx + (v - u), cy + (u + v) * 0.5 - z, c);
  }
  function isoBox(cx, cy, u0, v0, z0, u1, v1, z1, cTop, cLeft, cRight) {
    const ux0 = Math.min(u0, u1), ux1 = Math.max(u0, u1);
    const vx0 = Math.min(v0, v1), vx1 = Math.max(v0, v1);
    const zx0 = Math.min(z0, z1), zx1 = Math.max(z0, z1);
    const [fx, fy] = [cx + (vx1 - ux1), cy + (ux1 + vx1) * 0.5];
    for (let y = Math.floor(cy + (ux0 + vx0) * 0.5 - zx1 - 1); y <= Math.ceil(fy - zx0 + 1); y++) {
      for (let x = Math.floor(cx + (vx0 - ux1) - 1); x <= Math.ceil(cx + (vx1 - ux0) + 1); x++) {
        const dx = x - cx;
        const dyt = y - (cy - zx1);
        const ut = dyt - dx * 0.5, vt = dyt + dx * 0.5;
        if (ut >= ux0 && ut <= ux1 && vt >= vx0 && vt <= vx1) {
          pset(x, y, typeof cTop === 'function' ? cTop(ut, vt, x, y) : cTop);
          continue;
        }
        const vl = dx + ux1;
        if (vl >= vx0 && vl <= vx1) {
          const zl = cy + (ux1 + vl) * 0.5 - y;
          if (zl >= zx0 && zl < zx1) {
            pset(x, y, typeof cLeft === 'function' ? cLeft(vl, zl, x, y) : cLeft);
            continue;
          }
        }
        const ur = vx1 - dx;
        if (ur >= ux0 && ur <= ux1) {
          const zr = cy + (ur + vx1) * 0.5 - y;
          if (zr >= zx0 && zr < zx1) {
            pset(x, y, typeof cRight === 'function' ? cRight(ur, zr, x, y) : cRight);
          }
        }
      }
    }
  }
  function isoTerrain(cx, cy, u0, u1, v0, v1, hFn, colFn, step = 0.5) {
    // Solid pinhole-free back-to-front column heightfield renderer in 2:1 iso
    for (let u = u0; u <= u1; u += step) {
      for (let v = v0; v <= v1; v += step) {
        const h = hFn(u, v);
        if (h <= 0.05) continue;
        const px = Math.round(cx + (v - u));
        const pyTop = Math.round(cy + (u + v) * 0.5 - h);
        const pyBot = Math.round(cy + (u + v) * 0.5);
        const hu = hFn(u + 0.8, v) - hFn(u - 0.8, v);
        const hv = hFn(u, v + 0.8) - hFn(u, v - 0.8);
        for (let py = pyTop; py <= pyBot; py++) {
          const z = pyBot - py;
          const c = colFn(u, v, z, h, hu, hv, px, py);
          if (c) pset(px, py, c);
        }
      }
    }
  }
  function isoConifer(cx, cy, u, v, h, cHi, cMid, cDark, cTrunk) {
    // Pointed conical layered pine/cedar tree in true 2:1 iso
    const [bx, by] = isoXY(cx, cy, u, v, 0);
    const ti = Math.round(bx), tj = Math.round(by);
    const trH = Math.max(2, Math.round(h * 0.24));
    for (let dy = 0; dy <= trH; dy++) {
      pset(ti, tj - dy, cTrunk);
      pset(ti + 1, tj - dy, cDark);
    }
    const startZ = trH - 1;
    const crownH = h - startZ;
    for (let dz = 0; dz <= crownH; dz++) {
      const k = dz / Math.max(1, crownH);
      const tier = (dz % 4);
      const hw = Math.max(0, Math.round((1 - k) * (h * 0.34) + (tier === 0 ? 1.1 : tier === 1 ? 0.5 : 0)));
      const y = tj - startZ - dz;
      for (let dx = -hw; dx <= hw; dx++) {
        let c = dx < -hw * 0.25 ? cHi : dx <= hw * 0.3 ? cMid : cDark;
        if (dz === crownH || (tier === 0 && dx < 0)) c = cHi;
        pset(ti + dx, y, c);
      }
    }
  }
  function inCornerSky(cx, cy, H, VH, x, y) {
    const dx = x - cx;
    if (dx < -2 * H || dx > 2 * H) return false;
    const floorY = dx <= 0 ? (cy - H - dx * 0.5) : (cy - H + dx * 0.5);
    const z = floorY - y;
    return z >= 0 && z <= VH;
  }
  function drawCorner(cx, cy, H, TH, VH, rim, opts) {
    const { wallL, wallR, rimTop, rimL, rimR, top, sideL, sideR, skyClip } = opts;
    const minX = Math.floor(cx - 2 * H - rim - 1), maxX = Math.ceil(cx + 2 * H + rim + 1);
    const minY = Math.floor(cy - H - VH - rim - 2), maxY = Math.ceil(cy + H + TH + 2);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const dx = x - cx, dy = y - cy;
        if (rim > 0) {
          if (dx >= -2 * H - rim && dx < -2 * H) {
            if (y >= cy - VH - (dx + 2 * H + rim) * 0.5 && y <= cy + TH + (dx + 2 * H + rim) * 0.5) {
              pset(x, y, y < cy - VH ? rimTop : (y < cy ? rimL : (opts.slabRimL || rimL)));
              continue;
            }
          }
          if (dx >= -2 * H - rim && dx <= 0) {
            const capBot = cy - H - dx * 0.5 - VH;
            if (y >= capBot - rim && y < capBot) { pset(x, y, rimTop); continue; }
          }
          if (dx > 0 && dx <= 2 * H + rim) {
            const capBot = cy - H + dx * 0.5 - VH;
            if (y >= capBot - rim && y < capBot) { pset(x, y, rimTop); continue; }
          }
          if (dx > 2 * H && dx <= 2 * H + rim) {
            const off = dx - 2 * H;
            const topY = cy - VH - off * 0.5;
            const botY = cy + TH - off * 0.5;
            if (y >= topY && y <= botY) {
              pset(x, y, y < topY + 2 ? rimTop : (y < cy ? rimR : (opts.slabRimR || rimR)));
              continue;
            }
          }
        }
        if (dx >= -2 * H && dx <= 0) {
          const u = -H - dx;
          const z = (cy - H - dx * 0.5) - y;
          if (z >= 0 && z <= VH) {
            if (!skyClip || skyClip(u, -H, z, x, y, 0)) {
              const c = wallL(u, z, x, y);
              if (c) pset(x, y, c);
            }
            continue;
          }
        }
        if (dx > 0 && dx <= 2 * H) {
          const v = dx - H;
          const z = (cy - H + dx * 0.5) - y;
          if (z >= 0 && z <= VH) {
            if (!skyClip || skyClip(-H, v, z, x, y, 1)) {
              const c = wallR(v, z, x, y);
              if (c) pset(x, y, c);
            }
            continue;
          }
        }
        const u = dy - dx * 0.5, v = dy + dx * 0.5;
        if (u >= -H && u <= H && v >= -H && v <= H) {
          const c = top(u, v, x, y);
          if (c) pset(x, y, c);
          continue;
        }
        if (dx >= -2 * H && dx <= 0) {
          const vv = dx + H;
          const d = y - (cy + H + dx * 0.5);
          if (vv >= -H && vv <= H && d > 0 && d <= TH) {
            const c = sideL(vv, d, x, y);
            if (c) pset(x, y, c);
            continue;
          }
        }
        if (dx > 0 && dx <= 2 * H) {
          const uu = H - dx;
          const d = y - (cy + H - dx * 0.5);
          if (uu >= -H && uu <= H && d > 0 && d <= TH) {
            const c = sideR(uu, d, x, y);
            if (c) pset(x, y, c);
            continue;
          }
        }
      }
    }
  }
  function flushOutline(outCol) {
    for (let y = 0; y < S; y++) {
      const r = y * S;
      for (let x = 0; x < S; x++) {
        const i = r + x;
        const c = col[i];
        if (c) { data[i] = c; continue; }
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) ||
            (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) {
          data[i] = outCol;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function flushRaw() {
    data.set(col);
    ctx.putImageData(img, 0, 0);
  }
  function rrectIn(u, z, u0, z0, u1, z1, r) {
    if (u < u0 || u > u1 || z < z0 || z > z1) return false;
    const dx = u < u0 + r ? u0 + r - u : u > u1 - r ? u - (u1 - r) : 0;
    const dy = z < z0 + r ? z0 + r - z : z > z1 - r ? z - (z1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.25;
  }
  function drawIsoWallFrame(cx, cy, W, HZ, D, opts) {
    const { inOuter, inOpen, outerCol, topCol, sideCol, revealTop, revealSide, paneFn, postFn } = opts;
    const minX = Math.floor(cx - W - 2), maxX = Math.ceil(cx + W + D + 2);
    const minY = Math.floor(cy - W * 0.5 - HZ - D * 0.5 - 2), maxY = Math.ceil(cy + W * 0.5 + HZ + 2);
    for (let d = D; d >= 1; d--) {
      for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
          const u = x - cx - d;
          const z = cy + u * 0.5 - d * 0.5 - y;
          if (!inOuter(u, z)) continue;
          const isSide = !inOuter(u + 1, z);
          const isTop = !inOuter(u, z + 1);
          if (isTop) pset(x, y, topCol(u, z, d));
          else if (isSide) pset(x, y, sideCol(u, z, d));
          else pset(x, y, d === D ? sideCol(u, z, d) : topCol(u, z, d));
        }
      }
    }
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const u = x - cx;
        const z = cy + u * 0.5 - y;
        if (!inOuter(u, z) || inOpen(u, z)) continue;
        pset(x, y, outerCol(u, z, x, y));
      }
    }
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const u = x - cx;
        const z = cy + u * 0.5 - y;
        if (!inOpen(u, z)) continue;
        let revealHit = 0;
        for (let d = 1; d <= D - 2; d++) {
          if (!inOpen(u - d, z)) { revealHit = revealSide(u - d, z, d); break; }
          if (!inOpen(u, z - d * 0.9)) { revealHit = revealTop(u, z, d); break; }
        }
        if (revealHit) pset(x, y, revealHit);
        else {
          const c = paneFn(u, z, x, y);
          if (c) pset(x, y, c);
        }
      }
    }
    if (postFn) postFn();
  }


  const C = [
    0,
    hex('#211424'), hex('#4f1f3d'), hex('#9c3240'), hex('#d95d39'),
    hex('#f79f40'), hex('#ffd978'), hex('#6e342b'), hex('#ad5632'),
    hex('#db863d'), hex('#f7be5e'), hex('#1e4d6e'), hex('#2e7fa3'),
    hex('#69b8cc'), hex('#f79d6a'), hex('#1f1520'), hex('#3a2a28')
  ];
  const CX = 40, CY = 50, H = 15, TH = 8, VH = 24;
  function palm(u, v, h, dir, sway) {
    for (let i = 0; i <= h; i++) {
      const k = i / h;
      const tu = u + dir * Math.sin(k * 1.3) * 2.4 + sway * k;
      const tv = v + dir * Math.cos(k * 1.0) * 0.9;
      isoDot(CX, CY, tu, tv, i, C[15]);
      isoDot(CX, CY, tu + 0.65, tv, i, i % 3 === 0 ? C[16] : C[15]);
    }
    const [cx, cy] = isoXY(CX, CY, u + dir * Math.sin(1.3) * 2.4 + sway, v + dir * Math.cos(1.0) * 0.9, h);
    const angs = [-2.75, -2.15, -1.5, -0.8, -0.15, 0.5, 1.05];
    for (let a = 0; a < angs.length; a++) {
      const ang = angs[a] + Math.sin(sway * 0.6 + a) * 0.08;
      const len = a === 2 ? 7 : 10;
      for (let s = 1; s <= len; s++) {
        const fx = cx + Math.cos(ang) * s;
        const fy = cy + Math.sin(ang) * s * 0.55 + s * s * 0.055;
        pset(fx, fy, C[15]);
        if (s > 1 && s < len) pset(fx, fy + 1, C[15]);
        if (s > 3 && s < len - 2 && a % 2 === 0) pset(fx, fy + 2, C[15]);
      }
    }
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N, ph = t * TAU / N;
    col.fill(0); data.fill(0);
    const sky = (x, y, z, shade) => {
      let c = dither(x, y, 1 - z / VH, shade ? [C[2], C[3], C[4], C[5]] : [C[2], C[3], C[4], C[5], C[6]]);
      if (Math.hypot(x - 42, z - 8) <= 5.5) c = C[6];
      return c;
    };
    drawCorner(CX, CY, H, TH, VH, 2, {
      rimTop: C[10], rimL: C[9], rimR: C[7], slabRimL: C[8], slabRimR: C[7],
      wallL: (u, z, x, y) => sky(x, y, z, 0),
      wallR: (v, z, x, y) => sky(x, y, z, 1),
      top: (u, v) => {
        const d = Math.hypot((u - 1.5) / 8.8, (v - 0.5) / 7.5);
        if (d <= 1) {
          let c = d < 0.72 ? C[12] : C[11];
          const rip = Math.sin((u + v) * 1.1 + ph * 2 + (v - u) * 0.2);
          if (Math.abs(v - u - 2) < 3.5 && rip > 0.15) c = C[14];
          else if (rip > 0.65) c = C[13];
          return c;
        }
        if (d < 1.12) return C[7];
        const dune = Math.sin(u * 0.28 + 0.5) * 0.5 + Math.cos(v * 0.3) * 0.5;
        return dune > 0.35 ? C[10] : dune > -0.2 ? C[9] : C[8];
      },
      sideL: (v, d) => d < 2 ? C[10] : d < 5 ? C[9] : C[8],
      sideR: (u, d) => d < 2 ? C[8] : d < 5 ? C[7] : C[1]
    });
    // Smooth golden sand dunes along back edge
    isoTerrain(CX, CY, -14.5, 10, -14.5, -5.5, (u, v) => {
      return Math.max(0, 4.4 - Math.hypot((u + 5) * 0.32, (v + 12) * 0.58));
    }, (u, v, z, h, hu, hv) => z >= h - 0.9 ? C[10] : hv > 0 ? C[8] : C[9], 0.5);
    const sway = Math.sin(ph) * 1.3;
    palm(-6, -8, 17, -1, sway);
    palm(6, -6, 15, 1, sway * 0.8);
    flushOutline(C[1]);
    return canvas;
  };

})();
return desert_oasis_dusk_iso;
},
function(){
const snowy_plain_twilight_iso = (() => {
  // 青い夕暮れの雪原 (iso) 12fps・48コマ
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(S * S);

  const B4 = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  function hex(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, f) {
    const k = Math.max(0, Math.min(1, f));
    const ar = a & 255, ag = (a >>> 8) & 255, ab = (a >>> 16) & 255;
    const br = b & 255, bg = (b >>> 8) & 255, bb = (b >>> 16) & 255;
    return (0xff000000 |
      Math.round(ar + (br - ar) * k) |
      (Math.round(ag + (bg - ag) * k) << 8) |
      (Math.round(ab + (bb - ab) * k) << 16)) >>> 0;
  }
  function h2(x, y) {
    let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function bm(x, y) { return B4[((y & 3) << 2) | (x & 3)]; }
  function dither(x, y, v, stops) {
    const m = stops.length - 1;
    const f = Math.max(0, Math.min(m, v * m));
    const i = Math.min(m - 1, f | 0);
    return (f - i) * 16 > bm(x, y) ? stops[i + 1] : stops[i];
  }
  function pset(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) col[yi * S + xi] = c;
  }
  function pget(x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    return (xi >= 0 && xi < S && yi >= 0 && yi < S) ? col[yi * S + xi] : 0;
  }
  function pline(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      pset(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err << 1;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function pell(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) pset(x, y, c);
      }
    }
  }
  function pglint(cx, cy, c, c2) {
    pset(cx, cy, c);
    if (c2) {
      pset(cx - 1, cy, c2); pset(cx + 1, cy, c2);
      pset(cx, cy - 1, c2); pset(cx, cy + 1, c2);
    }
  }
  function isoXY(cx, cy, u, v, z = 0) {
    return [cx + (v - u), cy + (u + v) * 0.5 - z];
  }
  function isoDot(cx, cy, u, v, z, c) {
    pset(cx + (v - u), cy + (u + v) * 0.5 - z, c);
  }
  function isoBox(cx, cy, u0, v0, z0, u1, v1, z1, cTop, cLeft, cRight) {
    const ux0 = Math.min(u0, u1), ux1 = Math.max(u0, u1);
    const vx0 = Math.min(v0, v1), vx1 = Math.max(v0, v1);
    const zx0 = Math.min(z0, z1), zx1 = Math.max(z0, z1);
    const [fx, fy] = [cx + (vx1 - ux1), cy + (ux1 + vx1) * 0.5];
    for (let y = Math.floor(cy + (ux0 + vx0) * 0.5 - zx1 - 1); y <= Math.ceil(fy - zx0 + 1); y++) {
      for (let x = Math.floor(cx + (vx0 - ux1) - 1); x <= Math.ceil(cx + (vx1 - ux0) + 1); x++) {
        const dx = x - cx;
        const dyt = y - (cy - zx1);
        const ut = dyt - dx * 0.5, vt = dyt + dx * 0.5;
        if (ut >= ux0 && ut <= ux1 && vt >= vx0 && vt <= vx1) {
          pset(x, y, typeof cTop === 'function' ? cTop(ut, vt, x, y) : cTop);
          continue;
        }
        const vl = dx + ux1;
        if (vl >= vx0 && vl <= vx1) {
          const zl = cy + (ux1 + vl) * 0.5 - y;
          if (zl >= zx0 && zl < zx1) {
            pset(x, y, typeof cLeft === 'function' ? cLeft(vl, zl, x, y) : cLeft);
            continue;
          }
        }
        const ur = vx1 - dx;
        if (ur >= ux0 && ur <= ux1) {
          const zr = cy + (ur + vx1) * 0.5 - y;
          if (zr >= zx0 && zr < zx1) {
            pset(x, y, typeof cRight === 'function' ? cRight(ur, zr, x, y) : cRight);
          }
        }
      }
    }
  }
  function isoTerrain(cx, cy, u0, u1, v0, v1, hFn, colFn, step = 0.5) {
    // Solid pinhole-free back-to-front column heightfield renderer in 2:1 iso
    for (let u = u0; u <= u1; u += step) {
      for (let v = v0; v <= v1; v += step) {
        const h = hFn(u, v);
        if (h <= 0.05) continue;
        const px = Math.round(cx + (v - u));
        const pyTop = Math.round(cy + (u + v) * 0.5 - h);
        const pyBot = Math.round(cy + (u + v) * 0.5);
        const hu = hFn(u + 0.8, v) - hFn(u - 0.8, v);
        const hv = hFn(u, v + 0.8) - hFn(u, v - 0.8);
        for (let py = pyTop; py <= pyBot; py++) {
          const z = pyBot - py;
          const c = colFn(u, v, z, h, hu, hv, px, py);
          if (c) pset(px, py, c);
        }
      }
    }
  }
  function isoConifer(cx, cy, u, v, h, cHi, cMid, cDark, cTrunk) {
    // Pointed conical layered pine/cedar tree in true 2:1 iso
    const [bx, by] = isoXY(cx, cy, u, v, 0);
    const ti = Math.round(bx), tj = Math.round(by);
    const trH = Math.max(2, Math.round(h * 0.24));
    for (let dy = 0; dy <= trH; dy++) {
      pset(ti, tj - dy, cTrunk);
      pset(ti + 1, tj - dy, cDark);
    }
    const startZ = trH - 1;
    const crownH = h - startZ;
    for (let dz = 0; dz <= crownH; dz++) {
      const k = dz / Math.max(1, crownH);
      const tier = (dz % 4);
      const hw = Math.max(0, Math.round((1 - k) * (h * 0.34) + (tier === 0 ? 1.1 : tier === 1 ? 0.5 : 0)));
      const y = tj - startZ - dz;
      for (let dx = -hw; dx <= hw; dx++) {
        let c = dx < -hw * 0.25 ? cHi : dx <= hw * 0.3 ? cMid : cDark;
        if (dz === crownH || (tier === 0 && dx < 0)) c = cHi;
        pset(ti + dx, y, c);
      }
    }
  }
  function inCornerSky(cx, cy, H, VH, x, y) {
    const dx = x - cx;
    if (dx < -2 * H || dx > 2 * H) return false;
    const floorY = dx <= 0 ? (cy - H - dx * 0.5) : (cy - H + dx * 0.5);
    const z = floorY - y;
    return z >= 0 && z <= VH;
  }
  function drawCorner(cx, cy, H, TH, VH, rim, opts) {
    const { wallL, wallR, rimTop, rimL, rimR, top, sideL, sideR, skyClip } = opts;
    const minX = Math.floor(cx - 2 * H - rim - 1), maxX = Math.ceil(cx + 2 * H + rim + 1);
    const minY = Math.floor(cy - H - VH - rim - 2), maxY = Math.ceil(cy + H + TH + 2);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const dx = x - cx, dy = y - cy;
        if (rim > 0) {
          if (dx >= -2 * H - rim && dx < -2 * H) {
            if (y >= cy - VH - (dx + 2 * H + rim) * 0.5 && y <= cy + TH + (dx + 2 * H + rim) * 0.5) {
              pset(x, y, y < cy - VH ? rimTop : (y < cy ? rimL : (opts.slabRimL || rimL)));
              continue;
            }
          }
          if (dx >= -2 * H - rim && dx <= 0) {
            const capBot = cy - H - dx * 0.5 - VH;
            if (y >= capBot - rim && y < capBot) { pset(x, y, rimTop); continue; }
          }
          if (dx > 0 && dx <= 2 * H + rim) {
            const capBot = cy - H + dx * 0.5 - VH;
            if (y >= capBot - rim && y < capBot) { pset(x, y, rimTop); continue; }
          }
          if (dx > 2 * H && dx <= 2 * H + rim) {
            const off = dx - 2 * H;
            const topY = cy - VH - off * 0.5;
            const botY = cy + TH - off * 0.5;
            if (y >= topY && y <= botY) {
              pset(x, y, y < topY + 2 ? rimTop : (y < cy ? rimR : (opts.slabRimR || rimR)));
              continue;
            }
          }
        }
        if (dx >= -2 * H && dx <= 0) {
          const u = -H - dx;
          const z = (cy - H - dx * 0.5) - y;
          if (z >= 0 && z <= VH) {
            if (!skyClip || skyClip(u, -H, z, x, y, 0)) {
              const c = wallL(u, z, x, y);
              if (c) pset(x, y, c);
            }
            continue;
          }
        }
        if (dx > 0 && dx <= 2 * H) {
          const v = dx - H;
          const z = (cy - H + dx * 0.5) - y;
          if (z >= 0 && z <= VH) {
            if (!skyClip || skyClip(-H, v, z, x, y, 1)) {
              const c = wallR(v, z, x, y);
              if (c) pset(x, y, c);
            }
            continue;
          }
        }
        const u = dy - dx * 0.5, v = dy + dx * 0.5;
        if (u >= -H && u <= H && v >= -H && v <= H) {
          const c = top(u, v, x, y);
          if (c) pset(x, y, c);
          continue;
        }
        if (dx >= -2 * H && dx <= 0) {
          const vv = dx + H;
          const d = y - (cy + H + dx * 0.5);
          if (vv >= -H && vv <= H && d > 0 && d <= TH) {
            const c = sideL(vv, d, x, y);
            if (c) pset(x, y, c);
            continue;
          }
        }
        if (dx > 0 && dx <= 2 * H) {
          const uu = H - dx;
          const d = y - (cy + H - dx * 0.5);
          if (uu >= -H && uu <= H && d > 0 && d <= TH) {
            const c = sideR(uu, d, x, y);
            if (c) pset(x, y, c);
            continue;
          }
        }
      }
    }
  }
  function flushOutline(outCol) {
    for (let y = 0; y < S; y++) {
      const r = y * S;
      for (let x = 0; x < S; x++) {
        const i = r + x;
        const c = col[i];
        if (c) { data[i] = c; continue; }
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) ||
            (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) {
          data[i] = outCol;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function flushRaw() {
    data.set(col);
    ctx.putImageData(img, 0, 0);
  }
  function rrectIn(u, z, u0, z0, u1, z1, r) {
    if (u < u0 || u > u1 || z < z0 || z > z1) return false;
    const dx = u < u0 + r ? u0 + r - u : u > u1 - r ? u - (u1 - r) : 0;
    const dy = z < z0 + r ? z0 + r - z : z > z1 - r ? z - (z1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.25;
  }
  function drawIsoWallFrame(cx, cy, W, HZ, D, opts) {
    const { inOuter, inOpen, outerCol, topCol, sideCol, revealTop, revealSide, paneFn, postFn } = opts;
    const minX = Math.floor(cx - W - 2), maxX = Math.ceil(cx + W + D + 2);
    const minY = Math.floor(cy - W * 0.5 - HZ - D * 0.5 - 2), maxY = Math.ceil(cy + W * 0.5 + HZ + 2);
    for (let d = D; d >= 1; d--) {
      for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
          const u = x - cx - d;
          const z = cy + u * 0.5 - d * 0.5 - y;
          if (!inOuter(u, z)) continue;
          const isSide = !inOuter(u + 1, z);
          const isTop = !inOuter(u, z + 1);
          if (isTop) pset(x, y, topCol(u, z, d));
          else if (isSide) pset(x, y, sideCol(u, z, d));
          else pset(x, y, d === D ? sideCol(u, z, d) : topCol(u, z, d));
        }
      }
    }
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const u = x - cx;
        const z = cy + u * 0.5 - y;
        if (!inOuter(u, z) || inOpen(u, z)) continue;
        pset(x, y, outerCol(u, z, x, y));
      }
    }
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const u = x - cx;
        const z = cy + u * 0.5 - y;
        if (!inOpen(u, z)) continue;
        let revealHit = 0;
        for (let d = 1; d <= D - 2; d++) {
          if (!inOpen(u - d, z)) { revealHit = revealSide(u - d, z, d); break; }
          if (!inOpen(u, z - d * 0.9)) { revealHit = revealTop(u, z, d); break; }
        }
        if (revealHit) pset(x, y, revealHit);
        else {
          const c = paneFn(u, z, x, y);
          if (c) pset(x, y, c);
        }
      }
    }
    if (postFn) postFn();
  }


  const C = [
    0,
    hex('#1d2138'), hex('#28386b'), hex('#4d5a99'), hex('#8d7cb5'),
    hex('#d99eb8'), hex('#f7cdd1'), hex('#6d82b5'), hex('#8ea6d4'),
    hex('#b6cce8'), hex('#dbe8f7'), hex('#f7fbff'), hex('#ffffff')
  ];
  const CX = 40, CY = 50, H = 15, TH = 8, VH = 24;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    col.fill(0); data.fill(0);
    const sky = (x, y, z, shade) => dither(x, y, 1 - z / VH, shade ? [C[2], C[3], C[4], C[5]] : [C[2], C[3], C[4], C[5], C[6]]);
    drawCorner(CX, CY, H, TH, VH, 2, {
      rimTop: C[10], rimL: C[9], rimR: C[7], slabRimL: C[8], slabRimR: C[7],
      wallL: (u, z, x, y) => sky(x, y, z, 0),
      wallR: (v, z, x, y) => sky(x, y, z, 1),
      top: (u, v, x, y) => {
        const drift = Math.sin(u * 0.28 + v * 0.14) * 0.35;
        const f = Math.max(0, Math.min(1, (u + v + 2 * H) / (4 * H) * 0.72 + drift));
        let c = dither(x, y, f, [C[11], C[10], C[9], C[8]]);
        const sp = h2(x, y);
        if (sp > 0.93 && (((t >> 2) + x * 3 + y) % 7 === 0)) c = C[12];
        return c;
      },
      sideL: (v, d) => d < 2 ? C[11] : d < 5 ? C[9] : C[8],
      sideR: (u, d) => d < 2 ? C[9] : d < 5 ? C[8] : C[7]
    });
    // Soft sculpted snow drifts with crisp lit crests & blue-lavender leeward shadows
    isoTerrain(CX, CY, -14.5, 13.5, -14.5, 13.5, (u, v) => {
      const d1 = 4.4 * Math.exp(-Math.pow((u + 7.5 + Math.sin(v * 0.18) * 2.5) / 5.5, 2));
      const d2 = 3.0 * Math.exp(-Math.pow((u - 4 + Math.cos(v * 0.2) * 2) / 5.0, 2)) * (v < 4 ? 1 : 0.4);
      const d3 = Math.max(0, 4.0 - Math.hypot((u + 11) * 0.45, (v - 4) * 0.42));
      return Math.max(d1, d2, d3);
    }, (u, v, z, h, hu, hv) => {
      if (z >= h - 0.9) return h > 2.5 ? C[11] : C[10];
      return hu > hv ? C[10] : C[8];
    }, 0.5);
    // Fine diagonal powder snow blowing left-down
    for (let i = 0; i < 30; i++) {
      const sp = 1 + (i % 2);
      const sx = 12 + (Math.floor(h2(i, 3) * 56) - Math.floor(t * sp * 1.15) + 560) % 56;
      const sy = 14 + (Math.floor(h2(i, 11) * 48) + Math.floor(t * 1.0)) % 48;
      if (pget(sx, sy)) pset(sx, sy, i % 3 === 0 ? C[12] : C[11]);
    }
    flushOutline(C[1]);
    return canvas;
  };

})();
return snowy_plain_twilight_iso;
},
function(){
const desert_starry_dunes_iso = (() => {
  // 星空と砂丘の夜 (iso) 12fps・48コマ
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(S * S);

  const B4 = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  function hex(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, f) {
    const k = Math.max(0, Math.min(1, f));
    const ar = a & 255, ag = (a >>> 8) & 255, ab = (a >>> 16) & 255;
    const br = b & 255, bg = (b >>> 8) & 255, bb = (b >>> 16) & 255;
    return (0xff000000 |
      Math.round(ar + (br - ar) * k) |
      (Math.round(ag + (bg - ag) * k) << 8) |
      (Math.round(ab + (bb - ab) * k) << 16)) >>> 0;
  }
  function h2(x, y) {
    let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function bm(x, y) { return B4[((y & 3) << 2) | (x & 3)]; }
  function dither(x, y, v, stops) {
    const m = stops.length - 1;
    const f = Math.max(0, Math.min(m, v * m));
    const i = Math.min(m - 1, f | 0);
    return (f - i) * 16 > bm(x, y) ? stops[i + 1] : stops[i];
  }
  function pset(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) col[yi * S + xi] = c;
  }
  function pget(x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    return (xi >= 0 && xi < S && yi >= 0 && yi < S) ? col[yi * S + xi] : 0;
  }
  function pline(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      pset(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err << 1;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function pell(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) pset(x, y, c);
      }
    }
  }
  function pglint(cx, cy, c, c2) {
    pset(cx, cy, c);
    if (c2) {
      pset(cx - 1, cy, c2); pset(cx + 1, cy, c2);
      pset(cx, cy - 1, c2); pset(cx, cy + 1, c2);
    }
  }
  function isoXY(cx, cy, u, v, z = 0) {
    return [cx + (v - u), cy + (u + v) * 0.5 - z];
  }
  function isoDot(cx, cy, u, v, z, c) {
    pset(cx + (v - u), cy + (u + v) * 0.5 - z, c);
  }
  function isoBox(cx, cy, u0, v0, z0, u1, v1, z1, cTop, cLeft, cRight) {
    const ux0 = Math.min(u0, u1), ux1 = Math.max(u0, u1);
    const vx0 = Math.min(v0, v1), vx1 = Math.max(v0, v1);
    const zx0 = Math.min(z0, z1), zx1 = Math.max(z0, z1);
    const [fx, fy] = [cx + (vx1 - ux1), cy + (ux1 + vx1) * 0.5];
    for (let y = Math.floor(cy + (ux0 + vx0) * 0.5 - zx1 - 1); y <= Math.ceil(fy - zx0 + 1); y++) {
      for (let x = Math.floor(cx + (vx0 - ux1) - 1); x <= Math.ceil(cx + (vx1 - ux0) + 1); x++) {
        const dx = x - cx;
        const dyt = y - (cy - zx1);
        const ut = dyt - dx * 0.5, vt = dyt + dx * 0.5;
        if (ut >= ux0 && ut <= ux1 && vt >= vx0 && vt <= vx1) {
          pset(x, y, typeof cTop === 'function' ? cTop(ut, vt, x, y) : cTop);
          continue;
        }
        const vl = dx + ux1;
        if (vl >= vx0 && vl <= vx1) {
          const zl = cy + (ux1 + vl) * 0.5 - y;
          if (zl >= zx0 && zl < zx1) {
            pset(x, y, typeof cLeft === 'function' ? cLeft(vl, zl, x, y) : cLeft);
            continue;
          }
        }
        const ur = vx1 - dx;
        if (ur >= ux0 && ur <= ux1) {
          const zr = cy + (ur + vx1) * 0.5 - y;
          if (zr >= zx0 && zr < zx1) {
            pset(x, y, typeof cRight === 'function' ? cRight(ur, zr, x, y) : cRight);
          }
        }
      }
    }
  }
  function isoTerrain(cx, cy, u0, u1, v0, v1, hFn, colFn, step = 0.5) {
    // Solid pinhole-free back-to-front column heightfield renderer in 2:1 iso
    for (let u = u0; u <= u1; u += step) {
      for (let v = v0; v <= v1; v += step) {
        const h = hFn(u, v);
        if (h <= 0.05) continue;
        const px = Math.round(cx + (v - u));
        const pyTop = Math.round(cy + (u + v) * 0.5 - h);
        const pyBot = Math.round(cy + (u + v) * 0.5);
        const hu = hFn(u + 0.8, v) - hFn(u - 0.8, v);
        const hv = hFn(u, v + 0.8) - hFn(u, v - 0.8);
        for (let py = pyTop; py <= pyBot; py++) {
          const z = pyBot - py;
          const c = colFn(u, v, z, h, hu, hv, px, py);
          if (c) pset(px, py, c);
        }
      }
    }
  }
  function isoConifer(cx, cy, u, v, h, cHi, cMid, cDark, cTrunk) {
    // Pointed conical layered pine/cedar tree in true 2:1 iso
    const [bx, by] = isoXY(cx, cy, u, v, 0);
    const ti = Math.round(bx), tj = Math.round(by);
    const trH = Math.max(2, Math.round(h * 0.24));
    for (let dy = 0; dy <= trH; dy++) {
      pset(ti, tj - dy, cTrunk);
      pset(ti + 1, tj - dy, cDark);
    }
    const startZ = trH - 1;
    const crownH = h - startZ;
    for (let dz = 0; dz <= crownH; dz++) {
      const k = dz / Math.max(1, crownH);
      const tier = (dz % 4);
      const hw = Math.max(0, Math.round((1 - k) * (h * 0.34) + (tier === 0 ? 1.1 : tier === 1 ? 0.5 : 0)));
      const y = tj - startZ - dz;
      for (let dx = -hw; dx <= hw; dx++) {
        let c = dx < -hw * 0.25 ? cHi : dx <= hw * 0.3 ? cMid : cDark;
        if (dz === crownH || (tier === 0 && dx < 0)) c = cHi;
        pset(ti + dx, y, c);
      }
    }
  }
  function inCornerSky(cx, cy, H, VH, x, y) {
    const dx = x - cx;
    if (dx < -2 * H || dx > 2 * H) return false;
    const floorY = dx <= 0 ? (cy - H - dx * 0.5) : (cy - H + dx * 0.5);
    const z = floorY - y;
    return z >= 0 && z <= VH;
  }
  function drawCorner(cx, cy, H, TH, VH, rim, opts) {
    const { wallL, wallR, rimTop, rimL, rimR, top, sideL, sideR, skyClip } = opts;
    const minX = Math.floor(cx - 2 * H - rim - 1), maxX = Math.ceil(cx + 2 * H + rim + 1);
    const minY = Math.floor(cy - H - VH - rim - 2), maxY = Math.ceil(cy + H + TH + 2);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const dx = x - cx, dy = y - cy;
        if (rim > 0) {
          if (dx >= -2 * H - rim && dx < -2 * H) {
            if (y >= cy - VH - (dx + 2 * H + rim) * 0.5 && y <= cy + TH + (dx + 2 * H + rim) * 0.5) {
              pset(x, y, y < cy - VH ? rimTop : (y < cy ? rimL : (opts.slabRimL || rimL)));
              continue;
            }
          }
          if (dx >= -2 * H - rim && dx <= 0) {
            const capBot = cy - H - dx * 0.5 - VH;
            if (y >= capBot - rim && y < capBot) { pset(x, y, rimTop); continue; }
          }
          if (dx > 0 && dx <= 2 * H + rim) {
            const capBot = cy - H + dx * 0.5 - VH;
            if (y >= capBot - rim && y < capBot) { pset(x, y, rimTop); continue; }
          }
          if (dx > 2 * H && dx <= 2 * H + rim) {
            const off = dx - 2 * H;
            const topY = cy - VH - off * 0.5;
            const botY = cy + TH - off * 0.5;
            if (y >= topY && y <= botY) {
              pset(x, y, y < topY + 2 ? rimTop : (y < cy ? rimR : (opts.slabRimR || rimR)));
              continue;
            }
          }
        }
        if (dx >= -2 * H && dx <= 0) {
          const u = -H - dx;
          const z = (cy - H - dx * 0.5) - y;
          if (z >= 0 && z <= VH) {
            if (!skyClip || skyClip(u, -H, z, x, y, 0)) {
              const c = wallL(u, z, x, y);
              if (c) pset(x, y, c);
            }
            continue;
          }
        }
        if (dx > 0 && dx <= 2 * H) {
          const v = dx - H;
          const z = (cy - H + dx * 0.5) - y;
          if (z >= 0 && z <= VH) {
            if (!skyClip || skyClip(-H, v, z, x, y, 1)) {
              const c = wallR(v, z, x, y);
              if (c) pset(x, y, c);
            }
            continue;
          }
        }
        const u = dy - dx * 0.5, v = dy + dx * 0.5;
        if (u >= -H && u <= H && v >= -H && v <= H) {
          const c = top(u, v, x, y);
          if (c) pset(x, y, c);
          continue;
        }
        if (dx >= -2 * H && dx <= 0) {
          const vv = dx + H;
          const d = y - (cy + H + dx * 0.5);
          if (vv >= -H && vv <= H && d > 0 && d <= TH) {
            const c = sideL(vv, d, x, y);
            if (c) pset(x, y, c);
            continue;
          }
        }
        if (dx > 0 && dx <= 2 * H) {
          const uu = H - dx;
          const d = y - (cy + H - dx * 0.5);
          if (uu >= -H && uu <= H && d > 0 && d <= TH) {
            const c = sideR(uu, d, x, y);
            if (c) pset(x, y, c);
            continue;
          }
        }
      }
    }
  }
  function flushOutline(outCol) {
    for (let y = 0; y < S; y++) {
      const r = y * S;
      for (let x = 0; x < S; x++) {
        const i = r + x;
        const c = col[i];
        if (c) { data[i] = c; continue; }
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) ||
            (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) {
          data[i] = outCol;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function flushRaw() {
    data.set(col);
    ctx.putImageData(img, 0, 0);
  }
  function rrectIn(u, z, u0, z0, u1, z1, r) {
    if (u < u0 || u > u1 || z < z0 || z > z1) return false;
    const dx = u < u0 + r ? u0 + r - u : u > u1 - r ? u - (u1 - r) : 0;
    const dy = z < z0 + r ? z0 + r - z : z > z1 - r ? z - (z1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.25;
  }
  function drawIsoWallFrame(cx, cy, W, HZ, D, opts) {
    const { inOuter, inOpen, outerCol, topCol, sideCol, revealTop, revealSide, paneFn, postFn } = opts;
    const minX = Math.floor(cx - W - 2), maxX = Math.ceil(cx + W + D + 2);
    const minY = Math.floor(cy - W * 0.5 - HZ - D * 0.5 - 2), maxY = Math.ceil(cy + W * 0.5 + HZ + 2);
    for (let d = D; d >= 1; d--) {
      for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
          const u = x - cx - d;
          const z = cy + u * 0.5 - d * 0.5 - y;
          if (!inOuter(u, z)) continue;
          const isSide = !inOuter(u + 1, z);
          const isTop = !inOuter(u, z + 1);
          if (isTop) pset(x, y, topCol(u, z, d));
          else if (isSide) pset(x, y, sideCol(u, z, d));
          else pset(x, y, d === D ? sideCol(u, z, d) : topCol(u, z, d));
        }
      }
    }
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const u = x - cx;
        const z = cy + u * 0.5 - y;
        if (!inOuter(u, z) || inOpen(u, z)) continue;
        pset(x, y, outerCol(u, z, x, y));
      }
    }
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const u = x - cx;
        const z = cy + u * 0.5 - y;
        if (!inOpen(u, z)) continue;
        let revealHit = 0;
        for (let d = 1; d <= D - 2; d++) {
          if (!inOpen(u - d, z)) { revealHit = revealSide(u - d, z, d); break; }
          if (!inOpen(u, z - d * 0.9)) { revealHit = revealTop(u, z, d); break; }
        }
        if (revealHit) pset(x, y, revealHit);
        else {
          const c = paneFn(u, z, x, y);
          if (c) pset(x, y, c);
        }
      }
    }
    if (postFn) postFn();
  }


  const C = [
    0,
    hex('#0e1021'), hex('#0d1533'), hex('#182854'), hex('#283e75'),
    hex('#dce7ff'), hex('#8da6db'), hex('#171c36'), hex('#29355c'),
    hex('#4f628f'), hex('#a8bde0'), hex('#eef4ff')
  ];
  const CX = 40, CY = 50, H = 15, TH = 8, VH = 24;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    col.fill(0); data.fill(0);
    const sky = (x, y, z) => {
      let c = dither(x, y, 1 - z / VH, [C[2], C[3], C[4]]);
      const h = h2(x, y);
      if (h > 0.962 && z > 4) c = (((t >> 2) + Math.floor(h * 100)) % 6 < 3) ? C[5] : C[6];
      return c;
    };
    drawCorner(CX, CY, H, TH, VH, 2, {
      rimTop: C[9], rimL: C[8], rimR: C[7], slabRimL: C[8], slabRimR: C[7],
      wallL: (u, z, x, y) => sky(x, y, z),
      wallR: (v, z, x, y) => sky(x, y, z),
      top: () => C[7],
      sideL: (v, d) => d < 2 ? C[9] : d < 5 ? C[8] : C[7],
      sideR: (u, d) => d < 2 ? C[8] : C[7]
    });
    isoTerrain(CX, CY, -14.5, 14.5, -14.5, 14.5, (u, v) => {
      const c1 = -6 + Math.sin(v * 0.2) * 3.2;
      const c2 = 5.5 + Math.cos(v * 0.22) * 2.8;
      const d1 = 6.8 * Math.exp(-Math.pow((u - c1) / 5.4, 2));
      const d2 = 5.4 * Math.exp(-Math.pow((u - c2) / 4.8, 2));
      return Math.max(0.8, d1, d2);
    }, (u, v, z, h, hu, hv) => {
      const crest = Math.abs(hu) < 0.14 && h > 4.2;
      if (crest && z >= h - 1.0) return C[10];
      if (z >= h - 0.9) return hu > 0 ? C[9] : C[8];
      return hu > 0.06 ? C[8] : C[7];
    }, 0.5);
    for (let y = 16; y <= 28; y++) {
      for (let x = 20; x <= 32; x++) {
        if (Math.hypot(x - 25, y - 22) <= 4.6 && Math.hypot(x - 27.4, y - 20.9) > 4.2) pset(x, y, C[5]);
      }
    }
    if (((t >> 2) % 6) < 2) pglint(54, 21, C[5], C[6]);
    for (let i = 0; i < 2; i++) {
      const base = (t * 2 + i * 24) % 48;
      if (base < 28) {
        const [wx0, wy0] = isoXY(CX, CY, i === 0 ? -6 : 5.5, i === 0 ? -3 : 4, i === 0 ? 7.2 : 6.0);
        const wx = wx0 + Math.floor(base * 0.38);
        const wy = wy0 - Math.floor(Math.sin(base * 0.25) * 1.8 + 1);
        pset(wx, wy, C[11]);
        if (base < 20) pset(wx + 2, wy - 1, C[10]);
      }
    }
    flushOutline(C[1]);
    return canvas;
  };

})();
return desert_starry_dunes_iso;
},
function(){
const campfire_night_vista_iso = (() => {
  // 焚き火と夜営の星空 (iso) 12fps・48コマ
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(S * S);

  const B4 = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  function hex(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, f) {
    const k = Math.max(0, Math.min(1, f));
    const ar = a & 255, ag = (a >>> 8) & 255, ab = (a >>> 16) & 255;
    const br = b & 255, bg = (b >>> 8) & 255, bb = (b >>> 16) & 255;
    return (0xff000000 |
      Math.round(ar + (br - ar) * k) |
      (Math.round(ag + (bg - ag) * k) << 8) |
      (Math.round(ab + (bb - ab) * k) << 16)) >>> 0;
  }
  function h2(x, y) {
    let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function bm(x, y) { return B4[((y & 3) << 2) | (x & 3)]; }
  function dither(x, y, v, stops) {
    const m = stops.length - 1;
    const f = Math.max(0, Math.min(m, v * m));
    const i = Math.min(m - 1, f | 0);
    return (f - i) * 16 > bm(x, y) ? stops[i + 1] : stops[i];
  }
  function pset(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) col[yi * S + xi] = c;
  }
  function pget(x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    return (xi >= 0 && xi < S && yi >= 0 && yi < S) ? col[yi * S + xi] : 0;
  }
  function pline(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      pset(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err << 1;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function pell(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) pset(x, y, c);
      }
    }
  }
  function pglint(cx, cy, c, c2) {
    pset(cx, cy, c);
    if (c2) {
      pset(cx - 1, cy, c2); pset(cx + 1, cy, c2);
      pset(cx, cy - 1, c2); pset(cx, cy + 1, c2);
    }
  }
  function isoXY(cx, cy, u, v, z = 0) {
    return [cx + (v - u), cy + (u + v) * 0.5 - z];
  }
  function isoDot(cx, cy, u, v, z, c) {
    pset(cx + (v - u), cy + (u + v) * 0.5 - z, c);
  }
  function isoBox(cx, cy, u0, v0, z0, u1, v1, z1, cTop, cLeft, cRight) {
    const ux0 = Math.min(u0, u1), ux1 = Math.max(u0, u1);
    const vx0 = Math.min(v0, v1), vx1 = Math.max(v0, v1);
    const zx0 = Math.min(z0, z1), zx1 = Math.max(z0, z1);
    const [fx, fy] = [cx + (vx1 - ux1), cy + (ux1 + vx1) * 0.5];
    for (let y = Math.floor(cy + (ux0 + vx0) * 0.5 - zx1 - 1); y <= Math.ceil(fy - zx0 + 1); y++) {
      for (let x = Math.floor(cx + (vx0 - ux1) - 1); x <= Math.ceil(cx + (vx1 - ux0) + 1); x++) {
        const dx = x - cx;
        const dyt = y - (cy - zx1);
        const ut = dyt - dx * 0.5, vt = dyt + dx * 0.5;
        if (ut >= ux0 && ut <= ux1 && vt >= vx0 && vt <= vx1) {
          pset(x, y, typeof cTop === 'function' ? cTop(ut, vt, x, y) : cTop);
          continue;
        }
        const vl = dx + ux1;
        if (vl >= vx0 && vl <= vx1) {
          const zl = cy + (ux1 + vl) * 0.5 - y;
          if (zl >= zx0 && zl < zx1) {
            pset(x, y, typeof cLeft === 'function' ? cLeft(vl, zl, x, y) : cLeft);
            continue;
          }
        }
        const ur = vx1 - dx;
        if (ur >= ux0 && ur <= ux1) {
          const zr = cy + (ur + vx1) * 0.5 - y;
          if (zr >= zx0 && zr < zx1) {
            pset(x, y, typeof cRight === 'function' ? cRight(ur, zr, x, y) : cRight);
          }
        }
      }
    }
  }
  function isoTerrain(cx, cy, u0, u1, v0, v1, hFn, colFn, step = 0.5) {
    // Solid pinhole-free back-to-front column heightfield renderer in 2:1 iso
    for (let u = u0; u <= u1; u += step) {
      for (let v = v0; v <= v1; v += step) {
        const h = hFn(u, v);
        if (h <= 0.05) continue;
        const px = Math.round(cx + (v - u));
        const pyTop = Math.round(cy + (u + v) * 0.5 - h);
        const pyBot = Math.round(cy + (u + v) * 0.5);
        const hu = hFn(u + 0.8, v) - hFn(u - 0.8, v);
        const hv = hFn(u, v + 0.8) - hFn(u, v - 0.8);
        for (let py = pyTop; py <= pyBot; py++) {
          const z = pyBot - py;
          const c = colFn(u, v, z, h, hu, hv, px, py);
          if (c) pset(px, py, c);
        }
      }
    }
  }
  function isoConifer(cx, cy, u, v, h, cHi, cMid, cDark, cTrunk) {
    // Pointed conical layered pine/cedar tree in true 2:1 iso
    const [bx, by] = isoXY(cx, cy, u, v, 0);
    const ti = Math.round(bx), tj = Math.round(by);
    const trH = Math.max(2, Math.round(h * 0.24));
    for (let dy = 0; dy <= trH; dy++) {
      pset(ti, tj - dy, cTrunk);
      pset(ti + 1, tj - dy, cDark);
    }
    const startZ = trH - 1;
    const crownH = h - startZ;
    for (let dz = 0; dz <= crownH; dz++) {
      const k = dz / Math.max(1, crownH);
      const tier = (dz % 4);
      const hw = Math.max(0, Math.round((1 - k) * (h * 0.34) + (tier === 0 ? 1.1 : tier === 1 ? 0.5 : 0)));
      const y = tj - startZ - dz;
      for (let dx = -hw; dx <= hw; dx++) {
        let c = dx < -hw * 0.25 ? cHi : dx <= hw * 0.3 ? cMid : cDark;
        if (dz === crownH || (tier === 0 && dx < 0)) c = cHi;
        pset(ti + dx, y, c);
      }
    }
  }
  function inCornerSky(cx, cy, H, VH, x, y) {
    const dx = x - cx;
    if (dx < -2 * H || dx > 2 * H) return false;
    const floorY = dx <= 0 ? (cy - H - dx * 0.5) : (cy - H + dx * 0.5);
    const z = floorY - y;
    return z >= 0 && z <= VH;
  }
  function drawCorner(cx, cy, H, TH, VH, rim, opts) {
    const { wallL, wallR, rimTop, rimL, rimR, top, sideL, sideR, skyClip } = opts;
    const minX = Math.floor(cx - 2 * H - rim - 1), maxX = Math.ceil(cx + 2 * H + rim + 1);
    const minY = Math.floor(cy - H - VH - rim - 2), maxY = Math.ceil(cy + H + TH + 2);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const dx = x - cx, dy = y - cy;
        if (rim > 0) {
          if (dx >= -2 * H - rim && dx < -2 * H) {
            if (y >= cy - VH - (dx + 2 * H + rim) * 0.5 && y <= cy + TH + (dx + 2 * H + rim) * 0.5) {
              pset(x, y, y < cy - VH ? rimTop : (y < cy ? rimL : (opts.slabRimL || rimL)));
              continue;
            }
          }
          if (dx >= -2 * H - rim && dx <= 0) {
            const capBot = cy - H - dx * 0.5 - VH;
            if (y >= capBot - rim && y < capBot) { pset(x, y, rimTop); continue; }
          }
          if (dx > 0 && dx <= 2 * H + rim) {
            const capBot = cy - H + dx * 0.5 - VH;
            if (y >= capBot - rim && y < capBot) { pset(x, y, rimTop); continue; }
          }
          if (dx > 2 * H && dx <= 2 * H + rim) {
            const off = dx - 2 * H;
            const topY = cy - VH - off * 0.5;
            const botY = cy + TH - off * 0.5;
            if (y >= topY && y <= botY) {
              pset(x, y, y < topY + 2 ? rimTop : (y < cy ? rimR : (opts.slabRimR || rimR)));
              continue;
            }
          }
        }
        if (dx >= -2 * H && dx <= 0) {
          const u = -H - dx;
          const z = (cy - H - dx * 0.5) - y;
          if (z >= 0 && z <= VH) {
            if (!skyClip || skyClip(u, -H, z, x, y, 0)) {
              const c = wallL(u, z, x, y);
              if (c) pset(x, y, c);
            }
            continue;
          }
        }
        if (dx > 0 && dx <= 2 * H) {
          const v = dx - H;
          const z = (cy - H + dx * 0.5) - y;
          if (z >= 0 && z <= VH) {
            if (!skyClip || skyClip(-H, v, z, x, y, 1)) {
              const c = wallR(v, z, x, y);
              if (c) pset(x, y, c);
            }
            continue;
          }
        }
        const u = dy - dx * 0.5, v = dy + dx * 0.5;
        if (u >= -H && u <= H && v >= -H && v <= H) {
          const c = top(u, v, x, y);
          if (c) pset(x, y, c);
          continue;
        }
        if (dx >= -2 * H && dx <= 0) {
          const vv = dx + H;
          const d = y - (cy + H + dx * 0.5);
          if (vv >= -H && vv <= H && d > 0 && d <= TH) {
            const c = sideL(vv, d, x, y);
            if (c) pset(x, y, c);
            continue;
          }
        }
        if (dx > 0 && dx <= 2 * H) {
          const uu = H - dx;
          const d = y - (cy + H - dx * 0.5);
          if (uu >= -H && uu <= H && d > 0 && d <= TH) {
            const c = sideR(uu, d, x, y);
            if (c) pset(x, y, c);
            continue;
          }
        }
      }
    }
  }
  function flushOutline(outCol) {
    for (let y = 0; y < S; y++) {
      const r = y * S;
      for (let x = 0; x < S; x++) {
        const i = r + x;
        const c = col[i];
        if (c) { data[i] = c; continue; }
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) ||
            (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) {
          data[i] = outCol;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function flushRaw() {
    data.set(col);
    ctx.putImageData(img, 0, 0);
  }
  function rrectIn(u, z, u0, z0, u1, z1, r) {
    if (u < u0 || u > u1 || z < z0 || z > z1) return false;
    const dx = u < u0 + r ? u0 + r - u : u > u1 - r ? u - (u1 - r) : 0;
    const dy = z < z0 + r ? z0 + r - z : z > z1 - r ? z - (z1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.25;
  }
  function drawIsoWallFrame(cx, cy, W, HZ, D, opts) {
    const { inOuter, inOpen, outerCol, topCol, sideCol, revealTop, revealSide, paneFn, postFn } = opts;
    const minX = Math.floor(cx - W - 2), maxX = Math.ceil(cx + W + D + 2);
    const minY = Math.floor(cy - W * 0.5 - HZ - D * 0.5 - 2), maxY = Math.ceil(cy + W * 0.5 + HZ + 2);
    for (let d = D; d >= 1; d--) {
      for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
          const u = x - cx - d;
          const z = cy + u * 0.5 - d * 0.5 - y;
          if (!inOuter(u, z)) continue;
          const isSide = !inOuter(u + 1, z);
          const isTop = !inOuter(u, z + 1);
          if (isTop) pset(x, y, topCol(u, z, d));
          else if (isSide) pset(x, y, sideCol(u, z, d));
          else pset(x, y, d === D ? sideCol(u, z, d) : topCol(u, z, d));
        }
      }
    }
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const u = x - cx;
        const z = cy + u * 0.5 - y;
        if (!inOuter(u, z) || inOpen(u, z)) continue;
        pset(x, y, outerCol(u, z, x, y));
      }
    }
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const u = x - cx;
        const z = cy + u * 0.5 - y;
        if (!inOpen(u, z)) continue;
        let revealHit = 0;
        for (let d = 1; d <= D - 2; d++) {
          if (!inOpen(u - d, z)) { revealHit = revealSide(u - d, z, d); break; }
          if (!inOpen(u, z - d * 0.9)) { revealHit = revealTop(u, z, d); break; }
        }
        if (revealHit) pset(x, y, revealHit);
        else {
          const c = paneFn(u, z, x, y);
          if (c) pset(x, y, c);
        }
      }
    }
    if (postFn) postFn();
  }


  const C = [
    0,
    hex('#101122'), hex('#0e1633'), hex('#1a2854'), hex('#2c4073'),
    hex('#e2ecff'), hex('#86a0d1'), hex('#122126'), hex('#1f3b32'),
    hex('#4f3224'), hex('#7d4f32'), hex('#6b3220'), hex('#c93f1f'),
    hex('#f57c24'), hex('#ffcb42'), hex('#fff8c4'), hex('#595a69')
  ];
  const CX = 40, CY = 50, H = 15, TH = 8, VH = 24;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N, ph = t * TAU / N;
    const pulse = Math.sin(ph * 3) * 0.5 + 0.5;
    col.fill(0); data.fill(0);
    const sky = (x, y, z) => {
      let c = dither(x, y, 1 - z / VH, [C[2], C[3], C[4]]);
      const h = h2(x, y);
      if (h > 0.964 && z > 6) c = (((t >> 2) + Math.floor(h * 100)) % 4 === 0) ? C[5] : C[6];
      return c;
    };
    drawCorner(CX, CY, H, TH, VH, 2, {
      rimTop: C[8], rimL: C[7], rimR: C[1], slabRimL: C[7], slabRimR: C[1],
      wallL: (u, z, x, y) => sky(x, y, z),
      wallR: (v, z, x, y) => sky(x, y, z),
      top: (u, v, x, y) => {
        const d = Math.hypot(u - 1, v - 1);
        if (d < 6 + pulse * 1.4) return C[13];
        if (d < 10 + pulse * 1.8) return C[11];
        if (d < 13 && ((x + y) & 1) === 0) return C[11];
        return ((Math.floor(u) + Math.floor(v)) & 1) === 0 ? C[8] : C[7];
      },
      sideL: (v, d) => d < 2 ? C[8] : C[7],
      sideR: (u, d) => d < 2 ? C[7] : C[1]
    });
    for (const [pu, pv, phg] of [[-12, -10, 14], [-12, -2, 12], [-3, -12, 13], [5, -12, 11], [-12, 6, 10]]) {
      isoConifer(CX, CY, pu, pv, phg, C[8], C[7], C[1], C[9]);
    }
    for (let a = 0; a < 8; a++) {
      const ang = a * TAU / 8;
      isoBox(CX, CY, 1 + Math.cos(ang) * 4.5 - 1, 1 + Math.sin(ang) * 4.5 - 1, 0,
        1 + Math.cos(ang) * 4.5 + 1, 1 + Math.sin(ang) * 4.5 + 1, 1.8, C[16], C[16], C[7]);
    }
    isoBox(CX, CY, -2, 0.2, 0, 4, 1.8, 1.8, C[10], C[9], C[11]);
    isoBox(CX, CY, 0.2, -2, 0.8, 1.8, 4, 2.4, C[10], C[9], C[11]);
    const [fx, fy] = isoXY(CX, CY, 1, 1, 2);
    const sway = Math.sin(ph * 2);
    for (let dy = 0; dy <= 14; dy++) {
      const r = 1 - dy / 14;
      const hw = Math.max(0.5, r * 4.8 + Math.sin(dy * 0.8 + ph * 3) * 0.7);
      const sx = fx + Math.round((1 - r) * sway * 1.8);
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const ad = Math.abs(dx) / hw;
        if (ad <= 1) pset(sx + dx, fy - dy, ad > 0.72 || dy > 11 ? C[12] : ad > 0.42 || dy > 8 ? C[13] : ad > 0.2 || dy > 5 ? C[14] : C[15]);
      }
    }
    for (let i = 0; i < 2; i++) {
      const life = (t + i * 24) % 48;
      if (life < 42) {
        pset(fx + Math.round(Math.sin(life * 0.35 + i * 2) * 3.0), fy - 12 - Math.floor((life / 47) * 18), life < 16 ? C[15] : C[14]);
      }
    }
    flushOutline(C[1]);
    return canvas;
  };

})();
return campfire_night_vista_iso;
},
function(){
const tent_view_sunrise_iso = (() => {
  // テント窓のご来光 (iso) 12fps・48コマ
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(S * S);

  const B4 = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  function hex(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, f) {
    const k = Math.max(0, Math.min(1, f));
    const ar = a & 255, ag = (a >>> 8) & 255, ab = (a >>> 16) & 255;
    const br = b & 255, bg = (b >>> 8) & 255, bb = (b >>> 16) & 255;
    return (0xff000000 |
      Math.round(ar + (br - ar) * k) |
      (Math.round(ag + (bg - ag) * k) << 8) |
      (Math.round(ab + (bb - ab) * k) << 16)) >>> 0;
  }
  function h2(x, y) {
    let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function bm(x, y) { return B4[((y & 3) << 2) | (x & 3)]; }
  function dither(x, y, v, stops) {
    const m = stops.length - 1;
    const f = Math.max(0, Math.min(m, v * m));
    const i = Math.min(m - 1, f | 0);
    return (f - i) * 16 > bm(x, y) ? stops[i + 1] : stops[i];
  }
  function pset(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) col[yi * S + xi] = c;
  }
  function pget(x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    return (xi >= 0 && xi < S && yi >= 0 && yi < S) ? col[yi * S + xi] : 0;
  }
  function pline(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      pset(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err << 1;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function pell(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) pset(x, y, c);
      }
    }
  }
  function pglint(cx, cy, c, c2) {
    pset(cx, cy, c);
    if (c2) {
      pset(cx - 1, cy, c2); pset(cx + 1, cy, c2);
      pset(cx, cy - 1, c2); pset(cx, cy + 1, c2);
    }
  }
  function isoXY(cx, cy, u, v, z = 0) {
    return [cx + (v - u), cy + (u + v) * 0.5 - z];
  }
  function isoDot(cx, cy, u, v, z, c) {
    pset(cx + (v - u), cy + (u + v) * 0.5 - z, c);
  }
  function isoBox(cx, cy, u0, v0, z0, u1, v1, z1, cTop, cLeft, cRight) {
    const ux0 = Math.min(u0, u1), ux1 = Math.max(u0, u1);
    const vx0 = Math.min(v0, v1), vx1 = Math.max(v0, v1);
    const zx0 = Math.min(z0, z1), zx1 = Math.max(z0, z1);
    const [fx, fy] = [cx + (vx1 - ux1), cy + (ux1 + vx1) * 0.5];
    for (let y = Math.floor(cy + (ux0 + vx0) * 0.5 - zx1 - 1); y <= Math.ceil(fy - zx0 + 1); y++) {
      for (let x = Math.floor(cx + (vx0 - ux1) - 1); x <= Math.ceil(cx + (vx1 - ux0) + 1); x++) {
        const dx = x - cx;
        const dyt = y - (cy - zx1);
        const ut = dyt - dx * 0.5, vt = dyt + dx * 0.5;
        if (ut >= ux0 && ut <= ux1 && vt >= vx0 && vt <= vx1) {
          pset(x, y, typeof cTop === 'function' ? cTop(ut, vt, x, y) : cTop);
          continue;
        }
        const vl = dx + ux1;
        if (vl >= vx0 && vl <= vx1) {
          const zl = cy + (ux1 + vl) * 0.5 - y;
          if (zl >= zx0 && zl < zx1) {
            pset(x, y, typeof cLeft === 'function' ? cLeft(vl, zl, x, y) : cLeft);
            continue;
          }
        }
        const ur = vx1 - dx;
        if (ur >= ux0 && ur <= ux1) {
          const zr = cy + (ur + vx1) * 0.5 - y;
          if (zr >= zx0 && zr < zx1) {
            pset(x, y, typeof cRight === 'function' ? cRight(ur, zr, x, y) : cRight);
          }
        }
      }
    }
  }
  function isoTerrain(cx, cy, u0, u1, v0, v1, hFn, colFn, step = 0.5) {
    // Solid pinhole-free back-to-front column heightfield renderer in 2:1 iso
    for (let u = u0; u <= u1; u += step) {
      for (let v = v0; v <= v1; v += step) {
        const h = hFn(u, v);
        if (h <= 0.05) continue;
        const px = Math.round(cx + (v - u));
        const pyTop = Math.round(cy + (u + v) * 0.5 - h);
        const pyBot = Math.round(cy + (u + v) * 0.5);
        const hu = hFn(u + 0.8, v) - hFn(u - 0.8, v);
        const hv = hFn(u, v + 0.8) - hFn(u, v - 0.8);
        for (let py = pyTop; py <= pyBot; py++) {
          const z = pyBot - py;
          const c = colFn(u, v, z, h, hu, hv, px, py);
          if (c) pset(px, py, c);
        }
      }
    }
  }
  function isoConifer(cx, cy, u, v, h, cHi, cMid, cDark, cTrunk) {
    // Pointed conical layered pine/cedar tree in true 2:1 iso
    const [bx, by] = isoXY(cx, cy, u, v, 0);
    const ti = Math.round(bx), tj = Math.round(by);
    const trH = Math.max(2, Math.round(h * 0.24));
    for (let dy = 0; dy <= trH; dy++) {
      pset(ti, tj - dy, cTrunk);
      pset(ti + 1, tj - dy, cDark);
    }
    const startZ = trH - 1;
    const crownH = h - startZ;
    for (let dz = 0; dz <= crownH; dz++) {
      const k = dz / Math.max(1, crownH);
      const tier = (dz % 4);
      const hw = Math.max(0, Math.round((1 - k) * (h * 0.34) + (tier === 0 ? 1.1 : tier === 1 ? 0.5 : 0)));
      const y = tj - startZ - dz;
      for (let dx = -hw; dx <= hw; dx++) {
        let c = dx < -hw * 0.25 ? cHi : dx <= hw * 0.3 ? cMid : cDark;
        if (dz === crownH || (tier === 0 && dx < 0)) c = cHi;
        pset(ti + dx, y, c);
      }
    }
  }
  function inCornerSky(cx, cy, H, VH, x, y) {
    const dx = x - cx;
    if (dx < -2 * H || dx > 2 * H) return false;
    const floorY = dx <= 0 ? (cy - H - dx * 0.5) : (cy - H + dx * 0.5);
    const z = floorY - y;
    return z >= 0 && z <= VH;
  }
  function drawCorner(cx, cy, H, TH, VH, rim, opts) {
    const { wallL, wallR, rimTop, rimL, rimR, top, sideL, sideR, skyClip } = opts;
    const minX = Math.floor(cx - 2 * H - rim - 1), maxX = Math.ceil(cx + 2 * H + rim + 1);
    const minY = Math.floor(cy - H - VH - rim - 2), maxY = Math.ceil(cy + H + TH + 2);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const dx = x - cx, dy = y - cy;
        if (rim > 0) {
          if (dx >= -2 * H - rim && dx < -2 * H) {
            if (y >= cy - VH - (dx + 2 * H + rim) * 0.5 && y <= cy + TH + (dx + 2 * H + rim) * 0.5) {
              pset(x, y, y < cy - VH ? rimTop : (y < cy ? rimL : (opts.slabRimL || rimL)));
              continue;
            }
          }
          if (dx >= -2 * H - rim && dx <= 0) {
            const capBot = cy - H - dx * 0.5 - VH;
            if (y >= capBot - rim && y < capBot) { pset(x, y, rimTop); continue; }
          }
          if (dx > 0 && dx <= 2 * H + rim) {
            const capBot = cy - H + dx * 0.5 - VH;
            if (y >= capBot - rim && y < capBot) { pset(x, y, rimTop); continue; }
          }
          if (dx > 2 * H && dx <= 2 * H + rim) {
            const off = dx - 2 * H;
            const topY = cy - VH - off * 0.5;
            const botY = cy + TH - off * 0.5;
            if (y >= topY && y <= botY) {
              pset(x, y, y < topY + 2 ? rimTop : (y < cy ? rimR : (opts.slabRimR || rimR)));
              continue;
            }
          }
        }
        if (dx >= -2 * H && dx <= 0) {
          const u = -H - dx;
          const z = (cy - H - dx * 0.5) - y;
          if (z >= 0 && z <= VH) {
            if (!skyClip || skyClip(u, -H, z, x, y, 0)) {
              const c = wallL(u, z, x, y);
              if (c) pset(x, y, c);
            }
            continue;
          }
        }
        if (dx > 0 && dx <= 2 * H) {
          const v = dx - H;
          const z = (cy - H + dx * 0.5) - y;
          if (z >= 0 && z <= VH) {
            if (!skyClip || skyClip(-H, v, z, x, y, 1)) {
              const c = wallR(v, z, x, y);
              if (c) pset(x, y, c);
            }
            continue;
          }
        }
        const u = dy - dx * 0.5, v = dy + dx * 0.5;
        if (u >= -H && u <= H && v >= -H && v <= H) {
          const c = top(u, v, x, y);
          if (c) pset(x, y, c);
          continue;
        }
        if (dx >= -2 * H && dx <= 0) {
          const vv = dx + H;
          const d = y - (cy + H + dx * 0.5);
          if (vv >= -H && vv <= H && d > 0 && d <= TH) {
            const c = sideL(vv, d, x, y);
            if (c) pset(x, y, c);
            continue;
          }
        }
        if (dx > 0 && dx <= 2 * H) {
          const uu = H - dx;
          const d = y - (cy + H - dx * 0.5);
          if (uu >= -H && uu <= H && d > 0 && d <= TH) {
            const c = sideR(uu, d, x, y);
            if (c) pset(x, y, c);
            continue;
          }
        }
      }
    }
  }
  function flushOutline(outCol) {
    for (let y = 0; y < S; y++) {
      const r = y * S;
      for (let x = 0; x < S; x++) {
        const i = r + x;
        const c = col[i];
        if (c) { data[i] = c; continue; }
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) ||
            (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) {
          data[i] = outCol;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function flushRaw() {
    data.set(col);
    ctx.putImageData(img, 0, 0);
  }
  function rrectIn(u, z, u0, z0, u1, z1, r) {
    if (u < u0 || u > u1 || z < z0 || z > z1) return false;
    const dx = u < u0 + r ? u0 + r - u : u > u1 - r ? u - (u1 - r) : 0;
    const dy = z < z0 + r ? z0 + r - z : z > z1 - r ? z - (z1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.25;
  }
  function drawIsoWallFrame(cx, cy, W, HZ, D, opts) {
    const { inOuter, inOpen, outerCol, topCol, sideCol, revealTop, revealSide, paneFn, postFn } = opts;
    const minX = Math.floor(cx - W - 2), maxX = Math.ceil(cx + W + D + 2);
    const minY = Math.floor(cy - W * 0.5 - HZ - D * 0.5 - 2), maxY = Math.ceil(cy + W * 0.5 + HZ + 2);
    for (let d = D; d >= 1; d--) {
      for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
          const u = x - cx - d;
          const z = cy + u * 0.5 - d * 0.5 - y;
          if (!inOuter(u, z)) continue;
          const isSide = !inOuter(u + 1, z);
          const isTop = !inOuter(u, z + 1);
          if (isTop) pset(x, y, topCol(u, z, d));
          else if (isSide) pset(x, y, sideCol(u, z, d));
          else pset(x, y, d === D ? sideCol(u, z, d) : topCol(u, z, d));
        }
      }
    }
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const u = x - cx;
        const z = cy + u * 0.5 - y;
        if (!inOuter(u, z) || inOpen(u, z)) continue;
        pset(x, y, outerCol(u, z, x, y));
      }
    }
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const u = x - cx;
        const z = cy + u * 0.5 - y;
        if (!inOpen(u, z)) continue;
        let revealHit = 0;
        for (let d = 1; d <= D - 2; d++) {
          if (!inOpen(u - d, z)) { revealHit = revealSide(u - d, z, d); break; }
          if (!inOpen(u, z - d * 0.9)) { revealHit = revealTop(u, z, d); break; }
        }
        if (revealHit) pset(x, y, revealHit);
        else {
          const c = paneFn(u, z, x, y);
          if (c) pset(x, y, c);
        }
      }
    }
    if (postFn) postFn();
  }


  const C = [
    0,
    hex('#14211c'), hex('#1c382c'), hex('#2a5741'), hex('#46805a'),
    hex('#6db077'), hex('#2f4070'), hex('#68548c'), hex('#d96b61'),
    hex('#ffa95e'), hex('#ffe58c'), hex('#fffbe0'), hex('#344b7a'),
    hex('#586e9e'), hex('#eef7fa'), hex('#5e4332'), hex('#8c6444')
  ];
  const CX = 40, CY = 54, H = 15, TH = 7;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N, ph = t * TAU / N;
    const pr = Math.sin(ph) * 0.5 + 0.5;
    col.fill(0); data.fill(0);
    isoBox(CX, CY, -H, -H, -TH, H, H, 0,
      (u, v) => {
        if (u > 10 && Math.abs(v) < 6) return pr > 0.4 ? C[9] : C[5];
        return ((Math.floor(u) + Math.floor(v)) & 1) === 0 ? C[4] : C[3];
      },
      (v, z) => z > -2 ? C[3] : C[16],
      (u, z) => z > -2 ? C[2] : C[15]
    );
    isoBox(CX, CY, -10, -8, 0, 10, 8, 1.4, C[16], C[15], C[15]);
    const HZ = 28, u0 = -11, u1 = 11, VW = 11.5;
    for (let u = u0; u <= u1; u += 0.35) {
      for (let z = 0; z <= HZ; z += 0.35) {
        const hw = VW * (1 - z / HZ);
        if (u === u0) for (let v = -hw; v <= hw; v += 0.4) isoDot(CX, CY, u, v, z, C[2]);
        const cL = z > HZ - 3 ? C[5] : z > HZ - 14 ? C[4] : C[3];
        isoDot(CX, CY, u, -hw, z, (Math.floor(u + 20) % 5 === 0 && z < 4) ? C[16] : cL);
        isoDot(CX, CY, u, hw, z, z > HZ - 4 ? C[3] : C[2]);
      }
      isoDot(CX, CY, u, 0, HZ, C[5]);
    }
    for (let z = 0; z <= HZ; z += 0.32) {
      const hw = VW * (1 - z / HZ);
      const inH = Math.max(0, (VW - 3.4) * (1 - (z - 1) / (HZ - 5.5)));
      for (let v = -hw; v <= hw; v += 0.32) {
        const open = z >= 1.4 && z <= HZ - 5 && Math.abs(v) <= inH;
        if (!open) {
          const rim = Math.abs(Math.abs(v) - inH) < 1.1 || (z > HZ - 6 && Math.abs(v) < 1.5);
          isoDot(CX, CY, u1, v, z, rim ? C[4] : v < 0 ? C[3] : C[2]);
        } else {
          const vz = (z - 1.4) / (HZ - 6.4);
          let c;
          const m1 = 0.25 + Math.max(0, 0.28 - Math.abs(v + 3) * 0.05) + Math.max(0, 0.24 - Math.abs(v - 3) * 0.05);
          if (vz < 0.14) c = C[3];
          else if (vz < m1) c = vz > m1 - 0.06 ? C[13] : C[12];
          else {
            const sDist = Math.hypot(v, (vz - 0.36) * 20);
            const ang = Math.atan2((vz - 0.36) * 20, v);
            const ray = Math.sin(ang * 8 + ph * 0.4) > 0.72;
            c = sDist <= 3.0 ? C[11] : sDist <= 4.3 + pr * 0.9 ? C[10] :
              (ray && sDist < 8 + pr * 2 && ((Math.round(v + z)) & 1) === 0) ? C[10] :
              dither(Math.round(v + 10), Math.round(z), 1 - vz, [C[6], C[7], C[8], C[9], C[10]]);
          }
          const mistY = 0.24 + Math.sin((v + Math.sin(ph) * 2.5) * 0.5) * 0.03;
          if (Math.abs(vz - mistY) < 0.045) c = C[14];
          isoDot(CX, CY, u1, v, z, c);
        }
      }
    }
    isoBox(CX, CY, u1, -6, 0, u1 + 2.8, 6, 1, C[9], C[15], C[15]);
    isoDot(CX, CY, u1 - 1, -13, 0, C[16]);
    isoDot(CX, CY, u1 - 1, 13, 0, C[16]);
    flushOutline(C[1]);
    return canvas;
  };

})();
return tent_view_sunrise_iso;
},
function(){
const train_window_coast_iso = (() => {
  // 列車車窓の海辺風景 (iso) 12fps・48コマ
  const S = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(S * S);

  const B4 = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  function hex(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, f) {
    const k = Math.max(0, Math.min(1, f));
    const ar = a & 255, ag = (a >>> 8) & 255, ab = (a >>> 16) & 255;
    const br = b & 255, bg = (b >>> 8) & 255, bb = (b >>> 16) & 255;
    return (0xff000000 |
      Math.round(ar + (br - ar) * k) |
      (Math.round(ag + (bg - ag) * k) << 8) |
      (Math.round(ab + (bb - ab) * k) << 16)) >>> 0;
  }
  function h2(x, y) {
    let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function bm(x, y) { return B4[((y & 3) << 2) | (x & 3)]; }
  function dither(x, y, v, stops) {
    const m = stops.length - 1;
    const f = Math.max(0, Math.min(m, v * m));
    const i = Math.min(m - 1, f | 0);
    return (f - i) * 16 > bm(x, y) ? stops[i + 1] : stops[i];
  }
  function pset(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) col[yi * S + xi] = c;
  }
  function pget(x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    return (xi >= 0 && xi < S && yi >= 0 && yi < S) ? col[yi * S + xi] : 0;
  }
  function pline(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      pset(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err << 1;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function pell(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) pset(x, y, c);
      }
    }
  }
  function pglint(cx, cy, c, c2) {
    pset(cx, cy, c);
    if (c2) {
      pset(cx - 1, cy, c2); pset(cx + 1, cy, c2);
      pset(cx, cy - 1, c2); pset(cx, cy + 1, c2);
    }
  }
  function isoXY(cx, cy, u, v, z = 0) {
    return [cx + (v - u), cy + (u + v) * 0.5 - z];
  }
  function isoDot(cx, cy, u, v, z, c) {
    pset(cx + (v - u), cy + (u + v) * 0.5 - z, c);
  }
  function isoBox(cx, cy, u0, v0, z0, u1, v1, z1, cTop, cLeft, cRight) {
    const ux0 = Math.min(u0, u1), ux1 = Math.max(u0, u1);
    const vx0 = Math.min(v0, v1), vx1 = Math.max(v0, v1);
    const zx0 = Math.min(z0, z1), zx1 = Math.max(z0, z1);
    const [fx, fy] = [cx + (vx1 - ux1), cy + (ux1 + vx1) * 0.5];
    for (let y = Math.floor(cy + (ux0 + vx0) * 0.5 - zx1 - 1); y <= Math.ceil(fy - zx0 + 1); y++) {
      for (let x = Math.floor(cx + (vx0 - ux1) - 1); x <= Math.ceil(cx + (vx1 - ux0) + 1); x++) {
        const dx = x - cx;
        const dyt = y - (cy - zx1);
        const ut = dyt - dx * 0.5, vt = dyt + dx * 0.5;
        if (ut >= ux0 && ut <= ux1 && vt >= vx0 && vt <= vx1) {
          pset(x, y, typeof cTop === 'function' ? cTop(ut, vt, x, y) : cTop);
          continue;
        }
        const vl = dx + ux1;
        if (vl >= vx0 && vl <= vx1) {
          const zl = cy + (ux1 + vl) * 0.5 - y;
          if (zl >= zx0 && zl < zx1) {
            pset(x, y, typeof cLeft === 'function' ? cLeft(vl, zl, x, y) : cLeft);
            continue;
          }
        }
        const ur = vx1 - dx;
        if (ur >= ux0 && ur <= ux1) {
          const zr = cy + (ur + vx1) * 0.5 - y;
          if (zr >= zx0 && zr < zx1) {
            pset(x, y, typeof cRight === 'function' ? cRight(ur, zr, x, y) : cRight);
          }
        }
      }
    }
  }
  function isoTerrain(cx, cy, u0, u1, v0, v1, hFn, colFn, step = 0.5) {
    // Solid pinhole-free back-to-front column heightfield renderer in 2:1 iso
    for (let u = u0; u <= u1; u += step) {
      for (let v = v0; v <= v1; v += step) {
        const h = hFn(u, v);
        if (h <= 0.05) continue;
        const px = Math.round(cx + (v - u));
        const pyTop = Math.round(cy + (u + v) * 0.5 - h);
        const pyBot = Math.round(cy + (u + v) * 0.5);
        const hu = hFn(u + 0.8, v) - hFn(u - 0.8, v);
        const hv = hFn(u, v + 0.8) - hFn(u, v - 0.8);
        for (let py = pyTop; py <= pyBot; py++) {
          const z = pyBot - py;
          const c = colFn(u, v, z, h, hu, hv, px, py);
          if (c) pset(px, py, c);
        }
      }
    }
  }
  function isoConifer(cx, cy, u, v, h, cHi, cMid, cDark, cTrunk) {
    // Pointed conical layered pine/cedar tree in true 2:1 iso
    const [bx, by] = isoXY(cx, cy, u, v, 0);
    const ti = Math.round(bx), tj = Math.round(by);
    const trH = Math.max(2, Math.round(h * 0.24));
    for (let dy = 0; dy <= trH; dy++) {
      pset(ti, tj - dy, cTrunk);
      pset(ti + 1, tj - dy, cDark);
    }
    const startZ = trH - 1;
    const crownH = h - startZ;
    for (let dz = 0; dz <= crownH; dz++) {
      const k = dz / Math.max(1, crownH);
      const tier = (dz % 4);
      const hw = Math.max(0, Math.round((1 - k) * (h * 0.34) + (tier === 0 ? 1.1 : tier === 1 ? 0.5 : 0)));
      const y = tj - startZ - dz;
      for (let dx = -hw; dx <= hw; dx++) {
        let c = dx < -hw * 0.25 ? cHi : dx <= hw * 0.3 ? cMid : cDark;
        if (dz === crownH || (tier === 0 && dx < 0)) c = cHi;
        pset(ti + dx, y, c);
      }
    }
  }
  function inCornerSky(cx, cy, H, VH, x, y) {
    const dx = x - cx;
    if (dx < -2 * H || dx > 2 * H) return false;
    const floorY = dx <= 0 ? (cy - H - dx * 0.5) : (cy - H + dx * 0.5);
    const z = floorY - y;
    return z >= 0 && z <= VH;
  }
  function drawCorner(cx, cy, H, TH, VH, rim, opts) {
    const { wallL, wallR, rimTop, rimL, rimR, top, sideL, sideR, skyClip } = opts;
    const minX = Math.floor(cx - 2 * H - rim - 1), maxX = Math.ceil(cx + 2 * H + rim + 1);
    const minY = Math.floor(cy - H - VH - rim - 2), maxY = Math.ceil(cy + H + TH + 2);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const dx = x - cx, dy = y - cy;
        if (rim > 0) {
          if (dx >= -2 * H - rim && dx < -2 * H) {
            if (y >= cy - VH - (dx + 2 * H + rim) * 0.5 && y <= cy + TH + (dx + 2 * H + rim) * 0.5) {
              pset(x, y, y < cy - VH ? rimTop : (y < cy ? rimL : (opts.slabRimL || rimL)));
              continue;
            }
          }
          if (dx >= -2 * H - rim && dx <= 0) {
            const capBot = cy - H - dx * 0.5 - VH;
            if (y >= capBot - rim && y < capBot) { pset(x, y, rimTop); continue; }
          }
          if (dx > 0 && dx <= 2 * H + rim) {
            const capBot = cy - H + dx * 0.5 - VH;
            if (y >= capBot - rim && y < capBot) { pset(x, y, rimTop); continue; }
          }
          if (dx > 2 * H && dx <= 2 * H + rim) {
            const off = dx - 2 * H;
            const topY = cy - VH - off * 0.5;
            const botY = cy + TH - off * 0.5;
            if (y >= topY && y <= botY) {
              pset(x, y, y < topY + 2 ? rimTop : (y < cy ? rimR : (opts.slabRimR || rimR)));
              continue;
            }
          }
        }
        if (dx >= -2 * H && dx <= 0) {
          const u = -H - dx;
          const z = (cy - H - dx * 0.5) - y;
          if (z >= 0 && z <= VH) {
            if (!skyClip || skyClip(u, -H, z, x, y, 0)) {
              const c = wallL(u, z, x, y);
              if (c) pset(x, y, c);
            }
            continue;
          }
        }
        if (dx > 0 && dx <= 2 * H) {
          const v = dx - H;
          const z = (cy - H + dx * 0.5) - y;
          if (z >= 0 && z <= VH) {
            if (!skyClip || skyClip(-H, v, z, x, y, 1)) {
              const c = wallR(v, z, x, y);
              if (c) pset(x, y, c);
            }
            continue;
          }
        }
        const u = dy - dx * 0.5, v = dy + dx * 0.5;
        if (u >= -H && u <= H && v >= -H && v <= H) {
          const c = top(u, v, x, y);
          if (c) pset(x, y, c);
          continue;
        }
        if (dx >= -2 * H && dx <= 0) {
          const vv = dx + H;
          const d = y - (cy + H + dx * 0.5);
          if (vv >= -H && vv <= H && d > 0 && d <= TH) {
            const c = sideL(vv, d, x, y);
            if (c) pset(x, y, c);
            continue;
          }
        }
        if (dx > 0 && dx <= 2 * H) {
          const uu = H - dx;
          const d = y - (cy + H - dx * 0.5);
          if (uu >= -H && uu <= H && d > 0 && d <= TH) {
            const c = sideR(uu, d, x, y);
            if (c) pset(x, y, c);
            continue;
          }
        }
      }
    }
  }
  function flushOutline(outCol) {
    for (let y = 0; y < S; y++) {
      const r = y * S;
      for (let x = 0; x < S; x++) {
        const i = r + x;
        const c = col[i];
        if (c) { data[i] = c; continue; }
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) ||
            (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) {
          data[i] = outCol;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function flushRaw() {
    data.set(col);
    ctx.putImageData(img, 0, 0);
  }
  function rrectIn(u, z, u0, z0, u1, z1, r) {
    if (u < u0 || u > u1 || z < z0 || z > z1) return false;
    const dx = u < u0 + r ? u0 + r - u : u > u1 - r ? u - (u1 - r) : 0;
    const dy = z < z0 + r ? z0 + r - z : z > z1 - r ? z - (z1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.25;
  }
  function drawIsoWallFrame(cx, cy, W, HZ, D, opts) {
    const { inOuter, inOpen, outerCol, topCol, sideCol, revealTop, revealSide, paneFn, postFn } = opts;
    const minX = Math.floor(cx - W - 2), maxX = Math.ceil(cx + W + D + 2);
    const minY = Math.floor(cy - W * 0.5 - HZ - D * 0.5 - 2), maxY = Math.ceil(cy + W * 0.5 + HZ + 2);
    for (let d = D; d >= 1; d--) {
      for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
          const u = x - cx - d;
          const z = cy + u * 0.5 - d * 0.5 - y;
          if (!inOuter(u, z)) continue;
          const isSide = !inOuter(u + 1, z);
          const isTop = !inOuter(u, z + 1);
          if (isTop) pset(x, y, topCol(u, z, d));
          else if (isSide) pset(x, y, sideCol(u, z, d));
          else pset(x, y, d === D ? sideCol(u, z, d) : topCol(u, z, d));
        }
      }
    }
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const u = x - cx;
        const z = cy + u * 0.5 - y;
        if (!inOuter(u, z) || inOpen(u, z)) continue;
        pset(x, y, outerCol(u, z, x, y));
      }
    }
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const u = x - cx;
        const z = cy + u * 0.5 - y;
        if (!inOpen(u, z)) continue;
        let revealHit = 0;
        for (let d = 1; d <= D - 2; d++) {
          if (!inOpen(u - d, z)) { revealHit = revealSide(u - d, z, d); break; }
          if (!inOpen(u, z - d * 0.9)) { revealHit = revealTop(u, z, d); break; }
        }
        if (revealHit) pset(x, y, revealHit);
        else {
          const c = paneFn(u, z, x, y);
          if (c) pset(x, y, c);
        }
      }
    }
    if (postFn) postFn();
  }


  const C = [
    0,
    hex('#1e2030'), hex('#606a82'), hex('#9da7bd'), hex('#dce2ed'),
    hex('#f7f9fc'), hex('#2a2f40'), hex('#3f87d9'), hex('#78bdfa'),
    hex('#c7e8ff'), hex('#ffffff'), hex('#b8d4ed'), hex('#195ea8'),
    hex('#2a86c9'), hex('#6ac2e6'), hex('#d9f2ff')
  ];
  const CX = 37, CY = 40, W = 25, HZ = 20, D = 7;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    col.fill(0); data.fill(0);
    const inOuter = (u, z) => rrectIn(u, z, -W, -HZ, W, HZ, 7);
    const inOpen = (u, z) => rrectIn(u, z, -W + 5, -HZ + 5, W - 5, HZ - 5, 5);
    const cxOff = (t / N) * 56;
    drawIsoWallFrame(CX, CY, W, HZ, D, {
      inOuter, inOpen,
      topCol: () => C[5],
      sideCol: (u, z, d) => d > 4 ? C[2] : C[3],
      outerCol: (u, z) => (!rrectIn(u, z, -W + 4, -HZ + 4, W - 4, HZ - 4, 6)) ?
        (z > HZ - 2 ? C[5] : z < -HZ + 3 ? C[3] : C[4]) : C[6],
      revealSide: (u, z, d) => d < 2 ? C[6] : C[2],
      revealTop: (u, z, d) => d < 2 ? C[6] : C[4],
      paneFn: (u, z, x, y) => {
        const hz = -2;
        let c;
        if (z > hz) {
          c = dither(x, y, 1 - (z - hz) / 18, [C[7], C[8], C[9]]);
          for (const [bu, bz, rw, rh] of [[8, 6, 8, 4.5], [30, 8, 7, 4], [50, 5, 9, 4.5]]) {
            const cu = ((bu - cxOff + 112) % 56) - 28;
            for (const ou of [cu, cu + 56, cu - 56]) {
              if (Math.hypot((u - ou) / rw, (z - bz) / rh) <= 1) c = C[10];
              else if (Math.hypot((u - ou - 2) / (rw * 0.7), (z - bz + 2.2) / (rh * 0.5)) <= 1) c = C[11];
            }
          }
        } else {
          const v = Math.max(0, Math.min(1, (hz - z) / 14));
          c = dither(x, y, v, [C[12], C[13], C[14]]);
          const rowH = Math.abs(Math.round(z)) % (v < 0.35 ? 3 : 4) === 0;
          const seg = Math.sin((u + (t / N) * 44 * (0.7 + v * 1.1)) * (0.42 - v * 0.14) + z * 2.1);
          if (rowH && seg > 0.5) c = C[10];
        }
        const sx = -24 + (t / N) * 58;
        if (Math.abs((u - sx) - z * 0.4) < 1.2 && (y & 1) === 0) c = C[15];
        return c;
      },
      postFn: () => {
        for (let u = -W + 4; u <= W - 4; u++) {
          const sx = CX + u, sy = CY + u * 0.5 + HZ - 3;
          pset(sx, sy, C[5]); pset(sx - 1, sy + 1, C[4]);
          pset(sx - 1, sy + 2, C[3]); pset(sx, sy + 2, C[2]);
        }
      }
    });
    flushOutline(C[1]);
    return canvas;
  };

})();
return train_window_coast_iso;
}
]);
