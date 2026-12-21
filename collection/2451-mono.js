window.pixelBatch("2451-mono",[
function(){
const succubus_mono = (() => {
  // サキュバス　12fps・48コマ　1bit版画調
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
        const nx = (i - cx) / rx;
        const nd = nx * nx + ny * ny;
        if (nd <= 1.0) {
          const c = isFn ? fn(nx, ny, nd, i, j) : fn;
          if (c) {
            lay[j * S + i] = c;
            if (i < lx0) lx0 = i; if (i > lx1) lx1 = i;
            if (j < ly0) ly0 = j; if (j > ly1) ly1 = j;
          }
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, rad, fn) {
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const x0 = Math.max(0, Math.floor(Math.min(x1, x2) - rad));
    const xm = Math.min(S - 1, Math.ceil(Math.max(x1, x2) + rad));
    const y0 = Math.max(0, Math.floor(Math.min(y1, y2) - rad));
    const ym = Math.min(S - 1, Math.ceil(Math.max(y1, y2) + rad));
    const isFn = typeof fn === "function";
    for (let j = y0; j <= ym; j++) {
      for (let i = x0; i <= xm; i++) {
        const u = l2 > 0 ? Math.max(0, Math.min(1, ((i - x1) * bx + (j - y1) * by) / l2)) : 0;
        const dx = i - (x1 + bx * u), dy = j - (y1 + by * u), d = Math.hypot(dx, dy);
        if (d <= rad) {
          const c = isFn ? fn(u, d / Math.max(0.5, rad), dx, dy, i, j) : fn;
          if (c) {
            lay[j * S + i] = c;
            if (i < lx0) lx0 = i; if (i > lx1) lx1 = i;
            if (j < ly0) ly0 = j; if (j > ly1) ly1 = j;
          }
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
          if (c) {
            lay[j * S + i] = c;
            if (i < lx0) lx0 = i; if (i > lx1) lx1 = i;
            if (j < ly0) ly0 = j; if (j > ly1) ly1 = j;
          }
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
            const ny = j + dy;
            if (ny < 0 || ny >= S) continue;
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
  function commitWave(fn, w = 2) {
    if (lx1 < lx0) return;
    const x0 = Math.max(0, lx0), y0 = Math.max(0, ly0);
    const x1 = Math.min(S - 1, lx1), y1 = Math.min(S - 1, ly1);
    const pts = [];
    for (let j = y0; j <= y1; j++) {
      const r = j * S;
      for (let i = x0; i <= x1; i++) {
        const c = lay[r + i];
        if (!c) continue;
        lay[r + i] = 0;
        const off = fn(i, j);
        pts.push(i + Math.round(off[0]), j + Math.round(off[1]), c);
      }
    }
    lx0 = S; ly0 = S; lx1 = -1; ly1 = -1;
    for (let k = 0; k < pts.length; k += 3) pset(pts[k], pts[k + 1], pts[k + 2]);
    commit(w);
  }
  function drawBatWing(ox, oy, dir, flap) {
    const fw = Math.round(flap);
    const x = (dx) => ox + dir * dx;
    const p = [[x(0), oy]];
    pushQuad(p, x(0), oy, x(18), oy - 22 - fw, x(36), oy - 30 - fw, 8);
    pushQuad(p, x(36), oy - 30 - fw, x(50), oy - 26 - fw, x(58), oy - 16 - fw, 6);
    pushQuad(p, x(58), oy - 16 - fw, x(46), oy - 6 - fw * 0.4, x(48), oy + 12 - fw * 0.2, 6);
    pushQuad(p, x(48), oy + 12 - fw * 0.2, x(37), oy + 4, x(31), oy + 20, 6);
    pushQuad(p, x(31), oy + 20, x(20), oy + 10, x(15), oy + 24, 6);
    pushQuad(p, x(15), oy + 24, x(8), oy + 14, x(0), oy + 16, 5);
    poly(p, (u, v, px, py) => {
      if (v < 0.22) return tone(4, px, py);
      if (v > 0.72) return hatch(12, px, py, dir);
      return hatch(8.5, px, py, -dir);
    });
    // Sweeping wing bone & finger ribs
    cap(x(0), oy, x(36), oy - 29 - fw, 2.3, (u, d, dx, dy) => dy < 0 ? 1 : 2);
    cap(x(36), oy - 29 - fw, x(57), oy - 15 - fw, 1.8, (u, d, dx, dy) => dy < 0 ? 1 : 2);
    line(x(35), oy - 27 - fw, x(47), oy + 10 - fw * 0.2, 2, 1);
    line(x(26), oy - 20 - fw * 0.7, x(30), oy + 18, 2, 1);
    line(x(16), oy - 12 - fw * 0.4, x(14), oy + 22, 2, 1);
    commit(2);
  }
  function drawHeartTip(cx, cy, s) {
    const x = Math.round(cx), y = Math.round(cy);
    ell(x - 4.0 * s, y - 2.0 * s, 4.6 * s, 4.2 * s, (nx, ny) => ny < -0.25 && nx < 0.2 ? 1 : 2);
    ell(x + 4.0 * s, y - 2.0 * s, 4.6 * s, 4.2 * s, (nx, ny) => ny < -0.25 && nx < 0.1 ? 1 : 2);
    poly([[x - 8.4 * s, y - 0.5 * s], [x + 8.4 * s, y - 0.5 * s], [x, y + 10.5 * s]], (u, v, px, py) => v > 0.7 ? 2 : (u < 0.4 ? tone(6, px, py) : tone(10, px, py)));
    pset(x - 4.5 * s, y - 3.5 * s, 1);
    pset(x - 3.5 * s, y - 3.5 * s, 1);
    commit(1);
  }
  function drawEyes(cx, cy, blink) {
    if (blink) {
      for (let i = -14; i <= -5; i++) {
        const y = cy + 3 - Math.round(Math.sin((i + 14) / 9 * Math.PI) * 1.5);
        gset(cx + i, y, 2); gset(cx + i, y + 1, 2);
      }
      for (let i = 6; i <= 14; i++) {
        const y = cy + 3 - Math.round(Math.sin((i - 6) / 8 * Math.PI) * 1.5);
        gset(cx + i, y, 2); gset(cx + i, y + 1, 2);
      }
      gset(cx - 15, cy + 1, 2); gset(cx + 15, cy + 1, 2);
    } else {
      const drawEye = (ex, ey, rw, rh) => {
        for (let dy = -rh; dy <= rh; dy++) {
          for (let dx = -rw; dx <= rw; dx++) {
            const d = (dx * dx) / (rw * rw) + (dy * dy) / (rh * rh);
            if (d <= 1.0) {
              let c = 1;
              if (dy < -rh * 0.44) c = 2;
              else if (Math.abs(dx) <= rw * 0.74 && dy >= -rh * 0.55) {
                const ix = (dx - 0.5) / (rw * 0.65), iy = (dy - 0.4) / (rh * 0.85);
                if (ix * ix + iy * iy <= 0.96) {
                  c = iy > 0.25 ? tone(6, ex + dx, ey + dy) : 2;
                  if (iy < -0.05 && ix < -0.05 && Math.hypot(ix + 0.35, iy + 0.28) < 0.48) c = 1;
                  if (iy > 0.35 && ix > 0.18 && Math.hypot(ix - 0.3, iy - 0.46) < 0.28) c = 1;
                }
              }
              gset(ex + dx, ey + dy, c);
            }
          }
        }
        for (let dx = -rw - 1; dx <= rw + 1; dx++) {
          const ly = ey - rh + Math.round(dx * dx * 0.04);
          gset(ex + dx, ly, 2); gset(ex + dx, ly - 1, 2);
        }
      };
      drawEye(cx - 9, cy + 1, 5.2, 6.2);
      drawEye(cx + 10, cy + 1, 4.3, 6.0);
      gset(cx - 16, cy - 5, 2); gset(cx - 15, cy - 4, 2);
      gset(cx + 15, cy - 4, 2);
      for (const [bx, by] of [[cx - 15, cy + 10], [cx - 12, cy + 10], [cx + 13, cy + 10]]) {
        gset(bx, by, 2); gset(bx + 1, by - 1, 2);
      }
      for (let i = -14; i <= -7; i++) gset(cx + i, cy - 8 + Math.round((i + 14) * 0.2), 2);
      for (let i = 6; i <= 13; i++) gset(cx + i, cy - 6 - Math.round((i - 6) * 0.2), 2);
    }
    gset(cx + 2, cy + 8, 2);
    for (let i = -2; i <= 4; i++) gset(cx + i, cy + 12 + (i >= 3 ? -1 : 0), 2);
    gset(cx + 5, cy + 10, 2);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    grid.fill(0);

    const bob = Math.round(Math.sin(ph) * 4.5);
    const flap = Math.sin(ph * 2) * 6.0;
    const tailWag = Math.sin(ph) * 6.5;
    const blink = (t >= 20 && t <= 22) || (t >= 44 && t <= 45);
    const cx = 84, hy = 52 + bob;

    // 1. Graceful sweeping bat wings (far right, near wide left)
    drawBatWing(cx + 9, hy + 28, 1, flap * 0.7);
    drawBatWing(cx - 10, hy + 28, -1, flap);

    // 2. Smooth S-curve tail ending in a crisp heart
    const ax = cx - 8, ay = hy + 49;
    const bx = cx - 44, by = hy + 68 + tailWag * 0.5;
    const dx = cx - 54, dy = hy + 46 + tailWag;
    const ex = cx - 46, ey = hy + 28 + tailWag;
    let px = ax, py = ay;
    for (let i = 1; i <= 14; i++) {
      const u = i / 14, m = 1 - u;
      const nx = m * m * m * ax + 3 * m * m * t2(u) * bx + 3 * m * u * u * dx + u * u * u * ex;
      const ny = m * m * m * ay + 3 * m * m * t2(u) * by + 3 * m * u * u * dy + u * u * u * ey;
      cap(px, py, nx, ny, 2.7 - u * 0.7, (pu, pd, ddx, ddy) => ddy < -0.5 ? 1 : 2);
      px = nx; py = ny;
    }
    commit(1);
    drawHeartTip(ex - 1, ey - 5, 0.92);

    // 3. Cute floating bent legs & heeled dark boots
    cap(cx + 6, hy + 47, cx + 13, hy + 64, 5.5, (u, d, dx, dy, x, y) => dx > 2.2 ? tone(4, x, y) : 1);
    ell(cx + 14, hy + 69, 7.6, 5.0, (nx, ny, nd, x, y) => ny < -0.35 && nx < 0.25 ? 1 : hatch(11, x, y, 1));
    commit(2);
    cap(cx - 5, hy + 48, cx - 2, hy + 65, 6.0, (u, d, dx, dy, x, y) => dx > 2.6 ? tone(5, x, y) : 1);
    ell(cx - 2, hy + 72, 8.4, 5.4, (nx, ny, nd, x, y) => ny < -0.3 && nx < 0.25 ? 1 : (ny > 0.4 ? 2 : tone(10, x, y)));
    line(cx - 7, hy + 69, cx - 1, hy + 69, 1, 1);
    commit(2);

    // 4. Flowing organic back hair with swaying tips
    const hp = [[cx - 29, hy - 8]];
    pushQuad(hp, cx - 29, hy - 8, cx - 37, hy + 12, cx - 35, hy + 30, 8);
    pushQuad(hp, cx - 35, hy + 30, cx - 24, hy + 36, cx - 15, hy + 28, 6);
    pushQuad(hp, cx - 15, hy + 28, cx - 2, hy + 38, cx + 8, hy + 26, 6);
    pushQuad(hp, cx + 8, hy + 26, cx + 22, hy + 30, cx + 20, hy + 12, 6);
    hp.push([cx + 18, hy - 8]);
    poly(hp, (u, v, x, y) => {
      if (v > 0.72) return tone(13, x, y);
      if (v < 0.35 && u < 0.4) return hatch(8, x, y, -1);
      return hatch(11, x, y, 1);
    });
    commitWave((x, y) => [Math.sin(ph - (y - hy) * 0.08) * Math.max(0, (y - hy) / 30) * 3.0, 0], 2);

    // 5. Far arm
    cap(cx + 12, hy + 31, cx + 21, hy + 38, 4.4, (u, d, dx, dy, x, y) => dy > 1.2 ? tone(4, x, y) : 1);
    commit(1);

    // 6. Ruffled dark-purple dress with crisp white trim & chest heart
    const dp = [[cx - 12, hy + 24], [cx + 12, hy + 24]];
    pushQuad(dp, cx + 12, hy + 24, cx + 17, hy + 38, cx + 21, hy + 51, 6);
    pushQuad(dp, cx + 21, hy + 51, cx + 10, hy + 58, cx, hy + 51, 6);
    pushQuad(dp, cx, hy + 51, cx - 10, hy + 58, cx - 21, hy + 51, 6);
    pushQuad(dp, cx - 21, hy + 51, cx - 17, hy + 38, cx - 12, hy + 24, 6);
    poly(dp, (u, v, x, y) => {
      if (v > 0.84) return 1;
      if (v > 0.76) return tone(5, x, y);
      if (u < 0.32) return hatch(8.5, x, y, 1);
      if (u > 0.72) return tone(13.5, x, y);
      return tone(11.5, x, y);
    });
    poly([[cx - 6, hy + 24], [cx + 6, hy + 24], [cx + 2, hy + 30]], 1);
    ell(cx + 2, hy + 34, 3.3, 2.8, (nx, ny) => ny < -0.1 ? 1 : 2);
    line(cx - 11, hy + 38, cx + 11, hy + 38, 1, 1);
    commit(2);

    // 7. Near arm
    cap(cx - 11, hy + 28, cx - 20, hy + 42, 4.4, (u, d, dx) => u > 0.65 ? 1 : (dx < 0 ? 1 : 2));
    ell(cx - 21, hy + 44, 4.8, 4.4, (nx, ny, nd, x, y) => ny > 0.35 ? tone(4, x, y) : 1);
    commit(1);

    // 8. Curved sleek demon horns
    const drawHorn = (ax0, ay0, cx0, cy0, bx0, by0, w0, right) => {
      let lx = ax0, ly = ay0;
      for (let i = 1; i <= 10; i++) {
        const u = i / 10, m = 1 - u;
        const nx = m * m * ax0 + 2 * m * u * cx0 + u * u * bx0;
        const ny = m * m * ay0 + 2 * m * u * cy0 + u * u * by0;
        cap(lx, ly, nx, ny, w0 * (1 - u * 0.78), (pu, pd, ddx, ddy, px, py) => ddx * (right ? 1 : -1) < 0 ? 1 : tone(10, px, py));
        lx = nx; ly = ny;
      }
      commit(2);
    };
    drawHorn(cx - 16, hy - 18, cx - 26, hy - 29, cx - 23, hy - 39, 5.2, false);
    drawHorn(cx + 12, hy - 18, cx + 22, hy - 29, cx + 18, hy - 39, 4.8, true);

    // 9. Cute chibi face
    ell(cx, hy, 25.0, 21.8, (nx, ny, nd, x, y) => (nx > 0.66 || ny > 0.7) ? tone(3, x, y) : 1);
    ell(cx - 23, hy + 3, 4.8, 6.2, (nx, ny, nd, x, y) => nx > 0.3 ? tone(3, x, y) : 1);
    commit(2);

    // 10. Expressive eyes
    drawEyes(cx + 4, hy + 4, blink);

    // 11. Flowing layered hair crown + pointed organic bangs
    ell(cx - 2, hy - 15.0, 26.8, 12.8, (nx, ny, nd, x, y) => {
      if (ny < -0.22 && ny > -0.52 && nx > -0.58 && nx < 0.36 && Math.abs(nx + 0.1) > 0.08) return 1;
      if (ny < -0.05 && nx < 0.3) return hatch(9, x, y, -1);
      return tone(12.5, x, y);
    });
    // Graceful curving side locks framing face
    const lLock = [[cx - 27, hy - 12]];
    pushQuad(lLock, cx - 27, hy - 12, cx - 30, hy + 6, cx - 21, hy + 18, 6);
    pushQuad(lLock, cx - 21, hy + 18, cx - 19, hy + 4, cx - 16, hy - 10, 6);
    poly(lLock, (u, v, x, y) => u < 0.3 ? 1 : hatch(10, x, y, 1));
    // Soft organic forehead bang tufts (never covering eyes!)
    poly([[cx - 17, hy - 17], [cx - 12, hy - 5], [cx - 5, hy - 16]], (u, v, x, y) => v < 0.35 ? 1 : hatch(9, x, y, 1));
    poly([[cx - 6, hy - 17], [cx + 2, hy - 3], [cx + 8, hy - 17]], (u, v, x, y) => u < 0.28 ? 1 : tone(12, x, y));
    poly([[cx + 8, hy - 16], [cx + 18, hy - 4], [cx + 25, hy - 11]], (u, v, x, y) => tone(12.5, x, y));
    commit(2);

    // 12. Floating heart sparkle
    const sp = (t % 24) / 24;
    if (sp < 0.8) {
      const hx = cx + 40, hyy = hy - 12 - Math.round(sp * 9);
      gset(hx - 2, hyy - 2, 2); gset(hx - 1, hyy - 2, 2); gset(hx + 1, hyy - 2, 2); gset(hx + 2, hyy - 2, 2);
      gset(hx - 3, hyy - 1, 2); gset(hx - 2, hyy - 1, 1); gset(hx - 1, hyy - 1, 1); gset(hx, hyy - 1, 2);
      gset(hx + 1, hyy - 1, 1); gset(hx + 2, hyy - 1, 1); gset(hx + 3, hyy - 1, 2);
      gset(hx - 2, hyy, 2); gset(hx - 1, hyy, 1); gset(hx, hyy, 1); gset(hx + 1, hyy, 1); gset(hx + 2, hyy, 2);
      gset(hx - 1, hyy + 1, 2); gset(hx, hyy + 1, 1); gset(hx + 1, hyy + 1, 2); gset(hx, hyy + 2, 2);
    }

    for (let i = 0; i < grid.length; i++) {
      const v = grid[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  function t2(u) { return u; }
})();
return succubus_mono;
},
function(){
const mechdrone_mono = (() => {
  // メカドローン　12fps・48コマ　1bit版画調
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
  function rbox(x, y, w, h, rad, fn) {
    const x0 = Math.max(0, Math.round(x)), y0 = Math.max(0, Math.round(y));
    const x1 = Math.min(S - 1, x0 + Math.round(w) - 1), y1 = Math.min(S - 1, y0 + Math.round(h) - 1);
    const r = Math.min(rad, (x1 - x0) / 2, (y1 - y0) / 2);
    const isFn = typeof fn === "function";
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
        const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
        if (dx * dx + dy * dy <= r * r + 0.5) {
          const c = isFn ? fn((i - x0) / Math.max(1, x1 - x0), (j - y0) / Math.max(1, y1 - y0), i, j) : fn;
          if (c) {
            lay[j * S + i] = c;
            if (i < lx0) lx0 = i; if (i > lx1) lx1 = i;
            if (j < ly0) ly0 = j; if (j > ly1) ly1 = j;
          }
        }
      }
    }
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx)), x1 = Math.min(S - 1, Math.ceil(cx + rx));
    const y0 = Math.max(0, Math.floor(cy - ry)), y1 = Math.min(S - 1, Math.ceil(cy + ry));
    const isFn = typeof fn === "function";
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx;
        const nd = nx * nx + ny * ny;
        if (nd <= 1.0) {
          const c = isFn ? fn(nx, ny, nd, i, j) : fn;
          if (c) {
            lay[j * S + i] = c;
            if (i < lx0) lx0 = i; if (i > lx1) lx1 = i;
            if (j < ly0) ly0 = j; if (j > ly1) ly1 = j;
          }
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, rad, fn) {
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const x0 = Math.max(0, Math.floor(Math.min(x1, x2) - rad));
    const xm = Math.min(S - 1, Math.ceil(Math.max(x1, x2) + rad));
    const y0 = Math.max(0, Math.floor(Math.min(y1, y2) - rad));
    const ym = Math.min(S - 1, Math.ceil(Math.max(y1, y2) + rad));
    const isFn = typeof fn === "function";
    for (let j = y0; j <= ym; j++) {
      for (let i = x0; i <= xm; i++) {
        const u = l2 > 0 ? Math.max(0, Math.min(1, ((i - x1) * bx + (j - y1) * by) / l2)) : 0;
        const dx = i - (x1 + bx * u), dy = j - (y1 + by * u), d = Math.hypot(dx, dy);
        if (d <= rad) {
          const c = isFn ? fn(u, d / Math.max(0.5, rad), dx, dy, i, j) : fn;
          if (c) {
            lay[j * S + i] = c;
            if (i < lx0) lx0 = i; if (i > lx1) lx1 = i;
            if (j < ly0) ly0 = j; if (j > ly1) ly1 = j;
          }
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
          if (c) {
            lay[j * S + i] = c;
            if (i < lx0) lx0 = i; if (i > lx1) lx1 = i;
            if (j < ly0) ly0 = j; if (j > ly1) ly1 = j;
          }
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
            const ny = j + dy;
            if (ny < 0 || ny >= S) continue;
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
  function sparkle(cx, cy, r) {
    const x = Math.round(cx), y = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      gset(x + i, y - 1, 2); gset(x + i, y + 1, 2);
      gset(x - 1, y + i, 2); gset(x + 1, y + i, 2);
    }
    for (let i = -r; i <= r; i++) { gset(x + i, y, 1); gset(x, y + i, 1); }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    grid.fill(0);

    const bob = Math.round(Math.sin(ph) * 5.2);
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    const thrLen = 19 + Math.round(Math.sin(ph * 4) * 6.5);
    const cx = 78, cy = 67 + bob;

    // 1. Pulsing jet thruster flame underneath
    for (let j = 0; j <= thrLen; j++) {
      const f = j / Math.max(1, thrLen);
      const hw = Math.round((1 - f) * 12.2);
      for (let i = -hw; i <= hw; i++) {
        const ad = Math.abs(i) / Math.max(1, hw);
        const c = (f < 0.42 && ad < 0.65) ? 1 : (f < 0.72 && ad < 0.45 ? 1 : tone(6 + f * 7, cx + i, cy + 38 + j));
        pset(cx + i, cy + 38 + j, c);
      }
    }
    commit(2);
    // Exhaust ring streaks
    const ringY = cy + 44 + Math.round((t % 12) * 1.1);
    if (ringY < cy + 38 + thrLen) {
      for (let i = -7; i <= 7; i++) if (Math.abs(i) > 2) gset(cx + i, ringY, (i & 1) ? 2 : 1);
    }

    // 2. Nozzle housing underneath sphere
    rbox(cx - 16, cy + 26, 32, 14, 4, (u, v, x, y) => {
      if (v < 0.25) return tone(5, x, y);
      if (v > 0.65) return hatch(12, x, y, 1);
      return (Math.round(x) % 5 === 0) ? 2 : tone(8, x, y);
    });
    commit(2);

    // 3. Far mini-wing (behind top-right)
    poly([[cx + 10, cy - 18], [cx + 28, cy - 39], [cx + 39, cy - 37], [cx + 25, cy - 11]],
      (u, v, x, y) => v < 0.28 ? 1 : hatch(7, x, y, -1));
    commit(2);

    // 4. Spherical white-grey hull with classic stippled shading & seams
    ell(cx, cy, 38.5, 36.0, (nx, ny, d, x, y) => {
      const lit = (-nx * 0.42 - ny * 0.56 + 0.55);
      if (d < 0.35 && nx < 0.05 && ny < 0.05) return 1; // crisp white specular zone
      if (lit > 0.72) return 1;
      if (lit > 0.5) return tone(2.8, x, y);
      if (lit > 0.28) return tone(5.8, x, y);
      return hatch(9.5, x, y, 1);
    });
    // Equatorial recessed seam & lower panel rivets
    for (let x = cx - 37; x <= cx + 37; x++) {
      const dy = Math.round(Math.sin((x - (cx - 37)) / 74 * Math.PI) * 4.5);
      pset(x, cy + dy + 4, 2); pset(x, cy + dy + 5, 2);
      if (Math.abs(x - cx) < 34) pset(x, cy + dy + 7, 1);
    }
    for (let x = cx - 25; x <= cx + 25; x++) {
      pset(x, cy + 20, 2);
      if (Math.abs(x - cx) % 10 === 0) { pset(x, cy + 16, 2); pset(x - 1, cy + 15, 1); }
    }
    // Top antenna + pulsing bulb
    cap(cx - 11, cy - 33, cx - 18, cy - 49, 2.5, (u, d, dx) => dx < 0 ? 1 : 2);
    ell(cx - 18, cy - 50, 4.4, 4.4, (nx, ny, nd, x, y) => pulse > 0.45 ? (nd < 0.4 ? 1 : tone(5, x, y)) : hatch(11, x, y, 1));
    commit(2);

    // 5. Recessed visor bezel & glowing red cyclops lens
    ell(cx + 18, cy - 2, 17.5, 19.0, (nx, ny, nd, x, y) => nd > 0.72 ? 2 : hatch(12, x, y, -1));
    ell(cx + 20, cy - 2, 12.2, 13.5, (nx, ny, nd, x, y) => {
      if (nd < 0.16) return pulse > 0.4 ? 1 : tone(4, x, y);
      if (nd < 0.48) return tone(pulse > 0.55 ? 2.5 : 5.5, x, y);
      return nd > 0.82 ? 2 : hatch(8.5, x, y, 1);
    });
    // Crisp specular glass slash
    line(cx + 14, cy - 8, cx + 19, cy - 11, 1, 2);
    pset(cx + 14, cy - 3, 1); pset(cx + 15, cy - 3, 1);
    commit(2);
    if (pulse > 0.6) sparkle(cx + 20, cy - 2, 5);

    // 6. Near side mini-wing (sleek swept-back airfoil)
    poly([
      [cx - 7, cy - 9], [cx - 48, cy - 32], [cx - 55, cy - 24],
      [cx - 39, cy + 2], [cx - 11, cy + 10]
    ], (u, v, x, y) => {
      if (v < 0.24) return 1;
      if (v < 0.54) return tone(2.5, x, y);
      return hatch(7.5, x, y, 1);
    });
    // Wing stripe & panel seam
    line(cx - 44, cy - 21, cx - 16, cy - 3, 2, 2);
    line(cx - 42, cy - 18, cx - 15, cy - 1, 1, 1);
    line(cx - 41, cy - 16, cx - 14, cy + 1, 2, 1);
    // Side turbine hinge ring
    ell(cx - 11, cy + 2, 8.2, 8.2, (nx, ny, nd, x, y) => nd > 0.65 ? hatch(10, x, y, 1) : (nd < 0.25 ? 2 : 1));
    pset(cx - 12, cy + 1, 1);
    commit(2);

    // Floating exhaust spark dots
    const sx = cx + (t % 16 < 8 ? -16 : 15);
    const sy = cy + 43 + Math.round(thrLen * 0.45);
    gset(sx, sy, 2); gset(sx + 1, sy, 1); gset(sx, sy + 1, 2);

    for (let i = 0; i < grid.length; i++) {
      const v = grid[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mechdrone_mono;
},
function(){
const autoturret_mono = (() => {
  // 砲台タレット　12fps・48コマ　1bit版画調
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
  function crossH(d, x, y) {
    const a = ((x + y) & 3) === 0, b = ((x - y + 256) & 3) === 0;
    if (d >= 11) return (a || b || bayer(x, y) < d - 3) ? 2 : 1;
    if (d >= 7) return (a || bayer(x, y) < d - 3) ? 2 : 1;
    return a && bayer(x, y) < d * 2.5 ? 2 : 1;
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
  function rbox(x, y, w, h, rad, fn) {
    const x0 = Math.max(0, Math.round(x)), y0 = Math.max(0, Math.round(y));
    const x1 = Math.min(S - 1, x0 + Math.round(w) - 1), y1 = Math.min(S - 1, y0 + Math.round(h) - 1);
    const r = Math.min(rad, (x1 - x0) / 2, (y1 - y0) / 2);
    const isFn = typeof fn === "function";
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
        const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
        if (dx * dx + dy * dy <= r * r + 0.5) {
          const c = isFn ? fn((i - x0) / Math.max(1, x1 - x0), (j - y0) / Math.max(1, y1 - y0), i, j) : fn;
          if (c) {
            lay[j * S + i] = c;
            if (i < lx0) lx0 = i; if (i > lx1) lx1 = i;
            if (j < ly0) ly0 = j; if (j > ly1) ly1 = j;
          }
        }
      }
    }
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx)), x1 = Math.min(S - 1, Math.ceil(cx + rx));
    const y0 = Math.max(0, Math.floor(cy - ry)), y1 = Math.min(S - 1, Math.ceil(cy + ry));
    const isFn = typeof fn === "function";
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx;
        const nd = nx * nx + ny * ny;
        if (nd <= 1.0) {
          const c = isFn ? fn(nx, ny, nd, i, j) : fn;
          if (c) {
            lay[j * S + i] = c;
            if (i < lx0) lx0 = i; if (i > lx1) lx1 = i;
            if (j < ly0) ly0 = j; if (j > ly1) ly1 = j;
          }
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, rad, fn) {
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const x0 = Math.max(0, Math.floor(Math.min(x1, x2) - rad));
    const xm = Math.min(S - 1, Math.ceil(Math.max(x1, x2) + rad));
    const y0 = Math.max(0, Math.floor(Math.min(y1, y2) - rad));
    const ym = Math.min(S - 1, Math.ceil(Math.max(y1, y2) + rad));
    const isFn = typeof fn === "function";
    for (let j = y0; j <= ym; j++) {
      for (let i = x0; i <= xm; i++) {
        const u = l2 > 0 ? Math.max(0, Math.min(1, ((i - x1) * bx + (j - y1) * by) / l2)) : 0;
        const dx = i - (x1 + bx * u), dy = j - (y1 + by * u), d = Math.hypot(dx, dy);
        if (d <= rad) {
          const c = isFn ? fn(u, d / Math.max(0.5, rad), dx, dy, i, j) : fn;
          if (c) {
            lay[j * S + i] = c;
            if (i < lx0) lx0 = i; if (i > lx1) lx1 = i;
            if (j < ly0) ly0 = j; if (j > ly1) ly1 = j;
          }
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
          if (c) {
            lay[j * S + i] = c;
            if (i < lx0) lx0 = i; if (i > lx1) lx1 = i;
            if (j < ly0) ly0 = j; if (j > ly1) ly1 = j;
          }
        }
      }
    }
  }
  function line(x1, y1, x2, y2, c) {
    let ix1 = Math.round(x1), iy1 = Math.round(y1);
    const ix2 = Math.round(x2), iy2 = Math.round(y2);
    const dx = Math.abs(ix2 - ix1), dy = Math.abs(iy2 - iy1);
    const sx = ix1 < ix2 ? 1 : -1, sy = iy1 < iy2 ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      pset(ix1, iy1, c);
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
            const ny = j + dy;
            if (ny < 0 || ny >= S) continue;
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

    const tilt = Math.round(Math.sin(ph) * 6.0);
    const blinkOn = (t % 24) < 10;
    const cx = 66, by = 74;

    // 1. Tripod legs (heavy bolted steel, NO ground)
    cap(cx + 5, by + 11, cx + 32, by + 51, 5.2, (u, d, dx, dy, x, y) => dx < -1 ? tone(6, x, y) : crossH(11, x, y));
    rbox(cx + 25, by + 49, 18, 9, 2, (u, v, x, y) => v < 0.35 ? tone(5, x, y) : crossH(12, x, y));
    commit(2);
    cap(cx + 9, by + 13, cx + 21, by + 58, 6.0, (u, d, dx, dy, x, y) => dx < -1.5 ? 1 : (dx > 1.8 ? crossH(11, x, y) : tone(6, x, y)));
    rbox(cx + 12, by + 54, 20, 9, 2, (u, v, x, y) => v < 0.32 ? 1 : crossH(10, x, y));
    commit(2);
    cap(cx - 5, by + 13, cx - 39, by + 54, 6.4, (u, d, dx, dy, x, y) => dx < -1.5 ? 1 : (dx > 1.5 ? crossH(10, x, y) : tone(5, x, y)));
    rbox(cx - 50, by + 49, 20, 9, 2, (u, v, x, y) => v < 0.32 ? 1 : tone(9, x, y));
    commit(2);

    // Central pivot collar & bolts
    rbox(cx - 21, by + 5, 42, 16, 4, (u, v, x, y) => v < 0.32 ? tone(2, x, y) : (v > 0.7 ? crossH(11, x, y) : tone(7, x, y)));
    ell(cx - 10, by + 13, 2.4, 2.4, 1); ell(cx + 10, by + 13, 2.4, 2.4, 1);
    commit(2);

    // 2. Twin black barrels (tilting smoothly, NO firing)
    cap(cx + 21, by - 20, cx + 64, by - 20 + tilt, 5.4, (u, d, dx, dy, x, y) => dy < -1.8 ? 1 : (dy > 2 ? 2 : crossH(12, x, y)));
    rbox(cx + 62, by - 27 + tilt, 9, 14, 2, (u, v, x, y) => v < 0.3 ? tone(4, x, y) : 2);
    commit(2);
    cap(cx + 23, by - 4, cx + 69, by - 4 + tilt, 6.0, (u, d, dx, dy, x, y) => dy < -2.2 ? 1 : (dy > 2.2 ? 2 : crossH(11, x, y)));
    rbox(cx + 64, by - 11 + tilt, 9, 14, 2, (u, v, x, y) => v < 0.3 ? 1 : (v > 0.65 ? 2 : tone(10, x, y)));
    // Barrel cooling vents
    for (let k = 0; k < 3; k++) {
      const vx = cx + 38 + k * 8;
      line(vx, by - 8 + Math.round(tilt * k * 0.25), vx, by - 1 + Math.round(tilt * k * 0.25), 1);
    }
    commit(2);

    // 3. Top targeting sensor housing & blinking eye lens
    rbox(cx - 18, by - 46, 25, 16, 4, (u, v, x, y) => v < 0.3 ? 1 : (u > 0.7 ? crossH(11, x, y) : tone(6, x, y)));
    ell(cx + 3, by - 39, 8.6, 7.6, (nx, ny, nd, x, y) => {
      if (!blinkOn) return nd < 0.25 ? tone(7, x, y) : 2;
      return nd < 0.32 ? 1 : (nd < 0.7 ? tone(4, x, y) : 2);
    });
    if (blinkOn) { pset(cx + 1, by - 41, 1); pset(cx + 2, by - 41, 1); }
    commit(2);

    // 4. Armored turret head housing with panel seams & rivets
    poly([
      [cx - 32, by - 27], [cx + 18, by - 31], [cx + 32, by - 18],
      [cx + 32, by + 5], [cx + 16, by + 14], [cx - 28, by + 14], [cx - 37, by - 7]
    ], (u, v, x, y) => {
      if (v < 0.2) return 1;
      if (v > 0.76) return crossH(10.5, x, y);
      if (u > 0.7) return tone(8, x, y);
      return tone(4.2, x, y);
    });
    // Riveted ammo side box
    rbox(cx - 25, by - 14, 25, 16, 2, (u, v, x, y) => v < 0.2 ? tone(8, x, y) : (v > 0.8 ? 2 : tone(6, x, y)));
    for (const [rx, ry] of [[cx - 21, by - 10], [cx - 5, by - 10], [cx - 21, by - 2], [cx - 5, by - 2]]) {
      pset(rx, ry, 1); pset(rx + 1, ry + 1, 2);
    }
    // Front shield plate
    rbox(cx + 9, by - 25, 18, 28, 3, (u, v, x, y) => v < 0.25 ? 1 : (u > 0.65 ? crossH(9, x, y) : tone(5, x, y)));
    line(cx + 13, by - 20, cx + 13, by - 2, 2);
    commit(2);

    // Sensor active ping cross
    if (blinkOn && (t % 12) < 6) {
      const px = cx + 13, py = by - 43;
      for (let i = -5; i <= 5; i++) { gset(px + i, py, 2); gset(px, py + i, 2); }
      for (let i = -3; i <= 3; i++) { gset(px + i, py, 1); gset(px, py + i, 1); }
    }

    for (let i = 0; i < grid.length; i++) {
      const v = grid[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return autoturret_mono;
},
function(){
const cyberhound_mono = (() => {
  // サイバー番犬　12fps・48コマ　1bit版画調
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
  function rbox(x, y, w, h, rad, fn) {
    const x0 = Math.max(0, Math.round(x)), y0 = Math.max(0, Math.round(y));
    const x1 = Math.min(S - 1, x0 + Math.round(w) - 1), y1 = Math.min(S - 1, y0 + Math.round(h) - 1);
    const r = Math.min(rad, (x1 - x0) / 2, (y1 - y0) / 2);
    const isFn = typeof fn === "function";
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
        const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
        if (dx * dx + dy * dy <= r * r + 0.5) {
          const c = isFn ? fn((i - x0) / Math.max(1, x1 - x0), (j - y0) / Math.max(1, y1 - y0), i, j) : fn;
          if (c) {
            lay[j * S + i] = c;
            if (i < lx0) lx0 = i; if (i > lx1) lx1 = i;
            if (j < ly0) ly0 = j; if (j > ly1) ly1 = j;
          }
        }
      }
    }
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx)), x1 = Math.min(S - 1, Math.ceil(cx + rx));
    const y0 = Math.max(0, Math.floor(cy - ry)), y1 = Math.min(S - 1, Math.ceil(cy + ry));
    const isFn = typeof fn === "function";
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx;
        if (nx * nx + ny * ny <= 1.0) {
          const c = isFn ? fn(nx, ny, nx * nx + ny * ny, i, j) : fn;
          if (c) {
            lay[j * S + i] = c;
            if (i < lx0) lx0 = i; if (i > lx1) lx1 = i;
            if (j < ly0) ly0 = j; if (j > ly1) ly1 = j;
          }
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, rad, fn) {
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const x0 = Math.max(0, Math.floor(Math.min(x1, x2) - rad));
    const xm = Math.min(S - 1, Math.ceil(Math.max(x1, x2) + rad));
    const y0 = Math.max(0, Math.floor(Math.min(y1, y2) - rad));
    const ym = Math.min(S - 1, Math.ceil(Math.max(y1, y2) + rad));
    const isFn = typeof fn === "function";
    for (let j = y0; j <= ym; j++) {
      for (let i = x0; i <= xm; i++) {
        const u = l2 > 0 ? Math.max(0, Math.min(1, ((i - x1) * bx + (j - y1) * by) / l2)) : 0;
        const dx = i - (x1 + bx * u), dy = j - (y1 + by * u), d = Math.hypot(dx, dy);
        if (d <= rad) {
          const c = isFn ? fn(u, d / Math.max(0.5, rad), dx, dy, i, j) : fn;
          if (c) {
            lay[j * S + i] = c;
            if (i < lx0) lx0 = i; if (i > lx1) lx1 = i;
            if (j < ly0) ly0 = j; if (j > ly1) ly1 = j;
          }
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
          if (c) {
            lay[j * S + i] = c;
            if (i < lx0) lx0 = i; if (i > lx1) lx1 = i;
            if (j < ly0) ly0 = j; if (j > ly1) ly1 = j;
          }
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
            const ny = j + dy;
            if (ny < 0 || ny >= S) continue;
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

    const bob = Math.round(Math.sin(ph) * 4.0);
    const scan = Math.sin(ph * 2);
    const bx = 75, by = 82 + bob;

    // 1. Segmented angular whip tail
    const tw = Math.round(Math.sin(ph) * 4.5);
    cap(bx - 35, by - 4, bx - 52, by - 22 - tw, 3.6, (u, d, dx, dy) => dy < -0.5 ? 1 : 2);
    cap(bx - 52, by - 22 - tw, bx - 60, by - 33 - Math.round(tw * 0.6), 2.4, 1);
    commit(2);

    // 2. Far legs (anchored paws y=126)
    cap(bx - 26, by + 4, bx - 37, 102, 5.8, (u, d, dx, dy, x, y) => hatch(11, x, y, 1));
    cap(bx - 37, 102, bx - 33, 122, 5.0, (u, d, dx, dy, x, y) => tone(13, x, y));
    rbox(bx - 40, 118, 16, 9, 2, 2);
    commit(2);
    cap(bx + 15, by + 2, bx + 24, 102, 5.8, (u, d, dx, dy, x, y) => hatch(11, x, y, -1));
    cap(bx + 24, 102, bx + 31, 122, 4.8, (u, d, dx, dy, x, y) => tone(13, x, y));
    rbox(bx + 24, 118, 16, 9, 2, 2);
    commit(2);

    // 3. Sleek crouched black & silver mechanical torso
    poly([
      [bx - 40, by - 11], [bx + 7, by - 18], [bx + 31, by - 9],
      [bx + 29, by + 16], [bx + 2, by + 16], [bx - 29, by + 12], [bx - 40, by + 4]
    ], (u, v, x, y) => {
      if (v < 0.2) return 1; // crisp silver-white dorsal plate
      if (v < 0.44) return u > 0.4 ? tone(4.5, x, y) : hatch(9.5, x, y, 1);
      return v > 0.8 ? 2 : tone(12.5, x, y);
    });
    // Silver rib armor slits
    for (const sx of [-20, -9, 2]) {
      line(bx + sx, by - 7, bx + sx - 5, by + 7, 1, 2);
      line(bx + sx + 2, by - 7, bx + sx - 3, by + 7, 2, 1);
    }
    // Glowing core badge on flank
    ell(bx - 2, by, 3.6, 3.6, 1);
    pset(bx - 2, by, 2);
    commit(2);

    // 4. Near hind leg with articulated glowing knee bolt
    cap(bx - 22, by + 4, bx - 33, 104, 7.2, (u, d, dx, dy, x, y) => dx < -1.5 ? 1 : hatch(10, x, y, 1));
    ell(bx - 31, 104, 7.0, 7.0, (nx, ny, nd, x, y) => nd > 0.65 ? 2 : (ny < 0 ? 1 : tone(8, x, y)));
    cap(bx - 31, 104, bx - 22, 122, 6.0, (u, d, dx, dy, x, y) => dx < -1 ? tone(6, x, y) : 2);
    rbox(bx - 29, 118, 18, 11, 2, (u, v, x, y) => v < 0.35 ? 1 : (v > 0.72 ? 2 : tone(9, x, y)));
    pset(bx - 31, 104, 1);
    commit(2);

    // 5. Near front leg with sharp angular joint
    cap(bx + 13, by + 2, bx + 20, 100, 6.6, (u, d, dx, dy, x, y) => dx < -1.2 ? 1 : hatch(9.5, x, y, -1));
    ell(bx + 20, 100, 6.6, 6.6, (nx, ny, nd, x, y) => nd > 0.65 ? 2 : (ny < 0 ? 1 : tone(7, x, y)));
    cap(bx + 20, 100, bx + 24, 122, 5.6, (u, d, dx, dy, x, y) => dx < -1 ? tone(5, x, y) : 2);
    rbox(bx + 18, 118, 18, 11, 2, (u, v, x, y) => v < 0.35 ? 1 : (v > 0.72 ? 2 : tone(9, x, y)));
    pset(bx + 20, 100, 1);
    commit(2);

    // 6. Neck collar, angular head, pointed ears & scanning visor
    const hx = bx + 35, hy = by - 20;
    poly([[hx - 11, hy - 11], [hx - 16, hy - 31], [hx, hy - 16]], (u, v, x, y) => hatch(11, x, y, 1));
    commit(2);
    rbox(bx + 13, by - 20, 22, 22, 4, (u, v, x, y) => v < 0.3 ? tone(4, x, y) : hatch(11, x, y, 1));
    commit(2);
    poly([
      [hx - 16, hy - 13], [hx + 7, hy - 16], [hx + 27, hy - 2],
      [hx + 25, hy + 11], [hx + 5, hy + 14], [hx - 14, hy + 9]
    ], (u, v, x, y) => {
      if (v < 0.25) return 1;
      if (v > 0.76) return 2;
      return u < 0.45 ? hatch(8.5, x, y, 1) : tone(12, x, y);
    });
    // Jaw separation seam & fangs tick
    line(hx + 2, hy + 7, hx + 25, hy + 7, 1, 1);
    line(hx + 2, hy + 8, hx + 24, hy + 8, 2, 1);
    // Near tall pointed ear
    poly([[hx - 16, hy - 9], [hx - 27, hy - 33], [hx - 5, hy - 13]], (u, v, x, y) => u < 0.42 ? 1 : tone(6, x, y));
    commit(2);

    // Glowing visor band across snout with moving white light scan
    for (let y = hy - 5; y <= hy + 1; y++) {
      for (let x = hx - 5; x <= hx + 18; x++) gset(x, y, 2);
    }
    const scanX = Math.max(hx - 2, Math.min(hx + 14, hx + 6 + Math.round(scan * 8)));
    for (let x = hx - 3; x <= hx + 16; x++) gset(x, hy - 2, (x & 1) ? 1 : 2);
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 2) gset(scanX + dx, hy - 2 + dy, 1);
      }
    }

    for (let i = 0; i < grid.length; i++) {
      const v = grid[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cyberhound_mono;
},
function(){
const combatmech_mono = (() => {
  // 戦闘メカ　12fps・48コマ　1bit版画調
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
  function crossH(d, x, y) {
    const a = ((x + y) & 3) === 0, b = ((x - y + 256) & 3) === 0;
    if (d >= 11) return (a || b || bayer(x, y) < d - 3) ? 2 : 1;
    if (d >= 7) return (a || bayer(x, y) < d - 3) ? 2 : 1;
    return a && bayer(x, y) < d * 2.5 ? 2 : 1;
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
  function rbox(x, y, w, h, rad, fn) {
    const x0 = Math.max(0, Math.round(x)), y0 = Math.max(0, Math.round(y));
    const x1 = Math.min(S - 1, x0 + Math.round(w) - 1), y1 = Math.min(S - 1, y0 + Math.round(h) - 1);
    const r = Math.min(rad, (x1 - x0) / 2, (y1 - y0) / 2);
    const isFn = typeof fn === "function";
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
        const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
        if (dx * dx + dy * dy <= r * r + 0.5) {
          const c = isFn ? fn((i - x0) / Math.max(1, x1 - x0), (j - y0) / Math.max(1, y1 - y0), i, j) : fn;
          if (c) {
            lay[j * S + i] = c;
            if (i < lx0) lx0 = i; if (i > lx1) lx1 = i;
            if (j < ly0) ly0 = j; if (j > ly1) ly1 = j;
          }
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, rad, fn) {
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const x0 = Math.max(0, Math.floor(Math.min(x1, x2) - rad));
    const xm = Math.min(S - 1, Math.ceil(Math.max(x1, x2) + rad));
    const y0 = Math.max(0, Math.floor(Math.min(y1, y2) - rad));
    const ym = Math.min(S - 1, Math.ceil(Math.max(y1, y2) + rad));
    const isFn = typeof fn === "function";
    for (let j = y0; j <= ym; j++) {
      for (let i = x0; i <= xm; i++) {
        const u = l2 > 0 ? Math.max(0, Math.min(1, ((i - x1) * bx + (j - y1) * by) / l2)) : 0;
        const dx = i - (x1 + bx * u), dy = j - (y1 + by * u), d = Math.hypot(dx, dy);
        if (d <= rad) {
          const c = isFn ? fn(u, d / Math.max(0.5, rad), dx, dy, i, j) : fn;
          if (c) {
            lay[j * S + i] = c;
            if (i < lx0) lx0 = i; if (i > lx1) lx1 = i;
            if (j < ly0) ly0 = j; if (j > ly1) ly1 = j;
          }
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
          if (c) {
            lay[j * S + i] = c;
            if (i < lx0) lx0 = i; if (i > lx1) lx1 = i;
            if (j < ly0) ly0 = j; if (j > ly1) ly1 = j;
          }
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
            const ny = j + dy;
            if (ny < 0 || ny >= S) continue;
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

    const dip = Math.round((0.5 - 0.5 * Math.cos(ph * 2)) * 5.0);
    const glow = 0.5 + 0.5 * Math.sin(ph * 2);
    const cx = 74, ty = 64 + dip;

    // 1. Far arm twin cannon (solid cylindrical dark steel with specular line!)
    rbox(cx + 26, ty + 4, 22, 22, 4, (u, v, x, y) => v < 0.25 ? tone(4, x, y) : crossH(11, x, y));
    rbox(cx + 46, ty + 6, 20, 8, 2, (u, v, x, y) => v > 0.2 && v < 0.42 ? 1 : (v > 0.72 ? 2 : crossH(11, x, y)));
    rbox(cx + 46, ty + 16, 20, 8, 2, (u, v, x, y) => v > 0.2 && v < 0.42 ? 1 : (v > 0.72 ? 2 : crossH(11, x, y)));
    if (glow > 0.5) { gset(cx + 62, ty + 9, 1); gset(cx + 62, ty + 19, 1); }
    commit(2);

    // 2. Heavy bipedal legs (grounded y=132)
    cap(cx + 13, ty + 35, cx + 22, 114, 9.2, (u, d, dx, dy, x, y) => dx < -2 ? tone(5, x, y) : crossH(11, x, y));
    rbox(cx + 13, 116, 26, 16, 4, (u, v, x, y) => v < 0.28 ? tone(3, x, y) : crossH(10, x, y));
    commit(2);
    cap(cx - 11, ty + 35, cx - 17, 114, 10.2, (u, d, dx, dy, x, y) => dx < -2.5 ? 1 : (dx > 2.5 ? crossH(11, x, y) : tone(5, x, y)));
    rbox(cx - 22, 95 + Math.round(dip * 0.5), 20, 14, 3, (u, v, x, y) => v < 0.28 ? 1 : tone(8, x, y));
    rbox(cx - 28, 118, 30, 16, 4, (u, v, x, y) => v < 0.28 ? 1 : (v > 0.72 ? 2 : tone(8.5, x, y)));
    commit(2);

    // 3. Pelvis joint block
    rbox(cx - 17, ty + 29, 39, 15, 4, (u, v, x, y) => v < 0.35 ? tone(7, x, y) : crossH(12, x, y));
    rbox(cx - 3, ty + 35, 8, 5, 1, 1);
    commit(2);

    // 4. Bulky sloped armor torso & distinct armored sensor head dome
    poly([
      [cx - 28, ty - 16], [cx + 22, ty - 16], [cx + 35, ty],
      [cx + 31, ty + 31], [cx - 26, ty + 31], [cx - 35, ty + 6]
    ], (u, v, x, y) => {
      if (v < 0.16) return 1;
      if (v > 0.78) return crossH(11, x, y);
      if (u > 0.72) return tone(9, x, y);
      return tone(3.8, x, y);
    });
    // Hazard diagonal stripe band
    for (let sx = cx - 10; sx <= cx + 18; sx += 9) {
      line(sx, ty + 14, sx + 3, ty + 21, 1, 2);
      line(sx + 4, ty + 14, sx + 7, ty + 21, 2, 2);
    }
    // Chest cooling grille
    rbox(cx + 2, ty - 4, 22, 11, 2, 2);
    for (let gx = cx + 6; gx <= cx + 19; gx += 5) line(gx, ty - 2, gx, ty + 4, 1, 1);
    // Head dome with top bevel shading & seam
    rbox(cx - 18, ty - 38, 42, 26, 7, (u, v, x, y) => {
      if (v < 0.16) return 1;
      if (v < 0.34) return tone(2.5, x, y);
      if (u > 0.72) return crossH(10, x, y);
      return tone(5.2, x, y);
    });
    line(cx - 14, ty - 34, cx + 18, ty - 34, 1, 1);
    pset(cx - 11, ty - 21, 2); pset(cx - 11, ty - 32, 2);
    // Dark recessed visor slit with pulsing glowing eye bar
    rbox(cx - 2, ty - 31, 24, 13, 2, 2);
    for (let x = cx + 2; x <= cx + 18; x++) {
      for (let y = ty - 27; y <= ty - 23; y++) {
        pset(x, y, glow > 0.5 ? 1 : tone(6, x, y));
      }
    }
    // Top comms antenna
    cap(cx - 13, ty - 38, cx - 17, ty - 51, 1.5, 2);
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) if (dx * dx + dy * dy <= 9) pset(cx - 17 + dx, ty - 51 + dy, glow > 0.5 ? 1 : 2);
    commit(2);

    // 5. Near shoulder pod & crisp solid twin cannon barrels
    rbox(cx - 46, ty - 7, 27, 26, 6, (u, v, x, y) => v < 0.24 ? 1 : (v > 0.72 ? crossH(11, x, y) : tone(5.5, x, y)));
    pset(cx - 40, ty - 1, 1); pset(cx - 25, ty - 1, 1);
    pset(cx - 40, ty + 13, 2); pset(cx - 25, ty + 13, 2);
    rbox(cx - 24, ty + 2, 33, 9, 2, (u, v, x, y) => v > 0.16 && v < 0.36 ? 1 : (v > 0.68 ? 2 : crossH(11, x, y)));
    rbox(cx - 24, ty + 13, 33, 9, 2, (u, v, x, y) => v > 0.16 && v < 0.36 ? 1 : (v > 0.68 ? 2 : crossH(11, x, y)));
    for (const ry of [ty + 2, ty + 13]) {
      for (let y = ry + 1; y <= ry + 7; y++) {
        pset(cx + 2, y, glow > 0.45 ? 1 : tone(6, cx + 2, y));
        pset(cx + 3, y, glow > 0.45 ? 1 : 2);
      }
      for (let y = ry; y <= ry + 8; y++) { pset(cx + 6, y, 2); pset(cx + 7, y, 2); }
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
return combatmech_mono;
},
function(){
const securitybot_mono = (() => {
  // 警備ロボット　12fps・48コマ　1bit版画調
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
  function rbox(x, y, w, h, rad, fn) {
    const x0 = Math.max(0, Math.round(x)), y0 = Math.max(0, Math.round(y));
    const x1 = Math.min(S - 1, x0 + Math.round(w) - 1), y1 = Math.min(S - 1, y0 + Math.round(h) - 1);
    const r = Math.min(rad, (x1 - x0) / 2, (y1 - y0) / 2);
    const isFn = typeof fn === "function";
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
        const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
        if (dx * dx + dy * dy <= r * r + 0.5) {
          const c = isFn ? fn((i - x0) / Math.max(1, x1 - x0), (j - y0) / Math.max(1, y1 - y0), i, j) : fn;
          if (c) {
            lay[j * S + i] = c;
            if (i < lx0) lx0 = i; if (i > lx1) lx1 = i;
            if (j < ly0) ly0 = j; if (j > ly1) ly1 = j;
          }
        }
      }
    }
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx)), x1 = Math.min(S - 1, Math.ceil(cx + rx));
    const y0 = Math.max(0, Math.floor(cy - ry)), y1 = Math.min(S - 1, Math.ceil(cy + ry));
    const isFn = typeof fn === "function";
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx;
        const nd = nx * nx + ny * ny;
        if (nd <= 1.0) {
          const c = isFn ? fn(nx, ny, nd, i, j) : fn;
          if (c) {
            lay[j * S + i] = c;
            if (i < lx0) lx0 = i; if (i > lx1) lx1 = i;
            if (j < ly0) ly0 = j; if (j > ly1) ly1 = j;
          }
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, rad, fn) {
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const x0 = Math.max(0, Math.floor(Math.min(x1, x2) - rad));
    const xm = Math.min(S - 1, Math.ceil(Math.max(x1, x2) + rad));
    const y0 = Math.max(0, Math.floor(Math.min(y1, y2) - rad));
    const ym = Math.min(S - 1, Math.ceil(Math.max(y1, y2) + rad));
    const isFn = typeof fn === "function";
    for (let j = y0; j <= ym; j++) {
      for (let i = x0; i <= xm; i++) {
        const u = l2 > 0 ? Math.max(0, Math.min(1, ((i - x1) * bx + (j - y1) * by) / l2)) : 0;
        const dx = i - (x1 + bx * u), dy = j - (y1 + by * u), d = Math.hypot(dx, dy);
        if (d <= rad) {
          const c = isFn ? fn(u, d / Math.max(0.5, rad), dx, dy, i, j) : fn;
          if (c) {
            lay[j * S + i] = c;
            if (i < lx0) lx0 = i; if (i > lx1) lx1 = i;
            if (j < ly0) ly0 = j; if (j > ly1) ly1 = j;
          }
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
            const ny = j + dy;
            if (ny < 0 || ny >= S) continue;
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

    const bounce = Math.round(Math.abs(Math.sin(ph * 2)) * 5.0);
    const spin = ph * 4;
    const beacon = 0.5 + 0.5 * Math.sin(ph * 4);
    const cx = 78, by = 73 - bounce;

    // 1. Far stubby arm
    cap(cx + 27, by + 14, cx + 43, by + 25, 5.0, (u, d, dx, dy, x, y) => dx < 0 ? 1 : tone(5, x, y));
    commit(2);

    // 2. Rotating wheel (NO ground)
    const wx = cx, wy = 115;
    ell(wx, wy, 21.5, 21.5, (nx, ny, d, x, y) => {
      if (d > 0.52) return ny < 0 ? hatch(12, x, y, 1) : 2;
      return d > 0.36 ? tone(5, x, y) : 1;
    });
    for (let k = 0; k < 4; k++) {
      const a = spin + k * Math.PI / 2;
      line(wx + Math.cos(a) * 5, wy + Math.sin(a) * 5, wx + Math.cos(a) * 12, wy + Math.sin(a) * 12, 2, 2);
    }
    // Tread notches along dark tire rim
    for (let k = 0; k < 10; k++) {
      const a = spin + k * Math.PI / 5;
      pset(wx + Math.cos(a) * 18, wy + Math.sin(a) * 18, 1);
    }
    ell(wx, wy, 5.8, 5.8, (nx, ny, nd, x, y) => nd < 0.3 ? 2 : tone(6, x, y));
    commit(2);

    // 3. Round crisp white robot hull with stippled spherical shading
    ell(cx, by + 5, 36.0, 33.5, (nx, ny, d, x, y) => {
      const lit = (-nx * 0.4 - ny * 0.55 + 0.58);
      if (d < 0.25 && nx < 0.1 && ny < 0.1) return 1;
      if (lit > 0.7) return 1;
      if (lit > 0.45) return tone(2.4, x, y);
      return hatch(6.5, x, y, 1);
    });
    // Neck collar band
    for (let x = cx - 34; x <= cx + 34; x++) {
      pset(x, by + 24, 2); pset(x, by + 25, 2);
      if (Math.abs(x - cx) < 31) pset(x, by + 27, 1);
    }
    // Black monitor screen face
    rbox(cx - 5, by - 16, 36, 27, 7, (u, v, x, y) => v < 0.22 ? hatch(12, x, y, -1) : 2);
    // Cute bright glowing digital eyes & smile on screen!
    rbox(cx + 4, by - 7, 7, 9, 2, 1);
    rbox(cx + 20, by - 7, 7, 9, 2, 1);
    line(cx + 12, by + 5, cx + 19, by + 5, 1, 2);
    // Badge light on chest
    ell(cx + 2, by + 17, 3.0, 3.0, (nx, ny, nd, x, y) => beacon > 0.5 ? 1 : tone(8, x, y));
    commit(2);

    // 4. Red rotating siren dome on top + rays
    rbox(cx - 9, by - 32, 18, 7, 2, (u, v, x, y) => v < 0.35 ? 1 : tone(7, x, y));
    ell(cx, by - 38, 10.0, 10.5, (nx, ny, nd, x, y) => {
      if (beacon > 0.55) return nd < 0.45 ? 1 : tone(5, x, y);
      return nx > 0.3 || ny > 0.3 ? 2 : hatch(10, x, y, 1);
    });
    commit(2);
    if (beacon > 0.62) {
      const rx = cx + (beacon > 0.82 ? 12 : -12), ry = by - 44;
      for (let i = -5; i <= 5; i++) { gset(rx + i, ry, 2); gset(rx, ry + i, 2); }
      for (let i = -3; i <= 3; i++) { gset(rx + i, ry, 1); gset(rx, ry + i, 1); }
    }

    // 5. Near small rounded arm
    cap(cx - 14, by + 12, cx - 27, by + 27, 6.2, (u, d, dx, dy, x, y) => dx < -1 ? 1 : tone(4.5, x, y));
    ell(cx - 27, by + 30, 6.8, 5.8, (nx, ny, nd, x, y) => ny < 0 ? 1 : tone(6.5, x, y));
    commit(2);

    for (let i = 0; i < grid.length; i++) {
      const v = grid[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return securitybot_mono;
},
function(){
const spacejelly_mono = (() => {
  // 宇宙クラゲ　12fps・48コマ　1bit版画調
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
        const nx = (i - cx) / rx;
        const nd = nx * nx + ny * ny;
        if (nd <= 1.0) {
          const c = isFn ? fn(nx, ny, nd, i, j) : fn;
          if (c) {
            lay[j * S + i] = c;
            if (i < lx0) lx0 = i; if (i > lx1) lx1 = i;
            if (j < ly0) ly0 = j; if (j > ly1) ly1 = j;
          }
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, rad, fn) {
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const x0 = Math.max(0, Math.floor(Math.min(x1, x2) - rad));
    const xm = Math.min(S - 1, Math.ceil(Math.max(x1, x2) + rad));
    const y0 = Math.max(0, Math.floor(Math.min(y1, y2) - rad));
    const ym = Math.min(S - 1, Math.ceil(Math.max(y1, y2) + rad));
    const isFn = typeof fn === "function";
    for (let j = y0; j <= ym; j++) {
      for (let i = x0; i <= xm; i++) {
        const u = l2 > 0 ? Math.max(0, Math.min(1, ((i - x1) * bx + (j - y1) * by) / l2)) : 0;
        const dx = i - (x1 + bx * u), dy = j - (y1 + by * u), d = Math.hypot(dx, dy);
        if (d <= rad) {
          const c = isFn ? fn(u, d / Math.max(0.5, rad), dx, dy, i, j) : fn;
          if (c) {
            lay[j * S + i] = c;
            if (i < lx0) lx0 = i; if (i > lx1) lx1 = i;
            if (j < ly0) ly0 = j; if (j > ly1) ly1 = j;
          }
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
            const ny = j + dy;
            if (ny < 0 || ny >= S) continue;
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

    const pulse = Math.sin(ph);
    const bob = Math.round(Math.sin(ph - 0.5) * 4.5);
    const rx = 38 + Math.round(pulse * 4.2);
    const ry = 28 - Math.round(pulse * 2.5);
    const cx = 78, cy = 53 + bob;

    // 1. Five undulating glowing tentacles (~82% total height!)
    const anchors = [-22, -11, 0, 11, 22];
    const lens = [44, 56, 63, 53, 42];
    for (let k = 0; k < 5; k++) {
      const ax = cx + anchors[k];
      const ay = cy + ry - 7;
      const tLen = lens[k];
      const beadPos = ((t * 1.2 + k * 9) % tLen) / tLen;
      let px = ax, py = ay;
      for (let s = 1; s <= 14; s++) {
        const f = s / 14;
        const nx = ax - f * 8 + Math.sin(ph + f * 3.8 + k * 0.9) * (5.2 + f * 3.2);
        const ny = ay + f * tLen;
        const rad = f < 0.65 ? 3.0 : 2.0;
        const isBead = Math.abs(f - beadPos) < 0.12;
        cap(px, py, nx, ny, rad, (u, d, dx, dy, x, y) => isBead ? 1 : (d < 0.45 && dx < 0 ? 1 : tone(k % 2 === 0 ? 6 : 9, x, y)));
        px = nx; py = ny;
      }
      commit(2);
    }

    // 2. Smooth translucent starry bell dome (soft radial cosmic gradient)
    ell(cx, cy, rx, ry, (nx, ny, d, x, y) => {
      if (ny > 0.52) return 0;
      if (d > 0.72 || ny > 0.30) return nx < 0.25 ? 1 : tone(3.5, x, y);
      if (ny < -0.35 && nx < 0.25) return tone(4.5, x, y);
      if (d < 0.26) return tone(11.5, x, y);
      return tone(7.5 + d * 2.5, x, y);
    });
    for (let i = -3; i <= 3; i++) {
      const sx = cx + i * (rx * 0.24);
      ell(sx, cy + Math.round(ry * 0.45), 7.2, 5.2, (nx, ny, nd, x, y) => ny > 0.2 ? 1 : tone(i % 2 === 0 ? 3.5 : 7, x, y));
    }
    line(cx - 22, cy - 12, cx - 10, cy - 4, 1, 2);
    line(cx - 20, cy - 14, cx - 9, cy - 7, 1, 1);
    const stars = [[-11, -9], [9, -11], [19, 0], [-4, 2], [7, 4], [-17, 2]];
    for (let k = 0; k < stars.length; k++) {
      const [sx, sy] = stars[k];
      const tw = (t + k * 7) % 24 < 12;
      pset(cx + sx, cy + sy, 1);
      if (tw) {
        pset(cx + sx - 1, cy + sy, 1); pset(cx + sx + 1, cy + sy, 1);
        pset(cx + sx, cy + sy - 1, 1); pset(cx + sx, cy + sy + 1, 1);
      }
    }
    commit(2);

    const dp = (t % 24) / 24;
    if (dp < 0.72) {
      gset(cx + 42, cy - 16 + Math.round(dp * 8), 2);
      gset(cx + 43, cy - 16 + Math.round(dp * 8), 1);
      gset(cx - 42, cy + 9 + Math.round(dp * 9), 2);
      gset(cx - 41, cy + 9 + Math.round(dp * 9), 1);
    }

    for (let i = 0; i < grid.length; i++) {
      const v = grid[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return spacejelly_mono;
},
function(){
const voidparasite_mono = (() => {
  // 宇宙寄生体　12fps・48コマ　1bit版画調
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
        const nx = (i - cx) / rx;
        const nd = nx * nx + ny * ny;
        if (nd <= 1.0) {
          const c = isFn ? fn(nx, ny, nd, i, j) : fn;
          if (c) {
            lay[j * S + i] = c;
            if (i < lx0) lx0 = i; if (i > lx1) lx1 = i;
            if (j < ly0) ly0 = j; if (j > ly1) ly1 = j;
          }
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, rad, fn) {
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const x0 = Math.max(0, Math.floor(Math.min(x1, x2) - rad));
    const xm = Math.min(S - 1, Math.ceil(Math.max(x1, x2) + rad));
    const y0 = Math.max(0, Math.floor(Math.min(y1, y2) - rad));
    const ym = Math.min(S - 1, Math.ceil(Math.max(y1, y2) + rad));
    const isFn = typeof fn === "function";
    for (let j = y0; j <= ym; j++) {
      for (let i = x0; i <= xm; i++) {
        const u = l2 > 0 ? Math.max(0, Math.min(1, ((i - x1) * bx + (j - y1) * by) / l2)) : 0;
        const dx = i - (x1 + bx * u), dy = j - (y1 + by * u), d = Math.hypot(dx, dy);
        if (d <= rad) {
          const c = isFn ? fn(u, d / Math.max(0.5, rad), dx, dy, i, j) : fn;
          if (c) {
            lay[j * S + i] = c;
            if (i < lx0) lx0 = i; if (i > lx1) lx1 = i;
            if (j < ly0) ly0 = j; if (j > ly1) ly1 = j;
          }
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
            const ny = j + dy;
            if (ny < 0 || ny >= S) continue;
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

    const sq = Math.sin(ph);
    const arch = 7.5 + sq * 6.8;
    const span = 42.0 - sq * 5.2;
    const bx = 64, baseY = 92;

    // 1. Small crawling alien legs (NO ground)
    for (let k = 0; k < 4; k++) {
      const u = k / 3;
      const lx = bx - span * 0.78 + u * span * 1.45;
      const ly = baseY - Math.sin(u * Math.PI) * arch * 0.35;
      const step = Math.round(Math.sin(ph + k * 1.3) * 3.8);
      cap(lx, ly + 3, lx + 4 + step, baseY + 15, 2.8, (pu, pd, dx) => dx < 0 ? 1 : 2);
      commit(2);
    }

    // 2. Four thin swaying antennae on right head
    const hx = bx + span * 0.85, hy = baseY - 4;
    const sw = Math.sin(ph) * 5.5;
    const ants = [
      [hx + 2, hy - 11, hx + 9, hy - 40 - sw * 0.7, 1.8],
      [hx + 7, hy - 7, hx + 25, hy - 31 + sw, 1.8],
      [hx + 11, hy - 2, hx + 32, hy - 13 + sw * 0.7, 1.8],
      [hx + 11, hy + 5, hx + 29, hy + 5 - sw * 0.5, 1.8],
    ];
    for (const [x1, y1, x2, y2, rad] of ants) {
      cap(x1, y1, x2, y2, rad, (pu, pd, dx) => dx < 0 ? tone(4, x1, y1) : 2);
      ell(x2, y2, 3.0, 3.0, 1);
      commit(2);
    }

    // 3. Five overlapping segmented carapace shells with engraved highlights
    const segs = [
      { u: 0.0, rx: 13.5, ry: 12.2 },
      { u: 0.25, rx: 17.2, ry: 15.8 },
      { u: 0.50, rx: 19.4, ry: 18.0 },
      { u: 0.75, rx: 18.0, ry: 16.6 },
      { u: 1.0, rx: 16.6, ry: 15.2 },
    ];
    for (let k = 0; k < segs.length; k++) {
      const s = segs[k];
      const sx = bx - span * 0.8 + s.u * span * 1.65;
      const sy = baseY - Math.sin(s.u * Math.PI) * arch - 4;
      ell(sx, sy, s.rx, s.ry, (nx, ny, nd, x, y) => {
        if (ny < -0.52 && nx < 0.2) return 1;
        if (ny < -0.18) return tone(4.5, x, y);
        if (ny > 0.45 || nx > 0.58) return 2;
        return hatch(9.5, x, y, k % 2 ? 1 : -1);
      });
      if (k < 4) ell(sx - 4, sy - s.ry * 0.52, 2.8, 1.8, 1);
      commit(2);
    }

    // 4. Glossy compound alien eyes
    ell(hx + 4, hy - 4, 7.6, 8.2, (nx, ny, nd, x, y) => {
      if (nd < 0.22 && nx < 0 && ny < 0) return 1;
      return ((x + y) & 1) ? 2 : 1; // compound facet pattern
    });
    commit(2);
    gset(hx + 2, hy - 7, 1); gset(hx + 3, hy - 7, 1); gset(hx + 2, hy - 6, 1);
    ell(hx + 10, hy + 5, 3.6, 3.6, (nx, ny) => ny < 0 && nx < 0.2 ? 1 : 2);
    commit(2);

    for (let i = 0; i < grid.length; i++) {
      const v = grid[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return voidparasite_mono;
},
function(){
const plasmawisp_mono = (() => {
  // プラズマ球体　12fps・48コマ　1bit版画調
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
        const nx = (i - cx) / rx;
        const nd = nx * nx + ny * ny;
        if (nd <= 1.0) {
          const c = isFn ? fn(nx, ny, nd, i, j) : fn;
          if (c) {
            lay[j * S + i] = c;
            if (i < lx0) lx0 = i; if (i > lx1) lx1 = i;
            if (j < ly0) ly0 = j; if (j > ly1) ly1 = j;
          }
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, rad, fn) {
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const x0 = Math.max(0, Math.floor(Math.min(x1, x2) - rad));
    const xm = Math.min(S - 1, Math.ceil(Math.max(x1, x2) + rad));
    const y0 = Math.max(0, Math.floor(Math.min(y1, y2) - rad));
    const ym = Math.min(S - 1, Math.ceil(Math.max(y1, y2) + rad));
    const isFn = typeof fn === "function";
    for (let j = y0; j <= ym; j++) {
      for (let i = x0; i <= xm; i++) {
        const u = l2 > 0 ? Math.max(0, Math.min(1, ((i - x1) * bx + (j - y1) * by) / l2)) : 0;
        const dx = i - (x1 + bx * u), dy = j - (y1 + by * u), d = Math.hypot(dx, dy);
        if (d <= rad) {
          const c = isFn ? fn(u, d / Math.max(0.5, rad), dx, dy, i, j) : fn;
          if (c) {
            lay[j * S + i] = c;
            if (i < lx0) lx0 = i; if (i > lx1) lx1 = i;
            if (j < ly0) ly0 = j; if (j > ly1) ly1 = j;
          }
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
            const ny = j + dy;
            if (ny < 0 || ny >= S) continue;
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
  function sparkle(cx, cy, r) {
    const x = Math.round(cx), y = Math.round(cy);
    for (let i = -r - 1; i <= r + 1; i++) {
      gset(x + i, y - 1, 2); gset(x + i, y + 1, 2);
      gset(x - 1, y + i, 2); gset(x + 1, y + i, 2);
    }
    for (let i = -r; i <= r; i++) { gset(x + i, y, 1); gset(x, y + i, 1); }
    gset(x - 1, y - 1, 1); gset(x + 1, y + 1, 1);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    grid.fill(0);

    const cx = 78, cy = 78;
    const pulse = Math.sin(ph * 2);
    const rCore = 28.5 + pulse * 3.0;

    function drawRing(tilt, rot, frontOnly, baseTone) {
      const a = 60, b = 22;
      const cosT = Math.cos(tilt), sinT = Math.sin(tilt);
      const segs = 72;
      let px = 0, py = 0, hasPrev = false;
      for (let i = 0; i <= segs; i++) {
        const ang = i * Math.PI * 2 / segs;
        const z = Math.sin(ang);
        const vis = frontOnly ? z >= 0 : z < 0;
        if (!vis) { hasPrev = false; continue; }
        const j = Math.sin(ang * 9 + rot * 3) * 1.9 + Math.cos(ang * 5 - ph * 4) * 1.0;
        const lx = Math.cos(ang) * (a + j);
        const ly = z * (b + j * 0.4);
        const x = cx + lx * cosT - ly * sinT;
        const y = cy + lx * sinT + ly * cosT;
        if (hasPrev) {
          cap(px, py, x, y, frontOnly ? 3.2 : 2.5, (u, d, dx, dy, px0, py0) => d < 0.45 ? 1 : tone(baseTone, px0, py0));
        }
        px = x; py = y; hasPrev = true;
      }
    }

    // 1. Back halves of counter-rotating smooth electric rings
    drawRing(0.60, ph, false, 10);
    drawRing(-0.60, -ph, false, 12);
    commit(2);

    // 2. Radiant central plasma orb
    ell(cx, cy, rCore + 6.5, rCore + 6.5, (nx, ny, d, x, y) => d > 0.78 ? tone(10, x, y) : tone(5.0, x, y));
    ell(cx, cy, rCore, rCore, (nx, ny, d, x, y) => {
      if (d < 0.36) return 1;
      if (d < 0.70) return tone(2.5, x, y);
      return tone(5.8, x, y);
    });
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4 + ph * 0.5;
      for (let r = 8; r < rCore - 3; r += 2) pset(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 1);
    }
    commit(2);

    // 3. Front halves of crossing electric rings
    drawRing(0.60, ph, true, 4.5);
    drawRing(-0.60, -ph, true, 6.5);
    commit(2);

    // 4. Orbiting electric spark stars
    for (let k = 0; k < 2; k++) {
      const tilt = k === 0 ? 0.60 : -0.60;
      const ang = (k === 0 ? ph : -ph) + k * 2.1;
      const lx = Math.cos(ang) * 60, ly = Math.sin(ang) * 22;
      sparkle(cx + lx * Math.cos(tilt) - ly * Math.sin(tilt), cy + lx * Math.sin(tilt) + ly * Math.cos(tilt), 5);
    }

    for (let i = 0; i < grid.length; i++) {
      const v = grid[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return plasmawisp_mono;
},
function(){
const mutantblob_mono = (() => {
  // 変異アメーバ　12fps・48コマ　1bit版画調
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
        const nx = (i - cx) / rx;
        const nd = nx * nx + ny * ny;
        if (nd <= 1.0) {
          const c = isFn ? fn(nx, ny, nd, i, j) : fn;
          if (c) {
            lay[j * S + i] = c;
            if (i < lx0) lx0 = i; if (i > lx1) lx1 = i;
            if (j < ly0) ly0 = j; if (j > ly1) ly1 = j;
          }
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
            const ny = j + dy;
            if (ny < 0 || ny >= S) continue;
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

    const cx = 78, cy = 89;
    const w1 = Math.sin(ph), w2 = Math.cos(ph * 2);
    const b1 = t >= 6 && t <= 9;
    const b2 = t >= 22 && t <= 25;
    const b3 = t >= 36 && t <= 39;

    const shade = (nx, ny, nd, x, y) => {
      if (ny > 0.56) return hatch(11, x, y, 1);
      if (ny < -0.25 && nx < 0.25) return tone(2.0, x, y);
      return nx > 0.35 ? tone(7.5, x, y) : tone(4.5, x, y);
    };

    // 1. Undulating gooey ooze lobes
    ell(cx, cy + 9, 49 + w1 * 5.0, 30 - w1 * 2.8, shade);
    ell(cx - 24, cy - 7 + w2 * 4.2, 26, 23 - w1 * 2.4, shade);
    ell(cx + 19, cy - 11 - w2 * 4.2, 29, 25 + w1 * 2.8, shade);
    ell(cx + 42 + w1 * 3.0, cy + 13, 17, 14, (nx, ny, nd, x, y) => ny > 0.35 ? hatch(10, x, y, 1) : tone(6, x, y));
    ell(cx - 42 - w1 * 2.5, cy + 17, 15, 12, (nx, ny, nd, x, y) => ny > 0.25 ? hatch(10, x, y, -1) : tone(6.5, x, y));

    // Surface bubbles rising above rim
    const bubs = [
      [cx - 31, cy - 30 - Math.round((t % 24) / 4), 7.0],
      [cx + 1, cy - 33 - Math.round(((t + 8) % 24) / 4), 8.2],
      [cx + 35, cy - 29 - Math.round(((t + 16) % 24) / 4), 6.2],
    ];
    for (const [bx, by, br] of bubs) {
      ell(bx, by, br, br, (nx, ny, nd, x, y) => ny < -0.2 && nx < 0.2 ? 1 : tone(3.5, x, y));
    }
    // Delicate translucent inner ring bubbles (NOT dark eye-like blobs!)
    for (const [bx, by, br] of [[cx - 29, cy + 18, 4.5], [cx + 25, cy + 20, 3.8], [cx - 8, cy + 24, 3.5]]) {
      ell(bx, by, br, br, (nx, ny, nd) => nd > 0.56 ? 2 : (nx < 0.1 && ny < 0.1 ? 1 : tone(2.5, bx, by)));
    }
    ell(cx - 31, cy - 17, 6.2, 2.8, 1);
    ell(cx + 12, cy - 25, 6.8, 2.6, 1);
    commit(2);

    // 2. Three super-crisp round eyeballs blinking independently!
    function drawEye(ex, ey, r, closed) {
      if (closed) {
        for (let dx = -Math.floor(r); dx <= Math.floor(r); dx++) {
          gset(ex + dx, ey, 2); gset(ex + dx, ey + 1, 2);
        }
        return;
      }
      ell(ex, ey, r, r, (nx, ny, nd, x, y) => nd > 0.78 ? tone(7.5, x, y) : (ny > 0.4 ? tone(3.5, x, y) : 1));
      ell(ex + r * 0.22, ey, Math.max(2.1, r * 0.40), Math.max(2.2, r * 0.44), 2);
      pset(ex - r * 0.22, ey - r * 0.22, 1);
      if (r >= 6.5) { pset(ex - r * 0.22 + 1, ey - r * 0.22, 1); pset(ex - r * 0.22, ey - r * 0.22 + 1, 1); }
      commit(2);
    }
    drawEye(cx + 23, cy - 10 - Math.round(w2 * 2), 9.6, b1);
    drawEye(cx - 19, cy - 3 + Math.round(w2 * 1.8), 7.6, b2);
    drawEye(cx + 4, cy + 13, 5.8, b3);

    // Wavy goofy slime smile
    for (let dx = 0; dx <= 10; dx++) {
      const my = cy + 17 + Math.round(Math.sin(dx * 0.75) * 1.8);
      gset(cx + 22 + dx, my, 2); gset(cx + 22 + dx, my + 1, 2);
    }

    for (let i = 0; i < grid.length; i++) {
      const v = grid[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mutantblob_mono;
}
]);
