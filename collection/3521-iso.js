window.pixelBatch("3521-iso",[
function(){
const mirror_salt_flat_iso = (() => {
  // 天空を映す塩湖 (iso) 12fps・48コマ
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
    hex('#1e2b3d'), hex('#4793e0'), hex('#84c4f7'), hex('#ccebff'),
    hex('#f7fbff'), hex('#c7dffa'), hex('#dceeff'), hex('#a8d6fa')
  ];
  const CX = 40, CY = 50, H = 15, TH = 8, VH = 24;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const shift = (t / N) * 58;
    const rr = ((t % 24) / 24) * 10.5;
    col.fill(0); data.fill(0);
    const cloudHit = (px, py) => {
      for (const [bx, by, rw, rh] of [[14, 15, 8, 3.3], [42, 11, 7, 2.8]]) {
        const cx = 12 + ((bx + shift) % 58) - 4;
        for (const ox of [cx, cx - 58, cx + 58]) {
          if (Math.hypot((px - ox) / rw, (py - by) / rh) <= 1) return C[5];
          if (Math.hypot((px - ox - 1.5) / (rw * 0.72), (py - by + 1.4) / (rh * 0.55)) <= 1) return C[6];
        }
      }
      return 0;
    };
    drawCorner(CX, CY, H, TH, VH, 2, {
      rimTop: C[5], rimL: C[4], rimR: C[3], slabRimL: C[8], slabRimR: C[2],
      wallL: (u, z, x, y) => cloudHit(x, z) || dither(x, y, 1 - z / VH, [C[2], C[3], C[4]]),
      wallR: (v, z, x, y) => cloudHit(x, z) || dither(x, y, 1 - z / VH, [C[2], C[3], C[4], C[7]]),
      top: (u, v, x, y) => {
        const f = Math.max(0, Math.min(1, (u + v + 2 * H) / (4 * H)));
        let c = dither(x, y, f, [C[4], C[3], C[2]]);
        // Mirror reflected clouds gliding across flat salt lake surface
        const rz = (1 - f) * 20;
        const mc = cloudHit(x, rz);
        if (mc) c = mc;
        // Expanding tiny water ripple on shallow salt mirror
        const d = Math.hypot((u - 3) / 1.0, (v - 3) / 1.0);
        if (rr > 1 && Math.abs(d - rr) < 0.85) c = d < rr ? C[5] : C[8];
        return c;
      },
      sideL: (v, d) => d < 2 ? C[5] : d < 5 ? C[3] : C[2],
      sideR: (u, d) => d < 2 ? C[4] : d < 5 ? C[2] : C[1]
    });
    flushOutline(C[1]);
    return canvas;
  };

})();
return mirror_salt_flat_iso;
},
function(){
const tropical_lagoon_noon_iso = (() => {
  // 南国ラグーンの昼下がり (iso) 12fps・48コマ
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
    hex('#18303b'), hex('#227ce0'), hex('#6bc2f7'), hex('#c7f0ff'),
    hex('#ffffff'), hex('#b8dcf2'), hex('#12699c'), hex('#1ea8a8'),
    hex('#58e0c9'), hex('#a6f7e0'), hex('#e6d2a8'), hex('#fff0c7')
  ];
  const CX = 40, CY = 50, H = 15, TH = 8, VH = 24;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N, ph = t * TAU / N;
    const tide = Math.sin(ph) * 1.8;
    col.fill(0); data.fill(0);
    const sky = (x, y, z) => {
      let c = dither(x, y, 1 - z / VH, [C[2], C[3], C[4]]);
      // Cumulus cloud puff rising on right corner wall
      if (Math.hypot((x - 50) / 8, (z - 9) / 6) <= 1 || Math.hypot((x - 42) / 5.5, (z - 6) / 4) <= 1) c = C[5];
      else if (Math.hypot((x - 54) / 5.5, (z - 5) / 3.5) <= 1) c = C[6];
      if (Math.hypot((x - 24) / 6, (z - 7) / 3.5) <= 1) c = C[5];
      return c;
    };
    drawCorner(CX, CY, H, TH, VH, 2, {
      rimTop: C[5], rimL: C[4], rimR: C[3], slabRimL: C[9], slabRimR: C[7],
      wallL: (u, z, x, y) => sky(x, y, z),
      wallR: (v, z, x, y) => sky(x, y, z),
      top: (u, v, x, y) => {
        // Diagonal white-sand beach meeting clear turquoise lagoon
        const shore = 4.2 + Math.sin(v * 0.25) * 2.2 + tide;
        if (u > shore + 1.8) return u > shore + 5 ? C[12] : C[11];
        if (u > shore) return C[5];
        const f = Math.max(0, Math.min(1, (u + H) / Math.max(1, shore + H)));
        let c = dither(x, y, f, [C[7], C[8], C[9]]);
        const ca = Math.sin(u * 0.65 + ph) * Math.cos(v * 0.65 - ph);
        if (f > 0.35 && ca > 0.62) c = C[10];
        if (u > shore - 1.5 && ((x + y) & 1) === 0) c = C[10];
        return c;
      },
      sideL: (v, d) => d < 2 ? C[12] : d < 5 ? C[11] : C[7],
      sideR: (u, d) => {
        if (u > 6 + tide) return d < 2 ? C[12] : C[11];
        return d < 2 ? C[9] : d < 5 ? C[8] : C[7];
      }
    });
    flushOutline(C[1]);
    return canvas;
  };

})();
return tropical_lagoon_noon_iso;
},
function(){
const autumn_maple_lake_iso = (() => {
  // 紅葉と静かな湖畔 (iso) 12fps・48コマ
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
    hex('#24181e'), hex('#6193bd'), hex('#a8cce0'), hex('#e3eef0'),
    hex('#63758c'), hex('#8f2424'), hex('#cc3c29'), hex('#e87b27'),
    hex('#f7bf3b'), hex('#1e4d7a'), hex('#3978a8'), hex('#c77a52')
  ];
  const CX = 40, CY = 50, H = 15, TH = 8, VH = 24;
  function maple(u, v, r, c1, c2, h) {
    isoBox(CX, CY, u - 0.7, v - 0.7, 0, u + 0.7, v + 0.7, h, C[1], C[1], C[1]);
    const [tx, ty] = isoXY(CX, CY, u, v, h);
    pell(tx, ty, r, r * 0.78, c1);
    pell(tx - 1.6, ty - 1.6, r * 0.66, r * 0.56, c2);
    pset(tx - 2, ty - 3, C[9]);
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N, ph = t * TAU / N;
    col.fill(0); data.fill(0);
    const sky = (x, y, z) => {
      let c = dither(x, y, 1 - z / VH, [C[2], C[3], C[4]]);
      const mh = 4.5 + Math.sin(x * 0.14) * 3.0 + Math.cos(x * 0.25) * 1.8;
      if (z < mh) c = C[5];
      return c;
    };
    drawCorner(CX, CY, H, TH, VH, 2, {
      rimTop: C[4], rimL: C[3], rimR: C[5], slabRimL: C[11], slabRimR: C[10],
      wallL: (u, z, x, y) => sky(x, y, z),
      wallR: (v, z, x, y) => sky(x, y, z),
      top: (u, v, x, y) => {
        const bank = v < -6.5 || u < -6.5;
        if (bank) return ((Math.floor(u) + Math.floor(v)) & 1) === 0 ? C[8] : C[6];
        const rip = Math.sin((u + v) * 0.95 + ph * 2 + (v - u) * 0.18);
        let c = dither(x, y, (u + v + 2 * H) / (4 * H), [C[11], C[10]]);
        if ((v < -1 || u < -1) && rip > -0.2) c = ((x + y) & 1) ? C[12] : C[9];
        else if (rip > 0.72) c = C[3];
        return c;
      },
      sideL: (v, d) => d < 2 ? C[11] : d < 5 ? C[10] : C[1],
      sideR: (u, d) => d < 2 ? C[10] : C[1]
    });
    // Vivid red & golden maple groves framing the lake bank
    const trees = [
      [-11, -11, 5.5, C[6], C[7], 7], [-11, -2, 5.0, C[8], C[9], 6],
      [-2, -11, 5.2, C[8], C[9], 6], [-10, 6, 4.8, C[7], C[8], 5],
      [6, -10, 4.8, C[6], C[7], 5]
    ];
    for (const [u, v, r, c1, c2, h] of trees) maple(u, v, r, c1, c2, h);
    // Two fluttering falling autumn leaves
    for (let i = 0; i < 2; i++) {
      const p = ((t + i * 24) % 48) / 47;
      const lx = (i === 0 ? 34 : 47) + Math.round(Math.sin(p * Math.PI * 3 + i) * 4.5);
      const ly = 24 + Math.floor(p * 30);
      pset(lx, ly, i === 0 ? C[7] : C[9]);
      pset(lx + 1, ly, i === 0 ? C[8] : C[9]);
    }
    flushOutline(C[1]);
    return canvas;
  };

})();
return autumn_maple_lake_iso;
},
function(){
const golden_wheat_field_iso = (() => {
  // 黄金の麦畑と青空 (iso) 12fps・48コマ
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
    hex('#241d15'), hex('#2a80e0'), hex('#78c4fa'), hex('#cceeff'),
    hex('#ffffff'), hex('#8f5b19'), hex('#c78822'), hex('#f0b83a'),
    hex('#ffe578')
  ];
  const CX = 40, CY = 50, H = 15, TH = 8, VH = 24;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N, ph = t * TAU / N;
    const tip = 14 + (t / N) * 52;
    col.fill(0); data.fill(0);
    const sky = (x, y, z) => {
      let c = dither(x, y, 1 - z / VH, [C[2], C[3], C[4]]);
      if (x <= tip && Math.abs(z - (10 + (x - 14) * 0.14)) < 0.7) c = C[5];
      else if (x < tip - 8 && Math.abs(z - (9.2 + (x - 14) * 0.14)) < 0.6) c = C[4];
      return c;
    };
    drawCorner(CX, CY, H, TH, VH, 2, {
      rimTop: C[5], rimL: C[4], rimR: C[3], slabRimL: C[8], slabRimR: C[6],
      wallL: (u, z, x, y) => sky(x, y, z),
      wallR: (v, z, x, y) => sky(x, y, z),
      top: (u, v) => {
        const wave = Math.sin(v * 0.35 - ph * 2 + u * 0.28);
        return wave > 0.55 ? C[9] : wave > -0.1 ? C[8] : wave > -0.6 ? C[7] : C[6];
      },
      sideL: (v, d) => d < 2 ? C[8] : d < 5 ? C[7] : C[6],
      sideR: (u, d) => d < 2 ? C[7] : C[6]
    });
    // Swaying rows of golden wheat stalks across the iso field
    for (let u = -12; u <= 12; u += 4) {
      for (let v = -12; v <= 12; v += 3) {
        const [wx, wy] = isoXY(CX, CY, u, v, 0);
        const sw = Math.round(Math.sin(ph * 2 - v * 0.25 + u * 0.1) * 1.4);
        pline(wx, wy, wx + sw, wy - 4, C[7]);
        pset(wx + sw, wy - 5, C[9]);
        pset(wx + sw + 1, wy - 4, C[8]);
      }
    }
    flushOutline(C[1]);
    return canvas;
  };

})();
return golden_wheat_field_iso;
},
function(){
const tuscan_cypress_hills_iso = (() => {
  // 糸杉の丘の夕景 (iso) 12fps・48コマ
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
    hex('#211819'), hex('#6b4466'), hex('#d47b50'), hex('#f7b65c'),
    hex('#ffe89e'), hex('#6b4c24'), hex('#a87832'), hex('#d9a646'),
    hex('#f7d26a'), hex('#1e331f'), hex('#31542d'), hex('#4f7a3c'),
    hex('#c7a875')
  ];
  const CX = 40, CY = 50, H = 15, TH = 8, VH = 24;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N, ph = t * TAU / N;
    const sw = Math.sin(ph) * 0.9;
    col.fill(0); data.fill(0);
    const sky = (x, y, z) => dither(x, y, 1 - z / VH, [C[2], C[3], C[4], C[5]]);
    drawCorner(CX, CY, H, TH, VH, 2, {
      rimTop: C[5], rimL: C[4], rimR: C[6], slabRimL: C[8], slabRimR: C[6],
      wallL: (u, z, x, y) => sky(x, y, z),
      wallR: (v, z, x, y) => sky(x, y, z),
      top: () => C[7],
      sideL: (v, d) => d < 2 ? C[8] : d < 5 ? C[7] : C[6],
      sideR: (u, d) => d < 2 ? C[7] : C[6]
    });
    // Golden rolling Tuscan hillside with winding dirt lane
    const hFn = (u, v) => Math.max(0.4, 3.8 + Math.sin((u + 6) * 0.18) * 1.8 + Math.cos((v + 4) * 0.18) * 1.6);
    isoTerrain(CX, CY, -14.5, 14.5, -14.5, 14.5, hFn, (u, v, z, h, hu, hv) => {
      const road = Math.sin(u * 0.24) * 4.5;
      if (z >= h - 0.9 && Math.abs(v - road) < 1.9) return C[13];
      if (z >= h - 0.9) return hu > hv ? C[9] : C[8];
      return hu > 0 ? C[7] : C[6];
    }, 0.5);
    // Slender dark green cypress trees lining the winding lane
    const trees = [[-9, -3, 12], [-4, -4, 11], [1, -1, 10], [-7, 4, 12], [-1, 5, 11], [5, 3, 10], [8, -2, 11]];
    for (const [tu, tv, th] of trees) {
      const [bx, by] = isoXY(CX, CY, tu, tv, hFn(tu, tv));
      for (let i = 0; i <= th; i++) {
        const r = i === th ? 0 : Math.max(0.6, Math.sin(i / th * Math.PI) * 1.9);
        const cx = bx + Math.round(sw * (i / th));
        for (let dx = -Math.floor(r); dx <= Math.floor(r); dx++) {
          pset(cx + dx, by - i, dx < 0 ? C[12] : dx === 0 ? C[11] : C[10]);
        }
      }
    }
    flushOutline(C[1]);
    return canvas;
  };

})();
return tuscan_cypress_hills_iso;
},
function(){
const thunderstorm_horizon_iso = (() => {
  // 稲光る嵐の水平線 (iso) 12fps・48コマ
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
    hex('#0e0f1c'), hex('#151c33'), hex('#24304f'), hex('#3c4a70'),
    hex('#7886b0'), hex('#121f36'), hex('#223857'), hex('#4f6b8f'),
    hex('#d8b8ff'), hex('#ffffff')
  ];
  const CX = 40, CY = 50, H = 15, TH = 8, VH = 24;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N, ph = t * TAU / N;
    const flash = (t <= 4) || (t >= 18 && t <= 22) || (t >= 38 && t <= 40);
    col.fill(0); data.fill(0);
    const sky = (x, y, z) => {
      let c = z > 12 ? C[2] : C[3];
      if (z > 6 && z < 17 && Math.sin(x * 0.16 + z * 0.35) > 0.32) c = C[4];
      if (flash && Math.hypot(x - CX, z - 12) < 15 && c >= C[3]) c = C[5];
      return c;
    };
    drawCorner(CX, CY, H, TH, VH, 2, {
      rimTop: C[4], rimL: C[3], rimR: C[2], slabRimL: C[7], slabRimR: C[6],
      wallL: (u, z, x, y) => sky(x, y, z),
      wallR: (v, z, x, y) => sky(x, y, z),
      top: (u, v, x, y) => {
        const w = Math.sin((u + v) * 0.72 + ph * 2 + (v - u) * 0.2);
        let c = dither(x, y, (u + v + 2 * H) / (4 * H), [C[7], C[6]]);
        if (w > 0.65) c = (flash && Math.abs(v - u) < 10) ? C[10] : C[8];
        return c;
      },
      sideL: (v, d) => d < 2 ? C[8] : d < 5 ? C[7] : C[6],
      sideR: (u, d) => d < 2 ? C[7] : C[6]
    });
    // Heavy brooding thundercloud canopy overhanging upper back corner
    const cloudH = [[30, 19, 10, 4.5], [41, 17, 12, 5.5], [52, 20, 9, 4.2]];
    for (const [cx, cy, rx, ry] of cloudH) pell(cx, cy, rx, ry, C[2]);
    for (const [cx, cy, rx, ry] of cloudH) pell(cx, cy - 1.2, rx - 1.4, ry - 1.1, flash ? C[5] : C[3]);
    // Sharp white-violet lightning fork hitting the dark sea
    if (flash) {
      const xo = t >= 38 ? -8 : t >= 18 ? 6 : 0;
      const pts = [[41 + xo, 22], [36 + xo, 29], [42 + xo, 33], [35 + xo, 44]];
      for (let i = 0; i < pts.length - 1; i++) {
        pline(pts[i][0], pts[i][1], pts[i+1][0], pts[i+1][1], C[9]);
        pline(pts[i][0] + 1, pts[i][1], pts[i+1][0] + 1, pts[i+1][1], C[10]);
      }
      pline(38 + xo, 30, 44 + xo, 37, C[9]);
    }
    flushOutline(C[1]);
    return canvas;
  };

})();
return thunderstorm_horizon_iso;
},
function(){
const summer_cumulus_sky_iso = (() => {
  // 入道雲の夏空 (iso) 12fps・48コマ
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
    hex('#182b47'), hex('#1962c7'), hex('#3f94eb'), hex('#84c9fa'),
    hex('#cceeff'), hex('#99b8db'), hex('#cfe2f5'), hex('#ffffff')
  ];
  const CX = 40, CY = 50, H = 15, TH = 8, VH = 24;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N, ph = t * TAU / N;
    const puff = Math.sin(ph) * 1.1;
    const cxw = (t / N) * 58;
    col.fill(0); data.fill(0);
    const sky = (x, y, z) => {
      let c = dither(x, y, 1 - z / VH, [C[2], C[3], C[4], C[5]]);
      const ox = 12 + (cxw % 58);
      for (const bx of [ox, ox - 58]) {
        if (x >= bx && x <= bx + 11 && Math.abs(z - 19) < 0.7) c = C[8];
      }
      return c;
    };
    drawCorner(CX, CY, H, TH, VH, 2, {
      rimTop: C[8], rimL: C[4], rimR: C[3], slabRimL: C[7], slabRimR: C[6],
      wallL: (u, z, x, y) => sky(x, y, z),
      wallR: (v, z, x, y) => sky(x, y, z),
      top: (u, v, x, y) => dither(x, y, (u + v + 2 * H) / (4 * H), [C[5], C[4], C[3]]),
      sideL: (v, d) => d < 2 ? C[8] : d < 5 ? C[7] : C[6],
      sideR: (u, d) => d < 2 ? C[7] : C[6]
    });
    // Monumental 3D billowing summer cumulus tower with crisp cool periwinkle underside shading
    const blobs = [
      [40, 21 - puff, 8.5, 7.2],
      [31, 29, 8.5, 6.8], [48, 28, 9.0, 6.8],
      [25, 38, 8.0, 6.2], [40, 36, 11.5, 7.6], [54, 38, 8.0, 6.2],
      [31, 46, 10.5, 6.0], [48, 46, 10.0, 5.8]
    ];
    for (const [bx, by, rx, ry] of blobs) pell(bx + 1.8, by + 3.0, rx, ry, C[6]);
    for (const [bx, by, rx, ry] of blobs) pell(bx + 0.6, by + 0.6, rx - 0.6, ry - 0.6, C[7]);
    for (const [bx, by, rx, ry] of blobs) pell(bx - 1.9, by - 2.3, Math.max(2, rx - 2.6), Math.max(2, ry - 2.3), C[8]);
    flushOutline(C[1]);
    return canvas;
  };

})();
return summer_cumulus_sky_iso;
},
function(){
const purple_twilight_sky_iso = (() => {
  // 紫紺のマジックアワー (iso) 12fps・48コマ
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
    hex('#171429'), hex('#182352'), hex('#39387d'), hex('#785299'),
    hex('#bf789e'), hex('#f2a699'), hex('#ffdbb0'), hex('#fff8d6'),
    hex('#a8b8eb'), hex('#281f3d')
  ];
  const CX = 40, CY = 50, H = 15, TH = 8, VH = 24;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const off = (t / N) * 58;
    col.fill(0); data.fill(0);
    const sky = (x, y, z) => dither(x, y, 1 - z / VH, [C[2], C[3], C[4], C[5], C[6], C[7]]);
    drawCorner(CX, CY, H, TH, VH, 2, {
      rimTop: C[5], rimL: C[4], rimR: C[10], slabRimL: C[5], slabRimR: C[10],
      wallL: (u, z, x, y) => sky(x, y, z),
      wallR: (v, z, x, y) => sky(x, y, z),
      top: (u, v, x, y) => dither(x, y, (u + v + 2 * H) / (4 * H), [C[7], C[6], C[5], C[4]]),
      sideL: (v, d) => d < 2 ? C[6] : d < 5 ? C[4] : C[3],
      sideR: (u, d) => d < 2 ? C[5] : d < 5 ? C[3] : C[10]
    });
    // Thin crescent moon on back-left wall + twinkling evening star
    for (let y = 17; y <= 31; y++) {
      for (let x = 22; x <= 36; x++) {
        if (Math.hypot(x - 28, y - 24) <= 5.0 && Math.hypot(x - 30.6, y - 22.9) > 4.6) pset(x, y, C[8]);
      }
    }
    pglint(50, 22, C[8], (t % 24) < 8 ? C[9] : 0);
    pset(42, 16, (t % 16) < 8 ? C[8] : C[9]);
    pset(57, 28, C[9]);
    // Dark silhouetted wisps drifting across the magic-hour diorama
    for (const [bx, by, rx] of [[8, 42, 10], [34, 48, 12], [20, 54, 9]]) {
      const cx = 14 + ((bx + off) % 52);
      for (const ox of [cx, cx - 52, cx + 52]) {
        if (ox > 18 && ox < 62) pell(ox, by, rx, 1.8, C[10]);
      }
    }
    flushOutline(C[1]);
    return canvas;
  };

})();
return purple_twilight_sky_iso;
},
function(){
const blizzard_whiteout_iso = (() => {
  // 吹雪の白銀山嶺 (iso) 12fps・48コマ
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
    hex('#283547'), hex('#617891'), hex('#849bb3'), hex('#a8bfd4'),
    hex('#cfe0ed'), hex('#eaf3fa'), hex('#ffffff')
  ];
  const CX = 40, CY = 50, H = 15, TH = 8, VH = 24;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N, ph = t * TAU / N;
    const haze = Math.sin(ph) * 0.5 + 0.5;
    col.fill(0); data.fill(0);
    const sky = (x, y, z) => dither(x, y, 1 - z / VH, [C[4], C[5], C[6]]);
    drawCorner(CX, CY, H, TH, VH, 2, {
      rimTop: C[7], rimL: C[6], rimR: C[4], slabRimL: C[5], slabRimR: C[3],
      wallL: (u, z, x, y) => sky(x, y, z),
      wallR: (v, z, x, y) => sky(x, y, z),
      top: (u, v, x, y) => dither(x, y, (u + v + 2 * H) / (4 * H), [C[6], C[5], C[4]]),
      sideL: (v, d) => d < 2 ? C[6] : d < 5 ? C[4] : C[3],
      sideR: (u, d) => d < 2 ? C[5] : d < 5 ? C[3] : C[2]
    });
    // Dim wind-swept crag fading in & out of blizzard haze
    isoTerrain(CX, CY, -14, 12, -14, 12, (u, v) => {
      const p1 = Math.max(0, 15 - Math.hypot((u + 6) * 1.15, (v + 6) * 1.1));
      const p2 = Math.max(0, 11 - Math.hypot((u + 10) * 1.1, (v - 5) * 1.1));
      return Math.max(p1, p2);
    }, (u, v, z, h, hu, hv, x, y) => {
      if (haze < 0.35 && ((x + y) & 1) === 0) return C[5];
      return hu > hv ? C[4] : C[2];
    }, 0.5);
    // Faint foreground spruce silhouettes in fog
    isoConifer(CX, CY, 6, -9, 13, C[4], C[3], C[2], C[2]);
    isoConifer(CX, CY, -9, 8, 12, C[4], C[3], C[2], C[2]);
    // Fierce diagonal rushing blizzard snow streaks
    for (let i = 0; i < 40; i++) {
      const sp = 2 + (i % 3);
      const sx = 12 + (Math.floor(h2(i, 2) * 56) + t * sp * 2) % 56;
      const sy = 14 + (Math.floor(h2(i, 11) * 50) + Math.floor(t * sp * 1.1)) % 50;
      if (pget(sx, sy)) {
        pset(sx, sy, C[7]);
        if (i % 3 === 0 && pget(sx + 1, sy + 1)) pset(sx + 1, sy + 1, C[6]);
      }
    }
    flushOutline(C[1]);
    return canvas;
  };

})();
return blizzard_whiteout_iso;
},
function(){
const jungle_rain_canopy_iso = (() => {
  // 熱帯雨林のスコール (iso) 12fps・48コマ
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
    hex('#0d1c16'), hex('#142e22'), hex('#1f4a32'), hex('#316b40'),
    hex('#4f9650'), hex('#7cc269'), hex('#a6cfcf'), hex('#e3f7f7')
  ];
  const CX = 40, CY = 50, H = 15, TH = 8, VH = 24;
  function frond(bx, by, dx, dy, cMain, cHi, nod) {
    for (let s = 0; s <= 16; s++) {
      const k = s / 16;
      const fx = bx + Math.round(dx * k);
      const fy = by + Math.round(dy * k + k * k * (3.5 + nod));
      const hw = Math.max(1, Math.round(Math.sin(k * Math.PI) * 3.0));
      for (let w = -hw; w <= hw; w++) pset(fx, fy + w, w === -hw ? cHi : cMain);
    }
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N, ph = t * TAU / N;
    const nod = Math.sin(ph * 2) * 1.5;
    col.fill(0); data.fill(0);
    drawCorner(CX, CY, H, TH, VH, 2, {
      rimTop: C[5], rimL: C[3], rimR: C[2], slabRimL: C[3], slabRimR: C[2],
      wallL: (u, z, x, y) => dither(x, y, 1 - z / VH, [C[3], C[2], C[2]]),
      wallR: (v, z, x, y) => dither(x, y, 1 - z / VH, [C[2], C[2], C[1]]),
      top: (u, v) => ((Math.floor(u) + Math.floor(v)) & 1) === 0 ? C[3] : C[2],
      sideL: (v, d) => d < 2 ? C[4] : d < 5 ? C[3] : C[2],
      sideR: (u, d) => d < 2 ? C[3] : C[2]
    });
    // Dense dark jungle trunks rising inside corner
    for (const [tu, tv, h] of [[-11, -8, 22], [-10, 2, 19], [-2, -11, 21], [7, -10, 18]]) {
      isoBox(CX, CY, tu - 1.2, tv - 1.2, 0, tu + 1.2, tv + 1.2, h, C[4], C[3], C[2]);
    }
    // Diagonal jungle downpour streaks inside diorama
    for (let i = 0; i < 34; i++) {
      const rx = 14 + (Math.floor(h2(i, 5) * 52) - t * 2 + 520) % 52;
      const ry = 16 + (Math.floor(h2(i, 13) * 44) + t * 3) % 44;
      if (pget(rx, ry) && pget(rx - 1, ry + 3)) pline(rx, ry, rx - 1, ry + 3, i % 2 === 0 ? C[8] : C[7]);
    }
    // Broad swaying tropical fern fronds framing left and right
    frond(16, 30, 19, 4, C[4], C[6], nod);
    frond(19, 47, 17, -4, C[3], C[5], nod * 0.8);
    frond(64, 29, -19, 5, C[4], C[6], nod);
    frond(61, 46, -17, -3, C[3], C[5], nod * 0.8);
    flushOutline(C[1]);
    return canvas;
  };

})();
return jungle_rain_canopy_iso;
}
]);
