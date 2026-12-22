window.pixelBatch("3541-iso",[
function(){
const rice_terraces_iso = (() => {
  // 水鏡の棚田 (iso) 12fps・48コマ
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
    hex('#18241d'), hex('#472e21'), hex('#784e34'), hex('#28612b'),
    hex('#49963b'), hex('#84cc52'), hex('#1e62a8'), hex('#4fa3e3'),
    hex('#99d4f7'), hex('#ffffff')
  ];
  const CX = 40, CY = 58;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N, ph = t * TAU / N;
    const cShift = Math.sin(ph) * 4;
    col.fill(0); data.fill(0);
    // 5 stepped square-rounded 2:1 iso paddy terraces ascending from bottom to top
    const tiers = [
      { r: 15.5, z0: 0, z1: 6 },
      { r: 13.0, z0: 6, z1: 12 },
      { r: 10.5, z0: 12, z1: 18 },
      { r: 8.0,  z0: 18, z1: 24 },
      { r: 5.5,  z0: 24, z1: 30 }
    ];
    for (let k = 0; k < tiers.length; k++) {
      const tr = tiers[k];
      isoBox(CX, CY, -tr.r, -tr.r, tr.z0, tr.r, tr.r, tr.z1,
        (u, v) => {
          const edge = Math.max(Math.abs(u), Math.abs(v));
          if (edge > tr.r - 1.8) return (u < 0 && v < 0) ? C[6] : C[5];
          let c = edge > tr.r - 2.6 ? C[7] : (u + v < 0 ? C[9] : C[8]);
          if (Math.sin((v - u + cShift + k * 6) * 0.35) > 0.65) c = C[10];
          // Swaying green seedling tufts in rows
          const sw = Math.sin(ph + k) > 0 ? 0.4 : 0;
          if (Math.abs((u + sw) % 3) < 0.7 && Math.abs(v % 3) < 0.7) c = C[6];
          return c;
        },
        (v, z) => z > tr.z1 - 2.2 ? C[5] : C[3],
        (u, z) => z > tr.z1 - 2.2 ? C[4] : C[2]
      );
    }
    flushOutline(C[1]);
    return canvas;
  };

})();
return rice_terraces_iso;
},
function(){
const lava_plateau_iso = (() => {
  // 溶岩台地 (iso) 12fps・48コマ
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
    hex('#140e12'), hex('#241e26'), hex('#3c3440'), hex('#5c5261'),
    hex('#a82419'), hex('#e34b1e'), hex('#ff9624'), hex('#ffe866')
  ];
  const CX = 40, CY = 46, H = 15, TH = 12;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N, ph = t * TAU / N;
    col.fill(0); data.fill(0);
    isoBox(CX, CY, -H, -H, -TH, H, H, 0,
      (u, v) => {
        const f1 = Math.abs((v - u) - Math.sin((u + v) * 0.25) * 4.5);
        const f2 = Math.abs(v - (-4 + Math.sin(u * 0.3) * 2.5));
        const f3 = Math.abs(u - (5 + Math.cos(v * 0.3) * 2.2));
        const flow = Math.sin((u + v) * 0.65 - ph * 3);
        const minD = Math.min(f1, u < 4 ? f2 : 99, v > -4 ? f3 : 99);
        if (minD < 2.2) return (minD < 0.85 && flow > -0.2) ? C[8] : minD < 1.3 ? C[7] : minD < 1.8 ? C[6] : C[5];
        return ((Math.floor(u + 20) + Math.floor(v + 20) * 2) % 7 === 0) ? C[4] : C[3];
      },
      (v, z) => {
        const f = Math.abs(v - 4.5);
        if (f < 1.8) return (((z - t) & 3) < 2 && f < 0.8) ? C[8] : f < 1.2 ? C[7] : C[5];
        return z > -2 ? C[4] : C[3];
      },
      (u, z) => {
        const f = Math.abs(u - 4.5);
        if (f < 1.6) return (((z - t) & 3) < 2 && f < 0.7) ? C[7] : C[5];
        return z > -2 ? C[3] : C[2];
      }
    );
    // Rising hot sparks off fissures
    for (let i = 0; i < 4; i++) {
      const life = (t + i * 12) % 48;
      if (life < 32) {
        const [sx, sy] = isoXY(CX, CY, -6 + i * 4, -5 + i * 3, life * 0.45);
        pset(sx + Math.round(Math.sin(life * 0.4) * 1.8), sy, life < 12 ? C[8] : C[7]);
      }
    }
    flushOutline(C[1]);
    return canvas;
  };

})();
return lava_plateau_iso;
},
function(){
const glacier_crevasse_iso = (() => {
  // 氷河のクレバス (iso) 12fps・48コマ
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
    hex('#14243b'), hex('#0b2c69'), hex('#175eb5'), hex('#2eb5f2'),
    hex('#8ae8ff'), hex('#82a8cf'), hex('#b8d8f2'), hex('#e6f4ff'),
    hex('#ffffff')
  ];
  const CX = 40, CY = 46, H = 15, TH = 15;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N, ph = t * TAU / N;
    const pulse = Math.sin(ph) * 0.5 + 0.5;
    col.fill(0); data.fill(0);
    // Split left ice slab & right ice slab separated by diagonal glowing cyan crevasse!
    isoBox(CX, CY, -H, -H, -TH, H, H, 0,
      (u, v) => {
        const crack = (v - u) - Math.sin((u + v) * 0.3) * 1.6;
        const cw = 3.2 - Math.abs(u + v) * 0.04;
        if (Math.abs(crack) <= cw) {
          const k = Math.abs(crack) / cw;
          return k < 0.38 ? (pulse > 0.45 ? C[5] : C[4]) : k < 0.72 ? C[3] : C[2];
        }
        if (Math.abs(crack) < cw + 1.4) return C[5];
        return crack < 0 ? C[9] : C[8];
      },
      (v, z) => {
        const cw = 2.6;
        const crack = v - 0.5;
        if (Math.abs(crack) <= cw && z < -1) {
          const k = Math.abs(crack) / cw;
          return k < 0.4 ? (pulse > 0.45 ? C[5] : C[4]) : C[3];
        }
        return z > -3 ? C[9] : z > -8 ? C[7] : C[6];
      },
      (u, z) => {
        const crack = u - 0.5;
        if (Math.abs(crack) <= 2.4 && z < -1) return C[2];
        return z > -3 ? C[8] : C[6];
      }
    );
    // Drifting frost wisps rising from the chasm rim
    for (let i = 0; i < 4; i++) {
      const life = (t + i * 12) % 48;
      if (life < 28) {
        const [sx, sy] = isoXY(CX, CY, -6 + i * 4, -5 + i * 3.8, life * 0.25);
        pset(sx + Math.floor(life * 0.16), sy, C[9]);
      }
    }
    flushOutline(C[1]);
    return canvas;
  };

})();
return glacier_crevasse_iso;
},
function(){
const sky_waterfall_isle_iso = (() => {
  // 滝落ちる浮遊岩島 (iso) 12fps・48コマ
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
    hex('#1a212b'), hex('#3f332c'), hex('#6b5444'), hex('#9c7d61'),
    hex('#285c2d'), hex('#4f963d'), hex('#8cd459'), hex('#2682c7'),
    hex('#9ee8ff'), hex('#ffffff')
  ];
  const CX = 40;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N, ph = t * TAU / N;
    const bob = Math.round(Math.sin(ph) * 2.0);
    const CY = 28 + bob;
    col.fill(0); data.fill(0);
    // Tapered faceted floating rock island underside pyramid (in true 2:1 iso!)
    for (let z = -22; z <= -2; z += 2) {
      const k = (z + 22) / 20;
      const r = Math.max(1.2, Math.pow(k, 0.85) * 14);
      isoBox(CX, CY, -r, -r, z, r, r, z + 2, C[3], C[4], C[2]);
    }
    // Floating satellite rock pebbles flanking island
    const dz1 = Math.round(Math.sin(ph + 1) * 1.4), dz2 = Math.round(Math.sin(ph + 2) * 1.4);
    isoBox(CX, CY, 15, 2, -16 + dz1, 18, 5, -13 + dz1, C[4], C[3], C[2]);
    isoBox(CX, CY, 2, 16, -13 + dz2, 5, 19, -10 + dz2, C[4], C[3], C[2]);
    // Overhanging lush moss diamond turf top with recessed spring pool
    isoBox(CX, CY, -14.5, -14.5, -2.5, 14.5, 14.5, 0,
      (u, v) => {
        if (Math.hypot((u - 1) / 7, (v - 4) / 6) <= 1 || (v > 4 && Math.abs(u - 2) < 3.2)) {
          return (u + v < 6) ? C[9] : C[8];
        }
        return (u + v < 0) ? C[7] : C[6];
      },
      (v, z) => z > -1.4 ? C[6] : C[5],
      (u, z) => z > -1.4 ? C[5] : C[2]
    );
    // Miniature rounded canopy tree on upper-left moss corner
    isoBox(CX, CY, -8, -8, 0, -6.5, -6.5, 5, C[3], C[4], C[2]);
    const [tx, ty] = isoXY(CX, CY, -7.2, -7.2, 6);
    pell(tx, ty, 5.2, 4.2, C[5]); pell(tx - 1, ty - 1, 4.0, 3.0, C[6]); pell(tx - 2, ty - 2, 2.2, 1.8, C[7]);
    // Continuous cascading white-cyan waterfall plunging off front-right edge into void
    const [wx, wy] = isoXY(CX, CY, 2, 14.5, 0);
    for (let dy = 0; dy <= 32; dy++) {
      const drop = (dy - t * 2 + 120) & 3;
      const spread = dy > 22 ? 1 : 0;
      pset(wx, wy + dy, drop < 2 ? C[10] : C[9]);
      pset(wx + 1, wy + dy, drop === 1 ? C[9] : C[10]);
      if (spread) { pset(wx - 1, wy + dy, C[9]); pset(wx + 2, wy + dy, C[10]); }
    }
    const mf = (t % 12) < 6 ? 1 : 0;
    pell(wx + 0.5, wy + 32, 4.5 + mf, 2.0, C[10]);
    pset(wx - 4, wy + 31 - mf, C[10]); pset(wx + 5, wy + 30 + mf, C[9]);
    flushOutline(C[1]);
    return canvas;
  };

})();
return sky_waterfall_isle_iso;
},
function(){
const coral_atoll_ring_iso = (() => {
  // 環礁サンゴ島 (iso) 12fps・48コマ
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
    hex('#122b38'), hex('#17639e'), hex('#28a8ba'), hex('#61e8cf'),
    hex('#b8fff0'), hex('#f27c93'), hex('#ffadc2'), hex('#e3c691'),
    hex('#fff0c7'), hex('#39853b'), hex('#ffffff')
  ];
  const CX = 40, CY = 42, RX = 30, RY = 16, TH = 9;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N, ph = t * TAU / N;
    const waveR = Math.sin(ph) * 0.045;
    col.fill(0); data.fill(0);
    // Extruded ocean/reef cutaway base disc
    for (let y = CY - RY; y <= CY + RY + TH; y++) {
      for (let x = CX - RX; x <= CX + RX; x++) {
        const dx = (x - CX) / RX;
        const bot = CY + Math.sqrt(Math.max(0, 1 - dx * dx)) * RY;
        if (Math.abs(dx) <= 1 && y >= bot && y <= bot + TH) {
          const d = y - bot;
          pset(x, y, d < 2 ? C[3] : d < 5 ? C[2] : C[1]);
        }
      }
    }
    // Top 2:1 iso coral atoll ring
    for (let y = CY - RY; y <= CY + RY; y++) {
      for (let x = CX - RX; x <= CX + RX; x++) {
        const dx = (x - CX) / RX, dy = (y - CY) / RY;
        const d = Math.hypot(dx, dy);
        if (d > 1) continue;
        if (d > 0.92 + waveR) pset(x, y, ((x + y) & 1) ? C[11] : C[2]);
        else if (d > 0.77) pset(x, y, d < 0.85 ? C[7] : C[6]);
        else if (d > 0.54 && !(x > CX + 8 && y > CY + 2 && y < CY + 9)) pset(x, y, d < 0.67 ? C[9] : C[8]);
        else {
          const spark = Math.sin(x * 0.45 + ph * 2) * Math.cos(y * 0.6 - ph);
          pset(x, y, spark > 0.68 ? C[5] : d > 0.4 ? C[3] : C[4]);
        }
      }
    }
    // Tiny tropical greenery tufts perched on north sand bar
    pell(CX - 7, CY - 10, 4.5, 2.4, C[10]);
    pell(CX + 7, CY - 10, 3.8, 2.1, C[10]);
    flushOutline(C[1]);
    return canvas;
  };

})();
return coral_atoll_ring_iso;
},
function(){
const ancient_step_ruins_iso = (() => {
  // 古代遺跡の大階段 (iso) 12fps・48コマ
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
    hex('#211b19'), hex('#614d3d'), hex('#8f7356'), hex('#c2a47d'),
    hex('#e3cca4'), hex('#285931'), hex('#4f8c44'), hex('#fff5b8')
  ];
  const CX = 40, CY = 58;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N, ph = t * TAU / N;
    const sw = Math.round(Math.sin(ph) * 1.1);
    col.fill(0); data.fill(0);
    // Ascending 6 broad weathered sandstone steps climbing toward back-left (-u)
    for (let s = 0; s < 6; s++) {
      const u0 = -14 + s * 0.0, u1 = 14 - s * 4.5;
      const z0 = s * 4.2, z1 = z0 + 4.2;
      isoBox(CX, CY, u0, -10.5, z0, u1, 10.5, z1,
        (u, v) => ((s % 2 === 0 && v < -6) || (s % 2 === 1 && v > 6)) ? C[7] : (s % 2 === 0 ? C[5] : C[4]),
        (v, z) => z > z1 - 1.2 ? C[5] : C[3],
        (u, z) => z > z1 - 1.2 ? C[4] : C[2]
      );
      // Broken stone balustrade blocks flanking both sides
      const bH = s === 2 ? 2.5 : 4.2;
      isoBox(CX, CY, u1 - 4.2, -13.5, z0, u1, -10.2, z1 + bH, C[5], C[3], C[2]);
      isoBox(CX, CY, u1 - 4.2, 10.2, z0, u1, 13.5, z1 + (s === 4 ? 2 : bH), C[4], C[3], C[2]);
    }
    // Swaying green hanging vines draping over both balustrades
    const [vx1, vy1] = isoXY(CX, CY, -3, -13.2, 19);
    pline(vx1, vy1, vx1 + sw, vy1 + 11, C[7]);
    pline(vx1 + 1, vy1 + 2, vx1 + 1 + sw, vy1 + 9, C[6]);
    const [vx2, vy2] = isoXY(CX, CY, -1, 13.2, 14);
    pline(vx2, vy2, vx2 + sw, vy2 + 12, C[7]);
    pline(vx2 + 1, vy2 + 2, vx2 + 1 + sw, vy2 + 9, C[6]);
    // Floating golden dust motes rising gently from ruins
    for (let i = 0; i < 4; i++) {
      const life = (t + i * 12) % 48;
      if (life < 40) {
        const [mx, my] = isoXY(CX, CY, -8 + i * 5, -4 + i * 3, 6 + life * 0.6);
        pset(mx + Math.round(Math.sin(life * 0.25) * 1.8), my, C[8]);
      }
    }
    flushOutline(C[1]);
    return canvas;
  };

})();
return ancient_step_ruins_iso;
},
function(){
const travertine_terraces_iso = (() => {
  // 白い石灰棚の池 (iso) 12fps・48コマ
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
    hex('#24303d'), hex('#99adc2'), hex('#cad6e3'), hex('#edf2f7'),
    hex('#ffffff'), hex('#1e90b8'), hex('#58d4ed'), hex('#c7f8ff')
  ];
  const CX = 40, CY = 44;
  function pool(u, v, z, rx, ry, h) {
    const [px, py] = isoXY(CX, CY, u, v, z);
    // Scalloped vertical stalactite white wall
    for (let dy = 1; dy <= h; dy++) {
      for (let x = Math.round(px - rx); x <= Math.round(px + rx); x++) {
        const dx = (x - px) / rx;
        const rimY = py + Math.sqrt(Math.max(0, 1 - dx * dx)) * ry;
        const c = Math.sin(x * 0.9) > 0.2 ? C[4] : dx > 0.2 ? C[2] : C[3];
        pset(x, rimY + dy, c);
      }
    }
    // Clear cyan water pool inside white rounded travertine rim
    for (let y = Math.floor(py - ry); y <= Math.ceil(py + ry); y++) {
      for (let x = Math.floor(px - rx); x <= Math.ceil(px + rx); x++) {
        const d = Math.hypot((x - px) / rx, (y - py) / ry);
        if (d > 1) continue;
        if (d > 0.78) pset(x, y, C[5]);
        else {
          const gl = Math.sin(x * 0.55 + gPh * 2 + z) > 0.68;
          pset(x, y, gl ? C[8] : d > 0.52 ? C[6] : C[7]);
        }
      }
    }
  }
  let gPh = 0;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    gPh = t * TAU / N;
    col.fill(0); data.fill(0);
    // Cascading back-to-front semicircular Pamukkale pools
    pool(-9, -9, 17, 15, 6.2, 8);
    pool(-8, 5, 10, 16, 6.6, 8);
    pool(5, -8, 10, 16, 6.6, 8);
    pool(6, 6, 2, 23, 8.8, 10);
    // Thin glistening overflow water ribbons dripping between tiers
    for (const [wx, y0, y1] of [[31, 24, 33], [48, 24, 34], [27, 39, 47], [51, 39, 48], [39, 55, 64]]) {
      for (let y = y0; y <= y1; y++) pset(wx, y, ((y - t) & 1) ? C[8] : C[7]);
    }
    flushOutline(C[1]);
    return canvas;
  };

})();
return travertine_terraces_iso;
},
function(){
const basalt_columns_iso = (() => {
  // 玄武岩の柱状節理 (iso) 12fps・48コマ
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
    hex('#14151c'), hex('#282a38'), hex('#404457'), hex('#5e657d'),
    hex('#848ea8'), hex('#b8e3fa'), hex('#ffffff')
  ];
  const CX = 40, CY = 56;
  function hexCol(u, v, h, wet) {
    const [cx, by] = isoXY(CX, CY, u, v, 0);
    const ty = Math.round(by - h), hw = 5;
    for (let y = ty; y <= Math.round(by); y++) {
      for (let dx = -hw; dx <= hw; dx++) {
        pset(cx + dx, y, dx < -1 ? C[4] : dx > 1 ? C[2] : C[3]);
      }
    }
    for (let dy = -3; dy <= 3; dy++) {
      const w = hw - Math.abs(dy);
      for (let dx = -w; dx <= w; dx++) {
        pset(cx + dx, ty + dy, (wet && dy === -1 && dx === 0) ? C[7] : dy < 0 ? C[5] : C[4]);
      }
    }
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N, ph = t * TAU / N;
    col.fill(0); data.fill(0);
    // Ordered back-to-front hexagonal basalt pillars clustered in stepped formation
    const cols = [
      [-10, -10, 32], [-10, -2, 26], [-2, -10, 29],
      [-10, 6, 17], [-2, -2, 34], [6, -10, 22],
      [-2, 6, 21], [6, -2, 24], [6, 6, 14],
      [12, -2, 12], [-2, 12, 11], [12, 6, 9]
    ];
    for (let i = 0; i < cols.length; i++) {
      const [u, v, h] = cols[i];
      hexCol(u, v, h, ((i + (t >> 2)) % 5 === 0));
    }
    // Animated white sea spray curving organically around the front pillar bases
    for (let x = 18; x <= 62; x++) {
      const wave = Math.sin(x * 0.34 + ph * 2) * 1.4;
      const arch = 61 - Math.abs(x - 40) * 0.36;
      if (wave > -0.45) {
        const wy = Math.round(arch + wave);
        pset(x, wy, C[7]);
        if ((x & 1) === 0) pset(x, wy + 1, C[6]);
      }
    }
    flushOutline(C[1]);
    return canvas;
  };

})();
return basalt_columns_iso;
},
function(){
const desert_rock_arch_iso = (() => {
  // 砂漠の天然石アーチ (iso) 12fps・48コマ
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
    hex('#241412'), hex('#59241c'), hex('#8f3924'), hex('#c4562d'),
    hex('#e67c3c'), hex('#f7b267'), hex('#fce5c7')
  ];
  const CX = 40, CY = 58, H = 15, TH = 7;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N, ph = t * TAU / N;
    col.fill(0); data.fill(0);
    // Flat stratified sandstone mesa base slab
    isoBox(CX, CY, -H, -H, -TH, H, H, 0,
      (u, v) => Math.abs(u) < 6 && Math.abs(v) < 6 ? C[4] : C[5],
      (v, z) => z > -2 ? C[5] : z > -5 ? C[4] : C[3],
      (u, z) => z > -2 ? C[4] : C[3]
    );
    // Sculpted thick 3D wind-eroded red sandstone arch spanning along v-axis with wide clear opening!
    for (let u = -2.6; u <= 2.6; u += 0.4) {
      for (let z = 0; z <= 33; z += 0.4) {
        for (let v = -14; v <= 14; v += 0.4) {
          const ox = v / 14, oz = z / 32;
          const outer = (Math.pow(Math.abs(ox), 2.6) + Math.pow(oz, 2.2) <= 1.0);
          const ix = v / 8.8, iz = z / 22;
          const hole = (ix * ix + iz * iz <= 1.0);
          if (!outer || hole) continue;
          const band = Math.floor(z / 2.8) % 4;
          let c;
          if (z > 29) c = C[6];
          else if (u > 1.8) c = band === 0 ? C[5] : band === 1 ? C[4] : band === 2 ? C[3] : C[4];
          else if (v > 7 && z > 10) c = C[2];
          else c = band === 0 ? C[4] : band === 1 ? C[3] : C[2];
          isoDot(CX, CY, u, v, z, c);
        }
      }
    }
    flushOutline(C[1]);
    // Dry pale dust ribbon blowing cleanly through the arch opening (no dark outline around dust!)
    const off = (t / N) * 26;
    for (let k = 0; k < 2; k++) {
      const sv = -8 + ((off + k * 13) % 18);
      const bz = k === 0 ? 11 : 7;
      for (let dv = 0; dv < 6; dv++) {
        const vv = sv + dv;
        if (vv > -7 && vv < 8) {
          const [dx, dy] = isoXY(CX, CY, 0, vv, bz + Math.sin(vv * 0.4 + ph) * 1.1);
          const xi = Math.round(dx), yi = Math.round(dy);
          if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) data[yi * S + xi] = C[7];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };

})();
return desert_rock_arch_iso;
},
function(){
const red_mesa_butte_iso = (() => {
  // 赤岩のテーブルマウンテン (iso) 12fps・48コマ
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
    hex('#241414'), hex('#59221a'), hex('#8f3723'), hex('#bf542d'),
    hex('#e37b3d'), hex('#f7b269'), hex('#fcead4')
  ];
  const CX = 40, CY = 58;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N, ph = t * TAU / N;
    const sh = Math.sin(ph) > 0 ? 0.8 : 0;
    col.fill(0); data.fill(0);
    // Layered flat-topped mesa rising from wide flared talus base to sharp tabletop
    for (let z = 0; z <= 32; z += 1.5) {
      const k = z / 32;
      const r = k > 0.52 ? 9.5 + (1 - k) * 3.5 : 15.8 - k * 9.0;
      const band = Math.floor(z / 3.0) % 4;
      const cL = band === 0 ? C[5] : band === 1 ? C[4] : band === 2 ? C[3] : C[4];
      const cR = band === 0 ? C[3] : C[2];
      isoBox(CX, CY, -r, -r, z, r, r, z + 1.6,
        (u, v) => z > 30 ? (u + v < sh ? C[6] : C[5]) : cL,
        (v, zz) => cL,
        (u, zz) => cR
      );
    }
    // Crisp dry white sand wind sweeping across the flat mesa tabletop edge
    const off = (t / N) * 28;
    for (let k = 0; k < 2; k++) {
      const su = -10 + ((off + k * 14) % 22);
      const [x0, y0] = isoXY(CX, CY, su, k === 0 ? -4 : 4, 34);
      if (x0 > 18 && x0 < 60) pline(x0, y0, Math.min(62, x0 + 7), y0 + 2, C[7]);
    }
    flushOutline(C[1]);
    return canvas;
  };

})();
return red_mesa_butte_iso;
}
]);
