window.pixelBatch("3511-iso",[
function(){
const plane_window_clouds_iso = (() => {
  // 機窓から望む青空雲海 (iso) 12fps・48コマ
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
    hex('#22293b'), hex('#9da9bf'), hex('#ced6e3'), hex('#edf1f7'),
    hex('#ffffff'), hex('#0e2d6e'), hex('#1e54ab'), hex('#4d8ee0'),
    hex('#9ecdf7'), hex('#cfdef0'), hex('#9eb3cf'), hex('#8491a6'),
    hex('#e8f2ff')
  ];
  const CX = 37, CY = 40, W = 19, HZ = 25, D = 7;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const off = (t / N) * 34;
    col.fill(0); data.fill(0);
    const inOuter = (u, z) => rrectIn(u, z, -W, -HZ, W, HZ, 16);
    const inOpen = (u, z) => rrectIn(u, z, -W + 5, -HZ + 5, W - 5, HZ - 5, 11);
    drawIsoWallFrame(CX, CY, W, HZ, D, {
      inOuter, inOpen,
      topCol: () => C[5],
      sideCol: (u, z, d) => d > 4 ? C[12] : C[2],
      outerCol: (u, z) => {
        if (!rrectIn(u, z, -W + 4, -HZ + 4, W - 4, HZ - 4, 12)) return z > HZ - 4 ? C[5] : z < -HZ + 4 ? C[3] : C[4];
        return C[2];
      },
      revealSide: (u, z, d) => d < 2 ? C[12] : C[2],
      revealTop: (u, z, d) => d < 2 ? C[3] : C[4],
      paneFn: (u, z, x, y) => {
        let c;
        if (z > -4) {
          c = dither(x, y, 1 - (z + 4) / 24, [C[6], C[7], C[8], C[9]]);
        } else c = C[9];
        // Billowing cloud carpet scrolling backward
        const ridge = -3.5 + Math.sin((u + off) * 0.35) * 1.5 + Math.cos((u + off) * 0.65) * 0.9;
        if (z <= ridge) {
          const d = ridge - z;
          const puff = Math.sin((u + off) * 0.4) + Math.cos(z * 0.55);
          c = d < 2.8 ? C[5] : puff > 0.1 ? C[5] : d < 8 ? C[10] : C[11];
        }
        // Curved airplane wing + engine fairing peeking cleanly from right side
        if (u >= 0 && u <= 15) {
          const wz = -8 - u * 0.22;
          const th = u > 9 ? 2.8 : 1.9;
          if (z <= wz && z >= wz - th) c = z > wz - 1.1 ? C[5] : C[12];
          if (Math.hypot((u - 8) / 2.6, (z - (wz - 2.2)) / 1.5) <= 1) c = u < 7 ? C[5] : C[12];
        }
        if ((t % 16) < 5 && Math.hypot(u - 1, z + 8) < 1.8) c = C[5];
        // Tiny bleed-air pinhole near bottom of pane
        if (Math.abs(u) < 0.8 && Math.abs(z + 17) < 0.8) c = C[1];
        return c;
      }
    });
    flushOutline(C[1]);
    return canvas;
  };

})();
return plane_window_clouds_iso;
},
function(){
const rainy_cafe_window_iso = (() => {
  // 雨粒の窓辺と街灯り (iso) 12fps・48コマ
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
    hex('#1a1216'), hex('#2e1b18'), hex('#543225'), hex('#804f36'),
    hex('#12192e'), hex('#1c2a4a'), hex('#2a406b'), hex('#ff9638'),
    hex('#ffd369'), hex('#57b2f2'), hex('#b8e3ff'), hex('#6c94bd')
  ];
  const CX = 37, CY = 40, W = 24, HZ = 20, D = 7;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N, ph = t * TAU / N;
    const pulse = Math.sin(ph) * 0.5 + 0.5;
    col.fill(0); data.fill(0);
    const bokeh = [
      [-11, 6, 4.5, C[8], C[9]], [-2, -2, 3.8, C[10], C[11]],
      [7, 7, 4.8, C[8], C[9]], [13, -3, 3.9, C[8], C[9]],
      [-8, -9, 4.0, C[10], C[11]], [4, -10, 3.8, C[8], C[9]]
    ];
    const inOuter = (u, z) => rrectIn(u, z, -W, -HZ, W, HZ, 3);
    const inOpen = (u, z) => rrectIn(u, z, -W + 5, -HZ + 5, W - 5, HZ - 5, 2);
    drawIsoWallFrame(CX, CY, W, HZ, D, {
      inOuter, inOpen,
      topCol: () => C[4],
      sideCol: (u, z, d) => d > 4 ? C[1] : C[2],
      outerCol: (u, z) => z > HZ - 3 ? C[4] : z < -HZ + 3 ? C[2] : C[3],
      revealSide: (u, z, d) => d < 2 ? C[2] : C[1],
      revealTop: (u, z, d) => d < 2 ? C[4] : C[3],
      paneFn: (u, z, x, y) => {
        let c = dither(x, y, 1 - (z + HZ) / (2 * HZ), [C[5], C[6], C[7], C[5]]);
        // Dark city silhouette
        if ((u < -8 && z < 8) || (u > 9 && z < 11) || (u > -5 && u < 3 && z < 0)) c = C[5];
        for (let i = 0; i < bokeh.length; i++) {
          const [bu, bz, br, co, ci] = bokeh[i];
          const r = br + (i % 2 === 0 ? pulse * 0.6 : Math.sin(ph + i * 1.4) * 0.4);
          const d = Math.hypot(u - bu, z - bz);
          if (d <= r * 0.5) c = ci;
          else if (d <= r * 0.85) c = co;
          else if (d <= r && ((x + y) & 1) === 0) c = co;
        }
        return c;
      },
      postFn: () => {
        // Sliding raindrops & wet glass trails along iso pane coords
        for (let i = 0; i < 8; i++) {
          const u = -16 + Math.floor(h2(i, 4) * 32);
          const sp = 1 + (i % 2);
          const zTop = 13 - ((Math.floor(h2(i, 12) * 28) + t * sp) % 28);
          const px = CX + u, py = CY + u * 0.5 - zTop;
          for (let tr = 1; tr <= 5; tr++) if ((tr & 1) === 0 && py - tr > 18) pset(px, py - tr, C[12]);
          pset(px, py, C[11]); pset(px, py + 1, C[11]); pset(px + 1, py, C[12]);
        }
        // Protruding warm wooden sill ledge
        for (let u = -W + 1; u <= W - 1; u++) {
          const sx = CX + u, sy = CY + u * 0.5 + HZ - 3;
          pset(sx, sy, C[4]); pset(sx - 1, sy + 1, C[4]);
          pset(sx - 1, sy + 2, C[3]); pset(sx, sy + 2, C[2]);
        }
      }
    });
    flushOutline(C[1]);
    return canvas;
  };

})();
return rainy_cafe_window_iso;
},
function(){
const porthole_blue_sea_iso = (() => {
  // 船窓の青い水平線 (iso) 12fps・48コマ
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
    hex('#241812'), hex('#63411e'), hex('#a87528'), hex('#e3b242'),
    hex('#fff0a8'), hex('#2b7de0'), hex('#72baf5'), hex('#c7ebff'),
    hex('#0d4c8a'), hex('#1e77ba'), hex('#4db2db'), hex('#ffffff')
  ];
  const CX = 37, CY = 40, R = 28, Ri = 19, D = 8;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N, ph = t * TAU / N;
    const roll = Math.sin(ph) * 0.14, heave = Math.sin(ph) * 2.0;
    col.fill(0); data.fill(0);
    const inOuter = (u, z) => Math.hypot(u, z) <= R;
    const inOpen = (u, z) => Math.hypot(u, z) <= Ri;
    drawIsoWallFrame(CX, CY, R, R, D, {
      inOuter, inOpen,
      topCol: () => C[5],
      sideCol: (u, z, d) => d > 5 ? C[2] : C[3],
      outerCol: (u, z) => {
        const d = Math.hypot(u, z);
        if (d < Ri + 1.8 || d > R - 1.8) return C[2];
        const lit = -u * 0.6 + z * 0.8;
        return lit > 12 ? C[5] : lit > 2 ? C[4] : lit > -10 ? C[3] : C[2];
      },
      revealSide: (u, z, d) => d < 2 ? C[2] : C[3],
      revealTop: (u, z, d) => d < 2 ? C[3] : C[4],
      paneFn: (u, z, x, y) => {
        const hz = -1 + heave + u * roll;
        if (z > hz) {
          let c = dither(x, y, 1 - (z - hz) / 18, [C[6], C[7], C[8]]);
          if (Math.hypot((u + 6) / 1.4, z - 8) < 4 || Math.hypot((u + 2) / 1.2, z - 6.5) < 3.2) c = C[12];
          return c;
        }
        const v = Math.max(0, Math.min(1, (hz - z) / 18));
        let c = dither(x, y, v, [C[9], C[10], C[11]]);
        const rowH = Math.abs(Math.round(hz - z)) % (v < 0.4 ? 3 : 4) === 0;
        const wv = Math.sin((u - t * 0.9) * (0.42 - v * 0.14) + z * 2.0);
        if (rowH && wv > 0.52) c = C[12];
        return c;
      },
      postFn: () => {
        // 8 brass rivets around iso ring
        for (let i = 0; i < 8; i++) {
          const a = i * Math.PI / 4 + Math.PI / 8;
          const u = Math.cos(a) * 23.5, z = Math.sin(a) * 23.5;
          const rx = CX + u, ry = CY + u * 0.5 - z;
          pset(rx, ry, C[2]); pset(rx - 1, ry - 1, C[5]);
        }
      }
    });
    flushOutline(C[1]);
    return canvas;
  };

})();
return porthole_blue_sea_iso;
},
function(){
const cabin_window_snow_iso = (() => {
  // 山小屋窓の銀世界 (iso) 12fps・48コマ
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
    hex('#1e1416'), hex('#402418'), hex('#6e4028'), hex('#a8683a'),
    hex('#f5b856'), hex('#283c63'), hex('#5877a8'), hex('#9ab6db'),
    hex('#1e3b38'), hex('#315c4e'), hex('#d8e8fa'), hex('#ffffff')
  ];
  const CX = 37, CY = 40, W = 24, HZ = 20, D = 7;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N, ph = t * TAU / N;
    const warm = Math.sin(ph * 2) > 0.2;
    col.fill(0); data.fill(0);
    const inOuter = (u, z) => rrectIn(u, z, -W, -HZ, W, HZ, 2);
    const inOpen = (u, z) => rrectIn(u, z, -W + 5, -HZ + 5, W - 5, HZ - 5, 1);
    drawIsoWallFrame(CX, CY, W, HZ, D, {
      inOuter, inOpen,
      topCol: () => C[4],
      sideCol: (u, z, d) => d > 4 ? C[1] : C[2],
      outerCol: (u, z) => {
        if (warm && z < -HZ + 5 && u < -6) return C[5];
        return z > HZ - 3 || u < -W + 3 ? C[4] : z < -HZ + 3 || u > W - 3 ? C[2] : C[3];
      },
      revealSide: (u, z, d) => d < 2 ? C[2] : C[3],
      revealTop: (u, z, d) => d < 2 ? C[4] : C[3],
      paneFn: (u, z, x, y) => {
        let c = dither(x, y, 1 - (z + HZ) / (2 * HZ), [C[6], C[7], C[8], C[11]]);
        // Snow-dusted fir trees outside
        for (const [fu, topZ, w] of [[-10, 12, 6.5], [10, 14, 7.5], [0, 7, 5.5]]) {
          if (z <= topZ && z >= -14) {
            const dz = topZ - z, tier = Math.floor(dz) % 6;
            const hw = (dz / 26) * w + (tier < 3 ? tier * 0.7 : 1.5);
            if (Math.abs(u - fu) <= hw) c = tier < 2 ? C[12] : tier === 2 ? C[11] : u < fu ? C[10] : C[9];
          }
        }
        // 3D beveled cross-mullion bars
        if (Math.abs(u) <= 1.6 || Math.abs(z) <= 1.6) {
          c = (u < -0.6 || z > 0.6) ? C[4] : (u > 0.8 || z < -0.8) ? C[2] : C[3];
        }
        return c;
      },
      postFn: () => {
        // Falling snowflakes
        for (let i = 0; i < 20; i++) {
          const u = -16 + (Math.floor(h2(i, 3) * 32) + Math.floor(t * 0.6) + 320) % 32;
          const z = 13 - (Math.floor(h2(i, 8) * 26) + Math.floor(t * (i % 2 ? 1.0 : 0.7))) % 26;
          if (Math.abs(u) > 1.8 && Math.abs(z) > 1.8) {
            pset(CX + u, CY + u * 0.5 - z, C[12]);
          }
        }
        // Soft snow pillow perched cleanly along protruding sill
        for (let u = -W + 4; u <= W - 4; u++) {
          const sx = CX + u, sy = CY + u * 0.5 + HZ - 3;
          const sh = Math.round(1.6 + Math.sin(u * 0.3) * 0.8);
          for (let k = 0; k <= sh; k++) pset(sx - 1, sy - k, k === sh ? C[12] : C[11]);
          pset(sx - 1, sy + 1, warm && u < -8 ? C[5] : C[4]);
          pset(sx, sy + 2, C[2]);
        }
      }
    });
    flushOutline(C[1]);
    return canvas;
  };

})();
return cabin_window_snow_iso;
},
function(){
const sleeper_train_night_iso = (() => {
  // 寝台列車の星空車窓 (iso) 12fps・48コマ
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
    hex('#0e101c'), hex('#1e2438'), hex('#3a4461'), hex('#5d6c91'),
    hex('#0c1530'), hex('#172854'), hex('#243d75'), hex('#fff4c4'),
    hex('#d9e6ff'), hex('#7d97cc'), hex('#0d1724'), hex('#ffbd54')
  ];
  const CX = 37, CY = 40, W = 25, HZ = 20, D = 7;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const off = (t / N) * 56;
    col.fill(0); data.fill(0);
    const inOuter = (u, z) => rrectIn(u, z, -W, -HZ, W, HZ, 7);
    const inOpen = (u, z) => rrectIn(u, z, -W + 5, -HZ + 5, W - 5, HZ - 5, 5);
    drawIsoWallFrame(CX, CY, W, HZ, D, {
      inOuter, inOpen,
      topCol: () => C[4],
      sideCol: (u, z, d) => d > 4 ? C[1] : C[2],
      outerCol: (u, z) => z > HZ - 3 ? C[4] : z < -HZ + 3 ? C[2] : C[3],
      revealSide: (u, z, d) => d < 2 ? C[2] : C[1],
      revealTop: (u, z, d) => d < 2 ? C[4] : C[3],
      paneFn: (u, z, x, y) => {
        if (z > 10.5) return (Math.round(z) & 1) ? C[3] : C[2]; // pleated blind header
        let c = dither(x, y, 1 - (z + 4) / 15, [C[5], C[6], C[7]]);
        const h = h2(Math.round(u + 40), Math.round(z + 40));
        if (h > 0.945 && z > -2) c = (((t >> 2) + Math.floor(h * 100)) % 5 === 0) ? C[9] : C[10];
        if (Math.hypot(u - 8, z - 4) <= 4.3 && Math.hypot(u - 10.2, z - 5.1) > 4.0) c = C[8];
        // Scrolling dark pine forest & warm distant town lights
        const wx = u + off;
        const th = -3 + Math.abs(Math.sin(wx * 0.25)) * 5.2 + Math.abs(Math.cos(wx * 0.6)) * 2.1;
        if (z <= th) {
          c = C[11];
          const iw = Math.round(wx);
          if (Math.abs(iw % 19) === 0 && Math.abs(z + 6) < 0.7) c = C[12];
          if (Math.abs(iw % 29) === 7 && Math.abs(z + 8) < 0.7) c = C[12];
        }
        return c;
      }
    });
    flushOutline(C[1]);
    return canvas;
  };

})();
return sleeper_train_night_iso;
},
function(){
const savannah_golden_dusk_iso = (() => {
  // 黄金のサバンナ夕景 (iso) 12fps・48コマ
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
    hex('#1e1217'), hex('#6b2126'), hex('#b53b26'), hex('#e66f2b'),
    hex('#f7a838'), hex('#ffd96e'), hex('#e03f26'), hex('#ff7b3b'),
    hex('#472219'), hex('#80401f'), hex('#c47227'), hex('#1d1112')
  ];
  const CX = 40, CY = 50, H = 15, TH = 8, VH = 24;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N, ph = t * TAU / N;
    const cOff = (t / N) * 56;
    col.fill(0); data.fill(0);
    const sky = (x, y, z) => {
      let c = dither(x, y, 1 - z / VH, [C[2], C[3], C[4], C[5], C[6]]);
      const sd = Math.hypot(x - 36, z - 6);
      if (sd <= 8.5) c = z > 9 ? C[8] : C[7];
      // Thin drifting dusk cloud streaks crossing the sun
      for (const [bx, bz, len] of [[8, 12, 14], [32, 7, 12], [50, 4, 15]]) {
        const sx = 12 + ((bx - cOff + 112) % 56);
        if (Math.abs(z - bz) < 1.1 && ((x >= sx && x <= sx + len) || (x >= sx - 56 && x <= sx - 56 + len))) c = C[4];
      }
      return c;
    };
    drawCorner(CX, CY, H, TH, VH, 2, {
      rimTop: C[6], rimL: C[5], rimR: C[9], slabRimL: C[10], slabRimR: C[9],
      wallL: (u, z, x, y) => sky(x, y, z),
      wallR: (v, z, x, y) => sky(x, y, z),
      top: (u, v, x, y) => dither(x, y, (u + v + 2 * H) / (4 * H), [C[11], C[10], C[9]]),
      sideL: (v, d) => d < 2 ? C[11] : d < 5 ? C[10] : C[9],
      sideR: (u, d) => d < 2 ? C[10] : d < 5 ? C[9] : C[1]
    });
    // Sparse warm golden-lit swaying savannah grass tufts (keeps red sun & acacia cleanly framed!)
    for (let u = -12; u <= 12; u += 5) {
      for (let v = -12; v <= 12; v += 5) {
        if ((Math.abs(u + v) % 4) === 1) continue;
        const [gx, gy] = isoXY(CX, CY, u, v, 0);
        const sw = Math.round(Math.sin(ph + u * 0.4 + v * 0.25) * 1.1);
        pline(gx, gy, gx + sw, gy - 3, (u + v > 4) ? C[12] : C[10]);
        pset(gx + sw, gy - 3, C[11]);
      }
    }
    // Iconic flat-topped swaying acacia tree
    const [tx, ty] = isoXY(CX, CY, 1, 6, 0);
    const ts = Math.round(Math.sin(ph) * 1.0);
    pline(tx, ty, tx - 2, ty - 16, C[12]);
    pline(tx + 1, ty, tx - 1, ty - 16, C[12]);
    pline(tx - 1, ty - 11, tx - 10 + ts, ty - 20, C[12]);
    pline(tx, ty - 11, tx + 9 + ts, ty - 19, C[12]);
    pline(tx - 1, ty - 14, tx - 2 + ts, ty - 21, C[12]);
    pell(tx - 1 + ts, ty - 21, 14, 2.8, C[12]);
    pell(tx - 7 + ts, ty - 20, 8, 2.0, C[12]);
    pell(tx + 6 + ts, ty - 20, 7, 1.9, C[12]);
    flushOutline(C[1]);
    return canvas;
  };

})();
return savannah_golden_dusk_iso;
},
function(){
const fjord_emerald_bay_iso = (() => {
  // フィヨルドの碧い入り江 (iso) 12fps・48コマ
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
    hex('#141f24'), hex('#6190ab'), hex('#9bc0cf'), hex('#ddebf0'),
    hex('#263332'), hex('#3f524c'), hex('#607569'), hex('#849c85'),
    hex('#0e454a'), hex('#1d6f70'), hex('#47a89c'), hex('#e6f7fa'),
    hex('#9ed4de')
  ];
  const CX = 40, CY = 50, H = 15, TH = 8, VH = 24;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N, ph = t * TAU / N;
    col.fill(0); data.fill(0);
    const sky = (x, y, z) => {
      let c = dither(x, y, 1 - z / VH, [C[2], C[3], C[4]]);
      const mh = Math.max(0, 9 - Math.abs(x - CX) * 0.65);
      if (z < mh) c = z > mh - 2 ? C[4] : C[6];
      return c;
    };
    drawCorner(CX, CY, H, TH, VH, 2, {
      rimTop: C[8], rimL: C[6], rimR: C[5], slabRimL: C[11], slabRimR: C[9],
      wallL: (u, z, x, y) => sky(x, y, z),
      wallR: (v, z, x, y) => sky(x, y, z),
      top: (u, v, x, y) => {
        const rip = Math.sin((u + v) * 0.85 - ph * 2 + (v - u) * 0.14);
        let c = dither(x, y, (u + v + 2 * H) / (4 * H), [C[11], C[10], C[9]]);
        if (rip > 0.68) c = C[13];
        return c;
      },
      sideL: (v, d) => d < 2 ? C[11] : d < 5 ? C[10] : C[9],
      sideR: (u, d) => d < 2 ? C[10] : d < 5 ? C[9] : C[1]
    });
    // Towering rugged grey-green fjord cliffs flanking left & right leaving wide emerald channel open to sky!
    isoTerrain(CX, CY, -14.5, 14.5, -14.5, 14.5, (u, v) => {
      const side = v - u;
      const dist = side < -6.8 ? (-side - 6.8) : side > 6.8 ? (side - 6.8) : 0;
      if (dist <= 0 || (u < -8 && v < -8)) return 0;
      return Math.min(18, 4.5 + dist * 1.65 + Math.sin((u + v) * 0.45) * 1.2);
    }, (u, v, z, h, hu, hv) => {
      if (z >= h - 1.2) return C[8];
      if (Math.abs(hu) > 0.25) return hu > 0 ? C[7] : C[5];
      return hv > 0.25 ? C[6] : C[5];
    }, 0.5);
    // Thin animated waterfall plunging down left cliff inner face into fjord
    const [wx, wy] = isoXY(CX, CY, 3, -7.2, 13);
    for (let dy = 0; dy <= 13; dy++) {
      const drop = (dy - t) & 3;
      pset(wx, wy + dy, drop < 2 ? C[12] : C[13]);
      pset(wx + 1, wy + dy, drop === 1 ? C[13] : C[12]);
    }
    pell(wx + 0.5, wy + 13, Math.sin(ph * 2) > 0 ? 3 : 2, 1.4, C[12]);
    flushOutline(C[1]);
    return canvas;
  };

})();
return fjord_emerald_bay_iso;
},
function(){
const red_canyon_sunset_iso = (() => {
  // 赤岩渓谷の夕焼け (iso) 12fps・48コマ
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
    hex('#211218'), hex('#472552'), hex('#823964'), hex('#d46759'),
    hex('#ffad66'), hex('#4f1d1b'), hex('#802f22'), hex('#b84828'),
    hex('#db6e35'), hex('#f7a652'), hex('#fce0c7')
  ];
  const CX = 40, CY = 50, H = 15, TH = 8, VH = 24;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N, ph = t * TAU / N;
    const pulse = Math.sin(ph) * 0.5 + 0.5;
    col.fill(0); data.fill(0);
    const sky = (x, y, z) => dither(x, y, 1 - z / VH, [C[2], C[3], C[4], C[5]]);
    drawCorner(CX, CY, H, TH, VH, 2, {
      rimTop: C[10], rimL: C[8], rimR: C[7], slabRimL: C[8], slabRimR: C[6],
      wallL: (u, z, x, y) => sky(x, y, z),
      wallR: (v, z, x, y) => sky(x, y, z),
      top: (u, v) => {
        const s = Math.floor(Math.abs(u - v) * 0.6) % 3;
        return s === 0 ? C[8] : s === 1 ? C[7] : C[6];
      },
      sideL: (v, d) => d < 2 ? C[9] : d < 5 ? C[8] : C[7],
      sideR: (u, d) => d < 2 ? C[8] : d < 5 ? C[7] : C[6]
    });
    // Steep stepped terracotta canyon cliffs framing wide glowing valley opening to purple dusk sky
    isoTerrain(CX, CY, -14.5, 14.5, -14.5, 14.5, (u, v) => {
      const gap = Math.abs(v - u);
      if (gap < 8.5 || (u < -8 && v < -8)) return 0;
      const step = Math.floor((gap - 8.5) * 0.55);
      return Math.min(16, 4 + step * 3.0);
    }, (u, v, z, h, hu, hv) => {
      const band = Math.floor(z / 2.4) % 4;
      if (z >= h - 0.9) return pulse > 0.45 ? C[10] : C[9];
      if (hu > 0.1) return band === 0 ? C[9] : band === 1 ? C[8] : band === 2 ? C[7] : C[6];
      return band === 0 ? C[8] : band === 1 ? C[7] : C[6];
    }, 0.5);
    // Drifting thin white clouds weaving between canyon walls
    const cxw = Math.sin(ph) * 4;
    for (let x = 26; x <= 54; x++) {
      const w = Math.sin((x + cxw) * 0.25);
      if (w > 0.25 && (x & 1) === 0) pset(x, 34, C[11]);
      if (w < -0.35) pset(x, 38, C[11]);
    }
    flushOutline(C[1]);
    return canvas;
  };

})();
return red_canyon_sunset_iso;
},
function(){
const lavender_hill_breeze_iso = (() => {
  // ラベンダーの丘風景 (iso) 12fps・48コマ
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
    hex('#211833'), hex('#479cf0'), hex('#84c8fa'), hex('#cceeff'),
    hex('#ffffff'), hex('#4a6b38'), hex('#78a64e'), hex('#47286e'),
    hex('#7242ab'), hex('#a870de'), hex('#dab8ff')
  ];
  const CX = 40, CY = 50, H = 15, TH = 8, VH = 24;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N, ph = t * TAU / N;
    const cxw = ((t / N) * 58);
    col.fill(0); data.fill(0);
    const sky = (x, y, z) => {
      let c = dither(x, y, 1 - z / VH, [C[2], C[3], C[4]]);
      const ox = 12 + (cxw % 58);
      for (const bx of [ox, ox - 58]) {
        if (Math.hypot((x - bx) / 6.5, (z - 15) / 2.6) <= 1 || Math.hypot((x - bx - 4) / 4.0, (z - 14) / 2.0) <= 1) c = C[5];
      }
      return c;
    };
    drawCorner(CX, CY, H, TH, VH, 2, {
      rimTop: C[5], rimL: C[4], rimR: C[3], slabRimL: C[7], slabRimR: C[6],
      wallL: (u, z, x, y) => sky(x, y, z),
      wallR: (v, z, x, y) => sky(x, y, z),
      top: () => C[6],
      sideL: (v, d) => d < 2 ? C[7] : d < 5 ? C[6] : C[8],
      sideR: (u, d) => d < 2 ? C[6] : C[8]
    });
    // Gentle rolling hill packed with parallel waving purple lavender rows
    isoTerrain(CX, CY, -14.5, 14.5, -14.5, 14.5, (u, v) => {
      const hill = 1.2 + Math.max(0, 7.5 - ((u + 14) * 0.28 + Math.abs(v) * 0.14));
      const row = Math.sin((v - u * 0.08) * 1.45) > -0.15 ? 1.1 : 0;
      return hill + row;
    }, (u, v, z, h, hu, hv) => {
      const row = Math.sin((v - u * 0.08) * 1.45);
      const breeze = Math.sin((u + v) * 0.45 + ph * 2);
      if (row > -0.15) {
        if (z >= h - 1.0) return breeze > 0.55 ? C[11] : row > 0.45 ? C[10] : C[9];
        return C[8];
      }
      return z >= h - 0.9 ? C[7] : C[6];
    }, 0.5);
    flushOutline(C[1]);
    return canvas;
  };

})();
return lavender_hill_breeze_iso;
},
function(){
const alpine_flower_valley_iso = (() => {
  // アルプス花畑の谷 (iso) 12fps・48コマ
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
    hex('#1a2433'), hex('#286ec7'), hex('#6db0f0'), hex('#c4e6ff'),
    hex('#465d82'), hex('#8aa2c4'), hex('#dceafa'), hex('#ffffff'),
    hex('#24592c'), hex('#3f873a'), hex('#78b848'), hex('#ffe14a'),
    hex('#fff8e0')
  ];
  const CX = 40, CY = 50, H = 15, TH = 8, VH = 24;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N, ph = t * TAU / N;
    const cxw = (t / N) * 58;
    col.fill(0); data.fill(0);
    const sky = (x, y, z) => {
      let c = dither(x, y, 1 - z / VH, [C[2], C[3], C[4]]);
      const ox = 12 + (cxw % 58);
      for (const bx of [ox, ox - 58]) {
        if (Math.hypot((x - bx) / 7, (z - 16) / 1.9) <= 1) c = C[8];
      }
      return c;
    };
    drawCorner(CX, CY, H, TH, VH, 2, {
      rimTop: C[8], rimL: C[4], rimR: C[3], slabRimL: C[10], slabRimR: C[9],
      wallL: (u, z, x, y) => sky(x, y, z),
      wallR: (v, z, x, y) => sky(x, y, z),
      top: (u, v) => ((Math.floor(u) + Math.floor(v)) & 1) === 0 ? C[11] : C[10],
      sideL: (v, d) => d < 2 ? C[11] : d < 5 ? C[10] : C[9],
      sideR: (u, d) => d < 2 ? C[10] : C[9]
    });
    // Sharp snow-capped alpine peaks towering above green flower valley
    isoTerrain(CX, CY, -14.5, 10, -14.5, 10, (u, v) => {
      const p1 = Math.max(0, 17 - Math.hypot((u + 8) * 1.15, (v + 7) * 1.15));
      const p2 = Math.max(0, 13 - Math.hypot((u + 11) * 1.05, (v - 4) * 1.1));
      const p3 = Math.max(0, 12 - Math.hypot((u - 4) * 1.1, (v + 11) * 1.05));
      return Math.max(p1, p2, p3);
    }, (u, v, z, h, hu, hv) => {
      const lit = hu >= hv;
      if (h > 7.5 || z > h - 2.6) return lit ? C[8] : C[7];
      return lit ? C[6] : C[5];
    }, 0.5);
    // Swaying yellow and white alpine flowers in foreground meadow
    for (let i = 0; i < 20; i++) {
      const u = -2 + h2(i, 3) * 14, v = -2 + h2(i, 9) * 14;
      const [fx, fy] = isoXY(CX, CY, u, v, 0);
      const sw = Math.round(Math.sin(ph + i * 0.7) * 0.9);
      pset(fx + sw, fy, i % 2 === 0 ? C[12] : C[13]);
    }
    flushOutline(C[1]);
    return canvas;
  };

})();
return alpine_flower_valley_iso;
}
]);
