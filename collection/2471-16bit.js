window.pixelBatch("2471-16bit",[
function(){
const samuraigeneral_16bit = (() => {
  // 侍大将　12fps・48コマ
  const _S = 74;
  const _N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = img.data;
  const _PAL = [[0,0,0],[31,18,32],[255,254,253],[110,17,32],[171,29,46],[224,62,75],[30,44,82],[47,70,128],[77,109,181],[201,136,28],[255,211,84],[255,244,168],[247,197,159],[207,142,99],[255,138,128]];
  const K=1,W=2,R=3,E=4,C=5,N=6,U=7,u=8,G=9,Y=10,y=11,F=12,f=13,P=14;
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
    const blink = t >= 24 && t <= 26;
    const cx = 37, hy = 29 + breath;

    // 1. Navy jimbaori surcoat back billowing left!
    poly([
      [cx - 10, 36 + breath], [cx + 8, 36 + breath],
      [cx + 12, 57], [cx - 19, 59], [cx - 21, 46]
    ], (vx, vy) => {
      if (vy > 0.86) return Y;
      if (vx > 0.72) return N;
      return vx < 0.3 ? u : U;
    });
    // Gold kamon crest dot on jimbaori
    ell(cx - 13, 47, 3.0, 3.0, Y);
    pset(cx - 13, 47, N);
    commitWave((x, y) => {
      const f = Math.max(0, (y - 36) / 24);
      return [Math.sin(ph - f * 2.3) * f * 2.2 - f * 0.6, 0];
    });

    // 2. Crimson armored legs & dark sandals (y=63)
    rbox(cx + 1, 51, 9, 12, 2, (vx, vy) => vx < 0.4 ? E : R);
    rbox(cx + 1, 59, 11, 4, 1, N);
    commit();
    rbox(cx - 10, 51, 9, 12, 2, (vx, vy) => vx < 0.4 ? C : E);
    rbox(cx - 11, 59, 12, 4, 1, U);
    commit();

    // 3. Crimson armor chestplate + gold laced kusazuri tassets
    poly([
      [cx - 11, 36 + breath], [cx + 10, 36 + breath],
      [cx + 12, 52], [cx - 12, 52]
    ], (vx, vy) => {
      if (vy < 0.16) return C;
      return vx > 0.68 ? R : E;
    });
    // Horizontal gold armor lacing stripes
    for (const ly of [40, 44, 48]) line(cx - 9, ly + breath, cx + 9, ly + breath, Y);
    // Navy open jimbaori vest flaps framing chest
    poly([[cx - 11, 36 + breath], [cx - 4, 36 + breath], [cx - 6, 51], [cx - 12, 50]], U);
    poly([[cx + 5, 36 + breath], [cx + 10, 36 + breath], [cx + 11, 50], [cx + 6, 51]], N);
    line(cx - 4, 36 + breath, cx - 6, 51, Y);
    line(cx + 5, 36 + breath, cx + 6, 51, Y);
    commit();

    // 4. Layered sode shoulder plates + arms (NO sword!)
    cap(cx + 10, 40 + breath, cx + 13, 49 + breath, 2.8, E);
    ell(cx + 13, 50 + breath, 2.8, 2.5, F);
    commit();
    rbox(cx - 16, 36 + breath, 8, 9, 1, (vx, vy) => vy < 0.3 ? C : (vy > 0.7 ? R : E));
    line(cx - 15, 39 + breath, cx - 9, 39 + breath, Y);
    line(cx - 15, 42 + breath, cx - 9, 42 + breath, Y);
    cap(cx - 12, 43 + breath, cx - 13, 50 + breath, 2.8, E);
    ell(cx - 13, 51 + breath, 2.8, 2.5, F);
    commit();

    // 5. Chibi determined face inside kabuto helmet
    ell(cx, hy, 10.6, 9.2, (nx, ny) => ny < -0.35 ? F : (nx > 0.65 || ny > 0.65 ? f : F));
    commit();
    chibiEyes(cx + 2, hy + 2, blink, R, C, K, 0, 3, 1);

    // 6. Grand crimson kabuto helmet + navy shikoro neck guard + HUGE gold kuwagata crescent!
    // Neck guard wings
    poly([[cx - 15, hy + 3], [cx - 10, hy - 3], [cx - 8, hy + 7], [cx - 16, hy + 8]], E);
    poly([[cx + 9, hy - 3], [cx + 15, hy + 2], [cx + 16, hy + 7], [cx + 9, hy + 6]], R);
    commit();
    // Dome bowl
    ell(cx, hy - 5.5, 12.2, 7.6, (nx, ny) => ny < -0.35 ? C : (nx > 0.6 ? R : E));
    rect(cx - 11, hy - 4, 22, 2, G);
    commit();
    // Big gold kuwagata crescent horns!
    poly([
      [cx + 1, hy - 8], [cx - 12, hy - 14], [cx - 16, hy - 23],
      [cx - 11, hy - 20], [cx - 7, hy - 15], [cx + 1, hy - 11]
    ], (vx, vy) => vy < 0.35 ? y : Y);
    poly([
      [cx + 2, hy - 8], [cx + 14, hy - 14], [cx + 18, hy - 23],
      [cx + 13, hy - 20], [cx + 9, hy - 15], [cx + 2, hy - 11]
    ], (vx, vy) => vy < 0.35 ? y : G);
    ell(cx + 1, hy - 10, 3.0, 3.0, y);
    pset(cx + 1, hy - 10, E);
    commit();
  
    return flush();
  };
})();
return samuraigeneral_16bit;
},
function(){
const martialartist_16bit = (() => {
  // 格闘家　12fps・48コマ
  const _S = 72;
  const _N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = img.data;
  const _PAL = [[0,0,0],[37,23,40],[255,254,253],[232,239,249],[184,200,223],[124,143,174],[38,41,54],[74,80,102],[217,38,56],[255,105,117],[143,23,36],[46,29,38],[87,54,71],[247,197,159],[207,142,99],[255,138,128]];
  const K=1,W=2,A=3,B=4,C=5,M=6,m=7,R=8,r=9,d=10,H=11,h=12,F=13,f=14,P=15;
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
    const punch = Math.round(Math.sin(ph * 2) * 1.8);
    const blink = t >= 34 && t <= 36;
    const cx = 36, hy = 25 + bounce;

    // 1. Trailing red headband tails fluttering left!
    poly([
      [cx - 10, hy - 5], [cx - 24, hy - 2], [cx - 25, hy + 4], [cx - 12, hy + 1]
    ], (vx, vy) => vy < 0.35 ? r : R);
    commitWave((x, y) => {
      const f = Math.max(0, (cx - 10 - x) / 16);
      return [0, Math.sin(ph * 2 - f * 2.5) * f * 3.0];
    });

    // 2. Wide barefoot martial arts stance (grounded y=62!)
    // Back leg
    cap(cx + 5, 48 + Math.round(bounce * 0.5), cx + 10, 58, 3.8, B);
    ell(cx + 12, 60, 4.6, 2.5, (nx, ny) => ny < 0 ? F : f);
    commit();
    // Front leg
    cap(cx - 5, 48 + Math.round(bounce * 0.5), cx - 10, 58, 4.1, (pu, pd, dx) => dx < -0.5 ? W : A);
    ell(cx - 9, 60, 5.0, 2.6, (nx, ny) => ny < 0 ? F : f);
    commit();

    // 3. White karate gi torso + crisp black belt!
    poly([
      [cx - 10, 35 + bounce], [cx + 10, 35 + bounce],
      [cx + 12, 51 + Math.round(bounce * 0.5)], [cx - 12, 51 + Math.round(bounce * 0.5)]
    ], (vx, vy) => vx > 0.68 ? C : (vx < 0.32 ? W : A));
    // Gi V-collar lapel + chest peek
    poly([[cx - 2, 35 + bounce], [cx + 4, 35 + bounce], [cx + 2, 41 + bounce]], F);
    line(cx - 3, 35 + bounce, cx + 2, 42 + bounce, C);
    line(cx + 5, 35 + bounce, cx + 1, 42 + bounce, C);
    // Black belt + hanging tie ends!
    rect(cx - 11, 45 + Math.round(bounce * 0.5), 22, 3, M);
    line(cx - 11, 45 + Math.round(bounce * 0.5), cx + 11, 45 + Math.round(bounce * 0.5), m);
    rect(cx - 1, 46 + Math.round(bounce * 0.5), 3, 7, M);
    rect(cx + 3, 46 + Math.round(bounce * 0.5), 3, 6, m);
    commit();

    // 4. Far raised fighting fist!
    cap(cx + 8, 37 + bounce, cx + 18, 36 + bounce - punch, 3.0, F);
    ell(cx + 19, 36 + bounce - punch, 3.5, 3.2, (nx, ny) => ny < -0.2 ? F : f);
    commit();

    // 5. Near bent guard fist!
    cap(cx - 8, 37 + bounce, cx - 2, 40 + bounce + punch, 3.0, (pu, pd, dx) => dx < -0.4 ? W : A);
    ell(cx + 1, 40 + bounce + punch, 3.7, 3.4, (nx, ny) => ny < -0.2 ? F : f);
    commit();

    // 6. Determined chibi face + spiky dark hair + red headband!
    ell(cx, hy, 11.2, 9.6, (nx, ny) => ny < -0.35 ? F : (nx > 0.65 || ny > 0.65 ? f : F));
    ell(cx - 11, hy + 1, 2.2, 2.6, F);
    commit();
    chibiEyes(cx + 2, hy + 2, blink, R, r, K, P, 3, 1);
    // Wild spiky hair
    ell(cx - 1, hy - 6.8, 12.2, 5.8, (nx, ny) => ny < -0.25 ? h : H);
    poly([[cx - 14, hy - 6], [cx - 16, hy - 13], [cx - 8, hy - 9]], H);
    poly([[cx - 8, hy - 10], [cx - 4, hy - 16], [cx + 1, hy - 10]], h);
    poly([[cx + 1, hy - 10], [cx + 7, hy - 15], [cx + 10, hy - 8]], H);
    // Red headband
    rect(cx - 11, hy - 6, 22, 3, R);
    line(cx - 10, hy - 5, cx + 10, hy - 5, r);
    commit();
  
    return flush();
  };
})();
return martialartist_16bit;
},
function(){
const musketeer_16bit = (() => {
  // 銃士　12fps・48コマ
  const _S = 74;
  const _N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = img.data;
  const _PAL = [[0,0,0],[37,23,40],[255,254,253],[232,239,249],[184,200,223],[124,143,174],[31,43,77],[53,73,125],[40,100,196],[90,158,255],[27,62,122],[217,152,30],[255,211,84],[89,51,34],[138,82,53],[122,69,38],[179,107,62],[255,218,179],[230,165,126],[255,138,128]];
  const K=1,W=2,A=3,B=4,C=5,N=6,n=7,U=8,u=9,d=10,G=11,Y=12,J=13,j=14,H=15,h=16,F=17,f=18,P=19;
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

    const blink = t >= 22 && t <= 24;
    const breath = Math.round(Math.sin(ph) * 0.8);
    const cx = 37, hy = 29 + breath;

    // 1. Tall leather boots (grounded y=64!)
    rbox(cx + 1, 50, 9, 13, 2, (vx, vy) => vx < 0.35 ? j : J);
    rbox(cx + 1, 50, 10, 4, 1, j);
    rbox(cx + 1, 60, 11, 4, 1, J);
    commit();
    rbox(cx - 10, 50, 9, 13, 2, (vx, vy) => vx < 0.35 ? j : J);
    rbox(cx - 11, 50, 11, 4, 1, (vx, vy) => vy < 0.4 ? h : j);
    rbox(cx - 11, 60, 12, 4, 1, (vx, vy) => vy < 0.4 ? j : J);
    commit();

    // 2. Blue musketeer tabard/coat with gold cross & flaring hem!
    poly([
      [cx - 10, 38 + breath], [cx + 10, 38 + breath],
      [cx + 13, 54], [cx - 14, 54]
    ], (vx, vy) => {
      if (vy > 0.86) return Y;
      if (vx > 0.7) return d;
      return vx < 0.35 ? u : U;
    });
    // White lace collar
    poly([[cx - 9, 38 + breath], [cx + 9, 38 + breath], [cx + 5, 42 + breath], [cx - 5, 42 + breath]], A);
    // Gold emblem on chest & belt
    rect(cx - 1, 43 + breath, 3, 7, Y);
    rect(cx - 3, 45 + breath, 7, 2, Y);
    rect(cx - 10, 49, 20, 3, J);
    rect(cx - 1, 48, 4, 4, Y);
    commitWave((x, y) => {
      const f = Math.max(0, (y - 44) / 12);
      return [Math.sin(ph - f * 2.0) * f * 1.4, 0];
    });

    // 3. Arms (empty, heroic posture, NO weapon!)
    cap(cx + 9, 41 + breath, cx + 13, 50 + breath, 2.7, d);
    ell(cx + 13, 51 + breath, 2.6, 2.4, F);
    commit();
    cap(cx - 9, 41 + breath, cx - 13, 49 + breath, 2.9, U);
    rbox(cx - 15, 46 + breath, 5, 3, 1, A);
    ell(cx - 13, 51 + breath, 2.7, 2.4, F);
    commit();

    // 4. Chibi gallant face + chestnut hair
    ell(cx, hy, 10.8, 9.4, (nx, ny) => ny < -0.35 ? F : (nx > 0.65 || ny > 0.65 ? f : F));
    commit();
    chibiEyes(cx + 2, hy + 2, blink, U, u, K, P, 1);
    // Hair side locks
    poly([[cx - 11, hy - 3], [cx - 12, hy + 6], [cx - 8, hy + 3], [cx - 7, hy - 3]], H);
    poly([[cx + 8, hy - 3], [cx + 11, hy + 3], [cx + 10, hy - 4]], h);
    commit();

    // 5. Large sweeping white plume feather behind/above hat!
    poly([
      [cx - 8, hy - 10], [cx - 22, hy - 19], [cx - 25, hy - 14],
      [cx - 22, hy - 9], [cx - 12, hy - 6]
    ], (vx, vy) => vy < 0.35 ? W : (vy > 0.72 ? B : A));
    line(cx - 22, hy - 15, cx - 10, hy - 9, C);
    commitWave((x, y) => {
      const f = Math.max(0, (cx - 8 - x) / 18);
      return [0, Math.sin(ph - f * 2.4) * f * 2.6];
    });

    // 6. Wide-brimmed navy musketeer hat with gold band!
    ell(cx, hy - 9.5, 10.5, 6.2, (nx, ny) => ny < -0.3 ? n : N);
    rect(cx - 10, hy - 6, 20, 2, Y);
    // Wide sweeping brim (upturned on left side!)
    poly([
      [cx - 18, hy - 8], [cx - 13, hy - 4], [cx + 16, hy - 4],
      [cx + 19, hy - 6], [cx + 12, hy - 1], [cx - 14, hy - 1], [cx - 20, hy - 5]
    ], (vx, vy) => vy < 0.35 ? n : N);
    commit();
  
    return flush();
  };
})();
return musketeer_16bit;
},
function(){
const pirateapprentice_16bit = (() => {
  // 海賊見習い　12fps・48コマ
  const _S = 70;
  const _N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = img.data;
  const _PAL = [[0,0,0],[37,23,40],[255,254,253],[232,239,249],[184,200,223],[30,48,89],[52,82,148],[201,32,52],[255,92,108],[107,60,34],[158,93,56],[255,191,47],[74,43,29],[255,218,179],[230,165,126],[255,138,128]];
  const K=1,W=2,A=3,B=4,N=5,n=6,R=7,r=8,J=9,j=10,G=11,H=12,F=13,f=14,P=15;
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

    const hop = Math.round(Math.abs(Math.sin(ph * 2)) * 2.4);
    const blink = t >= 20 && t <= 22;
    const cx = 36, hy = 26 + hop;

    // 1. Red bandana knot tails fluttering left!
    poly([
      [cx - 11, hy - 4], [cx - 29, hy - 2], [cx - 27, hy + 5], [cx - 12, hy + 1]
    ], (vx, vy) => vy < 0.35 ? r : R);
    commitWave((x, y) => {
      const f = Math.max(0, (cx - 11 - x) / 18);
      return [0, Math.sin(ph * 2 - f * 2.4) * f * 2.8];
    });

    // 2. Navy cropped pants & chunky brown boots (grounded y=62!)
    rbox(cx + 1, 50 + Math.round(hop * 0.4), 8, 9, 2, N);
    rbox(cx + 1, 56, 10, 6, 2, J);
    commit();
    rbox(cx - 9, 50 + Math.round(hop * 0.4), 8, 9, 2, n);
    rbox(cx - 10, 56, 11, 6, 2, (vx, vy) => vy < 0.35 ? j : J);
    commit();

    // 3. White & navy striped shirt + brown leather vest!
    poly([
      [cx - 10, 36 + hop], [cx + 10, 36 + hop],
      [cx + 10, 51 + Math.round(hop * 0.5)], [cx - 10, 51 + Math.round(hop * 0.5)]
    ], (vx, vy, px, py) => (Math.floor((py - (36 + hop)) / 3) % 2 === 0 ? A : N));
    // Open brown vest panels over shirt
    poly([[cx - 10, 36 + hop], [cx - 4, 36 + hop], [cx - 4, 49 + Math.round(hop * 0.5)], [cx - 10, 49 + Math.round(hop * 0.5)]], j);
    poly([[cx + 5, 36 + hop], [cx + 10, 36 + hop], [cx + 10, 49 + Math.round(hop * 0.5)], [cx + 5, 49 + Math.round(hop * 0.5)]], J);
    // Gold belt buckle
    rect(cx - 10, 47 + Math.round(hop * 0.5), 20, 3, J);
    rect(cx - 1, 46 + Math.round(hop * 0.5), 4, 4, G);
    commit();

    // 4. Cheerful arms (striped sleeves!)
    cap(cx + 9, 39 + hop, cx + 14, 46 + hop, 2.7, N);
    ell(cx + 15, 47 + hop, 2.6, 2.4, F);
    commit();
    cap(cx - 9, 39 + hop, cx - 14, 46 + hop, 2.9, A);
    ell(cx - 15, 47 + hop, 2.7, 2.4, F);
    commit();

    // 5. Cheerful chibi face + peeking hair tufts + red bandana!
    ell(cx, hy, 11.2, 9.6, (nx, ny) => ny < -0.35 ? F : (nx > 0.65 || ny > 0.65 ? f : F));
    ell(cx - 11, hy + 1, 2.3, 2.8, F);
    pset(cx - 11, hy + 4, G); // cute tiny gold earring!
    commit();
    chibiEyes(cx + 2, hy + 2, blink, J, j, K, P, 2);
    // Dark brown hair tufts under bandana
    poly([[cx - 11, hy - 3], [cx - 9, hy + 2], [cx - 7, hy - 3]], H);
    poly([[cx + 6, hy - 3], [cx + 9, hy + 1], [cx + 11, hy - 3]], H);
    // Red pirate bandana covering top of head!
    ell(cx - 0.5, hy - 6.8, 12.2, 6.2, (nx, ny) => ny < -0.3 && nx < 0.2 ? r : R);
    // Subtle lighter stripe dots on bandana
    pset(cx - 4, hy - 8, W); pset(cx + 3, hy - 7, W); pset(cx - 1, hy - 5, r);
    // Bandana bottom rim line
    rect(cx - 11, hy - 4, 22, 2, R);
    commit();
  
    return flush();
  };
})();
return pirateapprentice_16bit;
},
function(){
const travelsage_16bit = (() => {
  // 旅の賢者　12fps・48コマ
  const _S = 72;
  const _N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = img.data;
  const _PAL = [[0,0,0],[37,23,40],[255,254,253],[232,239,249],[184,200,223],[124,143,174],[30,44,82],[47,70,128],[77,109,181],[217,152,30],[255,211,84],[122,74,36],[176,114,59],[235,212,164],[247,204,166],[207,149,107],[255,138,128]];
  const K=1,W=2,A=3,B=4,C=5,N=6,U=7,u=8,G=9,Y=10,J=11,j=12,S=13,F=14,f=15,P=16;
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

    const blink = t >= 26 && t <= 29;
    const cx = 36, hy = 25;

    // 1. Boots peeking beneath cloak (y=62)
    rbox(cx - 8, 57, 8, 5, 2, J);
    rbox(cx + 1, 57, 8, 5, 2, J);
    commit();

    // 2. Deep navy travel cloak swaying gently at hem!
    poly([
      [cx - 10, 35], [cx + 10, 35],
      [cx + 14, 59], [cx + 4, 60], [cx - 15, 59], [cx - 16, 48]
    ], (vx, vy) => {
      if (vy > 0.88) return G;
      if (vx > 0.7) return N;
      return vx < 0.3 ? u : U;
    });
    // Draped shoulder mantle & gold clasp
    poly([[cx - 13, 35], [cx + 12, 35], [cx + 10, 42], [cx, 44], [cx - 11, 42]], U);
    ell(cx + 2, 39, 2.5, 2.3, Y);
    commitWave((x, y) => {
      const f = Math.max(0, (y - 35) / 26);
      return [Math.sin(ph - f * 2.2) * f * 1.9, 0];
    });

    // 3. Brown ancient scroll tucked neatly under right/near arm!
    cap(cx - 1, 45, cx + 14, 41, 3.0, (pu, pd, dx, dy) => dy < -0.6 ? j : J);
    ell(cx + 14, 41, 2.2, 2.8, S);
    pset(cx + 14, 41, J);
    // Gold ribbon tie around scroll
    line(cx + 6, 41, cx + 7, 46, Y);
    commit();
    // Arm holding scroll
    cap(cx - 9, 39, cx - 3, 46, 2.9, U);
    ell(cx - 1, 47, 2.8, 2.4, F);
    commit();

    // 4. Wise chibi elderly head + long swaying white beard!
    ell(cx, hy, 11.2, 9.6, (nx, ny) => ny < -0.35 ? F : (nx > 0.65 || ny > 0.65 ? f : F));
    ell(cx - 11, hy + 1, 2.2, 2.6, F);
    commit();
    // Fluffy white hair back & sides
    ell(cx - 1, hy - 6.6, 12.2, 6.2, (nx, ny) => ny < -0.35 ? W : (ny < 0.1 ? A : B));
    poly([[cx - 13, hy - 4], [cx - 12, hy + 7], [cx - 8, hy + 4], [cx - 8, hy - 4]], A);
    commit();
    // Bushy white eyebrows (committed BEFORE eyes or drawn directly via gset so NO dark outline covers eyes!)
    for (let dx = 0; dx < 5; dx++) { gset(cx - 5 + dx, hy - 2, W); gset(cx - 5 + dx, hy - 1, A); }
    for (let dx = 0; dx < 4; dx++) { gset(cx + 4 + dx, hy - 2, W); gset(cx + 4 + dx, hy - 1, A); }
    // Wise calm eyes clearly visible below white brows!
    if (blink) {
      for (const ex of [cx - 4, cx - 3, cx - 2, cx + 4, cx + 5, cx + 6]) gset(ex, hy + 2, K);
    } else {
      for (let dy = 1; dy <= 3; dy++) for (let dx = 0; dx <= 2; dx++) gset(cx - 4 + dx, hy + dy, K);
      gset(cx - 3, hy + 1, W);
      for (let dy = 1; dy <= 3; dy++) for (let dx = 0; dx <= 2; dx++) gset(cx + 5 + dx, hy + dy, K);
      gset(cx + 6, hy + 1, W);
    }
    // Rosy elderly warm cheeks
    gset(cx - 6, hy + 4, P); gset(cx - 5, hy + 4, P);
    gset(cx + 8, hy + 4, P);
    // Long flowing white beard (animated sway!)
    poly([
      [cx - 6, hy + 5], [cx + 10, hy + 5],
      [cx + 8, hy + 16], [cx + 2, hy + 24],
      [cx - 4, hy + 18], [cx - 7, hy + 11]
    ], (vx, vy) => vy > 0.72 ? B : (vx < 0.45 ? W : A));
    // Mustache arch
    ell(cx + 2, hy + 6, 6.2, 2.0, W);
    commitWave((x, y) => {
      const f = Math.max(0, (y - (hy + 5)) / 18);
      return [Math.sin(ph - f * 2.0) * f * 1.5, 0];
    });
  
    return flush();
  };
})();
return travelsage_16bit;
},
function(){
const innkeeper_16bit = (() => {
  // 宿屋の主人　12fps・48コマ
  const _S = 72;
  const _N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = img.data;
  const _PAL = [[0,0,0],[37,23,40],[255,254,253],[238,243,250],[184,200,223],[124,143,174],[92,51,30],[143,82,48],[186,115,71],[79,48,31],[125,77,50],[255,218,179],[230,165,126],[255,138,128]];
  const K=1,W=2,A=3,B=4,C=5,J=6,j=7,L=8,H=9,h=10,F=11,f=12,P=13;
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

    const wave = Math.sin(ph * 2) * 3.2;
    const blink = t >= 18 && t <= 20;
    const cx = 36, hy = 25;

    // 1. Sturdy trousers & brown shoes (y=62)
    rbox(cx + 1, 51, 8, 9, 2, J);
    rbox(cx + 1, 58, 10, 4, 1, H);
    commit();
    rbox(cx - 9, 51, 8, 9, 2, j);
    rbox(cx - 10, 58, 11, 4, 1, J);
    commit();

    // 2. Waving far welcome arm!
    cap(cx + 9, 38, cx + 18, 30 + Math.round(wave), 2.8, A);
    ell(cx + 19, 29 + Math.round(wave), 3.0, 2.8, (nx, ny) => ny < 0 ? F : f);
    commit();

    // 3. White shirt + brown vest + swaying white waist apron!
    rbox(cx - 10, 35, 20, 14, 3, (vx, vy) => vx > 0.7 ? B : A);
    // Brown vest
    poly([[cx - 10, 35], [cx - 3, 35], [cx - 4, 46], [cx - 10, 46]], j);
    poly([[cx + 4, 35], [cx + 10, 35], [cx + 10, 46], [cx + 5, 46]], J);
    pset(cx - 4, 40, L); pset(cx - 4, 43, L);
    commit();
    // White waist apron
    poly([[cx - 9, 44], [cx + 9, 44], [cx + 11, 56], [cx - 11, 56]],
      (vx, vy) => vy < 0.14 ? B : (vx > 0.7 ? B : (vx < 0.3 ? W : A)));
    // Pocket detail
    rect(cx + 2, 48, 5, 4, B);
    commitWave((x, y) => {
      const f = Math.max(0, (y - 44) / 12);
      return [Math.sin(ph - f * 2.0) * f * 1.4, 0];
    });

    // 4. Near relaxed arm
    cap(cx - 9, 38, cx - 14, 46, 2.8, A);
    ell(cx - 14, 47, 2.7, 2.5, F);
    commit();

    // 5. Friendly warm chibi head + cheerful smile
    ell(cx, hy, 11.4, 9.8, (nx, ny) => ny < -0.35 ? F : (nx > 0.65 || ny > 0.65 ? f : F));
    ell(cx - 11, hy + 1, 2.2, 2.7, F);
    commit();
    chibiEyes(cx + 2, hy + 2, blink, J, j, K, P, 2);
    // Neat friendly brown hair
    ell(cx - 1, hy - 6.6, 12.2, 6.0, (nx, ny) => ny < -0.3 ? h : H);
    poly([[cx - 12, hy - 4], [cx - 10, hy + 2], [cx - 7, hy - 4]], h);
    poly([[cx - 6, hy - 6], [cx - 3, hy - 2], [cx + 1, hy - 6]], h);
    poly([[cx + 2, hy - 6], [cx + 6, hy - 2], [cx + 10, hy - 5]], H);
    for (let i = -5; i <= 2; i++) pset(cx + i, hy - 8, L);
    commit();
  
    return flush();
  };
})();
return innkeeper_16bit;
},
function(){
const weaponshopkeeper_16bit = (() => {
  // 武器屋の店主　12fps・48コマ
  const _S = 72;
  const _N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = img.data;
  const _PAL = [[0,0,0],[37,23,40],[255,254,253],[238,243,250],[184,200,223],[89,48,24],[140,78,42],[194,117,70],[59,66,82],[93,102,125],[56,34,24],[94,60,44],[242,184,143],[199,131,88],[255,138,128]];
  const K=1,W=2,A=3,B=4,J=5,j=6,L=7,M=8,m=9,H=10,h=11,F=12,f=13,P=14;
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

    const nod = Math.round(Math.max(0, Math.sin(ph * 2)) * 2.0);
    const blink = t >= 30 && t <= 32;
    const cx = 36, hy = 25 + nod;

    // 1. White hachimaki twisted headband tails hopping & waving behind!
    poly([
      [cx - 11, hy - 5], [cx - 24, hy - 7 - nod], [cx - 22, hy - 1 - nod], [cx - 11, hy - 2]
    ], (vx, vy) => vy < 0.4 ? W : B);
    commitWave((x, y) => {
      const f = Math.max(0, (cx - 11 - x) / 14);
      return [0, Math.sin(ph - f * 2.2) * f * 2.4];
    });

    // 2. Sturdy heavy boots (grounded y=62!)
    rbox(cx + 1, 52, 10, 10, 2, M);
    rbox(cx + 1, 58, 12, 4, 1, H);
    commit();
    rbox(cx - 11, 52, 10, 10, 2, m);
    rbox(cx - 12, 58, 12, 4, 1, J);
    commit();

    // 3. Broad torso & thick brown leather apron!
    rbox(cx - 13, 35 + Math.round(nod * 0.4), 26, 20, 3, (vx, vy) => vx > 0.7 ? M : m);
    // Thick brown leather apron front
    poly([
      [cx - 10, 36 + Math.round(nod * 0.4)], [cx + 10, 36 + Math.round(nod * 0.4)],
      [cx + 12, 56], [cx - 12, 56]
    ], (vx, vy) => vx > 0.72 ? J : (vx < 0.3 ? L : j));
    // Leather shoulder straps & rivets
    rect(cx - 8, 35 + Math.round(nod * 0.4), 2, 7, J);
    rect(cx + 6, 35 + Math.round(nod * 0.4), 2, 7, J);
    pset(cx - 7, 40 + Math.round(nod * 0.4), A); pset(cx + 7, 40 + Math.round(nod * 0.4), A);
    commit();

    // 4. Muscular crossed arms right over chest!
    cap(cx - 13, 39 + Math.round(nod * 0.4), cx + 6, 44 + Math.round(nod * 0.4), 4.2, (pu, pd, dx, dy) => dy < -1 ? F : f);
    cap(cx + 12, 39 + Math.round(nod * 0.4), cx - 5, 45 + Math.round(nod * 0.4), 3.9, (pu, pd, dx, dy) => dy < -1 ? F : f);
    // Clear clenched hand tucked under opposite arm!
    ell(cx - 6, 44 + Math.round(nod * 0.4), 3.0, 2.6, F);
    line(cx - 3, 41 + Math.round(nod * 0.4), cx + 4, 41 + Math.round(nod * 0.4), K);
    commit();

    // 5. Hearty grinning chibi head + white twisted hachimaki!
    ell(cx, hy, 11.8, 10.0, (nx, ny) => ny < -0.35 ? F : (nx > 0.65 || ny > 0.65 ? f : F));
    ell(cx - 11.5, hy + 1, 2.3, 2.8, F);
    commit();
    chibiEyes(cx + 2, hy + 2, blink, H, h, K, P, 2);
    // Short spiky hair + bold brow
    ell(cx - 1, hy - 6.8, 12.6, 5.8, (nx, ny) => ny < -0.25 ? h : H);
    // White twisted hachimaki headband!
    rect(cx - 11, hy - 6, 22, 3, W);
    for (let x = cx - 9; x <= cx + 9; x += 4) line(x, hy - 6, x + 2, hy - 4, B);
    commit();
  
    return flush();
  };
})();
return weaponshopkeeper_16bit;
},
function(){
const princess_16bit = (() => {
  // お姫様　12fps・48コマ
  const _S = 72;
  const _N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = img.data;
  const _PAL = [[0,0,0],[37,23,40],[255,254,253],[184,50,106],[240,98,153],[255,158,194],[255,217,232],[217,152,30],[255,211,84],[255,244,168],[201,136,32],[245,190,73],[255,242,166],[255,224,196],[230,174,135],[255,138,128],[61,133,224],[130,192,255]];
  const K=1,W=2,P=3,E=4,C=5,L=6,G=7,Y=8,y=9,H=10,h=11,l=12,F=13,f=14,R=15,U=16,u=17;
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

    const curtsy = Math.max(0, Math.sin(ph)); // 0..1 gentle curtsy dip
    const dip = Math.round(curtsy * 2.2);
    const blink = t >= 12 && t <= 14;
    const cx = 36, hy = 25 + dip;

    // 1. Long flowing golden hair trailing behind!
    poly([
      [cx - 14, hy - 2], [cx + 9, hy - 2], [cx + 10, hy + 24],
      [cx + 3, hy + 22], [cx - 4, hy + 27], [cx - 14, hy + 25], [cx - 18, hy + 12]
    ], (vx, vy) => vy < 0.35 ? l : (vx > 0.72 ? H : h));
    commitWave((x, y) => {
      const f = Math.max(0, (y - hy) / 24);
      return [Math.sin(ph - f * 2.2) * f * 1.8, 0];
    });

    // 2. Small cute pink slippers peeking underneath dress (y=61)
    rbox(cx - 8, 57, 7, 5, 2, P);
    rbox(cx + 2, 57, 7, 5, 2, P);
    commit();

    // 3. Fluffy wide pink royal dress (expands slightly when curtsying!)
    const spread = Math.round(curtsy * 3.0);
    poly([
      [cx - 8, 35 + dip], [cx + 8, 35 + dip],
      [cx + 16 + spread, 56], [cx + 8, 60], [cx - 8, 60], [cx - 16 - spread, 56]
    ], (vx, vy) => {
      if (vy > 0.85) return L;
      if (vy < 0.25) return vx < 0.4 ? C : E;
      if (vx > 0.72) return P;
      return vx < 0.35 ? C : E;
    });
    // Frilly layered white/pink scallops + gold waist sash
    for (let dx = -12; dx <= 12; dx += 6) ell(cx + dx, 57, 4.0, 2.2, L);
    rect(cx - 8, 41 + dip, 16, 3, Y);
    // White bodice heart neckline
    poly([[cx - 6, 35 + dip], [cx + 6, 35 + dip], [cx + 3, 39 + dip], [cx - 3, 39 + dip]], L);
    commit();

    // 4. Both cute arms holding & lightly lifting skirt edges to curtsy!
    cap(cx + 7, 37 + dip, cx + 15 + Math.round(spread * 0.6), 47, 2.4, L);
    ell(cx + 16 + Math.round(spread * 0.6), 48, 2.4, 2.2, F);
    commit();
    cap(cx - 7, 37 + dip, cx - 15 - Math.round(spread * 0.6), 47, 2.4, L);
    ell(cx - 16 - Math.round(spread * 0.6), 48, 2.4, 2.2, F);
    commit();

    // 5. Adorable chibi head + long golden bangs + sparkling gold tiara!
    ell(cx, hy, 11.4, 9.8, (nx, ny) => ny < -0.4 ? W : (nx > 0.65 || ny > 0.65 ? f : F));
    commit();
    chibiEyes(cx + 2, hy + 2, blink, U, u, K, R, 1);
    // Fluffy golden bangs
    ell(cx - 1, hy - 6.6, 12.2, 6.2, (nx, ny) => ny < -0.3 ? l : (ny < 0.1 ? h : H));
    poly([[cx - 13, hy - 4], [cx - 11, hy + 4], [cx - 7, hy - 4]], h);
    poly([[cx - 7, hy - 6], [cx - 4, hy - 2], [cx - 1, hy - 6]], l);
    poly([[cx - 1, hy - 6], [cx + 3, hy - 1], [cx + 6, hy - 6]], h);
    poly([[cx + 6, hy - 6], [cx + 10, hy - 1], [cx + 12, hy - 5]], H);
    for (let i = -5; i <= 2; i++) pset(cx + i, hy - 8, W);
    // Sparkling gold tiara on crown!
    poly([[cx - 6, hy - 9], [cx - 5, hy - 14], [cx - 2, hy - 11], [cx + 1, hy - 16], [cx + 4, hy - 11], [cx + 7, hy - 14], [cx + 7, hy - 9]],
      (vx, vy) => vy < 0.4 ? y : Y);
    pset(cx + 1, hy - 12, E);
    commit();
  
    return flush();
  };
})();
return princess_16bit;
},
function(){
const prince_16bit = (() => {
  // 王子　12fps・48コマ
  const _S = 72;
  const _N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = img.data;
  const _PAL = [[0,0,0],[37,23,40],[255,254,253],[232,239,249],[184,200,223],[124,143,174],[30,44,82],[47,73,138],[85,120,199],[153,26,46],[230,44,66],[255,112,120],[217,152,30],[255,211,84],[255,244,168],[66,44,31],[120,80,56],[255,218,179],[230,165,126],[255,138,128]];
  const K=1,W=2,A=3,B=4,C=5,N=6,U=7,u=8,R=9,E=10,r=11,G=12,Y=13,y=14,H=15,h=16,F=17,f=18,P=19;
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

    const breath = Math.round(Math.sin(ph) * 0.8);
    const blink = t >= 26 && t <= 28;
    const cx = 37, hy = 26 + breath;

    // 1. Red single-shoulder cape billowing gracefully left!
    poly([
      [cx - 10, 35 + breath], [cx + 2, 35 + breath],
      [cx - 4, 57], [cx - 22, 56], [cx - 23, 44]
    ], (vx, vy) => vy > 0.86 ? Y : (vx < 0.3 ? r : (vx > 0.7 ? R : E)));
    commitWave((x, y) => {
      const f = Math.max(0, (cx - 4 - x) / 18);
      return [Math.sin(ph - f * 2.2) * f * 1.4, Math.sin(ph - f * 2.8) * f * 2.2];
    });

    // 2. White tall royal boots (grounded y=62!)
    rbox(cx + 1, 49, 8, 13, 2, (vx, vy) => vx < 0.35 ? A : B);
    rbox(cx + 1, 49, 9, 3, 1, Y);
    rbox(cx + 1, 59, 10, 4, 1, C);
    commit();
    rbox(cx - 9, 49, 8, 13, 2, (vx, vy) => vx < 0.35 ? W : (vx > 0.7 ? C : B));
    rbox(cx - 10, 49, 10, 3, 1, Y);
    rbox(cx - 10, 59, 11, 4, 1, B);
    commit();

    // 3. Navy & gold royal tunic!
    poly([
      [cx - 10, 35 + breath], [cx + 10, 35 + breath],
      [cx + 10, 50], [cx - 10, 50]
    ], (vx, vy) => {
      if (vy > 0.86) return Y;
      return vx > 0.7 ? N : (vx < 0.35 ? u : U);
    });
    // Diagonal royal gold sash & shoulder epaulet
    line(cx - 8, 36 + breath, cx + 8, 46, Y);
    line(cx - 7, 36 + breath, cx + 9, 46, y);
    rect(cx - 10, 46, 20, 2, G);
    // High collar trim
    rect(cx - 4, 34 + breath, 9, 3, Y);
    commit();

    // 4. Arms (empty, noble stance, NO sword!)
    cap(cx + 9, 38 + breath, cx + 12, 47 + breath, 2.7, N);
    ell(cx + 12, 48 + breath, 2.5, 2.3, F);
    commit();
    // Red shoulder cape clasp & near arm
    ell(cx - 8, 36 + breath, 4.2, 3.0, (nx, ny) => ny < 0 ? r : E);
    pset(cx - 6, 36 + breath, Y);
    cap(cx - 9, 39 + breath, cx - 12, 47 + breath, 2.8, U);
    ell(cx - 12, 48 + breath, 2.6, 2.4, F);
    commit();

    // 5. Gallant chibi head + thin gold circlet crown!
    ell(cx, hy, 11.2, 9.6, (nx, ny) => ny < -0.35 ? F : (nx > 0.65 || ny > 0.65 ? f : F));
    ell(cx - 11, hy + 1, 2.2, 2.6, F);
    commit();
    chibiEyes(cx + 2, hy + 2, blink, U, u, K, P, 1);
    ell(cx - 1, hy - 6.6, 12.0, 6.0, (nx, ny) => ny < -0.3 ? h : H);
    poly([[cx - 12, hy - 4], [cx - 10, hy + 2], [cx - 7, hy - 4]], h);
    poly([[cx - 6, hy - 6], [cx - 3, hy - 2], [cx + 1, hy - 6]], h);
    poly([[cx + 2, hy - 6], [cx + 6, hy - 1], [cx + 10, hy - 5]], H);
    // Thin gold crown!
    poly([[cx - 6, hy - 9], [cx - 6, hy - 13], [cx - 3, hy - 11], [cx + 1, hy - 14], [cx + 4, hy - 11], [cx + 7, hy - 13], [cx + 7, hy - 9]],
      (vx, vy) => vy < 0.4 ? y : Y);
    pset(cx + 1, hy - 10, E);
    commit();
  
    return flush();
  };
})();
return prince_16bit;
},
function(){
const cleric_16bit = (() => {
  // 僧侶　12fps・48コマ
  const _S = 72;
  const _N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = _S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(_S, _S);
  const data = img.data;
  const _PAL = [[0,0,0],[37,23,40],[255,254,253],[238,243,250],[184,200,223],[124,143,174],[217,152,30],[255,211,84],[255,244,168],[122,82,48],[179,126,76],[255,218,179],[230,165,126],[255,138,128],[64,136,219],[130,196,255]];
  const K=1,W=2,A=3,B=4,C=5,G=6,Y=7,y=8,H=9,h=10,F=11,f=12,P=13,U=14,u=15;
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

    const pray = Math.sin(ph); // shoulders gently rise/fall in prayer
    const sh = Math.round(pray * 1.1);
    const eyesClosed = (t >= 10 && t <= 26); // serenely closes & opens eyes!
    const cx = 36, hy = 25 + Math.round(pray * 0.6);

    // 1. White hood draped down the back!
    poly([
      [cx - 10, 32 + sh], [cx + 8, 32 + sh],
      [cx - 2, 48 + sh], [cx - 15, 43 + sh], [cx - 16, 35 + sh]
    ], (vx, vy) => vy > 0.8 ? G : (vx < 0.35 ? A : B));
    commit();

    // 2. Small boots peeking (y=61)
    rbox(cx - 7, 57, 7, 5, 2, H);
    rbox(cx + 1, 57, 7, 5, 2, H);
    commit();

    // 3. Long white & gold vestments!
    poly([
      [cx - 9, 34 + sh], [cx + 9, 34 + sh],
      [cx + 14, 59], [cx - 14, 59]
    ], (vx, vy) => {
      if (vy > 0.88) return G;
      if (vy > 0.80) return Y;
      if (vx > 0.68) return C;
      return vx < 0.32 ? W : A;
    });
    // Center gold stole with small cross
    rect(cx - 2, 35 + sh, 5, 22, Y);
    rect(cx - 1, 35 + sh, 3, 21, y);
    rect(cx - 1, 47, 3, 7, G);
    rect(cx - 3, 49, 7, 2, G);
    commit();

    // 4. Both sleeves meeting in quiet prayer at chest!
    cap(cx + 8, 37 + sh, cx + 4, 42 + sh, 2.8, B);
    cap(cx - 8, 37 + sh, cx + 1, 42 + sh, 3.0, (pu, pd, dx) => dx < -0.5 ? W : A);
    ell(cx + 3, 42 + sh, 3.2, 3.0, (nx, ny) => ny < 0 ? F : f);
    // Praying finger line
    line(cx + 3, 40 + sh, cx + 3, 43 + sh, K);
    commit();

    // 5. Gentle serene chibi head!
    ell(cx, hy, 11.2, 9.6, (nx, ny) => ny < -0.4 ? W : (nx > 0.65 || ny > 0.65 ? f : F));
    ell(cx - 11, hy + 1, 2.2, 2.6, F);
    commit();
    chibiEyes(cx + 2, hy + 2, eyesClosed, U, u, K, P, 1);
    // Soft bob brown hair
    ell(cx - 1, hy - 6.6, 12.0, 6.2, (nx, ny) => ny < -0.3 ? h : H);
    poly([[cx - 12, hy - 4], [cx - 11, hy + 7], [cx - 7, hy + 4], [cx - 7, hy - 4]], h);
    poly([[cx - 6, hy - 6], [cx - 3, hy - 2], [cx + 1, hy - 6]], h);
    poly([[cx + 2, hy - 6], [cx + 6, hy - 2], [cx + 10, hy - 5]], H);
    // Tiny golden hair clip
    rect(cx - 8, hy - 5, 3, 2, Y);
    commit();
  
    return flush();
  };
})();
return cleric_16bit;
}
]);
