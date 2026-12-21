window.pixelBatch("2491-mono",[
function(){
const deliveryrider_mono = (() => {
  // 配達員　12fps・48コマ　1bit版画調
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const grid = new Uint8Array(S * S);
  const lay = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  let lx0 = S, ly0 = S, lx1 = -1, ly1 = -1;

  function bayer(x, y) { return B4[((y & 3) << 2) | (x & 3)]; }
  function tone(d, x, y) { return bayer(x, y) < d ? 2 : 1; }
  function hatch(d, x, y, dir = 1) {
    const v = ((x + dir * y) % 4 + 4) & 3;
    if (d >= 12) return bayer(x, y) < d ? 2 : 1;
    if (d >= 8) return (v === 0 || bayer(x, y) < d - 4) ? 2 : 1;
    return v === 0 && bayer(x, y) < d * 2.5 ? 2 : 1;
  }
  function pset(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= S || iy >= S) return;
    lay[iy * S + ix] = c;
    if (ix < lx0) lx0 = ix; if (ix > lx1) lx1 = ix;
    if (iy < ly0) ly0 = iy; if (iy > ly1) ly1 = iy;
  }
  function gset(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 0 && iy >= 0 && ix < S && iy < S) grid[iy * S + ix] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx)), x1 = Math.min(S - 1, Math.ceil(cx + rx));
    const y0 = Math.max(0, Math.floor(cy - ry)), y1 = Math.min(S - 1, Math.ceil(cy + ry));
    const isFn = typeof fn === "function";
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, nd = nx * nx + ny * ny;
        if (nd <= 1.0) {
          const c = isFn ? fn(nx, ny, nd, i, j) : fn;
          if (c) { lay[j * S + i] = c; if (i < lx0) lx0 = i; if (i > lx1) lx1 = i; if (j < ly0) ly0 = j; if (j > ly1) ly1 = j; }
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, rad, fn) {
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const x0 = Math.max(0, Math.floor(Math.min(x1, x2) - rad)), xm = Math.min(S - 1, Math.ceil(Math.max(x1, x2) + rad));
    const y0 = Math.max(0, Math.floor(Math.min(y1, y2) - rad)), ym = Math.min(S - 1, Math.ceil(Math.max(y1, y2) + rad));
    const isFn = typeof fn === "function";
    for (let j = y0; j <= ym; j++) {
      for (let i = x0; i <= xm; i++) {
        const u = l2 > 0 ? Math.max(0, Math.min(1, ((i - x1) * bx + (j - y1) * by) / l2)) : 0;
        const dx = i - (x1 + bx * u), dy = j - (y1 + by * u), d = Math.hypot(dx, dy);
        if (d <= rad) {
          const c = isFn ? fn(u, d / Math.max(0.5, rad), dx, dy, i, j) : fn;
          if (c) { lay[j * S + i] = c; if (i < lx0) lx0 = i; if (i > lx1) lx1 = i; if (j < ly0) ly0 = j; if (j > ly1) ly1 = j; }
        }
      }
    }
  }
  function poly(pts, fn) {
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let k = 0; k < pts.length; k++) {
      const p = pts[k];
      if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1];
    }
    const x0 = Math.max(0, Math.floor(minX)), x1 = Math.min(S - 1, Math.ceil(maxX));
    const y0 = Math.max(0, Math.floor(minY)), y1 = Math.min(S - 1, Math.ceil(maxY));
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    const isFn = typeof fn === "function";
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        let inside = false;
        for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
          const xa = pts[a][0], ya = pts[a][1], xb = pts[b][0], yb = pts[b][1];
          if ((ya > j) !== (yb > j) && i < (xb - xa) * (j - ya) / (yb - ya) + xa) inside = !inside;
        }
        if (inside) {
          const c = isFn ? fn((i - minX) / w, (j - minY) / h, i, j) : fn;
          if (c) { lay[j * S + i] = c; if (i < lx0) lx0 = i; if (i > lx1) lx1 = i; if (j < ly0) ly0 = j; if (j > ly1) ly1 = j; }
        }
      }
    }
  }
  function line(x1, y1, x2, y2, c, thick = 1) {
    let ix1 = Math.round(x1), iy1 = Math.round(y1);
    const ix2 = Math.round(x2), iy2 = Math.round(y2);
    const dx = Math.abs(ix2 - ix1), dy = Math.abs(iy2 - iy1);
    const sx = ix1 < ix2 ? 1 : -1, sy = iy1 < iy2 ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      pset(ix1, iy1, c);
      if (thick > 1) { pset(ix1 + 1, iy1, c); pset(ix1, iy1 + 1, c); }
      if (ix1 === ix2 && iy1 === iy2) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; ix1 += sx; }
      if (e2 < dx) { err += dx; iy1 += sy; }
    }
  }
  function commit(w = 2) {
    if (lx1 < lx0) return;
    const x0 = Math.max(0, lx0 - w), y0 = Math.max(0, ly0 - w);
    const x1 = Math.min(S - 1, lx1 + w), y1 = Math.min(S - 1, ly1 + w);
    for (let j = y0; j <= y1; j++) {
      const r = j * S;
      for (let i = x0; i <= x1; i++) {
        const idx = r + i;
        if (lay[idx]) { tmp[idx] = lay[idx]; continue; }
        let hit = false;
        if ((i > 0 && lay[idx - 1]) || (i < S - 1 && lay[idx + 1]) || (j > 0 && lay[idx - S]) || (j < S - 1 && lay[idx + S])) hit = true;
        else if (w >= 2) {
          for (let dy = -2; dy <= 2 && !hit; dy++) {
            const ny = j + dy; if (ny < 0 || ny >= S) continue;
            const nr = ny * S;
            for (let dx = -2; dx <= 2; dx++) {
              if (Math.abs(dx) + Math.abs(dy) > 2) continue;
              const nx = i + dx;
              if (nx >= 0 && nx < S && lay[nr + nx]) { hit = true; break; }
            }
          }
        }
        if (hit) tmp[idx] = 2;
      }
    }
    for (let j = y0; j <= y1; j++) {
      const r = j * S;
      for (let i = x0; i <= x1; i++) {
        const idx = r + i;
        if (tmp[idx]) { grid[idx] = tmp[idx]; tmp[idx] = 0; }
        lay[idx] = 0;
      }
    }
    lx0 = S; ly0 = S; lx1 = -1; ly1 = -1;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    grid.fill(0);

    const jog = Math.round(Math.abs(Math.sin(ph * 2)) * 3.0);
    const step = Math.round(Math.sin(ph * 2) * 4.0);
    const blink = t >= 22 && t <= 24;
    const cx = 86, hy = 52 - jog;

    // 1. Huge boxy green delivery backpack mounted on left (back)!
    poly([[cx - 48, hy + 18], [cx - 12, hy + 18], [cx - 12, hy + 60], [cx - 48, hy + 60]], (u, v, x, y) => {
      if (v > 0.7 && v < 0.8) return 1;
      if (v > 0.25 && v < 0.34) return 1;
      if (u < 0.14) return tone(4, x, y);
      return hatch(7.5, x, y, -1);
    });
    line(cx - 48, hy + 28, cx - 12, hy + 28, 2, 1);
    commit(2);

    // 2. Dark jogging pants & sneakers
    cap(cx + 8, hy + 56, cx + 10 + step, hy + 72, 6.2, (u, d, dx, dy, x, y) => hatch(11.6, x, y, 1));
    ell(cx + 12 + step, hy + 76, 8.2, 4.2, (nx, ny) => ny > 0.3 ? 1 : 2);
    cap(cx - 8, hy + 56, cx - 10 - step, hy + 72, 6.2, (u, d, dx, dy, x, y) => hatch(11, x, y, -1));
    ell(cx - 8 - step, hy + 76, 8.2, 4.2, (nx, ny) => ny > 0.3 ? 1 : 2);
    commit(2);

    // 3. Green delivery jacket with white zipper & reflective strip + backpack straps
    poly([[cx - 17, hy + 22], [cx + 17, hy + 22], [cx + 19, hy + 58], [cx - 19, hy + 58]], (u, v, x, y) => {
      if (v > 0.65 && v < 0.75) return 1;
      if (Math.abs(u - 0.54) < 0.08) return 1;
      return hatch(7.2, x, y, 1);
    });
    line(cx - 12, hy + 22, cx - 12, hy + 54, 2, 2);
    line(cx + 10, hy + 22, cx + 10, hy + 54, 2, 2);
    commit(2);

    // 4. Jogging arms
    cap(cx + 16, hy + 28, cx + 27 - step * 0.6, hy + 44, 5.2, (u, d, dx, dy, x, y) => hatch(7.5, x, y, 1));
    ell(cx + 28 - step * 0.6, hy + 46, 4.6, 4.2, 1);
    cap(cx - 16, hy + 28, cx - 22 + step * 0.6, hy + 46, 5.2, (u, d, dx, dy, x, y) => hatch(7.2, x, y, -1));
    ell(cx - 23 + step * 0.6, hy + 48, 4.6, 4.2, 1);
    commit(2);

    // 5. Cheerful face inside helmet
    ell(cx + 2, hy + 3, 21.0, 18.8, (nx, ny, nd, x, y) => (nx > 0.68 || ny > 0.72) ? tone(3, x, y) : 1);
    commit(2);
    if (blink) {
      for (let i = -8; i <= -1; i++) gset(cx + i, hy + 5, 2);
      for (let i = 6; i <= 13; i++) gset(cx + i, hy + 5, 2);
    } else {
      for (const [ex, rw] of [[cx - 4, 4.0], [cx + 9, 3.6]]) {
        ell(ex, hy + 5, rw, 4.8, (nx, ny, nd, x, y) => {
          if (ny < -0.45) return 2;
          if (Math.abs(nx) < 0.7 && ny > -0.5) {
            if (ny < 0 && nx < 0 && Math.hypot(nx + 0.2, ny + 0.2) < 0.35) return 1;
            return 2;
          }
          return 1;
        });
      }
      commit(0);
    }
    for (let i = -1; i <= 6; i++) gset(cx + i, hy + 13 + (i === -1 || i === 6 ? -1 : 0), 2);

    // 6. Crisp white safety helmet with green racing stripe & raised dark visor lip!
    ell(cx, hy - 7, 25.5, 20.5, (nx, ny, nd, x, y) => {
      if (ny > 0.28) return 0;
      if (Math.abs(nx) < 0.24) return hatch(6.5, x, y, 1);
      if (nx < -0.35 && ny < -0.2) return 1;
      return tone(2, x, y);
    });
    poly([[cx - 16, hy - 9], [cx + 25, hy - 9], [cx + 27, hy - 1], [cx - 16, hy - 1]], (u, v, x, y) => (v < 0.35 && u > 0.2 && u < 0.6) ? 1 : hatch(12, x, y, 1));
    commit(2);

    for (let i = 0; i < grid.length; i++) {
      const v = grid[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deliveryrider_mono;
},
function(){
const nurse_mono = (() => {
  // 看護師　12fps・48コマ　1bit版画調
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const grid = new Uint8Array(S * S);
  const lay = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  let lx0 = S, ly0 = S, lx1 = -1, ly1 = -1;

  function bayer(x, y) { return B4[((y & 3) << 2) | (x & 3)]; }
  function tone(d, x, y) { return bayer(x, y) < d ? 2 : 1; }
  function hatch(d, x, y, dir = 1) {
    const v = ((x + dir * y) % 4 + 4) & 3;
    if (d >= 12) return bayer(x, y) < d ? 2 : 1;
    if (d >= 8) return (v === 0 || bayer(x, y) < d - 4) ? 2 : 1;
    return v === 0 && bayer(x, y) < d * 2.5 ? 2 : 1;
  }
  function pset(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= S || iy >= S) return;
    lay[iy * S + ix] = c;
    if (ix < lx0) lx0 = ix; if (ix > lx1) lx1 = ix;
    if (iy < ly0) ly0 = iy; if (iy > ly1) ly1 = iy;
  }
  function gset(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 0 && iy >= 0 && ix < S && iy < S) grid[iy * S + ix] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx)), x1 = Math.min(S - 1, Math.ceil(cx + rx));
    const y0 = Math.max(0, Math.floor(cy - ry)), y1 = Math.min(S - 1, Math.ceil(cy + ry));
    const isFn = typeof fn === "function";
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, nd = nx * nx + ny * ny;
        if (nd <= 1.0) {
          const c = isFn ? fn(nx, ny, nd, i, j) : fn;
          if (c) { lay[j * S + i] = c; if (i < lx0) lx0 = i; if (i > lx1) lx1 = i; if (j < ly0) ly0 = j; if (j > ly1) ly1 = j; }
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, rad, fn) {
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const x0 = Math.max(0, Math.floor(Math.min(x1, x2) - rad)), xm = Math.min(S - 1, Math.ceil(Math.max(x1, x2) + rad));
    const y0 = Math.max(0, Math.floor(Math.min(y1, y2) - rad)), ym = Math.min(S - 1, Math.ceil(Math.max(y1, y2) + rad));
    const isFn = typeof fn === "function";
    for (let j = y0; j <= ym; j++) {
      for (let i = x0; i <= xm; i++) {
        const u = l2 > 0 ? Math.max(0, Math.min(1, ((i - x1) * bx + (j - y1) * by) / l2)) : 0;
        const dx = i - (x1 + bx * u), dy = j - (y1 + by * u), d = Math.hypot(dx, dy);
        if (d <= rad) {
          const c = isFn ? fn(u, d / Math.max(0.5, rad), dx, dy, i, j) : fn;
          if (c) { lay[j * S + i] = c; if (i < lx0) lx0 = i; if (i > lx1) lx1 = i; if (j < ly0) ly0 = j; if (j > ly1) ly1 = j; }
        }
      }
    }
  }
  function poly(pts, fn) {
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let k = 0; k < pts.length; k++) {
      const p = pts[k];
      if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1];
    }
    const x0 = Math.max(0, Math.floor(minX)), x1 = Math.min(S - 1, Math.ceil(maxX));
    const y0 = Math.max(0, Math.floor(minY)), y1 = Math.min(S - 1, Math.ceil(maxY));
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    const isFn = typeof fn === "function";
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        let inside = false;
        for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
          const xa = pts[a][0], ya = pts[a][1], xb = pts[b][0], yb = pts[b][1];
          if ((ya > j) !== (yb > j) && i < (xb - xa) * (j - ya) / (yb - ya) + xa) inside = !inside;
        }
        if (inside) {
          const c = isFn ? fn((i - minX) / w, (j - minY) / h, i, j) : fn;
          if (c) { lay[j * S + i] = c; if (i < lx0) lx0 = i; if (i > lx1) lx1 = i; if (j < ly0) ly0 = j; if (j > ly1) ly1 = j; }
        }
      }
    }
  }
  function line(x1, y1, x2, y2, c, thick = 1) {
    let ix1 = Math.round(x1), iy1 = Math.round(y1);
    const ix2 = Math.round(x2), iy2 = Math.round(y2);
    const dx = Math.abs(ix2 - ix1), dy = Math.abs(iy2 - iy1);
    const sx = ix1 < ix2 ? 1 : -1, sy = iy1 < iy2 ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      pset(ix1, iy1, c);
      if (thick > 1) { pset(ix1 + 1, iy1, c); pset(ix1, iy1 + 1, c); }
      if (ix1 === ix2 && iy1 === iy2) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; ix1 += sx; }
      if (e2 < dx) { err += dx; iy1 += sy; }
    }
  }
  function commit(w = 2) {
    if (lx1 < lx0) return;
    const x0 = Math.max(0, lx0 - w), y0 = Math.max(0, ly0 - w);
    const x1 = Math.min(S - 1, lx1 + w), y1 = Math.min(S - 1, ly1 + w);
    for (let j = y0; j <= y1; j++) {
      const r = j * S;
      for (let i = x0; i <= x1; i++) {
        const idx = r + i;
        if (lay[idx]) { tmp[idx] = lay[idx]; continue; }
        let hit = false;
        if ((i > 0 && lay[idx - 1]) || (i < S - 1 && lay[idx + 1]) || (j > 0 && lay[idx - S]) || (j < S - 1 && lay[idx + S])) hit = true;
        else if (w >= 2) {
          for (let dy = -2; dy <= 2 && !hit; dy++) {
            const ny = j + dy; if (ny < 0 || ny >= S) continue;
            const nr = ny * S;
            for (let dx = -2; dx <= 2; dx++) {
              if (Math.abs(dx) + Math.abs(dy) > 2) continue;
              const nx = i + dx;
              if (nx >= 0 && nx < S && lay[nr + nx]) { hit = true; break; }
            }
          }
        }
        if (hit) tmp[idx] = 2;
      }
    }
    for (let j = y0; j <= y1; j++) {
      const r = j * S;
      for (let i = x0; i <= x1; i++) {
        const idx = r + i;
        if (tmp[idx]) { grid[idx] = tmp[idx]; tmp[idx] = 0; }
        lay[idx] = 0;
      }
    }
    lx0 = S; ly0 = S; lx1 = -1; ly1 = -1;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    grid.fill(0);

    const nod = Math.round(Math.sin(ph) * 2.0);
    const blink = t >= 20 && t <= 22;
    const cx = 82, hy = 56 + nod;

    // 1. Hair bun behind head
    ell(cx - 26, hy - 3, 10.5, 9.5, (nx, ny, nd, x, y) => ny < -0.2 ? tone(5, x, y) : hatch(9.5, x, y, 1));
    commit(2);

    // 2. Neat ankles & white nurse shoes
    cap(cx + 8, hy + 62, cx + 9, hy + 74, 4.4, 1);
    ell(cx + 11, hy + 77, 6.8, 4.0, 1);
    cap(cx - 7, hy + 62, cx - 8, hy + 74, 4.4, 1);
    ell(cx - 6, hy + 77, 6.8, 4.0, 1);
    commit(2);

    // 3. Pale pink A-line scrub dress with white collar & waist sash
    poly([[cx - 14, hy + 22], [cx + 14, hy + 22], [cx + 22, hy + 65], [cx - 22, hy + 65]], (u, v, x, y) => {
      if (v > 0.44 && v < 0.52) return 1;
      return tone(2.8, x, y);
    });
    poly([[cx - 14, hy + 21], [cx + 14, hy + 21], [cx + 9, hy + 29], [cx, hy + 26], [cx - 9, hy + 29]], 1);
    commit(2);

    // 4. Both arms hugging medical clipboard at chest!
    poly([[cx - 8, hy + 29], [cx + 13, hy + 29], [cx + 13, hy + 51], [cx - 8, hy + 51]], (u, v, x, y) => v < 0.14 ? 2 : (u < 0.15 || u > 0.85 || v > 0.86) ? hatch(8.5, x, y, 1) : 1);
    line(cx - 4, hy + 36, cx + 8, hy + 36, 2, 1);
    line(cx - 4, hy + 41, cx + 6, hy + 41, 2, 1);
    cap(cx - 14, hy + 29, cx - 8, hy + 43, 4.8, 1);
    cap(cx + 14, hy + 29, cx + 11, hy + 43, 4.8, 1);
    commit(2);

    // 5. Gentle smiling nurse face
    ell(cx, hy + 1, 21.8, 19.4, (nx, ny, nd, x, y) => (nx > 0.68 || ny > 0.72) ? tone(3, x, y) : 1);
    commit(2);
    if (blink) {
      for (let i = -10; i <= -3; i++) gset(cx + i, hy + 4 - Math.round(Math.sin((i + 10) / 7 * Math.PI) * 1.5), 2);
      for (let i = 5; i <= 12; i++) gset(cx + i, hy + 4 - Math.round(Math.sin((i - 5) / 7 * Math.PI) * 1.5), 2);
    } else {
      for (const [ex, rw] of [[cx - 6, 4.2], [cx + 8, 3.8]]) {
        ell(ex, hy + 3, rw, 5.0, (nx, ny, nd, x, y) => {
          if (ny < -0.42) return 2;
          if (Math.abs(nx) < 0.7 && ny > -0.5) {
            if (ny < 0 && nx < 0 && Math.hypot(nx + 0.22, ny + 0.22) < 0.36) return 1;
            return ny > 0.3 ? tone(6.5, x, y) : 2;
          }
          return 1;
        });
      }
      commit(0);
    }
    for (let i = -2; i <= 5; i++) gset(cx + i, hy + 12 + (i === -2 || i === 5 ? -1 : 0), 2);

    // 6. Soft rounded brown hair & crisp white nurse cap with cross emblem!
    ell(cx - 1, hy - 12, 23.8, 12.2, (nx, ny, nd, x, y) => (ny < -0.22 && ny > -0.48 && nx > -0.5 && nx < 0.3) ? 1 : hatch(9.5, x, y, -1));
    poly([[cx - 23, hy - 10], [cx - 21, hy + 10], [cx - 14, hy + 8], [cx - 14, hy - 9]], (u, v, x, y) => hatch(9.2, x, y, 1));
    poly([[cx - 12, hy - 17], [cx - 5, hy - 5], [cx + 2, hy - 16]], (u, v, x, y) => hatch(9.5, x, y, 1));
    poly([[cx + 2, hy - 16], [cx + 9, hy - 5], [cx + 16, hy - 15]], (u, v, x, y) => hatch(9.8, x, y, 1));
    // Crisp white nurse cap + cross
    poly([[cx - 16, hy - 20], [cx - 12, hy - 34], [cx + 13, hy - 34], [cx + 17, hy - 20]], 1);
    line(cx + 1, hy - 31, cx + 1, hy - 23, 2, 2);
    line(cx - 3, hy - 27, cx + 5, hy - 27, 2, 2);
    commit(2);

    for (let i = 0; i < grid.length; i++) {
      const v = grid[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nurse_mono;
},
function(){
const securityguard_mono = (() => {
  // 警備員　12fps・48コマ　1bit版画調
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const grid = new Uint8Array(S * S);
  const lay = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  let lx0 = S, ly0 = S, lx1 = -1, ly1 = -1;

  function bayer(x, y) { return B4[((y & 3) << 2) | (x & 3)]; }
  function tone(d, x, y) { return bayer(x, y) < d ? 2 : 1; }
  function hatch(d, x, y, dir = 1) {
    const v = ((x + dir * y) % 4 + 4) & 3;
    if (d >= 12) return bayer(x, y) < d ? 2 : 1;
    if (d >= 8) return (v === 0 || bayer(x, y) < d - 4) ? 2 : 1;
    return v === 0 && bayer(x, y) < d * 2.5 ? 2 : 1;
  }
  function pset(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= S || iy >= S) return;
    lay[iy * S + ix] = c;
    if (ix < lx0) lx0 = ix; if (ix > lx1) lx1 = ix;
    if (iy < ly0) ly0 = iy; if (iy > ly1) ly1 = iy;
  }
  function gset(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 0 && iy >= 0 && ix < S && iy < S) grid[iy * S + ix] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx)), x1 = Math.min(S - 1, Math.ceil(cx + rx));
    const y0 = Math.max(0, Math.floor(cy - ry)), y1 = Math.min(S - 1, Math.ceil(cy + ry));
    const isFn = typeof fn === "function";
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, nd = nx * nx + ny * ny;
        if (nd <= 1.0) {
          const c = isFn ? fn(nx, ny, nd, i, j) : fn;
          if (c) { lay[j * S + i] = c; if (i < lx0) lx0 = i; if (i > lx1) lx1 = i; if (j < ly0) ly0 = j; if (j > ly1) ly1 = j; }
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, rad, fn) {
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const x0 = Math.max(0, Math.floor(Math.min(x1, x2) - rad)), xm = Math.min(S - 1, Math.ceil(Math.max(x1, x2) + rad));
    const y0 = Math.max(0, Math.floor(Math.min(y1, y2) - rad)), ym = Math.min(S - 1, Math.ceil(Math.max(y1, y2) + rad));
    const isFn = typeof fn === "function";
    for (let j = y0; j <= ym; j++) {
      for (let i = x0; i <= xm; i++) {
        const u = l2 > 0 ? Math.max(0, Math.min(1, ((i - x1) * bx + (j - y1) * by) / l2)) : 0;
        const dx = i - (x1 + bx * u), dy = j - (y1 + by * u), d = Math.hypot(dx, dy);
        if (d <= rad) {
          const c = isFn ? fn(u, d / Math.max(0.5, rad), dx, dy, i, j) : fn;
          if (c) { lay[j * S + i] = c; if (i < lx0) lx0 = i; if (i > lx1) lx1 = i; if (j < ly0) ly0 = j; if (j > ly1) ly1 = j; }
        }
      }
    }
  }
  function poly(pts, fn) {
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let k = 0; k < pts.length; k++) {
      const p = pts[k];
      if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1];
    }
    const x0 = Math.max(0, Math.floor(minX)), x1 = Math.min(S - 1, Math.ceil(maxX));
    const y0 = Math.max(0, Math.floor(minY)), y1 = Math.min(S - 1, Math.ceil(maxY));
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    const isFn = typeof fn === "function";
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        let inside = false;
        for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
          const xa = pts[a][0], ya = pts[a][1], xb = pts[b][0], yb = pts[b][1];
          if ((ya > j) !== (yb > j) && i < (xb - xa) * (j - ya) / (yb - ya) + xa) inside = !inside;
        }
        if (inside) {
          const c = isFn ? fn((i - minX) / w, (j - minY) / h, i, j) : fn;
          if (c) { lay[j * S + i] = c; if (i < lx0) lx0 = i; if (i > lx1) lx1 = i; if (j < ly0) ly0 = j; if (j > ly1) ly1 = j; }
        }
      }
    }
  }
  function line(x1, y1, x2, y2, c, thick = 1) {
    let ix1 = Math.round(x1), iy1 = Math.round(y1);
    const ix2 = Math.round(x2), iy2 = Math.round(y2);
    const dx = Math.abs(ix2 - ix1), dy = Math.abs(iy2 - iy1);
    const sx = ix1 < ix2 ? 1 : -1, sy = iy1 < iy2 ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      pset(ix1, iy1, c);
      if (thick > 1) { pset(ix1 + 1, iy1, c); pset(ix1, iy1 + 1, c); }
      if (ix1 === ix2 && iy1 === iy2) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; ix1 += sx; }
      if (e2 < dx) { err += dx; iy1 += sy; }
    }
  }
  function commit(w = 2) {
    if (lx1 < lx0) return;
    const x0 = Math.max(0, lx0 - w), y0 = Math.max(0, ly0 - w);
    const x1 = Math.min(S - 1, lx1 + w), y1 = Math.min(S - 1, ly1 + w);
    for (let j = y0; j <= y1; j++) {
      const r = j * S;
      for (let i = x0; i <= x1; i++) {
        const idx = r + i;
        if (lay[idx]) { tmp[idx] = lay[idx]; continue; }
        let hit = false;
        if ((i > 0 && lay[idx - 1]) || (i < S - 1 && lay[idx + 1]) || (j > 0 && lay[idx - S]) || (j < S - 1 && lay[idx + S])) hit = true;
        else if (w >= 2) {
          for (let dy = -2; dy <= 2 && !hit; dy++) {
            const ny = j + dy; if (ny < 0 || ny >= S) continue;
            const nr = ny * S;
            for (let dx = -2; dx <= 2; dx++) {
              if (Math.abs(dx) + Math.abs(dy) > 2) continue;
              const nx = i + dx;
              if (nx >= 0 && nx < S && lay[nr + nx]) { hit = true; break; }
            }
          }
        }
        if (hit) tmp[idx] = 2;
      }
    }
    for (let j = y0; j <= y1; j++) {
      const r = j * S;
      for (let i = x0; i <= x1; i++) {
        const idx = r + i;
        if (tmp[idx]) { grid[idx] = tmp[idx]; tmp[idx] = 0; }
        lay[idx] = 0;
      }
    }
    lx0 = S; ly0 = S; lx1 = -1; ly1 = -1;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    grid.fill(0);

    const bob = Math.round(Math.sin(ph) * 1.5);
    const sway = Math.round(Math.sin(ph * 2) * 4.5);
    const blink = t >= 23 && t <= 25;
    const cx = 74, hy = 56 + bob;

    // 1. Navy trousers & black duty shoes
    cap(cx + 8, hy + 56, cx + 10, hy + 72, 6.2, (u, d, dx, dy, x, y) => hatch(11.6, x, y, 1));
    ell(cx + 12, hy + 76, 8.2, 4.2, 2);
    cap(cx - 8, hy + 56, cx - 10, hy + 72, 6.2, (u, d, dx, dy, x, y) => hatch(11.2, x, y, -1));
    ell(cx - 8, hy + 76, 8.2, 4.2, 2);
    commit(2);

    // 2. Navy security uniform with white shirt V, tie, badge, belt & chest radio!
    poly([[cx - 17, hy + 22], [cx + 17, hy + 22], [cx + 18, hy + 58], [cx - 18, hy + 58]], (u, v, x, y) => {
      if (v > 0.72 && v < 0.84) return (u > 0.38 && u < 0.65) ? 1 : 2;
      if (v < 0.36 && Math.abs(u - 0.54) < (0.28 - v * 0.6)) return Math.abs(u - 0.54) < 0.08 ? 2 : 1;
      return hatch(11.2, x, y, 1);
    });
    // Gold badge + shoulder radio with antenna
    ell(cx + 9, hy + 34, 3.0, 3.2, 1);
    poly([[cx - 16, hy + 20], [cx - 9, hy + 20], [cx - 9, hy + 29], [cx - 16, hy + 29]], 2);
    line(cx - 13, hy + 20, cx - 13, hy + 10, 2, 1);
    commit(2);

    // 3. Arms + glowing red traffic baton wand swaying downward-right!
    cap(cx + 16, hy + 28, cx + 25, hy + 46, 5.0, (u, d, dx, dy, x, y) => hatch(11.2, x, y, 1));
    ell(cx + 26, hy + 48, 4.4, 4.2, 1);
    cap(cx + 28, hy + 50, cx + 38 + sway, hy + 68, 3.6, (u, d, dx, dy, x, y) => u < 0.2 ? 2 : (d < 0.5 ? 1 : hatch(7.5, x, y, 1)));
    commit(2);
    if (t % 12 < 6) {
      gset(cx + 43 + sway, hy + 68, 2); gset(cx + 39 + sway, hy + 74, 2);
    }

    cap(cx - 16, hy + 28, cx - 22, hy + 47, 5.0, (u, d, dx, dy, x, y) => hatch(10.8, x, y, -1));
    ell(cx - 23, hy + 49, 4.4, 4.2, 1);
    commit(2);

    // 4. Upright resolute face
    ell(cx, hy + 1, 21.8, 19.4, (nx, ny, nd, x, y) => (nx > 0.68 || ny > 0.72) ? tone(3, x, y) : 1);
    ell(cx - 21, hy + 3, 4.0, 5.0, 1);
    commit(2);
    if (blink) {
      for (let i = -9; i <= -3; i++) gset(cx + i, hy + 4, 2);
      for (let i = 5; i <= 11; i++) gset(cx + i, hy + 4, 2);
    } else {
      for (const [ex, rw] of [[cx - 6, 3.8], [cx + 8, 3.4]]) {
        ell(ex, hy + 3, rw, 4.4, (nx, ny) => ny < -0.1 && nx < -0.1 ? 1 : 2);
      }
      commit(0);
    }
    for (let i = -2; i <= 4; i++) gset(cx + i, hy + 12, 2);

    // 5. Neat dark hair + peaked navy guard cap with gold badge!
    poly([[cx - 23, hy - 10], [cx - 21, hy + 6], [cx - 15, hy + 4], [cx - 15, hy - 9]], (u, v, x, y) => hatch(11.5, x, y, 1));
    poly([[cx - 21, hy - 10], [cx - 24, hy - 28], [cx + 22, hy - 28], [cx + 21, hy - 10]], (u, v, x, y) => v > 0.74 ? 1 : hatch(11.5, x, y, -1));
    poly([[cx - 16, hy - 10], [cx + 26, hy - 10], [cx + 28, hy - 5], [cx - 16, hy - 5]], 2);
    ell(cx + 2, hy - 20, 4.2, 4.2, 1);
    gset(cx + 2, hy - 20, 2);
    commit(2);

    for (let i = 0; i < grid.length; i++) {
      const v = grid[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return securityguard_mono;
},
function(){
const spacecaptain_mono = (() => {
  // 宇宙船長　12fps・48コマ　1bit版画調
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const grid = new Uint8Array(S * S);
  const lay = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  let lx0 = S, ly0 = S, lx1 = -1, ly1 = -1;

  function bayer(x, y) { return B4[((y & 3) << 2) | (x & 3)]; }
  function tone(d, x, y) { return bayer(x, y) < d ? 2 : 1; }
  function hatch(d, x, y, dir = 1) {
    const v = ((x + dir * y) % 4 + 4) & 3;
    if (d >= 12) return bayer(x, y) < d ? 2 : 1;
    if (d >= 8) return (v === 0 || bayer(x, y) < d - 4) ? 2 : 1;
    return v === 0 && bayer(x, y) < d * 2.5 ? 2 : 1;
  }
  function pset(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= S || iy >= S) return;
    lay[iy * S + ix] = c;
    if (ix < lx0) lx0 = ix; if (ix > lx1) lx1 = ix;
    if (iy < ly0) ly0 = iy; if (iy > ly1) ly1 = iy;
  }
  function gset(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 0 && iy >= 0 && ix < S && iy < S) grid[iy * S + ix] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx)), x1 = Math.min(S - 1, Math.ceil(cx + rx));
    const y0 = Math.max(0, Math.floor(cy - ry)), y1 = Math.min(S - 1, Math.ceil(cy + ry));
    const isFn = typeof fn === "function";
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, nd = nx * nx + ny * ny;
        if (nd <= 1.0) {
          const c = isFn ? fn(nx, ny, nd, i, j) : fn;
          if (c) { lay[j * S + i] = c; if (i < lx0) lx0 = i; if (i > lx1) lx1 = i; if (j < ly0) ly0 = j; if (j > ly1) ly1 = j; }
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, rad, fn) {
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const x0 = Math.max(0, Math.floor(Math.min(x1, x2) - rad)), xm = Math.min(S - 1, Math.ceil(Math.max(x1, x2) + rad));
    const y0 = Math.max(0, Math.floor(Math.min(y1, y2) - rad)), ym = Math.min(S - 1, Math.ceil(Math.max(y1, y2) + rad));
    const isFn = typeof fn === "function";
    for (let j = y0; j <= ym; j++) {
      for (let i = x0; i <= xm; i++) {
        const u = l2 > 0 ? Math.max(0, Math.min(1, ((i - x1) * bx + (j - y1) * by) / l2)) : 0;
        const dx = i - (x1 + bx * u), dy = j - (y1 + by * u), d = Math.hypot(dx, dy);
        if (d <= rad) {
          const c = isFn ? fn(u, d / Math.max(0.5, rad), dx, dy, i, j) : fn;
          if (c) { lay[j * S + i] = c; if (i < lx0) lx0 = i; if (i > lx1) lx1 = i; if (j < ly0) ly0 = j; if (j > ly1) ly1 = j; }
        }
      }
    }
  }
  function poly(pts, fn) {
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let k = 0; k < pts.length; k++) {
      const p = pts[k];
      if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1];
    }
    const x0 = Math.max(0, Math.floor(minX)), x1 = Math.min(S - 1, Math.ceil(maxX));
    const y0 = Math.max(0, Math.floor(minY)), y1 = Math.min(S - 1, Math.ceil(maxY));
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    const isFn = typeof fn === "function";
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        let inside = false;
        for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
          const xa = pts[a][0], ya = pts[a][1], xb = pts[b][0], yb = pts[b][1];
          if ((ya > j) !== (yb > j) && i < (xb - xa) * (j - ya) / (yb - ya) + xa) inside = !inside;
        }
        if (inside) {
          const c = isFn ? fn((i - minX) / w, (j - minY) / h, i, j) : fn;
          if (c) { lay[j * S + i] = c; if (i < lx0) lx0 = i; if (i > lx1) lx1 = i; if (j < ly0) ly0 = j; if (j > ly1) ly1 = j; }
        }
      }
    }
  }
  function line(x1, y1, x2, y2, c, thick = 1) {
    let ix1 = Math.round(x1), iy1 = Math.round(y1);
    const ix2 = Math.round(x2), iy2 = Math.round(y2);
    const dx = Math.abs(ix2 - ix1), dy = Math.abs(iy2 - iy1);
    const sx = ix1 < ix2 ? 1 : -1, sy = iy1 < iy2 ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      pset(ix1, iy1, c);
      if (thick > 1) { pset(ix1 + 1, iy1, c); pset(ix1, iy1 + 1, c); }
      if (ix1 === ix2 && iy1 === iy2) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; ix1 += sx; }
      if (e2 < dx) { err += dx; iy1 += sy; }
    }
  }
  function commit(w = 2) {
    if (lx1 < lx0) return;
    const x0 = Math.max(0, lx0 - w), y0 = Math.max(0, ly0 - w);
    const x1 = Math.min(S - 1, lx1 + w), y1 = Math.min(S - 1, ly1 + w);
    for (let j = y0; j <= y1; j++) {
      const r = j * S;
      for (let i = x0; i <= x1; i++) {
        const idx = r + i;
        if (lay[idx]) { tmp[idx] = lay[idx]; continue; }
        let hit = false;
        if ((i > 0 && lay[idx - 1]) || (i < S - 1 && lay[idx + 1]) || (j > 0 && lay[idx - S]) || (j < S - 1 && lay[idx + S])) hit = true;
        else if (w >= 2) {
          for (let dy = -2; dy <= 2 && !hit; dy++) {
            const ny = j + dy; if (ny < 0 || ny >= S) continue;
            const nr = ny * S;
            for (let dx = -2; dx <= 2; dx++) {
              if (Math.abs(dx) + Math.abs(dy) > 2) continue;
              const nx = i + dx;
              if (nx >= 0 && nx < S && lay[nr + nx]) { hit = true; break; }
            }
          }
        }
        if (hit) tmp[idx] = 2;
      }
    }
    for (let j = y0; j <= y1; j++) {
      const r = j * S;
      for (let i = x0; i <= x1; i++) {
        const idx = r + i;
        if (tmp[idx]) { grid[idx] = tmp[idx]; tmp[idx] = 0; }
        lay[idx] = 0;
      }
    }
    lx0 = S; ly0 = S; lx1 = -1; ly1 = -1;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    grid.fill(0);

    const breathe = Math.round(Math.sin(ph) * 2.0);
    const blink = t >= 22 && t <= 24;
    const cx = 78, hy = 52 + breathe;

    // 1. Tall black fleet boots & navy trousers
    cap(cx + 8, hy + 56, cx + 10, hy + 72, 6.2, (u, d, dx, dy, x, y) => hatch(11.6, x, y, 1));
    poly([[cx + 3, hy + 70], [cx + 20, hy + 70], [cx + 22, hy + 78], [cx + 2, hy + 78]], 2);
    cap(cx - 8, hy + 56, cx - 10, hy + 72, 6.2, (u, d, dx, dy, x, y) => hatch(11.2, x, y, -1));
    poly([[cx - 17, hy + 70], [cx, hy + 70], [cx + 1, hy + 78], [cx - 18, hy + 78]], 2);
    commit(2);

    // 2. High-collar crisp white & gold space fleet uniform + double buttons
    poly([[cx - 17, hy + 22], [cx + 17, hy + 22], [cx + 18, hy + 58], [cx - 18, hy + 58]], (u, v, x, y) => {
      if (v > 0.72 && v < 0.84) return hatch(10, x, y, 1);
      if (v < 0.14) return tone(4, x, y);
      return tone(1.5, x, y);
    });
    gset(cx - 4, hy + 34, 2); gset(cx + 6, hy + 34, 2);
    gset(cx - 4, hy + 42, 2); gset(cx + 6, hy + 42, 2);
    // Bold gold shoulder epaulets
    poly([[cx - 24, hy + 22], [cx - 10, hy + 22], [cx - 12, hy + 28], [cx - 26, hy + 28]], (u, v) => v < 0.4 ? 1 : tone(5, u * 12, v * 8));
    poly([[cx + 10, hy + 22], [cx + 24, hy + 22], [cx + 26, hy + 28], [cx + 12, hy + 28]], (u, v) => v < 0.4 ? 1 : tone(5, u * 12, v * 8));
    commit(2);

    // 3. Confident pose: left hand on hip, right arm relaxed
    cap(cx - 17, hy + 28, cx - 28, hy + 40, 5.2, 1);
    cap(cx - 28, hy + 40, cx - 18, hy + 50, 5.0, 1);
    cap(cx + 17, hy + 28, cx + 23, hy + 48, 5.2, 1);
    ell(cx + 24, hy + 50, 4.6, 4.2, 1);
    commit(2);

    // 4. Noble resolute face
    ell(cx, hy + 1, 21.8, 19.4, (nx, ny, nd, x, y) => (nx > 0.68 || ny > 0.72) ? tone(3, x, y) : 1);
    ell(cx - 21, hy + 3, 4.0, 5.0, 1);
    commit(2);
    if (blink) {
      for (let i = -9; i <= -3; i++) gset(cx + i, hy + 4, 2);
      for (let i = 5; i <= 11; i++) gset(cx + i, hy + 4, 2);
    } else {
      for (const [ex, rw] of [[cx - 6, 4.0], [cx + 8, 3.6]]) {
        ell(ex, hy + 3, rw, 4.6, (nx, ny) => ny < -0.1 && nx < -0.1 ? 1 : 2);
      }
      commit(0);
    }
    for (let i = -2; i <= 5; i++) gset(cx + i, hy + 12 + (i >= 4 ? -1 : 0), 2);

    // 5. Swept-back dark auburn captain hair
    ell(cx - 1, hy - 12, 24.4, 13.8, (nx, ny, nd, x, y) => (ny < -0.2 && ny > -0.46 && nx > -0.55 && nx < 0.35) ? 1 : hatch(10.5, x, y, -1));
    poly([[cx - 24, hy - 10], [cx - 22, hy + 6], [cx - 15, hy + 4], [cx - 15, hy - 9]], (u, v, x, y) => hatch(10.2, x, y, 1));
    poly([[cx - 12, hy - 17], [cx - 4, hy - 6], [cx + 4, hy - 16]], (u, v, x, y) => hatch(10.5, x, y, 1));
    poly([[cx + 4, hy - 17], [cx + 12, hy - 6], [cx + 21, hy - 16]], (u, v, x, y) => hatch(10.8, x, y, 1));
    commit(2);

    for (let i = 0; i < grid.length; i++) {
      const v = grid[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return spacecaptain_mono;
},
function(){
const android_mono = (() => {
  // アンドロイド　12fps・48コマ　1bit版画調
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const grid = new Uint8Array(S * S);
  const lay = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  let lx0 = S, ly0 = S, lx1 = -1, ly1 = -1;

  function bayer(x, y) { return B4[((y & 3) << 2) | (x & 3)]; }
  function tone(d, x, y) { return bayer(x, y) < d ? 2 : 1; }
  function hatch(d, x, y, dir = 1) {
    const v = ((x + dir * y) % 4 + 4) & 3;
    if (d >= 12) return bayer(x, y) < d ? 2 : 1;
    if (d >= 8) return (v === 0 || bayer(x, y) < d - 4) ? 2 : 1;
    return v === 0 && bayer(x, y) < d * 2.5 ? 2 : 1;
  }
  function pset(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= S || iy >= S) return;
    lay[iy * S + ix] = c;
    if (ix < lx0) lx0 = ix; if (ix > lx1) lx1 = ix;
    if (iy < ly0) ly0 = iy; if (iy > ly1) ly1 = iy;
  }
  function gset(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 0 && iy >= 0 && ix < S && iy < S) grid[iy * S + ix] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx)), x1 = Math.min(S - 1, Math.ceil(cx + rx));
    const y0 = Math.max(0, Math.floor(cy - ry)), y1 = Math.min(S - 1, Math.ceil(cy + ry));
    const isFn = typeof fn === "function";
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, nd = nx * nx + ny * ny;
        if (nd <= 1.0) {
          const c = isFn ? fn(nx, ny, nd, i, j) : fn;
          if (c) { lay[j * S + i] = c; if (i < lx0) lx0 = i; if (i > lx1) lx1 = i; if (j < ly0) ly0 = j; if (j > ly1) ly1 = j; }
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, rad, fn) {
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const x0 = Math.max(0, Math.floor(Math.min(x1, x2) - rad)), xm = Math.min(S - 1, Math.ceil(Math.max(x1, x2) + rad));
    const y0 = Math.max(0, Math.floor(Math.min(y1, y2) - rad)), ym = Math.min(S - 1, Math.ceil(Math.max(y1, y2) + rad));
    const isFn = typeof fn === "function";
    for (let j = y0; j <= ym; j++) {
      for (let i = x0; i <= xm; i++) {
        const u = l2 > 0 ? Math.max(0, Math.min(1, ((i - x1) * bx + (j - y1) * by) / l2)) : 0;
        const dx = i - (x1 + bx * u), dy = j - (y1 + by * u), d = Math.hypot(dx, dy);
        if (d <= rad) {
          const c = isFn ? fn(u, d / Math.max(0.5, rad), dx, dy, i, j) : fn;
          if (c) { lay[j * S + i] = c; if (i < lx0) lx0 = i; if (i > lx1) lx1 = i; if (j < ly0) ly0 = j; if (j > ly1) ly1 = j; }
        }
      }
    }
  }
  function poly(pts, fn) {
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let k = 0; k < pts.length; k++) {
      const p = pts[k];
      if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1];
    }
    const x0 = Math.max(0, Math.floor(minX)), x1 = Math.min(S - 1, Math.ceil(maxX));
    const y0 = Math.max(0, Math.floor(minY)), y1 = Math.min(S - 1, Math.ceil(maxY));
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    const isFn = typeof fn === "function";
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        let inside = false;
        for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
          const xa = pts[a][0], ya = pts[a][1], xb = pts[b][0], yb = pts[b][1];
          if ((ya > j) !== (yb > j) && i < (xb - xa) * (j - ya) / (yb - ya) + xa) inside = !inside;
        }
        if (inside) {
          const c = isFn ? fn((i - minX) / w, (j - minY) / h, i, j) : fn;
          if (c) { lay[j * S + i] = c; if (i < lx0) lx0 = i; if (i > lx1) lx1 = i; if (j < ly0) ly0 = j; if (j > ly1) ly1 = j; }
        }
      }
    }
  }
  function line(x1, y1, x2, y2, c, thick = 1) {
    let ix1 = Math.round(x1), iy1 = Math.round(y1);
    const ix2 = Math.round(x2), iy2 = Math.round(y2);
    const dx = Math.abs(ix2 - ix1), dy = Math.abs(iy2 - iy1);
    const sx = ix1 < ix2 ? 1 : -1, sy = iy1 < iy2 ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      pset(ix1, iy1, c);
      if (thick > 1) { pset(ix1 + 1, iy1, c); pset(ix1, iy1 + 1, c); }
      if (ix1 === ix2 && iy1 === iy2) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; ix1 += sx; }
      if (e2 < dx) { err += dx; iy1 += sy; }
    }
  }
  function commit(w = 2) {
    if (lx1 < lx0) return;
    const x0 = Math.max(0, lx0 - w), y0 = Math.max(0, ly0 - w);
    const x1 = Math.min(S - 1, lx1 + w), y1 = Math.min(S - 1, ly1 + w);
    for (let j = y0; j <= y1; j++) {
      const r = j * S;
      for (let i = x0; i <= x1; i++) {
        const idx = r + i;
        if (lay[idx]) { tmp[idx] = lay[idx]; continue; }
        let hit = false;
        if ((i > 0 && lay[idx - 1]) || (i < S - 1 && lay[idx + 1]) || (j > 0 && lay[idx - S]) || (j < S - 1 && lay[idx + S])) hit = true;
        else if (w >= 2) {
          for (let dy = -2; dy <= 2 && !hit; dy++) {
            const ny = j + dy; if (ny < 0 || ny >= S) continue;
            const nr = ny * S;
            for (let dx = -2; dx <= 2; dx++) {
              if (Math.abs(dx) + Math.abs(dy) > 2) continue;
              const nx = i + dx;
              if (nx >= 0 && nx < S && lay[nr + nx]) { hit = true; break; }
            }
          }
        }
        if (hit) tmp[idx] = 2;
      }
    }
    for (let j = y0; j <= y1; j++) {
      const r = j * S;
      for (let i = x0; i <= x1; i++) {
        const idx = r + i;
        if (tmp[idx]) { grid[idx] = tmp[idx]; tmp[idx] = 0; }
        lay[idx] = 0;
      }
    }
    lx0 = S; ly0 = S; lx1 = -1; ly1 = -1;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    grid.fill(0);

    const pulse = (Math.sin(ph * 2) > 0.2);
    const bob = Math.round(Math.sin(ph) * 2.0);
    const blink = t >= 23 && t <= 25;
    const cx = 78, hy = 52 + bob;

    // 1. Futuristic white & grey bodysuit legs & sleek boots
    cap(cx + 8, hy + 56, cx + 10, hy + 72, 5.8, (u, d, dx, dy, x, y) => u > 0.5 ? tone(4.5, x, y) : 1);
    ell(cx + 12, hy + 76, 8.0, 4.2, (nx, ny, nd, x, y) => tone(5, x, y));
    cap(cx - 8, hy + 56, cx - 10, hy + 72, 5.8, (u, d, dx, dy, x, y) => u > 0.5 ? tone(4.0, x, y) : 1);
    ell(cx - 8, hy + 76, 8.0, 4.2, (nx, ny, nd, x, y) => tone(4.5, x, y));
    commit(2);

    // 2. Smooth white & grey futuristic torso with glowing chest core line
    poly([[cx - 16, hy + 22], [cx + 16, hy + 22], [cx + 16, hy + 58], [cx - 16, hy + 58]], (u, v, x, y) => {
      if (v < 0.16) return tone(5.5, x, y);
      if (v > 0.4 && v < 0.48) return pulse ? 1 : 2;
      if (u < 0.18 || u > 0.82) return tone(4.5, x, y);
      return 1;
    });
    line(cx - 12, hy + 36, cx + 12, hy + 36, 2, 1);
    commit(2);

    // 3. Sleek segmented arms
    cap(cx + 16, hy + 27, cx + 22, hy + 47, 4.8, (u, d, dx, dy, x, y) => u > 0.3 && u < 0.46 ? tone(5, x, y) : 1);
    ell(cx + 23, hy + 50, 4.4, 4.2, 1);
    cap(cx - 16, hy + 27, cx - 22, hy + 47, 4.8, (u, d, dx, dy, x, y) => u > 0.3 && u < 0.46 ? tone(4.5, x, y) : 1);
    ell(cx - 23, hy + 50, 4.4, 4.2, 1);
    commit(2);

    // 4. Serene android face + glowing cheek cyber lines
    ell(cx, hy + 1, 21.6, 19.4, (nx, ny, nd, x, y) => (nx > 0.68 || ny > 0.72) ? tone(3, x, y) : 1);
    commit(2);
    if (blink) {
      for (let i = -9; i <= -3; i++) gset(cx + i, hy + 3, 2);
      for (let i = 5; i <= 11; i++) gset(cx + i, hy + 3, 2);
    } else {
      for (const [ex, rw] of [[cx - 6, 4.0], [cx + 8, 3.6]]) {
        ell(ex, hy + 2, rw, 4.8, (nx, ny, nd, x, y) => {
          if (ny < -0.4) return 2;
          if (Math.abs(nx) < 0.68 && ny > -0.45) return pulse ? (Math.hypot(nx, ny) < 0.45 ? 1 : 2) : 2;
          return 1;
        });
      }
      commit(0);
    }
    // Pulsing cyber cheek circuit lines
    line(cx - 14, hy + 9, cx - 9, hy + 9, pulse ? 2 : 1, 1);
    line(cx + 10, hy + 9, cx + 15, hy + 9, pulse ? 2 : 1, 1);
    for (let i = -1; i <= 4; i++) gset(cx + i, hy + 12, 2);

    // 5. Sleek silver-white hair + circular futuristic ear headset ring
    ell(cx - 1, hy - 11, 24.0, 13.8, (nx, ny, nd, x, y) => (ny < -0.25) ? 1 : tone(3.5, x, y));
    poly([[cx - 23, hy - 10], [cx - 21, hy + 10], [cx - 14, hy + 8], [cx - 14, hy - 8]], (u, v, x, y) => tone(3.2, x, y));
    poly([[cx - 12, hy - 17], [cx - 5, hy - 5], [cx + 2, hy - 16]], (u, v, x, y) => tone(3, x, y));
    poly([[cx + 2, hy - 16], [cx + 9, hy - 5], [cx + 16, hy - 15]], (u, v, x, y) => tone(3.5, x, y));
    ell(cx - 21, hy + 2, 5.2, 6.2, (nx, ny, nd) => nd < 0.36 ? 1 : 2);
    commit(2);

    for (let i = 0; i < grid.length; i++) {
      const v = grid[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return android_mono;
},
function(){
const highschooler_mono = (() => {
  // 高校生　12fps・48コマ　1bit版画調
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const grid = new Uint8Array(S * S);
  const lay = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  let lx0 = S, ly0 = S, lx1 = -1, ly1 = -1;

  function bayer(x, y) { return B4[((y & 3) << 2) | (x & 3)]; }
  function tone(d, x, y) { return bayer(x, y) < d ? 2 : 1; }
  function hatch(d, x, y, dir = 1) {
    const v = ((x + dir * y) % 4 + 4) & 3;
    if (d >= 12) return bayer(x, y) < d ? 2 : 1;
    if (d >= 8) return (v === 0 || bayer(x, y) < d - 4) ? 2 : 1;
    return v === 0 && bayer(x, y) < d * 2.5 ? 2 : 1;
  }
  function pset(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= S || iy >= S) return;
    lay[iy * S + ix] = c;
    if (ix < lx0) lx0 = ix; if (ix > lx1) lx1 = ix;
    if (iy < ly0) ly0 = iy; if (iy > ly1) ly1 = iy;
  }
  function gset(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 0 && iy >= 0 && ix < S && iy < S) grid[iy * S + ix] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx)), x1 = Math.min(S - 1, Math.ceil(cx + rx));
    const y0 = Math.max(0, Math.floor(cy - ry)), y1 = Math.min(S - 1, Math.ceil(cy + ry));
    const isFn = typeof fn === "function";
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, nd = nx * nx + ny * ny;
        if (nd <= 1.0) {
          const c = isFn ? fn(nx, ny, nd, i, j) : fn;
          if (c) { lay[j * S + i] = c; if (i < lx0) lx0 = i; if (i > lx1) lx1 = i; if (j < ly0) ly0 = j; if (j > ly1) ly1 = j; }
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, rad, fn) {
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const x0 = Math.max(0, Math.floor(Math.min(x1, x2) - rad)), xm = Math.min(S - 1, Math.ceil(Math.max(x1, x2) + rad));
    const y0 = Math.max(0, Math.floor(Math.min(y1, y2) - rad)), ym = Math.min(S - 1, Math.ceil(Math.max(y1, y2) + rad));
    const isFn = typeof fn === "function";
    for (let j = y0; j <= ym; j++) {
      for (let i = x0; i <= xm; i++) {
        const u = l2 > 0 ? Math.max(0, Math.min(1, ((i - x1) * bx + (j - y1) * by) / l2)) : 0;
        const dx = i - (x1 + bx * u), dy = j - (y1 + by * u), d = Math.hypot(dx, dy);
        if (d <= rad) {
          const c = isFn ? fn(u, d / Math.max(0.5, rad), dx, dy, i, j) : fn;
          if (c) { lay[j * S + i] = c; if (i < lx0) lx0 = i; if (i > lx1) lx1 = i; if (j < ly0) ly0 = j; if (j > ly1) ly1 = j; }
        }
      }
    }
  }
  function poly(pts, fn) {
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let k = 0; k < pts.length; k++) {
      const p = pts[k];
      if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1];
    }
    const x0 = Math.max(0, Math.floor(minX)), x1 = Math.min(S - 1, Math.ceil(maxX));
    const y0 = Math.max(0, Math.floor(minY)), y1 = Math.min(S - 1, Math.ceil(maxY));
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    const isFn = typeof fn === "function";
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        let inside = false;
        for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
          const xa = pts[a][0], ya = pts[a][1], xb = pts[b][0], yb = pts[b][1];
          if ((ya > j) !== (yb > j) && i < (xb - xa) * (j - ya) / (yb - ya) + xa) inside = !inside;
        }
        if (inside) {
          const c = isFn ? fn((i - minX) / w, (j - minY) / h, i, j) : fn;
          if (c) { lay[j * S + i] = c; if (i < lx0) lx0 = i; if (i > lx1) lx1 = i; if (j < ly0) ly0 = j; if (j > ly1) ly1 = j; }
        }
      }
    }
  }
  function line(x1, y1, x2, y2, c, thick = 1) {
    let ix1 = Math.round(x1), iy1 = Math.round(y1);
    const ix2 = Math.round(x2), iy2 = Math.round(y2);
    const dx = Math.abs(ix2 - ix1), dy = Math.abs(iy2 - iy1);
    const sx = ix1 < ix2 ? 1 : -1, sy = iy1 < iy2 ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      pset(ix1, iy1, c);
      if (thick > 1) { pset(ix1 + 1, iy1, c); pset(ix1, iy1 + 1, c); }
      if (ix1 === ix2 && iy1 === iy2) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; ix1 += sx; }
      if (e2 < dx) { err += dx; iy1 += sy; }
    }
  }
  function commit(w = 2) {
    if (lx1 < lx0) return;
    const x0 = Math.max(0, lx0 - w), y0 = Math.max(0, ly0 - w);
    const x1 = Math.min(S - 1, lx1 + w), y1 = Math.min(S - 1, ly1 + w);
    for (let j = y0; j <= y1; j++) {
      const r = j * S;
      for (let i = x0; i <= x1; i++) {
        const idx = r + i;
        if (lay[idx]) { tmp[idx] = lay[idx]; continue; }
        let hit = false;
        if ((i > 0 && lay[idx - 1]) || (i < S - 1 && lay[idx + 1]) || (j > 0 && lay[idx - S]) || (j < S - 1 && lay[idx + S])) hit = true;
        else if (w >= 2) {
          for (let dy = -2; dy <= 2 && !hit; dy++) {
            const ny = j + dy; if (ny < 0 || ny >= S) continue;
            const nr = ny * S;
            for (let dx = -2; dx <= 2; dx++) {
              if (Math.abs(dx) + Math.abs(dy) > 2) continue;
              const nx = i + dx;
              if (nx >= 0 && nx < S && lay[nr + nx]) { hit = true; break; }
            }
          }
        }
        if (hit) tmp[idx] = 2;
      }
    }
    for (let j = y0; j <= y1; j++) {
      const r = j * S;
      for (let i = x0; i <= x1; i++) {
        const idx = r + i;
        if (tmp[idx]) { grid[idx] = tmp[idx]; tmp[idx] = 0; }
        lay[idx] = 0;
      }
    }
    lx0 = S; ly0 = S; lx1 = -1; ly1 = -1;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    grid.fill(0);

    const stretch = Math.round(Math.sin(ph) * 2.5);
    const sway = Math.round(Math.sin(ph * 2) * 2.0);
    const blink = t >= 22 && t <= 24;
    const cx = 82, hy = 52 - stretch;

    // 1. Navy school shoulder bag peeking at back-left hip
    poly([[cx - 38, hy + 42], [cx - 12, hy + 42], [cx - 14, hy + 64], [cx - 40, hy + 64]], (u, v, x, y) => v < 0.25 ? 1 : hatch(11.6, x, y, -1));
    commit(2);

    // 2. Grey school trousers & brown loafers
    cap(cx + 8, hy + 56, cx + 10, hy + 72, 6.2, (u, d, dx, dy, x, y) => tone(5, x, y));
    ell(cx + 12, hy + 76, 8.2, 4.2, (nx, ny, nd, x, y) => hatch(10, x, y, 1));
    cap(cx - 8, hy + 56, cx - 10, hy + 72, 6.2, (u, d, dx, dy, x, y) => tone(4.5, x, y));
    ell(cx - 8, hy + 76, 8.2, 4.2, (nx, ny, nd, x, y) => hatch(9.5, x, y, 1));
    commit(2);

    // 3. Navy blazer, white shirt V, swaying red tie & bag strap
    poly([[cx - 17, hy + 22], [cx + 17, hy + 22], [cx + 18, hy + 58], [cx - 18, hy + 58]], (u, v, x, y) => {
      if (v < 0.36 && Math.abs(u - 0.54) < (0.3 - v * 0.6)) return 1;
      return hatch(11.4, x, y, 1);
    });
    // Crossbody bag strap + swaying red tie
    line(cx + 14, hy + 24, cx - 16, hy + 50, 1, 2);
    poly([[cx + 1, hy + 25], [cx + 5, hy + 25], [cx + 6 + sway, hy + 43], [cx + 3 + sway, hy + 47], [cx + sway, hy + 43]], (u, v, x, y) => hatch(7.8, x, y, 1));
    commit(2);

    // 4. Arms
    cap(cx + 16, hy + 28, cx + 22, hy + 47, 5.0, (u, d, dx, dy, x, y) => hatch(11, x, y, 1));
    ell(cx + 23, hy + 49, 4.4, 4.2, 1);
    cap(cx - 16, hy + 28, cx - 22, hy + 47, 5.0, (u, d, dx, dy, x, y) => hatch(10.8, x, y, -1));
    ell(cx - 23, hy + 49, 4.4, 4.2, 1);
    commit(2);

    // 5. Youthful face
    ell(cx, hy + 1, 21.8, 19.4, (nx, ny, nd, x, y) => (nx > 0.68 || ny > 0.72) ? tone(3, x, y) : 1);
    ell(cx - 21, hy + 3, 4.0, 5.0, 1);
    commit(2);
    if (blink) {
      for (let i = -9; i <= -3; i++) gset(cx + i, hy + 4, 2);
      for (let i = 5; i <= 11; i++) gset(cx + i, hy + 4, 2);
    } else {
      for (const [ex, rw] of [[cx - 6, 4.2], [cx + 8, 3.8]]) {
        ell(ex, hy + 3, rw, 5.0, (nx, ny, nd, x, y) => {
          if (ny < -0.42) return 2;
          if (Math.abs(nx) < 0.7 && ny > -0.5) {
            if (ny < 0 && nx < 0 && Math.hypot(nx + 0.2, ny + 0.2) < 0.35) return 1;
            return ny > 0.3 ? tone(6.5, x, y) : 2;
          }
          return 1;
        });
      }
      commit(0);
    }
    for (let i = -2; i <= 5; i++) gset(cx + i, hy + 12 + (i === -2 || i === 5 ? -1 : 0), 2);

    // 6. Neat short black hair
    ell(cx - 1, hy - 12, 24.4, 13.8, (nx, ny, nd, x, y) => (ny < -0.22 && ny > -0.48 && nx > -0.5 && nx < 0.35) ? 1 : hatch(11.8, x, y, -1));
    poly([[cx - 24, hy - 10], [cx - 22, hy + 8], [cx - 15, hy + 6], [cx - 15, hy - 9]], (u, v, x, y) => hatch(11.5, x, y, 1));
    poly([[cx - 12, hy - 17], [cx - 5, hy - 5], [cx + 2, hy - 16]], (u, v, x, y) => hatch(11.6, x, y, 1));
    poly([[cx + 2, hy - 16], [cx + 9, hy - 5], [cx + 16, hy - 15]], (u, v, x, y) => hatch(11.8, x, y, 1));
    commit(2);

    for (let i = 0; i < grid.length; i++) {
      const v = grid[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return highschooler_mono;
},
function(){
const professor_mono = (() => {
  // 大学教授　12fps・48コマ　1bit版画調
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const grid = new Uint8Array(S * S);
  const lay = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  let lx0 = S, ly0 = S, lx1 = -1, ly1 = -1;

  function bayer(x, y) { return B4[((y & 3) << 2) | (x & 3)]; }
  function tone(d, x, y) { return bayer(x, y) < d ? 2 : 1; }
  function hatch(d, x, y, dir = 1) {
    const v = ((x + dir * y) % 4 + 4) & 3;
    if (d >= 12) return bayer(x, y) < d ? 2 : 1;
    if (d >= 8) return (v === 0 || bayer(x, y) < d - 4) ? 2 : 1;
    return v === 0 && bayer(x, y) < d * 2.5 ? 2 : 1;
  }
  function pset(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= S || iy >= S) return;
    lay[iy * S + ix] = c;
    if (ix < lx0) lx0 = ix; if (ix > lx1) lx1 = ix;
    if (iy < ly0) ly0 = iy; if (iy > ly1) ly1 = iy;
  }
  function gset(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 0 && iy >= 0 && ix < S && iy < S) grid[iy * S + ix] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx)), x1 = Math.min(S - 1, Math.ceil(cx + rx));
    const y0 = Math.max(0, Math.floor(cy - ry)), y1 = Math.min(S - 1, Math.ceil(cy + ry));
    const isFn = typeof fn === "function";
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, nd = nx * nx + ny * ny;
        if (nd <= 1.0) {
          const c = isFn ? fn(nx, ny, nd, i, j) : fn;
          if (c) { lay[j * S + i] = c; if (i < lx0) lx0 = i; if (i > lx1) lx1 = i; if (j < ly0) ly0 = j; if (j > ly1) ly1 = j; }
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, rad, fn) {
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const x0 = Math.max(0, Math.floor(Math.min(x1, x2) - rad)), xm = Math.min(S - 1, Math.ceil(Math.max(x1, x2) + rad));
    const y0 = Math.max(0, Math.floor(Math.min(y1, y2) - rad)), ym = Math.min(S - 1, Math.ceil(Math.max(y1, y2) + rad));
    const isFn = typeof fn === "function";
    for (let j = y0; j <= ym; j++) {
      for (let i = x0; i <= xm; i++) {
        const u = l2 > 0 ? Math.max(0, Math.min(1, ((i - x1) * bx + (j - y1) * by) / l2)) : 0;
        const dx = i - (x1 + bx * u), dy = j - (y1 + by * u), d = Math.hypot(dx, dy);
        if (d <= rad) {
          const c = isFn ? fn(u, d / Math.max(0.5, rad), dx, dy, i, j) : fn;
          if (c) { lay[j * S + i] = c; if (i < lx0) lx0 = i; if (i > lx1) lx1 = i; if (j < ly0) ly0 = j; if (j > ly1) ly1 = j; }
        }
      }
    }
  }
  function poly(pts, fn) {
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let k = 0; k < pts.length; k++) {
      const p = pts[k];
      if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1];
    }
    const x0 = Math.max(0, Math.floor(minX)), x1 = Math.min(S - 1, Math.ceil(maxX));
    const y0 = Math.max(0, Math.floor(minY)), y1 = Math.min(S - 1, Math.ceil(maxY));
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    const isFn = typeof fn === "function";
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        let inside = false;
        for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
          const xa = pts[a][0], ya = pts[a][1], xb = pts[b][0], yb = pts[b][1];
          if ((ya > j) !== (yb > j) && i < (xb - xa) * (j - ya) / (yb - ya) + xa) inside = !inside;
        }
        if (inside) {
          const c = isFn ? fn((i - minX) / w, (j - minY) / h, i, j) : fn;
          if (c) { lay[j * S + i] = c; if (i < lx0) lx0 = i; if (i > lx1) lx1 = i; if (j < ly0) ly0 = j; if (j > ly1) ly1 = j; }
        }
      }
    }
  }
  function line(x1, y1, x2, y2, c, thick = 1) {
    let ix1 = Math.round(x1), iy1 = Math.round(y1);
    const ix2 = Math.round(x2), iy2 = Math.round(y2);
    const dx = Math.abs(ix2 - ix1), dy = Math.abs(iy2 - iy1);
    const sx = ix1 < ix2 ? 1 : -1, sy = iy1 < iy2 ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      pset(ix1, iy1, c);
      if (thick > 1) { pset(ix1 + 1, iy1, c); pset(ix1, iy1 + 1, c); }
      if (ix1 === ix2 && iy1 === iy2) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; ix1 += sx; }
      if (e2 < dx) { err += dx; iy1 += sy; }
    }
  }
  function commit(w = 2) {
    if (lx1 < lx0) return;
    const x0 = Math.max(0, lx0 - w), y0 = Math.max(0, ly0 - w);
    const x1 = Math.min(S - 1, lx1 + w), y1 = Math.min(S - 1, ly1 + w);
    for (let j = y0; j <= y1; j++) {
      const r = j * S;
      for (let i = x0; i <= x1; i++) {
        const idx = r + i;
        if (lay[idx]) { tmp[idx] = lay[idx]; continue; }
        let hit = false;
        if ((i > 0 && lay[idx - 1]) || (i < S - 1 && lay[idx + 1]) || (j > 0 && lay[idx - S]) || (j < S - 1 && lay[idx + S])) hit = true;
        else if (w >= 2) {
          for (let dy = -2; dy <= 2 && !hit; dy++) {
            const ny = j + dy; if (ny < 0 || ny >= S) continue;
            const nr = ny * S;
            for (let dx = -2; dx <= 2; dx++) {
              if (Math.abs(dx) + Math.abs(dy) > 2) continue;
              const nx = i + dx;
              if (nx >= 0 && nx < S && lay[nr + nx]) { hit = true; break; }
            }
          }
        }
        if (hit) tmp[idx] = 2;
      }
    }
    for (let j = y0; j <= y1; j++) {
      const r = j * S;
      for (let i = x0; i <= x1; i++) {
        const idx = r + i;
        if (tmp[idx]) { grid[idx] = tmp[idx]; tmp[idx] = 0; }
        lay[idx] = 0;
      }
    }
    lx0 = S; ly0 = S; lx1 = -1; ly1 = -1;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    grid.fill(0);

    const push = Math.round(Math.max(0, Math.sin(ph)) * 3.0);
    const blink = t >= 26 && t <= 29;
    const cx = 82, hy = 52;

    // 1. Thick green hardcover book tucked under left arm!
    poly([[cx - 34, hy + 34], [cx - 14, hy + 34], [cx - 14, hy + 62], [cx - 34, hy + 62]], (u, v, x, y) => (u > 0.78) ? 1 : hatch(7.8, x, y, -1));
    line(cx - 30, hy + 42, cx - 22, hy + 42, 1, 1);
    commit(2);

    // 2. Dark trousers & brown oxfords
    cap(cx + 8, hy + 56, cx + 10, hy + 72, 6.2, (u, d, dx, dy, x, y) => hatch(11.6, x, y, 1));
    ell(cx + 12, hy + 76, 8.2, 4.2, (nx, ny, nd, x, y) => hatch(10.5, x, y, 1));
    cap(cx - 8, hy + 56, cx - 10, hy + 72, 6.2, (u, d, dx, dy, x, y) => hatch(11.2, x, y, -1));
    ell(cx - 8, hy + 76, 8.2, 4.2, (nx, ny, nd, x, y) => hatch(10, x, y, 1));
    commit(2);

    // 3. Brown tweed jacket (checker herringbone engraving!) over white shirt & bowtie
    poly([[cx - 18, hy + 22], [cx + 18, hy + 22], [cx + 19, hy + 58], [cx - 19, hy + 58]], (u, v, x, y) => {
      if (v < 0.36 && Math.abs(u - 0.54) < (0.3 - v * 0.6)) return 1;
      return ((x + y) % 5 === 0 || (x - y) % 7 === 0) ? 2 : tone(4.5, x, y);
    });
    poly([[cx - 3, hy + 24], [cx + 7, hy + 28], [cx + 7, hy + 23], [cx - 3, hy + 29]], 2);
    commit(2);

    // 4. Right hand pushing up glasses subtly!
    cap(cx + 16, hy + 28, cx + 24 - push, hy + 16 - push * 2, 5.0, (u, d, dx, dy, x, y) => hatch(8.5, x, y, 1));
    ell(cx + 22 - push, hy + 14 - push * 2, 4.2, 4.0, 1);
    cap(cx - 16, hy + 28, cx - 22, hy + 46, 5.0, (u, d, dx, dy, x, y) => hatch(8.2, x, y, -1));
    commit(2);

    // 5. Kindly face, white mustache & round glasses!
    ell(cx, hy + 1, 21.8, 19.4, (nx, ny, nd, x, y) => (nx > 0.68 || ny > 0.72) ? tone(3, x, y) : 1);
    commit(2);
    if (blink) {
      for (let i = -9; i <= -3; i++) gset(cx + i, hy + 3 - push, 2);
      for (let i = 5; i <= 11; i++) gset(cx + i, hy + 3 - push, 2);
    } else {
      ell(cx - 6, hy + 3, 3.0, 3.4, 2);
      ell(cx + 8, hy + 3, 2.8, 3.4, 2);
    }
    // Round dark glasses shifting upward subtly on push
    for (const gx of [cx - 6, cx + 8]) {
      for (let a = 0; a < 20; a++) {
        const ang = a / 20 * Math.PI * 2;
        gset(gx + Math.round(Math.cos(ang) * 6.0), hy + 3 - push + Math.round(Math.sin(ang) * 6.0), 2);
      }
      gset(gx - 3, hy - push, 1);
    }
    // Fluffy white mustache
    ell(cx - 3, hy + 12, 6.2, 3.0, 1);
    ell(cx + 7, hy + 12, 6.2, 3.0, 1);
    commit(1);

    // 6. Fluffy white professor hair
    ell(cx - 1, hy - 13, 25.0, 13.0, (nx, ny, nd, x, y) => ny < -0.25 ? 1 : tone(2.5, x, y));
    ell(cx - 21, hy - 2, 6.5, 9.5, 1);
    ell(cx + 21, hy - 4, 5.2, 7.5, 1);
    commit(2);

    for (let i = 0; i < grid.length; i++) {
      const v = grid[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return professor_mono;
},
function(){
const pilot_mono = (() => {
  // パイロット　12fps・48コマ　1bit版画調
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const grid = new Uint8Array(S * S);
  const lay = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  let lx0 = S, ly0 = S, lx1 = -1, ly1 = -1;

  function bayer(x, y) { return B4[((y & 3) << 2) | (x & 3)]; }
  function tone(d, x, y) { return bayer(x, y) < d ? 2 : 1; }
  function hatch(d, x, y, dir = 1) {
    const v = ((x + dir * y) % 4 + 4) & 3;
    if (d >= 12) return bayer(x, y) < d ? 2 : 1;
    if (d >= 8) return (v === 0 || bayer(x, y) < d - 4) ? 2 : 1;
    return v === 0 && bayer(x, y) < d * 2.5 ? 2 : 1;
  }
  function pset(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= S || iy >= S) return;
    lay[iy * S + ix] = c;
    if (ix < lx0) lx0 = ix; if (ix > lx1) lx1 = ix;
    if (iy < ly0) ly0 = iy; if (iy > ly1) ly1 = iy;
  }
  function gset(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 0 && iy >= 0 && ix < S && iy < S) grid[iy * S + ix] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx)), x1 = Math.min(S - 1, Math.ceil(cx + rx));
    const y0 = Math.max(0, Math.floor(cy - ry)), y1 = Math.min(S - 1, Math.ceil(cy + ry));
    const isFn = typeof fn === "function";
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, nd = nx * nx + ny * ny;
        if (nd <= 1.0) {
          const c = isFn ? fn(nx, ny, nd, i, j) : fn;
          if (c) { lay[j * S + i] = c; if (i < lx0) lx0 = i; if (i > lx1) lx1 = i; if (j < ly0) ly0 = j; if (j > ly1) ly1 = j; }
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, rad, fn) {
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const x0 = Math.max(0, Math.floor(Math.min(x1, x2) - rad)), xm = Math.min(S - 1, Math.ceil(Math.max(x1, x2) + rad));
    const y0 = Math.max(0, Math.floor(Math.min(y1, y2) - rad)), ym = Math.min(S - 1, Math.ceil(Math.max(y1, y2) + rad));
    const isFn = typeof fn === "function";
    for (let j = y0; j <= ym; j++) {
      for (let i = x0; i <= xm; i++) {
        const u = l2 > 0 ? Math.max(0, Math.min(1, ((i - x1) * bx + (j - y1) * by) / l2)) : 0;
        const dx = i - (x1 + bx * u), dy = j - (y1 + by * u), d = Math.hypot(dx, dy);
        if (d <= rad) {
          const c = isFn ? fn(u, d / Math.max(0.5, rad), dx, dy, i, j) : fn;
          if (c) { lay[j * S + i] = c; if (i < lx0) lx0 = i; if (i > lx1) lx1 = i; if (j < ly0) ly0 = j; if (j > ly1) ly1 = j; }
        }
      }
    }
  }
  function poly(pts, fn) {
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let k = 0; k < pts.length; k++) {
      const p = pts[k];
      if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1];
    }
    const x0 = Math.max(0, Math.floor(minX)), x1 = Math.min(S - 1, Math.ceil(maxX));
    const y0 = Math.max(0, Math.floor(minY)), y1 = Math.min(S - 1, Math.ceil(maxY));
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    const isFn = typeof fn === "function";
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        let inside = false;
        for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
          const xa = pts[a][0], ya = pts[a][1], xb = pts[b][0], yb = pts[b][1];
          if ((ya > j) !== (yb > j) && i < (xb - xa) * (j - ya) / (yb - ya) + xa) inside = !inside;
        }
        if (inside) {
          const c = isFn ? fn((i - minX) / w, (j - minY) / h, i, j) : fn;
          if (c) { lay[j * S + i] = c; if (i < lx0) lx0 = i; if (i > lx1) lx1 = i; if (j < ly0) ly0 = j; if (j > ly1) ly1 = j; }
        }
      }
    }
  }
  function line(x1, y1, x2, y2, c, thick = 1) {
    let ix1 = Math.round(x1), iy1 = Math.round(y1);
    const ix2 = Math.round(x2), iy2 = Math.round(y2);
    const dx = Math.abs(ix2 - ix1), dy = Math.abs(iy2 - iy1);
    const sx = ix1 < ix2 ? 1 : -1, sy = iy1 < iy2 ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      pset(ix1, iy1, c);
      if (thick > 1) { pset(ix1 + 1, iy1, c); pset(ix1, iy1 + 1, c); }
      if (ix1 === ix2 && iy1 === iy2) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; ix1 += sx; }
      if (e2 < dx) { err += dx; iy1 += sy; }
    }
  }
  function commit(w = 2) {
    if (lx1 < lx0) return;
    const x0 = Math.max(0, lx0 - w), y0 = Math.max(0, ly0 - w);
    const x1 = Math.min(S - 1, lx1 + w), y1 = Math.min(S - 1, ly1 + w);
    for (let j = y0; j <= y1; j++) {
      const r = j * S;
      for (let i = x0; i <= x1; i++) {
        const idx = r + i;
        if (lay[idx]) { tmp[idx] = lay[idx]; continue; }
        let hit = false;
        if ((i > 0 && lay[idx - 1]) || (i < S - 1 && lay[idx + 1]) || (j > 0 && lay[idx - S]) || (j < S - 1 && lay[idx + S])) hit = true;
        else if (w >= 2) {
          for (let dy = -2; dy <= 2 && !hit; dy++) {
            const ny = j + dy; if (ny < 0 || ny >= S) continue;
            const nr = ny * S;
            for (let dx = -2; dx <= 2; dx++) {
              if (Math.abs(dx) + Math.abs(dy) > 2) continue;
              const nx = i + dx;
              if (nx >= 0 && nx < S && lay[nr + nx]) { hit = true; break; }
            }
          }
        }
        if (hit) tmp[idx] = 2;
      }
    }
    for (let j = y0; j <= y1; j++) {
      const r = j * S;
      for (let i = x0; i <= x1; i++) {
        const idx = r + i;
        if (tmp[idx]) { grid[idx] = tmp[idx]; tmp[idx] = 0; }
        lay[idx] = 0;
      }
    }
    lx0 = S; ly0 = S; lx1 = -1; ly1 = -1;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    grid.fill(0);

    const wave = Math.round(Math.sin(ph * 2) * 4.0);
    const glint = ((t % 32) / 32) * 26 - 13;
    const cx = 74, hy = 56;

    // 1. Navy pilot trousers & dark shoes
    cap(cx + 8, hy + 56, cx + 10, hy + 72, 6.2, (u, d, dx, dy, x, y) => hatch(11.6, x, y, 1));
    ell(cx + 12, hy + 76, 8.2, 4.2, 2);
    cap(cx - 8, hy + 56, cx - 10, hy + 72, 6.2, (u, d, dx, dy, x, y) => hatch(11.2, x, y, -1));
    ell(cx - 8, hy + 76, 8.2, 4.2, 2);
    commit(2);

    // 2. Navy pilot jacket with white shirt V, gold wing badge, epaulets & cuff stripes
    poly([[cx - 17, hy + 22], [cx + 17, hy + 22], [cx + 18, hy + 58], [cx - 18, hy + 58]], (u, v, x, y) => {
      if (v < 0.36 && Math.abs(u - 0.54) < (0.3 - v * 0.6)) return Math.abs(u - 0.54) < 0.08 ? 2 : 1;
      return hatch(11.4, x, y, 1);
    });
    // Gold wing badge + epaulets
    line(cx + 6, hy + 34, cx + 14, hy + 34, 1, 2);
    line(cx - 19, hy + 23, cx - 11, hy + 23, 1, 2);
    line(cx + 11, hy + 23, cx + 19, hy + 23, 1, 2);
    commit(2);

    // 3. Raised right arm saluting/waving with double cuff stripes!
    cap(cx + 16, hy + 28, cx + 36, hy + 18 - wave, 5.2, (u, d, dx, dy, x, y) => (u > 0.66 && u < 0.78) ? 1 : hatch(11.4, x, y, 1));
    ell(cx + 39, hy + 15 - wave, 5.0, 4.6, 1);
    cap(cx - 16, hy + 28, cx - 22, hy + 47, 5.0, (u, d, dx, dy, x, y) => (u > 0.72 && u < 0.84) ? 1 : hatch(11, x, y, -1));
    ell(cx - 23, hy + 49, 4.4, 4.2, 1);
    commit(2);

    // 4. Cool confident face + black aviator sunglasses with sweeping reflection!
    ell(cx, hy + 1, 21.8, 19.4, (nx, ny, nd, x, y) => (nx > 0.68 || ny > 0.72) ? tone(3, x, y) : 1);
    ell(cx - 21, hy + 3, 4.0, 5.0, 1);
    commit(2);
    // Aviator sunglasses
    ell(cx - 6, hy + 2, 7.6, 6.0, (nx, ny, nd, x, y) => Math.abs((x - cx) + (y - hy) - glint) < 2.2 ? 1 : 2);
    ell(cx + 9, hy + 2, 7.2, 6.0, (nx, ny, nd, x, y) => Math.abs((x - cx) + (y - hy) - glint) < 2.2 ? 1 : 2);
    line(cx + 1, hy, cx + 3, hy, 2, 1);
    commit(0);
    for (let i = -2; i <= 5; i++) gset(cx + i, hy + 12 + (i >= 4 ? -1 : 0), 2);

    // 5. Peaked captain cap with gold braid & crest!
    poly([[cx - 22, hy - 10], [cx - 26, hy - 29], [cx + 25, hy - 29], [cx + 21, hy - 10]], (u, v, x, y) => v > 0.72 ? 1 : hatch(11.6, x, y, -1));
    poly([[cx - 17, hy - 10], [cx + 27, hy - 10], [cx + 29, hy - 5], [cx - 17, hy - 5]], 2);
    line(cx - 4, hy - 21, cx + 6, hy - 21, 1, 2);
    commit(2);

    for (let i = 0; i < grid.length; i++) {
      const v = grid[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pilot_mono;
},
function(){
const designer_mono = (() => {
  // デザイナー　12fps・48コマ　1bit版画調
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const grid = new Uint8Array(S * S);
  const lay = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  let lx0 = S, ly0 = S, lx1 = -1, ly1 = -1;

  function bayer(x, y) { return B4[((y & 3) << 2) | (x & 3)]; }
  function tone(d, x, y) { return bayer(x, y) < d ? 2 : 1; }
  function hatch(d, x, y, dir = 1) {
    const v = ((x + dir * y) % 4 + 4) & 3;
    if (d >= 12) return bayer(x, y) < d ? 2 : 1;
    if (d >= 8) return (v === 0 || bayer(x, y) < d - 4) ? 2 : 1;
    return v === 0 && bayer(x, y) < d * 2.5 ? 2 : 1;
  }
  function pset(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= S || iy >= S) return;
    lay[iy * S + ix] = c;
    if (ix < lx0) lx0 = ix; if (ix > lx1) lx1 = ix;
    if (iy < ly0) ly0 = iy; if (iy > ly1) ly1 = iy;
  }
  function gset(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 0 && iy >= 0 && ix < S && iy < S) grid[iy * S + ix] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx)), x1 = Math.min(S - 1, Math.ceil(cx + rx));
    const y0 = Math.max(0, Math.floor(cy - ry)), y1 = Math.min(S - 1, Math.ceil(cy + ry));
    const isFn = typeof fn === "function";
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, nd = nx * nx + ny * ny;
        if (nd <= 1.0) {
          const c = isFn ? fn(nx, ny, nd, i, j) : fn;
          if (c) { lay[j * S + i] = c; if (i < lx0) lx0 = i; if (i > lx1) lx1 = i; if (j < ly0) ly0 = j; if (j > ly1) ly1 = j; }
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, rad, fn) {
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const x0 = Math.max(0, Math.floor(Math.min(x1, x2) - rad)), xm = Math.min(S - 1, Math.ceil(Math.max(x1, x2) + rad));
    const y0 = Math.max(0, Math.floor(Math.min(y1, y2) - rad)), ym = Math.min(S - 1, Math.ceil(Math.max(y1, y2) + rad));
    const isFn = typeof fn === "function";
    for (let j = y0; j <= ym; j++) {
      for (let i = x0; i <= xm; i++) {
        const u = l2 > 0 ? Math.max(0, Math.min(1, ((i - x1) * bx + (j - y1) * by) / l2)) : 0;
        const dx = i - (x1 + bx * u), dy = j - (y1 + by * u), d = Math.hypot(dx, dy);
        if (d <= rad) {
          const c = isFn ? fn(u, d / Math.max(0.5, rad), dx, dy, i, j) : fn;
          if (c) { lay[j * S + i] = c; if (i < lx0) lx0 = i; if (i > lx1) lx1 = i; if (j < ly0) ly0 = j; if (j > ly1) ly1 = j; }
        }
      }
    }
  }
  function poly(pts, fn) {
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let k = 0; k < pts.length; k++) {
      const p = pts[k];
      if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1];
    }
    const x0 = Math.max(0, Math.floor(minX)), x1 = Math.min(S - 1, Math.ceil(maxX));
    const y0 = Math.max(0, Math.floor(minY)), y1 = Math.min(S - 1, Math.ceil(maxY));
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    const isFn = typeof fn === "function";
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        let inside = false;
        for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
          const xa = pts[a][0], ya = pts[a][1], xb = pts[b][0], yb = pts[b][1];
          if ((ya > j) !== (yb > j) && i < (xb - xa) * (j - ya) / (yb - ya) + xa) inside = !inside;
        }
        if (inside) {
          const c = isFn ? fn((i - minX) / w, (j - minY) / h, i, j) : fn;
          if (c) { lay[j * S + i] = c; if (i < lx0) lx0 = i; if (i > lx1) lx1 = i; if (j < ly0) ly0 = j; if (j > ly1) ly1 = j; }
        }
      }
    }
  }
  function line(x1, y1, x2, y2, c, thick = 1) {
    let ix1 = Math.round(x1), iy1 = Math.round(y1);
    const ix2 = Math.round(x2), iy2 = Math.round(y2);
    const dx = Math.abs(ix2 - ix1), dy = Math.abs(iy2 - iy1);
    const sx = ix1 < ix2 ? 1 : -1, sy = iy1 < iy2 ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      pset(ix1, iy1, c);
      if (thick > 1) { pset(ix1 + 1, iy1, c); pset(ix1, iy1 + 1, c); }
      if (ix1 === ix2 && iy1 === iy2) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; ix1 += sx; }
      if (e2 < dx) { err += dx; iy1 += sy; }
    }
  }
  function commit(w = 2) {
    if (lx1 < lx0) return;
    const x0 = Math.max(0, lx0 - w), y0 = Math.max(0, ly0 - w);
    const x1 = Math.min(S - 1, lx1 + w), y1 = Math.min(S - 1, ly1 + w);
    for (let j = y0; j <= y1; j++) {
      const r = j * S;
      for (let i = x0; i <= x1; i++) {
        const idx = r + i;
        if (lay[idx]) { tmp[idx] = lay[idx]; continue; }
        let hit = false;
        if ((i > 0 && lay[idx - 1]) || (i < S - 1 && lay[idx + 1]) || (j > 0 && lay[idx - S]) || (j < S - 1 && lay[idx + S])) hit = true;
        else if (w >= 2) {
          for (let dy = -2; dy <= 2 && !hit; dy++) {
            const ny = j + dy; if (ny < 0 || ny >= S) continue;
            const nr = ny * S;
            for (let dx = -2; dx <= 2; dx++) {
              if (Math.abs(dx) + Math.abs(dy) > 2) continue;
              const nx = i + dx;
              if (nx >= 0 && nx < S && lay[nr + nx]) { hit = true; break; }
            }
          }
        }
        if (hit) tmp[idx] = 2;
      }
    }
    for (let j = y0; j <= y1; j++) {
      const r = j * S;
      for (let i = x0; i <= x1; i++) {
        const idx = r + i;
        if (tmp[idx]) { grid[idx] = tmp[idx]; tmp[idx] = 0; }
        lay[idx] = 0;
      }
    }
    lx0 = S; ly0 = S; lx1 = -1; ly1 = -1;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    grid.fill(0);

    const tilt = Math.round(Math.sin(ph) * 2.0);
    const fan = Math.sin(ph * 2) * 0.14;
    const blink = t >= 22 && t <= 24;
    const cx = 74, hy = 56 + tilt;

    // 1. Dark trousers & brown shoes
    cap(cx + 8, hy + 56, cx + 10, hy + 72, 6.0, (u, d, dx, dy, x, y) => hatch(11.6, x, y, 1));
    ell(cx + 12, hy + 76, 8.2, 4.2, (nx, ny, nd, x, y) => hatch(10, x, y, 1));
    cap(cx - 8, hy + 56, cx - 10, hy + 72, 6.0, (u, d, dx, dy, x, y) => hatch(11.2, x, y, -1));
    ell(cx - 8, hy + 76, 8.2, 4.2, (nx, ny, nd, x, y) => hatch(9.5, x, y, 1));
    commit(2);

    // 2. Striped shirt under navy creative apron with front pocket!
    poly([[cx - 17, hy + 22], [cx + 17, hy + 22], [cx + 19, hy + 62], [cx - 19, hy + 62]], (u, v, x, y) => {
      if (v < 0.24) return (Math.floor(y / 4) % 2 === 0) ? 1 : 2;
      return hatch(11.2, x, y, 1);
    });
    line(cx - 11, hy + 46, cx + 11, hy + 46, 1, 1);
    line(cx - 11, hy + 55, cx + 11, hy + 55, 1, 1);
    commit(2);

    // 3. Fanned color swatch book (4 distinct cards fanning right!)
    const sx = cx + 22, sy = hy + 42;
    const shades = [1, 4, 8, 12];
    for (let k = 0; k < 4; k++) {
      const ang = -1.25 + k * (0.34 + fan * 0.4);
      const tx = sx + Math.cos(ang) * 28, ty = sy + Math.sin(ang) * 28;
      const nx = -Math.sin(ang) * 5.2, ny = Math.cos(ang) * 5.2;
      poly([[sx - nx * 0.3, sy - ny * 0.3], [tx - nx, ty - ny], [tx + nx, ty + ny], [sx + nx * 0.3, sy + ny * 0.3]], (u, v, x, y) => tone(shades[k], x, y));
      commit(1);
    }
    cap(cx + 14, hy + 28, sx, sy, 4.8, (u, d, dx, dy, x, y) => (Math.floor(x / 4) % 2 === 0) ? 1 : 2);
    ell(sx, sy, 4.4, 4.2, 1);
    cap(cx - 15, hy + 28, cx - 22, hy + 46, 4.8, (u, d, dx, dy, x, y) => (Math.floor(y / 4) % 2 === 0) ? 1 : 2);
    commit(2);

    // 4. Creative face + square black-framed glasses!
    ell(cx, hy + 1, 21.8, 19.4, (nx, ny, nd, x, y) => (nx > 0.68 || ny > 0.72) ? tone(3, x, y) : 1);
    commit(2);
    if (blink) {
      for (let i = -9; i <= -3; i++) gset(cx + i, hy + 3, 2);
      for (let i = 5; i <= 11; i++) gset(cx + i, hy + 3, 2);
    } else {
      ell(cx - 6, hy + 3, 3.2, 3.8, 2);
      ell(cx + 8, hy + 3, 3.0, 3.8, 2);
    }
    // Square glasses
    for (const gx of [cx - 6, cx + 8]) {
      line(gx - 5, hy - 2, gx + 5, hy - 2, 2, 1);
      line(gx - 5, hy + 8, gx + 5, hy + 8, 2, 1);
      line(gx - 5, hy - 2, gx - 5, hy + 8, 2, 1);
      line(gx + 5, hy - 2, gx + 5, hy + 8, 2, 1);
    }
    line(cx - 1, hy + 3, cx + 3, hy + 3, 2, 1);
    for (let i = -2; i <= 5; i++) gset(cx + i, hy + 13, 2);

    // 5. Brown hair + tilted red beret with tiny stem!
    ell(cx - 1, hy - 12, 23.8, 12.0, (nx, ny, nd, x, y) => hatch(9.5, x, y, -1));
    poly([[cx - 23, hy - 10], [cx - 21, hy + 10], [cx - 14, hy + 8], [cx - 14, hy - 9]], (u, v, x, y) => hatch(9.2, x, y, 1));
    ell(cx - 3, hy - 22, 24.5, 11.2, (nx, ny, nd, x, y) => {
      if (ny < -0.35 && nx < 0.2) return tone(4, x, y);
      return hatch(8.2, x, y, 1);
    });
    line(cx - 4, hy - 33, cx - 2, hy - 39, 2, 2);
    commit(2);

    for (let i = 0; i < grid.length; i++) {
      const v = grid[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return designer_mono;
},
function(){
const pharmacist_mono = (() => {
  // 薬剤師　12fps・48コマ　1bit版画調
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const grid = new Uint8Array(S * S);
  const lay = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  let lx0 = S, ly0 = S, lx1 = -1, ly1 = -1;

  function bayer(x, y) { return B4[((y & 3) << 2) | (x & 3)]; }
  function tone(d, x, y) { return bayer(x, y) < d ? 2 : 1; }
  function hatch(d, x, y, dir = 1) {
    const v = ((x + dir * y) % 4 + 4) & 3;
    if (d >= 12) return bayer(x, y) < d ? 2 : 1;
    if (d >= 8) return (v === 0 || bayer(x, y) < d - 4) ? 2 : 1;
    return v === 0 && bayer(x, y) < d * 2.5 ? 2 : 1;
  }
  function pset(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= S || iy >= S) return;
    lay[iy * S + ix] = c;
    if (ix < lx0) lx0 = ix; if (ix > lx1) lx1 = ix;
    if (iy < ly0) ly0 = iy; if (iy > ly1) ly1 = iy;
  }
  function gset(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 0 && iy >= 0 && ix < S && iy < S) grid[iy * S + ix] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx)), x1 = Math.min(S - 1, Math.ceil(cx + rx));
    const y0 = Math.max(0, Math.floor(cy - ry)), y1 = Math.min(S - 1, Math.ceil(cy + ry));
    const isFn = typeof fn === "function";
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, nd = nx * nx + ny * ny;
        if (nd <= 1.0) {
          const c = isFn ? fn(nx, ny, nd, i, j) : fn;
          if (c) { lay[j * S + i] = c; if (i < lx0) lx0 = i; if (i > lx1) lx1 = i; if (j < ly0) ly0 = j; if (j > ly1) ly1 = j; }
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, rad, fn) {
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const x0 = Math.max(0, Math.floor(Math.min(x1, x2) - rad)), xm = Math.min(S - 1, Math.ceil(Math.max(x1, x2) + rad));
    const y0 = Math.max(0, Math.floor(Math.min(y1, y2) - rad)), ym = Math.min(S - 1, Math.ceil(Math.max(y1, y2) + rad));
    const isFn = typeof fn === "function";
    for (let j = y0; j <= ym; j++) {
      for (let i = x0; i <= xm; i++) {
        const u = l2 > 0 ? Math.max(0, Math.min(1, ((i - x1) * bx + (j - y1) * by) / l2)) : 0;
        const dx = i - (x1 + bx * u), dy = j - (y1 + by * u), d = Math.hypot(dx, dy);
        if (d <= rad) {
          const c = isFn ? fn(u, d / Math.max(0.5, rad), dx, dy, i, j) : fn;
          if (c) { lay[j * S + i] = c; if (i < lx0) lx0 = i; if (i > lx1) lx1 = i; if (j < ly0) ly0 = j; if (j > ly1) ly1 = j; }
        }
      }
    }
  }
  function poly(pts, fn) {
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let k = 0; k < pts.length; k++) {
      const p = pts[k];
      if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1];
    }
    const x0 = Math.max(0, Math.floor(minX)), x1 = Math.min(S - 1, Math.ceil(maxX));
    const y0 = Math.max(0, Math.floor(minY)), y1 = Math.min(S - 1, Math.ceil(maxY));
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    const isFn = typeof fn === "function";
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        let inside = false;
        for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
          const xa = pts[a][0], ya = pts[a][1], xb = pts[b][0], yb = pts[b][1];
          if ((ya > j) !== (yb > j) && i < (xb - xa) * (j - ya) / (yb - ya) + xa) inside = !inside;
        }
        if (inside) {
          const c = isFn ? fn((i - minX) / w, (j - minY) / h, i, j) : fn;
          if (c) { lay[j * S + i] = c; if (i < lx0) lx0 = i; if (i > lx1) lx1 = i; if (j < ly0) ly0 = j; if (j > ly1) ly1 = j; }
        }
      }
    }
  }
  function line(x1, y1, x2, y2, c, thick = 1) {
    let ix1 = Math.round(x1), iy1 = Math.round(y1);
    const ix2 = Math.round(x2), iy2 = Math.round(y2);
    const dx = Math.abs(ix2 - ix1), dy = Math.abs(iy2 - iy1);
    const sx = ix1 < ix2 ? 1 : -1, sy = iy1 < iy2 ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      pset(ix1, iy1, c);
      if (thick > 1) { pset(ix1 + 1, iy1, c); pset(ix1, iy1 + 1, c); }
      if (ix1 === ix2 && iy1 === iy2) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; ix1 += sx; }
      if (e2 < dx) { err += dx; iy1 += sy; }
    }
  }
  function commit(w = 2) {
    if (lx1 < lx0) return;
    const x0 = Math.max(0, lx0 - w), y0 = Math.max(0, ly0 - w);
    const x1 = Math.min(S - 1, lx1 + w), y1 = Math.min(S - 1, ly1 + w);
    for (let j = y0; j <= y1; j++) {
      const r = j * S;
      for (let i = x0; i <= x1; i++) {
        const idx = r + i;
        if (lay[idx]) { tmp[idx] = lay[idx]; continue; }
        let hit = false;
        if ((i > 0 && lay[idx - 1]) || (i < S - 1 && lay[idx + 1]) || (j > 0 && lay[idx - S]) || (j < S - 1 && lay[idx + S])) hit = true;
        else if (w >= 2) {
          for (let dy = -2; dy <= 2 && !hit; dy++) {
            const ny = j + dy; if (ny < 0 || ny >= S) continue;
            const nr = ny * S;
            for (let dx = -2; dx <= 2; dx++) {
              if (Math.abs(dx) + Math.abs(dy) > 2) continue;
              const nx = i + dx;
              if (nx >= 0 && nx < S && lay[nr + nx]) { hit = true; break; }
            }
          }
        }
        if (hit) tmp[idx] = 2;
      }
    }
    for (let j = y0; j <= y1; j++) {
      const r = j * S;
      for (let i = x0; i <= x1; i++) {
        const idx = r + i;
        if (tmp[idx]) { grid[idx] = tmp[idx]; tmp[idx] = 0; }
        lay[idx] = 0;
      }
    }
    lx0 = S; ly0 = S; lx1 = -1; ly1 = -1;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    grid.fill(0);

    const raise = Math.round(Math.max(0, Math.sin(ph)) * 5.0);
    const blink = t >= 22 && t <= 24;
    const cx = 74, hy = 52;

    // 1. Dark slacks & clean shoes
    cap(cx + 8, hy + 56, cx + 10, hy + 72, 6.0, (u, d, dx, dy, x, y) => hatch(11.6, x, y, 1));
    ell(cx + 12, hy + 76, 8.2, 4.2, 2);
    cap(cx - 8, hy + 56, cx - 10, hy + 72, 6.0, (u, d, dx, dy, x, y) => hatch(11.2, x, y, -1));
    ell(cx - 8, hy + 76, 8.2, 4.2, 2);
    commit(2);

    // 2. Clean long white lab coat open over light-blue inner shirt + pocket pen
    poly([[cx - 18, hy + 22], [cx + 18, hy + 22], [cx + 21, hy + 66], [cx - 21, hy + 66]], (u, v, x, y) => {
      if (u > 0.36 && u < 0.68 && v < 0.72) return tone(3.5, x, y);
      return tone(1.2, x, y);
    });
    // Lab coat pocket + pen clip
    line(cx - 14, hy + 38, cx - 5, hy + 38, 2, 1);
    line(cx - 10, hy + 33, cx - 10, hy + 38, 2, 1);
    commit(2);

    // 3. Right hand holding small medicine bottle with dark cap & cross label!
    const bx = cx + 31, by = hy + 38 - raise;
    cap(cx + 16, hy + 28, bx - 3, by + 3, 5.0, 1);
    poly([[bx - 5, by - 8], [bx + 6, by - 8], [bx + 6, by + 10], [bx - 5, by + 10]], (u, v) => v < 0.25 ? 2 : 1);
    line(bx + 1, by - 1, bx + 1, by + 5, 2, 1);
    line(bx - 2, by + 2, bx + 4, by + 2, 2, 1);
    commit(2);

    cap(cx - 16, hy + 28, cx - 22, hy + 47, 5.0, 1);
    ell(cx - 23, hy + 49, 4.4, 4.2, 1);
    commit(2);

    // 4. Calm intelligent face
    ell(cx, hy + 1, 21.8, 19.4, (nx, ny, nd, x, y) => (nx > 0.68 || ny > 0.72) ? tone(3, x, y) : 1);
    ell(cx - 21, hy + 3, 4.0, 5.0, 1);
    commit(2);
    if (blink) {
      for (let i = -9; i <= -3; i++) gset(cx + i, hy + 4, 2);
      for (let i = 5; i <= 11; i++) gset(cx + i, hy + 4, 2);
    } else {
      for (const [ex, rw] of [[cx - 6, 4.0], [cx + 8, 3.6]]) {
        ell(ex, hy + 3, rw, 4.6, (nx, ny, nd, x, y) => {
          if (ny < -0.4) return 2;
          if (Math.abs(nx) < 0.7 && ny > -0.45) {
            if (ny < 0 && nx < 0 && Math.hypot(nx + 0.2, ny + 0.2) < 0.35) return 1;
            return 2;
          }
          return 1;
        });
      }
      commit(0);
    }
    for (let i = -2; i <= 5; i++) gset(cx + i, hy + 12 + (i === -2 || i === 5 ? -1 : 0), 2);

    // 5. Neat short black hair
    ell(cx - 1, hy - 12, 24.4, 13.8, (nx, ny, nd, x, y) => (ny < -0.22 && ny > -0.48 && nx > -0.5 && nx < 0.35) ? 1 : hatch(11.6, x, y, -1));
    poly([[cx - 24, hy - 10], [cx - 22, hy + 8], [cx - 15, hy + 6], [cx - 15, hy - 9]], (u, v, x, y) => hatch(11.5, x, y, 1));
    poly([[cx - 12, hy - 17], [cx - 5, hy - 5], [cx + 2, hy - 16]], (u, v, x, y) => hatch(11.6, x, y, 1));
    poly([[cx + 2, hy - 16], [cx + 9, hy - 5], [cx + 16, hy - 15]], (u, v, x, y) => hatch(11.8, x, y, 1));
    commit(2);

    for (let i = 0; i < grid.length; i++) {
      const v = grid[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pharmacist_mono;
}
]);
