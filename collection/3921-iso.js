window.pixelBatch("3921-iso",[
function(){
const debug_breakpoint_iso = (() => {
  const PAL = [
    [0,0,0],
    [20,16,34],     // 1 outline
    [22,32,66],     // 2 navy dark side
    [42,58,112],    // 3 navy front mid
    [82,108,168],   // 4 navy top bright
    [22,86,196],    // 5 highlight blue side
    [60,156,248],   // 6 highlight blue front
    [152,222,255],  // 7 highlight blue top
    [142,20,38],    // 8 red dark
    [234,42,58],    // 9 red mid
    [255,120,126],  // 10 red hi
    [255,212,212],  // 11 halo pink
    [255,255,255]   // 12 white spec
  ];
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const mainG = new Uint8Array(S * S);
  const tmpG = new Uint8Array(S * S);
  const outG = new Uint8Array(S * S);
  const dep = new Float32Array(S * S);
  const tmpD = new Float32Array(S * S);
  let g = mainG;
  let dBuf = dep;
  let useDepth = false;

  function clear() {
    mainG.fill(0);
    dep.fill(-1e9);
    g = mainG;
    dBuf = dep;
    useDepth = false;
  }
  function px(x, y, c, z) {
    const xi = Math.round(x), yi = Math.round(y);
    if (c <= 0 || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (useDepth) {
      const dv = z === undefined ? 0 : z;
      if (dv < dBuf[i]) return;
      dBuf[i] = dv;
    }
    g[i] = c;
  }
  function pxd(x, y, c, dv) {
    const xi = Math.round(x), yi = Math.round(y);
    if (c <= 0 || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (dv < dBuf[i]) return;
    dBuf[i] = dv;
    g[i] = c;
  }
  function layer(fn, ol, depthMode) {
    tmpG.fill(0);
    tmpD.fill(-1e9);
    const prevG = g, prevD = dBuf, prevM = useDepth;
    g = tmpG; dBuf = tmpD; useDepth = !!depthMode;
    fn();
    g = prevG; dBuf = prevD; useDepth = prevM;
    const oc = ol === undefined ? 1 : ol;
    if (oc > 0) {
      for (let y = 1; y < S - 1; y++) {
        const row = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = row + x;
          if (tmpG[i]) continue;
          if (tmpG[i - 1] || tmpG[i + 1] || tmpG[i - S] || tmpG[i + S]) {
            mainG[i] = oc;
            if (prevM) dep[i] = Math.max(dep[i], -1e8);
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmpG[i]) {
        mainG[i] = tmpG[i];
        if (prevM) dep[i] = tmpD[i];
      }
    }
  }
  function flush(ol) {
    outG.set(mainG);
    const oc = ol === undefined ? 1 : ol;
    if (oc > 0) {
      for (let y = 1; y < S - 1; y++) {
        const row = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = row + x;
          if (mainG[i]) continue;
          if (mainG[i - 1] || mainG[i + 1] || mainG[i - S] || mainG[i + S]) outG[i] = oc;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = outG[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function inRR(u, v, u0, v0, w, h, r) {
    if (u < u0 || v < v0 || u >= u0 + w || v >= v0 + h) return false;
    const dx = Math.max(u0 + r - u, 0, u - (u0 + w - 1 - r));
    const dy = Math.max(v0 + r - v, 0, v - (v0 + h - 1 - r));
    return dx * dx + dy * dy <= r * r + 0.35;
  }
  function iso(ox, oy, x, y, z) {
    return [ox + x - y, oy + Math.floor((x + y) * 0.5) - z];
  }
  // Exact 2:1 iso box with crisp top (bright), left (+y, lit), right (+x, dark) faces
  function isoBox(ox, oy, x0, y0, z0, x1, y1, z1, cTop, cLeft, cRight, cEdgeHi) {
    const ix0 = Math.round(x0), iy0 = Math.round(y0), iz0 = Math.round(z0);
    const ix1 = Math.round(x1), iy1 = Math.round(y1), iz1 = Math.round(z1);
    const dxMin = Math.floor(ix0 - iy1 - 1), dxMax = Math.ceil(ix1 - iy0 + 1);
    // Top face (z = iz1)
    const tyMin = Math.floor(oy + (ix0 + iy0) * 0.5 - iz1 - 1);
    const tyMax = Math.ceil(oy + (ix1 + iy1) * 0.5 - iz1 + 1);
    for (let sy = tyMin; sy <= tyMax; sy++) {
      for (let sx = ox + dxMin; sx <= ox + dxMax; sx++) {
        const dx = sx - ox, dy = sy - (oy - iz1);
        const x = dy + dx * 0.5, y = dy - dx * 0.5;
        if (x >= ix0 - 0.01 && x <= ix1 + 0.01 && y >= iy0 - 0.01 && y <= iy1 + 0.01) {
          let c = typeof cTop === "function" ? cTop(x, y) : cTop;
          if (cEdgeHi && (x < ix0 + 1.1 || y < iy0 + 1.1)) c = cEdgeHi;
          if (c) pxd(sx, sy, c, x + y + iz1);
        }
      }
    }
    // Left-front face (y = iy1)
    const lxMin = ox + ix0 - iy1, lxMax = ox + ix1 - iy1;
    for (let sx = lxMin; sx <= lxMax; sx++) {
      const x = sx - ox + iy1;
      const syTop = Math.floor(oy + (x + iy1) * 0.5 - iz1);
      const syBot = Math.floor(oy + (x + iy1) * 0.5 - iz0);
      for (let sy = syTop; sy <= syBot; sy++) {
        const z = oy + Math.floor((x + iy1) * 0.5) - sy;
        const c = typeof cLeft === "function" ? cLeft(x, z) : cLeft;
        if (c) pxd(sx, sy, c, x + iy1 + z + 0.1);
      }
    }
    // Right-front face (x = ix1)
    const rxMin = ox + ix1 - iy1, rxMax = ox + ix1 - iy0;
    for (let sx = rxMin; sx <= rxMax; sx++) {
      const y = ox + ix1 - sx;
      const syTop = Math.floor(oy + (ix1 + y) * 0.5 - iz1);
      const syBot = Math.floor(oy + (ix1 + y) * 0.5 - iz0);
      for (let sy = syTop; sy <= syBot; sy++) {
        const z = oy + Math.floor((ix1 + y) * 0.5) - sy;
        const c = typeof cRight === "function" ? cRight(y, z) : cRight;
        if (c) pxd(sx, sy, c, ix1 + y + z + 0.15);
      }
    }
  }
  // Upright 2:1 extruded slab facing down-left (front face in (u, v) where u=x left->right, v=0..h top->bottom, extrudes thick px up-right)
  function slabY(ox, oy, w, h, thick, maskFn, frontFn, topCol, sideCol, midCol, innerBevel) {
    const m = new Uint8Array(w * h);
    for (let v = 0; v < h; v++) {
      for (let u = 0; u < w; u++) {
        if (maskFn(u, v)) m[v * w + u] = 1;
      }
    }
    const at = (u, v) => (u >= 0 && u < w && v >= 0 && v < h && m[v * w + u]) ? 1 : 0;
    const cls = new Uint8Array(w * h);
    for (let v = 0; v < h; v++) {
      for (let u = 0; u < w; u++) {
        if (!m[v * w + u]) continue;
        const up = at(u, v - 1), rt = at(u + 1, v);
        if (!up && rt) cls[v * w + u] = 1; // top
        else if (up && !rt) cls[v * w + u] = 2; // right side
        else if (!up && !rt) {
          const lf = at(u - 1, v), dn = at(u, v + 1);
          cls[v * w + u] = (lf && !dn) ? 1 : (dn && !lf) ? 2 : 3;
        } else {
          cls[v * w + u] = (!at(u + 1, v - 1)) ? 3 : 2;
        }
      }
    }
    const T = Math.max(0, Math.round(thick));
    for (let d = T; d >= 1; d--) {
      for (let v = 0; v < h; v++) {
        for (let u = 0; u < w; u++) {
          const k = cls[v * w + u];
          if (!k) continue;
          const sx = ox + u + d;
          const sy = oy + Math.floor((u - d) * 0.5) + v;
          let c = k === 1 ? topCol : k === 2 ? sideCol : (midCol || topCol);
          if (innerBevel && d === 1 && k === 1) c = innerBevel;
          if (typeof c === "function") c = c(u, v, d, k);
          if (c) px(sx, sy, c);
        }
      }
    }
    for (let v = 0; v < h; v++) {
      for (let u = 0; u < w; u++) {
        if (!m[v * w + u]) continue;
        const sx = ox + u;
        const sy = oy + Math.floor(u * 0.5) + v;
        const c = frontFn(u, v, at);
        if (c) px(sx, sy, c);
      }
    }
  }
  // Flat 2:1 extruded slab lying on tabletop (front walls extrude downward by thick px; top face at top!)
  function slabZ(ox, oy, w, h, thick, maskFn, topFn, leftWallCol, rightWallCol) {
    const T = Math.max(0, Math.round(thick));
    const m = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (maskFn(x, y)) m[y * w + x] = 1;
      }
    }
    const at = (x, y) => (x >= 0 && x < w && y >= 0 && y < h && m[y * w + x]) ? 1 : 0;
    const dxMin = -h - 1, dxMax = w + 1;
    const dyMin = -1, dyMax = Math.ceil((w + h) * 0.5) + 1;
    // Extrude walls bottom-to-top, then top face
    for (let k = T; k >= 1; k--) {
      for (let sy = oy + dyMin; sy <= oy + dyMax; sy++) {
        for (let sx = ox + dxMin; sx <= ox + dxMax; sx++) {
          const dx = sx - ox, dy = sy - oy;
          const x = dy + dx * 0.5, y = dy - dx * 0.5;
          const xi = Math.round(x), yi = Math.round(y);
          if (!at(xi, yi)) continue;
          const fL = !at(xi, yi + 1);
          const fR = !at(xi + 1, yi);
          let c = 0;
          if (fR && !fL) c = typeof rightWallCol === "function" ? rightWallCol(xi, yi, k) : rightWallCol;
          else if (fL && !fR) c = typeof leftWallCol === "function" ? leftWallCol(xi, yi, k) : leftWallCol;
          else c = typeof rightWallCol === "function" ? rightWallCol(xi, yi, k) : rightWallCol;
          if (c) px(sx, sy + k, c);
        }
      }
    }
    for (let sy = oy + dyMin; sy <= oy + dyMax; sy++) {
      for (let sx = ox + dxMin; sx <= ox + dxMax; sx++) {
        const dx = sx - ox, dy = sy - oy;
        const x = dy + dx * 0.5, y = dy - dx * 0.5;
        const xi = Math.round(x), yi = Math.round(y);
        if (!at(xi, yi)) continue;
        const c = topFn(xi, yi, at);
        if (c) px(sx, sy, c);
      }
    }
  }
  function disc2d(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = (i - cx) / rx, dy = (j - cy) / ry;
        if (dx * dx + dy * dy <= 1.0) px(i, j, c);
      }
    }
  }
  function line2d(x0, y0, x1, y1, c, rad) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    const r = rad || 0;
    while (true) {
      if (r <= 0) px(x0, y0, c);
      else disc2d(x0, y0, r, r, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function sphere3d(cx, cy, r, cSh, cMid, cHi, cSpec, dv) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = (i - cx) / r, dy = (j - cy) / r;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1.0) continue;
        const ld = (dx + 0.36) * (dx + 0.36) + (dy + 0.40) * (dy + 0.40);
        let c = cMid;
        if (d2 > 0.56 && dx + dy > 0.14) c = cSh;
        else if (ld < 0.14 && cSpec) c = cSpec;
        else if (ld < 0.44 && cHi) c = cHi;
        if (dv !== undefined) pxd(i, j, c, dv);
        else px(i, j, c);
      }
    }
  }
  function poly2d(pts, c) {
    let minY = S, maxY = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    const y0 = Math.max(2, Math.floor(minY)), y1 = Math.min(S - 3, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k < xs.length; k += 2) {
        const xa = Math.ceil(xs[k]), xb = Math.floor(xs[k + 1]);
        for (let x = xa; x <= xb; x++) px(x, y, c);
      }
    }
  }
  // 2D star mask for extruded 3D 4-point star
  function star4Mask(u, v, cx, cy, r, w) {
    const dx = Math.abs(u - cx), dy = Math.abs(v - cy);
    if (dx > r || dy > r) return false;
    return (dx / r + dy / w <= 0.98) || (dy / r + dx / w <= 0.98);
  }
  // Vertical 3D cylinder (bright top ellipse, shaded side curved left->right)
  function cylZ(cx, cyBot, h, rx, ry, cTop, cTopHi, cWallFn, seamColor) {
    const cyTop = cyBot - h;
    for (let y = Math.floor(cyTop); y <= Math.ceil(cyBot + ry); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx;
        if (Math.abs(u) > 1.0) continue;
        const botArc = cyBot + Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        if (y > botArc) continue;
        const topArc = cyTop + Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        if (y >= topArc) {
          let c = cWallFn(u, y - topArc, h);
          if (seamColor && Math.abs(y - topArc) < 0.9) c = seamColor;
          if (c) px(x, y, c);
        }
      }
    }
    for (let y = Math.floor(cyTop - ry - 1); y <= Math.ceil(cyTop + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cyTop) / ry;
        const rr = u * u + v * v;
        if (rr > 1.0) continue;
        let c = (u < -0.1 && v < 0.1 && rr < 0.55) ? cTopHi : cTop;
        if (c) px(x, y, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    clear();

    const pulse = 0.5 + 0.5 * Math.sin(u * Math.PI * 2);
    const active = u >= 0.22 && u < 0.78;
    const dotR = 7.6 + pulse * 2.2;
    const haloR = dotR + 2.8 + (active ? Math.sin(((u - 0.22) / 0.56) * Math.PI) * 2.4 : 0);

    // 3 chunky extruded dark-navy 3D code bars angled at 2:1
    const ox = 29, oy = 14;
    layer(() => {
      const bar = (v, bw, lit) => {
        slabY(ox, oy + v, bw, 9, 6,
          (i, j) => inRR(i, j, 0, 0, bw, 9, 3),
          (i, j) => {
            if (lit) return j <= 1 ? 7 : j >= 7 ? 5 : 6;
            return j <= 1 ? 4 : j >= 7 ? 2 : 3;
          },
          lit ? 12 : 4, lit ? 5 : 2, lit ? 7 : 3
        );
      };
      bar(0, 32, false);
      bar(15, 32, active);
      bar(30, 26, false);
    }, 1);

    // Soft pulsing 2:1 halo behind active breakpoint sphere
    if (active) {
      for (let a = 0; a < Math.PI * 2; a += 0.08) {
        px(Math.round(19 + Math.cos(a) * haloR), Math.round(35 + Math.sin(a) * haloR), 11);
      }
    }

    // Glossy pulsing 3D crimson breakpoint sphere
    layer(() => {
      sphere3d(19, 35, dotR, 8, 9, 10, 12);
    }, 1);

    flush(1);
    return canvas;
  };
})();
return debug_breakpoint_iso;
},
function(){
const code_refactor_iso = (() => {
  const PAL = [
    [0,0,0],
    [22,18,40],     // 1 outline
    [20,72,172],    // 2 blue dark
    [48,140,242],   // 3 blue mid
    [126,208,255],  // 4 blue top
    [22,122,174],   // 5 cyan dark
    [62,196,238],   // 6 cyan mid
    [164,236,255],  // 7 cyan top
    [176,68,14],    // 8 orange dark
    [246,132,36],   // 9 orange mid
    [255,196,102],  // 10 orange top
    [194,106,14],   // 11 star dark
    [255,196,42],   // 12 star mid
    [255,246,162],  // 13 star top
    [255,255,255]   // 14 white
  ];
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const mainG = new Uint8Array(S * S);
  const tmpG = new Uint8Array(S * S);
  const outG = new Uint8Array(S * S);
  const dep = new Float32Array(S * S);
  const tmpD = new Float32Array(S * S);
  let g = mainG;
  let dBuf = dep;
  let useDepth = false;

  function clear() {
    mainG.fill(0);
    dep.fill(-1e9);
    g = mainG;
    dBuf = dep;
    useDepth = false;
  }
  function px(x, y, c, z) {
    const xi = Math.round(x), yi = Math.round(y);
    if (c <= 0 || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (useDepth) {
      const dv = z === undefined ? 0 : z;
      if (dv < dBuf[i]) return;
      dBuf[i] = dv;
    }
    g[i] = c;
  }
  function pxd(x, y, c, dv) {
    const xi = Math.round(x), yi = Math.round(y);
    if (c <= 0 || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (dv < dBuf[i]) return;
    dBuf[i] = dv;
    g[i] = c;
  }
  function layer(fn, ol, depthMode) {
    tmpG.fill(0);
    tmpD.fill(-1e9);
    const prevG = g, prevD = dBuf, prevM = useDepth;
    g = tmpG; dBuf = tmpD; useDepth = !!depthMode;
    fn();
    g = prevG; dBuf = prevD; useDepth = prevM;
    const oc = ol === undefined ? 1 : ol;
    if (oc > 0) {
      for (let y = 1; y < S - 1; y++) {
        const row = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = row + x;
          if (tmpG[i]) continue;
          if (tmpG[i - 1] || tmpG[i + 1] || tmpG[i - S] || tmpG[i + S]) {
            mainG[i] = oc;
            if (prevM) dep[i] = Math.max(dep[i], -1e8);
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmpG[i]) {
        mainG[i] = tmpG[i];
        if (prevM) dep[i] = tmpD[i];
      }
    }
  }
  function flush(ol) {
    outG.set(mainG);
    const oc = ol === undefined ? 1 : ol;
    if (oc > 0) {
      for (let y = 1; y < S - 1; y++) {
        const row = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = row + x;
          if (mainG[i]) continue;
          if (mainG[i - 1] || mainG[i + 1] || mainG[i - S] || mainG[i + S]) outG[i] = oc;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = outG[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function inRR(u, v, u0, v0, w, h, r) {
    if (u < u0 || v < v0 || u >= u0 + w || v >= v0 + h) return false;
    const dx = Math.max(u0 + r - u, 0, u - (u0 + w - 1 - r));
    const dy = Math.max(v0 + r - v, 0, v - (v0 + h - 1 - r));
    return dx * dx + dy * dy <= r * r + 0.35;
  }
  function iso(ox, oy, x, y, z) {
    return [ox + x - y, oy + Math.floor((x + y) * 0.5) - z];
  }
  // Exact 2:1 iso box with crisp top (bright), left (+y, lit), right (+x, dark) faces
  function isoBox(ox, oy, x0, y0, z0, x1, y1, z1, cTop, cLeft, cRight, cEdgeHi) {
    const ix0 = Math.round(x0), iy0 = Math.round(y0), iz0 = Math.round(z0);
    const ix1 = Math.round(x1), iy1 = Math.round(y1), iz1 = Math.round(z1);
    const dxMin = Math.floor(ix0 - iy1 - 1), dxMax = Math.ceil(ix1 - iy0 + 1);
    // Top face (z = iz1)
    const tyMin = Math.floor(oy + (ix0 + iy0) * 0.5 - iz1 - 1);
    const tyMax = Math.ceil(oy + (ix1 + iy1) * 0.5 - iz1 + 1);
    for (let sy = tyMin; sy <= tyMax; sy++) {
      for (let sx = ox + dxMin; sx <= ox + dxMax; sx++) {
        const dx = sx - ox, dy = sy - (oy - iz1);
        const x = dy + dx * 0.5, y = dy - dx * 0.5;
        if (x >= ix0 - 0.01 && x <= ix1 + 0.01 && y >= iy0 - 0.01 && y <= iy1 + 0.01) {
          let c = typeof cTop === "function" ? cTop(x, y) : cTop;
          if (cEdgeHi && (x < ix0 + 1.1 || y < iy0 + 1.1)) c = cEdgeHi;
          if (c) pxd(sx, sy, c, x + y + iz1);
        }
      }
    }
    // Left-front face (y = iy1)
    const lxMin = ox + ix0 - iy1, lxMax = ox + ix1 - iy1;
    for (let sx = lxMin; sx <= lxMax; sx++) {
      const x = sx - ox + iy1;
      const syTop = Math.floor(oy + (x + iy1) * 0.5 - iz1);
      const syBot = Math.floor(oy + (x + iy1) * 0.5 - iz0);
      for (let sy = syTop; sy <= syBot; sy++) {
        const z = oy + Math.floor((x + iy1) * 0.5) - sy;
        const c = typeof cLeft === "function" ? cLeft(x, z) : cLeft;
        if (c) pxd(sx, sy, c, x + iy1 + z + 0.1);
      }
    }
    // Right-front face (x = ix1)
    const rxMin = ox + ix1 - iy1, rxMax = ox + ix1 - iy0;
    for (let sx = rxMin; sx <= rxMax; sx++) {
      const y = ox + ix1 - sx;
      const syTop = Math.floor(oy + (ix1 + y) * 0.5 - iz1);
      const syBot = Math.floor(oy + (ix1 + y) * 0.5 - iz0);
      for (let sy = syTop; sy <= syBot; sy++) {
        const z = oy + Math.floor((ix1 + y) * 0.5) - sy;
        const c = typeof cRight === "function" ? cRight(y, z) : cRight;
        if (c) pxd(sx, sy, c, ix1 + y + z + 0.15);
      }
    }
  }
  // Upright 2:1 extruded slab facing down-left (front face in (u, v) where u=x left->right, v=0..h top->bottom, extrudes thick px up-right)
  function slabY(ox, oy, w, h, thick, maskFn, frontFn, topCol, sideCol, midCol, innerBevel) {
    const m = new Uint8Array(w * h);
    for (let v = 0; v < h; v++) {
      for (let u = 0; u < w; u++) {
        if (maskFn(u, v)) m[v * w + u] = 1;
      }
    }
    const at = (u, v) => (u >= 0 && u < w && v >= 0 && v < h && m[v * w + u]) ? 1 : 0;
    const cls = new Uint8Array(w * h);
    for (let v = 0; v < h; v++) {
      for (let u = 0; u < w; u++) {
        if (!m[v * w + u]) continue;
        const up = at(u, v - 1), rt = at(u + 1, v);
        if (!up && rt) cls[v * w + u] = 1; // top
        else if (up && !rt) cls[v * w + u] = 2; // right side
        else if (!up && !rt) {
          const lf = at(u - 1, v), dn = at(u, v + 1);
          cls[v * w + u] = (lf && !dn) ? 1 : (dn && !lf) ? 2 : 3;
        } else {
          cls[v * w + u] = (!at(u + 1, v - 1)) ? 3 : 2;
        }
      }
    }
    const T = Math.max(0, Math.round(thick));
    for (let d = T; d >= 1; d--) {
      for (let v = 0; v < h; v++) {
        for (let u = 0; u < w; u++) {
          const k = cls[v * w + u];
          if (!k) continue;
          const sx = ox + u + d;
          const sy = oy + Math.floor((u - d) * 0.5) + v;
          let c = k === 1 ? topCol : k === 2 ? sideCol : (midCol || topCol);
          if (innerBevel && d === 1 && k === 1) c = innerBevel;
          if (typeof c === "function") c = c(u, v, d, k);
          if (c) px(sx, sy, c);
        }
      }
    }
    for (let v = 0; v < h; v++) {
      for (let u = 0; u < w; u++) {
        if (!m[v * w + u]) continue;
        const sx = ox + u;
        const sy = oy + Math.floor(u * 0.5) + v;
        const c = frontFn(u, v, at);
        if (c) px(sx, sy, c);
      }
    }
  }
  // Flat 2:1 extruded slab lying on tabletop (front walls extrude downward by thick px; top face at top!)
  function slabZ(ox, oy, w, h, thick, maskFn, topFn, leftWallCol, rightWallCol) {
    const T = Math.max(0, Math.round(thick));
    const m = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (maskFn(x, y)) m[y * w + x] = 1;
      }
    }
    const at = (x, y) => (x >= 0 && x < w && y >= 0 && y < h && m[y * w + x]) ? 1 : 0;
    const dxMin = -h - 1, dxMax = w + 1;
    const dyMin = -1, dyMax = Math.ceil((w + h) * 0.5) + 1;
    // Extrude walls bottom-to-top, then top face
    for (let k = T; k >= 1; k--) {
      for (let sy = oy + dyMin; sy <= oy + dyMax; sy++) {
        for (let sx = ox + dxMin; sx <= ox + dxMax; sx++) {
          const dx = sx - ox, dy = sy - oy;
          const x = dy + dx * 0.5, y = dy - dx * 0.5;
          const xi = Math.round(x), yi = Math.round(y);
          if (!at(xi, yi)) continue;
          const fL = !at(xi, yi + 1);
          const fR = !at(xi + 1, yi);
          let c = 0;
          if (fR && !fL) c = typeof rightWallCol === "function" ? rightWallCol(xi, yi, k) : rightWallCol;
          else if (fL && !fR) c = typeof leftWallCol === "function" ? leftWallCol(xi, yi, k) : leftWallCol;
          else c = typeof rightWallCol === "function" ? rightWallCol(xi, yi, k) : rightWallCol;
          if (c) px(sx, sy + k, c);
        }
      }
    }
    for (let sy = oy + dyMin; sy <= oy + dyMax; sy++) {
      for (let sx = ox + dxMin; sx <= ox + dxMax; sx++) {
        const dx = sx - ox, dy = sy - oy;
        const x = dy + dx * 0.5, y = dy - dx * 0.5;
        const xi = Math.round(x), yi = Math.round(y);
        if (!at(xi, yi)) continue;
        const c = topFn(xi, yi, at);
        if (c) px(sx, sy, c);
      }
    }
  }
  function disc2d(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = (i - cx) / rx, dy = (j - cy) / ry;
        if (dx * dx + dy * dy <= 1.0) px(i, j, c);
      }
    }
  }
  function line2d(x0, y0, x1, y1, c, rad) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    const r = rad || 0;
    while (true) {
      if (r <= 0) px(x0, y0, c);
      else disc2d(x0, y0, r, r, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function sphere3d(cx, cy, r, cSh, cMid, cHi, cSpec, dv) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = (i - cx) / r, dy = (j - cy) / r;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1.0) continue;
        const ld = (dx + 0.36) * (dx + 0.36) + (dy + 0.40) * (dy + 0.40);
        let c = cMid;
        if (d2 > 0.56 && dx + dy > 0.14) c = cSh;
        else if (ld < 0.14 && cSpec) c = cSpec;
        else if (ld < 0.44 && cHi) c = cHi;
        if (dv !== undefined) pxd(i, j, c, dv);
        else px(i, j, c);
      }
    }
  }
  function poly2d(pts, c) {
    let minY = S, maxY = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    const y0 = Math.max(2, Math.floor(minY)), y1 = Math.min(S - 3, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k < xs.length; k += 2) {
        const xa = Math.ceil(xs[k]), xb = Math.floor(xs[k + 1]);
        for (let x = xa; x <= xb; x++) px(x, y, c);
      }
    }
  }
  // 2D star mask for extruded 3D 4-point star
  function star4Mask(u, v, cx, cy, r, w) {
    const dx = Math.abs(u - cx), dy = Math.abs(v - cy);
    if (dx > r || dy > r) return false;
    return (dx / r + dy / w <= 0.98) || (dy / r + dx / w <= 0.98);
  }
  // Vertical 3D cylinder (bright top ellipse, shaded side curved left->right)
  function cylZ(cx, cyBot, h, rx, ry, cTop, cTopHi, cWallFn, seamColor) {
    const cyTop = cyBot - h;
    for (let y = Math.floor(cyTop); y <= Math.ceil(cyBot + ry); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx;
        if (Math.abs(u) > 1.0) continue;
        const botArc = cyBot + Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        if (y > botArc) continue;
        const topArc = cyTop + Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        if (y >= topArc) {
          let c = cWallFn(u, y - topArc, h);
          if (seamColor && Math.abs(y - topArc) < 0.9) c = seamColor;
          if (c) px(x, y, c);
        }
      }
    }
    for (let y = Math.floor(cyTop - ry - 1); y <= Math.ceil(cyTop + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cyTop) / ry;
        const rr = u * u + v * v;
        if (rr > 1.0) continue;
        let c = (u < -0.1 && v < 0.1 && rr < 0.55) ? cTopHi : cTop;
        if (c) px(x, y, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    clear();

    let align = 0;
    if (u >= 0.18 && u < 0.36) align = ease((u - 0.18) / 0.18);
    else if (u >= 0.36 && u < 0.68) align = 1;
    else if (u >= 0.68 && u < 0.86) align = 1 - ease((u - 0.68) / 0.18);
    const starPop = u >= 0.14 && u < 0.42;

    // Dashed vertical left alignment guide when aligned
    if (align > 0.65) {
      for (let y = 13; y <= 57; y += 4) {
        px(11, y, 7); px(11, y + 1, 7);
      }
    }

    const rows = [
      { u0: 10, w: 30, v: 13, c: [2, 3, 4] },
      { u0: 17, w: 24, v: 25, c: [5, 6, 7] },
      { u0: 7,  w: 32, v: 37, c: [8, 9, 10] },
      { u0: 19, w: 22, v: 49, c: [2, 3, 4] }
    ];
    layer(() => {
      for (const r of rows) {
        const bu = Math.round(r.u0 + (2 - r.u0) * align);
        slabY(12 + bu, r.v + Math.floor(bu * 0.5) - 4, r.w, 8, 5,
          (i, j) => inRR(i, j, 0, 0, r.w, 8, 2),
          (i, j) => (j === 0 ? 14 : j === 1 ? r.c[2] : j >= 6 ? r.c[0] : r.c[1]),
          r.c[2], r.c[0], r.c[1]
        );
      }
    }, 1);

    // Twinkling extruded golden 4-point star at upper right
    const sx = 60, sy = 19;
    layer(() => {
      const sr = starPop ? 8 : 6;
      const sw = sr * 2 + 3, sc = sr + 1;
      slabY(sx - sc, sy - sc - 2, sw, sw, 2,
        (i, j) => star4Mask(i, j, sc, sc, sr, starPop ? 2.4 : 2.0),
        (i, j) => (Math.hypot(i - sc, j - sc) < 1.9 ? 14 : (i < sc && j < sc) ? 13 : 12),
        13, 11, 12
      );
      if (starPop) { px(sx - 9, sy - 5, 13); px(sx + 8, sy + 6, 14); }
    }, 1);

    flush(1);
    return canvas;
  };
})();
return code_refactor_iso;
},
function(){
const package_registry_iso = (() => {
  const PAL = [
    [0,0,0],
    [22,18,36],     // 1 outline
    [68,56,58],     // 2 box deep shadow
    [112,92,82],    // 3 box right shaded brown
    [164,132,106],  // 4 box left warm brown
    [216,184,148],  // 5 box rim/flap bright tan
    [84,104,136],   // 6 cool blue-slate trim
    [134,158,194],  // 7 slate flap bright
    [36,42,66],     // 8 cavity dark interior
    [18,118,176],   // 9 arrow dark side
    [52,194,244],   // 10 arrow cyan front
    [156,238,255],  // 11 arrow bright top
    [255,255,255]   // 12 white spec
  ];
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const mainG = new Uint8Array(S * S);
  const tmpG = new Uint8Array(S * S);
  const outG = new Uint8Array(S * S);
  const dep = new Float32Array(S * S);
  const tmpD = new Float32Array(S * S);
  let g = mainG;
  let dBuf = dep;
  let useDepth = false;

  function clear() {
    mainG.fill(0);
    dep.fill(-1e9);
    g = mainG;
    dBuf = dep;
    useDepth = false;
  }
  function px(x, y, c, z) {
    const xi = Math.round(x), yi = Math.round(y);
    if (c <= 0 || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (useDepth) {
      const dv = z === undefined ? 0 : z;
      if (dv < dBuf[i]) return;
      dBuf[i] = dv;
    }
    g[i] = c;
  }
  function pxd(x, y, c, dv) {
    const xi = Math.round(x), yi = Math.round(y);
    if (c <= 0 || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (dv < dBuf[i]) return;
    dBuf[i] = dv;
    g[i] = c;
  }
  function layer(fn, ol, depthMode) {
    tmpG.fill(0);
    tmpD.fill(-1e9);
    const prevG = g, prevD = dBuf, prevM = useDepth;
    g = tmpG; dBuf = tmpD; useDepth = !!depthMode;
    fn();
    g = prevG; dBuf = prevD; useDepth = prevM;
    const oc = ol === undefined ? 1 : ol;
    if (oc > 0) {
      for (let y = 1; y < S - 1; y++) {
        const row = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = row + x;
          if (tmpG[i]) continue;
          if (tmpG[i - 1] || tmpG[i + 1] || tmpG[i - S] || tmpG[i + S]) {
            mainG[i] = oc;
            if (prevM) dep[i] = Math.max(dep[i], -1e8);
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmpG[i]) {
        mainG[i] = tmpG[i];
        if (prevM) dep[i] = tmpD[i];
      }
    }
  }
  function flush(ol) {
    outG.set(mainG);
    const oc = ol === undefined ? 1 : ol;
    if (oc > 0) {
      for (let y = 1; y < S - 1; y++) {
        const row = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = row + x;
          if (mainG[i]) continue;
          if (mainG[i - 1] || mainG[i + 1] || mainG[i - S] || mainG[i + S]) outG[i] = oc;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = outG[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function inRR(u, v, u0, v0, w, h, r) {
    if (u < u0 || v < v0 || u >= u0 + w || v >= v0 + h) return false;
    const dx = Math.max(u0 + r - u, 0, u - (u0 + w - 1 - r));
    const dy = Math.max(v0 + r - v, 0, v - (v0 + h - 1 - r));
    return dx * dx + dy * dy <= r * r + 0.35;
  }
  function iso(ox, oy, x, y, z) {
    return [ox + x - y, oy + Math.floor((x + y) * 0.5) - z];
  }
  // Exact 2:1 iso box with crisp top (bright), left (+y, lit), right (+x, dark) faces
  function isoBox(ox, oy, x0, y0, z0, x1, y1, z1, cTop, cLeft, cRight, cEdgeHi) {
    const ix0 = Math.round(x0), iy0 = Math.round(y0), iz0 = Math.round(z0);
    const ix1 = Math.round(x1), iy1 = Math.round(y1), iz1 = Math.round(z1);
    const dxMin = Math.floor(ix0 - iy1 - 1), dxMax = Math.ceil(ix1 - iy0 + 1);
    // Top face (z = iz1)
    const tyMin = Math.floor(oy + (ix0 + iy0) * 0.5 - iz1 - 1);
    const tyMax = Math.ceil(oy + (ix1 + iy1) * 0.5 - iz1 + 1);
    for (let sy = tyMin; sy <= tyMax; sy++) {
      for (let sx = ox + dxMin; sx <= ox + dxMax; sx++) {
        const dx = sx - ox, dy = sy - (oy - iz1);
        const x = dy + dx * 0.5, y = dy - dx * 0.5;
        if (x >= ix0 - 0.01 && x <= ix1 + 0.01 && y >= iy0 - 0.01 && y <= iy1 + 0.01) {
          let c = typeof cTop === "function" ? cTop(x, y) : cTop;
          if (cEdgeHi && (x < ix0 + 1.1 || y < iy0 + 1.1)) c = cEdgeHi;
          if (c) pxd(sx, sy, c, x + y + iz1);
        }
      }
    }
    // Left-front face (y = iy1)
    const lxMin = ox + ix0 - iy1, lxMax = ox + ix1 - iy1;
    for (let sx = lxMin; sx <= lxMax; sx++) {
      const x = sx - ox + iy1;
      const syTop = Math.floor(oy + (x + iy1) * 0.5 - iz1);
      const syBot = Math.floor(oy + (x + iy1) * 0.5 - iz0);
      for (let sy = syTop; sy <= syBot; sy++) {
        const z = oy + Math.floor((x + iy1) * 0.5) - sy;
        const c = typeof cLeft === "function" ? cLeft(x, z) : cLeft;
        if (c) pxd(sx, sy, c, x + iy1 + z + 0.1);
      }
    }
    // Right-front face (x = ix1)
    const rxMin = ox + ix1 - iy1, rxMax = ox + ix1 - iy0;
    for (let sx = rxMin; sx <= rxMax; sx++) {
      const y = ox + ix1 - sx;
      const syTop = Math.floor(oy + (ix1 + y) * 0.5 - iz1);
      const syBot = Math.floor(oy + (ix1 + y) * 0.5 - iz0);
      for (let sy = syTop; sy <= syBot; sy++) {
        const z = oy + Math.floor((ix1 + y) * 0.5) - sy;
        const c = typeof cRight === "function" ? cRight(y, z) : cRight;
        if (c) pxd(sx, sy, c, ix1 + y + z + 0.15);
      }
    }
  }
  // Upright 2:1 extruded slab facing down-left (front face in (u, v) where u=x left->right, v=0..h top->bottom, extrudes thick px up-right)
  function slabY(ox, oy, w, h, thick, maskFn, frontFn, topCol, sideCol, midCol, innerBevel) {
    const m = new Uint8Array(w * h);
    for (let v = 0; v < h; v++) {
      for (let u = 0; u < w; u++) {
        if (maskFn(u, v)) m[v * w + u] = 1;
      }
    }
    const at = (u, v) => (u >= 0 && u < w && v >= 0 && v < h && m[v * w + u]) ? 1 : 0;
    const cls = new Uint8Array(w * h);
    for (let v = 0; v < h; v++) {
      for (let u = 0; u < w; u++) {
        if (!m[v * w + u]) continue;
        const up = at(u, v - 1), rt = at(u + 1, v);
        if (!up && rt) cls[v * w + u] = 1; // top
        else if (up && !rt) cls[v * w + u] = 2; // right side
        else if (!up && !rt) {
          const lf = at(u - 1, v), dn = at(u, v + 1);
          cls[v * w + u] = (lf && !dn) ? 1 : (dn && !lf) ? 2 : 3;
        } else {
          cls[v * w + u] = (!at(u + 1, v - 1)) ? 3 : 2;
        }
      }
    }
    const T = Math.max(0, Math.round(thick));
    for (let d = T; d >= 1; d--) {
      for (let v = 0; v < h; v++) {
        for (let u = 0; u < w; u++) {
          const k = cls[v * w + u];
          if (!k) continue;
          const sx = ox + u + d;
          const sy = oy + Math.floor((u - d) * 0.5) + v;
          let c = k === 1 ? topCol : k === 2 ? sideCol : (midCol || topCol);
          if (innerBevel && d === 1 && k === 1) c = innerBevel;
          if (typeof c === "function") c = c(u, v, d, k);
          if (c) px(sx, sy, c);
        }
      }
    }
    for (let v = 0; v < h; v++) {
      for (let u = 0; u < w; u++) {
        if (!m[v * w + u]) continue;
        const sx = ox + u;
        const sy = oy + Math.floor(u * 0.5) + v;
        const c = frontFn(u, v, at);
        if (c) px(sx, sy, c);
      }
    }
  }
  // Flat 2:1 extruded slab lying on tabletop (front walls extrude downward by thick px; top face at top!)
  function slabZ(ox, oy, w, h, thick, maskFn, topFn, leftWallCol, rightWallCol) {
    const T = Math.max(0, Math.round(thick));
    const m = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (maskFn(x, y)) m[y * w + x] = 1;
      }
    }
    const at = (x, y) => (x >= 0 && x < w && y >= 0 && y < h && m[y * w + x]) ? 1 : 0;
    const dxMin = -h - 1, dxMax = w + 1;
    const dyMin = -1, dyMax = Math.ceil((w + h) * 0.5) + 1;
    // Extrude walls bottom-to-top, then top face
    for (let k = T; k >= 1; k--) {
      for (let sy = oy + dyMin; sy <= oy + dyMax; sy++) {
        for (let sx = ox + dxMin; sx <= ox + dxMax; sx++) {
          const dx = sx - ox, dy = sy - oy;
          const x = dy + dx * 0.5, y = dy - dx * 0.5;
          const xi = Math.round(x), yi = Math.round(y);
          if (!at(xi, yi)) continue;
          const fL = !at(xi, yi + 1);
          const fR = !at(xi + 1, yi);
          let c = 0;
          if (fR && !fL) c = typeof rightWallCol === "function" ? rightWallCol(xi, yi, k) : rightWallCol;
          else if (fL && !fR) c = typeof leftWallCol === "function" ? leftWallCol(xi, yi, k) : leftWallCol;
          else c = typeof rightWallCol === "function" ? rightWallCol(xi, yi, k) : rightWallCol;
          if (c) px(sx, sy + k, c);
        }
      }
    }
    for (let sy = oy + dyMin; sy <= oy + dyMax; sy++) {
      for (let sx = ox + dxMin; sx <= ox + dxMax; sx++) {
        const dx = sx - ox, dy = sy - oy;
        const x = dy + dx * 0.5, y = dy - dx * 0.5;
        const xi = Math.round(x), yi = Math.round(y);
        if (!at(xi, yi)) continue;
        const c = topFn(xi, yi, at);
        if (c) px(sx, sy, c);
      }
    }
  }
  function disc2d(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = (i - cx) / rx, dy = (j - cy) / ry;
        if (dx * dx + dy * dy <= 1.0) px(i, j, c);
      }
    }
  }
  function line2d(x0, y0, x1, y1, c, rad) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    const r = rad || 0;
    while (true) {
      if (r <= 0) px(x0, y0, c);
      else disc2d(x0, y0, r, r, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function sphere3d(cx, cy, r, cSh, cMid, cHi, cSpec, dv) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = (i - cx) / r, dy = (j - cy) / r;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1.0) continue;
        const ld = (dx + 0.36) * (dx + 0.36) + (dy + 0.40) * (dy + 0.40);
        let c = cMid;
        if (d2 > 0.56 && dx + dy > 0.14) c = cSh;
        else if (ld < 0.14 && cSpec) c = cSpec;
        else if (ld < 0.44 && cHi) c = cHi;
        if (dv !== undefined) pxd(i, j, c, dv);
        else px(i, j, c);
      }
    }
  }
  function poly2d(pts, c) {
    let minY = S, maxY = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    const y0 = Math.max(2, Math.floor(minY)), y1 = Math.min(S - 3, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k < xs.length; k += 2) {
        const xa = Math.ceil(xs[k]), xb = Math.floor(xs[k + 1]);
        for (let x = xa; x <= xb; x++) px(x, y, c);
      }
    }
  }
  // 2D star mask for extruded 3D 4-point star
  function star4Mask(u, v, cx, cy, r, w) {
    const dx = Math.abs(u - cx), dy = Math.abs(v - cy);
    if (dx > r || dy > r) return false;
    return (dx / r + dy / w <= 0.98) || (dy / r + dx / w <= 0.98);
  }
  // Vertical 3D cylinder (bright top ellipse, shaded side curved left->right)
  function cylZ(cx, cyBot, h, rx, ry, cTop, cTopHi, cWallFn, seamColor) {
    const cyTop = cyBot - h;
    for (let y = Math.floor(cyTop); y <= Math.ceil(cyBot + ry); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx;
        if (Math.abs(u) > 1.0) continue;
        const botArc = cyBot + Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        if (y > botArc) continue;
        const topArc = cyTop + Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        if (y >= topArc) {
          let c = cWallFn(u, y - topArc, h);
          if (seamColor && Math.abs(y - topArc) < 0.9) c = seamColor;
          if (c) px(x, y, c);
        }
      }
    }
    for (let y = Math.floor(cyTop - ry - 1); y <= Math.ceil(cyTop + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cyTop) / ry;
        const rr = u * u + v * v;
        if (rr > 1.0) continue;
        let c = (u < -0.1 && v < 0.1 && rr < 0.55) ? cTopHi : cTop;
        if (c) px(x, y, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    clear();

    let drop = 0, flash = false;
    if (u < 0.36) drop = ease(u / 0.36) * 20;
    else if (u < 0.58) { drop = 20; flash = true; }
    else if (u < 0.84) drop = 20 - ease((u - 0.58) / 0.26) * 20;

    const ox = 40, oy = 48;
    // Back open flaps & dark interior cavity of true 3D iso cube box
    layer(() => {
      poly2d([iso(ox, oy, -12, -12, 13), iso(ox, oy, 12, -12, 13), iso(ox, oy, 12, -19, 20), iso(ox, oy, -12, -19, 20)], flash ? 7 : 6);
      poly2d([iso(ox, oy, 12, -12, 13), iso(ox, oy, 12, 12, 13), iso(ox, oy, 19, 12, 20), iso(ox, oy, 19, -12, 20)], flash ? 5 : 4);
      poly2d([iso(ox, oy, -12, -12, 13), iso(ox, oy, 12, -12, 13), iso(ox, oy, 12, 12, 13), iso(ox, oy, -12, 12, 13)], 8);
    }, 1);

    // Chunky extruded vivid cyan downward 3D arrow dropping into box!
    const ay = Math.round(10 + drop);
    const clipY = 45;
    const aMask = (i, j) => {
      const sy = ay + j + Math.floor(i * 0.5);
      if (sy > clipY) return false;
      if (j < 10 && i >= 6 && i <= 14) return true;
      if (j >= 9 && j <= 18) return Math.abs(i - 10) <= Math.max(0, (18 - j) * 1.15);
      return false;
    };
    layer(() => {
      slabY(30, ay, 21, 19, 4, aMask,
        (i, j) => (j <= 1 ? 11 : i >= 13 ? 9 : 10),
        11, 9, 10, 12
      );
    }, 1);

    // Front 3D cube body faces + open front flaps folded outward!
    layer(() => {
      const cL = flash ? 5 : 4;
      const cR = flash ? 4 : 3;
      poly2d([iso(ox, oy, -12, 12, 13), iso(ox, oy, 12, 12, 13), iso(ox, oy, 12, 12, -8), iso(ox, oy, -12, 12, -8)], cL);
      poly2d([iso(ox, oy, 12, 12, 13), iso(ox, oy, 12, -12, 13), iso(ox, oy, 12, -12, -8), iso(ox, oy, 12, 12, -8)], cR);
      line2d(...iso(ox, oy, 12, 12, 13), ...iso(ox, oy, 12, 12, -8), flash ? 12 : 6, 1.0);
      line2d(...iso(ox, oy, -12, 12, 13), ...iso(ox, oy, 12, 12, 13), flash ? 12 : 5, 0.5);
      poly2d([iso(ox, oy, -12, 12, 13), iso(ox, oy, 12, 12, 13), iso(ox, oy, 12, 19, 9), iso(ox, oy, -12, 19, 9)], flash ? 12 : 7);
      poly2d([iso(ox, oy, 12, 12, 13), iso(ox, oy, 12, -12, 13), iso(ox, oy, 19, -12, 9), iso(ox, oy, 19, 12, 9)], flash ? 7 : 6);
      if (flash) {
        px(16, 46, 12); px(64, 46, 12); px(40, 18, 11);
      }
    }, 1);

    flush(1);
    return canvas;
  };
})();
return package_registry_iso;
},
function(){
const edge_cdn_iso = (() => {
  const PAL = [
    [0,0,0],
    [20,18,40],     // 1 outline
    [18,64,162],    // 2 ocean dark
    [40,130,238],   // 3 ocean mid
    [102,196,255],  // 4 ocean bright
    [186,238,255],  // 5 latitude glow
    [38,184,120],   // 6 land mid
    [98,228,160],   // 7 land hi
    [22,126,174],   // 8 node dark
    [60,202,248],   // 9 node mid
    [255,255,255]   // 10 white pulse/spec
  ];
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const mainG = new Uint8Array(S * S);
  const tmpG = new Uint8Array(S * S);
  const outG = new Uint8Array(S * S);
  const dep = new Float32Array(S * S);
  const tmpD = new Float32Array(S * S);
  let g = mainG;
  let dBuf = dep;
  let useDepth = false;

  function clear() {
    mainG.fill(0);
    dep.fill(-1e9);
    g = mainG;
    dBuf = dep;
    useDepth = false;
  }
  function px(x, y, c, z) {
    const xi = Math.round(x), yi = Math.round(y);
    if (c <= 0 || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (useDepth) {
      const dv = z === undefined ? 0 : z;
      if (dv < dBuf[i]) return;
      dBuf[i] = dv;
    }
    g[i] = c;
  }
  function pxd(x, y, c, dv) {
    const xi = Math.round(x), yi = Math.round(y);
    if (c <= 0 || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (dv < dBuf[i]) return;
    dBuf[i] = dv;
    g[i] = c;
  }
  function layer(fn, ol, depthMode) {
    tmpG.fill(0);
    tmpD.fill(-1e9);
    const prevG = g, prevD = dBuf, prevM = useDepth;
    g = tmpG; dBuf = tmpD; useDepth = !!depthMode;
    fn();
    g = prevG; dBuf = prevD; useDepth = prevM;
    const oc = ol === undefined ? 1 : ol;
    if (oc > 0) {
      for (let y = 1; y < S - 1; y++) {
        const row = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = row + x;
          if (tmpG[i]) continue;
          if (tmpG[i - 1] || tmpG[i + 1] || tmpG[i - S] || tmpG[i + S]) {
            mainG[i] = oc;
            if (prevM) dep[i] = Math.max(dep[i], -1e8);
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmpG[i]) {
        mainG[i] = tmpG[i];
        if (prevM) dep[i] = tmpD[i];
      }
    }
  }
  function flush(ol) {
    outG.set(mainG);
    const oc = ol === undefined ? 1 : ol;
    if (oc > 0) {
      for (let y = 1; y < S - 1; y++) {
        const row = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = row + x;
          if (mainG[i]) continue;
          if (mainG[i - 1] || mainG[i + 1] || mainG[i - S] || mainG[i + S]) outG[i] = oc;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = outG[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function inRR(u, v, u0, v0, w, h, r) {
    if (u < u0 || v < v0 || u >= u0 + w || v >= v0 + h) return false;
    const dx = Math.max(u0 + r - u, 0, u - (u0 + w - 1 - r));
    const dy = Math.max(v0 + r - v, 0, v - (v0 + h - 1 - r));
    return dx * dx + dy * dy <= r * r + 0.35;
  }
  function iso(ox, oy, x, y, z) {
    return [ox + x - y, oy + Math.floor((x + y) * 0.5) - z];
  }
  // Exact 2:1 iso box with crisp top (bright), left (+y, lit), right (+x, dark) faces
  function isoBox(ox, oy, x0, y0, z0, x1, y1, z1, cTop, cLeft, cRight, cEdgeHi) {
    const ix0 = Math.round(x0), iy0 = Math.round(y0), iz0 = Math.round(z0);
    const ix1 = Math.round(x1), iy1 = Math.round(y1), iz1 = Math.round(z1);
    const dxMin = Math.floor(ix0 - iy1 - 1), dxMax = Math.ceil(ix1 - iy0 + 1);
    // Top face (z = iz1)
    const tyMin = Math.floor(oy + (ix0 + iy0) * 0.5 - iz1 - 1);
    const tyMax = Math.ceil(oy + (ix1 + iy1) * 0.5 - iz1 + 1);
    for (let sy = tyMin; sy <= tyMax; sy++) {
      for (let sx = ox + dxMin; sx <= ox + dxMax; sx++) {
        const dx = sx - ox, dy = sy - (oy - iz1);
        const x = dy + dx * 0.5, y = dy - dx * 0.5;
        if (x >= ix0 - 0.01 && x <= ix1 + 0.01 && y >= iy0 - 0.01 && y <= iy1 + 0.01) {
          let c = typeof cTop === "function" ? cTop(x, y) : cTop;
          if (cEdgeHi && (x < ix0 + 1.1 || y < iy0 + 1.1)) c = cEdgeHi;
          if (c) pxd(sx, sy, c, x + y + iz1);
        }
      }
    }
    // Left-front face (y = iy1)
    const lxMin = ox + ix0 - iy1, lxMax = ox + ix1 - iy1;
    for (let sx = lxMin; sx <= lxMax; sx++) {
      const x = sx - ox + iy1;
      const syTop = Math.floor(oy + (x + iy1) * 0.5 - iz1);
      const syBot = Math.floor(oy + (x + iy1) * 0.5 - iz0);
      for (let sy = syTop; sy <= syBot; sy++) {
        const z = oy + Math.floor((x + iy1) * 0.5) - sy;
        const c = typeof cLeft === "function" ? cLeft(x, z) : cLeft;
        if (c) pxd(sx, sy, c, x + iy1 + z + 0.1);
      }
    }
    // Right-front face (x = ix1)
    const rxMin = ox + ix1 - iy1, rxMax = ox + ix1 - iy0;
    for (let sx = rxMin; sx <= rxMax; sx++) {
      const y = ox + ix1 - sx;
      const syTop = Math.floor(oy + (ix1 + y) * 0.5 - iz1);
      const syBot = Math.floor(oy + (ix1 + y) * 0.5 - iz0);
      for (let sy = syTop; sy <= syBot; sy++) {
        const z = oy + Math.floor((ix1 + y) * 0.5) - sy;
        const c = typeof cRight === "function" ? cRight(y, z) : cRight;
        if (c) pxd(sx, sy, c, ix1 + y + z + 0.15);
      }
    }
  }
  // Upright 2:1 extruded slab facing down-left (front face in (u, v) where u=x left->right, v=0..h top->bottom, extrudes thick px up-right)
  function slabY(ox, oy, w, h, thick, maskFn, frontFn, topCol, sideCol, midCol, innerBevel) {
    const m = new Uint8Array(w * h);
    for (let v = 0; v < h; v++) {
      for (let u = 0; u < w; u++) {
        if (maskFn(u, v)) m[v * w + u] = 1;
      }
    }
    const at = (u, v) => (u >= 0 && u < w && v >= 0 && v < h && m[v * w + u]) ? 1 : 0;
    const cls = new Uint8Array(w * h);
    for (let v = 0; v < h; v++) {
      for (let u = 0; u < w; u++) {
        if (!m[v * w + u]) continue;
        const up = at(u, v - 1), rt = at(u + 1, v);
        if (!up && rt) cls[v * w + u] = 1; // top
        else if (up && !rt) cls[v * w + u] = 2; // right side
        else if (!up && !rt) {
          const lf = at(u - 1, v), dn = at(u, v + 1);
          cls[v * w + u] = (lf && !dn) ? 1 : (dn && !lf) ? 2 : 3;
        } else {
          cls[v * w + u] = (!at(u + 1, v - 1)) ? 3 : 2;
        }
      }
    }
    const T = Math.max(0, Math.round(thick));
    for (let d = T; d >= 1; d--) {
      for (let v = 0; v < h; v++) {
        for (let u = 0; u < w; u++) {
          const k = cls[v * w + u];
          if (!k) continue;
          const sx = ox + u + d;
          const sy = oy + Math.floor((u - d) * 0.5) + v;
          let c = k === 1 ? topCol : k === 2 ? sideCol : (midCol || topCol);
          if (innerBevel && d === 1 && k === 1) c = innerBevel;
          if (typeof c === "function") c = c(u, v, d, k);
          if (c) px(sx, sy, c);
        }
      }
    }
    for (let v = 0; v < h; v++) {
      for (let u = 0; u < w; u++) {
        if (!m[v * w + u]) continue;
        const sx = ox + u;
        const sy = oy + Math.floor(u * 0.5) + v;
        const c = frontFn(u, v, at);
        if (c) px(sx, sy, c);
      }
    }
  }
  // Flat 2:1 extruded slab lying on tabletop (front walls extrude downward by thick px; top face at top!)
  function slabZ(ox, oy, w, h, thick, maskFn, topFn, leftWallCol, rightWallCol) {
    const T = Math.max(0, Math.round(thick));
    const m = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (maskFn(x, y)) m[y * w + x] = 1;
      }
    }
    const at = (x, y) => (x >= 0 && x < w && y >= 0 && y < h && m[y * w + x]) ? 1 : 0;
    const dxMin = -h - 1, dxMax = w + 1;
    const dyMin = -1, dyMax = Math.ceil((w + h) * 0.5) + 1;
    // Extrude walls bottom-to-top, then top face
    for (let k = T; k >= 1; k--) {
      for (let sy = oy + dyMin; sy <= oy + dyMax; sy++) {
        for (let sx = ox + dxMin; sx <= ox + dxMax; sx++) {
          const dx = sx - ox, dy = sy - oy;
          const x = dy + dx * 0.5, y = dy - dx * 0.5;
          const xi = Math.round(x), yi = Math.round(y);
          if (!at(xi, yi)) continue;
          const fL = !at(xi, yi + 1);
          const fR = !at(xi + 1, yi);
          let c = 0;
          if (fR && !fL) c = typeof rightWallCol === "function" ? rightWallCol(xi, yi, k) : rightWallCol;
          else if (fL && !fR) c = typeof leftWallCol === "function" ? leftWallCol(xi, yi, k) : leftWallCol;
          else c = typeof rightWallCol === "function" ? rightWallCol(xi, yi, k) : rightWallCol;
          if (c) px(sx, sy + k, c);
        }
      }
    }
    for (let sy = oy + dyMin; sy <= oy + dyMax; sy++) {
      for (let sx = ox + dxMin; sx <= ox + dxMax; sx++) {
        const dx = sx - ox, dy = sy - oy;
        const x = dy + dx * 0.5, y = dy - dx * 0.5;
        const xi = Math.round(x), yi = Math.round(y);
        if (!at(xi, yi)) continue;
        const c = topFn(xi, yi, at);
        if (c) px(sx, sy, c);
      }
    }
  }
  function disc2d(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = (i - cx) / rx, dy = (j - cy) / ry;
        if (dx * dx + dy * dy <= 1.0) px(i, j, c);
      }
    }
  }
  function line2d(x0, y0, x1, y1, c, rad) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    const r = rad || 0;
    while (true) {
      if (r <= 0) px(x0, y0, c);
      else disc2d(x0, y0, r, r, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function sphere3d(cx, cy, r, cSh, cMid, cHi, cSpec, dv) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = (i - cx) / r, dy = (j - cy) / r;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1.0) continue;
        const ld = (dx + 0.36) * (dx + 0.36) + (dy + 0.40) * (dy + 0.40);
        let c = cMid;
        if (d2 > 0.56 && dx + dy > 0.14) c = cSh;
        else if (ld < 0.14 && cSpec) c = cSpec;
        else if (ld < 0.44 && cHi) c = cHi;
        if (dv !== undefined) pxd(i, j, c, dv);
        else px(i, j, c);
      }
    }
  }
  function poly2d(pts, c) {
    let minY = S, maxY = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    const y0 = Math.max(2, Math.floor(minY)), y1 = Math.min(S - 3, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k < xs.length; k += 2) {
        const xa = Math.ceil(xs[k]), xb = Math.floor(xs[k + 1]);
        for (let x = xa; x <= xb; x++) px(x, y, c);
      }
    }
  }
  // 2D star mask for extruded 3D 4-point star
  function star4Mask(u, v, cx, cy, r, w) {
    const dx = Math.abs(u - cx), dy = Math.abs(v - cy);
    if (dx > r || dy > r) return false;
    return (dx / r + dy / w <= 0.98) || (dy / r + dx / w <= 0.98);
  }
  // Vertical 3D cylinder (bright top ellipse, shaded side curved left->right)
  function cylZ(cx, cyBot, h, rx, ry, cTop, cTopHi, cWallFn, seamColor) {
    const cyTop = cyBot - h;
    for (let y = Math.floor(cyTop); y <= Math.ceil(cyBot + ry); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx;
        if (Math.abs(u) > 1.0) continue;
        const botArc = cyBot + Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        if (y > botArc) continue;
        const topArc = cyTop + Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        if (y >= topArc) {
          let c = cWallFn(u, y - topArc, h);
          if (seamColor && Math.abs(y - topArc) < 0.9) c = seamColor;
          if (c) px(x, y, c);
        }
      }
    }
    for (let y = Math.floor(cyTop - ry - 1); y <= Math.ceil(cyTop + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cyTop) / ry;
        const rr = u * u + v * v;
        if (rr > 1.0) continue;
        let c = (u < -0.1 && v < 0.1 && rr < 0.55) ? cTopHi : cTop;
        if (c) px(x, y, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    clear();

    const cx = 40, cy = 40;
    // 4 edge nodes positioned in 2:1 isometric diamond orbital plane
    const nodes = [[14, 30], [40, 17], [66, 30], [40, 62]];
    const backNodes = [nodes[0], nodes[1], nodes[2]];
    const sigT = u < 0.55 ? u / 0.55 : -1;
    const hitFlash = u >= 0.50 && u < 0.78;

    // 3D radial beams from globe center to 4 edge nodes
    for (const [nx, ny] of nodes) {
      line2d(cx, cy, nx, ny, 1, 1.8);
      line2d(cx, cy, nx, ny, hitFlash ? 5 : 8, 0.7);
      if (sigT >= 0) {
        const sx = Math.round(cx + (nx - cx) * (0.28 + sigT * 0.72));
        const sy = Math.round(cy + (ny - cy) * (0.28 + sigT * 0.72));
        disc2d(sx, sy, 2.5, 2.5, 5);
        px(sx, sy, 10);
      }
    }

    // Back 3 cyan nodes
    for (const [nx, ny] of backNodes) {
      layer(() => {
        if (hitFlash) sphere3d(nx, ny, 6.2, 9, 5, 10, 10);
        else sphere3d(nx, ny, 5.4, 8, 9, 5, 10);
      }, 1);
    }

    // Central glossy 3D blue globe sphere with continents & latitude bands
    layer(() => {
      sphere3d(cx, cy, 15.5, 2, 3, 4, 5);
      for (let a = -Math.PI * 0.44; a <= Math.PI * 0.44; a += 0.1) {
        px(cx + Math.round(Math.sin(a) * 13.8), cy - 4 + Math.round(Math.cos(a) * 2.5), 5);
        px(cx + Math.round(Math.sin(a) * 13.8), cy + 5 + Math.round(Math.cos(a) * 2.5), 2);
        px(cx + Math.round(Math.sin(a) * 6.0), cy + Math.round(Math.cos(a) * 13.8), 5);
      }
      for (const [gx, gy, rx, ry] of [[35, 36, 4.8, 3.6], [45, 43, 4.2, 3.2], [38, 46, 2.8, 2.2]]) {
        disc2d(gx, gy, rx, ry, 6);
        disc2d(gx - 1, gy - 1, rx * 0.55, ry * 0.5, 7);
      }
      line2d(30, 32, 34, 28, 10, 0);
      px(29, 34, 10);
    }, 1);

    // Front-bottom cyan node
    layer(() => {
      const [nx, ny] = nodes[3];
      if (hitFlash) sphere3d(nx, ny, 6.6, 9, 5, 10, 10);
      else sphere3d(nx, ny, 5.8, 8, 9, 5, 10);
    }, 1);

    flush(1);
    return canvas;
  };
})();
return edge_cdn_iso;
},
function(){
const feature_flag_iso = (() => {
  const PAL = [
    [0,0,0],
    [22,18,38],     // 1 outline
    [70,82,106],    // 2 gray off dark
    [112,126,154],  // 3 gray off mid
    [164,178,206],  // 4 gray off bright
    [16,102,64],    // 5 green on dark
    [42,196,112],   // 6 green on mid
    [130,244,174],  // 7 green on bright
    [206,218,238],  // 8 knob/pole shaded
    [255,255,255],  // 9 pure white
    [176,188,214]   // 10 pole mid
  ];
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const mainG = new Uint8Array(S * S);
  const tmpG = new Uint8Array(S * S);
  const outG = new Uint8Array(S * S);
  const dep = new Float32Array(S * S);
  const tmpD = new Float32Array(S * S);
  let g = mainG;
  let dBuf = dep;
  let useDepth = false;

  function clear() {
    mainG.fill(0);
    dep.fill(-1e9);
    g = mainG;
    dBuf = dep;
    useDepth = false;
  }
  function px(x, y, c, z) {
    const xi = Math.round(x), yi = Math.round(y);
    if (c <= 0 || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (useDepth) {
      const dv = z === undefined ? 0 : z;
      if (dv < dBuf[i]) return;
      dBuf[i] = dv;
    }
    g[i] = c;
  }
  function pxd(x, y, c, dv) {
    const xi = Math.round(x), yi = Math.round(y);
    if (c <= 0 || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (dv < dBuf[i]) return;
    dBuf[i] = dv;
    g[i] = c;
  }
  function layer(fn, ol, depthMode) {
    tmpG.fill(0);
    tmpD.fill(-1e9);
    const prevG = g, prevD = dBuf, prevM = useDepth;
    g = tmpG; dBuf = tmpD; useDepth = !!depthMode;
    fn();
    g = prevG; dBuf = prevD; useDepth = prevM;
    const oc = ol === undefined ? 1 : ol;
    if (oc > 0) {
      for (let y = 1; y < S - 1; y++) {
        const row = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = row + x;
          if (tmpG[i]) continue;
          if (tmpG[i - 1] || tmpG[i + 1] || tmpG[i - S] || tmpG[i + S]) {
            mainG[i] = oc;
            if (prevM) dep[i] = Math.max(dep[i], -1e8);
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmpG[i]) {
        mainG[i] = tmpG[i];
        if (prevM) dep[i] = tmpD[i];
      }
    }
  }
  function flush(ol) {
    outG.set(mainG);
    const oc = ol === undefined ? 1 : ol;
    if (oc > 0) {
      for (let y = 1; y < S - 1; y++) {
        const row = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = row + x;
          if (mainG[i]) continue;
          if (mainG[i - 1] || mainG[i + 1] || mainG[i - S] || mainG[i + S]) outG[i] = oc;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = outG[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function inRR(u, v, u0, v0, w, h, r) {
    if (u < u0 || v < v0 || u >= u0 + w || v >= v0 + h) return false;
    const dx = Math.max(u0 + r - u, 0, u - (u0 + w - 1 - r));
    const dy = Math.max(v0 + r - v, 0, v - (v0 + h - 1 - r));
    return dx * dx + dy * dy <= r * r + 0.35;
  }
  function iso(ox, oy, x, y, z) {
    return [ox + x - y, oy + Math.floor((x + y) * 0.5) - z];
  }
  // Exact 2:1 iso box with crisp top (bright), left (+y, lit), right (+x, dark) faces
  function isoBox(ox, oy, x0, y0, z0, x1, y1, z1, cTop, cLeft, cRight, cEdgeHi) {
    const ix0 = Math.round(x0), iy0 = Math.round(y0), iz0 = Math.round(z0);
    const ix1 = Math.round(x1), iy1 = Math.round(y1), iz1 = Math.round(z1);
    const dxMin = Math.floor(ix0 - iy1 - 1), dxMax = Math.ceil(ix1 - iy0 + 1);
    // Top face (z = iz1)
    const tyMin = Math.floor(oy + (ix0 + iy0) * 0.5 - iz1 - 1);
    const tyMax = Math.ceil(oy + (ix1 + iy1) * 0.5 - iz1 + 1);
    for (let sy = tyMin; sy <= tyMax; sy++) {
      for (let sx = ox + dxMin; sx <= ox + dxMax; sx++) {
        const dx = sx - ox, dy = sy - (oy - iz1);
        const x = dy + dx * 0.5, y = dy - dx * 0.5;
        if (x >= ix0 - 0.01 && x <= ix1 + 0.01 && y >= iy0 - 0.01 && y <= iy1 + 0.01) {
          let c = typeof cTop === "function" ? cTop(x, y) : cTop;
          if (cEdgeHi && (x < ix0 + 1.1 || y < iy0 + 1.1)) c = cEdgeHi;
          if (c) pxd(sx, sy, c, x + y + iz1);
        }
      }
    }
    // Left-front face (y = iy1)
    const lxMin = ox + ix0 - iy1, lxMax = ox + ix1 - iy1;
    for (let sx = lxMin; sx <= lxMax; sx++) {
      const x = sx - ox + iy1;
      const syTop = Math.floor(oy + (x + iy1) * 0.5 - iz1);
      const syBot = Math.floor(oy + (x + iy1) * 0.5 - iz0);
      for (let sy = syTop; sy <= syBot; sy++) {
        const z = oy + Math.floor((x + iy1) * 0.5) - sy;
        const c = typeof cLeft === "function" ? cLeft(x, z) : cLeft;
        if (c) pxd(sx, sy, c, x + iy1 + z + 0.1);
      }
    }
    // Right-front face (x = ix1)
    const rxMin = ox + ix1 - iy1, rxMax = ox + ix1 - iy0;
    for (let sx = rxMin; sx <= rxMax; sx++) {
      const y = ox + ix1 - sx;
      const syTop = Math.floor(oy + (ix1 + y) * 0.5 - iz1);
      const syBot = Math.floor(oy + (ix1 + y) * 0.5 - iz0);
      for (let sy = syTop; sy <= syBot; sy++) {
        const z = oy + Math.floor((ix1 + y) * 0.5) - sy;
        const c = typeof cRight === "function" ? cRight(y, z) : cRight;
        if (c) pxd(sx, sy, c, ix1 + y + z + 0.15);
      }
    }
  }
  // Upright 2:1 extruded slab facing down-left (front face in (u, v) where u=x left->right, v=0..h top->bottom, extrudes thick px up-right)
  function slabY(ox, oy, w, h, thick, maskFn, frontFn, topCol, sideCol, midCol, innerBevel) {
    const m = new Uint8Array(w * h);
    for (let v = 0; v < h; v++) {
      for (let u = 0; u < w; u++) {
        if (maskFn(u, v)) m[v * w + u] = 1;
      }
    }
    const at = (u, v) => (u >= 0 && u < w && v >= 0 && v < h && m[v * w + u]) ? 1 : 0;
    const cls = new Uint8Array(w * h);
    for (let v = 0; v < h; v++) {
      for (let u = 0; u < w; u++) {
        if (!m[v * w + u]) continue;
        const up = at(u, v - 1), rt = at(u + 1, v);
        if (!up && rt) cls[v * w + u] = 1; // top
        else if (up && !rt) cls[v * w + u] = 2; // right side
        else if (!up && !rt) {
          const lf = at(u - 1, v), dn = at(u, v + 1);
          cls[v * w + u] = (lf && !dn) ? 1 : (dn && !lf) ? 2 : 3;
        } else {
          cls[v * w + u] = (!at(u + 1, v - 1)) ? 3 : 2;
        }
      }
    }
    const T = Math.max(0, Math.round(thick));
    for (let d = T; d >= 1; d--) {
      for (let v = 0; v < h; v++) {
        for (let u = 0; u < w; u++) {
          const k = cls[v * w + u];
          if (!k) continue;
          const sx = ox + u + d;
          const sy = oy + Math.floor((u - d) * 0.5) + v;
          let c = k === 1 ? topCol : k === 2 ? sideCol : (midCol || topCol);
          if (innerBevel && d === 1 && k === 1) c = innerBevel;
          if (typeof c === "function") c = c(u, v, d, k);
          if (c) px(sx, sy, c);
        }
      }
    }
    for (let v = 0; v < h; v++) {
      for (let u = 0; u < w; u++) {
        if (!m[v * w + u]) continue;
        const sx = ox + u;
        const sy = oy + Math.floor(u * 0.5) + v;
        const c = frontFn(u, v, at);
        if (c) px(sx, sy, c);
      }
    }
  }
  // Flat 2:1 extruded slab lying on tabletop (front walls extrude downward by thick px; top face at top!)
  function slabZ(ox, oy, w, h, thick, maskFn, topFn, leftWallCol, rightWallCol) {
    const T = Math.max(0, Math.round(thick));
    const m = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (maskFn(x, y)) m[y * w + x] = 1;
      }
    }
    const at = (x, y) => (x >= 0 && x < w && y >= 0 && y < h && m[y * w + x]) ? 1 : 0;
    const dxMin = -h - 1, dxMax = w + 1;
    const dyMin = -1, dyMax = Math.ceil((w + h) * 0.5) + 1;
    // Extrude walls bottom-to-top, then top face
    for (let k = T; k >= 1; k--) {
      for (let sy = oy + dyMin; sy <= oy + dyMax; sy++) {
        for (let sx = ox + dxMin; sx <= ox + dxMax; sx++) {
          const dx = sx - ox, dy = sy - oy;
          const x = dy + dx * 0.5, y = dy - dx * 0.5;
          const xi = Math.round(x), yi = Math.round(y);
          if (!at(xi, yi)) continue;
          const fL = !at(xi, yi + 1);
          const fR = !at(xi + 1, yi);
          let c = 0;
          if (fR && !fL) c = typeof rightWallCol === "function" ? rightWallCol(xi, yi, k) : rightWallCol;
          else if (fL && !fR) c = typeof leftWallCol === "function" ? leftWallCol(xi, yi, k) : leftWallCol;
          else c = typeof rightWallCol === "function" ? rightWallCol(xi, yi, k) : rightWallCol;
          if (c) px(sx, sy + k, c);
        }
      }
    }
    for (let sy = oy + dyMin; sy <= oy + dyMax; sy++) {
      for (let sx = ox + dxMin; sx <= ox + dxMax; sx++) {
        const dx = sx - ox, dy = sy - oy;
        const x = dy + dx * 0.5, y = dy - dx * 0.5;
        const xi = Math.round(x), yi = Math.round(y);
        if (!at(xi, yi)) continue;
        const c = topFn(xi, yi, at);
        if (c) px(sx, sy, c);
      }
    }
  }
  function disc2d(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = (i - cx) / rx, dy = (j - cy) / ry;
        if (dx * dx + dy * dy <= 1.0) px(i, j, c);
      }
    }
  }
  function line2d(x0, y0, x1, y1, c, rad) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    const r = rad || 0;
    while (true) {
      if (r <= 0) px(x0, y0, c);
      else disc2d(x0, y0, r, r, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function sphere3d(cx, cy, r, cSh, cMid, cHi, cSpec, dv) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = (i - cx) / r, dy = (j - cy) / r;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1.0) continue;
        const ld = (dx + 0.36) * (dx + 0.36) + (dy + 0.40) * (dy + 0.40);
        let c = cMid;
        if (d2 > 0.56 && dx + dy > 0.14) c = cSh;
        else if (ld < 0.14 && cSpec) c = cSpec;
        else if (ld < 0.44 && cHi) c = cHi;
        if (dv !== undefined) pxd(i, j, c, dv);
        else px(i, j, c);
      }
    }
  }
  function poly2d(pts, c) {
    let minY = S, maxY = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    const y0 = Math.max(2, Math.floor(minY)), y1 = Math.min(S - 3, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k < xs.length; k += 2) {
        const xa = Math.ceil(xs[k]), xb = Math.floor(xs[k + 1]);
        for (let x = xa; x <= xb; x++) px(x, y, c);
      }
    }
  }
  // 2D star mask for extruded 3D 4-point star
  function star4Mask(u, v, cx, cy, r, w) {
    const dx = Math.abs(u - cx), dy = Math.abs(v - cy);
    if (dx > r || dy > r) return false;
    return (dx / r + dy / w <= 0.98) || (dy / r + dx / w <= 0.98);
  }
  // Vertical 3D cylinder (bright top ellipse, shaded side curved left->right)
  function cylZ(cx, cyBot, h, rx, ry, cTop, cTopHi, cWallFn, seamColor) {
    const cyTop = cyBot - h;
    for (let y = Math.floor(cyTop); y <= Math.ceil(cyBot + ry); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx;
        if (Math.abs(u) > 1.0) continue;
        const botArc = cyBot + Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        if (y > botArc) continue;
        const topArc = cyTop + Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        if (y >= topArc) {
          let c = cWallFn(u, y - topArc, h);
          if (seamColor && Math.abs(y - topArc) < 0.9) c = seamColor;
          if (c) px(x, y, c);
        }
      }
    }
    for (let y = Math.floor(cyTop - ry - 1); y <= Math.ceil(cyTop + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cyTop) / ry;
        const rr = u * u + v * v;
        if (rr > 1.0) continue;
        let c = (u < -0.1 && v < 0.1 && rr < 0.55) ? cTopHi : cTop;
        if (c) px(x, y, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    clear();

    let k = 0;
    if (u < 0.22) k = ease(u / 0.22);
    else if (u < 0.68) k = 1;
    else if (u < 0.90) k = 1 - ease((u - 0.68) / 0.22);
    const isOn = k > 0.55;
    const wave = isOn ? Math.sin(u * Math.PI * 10) * 2.2 : 0;

    // 3D mounting base + vertical flagpole + fluttering pennant flag!
    const fx = 34, fy = 40;
    layer(() => {
      // Base mount cylinder
      cylZ(fx, fy + 2, 5, 6.2, 3.0, 4, 9, (u2) => (u2 < 0 ? 3 : 2));
      // Pole shaft
      for (let y = 14; y <= fy - 1; y++) {
        px(fx - 1, y, 9); px(fx, y, 10); px(fx + 1, y, 8);
      }
      // Finial ball on top
      sphere3d(fx, 13, 2.8, isOn ? 5 : 2, isOn ? 6 : 3, isOn ? 7 : 4, 9);
      // Fluttering 3D extruded pennant flag pointing down-right along 2:1!
      const fc = isOn ? [5, 6, 7] : [2, 3, 4];
      for (let x = 0; x < 24; x++) {
        const wOff = Math.round(wave * (x / 24));
        const slope = Math.floor(x * 0.45);
        const hTop = 16 + slope + wOff;
        const hBot = 30 + slope + wOff - Math.round(x > 16 ? (x - 16) * 0.45 : 0);
        // Back 2px shadow edge for subtle 3D cloth thickness
        px(fx + 2 + x + 1, hTop - 1, fc[2]);
        for (let y = hTop; y <= hBot; y++) {
          let c = fc[1];
          if (y <= hTop + 2) c = fc[2];
          else if (y >= hBot - 2) c = fc[0];
          if (isOn && x === 7 && y >= hTop + 4 && y <= hBot - 4) c = 9;
          px(fx + 2 + x, y, c);
        }
      }
    }, 1);

    // Lower 2:1 flat rounded pill toggle switch track (slabZ lying on tabletop!)
    const tc = isOn ? [5, 6, 7] : [2, 3, 4];
    const tx = 26, ty = 37;
    layer(() => {
      slabZ(tx, ty, 38, 18, 7,
        (x, y) => inRR(x, y, 0, 0, 38, 18, 8.5),
        (x, y) => {
          if (inRR(x, y, 3, 3, 32, 12, 5.5)) {
            return y < 6 ? tc[2] : tc[1];
          }
          return (x < 4 || y < 3) ? tc[2] : tc[0];
        },
        tc[1], tc[0]
      );
      // Sliding glossy white 3D spherical knob along the 2:1 track axis!
      const ku = 10 + k * 18;
      const kx = Math.round(tx + ku - 9);
      const ky = Math.round(ty + (ku + 9) * 0.5) - 4;
      sphere3d(kx, ky, 7.6, 8, 9, 9, 9);
    }, 1);

    flush(1);
    return canvas;
  };
})();
return feature_flag_iso;
},
function(){
const cron_schedule_iso = (() => {
  const PAL = [
    [0,0,0],
    [20,18,40],     // 1 outline
    [18,64,162],    // 2 blue dark side
    [42,126,232],   // 3 blue front mid
    [114,198,255],  // 4 blue top bright
    [224,242,255],  // 5 clock dial face
    [255,255,255],  // 6 pure white pulse
    [18,118,176],   // 7 loop dark side
    [58,198,248],   // 8 loop cyan mid
    [164,238,255]   // 9 loop bright top
  ];
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const mainG = new Uint8Array(S * S);
  const tmpG = new Uint8Array(S * S);
  const outG = new Uint8Array(S * S);
  const dep = new Float32Array(S * S);
  const tmpD = new Float32Array(S * S);
  let g = mainG;
  let dBuf = dep;
  let useDepth = false;

  function clear() {
    mainG.fill(0);
    dep.fill(-1e9);
    g = mainG;
    dBuf = dep;
    useDepth = false;
  }
  function px(x, y, c, z) {
    const xi = Math.round(x), yi = Math.round(y);
    if (c <= 0 || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (useDepth) {
      const dv = z === undefined ? 0 : z;
      if (dv < dBuf[i]) return;
      dBuf[i] = dv;
    }
    g[i] = c;
  }
  function pxd(x, y, c, dv) {
    const xi = Math.round(x), yi = Math.round(y);
    if (c <= 0 || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (dv < dBuf[i]) return;
    dBuf[i] = dv;
    g[i] = c;
  }
  function layer(fn, ol, depthMode) {
    tmpG.fill(0);
    tmpD.fill(-1e9);
    const prevG = g, prevD = dBuf, prevM = useDepth;
    g = tmpG; dBuf = tmpD; useDepth = !!depthMode;
    fn();
    g = prevG; dBuf = prevD; useDepth = prevM;
    const oc = ol === undefined ? 1 : ol;
    if (oc > 0) {
      for (let y = 1; y < S - 1; y++) {
        const row = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = row + x;
          if (tmpG[i]) continue;
          if (tmpG[i - 1] || tmpG[i + 1] || tmpG[i - S] || tmpG[i + S]) {
            mainG[i] = oc;
            if (prevM) dep[i] = Math.max(dep[i], -1e8);
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmpG[i]) {
        mainG[i] = tmpG[i];
        if (prevM) dep[i] = tmpD[i];
      }
    }
  }
  function flush(ol) {
    outG.set(mainG);
    const oc = ol === undefined ? 1 : ol;
    if (oc > 0) {
      for (let y = 1; y < S - 1; y++) {
        const row = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = row + x;
          if (mainG[i]) continue;
          if (mainG[i - 1] || mainG[i + 1] || mainG[i - S] || mainG[i + S]) outG[i] = oc;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = outG[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function inRR(u, v, u0, v0, w, h, r) {
    if (u < u0 || v < v0 || u >= u0 + w || v >= v0 + h) return false;
    const dx = Math.max(u0 + r - u, 0, u - (u0 + w - 1 - r));
    const dy = Math.max(v0 + r - v, 0, v - (v0 + h - 1 - r));
    return dx * dx + dy * dy <= r * r + 0.35;
  }
  function iso(ox, oy, x, y, z) {
    return [ox + x - y, oy + Math.floor((x + y) * 0.5) - z];
  }
  // Exact 2:1 iso box with crisp top (bright), left (+y, lit), right (+x, dark) faces
  function isoBox(ox, oy, x0, y0, z0, x1, y1, z1, cTop, cLeft, cRight, cEdgeHi) {
    const ix0 = Math.round(x0), iy0 = Math.round(y0), iz0 = Math.round(z0);
    const ix1 = Math.round(x1), iy1 = Math.round(y1), iz1 = Math.round(z1);
    const dxMin = Math.floor(ix0 - iy1 - 1), dxMax = Math.ceil(ix1 - iy0 + 1);
    // Top face (z = iz1)
    const tyMin = Math.floor(oy + (ix0 + iy0) * 0.5 - iz1 - 1);
    const tyMax = Math.ceil(oy + (ix1 + iy1) * 0.5 - iz1 + 1);
    for (let sy = tyMin; sy <= tyMax; sy++) {
      for (let sx = ox + dxMin; sx <= ox + dxMax; sx++) {
        const dx = sx - ox, dy = sy - (oy - iz1);
        const x = dy + dx * 0.5, y = dy - dx * 0.5;
        if (x >= ix0 - 0.01 && x <= ix1 + 0.01 && y >= iy0 - 0.01 && y <= iy1 + 0.01) {
          let c = typeof cTop === "function" ? cTop(x, y) : cTop;
          if (cEdgeHi && (x < ix0 + 1.1 || y < iy0 + 1.1)) c = cEdgeHi;
          if (c) pxd(sx, sy, c, x + y + iz1);
        }
      }
    }
    // Left-front face (y = iy1)
    const lxMin = ox + ix0 - iy1, lxMax = ox + ix1 - iy1;
    for (let sx = lxMin; sx <= lxMax; sx++) {
      const x = sx - ox + iy1;
      const syTop = Math.floor(oy + (x + iy1) * 0.5 - iz1);
      const syBot = Math.floor(oy + (x + iy1) * 0.5 - iz0);
      for (let sy = syTop; sy <= syBot; sy++) {
        const z = oy + Math.floor((x + iy1) * 0.5) - sy;
        const c = typeof cLeft === "function" ? cLeft(x, z) : cLeft;
        if (c) pxd(sx, sy, c, x + iy1 + z + 0.1);
      }
    }
    // Right-front face (x = ix1)
    const rxMin = ox + ix1 - iy1, rxMax = ox + ix1 - iy0;
    for (let sx = rxMin; sx <= rxMax; sx++) {
      const y = ox + ix1 - sx;
      const syTop = Math.floor(oy + (ix1 + y) * 0.5 - iz1);
      const syBot = Math.floor(oy + (ix1 + y) * 0.5 - iz0);
      for (let sy = syTop; sy <= syBot; sy++) {
        const z = oy + Math.floor((ix1 + y) * 0.5) - sy;
        const c = typeof cRight === "function" ? cRight(y, z) : cRight;
        if (c) pxd(sx, sy, c, ix1 + y + z + 0.15);
      }
    }
  }
  // Upright 2:1 extruded slab facing down-left (front face in (u, v) where u=x left->right, v=0..h top->bottom, extrudes thick px up-right)
  function slabY(ox, oy, w, h, thick, maskFn, frontFn, topCol, sideCol, midCol, innerBevel) {
    const m = new Uint8Array(w * h);
    for (let v = 0; v < h; v++) {
      for (let u = 0; u < w; u++) {
        if (maskFn(u, v)) m[v * w + u] = 1;
      }
    }
    const at = (u, v) => (u >= 0 && u < w && v >= 0 && v < h && m[v * w + u]) ? 1 : 0;
    const cls = new Uint8Array(w * h);
    for (let v = 0; v < h; v++) {
      for (let u = 0; u < w; u++) {
        if (!m[v * w + u]) continue;
        const up = at(u, v - 1), rt = at(u + 1, v);
        if (!up && rt) cls[v * w + u] = 1; // top
        else if (up && !rt) cls[v * w + u] = 2; // right side
        else if (!up && !rt) {
          const lf = at(u - 1, v), dn = at(u, v + 1);
          cls[v * w + u] = (lf && !dn) ? 1 : (dn && !lf) ? 2 : 3;
        } else {
          cls[v * w + u] = (!at(u + 1, v - 1)) ? 3 : 2;
        }
      }
    }
    const T = Math.max(0, Math.round(thick));
    for (let d = T; d >= 1; d--) {
      for (let v = 0; v < h; v++) {
        for (let u = 0; u < w; u++) {
          const k = cls[v * w + u];
          if (!k) continue;
          const sx = ox + u + d;
          const sy = oy + Math.floor((u - d) * 0.5) + v;
          let c = k === 1 ? topCol : k === 2 ? sideCol : (midCol || topCol);
          if (innerBevel && d === 1 && k === 1) c = innerBevel;
          if (typeof c === "function") c = c(u, v, d, k);
          if (c) px(sx, sy, c);
        }
      }
    }
    for (let v = 0; v < h; v++) {
      for (let u = 0; u < w; u++) {
        if (!m[v * w + u]) continue;
        const sx = ox + u;
        const sy = oy + Math.floor(u * 0.5) + v;
        const c = frontFn(u, v, at);
        if (c) px(sx, sy, c);
      }
    }
  }
  // Flat 2:1 extruded slab lying on tabletop (front walls extrude downward by thick px; top face at top!)
  function slabZ(ox, oy, w, h, thick, maskFn, topFn, leftWallCol, rightWallCol) {
    const T = Math.max(0, Math.round(thick));
    const m = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (maskFn(x, y)) m[y * w + x] = 1;
      }
    }
    const at = (x, y) => (x >= 0 && x < w && y >= 0 && y < h && m[y * w + x]) ? 1 : 0;
    const dxMin = -h - 1, dxMax = w + 1;
    const dyMin = -1, dyMax = Math.ceil((w + h) * 0.5) + 1;
    // Extrude walls bottom-to-top, then top face
    for (let k = T; k >= 1; k--) {
      for (let sy = oy + dyMin; sy <= oy + dyMax; sy++) {
        for (let sx = ox + dxMin; sx <= ox + dxMax; sx++) {
          const dx = sx - ox, dy = sy - oy;
          const x = dy + dx * 0.5, y = dy - dx * 0.5;
          const xi = Math.round(x), yi = Math.round(y);
          if (!at(xi, yi)) continue;
          const fL = !at(xi, yi + 1);
          const fR = !at(xi + 1, yi);
          let c = 0;
          if (fR && !fL) c = typeof rightWallCol === "function" ? rightWallCol(xi, yi, k) : rightWallCol;
          else if (fL && !fR) c = typeof leftWallCol === "function" ? leftWallCol(xi, yi, k) : leftWallCol;
          else c = typeof rightWallCol === "function" ? rightWallCol(xi, yi, k) : rightWallCol;
          if (c) px(sx, sy + k, c);
        }
      }
    }
    for (let sy = oy + dyMin; sy <= oy + dyMax; sy++) {
      for (let sx = ox + dxMin; sx <= ox + dxMax; sx++) {
        const dx = sx - ox, dy = sy - oy;
        const x = dy + dx * 0.5, y = dy - dx * 0.5;
        const xi = Math.round(x), yi = Math.round(y);
        if (!at(xi, yi)) continue;
        const c = topFn(xi, yi, at);
        if (c) px(sx, sy, c);
      }
    }
  }
  function disc2d(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = (i - cx) / rx, dy = (j - cy) / ry;
        if (dx * dx + dy * dy <= 1.0) px(i, j, c);
      }
    }
  }
  function line2d(x0, y0, x1, y1, c, rad) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    const r = rad || 0;
    while (true) {
      if (r <= 0) px(x0, y0, c);
      else disc2d(x0, y0, r, r, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function sphere3d(cx, cy, r, cSh, cMid, cHi, cSpec, dv) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = (i - cx) / r, dy = (j - cy) / r;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1.0) continue;
        const ld = (dx + 0.36) * (dx + 0.36) + (dy + 0.40) * (dy + 0.40);
        let c = cMid;
        if (d2 > 0.56 && dx + dy > 0.14) c = cSh;
        else if (ld < 0.14 && cSpec) c = cSpec;
        else if (ld < 0.44 && cHi) c = cHi;
        if (dv !== undefined) pxd(i, j, c, dv);
        else px(i, j, c);
      }
    }
  }
  function poly2d(pts, c) {
    let minY = S, maxY = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    const y0 = Math.max(2, Math.floor(minY)), y1 = Math.min(S - 3, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k < xs.length; k += 2) {
        const xa = Math.ceil(xs[k]), xb = Math.floor(xs[k + 1]);
        for (let x = xa; x <= xb; x++) px(x, y, c);
      }
    }
  }
  // 2D star mask for extruded 3D 4-point star
  function star4Mask(u, v, cx, cy, r, w) {
    const dx = Math.abs(u - cx), dy = Math.abs(v - cy);
    if (dx > r || dy > r) return false;
    return (dx / r + dy / w <= 0.98) || (dy / r + dx / w <= 0.98);
  }
  // Vertical 3D cylinder (bright top ellipse, shaded side curved left->right)
  function cylZ(cx, cyBot, h, rx, ry, cTop, cTopHi, cWallFn, seamColor) {
    const cyTop = cyBot - h;
    for (let y = Math.floor(cyTop); y <= Math.ceil(cyBot + ry); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx;
        if (Math.abs(u) > 1.0) continue;
        const botArc = cyBot + Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        if (y > botArc) continue;
        const topArc = cyTop + Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        if (y >= topArc) {
          let c = cWallFn(u, y - topArc, h);
          if (seamColor && Math.abs(y - topArc) < 0.9) c = seamColor;
          if (c) px(x, y, c);
        }
      }
    }
    for (let y = Math.floor(cyTop - ry - 1); y <= Math.ceil(cyTop + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cyTop) / ry;
        const rr = u * u + v * v;
        if (rr > 1.0) continue;
        let c = (u < -0.1 && v < 0.1 && rr < 0.55) ? cTopHi : cTop;
        if (c) px(x, y, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    clear();

    const ang = -Math.PI / 2 + u * Math.PI * 2;
    const sz = 54, c0 = 27;
    const ox = 10, oy = 6;

    // Outer extruded cyan circular loop arrow ribbon
    const loopMask = (i, j) => {
      const dx = i - c0, dy = j - c0;
      const d = Math.hypot(dx, dy);
      let a = Math.atan2(dy, dx);
      if (a < 0) a += Math.PI * 2;
      if (d >= 20.0 && d <= 24.8 && (a >= 0.30 || a <= Math.PI * 2 - 0.38)) {
        if (a > 0.30 && a < Math.PI * 2 - 0.25) return true;
      }
      // Bold clockwise arrowhead near top-right
      const tri = (px0, py0, x1, y1, x2, y2, x3, y3) => {
        const s = (ax, ay, bx, by) => (px0 - bx) * (ay - by) - (ax - bx) * (py0 - by);
        const d1 = s(x1, y1, x2, y2), d2 = s(x2, y2, x3, y3), d3 = s(x3, y3, x1, y1);
        return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
      };
      return tri(i, j, 34, 4, 24, 9, 34, 15);
    };

    layer(() => {
      slabY(ox, oy, sz, sz, 6, loopMask,
        (i, j) => {
          const dx = i - c0, dy = j - c0;
          let a = Math.atan2(dy, dx);
          while (a < ang) a += Math.PI * 2;
          if (a <= ang + 0.85) return a <= ang + 0.5 ? 6 : 9;
          return j < c0 - 6 ? 9 : (j > c0 + 12 ? 7 : 8);
        },
        9, 7, 8
      );
    }, 1);

    // Central chunky 3D extruded blue clock medallion facing down-left
    const R = 16, cw = R * 2 + 3, cc = R + 1;
    const cox = ox + 10, coy = oy + Math.floor(10 * 0.5) + 10;
    layer(() => {
      slabY(cox, coy, cw, cw, 6,
        (i, j) => Math.hypot(i - cc, j - cc) <= R,
        (i, j) => {
          const dx = i - cc, dy = j - cc;
          const d = Math.hypot(dx, dy);
          if (d >= 12.2) return dy < -4 ? 4 : (dy > 8 ? 2 : 3);
          if (d >= 11.2 && dy < 0) return 4;
          // 4 crisp cardinal tick marks (NO numbers!)
          if ((Math.abs(dx) <= 1 && Math.abs(dy) >= 8 && Math.abs(dy) <= 10.5) ||
              (Math.abs(dy) <= 1 && Math.abs(dx) >= 8 && Math.abs(dx) <= 10.5)) return 2;
          return 5;
        },
        4, 2, 3
      );
      // Hands aligned to clock's 2:1 front face
      const pt = (lx, ly) => [cox + Math.round(cc + lx), coy + Math.floor((cc + lx) * 0.5) + Math.round(cc + ly)];
      const cen = pt(0, 0);
      const minT = pt(0, -8);
      const hrT = pt(Math.cos(ang) * 7.5, Math.sin(ang) * 7.5);
      line2d(cen[0], cen[1], minT[0], minT[1], 2, 1.2);
      line2d(cen[0], cen[1], hrT[0], hrT[1], 2, 1.4);
      line2d(cen[0], cen[1], hrT[0], hrT[1], 3, 0.5);
      disc2d(cen[0], cen[1], 2.2, 2.2, 2);
      px(cen[0] - 1, cen[1] - 1, 6);
    }, 1);

    flush(1);
    return canvas;
  };
})();
return cron_schedule_iso;
},
function(){
const serverless_bolt_iso = (() => {
  const PAL = [
    [0,0,0],
    [22,22,42],     // 1 outline
    [24,118,184],   // 2 cloud dark side
    [76,192,248],   // 3 cloud front mid
    [164,234,255],  // 4 cloud lit bevel
    [255,255,255],  // 5 pure white flash
    [192,106,16],   // 6 bolt dark side
    [255,204,32],   // 7 bolt yellow front
    [255,244,132]   // 8 bolt top bright
  ];
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const mainG = new Uint8Array(S * S);
  const tmpG = new Uint8Array(S * S);
  const outG = new Uint8Array(S * S);
  const dep = new Float32Array(S * S);
  const tmpD = new Float32Array(S * S);
  let g = mainG;
  let dBuf = dep;
  let useDepth = false;

  function clear() {
    mainG.fill(0);
    dep.fill(-1e9);
    g = mainG;
    dBuf = dep;
    useDepth = false;
  }
  function px(x, y, c, z) {
    const xi = Math.round(x), yi = Math.round(y);
    if (c <= 0 || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (useDepth) {
      const dv = z === undefined ? 0 : z;
      if (dv < dBuf[i]) return;
      dBuf[i] = dv;
    }
    g[i] = c;
  }
  function pxd(x, y, c, dv) {
    const xi = Math.round(x), yi = Math.round(y);
    if (c <= 0 || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (dv < dBuf[i]) return;
    dBuf[i] = dv;
    g[i] = c;
  }
  function layer(fn, ol, depthMode) {
    tmpG.fill(0);
    tmpD.fill(-1e9);
    const prevG = g, prevD = dBuf, prevM = useDepth;
    g = tmpG; dBuf = tmpD; useDepth = !!depthMode;
    fn();
    g = prevG; dBuf = prevD; useDepth = prevM;
    const oc = ol === undefined ? 1 : ol;
    if (oc > 0) {
      for (let y = 1; y < S - 1; y++) {
        const row = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = row + x;
          if (tmpG[i]) continue;
          if (tmpG[i - 1] || tmpG[i + 1] || tmpG[i - S] || tmpG[i + S]) {
            mainG[i] = oc;
            if (prevM) dep[i] = Math.max(dep[i], -1e8);
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmpG[i]) {
        mainG[i] = tmpG[i];
        if (prevM) dep[i] = tmpD[i];
      }
    }
  }
  function flush(ol) {
    outG.set(mainG);
    const oc = ol === undefined ? 1 : ol;
    if (oc > 0) {
      for (let y = 1; y < S - 1; y++) {
        const row = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = row + x;
          if (mainG[i]) continue;
          if (mainG[i - 1] || mainG[i + 1] || mainG[i - S] || mainG[i + S]) outG[i] = oc;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = outG[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function inRR(u, v, u0, v0, w, h, r) {
    if (u < u0 || v < v0 || u >= u0 + w || v >= v0 + h) return false;
    const dx = Math.max(u0 + r - u, 0, u - (u0 + w - 1 - r));
    const dy = Math.max(v0 + r - v, 0, v - (v0 + h - 1 - r));
    return dx * dx + dy * dy <= r * r + 0.35;
  }
  function iso(ox, oy, x, y, z) {
    return [ox + x - y, oy + Math.floor((x + y) * 0.5) - z];
  }
  // Exact 2:1 iso box with crisp top (bright), left (+y, lit), right (+x, dark) faces
  function isoBox(ox, oy, x0, y0, z0, x1, y1, z1, cTop, cLeft, cRight, cEdgeHi) {
    const ix0 = Math.round(x0), iy0 = Math.round(y0), iz0 = Math.round(z0);
    const ix1 = Math.round(x1), iy1 = Math.round(y1), iz1 = Math.round(z1);
    const dxMin = Math.floor(ix0 - iy1 - 1), dxMax = Math.ceil(ix1 - iy0 + 1);
    // Top face (z = iz1)
    const tyMin = Math.floor(oy + (ix0 + iy0) * 0.5 - iz1 - 1);
    const tyMax = Math.ceil(oy + (ix1 + iy1) * 0.5 - iz1 + 1);
    for (let sy = tyMin; sy <= tyMax; sy++) {
      for (let sx = ox + dxMin; sx <= ox + dxMax; sx++) {
        const dx = sx - ox, dy = sy - (oy - iz1);
        const x = dy + dx * 0.5, y = dy - dx * 0.5;
        if (x >= ix0 - 0.01 && x <= ix1 + 0.01 && y >= iy0 - 0.01 && y <= iy1 + 0.01) {
          let c = typeof cTop === "function" ? cTop(x, y) : cTop;
          if (cEdgeHi && (x < ix0 + 1.1 || y < iy0 + 1.1)) c = cEdgeHi;
          if (c) pxd(sx, sy, c, x + y + iz1);
        }
      }
    }
    // Left-front face (y = iy1)
    const lxMin = ox + ix0 - iy1, lxMax = ox + ix1 - iy1;
    for (let sx = lxMin; sx <= lxMax; sx++) {
      const x = sx - ox + iy1;
      const syTop = Math.floor(oy + (x + iy1) * 0.5 - iz1);
      const syBot = Math.floor(oy + (x + iy1) * 0.5 - iz0);
      for (let sy = syTop; sy <= syBot; sy++) {
        const z = oy + Math.floor((x + iy1) * 0.5) - sy;
        const c = typeof cLeft === "function" ? cLeft(x, z) : cLeft;
        if (c) pxd(sx, sy, c, x + iy1 + z + 0.1);
      }
    }
    // Right-front face (x = ix1)
    const rxMin = ox + ix1 - iy1, rxMax = ox + ix1 - iy0;
    for (let sx = rxMin; sx <= rxMax; sx++) {
      const y = ox + ix1 - sx;
      const syTop = Math.floor(oy + (ix1 + y) * 0.5 - iz1);
      const syBot = Math.floor(oy + (ix1 + y) * 0.5 - iz0);
      for (let sy = syTop; sy <= syBot; sy++) {
        const z = oy + Math.floor((ix1 + y) * 0.5) - sy;
        const c = typeof cRight === "function" ? cRight(y, z) : cRight;
        if (c) pxd(sx, sy, c, ix1 + y + z + 0.15);
      }
    }
  }
  // Upright 2:1 extruded slab facing down-left (front face in (u, v) where u=x left->right, v=0..h top->bottom, extrudes thick px up-right)
  function slabY(ox, oy, w, h, thick, maskFn, frontFn, topCol, sideCol, midCol, innerBevel) {
    const m = new Uint8Array(w * h);
    for (let v = 0; v < h; v++) {
      for (let u = 0; u < w; u++) {
        if (maskFn(u, v)) m[v * w + u] = 1;
      }
    }
    const at = (u, v) => (u >= 0 && u < w && v >= 0 && v < h && m[v * w + u]) ? 1 : 0;
    const cls = new Uint8Array(w * h);
    for (let v = 0; v < h; v++) {
      for (let u = 0; u < w; u++) {
        if (!m[v * w + u]) continue;
        const up = at(u, v - 1), rt = at(u + 1, v);
        if (!up && rt) cls[v * w + u] = 1; // top
        else if (up && !rt) cls[v * w + u] = 2; // right side
        else if (!up && !rt) {
          const lf = at(u - 1, v), dn = at(u, v + 1);
          cls[v * w + u] = (lf && !dn) ? 1 : (dn && !lf) ? 2 : 3;
        } else {
          cls[v * w + u] = (!at(u + 1, v - 1)) ? 3 : 2;
        }
      }
    }
    const T = Math.max(0, Math.round(thick));
    for (let d = T; d >= 1; d--) {
      for (let v = 0; v < h; v++) {
        for (let u = 0; u < w; u++) {
          const k = cls[v * w + u];
          if (!k) continue;
          const sx = ox + u + d;
          const sy = oy + Math.floor((u - d) * 0.5) + v;
          let c = k === 1 ? topCol : k === 2 ? sideCol : (midCol || topCol);
          if (innerBevel && d === 1 && k === 1) c = innerBevel;
          if (typeof c === "function") c = c(u, v, d, k);
          if (c) px(sx, sy, c);
        }
      }
    }
    for (let v = 0; v < h; v++) {
      for (let u = 0; u < w; u++) {
        if (!m[v * w + u]) continue;
        const sx = ox + u;
        const sy = oy + Math.floor(u * 0.5) + v;
        const c = frontFn(u, v, at);
        if (c) px(sx, sy, c);
      }
    }
  }
  // Flat 2:1 extruded slab lying on tabletop (front walls extrude downward by thick px; top face at top!)
  function slabZ(ox, oy, w, h, thick, maskFn, topFn, leftWallCol, rightWallCol) {
    const T = Math.max(0, Math.round(thick));
    const m = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (maskFn(x, y)) m[y * w + x] = 1;
      }
    }
    const at = (x, y) => (x >= 0 && x < w && y >= 0 && y < h && m[y * w + x]) ? 1 : 0;
    const dxMin = -h - 1, dxMax = w + 1;
    const dyMin = -1, dyMax = Math.ceil((w + h) * 0.5) + 1;
    // Extrude walls bottom-to-top, then top face
    for (let k = T; k >= 1; k--) {
      for (let sy = oy + dyMin; sy <= oy + dyMax; sy++) {
        for (let sx = ox + dxMin; sx <= ox + dxMax; sx++) {
          const dx = sx - ox, dy = sy - oy;
          const x = dy + dx * 0.5, y = dy - dx * 0.5;
          const xi = Math.round(x), yi = Math.round(y);
          if (!at(xi, yi)) continue;
          const fL = !at(xi, yi + 1);
          const fR = !at(xi + 1, yi);
          let c = 0;
          if (fR && !fL) c = typeof rightWallCol === "function" ? rightWallCol(xi, yi, k) : rightWallCol;
          else if (fL && !fR) c = typeof leftWallCol === "function" ? leftWallCol(xi, yi, k) : leftWallCol;
          else c = typeof rightWallCol === "function" ? rightWallCol(xi, yi, k) : rightWallCol;
          if (c) px(sx, sy + k, c);
        }
      }
    }
    for (let sy = oy + dyMin; sy <= oy + dyMax; sy++) {
      for (let sx = ox + dxMin; sx <= ox + dxMax; sx++) {
        const dx = sx - ox, dy = sy - oy;
        const x = dy + dx * 0.5, y = dy - dx * 0.5;
        const xi = Math.round(x), yi = Math.round(y);
        if (!at(xi, yi)) continue;
        const c = topFn(xi, yi, at);
        if (c) px(sx, sy, c);
      }
    }
  }
  function disc2d(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = (i - cx) / rx, dy = (j - cy) / ry;
        if (dx * dx + dy * dy <= 1.0) px(i, j, c);
      }
    }
  }
  function line2d(x0, y0, x1, y1, c, rad) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    const r = rad || 0;
    while (true) {
      if (r <= 0) px(x0, y0, c);
      else disc2d(x0, y0, r, r, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function sphere3d(cx, cy, r, cSh, cMid, cHi, cSpec, dv) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = (i - cx) / r, dy = (j - cy) / r;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1.0) continue;
        const ld = (dx + 0.36) * (dx + 0.36) + (dy + 0.40) * (dy + 0.40);
        let c = cMid;
        if (d2 > 0.56 && dx + dy > 0.14) c = cSh;
        else if (ld < 0.14 && cSpec) c = cSpec;
        else if (ld < 0.44 && cHi) c = cHi;
        if (dv !== undefined) pxd(i, j, c, dv);
        else px(i, j, c);
      }
    }
  }
  function poly2d(pts, c) {
    let minY = S, maxY = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    const y0 = Math.max(2, Math.floor(minY)), y1 = Math.min(S - 3, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k < xs.length; k += 2) {
        const xa = Math.ceil(xs[k]), xb = Math.floor(xs[k + 1]);
        for (let x = xa; x <= xb; x++) px(x, y, c);
      }
    }
  }
  // 2D star mask for extruded 3D 4-point star
  function star4Mask(u, v, cx, cy, r, w) {
    const dx = Math.abs(u - cx), dy = Math.abs(v - cy);
    if (dx > r || dy > r) return false;
    return (dx / r + dy / w <= 0.98) || (dy / r + dx / w <= 0.98);
  }
  // Vertical 3D cylinder (bright top ellipse, shaded side curved left->right)
  function cylZ(cx, cyBot, h, rx, ry, cTop, cTopHi, cWallFn, seamColor) {
    const cyTop = cyBot - h;
    for (let y = Math.floor(cyTop); y <= Math.ceil(cyBot + ry); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx;
        if (Math.abs(u) > 1.0) continue;
        const botArc = cyBot + Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        if (y > botArc) continue;
        const topArc = cyTop + Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        if (y >= topArc) {
          let c = cWallFn(u, y - topArc, h);
          if (seamColor && Math.abs(y - topArc) < 0.9) c = seamColor;
          if (c) px(x, y, c);
        }
      }
    }
    for (let y = Math.floor(cyTop - ry - 1); y <= Math.ceil(cyTop + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cyTop) / ry;
        const rr = u * u + v * v;
        if (rr > 1.0) continue;
        let c = (u < -0.1 && v < 0.1 && rr < 0.55) ? cTopHi : cTop;
        if (c) px(x, y, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    clear();

    const fAmt = u >= 0.28 && u < 0.72 ? Math.sin(((u - 0.28) / 0.44) * Math.PI) : 0;
    const flash = fAmt > 0.35;
    const peak = fAmt > 0.75;
    const bob = Math.round(Math.sin(u * Math.PI * 2) * 1.0);

    // Plump layered 3D extruded cyan cloud angled facing down-left
    const puffs = [
      [11, 20, 10.5], [22, 11, 11.8], [34, 13, 10.5],
      [40, 21, 9.5], [26, 22, 11.5]
    ];
    const cloudMask = (i, j) => {
      if (i >= 10 && i <= 40 && j >= 20 && j <= 29) return true;
      for (const [cx, cy, r] of puffs) {
        if (Math.hypot((i - cx) / r, (j - cy) / (r * 0.9)) <= 1.0) return true;
      }
      return false;
    };
    const ox = 11, oy = 14 + bob;
    layer(() => {
      slabY(ox, oy, 50, 32, 8, cloudMask,
        (i, j, at) => {
          if (!at(i, j - 1) || !at(i, j - 2)) return peak ? 5 : 4;
          if (!at(i, j + 1) || !at(i, j + 2)) return flash ? (peak ? 5 : 4) : 2;
          if (flash && (!at(i - 1, j) || !at(i + 1, j))) return peak ? 5 : 4;
          if (j < 13 && !flash) return 4;
          return flash ? 4 : 3;
        },
        peak ? 5 : 4, flash ? 3 : 2, flash ? 4 : 3
      );
    }, 1);

    // Sharp extruded 3D yellow lightning bolt protruding from front center
    const bPts = [[13, 0], [1, 16], [9, 16], [5, 30], [21, 11], [12, 11]];
    const inBolt = (px0, py0) => {
      let inside = false;
      for (let i = 0, j = bPts.length - 1; i < bPts.length; j = i++) {
        const xi = bPts[i][0], yi = bPts[i][1], xj = bPts[j][0], yj = bPts[j][1];
        if ((yi > py0) !== (yj > py0) && px0 < (xj - xi) * (py0 - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside;
    };
    layer(() => {
      slabY(ox + 15, oy + Math.floor(15 * 0.5) + 4, 22, 31, 4, inBolt,
        (i, j) => (peak ? 5 : flash ? 8 : (j < 11 ? 8 : (i > 15 ? 6 : 7))),
        peak ? 5 : 8, 6, 7
      );
      if (peak) { px(35, 29, 5); px(42, 41, 8); px(31, 49, 5); }
    }, 1);

    flush(1);
    return canvas;
  };
})();
return serverless_bolt_iso;
},
function(){
const console_inspect_iso = (() => {
  const PAL = [
    [0,0,0],
    [20,20,40],     // 1 outline
    [22,126,188],   // 2 cyan dash dark right
    [68,200,248],   // 3 cyan dash lit left
    [160,236,255],  // 4 cyan dash top bright
    [198,236,255],  // 5 glow pad pale blue
    [214,226,244],  // 6 pointer side shade
    [255,255,255]   // 7 pure white
  ];
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const mainG = new Uint8Array(S * S);
  const tmpG = new Uint8Array(S * S);
  const outG = new Uint8Array(S * S);
  const dep = new Float32Array(S * S);
  const tmpD = new Float32Array(S * S);
  let g = mainG;
  let dBuf = dep;
  let useDepth = false;

  function clear() {
    mainG.fill(0);
    dep.fill(-1e9);
    g = mainG;
    dBuf = dep;
    useDepth = false;
  }
  function px(x, y, c, z) {
    const xi = Math.round(x), yi = Math.round(y);
    if (c <= 0 || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (useDepth) {
      const dv = z === undefined ? 0 : z;
      if (dv < dBuf[i]) return;
      dBuf[i] = dv;
    }
    g[i] = c;
  }
  function pxd(x, y, c, dv) {
    const xi = Math.round(x), yi = Math.round(y);
    if (c <= 0 || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (dv < dBuf[i]) return;
    dBuf[i] = dv;
    g[i] = c;
  }
  function layer(fn, ol, depthMode) {
    tmpG.fill(0);
    tmpD.fill(-1e9);
    const prevG = g, prevD = dBuf, prevM = useDepth;
    g = tmpG; dBuf = tmpD; useDepth = !!depthMode;
    fn();
    g = prevG; dBuf = prevD; useDepth = prevM;
    const oc = ol === undefined ? 1 : ol;
    if (oc > 0) {
      for (let y = 1; y < S - 1; y++) {
        const row = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = row + x;
          if (tmpG[i]) continue;
          if (tmpG[i - 1] || tmpG[i + 1] || tmpG[i - S] || tmpG[i + S]) {
            mainG[i] = oc;
            if (prevM) dep[i] = Math.max(dep[i], -1e8);
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmpG[i]) {
        mainG[i] = tmpG[i];
        if (prevM) dep[i] = tmpD[i];
      }
    }
  }
  function flush(ol) {
    outG.set(mainG);
    const oc = ol === undefined ? 1 : ol;
    if (oc > 0) {
      for (let y = 1; y < S - 1; y++) {
        const row = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = row + x;
          if (mainG[i]) continue;
          if (mainG[i - 1] || mainG[i + 1] || mainG[i - S] || mainG[i + S]) outG[i] = oc;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = outG[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function inRR(u, v, u0, v0, w, h, r) {
    if (u < u0 || v < v0 || u >= u0 + w || v >= v0 + h) return false;
    const dx = Math.max(u0 + r - u, 0, u - (u0 + w - 1 - r));
    const dy = Math.max(v0 + r - v, 0, v - (v0 + h - 1 - r));
    return dx * dx + dy * dy <= r * r + 0.35;
  }
  function iso(ox, oy, x, y, z) {
    return [ox + x - y, oy + Math.floor((x + y) * 0.5) - z];
  }
  // Exact 2:1 iso box with crisp top (bright), left (+y, lit), right (+x, dark) faces
  function isoBox(ox, oy, x0, y0, z0, x1, y1, z1, cTop, cLeft, cRight, cEdgeHi) {
    const ix0 = Math.round(x0), iy0 = Math.round(y0), iz0 = Math.round(z0);
    const ix1 = Math.round(x1), iy1 = Math.round(y1), iz1 = Math.round(z1);
    const dxMin = Math.floor(ix0 - iy1 - 1), dxMax = Math.ceil(ix1 - iy0 + 1);
    // Top face (z = iz1)
    const tyMin = Math.floor(oy + (ix0 + iy0) * 0.5 - iz1 - 1);
    const tyMax = Math.ceil(oy + (ix1 + iy1) * 0.5 - iz1 + 1);
    for (let sy = tyMin; sy <= tyMax; sy++) {
      for (let sx = ox + dxMin; sx <= ox + dxMax; sx++) {
        const dx = sx - ox, dy = sy - (oy - iz1);
        const x = dy + dx * 0.5, y = dy - dx * 0.5;
        if (x >= ix0 - 0.01 && x <= ix1 + 0.01 && y >= iy0 - 0.01 && y <= iy1 + 0.01) {
          let c = typeof cTop === "function" ? cTop(x, y) : cTop;
          if (cEdgeHi && (x < ix0 + 1.1 || y < iy0 + 1.1)) c = cEdgeHi;
          if (c) pxd(sx, sy, c, x + y + iz1);
        }
      }
    }
    // Left-front face (y = iy1)
    const lxMin = ox + ix0 - iy1, lxMax = ox + ix1 - iy1;
    for (let sx = lxMin; sx <= lxMax; sx++) {
      const x = sx - ox + iy1;
      const syTop = Math.floor(oy + (x + iy1) * 0.5 - iz1);
      const syBot = Math.floor(oy + (x + iy1) * 0.5 - iz0);
      for (let sy = syTop; sy <= syBot; sy++) {
        const z = oy + Math.floor((x + iy1) * 0.5) - sy;
        const c = typeof cLeft === "function" ? cLeft(x, z) : cLeft;
        if (c) pxd(sx, sy, c, x + iy1 + z + 0.1);
      }
    }
    // Right-front face (x = ix1)
    const rxMin = ox + ix1 - iy1, rxMax = ox + ix1 - iy0;
    for (let sx = rxMin; sx <= rxMax; sx++) {
      const y = ox + ix1 - sx;
      const syTop = Math.floor(oy + (ix1 + y) * 0.5 - iz1);
      const syBot = Math.floor(oy + (ix1 + y) * 0.5 - iz0);
      for (let sy = syTop; sy <= syBot; sy++) {
        const z = oy + Math.floor((ix1 + y) * 0.5) - sy;
        const c = typeof cRight === "function" ? cRight(y, z) : cRight;
        if (c) pxd(sx, sy, c, ix1 + y + z + 0.15);
      }
    }
  }
  // Upright 2:1 extruded slab facing down-left (front face in (u, v) where u=x left->right, v=0..h top->bottom, extrudes thick px up-right)
  function slabY(ox, oy, w, h, thick, maskFn, frontFn, topCol, sideCol, midCol, innerBevel) {
    const m = new Uint8Array(w * h);
    for (let v = 0; v < h; v++) {
      for (let u = 0; u < w; u++) {
        if (maskFn(u, v)) m[v * w + u] = 1;
      }
    }
    const at = (u, v) => (u >= 0 && u < w && v >= 0 && v < h && m[v * w + u]) ? 1 : 0;
    const cls = new Uint8Array(w * h);
    for (let v = 0; v < h; v++) {
      for (let u = 0; u < w; u++) {
        if (!m[v * w + u]) continue;
        const up = at(u, v - 1), rt = at(u + 1, v);
        if (!up && rt) cls[v * w + u] = 1; // top
        else if (up && !rt) cls[v * w + u] = 2; // right side
        else if (!up && !rt) {
          const lf = at(u - 1, v), dn = at(u, v + 1);
          cls[v * w + u] = (lf && !dn) ? 1 : (dn && !lf) ? 2 : 3;
        } else {
          cls[v * w + u] = (!at(u + 1, v - 1)) ? 3 : 2;
        }
      }
    }
    const T = Math.max(0, Math.round(thick));
    for (let d = T; d >= 1; d--) {
      for (let v = 0; v < h; v++) {
        for (let u = 0; u < w; u++) {
          const k = cls[v * w + u];
          if (!k) continue;
          const sx = ox + u + d;
          const sy = oy + Math.floor((u - d) * 0.5) + v;
          let c = k === 1 ? topCol : k === 2 ? sideCol : (midCol || topCol);
          if (innerBevel && d === 1 && k === 1) c = innerBevel;
          if (typeof c === "function") c = c(u, v, d, k);
          if (c) px(sx, sy, c);
        }
      }
    }
    for (let v = 0; v < h; v++) {
      for (let u = 0; u < w; u++) {
        if (!m[v * w + u]) continue;
        const sx = ox + u;
        const sy = oy + Math.floor(u * 0.5) + v;
        const c = frontFn(u, v, at);
        if (c) px(sx, sy, c);
      }
    }
  }
  // Flat 2:1 extruded slab lying on tabletop (front walls extrude downward by thick px; top face at top!)
  function slabZ(ox, oy, w, h, thick, maskFn, topFn, leftWallCol, rightWallCol) {
    const T = Math.max(0, Math.round(thick));
    const m = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (maskFn(x, y)) m[y * w + x] = 1;
      }
    }
    const at = (x, y) => (x >= 0 && x < w && y >= 0 && y < h && m[y * w + x]) ? 1 : 0;
    const dxMin = -h - 1, dxMax = w + 1;
    const dyMin = -1, dyMax = Math.ceil((w + h) * 0.5) + 1;
    // Extrude walls bottom-to-top, then top face
    for (let k = T; k >= 1; k--) {
      for (let sy = oy + dyMin; sy <= oy + dyMax; sy++) {
        for (let sx = ox + dxMin; sx <= ox + dxMax; sx++) {
          const dx = sx - ox, dy = sy - oy;
          const x = dy + dx * 0.5, y = dy - dx * 0.5;
          const xi = Math.round(x), yi = Math.round(y);
          if (!at(xi, yi)) continue;
          const fL = !at(xi, yi + 1);
          const fR = !at(xi + 1, yi);
          let c = 0;
          if (fR && !fL) c = typeof rightWallCol === "function" ? rightWallCol(xi, yi, k) : rightWallCol;
          else if (fL && !fR) c = typeof leftWallCol === "function" ? leftWallCol(xi, yi, k) : leftWallCol;
          else c = typeof rightWallCol === "function" ? rightWallCol(xi, yi, k) : rightWallCol;
          if (c) px(sx, sy + k, c);
        }
      }
    }
    for (let sy = oy + dyMin; sy <= oy + dyMax; sy++) {
      for (let sx = ox + dxMin; sx <= ox + dxMax; sx++) {
        const dx = sx - ox, dy = sy - oy;
        const x = dy + dx * 0.5, y = dy - dx * 0.5;
        const xi = Math.round(x), yi = Math.round(y);
        if (!at(xi, yi)) continue;
        const c = topFn(xi, yi, at);
        if (c) px(sx, sy, c);
      }
    }
  }
  function disc2d(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = (i - cx) / rx, dy = (j - cy) / ry;
        if (dx * dx + dy * dy <= 1.0) px(i, j, c);
      }
    }
  }
  function line2d(x0, y0, x1, y1, c, rad) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    const r = rad || 0;
    while (true) {
      if (r <= 0) px(x0, y0, c);
      else disc2d(x0, y0, r, r, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function sphere3d(cx, cy, r, cSh, cMid, cHi, cSpec, dv) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = (i - cx) / r, dy = (j - cy) / r;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1.0) continue;
        const ld = (dx + 0.36) * (dx + 0.36) + (dy + 0.40) * (dy + 0.40);
        let c = cMid;
        if (d2 > 0.56 && dx + dy > 0.14) c = cSh;
        else if (ld < 0.14 && cSpec) c = cSpec;
        else if (ld < 0.44 && cHi) c = cHi;
        if (dv !== undefined) pxd(i, j, c, dv);
        else px(i, j, c);
      }
    }
  }
  function poly2d(pts, c) {
    let minY = S, maxY = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    const y0 = Math.max(2, Math.floor(minY)), y1 = Math.min(S - 3, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k < xs.length; k += 2) {
        const xa = Math.ceil(xs[k]), xb = Math.floor(xs[k + 1]);
        for (let x = xa; x <= xb; x++) px(x, y, c);
      }
    }
  }
  // 2D star mask for extruded 3D 4-point star
  function star4Mask(u, v, cx, cy, r, w) {
    const dx = Math.abs(u - cx), dy = Math.abs(v - cy);
    if (dx > r || dy > r) return false;
    return (dx / r + dy / w <= 0.98) || (dy / r + dx / w <= 0.98);
  }
  // Vertical 3D cylinder (bright top ellipse, shaded side curved left->right)
  function cylZ(cx, cyBot, h, rx, ry, cTop, cTopHi, cWallFn, seamColor) {
    const cyTop = cyBot - h;
    for (let y = Math.floor(cyTop); y <= Math.ceil(cyBot + ry); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx;
        if (Math.abs(u) > 1.0) continue;
        const botArc = cyBot + Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        if (y > botArc) continue;
        const topArc = cyTop + Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        if (y >= topArc) {
          let c = cWallFn(u, y - topArc, h);
          if (seamColor && Math.abs(y - topArc) < 0.9) c = seamColor;
          if (c) px(x, y, c);
        }
      }
    }
    for (let y = Math.floor(cyTop - ry - 1); y <= Math.ceil(cyTop + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cyTop) / ry;
        const rr = u * u + v * v;
        if (rr > 1.0) continue;
        let c = (u < -0.1 && v < 0.1 && rr < 0.55) ? cTopHi : cTop;
        if (c) px(x, y, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    clear();

    const nudge = u < 0.35 ? ease(u / 0.35) : u < 0.65 ? 1 : 1 - ease((u - 0.65) / 0.35);
    const glow = nudge > 0.35;
    const dashOff = Math.floor(t / 4);

    // 2:1 flat floating cyan dashed selection pad with chunky 3D dash blocks!
    const ox = 40, oy = 18, W = 36, H = 36;
    if (glow) {
      slabZ(ox, oy + 2, W - 4, H - 4, 2,
        (x, y) => x >= 2 && y >= 2 && x < W - 6 && y < H - 6,
        (x, y) => (nudge > 0.72 && x >= 6 && y >= 6 && x < W - 10 && y < H - 10 ? 7 : 5),
        4, 3
      );
    }

    layer(() => {
      slabZ(ox, oy, W, H, 5,
        (x, y) => {
          if (!inRR(x, y, 0, 0, W, H, 5)) return false;
          if (inRR(x, y, 4, 4, W - 8, H - 8, 2)) return false;
          let k = 0;
          if (y < 4) k = x;
          else if (x >= W - 4) k = W + y;
          else if (y >= H - 4) k = W + H + (W - x);
          else k = 2 * W + H + (H - y);
          return ((k + dashOff) % 10) < 6;
        },
        () => (glow ? 4 : 3),
        3, 2
      );
    }, 1);

    // Chunky extruded white 3D mouse arrow pointer entering from lower-right
    const ax = Math.round(51 - nudge * 8);
    const ay = Math.round(45 - nudge * 6);
    const pPts = [
      [0, 0], [18, 7], [11, 10], [16, 17], [12, 20], [7, 13], [3, 19]
    ];
    const inPtr = (px0, py0) => {
      let inside = false;
      for (let i = 0, j = pPts.length - 1; i < pPts.length; j = i++) {
        const xi = pPts[i][0], yi = pPts[i][1], xj = pPts[j][0], yj = pPts[j][1];
        if ((yi > py0) !== (yj > py0) && px0 < (xj - xi) * (py0 - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside;
    };
    layer(() => {
      slabY(ax, ay, 20, 21, 4, inPtr,
        (i, j) => (j <= 2 ? 7 : i >= 12 ? 6 : 7),
        7, 6, 7
      );
    }, 1);

    flush(1);
    return canvas;
  };
})();
return console_inspect_iso;
},
function(){
const passkey_auth_iso = (() => {
  const PAL = [
    [0,0,0],
    [20,20,40],     // 1 outline
    [16,102,64],    // 2 ring dark side
    [42,196,112],   // 3 ring green mid
    [144,250,184],  // 4 ring bright sweep
    [18,68,164],    // 5 person blue dark
    [48,142,244],   // 6 person blue mid
    [128,210,255],  // 7 person blue hi
    [180,102,14],   // 8 key gold dark
    [255,192,38],   // 9 key gold mid
    [255,238,128],  // 10 key gold bright
    [255,255,255]   // 11 pure white
  ];
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const mainG = new Uint8Array(S * S);
  const tmpG = new Uint8Array(S * S);
  const outG = new Uint8Array(S * S);
  const dep = new Float32Array(S * S);
  const tmpD = new Float32Array(S * S);
  let g = mainG;
  let dBuf = dep;
  let useDepth = false;

  function clear() {
    mainG.fill(0);
    dep.fill(-1e9);
    g = mainG;
    dBuf = dep;
    useDepth = false;
  }
  function px(x, y, c, z) {
    const xi = Math.round(x), yi = Math.round(y);
    if (c <= 0 || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (useDepth) {
      const dv = z === undefined ? 0 : z;
      if (dv < dBuf[i]) return;
      dBuf[i] = dv;
    }
    g[i] = c;
  }
  function pxd(x, y, c, dv) {
    const xi = Math.round(x), yi = Math.round(y);
    if (c <= 0 || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (dv < dBuf[i]) return;
    dBuf[i] = dv;
    g[i] = c;
  }
  function layer(fn, ol, depthMode) {
    tmpG.fill(0);
    tmpD.fill(-1e9);
    const prevG = g, prevD = dBuf, prevM = useDepth;
    g = tmpG; dBuf = tmpD; useDepth = !!depthMode;
    fn();
    g = prevG; dBuf = prevD; useDepth = prevM;
    const oc = ol === undefined ? 1 : ol;
    if (oc > 0) {
      for (let y = 1; y < S - 1; y++) {
        const row = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = row + x;
          if (tmpG[i]) continue;
          if (tmpG[i - 1] || tmpG[i + 1] || tmpG[i - S] || tmpG[i + S]) {
            mainG[i] = oc;
            if (prevM) dep[i] = Math.max(dep[i], -1e8);
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmpG[i]) {
        mainG[i] = tmpG[i];
        if (prevM) dep[i] = tmpD[i];
      }
    }
  }
  function flush(ol) {
    outG.set(mainG);
    const oc = ol === undefined ? 1 : ol;
    if (oc > 0) {
      for (let y = 1; y < S - 1; y++) {
        const row = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = row + x;
          if (mainG[i]) continue;
          if (mainG[i - 1] || mainG[i + 1] || mainG[i - S] || mainG[i + S]) outG[i] = oc;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = outG[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function inRR(u, v, u0, v0, w, h, r) {
    if (u < u0 || v < v0 || u >= u0 + w || v >= v0 + h) return false;
    const dx = Math.max(u0 + r - u, 0, u - (u0 + w - 1 - r));
    const dy = Math.max(v0 + r - v, 0, v - (v0 + h - 1 - r));
    return dx * dx + dy * dy <= r * r + 0.35;
  }
  function iso(ox, oy, x, y, z) {
    return [ox + x - y, oy + Math.floor((x + y) * 0.5) - z];
  }
  // Exact 2:1 iso box with crisp top (bright), left (+y, lit), right (+x, dark) faces
  function isoBox(ox, oy, x0, y0, z0, x1, y1, z1, cTop, cLeft, cRight, cEdgeHi) {
    const ix0 = Math.round(x0), iy0 = Math.round(y0), iz0 = Math.round(z0);
    const ix1 = Math.round(x1), iy1 = Math.round(y1), iz1 = Math.round(z1);
    const dxMin = Math.floor(ix0 - iy1 - 1), dxMax = Math.ceil(ix1 - iy0 + 1);
    // Top face (z = iz1)
    const tyMin = Math.floor(oy + (ix0 + iy0) * 0.5 - iz1 - 1);
    const tyMax = Math.ceil(oy + (ix1 + iy1) * 0.5 - iz1 + 1);
    for (let sy = tyMin; sy <= tyMax; sy++) {
      for (let sx = ox + dxMin; sx <= ox + dxMax; sx++) {
        const dx = sx - ox, dy = sy - (oy - iz1);
        const x = dy + dx * 0.5, y = dy - dx * 0.5;
        if (x >= ix0 - 0.01 && x <= ix1 + 0.01 && y >= iy0 - 0.01 && y <= iy1 + 0.01) {
          let c = typeof cTop === "function" ? cTop(x, y) : cTop;
          if (cEdgeHi && (x < ix0 + 1.1 || y < iy0 + 1.1)) c = cEdgeHi;
          if (c) pxd(sx, sy, c, x + y + iz1);
        }
      }
    }
    // Left-front face (y = iy1)
    const lxMin = ox + ix0 - iy1, lxMax = ox + ix1 - iy1;
    for (let sx = lxMin; sx <= lxMax; sx++) {
      const x = sx - ox + iy1;
      const syTop = Math.floor(oy + (x + iy1) * 0.5 - iz1);
      const syBot = Math.floor(oy + (x + iy1) * 0.5 - iz0);
      for (let sy = syTop; sy <= syBot; sy++) {
        const z = oy + Math.floor((x + iy1) * 0.5) - sy;
        const c = typeof cLeft === "function" ? cLeft(x, z) : cLeft;
        if (c) pxd(sx, sy, c, x + iy1 + z + 0.1);
      }
    }
    // Right-front face (x = ix1)
    const rxMin = ox + ix1 - iy1, rxMax = ox + ix1 - iy0;
    for (let sx = rxMin; sx <= rxMax; sx++) {
      const y = ox + ix1 - sx;
      const syTop = Math.floor(oy + (ix1 + y) * 0.5 - iz1);
      const syBot = Math.floor(oy + (ix1 + y) * 0.5 - iz0);
      for (let sy = syTop; sy <= syBot; sy++) {
        const z = oy + Math.floor((ix1 + y) * 0.5) - sy;
        const c = typeof cRight === "function" ? cRight(y, z) : cRight;
        if (c) pxd(sx, sy, c, ix1 + y + z + 0.15);
      }
    }
  }
  // Upright 2:1 extruded slab facing down-left (front face in (u, v) where u=x left->right, v=0..h top->bottom, extrudes thick px up-right)
  function slabY(ox, oy, w, h, thick, maskFn, frontFn, topCol, sideCol, midCol, innerBevel) {
    const m = new Uint8Array(w * h);
    for (let v = 0; v < h; v++) {
      for (let u = 0; u < w; u++) {
        if (maskFn(u, v)) m[v * w + u] = 1;
      }
    }
    const at = (u, v) => (u >= 0 && u < w && v >= 0 && v < h && m[v * w + u]) ? 1 : 0;
    const cls = new Uint8Array(w * h);
    for (let v = 0; v < h; v++) {
      for (let u = 0; u < w; u++) {
        if (!m[v * w + u]) continue;
        const up = at(u, v - 1), rt = at(u + 1, v);
        if (!up && rt) cls[v * w + u] = 1; // top
        else if (up && !rt) cls[v * w + u] = 2; // right side
        else if (!up && !rt) {
          const lf = at(u - 1, v), dn = at(u, v + 1);
          cls[v * w + u] = (lf && !dn) ? 1 : (dn && !lf) ? 2 : 3;
        } else {
          cls[v * w + u] = (!at(u + 1, v - 1)) ? 3 : 2;
        }
      }
    }
    const T = Math.max(0, Math.round(thick));
    for (let d = T; d >= 1; d--) {
      for (let v = 0; v < h; v++) {
        for (let u = 0; u < w; u++) {
          const k = cls[v * w + u];
          if (!k) continue;
          const sx = ox + u + d;
          const sy = oy + Math.floor((u - d) * 0.5) + v;
          let c = k === 1 ? topCol : k === 2 ? sideCol : (midCol || topCol);
          if (innerBevel && d === 1 && k === 1) c = innerBevel;
          if (typeof c === "function") c = c(u, v, d, k);
          if (c) px(sx, sy, c);
        }
      }
    }
    for (let v = 0; v < h; v++) {
      for (let u = 0; u < w; u++) {
        if (!m[v * w + u]) continue;
        const sx = ox + u;
        const sy = oy + Math.floor(u * 0.5) + v;
        const c = frontFn(u, v, at);
        if (c) px(sx, sy, c);
      }
    }
  }
  // Flat 2:1 extruded slab lying on tabletop (front walls extrude downward by thick px; top face at top!)
  function slabZ(ox, oy, w, h, thick, maskFn, topFn, leftWallCol, rightWallCol) {
    const T = Math.max(0, Math.round(thick));
    const m = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (maskFn(x, y)) m[y * w + x] = 1;
      }
    }
    const at = (x, y) => (x >= 0 && x < w && y >= 0 && y < h && m[y * w + x]) ? 1 : 0;
    const dxMin = -h - 1, dxMax = w + 1;
    const dyMin = -1, dyMax = Math.ceil((w + h) * 0.5) + 1;
    // Extrude walls bottom-to-top, then top face
    for (let k = T; k >= 1; k--) {
      for (let sy = oy + dyMin; sy <= oy + dyMax; sy++) {
        for (let sx = ox + dxMin; sx <= ox + dxMax; sx++) {
          const dx = sx - ox, dy = sy - oy;
          const x = dy + dx * 0.5, y = dy - dx * 0.5;
          const xi = Math.round(x), yi = Math.round(y);
          if (!at(xi, yi)) continue;
          const fL = !at(xi, yi + 1);
          const fR = !at(xi + 1, yi);
          let c = 0;
          if (fR && !fL) c = typeof rightWallCol === "function" ? rightWallCol(xi, yi, k) : rightWallCol;
          else if (fL && !fR) c = typeof leftWallCol === "function" ? leftWallCol(xi, yi, k) : leftWallCol;
          else c = typeof rightWallCol === "function" ? rightWallCol(xi, yi, k) : rightWallCol;
          if (c) px(sx, sy + k, c);
        }
      }
    }
    for (let sy = oy + dyMin; sy <= oy + dyMax; sy++) {
      for (let sx = ox + dxMin; sx <= ox + dxMax; sx++) {
        const dx = sx - ox, dy = sy - oy;
        const x = dy + dx * 0.5, y = dy - dx * 0.5;
        const xi = Math.round(x), yi = Math.round(y);
        if (!at(xi, yi)) continue;
        const c = topFn(xi, yi, at);
        if (c) px(sx, sy, c);
      }
    }
  }
  function disc2d(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = (i - cx) / rx, dy = (j - cy) / ry;
        if (dx * dx + dy * dy <= 1.0) px(i, j, c);
      }
    }
  }
  function line2d(x0, y0, x1, y1, c, rad) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    const r = rad || 0;
    while (true) {
      if (r <= 0) px(x0, y0, c);
      else disc2d(x0, y0, r, r, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function sphere3d(cx, cy, r, cSh, cMid, cHi, cSpec, dv) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = (i - cx) / r, dy = (j - cy) / r;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1.0) continue;
        const ld = (dx + 0.36) * (dx + 0.36) + (dy + 0.40) * (dy + 0.40);
        let c = cMid;
        if (d2 > 0.56 && dx + dy > 0.14) c = cSh;
        else if (ld < 0.14 && cSpec) c = cSpec;
        else if (ld < 0.44 && cHi) c = cHi;
        if (dv !== undefined) pxd(i, j, c, dv);
        else px(i, j, c);
      }
    }
  }
  function poly2d(pts, c) {
    let minY = S, maxY = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    const y0 = Math.max(2, Math.floor(minY)), y1 = Math.min(S - 3, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k < xs.length; k += 2) {
        const xa = Math.ceil(xs[k]), xb = Math.floor(xs[k + 1]);
        for (let x = xa; x <= xb; x++) px(x, y, c);
      }
    }
  }
  // 2D star mask for extruded 3D 4-point star
  function star4Mask(u, v, cx, cy, r, w) {
    const dx = Math.abs(u - cx), dy = Math.abs(v - cy);
    if (dx > r || dy > r) return false;
    return (dx / r + dy / w <= 0.98) || (dy / r + dx / w <= 0.98);
  }
  // Vertical 3D cylinder (bright top ellipse, shaded side curved left->right)
  function cylZ(cx, cyBot, h, rx, ry, cTop, cTopHi, cWallFn, seamColor) {
    const cyTop = cyBot - h;
    for (let y = Math.floor(cyTop); y <= Math.ceil(cyBot + ry); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx;
        if (Math.abs(u) > 1.0) continue;
        const botArc = cyBot + Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        if (y > botArc) continue;
        const topArc = cyTop + Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        if (y >= topArc) {
          let c = cWallFn(u, y - topArc, h);
          if (seamColor && Math.abs(y - topArc) < 0.9) c = seamColor;
          if (c) px(x, y, c);
        }
      }
    }
    for (let y = Math.floor(cyTop - ry - 1); y <= Math.ceil(cyTop + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cyTop) / ry;
        const rr = u * u + v * v;
        if (rr > 1.0) continue;
        let c = (u < -0.1 && v < 0.1 && rr < 0.55) ? cTopHi : cTop;
        if (c) px(x, y, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    clear();

    const sweep = -Math.PI / 2 + u * Math.PI * 2;
    const keyTilt = u < 0.35 ? ease(u / 0.35) * 4 : u < 0.65 ? 4 : (1 - ease((u - 0.65) / 0.35)) * 4;

    // Chunky extruded 3D green outer ring facing down-left
    const R = 23, sz = R * 2 + 3, c0 = R + 1;
    const ox = 13, oy = 10;
    layer(() => {
      slabY(ox, oy, sz, sz, 7,
        (i, j) => {
          const d = Math.hypot(i - c0, j - c0);
          return d >= 18.2 && d <= R;
        },
        (i, j) => {
          const dx = i - c0, dy = j - c0;
          let a = Math.atan2(dy, dx);
          while (a < sweep) a += Math.PI * 2;
          if (a <= sweep + 1.35) return a <= sweep + 0.85 ? 11 : 4;
          return dy < -5 ? 4 : (dy > 10 ? 2 : 3);
        },
        4, 2, 3
      );
    }, 1);

    // 3D sculpted blue user bust centered inside the green ring
    layer(() => {
      // Shoulders extruded slab
      slabY(ox + 9, oy + Math.floor(9 * 0.5) + 21, 28, 17, 5,
        (i, j) => Math.hypot((i - 14) / 13.0, (j - 16) / 12.0) <= 1.0 && j < 16,
        (i, j) => (j < 6 ? 7 : i > 18 ? 5 : 6),
        7, 5, 6
      );
      // Glossy 3D head sphere
      sphere3d(ox + 23, oy + 26, 7.6, 5, 6, 7, 11);
    }, 1);

    // Overlapping chunky golden 3D key at lower-right front
    const kx = 48, ky = Math.round(45 - keyTilt * 0.5);
    layer(() => {
      const kMask = (i, j) => {
        if (Math.hypot(i - 6, j - 11) <= 5.8 && Math.hypot(i - 6, j - 11) >= 2.2) return true;
        if (i >= 10 && i <= 23 && j >= 9 && j <= 13) return true;
        if ((i >= 16 && i <= 18 && j >= 13 && j <= 17) || (i >= 20 && i <= 22 && j >= 13 && j <= 18)) return true;
        return false;
      };
      slabY(kx - 7, ky - 9, 25, 20, 4, kMask,
        (i, j) => (j <= 9 ? 10 : j >= 15 ? 8 : 9),
        10, 8, 9, 11
      );
    }, 1);

    flush(1);
    return canvas;
  };
})();
return passkey_auth_iso;
},
function(){
const magic_link_mail_iso = (() => {
  const PAL = [
    [0,0,0],
    [22,20,40],     // 1 outline
    [164,180,210],  // 2 envelope dark side
    [222,232,248],  // 3 envelope front mid
    [255,255,255],  // 4 pure white top/spec
    [110,132,172],  // 5 fold shadow / inside
    [18,68,164],    // 6 link dark side
    [48,142,244],   // 7 link blue mid
    [126,208,255],  // 8 link top bright
    [192,106,14],   // 9 star dark side
    [255,196,38],   // 10 star mid
    [255,244,148]   // 11 star top bright
  ];
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const mainG = new Uint8Array(S * S);
  const tmpG = new Uint8Array(S * S);
  const outG = new Uint8Array(S * S);
  const dep = new Float32Array(S * S);
  const tmpD = new Float32Array(S * S);
  let g = mainG;
  let dBuf = dep;
  let useDepth = false;

  function clear() {
    mainG.fill(0);
    dep.fill(-1e9);
    g = mainG;
    dBuf = dep;
    useDepth = false;
  }
  function px(x, y, c, z) {
    const xi = Math.round(x), yi = Math.round(y);
    if (c <= 0 || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (useDepth) {
      const dv = z === undefined ? 0 : z;
      if (dv < dBuf[i]) return;
      dBuf[i] = dv;
    }
    g[i] = c;
  }
  function pxd(x, y, c, dv) {
    const xi = Math.round(x), yi = Math.round(y);
    if (c <= 0 || xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    const i = yi * S + xi;
    if (dv < dBuf[i]) return;
    dBuf[i] = dv;
    g[i] = c;
  }
  function layer(fn, ol, depthMode) {
    tmpG.fill(0);
    tmpD.fill(-1e9);
    const prevG = g, prevD = dBuf, prevM = useDepth;
    g = tmpG; dBuf = tmpD; useDepth = !!depthMode;
    fn();
    g = prevG; dBuf = prevD; useDepth = prevM;
    const oc = ol === undefined ? 1 : ol;
    if (oc > 0) {
      for (let y = 1; y < S - 1; y++) {
        const row = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = row + x;
          if (tmpG[i]) continue;
          if (tmpG[i - 1] || tmpG[i + 1] || tmpG[i - S] || tmpG[i + S]) {
            mainG[i] = oc;
            if (prevM) dep[i] = Math.max(dep[i], -1e8);
          }
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmpG[i]) {
        mainG[i] = tmpG[i];
        if (prevM) dep[i] = tmpD[i];
      }
    }
  }
  function flush(ol) {
    outG.set(mainG);
    const oc = ol === undefined ? 1 : ol;
    if (oc > 0) {
      for (let y = 1; y < S - 1; y++) {
        const row = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = row + x;
          if (mainG[i]) continue;
          if (mainG[i - 1] || mainG[i + 1] || mainG[i - S] || mainG[i + S]) outG[i] = oc;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = outG[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function inRR(u, v, u0, v0, w, h, r) {
    if (u < u0 || v < v0 || u >= u0 + w || v >= v0 + h) return false;
    const dx = Math.max(u0 + r - u, 0, u - (u0 + w - 1 - r));
    const dy = Math.max(v0 + r - v, 0, v - (v0 + h - 1 - r));
    return dx * dx + dy * dy <= r * r + 0.35;
  }
  function iso(ox, oy, x, y, z) {
    return [ox + x - y, oy + Math.floor((x + y) * 0.5) - z];
  }
  // Exact 2:1 iso box with crisp top (bright), left (+y, lit), right (+x, dark) faces
  function isoBox(ox, oy, x0, y0, z0, x1, y1, z1, cTop, cLeft, cRight, cEdgeHi) {
    const ix0 = Math.round(x0), iy0 = Math.round(y0), iz0 = Math.round(z0);
    const ix1 = Math.round(x1), iy1 = Math.round(y1), iz1 = Math.round(z1);
    const dxMin = Math.floor(ix0 - iy1 - 1), dxMax = Math.ceil(ix1 - iy0 + 1);
    // Top face (z = iz1)
    const tyMin = Math.floor(oy + (ix0 + iy0) * 0.5 - iz1 - 1);
    const tyMax = Math.ceil(oy + (ix1 + iy1) * 0.5 - iz1 + 1);
    for (let sy = tyMin; sy <= tyMax; sy++) {
      for (let sx = ox + dxMin; sx <= ox + dxMax; sx++) {
        const dx = sx - ox, dy = sy - (oy - iz1);
        const x = dy + dx * 0.5, y = dy - dx * 0.5;
        if (x >= ix0 - 0.01 && x <= ix1 + 0.01 && y >= iy0 - 0.01 && y <= iy1 + 0.01) {
          let c = typeof cTop === "function" ? cTop(x, y) : cTop;
          if (cEdgeHi && (x < ix0 + 1.1 || y < iy0 + 1.1)) c = cEdgeHi;
          if (c) pxd(sx, sy, c, x + y + iz1);
        }
      }
    }
    // Left-front face (y = iy1)
    const lxMin = ox + ix0 - iy1, lxMax = ox + ix1 - iy1;
    for (let sx = lxMin; sx <= lxMax; sx++) {
      const x = sx - ox + iy1;
      const syTop = Math.floor(oy + (x + iy1) * 0.5 - iz1);
      const syBot = Math.floor(oy + (x + iy1) * 0.5 - iz0);
      for (let sy = syTop; sy <= syBot; sy++) {
        const z = oy + Math.floor((x + iy1) * 0.5) - sy;
        const c = typeof cLeft === "function" ? cLeft(x, z) : cLeft;
        if (c) pxd(sx, sy, c, x + iy1 + z + 0.1);
      }
    }
    // Right-front face (x = ix1)
    const rxMin = ox + ix1 - iy1, rxMax = ox + ix1 - iy0;
    for (let sx = rxMin; sx <= rxMax; sx++) {
      const y = ox + ix1 - sx;
      const syTop = Math.floor(oy + (ix1 + y) * 0.5 - iz1);
      const syBot = Math.floor(oy + (ix1 + y) * 0.5 - iz0);
      for (let sy = syTop; sy <= syBot; sy++) {
        const z = oy + Math.floor((ix1 + y) * 0.5) - sy;
        const c = typeof cRight === "function" ? cRight(y, z) : cRight;
        if (c) pxd(sx, sy, c, ix1 + y + z + 0.15);
      }
    }
  }
  // Upright 2:1 extruded slab facing down-left (front face in (u, v) where u=x left->right, v=0..h top->bottom, extrudes thick px up-right)
  function slabY(ox, oy, w, h, thick, maskFn, frontFn, topCol, sideCol, midCol, innerBevel) {
    const m = new Uint8Array(w * h);
    for (let v = 0; v < h; v++) {
      for (let u = 0; u < w; u++) {
        if (maskFn(u, v)) m[v * w + u] = 1;
      }
    }
    const at = (u, v) => (u >= 0 && u < w && v >= 0 && v < h && m[v * w + u]) ? 1 : 0;
    const cls = new Uint8Array(w * h);
    for (let v = 0; v < h; v++) {
      for (let u = 0; u < w; u++) {
        if (!m[v * w + u]) continue;
        const up = at(u, v - 1), rt = at(u + 1, v);
        if (!up && rt) cls[v * w + u] = 1; // top
        else if (up && !rt) cls[v * w + u] = 2; // right side
        else if (!up && !rt) {
          const lf = at(u - 1, v), dn = at(u, v + 1);
          cls[v * w + u] = (lf && !dn) ? 1 : (dn && !lf) ? 2 : 3;
        } else {
          cls[v * w + u] = (!at(u + 1, v - 1)) ? 3 : 2;
        }
      }
    }
    const T = Math.max(0, Math.round(thick));
    for (let d = T; d >= 1; d--) {
      for (let v = 0; v < h; v++) {
        for (let u = 0; u < w; u++) {
          const k = cls[v * w + u];
          if (!k) continue;
          const sx = ox + u + d;
          const sy = oy + Math.floor((u - d) * 0.5) + v;
          let c = k === 1 ? topCol : k === 2 ? sideCol : (midCol || topCol);
          if (innerBevel && d === 1 && k === 1) c = innerBevel;
          if (typeof c === "function") c = c(u, v, d, k);
          if (c) px(sx, sy, c);
        }
      }
    }
    for (let v = 0; v < h; v++) {
      for (let u = 0; u < w; u++) {
        if (!m[v * w + u]) continue;
        const sx = ox + u;
        const sy = oy + Math.floor(u * 0.5) + v;
        const c = frontFn(u, v, at);
        if (c) px(sx, sy, c);
      }
    }
  }
  // Flat 2:1 extruded slab lying on tabletop (front walls extrude downward by thick px; top face at top!)
  function slabZ(ox, oy, w, h, thick, maskFn, topFn, leftWallCol, rightWallCol) {
    const T = Math.max(0, Math.round(thick));
    const m = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (maskFn(x, y)) m[y * w + x] = 1;
      }
    }
    const at = (x, y) => (x >= 0 && x < w && y >= 0 && y < h && m[y * w + x]) ? 1 : 0;
    const dxMin = -h - 1, dxMax = w + 1;
    const dyMin = -1, dyMax = Math.ceil((w + h) * 0.5) + 1;
    // Extrude walls bottom-to-top, then top face
    for (let k = T; k >= 1; k--) {
      for (let sy = oy + dyMin; sy <= oy + dyMax; sy++) {
        for (let sx = ox + dxMin; sx <= ox + dxMax; sx++) {
          const dx = sx - ox, dy = sy - oy;
          const x = dy + dx * 0.5, y = dy - dx * 0.5;
          const xi = Math.round(x), yi = Math.round(y);
          if (!at(xi, yi)) continue;
          const fL = !at(xi, yi + 1);
          const fR = !at(xi + 1, yi);
          let c = 0;
          if (fR && !fL) c = typeof rightWallCol === "function" ? rightWallCol(xi, yi, k) : rightWallCol;
          else if (fL && !fR) c = typeof leftWallCol === "function" ? leftWallCol(xi, yi, k) : leftWallCol;
          else c = typeof rightWallCol === "function" ? rightWallCol(xi, yi, k) : rightWallCol;
          if (c) px(sx, sy + k, c);
        }
      }
    }
    for (let sy = oy + dyMin; sy <= oy + dyMax; sy++) {
      for (let sx = ox + dxMin; sx <= ox + dxMax; sx++) {
        const dx = sx - ox, dy = sy - oy;
        const x = dy + dx * 0.5, y = dy - dx * 0.5;
        const xi = Math.round(x), yi = Math.round(y);
        if (!at(xi, yi)) continue;
        const c = topFn(xi, yi, at);
        if (c) px(sx, sy, c);
      }
    }
  }
  function disc2d(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = (i - cx) / rx, dy = (j - cy) / ry;
        if (dx * dx + dy * dy <= 1.0) px(i, j, c);
      }
    }
  }
  function line2d(x0, y0, x1, y1, c, rad) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    const r = rad || 0;
    while (true) {
      if (r <= 0) px(x0, y0, c);
      else disc2d(x0, y0, r, r, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function sphere3d(cx, cy, r, cSh, cMid, cHi, cSpec, dv) {
    const x0 = Math.floor(cx - r - 1), x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1), y1 = Math.ceil(cy + r + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = (i - cx) / r, dy = (j - cy) / r;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1.0) continue;
        const ld = (dx + 0.36) * (dx + 0.36) + (dy + 0.40) * (dy + 0.40);
        let c = cMid;
        if (d2 > 0.56 && dx + dy > 0.14) c = cSh;
        else if (ld < 0.14 && cSpec) c = cSpec;
        else if (ld < 0.44 && cHi) c = cHi;
        if (dv !== undefined) pxd(i, j, c, dv);
        else px(i, j, c);
      }
    }
  }
  function poly2d(pts, c) {
    let minY = S, maxY = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    const y0 = Math.max(2, Math.floor(minY)), y1 = Math.min(S - 3, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k < xs.length; k += 2) {
        const xa = Math.ceil(xs[k]), xb = Math.floor(xs[k + 1]);
        for (let x = xa; x <= xb; x++) px(x, y, c);
      }
    }
  }
  // 2D star mask for extruded 3D 4-point star
  function star4Mask(u, v, cx, cy, r, w) {
    const dx = Math.abs(u - cx), dy = Math.abs(v - cy);
    if (dx > r || dy > r) return false;
    return (dx / r + dy / w <= 0.98) || (dy / r + dx / w <= 0.98);
  }
  // Vertical 3D cylinder (bright top ellipse, shaded side curved left->right)
  function cylZ(cx, cyBot, h, rx, ry, cTop, cTopHi, cWallFn, seamColor) {
    const cyTop = cyBot - h;
    for (let y = Math.floor(cyTop); y <= Math.ceil(cyBot + ry); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx;
        if (Math.abs(u) > 1.0) continue;
        const botArc = cyBot + Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        if (y > botArc) continue;
        const topArc = cyTop + Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        if (y >= topArc) {
          let c = cWallFn(u, y - topArc, h);
          if (seamColor && Math.abs(y - topArc) < 0.9) c = seamColor;
          if (c) px(x, y, c);
        }
      }
    }
    for (let y = Math.floor(cyTop - ry - 1); y <= Math.ceil(cyTop + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cyTop) / ry;
        const rr = u * u + v * v;
        if (rr > 1.0) continue;
        let c = (u < -0.1 && v < 0.1 && rr < 0.55) ? cTopHi : cTop;
        if (c) px(x, y, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    clear();

    const floatY = Math.round(Math.sin(u * Math.PI * 2) * 2.5);
    const starTwinkle = (u >= 0.18 && u < 0.32) || (u >= 0.56 && u < 0.70);

    // Back open triangle flap of 3D white envelope
    const ox = 15, oy = 30, W = 43, H = 23;
    layer(() => {
      const pL = [ox + 2, oy + 2];
      const pR = [ox + W - 2, oy + Math.floor((W - 2) * 0.5) + 2];
      const pT = [ox + 22, oy - 7];
      poly2d([pL, pT, pR], 2);
      poly2d([[pL[0] + 2, pL[1]], [pT[0], pT[1] + 2], [pR[0] - 2, pR[1]]], 5);
    }, 1);

    // Rising chunky 3D interlocking blue chain link above envelope mouth
    const ly = 23 + floatY;
    for (const [lx, ly0, cDk, cMd, cHi] of [[27, ly + 2, 6, 7, 8], [38, ly - 5, 6, 8, 4]]) {
      layer(() => {
        slabY(lx - 8, ly0 - 6, 17, 13, 3,
          (i, j) => {
            const dx = (i - 8) / 7.2, dy = (j - 6) / 4.8;
            const d = dx * dx + dy * dy;
            return d <= 1.0 && d >= 0.34;
          },
          (i, j) => (j < 5 ? cHi : j > 8 ? cDk : cMd),
          cHi, cDk, cMd
        );
      }, 1);
    }

    // Thick white 3D front envelope pocket covering bottom of link
    layer(() => {
      slabY(ox, oy, W, H, 7,
        (i, j) => inRR(i, j, 0, 0, W, H, 3),
        (i, j) => {
          const mid = 21;
          const vLine = Math.abs(j - (11 - Math.abs(i - mid) * 0.52));
          const botV = j > 10 && Math.abs(j - (11 + Math.abs(i - mid) * 0.55)) < 1.1;
          if (vLine < 0.9 || botV) return 2;
          if (j === 0 || i === 0) return 4;
          if (j >= H - 2) return 2;
          return 3;
        },
        4, 2, 3
      );
    }, 1);

    // Twinkling extruded golden 4-point star at upper right
    const sx = 59, sy = 23 + Math.round(floatY * 0.5);
    layer(() => {
      const sr = starTwinkle ? 7 : 5;
      const sw = sr * 2 + 3, sc = sr + 1;
      slabY(sx - sc, sy - sc - 2, sw, sw, 2,
        (i, j) => star4Mask(i, j, sc, sc, sr, 2.0),
        (i, j) => (Math.hypot(i - sc, j - sc) < 1.8 ? 4 : (i < sc && j < sc) ? 11 : 10),
        11, 9, 10
      );
      if (starTwinkle) { px(sx - 8, sy - 4, 11); px(sx + 7, sy + 5, 11); }
    }, 1);

    flush(1);
    return canvas;
  };
})();
return magic_link_mail_iso;
}
]);
