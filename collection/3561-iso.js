window.pixelBatch("3561-iso",[
function(){
const salt_crust_tile_iso = (() => {
  const S = 80;
  const N = 48;
  const OX = 40;
  const OY = 43;
  const PAL = [
    [0, 0, 0],
    [28, 38, 58],      // 1: dark outline
    [130, 162, 194],   // 2: crust bevel deep
    [172, 204, 232],   // 3: shallow salt water shadow
    [146, 210, 244],   // 4: thin blue mirror water
    [194, 234, 252],   // 5: shallow blue highlight
    [224, 236, 246],   // 6: salt hex ridge shade
    [244, 248, 255],   // 7: crisp salt crystal white
    [255, 255, 255],   // 8: gleaming salt sparkle
    [94, 148, 194],    // 9: deeper underside water slab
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
    const sweep = -28 + (t / N) * 58;
    // Crisp thick 2:1 isometric salt lake tile cutaway with hexagonal crust pattern!
    box(-14, -14, -5, 14, 14, 2, 0, 0, 0, (f, x, y, z) => {
      if (f === 0) {
        // Compute distance to hexagonal tiling lattice!
        const s = 5.4;
        const hx = x / s;
        const hy = y / (s * 0.866);
        const r = Math.round(hy);
        const c = Math.round(hx - (r & 1) * 0.5);
        let md = 99, sd = 99;
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const nr = r + dr, nc = c + dc;
            const px = (nc + (nr & 1) * 0.5) * s;
            const py = nr * (s * 0.866);
            const d = Math.hypot(x - px, y - py);
            if (d < md) { sd = md; md = d; }
            else if (d < sd) { sd = d; }
          }
        }
        const edge = sd - md;
        const sh = Math.abs((x + y * 0.7) - sweep) < 3.6;
        if (edge < 0.95) return sh ? 8 : (edge < 0.45 ? 7 : 6);
        if (sh) return 8;
        return (edge < 1.7) ? 5 : ((x + y < -4) ? 5 : 4);
      }
      // Side cutaway water & salt crust layers
      if (z > 0.6) return f === 1 ? 7 : 6;
      if (z > -0.8) return f === 1 ? 5 : 2;
      return f === 1 ? 3 : 9;
    });
    flush();
    return canvas;
  };
})();
return salt_crust_tile_iso;
},
function(){
const glacier_ice_arch_iso = (() => {
  const S = 80;
  const N = 48;
  const OX = 40;
  const OY = 51;
  const PAL = [
    [0, 0, 0],
    [22, 26, 46],      // 1: dark outline
    [16, 36, 76],      // 2: cave deep interior
    [30, 74, 134],     // 3: cave inner rim blue
    [54, 128, 198],    // 4: ice deep facet
    [98, 182, 236],    // 5: ice mid cyan
    [166, 224, 252],   // 6: ice bright translucent
    [224, 246, 255],   // 7: snow/ice pale frost
    [255, 255, 255],   // 8: crisp white highlight
    [194, 236, 255],   // 9: cold mist ribbon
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
    // Snow & ice base floor slab
    box(-14, -14, -3, 14, 14, 0, 0, 0, 0, (f, x, y, z) => {
      if (f === 0) return Math.abs(x) < 6.5 ? 3 : 7;
      return f === 1 ? 5 : 4;
    });
    // Thick polar glacier ice arch mass sculpted with clean arched barrel vault top!
    for (let x = -14; x <= 14; x += 0.5) {
      const u = x / 14;
      const roofH = 25 - u * u * 7.5;
      for (let y = -12; y <= 12; y += 0.5) {
        const top = roofH - Math.abs(y / 12) * 1.5;
        // Top crust
        pt(x, y, top, top > 22.5 ? 8 : (Math.sin(x * 0.4 + y * 0.3) > 0.15 ? 7 : 6));
      }
      // Front-left (+y=12) wall with crisp rounded cave arch opening!
      for (let z = 0; z <= roofH - 1.5; z += 0.5) {
        const inArch = Math.abs(x) < 6.8 && (z < 6.5 || Math.hypot(x / 6.8, (z - 6.5) / 8.5) < 1.0);
        if (inArch) continue;
        const rim = Math.abs(x) < 8.0 && Math.hypot(x / 8.0, (z - 6.5) / 9.8) < 1.0 && z >= 0;
        const facet = Math.sin(x * 0.55 + z * 0.4);
        pt(x, 12, z, rim ? 7 : (z > roofH - 4.2 ? 8 : (facet > 0.2 ? 7 : 6)));
      }
    }
    // Right shaded side glacier wall (+x=14)
    for (let y = -12; y <= 12; y += 0.5) {
      const top = 17.5 - Math.abs(y / 12) * 1.5;
      for (let z = 0; z <= top; z += 0.5) {
        const facet = Math.sin(y * 0.45 + z * 0.45);
        pt(14, y, z, z > top - 2.6 ? 7 : (facet > 0.2 ? 5 : 4));
      }
    }
    // Deep recessed dark-blue cave interior wall
    for (let x = -6.8; x <= 6.8; x += 0.5) {
      for (let z = 0; z <= 14.5; z += 0.5) {
        if (z >= 6.5 && Math.hypot(x / 6.8, (z - 6.5) / 8.5) >= 1.0) continue;
        pt(x, 1.5, z, Math.hypot(x, z - 5) < 3.6 ? 2 : 3);
      }
    }
    // Sharp hanging sparkling icicles along upper cave arch lip
    const ics = [[-4.8, 12.6, 4.4], [-2.4, 14.1, 5.6], [0, 14.6, 6.2], [2.4, 14.1, 5.2], [4.8, 12.6, 4.1]];
    const spIdx = Math.floor((t / N) * 5) % 5;
    for (let i = 0; i < ics.length; i++) {
      const [ix, topZ, len] = ics[i];
      cylZ(ix, 11.4, topZ - len, topZ, 0.2, 0.85, (f, x, y, z) => (z < topZ - len + 1.2 && (i === spIdx || i === (spIdx + 2) % 5)) ? 8 : 6);
    }
    // Cold pale-blue mist drifting out of the cave mouth
    for (let i = 0; i < 5; i++) {
      const p = ((t / N) + i / 5) % 1;
      const my = 5 + p * 11;
      const mx = Math.sin(p * 5 + i * 1.4) * 2.5;
      const mz = 1.0 + Math.sin(p * Math.PI) * 2.4;
      ellip(mx, my, mz, 2.5 + p * 1.1, 2.2 + p * 0.9, 1.3, (x, y, z, u, v, w) => w > 0.25 ? 8 : 9);
    }
    flush();
    return canvas;
  };
})();
return glacier_ice_arch_iso;
},
function(){
const mud_geyser_mound_iso = (() => {
  const S = 82;
  const N = 48;
  const OX = 41;
  const OY = 52;
  const PAL = [
    [0, 0, 0],
    [28, 22, 26],      // 1: dark outline
    [82, 70, 62],      // 2: dry mud mound deep
    [118, 102, 90],    // 3: dry mud mound mid
    [154, 136, 120],   // 4: dry mud mound light
    [186, 168, 150],   // 5: sunlit ridge highlight
    [68, 66, 66],      // 6: wet gray mud rim
    [102, 100, 98],    // 7: wet mud pool mid
    [142, 140, 138],   // 8: bubble dome gloss
    [206, 206, 204],   // 9: bubble specular glint
    [214, 224, 232],   // 10: steam soft edge
    [248, 252, 255],   // 11: steam pure white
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
    const u = t / N;
    // Pale white steam wisp curling smoothly upward from crater
    for (let i = 0; i < 5; i++) {
      const p = (u + i / 5) % 1;
      const sx = Math.sin(p * Math.PI * 2.6 + i * 1.2) * (1.2 + p * 2.8);
      const sy = Math.cos(p * Math.PI * 2.0 + i) * 1.0;
      const sz = 18 + p * 21;
      const rad = 1.6 + p * 2.4;
      ellip(sx, sy, sz, rad, rad * 0.9, rad * 0.85, (x, y, z, ux, uy, uz) => uz > 0.25 ? 11 : 10);
    }
    // Isometric clay ground slab cutaway
    box(-14, -14, -4, 14, 14, 1, 0, 0, 0, (f, x, y, z) => {
      if (f === 0) return (x + y < -6) ? 4 : 3;
      return f === 1 ? 3 : 2;
    });
    // Conical layered gray-brown mud volcano mound
    cylZ(0, 0, 1, 16, 12.6, 5.2, (f, x, y, z, nx, ny, k) => {
      const drip = Math.sin(Math.atan2(ny, nx) * 6 + k * 2);
      if (f === 0) {
        const d = Math.hypot(x, y);
        if (d < 3.6) return 7;
        if (d < 4.5) return 6;
        return 5;
      }
      if (k > 0.85 && drip > 0.1) return 5;
      return nx < -0.25 ? 4 : (nx > 0.35 ? 2 : 3);
    });
    // Bubbling glossy gray mud bubble swelling & popping cleanly!
    const bp = (u * 2) % 1;
    if (bp < 0.78) {
      const br = 1.2 + Math.sin((bp / 0.78) * Math.PI) * 2.8;
      ellip(0, 0, 16.0 + br * 0.35, br, br, br * 0.85, (x, y, z, ux, uy, uz) => {
        if (uz > 0.65 && ux < -0.1) return 9;
        return uz > 0.2 ? 8 : 7;
      });
    } else {
      // Splash crown ring when bubble pops!
      for (let a = 0; a < 8; a++) {
        const ang = (a / 8) * Math.PI * 2;
        pt(Math.cos(ang) * 3.0, Math.sin(ang) * 3.0, 17.5 + (bp - 0.78) * 9, a % 2 === 0 ? 9 : 8, 1.5);
      }
    }
    flush();
    return canvas;
  };
})();
return mud_geyser_mound_iso;
},
function(){
const alpine_scree_ridge_iso = (() => {
  const S = 82;
  const N = 48;
  const OX = 41;
  const OY = 52;
  const PAL = [
    [0, 0, 0],
    [24, 24, 36],      // 1: dark outline
    [52, 56, 68],      // 2: granite deep
    [82, 88, 102],     // 3: granite mid
    [118, 126, 140],   // 4: granite light
    [116, 82, 56],     // 5: trail soil deep
    [164, 122, 82],    // 6: trail soil mid
    [206, 162, 114],   // 7: trail sunlit edge
    [184, 206, 228],   // 8: snow shade
    [232, 244, 255],   // 9: crisp remaining snow
    [255, 255, 255],   // 10: snow glint / mist core
    [214, 228, 242],   // 11: passing alpine mist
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

  function ridgeH(x, y) {
    const p1 = Math.max(0, 1 - Math.hypot((x + 6) / 10.0, (y + 4) / 9.5)) * 22;
    const p2 = Math.max(0, 1 - Math.hypot((x - 5) / 11.0, (y + 4) / 10.0)) * 27;
    const p3 = Math.max(0, 1 - Math.hypot((x - 1) / 11.5, (y - 6) / 8.5)) * 11;
    const cr = Math.sin(x * 0.6) * Math.cos(y * 0.6) * 1.0;
    return Math.max(0, Math.max(p1, p2, p3) + cr);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    reset();
    const glint = Math.sin(ph * 2) > 0.2;
    // Cutaway granite ridge base block
    box(-14, -14, -4, 14, 14, 1, 0, 0, 0, (f, x, y, z) => {
      if (f === 0) return 3;
      return f === 1 ? 3 : 2;
    });
    // Steep twin-peaked alpine scree ridge heightfield (proper +y lit / +x shaded slopes!)
    for (let x = -13.5; x <= 13.5; x += 0.5) {
      for (let y = -13.5; y <= 13.5; y += 0.5) {
        const h = ridgeH(x, y);
        if (h < 0.8) continue;
        const trailY = 3.2 + Math.sin(x * 0.25) * 3.8;
        const onTrail = Math.abs(y - trailY) < 1.55 && h < 14;
        const hx = ridgeH(x + 0.5, y) - h;
        const hy = ridgeH(x, y + 0.5) - h;
        const lit = hx - hy; // positive on viewer-left (+y) lit slope!
        let c = 3;
        if (onTrail) {
          c = Math.abs(y - trailY) < 0.6 ? 7 : 6;
        } else if (h > 13.5 + Math.sin(x * 0.9 + y * 0.7) * 1.8) {
          c = glint && h > 21 ? 10 : (lit < -0.25 ? 8 : 9);
        } else {
          c = lit > 0.2 ? 4 : (lit < -0.25 ? 2 : 3);
        }
        pt(x, y, 1 + h, c);
        if (h > 2 && (x >= 13 || y >= 13)) {
          for (let z = 1; z < 1 + h; z += 1.0) pt(x, y, z, x >= 13 ? 2 : 3);
        }
      }
    }
    // Soft wispy alpine mist ribbons drifting left-to-right across the ridge
    for (let i = 0; i < 4; i++) {
      const p = ((t / N) + i / 4) % 1;
      const mx = -12 + p * 24;
      const my = -1 + Math.sin(p * Math.PI * 2 + i) * 3.5;
      const mz = 15 + (i % 2) * 5;
      for (let s = -3; s <= 3; s += 0.8) {
        pt(mx + s, my, mz + Math.sin(s * 0.6) * 0.5, Math.abs(s) < 1.5 ? 10 : 11, 2.2);
      }
    }
    flush();
    return canvas;
  };
})();
return alpine_scree_ridge_iso;
},
function(){
const stone_terrace_vineyard_iso = (() => {
  const S = 82;
  const N = 48;
  const OX = 41;
  const OY = 49;
  const PAL = [
    [0, 0, 0],
    [28, 24, 30],      // 1: dark outline
    [146, 120, 88],    // 2: stone wall deep
    [194, 166, 126],   // 3: stone wall mid
    [232, 206, 162],   // 4: sunlit stone bright
    [252, 232, 188],   // 5: moving warm sunlight sheen
    [104, 72, 46],     // 6: soil earth deep
    [142, 100, 62],    // 7: soil earth mid
    [28, 78, 38],      // 8: vine leaf deep
    [54, 134, 54],     // 9: vine leaf mid
    [106, 186, 72],    // 10: vine leaf bright
    [166, 224, 104],   // 11: vine leaf sunlit
    [98, 42, 124],     // 12: tiny grape cluster purple
    [156, 80, 186],    // 13: grape glint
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
    const sunX = -15 + (t / N) * 32;
    // Three stepped sandy-stone vineyard terraces rising uphill!
    const tiers = [
      [-14, -14, -3, 14, 14, 4],
      [-14, -14, 4, 14, 4.5, 11],
      [-14, -14, 11, 14, -4.5, 18]
    ];
    for (let i = 0; i < tiers.length; i++) {
      const [x0, y0, z0, x1, y1, z1] = tiers[i];
      box(x0, y0, z0, x1, y1, z1, 0, 0, 0, (f, x, y, z) => {
        const sun = Math.abs(x + z * 0.25 - sunX) < 3.5;
        if (f === 0) {
          if (y > y1 - 1.5 || x > x1 - 1.5) return sun ? 5 : 4;
          return ((Math.round(x) + Math.round(y)) & 2) === 0 ? 7 : 6;
        }
        const stone = (Math.round(z) === z0 + 3) || ((Math.round(z) === z0 + 6) && (Math.round(f === 1 ? x : y) % 5 === 0));
        if (f === 1) return sun ? 5 : (stone ? 3 : 4);
        return stone ? 2 : 3;
      });
      // Neat parallel rows of leafy green grapevine trellises + purple grape clusters!
      const yMid = i === 0 ? 9.0 : (i === 1 ? 0.0 : -9.0);
      for (let gx = -10; gx <= 10; gx += 4.8) {
        const wave = Math.sin(ph + gx * 0.35 + i * 0.9) * 0.45;
        for (let gy = yMid - 2.8; gy <= yMid + 2.8; gy += 1.4) {
          ellip(gx + wave, gy, z1 + 2.6, 1.8, 1.6, 2.0, (x, y, z, u, v, w) => {
            if (w < -0.15 && Math.sin(gx + gy * 2) > 0.2) return w < -0.4 ? 13 : 12;
            return w > 0.45 ? 11 : (w > 0.0 ? 10 : (u > 0.35 ? 8 : 9));
          });
        }
        // Wooden trellis stake ends
        pt(gx, yMid - 3.0, z1 + 1.0, 6); pt(gx, yMid + 3.0, z1 + 1.0, 6);
      }
    }
    flush();
    return canvas;
  };
})();
return stone_terrace_vineyard_iso;
},
function(){
const aegean_white_chapel_iso = (() => {
  const S = 80;
  const N = 48;
  const OX = 40;
  const OY = 53;
  const SC = 1.12;
  const PAL = [
    [0, 0, 0],
    [24, 28, 46],      // 1: dark outline
    [182, 198, 222],   // 2: plaster wall cool shade
    [224, 234, 246],   // 3: plaster wall mid
    [248, 250, 255],   // 4: plaster bright white
    [255, 255, 255],   // 5: sunlit plaster sheen
    [20, 74, 158],     // 6: dome blue deep
    [36, 128, 222],    // 7: dome blue vivid
    [98, 192, 252],    // 8: dome blue bright
    [186, 234, 255],   // 9: dome specular highlight
    [164, 112, 24],    // 10: gold bell/cross shade
    [244, 200, 62],    // 11: gold bright
    [255, 244, 152],   // 12: gold glint
    [34, 48, 86],      // 13: dark arch doorway recess
    [118, 134, 162],   // 14: stone step shade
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
    const sunX = -15 + (t / N) * 32;
    const swing = Math.sin(ph * 2) * 0.9;
    // White stone terrace base plinth
    box(-14, -12, -3, 14, 12, 0, 4, 3, 14);
    // Main whitewashed chapel nave + right side sanctuary wing
    box(-11, -8, 0, 5, 8, 13, 0, 0, 0, (f, x, y, z) => {
      const sun = Math.abs(x + z * 0.3 - sunX) < 3.5;
      if (f === 0) return 5;
      if (f === 1) {
        // Blue arched chapel entrance door on viewer-left (+y) face
        if (Math.abs(x + 2.5) < 2.8 && z < 8.0 && (z < 5.5 || Math.hypot(x + 2.5, z - 5.5) < 2.8)) {
          if (Math.abs(x + 1.1) < 0.6 && z > 3.2 && z < 4.4) return 11; // gold knob
          return x < -2.5 ? 8 : 7;
        }
        return sun ? 5 : (z > 11.8 ? 5 : (z < 1.2 ? 2 : 4));
      }
      return z > 11.8 ? 4 : (z < 1.5 ? 14 : 2);
    });
    // Entry white steps in front of chapel door
    box(-6.5, 8, 0, 1.5, 10.2, 1.4, 5, 4, 2);
    box(-5.8, 8, 1.4, 0.8, 9.2, 2.4, 5, 3, 2);
    // Side wing chapel cube with blue barrel vault roof
    box(5, -7, 0, 12, 6, 10, 0, 0, 0, (f, x, y, z) => {
      if (f === 0) return 4;
      if (f === 1) return (Math.abs(x - 8.5) < 1.4 && z > 3.5 && z < 7.2) ? 6 : 3;
      return (Math.abs(y + 0.5) < 1.4 && z > 3.5 && z < 7.2) ? 6 : 2;
    });
    for (let x = 5; x <= 12; x += 0.5) {
      for (let a = 0; a <= Math.PI; a += 0.14) {
        const yy = -0.5 + Math.cos(a) * 6.0;
        const zz = 10 + Math.sin(a) * 4.5;
        pt(x, yy, zz, Math.sin(a) > 0.7 ? 8 : (Math.cos(a) < -0.2 ? 6 : 7));
      }
    }
    // Parapet lip ring
    box(-11.5, -8.5, 12.5, 5.5, 8.5, 13.8, 5, 4, 2);
    // White cylindrical drum supporting main cobalt dome
    cylZ(-3, 0, 13.5, 20.0, 6.2, 6.2, (f, x, y, z, nx, ny) => {
      if (f === 0) return 5;
      const ang = Math.atan2(ny, nx);
      const slit = Math.abs(Math.sin(ang * 4)) < 0.22 && z > 15 && z < 18.6;
      if (slit) return 13;
      const lit = ny - nx;
      return lit > 0.3 ? 5 : (lit < -0.35 ? 2 : 3);
    });
    // Vivid cobalt blue rounded hemisphere dome
    ellip(-3, 0, 20.0, 6.8, 6.8, 6.8, (x, y, z, u, v, w) => {
      if (z < 19.8) return 0;
      if (w > 0.65 && v - u > 0.05) return 9;
      const lit = v - u + w * 0.5;
      return lit > 0.55 ? 8 : (lit < -0.25 ? 6 : 7);
    });
    // Small golden finial cross atop main dome
    line3(-3, 0, 26.8, -3, 0, 31.2, 0.55, () => 11);
    line3(-4.8, 0, 29.4, -1.2, 0, 29.4, 0.5, (k) => k < 0.5 ? 12 : 10);
    // Bell-cote arch on left front roof edge with swinging golden bell!
    box(-11.2, 4.2, 13.8, -6.2, 7.2, 23.0, 0, 0, 0, (f, x, y, z) => {
      const cx = -8.7;
      if (z > 20.0 && Math.hypot((x - cx) / 2.5, (z - 20.0) / 3.0) > 1.0) return 0;
      if (f === 1 && Math.abs(x - cx) < 1.35 && z > 15.2 && z < 20.0) return 13;
      return f === 0 ? 5 : (f === 1 ? 4 : 2);
    });
    // Little swinging golden bell inside the arch
    pt(-8.7 + swing * 0.5, 7.4, 18.8, 10, 0.6);
    pt(-8.7 + swing, 7.4, 17.6, 12, 0.7);
    pt(-8.7 + swing - 0.6, 7.4, 16.6, 11, 0.7);
    pt(-8.7 + swing + 0.6, 7.4, 16.6, 10, 0.7);
    pt(-8.7 + swing, 7.4, 16.6, 12, 0.8);
    // Tiny cross atop bell arch
    pt(-8.7, 5.7, 23.8, 11, 0.5); pt(-8.7, 5.7, 24.8, 12, 0.5);
    flush();
    return canvas;
  };
})();
return aegean_white_chapel_iso;
},
function(){
const maya_step_temple_iso = (() => {
  const S = 80;
  const N = 48;
  const OX = 40;
  const OY = 52;
  const SC = 1;
  const PAL = [
    [0, 0, 0],
    [26, 20, 24],      // 1: dark outline
    [82, 70, 58],      // 2: stone deep shade
    [118, 102, 84],    // 3: stone mid gray-brown
    [154, 134, 110],   // 4: stone bright top
    [186, 166, 138],   // 5: sunlit stone ledge
    [32, 24, 28],      // 6: sanctuary dark interior
    [244, 178, 52],    // 7: warm gold torch/lamp mid
    [255, 232, 128],   // 8: warm gold bright peak
    [28, 76, 40],      // 9: jungle leaf deep
    [54, 128, 56],     // 10: jungle leaf mid
    [108, 184, 78],    // 11: jungle leaf bright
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
    const flick = Math.sin(ph * 3) + Math.cos(ph * 5) * 0.5;
    // Six steep stepped pyramid stone tiers rising upward
    for (let i = 0; i < 6; i++) {
      const r = 14 - i * 1.65;
      const z0 = -2 + i * 3.8;
      const z1 = z0 + 3.8;
      box(-r, -r, z0, r, r, z1, 0, 0, 0, (f, x, y, z) => {
        const seam = (Math.round(z) === Math.round(z0 + 1.9));
        if (f === 0) return (x + y < -2) ? 5 : 4;
        if (f === 1) return z > z1 - 0.8 ? 5 : (seam ? 2 : 3);
        return z > z1 - 0.8 ? 3 : 2;
      });
    }
    // Steep stone stairways climbing both viewer-visible faces (+y and +x)
    for (let s = 0; s < 19; s++) {
      const k = s / 18;
      const sz = -1.2 + k * 21.8;
      const d = 14.5 - k * 8.6;
      // Front-left staircase (+y)
      box(-2.8, d - 1.2, sz, 2.8, d + 0.8, sz + 1.3, 5, 4, 2);
      // Flanking balustrades
      box(-3.6, d - 1.2, sz, -2.8, d + 1.0, sz + 2.0, 5, 4, 2);
      box(2.8, d - 1.2, sz, 3.6, d + 1.0, sz + 2.0, 5, 4, 2);
      // Front-right staircase (+x)
      box(d - 1.2, -2.8, sz, d + 0.8, 2.8, sz + 1.3, 4, 3, 2);
      box(d - 1.2, -3.6, sz, d + 1.0, -2.8, sz + 2.0, 4, 3, 2);
      box(d - 1.2, 2.8, sz, d + 1.0, 3.6, sz + 2.0, 4, 3, 2);
    }
    // Summit sanctuary chamber with dark doorway & warm gold flickering lamp
    box(-4.6, -4.6, 20.8, 4.6, 4.6, 28.0, 0, 0, 0, (f, x, y, z) => {
      if (f === 0) return 5;
      if (f === 1 && Math.abs(x) < 1.8 && z < 25.4) {
        const glow = Math.hypot(x, z - 22.8) < (flick > 0.1 ? 1.35 : 0.95);
        return glow ? (flick > 0.35 ? 8 : 7) : 6;
      }
      if (f === 2 && Math.abs(y) < 1.6 && z < 25.0) return 6;
      if (z > 26.8) return f === 1 ? 5 : 4;
      return f === 1 ? 4 : 2;
    });
    // Small roof crest frieze
    box(-5.1, -5.1, 27.6, 5.1, 5.1, 29.0, 5, 4, 2);
    // Swaying jungle foliage tufts draping lower steps
    for (const [lx, ly, lz] of [[-11, 12, 2], [-7, 13.5, 1.5], [12, -9, 2], [9, 11, 5], [-10, 8, 9], [10, 6, 9]]) {
      ellip(lx + sway, ly, lz, 2.2, 2.0, 1.8, (x, y, z, u, v, w) => w > 0.3 ? 11 : (u > 0.3 ? 9 : 10));
    }
    flush();
    return canvas;
  };
})();
return maya_step_temple_iso;
},
function(){
const nordic_red_boathouse_iso = (() => {
  const S = 80;
  const N = 48;
  const OX = 40;
  const OY = 50;
  const SC = 1;
  const PAL = [
    [0, 0, 0],
    [22, 18, 28],      // 1: dark outline
    [114, 24, 28],     // 2: red plank deep
    [164, 38, 38],     // 3: red plank mid
    [206, 62, 54],     // 4: red plank bright
    [232, 236, 244],   // 5: white trim & sash
    [32, 36, 48],      // 6: slate roof deep
    [54, 62, 78],      // 7: slate roof mid
    [88, 98, 118],     // 8: slate roof highlight
    [18, 34, 58],      // 9: boat slip dark interior
    [34, 88, 134],     // 10: narrow water deep
    [66, 136, 184],    // 11: narrow water mid
    [136, 56, 58],     // 12: water red reflection
    [255, 198, 72],    // 13: warm lantern amber
    [255, 244, 174],   // 14: warm lantern core
    [86, 62, 42],      // 15: dock pilings wood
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
    // Narrow fjord water base slab with shimmering red wall reflection
    box(-14, -13, -3, 14, 13, 0, 0, 0, 0, (f, x, y, z) => {
      if (f === 0) {
        if (y > 6.5 && Math.abs(x) < 8 && Math.sin(y * 1.4 + ph * 2) > 0.05) return 12;
        if (Math.abs(Math.sin(x * 0.5 + ph) * 2 + y - 10) < 0.7) return 11;
        return (x + y < -2) ? 11 : 10;
      }
      return f === 1 ? 11 : 10;
    });
    // Wooden pier pilings standing in the fjord water
    for (const [px, py] of [[-9, 9], [-5, 9], [5, 9], [9, 9], [9, -9], [9, -2], [-9, -9]]) {
      box(px - 0.8, py - 0.8, -0.5, px + 0.8, py + 0.8, 3.0, 15, 15, 1);
    }
    // Timber deck apron in front of boathouse
    box(-10, -10, 2.0, 10, 10.5, 3.0, 15, 15, 2);
    // Deep vermilion-red vertical-boarded Nordic boathouse walls
    box(-8.5, -8.5, 3.0, 8.5, 8.0, 14.5, 0, 0, 0, (f, x, y, z) => {
      const plank = (Math.round(f === 1 ? x : y) % 2 === 0);
      const trim = Math.abs(f === 1 ? x : y) > 7.7 || z > 13.7;
      if (f === 1) {
        // Dark boat slip doorway opening at water level!
        if (Math.abs(x) < 4.0 && z < 10.0) return 9;
        if (Math.abs(x) < 4.8 && z < 10.8 && (Math.abs(x) >= 4.0 || z >= 10.0)) return 5;
        return trim ? 5 : (plank ? 4 : 3);
      }
      // Side wall white-framed glazing
      if (f === 2) {
        if ((Math.abs(y + 3.5) < 1.8 || Math.abs(y - 3.5) < 1.8) && z > 6.8 && z < 10.8) {
          if (Math.abs(y + 3.5) > 1.2 && Math.abs(y - 3.5) > 1.2 || z < 7.4 || z > 10.2) return 5;
          return 9;
        }
        return trim ? 5 : (plank ? 3 : 2);
      }
      return 3;
    });
    // Red triangular gable end walls
    for (let z = 14.5; z <= 23.0; z += 0.5) {
      const hw = Math.max(0, 8.5 * (1 - (z - 14.5) / 8.5));
      for (let x = -hw; x <= hw; x += 0.5) {
        const edge = Math.abs(x) > hw - 0.9;
        const win = Math.abs(x) < 1.6 && z > 16.5 && z < 19.6;
        pt(x, 8.0, z, win ? (Math.abs(x) > 1.1 || z < 17.0 || z > 19.1 ? 5 : 9) : (edge ? 5 : (Math.round(x) % 2 === 0 ? 4 : 3)));
      }
    }
    // Dark slate pitched gable roof overhanging both sides
    for (let y = -9.5; y <= 9.5; y += 0.5) {
      for (let s = 0; s <= 1; s += 0.04) {
        const h = 23.8 - s * 10.0;
        const rx = s * 9.8;
        const rib = (Math.round(y * 1.4) % 2 === 0);
        pt(-rx, y, h, rib ? 8 : 7);
        pt(rx, y, h, rib ? 7 : 6);
      }
      pt(0, y, 24.0, 8);
    }
    // Warm glowing lantern hanging above boat slip archway!
    pt(-5.6, 8.8, 11.2, 5);
    pt(-5.6, 8.8, 10.0, glow ? 14 : 13, 1.0);
    pt(-5.6, 9.3, 10.0, 13, 1.0);
    pt(-5.6, 8.8, 9.2, 13, 1.0);
    flush();
    return canvas;
  };
})();
return nordic_red_boathouse_iso;
},
function(){
const half_timber_house_iso = (() => {
  const S = 82;
  const N = 48;
  const OX = 41;
  const OY = 52;
  const SC = 1;
  const PAL = [
    [0, 0, 0],
    [28, 18, 26],      // 1: dark outline
    [206, 182, 146],   // 2: cream plaster shade
    [238, 218, 182],   // 3: cream plaster mid
    [252, 240, 212],   // 4: cream plaster highlight
    [68, 40, 28],      // 5: dark timber beam deep
    [108, 66, 42],     // 6: timber beam mid
    [126, 28, 34],     // 7: red tile roof deep
    [186, 48, 44],     // 8: red tile roof mid
    [234, 88, 68],     // 9: red tile roof bright
    [255, 194, 70],    // 10: warm lamp light mid
    [255, 244, 168],   // 11: warm lamp light bright
    [44, 114, 52],     // 12: flowerbox foliage
    [244, 84, 118],    // 13: flower blossom pink
    [124, 118, 114],   // 14: stone base plinth
    [236, 242, 250],   // 15: chimney white smoke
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
    const u = t / N;
    const pulse = Math.sin(u * Math.PI * 4) > 0;
    // Rising white chimney smoke wisps
    for (let i = 0; i < 4; i++) {
      const p = (u + i / 4) % 1;
      const sx = 4 + Math.sin(p * Math.PI * 2 + i) * 1.5;
      const sy = -4 + p * 2.5;
      const sz = 27.5 + p * 15;
      const r = 1.4 + p * 1.8;
      ellip(sx, sy, sz, r, r * 0.9, r * 0.85, () => 15);
    }
    // Stone base plinth
    box(-11, -9, -2, 11, 9, 2.2, 14, 14, 14);
    // Cream plaster house with dark brown half-timber diagonal beams & warm glowing glazing
    box(-10, -8, 2.2, 10, 8, 14.0, 0, 0, 0, (f, x, y, z) => {
      if (f === 0) return 3;
      if (f === 1) {
        const beam = Math.abs(x) > 9.1 || Math.abs(x) < 0.6 || Math.abs(z - 2.6) < 0.6 || Math.abs(z - 8.2) < 0.6 || Math.abs(z - 13.4) < 0.6 || Math.abs((x - 5) - (z - 8) * 0.85) < 0.55 || Math.abs((x + 5) + (z - 8) * 0.85) < 0.55;
        // Front arched wooden door
        if (Math.abs(x) < 2.2 && z < 7.8) return (x < -1.5 || x > 1.5 || z > 7.2) ? 5 : 6;
        // Warm glowing lattice glazing
        if ((Math.abs(x + 5.5) < 1.8 || Math.abs(x - 5.5) < 1.8) && z > 8.9 && z < 12.2) {
          if (Math.abs(x + 5.5) < 0.35 || Math.abs(x - 5.5) < 0.35 || Math.abs(z - 10.5) < 0.35) return 5;
          return pulse ? 11 : 10;
        }
        return beam ? 6 : 4;
      }
      // Side wall (+x) half timber + glowing opening
      const beam = Math.abs(y) > 7.1 || Math.abs(y) < 0.6 || Math.abs(z - 2.6) < 0.6 || Math.abs(z - 8.2) < 0.6 || Math.abs(z - 13.4) < 0.6 || Math.abs(y - (z - 8) * 0.7) < 0.55;
      if (Math.abs(y) < 2.1 && z > 8.8 && z < 12.2) {
        if (Math.abs(y) < 0.35 || Math.abs(z - 10.5) < 0.35) return 5;
        return pulse ? 10 : 11;
      }
      return beam ? 5 : 2;
    });
    // Pink/green flowerboxes under front glazing
    for (const fx of [-5.5, 5.5]) {
      box(fx - 2.0, 8.0, 7.6, fx + 2.0, 9.4, 8.8, 12, 6, 5);
      pt(fx - 1.0, 8.8, 9.1, 13, 0.5); pt(fx, 9.0, 9.2, 13, 0.5); pt(fx + 1.0, 8.7, 9.1, 13, 0.5);
    }
    // Gable triangular end walls (+x = 10, facing right)
    for (let z = 14.0; z <= 25.0; z += 0.5) {
      const hw = Math.max(0, 8.0 * (1 - (z - 14.0) / 11.0));
      for (let y = -hw; y <= hw; y += 0.5) {
        const edge = Math.abs(y) > hw - 0.8 || Math.abs(y) < 0.5;
        pt(10, y, z, edge ? 5 : 2);
      }
    }
    // Steep vivid red clay-tile gable roof!
    for (let x = -11.4; x <= 11.4; x += 0.5) {
      for (let s = 0; s <= 1; s += 0.04) {
        const z = 25.8 - s * 12.5;
        const ry = s * 9.8;
        const row = (Math.floor(s * 8) + (Math.round(x) & 1)) & 1;
        pt(x, ry, z, s < 0.15 ? 9 : (row ? 9 : 8));
        pt(x, -ry, z, row ? 8 : 7);
      }
      pt(x, 0, 26.0, 9);
    }
    // Cute stone chimney rising out of roof
    box(2.5, -5.5, 20.5, 5.5, -2.5, 27.5, 14, 14, 5);
    flush();
    return canvas;
  };
})();
return half_timber_house_iso;
},
function(){
const blue_dome_mosque_iso = (() => {
  const S = 82;
  const N = 48;
  const OX = 41;
  const OY = 54;
  const SC = 1;
  const PAL = [
    [0, 0, 0],
    [22, 24, 42],      // 1: dark outline
    [164, 152, 130],   // 2: sandstone shade
    [212, 198, 170],   // 3: sandstone mid
    [244, 232, 206],   // 4: sandstone bright
    [22, 86, 146],     // 5: mosaic tile deep blue
    [38, 144, 210],    // 6: mosaic tile cyan-blue
    [98, 202, 244],    // 7: mosaic tile light
    [194, 242, 255],   // 8: tile specular glint
    [172, 122, 28],    // 9: gold shade
    [244, 202, 62],    // 10: gold bright
    [255, 250, 184],   // 11: gold glint sparkle
    [24, 30, 52],      // 12: dark arch recess
    [255, 204, 88],    // 13: lantern twinkle warm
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
    const tw = Math.sin(ph * 3) > 0;
    // Wide sandstone platform base
    box(-14, -12, -2, 14, 12, 1, 4, 3, 2);
    // Main grand mosque tiled body with arched colonnade & twinkling warm lanterns
    box(-9.5, -8.5, 1, 9.5, 8.5, 14.5, 0, 0, 0, (f, x, y, z) => {
      if (f === 0) return 4;
      const u = f === 1 ? x : y;
      // Row of 3 dark recessed arches with glowing lanterns
      for (const ac of [-5.2, 0, 5.2]) {
        const ad = Math.hypot((u - ac) / 1.8, (z - 6.0) / 2.6);
        if (Math.abs(u - ac) < 1.8 && (z < 6.0 || ad < 1.0) && z < 8.8) {
          if (Math.abs(u - ac) < 0.5 && Math.abs(z - 5.4) < 0.6) return tw ? 13 : 12;
          return 12;
        }
      }
      if (z > 12.6) return (Math.round(u) % 2 === 0) ? 7 : 6; // mosaic frieze
      if (z > 10.6) return f === 1 ? 4 : 3;
      return f === 1 ? ((Math.round(u + z) % 3 === 0) ? 4 : 3) : 2;
    });
    // Cylindrical tiled drum beneath onion dome
    cylZ(0, 0, 14.5, 19.0, 6.2, 6.0, (f, x, y, z, nx, ny) => {
      if (f === 0) return 7;
      const tile = (Math.round(z) + Math.round(Math.atan2(ny, nx) * 5)) & 1;
      const lit = ny - nx;
      return lit > 0.25 ? (tile ? 8 : 7) : (lit < -0.35 ? 5 : 6);
    });
    // Iconic bulbous cyan-blue tiled onion dome!
    for (let z = 19.0; z <= 32.0; z += 0.5) {
      const k = (z - 19.0) / 13.0;
      const r = k < 0.25 ? 6.0 + Math.sin(k / 0.25 * Math.PI * 0.5) * 2.2 : 8.2 * Math.pow(1 - (k - 0.25) / 0.75, 0.78);
      if (r < 0.25) continue;
      const n = Math.max(12, Math.ceil(r * 10));
      for (let a = 0; a < n; a++) {
        const ang = (a / n) * Math.PI * 2;
        const nx = Math.cos(ang), ny = Math.sin(ang);
        const lit = ny - nx + k * 0.45;
        const pat = (Math.round(z * 1.4) + Math.round(ang * 4)) & 1;
        pt(nx * r, ny * r, z, lit > 0.75 ? 8 : (lit > 0.15 ? (pat ? 7 : 6) : (lit < -0.45 ? 5 : 6)));
      }
    }
    // Golden crescent finial sparkling atop dome
    line3(0, 0, 32.0, 0, 0, 36.2, 0.5, () => 10);
    pt(-0.9, 0, 35.8, glint ? 11 : 10, 0.8);
    pt(0.9, 0, 35.8, glint ? 11 : 9, 0.8);
    pt(0, 0, 36.8, glint ? 11 : 10, 0.8);
    // Two slender flanking minarets with tiled balconies & blue conical caps
    for (const [mx, my] of [[-12.2, -9.2], [12.2, 9.2]]) {
      cylZ(mx, my, 1, 27, 2.0, 1.5, (f, x, y, z, nx, ny) => {
        if (z > 19.5 && z < 21.0) return 6;
        return ny - nx > 0.2 ? 4 : (ny - nx < -0.35 ? 2 : 3);
      });
      cylZ(mx, my, 19.2, 20.8, 2.7, 2.7, (f, x, y, z, nx, ny) => f === 0 ? 4 : (ny - nx > 0 ? 7 : 5));
      cylZ(mx, my, 27, 33.5, 1.8, 0.25, (f, x, y, z, nx, ny) => ny - nx > 0.2 ? 7 : 5);
      pt(mx, my, 34.4, glint ? 11 : 10, 0.8);
    }
    flush();
    return canvas;
  };
})();
return blue_dome_mosque_iso;
}
]);
