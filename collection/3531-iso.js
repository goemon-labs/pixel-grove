window.pixelBatch("3531-iso",[
function(){
const blue_grotto_cavern_iso = (() => {
  // 青の洞窟の水面 (iso) 12fps・48コマ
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
    hex('#0b101f'), hex('#141a2b'), hex('#26314a'), hex('#3c5273'),
    hex('#0e4da3'), hex('#1482d9'), hex('#3bc2f7'), hex('#9eeeff'),
    hex('#e3fcff')
  ];
  const CX = 40, CY = 50, H = 15, TH = 8, VH = 24;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N, ph = t * TAU / N;
    col.fill(0); data.fill(0);
    drawCorner(CX, CY, H, TH, VH, 2, {
      rimTop: C[4], rimL: C[3], rimR: C[2], slabRimL: C[6], slabRimR: C[5],
      wallL: (u, z, x, y) => {
        const d = Math.hypot((x - CX) / 14, (z - 2) / 13);
        if (d < 0.72) return z < 4 ? C[9] : C[8];
        if (d < 1.0) return C[7];
        const caust = Math.sin(x * 0.42 + ph) + Math.cos(z * 0.5 - ph * 1.5);
        return (d < 1.18 && caust > 0.65) ? C[8] : z > 16 ? C[2] : C[3];
      },
      wallR: (v, z, x, y) => {
        const d = Math.hypot((x - CX) / 14, (z - 2) / 13);
        if (d < 0.72) return z < 4 ? C[9] : C[8];
        if (d < 1.0) return C[7];
        const caust = Math.sin(x * 0.42 + ph) + Math.cos(z * 0.5 - ph * 1.5);
        return (d < 1.18 && caust > 0.65) ? C[7] : z > 16 ? C[2] : C[3];
      },
      top: (u, v, x, y) => {
        const d = Math.abs(v - u) / 18;
        const w = Math.sin((u + v) * 0.6 + ph * 2) * Math.cos((v - u) * 0.5 - ph * 2);
        let c = d < 0.35 ? C[8] : d < 0.68 ? C[7] : d < 0.96 ? C[6] : C[5];
        if (w > 0.55 && d < 0.78) c = C[9];
        return c;
      },
      sideL: (v, d) => d < 2 ? C[7] : d < 5 ? C[6] : C[5],
      sideR: (u, d) => d < 2 ? C[6] : C[5]
    });
    // Rugged flanking cave arch ribs framing the glowing cyan sea-cave portal
    isoTerrain(CX, CY, -14.5, 14.5, -14.5, 14.5, (u, v) => {
      const side = Math.abs(v - u);
      return side > 11 ? Math.min(20, 4 + (side - 11) * 1.8) : 0;
    }, (u, v, z, h, hu, hv) => {
      if (z < 6 && Math.sin(u * 0.5 + v * 0.5 + ph) > 0.4) return C[7];
      return hu > 0 ? C[4] : C[2];
    }, 0.5);
    // Stalactite teeth hanging from upper cave ceiling rim
    for (const [sx, len] of [[28, 6], [35, 4], [45, 5], [52, 6]]) {
      pline(sx, 20, sx, 20 + len, C[2]);
      pset(sx + 1, 21, C[4]);
    }
    flushOutline(C[1]);
    return canvas;
  };

})();
return blue_grotto_cavern_iso;
},
function(){
const arctic_midnight_sun_iso = (() => {
  // 白夜の北極海 (iso) 12fps・48コマ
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
    hex('#1a2233'), hex('#28406e'), hex('#58709e'), hex('#b8a3b5'),
    hex('#f2cfa0'), hex('#fff5c4'), hex('#0e3d6b'), hex('#1f6391'),
    hex('#c7e0f0'), hex('#f5fbff'), hex('#ffdd88')
  ];
  const CX = 40, CY = 50, H = 15, TH = 8, VH = 24;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N, ph = t * TAU / N;
    col.fill(0); data.fill(0);
    const sky = (x, y, z) => {
      let c = dither(x, y, 1 - z / VH, [C[2], C[3], C[4], C[5]]);
      const d = Math.hypot(x - CX, z - 5);
      if (d <= 5.0) c = C[6];
      else if (d <= 6.8 && ((x + y) & 1) === 0) c = C[5];
      return c;
    };
    drawCorner(CX, CY, H, TH, VH, 2, {
      rimTop: C[5], rimL: C[4], rimR: C[3], slabRimL: C[8], slabRimR: C[7],
      wallL: (u, z, x, y) => sky(x, y, z),
      wallR: (v, z, x, y) => sky(x, y, z),
      top: (u, v, x, y) => {
        const f = Math.max(0, Math.min(1, (u + v + 2 * H) / (4 * H)));
        let c = dither(x, y, f, [C[8], C[7]]);
        const sway = Math.sin(f * 8 - ph * 2) * 1.1;
        if (Math.abs((v - u) - sway) < 1.8 + f * 2.8 && Math.sin(f * 16 - ph * 3) > -0.15) c = C[11];
        return c;
      },
      sideL: (v, d) => d < 2 ? C[8] : C[7],
      sideR: (u, d) => d < 2 ? C[7] : C[1]
    });
    // Bobbing 3D thick ice floe slabs drifting on the polar sea
    const floes = [[-7, 3, 4.2, 0], [4, -7, 4.4, 1.5], [-4, 9, 3.8, 3.1], [7, 6, 3.5, 4.4]];
    for (const [fu, fv, r, off] of floes) {
      const dz = Math.round(Math.sin(ph + off) * 0.9);
      isoBox(CX, CY, fu - r, fv - r * 0.8, 0 + dz, fu + r, fv + r * 0.8, 2.2 + dz, C[10], C[9], C[3]);
    }
    flushOutline(C[1]);
    return canvas;
  };

})();
return arctic_midnight_sun_iso;
},
function(){
const mediterranean_cliffs_iso = (() => {
  // 地中海の白亜の断崖 (iso) 12fps・48コマ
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
    hex('#182738'), hex('#1d69d1'), hex('#69b8f7'), hex('#c7ebff'),
    hex('#28752f'), hex('#58a840'), hex('#c2bab0'), hex('#e8e2d8'),
    hex('#ffffff'), hex('#0b3e8c'), hex('#1c6cc2')
  ];
  const CX = 40, CY = 50, H = 15, TH = 8, VH = 24;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N, ph = t * TAU / N;
    const surf = Math.sin(ph * 2) * 1.4;
    col.fill(0); data.fill(0);
    const sky = (x, y, z) => dither(x, y, 1 - z / VH, [C[2], C[3], C[4]]);
    drawCorner(CX, CY, H, TH, VH, 2, {
      rimTop: C[9], rimL: C[4], rimR: C[3], slabRimL: C[11], slabRimR: C[10],
      wallL: (u, z, x, y) => sky(x, y, z),
      wallR: (v, z, x, y) => sky(x, y, z),
      top: (u, v, x, y) => {
        let c = dither(x, y, (u + v + 2 * H) / (4 * H), [C[11], C[10]]);
        if (v < -0.5 + surf && u < 10 && Math.abs(v + 0.5) < 1.8) c = C[9];
        return c;
      },
      sideL: (v, d) => v < -1 ? (d < 2 ? C[8] : C[7]) : (d < 2 ? C[11] : C[10]),
      sideR: (u, d) => d < 2 ? C[11] : C[10]
    });
    // Sheer white chalk limestone cliff capped with lush green grass on left side
    isoTerrain(CX, CY, -14.5, 11, -14.5, -1, (u, v) => {
      const cliffEdge = -3 + Math.sin(u * 0.3) * 1.3;
      return v < cliffEdge ? 14.5 : 0;
    }, (u, v, z, h, hu, hv) => {
      if (z >= h - 2.0) return hu > hv ? C[6] : C[5];
      if (z >= h - 2.8) return C[5];
      if (hv > 0.1) return C[9];
      return Math.sin(u * 0.6 + z * 0.25) > 0.2 ? C[8] : C[7];
    }, 0.5);
    // Two gliding white seabirds silhouetted high against cobalt sky
    for (let i = 0; i < 2; i++) {
      const bx = 43 + ((t + i * 24) % 24);
      const by = 22 + i * 5 + Math.round(Math.sin(ph * 2 + i) * 1.2);
      if (bx < 66) {
        pset(bx, by, C[9]); pset(bx - 1, by - 1, C[9]); pset(bx - 2, by - 1, C[9]);
        pset(bx + 1, by - 1, C[9]); pset(bx + 2, by - 1, C[9]);
      }
    }
    flushOutline(C[1]);
    return canvas;
  };

})();
return mediterranean_cliffs_iso;
},
function(){
const iceberg_starry_sea_iso = (() => {
  // 氷山と星降る極海 (iso) 12fps・48コマ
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
    hex('#0b1021'), hex('#0d193d'), hex('#1a2d61'), hex('#294480'),
    hex('#e3eeff'), hex('#84a1d4'), hex('#39638f'), hex('#7fb3d9'),
    hex('#c7e8ff'), hex('#f2fbff'), hex('#0e203d'), hex('#213e63')
  ];
  const CX = 40, CY = 50, H = 15, TH = 8, VH = 24;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N, ph = t * TAU / N;
    col.fill(0); data.fill(0);
    const sky = (x, y, z) => {
      let c = dither(x, y, 1 - z / VH, [C[2], C[3], C[4]]);
      const h = h2(x, y);
      if (h > 0.96 && z > 4) c = (((t >> 2) + Math.floor(h * 100)) % 5 === 0) ? C[5] : C[6];
      return c;
    };
    drawCorner(CX, CY, H, TH, VH, 2, {
      rimTop: C[9], rimL: C[8], rimR: C[7], slabRimL: C[12], slabRimR: C[11],
      wallL: (u, z, x, y) => sky(x, y, z),
      wallR: (v, z, x, y) => sky(x, y, z),
      top: (u, v, x, y) => {
        const w = Math.sin((u + v) * 0.72 + ph + (v - u) * 0.25);
        if (Math.hypot(u, v) < 10 && w > 0.35) return w > 0.7 ? C[9] : C[8];
        if (w > 0.82) return C[12];
        return C[11];
      },
      sideL: (v, d) => d < 2 ? C[12] : C[11],
      sideR: (u, d) => d < 2 ? C[11] : C[1]
    });
    // Crystalline sharp faceted iceberg with distinct sunlit left & shaded right crystal faces
    isoTerrain(CX, CY, -11, 8, -11, 8, (u, v) => {
      const p1 = Math.max(0, 19 - Math.max(Math.abs(u + 1.5) * 1.9, Math.abs(v + 1.5) * 1.8) - Math.hypot(u + 1.5, v + 1.5) * 0.5);
      const p2 = Math.max(0, 11 - Math.hypot((u - 3.5) * 1.5, (v + 3) * 1.6));
      return Math.max(p1, p2);
    }, (u, v, z, h, hu, hv) => {
      const isRight = (v - u) > Math.sin(z * 0.25) * 0.8;
      if (z >= h - 1.1) return isRight ? C[9] : C[10];
      if (!isRight) return z > h - 6 ? C[10] : C[9];
      return z > h - 5 ? C[8] : C[7];
    }, 0.5);
    flushOutline(C[1]);
    return canvas;
  };

})();
return iceberg_starry_sea_iso;
},
function(){
const misty_harbor_dawn_iso = (() => {
  // 朝霧の港町遠景 (iso) 12fps・48コマ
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
    hex('#1e2430'), hex('#61728a'), hex('#8b9eb5'), hex('#c4d2e0'),
    hex('#f0e2d6'), hex('#283445'), hex('#3f5066'), hex('#fff5b8'),
    hex('#2a3d54'), hex('#4f6b87'), hex('#a8bfcf')
  ];
  const CX = 40, CY = 50, H = 15, TH = 8, VH = 24;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N, ph = t * TAU / N;
    const on = (t % 24) < 10;
    col.fill(0); data.fill(0);
    drawCorner(CX, CY, H, TH, VH, 2, {
      rimTop: C[5], rimL: C[4], rimR: C[3], slabRimL: C[10], slabRimR: C[9],
      wallL: (u, z, x, y) => dither(x, y, 1 - z / VH, [C[2], C[3], C[4], C[5]]),
      wallR: (v, z, x, y) => dither(x, y, 1 - z / VH, [C[2], C[3], C[4], C[5]]),
      top: (u, v, x, y) => {
        const rip = Math.sin((u + v) * 0.9 + ph * 2 + (v - u) * 0.2);
        let c = dither(x, y, (u + v + 2 * H) / (4 * H), [C[10], C[9]]);
        if (on && Math.abs(v + 7) < 2.2 && rip > 0.1) c = C[8];
        else if (rip > 0.65) c = C[11];
        return c;
      },
      sideL: (v, d) => d < 2 ? C[10] : C[9],
      sideR: (u, d) => d < 2 ? C[9] : C[1]
    });
    // Stone jetty & lighthouse standing cleanly on left dock corner
    isoBox(CX, CY, -13, -13, 0, 5, -5, 3, C[7], C[7], C[6]);
    isoBox(CX, CY, -8, -11, 3, -4, -7, 15, C[4], C[7], C[6]);
    isoBox(CX, CY, -8.5, -11.5, 15, -3.5, -6.5, 18, C[6], C[6], C[1]);
    const [lx, ly] = isoXY(CX, CY, -6, -9, 16.5);
    if (on) {
      pglint(lx, ly, C[8], C[5]);
      for (let dx = 3; dx <= 15; dx++) {
        if ((dx & 1) === 0) pset(lx + dx, ly - Math.round(dx * 0.12), C[8]);
      }
    } else pset(lx, ly, C[5]);
    // Docked sailboat mast silhouettes on right side
    for (const [su, sv, mh] of [[-4, 5, 13], [4, 7, 15]]) {
      const [bx, by] = isoXY(CX, CY, su, sv, 0);
      isoBox(CX, CY, su - 2.6, sv - 1.2, 0, su + 2.6, sv + 1.2, 1.8, C[6], C[7], C[6]);
      pline(bx, by - 1, bx, by - mh, C[6]);
      pline(bx, by - mh + 2, bx + 4, by - 2, C[7]);
      pline(bx, by - mh + 3, bx - 4, by - 2, C[7]);
    }
    flushOutline(C[1]);
    return canvas;
  };

})();
return misty_harbor_dawn_iso;
},
function(){
const sunlit_coral_shallows_iso = (() => {
  // 光差し込む珊瑚の海 (iso) 12fps・48コマ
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
    hex('#0b2429'), hex('#0e5463'), hex('#1a8c8f'), hex('#47cfb8'),
    hex('#9ef7e3'), hex('#e6fff9'), hex('#243d45'), hex('#e05c70'),
    hex('#f7944d'), hex('#f7d65e')
  ];
  const CX = 40, CY = 50, H = 15, TH = 8, VH = 24;
  function coral(u, v, h, c) {
    const [bx, by] = isoXY(CX, CY, u, v, 0);
    pline(bx, by, bx, by - h, c);
    pline(bx, by - Math.floor(h * 0.45), bx - 3, by - Math.floor(h * 0.8), c);
    pline(bx, by - Math.floor(h * 0.6), bx + 3, by - h, c);
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N, ph = t * TAU / N;
    const rs = Math.sin(ph) * 2.5;
    col.fill(0); data.fill(0);
    const waterWall = (x, y, z) => {
      let c = dither(x, y, 1 - z / VH, [C[5], C[4], C[3], C[2]]);
      if (z > VH - 2.5 + Math.sin(x * 0.3 + ph) * 0.8) c = z > VH - 1.2 ? C[6] : C[5];
      const u = x - (VH - z) * 0.34 - rs;
      if ((u > 28 && u < 33) || (u > 43 && u < 47)) {
        if (bm(x, y) > 6) c = (u > 29.5 && u < 31.5) ? C[6] : C[5];
      }
      return c;
    };
    drawCorner(CX, CY, H, TH, VH, 2, {
      rimTop: C[6], rimL: C[5], rimR: C[3], slabRimL: C[7], slabRimR: C[1],
      wallL: (u, z, x, y) => waterWall(x, y, z),
      wallR: (v, z, x, y) => waterWall(x, y, z),
      top: (u, v, x, y) => {
        const ca = Math.sin(u * 0.6 + ph) * Math.cos(v * 0.6 - ph);
        return ca > 0.65 ? C[5] : C[7];
      },
      sideL: (v, d) => d < 2 ? C[3] : C[7],
      sideR: (u, d) => d < 2 ? C[2] : C[1]
    });
    coral(-7, -2, 10, C[8]);
    coral(-2, 7, 8, C[10]);
    coral(7, -4, 11, C[9]);
    coral(6, 6, 9, C[8]);
    // Tiny rising silver air bubbles
    for (let i = 0; i < 6; i++) {
      const p = ((t + i * 8) % 48) / 47;
      const bx = 26 + i * 6 + Math.round(Math.sin(p * Math.PI * 3 + i) * 1.8);
      const by = 52 - Math.floor(p * 30);
      pset(bx, by, C[6]);
      if (i % 2 === 0) pset(bx + 1, by, C[5]);
    }
    flushOutline(C[1]);
    return canvas;
  };

})();
return sunlit_coral_shallows_iso;
},
function(){
const himalayan_snow_peaks_iso = (() => {
  // 雪嶺のヒマラヤ遠景 (iso) 12fps・48コマ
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
    hex('#142038'), hex('#12409c'), hex('#286bc7'), hex('#7cbdf5'),
    hex('#2d4978'), hex('#6182b3'), hex('#b8d4f0'), hex('#ffffff')
  ];
  const CX = 40, CY = 50, H = 15, TH = 8, VH = 24;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N, ph = t * TAU / N;
    col.fill(0); data.fill(0);
    const sky = (x, y, z) => dither(x, y, 1 - z / VH, [C[2], C[3], C[4]]);
    drawCorner(CX, CY, H, TH, VH, 2, {
      rimTop: C[8], rimL: C[4], rimR: C[3], slabRimL: C[7], slabRimR: C[5],
      wallL: (u, z, x, y) => sky(x, y, z),
      wallR: (v, z, x, y) => sky(x, y, z),
      top: () => C[7],
      sideL: (v, d) => d < 2 ? C[7] : d < 5 ? C[6] : C[5],
      sideR: (u, d) => d < 2 ? C[6] : C[5]
    });
    // Razor-sharp Himalayan towering peaks
    isoTerrain(CX, CY, -14, 13, -14, 13, (u, v) => {
      const p1 = Math.max(0, 22 - Math.max(Math.abs(u + 3) * 1.4, Math.abs(v + 3) * 1.4) * 1.2 - Math.hypot(u + 3, v + 3) * 0.45);
      const p2 = Math.max(0, 15 - Math.hypot((u + 9) * 1.15, (v - 6) * 1.15));
      const p3 = Math.max(0, 15 - Math.hypot((u - 6) * 1.15, (v + 9) * 1.15));
      return Math.max(p1, p2, p3);
    }, (u, v, z, h, hu, hv) => {
      if (hu >= hv) return (z % 6 === 0 && h < 12) ? C[7] : C[8];
      return z > h - 3 ? C[7] : ((Math.round(u + v)) & 1) === 0 ? C[6] : C[5];
    }, 0.5);
    // Spindrift snow plume blowing right from main summit
    const [sx, sy] = isoXY(CX, CY, -3, -3, 21.5);
    for (let dx = 1; dx <= 19; dx++) {
      const py = sy + Math.round(Math.sin(dx * 0.35 - ph * 2) * 1.1 + dx * 0.08);
      if (((dx - (t >> 1)) & 3) !== 3) pset(sx + dx, py, dx < 10 ? C[8] : C[7]);
      if (dx < 12 && (dx & 1) === 0) pset(sx + dx, py + 1, C[7]);
    }
    if ((t % 12) < 4) pglint(sx - 5, sy + 10, C[8], C[7]);
    flushOutline(C[1]);
    return canvas;
  };

})();
return himalayan_snow_peaks_iso;
},
function(){
const mars_red_horizon_iso = (() => {
  // 火星の赤砂地平線 (iso) 12fps・48コマ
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
    hex('#241414'), hex('#614042'), hex('#a86452'), hex('#e39c76'),
    hex('#4f1d17'), hex('#8f3422'), hex('#c7542e'), hex('#e87e45'),
    hex('#b8d8ff'), hex('#ffffff'), hex('#f2b38c')
  ];
  const CX = 40, CY = 50, H = 15, TH = 8, VH = 24;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N, ph = t * TAU / N;
    const halo = Math.sin(ph) > 0 ? 4.4 : 3.7;
    const off = (t / N) * 56;
    col.fill(0); data.fill(0);
    const sky = (x, y, z) => {
      let c = dither(x, y, 1 - z / VH, [C[2], C[3], C[4]]);
      const d = Math.hypot(x - CX, z - 8);
      if (d <= 2.5) c = C[10];
      else if (d <= halo) c = C[9];
      return c;
    };
    drawCorner(CX, CY, H, TH, VH, 2, {
      rimTop: C[4], rimL: C[3], rimR: C[2], slabRimL: C[7], slabRimR: C[5],
      wallL: (u, z, x, y) => sky(x, y, z),
      wallR: (v, z, x, y) => sky(x, y, z),
      top: (u, v, x, y) => {
        const dune = Math.sin(u * 0.25 + v * 0.2) * 0.2;
        return dither(x, y, Math.max(0, Math.min(1, (u + v + 2 * H) / (4 * H) * 0.7 + dune)), [C[8], C[7], C[6]]);
      },
      sideL: (v, d) => d < 2 ? C[8] : d < 5 ? C[7] : C[6],
      sideR: (u, d) => d < 2 ? C[7] : d < 5 ? C[6] : C[5]
    });
    // Distant mesas & rusty Martian boulders
    isoBox(CX, CY, -13, -12, 0, -8, -4, 4.5, C[8], C[7], C[5]);
    isoBox(CX, CY, -13, 5, 0, -9, 12, 5.2, C[8], C[7], C[5]);
    isoBox(CX, CY, 4, -5, 0, 9, 0, 3.2, C[8], C[7], C[5]);
    isoBox(CX, CY, 7, 5, 0, 12, 10, 4.0, C[7], C[6], C[5]);
    // Thin reddish dust ribbon drifting right along horizon
    for (let i = 0; i < 16; i++) {
      const dx = 14 + (Math.floor(h2(i, 4) * 52) + Math.floor(off)) % 52;
      const dy = 34 + (i % 4);
      if (pget(dx, dy)) { pset(dx, dy, C[11]); pset(dx + 1, dy, C[11]); }
    }
    flushOutline(C[1]);
    return canvas;
  };

})();
return mars_red_horizon_iso;
},
function(){
const alien_ring_horizon_iso = (() => {
  // 環の惑星を望む地平 (iso) 12fps・48コマ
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
    hex('#110c1c'), hex('#0b0d1f'), hex('#191e40'), hex('#ffffff'),
    hex('#8499c7'), hex('#28628c'), hex('#479cc4'), hex('#84d6f0'),
    hex('#d9f7ff'), hex('#58a8c7'), hex('#261b38'), hex('#493463'),
    hex('#785999')
  ];
  const CX = 40, CY = 50, H = 15, TH = 8, VH = 24;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const gp = (t / N) * TAU;
    col.fill(0); data.fill(0);
    const sky = (x, y, z) => {
      let c = dither(x, y, 1 - z / VH, [C[2], C[2], C[3]]);
      const h = h2(x, y);
      if (h > 0.962) c = (((t >> 2) + Math.floor(h * 100)) % 5 === 0) ? C[4] : C[5];
      return c;
    };
    drawCorner(CX, CY, H, TH, VH, 2, {
      rimTop: C[13], rimL: C[12], rimR: C[11], slabRimL: C[12], slabRimR: C[11],
      wallL: (u, z, x, y) => sky(x, y, z),
      wallR: (v, z, x, y) => sky(x, y, z),
      top: (u, v) => {
        const cr = Math.hypot(u - 3, v - 2);
        if (cr < 3.8 && cr > 2.6) return C[13];
        return ((Math.floor(u) + Math.floor(v)) & 1) === 0 ? C[12] : C[11];
      },
      sideL: (v, d) => d < 2 ? C[13] : d < 5 ? C[12] : C[11],
      sideR: (u, d) => d < 2 ? C[12] : C[11]
    });
    // Giant tilted ringed gas giant floating prominently over the purple moon
    const drawRing = (front) => {
      for (let y = 14; y <= 46; y++) {
        for (let x = 14; x <= 66; x++) {
          const dx = x - CX, dy = y - 28;
          const rx = dx * 0.9 - dy * 0.43;
          const ry = (dx * 0.43 + dy * 0.9) * 3.1;
          if ((front && ry < 0) || (!front && ry >= 0)) continue;
          const d = Math.hypot(rx, ry);
          if (d >= 13 && d <= 22 && Math.abs(d - 17) > 1.0) {
            const lit = Math.cos(Math.atan2(ry, rx) - gp) > 0.72;
            pset(x, y, lit ? C[4] : d > 18.5 ? C[9] : C[10]);
          }
        }
      }
    };
    drawRing(false);
    for (let y = 18; y <= 38; y++) {
      for (let x = 30; x <= 50; x++) {
        const dx = x - CX, dy = y - 28;
        if (dx * dx + dy * dy <= 100) {
          const band = Math.sin(dy * 0.6 + dx * 0.14) * 0.2;
          const lit = (-dx * 0.65 - dy * 0.55) / 10 + band;
          pset(x, y, lit > 0.35 ? C[8] : lit > -0.25 ? C[7] : C[6]);
        }
      }
    }
    drawRing(true);
    flushOutline(C[1]);
    return canvas;
  };

})();
return alien_ring_horizon_iso;
},
function(){
const neon_rain_alley_bg_iso = (() => {
  // 雨夜のサイバー路地遠景 (iso) 12fps・48コマ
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
    hex('#0d0b18'), hex('#141226'), hex('#242042'), hex('#3a3461'),
    hex('#ff4fa3'), hex('#ffb8de'), hex('#36e3ff'), hex('#c7f8ff'),
    hex('#242c47'), hex('#9cb8d4')
  ];
  const CX = 40, CY = 50, H = 15, TH = 8, VH = 24;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N, ph = t * TAU / N;
    const blink = (t % 24) < 18;
    col.fill(0); data.fill(0);
    drawCorner(CX, CY, H, TH, VH, 2, {
      rimTop: C[4], rimL: C[3], rimR: C[2], slabRimL: C[9], slabRimR: C[2],
      wallL: (u, z, x, y) => dither(x, y, 1 - z / VH, [C[2], C[3]]),
      wallR: (v, z, x, y) => dither(x, y, 1 - z / VH, [C[2], C[3]]),
      top: (u, v) => {
        const rip = Math.sin((u + v) * 0.9 + ph * 2);
        if (Math.abs(v - u) < 6.5) {
          if (v - u < -1 && rip > 0.15) return C[5];
          if (v - u > 1 && rip > 0.15) return C[7];
        }
        return C[9];
      },
      sideL: (v, d) => d < 2 ? C[4] : C[9],
      sideR: (u, d) => d < 2 ? C[3] : C[2]
    });
    // Left & right 3D dark skyscrapers enclosing a neon-drenched iso street
    isoBox(CX, CY, -14, -14, 0, -4, -6, 22, C[4], C[3], C[2]);
    isoBox(CX, CY, -2, -14, 0, 12, -7, 17, C[4], C[3], C[2]);
    isoBox(CX, CY, -14, -4, 0, -7, 12, 19, C[4], C[3], C[2]);
    // Glowing pink & cyan vertical neon sign bars (no text!)
    isoBox(CX, CY, 1, -6.9, 6, 3.8, -5.8, 15, C[6], blink ? C[6] : C[5], C[5]);
    isoBox(CX, CY, 6, -6.9, 3, 8, -5.8, 11, C[8], C[8], C[7]);
    isoBox(CX, CY, -6.9, 0, 5, -5.8, 2.8, 16, C[8], C[7], C[8]);
    isoBox(CX, CY, -6.9, 5.5, 2, -5.8, 7.6, 10, C[6], C[5], C[6]);
    // Slanted falling rain streaks
    for (let i = 0; i < 24; i++) {
      const rx = 14 + (Math.floor(h2(i, 6) * 52) - t * 2 + 520) % 52;
      const ry = 16 + (Math.floor(h2(i, 12) * 44) + t * 3) % 44;
      if (pget(rx, ry) && pget(rx - 1, ry + 2)) pline(rx, ry, rx - 1, ry + 2, C[10]);
    }
    flushOutline(C[1]);
    return canvas;
  };

})();
return neon_rain_alley_bg_iso;
}
]);
