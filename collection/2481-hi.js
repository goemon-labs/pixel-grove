window.pixelBatch("2481-hi",[
function(){
const berserker_hi = (() => {
  // 狂戦士　12fps・48コマ
  const S = 168;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const outL = new Uint8Array(S * S);
  const outM = new Uint8Array(S * S); // 0=empty, 1=fill, 2=outline
  const layerCol = new Uint32Array(S * S);
  const layerTag = new Uint8Array(S * S); // 0=empty, 1=fill
  const layerTmp = new Uint8Array(S * S);
  const bayer = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  let gx0 = S, gy0 = S, gx1 = -1, gy1 = -1;

  function hex(h) {
    const n = parseInt(h.charAt(0) === "#" ? h.slice(1) : h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const WHITE = hex("#fffdf6");
  function rgb(r, g, b) {
    const cr = r < 0 ? 0 : r > 255 ? 255 : r | 0;
    const cg = g < 0 ? 0 : g > 255 ? 255 : g | 0;
    const cb = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (cb << 16) | (cg << 8) | cr) >>> 0;
  }
  function mix(a, b, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return rgb(ar + (br - ar) * k + 0.5, ag + (bg - ag) * k + 0.5, ab + (bb - ab) * k + 0.5);
  }
  function ramp(hexStops, steps = 8) {
    const cs = hexStops.map(hex);
    if (cs.length === steps) return Uint32Array.from(cs);
    const res = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (cs.length - 1);
      const idx = Math.floor(f);
      res[i] = mix(cs[idx], cs[Math.min(cs.length - 1, idx + 1)], f - idx);
    }
    return res;
  }
  function sample(r, v, x, y, dAmt = 0.06) {
    const d = (bayer[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dAmt;
    let t = v + d;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    return r[Math.min(r.length - 1, Math.floor(t * r.length))];
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function begin() {
    out.fill(0);
    outL.fill(0);
    outM.fill(0);
    gx0 = S; gy0 = S; gx1 = -1; gy1 = -1;
  }
  function clearLayer() {
    if (bx1 >= bx0 && by1 >= by0) {
      for (let y = by0; y <= by1; y++) {
        const off = y * S;
        layerCol.fill(0, off + bx0, off + bx1 + 1);
        layerTag.fill(0, off + bx0, off + bx1 + 1);
      }
    }
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
  }
  function expandBBox(x, y) {
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lpx(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 2 || iy < 2 || ix >= S - 2 || iy >= S - 2 || !c) return;
    const i = iy * S + ix;
    layerCol[i] = c;
    layerTag[i] = 1;
    expandBBox(ix, iy);
  }
  function lpxR(x, y, c) {
    lpx(Math.round(x), Math.round(y), c);
  }
  function opx(x, y, c, mark = 1) {
    const ix = x | 0, iy = y | 0;
    if (ix < 1 || iy < 1 || ix >= S - 1 || iy >= S - 1 || !c) return;
    const i = iy * S + ix;
    out[i] = c;
    outM[i] = mark;
    if (ix < gx0) gx0 = ix;
    if (ix > gx1) gx1 = ix;
    if (iy < gy0) gy0 = iy;
    if (iy > gy1) gy1 = iy;
  }
  function splinePts(pts, closed = true, segs = 7) {
    const n = pts.length;
    if (n < 3) return pts.slice();
    const res = [];
    const cnt = closed ? n : n - 1;
    for (let i = 0; i < cnt; i++) {
      const p0 = pts[closed ? (i - 1 + n) % n : Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
      const p3 = pts[closed ? (i + 2) % n : Math.min(n - 1, i + 2)];
      for (let s = 0; s < segs; s++) {
        const t = s / segs, t2 = t * t, t3 = t2 * t;
        const x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
        const y = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
        res.push([x, y]);
      }
    }
    if (!closed) res.push(pts[n - 1]);
    return res;
  }
  function poly(pts, cOrFn) {
    const n = pts.length;
    if (n < 3) return;
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let i = 0; i < n; i++) {
      const px = pts[i][0], py = pts[i][1];
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
    const yStart = Math.max(2, Math.ceil(minY - 0.5));
    const yEnd = Math.min(S - 3, Math.floor(maxY + 0.5));
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    const isFn = typeof cOrFn === "function";
    const xs = [];
    for (let y = yStart; y <= yEnd; y++) {
      const sy = y + 0.001;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const y1 = pts[j][1], y2 = pts[i][1];
        if ((y1 <= sy && y2 > sy) || (y2 <= sy && y1 > sy)) {
          xs.push(pts[j][0] + (sy - y1) * (pts[i][0] - pts[j][0]) / (y2 - y1));
        }
      }
      if (xs.length < 2) continue;
      xs.sort((a, b) => a - b);
      const v = (y - minY) / h;
      const rowOff = y * S;
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xStart = Math.max(2, Math.ceil(xs[k] - 0.5));
        const xEnd = Math.min(S - 3, Math.floor(xs[k + 1] + 0.5));
        if (xEnd < xStart) continue;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
        if (xStart < bx0) bx0 = xStart;
        if (xEnd > bx1) bx1 = xEnd;
        for (let x = xStart; x <= xEnd; x++) {
          const c = isFn ? cOrFn((x - minX) / w, v, x, y) : cOrFn;
          if (c) {
            layerCol[rowOff + x] = c;
            layerTag[rowOff + x] = 1;
          }
        }
      }
    }
  }
  function spoly(pts, cOrFn, segs = 7) {
    poly(splinePts(pts, true, segs), cOrFn);
  }
  function ell(cx, cy, rx, ry, cOrFn, rot = 0) {
    const isFn = typeof cOrFn === "function";
    const cs = Math.cos(rot), sn = Math.sin(rot);
    const pad = Math.max(rx, ry) + 1;
    const x0 = Math.max(2, Math.floor(cx - pad)), x1 = Math.min(S - 3, Math.ceil(cx + pad));
    const y0 = Math.max(2, Math.floor(cy - pad)), y1 = Math.min(S - 3, Math.ceil(cy + pad));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      const rowOff = y * S;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const lx = rot ? (dx * cs + dy * sn) : dx;
        const ly = rot ? (-dx * sn + dy * cs) : dy;
        const nx = lx / rx, ny = ly / ry;
        const d2 = nx * nx + ny * ny;
        if (d2 <= 1.0) {
          const c = isFn ? cOrFn(nx, ny, d2, x, y) : cOrFn;
          if (c) {
            layerCol[rowOff + x] = c;
            layerTag[rowOff + x] = 1;
            expandBBox(x, y);
          }
        }
      }
    }
  }
  function rbox(x, y, w, h, rad, cOrFn) {
    const isFn = typeof cOrFn === "function";
    const x0 = Math.max(2, Math.round(x)), y0 = Math.max(2, Math.round(y));
    const x1 = Math.min(S - 3, Math.round(x + w) - 1), y1 = Math.min(S - 3, Math.round(y + h) - 1);
    const r = Math.min(rad, Math.max(0, (x1 - x0) / 2), Math.max(0, (y1 - y0) / 2));
    const rw = Math.max(1, x1 - x0), rh = Math.max(1, y1 - y0);
    for (let j = y0; j <= y1; j++) {
      const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
      const rowOff = j * S;
      for (let i = x0; i <= x1; i++) {
        const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
        if (dx * dx + dy * dy <= r * r + 0.45) {
          const c = isFn ? cOrFn((i - x0) / rw, (j - y0) / rh, i, j) : cOrFn;
          if (c) {
            layerCol[rowOff + i] = c;
            layerTag[rowOff + i] = 1;
            expandBBox(i, j);
          }
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, r1, r2, cOrFn) {
    const isFn = typeof cOrFn === "function";
    const rad = Math.max(r1, r2);
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const x0 = Math.max(2, Math.floor(Math.min(x1, x2) - rad - 1));
    const x3 = Math.min(S - 3, Math.ceil(Math.max(x1, x2) + rad + 1));
    const y0 = Math.max(2, Math.floor(Math.min(y1, y2) - rad - 1));
    const y3 = Math.min(S - 3, Math.ceil(Math.max(y1, y2) + rad + 1));
    for (let y = y0; y <= y3; y++) {
      const rowOff = y * S;
      for (let x = x0; x <= x3; x++) {
        const u = l2 > 0 ? clamp(((x - x1) * bx + (y - y1) * by) / l2, 0, 1) : 0;
        const px = x1 + bx * u, py = y1 + by * u;
        const lr = r1 + (r2 - r1) * u;
        const dx = x - px, dy = y - py;
        const d = Math.hypot(dx, dy);
        if (d <= lr) {
          const c = isFn ? cOrFn(u, lr > 0 ? d / lr : 0, dx, dy, x, y) : cOrFn;
          if (c) {
            layerCol[rowOff + x] = c;
            layerTag[rowOff + x] = 1;
            expandBBox(x, y);
          }
        }
      }
    }
  }
  function tube(pts, rFn, cOrFn, segs = 6) {
    const sp = splinePts(pts, false, segs);
    const isR = typeof rFn === "function";
    const isC = typeof cOrFn === "function";
    const m = sp.length - 1;
    // Track tight bbox and best normalized radial distance so segments blend seamlessly with zero ring seams!
    let tx0 = S, ty0 = S, tx1 = -1, ty1 = -1;
    const prev = [];
    for (let i = 0; i < m; i++) {
      const u0 = i / m, u1 = (i + 1) / m;
      const r0 = isR ? rFn(u0) : rFn;
      const r1 = isR ? rFn(u1) : rFn;
      const x1 = sp[i][0], y1 = sp[i][1], x2 = sp[i + 1][0], y2 = sp[i + 1][1];
      const rad = Math.max(r0, r1);
      const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
      const px0 = Math.max(2, Math.floor(Math.min(x1, x2) - rad - 1));
      const px1 = Math.min(S - 3, Math.ceil(Math.max(x1, x2) + rad + 1));
      const py0 = Math.max(2, Math.floor(Math.min(y1, y2) - rad - 1));
      const py1 = Math.min(S - 3, Math.ceil(Math.max(y1, y2) + rad + 1));
      if (px0 < tx0) tx0 = px0; if (px1 > tx1) tx1 = px1;
      if (py0 < ty0) ty0 = py0; if (py1 > ty1) ty1 = py1;
      for (let y = py0; y <= py1; y++) {
        const ro = y * S;
        for (let x = px0; x <= px1; x++) {
          const lu = l2 > 0 ? clamp(((x - x1) * bx + (y - y1) * by) / l2, 0, 1) : 0;
          const lr = r0 + (r1 - r0) * lu;
          const dx = x - (x1 + bx * lu), dy = y - (y1 + by * lu);
          const d = Math.hypot(dx, dy);
          if (d <= lr) {
            const idx = ro + x;
            const rd = lr > 0 ? d / lr : 0;
            const key = (rd * 250 + 1) | 0;
            const old = layerTmp[idx];
            if (!old || key < old) {
              layerTmp[idx] = key;
              prev.push(idx);
              const c = isC ? cOrFn(u0 + (u1 - u0) * lu, rd, dx, dy, x, y) : cOrFn;
              if (c) {
                layerCol[idx] = c;
                layerTag[idx] = 1;
                expandBBox(x, y);
              }
            }
          }
        }
      }
    }
    for (let k = 0; k < prev.length; k++) layerTmp[prev[k]] = 0;
  }
  function lline(x1, y1, x2, y2, c) {
    let ix = Math.round(x1), iy = Math.round(y1);
    const ex = Math.round(x2), ey = Math.round(y2);
    const dx = Math.abs(ex - ix), dy = Math.abs(ey - iy);
    const sx = ix < ex ? 1 : -1, sy = iy < ey ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      lpx(ix, iy, c);
      if (ix === ex && iy === ey) break;
      const e2 = err << 1;
      if (e2 > -dy) { err -= dy; ix += sx; }
      if (e2 < dx) { err += dx; iy += sy; }
    }
  }
  function oline(x1, y1, x2, y2, c) {
    let ix = Math.round(x1), iy = Math.round(y1);
    const ex = Math.round(x2), ey = Math.round(y2);
    const dx = Math.abs(ex - ix), dy = Math.abs(ey - iy);
    const sx = ix < ex ? 1 : -1, sy = iy < ey ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      opx(ix, iy, c, 1);
      if (ix === ex && iy === ey) break;
      const e2 = err << 1;
      if (e2 > -dy) { err -= dy; ix += sx; }
      if (e2 < dx) { err += dx; iy += sy; }
    }
  }
  function llineIf(x1, y1, x2, y2, c) {
    let ix = Math.round(x1), iy = Math.round(y1);
    const ex = Math.round(x2), ey = Math.round(y2);
    const dx = Math.abs(ex - ix), dy = Math.abs(ey - iy);
    const sx = ix < ex ? 1 : -1, sy = iy < ey ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      if (ix >= 2 && iy >= 2 && ix < S - 2 && iy < S - 2 && layerTag[iy * S + ix]) layerCol[iy * S + ix] = c;
      if (ix === ex && iy === ey) break;
      const e2 = err << 1;
      if (e2 > -dy) { err -= dy; ix += sx; }
      if (e2 < dx) { err += dx; iy += sy; }
    }
  }
  // Volumetric auto-shading on current layer before commit (adds bevel/normal shading + rim light!)
  function shadeLayer(colRamp, opt) {
    if (bx1 < bx0 || by1 < by0) return;
    const lx = opt && opt.lx !== undefined ? opt.lx : -0.62;
    const ly = opt && opt.ly !== undefined ? opt.ly : -0.78;
    const bias = opt && opt.bias !== undefined ? opt.bias : 0.56;
    const str = opt && opt.str !== undefined ? opt.str : 0.44;
    const rim = opt && opt.rim !== undefined ? opt.rim : 0.0;
    const rimCol = opt && opt.rimCol ? opt.rimCol : colRamp[Math.min(colRamp.length - 1, colRamp.length - 2)];
    const dither = opt && opt.dither !== undefined ? opt.dither : 0.055;
    const spec = opt && opt.spec !== undefined ? opt.spec : 0;
    const onlyCol = opt && opt.onlyCol ? opt.onlyCol : 0;
    const x0 = Math.max(2, bx0), x1 = Math.min(S - 3, bx1);
    const y0 = Math.max(2, by0), y1 = Math.min(S - 3, by1);
    // Compute 2-step chamfer normal inside bounding box
    for (let y = y0; y <= y1; y++) {
      const r0 = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r0 + x;
        if (!layerTag[i]) continue;
        if (onlyCol && layerCol[i] !== onlyCol) continue;
        let gx = 0, gy = 0, edge = 0;
        for (let oy = -2; oy <= 2; oy++) {
          const ro = (y + oy) * S;
          for (let ox = -2; ox <= 2; ox++) {
            if (!ox && !oy) continue;
            if (!layerTag[ro + x + ox]) {
              const wt = (Math.abs(ox) + Math.abs(oy) <= 2) ? 2 : 1;
              gx += ox * wt;
              gy += oy * wt;
              if (Math.abs(ox) + Math.abs(oy) === 1) edge = 1;
            }
          }
        }
        const len = Math.hypot(gx, gy);
        let nx = 0, ny = 0;
        if (len > 0.01) { nx = gx / len; ny = gy / len; }
        let lv = bias + (nx * lx + ny * ly) * str * Math.min(1, len / 6);
        if (edge && (nx * lx + ny * ly) < -0.35) lv -= 0.14;
        if (edge && rim > 0 && (nx * -lx + ny * -ly) > 0.52) {
          layerCol[i] = rimCol;
          continue;
        }
        if (spec > 0 && nx * lx + ny * ly > spec && len > 2) lv += 0.24;
        layerCol[i] = sample(colRamp, lv, x, y, dither);
      }
    }
  }
  // Commit current layer with selective 1px outline (warmer/lighter upper-left, deeper lower-right!)
  function commit(outDark, outLight, keepMask) {
    if (bx1 < bx0 || by1 < by0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(S - 2, bx1 + 1);
    const y0 = Math.max(1, by0 - 1), y1 = Math.min(S - 2, by1 + 1);
    const ol = outLight || outDark;
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (layerTag[i]) {
          out[i] = layerCol[i];
          outM[i] = 1;
          if (x < gx0) gx0 = x;
          if (x > gx1) gx1 = x;
          if (y < gy0) gy0 = y;
          if (y > gy1) gy1 = y;
        } else if (outDark) {
          const u = layerTag[i - S], d = layerTag[i + S], l = layerTag[i - 1], ri = layerTag[i + 1];
          if (u || d || l || ri) {
            if (!keepMask || !outM[i]) {
              const lit = (d || ri) && !(u || l);
              out[i] = lit ? ol : outDark;
              outM[i] = 2;
              if (x < gx0) gx0 = x;
              if (x > gx1) gx1 = x;
              if (y < gy0) gy0 = y;
              if (y > gy1) gy1 = y;
            }
          }
        }
      }
    }
    clearLayer();
  }
  // Commit without outline (for highlights, inner patterns, glowing particles, glasses glint)
  function commitRaw() {
    if (bx1 < bx0 || by1 < by0) return;
    for (let y = by0; y <= by1; y++) {
      const r = y * S;
      for (let x = bx0; x <= bx1; x++) {
        const i = r + x;
        if (layerTag[i]) {
          out[i] = layerCol[i];
          outM[i] = 1;
          if (x < gx0) gx0 = x;
          if (x > gx1) gx1 = x;
          if (y < gy0) gy0 = y;
          if (y > gy1) gy1 = y;
        }
      }
    }
    clearLayer();
  }
  // Subtle final outer silhouette grounding (2px shadow edge on lower overhangs only)
  function polishOuter(deepCol) {
    if (gx1 < gx0 || gy1 < gy0) return;
    const x0 = Math.max(1, gx0), x1 = Math.min(S - 2, gx1);
    const y0 = Math.max(Math.floor((gy0 + gy1) * 0.56), gy0), y1 = Math.min(S - 2, gy1);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (!outM[i] && outM[i - S] === 2 && !outM[i + S] && (outM[i - S - 1] === 1 || outM[i - S] === 1 || outM[i - S + 1] === 1)) {
          out[i] = deepCol;
          outM[i] = 2;
        }
      }
    }
  }
  function sparkle(cx, cy, r, cCore, cRay) {
    const ix = Math.round(cx), iy = Math.round(cy);
    opx(ix, iy, cCore, 1);
    for (let d = 1; d <= r; d++) {
      const c = d <= 1 ? cCore : cRay;
      opx(ix - d, iy, c, 1); opx(ix + d, iy, c, 1);
      opx(ix, iy - d, c, 1); opx(ix, iy + d, c, 1);
    }
    if (r >= 3) {
      opx(ix - 1, iy - 1, cRay, 1); opx(ix + 1, iy - 1, cRay, 1);
      opx(ix - 1, iy + 1, cRay, 1); opx(ix + 1, iy + 1, cRay, 1);
    }
  }
  function commitTo(buf, w) {
    if (bx1 < bx0 || by1 < by0) return;
    for (let y = by0; y <= by1; y++) {
      const sr = y * S, dr = y * w;
      for (let x = bx0; x <= bx1; x++) {
        if (layerTag[sr + x]) buf[dr + x] = layerCol[sr + x];
      }
    }
    clearLayer();
  }
  function flush() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  // Heroic RPG 3/4 right-facing head, face, eyes, and shaded limbs helpers
  function drawHeadBase(cx, cy, rx, ry, skinR, outD, outL, earOff = -1) {
    clearLayer();
    // Back/left ear
    ell(cx - rx + (earOff === -1 ? 0.6 : earOff), cy + 1.5, 2.7, 3.8, (nx, ny) => nx > 0.2 ? skinR[1] : (ny < -0.2 ? skinR[4] : skinR[3]));
    // Sculpted 3/4 RPG head silhouette (slight cheek curve & tapered chin!)
    spoly([
      [cx - rx * 0.92, cy - ry * 0.3],
      [cx - rx * 0.65, cy - ry * 0.95],
      [cx + rx * 0.18, cy - ry * 0.98],
      [cx + rx * 0.85, cy - ry * 0.58],
      [cx + rx * 0.96, cy - ry * 0.02],
      [cx + rx * 1.05, cy + ry * 0.20], // subtle RPG nose ridge
      [cx + rx * 0.90, cy + ry * 0.44],
      [cx + rx * 0.72, cy + ry * 0.78],
      [cx + rx * 0.22, cy + ry * 1.02],
      [cx - rx * 0.42, cy + ry * 0.90],
      [cx - rx * 0.88, cy + ry * 0.42]
    ], (u, v, x, y) => {
      const dx = (x - cx) / rx, dy = (y - cy) / ry;
      let lv = 0.62 - dx * 0.22 - dy * 0.28;
      if (dx > 0.55 && dy > 0.15) lv -= 0.10;
      if (dy > 0.68) lv -= 0.16;
      if (dy < -0.58) lv -= 0.12;
      return sample(skinR, lv, x, y, 0.045);
    }, 6);
    ell(cx - rx + 1.1, cy + 1.7, 1.1, 2.0, skinR[1]);
    commit(outD, outL);
  }

  function drawEyes3Q(cx, cy, opt) {
    const iris = opt.iris || hex("#2e589e");
    const irisHi = opt.irisHi || hex("#6ea8ff");
    const pupil = opt.pupil || hex("#1b1324");
    const lash = opt.lash || hex("#241421");
    const brow = opt.brow || lash;
    const blush = opt.blush || 0;
    const skinMid = opt.skinMid || 0;
    const mood = opt.mood || "normal"; // normal, happy, fierce, blink, closed, calm
    const mouth = opt.mouth || "smile"; // smile, grin, neutral, smirk, serious, open, none
    const exL = Math.round(cx - 2.2), exR = Math.round(cx + 6.5);
    const ey = Math.round(cy + 1);
    const eyeH = opt.eyeH || (mood === "fierce" ? 3 : 4);

    if (blush) {
      for (const [bx, by] of [[exL - 2, ey + eyeH + 1], [exL - 1, ey + eyeH + 1], [exL, ey + eyeH + 1], [exR + 1, ey + eyeH + 1], [exR + 2, ey + eyeH + 1]]) {
        opx(bx, by, blush, 1);
      }
    }
    if (mood === "blink" || mood === "closed") {
      for (let i = 0; i <= 4; i++) opx(exL - 1 + i, ey + 3 + (i === 0 || i === 4 ? -1 : 0), lash, 1);
      for (let i = 0; i <= 3; i++) opx(exR - 1 + i, ey + 3 + (i === 0 || i === 3 ? -1 : 0), lash, 1);
      opx(exL - 2, ey + 1, lash, 1);
      if (mood === "closed") {
        for (let i = 0; i <= 4; i++) opx(exL - 1 + i, ey - 2, brow, 1);
        for (let i = 0; i <= 3; i++) opx(exR - 1 + i, ey - 2, brow, 1);
      }
    } else if (mood === "happy") {
      for (const [sx, w] of [[exL - 1, 4], [exR - 1, 3]]) {
        opx(sx, ey + 2, lash, 1);
        opx(sx + 1, ey + 1, lash, 1);
        opx(sx + 2, ey + 1, lash, 1);
        opx(sx + w, ey + 2, lash, 1);
      }
      for (let i = 0; i <= 4; i++) opx(exL - 1 + i, ey - 3, brow, 1);
      for (let i = 0; i <= 3; i++) opx(exR - 1 + i, ey - 3, brow, 1);
    } else {
      const h = eyeH;
      for (let dy = 0; dy <= h; dy++) {
        for (let dx = 0; dx <= 3; dx++) {
          let c = WHITE;
          if (dx >= 1) {
            if (dy === 0) c = lash;
            else if (dy === h - 1 || dy === h) c = (dx === 2) ? irisHi : iris;
            else c = pupil;
          }
          if (dx === 1 && dy === 1) c = WHITE;
          opx(exL - 1 + dx, ey + dy, c, 1);
        }
      }
      for (let dx = -1; dx <= 3; dx++) opx(exL - 1 + dx, ey - (dx === 0 || dx === 1 || dx === 2 ? 1 : 0), lash, 1);
      for (let dy = 0; dy <= h; dy++) {
        for (let dx = 0; dx <= 2; dx++) {
          let c = WHITE;
          if (dy === 0) c = lash;
          else if (dy === h - 1 || dy === h) c = dx === 1 ? irisHi : iris;
          else c = pupil;
          if (dx === 1 && dy === 1) c = WHITE;
          opx(exR - 1 + dx, ey + dy, c, 1);
        }
      }
      for (let dx = 0; dx <= 2; dx++) opx(exR - 1 + dx, ey - 1, lash, 1);
      if (opt.nose) opx(exR - 2, ey + Math.max(4, h + 1), opt.nose, 1);
      if (mood === "fierce") {
        oline(exL - 2, ey - 4, exL + 3, ey - 2, brow);
        oline(exR - 2, ey - 2, exR + 2, ey - 4, brow);
      } else {
        for (let dx = -1; dx <= 3; dx++) opx(exL - 1 + dx, ey - 3 + (dx === -1 ? 1 : 0), brow, 1);
        for (let dx = -1; dx <= 2; dx++) opx(exR - 1 + dx, ey - 3 + (dx === 2 ? 1 : 0), brow, 1);
      }
    }
    const mx = Math.round(cx + 2), my = Math.round(cy + 8);
    if (mouth === "smile") {
      opx(mx - 1, my, lash, 1); opx(mx, my + 1, lash, 1); opx(mx + 1, my + 1, lash, 1); opx(mx + 2, my, lash, 1);
    } else if (mouth === "grin") {
      oline(mx - 2, my, mx + 2, my, lash);
      opx(mx - 1, my + 1, WHITE, 1); opx(mx, my + 1, WHITE, 1); opx(mx + 1, my + 1, WHITE, 1);
      opx(mx - 1, my + 2, lash, 1); opx(mx, my + 2, lash, 1); opx(mx + 1, my + 2, lash, 1);
    } else if (mouth === "open") {
      opx(mx - 1, my, lash, 1); opx(mx, my, lash, 1); opx(mx + 1, my, lash, 1);
      opx(mx, my + 1, blush || hex("#c94a58"), 1);
      opx(mx - 1, my + 2, lash, 1); opx(mx, my + 2, lash, 1); opx(mx + 1, my + 2, lash, 1);
    } else if (mouth === "smirk") {
      opx(mx - 1, my + 1, lash, 1); opx(mx, my + 1, lash, 1); opx(mx + 1, my, lash, 1); opx(mx + 2, my - 1, lash, 1);
    } else if (mouth === "serious" || mouth === "neutral") {
      opx(mx - 1, my + 1, lash, 1); opx(mx, my + 1, lash, 1); opx(mx + 1, my + 1, lash, 1);
    }
    if (skinMid) opx(exL, ey + 6, skinMid, 1);
  }


  const OUT_D = hex("#1f1210"), OUT_L = hex("#573128");
  const RED = ramp(["#5e1116", "#8f1e24", "#d63333", "#ff7059", "#ffa88f"], 7);
  const FUR = ramp(["#2c3038", "#484e59", "#707987", "#a6b0bf", "#d6deeb"], 7);
  const LEATH = ramp(["#331c0e", "#59331c", "#8f5530", "#c27b48"], 6);
  const GOLD = ramp(["#87580d", "#d4981e", "#ffd447"], 4);
  const SKIN = ramp(["#a86643", "#c78358", "#f2b88f", "#ffd9bd"], 6);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    begin();
    const inhale = Math.sin(ph);
    const up = Math.round(inhale * 3.5);
    const sway = Math.sin(ph) * 4.5;
    const blink = t >= 26 && t <= 28;
    const cx = 86, cy = 82 - Math.round(up * 0.4);
    const hx = cx + 2, hy = cy - 35;

    // 1. Sturdy heavy boots & wrapped legs (grounded y=148, NO weapons!)
    clearLayer();
    spoly([[cx + 6, cy + 16], [cx + 21, cy + 16], [cx + 24, 136], [cx + 9, 136]], (u, v, x, y) => sample(LEATH, 0.56 - u * 0.25, x, y, 0.04), 3);
    rbox(cx + 6, 133, 25, 14, 3, FUR[1]);
    commit(OUT_D, OUT_L);
    clearLayer();
    spoly([[cx - 21, cy + 16], [cx - 6, cy + 16], [cx - 7, 137], [cx - 23, 137]], (u, v, x, y) => sample(LEATH, 0.72 - u * 0.28, x, y, 0.04), 3);
    rbox(cx - 25, 134, 26, 14, 3, FUR[2]);
    commit(OUT_D, OUT_L);

    // 2. Brown leather armored torso + studded belt + diagonal chest strap!
    clearLayer();
    rbox(hx - 5, hy + 10, 10, 10, 2, SKIN[2]);
    spoly([[cx - 22, cy - 16], [cx + 23, cy - 16], [cx + 22, cy + 20], [cx - 22, cy + 20]], (u, v, x, y) => sample(LEATH, 0.72 - u * 0.30 - v * 0.16, x, y, 0.045), 3);
    llineIf(cx - 18, cy - 14, cx + 18, cy + 14, LEATH[0]);
    llineIf(cx - 16, cy - 14, cx + 20, cy + 14, LEATH[5]);
    rbox(cx - 22, cy + 12, 44, 8, 2, LEATH[0]);
    rbox(cx - 4, cy + 11, 10, 10, 2, GOLD[2]);
    commit(OUT_D, OUT_L);

    // 3. Shaggy grey wolf pelt draped organically across shoulders (animated tufts!)
    clearLayer();
    spoly([
      [cx - 18, cy - 22 - up * 0.3], [cx + 19, cy - 22 - up * 0.3],
      [cx + 34, cy - 10 - up * 0.3], [cx + 36, cy + 3 - up * 0.2],
      [cx + 26 + sway * 0.3, cy + 5], [cx + 18, cy - 3],
      [cx + 8 + sway * 0.3, cy + 6], [cx - 4, cy - 3],
      [cx - 14 + sway * 0.4, cy + 7], [cx - 24, cy - 2],
      [cx - 35 + sway * 0.5, cy + 3], [cx - 33, cy - 10 - up * 0.3]
    ], (u, v, x, y) => sample(FUR, 0.76 - u * 0.28 - v * 0.24 + (Math.sin(x * 0.7) > 0.3 ? 0.1 : -0.06), x, y, 0.045), 3);
    commit(OUT_D, OUT_L);

    // 4. Muscular bare brawling arms (NO weapons!)
    clearLayer();
    tube([[cx + 22, cy - 10], [cx + 32, cy + 6], [cx + 26, cy + 23]], u => 7.6 - u * 1.4, (u, rd, dx, dy, x, y) => sample(SKIN, 0.64 - rd * 0.32, x, y, 0.04), 4);
    ell(cx + 26, cy + 25, 6.8, 6.4, SKIN[2]);
    commit(OUT_D, OUT_L);
    clearLayer();
    tube([[cx - 23, cy - 9], [cx - 33, cy + 7], [cx - 24, cy + 24]], u => 8.0 - u * 1.4, (u, rd, dx, dy, x, y) => sample(SKIN, 0.78 - rd * 0.32, x, y, 0.04), 4);
    ell(cx - 23, cy + 26, 7.0, 6.6, SKIN[3]);
    commit(OUT_D, OUT_L);

    // 5. Fierce face + wild spiky red flaring hair!
    drawHeadBase(hx, hy, 11.2, 11.8, SKIN, hex("#4f281d"), hex("#824836"));
    drawEyes3Q(hx, hy, {
      iris: hex("#8f1e24"), irisHi: hex("#ff7059"), lash: OUT_D, brow: RED[1],
      nose: SKIN[0], eyeH: 3, mood: blink ? "blink" : "fierce", mouth: "grin"
    });
    clearLayer();
    spoly([
      [hx - 15, hy + 4], [hx - 22 - sway * 0.4, hy - 8], [hx - 16 - sway * 0.5, hy - 20],
      [hx - 8, hy - 14], [hx - 5 - sway * 0.4, hy - 28], [hx + 2, hy - 16],
      [hx + 8 - sway * 0.3, hy - 28], [hx + 12, hy - 15], [hx + 20, hy - 20],
      [hx + 16, hy - 6], [hx + 12, hy - 1], [hx + 7, hy - 7],
      [hx + 2, hy - 2], [hx - 4, hy - 7], [hx - 9, hy - 1]
    ], (u, v, x, y) => sample(RED, 0.78 - v * 0.32, x, y, 0.045), 3);
    commit(hex("#420b0e"), hex("#821f23"));

    polishOuter(OUT_D);
    return flush();
  };
})();
return berserker_hi;
},
function(){
const druid_hi = (() => {
  // ドルイド　12fps・48コマ
  const S = 168;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const outL = new Uint8Array(S * S);
  const outM = new Uint8Array(S * S); // 0=empty, 1=fill, 2=outline
  const layerCol = new Uint32Array(S * S);
  const layerTag = new Uint8Array(S * S); // 0=empty, 1=fill
  const layerTmp = new Uint8Array(S * S);
  const bayer = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  let gx0 = S, gy0 = S, gx1 = -1, gy1 = -1;

  function hex(h) {
    const n = parseInt(h.charAt(0) === "#" ? h.slice(1) : h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const WHITE = hex("#fffdf6");
  function rgb(r, g, b) {
    const cr = r < 0 ? 0 : r > 255 ? 255 : r | 0;
    const cg = g < 0 ? 0 : g > 255 ? 255 : g | 0;
    const cb = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (cb << 16) | (cg << 8) | cr) >>> 0;
  }
  function mix(a, b, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return rgb(ar + (br - ar) * k + 0.5, ag + (bg - ag) * k + 0.5, ab + (bb - ab) * k + 0.5);
  }
  function ramp(hexStops, steps = 8) {
    const cs = hexStops.map(hex);
    if (cs.length === steps) return Uint32Array.from(cs);
    const res = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (cs.length - 1);
      const idx = Math.floor(f);
      res[i] = mix(cs[idx], cs[Math.min(cs.length - 1, idx + 1)], f - idx);
    }
    return res;
  }
  function sample(r, v, x, y, dAmt = 0.06) {
    const d = (bayer[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dAmt;
    let t = v + d;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    return r[Math.min(r.length - 1, Math.floor(t * r.length))];
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function begin() {
    out.fill(0);
    outL.fill(0);
    outM.fill(0);
    gx0 = S; gy0 = S; gx1 = -1; gy1 = -1;
  }
  function clearLayer() {
    if (bx1 >= bx0 && by1 >= by0) {
      for (let y = by0; y <= by1; y++) {
        const off = y * S;
        layerCol.fill(0, off + bx0, off + bx1 + 1);
        layerTag.fill(0, off + bx0, off + bx1 + 1);
      }
    }
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
  }
  function expandBBox(x, y) {
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lpx(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 2 || iy < 2 || ix >= S - 2 || iy >= S - 2 || !c) return;
    const i = iy * S + ix;
    layerCol[i] = c;
    layerTag[i] = 1;
    expandBBox(ix, iy);
  }
  function lpxR(x, y, c) {
    lpx(Math.round(x), Math.round(y), c);
  }
  function opx(x, y, c, mark = 1) {
    const ix = x | 0, iy = y | 0;
    if (ix < 1 || iy < 1 || ix >= S - 1 || iy >= S - 1 || !c) return;
    const i = iy * S + ix;
    out[i] = c;
    outM[i] = mark;
    if (ix < gx0) gx0 = ix;
    if (ix > gx1) gx1 = ix;
    if (iy < gy0) gy0 = iy;
    if (iy > gy1) gy1 = iy;
  }
  function splinePts(pts, closed = true, segs = 7) {
    const n = pts.length;
    if (n < 3) return pts.slice();
    const res = [];
    const cnt = closed ? n : n - 1;
    for (let i = 0; i < cnt; i++) {
      const p0 = pts[closed ? (i - 1 + n) % n : Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
      const p3 = pts[closed ? (i + 2) % n : Math.min(n - 1, i + 2)];
      for (let s = 0; s < segs; s++) {
        const t = s / segs, t2 = t * t, t3 = t2 * t;
        const x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
        const y = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
        res.push([x, y]);
      }
    }
    if (!closed) res.push(pts[n - 1]);
    return res;
  }
  function poly(pts, cOrFn) {
    const n = pts.length;
    if (n < 3) return;
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let i = 0; i < n; i++) {
      const px = pts[i][0], py = pts[i][1];
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
    const yStart = Math.max(2, Math.ceil(minY - 0.5));
    const yEnd = Math.min(S - 3, Math.floor(maxY + 0.5));
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    const isFn = typeof cOrFn === "function";
    const xs = [];
    for (let y = yStart; y <= yEnd; y++) {
      const sy = y + 0.001;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const y1 = pts[j][1], y2 = pts[i][1];
        if ((y1 <= sy && y2 > sy) || (y2 <= sy && y1 > sy)) {
          xs.push(pts[j][0] + (sy - y1) * (pts[i][0] - pts[j][0]) / (y2 - y1));
        }
      }
      if (xs.length < 2) continue;
      xs.sort((a, b) => a - b);
      const v = (y - minY) / h;
      const rowOff = y * S;
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xStart = Math.max(2, Math.ceil(xs[k] - 0.5));
        const xEnd = Math.min(S - 3, Math.floor(xs[k + 1] + 0.5));
        if (xEnd < xStart) continue;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
        if (xStart < bx0) bx0 = xStart;
        if (xEnd > bx1) bx1 = xEnd;
        for (let x = xStart; x <= xEnd; x++) {
          const c = isFn ? cOrFn((x - minX) / w, v, x, y) : cOrFn;
          if (c) {
            layerCol[rowOff + x] = c;
            layerTag[rowOff + x] = 1;
          }
        }
      }
    }
  }
  function spoly(pts, cOrFn, segs = 7) {
    poly(splinePts(pts, true, segs), cOrFn);
  }
  function ell(cx, cy, rx, ry, cOrFn, rot = 0) {
    const isFn = typeof cOrFn === "function";
    const cs = Math.cos(rot), sn = Math.sin(rot);
    const pad = Math.max(rx, ry) + 1;
    const x0 = Math.max(2, Math.floor(cx - pad)), x1 = Math.min(S - 3, Math.ceil(cx + pad));
    const y0 = Math.max(2, Math.floor(cy - pad)), y1 = Math.min(S - 3, Math.ceil(cy + pad));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      const rowOff = y * S;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const lx = rot ? (dx * cs + dy * sn) : dx;
        const ly = rot ? (-dx * sn + dy * cs) : dy;
        const nx = lx / rx, ny = ly / ry;
        const d2 = nx * nx + ny * ny;
        if (d2 <= 1.0) {
          const c = isFn ? cOrFn(nx, ny, d2, x, y) : cOrFn;
          if (c) {
            layerCol[rowOff + x] = c;
            layerTag[rowOff + x] = 1;
            expandBBox(x, y);
          }
        }
      }
    }
  }
  function rbox(x, y, w, h, rad, cOrFn) {
    const isFn = typeof cOrFn === "function";
    const x0 = Math.max(2, Math.round(x)), y0 = Math.max(2, Math.round(y));
    const x1 = Math.min(S - 3, Math.round(x + w) - 1), y1 = Math.min(S - 3, Math.round(y + h) - 1);
    const r = Math.min(rad, Math.max(0, (x1 - x0) / 2), Math.max(0, (y1 - y0) / 2));
    const rw = Math.max(1, x1 - x0), rh = Math.max(1, y1 - y0);
    for (let j = y0; j <= y1; j++) {
      const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
      const rowOff = j * S;
      for (let i = x0; i <= x1; i++) {
        const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
        if (dx * dx + dy * dy <= r * r + 0.45) {
          const c = isFn ? cOrFn((i - x0) / rw, (j - y0) / rh, i, j) : cOrFn;
          if (c) {
            layerCol[rowOff + i] = c;
            layerTag[rowOff + i] = 1;
            expandBBox(i, j);
          }
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, r1, r2, cOrFn) {
    const isFn = typeof cOrFn === "function";
    const rad = Math.max(r1, r2);
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const x0 = Math.max(2, Math.floor(Math.min(x1, x2) - rad - 1));
    const x3 = Math.min(S - 3, Math.ceil(Math.max(x1, x2) + rad + 1));
    const y0 = Math.max(2, Math.floor(Math.min(y1, y2) - rad - 1));
    const y3 = Math.min(S - 3, Math.ceil(Math.max(y1, y2) + rad + 1));
    for (let y = y0; y <= y3; y++) {
      const rowOff = y * S;
      for (let x = x0; x <= x3; x++) {
        const u = l2 > 0 ? clamp(((x - x1) * bx + (y - y1) * by) / l2, 0, 1) : 0;
        const px = x1 + bx * u, py = y1 + by * u;
        const lr = r1 + (r2 - r1) * u;
        const dx = x - px, dy = y - py;
        const d = Math.hypot(dx, dy);
        if (d <= lr) {
          const c = isFn ? cOrFn(u, lr > 0 ? d / lr : 0, dx, dy, x, y) : cOrFn;
          if (c) {
            layerCol[rowOff + x] = c;
            layerTag[rowOff + x] = 1;
            expandBBox(x, y);
          }
        }
      }
    }
  }
  function tube(pts, rFn, cOrFn, segs = 6) {
    const sp = splinePts(pts, false, segs);
    const isR = typeof rFn === "function";
    const isC = typeof cOrFn === "function";
    const m = sp.length - 1;
    // Track tight bbox and best normalized radial distance so segments blend seamlessly with zero ring seams!
    let tx0 = S, ty0 = S, tx1 = -1, ty1 = -1;
    const prev = [];
    for (let i = 0; i < m; i++) {
      const u0 = i / m, u1 = (i + 1) / m;
      const r0 = isR ? rFn(u0) : rFn;
      const r1 = isR ? rFn(u1) : rFn;
      const x1 = sp[i][0], y1 = sp[i][1], x2 = sp[i + 1][0], y2 = sp[i + 1][1];
      const rad = Math.max(r0, r1);
      const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
      const px0 = Math.max(2, Math.floor(Math.min(x1, x2) - rad - 1));
      const px1 = Math.min(S - 3, Math.ceil(Math.max(x1, x2) + rad + 1));
      const py0 = Math.max(2, Math.floor(Math.min(y1, y2) - rad - 1));
      const py1 = Math.min(S - 3, Math.ceil(Math.max(y1, y2) + rad + 1));
      if (px0 < tx0) tx0 = px0; if (px1 > tx1) tx1 = px1;
      if (py0 < ty0) ty0 = py0; if (py1 > ty1) ty1 = py1;
      for (let y = py0; y <= py1; y++) {
        const ro = y * S;
        for (let x = px0; x <= px1; x++) {
          const lu = l2 > 0 ? clamp(((x - x1) * bx + (y - y1) * by) / l2, 0, 1) : 0;
          const lr = r0 + (r1 - r0) * lu;
          const dx = x - (x1 + bx * lu), dy = y - (y1 + by * lu);
          const d = Math.hypot(dx, dy);
          if (d <= lr) {
            const idx = ro + x;
            const rd = lr > 0 ? d / lr : 0;
            const key = (rd * 250 + 1) | 0;
            const old = layerTmp[idx];
            if (!old || key < old) {
              layerTmp[idx] = key;
              prev.push(idx);
              const c = isC ? cOrFn(u0 + (u1 - u0) * lu, rd, dx, dy, x, y) : cOrFn;
              if (c) {
                layerCol[idx] = c;
                layerTag[idx] = 1;
                expandBBox(x, y);
              }
            }
          }
        }
      }
    }
    for (let k = 0; k < prev.length; k++) layerTmp[prev[k]] = 0;
  }
  function lline(x1, y1, x2, y2, c) {
    let ix = Math.round(x1), iy = Math.round(y1);
    const ex = Math.round(x2), ey = Math.round(y2);
    const dx = Math.abs(ex - ix), dy = Math.abs(ey - iy);
    const sx = ix < ex ? 1 : -1, sy = iy < ey ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      lpx(ix, iy, c);
      if (ix === ex && iy === ey) break;
      const e2 = err << 1;
      if (e2 > -dy) { err -= dy; ix += sx; }
      if (e2 < dx) { err += dx; iy += sy; }
    }
  }
  function oline(x1, y1, x2, y2, c) {
    let ix = Math.round(x1), iy = Math.round(y1);
    const ex = Math.round(x2), ey = Math.round(y2);
    const dx = Math.abs(ex - ix), dy = Math.abs(ey - iy);
    const sx = ix < ex ? 1 : -1, sy = iy < ey ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      opx(ix, iy, c, 1);
      if (ix === ex && iy === ey) break;
      const e2 = err << 1;
      if (e2 > -dy) { err -= dy; ix += sx; }
      if (e2 < dx) { err += dx; iy += sy; }
    }
  }
  function llineIf(x1, y1, x2, y2, c) {
    let ix = Math.round(x1), iy = Math.round(y1);
    const ex = Math.round(x2), ey = Math.round(y2);
    const dx = Math.abs(ex - ix), dy = Math.abs(ey - iy);
    const sx = ix < ex ? 1 : -1, sy = iy < ey ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      if (ix >= 2 && iy >= 2 && ix < S - 2 && iy < S - 2 && layerTag[iy * S + ix]) layerCol[iy * S + ix] = c;
      if (ix === ex && iy === ey) break;
      const e2 = err << 1;
      if (e2 > -dy) { err -= dy; ix += sx; }
      if (e2 < dx) { err += dx; iy += sy; }
    }
  }
  // Volumetric auto-shading on current layer before commit (adds bevel/normal shading + rim light!)
  function shadeLayer(colRamp, opt) {
    if (bx1 < bx0 || by1 < by0) return;
    const lx = opt && opt.lx !== undefined ? opt.lx : -0.62;
    const ly = opt && opt.ly !== undefined ? opt.ly : -0.78;
    const bias = opt && opt.bias !== undefined ? opt.bias : 0.56;
    const str = opt && opt.str !== undefined ? opt.str : 0.44;
    const rim = opt && opt.rim !== undefined ? opt.rim : 0.0;
    const rimCol = opt && opt.rimCol ? opt.rimCol : colRamp[Math.min(colRamp.length - 1, colRamp.length - 2)];
    const dither = opt && opt.dither !== undefined ? opt.dither : 0.055;
    const spec = opt && opt.spec !== undefined ? opt.spec : 0;
    const onlyCol = opt && opt.onlyCol ? opt.onlyCol : 0;
    const x0 = Math.max(2, bx0), x1 = Math.min(S - 3, bx1);
    const y0 = Math.max(2, by0), y1 = Math.min(S - 3, by1);
    // Compute 2-step chamfer normal inside bounding box
    for (let y = y0; y <= y1; y++) {
      const r0 = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r0 + x;
        if (!layerTag[i]) continue;
        if (onlyCol && layerCol[i] !== onlyCol) continue;
        let gx = 0, gy = 0, edge = 0;
        for (let oy = -2; oy <= 2; oy++) {
          const ro = (y + oy) * S;
          for (let ox = -2; ox <= 2; ox++) {
            if (!ox && !oy) continue;
            if (!layerTag[ro + x + ox]) {
              const wt = (Math.abs(ox) + Math.abs(oy) <= 2) ? 2 : 1;
              gx += ox * wt;
              gy += oy * wt;
              if (Math.abs(ox) + Math.abs(oy) === 1) edge = 1;
            }
          }
        }
        const len = Math.hypot(gx, gy);
        let nx = 0, ny = 0;
        if (len > 0.01) { nx = gx / len; ny = gy / len; }
        let lv = bias + (nx * lx + ny * ly) * str * Math.min(1, len / 6);
        if (edge && (nx * lx + ny * ly) < -0.35) lv -= 0.14;
        if (edge && rim > 0 && (nx * -lx + ny * -ly) > 0.52) {
          layerCol[i] = rimCol;
          continue;
        }
        if (spec > 0 && nx * lx + ny * ly > spec && len > 2) lv += 0.24;
        layerCol[i] = sample(colRamp, lv, x, y, dither);
      }
    }
  }
  // Commit current layer with selective 1px outline (warmer/lighter upper-left, deeper lower-right!)
  function commit(outDark, outLight, keepMask) {
    if (bx1 < bx0 || by1 < by0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(S - 2, bx1 + 1);
    const y0 = Math.max(1, by0 - 1), y1 = Math.min(S - 2, by1 + 1);
    const ol = outLight || outDark;
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (layerTag[i]) {
          out[i] = layerCol[i];
          outM[i] = 1;
          if (x < gx0) gx0 = x;
          if (x > gx1) gx1 = x;
          if (y < gy0) gy0 = y;
          if (y > gy1) gy1 = y;
        } else if (outDark) {
          const u = layerTag[i - S], d = layerTag[i + S], l = layerTag[i - 1], ri = layerTag[i + 1];
          if (u || d || l || ri) {
            if (!keepMask || !outM[i]) {
              const lit = (d || ri) && !(u || l);
              out[i] = lit ? ol : outDark;
              outM[i] = 2;
              if (x < gx0) gx0 = x;
              if (x > gx1) gx1 = x;
              if (y < gy0) gy0 = y;
              if (y > gy1) gy1 = y;
            }
          }
        }
      }
    }
    clearLayer();
  }
  // Commit without outline (for highlights, inner patterns, glowing particles, glasses glint)
  function commitRaw() {
    if (bx1 < bx0 || by1 < by0) return;
    for (let y = by0; y <= by1; y++) {
      const r = y * S;
      for (let x = bx0; x <= bx1; x++) {
        const i = r + x;
        if (layerTag[i]) {
          out[i] = layerCol[i];
          outM[i] = 1;
          if (x < gx0) gx0 = x;
          if (x > gx1) gx1 = x;
          if (y < gy0) gy0 = y;
          if (y > gy1) gy1 = y;
        }
      }
    }
    clearLayer();
  }
  // Subtle final outer silhouette grounding (2px shadow edge on lower overhangs only)
  function polishOuter(deepCol) {
    if (gx1 < gx0 || gy1 < gy0) return;
    const x0 = Math.max(1, gx0), x1 = Math.min(S - 2, gx1);
    const y0 = Math.max(Math.floor((gy0 + gy1) * 0.56), gy0), y1 = Math.min(S - 2, gy1);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (!outM[i] && outM[i - S] === 2 && !outM[i + S] && (outM[i - S - 1] === 1 || outM[i - S] === 1 || outM[i - S + 1] === 1)) {
          out[i] = deepCol;
          outM[i] = 2;
        }
      }
    }
  }
  function sparkle(cx, cy, r, cCore, cRay) {
    const ix = Math.round(cx), iy = Math.round(cy);
    opx(ix, iy, cCore, 1);
    for (let d = 1; d <= r; d++) {
      const c = d <= 1 ? cCore : cRay;
      opx(ix - d, iy, c, 1); opx(ix + d, iy, c, 1);
      opx(ix, iy - d, c, 1); opx(ix, iy + d, c, 1);
    }
    if (r >= 3) {
      opx(ix - 1, iy - 1, cRay, 1); opx(ix + 1, iy - 1, cRay, 1);
      opx(ix - 1, iy + 1, cRay, 1); opx(ix + 1, iy + 1, cRay, 1);
    }
  }
  function commitTo(buf, w) {
    if (bx1 < bx0 || by1 < by0) return;
    for (let y = by0; y <= by1; y++) {
      const sr = y * S, dr = y * w;
      for (let x = bx0; x <= bx1; x++) {
        if (layerTag[sr + x]) buf[dr + x] = layerCol[sr + x];
      }
    }
    clearLayer();
  }
  function flush() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  // Heroic RPG 3/4 right-facing head, face, eyes, and shaded limbs helpers
  function drawHeadBase(cx, cy, rx, ry, skinR, outD, outL, earOff = -1) {
    clearLayer();
    // Back/left ear
    ell(cx - rx + (earOff === -1 ? 0.6 : earOff), cy + 1.5, 2.7, 3.8, (nx, ny) => nx > 0.2 ? skinR[1] : (ny < -0.2 ? skinR[4] : skinR[3]));
    // Sculpted 3/4 RPG head silhouette (slight cheek curve & tapered chin!)
    spoly([
      [cx - rx * 0.92, cy - ry * 0.3],
      [cx - rx * 0.65, cy - ry * 0.95],
      [cx + rx * 0.18, cy - ry * 0.98],
      [cx + rx * 0.85, cy - ry * 0.58],
      [cx + rx * 0.96, cy - ry * 0.02],
      [cx + rx * 1.05, cy + ry * 0.20], // subtle RPG nose ridge
      [cx + rx * 0.90, cy + ry * 0.44],
      [cx + rx * 0.72, cy + ry * 0.78],
      [cx + rx * 0.22, cy + ry * 1.02],
      [cx - rx * 0.42, cy + ry * 0.90],
      [cx - rx * 0.88, cy + ry * 0.42]
    ], (u, v, x, y) => {
      const dx = (x - cx) / rx, dy = (y - cy) / ry;
      let lv = 0.62 - dx * 0.22 - dy * 0.28;
      if (dx > 0.55 && dy > 0.15) lv -= 0.10;
      if (dy > 0.68) lv -= 0.16;
      if (dy < -0.58) lv -= 0.12;
      return sample(skinR, lv, x, y, 0.045);
    }, 6);
    ell(cx - rx + 1.1, cy + 1.7, 1.1, 2.0, skinR[1]);
    commit(outD, outL);
  }

  function drawEyes3Q(cx, cy, opt) {
    const iris = opt.iris || hex("#2e589e");
    const irisHi = opt.irisHi || hex("#6ea8ff");
    const pupil = opt.pupil || hex("#1b1324");
    const lash = opt.lash || hex("#241421");
    const brow = opt.brow || lash;
    const blush = opt.blush || 0;
    const skinMid = opt.skinMid || 0;
    const mood = opt.mood || "normal"; // normal, happy, fierce, blink, closed, calm
    const mouth = opt.mouth || "smile"; // smile, grin, neutral, smirk, serious, open, none
    const exL = Math.round(cx - 2.2), exR = Math.round(cx + 6.5);
    const ey = Math.round(cy + 1);
    const eyeH = opt.eyeH || (mood === "fierce" ? 3 : 4);

    if (blush) {
      for (const [bx, by] of [[exL - 2, ey + eyeH + 1], [exL - 1, ey + eyeH + 1], [exL, ey + eyeH + 1], [exR + 1, ey + eyeH + 1], [exR + 2, ey + eyeH + 1]]) {
        opx(bx, by, blush, 1);
      }
    }
    if (mood === "blink" || mood === "closed") {
      for (let i = 0; i <= 4; i++) opx(exL - 1 + i, ey + 3 + (i === 0 || i === 4 ? -1 : 0), lash, 1);
      for (let i = 0; i <= 3; i++) opx(exR - 1 + i, ey + 3 + (i === 0 || i === 3 ? -1 : 0), lash, 1);
      opx(exL - 2, ey + 1, lash, 1);
      if (mood === "closed") {
        for (let i = 0; i <= 4; i++) opx(exL - 1 + i, ey - 2, brow, 1);
        for (let i = 0; i <= 3; i++) opx(exR - 1 + i, ey - 2, brow, 1);
      }
    } else if (mood === "happy") {
      for (const [sx, w] of [[exL - 1, 4], [exR - 1, 3]]) {
        opx(sx, ey + 2, lash, 1);
        opx(sx + 1, ey + 1, lash, 1);
        opx(sx + 2, ey + 1, lash, 1);
        opx(sx + w, ey + 2, lash, 1);
      }
      for (let i = 0; i <= 4; i++) opx(exL - 1 + i, ey - 3, brow, 1);
      for (let i = 0; i <= 3; i++) opx(exR - 1 + i, ey - 3, brow, 1);
    } else {
      const h = eyeH;
      for (let dy = 0; dy <= h; dy++) {
        for (let dx = 0; dx <= 3; dx++) {
          let c = WHITE;
          if (dx >= 1) {
            if (dy === 0) c = lash;
            else if (dy === h - 1 || dy === h) c = (dx === 2) ? irisHi : iris;
            else c = pupil;
          }
          if (dx === 1 && dy === 1) c = WHITE;
          opx(exL - 1 + dx, ey + dy, c, 1);
        }
      }
      for (let dx = -1; dx <= 3; dx++) opx(exL - 1 + dx, ey - (dx === 0 || dx === 1 || dx === 2 ? 1 : 0), lash, 1);
      for (let dy = 0; dy <= h; dy++) {
        for (let dx = 0; dx <= 2; dx++) {
          let c = WHITE;
          if (dy === 0) c = lash;
          else if (dy === h - 1 || dy === h) c = dx === 1 ? irisHi : iris;
          else c = pupil;
          if (dx === 1 && dy === 1) c = WHITE;
          opx(exR - 1 + dx, ey + dy, c, 1);
        }
      }
      for (let dx = 0; dx <= 2; dx++) opx(exR - 1 + dx, ey - 1, lash, 1);
      if (opt.nose) opx(exR - 2, ey + Math.max(4, h + 1), opt.nose, 1);
      if (mood === "fierce") {
        oline(exL - 2, ey - 4, exL + 3, ey - 2, brow);
        oline(exR - 2, ey - 2, exR + 2, ey - 4, brow);
      } else {
        for (let dx = -1; dx <= 3; dx++) opx(exL - 1 + dx, ey - 3 + (dx === -1 ? 1 : 0), brow, 1);
        for (let dx = -1; dx <= 2; dx++) opx(exR - 1 + dx, ey - 3 + (dx === 2 ? 1 : 0), brow, 1);
      }
    }
    const mx = Math.round(cx + 2), my = Math.round(cy + 8);
    if (mouth === "smile") {
      opx(mx - 1, my, lash, 1); opx(mx, my + 1, lash, 1); opx(mx + 1, my + 1, lash, 1); opx(mx + 2, my, lash, 1);
    } else if (mouth === "grin") {
      oline(mx - 2, my, mx + 2, my, lash);
      opx(mx - 1, my + 1, WHITE, 1); opx(mx, my + 1, WHITE, 1); opx(mx + 1, my + 1, WHITE, 1);
      opx(mx - 1, my + 2, lash, 1); opx(mx, my + 2, lash, 1); opx(mx + 1, my + 2, lash, 1);
    } else if (mouth === "open") {
      opx(mx - 1, my, lash, 1); opx(mx, my, lash, 1); opx(mx + 1, my, lash, 1);
      opx(mx, my + 1, blush || hex("#c94a58"), 1);
      opx(mx - 1, my + 2, lash, 1); opx(mx, my + 2, lash, 1); opx(mx + 1, my + 2, lash, 1);
    } else if (mouth === "smirk") {
      opx(mx - 1, my + 1, lash, 1); opx(mx, my + 1, lash, 1); opx(mx + 1, my, lash, 1); opx(mx + 2, my - 1, lash, 1);
    } else if (mouth === "serious" || mouth === "neutral") {
      opx(mx - 1, my + 1, lash, 1); opx(mx, my + 1, lash, 1); opx(mx + 1, my + 1, lash, 1);
    }
    if (skinMid) opx(exL, ey + 6, skinMid, 1);
  }


  const OUT_D = hex("#182115"), OUT_L = hex("#3e5932");
  const GREEN = ramp(["#112e1d", "#1f4f32", "#2f7a44", "#58b354", "#a2e673"], 8);
  const HAIR = ramp(["#331d11", "#59331e", "#8f5530", "#c28151"], 6);
  const LEATH = ramp(["#422716", "#6e4226", "#a86b3e"], 4);
  const GOLD = hex("#ffd354");
  const SKIN = ramp(["#cf8e67", "#ebb28f", "#ffd1b3", "#ffe6d4"], 6);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    begin();
    const sway = Math.sin(ph) * 4.0;
    const blink = t >= 20 && t <= 22;
    const cx = 84, cy = 84;
    const hx = cx + 1, hy = cy - 39;

    // 1. Long flowing wavy brown hair behind shoulders!
    clearLayer();
    spoly([[hx - 14, hy - 8], [hx + 11, hy - 8], [hx + 15, hy + 24], [hx + 4, hy + 20], [hx - 6 + sway * 0.6, hy + 34], [hx - 18 + sway * 0.8, hy + 22], [hx - 20, hy + 6]], (u, v, x, y) => sample(HAIR, 0.56 - v * 0.24, x, y, 0.045), 4);
    commit(OUT_D, OUT_L);

    // 2. Boots peeking beneath nature robe (grounded y=148)
    clearLayer();
    rbox(cx - 10, 139, 12, 9, 3, LEATH[1]);
    rbox(cx + 4, 139, 12, 9, 3, LEATH[0]);
    commit(OUT_D, OUT_L);

    // 3. Deep green travel robe with leaf-hem & waist pouch! (NO staff!)
    clearLayer();
    rbox(hx - 4, hy + 10, 8, 9, 2, SKIN[2]);
    spoly([
      [cx - 13, cy - 16], [cx + 13, cy - 16], [cx + 18, cy + 12],
      [cx + 26 + sway * 0.3, cy + 56], [cx + 10 + sway * 0.4, cy + 60],
      [cx - 10 + sway * 0.6, cy + 59], [cx - 27 + sway * 0.8, cy + 55],
      [cx - 18, cy + 12]
    ], (u, v, x, y) => {
      if (v > 0.88) return sample(GREEN, 0.85 - u * 0.25, x, y, 0.03);
      return sample(GREEN, 0.68 - u * 0.30 - v * 0.14 + Math.sin(u * 12) * 0.12, x, y, 0.045);
    }, 4);
    // Draped shoulder leaf-capelet
    spoly([[cx - 19, cy - 17], [cx + 19, cy - 17], [cx + 24, cy - 2], [cx + 12, cy + 4], [cx, cy - 2], [cx - 12, cy + 4], [cx - 24, cy - 2]], (u, v, x, y) => sample(GREEN, 0.78 - u * 0.26 - v * 0.22, x, y, 0.04), 3);
    // Belt & leather waist pouch!
    rbox(cx - 16, cy + 8, 32, 6, 2, LEATH[1]);
    rbox(cx + 8, cy + 10, 12, 12, 3, LEATH[2]);
    lpxR(cx + 14, cy + 14, GOLD);
    commit(OUT_D, OUT_L);

    // 4. Gentle arms (NO staff!)
    clearLayer();
    tube([[cx + 13, cy - 8], [cx + 22, cy + 6], [cx + 20, cy + 20]], u => 4.8 - u * 0.9, (u, rd, dx, dy, x, y) => sample(GREEN, 0.56 - rd * 0.28, x, y, 0.04), 4);
    ell(cx + 20, cy + 22, 4.2, 4.0, SKIN[2]);
    commit(OUT_D, OUT_L);
    clearLayer();
    tube([[cx - 13, cy - 8], [cx - 21, cy + 6], [cx - 15, cy + 20]], u => 5.0 - u * 0.9, (u, rd, dx, dy, x, y) => sample(GREEN, 0.72 - rd * 0.3, x, y, 0.04), 4);
    ell(cx - 14, cy + 22, 4.4, 4.0, SKIN[3]);
    commit(OUT_D, OUT_L);

    // 5. Serene face + brown bangs + fresh green leaf crown!
    drawHeadBase(hx, hy, 10.6, 11.8, SKIN, hex("#593228"), hex("#8c5542"));
    drawEyes3Q(hx, hy, {
      iris: GREEN[2], irisHi: GREEN[6], lash: OUT_D, brow: HAIR[1],
      blush: hex("#f59ca4"), nose: SKIN[1], mood: blink ? "blink" : "calm", mouth: "smile"
    });
    clearLayer();
    spoly([[hx - 13, hy + 4], [hx - 13, hy - 9], [hx - 7, hy - 16], [hx + 4, hy - 17], [hx + 12, hy - 12], [hx + 14, hy - 4], [hx + 11, hy + 3], [hx + 8, hy - 6], [hx + 3, hy - 2], [hx - 2, hy - 7], [hx - 7, hy - 1], [hx - 10, hy + 3]], (u, v, x, y) => sample(HAIR, 0.68 - v * 0.24, x, y, 0.04), 4);
    // Fresh green leaf crown around forehead!
    const ls = sway * 0.25;
    for (const [lx, ly, ang] of [[hx - 10, hy - 11, -0.7], [hx - 4, hy - 14, -0.3], [hx + 3, hy - 14, 0.3], [hx + 9, hy - 11, 0.7]]) {
      ell(lx + ls, ly, 5.2, 2.8, (nx, ny) => ny < 0 ? GREEN[6] : GREEN[4], ang);
    }
    commit(OUT_D, OUT_L);

    polishOuter(OUT_D);
    return flush();
  };
})();
return druid_hi;
},
function(){
const blackmage_hi = (() => {
  // 黒魔導士　12fps・48コマ
  const S = 168;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const outL = new Uint8Array(S * S);
  const outM = new Uint8Array(S * S); // 0=empty, 1=fill, 2=outline
  const layerCol = new Uint32Array(S * S);
  const layerTag = new Uint8Array(S * S); // 0=empty, 1=fill
  const layerTmp = new Uint8Array(S * S);
  const bayer = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  let gx0 = S, gy0 = S, gx1 = -1, gy1 = -1;

  function hex(h) {
    const n = parseInt(h.charAt(0) === "#" ? h.slice(1) : h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const WHITE = hex("#fffdf6");
  function rgb(r, g, b) {
    const cr = r < 0 ? 0 : r > 255 ? 255 : r | 0;
    const cg = g < 0 ? 0 : g > 255 ? 255 : g | 0;
    const cb = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (cb << 16) | (cg << 8) | cr) >>> 0;
  }
  function mix(a, b, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return rgb(ar + (br - ar) * k + 0.5, ag + (bg - ag) * k + 0.5, ab + (bb - ab) * k + 0.5);
  }
  function ramp(hexStops, steps = 8) {
    const cs = hexStops.map(hex);
    if (cs.length === steps) return Uint32Array.from(cs);
    const res = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (cs.length - 1);
      const idx = Math.floor(f);
      res[i] = mix(cs[idx], cs[Math.min(cs.length - 1, idx + 1)], f - idx);
    }
    return res;
  }
  function sample(r, v, x, y, dAmt = 0.06) {
    const d = (bayer[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dAmt;
    let t = v + d;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    return r[Math.min(r.length - 1, Math.floor(t * r.length))];
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function begin() {
    out.fill(0);
    outL.fill(0);
    outM.fill(0);
    gx0 = S; gy0 = S; gx1 = -1; gy1 = -1;
  }
  function clearLayer() {
    if (bx1 >= bx0 && by1 >= by0) {
      for (let y = by0; y <= by1; y++) {
        const off = y * S;
        layerCol.fill(0, off + bx0, off + bx1 + 1);
        layerTag.fill(0, off + bx0, off + bx1 + 1);
      }
    }
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
  }
  function expandBBox(x, y) {
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lpx(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 2 || iy < 2 || ix >= S - 2 || iy >= S - 2 || !c) return;
    const i = iy * S + ix;
    layerCol[i] = c;
    layerTag[i] = 1;
    expandBBox(ix, iy);
  }
  function lpxR(x, y, c) {
    lpx(Math.round(x), Math.round(y), c);
  }
  function opx(x, y, c, mark = 1) {
    const ix = x | 0, iy = y | 0;
    if (ix < 1 || iy < 1 || ix >= S - 1 || iy >= S - 1 || !c) return;
    const i = iy * S + ix;
    out[i] = c;
    outM[i] = mark;
    if (ix < gx0) gx0 = ix;
    if (ix > gx1) gx1 = ix;
    if (iy < gy0) gy0 = iy;
    if (iy > gy1) gy1 = iy;
  }
  function splinePts(pts, closed = true, segs = 7) {
    const n = pts.length;
    if (n < 3) return pts.slice();
    const res = [];
    const cnt = closed ? n : n - 1;
    for (let i = 0; i < cnt; i++) {
      const p0 = pts[closed ? (i - 1 + n) % n : Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
      const p3 = pts[closed ? (i + 2) % n : Math.min(n - 1, i + 2)];
      for (let s = 0; s < segs; s++) {
        const t = s / segs, t2 = t * t, t3 = t2 * t;
        const x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
        const y = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
        res.push([x, y]);
      }
    }
    if (!closed) res.push(pts[n - 1]);
    return res;
  }
  function poly(pts, cOrFn) {
    const n = pts.length;
    if (n < 3) return;
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let i = 0; i < n; i++) {
      const px = pts[i][0], py = pts[i][1];
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
    const yStart = Math.max(2, Math.ceil(minY - 0.5));
    const yEnd = Math.min(S - 3, Math.floor(maxY + 0.5));
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    const isFn = typeof cOrFn === "function";
    const xs = [];
    for (let y = yStart; y <= yEnd; y++) {
      const sy = y + 0.001;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const y1 = pts[j][1], y2 = pts[i][1];
        if ((y1 <= sy && y2 > sy) || (y2 <= sy && y1 > sy)) {
          xs.push(pts[j][0] + (sy - y1) * (pts[i][0] - pts[j][0]) / (y2 - y1));
        }
      }
      if (xs.length < 2) continue;
      xs.sort((a, b) => a - b);
      const v = (y - minY) / h;
      const rowOff = y * S;
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xStart = Math.max(2, Math.ceil(xs[k] - 0.5));
        const xEnd = Math.min(S - 3, Math.floor(xs[k + 1] + 0.5));
        if (xEnd < xStart) continue;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
        if (xStart < bx0) bx0 = xStart;
        if (xEnd > bx1) bx1 = xEnd;
        for (let x = xStart; x <= xEnd; x++) {
          const c = isFn ? cOrFn((x - minX) / w, v, x, y) : cOrFn;
          if (c) {
            layerCol[rowOff + x] = c;
            layerTag[rowOff + x] = 1;
          }
        }
      }
    }
  }
  function spoly(pts, cOrFn, segs = 7) {
    poly(splinePts(pts, true, segs), cOrFn);
  }
  function ell(cx, cy, rx, ry, cOrFn, rot = 0) {
    const isFn = typeof cOrFn === "function";
    const cs = Math.cos(rot), sn = Math.sin(rot);
    const pad = Math.max(rx, ry) + 1;
    const x0 = Math.max(2, Math.floor(cx - pad)), x1 = Math.min(S - 3, Math.ceil(cx + pad));
    const y0 = Math.max(2, Math.floor(cy - pad)), y1 = Math.min(S - 3, Math.ceil(cy + pad));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      const rowOff = y * S;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const lx = rot ? (dx * cs + dy * sn) : dx;
        const ly = rot ? (-dx * sn + dy * cs) : dy;
        const nx = lx / rx, ny = ly / ry;
        const d2 = nx * nx + ny * ny;
        if (d2 <= 1.0) {
          const c = isFn ? cOrFn(nx, ny, d2, x, y) : cOrFn;
          if (c) {
            layerCol[rowOff + x] = c;
            layerTag[rowOff + x] = 1;
            expandBBox(x, y);
          }
        }
      }
    }
  }
  function rbox(x, y, w, h, rad, cOrFn) {
    const isFn = typeof cOrFn === "function";
    const x0 = Math.max(2, Math.round(x)), y0 = Math.max(2, Math.round(y));
    const x1 = Math.min(S - 3, Math.round(x + w) - 1), y1 = Math.min(S - 3, Math.round(y + h) - 1);
    const r = Math.min(rad, Math.max(0, (x1 - x0) / 2), Math.max(0, (y1 - y0) / 2));
    const rw = Math.max(1, x1 - x0), rh = Math.max(1, y1 - y0);
    for (let j = y0; j <= y1; j++) {
      const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
      const rowOff = j * S;
      for (let i = x0; i <= x1; i++) {
        const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
        if (dx * dx + dy * dy <= r * r + 0.45) {
          const c = isFn ? cOrFn((i - x0) / rw, (j - y0) / rh, i, j) : cOrFn;
          if (c) {
            layerCol[rowOff + i] = c;
            layerTag[rowOff + i] = 1;
            expandBBox(i, j);
          }
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, r1, r2, cOrFn) {
    const isFn = typeof cOrFn === "function";
    const rad = Math.max(r1, r2);
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const x0 = Math.max(2, Math.floor(Math.min(x1, x2) - rad - 1));
    const x3 = Math.min(S - 3, Math.ceil(Math.max(x1, x2) + rad + 1));
    const y0 = Math.max(2, Math.floor(Math.min(y1, y2) - rad - 1));
    const y3 = Math.min(S - 3, Math.ceil(Math.max(y1, y2) + rad + 1));
    for (let y = y0; y <= y3; y++) {
      const rowOff = y * S;
      for (let x = x0; x <= x3; x++) {
        const u = l2 > 0 ? clamp(((x - x1) * bx + (y - y1) * by) / l2, 0, 1) : 0;
        const px = x1 + bx * u, py = y1 + by * u;
        const lr = r1 + (r2 - r1) * u;
        const dx = x - px, dy = y - py;
        const d = Math.hypot(dx, dy);
        if (d <= lr) {
          const c = isFn ? cOrFn(u, lr > 0 ? d / lr : 0, dx, dy, x, y) : cOrFn;
          if (c) {
            layerCol[rowOff + x] = c;
            layerTag[rowOff + x] = 1;
            expandBBox(x, y);
          }
        }
      }
    }
  }
  function tube(pts, rFn, cOrFn, segs = 6) {
    const sp = splinePts(pts, false, segs);
    const isR = typeof rFn === "function";
    const isC = typeof cOrFn === "function";
    const m = sp.length - 1;
    // Track tight bbox and best normalized radial distance so segments blend seamlessly with zero ring seams!
    let tx0 = S, ty0 = S, tx1 = -1, ty1 = -1;
    const prev = [];
    for (let i = 0; i < m; i++) {
      const u0 = i / m, u1 = (i + 1) / m;
      const r0 = isR ? rFn(u0) : rFn;
      const r1 = isR ? rFn(u1) : rFn;
      const x1 = sp[i][0], y1 = sp[i][1], x2 = sp[i + 1][0], y2 = sp[i + 1][1];
      const rad = Math.max(r0, r1);
      const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
      const px0 = Math.max(2, Math.floor(Math.min(x1, x2) - rad - 1));
      const px1 = Math.min(S - 3, Math.ceil(Math.max(x1, x2) + rad + 1));
      const py0 = Math.max(2, Math.floor(Math.min(y1, y2) - rad - 1));
      const py1 = Math.min(S - 3, Math.ceil(Math.max(y1, y2) + rad + 1));
      if (px0 < tx0) tx0 = px0; if (px1 > tx1) tx1 = px1;
      if (py0 < ty0) ty0 = py0; if (py1 > ty1) ty1 = py1;
      for (let y = py0; y <= py1; y++) {
        const ro = y * S;
        for (let x = px0; x <= px1; x++) {
          const lu = l2 > 0 ? clamp(((x - x1) * bx + (y - y1) * by) / l2, 0, 1) : 0;
          const lr = r0 + (r1 - r0) * lu;
          const dx = x - (x1 + bx * lu), dy = y - (y1 + by * lu);
          const d = Math.hypot(dx, dy);
          if (d <= lr) {
            const idx = ro + x;
            const rd = lr > 0 ? d / lr : 0;
            const key = (rd * 250 + 1) | 0;
            const old = layerTmp[idx];
            if (!old || key < old) {
              layerTmp[idx] = key;
              prev.push(idx);
              const c = isC ? cOrFn(u0 + (u1 - u0) * lu, rd, dx, dy, x, y) : cOrFn;
              if (c) {
                layerCol[idx] = c;
                layerTag[idx] = 1;
                expandBBox(x, y);
              }
            }
          }
        }
      }
    }
    for (let k = 0; k < prev.length; k++) layerTmp[prev[k]] = 0;
  }
  function lline(x1, y1, x2, y2, c) {
    let ix = Math.round(x1), iy = Math.round(y1);
    const ex = Math.round(x2), ey = Math.round(y2);
    const dx = Math.abs(ex - ix), dy = Math.abs(ey - iy);
    const sx = ix < ex ? 1 : -1, sy = iy < ey ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      lpx(ix, iy, c);
      if (ix === ex && iy === ey) break;
      const e2 = err << 1;
      if (e2 > -dy) { err -= dy; ix += sx; }
      if (e2 < dx) { err += dx; iy += sy; }
    }
  }
  function oline(x1, y1, x2, y2, c) {
    let ix = Math.round(x1), iy = Math.round(y1);
    const ex = Math.round(x2), ey = Math.round(y2);
    const dx = Math.abs(ex - ix), dy = Math.abs(ey - iy);
    const sx = ix < ex ? 1 : -1, sy = iy < ey ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      opx(ix, iy, c, 1);
      if (ix === ex && iy === ey) break;
      const e2 = err << 1;
      if (e2 > -dy) { err -= dy; ix += sx; }
      if (e2 < dx) { err += dx; iy += sy; }
    }
  }
  function llineIf(x1, y1, x2, y2, c) {
    let ix = Math.round(x1), iy = Math.round(y1);
    const ex = Math.round(x2), ey = Math.round(y2);
    const dx = Math.abs(ex - ix), dy = Math.abs(ey - iy);
    const sx = ix < ex ? 1 : -1, sy = iy < ey ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      if (ix >= 2 && iy >= 2 && ix < S - 2 && iy < S - 2 && layerTag[iy * S + ix]) layerCol[iy * S + ix] = c;
      if (ix === ex && iy === ey) break;
      const e2 = err << 1;
      if (e2 > -dy) { err -= dy; ix += sx; }
      if (e2 < dx) { err += dx; iy += sy; }
    }
  }
  // Volumetric auto-shading on current layer before commit (adds bevel/normal shading + rim light!)
  function shadeLayer(colRamp, opt) {
    if (bx1 < bx0 || by1 < by0) return;
    const lx = opt && opt.lx !== undefined ? opt.lx : -0.62;
    const ly = opt && opt.ly !== undefined ? opt.ly : -0.78;
    const bias = opt && opt.bias !== undefined ? opt.bias : 0.56;
    const str = opt && opt.str !== undefined ? opt.str : 0.44;
    const rim = opt && opt.rim !== undefined ? opt.rim : 0.0;
    const rimCol = opt && opt.rimCol ? opt.rimCol : colRamp[Math.min(colRamp.length - 1, colRamp.length - 2)];
    const dither = opt && opt.dither !== undefined ? opt.dither : 0.055;
    const spec = opt && opt.spec !== undefined ? opt.spec : 0;
    const onlyCol = opt && opt.onlyCol ? opt.onlyCol : 0;
    const x0 = Math.max(2, bx0), x1 = Math.min(S - 3, bx1);
    const y0 = Math.max(2, by0), y1 = Math.min(S - 3, by1);
    // Compute 2-step chamfer normal inside bounding box
    for (let y = y0; y <= y1; y++) {
      const r0 = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r0 + x;
        if (!layerTag[i]) continue;
        if (onlyCol && layerCol[i] !== onlyCol) continue;
        let gx = 0, gy = 0, edge = 0;
        for (let oy = -2; oy <= 2; oy++) {
          const ro = (y + oy) * S;
          for (let ox = -2; ox <= 2; ox++) {
            if (!ox && !oy) continue;
            if (!layerTag[ro + x + ox]) {
              const wt = (Math.abs(ox) + Math.abs(oy) <= 2) ? 2 : 1;
              gx += ox * wt;
              gy += oy * wt;
              if (Math.abs(ox) + Math.abs(oy) === 1) edge = 1;
            }
          }
        }
        const len = Math.hypot(gx, gy);
        let nx = 0, ny = 0;
        if (len > 0.01) { nx = gx / len; ny = gy / len; }
        let lv = bias + (nx * lx + ny * ly) * str * Math.min(1, len / 6);
        if (edge && (nx * lx + ny * ly) < -0.35) lv -= 0.14;
        if (edge && rim > 0 && (nx * -lx + ny * -ly) > 0.52) {
          layerCol[i] = rimCol;
          continue;
        }
        if (spec > 0 && nx * lx + ny * ly > spec && len > 2) lv += 0.24;
        layerCol[i] = sample(colRamp, lv, x, y, dither);
      }
    }
  }
  // Commit current layer with selective 1px outline (warmer/lighter upper-left, deeper lower-right!)
  function commit(outDark, outLight, keepMask) {
    if (bx1 < bx0 || by1 < by0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(S - 2, bx1 + 1);
    const y0 = Math.max(1, by0 - 1), y1 = Math.min(S - 2, by1 + 1);
    const ol = outLight || outDark;
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (layerTag[i]) {
          out[i] = layerCol[i];
          outM[i] = 1;
          if (x < gx0) gx0 = x;
          if (x > gx1) gx1 = x;
          if (y < gy0) gy0 = y;
          if (y > gy1) gy1 = y;
        } else if (outDark) {
          const u = layerTag[i - S], d = layerTag[i + S], l = layerTag[i - 1], ri = layerTag[i + 1];
          if (u || d || l || ri) {
            if (!keepMask || !outM[i]) {
              const lit = (d || ri) && !(u || l);
              out[i] = lit ? ol : outDark;
              outM[i] = 2;
              if (x < gx0) gx0 = x;
              if (x > gx1) gx1 = x;
              if (y < gy0) gy0 = y;
              if (y > gy1) gy1 = y;
            }
          }
        }
      }
    }
    clearLayer();
  }
  // Commit without outline (for highlights, inner patterns, glowing particles, glasses glint)
  function commitRaw() {
    if (bx1 < bx0 || by1 < by0) return;
    for (let y = by0; y <= by1; y++) {
      const r = y * S;
      for (let x = bx0; x <= bx1; x++) {
        const i = r + x;
        if (layerTag[i]) {
          out[i] = layerCol[i];
          outM[i] = 1;
          if (x < gx0) gx0 = x;
          if (x > gx1) gx1 = x;
          if (y < gy0) gy0 = y;
          if (y > gy1) gy1 = y;
        }
      }
    }
    clearLayer();
  }
  // Subtle final outer silhouette grounding (2px shadow edge on lower overhangs only)
  function polishOuter(deepCol) {
    if (gx1 < gx0 || gy1 < gy0) return;
    const x0 = Math.max(1, gx0), x1 = Math.min(S - 2, gx1);
    const y0 = Math.max(Math.floor((gy0 + gy1) * 0.56), gy0), y1 = Math.min(S - 2, gy1);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (!outM[i] && outM[i - S] === 2 && !outM[i + S] && (outM[i - S - 1] === 1 || outM[i - S] === 1 || outM[i - S + 1] === 1)) {
          out[i] = deepCol;
          outM[i] = 2;
        }
      }
    }
  }
  function sparkle(cx, cy, r, cCore, cRay) {
    const ix = Math.round(cx), iy = Math.round(cy);
    opx(ix, iy, cCore, 1);
    for (let d = 1; d <= r; d++) {
      const c = d <= 1 ? cCore : cRay;
      opx(ix - d, iy, c, 1); opx(ix + d, iy, c, 1);
      opx(ix, iy - d, c, 1); opx(ix, iy + d, c, 1);
    }
    if (r >= 3) {
      opx(ix - 1, iy - 1, cRay, 1); opx(ix + 1, iy - 1, cRay, 1);
      opx(ix - 1, iy + 1, cRay, 1); opx(ix + 1, iy + 1, cRay, 1);
    }
  }
  function commitTo(buf, w) {
    if (bx1 < bx0 || by1 < by0) return;
    for (let y = by0; y <= by1; y++) {
      const sr = y * S, dr = y * w;
      for (let x = bx0; x <= bx1; x++) {
        if (layerTag[sr + x]) buf[dr + x] = layerCol[sr + x];
      }
    }
    clearLayer();
  }
  function flush() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }


  const OUT_D = hex("#0c081a"), OUT_L = hex("#323a6e");
  const HAT = ramp(["#0d1026", "#181c3d", "#2a3369", "#3f5099", "#6077c4"], 8);
  const ROBE = ramp(["#0f2461", "#1e42a6", "#3b73e0", "#75aaff"], 7);
  const GOLD = ramp(["#7a4a0e", "#c98820", "#ffd354", "#fff7a8"], 6);
  const VOID = hex("#090710");

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    begin();
    const blink = (t >= 18 && t <= 20) || (t >= 42 && t <= 43);
    const tipSway = Math.sin(ph) * 7.5;
    const sway = Math.sin(ph) * 4.5;
    const cx = 86, cy = 88;
    const hx = cx + 2, hy = cy - 30;

    // 1. Boots peeking (grounded y=148)
    clearLayer();
    rbox(cx - 10, 139, 12, 9, 3, HAT[1]);
    rbox(cx + 4, 139, 12, 9, 3, HAT[0]);
    commit(OUT_D, OUT_L);

    // 2. Flowing royal-blue wizard robe with gold hem & collar! (NO staff!)
    clearLayer();
    spoly([
      [cx - 15, cy - 12], [cx + 15, cy - 12], [cx + 22, cy + 16],
      [cx + 28 + sway * 0.4, cy + 52], [cx + 10 + sway * 0.5, cy + 56],
      [cx - 12 + sway * 0.7, cy + 55], [cx - 29 + sway, cy + 50],
      [cx - 22, cy + 16]
    ], (u, v, x, y) => {
      if (v > 0.87) return sample(GOLD, 0.76 - u * 0.3, x, y, 0.03);
      return sample(ROBE, 0.72 - u * 0.30 - v * 0.14 + Math.sin(u * 12) * 0.12, x, y, 0.045);
    }, 4);
    // High dark collar trim
    spoly([[cx - 19, cy - 15], [cx + 19, cy - 15], [cx + 16, cy - 5], [cx - 17, cy - 5]], GOLD[2], 3);
    commit(OUT_D, OUT_L);

    // 3. Wide draped wizard sleeves!
    clearLayer();
    tube([[cx + 14, cy - 8], [cx + 25, cy + 8], [cx + 24, cy + 22]], u => 6.2 + u * 2.5, (u, rd, dx, dy, x, y) => sample(ROBE, 0.56 - rd * 0.3, x, y, 0.04), 4);
    tube([[cx - 14, cy - 8], [cx - 25, cy + 8], [cx - 20, cy + 24]], u => 6.4 + u * 2.6, (u, rd, dx, dy, x, y) => sample(ROBE, 0.76 - rd * 0.3, x, y, 0.04), 4);
    commit(OUT_D, OUT_L);

    // 4. Shadowed void face with glowing round yellow RPG eyes!
    clearLayer();
    ell(hx, hy + 4, 14.5, 13.0, VOID);
    commit(OUT_D, OUT_L);
    const ey = Math.round(hy + 4);
    if (blink) {
      oline(hx - 6, ey, hx - 1, ey, GOLD[3]);
      oline(hx + 4, ey, hx + 9, ey, GOLD[3]);
    } else {
      clearLayer();
      ell(hx - 3, ey, 3.6, 5.2, GOLD[4]);
      ell(hx + 7, ey, 3.2, 5.0, GOLD[4]);
      commitRaw();
      opx(hx - 4, ey - 2, WHITE, 1);
      opx(hx + 6, ey - 2, WHITE, 1);
    }

    // 5. Oversized floppy deep navy pointed wizard hat (bent tip sways left!)
    clearLayer();
    // Tall floppy curved cone
    spoly([
      [hx - 20, hy - 8], [hx - 14, hy - 34], [hx - 36 + tipSway, hy - 48 + Math.abs(tipSway) * 0.25],
      [hx - 26 + tipSway * 0.8, hy - 62 + Math.abs(tipSway) * 0.2], [hx - 2, hy - 44],
      [hx + 16, hy - 22], [hx + 19, hy - 8]
    ], (u, v, x, y) => {
      if (v > 0.82) return sample(GOLD, 0.74 - u * 0.35, x, y, 0.03);
      return sample(HAT, 0.74 - u * 0.32 - v * 0.16, x, y, 0.045);
    }, 4);
    // Wide sweeping floppy brim!
    spoly([
      [hx - 42, hy - 2], [hx - 20, hy - 14], [hx + 20, hy - 14],
      [hx + 38, hy - 1], [hx + 18, hy + 2], [hx - 18, hy + 3]
    ], (u, v, x, y) => sample(HAT, 0.76 - u * 0.32 - v * 0.22, x, y, 0.045), 4);
    commit(OUT_D, OUT_L);

    polishOuter(OUT_D);
    return flush();
  };
})();
return blackmage_hi;
},
function(){
const adventurer_hi = (() => {
  // 冒険者　12fps・48コマ
  const S = 168;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const outL = new Uint8Array(S * S);
  const outM = new Uint8Array(S * S); // 0=empty, 1=fill, 2=outline
  const layerCol = new Uint32Array(S * S);
  const layerTag = new Uint8Array(S * S); // 0=empty, 1=fill
  const layerTmp = new Uint8Array(S * S);
  const bayer = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  let gx0 = S, gy0 = S, gx1 = -1, gy1 = -1;

  function hex(h) {
    const n = parseInt(h.charAt(0) === "#" ? h.slice(1) : h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const WHITE = hex("#fffdf6");
  function rgb(r, g, b) {
    const cr = r < 0 ? 0 : r > 255 ? 255 : r | 0;
    const cg = g < 0 ? 0 : g > 255 ? 255 : g | 0;
    const cb = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (cb << 16) | (cg << 8) | cr) >>> 0;
  }
  function mix(a, b, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return rgb(ar + (br - ar) * k + 0.5, ag + (bg - ag) * k + 0.5, ab + (bb - ab) * k + 0.5);
  }
  function ramp(hexStops, steps = 8) {
    const cs = hexStops.map(hex);
    if (cs.length === steps) return Uint32Array.from(cs);
    const res = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (cs.length - 1);
      const idx = Math.floor(f);
      res[i] = mix(cs[idx], cs[Math.min(cs.length - 1, idx + 1)], f - idx);
    }
    return res;
  }
  function sample(r, v, x, y, dAmt = 0.06) {
    const d = (bayer[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dAmt;
    let t = v + d;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    return r[Math.min(r.length - 1, Math.floor(t * r.length))];
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function begin() {
    out.fill(0);
    outL.fill(0);
    outM.fill(0);
    gx0 = S; gy0 = S; gx1 = -1; gy1 = -1;
  }
  function clearLayer() {
    if (bx1 >= bx0 && by1 >= by0) {
      for (let y = by0; y <= by1; y++) {
        const off = y * S;
        layerCol.fill(0, off + bx0, off + bx1 + 1);
        layerTag.fill(0, off + bx0, off + bx1 + 1);
      }
    }
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
  }
  function expandBBox(x, y) {
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lpx(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 2 || iy < 2 || ix >= S - 2 || iy >= S - 2 || !c) return;
    const i = iy * S + ix;
    layerCol[i] = c;
    layerTag[i] = 1;
    expandBBox(ix, iy);
  }
  function lpxR(x, y, c) {
    lpx(Math.round(x), Math.round(y), c);
  }
  function opx(x, y, c, mark = 1) {
    const ix = x | 0, iy = y | 0;
    if (ix < 1 || iy < 1 || ix >= S - 1 || iy >= S - 1 || !c) return;
    const i = iy * S + ix;
    out[i] = c;
    outM[i] = mark;
    if (ix < gx0) gx0 = ix;
    if (ix > gx1) gx1 = ix;
    if (iy < gy0) gy0 = iy;
    if (iy > gy1) gy1 = iy;
  }
  function splinePts(pts, closed = true, segs = 7) {
    const n = pts.length;
    if (n < 3) return pts.slice();
    const res = [];
    const cnt = closed ? n : n - 1;
    for (let i = 0; i < cnt; i++) {
      const p0 = pts[closed ? (i - 1 + n) % n : Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
      const p3 = pts[closed ? (i + 2) % n : Math.min(n - 1, i + 2)];
      for (let s = 0; s < segs; s++) {
        const t = s / segs, t2 = t * t, t3 = t2 * t;
        const x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
        const y = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
        res.push([x, y]);
      }
    }
    if (!closed) res.push(pts[n - 1]);
    return res;
  }
  function poly(pts, cOrFn) {
    const n = pts.length;
    if (n < 3) return;
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let i = 0; i < n; i++) {
      const px = pts[i][0], py = pts[i][1];
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
    const yStart = Math.max(2, Math.ceil(minY - 0.5));
    const yEnd = Math.min(S - 3, Math.floor(maxY + 0.5));
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    const isFn = typeof cOrFn === "function";
    const xs = [];
    for (let y = yStart; y <= yEnd; y++) {
      const sy = y + 0.001;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const y1 = pts[j][1], y2 = pts[i][1];
        if ((y1 <= sy && y2 > sy) || (y2 <= sy && y1 > sy)) {
          xs.push(pts[j][0] + (sy - y1) * (pts[i][0] - pts[j][0]) / (y2 - y1));
        }
      }
      if (xs.length < 2) continue;
      xs.sort((a, b) => a - b);
      const v = (y - minY) / h;
      const rowOff = y * S;
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xStart = Math.max(2, Math.ceil(xs[k] - 0.5));
        const xEnd = Math.min(S - 3, Math.floor(xs[k + 1] + 0.5));
        if (xEnd < xStart) continue;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
        if (xStart < bx0) bx0 = xStart;
        if (xEnd > bx1) bx1 = xEnd;
        for (let x = xStart; x <= xEnd; x++) {
          const c = isFn ? cOrFn((x - minX) / w, v, x, y) : cOrFn;
          if (c) {
            layerCol[rowOff + x] = c;
            layerTag[rowOff + x] = 1;
          }
        }
      }
    }
  }
  function spoly(pts, cOrFn, segs = 7) {
    poly(splinePts(pts, true, segs), cOrFn);
  }
  function ell(cx, cy, rx, ry, cOrFn, rot = 0) {
    const isFn = typeof cOrFn === "function";
    const cs = Math.cos(rot), sn = Math.sin(rot);
    const pad = Math.max(rx, ry) + 1;
    const x0 = Math.max(2, Math.floor(cx - pad)), x1 = Math.min(S - 3, Math.ceil(cx + pad));
    const y0 = Math.max(2, Math.floor(cy - pad)), y1 = Math.min(S - 3, Math.ceil(cy + pad));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      const rowOff = y * S;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const lx = rot ? (dx * cs + dy * sn) : dx;
        const ly = rot ? (-dx * sn + dy * cs) : dy;
        const nx = lx / rx, ny = ly / ry;
        const d2 = nx * nx + ny * ny;
        if (d2 <= 1.0) {
          const c = isFn ? cOrFn(nx, ny, d2, x, y) : cOrFn;
          if (c) {
            layerCol[rowOff + x] = c;
            layerTag[rowOff + x] = 1;
            expandBBox(x, y);
          }
        }
      }
    }
  }
  function rbox(x, y, w, h, rad, cOrFn) {
    const isFn = typeof cOrFn === "function";
    const x0 = Math.max(2, Math.round(x)), y0 = Math.max(2, Math.round(y));
    const x1 = Math.min(S - 3, Math.round(x + w) - 1), y1 = Math.min(S - 3, Math.round(y + h) - 1);
    const r = Math.min(rad, Math.max(0, (x1 - x0) / 2), Math.max(0, (y1 - y0) / 2));
    const rw = Math.max(1, x1 - x0), rh = Math.max(1, y1 - y0);
    for (let j = y0; j <= y1; j++) {
      const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
      const rowOff = j * S;
      for (let i = x0; i <= x1; i++) {
        const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
        if (dx * dx + dy * dy <= r * r + 0.45) {
          const c = isFn ? cOrFn((i - x0) / rw, (j - y0) / rh, i, j) : cOrFn;
          if (c) {
            layerCol[rowOff + i] = c;
            layerTag[rowOff + i] = 1;
            expandBBox(i, j);
          }
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, r1, r2, cOrFn) {
    const isFn = typeof cOrFn === "function";
    const rad = Math.max(r1, r2);
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const x0 = Math.max(2, Math.floor(Math.min(x1, x2) - rad - 1));
    const x3 = Math.min(S - 3, Math.ceil(Math.max(x1, x2) + rad + 1));
    const y0 = Math.max(2, Math.floor(Math.min(y1, y2) - rad - 1));
    const y3 = Math.min(S - 3, Math.ceil(Math.max(y1, y2) + rad + 1));
    for (let y = y0; y <= y3; y++) {
      const rowOff = y * S;
      for (let x = x0; x <= x3; x++) {
        const u = l2 > 0 ? clamp(((x - x1) * bx + (y - y1) * by) / l2, 0, 1) : 0;
        const px = x1 + bx * u, py = y1 + by * u;
        const lr = r1 + (r2 - r1) * u;
        const dx = x - px, dy = y - py;
        const d = Math.hypot(dx, dy);
        if (d <= lr) {
          const c = isFn ? cOrFn(u, lr > 0 ? d / lr : 0, dx, dy, x, y) : cOrFn;
          if (c) {
            layerCol[rowOff + x] = c;
            layerTag[rowOff + x] = 1;
            expandBBox(x, y);
          }
        }
      }
    }
  }
  function tube(pts, rFn, cOrFn, segs = 6) {
    const sp = splinePts(pts, false, segs);
    const isR = typeof rFn === "function";
    const isC = typeof cOrFn === "function";
    const m = sp.length - 1;
    // Track tight bbox and best normalized radial distance so segments blend seamlessly with zero ring seams!
    let tx0 = S, ty0 = S, tx1 = -1, ty1 = -1;
    const prev = [];
    for (let i = 0; i < m; i++) {
      const u0 = i / m, u1 = (i + 1) / m;
      const r0 = isR ? rFn(u0) : rFn;
      const r1 = isR ? rFn(u1) : rFn;
      const x1 = sp[i][0], y1 = sp[i][1], x2 = sp[i + 1][0], y2 = sp[i + 1][1];
      const rad = Math.max(r0, r1);
      const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
      const px0 = Math.max(2, Math.floor(Math.min(x1, x2) - rad - 1));
      const px1 = Math.min(S - 3, Math.ceil(Math.max(x1, x2) + rad + 1));
      const py0 = Math.max(2, Math.floor(Math.min(y1, y2) - rad - 1));
      const py1 = Math.min(S - 3, Math.ceil(Math.max(y1, y2) + rad + 1));
      if (px0 < tx0) tx0 = px0; if (px1 > tx1) tx1 = px1;
      if (py0 < ty0) ty0 = py0; if (py1 > ty1) ty1 = py1;
      for (let y = py0; y <= py1; y++) {
        const ro = y * S;
        for (let x = px0; x <= px1; x++) {
          const lu = l2 > 0 ? clamp(((x - x1) * bx + (y - y1) * by) / l2, 0, 1) : 0;
          const lr = r0 + (r1 - r0) * lu;
          const dx = x - (x1 + bx * lu), dy = y - (y1 + by * lu);
          const d = Math.hypot(dx, dy);
          if (d <= lr) {
            const idx = ro + x;
            const rd = lr > 0 ? d / lr : 0;
            const key = (rd * 250 + 1) | 0;
            const old = layerTmp[idx];
            if (!old || key < old) {
              layerTmp[idx] = key;
              prev.push(idx);
              const c = isC ? cOrFn(u0 + (u1 - u0) * lu, rd, dx, dy, x, y) : cOrFn;
              if (c) {
                layerCol[idx] = c;
                layerTag[idx] = 1;
                expandBBox(x, y);
              }
            }
          }
        }
      }
    }
    for (let k = 0; k < prev.length; k++) layerTmp[prev[k]] = 0;
  }
  function lline(x1, y1, x2, y2, c) {
    let ix = Math.round(x1), iy = Math.round(y1);
    const ex = Math.round(x2), ey = Math.round(y2);
    const dx = Math.abs(ex - ix), dy = Math.abs(ey - iy);
    const sx = ix < ex ? 1 : -1, sy = iy < ey ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      lpx(ix, iy, c);
      if (ix === ex && iy === ey) break;
      const e2 = err << 1;
      if (e2 > -dy) { err -= dy; ix += sx; }
      if (e2 < dx) { err += dx; iy += sy; }
    }
  }
  function oline(x1, y1, x2, y2, c) {
    let ix = Math.round(x1), iy = Math.round(y1);
    const ex = Math.round(x2), ey = Math.round(y2);
    const dx = Math.abs(ex - ix), dy = Math.abs(ey - iy);
    const sx = ix < ex ? 1 : -1, sy = iy < ey ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      opx(ix, iy, c, 1);
      if (ix === ex && iy === ey) break;
      const e2 = err << 1;
      if (e2 > -dy) { err -= dy; ix += sx; }
      if (e2 < dx) { err += dx; iy += sy; }
    }
  }
  function llineIf(x1, y1, x2, y2, c) {
    let ix = Math.round(x1), iy = Math.round(y1);
    const ex = Math.round(x2), ey = Math.round(y2);
    const dx = Math.abs(ex - ix), dy = Math.abs(ey - iy);
    const sx = ix < ex ? 1 : -1, sy = iy < ey ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      if (ix >= 2 && iy >= 2 && ix < S - 2 && iy < S - 2 && layerTag[iy * S + ix]) layerCol[iy * S + ix] = c;
      if (ix === ex && iy === ey) break;
      const e2 = err << 1;
      if (e2 > -dy) { err -= dy; ix += sx; }
      if (e2 < dx) { err += dx; iy += sy; }
    }
  }
  // Volumetric auto-shading on current layer before commit (adds bevel/normal shading + rim light!)
  function shadeLayer(colRamp, opt) {
    if (bx1 < bx0 || by1 < by0) return;
    const lx = opt && opt.lx !== undefined ? opt.lx : -0.62;
    const ly = opt && opt.ly !== undefined ? opt.ly : -0.78;
    const bias = opt && opt.bias !== undefined ? opt.bias : 0.56;
    const str = opt && opt.str !== undefined ? opt.str : 0.44;
    const rim = opt && opt.rim !== undefined ? opt.rim : 0.0;
    const rimCol = opt && opt.rimCol ? opt.rimCol : colRamp[Math.min(colRamp.length - 1, colRamp.length - 2)];
    const dither = opt && opt.dither !== undefined ? opt.dither : 0.055;
    const spec = opt && opt.spec !== undefined ? opt.spec : 0;
    const onlyCol = opt && opt.onlyCol ? opt.onlyCol : 0;
    const x0 = Math.max(2, bx0), x1 = Math.min(S - 3, bx1);
    const y0 = Math.max(2, by0), y1 = Math.min(S - 3, by1);
    // Compute 2-step chamfer normal inside bounding box
    for (let y = y0; y <= y1; y++) {
      const r0 = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r0 + x;
        if (!layerTag[i]) continue;
        if (onlyCol && layerCol[i] !== onlyCol) continue;
        let gx = 0, gy = 0, edge = 0;
        for (let oy = -2; oy <= 2; oy++) {
          const ro = (y + oy) * S;
          for (let ox = -2; ox <= 2; ox++) {
            if (!ox && !oy) continue;
            if (!layerTag[ro + x + ox]) {
              const wt = (Math.abs(ox) + Math.abs(oy) <= 2) ? 2 : 1;
              gx += ox * wt;
              gy += oy * wt;
              if (Math.abs(ox) + Math.abs(oy) === 1) edge = 1;
            }
          }
        }
        const len = Math.hypot(gx, gy);
        let nx = 0, ny = 0;
        if (len > 0.01) { nx = gx / len; ny = gy / len; }
        let lv = bias + (nx * lx + ny * ly) * str * Math.min(1, len / 6);
        if (edge && (nx * lx + ny * ly) < -0.35) lv -= 0.14;
        if (edge && rim > 0 && (nx * -lx + ny * -ly) > 0.52) {
          layerCol[i] = rimCol;
          continue;
        }
        if (spec > 0 && nx * lx + ny * ly > spec && len > 2) lv += 0.24;
        layerCol[i] = sample(colRamp, lv, x, y, dither);
      }
    }
  }
  // Commit current layer with selective 1px outline (warmer/lighter upper-left, deeper lower-right!)
  function commit(outDark, outLight, keepMask) {
    if (bx1 < bx0 || by1 < by0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(S - 2, bx1 + 1);
    const y0 = Math.max(1, by0 - 1), y1 = Math.min(S - 2, by1 + 1);
    const ol = outLight || outDark;
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (layerTag[i]) {
          out[i] = layerCol[i];
          outM[i] = 1;
          if (x < gx0) gx0 = x;
          if (x > gx1) gx1 = x;
          if (y < gy0) gy0 = y;
          if (y > gy1) gy1 = y;
        } else if (outDark) {
          const u = layerTag[i - S], d = layerTag[i + S], l = layerTag[i - 1], ri = layerTag[i + 1];
          if (u || d || l || ri) {
            if (!keepMask || !outM[i]) {
              const lit = (d || ri) && !(u || l);
              out[i] = lit ? ol : outDark;
              outM[i] = 2;
              if (x < gx0) gx0 = x;
              if (x > gx1) gx1 = x;
              if (y < gy0) gy0 = y;
              if (y > gy1) gy1 = y;
            }
          }
        }
      }
    }
    clearLayer();
  }
  // Commit without outline (for highlights, inner patterns, glowing particles, glasses glint)
  function commitRaw() {
    if (bx1 < bx0 || by1 < by0) return;
    for (let y = by0; y <= by1; y++) {
      const r = y * S;
      for (let x = bx0; x <= bx1; x++) {
        const i = r + x;
        if (layerTag[i]) {
          out[i] = layerCol[i];
          outM[i] = 1;
          if (x < gx0) gx0 = x;
          if (x > gx1) gx1 = x;
          if (y < gy0) gy0 = y;
          if (y > gy1) gy1 = y;
        }
      }
    }
    clearLayer();
  }
  // Subtle final outer silhouette grounding (2px shadow edge on lower overhangs only)
  function polishOuter(deepCol) {
    if (gx1 < gx0 || gy1 < gy0) return;
    const x0 = Math.max(1, gx0), x1 = Math.min(S - 2, gx1);
    const y0 = Math.max(Math.floor((gy0 + gy1) * 0.56), gy0), y1 = Math.min(S - 2, gy1);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (!outM[i] && outM[i - S] === 2 && !outM[i + S] && (outM[i - S - 1] === 1 || outM[i - S] === 1 || outM[i - S + 1] === 1)) {
          out[i] = deepCol;
          outM[i] = 2;
        }
      }
    }
  }
  function sparkle(cx, cy, r, cCore, cRay) {
    const ix = Math.round(cx), iy = Math.round(cy);
    opx(ix, iy, cCore, 1);
    for (let d = 1; d <= r; d++) {
      const c = d <= 1 ? cCore : cRay;
      opx(ix - d, iy, c, 1); opx(ix + d, iy, c, 1);
      opx(ix, iy - d, c, 1); opx(ix, iy + d, c, 1);
    }
    if (r >= 3) {
      opx(ix - 1, iy - 1, cRay, 1); opx(ix + 1, iy - 1, cRay, 1);
      opx(ix - 1, iy + 1, cRay, 1); opx(ix + 1, iy + 1, cRay, 1);
    }
  }
  function commitTo(buf, w) {
    if (bx1 < bx0 || by1 < by0) return;
    for (let y = by0; y <= by1; y++) {
      const sr = y * S, dr = y * w;
      for (let x = bx0; x <= bx1; x++) {
        if (layerTag[sr + x]) buf[dr + x] = layerCol[sr + x];
      }
    }
    clearLayer();
  }
  function flush() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  // Heroic RPG 3/4 right-facing head, face, eyes, and shaded limbs helpers
  function drawHeadBase(cx, cy, rx, ry, skinR, outD, outL, earOff = -1) {
    clearLayer();
    // Back/left ear
    ell(cx - rx + (earOff === -1 ? 0.6 : earOff), cy + 1.5, 2.7, 3.8, (nx, ny) => nx > 0.2 ? skinR[1] : (ny < -0.2 ? skinR[4] : skinR[3]));
    // Sculpted 3/4 RPG head silhouette (slight cheek curve & tapered chin!)
    spoly([
      [cx - rx * 0.92, cy - ry * 0.3],
      [cx - rx * 0.65, cy - ry * 0.95],
      [cx + rx * 0.18, cy - ry * 0.98],
      [cx + rx * 0.85, cy - ry * 0.58],
      [cx + rx * 0.96, cy - ry * 0.02],
      [cx + rx * 1.05, cy + ry * 0.20], // subtle RPG nose ridge
      [cx + rx * 0.90, cy + ry * 0.44],
      [cx + rx * 0.72, cy + ry * 0.78],
      [cx + rx * 0.22, cy + ry * 1.02],
      [cx - rx * 0.42, cy + ry * 0.90],
      [cx - rx * 0.88, cy + ry * 0.42]
    ], (u, v, x, y) => {
      const dx = (x - cx) / rx, dy = (y - cy) / ry;
      let lv = 0.62 - dx * 0.22 - dy * 0.28;
      if (dx > 0.55 && dy > 0.15) lv -= 0.10;
      if (dy > 0.68) lv -= 0.16;
      if (dy < -0.58) lv -= 0.12;
      return sample(skinR, lv, x, y, 0.045);
    }, 6);
    ell(cx - rx + 1.1, cy + 1.7, 1.1, 2.0, skinR[1]);
    commit(outD, outL);
  }

  function drawEyes3Q(cx, cy, opt) {
    const iris = opt.iris || hex("#2e589e");
    const irisHi = opt.irisHi || hex("#6ea8ff");
    const pupil = opt.pupil || hex("#1b1324");
    const lash = opt.lash || hex("#241421");
    const brow = opt.brow || lash;
    const blush = opt.blush || 0;
    const skinMid = opt.skinMid || 0;
    const mood = opt.mood || "normal"; // normal, happy, fierce, blink, closed, calm
    const mouth = opt.mouth || "smile"; // smile, grin, neutral, smirk, serious, open, none
    const exL = Math.round(cx - 2.2), exR = Math.round(cx + 6.5);
    const ey = Math.round(cy + 1);
    const eyeH = opt.eyeH || (mood === "fierce" ? 3 : 4);

    if (blush) {
      for (const [bx, by] of [[exL - 2, ey + eyeH + 1], [exL - 1, ey + eyeH + 1], [exL, ey + eyeH + 1], [exR + 1, ey + eyeH + 1], [exR + 2, ey + eyeH + 1]]) {
        opx(bx, by, blush, 1);
      }
    }
    if (mood === "blink" || mood === "closed") {
      for (let i = 0; i <= 4; i++) opx(exL - 1 + i, ey + 3 + (i === 0 || i === 4 ? -1 : 0), lash, 1);
      for (let i = 0; i <= 3; i++) opx(exR - 1 + i, ey + 3 + (i === 0 || i === 3 ? -1 : 0), lash, 1);
      opx(exL - 2, ey + 1, lash, 1);
      if (mood === "closed") {
        for (let i = 0; i <= 4; i++) opx(exL - 1 + i, ey - 2, brow, 1);
        for (let i = 0; i <= 3; i++) opx(exR - 1 + i, ey - 2, brow, 1);
      }
    } else if (mood === "happy") {
      for (const [sx, w] of [[exL - 1, 4], [exR - 1, 3]]) {
        opx(sx, ey + 2, lash, 1);
        opx(sx + 1, ey + 1, lash, 1);
        opx(sx + 2, ey + 1, lash, 1);
        opx(sx + w, ey + 2, lash, 1);
      }
      for (let i = 0; i <= 4; i++) opx(exL - 1 + i, ey - 3, brow, 1);
      for (let i = 0; i <= 3; i++) opx(exR - 1 + i, ey - 3, brow, 1);
    } else {
      const h = eyeH;
      for (let dy = 0; dy <= h; dy++) {
        for (let dx = 0; dx <= 3; dx++) {
          let c = WHITE;
          if (dx >= 1) {
            if (dy === 0) c = lash;
            else if (dy === h - 1 || dy === h) c = (dx === 2) ? irisHi : iris;
            else c = pupil;
          }
          if (dx === 1 && dy === 1) c = WHITE;
          opx(exL - 1 + dx, ey + dy, c, 1);
        }
      }
      for (let dx = -1; dx <= 3; dx++) opx(exL - 1 + dx, ey - (dx === 0 || dx === 1 || dx === 2 ? 1 : 0), lash, 1);
      for (let dy = 0; dy <= h; dy++) {
        for (let dx = 0; dx <= 2; dx++) {
          let c = WHITE;
          if (dy === 0) c = lash;
          else if (dy === h - 1 || dy === h) c = dx === 1 ? irisHi : iris;
          else c = pupil;
          if (dx === 1 && dy === 1) c = WHITE;
          opx(exR - 1 + dx, ey + dy, c, 1);
        }
      }
      for (let dx = 0; dx <= 2; dx++) opx(exR - 1 + dx, ey - 1, lash, 1);
      if (opt.nose) opx(exR - 2, ey + Math.max(4, h + 1), opt.nose, 1);
      if (mood === "fierce") {
        oline(exL - 2, ey - 4, exL + 3, ey - 2, brow);
        oline(exR - 2, ey - 2, exR + 2, ey - 4, brow);
      } else {
        for (let dx = -1; dx <= 3; dx++) opx(exL - 1 + dx, ey - 3 + (dx === -1 ? 1 : 0), brow, 1);
        for (let dx = -1; dx <= 2; dx++) opx(exR - 1 + dx, ey - 3 + (dx === 2 ? 1 : 0), brow, 1);
      }
    }
    const mx = Math.round(cx + 2), my = Math.round(cy + 8);
    if (mouth === "smile") {
      opx(mx - 1, my, lash, 1); opx(mx, my + 1, lash, 1); opx(mx + 1, my + 1, lash, 1); opx(mx + 2, my, lash, 1);
    } else if (mouth === "grin") {
      oline(mx - 2, my, mx + 2, my, lash);
      opx(mx - 1, my + 1, WHITE, 1); opx(mx, my + 1, WHITE, 1); opx(mx + 1, my + 1, WHITE, 1);
      opx(mx - 1, my + 2, lash, 1); opx(mx, my + 2, lash, 1); opx(mx + 1, my + 2, lash, 1);
    } else if (mouth === "open") {
      opx(mx - 1, my, lash, 1); opx(mx, my, lash, 1); opx(mx + 1, my, lash, 1);
      opx(mx, my + 1, blush || hex("#c94a58"), 1);
      opx(mx - 1, my + 2, lash, 1); opx(mx, my + 2, lash, 1); opx(mx + 1, my + 2, lash, 1);
    } else if (mouth === "smirk") {
      opx(mx - 1, my + 1, lash, 1); opx(mx, my + 1, lash, 1); opx(mx + 1, my, lash, 1); opx(mx + 2, my - 1, lash, 1);
    } else if (mouth === "serious" || mouth === "neutral") {
      opx(mx - 1, my + 1, lash, 1); opx(mx, my + 1, lash, 1); opx(mx + 1, my + 1, lash, 1);
    }
    if (skinMid) opx(exL, ey + 6, skinMid, 1);
  }


  const OUT_D = hex("#261714"), OUT_L = hex("#5c3a2b");
  const CLOAK = ramp(["#113621", "#1f5938", "#2e8a4e", "#58c264", "#95e08e"], 8);
  const VEST = ramp(["#331a0d", "#5e341c", "#945630", "#c9814c"], 6);
  const SHIRT = ramp(["#8ea0bd", "#c2d0e6", "#e8eff9", "#ffffff"], 6);
  const HAIR = ramp(["#29160d", "#4f2e1c", "#824d2e", "#bd7648"], 6);
  const GOLD = hex("#ffd354");
  const SKIN = ramp(["#cf8e67", "#ebb28f", "#ffd1b3", "#ffe6d4"], 6);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    begin();
    const breath = Math.round(Math.sin(ph) * 1.4);
    const sway = Math.sin(ph) * 5.0;
    const blink = t >= 22 && t <= 24;
    const cx = 86, cy = 82 + breath;
    const hx = cx + 2, hy = cy - 37;

    // 1. Fluttering green travel cloak billowing left!
    clearLayer();
    spoly([
      [cx - 8, cy - 16], [cx + 8, cy - 16], [cx + 6, cy + 36],
      [cx - 24 + sway * 0.5, cy + 44], [cx - 48 + sway, cy + 36],
      [cx - 44 + sway * 0.7, cy + 4]
    ], (u, v, x, y) => sample(CLOAK, 0.72 - u * 0.30 - v * 0.16 + Math.sin(u * 10) * 0.1, x, y, 0.045), 4);
    commit(hex("#0d2918"), hex("#26633d"));

    // 2. Sturdy brown adventurer boots & trousers (sleek heroic width, grounded y=148!)
    clearLayer();
    spoly([[cx + 6, cy + 16], [cx + 18, cy + 16], [cx + 20, 134], [cx + 9, 134]], (u, v, x, y) => sample(HAIR, 0.56 - u * 0.25, x, y, 0.04), 3);
    rbox(cx + 6, 131, 19, 16, 3, VEST[0]);
    llineIf(cx + 9, 136, cx + 19, 136, VEST[3]);
    commit(OUT_D, OUT_L);
    clearLayer();
    spoly([[cx - 17, cy + 16], [cx - 5, cy + 16], [cx - 6, 135], [cx - 18, 135]], (u, v, x, y) => sample(HAIR, 0.72 - u * 0.28, x, y, 0.04), 3);
    rbox(cx - 20, 132, 20, 16, 3, VEST[1]);
    llineIf(cx - 17, 137, cx - 7, 137, VEST[3]);
    commit(OUT_D, OUT_L);

    // 3. White tunic shirt + brown leather vest + green cloak collar + leather satchel!
    clearLayer();
    rbox(hx - 4, hy + 10, 8, 9, 2, SKIN[2]);
    spoly([[cx - 15, cy - 15], [cx + 15, cy - 15], [cx + 17, cy + 18], [cx - 15, cy + 18]], (u, v, x, y) => sample(SHIRT, 0.80 - u * 0.28, x, y, 0.03), 3);
    spoly([[cx - 16, cy - 14], [cx + 15, cy - 14], [cx + 16, cy + 14], [cx - 15, cy + 14]], (u, v, x, y) => {
      if (v < 0.28) return sample(CLOAK, 0.76 - u * 0.28, x, y, 0.03);
      return sample(VEST, 0.72 - u * 0.30, x, y, 0.04);
    }, 3);
    // Crossbody strap & hip satchel bag
    llineIf(cx + 12, cy - 14, cx - 14, cy + 18, VEST[0]);
    rbox(cx - 25, cy + 14, 17, 17, 4, (u, v, x, y) => sample(VEST, 0.78 - v * 0.3, x, y, 0.03));
    lpxR(cx - 16, cy + 22, GOLD);
    commit(OUT_D, OUT_L);

    // 4. Arms (NO weapons!)
    clearLayer();
    tube([[cx + 13, cy - 10], [cx + 22, cy + 4], [cx + 22, cy + 18]], u => 4.8 - u * 0.9, (u, rd, dx, dy, x, y) => u < 0.5 ? SHIRT[3] : SKIN[2], 4);
    ell(cx + 22, cy + 20, 4.4, 4.2, SKIN[2]);
    commit(OUT_D, OUT_L);
    clearLayer();
    tube([[cx - 14, cy - 9], [cx - 22, cy + 6], [cx - 14, cy + 18]], u => 5.0 - u * 0.9, (u, rd, dx, dy, x, y) => u < 0.5 ? SHIRT[4] : SKIN[3], 4);
    ell(cx - 13, cy + 20, 4.6, 4.2, SKIN[3]);
    commit(OUT_D, OUT_L);

    // 5. Energetic youthful face + fluffy short brown hair!
    drawHeadBase(hx, hy, 10.6, 11.8, SKIN, hex("#593228"), hex("#8c5542"));
    drawEyes3Q(hx, hy, {
      iris: CLOAK[2], irisHi: CLOAK[5], lash: OUT_D, brow: HAIR[1],
      blush: hex("#f59ca4"), nose: SKIN[1], mood: blink ? "blink" : "normal", mouth: "smile"
    });
    clearLayer();
    spoly([[hx - 13, hy + 2], [hx - 15, hy - 9], [hx - 8, hy - 17], [hx + 3, hy - 18], [hx + 12, hy - 12], [hx + 14, hy - 4], [hx + 11, hy - 1], [hx + 8, hy - 7], [hx + 3, hy - 2], [hx - 2, hy - 8], [hx - 7, hy - 2], [hx - 10, hy + 2]], (u, v, x, y) => {
      let lv = 0.68 - v * 0.24;
      if (Math.abs(y - (hy - 11)) <= 1.2 && x > hx - 7 && x < hx + 6) lv = 0.90;
      return sample(HAIR, lv, x, y, 0.04);
    }, 4);
    commit(OUT_D, OUT_L);

    polishOuter(OUT_D);
    return flush();
  };
})();
return adventurer_hi;
},
function(){
const guildclerk_hi = (() => {
  // ギルド受付嬢　12fps・48コマ
  const S = 168;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const outL = new Uint8Array(S * S);
  const outM = new Uint8Array(S * S); // 0=empty, 1=fill, 2=outline
  const layerCol = new Uint32Array(S * S);
  const layerTag = new Uint8Array(S * S); // 0=empty, 1=fill
  const layerTmp = new Uint8Array(S * S);
  const bayer = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  let gx0 = S, gy0 = S, gx1 = -1, gy1 = -1;

  function hex(h) {
    const n = parseInt(h.charAt(0) === "#" ? h.slice(1) : h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const WHITE = hex("#fffdf6");
  function rgb(r, g, b) {
    const cr = r < 0 ? 0 : r > 255 ? 255 : r | 0;
    const cg = g < 0 ? 0 : g > 255 ? 255 : g | 0;
    const cb = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (cb << 16) | (cg << 8) | cr) >>> 0;
  }
  function mix(a, b, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return rgb(ar + (br - ar) * k + 0.5, ag + (bg - ag) * k + 0.5, ab + (bb - ab) * k + 0.5);
  }
  function ramp(hexStops, steps = 8) {
    const cs = hexStops.map(hex);
    if (cs.length === steps) return Uint32Array.from(cs);
    const res = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (cs.length - 1);
      const idx = Math.floor(f);
      res[i] = mix(cs[idx], cs[Math.min(cs.length - 1, idx + 1)], f - idx);
    }
    return res;
  }
  function sample(r, v, x, y, dAmt = 0.06) {
    const d = (bayer[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dAmt;
    let t = v + d;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    return r[Math.min(r.length - 1, Math.floor(t * r.length))];
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function begin() {
    out.fill(0);
    outL.fill(0);
    outM.fill(0);
    gx0 = S; gy0 = S; gx1 = -1; gy1 = -1;
  }
  function clearLayer() {
    if (bx1 >= bx0 && by1 >= by0) {
      for (let y = by0; y <= by1; y++) {
        const off = y * S;
        layerCol.fill(0, off + bx0, off + bx1 + 1);
        layerTag.fill(0, off + bx0, off + bx1 + 1);
      }
    }
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
  }
  function expandBBox(x, y) {
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lpx(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 2 || iy < 2 || ix >= S - 2 || iy >= S - 2 || !c) return;
    const i = iy * S + ix;
    layerCol[i] = c;
    layerTag[i] = 1;
    expandBBox(ix, iy);
  }
  function lpxR(x, y, c) {
    lpx(Math.round(x), Math.round(y), c);
  }
  function opx(x, y, c, mark = 1) {
    const ix = x | 0, iy = y | 0;
    if (ix < 1 || iy < 1 || ix >= S - 1 || iy >= S - 1 || !c) return;
    const i = iy * S + ix;
    out[i] = c;
    outM[i] = mark;
    if (ix < gx0) gx0 = ix;
    if (ix > gx1) gx1 = ix;
    if (iy < gy0) gy0 = iy;
    if (iy > gy1) gy1 = iy;
  }
  function splinePts(pts, closed = true, segs = 7) {
    const n = pts.length;
    if (n < 3) return pts.slice();
    const res = [];
    const cnt = closed ? n : n - 1;
    for (let i = 0; i < cnt; i++) {
      const p0 = pts[closed ? (i - 1 + n) % n : Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
      const p3 = pts[closed ? (i + 2) % n : Math.min(n - 1, i + 2)];
      for (let s = 0; s < segs; s++) {
        const t = s / segs, t2 = t * t, t3 = t2 * t;
        const x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
        const y = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
        res.push([x, y]);
      }
    }
    if (!closed) res.push(pts[n - 1]);
    return res;
  }
  function poly(pts, cOrFn) {
    const n = pts.length;
    if (n < 3) return;
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let i = 0; i < n; i++) {
      const px = pts[i][0], py = pts[i][1];
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
    const yStart = Math.max(2, Math.ceil(minY - 0.5));
    const yEnd = Math.min(S - 3, Math.floor(maxY + 0.5));
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    const isFn = typeof cOrFn === "function";
    const xs = [];
    for (let y = yStart; y <= yEnd; y++) {
      const sy = y + 0.001;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const y1 = pts[j][1], y2 = pts[i][1];
        if ((y1 <= sy && y2 > sy) || (y2 <= sy && y1 > sy)) {
          xs.push(pts[j][0] + (sy - y1) * (pts[i][0] - pts[j][0]) / (y2 - y1));
        }
      }
      if (xs.length < 2) continue;
      xs.sort((a, b) => a - b);
      const v = (y - minY) / h;
      const rowOff = y * S;
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xStart = Math.max(2, Math.ceil(xs[k] - 0.5));
        const xEnd = Math.min(S - 3, Math.floor(xs[k + 1] + 0.5));
        if (xEnd < xStart) continue;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
        if (xStart < bx0) bx0 = xStart;
        if (xEnd > bx1) bx1 = xEnd;
        for (let x = xStart; x <= xEnd; x++) {
          const c = isFn ? cOrFn((x - minX) / w, v, x, y) : cOrFn;
          if (c) {
            layerCol[rowOff + x] = c;
            layerTag[rowOff + x] = 1;
          }
        }
      }
    }
  }
  function spoly(pts, cOrFn, segs = 7) {
    poly(splinePts(pts, true, segs), cOrFn);
  }
  function ell(cx, cy, rx, ry, cOrFn, rot = 0) {
    const isFn = typeof cOrFn === "function";
    const cs = Math.cos(rot), sn = Math.sin(rot);
    const pad = Math.max(rx, ry) + 1;
    const x0 = Math.max(2, Math.floor(cx - pad)), x1 = Math.min(S - 3, Math.ceil(cx + pad));
    const y0 = Math.max(2, Math.floor(cy - pad)), y1 = Math.min(S - 3, Math.ceil(cy + pad));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      const rowOff = y * S;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const lx = rot ? (dx * cs + dy * sn) : dx;
        const ly = rot ? (-dx * sn + dy * cs) : dy;
        const nx = lx / rx, ny = ly / ry;
        const d2 = nx * nx + ny * ny;
        if (d2 <= 1.0) {
          const c = isFn ? cOrFn(nx, ny, d2, x, y) : cOrFn;
          if (c) {
            layerCol[rowOff + x] = c;
            layerTag[rowOff + x] = 1;
            expandBBox(x, y);
          }
        }
      }
    }
  }
  function rbox(x, y, w, h, rad, cOrFn) {
    const isFn = typeof cOrFn === "function";
    const x0 = Math.max(2, Math.round(x)), y0 = Math.max(2, Math.round(y));
    const x1 = Math.min(S - 3, Math.round(x + w) - 1), y1 = Math.min(S - 3, Math.round(y + h) - 1);
    const r = Math.min(rad, Math.max(0, (x1 - x0) / 2), Math.max(0, (y1 - y0) / 2));
    const rw = Math.max(1, x1 - x0), rh = Math.max(1, y1 - y0);
    for (let j = y0; j <= y1; j++) {
      const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
      const rowOff = j * S;
      for (let i = x0; i <= x1; i++) {
        const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
        if (dx * dx + dy * dy <= r * r + 0.45) {
          const c = isFn ? cOrFn((i - x0) / rw, (j - y0) / rh, i, j) : cOrFn;
          if (c) {
            layerCol[rowOff + i] = c;
            layerTag[rowOff + i] = 1;
            expandBBox(i, j);
          }
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, r1, r2, cOrFn) {
    const isFn = typeof cOrFn === "function";
    const rad = Math.max(r1, r2);
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const x0 = Math.max(2, Math.floor(Math.min(x1, x2) - rad - 1));
    const x3 = Math.min(S - 3, Math.ceil(Math.max(x1, x2) + rad + 1));
    const y0 = Math.max(2, Math.floor(Math.min(y1, y2) - rad - 1));
    const y3 = Math.min(S - 3, Math.ceil(Math.max(y1, y2) + rad + 1));
    for (let y = y0; y <= y3; y++) {
      const rowOff = y * S;
      for (let x = x0; x <= x3; x++) {
        const u = l2 > 0 ? clamp(((x - x1) * bx + (y - y1) * by) / l2, 0, 1) : 0;
        const px = x1 + bx * u, py = y1 + by * u;
        const lr = r1 + (r2 - r1) * u;
        const dx = x - px, dy = y - py;
        const d = Math.hypot(dx, dy);
        if (d <= lr) {
          const c = isFn ? cOrFn(u, lr > 0 ? d / lr : 0, dx, dy, x, y) : cOrFn;
          if (c) {
            layerCol[rowOff + x] = c;
            layerTag[rowOff + x] = 1;
            expandBBox(x, y);
          }
        }
      }
    }
  }
  function tube(pts, rFn, cOrFn, segs = 6) {
    const sp = splinePts(pts, false, segs);
    const isR = typeof rFn === "function";
    const isC = typeof cOrFn === "function";
    const m = sp.length - 1;
    // Track tight bbox and best normalized radial distance so segments blend seamlessly with zero ring seams!
    let tx0 = S, ty0 = S, tx1 = -1, ty1 = -1;
    const prev = [];
    for (let i = 0; i < m; i++) {
      const u0 = i / m, u1 = (i + 1) / m;
      const r0 = isR ? rFn(u0) : rFn;
      const r1 = isR ? rFn(u1) : rFn;
      const x1 = sp[i][0], y1 = sp[i][1], x2 = sp[i + 1][0], y2 = sp[i + 1][1];
      const rad = Math.max(r0, r1);
      const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
      const px0 = Math.max(2, Math.floor(Math.min(x1, x2) - rad - 1));
      const px1 = Math.min(S - 3, Math.ceil(Math.max(x1, x2) + rad + 1));
      const py0 = Math.max(2, Math.floor(Math.min(y1, y2) - rad - 1));
      const py1 = Math.min(S - 3, Math.ceil(Math.max(y1, y2) + rad + 1));
      if (px0 < tx0) tx0 = px0; if (px1 > tx1) tx1 = px1;
      if (py0 < ty0) ty0 = py0; if (py1 > ty1) ty1 = py1;
      for (let y = py0; y <= py1; y++) {
        const ro = y * S;
        for (let x = px0; x <= px1; x++) {
          const lu = l2 > 0 ? clamp(((x - x1) * bx + (y - y1) * by) / l2, 0, 1) : 0;
          const lr = r0 + (r1 - r0) * lu;
          const dx = x - (x1 + bx * lu), dy = y - (y1 + by * lu);
          const d = Math.hypot(dx, dy);
          if (d <= lr) {
            const idx = ro + x;
            const rd = lr > 0 ? d / lr : 0;
            const key = (rd * 250 + 1) | 0;
            const old = layerTmp[idx];
            if (!old || key < old) {
              layerTmp[idx] = key;
              prev.push(idx);
              const c = isC ? cOrFn(u0 + (u1 - u0) * lu, rd, dx, dy, x, y) : cOrFn;
              if (c) {
                layerCol[idx] = c;
                layerTag[idx] = 1;
                expandBBox(x, y);
              }
            }
          }
        }
      }
    }
    for (let k = 0; k < prev.length; k++) layerTmp[prev[k]] = 0;
  }
  function lline(x1, y1, x2, y2, c) {
    let ix = Math.round(x1), iy = Math.round(y1);
    const ex = Math.round(x2), ey = Math.round(y2);
    const dx = Math.abs(ex - ix), dy = Math.abs(ey - iy);
    const sx = ix < ex ? 1 : -1, sy = iy < ey ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      lpx(ix, iy, c);
      if (ix === ex && iy === ey) break;
      const e2 = err << 1;
      if (e2 > -dy) { err -= dy; ix += sx; }
      if (e2 < dx) { err += dx; iy += sy; }
    }
  }
  function oline(x1, y1, x2, y2, c) {
    let ix = Math.round(x1), iy = Math.round(y1);
    const ex = Math.round(x2), ey = Math.round(y2);
    const dx = Math.abs(ex - ix), dy = Math.abs(ey - iy);
    const sx = ix < ex ? 1 : -1, sy = iy < ey ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      opx(ix, iy, c, 1);
      if (ix === ex && iy === ey) break;
      const e2 = err << 1;
      if (e2 > -dy) { err -= dy; ix += sx; }
      if (e2 < dx) { err += dx; iy += sy; }
    }
  }
  function llineIf(x1, y1, x2, y2, c) {
    let ix = Math.round(x1), iy = Math.round(y1);
    const ex = Math.round(x2), ey = Math.round(y2);
    const dx = Math.abs(ex - ix), dy = Math.abs(ey - iy);
    const sx = ix < ex ? 1 : -1, sy = iy < ey ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      if (ix >= 2 && iy >= 2 && ix < S - 2 && iy < S - 2 && layerTag[iy * S + ix]) layerCol[iy * S + ix] = c;
      if (ix === ex && iy === ey) break;
      const e2 = err << 1;
      if (e2 > -dy) { err -= dy; ix += sx; }
      if (e2 < dx) { err += dx; iy += sy; }
    }
  }
  // Volumetric auto-shading on current layer before commit (adds bevel/normal shading + rim light!)
  function shadeLayer(colRamp, opt) {
    if (bx1 < bx0 || by1 < by0) return;
    const lx = opt && opt.lx !== undefined ? opt.lx : -0.62;
    const ly = opt && opt.ly !== undefined ? opt.ly : -0.78;
    const bias = opt && opt.bias !== undefined ? opt.bias : 0.56;
    const str = opt && opt.str !== undefined ? opt.str : 0.44;
    const rim = opt && opt.rim !== undefined ? opt.rim : 0.0;
    const rimCol = opt && opt.rimCol ? opt.rimCol : colRamp[Math.min(colRamp.length - 1, colRamp.length - 2)];
    const dither = opt && opt.dither !== undefined ? opt.dither : 0.055;
    const spec = opt && opt.spec !== undefined ? opt.spec : 0;
    const onlyCol = opt && opt.onlyCol ? opt.onlyCol : 0;
    const x0 = Math.max(2, bx0), x1 = Math.min(S - 3, bx1);
    const y0 = Math.max(2, by0), y1 = Math.min(S - 3, by1);
    // Compute 2-step chamfer normal inside bounding box
    for (let y = y0; y <= y1; y++) {
      const r0 = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r0 + x;
        if (!layerTag[i]) continue;
        if (onlyCol && layerCol[i] !== onlyCol) continue;
        let gx = 0, gy = 0, edge = 0;
        for (let oy = -2; oy <= 2; oy++) {
          const ro = (y + oy) * S;
          for (let ox = -2; ox <= 2; ox++) {
            if (!ox && !oy) continue;
            if (!layerTag[ro + x + ox]) {
              const wt = (Math.abs(ox) + Math.abs(oy) <= 2) ? 2 : 1;
              gx += ox * wt;
              gy += oy * wt;
              if (Math.abs(ox) + Math.abs(oy) === 1) edge = 1;
            }
          }
        }
        const len = Math.hypot(gx, gy);
        let nx = 0, ny = 0;
        if (len > 0.01) { nx = gx / len; ny = gy / len; }
        let lv = bias + (nx * lx + ny * ly) * str * Math.min(1, len / 6);
        if (edge && (nx * lx + ny * ly) < -0.35) lv -= 0.14;
        if (edge && rim > 0 && (nx * -lx + ny * -ly) > 0.52) {
          layerCol[i] = rimCol;
          continue;
        }
        if (spec > 0 && nx * lx + ny * ly > spec && len > 2) lv += 0.24;
        layerCol[i] = sample(colRamp, lv, x, y, dither);
      }
    }
  }
  // Commit current layer with selective 1px outline (warmer/lighter upper-left, deeper lower-right!)
  function commit(outDark, outLight, keepMask) {
    if (bx1 < bx0 || by1 < by0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(S - 2, bx1 + 1);
    const y0 = Math.max(1, by0 - 1), y1 = Math.min(S - 2, by1 + 1);
    const ol = outLight || outDark;
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (layerTag[i]) {
          out[i] = layerCol[i];
          outM[i] = 1;
          if (x < gx0) gx0 = x;
          if (x > gx1) gx1 = x;
          if (y < gy0) gy0 = y;
          if (y > gy1) gy1 = y;
        } else if (outDark) {
          const u = layerTag[i - S], d = layerTag[i + S], l = layerTag[i - 1], ri = layerTag[i + 1];
          if (u || d || l || ri) {
            if (!keepMask || !outM[i]) {
              const lit = (d || ri) && !(u || l);
              out[i] = lit ? ol : outDark;
              outM[i] = 2;
              if (x < gx0) gx0 = x;
              if (x > gx1) gx1 = x;
              if (y < gy0) gy0 = y;
              if (y > gy1) gy1 = y;
            }
          }
        }
      }
    }
    clearLayer();
  }
  // Commit without outline (for highlights, inner patterns, glowing particles, glasses glint)
  function commitRaw() {
    if (bx1 < bx0 || by1 < by0) return;
    for (let y = by0; y <= by1; y++) {
      const r = y * S;
      for (let x = bx0; x <= bx1; x++) {
        const i = r + x;
        if (layerTag[i]) {
          out[i] = layerCol[i];
          outM[i] = 1;
          if (x < gx0) gx0 = x;
          if (x > gx1) gx1 = x;
          if (y < gy0) gy0 = y;
          if (y > gy1) gy1 = y;
        }
      }
    }
    clearLayer();
  }
  // Subtle final outer silhouette grounding (2px shadow edge on lower overhangs only)
  function polishOuter(deepCol) {
    if (gx1 < gx0 || gy1 < gy0) return;
    const x0 = Math.max(1, gx0), x1 = Math.min(S - 2, gx1);
    const y0 = Math.max(Math.floor((gy0 + gy1) * 0.56), gy0), y1 = Math.min(S - 2, gy1);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (!outM[i] && outM[i - S] === 2 && !outM[i + S] && (outM[i - S - 1] === 1 || outM[i - S] === 1 || outM[i - S + 1] === 1)) {
          out[i] = deepCol;
          outM[i] = 2;
        }
      }
    }
  }
  function sparkle(cx, cy, r, cCore, cRay) {
    const ix = Math.round(cx), iy = Math.round(cy);
    opx(ix, iy, cCore, 1);
    for (let d = 1; d <= r; d++) {
      const c = d <= 1 ? cCore : cRay;
      opx(ix - d, iy, c, 1); opx(ix + d, iy, c, 1);
      opx(ix, iy - d, c, 1); opx(ix, iy + d, c, 1);
    }
    if (r >= 3) {
      opx(ix - 1, iy - 1, cRay, 1); opx(ix + 1, iy - 1, cRay, 1);
      opx(ix - 1, iy + 1, cRay, 1); opx(ix + 1, iy + 1, cRay, 1);
    }
  }
  function commitTo(buf, w) {
    if (bx1 < bx0 || by1 < by0) return;
    for (let y = by0; y <= by1; y++) {
      const sr = y * S, dr = y * w;
      for (let x = bx0; x <= bx1; x++) {
        if (layerTag[sr + x]) buf[dr + x] = layerCol[sr + x];
      }
    }
    clearLayer();
  }
  function flush() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  // Heroic RPG 3/4 right-facing head, face, eyes, and shaded limbs helpers
  function drawHeadBase(cx, cy, rx, ry, skinR, outD, outL, earOff = -1) {
    clearLayer();
    // Back/left ear
    ell(cx - rx + (earOff === -1 ? 0.6 : earOff), cy + 1.5, 2.7, 3.8, (nx, ny) => nx > 0.2 ? skinR[1] : (ny < -0.2 ? skinR[4] : skinR[3]));
    // Sculpted 3/4 RPG head silhouette (slight cheek curve & tapered chin!)
    spoly([
      [cx - rx * 0.92, cy - ry * 0.3],
      [cx - rx * 0.65, cy - ry * 0.95],
      [cx + rx * 0.18, cy - ry * 0.98],
      [cx + rx * 0.85, cy - ry * 0.58],
      [cx + rx * 0.96, cy - ry * 0.02],
      [cx + rx * 1.05, cy + ry * 0.20], // subtle RPG nose ridge
      [cx + rx * 0.90, cy + ry * 0.44],
      [cx + rx * 0.72, cy + ry * 0.78],
      [cx + rx * 0.22, cy + ry * 1.02],
      [cx - rx * 0.42, cy + ry * 0.90],
      [cx - rx * 0.88, cy + ry * 0.42]
    ], (u, v, x, y) => {
      const dx = (x - cx) / rx, dy = (y - cy) / ry;
      let lv = 0.62 - dx * 0.22 - dy * 0.28;
      if (dx > 0.55 && dy > 0.15) lv -= 0.10;
      if (dy > 0.68) lv -= 0.16;
      if (dy < -0.58) lv -= 0.12;
      return sample(skinR, lv, x, y, 0.045);
    }, 6);
    ell(cx - rx + 1.1, cy + 1.7, 1.1, 2.0, skinR[1]);
    commit(outD, outL);
  }

  function drawEyes3Q(cx, cy, opt) {
    const iris = opt.iris || hex("#2e589e");
    const irisHi = opt.irisHi || hex("#6ea8ff");
    const pupil = opt.pupil || hex("#1b1324");
    const lash = opt.lash || hex("#241421");
    const brow = opt.brow || lash;
    const blush = opt.blush || 0;
    const skinMid = opt.skinMid || 0;
    const mood = opt.mood || "normal"; // normal, happy, fierce, blink, closed, calm
    const mouth = opt.mouth || "smile"; // smile, grin, neutral, smirk, serious, open, none
    const exL = Math.round(cx - 2.2), exR = Math.round(cx + 6.5);
    const ey = Math.round(cy + 1);
    const eyeH = opt.eyeH || (mood === "fierce" ? 3 : 4);

    if (blush) {
      for (const [bx, by] of [[exL - 2, ey + eyeH + 1], [exL - 1, ey + eyeH + 1], [exL, ey + eyeH + 1], [exR + 1, ey + eyeH + 1], [exR + 2, ey + eyeH + 1]]) {
        opx(bx, by, blush, 1);
      }
    }
    if (mood === "blink" || mood === "closed") {
      for (let i = 0; i <= 4; i++) opx(exL - 1 + i, ey + 3 + (i === 0 || i === 4 ? -1 : 0), lash, 1);
      for (let i = 0; i <= 3; i++) opx(exR - 1 + i, ey + 3 + (i === 0 || i === 3 ? -1 : 0), lash, 1);
      opx(exL - 2, ey + 1, lash, 1);
      if (mood === "closed") {
        for (let i = 0; i <= 4; i++) opx(exL - 1 + i, ey - 2, brow, 1);
        for (let i = 0; i <= 3; i++) opx(exR - 1 + i, ey - 2, brow, 1);
      }
    } else if (mood === "happy") {
      for (const [sx, w] of [[exL - 1, 4], [exR - 1, 3]]) {
        opx(sx, ey + 2, lash, 1);
        opx(sx + 1, ey + 1, lash, 1);
        opx(sx + 2, ey + 1, lash, 1);
        opx(sx + w, ey + 2, lash, 1);
      }
      for (let i = 0; i <= 4; i++) opx(exL - 1 + i, ey - 3, brow, 1);
      for (let i = 0; i <= 3; i++) opx(exR - 1 + i, ey - 3, brow, 1);
    } else {
      const h = eyeH;
      for (let dy = 0; dy <= h; dy++) {
        for (let dx = 0; dx <= 3; dx++) {
          let c = WHITE;
          if (dx >= 1) {
            if (dy === 0) c = lash;
            else if (dy === h - 1 || dy === h) c = (dx === 2) ? irisHi : iris;
            else c = pupil;
          }
          if (dx === 1 && dy === 1) c = WHITE;
          opx(exL - 1 + dx, ey + dy, c, 1);
        }
      }
      for (let dx = -1; dx <= 3; dx++) opx(exL - 1 + dx, ey - (dx === 0 || dx === 1 || dx === 2 ? 1 : 0), lash, 1);
      for (let dy = 0; dy <= h; dy++) {
        for (let dx = 0; dx <= 2; dx++) {
          let c = WHITE;
          if (dy === 0) c = lash;
          else if (dy === h - 1 || dy === h) c = dx === 1 ? irisHi : iris;
          else c = pupil;
          if (dx === 1 && dy === 1) c = WHITE;
          opx(exR - 1 + dx, ey + dy, c, 1);
        }
      }
      for (let dx = 0; dx <= 2; dx++) opx(exR - 1 + dx, ey - 1, lash, 1);
      if (opt.nose) opx(exR - 2, ey + Math.max(4, h + 1), opt.nose, 1);
      if (mood === "fierce") {
        oline(exL - 2, ey - 4, exL + 3, ey - 2, brow);
        oline(exR - 2, ey - 2, exR + 2, ey - 4, brow);
      } else {
        for (let dx = -1; dx <= 3; dx++) opx(exL - 1 + dx, ey - 3 + (dx === -1 ? 1 : 0), brow, 1);
        for (let dx = -1; dx <= 2; dx++) opx(exR - 1 + dx, ey - 3 + (dx === 2 ? 1 : 0), brow, 1);
      }
    }
    const mx = Math.round(cx + 2), my = Math.round(cy + 8);
    if (mouth === "smile") {
      opx(mx - 1, my, lash, 1); opx(mx, my + 1, lash, 1); opx(mx + 1, my + 1, lash, 1); opx(mx + 2, my, lash, 1);
    } else if (mouth === "grin") {
      oline(mx - 2, my, mx + 2, my, lash);
      opx(mx - 1, my + 1, WHITE, 1); opx(mx, my + 1, WHITE, 1); opx(mx + 1, my + 1, WHITE, 1);
      opx(mx - 1, my + 2, lash, 1); opx(mx, my + 2, lash, 1); opx(mx + 1, my + 2, lash, 1);
    } else if (mouth === "open") {
      opx(mx - 1, my, lash, 1); opx(mx, my, lash, 1); opx(mx + 1, my, lash, 1);
      opx(mx, my + 1, blush || hex("#c94a58"), 1);
      opx(mx - 1, my + 2, lash, 1); opx(mx, my + 2, lash, 1); opx(mx + 1, my + 2, lash, 1);
    } else if (mouth === "smirk") {
      opx(mx - 1, my + 1, lash, 1); opx(mx, my + 1, lash, 1); opx(mx + 1, my, lash, 1); opx(mx + 2, my - 1, lash, 1);
    } else if (mouth === "serious" || mouth === "neutral") {
      opx(mx - 1, my + 1, lash, 1); opx(mx, my + 1, lash, 1); opx(mx + 1, my + 1, lash, 1);
    }
    if (skinMid) opx(exL, ey + 6, skinMid, 1);
  }


  const OUT_D = hex("#24171a"), OUT_L = hex("#593c36");
  const GREEN = ramp(["#113621", "#1f5938", "#2e8a4e", "#5cc46a"], 7);
  const SHIRT = ramp(["#96a7c2", "#c8d5e8", "#eef3fa", "#ffffff"], 6);
  const HAIR = ramp(["#331d12", "#5c3620", "#915836", "#c48358"], 6);
  const BOARD = ramp(["#472a16", "#7a4b2a", "#b07243"], 4);
  const PAPER = ramp(["#c7b793", "#ebd9b5", "#fff7e3"], 4);
  const GOLD = hex("#ffd354");
  const SKIN = ramp(["#cf9170", "#ebb89a", "#ffe0c4", "#fff2e6"], 6);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    begin();
    const nod = Math.round(Math.max(0, Math.sin(ph * 2)) * 2.5);
    const gest = Math.sin(ph) * 6.0;
    const blink = t >= 24 && t <= 26;
    const cx = 80, cy = 84;
    const hx = cx + 2, hy = cy - 38 + nod;

    // 1. Hair bun behind head!
    clearLayer();
    ell(hx - 14, hy - 8, 8.5, 8.0, (nx, ny, d2, x, y) => sample(HAIR, 0.72 - nx * 0.25 - ny * 0.25, x, y, 0.04));
    commit(OUT_D, OUT_L);

    // 2. Neat skirt shoes (grounded y=148)
    clearLayer();
    rbox(cx - 12, 134, 9, 14, 2, SKIN[2]);
    rbox(cx + 4, 134, 9, 14, 2, SKIN[1]);
    rbox(cx - 14, 141, 14, 8, 3, HAIR[0]);
    rbox(cx + 3, 141, 14, 8, 3, HAIR[0]);
    commit(OUT_D, OUT_L);

    // 3. White & green guild uniform blazer & pleated skirt!
    clearLayer();
    rbox(hx - 4, hy + 10, 8, 9, 2, SKIN[2]);
    spoly([[cx - 14, cy + 8], [cx + 15, cy + 8], [cx + 24, cy + 46], [cx - 22, cy + 46]], (u, v, x, y) => sample(GREEN, 0.68 - u * 0.28 - v * 0.14 + Math.sin(u * 16) * 0.1, x, y, 0.04), 4);
    spoly([[cx - 13, cy - 16], [cx + 14, cy - 16], [cx + 15, cy + 12], [cx - 13, cy + 12]], (u, v, x, y) => sample(SHIRT, 0.84 - u * 0.28, x, y, 0.03), 3);
    // Green uniform vest & gold bow tie!
    poly([[cx - 13, cy - 15], [cx - 2, cy - 15], [cx - 2, cy + 10], [cx - 13, cy + 10]], GREEN[2]);
    poly([[cx + 4, cy - 15], [cx + 14, cy - 15], [cx + 14, cy + 10], [cx + 4, cy + 10]], GREEN[1]);
    poly([[cx - 3, cy - 11], [cx + 5, cy - 11], [cx + 1, cy - 5]], GOLD);
    commit(OUT_D, OUT_L);

    // 4. Far gesturing welcome hand!
    clearLayer();
    tube([[cx + 12, cy - 12], [cx + 28, cy - 4 + gest * 0.4], [cx + 44, cy - 2 + gest]], u => 4.2 - u * 0.8, (u, rd, dx, dy, x, y) => u < 0.45 ? SHIRT[3] : SKIN[2], 4);
    ell(cx + 47, cy - 2 + gest, 4.6, 3.8, SKIN[3]);
    commit(OUT_D, OUT_L);

    // 5. Clipboard held cleanly under near left arm!
    clearLayer();
    rbox(cx - 30, cy - 2, 20, 26, 2, BOARD[1]);
    rbox(cx - 27, cy + 2, 14, 19, 1, PAPER[2]);
    rbox(cx - 24, cy - 4, 8, 4, 1, GOLD);
    llineIf(cx - 24, cy + 8, cx - 16, cy + 8, BOARD[0]);
    llineIf(cx - 24, cy + 13, cx - 16, cy + 13, BOARD[0]);
    commit(OUT_D, OUT_L);
    clearLayer();
    tube([[cx - 13, cy - 11], [cx - 22, cy + 6], [cx - 16, cy + 15]], u => 4.5 - u * 0.8, (u, rd, dx, dy, x, y) => u < 0.45 ? SHIRT[4] : SKIN[3], 4);
    ell(cx - 14, cy + 15, 4.0, 3.6, SKIN[3]);
    commit(OUT_D, OUT_L);

    // 6. Cheerful smiling face + tilted green reception cap!
    drawHeadBase(hx, hy, 10.6, 11.8, SKIN, hex("#593228"), hex("#8c5542"));
    drawEyes3Q(hx, hy, {
      iris: GREEN[2], irisHi: GREEN[5], lash: OUT_D, brow: HAIR[1],
      blush: hex("#f59ca4"), nose: SKIN[1], mood: blink ? "blink" : "happy", mouth: "smile"
    });
    clearLayer();
    spoly([[hx - 13, hy + 4], [hx - 13, hy - 9], [hx - 7, hy - 16], [hx + 4, hy - 17], [hx + 12, hy - 12], [hx + 14, hy - 4], [hx + 11, hy + 3], [hx + 8, hy - 6], [hx + 3, hy - 2], [hx - 2, hy - 7], [hx - 7, hy - 1], [hx - 10, hy + 3]], (u, v, x, y) => sample(HAIR, 0.70 - v * 0.24, x, y, 0.04), 4);
    // Cute tilted green small reception cap!
    spoly([[hx - 14, hy - 11], [hx - 10, hy - 24], [hx + 8, hy - 22], [hx + 12, hy - 10]], (u, v, x, y) => v > 0.75 ? GOLD : sample(GREEN, 0.72 - u * 0.28, x, y, 0.03), 3);
    commit(OUT_D, OUT_L);

    polishOuter(OUT_D);
    return flush();
  };
})();
return guildclerk_hi;
},
function(){
const bartender_hi = (() => {
  // 酒場のマスター　12fps・48コマ
  const S = 168;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const outL = new Uint8Array(S * S);
  const outM = new Uint8Array(S * S); // 0=empty, 1=fill, 2=outline
  const layerCol = new Uint32Array(S * S);
  const layerTag = new Uint8Array(S * S); // 0=empty, 1=fill
  const layerTmp = new Uint8Array(S * S);
  const bayer = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  let gx0 = S, gy0 = S, gx1 = -1, gy1 = -1;

  function hex(h) {
    const n = parseInt(h.charAt(0) === "#" ? h.slice(1) : h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const WHITE = hex("#fffdf6");
  function rgb(r, g, b) {
    const cr = r < 0 ? 0 : r > 255 ? 255 : r | 0;
    const cg = g < 0 ? 0 : g > 255 ? 255 : g | 0;
    const cb = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (cb << 16) | (cg << 8) | cr) >>> 0;
  }
  function mix(a, b, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return rgb(ar + (br - ar) * k + 0.5, ag + (bg - ag) * k + 0.5, ab + (bb - ab) * k + 0.5);
  }
  function ramp(hexStops, steps = 8) {
    const cs = hexStops.map(hex);
    if (cs.length === steps) return Uint32Array.from(cs);
    const res = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (cs.length - 1);
      const idx = Math.floor(f);
      res[i] = mix(cs[idx], cs[Math.min(cs.length - 1, idx + 1)], f - idx);
    }
    return res;
  }
  function sample(r, v, x, y, dAmt = 0.06) {
    const d = (bayer[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dAmt;
    let t = v + d;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    return r[Math.min(r.length - 1, Math.floor(t * r.length))];
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function begin() {
    out.fill(0);
    outL.fill(0);
    outM.fill(0);
    gx0 = S; gy0 = S; gx1 = -1; gy1 = -1;
  }
  function clearLayer() {
    if (bx1 >= bx0 && by1 >= by0) {
      for (let y = by0; y <= by1; y++) {
        const off = y * S;
        layerCol.fill(0, off + bx0, off + bx1 + 1);
        layerTag.fill(0, off + bx0, off + bx1 + 1);
      }
    }
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
  }
  function expandBBox(x, y) {
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lpx(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 2 || iy < 2 || ix >= S - 2 || iy >= S - 2 || !c) return;
    const i = iy * S + ix;
    layerCol[i] = c;
    layerTag[i] = 1;
    expandBBox(ix, iy);
  }
  function lpxR(x, y, c) {
    lpx(Math.round(x), Math.round(y), c);
  }
  function opx(x, y, c, mark = 1) {
    const ix = x | 0, iy = y | 0;
    if (ix < 1 || iy < 1 || ix >= S - 1 || iy >= S - 1 || !c) return;
    const i = iy * S + ix;
    out[i] = c;
    outM[i] = mark;
    if (ix < gx0) gx0 = ix;
    if (ix > gx1) gx1 = ix;
    if (iy < gy0) gy0 = iy;
    if (iy > gy1) gy1 = iy;
  }
  function splinePts(pts, closed = true, segs = 7) {
    const n = pts.length;
    if (n < 3) return pts.slice();
    const res = [];
    const cnt = closed ? n : n - 1;
    for (let i = 0; i < cnt; i++) {
      const p0 = pts[closed ? (i - 1 + n) % n : Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
      const p3 = pts[closed ? (i + 2) % n : Math.min(n - 1, i + 2)];
      for (let s = 0; s < segs; s++) {
        const t = s / segs, t2 = t * t, t3 = t2 * t;
        const x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
        const y = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
        res.push([x, y]);
      }
    }
    if (!closed) res.push(pts[n - 1]);
    return res;
  }
  function poly(pts, cOrFn) {
    const n = pts.length;
    if (n < 3) return;
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let i = 0; i < n; i++) {
      const px = pts[i][0], py = pts[i][1];
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
    const yStart = Math.max(2, Math.ceil(minY - 0.5));
    const yEnd = Math.min(S - 3, Math.floor(maxY + 0.5));
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    const isFn = typeof cOrFn === "function";
    const xs = [];
    for (let y = yStart; y <= yEnd; y++) {
      const sy = y + 0.001;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const y1 = pts[j][1], y2 = pts[i][1];
        if ((y1 <= sy && y2 > sy) || (y2 <= sy && y1 > sy)) {
          xs.push(pts[j][0] + (sy - y1) * (pts[i][0] - pts[j][0]) / (y2 - y1));
        }
      }
      if (xs.length < 2) continue;
      xs.sort((a, b) => a - b);
      const v = (y - minY) / h;
      const rowOff = y * S;
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xStart = Math.max(2, Math.ceil(xs[k] - 0.5));
        const xEnd = Math.min(S - 3, Math.floor(xs[k + 1] + 0.5));
        if (xEnd < xStart) continue;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
        if (xStart < bx0) bx0 = xStart;
        if (xEnd > bx1) bx1 = xEnd;
        for (let x = xStart; x <= xEnd; x++) {
          const c = isFn ? cOrFn((x - minX) / w, v, x, y) : cOrFn;
          if (c) {
            layerCol[rowOff + x] = c;
            layerTag[rowOff + x] = 1;
          }
        }
      }
    }
  }
  function spoly(pts, cOrFn, segs = 7) {
    poly(splinePts(pts, true, segs), cOrFn);
  }
  function ell(cx, cy, rx, ry, cOrFn, rot = 0) {
    const isFn = typeof cOrFn === "function";
    const cs = Math.cos(rot), sn = Math.sin(rot);
    const pad = Math.max(rx, ry) + 1;
    const x0 = Math.max(2, Math.floor(cx - pad)), x1 = Math.min(S - 3, Math.ceil(cx + pad));
    const y0 = Math.max(2, Math.floor(cy - pad)), y1 = Math.min(S - 3, Math.ceil(cy + pad));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      const rowOff = y * S;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const lx = rot ? (dx * cs + dy * sn) : dx;
        const ly = rot ? (-dx * sn + dy * cs) : dy;
        const nx = lx / rx, ny = ly / ry;
        const d2 = nx * nx + ny * ny;
        if (d2 <= 1.0) {
          const c = isFn ? cOrFn(nx, ny, d2, x, y) : cOrFn;
          if (c) {
            layerCol[rowOff + x] = c;
            layerTag[rowOff + x] = 1;
            expandBBox(x, y);
          }
        }
      }
    }
  }
  function rbox(x, y, w, h, rad, cOrFn) {
    const isFn = typeof cOrFn === "function";
    const x0 = Math.max(2, Math.round(x)), y0 = Math.max(2, Math.round(y));
    const x1 = Math.min(S - 3, Math.round(x + w) - 1), y1 = Math.min(S - 3, Math.round(y + h) - 1);
    const r = Math.min(rad, Math.max(0, (x1 - x0) / 2), Math.max(0, (y1 - y0) / 2));
    const rw = Math.max(1, x1 - x0), rh = Math.max(1, y1 - y0);
    for (let j = y0; j <= y1; j++) {
      const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
      const rowOff = j * S;
      for (let i = x0; i <= x1; i++) {
        const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
        if (dx * dx + dy * dy <= r * r + 0.45) {
          const c = isFn ? cOrFn((i - x0) / rw, (j - y0) / rh, i, j) : cOrFn;
          if (c) {
            layerCol[rowOff + i] = c;
            layerTag[rowOff + i] = 1;
            expandBBox(i, j);
          }
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, r1, r2, cOrFn) {
    const isFn = typeof cOrFn === "function";
    const rad = Math.max(r1, r2);
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const x0 = Math.max(2, Math.floor(Math.min(x1, x2) - rad - 1));
    const x3 = Math.min(S - 3, Math.ceil(Math.max(x1, x2) + rad + 1));
    const y0 = Math.max(2, Math.floor(Math.min(y1, y2) - rad - 1));
    const y3 = Math.min(S - 3, Math.ceil(Math.max(y1, y2) + rad + 1));
    for (let y = y0; y <= y3; y++) {
      const rowOff = y * S;
      for (let x = x0; x <= x3; x++) {
        const u = l2 > 0 ? clamp(((x - x1) * bx + (y - y1) * by) / l2, 0, 1) : 0;
        const px = x1 + bx * u, py = y1 + by * u;
        const lr = r1 + (r2 - r1) * u;
        const dx = x - px, dy = y - py;
        const d = Math.hypot(dx, dy);
        if (d <= lr) {
          const c = isFn ? cOrFn(u, lr > 0 ? d / lr : 0, dx, dy, x, y) : cOrFn;
          if (c) {
            layerCol[rowOff + x] = c;
            layerTag[rowOff + x] = 1;
            expandBBox(x, y);
          }
        }
      }
    }
  }
  function tube(pts, rFn, cOrFn, segs = 6) {
    const sp = splinePts(pts, false, segs);
    const isR = typeof rFn === "function";
    const isC = typeof cOrFn === "function";
    const m = sp.length - 1;
    // Track tight bbox and best normalized radial distance so segments blend seamlessly with zero ring seams!
    let tx0 = S, ty0 = S, tx1 = -1, ty1 = -1;
    const prev = [];
    for (let i = 0; i < m; i++) {
      const u0 = i / m, u1 = (i + 1) / m;
      const r0 = isR ? rFn(u0) : rFn;
      const r1 = isR ? rFn(u1) : rFn;
      const x1 = sp[i][0], y1 = sp[i][1], x2 = sp[i + 1][0], y2 = sp[i + 1][1];
      const rad = Math.max(r0, r1);
      const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
      const px0 = Math.max(2, Math.floor(Math.min(x1, x2) - rad - 1));
      const px1 = Math.min(S - 3, Math.ceil(Math.max(x1, x2) + rad + 1));
      const py0 = Math.max(2, Math.floor(Math.min(y1, y2) - rad - 1));
      const py1 = Math.min(S - 3, Math.ceil(Math.max(y1, y2) + rad + 1));
      if (px0 < tx0) tx0 = px0; if (px1 > tx1) tx1 = px1;
      if (py0 < ty0) ty0 = py0; if (py1 > ty1) ty1 = py1;
      for (let y = py0; y <= py1; y++) {
        const ro = y * S;
        for (let x = px0; x <= px1; x++) {
          const lu = l2 > 0 ? clamp(((x - x1) * bx + (y - y1) * by) / l2, 0, 1) : 0;
          const lr = r0 + (r1 - r0) * lu;
          const dx = x - (x1 + bx * lu), dy = y - (y1 + by * lu);
          const d = Math.hypot(dx, dy);
          if (d <= lr) {
            const idx = ro + x;
            const rd = lr > 0 ? d / lr : 0;
            const key = (rd * 250 + 1) | 0;
            const old = layerTmp[idx];
            if (!old || key < old) {
              layerTmp[idx] = key;
              prev.push(idx);
              const c = isC ? cOrFn(u0 + (u1 - u0) * lu, rd, dx, dy, x, y) : cOrFn;
              if (c) {
                layerCol[idx] = c;
                layerTag[idx] = 1;
                expandBBox(x, y);
              }
            }
          }
        }
      }
    }
    for (let k = 0; k < prev.length; k++) layerTmp[prev[k]] = 0;
  }
  function lline(x1, y1, x2, y2, c) {
    let ix = Math.round(x1), iy = Math.round(y1);
    const ex = Math.round(x2), ey = Math.round(y2);
    const dx = Math.abs(ex - ix), dy = Math.abs(ey - iy);
    const sx = ix < ex ? 1 : -1, sy = iy < ey ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      lpx(ix, iy, c);
      if (ix === ex && iy === ey) break;
      const e2 = err << 1;
      if (e2 > -dy) { err -= dy; ix += sx; }
      if (e2 < dx) { err += dx; iy += sy; }
    }
  }
  function oline(x1, y1, x2, y2, c) {
    let ix = Math.round(x1), iy = Math.round(y1);
    const ex = Math.round(x2), ey = Math.round(y2);
    const dx = Math.abs(ex - ix), dy = Math.abs(ey - iy);
    const sx = ix < ex ? 1 : -1, sy = iy < ey ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      opx(ix, iy, c, 1);
      if (ix === ex && iy === ey) break;
      const e2 = err << 1;
      if (e2 > -dy) { err -= dy; ix += sx; }
      if (e2 < dx) { err += dx; iy += sy; }
    }
  }
  function llineIf(x1, y1, x2, y2, c) {
    let ix = Math.round(x1), iy = Math.round(y1);
    const ex = Math.round(x2), ey = Math.round(y2);
    const dx = Math.abs(ex - ix), dy = Math.abs(ey - iy);
    const sx = ix < ex ? 1 : -1, sy = iy < ey ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      if (ix >= 2 && iy >= 2 && ix < S - 2 && iy < S - 2 && layerTag[iy * S + ix]) layerCol[iy * S + ix] = c;
      if (ix === ex && iy === ey) break;
      const e2 = err << 1;
      if (e2 > -dy) { err -= dy; ix += sx; }
      if (e2 < dx) { err += dx; iy += sy; }
    }
  }
  // Volumetric auto-shading on current layer before commit (adds bevel/normal shading + rim light!)
  function shadeLayer(colRamp, opt) {
    if (bx1 < bx0 || by1 < by0) return;
    const lx = opt && opt.lx !== undefined ? opt.lx : -0.62;
    const ly = opt && opt.ly !== undefined ? opt.ly : -0.78;
    const bias = opt && opt.bias !== undefined ? opt.bias : 0.56;
    const str = opt && opt.str !== undefined ? opt.str : 0.44;
    const rim = opt && opt.rim !== undefined ? opt.rim : 0.0;
    const rimCol = opt && opt.rimCol ? opt.rimCol : colRamp[Math.min(colRamp.length - 1, colRamp.length - 2)];
    const dither = opt && opt.dither !== undefined ? opt.dither : 0.055;
    const spec = opt && opt.spec !== undefined ? opt.spec : 0;
    const onlyCol = opt && opt.onlyCol ? opt.onlyCol : 0;
    const x0 = Math.max(2, bx0), x1 = Math.min(S - 3, bx1);
    const y0 = Math.max(2, by0), y1 = Math.min(S - 3, by1);
    // Compute 2-step chamfer normal inside bounding box
    for (let y = y0; y <= y1; y++) {
      const r0 = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r0 + x;
        if (!layerTag[i]) continue;
        if (onlyCol && layerCol[i] !== onlyCol) continue;
        let gx = 0, gy = 0, edge = 0;
        for (let oy = -2; oy <= 2; oy++) {
          const ro = (y + oy) * S;
          for (let ox = -2; ox <= 2; ox++) {
            if (!ox && !oy) continue;
            if (!layerTag[ro + x + ox]) {
              const wt = (Math.abs(ox) + Math.abs(oy) <= 2) ? 2 : 1;
              gx += ox * wt;
              gy += oy * wt;
              if (Math.abs(ox) + Math.abs(oy) === 1) edge = 1;
            }
          }
        }
        const len = Math.hypot(gx, gy);
        let nx = 0, ny = 0;
        if (len > 0.01) { nx = gx / len; ny = gy / len; }
        let lv = bias + (nx * lx + ny * ly) * str * Math.min(1, len / 6);
        if (edge && (nx * lx + ny * ly) < -0.35) lv -= 0.14;
        if (edge && rim > 0 && (nx * -lx + ny * -ly) > 0.52) {
          layerCol[i] = rimCol;
          continue;
        }
        if (spec > 0 && nx * lx + ny * ly > spec && len > 2) lv += 0.24;
        layerCol[i] = sample(colRamp, lv, x, y, dither);
      }
    }
  }
  // Commit current layer with selective 1px outline (warmer/lighter upper-left, deeper lower-right!)
  function commit(outDark, outLight, keepMask) {
    if (bx1 < bx0 || by1 < by0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(S - 2, bx1 + 1);
    const y0 = Math.max(1, by0 - 1), y1 = Math.min(S - 2, by1 + 1);
    const ol = outLight || outDark;
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (layerTag[i]) {
          out[i] = layerCol[i];
          outM[i] = 1;
          if (x < gx0) gx0 = x;
          if (x > gx1) gx1 = x;
          if (y < gy0) gy0 = y;
          if (y > gy1) gy1 = y;
        } else if (outDark) {
          const u = layerTag[i - S], d = layerTag[i + S], l = layerTag[i - 1], ri = layerTag[i + 1];
          if (u || d || l || ri) {
            if (!keepMask || !outM[i]) {
              const lit = (d || ri) && !(u || l);
              out[i] = lit ? ol : outDark;
              outM[i] = 2;
              if (x < gx0) gx0 = x;
              if (x > gx1) gx1 = x;
              if (y < gy0) gy0 = y;
              if (y > gy1) gy1 = y;
            }
          }
        }
      }
    }
    clearLayer();
  }
  // Commit without outline (for highlights, inner patterns, glowing particles, glasses glint)
  function commitRaw() {
    if (bx1 < bx0 || by1 < by0) return;
    for (let y = by0; y <= by1; y++) {
      const r = y * S;
      for (let x = bx0; x <= bx1; x++) {
        const i = r + x;
        if (layerTag[i]) {
          out[i] = layerCol[i];
          outM[i] = 1;
          if (x < gx0) gx0 = x;
          if (x > gx1) gx1 = x;
          if (y < gy0) gy0 = y;
          if (y > gy1) gy1 = y;
        }
      }
    }
    clearLayer();
  }
  // Subtle final outer silhouette grounding (2px shadow edge on lower overhangs only)
  function polishOuter(deepCol) {
    if (gx1 < gx0 || gy1 < gy0) return;
    const x0 = Math.max(1, gx0), x1 = Math.min(S - 2, gx1);
    const y0 = Math.max(Math.floor((gy0 + gy1) * 0.56), gy0), y1 = Math.min(S - 2, gy1);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (!outM[i] && outM[i - S] === 2 && !outM[i + S] && (outM[i - S - 1] === 1 || outM[i - S] === 1 || outM[i - S + 1] === 1)) {
          out[i] = deepCol;
          outM[i] = 2;
        }
      }
    }
  }
  function sparkle(cx, cy, r, cCore, cRay) {
    const ix = Math.round(cx), iy = Math.round(cy);
    opx(ix, iy, cCore, 1);
    for (let d = 1; d <= r; d++) {
      const c = d <= 1 ? cCore : cRay;
      opx(ix - d, iy, c, 1); opx(ix + d, iy, c, 1);
      opx(ix, iy - d, c, 1); opx(ix, iy + d, c, 1);
    }
    if (r >= 3) {
      opx(ix - 1, iy - 1, cRay, 1); opx(ix + 1, iy - 1, cRay, 1);
      opx(ix - 1, iy + 1, cRay, 1); opx(ix + 1, iy + 1, cRay, 1);
    }
  }
  function commitTo(buf, w) {
    if (bx1 < bx0 || by1 < by0) return;
    for (let y = by0; y <= by1; y++) {
      const sr = y * S, dr = y * w;
      for (let x = bx0; x <= bx1; x++) {
        if (layerTag[sr + x]) buf[dr + x] = layerCol[sr + x];
      }
    }
    clearLayer();
  }
  function flush() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  // Heroic RPG 3/4 right-facing head, face, eyes, and shaded limbs helpers
  function drawHeadBase(cx, cy, rx, ry, skinR, outD, outL, earOff = -1) {
    clearLayer();
    // Back/left ear
    ell(cx - rx + (earOff === -1 ? 0.6 : earOff), cy + 1.5, 2.7, 3.8, (nx, ny) => nx > 0.2 ? skinR[1] : (ny < -0.2 ? skinR[4] : skinR[3]));
    // Sculpted 3/4 RPG head silhouette (slight cheek curve & tapered chin!)
    spoly([
      [cx - rx * 0.92, cy - ry * 0.3],
      [cx - rx * 0.65, cy - ry * 0.95],
      [cx + rx * 0.18, cy - ry * 0.98],
      [cx + rx * 0.85, cy - ry * 0.58],
      [cx + rx * 0.96, cy - ry * 0.02],
      [cx + rx * 1.05, cy + ry * 0.20], // subtle RPG nose ridge
      [cx + rx * 0.90, cy + ry * 0.44],
      [cx + rx * 0.72, cy + ry * 0.78],
      [cx + rx * 0.22, cy + ry * 1.02],
      [cx - rx * 0.42, cy + ry * 0.90],
      [cx - rx * 0.88, cy + ry * 0.42]
    ], (u, v, x, y) => {
      const dx = (x - cx) / rx, dy = (y - cy) / ry;
      let lv = 0.62 - dx * 0.22 - dy * 0.28;
      if (dx > 0.55 && dy > 0.15) lv -= 0.10;
      if (dy > 0.68) lv -= 0.16;
      if (dy < -0.58) lv -= 0.12;
      return sample(skinR, lv, x, y, 0.045);
    }, 6);
    ell(cx - rx + 1.1, cy + 1.7, 1.1, 2.0, skinR[1]);
    commit(outD, outL);
  }

  function drawEyes3Q(cx, cy, opt) {
    const iris = opt.iris || hex("#2e589e");
    const irisHi = opt.irisHi || hex("#6ea8ff");
    const pupil = opt.pupil || hex("#1b1324");
    const lash = opt.lash || hex("#241421");
    const brow = opt.brow || lash;
    const blush = opt.blush || 0;
    const skinMid = opt.skinMid || 0;
    const mood = opt.mood || "normal"; // normal, happy, fierce, blink, closed, calm
    const mouth = opt.mouth || "smile"; // smile, grin, neutral, smirk, serious, open, none
    const exL = Math.round(cx - 2.2), exR = Math.round(cx + 6.5);
    const ey = Math.round(cy + 1);
    const eyeH = opt.eyeH || (mood === "fierce" ? 3 : 4);

    if (blush) {
      for (const [bx, by] of [[exL - 2, ey + eyeH + 1], [exL - 1, ey + eyeH + 1], [exL, ey + eyeH + 1], [exR + 1, ey + eyeH + 1], [exR + 2, ey + eyeH + 1]]) {
        opx(bx, by, blush, 1);
      }
    }
    if (mood === "blink" || mood === "closed") {
      for (let i = 0; i <= 4; i++) opx(exL - 1 + i, ey + 3 + (i === 0 || i === 4 ? -1 : 0), lash, 1);
      for (let i = 0; i <= 3; i++) opx(exR - 1 + i, ey + 3 + (i === 0 || i === 3 ? -1 : 0), lash, 1);
      opx(exL - 2, ey + 1, lash, 1);
      if (mood === "closed") {
        for (let i = 0; i <= 4; i++) opx(exL - 1 + i, ey - 2, brow, 1);
        for (let i = 0; i <= 3; i++) opx(exR - 1 + i, ey - 2, brow, 1);
      }
    } else if (mood === "happy") {
      for (const [sx, w] of [[exL - 1, 4], [exR - 1, 3]]) {
        opx(sx, ey + 2, lash, 1);
        opx(sx + 1, ey + 1, lash, 1);
        opx(sx + 2, ey + 1, lash, 1);
        opx(sx + w, ey + 2, lash, 1);
      }
      for (let i = 0; i <= 4; i++) opx(exL - 1 + i, ey - 3, brow, 1);
      for (let i = 0; i <= 3; i++) opx(exR - 1 + i, ey - 3, brow, 1);
    } else {
      const h = eyeH;
      for (let dy = 0; dy <= h; dy++) {
        for (let dx = 0; dx <= 3; dx++) {
          let c = WHITE;
          if (dx >= 1) {
            if (dy === 0) c = lash;
            else if (dy === h - 1 || dy === h) c = (dx === 2) ? irisHi : iris;
            else c = pupil;
          }
          if (dx === 1 && dy === 1) c = WHITE;
          opx(exL - 1 + dx, ey + dy, c, 1);
        }
      }
      for (let dx = -1; dx <= 3; dx++) opx(exL - 1 + dx, ey - (dx === 0 || dx === 1 || dx === 2 ? 1 : 0), lash, 1);
      for (let dy = 0; dy <= h; dy++) {
        for (let dx = 0; dx <= 2; dx++) {
          let c = WHITE;
          if (dy === 0) c = lash;
          else if (dy === h - 1 || dy === h) c = dx === 1 ? irisHi : iris;
          else c = pupil;
          if (dx === 1 && dy === 1) c = WHITE;
          opx(exR - 1 + dx, ey + dy, c, 1);
        }
      }
      for (let dx = 0; dx <= 2; dx++) opx(exR - 1 + dx, ey - 1, lash, 1);
      if (opt.nose) opx(exR - 2, ey + Math.max(4, h + 1), opt.nose, 1);
      if (mood === "fierce") {
        oline(exL - 2, ey - 4, exL + 3, ey - 2, brow);
        oline(exR - 2, ey - 2, exR + 2, ey - 4, brow);
      } else {
        for (let dx = -1; dx <= 3; dx++) opx(exL - 1 + dx, ey - 3 + (dx === -1 ? 1 : 0), brow, 1);
        for (let dx = -1; dx <= 2; dx++) opx(exR - 1 + dx, ey - 3 + (dx === 2 ? 1 : 0), brow, 1);
      }
    }
    const mx = Math.round(cx + 2), my = Math.round(cy + 8);
    if (mouth === "smile") {
      opx(mx - 1, my, lash, 1); opx(mx, my + 1, lash, 1); opx(mx + 1, my + 1, lash, 1); opx(mx + 2, my, lash, 1);
    } else if (mouth === "grin") {
      oline(mx - 2, my, mx + 2, my, lash);
      opx(mx - 1, my + 1, WHITE, 1); opx(mx, my + 1, WHITE, 1); opx(mx + 1, my + 1, WHITE, 1);
      opx(mx - 1, my + 2, lash, 1); opx(mx, my + 2, lash, 1); opx(mx + 1, my + 2, lash, 1);
    } else if (mouth === "open") {
      opx(mx - 1, my, lash, 1); opx(mx, my, lash, 1); opx(mx + 1, my, lash, 1);
      opx(mx, my + 1, blush || hex("#c94a58"), 1);
      opx(mx - 1, my + 2, lash, 1); opx(mx, my + 2, lash, 1); opx(mx + 1, my + 2, lash, 1);
    } else if (mouth === "smirk") {
      opx(mx - 1, my + 1, lash, 1); opx(mx, my + 1, lash, 1); opx(mx + 1, my, lash, 1); opx(mx + 2, my - 1, lash, 1);
    } else if (mouth === "serious" || mouth === "neutral") {
      opx(mx - 1, my + 1, lash, 1); opx(mx, my + 1, lash, 1); opx(mx + 1, my + 1, lash, 1);
    }
    if (skinMid) opx(exL, ey + 6, skinMid, 1);
  }


  const OUT_D = hex("#1b161f"), OUT_L = hex("#4c3e52");
  const SHIRT = ramp(["#96a7c2", "#c8d5e8", "#eef3fa", "#ffffff"], 6);
  const VEST = ramp(["#4f0e1c", "#7d1628", "#c4273c", "#f05666"], 7);
  const PANTS = ramp(["#151721", "#262936", "#4c536b"], 5);
  const HAIR = ramp(["#14111a", "#211c26", "#453b52"], 4);
  const SKIN = ramp(["#bd855e", "#db9e73", "#f5caa2", "#ffe3c7"], 6);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    begin();
    const bow = Math.max(0, Math.sin(ph));
    const bd = Math.round(bow * 5.0);
    const blink = t >= 20 && t <= 22;
    const cx = 84, cy = 84 + Math.round(bd * 0.5);
    const hx = cx + 2 + Math.round(bd * 0.4), hy = cy - 36 + bd;

    // 1. Dark tailored trousers & polished shoes (grounded y=148)
    clearLayer();
    spoly([[cx + 5, cy + 16], [cx + 18, cy + 16], [cx + 20, 138], [cx + 8, 138]], (u, v, x, y) => sample(PANTS, 0.56 - u * 0.25, x, y, 0.03), 3);
    rbox(cx + 6, 136, 22, 12, 3, HAIR[0]);
    commit(OUT_D, OUT_L);
    clearLayer();
    spoly([[cx - 17, cy + 16], [cx - 4, cy + 16], [cx - 5, 139], [cx - 18, 139]], (u, v, x, y) => sample(PANTS, 0.72 - u * 0.28, x, y, 0.03), 3);
    rbox(cx - 20, 137, 23, 12, 3, HAIR[1]);
    commit(OUT_D, OUT_L);

    // 2. White dress shirt + sharp red vest + black bow tie!
    clearLayer();
    rbox(hx - 4, hy + 10, 8, 9, 2, SKIN[2]);
    spoly([[cx - 15, cy - 16], [cx + 16, cy - 16], [cx + 17, cy + 18], [cx - 16, cy + 18]], (u, v, x, y) => sample(VEST, 0.74 - u * 0.30 - v * 0.14, x, y, 0.04), 3);
    poly([[cx - 5, cy - 16], [cx + 8, cy - 16], [cx + 2, cy + 1]], SHIRT[5]);
    // Crisp black bow tie!
    poly([[cx - 3, cy - 15], [cx + 2, cy - 12], [cx + 7, cy - 15], [cx + 7, cy - 10], [cx + 2, cy - 12], [cx - 3, cy - 10]], HAIR[0]);
    for (const by of [cy + 3, cy + 9, cy + 14]) lpxR(cx + 2, by, hex("#ffd966"));
    commit(OUT_D, OUT_L);

    // 3. Arms + neat folded white bar towel draped over left shoulder!
    clearLayer();
    tube([[cx + 14, cy - 12], [cx + 22, cy + 5], [cx + 22, cy + 20]], u => 4.8 - u * 0.9, (u, rd, dx, dy, x, y) => sample(SHIRT, 0.72 - rd * 0.28, x, y, 0.03), 4);
    ell(cx + 22, cy + 22, 4.4, 4.2, SKIN[2]);
    commit(OUT_D, OUT_L);
    clearLayer();
    tube([[cx - 15, cy - 11], [cx - 23, cy + 5], [cx - 16, cy + 20]], u => 5.0 - u * 0.9, (u, rd, dx, dy, x, y) => sample(SHIRT, 0.84 - rd * 0.28, x, y, 0.03), 4);
    ell(cx - 15, cy + 22, 4.6, 4.2, SKIN[3]);
    // Neat folded white towel draped over shoulder
    rbox(cx - 21, cy - 18, 12, 26, 3, (u, v, x, y) => sample(SHIRT, 0.86 - v * 0.22 - u * 0.14, x, y, 0.03));
    llineIf(cx - 20, cy + 3, cx - 10, cy + 3, VEST[2]);
    commit(OUT_D, OUT_L);

    // 4. Distinguished face + swept black hair + dapper handlebar mustache!
    drawHeadBase(hx, hy, 10.8, 11.8, SKIN, hex("#593228"), hex("#8c5542"));
    drawEyes3Q(hx, hy, {
      iris: HAIR[1], irisHi: HAIR[2], lash: OUT_D, brow: HAIR[0],
      nose: SKIN[0], eyeH: 3, mood: blink ? "blink" : "calm", mouth: "none"
    });
    // Sleek dapper handlebar mustache!
    oline(hx - 4, hy + 7, hx + 2, hy + 5, HAIR[0]);
    oline(hx + 2, hy + 5, hx + 9, hy + 7, HAIR[0]);
    oline(hx - 5, hy + 6, hx + 2, hy + 6, HAIR[1]);
    oline(hx + 2, hy + 6, hx + 10, hy + 6, HAIR[1]);
    // Neat swept black hair
    clearLayer();
    spoly([[hx - 13, hy + 2], [hx - 14, hy - 9], [hx - 8, hy - 17], [hx + 4, hy - 18], [hx + 12, hy - 13], [hx + 13, hy - 5], [hx + 8, hy - 9], [hx - 4, hy - 9], [hx - 10, hy + 2]], (u, v, x, y) => sample(HAIR, 0.65 - v * 0.25, x, y, 0.03), 4);
    commit(OUT_D, OUT_L);

    polishOuter(OUT_D);
    return flush();
  };
})();
return bartender_hi;
},
function(){
const robotassistant_hi = (() => {
  // ロボット助手　12fps・48コマ
  const S = 168;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const outL = new Uint8Array(S * S);
  const outM = new Uint8Array(S * S); // 0=empty, 1=fill, 2=outline
  const layerCol = new Uint32Array(S * S);
  const layerTag = new Uint8Array(S * S); // 0=empty, 1=fill
  const layerTmp = new Uint8Array(S * S);
  const bayer = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  let gx0 = S, gy0 = S, gx1 = -1, gy1 = -1;

  function hex(h) {
    const n = parseInt(h.charAt(0) === "#" ? h.slice(1) : h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const WHITE = hex("#fffdf6");
  function rgb(r, g, b) {
    const cr = r < 0 ? 0 : r > 255 ? 255 : r | 0;
    const cg = g < 0 ? 0 : g > 255 ? 255 : g | 0;
    const cb = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (cb << 16) | (cg << 8) | cr) >>> 0;
  }
  function mix(a, b, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return rgb(ar + (br - ar) * k + 0.5, ag + (bg - ag) * k + 0.5, ab + (bb - ab) * k + 0.5);
  }
  function ramp(hexStops, steps = 8) {
    const cs = hexStops.map(hex);
    if (cs.length === steps) return Uint32Array.from(cs);
    const res = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (cs.length - 1);
      const idx = Math.floor(f);
      res[i] = mix(cs[idx], cs[Math.min(cs.length - 1, idx + 1)], f - idx);
    }
    return res;
  }
  function sample(r, v, x, y, dAmt = 0.06) {
    const d = (bayer[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dAmt;
    let t = v + d;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    return r[Math.min(r.length - 1, Math.floor(t * r.length))];
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function begin() {
    out.fill(0);
    outL.fill(0);
    outM.fill(0);
    gx0 = S; gy0 = S; gx1 = -1; gy1 = -1;
  }
  function clearLayer() {
    if (bx1 >= bx0 && by1 >= by0) {
      for (let y = by0; y <= by1; y++) {
        const off = y * S;
        layerCol.fill(0, off + bx0, off + bx1 + 1);
        layerTag.fill(0, off + bx0, off + bx1 + 1);
      }
    }
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
  }
  function expandBBox(x, y) {
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lpx(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 2 || iy < 2 || ix >= S - 2 || iy >= S - 2 || !c) return;
    const i = iy * S + ix;
    layerCol[i] = c;
    layerTag[i] = 1;
    expandBBox(ix, iy);
  }
  function lpxR(x, y, c) {
    lpx(Math.round(x), Math.round(y), c);
  }
  function opx(x, y, c, mark = 1) {
    const ix = x | 0, iy = y | 0;
    if (ix < 1 || iy < 1 || ix >= S - 1 || iy >= S - 1 || !c) return;
    const i = iy * S + ix;
    out[i] = c;
    outM[i] = mark;
    if (ix < gx0) gx0 = ix;
    if (ix > gx1) gx1 = ix;
    if (iy < gy0) gy0 = iy;
    if (iy > gy1) gy1 = iy;
  }
  function splinePts(pts, closed = true, segs = 7) {
    const n = pts.length;
    if (n < 3) return pts.slice();
    const res = [];
    const cnt = closed ? n : n - 1;
    for (let i = 0; i < cnt; i++) {
      const p0 = pts[closed ? (i - 1 + n) % n : Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
      const p3 = pts[closed ? (i + 2) % n : Math.min(n - 1, i + 2)];
      for (let s = 0; s < segs; s++) {
        const t = s / segs, t2 = t * t, t3 = t2 * t;
        const x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
        const y = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
        res.push([x, y]);
      }
    }
    if (!closed) res.push(pts[n - 1]);
    return res;
  }
  function poly(pts, cOrFn) {
    const n = pts.length;
    if (n < 3) return;
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let i = 0; i < n; i++) {
      const px = pts[i][0], py = pts[i][1];
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
    const yStart = Math.max(2, Math.ceil(minY - 0.5));
    const yEnd = Math.min(S - 3, Math.floor(maxY + 0.5));
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    const isFn = typeof cOrFn === "function";
    const xs = [];
    for (let y = yStart; y <= yEnd; y++) {
      const sy = y + 0.001;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const y1 = pts[j][1], y2 = pts[i][1];
        if ((y1 <= sy && y2 > sy) || (y2 <= sy && y1 > sy)) {
          xs.push(pts[j][0] + (sy - y1) * (pts[i][0] - pts[j][0]) / (y2 - y1));
        }
      }
      if (xs.length < 2) continue;
      xs.sort((a, b) => a - b);
      const v = (y - minY) / h;
      const rowOff = y * S;
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xStart = Math.max(2, Math.ceil(xs[k] - 0.5));
        const xEnd = Math.min(S - 3, Math.floor(xs[k + 1] + 0.5));
        if (xEnd < xStart) continue;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
        if (xStart < bx0) bx0 = xStart;
        if (xEnd > bx1) bx1 = xEnd;
        for (let x = xStart; x <= xEnd; x++) {
          const c = isFn ? cOrFn((x - minX) / w, v, x, y) : cOrFn;
          if (c) {
            layerCol[rowOff + x] = c;
            layerTag[rowOff + x] = 1;
          }
        }
      }
    }
  }
  function spoly(pts, cOrFn, segs = 7) {
    poly(splinePts(pts, true, segs), cOrFn);
  }
  function ell(cx, cy, rx, ry, cOrFn, rot = 0) {
    const isFn = typeof cOrFn === "function";
    const cs = Math.cos(rot), sn = Math.sin(rot);
    const pad = Math.max(rx, ry) + 1;
    const x0 = Math.max(2, Math.floor(cx - pad)), x1 = Math.min(S - 3, Math.ceil(cx + pad));
    const y0 = Math.max(2, Math.floor(cy - pad)), y1 = Math.min(S - 3, Math.ceil(cy + pad));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      const rowOff = y * S;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const lx = rot ? (dx * cs + dy * sn) : dx;
        const ly = rot ? (-dx * sn + dy * cs) : dy;
        const nx = lx / rx, ny = ly / ry;
        const d2 = nx * nx + ny * ny;
        if (d2 <= 1.0) {
          const c = isFn ? cOrFn(nx, ny, d2, x, y) : cOrFn;
          if (c) {
            layerCol[rowOff + x] = c;
            layerTag[rowOff + x] = 1;
            expandBBox(x, y);
          }
        }
      }
    }
  }
  function rbox(x, y, w, h, rad, cOrFn) {
    const isFn = typeof cOrFn === "function";
    const x0 = Math.max(2, Math.round(x)), y0 = Math.max(2, Math.round(y));
    const x1 = Math.min(S - 3, Math.round(x + w) - 1), y1 = Math.min(S - 3, Math.round(y + h) - 1);
    const r = Math.min(rad, Math.max(0, (x1 - x0) / 2), Math.max(0, (y1 - y0) / 2));
    const rw = Math.max(1, x1 - x0), rh = Math.max(1, y1 - y0);
    for (let j = y0; j <= y1; j++) {
      const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
      const rowOff = j * S;
      for (let i = x0; i <= x1; i++) {
        const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
        if (dx * dx + dy * dy <= r * r + 0.45) {
          const c = isFn ? cOrFn((i - x0) / rw, (j - y0) / rh, i, j) : cOrFn;
          if (c) {
            layerCol[rowOff + i] = c;
            layerTag[rowOff + i] = 1;
            expandBBox(i, j);
          }
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, r1, r2, cOrFn) {
    const isFn = typeof cOrFn === "function";
    const rad = Math.max(r1, r2);
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const x0 = Math.max(2, Math.floor(Math.min(x1, x2) - rad - 1));
    const x3 = Math.min(S - 3, Math.ceil(Math.max(x1, x2) + rad + 1));
    const y0 = Math.max(2, Math.floor(Math.min(y1, y2) - rad - 1));
    const y3 = Math.min(S - 3, Math.ceil(Math.max(y1, y2) + rad + 1));
    for (let y = y0; y <= y3; y++) {
      const rowOff = y * S;
      for (let x = x0; x <= x3; x++) {
        const u = l2 > 0 ? clamp(((x - x1) * bx + (y - y1) * by) / l2, 0, 1) : 0;
        const px = x1 + bx * u, py = y1 + by * u;
        const lr = r1 + (r2 - r1) * u;
        const dx = x - px, dy = y - py;
        const d = Math.hypot(dx, dy);
        if (d <= lr) {
          const c = isFn ? cOrFn(u, lr > 0 ? d / lr : 0, dx, dy, x, y) : cOrFn;
          if (c) {
            layerCol[rowOff + x] = c;
            layerTag[rowOff + x] = 1;
            expandBBox(x, y);
          }
        }
      }
    }
  }
  function tube(pts, rFn, cOrFn, segs = 6) {
    const sp = splinePts(pts, false, segs);
    const isR = typeof rFn === "function";
    const isC = typeof cOrFn === "function";
    const m = sp.length - 1;
    // Track tight bbox and best normalized radial distance so segments blend seamlessly with zero ring seams!
    let tx0 = S, ty0 = S, tx1 = -1, ty1 = -1;
    const prev = [];
    for (let i = 0; i < m; i++) {
      const u0 = i / m, u1 = (i + 1) / m;
      const r0 = isR ? rFn(u0) : rFn;
      const r1 = isR ? rFn(u1) : rFn;
      const x1 = sp[i][0], y1 = sp[i][1], x2 = sp[i + 1][0], y2 = sp[i + 1][1];
      const rad = Math.max(r0, r1);
      const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
      const px0 = Math.max(2, Math.floor(Math.min(x1, x2) - rad - 1));
      const px1 = Math.min(S - 3, Math.ceil(Math.max(x1, x2) + rad + 1));
      const py0 = Math.max(2, Math.floor(Math.min(y1, y2) - rad - 1));
      const py1 = Math.min(S - 3, Math.ceil(Math.max(y1, y2) + rad + 1));
      if (px0 < tx0) tx0 = px0; if (px1 > tx1) tx1 = px1;
      if (py0 < ty0) ty0 = py0; if (py1 > ty1) ty1 = py1;
      for (let y = py0; y <= py1; y++) {
        const ro = y * S;
        for (let x = px0; x <= px1; x++) {
          const lu = l2 > 0 ? clamp(((x - x1) * bx + (y - y1) * by) / l2, 0, 1) : 0;
          const lr = r0 + (r1 - r0) * lu;
          const dx = x - (x1 + bx * lu), dy = y - (y1 + by * lu);
          const d = Math.hypot(dx, dy);
          if (d <= lr) {
            const idx = ro + x;
            const rd = lr > 0 ? d / lr : 0;
            const key = (rd * 250 + 1) | 0;
            const old = layerTmp[idx];
            if (!old || key < old) {
              layerTmp[idx] = key;
              prev.push(idx);
              const c = isC ? cOrFn(u0 + (u1 - u0) * lu, rd, dx, dy, x, y) : cOrFn;
              if (c) {
                layerCol[idx] = c;
                layerTag[idx] = 1;
                expandBBox(x, y);
              }
            }
          }
        }
      }
    }
    for (let k = 0; k < prev.length; k++) layerTmp[prev[k]] = 0;
  }
  function lline(x1, y1, x2, y2, c) {
    let ix = Math.round(x1), iy = Math.round(y1);
    const ex = Math.round(x2), ey = Math.round(y2);
    const dx = Math.abs(ex - ix), dy = Math.abs(ey - iy);
    const sx = ix < ex ? 1 : -1, sy = iy < ey ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      lpx(ix, iy, c);
      if (ix === ex && iy === ey) break;
      const e2 = err << 1;
      if (e2 > -dy) { err -= dy; ix += sx; }
      if (e2 < dx) { err += dx; iy += sy; }
    }
  }
  function oline(x1, y1, x2, y2, c) {
    let ix = Math.round(x1), iy = Math.round(y1);
    const ex = Math.round(x2), ey = Math.round(y2);
    const dx = Math.abs(ex - ix), dy = Math.abs(ey - iy);
    const sx = ix < ex ? 1 : -1, sy = iy < ey ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      opx(ix, iy, c, 1);
      if (ix === ex && iy === ey) break;
      const e2 = err << 1;
      if (e2 > -dy) { err -= dy; ix += sx; }
      if (e2 < dx) { err += dx; iy += sy; }
    }
  }
  function llineIf(x1, y1, x2, y2, c) {
    let ix = Math.round(x1), iy = Math.round(y1);
    const ex = Math.round(x2), ey = Math.round(y2);
    const dx = Math.abs(ex - ix), dy = Math.abs(ey - iy);
    const sx = ix < ex ? 1 : -1, sy = iy < ey ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      if (ix >= 2 && iy >= 2 && ix < S - 2 && iy < S - 2 && layerTag[iy * S + ix]) layerCol[iy * S + ix] = c;
      if (ix === ex && iy === ey) break;
      const e2 = err << 1;
      if (e2 > -dy) { err -= dy; ix += sx; }
      if (e2 < dx) { err += dx; iy += sy; }
    }
  }
  // Volumetric auto-shading on current layer before commit (adds bevel/normal shading + rim light!)
  function shadeLayer(colRamp, opt) {
    if (bx1 < bx0 || by1 < by0) return;
    const lx = opt && opt.lx !== undefined ? opt.lx : -0.62;
    const ly = opt && opt.ly !== undefined ? opt.ly : -0.78;
    const bias = opt && opt.bias !== undefined ? opt.bias : 0.56;
    const str = opt && opt.str !== undefined ? opt.str : 0.44;
    const rim = opt && opt.rim !== undefined ? opt.rim : 0.0;
    const rimCol = opt && opt.rimCol ? opt.rimCol : colRamp[Math.min(colRamp.length - 1, colRamp.length - 2)];
    const dither = opt && opt.dither !== undefined ? opt.dither : 0.055;
    const spec = opt && opt.spec !== undefined ? opt.spec : 0;
    const onlyCol = opt && opt.onlyCol ? opt.onlyCol : 0;
    const x0 = Math.max(2, bx0), x1 = Math.min(S - 3, bx1);
    const y0 = Math.max(2, by0), y1 = Math.min(S - 3, by1);
    // Compute 2-step chamfer normal inside bounding box
    for (let y = y0; y <= y1; y++) {
      const r0 = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r0 + x;
        if (!layerTag[i]) continue;
        if (onlyCol && layerCol[i] !== onlyCol) continue;
        let gx = 0, gy = 0, edge = 0;
        for (let oy = -2; oy <= 2; oy++) {
          const ro = (y + oy) * S;
          for (let ox = -2; ox <= 2; ox++) {
            if (!ox && !oy) continue;
            if (!layerTag[ro + x + ox]) {
              const wt = (Math.abs(ox) + Math.abs(oy) <= 2) ? 2 : 1;
              gx += ox * wt;
              gy += oy * wt;
              if (Math.abs(ox) + Math.abs(oy) === 1) edge = 1;
            }
          }
        }
        const len = Math.hypot(gx, gy);
        let nx = 0, ny = 0;
        if (len > 0.01) { nx = gx / len; ny = gy / len; }
        let lv = bias + (nx * lx + ny * ly) * str * Math.min(1, len / 6);
        if (edge && (nx * lx + ny * ly) < -0.35) lv -= 0.14;
        if (edge && rim > 0 && (nx * -lx + ny * -ly) > 0.52) {
          layerCol[i] = rimCol;
          continue;
        }
        if (spec > 0 && nx * lx + ny * ly > spec && len > 2) lv += 0.24;
        layerCol[i] = sample(colRamp, lv, x, y, dither);
      }
    }
  }
  // Commit current layer with selective 1px outline (warmer/lighter upper-left, deeper lower-right!)
  function commit(outDark, outLight, keepMask) {
    if (bx1 < bx0 || by1 < by0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(S - 2, bx1 + 1);
    const y0 = Math.max(1, by0 - 1), y1 = Math.min(S - 2, by1 + 1);
    const ol = outLight || outDark;
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (layerTag[i]) {
          out[i] = layerCol[i];
          outM[i] = 1;
          if (x < gx0) gx0 = x;
          if (x > gx1) gx1 = x;
          if (y < gy0) gy0 = y;
          if (y > gy1) gy1 = y;
        } else if (outDark) {
          const u = layerTag[i - S], d = layerTag[i + S], l = layerTag[i - 1], ri = layerTag[i + 1];
          if (u || d || l || ri) {
            if (!keepMask || !outM[i]) {
              const lit = (d || ri) && !(u || l);
              out[i] = lit ? ol : outDark;
              outM[i] = 2;
              if (x < gx0) gx0 = x;
              if (x > gx1) gx1 = x;
              if (y < gy0) gy0 = y;
              if (y > gy1) gy1 = y;
            }
          }
        }
      }
    }
    clearLayer();
  }
  // Commit without outline (for highlights, inner patterns, glowing particles, glasses glint)
  function commitRaw() {
    if (bx1 < bx0 || by1 < by0) return;
    for (let y = by0; y <= by1; y++) {
      const r = y * S;
      for (let x = bx0; x <= bx1; x++) {
        const i = r + x;
        if (layerTag[i]) {
          out[i] = layerCol[i];
          outM[i] = 1;
          if (x < gx0) gx0 = x;
          if (x > gx1) gx1 = x;
          if (y < gy0) gy0 = y;
          if (y > gy1) gy1 = y;
        }
      }
    }
    clearLayer();
  }
  // Subtle final outer silhouette grounding (2px shadow edge on lower overhangs only)
  function polishOuter(deepCol) {
    if (gx1 < gx0 || gy1 < gy0) return;
    const x0 = Math.max(1, gx0), x1 = Math.min(S - 2, gx1);
    const y0 = Math.max(Math.floor((gy0 + gy1) * 0.56), gy0), y1 = Math.min(S - 2, gy1);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (!outM[i] && outM[i - S] === 2 && !outM[i + S] && (outM[i - S - 1] === 1 || outM[i - S] === 1 || outM[i - S + 1] === 1)) {
          out[i] = deepCol;
          outM[i] = 2;
        }
      }
    }
  }
  function sparkle(cx, cy, r, cCore, cRay) {
    const ix = Math.round(cx), iy = Math.round(cy);
    opx(ix, iy, cCore, 1);
    for (let d = 1; d <= r; d++) {
      const c = d <= 1 ? cCore : cRay;
      opx(ix - d, iy, c, 1); opx(ix + d, iy, c, 1);
      opx(ix, iy - d, c, 1); opx(ix, iy + d, c, 1);
    }
    if (r >= 3) {
      opx(ix - 1, iy - 1, cRay, 1); opx(ix + 1, iy - 1, cRay, 1);
      opx(ix - 1, iy + 1, cRay, 1); opx(ix + 1, iy + 1, cRay, 1);
    }
  }
  function commitTo(buf, w) {
    if (bx1 < bx0 || by1 < by0) return;
    for (let y = by0; y <= by1; y++) {
      const sr = y * S, dr = y * w;
      for (let x = bx0; x <= bx1; x++) {
        if (layerTag[sr + x]) buf[dr + x] = layerCol[sr + x];
      }
    }
    clearLayer();
  }
  function flush() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }


  const OUT_D = hex("#182438"), OUT_L = hex("#45618a");
  const WHITE_B = ramp(["#6e87ab", "#9cb4d4", "#cce0f5", "#eef5fc", "#ffffff"], 8);
  const CYAN = ramp(["#11558c", "#2ca8f0", "#78d9ff", "#d4f7ff"], 6);
  const DARK = ramp(["#141924", "#222836", "#444e66"], 5);
  const GOLD = ramp(["#b07d12", "#ffdf5c", "#fff8b8"], 4);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    begin();
    const bounce = Math.round(Math.abs(Math.sin(ph * 2)) * 5.0);
    const happy = (t % 24) < 13;
    const glow = 0.5 + 0.5 * Math.sin(ph * 4);
    const cx = 84, cy = 90 - bounce;

    // 1. Small round legs & feet (grounded y=148)
    clearLayer();
    rbox(cx - 17, cy + 28, 13, 24, 5, (u, v, x, y) => sample(WHITE_B, 0.78 - u * 0.28, x, y, 0.03));
    rbox(cx + 5, cy + 28, 13, 24, 5, (u, v, x, y) => sample(WHITE_B, 0.64 - u * 0.28, x, y, 0.03));
    rbox(cx - 19, cy + 46, 17, 10, 4, CYAN[1]);
    rbox(cx + 4, cy + 46, 17, 10, 4, CYAN[0]);
    commit(OUT_D, OUT_L);

    // 2. Round white & sky-blue assistant torso + glowing chest orb!
    clearLayer();
    spoly([[cx - 21, cy - 2], [cx + 21, cy - 2], [cx + 23, cy + 24], [cx + 15, cy + 34], [cx - 15, cy + 34], [cx - 23, cy + 24]], (u, v, x, y) => {
      if (v > 0.72) return sample(CYAN, 0.66 - u * 0.3, x, y, 0.03);
      return sample(WHITE_B, 0.84 - u * 0.28 - v * 0.16, x, y, 0.035);
    }, 4);
    ell(cx + 2, cy + 12, 7.5, 7.5, (nx, ny, d2, x, y) => sample(CYAN, 0.88 - Math.sqrt(d2) * 0.48 + glow * 0.15, x, y, 0.02));
    lpxR(cx, cy + 10, WHITE);
    commit(OUT_D, OUT_L);

    // 3. Cute rounded articulated arms!
    clearLayer();
    cap(cx + 22, cy + 3, cx + 34, cy + 18, 6.2, 5.8, (u, rd, dx, dy, x, y) => sample(WHITE_B, 0.64 - rd * 0.3, x, y, 0.03));
    ell(cx + 35, cy + 20, 6.2, 6.0, CYAN[1]);
    commit(OUT_D, OUT_L);
    clearLayer();
    cap(cx - 22, cy + 3, cx - 34, cy + 18, 6.4, 6.0, (u, rd, dx, dy, x, y) => sample(WHITE_B, 0.82 - rd * 0.3, x, y, 0.03));
    ell(cx - 35, cy + 20, 6.4, 6.2, CYAN[2]);
    commit(OUT_D, OUT_L);

    // 4. Small top antenna with glowing orb!
    clearLayer();
    cap(cx - 1, cy - 48, cx - 1, cy - 64, 2.5, 2.0, DARK[2]);
    ell(cx - 1, cy - 66, 5.2, 5.2, (nx, ny, d2, x, y) => sample(GOLD, (glow > 0.5 ? 0.92 : 0.45) - Math.sqrt(d2) * 0.3, x, y, 0.02));
    commit(OUT_D, OUT_L);
    if (glow > 0.55) sparkle(cx - 1, cy - 66, 6, WHITE, GOLD[1]);

    // 5. Big cute round white helmet head + blue ear pods + black smiling screen!
    clearLayer();
    ell(cx - 28, cy - 26, 7.0, 9.5, CYAN[2]);
    ell(cx + 28, cy - 26, 6.5, 9.0, CYAN[1]);
    ell(cx, cy - 27, 29.0, 24.5, (nx, ny, d2, x, y) => {
      const nz = Math.sqrt(Math.max(0, 1 - d2));
      return sample(WHITE_B, 0.25 + (nx * -0.4 + ny * -0.5 + nz * 0.72) * 0.72, x, y, 0.035);
    });
    // Rounded dark screen face slightly angled right!
    rbox(cx - 14, cy - 40, 34, 24, 10, (u, v, x, y) => sample(DARK, 0.25 + (u < 0.3 && v < 0.35 ? 0.28 : (1 - v) * 0.16), x, y, 0.02));
    commit(OUT_D, OUT_L);
    // Animated cyan smiling eyes on black screen!
    const ey = cy - 29;
    if (happy) {
      for (const sx of [cx - 5, cx + 10]) {
        oline(sx - 3, ey + 2, sx, ey - 2, CYAN[3]);
        oline(sx, ey - 2, sx + 3, ey + 2, CYAN[3]);
        opx(sx, ey - 1, WHITE, 1);
      }
    } else {
      rbox(cx - 8, ey - 3, 6, 8, 2, CYAN[3]);
      rbox(cx + 7, ey - 3, 6, 8, 2, CYAN[3]);
    }
    opx(cx + 2, ey + 7, CYAN[2], 1); opx(cx + 3, ey + 8, CYAN[3], 1); opx(cx + 4, ey + 7, CYAN[2], 1);

    polishOuter(OUT_D);
    return flush();
  };
})();
return robotassistant_hi;
},
function(){
const cyberhacker_hi = (() => {
  // サイバーハッカー　12fps・48コマ
  const S = 168;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const outL = new Uint8Array(S * S);
  const outM = new Uint8Array(S * S); // 0=empty, 1=fill, 2=outline
  const layerCol = new Uint32Array(S * S);
  const layerTag = new Uint8Array(S * S); // 0=empty, 1=fill
  const layerTmp = new Uint8Array(S * S);
  const bayer = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  let gx0 = S, gy0 = S, gx1 = -1, gy1 = -1;

  function hex(h) {
    const n = parseInt(h.charAt(0) === "#" ? h.slice(1) : h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const WHITE = hex("#fffdf6");
  function rgb(r, g, b) {
    const cr = r < 0 ? 0 : r > 255 ? 255 : r | 0;
    const cg = g < 0 ? 0 : g > 255 ? 255 : g | 0;
    const cb = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (cb << 16) | (cg << 8) | cr) >>> 0;
  }
  function mix(a, b, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return rgb(ar + (br - ar) * k + 0.5, ag + (bg - ag) * k + 0.5, ab + (bb - ab) * k + 0.5);
  }
  function ramp(hexStops, steps = 8) {
    const cs = hexStops.map(hex);
    if (cs.length === steps) return Uint32Array.from(cs);
    const res = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (cs.length - 1);
      const idx = Math.floor(f);
      res[i] = mix(cs[idx], cs[Math.min(cs.length - 1, idx + 1)], f - idx);
    }
    return res;
  }
  function sample(r, v, x, y, dAmt = 0.06) {
    const d = (bayer[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dAmt;
    let t = v + d;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    return r[Math.min(r.length - 1, Math.floor(t * r.length))];
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function begin() {
    out.fill(0);
    outL.fill(0);
    outM.fill(0);
    gx0 = S; gy0 = S; gx1 = -1; gy1 = -1;
  }
  function clearLayer() {
    if (bx1 >= bx0 && by1 >= by0) {
      for (let y = by0; y <= by1; y++) {
        const off = y * S;
        layerCol.fill(0, off + bx0, off + bx1 + 1);
        layerTag.fill(0, off + bx0, off + bx1 + 1);
      }
    }
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
  }
  function expandBBox(x, y) {
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lpx(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 2 || iy < 2 || ix >= S - 2 || iy >= S - 2 || !c) return;
    const i = iy * S + ix;
    layerCol[i] = c;
    layerTag[i] = 1;
    expandBBox(ix, iy);
  }
  function lpxR(x, y, c) {
    lpx(Math.round(x), Math.round(y), c);
  }
  function opx(x, y, c, mark = 1) {
    const ix = x | 0, iy = y | 0;
    if (ix < 1 || iy < 1 || ix >= S - 1 || iy >= S - 1 || !c) return;
    const i = iy * S + ix;
    out[i] = c;
    outM[i] = mark;
    if (ix < gx0) gx0 = ix;
    if (ix > gx1) gx1 = ix;
    if (iy < gy0) gy0 = iy;
    if (iy > gy1) gy1 = iy;
  }
  function splinePts(pts, closed = true, segs = 7) {
    const n = pts.length;
    if (n < 3) return pts.slice();
    const res = [];
    const cnt = closed ? n : n - 1;
    for (let i = 0; i < cnt; i++) {
      const p0 = pts[closed ? (i - 1 + n) % n : Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
      const p3 = pts[closed ? (i + 2) % n : Math.min(n - 1, i + 2)];
      for (let s = 0; s < segs; s++) {
        const t = s / segs, t2 = t * t, t3 = t2 * t;
        const x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
        const y = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
        res.push([x, y]);
      }
    }
    if (!closed) res.push(pts[n - 1]);
    return res;
  }
  function poly(pts, cOrFn) {
    const n = pts.length;
    if (n < 3) return;
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let i = 0; i < n; i++) {
      const px = pts[i][0], py = pts[i][1];
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
    const yStart = Math.max(2, Math.ceil(minY - 0.5));
    const yEnd = Math.min(S - 3, Math.floor(maxY + 0.5));
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    const isFn = typeof cOrFn === "function";
    const xs = [];
    for (let y = yStart; y <= yEnd; y++) {
      const sy = y + 0.001;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const y1 = pts[j][1], y2 = pts[i][1];
        if ((y1 <= sy && y2 > sy) || (y2 <= sy && y1 > sy)) {
          xs.push(pts[j][0] + (sy - y1) * (pts[i][0] - pts[j][0]) / (y2 - y1));
        }
      }
      if (xs.length < 2) continue;
      xs.sort((a, b) => a - b);
      const v = (y - minY) / h;
      const rowOff = y * S;
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xStart = Math.max(2, Math.ceil(xs[k] - 0.5));
        const xEnd = Math.min(S - 3, Math.floor(xs[k + 1] + 0.5));
        if (xEnd < xStart) continue;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
        if (xStart < bx0) bx0 = xStart;
        if (xEnd > bx1) bx1 = xEnd;
        for (let x = xStart; x <= xEnd; x++) {
          const c = isFn ? cOrFn((x - minX) / w, v, x, y) : cOrFn;
          if (c) {
            layerCol[rowOff + x] = c;
            layerTag[rowOff + x] = 1;
          }
        }
      }
    }
  }
  function spoly(pts, cOrFn, segs = 7) {
    poly(splinePts(pts, true, segs), cOrFn);
  }
  function ell(cx, cy, rx, ry, cOrFn, rot = 0) {
    const isFn = typeof cOrFn === "function";
    const cs = Math.cos(rot), sn = Math.sin(rot);
    const pad = Math.max(rx, ry) + 1;
    const x0 = Math.max(2, Math.floor(cx - pad)), x1 = Math.min(S - 3, Math.ceil(cx + pad));
    const y0 = Math.max(2, Math.floor(cy - pad)), y1 = Math.min(S - 3, Math.ceil(cy + pad));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      const rowOff = y * S;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const lx = rot ? (dx * cs + dy * sn) : dx;
        const ly = rot ? (-dx * sn + dy * cs) : dy;
        const nx = lx / rx, ny = ly / ry;
        const d2 = nx * nx + ny * ny;
        if (d2 <= 1.0) {
          const c = isFn ? cOrFn(nx, ny, d2, x, y) : cOrFn;
          if (c) {
            layerCol[rowOff + x] = c;
            layerTag[rowOff + x] = 1;
            expandBBox(x, y);
          }
        }
      }
    }
  }
  function rbox(x, y, w, h, rad, cOrFn) {
    const isFn = typeof cOrFn === "function";
    const x0 = Math.max(2, Math.round(x)), y0 = Math.max(2, Math.round(y));
    const x1 = Math.min(S - 3, Math.round(x + w) - 1), y1 = Math.min(S - 3, Math.round(y + h) - 1);
    const r = Math.min(rad, Math.max(0, (x1 - x0) / 2), Math.max(0, (y1 - y0) / 2));
    const rw = Math.max(1, x1 - x0), rh = Math.max(1, y1 - y0);
    for (let j = y0; j <= y1; j++) {
      const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
      const rowOff = j * S;
      for (let i = x0; i <= x1; i++) {
        const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
        if (dx * dx + dy * dy <= r * r + 0.45) {
          const c = isFn ? cOrFn((i - x0) / rw, (j - y0) / rh, i, j) : cOrFn;
          if (c) {
            layerCol[rowOff + i] = c;
            layerTag[rowOff + i] = 1;
            expandBBox(i, j);
          }
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, r1, r2, cOrFn) {
    const isFn = typeof cOrFn === "function";
    const rad = Math.max(r1, r2);
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const x0 = Math.max(2, Math.floor(Math.min(x1, x2) - rad - 1));
    const x3 = Math.min(S - 3, Math.ceil(Math.max(x1, x2) + rad + 1));
    const y0 = Math.max(2, Math.floor(Math.min(y1, y2) - rad - 1));
    const y3 = Math.min(S - 3, Math.ceil(Math.max(y1, y2) + rad + 1));
    for (let y = y0; y <= y3; y++) {
      const rowOff = y * S;
      for (let x = x0; x <= x3; x++) {
        const u = l2 > 0 ? clamp(((x - x1) * bx + (y - y1) * by) / l2, 0, 1) : 0;
        const px = x1 + bx * u, py = y1 + by * u;
        const lr = r1 + (r2 - r1) * u;
        const dx = x - px, dy = y - py;
        const d = Math.hypot(dx, dy);
        if (d <= lr) {
          const c = isFn ? cOrFn(u, lr > 0 ? d / lr : 0, dx, dy, x, y) : cOrFn;
          if (c) {
            layerCol[rowOff + x] = c;
            layerTag[rowOff + x] = 1;
            expandBBox(x, y);
          }
        }
      }
    }
  }
  function tube(pts, rFn, cOrFn, segs = 6) {
    const sp = splinePts(pts, false, segs);
    const isR = typeof rFn === "function";
    const isC = typeof cOrFn === "function";
    const m = sp.length - 1;
    // Track tight bbox and best normalized radial distance so segments blend seamlessly with zero ring seams!
    let tx0 = S, ty0 = S, tx1 = -1, ty1 = -1;
    const prev = [];
    for (let i = 0; i < m; i++) {
      const u0 = i / m, u1 = (i + 1) / m;
      const r0 = isR ? rFn(u0) : rFn;
      const r1 = isR ? rFn(u1) : rFn;
      const x1 = sp[i][0], y1 = sp[i][1], x2 = sp[i + 1][0], y2 = sp[i + 1][1];
      const rad = Math.max(r0, r1);
      const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
      const px0 = Math.max(2, Math.floor(Math.min(x1, x2) - rad - 1));
      const px1 = Math.min(S - 3, Math.ceil(Math.max(x1, x2) + rad + 1));
      const py0 = Math.max(2, Math.floor(Math.min(y1, y2) - rad - 1));
      const py1 = Math.min(S - 3, Math.ceil(Math.max(y1, y2) + rad + 1));
      if (px0 < tx0) tx0 = px0; if (px1 > tx1) tx1 = px1;
      if (py0 < ty0) ty0 = py0; if (py1 > ty1) ty1 = py1;
      for (let y = py0; y <= py1; y++) {
        const ro = y * S;
        for (let x = px0; x <= px1; x++) {
          const lu = l2 > 0 ? clamp(((x - x1) * bx + (y - y1) * by) / l2, 0, 1) : 0;
          const lr = r0 + (r1 - r0) * lu;
          const dx = x - (x1 + bx * lu), dy = y - (y1 + by * lu);
          const d = Math.hypot(dx, dy);
          if (d <= lr) {
            const idx = ro + x;
            const rd = lr > 0 ? d / lr : 0;
            const key = (rd * 250 + 1) | 0;
            const old = layerTmp[idx];
            if (!old || key < old) {
              layerTmp[idx] = key;
              prev.push(idx);
              const c = isC ? cOrFn(u0 + (u1 - u0) * lu, rd, dx, dy, x, y) : cOrFn;
              if (c) {
                layerCol[idx] = c;
                layerTag[idx] = 1;
                expandBBox(x, y);
              }
            }
          }
        }
      }
    }
    for (let k = 0; k < prev.length; k++) layerTmp[prev[k]] = 0;
  }
  function lline(x1, y1, x2, y2, c) {
    let ix = Math.round(x1), iy = Math.round(y1);
    const ex = Math.round(x2), ey = Math.round(y2);
    const dx = Math.abs(ex - ix), dy = Math.abs(ey - iy);
    const sx = ix < ex ? 1 : -1, sy = iy < ey ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      lpx(ix, iy, c);
      if (ix === ex && iy === ey) break;
      const e2 = err << 1;
      if (e2 > -dy) { err -= dy; ix += sx; }
      if (e2 < dx) { err += dx; iy += sy; }
    }
  }
  function oline(x1, y1, x2, y2, c) {
    let ix = Math.round(x1), iy = Math.round(y1);
    const ex = Math.round(x2), ey = Math.round(y2);
    const dx = Math.abs(ex - ix), dy = Math.abs(ey - iy);
    const sx = ix < ex ? 1 : -1, sy = iy < ey ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      opx(ix, iy, c, 1);
      if (ix === ex && iy === ey) break;
      const e2 = err << 1;
      if (e2 > -dy) { err -= dy; ix += sx; }
      if (e2 < dx) { err += dx; iy += sy; }
    }
  }
  function llineIf(x1, y1, x2, y2, c) {
    let ix = Math.round(x1), iy = Math.round(y1);
    const ex = Math.round(x2), ey = Math.round(y2);
    const dx = Math.abs(ex - ix), dy = Math.abs(ey - iy);
    const sx = ix < ex ? 1 : -1, sy = iy < ey ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      if (ix >= 2 && iy >= 2 && ix < S - 2 && iy < S - 2 && layerTag[iy * S + ix]) layerCol[iy * S + ix] = c;
      if (ix === ex && iy === ey) break;
      const e2 = err << 1;
      if (e2 > -dy) { err -= dy; ix += sx; }
      if (e2 < dx) { err += dx; iy += sy; }
    }
  }
  // Volumetric auto-shading on current layer before commit (adds bevel/normal shading + rim light!)
  function shadeLayer(colRamp, opt) {
    if (bx1 < bx0 || by1 < by0) return;
    const lx = opt && opt.lx !== undefined ? opt.lx : -0.62;
    const ly = opt && opt.ly !== undefined ? opt.ly : -0.78;
    const bias = opt && opt.bias !== undefined ? opt.bias : 0.56;
    const str = opt && opt.str !== undefined ? opt.str : 0.44;
    const rim = opt && opt.rim !== undefined ? opt.rim : 0.0;
    const rimCol = opt && opt.rimCol ? opt.rimCol : colRamp[Math.min(colRamp.length - 1, colRamp.length - 2)];
    const dither = opt && opt.dither !== undefined ? opt.dither : 0.055;
    const spec = opt && opt.spec !== undefined ? opt.spec : 0;
    const onlyCol = opt && opt.onlyCol ? opt.onlyCol : 0;
    const x0 = Math.max(2, bx0), x1 = Math.min(S - 3, bx1);
    const y0 = Math.max(2, by0), y1 = Math.min(S - 3, by1);
    // Compute 2-step chamfer normal inside bounding box
    for (let y = y0; y <= y1; y++) {
      const r0 = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r0 + x;
        if (!layerTag[i]) continue;
        if (onlyCol && layerCol[i] !== onlyCol) continue;
        let gx = 0, gy = 0, edge = 0;
        for (let oy = -2; oy <= 2; oy++) {
          const ro = (y + oy) * S;
          for (let ox = -2; ox <= 2; ox++) {
            if (!ox && !oy) continue;
            if (!layerTag[ro + x + ox]) {
              const wt = (Math.abs(ox) + Math.abs(oy) <= 2) ? 2 : 1;
              gx += ox * wt;
              gy += oy * wt;
              if (Math.abs(ox) + Math.abs(oy) === 1) edge = 1;
            }
          }
        }
        const len = Math.hypot(gx, gy);
        let nx = 0, ny = 0;
        if (len > 0.01) { nx = gx / len; ny = gy / len; }
        let lv = bias + (nx * lx + ny * ly) * str * Math.min(1, len / 6);
        if (edge && (nx * lx + ny * ly) < -0.35) lv -= 0.14;
        if (edge && rim > 0 && (nx * -lx + ny * -ly) > 0.52) {
          layerCol[i] = rimCol;
          continue;
        }
        if (spec > 0 && nx * lx + ny * ly > spec && len > 2) lv += 0.24;
        layerCol[i] = sample(colRamp, lv, x, y, dither);
      }
    }
  }
  // Commit current layer with selective 1px outline (warmer/lighter upper-left, deeper lower-right!)
  function commit(outDark, outLight, keepMask) {
    if (bx1 < bx0 || by1 < by0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(S - 2, bx1 + 1);
    const y0 = Math.max(1, by0 - 1), y1 = Math.min(S - 2, by1 + 1);
    const ol = outLight || outDark;
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (layerTag[i]) {
          out[i] = layerCol[i];
          outM[i] = 1;
          if (x < gx0) gx0 = x;
          if (x > gx1) gx1 = x;
          if (y < gy0) gy0 = y;
          if (y > gy1) gy1 = y;
        } else if (outDark) {
          const u = layerTag[i - S], d = layerTag[i + S], l = layerTag[i - 1], ri = layerTag[i + 1];
          if (u || d || l || ri) {
            if (!keepMask || !outM[i]) {
              const lit = (d || ri) && !(u || l);
              out[i] = lit ? ol : outDark;
              outM[i] = 2;
              if (x < gx0) gx0 = x;
              if (x > gx1) gx1 = x;
              if (y < gy0) gy0 = y;
              if (y > gy1) gy1 = y;
            }
          }
        }
      }
    }
    clearLayer();
  }
  // Commit without outline (for highlights, inner patterns, glowing particles, glasses glint)
  function commitRaw() {
    if (bx1 < bx0 || by1 < by0) return;
    for (let y = by0; y <= by1; y++) {
      const r = y * S;
      for (let x = bx0; x <= bx1; x++) {
        const i = r + x;
        if (layerTag[i]) {
          out[i] = layerCol[i];
          outM[i] = 1;
          if (x < gx0) gx0 = x;
          if (x > gx1) gx1 = x;
          if (y < gy0) gy0 = y;
          if (y > gy1) gy1 = y;
        }
      }
    }
    clearLayer();
  }
  // Subtle final outer silhouette grounding (2px shadow edge on lower overhangs only)
  function polishOuter(deepCol) {
    if (gx1 < gx0 || gy1 < gy0) return;
    const x0 = Math.max(1, gx0), x1 = Math.min(S - 2, gx1);
    const y0 = Math.max(Math.floor((gy0 + gy1) * 0.56), gy0), y1 = Math.min(S - 2, gy1);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (!outM[i] && outM[i - S] === 2 && !outM[i + S] && (outM[i - S - 1] === 1 || outM[i - S] === 1 || outM[i - S + 1] === 1)) {
          out[i] = deepCol;
          outM[i] = 2;
        }
      }
    }
  }
  function sparkle(cx, cy, r, cCore, cRay) {
    const ix = Math.round(cx), iy = Math.round(cy);
    opx(ix, iy, cCore, 1);
    for (let d = 1; d <= r; d++) {
      const c = d <= 1 ? cCore : cRay;
      opx(ix - d, iy, c, 1); opx(ix + d, iy, c, 1);
      opx(ix, iy - d, c, 1); opx(ix, iy + d, c, 1);
    }
    if (r >= 3) {
      opx(ix - 1, iy - 1, cRay, 1); opx(ix + 1, iy - 1, cRay, 1);
      opx(ix - 1, iy + 1, cRay, 1); opx(ix + 1, iy + 1, cRay, 1);
    }
  }
  function commitTo(buf, w) {
    if (bx1 < bx0 || by1 < by0) return;
    for (let y = by0; y <= by1; y++) {
      const sr = y * S, dr = y * w;
      for (let x = bx0; x <= bx1; x++) {
        if (layerTag[sr + x]) buf[dr + x] = layerCol[sr + x];
      }
    }
    clearLayer();
  }
  function flush() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }


  const OUT_D = hex("#0d0a1a"), OUT_L = hex("#323c6e");
  const NAVY = ramp(["#0f1429", "#1a203d", "#2c3666", "#46569e", "#697dc9"], 8);
  const PANTS = ramp(["#12121a", "#222230", "#3d3d54"], 5);
  const NEON = ramp(["#085894", "#00a2ff", "#54f0ff", "#d9fcff", "#ffffff"], 8);
  const SKIN = ramp(["#bf8e73", "#e0b396", "#f2ccb0"], 4);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    begin();
    const nod = Math.round(Math.sin(ph) * 2.5);
    const scan = Math.sin(ph * 2);
    const cx = 84, cy = 84;
    const hx = cx + 2, hy = cy - 35 + nod;

    // 1. Black slim pants & futuristic neon-accent sneakers (grounded y=148)
    clearLayer();
    spoly([[cx + 5, cy + 16], [cx + 18, cy + 16], [cx + 20, 138], [cx + 8, 138]], (u, v, x, y) => sample(PANTS, 0.56 - u * 0.25, x, y, 0.03), 3);
    rbox(cx + 5, 136, 23, 12, 3, (u, v) => v > 0.72 ? NEON[2] : PANTS[1]);
    commit(OUT_D, OUT_L);
    clearLayer();
    spoly([[cx - 17, cy + 16], [cx - 4, cy + 16], [cx - 5, 139], [cx - 18, 139]], (u, v, x, y) => sample(PANTS, 0.72 - u * 0.28, x, y, 0.03), 3);
    rbox(cx - 20, 137, 24, 12, 3, (u, v) => v > 0.72 ? NEON[3] : PANTS[2]);
    commit(OUT_D, OUT_L);

    // 2. Dark navy hoodie torso with glowing seam accents & kangaroo pocket!
    clearLayer();
    spoly([[cx - 18, cy - 16], [cx + 19, cy - 16], [cx + 20, cy + 20], [cx - 19, cy + 20]], (u, v, x, y) => {
      if (v > 0.88) return NEON[2];
      return sample(NAVY, 0.68 - u * 0.30 - v * 0.14, x, y, 0.04);
    }, 3);
    // Kangaroo pocket & hoodie strings
    rbox(cx - 13, cy + 3, 27, 13, 3, NAVY[1]);
    llineIf(cx - 4, cy - 15, cx - 4, cy - 2, NEON[3]);
    llineIf(cx + 6, cy - 15, cx + 6, cy - 2, NEON[3]);
    commit(OUT_D, OUT_L);

    // 3. Arms tucked coolly into hoodie pockets!
    clearLayer();
    tube([[cx + 16, cy - 11], [cx + 24, cy + 5], [cx + 14, cy + 12]], u => 5.6 - u * 0.8, (u, rd, dx, dy, x, y) => sample(NAVY, 0.56 - rd * 0.28, x, y, 0.04), 4);
    tube([[cx - 16, cy - 11], [cx - 24, cy + 5], [cx - 12, cy + 12]], u => 5.8 - u * 0.8, (u, rd, dx, dy, x, y) => sample(NAVY, 0.74 - rd * 0.28, x, y, 0.04), 4);
    commit(OUT_D, OUT_L);

    // 4. Deep dark navy hoodie hood enclosing face & NEON glowing scanning visor!
    clearLayer();
    spoly([[hx - 20, hy - 8], [hx - 14, hy - 22], [hx + 6, hy - 22], [hx + 16, hy - 10], [hx + 16, hy + 14], [hx - 15, hy + 15], [hx - 21, hy + 4]], (u, v, x, y) => sample(NAVY, 0.70 - u * 0.30 - v * 0.18, x, y, 0.045), 4);
    // Dark recessed cavity + chin skin peeking
    spoly([[hx - 7, hy - 10], [hx + 13, hy - 10], [hx + 13, hy + 11], [hx - 6, hy + 11]], OUT_D, 3);
    spoly([[hx - 4, hy + 2], [hx + 11, hy + 2], [hx + 10, hy + 11], [hx - 2, hy + 11]], (u, v, x, y) => sample(SKIN, 0.72 - u * 0.3, x, y, 0.03), 3);
    commit(OUT_D, OUT_L);
    // Glowing neon-blue cyber visor with animated scanning streak!
    clearLayer();
    rbox(hx - 6, hy - 6, 19, 8, 2, (u, v, x, y) => sample(NEON, 0.35 + (1 - Math.abs(v - 0.5)) * 0.4, x, y, 0.02));
    const sx = hx + 3 + Math.round(scan * 6.5);
    rbox(sx - 2, hy - 6, 4, 8, 1, NEON[7]);
    commitRaw();
    opx(hx + 2, hy + 7, OUT_D, 1); opx(hx + 3, hy + 7, OUT_D, 1); opx(hx + 4, hy + 6, OUT_D, 1);

    polishOuter(OUT_D);
    return flush();
  };
})();
return cyberhacker_hi;
},
function(){
const programmer_hi = (() => {
  // プログラマー　12fps・48コマ
  const S = 168;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const outL = new Uint8Array(S * S);
  const outM = new Uint8Array(S * S); // 0=empty, 1=fill, 2=outline
  const layerCol = new Uint32Array(S * S);
  const layerTag = new Uint8Array(S * S); // 0=empty, 1=fill
  const layerTmp = new Uint8Array(S * S);
  const bayer = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  let gx0 = S, gy0 = S, gx1 = -1, gy1 = -1;

  function hex(h) {
    const n = parseInt(h.charAt(0) === "#" ? h.slice(1) : h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const WHITE = hex("#fffdf6");
  function rgb(r, g, b) {
    const cr = r < 0 ? 0 : r > 255 ? 255 : r | 0;
    const cg = g < 0 ? 0 : g > 255 ? 255 : g | 0;
    const cb = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (cb << 16) | (cg << 8) | cr) >>> 0;
  }
  function mix(a, b, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return rgb(ar + (br - ar) * k + 0.5, ag + (bg - ag) * k + 0.5, ab + (bb - ab) * k + 0.5);
  }
  function ramp(hexStops, steps = 8) {
    const cs = hexStops.map(hex);
    if (cs.length === steps) return Uint32Array.from(cs);
    const res = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (cs.length - 1);
      const idx = Math.floor(f);
      res[i] = mix(cs[idx], cs[Math.min(cs.length - 1, idx + 1)], f - idx);
    }
    return res;
  }
  function sample(r, v, x, y, dAmt = 0.06) {
    const d = (bayer[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dAmt;
    let t = v + d;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    return r[Math.min(r.length - 1, Math.floor(t * r.length))];
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function begin() {
    out.fill(0);
    outL.fill(0);
    outM.fill(0);
    gx0 = S; gy0 = S; gx1 = -1; gy1 = -1;
  }
  function clearLayer() {
    if (bx1 >= bx0 && by1 >= by0) {
      for (let y = by0; y <= by1; y++) {
        const off = y * S;
        layerCol.fill(0, off + bx0, off + bx1 + 1);
        layerTag.fill(0, off + bx0, off + bx1 + 1);
      }
    }
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
  }
  function expandBBox(x, y) {
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lpx(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 2 || iy < 2 || ix >= S - 2 || iy >= S - 2 || !c) return;
    const i = iy * S + ix;
    layerCol[i] = c;
    layerTag[i] = 1;
    expandBBox(ix, iy);
  }
  function lpxR(x, y, c) {
    lpx(Math.round(x), Math.round(y), c);
  }
  function opx(x, y, c, mark = 1) {
    const ix = x | 0, iy = y | 0;
    if (ix < 1 || iy < 1 || ix >= S - 1 || iy >= S - 1 || !c) return;
    const i = iy * S + ix;
    out[i] = c;
    outM[i] = mark;
    if (ix < gx0) gx0 = ix;
    if (ix > gx1) gx1 = ix;
    if (iy < gy0) gy0 = iy;
    if (iy > gy1) gy1 = iy;
  }
  function splinePts(pts, closed = true, segs = 7) {
    const n = pts.length;
    if (n < 3) return pts.slice();
    const res = [];
    const cnt = closed ? n : n - 1;
    for (let i = 0; i < cnt; i++) {
      const p0 = pts[closed ? (i - 1 + n) % n : Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
      const p3 = pts[closed ? (i + 2) % n : Math.min(n - 1, i + 2)];
      for (let s = 0; s < segs; s++) {
        const t = s / segs, t2 = t * t, t3 = t2 * t;
        const x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
        const y = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
        res.push([x, y]);
      }
    }
    if (!closed) res.push(pts[n - 1]);
    return res;
  }
  function poly(pts, cOrFn) {
    const n = pts.length;
    if (n < 3) return;
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let i = 0; i < n; i++) {
      const px = pts[i][0], py = pts[i][1];
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
    const yStart = Math.max(2, Math.ceil(minY - 0.5));
    const yEnd = Math.min(S - 3, Math.floor(maxY + 0.5));
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    const isFn = typeof cOrFn === "function";
    const xs = [];
    for (let y = yStart; y <= yEnd; y++) {
      const sy = y + 0.001;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const y1 = pts[j][1], y2 = pts[i][1];
        if ((y1 <= sy && y2 > sy) || (y2 <= sy && y1 > sy)) {
          xs.push(pts[j][0] + (sy - y1) * (pts[i][0] - pts[j][0]) / (y2 - y1));
        }
      }
      if (xs.length < 2) continue;
      xs.sort((a, b) => a - b);
      const v = (y - minY) / h;
      const rowOff = y * S;
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xStart = Math.max(2, Math.ceil(xs[k] - 0.5));
        const xEnd = Math.min(S - 3, Math.floor(xs[k + 1] + 0.5));
        if (xEnd < xStart) continue;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
        if (xStart < bx0) bx0 = xStart;
        if (xEnd > bx1) bx1 = xEnd;
        for (let x = xStart; x <= xEnd; x++) {
          const c = isFn ? cOrFn((x - minX) / w, v, x, y) : cOrFn;
          if (c) {
            layerCol[rowOff + x] = c;
            layerTag[rowOff + x] = 1;
          }
        }
      }
    }
  }
  function spoly(pts, cOrFn, segs = 7) {
    poly(splinePts(pts, true, segs), cOrFn);
  }
  function ell(cx, cy, rx, ry, cOrFn, rot = 0) {
    const isFn = typeof cOrFn === "function";
    const cs = Math.cos(rot), sn = Math.sin(rot);
    const pad = Math.max(rx, ry) + 1;
    const x0 = Math.max(2, Math.floor(cx - pad)), x1 = Math.min(S - 3, Math.ceil(cx + pad));
    const y0 = Math.max(2, Math.floor(cy - pad)), y1 = Math.min(S - 3, Math.ceil(cy + pad));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      const rowOff = y * S;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const lx = rot ? (dx * cs + dy * sn) : dx;
        const ly = rot ? (-dx * sn + dy * cs) : dy;
        const nx = lx / rx, ny = ly / ry;
        const d2 = nx * nx + ny * ny;
        if (d2 <= 1.0) {
          const c = isFn ? cOrFn(nx, ny, d2, x, y) : cOrFn;
          if (c) {
            layerCol[rowOff + x] = c;
            layerTag[rowOff + x] = 1;
            expandBBox(x, y);
          }
        }
      }
    }
  }
  function rbox(x, y, w, h, rad, cOrFn) {
    const isFn = typeof cOrFn === "function";
    const x0 = Math.max(2, Math.round(x)), y0 = Math.max(2, Math.round(y));
    const x1 = Math.min(S - 3, Math.round(x + w) - 1), y1 = Math.min(S - 3, Math.round(y + h) - 1);
    const r = Math.min(rad, Math.max(0, (x1 - x0) / 2), Math.max(0, (y1 - y0) / 2));
    const rw = Math.max(1, x1 - x0), rh = Math.max(1, y1 - y0);
    for (let j = y0; j <= y1; j++) {
      const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
      const rowOff = j * S;
      for (let i = x0; i <= x1; i++) {
        const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
        if (dx * dx + dy * dy <= r * r + 0.45) {
          const c = isFn ? cOrFn((i - x0) / rw, (j - y0) / rh, i, j) : cOrFn;
          if (c) {
            layerCol[rowOff + i] = c;
            layerTag[rowOff + i] = 1;
            expandBBox(i, j);
          }
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, r1, r2, cOrFn) {
    const isFn = typeof cOrFn === "function";
    const rad = Math.max(r1, r2);
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const x0 = Math.max(2, Math.floor(Math.min(x1, x2) - rad - 1));
    const x3 = Math.min(S - 3, Math.ceil(Math.max(x1, x2) + rad + 1));
    const y0 = Math.max(2, Math.floor(Math.min(y1, y2) - rad - 1));
    const y3 = Math.min(S - 3, Math.ceil(Math.max(y1, y2) + rad + 1));
    for (let y = y0; y <= y3; y++) {
      const rowOff = y * S;
      for (let x = x0; x <= x3; x++) {
        const u = l2 > 0 ? clamp(((x - x1) * bx + (y - y1) * by) / l2, 0, 1) : 0;
        const px = x1 + bx * u, py = y1 + by * u;
        const lr = r1 + (r2 - r1) * u;
        const dx = x - px, dy = y - py;
        const d = Math.hypot(dx, dy);
        if (d <= lr) {
          const c = isFn ? cOrFn(u, lr > 0 ? d / lr : 0, dx, dy, x, y) : cOrFn;
          if (c) {
            layerCol[rowOff + x] = c;
            layerTag[rowOff + x] = 1;
            expandBBox(x, y);
          }
        }
      }
    }
  }
  function tube(pts, rFn, cOrFn, segs = 6) {
    const sp = splinePts(pts, false, segs);
    const isR = typeof rFn === "function";
    const isC = typeof cOrFn === "function";
    const m = sp.length - 1;
    // Track tight bbox and best normalized radial distance so segments blend seamlessly with zero ring seams!
    let tx0 = S, ty0 = S, tx1 = -1, ty1 = -1;
    const prev = [];
    for (let i = 0; i < m; i++) {
      const u0 = i / m, u1 = (i + 1) / m;
      const r0 = isR ? rFn(u0) : rFn;
      const r1 = isR ? rFn(u1) : rFn;
      const x1 = sp[i][0], y1 = sp[i][1], x2 = sp[i + 1][0], y2 = sp[i + 1][1];
      const rad = Math.max(r0, r1);
      const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
      const px0 = Math.max(2, Math.floor(Math.min(x1, x2) - rad - 1));
      const px1 = Math.min(S - 3, Math.ceil(Math.max(x1, x2) + rad + 1));
      const py0 = Math.max(2, Math.floor(Math.min(y1, y2) - rad - 1));
      const py1 = Math.min(S - 3, Math.ceil(Math.max(y1, y2) + rad + 1));
      if (px0 < tx0) tx0 = px0; if (px1 > tx1) tx1 = px1;
      if (py0 < ty0) ty0 = py0; if (py1 > ty1) ty1 = py1;
      for (let y = py0; y <= py1; y++) {
        const ro = y * S;
        for (let x = px0; x <= px1; x++) {
          const lu = l2 > 0 ? clamp(((x - x1) * bx + (y - y1) * by) / l2, 0, 1) : 0;
          const lr = r0 + (r1 - r0) * lu;
          const dx = x - (x1 + bx * lu), dy = y - (y1 + by * lu);
          const d = Math.hypot(dx, dy);
          if (d <= lr) {
            const idx = ro + x;
            const rd = lr > 0 ? d / lr : 0;
            const key = (rd * 250 + 1) | 0;
            const old = layerTmp[idx];
            if (!old || key < old) {
              layerTmp[idx] = key;
              prev.push(idx);
              const c = isC ? cOrFn(u0 + (u1 - u0) * lu, rd, dx, dy, x, y) : cOrFn;
              if (c) {
                layerCol[idx] = c;
                layerTag[idx] = 1;
                expandBBox(x, y);
              }
            }
          }
        }
      }
    }
    for (let k = 0; k < prev.length; k++) layerTmp[prev[k]] = 0;
  }
  function lline(x1, y1, x2, y2, c) {
    let ix = Math.round(x1), iy = Math.round(y1);
    const ex = Math.round(x2), ey = Math.round(y2);
    const dx = Math.abs(ex - ix), dy = Math.abs(ey - iy);
    const sx = ix < ex ? 1 : -1, sy = iy < ey ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      lpx(ix, iy, c);
      if (ix === ex && iy === ey) break;
      const e2 = err << 1;
      if (e2 > -dy) { err -= dy; ix += sx; }
      if (e2 < dx) { err += dx; iy += sy; }
    }
  }
  function oline(x1, y1, x2, y2, c) {
    let ix = Math.round(x1), iy = Math.round(y1);
    const ex = Math.round(x2), ey = Math.round(y2);
    const dx = Math.abs(ex - ix), dy = Math.abs(ey - iy);
    const sx = ix < ex ? 1 : -1, sy = iy < ey ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      opx(ix, iy, c, 1);
      if (ix === ex && iy === ey) break;
      const e2 = err << 1;
      if (e2 > -dy) { err -= dy; ix += sx; }
      if (e2 < dx) { err += dx; iy += sy; }
    }
  }
  function llineIf(x1, y1, x2, y2, c) {
    let ix = Math.round(x1), iy = Math.round(y1);
    const ex = Math.round(x2), ey = Math.round(y2);
    const dx = Math.abs(ex - ix), dy = Math.abs(ey - iy);
    const sx = ix < ex ? 1 : -1, sy = iy < ey ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      if (ix >= 2 && iy >= 2 && ix < S - 2 && iy < S - 2 && layerTag[iy * S + ix]) layerCol[iy * S + ix] = c;
      if (ix === ex && iy === ey) break;
      const e2 = err << 1;
      if (e2 > -dy) { err -= dy; ix += sx; }
      if (e2 < dx) { err += dx; iy += sy; }
    }
  }
  // Volumetric auto-shading on current layer before commit (adds bevel/normal shading + rim light!)
  function shadeLayer(colRamp, opt) {
    if (bx1 < bx0 || by1 < by0) return;
    const lx = opt && opt.lx !== undefined ? opt.lx : -0.62;
    const ly = opt && opt.ly !== undefined ? opt.ly : -0.78;
    const bias = opt && opt.bias !== undefined ? opt.bias : 0.56;
    const str = opt && opt.str !== undefined ? opt.str : 0.44;
    const rim = opt && opt.rim !== undefined ? opt.rim : 0.0;
    const rimCol = opt && opt.rimCol ? opt.rimCol : colRamp[Math.min(colRamp.length - 1, colRamp.length - 2)];
    const dither = opt && opt.dither !== undefined ? opt.dither : 0.055;
    const spec = opt && opt.spec !== undefined ? opt.spec : 0;
    const onlyCol = opt && opt.onlyCol ? opt.onlyCol : 0;
    const x0 = Math.max(2, bx0), x1 = Math.min(S - 3, bx1);
    const y0 = Math.max(2, by0), y1 = Math.min(S - 3, by1);
    // Compute 2-step chamfer normal inside bounding box
    for (let y = y0; y <= y1; y++) {
      const r0 = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r0 + x;
        if (!layerTag[i]) continue;
        if (onlyCol && layerCol[i] !== onlyCol) continue;
        let gx = 0, gy = 0, edge = 0;
        for (let oy = -2; oy <= 2; oy++) {
          const ro = (y + oy) * S;
          for (let ox = -2; ox <= 2; ox++) {
            if (!ox && !oy) continue;
            if (!layerTag[ro + x + ox]) {
              const wt = (Math.abs(ox) + Math.abs(oy) <= 2) ? 2 : 1;
              gx += ox * wt;
              gy += oy * wt;
              if (Math.abs(ox) + Math.abs(oy) === 1) edge = 1;
            }
          }
        }
        const len = Math.hypot(gx, gy);
        let nx = 0, ny = 0;
        if (len > 0.01) { nx = gx / len; ny = gy / len; }
        let lv = bias + (nx * lx + ny * ly) * str * Math.min(1, len / 6);
        if (edge && (nx * lx + ny * ly) < -0.35) lv -= 0.14;
        if (edge && rim > 0 && (nx * -lx + ny * -ly) > 0.52) {
          layerCol[i] = rimCol;
          continue;
        }
        if (spec > 0 && nx * lx + ny * ly > spec && len > 2) lv += 0.24;
        layerCol[i] = sample(colRamp, lv, x, y, dither);
      }
    }
  }
  // Commit current layer with selective 1px outline (warmer/lighter upper-left, deeper lower-right!)
  function commit(outDark, outLight, keepMask) {
    if (bx1 < bx0 || by1 < by0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(S - 2, bx1 + 1);
    const y0 = Math.max(1, by0 - 1), y1 = Math.min(S - 2, by1 + 1);
    const ol = outLight || outDark;
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (layerTag[i]) {
          out[i] = layerCol[i];
          outM[i] = 1;
          if (x < gx0) gx0 = x;
          if (x > gx1) gx1 = x;
          if (y < gy0) gy0 = y;
          if (y > gy1) gy1 = y;
        } else if (outDark) {
          const u = layerTag[i - S], d = layerTag[i + S], l = layerTag[i - 1], ri = layerTag[i + 1];
          if (u || d || l || ri) {
            if (!keepMask || !outM[i]) {
              const lit = (d || ri) && !(u || l);
              out[i] = lit ? ol : outDark;
              outM[i] = 2;
              if (x < gx0) gx0 = x;
              if (x > gx1) gx1 = x;
              if (y < gy0) gy0 = y;
              if (y > gy1) gy1 = y;
            }
          }
        }
      }
    }
    clearLayer();
  }
  // Commit without outline (for highlights, inner patterns, glowing particles, glasses glint)
  function commitRaw() {
    if (bx1 < bx0 || by1 < by0) return;
    for (let y = by0; y <= by1; y++) {
      const r = y * S;
      for (let x = bx0; x <= bx1; x++) {
        const i = r + x;
        if (layerTag[i]) {
          out[i] = layerCol[i];
          outM[i] = 1;
          if (x < gx0) gx0 = x;
          if (x > gx1) gx1 = x;
          if (y < gy0) gy0 = y;
          if (y > gy1) gy1 = y;
        }
      }
    }
    clearLayer();
  }
  // Subtle final outer silhouette grounding (2px shadow edge on lower overhangs only)
  function polishOuter(deepCol) {
    if (gx1 < gx0 || gy1 < gy0) return;
    const x0 = Math.max(1, gx0), x1 = Math.min(S - 2, gx1);
    const y0 = Math.max(Math.floor((gy0 + gy1) * 0.56), gy0), y1 = Math.min(S - 2, gy1);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (!outM[i] && outM[i - S] === 2 && !outM[i + S] && (outM[i - S - 1] === 1 || outM[i - S] === 1 || outM[i - S + 1] === 1)) {
          out[i] = deepCol;
          outM[i] = 2;
        }
      }
    }
  }
  function sparkle(cx, cy, r, cCore, cRay) {
    const ix = Math.round(cx), iy = Math.round(cy);
    opx(ix, iy, cCore, 1);
    for (let d = 1; d <= r; d++) {
      const c = d <= 1 ? cCore : cRay;
      opx(ix - d, iy, c, 1); opx(ix + d, iy, c, 1);
      opx(ix, iy - d, c, 1); opx(ix, iy + d, c, 1);
    }
    if (r >= 3) {
      opx(ix - 1, iy - 1, cRay, 1); opx(ix + 1, iy - 1, cRay, 1);
      opx(ix - 1, iy + 1, cRay, 1); opx(ix + 1, iy + 1, cRay, 1);
    }
  }
  function commitTo(buf, w) {
    if (bx1 < bx0 || by1 < by0) return;
    for (let y = by0; y <= by1; y++) {
      const sr = y * S, dr = y * w;
      for (let x = bx0; x <= bx1; x++) {
        if (layerTag[sr + x]) buf[dr + x] = layerCol[sr + x];
      }
    }
    clearLayer();
  }
  function flush() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  // Heroic RPG 3/4 right-facing head, face, eyes, and shaded limbs helpers
  function drawHeadBase(cx, cy, rx, ry, skinR, outD, outL, earOff = -1) {
    clearLayer();
    // Back/left ear
    ell(cx - rx + (earOff === -1 ? 0.6 : earOff), cy + 1.5, 2.7, 3.8, (nx, ny) => nx > 0.2 ? skinR[1] : (ny < -0.2 ? skinR[4] : skinR[3]));
    // Sculpted 3/4 RPG head silhouette (slight cheek curve & tapered chin!)
    spoly([
      [cx - rx * 0.92, cy - ry * 0.3],
      [cx - rx * 0.65, cy - ry * 0.95],
      [cx + rx * 0.18, cy - ry * 0.98],
      [cx + rx * 0.85, cy - ry * 0.58],
      [cx + rx * 0.96, cy - ry * 0.02],
      [cx + rx * 1.05, cy + ry * 0.20], // subtle RPG nose ridge
      [cx + rx * 0.90, cy + ry * 0.44],
      [cx + rx * 0.72, cy + ry * 0.78],
      [cx + rx * 0.22, cy + ry * 1.02],
      [cx - rx * 0.42, cy + ry * 0.90],
      [cx - rx * 0.88, cy + ry * 0.42]
    ], (u, v, x, y) => {
      const dx = (x - cx) / rx, dy = (y - cy) / ry;
      let lv = 0.62 - dx * 0.22 - dy * 0.28;
      if (dx > 0.55 && dy > 0.15) lv -= 0.10;
      if (dy > 0.68) lv -= 0.16;
      if (dy < -0.58) lv -= 0.12;
      return sample(skinR, lv, x, y, 0.045);
    }, 6);
    ell(cx - rx + 1.1, cy + 1.7, 1.1, 2.0, skinR[1]);
    commit(outD, outL);
  }

  function drawEyes3Q(cx, cy, opt) {
    const iris = opt.iris || hex("#2e589e");
    const irisHi = opt.irisHi || hex("#6ea8ff");
    const pupil = opt.pupil || hex("#1b1324");
    const lash = opt.lash || hex("#241421");
    const brow = opt.brow || lash;
    const blush = opt.blush || 0;
    const skinMid = opt.skinMid || 0;
    const mood = opt.mood || "normal"; // normal, happy, fierce, blink, closed, calm
    const mouth = opt.mouth || "smile"; // smile, grin, neutral, smirk, serious, open, none
    const exL = Math.round(cx - 2.2), exR = Math.round(cx + 6.5);
    const ey = Math.round(cy + 1);
    const eyeH = opt.eyeH || (mood === "fierce" ? 3 : 4);

    if (blush) {
      for (const [bx, by] of [[exL - 2, ey + eyeH + 1], [exL - 1, ey + eyeH + 1], [exL, ey + eyeH + 1], [exR + 1, ey + eyeH + 1], [exR + 2, ey + eyeH + 1]]) {
        opx(bx, by, blush, 1);
      }
    }
    if (mood === "blink" || mood === "closed") {
      for (let i = 0; i <= 4; i++) opx(exL - 1 + i, ey + 3 + (i === 0 || i === 4 ? -1 : 0), lash, 1);
      for (let i = 0; i <= 3; i++) opx(exR - 1 + i, ey + 3 + (i === 0 || i === 3 ? -1 : 0), lash, 1);
      opx(exL - 2, ey + 1, lash, 1);
      if (mood === "closed") {
        for (let i = 0; i <= 4; i++) opx(exL - 1 + i, ey - 2, brow, 1);
        for (let i = 0; i <= 3; i++) opx(exR - 1 + i, ey - 2, brow, 1);
      }
    } else if (mood === "happy") {
      for (const [sx, w] of [[exL - 1, 4], [exR - 1, 3]]) {
        opx(sx, ey + 2, lash, 1);
        opx(sx + 1, ey + 1, lash, 1);
        opx(sx + 2, ey + 1, lash, 1);
        opx(sx + w, ey + 2, lash, 1);
      }
      for (let i = 0; i <= 4; i++) opx(exL - 1 + i, ey - 3, brow, 1);
      for (let i = 0; i <= 3; i++) opx(exR - 1 + i, ey - 3, brow, 1);
    } else {
      const h = eyeH;
      for (let dy = 0; dy <= h; dy++) {
        for (let dx = 0; dx <= 3; dx++) {
          let c = WHITE;
          if (dx >= 1) {
            if (dy === 0) c = lash;
            else if (dy === h - 1 || dy === h) c = (dx === 2) ? irisHi : iris;
            else c = pupil;
          }
          if (dx === 1 && dy === 1) c = WHITE;
          opx(exL - 1 + dx, ey + dy, c, 1);
        }
      }
      for (let dx = -1; dx <= 3; dx++) opx(exL - 1 + dx, ey - (dx === 0 || dx === 1 || dx === 2 ? 1 : 0), lash, 1);
      for (let dy = 0; dy <= h; dy++) {
        for (let dx = 0; dx <= 2; dx++) {
          let c = WHITE;
          if (dy === 0) c = lash;
          else if (dy === h - 1 || dy === h) c = dx === 1 ? irisHi : iris;
          else c = pupil;
          if (dx === 1 && dy === 1) c = WHITE;
          opx(exR - 1 + dx, ey + dy, c, 1);
        }
      }
      for (let dx = 0; dx <= 2; dx++) opx(exR - 1 + dx, ey - 1, lash, 1);
      if (opt.nose) opx(exR - 2, ey + Math.max(4, h + 1), opt.nose, 1);
      if (mood === "fierce") {
        oline(exL - 2, ey - 4, exL + 3, ey - 2, brow);
        oline(exR - 2, ey - 2, exR + 2, ey - 4, brow);
      } else {
        for (let dx = -1; dx <= 3; dx++) opx(exL - 1 + dx, ey - 3 + (dx === -1 ? 1 : 0), brow, 1);
        for (let dx = -1; dx <= 2; dx++) opx(exR - 1 + dx, ey - 3 + (dx === 2 ? 1 : 0), brow, 1);
      }
    }
    const mx = Math.round(cx + 2), my = Math.round(cy + 8);
    if (mouth === "smile") {
      opx(mx - 1, my, lash, 1); opx(mx, my + 1, lash, 1); opx(mx + 1, my + 1, lash, 1); opx(mx + 2, my, lash, 1);
    } else if (mouth === "grin") {
      oline(mx - 2, my, mx + 2, my, lash);
      opx(mx - 1, my + 1, WHITE, 1); opx(mx, my + 1, WHITE, 1); opx(mx + 1, my + 1, WHITE, 1);
      opx(mx - 1, my + 2, lash, 1); opx(mx, my + 2, lash, 1); opx(mx + 1, my + 2, lash, 1);
    } else if (mouth === "open") {
      opx(mx - 1, my, lash, 1); opx(mx, my, lash, 1); opx(mx + 1, my, lash, 1);
      opx(mx, my + 1, blush || hex("#c94a58"), 1);
      opx(mx - 1, my + 2, lash, 1); opx(mx, my + 2, lash, 1); opx(mx + 1, my + 2, lash, 1);
    } else if (mouth === "smirk") {
      opx(mx - 1, my + 1, lash, 1); opx(mx, my + 1, lash, 1); opx(mx + 1, my, lash, 1); opx(mx + 2, my - 1, lash, 1);
    } else if (mouth === "serious" || mouth === "neutral") {
      opx(mx - 1, my + 1, lash, 1); opx(mx, my + 1, lash, 1); opx(mx + 1, my + 1, lash, 1);
    }
    if (skinMid) opx(exL, ey + 6, skinMid, 1);
  }


  const OUT_D = hex("#1f1621"), OUT_L = hex("#523f52");
  const HOOD = ramp(["#3f4652", "#646d7a", "#959fad", "#c8d0db", "#e8eff9"], 7);
  const JEANS = ramp(["#152340", "#233863", "#385796", "#5c7ec2"], 6);
  const HAIR = ramp(["#14111a", "#211c26", "#453b52"], 4);
  const MUG = ramp(["#9ab0cc", "#d1dff0", "#f2f7fc", "#ffffff"], 5);
  const COFFEE = hex("#59331e");
  const SKIN = ramp(["#cf8e67", "#ebb28f", "#ffd1b3", "#ffe6d4"], 6);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    begin();
    const sip = Math.max(0, Math.sin(ph));
    const my = Math.round(sip * 12.0);
    const blink = (t >= 10 && t <= 13) || (t >= 34 && t <= 36);
    const cx = 82, cy = 84;
    const hx = cx + 2, hy = cy - 36;

    // 1. Navy jeans & dark sneakers (grounded y=148)
    clearLayer();
    spoly([[cx + 5, cy + 16], [cx + 18, cy + 16], [cx + 20, 138], [cx + 8, 138]], (u, v, x, y) => sample(JEANS, 0.56 - u * 0.25, x, y, 0.03), 3);
    rbox(cx + 5, 136, 22, 12, 3, HAIR[1]);
    commit(OUT_D, OUT_L);
    clearLayer();
    spoly([[cx - 17, cy + 16], [cx - 4, cy + 16], [cx - 5, 139], [cx - 18, 139]], (u, v, x, y) => sample(JEANS, 0.72 - u * 0.28, x, y, 0.03), 3);
    rbox(cx - 20, 137, 23, 12, 3, HAIR[2]);
    commit(OUT_D, OUT_L);

    // 2. Cozy grey hoodie!
    clearLayer();
    rbox(hx - 4, hy + 10, 8, 9, 2, SKIN[2]);
    spoly([[cx - 17, cy - 16], [cx + 18, cy - 16], [cx + 19, cy + 20], [cx - 18, cy + 20]], (u, v, x, y) => sample(HOOD, 0.76 - u * 0.30 - v * 0.14, x, y, 0.04), 3);
    rbox(cx - 12, cy + 4, 25, 12, 3, HOOD[2]);
    llineIf(cx - 4, cy - 15, cx - 4, cy - 2, MUG[3]);
    llineIf(cx + 5, cy - 15, cx + 5, cy - 2, MUG[3]);
    commit(OUT_D, OUT_L);

    // 3. Near arm relaxed at side
    clearLayer();
    tube([[cx - 16, cy - 11], [cx - 24, cy + 6], [cx - 16, cy + 20]], u => 5.6 - u * 0.8, (u, rd, dx, dy, x, y) => sample(HOOD, 0.80 - rd * 0.28, x, y, 0.04), 4);
    ell(cx - 15, cy + 22, 4.6, 4.2, SKIN[3]);
    commit(OUT_D, OUT_L);

    // 4. Face + messy black hair + crisp round glasses!
    drawHeadBase(hx, hy, 10.6, 11.8, SKIN, hex("#593228"), hex("#8c5542"));
    drawEyes3Q(hx, hy, {
      iris: HAIR[1], irisHi: HAIR[2], lash: OUT_D, brow: HAIR[0],
      nose: SKIN[1], eyeH: 3, mood: blink ? "blink" : "calm", mouth: "smile"
    });
    // Round glasses frames!
    clearLayer();
    for (const gx of [hx - 1, hx + 8]) {
      ell(gx, hy + 2, 4.6, 4.6, (nx, ny, d2) => d2 > 0.62 ? OUT_D : 0);
      lpxR(gx - 2, hy, WHITE);
    }
    lline(hx + 3, hy + 2, hx + 5, hy + 2, OUT_D);
    commitRaw();
    // Slightly messy black hair
    clearLayer();
    spoly([[hx - 14, hy + 3], [hx - 15, hy - 9], [hx - 9, hy - 18], [hx + 1, hy - 19], [hx + 10, hy - 15], [hx + 15, hy - 6], [hx + 12, hy - 2], [hx + 8, hy - 8], [hx + 2, hy - 3], [hx - 3, hy - 9], [hx - 8, hy - 2], [hx - 11, hy + 3]], (u, v, x, y) => sample(HAIR, 0.68 - v * 0.28, x, y, 0.04), 3);
    commit(OUT_D, OUT_L);

    // 5. Far arm lifting white coffee mug toward mouth & lowering!
    const mgx = cx + 32 - Math.round(sip * 8), mgy = cy - 4 - my;
    clearLayer();
    tube([[cx + 15, cy - 11], [cx + 28, cy + 2 - my * 0.4], [mgx - 4, mgy + 4]], u => 5.0 - u * 0.8, (u, rd, dx, dy, x, y) => sample(HOOD, 0.62 - rd * 0.28, x, y, 0.04), 4);
    ell(mgx - 2, mgy + 4, 4.6, 4.0, SKIN[2]);
    // White ceramic mug + handle + coffee peek
    rbox(mgx - 3, mgy - 8, 15, 16, 2, (u, v, x, y) => sample(MUG, 0.88 - u * 0.28, x, y, 0.03));
    ell(mgx + 12, mgy, 4.0, 5.2, (nx, ny, d2) => d2 > 0.48 ? MUG[2] : 0);
    rbox(mgx - 1, mgy - 7, 11, 3, 1, COFFEE);
    commit(OUT_D, OUT_L);
    // Rising tiny steam wisp above mug!
    const sp = (t % 24) / 24;
    if (sp < 0.78) {
      opx(mgx + 4 + Math.round(Math.sin(sp * Math.PI * 2) * 2), mgy - 12 - Math.round(sp * 10), MUG[3], 1);
      if (sp < 0.5) opx(mgx + 5, mgy - 15 - Math.round(sp * 10), WHITE, 1);
    }

    polishOuter(OUT_D);
    return flush();
  };
})();
return programmer_hi;
},
function(){
const streamer_hi = (() => {
  // 配信者　12fps・48コマ
  const S = 168;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const outL = new Uint8Array(S * S);
  const outM = new Uint8Array(S * S); // 0=empty, 1=fill, 2=outline
  const layerCol = new Uint32Array(S * S);
  const layerTag = new Uint8Array(S * S); // 0=empty, 1=fill
  const layerTmp = new Uint8Array(S * S);
  const bayer = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  let bx0 = S, by0 = S, bx1 = -1, by1 = -1;
  let gx0 = S, gy0 = S, gx1 = -1, gy1 = -1;

  function hex(h) {
    const n = parseInt(h.charAt(0) === "#" ? h.slice(1) : h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const WHITE = hex("#fffdf6");
  function rgb(r, g, b) {
    const cr = r < 0 ? 0 : r > 255 ? 255 : r | 0;
    const cg = g < 0 ? 0 : g > 255 ? 255 : g | 0;
    const cb = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (cb << 16) | (cg << 8) | cr) >>> 0;
  }
  function mix(a, b, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return rgb(ar + (br - ar) * k + 0.5, ag + (bg - ag) * k + 0.5, ab + (bb - ab) * k + 0.5);
  }
  function ramp(hexStops, steps = 8) {
    const cs = hexStops.map(hex);
    if (cs.length === steps) return Uint32Array.from(cs);
    const res = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (cs.length - 1);
      const idx = Math.floor(f);
      res[i] = mix(cs[idx], cs[Math.min(cs.length - 1, idx + 1)], f - idx);
    }
    return res;
  }
  function sample(r, v, x, y, dAmt = 0.06) {
    const d = (bayer[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dAmt;
    let t = v + d;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    return r[Math.min(r.length - 1, Math.floor(t * r.length))];
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function begin() {
    out.fill(0);
    outL.fill(0);
    outM.fill(0);
    gx0 = S; gy0 = S; gx1 = -1; gy1 = -1;
  }
  function clearLayer() {
    if (bx1 >= bx0 && by1 >= by0) {
      for (let y = by0; y <= by1; y++) {
        const off = y * S;
        layerCol.fill(0, off + bx0, off + bx1 + 1);
        layerTag.fill(0, off + bx0, off + bx1 + 1);
      }
    }
    bx0 = S; by0 = S; bx1 = -1; by1 = -1;
  }
  function expandBBox(x, y) {
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lpx(x, y, c) {
    const ix = x | 0, iy = y | 0;
    if (ix < 2 || iy < 2 || ix >= S - 2 || iy >= S - 2 || !c) return;
    const i = iy * S + ix;
    layerCol[i] = c;
    layerTag[i] = 1;
    expandBBox(ix, iy);
  }
  function lpxR(x, y, c) {
    lpx(Math.round(x), Math.round(y), c);
  }
  function opx(x, y, c, mark = 1) {
    const ix = x | 0, iy = y | 0;
    if (ix < 1 || iy < 1 || ix >= S - 1 || iy >= S - 1 || !c) return;
    const i = iy * S + ix;
    out[i] = c;
    outM[i] = mark;
    if (ix < gx0) gx0 = ix;
    if (ix > gx1) gx1 = ix;
    if (iy < gy0) gy0 = iy;
    if (iy > gy1) gy1 = iy;
  }
  function splinePts(pts, closed = true, segs = 7) {
    const n = pts.length;
    if (n < 3) return pts.slice();
    const res = [];
    const cnt = closed ? n : n - 1;
    for (let i = 0; i < cnt; i++) {
      const p0 = pts[closed ? (i - 1 + n) % n : Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
      const p3 = pts[closed ? (i + 2) % n : Math.min(n - 1, i + 2)];
      for (let s = 0; s < segs; s++) {
        const t = s / segs, t2 = t * t, t3 = t2 * t;
        const x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
        const y = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
        res.push([x, y]);
      }
    }
    if (!closed) res.push(pts[n - 1]);
    return res;
  }
  function poly(pts, cOrFn) {
    const n = pts.length;
    if (n < 3) return;
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (let i = 0; i < n; i++) {
      const px = pts[i][0], py = pts[i][1];
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
    const yStart = Math.max(2, Math.ceil(minY - 0.5));
    const yEnd = Math.min(S - 3, Math.floor(maxY + 0.5));
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    const isFn = typeof cOrFn === "function";
    const xs = [];
    for (let y = yStart; y <= yEnd; y++) {
      const sy = y + 0.001;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const y1 = pts[j][1], y2 = pts[i][1];
        if ((y1 <= sy && y2 > sy) || (y2 <= sy && y1 > sy)) {
          xs.push(pts[j][0] + (sy - y1) * (pts[i][0] - pts[j][0]) / (y2 - y1));
        }
      }
      if (xs.length < 2) continue;
      xs.sort((a, b) => a - b);
      const v = (y - minY) / h;
      const rowOff = y * S;
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xStart = Math.max(2, Math.ceil(xs[k] - 0.5));
        const xEnd = Math.min(S - 3, Math.floor(xs[k + 1] + 0.5));
        if (xEnd < xStart) continue;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
        if (xStart < bx0) bx0 = xStart;
        if (xEnd > bx1) bx1 = xEnd;
        for (let x = xStart; x <= xEnd; x++) {
          const c = isFn ? cOrFn((x - minX) / w, v, x, y) : cOrFn;
          if (c) {
            layerCol[rowOff + x] = c;
            layerTag[rowOff + x] = 1;
          }
        }
      }
    }
  }
  function spoly(pts, cOrFn, segs = 7) {
    poly(splinePts(pts, true, segs), cOrFn);
  }
  function ell(cx, cy, rx, ry, cOrFn, rot = 0) {
    const isFn = typeof cOrFn === "function";
    const cs = Math.cos(rot), sn = Math.sin(rot);
    const pad = Math.max(rx, ry) + 1;
    const x0 = Math.max(2, Math.floor(cx - pad)), x1 = Math.min(S - 3, Math.ceil(cx + pad));
    const y0 = Math.max(2, Math.floor(cy - pad)), y1 = Math.min(S - 3, Math.ceil(cy + pad));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      const rowOff = y * S;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const lx = rot ? (dx * cs + dy * sn) : dx;
        const ly = rot ? (-dx * sn + dy * cs) : dy;
        const nx = lx / rx, ny = ly / ry;
        const d2 = nx * nx + ny * ny;
        if (d2 <= 1.0) {
          const c = isFn ? cOrFn(nx, ny, d2, x, y) : cOrFn;
          if (c) {
            layerCol[rowOff + x] = c;
            layerTag[rowOff + x] = 1;
            expandBBox(x, y);
          }
        }
      }
    }
  }
  function rbox(x, y, w, h, rad, cOrFn) {
    const isFn = typeof cOrFn === "function";
    const x0 = Math.max(2, Math.round(x)), y0 = Math.max(2, Math.round(y));
    const x1 = Math.min(S - 3, Math.round(x + w) - 1), y1 = Math.min(S - 3, Math.round(y + h) - 1);
    const r = Math.min(rad, Math.max(0, (x1 - x0) / 2), Math.max(0, (y1 - y0) / 2));
    const rw = Math.max(1, x1 - x0), rh = Math.max(1, y1 - y0);
    for (let j = y0; j <= y1; j++) {
      const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
      const rowOff = j * S;
      for (let i = x0; i <= x1; i++) {
        const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
        if (dx * dx + dy * dy <= r * r + 0.45) {
          const c = isFn ? cOrFn((i - x0) / rw, (j - y0) / rh, i, j) : cOrFn;
          if (c) {
            layerCol[rowOff + i] = c;
            layerTag[rowOff + i] = 1;
            expandBBox(i, j);
          }
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, r1, r2, cOrFn) {
    const isFn = typeof cOrFn === "function";
    const rad = Math.max(r1, r2);
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const x0 = Math.max(2, Math.floor(Math.min(x1, x2) - rad - 1));
    const x3 = Math.min(S - 3, Math.ceil(Math.max(x1, x2) + rad + 1));
    const y0 = Math.max(2, Math.floor(Math.min(y1, y2) - rad - 1));
    const y3 = Math.min(S - 3, Math.ceil(Math.max(y1, y2) + rad + 1));
    for (let y = y0; y <= y3; y++) {
      const rowOff = y * S;
      for (let x = x0; x <= x3; x++) {
        const u = l2 > 0 ? clamp(((x - x1) * bx + (y - y1) * by) / l2, 0, 1) : 0;
        const px = x1 + bx * u, py = y1 + by * u;
        const lr = r1 + (r2 - r1) * u;
        const dx = x - px, dy = y - py;
        const d = Math.hypot(dx, dy);
        if (d <= lr) {
          const c = isFn ? cOrFn(u, lr > 0 ? d / lr : 0, dx, dy, x, y) : cOrFn;
          if (c) {
            layerCol[rowOff + x] = c;
            layerTag[rowOff + x] = 1;
            expandBBox(x, y);
          }
        }
      }
    }
  }
  function tube(pts, rFn, cOrFn, segs = 6) {
    const sp = splinePts(pts, false, segs);
    const isR = typeof rFn === "function";
    const isC = typeof cOrFn === "function";
    const m = sp.length - 1;
    // Track tight bbox and best normalized radial distance so segments blend seamlessly with zero ring seams!
    let tx0 = S, ty0 = S, tx1 = -1, ty1 = -1;
    const prev = [];
    for (let i = 0; i < m; i++) {
      const u0 = i / m, u1 = (i + 1) / m;
      const r0 = isR ? rFn(u0) : rFn;
      const r1 = isR ? rFn(u1) : rFn;
      const x1 = sp[i][0], y1 = sp[i][1], x2 = sp[i + 1][0], y2 = sp[i + 1][1];
      const rad = Math.max(r0, r1);
      const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
      const px0 = Math.max(2, Math.floor(Math.min(x1, x2) - rad - 1));
      const px1 = Math.min(S - 3, Math.ceil(Math.max(x1, x2) + rad + 1));
      const py0 = Math.max(2, Math.floor(Math.min(y1, y2) - rad - 1));
      const py1 = Math.min(S - 3, Math.ceil(Math.max(y1, y2) + rad + 1));
      if (px0 < tx0) tx0 = px0; if (px1 > tx1) tx1 = px1;
      if (py0 < ty0) ty0 = py0; if (py1 > ty1) ty1 = py1;
      for (let y = py0; y <= py1; y++) {
        const ro = y * S;
        for (let x = px0; x <= px1; x++) {
          const lu = l2 > 0 ? clamp(((x - x1) * bx + (y - y1) * by) / l2, 0, 1) : 0;
          const lr = r0 + (r1 - r0) * lu;
          const dx = x - (x1 + bx * lu), dy = y - (y1 + by * lu);
          const d = Math.hypot(dx, dy);
          if (d <= lr) {
            const idx = ro + x;
            const rd = lr > 0 ? d / lr : 0;
            const key = (rd * 250 + 1) | 0;
            const old = layerTmp[idx];
            if (!old || key < old) {
              layerTmp[idx] = key;
              prev.push(idx);
              const c = isC ? cOrFn(u0 + (u1 - u0) * lu, rd, dx, dy, x, y) : cOrFn;
              if (c) {
                layerCol[idx] = c;
                layerTag[idx] = 1;
                expandBBox(x, y);
              }
            }
          }
        }
      }
    }
    for (let k = 0; k < prev.length; k++) layerTmp[prev[k]] = 0;
  }
  function lline(x1, y1, x2, y2, c) {
    let ix = Math.round(x1), iy = Math.round(y1);
    const ex = Math.round(x2), ey = Math.round(y2);
    const dx = Math.abs(ex - ix), dy = Math.abs(ey - iy);
    const sx = ix < ex ? 1 : -1, sy = iy < ey ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      lpx(ix, iy, c);
      if (ix === ex && iy === ey) break;
      const e2 = err << 1;
      if (e2 > -dy) { err -= dy; ix += sx; }
      if (e2 < dx) { err += dx; iy += sy; }
    }
  }
  function oline(x1, y1, x2, y2, c) {
    let ix = Math.round(x1), iy = Math.round(y1);
    const ex = Math.round(x2), ey = Math.round(y2);
    const dx = Math.abs(ex - ix), dy = Math.abs(ey - iy);
    const sx = ix < ex ? 1 : -1, sy = iy < ey ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      opx(ix, iy, c, 1);
      if (ix === ex && iy === ey) break;
      const e2 = err << 1;
      if (e2 > -dy) { err -= dy; ix += sx; }
      if (e2 < dx) { err += dx; iy += sy; }
    }
  }
  function llineIf(x1, y1, x2, y2, c) {
    let ix = Math.round(x1), iy = Math.round(y1);
    const ex = Math.round(x2), ey = Math.round(y2);
    const dx = Math.abs(ex - ix), dy = Math.abs(ey - iy);
    const sx = ix < ex ? 1 : -1, sy = iy < ey ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      if (ix >= 2 && iy >= 2 && ix < S - 2 && iy < S - 2 && layerTag[iy * S + ix]) layerCol[iy * S + ix] = c;
      if (ix === ex && iy === ey) break;
      const e2 = err << 1;
      if (e2 > -dy) { err -= dy; ix += sx; }
      if (e2 < dx) { err += dx; iy += sy; }
    }
  }
  // Volumetric auto-shading on current layer before commit (adds bevel/normal shading + rim light!)
  function shadeLayer(colRamp, opt) {
    if (bx1 < bx0 || by1 < by0) return;
    const lx = opt && opt.lx !== undefined ? opt.lx : -0.62;
    const ly = opt && opt.ly !== undefined ? opt.ly : -0.78;
    const bias = opt && opt.bias !== undefined ? opt.bias : 0.56;
    const str = opt && opt.str !== undefined ? opt.str : 0.44;
    const rim = opt && opt.rim !== undefined ? opt.rim : 0.0;
    const rimCol = opt && opt.rimCol ? opt.rimCol : colRamp[Math.min(colRamp.length - 1, colRamp.length - 2)];
    const dither = opt && opt.dither !== undefined ? opt.dither : 0.055;
    const spec = opt && opt.spec !== undefined ? opt.spec : 0;
    const onlyCol = opt && opt.onlyCol ? opt.onlyCol : 0;
    const x0 = Math.max(2, bx0), x1 = Math.min(S - 3, bx1);
    const y0 = Math.max(2, by0), y1 = Math.min(S - 3, by1);
    // Compute 2-step chamfer normal inside bounding box
    for (let y = y0; y <= y1; y++) {
      const r0 = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r0 + x;
        if (!layerTag[i]) continue;
        if (onlyCol && layerCol[i] !== onlyCol) continue;
        let gx = 0, gy = 0, edge = 0;
        for (let oy = -2; oy <= 2; oy++) {
          const ro = (y + oy) * S;
          for (let ox = -2; ox <= 2; ox++) {
            if (!ox && !oy) continue;
            if (!layerTag[ro + x + ox]) {
              const wt = (Math.abs(ox) + Math.abs(oy) <= 2) ? 2 : 1;
              gx += ox * wt;
              gy += oy * wt;
              if (Math.abs(ox) + Math.abs(oy) === 1) edge = 1;
            }
          }
        }
        const len = Math.hypot(gx, gy);
        let nx = 0, ny = 0;
        if (len > 0.01) { nx = gx / len; ny = gy / len; }
        let lv = bias + (nx * lx + ny * ly) * str * Math.min(1, len / 6);
        if (edge && (nx * lx + ny * ly) < -0.35) lv -= 0.14;
        if (edge && rim > 0 && (nx * -lx + ny * -ly) > 0.52) {
          layerCol[i] = rimCol;
          continue;
        }
        if (spec > 0 && nx * lx + ny * ly > spec && len > 2) lv += 0.24;
        layerCol[i] = sample(colRamp, lv, x, y, dither);
      }
    }
  }
  // Commit current layer with selective 1px outline (warmer/lighter upper-left, deeper lower-right!)
  function commit(outDark, outLight, keepMask) {
    if (bx1 < bx0 || by1 < by0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(S - 2, bx1 + 1);
    const y0 = Math.max(1, by0 - 1), y1 = Math.min(S - 2, by1 + 1);
    const ol = outLight || outDark;
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (layerTag[i]) {
          out[i] = layerCol[i];
          outM[i] = 1;
          if (x < gx0) gx0 = x;
          if (x > gx1) gx1 = x;
          if (y < gy0) gy0 = y;
          if (y > gy1) gy1 = y;
        } else if (outDark) {
          const u = layerTag[i - S], d = layerTag[i + S], l = layerTag[i - 1], ri = layerTag[i + 1];
          if (u || d || l || ri) {
            if (!keepMask || !outM[i]) {
              const lit = (d || ri) && !(u || l);
              out[i] = lit ? ol : outDark;
              outM[i] = 2;
              if (x < gx0) gx0 = x;
              if (x > gx1) gx1 = x;
              if (y < gy0) gy0 = y;
              if (y > gy1) gy1 = y;
            }
          }
        }
      }
    }
    clearLayer();
  }
  // Commit without outline (for highlights, inner patterns, glowing particles, glasses glint)
  function commitRaw() {
    if (bx1 < bx0 || by1 < by0) return;
    for (let y = by0; y <= by1; y++) {
      const r = y * S;
      for (let x = bx0; x <= bx1; x++) {
        const i = r + x;
        if (layerTag[i]) {
          out[i] = layerCol[i];
          outM[i] = 1;
          if (x < gx0) gx0 = x;
          if (x > gx1) gx1 = x;
          if (y < gy0) gy0 = y;
          if (y > gy1) gy1 = y;
        }
      }
    }
    clearLayer();
  }
  // Subtle final outer silhouette grounding (2px shadow edge on lower overhangs only)
  function polishOuter(deepCol) {
    if (gx1 < gx0 || gy1 < gy0) return;
    const x0 = Math.max(1, gx0), x1 = Math.min(S - 2, gx1);
    const y0 = Math.max(Math.floor((gy0 + gy1) * 0.56), gy0), y1 = Math.min(S - 2, gy1);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (!outM[i] && outM[i - S] === 2 && !outM[i + S] && (outM[i - S - 1] === 1 || outM[i - S] === 1 || outM[i - S + 1] === 1)) {
          out[i] = deepCol;
          outM[i] = 2;
        }
      }
    }
  }
  function sparkle(cx, cy, r, cCore, cRay) {
    const ix = Math.round(cx), iy = Math.round(cy);
    opx(ix, iy, cCore, 1);
    for (let d = 1; d <= r; d++) {
      const c = d <= 1 ? cCore : cRay;
      opx(ix - d, iy, c, 1); opx(ix + d, iy, c, 1);
      opx(ix, iy - d, c, 1); opx(ix, iy + d, c, 1);
    }
    if (r >= 3) {
      opx(ix - 1, iy - 1, cRay, 1); opx(ix + 1, iy - 1, cRay, 1);
      opx(ix - 1, iy + 1, cRay, 1); opx(ix + 1, iy + 1, cRay, 1);
    }
  }
  function commitTo(buf, w) {
    if (bx1 < bx0 || by1 < by0) return;
    for (let y = by0; y <= by1; y++) {
      const sr = y * S, dr = y * w;
      for (let x = bx0; x <= bx1; x++) {
        if (layerTag[sr + x]) buf[dr + x] = layerCol[sr + x];
      }
    }
    clearLayer();
  }
  function flush() {
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  // Heroic RPG 3/4 right-facing head, face, eyes, and shaded limbs helpers
  function drawHeadBase(cx, cy, rx, ry, skinR, outD, outL, earOff = -1) {
    clearLayer();
    // Back/left ear
    ell(cx - rx + (earOff === -1 ? 0.6 : earOff), cy + 1.5, 2.7, 3.8, (nx, ny) => nx > 0.2 ? skinR[1] : (ny < -0.2 ? skinR[4] : skinR[3]));
    // Sculpted 3/4 RPG head silhouette (slight cheek curve & tapered chin!)
    spoly([
      [cx - rx * 0.92, cy - ry * 0.3],
      [cx - rx * 0.65, cy - ry * 0.95],
      [cx + rx * 0.18, cy - ry * 0.98],
      [cx + rx * 0.85, cy - ry * 0.58],
      [cx + rx * 0.96, cy - ry * 0.02],
      [cx + rx * 1.05, cy + ry * 0.20], // subtle RPG nose ridge
      [cx + rx * 0.90, cy + ry * 0.44],
      [cx + rx * 0.72, cy + ry * 0.78],
      [cx + rx * 0.22, cy + ry * 1.02],
      [cx - rx * 0.42, cy + ry * 0.90],
      [cx - rx * 0.88, cy + ry * 0.42]
    ], (u, v, x, y) => {
      const dx = (x - cx) / rx, dy = (y - cy) / ry;
      let lv = 0.62 - dx * 0.22 - dy * 0.28;
      if (dx > 0.55 && dy > 0.15) lv -= 0.10;
      if (dy > 0.68) lv -= 0.16;
      if (dy < -0.58) lv -= 0.12;
      return sample(skinR, lv, x, y, 0.045);
    }, 6);
    ell(cx - rx + 1.1, cy + 1.7, 1.1, 2.0, skinR[1]);
    commit(outD, outL);
  }

  function drawEyes3Q(cx, cy, opt) {
    const iris = opt.iris || hex("#2e589e");
    const irisHi = opt.irisHi || hex("#6ea8ff");
    const pupil = opt.pupil || hex("#1b1324");
    const lash = opt.lash || hex("#241421");
    const brow = opt.brow || lash;
    const blush = opt.blush || 0;
    const skinMid = opt.skinMid || 0;
    const mood = opt.mood || "normal"; // normal, happy, fierce, blink, closed, calm
    const mouth = opt.mouth || "smile"; // smile, grin, neutral, smirk, serious, open, none
    const exL = Math.round(cx - 2.2), exR = Math.round(cx + 6.5);
    const ey = Math.round(cy + 1);
    const eyeH = opt.eyeH || (mood === "fierce" ? 3 : 4);

    if (blush) {
      for (const [bx, by] of [[exL - 2, ey + eyeH + 1], [exL - 1, ey + eyeH + 1], [exL, ey + eyeH + 1], [exR + 1, ey + eyeH + 1], [exR + 2, ey + eyeH + 1]]) {
        opx(bx, by, blush, 1);
      }
    }
    if (mood === "blink" || mood === "closed") {
      for (let i = 0; i <= 4; i++) opx(exL - 1 + i, ey + 3 + (i === 0 || i === 4 ? -1 : 0), lash, 1);
      for (let i = 0; i <= 3; i++) opx(exR - 1 + i, ey + 3 + (i === 0 || i === 3 ? -1 : 0), lash, 1);
      opx(exL - 2, ey + 1, lash, 1);
      if (mood === "closed") {
        for (let i = 0; i <= 4; i++) opx(exL - 1 + i, ey - 2, brow, 1);
        for (let i = 0; i <= 3; i++) opx(exR - 1 + i, ey - 2, brow, 1);
      }
    } else if (mood === "happy") {
      for (const [sx, w] of [[exL - 1, 4], [exR - 1, 3]]) {
        opx(sx, ey + 2, lash, 1);
        opx(sx + 1, ey + 1, lash, 1);
        opx(sx + 2, ey + 1, lash, 1);
        opx(sx + w, ey + 2, lash, 1);
      }
      for (let i = 0; i <= 4; i++) opx(exL - 1 + i, ey - 3, brow, 1);
      for (let i = 0; i <= 3; i++) opx(exR - 1 + i, ey - 3, brow, 1);
    } else {
      const h = eyeH;
      for (let dy = 0; dy <= h; dy++) {
        for (let dx = 0; dx <= 3; dx++) {
          let c = WHITE;
          if (dx >= 1) {
            if (dy === 0) c = lash;
            else if (dy === h - 1 || dy === h) c = (dx === 2) ? irisHi : iris;
            else c = pupil;
          }
          if (dx === 1 && dy === 1) c = WHITE;
          opx(exL - 1 + dx, ey + dy, c, 1);
        }
      }
      for (let dx = -1; dx <= 3; dx++) opx(exL - 1 + dx, ey - (dx === 0 || dx === 1 || dx === 2 ? 1 : 0), lash, 1);
      for (let dy = 0; dy <= h; dy++) {
        for (let dx = 0; dx <= 2; dx++) {
          let c = WHITE;
          if (dy === 0) c = lash;
          else if (dy === h - 1 || dy === h) c = dx === 1 ? irisHi : iris;
          else c = pupil;
          if (dx === 1 && dy === 1) c = WHITE;
          opx(exR - 1 + dx, ey + dy, c, 1);
        }
      }
      for (let dx = 0; dx <= 2; dx++) opx(exR - 1 + dx, ey - 1, lash, 1);
      if (opt.nose) opx(exR - 2, ey + Math.max(4, h + 1), opt.nose, 1);
      if (mood === "fierce") {
        oline(exL - 2, ey - 4, exL + 3, ey - 2, brow);
        oline(exR - 2, ey - 2, exR + 2, ey - 4, brow);
      } else {
        for (let dx = -1; dx <= 3; dx++) opx(exL - 1 + dx, ey - 3 + (dx === -1 ? 1 : 0), brow, 1);
        for (let dx = -1; dx <= 2; dx++) opx(exR - 1 + dx, ey - 3 + (dx === 2 ? 1 : 0), brow, 1);
      }
    }
    const mx = Math.round(cx + 2), my = Math.round(cy + 8);
    if (mouth === "smile") {
      opx(mx - 1, my, lash, 1); opx(mx, my + 1, lash, 1); opx(mx + 1, my + 1, lash, 1); opx(mx + 2, my, lash, 1);
    } else if (mouth === "grin") {
      oline(mx - 2, my, mx + 2, my, lash);
      opx(mx - 1, my + 1, WHITE, 1); opx(mx, my + 1, WHITE, 1); opx(mx + 1, my + 1, WHITE, 1);
      opx(mx - 1, my + 2, lash, 1); opx(mx, my + 2, lash, 1); opx(mx + 1, my + 2, lash, 1);
    } else if (mouth === "open") {
      opx(mx - 1, my, lash, 1); opx(mx, my, lash, 1); opx(mx + 1, my, lash, 1);
      opx(mx, my + 1, blush || hex("#c94a58"), 1);
      opx(mx - 1, my + 2, lash, 1); opx(mx, my + 2, lash, 1); opx(mx + 1, my + 2, lash, 1);
    } else if (mouth === "smirk") {
      opx(mx - 1, my + 1, lash, 1); opx(mx, my + 1, lash, 1); opx(mx + 1, my, lash, 1); opx(mx + 2, my - 1, lash, 1);
    } else if (mouth === "serious" || mouth === "neutral") {
      opx(mx - 1, my + 1, lash, 1); opx(mx, my + 1, lash, 1); opx(mx + 1, my + 1, lash, 1);
    }
    if (skinMid) opx(exL, ey + 6, skinMid, 1);
  }


  const OUT_D = hex("#26122b"), OUT_L = hex("#612d66");
  const PINK = ramp(["#8f1850", "#d92b7d", "#ff70b8", "#ffd4eb"], 7);
  const JACKET = ramp(["#154c85", "#2887d9", "#6bc4ff", "#d9f2ff"], 7);
  const HAIR = ramp(["#291a3d", "#4a3269", "#7b52ab", "#b58ce0"], 6);
  const SKIRT = ramp(["#191c29", "#2e3345", "#535c7a"], 5);
  const SKIN = ramp(["#cf9170", "#ebb89a", "#ffe0c4", "#fff2e6"], 6);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    begin();
    const glow = 0.5 + 0.5 * Math.sin(ph * 2);
    const wave = Math.sin(ph * 2) * 6.0;
    const blink = t >= 22 && t <= 24;
    const cx = 80, cy = 84;
    const hx = cx + 2, hy = cy - 37;

    // 1. Dark pleated skirt & sneakers (grounded y=148)
    clearLayer();
    rbox(cx - 11, 128, 9, 14, 2, SKIN[2]);
    rbox(cx + 4, 128, 9, 14, 2, SKIN[1]);
    rbox(cx - 14, 139, 16, 10, 3, JACKET[2]);
    rbox(cx + 2, 139, 16, 10, 3, JACKET[1]);
    commit(OUT_D, OUT_L);

    // 2. Light-blue streamer zip jacket over dark tee & skirt!
    clearLayer();
    rbox(hx - 4, hy + 10, 8, 9, 2, SKIN[2]);
    spoly([[cx - 14, cy + 12], [cx + 15, cy + 12], [cx + 22, cy + 44], [cx - 21, cy + 44]], (u, v, x, y) => sample(SKIRT, 0.65 - u * 0.25 + Math.sin(u * 18) * 0.1, x, y, 0.04), 3);
    spoly([[cx - 15, cy - 16], [cx + 16, cy - 16], [cx + 17, cy + 16], [cx - 16, cy + 16]], (u, v, x, y) => sample(JACKET, 0.78 - u * 0.28 - v * 0.14, x, y, 0.04), 3);
    // Dark inner tee + white hood trim
    rbox(cx - 4, cy - 15, 11, 31, 1, SKIRT[1]);
    rbox(cx - 14, cy - 16, 29, 5, 2, WHITE);
    commit(OUT_D, OUT_L);

    // 3. Near arm cute & relaxed
    clearLayer();
    tube([[cx - 15, cy - 11], [cx - 22, cy + 5], [cx - 16, cy + 18]], u => 4.8 - u * 0.8, (u, rd, dx, dy, x, y) => u < 0.7 ? sample(JACKET, 0.78 - rd * 0.28, x, y, 0.03) : SKIN[3], 4);
    ell(cx - 15, cy + 20, 4.2, 4.0, SKIN[3]);
    commit(OUT_D, OUT_L);

    // 4. Far raised arm flashing a cheerful peace sign!
    const px = cx + 36, py = cy - 12 + Math.round(wave);
    clearLayer();
    tube([[cx + 14, cy - 12], [cx + 28, cy - 6 + wave * 0.5], [px, py]], u => 4.8 - u * 0.8, (u, rd, dx, dy, x, y) => u < 0.65 ? sample(JACKET, 0.68 - rd * 0.28, x, y, 0.03) : SKIN[2], 4);
    ell(px + 2, py - 2, 4.8, 4.8, SKIN[3]);
    // Peace fingers!
    cap(px + 1, py - 5, px - 2, py - 15, 1.8, 1.5, SKIN[3]);
    cap(px + 4, py - 5, px + 8, py - 14, 1.8, 1.5, SKIN[3]);
    commit(OUT_D, OUT_L);

    // 5. Energetic smiling face + purple bob hair + glowing pink cat-ear headset!
    clearLayer();
    spoly([[hx - 16, hy + 16], [hx - 15, hy - 8], [hx + 13, hy - 8], [hx + 15, hy + 14], [hx + 7, hy + 12], [hx - 12, hy + 16]], (u, v, x, y) => sample(HAIR, 0.58 - v * 0.24, x, y, 0.04), 4);
    commit(OUT_D, OUT_L);
    drawHeadBase(hx, hy, 10.6, 11.8, SKIN, hex("#593228"), hex("#8c5542"));
    drawEyes3Q(hx, hy, {
      iris: PINK[2], irisHi: PINK[5], lash: OUT_D, brow: HAIR[1],
      blush: hex("#ff9ec7"), nose: SKIN[1], mood: blink ? "blink" : "happy", mouth: "grin"
    });
    clearLayer();
    spoly([[hx - 14, hy + 4], [hx - 14, hy - 9], [hx - 7, hy - 16], [hx + 4, hy - 17], [hx + 12, hy - 12], [hx + 14, hy - 4], [hx + 11, hy + 3], [hx + 8, hy - 6], [hx + 3, hy - 2], [hx - 2, hy - 7], [hx - 7, hy - 1], [hx - 10, hy + 3]], (u, v, x, y) => sample(HAIR, 0.68 - v * 0.24, x, y, 0.04), 4);
    commit(OUT_D, OUT_L);

    // Glowing pink cat-ear headset band, ears, earcup & mic boom!
    clearLayer();
    // Band arc
    tube([[hx - 13, hy - 3], [hx - 8, hy - 18], [hx + 8, hy - 18], [hx + 14, hy - 5]], u => 2.8, SKIRT[1], 4);
    // Cat ears with glowing pink cores!
    poly([[hx - 11, hy - 14], [hx - 16, hy - 30], [hx - 3, hy - 19]], SKIRT[1]);
    poly([[hx - 10, hy - 16], [hx - 13, hy - 25], [hx - 6, hy - 19]], glow > 0.45 ? PINK[4] : PINK[2]);
    poly([[hx + 3, hy - 18], [hx + 12, hy - 30], [hx + 14, hy - 13]], SKIRT[1]);
    poly([[hx + 5, hy - 18], [hx + 10, hy - 25], [hx + 11, hy - 15]], glow > 0.45 ? PINK[4] : PINK[2]);
    // Glowing earcup + mic boom
    ell(hx - 13, hy + 2, 5.2, 7.0, SKIRT[1]);
    ell(hx - 13, hy + 2, 2.8, 4.4, glow > 0.45 ? PINK[4] : PINK[2]);
    llineIf(hx - 10, hy + 7, hx + 4, hy + 10, SKIRT[2]);
    commit(OUT_D, OUT_L);

    polishOuter(OUT_D);
    return flush();
  };
})();
return streamer_hi;
}
]);
