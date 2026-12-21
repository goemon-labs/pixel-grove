window.pixelBatch("2481-mono",[
function(){
const berserker_mono = (() => {
  // バーサーカー　12fps・48コマ　1bit版画調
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

    const heave = Math.round(Math.sin(ph) * 2.5);
    const cx = 80, hy = 56 + heave;

    // 1. Sturdy leather boots & trousers
    cap(cx + 10, hy + 54, cx + 13, hy + 72, 7.6, (u, d, dx, dy, x, y) => hatch(11, x, y, 1));
    ell(cx + 15, hy + 76, 9.2, 4.6, 2);
    cap(cx - 10, hy + 54, cx - 13, hy + 72, 7.6, (u, d, dx, dy, x, y) => hatch(10.5, x, y, -1));
    ell(cx - 10, hy + 76, 9.2, 4.6, 2);
    commit(2);

    // 2. Brown leather armor torso with diagonal strap & waist belt
    poly([[cx - 20, hy + 22], [cx + 20, hy + 22], [cx + 21, hy + 58], [cx - 21, hy + 58]], (u, v, x, y) => {
      if (v > 0.72 && v < 0.86) return (u > 0.38 && u < 0.65) ? 1 : 2;
      return hatch(9.2, x, y, 1);
    });
    line(cx - 17, hy + 24, cx + 17, hy + 49, 1, 2);
    commit(2);

    // 3. Muscular bare brawling arms with leather bracers
    cap(cx + 18, hy + 28, cx + 30, hy + 46, 6.2, (u, d, dx, dy, x, y) => u > 0.56 ? hatch(10, x, y, 1) : 1);
    ell(cx + 31, hy + 49, 5.8, 5.2, 1);
    cap(cx - 18, hy + 28, cx - 28, hy + 46, 6.4, (u, d, dx, dy, x, y) => u > 0.56 ? hatch(9.5, x, y, -1) : 1);
    ell(cx - 29, hy + 49, 5.8, 5.2, 1);
    commit(2);

    // 4. Shaggy grey wolf pelt draped across shoulders!
    const pelt = [[cx - 29, hy + 18], [cx - 12, hy + 22], [cx + 12, hy + 22], [cx + 29, hy + 18], [cx + 33, hy + 30], [cx + 24, hy + 35], [cx + 16, hy + 29], [cx + 6, hy + 36], [cx - 4, hy + 29], [cx - 14, hy + 36], [cx - 24, hy + 30], [cx - 33, hy + 32]];
    poly(pelt, (u, v, x, y) => v < 0.35 ? 1 : tone(4.5, x, y));
    commit(2);

    // 5. Fierce rugged face
    ell(cx, hy + 1, 21.8, 19.4, (nx, ny, nd, x, y) => (nx > 0.65 || ny > 0.72) ? tone(3.5, x, y) : tone(2, x, y));
    commit(2);
    for (let i = -11; i <= -2; i++) { gset(cx + i, hy - 3 + Math.round((i + 11) * 0.28), 2); gset(cx + i, hy - 2 + Math.round((i + 11) * 0.28), 2); }
    for (let i = 4; i <= 13; i++) { gset(cx + i, hy - 1 - Math.round((i - 4) * 0.28), 2); gset(cx + i, hy - Math.round((i - 4) * 0.28), 2); }
    ell(cx - 5, hy + 4, 3.8, 3.6, (nx, ny) => ny < -0.1 && nx < -0.1 ? 1 : 2);
    ell(cx + 8, hy + 4, 3.4, 3.6, (nx, ny) => ny < -0.1 && nx < -0.1 ? 1 : 2);
    commit(0);
    // Fierce toothy grin
    for (let i = -3; i <= 7; i++) gset(cx + i, hy + 12 + (i % 3 === 0 ? -1 : 0), 2);

    // 6. Wild spiky flame-red hair flaring upward & left!
    const hr = [[cx - 24, hy - 4], [cx - 34, hy - 14], [cx - 26, hy - 18], [cx - 31, hy - 30], [cx - 16, hy - 22], [cx - 11, hy - 38], [cx - 1, hy - 24], [cx + 9, hy - 35], [cx + 14, hy - 21], [cx + 26, hy - 24], [cx + 23, hy - 6]];
    poly(hr, (u, v, x, y) => {
      if (v < 0.28 && u > 0.2 && u < 0.6) return 1;
      return hatch(7.8, x, y, -1);
    });
    commit(2);

    for (let i = 0; i < grid.length; i++) {
      const v = grid[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return berserker_mono;
},
function(){
const druid_mono = (() => {
  // ドルイド　12fps・48コマ　1bit版画調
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
  function pushQuad(out, ax, ay, cx, cy, bx, by, steps = 8) {
    for (let i = 1; i <= steps; i++) {
      const t = i / steps, m = 1 - t;
      out.push([m * m * ax + 2 * m * t * cx + t * t * bx, m * m * ay + 2 * m * t * cy + t * t * by]);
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

    const bob = Math.round(Math.sin(ph) * 2.0);
    const wave = Math.sin(ph) * 4.5;
    const blink = t >= 22 && t <= 24;
    const cx = 80, hy = 56 + bob;

    // 1. Long flowing brown back hair swaying left
    const bk = [[cx - 24, hy - 8]];
    pushQuad(bk, cx - 24, hy - 8, cx - 35, hy + 16, cx - 33 + wave * 0.6, hy + 46, 8);
    pushQuad(bk, cx - 33 + wave * 0.6, hy + 46, cx - 18, hy + 52, cx - 8, hy + 44, 6);
    pushQuad(bk, cx - 8, hy + 44, cx + 10, hy + 38, cx + 18, hy + 12, 6);
    bk.push([cx + 18, hy - 8]);
    poly(bk, (u, v, x, y) => hatch(9.5, x, y, 1));
    commit(2);

    // 2. Deep green druid robe with scalloped leaf hem & leather belt/pouch
    const robe = [[cx - 15, hy + 22], [cx + 15, hy + 22]];
    pushQuad(robe, cx + 15, hy + 22, cx + 23, hy + 48, cx + 24, hy + 72, 6);
    pushQuad(robe, cx + 24, hy + 72, cx + 12, hy + 77, cx + 4, hy + 70, 5);
    pushQuad(robe, cx + 4, hy + 70, cx - 6, hy + 78, cx - 16, hy + 71, 5);
    pushQuad(robe, cx - 16, hy + 71, cx - 24, hy + 75, cx - 24, hy + 68, 4);
    pushQuad(robe, cx - 24, hy + 68, cx - 22, hy + 46, cx - 15, hy + 22, 6);
    poly(robe, (u, v, x, y) => {
      if (v > 0.85) return tone(4, x, y);
      if (v > 0.48 && v < 0.57) return 2;
      return hatch(7.5, x, y, 1);
    });
    // Small front belt pouch
    ell(cx - 8, hy + 52, 5.2, 5.6, (nx, ny, nd, x, y) => ny < -0.2 ? 1 : hatch(10, x, y, 1));
    commit(2);

    // 3. Leafy shoulder capelet & arms
    poly([[cx - 24, hy + 20], [cx, hy + 30], [cx + 24, hy + 20], [cx + 26, hy + 33], [cx + 12, hy + 38], [cx, hy + 32], [cx - 12, hy + 38], [cx - 26, hy + 33]], (u, v, x, y) => v < 0.25 ? tone(4, x, y) : hatch(6.5, x, y, -1));
    cap(cx + 15, hy + 28, cx + 22, hy + 47, 4.8, (u, d, dx, dy, x, y) => hatch(7.8, x, y, 1));
    ell(cx + 23, hy + 50, 4.5, 4.2, 1);
    cap(cx - 15, hy + 28, cx - 22, hy + 47, 4.8, (u, d, dx, dy, x, y) => hatch(7.5, x, y, -1));
    ell(cx - 23, hy + 50, 4.5, 4.2, 1);
    commit(2);

    // 4. Serene face & eyes
    ell(cx, hy + 1, 21.8, 19.6, (nx, ny, nd, x, y) => (nx > 0.68 || ny > 0.72) ? tone(3, x, y) : 1);
    commit(2);
    if (blink) {
      for (let i = -10; i <= -3; i++) gset(cx + i, hy + 4, 2);
      for (let i = 5; i <= 12; i++) gset(cx + i, hy + 4, 2);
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
    for (let i = -2; i <= 4; i++) gset(cx + i, hy + 12, 2);

    // 5. Hair crown + fresh green leaf wreath crown!
    ell(cx - 1, hy - 11, 24.4, 13.8, (nx, ny, nd, x, y) => hatch(9.2, x, y, -1));
    poly([[cx - 24, hy - 10], [cx - 22, hy + 12], [cx - 15, hy + 10], [cx - 14, hy - 9]], (u, v, x, y) => hatch(9.2, x, y, 1));
    poly([[cx - 12, hy - 17], [cx - 6, hy - 4], [cx + 1, hy - 16]], (u, v, x, y) => hatch(9.2, x, y, 1));
    poly([[cx + 1, hy - 17], [cx + 8, hy - 4], [cx + 15, hy - 16]], (u, v, x, y) => hatch(9.6, x, y, 1));
    // Leaf crown blades circling forehead
    for (const [lx, ly, dx, dy] of [[-18, -12, -8, -12], [-8, -16, -5, -14], [2, -17, 1, -15], [12, -16, 7, -13], [20, -12, 9, -10]]) {
      poly([[cx + lx - 3, hy + ly], [cx + lx + dx, hy + ly + dy], [cx + lx + 4, hy + ly - 1]], (u, v, x, y) => v < 0.45 ? 1 : tone(5, x, y));
    }
    commit(2);

    for (let i = 0; i < grid.length; i++) {
      const v = grid[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return druid_mono;
},
function(){
const blackmage_mono = (() => {
  // 黒魔道士　12fps・48コマ　1bit版画調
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
  function pushQuad(out, ax, ay, cx, cy, bx, by, steps = 8) {
    for (let i = 1; i <= steps; i++) {
      const t = i / steps, m = 1 - t;
      out.push([m * m * ax + 2 * m * t * cx + t * t * bx, m * m * ay + 2 * m * t * cy + t * t * by]);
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

    const bob = Math.round(Math.sin(ph) * 2.5);
    const tip = Math.sin(ph) * 5.0;
    const blink = t >= 21 && t <= 23;
    const cx = 79, hy = 58 + bob;

    // 1. Wide flowing blue wizard robe with crisp gold hem border
    const robe = [[cx - 18, hy + 18], [cx + 18, hy + 18]];
    pushQuad(robe, cx + 18, hy + 18, cx + 30, hy + 46, cx + 28, hy + 72, 6);
    pushQuad(robe, cx + 28, hy + 72, cx, hy + 78, cx - 28, hy + 72, 6);
    pushQuad(robe, cx - 28, hy + 72, cx - 30, hy + 46, cx - 18, hy + 18, 6);
    poly(robe, (u, v, x, y) => {
      if (v > 0.87) return 1;
      if (v > 0.81) return 2;
      if (u < 0.28) return hatch(7.5, x, y, -1);
      return hatch(10.5, x, y, 1);
    });
    // Wide draped sleeve folds
    line(cx - 14, hy + 30, cx - 21, hy + 56, 1, 1);
    line(cx + 14, hy + 30, cx + 21, hy + 56, 1, 1);
    commit(2);

    // 2. Dark shadowed face interior beneath oversized wizard hat!
    ell(cx + 2, hy + 4, 21.5, 19.5, (nx, ny, nd, x, y) => hatch(13.8, x, y, 1));
    commit(2);
    // Glowing yellow rounded RPG eyes (rendered pure bright white in dark void!)
    if (!blink) {
      ell(cx - 4, hy + 5, 4.2, 5.4, 1);
      ell(cx + 10, hy + 5, 3.8, 5.4, 1);
    } else {
      line(cx - 8, hy + 5, cx, hy + 5, 1, 2);
      line(cx + 6, hy + 5, cx + 14, hy + 5, 1, 2);
    }
    commit(0);

    // 3. Oversized floppy bent pointed wizard hat with gold band!
    const brim = [[cx - 40, hy - 6]];
    pushQuad(brim, cx - 40, hy - 6, cx, hy - 20, cx + 40, hy - 6, 8);
    pushQuad(brim, cx + 40, hy - 6, cx, hy + 2, cx - 40, hy - 6, 8);
    poly(brim, (u, v, x, y) => v < 0.24 ? 1 : hatch(11.6, x, y, 1));
    commit(2);

    const cone = [[cx - 24, hy - 12]];
    pushQuad(cone, cx - 24, hy - 12, cx - 26, hy - 36, cx - 6 + tip, hy - 44, 8);
    pushQuad(cone, cx - 6 + tip, hy - 44, cx + 10, hy - 38, cx + 24, hy - 12, 8);
    poly(cone, (u, v, x, y) => {
      if (v > 0.78) return 1;
      if (u < 0.28) return hatch(8, x, y, -1);
      return hatch(11.8, x, y, 1);
    });
    commit(2);

    for (let i = 0; i < grid.length; i++) {
      const v = grid[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return blackmage_mono;
},
function(){
const adventurer_mono = (() => {
  // 冒険者　12fps・48コマ　1bit版画調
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
  function pushQuad(out, ax, ay, cx, cy, bx, by, steps = 8) {
    for (let i = 1; i <= steps; i++) {
      const t = i / steps, m = 1 - t;
      out.push([m * m * ax + 2 * m * t * cx + t * t * bx, m * m * ay + 2 * m * t * cy + t * t * by]);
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

    const bob = Math.round(Math.sin(ph) * 2.0);
    const wave = Math.sin(ph) * 5.0;
    const blink = t >= 22 && t <= 24;
    const cx = 86, hy = 52 + bob;

    // 1. Billowing green travel cloak trailing left
    const cl = [[cx - 14, hy + 23]];
    pushQuad(cl, cx - 14, hy + 23, cx - 42, hy + 30, cx - 50 + wave * 0.6, hy + 58, 8);
    pushQuad(cl, cx - 50 + wave * 0.6, hy + 58, cx - 32 + wave * 0.3, hy + 68, cx - 12, hy + 62, 6);
    cl.push([cx - 12, hy + 26]);
    poly(cl, (u, v, x, y) => v > 0.85 ? tone(3.5, x, y) : hatch(6.5, x, y, -1));
    commit(2);

    // 2. Boots & trousers
    cap(cx + 8, hy + 56, cx + 10, hy + 72, 6.2, (u, d, dx, dy, x, y) => hatch(10, x, y, 1));
    poly([[cx + 3, hy + 70], [cx + 20, hy + 70], [cx + 22, hy + 78], [cx + 2, hy + 78]], (u, v, x, y) => hatch(11, x, y, 1));
    cap(cx - 8, hy + 56, cx - 10, hy + 72, 6.2, (u, d, dx, dy, x, y) => hatch(9.5, x, y, -1));
    poly([[cx - 17, hy + 70], [cx, hy + 70], [cx + 1, hy + 78], [cx - 18, hy + 78]], (u, v, x, y) => hatch(10.5, x, y, 1));
    commit(2);

    // 3. White tunic shirt, brown vest, green scarf collar, crossbody strap & hip satchel
    poly([[cx - 16, hy + 23], [cx + 16, hy + 23], [cx + 17, hy + 58], [cx - 17, hy + 58]], (u, v, x, y) => {
      if (v < 0.2) return hatch(6.5, x, y, -1);
      if (u > 0.28 && u < 0.72 && v < 0.52) return 1;
      return hatch(9.2, x, y, 1);
    });
    line(cx - 14, hy + 26, cx + 16, hy + 52, 2, 2);
    ell(cx - 10, hy + 52, 6.0, 6.0, (nx, ny, nd, x, y) => ny < -0.2 ? 1 : hatch(10, x, y, 1));
    commit(2);

    // 4. Arms
    cap(cx + 15, hy + 28, cx + 22, hy + 47, 5.0, 1);
    ell(cx + 23, hy + 49, 4.5, 4.2, 1);
    cap(cx - 14, hy + 28, cx - 20, hy + 47, 5.0, 1);
    ell(cx - 21, hy + 49, 4.5, 4.2, 1);
    commit(2);

    // 5. Eager adventurer face
    ell(cx, hy + 1, 22.0, 19.6, (nx, ny, nd, x, y) => (nx > 0.68 || ny > 0.72) ? tone(3, x, y) : 1);
    ell(cx - 21, hy + 3, 4.2, 5.2, 1);
    commit(2);
    if (blink) {
      for (let i = -10; i <= -3; i++) gset(cx + i, hy + 4, 2);
      for (let i = 5; i <= 12; i++) gset(cx + i, hy + 4, 2);
    } else {
      for (const [ex, rw] of [[cx - 6, 4.4], [cx + 8, 3.8]]) {
        ell(ex, hy + 3, rw, 5.2, (nx, ny, nd, x, y) => {
          if (ny < -0.42) return 2;
          if (Math.abs(nx) < 0.7 && ny > -0.5) {
            if (ny < 0 && nx < 0 && Math.hypot(nx + 0.22, ny + 0.22) < 0.36) return 1;
            return ny > 0.28 ? tone(6.5, x, y) : 2;
          }
          return 1;
        });
      }
      commit(0);
    }
    for (let i = -2; i <= 5; i++) gset(cx + i, hy + 12 + (i === -2 || i === 5 ? -1 : 0), 2);

    // 6. Short fluffy brown hair
    ell(cx - 1, hy - 11, 24.4, 13.8, (nx, ny, nd, x, y) => (ny < -0.22 && ny > -0.48 && nx > -0.5 && nx < 0.3) ? 1 : hatch(9.5, x, y, -1));
    poly([[cx - 24, hy - 10], [cx - 22, hy + 8], [cx - 15, hy + 6], [cx - 15, hy - 9]], (u, v, x, y) => hatch(9.5, x, y, 1));
    poly([[cx - 12, hy - 17], [cx - 6, hy - 4], [cx + 1, hy - 16]], (u, v, x, y) => hatch(9.2, x, y, 1));
    poly([[cx + 1, hy - 17], [cx + 7, hy - 4], [cx + 15, hy - 16]], (u, v, x, y) => hatch(9.8, x, y, 1));
    commit(2);

    for (let i = 0; i < grid.length; i++) {
      const v = grid[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return adventurer_mono;
},
function(){
const guildclerk_mono = (() => {
  // ギルド受付嬢　12fps・48コマ　1bit版画調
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
    const gest = Math.round(Math.sin(ph * 2) * 3.0);
    const blink = t >= 20 && t <= 22;
    const cx = 74, hy = 52 + nod;

    // 1. Hair bun behind head + clipboard/pouch hanging at back-left hip
    ell(cx - 26, hy - 3, 10.5, 9.5, (nx, ny, nd, x, y) => ny < -0.2 ? tone(5, x, y) : hatch(9.5, x, y, 1));
    poly([[cx - 28, hy + 40], [cx - 12, hy + 40], [cx - 14, hy + 62], [cx - 30, hy + 60]], (u, v, x, y) => v < 0.16 ? 1 : hatch(9.5, x, y, 1));
    commit(2);

    // 2. Neat ankles & shoes
    cap(cx + 8, hy + 62, cx + 9, hy + 74, 4.4, 1);
    ell(cx + 11, hy + 77, 6.8, 4.0, 2);
    cap(cx - 7, hy + 62, cx - 8, hy + 74, 4.4, 1);
    ell(cx - 6, hy + 77, 6.8, 4.0, 2);
    commit(2);

    // 3. White & green guild uniform bodice + flared green skirt + bow tie
    poly([[cx - 14, hy + 23], [cx + 14, hy + 23], [cx + 16, hy + 46], [cx - 16, hy + 46]], (u, v, x, y) => (u > 0.25 && u < 0.78 && v < 0.65) ? 1 : hatch(7.2, x, y, 1));
    poly([[cx - 15, hy + 45], [cx + 15, hy + 45], [cx + 22, hy + 66], [cx - 22, hy + 66]], (u, v, x, y) => v > 0.85 ? 1 : hatch(7.0, x, y, -1));
    poly([[cx - 3, hy + 28], [cx + 4, hy + 28], [cx + 1, hy + 34]], 2);
    commit(2);

    // 4. Right arm outstretched horizontally welcoming right!
    cap(cx + 14, hy + 30, cx + 38, hy + 32 - gest, 4.8, 1);
    ell(cx + 42, hy + 32 - gest, 5.2, 4.4, 1);
    cap(cx - 14, hy + 30, cx - 22, hy + 48, 4.8, 1);
    commit(2);

    // 5. Smiling welcoming face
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

    // 6. Brown hair + small tilted green guild cap with gold band
    ell(cx - 1, hy - 11, 24.0, 13.8, (nx, ny, nd, x, y) => hatch(9.4, x, y, -1));
    poly([[cx - 23, hy - 10], [cx - 21, hy + 10], [cx - 14, hy + 8], [cx - 14, hy - 9]], (u, v, x, y) => hatch(9.2, x, y, 1));
    poly([[cx - 12, hy - 17], [cx - 6, hy - 4], [cx + 1, hy - 16]], (u, v, x, y) => hatch(9.2, x, y, 1));
    poly([[cx + 1, hy - 17], [cx + 8, hy - 4], [cx + 15, hy - 16]], (u, v, x, y) => hatch(9.6, x, y, 1));
    // Receptionist cap
    poly([[cx - 14, hy - 18], [cx + 12, hy - 22], [cx + 15, hy - 11], [cx - 12, hy - 9]], (u, v, x, y) => v > 0.72 ? 1 : hatch(7.2, x, y, 1));
    commit(2);

    for (let i = 0; i < grid.length; i++) {
      const v = grid[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return guildclerk_mono;
},
function(){
const bartender_mono = (() => {
  // バーテンダー　12fps・48コマ　1bit版画調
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

    const bow = Math.round(Math.max(0, Math.sin(ph)) * 3.0);
    const blink = t >= 24 && t <= 26;
    const cx = 78, hy = 52 + bow;

    // 1. Dark trousers & polished dress shoes
    cap(cx + 8, hy + 56, cx + 10, hy + 72, 6.2, (u, d, dx, dy, x, y) => hatch(12, x, y, 1));
    ell(cx + 12, hy + 76, 8.2, 4.2, 2);
    cap(cx - 8, hy + 56, cx - 10, hy + 72, 6.2, (u, d, dx, dy, x, y) => hatch(11.5, x, y, -1));
    ell(cx - 8, hy + 76, 8.2, 4.2, 2);
    commit(2);

    // 2. White shirt, sharp red vest, black bow tie & buttons
    poly([[cx - 17, hy + 22], [cx + 17, hy + 22], [cx + 18, hy + 58], [cx - 18, hy + 58]], (u, v, x, y) => {
      if (v < 0.42 && Math.abs(u - 0.5) < (0.34 - v * 0.6)) return 1;
      return hatch(8.2, x, y, 1);
    });
    // Bow tie & center brass buttons
    poly([[cx - 5, hy + 24], [cx + 6, hy + 28], [cx + 6, hy + 23], [cx - 5, hy + 29]], 2);
    gset(cx + 1, hy + 41, 1); gset(cx + 1, hy + 47, 1); gset(cx + 1, hy + 53, 1);
    commit(2);

    // 3. Arms + crisp white bar towel draped over left shoulder/arm!
    cap(cx + 16, hy + 28, cx + 24, hy + 47, 5.0, 1);
    ell(cx + 25, hy + 49, 4.5, 4.2, 1);
    cap(cx - 16, hy + 28, cx - 22, hy + 47, 5.0, 1);
    poly([[cx - 28, hy + 24], [cx - 14, hy + 24], [cx - 15, hy + 56], [cx - 29, hy + 56]], (u, v, x, y) => (v > 0.78 && v < 0.86) ? hatch(8, x, y, 1) : 1);
    commit(2);

    // 4. Distinguished face & dapper black handlebar mustache!
    ell(cx, hy + 1, 22.0, 19.6, (nx, ny, nd, x, y) => (nx > 0.68 || ny > 0.72) ? tone(3, x, y) : 1);
    ell(cx - 21, hy + 3, 4.2, 5.2, 1);
    commit(2);
    if (blink) {
      for (let i = -10; i <= -3; i++) gset(cx + i, hy + 3, 2);
      for (let i = 5; i <= 12; i++) gset(cx + i, hy + 3, 2);
    } else {
      for (const [ex, rw] of [[cx - 6, 3.8], [cx + 8, 3.4]]) {
        ell(ex, hy + 2, rw, 4.2, (nx, ny) => ny < -0.1 && nx < -0.1 ? 1 : 2);
      }
      commit(0);
    }
    // Handlebar mustache
    ell(cx - 4, hy + 11, 6.2, 3.0, 2);
    ell(cx + 7, hy + 11, 6.2, 3.0, 2);
    gset(cx - 10, hy + 9, 2); gset(cx + 13, hy + 9, 2);
    commit(0);

    // 5. Neat swept-back black hair with crisp engraving gloss band
    ell(cx - 1, hy - 12, 24.4, 13.8, (nx, ny, nd, x, y) => {
      if (ny < -0.22 && ny > -0.46 && nx > -0.55 && nx < 0.42) return 1;
      return hatch(11.8, x, y, -1);
    });
    poly([[cx - 24, hy - 10], [cx - 22, hy + 4], [cx - 16, hy + 2], [cx - 15, hy - 9]], (u, v, x, y) => hatch(11.5, x, y, 1));
    commit(2);

    for (let i = 0; i < grid.length; i++) {
      const v = grid[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bartender_mono;
},
function(){
const robotassistant_mono = (() => {
  // アシスタントロボ　12fps・48コマ　1bit版画調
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

    const hop = Math.round(Math.abs(Math.sin(ph * 2)) * 4.0);
    const happy = (t >= 16 && t <= 30);
    const cx = 78, hy = 60 - hop;

    // 1. Antenna stem & pulsing glowing orb with sparkle
    cap(cx, hy - 22, cx, hy - 35, 2.0, 2);
    ell(cx, hy - 40, 6.2, 6.2, (nx, ny, nd, x, y) => nd < 0.45 ? 1 : tone(5, x, y));
    commit(2);
    if (t % 16 < 8) {
      gset(cx - 10, hy - 40, 2); gset(cx + 10, hy - 40, 2);
      gset(cx, hy - 50, 2);
    }

    // 2. Stubby cute legs & blue-tipped feet
    cap(cx + 9, hy + 48, cx + 12, hy + 66, 6.0, (u, d, dx, dy, x, y) => u > 0.6 ? hatch(6.5, x, y, 1) : 1);
    ell(cx + 14, hy + 69, 8.2, 5.2, (nx, ny, nd, x, y) => ny < -0.2 ? 1 : hatch(6.5, x, y, 1));
    cap(cx - 9, hy + 48, cx - 12, hy + 66, 6.0, (u, d, dx, dy, x, y) => u > 0.6 ? hatch(6.0, x, y, -1) : 1);
    ell(cx - 10, hy + 69, 8.2, 5.2, (nx, ny, nd, x, y) => ny < -0.2 ? 1 : hatch(6.0, x, y, -1));
    commit(2);

    // 3. Cute round white torso with chest heart/orb emblem
    ell(cx, hy + 36, 20.5, 19.0, (nx, ny, nd, x, y) => (nx > 0.62 || ny > 0.65) ? tone(3.5, x, y) : 1);
    ell(cx + 2, hy + 34, 6.8, 6.2, (nx, ny, nd, x, y) => nd < 0.45 ? 1 : hatch(6.5, x, y, 1));
    commit(2);

    // 4. Stubby waving arms
    cap(cx + 20, hy + 28, cx + 33, hy + 42 - Math.round(Math.sin(ph) * 4), 5.6, (u, d, dx, dy, x, y) => u > 0.65 ? hatch(6.5, x, y, 1) : 1);
    cap(cx - 20, hy + 28, cx - 33, hy + 42 + Math.round(Math.sin(ph) * 4), 5.6, (u, d, dx, dy, x, y) => u > 0.65 ? hatch(6.0, x, y, -1) : 1);
    commit(2);

    // 5. Blue ear pods & big round white robot head
    ell(cx - 29, hy, 7.2, 10.5, (nx, ny, nd, x, y) => hatch(6.8, x, y, -1));
    ell(cx + 29, hy, 7.2, 10.5, (nx, ny, nd, x, y) => hatch(7.5, x, y, 1));
    commit(2);
    ell(cx, hy, 28.5, 24.0, (nx, ny, nd, x, y) => (nx > 0.62 || ny > 0.66) ? tone(3.5, x, y) : 1);
    commit(2);

    // 6. Black rounded screen visor with animated cyan ^ ^ or glowing eyes!
    ell(cx + 2, hy + 1, 20.5, 13.5, (nx, ny, nd, x, y) => hatch(14, x, y, 1));
    commit(1);
    if (happy) {
      for (let i = -11; i <= -3; i++) {
        const y = hy + 3 - Math.round(Math.sin((i + 11) / 8 * Math.PI) * 4);
        gset(cx + i, y, 1); gset(cx + i, y + 1, 1);
      }
      for (let i = 6; i <= 14; i++) {
        const y = hy + 3 - Math.round(Math.sin((i - 6) / 8 * Math.PI) * 4);
        gset(cx + i, y, 1); gset(cx + i, y + 1, 1);
      }
    } else {
      ell(cx - 6, hy + 1, 4.2, 5.2, 1);
      ell(cx + 10, hy + 1, 4.2, 5.2, 1);
    }
    commit(0);

    for (let i = 0; i < grid.length; i++) {
      const v = grid[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return robotassistant_mono;
},
function(){
const cyberhacker_mono = (() => {
  // サイバーハッカー　12fps・48コマ　1bit版画調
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
  function pushQuad(out, ax, ay, cx, cy, bx, by, steps = 8) {
    for (let i = 1; i <= steps; i++) {
      const t = i / steps, m = 1 - t;
      out.push([m * m * ax + 2 * m * t * cx + t * t * bx, m * m * ay + 2 * m * t * cy + t * t * by]);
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
    const scan = ((t % 24) / 24) * 28 - 14;
    const cx = 78, hy = 54 + nod;

    // 1. Slim dark pants & neon-accent sneakers
    cap(cx + 8, hy + 56, cx + 10, hy + 72, 6.0, (u, d, dx, dy, x, y) => hatch(12, x, y, 1));
    ell(cx + 12, hy + 76, 8.2, 4.2, (nx, ny) => ny > 0.35 ? 1 : 2);
    cap(cx - 8, hy + 56, cx - 10, hy + 72, 6.0, (u, d, dx, dy, x, y) => hatch(11.6, x, y, -1));
    ell(cx - 8, hy + 76, 8.2, 4.2, (nx, ny) => ny > 0.35 ? 1 : 2);
    commit(2);

    // 2. Dark hoodie torso with kangaroo pocket & glowing drawstrings
    poly([[cx - 19, hy + 22], [cx + 19, hy + 22], [cx + 21, hy + 58], [cx - 21, hy + 58]], (u, v, x, y) => {
      if (u < 0.2 && v < 0.5) return hatch(8.2, x, y, -1);
      return hatch(11.6, x, y, 1);
    });
    // Kangaroo pocket & bright neon trim lines
    line(cx - 12, hy + 44, cx + 12, hy + 44, 1, 1);
    line(cx - 14, hy + 54, cx + 14, hy + 54, 1, 1);
    line(cx - 6, hy + 23, cx - 6, hy + 38, 1, 1);
    line(cx + 6, hy + 23, cx + 6, hy + 38, 1, 1);
    commit(2);

    // 3. Arms tucked casually in hoodie pockets
    cap(cx + 19, hy + 28, cx + 22, hy + 48, 5.4, (u, d, dx, dy, x, y) => hatch(11.5, x, y, 1));
    cap(cx - 19, hy + 28, cx - 22, hy + 48, 5.4, (u, d, dx, dy, x, y) => hatch(11, x, y, -1));
    commit(2);

    // 4. Deep dark cyber hood with strong white top rim highlight!
    const hd = [[cx - 26, hy + 22]];
    pushQuad(hd, cx - 26, hy + 22, cx - 32, hy - 10, cx - 6, hy - 28, 8);
    pushQuad(hd, cx - 6, hy - 28, cx + 22, hy - 28, cx + 28, hy - 6, 8);
    pushQuad(hd, cx + 28, hy - 6, cx + 30, hy + 18, cx + 18, hy + 26, 6);
    pushQuad(hd, cx + 18, hy + 26, cx, hy + 28, cx - 26, hy + 22, 6);
    poly(hd, (u, v, x, y) => {
      if (v < 0.16 && u > 0.18 && u < 0.72) return 1;
      if (u < 0.25 && v < 0.5) return hatch(8.0, x, y, -1);
      return hatch(11.8, x, y, 1);
    });
    commit(2);

    // 5. Shadowed inner face + animated scanning cyber visor!
    ell(cx + 2, hy + 2, 18.0, 16.5, (nx, ny, nd, x, y) => hatch(13.8, x, y, 1));
    poly([[cx - 14, hy - 6], [cx + 20, hy - 6], [cx + 20, hy + 4], [cx - 14, hy + 4]], (u, v, x, y) => {
      const dist = Math.abs((x - cx) - scan);
      if (dist < 4.5) return 1;
      return tone(3.5, x, y);
    });
    commit(1);

    for (let i = 0; i < grid.length; i++) {
      const v = grid[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cyberhacker_mono;
},
function(){
const programmer_mono = (() => {
  // プログラマー　12fps・48コマ　1bit版画調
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

    const sip = Math.round(Math.max(0, Math.sin(ph)) * 10.0);
    const blink = t >= 22 && t <= 24;
    const cx = 74, hy = 52;

    // 1. Navy jeans & dark sneakers
    cap(cx + 8, hy + 56, cx + 10, hy + 72, 6.0, (u, d, dx, dy, x, y) => hatch(10.8, x, y, 1));
    ell(cx + 12, hy + 76, 8.2, 4.2, (nx, ny, nd, x, y) => hatch(12, x, y, 1));
    cap(cx - 8, hy + 56, cx - 10, hy + 72, 6.0, (u, d, dx, dy, x, y) => hatch(10.5, x, y, -1));
    ell(cx - 8, hy + 76, 8.2, 4.2, (nx, ny, nd, x, y) => hatch(11.8, x, y, 1));
    commit(2);

    // 2. Cozy grey hoodie with front pocket & strings
    poly([[cx - 18, hy + 22], [cx + 18, hy + 22], [cx + 19, hy + 58], [cx - 19, hy + 58]], (u, v, x, y) => {
      if (v > 0.7 && Math.abs(u - 0.5) < 0.36) return tone(5.2, x, y);
      return tone(3.8, x, y);
    });
    line(cx - 6, hy + 23, cx - 6, hy + 38, 2, 1);
    line(cx + 6, hy + 23, cx + 6, hy + 38, 2, 1);
    commit(2);

    // 3. Right arm lifting white coffee mug with handle & rising steam wisp!
    const mx = cx + 32, my = hy + 36 - sip;
    cap(cx + 16, hy + 30, mx - 4, my + 2, 5.2, (u, d, dx, dy, x, y) => tone(3.8, x, y));
    poly([[mx - 6, my - 7], [mx + 7, my - 7], [mx + 7, my + 8], [mx - 6, my + 8]], (u, v) => v < 0.2 ? 2 : 1);
    line(mx + 7, my - 4, mx + 11, my - 2, 2, 1);
    line(mx + 11, my - 2, mx + 11, my + 4, 2, 1);
    line(mx + 11, my + 4, mx + 7, my + 5, 2, 1);
    commit(2);
    // Rising steam wisp above mug
    for (let i = 0; i < 6; i++) {
      gset(mx + Math.round(Math.sin(ph * 2 + i * 0.9) * 2), my - 11 - i * 2, 2);
    }

    cap(cx - 16, hy + 30, cx - 22, hy + 48, 5.0, (u, d, dx, dy, x, y) => tone(3.8, x, y));
    ell(cx - 22, hy + 50, 4.4, 4.2, 1);
    commit(2);

    // 4. Calm face + round dark-framed glasses!
    ell(cx, hy + 1, 21.8, 19.4, (nx, ny, nd, x, y) => (nx > 0.68 || ny > 0.72) ? tone(3, x, y) : 1);
    ell(cx - 21, hy + 3, 4.0, 5.0, 1);
    commit(2);
    if (blink) {
      for (let i = -9; i <= -3; i++) gset(cx + i, hy + 3, 2);
      for (let i = 5; i <= 11; i++) gset(cx + i, hy + 3, 2);
    } else {
      ell(cx - 6, hy + 3, 3.4, 4.0, (nx, ny) => ny < -0.1 && nx < -0.1 ? 1 : 2);
      ell(cx + 8, hy + 3, 3.2, 4.0, (nx, ny) => ny < -0.1 && nx < -0.1 ? 1 : 2);
      commit(0);
    }
    // Round glasses frames
    for (const gx of [cx - 6, cx + 8]) {
      for (let a = 0; a < 20; a++) {
        const ang = a / 20 * Math.PI * 2;
        gset(gx + Math.round(Math.cos(ang) * 6.2), hy + 3 + Math.round(Math.sin(ang) * 6.2), 2);
      }
      gset(gx - 3, hy, 1);
    }
    line(cx, hy + 3, cx + 2, hy + 3, 2, 1);
    for (let i = -1; i <= 4; i++) gset(cx + i, hy + 12, 2);

    // 5. Slightly messy dark hair
    ell(cx - 1, hy - 12, 24.4, 13.8, (nx, ny, nd, x, y) => (ny < -0.22 && ny > -0.48 && nx > -0.5 && nx < 0.35) ? 1 : hatch(11.6, x, y, -1));
    poly([[cx - 24, hy - 10], [cx - 22, hy + 8], [cx - 15, hy + 6], [cx - 15, hy - 9]], (u, v, x, y) => hatch(11.5, x, y, 1));
    poly([[cx - 12, hy - 17], [cx - 6, hy - 5], [cx + 2, hy - 16]], (u, v, x, y) => hatch(11.6, x, y, 1));
    poly([[cx + 2, hy - 17], [cx + 9, hy - 5], [cx + 18, hy - 16]], (u, v, x, y) => hatch(11.8, x, y, 1));
    commit(2);

    for (let i = 0; i < grid.length; i++) {
      const v = grid[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return programmer_mono;
},
function(){
const streamer_mono = (() => {
  // 配信者　12fps・48コマ　1bit版画調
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

    const bob = Math.round(Math.sin(ph * 2) * 2.5);
    const blink = t >= 22 && t <= 24;
    const cx = 74, hy = 56 + bob;

    // 1. Dark skirt/legs & sneakers
    cap(cx + 8, hy + 56, cx + 10, hy + 72, 5.2, 1);
    ell(cx + 12, hy + 75, 7.6, 4.2, (nx, ny, nd, x, y) => hatch(11, x, y, 1));
    cap(cx - 8, hy + 56, cx - 10, hy + 72, 5.2, 1);
    ell(cx - 8, hy + 75, 7.6, 4.2, (nx, ny, nd, x, y) => hatch(10.5, x, y, -1));
    commit(2);

    // 2. Light-blue zip jacket over dark tee + pleated skirt
    poly([[cx - 16, hy + 22], [cx + 16, hy + 22], [cx + 17, hy + 50], [cx - 17, hy + 50]], (u, v, x, y) => {
      if (Math.abs(u - 0.5) < 0.14) return hatch(12, x, y, 1);
      return tone(3.5, x, y);
    });
    poly([[cx - 16, hy + 49], [cx + 16, hy + 49], [cx + 21, hy + 62], [cx - 21, hy + 62]], (u, v, x, y) => hatch(11.4, x, y, 1));
    commit(2);

    // 3. Raised right arm flashing cheerful PEACE SIGN (V)!
    cap(cx + 15, hy + 28, cx + 33, hy + 18 - Math.round(Math.sin(ph) * 3), 5.0, (u, d, dx, dy, x, y) => tone(3.5, x, y));
    const px = cx + 36, py = hy + 14 - Math.round(Math.sin(ph) * 3);
    ell(px, py, 4.8, 4.5, 1);
    cap(px - 2, py - 2, px - 5, py - 10, 1.8, 1);
    cap(px + 2, py - 2, px + 6, py - 10, 1.8, 1);
    commit(2);

    cap(cx - 15, hy + 28, cx - 22, hy + 46, 4.8, (u, d, dx, dy, x, y) => tone(3.5, x, y));
    ell(cx - 23, hy + 48, 4.4, 4.0, 1);
    commit(2);

    // 4. Cat-ear gaming headset silhouette behind head!
    poly([[cx - 20, hy - 18], [cx - 26, hy - 38], [cx - 8, hy - 26]], (u, v) => (v > 0.35 && u > 0.25 && u < 0.72) ? 1 : 2);
    poly([[cx + 8, hy - 26], [cx + 24, hy - 38], [cx + 20, hy - 18]], (u, v) => (v > 0.35 && u > 0.25 && u < 0.72) ? 1 : 2);
    commit(2);

    // 5. Bob hair back + cute cheerful face
    ell(cx - 1, hy + 2, 24.5, 20.5, (nx, ny, nd, x, y) => hatch(9.5, x, y, 1));
    ell(cx + 1, hy + 2, 20.5, 18.8, (nx, ny, nd, x, y) => (nx > 0.68 || ny > 0.72) ? tone(3, x, y) : 1);
    commit(2);
    if (blink) {
      for (let i = -9; i <= -2; i++) gset(cx + i, hy + 4 - Math.round(Math.sin((i + 9) / 7 * Math.PI) * 2), 2);
      for (let i = 5; i <= 12; i++) gset(cx + i, hy + 4 - Math.round(Math.sin((i - 5) / 7 * Math.PI) * 2), 2);
    } else {
      for (const [ex, rw] of [[cx - 5, 4.4], [cx + 8, 3.8]]) {
        ell(ex, hy + 3, rw, 5.4, (nx, ny, nd, x, y) => {
          if (ny < -0.42) return 2;
          if (Math.abs(nx) < 0.72 && ny > -0.5) {
            if (ny < 0 && nx < 0 && Math.hypot(nx + 0.24, ny + 0.24) < 0.38) return 1;
            return ny > 0.28 ? tone(6.5, x, y) : 2;
          }
          return 1;
        });
      }
      commit(0);
    }
    // Open cheerful smile
    poly([[cx - 1, hy + 11], [cx + 6, hy + 11], [cx + 4, hy + 15], [cx + 1, hy + 15]], 2);
    commit(0);

    // 6. Bob crown hair + glowing headset earcup & mic boom!
    ell(cx - 1, hy - 11, 24.4, 13.8, (nx, ny, nd, x, y) => (ny < -0.22 && ny > -0.48 && nx > -0.5 && nx < 0.35) ? 1 : hatch(9.5, x, y, -1));
    poly([[cx - 12, hy - 17], [cx - 6, hy - 4], [cx + 1, hy - 16]], (u, v, x, y) => hatch(9.2, x, y, 1));
    poly([[cx + 1, hy - 17], [cx + 8, hy - 4], [cx + 15, hy - 16]], (u, v, x, y) => hatch(9.6, x, y, 1));
    ell(cx - 22, hy + 2, 6.2, 8.2, (nx, ny, nd) => nd < 0.36 ? 1 : 2);
    line(cx - 20, hy + 8, cx - 2, hy + 14, 2, 1);
    commit(2);

    for (let i = 0; i < grid.length; i++) {
      const v = grid[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return streamer_mono;
}
]);
