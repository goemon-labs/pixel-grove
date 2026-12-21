window.pixelBatch("2451-16bit",[
function(){
const succubus_16bit = (() => {
  // サキュバス　12fps・48コマ
  const _S = 74;
  const _N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = img.data;
  const _PAL = [[0,0,0],[37,23,40],[255,254,253],[255,217,240],[243,186,216],[207,130,170],[46,27,58],[74,41,97],[116,62,150],[165,100,212],[215,164,255],[36,20,48],[61,34,84],[99,53,138],[200,45,98],[255,102,153],[255,191,47],[255,242,138],[130,89,158]];
  const K=1,W=2,P=3,F=4,f=5,B=6,D=7,M=8,U=9,L=10,H=11,h=12,v=13,R=14,r=15,G=16,Y=17,C=18;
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

    const bob = Math.round(Math.sin(ph) * 2.4);
    const flap = Math.sin(ph * 2) * 3.2;
    const tailWag = Math.sin(ph) * 3.5;
    const blink = (t >= 20 && t <= 22) || (t >= 44 && t <= 45);
    const cx = 39, hy = 25 + bob;

    // 1. Far bat wing (back right slightly peeking)
    const fw = Math.round(flap * 0.7);
    poly([
      [cx + 3, hy + 14], [cx + 18, hy + 1 - fw], [cx + 25, hy + 7 - fw],
      [cx + 20, hy + 13 - Math.round(fw * 0.5)], [cx + 19, hy + 19],
      [cx + 13, hy + 18], [cx + 9, hy + 23], [cx + 3, hy + 20]
    ], (u, v) => v < 0.25 ? D : (u > 0.6 ? B : M));
    line(cx + 4, hy + 15, cx + 18, hy + 2 - fw, B);
    line(cx + 11, hy + 12, cx + 19, hy + 18, B);
    commit();

    // 2. Near bat wing (big left spread)
    const nw = Math.round(flap);
    poly([
      [cx - 3, hy + 15], [cx - 17, hy + 1 - nw], [cx - 28, hy + 3 - nw],
      [cx - 27, hy + 14 - Math.round(nw * 0.4)], [cx - 22, hy + 14],
      [cx - 21, hy + 23], [cx - 15, hy + 19], [cx - 11, hy + 26], [cx - 4, hy + 22]
    ], (vx, vy) => {
      if (vy < 0.22 && vx > 0.15) return L;
      if (vy > 0.72) return M;
      return vx < 0.35 ? M : U;
    });
    // Wing bone & ribs
    cap(cx - 4, hy + 14, cx - 17, hy + 2 - nw, 1.3, (pu, pd) => pd < 0.4 ? L : U);
    cap(cx - 17, hy + 2 - nw, cx - 27, hy + 4 - nw, 1.0, (pu, pd) => pd < 0.4 ? L : M);
    line(cx - 14, hy + 8 - Math.round(nw * 0.5), cx - 21, hy + 22, D);
    line(cx - 10, hy + 11, cx - 11, hy + 25, D);
    commit();

    // 3. Long swaying tail with heart tip (behind body to lower-left)
    const tx0 = cx - 4, ty0 = hy + 25;
    const tx1 = cx - 15, ty1 = hy + 34 + Math.round(tailWag * 0.4);
    const tx2 = cx - 22, ty2 = hy + 26 + Math.round(tailWag * 0.9);
    const tx3 = cx - 20, ty3 = hy + 18 + Math.round(tailWag);
    cap(tx0, ty0, tx1, ty1, 1.4, (u, d) => d < 0.45 ? M : B);
    cap(tx1, ty1, tx2, ty2, 1.2, (u, d) => d < 0.45 ? U : D);
    cap(tx2, ty2, tx3, ty3, 1.1, (u, d) => d < 0.45 ? U : D);
    // Heart tip at tx3, ty3
    const hx = tx3 - 1, hyy = ty3 - 2;
    ell(hx - 2, hyy - 1, 2.5, 2.3, (nx, ny) => ny < -0.2 ? r : R);
    ell(hx + 2, hyy - 1, 2.5, 2.3, (nx, ny) => ny < -0.2 ? r : R);
    poly([[hx - 4.4, hyy], [hx + 4.4, hyy], [hx, hyy + 5.2]], (u, v) => v > 0.65 ? R : (u < 0.45 ? r : R));
    pset(hx - 2, hyy - 2, W);
    commit();

    // 4. Floating bent legs & dark-purple boots
    // Back leg
    cap(cx + 3, hy + 23, cx + 6, hy + 31, 2.8, (u, d, dx) => dx < -0.8 ? P : F);
    ell(cx + 6, hy + 33, 3.8, 2.6, (nx, ny) => ny < -0.2 ? D : B);
    commit();
    // Front leg
    cap(cx - 2, hy + 24, cx - 1, hy + 32, 3.0, (u, d, dx) => dx < -1 ? P : (dx > 1 ? f : F));
    ell(cx - 1, hy + 35, 4.2, 2.8, (nx, ny) => ny < -0.25 ? M : (ny > 0.35 ? B : D));
    pset(cx - 2, hy + 34, U);
    commit();

    // 5. Flowing dark-purple back hair
    poly([
      [cx - 14, hy - 2], [cx + 10, hy - 2], [cx + 9, hy + 16],
      [cx + 4, hy + 14], [cx - 2, hy + 19], [cx - 10, hy + 16],
      [cx - 17, hy + 14], [cx - 15, hy + 6]
    ], (vx, vy) => vy < 0.35 ? (vy < 0.15 ? v : h) : (vx < 0.3 ? H : h));
    commitWave((x, y) => [Math.sin(ph - (y - hy) * 0.15) * Math.max(0, (y - hy) / 14) * 1.4, 0]);

    // 6. Black-purple dress torso + gold trim + back arm
    cap(cx + 6, hy + 15, cx + 10, hy + 18, 2.2, F);
    commit();
    poly([
      [cx - 6, hy + 12], [cx + 6, hy + 12], [cx + 9, hy + 25],
      [cx + 4, hy + 27], [cx - 1, hy + 24], [cx - 6, hy + 27], [cx - 10, hy + 24]
    ], (u, v) => {
      if (v > 0.85) return u < 0.45 ? Y : G;
      if (v < 0.25) return D;
      return u < 0.35 ? M : (u > 0.72 ? B : D);
    });
    // Pink heart brooch on chest
    pset(cx + 1, hy + 15, r); pset(cx + 2, hy + 15, r); pset(cx + 1, hy + 16, R);
    pset(cx - 2, hy + 12, P); pset(cx - 1, hy + 12, F); pset(cx, hy + 12, F); pset(cx + 1, hy + 12, F); pset(cx + 2, hy + 12, F);
    commit();

    // 7. Front cute arm
    cap(cx - 6, hy + 14, cx - 10, hy + 20, 2.2, (u, d, dx) => u > 0.65 ? F : (dx < 0 ? M : D));
    ell(cx - 11, hy + 21, 2.4, 2.2, (nx, ny) => ny < 0 ? P : F);
    commit();

    // 8. Small curved demon horns behind bangs
    poly([[cx - 9, hy - 8], [cx - 14, hy - 17], [cx - 5, hy - 11]], (u, v) => v < 0.35 ? C : (u < 0.4 ? D : B));
    commit();
    poly([[cx + 5, hy - 9], [cx + 10, hy - 17], [cx + 9, hy - 8]], (u, v) => v < 0.35 ? C : (u < 0.5 ? B : D));
    commit();

    // 9. Big adorable chibi head
    ell(cx, hy, 12.2, 10.6, (nx, ny) => {
      if (ny < -0.55 && nx < 0.2) return P;
      if (nx > 0.68 || ny > 0.65) return f;
      return nx < -0.1 ? P : F;
    });
    // Cute small ear
    ell(cx - 11.5, hy + 1.5, 2.3, 3.0, F);
    commit();

    // 10. Eyes & mischievous cute smile
    chibiEyes(cx + 2, hy + 2, blink, R, r, K, r, 1);

    // 11. Fluffy dark-purple bangs & top hair (clear of eyes!)
    ell(cx - 1, hy - 6.8, 12.8, 6.4, (nx, ny) => {
      if (ny < -0.4 && nx < 0.3 && nx > -0.55) return v;
      if (ny < -0.05) return h;
      return H;
    });
    // Cute side-framing locks & short forehead bangs
    poly([[cx - 13, hy - 5], [cx - 11, hy + 5], [cx - 7, hy - 4]], h);
    poly([[cx - 7, hy - 7], [cx - 4, hy - 2], [cx - 1, hy - 7]], v);
    poly([[cx - 2, hy - 7], [cx + 2, hy - 1], [cx + 4, hy - 7]], h);
    poly([[cx + 5, hy - 7], [cx + 9, hy - 1], [cx + 12, hy - 5]], H);
    // Hair shine bar
    for (let i = -6; i <= 2; i++) pset(cx + i, hy - 9 + (i === -6 || i === 2 ? 1 : 0), L);
    commit();

    // Tiny floating heart-sparkle near right
    const sp = (t % 24) / 24;
    const sx = cx + 17, sy = hy - 5 - Math.round(sp * 4);
    if (sp < 0.8) {
      gset(sx, sy, r);
      if (sp < 0.5) { gset(sx - 1, sy - 1, r); gset(sx + 1, sy - 1, r); gset(sx, sy + 1, R); }
    }
  
    return flush();
  };
})();
return succubus_16bit;
},
function(){
const mechdrone_16bit = (() => {
  // メカドローン　12fps・48コマ
  const _S = 68;
  const _N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = img.data;
  const _PAL = [[0,0,0],[37,23,40],[255,254,253],[220,230,244],[178,194,217],[124,143,174],[77,92,120],[57,66,86],[230,46,61],[255,110,117],[143,25,40],[31,136,240],[105,210,255],[214,248,255],[255,191,47]];
  const K=1,W=2,A=3,B=4,C=5,D=6,M=7,R=8,r=9,d=10,U=11,u=12,L=13,G=14;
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
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    const thrLen = 8 + Math.round(Math.sin(ph * 4) * 3);
    const cx = 33, cy = 29 + bob;

    // 1. Blue thruster flame underneath (animated pulse)
    poly([
      [cx - 6, cy + 16], [cx + 6, cy + 16],
      [cx + 3, cy + 18 + Math.round(thrLen * 0.6)],
      [cx, cy + 18 + thrLen],
      [cx - 3, cy + 18 + Math.round(thrLen * 0.6)]
    ], (u, v) => v < 0.35 ? L : (v < 0.72 ? u > 0.3 && u < 0.7 ? u : U : U));
    // Actually avoid variable shadowing 'u' -> draw explicitly
    clr();
    for (let j = 0; j <= thrLen; j++) {
      const f = j / Math.max(1, thrLen);
      const hw = Math.round((1 - f) * 5.2);
      for (let i = -hw; i <= hw; i++) {
        const c = f < 0.32 && Math.abs(i) <= 3 ? L : (f < 0.68 && Math.abs(i) <= 2 ? u : U);
        pset(cx + i, cy + 17 + j, c);
      }
    }
    commit(U);

    // 2. Nozzle housing underneath sphere
    rbox(cx - 7, cy + 12, 14, 6, 2, (vx, vy) => vy > 0.6 ? M : (vx < 0.3 ? C : D));
    commit();

    // 3. Far mini-wing (behind right-top)
    poly([[cx + 4, cy - 8], [cx + 12, cy - 17], [cx + 17, cy - 16], [cx + 11, cy - 5]],
      (vx, vy) => vy < 0.3 ? B : C);
    commit();

    // 4. Main white-grey spherical hull
    ell(cx, cy, 17, 16, (nx, ny, d) => {
      if (d < 0.36 && nx < 0.05 && ny < 0.05) return W;
      if (ny < -0.25 && nx < 0.35) return A;
      if (nx > 0.55 || ny > 0.55) return C;
      if (ny > 0.3 || nx > 0.25) return B;
      return A;
    });
    // Equatorial seam stripe
    for (let x = cx - 16; x <= cx + 16; x++) {
      const dy = Math.round(Math.sin((x - (cx - 16)) / 32 * Math.PI) * 1.8);
      pset(x, cy + dy + 2, D);
      if (Math.abs(x - cx) < 15) pset(x, cy + dy + 3, B);
    }
    // Lower dark panel arc
    for (let x = cx - 11; x <= cx + 11; x++) {
      pset(x, cy + 9, C);
      pset(x, cy + 10, D);
    }
    // Tiny top antenna nub
    cap(cx - 5, cy - 15, cx - 8, cy - 22, 1.2, C);
    ell(cx - 8, cy - 22, 1.9, 1.9, pulse > 0.5 ? r : R);
    commit();

    // 5. Recessed front visor housing & glowing red cyclops lens (facing right)
    ell(cx + 8, cy - 1, 7.5, 8.2, (nx, ny) => nx < -0.2 && ny < -0.2 ? C : M);
    ell(cx + 9, cy - 1, 5.4, 5.8, (nx, ny, nd) => {
      if (nd < 0.18) return pulse > 0.45 ? W : r;
      if (nd < 0.55) return r;
      return (nx > 0.2 || ny > 0.2) ? (nd > 0.8 ? d : R) : R;
    });
    commitRaw();
    // Crisp dark ring around visor
    ell(cx + 9, cy - 1, 5.6, 6.0, () => 0); // no-op, draw lens highlight cleanly
    gset(cx + 7, cy - 3, W);
    gset(cx + 8, cy - 3, W);
    gset(cx + 7, cy - 2, pulse > 0.5 ? W : r);
    // Bright glow pixel on front when pulsing
    if (pulse > 0.65) {
      gset(cx + 15, cy - 1, r);
      gset(cx + 9, cy - 1, W);
      gset(cx + 10, cy - 1, W);
      gset(cx + 9, cy, r);
    }

    // 6. Near side mini-wing (left side angled sleekly back)
    poly([
      [cx - 3, cy - 4], [cx - 21, cy - 14], [cx - 24, cy - 11],
      [cx - 17, cy + 1], [cx - 5, cy + 4]
    ], (vx, vy) => {
      if (vy < 0.22) return W;
      if (vy < 0.55) return A;
      return vx < 0.4 ? C : B;
    });
    // Wing blue accent stripe
    line(cx - 19, cy - 9, cx - 7, cy - 1, U);
    line(cx - 18, cy - 8, cx - 8, cy, u);
    // Side turbine hinge
    ell(cx - 5, cy + 1, 3.6, 3.6, (nx, ny) => ny < 0 ? C : D);
    pset(cx - 5, cy + 1, A);
    commit();

    // Small exhaust ring sparkle
    if (t % 12 < 6) gset(cx - 6, cy + 20 + Math.round(thrLen * 0.4), u);
    else gset(cx + 5, cy + 19 + Math.round(thrLen * 0.5), L);
  
    return flush();
  };
})();
return mechdrone_16bit;
},
function(){
const autoturret_16bit = (() => {
  // 砲台タレット　12fps・48コマ
  const _S = 68;
  const _N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = img.data;
  const _PAL = [[0,0,0],[37,23,40],[255,254,253],[198,209,224],[148,163,184],[100,116,139],[64,75,94],[45,51,64],[76,85,104],[217,38,56],[255,102,112],[128,19,32],[242,184,48]];
  const K=1,W=2,A=3,B=4,C=5,D=6,M=7,m=8,R=9,r=10,d=11,G=12;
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

    const tilt = Math.sin(ph) * 2.6;
    const blinkOn = (t % 24) < 10;
    const cx = 29, by = 32;

    // 1. Tripod legs (NO ground shadow)
    // Back leg
    cap(cx + 2, by + 5, cx + 14, by + 23, 2.4, (u, d, dx) => dx < 0 ? C : D);
    rbox(cx + 11, by + 22, 8, 4, 1, (vx, vy) => vy < 0.4 ? C : D);
    commit();
    // Front right leg
    cap(cx + 4, by + 6, cx + 9, by + 26, 2.7, (u, d, dx) => dx < -0.5 ? B : (dx > 0.8 ? D : C));
    rbox(cx + 5, by + 24, 9, 4, 1, (vx, vy) => vy < 0.4 ? B : D);
    commit();
    // Left brace leg
    cap(cx - 2, by + 6, cx - 17, by + 24, 2.9, (u, d, dx) => dx < -0.5 ? A : (dx > 0.8 ? D : B));
    rbox(cx - 22, by + 22, 9, 4, 1, (vx, vy) => vy < 0.4 ? B : D);
    commit();

    // Central pivot collar
    rbox(cx - 9, by + 2, 18, 7, 2, (vx, vy) => vy < 0.35 ? A : (vy > 0.7 ? D : C));
    pset(cx - 4, by + 5, G); pset(cx + 4, by + 5, G);
    commit();

    // 2. Twin black barrels (tilting smoothly up/down, NO muzzle flash!)
    const ty = Math.round(tilt);
    // Far barrel (upper)
    cap(cx + 9, by - 9, cx + 28, by - 9 + ty, 2.4, (u, d, dx, dy) => dy < -0.8 ? m : M);
    rbox(cx + 27, by - 12 + ty, 4, 6, 1, (vx, vy) => vy < 0.4 ? C : M);
    commit();
    // Near barrel (lower)
    cap(cx + 10, by - 2, cx + 30, by - 2 + ty, 2.7, (u, d, dx, dy) => dy < -0.9 ? B : (dy > 0.9 ? M : m));
    rbox(cx + 28, by - 5 + ty, 4, 6, 1, (vx, vy) => vy < 0.4 ? A : M);
    commit();

    // 3. Red targeting sensor dome on top
    rbox(cx - 8, by - 20, 11, 7, 2, (vx, vy) => vy < 0.35 ? B : (vx > 0.7 ? D : C));
    ell(cx + 1, by - 17, 3.8, 3.4, (nx, ny) => {
      if (!blinkOn) return nx < 0 && ny < 0 ? R : d;
      return nx < -0.1 && ny < -0.1 ? W : (nx < 0.3 ? r : R);
    });
    if (blinkOn) {
      gset(cx + 6, by - 17, r);
      gset(cx + 2, by - 21, r);
    }
    commit();

    // 4. Armored turret head housing
    poly([
      [cx - 14, by - 12], [cx + 8, by - 14], [cx + 14, by - 8],
      [cx + 14, by + 2], [cx + 7, by + 6], [cx - 12, by + 6], [cx - 16, by - 3]
    ], (vx, vy) => {
      if (vy < 0.22) return A;
      if (vy > 0.76) return D;
      if (vx > 0.7) return C;
      return B;
    });
    // Panel seam & ammo box rivets
    rect(cx - 11, by - 6, 11, 7, D);
    rect(cx - 10, by - 5, 9, 5, C);
    pset(cx - 9, by - 4, A); pset(cx - 3, by - 4, A);
    pset(cx - 9, by - 2, D); pset(cx - 3, by - 2, D);
    // Front shield plate
    rbox(cx + 4, by - 11, 8, 12, 2, (vx, vy) => vy < 0.3 ? A : C);
    commit();

    // Extra glowing sensor ping pixel outside when active
    if (blinkOn && (t % 12) < 6) sparkle(cx + 5, by - 19, 1, W, r);
  
    return flush();
  };
})();
return autoturret_16bit;
},
function(){
const cyberhound_16bit = (() => {
  // サイバー番犬　12fps・48コマ
  const _S = 72;
  const _N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = img.data;
  const _PAL = [[0,0,0],[37,23,40],[255,254,253],[38,43,56],[60,68,89],[89,99,125],[149,165,189],[204,216,235],[0,168,232],[72,229,255],[212,252,255],[255,66,89]];
  const K=1,W=2,B=3,D=4,M=5,S=6,A=7,C=8,c=9,L=10,R=11;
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

    const bob = Math.round(Math.sin(ph) * 1.8);
    const scan = Math.sin(ph * 2); // -1..1visor light scan
    const bx = 34, by = 38 + bob;

    // 1. Angular silver whip tail
    cap(bx - 16, by - 2, bx - 24, by - 10 - Math.round(Math.sin(ph) * 2), 1.6, S);
    cap(bx - 24, by - 10 - Math.round(Math.sin(ph) * 2), bx - 27, by - 15, 1.1, A);
    commit();

    // 2. Far legs (fixed paws at floor y=57)
    cap(bx - 12, by + 2, bx - 17, 47, 2.8, D);
    cap(bx - 17, 47, bx - 15, 56, 2.4, B);
    rbox(bx - 18, 54, 7, 4, 1, D);
    commit();
    cap(bx + 7, by + 1, bx + 11, 47, 2.7, D);
    cap(bx + 11, 47, bx + 14, 56, 2.2, B);
    rbox(bx + 11, 54, 7, 4, 1, D);
    commit();

    // 3. Sleek mechanical torso (angled low aggressive crouch)
    poly([
      [bx - 18, by - 5], [bx + 3, by - 8], [bx + 14, by - 4],
      [bx + 13, by + 7], [bx + 1, by + 7], [bx - 13, by + 5], [bx - 18, by + 2]
    ], (vx, vy) => {
      if (vy < 0.22) return A;
      if (vy < 0.48) return vx > 0.4 ? S : M;
      return vy > 0.78 ? B : D;
    });
    // Silver rib/armor slits
    for (const sx of [-9, -4, 1]) {
      line(bx + sx, by - 3, bx + sx - 2, by + 3, B);
      line(bx + sx + 1, by - 3, bx + sx - 1, by + 3, A);
    }
    // Glowing power core dot on flank
    pset(bx - 1, by, C); pset(bx, by, c);
    commit();

    // 4. Near hind leg (angular knee joint!)
    cap(bx - 10, by + 2, bx - 15, 48, 3.4, (u, d, dx) => dx < -0.5 ? S : M);
    ell(bx - 14, 48, 3.2, 3.2, (nx, ny) => ny < 0 ? A : D);
    cap(bx - 14, 48, bx - 10, 56, 2.8, (u, d, dx) => dx < 0 ? M : B);
    rbox(bx - 13, 54, 8, 5, 1, (vx, vy) => vy < 0.4 ? S : B);
    pset(bx - 14, 48, C);
    commit();

    // 5. Near front leg (planted angular hound paw)
    cap(bx + 6, by + 1, bx + 9, 46, 3.1, (u, d, dx) => dx < -0.5 ? A : M);
    ell(bx + 9, 46, 3.0, 3.0, (nx, ny) => ny < 0 ? A : D);
    cap(bx + 9, 46, bx + 11, 56, 2.6, (u, d, dx) => dx < 0 ? M : B);
    rbox(bx + 8, 54, 8, 5, 1, (vx, vy) => vy < 0.4 ? S : B);
    pset(bx + 9, 46, C);
    commit();

    // 6. Angular armored head + pointed mechanical ears + glowing cyan visor
    const hx = bx + 16, hy = by - 9;
    // Pointed ear (back)
    poly([[hx - 5, hy - 5], [hx - 7, hy - 14], [hx, hy - 7]], M);
    commit();
    // Neck collar
    rbox(bx + 6, by - 9, 10, 10, 2, (vx, vy) => vy < 0.35 ? S : D);
    commit();
    // Snout/skull
    poly([
      [hx - 7, hy - 6], [hx + 3, hy - 7], [hx + 12, hy - 1],
      [hx + 11, hy + 5], [hx + 2, hy + 6], [hx - 6, hy + 4]
    ], (vx, vy) => {
      if (vy < 0.28) return A;
      if (vy > 0.72) return B;
      return vx < 0.45 ? M : D;
    });
    // Jaw seam
    line(hx + 1, hy + 3, hx + 11, hy + 3, K);
    // Pointed ear (near)
    poly([[hx - 7, hy - 4], [hx - 12, hy - 15], [hx - 2, hy - 6]], (vx, vy) => vx < 0.4 ? A : S);
    commit();

    // Glowing cyan visor band across face with scanning bright dot!
    const scanX = Math.round(scan * 4);
    for (let x = hx - 2; x <= hx + 8; x++) {
      gset(x, hy - 2, C);
      gset(x, hy - 1, c);
      gset(x, hy, C);
    }
    const sx = Math.max(hx - 1, Math.min(hx + 7, hx + 3 + scanX));
    gset(sx - 1, hy - 1, c);
    gset(sx, hy - 1, L);
    gset(sx + 1, hy - 1, L);
    gset(sx, hy - 2, L);
    gset(sx, hy, c);
  
    return flush();
  };
})();
return cyberhound_16bit;
},
function(){
const combatmech_16bit = (() => {
  // 戦闘メカ　12fps・48コマ
  const _S = 72;
  const _N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = img.data;
  const _PAL = [[0,0,0],[37,23,40],[255,254,253],[168,189,214],[114,137,166],[76,95,122],[48,61,82],[38,41,54],[83,89,110],[224,40,60],[255,110,120],[255,191,47]];
  const K=1,W=2,A=3,B=4,C=5,D=6,M=7,m=8,R=9,r=10,Y=11;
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

    const dip = Math.round((0.5 - 0.5 * Math.cos(ph * 2)) * 2.4); // knee crouch & return
    const glow = 0.5 + 0.5 * Math.sin(ph * 2);
    const cx = 34, ty = 29 + dip;

    // 1. Far arm twin cannon (right edge)
    rbox(cx + 12, ty + 2, 10, 10, 2, (vx, vy) => vy < 0.35 ? B : D);
    rbox(cx + 21, ty + 3, 9, 3, 1, m);
    rbox(cx + 21, ty + 8, 9, 3, 1, M);
    if (glow > 0.6) { pset(cx + 28, ty + 4, r); pset(cx + 28, ty + 9, r); }
    commit();

    // 2. Chunky bipedal legs (feet anchored at y=60!)
    // Far leg
    cap(cx + 6, ty + 16, cx + 10, 52, 4.2, (u, d, dx) => dx < -0.5 ? B : D);
    rbox(cx + 6, 53, 12, 7, 2, (vx, vy) => vy < 0.35 ? B : D);
    commit();
    // Near leg
    cap(cx - 5, ty + 16, cx - 8, 52, 4.8, (u, d, dx) => dx < -1 ? A : (dx > 1 ? D : B));
    // Knee guard
    rbox(cx - 10, 44 + Math.round(dip * 0.5), 9, 6, 1, (vx, vy) => vy < 0.35 ? A : C);
    rbox(cx - 13, 54, 14, 7, 2, (vx, vy) => vy < 0.35 ? A : (vy > 0.7 ? D : C));
    commit();

    // 3. Pelvis block
    rbox(cx - 8, ty + 13, 18, 7, 2, (vx, vy) => vy < 0.4 ? C : D);
    pset(cx - 1, ty + 16, Y); pset(cx + 1, ty + 16, Y);
    commit();

    // 4. Bulky grey-blue armored torso + raised head visor block
    poly([
      [cx - 13, ty - 7], [cx + 10, ty - 7], [cx + 16, ty],
      [cx + 14, ty + 14], [cx - 12, ty + 14], [cx - 16, ty + 3]
    ], (vx, vy) => {
      if (vy < 0.22) return A;
      if (vy > 0.78) return D;
      if (vx > 0.72) return C;
      return B;
    });
    // Distinct sensor head dome on top!
    rbox(cx - 8, ty - 17, 19, 12, 3, (vx, vy) => vy < 0.28 ? A : (vx > 0.72 ? C : B));
    rbox(cx - 1, ty - 14, 11, 6, 1, M);
    for (let x = cx + 1; x <= cx + 8; x++) {
      pset(x, ty - 12, glow > 0.5 ? r : R);
      pset(x, ty - 11, R);
    }
    pset(cx + 5, ty - 12, glow > 0.55 ? W : r);
    // Hazard yellow stripe on chest
    for (let x = cx - 4; x <= cx + 8; x += 4) {
      line(x, ty + 6, x + 1, ty + 9, Y);
    }
    // Small chest grille & glowing core
    rbox(cx + 1, ty - 2, 10, 5, 1, D);
    pset(cx + 4, ty, B); pset(cx + 7, ty, B);
    // Small top antenna
    line(cx - 6, ty - 17, cx - 8, ty - 23, m);
    pset(cx - 8, ty - 23, glow > 0.5 ? r : R);
    commit();

    // 5. Near arm heavy twin cannon (positioned clearly on left side, NOT obscuring visor!)
    rbox(cx - 21, ty - 3, 12, 12, 3, (vx, vy) => vy < 0.28 ? A : (vy > 0.75 ? D : B));
    // Twin forward barrels lower & compact
    rbox(cx - 11, ty + 1, 15, 4, 1, (vx, vy) => vy < 0.4 ? m : M);
    rbox(cx - 11, ty + 6, 15, 4, 1, (vx, vy) => vy < 0.4 ? m : M);
    // Glowing barrel rings (NO firing!)
    const led = glow > 0.5 ? r : R;
    pset(cx + 1, ty + 2, led); pset(cx + 1, ty + 3, R);
    pset(cx + 1, ty + 7, led); pset(cx + 1, ty + 8, R);
    if (glow > 0.7) {
      pset(cx + 2, ty + 2, W); pset(cx + 2, ty + 7, W);
    }
    rect(cx + 3, ty + 1, 2, 4, K);
    rect(cx + 3, ty + 6, 2, 4, K);
    commit();
  
    return flush();
  };
})();
return combatmech_16bit;
},
function(){
const securitybot_16bit = (() => {
  // 警備ロボット　12fps・48コマ
  const _S = 68;
  const _N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = img.data;
  const _PAL = [[0,0,0],[37,23,40],[255,254,253],[232,239,249],[184,200,223],[130,150,181],[40,48,64],[70,81,105],[64,208,255],[230,36,56],[255,112,122],[148,20,34]];
  const K=1,W=2,A=3,B=4,C=5,M=6,m=7,U=8,R=9,r=10,d=11;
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

    const bounce = Math.round(Math.abs(Math.sin(ph * 2)) * 2.2);
    const spin = ph * 4;
    const beacon = 0.5 + 0.5 * Math.sin(ph * 4);
    const cx = 34, by = 32 - bounce;

    // 1. Far arm peeking on right
    cap(cx + 12, by + 6, cx + 19, by + 11, 2.2, (u, d, dx) => dx < 0 ? B : C);
    commit();

    // 2. Rolling wheel at bottom (y=50, fixed center height so NO ground line!)
    const wx = cx, wy = 51;
    ell(wx, wy, 9.5, 9.5, (nx, ny, d) => d > 0.52 ? (ny < 0 ? m : M) : (ny < 0 ? A : B));
    // Rotating spokes!
    for (let k = 0; k < 4; k++) {
      const a = spin + k * Math.PI / 2;
      line(wx + Math.cos(a) * 2, wy + Math.sin(a) * 2, wx + Math.cos(a) * 5.2, wy + Math.sin(a) * 5.2, M);
    }
    ell(wx, wy, 2.6, 2.6, C);
    commit();

    // 3. Round white robot body (thick dark outline pops off #dee5f0!)
    ell(cx, by + 2, 16, 15, (nx, ny, d) => {
      if (d < 0.28 && nx < 0.1 && ny < 0.1) return W;
      if (ny < -0.25 && nx < 0.3) return A;
      if (nx > 0.55 || ny > 0.55) return C;
      if (ny > 0.28 || nx > 0.3) return B;
      return A;
    });
    // Neck collar trim band
    for (let x = cx - 15; x <= cx + 15; x++) {
      pset(x, by + 11, C);
      pset(x, by + 12, B);
    }
    // Black monitor screen face (angled right)
    rbox(cx - 2, by - 7, 16, 12, 3, (vx, vy) => vy < 0.25 ? m : M);
    // Cute cyan eyes on monitor
    rect(cx + 2, by - 3, 3, 4, U);
    rect(cx + 9, by - 3, 3, 4, U);
    pset(cx + 3, by - 2, W); pset(cx + 10, by - 2, W);
    // Tiny smile dash
    line(cx + 6, by + 2, cx + 8, by + 2, U);
    // Badge light on chest
    pset(cx + 1, by + 8, beacon > 0.5 ? r : R);
    commit();

    // 4. Red rotating beacon on top
    rbox(cx - 4, by - 14, 8, 3, 1, C);
    ell(cx, by - 17, 4.4, 4.6, (nx, ny) => {
      if (beacon > 0.55) return nx < 0.1 && ny < 0 ? W : r;
      return nx > 0.35 || ny > 0.35 ? d : R;
    });
    commit();
    // Bright rotating light rays outside beacon
    if (beacon > 0.65) {
      sparkle(cx + (beacon > 0.85 ? 5 : -5), by - 19, 2, W, r);
    }

    // 5. Near small rounded arm
    cap(cx - 6, by + 5, cx - 12, by + 12, 2.8, (u, d, dx) => dx < -0.5 ? W : (dx > 0.8 ? C : B));
    ell(cx - 12, by + 13, 3.0, 2.6, (nx, ny) => ny < 0 ? A : C);
    commit();
  
    return flush();
  };
})();
return securitybot_16bit;
},
function(){
const spacejelly_16bit = (() => {
  // 宇宙クラゲ　12fps・48コマ
  const _S = 72;
  const _N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = img.data;
  const _PAL = [[0,0,0],[27,20,51],[255,254,253],[46,29,107],[79,53,166],[123,92,230],[184,158,255],[42,184,230],[116,232,255],[255,150,230]];
  const K=1,W=2,V=3,N=4,U=5,L=6,C=7,c=8,P=9;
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

    const pulse = Math.sin(ph); // -1..1 contract & expand
    const bob = Math.round(Math.sin(ph - 0.5) * 2.5);
    const rx = 18 + Math.round(pulse * 2.4);
    const ry = 13 - Math.round(pulse * 1.4);
    const cx = 36, cy = 24 + bob;

    // 1. Five glowing undulating tentacles with flowing light beads!
    const anchors = [-11, -5.5, 0, 5.5, 11];
    const lens = [24, 30, 34, 29, 23];
    for (let k = 0; k < 5; k++) {
      const ax = cx + anchors[k] + (k - 2) * 0.6;
      const ay = cy + ry - 3;
      const tLen = lens[k];
      const beadPos = ((t * 1.2 + k * 9) % tLen) / tLen;
      let px = ax, py = ay;
      for (let s = 1; s <= 12; s++) {
        const f = s / 12;
        const nx = ax - f * 4 + Math.sin(ph + f * 3.8 + k * 0.9) * (2.6 + f * 1.8);
        const ny = ay + f * tLen;
        const rad = f < 0.7 ? 1.5 : 1.0;
        const isBead = Math.abs(f - beadPos) < 0.12;
        cap(px, py, nx, ny, rad, isBead ? W : (f < 0.4 ? L : (k % 2 === 0 ? c : U)));
        px = nx; py = ny;
      }
      commit(V);
    }

    // 2. Round starry cosmic bell (slightly tilted right)
    ell(cx, cy, rx, ry, (nx, ny, d) => {
      // Bottom ruffled cut
      if (ny > 0.52) return 0;
      // Glowing translucent-feel cyan rim!
      if (d > 0.72 || ny > 0.3) return (nx < 0.25 ? c : C);
      if (ny < -0.35 && nx < 0.25) return L;
      if (d < 0.28) return V;
      return nx > 0.2 ? N : U;
    });
    // Frilly bottom bell scallops
    for (let i = -3; i <= 3; i++) {
      const sx = cx + i * (rx * 0.24);
      ell(sx, cy + Math.round(ry * 0.46), 3.4, 2.6, (nx, ny) => ny > 0.25 ? c : (i % 2 === 0 ? L : U));
    }
    // Diagonal translucent-style sheen bar
    for (let s = 0; s < 6; s++) {
      pset(cx - 10 + s, cy - 6 + s * 0.7, W);
      pset(cx - 9 + s, cy - 6 + s * 0.7, c);
    }
    // Twinkling stars inside the dome!
    const stars = [[-5, -4, W], [4, -5, P], [9, 0, W], [-2, 1, c], [3, 2, L], [-8, 1, P]];
    for (let k = 0; k < stars.length; k++) {
      const [sx, sy, sc] = stars[k];
      const tw = (t + k * 7) % 24 < 12;
      pset(cx + sx, cy + sy, tw ? W : sc);
    }
    commit();

    // Floating cosmic dust near bell
    const dp = (t % 24) / 24;
    if (dp < 0.7) {
      gset(cx + 18, cy - 8 + Math.round(dp * 4), P);
      gset(cx - 19, cy + 4 + Math.round(dp * 5), c);
    }
  
    return flush();
  };
})();
return spacejelly_16bit;
},
function(){
const voidparasite_16bit = (() => {
  // 宇宙寄生体　12fps・48コマ
  const _S = 68;
  const _N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = img.data;
  const _PAL = [[0,0,0],[37,23,40],[255,254,253],[46,22,64],[84,39,117],[132,62,181],[184,110,232],[229,184,255],[224,36,74],[255,110,138],[128,229,255]];
  const K=1,W=2,P=3,D=4,M=5,U=6,L=7,R=8,r=9,C=10;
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

    const sq = Math.sin(ph); // -1 stretched, +1 bunched inchworm
    const arch = 3.2 + sq * 3.0; // center hunch height
    const span = 18.5 - sq * 2.5; // body horizontal half-span
    const bx = 28, baseY = 45;

    // 1. Back tiny legs (NO ground)
    for (let k = 0; k < 4; k++) {
      const pu = k / 3;
      const lx = bx - span * 0.78 + pu * span * 1.45;
      const ly = baseY - Math.sin(pu * Math.PI) * arch * 0.35;
      const step = Math.round(Math.sin(ph + k * 1.3) * 1.6);
      cap(lx, ly + 1, lx + 2 + step, baseY + 6, 1.3, P);
      commit();
    }

    // 2. Four thin well-separated swaying antennae on right head
    const hx = bx + span * 0.85, hy = baseY - 2;
    const sw = Math.sin(ph * 1.0) * 2.4;
    const ants = [
      [hx + 1, hy - 5, hx + 4, hy - 18 - sw * 0.7, 0.85],
      [hx + 3, hy - 3, hx + 11, hy - 14 + sw, 0.85],
      [hx + 5, hy - 1, hx + 14, hy - 6 + sw * 0.7, 0.85],
      [hx + 5, hy + 2, hx + 13, hy + 2 - sw * 0.5, 0.85],
    ];
    for (const [x1, y1, x2, y2, rad] of ants) {
      cap(x1, y1, x2, y2, rad, M);
      pset(x2, y2, r);
      commit();
    }

    // 3. Segmented rounded carapace back (5 overlapping plates, tail -> head!)
    const segs = [
      { u: 0.0, rx: 5.8, ry: 5.2 },
      { u: 0.25, rx: 7.4, ry: 6.8 },
      { u: 0.50, rx: 8.4, ry: 7.8 },
      { u: 0.75, rx: 7.8, ry: 7.2 },
      { u: 1.0, rx: 7.2, ry: 6.6 },
    ];
    for (let k = 0; k < segs.length; k++) {
      const s = segs[k];
      const sx = bx - span * 0.8 + s.u * span * 1.65;
      const sy = baseY - Math.sin(s.u * Math.PI) * arch - 2;
      ell(sx, sy, s.rx, s.ry, (nx, ny) => {
        if (ny < -0.5 && nx < 0.2) return L;
        if (ny < -0.15) return U;
        if (ny > 0.48 || nx > 0.55) return P;
        return ny > 0.15 ? D : M;
      });
      if (k < 4) pset(sx - 2, sy - Math.round(s.ry * 0.55), W);
      commit();
    }

    // 4. Red compound eyes on right-most head segment
    ell(hx + 2, hy - 2, 3.2, 3.4, (nx, ny) => ny < -0.2 && nx < 0.1 ? r : R);
    gset(hx + 1, hy - 3, W);
    gset(hx + 3, hy - 1, K);
    gset(hx + 1, hy, K);
    gset(hx + 3, hy - 3, K);
    ell(hx + 4, hy + 2, 1.6, 1.6, R);
    gset(hx + 4, hy + 1, W);
    commitRaw();
  
    return flush();
  };
})();
return voidparasite_16bit;
},
function(){
const plasmawisp_16bit = (() => {
  // プラズマ球体　12fps・48コマ
  const _S = 68;
  const _N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = img.data;
  const _PAL = [[0,0,0],[20,36,66],[255,254,253],[217,249,255],[108,226,255],[31,162,255],[24,89,201],[128,136,255]];
  const K=1,W=2,L=3,C=4,B=5,D=6,V=7;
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

    const cx = 34, cy = 34;
    const pulse = Math.sin(ph * 2);
    const rCore = 11.5 + pulse * 1.4;

    function drawRing(tilt, rot, frontOnly, colorMain, colorHi) {
      const a = 24, b = 8.5;
      const cosT = Math.cos(tilt), sinT = Math.sin(tilt);
      const steps = 64;
      for (let i = 0; i < steps; i++) {
        const ang = i * Math.PI * 2 / steps + rot;
        const z = Math.sin(ang); // -1 back, +1 front
        if (frontOnly ? z < 0 : z >= 0) continue;
        // Electric jagged wobble!
        const j = Math.sin(ang * 7 + ph * 4) * 1.5;
        const lx = Math.cos(ang) * (a + j);
        const ly = z * (b + j * 0.4);
        const x = cx + lx * cosT - ly * sinT;
        const y = cy + lx * sinT + ly * cosT;
        ell(x, y, frontOnly ? 1.65 : 1.35, frontOnly ? 1.65 : 1.35, (nx, ny) => i % 4 === 0 ? W : (frontOnly ? colorHi : colorMain));
      }
    }

    // 1. Back halves of both diagonal lightning rings
    drawRing(0.62, ph, false, D, B);
    drawRing(-0.62, -ph, false, D, V);
    commit(K);

    // 2. Central glowing white-blue plasma core
    ell(cx, cy, rCore + 2.8, rCore + 2.8, (nx, ny, d) => d > 0.72 ? B : C);
    ell(cx, cy, rCore, rCore, (nx, ny, d) => {
      if (d < 0.38) return W;
      if (d < 0.72) return L;
      return C;
    });
    // Crisp dark border around core silhouette? Use K only on outer halo so core feels electric & crisp
    commit(D);

    // 3. Front halves of both diagonal lightning rings crossing opposite directions!
    drawRing(0.62, ph, true, B, C);
    drawRing(-0.62, -ph, true, B, L);
    commit(K);

    // 4. Crisp bright orbiting spark beads
    for (let k = 0; k < 2; k++) {
      const tilt = k === 0 ? 0.62 : -0.62;
      const ang = (k === 0 ? ph : -ph) + k * 2.1;
      const lx = Math.cos(ang) * 24, ly = Math.sin(ang) * 8.5;
      const sx = cx + lx * Math.cos(tilt) - ly * Math.sin(tilt);
      const sy = cy + lx * Math.sin(tilt) + ly * Math.cos(tilt);
      sparkle(sx, sy, 2, W, k === 0 ? C : L);
    }
  
    return flush();
  };
})();
return plasmawisp_16bit;
},
function(){
const mutantblob_16bit = (() => {
  // 変異アメーバ　12fps・48コマ
  const _S = 68;
  const _N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = img.data;
  const _PAL = [[0,0,0],[26,46,26],[255,254,253],[29,122,47],[57,186,57],[128,245,66],[215,255,130],[255,217,38],[255,246,153],[217,138,24]];
  const K=1,W=2,D=3,M=4,B=5,L=6,Y=7,y=8,O=9;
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

    const cx = 34, cy = 40;
    const w1 = Math.sin(ph), w2 = Math.cos(ph * 2);
    const b1 = t >= 6 && t <= 9;
    const b2 = t >= 22 && t <= 25;
    const b3 = t >= 36 && t <= 39;

    // 1. Squishy wave blob body (NO flat ground line!)
    ell(cx, cy + 4, 21 + w1 * 2.2, 13 - w1 * 1.4, (nx, ny) => {
      if (ny > 0.55) return D;
      if (ny < -0.3 && nx < 0.2) return L;
      return nx > 0.4 ? M : B;
    });
    // Rounded wavy lobes
    ell(cx - 10, cy - 3 + w2 * 2, 11, 10 - w1 * 1.2, (nx, ny) => ny < -0.25 ? L : (ny > 0.4 ? M : B));
    ell(cx + 8, cy - 5 - w2 * 2, 12, 11 + w1 * 1.4, (nx, ny) => ny < -0.35 && nx < 0.1 ? L : (nx > 0.5 ? M : B));
    ell(cx + 18 + w1 * 1.5, cy + 6, 7.5, 6.2, (nx, ny) => ny < -0.2 ? B : (ny > 0.4 ? D : M));
    ell(cx - 18 - w1 * 1.2, cy + 8, 6.5, 5.2, (nx, ny) => ny < -0.2 ? B : D);

    // Rising bubbles attached to surface
    const bubs = [
      [cx - 13, cy - 12 - Math.round((t % 24) / 8), 3.0],
      [cx + 1, cy - 13 - Math.round(((t + 8) % 24) / 8), 3.6],
      [cx + 15, cy - 12 - Math.round(((t + 16) % 24) / 8), 2.6],
    ];
    for (const [bx, by, br] of bubs) {
      ell(bx, by, br, br, (nx, ny) => ny < -0.2 && nx < 0.2 ? W : L);
    }
    // Glossy inner bubbles inside slime
    ell(cx - 12, cy + 7, 2.2, 2.2, L);
    ell(cx + 10, cy + 8, 1.8, 1.8, D);
    ell(cx + 2, cy + 9, 2.5, 1.8, D);
    // Shiny curved slime highlights
    pset(cx - 14, cy - 6, W); pset(cx - 13, cy - 7, W);
    pset(cx + 4, cy - 11, W); pset(cx + 5, cy - 11, W);
    commit();

    // 2. Three yellow eyes of different sizes blinking independently!
    function eye(ex, ey, r, closed) {
      if (closed) {
        for (let dx = -Math.floor(r); dx <= Math.floor(r); dx++) gset(ex + dx, ey, K);
        return;
      }
      const rInt = Math.ceil(r + 1);
      // Clean solid fill first, then 4-neighbor dark ring so NO jagged corner pixels!
      for (let dy = -rInt; dy <= rInt; dy++) {
        for (let dx = -rInt; dx <= rInt; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= r) pset(ex + dx, ey + dy, dy > r * 0.35 ? O : (dy < -r * 0.25 && dx < 0 ? y : Y));
        }
      }
      pset(ex + Math.round(r * 0.28), ey, K);
      if (r >= 3.2) { pset(ex + Math.round(r * 0.28), ey + 1, K); pset(ex - 1, ey - 1, W); }
      else pset(ex - 1, ey - 1, W);
      commit(K);
    }
    eye(cx + 10, cy - 5 - Math.round(w2), 4.0, b1);
    eye(cx - 8, cy - 2 + Math.round(w2 * 0.8), 3.2, b2);
    eye(cx + 2, cy + 5, 2.4, b3);
    // Cute wavy mouth
    gset(cx + 11, cy + 8, K); gset(cx + 12, cy + 9, K); gset(cx + 13, cy + 9, K); gset(cx + 14, cy + 8, K);
  
    return flush();
  };
})();
return mutantblob_16bit;
}
]);
