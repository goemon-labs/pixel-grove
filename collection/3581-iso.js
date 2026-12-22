window.pixelBatch("3581-iso",[
function(){
const savannah_safari_lodge_iso = (() => {
  const S = 80;
  const N = 48;
  const OX = 40;
  const OY = 53;
  const SC = 1.15;
  const PAL = [
    [0, 0, 0],
    [26, 20, 24],      // 1: dark outline
    [126, 86, 40],     // 2: thatch deep
    [176, 126, 58],    // 3: thatch mid
    [220, 172, 86],    // 4: thatch bright
    [248, 212, 130],   // 5: thatch sunlit crest
    [76, 48, 30],      // 6: timber log deep
    [120, 78, 46],     // 7: timber deck mid
    [168, 118, 70],    // 8: timber bright
    [226, 212, 186],   // 9: canvas awning bright
    [186, 168, 138],   // 10: canvas awning shade
    [42, 32, 34],      // 11: lodge interior deep shade
    [255, 194, 68],    // 12: hanging lantern amber
    [255, 244, 172],   // 13: lantern bright core
    [82, 112, 50],     // 14: tiny dry savannah tuft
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
    const sway = Math.sin(ph) * 0.8;
    const glow = Math.sin(ph * 2) > -0.15;
    // Small dry savannah ground tufts below stilts
    for (const [gx, gy] of [[-10, 8], [10, 7], [-9, -8], [8, -9], [0, 10]]) {
      pt(gx, gy, -1.5, 14); pt(gx + 0.6, gy, -0.5, 14); pt(gx - 0.5, gy, -0.7, 14);
    }
    // Tall sturdy log stilts lifting the lodge off the ground
    for (const [px, py] of [[-10, -8], [10, -8], [-10, 8], [10, 8], [0, -8], [0, 8]]) {
      cylZ(px, py, -2, 7.5, 1.0, 0.9, (f, x, y, z, nx, ny) => ny - nx > 0 ? 7 : 6);
    }
    // Wide elevated timber terrace deck + wooden rail
    box(-11.5, -9.5, 7.0, 11.5, 10.5, 8.2, 8, 7, 6);
    line3(-11, 10.2, 11.0, 11, 10.2, 11.0, 0.45, () => 8);
    line3(11.2, -9, 11.0, 11.2, 10, 11.0, 0.45, () => 7);
    // Open lodge interior dark cabin core
    box(-7.5, -7.0, 8.2, 7.5, 4.5, 16.5, 6, 11, 11);
    // Corner log pillars supporting sweeping roof overhang
    for (const [px, py] of [[-10, 9], [10, 9], [-10, -8], [10, -8]]) {
      line3(px, py, 8.2, px, py, 16.5, 0.75, () => 7);
    }
    // Gently swaying cream canvas awning flaps under front eaves
    for (let x = -8.5; x <= 8.5; x += 0.6) {
      for (let k = 0; k < 5; k++) {
        pt(x, 9.6 + sway * 1.15 * (k / 5), 16.4 - k * 0.72, k % 2 === 0 ? 9 : 10, 0.3);
      }
    }
    // Hanging warm glowing amber lanterns clearly below terrace eaves
    for (const lx of [-5.5, 5.5]) {
      pt(lx, 10.6, 15.2, 6);
      pt(lx, 10.6, 14.0, glow ? 13 : 12, 1.0);
      pt(lx, 11.0, 13.6, 12, 1.0);
      pt(lx, 10.6, 12.8, glow ? 13 : 12, 1.0);
    }
    // Wide overhanging golden thatched hip roof!
    for (let z = 16.5; z <= 27.5; z += 0.5) {
      const k = (z - 16.5) / 11.0;
      const hx = 13.0 * (1 - k * 0.72);
      const hy = 11.8 * (1 - k * 0.9);
      const band = Math.round(z * 1.2) & 1;
      for (let x = -hx; x <= hx; x += 0.5) {
        pt(x, hy, z, k > 0.72 ? 5 : (band ? 4 : 3));
        pt(x, -hy, z, band ? 3 : 2);
      }
      for (let y = -hy; y <= hy; y += 0.5) {
        pt(hx, y, z, band ? 3 : 2);
        pt(-hx, y, z, k > 0.65 ? 5 : 4);
      }
    }
    line3(-3.6, 0, 27.7, 3.6, 0, 27.7, 0.6, () => 5);
    flush();
    return canvas;
  };
})();
return savannah_safari_lodge_iso;
},
function(){
const angkor_lotus_tower_iso = (() => {
  const S = 80;
  const N = 48;
  const OX = 40;
  const OY = 56;
  const SC = 1.12;
  const PAL = [
    [0, 0, 0],
    [24, 22, 26],      // 1: dark outline
    [82, 74, 64],      // 2: carved stone deep
    [122, 110, 94],    // 3: carved stone mid
    [164, 150, 128],   // 4: carved stone bright
    [214, 200, 166],   // 5: dappled sunbeam glint
    [32, 26, 26],      // 6: shrine dark doorway
    [54, 46, 36],      // 7: giant tree root deep
    [86, 72, 54],      // 8: giant tree root mid
    [124, 104, 78],    // 9: giant tree root bright
    [24, 70, 38],      // 10: jungle foliage deep
    [48, 122, 56],     // 11: jungle foliage mid
    [98, 178, 76],     // 12: jungle foliage bright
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
    const dappleZ = 4 + (t / N) * 28;
    // Wide stepped square sandstone base plinth
    box(-13, -13, -2, 13, 13, 3.0, 4, 3, 2);
    box(-10.5, -10.5, 3.0, 10.5, 10.5, 7.0, 4, 3, 2);
    // Stacked carved ribbed lotus-bud Angkor temple tiers!
    const tiers = [
      [8.2, 7.0, 12.5], [7.2, 12.5, 17.5], [5.8, 17.5, 22.0], [4.5, 22.0, 26.5], [3.0, 26.5, 30.8], [1.5, 30.8, 34.8]
    ];
    for (let i = 0; i < tiers.length; i++) {
      const [hw, z0, z1] = tiers[i];
      box(-hw, -hw, z0, hw, hw, z1, 0, 0, 0, (f, x, y, z) => {
        const dap = Math.abs(z - dappleZ) < 1.8 && (x + y > -1);
        if (f === 0) return dap ? 5 : 4;
        const u = f === 1 ? x : y;
        if (i <= 1 && Math.abs(u) < 2.1 && z < 13.5) return 6; // dark shrine doorway
        const rib = (Math.round(u * 1.4) & 1) || (Math.abs(z - z1) < 0.7);
        if (dap) return 5;
        return f === 1 ? (rib ? 4 : 3) : (rib ? 3 : 2);
      });
    }
    pt(0, 0, 36.2, 4, 0.5); pt(0, 0, 37.2, 5, 0.5);
    // Gnarled giant brown jungle tree roots wrapping tightly down over the masonry!
    const rootPaths = [
      [[-4, 7.5, 21], [-8, 10.5, 12], [-10, 12.5, 0]],
      [[5, 7.2, 18], [9, 10.2, 9], [11, 12.0, 0]],
      [[7.5, -3, 19], [10.5, -5, 10], [12.5, -6, 0]]
    ];
    for (const [p0, p1, p2] of rootPaths) {
      for (let k = 0; k <= 24; k++) {
        const s = k / 24, u = 1 - s;
        const rx = u * u * p0[0] + 2 * u * s * p1[0] + s * s * p2[0];
        const ry = u * u * p0[1] + 2 * u * s * p1[1] + s * s * p2[1];
        const rz = u * u * p0[2] + 2 * u * s * p1[2] + s * s * p2[2];
        pt(rx, ry, rz, s < 0.4 ? 9 : 8, 0.4);
        pt(rx + 0.6, ry, rz - 0.3, 7, 0.3);
      }
    }
    // Swaying green jungle foliage clusters perched on root shoulders
    for (const [lx, ly, lz] of [[-6 + sway, 8, 22], [7 + sway, 8, 19], [9 + sway, -5, 20]]) {
      ellip(lx, ly, lz, 3.0, 2.5, 2.2, (x, y, z, u, v, w) => w > 0.3 ? 12 : (u > 0.3 ? 10 : 11));
    }
    flush();
    return canvas;
  };
})();
return angkor_lotus_tower_iso;
},
function(){
const camp_cook_pavilion_iso = (() => {
  const S = 80;
  const N = 48;
  const OX = 40;
  const OY = 51;
  const SC = 1.14;
  const PAL = [
    [0, 0, 0],
    [22, 22, 28],      // 1: dark outline
    [22, 68, 44],      // 2: green tin roof deep
    [40, 114, 66],     // 3: green tin roof mid
    [82, 162, 92],     // 4: green tin roof bright
    [136, 204, 130],   // 5: roof ridge highlight
    [86, 54, 34],      // 6: timber log deep
    [136, 88, 52],     // 7: timber log mid
    [182, 128, 78],    // 8: timber highlight
    [96, 94, 92],      // 9: stone hearth deep
    [142, 140, 136],   // 10: stone hearth mid
    [184, 182, 174],   // 11: stone hearth top
    [194, 214, 232],   // 12: metal sink / water
    [244, 248, 255],   // 13: soft white smoke puff
    [255, 198, 66],    // 14: hanging lantern warm glow
    [232, 92, 38],     // 15: ember orange inside hearth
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
    const lSwing = Math.sin(ph) * 0.8;
    // Subtle thin white smoke wisps rising from stone stove hearth
    for (let i = 0; i < 4; i++) {
      const p = (u + i / 4) % 1;
      const sx = -4.5 + Math.sin(p * Math.PI * 2 + i) * 1.4;
      const sy = -1.5;
      const sz = 11.5 + p * 18;
      const r = 1.2 + p * 1.8;
      ellip(sx, sy, sz, r, r * 0.9, r * 0.8, () => 13);
    }
    // Flat gravel/stone pavilion slab
    box(-13, -10, -2, 13, 10, 0.5, 11, 10, 9);
    // Built-in gray stone cooking hearths (with glowing orange ember fire!)
    box(-9.0, -4.5, 0.5, 0.5, 1.5, 6.2, 0, 0, 0, (f, x, y, z) => {
      if (f === 0) return (Math.hypot(x + 4.5, y + 1.5) < 1.8) ? 15 : 11;
      if (f === 1 && Math.abs(x + 4.5) < 1.8 && z > 2.0 && z < 4.8) return 15;
      return f === 1 ? 10 : 9;
    });
    // Adjacent metal camp wash sink basin with pale water
    box(2.5, -4.5, 0.5, 9.0, 1.5, 5.8, 0, 0, 0, (f, x, y, z) => {
      if (f === 0) return (Math.abs(x - 5.7) < 2.3 && Math.abs(y + 1.5) < 1.8) ? 12 : 11;
      return f === 1 ? 10 : 9;
    });
    // Four sturdy timber corner log posts supporting the roof
    for (const [px, py] of [[-11, -8], [11, -8], [-11, 8], [11, 8]]) {
      cylZ(px, py, 0.5, 14.5, 1.0, 0.95, (f, x, y, z, nx, ny) => ny - nx > 0 ? 8 : 6);
    }
    // Swaying warm hanging lantern beneath front eaves
    line3(0, 8.2, 14.5, lSwing, 8.2, 11.8, 0.3, () => 6);
    pt(lSwing, 8.2, 11.2, 14, 1.0);
    pt(lSwing + 0.5, 8.2, 11.2, 14, 0.9);
    // Wide vivid forest-green corrugated tin gable roof!
    for (let x = -13.0; x <= 13.0; x += 0.5) {
      for (let s = 0; s <= 1; s += 0.04) {
        const ry = s * 10.2;
        const z = 23.2 - s * 9.5;
        const rib = (Math.round(x * 1.6) & 1);
        pt(x, ry, z, s < 0.15 ? 5 : (rib ? 4 : 3));
        pt(x, -ry, z, rib ? 3 : 2);
      }
      pt(x, 0, 23.4, 5);
    }
    flush();
    return canvas;
  };
})();
return camp_cook_pavilion_iso;
},
function(){
const ropeway_summit_station_iso = (() => {
  const S = 80;
  const N = 48;
  const OX = 40;
  const OY = 51;
  const SC = 1.15;
  const PAL = [
    [0, 0, 0],
    [22, 22, 34],      // 1: dark outline
    [98, 96, 94],      // 2: stone wall deep
    [138, 136, 132],   // 3: stone wall mid
    [176, 174, 168],   // 4: stone highlight
    [54, 62, 76],      // 5: roof metal deep
    [88, 100, 118],    // 6: roof metal mid
    [132, 146, 166],   // 7: roof highlight
    [56, 126, 184],    // 8: glass observation deep
    [118, 200, 240],   // 9: glass bright cyan
    [234, 250, 255],   // 10: glass sliding sheen
    [146, 26, 30],     // 11: pulley wheel red deep
    [216, 46, 46],     // 12: pulley wheel vivid red
    [252, 114, 96],    // 13: pulley red highlight
    [34, 34, 42],      // 14: cable bay dark interior
    [226, 232, 242],   // 15: steel rim hub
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
    const sheen = -10 + (t / N) * 20;
    // Lower stacked-stone mountain station foundation floor
    box(-13, -9.5, -2, 13, 9.5, 9.5, 0, 0, 0, (f, x, y, z) => {
      if (f === 0) return 4;
      if (f === 2 && Math.abs(y) < 5.2 && z > 0.5 && z < 8.0) return 14; // cable entry bay!
      const seam = (Math.round(z) % 3 === 0) && (Math.round(f === 1 ? x : y) % 4 === 0);
      return f === 1 ? (seam ? 2 : 3) : 2;
    });
    // Upper panoramic glass observation hall with sliding white sheen
    box(-12.5, -9.0, 9.5, 12.5, 9.0, 19.5, 0, 0, 0, (f, x, y, z) => {
      if (f === 0) return 7;
      const u = f === 1 ? x : y;
      const frame = Math.abs(u) > 11.4 || z < 11.2 || z > 18.2 || (Math.abs(u) % 6 < 0.55);
      if (frame) return f === 1 ? 6 : 5;
      const sh = Math.abs(u + (z - 14) * 0.5 - sheen) < 1.6;
      return sh ? 10 : (f === 1 ? 9 : 8);
    });
    // Flat industrial steel roof cap
    box(-13.6, -10.2, 19.5, 13.6, 10.2, 21.8, 7, 6, 5);
    // Iconic LARGE vivid-red spinning ropeway pulley wheel mounted on viewer-left (+y) face!
    for (let a = 0; a < 48; a++) {
      const ang = (a / 48) * Math.PI * 2;
      for (let r = 4.6; r <= 6.2; r += 0.6) {
        pt(8.2 + Math.cos(ang) * r, 10.4, 9.5 + Math.sin(ang) * r, r > 5.5 ? 13 : 12, 0.8);
        pt(8.2 + Math.cos(ang) * r, 11.0, 9.5 + Math.sin(ang) * r, 11, 0.7);
      }
    }
    // Rotating spokes + silver steel hub
    for (let s = 0; s < 5; s++) {
      const ang = ph + (s / 5) * Math.PI * 2;
      line3(8.2, 10.7, 9.5, 8.2 + Math.cos(ang) * 5.0, 10.7, 9.5 + Math.sin(ang) * 5.0, 0.55, () => 12);
    }
    ellip(8.2, 10.8, 9.5, 1.5, 1.0, 1.5, () => 15);
    flush();
    return canvas;
  };
})();
return ropeway_summit_station_iso;
},
function(){
const colorful_hillside_casa_iso = (() => {
  const S = 80;
  const N = 48;
  const OX = 40;
  const OY = 52;
  const SC = 1.12;
  const PAL = [
    [0, 0, 0],
    [26, 20, 28],      // 1: dark outline
    [206, 152, 26],    // 2: yellow house shade
    [248, 206, 52],    // 3: yellow house vivid
    [255, 238, 128],   // 4: yellow highlight
    [32, 118, 186],    // 5: cyan house shade
    [68, 178, 236],    // 6: cyan house vivid
    [152, 224, 252],   // 7: cyan highlight
    [172, 46, 36],     // 8: vermilion house shade
    [232, 78, 56],     // 9: vermilion house vivid
    [252, 146, 118],   // 10: vermilion highlight
    [216, 222, 234],   // 11: white stair/trim shade
    [250, 252, 255],   // 12: crisp white steps
    [34, 40, 58],      // 13: dark doorway/pane
    [244, 58, 72],     // 14: red laundry banner flag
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
    const flap = Math.sin(ph * 3) * 0.9;
    // Hillside base step plinth
    box(-13, -11, -2, 13, 11, 0.5, 12, 11, 13);
    // Lower-left vivid YELLOW house
    box(-12.5, -2.5, 0.5, -1.5, 9.5, 13.0, 0, 0, 0, (f, x, y, z) => {
      const sun = Math.abs(x + z * 0.25 - sunX) < 3.0;
      if (f === 0) return sun ? 4 : 4;
      if (f === 1 && Math.abs(x + 7.0) < 2.0 && z > 5.0 && z < 9.5) return 13;
      if (f === 1 && Math.abs(x + 4.0) < 1.6 && z < 5.2) return 13;
      return f === 1 ? (sun ? 4 : 3) : 2;
    });
    // Upper-back vivid SKY-CYAN house
    box(-10.5, -10.5, 0.5, 2.5, -1.5, 23.0, 0, 0, 0, (f, x, y, z) => {
      const sun = Math.abs(x + z * 0.25 - sunX) < 3.0;
      if (f === 0) return 7;
      if (f === 1 && Math.abs(x + 4.0) < 2.0 && z > 15.0 && z < 19.5) return 13;
      return f === 1 ? (sun ? 7 : 6) : 5;
    });
    // Right vivid VERMILION-RED house
    box(1.5, -7.5, 0.5, 12.5, 6.5, 18.0, 0, 0, 0, (f, x, y, z) => {
      const sun = Math.abs(x + z * 0.25 - sunX) < 3.0;
      if (f === 0) return 10;
      if (f === 1 && Math.abs(x - 7.0) < 2.0 && z > 9.5 && z < 14.0) return 13;
      if (f === 2 && Math.abs(y) < 1.8 && z > 3.5 && z < 8.5) return 13;
      return f === 1 ? (sun ? 10 : 9) : 8;
    });
    // Crisp white exterior diagonal staircase linking lower-left to upper terrace!
    for (let s = 0; s < 10; s++) {
      box(-1.6, 8.8 - s * 1.1, 0.5 + s * 1.4, 2.4, 10.6 - s * 1.1, 1.9 + s * 1.4, 12, 12, 11);
    }
    // Red fluttering laundry flag hanging off upper cyan house opening!
    for (let k = 0; k < 5; k++) {
      const fx = -5.5 + k * 0.7;
      const fy = -1.2 + Math.sin(ph * 3 + k * 0.9) * 0.4 + flap * 0.1 * k;
      for (let dz = -1.5; dz <= 1.2; dz += 0.6) pt(fx, fy, 15.5 + dz, 14, 0.6);
    }
    flush();
    return canvas;
  };
})();
return colorful_hillside_casa_iso;
},
function(){
const overland_4x4_iso = (() => {
  const S = 80;
  const N = 48;
  const OX = 39;
  const OY = 49;
  const SC = 1.16;
  const PAL = [
    [0, 0, 0],
    [24, 20, 28],      // 1: dark outline
    [136, 108, 72],    // 2: sand body deep
    [188, 152, 102],   // 3: sand body mid
    [226, 194, 138],   // 4: sand body bright
    [248, 226, 178],   // 5: sand body highlight
    [32, 78, 46],      // 6: green roof tent deep
    [54, 128, 68],     // 7: green roof tent mid
    [104, 182, 92],    // 8: green roof tent bright
    [26, 28, 36],      // 9: thick offroad tire rubber
    [58, 64, 78],      // 10: tire tread highlight
    [156, 168, 188],   // 11: metal rim hub / rack
    [56, 108, 152],    // 12: glass dark blue
    [138, 208, 240],   // 13: glass bright sheen
    [255, 228, 118],   // 14: headlight warm
    [222, 62, 54],     // 15: taillight red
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
  function wheelY(cx, cy, cz, r, w, fn) {
    const hw = w * 0.5;
    for (let dy = -hw; dy <= hw; dy += 0.5) {
      const isCap = dy >= hw - 0.55 || dy <= -hw + 0.55;
      const rr = r;
      for (let dz = -Math.ceil(rr); dz <= Math.ceil(rr); dz += 0.5) {
        for (let dx = -Math.ceil(rr); dx <= Math.ceil(rr); dx += 0.5) {
          const d = Math.hypot(dx, dz);
          if (d > rr) continue;
          if (!isCap && d < rr - 0.85) continue;
          const ang = Math.atan2(dz, dx);
          const c = fn(dx, dz, dy, d / rr, ang, dy >= hw - 0.55 ? 1 : 0);
          if (c) pt(cx + dx, cy + dy, cz + dz, c);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    reset();
    const b = Math.round(Math.sin(ph * 4) * 0.8);
    const flap = Math.sin(ph * 2) * 0.8;
    // Far & near thick rotating off-road block tires
    for (const wx of [-8.5, 8.2]) {
      for (const wy of [-7.5, 7.5]) {
        wheelY(wx, wy, 4.5, 4.6, 3.0, (dx, dz, dy, dn, ang, isCap) => {
          if (!isCap) return Math.sin(ang * 8 - ph * 3) > 0.25 ? 10 : 9;
          if (dn > 0.6) return Math.sin(ang * 8 - ph * 3) > 0.25 ? 10 : 9;
          if (dn > 0.25) return Math.sin(ang * 5 - ph * 3) > 0.2 ? 11 : 10;
          return 9;
        });
      }
    }
    // Lower sand-beige boxy 4x4 chassis & long engine hood
    box(-13.5, -7.2, 5.2 + b, 13.5, 7.2, 11.2 + b, 0, 0, 0, (f, x, y, z) => {
      if (f === 0) return x > 4.5 ? 5 : 4;
      if (f === 1) {
        if (Math.abs(x - 1.5) < 0.45 && z > 6.0 + b) return 2; // door seam
        return z > 10.0 + b ? 4 : (z < 6.4 + b ? 2 : 3);
      }
      // Front nose grille (+x=13.5) with headlights!
      if (Math.abs(y) > 3.6 && Math.abs(y) < 6.0 && z > 7.6 + b && z < 9.8 + b) return 14;
      if (Math.abs(y) < 3.2 && z > 6.8 + b && z < 9.4 + b) return (Math.round(z) & 1) ? 9 : 10;
      return 2;
    });
    // Heavy black front bullbar bumper & rear bumper
    box(13.2, -7.5, 4.5 + b, 15.2, 7.5, 6.8 + b, 10, 9, 9);
    box(-14.6, -7.4, 4.5 + b, -13.2, 7.4, 6.6 + b, 10, 9, 9);
    // Red taillight dot
    box(-13.6, 5.0, 7.8 + b, -13.2, 6.8, 9.6 + b, 15, 15, 15);
    // Upper boxy cabin with blue windshield & side glazing
    box(-13.2, -6.8, 11.2 + b, 4.8, 6.8, 17.5 + b, 0, 0, 0, (f, x, y, z) => {
      if (f === 0) return 5;
      if (f === 1) {
        if (z > 12.2 + b && z < 16.2 + b && ((x > -10.8 && x < -4.2) || (x > -2.4 && x < 3.2))) {
          return ((Math.round(x + z) % 5) === 0) ? 13 : 12;
        }
        return z > 16.4 + b ? 5 : 4;
      }
      // Windshield (+x=4.8)
      if (z > 12.2 + b && z < 16.3 + b && Math.abs(y) < 5.6) return ((Math.round(y + z) % 5) === 0) ? 13 : 12;
      return 3;
    });
    // Rear-mounted spare tire + ladder
    wheelY(-14.8, 0, 10.6 + b, 3.8, 2.2, (dx, dz, dy, dn) => dn > 0.45 ? 9 : 10);
    // Steel roof rack & open pop-up green overland tent!
    box(-12.6, -6.4, 17.5 + b, 3.8, 6.4, 18.4 + b, 11, 11, 10);
    for (let x = -12.0; x <= 3.2; x += 0.5) {
      const k = (x + 12.0) / 15.2;
      const topZ = 26.8 - k * 8.2;
      for (let y = -6.0; y <= 6.0; y += 0.5) {
        pt(x, y, topZ + b, k < 0.2 ? 8 : (y < 0 ? 6 : 7));
      }
      for (let z = 18.4; z <= topZ; z += 0.5) {
        const isFlap = x > -8.5 && x < -2.5 && z < 23.0;
        pt(x, 6.0, z + b, isFlap ? (Math.abs(x + 5.5 - flap) < 0.6 ? 6 : 8) : (z > topZ - 1.5 ? 8 : 7));
      }
    }
    // Tent back triangle end (-x)
    for (let y = -6.0; y <= 6.0; y += 0.5) {
      for (let z = 18.4; z <= 26.8; z += 0.5) pt(-12.0, y, z + b, 6);
    }
    flush();
    return canvas;
  };
})();
return overland_4x4_iso;
},
function(){
const safari_jeep_iso = (() => {
  const S = 78;
  const N = 48;
  const OX = 38;
  const OY = 50;
  const SC = 1.28;
  const PAL = [
    [0, 0, 0],
    [24, 20, 26],      // 1: dark outline
    [122, 108, 66],    // 2: khaki body deep
    [170, 152, 96],    // 3: khaki body mid
    [212, 194, 132],   // 4: khaki body bright
    [238, 224, 168],   // 5: khaki highlight
    [32, 30, 36],      // 6: zebra stripe / rollbar dark
    [238, 240, 246],   // 7: zebra white stripe / rim
    [56, 62, 76],      // 8: tire tread highlight
    [122, 198, 238],   // 9: windshield glass
    [255, 224, 102],   // 10: large round headlight amber
    [255, 250, 196],   // 11: headlight core bright
    [122, 78, 44],     // 12: safari tan leather seats
    [224, 58, 52],     // 13: taillight red
    [164, 174, 194],   // 14: antenna steel wire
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
  function wheelY(cx, cy, cz, r, w, fn) {
    const hw = w * 0.5;
    for (let dy = -hw; dy <= hw; dy += 0.5) {
      const isCap = dy >= hw - 0.55 || dy <= -hw + 0.55;
      const rr = r;
      for (let dz = -Math.ceil(rr); dz <= Math.ceil(rr); dz += 0.5) {
        for (let dx = -Math.ceil(rr); dx <= Math.ceil(rr); dx += 0.5) {
          const d = Math.hypot(dx, dz);
          if (d > rr) continue;
          if (!isCap && d < rr - 0.85) continue;
          const ang = Math.atan2(dz, dx);
          const c = fn(dx, dz, dy, d / rr, ang, dy >= hw - 0.55 ? 1 : 0);
          if (c) pt(cx + dx, cy + dy, cz + dz, c);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    reset();
    const b = Math.round(Math.sin(ph * 4) * 0.75);
    const flex = Math.sin(ph * 2) * 1.9;
    // Four thick spinning off-road tires
    for (const wx of [-8.2, 8.2]) {
      for (const wy of [-7.4, 7.4]) {
        wheelY(wx, wy, 4.4, 4.5, 2.8, (dx, dz, dy, dn, ang, isCap) => {
          if (!isCap || dn > 0.58) return Math.sin(ang * 8 - ph * 3) > 0.2 ? 8 : 6;
          return dn > 0.24 ? 7 : 6;
        });
      }
    }
    // Khaki open-top jeep body with signature ZEBRA STRIPE band!
    box(-12.8, -6.8, 5.2 + b, 13.0, 6.8, 10.6 + b, 0, 0, 0, (f, x, y, z) => {
      if (f === 0) {
        if (x > -10 && x < 2.5 && Math.abs(y) < 5.6) return 12; // open leather interior
        return 5;
      }
      if (f === 1) {
        if (z > 6.8 + b && z < 9.2 + b) {
          return (Math.sin(x * 1.3 + z * 0.7) > 0) ? 7 : 6; // zebra stripe!
        }
        return z > 9.6 + b ? 4 : 3;
      }
      // Front face (+x=13) with big round amber spotlights!
      if (Math.abs(y) > 2.6 && Math.abs(y) < 5.6 && z > 7.4 + b && z < 10.2 + b) {
        return Math.hypot(Math.abs(y) - 4.1, z - 8.8 - b) < 1.0 ? 11 : 10;
      }
      if (Math.abs(y) < 2.4 && z > 6.8 + b && z < 9.6 + b) return (Math.round(y) & 1) ? 6 : 3;
      return 2;
    });
    // Tan leather seats peeking up
    box(-9.2, -4.8, 10.4 + b, -6.5, 4.8, 14.0 + b, 12, 12, 2);
    box(-2.0, -4.8, 10.4 + b, 0.8, 4.8, 14.0 + b, 12, 12, 2);
    // Slanted windshield frame & cyan glass
    line3(3.2, -6.5, 10.6 + b, 1.8, -6.5, 17.5 + b, 0.65, () => 6);
    line3(3.2, 6.5, 10.6 + b, 1.8, 6.5, 17.5 + b, 0.65, () => 6);
    quad3(2.8, -5.8, 11.2 + b, 2.8, 5.8, 11.2 + b, 2.0, 5.8, 16.8 + b, 2.0, -5.8, 16.8 + b, () => 9);
    // Exposed black steel safari rollbar cage
    for (const ry of [-6.4, 6.4]) {
      line3(-11.8, ry, 10.6 + b, -11.8, ry, 18.2 + b, 0.65, () => 6);
      line3(-11.8, ry, 18.2 + b, 1.8, ry, 18.0 + b, 0.65, () => 6);
    }
    line3(-11.8, -6.4, 18.2 + b, -11.8, 6.4, 18.2 + b, 0.65, () => 6);
    line3(1.8, -6.4, 18.0 + b, 1.8, 6.4, 18.0 + b, 0.65, () => 6);
    // Taillight + flexing tall steel radio whip antenna at rear!
    box(-13.1, 4.5, 7.6 + b, -12.7, 6.2, 9.2 + b, 13, 13, 13);
    for (let j = 0; j < 18; j++) {
      const k = j / 17;
      pt(-12.5 - k * k * flex, 5.6, 10.6 + b + k * 14.5, 14, 0.5);
    }
    flush();
    return canvas;
  };
})();
return safari_jeep_iso;
},
function(){
const travel_trailer_iso = (() => {
  const S = 78;
  const N = 48;
  const OX = 38;
  const OY = 51;
  const SC = 1.44;
  const PAL = [
    [0, 0, 0],
    [24, 24, 36],      // 1: dark outline
    [138, 148, 168],   // 2: silver aluminum deep
    [188, 198, 214],   // 3: silver aluminum mid
    [226, 234, 244],   // 4: silver aluminum bright
    [255, 255, 255],   // 5: pure sheen white
    [186, 40, 42],     // 6: awning red deep
    [238, 70, 62],     // 7: awning red bright
    [54, 118, 174],    // 8: porthole glass deep
    [142, 214, 246],   // 9: porthole glass bright
    [34, 36, 48],      // 10: tire black
    [76, 82, 98],      // 11: tire hub / tread
    [244, 196, 62],    // 12: front marker amber
    [226, 54, 54],     // 13: rear marker red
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
  function wheelY(cx, cy, cz, r, w, fn) {
    const hw = w * 0.5;
    for (let dy = -hw; dy <= hw; dy += 0.5) {
      const isCap = dy >= hw - 0.55 || dy <= -hw + 0.55;
      const rr = r;
      for (let dz = -Math.ceil(rr); dz <= Math.ceil(rr); dz += 0.5) {
        for (let dx = -Math.ceil(rr); dx <= Math.ceil(rr); dx += 0.5) {
          const d = Math.hypot(dx, dz);
          if (d > rr) continue;
          if (!isCap && d < rr - 0.85) continue;
          const ang = Math.atan2(dz, dx);
          const c = fn(dx, dz, dy, d / rr, ang, dy >= hw - 0.55 ? 1 : 0);
          if (c) pt(cx + dx, cy + dy, cz + dz, c);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    reset();
    const bob = Math.round(Math.sin(ph * 2) * 0.9);
    const sheenX = -15 + (t / N) * 32;
    // Steel tow hitch tongue extending to the right-front (+x)
    line3(12.2, -2.5, 5.0 + bob, 16.5, 0, 5.0 + bob, 0.7, () => 11);
    line3(12.2, 2.5, 5.0 + bob, 16.5, 0, 5.0 + bob, 0.7, () => 11);
    pt(16.8, 0, 5.6 + bob, 12, 0.7);
    // Center twin trailer wheels
    for (const wy of [-7.5, 7.5]) {
      wheelY(0, wy, 4.2, 4.1, 2.5, (dx, dz, dy, dn, ang, isCap) => {
        if (!isCap || dn > 0.56) return Math.sin(ang * 6 - ph * 3) > 0.25 ? 11 : 10;
        return dn > 0.2 ? 4 : 10;
      });
    }
    // Streamlined rounded silver aluminum Airstream camper shell!
    for (let x = -13.0; x <= 13.0; x += 0.5) {
      const u = x / 13.0;
      const hw = 7.4 * Math.sqrt(Math.max(0.18, 1 - u * u * 0.85));
      const topZ = 6.0 + 13.5 * Math.sqrt(Math.max(0.15, 1 - u * u * 0.78));
      const sh = Math.abs(x - sheenX) < 2.2;
      for (let y = -hw; y <= hw; y += 0.5) {
        const ny = y / hw;
        const zRoof = 6.0 + (topZ - 6.0) * Math.sqrt(Math.max(0, 1 - ny * ny * 0.45));
        pt(x, y, zRoof + bob, sh ? 5 : (ny > 0.2 ? 4 : 3));
      }
      // Broadside (+y=hw) with round blue portholes & amber/red marker lights!
      for (let z = 5.4; z <= topZ - 1.5; z += 0.5) {
        const port = Math.hypot(x + 6.2, z - 12.2) < 2.3 || Math.hypot(x - 6.2, z - 12.2) < 2.3;
        const door = Math.abs(x) < 2.2 && z < 14.5 && z > 6.2;
        if (port) pt(x, hw, z + bob, Math.hypot(x + 6.4, z - 12.6) < 1.2 ? 9 : 8);
        else if (door) pt(x, hw, z + bob, (Math.abs(x) > 1.7 || z > 13.9) ? 2 : 3);
        else pt(x, hw, z + bob, sh ? 5 : (z > topZ - 4 ? 4 : 3));
      }
    }
    // Rounded front silver nose face (+x)
    ellip(10.8, 0, 11.2 + bob, 3.0, 5.4, 5.6, (x, y, z, u, v, w) => u > 0 ? (Math.abs(x - sheenX) < 2.2 ? 5 : 2) : 0);
    // Red-and-white striped sun awning projecting cleanly outside curved silver roof!
    for (let x = -7.8; x <= 7.8; x += 0.38) {
      for (let k = 0; k <= 10; k++) {
        const s = k / 10;
        const stripe = Math.floor((x + 7.8) / 2.2) & 1;
        pt(x, 7.3 + s * 4.8, 16.9 + bob - s * 2.5, stripe ? 5 : (k > 7 ? 6 : 7), 0.9);
      }
    }
    // Amber front marker & red rear marker lights
    pt(12.8, 3.8, 8.6 + bob, 12, 0.7);
    pt(-12.6, 4.6, 8.8 + bob, 13, 0.7);
    flush();
    return canvas;
  };
})();
return travel_trailer_iso;
},
function(){
const amphibious_tour_bus_iso = (() => {
  const S = 78;
  const N = 48;
  const OX = 39;
  const OY = 49;
  const SC = 1.32;
  const PAL = [
    [0, 0, 0],
    [22, 22, 34],      // 1: dark outline
    [20, 74, 152],     // 2: boat hull blue deep
    [38, 128, 218],    // 3: boat hull blue bright
    [104, 192, 248],   // 4: hull stripe cyan
    [208, 148, 24],    // 5: yellow upper deep
    [248, 206, 52],    // 6: yellow upper vivid
    [255, 240, 142],   // 7: yellow highlight
    [52, 120, 182],    // 8: glass pane deep
    [146, 220, 250],   // 9: glass pane bright
    [28, 30, 38],      // 10: black tire
    [76, 82, 98],      // 11: tire tread / hub
    [194, 204, 220],   // 12: metal propeller / hub
    [255, 246, 174],   // 13: headlight glow
    [224, 62, 54],     // 14: taillight red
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
  function wheelY(cx, cy, cz, r, w, fn) {
    const hw = w * 0.5;
    for (let dy = -hw; dy <= hw; dy += 0.5) {
      const isCap = dy >= hw - 0.55 || dy <= -hw + 0.55;
      const rr = r;
      for (let dz = -Math.ceil(rr); dz <= Math.ceil(rr); dz += 0.5) {
        for (let dx = -Math.ceil(rr); dx <= Math.ceil(rr); dx += 0.5) {
          const d = Math.hypot(dx, dz);
          if (d > rr) continue;
          if (!isCap && d < rr - 0.85) continue;
          const ang = Math.atan2(dz, dx);
          const c = fn(dx, dz, dy, d / rr, ang, dy >= hw - 0.55 ? 1 : 0);
          if (c) pt(cx + dx, cy + dy, cz + dz, c);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    reset();
    const b = Math.round(Math.sin(ph * 4) * 0.8);
    // Rear spinning silver boat screw propeller!
    line3(-15.5, 0, 7.5 + b, -12.8, 0, 7.5 + b, 0.7, () => 12);
    for (let s = 0; s < 3; s++) {
      const ang = ph * 6 + (s / 3) * Math.PI * 2;
      line3(-15.6, 0, 7.5 + b, -15.6, Math.cos(ang) * 3.0, 7.5 + b + Math.sin(ang) * 3.0, 0.65, () => 12);
    }
    // Four big black rotating amphibious tires
    for (const wx of [-8.0, 7.8]) {
      for (const wy of [-7.2, 7.2]) {
        wheelY(wx, wy, 4.2, 4.3, 2.7, (dx, dz, dy, dn, ang, isCap) => {
          if (!isCap || dn > 0.56) return Math.sin(ang * 6 - ph * 4) > 0.2 ? 11 : 10;
          return dn > 0.22 ? 12 : 10;
        });
      }
    }
    // Lower boat-hull vivid BLUE tapered amphibious body
    for (let x = -13.5; x <= 14.5; x += 0.5) {
      const bow = x > 9.5 ? Math.pow((x - 9.5) / 5.0, 1.3) : 0;
      const hw = 7.0 * (1 - bow * 0.55);
      const zBot = 4.6 + bow * 3.6;
      box(x, -hw, zBot + b, x + 0.5, hw, 10.6 + b, 0, 0, 0, (f, bx, by, bz) => {
        if (f === 0) return 3;
        if (f === 1) return bz > 9.5 + b ? 4 : (bz < zBot + b + 1.2 ? 2 : 3);
        if (x > 13.5 && Math.abs(by) > 1.8 && bz > 8.6 + b) return 13; // headlight
        return 2;
      });
    }
    // Red rear taillight
    box(-13.8, 4.6, 8.0 + b, -13.2, 6.4, 9.6 + b, 14, 14, 14);
    // Upper vivid YELLOW tour cabin with panoramic cyan side glazing
    box(-12.8, -6.5, 10.6 + b, 9.5, 6.5, 17.5 + b, 0, 0, 0, (f, x, y, z) => {
      if (f === 0) return 7;
      if (f === 1) {
        if (z > 12.2 + b && z < 16.2 + b && Math.abs(x) < 11.2 && (Math.round(x + 12) % 5 !== 0)) {
          return ((Math.round(x + z) % 5) === 0) ? 9 : 8;
        }
        return z > 16.2 + b ? 7 : 6;
      }
      // Front slanted bus cab pane (+x=9.5)
      if (z > 12.2 + b && z < 16.2 + b && Math.abs(y) < 5.5) return ((Math.round(y + z) % 5) === 0) ? 9 : 8;
      return 5;
    });
    flush();
    return canvas;
  };
})();
return amphibious_tour_bus_iso;
},
function(){
const catamaran_yacht_iso = (() => {
  const S = 80;
  const N = 48;
  const OX = 40;
  const OY = 57;
  const SC = 1.24;
  const PAL = [
    [0, 0, 0],
    [22, 26, 44],      // 1: dark outline
    [168, 182, 204],   // 2: white hull shade
    [226, 234, 246],   // 3: white hull mid
    [255, 255, 255],   // 4: pure sail/hull white
    [24, 88, 168],     // 5: blue trampoline net deep
    [62, 148, 224],    // 6: blue trampoline net bright
    [214, 96, 28],     // 7: orange sail stripe deep
    [248, 146, 46],    // 8: orange sail stripe vivid
    [255, 204, 108],   // 9: orange highlight
    [82, 92, 114],     // 10: aluminum mast
    [34, 58, 92],      // 11: cabin glass dark
    [118, 198, 236],   // 12: cabin glass highlight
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
    const dy1 = Math.sin(ph * 2) * 1.0;
    const dy2 = Math.sin(ph * 2 + 0.7) * 1.0;
    const puff = Math.sin(ph * 2) * 1.8;
    // Twin slender white catamaran pontoon hulls (right-facing +x bows!)
    for (let h = 0; h < 2; h++) {
      const hy = h === 0 ? -7.2 : 7.2;
      const d = h === 0 ? dy1 : dy2;
      for (let x = -13.5; x <= 14.5; x += 0.5) {
        const bow = x > 5 ? (x - 5) / 9.5 : 0;
        const hw = Math.max(0.5, 2.2 * (1 - bow * 0.85));
        const zTop = 4.2 + bow * 2.2 + d;
        const zBot = 1.0 + bow * 2.0 + d;
        box(x, hy - hw, zBot, x + 0.5, hy + hw, zTop, 4, 3, 2);
      }
    }
    const mid = (dy1 + dy2) * 0.5;
    // Bright blue forward trampoline mesh deck connecting both hulls
    for (let x = 2; x <= 10.5; x += 0.45) {
      for (let y = -5.6; y <= 5.6; y += 0.45) {
        const net = (Math.round(x * 1.5) + Math.round(y * 1.5)) & 1;
        pt(x, y, 3.6 + mid, net ? 6 : 5);
      }
    }
    // Low sleek white cabin bridge deck with dark blue wrap-around glazing
    box(-10.5, -5.8, 3.8 + mid, 2.2, 5.8, 9.2 + mid, 0, 0, 0, (f, x, y, z) => {
      if (f === 0) return 4;
      if (f === 1 && z > 5.4 + mid && z < 8.0 + mid && Math.abs(x + 4) < 5.0) return x > -2 ? 12 : 11;
      if (f === 2 && z > 5.4 + mid && z < 8.0 + mid && Math.abs(y) < 4.5) return 11;
      return f === 1 ? 3 : 2;
    });
    // Tall slender aluminum mast & horizontal boom
    line3(0.5, 0, 9.0 + mid, 0.5, 0, 34.5 + mid, 0.55, () => 10);
    line3(-12.5, 0, 12.0 + mid, 0.5, 0, 12.0 + mid, 0.45, () => 10);
    // Big billowing white-and-ORANGE striped triangular mainsail!
    for (let z = 12.5; z <= 34.0; z += 0.5) {
      const k = (z - 12.5) / 21.5;
      const xRear = -12.0 * (1 - k * 0.96);
      for (let x = xRear; x <= 0.2; x += 0.5) {
        const s = (x - xRear) / Math.max(0.5, 0.2 - xRear);
        const belly = Math.sin(s * Math.PI) * Math.sin((1 - k) * Math.PI * 0.85) * (2.2 + puff);
        const stripe = Math.floor(z / 4.2) % 2 === 0;
        pt(x, -belly * 0.75, z + mid, stripe ? (s > 0.5 ? 9 : 8) : 4);
      }
    }
    // Smaller forward triangular orange-striped jib sail
    for (let z = 8.0; z <= 29.0; z += 0.5) {
      const k = (z - 8.0) / 21.0;
      const xFront = 11.5 * (1 - k * 0.95);
      for (let x = 1.0; x <= xFront; x += 0.5) {
        const s = (x - 1.0) / Math.max(0.5, xFront - 1.0);
        const belly = Math.sin(s * Math.PI) * (1.2 + puff * 0.6);
        pt(x, -belly * 0.7, z + mid, k > 0.45 && k < 0.7 ? 8 : 4);
      }
    }
    flush();
    return canvas;
  };
})();
return catamaran_yacht_iso;
}
]);
