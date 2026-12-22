window.pixelBatch("3551-iso",[
function(){
const mangrove_tidal_flat_iso = (() => {
  const S = 82;
  const N = 48;
  const OX = 41;
  const OY = 49;
  const PAL = [
    [0, 0, 0],
    [32, 22, 34],      // 1: dark outline
    [82, 56, 40],      // 2: mud bank deep
    [122, 86, 60],     // 3: mud bank mid
    [156, 114, 82],    // 4: mud bank light
    [52, 92, 102],     // 5: shallow water deep
    [76, 134, 140],    // 6: shallow water mid
    [116, 178, 178],   // 7: shallow water bright
    [194, 232, 228],   // 8: ripple foam highlight
    [68, 38, 28],      // 9: root bark deep
    [110, 66, 44],     // 10: root bark mid
    [152, 96, 62],     // 11: root bark light
    [24, 66, 42],      // 12: leaf deep
    [38, 108, 56],     // 13: leaf mid
    [72, 158, 74],     // 14: leaf bright
    [136, 206, 100],   // 15: leaf highlight
  ];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  function reset() {
    grid.fill(0);
    zbuf.fill(-1e9);
  }

  function pt(x, y, z, c, bias = 0) {
    if (!c) return;
    const ix = Math.round(OX + (x - y));
    const iy = Math.round(OY + (x + y) * 0.5 - z);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    const d = x + y + z + bias;
    const i = iy * S + ix;
    if (d >= zbuf[i]) { zbuf[i] = d; grid[i] = c; }
  }

  function px(sx, sy, c, z = 1e6) {
    if (!c) return;
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    const i = iy * S + ix;
    if (z >= zbuf[i]) { zbuf[i] = z; grid[i] = c; }
  }

  function box(x0, y0, z0, x1, y1, z1, cTop, cLeft, cRight, fn) {
    const st = 0.5;
    if (cTop || fn) {
      for (let x = x0; x <= x1; x += st) {
        for (let y = y0; y <= y1; y += st) {
          const c = fn ? fn(0, x, y, z1) : cTop;
          if (c) pt(x, y, z1, c);
        }
      }
    }
    if (cLeft || fn) {
      for (let x = x0; x <= x1; x += st) {
        for (let z = z0; z <= z1; z += st) {
          const c = fn ? fn(1, x, y1, z) : cLeft;
          if (c) pt(x, y1, z, c);
        }
      }
    }
    if (cRight || fn) {
      for (let y = y0; y <= y1; y += st) {
        for (let z = z0; z <= z1; z += st) {
          const c = fn ? fn(2, x1, y, z) : cRight;
          if (c) pt(x1, y, z, c);
        }
      }
    }
  }

  function boxAll(x0, y0, z0, x1, y1, z1, fn) {
    box(x0, y0, z0, x1, y1, z1, 0, 0, 0, fn);
    const st = 0.5;
    for (let x = x0; x <= x1; x += st) {
      for (let z = z0; z <= z1; z += st) {
        const c = fn(3, x, y0, z);
        if (c) pt(x, y0, z, c);
      }
    }
    for (let y = y0; y <= y1; y += st) {
      for (let z = z0; z <= z1; z += st) {
        const c = fn(4, x0, y, z);
        if (c) pt(x0, y, z, c);
      }
    }
  }

  function cylZ(cx, cy, z0, z1, r0, r1, fn, cap = true) {
    const h = Math.max(0.5, z1 - z0);
    for (let z = z0; z <= z1; z += 0.5) {
      const k = (z - z0) / h;
      const r = r0 + (r1 - r0) * k;
      if (r < 0.25) {
        const c = fn(0, cx, cy, z, 0, 0, 1);
        if (c) pt(cx, cy, z, c);
        continue;
      }
      const n = Math.max(12, Math.ceil(r * 10));
      for (let a = 0; a < n; a++) {
        const ang = (a / n) * Math.PI * 2;
        const nx = Math.cos(ang), ny = Math.sin(ang);
        const c = fn(1, cx + nx * r, cy + ny * r, z, nx, ny, k);
        if (c) pt(cx + nx * r, cy + ny * r, z, c);
      }
    }
    if (cap && r1 > 0.2) {
      for (let dy = -Math.ceil(r1); dy <= Math.ceil(r1); dy += 0.5) {
        for (let dx = -Math.ceil(r1); dx <= Math.ceil(r1); dx += 0.5) {
          const d = Math.hypot(dx, dy);
          if (d <= r1) {
            const c = fn(0, cx + dx, cy + dy, z1, dx / r1, dy / r1, 1);
            if (c) pt(cx + dx, cy + dy, z1, c);
          }
        }
      }
    }
  }

  function ellip(cx, cy, cz, rx, ry, rz, fn) {
    const limX = Math.ceil(rx), limY = Math.ceil(ry), limZ = Math.ceil(rz);
    const st = Math.max(0.55, Math.min(0.85, Math.max(rx, ry, rz) / 8));
    for (let dz = -limZ; dz <= limZ; dz += st) {
      const w = dz / rz, w2 = w * w;
      if (w2 > 1.0) continue;
      for (let dy = -limY; dy <= limY; dy += st) {
        const v = dy / ry, vw2 = w2 + v * v;
        if (vw2 > 1.0) continue;
        for (let dx = -limX; dx <= limX; dx += st) {
          const u = dx / rx;
          const d2 = vw2 + u * u;
          if (d2 <= 1.0 && d2 >= 0.52) {
            const c = fn(cx + dx, cy + dy, cz + dz, u, v, w, Math.sqrt(d2));
            if (c) pt(cx + dx, cy + dy, cz + dz, c);
          }
        }
      }
    }
  }

  function line3(x0, y0, z0, x1, y1, z1, r, fn) {
    const len = Math.max(1, Math.hypot(x1 - x0, y1 - y0, z1 - z0));
    const steps = Math.ceil(len * 2.2);
    for (let i = 0; i <= steps; i++) {
      const k = i / steps;
      const x = x0 + (x1 - x0) * k;
      const y = y0 + (y1 - y0) * k;
      const z = z0 + (z1 - z0) * k;
      if (r <= 0.55) {
        const c = fn(k, 0, 0, 1, x, y, z);
        if (c) pt(x, y, z, c);
      } else {
        const rr = Math.ceil(r);
        for (let dz = -rr; dz <= rr; dz += 0.6) {
          for (let dy = -rr; dy <= rr; dy += 0.6) {
            for (let dx = -rr; dx <= rr; dx += 0.6) {
              if (dx * dx + dy * dy + dz * dz <= r * r) {
                const c = fn(k, dx, dy, dz, x + dx, y + dy, z + dz);
                if (c) pt(x + dx, y + dy, z + dz, c);
              }
            }
          }
        }
      }
    }
  }

  function quad3(ax, ay, az, bx, by, bz, cx, cy, cz, dx, dy, dz, fn, bias = 0) {
    const nu = Math.max(2, Math.ceil(Math.max(Math.hypot(bx - ax, by - ay, bz - az), Math.hypot(cx - dx, cy - dy, cz - dz)) * 2.1));
    const nv = Math.max(2, Math.ceil(Math.max(Math.hypot(dx - ax, dy - ay, dz - az), Math.hypot(cx - bx, cy - by, cz - bz)) * 2.1));
    for (let iu = 0; iu <= nu; iu++) {
      const u = iu / nu;
      for (let iv = 0; iv <= nv; iv++) {
        const v = iv / nv;
        const x = (1 - u) * (1 - v) * ax + u * (1 - v) * bx + u * v * cx + (1 - u) * v * dx;
        const y = (1 - u) * (1 - v) * ay + u * (1 - v) * by + u * v * cy + (1 - u) * v * dy;
        const z = (1 - u) * (1 - v) * az + u * (1 - v) * bz + u * v * cz + (1 - u) * v * dz;
        const c = fn(u, v, x, y, z);
        if (c) pt(x, y, z, c, bias);
      }
    }
  }

  function tri3(ax, ay, az, bx, by, bz, cx, cy, cz, fn, bias = 0) {
    const nu = Math.max(2, Math.ceil(Math.max(Math.hypot(bx - ax, by - ay, bz - az), Math.hypot(cx - ax, cy - ay, cz - az)) * 2.2));
    for (let iu = 0; iu <= nu; iu++) {
      const u = iu / nu;
      const nv = Math.max(1, Math.ceil((1 - u) * nu));
      for (let iv = 0; iv <= nv; iv++) {
        const v = (1 - u) * (iv / nv);
        const w = 1 - u - v;
        const x = w * ax + u * bx + v * cx;
        const y = w * ay + u * by + v * cy;
        const z = w * az + u * bz + v * cz;
        const c = fn(u, v, w, x, y, z);
        if (c) pt(x, y, z, c, bias);
      }
    }
  }

  function discZ(cx, cy, z, rx, ry, fn, bias = 0) {
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy += 0.5) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 0.5) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d <= 1.0) {
          const c = fn(dx, dy, d);
          if (c) pt(cx + dx, cy + dy, z, c, bias);
        }
      }
    }
  }

  function flush(outlineIdx = 1) {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = outlineIdx;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function archRoot(x0, y0, z0, x1, y1, z1, mx, my, mz, r0) {
    for (let i = 0; i <= 30; i++) {
      const k = i / 30, u = 1 - k;
      const x = u * u * x0 + 2 * u * k * mx + k * k * x1;
      const y = u * u * y0 + 2 * u * k * my + k * k * y1;
      const z = u * u * z0 + 2 * u * k * mz + k * k * z1;
      const r = r0 * (1 - 0.3 * k);
      for (let dz = -Math.ceil(r); dz <= Math.ceil(r); dz += 0.8) {
        for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy += 0.8) {
          for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx += 0.8) {
            if (dx * dx + dy * dy + dz * dz <= r * r) {
              const c = (dz > 0.2 || dy > 0.2 && dx < 0) ? 11 : (dx > 0.3 ? 9 : 10);
              pt(x + dx, y + dy, z + dz, c);
            }
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    reset();
    const sway = Math.sin(ph) * 1.1;
    const sway2 = Math.sin(ph + 1.2) * 0.9;
    // Isometric cutaway mud-soil base block with shallow tidal water top
    box(-14, -14, -5, 14, 14, 1, 0, 0, 0, (f, x, y, z) => {
      if (f === 0) {
        // Mud islet corners
        const d1 = Math.hypot(x + 9, y + 8);
        const d2 = Math.hypot(x - 10, y - 8);
        const d3 = Math.hypot(x + 8, y - 9);
        if (d1 < 5.2 || d2 < 4.4 || d3 < 4.8) return (x + y < 0) ? 4 : 3;
        const rim = Math.max(Math.abs(x), Math.abs(y));
        if (rim > 12.2) return 5;
        if (((Math.round(x) + Math.round(y)) & 7) === 0 && x < 6) return 7;
        return (x + y < -6) ? 7 : 6;
      }
      if (z > -0.5) return f === 1 ? 7 : 5;
      if (z > -1.8) return f === 1 ? 6 : 5;
      const n = ((Math.round(x * 3) + Math.round(z * 5) + Math.round(y * 7)) & 3);
      return f === 1 ? (n === 0 ? 4 : 3) : (z < -3.6 ? 2 : (n === 0 ? 3 : 2));
    });
    // Small mud mound bumps on top deck
    ellip(-9, -8, 1.2, 4.5, 4.0, 1.8, (x, y, z, u, v, w) => w > 0.35 ? 4 : (u > 0.3 ? 2 : 3));
    ellip(9, 8, 1.0, 3.8, 3.4, 1.5, (x, y, z, u, v, w) => w > 0.35 ? 4 : 3);
    // Expanding water ripples
    for (let k = 0; k < 2; k++) {
      const rp = ((t / N) + k * 0.5) % 1;
      if (rp > 0.85) continue;
      const rcx = k === 0 ? -4 : 5, rcy = k === 0 ? 7 : -3;
      const rad = 1.6 + rp * 5.2;
      const col = rp < 0.45 ? 8 : 7;
      for (let a = 0; a < 28; a++) {
        const ang = (a / 28) * Math.PI * 2;
        const rx = rcx + Math.cos(ang) * rad, ry = rcy + Math.sin(ang) * rad;
        if (Math.abs(rx) < 12.8 && Math.abs(ry) < 12.8) pt(rx, ry, 1.15, col, 0.2);
      }
    }
    // Twisted mangrove trunk
    cylZ(0, 0, 11, 26, 3.0, 2.2, (f, x, y, z, nx, ny) => {
      if (f === 0) return 11;
      return nx < -0.25 && ny > -0.3 ? 11 : (nx > 0.35 ? 9 : 10);
    }, false);
    // Secondary branches
    line3(0, 0, 21, -7, -2, 27, 1.4, (k, dx, dy, dz) => dz > 0 ? 11 : 10);
    line3(0, 0, 22, 7, 1, 27, 1.4, (k, dx, dy, dz) => dz > 0 ? 10 : 9);
    // Arching octopus prop roots plunging into tidal water
    const roots = [
      [-1, 1, 15, -10, 9, 1, -7, 5, 13, 1.4],
      [1, 1, 14, 1, 11, 1, 1, 7, 12, 1.4],
      [1, 0, 15, 10, 5, 1, 7, 3, 13, 1.3],
      [1, -1, 15, 9, -8, 1, 6, -5, 13, 1.3],
      [-1, -1, 14, -9, -7, 1, -6, -4, 12, 1.2],
      [0, 1, 13, -4, 9, 1, -2, 6, 10, 1.2],
      [1, 1, 13, 7, 9, 1, 5, 6, 10, 1.2],
      [-1, 0, 13, -10, 1, 1, -6, 1, 11, 1.2]
    ];
    for (const r of roots) {
      archRoot(...r);
      pt(r[3], r[4], 1.3, 8, 0.4);
      pt(r[3] + 1, r[4], 1.2, 8, 0.3);
      pt(r[3], r[4] + 1, 1.2, 5, 0.3);
    }
    // Lush layered swaying mangrove canopy
    const puffs = [
      [-6 + sway2, 2, 29, 7.5, 6.8, 5.2],
      [6 + sway2, -1, 29, 7.2, 6.8, 5.0],
      [0 + sway, -5, 31, 8.2, 7.0, 5.6],
      [-1 + sway, 4, 30, 7.0, 6.2, 4.8],
      [0 + sway, 0, 34, 9.2, 8.4, 6.4],
      [-4 + sway, -2, 36, 6.5, 6.0, 4.8]
    ];
    for (const [cx, cy, cz, rx, ry, rz] of puffs) {
      ellip(cx, cy, cz, rx, ry, rz, (x, y, z, u, v, w) => {
        const lump = Math.sin(x * 0.9 + y * 0.7) * 0.14;
        const lum = w * 0.95 - u * 0.35 + v * 0.18 + lump;
        if (lum > 0.72) return 15;
        if (lum > 0.30) return 14;
        if (lum > -0.18) return 13;
        return 12;
      });
    }
    // Tiny hanging mangrove seedlings
    for (const [sx, sy, sz] of [[-7 + sway2, 6, 23], [5 + sway2, 5, 24], [-1 + sway, 9, 25]]) {
      pt(sx, sy, sz, 13); pt(sx, sy, sz - 1.2, 14); pt(sx, sy, sz - 2.4, 12);
    }
    flush();
    return canvas;
  };
})();
return mangrove_tidal_flat_iso;
},
function(){
const hydrothermal_vent_iso = (() => {
  const S = 82;
  const N = 48;
  const OX = 41;
  const OY = 54;
  const PAL = [
    [0, 0, 0],
    [18, 16, 28],      // 1: dark outline
    [40, 42, 58],      // 2: seabed rock deep
    [62, 66, 86],      // 3: seabed rock mid
    [90, 96, 118],     // 4: seabed rock light
    [122, 130, 154],   // 5: seabed highlight
    [34, 34, 46],      // 6: chimney soot deep
    [56, 56, 72],      // 7: chimney mid
    [88, 86, 102],     // 8: chimney light
    [128, 120, 134],   // 9: mineral rim pale
    [226, 98, 38],     // 10: vent glow deep orange
    [255, 178, 66],    // 11: vent glow amber
    [28, 26, 38],      // 12: dark smoke core
    [48, 46, 62],      // 13: dark smoke mid
    [76, 74, 92],      // 14: smoke outer rim
    [224, 244, 255],   // 15: crisp white bubble
  ];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  function reset() {
    grid.fill(0);
    zbuf.fill(-1e9);
  }

  function pt(x, y, z, c, bias = 0) {
    if (!c) return;
    const ix = Math.round(OX + (x - y));
    const iy = Math.round(OY + (x + y) * 0.5 - z);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    const d = x + y + z + bias;
    const i = iy * S + ix;
    if (d >= zbuf[i]) { zbuf[i] = d; grid[i] = c; }
  }

  function px(sx, sy, c, z = 1e6) {
    if (!c) return;
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    const i = iy * S + ix;
    if (z >= zbuf[i]) { zbuf[i] = z; grid[i] = c; }
  }

  function box(x0, y0, z0, x1, y1, z1, cTop, cLeft, cRight, fn) {
    const st = 0.5;
    if (cTop || fn) {
      for (let x = x0; x <= x1; x += st) {
        for (let y = y0; y <= y1; y += st) {
          const c = fn ? fn(0, x, y, z1) : cTop;
          if (c) pt(x, y, z1, c);
        }
      }
    }
    if (cLeft || fn) {
      for (let x = x0; x <= x1; x += st) {
        for (let z = z0; z <= z1; z += st) {
          const c = fn ? fn(1, x, y1, z) : cLeft;
          if (c) pt(x, y1, z, c);
        }
      }
    }
    if (cRight || fn) {
      for (let y = y0; y <= y1; y += st) {
        for (let z = z0; z <= z1; z += st) {
          const c = fn ? fn(2, x1, y, z) : cRight;
          if (c) pt(x1, y, z, c);
        }
      }
    }
  }

  function boxAll(x0, y0, z0, x1, y1, z1, fn) {
    box(x0, y0, z0, x1, y1, z1, 0, 0, 0, fn);
    const st = 0.5;
    for (let x = x0; x <= x1; x += st) {
      for (let z = z0; z <= z1; z += st) {
        const c = fn(3, x, y0, z);
        if (c) pt(x, y0, z, c);
      }
    }
    for (let y = y0; y <= y1; y += st) {
      for (let z = z0; z <= z1; z += st) {
        const c = fn(4, x0, y, z);
        if (c) pt(x0, y, z, c);
      }
    }
  }

  function cylZ(cx, cy, z0, z1, r0, r1, fn, cap = true) {
    const h = Math.max(0.5, z1 - z0);
    for (let z = z0; z <= z1; z += 0.5) {
      const k = (z - z0) / h;
      const r = r0 + (r1 - r0) * k;
      if (r < 0.25) {
        const c = fn(0, cx, cy, z, 0, 0, 1);
        if (c) pt(cx, cy, z, c);
        continue;
      }
      const n = Math.max(12, Math.ceil(r * 10));
      for (let a = 0; a < n; a++) {
        const ang = (a / n) * Math.PI * 2;
        const nx = Math.cos(ang), ny = Math.sin(ang);
        const c = fn(1, cx + nx * r, cy + ny * r, z, nx, ny, k);
        if (c) pt(cx + nx * r, cy + ny * r, z, c);
      }
    }
    if (cap && r1 > 0.2) {
      for (let dy = -Math.ceil(r1); dy <= Math.ceil(r1); dy += 0.5) {
        for (let dx = -Math.ceil(r1); dx <= Math.ceil(r1); dx += 0.5) {
          const d = Math.hypot(dx, dy);
          if (d <= r1) {
            const c = fn(0, cx + dx, cy + dy, z1, dx / r1, dy / r1, 1);
            if (c) pt(cx + dx, cy + dy, z1, c);
          }
        }
      }
    }
  }

  function ellip(cx, cy, cz, rx, ry, rz, fn) {
    const limX = Math.ceil(rx), limY = Math.ceil(ry), limZ = Math.ceil(rz);
    const st = Math.max(0.55, Math.min(0.85, Math.max(rx, ry, rz) / 8));
    for (let dz = -limZ; dz <= limZ; dz += st) {
      const w = dz / rz, w2 = w * w;
      if (w2 > 1.0) continue;
      for (let dy = -limY; dy <= limY; dy += st) {
        const v = dy / ry, vw2 = w2 + v * v;
        if (vw2 > 1.0) continue;
        for (let dx = -limX; dx <= limX; dx += st) {
          const u = dx / rx;
          const d2 = vw2 + u * u;
          if (d2 <= 1.0 && d2 >= 0.52) {
            const c = fn(cx + dx, cy + dy, cz + dz, u, v, w, Math.sqrt(d2));
            if (c) pt(cx + dx, cy + dy, cz + dz, c);
          }
        }
      }
    }
  }

  function line3(x0, y0, z0, x1, y1, z1, r, fn) {
    const len = Math.max(1, Math.hypot(x1 - x0, y1 - y0, z1 - z0));
    const steps = Math.ceil(len * 2.2);
    for (let i = 0; i <= steps; i++) {
      const k = i / steps;
      const x = x0 + (x1 - x0) * k;
      const y = y0 + (y1 - y0) * k;
      const z = z0 + (z1 - z0) * k;
      if (r <= 0.55) {
        const c = fn(k, 0, 0, 1, x, y, z);
        if (c) pt(x, y, z, c);
      } else {
        const rr = Math.ceil(r);
        for (let dz = -rr; dz <= rr; dz += 0.6) {
          for (let dy = -rr; dy <= rr; dy += 0.6) {
            for (let dx = -rr; dx <= rr; dx += 0.6) {
              if (dx * dx + dy * dy + dz * dz <= r * r) {
                const c = fn(k, dx, dy, dz, x + dx, y + dy, z + dz);
                if (c) pt(x + dx, y + dy, z + dz, c);
              }
            }
          }
        }
      }
    }
  }

  function quad3(ax, ay, az, bx, by, bz, cx, cy, cz, dx, dy, dz, fn, bias = 0) {
    const nu = Math.max(2, Math.ceil(Math.max(Math.hypot(bx - ax, by - ay, bz - az), Math.hypot(cx - dx, cy - dy, cz - dz)) * 2.1));
    const nv = Math.max(2, Math.ceil(Math.max(Math.hypot(dx - ax, dy - ay, dz - az), Math.hypot(cx - bx, cy - by, cz - bz)) * 2.1));
    for (let iu = 0; iu <= nu; iu++) {
      const u = iu / nu;
      for (let iv = 0; iv <= nv; iv++) {
        const v = iv / nv;
        const x = (1 - u) * (1 - v) * ax + u * (1 - v) * bx + u * v * cx + (1 - u) * v * dx;
        const y = (1 - u) * (1 - v) * ay + u * (1 - v) * by + u * v * cy + (1 - u) * v * dy;
        const z = (1 - u) * (1 - v) * az + u * (1 - v) * bz + u * v * cz + (1 - u) * v * dz;
        const c = fn(u, v, x, y, z);
        if (c) pt(x, y, z, c, bias);
      }
    }
  }

  function tri3(ax, ay, az, bx, by, bz, cx, cy, cz, fn, bias = 0) {
    const nu = Math.max(2, Math.ceil(Math.max(Math.hypot(bx - ax, by - ay, bz - az), Math.hypot(cx - ax, cy - ay, cz - az)) * 2.2));
    for (let iu = 0; iu <= nu; iu++) {
      const u = iu / nu;
      const nv = Math.max(1, Math.ceil((1 - u) * nu));
      for (let iv = 0; iv <= nv; iv++) {
        const v = (1 - u) * (iv / nv);
        const w = 1 - u - v;
        const x = w * ax + u * bx + v * cx;
        const y = w * ay + u * by + v * cy;
        const z = w * az + u * bz + v * cz;
        const c = fn(u, v, w, x, y, z);
        if (c) pt(x, y, z, c, bias);
      }
    }
  }

  function discZ(cx, cy, z, rx, ry, fn, bias = 0) {
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy += 0.5) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 0.5) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d <= 1.0) {
          const c = fn(dx, dy, d);
          if (c) pt(cx + dx, cy + dy, z, c, bias);
        }
      }
    }
  }

  function flush(outlineIdx = 1) {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = outlineIdx;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    reset();
    // Rising billowing dark thermal smoke plume & crisp white bubbles
    for (let i = 0; i < 8; i++) {
      const p = ((t / N) + i / 8) % 1;
      const sx = Math.sin(p * Math.PI * 2.5 + i * 1.3) * (1.2 + p * 2.8);
      const sy = Math.cos(p * Math.PI * 2.0 + i) * (0.8 + p * 1.5);
      const sz = 25.5 + p * 20;
      const rad = 2.6 + p * 3.5;
      ellip(sx, sy, sz, rad, rad * 0.9, rad * 0.82, (x, y, z, u, v, w) => {
        if (w > 0.45 && v - u > 0.0) return 14;
        if (u - v > 0.45 || w < -0.35) return 12;
        return 13;
      });
    }
    for (let b = 0; b < 7; b++) {
      const p = ((t / N) + b / 7) % 1;
      const bx = -6 + Math.sin(p * 8 + b * 2.2) * 3.0 + (b % 2) * 12;
      const by = (b % 3 - 1) * 4;
      const bz = 19 + p * 24;
      pt(bx, by, bz, 15, 2.0);
      if (p > 0.2 && p < 0.85) pt(bx + 0.6, by, bz - 0.5, 15, 1.8);
    }
    // Dark rocky seabed cutaway slab
    box(-14, -14, -4, 14, 14, 2, 0, 0, 0, (f, x, y, z) => {
      const crag = Math.sin(x * 0.45 + y * 0.35) * 1.1;
      if (f === 0) return (crag > 0.55) ? 5 : (crag > -0.1 ? 4 : (x + y > 10 ? 2 : 3));
      const n = ((Math.round(x * 3) + Math.round(z * 4) + Math.round(y * 5)) & 3);
      return f === 1 ? (n === 0 ? 4 : 3) : (z < -2 ? 2 : 3);
    });
    // Jagged basalt shelf mound around chimneys
    cylZ(0, 0, 1.5, 8.5, 12.5, 7.6, (f, x, y, z, nx, ny) => {
      const ridge = Math.sin(Math.atan2(ny, nx) * 5 + z * 0.3);
      if (f === 0) return ridge > 0.2 ? 4 : 3;
      const lit = ny - nx;
      return lit > 0.3 ? (ridge > 0.3 ? 5 : 4) : (lit < -0.35 ? 2 : 3);
    });
    // Side mini chimney
    cylZ(7, 4, 3, 16, 4.2, 2.5, (f, x, y, z, nx, ny) => {
      if (f === 0) return (Math.hypot(x - 7, y - 4) < 1.2) ? 10 : 9;
      const lit = ny - nx;
      return lit > 0.3 ? 8 : (lit < -0.35 ? 6 : 7);
    });
    // Left stubby chimney
    cylZ(-7, 3, 3, 13, 3.6, 2.1, (f, x, y, z, nx, ny) => {
      if (f === 0) return (Math.hypot(x + 7, y - 3) < 1.0) ? 10 : 9;
      const lit = ny - nx;
      return lit > 0.3 ? 8 : (lit < -0.35 ? 6 : 7);
    });
    // Main towering hydrothermal chimney stack with glowing mineral crater
    cylZ(0, 0, 6, 25, 6.2, 3.5, (f, x, y, z, nx, ny, k) => {
      const band = Math.sin(z * 0.85 + Math.atan2(ny, nx) * 3);
      if (f === 0) {
        const d = Math.hypot(x, y);
        if (d < 1.8) return (Math.sin(ph * 3) > -0.2) ? 11 : 10;
        if (d < 2.7) return 10;
        return 9;
      }
      if (k > 0.86 && band > 0.1) return 9;
      const lit = ny - nx;
      return lit > 0.3 ? 8 : (lit < -0.35 ? 6 : 7);
    });
    // Warm volcanic lava glints peeking through upper fissures
    const glow = Math.sin(ph * 2) > 0 ? 11 : 10;
    pt(-1.5, 3.6, 22, glow, 1.5); pt(1.2, 3.9, 19, 10, 1.5);
    pt(6.2, 6.2, 14, glow, 1.5); pt(-6.5, 5.1, 11.5, 10, 1.5);
    // Tiny mineral spire crusts around base
    for (const [rx, ry, h] of [[-9, -5, 6], [9, -6, 7], [-2, 9, 5], [4, 10, 4.5]]) {
      cylZ(rx, ry, 2, 2 + h, 2.5, 0.7, (f, x, y, z, nx, ny) => ny - nx > 0 ? 4 : 2);
    }
    flush();
    return canvas;
  };
})();
return hydrothermal_vent_iso;
},
function(){
const frozen_waterfall_wall_iso = (() => {
  const S = 82;
  const N = 48;
  const OX = 41;
  const OY = 49;
  const PAL = [
    [0, 0, 0],
    [24, 24, 40],      // 1: dark outline
    [54, 58, 76],      // 2: cliff rock deep
    [82, 88, 110],     // 3: cliff rock mid
    [118, 126, 148],   // 4: cliff rock light
    [38, 92, 152],     // 5: ice deep blue
    [76, 152, 214],    // 6: ice mid blue
    [136, 210, 248],   // 7: ice bright cyan
    [206, 242, 255],   // 8: ice pale frost
    [255, 255, 255],   // 9: pure white specular / sheen
    [164, 214, 240],   // 10: mist cool rim
    [226, 248, 255],   // 11: cold mist bright
    [34, 62, 108],     // 12: deep chasm shadow
  ];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  function reset() {
    grid.fill(0);
    zbuf.fill(-1e9);
  }

  function pt(x, y, z, c, bias = 0) {
    if (!c) return;
    const ix = Math.round(OX + (x - y));
    const iy = Math.round(OY + (x + y) * 0.5 - z);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    const d = x + y + z + bias;
    const i = iy * S + ix;
    if (d >= zbuf[i]) { zbuf[i] = d; grid[i] = c; }
  }

  function px(sx, sy, c, z = 1e6) {
    if (!c) return;
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    const i = iy * S + ix;
    if (z >= zbuf[i]) { zbuf[i] = z; grid[i] = c; }
  }

  function box(x0, y0, z0, x1, y1, z1, cTop, cLeft, cRight, fn) {
    const st = 0.5;
    if (cTop || fn) {
      for (let x = x0; x <= x1; x += st) {
        for (let y = y0; y <= y1; y += st) {
          const c = fn ? fn(0, x, y, z1) : cTop;
          if (c) pt(x, y, z1, c);
        }
      }
    }
    if (cLeft || fn) {
      for (let x = x0; x <= x1; x += st) {
        for (let z = z0; z <= z1; z += st) {
          const c = fn ? fn(1, x, y1, z) : cLeft;
          if (c) pt(x, y1, z, c);
        }
      }
    }
    if (cRight || fn) {
      for (let y = y0; y <= y1; y += st) {
        for (let z = z0; z <= z1; z += st) {
          const c = fn ? fn(2, x1, y, z) : cRight;
          if (c) pt(x1, y, z, c);
        }
      }
    }
  }

  function boxAll(x0, y0, z0, x1, y1, z1, fn) {
    box(x0, y0, z0, x1, y1, z1, 0, 0, 0, fn);
    const st = 0.5;
    for (let x = x0; x <= x1; x += st) {
      for (let z = z0; z <= z1; z += st) {
        const c = fn(3, x, y0, z);
        if (c) pt(x, y0, z, c);
      }
    }
    for (let y = y0; y <= y1; y += st) {
      for (let z = z0; z <= z1; z += st) {
        const c = fn(4, x0, y, z);
        if (c) pt(x0, y, z, c);
      }
    }
  }

  function cylZ(cx, cy, z0, z1, r0, r1, fn, cap = true) {
    const h = Math.max(0.5, z1 - z0);
    for (let z = z0; z <= z1; z += 0.5) {
      const k = (z - z0) / h;
      const r = r0 + (r1 - r0) * k;
      if (r < 0.25) {
        const c = fn(0, cx, cy, z, 0, 0, 1);
        if (c) pt(cx, cy, z, c);
        continue;
      }
      const n = Math.max(12, Math.ceil(r * 10));
      for (let a = 0; a < n; a++) {
        const ang = (a / n) * Math.PI * 2;
        const nx = Math.cos(ang), ny = Math.sin(ang);
        const c = fn(1, cx + nx * r, cy + ny * r, z, nx, ny, k);
        if (c) pt(cx + nx * r, cy + ny * r, z, c);
      }
    }
    if (cap && r1 > 0.2) {
      for (let dy = -Math.ceil(r1); dy <= Math.ceil(r1); dy += 0.5) {
        for (let dx = -Math.ceil(r1); dx <= Math.ceil(r1); dx += 0.5) {
          const d = Math.hypot(dx, dy);
          if (d <= r1) {
            const c = fn(0, cx + dx, cy + dy, z1, dx / r1, dy / r1, 1);
            if (c) pt(cx + dx, cy + dy, z1, c);
          }
        }
      }
    }
  }

  function ellip(cx, cy, cz, rx, ry, rz, fn) {
    const limX = Math.ceil(rx), limY = Math.ceil(ry), limZ = Math.ceil(rz);
    const st = Math.max(0.55, Math.min(0.85, Math.max(rx, ry, rz) / 8));
    for (let dz = -limZ; dz <= limZ; dz += st) {
      const w = dz / rz, w2 = w * w;
      if (w2 > 1.0) continue;
      for (let dy = -limY; dy <= limY; dy += st) {
        const v = dy / ry, vw2 = w2 + v * v;
        if (vw2 > 1.0) continue;
        for (let dx = -limX; dx <= limX; dx += st) {
          const u = dx / rx;
          const d2 = vw2 + u * u;
          if (d2 <= 1.0 && d2 >= 0.52) {
            const c = fn(cx + dx, cy + dy, cz + dz, u, v, w, Math.sqrt(d2));
            if (c) pt(cx + dx, cy + dy, cz + dz, c);
          }
        }
      }
    }
  }

  function line3(x0, y0, z0, x1, y1, z1, r, fn) {
    const len = Math.max(1, Math.hypot(x1 - x0, y1 - y0, z1 - z0));
    const steps = Math.ceil(len * 2.2);
    for (let i = 0; i <= steps; i++) {
      const k = i / steps;
      const x = x0 + (x1 - x0) * k;
      const y = y0 + (y1 - y0) * k;
      const z = z0 + (z1 - z0) * k;
      if (r <= 0.55) {
        const c = fn(k, 0, 0, 1, x, y, z);
        if (c) pt(x, y, z, c);
      } else {
        const rr = Math.ceil(r);
        for (let dz = -rr; dz <= rr; dz += 0.6) {
          for (let dy = -rr; dy <= rr; dy += 0.6) {
            for (let dx = -rr; dx <= rr; dx += 0.6) {
              if (dx * dx + dy * dy + dz * dz <= r * r) {
                const c = fn(k, dx, dy, dz, x + dx, y + dy, z + dz);
                if (c) pt(x + dx, y + dy, z + dz, c);
              }
            }
          }
        }
      }
    }
  }

  function quad3(ax, ay, az, bx, by, bz, cx, cy, cz, dx, dy, dz, fn, bias = 0) {
    const nu = Math.max(2, Math.ceil(Math.max(Math.hypot(bx - ax, by - ay, bz - az), Math.hypot(cx - dx, cy - dy, cz - dz)) * 2.1));
    const nv = Math.max(2, Math.ceil(Math.max(Math.hypot(dx - ax, dy - ay, dz - az), Math.hypot(cx - bx, cy - by, cz - bz)) * 2.1));
    for (let iu = 0; iu <= nu; iu++) {
      const u = iu / nu;
      for (let iv = 0; iv <= nv; iv++) {
        const v = iv / nv;
        const x = (1 - u) * (1 - v) * ax + u * (1 - v) * bx + u * v * cx + (1 - u) * v * dx;
        const y = (1 - u) * (1 - v) * ay + u * (1 - v) * by + u * v * cy + (1 - u) * v * dy;
        const z = (1 - u) * (1 - v) * az + u * (1 - v) * bz + u * v * cz + (1 - u) * v * dz;
        const c = fn(u, v, x, y, z);
        if (c) pt(x, y, z, c, bias);
      }
    }
  }

  function tri3(ax, ay, az, bx, by, bz, cx, cy, cz, fn, bias = 0) {
    const nu = Math.max(2, Math.ceil(Math.max(Math.hypot(bx - ax, by - ay, bz - az), Math.hypot(cx - ax, cy - ay, cz - az)) * 2.2));
    for (let iu = 0; iu <= nu; iu++) {
      const u = iu / nu;
      const nv = Math.max(1, Math.ceil((1 - u) * nu));
      for (let iv = 0; iv <= nv; iv++) {
        const v = (1 - u) * (iv / nv);
        const w = 1 - u - v;
        const x = w * ax + u * bx + v * cx;
        const y = w * ay + u * by + v * cy;
        const z = w * az + u * bz + v * cz;
        const c = fn(u, v, w, x, y, z);
        if (c) pt(x, y, z, c, bias);
      }
    }
  }

  function discZ(cx, cy, z, rx, ry, fn, bias = 0) {
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy += 0.5) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 0.5) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d <= 1.0) {
          const c = fn(dx, dy, d);
          if (c) pt(cx + dx, cy + dy, z, c, bias);
        }
      }
    }
  }

  function flush(outlineIdx = 1) {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = outlineIdx;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    reset();
    const sweep = -22 + (t / N) * 48;
    // Frozen basin base slab
    box(-14, -14, -4, 14, 14, 1, 0, 0, 0, (f, x, y, z) => {
      if (f === 0) {
        if (x > 2 && y > 2) return 7;
        return ((Math.round(x) + Math.round(y)) & 3) === 0 ? 8 : 6;
      }
      return f === 1 ? (z > -1.5 ? 7 : 3) : (z > -1.5 ? 5 : 2);
    });
    // Tall craggy dark-gray rock cliff corner (back L-wall)
    box(-14, -14, 1, 13, -3, 29, 0, 0, 0, (f, x, y, z) => {
      const sh = Math.abs((x - y * 0.5) + z * 0.55 - sweep) < 3.6;
      if (f === 0) return sh ? 9 : (y < -10 ? 8 : 7);
      if (f === 1) {
        // Ice cascade pouring down main front-left cliff face
        const col = Math.sin(x * 0.7) * 0.5 + Math.cos(x * 1.4) * 0.4;
        if (x < -10.5 || x > 10.5) return z > 24 ? 8 : (Math.sin(z * 0.6) > 0.2 ? 3 : 2);
        if (sh) return 9;
        if (z > 25) return 8;
        return col > 0.25 ? 8 : (col > -0.25 ? 7 : 6);
      }
      // Side cliff face (shaded rock with edge frost)
      if (y < -9) return z > 23 ? 7 : 3;
      return z > 24 ? 6 : 2;
    });
    // Right wing rock ridge wrapping around
    box(-14, -14, 1, -3, 13, 27, 0, 0, 0, (f, x, y, z) => {
      if (f === 0) return (x < -9 ? 8 : 7);
      if (f === 1) return z > 22 ? 7 : 3;
      const sh = Math.abs((y + x * 0.3) + z * 0.5 - sweep) < 3.5;
      if (y > -2 && y < 10) {
        if (sh) return 9;
        return Math.sin(y * 0.8) > 0.2 ? 6 : 5;
      }
      return z > 22 ? 6 : 2;
    });
    // Layered 3D hanging massive icicle curtains across both waterfall drops
    const ic1 = [-9, -6, -3, 0, 3, 6, 9];
    for (let i = 0; i < ic1.length; i++) {
      const ix = ic1[i];
      const len = 18 + ((i * 7) % 9);
      const r = 1.6 + (i % 2) * 0.5;
      cylZ(ix, -2.0, 29 - len, 29.5, 0.25, r, (f, x, y, z, nx) => {
        if (Math.abs(x + z * 0.55 - sweep) < 3.4) return 9;
        return nx < -0.15 ? 8 : (nx > 0.35 ? 5 : 6);
      });
    }
    const ic2 = [0, 3.5, 7, 10.2];
    for (let i = 0; i < ic2.length; i++) {
      const iy = ic2[i];
      const len = 15 + ((i * 5) % 8);
      cylZ(-2.0, iy, 27 - len, 27.5, 0.25, 1.5, (f, x, y, z, nx) => {
        if (Math.abs(y + z * 0.55 - sweep) < 3.2) return 9;
        return nx < 0 ? 7 : 5;
      });
    }
    // Ice stalagmite mounds splashing up at base of falls
    for (const [mx, my, mh] of [[-5, 0, 7], [2, 1, 9], [8, 0, 6], [1, 7, 7]]) {
      cylZ(mx, my, 1, 1 + mh, 2.8, 0.7, (f, x, y, z, nx) => nx < -0.2 ? 8 : (nx > 0.3 ? 5 : 7));
    }
    // Thick overhanging snow/ice cap on top crest
    discZ(-4, -8, 29.5, 10, 5, (dx, dy) => dy < -1 ? 9 : 8, 0.5);
    discZ(-8, 1, 27.5, 5, 10, (dx, dy) => dx < -1 ? 9 : 7, 0.5);
    // Drifting cold mist puffs along the icy plunge pool
    for (let i = 0; i < 6; i++) {
      const p = ((t / N) + i / 6) % 1;
      const mx = -8 + p * 20;
      const my = 4 + Math.sin(p * Math.PI * 2 + i) * 3.5;
      const mz = 2.5 + Math.sin(p * Math.PI) * 3.0;
      ellip(mx, my, mz, 2.8, 2.2, 1.4, (x, y, z, u, v, w) => w > 0.3 ? 11 : 10);
    }
    flush();
    return canvas;
  };
})();
return frozen_waterfall_wall_iso;
},
function(){
const tide_pool_rocks_iso = (() => {
  const S = 80;
  const N = 48;
  const OX = 40;
  const OY = 45;
  const PAL = [
    [0, 0, 0],
    [22, 16, 26],      // 1: dark outline
    [42, 34, 38],      // 2: wet rock deep
    [68, 56, 60],      // 3: wet rock mid
    [102, 86, 88],     // 4: wet rock light
    [154, 146, 150],   // 5: wet rock sheen glint
    [24, 96, 128],     // 6: pool deep teal
    [46, 154, 186],    // 7: pool clear mid
    [104, 212, 232],   // 8: pool bright shallow
    [216, 248, 255],   // 9: water ripple light
    [156, 36, 44],     // 10: starfish shade
    [232, 68, 62],     // 11: starfish bright red
    [255, 166, 134],   // 12: starfish dot highlight
    [48, 124, 72],     // 13: tiny moss kelp tuft
    [98, 178, 96],     // 14: moss light
    [255, 255, 255],   // 15: wet rock sparkle
  ];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  function reset() {
    grid.fill(0);
    zbuf.fill(-1e9);
  }

  function pt(x, y, z, c, bias = 0) {
    if (!c) return;
    const ix = Math.round(OX + (x - y));
    const iy = Math.round(OY + (x + y) * 0.5 - z);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    const d = x + y + z + bias;
    const i = iy * S + ix;
    if (d >= zbuf[i]) { zbuf[i] = d; grid[i] = c; }
  }

  function px(sx, sy, c, z = 1e6) {
    if (!c) return;
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    const i = iy * S + ix;
    if (z >= zbuf[i]) { zbuf[i] = z; grid[i] = c; }
  }

  function box(x0, y0, z0, x1, y1, z1, cTop, cLeft, cRight, fn) {
    const st = 0.5;
    if (cTop || fn) {
      for (let x = x0; x <= x1; x += st) {
        for (let y = y0; y <= y1; y += st) {
          const c = fn ? fn(0, x, y, z1) : cTop;
          if (c) pt(x, y, z1, c);
        }
      }
    }
    if (cLeft || fn) {
      for (let x = x0; x <= x1; x += st) {
        for (let z = z0; z <= z1; z += st) {
          const c = fn ? fn(1, x, y1, z) : cLeft;
          if (c) pt(x, y1, z, c);
        }
      }
    }
    if (cRight || fn) {
      for (let y = y0; y <= y1; y += st) {
        for (let z = z0; z <= z1; z += st) {
          const c = fn ? fn(2, x1, y, z) : cRight;
          if (c) pt(x1, y, z, c);
        }
      }
    }
  }

  function boxAll(x0, y0, z0, x1, y1, z1, fn) {
    box(x0, y0, z0, x1, y1, z1, 0, 0, 0, fn);
    const st = 0.5;
    for (let x = x0; x <= x1; x += st) {
      for (let z = z0; z <= z1; z += st) {
        const c = fn(3, x, y0, z);
        if (c) pt(x, y0, z, c);
      }
    }
    for (let y = y0; y <= y1; y += st) {
      for (let z = z0; z <= z1; z += st) {
        const c = fn(4, x0, y, z);
        if (c) pt(x0, y, z, c);
      }
    }
  }

  function cylZ(cx, cy, z0, z1, r0, r1, fn, cap = true) {
    const h = Math.max(0.5, z1 - z0);
    for (let z = z0; z <= z1; z += 0.5) {
      const k = (z - z0) / h;
      const r = r0 + (r1 - r0) * k;
      if (r < 0.25) {
        const c = fn(0, cx, cy, z, 0, 0, 1);
        if (c) pt(cx, cy, z, c);
        continue;
      }
      const n = Math.max(12, Math.ceil(r * 10));
      for (let a = 0; a < n; a++) {
        const ang = (a / n) * Math.PI * 2;
        const nx = Math.cos(ang), ny = Math.sin(ang);
        const c = fn(1, cx + nx * r, cy + ny * r, z, nx, ny, k);
        if (c) pt(cx + nx * r, cy + ny * r, z, c);
      }
    }
    if (cap && r1 > 0.2) {
      for (let dy = -Math.ceil(r1); dy <= Math.ceil(r1); dy += 0.5) {
        for (let dx = -Math.ceil(r1); dx <= Math.ceil(r1); dx += 0.5) {
          const d = Math.hypot(dx, dy);
          if (d <= r1) {
            const c = fn(0, cx + dx, cy + dy, z1, dx / r1, dy / r1, 1);
            if (c) pt(cx + dx, cy + dy, z1, c);
          }
        }
      }
    }
  }

  function ellip(cx, cy, cz, rx, ry, rz, fn) {
    const limX = Math.ceil(rx), limY = Math.ceil(ry), limZ = Math.ceil(rz);
    const st = Math.max(0.55, Math.min(0.85, Math.max(rx, ry, rz) / 8));
    for (let dz = -limZ; dz <= limZ; dz += st) {
      const w = dz / rz, w2 = w * w;
      if (w2 > 1.0) continue;
      for (let dy = -limY; dy <= limY; dy += st) {
        const v = dy / ry, vw2 = w2 + v * v;
        if (vw2 > 1.0) continue;
        for (let dx = -limX; dx <= limX; dx += st) {
          const u = dx / rx;
          const d2 = vw2 + u * u;
          if (d2 <= 1.0 && d2 >= 0.52) {
            const c = fn(cx + dx, cy + dy, cz + dz, u, v, w, Math.sqrt(d2));
            if (c) pt(cx + dx, cy + dy, cz + dz, c);
          }
        }
      }
    }
  }

  function line3(x0, y0, z0, x1, y1, z1, r, fn) {
    const len = Math.max(1, Math.hypot(x1 - x0, y1 - y0, z1 - z0));
    const steps = Math.ceil(len * 2.2);
    for (let i = 0; i <= steps; i++) {
      const k = i / steps;
      const x = x0 + (x1 - x0) * k;
      const y = y0 + (y1 - y0) * k;
      const z = z0 + (z1 - z0) * k;
      if (r <= 0.55) {
        const c = fn(k, 0, 0, 1, x, y, z);
        if (c) pt(x, y, z, c);
      } else {
        const rr = Math.ceil(r);
        for (let dz = -rr; dz <= rr; dz += 0.6) {
          for (let dy = -rr; dy <= rr; dy += 0.6) {
            for (let dx = -rr; dx <= rr; dx += 0.6) {
              if (dx * dx + dy * dy + dz * dz <= r * r) {
                const c = fn(k, dx, dy, dz, x + dx, y + dy, z + dz);
                if (c) pt(x + dx, y + dy, z + dz, c);
              }
            }
          }
        }
      }
    }
  }

  function quad3(ax, ay, az, bx, by, bz, cx, cy, cz, dx, dy, dz, fn, bias = 0) {
    const nu = Math.max(2, Math.ceil(Math.max(Math.hypot(bx - ax, by - ay, bz - az), Math.hypot(cx - dx, cy - dy, cz - dz)) * 2.1));
    const nv = Math.max(2, Math.ceil(Math.max(Math.hypot(dx - ax, dy - ay, dz - az), Math.hypot(cx - bx, cy - by, cz - bz)) * 2.1));
    for (let iu = 0; iu <= nu; iu++) {
      const u = iu / nu;
      for (let iv = 0; iv <= nv; iv++) {
        const v = iv / nv;
        const x = (1 - u) * (1 - v) * ax + u * (1 - v) * bx + u * v * cx + (1 - u) * v * dx;
        const y = (1 - u) * (1 - v) * ay + u * (1 - v) * by + u * v * cy + (1 - u) * v * dy;
        const z = (1 - u) * (1 - v) * az + u * (1 - v) * bz + u * v * cz + (1 - u) * v * dz;
        const c = fn(u, v, x, y, z);
        if (c) pt(x, y, z, c, bias);
      }
    }
  }

  function tri3(ax, ay, az, bx, by, bz, cx, cy, cz, fn, bias = 0) {
    const nu = Math.max(2, Math.ceil(Math.max(Math.hypot(bx - ax, by - ay, bz - az), Math.hypot(cx - ax, cy - ay, cz - az)) * 2.2));
    for (let iu = 0; iu <= nu; iu++) {
      const u = iu / nu;
      const nv = Math.max(1, Math.ceil((1 - u) * nu));
      for (let iv = 0; iv <= nv; iv++) {
        const v = (1 - u) * (iv / nv);
        const w = 1 - u - v;
        const x = w * ax + u * bx + v * cx;
        const y = w * ay + u * by + v * cy;
        const z = w * az + u * bz + v * cz;
        const c = fn(u, v, w, x, y, z);
        if (c) pt(x, y, z, c, bias);
      }
    }
  }

  function discZ(cx, cy, z, rx, ry, fn, bias = 0) {
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy += 0.5) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 0.5) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d <= 1.0) {
          const c = fn(dx, dy, d);
          if (c) pt(cx + dx, cy + dy, z, c, bias);
        }
      }
    }
  }

  function flush(outlineIdx = 1) {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = outlineIdx;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    reset();
    // Wet dark-brown rocky coastal cutaway slab
    box(-14, -14, -5, 14, 14, 1, 0, 0, 0, (f, x, y, z) => {
      if (f === 0) {
        const d = Math.hypot((x - 1) / 9.5, (y - 1) / 8.5);
        if (d < 1.0) return d > 0.82 ? 6 : (d < 0.45 ? 8 : 7);
        const n = Math.sin(x * 0.6 + y * 0.4);
        if (n > 0.55) return 4;
        return n < -0.45 ? 2 : 3;
      }
      const n = ((Math.round(x * 3) + Math.round(z * 5) + Math.round(y * 7)) & 3);
      return f === 1 ? (n === 0 ? 4 : 3) : (z < -3 ? 2 : 3);
    });
    // Raised wet rock rim boulders framing the recessed tide pool
    const rocks = [
      [-10, -9, 3, 6.2, 5.5, 5.2], [-3, -11, 2.5, 5.5, 4.5, 4.2], [5, -10, 2.8, 6.0, 4.8, 4.6],
      [-11, -1, 2.6, 4.6, 6.0, 4.4], [-10, 7, 2.2, 5.0, 5.2, 3.6], [11, -3, 2.4, 4.2, 5.8, 3.8],
      [9, 9, 1.8, 4.5, 4.2, 2.8], [-2, 11, 1.6, 5.0, 3.6, 2.5], [11, 4, 2.0, 3.8, 4.2, 3.2]
    ];
    for (const [rx, ry, rz, sx, sy, sz] of rocks) {
      ellip(rx, ry, rz, sx, sy, sz, (x, y, z, u, v, w) => {
        if (Math.hypot((x - 1) / 8.6, (y - 1) / 7.8) < 0.96 && z < 3.5) return 0;
        const lum = w * 0.85 - u * 0.35 + v * 0.1;
        if (lum > 0.72) return 5;
        if (lum > 0.30) return 4;
        if (lum > -0.22) return 3;
        return 2;
      });
    }
    // Tiny green sea-moss kelp tufts clinging to wet rim
    for (const [mx, my, mz] of [[-7, -5, 5.2], [-9, 2, 4.6], [7, -7, 4.8], [8, 6, 3.2]]) {
      ellip(mx, my, mz, 2.3, 2.0, 1.4, (x, y, z, u, v, w) => w > 0.25 ? 14 : 13);
    }
    // Bright vivid red 5-armed starfish resting visibly inside the clear pool!
    const stX = 1.5, stY = 1.5, stZ = 1.4;
    for (let a = 0; a < 5; a++) {
      const ang = (a / 5) * Math.PI * 2 + 0.35;
      line3(stX, stY, stZ, stX + Math.cos(ang) * 4.8, stY + Math.sin(ang) * 4.8, stZ, 1.15, (k, dx, dy, dz) => {
        if (k < 0.15) return 12;
        if (k > 0.45 && k < 0.58) return 12;
        return dz > 0.2 ? 11 : 10;
      });
    }
    pt(stX, stY, stZ + 0.9, 12, 0.5);
    // Animated concentric ripple ring on the clear pool surface
    const rp = (t / N);
    const rr = 1.5 + rp * 6.4;
    if (rp < 0.86) {
      for (let a = 0; a < 28; a++) {
        const ang = (a / 28) * Math.PI * 2;
        const rx = 1 + Math.cos(ang) * rr, ry = 1 + Math.sin(ang) * rr;
        if (Math.hypot((rx - 1) / 8.5, (ry - 1) / 7.6) < 0.92) pt(rx, ry, 1.65, rp < 0.45 ? 9 : 8, 0.4);
      }
    }
    // Sparkle glints dancing on wet rock sheen
    const gl = [[-9, -8, 8.2], [4, -10, 7.1], [-10, 5, 5.6], [10, -2, 6.0]];
    const gi = Math.floor((t / N) * 4) % 4;
    pt(gl[gi][0], gl[gi][1], gl[gi][2], 15, 2.0);
    pt(gl[(gi + 2) % 4][0], gl[(gi + 2) % 4][1], gl[(gi + 2) % 4][2], 15, 2.0);
    flush();
    return canvas;
  };
})();
return tide_pool_rocks_iso;
},
function(){
const crystal_cliff_ridge_iso = (() => {
  const S = 82;
  const N = 48;
  const OX = 41;
  const OY = 53;
  const PAL = [
    [0, 0, 0],
    [22, 14, 34],      // 1: dark outline
    [48, 30, 68],      // 2: cliff purple deep
    [76, 48, 102],     // 3: cliff purple mid
    [110, 74, 140],    // 4: cliff purple light
    [52, 92, 178],     // 5: cyan crystal deep
    [76, 174, 236],    // 6: cyan crystal mid
    [146, 228, 255],   // 7: cyan crystal bright
    [98, 42, 152],     // 8: violet crystal deep
    [164, 82, 226],    // 9: violet crystal mid
    [224, 156, 255],   // 10: violet crystal bright
    [255, 255, 255],   // 11: pure white ridge glint
    [214, 248, 255],   // 12: pale mote glow
    [32, 20, 48],      // 13: dark crevice
  ];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  function reset() {
    grid.fill(0);
    zbuf.fill(-1e9);
  }

  function pt(x, y, z, c, bias = 0) {
    if (!c) return;
    const ix = Math.round(OX + (x - y));
    const iy = Math.round(OY + (x + y) * 0.5 - z);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    const d = x + y + z + bias;
    const i = iy * S + ix;
    if (d >= zbuf[i]) { zbuf[i] = d; grid[i] = c; }
  }

  function px(sx, sy, c, z = 1e6) {
    if (!c) return;
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    const i = iy * S + ix;
    if (z >= zbuf[i]) { zbuf[i] = z; grid[i] = c; }
  }

  function box(x0, y0, z0, x1, y1, z1, cTop, cLeft, cRight, fn) {
    const st = 0.5;
    if (cTop || fn) {
      for (let x = x0; x <= x1; x += st) {
        for (let y = y0; y <= y1; y += st) {
          const c = fn ? fn(0, x, y, z1) : cTop;
          if (c) pt(x, y, z1, c);
        }
      }
    }
    if (cLeft || fn) {
      for (let x = x0; x <= x1; x += st) {
        for (let z = z0; z <= z1; z += st) {
          const c = fn ? fn(1, x, y1, z) : cLeft;
          if (c) pt(x, y1, z, c);
        }
      }
    }
    if (cRight || fn) {
      for (let y = y0; y <= y1; y += st) {
        for (let z = z0; z <= z1; z += st) {
          const c = fn ? fn(2, x1, y, z) : cRight;
          if (c) pt(x1, y, z, c);
        }
      }
    }
  }

  function boxAll(x0, y0, z0, x1, y1, z1, fn) {
    box(x0, y0, z0, x1, y1, z1, 0, 0, 0, fn);
    const st = 0.5;
    for (let x = x0; x <= x1; x += st) {
      for (let z = z0; z <= z1; z += st) {
        const c = fn(3, x, y0, z);
        if (c) pt(x, y0, z, c);
      }
    }
    for (let y = y0; y <= y1; y += st) {
      for (let z = z0; z <= z1; z += st) {
        const c = fn(4, x0, y, z);
        if (c) pt(x0, y, z, c);
      }
    }
  }

  function cylZ(cx, cy, z0, z1, r0, r1, fn, cap = true) {
    const h = Math.max(0.5, z1 - z0);
    for (let z = z0; z <= z1; z += 0.5) {
      const k = (z - z0) / h;
      const r = r0 + (r1 - r0) * k;
      if (r < 0.25) {
        const c = fn(0, cx, cy, z, 0, 0, 1);
        if (c) pt(cx, cy, z, c);
        continue;
      }
      const n = Math.max(12, Math.ceil(r * 10));
      for (let a = 0; a < n; a++) {
        const ang = (a / n) * Math.PI * 2;
        const nx = Math.cos(ang), ny = Math.sin(ang);
        const c = fn(1, cx + nx * r, cy + ny * r, z, nx, ny, k);
        if (c) pt(cx + nx * r, cy + ny * r, z, c);
      }
    }
    if (cap && r1 > 0.2) {
      for (let dy = -Math.ceil(r1); dy <= Math.ceil(r1); dy += 0.5) {
        for (let dx = -Math.ceil(r1); dx <= Math.ceil(r1); dx += 0.5) {
          const d = Math.hypot(dx, dy);
          if (d <= r1) {
            const c = fn(0, cx + dx, cy + dy, z1, dx / r1, dy / r1, 1);
            if (c) pt(cx + dx, cy + dy, z1, c);
          }
        }
      }
    }
  }

  function ellip(cx, cy, cz, rx, ry, rz, fn) {
    const limX = Math.ceil(rx), limY = Math.ceil(ry), limZ = Math.ceil(rz);
    const st = Math.max(0.55, Math.min(0.85, Math.max(rx, ry, rz) / 8));
    for (let dz = -limZ; dz <= limZ; dz += st) {
      const w = dz / rz, w2 = w * w;
      if (w2 > 1.0) continue;
      for (let dy = -limY; dy <= limY; dy += st) {
        const v = dy / ry, vw2 = w2 + v * v;
        if (vw2 > 1.0) continue;
        for (let dx = -limX; dx <= limX; dx += st) {
          const u = dx / rx;
          const d2 = vw2 + u * u;
          if (d2 <= 1.0 && d2 >= 0.52) {
            const c = fn(cx + dx, cy + dy, cz + dz, u, v, w, Math.sqrt(d2));
            if (c) pt(cx + dx, cy + dy, cz + dz, c);
          }
        }
      }
    }
  }

  function line3(x0, y0, z0, x1, y1, z1, r, fn) {
    const len = Math.max(1, Math.hypot(x1 - x0, y1 - y0, z1 - z0));
    const steps = Math.ceil(len * 2.2);
    for (let i = 0; i <= steps; i++) {
      const k = i / steps;
      const x = x0 + (x1 - x0) * k;
      const y = y0 + (y1 - y0) * k;
      const z = z0 + (z1 - z0) * k;
      if (r <= 0.55) {
        const c = fn(k, 0, 0, 1, x, y, z);
        if (c) pt(x, y, z, c);
      } else {
        const rr = Math.ceil(r);
        for (let dz = -rr; dz <= rr; dz += 0.6) {
          for (let dy = -rr; dy <= rr; dy += 0.6) {
            for (let dx = -rr; dx <= rr; dx += 0.6) {
              if (dx * dx + dy * dy + dz * dz <= r * r) {
                const c = fn(k, dx, dy, dz, x + dx, y + dy, z + dz);
                if (c) pt(x + dx, y + dy, z + dz, c);
              }
            }
          }
        }
      }
    }
  }

  function quad3(ax, ay, az, bx, by, bz, cx, cy, cz, dx, dy, dz, fn, bias = 0) {
    const nu = Math.max(2, Math.ceil(Math.max(Math.hypot(bx - ax, by - ay, bz - az), Math.hypot(cx - dx, cy - dy, cz - dz)) * 2.1));
    const nv = Math.max(2, Math.ceil(Math.max(Math.hypot(dx - ax, dy - ay, dz - az), Math.hypot(cx - bx, cy - by, cz - bz)) * 2.1));
    for (let iu = 0; iu <= nu; iu++) {
      const u = iu / nu;
      for (let iv = 0; iv <= nv; iv++) {
        const v = iv / nv;
        const x = (1 - u) * (1 - v) * ax + u * (1 - v) * bx + u * v * cx + (1 - u) * v * dx;
        const y = (1 - u) * (1 - v) * ay + u * (1 - v) * by + u * v * cy + (1 - u) * v * dy;
        const z = (1 - u) * (1 - v) * az + u * (1 - v) * bz + u * v * cz + (1 - u) * v * dz;
        const c = fn(u, v, x, y, z);
        if (c) pt(x, y, z, c, bias);
      }
    }
  }

  function tri3(ax, ay, az, bx, by, bz, cx, cy, cz, fn, bias = 0) {
    const nu = Math.max(2, Math.ceil(Math.max(Math.hypot(bx - ax, by - ay, bz - az), Math.hypot(cx - ax, cy - ay, cz - az)) * 2.2));
    for (let iu = 0; iu <= nu; iu++) {
      const u = iu / nu;
      const nv = Math.max(1, Math.ceil((1 - u) * nu));
      for (let iv = 0; iv <= nv; iv++) {
        const v = (1 - u) * (iv / nv);
        const w = 1 - u - v;
        const x = w * ax + u * bx + v * cx;
        const y = w * ay + u * by + v * cy;
        const z = w * az + u * bz + v * cz;
        const c = fn(u, v, w, x, y, z);
        if (c) pt(x, y, z, c, bias);
      }
    }
  }

  function discZ(cx, cy, z, rx, ry, fn, bias = 0) {
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy += 0.5) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 0.5) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d <= 1.0) {
          const c = fn(dx, dy, d);
          if (c) pt(cx + dx, cy + dy, z, c, bias);
        }
      }
    }
  }

  function flush(outlineIdx = 1) {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = outlineIdx;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function crystalPrism(bx, by, bz, tx, ty, tz, r, palDeep, palMid, palBri, glint) {
    const dx = tx - bx, dy = ty - by, dz = tz - bz;
    const len = Math.hypot(dx, dy, dz);
    const ux = dx / len, uy = dy / len, uz = dz / len;
    const px = Math.abs(uz) < 0.9 ? -uy : 0, py = Math.abs(uz) < 0.9 ? ux : -uz, pz = Math.abs(uz) < 0.9 ? 0 : uy;
    const pl = Math.hypot(px, py, pz) || 1;
    const ax = px / pl, ay = py / pl, az = pz / pl;
    const qx = uy * az - uz * ay, qy = uz * ax - ux * az, qz = ux * ay - uy * ax;
    const steps = Math.ceil(len * 2.2);
    for (let i = 0; i <= steps; i++) {
      const k = i / steps;
      const rad = k < 0.72 ? r : r * (1 - (k - 0.72) / 0.28);
      const cx = bx + dx * k, cy = by + dy * k, cz = bz + dz * k;
      const sides = 6;
      for (let s = 0; s < sides; s++) {
        const a0 = (s / sides) * Math.PI * 2;
        const a1 = ((s + 1) / sides) * Math.PI * 2;
        const nx = Math.cos((a0 + a1) * 0.5) * ax + Math.sin((a0 + a1) * 0.5) * qx;
        const ny = Math.cos((a0 + a1) * 0.5) * ay + Math.sin((a0 + a1) * 0.5) * qy;
        const nz = Math.cos((a0 + a1) * 0.5) * az + Math.sin((a0 + a1) * 0.5) * qz;
        const lit = nz * 0.7 - nx * 0.45 + ny * 0.15;
        const fc = lit > 0.35 ? palBri : (lit > -0.15 ? palMid : palDeep);
        for (let m = 0; m <= 5; m++) {
          const ang = a0 + (a1 - a0) * (m / 5);
          const vx = cx + (Math.cos(ang) * ax + Math.sin(ang) * qx) * rad;
          const vy = cy + (Math.cos(ang) * ay + Math.sin(ang) * qy) * rad;
          const vz = cz + (Math.cos(ang) * az + Math.sin(ang) * qz) * rad;
          const isRidge = (m === 0 && glint && lit > 0.1);
          pt(vx, vy, vz, isRidge ? 11 : fc);
        }
      }
    }
    if (glint) pt(tx, ty, tz, 11, 1.5);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    reset();
    // Dark purple rocky cliff diorama base
    box(-14, -14, -4, 14, 14, 4, 0, 0, 0, (f, x, y, z) => {
      if (f === 0) {
        const r = Math.sin(x * 0.5 + y * 0.3);
        return r > 0.4 ? 4 : (r < -0.45 ? 13 : 3);
      }
      const n = ((Math.round(x * 3) + Math.round(z * 4) + Math.round(y * 5)) & 3);
      return f === 1 ? (n === 0 ? 4 : 3) : (z < -1 ? 13 : 2);
    });
    // Stepped upper dark-purple cliff shoulder
    box(-13, -13, 4, 5, 4, 10, 0, 0, 0, (f, x, y, z) => {
      if (f === 0) return (x + y < -8) ? 4 : 3;
      return f === 1 ? (z > 8 ? 4 : 3) : 2;
    });
    ellip(2, 6, 4.5, 8.5, 7.0, 4.2, (x, y, z, u, v, w) => w > 0.35 ? 4 : (u > 0.3 ? 2 : 3));
    // Cluster of 7 angled hexagonal cyan & violet crystal spires
    const prisms = [
      [-1, -2, 8, -2, -6, 36, 3.8, 5, 6, 7],   // tall cyan hero
      [-8, -5, 8, -14, -8, 28, 3.0, 8, 9, 10], // violet left
      [5, -3, 6, 12, -8, 29, 3.2, 8, 9, 10],   // violet right
      [-6, 4, 4, -11, 11, 21, 2.7, 5, 6, 7],   // cyan front-left
      [2, 5, 4, 9, 11, 20, 2.6, 5, 6, 7],      // cyan front-right
      [8, 3, 4, 14, 7, 17, 2.2, 8, 9, 10],     // small violet right
      [-2, 7, 4, -3, 13, 16, 2.1, 8, 9, 10]    // small violet front
    ];
    const active = Math.floor((t / N) * prisms.length) % prisms.length;
    for (let i = 0; i < prisms.length; i++) {
      const p = prisms[i];
      crystalPrism(p[0], p[1], p[2], p[3], p[4], p[5], p[6], p[7], p[8], p[9], i === active || i === (active + 3) % prisms.length);
    }
    // Two softly floating pale crystal light motes
    const m1z = 31 + Math.sin(ph * 2) * 2.5, m2z = 26 + Math.cos(ph * 2) * 2.2;
    pt(-10, -1, m1z, 12, 3); pt(-10, -1, m1z + 0.8, 11, 3);
    pt(10, 2, m2z, 12, 3); pt(10, 2, m2z + 0.8, 11, 3);
    flush();
    return canvas;
  };
})();
return crystal_cliff_ridge_iso;
},
function(){
const cenote_sinkhole_iso = (() => {
  const S = 82;
  const N = 48;
  const OX = 41;
  const OY = 45;
  const PAL = [
    [0, 0, 0],
    [22, 22, 34],      // 1: dark outline
    [104, 96, 86],     // 2: limestone deep
    [152, 140, 124],   // 3: limestone mid
    [198, 186, 166],   // 4: limestone bright
    [24, 68, 42],      // 5: grass deep
    [42, 118, 58],     // 6: grass mid
    [82, 170, 76],     // 7: grass bright
    [142, 214, 102],   // 8: grass highlight
    [16, 76, 126],     // 9: cenote deep blue
    [32, 144, 198],    // 10: cenote vivid blue
    [82, 214, 240],    // 11: cenote crystal cyan
    [176, 246, 255],   // 12: water ring light
    [255, 255, 255],   // 13: sunbeam crisp white
    [76, 68, 62],      // 14: inner rock wall shadow
  ];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  function reset() {
    grid.fill(0);
    zbuf.fill(-1e9);
  }

  function pt(x, y, z, c, bias = 0) {
    if (!c) return;
    const ix = Math.round(OX + (x - y));
    const iy = Math.round(OY + (x + y) * 0.5 - z);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    const d = x + y + z + bias;
    const i = iy * S + ix;
    if (d >= zbuf[i]) { zbuf[i] = d; grid[i] = c; }
  }

  function px(sx, sy, c, z = 1e6) {
    if (!c) return;
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    const i = iy * S + ix;
    if (z >= zbuf[i]) { zbuf[i] = z; grid[i] = c; }
  }

  function box(x0, y0, z0, x1, y1, z1, cTop, cLeft, cRight, fn) {
    const st = 0.5;
    if (cTop || fn) {
      for (let x = x0; x <= x1; x += st) {
        for (let y = y0; y <= y1; y += st) {
          const c = fn ? fn(0, x, y, z1) : cTop;
          if (c) pt(x, y, z1, c);
        }
      }
    }
    if (cLeft || fn) {
      for (let x = x0; x <= x1; x += st) {
        for (let z = z0; z <= z1; z += st) {
          const c = fn ? fn(1, x, y1, z) : cLeft;
          if (c) pt(x, y1, z, c);
        }
      }
    }
    if (cRight || fn) {
      for (let y = y0; y <= y1; y += st) {
        for (let z = z0; z <= z1; z += st) {
          const c = fn ? fn(2, x1, y, z) : cRight;
          if (c) pt(x1, y, z, c);
        }
      }
    }
  }

  function boxAll(x0, y0, z0, x1, y1, z1, fn) {
    box(x0, y0, z0, x1, y1, z1, 0, 0, 0, fn);
    const st = 0.5;
    for (let x = x0; x <= x1; x += st) {
      for (let z = z0; z <= z1; z += st) {
        const c = fn(3, x, y0, z);
        if (c) pt(x, y0, z, c);
      }
    }
    for (let y = y0; y <= y1; y += st) {
      for (let z = z0; z <= z1; z += st) {
        const c = fn(4, x0, y, z);
        if (c) pt(x0, y, z, c);
      }
    }
  }

  function cylZ(cx, cy, z0, z1, r0, r1, fn, cap = true) {
    const h = Math.max(0.5, z1 - z0);
    for (let z = z0; z <= z1; z += 0.5) {
      const k = (z - z0) / h;
      const r = r0 + (r1 - r0) * k;
      if (r < 0.25) {
        const c = fn(0, cx, cy, z, 0, 0, 1);
        if (c) pt(cx, cy, z, c);
        continue;
      }
      const n = Math.max(12, Math.ceil(r * 10));
      for (let a = 0; a < n; a++) {
        const ang = (a / n) * Math.PI * 2;
        const nx = Math.cos(ang), ny = Math.sin(ang);
        const c = fn(1, cx + nx * r, cy + ny * r, z, nx, ny, k);
        if (c) pt(cx + nx * r, cy + ny * r, z, c);
      }
    }
    if (cap && r1 > 0.2) {
      for (let dy = -Math.ceil(r1); dy <= Math.ceil(r1); dy += 0.5) {
        for (let dx = -Math.ceil(r1); dx <= Math.ceil(r1); dx += 0.5) {
          const d = Math.hypot(dx, dy);
          if (d <= r1) {
            const c = fn(0, cx + dx, cy + dy, z1, dx / r1, dy / r1, 1);
            if (c) pt(cx + dx, cy + dy, z1, c);
          }
        }
      }
    }
  }

  function ellip(cx, cy, cz, rx, ry, rz, fn) {
    const limX = Math.ceil(rx), limY = Math.ceil(ry), limZ = Math.ceil(rz);
    const st = Math.max(0.55, Math.min(0.85, Math.max(rx, ry, rz) / 8));
    for (let dz = -limZ; dz <= limZ; dz += st) {
      const w = dz / rz, w2 = w * w;
      if (w2 > 1.0) continue;
      for (let dy = -limY; dy <= limY; dy += st) {
        const v = dy / ry, vw2 = w2 + v * v;
        if (vw2 > 1.0) continue;
        for (let dx = -limX; dx <= limX; dx += st) {
          const u = dx / rx;
          const d2 = vw2 + u * u;
          if (d2 <= 1.0 && d2 >= 0.52) {
            const c = fn(cx + dx, cy + dy, cz + dz, u, v, w, Math.sqrt(d2));
            if (c) pt(cx + dx, cy + dy, cz + dz, c);
          }
        }
      }
    }
  }

  function line3(x0, y0, z0, x1, y1, z1, r, fn) {
    const len = Math.max(1, Math.hypot(x1 - x0, y1 - y0, z1 - z0));
    const steps = Math.ceil(len * 2.2);
    for (let i = 0; i <= steps; i++) {
      const k = i / steps;
      const x = x0 + (x1 - x0) * k;
      const y = y0 + (y1 - y0) * k;
      const z = z0 + (z1 - z0) * k;
      if (r <= 0.55) {
        const c = fn(k, 0, 0, 1, x, y, z);
        if (c) pt(x, y, z, c);
      } else {
        const rr = Math.ceil(r);
        for (let dz = -rr; dz <= rr; dz += 0.6) {
          for (let dy = -rr; dy <= rr; dy += 0.6) {
            for (let dx = -rr; dx <= rr; dx += 0.6) {
              if (dx * dx + dy * dy + dz * dz <= r * r) {
                const c = fn(k, dx, dy, dz, x + dx, y + dy, z + dz);
                if (c) pt(x + dx, y + dy, z + dz, c);
              }
            }
          }
        }
      }
    }
  }

  function quad3(ax, ay, az, bx, by, bz, cx, cy, cz, dx, dy, dz, fn, bias = 0) {
    const nu = Math.max(2, Math.ceil(Math.max(Math.hypot(bx - ax, by - ay, bz - az), Math.hypot(cx - dx, cy - dy, cz - dz)) * 2.1));
    const nv = Math.max(2, Math.ceil(Math.max(Math.hypot(dx - ax, dy - ay, dz - az), Math.hypot(cx - bx, cy - by, cz - bz)) * 2.1));
    for (let iu = 0; iu <= nu; iu++) {
      const u = iu / nu;
      for (let iv = 0; iv <= nv; iv++) {
        const v = iv / nv;
        const x = (1 - u) * (1 - v) * ax + u * (1 - v) * bx + u * v * cx + (1 - u) * v * dx;
        const y = (1 - u) * (1 - v) * ay + u * (1 - v) * by + u * v * cy + (1 - u) * v * dy;
        const z = (1 - u) * (1 - v) * az + u * (1 - v) * bz + u * v * cz + (1 - u) * v * dz;
        const c = fn(u, v, x, y, z);
        if (c) pt(x, y, z, c, bias);
      }
    }
  }

  function tri3(ax, ay, az, bx, by, bz, cx, cy, cz, fn, bias = 0) {
    const nu = Math.max(2, Math.ceil(Math.max(Math.hypot(bx - ax, by - ay, bz - az), Math.hypot(cx - ax, cy - ay, cz - az)) * 2.2));
    for (let iu = 0; iu <= nu; iu++) {
      const u = iu / nu;
      const nv = Math.max(1, Math.ceil((1 - u) * nu));
      for (let iv = 0; iv <= nv; iv++) {
        const v = (1 - u) * (iv / nv);
        const w = 1 - u - v;
        const x = w * ax + u * bx + v * cx;
        const y = w * ay + u * by + v * cy;
        const z = w * az + u * bz + v * cz;
        const c = fn(u, v, w, x, y, z);
        if (c) pt(x, y, z, c, bias);
      }
    }
  }

  function discZ(cx, cy, z, rx, ry, fn, bias = 0) {
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy += 0.5) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 0.5) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d <= 1.0) {
          const c = fn(dx, dy, d);
          if (c) pt(cx + dx, cy + dy, z, c, bias);
        }
      }
    }
  }

  function flush(outlineIdx = 1) {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = outlineIdx;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    reset();
    const sway = Math.sin(ph) * 0.9;
    // Tall isometric limestone cutaway plateau with carved vertical cenote sinkhole!
    const holeR = 9.5;
    box(-14, -14, -10, 14, 14, 10, 0, 0, 0, (f, x, y, z) => {
      if (f === 0) {
        const d = Math.hypot(x, y);
        if (d < holeR - 0.3) return 0; // open sinkhole shaft!
        if (d < holeR + 0.9) return 4; // exposed warm limestone rim
        return (x + y < -8) ? 8 : (d < holeR + 2.6 ? 7 : ((Math.round(x * 2) + Math.round(y * 3)) & 3) === 0 ? 5 : 6);
      }
      if (z > 7.5) return f === 1 ? (z > 8.8 ? 8 : 7) : 5;
      if (z > 6.0 && Math.sin(x * 1.1 + y * 0.9) > 0.1) return f === 1 ? 6 : 5;
      const str = Math.sin(z * 0.95) > 0.25;
      if (f === 1) return str ? 4 : 3;
      return str ? 3 : 2;
    });
    // Recessed warm limestone cylinder shaft descending inside the sinkhole
    for (let z = -6; z <= 9.5; z += 0.5) {
      for (let a = 0; a < 52; a++) {
        const ang = (a / 52) * Math.PI * 2;
        const wx = Math.cos(ang) * holeR, wy = Math.sin(ang) * holeR;
        if (wx + wy < 2.8) {
          const lit = (Math.sin(ang) - Math.cos(ang) > 0.2) ? 3 : (z < -2.5 ? 14 : 2);
          pt(wx, wy, z, z > 8.2 ? 4 : lit, -0.1);
        }
      }
    }
    // Glowing turquoise underground cenote pool raised slightly so it gleams brightly!
    discZ(0, 0, -2.0, holeR, holeR, (dx, dy, d) => {
      if (d > 0.88) return 9;
      if (d < 0.42) return 11;
      return 10;
    }, 0.2);
    // Shimmering expanding light ring on the blue pool
    const rp = (t / N);
    const rr = 1.6 + rp * 5.8;
    if (rp < 0.85) {
      for (let a = 0; a < 24; a++) {
        const ang = (a / 24) * Math.PI * 2;
        pt(Math.cos(ang) * rr, Math.sin(ang) * rr, -1.7, 12, 0.4);
      }
    }
    // Hanging lush green vines swaying into the sinkhole mouth
    const vines = [[-6, -6.8, 10], [-2, -8.8, 9], [4, -8.0, 10], [-8.2, -3, 8], [7.8, -4.5, 9]];
    for (let i = 0; i < vines.length; i++) {
      const [vx, vy, vlen] = vines[i];
      for (let k = 0; k < vlen; k++) {
        const sv = sway * (k / vlen);
        pt(vx + sv, vy, 10 - k * 0.85, (k & 2) ? 7 : 6, 0.8);
      }
    }
    // Crisp DIAGONAL white sunbeam piercing down from upper-left into the blue water!
    for (let s = 0; s <= 36; s++) {
      const k = s / 36;
      const bx = -13 + k * 14, by = -1 + k * 3, bz = 21 - k * 22;
      if (bz > 10 || Math.hypot(bx, by) < holeR - 1.0) {
        const w = 0.6 + k * 1.4;
        pt(bx, by, bz, 13, 3.0);
        pt(bx, by + w, bz, 12, 2.9);
        pt(bx + w * 0.6, by, bz, 13, 2.9);
      }
    }
    flush();
    return canvas;
  };
})();
return cenote_sinkhole_iso;
},
function(){
const sunken_wreck_seabed_iso = (() => {
  const S = 82;
  const N = 48;
  const OX = 41;
  const OY = 49;
  const PAL = [
    [0, 0, 0],
    [24, 20, 30],      // 1: dark outline
    [146, 122, 82],    // 2: sand deep
    [196, 170, 120],   // 3: sand mid
    [234, 212, 162],   // 4: sand light
    [76, 48, 30],      // 5: hull timber deep
    [118, 76, 46],     // 6: hull timber mid
    [158, 108, 66],    // 7: hull timber light
    [42, 34, 34],      // 8: broken hull dark gap
    [66, 78, 92],      // 9: sea rock deep
    [104, 118, 134],   // 10: sea rock light
    [24, 92, 62],      // 11: seaweed deep
    [48, 152, 92],     // 12: seaweed mid
    [112, 212, 128],   // 13: seaweed bright
    [216, 246, 255],   // 14: bubble crisp white
    [255, 255, 255],   // 15: bubble highlight
  ];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  function reset() {
    grid.fill(0);
    zbuf.fill(-1e9);
  }

  function pt(x, y, z, c, bias = 0) {
    if (!c) return;
    const ix = Math.round(OX + (x - y));
    const iy = Math.round(OY + (x + y) * 0.5 - z);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    const d = x + y + z + bias;
    const i = iy * S + ix;
    if (d >= zbuf[i]) { zbuf[i] = d; grid[i] = c; }
  }

  function px(sx, sy, c, z = 1e6) {
    if (!c) return;
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    const i = iy * S + ix;
    if (z >= zbuf[i]) { zbuf[i] = z; grid[i] = c; }
  }

  function box(x0, y0, z0, x1, y1, z1, cTop, cLeft, cRight, fn) {
    const st = 0.5;
    if (cTop || fn) {
      for (let x = x0; x <= x1; x += st) {
        for (let y = y0; y <= y1; y += st) {
          const c = fn ? fn(0, x, y, z1) : cTop;
          if (c) pt(x, y, z1, c);
        }
      }
    }
    if (cLeft || fn) {
      for (let x = x0; x <= x1; x += st) {
        for (let z = z0; z <= z1; z += st) {
          const c = fn ? fn(1, x, y1, z) : cLeft;
          if (c) pt(x, y1, z, c);
        }
      }
    }
    if (cRight || fn) {
      for (let y = y0; y <= y1; y += st) {
        for (let z = z0; z <= z1; z += st) {
          const c = fn ? fn(2, x1, y, z) : cRight;
          if (c) pt(x1, y, z, c);
        }
      }
    }
  }

  function boxAll(x0, y0, z0, x1, y1, z1, fn) {
    box(x0, y0, z0, x1, y1, z1, 0, 0, 0, fn);
    const st = 0.5;
    for (let x = x0; x <= x1; x += st) {
      for (let z = z0; z <= z1; z += st) {
        const c = fn(3, x, y0, z);
        if (c) pt(x, y0, z, c);
      }
    }
    for (let y = y0; y <= y1; y += st) {
      for (let z = z0; z <= z1; z += st) {
        const c = fn(4, x0, y, z);
        if (c) pt(x0, y, z, c);
      }
    }
  }

  function cylZ(cx, cy, z0, z1, r0, r1, fn, cap = true) {
    const h = Math.max(0.5, z1 - z0);
    for (let z = z0; z <= z1; z += 0.5) {
      const k = (z - z0) / h;
      const r = r0 + (r1 - r0) * k;
      if (r < 0.25) {
        const c = fn(0, cx, cy, z, 0, 0, 1);
        if (c) pt(cx, cy, z, c);
        continue;
      }
      const n = Math.max(12, Math.ceil(r * 10));
      for (let a = 0; a < n; a++) {
        const ang = (a / n) * Math.PI * 2;
        const nx = Math.cos(ang), ny = Math.sin(ang);
        const c = fn(1, cx + nx * r, cy + ny * r, z, nx, ny, k);
        if (c) pt(cx + nx * r, cy + ny * r, z, c);
      }
    }
    if (cap && r1 > 0.2) {
      for (let dy = -Math.ceil(r1); dy <= Math.ceil(r1); dy += 0.5) {
        for (let dx = -Math.ceil(r1); dx <= Math.ceil(r1); dx += 0.5) {
          const d = Math.hypot(dx, dy);
          if (d <= r1) {
            const c = fn(0, cx + dx, cy + dy, z1, dx / r1, dy / r1, 1);
            if (c) pt(cx + dx, cy + dy, z1, c);
          }
        }
      }
    }
  }

  function ellip(cx, cy, cz, rx, ry, rz, fn) {
    const limX = Math.ceil(rx), limY = Math.ceil(ry), limZ = Math.ceil(rz);
    const st = Math.max(0.55, Math.min(0.85, Math.max(rx, ry, rz) / 8));
    for (let dz = -limZ; dz <= limZ; dz += st) {
      const w = dz / rz, w2 = w * w;
      if (w2 > 1.0) continue;
      for (let dy = -limY; dy <= limY; dy += st) {
        const v = dy / ry, vw2 = w2 + v * v;
        if (vw2 > 1.0) continue;
        for (let dx = -limX; dx <= limX; dx += st) {
          const u = dx / rx;
          const d2 = vw2 + u * u;
          if (d2 <= 1.0 && d2 >= 0.52) {
            const c = fn(cx + dx, cy + dy, cz + dz, u, v, w, Math.sqrt(d2));
            if (c) pt(cx + dx, cy + dy, cz + dz, c);
          }
        }
      }
    }
  }

  function line3(x0, y0, z0, x1, y1, z1, r, fn) {
    const len = Math.max(1, Math.hypot(x1 - x0, y1 - y0, z1 - z0));
    const steps = Math.ceil(len * 2.2);
    for (let i = 0; i <= steps; i++) {
      const k = i / steps;
      const x = x0 + (x1 - x0) * k;
      const y = y0 + (y1 - y0) * k;
      const z = z0 + (z1 - z0) * k;
      if (r <= 0.55) {
        const c = fn(k, 0, 0, 1, x, y, z);
        if (c) pt(x, y, z, c);
      } else {
        const rr = Math.ceil(r);
        for (let dz = -rr; dz <= rr; dz += 0.6) {
          for (let dy = -rr; dy <= rr; dy += 0.6) {
            for (let dx = -rr; dx <= rr; dx += 0.6) {
              if (dx * dx + dy * dy + dz * dz <= r * r) {
                const c = fn(k, dx, dy, dz, x + dx, y + dy, z + dz);
                if (c) pt(x + dx, y + dy, z + dz, c);
              }
            }
          }
        }
      }
    }
  }

  function quad3(ax, ay, az, bx, by, bz, cx, cy, cz, dx, dy, dz, fn, bias = 0) {
    const nu = Math.max(2, Math.ceil(Math.max(Math.hypot(bx - ax, by - ay, bz - az), Math.hypot(cx - dx, cy - dy, cz - dz)) * 2.1));
    const nv = Math.max(2, Math.ceil(Math.max(Math.hypot(dx - ax, dy - ay, dz - az), Math.hypot(cx - bx, cy - by, cz - bz)) * 2.1));
    for (let iu = 0; iu <= nu; iu++) {
      const u = iu / nu;
      for (let iv = 0; iv <= nv; iv++) {
        const v = iv / nv;
        const x = (1 - u) * (1 - v) * ax + u * (1 - v) * bx + u * v * cx + (1 - u) * v * dx;
        const y = (1 - u) * (1 - v) * ay + u * (1 - v) * by + u * v * cy + (1 - u) * v * dy;
        const z = (1 - u) * (1 - v) * az + u * (1 - v) * bz + u * v * cz + (1 - u) * v * dz;
        const c = fn(u, v, x, y, z);
        if (c) pt(x, y, z, c, bias);
      }
    }
  }

  function tri3(ax, ay, az, bx, by, bz, cx, cy, cz, fn, bias = 0) {
    const nu = Math.max(2, Math.ceil(Math.max(Math.hypot(bx - ax, by - ay, bz - az), Math.hypot(cx - ax, cy - ay, cz - az)) * 2.2));
    for (let iu = 0; iu <= nu; iu++) {
      const u = iu / nu;
      const nv = Math.max(1, Math.ceil((1 - u) * nu));
      for (let iv = 0; iv <= nv; iv++) {
        const v = (1 - u) * (iv / nv);
        const w = 1 - u - v;
        const x = w * ax + u * bx + v * cx;
        const y = w * ay + u * by + v * cy;
        const z = w * az + u * bz + v * cz;
        const c = fn(u, v, w, x, y, z);
        if (c) pt(x, y, z, c, bias);
      }
    }
  }

  function discZ(cx, cy, z, rx, ry, fn, bias = 0) {
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy += 0.5) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 0.5) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d <= 1.0) {
          const c = fn(dx, dy, d);
          if (c) pt(cx + dx, cy + dy, z, c, bias);
        }
      }
    }
  }

  function flush(outlineIdx = 1) {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = outlineIdx;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    reset();
    // Bright sandy seabed diorama tile cutaway
    box(-14, -14, -5, 14, 14, 1, 0, 0, 0, (f, x, y, z) => {
      if (f === 0) {
        const d = Math.sin(x * 0.45 + y * 0.25);
        return d > 0.35 ? 4 : (d < -0.55 ? 2 : 3);
      }
      return f === 1 ? (z > -1.5 ? 4 : 3) : (z < -3 ? 2 : 3);
    });
    // Tilted broken wooden ship hull half-buried in sand
    for (let hx = -10; hx <= 9; hx += 0.5) {
      const k = (hx + 10) / 19;
      const hw = 4.5 + Math.sin(k * Math.PI) * 2.2;
      const hz = 1.0 + k * 5.0; // tilted upward to right bow!
      for (let s = -1; s <= 1; s += 2) {
        const hy = s * hw;
        for (let z = 1; z <= hz + 4.0; z += 0.5) {
          // broken ragged midship cutout
          if (hx > -2 && hx < 2 && z > hz + 1.0) continue;
          const rib = (Math.round(hx) % 4 === 0);
          const c = rib ? 7 : (s > 0 ? (z > hz + 2.5 ? 7 : 6) : 5);
          pt(hx, hy, z, c);
        }
      }
      // Deck ribs inside dark gap
      if (Math.round(hx) % 3 === 0) {
        for (let hy = -hw + 0.5; hy <= hw - 0.5; hy += 0.5) {
          pt(hx, hy, 1.4 + k * 3.5, 8);
        }
      }
    }
    // Broken prow stem timber rising on right
    line3(8.5, 0, 4, 13, 0, 14, 1.3, (k, dx, dy, dz) => dz > 0 ? 7 : 6);
    // Tilted broken main mast + crossyard stub
    line3(-2, -1, 4, 2, -1, 22, 1.2, (k, dx, dy, dz) => dx < 0 ? 7 : 5);
    line3(-4, -1, 16.5, 7, -1, 19, 0.9, (k, dx, dy, dz) => dz > 0 ? 7 : 5);
    // Small coastal sea rocks nestled near wreck
    ellip(-10, 8, 2.2, 3.8, 3.2, 2.6, (x, y, z, u, v, w) => w > 0.35 ? 10 : 9);
    ellip(10, 7, 1.8, 3.2, 2.8, 2.0, (x, y, z, u, v, w) => w > 0.35 ? 10 : 9);
    ellip(-9, -9, 2.0, 3.5, 3.0, 2.2, (x, y, z, u, v, w) => w > 0.35 ? 10 : 9);
    // Swaying green seaweed fronds
    const weeds = [[-11, 4, 12], [-8, 10, 10], [11, 3, 13], [8, 10, 9], [-10, -5, 11]];
    for (let i = 0; i < weeds.length; i++) {
      const [wx, wy, wh] = weeds[i];
      for (let z = 1; z <= wh; z++) {
        const sw = Math.sin(ph + i * 1.1 + z * 0.35) * (z / wh) * 1.9;
        pt(wx + sw, wy, z, z > wh * 0.72 ? 13 : (z > wh * 0.35 ? 12 : 11));
        pt(wx + sw + 0.5, wy, z, z > wh * 0.6 ? 13 : 12);
      }
    }
    // Crisp white rising air bubbles escaping hull gaps
    for (let b = 0; b < 6; b++) {
      const p = ((t / N) + b / 6) % 1;
      const bx = -1 + Math.sin(p * 7 + b * 2.1) * 2.5 + (b % 2) * 3;
      const by = (b % 3 - 1) * 1.5;
      const bz = 6 + p * 21;
      pt(bx, by, bz, p > 0.5 ? 15 : 14, 2.0);
      if (b % 2 === 0) pt(bx + 0.6, by, bz + 0.5, 14, 1.9);
    }
    flush();
    return canvas;
  };
})();
return sunken_wreck_seabed_iso;
},
function(){
const canyon_stone_bridge_iso = (() => {
  const S = 80;
  const N = 48;
  const OX = 40;
  const OY = 49;
  const PAL = [
    [0, 0, 0],
    [32, 18, 26],      // 1: dark outline
    [104, 42, 34],     // 2: red canyon deep
    [154, 68, 46],     // 3: red canyon mid
    [198, 102, 62],    // 4: red canyon light
    [234, 152, 92],    // 5: sunlit sandstone crest
    [250, 200, 138],   // 6: moving warm sun patch
    [72, 32, 28],      // 7: shadow chasm rock
    [206, 224, 240],   // 8: canyon mist soft blue-white
    [244, 250, 255],   // 9: canyon mist bright
  ];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  function reset() {
    grid.fill(0);
    zbuf.fill(-1e9);
  }

  function pt(x, y, z, c, bias = 0) {
    if (!c) return;
    const ix = Math.round(OX + (x - y));
    const iy = Math.round(OY + (x + y) * 0.5 - z);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    const d = x + y + z + bias;
    const i = iy * S + ix;
    if (d >= zbuf[i]) { zbuf[i] = d; grid[i] = c; }
  }

  function px(sx, sy, c, z = 1e6) {
    if (!c) return;
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    const i = iy * S + ix;
    if (z >= zbuf[i]) { zbuf[i] = z; grid[i] = c; }
  }

  function box(x0, y0, z0, x1, y1, z1, cTop, cLeft, cRight, fn) {
    const st = 0.5;
    if (cTop || fn) {
      for (let x = x0; x <= x1; x += st) {
        for (let y = y0; y <= y1; y += st) {
          const c = fn ? fn(0, x, y, z1) : cTop;
          if (c) pt(x, y, z1, c);
        }
      }
    }
    if (cLeft || fn) {
      for (let x = x0; x <= x1; x += st) {
        for (let z = z0; z <= z1; z += st) {
          const c = fn ? fn(1, x, y1, z) : cLeft;
          if (c) pt(x, y1, z, c);
        }
      }
    }
    if (cRight || fn) {
      for (let y = y0; y <= y1; y += st) {
        for (let z = z0; z <= z1; z += st) {
          const c = fn ? fn(2, x1, y, z) : cRight;
          if (c) pt(x1, y, z, c);
        }
      }
    }
  }

  function boxAll(x0, y0, z0, x1, y1, z1, fn) {
    box(x0, y0, z0, x1, y1, z1, 0, 0, 0, fn);
    const st = 0.5;
    for (let x = x0; x <= x1; x += st) {
      for (let z = z0; z <= z1; z += st) {
        const c = fn(3, x, y0, z);
        if (c) pt(x, y0, z, c);
      }
    }
    for (let y = y0; y <= y1; y += st) {
      for (let z = z0; z <= z1; z += st) {
        const c = fn(4, x0, y, z);
        if (c) pt(x0, y, z, c);
      }
    }
  }

  function cylZ(cx, cy, z0, z1, r0, r1, fn, cap = true) {
    const h = Math.max(0.5, z1 - z0);
    for (let z = z0; z <= z1; z += 0.5) {
      const k = (z - z0) / h;
      const r = r0 + (r1 - r0) * k;
      if (r < 0.25) {
        const c = fn(0, cx, cy, z, 0, 0, 1);
        if (c) pt(cx, cy, z, c);
        continue;
      }
      const n = Math.max(12, Math.ceil(r * 10));
      for (let a = 0; a < n; a++) {
        const ang = (a / n) * Math.PI * 2;
        const nx = Math.cos(ang), ny = Math.sin(ang);
        const c = fn(1, cx + nx * r, cy + ny * r, z, nx, ny, k);
        if (c) pt(cx + nx * r, cy + ny * r, z, c);
      }
    }
    if (cap && r1 > 0.2) {
      for (let dy = -Math.ceil(r1); dy <= Math.ceil(r1); dy += 0.5) {
        for (let dx = -Math.ceil(r1); dx <= Math.ceil(r1); dx += 0.5) {
          const d = Math.hypot(dx, dy);
          if (d <= r1) {
            const c = fn(0, cx + dx, cy + dy, z1, dx / r1, dy / r1, 1);
            if (c) pt(cx + dx, cy + dy, z1, c);
          }
        }
      }
    }
  }

  function ellip(cx, cy, cz, rx, ry, rz, fn) {
    const limX = Math.ceil(rx), limY = Math.ceil(ry), limZ = Math.ceil(rz);
    const st = Math.max(0.55, Math.min(0.85, Math.max(rx, ry, rz) / 8));
    for (let dz = -limZ; dz <= limZ; dz += st) {
      const w = dz / rz, w2 = w * w;
      if (w2 > 1.0) continue;
      for (let dy = -limY; dy <= limY; dy += st) {
        const v = dy / ry, vw2 = w2 + v * v;
        if (vw2 > 1.0) continue;
        for (let dx = -limX; dx <= limX; dx += st) {
          const u = dx / rx;
          const d2 = vw2 + u * u;
          if (d2 <= 1.0 && d2 >= 0.52) {
            const c = fn(cx + dx, cy + dy, cz + dz, u, v, w, Math.sqrt(d2));
            if (c) pt(cx + dx, cy + dy, cz + dz, c);
          }
        }
      }
    }
  }

  function line3(x0, y0, z0, x1, y1, z1, r, fn) {
    const len = Math.max(1, Math.hypot(x1 - x0, y1 - y0, z1 - z0));
    const steps = Math.ceil(len * 2.2);
    for (let i = 0; i <= steps; i++) {
      const k = i / steps;
      const x = x0 + (x1 - x0) * k;
      const y = y0 + (y1 - y0) * k;
      const z = z0 + (z1 - z0) * k;
      if (r <= 0.55) {
        const c = fn(k, 0, 0, 1, x, y, z);
        if (c) pt(x, y, z, c);
      } else {
        const rr = Math.ceil(r);
        for (let dz = -rr; dz <= rr; dz += 0.6) {
          for (let dy = -rr; dy <= rr; dy += 0.6) {
            for (let dx = -rr; dx <= rr; dx += 0.6) {
              if (dx * dx + dy * dy + dz * dz <= r * r) {
                const c = fn(k, dx, dy, dz, x + dx, y + dy, z + dz);
                if (c) pt(x + dx, y + dy, z + dz, c);
              }
            }
          }
        }
      }
    }
  }

  function quad3(ax, ay, az, bx, by, bz, cx, cy, cz, dx, dy, dz, fn, bias = 0) {
    const nu = Math.max(2, Math.ceil(Math.max(Math.hypot(bx - ax, by - ay, bz - az), Math.hypot(cx - dx, cy - dy, cz - dz)) * 2.1));
    const nv = Math.max(2, Math.ceil(Math.max(Math.hypot(dx - ax, dy - ay, dz - az), Math.hypot(cx - bx, cy - by, cz - bz)) * 2.1));
    for (let iu = 0; iu <= nu; iu++) {
      const u = iu / nu;
      for (let iv = 0; iv <= nv; iv++) {
        const v = iv / nv;
        const x = (1 - u) * (1 - v) * ax + u * (1 - v) * bx + u * v * cx + (1 - u) * v * dx;
        const y = (1 - u) * (1 - v) * ay + u * (1 - v) * by + u * v * cy + (1 - u) * v * dy;
        const z = (1 - u) * (1 - v) * az + u * (1 - v) * bz + u * v * cz + (1 - u) * v * dz;
        const c = fn(u, v, x, y, z);
        if (c) pt(x, y, z, c, bias);
      }
    }
  }

  function tri3(ax, ay, az, bx, by, bz, cx, cy, cz, fn, bias = 0) {
    const nu = Math.max(2, Math.ceil(Math.max(Math.hypot(bx - ax, by - ay, bz - az), Math.hypot(cx - ax, cy - ay, cz - az)) * 2.2));
    for (let iu = 0; iu <= nu; iu++) {
      const u = iu / nu;
      const nv = Math.max(1, Math.ceil((1 - u) * nu));
      for (let iv = 0; iv <= nv; iv++) {
        const v = (1 - u) * (iv / nv);
        const w = 1 - u - v;
        const x = w * ax + u * bx + v * cx;
        const y = w * ay + u * by + v * cy;
        const z = w * az + u * bz + v * cz;
        const c = fn(u, v, w, x, y, z);
        if (c) pt(x, y, z, c, bias);
      }
    }
  }

  function discZ(cx, cy, z, rx, ry, fn, bias = 0) {
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy += 0.5) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 0.5) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d <= 1.0) {
          const c = fn(dx, dy, d);
          if (c) pt(cx + dx, cy + dy, z, c, bias);
        }
      }
    }
  }

  function flush(outlineIdx = 1) {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = outlineIdx;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    reset();
    const sunX = -16 + (t / N) * 34;
    // Canyon gorge floor slab
    box(-16, -13, -5, 16, 13, -1, 0, 0, 0, (f, x, y, z) => {
      if (f === 0) return Math.abs(x) < 6 ? 7 : 2;
      return f === 1 ? 3 : 2;
    });
    // Left steep stratified red-sandstone cliff pillar
    box(-16, -10, -1, -7, 10, 25, 0, 0, 0, (f, x, y, z) => {
      const sun = Math.abs(x + z * 0.25 - sunX) < 3.8;
      const str = Math.sin(z * 0.65) > 0.2;
      if (f === 0) return sun ? 6 : 5;
      if (f === 1) return sun ? 6 : (str ? 4 : 3);
      return str ? 3 : 2;
    });
    // Right steep canyon cliff pillar
    box(7, -10, -1, 16, 10, 25, 0, 0, 0, (f, x, y, z) => {
      const sun = Math.abs(x + z * 0.25 - sunX) < 3.8;
      const str = Math.sin(z * 0.65) > 0.2;
      if (f === 0) return sun ? 6 : 5;
      if (f === 1) return sun ? 6 : (str ? 4 : 3);
      return z < 3 ? 7 : (str ? 3 : 2);
    });
    // Rugged curved natural sandstone arch bridge spanning the chasm!
    for (let x = -9; x <= 9; x += 0.5) {
      const u = x / 9;
      const archBot = 11 + (1 - u * u) * 8.5;
      const archTop = 24 + Math.sin(u * 1.4) * 0.9;
      const sun = Math.abs(x - sunX) < 3.8;
      const hw = 4.6 + u * u * 2.4;
      box(x, -hw, archBot, x + 0.5, hw, archTop, 0, 0, 0, (f, bx, by, bz) => {
        if (f === 0) return sun ? 6 : (Math.abs(by) > hw - 1.2 ? 4 : 5);
        if (f === 1) return sun ? 6 : (bz < archBot + 1.5 ? 2 : (bz > archTop - 1.5 ? 5 : 4));
        return bz < archBot + 1.5 ? 7 : 3;
      });
    }
    // Thin white-blue canyon mist drifting calmly underneath the stone arch
    for (let i = 0; i < 6; i++) {
      const p = ((t / N) + i / 6) % 1;
      const my = -10 + p * 22;
      const mx = Math.sin(p * Math.PI * 2 + i) * 2.5;
      const mz = 4.5 + Math.sin(i * 1.7) * 2.5;
      ellip(mx, my, mz, 4.0, 3.2, 1.4, (x, y, z, u, v, w) => w > 0.35 ? 9 : 8);
    }
    flush();
    return canvas;
  };
})();
return canyon_stone_bridge_iso;
},
function(){
const meteor_impact_basin_iso = (() => {
  const S = 80;
  const N = 48;
  const OX = 40;
  const OY = 45;
  const PAL = [
    [0, 0, 0],
    [28, 18, 28],      // 1: dark outline
    [94, 42, 34],      // 2: crater soil deep
    [138, 66, 48],     // 3: crater soil mid
    [182, 98, 68],     // 4: crater rim bright
    [216, 138, 96],    // 5: sunlit ridge / dust
    [66, 30, 28],      // 6: inner pit deep shadow
    [52, 62, 86],      // 7: meteor rock dark
    [90, 114, 148],    // 8: meteor rock mid
    [92, 198, 240],    // 9: glowing blue crack mid
    [176, 240, 255],   // 10: glowing blue-white pulse
    [255, 255, 255],   // 11: core peak white
  ];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  function reset() {
    grid.fill(0);
    zbuf.fill(-1e9);
  }

  function pt(x, y, z, c, bias = 0) {
    if (!c) return;
    const ix = Math.round(OX + (x - y));
    const iy = Math.round(OY + (x + y) * 0.5 - z);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    const d = x + y + z + bias;
    const i = iy * S + ix;
    if (d >= zbuf[i]) { zbuf[i] = d; grid[i] = c; }
  }

  function px(sx, sy, c, z = 1e6) {
    if (!c) return;
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    const i = iy * S + ix;
    if (z >= zbuf[i]) { zbuf[i] = z; grid[i] = c; }
  }

  function box(x0, y0, z0, x1, y1, z1, cTop, cLeft, cRight, fn) {
    const st = 0.5;
    if (cTop || fn) {
      for (let x = x0; x <= x1; x += st) {
        for (let y = y0; y <= y1; y += st) {
          const c = fn ? fn(0, x, y, z1) : cTop;
          if (c) pt(x, y, z1, c);
        }
      }
    }
    if (cLeft || fn) {
      for (let x = x0; x <= x1; x += st) {
        for (let z = z0; z <= z1; z += st) {
          const c = fn ? fn(1, x, y1, z) : cLeft;
          if (c) pt(x, y1, z, c);
        }
      }
    }
    if (cRight || fn) {
      for (let y = y0; y <= y1; y += st) {
        for (let z = z0; z <= z1; z += st) {
          const c = fn ? fn(2, x1, y, z) : cRight;
          if (c) pt(x1, y, z, c);
        }
      }
    }
  }

  function boxAll(x0, y0, z0, x1, y1, z1, fn) {
    box(x0, y0, z0, x1, y1, z1, 0, 0, 0, fn);
    const st = 0.5;
    for (let x = x0; x <= x1; x += st) {
      for (let z = z0; z <= z1; z += st) {
        const c = fn(3, x, y0, z);
        if (c) pt(x, y0, z, c);
      }
    }
    for (let y = y0; y <= y1; y += st) {
      for (let z = z0; z <= z1; z += st) {
        const c = fn(4, x0, y, z);
        if (c) pt(x0, y, z, c);
      }
    }
  }

  function cylZ(cx, cy, z0, z1, r0, r1, fn, cap = true) {
    const h = Math.max(0.5, z1 - z0);
    for (let z = z0; z <= z1; z += 0.5) {
      const k = (z - z0) / h;
      const r = r0 + (r1 - r0) * k;
      if (r < 0.25) {
        const c = fn(0, cx, cy, z, 0, 0, 1);
        if (c) pt(cx, cy, z, c);
        continue;
      }
      const n = Math.max(12, Math.ceil(r * 10));
      for (let a = 0; a < n; a++) {
        const ang = (a / n) * Math.PI * 2;
        const nx = Math.cos(ang), ny = Math.sin(ang);
        const c = fn(1, cx + nx * r, cy + ny * r, z, nx, ny, k);
        if (c) pt(cx + nx * r, cy + ny * r, z, c);
      }
    }
    if (cap && r1 > 0.2) {
      for (let dy = -Math.ceil(r1); dy <= Math.ceil(r1); dy += 0.5) {
        for (let dx = -Math.ceil(r1); dx <= Math.ceil(r1); dx += 0.5) {
          const d = Math.hypot(dx, dy);
          if (d <= r1) {
            const c = fn(0, cx + dx, cy + dy, z1, dx / r1, dy / r1, 1);
            if (c) pt(cx + dx, cy + dy, z1, c);
          }
        }
      }
    }
  }

  function ellip(cx, cy, cz, rx, ry, rz, fn) {
    const limX = Math.ceil(rx), limY = Math.ceil(ry), limZ = Math.ceil(rz);
    const st = Math.max(0.55, Math.min(0.85, Math.max(rx, ry, rz) / 8));
    for (let dz = -limZ; dz <= limZ; dz += st) {
      const w = dz / rz, w2 = w * w;
      if (w2 > 1.0) continue;
      for (let dy = -limY; dy <= limY; dy += st) {
        const v = dy / ry, vw2 = w2 + v * v;
        if (vw2 > 1.0) continue;
        for (let dx = -limX; dx <= limX; dx += st) {
          const u = dx / rx;
          const d2 = vw2 + u * u;
          if (d2 <= 1.0 && d2 >= 0.52) {
            const c = fn(cx + dx, cy + dy, cz + dz, u, v, w, Math.sqrt(d2));
            if (c) pt(cx + dx, cy + dy, cz + dz, c);
          }
        }
      }
    }
  }

  function line3(x0, y0, z0, x1, y1, z1, r, fn) {
    const len = Math.max(1, Math.hypot(x1 - x0, y1 - y0, z1 - z0));
    const steps = Math.ceil(len * 2.2);
    for (let i = 0; i <= steps; i++) {
      const k = i / steps;
      const x = x0 + (x1 - x0) * k;
      const y = y0 + (y1 - y0) * k;
      const z = z0 + (z1 - z0) * k;
      if (r <= 0.55) {
        const c = fn(k, 0, 0, 1, x, y, z);
        if (c) pt(x, y, z, c);
      } else {
        const rr = Math.ceil(r);
        for (let dz = -rr; dz <= rr; dz += 0.6) {
          for (let dy = -rr; dy <= rr; dy += 0.6) {
            for (let dx = -rr; dx <= rr; dx += 0.6) {
              if (dx * dx + dy * dy + dz * dz <= r * r) {
                const c = fn(k, dx, dy, dz, x + dx, y + dy, z + dz);
                if (c) pt(x + dx, y + dy, z + dz, c);
              }
            }
          }
        }
      }
    }
  }

  function quad3(ax, ay, az, bx, by, bz, cx, cy, cz, dx, dy, dz, fn, bias = 0) {
    const nu = Math.max(2, Math.ceil(Math.max(Math.hypot(bx - ax, by - ay, bz - az), Math.hypot(cx - dx, cy - dy, cz - dz)) * 2.1));
    const nv = Math.max(2, Math.ceil(Math.max(Math.hypot(dx - ax, dy - ay, dz - az), Math.hypot(cx - bx, cy - by, cz - bz)) * 2.1));
    for (let iu = 0; iu <= nu; iu++) {
      const u = iu / nu;
      for (let iv = 0; iv <= nv; iv++) {
        const v = iv / nv;
        const x = (1 - u) * (1 - v) * ax + u * (1 - v) * bx + u * v * cx + (1 - u) * v * dx;
        const y = (1 - u) * (1 - v) * ay + u * (1 - v) * by + u * v * cy + (1 - u) * v * dy;
        const z = (1 - u) * (1 - v) * az + u * (1 - v) * bz + u * v * cz + (1 - u) * v * dz;
        const c = fn(u, v, x, y, z);
        if (c) pt(x, y, z, c, bias);
      }
    }
  }

  function tri3(ax, ay, az, bx, by, bz, cx, cy, cz, fn, bias = 0) {
    const nu = Math.max(2, Math.ceil(Math.max(Math.hypot(bx - ax, by - ay, bz - az), Math.hypot(cx - ax, cy - ay, cz - az)) * 2.2));
    for (let iu = 0; iu <= nu; iu++) {
      const u = iu / nu;
      const nv = Math.max(1, Math.ceil((1 - u) * nu));
      for (let iv = 0; iv <= nv; iv++) {
        const v = (1 - u) * (iv / nv);
        const w = 1 - u - v;
        const x = w * ax + u * bx + v * cx;
        const y = w * ay + u * by + v * cy;
        const z = w * az + u * bz + v * cz;
        const c = fn(u, v, w, x, y, z);
        if (c) pt(x, y, z, c, bias);
      }
    }
  }

  function discZ(cx, cy, z, rx, ry, fn, bias = 0) {
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy += 0.5) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 0.5) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d <= 1.0) {
          const c = fn(dx, dy, d);
          if (c) pt(cx + dx, cy + dy, z, c, bias);
        }
      }
    }
  }

  function flush(outlineIdx = 1) {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = outlineIdx;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    reset();
    const pulse = Math.sin(ph * 2);
    // Red-brown crater basin base slab cutaway
    box(-14, -14, -5, 14, 14, 1, 0, 0, 0, (f, x, y, z) => {
      if (f === 0) {
        const d = Math.hypot(x, y);
        if (d < 6.8) return 6;
        if (d < 10.5) return 2;
        return (x + y < -8) ? 4 : 3;
      }
      const n = ((Math.round(x * 3) + Math.round(z * 5) + Math.round(y * 7)) & 3);
      return f === 1 ? (n === 0 ? 4 : 3) : (z < -3 ? 6 : 2);
    });
    // Raised circular impact crater ejecta rim ring
    for (let a = 0; a < 56; a++) {
      const ang = (a / 56) * Math.PI * 2;
      const lump = 1.0 + Math.sin(ang * 5) * 0.18 + Math.cos(ang * 3) * 0.12;
      const rx = Math.cos(ang) * 10.2, ry = Math.sin(ang) * 10.2;
      const h = 4.6 * lump;
      cylZ(rx, ry, 1, 1 + h, 3.1, 1.3, (f, x, y, z, nx, ny) => {
        if (f === 0) return (rx + ry < -2) ? 5 : 4;
        const inner = (x * rx + y * ry) < (rx * rx + ry * ry - 1.5);
        if (inner) return 6;
        return nx < -0.2 ? 4 : (nx > 0.35 ? 2 : 3);
      });
    }
    // Glowing blue energy pool aura at bottom around meteor
    discZ(0, 0, 1.4, 5.2, 5.2, (dx, dy, d) => {
      if (d > 0.85) return 6;
      return (pulse > 0 && d < 0.65) ? 10 : 9;
    }, 0.2);
    // Embedded dark-blue faceted meteorite chunk glowing in center!
    ellip(0, 0, 4.4, 4.6, 4.2, 5.0, (x, y, z, u, v, w) => {
      const crack = Math.abs(Math.sin(x * 1.4 + z * 1.2) * Math.cos(y * 1.3 - z * 0.8));
      if (crack < (pulse > 0.2 ? 0.26 : 0.16)) return pulse > 0.4 ? 11 : 10;
      if (crack < 0.34) return 9;
      return w > 0.45 ? 8 : 7;
    });
    // Fine sunlit dust motes orbiting along crater rim
    for (let i = 0; i < 6; i++) {
      const ang = ph + (i / 6) * Math.PI * 2;
      const dx = Math.cos(ang) * 11.2, dy = Math.sin(ang) * 11.2;
      const dz = 7.5 + Math.sin(ph * 2 + i * 1.4) * 2.4;
      pt(dx, dy, dz, i % 2 === 0 ? 5 : 4, 2.2);
    }
    flush();
    return canvas;
  };
})();
return meteor_impact_basin_iso;
},
function(){
const vine_terrace_ruin_iso = (() => {
  const S = 82;
  const N = 48;
  const OX = 41;
  const OY = 51;
  const PAL = [
    [0, 0, 0],
    [22, 24, 30],      // 1: dark outline
    [116, 118, 114],   // 2: stone deep
    [164, 166, 158],   // 3: stone mid
    [212, 214, 204],   // 4: stone bright white-gray
    [244, 244, 236],   // 5: stone crest highlight
    [22, 68, 40],      // 6: moss/vine deep
    [40, 118, 56],     // 7: moss/vine mid
    [82, 168, 74],     // 8: moss/vine bright
    [138, 208, 98],    // 9: moss/vine highlight
    [255, 224, 88],    // 10: golden glowing pollen
    [255, 252, 186],   // 11: pollen bright core
    [76, 56, 42],      // 12: soil cutaway edge
  ];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const grid = new Uint8Array(S * S);
  const zbuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  function reset() {
    grid.fill(0);
    zbuf.fill(-1e9);
  }

  function pt(x, y, z, c, bias = 0) {
    if (!c) return;
    const ix = Math.round(OX + (x - y));
    const iy = Math.round(OY + (x + y) * 0.5 - z);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    const d = x + y + z + bias;
    const i = iy * S + ix;
    if (d >= zbuf[i]) { zbuf[i] = d; grid[i] = c; }
  }

  function px(sx, sy, c, z = 1e6) {
    if (!c) return;
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    const i = iy * S + ix;
    if (z >= zbuf[i]) { zbuf[i] = z; grid[i] = c; }
  }

  function box(x0, y0, z0, x1, y1, z1, cTop, cLeft, cRight, fn) {
    const st = 0.5;
    if (cTop || fn) {
      for (let x = x0; x <= x1; x += st) {
        for (let y = y0; y <= y1; y += st) {
          const c = fn ? fn(0, x, y, z1) : cTop;
          if (c) pt(x, y, z1, c);
        }
      }
    }
    if (cLeft || fn) {
      for (let x = x0; x <= x1; x += st) {
        for (let z = z0; z <= z1; z += st) {
          const c = fn ? fn(1, x, y1, z) : cLeft;
          if (c) pt(x, y1, z, c);
        }
      }
    }
    if (cRight || fn) {
      for (let y = y0; y <= y1; y += st) {
        for (let z = z0; z <= z1; z += st) {
          const c = fn ? fn(2, x1, y, z) : cRight;
          if (c) pt(x1, y, z, c);
        }
      }
    }
  }

  function boxAll(x0, y0, z0, x1, y1, z1, fn) {
    box(x0, y0, z0, x1, y1, z1, 0, 0, 0, fn);
    const st = 0.5;
    for (let x = x0; x <= x1; x += st) {
      for (let z = z0; z <= z1; z += st) {
        const c = fn(3, x, y0, z);
        if (c) pt(x, y0, z, c);
      }
    }
    for (let y = y0; y <= y1; y += st) {
      for (let z = z0; z <= z1; z += st) {
        const c = fn(4, x0, y, z);
        if (c) pt(x0, y, z, c);
      }
    }
  }

  function cylZ(cx, cy, z0, z1, r0, r1, fn, cap = true) {
    const h = Math.max(0.5, z1 - z0);
    for (let z = z0; z <= z1; z += 0.5) {
      const k = (z - z0) / h;
      const r = r0 + (r1 - r0) * k;
      if (r < 0.25) {
        const c = fn(0, cx, cy, z, 0, 0, 1);
        if (c) pt(cx, cy, z, c);
        continue;
      }
      const n = Math.max(12, Math.ceil(r * 10));
      for (let a = 0; a < n; a++) {
        const ang = (a / n) * Math.PI * 2;
        const nx = Math.cos(ang), ny = Math.sin(ang);
        const c = fn(1, cx + nx * r, cy + ny * r, z, nx, ny, k);
        if (c) pt(cx + nx * r, cy + ny * r, z, c);
      }
    }
    if (cap && r1 > 0.2) {
      for (let dy = -Math.ceil(r1); dy <= Math.ceil(r1); dy += 0.5) {
        for (let dx = -Math.ceil(r1); dx <= Math.ceil(r1); dx += 0.5) {
          const d = Math.hypot(dx, dy);
          if (d <= r1) {
            const c = fn(0, cx + dx, cy + dy, z1, dx / r1, dy / r1, 1);
            if (c) pt(cx + dx, cy + dy, z1, c);
          }
        }
      }
    }
  }

  function ellip(cx, cy, cz, rx, ry, rz, fn) {
    const limX = Math.ceil(rx), limY = Math.ceil(ry), limZ = Math.ceil(rz);
    const st = Math.max(0.55, Math.min(0.85, Math.max(rx, ry, rz) / 8));
    for (let dz = -limZ; dz <= limZ; dz += st) {
      const w = dz / rz, w2 = w * w;
      if (w2 > 1.0) continue;
      for (let dy = -limY; dy <= limY; dy += st) {
        const v = dy / ry, vw2 = w2 + v * v;
        if (vw2 > 1.0) continue;
        for (let dx = -limX; dx <= limX; dx += st) {
          const u = dx / rx;
          const d2 = vw2 + u * u;
          if (d2 <= 1.0 && d2 >= 0.52) {
            const c = fn(cx + dx, cy + dy, cz + dz, u, v, w, Math.sqrt(d2));
            if (c) pt(cx + dx, cy + dy, cz + dz, c);
          }
        }
      }
    }
  }

  function line3(x0, y0, z0, x1, y1, z1, r, fn) {
    const len = Math.max(1, Math.hypot(x1 - x0, y1 - y0, z1 - z0));
    const steps = Math.ceil(len * 2.2);
    for (let i = 0; i <= steps; i++) {
      const k = i / steps;
      const x = x0 + (x1 - x0) * k;
      const y = y0 + (y1 - y0) * k;
      const z = z0 + (z1 - z0) * k;
      if (r <= 0.55) {
        const c = fn(k, 0, 0, 1, x, y, z);
        if (c) pt(x, y, z, c);
      } else {
        const rr = Math.ceil(r);
        for (let dz = -rr; dz <= rr; dz += 0.6) {
          for (let dy = -rr; dy <= rr; dy += 0.6) {
            for (let dx = -rr; dx <= rr; dx += 0.6) {
              if (dx * dx + dy * dy + dz * dz <= r * r) {
                const c = fn(k, dx, dy, dz, x + dx, y + dy, z + dz);
                if (c) pt(x + dx, y + dy, z + dz, c);
              }
            }
          }
        }
      }
    }
  }

  function quad3(ax, ay, az, bx, by, bz, cx, cy, cz, dx, dy, dz, fn, bias = 0) {
    const nu = Math.max(2, Math.ceil(Math.max(Math.hypot(bx - ax, by - ay, bz - az), Math.hypot(cx - dx, cy - dy, cz - dz)) * 2.1));
    const nv = Math.max(2, Math.ceil(Math.max(Math.hypot(dx - ax, dy - ay, dz - az), Math.hypot(cx - bx, cy - by, cz - bz)) * 2.1));
    for (let iu = 0; iu <= nu; iu++) {
      const u = iu / nu;
      for (let iv = 0; iv <= nv; iv++) {
        const v = iv / nv;
        const x = (1 - u) * (1 - v) * ax + u * (1 - v) * bx + u * v * cx + (1 - u) * v * dx;
        const y = (1 - u) * (1 - v) * ay + u * (1 - v) * by + u * v * cy + (1 - u) * v * dy;
        const z = (1 - u) * (1 - v) * az + u * (1 - v) * bz + u * v * cz + (1 - u) * v * dz;
        const c = fn(u, v, x, y, z);
        if (c) pt(x, y, z, c, bias);
      }
    }
  }

  function tri3(ax, ay, az, bx, by, bz, cx, cy, cz, fn, bias = 0) {
    const nu = Math.max(2, Math.ceil(Math.max(Math.hypot(bx - ax, by - ay, bz - az), Math.hypot(cx - ax, cy - ay, cz - az)) * 2.2));
    for (let iu = 0; iu <= nu; iu++) {
      const u = iu / nu;
      const nv = Math.max(1, Math.ceil((1 - u) * nu));
      for (let iv = 0; iv <= nv; iv++) {
        const v = (1 - u) * (iv / nv);
        const w = 1 - u - v;
        const x = w * ax + u * bx + v * cx;
        const y = w * ay + u * by + v * cy;
        const z = w * az + u * bz + v * cz;
        const c = fn(u, v, w, x, y, z);
        if (c) pt(x, y, z, c, bias);
      }
    }
  }

  function discZ(cx, cy, z, rx, ry, fn, bias = 0) {
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy += 0.5) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 0.5) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d <= 1.0) {
          const c = fn(dx, dy, d);
          if (c) pt(cx + dx, cy + dy, z, c, bias);
        }
      }
    }
  }

  function flush(outlineIdx = 1) {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = outlineIdx;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    reset();
    const sway = Math.sin(ph) * 0.9;
    // Soil cutaway base plinth
    box(-14, -14, -4, 14, 14, 0, 0, 0, 0, (f, x, y, z) => f === 0 ? 6 : 12);
    // Three stepped ancient white-gray stone terraces
    const tiers = [
      [-13, -13, 0, 13, 13, 6],
      [-10, -10, 6, 10, 10, 12],
      [-7, -7, 12, 7, 7, 18]
    ];
    for (let i = 0; i < tiers.length; i++) {
      const [x0, y0, z0, x1, y1, z1] = tiers[i];
      box(x0, y0, z0, x1, y1, z1, 0, 0, 0, (f, x, y, z) => {
        const moss = Math.sin(x * 0.55 + y * 0.45 + i * 2) > 0.38;
        if (f === 0) return moss ? (x + y < 0 ? 9 : 8) : (x + y < -6 ? 5 : 4);
        const topMoss = z > z1 - 1.9 && Math.sin(x * 0.8 + y * 0.7) > 0.0;
        if (topMoss) return f === 1 ? 8 : 7;
        const seam = (Math.round(z) === z0 + 3) && (Math.round((f === 1 ? x : y) + i) % 3 !== 0);
        if (f === 1) return seam ? 3 : 4;
        return seam ? 2 : 3;
      });
    }
    // Front central stone stairway ascending tiers (+y viewer-left face)
    for (let s = 0; s < 10; s++) {
      const sz = s * 1.8;
      const sy = 13 - s * 0.65;
      box(-3, sy - 1.6, sz, 3, sy, sz + 1.8, 5, 4, 2);
    }
    // Ruined ancient white stone pillars atop upper terrace (proper ny-nx shading!)
    cylZ(-4.2, -4.2, 18, 28, 1.9, 1.8, (f, x, y, z, nx, ny) => f === 0 ? 5 : (ny - nx > 0.2 ? 4 : (ny - nx < -0.4 ? 2 : 3)));
    cylZ(4.2, -4.2, 18, 25, 1.9, 1.7, (f, x, y, z, nx, ny) => f === 0 ? 5 : (ny - nx > 0.2 ? 4 : (ny - nx < -0.4 ? 2 : 3)));
    cylZ(-4.2, 4.2, 18, 22, 1.9, 1.8, (f, x, y, z, nx, ny) => f === 0 ? 5 : (ny - nx > 0.2 ? 4 : (ny - nx < -0.4 ? 2 : 3)));
    // Hanging swaying green vines draping off edges
    const vines = [[-8, 13.3, 6], [6, 13.3, 5], [13.3, -4, 6], [13.3, 6, 5], [-6, 10.3, 6], [10.3, -2, 6]];
    for (let i = 0; i < vines.length; i++) {
      const [vx, vy, len] = vines[i];
      const baseZ = i < 4 ? 6 : 12;
      for (let k = 0; k < len; k++) {
        pt(vx + sway * (k / len) * 0.7, vy, baseZ - k * 0.85, (k % 2 === 0) ? 8 : 7, 0.8);
      }
    }
    // Tiny drifting golden pollen motes rising from terrace corners
    for (let i = 0; i < 6; i++) {
      const p = ((t / N) + i / 6) % 1;
      const px = -8 + (i % 3) * 8 + Math.sin(p * 6 + i) * 1.5;
      const py = 5 - (i % 2) * 8;
      const pz = 8 + p * 22;
      pt(px, py, pz, p > 0.4 ? 11 : 10, 2.5);
    }
    flush();
    return canvas;
  };
})();
return vine_terrace_ruin_iso;
}
]);
