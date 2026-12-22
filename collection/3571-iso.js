window.pixelBatch("3571-iso",[
function(){
const tropical_water_villa_iso = (() => {
  const S = 82;
  const N = 48;
  const OX = 41;
  const OY = 51;
  const SC = 1;
  const PAL = [
    [0, 0, 0],
    [24, 22, 34],      // 1: dark outline
    [136, 92, 42],     // 2: thatch roof deep
    [186, 134, 62],    // 3: thatch roof mid
    [226, 178, 88],    // 4: thatch roof bright
    [248, 212, 128],   // 5: thatch sunlit crest
    [98, 62, 38],      // 6: deck wood deep
    [148, 98, 56],     // 7: deck wood mid
    [192, 138, 82],    // 8: deck wood bright
    [232, 236, 244],   // 9: breezy white curtain
    [182, 206, 226],   // 10: curtain shade
    [26, 108, 148],    // 11: lagoon water deep
    [52, 168, 206],    // 12: lagoon water mid
    [134, 224, 242],   // 13: lagoon ripple highlight
    [255, 255, 255],   // 14: bright foam glint
    [34, 48, 64],      // 15: villa interior shade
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
    const ix = Math.round(OX + (x - y) * SC);
    const iy = Math.round(OY + ((x + y) * 0.5 - z) * SC);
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
    const st = SC > 1.2 ? 0.4 : 0.5;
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
    // Clear turquoise lagoon water slab with animated ripple highlights
    box(-14, -14, -3, 14, 14, 0, 0, 0, 0, (f, x, y, z) => {
      if (f === 0) {
        const rip = Math.sin(Math.hypot(x, y) * 0.8 - ph * 2);
        if (rip > 0.78) return 14;
        if (rip > 0.42) return 13;
        return (x + y < -6) ? 13 : (Math.max(Math.abs(x), Math.abs(y)) > 12 ? 11 : 12);
      }
      return f === 1 ? 12 : 11;
    });
    // Wooden support stilts rising from lagoon
    for (const [sx, sy] of [[-10, -8], [0, -8], [10, -8], [-10, 8], [0, 8], [10, 8], [-10, 0], [10, 0]]) {
      box(sx - 0.8, sy - 0.8, 0, sx + 0.8, sy + 0.8, 5.5, 8, 7, 6);
    }
    // Wide timber plank deck extending forward with ladder steps to water!
    box(-11.5, -10, 5.2, 11.5, 11.5, 6.4, 0, 0, 0, (f, x, y, z) => {
      if (f === 0) return (Math.round(x * 1.4) % 2 === 0) ? 8 : 7;
      return f === 1 ? 7 : 6;
    });
    // Small steps descending from deck into turquoise water
    for (let s = 0; s < 4; s++) {
      box(3.5, 11.5 + s * 0.5, 4.4 - s * 1.1, 7.5, 12.6 + s * 0.5, 5.2 - s * 1.1, 8, 7, 6);
    }
    // Cozy wood-walled overwater bungalow cabin
    box(-7.8, -7.8, 6.4, 7.8, 4.2, 15.2, 0, 0, 0, (f, x, y, z) => {
      if (f === 0) return 8;
      if (f === 1) {
        if (Math.abs(x) < 3.2 && z < 13.0) return 15;
        return (Math.round(x) % 2 === 0) ? 8 : 7;
      }
      if (Math.abs(y + 1.8) < 2.2 && z > 9.0 && z < 13.0) return 15;
      return 6;
    });
    // Breezy swaying white fabric curtains flanking open doorway
    for (let z = 6.8; z <= 13.5; z += 0.5) {
      const sw = sway * ((13.5 - z) / 6.7);
      pt(-3.0 + sw, 4.6, z, z > 11 ? 9 : 10, 0.5);
      pt(3.0 + sw * 0.7, 4.6, z, 9, 0.5);
    }
    // Wide sunlit golden thatched hip roof!
    for (let z = 14.5; z <= 26.2; z += 0.5) {
      const k = (z - 14.5) / 11.7;
      const hx = 10.5 * (1 - k * 0.78);
      const hy = 9.5 * (1 - k * 0.92);
      const band = Math.round(z * 1.2) & 1;
      for (let x = -hx; x <= hx; x += 0.5) {
        pt(x, hy, z, k > 0.75 ? 5 : (band ? 4 : 3));
        pt(x, -hy, z, band ? 3 : 2);
      }
      for (let y = -hy; y <= hy; y += 0.5) {
        pt(hx, y, z, band ? 3 : 2);
        pt(-hx, y, z, k > 0.7 ? 5 : 4);
      }
    }
    // Sunlit ridge pole along crest
    line3(-2.6, 0, 26.4, 2.6, 0, 26.4, 0.65, () => 5);
    flush();
    return canvas;
  };
})();
return tropical_water_villa_iso;
},
function(){
const stone_abbey_island_iso = (() => {
  const S = 82;
  const N = 48;
  const OX = 41;
  const OY = 55;
  const SC = 1;
  const PAL = [
    [0, 0, 0],
    [22, 22, 34],      // 1: dark outline
    [62, 66, 78],      // 2: granite rock deep
    [94, 98, 114],     // 3: granite rock mid
    [130, 136, 152],   // 4: granite rock light
    [136, 134, 128],   // 5: abbey wall deep
    [182, 178, 168],   // 6: abbey wall mid
    [224, 220, 210],   // 7: abbey wall bright
    [54, 72, 98],      // 8: slate roof deep
    [88, 112, 146],    // 9: slate roof bright
    [244, 200, 66],    // 10: gold spire ornament
    [255, 248, 178],   // 11: gold sparkle peak
    [255, 198, 86],    // 12: warm abbey lamp light
    [32, 74, 46],      // 13: tiny hillside moss shrub
    [68, 126, 68],     // 14: shrub highlight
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
    const ix = Math.round(OX + (x - y) * SC);
    const iy = Math.round(OY + ((x + y) * 0.5 - z) * SC);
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
    const st = SC > 1.2 ? 0.4 : 0.5;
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
    const glint = Math.sin(ph * 2) > 0.35;
    const tw = Math.sin(ph * 3) > -0.1;
    // Steep rugged gray rocky island crag base
    cylZ(0, 0, -2, 12, 14.2, 8.8, (f, x, y, z, nx, ny) => {
      if (f === 0) return 4;
      const rid = Math.sin(Math.atan2(ny, nx) * 6 + z * 0.35);
      const lit = ny - nx;
      return lit > 0.25 ? (rid > 0.2 ? 4 : 3) : (lit < -0.3 ? 2 : 3);
    });
    // Tiny hillside green moss shrubs
    for (const [mx, my, mz] of [[-9, 6, 4.5], [7, 8, 3.8], [9, -2, 5.2], [-6, 10, 2.5]]) {
      ellip(mx, my, mz, 2.2, 1.8, 1.6, (x, y, z, u, v, w) => w > 0.25 ? 14 : 13);
    }
    // Clustered tiered stone abbey ramparts & village houses
    box(-8.5, -8.5, 10, 8.5, 8.5, 17, 0, 0, 0, (f, x, y, z) => {
      if (f === 0) return 7;
      const win = (Math.round(f === 1 ? x : y) % 4 === 0) && z > 12.2 && z < 14.5;
      if (win) return tw ? 12 : 2;
      return f === 1 ? 6 : 5;
    });
    // Upper cloister keep
    box(-5.5, -5.5, 17, 5.5, 5.5, 24, 0, 0, 0, (f, x, y, z) => {
      if (f === 0) return 7;
      if (Math.abs(f === 1 ? x : y) < 1.1 && z > 19 && z < 21.8) return tw ? 12 : 8;
      return f === 1 ? 7 : 5;
    });
    // Side slate roofs around abbey shoulders
    box(-9.2, -3.5, 17, -5.4, 3.5, 19.2, 9, 9, 8);
    box(-3.5, -9.2, 17, 3.5, -5.4, 19.2, 9, 9, 8);
    box(5.4, -3.5, 17, 9.2, 3.5, 19.2, 9, 8, 8);
    // Tall slender gothic slate spire soaring into the sky!
    cylZ(0, 0, 24, 41, 4.2, 0.35, (f, x, y, z, nx, ny) => ny - nx > 0.15 ? 9 : 8);
    // Sparkling golden ornament finial atop gothic spire
    pt(0, 0, 42.0, glint ? 11 : 10, 1.0);
    pt(0, 0, 43.2, glint ? 11 : 10, 1.0);
    if (glint) { pt(-1, 0, 42.4, 11, 1.0); pt(1, 0, 42.4, 11, 1.0); }
    flush();
    return canvas;
  };
})();
return stone_abbey_island_iso;
},
function(){
const moroccan_riad_gate_iso = (() => {
  const S = 80;
  const N = 48;
  const OX = 40;
  const OY = 53;
  const SC = 1.18;
  const PAL = [
    [0, 0, 0],
    [28, 18, 24],      // 1: dark outline
    [136, 62, 46],     // 2: terracotta wall deep
    [188, 92, 62],     // 3: terracotta wall mid
    [226, 132, 88],    // 4: terracotta bright
    [244, 174, 118],   // 5: warm stucco rim
    [28, 86, 158],     // 6: mosaic blue deep
    [54, 152, 224],    // 7: mosaic blue bright
    [232, 242, 250],   // 8: mosaic white tile
    [34, 22, 30],      // 9: dark arch doorway interior
    [255, 198, 70],    // 10: lantern amber glow
    [255, 246, 174],   // 11: lantern bright core
    [28, 82, 44],      // 12: palm leaf deep
    [62, 146, 64],     // 13: palm leaf bright
    [122, 200, 88],    // 14: palm leaf highlight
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
    const ix = Math.round(OX + (x - y) * SC);
    const iy = Math.round(OY + ((x + y) * 0.5 - z) * SC);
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
    const st = SC > 1.2 ? 0.4 : 0.5;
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
    const glow = Math.sin(ph * 2) > 0;
    // Warm terracotta outer riad mansion fortress with crenellated parapet
    box(-12, -10, -2, 12, 10, 17, 0, 0, 0, (f, x, y, z) => {
      if (f === 0) return (Math.abs(x) < 8 && Math.abs(y) < 6) ? 2 : 5;
      // Blue & white decorative mosaic frieze band near roof!
      if (z > 12.2 && z < 14.8) {
        const u = Math.round(f === 1 ? x : y);
        const pat = ((u + Math.round(z)) & 1) ? 8 : (f === 1 ? 7 : 6);
        return pat;
      }
      if (f === 1) {
        // Grand horseshoe archway doorway on viewer-left (+y) face!
        const ad = Math.hypot(x / 4.2, (z - 6.6) / 3.8);
        if ((z < 6.0 && Math.abs(x) < 3.4) || (z >= 6.0 && ad < 1.0)) {
          // Warm pulsing hanging lantern inside arch!
          if (Math.abs(x) < 0.85 && z > 6.6 && z < 8.4) return glow ? 11 : 10;
          return 9;
        }
        // Decorative blue tile frame framing arch
        if (Math.abs(x) < 5.1 && z < 11.2 && (Math.abs(x) >= 4.2 || z >= 10.2)) return 7;
        return z > 15.8 ? 5 : 4;
      }
      // Side wall shaded terracotta
      return z > 15.8 ? 4 : 3;
    });
    // Crenellated rooftop merlons along perimeter edges
    for (let u = -11; u <= 11; u += 3.2) {
      box(u - 0.9, 8.8, 17, u + 0.9, 10.0, 19.2, 5, 4, 2);
      box(u - 0.9, -10.0, 17, u + 0.9, -8.8, 19.2, 5, 4, 2);
    }
    for (let v = -8; v <= 8; v += 3.2) {
      box(10.8, v - 0.9, 17, 12.0, v + 0.9, 19.2, 5, 4, 2);
      box(-12.0, v - 0.9, 17, -10.8, v + 0.9, 19.2, 5, 4, 2);
    }
    // Recessed rooftop courtyard palm tree swaying gracefully in breeze!
    cylZ(-3, -2, 16.5, 27.0, 1.3, 0.9, (f, x, y, z, nx, ny) => ny - nx > 0 ? 3 : 2);
    const fronds = [
      [-10, -4, 26], [-6, 5, 25], [5, -6, 26], [6, 3, 25], [-1, -9, 28], [2, -1, 31]
    ];
    for (let i = 0; i < fronds.length; i++) {
      const [fx, fy, fz] = fronds[i];
      for (let k = 0; k <= 12; k++) {
        const s = k / 12;
        const px = -3 + (fx + 3) * s + sway * s * 0.9;
        const py = -2 + (fy + 2) * s;
        const pz = 27.0 + Math.sin(s * Math.PI) * 3.8 + (fz - 27.0) * s;
        pt(px, py, pz, s < 0.35 ? 14 : (s > 0.78 ? 12 : 13), 0.5);
        pt(px, py + 0.6, pz - 0.5, 13, 0.4);
      }
    }
    flush();
    return canvas;
  };
})();
return moroccan_riad_gate_iso;
},
function(){
const inca_stone_watchpost_iso = (() => {
  const S = 80;
  const N = 48;
  const OX = 40;
  const OY = 52;
  const SC = 1.12;
  const PAL = [
    [0, 0, 0],
    [26, 24, 30],      // 1: dark outline
    [88, 86, 84],      // 2: stone deep seam
    [130, 128, 124],   // 3: stone mid gray
    [172, 168, 160],   // 4: stone bright
    [206, 200, 190],   // 5: sunlit stone crest
    [132, 92, 42],     // 6: thatch deep
    [182, 134, 64],    // 7: thatch mid
    [224, 178, 94],    // 8: thatch bright
    [248, 212, 134],   // 9: thatch highlight
    [32, 28, 36],      // 10: trapezoid dark interior
    [226, 236, 246],   // 11: mountain cloud soft
    [252, 254, 255],   // 12: mountain cloud white
    [54, 118, 56],     // 13: tiny alpine grass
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
    const ix = Math.round(OX + (x - y) * SC);
    const iy = Math.round(OY + ((x + y) * 0.5 - z) * SC);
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
    const st = SC > 1.2 ? 0.4 : 0.5;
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
    const sway = Math.sin(ph) * 0.7;
    // High-Andes passing mist wisps behind/around watchpost
    for (let i = 0; i < 3; i++) {
      const p = ((t / N) + i / 3) % 1;
      const mx = -14 + p * 28;
      const my = -11 + i * 2;
      const mz = 19 + (i % 2) * 5;
      ellip(mx, my, mz, 4.0, 2.0, 1.4, (x, y, z, u, v, w) => w > 0.25 ? 12 : 11);
    }
    // Stone mountain terrace ledge base
    box(-13, -11, -3, 13, 11, 1, 0, 0, 0, (f, x, y, z) => {
      if (f === 0) return (Math.max(Math.abs(x), Math.abs(y)) > 10) ? 13 : 4;
      return f === 1 ? 4 : 3;
    });
    // Tight-fitted Inca megalithic gray stone walls with trapezoidal openings!
    box(-9.5, -8.0, 1, 9.5, 8.0, 14.5, 0, 0, 0, (f, x, y, z) => {
      if (f === 0) return 5;
      const u = f === 1 ? x : y;
      const row = Math.floor(z / 3.0);
      const seam = (Math.abs((z % 3.0)) < 0.35) || (Math.abs(((u + row * 2.2 + 20) % 4.5)) < 0.35);
      // Signature trapezoidal door on front-left (+y) face
      if (f === 1) {
        const halfDoor = 2.6 - (z - 1) * 0.1;
        if (z < 9.5 && Math.abs(x) < halfDoor) return 10;
        return seam ? 2 : (z > 13.0 ? 5 : 4);
      }
      // Signature trapezoidal opening on side (+x) face
      const halfWin = 2.1 - (z - 6) * 0.14;
      if (z > 6.2 && z < 10.6 && Math.abs(y) < halfWin) return 10;
      return seam ? 2 : 3;
    });
    // Stone gable triangle peaks (+x side)
    for (let z = 14.5; z <= 24.5; z += 0.5) {
      const hw = Math.max(0, 8.0 * (1 - (z - 14.5) / 10.0));
      for (let y = -hw; y <= hw; y += 0.5) pt(9.5, y, z, (Math.floor(z / 2.5) & 1) ? 3 : 2);
    }
    // Steep golden pitched thatched gable roof with gently swaying eaves!
    for (let x = -11.5; x <= 11.5; x += 0.5) {
      for (let s = 0; s <= 1; s += 0.04) {
        const z = 25.5 - s * 12.2;
        const ry = s * 10.0 + (s > 0.85 ? sway * 0.4 : 0);
        const thatch = (Math.round(x * 1.4 + s * 4) & 1);
        pt(x, ry, z, s < 0.2 ? 9 : (thatch ? 8 : 7));
        pt(x, -ry, z, thatch ? 7 : 6);
      }
      pt(x, 0, 25.7, 9);
    }
    flush();
    return canvas;
  };
})();
return inca_stone_watchpost_iso;
},
function(){
const dutch_canal_house_iso = (() => {
  const S = 80;
  const N = 48;
  const OX = 40;
  const OY = 57;
  const SC = 1.16;
  const PAL = [
    [0, 0, 0],
    [24, 18, 26],      // 1: dark outline
    [116, 36, 32],     // 2: red brick deep
    [164, 54, 44],     // 3: red brick mid
    [206, 82, 62],     // 4: red brick bright
    [232, 236, 244],   // 5: crisp white trim/sash
    [176, 186, 204],   // 6: trim shade
    [32, 38, 56],      // 7: dark slate/interior
    [76, 118, 152],    // 8: unlit cool glass pane
    [255, 198, 72],    // 9: warm room lamp amber
    [255, 246, 174],   // 10: warm lamp highlight
    [54, 60, 74],      // 11: iron beam / hook
    [102, 110, 128],   // 12: iron highlight
    [40, 82, 56],      // 13: front door green
    [78, 134, 86],     // 14: front door highlight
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
    const ix = Math.round(OX + (x - y) * SC);
    const iy = Math.round(OY + ((x + y) * 0.5 - z) * SC);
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
    const st = SC > 1.2 ? 0.4 : 0.5;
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
    const hookDx = Math.sin(ph * 2) * 0.8;
    const lit1 = Math.sin(ph) > -0.15;
    const lit2 = Math.sin(ph + 2.0) > -0.1;
    const lit3 = Math.cos(ph) > 0.1;
    // Narrow Amsterdam canal stone step plinth
    box(-10.5, -10.5, -2, 10.5, 10.5, 1, 6, 5, 7);
    // Tall slender red-brick canal house body
    box(-7.5, -8.5, 1, 7.5, 8.5, 24.5, 0, 0, 0, (f, x, y, z) => {
      if (f === 0) return 7;
      if (f === 1) {
        // White-framed front glazing + green front door!
        if (Math.abs(x + 3.6) < 1.9 && z < 8.0) {
          if (Math.abs(x + 3.6) > 1.3 || z > 7.4) return 5;
          return x < -3.6 ? 14 : 13;
        }
        const cols = [-3.6, 2.8];
        const rows = [[10.5, 15.2, lit1], [17.4, 22.0, lit2]];
        if (Math.abs(x - 2.8) < 2.0 && z > 2.8 && z < 7.6) {
          return (Math.abs(x - 2.8) > 1.45 || z < 3.4 || z > 7.0 || Math.abs(z - 5.2) < 0.3) ? 5 : (lit3 ? 9 : 8);
        }
        for (const cx of cols) {
          for (const [z0, z1, lit] of rows) {
            if (Math.abs(x - cx) < 2.0 && z > z0 && z < z1) {
              if (Math.abs(x - cx) > 1.45 || z < z0 + 0.55 || z > z1 - 0.55 || Math.abs(x - cx) < 0.3 || Math.abs(z - (z0 + z1) * 0.5) < 0.3) return 5;
              return lit ? (z > (z0 + z1) * 0.5 ? 10 : 9) : 8;
            }
          }
        }
        const br = ((Math.round(z) & 1) && (Math.round(x * 1.2) % 3 === 0));
        return br ? 3 : 4;
      }
      // Side brick wall (+x) shaded deeper red-brick
      return ((Math.round(z) & 1) && (Math.round(y * 1.2) % 3 === 0)) ? 2 : 3;
    });
    // Iconic stepped Dutch gable facade with crisp white stone coping!
    const steps = [[7.5, 24.5, 27.5], [5.2, 27.5, 30.5], [2.9, 30.5, 33.8]];
    for (const [hw, z0, z1] of steps) {
      box(-hw, 6.4, z0, hw, 8.6, z1, 5, 4, 2);
      box(-hw - 0.3, 6.2, z1 - 0.8, hw + 0.3, 8.8, z1 + 0.3, 5, 5, 6);
    }
    // Small dark attic loft hatch in gable
    box(-1.6, 8.6, 26.2, 1.6, 8.8, 30.0, 5, 7, 7);
    // Dark slate gable roof stretching back
    box(-7.0, -8.5, 24.5, 7.0, 6.5, 28.5, 7, 7, 7);
    // Projecting iron hoist beam & slightly swinging pulley hook!
    line3(0, 8.5, 32.8, 0, 12.2, 32.8, 0.55, () => 12);
    line3(0, 11.8, 32.8, hookDx, 11.8, 29.0, 0.35, () => 11);
    pt(hookDx, 11.8, 28.2, 12, 0.8);
    flush();
    return canvas;
  };
})();
return dutch_canal_house_iso;
},
function(){
const glamping_geodesic_dome_iso = (() => {
  const S = 80;
  const N = 48;
  const OX = 40;
  const OY = 51;
  const SC = 1.12;
  const PAL = [
    [0, 0, 0],
    [26, 22, 34],      // 1: dark outline
    [186, 198, 218],   // 2: dome white shade
    [226, 234, 246],   // 3: dome white mid
    [248, 250, 255],   // 4: dome bright frame
    [255, 255, 255],   // 5: frame specular edge
    [122, 138, 162],   // 6: triangle strut line
    [98, 62, 36],      // 7: wood deck deep
    [148, 98, 56],     // 8: wood deck mid
    [194, 138, 82],    // 9: wood deck bright
    [46, 36, 52],      // 10: cozy interior dark
    [244, 164, 58],    // 11: warm dome glow mid
    [255, 228, 124],   // 12: warm fairy bulb bright
    [255, 250, 204],   // 13: peak lamp highlight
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
    const ix = Math.round(OX + (x - y) * SC);
    const iy = Math.round(OY + ((x + y) * 0.5 - z) * SC);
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
    const st = SC > 1.2 ? 0.4 : 0.5;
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
    // Wide warm wooden glamping plank deck base
    box(-13, -12, -3, 13, 12, 1, 0, 0, 0, (f, x, y, z) => {
      if (f === 0) return (Math.round(x * 1.4) % 2 === 0) ? 9 : 8;
      return f === 1 ? 8 : 7;
    });
    // Tall graceful hemisphere white geodesic dome with crisp struts & big glowing front opening!
    const R = 10.6;
    const RZ = 16.0;
    for (let z = 1; z <= 1 + RZ; z += 0.45) {
      const k = (z - 1) / RZ;
      const r = R * Math.sqrt(Math.max(0, 1 - k * k));
      if (r < 0.25) continue;
      const n = Math.max(16, Math.ceil(r * 12));
      for (let a = 0; a < n; a++) {
        const ang = (a / n) * Math.PI * 2;
        const nx = Math.cos(ang), ny = Math.sin(ang);
        const px = nx * r, py = ny * r;
        // Large triangular clear panoramic front opening facing viewer-left (+y)!
        const inWin = ny > 0.42 && Math.abs(nx) < 0.72 * (1 - k * 0.68) && k > 0.06 && k < 0.80;
        if (inWin) {
          const bulb = Math.hypot(nx * 2.0, k - 0.50) < (0.24 + pulse * 0.08) || (Math.abs(nx) < 0.45 && Math.abs(k - 0.64) < 0.08);
          const col = bulb ? (pulse > 0.15 ? 13 : 12) : (k < 0.38 ? 11 : 10);
          pt(px, py, z, col);
          continue;
        }
        const tri1 = Math.abs(Math.sin(ang * 5 + k * 5.2)) < 0.14;
        const tri2 = Math.abs(Math.sin(ang * 5 - k * 5.2)) < 0.14;
        const ring = Math.abs(k - 0.35) < 0.045 || Math.abs(k - 0.68) < 0.045;
        if (tri1 || tri2 || ring) { pt(px, py, z, 6); continue; }
        const lit = ny - nx + k * 0.5;
        pt(px, py, z, lit > 0.85 ? 5 : (lit > 0.15 ? 4 : (lit < -0.35 ? 2 : 3)));
      }
    }
    // Small curved white entrance vestibule arch facing viewer-right (+x)
    box(8.0, -3.2, 1, 11.4, 3.2, 8.2, 4, 3, 2);
    box(11.3, -1.8, 1, 11.5, 1.8, 6.2, 10, 10, 10);
    // Warm deck corner lantern glowing softly
    box(9.6, 8.6, 1, 11.0, 10.0, 4.8, 7, 7, 7);
    pt(10.3, 9.3, 5.5, pulse > 0 ? 13 : 12, 1.0);
    pt(10.3, 9.8, 5.0, 12, 0.9);
    // Tiny wood deck railing accent on front-left corner
    line3(-11.8, 10.8, 1, -11.8, 10.8, 4.2, 0.5, () => 8);
    line3(-11.8, 10.8, 4.0, -5.5, 10.8, 4.0, 0.5, () => 9);
    flush();
    return canvas;
  };
})();
return glamping_geodesic_dome_iso;
},
function(){
const mountain_refuge_hut_iso = (() => {
  const S = 80;
  const N = 48;
  const OX = 40;
  const OY = 51;
  const SC = 1.15;
  const PAL = [
    [0, 0, 0],
    [24, 22, 30],      // 1: dark outline
    [98, 96, 94],      // 2: stone base deep
    [138, 136, 130],   // 3: stone base mid
    [176, 174, 166],   // 4: stone highlight
    [122, 74, 42],     // 5: cabin wood deep
    [170, 110, 62],    // 6: cabin wood mid
    [212, 152, 92],    // 7: cabin wood bright
    [136, 26, 30],     // 8: red tin roof deep
    [206, 48, 44],     // 9: red tin roof vivid
    [244, 102, 82],    // 10: red tin highlight
    [26, 62, 118],     // 11: solar panel deep blue
    [52, 114, 186],    // 12: solar panel bright
    [255, 166, 48],    // 13: warm orange lamp glow
    [255, 232, 138],   // 14: lamp bright center
    [224, 230, 240],   // 15: wind vane metal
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
    const ix = Math.round(OX + (x - y) * SC);
    const iy = Math.round(OY + ((x + y) * 0.5 - z) * SC);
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
    const st = SC > 1.2 ? 0.4 : 0.5;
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
    const glow = Math.sin(ph * 2) > -0.1;
    // Stone stacked foundation terrace base
    box(-13, -11, -2, 13, 11, 2.5, 0, 0, 0, (f, x, y, z) => {
      if (f === 0) return 4;
      const seam = (Math.round(z) === 0) && (Math.round(f === 1 ? x : y) % 3 === 0);
      return f === 1 ? (seam ? 2 : 3) : 2;
    });
    // Timber alpine cabin walls (taller on left, lower on right under shed roof!)
    for (let x = -9.5; x <= 9.5; x += 0.5) {
      const k = (x + 9.5) / 19.0;
      const topZ = 19.5 - k * 6.5; // mono-pitch slanted shed roof!
      for (let z = 2.5; z <= topZ; z += 0.5) {
        // Front-left (+y=8) wall
        const inPorthole = Math.hypot(x + 3.2, z - 11.2) < 2.8;
        const winFrame = Math.hypot(x + 3.2, z - 11.2) < 3.4;
        const inDoor = Math.abs(x - 4.2) < 2.3 && z < 9.8;
        if (inPorthole) pt(x, 8.0, z, Math.hypot(x + 3.2, z - 11.2) < 1.3 ? (glow ? 14 : 13) : 13);
        else if (winFrame) pt(x, 8.0, z, 5);
        else if (inDoor) pt(x, 8.0, z, 5);
        else pt(x, 8.0, z, (Math.round(z) & 1) ? 7 : 6);
      }
      // Roof panel overhang (vivid red corrugated tin shed roof!)
      for (let y = -9.5; y <= 9.8; y += 0.5) {
        const rib = (Math.round(y * 1.4) & 1);
        pt(x, y, topZ + 0.6, rib ? 10 : 9);
      }
    }
    // Right (+x=9.5) shaded cabin wall
    for (let y = -8.0; y <= 8.0; y += 0.5) {
      for (let z = 2.5; z <= 13.0; z += 0.5) pt(9.5, y, z, (Math.round(z) & 1) ? 6 : 5);
    }
    // Angled dark-blue solar panel rack outside on right terrace deck!
    for (let sx = 10.2; sx <= 13.0; sx += 0.5) {
      for (let sy = -5.5; sy <= 3.5; sy += 0.5) {
        const sz = 4.2 + (sy + 5.5) * 0.45;
        const gridLine = (Math.round(sx) % 2 === 0) || (Math.round(sy) % 3 === 0);
        pt(sx, sy, sz, gridLine ? 12 : 11, 0.5);
      }
    }
    // Spinning silver wind-vane anemometer mast atop high roof edge!
    line3(-6.5, -2, 18.8, -6.5, -2, 26.5, 0.5, () => 15);
    const arm = Math.cos(ph * 4) * 3.8;
    const armY = Math.sin(ph * 4) * 3.8;
    line3(-6.5 - arm, -2 - armY, 26.2, -6.5 + arm, -2 + armY, 26.2, 0.45, () => 15);
    pt(-6.5 - arm, -2 - armY, 26.2, 10, 0.6);
    pt(-6.5 + arm, -2 + armY, 26.2, 15, 0.6);
    flush();
    return canvas;
  };
})();
return mountain_refuge_hut_iso;
},
function(){
const forest_fire_lookout_iso = (() => {
  const S = 82;
  const N = 48;
  const OX = 41;
  const OY = 57;
  const SC = 1.1;
  const PAL = [
    [0, 0, 0],
    [24, 20, 28],      // 1: dark outline
    [82, 50, 32],      // 2: timber deep
    [130, 82, 48],     // 3: timber mid
    [176, 118, 70],    // 4: timber bright
    [54, 66, 82],      // 5: roof shingle deep
    [86, 102, 122],    // 6: roof shingle mid
    [126, 144, 166],   // 7: roof highlight
    [66, 134, 184],    // 8: glass pane deep blue
    [126, 204, 240],   // 9: glass bright cyan
    [234, 250, 255],   // 10: glass sliding sheen
    [186, 36, 38],     // 11: windsock red shade
    [244, 72, 62],     // 12: windsock vivid red
    [250, 232, 224],   // 13: windsock white stripe
    [118, 112, 108],   // 14: stone footings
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
    const ix = Math.round(OX + (x - y) * SC);
    const iy = Math.round(OY + ((x + y) * 0.5 - z) * SC);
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
    const st = SC > 1.2 ? 0.4 : 0.5;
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
    const sheen = -5.5 + (t / N) * 12;
    const flap = Math.sin(ph * 3) * 1.4;
    // 4 concrete stone corner footings
    for (const [fx, fy] of [[-9, -9], [9, -9], [-9, 9], [9, 9]]) {
      box(fx - 1.4, fy - 1.4, -2, fx + 1.4, fy + 1.4, 1.0, 14, 14, 2);
    }
    // Tall tapered 4-leg wooden truss frame + X-cross bracing!
    const legs = [[-9, -9, -5.8, -5.8], [9, -9, 5.8, -5.8], [-9, 9, -5.8, 5.8], [9, 9, 5.8, 5.8]];
    for (const [bx, by, tx, ty] of legs) {
      line3(bx, by, 0.5, tx, ty, 19.5, 0.85, (k, dx, dy, dz) => dz > 0 ? 4 : 3);
    }
    // Cross X-braces on visible front-left (+y) and front-right (+x) faces
    line3(-8.5, 8.5, 1.5, 6.2, 6.2, 18.5, 0.45, () => 3);
    line3(8.5, 8.5, 1.5, -6.2, 6.2, 18.5, 0.45, () => 2);
    line3(8.5, 8.5, 1.5, 6.2, -6.2, 18.5, 0.45, () => 2);
    line3(8.5, -8.5, 1.5, 6.2, 6.2, 18.5, 0.45, () => 2);
    // Mid horizontal beam ring
    line3(-7.4, 7.4, 10, 7.4, 7.4, 10, 0.55, () => 4);
    line3(7.4, -7.4, 10, 7.4, 7.4, 10, 0.55, () => 2);
    // Wide surrounding timber catwalk deck & railing
    box(-9.2, -9.2, 19.0, 9.2, 9.2, 20.4, 4, 3, 2);
    for (let u = -9; u <= 9; u += 4.5) {
      line3(u, 9.0, 20.4, u, 9.0, 23.6, 0.45, () => 3);
      line3(9.0, u, 20.4, 9.0, u, 23.6, 0.45, () => 2);
    }
    line3(-9.0, 9.0, 23.6, 9.0, 9.0, 23.6, 0.45, () => 4);
    line3(9.0, -9.0, 23.6, 9.0, 9.0, 23.6, 0.45, () => 3);
    // All-around panoramic cyan-blue glass lookout observation cabin
    box(-5.5, -5.5, 20.4, 5.5, 5.5, 29.0, 0, 0, 0, (f, x, y, z) => {
      if (f === 0) return 6;
      const u = f === 1 ? x : y;
      const mullion = Math.abs(u) > 4.9 || Math.abs(u) < 0.4 || z < 23.2 || z > 28.4;
      if (mullion) return f === 1 ? 4 : 3;
      const sh = Math.abs(u + (z - 25) * 0.5 - sheen) < 1.3;
      return sh ? 10 : (f === 1 ? 9 : 8);
    });
    // Low hipped slate-shingle roof overhanging lookout cab
    for (let z = 29.0; z <= 35.0; z += 0.5) {
      const hw = 7.6 * (1 - (z - 29.0) / 6.0);
      for (let x = -hw; x <= hw; x += 0.5) {
        pt(x, hw, z, (Math.round(z) & 1) ? 7 : 6);
        pt(x, -hw, z, 5);
      }
      for (let y = -hw; y <= hw; y += 0.5) {
        pt(hw, y, z, 5);
        pt(-hw, y, z, 7);
      }
    }
    // Red-and-white striped fluttering windsock atop roof mast!
    line3(0, 0, 34.8, 0, 0, 39.2, 0.45, () => 14);
    for (let k = 0; k < 6; k++) {
      const rx = k * 0.95;
      const rz = 38.6 + Math.sin(ph * 3 + k * 0.9) * (0.2 + k * 0.12) + flap * 0.1 * k;
      const r = 1.0 - k * 0.08;
      for (let dz = -r; dz <= r; dz += 0.5) pt(rx, 0, rz + dz, (k & 1) ? 13 : (dz > 0 ? 12 : 11), 0.5);
    }
    flush();
    return canvas;
  };
})();
return forest_fire_lookout_iso;
},
function(){
const ice_crystal_hotel_iso = (() => {
  const S = 80;
  const N = 48;
  const OX = 40;
  const OY = 50;
  const SC = 1.12;
  const PAL = [
    [0, 0, 0],
    [22, 28, 48],      // 1: dark outline
    [42, 102, 168],    // 2: ice block deep
    [76, 158, 224],    // 3: ice block mid
    [138, 210, 248],   // 4: ice block bright
    [206, 242, 255],   // 5: frost sheen light
    [255, 255, 255],   // 6: pure crystal sparkle
    [24, 58, 126],     // 7: entrance dark blue recess
    [82, 188, 255],    // 8: pulsing aura mid cyan
    [164, 240, 255],   // 9: pulsing aura bright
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
    const ix = Math.round(OX + (x - y) * SC);
    const iy = Math.round(OY + ((x + y) * 0.5 - z) * SC);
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
    const st = SC > 1.2 ? 0.4 : 0.5;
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
    const glintX = -15 + (t / N) * 32;
    // Packed snow/ice ground plinth
    box(-14, -12, -2, 14, 12, 0.5, 5, 4, 2);
    // Barrel-vaulted translucent cyan-blue packed-ice block dome hotel!
    for (let x = -13; x <= 13; x += 0.5) {
      for (let a = 0; a <= Math.PI; a += 0.06) {
        const y = Math.cos(a) * 10.5;
        const z = 0.5 + Math.sin(a) * 16.5;
        const blockSeam = (Math.round(x) % 4 === 0) || (Math.abs((a % 0.45)) < 0.045);
        const glint = Math.abs(x + z * 0.3 - glintX) < 2.2;
        if (glint) pt(x, y, z, 6);
        else if (blockSeam) pt(x, y, z, 2);
        else pt(x, y, z, Math.sin(a) > 0.72 ? 5 : (Math.cos(a) < -0.15 ? 3 : 4));
      }
    }
    // Front curved arch end walls (+x = 13 and -x = -13)
    for (let y = -10.5; y <= 10.5; y += 0.5) {
      const top = 0.5 + 16.5 * Math.sqrt(Math.max(0, 1 - (y / 10.5) * (y / 10.5)));
      for (let z = 0.5; z <= top; z += 0.5) {
        const inGate = Math.abs(y) < 4.5 && (z < 5.5 || Math.hypot(y / 4.5, (z - 5.5) / 5.0) < 1.0);
        if (inGate) {
          const glow = Math.hypot(y, z - 4.0) < (pulse > 0 ? 3.2 : 2.3);
          pt(13, y, z, glow ? (pulse > 0.3 ? 9 : 8) : 7);
          continue;
        }
        const block = (Math.round(z) % 3 === 0) || (Math.round(y) % 4 === 0);
        pt(13, y, z, block ? 2 : (z > top - 2 ? 5 : 3));
      }
    }
    // Projecting arched ice entrance portal tunnel on front (+x) side
    for (let x = 13; x <= 16.2; x += 0.5) {
      for (let a = 0; a <= Math.PI; a += 0.1) {
        const y = Math.cos(a) * 5.2;
        const z = 4.5 + Math.sin(a) * 6.0;
        pt(x, y, z, x > 15.6 ? 6 : 4);
      }
    }
    flush();
    return canvas;
  };
})();
return ice_crystal_hotel_iso;
},
function(){
const desert_caravanserai_iso = (() => {
  const S = 80;
  const N = 48;
  const OX = 40;
  const OY = 49;
  const SC = 1;
  const PAL = [
    [0, 0, 0],
    [28, 20, 24],      // 1: dark outline
    [126, 88, 56],     // 2: adobe wall deep
    [176, 130, 84],    // 3: adobe wall mid
    [216, 174, 118],   // 4: adobe sunlit bright
    [244, 212, 158],   // 5: parapet crest
    [32, 24, 30],      // 6: arch gate dark recess
    [26, 94, 178],     // 7: blue banner flag deep
    [66, 154, 232],    // 8: blue banner flag bright
    [234, 88, 36],     // 9: torch flame deep orange
    [255, 198, 62],    // 10: torch flame bright
    [255, 248, 178],   // 11: torch flame tip
    [92, 58, 36],      // 12: wooden gate lintel / pole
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
    const ix = Math.round(OX + (x - y) * SC);
    const iy = Math.round(OY + ((x + y) * 0.5 - z) * SC);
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
    const st = SC > 1.2 ? 0.4 : 0.5;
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
    const fl = Math.sin(ph * 3) > 0;
    const wave = Math.sin(ph * 2) * 0.9;
    // Sandy courtyard base plinth
    box(-13, -13, -2, 13, 13, 0.5, 4, 3, 2);
    // Thick warm adobe fortress walls enclosing square courtyard
    box(-11, -11, 0.5, 11, 11, 12.0, 0, 0, 0, (f, x, y, z) => {
      if (f === 0) {
        if (Math.abs(x) < 7.2 && Math.abs(y) < 7.2) return 2; // sunken courtyard!
        return 5;
      }
      if (f === 1) {
        // Grand dark arched caravan gate recess
        if (Math.abs(x) < 3.4 && (z < 6.5 || Math.hypot(x / 3.4, (z - 6.5) / 3.0) < 1.0)) return 6;
        if (Math.abs(x) < 4.0 && z > 8.6 && z < 9.6) return 12; // wooden lintel
        return z > 10.6 ? 5 : 4;
      }
      return z > 10.6 ? 4 : 3;
    });
    // Crenellated adobe parapet merlons
    for (let u = -9; u <= 9; u += 3.6) {
      box(u - 0.9, 9.6, 12, u + 0.9, 11.0, 14.0, 5, 4, 2);
      box(9.6, u - 0.9, 12, 11.0, u + 0.9, 14.0, 5, 4, 2);
      box(u - 0.9, -11.0, 12, u + 0.9, -9.6, 14.0, 5, 4, 2);
    }
    // Four round corner watchtowers
    for (const [tx, ty] of [[-11, -11], [11, -11], [-11, 11], [11, 11]]) {
      cylZ(tx, ty, 0.5, 16.5, 3.2, 3.0, (f, x, y, z, nx, ny) => {
        if (f === 0) return 5;
        if (z > 14.6) return ((Math.round(Math.atan2(ny, nx) * 4) & 1) ? 5 : 2);
        return ny - nx > 0.2 ? 4 : (ny - nx < -0.35 ? 2 : 3);
      });
    }
    // Flickering wall torches flanking the main caravan gate
    for (const tx of [-5.2, 5.2]) {
      pt(tx, 11.5, 6.2, 12, 0.5);
      pt(tx, 11.5, 7.2, 9, 0.8);
      pt(tx, 11.5, 8.2, fl ? 11 : 10, 0.9);
      pt(tx + (fl ? 0.3 : -0.3), 11.5, 9.0, 11, 0.9);
    }
    // Fluttering vivid blue banner flag atop rear-left watchtower!
    line3(-11, -11, 16.5, -11, -11, 27.5, 0.5, () => 12);
    for (let k = 0; k < 7; k++) {
      const fx = -11 + k * 0.95;
      const fy = -11 + wave * (k / 7);
      for (let dz = -2.2; dz <= 2.2; dz += 0.6) pt(fx, fy, 25.0 + dz + Math.sin(ph * 2 + k * 0.8) * 0.35, dz > 0 ? 8 : 7, 0.5);
    }
    flush();
    return canvas;
  };
})();
return desert_caravanserai_iso;
}
]);
