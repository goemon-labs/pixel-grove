window.pixelBatch("2461-16bit",[
function(){
const demonlord_16bit = (() => {
  // 魔王　12fps・48コマ
  const _S = 74;
  const _N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = img.data;
  const _PAL = [[0,0,0],[26,15,34],[255,254,253],[38,32,51],[61,52,82],[95,84,122],[141,128,173],[125,20,43],[191,28,57],[240,62,82],[255,138,128],[217,154,30],[255,220,94],[143,48,230],[214,153,255],[217,200,232],[168,148,186]];
  const K=1,W=2,B=3,D=4,M=5,A=6,R=7,E=8,C=9,P=10,G=11,Y=12,U=13,L=14,F=15,f=16;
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

    const breath = Math.round(Math.sin(ph) * 1.1);
    const cx = 38, hy = 27 + breath;

    // 1. Billowing crimson overlord cape (behind body, wide & dramatic!)
    poly([
      [cx - 10, 34], [cx + 8, 34], [cx + 15, 62],
      [cx + 6, 65], [cx - 8, 63], [cx - 24, 61], [cx - 26, 48]
    ], (vx, vy) => {
      if (vy < 0.18) return R;
      if (vx > 0.72) return R;
      if (vy > 0.85 && vx < 0.5) return R;
      return vx < 0.35 && vy > 0.25 && vy < 0.7 ? C : E;
    });
    commitWave((x, y) => {
      const f = Math.max(0, (y - 34) / 30);
      return [Math.sin(ph - f * 2.4) * f * 2.8 - f * 1.2, Math.sin(ph * 2 - x * 0.12) * f * 0.8];
    });

    // 2. Heavy armored legs & greaves (grounded y=64)
    rbox(cx + 1, 50, 9, 13, 2, (vx, vy) => vx < 0.35 ? D : B);
    rbox(cx + 2, 59, 10, 5, 1, (vx, vy) => vy < 0.35 ? M : B);
    commit();
    rbox(cx - 10, 50, 9, 14, 2, (vx, vy) => vx < 0.35 ? M : (vx > 0.7 ? B : D));
    rbox(cx - 11, 60, 11, 5, 1, (vx, vy) => vy < 0.35 ? A : B);
    commit();

    // 3. Far gauntleted arm
    cap(cx + 10, 37 + breath, cx + 15, 48 + breath, 3.2, (pu, pd, dx) => dx < 0 ? D : B);
    ell(cx + 15, 49 + breath, 3.3, 3.0, D);
    commit();

    // 4. Jet-black chestplate, gold trim & belt
    poly([
      [cx - 12, 33 + breath], [cx + 11, 33 + breath],
      [cx + 10, 50], [cx - 10, 50]
    ], (vx, vy) => {
      if (vy < 0.18) return M;
      if (vy > 0.8) return B;
      return vx < 0.35 ? M : D;
    });
    // Crimson tabard flap + gold border
    rect(cx - 3, 45, 7, 9, E);
    rect(cx - 10, 45, 20, 3, G);
    rect(cx - 2, 44, 5, 5, Y);
    pset(cx, 46, U);
    // Gold X harness & glowing chest gem
    line(cx - 9, 36 + breath, cx + 9, 44 + breath, G);
    line(cx + 9, 36 + breath, cx - 9, 44 + breath, G);
    ell(cx + 1, 39 + breath, 2.2, 2.2, (nx, ny) => ny < 0 ? L : U);
    commit();

    // 5. Jagged overlord shoulder pauldrons
    poly([[cx + 6, 33 + breath], [cx + 17, 29 + breath], [cx + 15, 39 + breath], [cx + 7, 39 + breath]],
      (vx, vy) => vy < 0.3 ? A : (vy > 0.7 ? B : D));
    line(cx + 7, 34 + breath, cx + 16, 31 + breath, G);
    commit();
    poly([[cx - 6, 33 + breath], [cx - 18, 28 + breath], [cx - 17, 39 + breath], [cx - 7, 39 + breath]],
      (vx, vy) => vy < 0.3 ? A : (vy > 0.7 ? B : D));
    line(cx - 17, 30 + breath, cx - 7, 34 + breath, G);
    commit();

    // 6. Near gauntleted arm
    cap(cx - 11, 38 + breath, cx - 14, 49 + breath, 3.4, (pu, pd, dx) => dx < -0.5 ? M : D);
    ell(cx - 14, 50 + breath, 3.6, 3.2, (nx, ny) => ny < 0 ? M : B);
    commit();

    // 7. Huge sweeping curved black twin horns (classic Demon Lord!)
    poly([
      [cx - 8, hy - 6], [cx - 19, hy - 9], [cx - 24, hy - 18], [cx - 20, hy - 24],
      [cx - 17, hy - 18], [cx - 15, hy - 14], [cx - 10, hy - 11], [cx - 5, hy - 10]
    ], (vx, vy) => vy < 0.35 && vx < 0.55 ? A : (vy > 0.72 ? B : D));
    commit();
    poly([
      [cx + 5, hy - 7], [cx + 17, hy - 10], [cx + 22, hy - 18], [cx + 19, hy - 24],
      [cx + 15, hy - 18], [cx + 13, hy - 14], [cx + 8, hy - 11], [cx + 3, hy - 10]
    ], (vx, vy) => vy < 0.35 ? A : (vy > 0.72 ? B : D));
    commit();

    // 8. Chibi fierce head + glowing purple eyes
    ell(cx, hy, 11.4, 10.0, (nx, ny) => ny < -0.3 ? F : (nx > 0.65 || ny > 0.65 ? f : F));
    commit();
    // Dark spiky crown hair + small gold circlet (high enough for fierce purple eyes!)
    ell(cx - 1, hy - 7.0, 12.0, 5.2, (nx, ny) => ny < -0.3 ? M : (ny < 0.1 ? D : B));
    poly([[cx - 12, hy - 5], [cx - 9, hy + 1], [cx - 6, hy - 5]], D);
    poly([[cx - 6, hy - 7], [cx - 3, hy - 3], [cx + 1, hy - 7]], M);
    poly([[cx + 1, hy - 7], [cx + 5, hy - 3], [cx + 9, hy - 6]], D);
    rect(cx - 9, hy - 8, 18, 2, G);
    pset(cx + 1, hy - 8, Y); pset(cx + 1, hy - 9, Y);
    commit();
    // Glowing fierce purple eyes
    for (const [ex, ew] of [[cx - 4, 4], [cx + 4, 3]]) {
      for (let dy = 0; dy < 5; dy++) for (let dx = 0; dx < ew; dx++) {
        gset(ex + dx, hy + dy - 1, dy === 0 ? K : (dy >= 3 ? (dx === 1 ? L : U) : K));
      }
      gset(ex + 1, hy, W);
    }
    // Angry slanted brows & confident smirk
    gset(cx - 5, hy - 2, K); gset(cx - 4, hy - 2, K); gset(cx - 3, hy - 1, K);
    gset(cx + 3, hy - 1, K); gset(cx + 4, hy - 2, K); gset(cx + 5, hy - 2, K);
    gset(cx, hy + 5, K); gset(cx + 1, hy + 5, K); gset(cx + 2, hy + 4, K);

    // 9. Purple floating embers around shoulders!
    const embers = [
      [cx - 18, 25, 0], [cx + 19, 24, 16], [cx - 22, 39, 30], [cx + 22, 38, 8]
    ];
    for (const [ex, ey, off] of embers) {
      const p = ((t + off) % 24) / 24;
      const py = ey - Math.round(p * 7);
      const px = ex + Math.round(Math.sin(p * Math.PI * 2) * 1.5);
      if (p < 0.8) {
        gset(px, py, p < 0.35 ? L : U);
        if (p < 0.45) gset(px, py + 1, U);
      }
    }
  
    return flush();
  };
})();
return demonlord_16bit;
},
function(){
const archdemon_16bit = (() => {
  // 大悪魔　12fps・48コマ
  const _S = 76;
  const _N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = img.data;
  const _PAL = [[0,0,0],[28,11,22],[255,254,253],[112,18,34],[171,31,51],[224,58,67],[255,125,107],[33,28,43],[56,48,74],[87,76,112],[255,217,38],[255,247,168],[201,184,163],[125,110,94]];
  const K=1,W=2,R=3,E=4,C=5,P=6,B=7,D=8,M=9,Y=10,y=11,H=12,h=13;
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

    const flap = Math.sin(ph) * 3.4;
    const breath = Math.round(Math.sin(ph - 0.3) * 1.2);
    const cx = 38, cy = 38 + Math.round(breath * 0.5);

    // 1. Giant black bat wings (left & right!)
    const lw = Math.round(flap);
    poly([
      [cx - 6, cy - 2], [cx - 22, cy - 19 - lw], [cx - 33, cy - 11 - lw],
      [cx - 29, cy + 3 - Math.round(lw * 0.4)], [cx - 23, cy + 1],
      [cx - 20, cy + 11], [cx - 13, cy + 6], [cx - 9, cy + 13], [cx - 5, cy + 7]
    ], (vx, vy) => vy < 0.25 ? M : (vy > 0.72 ? B : D));
    cap(cx - 6, cy - 2, cx - 22, cy - 18 - lw, 1.5, (pu, pd) => pd < 0.4 ? M : D);
    cap(cx - 22, cy - 18 - lw, cx - 32, cy - 11 - lw, 1.2, M);
    line(cx - 16, cy - 9 - Math.round(lw * 0.5), cx - 20, cy + 10, B);
    line(cx - 12, cy - 4, cx - 10, cy + 11, B);
    commit();

    const rw = Math.round(flap * 0.9);
    poly([
      [cx + 6, cy - 2], [cx + 21, cy - 19 - rw], [cx + 32, cy - 11 - rw],
      [cx + 28, cy + 2 - Math.round(rw * 0.4)], [cx + 22, cy + 1],
      [cx + 19, cy + 10], [cx + 13, cy + 5], [cx + 9, cy + 12], [cx + 5, cy + 7]
    ], (vx, vy) => vy < 0.25 ? M : (vy > 0.72 ? B : D));
    cap(cx + 6, cy - 2, cx + 21, cy - 18 - rw, 1.5, M);
    cap(cx + 21, cy - 18 - rw, cx + 31, cy - 11 - rw, 1.2, D);
    line(cx + 16, cy - 9 - Math.round(rw * 0.5), cx + 19, cy + 9, B);
    commit();

    // 2. Whip tail curling out behind
    cap(cx - 6, cy + 14, cx - 18, cy + 20, 2.1, E);
    cap(cx - 18, cy + 20, cx - 24, cy + 14 + Math.round(flap * 0.4), 1.5, C);
    poly([[cx - 26, cy + 12], [cx - 22, cy + 10], [cx - 24, cy + 16]], R);
    commit();

    // 3. Sturdy digitigrade demon legs + hooves (y=65)
    cap(cx + 6, cy + 14, cx + 11, 57, 4.4, (pu, pd, dx) => dx < -0.5 ? E : R);
    rbox(cx + 8, 59, 9, 6, 1, D);
    commit();
    cap(cx - 5, cy + 14, cx - 9, 57, 4.8, (pu, pd, dx) => dx < -0.8 ? C : (dx > 0.8 ? R : E));
    rbox(cx - 12, 59, 10, 6, 1, (vx, vy) => vy < 0.35 ? M : B);
    commit();

    // 4. Muscular broad crimson chest & torso (expands with breath!)
    ell(cx, cy + 2, 13.5 + breath * 0.6, 12.5, (nx, ny) => {
      if (ny < -0.35 && nx < 0.25) return P;
      if (ny > 0.55 || nx > 0.6) return R;
      return nx < -0.15 ? C : E;
    });
    // Muscular pecs & abs lines
    line(cx - 8, cy + 2, cx - 1, cy + 4, R);
    line(cx + 2, cy + 4, cx + 9, cy + 2, R);
    line(cx, cy - 1, cx, cy + 11, R);
    line(cx - 5, cy + 8, cx + 5, cy + 8, R);
    // Belt buckle
    rect(cx - 9, cy + 12, 18, 3, B);
    rect(cx - 2, cy + 11, 5, 5, D);
    commit();

    // 5. Powerful arms & clawed fists (NO weapons!)
    cap(cx + 10, cy - 3, cx + 18, cy + 9, 4.2, (pu, pd, dx) => dx < -0.5 ? E : R);
    ell(cx + 19, cy + 11, 4.2, 3.8, E);
    commit();
    cap(cx - 11, cy - 3, cx - 18, cy + 9, 4.6, (pu, pd, dx) => dx < -0.8 ? P : (dx > 0.8 ? R : C));
    ell(cx - 19, cy + 11, 4.5, 4.0, (nx, ny) => ny < -0.2 ? C : E);
    pset(cx - 21, cy + 14, H); pset(cx - 19, cy + 14, H);
    commit();

    // 6. Fierce horned demon head (3/4 right)
    const hx = cx + 1, hy = cy - 14;
    // Curved pale horns (safe margin from top edge!)
    cap(hx - 6, hy - 4, hx - 12, hy - 12, 2.2, (pu, pd) => pd < 0.4 ? H : h);
    cap(hx - 12, hy - 12, hx - 8, hy - 17, 1.4, H);
    commit();
    cap(hx + 5, hy - 4, hx + 12, hy - 11, 2.0, h);
    cap(hx + 12, hy - 11, hx + 10, hy - 16, 1.3, H);
    commit();
    // Chibi fierce skull
    ell(hx, hy, 9.6, 8.6, (nx, ny) => ny < -0.35 ? P : (nx > 0.6 || ny > 0.6 ? R : (nx < 0 ? C : E)));
    // Burning yellow eyes!
    rect(hx - 4, hy - 2, 3, 3, Y); pset(hx - 3, hy - 1, y);
    rect(hx + 3, hy - 2, 3, 3, Y); pset(hx + 4, hy - 1, y);
    // Angry brow + fangs
    line(hx - 5, hy - 4, hx - 1, hy - 2, K);
    line(hx + 2, hy - 2, hx + 6, hy - 4, K);
    rect(hx - 2, hy + 4, 5, 2, K);
    pset(hx - 1, hy + 4, W); pset(hx + 2, hy + 4, W);
    commit();
  
    return flush();
  };
})();
return archdemon_16bit;
},
function(){
const elderdragon_16bit = (() => {
  // 古竜　12fps・48コマ
  const _S = 76;
  const _N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = img.data;
  const _PAL = [[0,0,0],[36,15,24],[255,254,253],[94,20,38],[143,34,52],[196,58,69],[201,136,32],[255,211,84],[255,244,168],[220,230,242],[159,176,201]];
  const K=1,W=2,R=3,E=4,C=5,G=6,Y=7,y=8,S=9,s=10;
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

    const flap = Math.sin(ph) * 3.8;
    const breath = Math.round(Math.sin(ph - 0.5) * 1.3);
    const tWag = Math.sin(ph) * 2.5;
    const cx = 37, cy = 41;

    // 1. Thick curling dragon tail (extending left-rear)
    let px = cx - 8, py = cy + 10;
    for (let k = 1; k <= 8; k++) {
      const f = k / 8;
      const nx = cx - 8 - f * 23;
      const ny = cy + 11 + Math.sin(f * Math.PI * 1.1) * 5 - f * 7 + tWag * f;
      cap(px, py, nx, ny, 5.2 - f * 3.2, (pu, pd, dx, dy) => dy < -1 ? C : (dy > 1 ? R : E));
      px = nx; py = ny;
    }
    // Gold tail spade
    poly([[px - 5, py], [px, py - 4], [px + 2, py + 3]], Y);
    commit();

    // 2. Giant wings (behind body, flapping slowly)
    const wf = Math.round(flap);
    // Far wing
    poly([
      [cx + 1, cy - 8], [cx + 12, cy - 26 - Math.round(wf * 0.7)],
      [cx + 22, cy - 18 - wf], [cx + 15, cy - 4]
    ], (vx, vy) => vy < 0.3 ? G : R);
    commit();
    // Near giant wing
    poly([
      [cx - 3, cy - 8], [cx - 21, cy - 29 - wf], [cx - 31, cy - 16 - wf],
      [cx - 24, cy - 8], [cx - 21, cy + 3], [cx - 12, cy - 3], [cx - 4, cy + 2]
    ], (vx, vy) => {
      if (vy < 0.22 && vx > 0.2) return Y;
      if (vy > 0.7) return R;
      return vx < 0.38 ? E : G;
    });
    cap(cx - 4, cy - 8, cx - 21, cy - 28 - wf, 1.8, (pu, pd) => pd < 0.4 ? C : R);
    line(cx - 14, cy - 16 - Math.round(wf * 0.5), cx - 21, cy + 2, R);
    line(cx - 9, cy - 10, cx - 12, cy - 3, R);
    commit();

    // 3. Sturdy dragon body + gold plated belly
    ell(cx - 2, cy + 4 + breath * 0.4, 13.5, 13.0, (nx, ny) => {
      if (nx > 0.12 && ny > -0.45) return ny > 0.4 ? G : (ny < 0 ? y : Y);
      if (ny < -0.3 && nx < 0.1) return C;
      return ny > 0.5 ? R : E;
    });
    // Belly plate lines
    for (const dy of [-2, 3, 8, 12]) line(cx + 1, cy + dy + breath * 0.4, cx + 10, cy + dy + breath * 0.4, G);
    commit();

    // 4. Sturdy dragon legs + gold claws (y=62)
    cap(cx + 4, cy + 12, cx + 9, 57, 4.2, E);
    ell(cx + 11, 59, 5.2, 3.2, (nx, ny) => ny < 0 ? E : R);
    pset(cx + 15, 60, y); pset(cx + 13, 61, Y);
    commit();
    cap(cx - 7, cy + 11, cx - 5, 58, 4.8, (pu, pd, dx) => dx < -0.6 ? C : E);
    ell(cx - 3, 60, 5.8, 3.5, (nx, ny) => ny < -0.2 ? C : (ny > 0.4 ? R : E));
    pset(cx + 2, 60, y); pset(cx + 1, 61, Y);
    commit();

    // 5. Regal neck + cute-noble Elder Dragon head (facing right!)
    const hx = cx + 9, hy = cy - 15 + breath;
    cap(cx + 2, cy - 4, hx - 2, hy + 4, 7.2, (pu, pd, dx) => dx > 2.5 ? Y : (dx < -2 ? C : E));
    commit();
    // Long sweeping golden horns
    cap(hx - 4, hy - 6, hx - 16, hy - 14, 2.2, (pu, pd) => pd < 0.4 ? y : G);
    cap(hx + 2, hy - 7, hx - 7, hy - 17, 1.8, Y);
    commit();
    // White beard-like chin spikes!
    poly([[hx - 2, hy + 4], [hx - 7, hy + 15], [hx + 1, hy + 9]], S);
    poly([[hx + 2, hy + 5], [hx + 1, hy + 16], [hx + 7, hy + 7]], (vx, vy) => vx < 0.45 ? W : S);
    poly([[hx + 7, hy + 4], [hx + 12, hy + 11], [hx + 12, hy + 3]], s);
    commit();
    // Dragon snout & head
    ell(hx + 1, hy - 1, 9.5, 8.0, (nx, ny) => ny < -0.3 ? C : (ny > 0.5 ? R : E));
    rbox(hx + 4, hy - 3, 12, 7, 3, (vx, vy) => vy < 0.35 ? C : (vy > 0.7 ? R : E));
    // Wise golden eye + nostril
    rect(hx + 1, hy - 4, 4, 4, Y); pset(hx + 3, hy - 3, K); pset(hx + 3, hy - 2, K); pset(hx + 2, hy - 3, W);
    pset(hx + 12, hy - 1, R);
    line(hx + 5, hy + 2, hx + 14, hy + 2, R);
    // White bushy brow tuft
    line(hx - 1, hy - 6, hx + 5, hy - 6, W);
    line(hx, hy - 5, hx + 4, hy - 5, S);
    commit();
  
    return flush();
  };
})();
return elderdragon_16bit;
},
function(){
const fallenangel_16bit = (() => {
  // 堕天使　12fps・48コマ
  const _S = 74;
  const _N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = img.data;
  const _PAL = [[0,0,0],[20,14,31],[255,254,253],[29,25,43],[51,44,71],[84,74,115],[132,120,168],[188,198,222],[126,139,168],[240,226,238],[194,174,194],[230,245,255],[158,197,230],[136,104,219]];
  const K=1,W=2,B=3,D=4,M=5,A=6,S=7,s=8,F=9,f=10,H=11,h=12,V=13;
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

    const bob = Math.round(Math.sin(ph) * 2.0);
    const flap = Math.sin(ph) * 2.6;
    const haloTilt = Math.sin(ph) * 0.14;
    const glow = 0.5 + 0.5 * Math.sin(ph * 2);
    const cx = 37, hy = 29 + bob;

    // 1. Large jet-black feathered wings (sweeping gracefully!)
    const wf = Math.round(flap);
    // Left (near) wide feathered wing
    poly([
      [cx - 4, hy + 11], [cx - 17, hy - 3 - wf], [cx - 29, hy - 1 - wf],
      [cx - 31, hy + 9 - Math.round(wf * 0.5)], [cx - 27, hy + 13],
      [cx - 24, hy + 20], [cx - 18, hy + 20], [cx - 15, hy + 26], [cx - 5, hy + 22]
    ], (vx, vy) => vy < 0.25 ? A : (vy < 0.5 ? M : (vy > 0.8 ? B : D)));
    // Feather notch lines
    line(cx - 26, hy + 8, cx - 18, hy + 12, B);
    line(cx - 22, hy + 16, cx - 14, hy + 16, B);
    commit();
    // Right (far) feathered wing
    poly([
      [cx + 4, hy + 11], [cx + 16, hy - 2 - wf], [cx + 28, hy + 1 - wf],
      [cx + 29, hy + 11 - Math.round(wf * 0.5)], [cx + 24, hy + 15],
      [cx + 21, hy + 22], [cx + 14, hy + 21], [cx + 10, hy + 25], [cx + 4, hy + 20]
    ], (vx, vy) => vy < 0.25 ? M : (vy > 0.72 ? B : D));
    line(cx + 24, hy + 9, cx + 16, hy + 12, B);
    commit();

    // 2. Cracked pale glowing halo overhead (tilts smoothly!)
    const hx0 = cx, hy0 = hy - 14;
    const steps = 28;
    for (let i = 0; i < steps; i++) {
      // Leave a visible crack gap near top-right!
      if (i === 5 || i === 6) continue;
      const a = i * Math.PI * 2 / steps;
      const lx = Math.cos(a) * 10.5, ly = Math.sin(a) * 3.1;
      const rx = hx0 + lx * Math.cos(haloTilt) - ly * Math.sin(haloTilt);
      const ry = hy0 + lx * Math.sin(haloTilt) + ly * Math.cos(haloTilt);
      pset(rx, ry, glow > 0.5 ? W : H);
      pset(rx, ry + 1, h);
    }
    // Small cracked fragment hovering slightly off!
    pset(hx0 + 5, hy0 - 5 + Math.round(Math.sin(ph * 2)), glow > 0.4 ? W : H);
    pset(hx0 + 6, hy0 - 4 + Math.round(Math.sin(ph * 2)), h);
    commit(D);

    // 3. Flowing black robe floating gracefully (tapered tip!)
    poly([
      [cx - 8, hy + 10], [cx + 8, hy + 10],
      [cx + 12, hy + 26], [cx + 5, hy + 30],
      [cx - 2, hy + 28], [cx - 9, hy + 32], [cx - 13, hy + 26]
    ], (vx, vy) => {
      if (vy > 0.88) return s;
      if (vx < 0.3 && vy < 0.6) return M;
      return vx > 0.68 ? B : D;
    });
    // Silver cross-like stole strip down center
    rect(cx - 1, hy + 12, 3, 18, S);
    rect(cx, hy + 14, 1, 14, s);
    commitWave((x, y) => {
      const f = Math.max(0, (y - (hy + 12)) / 24);
      return [Math.sin(ph - f * 2) * f * 1.8, 0];
    });

    // 4. Floating pale feet tips slightly peeking
    ell(cx + 3, hy + 31, 3.0, 2.0, B);
    ell(cx - 3, hy + 32, 3.2, 2.2, D);
    commit();

    // 5. Gently folded black-sleeved arms
    cap(cx - 8, hy + 14, cx - 4, hy + 21, 2.6, D);
    ell(cx - 2, hy + 21, 2.5, 2.2, F);
    commit();
    cap(cx + 7, hy + 14, cx + 3, hy + 20, 2.4, B);
    ell(cx + 2, hy + 20, 2.4, 2.2, f);
    commit();

    // 6. Chibi pale face + serene solemn violet eyes + dark bob hair
    ell(cx, hy, 11.2, 9.8, (nx, ny) => ny < -0.3 ? W : (nx > 0.65 || ny > 0.65 ? f : F));
    commit();
    const blink = t >= 26 && t <= 29;
    chibiEyes(cx + 1, hy + 1, blink, V, A, K, 0, 3);
    // Dark sleek hair
    ell(cx - 1, hy - 6.0, 12.0, 6.2, (nx, ny) => ny < -0.3 ? M : (ny < 0.1 ? D : B));
    poly([[cx - 12, hy - 4], [cx - 11, hy + 9], [cx - 7, hy + 5], [cx - 7, hy - 4]], D);
    poly([[cx - 6, hy - 6], [cx - 3, hy - 1], [cx + 1, hy - 6]], M);
    poly([[cx + 1, hy - 6], [cx + 5, hy - 1], [cx + 9, hy - 5]], B);
    for (let i = -5; i <= 2; i++) pset(cx + i, hy - 8, A);
    commit();
  
    return flush();
  };
})();
return fallenangel_16bit;
},
function(){
const voidboss_16bit = (() => {
  // 虚空の覇者　12fps・48コマ
  const _S = 74;
  const _N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = img.data;
  const _PAL = [[0,0,0],[18,10,31],[255,254,253],[28,18,48],[50,30,82],[89,52,143],[145,92,230],[232,238,249],[159,176,212],[75,232,255],[255,128,229],[217,152,30],[255,220,94],[255,245,176]];
  const K=1,W=2,B=3,D=4,M=5,U=6,A=7,a=8,C=9,P=10,G=11,Y=12,y=13;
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

    const bob = Math.round(Math.sin(ph) * 2.5);
    const cx = 37, cy = 36 + bob;

    // 1. Four floating golden rings orbiting in a clear diamond halo behind shoulders!
    const ringBase = [
      [-19, -15], [19, -15], [-21, 5], [21, 5]
    ];
    for (let k = 0; k < 4; k++) {
      const a = ph + k * Math.PI / 2;
      const rx = cx + ringBase[k][0] + Math.cos(a) * 3.0;
      const ry = cy + ringBase[k][1] + Math.sin(a) * 3.6;
      ell(rx, ry, 5.2, 5.2, (nx, ny, nd) => {
        if (nd < 0.32) return 0; // hollow center!
        return ny < -0.25 ? y : (ny > 0.3 ? G : Y);
      });
      commit(K);
    }

    // 2. Long floating dark void robe tapering gracefully
    poly([
      [cx - 10, cy - 5], [cx + 10, cy - 5],
      [cx + 15, cy + 20], [cx + 8, cy + 25], [cx + 2, cy + 21],
      [cx - 4, cy + 27], [cx - 11, cy + 22], [cx - 16, cy + 18]
    ], (vx, vy) => {
      if (vy > 0.8) return M;
      if (vx < 0.25 && vy < 0.6) return M;
      return vx > 0.68 ? B : D;
    });
    // Glowing cosmic hem runes & shoulder mantle
    for (const dx of [-6, 0, 6]) pset(cx + dx, cy + 18, dx === 0 ? C : U);
    poly([
      [cx - 15, cy - 7], [cx + 15, cy - 7], [cx + 12, cy + 4], [cx, cy + 8], [cx - 12, cy + 4]
    ], (vx, vy) => vy < 0.25 ? U : (vy > 0.72 ? G : D));
    line(cx - 10, cy + 3, cx, cy + 7, Y);
    line(cx + 10, cy + 3, cx, cy + 7, Y);
    commitWave((x, y) => {
      const f = Math.max(0, (y - cy) / 26);
      return [Math.sin(ph - f * 2.2) * f * 2.0, 0];
    });

    // 3. Ethereal hovering dark sleeves
    cap(cx - 10, cy - 2, cx - 18, cy + 7, 3.0, D);
    pset(cx - 19, cy + 8, C);
    commit();
    cap(cx + 10, cy - 2, cx + 17, cy + 5, 2.8, B);
    pset(cx + 18, cy + 6, P);
    commit();

    // 4. White mask housing a miniature swirling nebula!
    const mx = cx + 1, my = cy - 15;
    ell(mx, my, 10.5, 11.4, (nx, ny) => {
      if (nx > 0.65 || ny > 0.65) return a;
      if (ny < -0.4 && nx < 0.2) return W;
      return A;
    });
    // Dark crown points on mask top
    poly([[mx - 8, my - 7], [mx - 10, my - 15], [mx - 3, my - 10]], M);
    poly([[mx - 2, my - 9], [mx + 1, my - 16], [mx + 4, my - 9]], U);
    poly([[mx + 4, my - 8], [mx + 10, my - 14], [mx + 9, my - 6]], D);
    // Tiny nebula hole in center of mask!
    ell(mx + 1, my, 5.2, 5.6, (nx, ny, nd) => {
      if (nd > 0.72) return K;
      const swirl = Math.sin(ph * 2 + nx * 3 + ny * 3);
      return swirl > 0.45 ? C : (swirl < -0.45 ? P : (nd < 0.22 ? W : M));
    });
    // Glowing white mask eyes on either side? No, sleek dark curved eye slits!
    pset(mx - 4, my - 2, K); pset(mx - 3, my - 1, K);
    pset(mx + 6, my - 2, K); pset(mx + 5, my - 1, K);
    commit();

    // Floating tiny void stars
    const sp = (t % 24) / 24;
    gset(cx + 18, cy + 12 - Math.round(sp * 5), C);
    gset(cx - 19, cy - 10 + Math.round(sp * 4), P);
  
    return flush();
  };
})();
return voidboss_16bit;
},
function(){
const paladin_16bit = (() => {
  // 聖騎士　12fps・48コマ
  const _S = 72;
  const _N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = img.data;
  const _PAL = [[0,0,0],[37,23,40],[255,254,253],[232,239,249],[184,200,223],[126,147,181],[77,93,125],[217,152,30],[255,211,84],[255,244,168],[40,104,212],[94,160,255],[230,184,92],[184,130,46],[255,234,158],[255,218,179],[230,165,126],[255,138,128]];
  const K=1,W=2,A=3,B=4,C=5,D=6,G=7,Y=8,y=9,U=10,u=11,H=12,h=13,L=14,F=15,f=16,P=17;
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
    const blink = (t >= 20 && t <= 22);
    const cx = 37, hy = 27 + breath;

    // 1. White cape with gold cross emblem billowing to the left!
    poly([
      [cx - 8, 35 + breath], [cx + 7, 35 + breath],
      [cx + 6, 59], [cx - 21, 59], [cx - 22, 46]
    ], (vx, vy) => {
      if (vy > 0.88) return G;
      if (vx > 0.7) return B;
      return vx < 0.3 ? W : A;
    });
    // Crisp gold cross emblem painted onto billowing cape!
    rect(cx - 15, 42, 3, 12, Y);
    rect(cx - 18, 46, 9, 3, Y);
    rect(cx - 15, 42, 1, 12, G);
    commitWave((x, y) => {
      const f = Math.max(0, (y - 35) / 24);
      return [Math.sin(ph - f * 2.2) * f * 2.2 - f * 0.8, 0];
    });

    // 2. Armored silver-white boots & greaves (grounded y=62)
    rbox(cx + 1, 50, 8, 12, 2, (vx, vy) => vx < 0.4 ? B : C);
    rbox(cx + 1, 58, 10, 5, 1, (vx, vy) => vy < 0.4 ? A : C);
    commit();
    rbox(cx - 9, 50, 8, 12, 2, (vx, vy) => vx < 0.4 ? W : (vx > 0.7 ? C : B));
    rbox(cx - 10, 58, 11, 5, 1, (vx, vy) => vy < 0.4 ? W : (vy > 0.7 ? C : B));
    commit();

    // 3. Far gauntleted arm (empty, NO weapon!)
    cap(cx + 9, 38 + breath, cx + 12, 48 + breath, 2.8, B);
    ell(cx + 12, 49 + breath, 2.8, 2.6, C);
    commit();

    // 4. Silver-white chestplate with gold trim & cross
    poly([
      [cx - 10, 35 + breath], [cx + 9, 35 + breath],
      [cx + 8, 51], [cx - 8, 51]
    ], (vx, vy) => {
      if (vy < 0.2) return W;
      if (vy > 0.82) return C;
      return vx < 0.42 ? A : B;
    });
    // Gold cross on chest & belt
    rect(cx - 1, 38 + breath, 3, 9, Y);
    rect(cx - 4, 41 + breath, 9, 2, Y);
    rect(cx - 8, 48, 16, 3, G);
    rect(cx - 1, 47, 4, 4, y);
    commit();

    // 5. Rounded paladin shoulder pauldrons + blue tassel on shoulder!
    ell(cx + 8, 37 + breath, 4.5, 4.0, (nx, ny) => ny < -0.2 ? A : C);
    ell(cx - 9, 37 + breath, 5.0, 4.2, (nx, ny) => ny < -0.3 ? W : (ny > 0.4 ? C : B));
    pset(cx - 9, 36 + breath, Y);
    commit();
    // Blue tassel hanging from chest brooch!
    const tsw = Math.round(Math.sin(ph) * 1.2);
    cap(cx - 4, 40 + breath, cx - 5 + tsw, 47 + breath, 1.3, U);
    pset(cx - 5 + tsw, 48 + breath, u);
    pset(cx - 4 + tsw, 48 + breath, U);
    commit();

    // 6. Near armored arm
    cap(cx - 10, 39 + breath, cx - 12, 49 + breath, 3.0, (pu, pd, dx) => dx < -0.5 ? W : B);
    ell(cx - 12, 50 + breath, 3.0, 2.7, A);
    commit();

    // 7. Cute chibi head (NO helmet!) with short golden hair & blue ribbon-tassel accent!
    ell(cx, hy, 11.4, 9.8, (nx, ny) => ny < -0.4 ? W : (nx > 0.65 || ny > 0.65 ? f : F));
    ell(cx - 11, hy + 1, 2.2, 2.8, F);
    commit();
    chibiEyes(cx + 2, hy + 2, blink, U, u, K, P, 1);
    // Short neat blond hair
    ell(cx - 1, hy - 6.4, 12.2, 6.2, (nx, ny) => ny < -0.35 && nx < 0.25 ? L : (ny < 0.1 ? H : h));
    poly([[cx - 13, hy - 4], [cx - 11, hy + 3], [cx - 7, hy - 4]], h);
    poly([[cx - 7, hy - 6], [cx - 4, hy - 1], [cx - 1, hy - 6]], H);
    poly([[cx - 2, hy - 6], [cx + 2, hy - 1], [cx + 5, hy - 6]], L);
    poly([[cx + 5, hy - 6], [cx + 9, hy - 2], [cx + 12, hy - 5]], h);
    for (let i = -5; i <= 2; i++) pset(cx + i, hy - 8, L);
    // Blue tassel hair-ornament on left ear side!
    ell(cx - 10, hy - 5, 2.2, 2.0, u);
    cap(cx - 11, hy - 3, cx - 14 + tsw, hy + 4, 1.3, U);
    commit();
  
    return flush();
  };
})();
return paladin_16bit;
},
function(){
const assassin_16bit = (() => {
  // 暗殺者　12fps・48コマ
  const _S = 72;
  const _N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = img.data;
  const _PAL = [[0,0,0],[18,13,26],[255,254,253],[31,27,43],[51,45,69],[83,75,110],[127,118,161],[153,26,46],[217,43,63],[255,105,120],[242,204,176],[199,151,121]];
  const K=1,W=2,B=3,D=4,M=5,A=6,R=7,E=8,C=9,F=10,f=11;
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

    const dip = Math.round((0.5 - 0.5 * Math.cos(ph * 2)) * 2.4);
    const blink = t >= 30 && t <= 32;
    const cx = 37, hy = 29 + dip;

    // 1. Trailing red neck scarf tail swaying behind left!
    poly([
      [cx - 6, hy + 8], [cx - 31, hy + 11], [cx - 34, hy + 18], [cx - 12, hy + 15], [cx - 5, hy + 12]
    ], (vx, vy) => vy < 0.35 ? C : (vx < 0.4 ? R : E));
    commitWave((x, y) => {
      const f = Math.max(0, (cx - 6 - x) / 20);
      return [0, Math.sin(ph - f * 2.6) * f * 3.0];
    });

    // 2. Low crouched shinobi legs (grounded y=61!)
    // Back leg
    cap(cx + 4, 48 + Math.round(dip * 0.5), cx + 12, 54, 3.6, B);
    cap(cx + 12, 54, cx + 10, 60, 3.2, D);
    rbox(cx + 7, 58, 10, 4, 1, B);
    commit();
    // Front crouched leg
    cap(cx - 5, 48 + Math.round(dip * 0.5), cx - 12, 54, 3.9, D);
    cap(cx - 12, 54, cx - 9, 60, 3.5, B);
    rbox(cx - 12, 58, 11, 5, 1, (vx, vy) => vy < 0.35 ? M : B);
    // Red shin tie
    rect(cx - 12, 55, 7, 2, E);
    commit();

    // 3. Far bent arm (ready stance, NO weapons!)
    cap(cx + 8, 39 + dip, cx + 14, 44 + dip, 2.7, D);
    ell(cx + 14, 45 + dip, 2.8, 2.5, B);
    commit();

    // 4. Sleek black torso with vivid red waist sash!
    poly([
      [cx - 9, 36 + dip], [cx + 9, 36 + dip],
      [cx + 10, 51 + Math.round(dip * 0.5)], [cx - 10, 51 + Math.round(dip * 0.5)]
    ], (vx, vy) => vx < 0.35 ? M : (vx > 0.72 ? B : D));
    // Red diagonal sash & waist belt!
    rect(cx - 10, 46 + Math.round(dip * 0.5), 20, 4, E);
    line(cx - 10, 46 + Math.round(dip * 0.5), cx + 10, 46 + Math.round(dip * 0.5), C);
    line(cx - 7, 38 + dip, cx + 7, 45 + dip, R);
    commit();

    // 5. Near crouched arm
    cap(cx - 8, 39 + dip, cx - 13, 47 + dip, 3.0, (pu, pd, dx) => dx < -0.5 ? M : D);
    ell(cx - 12, 48 + dip, 3.0, 2.6, B);
    rect(cx - 14, 44 + dip, 6, 2, E);
    commit();

    // 6. Deep black pointed hood & shadowed face with sharp eyes + black cloth mask!
    poly([
      [cx - 14, hy + 8], [cx - 15, hy - 5], [cx - 6, hy - 14],
      [cx + 9, hy - 11], [cx + 13, hy - 2], [cx + 12, hy + 9], [cx, hy + 11]
    ], (vx, vy) => {
      if (vy < 0.25 && vx < 0.55) return M;
      if (vy < 0.45 && vx < 0.35) return A;
      return vx > 0.7 ? B : D;
    });
    // Dark recessed face opening
    ell(cx + 2, hy + 1, 8.6, 7.6, (nx, ny) => ny < -0.1 ? F : f);
    // Black cloth mask covering lower face/mouth!
    poly([[cx - 7, hy + 2], [cx + 11, hy + 2], [cx + 10, hy + 9], [cx - 5, hy + 9]],
      (vx, vy) => vy < 0.3 ? D : B);
    // Crisp hood front overhang edge
    line(cx - 7, hy - 4, cx + 9, hy - 4, B);
    commit();

    // Sharp intense eyes blinking!
    if (blink) {
      for (const ex of [cx - 3, cx - 2, cx - 1, cx + 4, cx + 5, cx + 6]) gset(ex, hy, K);
    } else {
      rect(cx - 3, hy - 1, 4, 3, K); gset(cx - 1, hy - 1, W); gset(cx - 2, hy + 1, C);
      rect(cx + 4, hy - 1, 3, 3, K); gset(cx + 5, hy - 1, W); gset(cx + 5, hy + 1, C);
      // Fierce angled brows
      line(cx - 4, hy - 3, cx, hy - 1, K);
      line(cx + 3, hy - 1, cx + 7, hy - 3, K);
    }
  
    return flush();
  };
})();
return assassin_16bit;
},
function(){
const summoner_16bit = (() => {
  // 召喚士　12fps・48コマ
  const _S = 72;
  const _N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = img.data;
  const _PAL = [[0,0,0],[37,23,40],[255,254,253],[232,240,252],[184,204,235],[122,152,201],[40,94,184],[90,155,255],[28,60,120],[217,152,30],[255,211,84],[74,48,77],[117,78,122],[255,218,179],[230,165,126],[255,138,128],[217,251,255]];
  const K=1,W=2,A=3,B=4,C=5,U=6,u=7,d=8,G=9,Y=10,H=11,h=12,F=13,f=14,P=15,L=16;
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

    const bob = Math.sin(ph) * 2.0;
    const blink = t >= 22 && t <= 24;
    const cx = 33, hy = 25;

    // 1. Long flowing back hair
    poly([
      [cx - 13, hy - 2], [cx + 8, hy - 2], [cx + 7, hy + 20],
      [cx - 12, hy + 22], [cx - 15, hy + 10]
    ], (vx, vy) => vy < 0.3 ? h : H);
    commitWave((x, y) => {
      const f = Math.max(0, (y - hy) / 22);
      return [Math.sin(ph - f * 2) * f * 1.4, 0];
    });

    // 2. Small boots peeking beneath robe (y=61)
    rbox(cx - 8, 57, 8, 5, 2, d);
    rbox(cx + 1, 57, 8, 5, 2, d);
    commit();

    // 3. Long white & blue ceremonial robe (swaying hem!)
    poly([
      [cx - 9, 34], [cx + 9, 34],
      [cx + 14, 59], [cx + 4, 60], [cx - 14, 59], [cx - 16, 48]
    ], (vx, vy) => {
      if (vy > 0.87) return G;
      if (vy > 0.72) return vx > 0.65 ? d : U;
      if (vx > 0.68) return C;
      return vx < 0.3 ? W : A;
    });
    // Center ceremonial blue stole with gold diamond
    rect(cx - 3, 35, 7, 22, U);
    rect(cx - 2, 35, 3, 21, u);
    pset(cx, 43, Y); pset(cx - 1, 44, Y); pset(cx + 1, 44, Y); pset(cx, 45, G);
    // Gold sash
    rect(cx - 10, 44, 20, 2, Y);
    commitWave((x, y) => {
      const f = Math.max(0, (y - 34) / 26);
      return [Math.sin(ph - f * 2.2) * f * 1.8, 0];
    });

    // 4. Outstretched front arm & hand summoning the floating white orb!
    cap(cx + 6, 37, cx + 19, 39, 3.0, (pu, pd, dx, dy) => dy < -0.5 ? W : (dy > 0.8 ? C : A));
    // Flared blue sleeve cuff
    rbox(cx + 12, 36, 4, 7, 1, U);
    ell(cx + 20, 38, 2.8, 2.5, (nx, ny) => ny < 0 ? F : f);
    commit();

    // 5. Floating small white light orb above hand!
    const oy = 26 + Math.round(bob);
    const ox = cx + 21;
    ell(ox, oy, 5.2, 5.2, (nx, ny, nd) => nd < 0.35 ? W : (nd < 0.72 ? L : u));
    commit(U);
    if (t % 12 < 6) sparkle(ox, oy, 4, W, L);
    else sparkle(ox + 2, oy - 3, 2, W, L);

    // 6. Near tucked arm
    cap(cx - 8, 37, cx - 12, 46, 2.8, (pu, pd, dx) => dx < -0.5 ? W : B);
    ell(cx - 12, 47, 2.5, 2.3, F);
    commit();

    // 7. Chibi serene face + gold forehead circlet!
    ell(cx, hy, 11.4, 9.8, (nx, ny) => ny < -0.4 ? W : (nx > 0.65 || ny > 0.65 ? f : F));
    commit();
    chibiEyes(cx + 2, hy + 2, blink, U, u, K, P, 1);
    // Plum bangs
    ell(cx - 1, hy - 6.4, 12.2, 6.2, (nx, ny) => ny < -0.3 ? h : H);
    poly([[cx - 12, hy - 4], [cx - 10, hy + 3], [cx - 7, hy - 4]], h);
    poly([[cx - 6, hy - 6], [cx - 3, hy - 1], [cx + 1, hy - 6]], h);
    poly([[cx + 2, hy - 6], [cx + 6, hy - 1], [cx + 10, hy - 5]], H);
    // Gold forehead circlet with tiny blue gem!
    rect(cx - 10, hy - 6, 20, 2, Y);
    pset(cx + 2, hy - 5, u); pset(cx + 2, hy - 6, W);
    commit();
  
    return flush();
  };
})();
return summoner_16bit;
},
function(){
const necromancer_16bit = (() => {
  // ネクロマンサー　12fps・48コマ
  const _S = 72;
  const _N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = img.data;
  const _PAL = [[0,0,0],[20,12,31],[255,254,253],[34,24,51],[58,40,87],[98,66,143],[157,104,224],[232,228,218],[176,170,156],[201,212,235],[141,158,194],[66,245,158],[184,255,218]];
  const K=1,W=2,B=3,D=4,M=5,U=6,A=7,a=8,F=9,f=10,C=11,c=12;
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

    const raise = Math.round(Math.sin(ph) * 2.4);
    const glow = 0.5 + 0.5 * Math.sin(ph * 2);
    const cx = 36, hy = 26;

    // 1. Long tattered black-purple cloak swaying at hem
    poly([
      [cx - 11, 35], [cx + 10, 35],
      [cx + 16, 61], [cx + 9, 59], [cx + 3, 62],
      [cx - 3, 59], [cx - 10, 62], [cx - 18, 59], [cx - 16, 48]
    ], (vx, vy) => {
      if (vy > 0.85) return B;
      if (vx < 0.3 && vy < 0.7) return M;
      return vx > 0.7 ? B : D;
    });
    commitWave((x, y) => {
      const f = Math.max(0, (y - 35) / 26);
      return [Math.sin(ph - f * 2.5) * f * 2.4, 0];
    });

    // 2. Bone ornament collar across shoulders!
    for (const [bx, by] of [[cx - 9, 36], [cx - 4, 38], [cx + 1, 39], [cx + 6, 38], [cx + 10, 36]]) {
      ell(bx, by, 3.0, 2.3, (nx, ny) => ny < -0.2 ? A : a);
    }
    // Tiny center skull pendant
    ell(cx + 1, 41, 3.0, 2.8, A);
    pset(cx, 41, K); pset(cx + 2, 41, K);
    commit();

    // 3. Raised gesturing pale hand (NO staff!)
    cap(cx + 7, 39, cx + 17, 35 + raise, 3.0, D);
    ell(cx + 18, 34 + raise, 3.0, 2.6, (nx, ny) => ny < 0 ? F : f);
    commit();
    // Eerie tiny soul wisp above raised hand
    if (glow > 0.35) sparkle(cx + 19, 27 + raise, glow > 0.7 ? 2 : 1, c, C);

    // 4. Near draped sleeve arm
    cap(cx - 9, 38, cx - 14, 48, 3.2, M);
    ell(cx - 14, 49, 2.7, 2.4, f);
    commit();

    // 5. Deep pointed black-purple hood enclosing pale bluish face!
    poly([
      [cx - 15, hy + 10], [cx - 16, hy - 5], [cx - 7, hy - 15],
      [cx + 10, hy - 12], [cx + 14, hy - 2], [cx + 13, hy + 10], [cx, hy + 12]
    ], (vx, vy) => {
      if (vy < 0.25 && vx < 0.5) return U;
      if (vy < 0.45 && vx < 0.35) return M;
      return vx > 0.68 ? B : D;
    });
    // Deep shadowed interior opening + pale bluish face peeking
    ell(cx + 2, hy + 2, 8.2, 7.6, (nx, ny) => ny < -0.45 ? B : (nx > 0.55 || ny > 0.65 ? f : F));
    // Soft deep hood brow shadow over top of face
    poly([[cx - 8, hy - 5], [cx + 11, hy - 5], [cx + 9, hy - 2], [cx - 6, hy - 2]], B);
    commit();

    // Fierce glowing emerald eyes with crisp dark sockets under hood! (gset directly onto grid!)
    for (const [ex, ew] of [[cx - 4, 4], [cx + 4, 3]]) {
      for (let dy = -1; dy <= 2; dy++) for (let dx = -1; dx <= ew; dx++) gset(ex + dx, hy + dy, K);
      for (let dy = 0; dy <= 1; dy++) for (let dx = 0; dx < ew; dx++) gset(ex + dx, hy + dy, glow > 0.5 ? c : C);
      gset(ex + 1, hy, W);
    }
    // Faint grim line mouth
    gset(cx + 1, hy + 5, K); gset(cx + 2, hy + 5, K);
  
    return flush();
  };
})();
return necromancer_16bit;
},
function(){
const dancer_16bit = (() => {
  // 踊り子　12fps・48コマ
  const _S = 72;
  const _N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = img.data;
  const _PAL = [[0,0,0],[37,23,40],[255,254,253],[153,21,45],[230,44,66],[255,112,120],[217,152,30],[255,211,84],[255,244,168],[32,178,170],[117,240,230],[43,27,54],[82,52,105],[247,197,159],[207,142,99],[255,138,128]];
  const K=1,W=2,R=3,E=4,C=5,G=6,Y=7,y=8,T=9,q=10,H=11,h=12,F=13,f=14,P=15;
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

    const sway = Math.sin(ph) * 2.0;
    const armLift = Math.round(Math.sin(ph) * 3.0);
    const blink = t >= 18 && t <= 20;
    const cx = 37 + Math.round(sway * 0.6), hy = 25;

    // 1. Flowing long dark hair trailing back-left
    poly([
      [cx - 12, hy - 2], [cx + 7, hy - 2], [cx + 5, hy + 20],
      [cx - 14, hy + 24], [cx - 20, hy + 14], [cx - 16, hy + 5]
    ], (vx, vy) => vy < 0.35 ? h : H);
    commitWave((x, y) => {
      const f = Math.max(0, (y - hy) / 22);
      return [Math.sin(ph - f * 2.6 - 0.6) * f * 2.8 - f, 0];
    });

    // 2. Trailing turquoise & gold waist scarf fluttering behind!
    poly([
      [cx - 5, 44], [cx - 22, 46], [cx - 24, 57], [cx - 10, 56], [cx - 4, 49]
    ], (vx, vy) => vy > 0.8 ? Y : (vx < 0.4 ? q : T));
    commitWave((x, y) => {
      const f = Math.max(0, (cx - 4 - x) / 20);
      return [0, Math.sin(ph - f * 2.8 - 0.9) * f * 3.0];
    });

    // 3. Cute dancer legs & gold anklets (y=61)
    cap(cx + 3, 50, cx + 6, 58, 2.7, F);
    ell(cx + 7, 60, 3.8, 2.2, E);
    pset(cx + 5, 57, Y);
    commit();
    cap(cx - 3, 50, cx - 2, 58, 2.9, (pu, pd, dx) => dx < -0.5 ? F : f);
    ell(cx - 1, 60, 4.2, 2.4, (nx, ny) => ny < 0 ? C : E);
    pset(cx - 3, 57, Y);
    commit();

    // 4. Gracefully raised far arm!
    cap(cx + 6, 36, cx + 16, 28 - armLift, 2.1, F);
    ell(cx + 17, 27 - armLift, 2.3, 2.1, F);
    pset(cx + 14, 30 - armLift, Y); // gold bangle
    commit();

    // 5. Vivid red & gold ethnic costume!
    // Flowing flared harem skirt
    poly([
      [cx - 7, 43], [cx + 7, 43],
      [cx + 13, 55], [cx + 4, 57], [cx - 3, 55], [cx - 12, 56]
    ], (vx, vy) => {
      if (vy > 0.82) return Y;
      if (vx > 0.7) return R;
      return vx < 0.35 ? C : E;
    });
    // Gold coin belt
    rect(cx - 8, 42, 16, 3, G);
    for (let dx = -6; dx <= 6; dx += 3) pset(cx + dx, 45, y);
    // Midriff & red-gold bodice
    rect(cx - 5, 39, 10, 4, F);
    poly([[cx - 6, 34], [cx + 6, 34], [cx + 5, 40], [cx - 5, 40]],
      (vx, vy) => vy > 0.75 ? Y : (vx < 0.4 ? C : E));
    commit();

    // 6. Near graceful arm slightly lifted
    cap(cx - 6, 36, cx - 14, 38 + Math.round(armLift * 0.5), 2.1, F);
    ell(cx - 15, 38 + Math.round(armLift * 0.5), 2.3, 2.1, F);
    pset(cx - 12, 38 + Math.round(armLift * 0.5), Y);
    commit();

    // 7. Cute chibi head + gold forehead gem + smiling eyes
    ell(cx, hy, 11.2, 9.6, (nx, ny) => ny < -0.35 ? F : (nx > 0.65 || ny > 0.65 ? f : F));
    commit();
    chibiEyes(cx + 2, hy + 2, blink, T, q, K, P, 2);
    // Silky bangs + gold dancer headband
    ell(cx - 1, hy - 6.3, 12.0, 6.0, (nx, ny) => ny < -0.3 ? h : H);
    poly([[cx - 12, hy - 4], [cx - 10, hy + 3], [cx - 7, hy - 4]], h);
    poly([[cx - 6, hy - 6], [cx - 3, hy - 1], [cx + 1, hy - 6]], h);
    poly([[cx + 2, hy - 6], [cx + 6, hy - 1], [cx + 10, hy - 5]], H);
    rect(cx - 9, hy - 6, 18, 2, Y);
    pset(cx + 2, hy - 5, q);
    pset(cx - 9, hy + 2, Y); // gold hoop earring
    commit();
  
    return flush();
  };
})();
return dancer_16bit;
}
]);
