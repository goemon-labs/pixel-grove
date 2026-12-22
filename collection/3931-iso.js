window.pixelBatch("3931-iso",[
function(){
const oauth_connect_iso = (() => {
  const PAL = [
    [0,0,0],
    [20,20,40],     // 1 outline
    [18,68,164],    // 2 blue dark side
    [48,142,244],   // 3 blue front mid
    [126,208,255],  // 4 blue top bright
    [16,100,64],    // 5 green dark side
    [42,196,112],   // 6 green front mid
    [134,244,178],  // 7 green top bright
    [188,126,18],   // 8 gold dark
    [255,212,68],   // 9 gold mid/bright
    [255,255,255]   // 10 pure white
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

    const pT = u < 0.62 ? u / 0.62 : -1;
    const endGlow = u >= 0.56 && u < 0.84;

    // Center opposing 3D blue arrows aligned on 2:1 plane
    layer(() => {
      // Upper arrow -> down-right
      slabY(28, 29, 21, 13, 3,
        (i, j) => (j >= 4 && j <= 7 && i <= 14) || (i >= 13 && Math.abs(j - 5.5) <= Math.max(0, (20 - i) * 0.85)),
        (i, j) => (j <= 4 ? 4 : 3),
        4, 2, 3
      );
      // Lower arrow -> up-left
      slabY(27, 41, 21, 13, 3,
        (i, j) => (j >= 4 && j <= 7 && i >= 6) || (i <= 7 && Math.abs(j - 5.5) <= Math.max(0, i * 0.85)),
        (i, j) => (j <= 4 ? 3 : 2),
        4, 2, 2
      );
      if (pT >= 0) {
        const u1 = 2 + pT * 15, u2 = 18 - pT * 15;
        disc2d(28 + u1, 29 + Math.floor(u1 * 0.5) + 5, 2.1, 2.1, 10);
        disc2d(27 + u2, 41 + Math.floor(u2 * 0.5) + 5, 2.1, 2.1, 10);
      }
    }, 1);

    // Left: chunky 3D blue circular person badge
    layer(() => {
      slabY(7, 17, 23, 23, 6,
        (i, j) => Math.hypot(i - 11, j - 11) <= 10.5,
        (i, j) => {
          const dx = i - 11, dy = j - 11;
          // Crisp white embossed user head & shoulders
          if (Math.hypot(dx, dy + 3.2) <= 3.3) return 10;
          if (dy >= 1 && Math.hypot(dx / 6.0, (dy - 8) / 6.0) <= 1.0 && Math.hypot(dx, dy) <= 9.2) return 10;
          if (endGlow) return dy < -2 ? 10 : 4;
          return dy < -4 ? 4 : (dy > 5 ? 2 : 3);
        },
        endGlow ? 10 : 4, 2, 3
      );
    }, 1);

    // Right: chunky 3D emerald green shield badge with golden key emblem
    const shMask = (i, j) => {
      const x = i - 11, y = j - 12;
      if (y < -11 || y > 12) return false;
      const hw = y < 0 ? 10.2 : Math.max(0, 10.2 * (1 - Math.pow(y / 12.2, 1.3)));
      const topS = y < -8 ? Math.abs(x) <= 8.5 + (y + 11) * 0.6 : true;
      return Math.abs(x) <= hw && topS;
    };
    layer(() => {
      slabY(46, 33, 23, 25, 6, shMask,
        (i, j) => {
          // Golden keyhole/key icon
          if (Math.hypot(i - 11, j - 8.5) <= 3.2) return (i === 10 && j === 7) ? 10 : 9;
          if (i >= 10 && i <= 12 && j >= 11 && j <= 17) return 8;
          if (i >= 11 && i <= 14 && j >= 14 && j <= 15) return 9;
          if (endGlow) return 7;
          if (j <= 2 || i <= 2) return 7;
          if (j >= 20 || i >= 19) return 5;
          return 6;
        },
        endGlow ? 10 : 7, 5, 6
      );
    }, 1);

    flush(1);
    return canvas;
  };
})();
return oauth_connect_iso;
},
function(){
const privacy_incognito_iso = (() => {
  const PAL = [
    [0,0,0],
    [14,14,24],     // 1 outline
    [26,28,42],     // 2 dark right side
    [48,54,76],     // 3 mid front
    [88,96,128],    // 4 lit bevel
    [142,152,184],  // 5 ribbon band
    [198,212,234],  // 6 divider shadow / glint tail
    [255,255,255],  // 7 pure white
    [40,56,84],     // 8 lens dark blue-gray
    [98,140,184]    // 9 lens mid tint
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

    const dip = u < 0.35 ? ease(u / 0.35) * 2.5 : u < 0.65 ? 2.5 : (1 - ease((u - 0.65) / 0.35)) * 2.5;
    const hy = Math.round(dip);
    const glintU = (u >= 0.22 && u < 0.72) ? -6 + ((u - 0.22) / 0.50) * 58 : -99;

    // Thick white 3D divider bar angled along 2:1 plane
    const ox = 15, oy = 26;
    layer(() => {
      slabY(ox, oy, 44, 4, 4,
        (i, j) => inRR(i, j, 0, 0, 44, 4, 1.5),
        (i, j) => (j <= 1 ? 7 : 6),
        7, 6, 7
      );
    }, 1);

    // Pair of thick-rimmed 3D round spectacles with sweeping reflection!
    layer(() => {
      slabY(ox + 15, oy + Math.floor(15 * 0.5) + 10, 14, 4, 4,
        () => true, () => 3, 4, 2, 3
      );
      for (const lx of [11, 33]) {
        const cx0 = ox + lx - 8;
        const cy0 = oy + Math.floor(lx * 0.5) + 4;
        slabY(cx0, cy0, 17, 17, 5,
          (i, j) => Math.hypot(i - 8, j - 8) <= 8.2,
          (i, j) => {
            const d = Math.hypot(i - 8, j - 8);
            if (d >= 5.8) return (j < 5 && i < 9) ? 4 : (j > 12 ? 2 : 3);
            const gpos = (lx - 11 + i + j * 0.55) - glintU;
            if (glintU > -5 && gpos >= 0 && gpos < 3.6) return 7;
            if (glintU > -5 && gpos >= 3.6 && gpos < 5.6) return 6;
            if (Math.hypot(i - 6.5, j - 6.5) <= 3.2 && d < 5.2) return 9;
            return 8;
          },
          4, 2, 3
        );
      }
    }, 1);

    // Stylish 3D sculpted black fedora hat sitting tightly above white bar
    const fx = 39, fy = 26 + hy;
    layer(() => {
      slabZ(fx - 2, fy - 12, 26, 26, 3,
        (x, y) => Math.hypot((x - 13) / 14.5, (y - 13) / 11.5) <= 1.0,
        (x, y) => (Math.hypot((x - 13) / 14.5, (y - 13) / 11.5) > 0.84 ? 4 : 3),
        3, 2
      );
      const cMask = (i, j) => {
        const hw = 11.5 - (14 - j) * 0.16;
        if (j < 1 || j > 14) return false;
        if (j < 3 && Math.abs(i - 12) < 4) return false;
        return Math.abs(i - 12) <= hw;
      };
      slabY(fx - 13, fy - 16, 25, 15, 7, cMask,
        (i, j) => {
          if (j >= 10 && j <= 12) return (i < 9) ? 7 : 5;
          if (i < 5 && j < 9) return 4;
          if (i > 16) return 2;
          return 3;
        },
        4, 2, 3
      );
    }, 1);

    flush(1);
    return canvas;
  };
})();
return privacy_incognito_iso;
},
function(){
const cookie_consent_iso = (() => {
  const PAL = [
    [0,0,0],
    [32,18,22],     // 1 outline
    [108,58,24],    // 2 biscuit dark side
    [172,106,48],   // 3 biscuit front mid
    [220,160,86],   // 4 biscuit lit bevel
    [248,208,142],  // 5 biscuit top bright
    [66,34,20],     // 6 chocolate chip dark
    [112,64,38],    // 7 chip highlight
    [16,100,64],    // 8 shield dark side
    [42,196,112],   // 9 shield emerald mid
    [144,250,184],  // 10 shield top bright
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

    const tilt = Math.sin(u * Math.PI * 2) * 0.08;
    const pop = u >= 0.36 && u < 0.60 ? Math.sin(((u - 0.36) / 0.24) * Math.PI) : 0;
    const flash = u >= 0.42 && u < 0.54;

    // Chunky 3D bitten chocolate-chip cookie facing down-left!
    const R = 20, sz = R * 2 + 5, c0 = R + 2;
    const chips = [[-9, -6, 3.0], [-1, -11, 2.5], [-10, 6, 2.8], [-1, 2, 3.1], [6, 10, 2.5], [-5, 13, 2.4], [8, -1, 2.5]];
    const ox = 11, oy = 11;
    layer(() => {
      slabY(ox, oy, sz, sz, 8,
        (i, j) => {
          const dx = i - c0, dy = j - c0;
          const ang = Math.atan2(dy, dx) + tilt;
          const edgeR = R + Math.sin(ang * 7) * 0.85;
          if (Math.hypot(dx, dy) > edgeR) return false;
          // Bite cutout scoops on upper right!
          if (Math.hypot(dx - 16, dy + 15) < 8.8) return false;
          if (Math.hypot(dx - 10, dy + 19) < 5.2) return false;
          if (Math.hypot(dx - 20, dy + 9) < 4.5) return false;
          return true;
        },
        (i, j) => {
          const dx = i - c0, dy = j - c0;
          for (const [cx, cy, cr] of chips) {
            const rx = cx * Math.cos(tilt) - cy * Math.sin(tilt);
            const ry = cx * Math.sin(tilt) + cy * Math.cos(tilt);
            const d = Math.hypot(dx - rx, (dy - ry) * 1.1);
            if (d <= cr) return (dx - rx < -0.6 && dy - ry < -0.6) ? 7 : 6;
          }
          if (Math.hypot(dx, dy) > R - 2.6 && (dx > 0 || dy > 0)) return 2;
          if (dx + dy < -8) return 5;
          if (dx + dy < -2) return 4;
          return 3;
        },
        5, 2, 4
      );
      // Floating cookie crumbs near bite
      disc2d(54, 15, 1.5, 1.5, 4);
      disc2d(48, 10, 1.2, 1.2, 3);
    }, 1);

    // Overlapping chunky emerald green 3D check shield at front-right
    const sy = 40 - Math.round(pop * 3.5);
    const shMask = (i, j) => {
      const x = i - 11, y = j - 12;
      if (y < -11 || y > 11) return false;
      const hw = y < 0 ? 10.5 : Math.max(0, 10.5 * (1 - Math.pow(y / 11.2, 1.35)));
      const topS = y < -8 ? Math.abs(x) <= 9.0 + (y + 11) * 0.6 : true;
      return Math.abs(x) <= hw && topS;
    };
    layer(() => {
      const cx0 = 42, cy0 = sy - 5;
      slabY(cx0, cy0, 23, 24, 5, shMask,
        (i, j) => (flash ? 11 : (j <= 2 || i <= 2) ? 10 : (j >= 20 || i >= 19) ? 8 : 9),
        flash ? 11 : 10, 8, 9
      );
      const ck = flash ? 9 : 11;
      const pt = (lx, ly) => [cx0 + lx, cy0 + Math.floor(lx * 0.5) + ly];
      const p1 = pt(6, 12), p2 = pt(10, 16), p3 = pt(17, 6);
      line2d(p1[0], p1[1] + 1, p2[0], p2[1] + 1, 8, 1.4);
      line2d(p2[0], p2[1] + 1, p3[0], p3[1] + 1, 8, 1.4);
      line2d(p1[0], p1[1], p2[0], p2[1], ck, 1.3);
      line2d(p2[0], p2[1], p3[0], p3[1], ck, 1.3);
    }, 1);

    flush(1);
    return canvas;
  };
})();
return cookie_consent_iso;
},
function(){
const seat_license_iso = (() => {
  const PAL = [
    [0,0,0],
    [20,20,40],     // 1 outline
    [18,68,164],    // 2 blue dark side
    [48,142,244],   // 3 blue front mid
    [126,208,255],  // 4 blue top bright
    [22,126,184],   // 5 cyan dark side
    [68,204,248],   // 6 cyan front mid
    [164,238,255],  // 7 cyan bright
    [255,255,255]   // 8 pure white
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

    let appear = 0;
    if (u >= 0.16 && u < 0.42) appear = ease((u - 0.16) / 0.26);
    else if (u >= 0.42 && u < 0.70) appear = 1.0;
    else if (u >= 0.70 && u < 0.92) appear = 1.0 - ease((u - 0.70) / 0.22);
    const lit = u >= 0.42 && u < 0.62;

    const drawBust = (uOff, cDk, cMd, cHi, scale) => {
      const ox = 10 + uOff;
      const oy = 16 + Math.floor(uOff * 0.5);
      layer(() => {
        // Thick rounded 3D shoulders
        slabY(ox, oy + 16, 16, 15, 5,
          (i, j) => Math.hypot((i - 7.5) / (7.2 * scale), (j - 14) / (11.2 * scale)) <= 1.0 && j < 14,
          (i, j) => (j < 5 ? cHi : i > 10 ? cDk : cMd),
          cHi, cDk, cMd
        );
        // Glossy 3D head sphere
        sphere3d(ox + 7, oy + 12, 5.6 * scale, cDk, cMd, cHi, 8);
      }, 1);
    };

    // Left & middle solid blue 3D user seats
    drawBust(0, 2, 3, 4, 1.0);
    drawBust(19, 2, 3, 4, 1.0);

    // Right: chunky 3D cyan dashed empty seat frame
    const rx = 47, ry = 31;
    layer(() => {
      slabY(rx, ry, 18, 34, 3,
        (i, j) => {
          if (!inRR(i, j, 0, 0, 18, 34, 4)) return false;
          if (inRR(i, j, 2, 2, 14, 30, 3)) return false;
          return ((i + j) % 6) < 4;
        },
        () => (lit ? 8 : 6),
        lit ? 8 : 7, 5, lit ? 8 : 6
      );
      if (appear > 0.16) {
        const sc = 0.5 + 0.5 * appear;
        const cD = appear < 0.5 ? 6 : 5;
        const cM = lit ? 8 : (appear < 0.5 ? 7 : 6);
        slabY(rx + 2, ry + 16, 14, 14, 3,
          (i, j) => Math.hypot((i - 6.5) / (6.2 * sc), (j - 12.5) / (10.0 * sc)) <= 1.0 && j < 13,
          (i, j) => (j < 4 ? 8 : i > 9 ? cD : cM),
          lit ? 8 : 7, cD, cM
        );
        sphere3d(rx + 8, ry + 12, 4.9 * sc, cD, cM, lit ? 8 : 7, 8);
      }
    }, 1);

    if (lit) {
      px(56, 26, 8); px(66, 33, 7); px(49, 26, 7);
    }

    flush(1);
    return canvas;
  };
})();
return seat_license_iso;
},
function(){
const usage_quota_iso = (() => {
  const PAL = [
    [0,0,0],
    [20,18,36],     // 1 outline
    [26,38,76],     // 2 pedestal dark right
    [56,76,126],    // 3 pedestal mid/lit
    [18,116,68],    // 4 green dark
    [48,204,116],   // 5 green mid
    [134,244,174],  // 6 green bright
    [192,130,14],   // 7 yellow dark
    [255,208,42],   // 8 yellow mid
    [255,244,142],  // 9 yellow bright
    [176,62,14],    // 10 orange dark
    [246,120,34],   // 11 orange mid
    [255,196,102],  // 12 orange bright
    [255,255,255]   // 13 white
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

    let k = 0, orangeFlash = false;
    if (u < 0.45) k = ease(u / 0.45);
    else if (u < 0.68) { k = 1; orangeFlash = true; }
    else if (u < 0.94) k = 1 - ease((u - 0.68) / 0.26);
    const nAng = -Math.PI + 0.16 + k * (Math.PI - 0.32);

    // Chunky 3D 3-segment semicircular gauge arch (green / yellow / orange)
    const ox = 11, oy = 11, W = 51, H = 29, cx0 = 25, cy0 = 27;
    layer(() => {
      const segOf = (i, j) => {
        const dx = i - cx0, dy = j - cy0;
        if (dy > 0) return 0;
        const d = Math.hypot(dx, dy);
        if (d < 12.6 || d > 24.0) return 0;
        const a = Math.atan2(dy, dx) + Math.PI;
        if (a >= 0.04 && a <= 0.98) return 1;
        if (a >= 1.07 && a <= 2.07) return 2;
        if (a >= 2.16 && a <= Math.PI - 0.04) return 3;
        return 0;
      };
      slabY(ox, oy, W, H, 7,
        (i, j) => segOf(i, j) > 0,
        (i, j) => {
          const s = segOf(i, j);
          const d = Math.hypot(i - cx0, j - cy0);
          if (s === 1) return d > 21.2 ? 6 : d < 15.0 ? 4 : 5;
          if (s === 2) return d > 21.2 ? 9 : d < 15.0 ? 7 : 8;
          return orangeFlash ? (d > 21.2 ? 13 : 12) : (d > 21.2 ? 12 : d < 15.0 ? 10 : 11);
        },
        (i, j) => {
          const s = segOf(i, j);
          return s === 1 ? 6 : s === 2 ? 9 : (orangeFlash ? 13 : 12);
        },
        (i, j) => {
          const s = segOf(i, j);
          return s === 1 ? 4 : s === 2 ? 7 : 10;
        },
        8
      );
      // Dark-navy beveled 3D pedestal base bar aligned cleanly under arch foot
      slabY(ox - 1, oy + 28, W + 2, 7, 7,
        (i, j) => inRR(i, j, 0, 0, W + 2, 7, 2),
        (i, j) => (j <= 1 ? 3 : 2),
        3, 2, 3
      );
    }, 1);

    // Sweeping dark-navy 3D pointer needle + glossy pivot cap aligned on front face
    layer(() => {
      const pt = (lx, ly) => [ox + Math.round(cx0 + lx), oy + Math.floor((cx0 + lx) * 0.5) + Math.round(cy0 + ly)];
      const cen = pt(0, 0);
      const tip = pt(Math.cos(nAng) * 19.5, Math.sin(nAng) * 19.5);
      const pxL = pt(-Math.sin(nAng) * 3.0, Math.cos(nAng) * 3.0);
      const pxR = pt(Math.sin(nAng) * 3.0, -Math.cos(nAng) * 3.0);
      poly2d([pxL, pxR, tip], 2);
      line2d(cen[0], cen[1], tip[0], tip[1], 3, 0.7);
      sphere3d(cen[0], cen[1], 5.6, 1, 2, 3, 13);
    }, 1);

    if (orangeFlash) { px(64, 42, 13); px(61, 37, 12); }

    flush(1);
    return canvas;
  };
})();
return usage_quota_iso;
},
function(){
const checkout_pay_iso = (() => {
  const PAL = [
    [0,0,0],
    [18,16,34],     // 1 outline
    [20,32,68],     // 2 card dark right
    [40,58,116],    // 3 card front mid
    [82,108,168],   // 4 card top bright
    [12,18,40],     // 5 mag stripe dark
    [192,120,16],   // 6 gold chip / bolt dark
    [255,204,42],   // 7 gold mid
    [255,244,138],  // 8 gold bright
    [16,100,64],    // 9 green badge dark
    [42,196,112],   // 10 green badge mid
    [144,250,184],  // 11 green badge bright
    [255,255,255]   // 12 pure white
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

    const pop = u >= 0.28 && u < 0.52 ? Math.sin(((u - 0.28) / 0.24) * Math.PI) : 0;
    const flash = u >= 0.34 && u < 0.48;
    const dy = -Math.round(pop * 2.5);

    // Chunky dark-navy 3D credit card facing down-left
    const ox = 10, oy = 21 + dy, W = 45, H = 29;
    layer(() => {
      slabY(ox, oy, W, H, 6,
        (i, j) => inRR(i, j, 0, 0, W, H, 5),
        (i, j) => {
          if (j >= 6 && j <= 11) return 5;
          if (j >= 16 && j <= 22 && i >= 6 && i <= 15) {
            if (i === 10 || j === 19) return 6;
            return (j === 16 || i === 6) ? 8 : 7;
          }
          if (j >= 20 && j <= 21 && ((i >= 19 && i <= 25) || (i >= 28 && i <= 34) || (i >= 37 && i <= 40))) return 4;
          if (j === 0 && i >= 4 && i <= 26) return 12;
          if (j === 0 || i === 0) return 4;
          if (j >= H - 2 || i >= W - 2) return 2;
          return 3;
        },
        4, 2, 3
      );
    }, 1);

    // Upper-right chunky 3D emerald check medallion
    const bx = 46, by = 18 + Math.round(dy * 0.6);
    layer(() => {
      slabY(bx - 6, by - 6, 21, 21, 5,
        (i, j) => Math.hypot(i - 10, j - 10) <= 9.5,
        (i, j) => (flash ? 12 : (j < 6 ? 11 : j > 14 ? 9 : 10)),
        flash ? 12 : 11, 9, 10
      );
      const pt = (lx, ly) => [bx - 6 + lx, by - 6 + Math.floor(lx * 0.5) + ly];
      const p1 = pt(6, 10), p2 = pt(9, 14), p3 = pt(15, 6);
      line2d(p1[0], p1[1], p2[0], p2[1], flash ? 10 : 12, 1.4);
      line2d(p2[0], p2[1], p3[0], p3[1], flash ? 10 : 12, 1.4);
    }, 1);

    // Small sharp extruded yellow 3D lightning bolt beside badge
    const bPts = [[7, 0], [0, 9], [5, 9], [3, 17], [12, 7], [7, 7]];
    const inBolt = (px0, py0) => {
      let inside = false;
      for (let i = 0, j = bPts.length - 1; i < bPts.length; j = i++) {
        const xi = bPts[i][0], yi = bPts[i][1], xj = bPts[j][0], yj = bPts[j][1];
        if ((yi > py0) !== (yj > py0) && px0 < (xj - xi) * (py0 - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside;
    };
    layer(() => {
      slabY(56, 36, 13, 18, 3, inBolt,
        (i, j) => (flash ? 12 : (j < 7 ? 8 : 7)),
        flash ? 12 : 8, 6, 7
      );
    }, 1);

    flush(1);
    return canvas;
  };
})();
return checkout_pay_iso;
},
function(){
const refund_return_iso = (() => {
  const PAL = [
    [0,0,0],
    [22,18,38],     // 1 outline
    [18,64,162],    // 2 blue dark side
    [44,136,242],   // 3 blue front mid
    [124,208,255],  // 4 blue top bright
    [176,100,14],   // 5 gold rim dark
    [255,192,38],   // 6 gold front mid
    [255,232,108],  // 7 gold bright
    [255,252,216]   // 8 gold specular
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

    const rot = -u * Math.PI * 2;
    const flip = Math.cos(u * Math.PI * 2);
    const rx = Math.max(2.4, Math.abs(flip) * 10.5);

    // Outer extruded vivid blue counter-clockwise circular arrow ribbon
    const sz = 52, c0 = 26, ox = 11, oy = 6;
    const loopMask = (i, j) => {
      const dx = i - c0, dy = j - c0;
      const d = Math.hypot(dx, dy);
      const a0 = rot + 0.55;
      const a1 = a0 + 4.95;
      let a = Math.atan2(dy, dx);
      while (a < a0) a += Math.PI * 2;
      if (a <= a1 && d >= 16.5 && d <= 22.4) return true;
      // Counter-clockwise arrowhead at a0
      const tipX = c0 + Math.cos(a0 - 0.30) * 19.4;
      const tipY = c0 + Math.sin(a0 - 0.30) * 19.4;
      const inX = c0 + Math.cos(a0 + 0.12) * 13.0;
      const inY = c0 + Math.sin(a0 + 0.12) * 13.0;
      const outX = c0 + Math.cos(a0 + 0.12) * 25.0;
      const outY = c0 + Math.sin(a0 + 0.12) * 25.0;
      const tri = (px0, py0, x1, y1, x2, y2, x3, y3) => {
        const s = (ax, ay, bx, by) => (px0 - bx) * (ay - by) - (ax - bx) * (py0 - by);
        const d1 = s(x1, y1, x2, y2), d2 = s(x2, y2, x3, y3), d3 = s(x3, y3, x1, y1);
        return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
      };
      return tri(i, j, tipX, tipY, inX, inY, outX, outY);
    };
    layer(() => {
      slabY(ox, oy, sz, sz, 7, loopMask,
        (i, j) => (j < c0 - 6 ? 4 : (j > c0 + 14 ? 2 : 3)),
        4, 2, 3
      );
    }, 1);

    // Central flipping 3D golden coin with embossed diamond crest (NO numbers!)
    const cx = ox + c0 + 2, cy = oy + Math.floor(c0 * 0.5) + c0;
    layer(() => {
      const edgeOff = flip >= 0 ? 2.2 : -2.2;
      disc2d(cx + edgeOff, cy, rx, 10.6, 5);
      disc2d(cx, cy, rx, 10.4, flip >= 0 ? 6 : 7);
      if (rx > 4.0) {
        for (let y = cy - 10; y <= cy + 10; y++) {
          for (let x = cx - 10; x <= cx + 10; x++) {
            const d = Math.hypot((x - cx) / (rx * 0.72), (y - cy) / 7.2);
            if (d <= 1.0 && d >= 0.74) px(x, y, 5);
          }
        }
        poly2d([[cx, cy - 5], [cx + rx * 0.34, cy], [cx, cy + 5], [cx - rx * 0.34, cy]], 7);
        line2d(cx - rx * 0.42, cy - 6, cx - rx * 0.14, cy - 8, 8, 0);
      } else {
        line2d(cx, cy - 8, cx, cy + 8, 8, 0);
      }
    }, 1);

    flush(1);
    return canvas;
  };
})();
return refund_return_iso;
},
function(){
const verified_check_iso = (() => {
  const PAL = [
    [0,0,0],
    [18,22,42],     // 1 outline
    [20,104,192],   // 2 seal dark side
    [52,174,248],   // 3 seal sky blue mid
    [136,220,255],  // 4 seal top bright
    [198,242,255],  // 5 glint tail
    [255,255,255]   // 6 pure white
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

    const rot = Math.sin(u * Math.PI * 2) * 0.12;
    const glintPos = (u >= 0.22 && u < 0.70) ? -4 + ((u - 0.22) / 0.48) * 66 : -99;

    const R = 24, sz = R * 2 + 3, c0 = R + 1;
    const ox = 13, oy = 9;
    layer(() => {
      slabY(ox, oy, sz, sz, 8,
        (i, j) => {
          const ang = Math.atan2(j - c0, i - c0) + rot;
          const rr = 18.8 + Math.abs(Math.cos(ang * 6)) * 4.2;
          return Math.hypot(i - c0, j - c0) <= rr;
        },
        (i, j) => {
          const gd = (i + j * 0.65) - glintPos;
          if (glintPos > -2 && gd >= 0 && gd < 4.5) return 6;
          if (glintPos > -2 && gd >= 4.5 && gd < 7.0) return 5;
          const d = Math.hypot(i - c0, j - c0);
          if (d >= 14.5 && d <= 15.8) return 2;
          if (d >= 13.4 && d <= 14.5 && j < c0) return 4;
          const ang = Math.atan2(j - c0, i - c0) + rot;
          const rr = 18.8 + Math.abs(Math.cos(ang * 6)) * 4.2;
          if (d > rr - 2.4 && j > c0 + 2) return 2;
          if (d > rr - 2.4 && j < c0 - 2) return 4;
          return 3;
        },
        4, 2, 3, 5
      );
      // Raised bold 3D white checkmark aligned to the 2:1 front face
      const pt = (lx, ly) => [ox + c0 + lx, oy + Math.floor((c0 + lx) * 0.5) + c0 + ly];
      const p1 = pt(-9, 2), p2 = pt(-2, 8), p3 = pt(10, -11);
      line2d(p1[0] + 1, p1[1] + 2, p2[0] + 1, p2[1] + 2, 2, 2.7);
      line2d(p2[0] + 1, p2[1] + 2, p3[0] + 1, p3[1] + 2, 2, 2.7);
      line2d(p1[0], p1[1], p2[0], p2[1], 6, 2.4);
      line2d(p2[0], p2[1], p3[0], p3[1], 6, 2.4);
    }, 1);

    flush(1);
    return canvas;
  };
})();
return verified_check_iso;
},
function(){
const bento_layout_iso = (() => {
  const PAL = [
    [0,0,0],
    [20,18,40],     // 1 outline
    [18,64,160],    // 2 dark right side
    [42,130,236],   // 3 left wall / mid
    [110,198,255],  // 4 top bright
    [198,242,255],  // 5 lit top / pill
    [255,255,255]   // 6 pure white flash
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

    // True 3D isometric bento grid lying flat on a 2:1 tabletop!
    // Each tile pops slightly upward + flashes bright sequentially: L -> TR -> BR1 -> BR2
    const step = Math.floor(u * 4);
    const ox = 40, oy = 18;
    const drawTile = (x0, y0, w, h, idx) => {
      const lit = (step === idx);
      const lift = lit ? 4 : 0;
      layer(() => {
        slabZ(ox + x0 - y0, oy + Math.floor((x0 + y0) * 0.5) - lift, w, h, lit ? 7 : 5,
          (x, y) => inRR(x, y, 0, 0, w, h, 3),
          (x, y) => {
            if (x <= 1 || y <= 1) return lit ? 6 : 5;
            if (idx === 0 && ((x >= 3 && x <= 10 && y >= 5 && y <= 7) || (x >= 3 && x <= 8 && y >= 11 && y <= 13))) return lit ? 6 : 5;
            if (idx === 1 && ((x >= 4 && x <= 14 && y >= 4 && y <= 6) || (x >= 4 && x <= 11 && y >= 9 && y <= 10))) return lit ? 6 : 5;
            if (idx >= 2 && Math.hypot(x - w / 2, y - h / 2) <= 2.4) return lit ? 6 : 5;
            return lit ? 5 : 4;
          },
          3, 2
        );
      }, 1);
    };

    // Ordered back-to-front in 2:1 iso
    drawTile(0, 0, 14, 34, 0);   // tall left tile
    drawTile(18, 0, 20, 15, 1);  // wide top-right tile
    drawTile(18, 19, 8, 15, 2);  // small bottom-right tile 1
    drawTile(30, 19, 8, 15, 3);  // small bottom-right tile 2

    flush(1);
    return canvas;
  };
})();
return bento_layout_iso;
},
function(){
const dropzone_upload_iso = (() => {
  const PAL = [
    [0,0,0],
    [20,20,40],     // 1 outline
    [22,126,188],   // 2 cyan dark side
    [68,200,248],   // 3 cyan mid
    [160,236,255],  // 4 cyan bright
    [168,184,214],  // 5 doc dark side
    [224,234,248],  // 6 doc front mid
    [255,255,255],  // 7 pure white
    [116,136,174],  // 8 text bars
    [202,238,255]   // 9 soft glow floor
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

    let drop = 0, landed = false;
    if (u < 0.36) drop = ease(u / 0.36) * 18;
    else if (u < 0.68) { drop = 18; landed = true; }
    else if (u < 0.92) drop = 18 - ease((u - 0.68) / 0.24) * 18;
    const dashOff = Math.floor(t / 4);

    // 2:1 flat cyan dashed rounded-square landing pad!
    const ox = 40, oy = 31, W = 38, H = 34;
    if (landed) {
      slabZ(ox, oy + 1, W - 4, H - 4, 2,
        (x, y) => x >= 2 && y >= 2 && x < W - 6 && y < H - 6,
        () => 9, 4, 3
      );
    }
    layer(() => {
      slabZ(ox, oy, W, H, 4,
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
        () => (landed ? 7 : 3),
        3, 2
      );
    }, 1);

    // Chunky white 3D dog-eared document sheet descending smoothly onto pad!
    const fy = Math.round(7 + drop);
    layer(() => {
      slabY(28, fy, 21, 24, 5,
        (i, j) => inRR(i, j, 0, 0, 21, 24, 3) && !(i >= 16 && j < 5 && (i - 16) > j),
        (i, j) => {
          if (i >= 15 && j < 6) return (i === 15 || j === 5) ? 8 : 5;
          if (j === 0 || i === 0) return 7;
          if (j >= 8 && j <= 9 && i >= 4 && i <= 13) return 8;
          if (j >= 13 && j <= 14 && i >= 4 && i <= 16) return 8;
          if (j >= 18 && j <= 19 && i >= 4 && i <= 11) return 8;
          if (j >= 22) return 5;
          return 6;
        },
        7, 5, 6
      );
    }, 1);
    if (landed) { px(20, 44, 7); px(60, 44, 7); }

    flush(1);
    return canvas;
  };
})();
return dropzone_upload_iso;
}
]);
