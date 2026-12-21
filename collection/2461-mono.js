window.pixelBatch("2461-mono",[
function(){
const demonlord_mono = (() => {
  // 魔王　12fps・48コマ　1bit版画調
  const S = 160;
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
  function drawHorn(ax, ay, cx, cy, bx, by, w0, dir) {
    let px = ax, py = ay;
    for (let i = 1; i <= 14; i++) {
      const u = i / 14, m = 1 - u;
      const nx = m * m * ax + 2 * m * u * cx + u * u * bx;
      const ny = m * m * ay + 2 * m * u * cy + u * u * by;
      const ring = ((i % 2) === 0);
      cap(px, py, nx, ny, w0 * (1 - u * 0.8), (pu, pd, ddx, ddy, x, y) => {
        if (ddx * dir < -w0 * 0.25 && ddy < 1) return 1;
        if (ring && u < 0.78 && ddy > -0.5) return 1;
        return hatch(11.5, x, y, dir);
      });
      px = nx; py = ny;
    }
    commit(2);
  }
  function sparkle(x, y, sz) {
    const ix = Math.round(x), iy = Math.round(y);
    gset(ix, iy, 2);
    for (let i = 1; i <= sz; i++) {
      gset(ix - i, iy, i === sz ? 2 : 1); gset(ix + i, iy, i === sz ? 2 : 1);
      gset(ix, iy - i, i === sz ? 2 : 1); gset(ix, iy + i, i === sz ? 2 : 1);
    }
    gset(ix - 1, iy - 1, 2); gset(ix + 1, iy - 1, 2); gset(ix - 1, iy + 1, 2); gset(ix + 1, iy + 1, 2);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    grid.fill(0);

    const bob = Math.round(Math.sin(ph) * 2.5);
    const wave = Math.sin(ph) * 5.0;
    const wave2 = Math.sin(ph + 1.1) * 4.5;
    const cx = 86, hy = 58 + bob;

    // 1. Billowing crimson overlord cape behind left & lower back
    const cape = [[cx - 22, hy + 20]];
    pushQuad(cape, cx - 22, hy + 20, cx - 44, hy + 26, cx - 54 + wave * 0.5, hy + 46, 8);
    pushQuad(cape, cx - 54 + wave * 0.5, hy + 46, cx - 60 + wave, hy + 64, cx - 48 + wave, hy + 78, 8);
    pushQuad(cape, cx - 48 + wave, hy + 78, cx - 34 + wave2 * 0.5, hy + 84, cx - 26, hy + 75, 6);
    pushQuad(cape, cx - 26, hy + 75, cx - 10, hy + 86, cx + 8, hy + 76, 6);
    pushQuad(cape, cx + 8, hy + 76, cx + 22, hy + 80, cx + 27, hy + 64, 6);
    pushQuad(cape, cx + 27, hy + 64, cx + 28, hy + 38, cx + 20, hy + 22, 6);
    poly(cape, (u, v, x, y) => {
      if (v > 0.86) return 1;
      if (u < 0.2 && v < 0.45) return hatch(5.5, x, y, -1);
      if (u < 0.35 && v < 0.72) return hatch(9.0, x, y, -1);
      const fold = Math.sin(u * 14 - v * 4) > 0.65;
      if (fold) return hatch(12.5, x, y, 1);
      return hatch(9.5, x, y, 1);
    });
    commit(2);

    // 2. High regal popped collar
    const col = [[cx - 24, hy + 24], [cx - 34, hy + 10], [cx - 18, hy + 15], [cx + 22, hy + 15], [cx + 31, hy + 9], [cx + 23, hy + 25]];
    poly(col, (u, v, x, y) => v < 0.24 ? 1 : hatch(11, x, y, -1));
    line(cx - 30, hy + 12, cx - 20, hy + 22, 1, 1);
    commit(2);

    // 3. Armored legs & dark sabaton boots
    cap(cx + 8, hy + 58, cx + 13, hy + 76, 7.2, (u, d, dx, dy, x, y) => dx > 2.4 ? tone(4, x, y) : hatch(12, x, y, 1));
    poly([[cx + 6, hy + 75], [cx + 22, hy + 75], [cx + 25, hy + 83], [cx + 4, hy + 83]], (u, v, x, y) => v < 0.24 ? 1 : hatch(12, x, y, 1));
    commit(2);
    cap(cx - 9, hy + 58, cx - 11, hy + 76, 7.5, (u, d, dx, dy, x, y) => dx < -2.4 ? 1 : hatch(11, x, y, -1));
    poly([[cx - 19, hy + 75], [cx - 1, hy + 75], [cx + 2, hy + 83], [cx - 21, hy + 83]], (u, v, x, y) => v < 0.25 ? 1 : hatch(12.5, x, y, 1));
    commit(2);

    // 4. Black armor torso with gold X-harness, chest gem & belt
    const torso = [[cx - 20, hy + 24], [cx + 20, hy + 24], [cx + 16, hy + 62], [cx - 16, hy + 62]];
    poly(torso, (u, v, x, y) => {
      if (v > 0.72 && v < 0.85) return (u > 0.38 && u < 0.68) ? 1 : tone(5, x, y);
      if (u < 0.2 || u > 0.86) return hatch(7, x, y, 1);
      return hatch(12.5, x, y, -1);
    });
    // Crisp white X-harness & center diamond gem
    line(cx - 18, hy + 25, cx + 15, hy + 52, 1, 2);
    line(cx + 17, hy + 25, cx - 15, hy + 52, 1, 2);
    poly([[cx + 1, hy + 31], [cx + 6, hy + 38], [cx + 1, hy + 45], [cx - 4, hy + 38]], (u, v) => (u < 0.45 && v < 0.5) ? 1 : tone(9, u * 10, v * 10));
    // Tasset front plates
    poly([[cx - 16, hy + 56], [cx + 16, hy + 56], [cx + 19, hy + 70], [cx + 2, hy + 66], [cx - 19, hy + 70]], (u, v, x, y) => v > 0.82 ? 1 : hatch(10.5, x, y, 1));
    line(cx + 1, hy + 56, cx + 1, hy + 66, 1, 1);
    commit(2);

    // 5. Arms & spiked gauntlets
    cap(cx + 21, hy + 30, cx + 31, hy + 48, 6.2, (u, d, dx, dy, x, y) => dx > 2.2 ? 1 : hatch(11, x, y, 1));
    ell(cx + 32, hy + 51, 5.8, 5.5, (nx, ny, nd, x, y) => ny < -0.2 ? 1 : hatch(12, x, y, 1));
    commit(2);
    cap(cx - 21, hy + 30, cx - 28, hy + 50, 6.8, (u, d, dx, dy, x, y) => dx < -2.2 ? 1 : hatch(10.5, x, y, -1));
    ell(cx - 28, hy + 53, 6.2, 5.6, (nx, ny, nd, x, y) => nx < -0.2 && ny < 0.2 ? 1 : hatch(11.5, x, y, 1));
    commit(2);

    // 6. Jagged shoulder pauldrons with white rim sheen
    const pR = [[cx + 13, hy + 21], [cx + 31, hy + 17], [cx + 36, hy + 28], [cx + 26, hy + 34], [cx + 13, hy + 30]];
    poly(pR, (u, v, x, y) => v < 0.22 ? 1 : hatch(11, x, y, 1));
    line(cx + 14, hy + 26, cx + 32, hy + 24, 1, 1);
    commit(2);
    const pL = [[cx - 12, hy + 21], [cx - 32, hy + 15], [cx - 39, hy + 27], [cx - 27, hy + 35], [cx - 12, hy + 30]];
    poly(pL, (u, v, x, y) => v < 0.24 ? 1 : hatch(10.5, x, y, -1));
    line(cx - 35, hy + 24, cx - 14, hy + 26, 1, 1);
    commit(2);

    // 7. Giant sweeping demon horns
    drawHorn(cx - 18, hy - 14, cx - 44, hy - 22, cx - 46, hy - 48, 7.6, -1);
    drawHorn(cx + 17, hy - 14, cx + 43, hy - 21, cx + 46, hy - 46, 7.0, 1);

    // 8. Head & pale menacing overlord face
    ell(cx, hy + 1, 21.5, 19.5, (nx, ny, nd, x, y) => (nx > 0.65 || ny > 0.72) ? tone(5, x, y) : tone(2, x, y));
    ell(cx - 21, hy + 2, 4.5, 5.2, 1);
    commit(2);

    // 9. Fierce glowing eyes, brows & confident smirk
    for (let i = -12; i <= -2; i++) {
      gset(cx + i, hy - 2 + Math.round((i + 12) * 0.24), 2);
      gset(cx + i, hy - 1 + Math.round((i + 12) * 0.24), 2);
    }
    for (let i = 5; i <= 14; i++) {
      gset(cx + i, hy + 1 - Math.round((i - 5) * 0.24), 2);
      gset(cx + i, hy + Math.round((i - 5) * 0.24) * -1 + 2, 2);
    }
    // Dark eye sockets with fierce glowing white core
    ell(cx - 6, hy + 4, 4.6, 3.3, (nx, ny) => (nx * nx * 1.4 + ny * ny * 1.8 < 0.52) ? 1 : 2);
    ell(cx + 9, hy + 4, 4.0, 3.2, (nx, ny) => (nx * nx * 1.4 + ny * ny * 1.8 < 0.52) ? 1 : 2);
    commit(0);
    for (let i = -1; i <= 7; i++) gset(cx + i, hy + 13 + (i >= 5 ? -1 : 0), 2);
    gset(cx + 2, hy + 9, 2);

    // 10. Spiky dark hair crown + bright gold circlet with jewel
    const hr = [[cx - 23, hy - 5], [cx - 27, hy - 21], [cx - 14, hy - 15], [cx - 8, hy - 30], [cx + 2, hy - 17], [cx + 12, hy - 28], [cx + 18, hy - 14], [cx + 25, hy - 21], [cx + 22, hy - 4]];
    pushQuad(hr, cx + 22, hy - 4, cx + 4, hy - 14, cx - 23, hy - 5, 8);
    poly(hr, (u, v, x, y) => {
      if (v > 0.24 && v < 0.44 && u > 0.16 && u < 0.72) return 1;
      if (v < 0.35 && u < 0.5) return hatch(8.5, x, y, -1);
      return hatch(12, x, y, 1);
    });
    // Gold circlet band & central diamond
    line(cx - 20, hy - 7, cx + 20, hy - 7, 1, 2);
    line(cx - 20, hy - 5, cx + 20, hy - 5, 2, 1);
    poly([[cx + 1, hy - 12], [cx + 5, hy - 7], [cx + 1, hy - 2], [cx - 3, hy - 7]], 1);
    gset(cx + 1, hy - 7, 2);
    commit(2);

    // 11. Floating dark-magic embers
    const e1 = Math.sin(ph) * 4, e2 = Math.cos(ph) * 4;
    sparkle(cx - 50, hy - 1 + e1, (t % 16 < 8) ? 4 : 3);
    sparkle(cx + 46, hy - 8 - e2, (t % 16 >= 8) ? 4 : 3);
    sparkle(cx + 40, hy + 28 + e2, 2);

    for (let i = 0; i < grid.length; i++) {
      const v = grid[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return demonlord_mono;
},
function(){
const archdemon_mono = (() => {
  // アークデーモン　12fps・48コマ　1bit版画調
  const S = 160;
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
  function drawWing(ox, oy, dir, flap) {
    const fw = Math.round(flap);
    const x = (dx) => ox + dir * dx;
    const p = [[x(0), oy]];
    pushQuad(p, x(0), oy, x(15), oy - 20 - fw, x(29), oy - 28 - fw, 8);
    pushQuad(p, x(29), oy - 28 - fw, x(40), oy - 23 - fw, x(49), oy - 13 - fw, 6);
    pushQuad(p, x(49), oy - 13 - fw, x(39), oy - 1 - fw * 0.4, x(41), oy + 14, 6);
    pushQuad(p, x(41), oy + 14, x(32), oy + 6, x(26), oy + 20, 6);
    pushQuad(p, x(26), oy + 20, x(17), oy + 10, x(11), oy + 22, 6);
    pushQuad(p, x(11), oy + 22, x(5), oy + 12, x(0), oy + 15, 5);
    poly(p, (u, v, px, py) => {
      if (v < 0.2) return hatch(5.5, px, py, -dir);
      if (v > 0.72) return hatch(13, px, py, dir);
      return hatch(10, px, py, -dir);
    });
    cap(x(0), oy, x(29), oy - 27 - fw, 2.5, (u, d, dx, dy) => dy < 0 ? 1 : 2);
    cap(x(29), oy - 27 - fw, x(48), oy - 12 - fw, 2.0, (u, d, dx, dy) => dy < 0 ? 1 : 2);
    line(x(29), oy - 24 - fw, x(40), oy + 12, 1, 1);
    line(x(21), oy - 18 - fw * 0.7, x(25), oy + 18, 2, 1);
    line(x(12), oy - 11 - fw * 0.4, x(11), oy + 20, 2, 1);
    commit(2);
  }
  function drawHorn(ax, ay, cx, cy, bx, by, w0) {
    let px = ax, py = ay;
    for (let i = 1; i <= 12; i++) {
      const u = i / 12, m = 1 - u;
      const nx = m * m * ax + 2 * m * u * cx + u * u * bx;
      const ny = m * m * ay + 2 * m * u * cy + u * u * by;
      cap(px, py, nx, ny, w0 * (1 - u * 0.76), (pu, pd, dx, dy, x, y) => dy < -0.6 ? 1 : tone(6, x, y));
      px = nx; py = ny;
    }
    commit(2);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    grid.fill(0);

    const breathe = Math.round(Math.sin(ph) * 2.2);
    const flap = Math.sin(ph) * 6.5;
    const wag = Math.sin(ph + 0.8) * 6.0;
    const cx = 80, cy = 78 + breathe;

    // 1. Huge bat wings (back far right, near wide left)
    drawWing(cx + 12, cy - 8, 1, flap * 0.85);
    drawWing(cx - 12, cy - 8, -1, flap);

    // 2. Whip tail curving left with spade tip
    const ax = cx - 10, ay = cy + 28;
    const bx = cx - 44, by = cy + 44 + wag * 0.5;
    const dx = cx - 58, dy = cy + 16 + wag;
    const ex = cx - 49, ey = cy - 4 + wag;
    let px = ax, py = ay;
    for (let i = 1; i <= 14; i++) {
      const u = i / 14, m = 1 - u;
      const nx = m * m * m * ax + 3 * m * m * u * bx + 3 * m * u * u * dx + u * u * u * ex;
      const ny = m * m * m * ay + 3 * m * m * u * by + 3 * m * u * u * dy + u * u * u * ey;
      cap(px, py, nx, ny, 3.3 - u * 1.1, (pu, pd, ddx, ddy) => ddy < -0.6 ? 1 : 2);
      px = nx; py = ny;
    }
    poly([[ex - 7, ey + 2], [ex, ey - 10], [ex + 7, ey + 2], [ex, ey + 6]], (u, v) => u < 0.45 ? 1 : 2);
    commit(2);

    // 3. Digitigrade muscular legs & hooves
    const drawLeg = (sx, flip) => {
      cap(sx, cy + 24, sx + flip * 10, cy + 42, 8.2, (u, d, ddx, ddy, x, y) => ddx * flip > 2.2 ? tone(4, x, y) : hatch(8.5, x, y, flip));
      cap(sx + flip * 10, cy + 42, sx + flip * 4, cy + 56, 6.2, (u, d, ddx, ddy, x, y) => ddx * flip > 1.8 ? tone(4, x, y) : hatch(9.5, x, y, -flip));
      poly([[sx + flip * 4 - 8, cy + 54], [sx + flip * 4 + 8, cy + 54], [sx + flip * 4 + 10, cy + 62], [sx + flip * 4 - 9, cy + 62]], (u, v) => v < 0.25 ? 1 : 2);
      commit(2);
    };
    drawLeg(cx + 12, 1);
    drawLeg(cx - 12, -1);

    // 4. Muscular broad crimson torso with pectoral & abs lines
    const torso = [[cx - 24, cy - 16], [cx + 24, cy - 16], [cx + 18, cy + 28], [cx - 18, cy + 28]];
    poly(torso, (u, v, x, y) => {
      if (v < 0.2 && u > 0.2 && u < 0.8) return tone(4, x, y);
      if (u > 0.68 || v > 0.72) return hatch(9.5, x, y, 1);
      return hatch(6.5, x, y, -1);
    });
    // Pectoral & abs shading lines
    line(cx - 17, cy + 2, cx - 2, cy + 4, 2, 1);
    line(cx + 2, cy + 4, cx + 17, cy + 2, 2, 1);
    line(cx, cy + 4, cx, cy + 20, 2, 1);
    line(cx - 8, cy + 12, cx + 8, cy + 12, 2, 1);
    line(cx - 8, cy + 19, cx + 8, cy + 19, 2, 1);
    // Belt & skull-like buckle
    poly([[cx - 19, cy + 24], [cx + 19, cy + 24], [cx + 19, cy + 32], [cx - 19, cy + 32]], (u, v, x, y) => (u > 0.36 && u < 0.64) ? 1 : 2);
    ell(cx, cy + 28, 4.2, 3.8, (nx, ny) => ny > 0.1 && Math.abs(nx) > 0.25 && Math.abs(nx) < 0.65 ? 2 : 1);
    commit(2);

    // 5. Heavy muscular arms & clenched fists
    const drawArm = (sx, dir) => {
      ell(sx, cy - 8, 12, 11, (nx, ny, nd, x, y) => ny < -0.35 && nx * dir < 0.3 ? 1 : hatch(7.5, x, y, dir));
      cap(sx + dir * 6, cy - 4, sx + dir * 13, cy + 18, 7.6, (u, d, dx, dy, x, y) => dx * dir < -2 ? 1 : hatch(8.5, x, y, dir));
      ell(sx + dir * 13, cy + 22, 8.2, 7.5, (nx, ny, nd, x, y) => ny < -0.3 ? tone(4, x, y) : hatch(9.5, x, y, -dir));
      line(sx + dir * 9, cy + 24, sx + dir * 17, cy + 24, 2, 1);
      commit(2);
    };
    drawArm(cx + 25, 1);
    drawArm(cx - 25, -1);

    // 6. Curved pale horns
    drawHorn(cx - 12, cy - 36, cx - 28, cy - 45, cx - 26, cy - 61, 5.2);
    drawHorn(cx + 14, cy - 36, cx + 28, cy - 44, cx + 26, cy - 60, 4.8);

    // 7. Demon head
    ell(cx + 1, cy - 26, 17.5, 16.5, (nx, ny, nd, x, y) => (nx < -0.35 && ny < -0.2) ? tone(3.5, x, y) : hatch(7.5, x, y, 1));
    poly([[cx - 17, cy - 27], [cx - 24, cy - 32], [cx - 15, cy - 21]], (u, v, x, y) => tone(6, x, y));
    poly([[cx + 17, cy - 27], [cx + 24, cy - 32], [cx + 15, cy - 21]], (u, v, x, y) => tone(7, x, y));
    commit(2);

    // 8. Fierce glowing eyes & fanged grin
    for (let i = -10; i <= -2; i++) gset(cx + i, cy - 32 + Math.round((i + 10) * 0.3), 2);
    for (let i = 4; i <= 12; i++) gset(cx + i, cy - 30 - Math.round((i - 4) * 0.3), 2);
    ell(cx - 5, cy - 26, 3.8, 2.7, (nx, ny) => Math.abs(nx) < 0.22 && Math.abs(ny) < 0.72 ? 2 : (Math.abs(nx) < 0.72 && Math.abs(ny) < 0.72 ? 1 : 2));
    ell(cx + 8, cy - 26, 3.6, 2.7, (nx, ny) => Math.abs(nx) < 0.22 && Math.abs(ny) < 0.72 ? 2 : (Math.abs(nx) < 0.72 && Math.abs(ny) < 0.72 ? 1 : 2));
    commit(0);
    // Open fanged grin
    poly([[cx - 6, cy - 19], [cx + 9, cy - 19], [cx + 7, cy - 13], [cx - 4, cy - 13]], 2);
    gset(cx - 4, cy - 18, 1); gset(cx - 3, cy - 17, 1);
    gset(cx + 6, cy - 18, 1); gset(cx + 5, cy - 17, 1);
    gset(cx + 1, cy - 18, 1); gset(cx - 1, cy - 14, 1); gset(cx + 3, cy - 14, 1);

    for (let i = 0; i < grid.length; i++) {
      const v = grid[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return archdemon_mono;
},
function(){
const elderdragon_mono = (() => {
  // エルダー・ドラゴン　12fps・48コマ　1bit版画調
  const S = 160;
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
  function drawDragonWing(ox, oy, sx, sy, flap) {
    const fw = Math.round(flap);
    const p = [[ox, oy]];
    pushQuad(p, ox, oy, ox - 20 * sx, oy - 30 * sy - fw, ox - 42 * sx, oy - 44 * sy - fw, 8);
    pushQuad(p, ox - 42 * sx, oy - 44 * sy - fw, ox - 56 * sx, oy - 34 * sy - fw, ox - 60 * sx, oy - 16 * sy - fw, 6);
    pushQuad(p, ox - 60 * sx, oy - 16 * sy - fw, ox - 44 * sx, oy - 2, ox - 44 * sx, oy + 14, 6);
    pushQuad(p, ox - 44 * sx, oy + 14, ox - 32 * sx, oy + 6, ox - 24 * sx, oy + 18, 6);
    pushQuad(p, ox - 24 * sx, oy + 18, ox - 12 * sx, oy + 10, ox - 4 * sx, oy + 16, 5);
    poly(p, (u, v, x, y) => {
      if (v < 0.22) return tone(4, x, y);
      if (v > 0.72) return hatch(10, x, y, 1);
      return hatch(6.5, x, y, -1);
    });
    cap(ox, oy, ox - 42 * sx, oy - 42 * sy - fw, 3.0, (u, d, dx, dy) => dy < 0 ? 1 : 2);
    line(ox - 42 * sx, oy - 40 * sy - fw, ox - 44 * sx, oy + 12, 2, 1);
    line(ox - 28 * sx, oy - 27 * sy - fw * 0.7, ox - 24 * sx, oy + 16, 2, 1);
    commit(2);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    grid.fill(0);

    const breathe = Math.round(Math.sin(ph) * 2.0);
    const flap = Math.sin(ph) * 6.0;
    const wag = Math.sin(ph + 0.6) * 5.0;
    const bx = 76, by = 92 + breathe;

    // 1. Far wing peeking right-back
    drawDragonWing(bx + 18, by - 14, -0.78, 0.85, flap * 0.75);

    // 2. Thick curling tail sweeping left with gold spade
    const tx0 = bx - 10, ty0 = by + 16;
    const tx1 = bx - 44, ty1 = by + 26 + wag * 0.4;
    const tx2 = bx - 60, ty2 = by - 6 + wag;
    let px = tx0, py = ty0;
    for (let i = 1; i <= 14; i++) {
      const u = i / 14, m = 1 - u;
      const nx = m * m * tx0 + 2 * m * u * tx1 + u * u * tx2;
      const ny = m * m * ty0 + 2 * m * u * ty1 + u * u * ty2;
      cap(px, py, nx, ny, 9.5 - u * 6.2, (pu, pd, dx, dy, x, y) => dy < -1.5 ? tone(3.5, x, y) : hatch(8.5, x, y, 1));
      px = nx; py = ny;
    }
    // Gold tail spade
    poly([[tx2 - 8, ty2 + 2], [tx2 - 2, ty2 - 11], [tx2 + 7, ty2 + 1], [tx2, ty2 + 6]], (u, v) => u < 0.45 ? 1 : tone(5, u * 12, v * 12));
    commit(2);

    // 3. Far hind leg
    cap(bx + 8, by + 16, bx + 16, by + 35, 7.2, (u, d, dx, dy, x, y) => hatch(10, x, y, 1));
    poly([[bx + 10, by + 33], [bx + 26, by + 35], [bx + 29, by + 40], [bx + 10, by + 40]], 1);
    commit(2);

    // 4. Majestic crimson torso with gold plated belly
    const body = [[bx - 20, by - 12], [bx + 16, by - 28], [bx + 28, by - 6], [bx + 20, by + 26], [bx - 16, by + 24]];
    poly(body, (u, v, x, y) => {
      if (u > 0.45 && v > 0.14) return (y % 7 === 0) ? 2 : tone(2.5, x, y);
      if (v < 0.25) return tone(4, x, y);
      return hatch(8, x, y, -1);
    });
    // Neck arching upward-right
    cap(bx + 8, by - 16, bx + 26, by - 44, 13.5, (u, d, dx, dy, x, y) => dx > 3.5 ? ((y % 7 === 0) ? 2 : tone(2, x, y)) : hatch(8, x, y, 1));
    commit(2);

    // 5. Near large flapping wing
    drawDragonWing(bx + 2, by - 12, 1.0, 1.0, flap);

    // 6. Sturdy near hind leg & front arm with claws
    ell(bx - 6, by + 12, 14, 15, (nx, ny, nd, x, y) => ny < -0.35 && nx < 0.2 ? tone(4, x, y) : hatch(8.5, x, y, 1));
    cap(bx - 4, by + 22, bx - 10, by + 36, 7.6, (u, d, dx, dy, x, y) => dx < -2 ? tone(4, x, y) : hatch(9.5, x, y, -1));
    poly([[bx - 16, by + 34], [bx + 3, by + 34], [bx + 6, by + 40], [bx - 17, by + 40]], (u, v) => u > 0.65 ? 1 : tone(4, u * 16, v * 16));
    line(bx - 1, by + 35, bx - 1, by + 39, 2, 1);
    line(bx + 2, by + 35, bx + 2, by + 39, 2, 1);
    commit(2);

    cap(bx + 18, by - 4, bx + 32, by + 12, 6.2, (u, d, dx, dy, x, y) => dy < -1 ? tone(4, x, y) : hatch(8.5, x, y, 1));
    poly([[bx + 29, by + 8], [bx + 41, by + 10], [bx + 38, by + 18], [bx + 29, by + 15]], 1);
    commit(2);

    // 7. Sweeping golden elder horns & crest
    const drawHorn = (ax, ay, cx, cy, ex, ey, w0) => {
      let lx = ax, ly = ay;
      for (let i = 1; i <= 10; i++) {
        const u = i / 10, m = 1 - u;
        const nx = m * m * ax + 2 * m * u * cx + u * u * ex;
        const ny = m * m * ay + 2 * m * u * cy + u * u * ey;
        cap(lx, ly, nx, ny, w0 * (1 - u * 0.72), (pu, pd, dx, dy) => dy < 0 ? 1 : tone(5, nx, ny));
        lx = nx; ly = ny;
      }
      commit(2);
    };
    drawHorn(bx + 21, by - 50, bx + 4, by - 66, bx - 6, by - 58, 4.6);
    drawHorn(bx + 29, by - 51, bx + 16, by - 68, bx + 6, by - 64, 4.2);

    // 8. Dragon head, long noble snout, wise brow & white beard tufts
    const hx = bx + 32, hy = by - 44 + Math.round(Math.sin(ph) * 1.0);
    ell(hx - 2, hy, 16, 12.5, (nx, ny, nd, x, y) => ny < -0.35 ? tone(3.5, x, y) : hatch(8, x, y, 1));
    // Upper snout & lower jaw
    poly([[hx + 4, hy - 7], [hx + 27, hy - 3], [hx + 28, hy + 5], [hx + 4, hy + 6]], (u, v, x, y) => v < 0.35 ? tone(4, x, y) : hatch(8, x, y, 1));
    poly([[hx + 5, hy + 6], [hx + 24, hy + 6], [hx + 22, hy + 11], [hx + 4, hy + 10]], (u, v, x, y) => tone(3, x, y));
    // Small white fangs & nostril
    gset(hx + 23, hy - 1, 2);
    gset(hx + 20, hy + 6, 1); gset(hx + 16, hy + 6, 1);
    commit(2);

    // Wise white flowing beard tufts on chin & bushy white eyebrow
    poly([[hx + 2, hy + 9], [hx + 18, hy + 10], [hx + 15, hy + 20], [hx + 8, hy + 15], [hx + 4, hy + 22], [hx - 3, hy + 12]], (u, v, x, y) => v < 0.5 ? 1 : tone(3, x, y));
    poly([[hx - 2, hy - 8], [hx + 13, hy - 9], [hx + 10, hy - 3], [hx - 4, hy - 4]], 1);
    commit(1);

    // Sharp wise golden eye
    ell(hx + 6, hy - 2, 4.0, 3.0, (nx, ny) => (Math.abs(nx) < 0.25 && Math.abs(ny) < 0.85) ? 2 : 1);
    gset(hx + 4, hy - 3, 1);

    for (let i = 0; i < grid.length; i++) {
      const v = grid[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return elderdragon_mono;
},
function(){
const fallenangel_mono = (() => {
  // 堕天使　12fps・48コマ　1bit版画調
  const S = 160;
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
  function drawFeatherWing(ox, oy, dir, flap) {
    const fw = Math.round(flap);
    // 5 fanned primary dark feathers with crisp white rim edges
    for (let k = 0; k < 5; k++) {
      const ang = (dir > 0 ? -0.35 : Math.PI + 0.35) + dir * (k * 0.24 - 0.1) + dir * fw * 0.015;
      const len = 46 - k * 4;
      const ex = ox + Math.cos(ang) * len;
      const ey = oy + Math.sin(ang) * len + k * 4;
      cap(ox, oy + k * 2, ex, ey, 6.4 - k * 0.4, (u, d, dx, dy, x, y) => {
        if (u > 0.72 && dy < 0) return 1;
        if (dy < -2.6 && d > 0.45) return 1;
        return hatch(11.5 - k * 0.4, x, y, dir);
      });
    }
    commit(2);
    // Upper covert feather tier for lush layered engraving silhouette
    for (let k = 0; k < 4; k++) {
      const fx = ox + dir * (12 + k * 8);
      const fy = oy - 6 + k * 2 - Math.round(fw * 0.35);
      ell(fx, fy, 11, 7, (nx, ny, nd, x, y) => ny < -0.35 ? 1 : hatch(9.5, x, y, -dir));
    }
    commit(1);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    grid.fill(0);

    const bob = Math.round(Math.sin(ph) * 4.5);
    const flap = Math.sin(ph) * 5.0;
    const blink = t >= 22 && t <= 25;
    const cx = 80, hy = 58 + bob;

    // 1. Large dark feathered wings behind shoulders
    drawFeatherWing(cx + 12, hy + 26, 1, flap * 0.85);
    drawFeatherWing(cx - 12, hy + 26, -1, flap);

    // 2. Tilted cracked bright halo overhead with detached drifting fragment
    const hcx = cx + 1, hcy = hy - 33 + Math.round(Math.sin(ph + 1.0) * 1.5);
    for (let a = 0; a < 40; a++) {
      const ang = a / 40 * Math.PI * 2;
      if (ang > 0.15 && ang < 0.72) continue; // crack gap
      const px = hcx + Math.cos(ang) * 20;
      const py = hcy + Math.sin(ang) * 7.2 - Math.cos(ang) * 3.0;
      ell(px, py, 2.2, 2.0, 1);
    }
    // Detached shard floating near gap
    ell(hcx + 19, hcy - 5 + Math.round(Math.sin(ph * 2) * 1.5), 3.6, 2.0, 1);
    commit(2);

    // 3. Long flowing dark robe with scalloped hem & silver-white cross stole
    const robe = [[cx - 15, hy + 20], [cx + 15, hy + 20]];
    pushQuad(robe, cx + 15, hy + 20, cx + 22, hy + 46, cx + 24, hy + 72, 6);
    pushQuad(robe, cx + 24, hy + 72, cx + 14, hy + 78, cx + 7, hy + 70, 5);
    pushQuad(robe, cx + 7, hy + 70, cx, hy + 80, cx - 8, hy + 72, 5);
    pushQuad(robe, cx - 8, hy + 72, cx - 16, hy + 78, cx - 24, hy + 70, 5);
    pushQuad(robe, cx - 24, hy + 70, cx - 22, hy + 46, cx - 15, hy + 20, 6);
    poly(robe, (u, v, x, y) => {
      if (v > 0.88) return 1;
      if (u < 0.22) return hatch(8.5, x, y, -1);
      if (u > 0.76) return hatch(13, x, y, 1);
      return hatch(11.5, x, y, 1);
    });
    // Crisp bright center stole with dark cross detail
    poly([[cx - 4, hy + 20], [cx + 5, hy + 20], [cx + 5, hy + 71], [cx - 4, hy + 71]], 1);
    line(cx, hy + 28, cx, hy + 64, 2, 1);
    line(cx - 8, hy + 38, cx + 9, hy + 38, 1, 2);
    line(cx - 7, hy + 39, cx + 8, hy + 39, 2, 1);
    commit(2);

    // 4. Folded wide draped sleeves at waist
    ell(cx - 12, hy + 35, 10, 7.5, (nx, ny, nd, x, y) => ny < -0.3 ? 1 : hatch(10.5, x, y, -1));
    ell(cx + 12, hy + 35, 10, 7.5, (nx, ny, nd, x, y) => ny < -0.3 ? 1 : hatch(11.5, x, y, 1));
    ell(cx + 1, hy + 37, 4.5, 4.0, 1);
    commit(2);

    // 5. Sleek dark bob hair back layer
    const bk = [[cx - 24, hy - 8]];
    pushQuad(bk, cx - 24, hy - 8, cx - 27, hy + 14, cx - 20, hy + 24, 6);
    pushQuad(bk, cx - 20, hy + 24, cx + 2, hy + 20, cx + 22, hy + 22, 6);
    pushQuad(bk, cx + 22, hy + 22, cx + 26, hy + 8, cx + 22, hy - 8, 6);
    poly(bk, (u, v, x, y) => hatch(11.5, x, y, 1));
    commit(2);

    // 6. Pale serene face
    ell(cx + 1, hy + 1, 18.2, 17.0, (nx, ny, nd, x, y) => (nx > 0.68 || ny > 0.72) ? tone(3, x, y) : 1);
    commit(2);

    // 7. Solemn calm eyes (blink supported)
    if (blink) {
      for (let i = -9; i <= -2; i++) { gset(cx + i, hy + 4, 2); gset(cx + i, hy + 5, 2); }
      for (let i = 5; i <= 12; i++) { gset(cx + i, hy + 4, 2); gset(cx + i, hy + 5, 2); }
    } else {
      for (const [ex, rw] of [[cx - 5, 3.8], [cx + 8, 3.4]]) {
        ell(ex, hy + 3, rw, 4.2, (nx, ny) => ny < -0.35 ? 2 : (Math.abs(nx) < 0.68 && ny > -0.45 ? (ny > 0.35 ? tone(7, ex, hy + 3) : 2) : 1));
        gset(ex - 1, hy + 1, 1); gset(ex, hy + 1, 1);
        for (let dx = -rw - 1; dx <= rw + 1; dx++) gset(ex + dx, hy - 2, 2);
      }
      commit(0);
    }
    for (let i = -1; i <= 4; i++) gset(cx + i, hy + 12, 2);

    // 8. Sleek dark bob crown + curved white sheen arc + bangs
    ell(cx, hy - 11, 22.8, 12.2, (nx, ny, nd, x, y) => {
      if (ny < -0.15 && ny > -0.45 && nx > -0.58 && nx < 0.42) return 1;
      return hatch(11.8, x, y, -1);
    });
    poly([[cx - 23, hy - 10], [cx - 21, hy + 14], [cx - 14, hy + 12], [cx - 13, hy - 9]], (u, v, x, y) => u < 0.25 ? 1 : hatch(10.5, x, y, 1));
    poly([[cx + 15, hy - 9], [cx + 17, hy + 10], [cx + 22, hy + 10], [cx + 22, hy - 9]], (u, v, x, y) => hatch(12, x, y, 1));
    poly([[cx - 12, hy - 17], [cx - 6, hy - 4], [cx - 1, hy - 16]], (u, v, x, y) => v < 0.3 ? 1 : hatch(10, x, y, 1));
    poly([[cx, hy - 17], [cx + 5, hy - 4], [cx + 10, hy - 16]], (u, v, x, y) => hatch(11.5, x, y, 1));
    commit(2);

    for (let i = 0; i < grid.length; i++) {
      const v = grid[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fallenangel_mono;
},
function(){
const voidboss_mono = (() => {
  // 虚空の支配者　12fps・48コマ　1bit版画調
  const S = 160;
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
  function drawRing(rx, ry) {
    ell(rx, ry, 9.8, 9.8, (nx, ny, nd, x, y) => {
      if (nd < 0.34) return 0;
      return nd > 0.72 ? tone(5, x, y) : 1;
    });
    for (let a = 0; a < 24; a++) {
      const ang = a / 24 * Math.PI * 2;
      pset(rx + Math.cos(ang) * 5.6, ry + Math.sin(ang) * 5.6, 2);
    }
    commit(2);
  }
  function star(x, y, sz) {
    const ix = Math.round(x), iy = Math.round(y);
    gset(ix, iy, 1);
    for (let i = 1; i <= sz; i++) {
      gset(ix - i, iy, i === sz ? 2 : 1); gset(ix + i, iy, i === sz ? 2 : 1);
      gset(ix, iy - i, i === sz ? 2 : 1); gset(ix, iy + i, i === sz ? 2 : 1);
    }
    gset(ix - 1, iy - 1, 2); gset(ix + 1, iy - 1, 2); gset(ix - 1, iy + 1, 2); gset(ix + 1, iy + 1, 2);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    grid.fill(0);

    const bob = Math.round(Math.sin(ph) * 4.5);
    const wave = Math.sin(ph) * 5.0;
    const cx = 80, hy = 58 + bob;

    // 1. Tapering cosmic void robe with glowing hem runes
    const robe = [[cx - 22, hy + 20], [cx + 22, hy + 20]];
    pushQuad(robe, cx + 22, hy + 20, cx + 31, hy + 46, cx + 28 + wave * 0.5, hy + 72, 8);
    pushQuad(robe, cx + 28 + wave * 0.5, hy + 72, cx + 16, hy + 80, cx + 8, hy + 72, 5);
    pushQuad(robe, cx + 8, hy + 72, cx, hy + 84, cx - 8, hy + 72, 5);
    pushQuad(robe, cx - 8, hy + 72, cx - 16, hy + 80, cx - 28 + wave * 0.5, hy + 72, 5);
    pushQuad(robe, cx - 28 + wave * 0.5, hy + 72, cx - 31, hy + 46, cx - 22, hy + 20, 8);
    poly(robe, (u, v, x, y) => {
      if (v > 0.87) return 1;
      if (v > 0.78 && (Math.abs((u * 10) % 2 - 1) < 0.25)) return 1;
      if (v < 0.14) return hatch(7, x, y, -1);
      if (u < 0.25) return hatch(9.5, x, y, -1);
      return hatch(12.2, x, y, 1);
    });
    line(cx - 22, hy + 48, cx + 22, hy + 48, 1, 1);
    commit(2);

    // 2. Sculpted shoulder mantle & hovering dark sleeves
    poly([[cx - 28, hy + 18], [cx, hy + 28], [cx + 28, hy + 18], [cx + 33, hy + 29], [cx, hy + 35], [cx - 33, hy + 29]], (u, v, x, y) => v < 0.22 ? 1 : hatch(10, x, y, -1));
    commit(2);
    ell(cx - 30, hy + 37 + Math.round(Math.sin(ph) * 2), 9.5, 11.5, (nx, ny, nd, x, y) => ny < -0.35 ? 1 : hatch(11, x, y, -1));
    ell(cx + 30, hy + 37 - Math.round(Math.sin(ph) * 2), 9.5, 11.5, (nx, ny, nd, x, y) => ny < -0.35 ? 1 : hatch(11.5, x, y, 1));
    commit(2);

    // 3. Four hollow golden orbiting rings flanking silhouette (all 4 clearly visible!)
    const ringOff = [[ -47, -14 ], [ -49, 34 ], [ 47, -14 ], [ 49, 34 ]];
    for (let i = 0; i < 4; i++) {
      const ro = ringOff[i];
      const dy = Math.round(Math.sin(ph + i * Math.PI * 0.5) * 4.5);
      drawRing(cx + ro[0], hy + ro[1] + dy);
    }

    // 4. White cosmic mask with 3 dark crown points & swirling nebula hole center
    poly([[cx - 18, hy - 14], [cx - 14, hy - 34], [cx - 4, hy - 20], [cx + 2, hy - 38], [cx + 8, hy - 20], [cx + 16, hy - 32], [cx + 19, hy - 14]], (u, v, x, y) => v < 0.35 ? tone(7, x, y) : hatch(12, x, y, 1));
    commit(2);
    ell(cx + 1, hy - 1, 21.5, 21.0, (nx, ny, nd, x, y) => (nx > 0.65 || ny > 0.72) ? tone(3.5, x, y) : 1);
    commit(2);

    // Swirling nebula vortex in mask center (signature feature from 16bit!)
    ell(cx + 2, hy - 1, 10.6, 11.4, (nx, ny, nd, x, y) => {
      const ang = Math.atan2(ny, nx) + Math.sqrt(nd) * 4.2 + ph;
      if (nd < 0.14) return 1;
      return Math.sin(ang * 2) > 0.35 ? tone(4, x, y) : hatch(12, x, y, 1);
    });
    commit(1);

    // 5. Floating void stars
    star(cx - 32, hy - 28 + Math.round(Math.sin(ph) * 3), (t % 16 < 8) ? 4 : 3);
    star(cx + 34, hy - 28 - Math.round(Math.sin(ph) * 3), (t % 16 >= 8) ? 4 : 3);
    star(cx + 36, hy + 68 + Math.round(Math.cos(ph) * 3), 2);

    for (let i = 0; i < grid.length; i++) {
      const v = grid[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return voidboss_mono;
},
function(){
const paladin_mono = (() => {
  // パラディン　12fps・48コマ　1bit版画調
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
  function drawEyes(cx, cy, blink) {
    if (blink) {
      for (let i = -11; i <= -4; i++) { gset(cx + i, cy + 3, 2); gset(cx + i, cy + 4, 2); }
      for (let i = 5; i <= 12; i++) { gset(cx + i, cy + 3, 2); gset(cx + i, cy + 4, 2); }
    } else {
      const eye = (ex, rw, rh) => {
        ell(ex, cy + 2, rw, rh, (nx, ny, nd, x, y) => {
          if (ny < -0.45) return 2;
          if (Math.abs(nx) < 0.72 && ny > -0.5) {
            const ix = (nx - 0.1) / 0.68, iy = (ny - 0.05) / 0.85;
            if (ix * ix + iy * iy < 0.9) {
              if (iy < -0.1 && ix < 0 && Math.hypot(ix + 0.3, iy + 0.25) < 0.48) return 1;
              return iy > 0.28 ? tone(7, x, y) : 2;
            }
          }
          return 1;
        });
        for (let dx = -rw - 1; dx <= rw + 1; dx++) gset(ex + dx, cy + 2 - rh, 2);
      };
      eye(cx - 7, 4.4, 5.2);
      eye(cx + 9, 3.8, 5.0);
      commit(0);
    }
    for (let i = -11; i <= -4; i++) gset(cx + i, cy - 6, 2);
    for (let i = 5; i <= 12; i++) gset(cx + i, cy - 6, 2);
    gset(cx + 1, cy + 9, 2);
    for (let i = -2; i <= 4; i++) gset(cx + i, cy + 12, 2);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    grid.fill(0);

    const bob = Math.round(Math.sin(ph) * 2.0);
    const wave = Math.sin(ph) * 5.0;
    const blink = t >= 20 && t <= 22;
    const cx = 86, hy = 52 + bob;

    // 1. Billowing noble white cape behind left back with gold cross trim
    const cape = [[cx - 14, hy + 24]];
    pushQuad(cape, cx - 14, hy + 24, cx - 42, hy + 34, cx - 50 + wave * 0.6, hy + 62, 8);
    pushQuad(cape, cx - 50 + wave * 0.6, hy + 62, cx - 32 + wave * 0.3, hy + 72, cx - 12, hy + 68, 6);
    pushQuad(cape, cx - 12, hy + 68, cx + 6, hy + 66, cx + 10, hy + 28, 6);
    poly(cape, (u, v, x, y) => {
      if (v > 0.85) return tone(5, x, y);
      if (u < 0.25) return tone(2, x, y);
      return hatch(4.5, x, y, -1);
    });
    // Cross emblem on cape fold
    line(cx - 33, hy + 46, cx - 22, hy + 46, 2, 1);
    line(cx - 28, hy + 40, cx - 28, hy + 56, 2, 1);
    commit(2);

    // 2. Armored legs & silver sabatons
    cap(cx + 8, hy + 56, cx + 11, hy + 74, 6.2, (u, d, dx, dy, x, y) => dx > 2 ? tone(5, x, y) : 1);
    poly([[cx + 4, hy + 72], [cx + 20, hy + 72], [cx + 22, hy + 81], [cx + 3, hy + 81]], (u, v, x, y) => v < 0.35 ? 1 : tone(6, x, y));
    commit(2);
    cap(cx - 7, hy + 56, cx - 9, hy + 74, 6.4, (u, d, dx, dy, x, y) => dx < -2 ? 1 : tone(4, x, y));
    poly([[cx - 17, hy + 72], [cx - 1, hy + 72], [cx + 1, hy + 81], [cx - 18, hy + 81]], (u, v, x, y) => v < 0.35 ? 1 : tone(5, x, y));
    commit(2);

    // 3. Silver-white plate torso with gold cross & waist sash
    poly([[cx - 15, hy + 24], [cx + 16, hy + 24], [cx + 15, hy + 58], [cx - 15, hy + 58]], (u, v, x, y) => {
      if (v > 0.72 && v < 0.84) return hatch(9.5, x, y, 1);
      if (u > 0.74) return tone(5.5, x, y);
      return tone(1.5, x, y);
    });
    // Crisp engraved chest cross
    line(cx + 3, hy + 28, cx + 3, hy + 46, 2, 2);
    line(cx - 4, hy + 34, cx + 11, hy + 34, 2, 2);
    line(cx + 3, hy + 29, cx + 3, hy + 45, 1, 1);
    line(cx - 3, hy + 34, cx + 10, hy + 34, 1, 1);
    // Blue shoulder tassel cord
    line(cx - 8, hy + 26, cx - 3, hy + 34, 2, 1);
    commit(2);

    // 4. Far & near armored arms + rounded pauldrons
    ell(cx + 17, hy + 28, 7.6, 6.8, (nx, ny, nd, x, y) => ny < -0.25 ? 1 : tone(5, x, y));
    cap(cx + 18, hy + 31, cx + 22, hy + 49, 5.2, (u, d, dx, dy, x, y) => dx > 2 ? tone(5, x, y) : 1);
    ell(cx + 22, hy + 51, 5.0, 4.6, (nx, ny, nd, x, y) => tone(4, x, y));
    commit(2);
    ell(cx - 16, hy + 28, 8.2, 7.2, (nx, ny, nd, x, y) => ny < -0.3 ? 1 : tone(4.5, x, y));
    cap(cx - 16, hy + 32, cx - 19, hy + 49, 5.4, (u, d, dx, dy, x, y) => dx < -1.8 ? 1 : tone(5, x, y));
    ell(cx - 19, hy + 52, 5.2, 4.8, (nx, ny) => ny < -0.2 ? 1 : tone(6, cx, hy));
    commit(2);

    // 5. Blue hair ornament tassel peeking behind left ear
    cap(cx - 24, hy + 6, cx - 30, hy + 22 + Math.round(wave * 0.4), 3.6, (u, d, dx, dy, x, y) => u < 0.3 ? 1 : hatch(10, x, y, 1));
    commit(2);

    // 6. Heroic face
    ell(cx, hy + 1, 22.8, 20.6, (nx, ny, nd, x, y) => (nx > 0.68 || ny > 0.72) ? tone(3, x, y) : 1);
    ell(cx - 21, hy + 3, 4.2, 5.6, 1);
    commit(2);
    drawEyes(cx + 3, hy + 3, blink);

    // 7. Short neat blond hair with bright sunlit engraving highlight
    ell(cx - 1, hy - 14, 24.4, 13.0, (nx, ny, nd, x, y) => {
      if (ny < -0.22 && nx < 0.3) return 1;
      return tone(3.5, x, y);
    });
    poly([[cx - 24, hy - 10], [cx - 26, hy + 6], [cx - 17, hy + 12], [cx - 16, hy - 9]], (u, v, x, y) => u < 0.3 ? 1 : tone(4, x, y));
    poly([[cx - 14, hy - 17], [cx - 8, hy - 5], [cx - 1, hy - 16]], (u, v, x, y) => tone(3, x, y));
    poly([[cx - 1, hy - 17], [cx + 5, hy - 4], [cx + 12, hy - 16]], (u, v, x, y) => tone(3.5, x, y));
    poly([[cx + 10, hy - 17], [cx + 18, hy - 6], [cx + 23, hy - 16]], (u, v, x, y) => tone(4.5, x, y));
    commit(2);

    for (let i = 0; i < grid.length; i++) {
      const v = grid[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return paladin_mono;
},
function(){
const assassin_mono = (() => {
  // アサシン　12fps・48コマ　1bit版画調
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

    const bob = Math.round(Math.sin(ph) * 2.5);
    const wave = Math.sin(ph) * 6.0;
    const wave2 = Math.cos(ph) * 4.5;
    const blink = t >= 26 && t <= 28;
    const cx = 86, hy = 58 + bob;

    // 1. Long trailing crimson scarf fluttering left in smooth Bezier wave
    const sf = [[cx - 14, hy + 20]];
    pushQuad(sf, cx - 14, hy + 20, cx - 42, hy + 18 + wave, cx - 64, hy + 30 + wave2, 8);
    pushQuad(sf, cx - 64, hy + 30 + wave2, cx - 54, hy + 36 + wave2, cx - 50, hy + 46 + wave * 0.5, 6);
    pushQuad(sf, cx - 50, hy + 46 + wave * 0.5, cx - 34, hy + 34 + wave, cx - 14, hy + 32, 6);
    poly(sf, (u, v, x, y) => {
      if (v < 0.24) return 1;
      return hatch(8.0, x, y, -1);
    });
    commit(2);

    // 2. Crouched shinobi legs with bright shin wraps
    cap(cx + 8, hy + 52, cx + 22, hy + 72, 6.8, (u, d, dx, dy, x, y) => {
      if (u > 0.45 && u < 0.85 && (Math.round(u * 12) % 2 === 0)) return 1;
      return dx > 2 ? tone(6, x, y) : hatch(12, x, y, 1);
    });
    ell(cx + 25, hy + 75, 8.6, 4.8, (nx, ny) => ny < -0.3 ? 1 : 2);
    commit(2);
    cap(cx - 10, hy + 52, cx - 18, hy + 72, 7.2, (u, d, dx, dy, x, y) => {
      if (u > 0.45 && u < 0.85 && (Math.round(u * 12) % 2 === 0)) return 1;
      return dx < -2 ? tone(5, x, y) : hatch(12.2, x, y, -1);
    });
    ell(cx - 14, hy + 75, 8.6, 4.8, (nx, ny) => ny < -0.3 ? 1 : 2);
    commit(2);

    // 3. Dark crouched torso with crisp diagonal sash & waist belt
    poly([[cx - 15, hy + 22], [cx + 18, hy + 22], [cx + 18, hy + 55], [cx - 16, hy + 55]], (u, v, x, y) => {
      if (u < 0.22 && v < 0.5) return hatch(8.5, x, y, -1);
      return hatch(12.5, x, y, 1);
    });
    // Crisp bright sash across chest + waist belt
    line(cx - 14, hy + 24, cx + 17, hy + 49, 1, 2);
    line(cx - 15, hy + 47, cx + 17, hy + 47, 1, 2);
    commit(2);

    // 4. Arms with bright wrist wraps
    cap(cx + 16, hy + 27, cx + 28, hy + 42, 5.2, (u, d, dx, dy, x, y) => (u > 0.65 && u < 0.88) ? 1 : hatch(11.5, x, y, 1));
    ell(cx + 30, hy + 44, 4.6, 4.2, (nx, ny, nd, x, y) => tone(5, x, y));
    commit(2);
    cap(cx - 14, hy + 28, cx - 26, hy + 48, 5.6, (u, d, dx, dy, x, y) => (u > 0.62 && u < 0.86) ? 1 : hatch(11, x, y, -1));
    ell(cx - 28, hy + 50, 4.8, 4.4, (nx, ny, nd, x, y) => tone(4, x, y));
    commit(2);

    // 5. Pointed deep dark shinobi hood with crisp white top specular rim
    const hd = [[cx - 25, hy + 18]];
    pushQuad(hd, cx - 25, hy + 18, cx - 32, hy - 8, cx - 10, hy - 25, 8);
    pushQuad(hd, cx - 10, hy - 25, cx + 16, hy - 29, cx + 24, hy - 6, 8);
    pushQuad(hd, cx + 24, hy - 6, cx + 27, hy + 16, cx + 16, hy + 24, 6);
    pushQuad(hd, cx + 16, hy + 24, cx, hy + 28, cx - 25, hy + 18, 6);
    poly(hd, (u, v, x, y) => {
      if (v < 0.16 && u > 0.18 && u < 0.72) return 1;
      if (u < 0.25 && v < 0.5) return hatch(8, x, y, -1);
      return hatch(12.2, x, y, 1);
    });
    commit(2);

    // 6. Recessed pale eye slit + sharp blinking eyes
    poly([[cx - 9, hy - 2], [cx + 19, hy - 2], [cx + 18, hy + 6], [cx - 8, hy + 6]], 1);
    commit(1);
    if (blink) {
      for (let i = -5; i <= 1; i++) gset(cx + i, hy + 2, 2);
      for (let i = 7; i <= 14; i++) gset(cx + i, hy + 2, 2);
    } else {
      for (let i = -6; i <= 2; i++) gset(cx + i, hy - 1 + Math.round((i + 6) * 0.2), 2);
      for (let i = 6; i <= 15; i++) gset(cx + i, hy + 1 - Math.round((i - 6) * 0.2), 2);
      ell(cx - 2, hy + 3, 2.8, 2.3, (nx, ny) => ny < -0.1 && nx < -0.1 ? 1 : 2);
      ell(cx + 10, hy + 3, 2.6, 2.3, (nx, ny) => ny < -0.1 && nx < -0.1 ? 1 : 2);
      commit(0);
    }

    // 7. Wraparound neck scarf collar hiding lower face with fold ticks
    poly([[cx - 17, hy + 9], [cx + 22, hy + 9], [cx + 18, hy + 25], [cx - 16, hy + 25]], (u, v, x, y) => {
      if (v < 0.24) return 1;
      return hatch(7.5, x, y, 1);
    });
    line(cx - 12, hy + 18, cx + 16, hy + 15, 1, 1);
    commit(2);

    for (let i = 0; i < grid.length; i++) {
      const v = grid[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return assassin_mono;
},
function(){
const summoner_mono = (() => {
  // 召喚士　12fps・48コマ　1bit版画調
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
    const wave = Math.sin(ph) * 4.0;
    const blink = t >= 21 && t <= 23;
    const cx = 74, hy = 52 + bob;

    // 1. Long flowing back hair swaying left
    const bk = [[cx - 24, hy - 8]];
    pushQuad(bk, cx - 24, hy - 8, cx - 34, hy + 18, cx - 32 + wave * 0.6, hy + 46, 8);
    pushQuad(bk, cx - 32 + wave * 0.6, hy + 46, cx - 18, hy + 52, cx - 10, hy + 44, 6);
    pushQuad(bk, cx - 10, hy + 44, cx + 10, hy + 40, cx + 18, hy + 14, 6);
    bk.push([cx + 18, hy - 8]);
    poly(bk, (u, v, x, y) => (u < 0.28 && v < 0.45) ? hatch(7.5, x, y, -1) : hatch(11.2, x, y, 1));
    commit(2);

    // 2. White & blue ceremonial long robe with gold sash & center stole
    const robe = [[cx - 14, hy + 22], [cx + 14, hy + 22]];
    pushQuad(robe, cx + 14, hy + 22, cx + 22, hy + 46, cx + 24, hy + 72, 6);
    pushQuad(robe, cx + 24, hy + 72, cx + 2, hy + 76, cx - 24, hy + 72, 6);
    pushQuad(robe, cx - 24, hy + 72, cx - 22, hy + 46, cx - 14, hy + 22, 6);
    poly(robe, (u, v, x, y) => {
      if (v > 0.86) return tone(5, x, y);
      if (u > 0.36 && u < 0.68) return hatch(7.2, x, y, 1);
      return tone(1.5, x, y);
    });
    // Center diamond crest & gold sash
    poly([[cx + 2, hy + 29], [cx + 7, hy + 36], [cx + 2, hy + 43], [cx - 3, hy + 36]], 1);
    line(cx - 16, hy + 46, cx + 16, hy + 46, 2, 2);
    line(cx - 16, hy + 46, cx + 16, hy + 46, 1, 1);
    // Peek of shoes below hem
    ell(cx - 9, hy + 77, 6.2, 4.0, (nx, ny, nd, x, y) => tone(10, x, y));
    ell(cx + 10, hy + 77, 6.2, 4.0, (nx, ny, nd, x, y) => tone(10, x, y));
    commit(2);

    // 3. Outstretched right arm summoning glowing orb!
    cap(cx + 10, hy + 28, cx + 32, hy + 28, 6.2, (u, d, dx, dy, x, y) => dy > 2.2 ? tone(5, x, y) : 1);
    ell(cx + 36, hy + 28, 4.8, 4.2, 1);
    commit(2);
    // Near arm down holding robe fold
    cap(cx - 11, hy + 28, cx - 16, hy + 47, 5.6, (u, d, dx, dy, x, y) => dx > 2.2 ? tone(4, x, y) : 1);
    ell(cx - 16, hy + 50, 4.4, 4.2, 1);
    commit(2);

    // 4. Floating glowing summoning orb with radiating sparkle aura
    const ox = cx + 49, oy = hy + 18 + Math.round(Math.sin(ph * 2) * 3.5);
    const pulse = 10.5 + Math.sin(ph * 2) * 2.0;
    ell(ox, oy, pulse, pulse, (nx, ny, nd, x, y) => {
      if (nd < 0.36) return 1;
      return tone(Math.round((nd - 0.36) * 9), x, y);
    });
    commit(1);
    for (let i = 0; i < 4; i++) {
      const a = ph + i * Math.PI * 0.5;
      const sx = ox + Math.round(Math.cos(a) * (pulse + 6));
      const sy = oy + Math.round(Math.sin(a) * (pulse + 6));
      gset(sx, sy, 2); gset(sx - 1, sy, 1); gset(sx + 1, sy, 1); gset(sx, sy - 1, 1); gset(sx, sy + 1, 1);
    }

    // 5. Pretty chibi face
    ell(cx, hy + 1, 22.0, 19.6, (nx, ny, nd, x, y) => (nx > 0.68 || ny > 0.72) ? tone(3, x, y) : 1);
    commit(2);
    if (blink) {
      for (let i = -11; i <= -4; i++) { gset(cx + i, hy + 4, 2); gset(cx + i, hy + 5, 2); }
      for (let i = 5; i <= 12; i++) { gset(cx + i, hy + 4, 2); gset(cx + i, hy + 5, 2); }
    } else {
      for (const [ex, rw] of [[cx - 6, 4.4], [cx + 9, 3.8]]) {
        ell(ex, hy + 3, rw, 5.2, (nx, ny, nd, x, y) => {
          if (ny < -0.42) return 2;
          if (Math.abs(nx) < 0.7 && ny > -0.5) {
            if (ny < 0 && nx < 0.1 && Math.hypot(nx + 0.25, ny + 0.22) < 0.38) return 1;
            return ny > 0.28 ? tone(7, x, y) : 2;
          }
          return 1;
        });
        for (let dx = -rw - 1; dx <= rw + 1; dx++) gset(ex + dx, hy - 3, 2);
      }
      commit(0);
    }
    for (let i = -2; i <= 4; i++) gset(cx + i, hy + 12, 2);

    // 6. Hair crown + side locks + gold forehead circlet with gem
    ell(cx - 1, hy - 11, 24.4, 13.8, (nx, ny, nd, x, y) => {
      if (ny < -0.2 && ny > -0.48 && nx > -0.55 && nx < 0.35) return 1;
      return hatch(10.8, x, y, -1);
    });
    poly([[cx - 24, hy - 10], [cx - 21, hy + 18], [cx - 15, hy + 15], [cx - 14, hy - 9]], (u, v, x, y) => u < 0.28 ? 1 : hatch(10, x, y, 1));
    poly([[cx - 12, hy - 13], [cx - 7, hy - 3], [cx, hy - 12]], (u, v, x, y) => hatch(10.5, x, y, 1));
    poly([[cx, hy - 17], [cx + 6, hy - 4], [cx + 12, hy - 16]], (u, v, x, y) => hatch(11, x, y, 1));
    poly([[cx + 11, hy - 17], [cx + 17, hy - 5], [cx + 22, hy - 16]], (u, v, x, y) => hatch(11.5, x, y, 1));
    line(cx - 20, hy - 10, cx + 20, hy - 10, 1, 2);
    line(cx - 20, hy - 8, cx + 20, hy - 8, 2, 1);
    ell(cx + 3, hy - 9, 3.2, 3.2, (nx, ny) => ny < -0.2 ? 1 : 2);
    commit(2);

    for (let i = 0; i < grid.length; i++) {
      const v = grid[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return summoner_mono;
},
function(){
const necromancer_mono = (() => {
  // ネクロマンサー　12fps・48コマ　1bit版画調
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

    const bob = Math.round(Math.sin(ph) * 2.5);
    const wave = Math.sin(ph) * 4.5;
    const cx = 74, hy = 52 + bob;

    // 1. Long tattered dark robe swaying subtly
    const robe = [[cx - 22, hy + 20], [cx + 22, hy + 20]];
    pushQuad(robe, cx + 22, hy + 20, cx + 28, hy + 48, cx + 26 + wave * 0.4, hy + 72, 6);
    robe.push([cx + 16, hy + 68], [cx + 8, hy + 78], [cx - 2, hy + 70], [cx - 12, hy + 79], [cx - 22, hy + 68], [cx - 28 + wave * 0.5, hy + 74]);
    pushQuad(robe, cx - 28 + wave * 0.5, hy + 74, cx - 30, hy + 48, cx - 22, hy + 20, 6);
    poly(robe, (u, v, x, y) => {
      if (v > 0.86) return hatch(8, x, y, 1);
      if (u < 0.25) return hatch(8.5, x, y, -1);
      return hatch(11.8, x, y, 1);
    });
    // Vertical drapery highlight lines so dark robe breathes cleanly
    line(cx - 8, hy + 38, cx - 10, hy + 66, 1, 1);
    line(cx + 8, hy + 38, cx + 10, hy + 66, 1, 1);
    commit(2);

    // 2. Shoulder mantle + pale skull pendant clasp
    poly([[cx - 28, hy + 18], [cx, hy + 34], [cx + 28, hy + 18], [cx + 32, hy + 32], [cx, hy + 40], [cx - 32, hy + 32]], (u, v, x, y) => v < 0.22 || v > 0.86 ? 1 : hatch(10, x, y, -1));
    commit(2);
    // Bone skull pendant at chest
    ell(cx + 2, hy + 35, 6.8, 6.0, 1);
    ell(cx - 1, hy + 35, 1.4, 1.5, 2);
    ell(cx + 5, hy + 35, 1.4, 1.5, 2);
    gset(cx + 2, hy + 39, 2);
    commit(1);

    // 3. Raised right arm summoning eerie soul wisp
    cap(cx + 18, hy + 30, cx + 38, hy + 24, 6.8, (u, d, dx, dy, x, y) => dy < -2 ? 1 : hatch(11.5, x, y, 1));
    ell(cx + 42, hy + 22, 4.4, 4.0, 1);
    commit(2);
    // Floating soul wisp flame above hand
    const wx = cx + 44, wy = hy + 6 + Math.round(Math.sin(ph * 2) * 3.5);
    const fl = [[wx, wy - 12]];
    pushQuad(fl, wx, wy - 12, wx + 8, wy - 4, wx + 5, wy + 5, 6);
    pushQuad(fl, wx + 5, wy + 5, wx, wy + 9, wx - 5, wy + 5, 5);
    pushQuad(fl, wx - 5, wy + 5, wx - 8, wy - 4, wx, wy - 12, 6);
    poly(fl, (u, v, x, y) => v > 0.35 ? 1 : tone(5, x, y));
    commit(1);

    // 4. Deep dark pointed hood with strong white top rim
    const hood = [[cx - 28, hy + 22]];
    pushQuad(hood, cx - 28, hy + 22, cx - 35, hy - 8, cx - 10, hy - 28, 8);
    pushQuad(hood, cx - 10, hy - 28, cx + 16, hy - 30, cx + 26, hy - 10, 8);
    pushQuad(hood, cx + 26, hy - 10, cx + 30, hy + 14, cx + 20, hy + 24, 6);
    pushQuad(hood, cx + 20, hy + 24, cx, hy + 28, cx - 28, hy + 22, 6);
    poly(hood, (u, v, x, y) => {
      if (v < 0.16 && u > 0.15 && u < 0.72) return 1;
      if (u < 0.25 && v < 0.55) return hatch(8.2, x, y, -1);
      return hatch(12, x, y, 1);
    });
    commit(2);

    // 5. Recessed pale eerie face framed inside dark hood
    ell(cx + 3, hy + 3, 15.2, 14.5, (nx, ny, nd, x, y) => (ny < -0.35) ? hatch(12, x, y, 1) : tone(2.5, x, y));
    commit(1);
    // Dark eye sockets with glowing twin white eyes
    ell(cx - 2, hy + 2, 4.6, 3.8, (nx, ny) => Math.hypot(nx, ny) < 0.45 ? 1 : 2);
    ell(cx + 9, hy + 2, 4.2, 3.8, (nx, ny) => Math.hypot(nx, ny) < 0.45 ? 1 : 2);
    commit(0);
    // Pale stern mouth line
    for (let i = -1; i <= 7; i++) gset(cx + i, hy + 11, 2);

    for (let i = 0; i < grid.length; i++) {
      const v = grid[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return necromancer_mono;
},
function(){
const dancer_mono = (() => {
  // 踊り子　12fps・48コマ　1bit版画調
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

    const bob = Math.round(Math.sin(ph * 2) * 2.5);
    const sway = Math.round(Math.sin(ph) * 2.8);
    const wave = Math.sin(ph) * 6.0;
    const blink = t >= 23 && t <= 25;
    const cx = 80, hy = 52 + bob;

    // 1. Long dark back hair fluttering left
    const bk = [[cx - 24, hy - 8]];
    pushQuad(bk, cx - 24, hy - 8, cx - 36, hy + 16, cx - 38 + wave * 0.5, hy + 40, 8);
    pushQuad(bk, cx - 38 + wave * 0.5, hy + 40, cx - 24, hy + 46, cx - 12, hy + 38, 6);
    pushQuad(bk, cx - 12, hy + 38, cx + 10, hy + 34, cx + 18, hy + 12, 6);
    bk.push([cx + 18, hy - 8]);
    poly(bk, (u, v, x, y) => (u < 0.28 && v < 0.45) ? hatch(8, x, y, -1) : hatch(11.6, x, y, 1));
    commit(2);

    // 2. Fluttering turquoise waist veil scarf trailing left with gold coins
    const sf = [[cx - 10 + sway, hy + 42]];
    pushQuad(sf, cx - 10 + sway, hy + 42, cx - 34, hy + 46 + wave * 0.4, cx - 50 + wave, hy + 68, 8);
    pushQuad(sf, cx - 50 + wave, hy + 68, cx - 30 + wave * 0.5, hy + 78, cx - 16 + sway, hy + 64, 6);
    pushQuad(sf, cx - 16 + sway, hy + 64, cx - 12, hy + 52, cx - 10 + sway, hy + 42, 5);
    poly(sf, (u, v, x, y) => v > 0.85 ? 1 : hatch(6.0, x, y, -1));
    commit(2);

    // 3. Bare ankles & cute dancing slippers with ankle bangles
    cap(cx + 6 + sway * 0.5, hy + 64, cx + 9, hy + 76, 4.4, 1);
    ell(cx + 11, hy + 79, 6.4, 4.0, (nx, ny) => ny < -0.2 ? tone(4, cx, hy) : 2);
    cap(cx - 8 + sway * 0.5, hy + 64, cx - 10, hy + 76, 4.4, 1);
    ell(cx - 8, hy + 79, 6.4, 4.0, (nx, ny) => ny < -0.2 ? tone(4, cx, hy) : 2);
    commit(2);

    // 4. Bare midriff + ethnic bodice + flared red harem skirt with gold coin belt
    poly([[cx - 12, hy + 23], [cx + 12, hy + 23], [cx + 10, hy + 34], [cx - 10, hy + 34]], (u, v, x, y) => hatch(8.5, x, y, 1));
    poly([[cx - 9, hy + 34], [cx + 9, hy + 34], [cx + 10 + sway, hy + 44], [cx - 10 + sway, hy + 44]], 1);
    const sk = [[cx - 12 + sway, hy + 43], [cx + 12 + sway, hy + 43]];
    pushQuad(sk, cx + 12 + sway, hy + 43, cx + 24 + sway * 0.5, hy + 58, cx + 22, hy + 70, 6);
    pushQuad(sk, cx + 22, hy + 70, cx, hy + 76, cx - 22, hy + 70, 6);
    pushQuad(sk, cx - 22, hy + 70, cx - 24 + sway * 0.5, hy + 58, cx - 12 + sway, hy + 43, 6);
    poly(sk, (u, v, x, y) => {
      if (v < 0.16) return 1;
      if (v > 0.85) return tone(4, x, y);
      return hatch(8.0, x, y, 1);
    });
    // Coin dots along hip belt
    for (let x = -10; x <= 10; x += 5) gset(cx + x + sway, hy + 47, 2);
    commit(2);

    // 5. Raised joyful right arm + graceful curved left arm with bangles
    cap(cx + 12, hy + 26, cx + 30, hy + 16 - Math.round(Math.sin(ph) * 3), 4.4, (u, d, dx, dy, x, y) => dy > 1.8 ? tone(3.5, x, y) : 1);
    ell(cx + 33, hy + 14 - Math.round(Math.sin(ph) * 3), 4.2, 3.8, 1);
    line(cx + 25, hy + 16, cx + 27, hy + 22, 2, 1);
    commit(2);
    cap(cx - 11, hy + 26, cx - 22, hy + 41, 4.4, 1);
    ell(cx - 24, hy + 43, 4.2, 3.8, 1);
    line(cx - 20, hy + 36, cx - 15, hy + 39, 2, 1);
    commit(2);

    // 6. Radiant chibi face & happy eyes
    ell(cx, hy + 1, 22.0, 19.6, (nx, ny, nd, x, y) => (nx > 0.68 || ny > 0.72) ? tone(3, x, y) : 1);
    ell(cx - 21, hy + 6, 3.5, 3.5, (nx, ny) => Math.hypot(nx, ny) > 0.5 ? 2 : 1);
    commit(2);
    if (blink) {
      for (let i = -11; i <= -4; i++) { gset(cx + i, hy + 4 - Math.round(Math.sin((i + 11) / 7 * Math.PI) * 2), 2); }
      for (let i = 5; i <= 12; i++) { gset(cx + i, hy + 4 - Math.round(Math.sin((i - 5) / 7 * Math.PI) * 2), 2); }
    } else {
      for (const [ex, rw] of [[cx - 6, 4.4], [cx + 9, 3.8]]) {
        ell(ex, hy + 3, rw, 5.2, (nx, ny, nd, x, y) => {
          if (ny < -0.42) return 2;
          if (Math.abs(nx) < 0.7 && ny > -0.5) {
            if (ny < 0 && nx < 0.1 && Math.hypot(nx + 0.25, ny + 0.22) < 0.38) return 1;
            return ny > 0.28 ? tone(7, x, y) : 2;
          }
          return 1;
        });
        for (let dx = -rw - 1; dx <= rw + 1; dx++) gset(ex + dx, hy - 3, 2);
      }
      commit(0);
    }
    for (let i = -2; i <= 5; i++) gset(cx + i, hy + 12 + (i === -2 || i === 5 ? -1 : 0), 2);

    // 7. Dark flowing crown + gold headband + center jewel
    ell(cx - 1, hy - 11, 24.4, 13.8, (nx, ny, nd, x, y) => {
      if (ny < -0.2 && ny > -0.48 && nx > -0.55 && nx < 0.35) return 1;
      return hatch(11.4, x, y, -1);
    });
    poly([[cx - 24, hy - 10], [cx - 21, hy + 14], [cx - 15, hy + 12], [cx - 14, hy - 9]], (u, v, x, y) => u < 0.28 ? 1 : hatch(10.5, x, y, 1));
    poly([[cx - 12, hy - 13], [cx - 6, hy - 3], [cx, hy - 12]], (u, v, x, y) => hatch(11, x, y, 1));
    poly([[cx, hy - 17], [cx + 6, hy - 4], [cx + 12, hy - 16]], (u, v, x, y) => hatch(11.2, x, y, 1));
    line(cx - 20, hy - 10, cx + 20, hy - 10, 1, 2);
    line(cx - 20, hy - 8, cx + 20, hy - 8, 2, 1);
    ell(cx + 3, hy - 9, 3.0, 3.0, 1);
    gset(cx + 3, hy - 9, 2);
    commit(2);

    for (let i = 0; i < grid.length; i++) {
      const v = grid[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dancer_mono;
}
]);
