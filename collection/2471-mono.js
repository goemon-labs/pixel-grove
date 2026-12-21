window.pixelBatch("2471-mono",[
function(){
const samuraigeneral_mono = (() => {
  // 侍大将　12fps・48コマ　1bit版画調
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
    const wave = Math.sin(ph) * 4.5;
    const blink = t >= 24 && t <= 26;
    const cx = 82, hy = 58 + bob;

    // 1. Navy jimbaori surcoat billowing left with white kamon crest
    const coat = [[cx - 16, hy + 20]];
    pushQuad(coat, cx - 16, hy + 20, cx - 38, hy + 30, cx - 44 + wave * 0.5, hy + 62, 7);
    pushQuad(coat, cx - 44 + wave * 0.5, hy + 62, cx - 26, hy + 72, cx - 12, hy + 64, 6);
    coat.push([cx - 12, hy + 22]);
    poly(coat, (u, v, x, y) => v > 0.85 ? 1 : hatch(11.8, x, y, 1));
    ell(cx - 28, hy + 46, 5.2, 5.2, (nx, ny) => Math.hypot(nx, ny) > 0.65 ? 1 : (Math.hypot(nx, ny) < 0.25 ? 1 : 2));
    commit(2);

    // 2. Wide armored legs & waraji greaves
    cap(cx + 10, hy + 54, cx + 14, hy + 71, 7.6, (u, d, dx, dy, x, y) => (Math.floor(y / 5) % 2 === 0) ? 1 : hatch(9.5, x, y, 1));
    poly([[cx + 6, hy + 70], [cx + 25, hy + 70], [cx + 27, hy + 77], [cx + 4, hy + 77]], (u, v) => v < 0.3 ? 1 : 2);
    cap(cx - 10, hy + 54, cx - 14, hy + 71, 7.6, (u, d, dx, dy, x, y) => (Math.floor(y / 5) % 2 === 0) ? 1 : hatch(9.0, x, y, -1));
    poly([[cx - 23, hy + 70], [cx - 4, hy + 70], [cx - 2, hy + 77], [cx - 25, hy + 77]], (u, v) => v < 0.3 ? 1 : 2);
    commit(2);

    // 3. Crimson laced tosei-gusoku armor torso & kusazuri skirts
    poly([[cx - 17, hy + 22], [cx + 17, hy + 22], [cx + 16, hy + 52], [cx - 16, hy + 52]], (u, v, x, y) => {
      if (y % 6 === 0) return 1;
      if (y % 6 === 1) return 2;
      return hatch(8.5, x, y, 1);
    });
    // Flared kusazuri armored skirt plates
    for (const dx of [-13, 0, 13]) {
      poly([[cx + dx - 7, hy + 50], [cx + dx + 7, hy + 50], [cx + dx + 9, hy + 62], [cx + dx - 9, hy + 62]], (u, v, x, y) => (y % 5 === 0) ? 1 : hatch(8.8, x, y, 1));
    }
    commit(2);

    // 4. Layered sode shoulder plates & gauntlets
    poly([[cx + 16, hy + 22], [cx + 31, hy + 24], [cx + 33, hy + 42], [cx + 17, hy + 40]], (u, v, x, y) => (y % 5 === 0) ? 1 : hatch(9.5, x, y, 1));
    ell(cx + 25, hy + 49, 5.2, 5.0, (nx, ny, nd, x, y) => tone(5, x, y));
    poly([[cx - 16, hy + 22], [cx - 31, hy + 24], [cx - 33, hy + 42], [cx - 17, hy + 40]], (u, v, x, y) => (y % 5 === 0) ? 1 : hatch(8.8, x, y, -1));
    ell(cx - 25, hy + 49, 5.2, 5.0, (nx, ny, nd, x, y) => tone(5, x, y));
    commit(2);

    // 5. Flared shikoro neck guards behind face
    poly([[cx - 29, hy + 2], [cx - 24, hy + 20], [cx - 13, hy + 18], [cx - 13, hy + 2]], (u, v, x, y) => (y % 5 === 0) ? 1 : hatch(9.2, x, y, -1));
    poly([[cx + 14, hy + 2], [cx + 24, hy + 2], [cx + 28, hy + 18], [cx + 14, hy + 20]], (u, v, x, y) => (y % 5 === 0) ? 1 : hatch(10, x, y, 1));
    commit(2);

    // 6. Stern samurai face
    ell(cx + 1, hy + 4, 17.5, 16.0, (nx, ny, nd, x, y) => (nx > 0.65 || ny > 0.72) ? tone(3.5, x, y) : 1);
    commit(2);
    if (blink) {
      for (let i = -9; i <= -2; i++) gset(cx + i, hy + 6, 2);
      for (let i = 5; i <= 12; i++) gset(cx + i, hy + 6, 2);
    } else {
      for (let i = -10; i <= -2; i++) { gset(cx + i, hy + 1 + Math.round((i + 10) * 0.2), 2); gset(cx + i, hy + 2 + Math.round((i + 10) * 0.2), 2); }
      for (let i = 4; i <= 12; i++) { gset(cx + i, hy + 3 - Math.round((i - 4) * 0.2), 2); gset(cx + i, hy + 4 - Math.round((i - 4) * 0.2), 2); }
      ell(cx - 5, hy + 7, 3.2, 3.0, (nx, ny) => ny < -0.1 && nx < -0.1 ? 1 : 2);
      ell(cx + 8, hy + 7, 3.0, 3.0, (nx, ny) => ny < -0.1 && nx < -0.1 ? 1 : 2);
      commit(0);
    }
    for (let i = -2; i <= 5; i++) gset(cx + i, hy + 14, 2);

    // 7. Grand crimson kabuto dome + HUGE golden kuwagata crescent horns!
    const dome = [[cx - 24, hy + 2]];
    pushQuad(dome, cx - 24, hy + 2, cx - 24, hy - 22, cx, hy - 24, 8);
    pushQuad(dome, cx, hy - 24, cx + 24, hy - 22, cx + 24, hy + 2, 8);
    dome.push([cx + 27, hy + 4], [cx - 27, hy + 4]);
    poly(dome, (u, v, x, y) => {
      if (v < 0.22) return 1;
      if (v > 0.78) return 2;
      return hatch(8.5, x, y, 1);
    });
    commit(2);
    // Sweeping golden kuwagata horns curving left & right upward
    const drawKuwagata = (dir) => {
      const h = [[cx + dir * 2, hy - 12]];
      pushQuad(h, cx + dir * 2, hy - 12, cx + dir * 22, hy - 26, cx + dir * 32, hy - 48, 8);
      pushQuad(h, cx + dir * 32, hy - 48, cx + dir * 18, hy - 32, cx + dir * 2, hy - 22, 7);
      poly(h, (u, v, x, y) => v < 0.35 ? 1 : tone(3.5, x, y));
    };
    drawKuwagata(-1);
    drawKuwagata(1);
    // Central sun disc maedate crest
    ell(cx + 1, hy - 15, 5.2, 5.2, 1);
    commit(2);

    for (let i = 0; i < grid.length; i++) {
      const v = grid[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return samuraigeneral_mono;
},
function(){
const martialartist_mono = (() => {
  // 格闘家　12fps・48コマ　1bit版画調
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

    const bounce = Math.round(Math.abs(Math.sin(ph * 2)) * 3.0);
    const wave = Math.sin(ph) * 6.0;
    const punch = Math.round(Math.sin(ph * 2) * 3.0);
    const cx = 76, hy = 52 + bounce;

    // 1. Fluttering hachimaki headband tails behind left
    const t1 = [[cx - 21, hy - 8]];
    pushQuad(t1, cx - 21, hy - 8, cx - 40, hy - 14 + wave, cx - 56, hy - 4 + wave * 0.8, 7);
    pushQuad(t1, cx - 56, hy - 4 + wave * 0.8, cx - 42, hy - 4 + wave, cx - 21, hy - 2, 7);
    poly(t1, (u, v, x, y) => v < 0.3 ? 1 : hatch(8.5, x, y, 1));
    commit(2);

    // 2. Wide barefoot karate stance legs & white gi trousers
    cap(cx + 10, hy + 52, cx + 22, hy + 72, 7.6, (u, d, dx, dy, x, y) => dx > 2 ? tone(4, x, y) : 1);
    ell(cx + 26, hy + 76, 8.2, 4.2, (nx, ny, nd, x, y) => tone(2, x, y));
    cap(cx - 10, hy + 52, cx - 22, hy + 72, 7.6, (u, d, dx, dy, x, y) => dx < -2 ? 1 : tone(3.5, x, y));
    ell(cx - 21, hy + 76, 8.2, 4.2, (nx, ny, nd, x, y) => tone(2, x, y));
    commit(2);

    // 3. White karate gi torso with V-collar & black belt with hanging knot tails
    poly([[cx - 15, hy + 23], [cx + 15, hy + 23], [cx + 17, hy + 56], [cx - 17, hy + 56]], (u, v, x, y) => {
      if (u > 0.78) return tone(4, x, y);
      return tone(1.5, x, y);
    });
    line(cx - 6, hy + 23, cx + 4, hy + 38, 2, 1);
    line(cx + 8, hy + 23, cx + 2, hy + 38, 2, 1);
    // Black belt & flying knot ends
    poly([[cx - 17, hy + 44], [cx + 17, hy + 44], [cx + 17, hy + 49], [cx - 17, hy + 49]], 2);
    line(cx + 3, hy + 48, cx - 4, hy + 60, 2, 2);
    line(cx + 5, hy + 48, cx + 11, hy + 59, 2, 2);
    commit(2);

    // 4. Raised forward punching guard fist (right arm) & back guard fist (left arm)
    cap(cx + 13, hy + 28, cx + 38 + punch, hy + 30 - Math.round(bounce * 0.5), 5.6, (u, d, dx, dy, x, y) => u < 0.68 ? tone(1.5, x, y) : tone(2.5, x, y));
    ell(cx + 42 + punch, hy + 30 - Math.round(bounce * 0.5), 6.2, 5.4, (nx, ny) => ny < -0.2 ? 1 : tone(3, cx, hy));
    commit(2);
    cap(cx - 12, hy + 29, cx + 6 - punch * 0.5, hy + 36, 5.8, 1);
    ell(cx + 10 - punch * 0.5, hy + 36, 5.8, 5.0, 1);
    commit(2);

    // 5. Fierce determined face
    ell(cx, hy + 1, 21.5, 19.6, (nx, ny, nd, x, y) => (nx > 0.68 || ny > 0.72) ? tone(3, x, y) : 1);
    commit(2);
    for (let i = -11; i <= -3; i++) { gset(cx + i, hy - 3 + Math.round((i + 11) * 0.25), 2); gset(cx + i, hy - 2 + Math.round((i + 11) * 0.25), 2); }
    for (let i = 4; i <= 12; i++) { gset(cx + i, hy - 1 - Math.round((i - 4) * 0.25), 2); gset(cx + i, hy - Math.round((i - 4) * 0.25), 2); }
    for (const [ex, rw] of [[cx - 6, 4.0], [cx + 8, 3.6]]) {
      ell(ex, hy + 4, rw, 4.4, (nx, ny, nd, x, y) => {
        if (ny < -0.45) return 2;
        if (Math.abs(nx) < 0.72 && ny > -0.5) {
          if (ny < 0 && nx < 0 && Math.hypot(nx + 0.2, ny + 0.2) < 0.35) return 1;
          return 2;
        }
        return 1;
      });
    }
    commit(0);
    for (let i = -2; i <= 5; i++) gset(cx + i, hy + 12, 2);

    // 6. Spiky dark hair & red hachimaki headband
    const hr = [[cx - 23, hy - 6], [cx - 28, hy - 18], [cx - 17, hy - 15], [cx - 13, hy - 29], [cx - 2, hy - 19], [cx + 8, hy - 30], [cx + 14, hy - 16], [cx + 25, hy - 20], [cx + 22, hy - 6]];
    poly(hr, (u, v, x, y) => (v > 0.25 && v < 0.45 && u > 0.2 && u < 0.68) ? 1 : hatch(11.6, x, y, -1));
    poly([[cx - 22, hy - 10], [cx + 22, hy - 10], [cx + 22, hy - 4], [cx - 22, hy - 4]], (u, v, x, y) => v < 0.32 ? 1 : hatch(8.0, x, y, 1));
    commit(2);

    for (let i = 0; i < grid.length; i++) {
      const v = grid[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return martialartist_mono;
},
function(){
const musketeer_mono = (() => {
  // 銃士　12fps・48コマ　1bit版画調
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
    const cx = 82, hy = 58 + bob;

    // 1. Huge sweeping white plume feather fluttering left from hat!
    const pl = [[cx - 18, hy - 14]];
    pushQuad(pl, cx - 18, hy - 14, cx - 44, hy - 28 + wave * 0.5, cx - 54, hy - 16 + wave, 8);
    pushQuad(pl, cx - 54, hy - 16 + wave, cx - 42, hy - 2 + wave * 0.6, cx - 18, hy - 6, 7);
    poly(pl, (u, v, x, y) => v > 0.72 ? tone(3.5, x, y) : 1);
    line(cx - 50, hy - 15 + wave, cx - 18, hy - 10, 2, 1);
    commit(2);

    // 2. Tall leather boots
    cap(cx + 8, hy + 56, cx + 11, hy + 72, 6.4, (u, d, dx, dy, x, y) => u < 0.2 ? 1 : hatch(10.5, x, y, 1));
    poly([[cx + 4, hy + 70], [cx + 21, hy + 70], [cx + 23, hy + 78], [cx + 3, hy + 78]], (u, v) => v < 0.25 ? tone(5, cx, hy) : hatch(11.5, cx, hy, 1));
    cap(cx - 8, hy + 56, cx - 10, hy + 72, 6.4, (u, d, dx, dy, x, y) => u < 0.2 ? 1 : hatch(10, x, y, -1));
    poly([[cx - 17, hy + 70], [cx, hy + 70], [cx + 2, hy + 78], [cx - 18, hy + 78]], (u, v) => v < 0.25 ? tone(5, cx, hy) : hatch(11, cx, hy, 1));
    commit(2);

    // 3. Blue tabard coat with bold white/gold cross & leather belt
    poly([[cx - 16, hy + 22], [cx + 16, hy + 22], [cx + 19, hy + 58], [cx - 19, hy + 58]], (u, v, x, y) => {
      if (v > 0.65 && v < 0.76) return 2;
      return hatch(8.5, x, y, 1);
    });
    // Cross emblem on chest
    line(cx + 2, hy + 26, cx + 2, hy + 46, 1, 2);
    line(cx - 6, hy + 34, cx + 11, hy + 34, 1, 2);
    // White lace collar
    poly([[cx - 15, hy + 21], [cx + 15, hy + 21], [cx + 11, hy + 28], [cx, hy + 25], [cx - 11, hy + 28]], 1);
    commit(2);

    // 4. Arms with white cuffs
    cap(cx + 14, hy + 27, cx + 22, hy + 46, 5.2, (u, d, dx, dy, x, y) => u > 0.72 ? 1 : hatch(9, x, y, 1));
    ell(cx + 23, hy + 49, 4.6, 4.4, 1);
    cap(cx - 14, hy + 27, cx - 22, hy + 46, 5.2, (u, d, dx, dy, x, y) => u > 0.72 ? 1 : hatch(8.5, x, y, -1));
    ell(cx - 23, hy + 49, 4.6, 4.4, 1);
    commit(2);

    // 5. Chestnut wavy hair framing face
    ell(cx - 1, hy + 2, 23.0, 18.0, (nx, ny, nd, x, y) => hatch(9.2, x, y, -1));
    ell(cx + 1, hy + 3, 19.6, 17.5, (nx, ny, nd, x, y) => (nx > 0.68 || ny > 0.72) ? tone(3, x, y) : 1);
    commit(2);

    if (blink) {
      for (let i = -9; i <= -2; i++) gset(cx + i, hy + 6, 2);
      for (let i = 5; i <= 12; i++) gset(cx + i, hy + 6, 2);
    } else {
      for (const [ex, rw] of [[cx - 5, 4.0], [cx + 8, 3.6]]) {
        ell(ex, hy + 5, rw, 4.8, (nx, ny, nd, x, y) => {
          if (ny < -0.45) return 2;
          if (Math.abs(nx) < 0.7 && ny > -0.5) {
            if (ny < 0 && nx < 0 && Math.hypot(nx + 0.22, ny + 0.2) < 0.36) return 1;
            return ny > 0.3 ? tone(6, x, y) : 2;
          }
          return 1;
        });
      }
      commit(0);
    }
    for (let i = -1; i <= 5; i++) gset(cx + i, hy + 13, 2);

    // 6. Wide-brimmed navy musketeer hat upturned on left with bright band
    const crown = [[cx - 20, hy - 8], [cx - 16, hy - 30], [cx + 16, hy - 30], [cx + 20, hy - 8]];
    poly(crown, (u, v, x, y) => v > 0.72 ? 1 : hatch(11.6, x, y, -1));
    const brim = [[cx - 34, hy - 14]];
    pushQuad(brim, cx - 34, hy - 14, cx, hy - 4, cx + 33, hy - 9, 8);
    pushQuad(brim, cx + 33, hy - 9, cx, hy - 1, cx - 34, hy - 10, 8);
    poly(brim, (u, v, x, y) => v < 0.32 ? 1 : hatch(12, x, y, 1));
    commit(2);

    for (let i = 0; i < grid.length; i++) {
      const v = grid[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return musketeer_mono;
},
function(){
const pirateapprentice_mono = (() => {
  // 見習い海賊　12fps・48コマ　1bit版画調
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

    const hop = Math.round(Math.abs(Math.sin(ph * 2)) * 3.5);
    const wave = Math.sin(ph) * 6.0;
    const blink = t >= 20 && t <= 22;
    const cx = 86, hy = 52 - hop;

    // 1. Fluttering bandana knot tails trailing left
    const t1 = [[cx - 21, hy - 8]];
    pushQuad(t1, cx - 21, hy - 8, cx - 42, hy - 14 + wave, cx - 58, hy - 2 + wave * 0.7, 7);
    pushQuad(t1, cx - 58, hy - 2 + wave * 0.7, cx - 44, hy - 1 + wave, cx - 22, hy + 2, 7);
    poly(t1, (u, v, x, y) => v < 0.28 ? 1 : hatch(7.5, x, y, 1));
    commit(2);

    // 2. Navy cropped trousers & brown boots
    cap(cx + 8, hy + 56, cx + 11, hy + 70, 6.2, (u, d, dx, dy, x, y) => hatch(11, x, y, 1));
    poly([[cx + 4, hy + 68], [cx + 21, hy + 68], [cx + 22, hy + 77], [cx + 3, hy + 77]], (u, v) => v < 0.25 ? 1 : hatch(10, cx, hy, 1));
    cap(cx - 8, hy + 56, cx - 10, hy + 70, 6.2, (u, d, dx, dy, x, y) => hatch(10.5, x, y, -1));
    poly([[cx - 17, hy + 68], [cx, hy + 68], [cx + 1, hy + 77], [cx - 18, hy + 77]], (u, v) => v < 0.25 ? 1 : hatch(9.5, cx, hy, 1));
    commit(2);

    // 3. Horizontal striped sailor shirt + open leather vest + buckle belt
    poly([[cx - 16, hy + 23], [cx + 16, hy + 23], [cx + 17, hy + 58], [cx - 17, hy + 58]], (u, v, x, y) => {
      if (v > 0.7 && v < 0.84) return (u > 0.38 && u < 0.65) ? 1 : 2;
      if (v > 0.84) return hatch(11, x, y, 1);
      if (u < 0.26 || u > 0.76) return hatch(9.5, x, y, -1);
      return (Math.floor(y / 5) % 2 === 0) ? 1 : hatch(10, x, y, 1);
    });
    commit(2);

    // 4. Arms
    cap(cx + 15, hy + 27, cx + 24, hy + 46, 5.0, (u, d, dx, dy, x, y) => u < 0.4 ? ((Math.floor(y / 5) % 2 === 0) ? 1 : 2) : 1);
    ell(cx + 25, hy + 48, 4.6, 4.4, 1);
    cap(cx - 15, hy + 27, cx - 22, hy + 46, 5.0, (u, d, dx, dy, x, y) => u < 0.4 ? ((Math.floor(y / 5) % 2 === 0) ? 1 : 2) : 1);
    ell(cx - 23, hy + 48, 4.6, 4.4, 1);
    commit(2);

    // 5. Cheerful face + tiny gold earring
    ell(cx, hy + 1, 22.0, 19.6, (nx, ny, nd, x, y) => (nx > 0.68 || ny > 0.72) ? tone(3, x, y) : 1);
    ell(cx - 22, hy + 6, 3.2, 3.2, (nx, ny) => Math.hypot(nx, ny) > 0.5 ? 2 : 1);
    commit(2);
    if (blink) {
      for (let i = -10; i <= -3; i++) gset(cx + i, hy + 4, 2);
      for (let i = 5; i <= 12; i++) gset(cx + i, hy + 4, 2);
    } else {
      for (const [ex, rw] of [[cx - 6, 4.4], [cx + 8, 3.8]]) {
        ell(ex, hy + 3, rw, 5.2, (nx, ny, nd, x, y) => {
          if (ny < -0.42) return 2;
          if (Math.abs(nx) < 0.7 && ny > -0.5) {
            if (ny < 0 && nx < 0 && Math.hypot(nx + 0.25, ny + 0.22) < 0.36) return 1;
            return ny > 0.28 ? tone(7, x, y) : 2;
          }
          return 1;
        });
      }
      commit(0);
    }
    for (let i = -2; i <= 5; i++) gset(cx + i, hy + 12 + (i === -2 || i === 5 ? -1 : 0), 2);

    // 6. Brown hair tufts + red dotted pirate bandana
    poly([[cx - 24, hy - 2], [cx - 17, hy + 10], [cx - 15, hy - 4]], (u, v, x, y) => hatch(9.5, x, y, 1));
    poly([[cx - 10, hy - 6], [cx - 4, hy + 1], [cx + 2, hy - 6]], (u, v, x, y) => hatch(9.5, x, y, 1));
    poly([[cx + 15, hy - 6], [cx + 22, hy + 2], [cx + 23, hy - 6]], (u, v, x, y) => hatch(9.5, x, y, 1));
    ell(cx - 1, hy - 14, 24.4, 13.0, (nx, ny, nd, x, y) => {
      if ((Math.abs(x % 9 - 4) <= 1) && (Math.abs(y % 8 - 4) <= 1)) return 1;
      if (ny < -0.3) return hatch(5.0, x, y, -1);
      return hatch(8.2, x, y, 1);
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
return pirateapprentice_mono;
},
function(){
const travelsage_mono = (() => {
  // 旅の賢者　12fps・48コマ　1bit版画調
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
    const sway = Math.sin(ph) * 3.0;
    const blink = t >= 26 && t <= 29;
    const cx = 76, hy = 52 + bob;

    // 1. Deep navy travel cloak + gold hem trim
    const robe = [[cx - 20, hy + 20], [cx + 20, hy + 20]];
    pushQuad(robe, cx + 20, hy + 20, cx + 26, hy + 48, cx + 26, hy + 78, 6);
    pushQuad(robe, cx + 26, hy + 78, cx, hy + 82, cx - 26, hy + 78, 6);
    pushQuad(robe, cx - 26, hy + 78, cx - 26, hy + 48, cx - 20, hy + 20, 6);
    poly(robe, (u, v, x, y) => {
      if (v > 0.88) return 1;
      return hatch(11.4, x, y, 1);
    });
    line(cx - 22, hy + 68, cx + 22, hy + 68, 2, 1);
    commit(2);

    // 2. Pale blue-white travel hood & shoulder mantle with gold clasp
    poly([[cx - 25, hy + 18], [cx, hy + 30], [cx + 25, hy + 18], [cx + 28, hy + 32], [cx, hy + 38], [cx - 28, hy + 32]], (u, v, x, y) => tone(3.5, x, y));
    ell(cx + 2, hy + 30, 4.0, 4.0, 1);
    commit(2);

    // 3. Ancient rolled scroll tucked under right arm sticking out right!
    cap(cx + 12, hy + 48, cx + 38, hy + 38, 6.0, (u, d, dx, dy, x, y) => {
      if (u > 0.42 && u < 0.56) return 1;
      return dy < -1.5 ? tone(4, x, y) : hatch(9, x, y, 1);
    });
    ell(cx + 39, hy + 38, 3.2, 5.2, 1);
    commit(2);

    // 4. Sage hood framing head + white hair
    const hd = [[cx - 24, hy + 18]];
    pushQuad(hd, cx - 24, hy + 18, cx - 30, hy - 10, cx - 6, hy - 29, 8);
    pushQuad(hd, cx - 6, hy - 29, cx + 18, hy - 29, cx + 24, hy - 6, 8);
    pushQuad(hd, cx + 24, hy - 6, cx + 26, hy + 14, cx + 16, hy + 20, 6);
    pushQuad(hd, cx + 16, hy + 20, cx, hy + 24, cx - 24, hy + 18, 6);
    poly(hd, (u, v, x, y) => (v < 0.28 || u < 0.24) ? 1 : tone(3.8, x, y));
    commit(2);

    // 5. Wise kindly face
    ell(cx + 3, hy + 2, 18.2, 17.5, (nx, ny, nd, x, y) => (nx > 0.68 || ny > 0.72) ? tone(3, x, y) : 1);
    commit(2);

    // Bushy white eyebrows & calm eyes
    poly([[cx - 9, hy - 6], [cx + 1, hy - 7], [cx, hy - 2], [cx - 10, hy - 2]], 1);
    poly([[cx + 5, hy - 7], [cx + 15, hy - 6], [cx + 15, hy - 2], [cx + 5, hy - 2]], 1);
    commit(1);
    if (blink) {
      for (let i = -8; i <= -2; i++) gset(cx + i, hy + 4, 2);
      for (let i = 6; i <= 12; i++) gset(cx + i, hy + 4, 2);
    } else {
      ell(cx - 4, hy + 4, 2.8, 3.2, (nx, ny) => ny < -0.2 && nx < -0.1 ? 1 : 2);
      ell(cx + 9, hy + 4, 2.6, 3.2, (nx, ny) => ny < -0.2 && nx < -0.1 ? 1 : 2);
      commit(0);
    }
    // Rosy cheek hatch ticks
    gset(cx - 10, hy + 9, 2); gset(cx - 8, hy + 9, 2); gset(cx + 13, hy + 9, 2);

    // 6. Long swaying white beard & mustache!
    const bd = [[cx - 12, hy + 11]];
    pushQuad(bd, cx - 12, hy + 11, cx - 10, hy + 34, cx + 2 + sway, hy + 52, 8);
    pushQuad(bd, cx + 2 + sway, hy + 52, cx + 18 + sway * 0.6, hy + 38, cx + 20, hy + 12, 8);
    pushQuad(bd, cx + 20, hy + 12, cx + 4, hy + 18, cx - 12, hy + 11, 6);
    poly(bd, (u, v, x, y) => {
      if (v < 0.35) return 1;
      return (x % 4 === 0 && v > 0.45) ? tone(3.5, x, y) : 1;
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
return travelsage_mono;
},
function(){
const innkeeper_mono = (() => {
  // 宿屋の主人　12fps・48コマ　1bit版画調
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

    const bob = Math.round(Math.sin(ph) * 2.0);
    const wave = Math.round(Math.sin(ph * 2) * 5.0);
    const blink = t >= 22 && t <= 24;
    const cx = 74, hy = 52 + bob;

    // 1. Brown trousers & sturdy shoes
    cap(cx + 8, hy + 56, cx + 10, hy + 72, 6.2, (u, d, dx, dy, x, y) => hatch(10, x, y, 1));
    ell(cx + 12, hy + 76, 8.2, 4.4, (nx, ny, nd, x, y) => hatch(12, x, y, 1));
    cap(cx - 8, hy + 56, cx - 10, hy + 72, 6.2, (u, d, dx, dy, x, y) => hatch(9.5, x, y, -1));
    ell(cx - 8, hy + 76, 8.2, 4.4, (nx, ny, nd, x, y) => hatch(11.5, x, y, 1));
    commit(2);

    // 2. White shirt, brown open vest & swaying white waist apron with pocket
    poly([[cx - 17, hy + 22], [cx + 17, hy + 22], [cx + 19, hy + 54], [cx - 19, hy + 54]], (u, v, x, y) => {
      if (v < 0.48 && u > 0.25 && u < 0.78) return 1;
      return hatch(9.2, x, y, 1);
    });
    // White waist apron + front pocket
    poly([[cx - 18, hy + 44], [cx + 18, hy + 44], [cx + 21 + Math.round(wave * 0.25), hy + 68], [cx - 21 + Math.round(wave * 0.25), hy + 68]], (u, v, x, y) => v > 0.88 ? tone(3.5, x, y) : 1);
    line(cx - 9, hy + 54, cx + 9, hy + 54, 2, 1);
    line(cx - 9, hy + 54, cx - 9, hy + 61, 2, 1);
    line(cx + 9, hy + 54, cx + 9, hy + 61, 2, 1);
    line(cx - 9, hy + 61, cx + 9, hy + 61, 2, 1);
    commit(2);

    // 3. Far arm raised waving welcome right!
    cap(cx + 16, hy + 28, cx + 36, hy + 18 - wave, 5.2, 1);
    ell(cx + 39, hy + 15 - wave, 5.4, 5.0, (nx, ny) => ny < -0.2 ? 1 : tone(3, cx, hy));
    commit(2);
    // Near arm relaxed
    cap(cx - 16, hy + 28, cx - 22, hy + 47, 5.2, 1);
    ell(cx - 23, hy + 49, 4.6, 4.4, 1);
    commit(2);

    // 4. Friendly warm smiling face
    ell(cx, hy + 1, 22.0, 19.6, (nx, ny, nd, x, y) => (nx > 0.68 || ny > 0.72) ? tone(3, x, y) : 1);
    ell(cx - 21, hy + 3, 4.2, 5.2, 1);
    commit(2);
    if (blink) {
      for (let i = -10; i <= -3; i++) gset(cx + i, hy + 4 - Math.round(Math.sin((i + 10) / 7 * Math.PI) * 1.5), 2);
      for (let i = 5; i <= 12; i++) gset(cx + i, hy + 4 - Math.round(Math.sin((i - 5) / 7 * Math.PI) * 1.5), 2);
    } else {
      for (const [ex, rw] of [[cx - 6, 4.2], [cx + 8, 3.8]]) {
        ell(ex, hy + 3, rw, 5.0, (nx, ny, nd, x, y) => {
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
    for (let i = -3; i <= 6; i++) gset(cx + i, hy + 12 + (i === -3 || i === 6 ? -1 : 0), 2);

    // 5. Neat short brown hair
    ell(cx - 1, hy - 11, 24.4, 13.8, (nx, ny, nd, x, y) => (ny < -0.22 && ny > -0.48 && nx > -0.5 && nx < 0.3) ? 1 : hatch(9.5, x, y, -1));
    poly([[cx - 24, hy - 10], [cx - 22, hy + 6], [cx - 15, hy + 4], [cx - 15, hy - 9]], (u, v, x, y) => hatch(9.5, x, y, 1));
    poly([[cx - 12, hy - 17], [cx - 6, hy - 5], [cx + 1, hy - 16]], (u, v, x, y) => hatch(9.2, x, y, 1));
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
return innkeeper_mono;
},
function(){
const weaponshopkeeper_mono = (() => {
  // 武器屋の店主　12fps・48コマ　1bit版画調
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

    const nod = Math.round(Math.sin(ph) * 2.0);
    const hop = Math.sin(ph * 2) * 3.5;
    const cx = 86, hy = 52 + nod;

    // 1. White hachimaki headband tails fluttering left
    const t1 = [[cx - 22, hy - 9]];
    pushQuad(t1, cx - 22, hy - 9, cx - 42, hy - 18 + hop, cx - 56, hy - 8 + hop, 7);
    pushQuad(t1, cx - 56, hy - 8 + hop, cx - 42, hy - 6 + hop, cx - 22, hy - 3, 7);
    poly(t1, 1);
    commit(2);

    // 2. Heavy dark boots & trousers
    cap(cx + 10, hy + 56, cx + 12, hy + 72, 7.6, (u, d, dx, dy, x, y) => hatch(11.5, x, y, 1));
    ell(cx + 14, hy + 76, 9.2, 4.6, 2);
    cap(cx - 10, hy + 56, cx - 12, hy + 72, 7.6, (u, d, dx, dy, x, y) => hatch(11, x, y, -1));
    ell(cx - 10, hy + 76, 9.2, 4.6, 2);
    commit(2);

    // 3. Broad torso + thick riveted brown leather smith apron
    poly([[cx - 22, hy + 22], [cx + 22, hy + 22], [cx + 24, hy + 68], [cx - 24, hy + 68]], (u, v, x, y) => {
      if (v < 0.14 && (u < 0.25 || u > 0.75)) return tone(3, x, y);
      return hatch(9.5, x, y, 1);
    });
    // Apron shoulder straps + silver rivets
    line(cx - 14, hy + 22, cx - 11, hy + 34, 1, 2);
    line(cx + 14, hy + 22, cx + 11, hy + 34, 1, 2);
    gset(cx - 11, hy + 34, 1); gset(cx + 11, hy + 34, 1);
    commit(2);

    // 4. Muscular bare arms crossed solidly over chest!
    ell(cx - 22, hy + 34, 8.8, 8.2, (nx, ny, nd, x, y) => ny < -0.2 ? 1 : tone(3.5, x, y));
    ell(cx + 22, hy + 34, 8.8, 8.2, (nx, ny, nd, x, y) => ny < -0.2 ? 1 : tone(3.5, x, y));
    commit(2);
    cap(cx - 20, hy + 40, cx + 16, hy + 36, 6.2, (u, d, dx, dy, x, y) => dy > 2 ? tone(4, x, y) : 1);
    cap(cx + 20, hy + 42, cx - 14, hy + 40, 6.2, (u, d, dx, dy, x, y) => dy > 2 ? tone(4, x, y) : 1);
    commit(2);

    // 5. Sturdy blacksmith face with hearty grin & thick brows
    ell(cx, hy + 1, 22.8, 19.6, (nx, ny, nd, x, y) => (nx > 0.65 || ny > 0.72) ? tone(4, x, y) : tone(2, x, y));
    ell(cx - 21, hy + 3, 4.4, 5.2, (nx, ny, nd, x, y) => tone(2, x, y));
    commit(2);
    for (let i = -12; i <= -3; i++) { gset(cx + i, hy - 3, 2); gset(cx + i, hy - 2, 2); }
    for (let i = 4; i <= 13; i++) { gset(cx + i, hy - 3, 2); gset(cx + i, hy - 2, 2); }
    ell(cx - 6, hy + 4, 3.6, 3.4, (nx, ny) => ny < -0.1 && nx < -0.1 ? 1 : 2);
    ell(cx + 8, hy + 4, 3.4, 3.4, (nx, ny) => ny < -0.1 && nx < -0.1 ? 1 : 2);
    commit(0);
    // Hearty open grin
    poly([[cx - 4, hy + 10], [cx + 8, hy + 10], [cx + 6, hy + 15], [cx - 2, hy + 15]], 2);
    line(cx - 2, hy + 11, cx + 6, hy + 11, 1, 1);
    commit(0);

    // 6. Spiky short hair + white twisted hachimaki headband
    const hr = [[cx - 24, hy - 8], [cx - 27, hy - 20], [cx - 14, hy - 18], [cx - 8, hy - 28], [cx + 2, hy - 20], [cx + 12, hy - 27], [cx + 20, hy - 17], [cx + 24, hy - 8]];
    poly(hr, (u, v, x, y) => hatch(11.6, x, y, 1));
    poly([[cx - 24, hy - 10], [cx + 24, hy - 10], [cx + 24, hy - 4], [cx - 24, hy - 4]], 1);
    commit(2);

    for (let i = 0; i < grid.length; i++) {
      const v = grid[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return weaponshopkeeper_mono;
},
function(){
const princess_mono = (() => {
  // お姫様　12fps・48コマ　1bit版画調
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

    const curtsy = Math.round(Math.max(0, Math.sin(ph)) * 3.5);
    const wave = Math.sin(ph) * 4.5;
    const blink = t >= 20 && t <= 23;
    const cx = 82, hy = 56 + curtsy;

    // 1. Long golden flowing hair trailing left behind dress
    const bk = [[cx - 24, hy - 8]];
    pushQuad(bk, cx - 24, hy - 8, cx - 40, hy + 12, cx - 38 + wave * 0.6, hy + 42, 8);
    pushQuad(bk, cx - 38 + wave * 0.6, hy + 42, cx - 22, hy + 52, cx - 10, hy + 42, 6);
    pushQuad(bk, cx - 10, hy + 42, cx + 10, hy + 38, cx + 18, hy + 12, 6);
    bk.push([cx + 18, hy - 8]);
    poly(bk, (u, v, x, y) => v > 0.72 ? tone(4.5, x, y) : tone(2.5, x, y));
    commit(2);

    // 2. Fluffy wide royal pink ballgown with scalloped frills & gold sash
    const dr = [[cx - 12, hy + 23], [cx + 12, hy + 23]];
    pushQuad(dr, cx + 12, hy + 23, cx + 30, hy + 42, cx + 35, hy + 68 - curtsy, 8);
    pushQuad(dr, cx + 35, hy + 68 - curtsy, cx + 22, hy + 76 - curtsy, cx + 12, hy + 68 - curtsy, 5);
    pushQuad(dr, cx + 12, hy + 68 - curtsy, cx, hy + 78 - curtsy, cx - 12, hy + 68 - curtsy, 5);
    pushQuad(dr, cx - 12, hy + 68 - curtsy, cx - 22, hy + 76 - curtsy, cx - 35, hy + 68 - curtsy, 5);
    pushQuad(dr, cx - 35, hy + 68 - curtsy, cx - 30, hy + 42, cx - 12, hy + 23, 8);
    poly(dr, (u, v, x, y) => {
      if (v > 0.85) return 1;
      if (v > 0.34 && v < 0.42) return tone(5.5, x, y);
      if (u > 0.72) return hatch(5.0, x, y, 1);
      return tone(2.8, x, y);
    });
    // White sweetheart collar trim
    poly([[cx - 9, hy + 23], [cx + 9, hy + 23], [cx + 2, hy + 30]], 1);
    commit(2);

    // 3. Cute puff sleeves & both hands lifting skirt sides to curtsy!
    ell(cx - 15, hy + 27, 7.2, 6.2, 1);
    ell(cx + 15, hy + 27, 7.2, 6.2, 1);
    cap(cx - 17, hy + 31, cx - 28, hy + 49 - curtsy * 0.5, 4.0, 1);
    cap(cx + 17, hy + 31, cx + 28, hy + 49 - curtsy * 0.5, 4.0, 1);
    commit(2);

    // 4. Sweet chibi face & sparkly eyes
    ell(cx, hy + 1, 22.0, 19.6, (nx, ny, nd, x, y) => (nx > 0.68 || ny > 0.72) ? tone(3, x, y) : 1);
    commit(2);
    if (blink) {
      for (let i = -10; i <= -3; i++) gset(cx + i, hy + 4 - Math.round(Math.sin((i + 10) / 7 * Math.PI) * 2), 2);
      for (let i = 5; i <= 12; i++) gset(cx + i, hy + 4 - Math.round(Math.sin((i - 5) / 7 * Math.PI) * 2), 2);
    } else {
      for (const [ex, rw] of [[cx - 6, 4.5], [cx + 8, 4.0]]) {
        ell(ex, hy + 3, rw, 5.4, (nx, ny, nd, x, y) => {
          if (ny < -0.42) return 2;
          if (Math.abs(nx) < 0.72 && ny > -0.5) {
            if (ny < 0 && nx < 0 && Math.hypot(nx + 0.25, ny + 0.25) < 0.38) return 1;
            return ny > 0.3 ? tone(6.5, x, y) : 2;
          }
          return 1;
        });
        for (let dx = -rw - 1; dx <= rw + 1; dx++) gset(ex + dx, hy - 3, 2);
      }
      commit(0);
    }
    for (let i = -2; i <= 4; i++) gset(cx + i, hy + 12 + (i === -2 || i === 4 ? -1 : 0), 2);

    // 5. Golden crown hair + side locks + royal golden tiara with jewel!
    ell(cx - 1, hy - 11, 24.4, 13.8, (nx, ny, nd, x, y) => ny < -0.25 ? 1 : tone(3.2, x, y));
    poly([[cx - 24, hy - 10], [cx - 22, hy + 16], [cx - 15, hy + 13], [cx - 14, hy - 9]], (u, v, x, y) => tone(3, x, y));
    poly([[cx - 12, hy - 13], [cx - 6, hy - 3], [cx, hy - 12]], (u, v, x, y) => tone(2.5, x, y));
    poly([[cx, hy - 17], [cx + 6, hy - 4], [cx + 12, hy - 16]], (u, v, x, y) => tone(3, x, y));
    poly([[cx + 11, hy - 17], [cx + 17, hy - 5], [cx + 22, hy - 16]], (u, v, x, y) => tone(3.5, x, y));
    // Tiara
    poly([[cx - 12, hy - 22], [cx - 9, hy - 32], [cx - 3, hy - 25], [cx + 2, hy - 36], [cx + 7, hy - 25], [cx + 12, hy - 31], [cx + 13, hy - 22]], (u, v) => v < 0.35 ? 1 : tone(4, u * 12, v * 12));
    ell(cx + 2, hy - 27, 2.5, 2.5, 2);
    commit(2);

    for (let i = 0; i < grid.length; i++) {
      const v = grid[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return princess_mono;
},
function(){
const prince_mono = (() => {
  // 王子　12fps・48コマ　1bit版画調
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
    const blink = t >= 23 && t <= 25;
    const cx = 86, hy = 56 + bob;

    // 1. Red single-shoulder royal cape billowing left
    const cape = [[cx - 12, hy + 23]];
    pushQuad(cape, cx - 12, hy + 23, cx - 38, hy + 30, cx - 48 + wave * 0.6, hy + 58, 8);
    pushQuad(cape, cx - 48 + wave * 0.6, hy + 58, cx - 30 + wave * 0.3, hy + 68, cx - 14, hy + 62, 6);
    cape.push([cx - 12, hy + 26]);
    poly(cape, (u, v, x, y) => v > 0.85 ? 1 : hatch(7.5, x, y, -1));
    commit(2);

    // 2. White tall royal boots with gold cuffs
    cap(cx + 8, hy + 55, cx + 10, hy + 72, 6.2, (u, d, dx, dy, x, y) => u < 0.25 ? tone(5, x, y) : 1);
    poly([[cx + 3, hy + 70], [cx + 20, hy + 70], [cx + 22, hy + 78], [cx + 2, hy + 78]], 1);
    cap(cx - 8, hy + 55, cx - 10, hy + 72, 6.2, (u, d, dx, dy, x, y) => u < 0.25 ? tone(5, x, y) : 1);
    poly([[cx - 17, hy + 70], [cx, hy + 70], [cx + 1, hy + 78], [cx - 18, hy + 78]], 1);
    commit(2);

    // 3. Navy & gold royal tunic with diagonal sash
    poly([[cx - 16, hy + 22], [cx + 16, hy + 22], [cx + 18, hy + 56], [cx - 18, hy + 56]], (u, v, x, y) => {
      if (v < 0.14 || v > 0.88) return 1;
      return hatch(11.2, x, y, 1);
    });
    line(cx - 13, hy + 24, cx + 15, hy + 50, 1, 2);
    ell(cx - 10, hy + 26, 4.2, 4.0, 1);
    commit(2);

    // 4. Arms
    cap(cx + 15, hy + 27, cx + 22, hy + 46, 5.0, (u, d, dx, dy, x, y) => hatch(11, x, y, 1));
    ell(cx + 23, hy + 48, 4.5, 4.2, 1);
    cap(cx - 14, hy + 27, cx - 19, hy + 46, 5.0, (u, d, dx, dy, x, y) => hatch(10.5, x, y, -1));
    ell(cx - 20, hy + 48, 4.5, 4.2, 1);
    commit(2);

    // 5. Noble face
    ell(cx, hy + 1, 22.0, 19.6, (nx, ny, nd, x, y) => (nx > 0.68 || ny > 0.72) ? tone(3, x, y) : 1);
    commit(2);
    if (blink) {
      for (let i = -10; i <= -3; i++) gset(cx + i, hy + 4, 2);
      for (let i = 5; i <= 12; i++) gset(cx + i, hy + 4, 2);
    } else {
      for (const [ex, rw] of [[cx - 6, 4.2], [cx + 8, 3.8]]) {
        ell(ex, hy + 3, rw, 5.0, (nx, ny, nd, x, y) => {
          if (ny < -0.45) return 2;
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

    // 6. Short brown hair + thin gold crown!
    ell(cx - 1, hy - 11, 24.4, 13.8, (nx, ny, nd, x, y) => (ny < -0.22 && ny > -0.48 && nx > -0.5 && nx < 0.3) ? 1 : hatch(9.5, x, y, -1));
    poly([[cx - 24, hy - 10], [cx - 22, hy + 8], [cx - 15, hy + 6], [cx - 15, hy - 9]], (u, v, x, y) => hatch(9.5, x, y, 1));
    poly([[cx - 12, hy - 17], [cx - 5, hy - 5], [cx + 2, hy - 16]], (u, v, x, y) => hatch(9.5, x, y, 1));
    poly([[cx + 2, hy - 17], [cx + 8, hy - 4], [cx + 15, hy - 16]], (u, v, x, y) => hatch(9.8, x, y, 1));
    // Gold crown
    poly([[cx - 13, hy - 22], [cx - 12, hy - 34], [cx - 4, hy - 26], [cx + 1, hy - 36], [cx + 6, hy - 26], [cx + 13, hy - 34], [cx + 14, hy - 22]], (u, v) => v < 0.3 ? 1 : tone(4, u * 14, v * 12));
    commit(2);

    for (let i = 0; i < grid.length; i++) {
      const v = grid[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return prince_mono;
},
function(){
const cleric_mono = (() => {
  // 僧侶　12fps・48コマ　1bit版画調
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

    const rise = Math.round(Math.sin(ph) * 2.0);
    const pray = t >= 10 && t <= 26;
    const cx = 78, hy = 50 + rise;

    // 1. White draped hood veil behind head & back
    const veil = [[cx - 24, hy - 14]];
    pushQuad(veil, cx - 24, hy - 14, cx - 34, hy + 18, cx - 28, hy + 46, 7);
    pushQuad(veil, cx - 28, hy + 46, cx, hy + 52, cx + 22, hy + 40, 6);
    pushQuad(veil, cx + 22, hy + 40, cx + 26, hy + 10, cx + 22, hy - 14, 6);
    poly(veil, (u, v, x, y) => v > 0.7 ? tone(3.5, x, y) : 1);
    commit(2);

    // 2. Long white & gold vestments with center stole & cross
    const robe = [[cx - 15, hy + 22], [cx + 15, hy + 22]];
    pushQuad(robe, cx + 15, hy + 22, cx + 24, hy + 50, cx + 26, hy + 80, 6);
    pushQuad(robe, cx + 26, hy + 80, cx, hy + 84, cx - 26, hy + 80, 6);
    pushQuad(robe, cx - 26, hy + 80, cx - 24, hy + 50, cx - 15, hy + 22, 6);
    poly(robe, (u, v, x, y) => {
      if (v > 0.88) return tone(5, x, y);
      if (u > 0.42 && u < 0.62) return tone(4, x, y);
      return tone(1.5, x, y);
    });
    // Cross emblem on stole
    line(cx + 2, hy + 45, cx + 2, hy + 62, 2, 1);
    line(cx - 4, hy + 51, cx + 8, hy + 51, 2, 1);
    commit(2);

    // 3. Both sleeves & hands quietly clasped in prayer at chest!
    ell(cx - 13, hy + 34, 9.5, 6.8, (nx, ny, nd, x, y) => ny > 0.4 ? tone(3.5, x, y) : 1);
    ell(cx + 14, hy + 34, 9.5, 6.8, (nx, ny, nd, x, y) => ny > 0.4 ? tone(3.5, x, y) : 1);
    poly([[cx + 1, hy + 25], [cx + 6, hy + 31], [cx + 4, hy + 39], [cx - 2, hy + 39], [cx - 4, hy + 31]], 1);
    commit(2);

    // 4. Serene gentle face
    ell(cx + 1, hy + 1, 21.0, 19.2, (nx, ny, nd, x, y) => (nx > 0.68 || ny > 0.72) ? tone(3, x, y) : 1);
    commit(2);

    if (pray) {
      for (let i = -9; i <= -2; i++) { gset(cx + i, hy + 4 + Math.round(Math.sin((i + 9) / 7 * Math.PI) * 1.5), 2); }
      for (let i = 5; i <= 12; i++) { gset(cx + i, hy + 4 + Math.round(Math.sin((i - 5) / 7 * Math.PI) * 1.5), 2); }
    } else {
      for (const [ex, rw] of [[cx - 5, 4.0], [cx + 8, 3.6]]) {
        ell(ex, hy + 3, rw, 4.8, (nx, ny, nd, x, y) => {
          if (ny < -0.45) return 2;
          if (Math.abs(nx) < 0.7 && ny > -0.5) {
            if (ny < 0 && nx < 0 && Math.hypot(nx + 0.2, ny + 0.2) < 0.35) return 1;
            return ny > 0.3 ? tone(6.5, x, y) : 2;
          }
          return 1;
        });
      }
      commit(0);
    }
    for (let i = -1; i <= 4; i++) gset(cx + i, hy + 12, 2);

    // 5. Soft brown bob hair + gold hair clip
    ell(cx, hy - 10, 22.8, 13.2, (nx, ny, nd, x, y) => hatch(9.0, x, y, -1));
    poly([[cx - 22, hy - 10], [cx - 21, hy + 14], [cx - 14, hy + 12], [cx - 14, hy - 8]], (u, v, x, y) => hatch(8.8, x, y, 1));
    poly([[cx - 12, hy - 16], [cx - 5, hy - 4], [cx + 2, hy - 15]], (u, v, x, y) => hatch(9.0, x, y, 1));
    poly([[cx + 2, hy - 16], [cx + 8, hy - 4], [cx + 14, hy - 15]], (u, v, x, y) => hatch(9.2, x, y, 1));
    // Gold hair clip
    line(cx - 15, hy - 9, cx - 10, hy - 9, 1, 2);
    commit(2);

    for (let i = 0; i < grid.length; i++) {
      const v = grid[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cleric_mono;
}
]);
