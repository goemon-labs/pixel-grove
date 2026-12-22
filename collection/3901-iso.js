window.pixelBatch("3901-iso",[
function(){
const ai_image_gen_iso = (() => {
  const PAL = [
    [0,0,0],
    [27,23,46],     // 1 outline
    [152,168,198],  // 2 frame dark side
    [194,208,232],  // 3 frame mid-shadow
    [232,240,250],  // 4 frame lit front
    [255,255,255],  // 5 bright white top/hi
    [68,84,122],    // 6 mono dark
    [120,140,178],  // 7 mono mid
    [168,186,216],  // 8 mono light
    [52,148,236],   // 9 sky top
    [118,202,255],  // 10 sky mid
    [198,238,255],  // 11 sky light
    [22,74,166],    // 12 mtn dark
    [38,114,218],   // 13 mtn mid
    [88,168,244],   // 14 mtn lit
    [214,234,255],  // 15 mtn snow
    [192,104,14],   // 16 gold side dark
    [248,176,34],   // 17 gold front mid
    [255,228,96],   // 18 gold top bright
    [255,250,204],  // 19 gold core spec
    [130,148,184]   // 20 recess inner wall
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

    let reveal = 1.0, sx = 52, sy = 19, sr = 6;
    if (u < 0.25) {
      reveal = 1.0; sx = 52; sy = 19; sr = 6 + (Math.floor(t / 3) % 2);
    } else if (u < 0.45) {
      const k = (u - 0.25) / 0.20;
      reveal = 1.0 - ease(k);
      sx = 52; sy = 19 + Math.round(Math.sin(k * Math.PI) * 2); sr = 6;
    } else if (u < 0.78) {
      const k = ease((u - 0.45) / 0.33);
      reveal = k;
      sx = Math.round(52 - k * 25);
      sy = Math.round(18 + k * 22);
      sr = 6 + Math.round(Math.sin(k * Math.PI) * 2);
    } else {
      const k = (u - 0.78) / 0.22;
      reveal = 1.0;
      sx = Math.round(27 + k * 25);
      sy = Math.round(40 - k * 21);
      sr = 6 + (Math.floor(t / 3) % 2);
    }

    // Thick white 2:1 beveled picture frame standing angled facing down-left
    const ox = 13, oy = 21, W = 43, H = 34;
    const revX = Math.round(5 + reveal * 33);
    layer(() => {
      slabY(ox, oy, W, H, 6,
        (i, j) => inRR(i, j, 0, 0, W, H, 5),
        (i, j) => {
          const inWin = inRR(i, j, 5, 5, 33, 24, 2);
          if (!inWin) {
            if (inRR(i, j, 4, 4, 35, 26, 3)) {
              if (j === 4) return 20;
              if (i === 4) return 6;
              if (j === 29) return 5;
              return 2;
            }
            if (j === 0 || (i === 0 && j < H - 3)) return 5;
            if (j >= H - 2 || i >= W - 2) return 3;
            return 4;
          }
          if (j === 5 || i === 5) return 6;
          const lit = i <= revX;
          const farH = 21 - Math.max(0, 10 - Math.abs(i - 28) * 1.12);
          const nearH = 24 - Math.max(0, 15 - Math.abs(i - 17) * 1.05);
          const sunD = Math.hypot(i - 30, j - 11);
          let c;
          if (lit) {
            if (j >= nearH) {
              if (j - nearH < 4 && Math.abs(i - 17) < 5) c = i <= 17 ? 5 : 15;
              else c = i <= 17 ? 14 : (j > 23 ? 12 : 13);
              if (i < 16 && j === Math.round(nearH)) c = 15;
            } else if (j >= farH) {
              c = i <= 28 ? 13 : 12;
              if (j - farH < 2 && Math.abs(i - 28) < 3) c = 15;
            } else if (sunD <= 3.5) {
              c = sunD <= 1.8 ? 19 : 18;
            } else if (sunD <= 4.5 && ((i + j) & 1) === 0) {
              c = 17;
            } else {
              c = j < 10 ? 9 : j < 16 ? 10 : 11;
            }
            if (Math.abs(i - revX) <= 1 && reveal > 0.03 && reveal < 0.98) {
              c = ((i + j) & 1) ? 18 : 5;
            }
            if (i - j === -2 && i >= 7 && i <= 11) c = 5;
          } else {
            if (j >= nearH) c = i <= 17 ? 7 : 6;
            else if (j >= farH) c = 6;
            else if (sunD <= 3.3) c = 3;
            else c = ((i + j) & 3) === 0 ? 7 : 8;
          }
          return c;
        },
        5, 2, 3, 4
      );
    }, 1);

    // Chunky extruded golden 4-point star hovering in front
    layer(() => {
      const sw = sr * 2 + 3;
      const sc = sr + 1;
      slabY(sx - sc, sy - sc - Math.floor(sc * 0.5), sw, sw, 2,
        (i, j) => star4Mask(i, j, sc, sc, sr, Math.max(1.9, sr * 0.30)),
        (i, j) => {
          const d = Math.hypot(i - sc, j - sc);
          if (d < Math.max(1.4, sr * 0.28)) return 19;
          if (i < sc && j < sc) return 18;
          if (i > sc + 1 || j > sc + 1) return 16;
          return 17;
        },
        19, 16, 17
      );
      const sp = Math.floor(t / 3) % 2;
      if (sp) {
        px(sx - sr - 2, sy - 4, 18); px(sx + sr + 2, sy + 4, 5);
      } else {
        px(sx - sr - 1, sy + 4, 18); px(sx + sr + 2, sy - 4, 5);
      }
    }, 1);

    flush(1);
    return canvas;
  };
})();
return ai_image_gen_iso;
},
function(){
const ai_code_assist_iso = (() => {
  const PAL = [
    [0,0,0],
    [18,16,34],     // 1 outline
    [18,26,56],     // 2 navy dark side
    [30,44,86],     // 3 navy front mid
    [48,68,122],    // 4 navy header / bevel
    [82,108,168],   // 5 navy top bright rim
    [22,78,172],    // 6 blue bar side
    [52,140,242],   // 7 blue bar front
    [126,204,255],  // 8 blue bar top hi
    [130,198,232],  // 9 ghost cyan
    [176,236,255],  // 10 cyan bar mid
    [224,250,255],  // 11 cyan bright
    [255,255,255],  // 12 white spec
    [192,104,14],   // 13 gold dark side
    [250,180,36],   // 14 gold front mid
    [255,232,102],  // 15 gold top bright
    [255,250,204],  // 16 gold core
    [238,94,108],   // 17 dot red
    [78,214,148],   // 18 dot green
    [14,20,44]      // 19 deep recess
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

    const confirmed = u >= 0.30 && u < 0.72;
    const flash = u >= 0.28 && u < 0.38;
    const starBig = (u >= 0.22 && u < 0.40) || (u >= 0.68 && u < 0.78);
    const sr = starBig ? 7 : 6;
    const sx = 54, sy = 20 + (t % 12 < 6 ? 0 : 1);

    // Thick dark-navy 3D editor slab facing down-left
    const ox = 13, oy = 22, W = 41, H = 33;
    layer(() => {
      slabY(ox, oy, W, H, 6,
        (i, j) => inRR(i, j, 0, 0, W, H, 5),
        (i, j) => {
          if (j < 7) {
            if (j === 0) return 5;
            if (j === 6) return 19;
            return i === 0 ? 5 : 4;
          }
          if (i >= 4 && i < 6 && ((j >= 10 && j < 14) || (j >= 17 && j < 21) || (j >= 24 && j < 28))) {
            return 5;
          }
          if (i === 0) return 5;
          if (j >= H - 2 || i >= W - 2) return 2;
          return 3;
        },
        5, 2, 4, 4
      );
      const dotCols = [17, 14, 18];
      for (let k = 0; k < 3; k++) {
        const u0 = 6 + k * 5, v0 = 3;
        const [dx, dy] = [ox + u0, oy + Math.floor(u0 * 0.5) + v0];
        disc2d(dx, dy, 1.3, 1.3, dotCols[k]);
        px(dx - 1, dy - 1, 12);
      }
      const bar = (bu, bv, bw, cTop, cFront, cSide) => {
        slabY(ox + bu - 1, oy + Math.floor(bu * 0.5) + bv - 1, bw, 5, 2,
          (i, j) => inRR(i, j, 0, 0, bw, 5, 1),
          (i, j) => (j === 0 ? cTop : cFront),
          cTop, cSide, cFront
        );
      };
      bar(8, 10, 23, 8, 7, 6);
      bar(8, 17, 18, 8, 7, 6);
      const bw = 25;
      if (confirmed) {
        bar(8, 24, bw, 12, flash ? 12 : 10, 6);
        if (flash) {
          px(ox + 34, oy + 40, 12);
          px(ox + 8, oy + 28, 11);
        }
      } else {
        for (let j = 0; j < 5; j++) {
          for (let i = 0; i < bw; i++) {
            if (!inRR(i, j, 0, 0, bw, 5, 1)) continue;
            if (((i + j) & 1) === 0 || j === 0 || j === 4) {
              const pxX = ox + 8 + i;
              const pxY = oy + Math.floor((8 + i) * 0.5) + 24 + j;
              px(pxX, pxY, j === 0 ? 10 : 9);
            }
          }
        }
        if ((t % 6) < 3) {
          slabY(ox + 8 + bw, oy + Math.floor((8 + bw) * 0.5) + 23, 2, 7, 2,
            () => true, () => 12, 12, 10, 11
          );
        }
      }
    }, 1);

    // Floating chunky golden 4-point star
    layer(() => {
      const sw = sr * 2 + 3, sc = sr + 1;
      slabY(sx - sc, sy - sc - Math.floor(sc * 0.5), sw, sw, 2,
        (i, j) => star4Mask(i, j, sc, sc, sr, starBig ? 2.4 : 2.0),
        (i, j) => {
          const d = Math.hypot(i - sc, j - sc);
          if (d < 1.9) return 16;
          if (i < sc && j < sc) return 15;
          if (i > sc + 1 || j > sc + 1) return 13;
          return 14;
        },
        16, 13, 14
      );
      if (starBig) {
        px(sx - sr - 2, sy + 4, 15); px(sx + sr + 2, sy + 5, 12);
      } else {
        px(sx - sr - 1, sy + 4, 15);
      }
    }, 1);

    flush(1);
    return canvas;
  };
})();
return ai_code_assist_iso;
},
function(){
const ai_summarize_iso = (() => {
  const PAL = [
    [0,0,0],
    [22,20,38],     // 1 outline
    [88,100,128],   // 2 gray dark side
    [138,152,180],  // 3 gray front mid
    [194,208,230],  // 4 gray mid-hi
    [238,244,252],  // 5 gray top bright
    [20,74,168],    // 6 blue dark side
    [46,138,242],   // 7 blue front mid
    [110,202,255],  // 8 blue top bright
    [196,240,255],  // 9 glow cyan
    [255,255,255],  // 10 white spec
    [26,112,216],   // 11 pipe dim
    [94,200,255],   // 12 pipe bright
    [255,216,96]    // 13 star gold core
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

    const starGlow = u >= 0.14 && u < 0.44;
    const bar1Lit = u >= 0.34 && u < 0.68;
    const bar2Lit = u >= 0.50 && u < 0.84;

    // 3D iso converging cyan conduit tubes behind center star
    const leftPts = [[24, 21], [24, 31], [24, 41], [22, 51]];
    const hubX = 39, hubY = 40;
    const rightPts = [[52, 34], [52, 50]];
    for (const [lx, ly] of leftPts) {
      line2d(lx, ly, hubX, hubY, 1, 1.4);
      line2d(lx, ly, hubX, hubY, starGlow ? 12 : 11, 0.5);
    }
    line2d(hubX, hubY, rightPts[0][0], rightPts[0][1], 1, 1.5);
    line2d(hubX, hubY, rightPts[0][0], rightPts[0][1], bar1Lit ? 9 : 11, 0.6);
    line2d(hubX, hubY, rightPts[1][0], rightPts[1][1], 1, 1.5);
    line2d(hubX, hubY, rightPts[1][0], rightPts[1][1], bar2Lit ? 9 : 11, 0.6);

    if (u < 0.30) {
      const p = u / 0.30;
      for (const [lx, ly] of leftPts) {
        const px0 = Math.round(lx + (hubX - lx) * p);
        const py0 = Math.round(ly + (hubY - ly) * p);
        disc2d(px0, py0, 1.4, 1.4, 10);
      }
    }

    // Left: 4 chunky extruded gray bars stacked along z in 2:1 iso
    const lBars = [
      [7, 13, 18],
      [7, 23, 17],
      [7, 33, 18],
      [7, 43, 15]
    ];
    layer(() => {
      for (const [bx, by, bw] of lBars) {
        slabY(bx, by, bw, 6, 4,
          (i, j) => inRR(i, j, 0, 0, bw, 6, 1),
          (i, j) => (j === 0 ? 5 : j === 5 ? 2 : i < 2 ? 4 : 3),
          5, 2, 4
        );
      }
    }, 1);

    // Right: 2 shorter vivid blue chunky summary bars
    const rBars = [
      [50, 29, 17, bar1Lit],
      [50, 45, 17, bar2Lit]
    ];
    layer(() => {
      for (const [bx, by, bw, lit] of rBars) {
        slabY(bx, by, bw, 8, 5,
          (i, j) => inRR(i, j, 0, 0, bw, 8, 2),
          (i, j) => {
            if (lit) return j === 0 ? 10 : j >= 6 ? 7 : i < 3 ? 9 : 8;
            return j === 0 ? 8 : j >= 6 ? 6 : 7;
          },
          lit ? 10 : 8, 6, lit ? 9 : 7
        );
        // Tiny raised white bullet dot on left of each summary bar
        disc2d(bx + 4, by + 6, 1.4, 1.4, lit ? 10 : 9);
      }
    }, 1);

    // Central extruded vivid blue 4-point star hub
    layer(() => {
      const sr = starGlow ? 11 : 9;
      const sw = sr * 2 + 3, sc = sr + 1;
      slabY(hubX - sc - 1, hubY - sc - 5, sw, sw, 3,
        (i, j) => star4Mask(i, j, sc, sc, sr, starGlow ? 3.2 : 2.7),
        (i, j) => {
          const d = Math.hypot(i - sc, j - sc);
          if (d < 2.2) return starGlow ? 10 : 13;
          if (d < 3.6) return starGlow ? 9 : 8;
          if (i < sc && j < sc) return 8;
          if (i > sc + 2 || j > sc + 2) return 6;
          return 7;
        },
        starGlow ? 10 : 9, 6, 8
      );
      if (starGlow) {
        px(hubX - 10, hubY - 12, 10);
        px(hubX + 10, hubY + 9, 9);
      }
    }, 1);

    flush(1);
    return canvas;
  };
})();
return ai_summarize_iso;
},
function(){
const ai_translate_iso = (() => {
  const PAL = [
    [0,0,0],
    [24,18,40],     // 1 outline
    [20,70,168],    // 2 blue side dark
    [42,134,242],   // 3 blue front mid
    [114,200,255],  // 4 blue top bright
    [206,242,255],  // 5 blue gloss
    [176,66,14],    // 6 orange side dark
    [246,126,32],   // 7 orange front mid
    [255,190,88],   // 8 orange top bright
    [255,236,176],  // 9 orange gloss
    [255,255,255],  // 10 white
    [198,112,18],   // 11 star side dark
    [255,204,54],   // 12 star front mid
    [255,244,148]   // 13 star top bright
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

    let ang = 0;
    if (u < 0.35) ang = ease(u / 0.35) * Math.PI;
    else if (u < 0.50) ang = Math.PI;
    else if (u < 0.85) ang = Math.PI + ease((u - 0.50) / 0.35) * Math.PI;

    const a1 = -Math.PI * 0.75 + ang;
    const a2 = Math.PI * 0.25 + ang;
    const cx = 39, cy = 40;
    const rx = 16, ry = 12;
    const bx1 = Math.round(cx + Math.cos(a1) * rx);
    const by1 = Math.round(cy + Math.sin(a1) * ry);
    const bx2 = Math.round(cx + Math.cos(a2) * rx);
    const by2 = Math.round(cy + Math.sin(a2) * ry);

    // Subtle motion arc streaks in 3D orbit plane
    if ((u > 0.04 && u < 0.33) || (u > 0.52 && u < 0.82)) {
      for (let k = 0; k < 5; k++) {
        const ta1 = a1 - 0.22 - k * 0.14;
        const ta2 = a2 - 0.22 - k * 0.14;
        px(Math.round(cx + Math.cos(ta1) * 20), Math.round(cy + Math.sin(ta1) * 16), 5);
        px(Math.round(cx + Math.cos(ta2) * 20), Math.round(cy + Math.sin(ta2) * 16), 9);
      }
    }

    function drawBubble(bcx, bcy, cSide, cMid, cTop, cGl, tailLeft) {
      layer(() => {
        const W = 25, H = 22;
        const ox = bcx - 14, oy = bcy - 15;
        slabY(ox, oy, W, H, 5,
          (i, j) => {
            if (inRR(i, j, 0, 0, W, 17, 5)) return true;
            if (tailLeft) {
              return j >= 16 && j < 22 && i >= 4 && i <= 11 && (j - 16) <= (11 - i) && (j - 16) <= (i - 2) * 1.4;
            }
            return j >= 16 && j < 22 && i >= 13 && i <= 20 && (j - 16) <= (i - 13) && (j - 16) <= (22 - i) * 1.4;
          },
          (i, j) => {
            if (j === 0 && i >= 3 && i < W - 4) return cTop;
            if (j >= 5 && j <= 6 && i >= 5 && i <= 17) return 10;
            if (j >= 9 && j <= 10 && i >= 5 && i <= 13) return cGl;
            if (j >= 15 || i >= W - 2) return cSide;
            if (i === 0) return cTop;
            return cMid;
          },
          cTop, cSide, cMid, cGl
        );
      }, 1);
    }

    // Back-to-front depth sorting by orbital sin(a)
    const d1 = Math.sin(a1), d2 = Math.sin(a2);
    const drawStar = () => {
      layer(() => {
        const pulse = (Math.floor(t / 4) % 2) || (u > 0.34 && u < 0.50);
        const sr = pulse ? 8 : 6;
        const sw = sr * 2 + 3, sc = sr + 1;
        slabY(cx - sc - 1, cy - sc - 3, sw, sw, 2,
          (i, j) => star4Mask(i, j, sc, sc, sr, 2.2),
          (i, j) => (Math.hypot(i - sc, j - sc) < 2.0 ? 10 : (i < sc && j < sc) ? 13 : 12),
          13, 11, 12
        );
        if (pulse) { px(cx - 8, cy - 7, 13); px(cx + 8, cy + 7, 13); }
      }, 1);
    };

    if (d1 < d2) {
      drawBubble(bx1, by1, 2, 3, 4, 5, true);
      drawStar();
      drawBubble(bx2, by2, 6, 7, 8, 9, false);
    } else {
      drawBubble(bx2, by2, 6, 7, 8, 9, false);
      drawStar();
      drawBubble(bx1, by1, 2, 3, 4, 5, true);
    }

    flush(1);
    return canvas;
  };
})();
return ai_translate_iso;
},
function(){
const vector_search_iso = (() => {
  const PAL = [
    [0,0,0],
    [22,20,40],     // 1 outline
    [164,182,216],  // 2 pad right side dark
    [206,220,242],  // 3 pad left front mid
    [240,246,255],  // 4 pad top bright
    [22,86,184],    // 5 node dark
    [48,144,244],   // 6 node mid
    [114,206,255],  // 7 node hi
    [196,242,255],  // 8 link glow
    [255,255,255],  // 9 white
    [102,60,30],    // 10 handle dark
    [166,104,48],   // 11 handle mid
    [228,168,96],   // 12 handle hi
    [148,96,24],    // 13 gold rim dark
    [228,174,56],   // 14 gold rim mid
    [255,228,124],  // 15 gold rim bright
    [94,182,240],   // 16 lens mid
    [172,226,255]   // 17 lens hi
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

    const flashOn = u >= 0.36 && u < 0.72;
    const gx = Math.round(45 + Math.sin(u * Math.PI * 2) * 2.5);
    const gy = Math.round(44 + Math.cos(u * Math.PI * 2) * 2);

    // 2:1 flat floating vector space tablet with 5px crisp 3D extrusion
    const ox = 39, oy = 14, W = 33, H = 33;
    const linked = [[10, 10], [22, 8], [16, 22]];
    const free = [[7, 25], [26, 18], [25, 27]];
    const pt = ([x, y]) => [ox + x - y, oy + Math.floor((x + y) * 0.5)];

    layer(() => {
      slabZ(ox, oy, W, H, 5,
        (x, y) => inRR(x, y, 0, 0, W, H, 5),
        (x, y) => {
          if (x === 0 || y === 0) return 9;
          if ((x % 6 === 0) && (y % 6 === 0)) return 2;
          if (x < 5 && y < 5) return 9;
          return 4;
        },
        3, 2
      );
      const lp = linked.map(pt);
      line2d(lp[0][0], lp[0][1], lp[1][0], lp[1][1], flashOn ? 9 : 6, flashOn ? 0.6 : 0);
      line2d(lp[1][0], lp[1][1], lp[2][0], lp[2][1], flashOn ? 9 : 6, flashOn ? 0.6 : 0);
      line2d(lp[2][0], lp[2][1], lp[0][0], lp[0][1], flashOn ? 9 : 6, flashOn ? 0.6 : 0);

      for (const np of free) {
        const [sx, sy] = pt(np);
        sphere3d(sx, sy - 2, 2.8, 5, 6, 7, 9);
      }
      for (const np of linked) {
        const [sx, sy] = pt(np);
        if (flashOn) {
          sphere3d(sx, sy - 3, 3.8, 7, 8, 9, 9);
          px(sx - 5, sy - 3, 8); px(sx + 5, sy - 3, 8);
          px(sx, sy - 8, 9); px(sx, sy + 2, 8);
        } else {
          sphere3d(sx, sy - 3, 3.3, 5, 6, 7, 9);
        }
      }
    }, 1);

    // Chunky 3D isometric magnifying glass floating in front at lower-right
    layer(() => {
      for (let d = 2; d >= 0; d--) {
        line2d(gx + 6 + d, gy + 5 - Math.floor(d * 0.5), gx + 15 + d, gy + 12 - Math.floor(d * 0.5), d === 0 ? 11 : 10, 2.0);
      }
      line2d(gx + 6, gy + 4, gx + 15, gy + 11, 12, 0.9);
      for (let k = 4; k >= 0; k--) {
        const isTop = k === 0;
        const cRim = isTop ? 15 : k < 3 ? 14 : 13;
        disc2d(gx, gy + k, 10.5, 7.0, cRim);
      }
      disc2d(gx, gy, 7.8, 4.9, 13);
      for (let j = -5; j <= 5; j++) {
        for (let i = -8; i <= 8; i++) {
          const u2 = i / 7.4, v2 = j / 4.5;
          if (u2 * u2 + v2 * v2 > 1.0) continue;
          let c = (i + j < -2) ? 17 : 16;
          if (u2 * u2 + v2 * v2 > 0.72 && j < 0) c = 9;
          px(gx + i, gy + j, c);
        }
      }
      line2d(gx - 4, gy - 2, gx - 1, gy - 3, 9, 0);
      px(gx - 5, gy - 1, 9);
      px(gx + 3, gy + 2, 8);
    }, 1);

    flush(1);
    return canvas;
  };
})();
return vector_search_iso;
},
function(){
const rag_knowledge_iso = (() => {
  const PAL = [
    [0,0,0],
    [22,20,40],     // 1 outline
    [164,180,210],  // 2 white doc dark side
    [214,226,244],  // 3 white doc front mid
    [244,248,255],  // 4 white doc top bright
    [255,255,255],  // 5 pure white spec
    [118,136,172],  // 6 text bars
    [22,74,172],    // 7 db dark right
    [52,140,238],   // 8 db mid left
    [114,202,255],  // 9 db bright top
    [192,238,255],  // 10 db highlight / arc glow
    [255,212,72]    // 11 tiny spark accent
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

    // True 3D arched path from top of stacked docs to top of 3-tier cylinder DB
    const archX = (s) => 20 + s * 36;
    const archY = (s) => 23 - Math.sin(s * Math.PI) * 14 + s * 2;
    for (let i = 0; i <= 11; i++) {
      const s = i / 11;
      disc2d(Math.round(archX(s)), Math.round(archY(s)), 1.1, 1.1, (i & 1) ? 9 : 10);
    }

    // Left: Two stacked chunky white 3D documents standing angled facing down-left
    layer(() => {
      slabY(7, 21, 20, 29, 4,
        (i, j) => inRR(i, j, 0, 0, 20, 29, 3),
        (i, j) => {
          if (j === 0) return 5;
          if (j >= 7 && j <= 8 && i >= 4 && i <= 14) return 6;
          if (j >= 13 && j <= 14 && i >= 4 && i <= 12) return 6;
          return j > 25 ? 2 : 3;
        },
        5, 2, 4
      );
    }, 1);

    layer(() => {
      slabY(12, 27, 22, 30, 5,
        (i, j) => inRR(i, j, 0, 0, 22, 30, 3) && !(i >= 17 && j < 5 && (i - 17) > j),
        (i, j) => {
          if (i >= 16 && j < 6) return (i === 16 || j === 5) ? 6 : 2;
          if (j === 0) return 5;
          if (j >= 8 && j <= 9 && i >= 4 && i <= 13) return 6;
          if (j >= 14 && j <= 15 && i >= 4 && i <= 16) return 6;
          if (j >= 20 && j <= 21 && i >= 4 && i <= 14) return 6;
          if (i === 0) return 5;
          return j > 27 ? 2 : 4;
        },
        5, 2, 4
      );
    }, 1);

    // Right: True 3D 3-tier blue cylindrical database (bright top, lit left, dark right)
    layer(() => {
      const cx = 56, rx = 14.5, ry = 6.2;
      const wall = (u2) => (u2 < -0.45 ? 10 : u2 < -0.05 ? 9 : u2 < 0.42 ? 8 : 7);
      // Bottom tier
      cylZ(cx, 59, 9, rx, ry, 8, 9, wall, 7);
      // Middle tier
      cylZ(cx, 47, 9, rx, ry, 8, 9, wall, 7);
      // Top glowing tier
      cylZ(cx, 35, 9, rx, ry, 9, 10, wall, 7);
      // Specular glint + LED indicator dots on left-lit cylinder side
      px(cx - 10, 23, 5); px(cx - 9, 23, 5);
      disc2d(cx - 7, 36, 1.2, 1.0, 5);
      disc2d(cx - 7, 48, 1.2, 1.0, 5);
      disc2d(cx - 7, 60, 1.2, 1.0, 11);
    }, 1);

    // Two glowing white-cyan data orbs traveling across the 3D arch into DB
    for (let k = 0; k < 2; k++) {
      const p = (u + k * 0.5) % 1;
      const ox = Math.round(archX(p)), oy = Math.round(archY(p));
      layer(() => {
        sphere3d(ox, oy, 3.0, 8, 9, 10, 5);
      }, 1);
      if (p > 0.86) {
        px(56, 18, 5); px(61, 21, 11); px(51, 21, 10);
      }
    }

    flush(1);
    return canvas;
  };
})();
return rag_knowledge_iso;
},
function(){
const agent_swarm_iso = (() => {
  const PAL = [
    [0,0,0],
    [20,18,38],     // 1 outline
    [18,62,154],    // 2 hub dark right
    [40,124,234],   // 3 hub mid left
    [108,196,255],  // 4 hub top bright
    [196,242,255],  // 5 glow cyan
    [255,255,255],  // 6 white
    [18,108,150],   // 7 bot dark right
    [48,176,220],   // 8 bot mid left
    [134,228,252],  // 9 bot top bright
    [28,36,72],     // 10 visor dark
    [82,248,198],   // 11 bot eye mint
    [255,212,78]    // 12 antenna gold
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

    const cx = 40, cy = 46;
    const bots = [
      [40, 24],
      [19, 55],
      [61, 55]
    ];
    const sigT = u < 0.45 ? u / 0.45 : -1;
    const eyeFlash = u >= 0.42 && u < 0.78;

    // 3D radial beams connecting center hex hub to 3 bots
    for (const [bx, by] of bots) {
      line2d(cx, cy, bx, by, 1, 1.8);
      line2d(cx, cy, bx, by, eyeFlash ? 5 : 2, 0.7);
      if (sigT >= 0) {
        const sx = Math.round(cx + (bx - cx) * sigT);
        const sy = Math.round(cy + (by - cy) * sigT);
        disc2d(sx, sy, 2.5, 2.5, 5);
        px(sx, sy, 6);
      }
    }

    // Helper: chunky 3D isometric bot head cube
    function drawBot(bx, by) {
      layer(() => {
        // Ear knobs
        slabY(bx - 12, by - 4, 3, 5, 2, () => true, () => 7, 9, 7, 8);
        slabY(bx + 7, by + 1, 3, 5, 2, () => true, () => 7, 8, 7, 7);
        // Thick rounded cyan robot head box
        slabY(bx - 9, by - 8, 15, 11, 6,
          (i, j) => inRR(i, j, 0, 0, 15, 11, 2),
          (i, j) => {
            if (inRR(i, j, 2, 3, 11, 5, 1)) {
              const ec = eyeFlash ? 6 : 11;
              if (j >= 4 && j <= 6 && ((i >= 4 && i <= 5) || (i >= 9 && i <= 10))) return ec;
              return 10;
            }
            if (j === 0) return 9;
            if (j >= 9) return 7;
            return 8;
          },
          9, 7, 8
        );
        // Antenna + glowing bulb
        line2d(bx + 2, by - 11, bx + 2, by - 16, 7, 0.5);
        sphere3d(bx + 2, by - 17, 2.2, 7, eyeFlash ? 6 : 12, 6, 6);
      }, 1);
    }

    // Back bot first
    drawBot(bots[0][0], bots[0][1]);

    // Central thick 3D hexagonal blue core hub
    layer(() => {
      const hexMask = (i, j) => {
        const dx = Math.abs(i - 12) / 11.5, dy = Math.abs(j - 12) / 11.5;
        return dx <= 1 && dy <= 0.88 && (dx * 0.58 + dy <= 1.04);
      };
      slabY(cx - 14, cy - 13, 25, 25, 7, hexMask,
        (i, j) => {
          const d = Math.hypot(i - 12, j - 12);
          if (d < 5.0) return eyeFlash ? 6 : (u < 0.25 ? 6 : 12);
          if (d < 6.8) return 5;
          if (j < 6 || i < 4) return 4;
          if (j > 18 || i > 20) return 2;
          return 3;
        },
        4, 2, 3
      );
      sphere3d(cx - 2, cy - 1, 4.2, 2, 4, 5, eyeFlash ? 6 : 12);
    }, 1);

    // Front two bots
    drawBot(bots[1][0], bots[1][1]);
    drawBot(bots[2][0], bots[2][1]);

    flush(1);
    return canvas;
  };
})();
return agent_swarm_iso;
},
function(){
const mcp_socket_iso = (() => {
  const PAL = [
    [0,0,0],
    [20,18,36],     // 1 outline
    [22,32,64],     // 2 socket dark right
    [38,54,104],    // 3 socket mid left
    [68,94,154],    // 4 socket bevel
    [116,142,198],  // 5 socket top bright
    [20,76,174],    // 6 plug dark right
    [46,138,240],   // 7 plug mid left
    [116,204,255],  // 8 plug top bright
    [146,158,184],  // 9 prong silver dark
    [214,226,244],  // 10 prong silver top
    [255,255,255],  // 11 white spec
    [28,118,76],    // 12 lamp off dark
    [44,206,118],   // 13 lamp on green
    [164,255,202]   // 14 lamp glow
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

    // Travel distance along 2:1 axis (+x, +x*0.5)
    let slide = 10;
    let lampOn = false, clickFlash = false;
    if (u < 0.25) slide = Math.round(10 - ease(u / 0.25) * 10);
    else if (u < 0.65) { slide = 0; lampOn = true; clickFlash = u < 0.34; }
    else if (u < 0.88) slide = Math.round(ease((u - 0.65) / 0.23) * 10);

    // Left: Chunky dark-navy 3D hexagonal socket housing
    layer(() => {
      const hexM = (i, j) => {
        const dx = Math.abs(i - 14) / 14, dy = Math.abs(j - 14) / 13;
        return dx <= 1 && dy <= 0.94 && (dx * 0.52 + dy <= 1.04);
      };
      slabY(9, 19, 29, 29, 9, hexM,
        (i, j) => {
          const dx = Math.abs(i - 14) / 8.5, dy = Math.abs(j - 14) / 8;
          if (dx <= 1 && dy <= 0.9 && (dx * 0.52 + dy <= 1.02)) {
            if (i >= 18 && i <= 21 && ((j >= 9 && j <= 12) || (j >= 16 && j <= 19))) return 1;
            return 2;
          }
          if (j < 4 || i < 4) return 4;
          if (j > 24) return 2;
          return 3;
        },
        5, 2, 4
      );
      // Central glowing green status LED bulb
      const lx = 23, ly = 40;
      if (lampOn) {
        disc2d(lx, ly, 5.2, 5.2, 13);
        sphere3d(lx, ly, 3.8, 13, 14, 11, 11);
      } else {
        sphere3d(lx, ly, 3.8, 1, 12, 13, 14);
      }
    }, 1);

    // Right: Blue 2-prong plug sliding straight along the 2:1 axis into the socket
    const px0 = 40 + slide;
    const py0 = 33 + Math.floor(slide * 0.5);
    layer(() => {
      // Metallic dual prongs pointing up-left along the 2:1 axis
      for (const zv of [5, 14]) {
        slabY(px0 - 11, py0 + zv - 5, 12, 4, 3,
          () => true,
          (i, j) => (j === 0 ? 11 : 10),
          11, 9, 10
        );
      }
      // Short cord stub on far right
      slabY(px0 + 13, py0 + 11, 8, 7, 4,
        (i, j) => inRR(i, j, 0, 0, 8, 7, 2),
        (i, j) => (j === 0 ? 8 : 6),
        8, 2, 6
      );
      // Chunky blue plug body housing with tactile grip ribs
      slabY(px0, py0, 15, 22, 8,
        (i, j) => inRR(i, j, 0, 0, 15, 22, 3),
        (i, j) => {
          if ((i >= 5 && i <= 6 || i >= 9 && i <= 10) && j >= 4 && j <= 17) return 6;
          if (j === 0 || i === 0) return 8;
          if (j >= 20) return 6;
          return 7;
        },
        8, 6, 7, 11
      );
    }, 1);

    if (clickFlash) {
      px(37, 26, 11); px(39, 23, 14);
      px(36, 56, 11); px(38, 59, 14);
    }

    flush(1);
    return canvas;
  };
})();
return mcp_socket_iso;
},
function(){
const stream_reply_iso = (() => {
  const PAL = [
    [0,0,0],
    [18,16,34],     // 1 outline
    [20,30,62],     // 2 navy dark side
    [32,50,96],     // 3 navy front mid
    [58,82,138],    // 4 navy bevel
    [98,128,186],   // 5 navy top bright
    [24,122,194],   // 6 completed bar blue
    [60,196,248],   // 7 streaming cyan mid
    [152,236,255],  // 8 streaming cyan top hi
    [255,255,255]   // 9 pure white cursor/spec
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

    const up = (u + 0.42) % 1;
    let prog = up < 0.72 ? up / 0.72 : (up < 0.88 ? 1.0 : 0.0);

    // Chunky dark-navy 3D speech bubble facing down-left
    const ox = 11, oy = 16, W = 50, H = 40;
    layer(() => {
      slabY(ox, oy, W, H, 8,
        (i, j) => {
          if (inRR(i, j, 0, 0, W, 31, 9)) return true;
          // Chunky tail down-left
          return j >= 28 && j < 40 && i >= 6 && i <= 19 && (j - 28) <= (19 - i) * 1.1 && (j - 28) <= (i - 4) * 3.0;
        },
        (i, j) => {
          if (j === 0 && i >= 8 && i <= 40) return 5;
          if (i === 1 && j >= 7 && j <= 20) return 4;
          if (j >= 29 || i >= W - 2) return 2;
          return 3;
        },
        5, 2, 4, 9
      );
      // Completed upper pill bar raised off the face (aligned with 2:1 slope!)
      slabY(ox + 7, oy + Math.floor(7 * 0.5) + 8, 29, 5, 2,
        (i, j) => inRR(i, j, 0, 0, 29, 5, 2),
        (i, j) => (j === 0 ? 7 : 6),
        7, 2, 6
      );
      // Active streaming cyan bar growing left -> right along the 2:1 plane!
      const maxW = 28;
      const bw = Math.max(4, Math.round(maxW * prog));
      if (prog > 0.02) {
        slabY(ox + 7, oy + Math.floor(7 * 0.5) + 17, bw, 6, 2,
          (i, j) => inRR(i, j, 0, 0, bw, 6, 2),
          (i, j) => (j === 0 ? 8 : j === 5 ? 6 : 7),
          8, 6, 7
        );
      }
      // Fast blinking vertical white 3D cursor at the leading edge
      const cu = Math.min(39, 7 + bw + 2);
      if ((t % 4) < 3) {
        slabY(ox + cu, oy + Math.floor(cu * 0.5) + 15, 3, 9, 2,
          () => true, () => 9, 9, 8, 9
        );
      }
    }, 1);

    flush(1);
    return canvas;
  };
})();
return stream_reply_iso;
},
function(){
const prompt_template_iso = (() => {
  const PAL = [
    [0,0,0],
    [22,20,40],     // 1 outline
    [164,180,210],  // 2 sheet right dark
    [220,232,248],  // 3 sheet front mid
    [255,255,255],  // 4 pure white top/spec
    [122,140,174],  // 5 gray header bars
    [20,74,172],    // 6 blue dark side
    [48,142,244],   // 7 blue front mid
    [128,210,255],  // 8 blue top bright
    [176,68,14],    // 9 orange dark side
    [246,128,36],   // 10 orange front mid
    [255,196,98]    // 11 orange top bright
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

    const swapped = u >= 0.25 && u < 0.72;
    let b1 = 0, b2 = 0, pop1 = 0, pop2 = 0;
    if (u >= 0.16 && u < 0.34) {
      const k = Math.sin(((u - 0.16) / 0.18) * Math.PI);
      b1 = -Math.round(k * 2.4); b2 = Math.round(k * 2.4);
      pop1 = pop2 = Math.round(k * 2);
    } else if (u >= 0.64 && u < 0.82) {
      const k = Math.sin(((u - 0.64) / 0.18) * Math.PI);
      b1 = -Math.round(k * 2.4); b2 = Math.round(k * 2.4);
      pop1 = pop2 = Math.round(k * 2);
    }

    // Thick white 3D template card slab facing down-left
    const ox = 15, oy = 11, W = 40, H = 45;
    layer(() => {
      slabY(ox, oy, W, H, 7,
        (i, j) => inRR(i, j, 0, 0, W, H, 5),
        (i, j) => {
          if (j >= 6 && j <= 8 && i >= 6 && i <= 22) return 5;
          if (j >= 6 && j <= 8 && i >= 25 && i <= 33) return 2;
          if (j >= 25 && j <= 26 && i >= 6 && i <= 26) return 5;
          if (j === 0 || i === 0) return 4;
          if (j >= H - 2 || i >= W - 2) return 2;
          return 3;
        },
        4, 2, 3
      );
      const topC = swapped ? [9, 10, 11] : [6, 7, 8];
      const botC = swapped ? [6, 7, 8] : [9, 10, 11];
      // Upper raised 3D colored block
      slabY(ox + 5 - pop1, oy + Math.floor(5 * 0.5) + 12 + b1 - pop1, 30, 10, 3 + pop1,
        (i, j) => inRR(i, j, 0, 0, 30, 10, 2),
        (i, j) => {
          if (j >= 3 && j <= 4 && i >= 4 && i <= 19) return 4;
          if (j === 6 && i >= 4 && i <= 13) return topC[2];
          if (j === 0 || i === 0) return topC[2];
          if (j >= 9) return topC[0];
          return topC[1];
        },
        topC[2], topC[0], topC[1]
      );
      // Lower raised 3D colored block
      slabY(ox + 5 - pop2, oy + Math.floor(5 * 0.5) + 29 + b2 - pop2, 30, 10, 3 + pop2,
        (i, j) => inRR(i, j, 0, 0, 30, 10, 2),
        (i, j) => {
          if (j >= 3 && j <= 4 && i >= 4 && i <= 21) return 4;
          if (j === 6 && i >= 4 && i <= 15) return botC[2];
          if (j === 0 || i === 0) return botC[2];
          if (j >= 9) return botC[0];
          return botC[1];
        },
        botC[2], botC[0], botC[1]
      );
    }, 1);

    if ((u >= 0.22 && u < 0.31) || (u >= 0.70 && u < 0.79)) {
      px(58, 22, 4); px(61, 25, 11);
      px(10, 52, 4); px(8, 49, 8);
    }

    flush(1);
    return canvas;
  };
})();
return prompt_template_iso;
}
]);
