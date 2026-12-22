window.pixelBatch("3591-iso",[
function(){
const viking_longship_iso = (() => {
  const S = 80;
  const N = 48;
  const OX = 40;
  const OY = 56;
  const SC = 1.26;
  const PAL = [
    [0, 0, 0],
    [24, 18, 26],      // 1: dark outline
    [68, 40, 26],      // 2: oak hull deep
    [110, 66, 38],     // 3: oak hull mid
    [152, 98, 56],     // 4: oak hull bright
    [176, 32, 36],     // 5: red sail stripe deep
    [232, 58, 52],     // 6: red sail stripe vivid
    [226, 224, 214],   // 7: cream sail shade
    [252, 248, 236],   // 8: cream sail bright
    [186, 136, 36],    // 9: gold shield/dragon accent
    [248, 206, 74],    // 10: gold highlight
    [138, 100, 62],    // 11: oar shafts
    [46, 86, 146],     // 12: alternating blue shield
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
    const bob = Math.round(Math.sin(ph) * 1.0);
    const puff = Math.sin(ph * 2) * 1.5;
    const rowAng = Math.sin(ph * 2) * 0.45;
    // Long dark-oak clinker-built Viking hull (bow facing down-right +x!)
    for (let x = -13.0; x <= 13.0; x += 0.5) {
      const u = x / 13.0;
      const hw = 5.4 * Math.sqrt(Math.max(0.06, 1 - u * u * 0.94));
      const sheer = u * u * 4.2;
      box(x, -hw, 1.5 + sheer * 0.35 + bob, x + 0.5, hw, 6.8 + sheer + bob, 0, 0, 0, (f, bx, by, bz) => {
        if (f === 0) return 3;
        return f === 1 ? ((Math.round(bz) & 1) ? 4 : 3) : 2;
      });
    }
    // Sweeping upturned stern tail (-x) & proud golden DRAGON head prow (+x)!
    line3(-12.5, 0, 9.5 + bob, -15.5, 0, 17.5 + bob, 1.0, (k) => k > 0.7 ? 9 : 3);
    line3(12.5, 0, 9.5 + bob, 15.8, 0, 18.8 + bob, 1.1, (k) => k > 0.65 ? 10 : 4);
    ellip(16.8, 0, 19.2 + bob, 1.8, 1.4, 1.6, (x, y, z, u, v, w) => w > 0.2 ? 10 : 9);
    // Alternating red & blue round Viking shields along viewer-left gunwale (+y)!
    for (let i = 0; i < 6; i++) {
      const sx = -8.5 + i * 3.4;
      const u = sx / 13.0;
      const sy = 5.4 * Math.sqrt(Math.max(0.1, 1 - u * u * 0.94)) + 0.5;
      const sz = 6.2 + u * u * 4.2 + bob;
      for (let dz = -1.6; dz <= 1.6; dz += 0.5) {
        for (let dx = -1.6; dx <= 1.6; dx += 0.5) {
          const d = Math.hypot(dx, dz);
          if (d <= 1.6) pt(sx + dx, sy, sz + dz, d < 0.55 ? 10 : (i % 2 === 0 ? 6 : 12), 0.4);
        }
      }
      // Rowing wooden oars sweeping forward/back in unison!
      line3(sx, sy, sz - 1.2, sx + Math.sin(rowAng) * 4.0, sy + 5.8, sz - 5.6 + Math.cos(rowAng) * 0.8, 0.45, () => 11);
    }
    // Tall timber center mast + billowing RED-and-CREAM vertical-striped square sail!
    line3(0, 0, 6.0 + bob, 0, 0, 31.5 + bob, 0.7, () => 3);
    line3(0, -10.0, 29.0 + bob, 0, 10.0, 29.0 + bob, 0.55, () => 4);
    for (let z = 14.0; z <= 29.0; z += 0.5) {
      const kv = (z - 14.0) / 15.0;
      const belly = Math.sin(kv * Math.PI) * (3.0 + puff);
      for (let y = -9.6; y <= 9.6; y += 0.5) {
        const stripe = Math.floor((y + 9.6) / 3.2) & 1;
        pt(belly, y, z + bob, stripe ? (belly > 2 ? 8 : 7) : (belly > 2 ? 6 : 5));
      }
    }
    flush();
    return canvas;
  };
})();
return viking_longship_iso;
},
function(){
const tropical_longtail_boat_iso = (() => {
  const S = 78;
  const N = 48;
  const OX = 39;
  const OY = 52;
  const SC = 1.48;
  const PAL = [
    [0, 0, 0],
    [24, 20, 28],      // 1: dark outline
    [82, 48, 28],      // 2: wood hull deep
    [130, 82, 44],     // 3: wood hull mid
    [176, 118, 66],    // 4: wood hull bright
    [224, 174, 112],   // 5: sunlit gunwale
    [234, 58, 72],     // 6: bright red ribbon
    [248, 198, 52],    // 7: bright gold ribbon
    [34, 168, 224],    // 8: bright turquoise ribbon
    [134, 146, 166],   // 9: silver drive shaft deep
    [216, 226, 240],   // 10: silver shaft bright
    [52, 138, 118],    // 11: canopy roof teal trim
    [244, 232, 206],   // 12: sun canopy cream canvas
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
    const bob = Math.round(Math.sin(ph) * 1.0);
    // Long gleaming silver outboard engine drive shaft angling off rear-left stern (-x)!
    line3(-12.5, 0, 6.8 + bob, -18.5, 0, 0.5 + bob, 0.55, (k) => k < 0.5 ? 10 : 9);
    pt(-18.8, 0, 0.4 + bob, 10, 0.6);
    // Slender warm-wood Thai longtail boat hull
    for (let x = -13.0; x <= 12.8; x += 0.45) {
      const u = x / 13.0;
      const hw = Math.max(0.7, 4.2 * Math.sqrt(Math.max(0.06, 1 - u * u * 0.94)));
      const sheer = u * u * 2.8;
      box(x, -hw, 1.8 + sheer * 0.3 + bob, x + 0.45, hw, 6.0 + sheer + bob, 0, 0, 0, (f, bx, by, bz) => {
        if (f === 0) return bz > 6.6 + bob ? 5 : 3;
        return f === 1 ? (bz > 5.2 + sheer + bob ? 5 : 4) : 2;
      });
    }
    // Tall proudly curved wooden prow stem (+x bow!)
    line3(11.8, 0, 7.6 + bob, 15.6, 0, 23.0 + bob, 1.05, () => 4);
    // Vibrant fluttering red / gold / turquoise ribbons streaming off the bow!
    for (let k = 0; k <= 14; k++) {
      const s = k / 14;
      const rx = 14.8 - s * 6.4;
      const rz = 20.6 - s * 3.0 + Math.sin(ph * 3 + s * 4.5) * (0.6 + s * 1.3);
      pt(rx, 0.9, rz + bob, 6, 0.7);
      pt(rx, 0.2, rz - 1.3 + bob, 7, 0.7);
      pt(rx, -0.5, rz - 2.6 + bob, 8, 0.7);
    }
    // Four slim timber canopy posts & cream-canvas sun canopy with teal trim
    for (const [px, py] of [[-7.0, -3.4], [-7.0, 3.4], [4.5, -3.4], [4.5, 3.4]]) {
      line3(px, py, 6.0 + bob, px, py, 13.0 + bob, 0.45, () => 3);
    }
    box(-7.8, -4.4, 12.8 + bob, 5.2, 4.4, 14.4 + bob, 12, 11, 11);
    flush();
    return canvas;
  };
})();
return tropical_longtail_boat_iso;
},
function(){
const scenic_glass_train_iso = (() => {
  const S = 78;
  const N = 48;
  const OX = 39;
  const OY = 48;
  const SC = 1.32;
  const PAL = [
    [0, 0, 0],
    [22, 22, 36],      // 1: dark outline
    [136, 26, 34],     // 2: red express deep
    [206, 46, 48],     // 3: red express vivid
    [244, 104, 92],    // 4: red highlight
    [202, 214, 228],   // 5: white stripe shade
    [248, 250, 255],   // 6: crisp white body
    [36, 86, 148],     // 7: panorama blue glass deep
    [76, 160, 224],    // 8: panorama blue glass mid
    [152, 224, 252],   // 9: panorama bright glass
    [255, 255, 255],   // 10: sliding white sheen streak
    [42, 46, 58],      // 11: bogie wheel/frame dark
    [118, 128, 148],   // 12: wheel steel rim
    [255, 240, 142],   // 13: warm front headlight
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
    const sheenX = 16 - (t / N) * 34; // glides backward across roof glass!
    // Front & rear dark bogie wheel trucks with spinning steel wheels
    for (const wx of [-10.0, -6.5, 6.5, 10.0]) {
      for (const wy of [-5.8, 5.8]) {
        wheelY(wx, wy, 3.0, 2.7, 1.8, (dx, dz, dy, dn, ang, isCap) => {
          if (!isCap || dn > 0.56) return Math.sin(ang * 4 - ph * 4) > 0.2 ? 12 : 11;
          return dn > 0.2 ? 12 : 11;
        });
      }
    }
    box(-13.8, -5.8, 3.0, 13.8, 5.8, 5.0, 11, 11, 11);
    // Lower sleek vivid RED & white Alpine express car body
    box(-14.2, -6.4, 5.0, 14.5, 6.4, 10.5, 0, 0, 0, (f, x, y, z) => {
      if (f === 0) return 6;
      if (f === 1) {
        if (z > 8.6) return 6; // crisp white stripe band!
        return z < 6.0 ? 2 : 3;
      }
      // Front express nose (+x=14.5) with warm headlights!
      if (z > 6.6 && z < 8.4 && Math.abs(y) > 2.2 && Math.abs(y) < 4.4) return 13;
      if (z > 8.6) return 5;
      return 2;
    });
    // Panoramic curved cyan-blue GLASS roof & side glazing vault!
    for (let x = -14.0; x <= 14.2; x += 0.5) {
      const sh = Math.abs(x - sheenX) < 2.2;
      for (let a = 0; a <= Math.PI; a += 0.08) {
        const y = Math.cos(a) * 6.3;
        const z = 10.5 + Math.sin(a) * 6.8;
        const pillar = Math.abs(x + 14) % 7 < 0.65;
        if (pillar) pt(x, y, z, 6);
        else if (sh) pt(x, y, z, 10);
        else pt(x, y, z, Math.sin(a) > 0.7 ? 9 : (Math.cos(a) < -0.15 ? 7 : 8));
      }
    }
    // Front panoramic cab windshield (+x=14.2)
    for (let y = -6.0; y <= 6.0; y += 0.5) {
      const top = 10.5 + 6.8 * Math.sqrt(Math.max(0, 1 - (y / 6.3) * (y / 6.3)));
      for (let z = 10.5; z <= top; z += 0.5) pt(14.2, y, z, (Math.abs(y) < 1.2 && z > 12) ? 9 : 7);
    }
    flush();
    return canvas;
  };
})();
return scenic_glass_train_iso;
},
function(){
const polar_expedition_sled_iso = (() => {
  const S = 80;
  const N = 48;
  const OX = 39;
  const OY = 49;
  const SC = 1.16;
  const PAL = [
    [0, 0, 0],
    [24, 22, 32],      // 1: dark outline
    [98, 62, 34],      // 2: wood frame deep
    [154, 102, 54],    // 3: wood frame mid
    [206, 152, 92],    // 4: wood frame bright
    [146, 26, 34],     // 5: waterproof bag red deep
    [214, 48, 48],     // 6: waterproof bag vivid red
    [252, 118, 98],    // 7: bag highlight
    [42, 46, 62],      // 8: lashing strap dark
    [164, 182, 206],   // 9: steel runner bottom
    [232, 240, 250],   // 10: runner sheen highlight
    [248, 198, 52],    // 11: pennant yellow accent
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
    const tilt = Math.sin(ph) * 0.04;
    const flap = Math.sin(ph * 3) * 1.1;
    const pset = (x, y, z, c, b = 0) => pt(x, y, z + x * tilt * 6.5, c, b);
    // Gleaming twin steel runners curving smoothly upward at front right (+x)!
    for (const sy of [-5.8, 5.8]) {
      for (let x = -13.5; x <= 14.5; x += 0.5) {
        const curl = x > 9.0 ? Math.pow((x - 9.0) / 5.5, 2) * 5.2 : 0;
        pset(x, sy, 1.5 + curl, x > 10 ? 10 : 9);
        pset(x, sy, 2.2 + curl, 10);
      }
      // Vertical wooden stanchion posts supporting deck frame
      for (const vx of [-10, -4, 2, 8]) {
        for (let z = 2.2; z <= 6.5; z += 0.5) pset(vx, sy, z, 3);
      }
      // Horizontal wood side rail
      for (let x = -12.5; x <= 11.5; x += 0.5) pset(x, sy, 6.2, sy > 0 ? 4 : 2);
    }
    // Slatted wooden cargo platform deck
    for (let x = -12.0; x <= 10.5; x += 0.6) {
      for (let y = -5.6; y <= 5.6; y += 0.6) {
        if (Math.round(x) % 2 === 0 || Math.abs(y) > 4.2) pset(x, y, 6.4, 3);
      }
    }
    // Chunky bright RED waterproof expedition duffel bag lashed tightly!
    for (let x = -9.5; x <= 8.5; x += 0.5) {
      const strap = Math.abs(x + 5.2) < 0.7 || Math.abs(x) < 0.7 || Math.abs(x - 5.2) < 0.7;
      for (let a = 0; a < 28; a++) {
        const ang = (a / 28) * Math.PI * 2;
        const y = Math.cos(ang) * 4.9;
        const z = 10.8 + Math.sin(ang) * 4.2;
        if (strap) pset(x, y, z, 8);
        else pset(x, y, z, Math.sin(ang) > 0.6 ? 7 : (Math.cos(ang) < -0.2 ? 5 : 6));
      }
    }
    // Bag rounded ends
    ellip(-9.5, 0, 10.8, 1.5, 4.7, 4.0, (x, y, z, u, v, w) => u < 0 ? (w > 0.3 ? 6 : 5) : 0);
    ellip(8.5, 0, 10.8, 1.5, 4.7, 4.0, (x, y, z, u, v, w) => u > 0 ? (w > 0.3 ? 7 : 5) : 0);
    // Upright rear wooden steering handlebar frame (-x)
    for (const sy of [-5.2, 5.2]) {
      line3(-12.0, sy, 6.2, -13.5, sy, 16.5, 0.6, () => 4);
    }
    line3(-13.5, -5.2, 16.5, -13.5, 5.2, 16.5, 0.65, () => 4);
    // Tall mast & fluttering YELLOW expedition pennant flag!
    line3(-12.5, -5.2, 16.5, -12.5, -5.2, 24.5, 0.45, () => 9);
    for (let k = 0; k < 7; k++) {
      const fx = -12.5 - k * 0.9;
      const fz = 23.0 + Math.sin(ph * 3 + k * 0.9) * 0.45 + flap * 0.1 * k;
      const hh = 1.6 * (1 - k / 8.5);
      for (let dz = -hh; dz <= hh; dz += 0.5) pset(fx, -5.2, fz + dz, 11, 0.6);
    }
    flush();
    return canvas;
  };
})();
return polar_expedition_sled_iso;
},
function(){
const tandem_bicycle_iso = (() => {
  const S = 78;
  const N = 48;
  const OX = 39;
  const OY = 51;
  const SC = 1.44;
  const PAL = [
    [0, 0, 0],
    [22, 24, 30],      // 1: dark outline
    [32, 34, 42],      // 2: tire black rubber
    [82, 88, 102],     // 3: tire sheen / dark grip
    [186, 200, 218],   // 4: spoke/chain silver
    [244, 250, 255],   // 5: wheel hub specular
    [48, 134, 34],     // 6: lime frame deep
    [98, 202, 52],     // 7: lime frame vivid
    [176, 242, 102],   // 8: lime frame highlight
    [88, 52, 32],      // 9: leather saddle brown
    [142, 88, 52],     // 10: saddle highlight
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
    // Front & rear spoked spinning bicycle wheels!
    for (const wx of [-12.0, 12.0]) {
      wheelY(wx, 0, 6.2, 6.0, 1.3, (dx, dz, dy, dn, ang, isCap) => {
        if (dn > 0.78) return Math.sin(ang * 10 - ph * 4) > 0.25 ? 3 : 2;
        if (dn < 0.22) return 5;
        return Math.abs(Math.sin(ang * 6 - ph * 2)) < 0.16 ? 4 : 0;
      });
    }
    // Bright LIME-GREEN extended tandem double-diamond tubular frame!
    const segs = [
      [-12, 0, 6.2, -5, 0, 6.2],   // rear chainstay
      [-12, 0, 6.2, -7.2, 0, 14.5], // rear seatstay
      [-5, 0, 6.2, -7.2, 0, 14.5],  // rear seat tube
      [-5, 0, 6.2, 4.5, 0, 6.2],    // bottom boom tube
      [-7.2, 0, 14.5, 3.0, 0, 14.5], // captain-stoker top tube
      [4.5, 0, 6.2, 3.0, 0, 14.5],  // front seat tube
      [4.5, 0, 6.2, 10.2, 0, 14.5], // down tube
      [3.0, 0, 14.5, 10.2, 0, 14.5], // front top tube
      [12, 0, 6.2, 10.2, 0, 16.5],  // front fork + headtube
      [-7.2, 0, 14.5, -7.8, 0, 17.5], // rear seatpost
      [3.0, 0, 14.5, 2.5, 0, 17.5]  // front seatpost
    ];
    for (const [x0, y0, z0, x1, y1, z1] of segs) {
      line3(x0, y0, z0, x1, y1, z1, 0.72, (k, dx, dy, dz) => dz > 0.25 ? 8 : (dz < -0.25 ? 6 : 7));
    }
    // Twin brown leather saddles
    for (const sx of [-7.8, 2.5]) {
      box(sx - 2.0, -1.2, 17.3, sx + 1.8, 1.2, 18.6, 10, 9, 9);
    }
    // Front & rear silver handlebars extending left-right (+y/-y)
    line3(10.2, -3.5, 17.8, 10.2, 3.5, 17.8, 0.55, () => 4);
    line3(10.2, 3.5, 17.8, 9.2, 3.5, 17.4, 0.65, () => 3);
    line3(10.2, -3.5, 17.8, 9.2, -3.5, 17.4, 0.65, () => 3);
    line3(-0.2, -3.2, 17.0, -0.2, 3.2, 17.0, 0.5, () => 4);
    line3(-0.2, 0, 14.5, -0.2, 0, 17.0, 0.5, () => 4);
    // Two synchronized rotating crank-pedal arms!
    for (const px of [-5.0, 4.5]) {
      ellip(px, 0.8, 6.2, 1.6, 0.5, 1.6, () => 4);
      const cx = px + Math.cos(ph * 2) * 2.6;
      const cz = 6.2 + Math.sin(ph * 2) * 2.6;
      line3(px, 1.2, 6.2, cx, 1.6, cz, 0.45, () => 4);
      box(cx - 0.8, 1.2, cz - 0.4, cx + 0.8, 2.4, cz + 0.4, 3, 2, 2);
    }
    flush();
    return canvas;
  };
})();
return tandem_bicycle_iso;
},
function(){
const touring_moto_bags_iso = (() => {
  const S = 78;
  const N = 48;
  const OX = 39;
  const OY = 52;
  const SC = 1.42;
  const PAL = [
    [0, 0, 0],
    [22, 22, 34],      // 1: dark outline
    [20, 46, 108],     // 2: tourer blue deep
    [36, 86, 178],     // 3: tourer blue vivid
    [98, 160, 238],    // 4: tourer blue highlight
    [138, 148, 168],   // 5: silver pannier deep
    [194, 204, 220],   // 6: silver pannier mid
    [238, 244, 252],   // 7: silver pannier bright
    [28, 30, 38],      // 8: tire black rubber
    [68, 74, 88],      // 9: tire tread / seat dark
    [164, 224, 252],   // 10: tall clear windshield glass
    [255, 255, 255],   // 11: windshield specular / bulb
    [255, 228, 114],   // 12: warm headlight amber glow
    [226, 54, 52],     // 13: taillight red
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
    const vib = Math.round(Math.sin(ph * 6) * 0.55);
    const beam = Math.sin(ph * 4) > 0;
    // Spinning thick front & rear touring wheels
    for (const wx of [-9.8, 10.2]) {
      wheelY(wx, 0, 5.2, 5.1, 2.8, (dx, dz, dy, dn, ang, isCap) => {
        if (!isCap || dn > 0.56) return Math.sin(ang * 8 - ph * 4) > 0.2 ? 9 : 8;
        return dn > 0.22 ? 6 : 8;
      });
    }
    // Deep blue muscular touring motorcycle frame, tank & front fairing!
    box(-10.5, -2.5, 7.6 + vib, 8.2, 2.5, 13.0 + vib, 4, 3, 2);
    // Contoured dark saddle
    box(-6.8, -2.6, 12.6 + vib, 0.8, 2.6, 14.0 + vib, 9, 9, 8);
    // Bold fuel tank + front nose cowling fairing (+x)
    ellip(3.5, 0, 14.2 + vib, 4.2, 2.8, 2.8, (x, y, z, u, v, w) => w > 0.35 ? 4 : 3);
    box(6.8, -3.2, 10.2 + vib, 12.0, 3.2, 16.0 + vib, 4, 3, 2);
    // Fork strut connecting front wheel to handlebars
    line3(10.2, 0, 5.2, 7.8, 0, 16.2 + vib, 0.75, () => 6);
    line3(7.2, -5.0, 17.5 + vib, 7.2, 5.0, 17.5 + vib, 0.55, () => 6);
    // Tall clear cyan-white curved touring windshield!
    quad3(11.0, -3.0, 15.8 + vib, 11.0, 3.0, 15.8 + vib, 8.2, 2.8, 22.8 + vib, 8.2, -2.8, 22.8 + vib, (u, v) => (Math.abs(u - v) < 0.22) ? 11 : 10);
    // Twin boxy silver aluminum side pannier luggage bags!
    for (const py of [-5.8, 5.8]) {
      box(-12.6, py - 2.3, 6.2 + vib, -5.8, py + 2.3, 12.6 + vib, 7, 6, 5);
    }
    // Glowing amber headlight & red taillight
    ellip(12.3, 0, 12.8 + vib, 1.0, 1.6, 1.4, () => beam ? 11 : 12);
    box(-11.4, -1.6, 10.6 + vib, -10.4, 1.6, 12.0 + vib, 13, 13, 13);
    flush();
    return canvas;
  };
})();
return touring_moto_bags_iso;
},
function(){
const desert_dune_buggy_iso = (() => {
  const S = 80;
  const N = 48;
  const OX = 40;
  const OY = 49;
  const SC = 1.15;
  const PAL = [
    [0, 0, 0],
    [24, 18, 26],      // 1: dark outline
    [136, 26, 32],     // 2: red pipe cage deep
    [214, 48, 46],     // 3: red pipe cage vivid
    [252, 116, 98],    // 4: red pipe highlight
    [26, 28, 36],      // 5: block tire black
    [66, 72, 86],      // 6: block tire tread gray
    [176, 186, 206],   // 7: steel rim hub / pole
    [238, 242, 250],   // 8: rim glint
    [52, 54, 66],      // 9: engine / bucket seat
    [255, 224, 102],   // 10: buggy spotlight yellow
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
    const b = Math.round(Math.sin(ph * 4) * 0.9);
    const flex = Math.sin(ph * 2) * 2.8;
    // Huge knobby rear block tires & smaller front tires spinning furiously!
    for (const wy of [-7.8, 7.8]) {
      wheelY(-9.0, wy, 5.6, 5.6, 3.6, (dx, dz, dy, dn, ang, isCap) => {
        if (!isCap || dn > 0.56) return Math.sin(ang * 8 - ph * 5) > 0.2 ? 6 : 5;
        return dn > 0.24 ? 7 : 8;
      });
      wheelY(9.5, wy * 0.9, 4.0, 4.0, 2.5, (dx, dz, dy, dn, ang, isCap) => {
        if (!isCap || dn > 0.56) return Math.sin(ang * 6 - ph * 5) > 0.2 ? 6 : 5;
        return dn > 0.22 ? 7 : 8;
      });
    }
    // Dark lower chassis pan, engine bay & bucket seats
    box(-11.0, -5.8, 5.2 + b, 10.8, 5.8, 8.6 + b, 9, 9, 5);
    box(-12.2, -4.5, 8.4 + b, -6.0, 4.5, 11.8 + b, 7, 9, 5);
    box(-2.8, -4.0, 8.6 + b, 0.5, 4.0, 12.8 + b, 9, 9, 5);
    // Exposed bright VIVID-RED tubular roll-cage pipe frame!
    for (const ry of [-5.8, 5.8]) {
      line3(-10.8, ry, 7.2 + b, 11.0, ry, 7.2 + b, 0.72, () => 3);
      line3(-10.5, ry, 7.2 + b, -5.2, ry, 17.6 + b, 0.72, () => 4);
      line3(-5.2, ry, 17.6 + b, 2.8, ry, 17.2 + b, 0.72, () => 4);
      line3(2.8, ry, 17.2 + b, 11.0, ry, 8.8 + b, 0.72, () => 3);
    }
    line3(-5.2, -5.8, 17.6 + b, -5.2, 5.8, 17.6 + b, 0.72, () => 4);
    line3(2.8, -5.8, 17.2 + b, 2.8, 5.8, 17.2 + b, 0.72, () => 4);
    line3(11.0, -5.8, 8.8 + b, 11.0, 5.8, 8.8 + b, 0.72, () => 3);
    // Bright yellow roof spotlights
    for (const sy of [-2.4, 2.4]) ellip(3.6, sy, 18.2 + b, 0.9, 1.0, 1.0, () => 10);
    // Tall whipping rear desert safety flag whip pole + red pennant!
    for (let j = 0; j < 20; j++) {
      const k = j / 19;
      pt(-11.5 - k * k * flex, -4.5, 9.0 + b + k * 19.0, 7, 0.5);
    }
    const tx = -11.5 - flex, tz = 28.0 + b;
    for (let k = 0; k < 6; k++) {
      const hh = 1.8 * (1 - k / 7);
      for (let dz = -hh; dz <= hh; dz += 0.5) pt(tx - k * 0.85, -4.5, tz - 1.0 + dz + Math.sin(ph * 3 + k) * 0.3, 3, 0.6);
    }
    flush();
    return canvas;
  };
})();
return desert_dune_buggy_iso;
},
function(){
const wooden_galleon_ship_iso = (() => {
  const S = 80;
  const N = 48;
  const OX = 40;
  const OY = 57;
  const SC = 1.24;
  const PAL = [
    [0, 0, 0],
    [24, 18, 26],      // 1: dark outline
    [68, 40, 26],      // 2: timber hull deep
    [114, 68, 38],     // 3: timber hull mid
    [160, 102, 56],    // 4: timber hull bright
    [186, 134, 32],    // 5: gold trim shade
    [248, 206, 68],    // 6: gold trim bright
    [255, 246, 166],   // 7: gold highlight
    [212, 198, 166],   // 8: unbleached sail shade
    [244, 234, 206],   // 9: unbleached cream sail mid
    [255, 252, 238],   // 10: cream sail bright
    [186, 40, 42],     // 11: pennant flag red
    [32, 28, 38],      // 12: gunport dark hole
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
    const bob = Math.round(Math.sin(ph) * 1.0);
    const puff = Math.sin(ph * 2) * 1.4;
    // Wooden galleon hull with high ornate stern castle & bowsprit (+x!)
    for (let x = -13.0; x <= 11.5; x += 0.5) {
      const u = x / 13.0;
      const hw = Math.max(0.9, 5.2 * Math.sqrt(Math.max(0.08, 1 - u * u * 0.92)));
      const stern = x < -4.5 ? ((-4.5 - x) / 8.5) * 6.5 : 0;
      const zTop = 7.8 + stern + bob;
      box(x, -hw, 1.5 + bob, x + 0.5, hw, zTop, 0, 0, 0, (f, bx, by, bz) => {
        if (f === 0) return 4;
        // Gold decorative trim stripe & dark gunports
        if (Math.abs(bz - (7.0 + stern * 0.4 + bob)) < 0.7) return 6;
        if (f === 1 && bz > 4.2 + bob && bz < 5.6 + bob && Math.abs(bx) < 6 && Math.round(bx) % 3 === 0) return 12;
        return f === 1 ? 3 : 2;
      });
    }
    // Diagonal wooden bowsprit extending down-right
    line3(10.5, 0, 7.6 + bob, 16.5, 0, 12.2 + bob, 0.65, () => 4);
    // THREE towering masts (mizzen, main, fore) with billowing cream square sails & red pennants!
    const masts = [[-7.5, 11, 27, 4.6, 15.5, 24.5], [0, 7.8, 35.5, 6.2, 14.5, 27.5], [7.5, 7.8, 29, 4.8, 13.5, 22.8]];
    for (const [mx, z0, z1, sw, sz0, sz1] of masts) {
      line3(mx, 0, z0 + bob, mx, 0, z1 + bob, 0.65, () => 3);
      line3(mx, -sw, sz1 + bob, mx, sw, sz1 + bob, 0.45, () => 4);
      for (let z = sz0; z <= sz1; z += 0.5) {
        const kv = (z - sz0) / (sz1 - sz0);
        const belly = Math.sin(kv * Math.PI) * (2.2 + puff);
        for (let y = -sw; y <= sw; y += 0.5) {
          pt(mx + belly, y, z + bob, belly > 1.6 ? 10 : (y < 0 ? 8 : 9));
        }
      }
      // Small fluttering red masthead pennant
      for (let k = 0; k < 4; k++) {
        pt(mx - k * 0.8, 0, z1 - 0.5 + bob + Math.sin(ph * 3 + k) * 0.3, 11, 0.6);
      }
    }
    flush();
    return canvas;
  };
})();
return wooden_galleon_ship_iso;
},
function(){
const canal_narrowboat_iso = (() => {
  const S = 78;
  const N = 48;
  const OX = 39;
  const OY = 51;
  const SC = 1.3;
  const PAL = [
    [0, 0, 0],
    [22, 20, 28],      // 1: dark outline
    [20, 68, 46],      // 2: narrowboat green deep
    [36, 108, 68],     // 3: narrowboat green mid
    [72, 152, 92],     // 4: narrowboat green bright
    [146, 26, 34],     // 5: red trim deep
    [214, 52, 48],     // 6: red trim vivid
    [252, 118, 98],    // 7: red trim bright
    [244, 198, 64],    // 8: brass porthole rim
    [54, 118, 174],    // 9: porthole glass blue
    [164, 224, 250],   // 10: glass sheen
    [126, 68, 42],     // 11: terracotta flowerpot
    [238, 92, 134],    // 12: bright flower blossom
    [48, 52, 64],      // 13: black hull / stove chimney
    [244, 248, 255],   // 14: white puff smoke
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
    const bob = Math.round(Math.sin(ph) * 0.9);
    const u = t / N;
    // Cute popping round white smoke puffs from rooftop stove chimney
    for (let i = 0; i < 4; i++) {
      const p = (u + i / 4) % 1;
      const sx = 3.5 + Math.sin(p * Math.PI * 2 + i) * 1.3;
      const sz = 16.5 + p * 16.0;
      const r = 1.2 + p * 1.9;
      ellip(sx, 0, sz + bob, r, r * 0.9, r * 0.85, () => 14);
    }
    // Black flat-bottom steel narrowboat hull (tapered bow right!)
    for (let x = -14.5; x <= 14.5; x += 0.5) {
      const bow = x > 9.0 ? (x - 9.0) / 5.5 : 0;
      const hw = Math.max(0.8, 4.8 * (1 - bow * 0.72));
      box(x, -hw, 1.5 + bob, x + 0.5, hw, 4.8 + bob, 13, 13, 13);
    }
    // Long cozy deep-GREEN painted cabin body with vivid RED stripe & brass portholes!
    box(-11.5, -4.4, 4.8 + bob, 8.5, 4.4, 11.4 + bob, 0, 0, 0, (f, x, y, z) => {
      if (f === 0) return (Math.abs(y) > 3.6) ? 6 : 4;
      if (f === 1) {
        for (const px of [-7.5, -2.5, 2.5]) {
          const d = Math.hypot(x - px, z - (8.4 + bob));
          if (d < 1.3) return (x < px ? 10 : 9);
          if (d < 1.85) return 8; // brass porthole rim!
        }
        if (z > 10.4 + bob || z < 5.7 + bob) return 6; // red trim stripe!
        return 3;
      }
      if (Math.abs(y) < 1.8 && z < 10.0 + bob) return 5; // red cabin door
      return 2;
    });
    // Slightly arched red-trimmed cabin roof top
    box(-11.8, -4.6, 11.4 + bob, 8.8, 4.6, 12.2 + bob, 6, 7, 5);
    // Cute black stove chimney pipe
    cylZ(3.5, 0, 12.2 + bob, 16.5 + bob, 0.9, 0.8, () => 13);
    // Rooftop terracotta flowerpot with bright pink blossom!
    cylZ(-5.2, 0, 12.2 + bob, 14.5 + bob, 1.3, 1.7, () => 11);
    ellip(-5.2, 0, 15.6 + bob, 2.0, 2.0, 1.5, () => 12);
    flush();
    return canvas;
  };
})();
return canal_narrowboat_iso;
},
function(){
const bush_tundra_plane_iso = (() => {
  const S = 78;
  const N = 48;
  const OX = 39;
  const OY = 49;
  const SC = 1.3;
  const PAL = [
    [0, 0, 0],
    [22, 22, 32],      // 1: dark outline
    [194, 136, 20],    // 2: bush yellow deep
    [244, 198, 42],    // 3: bush yellow vivid
    [255, 236, 126],   // 4: bush yellow highlight
    [176, 36, 36],     // 5: red accent stripe deep
    [232, 66, 54],     // 6: red accent stripe vivid
    [28, 30, 38],      // 7: giant tundra tire black
    [76, 82, 98],      // 8: tire highlight / strut
    [178, 190, 208],   // 9: aluminum rim / spinner
    [234, 242, 250],   // 10: prop blur disc highlight
    [52, 118, 174],    // 11: cockpit glass deep
    [142, 214, 246],   // 12: cockpit glass bright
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
    const hover = Math.round(Math.sin(ph * 2) * 1.4);
    const spin = t % 2;
    // Strut-braced landing gear + HUGE fat oversized black tundra tires!
    for (const wy of [-5.2, 5.2]) {
      line3(3.0, wy * 0.45, 7.6 + hover, 5.2, wy, 4.2 + hover, 0.55, () => 8);
      wheelY(5.2, wy, 4.0 + hover, 3.6, 2.6, (dx, dz, dy, dn) => dn > 0.42 ? 7 : (dn > 0.18 ? 9 : 8));
    }
    // Underbelly dark-yellow cargo pod
    box(-2.5, -2.6, 6.2 + hover, 4.2, 2.6, 8.0 + hover, 2, 2, 5);
    // Sleek yellow fuselage tapering toward tail (-x) with red accent stripe!
    for (let x = -13.0; x <= 11.5; x += 0.5) {
      const k = x < 0 ? (x + 13.0) / 13.0 : 1.0 - (x / 11.5) * 0.15;
      const hw = Math.max(0.8, 3.0 * (0.35 + k * 0.65));
      const hh = Math.max(1.2, 3.4 * (0.45 + k * 0.55));
      box(x, -hw, 10.6 - hh + hover, x + 0.5, hw, 10.6 + hh + hover, 0, 0, 0, (f, bx, by, bz) => {
        if (f === 0) return 4;
        if (Math.abs(bz - (10.2 + hover)) < 0.7) return f === 1 ? 6 : 5; // bold red stripe!
        if (x > 1.5 && x < 6.8 && bz > 11.0 + hover && f === 1) return 12; // side cockpit glazing
        if (x > 5.0 && x < 8.5 && bz > 11.0 + hover && f === 2) return 11;
        return f === 1 ? 3 : 2;
      });
    }
    // Tall yellow vertical tail stabilizer fin (-x!) + horizontal tailplane
    for (let z = 11.0; z <= 20.5; z += 0.5) {
      const k = (z - 11.0) / 9.5;
      box(-13.2 + k * 1.2, -0.7, z + hover, -8.5 + k * 0.4, 0.7, z + 0.5 + hover, 4, 3, 5);
    }
    box(-13.5, -5.8, 12.6 + hover, -9.2, 5.8, 13.6 + hover, 4, 3, 2);
    // Iconic WIDE high-mounted yellow bush wings + diagonal lift struts!
    box(0.5, -16.5, 13.8 + hover, 6.2, 16.5, 15.0 + hover, 0, 0, 0, (f, x, y, z) => {
      if (f === 0) return Math.abs(y) > 14.2 ? 6 : (x < 2.2 ? 4 : 3);
      return 2;
    });
    for (const wy of [-8.8, 8.8]) {
      line3(3.2, wy * 0.25, 8.2 + hover, 3.2, wy, 13.8 + hover, 0.4, () => 8);
    }
    // Nose spinner cone + crisp FAST-spinning propeller blur disc!
    ellip(12.2, 0, 10.6 + hover, 1.5, 1.3, 1.3, () => 9);
    for (let a = 0; a < 24; a++) {
      const ang = (a / 24) * Math.PI * 2;
      const onBlade = (Math.abs(Math.sin(ang * 2 + spin * 1.3)) > 0.42);
      for (let r = 1.6; r <= 7.0; r += 0.8) {
        pt(13.2, Math.cos(ang) * r, 10.6 + hover + Math.sin(ang) * r, onBlade ? 10 : 9, 0.6);
      }
    }
    flush();
    return canvas;
  };
})();
return bush_tundra_plane_iso;
}
]);
