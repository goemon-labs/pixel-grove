window.pixelBatch("2491-16bit",[
function(){
const deliveryrider_16bit = (() => {
  // 配達ライダー　12fps・48コマ
  const _S = 72;
  const _N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = img.data;
  const _PAL = [[0,0,0],[37,23,40],[255,254,253],[238,243,250],[184,200,223],[124,143,174],[27,110,60],[46,189,89],[117,232,128],[43,50,66],[77,87,112],[255,217,84],[255,218,179],[230,165,126],[255,138,128]];
  const K=1,W=2,A=3,B=4,C=5,G=6,M=7,L=8,N=9,n=10,Y=11,F=12,f=13,P=14;
  const grid = new Uint8Array(_S * _S);
  const _L = new Uint8Array(_S * _S);
  const _T = new Uint8Array(_S * _S);

  function clr() { _L.fill(0); }
  function pset(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= _S || iy >= _S) return;
    _L[iy * _S + ix] = c;
  }
  function gset(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= _S || iy >= _S) return;
    grid[iy * _S + ix] = c;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.max(0, Math.round(x)), y0 = Math.max(0, Math.round(y));
    const x1 = Math.min(_S, Math.round(x + w)), y1 = Math.min(_S, Math.round(y + h));
    for (let j = y0; j < y1; j++) {
      const r = j * _S;
      for (let i = x0; i < x1; i++) _L[r + i] = c;
    }
  }
  function rbox(x, y, w, h, rad, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    const r = Math.min(rad, (x1 - x0) / 2, (y1 - y0) / 2);
    for (let j = y0; j <= y1; j++) {
      if (j < 0 || j >= _S) continue;
      for (let i = x0; i <= x1; i++) {
        if (i < 0 || i >= _S) continue;
        const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
        const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
        if (dx * dx + dy * dy <= r * r + 0.35) {
          const c = typeof fn === "function" ? fn((i - x0) / Math.max(1, x1 - x0), (j - y0) / Math.max(1, y1 - y0), i, j) : fn;
          if (c) _L[j * _S + i] = c;
        }
      }
    }
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(_S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(_S - 1, Math.ceil(cy + ry + 1));
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx;
        const nd = nx * nx + ny * ny;
        if (nd <= 1.0) {
          const c = typeof fn === "function" ? fn(nx, ny, nd, i, j) : fn;
          if (c) _L[j * _S + i] = c;
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, rad, fn) {
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const minX = Math.max(0, Math.floor(Math.min(x1, x2) - rad - 1));
    const maxX = Math.min(_S - 1, Math.ceil(Math.max(x1, x2) + rad + 1));
    const minY = Math.max(0, Math.floor(Math.min(y1, y2) - rad - 1));
    const maxY = Math.min(_S - 1, Math.ceil(Math.max(y1, y2) + rad + 1));
    for (let j = minY; j <= maxY; j++) {
      for (let i = minX; i <= maxX; i++) {
        const pu = l2 > 0 ? Math.max(0, Math.min(1, ((i - x1) * bx + (j - y1) * by) / l2)) : 0;
        const px = x1 + bx * pu, py = y1 + by * pu;
        const dx = i - px, dy = j - py, pd = Math.hypot(dx, dy);
        if (pd <= rad) {
          const c = typeof fn === "function" ? fn(pu, pd / Math.max(0.5, rad), dx, dy, i, j) : fn;
          if (c) _L[j * _S + i] = c;
        }
      }
    }
  }
  function poly(pts, fn) {
    let minX = _S, maxX = 0, minY = _S, maxY = 0;
    for (let k = 0; k < pts.length; k++) {
      const p = pts[k];
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    const x0 = Math.max(0, Math.floor(minX)), x1 = Math.min(_S - 1, Math.ceil(maxX));
    const y0 = Math.max(0, Math.floor(minY)), y1 = Math.min(_S - 1, Math.ceil(maxY));
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        let inside = false;
        for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
          const xa = pts[a][0], ya = pts[a][1], xb = pts[b][0], yb = pts[b][1];
          if ((ya > j) !== (yb > j) && i < (xb - xa) * (j - ya) / (yb - ya) + xa) inside = !inside;
        }
        if (inside) {
          const c = typeof fn === "function" ? fn((i - minX) / w, (j - minY) / h, i, j) : fn;
          if (c) _L[j * _S + i] = c;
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
  function stamp(x, y, rows, map, target) {
    const buf = target || _L;
    const ox = Math.round(x), oy = Math.round(y);
    for (let j = 0; j < rows.length; j++) {
      const py = oy + j;
      if (py < 0 || py >= _S) continue;
      const s = rows[j];
      for (let i = 0; i < s.length; i++) {
        const ch = s[i];
        if (ch === ".") continue;
        const c = map[ch];
        if (!c) continue;
        const px = ox + i;
        if (px < 0 || px >= _S) continue;
        buf[py * _S + px] = c;
      }
    }
  }
  function commit(outC = K) {
    if (outC) {
      _T.set(_L);
      for (let j = 1; j < _S - 1; j++) {
        const r = j * _S;
        for (let i = 1; i < _S - 1; i++) {
          const idx = r + i;
          if (_L[idx]) continue;
          if (_L[idx - 1] || _L[idx + 1] || _L[idx - _S] || _L[idx + _S]) _T[idx] = outC;
        }
      }
      for (let i = 0; i < _S * _S; i++) if (_T[i]) grid[i] = _T[i];
    } else {
      for (let i = 0; i < _S * _S; i++) if (_L[i]) grid[i] = _L[i];
    }
    _L.fill(0);
  }
  function commitRaw() {
    for (let i = 0; i < _S * _S; i++) if (_L[i]) grid[i] = _L[i];
    _L.fill(0);
  }
  function commitWave(fn, outC = K) {
    _T.fill(0);
    for (let j = 0; j < _S; j++) {
      for (let i = 0; i < _S; i++) {
        const c = _L[j * _S + i];
        if (!c) continue;
        const off = fn(i, j);
        const nx = i + Math.round(off[0]), ny = j + Math.round(off[1]);
        if (nx >= 0 && ny >= 0 && nx < _S && ny < _S) _T[ny * _S + nx] = c;
      }
    }
    _L.set(_T);
    commit(outC);
  }
  function chibiEyes(cx, cy, blink, iris, irisHi, pupil = K, blush = 0, mouth = 0, angry = 0, happy = 0) {
    const ix = Math.round(cx), iy = Math.round(cy);
    if (blush) {
      for (const [bx, by] of [[ix - 9, iy + 5], [ix - 8, iy + 5], [ix - 7, iy + 5], [ix + 6, iy + 5], [ix + 7, iy + 5]]) {
        gset(bx, by, blush);
      }
    }
    if (blink) {
      for (const ex of [ix - 6, ix - 5, ix - 4, ix - 3, ix + 3, ix + 4, ix + 5]) gset(ex, iy + 2, K);
      gset(ix - 7, iy + 1, K); gset(ix + 6, iy + 1, K);
    } else if (happy) {
      gset(ix - 7, iy + 2, K); gset(ix - 6, iy + 1, K); gset(ix - 5, iy, K); gset(ix - 4, iy + 1, K); gset(ix - 3, iy + 2, K);
      gset(ix + 2, iy + 2, K); gset(ix + 3, iy + 1, K); gset(ix + 4, iy, K); gset(ix + 5, iy + 1, K); gset(ix + 6, iy + 2, K);
    } else {
      for (let dy = 0; dy <= 5; dy++) {
        for (let dx = 0; dx <= 3; dx++) {
          let c = pupil;
          if (dy === 4 || dy === 5) c = iris;
          if (dy === 5 && (dx === 1 || dx === 2)) c = irisHi;
          if (dy === 1 && (dx === 1 || dx === 2)) c = W;
          if (dy === 2 && dx === 1) c = W;
          gset(ix - 6 + dx, iy - 1 + dy, c);
        }
      }
      gset(ix - 7, iy - 1, K);
      for (let dy = 0; dy <= 5; dy++) {
        for (let dx = 0; dx <= 2; dx++) {
          let c = pupil;
          if (dy === 4 || dy === 5) c = iris;
          if (dy === 5 && dx === 1) c = irisHi;
          if (dy === 1 && dx === 1) c = W;
          if (dy === 2 && dx === 1) c = W;
          gset(ix + 3 + dx, iy - 1 + dy, c);
        }
      }
      gset(ix + 6, iy - 1, K);
      if (angry) {
        gset(ix - 7, iy - 3, K); gset(ix - 6, iy - 3, K); gset(ix - 5, iy - 2, K); gset(ix - 4, iy - 2, K); gset(ix - 3, iy - 1, K);
        gset(ix + 2, iy - 1, K); gset(ix + 3, iy - 2, K); gset(ix + 4, iy - 2, K); gset(ix + 5, iy - 3, K);
      }
    }
    if (mouth === 1) {
      gset(ix - 1, iy + 6, K); gset(ix, iy + 6, K); gset(ix + 1, iy + 5, K);
    } else if (mouth === 2) {
      gset(ix - 1, iy + 5, K); gset(ix, iy + 5, K); gset(ix + 1, iy + 5, K);
      gset(ix - 1, iy + 6, blush || K); gset(ix, iy + 6, blush || K); gset(ix + 1, iy + 6, K);
      gset(ix, iy + 7, K);
    } else if (mouth === 3) {
      gset(ix - 1, iy + 6, K); gset(ix, iy + 6, K); gset(ix + 1, iy + 6, K);
    }
  }
  function sparkle(cx, cy, r, c1, c2) {
    const ix = Math.round(cx), iy = Math.round(cy);
    for (let d0 = -r; d0 <= r; d0++) {
      gset(ix + d0, iy, Math.abs(d0) <= 1 ? c1 : c2);
      gset(ix, iy + d0, Math.abs(d0) <= 1 ? c1 : c2);
    }
    if (r >= 2) {
      gset(ix - 1, iy - 1, c2); gset(ix + 1, iy - 1, c2);
      gset(ix - 1, iy + 1, c2); gset(ix + 1, iy + 1, c2);
    }
  }
  function flush() {
    for (let i = 0; i < _S * _S; i++) {
      const c = grid[i];
      const o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const rgb = _PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const t = ((frame % _N) + _N) % _N;
    const ph = t * Math.PI * 2 / _N;
    grid.fill(0);
    _L.fill(0);

    const stepL = Math.round(Math.max(0, Math.sin(ph * 2)) * 2.4);
    const stepR = Math.round(Math.max(0, -Math.sin(ph * 2)) * 2.4);
    const bob = Math.round(Math.abs(Math.sin(ph * 2)) * 1.4);
    const blink = t >= 22 && t <= 24;
    const cx = 39, hy = 25 - bob;

    // 1. Huge boxy green delivery backpack on back (left side!)
    rbox(cx - 26, 26 - Math.round(bob * 1.3), 18, 23, 3, (vx, vy) => {
      if (vy < 0.22) return L;
      if (vx > 0.72) return G;
      return M;
    });
    // Top lid seam & reflective silver/white stripe
    rect(cx - 25, 32 - Math.round(bob * 1.3), 16, 2, G);
    rect(cx - 25, 38 - Math.round(bob * 1.3), 16, 3, A);
    rect(cx - 22, 43 - Math.round(bob * 1.3), 10, 2, Y);
    commit();

    // 2. Stepping dark trousers & sneakers (NO bicycle!)
    rbox(cx + 1, 50 - stepR, 8, 9, 2, N);
    rbox(cx + 1, 57 - stepR, 10, 5, 2, n);
    pset(cx + 8, 59 - stepR, W);
    commit();
    rbox(cx - 9, 50 - stepL, 8, 9, 2, n);
    rbox(cx - 10, 57 - stepL, 11, 5, 2, N);
    pset(cx - 3, 59 - stepL, W);
    commit();

    // 3. Bright green delivery jacket + shoulder backpack straps!
    rbox(cx - 10, 35 - bob, 20, 16, 3, (vx, vy) => vx > 0.7 ? G : (vx < 0.3 ? L : M));
    // White zipper & reflective chest strip
    rect(cx + 1, 36 - bob, 2, 14, A);
    rect(cx - 9, 44 - bob, 18, 2, A);
    // Backpack straps
    rect(cx - 7, 36 - bob, 3, 12, N);
    rect(cx + 5, 36 - bob, 3, 12, N);
    commit();

    // 4. Arms holding straps / light jog swing!
    const armSw = Math.round(Math.sin(ph * 2) * 1.8);
    cap(cx + 9, 38 - bob, cx + 14, 46 - bob - armSw, 2.8, M);
    ell(cx + 15, 47 - bob - armSw, 2.7, 2.5, F);
    commit();
    cap(cx - 9, 38 - bob, cx - 13, 46 - bob + armSw, 2.9, L);
    ell(cx - 13, 47 - bob + armSw, 2.7, 2.5, F);
    commit();

    // 5. Big crisp white delivery helmet with friendly chibi face visible!
    ell(cx, hy, 11.4, 9.8, (nx, ny) => ny < -0.35 ? F : (nx > 0.65 || ny > 0.65 ? f : F));
    commit();
    chibiEyes(cx + 2, hy + 2, blink, G, M, K, P, 2);
    // Rounded white helmet shell over top & left back
    ell(cx - 1, hy - 4.0, 12.6, 8.8, (nx, ny) => {
      if (nx > -0.15 && ny > 0.05) return 0; // open face cutout!
      if (ny < -0.38 && nx < 0.3) return W;
      if (ny > 0.35 || nx < -0.68) return B;
      return A;
    });
    // Green racing stripe on helmet top!
    rect(cx - 5, hy - 12, 8, 3, M);
    // Helmet chin-strap & raised translucent-look visor lip
    rbox(cx - 3, hy - 8, 15, 4, 1, (vx, vy) => vy < 0.4 ? n : N);
    line(cx - 1, hy - 7, cx + 8, hy - 7, A);
    commit();
  
    return flush();
  };
})();
return deliveryrider_16bit;
},
function(){
const nurse_16bit = (() => {
  // 看護師　12fps・48コマ
  const _S = 72;
  const _N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = img.data;
  const _PAL = [[0,0,0],[37,23,40],[255,254,253],[238,243,250],[184,200,223],[217,108,146],[255,173,202],[255,219,232],[224,40,61],[92,54,32],[145,88,54],[196,131,88],[122,75,42],[235,217,181],[255,224,196],[230,174,135]];
  const K=1,W=2,A=3,B=4,P=5,p=6,L=7,R=8,H=9,h=10,l=11,J=12,S=13,F=14,f=15;
  const grid = new Uint8Array(_S * _S);
  const _L = new Uint8Array(_S * _S);
  const _T = new Uint8Array(_S * _S);

  function clr() { _L.fill(0); }
  function pset(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= _S || iy >= _S) return;
    _L[iy * _S + ix] = c;
  }
  function gset(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= _S || iy >= _S) return;
    grid[iy * _S + ix] = c;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.max(0, Math.round(x)), y0 = Math.max(0, Math.round(y));
    const x1 = Math.min(_S, Math.round(x + w)), y1 = Math.min(_S, Math.round(y + h));
    for (let j = y0; j < y1; j++) {
      const r = j * _S;
      for (let i = x0; i < x1; i++) _L[r + i] = c;
    }
  }
  function rbox(x, y, w, h, rad, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    const r = Math.min(rad, (x1 - x0) / 2, (y1 - y0) / 2);
    for (let j = y0; j <= y1; j++) {
      if (j < 0 || j >= _S) continue;
      for (let i = x0; i <= x1; i++) {
        if (i < 0 || i >= _S) continue;
        const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
        const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
        if (dx * dx + dy * dy <= r * r + 0.35) {
          const c = typeof fn === "function" ? fn((i - x0) / Math.max(1, x1 - x0), (j - y0) / Math.max(1, y1 - y0), i, j) : fn;
          if (c) _L[j * _S + i] = c;
        }
      }
    }
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(_S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(_S - 1, Math.ceil(cy + ry + 1));
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx;
        const nd = nx * nx + ny * ny;
        if (nd <= 1.0) {
          const c = typeof fn === "function" ? fn(nx, ny, nd, i, j) : fn;
          if (c) _L[j * _S + i] = c;
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, rad, fn) {
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const minX = Math.max(0, Math.floor(Math.min(x1, x2) - rad - 1));
    const maxX = Math.min(_S - 1, Math.ceil(Math.max(x1, x2) + rad + 1));
    const minY = Math.max(0, Math.floor(Math.min(y1, y2) - rad - 1));
    const maxY = Math.min(_S - 1, Math.ceil(Math.max(y1, y2) + rad + 1));
    for (let j = minY; j <= maxY; j++) {
      for (let i = minX; i <= maxX; i++) {
        const pu = l2 > 0 ? Math.max(0, Math.min(1, ((i - x1) * bx + (j - y1) * by) / l2)) : 0;
        const px = x1 + bx * pu, py = y1 + by * pu;
        const dx = i - px, dy = j - py, pd = Math.hypot(dx, dy);
        if (pd <= rad) {
          const c = typeof fn === "function" ? fn(pu, pd / Math.max(0.5, rad), dx, dy, i, j) : fn;
          if (c) _L[j * _S + i] = c;
        }
      }
    }
  }
  function poly(pts, fn) {
    let minX = _S, maxX = 0, minY = _S, maxY = 0;
    for (let k = 0; k < pts.length; k++) {
      const p = pts[k];
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    const x0 = Math.max(0, Math.floor(minX)), x1 = Math.min(_S - 1, Math.ceil(maxX));
    const y0 = Math.max(0, Math.floor(minY)), y1 = Math.min(_S - 1, Math.ceil(maxY));
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        let inside = false;
        for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
          const xa = pts[a][0], ya = pts[a][1], xb = pts[b][0], yb = pts[b][1];
          if ((ya > j) !== (yb > j) && i < (xb - xa) * (j - ya) / (yb - ya) + xa) inside = !inside;
        }
        if (inside) {
          const c = typeof fn === "function" ? fn((i - minX) / w, (j - minY) / h, i, j) : fn;
          if (c) _L[j * _S + i] = c;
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
  function stamp(x, y, rows, map, target) {
    const buf = target || _L;
    const ox = Math.round(x), oy = Math.round(y);
    for (let j = 0; j < rows.length; j++) {
      const py = oy + j;
      if (py < 0 || py >= _S) continue;
      const s = rows[j];
      for (let i = 0; i < s.length; i++) {
        const ch = s[i];
        if (ch === ".") continue;
        const c = map[ch];
        if (!c) continue;
        const px = ox + i;
        if (px < 0 || px >= _S) continue;
        buf[py * _S + px] = c;
      }
    }
  }
  function commit(outC = K) {
    if (outC) {
      _T.set(_L);
      for (let j = 1; j < _S - 1; j++) {
        const r = j * _S;
        for (let i = 1; i < _S - 1; i++) {
          const idx = r + i;
          if (_L[idx]) continue;
          if (_L[idx - 1] || _L[idx + 1] || _L[idx - _S] || _L[idx + _S]) _T[idx] = outC;
        }
      }
      for (let i = 0; i < _S * _S; i++) if (_T[i]) grid[i] = _T[i];
    } else {
      for (let i = 0; i < _S * _S; i++) if (_L[i]) grid[i] = _L[i];
    }
    _L.fill(0);
  }
  function commitRaw() {
    for (let i = 0; i < _S * _S; i++) if (_L[i]) grid[i] = _L[i];
    _L.fill(0);
  }
  function commitWave(fn, outC = K) {
    _T.fill(0);
    for (let j = 0; j < _S; j++) {
      for (let i = 0; i < _S; i++) {
        const c = _L[j * _S + i];
        if (!c) continue;
        const off = fn(i, j);
        const nx = i + Math.round(off[0]), ny = j + Math.round(off[1]);
        if (nx >= 0 && ny >= 0 && nx < _S && ny < _S) _T[ny * _S + nx] = c;
      }
    }
    _L.set(_T);
    commit(outC);
  }
  function chibiEyes(cx, cy, blink, iris, irisHi, pupil = K, blush = 0, mouth = 0, angry = 0, happy = 0) {
    const ix = Math.round(cx), iy = Math.round(cy);
    if (blush) {
      for (const [bx, by] of [[ix - 9, iy + 5], [ix - 8, iy + 5], [ix - 7, iy + 5], [ix + 6, iy + 5], [ix + 7, iy + 5]]) {
        gset(bx, by, blush);
      }
    }
    if (blink) {
      for (const ex of [ix - 6, ix - 5, ix - 4, ix - 3, ix + 3, ix + 4, ix + 5]) gset(ex, iy + 2, K);
      gset(ix - 7, iy + 1, K); gset(ix + 6, iy + 1, K);
    } else if (happy) {
      gset(ix - 7, iy + 2, K); gset(ix - 6, iy + 1, K); gset(ix - 5, iy, K); gset(ix - 4, iy + 1, K); gset(ix - 3, iy + 2, K);
      gset(ix + 2, iy + 2, K); gset(ix + 3, iy + 1, K); gset(ix + 4, iy, K); gset(ix + 5, iy + 1, K); gset(ix + 6, iy + 2, K);
    } else {
      for (let dy = 0; dy <= 5; dy++) {
        for (let dx = 0; dx <= 3; dx++) {
          let c = pupil;
          if (dy === 4 || dy === 5) c = iris;
          if (dy === 5 && (dx === 1 || dx === 2)) c = irisHi;
          if (dy === 1 && (dx === 1 || dx === 2)) c = W;
          if (dy === 2 && dx === 1) c = W;
          gset(ix - 6 + dx, iy - 1 + dy, c);
        }
      }
      gset(ix - 7, iy - 1, K);
      for (let dy = 0; dy <= 5; dy++) {
        for (let dx = 0; dx <= 2; dx++) {
          let c = pupil;
          if (dy === 4 || dy === 5) c = iris;
          if (dy === 5 && dx === 1) c = irisHi;
          if (dy === 1 && dx === 1) c = W;
          if (dy === 2 && dx === 1) c = W;
          gset(ix + 3 + dx, iy - 1 + dy, c);
        }
      }
      gset(ix + 6, iy - 1, K);
      if (angry) {
        gset(ix - 7, iy - 3, K); gset(ix - 6, iy - 3, K); gset(ix - 5, iy - 2, K); gset(ix - 4, iy - 2, K); gset(ix - 3, iy - 1, K);
        gset(ix + 2, iy - 1, K); gset(ix + 3, iy - 2, K); gset(ix + 4, iy - 2, K); gset(ix + 5, iy - 3, K);
      }
    }
    if (mouth === 1) {
      gset(ix - 1, iy + 6, K); gset(ix, iy + 6, K); gset(ix + 1, iy + 5, K);
    } else if (mouth === 2) {
      gset(ix - 1, iy + 5, K); gset(ix, iy + 5, K); gset(ix + 1, iy + 5, K);
      gset(ix - 1, iy + 6, blush || K); gset(ix, iy + 6, blush || K); gset(ix + 1, iy + 6, K);
      gset(ix, iy + 7, K);
    } else if (mouth === 3) {
      gset(ix - 1, iy + 6, K); gset(ix, iy + 6, K); gset(ix + 1, iy + 6, K);
    }
  }
  function sparkle(cx, cy, r, c1, c2) {
    const ix = Math.round(cx), iy = Math.round(cy);
    for (let d0 = -r; d0 <= r; d0++) {
      gset(ix + d0, iy, Math.abs(d0) <= 1 ? c1 : c2);
      gset(ix, iy + d0, Math.abs(d0) <= 1 ? c1 : c2);
    }
    if (r >= 2) {
      gset(ix - 1, iy - 1, c2); gset(ix + 1, iy - 1, c2);
      gset(ix - 1, iy + 1, c2); gset(ix + 1, iy + 1, c2);
    }
  }
  function flush() {
    for (let i = 0; i < _S * _S; i++) {
      const c = grid[i];
      const o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const rgb = _PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const t = ((frame % _N) + _N) % _N;
    const ph = t * Math.PI * 2 / _N;
    grid.fill(0);
    _L.fill(0);

    const nod = Math.round(Math.max(0, Math.sin(ph * 2)) * 1.4);
    const shift = Math.round(Math.sin(ph) * 1.2);
    const blink = t >= 18 && t <= 20;
    const cx = 36, hy = 26 + nod;

    // 1. Hair bun behind head!
    ell(cx - 13, hy - 4, 5.2, 5.0, (nx, ny) => ny < -0.2 ? l : (ny > 0.35 ? H : h));
    commit();

    // 2. White nurse shoes peeking (y=62)
    rbox(cx - 7, 57, 7, 5, 2, A);
    rbox(cx + 1, 57, 7, 5, 2, B);
    commit();

    // 3. Pale pink scrub dress (flared gentle A-line!)
    poly([
      [cx - 9, 36 + Math.round(nod * 0.4)], [cx + 9, 36 + Math.round(nod * 0.4)],
      [cx + 14, 58], [cx - 14, 58]
    ], (vx, vy) => {
      if (vy > 0.88) return W;
      if (vx > 0.7) return P;
      return vx < 0.32 ? L : p;
    });
    // White collar & waist sash
    poly([[cx - 7, 36 + Math.round(nod * 0.4)], [cx + 7, 36 + Math.round(nod * 0.4)], [cx + 1, 41 + Math.round(nod * 0.4)]], W);
    rect(cx - 10, 48, 20, 2, L);
    commit();

    // 4. Both arms hugging clipboard neatly at chest!
    rbox(cx - 4, 39 + shift, 12, 13, 2, (vx, vy) => vy < 0.15 ? J : J);
    rect(cx - 2, 41 + shift, 8, 9, S);
    line(cx - 1, 44 + shift, cx + 4, 44 + shift, B);
    line(cx - 1, 46 + shift, cx + 4, 46 + shift, B);
    commit();
    cap(cx - 9, 39, cx - 3, 46 + shift, 2.7, p);
    ell(cx - 2, 47 + shift, 2.6, 2.4, F);
    cap(cx + 9, 39, cx + 7, 46 + shift, 2.7, P);
    ell(cx + 7, 47 + shift, 2.5, 2.3, F);
    commit();

    // 5. Friendly smiling chibi head + white nurse cap with tiny red cross!
    ell(cx, hy, 11.2, 9.6, (nx, ny) => ny < -0.35 ? W : (nx > 0.65 || ny > 0.65 ? f : F));
    commit();
    chibiEyes(cx + 2, hy + 2, blink, H, l, K, p, 2);
    ell(cx - 1, hy - 6.6, 12.0, 6.0, (nx, ny) => ny < -0.3 ? l : (ny < 0.1 ? h : H));
    poly([[cx - 12, hy - 4], [cx - 10, hy + 3], [cx - 7, hy - 4]], h);
    poly([[cx - 6, hy - 6], [cx - 3, hy - 2], [cx + 1, hy - 6]], l);
    poly([[cx + 2, hy - 6], [cx + 6, hy - 2], [cx + 10, hy - 5]], H);
    // Crisp white nurse cap with cool shadow + red cross!
    poly([
      [cx - 8, hy - 9], [cx - 10, hy - 16], [cx + 9, hy - 16], [cx + 7, hy - 9]
    ], (vx, vy) => vy > 0.72 ? B : (vx < 0.35 ? W : A));
    // Red cross center
    rect(cx - 1, hy - 14, 3, 5, R);
    rect(cx - 2, hy - 13, 5, 3, R);
    commit();
  
    return flush();
  };
})();
return nurse_16bit;
},
function(){
const securityguard_16bit = (() => {
  // 警備員　12fps・48コマ
  const _S = 72;
  const _N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = img.data;
  const _PAL = [[0,0,0],[37,23,40],[255,254,253],[26,39,74],[43,65,122],[73,106,184],[220,230,244],[201,24,43],[255,92,108],[255,212,217],[255,211,84],[38,41,54],[79,86,110],[43,32,36],[245,202,162],[207,149,107],[255,138,128]];
  const K=1,W=2,N=3,n=4,u=5,A=6,R=7,r=8,L=9,G=10,M=11,m=12,H=13,F=14,f=15,P=16;
  const grid = new Uint8Array(_S * _S);
  const _L = new Uint8Array(_S * _S);
  const _T = new Uint8Array(_S * _S);

  function clr() { _L.fill(0); }
  function pset(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= _S || iy >= _S) return;
    _L[iy * _S + ix] = c;
  }
  function gset(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= _S || iy >= _S) return;
    grid[iy * _S + ix] = c;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.max(0, Math.round(x)), y0 = Math.max(0, Math.round(y));
    const x1 = Math.min(_S, Math.round(x + w)), y1 = Math.min(_S, Math.round(y + h));
    for (let j = y0; j < y1; j++) {
      const r = j * _S;
      for (let i = x0; i < x1; i++) _L[r + i] = c;
    }
  }
  function rbox(x, y, w, h, rad, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    const r = Math.min(rad, (x1 - x0) / 2, (y1 - y0) / 2);
    for (let j = y0; j <= y1; j++) {
      if (j < 0 || j >= _S) continue;
      for (let i = x0; i <= x1; i++) {
        if (i < 0 || i >= _S) continue;
        const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
        const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
        if (dx * dx + dy * dy <= r * r + 0.35) {
          const c = typeof fn === "function" ? fn((i - x0) / Math.max(1, x1 - x0), (j - y0) / Math.max(1, y1 - y0), i, j) : fn;
          if (c) _L[j * _S + i] = c;
        }
      }
    }
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(_S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(_S - 1, Math.ceil(cy + ry + 1));
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx;
        const nd = nx * nx + ny * ny;
        if (nd <= 1.0) {
          const c = typeof fn === "function" ? fn(nx, ny, nd, i, j) : fn;
          if (c) _L[j * _S + i] = c;
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, rad, fn) {
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const minX = Math.max(0, Math.floor(Math.min(x1, x2) - rad - 1));
    const maxX = Math.min(_S - 1, Math.ceil(Math.max(x1, x2) + rad + 1));
    const minY = Math.max(0, Math.floor(Math.min(y1, y2) - rad - 1));
    const maxY = Math.min(_S - 1, Math.ceil(Math.max(y1, y2) + rad + 1));
    for (let j = minY; j <= maxY; j++) {
      for (let i = minX; i <= maxX; i++) {
        const pu = l2 > 0 ? Math.max(0, Math.min(1, ((i - x1) * bx + (j - y1) * by) / l2)) : 0;
        const px = x1 + bx * pu, py = y1 + by * pu;
        const dx = i - px, dy = j - py, pd = Math.hypot(dx, dy);
        if (pd <= rad) {
          const c = typeof fn === "function" ? fn(pu, pd / Math.max(0.5, rad), dx, dy, i, j) : fn;
          if (c) _L[j * _S + i] = c;
        }
      }
    }
  }
  function poly(pts, fn) {
    let minX = _S, maxX = 0, minY = _S, maxY = 0;
    for (let k = 0; k < pts.length; k++) {
      const p = pts[k];
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    const x0 = Math.max(0, Math.floor(minX)), x1 = Math.min(_S - 1, Math.ceil(maxX));
    const y0 = Math.max(0, Math.floor(minY)), y1 = Math.min(_S - 1, Math.ceil(maxY));
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        let inside = false;
        for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
          const xa = pts[a][0], ya = pts[a][1], xb = pts[b][0], yb = pts[b][1];
          if ((ya > j) !== (yb > j) && i < (xb - xa) * (j - ya) / (yb - ya) + xa) inside = !inside;
        }
        if (inside) {
          const c = typeof fn === "function" ? fn((i - minX) / w, (j - minY) / h, i, j) : fn;
          if (c) _L[j * _S + i] = c;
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
  function stamp(x, y, rows, map, target) {
    const buf = target || _L;
    const ox = Math.round(x), oy = Math.round(y);
    for (let j = 0; j < rows.length; j++) {
      const py = oy + j;
      if (py < 0 || py >= _S) continue;
      const s = rows[j];
      for (let i = 0; i < s.length; i++) {
        const ch = s[i];
        if (ch === ".") continue;
        const c = map[ch];
        if (!c) continue;
        const px = ox + i;
        if (px < 0 || px >= _S) continue;
        buf[py * _S + px] = c;
      }
    }
  }
  function commit(outC = K) {
    if (outC) {
      _T.set(_L);
      for (let j = 1; j < _S - 1; j++) {
        const r = j * _S;
        for (let i = 1; i < _S - 1; i++) {
          const idx = r + i;
          if (_L[idx]) continue;
          if (_L[idx - 1] || _L[idx + 1] || _L[idx - _S] || _L[idx + _S]) _T[idx] = outC;
        }
      }
      for (let i = 0; i < _S * _S; i++) if (_T[i]) grid[i] = _T[i];
    } else {
      for (let i = 0; i < _S * _S; i++) if (_L[i]) grid[i] = _L[i];
    }
    _L.fill(0);
  }
  function commitRaw() {
    for (let i = 0; i < _S * _S; i++) if (_L[i]) grid[i] = _L[i];
    _L.fill(0);
  }
  function commitWave(fn, outC = K) {
    _T.fill(0);
    for (let j = 0; j < _S; j++) {
      for (let i = 0; i < _S; i++) {
        const c = _L[j * _S + i];
        if (!c) continue;
        const off = fn(i, j);
        const nx = i + Math.round(off[0]), ny = j + Math.round(off[1]);
        if (nx >= 0 && ny >= 0 && nx < _S && ny < _S) _T[ny * _S + nx] = c;
      }
    }
    _L.set(_T);
    commit(outC);
  }
  function chibiEyes(cx, cy, blink, iris, irisHi, pupil = K, blush = 0, mouth = 0, angry = 0, happy = 0) {
    const ix = Math.round(cx), iy = Math.round(cy);
    if (blush) {
      for (const [bx, by] of [[ix - 9, iy + 5], [ix - 8, iy + 5], [ix - 7, iy + 5], [ix + 6, iy + 5], [ix + 7, iy + 5]]) {
        gset(bx, by, blush);
      }
    }
    if (blink) {
      for (const ex of [ix - 6, ix - 5, ix - 4, ix - 3, ix + 3, ix + 4, ix + 5]) gset(ex, iy + 2, K);
      gset(ix - 7, iy + 1, K); gset(ix + 6, iy + 1, K);
    } else if (happy) {
      gset(ix - 7, iy + 2, K); gset(ix - 6, iy + 1, K); gset(ix - 5, iy, K); gset(ix - 4, iy + 1, K); gset(ix - 3, iy + 2, K);
      gset(ix + 2, iy + 2, K); gset(ix + 3, iy + 1, K); gset(ix + 4, iy, K); gset(ix + 5, iy + 1, K); gset(ix + 6, iy + 2, K);
    } else {
      for (let dy = 0; dy <= 5; dy++) {
        for (let dx = 0; dx <= 3; dx++) {
          let c = pupil;
          if (dy === 4 || dy === 5) c = iris;
          if (dy === 5 && (dx === 1 || dx === 2)) c = irisHi;
          if (dy === 1 && (dx === 1 || dx === 2)) c = W;
          if (dy === 2 && dx === 1) c = W;
          gset(ix - 6 + dx, iy - 1 + dy, c);
        }
      }
      gset(ix - 7, iy - 1, K);
      for (let dy = 0; dy <= 5; dy++) {
        for (let dx = 0; dx <= 2; dx++) {
          let c = pupil;
          if (dy === 4 || dy === 5) c = iris;
          if (dy === 5 && dx === 1) c = irisHi;
          if (dy === 1 && dx === 1) c = W;
          if (dy === 2 && dx === 1) c = W;
          gset(ix + 3 + dx, iy - 1 + dy, c);
        }
      }
      gset(ix + 6, iy - 1, K);
      if (angry) {
        gset(ix - 7, iy - 3, K); gset(ix - 6, iy - 3, K); gset(ix - 5, iy - 2, K); gset(ix - 4, iy - 2, K); gset(ix - 3, iy - 1, K);
        gset(ix + 2, iy - 1, K); gset(ix + 3, iy - 2, K); gset(ix + 4, iy - 2, K); gset(ix + 5, iy - 3, K);
      }
    }
    if (mouth === 1) {
      gset(ix - 1, iy + 6, K); gset(ix, iy + 6, K); gset(ix + 1, iy + 5, K);
    } else if (mouth === 2) {
      gset(ix - 1, iy + 5, K); gset(ix, iy + 5, K); gset(ix + 1, iy + 5, K);
      gset(ix - 1, iy + 6, blush || K); gset(ix, iy + 6, blush || K); gset(ix + 1, iy + 6, K);
      gset(ix, iy + 7, K);
    } else if (mouth === 3) {
      gset(ix - 1, iy + 6, K); gset(ix, iy + 6, K); gset(ix + 1, iy + 6, K);
    }
  }
  function sparkle(cx, cy, r, c1, c2) {
    const ix = Math.round(cx), iy = Math.round(cy);
    for (let d0 = -r; d0 <= r; d0++) {
      gset(ix + d0, iy, Math.abs(d0) <= 1 ? c1 : c2);
      gset(ix, iy + d0, Math.abs(d0) <= 1 ? c1 : c2);
    }
    if (r >= 2) {
      gset(ix - 1, iy - 1, c2); gset(ix + 1, iy - 1, c2);
      gset(ix - 1, iy + 1, c2); gset(ix + 1, iy + 1, c2);
    }
  }
  function flush() {
    for (let i = 0; i < _S * _S; i++) {
      const c = grid[i];
      const o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const rgb = _PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const t = ((frame % _N) + _N) % _N;
    const ph = t * Math.PI * 2 / _N;
    grid.fill(0);
    _L.fill(0);

    const glow = 0.5 + 0.5 * Math.sin(ph * 2);
    const sway = Math.round(Math.sin(ph) * 1.8);
    const blink = t >= 28 && t <= 30;
    const cx = 36, hy = 26;

    // 1. Upright dark navy trousers & polished black shoes (y=62)
    rbox(cx + 1, 50, 8, 9, 2, N);
    rbox(cx + 1, 58, 10, 4, 1, M);
    commit();
    rbox(cx - 9, 50, 8, 9, 2, n);
    rbox(cx - 10, 58, 11, 4, 1, K);
    commit();

    // 2. Navy guard uniform torso, belt, gold badge & chest radio!
    rbox(cx - 10, 35, 20, 16, 3, (vx, vy) => vx > 0.7 ? N : (vx < 0.3 ? u : n));
    // White shirt triangle + dark tie
    poly([[cx - 3, 35], [cx + 4, 35], [cx + 1, 41]], A);
    line(cx + 1, 36, cx + 1, 44, N);
    // Gold badge
    pset(cx - 5, 39, G); pset(cx - 4, 39, G); pset(cx - 5, 40, G);
    // Chest radio on right shoulder!
    rbox(cx + 4, 36, 4, 6, 1, M);
    line(cx + 6, 35, cx + 6, 31, m);
    pset(cx + 5, 38, glow > 0.5 ? r : R);
    // Belt & buckle
    rect(cx - 10, 47, 20, 3, M);
    rect(cx - 1, 46, 4, 4, G);
    commit();

    // 3. Far arm holding glowing red traffic wand downward!
    cap(cx + 9, 38, cx + 14, 46, 2.7, N);
    // Red illuminated wand!
    cap(cx + 15, 48, cx + 17 + sway, 58, 2.0, glow > 0.45 ? r : R);
    rbox(cx + 13, 45, 5, 5, 1, M);
    ell(cx + 15, 46, 2.4, 2.2, F);
    commit();
    // Bright glow spark along red wand
    if (glow > 0.55) sparkle(cx + 16 + sway, 54, 2, L, r);

    // 4. Near upright arm
    cap(cx - 9, 38, cx - 13, 47, 2.8, n);
    ell(cx - 13, 48, 2.6, 2.4, F);
    commit();

    // 5. Dependable chibi head + navy peaked security cap!
    ell(cx, hy, 11.2, 9.6, (nx, ny) => ny < -0.35 ? F : (nx > 0.65 || ny > 0.65 ? f : F));
    ell(cx - 11, hy + 1, 2.2, 2.6, F);
    commit();
    chibiEyes(cx + 2, hy + 2, blink, N, u, K, P, 1);
    poly([[cx - 11, hy - 3], [cx - 9, hy + 2], [cx - 7, hy - 3]], H);
    // Peaked cap crown + dark visor brim
    ell(cx, hy - 8.5, 12.6, 5.8, (nx, ny) => ny < -0.3 ? u : (ny > 0.35 ? N : n));
    rbox(cx - 10, hy - 5, 22, 3, 1, M);
    pset(cx + 1, hy - 8, G); pset(cx + 2, hy - 8, G); pset(cx + 1, hy - 9, G);
    commit();
  
    return flush();
  };
})();
return securityguard_16bit;
},
function(){
const spacecaptain_16bit = (() => {
  // 宇宙船長　12fps・48コマ
  const _S = 72;
  const _N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = img.data;
  const _PAL = [[0,0,0],[31,24,41],[255,254,253],[238,243,250],[184,200,223],[124,143,174],[30,44,82],[52,76,138],[217,152,30],[255,211,84],[255,244,168],[34,37,51],[70,77,105],[120,40,52],[184,64,77],[255,218,179],[230,165,126],[255,138,128]];
  const K=1,W=2,A=3,B=4,C=5,N=6,n=7,G=8,Y=9,y=10,M=11,m=12,H=13,h=14,F=15,f=16,P=17;
  const grid = new Uint8Array(_S * _S);
  const _L = new Uint8Array(_S * _S);
  const _T = new Uint8Array(_S * _S);

  function clr() { _L.fill(0); }
  function pset(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= _S || iy >= _S) return;
    _L[iy * _S + ix] = c;
  }
  function gset(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= _S || iy >= _S) return;
    grid[iy * _S + ix] = c;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.max(0, Math.round(x)), y0 = Math.max(0, Math.round(y));
    const x1 = Math.min(_S, Math.round(x + w)), y1 = Math.min(_S, Math.round(y + h));
    for (let j = y0; j < y1; j++) {
      const r = j * _S;
      for (let i = x0; i < x1; i++) _L[r + i] = c;
    }
  }
  function rbox(x, y, w, h, rad, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    const r = Math.min(rad, (x1 - x0) / 2, (y1 - y0) / 2);
    for (let j = y0; j <= y1; j++) {
      if (j < 0 || j >= _S) continue;
      for (let i = x0; i <= x1; i++) {
        if (i < 0 || i >= _S) continue;
        const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
        const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
        if (dx * dx + dy * dy <= r * r + 0.35) {
          const c = typeof fn === "function" ? fn((i - x0) / Math.max(1, x1 - x0), (j - y0) / Math.max(1, y1 - y0), i, j) : fn;
          if (c) _L[j * _S + i] = c;
        }
      }
    }
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(_S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(_S - 1, Math.ceil(cy + ry + 1));
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx;
        const nd = nx * nx + ny * ny;
        if (nd <= 1.0) {
          const c = typeof fn === "function" ? fn(nx, ny, nd, i, j) : fn;
          if (c) _L[j * _S + i] = c;
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, rad, fn) {
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const minX = Math.max(0, Math.floor(Math.min(x1, x2) - rad - 1));
    const maxX = Math.min(_S - 1, Math.ceil(Math.max(x1, x2) + rad + 1));
    const minY = Math.max(0, Math.floor(Math.min(y1, y2) - rad - 1));
    const maxY = Math.min(_S - 1, Math.ceil(Math.max(y1, y2) + rad + 1));
    for (let j = minY; j <= maxY; j++) {
      for (let i = minX; i <= maxX; i++) {
        const pu = l2 > 0 ? Math.max(0, Math.min(1, ((i - x1) * bx + (j - y1) * by) / l2)) : 0;
        const px = x1 + bx * pu, py = y1 + by * pu;
        const dx = i - px, dy = j - py, pd = Math.hypot(dx, dy);
        if (pd <= rad) {
          const c = typeof fn === "function" ? fn(pu, pd / Math.max(0.5, rad), dx, dy, i, j) : fn;
          if (c) _L[j * _S + i] = c;
        }
      }
    }
  }
  function poly(pts, fn) {
    let minX = _S, maxX = 0, minY = _S, maxY = 0;
    for (let k = 0; k < pts.length; k++) {
      const p = pts[k];
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    const x0 = Math.max(0, Math.floor(minX)), x1 = Math.min(_S - 1, Math.ceil(maxX));
    const y0 = Math.max(0, Math.floor(minY)), y1 = Math.min(_S - 1, Math.ceil(maxY));
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        let inside = false;
        for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
          const xa = pts[a][0], ya = pts[a][1], xb = pts[b][0], yb = pts[b][1];
          if ((ya > j) !== (yb > j) && i < (xb - xa) * (j - ya) / (yb - ya) + xa) inside = !inside;
        }
        if (inside) {
          const c = typeof fn === "function" ? fn((i - minX) / w, (j - minY) / h, i, j) : fn;
          if (c) _L[j * _S + i] = c;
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
  function stamp(x, y, rows, map, target) {
    const buf = target || _L;
    const ox = Math.round(x), oy = Math.round(y);
    for (let j = 0; j < rows.length; j++) {
      const py = oy + j;
      if (py < 0 || py >= _S) continue;
      const s = rows[j];
      for (let i = 0; i < s.length; i++) {
        const ch = s[i];
        if (ch === ".") continue;
        const c = map[ch];
        if (!c) continue;
        const px = ox + i;
        if (px < 0 || px >= _S) continue;
        buf[py * _S + px] = c;
      }
    }
  }
  function commit(outC = K) {
    if (outC) {
      _T.set(_L);
      for (let j = 1; j < _S - 1; j++) {
        const r = j * _S;
        for (let i = 1; i < _S - 1; i++) {
          const idx = r + i;
          if (_L[idx]) continue;
          if (_L[idx - 1] || _L[idx + 1] || _L[idx - _S] || _L[idx + _S]) _T[idx] = outC;
        }
      }
      for (let i = 0; i < _S * _S; i++) if (_T[i]) grid[i] = _T[i];
    } else {
      for (let i = 0; i < _S * _S; i++) if (_L[i]) grid[i] = _L[i];
    }
    _L.fill(0);
  }
  function commitRaw() {
    for (let i = 0; i < _S * _S; i++) if (_L[i]) grid[i] = _L[i];
    _L.fill(0);
  }
  function commitWave(fn, outC = K) {
    _T.fill(0);
    for (let j = 0; j < _S; j++) {
      for (let i = 0; i < _S; i++) {
        const c = _L[j * _S + i];
        if (!c) continue;
        const off = fn(i, j);
        const nx = i + Math.round(off[0]), ny = j + Math.round(off[1]);
        if (nx >= 0 && ny >= 0 && nx < _S && ny < _S) _T[ny * _S + nx] = c;
      }
    }
    _L.set(_T);
    commit(outC);
  }
  function chibiEyes(cx, cy, blink, iris, irisHi, pupil = K, blush = 0, mouth = 0, angry = 0, happy = 0) {
    const ix = Math.round(cx), iy = Math.round(cy);
    if (blush) {
      for (const [bx, by] of [[ix - 9, iy + 5], [ix - 8, iy + 5], [ix - 7, iy + 5], [ix + 6, iy + 5], [ix + 7, iy + 5]]) {
        gset(bx, by, blush);
      }
    }
    if (blink) {
      for (const ex of [ix - 6, ix - 5, ix - 4, ix - 3, ix + 3, ix + 4, ix + 5]) gset(ex, iy + 2, K);
      gset(ix - 7, iy + 1, K); gset(ix + 6, iy + 1, K);
    } else if (happy) {
      gset(ix - 7, iy + 2, K); gset(ix - 6, iy + 1, K); gset(ix - 5, iy, K); gset(ix - 4, iy + 1, K); gset(ix - 3, iy + 2, K);
      gset(ix + 2, iy + 2, K); gset(ix + 3, iy + 1, K); gset(ix + 4, iy, K); gset(ix + 5, iy + 1, K); gset(ix + 6, iy + 2, K);
    } else {
      for (let dy = 0; dy <= 5; dy++) {
        for (let dx = 0; dx <= 3; dx++) {
          let c = pupil;
          if (dy === 4 || dy === 5) c = iris;
          if (dy === 5 && (dx === 1 || dx === 2)) c = irisHi;
          if (dy === 1 && (dx === 1 || dx === 2)) c = W;
          if (dy === 2 && dx === 1) c = W;
          gset(ix - 6 + dx, iy - 1 + dy, c);
        }
      }
      gset(ix - 7, iy - 1, K);
      for (let dy = 0; dy <= 5; dy++) {
        for (let dx = 0; dx <= 2; dx++) {
          let c = pupil;
          if (dy === 4 || dy === 5) c = iris;
          if (dy === 5 && dx === 1) c = irisHi;
          if (dy === 1 && dx === 1) c = W;
          if (dy === 2 && dx === 1) c = W;
          gset(ix + 3 + dx, iy - 1 + dy, c);
        }
      }
      gset(ix + 6, iy - 1, K);
      if (angry) {
        gset(ix - 7, iy - 3, K); gset(ix - 6, iy - 3, K); gset(ix - 5, iy - 2, K); gset(ix - 4, iy - 2, K); gset(ix - 3, iy - 1, K);
        gset(ix + 2, iy - 1, K); gset(ix + 3, iy - 2, K); gset(ix + 4, iy - 2, K); gset(ix + 5, iy - 3, K);
      }
    }
    if (mouth === 1) {
      gset(ix - 1, iy + 6, K); gset(ix, iy + 6, K); gset(ix + 1, iy + 5, K);
    } else if (mouth === 2) {
      gset(ix - 1, iy + 5, K); gset(ix, iy + 5, K); gset(ix + 1, iy + 5, K);
      gset(ix - 1, iy + 6, blush || K); gset(ix, iy + 6, blush || K); gset(ix + 1, iy + 6, K);
      gset(ix, iy + 7, K);
    } else if (mouth === 3) {
      gset(ix - 1, iy + 6, K); gset(ix, iy + 6, K); gset(ix + 1, iy + 6, K);
    }
  }
  function sparkle(cx, cy, r, c1, c2) {
    const ix = Math.round(cx), iy = Math.round(cy);
    for (let d0 = -r; d0 <= r; d0++) {
      gset(ix + d0, iy, Math.abs(d0) <= 1 ? c1 : c2);
      gset(ix, iy + d0, Math.abs(d0) <= 1 ? c1 : c2);
    }
    if (r >= 2) {
      gset(ix - 1, iy - 1, c2); gset(ix + 1, iy - 1, c2);
      gset(ix - 1, iy + 1, c2); gset(ix + 1, iy + 1, c2);
    }
  }
  function flush() {
    for (let i = 0; i < _S * _S; i++) {
      const c = grid[i];
      const o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const rgb = _PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const t = ((frame % _N) + _N) % _N;
    const ph = t * Math.PI * 2 / _N;
    grid.fill(0);
    _L.fill(0);

    const breath = Math.round(Math.sin(ph) * 0.9);
    const blink = t >= 20 && t <= 22;
    const cx = 36, hy = 25 + breath;

    // 1. Tall black captain boots & navy legs (grounded y=62!)
    rbox(cx + 1, 49, 8, 13, 2, (vx, vy) => vx < 0.35 ? m : M);
    rbox(cx + 1, 59, 10, 4, 1, M);
    commit();
    rbox(cx - 9, 49, 8, 13, 2, (vx, vy) => vx < 0.35 ? m : M);
    rbox(cx - 10, 59, 11, 4, 1, (vx, vy) => vy < 0.4 ? m : M);
    commit();

    // 2. White & navy high-collar fleet uniform with gold stripes!
    poly([
      [cx - 10, 34 + breath], [cx + 10, 34 + breath],
      [cx + 12, 52], [cx - 12, 52]
    ], (vx, vy) => {
      if (vy > 0.88) return Y;
      if (vy > 0.72) return N;
      if (vx > 0.68) return C;
      return vx < 0.32 ? W : A;
    });
    // High navy stand-up collar & gold chevron braid
    rect(cx - 5, 33 + breath, 11, 4, N);
    line(cx - 5, 36 + breath, cx + 6, 36 + breath, Y);
    // Double-breasted gold buttons + waist belt
    rect(cx - 1, 37 + breath, 2, 13, N);
    for (const by of [39, 42, 45]) { pset(cx - 4, by + breath, Y); pset(cx + 4, by + breath, Y); }
    rect(cx - 10, 46, 20, 3, N);
    rect(cx - 1, 45, 4, 4, Y);
    commit();

    // 3. Far heroic arm
    cap(cx + 9, 38 + breath, cx + 13, 47 + breath, 2.7, B);
    ell(cx + 13, 48 + breath, 2.5, 2.3, F);
    commit();

    // 4. Near arm bent confidently with HAND ON HIP + gold epaulets!
    cap(cx - 10, 37 + breath, cx - 16, 42 + breath, 2.8, W);
    cap(cx - 16, 42 + breath, cx - 10, 47 + breath, 2.6, A);
    ell(cx - 9, 47 + breath, 2.5, 2.3, F);
    // Bold gold epaulets on both shoulders!
    rbox(cx - 12, 34 + breath, 7, 3, 1, (vx, vy) => vy < 0.4 ? y : Y);
    rbox(cx + 6, 34 + breath, 7, 3, 1, Y);
    commit();

    // 5. Noble chibi head + swept-back bold hair!
    ell(cx, hy, 11.2, 9.6, (nx, ny) => ny < -0.35 ? F : (nx > 0.65 || ny > 0.65 ? f : F));
    ell(cx - 11, hy + 1, 2.2, 2.6, F);
    commit();
    chibiEyes(cx + 2, hy + 2, blink, N, n, K, P, 1);
    ell(cx - 1, hy - 6.6, 12.2, 6.2, (nx, ny) => ny < -0.3 ? h : H);
    poly([[cx - 14, hy - 5], [cx - 10, hy + 2], [cx - 7, hy - 4]], h);
    poly([[cx - 6, hy - 6], [cx - 3, hy - 1], [cx + 1, hy - 6]], h);
    poly([[cx + 2, hy - 6], [cx + 6, hy - 1], [cx + 10, hy - 5]], H);
    for (let i = -5; i <= 2; i++) pset(cx + i, hy - 8, P);
    commit();
  
    return flush();
  };
})();
return spacecaptain_16bit;
},
function(){
const android_16bit = (() => {
  // アンドロイド　12fps・48コマ
  const _S = 72;
  const _N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = img.data;
  const _PAL = [[0,0,0],[28,36,56],[255,254,253],[235,242,250],[184,201,224],[122,143,176],[73,86,112],[220,230,245],[159,178,207],[46,181,245],[125,230,255],[217,251,255],[247,236,230],[207,192,186]];
  const K=1,W=2,A=3,B=4,C=5,D=6,S=7,s=8,U=9,u=10,L=11,F=12,f=13;
  const grid = new Uint8Array(_S * _S);
  const _L = new Uint8Array(_S * _S);
  const _T = new Uint8Array(_S * _S);

  function clr() { _L.fill(0); }
  function pset(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= _S || iy >= _S) return;
    _L[iy * _S + ix] = c;
  }
  function gset(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= _S || iy >= _S) return;
    grid[iy * _S + ix] = c;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.max(0, Math.round(x)), y0 = Math.max(0, Math.round(y));
    const x1 = Math.min(_S, Math.round(x + w)), y1 = Math.min(_S, Math.round(y + h));
    for (let j = y0; j < y1; j++) {
      const r = j * _S;
      for (let i = x0; i < x1; i++) _L[r + i] = c;
    }
  }
  function rbox(x, y, w, h, rad, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    const r = Math.min(rad, (x1 - x0) / 2, (y1 - y0) / 2);
    for (let j = y0; j <= y1; j++) {
      if (j < 0 || j >= _S) continue;
      for (let i = x0; i <= x1; i++) {
        if (i < 0 || i >= _S) continue;
        const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
        const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
        if (dx * dx + dy * dy <= r * r + 0.35) {
          const c = typeof fn === "function" ? fn((i - x0) / Math.max(1, x1 - x0), (j - y0) / Math.max(1, y1 - y0), i, j) : fn;
          if (c) _L[j * _S + i] = c;
        }
      }
    }
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(_S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(_S - 1, Math.ceil(cy + ry + 1));
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx;
        const nd = nx * nx + ny * ny;
        if (nd <= 1.0) {
          const c = typeof fn === "function" ? fn(nx, ny, nd, i, j) : fn;
          if (c) _L[j * _S + i] = c;
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, rad, fn) {
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const minX = Math.max(0, Math.floor(Math.min(x1, x2) - rad - 1));
    const maxX = Math.min(_S - 1, Math.ceil(Math.max(x1, x2) + rad + 1));
    const minY = Math.max(0, Math.floor(Math.min(y1, y2) - rad - 1));
    const maxY = Math.min(_S - 1, Math.ceil(Math.max(y1, y2) + rad + 1));
    for (let j = minY; j <= maxY; j++) {
      for (let i = minX; i <= maxX; i++) {
        const pu = l2 > 0 ? Math.max(0, Math.min(1, ((i - x1) * bx + (j - y1) * by) / l2)) : 0;
        const px = x1 + bx * pu, py = y1 + by * pu;
        const dx = i - px, dy = j - py, pd = Math.hypot(dx, dy);
        if (pd <= rad) {
          const c = typeof fn === "function" ? fn(pu, pd / Math.max(0.5, rad), dx, dy, i, j) : fn;
          if (c) _L[j * _S + i] = c;
        }
      }
    }
  }
  function poly(pts, fn) {
    let minX = _S, maxX = 0, minY = _S, maxY = 0;
    for (let k = 0; k < pts.length; k++) {
      const p = pts[k];
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    const x0 = Math.max(0, Math.floor(minX)), x1 = Math.min(_S - 1, Math.ceil(maxX));
    const y0 = Math.max(0, Math.floor(minY)), y1 = Math.min(_S - 1, Math.ceil(maxY));
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        let inside = false;
        for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
          const xa = pts[a][0], ya = pts[a][1], xb = pts[b][0], yb = pts[b][1];
          if ((ya > j) !== (yb > j) && i < (xb - xa) * (j - ya) / (yb - ya) + xa) inside = !inside;
        }
        if (inside) {
          const c = typeof fn === "function" ? fn((i - minX) / w, (j - minY) / h, i, j) : fn;
          if (c) _L[j * _S + i] = c;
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
  function stamp(x, y, rows, map, target) {
    const buf = target || _L;
    const ox = Math.round(x), oy = Math.round(y);
    for (let j = 0; j < rows.length; j++) {
      const py = oy + j;
      if (py < 0 || py >= _S) continue;
      const s = rows[j];
      for (let i = 0; i < s.length; i++) {
        const ch = s[i];
        if (ch === ".") continue;
        const c = map[ch];
        if (!c) continue;
        const px = ox + i;
        if (px < 0 || px >= _S) continue;
        buf[py * _S + px] = c;
      }
    }
  }
  function commit(outC = K) {
    if (outC) {
      _T.set(_L);
      for (let j = 1; j < _S - 1; j++) {
        const r = j * _S;
        for (let i = 1; i < _S - 1; i++) {
          const idx = r + i;
          if (_L[idx]) continue;
          if (_L[idx - 1] || _L[idx + 1] || _L[idx - _S] || _L[idx + _S]) _T[idx] = outC;
        }
      }
      for (let i = 0; i < _S * _S; i++) if (_T[i]) grid[i] = _T[i];
    } else {
      for (let i = 0; i < _S * _S; i++) if (_L[i]) grid[i] = _L[i];
    }
    _L.fill(0);
  }
  function commitRaw() {
    for (let i = 0; i < _S * _S; i++) if (_L[i]) grid[i] = _L[i];
    _L.fill(0);
  }
  function commitWave(fn, outC = K) {
    _T.fill(0);
    for (let j = 0; j < _S; j++) {
      for (let i = 0; i < _S; i++) {
        const c = _L[j * _S + i];
        if (!c) continue;
        const off = fn(i, j);
        const nx = i + Math.round(off[0]), ny = j + Math.round(off[1]);
        if (nx >= 0 && ny >= 0 && nx < _S && ny < _S) _T[ny * _S + nx] = c;
      }
    }
    _L.set(_T);
    commit(outC);
  }
  function chibiEyes(cx, cy, blink, iris, irisHi, pupil = K, blush = 0, mouth = 0, angry = 0, happy = 0) {
    const ix = Math.round(cx), iy = Math.round(cy);
    if (blush) {
      for (const [bx, by] of [[ix - 9, iy + 5], [ix - 8, iy + 5], [ix - 7, iy + 5], [ix + 6, iy + 5], [ix + 7, iy + 5]]) {
        gset(bx, by, blush);
      }
    }
    if (blink) {
      for (const ex of [ix - 6, ix - 5, ix - 4, ix - 3, ix + 3, ix + 4, ix + 5]) gset(ex, iy + 2, K);
      gset(ix - 7, iy + 1, K); gset(ix + 6, iy + 1, K);
    } else if (happy) {
      gset(ix - 7, iy + 2, K); gset(ix - 6, iy + 1, K); gset(ix - 5, iy, K); gset(ix - 4, iy + 1, K); gset(ix - 3, iy + 2, K);
      gset(ix + 2, iy + 2, K); gset(ix + 3, iy + 1, K); gset(ix + 4, iy, K); gset(ix + 5, iy + 1, K); gset(ix + 6, iy + 2, K);
    } else {
      for (let dy = 0; dy <= 5; dy++) {
        for (let dx = 0; dx <= 3; dx++) {
          let c = pupil;
          if (dy === 4 || dy === 5) c = iris;
          if (dy === 5 && (dx === 1 || dx === 2)) c = irisHi;
          if (dy === 1 && (dx === 1 || dx === 2)) c = W;
          if (dy === 2 && dx === 1) c = W;
          gset(ix - 6 + dx, iy - 1 + dy, c);
        }
      }
      gset(ix - 7, iy - 1, K);
      for (let dy = 0; dy <= 5; dy++) {
        for (let dx = 0; dx <= 2; dx++) {
          let c = pupil;
          if (dy === 4 || dy === 5) c = iris;
          if (dy === 5 && dx === 1) c = irisHi;
          if (dy === 1 && dx === 1) c = W;
          if (dy === 2 && dx === 1) c = W;
          gset(ix + 3 + dx, iy - 1 + dy, c);
        }
      }
      gset(ix + 6, iy - 1, K);
      if (angry) {
        gset(ix - 7, iy - 3, K); gset(ix - 6, iy - 3, K); gset(ix - 5, iy - 2, K); gset(ix - 4, iy - 2, K); gset(ix - 3, iy - 1, K);
        gset(ix + 2, iy - 1, K); gset(ix + 3, iy - 2, K); gset(ix + 4, iy - 2, K); gset(ix + 5, iy - 3, K);
      }
    }
    if (mouth === 1) {
      gset(ix - 1, iy + 6, K); gset(ix, iy + 6, K); gset(ix + 1, iy + 5, K);
    } else if (mouth === 2) {
      gset(ix - 1, iy + 5, K); gset(ix, iy + 5, K); gset(ix + 1, iy + 5, K);
      gset(ix - 1, iy + 6, blush || K); gset(ix, iy + 6, blush || K); gset(ix + 1, iy + 6, K);
      gset(ix, iy + 7, K);
    } else if (mouth === 3) {
      gset(ix - 1, iy + 6, K); gset(ix, iy + 6, K); gset(ix + 1, iy + 6, K);
    }
  }
  function sparkle(cx, cy, r, c1, c2) {
    const ix = Math.round(cx), iy = Math.round(cy);
    for (let d0 = -r; d0 <= r; d0++) {
      gset(ix + d0, iy, Math.abs(d0) <= 1 ? c1 : c2);
      gset(ix, iy + d0, Math.abs(d0) <= 1 ? c1 : c2);
    }
    if (r >= 2) {
      gset(ix - 1, iy - 1, c2); gset(ix + 1, iy - 1, c2);
      gset(ix - 1, iy + 1, c2); gset(ix + 1, iy + 1, c2);
    }
  }
  function flush() {
    for (let i = 0; i < _S * _S; i++) {
      const c = grid[i];
      const o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const rgb = _PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const t = ((frame % _N) + _N) % _N;
    const ph = t * Math.PI * 2 / _N;
    grid.fill(0);
    _L.fill(0);

    const glow = 0.5 + 0.5 * Math.sin(ph * 2);
    const blink = t >= 24 && t <= 27;
    const cx = 36, hy = 25;

    // 1. Sleek white & grey sci-fi boots (y=62)
    rbox(cx + 1, 50, 8, 12, 2, C);
    rbox(cx + 1, 58, 10, 4, 2, D);
    commit();
    rbox(cx - 9, 50, 8, 12, 2, B);
    rbox(cx - 10, 58, 11, 4, 2, C);
    commit();

    // 2. Smooth white & grey futuristic bodysuit + glowing chest line!
    poly([
      [cx - 9, 35], [cx + 9, 35],
      [cx + 10, 51], [cx - 10, 51]
    ], (vx, vy) => {
      if (vy > 0.72) return vx > 0.65 ? D : C;
      return vx > 0.7 ? B : (vx < 0.3 ? W : A);
    });
    // Grey collar & glowing cyan chest core line!
    rect(cx - 6, 35, 13, 3, D);
    const cLine = glow > 0.5 ? L : u;
    line(cx - 6, 40, cx + 6, 40, U);
    rect(cx - 1, 39, 3, 7, U);
    pset(cx, 40, cLine); pset(cx, 42, cLine); pset(cx, 44, cLine);
    commit();

    // 3. Sleek arms
    cap(cx + 9, 38, cx + 13, 47, 2.5, B);
    ell(cx + 13, 48, 2.4, 2.2, F);
    commit();
    cap(cx - 9, 38, cx - 13, 47, 2.6, A);
    ell(cx - 13, 48, 2.5, 2.3, F);
    commit();

    // 4. Serene futuristic chibi head + silver-white short hair + glowing cheek lines!
    ell(cx, hy, 11.2, 9.6, (nx, ny) => ny < -0.35 ? W : (nx > 0.65 || ny > 0.65 ? f : F));
    // Crisp subtle sheen pixel pulsing on chest core
    if (glow > 0.7) gset(cx, 38, W);
    else if (glow < 0.25) gset(cx, 44, U);
    // Futuristic ear headset ring
    ell(cx - 11, hy + 1, 2.8, 3.6, D);
    pset(cx - 11, hy + 1, cLine);
    commit();
    chibiEyes(cx + 2, hy + 2, blink, U, u, K, 0, 3);
    // Faint glowing pale cyan lines on cheeks (pulse clearly)!
    const glowHi = glow > 0.65 ? W : (glow > 0.35 ? L : u);
    gset(cx - 8, hy + 5, glowHi); gset(cx - 7, hy + 5, u); gset(cx - 6, hy + 5, glowHi);
    gset(cx + 6, hy + 5, glowHi); gset(cx + 7, hy + 5, u);
    // Silver-white sleek short hair (subtle breeze shimmer)
    ell(cx - 1, hy - 6.6, 12.2, 6.2, (nx, ny) => ny < -0.3 ? W : (ny < 0.1 ? S : s));
    poly([[cx - 13, hy - 4], [cx - 11, hy + 4], [cx - 7, hy - 4]], S);
    poly([[cx - 6, hy - 6], [cx - 3, hy - 1], [cx + 1, hy - 6]], W);
    poly([[cx + 2, hy - 6], [cx + 6, hy - 1], [cx + 10, hy - 5]], s);
    commit();
  
    return flush();
  };
})();
return android_16bit;
},
function(){
const highschooler_16bit = (() => {
  // 高校生　12fps・48コマ
  const _S = 72;
  const _N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = img.data;
  const _PAL = [[0,0,0],[37,23,40],[255,254,253],[30,44,82],[51,76,140],[80,114,196],[149,159,173],[100,109,122],[201,32,52],[255,92,108],[238,243,250],[92,51,30],[33,28,38],[69,59,82],[255,218,179],[230,165,126],[255,138,128]];
  const K=1,W=2,N=3,n=4,u=5,S=6,s=7,R=8,r=9,A=10,J=11,H=12,h=13,F=14,f=15,P=16;
  const grid = new Uint8Array(_S * _S);
  const _L = new Uint8Array(_S * _S);
  const _T = new Uint8Array(_S * _S);

  function clr() { _L.fill(0); }
  function pset(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= _S || iy >= _S) return;
    _L[iy * _S + ix] = c;
  }
  function gset(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= _S || iy >= _S) return;
    grid[iy * _S + ix] = c;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.max(0, Math.round(x)), y0 = Math.max(0, Math.round(y));
    const x1 = Math.min(_S, Math.round(x + w)), y1 = Math.min(_S, Math.round(y + h));
    for (let j = y0; j < y1; j++) {
      const r = j * _S;
      for (let i = x0; i < x1; i++) _L[r + i] = c;
    }
  }
  function rbox(x, y, w, h, rad, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    const r = Math.min(rad, (x1 - x0) / 2, (y1 - y0) / 2);
    for (let j = y0; j <= y1; j++) {
      if (j < 0 || j >= _S) continue;
      for (let i = x0; i <= x1; i++) {
        if (i < 0 || i >= _S) continue;
        const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
        const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
        if (dx * dx + dy * dy <= r * r + 0.35) {
          const c = typeof fn === "function" ? fn((i - x0) / Math.max(1, x1 - x0), (j - y0) / Math.max(1, y1 - y0), i, j) : fn;
          if (c) _L[j * _S + i] = c;
        }
      }
    }
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(_S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(_S - 1, Math.ceil(cy + ry + 1));
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx;
        const nd = nx * nx + ny * ny;
        if (nd <= 1.0) {
          const c = typeof fn === "function" ? fn(nx, ny, nd, i, j) : fn;
          if (c) _L[j * _S + i] = c;
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, rad, fn) {
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const minX = Math.max(0, Math.floor(Math.min(x1, x2) - rad - 1));
    const maxX = Math.min(_S - 1, Math.ceil(Math.max(x1, x2) + rad + 1));
    const minY = Math.max(0, Math.floor(Math.min(y1, y2) - rad - 1));
    const maxY = Math.min(_S - 1, Math.ceil(Math.max(y1, y2) + rad + 1));
    for (let j = minY; j <= maxY; j++) {
      for (let i = minX; i <= maxX; i++) {
        const pu = l2 > 0 ? Math.max(0, Math.min(1, ((i - x1) * bx + (j - y1) * by) / l2)) : 0;
        const px = x1 + bx * pu, py = y1 + by * pu;
        const dx = i - px, dy = j - py, pd = Math.hypot(dx, dy);
        if (pd <= rad) {
          const c = typeof fn === "function" ? fn(pu, pd / Math.max(0.5, rad), dx, dy, i, j) : fn;
          if (c) _L[j * _S + i] = c;
        }
      }
    }
  }
  function poly(pts, fn) {
    let minX = _S, maxX = 0, minY = _S, maxY = 0;
    for (let k = 0; k < pts.length; k++) {
      const p = pts[k];
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    const x0 = Math.max(0, Math.floor(minX)), x1 = Math.min(_S - 1, Math.ceil(maxX));
    const y0 = Math.max(0, Math.floor(minY)), y1 = Math.min(_S - 1, Math.ceil(maxY));
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        let inside = false;
        for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
          const xa = pts[a][0], ya = pts[a][1], xb = pts[b][0], yb = pts[b][1];
          if ((ya > j) !== (yb > j) && i < (xb - xa) * (j - ya) / (yb - ya) + xa) inside = !inside;
        }
        if (inside) {
          const c = typeof fn === "function" ? fn((i - minX) / w, (j - minY) / h, i, j) : fn;
          if (c) _L[j * _S + i] = c;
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
  function stamp(x, y, rows, map, target) {
    const buf = target || _L;
    const ox = Math.round(x), oy = Math.round(y);
    for (let j = 0; j < rows.length; j++) {
      const py = oy + j;
      if (py < 0 || py >= _S) continue;
      const s = rows[j];
      for (let i = 0; i < s.length; i++) {
        const ch = s[i];
        if (ch === ".") continue;
        const c = map[ch];
        if (!c) continue;
        const px = ox + i;
        if (px < 0 || px >= _S) continue;
        buf[py * _S + px] = c;
      }
    }
  }
  function commit(outC = K) {
    if (outC) {
      _T.set(_L);
      for (let j = 1; j < _S - 1; j++) {
        const r = j * _S;
        for (let i = 1; i < _S - 1; i++) {
          const idx = r + i;
          if (_L[idx]) continue;
          if (_L[idx - 1] || _L[idx + 1] || _L[idx - _S] || _L[idx + _S]) _T[idx] = outC;
        }
      }
      for (let i = 0; i < _S * _S; i++) if (_T[i]) grid[i] = _T[i];
    } else {
      for (let i = 0; i < _S * _S; i++) if (_L[i]) grid[i] = _L[i];
    }
    _L.fill(0);
  }
  function commitRaw() {
    for (let i = 0; i < _S * _S; i++) if (_L[i]) grid[i] = _L[i];
    _L.fill(0);
  }
  function commitWave(fn, outC = K) {
    _T.fill(0);
    for (let j = 0; j < _S; j++) {
      for (let i = 0; i < _S; i++) {
        const c = _L[j * _S + i];
        if (!c) continue;
        const off = fn(i, j);
        const nx = i + Math.round(off[0]), ny = j + Math.round(off[1]);
        if (nx >= 0 && ny >= 0 && nx < _S && ny < _S) _T[ny * _S + nx] = c;
      }
    }
    _L.set(_T);
    commit(outC);
  }
  function chibiEyes(cx, cy, blink, iris, irisHi, pupil = K, blush = 0, mouth = 0, angry = 0, happy = 0) {
    const ix = Math.round(cx), iy = Math.round(cy);
    if (blush) {
      for (const [bx, by] of [[ix - 9, iy + 5], [ix - 8, iy + 5], [ix - 7, iy + 5], [ix + 6, iy + 5], [ix + 7, iy + 5]]) {
        gset(bx, by, blush);
      }
    }
    if (blink) {
      for (const ex of [ix - 6, ix - 5, ix - 4, ix - 3, ix + 3, ix + 4, ix + 5]) gset(ex, iy + 2, K);
      gset(ix - 7, iy + 1, K); gset(ix + 6, iy + 1, K);
    } else if (happy) {
      gset(ix - 7, iy + 2, K); gset(ix - 6, iy + 1, K); gset(ix - 5, iy, K); gset(ix - 4, iy + 1, K); gset(ix - 3, iy + 2, K);
      gset(ix + 2, iy + 2, K); gset(ix + 3, iy + 1, K); gset(ix + 4, iy, K); gset(ix + 5, iy + 1, K); gset(ix + 6, iy + 2, K);
    } else {
      for (let dy = 0; dy <= 5; dy++) {
        for (let dx = 0; dx <= 3; dx++) {
          let c = pupil;
          if (dy === 4 || dy === 5) c = iris;
          if (dy === 5 && (dx === 1 || dx === 2)) c = irisHi;
          if (dy === 1 && (dx === 1 || dx === 2)) c = W;
          if (dy === 2 && dx === 1) c = W;
          gset(ix - 6 + dx, iy - 1 + dy, c);
        }
      }
      gset(ix - 7, iy - 1, K);
      for (let dy = 0; dy <= 5; dy++) {
        for (let dx = 0; dx <= 2; dx++) {
          let c = pupil;
          if (dy === 4 || dy === 5) c = iris;
          if (dy === 5 && dx === 1) c = irisHi;
          if (dy === 1 && dx === 1) c = W;
          if (dy === 2 && dx === 1) c = W;
          gset(ix + 3 + dx, iy - 1 + dy, c);
        }
      }
      gset(ix + 6, iy - 1, K);
      if (angry) {
        gset(ix - 7, iy - 3, K); gset(ix - 6, iy - 3, K); gset(ix - 5, iy - 2, K); gset(ix - 4, iy - 2, K); gset(ix - 3, iy - 1, K);
        gset(ix + 2, iy - 1, K); gset(ix + 3, iy - 2, K); gset(ix + 4, iy - 2, K); gset(ix + 5, iy - 3, K);
      }
    }
    if (mouth === 1) {
      gset(ix - 1, iy + 6, K); gset(ix, iy + 6, K); gset(ix + 1, iy + 5, K);
    } else if (mouth === 2) {
      gset(ix - 1, iy + 5, K); gset(ix, iy + 5, K); gset(ix + 1, iy + 5, K);
      gset(ix - 1, iy + 6, blush || K); gset(ix, iy + 6, blush || K); gset(ix + 1, iy + 6, K);
      gset(ix, iy + 7, K);
    } else if (mouth === 3) {
      gset(ix - 1, iy + 6, K); gset(ix, iy + 6, K); gset(ix + 1, iy + 6, K);
    }
  }
  function sparkle(cx, cy, r, c1, c2) {
    const ix = Math.round(cx), iy = Math.round(cy);
    for (let d0 = -r; d0 <= r; d0++) {
      gset(ix + d0, iy, Math.abs(d0) <= 1 ? c1 : c2);
      gset(ix, iy + d0, Math.abs(d0) <= 1 ? c1 : c2);
    }
    if (r >= 2) {
      gset(ix - 1, iy - 1, c2); gset(ix + 1, iy - 1, c2);
      gset(ix - 1, iy + 1, c2); gset(ix + 1, iy + 1, c2);
    }
  }
  function flush() {
    for (let i = 0; i < _S * _S; i++) {
      const c = grid[i];
      const o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const rgb = _PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const t = ((frame % _N) + _N) % _N;
    const ph = t * Math.PI * 2 / _N;
    grid.fill(0);
    _L.fill(0);

    const stretch = Math.max(0, Math.sin(ph)); // light stretch upward & return!
    const up = Math.round(stretch * 2.2);
    const blink = t >= 20 && t <= 22;
    const cx = 36, hy = 25 - up;

    // 1. Grey school trousers & brown loafers (grounded y=62!)
    rbox(cx + 1, 50, 8, 9, 2, s);
    rbox(cx + 1, 58, 10, 4, 1, J);
    commit();
    rbox(cx - 9, 50, 8, 9, 2, S);
    rbox(cx - 10, 58, 11, 4, 1, J);
    commit();

    // 2. Navy school bag peeking on back hip!
    rbox(cx - 19, 44 - Math.round(up * 0.5), 11, 10, 2, (vx, vy) => vy < 0.35 ? u : N);
    rect(cx - 18, 48 - Math.round(up * 0.5), 9, 1, n);
    commit();

    // 3. Navy blazer + white shirt + swaying red necktie!
    rbox(cx - 10, 35 - up, 20, 16, 3, (vx, vy) => vx > 0.7 ? N : (vx < 0.3 ? u : n));
    // White shirt V-opening
    poly([[cx - 3, 35 - up], [cx + 5, 35 - up], [cx + 1, 44 - up]], A);
    // School strap across chest
    line(cx + 7, 36 - up, cx - 9, 49 - Math.round(up * 0.5), N);
    commit();
    // Swaying red tie!
    const tieSw = Math.round(Math.sin(ph) * 1.1);
    pset(cx + 1, 36 - up, R); pset(cx + 1, 37 - up, r);
    line(cx + 1, 38 - up, cx + 1 + tieSw, 44 - up, R);
    pset(cx + 1 + tieSw, 44 - up, r);
    commitRaw();

    // 4. Arms lifting slightly during gentle stretch!
    cap(cx + 9, 38 - up, cx + 14, 46 - Math.round(up * 1.6), 2.7, N);
    ell(cx + 15, 47 - Math.round(up * 1.6), 2.5, 2.3, F);
    commit();
    cap(cx - 9, 38 - up, cx - 14, 46 - Math.round(up * 1.6), 2.8, n);
    ell(cx - 14, 47 - Math.round(up * 1.6), 2.6, 2.4, F);
    commit();

    // 5. Youthful chibi head + short neat black hair!
    ell(cx, hy, 11.2, 9.6, (nx, ny) => ny < -0.35 ? F : (nx > 0.65 || ny > 0.65 ? f : F));
    ell(cx - 11, hy + 1, 2.2, 2.6, F);
    commit();
    chibiEyes(cx + 2, hy + 2, blink, H, h, K, P, 1);
    ell(cx - 1, hy - 6.6, 12.2, 6.0, (nx, ny) => ny < -0.3 ? h : H);
    poly([[cx - 12, hy - 4], [cx - 10, hy + 2], [cx - 7, hy - 4]], h);
    poly([[cx - 6, hy - 6], [cx - 3, hy - 2], [cx + 1, hy - 6]], h);
    poly([[cx + 2, hy - 6], [cx + 6, hy - 2], [cx + 10, hy - 5]], H);
    for (let i = -5; i <= 2; i++) pset(cx + i, hy - 8, S);
    commit();
  
    return flush();
  };
})();
return highschooler_16bit;
},
function(){
const professor_16bit = (() => {
  // 大学教授　12fps・48コマ
  const _S = 72;
  const _N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = img.data;
  const _PAL = [[0,0,0],[37,23,40],[255,254,253],[238,243,250],[184,200,223],[124,143,174],[94,60,36],[140,94,58],[184,131,86],[31,94,59],[53,148,87],[235,217,181],[255,211,84],[247,204,166],[207,149,107],[255,138,128]];
  const K=1,W=2,A=3,B=4,C=5,J=6,j=7,L=8,G=9,g=10,S=11,Y=12,F=13,f=14,P=15;
  const grid = new Uint8Array(_S * _S);
  const _L = new Uint8Array(_S * _S);
  const _T = new Uint8Array(_S * _S);

  function clr() { _L.fill(0); }
  function pset(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= _S || iy >= _S) return;
    _L[iy * _S + ix] = c;
  }
  function gset(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= _S || iy >= _S) return;
    grid[iy * _S + ix] = c;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.max(0, Math.round(x)), y0 = Math.max(0, Math.round(y));
    const x1 = Math.min(_S, Math.round(x + w)), y1 = Math.min(_S, Math.round(y + h));
    for (let j = y0; j < y1; j++) {
      const r = j * _S;
      for (let i = x0; i < x1; i++) _L[r + i] = c;
    }
  }
  function rbox(x, y, w, h, rad, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    const r = Math.min(rad, (x1 - x0) / 2, (y1 - y0) / 2);
    for (let j = y0; j <= y1; j++) {
      if (j < 0 || j >= _S) continue;
      for (let i = x0; i <= x1; i++) {
        if (i < 0 || i >= _S) continue;
        const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
        const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
        if (dx * dx + dy * dy <= r * r + 0.35) {
          const c = typeof fn === "function" ? fn((i - x0) / Math.max(1, x1 - x0), (j - y0) / Math.max(1, y1 - y0), i, j) : fn;
          if (c) _L[j * _S + i] = c;
        }
      }
    }
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(_S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(_S - 1, Math.ceil(cy + ry + 1));
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx;
        const nd = nx * nx + ny * ny;
        if (nd <= 1.0) {
          const c = typeof fn === "function" ? fn(nx, ny, nd, i, j) : fn;
          if (c) _L[j * _S + i] = c;
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, rad, fn) {
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const minX = Math.max(0, Math.floor(Math.min(x1, x2) - rad - 1));
    const maxX = Math.min(_S - 1, Math.ceil(Math.max(x1, x2) + rad + 1));
    const minY = Math.max(0, Math.floor(Math.min(y1, y2) - rad - 1));
    const maxY = Math.min(_S - 1, Math.ceil(Math.max(y1, y2) + rad + 1));
    for (let j = minY; j <= maxY; j++) {
      for (let i = minX; i <= maxX; i++) {
        const pu = l2 > 0 ? Math.max(0, Math.min(1, ((i - x1) * bx + (j - y1) * by) / l2)) : 0;
        const px = x1 + bx * pu, py = y1 + by * pu;
        const dx = i - px, dy = j - py, pd = Math.hypot(dx, dy);
        if (pd <= rad) {
          const c = typeof fn === "function" ? fn(pu, pd / Math.max(0.5, rad), dx, dy, i, j) : fn;
          if (c) _L[j * _S + i] = c;
        }
      }
    }
  }
  function poly(pts, fn) {
    let minX = _S, maxX = 0, minY = _S, maxY = 0;
    for (let k = 0; k < pts.length; k++) {
      const p = pts[k];
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    const x0 = Math.max(0, Math.floor(minX)), x1 = Math.min(_S - 1, Math.ceil(maxX));
    const y0 = Math.max(0, Math.floor(minY)), y1 = Math.min(_S - 1, Math.ceil(maxY));
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        let inside = false;
        for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
          const xa = pts[a][0], ya = pts[a][1], xb = pts[b][0], yb = pts[b][1];
          if ((ya > j) !== (yb > j) && i < (xb - xa) * (j - ya) / (yb - ya) + xa) inside = !inside;
        }
        if (inside) {
          const c = typeof fn === "function" ? fn((i - minX) / w, (j - minY) / h, i, j) : fn;
          if (c) _L[j * _S + i] = c;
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
  function stamp(x, y, rows, map, target) {
    const buf = target || _L;
    const ox = Math.round(x), oy = Math.round(y);
    for (let j = 0; j < rows.length; j++) {
      const py = oy + j;
      if (py < 0 || py >= _S) continue;
      const s = rows[j];
      for (let i = 0; i < s.length; i++) {
        const ch = s[i];
        if (ch === ".") continue;
        const c = map[ch];
        if (!c) continue;
        const px = ox + i;
        if (px < 0 || px >= _S) continue;
        buf[py * _S + px] = c;
      }
    }
  }
  function commit(outC = K) {
    if (outC) {
      _T.set(_L);
      for (let j = 1; j < _S - 1; j++) {
        const r = j * _S;
        for (let i = 1; i < _S - 1; i++) {
          const idx = r + i;
          if (_L[idx]) continue;
          if (_L[idx - 1] || _L[idx + 1] || _L[idx - _S] || _L[idx + _S]) _T[idx] = outC;
        }
      }
      for (let i = 0; i < _S * _S; i++) if (_T[i]) grid[i] = _T[i];
    } else {
      for (let i = 0; i < _S * _S; i++) if (_L[i]) grid[i] = _L[i];
    }
    _L.fill(0);
  }
  function commitRaw() {
    for (let i = 0; i < _S * _S; i++) if (_L[i]) grid[i] = _L[i];
    _L.fill(0);
  }
  function commitWave(fn, outC = K) {
    _T.fill(0);
    for (let j = 0; j < _S; j++) {
      for (let i = 0; i < _S; i++) {
        const c = _L[j * _S + i];
        if (!c) continue;
        const off = fn(i, j);
        const nx = i + Math.round(off[0]), ny = j + Math.round(off[1]);
        if (nx >= 0 && ny >= 0 && nx < _S && ny < _S) _T[ny * _S + nx] = c;
      }
    }
    _L.set(_T);
    commit(outC);
  }
  function chibiEyes(cx, cy, blink, iris, irisHi, pupil = K, blush = 0, mouth = 0, angry = 0, happy = 0) {
    const ix = Math.round(cx), iy = Math.round(cy);
    if (blush) {
      for (const [bx, by] of [[ix - 9, iy + 5], [ix - 8, iy + 5], [ix - 7, iy + 5], [ix + 6, iy + 5], [ix + 7, iy + 5]]) {
        gset(bx, by, blush);
      }
    }
    if (blink) {
      for (const ex of [ix - 6, ix - 5, ix - 4, ix - 3, ix + 3, ix + 4, ix + 5]) gset(ex, iy + 2, K);
      gset(ix - 7, iy + 1, K); gset(ix + 6, iy + 1, K);
    } else if (happy) {
      gset(ix - 7, iy + 2, K); gset(ix - 6, iy + 1, K); gset(ix - 5, iy, K); gset(ix - 4, iy + 1, K); gset(ix - 3, iy + 2, K);
      gset(ix + 2, iy + 2, K); gset(ix + 3, iy + 1, K); gset(ix + 4, iy, K); gset(ix + 5, iy + 1, K); gset(ix + 6, iy + 2, K);
    } else {
      for (let dy = 0; dy <= 5; dy++) {
        for (let dx = 0; dx <= 3; dx++) {
          let c = pupil;
          if (dy === 4 || dy === 5) c = iris;
          if (dy === 5 && (dx === 1 || dx === 2)) c = irisHi;
          if (dy === 1 && (dx === 1 || dx === 2)) c = W;
          if (dy === 2 && dx === 1) c = W;
          gset(ix - 6 + dx, iy - 1 + dy, c);
        }
      }
      gset(ix - 7, iy - 1, K);
      for (let dy = 0; dy <= 5; dy++) {
        for (let dx = 0; dx <= 2; dx++) {
          let c = pupil;
          if (dy === 4 || dy === 5) c = iris;
          if (dy === 5 && dx === 1) c = irisHi;
          if (dy === 1 && dx === 1) c = W;
          if (dy === 2 && dx === 1) c = W;
          gset(ix + 3 + dx, iy - 1 + dy, c);
        }
      }
      gset(ix + 6, iy - 1, K);
      if (angry) {
        gset(ix - 7, iy - 3, K); gset(ix - 6, iy - 3, K); gset(ix - 5, iy - 2, K); gset(ix - 4, iy - 2, K); gset(ix - 3, iy - 1, K);
        gset(ix + 2, iy - 1, K); gset(ix + 3, iy - 2, K); gset(ix + 4, iy - 2, K); gset(ix + 5, iy - 3, K);
      }
    }
    if (mouth === 1) {
      gset(ix - 1, iy + 6, K); gset(ix, iy + 6, K); gset(ix + 1, iy + 5, K);
    } else if (mouth === 2) {
      gset(ix - 1, iy + 5, K); gset(ix, iy + 5, K); gset(ix + 1, iy + 5, K);
      gset(ix - 1, iy + 6, blush || K); gset(ix, iy + 6, blush || K); gset(ix + 1, iy + 6, K);
      gset(ix, iy + 7, K);
    } else if (mouth === 3) {
      gset(ix - 1, iy + 6, K); gset(ix, iy + 6, K); gset(ix + 1, iy + 6, K);
    }
  }
  function sparkle(cx, cy, r, c1, c2) {
    const ix = Math.round(cx), iy = Math.round(cy);
    for (let d0 = -r; d0 <= r; d0++) {
      gset(ix + d0, iy, Math.abs(d0) <= 1 ? c1 : c2);
      gset(ix, iy + d0, Math.abs(d0) <= 1 ? c1 : c2);
    }
    if (r >= 2) {
      gset(ix - 1, iy - 1, c2); gset(ix + 1, iy - 1, c2);
      gset(ix - 1, iy + 1, c2); gset(ix + 1, iy + 1, c2);
    }
  }
  function flush() {
    for (let i = 0; i < _S * _S; i++) {
      const c = grid[i];
      const o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const rgb = _PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const t = ((frame % _N) + _N) % _N;
    const ph = t * Math.PI * 2 / _N;
    grid.fill(0);
    _L.fill(0);

    const adjust = Math.max(0, Math.sin(ph)); // finger gently pushes round glasses up!
    const handLift = Math.round(adjust * 12);
    const blink = t >= 28 && t <= 31;
    const cx = 36, hy = 25;

    // 1. Dark trousers & brown shoes (grounded y=62)
    rbox(cx + 1, 50, 8, 9, 2, J);
    rbox(cx + 1, 58, 10, 4, 1, K);
    commit();
    rbox(cx - 9, 50, 8, 9, 2, j);
    rbox(cx - 10, 58, 11, 4, 1, J);
    commit();

    // 2. Brown tweed jacket over white shirt & bowtie!
    rbox(cx - 10, 35, 20, 16, 3, (vx, vy) => {
      if (vx > 0.7) return J;
      return (Math.round(vx * 8) + Math.round(vy * 8)) % 2 === 0 ? j : L; // subtle tweed texture!
    });
    // White shirt V & red/brown tie
    poly([[cx - 3, 35], [cx + 4, 35], [cx + 1, 42]], A);
    pset(cx, 36, G); pset(cx + 1, 36, G); pset(cx + 2, 36, G);
    // Jacket lapels
    line(cx - 5, 36, cx - 1, 42, J);
    line(cx + 5, 36, cx + 2, 42, J);
    commit();

    // 3. Thick green hardcover book tucked under left arm!
    rbox(cx - 17, 40, 10, 12, 1, (vx, vy) => vx < 0.28 ? g : G);
    rect(cx - 16, 49, 8, 2, S);
    rect(cx - 14, 42, 4, 2, Y);
    commit();
    cap(cx - 9, 39, cx - 12, 45, 2.7, j);
    ell(cx - 12, 46, 2.5, 2.3, F);
    commit();

    // 4. Wise elderly chibi head + white hair + round glasses!
    ell(cx, hy, 11.2, 9.6, (nx, ny) => ny < -0.35 ? F : (nx > 0.65 || ny > 0.65 ? f : F));
    ell(cx - 11, hy + 1, 2.2, 2.6, F);
    commit();
    chibiEyes(cx + 2, hy + 2, blink, C, B, K, P, 1);
    // Round dark glasses shifting 1px upward when pushed!
    const gy = hy + 2 - Math.round(adjust * 1.3);
    for (const gx of [cx - 3, cx + 6]) {
      for (const [dx, dy] of [[-2, -3], [-1, -3], [0, -3], [1, -3], [-3, -2], [2, -2], [-3, -1], [2, -1], [-3, 0], [2, 0], [-3, 1], [2, 1], [-3, 2], [2, 2], [-2, 3], [-1, 3], [0, 3], [1, 3]]) {
        gset(gx + dx, gy + dy, K);
      }
      gset(gx - 2, gy - 2, W); gset(gx - 1, gy - 2, B);
    }
    gset(cx, gy - 1, K); gset(cx + 1, gy - 1, K); gset(cx + 2, gy - 1, K);
    // Fluffy white scholar hair
    ell(cx - 1, hy - 6.6, 12.2, 6.2, (nx, ny) => ny < -0.3 ? W : (ny < 0.1 ? A : B));
    poly([[cx - 13, hy - 4], [cx - 11, hy + 3], [cx - 7, hy - 4]], A);
    // Neat little white mustache!
    for (let dx = -2; dx <= 5; dx++) gset(cx + dx, hy + 6, dx === -2 || dx === 5 ? B : W);
    commit();

    // 5. Far arm lifting slightly to push round glasses!
    cap(cx + 9, 38, cx + 12, 41 - handLift, 2.6, J);
    ell(cx + 11, 40 - handLift, 2.6, 2.4, F);
    commit();
  
    return flush();
  };
})();
return professor_16bit;
},
function(){
const pilot_16bit = (() => {
  // パイロット　12fps・48コマ
  const _S = 72;
  const _N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = img.data;
  const _PAL = [[0,0,0],[31,24,41],[255,254,253],[26,39,74],[43,65,122],[75,107,184],[238,243,250],[217,152,30],[255,211,84],[28,31,43],[68,75,102],[66,44,31],[255,218,179],[230,165,126],[255,138,128]];
  const K=1,W=2,N=3,n=4,u=5,A=6,G=7,Y=8,M=9,m=10,H=11,F=12,f=13,P=14;
  const grid = new Uint8Array(_S * _S);
  const _L = new Uint8Array(_S * _S);
  const _T = new Uint8Array(_S * _S);

  function clr() { _L.fill(0); }
  function pset(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= _S || iy >= _S) return;
    _L[iy * _S + ix] = c;
  }
  function gset(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= _S || iy >= _S) return;
    grid[iy * _S + ix] = c;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.max(0, Math.round(x)), y0 = Math.max(0, Math.round(y));
    const x1 = Math.min(_S, Math.round(x + w)), y1 = Math.min(_S, Math.round(y + h));
    for (let j = y0; j < y1; j++) {
      const r = j * _S;
      for (let i = x0; i < x1; i++) _L[r + i] = c;
    }
  }
  function rbox(x, y, w, h, rad, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    const r = Math.min(rad, (x1 - x0) / 2, (y1 - y0) / 2);
    for (let j = y0; j <= y1; j++) {
      if (j < 0 || j >= _S) continue;
      for (let i = x0; i <= x1; i++) {
        if (i < 0 || i >= _S) continue;
        const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
        const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
        if (dx * dx + dy * dy <= r * r + 0.35) {
          const c = typeof fn === "function" ? fn((i - x0) / Math.max(1, x1 - x0), (j - y0) / Math.max(1, y1 - y0), i, j) : fn;
          if (c) _L[j * _S + i] = c;
        }
      }
    }
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(_S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(_S - 1, Math.ceil(cy + ry + 1));
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx;
        const nd = nx * nx + ny * ny;
        if (nd <= 1.0) {
          const c = typeof fn === "function" ? fn(nx, ny, nd, i, j) : fn;
          if (c) _L[j * _S + i] = c;
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, rad, fn) {
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const minX = Math.max(0, Math.floor(Math.min(x1, x2) - rad - 1));
    const maxX = Math.min(_S - 1, Math.ceil(Math.max(x1, x2) + rad + 1));
    const minY = Math.max(0, Math.floor(Math.min(y1, y2) - rad - 1));
    const maxY = Math.min(_S - 1, Math.ceil(Math.max(y1, y2) + rad + 1));
    for (let j = minY; j <= maxY; j++) {
      for (let i = minX; i <= maxX; i++) {
        const pu = l2 > 0 ? Math.max(0, Math.min(1, ((i - x1) * bx + (j - y1) * by) / l2)) : 0;
        const px = x1 + bx * pu, py = y1 + by * pu;
        const dx = i - px, dy = j - py, pd = Math.hypot(dx, dy);
        if (pd <= rad) {
          const c = typeof fn === "function" ? fn(pu, pd / Math.max(0.5, rad), dx, dy, i, j) : fn;
          if (c) _L[j * _S + i] = c;
        }
      }
    }
  }
  function poly(pts, fn) {
    let minX = _S, maxX = 0, minY = _S, maxY = 0;
    for (let k = 0; k < pts.length; k++) {
      const p = pts[k];
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    const x0 = Math.max(0, Math.floor(minX)), x1 = Math.min(_S - 1, Math.ceil(maxX));
    const y0 = Math.max(0, Math.floor(minY)), y1 = Math.min(_S - 1, Math.ceil(maxY));
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        let inside = false;
        for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
          const xa = pts[a][0], ya = pts[a][1], xb = pts[b][0], yb = pts[b][1];
          if ((ya > j) !== (yb > j) && i < (xb - xa) * (j - ya) / (yb - ya) + xa) inside = !inside;
        }
        if (inside) {
          const c = typeof fn === "function" ? fn((i - minX) / w, (j - minY) / h, i, j) : fn;
          if (c) _L[j * _S + i] = c;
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
  function stamp(x, y, rows, map, target) {
    const buf = target || _L;
    const ox = Math.round(x), oy = Math.round(y);
    for (let j = 0; j < rows.length; j++) {
      const py = oy + j;
      if (py < 0 || py >= _S) continue;
      const s = rows[j];
      for (let i = 0; i < s.length; i++) {
        const ch = s[i];
        if (ch === ".") continue;
        const c = map[ch];
        if (!c) continue;
        const px = ox + i;
        if (px < 0 || px >= _S) continue;
        buf[py * _S + px] = c;
      }
    }
  }
  function commit(outC = K) {
    if (outC) {
      _T.set(_L);
      for (let j = 1; j < _S - 1; j++) {
        const r = j * _S;
        for (let i = 1; i < _S - 1; i++) {
          const idx = r + i;
          if (_L[idx]) continue;
          if (_L[idx - 1] || _L[idx + 1] || _L[idx - _S] || _L[idx + _S]) _T[idx] = outC;
        }
      }
      for (let i = 0; i < _S * _S; i++) if (_T[i]) grid[i] = _T[i];
    } else {
      for (let i = 0; i < _S * _S; i++) if (_L[i]) grid[i] = _L[i];
    }
    _L.fill(0);
  }
  function commitRaw() {
    for (let i = 0; i < _S * _S; i++) if (_L[i]) grid[i] = _L[i];
    _L.fill(0);
  }
  function commitWave(fn, outC = K) {
    _T.fill(0);
    for (let j = 0; j < _S; j++) {
      for (let i = 0; i < _S; i++) {
        const c = _L[j * _S + i];
        if (!c) continue;
        const off = fn(i, j);
        const nx = i + Math.round(off[0]), ny = j + Math.round(off[1]);
        if (nx >= 0 && ny >= 0 && nx < _S && ny < _S) _T[ny * _S + nx] = c;
      }
    }
    _L.set(_T);
    commit(outC);
  }
  function chibiEyes(cx, cy, blink, iris, irisHi, pupil = K, blush = 0, mouth = 0, angry = 0, happy = 0) {
    const ix = Math.round(cx), iy = Math.round(cy);
    if (blush) {
      for (const [bx, by] of [[ix - 9, iy + 5], [ix - 8, iy + 5], [ix - 7, iy + 5], [ix + 6, iy + 5], [ix + 7, iy + 5]]) {
        gset(bx, by, blush);
      }
    }
    if (blink) {
      for (const ex of [ix - 6, ix - 5, ix - 4, ix - 3, ix + 3, ix + 4, ix + 5]) gset(ex, iy + 2, K);
      gset(ix - 7, iy + 1, K); gset(ix + 6, iy + 1, K);
    } else if (happy) {
      gset(ix - 7, iy + 2, K); gset(ix - 6, iy + 1, K); gset(ix - 5, iy, K); gset(ix - 4, iy + 1, K); gset(ix - 3, iy + 2, K);
      gset(ix + 2, iy + 2, K); gset(ix + 3, iy + 1, K); gset(ix + 4, iy, K); gset(ix + 5, iy + 1, K); gset(ix + 6, iy + 2, K);
    } else {
      for (let dy = 0; dy <= 5; dy++) {
        for (let dx = 0; dx <= 3; dx++) {
          let c = pupil;
          if (dy === 4 || dy === 5) c = iris;
          if (dy === 5 && (dx === 1 || dx === 2)) c = irisHi;
          if (dy === 1 && (dx === 1 || dx === 2)) c = W;
          if (dy === 2 && dx === 1) c = W;
          gset(ix - 6 + dx, iy - 1 + dy, c);
        }
      }
      gset(ix - 7, iy - 1, K);
      for (let dy = 0; dy <= 5; dy++) {
        for (let dx = 0; dx <= 2; dx++) {
          let c = pupil;
          if (dy === 4 || dy === 5) c = iris;
          if (dy === 5 && dx === 1) c = irisHi;
          if (dy === 1 && dx === 1) c = W;
          if (dy === 2 && dx === 1) c = W;
          gset(ix + 3 + dx, iy - 1 + dy, c);
        }
      }
      gset(ix + 6, iy - 1, K);
      if (angry) {
        gset(ix - 7, iy - 3, K); gset(ix - 6, iy - 3, K); gset(ix - 5, iy - 2, K); gset(ix - 4, iy - 2, K); gset(ix - 3, iy - 1, K);
        gset(ix + 2, iy - 1, K); gset(ix + 3, iy - 2, K); gset(ix + 4, iy - 2, K); gset(ix + 5, iy - 3, K);
      }
    }
    if (mouth === 1) {
      gset(ix - 1, iy + 6, K); gset(ix, iy + 6, K); gset(ix + 1, iy + 5, K);
    } else if (mouth === 2) {
      gset(ix - 1, iy + 5, K); gset(ix, iy + 5, K); gset(ix + 1, iy + 5, K);
      gset(ix - 1, iy + 6, blush || K); gset(ix, iy + 6, blush || K); gset(ix + 1, iy + 6, K);
      gset(ix, iy + 7, K);
    } else if (mouth === 3) {
      gset(ix - 1, iy + 6, K); gset(ix, iy + 6, K); gset(ix + 1, iy + 6, K);
    }
  }
  function sparkle(cx, cy, r, c1, c2) {
    const ix = Math.round(cx), iy = Math.round(cy);
    for (let d0 = -r; d0 <= r; d0++) {
      gset(ix + d0, iy, Math.abs(d0) <= 1 ? c1 : c2);
      gset(ix, iy + d0, Math.abs(d0) <= 1 ? c1 : c2);
    }
    if (r >= 2) {
      gset(ix - 1, iy - 1, c2); gset(ix + 1, iy - 1, c2);
      gset(ix - 1, iy + 1, c2); gset(ix + 1, iy + 1, c2);
    }
  }
  function flush() {
    for (let i = 0; i < _S * _S; i++) {
      const c = grid[i];
      const o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const rgb = _PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const t = ((frame % _N) + _N) % _N;
    const ph = t * Math.PI * 2 / _N;
    grid.fill(0);
    _L.fill(0);

    const wave = Math.sin(ph) * 3.0;
    const sheen = (t % 24) / 24; // sweeping white reflection across sunglasses!
    const cx = 36, hy = 26;

    // 1. Navy trousers & polished black shoes (y=62)
    rbox(cx + 1, 50, 8, 9, 2, N);
    rbox(cx + 1, 58, 10, 4, 1, M);
    commit();
    rbox(cx - 9, 50, 8, 9, 2, n);
    rbox(cx - 10, 58, 11, 4, 1, K);
    commit();

    // 2. Navy pilot jacket with gold cuff stripes & shoulder epaulets!
    rbox(cx - 10, 35, 20, 16, 3, (vx, vy) => vx > 0.7 ? N : (vx < 0.3 ? u : n));
    poly([[cx - 3, 35], [cx + 4, 35], [cx + 1, 42]], A);
    line(cx + 1, 36, cx + 1, 44, N);
    // Gold wing badge & shoulder bars
    rect(cx - 8, 39, 5, 2, Y);
    rbox(cx - 11, 35, 6, 3, 1, Y);
    rbox(cx + 6, 35, 6, 3, 1, G);
    // Double gold cuff stripes on jacket hem
    line(cx - 9, 49, cx + 9, 49, Y);
    commit();

    // 3. Far raised waving/saluting arm!
    cap(cx + 9, 38, cx + 18, 30 + Math.round(wave), 2.7, N);
    rect(cx + 13, 31 + Math.round(wave), 4, 2, Y);
    ell(cx + 19, 29 + Math.round(wave), 2.8, 2.5, F);
    commit();

    // 4. Near relaxed arm
    cap(cx - 9, 38, cx - 13, 47, 2.8, n);
    line(cx - 14, 45, cx - 11, 45, Y);
    ell(cx - 13, 48, 2.6, 2.4, F);
    commit();

    // 5. Cool chibi head + aviator black sunglasses + navy peaked cap with gold band!
    ell(cx, hy, 11.2, 9.6, (nx, ny) => ny < -0.35 ? F : (nx > 0.65 || ny > 0.65 ? f : F));
    ell(cx - 11, hy + 1, 2.2, 2.6, F);
    commit();
    // Rosy cheeks & confident smile
    gset(cx - 7, hy + 6, P); gset(cx - 6, hy + 6, P);
    gset(cx + 7, hy + 6, P);
    gset(cx + 1, hy + 7, K); gset(cx + 2, hy + 7, K); gset(cx + 3, hy + 6, K);
    // Cool black sunglasses!
    rbox(cx - 6, hy - 1, 8, 5, 1, M);
    rbox(cx + 3, hy - 1, 7, 5, 1, M);
    line(cx + 1, hy, cx + 3, hy, M);
    commit();
    // Sweeping white reflection across sunglasses!
    const rx = Math.round(sheen * 16) - 6;
    for (let dy = 0; dy <= 3; dy++) {
      const gx = cx + rx + dy;
      if ((gx >= cx - 5 && gx <= cx + 1) || (gx >= cx + 4 && gx <= cx + 9)) {
        gset(gx, hy + dy, W);
      }
    }
    // Peaked navy captain cap with gold braid!
    poly([[cx - 11, hy - 3], [cx - 9, hy + 2], [cx - 7, hy - 3]], H);
    ell(cx, hy - 8.5, 12.8, 5.8, (nx, ny) => ny < -0.3 ? u : (ny > 0.35 ? N : n));
    rect(cx - 11, hy - 6, 22, 2, Y);
    rbox(cx - 10, hy - 4, 22, 3, 1, M);
    pset(cx + 1, hy - 9, Y); pset(cx + 2, hy - 9, Y);
    commit();
  
    return flush();
  };
})();
return pilot_16bit;
},
function(){
const designer_16bit = (() => {
  // デザイナー　12fps・48コマ
  const _S = 72;
  const _N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = img.data;
  const _PAL = [[0,0,0],[37,23,40],[255,254,253],[153,27,46],[230,57,70],[255,128,136],[238,243,250],[184,200,223],[30,44,82],[51,76,140],[255,217,61],[70,201,108],[64,162,255],[74,48,34],[125,82,57],[255,224,196],[230,174,135],[255,138,128]];
  const K=1,W=2,R=3,E=4,r=5,A=6,B=7,N=8,n=9,Y=10,G=11,U=12,H=13,h=14,F=15,f=16,P=17;
  const grid = new Uint8Array(_S * _S);
  const _L = new Uint8Array(_S * _S);
  const _T = new Uint8Array(_S * _S);

  function clr() { _L.fill(0); }
  function pset(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= _S || iy >= _S) return;
    _L[iy * _S + ix] = c;
  }
  function gset(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= _S || iy >= _S) return;
    grid[iy * _S + ix] = c;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.max(0, Math.round(x)), y0 = Math.max(0, Math.round(y));
    const x1 = Math.min(_S, Math.round(x + w)), y1 = Math.min(_S, Math.round(y + h));
    for (let j = y0; j < y1; j++) {
      const r = j * _S;
      for (let i = x0; i < x1; i++) _L[r + i] = c;
    }
  }
  function rbox(x, y, w, h, rad, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    const r = Math.min(rad, (x1 - x0) / 2, (y1 - y0) / 2);
    for (let j = y0; j <= y1; j++) {
      if (j < 0 || j >= _S) continue;
      for (let i = x0; i <= x1; i++) {
        if (i < 0 || i >= _S) continue;
        const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
        const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
        if (dx * dx + dy * dy <= r * r + 0.35) {
          const c = typeof fn === "function" ? fn((i - x0) / Math.max(1, x1 - x0), (j - y0) / Math.max(1, y1 - y0), i, j) : fn;
          if (c) _L[j * _S + i] = c;
        }
      }
    }
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(_S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(_S - 1, Math.ceil(cy + ry + 1));
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx;
        const nd = nx * nx + ny * ny;
        if (nd <= 1.0) {
          const c = typeof fn === "function" ? fn(nx, ny, nd, i, j) : fn;
          if (c) _L[j * _S + i] = c;
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, rad, fn) {
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const minX = Math.max(0, Math.floor(Math.min(x1, x2) - rad - 1));
    const maxX = Math.min(_S - 1, Math.ceil(Math.max(x1, x2) + rad + 1));
    const minY = Math.max(0, Math.floor(Math.min(y1, y2) - rad - 1));
    const maxY = Math.min(_S - 1, Math.ceil(Math.max(y1, y2) + rad + 1));
    for (let j = minY; j <= maxY; j++) {
      for (let i = minX; i <= maxX; i++) {
        const pu = l2 > 0 ? Math.max(0, Math.min(1, ((i - x1) * bx + (j - y1) * by) / l2)) : 0;
        const px = x1 + bx * pu, py = y1 + by * pu;
        const dx = i - px, dy = j - py, pd = Math.hypot(dx, dy);
        if (pd <= rad) {
          const c = typeof fn === "function" ? fn(pu, pd / Math.max(0.5, rad), dx, dy, i, j) : fn;
          if (c) _L[j * _S + i] = c;
        }
      }
    }
  }
  function poly(pts, fn) {
    let minX = _S, maxX = 0, minY = _S, maxY = 0;
    for (let k = 0; k < pts.length; k++) {
      const p = pts[k];
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    const x0 = Math.max(0, Math.floor(minX)), x1 = Math.min(_S - 1, Math.ceil(maxX));
    const y0 = Math.max(0, Math.floor(minY)), y1 = Math.min(_S - 1, Math.ceil(maxY));
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        let inside = false;
        for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
          const xa = pts[a][0], ya = pts[a][1], xb = pts[b][0], yb = pts[b][1];
          if ((ya > j) !== (yb > j) && i < (xb - xa) * (j - ya) / (yb - ya) + xa) inside = !inside;
        }
        if (inside) {
          const c = typeof fn === "function" ? fn((i - minX) / w, (j - minY) / h, i, j) : fn;
          if (c) _L[j * _S + i] = c;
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
  function stamp(x, y, rows, map, target) {
    const buf = target || _L;
    const ox = Math.round(x), oy = Math.round(y);
    for (let j = 0; j < rows.length; j++) {
      const py = oy + j;
      if (py < 0 || py >= _S) continue;
      const s = rows[j];
      for (let i = 0; i < s.length; i++) {
        const ch = s[i];
        if (ch === ".") continue;
        const c = map[ch];
        if (!c) continue;
        const px = ox + i;
        if (px < 0 || px >= _S) continue;
        buf[py * _S + px] = c;
      }
    }
  }
  function commit(outC = K) {
    if (outC) {
      _T.set(_L);
      for (let j = 1; j < _S - 1; j++) {
        const r = j * _S;
        for (let i = 1; i < _S - 1; i++) {
          const idx = r + i;
          if (_L[idx]) continue;
          if (_L[idx - 1] || _L[idx + 1] || _L[idx - _S] || _L[idx + _S]) _T[idx] = outC;
        }
      }
      for (let i = 0; i < _S * _S; i++) if (_T[i]) grid[i] = _T[i];
    } else {
      for (let i = 0; i < _S * _S; i++) if (_L[i]) grid[i] = _L[i];
    }
    _L.fill(0);
  }
  function commitRaw() {
    for (let i = 0; i < _S * _S; i++) if (_L[i]) grid[i] = _L[i];
    _L.fill(0);
  }
  function commitWave(fn, outC = K) {
    _T.fill(0);
    for (let j = 0; j < _S; j++) {
      for (let i = 0; i < _S; i++) {
        const c = _L[j * _S + i];
        if (!c) continue;
        const off = fn(i, j);
        const nx = i + Math.round(off[0]), ny = j + Math.round(off[1]);
        if (nx >= 0 && ny >= 0 && nx < _S && ny < _S) _T[ny * _S + nx] = c;
      }
    }
    _L.set(_T);
    commit(outC);
  }
  function chibiEyes(cx, cy, blink, iris, irisHi, pupil = K, blush = 0, mouth = 0, angry = 0, happy = 0) {
    const ix = Math.round(cx), iy = Math.round(cy);
    if (blush) {
      for (const [bx, by] of [[ix - 9, iy + 5], [ix - 8, iy + 5], [ix - 7, iy + 5], [ix + 6, iy + 5], [ix + 7, iy + 5]]) {
        gset(bx, by, blush);
      }
    }
    if (blink) {
      for (const ex of [ix - 6, ix - 5, ix - 4, ix - 3, ix + 3, ix + 4, ix + 5]) gset(ex, iy + 2, K);
      gset(ix - 7, iy + 1, K); gset(ix + 6, iy + 1, K);
    } else if (happy) {
      gset(ix - 7, iy + 2, K); gset(ix - 6, iy + 1, K); gset(ix - 5, iy, K); gset(ix - 4, iy + 1, K); gset(ix - 3, iy + 2, K);
      gset(ix + 2, iy + 2, K); gset(ix + 3, iy + 1, K); gset(ix + 4, iy, K); gset(ix + 5, iy + 1, K); gset(ix + 6, iy + 2, K);
    } else {
      for (let dy = 0; dy <= 5; dy++) {
        for (let dx = 0; dx <= 3; dx++) {
          let c = pupil;
          if (dy === 4 || dy === 5) c = iris;
          if (dy === 5 && (dx === 1 || dx === 2)) c = irisHi;
          if (dy === 1 && (dx === 1 || dx === 2)) c = W;
          if (dy === 2 && dx === 1) c = W;
          gset(ix - 6 + dx, iy - 1 + dy, c);
        }
      }
      gset(ix - 7, iy - 1, K);
      for (let dy = 0; dy <= 5; dy++) {
        for (let dx = 0; dx <= 2; dx++) {
          let c = pupil;
          if (dy === 4 || dy === 5) c = iris;
          if (dy === 5 && dx === 1) c = irisHi;
          if (dy === 1 && dx === 1) c = W;
          if (dy === 2 && dx === 1) c = W;
          gset(ix + 3 + dx, iy - 1 + dy, c);
        }
      }
      gset(ix + 6, iy - 1, K);
      if (angry) {
        gset(ix - 7, iy - 3, K); gset(ix - 6, iy - 3, K); gset(ix - 5, iy - 2, K); gset(ix - 4, iy - 2, K); gset(ix - 3, iy - 1, K);
        gset(ix + 2, iy - 1, K); gset(ix + 3, iy - 2, K); gset(ix + 4, iy - 2, K); gset(ix + 5, iy - 3, K);
      }
    }
    if (mouth === 1) {
      gset(ix - 1, iy + 6, K); gset(ix, iy + 6, K); gset(ix + 1, iy + 5, K);
    } else if (mouth === 2) {
      gset(ix - 1, iy + 5, K); gset(ix, iy + 5, K); gset(ix + 1, iy + 5, K);
      gset(ix - 1, iy + 6, blush || K); gset(ix, iy + 6, blush || K); gset(ix + 1, iy + 6, K);
      gset(ix, iy + 7, K);
    } else if (mouth === 3) {
      gset(ix - 1, iy + 6, K); gset(ix, iy + 6, K); gset(ix + 1, iy + 6, K);
    }
  }
  function sparkle(cx, cy, r, c1, c2) {
    const ix = Math.round(cx), iy = Math.round(cy);
    for (let d0 = -r; d0 <= r; d0++) {
      gset(ix + d0, iy, Math.abs(d0) <= 1 ? c1 : c2);
      gset(ix, iy + d0, Math.abs(d0) <= 1 ? c1 : c2);
    }
    if (r >= 2) {
      gset(ix - 1, iy - 1, c2); gset(ix + 1, iy - 1, c2);
      gset(ix - 1, iy + 1, c2); gset(ix + 1, iy + 1, c2);
    }
  }
  function flush() {
    for (let i = 0; i < _S * _S; i++) {
      const c = grid[i];
      const o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const rgb = _PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const t = ((frame % _N) + _N) % _N;
    const ph = t * Math.PI * 2 / _N;
    grid.fill(0);
    _L.fill(0);

    const tilt = Math.round(Math.sin(ph) * 1.1);
    const fanOpen = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(ph * 2));
    const blink = t >= 22 && t <= 24;
    const cx = 36, hy = 26;

    // 1. Dark pants & shoes (y=62)
    rbox(cx + 1, 51, 8, 8, 2, N);
    rbox(cx + 1, 58, 10, 4, 1, H);
    commit();
    rbox(cx - 9, 51, 8, 8, 2, n);
    rbox(cx - 10, 58, 11, 4, 1, H);
    commit();

    // 2. Striped shirt + navy creative apron!
    rbox(cx - 10, 35, 20, 17, 3, (vx, vy, px, py) => (Math.floor((py - 35) / 3) % 2 === 0 ? A : N));
    // Navy apron panel over front
    poly([[cx - 8, 38], [cx + 8, 38], [cx + 10, 55], [cx - 10, 55]],
      (vx, vy) => vx > 0.7 ? N : n);
    rect(cx - 6, 35, 2, 5, N); rect(cx + 4, 35, 2, 5, N);
    // Front pocket
    rect(cx - 5, 45, 10, 5, N);
    commit();

    // 3. Near arm
    cap(cx - 9, 38, cx - 13, 47, 2.7, A);
    ell(cx - 13, 48, 2.5, 2.3, F);
    commit();

    // 4. Far arm holding vibrant color swatch fan clearly fanned outward to the right!
    const fx = cx + 17, fy = 43;
    const cards = [E, Y, G, U];
    for (let k = 0; k < 4; k++) {
      const ang = -0.15 + k * (0.46 * fanOpen);
      const ex = fx + Math.sin(ang) * 13;
      const ey = fy - Math.cos(ang) * 13;
      cap(fx, fy, ex, ey, 2.5, cards[k]);
    }
    commit();
    cap(cx + 9, 38, cx + 15, 44, 2.6, A);
    ell(cx + 16, 45, 2.5, 2.3, F);
    commit();

    // 5. Creative chibi head (tilts gently!) + black-framed glasses + red beret!
    const hx = cx + tilt;
    ell(hx, hy, 11.2, 9.6, (nx, ny) => ny < -0.35 ? F : (nx > 0.65 || ny > 0.65 ? f : F));
    commit();
    chibiEyes(hx + 2, hy + 2, blink, H, h, K, P, 1);
    // Stylish square dark-framed glasses with crisp rim glint!
    for (const gx of [hx - 3, hx + 6]) {
      for (let dx = -3; dx <= 2; dx++) { gset(gx + dx, hy - 2, K); gset(gx + dx, hy + 5, K); }
      for (let dy = -2; dy <= 5; dy++) { gset(gx - 3, hy + dy, K); gset(gx + 2, hy + dy, K); }
      gset(gx - 2, hy - 1, W);
    }
    gset(hx, hy + 1, K); gset(hx + 1, hy + 1, K); gset(hx + 2, hy + 1, K);
    // Brown hair bangs
    ell(hx - 1, hy - 6.2, 12.0, 5.8, (nx, ny) => ny < -0.25 ? h : H);
    poly([[hx - 12, hy - 4], [hx - 10, hy + 3], [hx - 7, hy - 4]], h);
    // Stylish tilted red beret on top!
    ell(hx - 2, hy - 10.2, 13.0, 5.2, (nx, ny) => ny < -0.3 && nx < 0.25 ? r : (ny > 0.4 ? R : E));
    cap(hx - 2, hy - 15, hx - 3, hy - 17, 1.2, R);
    commit();
  
    return flush();
  };
})();
return designer_16bit;
},
function(){
const pharmacist_16bit = (() => {
  // 薬剤師　12fps・48コマ
  const _S = 72;
  const _N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = img.data;
  const _PAL = [[0,0,0],[37,23,40],[255,254,253],[238,243,250],[184,200,223],[124,143,174],[64,168,235],[138,212,255],[230,57,70],[43,56,84],[33,28,38],[69,59,82],[255,218,179],[230,165,126],[255,138,128]];
  const K=1,W=2,A=3,B=4,C=5,U=6,u=7,R=8,N=9,H=10,h=11,F=12,f=13,P=14;
  const grid = new Uint8Array(_S * _S);
  const _L = new Uint8Array(_S * _S);
  const _T = new Uint8Array(_S * _S);

  function clr() { _L.fill(0); }
  function pset(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= _S || iy >= _S) return;
    _L[iy * _S + ix] = c;
  }
  function gset(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= _S || iy >= _S) return;
    grid[iy * _S + ix] = c;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.max(0, Math.round(x)), y0 = Math.max(0, Math.round(y));
    const x1 = Math.min(_S, Math.round(x + w)), y1 = Math.min(_S, Math.round(y + h));
    for (let j = y0; j < y1; j++) {
      const r = j * _S;
      for (let i = x0; i < x1; i++) _L[r + i] = c;
    }
  }
  function rbox(x, y, w, h, rad, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    const r = Math.min(rad, (x1 - x0) / 2, (y1 - y0) / 2);
    for (let j = y0; j <= y1; j++) {
      if (j < 0 || j >= _S) continue;
      for (let i = x0; i <= x1; i++) {
        if (i < 0 || i >= _S) continue;
        const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
        const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
        if (dx * dx + dy * dy <= r * r + 0.35) {
          const c = typeof fn === "function" ? fn((i - x0) / Math.max(1, x1 - x0), (j - y0) / Math.max(1, y1 - y0), i, j) : fn;
          if (c) _L[j * _S + i] = c;
        }
      }
    }
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(_S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(_S - 1, Math.ceil(cy + ry + 1));
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx;
        const nd = nx * nx + ny * ny;
        if (nd <= 1.0) {
          const c = typeof fn === "function" ? fn(nx, ny, nd, i, j) : fn;
          if (c) _L[j * _S + i] = c;
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, rad, fn) {
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const minX = Math.max(0, Math.floor(Math.min(x1, x2) - rad - 1));
    const maxX = Math.min(_S - 1, Math.ceil(Math.max(x1, x2) + rad + 1));
    const minY = Math.max(0, Math.floor(Math.min(y1, y2) - rad - 1));
    const maxY = Math.min(_S - 1, Math.ceil(Math.max(y1, y2) + rad + 1));
    for (let j = minY; j <= maxY; j++) {
      for (let i = minX; i <= maxX; i++) {
        const pu = l2 > 0 ? Math.max(0, Math.min(1, ((i - x1) * bx + (j - y1) * by) / l2)) : 0;
        const px = x1 + bx * pu, py = y1 + by * pu;
        const dx = i - px, dy = j - py, pd = Math.hypot(dx, dy);
        if (pd <= rad) {
          const c = typeof fn === "function" ? fn(pu, pd / Math.max(0.5, rad), dx, dy, i, j) : fn;
          if (c) _L[j * _S + i] = c;
        }
      }
    }
  }
  function poly(pts, fn) {
    let minX = _S, maxX = 0, minY = _S, maxY = 0;
    for (let k = 0; k < pts.length; k++) {
      const p = pts[k];
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    const x0 = Math.max(0, Math.floor(minX)), x1 = Math.min(_S - 1, Math.ceil(maxX));
    const y0 = Math.max(0, Math.floor(minY)), y1 = Math.min(_S - 1, Math.ceil(maxY));
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        let inside = false;
        for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
          const xa = pts[a][0], ya = pts[a][1], xb = pts[b][0], yb = pts[b][1];
          if ((ya > j) !== (yb > j) && i < (xb - xa) * (j - ya) / (yb - ya) + xa) inside = !inside;
        }
        if (inside) {
          const c = typeof fn === "function" ? fn((i - minX) / w, (j - minY) / h, i, j) : fn;
          if (c) _L[j * _S + i] = c;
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
  function stamp(x, y, rows, map, target) {
    const buf = target || _L;
    const ox = Math.round(x), oy = Math.round(y);
    for (let j = 0; j < rows.length; j++) {
      const py = oy + j;
      if (py < 0 || py >= _S) continue;
      const s = rows[j];
      for (let i = 0; i < s.length; i++) {
        const ch = s[i];
        if (ch === ".") continue;
        const c = map[ch];
        if (!c) continue;
        const px = ox + i;
        if (px < 0 || px >= _S) continue;
        buf[py * _S + px] = c;
      }
    }
  }
  function commit(outC = K) {
    if (outC) {
      _T.set(_L);
      for (let j = 1; j < _S - 1; j++) {
        const r = j * _S;
        for (let i = 1; i < _S - 1; i++) {
          const idx = r + i;
          if (_L[idx]) continue;
          if (_L[idx - 1] || _L[idx + 1] || _L[idx - _S] || _L[idx + _S]) _T[idx] = outC;
        }
      }
      for (let i = 0; i < _S * _S; i++) if (_T[i]) grid[i] = _T[i];
    } else {
      for (let i = 0; i < _S * _S; i++) if (_L[i]) grid[i] = _L[i];
    }
    _L.fill(0);
  }
  function commitRaw() {
    for (let i = 0; i < _S * _S; i++) if (_L[i]) grid[i] = _L[i];
    _L.fill(0);
  }
  function commitWave(fn, outC = K) {
    _T.fill(0);
    for (let j = 0; j < _S; j++) {
      for (let i = 0; i < _S; i++) {
        const c = _L[j * _S + i];
        if (!c) continue;
        const off = fn(i, j);
        const nx = i + Math.round(off[0]), ny = j + Math.round(off[1]);
        if (nx >= 0 && ny >= 0 && nx < _S && ny < _S) _T[ny * _S + nx] = c;
      }
    }
    _L.set(_T);
    commit(outC);
  }
  function chibiEyes(cx, cy, blink, iris, irisHi, pupil = K, blush = 0, mouth = 0, angry = 0, happy = 0) {
    const ix = Math.round(cx), iy = Math.round(cy);
    if (blush) {
      for (const [bx, by] of [[ix - 9, iy + 5], [ix - 8, iy + 5], [ix - 7, iy + 5], [ix + 6, iy + 5], [ix + 7, iy + 5]]) {
        gset(bx, by, blush);
      }
    }
    if (blink) {
      for (const ex of [ix - 6, ix - 5, ix - 4, ix - 3, ix + 3, ix + 4, ix + 5]) gset(ex, iy + 2, K);
      gset(ix - 7, iy + 1, K); gset(ix + 6, iy + 1, K);
    } else if (happy) {
      gset(ix - 7, iy + 2, K); gset(ix - 6, iy + 1, K); gset(ix - 5, iy, K); gset(ix - 4, iy + 1, K); gset(ix - 3, iy + 2, K);
      gset(ix + 2, iy + 2, K); gset(ix + 3, iy + 1, K); gset(ix + 4, iy, K); gset(ix + 5, iy + 1, K); gset(ix + 6, iy + 2, K);
    } else {
      for (let dy = 0; dy <= 5; dy++) {
        for (let dx = 0; dx <= 3; dx++) {
          let c = pupil;
          if (dy === 4 || dy === 5) c = iris;
          if (dy === 5 && (dx === 1 || dx === 2)) c = irisHi;
          if (dy === 1 && (dx === 1 || dx === 2)) c = W;
          if (dy === 2 && dx === 1) c = W;
          gset(ix - 6 + dx, iy - 1 + dy, c);
        }
      }
      gset(ix - 7, iy - 1, K);
      for (let dy = 0; dy <= 5; dy++) {
        for (let dx = 0; dx <= 2; dx++) {
          let c = pupil;
          if (dy === 4 || dy === 5) c = iris;
          if (dy === 5 && dx === 1) c = irisHi;
          if (dy === 1 && dx === 1) c = W;
          if (dy === 2 && dx === 1) c = W;
          gset(ix + 3 + dx, iy - 1 + dy, c);
        }
      }
      gset(ix + 6, iy - 1, K);
      if (angry) {
        gset(ix - 7, iy - 3, K); gset(ix - 6, iy - 3, K); gset(ix - 5, iy - 2, K); gset(ix - 4, iy - 2, K); gset(ix - 3, iy - 1, K);
        gset(ix + 2, iy - 1, K); gset(ix + 3, iy - 2, K); gset(ix + 4, iy - 2, K); gset(ix + 5, iy - 3, K);
      }
    }
    if (mouth === 1) {
      gset(ix - 1, iy + 6, K); gset(ix, iy + 6, K); gset(ix + 1, iy + 5, K);
    } else if (mouth === 2) {
      gset(ix - 1, iy + 5, K); gset(ix, iy + 5, K); gset(ix + 1, iy + 5, K);
      gset(ix - 1, iy + 6, blush || K); gset(ix, iy + 6, blush || K); gset(ix + 1, iy + 6, K);
      gset(ix, iy + 7, K);
    } else if (mouth === 3) {
      gset(ix - 1, iy + 6, K); gset(ix, iy + 6, K); gset(ix + 1, iy + 6, K);
    }
  }
  function sparkle(cx, cy, r, c1, c2) {
    const ix = Math.round(cx), iy = Math.round(cy);
    for (let d0 = -r; d0 <= r; d0++) {
      gset(ix + d0, iy, Math.abs(d0) <= 1 ? c1 : c2);
      gset(ix, iy + d0, Math.abs(d0) <= 1 ? c1 : c2);
    }
    if (r >= 2) {
      gset(ix - 1, iy - 1, c2); gset(ix + 1, iy - 1, c2);
      gset(ix - 1, iy + 1, c2); gset(ix + 1, iy + 1, c2);
    }
  }
  function flush() {
    for (let i = 0; i < _S * _S; i++) {
      const c = grid[i];
      const o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const rgb = _PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const t = ((frame % _N) + _N) % _N;
    const ph = t * Math.PI * 2 / _N;
    grid.fill(0);
    _L.fill(0);

    const tilt = Math.sin(ph); // tilts medicine bottle gently to inspect!
    const blink = t >= 20 && t <= 22;
    const cx = 36, hy = 25;

    // 1. Dark slacks & clean shoes (grounded y=62!)
    rbox(cx + 1, 51, 8, 8, 2, N);
    rbox(cx + 1, 58, 10, 4, 1, K);
    commit();
    rbox(cx - 9, 51, 8, 8, 2, C);
    rbox(cx - 10, 58, 11, 4, 1, N);
    commit();

    // 2. Light-blue shirt under clean long white lab coat!
    rbox(cx - 10, 35, 20, 18, 3, (vx, vy) => vx > 0.7 ? B : (vx < 0.3 ? W : A));
    // Open coat revealing light-blue inner shirt!
    rect(cx - 3, 35, 7, 17, U);
    rect(cx - 2, 35, 3, 17, u);
    // Lab coat lapels & pocket pen
    line(cx - 4, 35, cx - 4, 52, C);
    line(cx + 4, 35, cx + 4, 52, C);
    rect(cx - 8, 43, 4, 1, B);
    pset(cx - 7, 42, R);
    commit();

    // 3. Near arm relaxed
    cap(cx - 9, 38, cx - 13, 47, 2.8, A);
    ell(cx - 13, 48, 2.6, 2.4, F);
    commit();

    // 4. Far arm holding small white medicine bottle and tilting slightly to inspect!
    const bx = cx + 16, by = 37 - Math.round(Math.max(0, tilt) * 2.5);
    const bt = Math.round(tilt * 1.5);
    cap(cx + 9, 38, bx - 2, by + 4, 2.6, B);
    // Small white bottle (tilted slightly!)
    poly([
      [bx - 3 + bt, by - 3], [bx + 3 + bt, by - 3],
      [bx + 4, by + 5], [bx - 2, by + 5]
    ], (vx, vy) => vx > 0.65 ? B : W);
    // Red cap & tiny blue cross label!
    rbox(bx - 2 + bt, by - 6, 5, 3, 1, R);
    rect(bx + 0, by + 1, 2, 2, U);
    ell(bx - 1, by + 4, 2.3, 2.2, F);
    commit();

    // 5. Calm gentle chibi head + neat black hair!
    ell(cx, hy, 11.2, 9.6, (nx, ny) => ny < -0.35 ? W : (nx > 0.65 || ny > 0.65 ? f : F));
    ell(cx - 11, hy + 1, 2.2, 2.6, F);
    commit();
    chibiEyes(cx + 2, hy + 2, blink, N, u, K, P, 1);
    ell(cx - 1, hy - 6.6, 12.2, 6.2, (nx, ny) => ny < -0.3 ? h : H);
    poly([[cx - 12, hy - 4], [cx - 10, hy + 3], [cx - 7, hy - 4]], h);
    poly([[cx - 6, hy - 6], [cx - 3, hy - 2], [cx + 1, hy - 6]], h);
    poly([[cx + 2, hy - 6], [cx + 6, hy - 2], [cx + 10, hy - 5]], H);
    for (let i = -5; i <= 2; i++) pset(cx + i, hy - 8, B);
    commit();
  
    return flush();
  };
})();
return pharmacist_16bit;
}
]);
